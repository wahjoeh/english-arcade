/* ============================================================
   English Arcade · cloud save (Supabase)
   Loaded by the Home hub and injected into every game page.

   In a game page (<script src="…/cloud.js" data-game="slug">):
     - watches localStorage writes to that game's save key,
     - pulls the cloud save on load (newer cloud → write + reload once),
     - pushes local changes (debounced, retried, on tab hide),
     - shows a small "☁️ / 🏠 Home" pill.
   The game itself is not modified. Without a login the game
   simply works offline as before.

   API (window.Cloud): ready, client, user, profile,
     signUp, signIn, signOut, loadProfile, updateProfile,
     wallet, owned, buy, syncAll, syncGame, prepareLaunch,
     localSave, localStars, gameBySlug
   ============================================================ */
(function () {
  'use strict';
  const CFG = window.HUB_CONFIG, GAMES = window.HUB_GAMES || [];
  const META_KEY = 'arcade-cloud-meta';
  const script = document.currentScript;
  const GAME_SLUG = script && script.dataset.game || null;
  const bySlug = (s) => GAMES.find((g) => g.slug === s);
  const byKey = (k) => GAMES.find((g) => g.key === k);
  const LS = window.localStorage;
  const rawSet = Storage.prototype.setItem;
  const rawRemove = Storage.prototype.removeItem;
  const setRaw = (k, v) => rawSet.call(LS, k, v);

  /* ---------- meta: who owns the local saves + sync state per game ---------- */
  function readMeta() { try { return JSON.parse(LS.getItem(META_KEY)) || { owner: null, saves: {} }; } catch (e) { return { owner: null, saves: {} }; } }
  function writeMeta(m) { try { setRaw(META_KEY, JSON.stringify(m)); } catch (e) { /* full */ } }
  function markDirty(slug) { const m = readMeta(); m.saves[slug] = Object.assign({}, m.saves[slug], { dirty: true }); writeMeta(m); }
  function localSave(slug) { const g = bySlug(slug); if (!g) return null; try { return JSON.parse(LS.getItem(g.key)); } catch (e) { return null; } }
  function clearLocalGames() { GAMES.forEach((g) => rawRemove.call(LS, g.key)); writeMeta({ owner: null, saves: {} }); }

  /* ---------- watch writes from the game (installed before the game's scripts run) ---------- */
  const pushTimers = {};
  let readyDone = false;
  Storage.prototype.setItem = function (k, v) {
    rawSet.call(this, k, v);
    if (this !== LS) return;
    const g = byKey(k);
    if (!g || (GAME_SLUG && g.slug !== GAME_SLUG)) return;
    markDirty(g.slug);
    schedulePush(g.slug);
  };

  /* ---------- Supabase client ---------- */
  let client = null, user = null, profile = null;
  function loadLib() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = CFG.supabaseJs; s.async = true;
      s.onload = resolve; s.onerror = () => reject(new Error('Could not load Supabase (offline?)'));
      document.head.appendChild(s);
    });
  }
  async function init() {
    await loadLib();
    client = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true } });
    const { data } = await client.auth.getSession();
    user = data && data.session ? data.session.user : null;
    if (user) adoptOwner(user.id);
    return user;
  }
  // A different player logged in on this browser → never mix saves.
  function adoptOwner(uid) {
    const m = readMeta();
    if (m.owner && m.owner !== uid) clearLocalGames();
    const m2 = readMeta(); m2.owner = uid; writeMeta(m2);
  }

  /* ---------- auth ---------- */
  const usernameOk = (u) => /^[a-z0-9_.]{3,20}$/.test(u);
  const emailFor = (u) => u + '@' + CFG.emailDomain;
  function cleanUser(u) { return String(u || '').trim().toLowerCase(); }
  function niceError(e) {
    const m = (e && (e.message || e.error_description || e.msg)) || String(e);
    if (/already registered|already been registered|User already/i.test(m)) return 'Username itu sudah dipakai. Coba yang lain.';
    if (/Invalid login credentials/i.test(m)) return 'Username atau password salah.';
    if (/Email not confirmed/i.test(m)) return 'Akun belum aktif: guru perlu mematikan "Confirm email" di Supabase.';
    if (/Password should be|password.*characters/i.test(m)) return 'Password minimal 6 karakter.';
    if (/Database error saving new user/i.test(m)) return 'Username tidak valid (3–20 huruf kecil, angka, titik atau _).';
    if (/Not enough stars/i.test(m)) return 'Bintangmu belum cukup.';
    if (/Already owned/i.test(m)) return 'Kamu sudah punya item ini.';
    if (/Item not found/i.test(m)) return 'Item ini sudah tidak dijual.';
    if (/do not own item/i.test(m)) return 'Item itu belum kamu beli.';
    if (/Failed to fetch|NetworkError|offline/i.test(m)) return 'Tidak ada koneksi internet.';
    return m;
  }
  async function signUp(username, password, displayName) {
    username = cleanUser(username);
    if (!usernameOk(username)) throw new Error('Username: 3–20 huruf kecil, angka, titik atau _ (tanpa spasi).');
    if (!password || password.length < 6) throw new Error('Password minimal 6 karakter.');
    displayName = String(displayName || '').trim().replace(/\s+/g, ' ');
    if (displayName.length < 2 || displayName.length > 28) throw new Error('Nama tampilan 2–28 karakter.');
    await ready;
    const { data, error } = await client.auth.signUp({ email: emailFor(username), password, options: { data: { username, display_name: displayName } } });
    if (error) throw new Error(niceError(error));
    if (!data.session) throw new Error('Akun dibuat, tapi belum bisa login: guru perlu mematikan "Confirm email" di Supabase.');
    user = data.session.user; adoptOwner(user.id);
    await loadProfile();
    return user;
  }
  async function signIn(username, password) {
    username = cleanUser(username);
    await ready;
    const { data, error } = await client.auth.signInWithPassword({ email: emailFor(username), password });
    if (error) throw new Error(niceError(error));
    user = data.user; adoptOwner(user.id);
    await loadProfile();
    return user;
  }
  async function signOut() {
    await ready;
    try { await syncAll(); } catch (e) { /* keep going */ }
    const unsynced = pendingSlugs();
    try { await client.auth.signOut(); } catch (e) { /* offline: local session is still removed below */ }
    clearLocalGames();
    user = null; profile = null;
    return unsynced;
  }

  /* ---------- profile, wallet, shop ---------- */
  async function loadProfile() {
    if (!user) return null;
    const { data, error } = await client.from('profiles').select('id, username, display_name, avatar').eq('id', user.id).single();
    if (error) throw new Error(niceError(error));
    profile = data; return data;
  }
  async function updateProfile(patch) {
    const p = {};
    if (patch.display_name != null) p.display_name = String(patch.display_name).trim().replace(/\s+/g, ' ');
    if (patch.avatar != null) p.avatar = patch.avatar;
    const { data, error } = await client.from('profiles').update(p).eq('id', user.id).select('id, username, display_name, avatar').single();
    if (error) throw new Error(niceError(error));
    profile = data; return data;
  }
  async function wallet() {
    const { data, error } = await client.rpc('my_wallet');
    if (error) throw new Error(niceError(error));
    return data;
  }
  async function owned() {
    const { data, error } = await client.from('purchases').select('item_id');
    if (error) throw new Error(niceError(error));
    return new Set(data.map((r) => r.item_id));
  }
  async function buy(itemId) {
    const { data, error } = await client.rpc('buy_item', { p_item: itemId });
    if (error) throw new Error(niceError(error));
    return data;
  }

  /* ---------- sync engine ---------- */
  const t = (iso) => (iso ? Date.parse(iso) : 0);
  const lastBest = {};
  const pendingSlugs = () => Object.entries(readMeta().saves).filter(([, s]) => s && s.dirty).map(([slug]) => slug);
  async function push(slug) {
    const g = bySlug(slug), data = localSave(slug);
    if (!user || !g || !data) return null;
    const { data: row, error } = await client.from('game_saves')
      .upsert({ user_id: user.id, game: slug, data }, { onConflict: 'user_id,game' })
      .select('updated_at, stars, best_stars').single();
    if (error) throw new Error(niceError(error));
    const m = readMeta(); m.saves[slug] = { rev: row.updated_at, dirty: false }; writeMeta(m);
    lastBest[slug] = row.best_stars;
    setStatus('saved');
    return row;
  }
  function schedulePush(slug) {
    clearTimeout(pushTimers[slug]);
    pushTimers[slug] = setTimeout(() => {
      if (!readyDone || !user) return;
      setStatus('saving');
      push(slug).catch(() => setStatus('offline'));
    }, 1500);
  }
  // Decide between a cloud row and the local save for one game. Returns 'pulled' | 'pushed' | 'same' | 'none'.
  async function reconcile(slug, row, dirtyAtLoad) {
    const g = bySlug(slug), meta = readMeta(), s = meta.saves[slug] || {};
    const local = localSave(slug);
    const dirty = dirtyAtLoad != null ? dirtyAtLoad : !!s.dirty;
    const cloudNewer = row && t(row.updated_at) > t(s.rev);
    if (row && cloudNewer && (!dirty || !local)) {
      setRaw(g.key, JSON.stringify(row.data));
      const m = readMeta(); m.saves[slug] = { rev: row.updated_at, dirty: false }; writeMeta(m);
      return 'pulled';
    }
    if (row && cloudNewer && dirty && local) {
      // Played offline here AND somewhere else: keep the save with more stars.
      if (hubCountStars(row.data) >= hubCountStars(local)) {
        setRaw(g.key, JSON.stringify(row.data));
        const m = readMeta(); m.saves[slug] = { rev: row.updated_at, dirty: false }; writeMeta(m);
        return 'pulled';
      }
      await push(slug); return 'pushed';
    }
    if (local && (dirty || !row)) { await push(slug); return 'pushed'; }
    return row ? 'same' : 'none';
  }
  // Hub: bring every game's save up to date in both directions.
  async function syncAll() {
    await ready;
    if (!user) return [];
    const { data: rows, error } = await client.from('game_saves').select('game, data, stars, best_stars, updated_at');
    if (error) throw new Error(niceError(error));
    const out = [];
    for (const g of GAMES) {
      const row = rows.find((r) => r.game === g.slug) || null;
      let res = 'none';
      try { res = await reconcile(g.slug, row, null); } catch (e) { res = 'error'; }
      const best = lastBest[g.slug] != null ? lastBest[g.slug] : row ? row.best_stars : 0;
      out.push({ slug: g.slug, result: res, stars: hubCountStars(localSave(g.slug)), best });
    }
    return out;
  }
  // Game page: one game.
  async function syncGame(slug, dirtyAtLoad, snapshot) {
    const { data: row, error } = await client.from('game_saves').select('game, data, updated_at').eq('game', slug).maybeSingle();
    if (error) throw new Error(niceError(error));
    const res = await reconcile(slug, row, dirtyAtLoad);
    if (res === 'pulled' && LS.getItem(bySlug(slug).key) !== snapshot) {
      const flag = 'arcade-reload-' + slug, last = +sessionStorage.getItem(flag) || 0;
      if (Date.now() - last > 15000) { sessionStorage.setItem(flag, String(Date.now())); location.reload(); return 'reloading'; }
    }
    return res;
  }
  // Hub, right before opening a game: put the player's name in the save so the game skips its sign-up screen.
  function prepareLaunch(slug) {
    const g = bySlug(slug);
    if (!g || !g.nameField || !profile) return;
    const d = localSave(slug) || {};
    if (d[g.nameField] === profile.display_name && (!g.handleField || d[g.handleField])) return;
    d[g.nameField] = profile.display_name;
    if (g.handleField && !d[g.handleField]) d[g.handleField] = profile.username;
    setRaw(g.key, JSON.stringify(d)); // not marked dirty: a name alone must never overwrite a cloud save
  }

  /* ---------- in-game pill ---------- */
  let pill = null;
  const STATUS = {
    guest: ['👤', 'Belum login — progres hanya di perangkat ini. Ketuk untuk login.'],
    syncing: ['🔄', 'Menyinkronkan…'], saving: ['☁️', 'Menyimpan…'], saved: ['☁️', 'Tersimpan di cloud'],
    offline: ['⚠️', 'Offline — progres disimpan di perangkat dan dikirim nanti'],
  };
  function setStatus(st) {
    if (!pill) return;
    const [ic, tip] = STATUS[st] || STATUS.saved;
    pill.querySelector('.ac-ic').textContent = ic;
    pill.querySelector('.ac-tip').textContent = tip;
    pill.dataset.st = st;
  }
  function homeUrl() { return new URL('../../', location.href).href; }
  function mountPill() {
    if (!GAME_SLUG || pill) return;
    const css = document.createElement('style');
    css.textContent = `#arcade-pill{position:fixed;left:10px;bottom:10px;z-index:2147483000;display:flex;align-items:center;gap:4px;padding:4px;border-radius:999px;background:rgba(20,18,40,.78);backdrop-filter:blur(6px);box-shadow:0 4px 14px rgba(0,0,0,.25);font:600 12px/1 system-ui,sans-serif;color:#fff;opacity:.55;transition:opacity .2s}
#arcade-pill:hover,#arcade-pill.open{opacity:1}#arcade-pill button{all:unset;cursor:pointer;display:grid;place-items:center;min-width:28px;height:28px;border-radius:999px;padding:0 6px}
#arcade-pill button:hover{background:rgba(255,255,255,.14)}#arcade-pill .ac-tip,#arcade-pill .ac-home-t{display:none;white-space:nowrap;padding-right:4px}
#arcade-pill.open .ac-tip,#arcade-pill.open .ac-home-t{display:inline}#arcade-pill[data-st=offline]{background:rgba(150,60,20,.85)}
@media print{#arcade-pill{display:none}}`;
    document.head.appendChild(css);
    pill = document.createElement('div');
    pill.id = 'arcade-pill';
    pill.innerHTML = '<button class="ac-home" title="English Arcade Home">🏠<span class="ac-home-t">&nbsp;Home</span></button><button class="ac-st"><span class="ac-ic">🔄</span></button><span class="ac-tip"></span>';
    pill.querySelector('.ac-home').onclick = () => { location.href = homeUrl(); };
    pill.querySelector('.ac-st').onclick = () => {
      if (pill.dataset.st === 'guest') { location.href = homeUrl(); return; }
      pill.classList.toggle('open');
      if (pill.dataset.st === 'offline' && user) { setStatus('saving'); push(GAME_SLUG).catch(() => setStatus('offline')); }
    };
    document.body.appendChild(pill);
    setStatus('syncing');
  }

  /* ---------- boot ---------- */
  const ready = init().catch((e) => { console.warn('[cloud]', e.message); return null; });

  if (GAME_SLUG) {
    const g = bySlug(GAME_SLUG);
    const meta0 = readMeta();
    const dirtyAtLoad = !!(meta0.saves[GAME_SLUG] && meta0.saves[GAME_SLUG].dirty);
    const snapshot = g ? LS.getItem(g.key) : null;
    if (document.body) mountPill(); else document.addEventListener('DOMContentLoaded', mountPill);
    ready.then(async (u) => {
      if (!pill) mountPill();
      if (!u) { readyDone = true; setStatus(client ? 'guest' : 'offline'); return; }
      try {
        const res = await syncGame(GAME_SLUG, dirtyAtLoad, snapshot);
        if (res === 'reloading') return;
        readyDone = true;
        if (readMeta().saves[GAME_SLUG] && readMeta().saves[GAME_SLUG].dirty) await push(GAME_SLUG);
        setStatus('saved');
      } catch (e) { readyDone = true; setStatus('offline'); }
    });
    const flush = () => { if (readyDone && user && readMeta().saves[GAME_SLUG] && readMeta().saves[GAME_SLUG].dirty) push(GAME_SLUG).catch(() => setStatus('offline')); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
    setInterval(flush, 30000);
  } else {
    ready.then(() => { readyDone = true; });
  }

  window.Cloud = {
    ready, get client() { return client; }, get user() { return user; }, get profile() { return profile; },
    signUp, signIn, signOut, loadProfile, updateProfile, wallet, owned, buy,
    syncAll, syncGame, prepareLaunch, localSave, localStars: (slug) => hubCountStars(localSave(slug)),
    gameBySlug: bySlug, niceError, pendingSlugs,
  };
})();
