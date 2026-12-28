/* ============================================================
   English Arcade · Home hub (single-page app, hash routes)
   #/login  #/home  #/wardrobe  #/shop[/itemId]  #/profile  #/admin[/username]
   Needs: HUB_CONFIG, HUB_GAMES, Cloud (shared/), avatar.js,
          art.js (drawings), progress.js (mission, streak, goals)
   ============================================================ */
(function () {
  'use strict';

  const W = window;
  const doc = document;
  const GAMES = W.HUB_GAMES || [];
  const LEVELS = (W.HUB_LEVELS || [{ id: 'SMA', icon: '🎮', name: 'Semua game', sub: '' }]).filter((l) => GAMES.some((g) => g.level === l.id));
  const MAX_TOTAL = GAMES.reduce((t, g) => t + g.maxStars, 0);
  const CAT = W.AVATAR_CATALOG || [];
  const SLOTS = W.AVATAR_SLOTS || [];
  const ITEMS = W.AVATAR_ITEMS || {};
  const MUTE_KEY = 'arcade-hub-muted';
  const META_KEY = 'arcade-cloud-meta';
  const PROFILE_KEY = 'arcade-hub-profile';   // last profile, so the Home still opens offline
  const USER_RE = /^[a-z0-9_.]{3,20}$/;
  const Art = W.HUB_ART, Prog = W.HUB_PROGRESS;
  const icon = Art.icon, star = Art.starIcon;
  const WIDE = W.matchMedia ? W.matchMedia('(min-width: 960px)') : { matches: true };

  const $ = (s, r) => (r || doc).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const sameAvatar = (a, b) => SLOTS.every((s) => (a && a[s.id]) === (b && b[s.id]));
  const slotInfo = (id) => SLOTS.find((s) => s.id === id) || { id, label: id, icon: '•' };
  const gameBySlug = (slug) => GAMES.find((g) => g.slug === slug);
  const fmt = (n) => (n == null || isNaN(n) ? '…' : String(n));
  const pct = (a, b) => (b ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
  function lsGet(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { W.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }

  /* ================= state ================= */
  const S = {
    phase: 'boot',            // boot | auth | app | fatal
    bootMsg: 'Menyiapkan arcade…',
    fatal: null,              // { msg, retry: 'reload' | 'profile' }
    route: { name: 'home', arg: null },
    profile: null, wallet: null, owned: null,
    sync: null, syncState: 'idle', syncError: '', syncedAt: 0,
    auth: { tab: 'login', busy: false, error: '', fieldErr: {}, f: { login: {}, register: {} }, showPw: false },
    wr: { slot: 'hair', base: null, draft: null, sel: null, busy: false, err: '' },
    shop: { slot: 'top', filter: 'all', sel: null, busy: false, err: '' },
    prof: { busy: '', err: '', ok: '', name: null },
    isAdmin: false,
    adm: { list: null, busy: false, err: '', q: '', sort: 'stars', show: 'all', loadedAt: 0, detail: null, detailId: null, detailBusy: false, detailErr: '', act: '' },
    prog: Prog.blank(), offline: false, touring: false, install: null,
    muted: lsGet(MUTE_KEY) === '1',
  };

  /* ================= sound (procedural WebAudio) ================= */
  const Sound = (function () {
    let ctx = null;
    function ac() {
      if (S.muted) return null;
      if (!ctx) {
        const AC = W.AudioContext || W.webkitAudioContext;
        if (!AC) return null;
        try { ctx = new AC(); } catch (e) { return null; }
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(freq, t0, dur, type, vol, to) {
      const c = ac();
      if (!c) return;
      try {
        const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + dur + 0.03);
      } catch (e) { /* ignore audio errors */ }
    }
    return {
      click() { tone(520, 0, 0.06, 'triangle', 0.1, 380); },
      tab() { tone(760, 0, 0.05, 'sine', 0.07); },
      pick() { tone(660, 0, 0.08, 'triangle', 0.11, 990); },
      coin() { tone(988, 0, 0.08, 'square', 0.05); tone(1319, 0.07, 0.2, 'square', 0.05); },
      buy() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.22, 'triangle', 0.13)); tone(1568, 0.34, 0.4, 'sine', 0.09); },
      error() { tone(220, 0, 0.2, 'sawtooth', 0.05, 150); },
      play() { tone(392, 0, 0.08, 'square', 0.05); tone(587, 0.07, 0.1, 'square', 0.05); tone(784, 0.14, 0.22, 'square', 0.05); },
    };
  })();

  /* ================= helpers: items, ownership, progress ================= */
  const isOwned = (it) => !!it && (it.price === 0 || !!(S.owned && S.owned.has(it.id)));
  const balance = () => (S.wallet ? S.wallet.balance : null);
  const equipped = () => W.normalizeAvatar(S.profile && S.profile.avatar);
  function sanitize(av) {
    const a = W.normalizeAvatar(av);
    if (S.owned) SLOTS.forEach((s) => { if (!isOwned(ITEMS[a[s.id]])) a[s.id] = W.DEFAULT_AVATAR[s.id]; });
    return a;
  }
  function gameBest(g) {
    let b = 0;
    try { b = Cloud.localStars(g.slug) || 0; } catch (e) { b = 0; }
    const e = S.sync && S.sync.find((r) => r.slug === g.slug);
    if (e) b = Math.max(b, e.best || 0, e.stars || 0);
    return Math.max(0, Math.min(b, g.maxStars));
  }
  const totalBest = () => GAMES.reduce((t, g) => t + gameBest(g), 0);
  // Where to earn more stars: the same game Home recommends (nothing once every star is collected).
  function suggestGame() {
    const n = Prog.nextGame(GAMES, bestMap(), S.prog, savedAtMap(), gradeNow());
    return n && n.reason !== 'replay' ? n : null;
  }
  function pendingSlugs() {
    try {
      const m = JSON.parse(lsGet(META_KEY)) || {};
      return Object.keys(m.saves || {}).filter((k) => m.saves[k] && m.saves[k].dirty);
    } catch (e) { return []; }
  }
  const gameTitles = (slugs) => slugs.map((s) => (gameBySlug(s) ? gameBySlug(s).title : s)).join(', ');

  // Thumbnail = the current look with this item applied, cropped to the interesting part.
  const THUMB = {
    skin: { vb: '40 36 120 120' },
    hair: { vb: '20 10 160 160', o: { hijab: 'hijab-none', hat: 'hat-none', accessory: 'acc-none' } },
    hairColor: { vb: '20 10 160 160', o: { hijab: 'hijab-none', hat: 'hat-none', accessory: 'acc-none' } },
    hijab: { vb: '20 18 160 172', o: { hat: 'hat-none', accessory: 'acc-none' } },
    eyes: { vb: '58 62 84 84', o: { accessory: 'acc-none' } },
    mouth: { vb: '68 88 64 64', o: { accessory: 'acc-none', pet: 'pet-none' } },
    top: { vb: '20 112 160 96', o: { pet: 'pet-none' } },
    hat: { vb: '14 0 172 172', o: { accessory: 'acc-none' } },
    accessory: { vb: '44 58 112 112' },
    pet: { vb: '124 130 68 68' },
    background: { vb: '0 0 200 200' },
    frame: { vb: '0 0 200 200' },
  };
  function thumb(base, it, size) {
    const t = THUMB[it.slot] || THUMB.frame;
    const av = Object.assign({}, base, t.o || {}, { [it.slot]: it.id });
    if (it.slot === 'hijab' && it.id === 'hijab-none') av.hair = base.hair;
    return W.renderAvatar(av, size || 72, { viewBox: t.vb, decorative: true });
  }
  // Button colours for a game: bright colours get dark text, the rest are deepened under white text.
  const lum = (rgb) => rgb.reduce((t, v, i) => { const c = v / 255; return t + [0.2126, 0.7152, 0.0722][i] * (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)); }, 0);
  function tone(hex) {
    let rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    if (lum(rgb) > 0.29) return `--c:${hex};--bb:${hex};--bt:#1c1533`;
    while (1.05 / (lum(rgb) + 0.05) < 4.6) rgb = rgb.map((v) => Math.floor(v * 0.95));
    return `--c:${hex};--bb:rgb(${rgb.join(',')});--bt:#fff`;
  }
  const rarityTag = (it) => { const r = W.avatarRarity(it.price); return `<span class="rarity r-${r.id}">${r.label}</span>`; };

  /* ================= hub progress (this device) ================= */
  const uid = () => (S.profile && S.profile.id) || null;
  const saveProg = () => { if (uid()) Prog.save(uid(), S.prog); };
  function bestMap() { const m = {}; GAMES.forEach((g) => { m[g.slug] = gameBest(g); }); return m; }
  function savedAtMap() { const m = {}; (S.sync || []).forEach((r) => { if (r.at) m[r.slug] = r.at; }); return m; }
  // Chosen level, else the level the student has clearly been playing.
  function gradeNow() {
    if (S.prog.grade) return S.prog.grade;
    const played = (id) => GAMES.some((g) => g.level === id && gameBest(g) > 0);
    return played('SMA') && !played('SMP') ? 'SMA' : null;
  }
  // Stars per level from the save on this device, best levels first.
  function levelStars(g) {
    let d = null;
    try { d = Cloud.localSave(g.slug); } catch (e) { d = null; }
    const raw = d && d.stars && typeof d.stars === 'object' ? (Array.isArray(d.stars) ? d.stars : Object.values(d.stars)) : [];
    const list = raw.map((v) => Math.max(0, Math.min(3, parseInt(v, 10) || 0))).filter((v) => v > 0).sort((a, b) => b - a).slice(0, g.levels);
    return { list, done: list.length };
  }
  function meter(g) {
    const l = levelStars(g);
    let cells = '';
    for (let i = 0; i < g.levels; i++) cells += `<i class="s${l.list[i] || 0}"></i>`;
    return `<div class="levels" role="img" aria-label="${l.done} dari ${g.levels} level selesai">${cells}</div>`;
  }

  /* ================= routing ================= */
  const ROUTES = ['home', 'wardrobe', 'shop', 'profile', 'admin'];
  function parseHash() {
    const parts = (location.hash || '').replace(/^#\/?/, '').split('/');
    let arg = parts[1] || null;
    if (arg) { try { arg = decodeURIComponent(arg); } catch (e) { arg = null; } }
    return { name: parts[0] || '', arg };
  }
  function setHash(name, arg) {
    const h = '#/' + name + (arg ? '/' + encodeURIComponent(arg) : '');
    if (location.hash !== h) history.replaceState(null, '', h);
  }
  const wrDirty = () => !!(S.wr.draft && S.wr.base && !sameAvatar(S.wr.draft, S.wr.base));

  function onHashChange() {
    const r = parseHash();
    if (S.phase === 'auth') { if (r.name !== 'login') setHash('login'); return; }
    if (S.phase !== 'app') return;
    if (!ROUTES.includes(r.name) || (r.name === 'admin' && !S.isAdmin)) { setHash('home'); applyRoute({ name: 'home', arg: null }); return; }
    if (S.route.name === 'wardrobe' && r.name !== 'wardrobe' && wrDirty()) {
      const target = location.hash;
      history.replaceState(null, '', '#/wardrobe');
      confirmLeaveWardrobe(target);
      return;
    }
    applyRoute(r);
  }
  function applyRoute(r) {
    const changed = S.route.name !== r.name;
    S.route = r;
    if (r.name === 'shop' && r.arg && ITEMS[r.arg]) { S.shop.slot = ITEMS[r.arg].slot; S.shop.sel = r.arg; }
    if (r.name === 'wardrobe' && !wrDirty()) S.wr.draft = null;   // re-read the saved look
    if (r.name === 'profile' && changed) { S.prof.err = ''; S.prof.ok = ''; S.prof.name = null; }
    render();
    if (r.name === 'admin') adminEnter();
    if (changed) { W.scrollTo(0, 0); const v = $('#view'); if (v) v.focus({ preventScroll: true }); }
  }
  async function confirmLeaveWardrobe(target) {
    const v = await openModal({
      icon: icon('shirt'), title: 'Simpan perubahan?',
      body: '<p>Kamu mengganti look avatar tapi belum menyimpannya.</p>',
      actions: [{ label: 'Tetap di sini', value: 'stay', cls: 'ghost' }, { label: 'Buang', value: 'discard', cls: 'danger' }, { label: 'Simpan', value: 'save', cls: 'primary' }],
    });
    if (v === 'save') { if (!(await saveWardrobe())) return; }
    else if (v === 'discard') { S.wr.draft = clone(S.wr.base); }
    else return;
    location.hash = target;
  }

  /* ================= boot / session ================= */
  async function boot() {
    S.phase = 'boot'; S.bootMsg = 'Menyiapkan arcade…'; render();
    if (!W.Cloud || !W.renderAvatar) {
      S.phase = 'fatal'; S.fatal = { msg: 'File English Arcade tidak lengkap. Muat ulang halaman.', retry: 'reload' }; render(); return;
    }
    let u = null;
    try { u = await Cloud.ready; } catch (e) { u = null; }
    if (!Cloud.client) {
      S.phase = 'fatal'; S.fatal = { msg: 'Tidak bisa terhubung ke server English Arcade. Cek koneksi internet, lalu coba lagi.', retry: 'reload' }; render(); return;
    }
    if (!u) { toAuth(); return; }
    await enterApp(false);
  }
  function toAuth() {
    S.phase = 'auth'; S.auth.busy = false;
    setHash('login'); render();
  }
  const readCache = () => { try { return JSON.parse(lsGet(PROFILE_KEY)); } catch (e) { return null; } };
  function cacheProfile() { if (S.profile) lsSet(PROFILE_KEY, JSON.stringify(S.profile)); }
  function dropCache() { try { W.localStorage.removeItem(PROFILE_KEY); } catch (e) { /* ignore */ } }

  async function enterApp(welcome) {
    S.phase = 'boot'; S.bootMsg = 'Memuat profil…'; render();
    S.offline = false;
    try { S.profile = await Cloud.loadProfile(); cacheProfile(); }
    catch (e) {
      // Flaky school Wi-Fi: a logged-in student still gets the Home and the games.
      const c = readCache();
      if (c && Cloud.user && c.id === Cloud.user.id && /koneksi|fetch|network/i.test(e.message || '')) { S.profile = c; S.offline = true; }
      else { S.phase = 'fatal'; S.fatal = { msg: e.message || 'Profil tidak bisa dimuat.', retry: 'profile' }; render(); return; }
    }
    if (!S.profile) { toAuth(); return; }
    S.prog = Prog.load(S.profile.id);
    S.isAdmin = await checkAdmin();
    S.phase = 'app';
    const r = parseHash();
    const okRoute = ROUTES.includes(r.name) && (r.name !== 'admin' || S.isAdmin);
    if (!okRoute) setHash('home');
    S.route = okRoute ? r : { name: 'home', arg: null };
    if (S.route.name === 'shop' && S.route.arg && ITEMS[S.route.arg]) { S.shop.slot = ITEMS[S.route.arg].slot; S.shop.sel = S.route.arg; }
    render();
    if (welcome) toast('Selamat datang, ' + S.profile.display_name + '!', 'ok');
    refreshAll();
    if (S.route.name === 'admin') adminEnter();
  }
  async function refreshAll() {
    if (S.syncState === 'syncing' || S.phase !== 'app') return;
    const me = uid();
    S.syncState = 'syncing'; S.syncError = ''; softRender();
    try {
      const rows = await Cloud.syncAll();
      if (uid() !== me) return;                          // logged out while syncing
      S.sync = rows;
      const res = await Promise.all([Cloud.wallet(), Cloud.owned()]);
      if (uid() !== me) return;
      S.wallet = res[0]; S.owned = res[1];
      const failed = S.sync.filter((r) => r.result === 'error').map((r) => r.slug);
      S.syncState = failed.length ? 'error' : 'ok';
      S.syncError = failed.length ? 'Gagal sinkron: ' + gameTitles(failed) : '';
      S.syncedAt = Date.now();
    } catch (e) {
      if (uid() !== me) return;
      S.syncState = 'error'; S.syncError = e.message || 'Gagal sinkron.';
      try { if (!S.wallet) S.wallet = await Cloud.wallet(); if (!S.owned) S.owned = await Cloud.owned(); } catch (e2) { /* stay offline */ }
    }
    if (S.phase !== 'app') return;
    if (S.syncState === 'ok') afterSync();
    softRender();
  }
  // Fresh numbers from the cloud: update mission + streak, celebrate new stars, greet first-timers.
  function afterSync() {
    const bests = bestMap(), now = Date.now();
    const res = Prog.observe(S.prog, bests, savedAtMap(), now);
    const today = Prog.dayKey(now);
    const missionDone = Prog.todayStars(S.prog, bests, now) >= Prog.DAILY_GOAL && S.prog.mission !== today;
    if (missionDone) S.prog.mission = today;
    const newcomer = !S.prog.tour && totalBest() === 0;
    if (!S.prog.tour && !newcomer) S.prog.tour = true;   // existing players don't need the tour
    saveProg();
    if (res.gained > 0) {
      const t = Prog.target(S.prog, CAT, S.owned, balance());
      const ready = t && t.pinned && balance() >= t.item.price;
      celebrate({
        art: star('big'), title: '+' + res.gained + ' bintang!',
        sub: ready ? 'Targetmu "' + t.item.name + '" sudah bisa dibeli!' : missionDone ? 'Misi hari ini selesai!' : 'Mantap, terus kumpulkan!',
      });
      Sound.buy();
    } else if (missionDone) { toast('Misi hari ini selesai!', 'ok'); Sound.coin(); }
    if (newcomer && S.route.name === 'home') startTour();
  }
  async function refreshWallet() {
    try { const res = await Promise.all([Cloud.wallet(), Cloud.owned()]); S.wallet = res[0]; S.owned = res[1]; softRender(); } catch (e) { /* keep old */ }
  }

  /* ================= first visit ================= */
  async function startTour() {
    if (S.touring || S.phase !== 'app' || doc.body.classList.contains('modal-open')) return;
    S.touring = true;
    const me = uid();
    const toasts = $('#toast-root');
    if (toasts) toasts.textContent = '';                // the tour does the greeting
    const finish = () => { S.touring = false; if (uid() !== me) return; S.prog.tour = true; saveProg(); softRender(); };
    let v = await openModal({
      icon: W.renderAvatar(S.profile.avatar, 96, { decorative: true }), title: 'Halo, ' + esc(S.profile.display_name) + '!',
      body: '<p>Selamat datang di English Arcade. Kamu kelas berapa?</p><p class="muted small">Biar game yang cocok muncul paling atas. Bisa diganti di Profile.</p>',
      actions: [{ label: 'Lewati', value: 'skip', cls: 'ghost' }, { label: 'SMP (VII–IX)', value: 'SMP', cls: 'accent' }, { label: 'SMA (X–XII)', value: 'SMA', cls: 'primary' }],
    });
    if (uid() !== me) return finish();
    if (v !== 'SMP' && v !== 'SMA') return finish();
    S.prog.grade = v; saveProg(); softRender();
    v = await openModal({
      icon: star('big'), title: 'Cara mainnya',
      body: `<ol class="tour-steps">
        <li><span class="ts-ic">${icon('play')}</span><span><b>Main game</b> — tiap level memberi sampai 3 bintang.</span></li>
        <li><span class="ts-ic">${icon('bag')}</span><span><b>Belanja di Shop</b> — tukar bintang dengan item avatar.</span></li>
        <li><span class="ts-ic">${icon('flame')}</span><span><b>Misi harian</b> — raih ${Prog.DAILY_GOAL} bintang baru tiap hari.</span></li></ol>`,
      actions: [{ label: 'Lewati', value: 'skip', cls: 'ghost' }, { label: 'Lanjut', value: 'next', cls: 'primary' }],
    });
    if (v !== 'next' || uid() !== me) return finish();
    const n = Prog.nextGame(GAMES, bestMap(), S.prog, savedAtMap(), gradeNow());
    if (!n) return finish();
    v = await openModal({
      title: 'Mulai dari sini',
      body: `<div class="tour-art">${Art.gameArt(n.game.slug)}</div><p><b>${esc(n.game.title)}</b></p><p class="muted small">${esc(n.game.desc)}</p>`,
      actions: [{ label: 'Lihat semua game', value: 'later', cls: 'ghost' }, { label: 'Main sekarang', value: 'play', cls: 'primary' }],
    });
    finish();
    if (v === 'play' && uid() === me) launch(n.game.slug);
  }

  /* ================= views ================= */
  const spinner = '<span class="spin" aria-hidden="true"></span>';

  function viewBoot() {
    return `<section class="center-screen"><div class="boot-card card pop-in">
      <div class="boot-logo"><span class="logo-badge big" aria-hidden="true">EA</span></div><h1 class="title-xl">English <b>Arcade</b></h1>
      <p class="muted" role="status">${spinner} ${esc(S.bootMsg)}</p></div></section>`;
  }
  function viewFatal() {
    const f = S.fatal || {};
    return `<section class="center-screen"><div class="boot-card card pop-in" role="alert">
      <div class="boot-logo big-ic">${icon('warn')}</div><h1 class="title-lg">Ups, ada masalah</h1>
      <p>${esc(f.msg)}</p>
      <div class="row-center"><button class="btn primary" data-act="retry" data-key="retry">${icon('refresh')} Coba lagi</button>
      ${f.retry === 'profile' ? '<button class="btn ghost" data-act="logout-now" data-key="lo">Logout</button>' : ''}</div></div></section>`;
  }

  function field(form, name, label, type, opts) {
    opts = opts || {};
    const v = S.auth.f[form][name] || '';
    const err = S.auth.fieldErr[name];
    const id = form + '-' + name;
    const pw = type === 'password';
    return `<div class="field${err ? ' has-err' : ''}">
      <label for="${id}">${label}</label>
      <div class="input-wrap"><input id="${id}" name="${name}" type="${pw && S.auth.showPw ? 'text' : type}" value="${esc(v)}" data-key="${id}"
        autocomplete="${opts.ac || 'off'}" ${opts.max ? `maxlength="${opts.max}"` : ''} autocapitalize="off" spellcheck="false" ${err ? `aria-invalid="true" aria-describedby="${id}-e"` : (opts.hint ? `aria-describedby="${id}-h"` : '')}>
      ${pw ? `<button type="button" class="pw-eye" data-act="pw-toggle" data-key="eye-${id}" aria-label="${S.auth.showPw ? 'Sembunyikan' : 'Tampilkan'} password">${icon(S.auth.showPw ? 'eyeoff' : 'eye')}</button>` : ''}</div>
      ${err ? `<p class="f-err" id="${id}-e">${esc(err)}</p>` : opts.hint ? `<p class="f-hint" id="${id}-h">${opts.hint}</p>` : ''}
    </div>`;
  }
  function viewAuth() {
    const A = S.auth, reg = A.tab === 'register';
    const offline = !W.Cloud || !Cloud.client || W.navigator.onLine === false;
    const floaters = GAMES.map((g, i) => `<span class="floater f${i}" style="--c:${g.color}">${Art.gameIcon(g.slug)}</span>`).join('');
    const formErr = A.error ? `<div class="form-err" role="alert">${icon('warn')} ${esc(A.error)}</div>` : '';
    const form = reg
      ? `<form data-form="register" novalidate>
          ${field('register', 'username', 'Username', 'text', { max: 20, ac: 'username', hint: '3–20 huruf kecil, angka, titik atau _ · contoh: <b>budi.s</b>' })}
          ${field('register', 'display', 'Nama tampilan', 'text', { max: 28, ac: 'nickname', hint: 'Nama yang muncul di game (2–28 karakter).' })}
          ${field('register', 'password', 'Password', 'password', { ac: 'new-password', hint: 'Minimal 6 karakter.' })}
          ${field('register', 'confirm', 'Ulangi password', 'password', { ac: 'new-password' })}
          ${formErr}
          <button type="submit" class="btn primary big wide" data-key="reg-submit" ${A.busy || offline ? 'disabled' : ''}>${A.busy ? spinner + ' Membuat akun…' : 'Buat akun'}</button>
        </form>`
      : `<form data-form="login" novalidate>
          ${field('login', 'username', 'Username', 'text', { max: 20, ac: 'username' })}
          ${field('login', 'password', 'Password', 'password', { ac: 'current-password' })}
          ${formErr}
          <button type="submit" class="btn primary big wide" data-key="login-submit" ${A.busy || offline ? 'disabled' : ''}>${A.busy ? spinner + ' Masuk…' : icon('play') + ' Masuk'}</button>
        </form>`;
    return `<section class="auth">
      <div class="auth-hero">
        <div class="floaters" aria-hidden="true">${floaters}</div>
        <div class="auth-logo pop-in"><span class="logo-badge big" aria-hidden="true">EA</span>
          <h1 class="title-xl">English <b>Arcade</b></h1></div>
        <p class="tagline">${GAMES.length} game seru buat jago bahasa Inggris. Kumpulkan bintang ${star()} buka item keren, dandani avatarmu!</p>
      </div>
      <div class="auth-card card pop-in">
        ${offline ? '<div class="banner warn" role="alert">Kamu sedang offline atau server tidak bisa dihubungi. <button class="link-btn" data-act="reload">Muat ulang</button></div>' : ''}
        <div class="seg" role="tablist" aria-label="Masuk atau daftar">
          <button role="tab" class="seg-btn${reg ? '' : ' on'}" aria-selected="${!reg}" data-act="auth-tab" data-tab="login" data-key="tab-login">Masuk</button>
          <button role="tab" class="seg-btn${reg ? ' on' : ''}" aria-selected="${reg}" data-act="auth-tab" data-tab="register" data-key="tab-register">Daftar</button>
        </div>
        ${form}
        <p class="note">${icon('key')} <b>Tidak pakai e-mail</b>, jadi ingat baik-baik username &amp; password-mu.
          Lupa password? Minta gurumu untuk me-reset-nya.</p>
      </div>
    </section>`;
  }

  function syncChip() {
    if (S.offline) return `<div class="sync-chip error" role="status">${icon('warn')}<span>Mode offline</span><button class="btn tiny" data-act="retry-online" data-key="sync">Coba lagi</button></div>`;
    const st = S.syncState;
    if (st === 'syncing') return `<div class="sync-chip syncing" role="status">${spinner}<span>Menyinkronkan progres…</span></div>`;
    if (st === 'error') return `<div class="sync-chip error" role="status">${icon('warn')}<span>${esc(S.syncError || 'Offline')}</span><button class="btn tiny" data-act="sync" data-key="sync">Coba lagi</button></div>`;
    if (st === 'ok') {
      const min = Math.floor((Date.now() - S.syncedAt) / 60000);
      return `<div class="sync-chip ok" role="status">${icon('cloud')}<span>Tersimpan di cloud · ${min < 1 ? 'baru saja' : min + ' mnt lalu'}</span><button class="icon-btn tiny" data-act="sync" data-key="sync" aria-label="Sinkronkan lagi">${icon('refresh')}</button></div>`;
    }
    return '';
  }

  const orderedLevels = () => {
    const mine = gradeNow();
    return mine ? LEVELS.slice().sort((a, b) => (b.id === mine) - (a.id === mine)) : LEVELS;
  };
  function playerCard(tb) {
    const p = S.profile, w = S.wallet, g = gradeNow();
    return `<section class="card player" aria-label="Profil kamu">
      <a class="player-av" href="#/wardrobe" aria-label="Ganti look di Wardrobe">${W.renderAvatar(p.avatar, 92, { live: true, decorative: true })}<span class="edit-badge">${icon('pencil')}</span></a>
      <div class="player-info">
        <h1 class="hero-name">${esc(p.display_name)}</h1>
        <p class="hero-user">@${esc(p.username)}${g ? ` · <span class="grade-chip">${g}</span>` : ''}</p>
        <a class="wallet-big" href="#/shop" aria-label="Saldo ${fmt(w && w.balance)} bintang, buka Shop">${star()}<b>${fmt(w && w.balance)}</b><span>bintang · Shop</span></a>
      </div>
      <div class="total">
        <div class="total-head"><span>Semua game</span><b>${tb}/${MAX_TOTAL} ${star()}</b></div>
        <div class="bar big" role="progressbar" aria-label="Total progress" aria-valuemin="0" aria-valuemax="${MAX_TOTAL}" aria-valuenow="${tb}"><i style="width:${pct(tb, MAX_TOTAL)}%"></i></div>
      </div>
      ${syncChip()}
    </section>`;
  }
  function todayCard(bests, tb) {
    const now = Date.now(), goal = Prog.DAILY_GOAL;
    const got = Prog.todayStars(S.prog, bests, now);
    const st = Prog.streak(S.prog, now);
    const left = MAX_TOTAL - tb;
    const need = Math.max(1, Math.min(goal, left + got));
    const done = left <= 0 && got === 0 ? st.today : got >= need;
    const text = done ? 'Selesai! Sampai besok.' : left <= 0 ? 'Mainkan 1 game hari ini.' : `Raih <b>${need} bintang baru</b> hari ini.`;
    const t = Prog.target(S.prog, CAT, S.owned, balance());
    let shop = '';
    if (t && S.owned) {
      const bal = balance() || 0, more = t.item.price - bal;
      shop = `<a class="goal" href="#/shop/${t.item.id}" data-key="goal">
        <span class="goal-art">${thumb(equipped(), t.item, 56)}</span>
        <span class="goal-text"><small>${t.pinned ? icon('pin') + ' Targetmu' : 'Incaran berikutnya'}</small><b>${esc(t.item.name)}</b>
          ${more > 0 ? `<span class="bar"><i style="width:${pct(bal, t.item.price)}%"></i></span><small>${fmt(bal)}/${t.item.price} ${star()} · kurang ${more}</small>` : `<small class="ready">Bintangmu cukup, ketuk untuk membeli!</small>`}
        </span></a>`;
    }
    return `<section class="card today" aria-label="Misi hari ini">
      <div class="today-head"><h2 class="title-sm">${icon('target')} Misi hari ini</h2>
        <span class="streak-chip${st.today ? ' lit' : ''}" title="Hari berturut-turut bermain (dicatat di perangkat ini)">${icon('flame')} <b>${st.count}</b> hari</span></div>
      <p class="mission">${done ? `<span class="mission-ok">${icon('check')}</span> ` : ''}${text}</p>
      ${left > 0 ? `<div class="mission-row"><div class="bar big" role="progressbar" aria-label="Bintang baru hari ini" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${Math.min(got, need)}"><i style="width:${pct(Math.min(got, need), need)}%"></i></div><b>${Math.min(got, need)}/${need}</b></div>` : ''}
      <ul class="week" aria-label="7 hari terakhir">${st.week.map((d) => `<li class="${d.on ? 'on' : ''}${d.today ? ' now' : ''}"><i>${d.on ? icon('check') : ''}</i><span>${d.label}<span class="sr-only">: ${d.on ? 'bermain' : 'tidak bermain'}</span></span></li>`).join('')}</ul>
      ${shop}
    </section>`;
  }
  const NEXT_KICKER = { continue: 'Lanjutkan', start: 'Mulai dari sini', new: 'Coba game baru', replay: 'Main lagi' };
  function nextCard(bests) {
    const n = Prog.nextGame(GAMES, bests, S.prog, savedAtMap(), gradeNow());
    if (!n) return '';
    const g = n.game, best = bests[g.slug];
    return `<section class="card next" style="${tone(g.color)}" aria-label="Game berikutnya">
      <div class="next-art">${Art.gameArt(g.slug)}<span class="next-kicker">${NEXT_KICKER[n.reason]}</span></div>
      <div class="next-body">
        <h2 class="title-lg">${esc(g.title)}</h2>
        <p class="gc-tag">${esc(g.tag)}</p>
        <p class="gc-desc">${esc(g.desc)}</p>
        ${meter(g)}
        <p class="next-meta">${levelStars(g).done}/${g.levels} level · ${star()} ${best}/${g.maxStars}</p>
        <button class="btn play big wide" data-act="play" data-slug="${g.slug}" data-key="next-play">${icon('play')} ${n.reason === 'continue' ? 'Lanjut main' : 'Main sekarang'}<span class="sr-only"> ${esc(g.title)}</span></button>
      </div>
    </section>`;
  }
  function gameCard(g, i, best) {
    const done = best >= g.maxStars;
    const sticker = done ? `<span class="sticker gold">${icon('trophy')} Tamat</span>` : best > 0 ? `<span class="sticker">Lanjut</span>` : '<span class="sticker new">Baru</span>';
    return `<article class="game-card" style="${tone(g.color)};--i:${i}" data-act="play" data-slug="${g.slug}">
      <div class="gc-art">${Art.gameArt(g.slug)}${sticker}</div>
      <div class="gc-body">
        <h3 class="gc-title">${esc(g.title)}</h3>
        <p class="gc-tag">${esc(g.tag)}</p>
        <p class="gc-desc">${esc(g.desc)}</p>
        ${meter(g)}
        <div class="gc-foot"><span class="gc-stars">${star()} ${best}/${g.maxStars}</span>
          <button class="btn play" data-act="play" data-slug="${g.slug}" data-key="play-${g.slug}">${icon('play')} Main<span class="sr-only"> ${esc(g.title)}</span></button></div>
      </div>
    </article>`;
  }
  function viewHome() {
    const bests = bestMap(), tb = totalBest();
    let n = 0;
    const known = (g) => LEVELS.some((l) => l.id === g.level);
    const groups = orderedLevels().concat(GAMES.some((g) => !known(g)) ? [{ id: 'other', icon: '🎮', name: 'Lainnya', sub: '' }] : []).map((lv) => {
      const list = GAMES.filter((g) => (lv.id === 'other' ? !known(g) : g.level === lv.id));
      if (!list.length) return '';
      const got = list.reduce((t, g) => t + bests[g.slug], 0), max = list.reduce((t, g) => t + g.maxStars, 0);
      return `<section class="level-group lv-${lv.id.toLowerCase()}" aria-labelledby="lvh-${lv.id}">
        <div class="section-head level-head">
          <h2 class="title-md" id="lvh-${lv.id}">${esc(lv.name)} <span class="level-sub">${esc(lv.sub)}</span></h2>
          <span class="muted small">${list.length} game · ${star()} ${got}/${max}</span></div>
        <div class="game-grid${list.length === 1 ? ' solo' : ''}">${list.map((g) => gameCard(g, n++, bests[g.slug])).join('')}</div>
      </section>`;
    }).join('');
    return `<section class="home">
      <div class="home-side">${playerCard(tb)}${todayCard(bests, tb)}</div>
      <div class="home-main">${nextCard(bests)}<div class="games">${groups}</div></div>
    </section>`;
  }

  const slotIcon = (id) => icon(id);
  function slotTabs(slots, cur, act, dots) {
    return `<div class="tabs" role="tablist" aria-label="Kategori" data-scroll="tabs-${act}">${slots.map((s) =>
      `<button role="tab" class="tab${s.id === cur ? ' on' : ''}" aria-selected="${s.id === cur}" data-act="${act}" data-slot="${s.id}" data-key="${act}-${s.id}" tabindex="${s.id === cur ? 0 : -1}">
        ${slotIcon(s.id)} ${esc(s.label)}${dots && dots.has(s.id) ? '<i class="dot" aria-hidden="true"></i><span class="sr-only"> (ada yang bisa dibeli)</span>' : ''}</button>`).join('')}</div>`;
  }
  // A look with one item applied (hair changes take the hijab off so they can be seen).
  const withItem = (base, it) => Object.assign({}, base, { [it.slot]: it.id }, it.slot === 'hair' || it.slot === 'hairColor' ? { hijab: 'hijab-none' } : {});

  function viewWardrobe() {
    const w = S.wr;
    if (!w.draft || !wrDirty()) { w.base = sanitize(S.profile.avatar); w.draft = clone(w.base); }
    const dirty = wrDirty();
    const items = CAT.filter((i) => i.slot === w.slot);
    const sel = w.sel && ITEMS[w.sel] && ITEMS[w.sel].slot === w.slot ? ITEMS[w.sel] : null;
    const trying = sel && !isOwned(sel) && S.owned ? sel : null;
    const tiles = items.map((it) => {
      const own = isOwned(it), on = w.draft[it.slot] === it.id;
      const r = W.avatarRarity(it.price).id;
      const status = on ? 'dipakai' : own ? (it.price ? 'milikmu' : 'gratis') : 'terkunci, ' + it.price + ' bintang';
      return `<button class="tile r-${r}${on ? ' on' : ''}${own ? '' : ' locked'}${trying === it ? ' trying' : ''}" data-act="wr-pick" data-id="${it.id}" data-key="wr-${it.id}" aria-pressed="${on}" aria-label="${esc(it.name)} — ${status}">
        <span class="tile-art">${thumb(w.draft, it, 72)}</span><span class="tile-name">${esc(it.name)}</span>
        ${on ? `<span class="tile-badge check">${icon('check')}</span>` : !own ? `<span class="tile-tag price">${icon('lock')}${star()}${it.price}</span>` : it.price ? '<span class="tile-tag owned">Milikmu</span>' : ''}
      </button>`;
    }).join('');
    const status = trying
      ? `<div class="preview-note"><p><b>${esc(trying.name)}</b> ${rarityTag(trying)}</p><a class="btn tiny accent" href="#/shop/${trying.id}" data-key="wr-buy">${icon('bag')} Beli · ${star()} ${trying.price}</a></div>`
      : `<p class="preview-status ${dirty ? 'warn' : 'ok'}" role="status">${dirty ? '● Belum disimpan' : '✓ Tersimpan'}</p>`;
    return `<section class="locker">
      <div class="locker-preview card">
        <div class="stage">${trying ? '<span class="tryon-tag">Coba</span>' : ''}${W.renderAvatar(trying ? withItem(w.draft, trying) : w.draft, 240, { live: true, label: 'Preview avatar' })}</div>
        ${status}
        <div class="locker-actions">
          <button class="btn icon" data-act="wr-random" data-key="wr-random" aria-label="Look acak" title="Look acak">${icon('dice')}</button>
          <button class="btn ghost" data-act="wr-reset" data-key="wr-reset" ${dirty && !w.busy ? '' : 'disabled'}>${icon('undo')} Batal</button>
          <button class="btn primary" data-act="wr-save" data-key="wr-save" ${dirty && !w.busy ? '' : 'disabled'}>${w.busy ? spinner : icon('save')} Simpan</button>
        </div>
        ${w.err ? `<p class="form-err" role="alert">${icon('warn')} ${esc(w.err)}</p>` : ''}
      </div>
      <div class="locker-panel card">
        <div class="panel-head"><h1 class="title-md">Wardrobe</h1>${S.wallet ? `<a class="wallet-chip small" href="#/shop" aria-label="Saldo ${fmt(balance())} bintang">${star()} <b>${fmt(balance())}</b></a>` : ''}</div>
        ${slotTabs(SLOTS, w.slot, 'wr-slot')}
        <p class="muted small panel-hint">${S.owned ? 'Ketuk item untuk memakainya. Item bergembok bisa dicoba dulu.' : spinner + ' Memuat item milikmu…'}</p>
        <div class="item-grid" data-scroll="wr-grid">${tiles}</div>
      </div>
    </section>`;
  }

  const SHOP_SLOTS = () => SLOTS.filter((s) => CAT.some((i) => i.slot === s.id && i.price > 0));
  const SHOP_FILTERS = [{ id: 'all', label: 'Semua' }, { id: 'afford', label: 'Bisa dibeli' }, { id: 'mine', label: 'Milikku' }];
  function viewShop() {
    const sh = S.shop, slots = SHOP_SLOTS();
    if (!slots.some((s) => s.id === sh.slot)) sh.slot = slots.length ? slots[0].id : 'top';
    const eq = equipped(), bal = balance();
    const paid = CAT.filter((i) => i.price > 0);
    const canBuy = (it) => !!S.owned && !isOwned(it) && bal != null && bal >= it.price;
    const items = paid.filter((i) => (sh.filter === 'afford' ? canBuy(i) : sh.filter === 'mine' ? isOwned(i) : i.slot === sh.slot))
      .sort((a, b) => a.price - b.price || a.sort - b.sort);
    const sel = sh.sel && ITEMS[sh.sel] && ITEMS[sh.sel].price > 0 ? ITEMS[sh.sel] : null;
    const tryOn = sel ? withItem(eq, sel) : eq;
    const tiles = items.map((it) => {
      const own = isOwned(it), on = sh.sel === it.id, afford = canBuy(it);
      const r = W.avatarRarity(it.price).id;
      return `<button class="tile r-${r}${on ? ' on' : ''}${own ? ' is-owned' : ''}${afford ? ' can-buy' : ''}" data-act="sh-pick" data-id="${it.id}" data-key="sh-${it.id}" aria-pressed="${on}" aria-label="${esc(it.name)} — ${own ? 'sudah dimiliki' : it.price + ' bintang' + (afford ? ', bisa dibeli' : '')}">
        <span class="tile-art">${thumb(eq, it, 72)}</span><span class="tile-name">${esc(it.name)}</span>
        ${own ? `<span class="tile-tag owned">${icon('check')} Milikmu</span>` : `<span class="tile-tag price">${star()}${it.price}</span>`}
      </button>`;
    }).join('');

    let detail;
    if (!sel) {
      detail = `<div class="shop-detail empty"><p class="title-sm">Coba dulu, baru beli</p><p class="muted small">Ketuk item untuk melihatnya di avatarmu.</p></div>`;
    } else {
      const own = isOwned(sel), wearing = eq[sel.slot] === sel.id;
      let action;
      if (own) {
        action = wearing ? `<p class="ok-line">${icon('check')} Sedang kamu pakai</p>`
          : `<button class="btn primary wide" data-act="sh-wear" data-key="sh-wear" ${sh.busy ? 'disabled' : ''}>${sh.busy ? spinner : icon('shirt')} Pakai sekarang</button>`;
      } else if (bal == null || !S.owned) {
        action = `<button class="btn wide" disabled>${S.syncState === 'error' || S.offline ? 'Butuh internet' : spinner + ' Memuat saldo…'}</button>`;
      } else if (bal >= sel.price) {
        action = `<button class="btn buy wide" data-act="sh-buy" data-key="sh-buy" ${sh.busy ? 'disabled' : ''}>${sh.busy ? spinner + ' Membeli…' : `Beli · ${star()} ${sel.price}`}</button>`;
      } else {
        const need = sel.price - bal, sug = suggestGame(), pinned = S.prog.target === sel.id;
        action = `<div class="poor-box">
          <p><b>Kurang ${need} bintang lagi</b></p>
          <div class="bar"><i style="width:${pct(bal, sel.price)}%"></i></div>
          <div class="poor-actions">
            <button class="btn tiny${pinned ? ' primary' : ' ghost'}" data-act="sh-pin" data-key="sh-pin" aria-pressed="${pinned}">${icon('pin')} ${pinned ? 'Targetmu' : 'Jadikan target'}</button>
            ${sug ? `<button class="btn tiny play" style="${tone(sug.game.color)}" data-act="play" data-slug="${sug.game.slug}" data-key="sh-play">${icon('play')} Main ${esc(sug.game.title)}</button>` : ''}
          </div></div>`;
      }
      detail = `<div class="shop-detail"><div class="sd-name">${rarityTag(sel)}<p class="title-sm">${esc(sel.name)}</p>
        <p class="muted small">${esc(slotInfo(sel.slot).label)} · ${own ? 'sudah dimiliki' : star() + ' ' + sel.price}</p></div>${action}
        ${sh.err ? `<p class="form-err" role="alert">${icon('warn')} ${esc(sh.err)}</p>` : ''}</div>`;
    }
    const dots = new Set(paid.filter(canBuy).map((i) => i.slot));
    const nBuy = paid.filter(canBuy).length;
    const none = sh.filter === 'afford'
      ? (S.owned && bal != null ? 'Belum ada item yang bisa kamu beli. Kumpulkan bintang dulu!' : 'Menunggu saldo…')
      : sh.filter === 'mine' ? 'Kamu belum membeli item apa pun.' : 'Tidak ada item di kategori ini.';
    return `<section class="locker shop">
      <div class="locker-preview card">
        <div class="stage">${sel && eq[sel.slot] !== sel.id ? '<span class="tryon-tag">Coba</span>' : ''}${W.renderAvatar(tryOn, 240, { live: true, label: 'Preview try-on' })}</div>
        ${detail}
      </div>
      <div class="locker-panel card">
        <div class="panel-head"><h1 class="title-md">Shop</h1><span class="wallet-chip small" aria-label="Saldo ${fmt(bal)} bintang">${star()} <b>${fmt(bal)}</b></span></div>
        <div class="filters" role="group" aria-label="Saring item">${SHOP_FILTERS.map((f) => `<button type="button" class="filter${sh.filter === f.id ? ' on' : ''}" aria-pressed="${sh.filter === f.id}" data-act="sh-filter" data-f="${f.id}" data-key="sh-f-${f.id}">${f.label}${f.id === 'afford' && nBuy ? ` <b class="count">${nBuy}</b>` : ''}</button>`).join('')}</div>
        ${sh.filter === 'all' ? slotTabs(slots, sh.slot, 'sh-slot', dots) : ''}
        <div class="item-grid" data-scroll="sh-grid">${tiles || `<p class="muted grid-none">${none}</p>`}</div>
      </div>
    </section>`;
  }

  function viewProfile() {
    const p = S.profile, w = S.wallet, P = S.prof;
    const ownedCount = S.owned ? CAT.filter((i) => i.price > 0 && S.owned.has(i.id)).length : null;
    const paidCount = CAT.filter((i) => i.price > 0).length;
    const name = P.name != null ? P.name : p.display_name;
    const grade = gradeNow();
    const st = Prog.streak(S.prog, Date.now());
    const levelsDone = GAMES.reduce((t, g) => t + levelStars(g).done, 0), levelsAll = GAMES.reduce((t, g) => t + g.levels, 0);
    return `<section class="profile">
      <div class="card profile-card">
        <div class="pc-head">${W.renderAvatar(p.avatar, 112, { live: true, label: 'Avatar ' + p.display_name })}
          <div class="pc-id"><h1 class="hero-name">${esc(p.display_name)}</h1><p class="hero-user">@${esc(p.username)}</p></div></div>
        <div class="stats">
          <div class="stat"><b>${star()} ${fmt(w && w.balance)}</b><span>Saldo</span></div>
          <div class="stat"><b>${fmt(w && w.earned)}</b><span>Didapat</span></div>
          <div class="stat"><b>${fmt(w && w.spent)}</b><span>Dipakai</span></div>
          <div class="stat"><b>${ownedCount == null ? '…' : ownedCount}/${paidCount}</b><span>Item</span></div>
          <div class="stat"><b>${levelsDone}/${levelsAll}</b><span>Level selesai</span></div>
          <div class="stat"><b>${st.count}</b><span>Hari beruntun</span></div>
        </div>
        <form data-form="name" class="name-form" novalidate>
          <div class="field${P.err ? ' has-err' : ''}"><label for="pf-name">Nama tampilan</label>
            <div class="input-row"><input id="pf-name" name="display" value="${esc(name)}" maxlength="28" data-key="pf-name" autocomplete="nickname" ${P.err ? 'aria-invalid="true" aria-describedby="pf-name-e"' : ''}>
            <button class="btn primary" type="submit" data-key="pf-save" ${P.busy ? 'disabled' : ''}>${P.busy === 'name' ? spinner : 'Simpan'}</button></div>
            ${P.err ? `<p class="f-err" id="pf-name-e">${esc(P.err)}</p>` : P.ok ? `<p class="f-ok" role="status">${esc(P.ok)}</p>` : '<p class="f-hint">2–28 karakter. Nama ini juga dipakai di dalam game.</p>'}
          </div>
        </form>
        <div class="field"><span class="field-label" id="grade-label">Jenjang sekolah</span>
          <div class="seg" role="group" aria-labelledby="grade-label">${LEVELS.map((l) => `<button type="button" class="seg-btn${grade === l.id ? ' on' : ''}" aria-pressed="${grade === l.id}" data-act="grade" data-grade="${l.id}" data-key="grade-${l.id}">${l.name} <small>${l.sub}</small></button>`).join('')}</div></div>
        <div class="profile-actions">
          <button class="btn ghost wide" data-act="tour" data-key="tour">${icon('book')} Lihat panduan</button>
          ${S.install ? `<button class="btn accent wide" data-act="install" data-key="install">${icon('download')} Pasang di HP</button>` : ''}
          <button class="btn danger wide" data-act="logout" data-key="logout" ${P.busy ? 'disabled' : ''}>${P.busy === 'logout' ? spinner + ' Menyinkronkan…' : icon('logout') + ' Logout'}</button>
        </div>
      </div>
      <div class="card help">
        <h2 class="title-sm">${star()} Cara dapat bintang</h2>
        <ul>
          <li>Tiap level di tiap game memberi sampai <b>3 bintang</b>.</li>
          <li>Yang dihitung adalah <b>hasil terbaikmu</b>. Ulangi level untuk menaikkan bintangmu.</li>
          <li>Me-reset atau mengulang game <b>tidak pernah</b> mengurangi bintang yang sudah kamu dapat.</li>
          <li>Total ada <b>${MAX_TOTAL} bintang</b> di ${GAMES.length} game. Pakai bintang untuk membeli item di Shop.</li>
        </ul>
        <h2 class="title-sm">${icon('flame')} Misi &amp; hari beruntun</h2>
        <p>Misi harian dan hitungan hari berturut-turut dicatat di perangkat ini saja.</p>
        <h2 class="title-sm">${icon('warn')} Pakai komputer sekolah / bersama?</h2>
        <p>Selalu <b>Logout</b> setelah selesai, supaya progres dan avatarmu tidak dipakai orang lain. Progres tersimpan di cloud, jadi bisa lanjut di perangkat lain.</p>
        <h2 class="title-sm">${icon('key')} Lupa password?</h2>
        <p>Akun ini tidak memakai e-mail. Minta guru untuk me-reset password-mu.</p>
      </div>
    </section>`;
  }

  /* ================= admin (guru) ================= */
  // Data comes from security-definer RPCs in supabase/admin.sql; the server
  // refuses them for anyone not listed in public.admins.
  async function checkAdmin() {
    try { const r = await Cloud.client.rpc('is_admin'); return !r.error && r.data === true; } catch (e) { return false; }
  }
  function admErr(e) {
    const m = (e && e.message) || String(e || '');
    if (/Admin only/i.test(m)) return 'Akun ini bukan admin.';
    if (/too short/i.test(m)) return 'Password minimal 6 karakter.';
    if (/another admin/i.test(m)) return 'Password admin lain tidak bisa diubah dari sini.';
    if (/delete an admin/i.test(m)) return 'Akun admin tidak bisa dihapus.';
    if (/not found/i.test(m)) return 'Akun tidak ditemukan (mungkin sudah dihapus).';
    if (/Could not find the function/i.test(m)) return 'Fitur admin belum dipasang di database (jalankan supabase/admin.sql).';
    if (/Failed to fetch|NetworkError|network/i.test(m)) return 'Tidak ada koneksi internet.';
    return m || 'Terjadi kesalahan.';
  }
  const adminSelected = () => (S.route.name === 'admin' && S.route.arg && S.adm.list ? S.adm.list.find((p) => p.username === S.route.arg) || null : null);
  function adminEnter() {
    const A = S.adm;
    if (!S.route.arg) { A.detailId = null; A.detail = null; A.detailErr = ''; }
    if (!A.list || Date.now() - A.loadedAt > 30000) { adminLoad(false); return; }
    const p = adminSelected();
    if (p && A.detailId !== p.id) adminLoadDetail(p);
  }
  async function adminLoad(force) {
    const A = S.adm;
    if (A.busy) return;
    A.busy = true; A.err = ''; softRender();
    try {
      const r = await Cloud.client.rpc('admin_players');
      if (r.error) throw r.error;
      A.list = r.data || []; A.loadedAt = Date.now();
    } catch (e) { A.err = admErr(e); }
    A.busy = false;
    if (S.route.name !== 'admin') return;
    softRender();
    const p = adminSelected();
    if (p && (force || A.detailId !== p.id)) adminLoadDetail(p);
  }
  async function adminLoadDetail(p) {
    const A = S.adm;
    A.detailId = p.id; A.detail = null; A.detailBusy = true; A.detailErr = ''; render();
    try {
      const r = await Cloud.client.rpc('admin_player', { p_id: p.id });
      if (r.error) throw r.error;
      if (A.detailId === p.id) A.detail = r.data || { saves: [], purchases: [] };
    } catch (e) { if (A.detailId === p.id) A.detailErr = admErr(e); }
    A.detailBusy = false; render();
  }

  const dateStr = (ts) => (ts ? new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
  const dateTimeStr = (ts) => (ts ? new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
  function ago(ts) {
    if (!ts) return 'belum pernah';
    const d = (Date.now() - Date.parse(ts)) / 1000;
    if (d < 90) return 'baru saja';
    if (d < 3600) return Math.round(d / 60) + ' menit lalu';
    if (d < 86400) return Math.round(d / 3600) + ' jam lalu';
    if (d < 86400 * 30) return Math.round(d / 86400) + ' hari lalu';
    return dateStr(ts);
  }
  const pBest = (p, g) => Math.max(0, Math.min(g.maxStars, (p.games && p.games[g.slug] && p.games[g.slug].best) || 0));
  const starCls = (v, max) => (v >= max ? 'full' : v > 0 ? 'part' : 'none');
  const ADM_SORTS = [
    { id: 'stars', label: 'Bintang terbanyak', fn: (a, b) => b.earned - a.earned || a.display_name.localeCompare(b.display_name) },
    { id: 'name', label: 'Nama A–Z', fn: (a, b) => a.display_name.localeCompare(b.display_name, 'id') },
    { id: 'recent', label: 'Terakhir main', fn: (a, b) => (Date.parse(b.last_played || 0) || 0) - (Date.parse(a.last_played || 0) || 0) },
    { id: 'new', label: 'Terbaru daftar', fn: (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) },
  ];
  const isActive = (p) => !!p.last_played && Date.parse(p.last_played) > Date.now() - 7 * 86400000;
  const ADM_SHOW = [
    { id: 'all', label: 'Semua', test: () => true },
    { id: 'active', label: 'Aktif 7 hari', test: isActive },
    { id: 'idle', label: 'Tidak aktif > 7 hari', test: (p) => !!p.last_played && !isActive(p) },
    { id: 'never', label: 'Belum pernah main', test: (p) => !p.last_played },
  ];
  const admStudents = () => (S.adm.list || []).filter((p) => !p.is_admin);
  const levelStarsOf = (p, level) => GAMES.filter((g) => g.level === level).reduce((t, g) => t + pBest(p, g), 0);
  const heat = (p) => `<div class="heat">${GAMES.map((g) => { const v = pBest(p, g); return `<span class="${starCls(v, g.maxStars)}" title="${esc(g.title)}: ${v}/${g.maxStars}" style="--c:${g.color}">${Art.gameIcon(g.slug)}<b>${v}</b><span class="sr-only">${esc(g.title)}</span></span>`; }).join('')}</div>`;

  function admList() {
    const A = S.adm, students = admStudents();
    const q = A.q.trim().toLowerCase();
    const sort = ADM_SORTS.find((s) => s.id === A.sort) || ADM_SORTS[0];
    const show = ADM_SHOW.find((s) => s.id === A.show) || ADM_SHOW[0];
    const shown = students.filter((p) => show.test(p) && (!q || p.username.includes(q) || p.display_name.toLowerCase().includes(q))).sort(sort.fn);
    if (!shown.length) return `<p class="muted adm-none">${students.length ? 'Tidak ada siswa yang cocok.' : 'Belum ada siswa yang mendaftar.'}</p>`;
    const count = `<p class="muted small adm-count" role="status">${shown.length} siswa ditampilkan</p>`;
    const who = (p) => `<a class="who-link" href="#/admin/${encodeURIComponent(p.username)}" data-key="adm-u-${esc(p.username)}"><b>${esc(p.display_name)}</b><small>@${esc(p.username)}</small></a>`;
    if (!WIDE.matches) {
      return count + `<ul class="adm-cards">${shown.map((p) => `<li class="adm-student" data-act="adm-row" data-user="${esc(p.username)}">
          <div class="as-top"><span class="adm-av">${W.renderAvatar(p.avatar, 44, { decorative: true })}</span>${who(p)}
            <span class="as-stars">${star()} <b>${p.earned}</b></span></div>
          <div class="bar"><i style="width:${pct(p.earned, MAX_TOTAL)}%"></i></div>
          <p class="as-meta"><span class="${isActive(p) ? 'on' : 'off'}">Main: ${esc(ago(p.last_played))}</span><span>Saldo ${p.earned - p.spent} · ${p.items} item</span></p>
          ${p.last_played ? heat(p) : ''}
        </li>`).join('')}</ul>`;
    }
    const rows = shown.map((p, i) => `<tr data-act="adm-row" data-user="${esc(p.username)}">
        <td class="num">${i + 1}</td>
        <td class="who"><span class="adm-av">${W.renderAvatar(p.avatar, 36, { decorative: true })}</span>${who(p)}</td>
        <td class="tot"><b>${star()} ${p.earned}</b><div class="bar"><i style="width:${pct(p.earned, MAX_TOTAL)}%"></i></div></td>
        <td>${p.earned - p.spent}</td>
        <td class="when" title="${esc(dateTimeStr(p.last_played))}"><span class="${isActive(p) ? 'on' : 'off'}">${esc(ago(p.last_played))}</span></td>
        ${GAMES.map((g) => { const v = pBest(p, g); return `<td class="gc ${starCls(v, g.maxStars)}" title="${esc(g.title)}: ${v}/${g.maxStars}">${v || '–'}</td>`; }).join('')}
      </tr>`).join('');
    return count + `<div class="adm-scroll" data-scroll="adm-list"><table class="adm-table adm-students">
          <thead><tr><th scope="col">#</th><th scope="col">Siswa</th><th scope="col">Bintang /${MAX_TOTAL}</th><th scope="col">Saldo</th><th scope="col">Terakhir main</th>
          ${GAMES.map((g) => `<th scope="col" class="gh" title="${esc(g.title)} (maks ${g.maxStars})"><span class="th-ic" style="--c:${g.color}">${Art.gameIcon(g.slug)}</span><span class="sr-only">${esc(g.title)}</span></th>`).join('')}</tr></thead>
          <tbody>${rows}</tbody></table></div>
          <p class="muted small adm-legend">Angka di kolom game = bintang terbaik siswa di game itu. <span class="gc full">penuh</span> <span class="gc part">sebagian</span> <span class="gc none">– belum</span></p>`;
  }

  function viewAdmin() {
    const A = S.adm;
    if (S.route.arg) return viewAdminDetail();
    const students = admStudents();
    const active = students.filter(isActive).length;
    const never = students.filter((p) => !p.last_played).length;
    const avg = students.length ? Math.round(students.reduce((t, p) => t + p.earned, 0) / students.length) : 0;
    const items = students.reduce((t, p) => t + p.items, 0);

    const head = `<div class="adm-head">
        <div><h1 class="title-lg">Panel Guru</h1><p class="muted small">Rekap semua siswa English Arcade${A.loadedAt ? ' · diperbarui ' + ago(new Date(A.loadedAt).toISOString()) : ''}</p></div>
        <div class="adm-tools">
          <button class="btn ghost" data-act="adm-refresh" data-key="adm-refresh" ${A.busy ? 'disabled' : ''}>${A.busy ? spinner : icon('refresh')} Muat ulang</button>
          <button class="btn primary" data-act="adm-csv" data-key="adm-csv" ${students.length ? '' : 'disabled'}>${icon('download')} Unduh CSV</button>
        </div></div>`;
    if (!A.list) {
      return `<section class="admin">${head}<div class="card adm-empty">${A.err ? `<p class="form-err" role="alert">${icon('warn')} ${esc(A.err)}</p>` : `<p class="muted">${spinner} Memuat data siswa…</p>`}</div></section>`;
    }

    const stats = `<div class="adm-stats">
        <div class="card adm-stat"><b>${students.length}</b><span>Siswa terdaftar</span></div>
        <div class="card adm-stat good"><b>${active}</b><span>Main 7 hari terakhir</span></div>
        <div class="card adm-stat${never ? ' alert' : ''}"><b>${never}</b><span>Belum pernah main</span></div>
        <div class="card adm-stat"><b>${star()} ${avg}</b><span>Rata-rata bintang dari ${MAX_TOTAL}</span></div>
        <div class="card adm-stat"><b>${items}</b><span>Item dibeli di Shop</span></div>
      </div>`;

    const gameRows = GAMES.map((g) => {
      const who = students.filter((p) => p.games && p.games[g.slug]);
      const played = who.length;
      const full = students.filter((p) => pBest(p, g) >= g.maxStars).length;
      const mean = played ? who.reduce((t, p) => t + pBest(p, g), 0) / played : 0;
      return `<li class="adm-gamerow" style="--c:${g.color}">
        <span class="ag-ic">${Art.gameIcon(g.slug)}</span>
        <div class="ag-name"><b>${esc(g.title)}</b><small>${esc(g.level || '')} · ${esc(g.tag)}</small></div>
        <div class="ag-num"><b>${played}<small>/${students.length}</small></b><small>pernah main</small></div>
        <div class="adm-meter"><div class="bar"><i style="width:${pct(mean, g.maxStars)}%"></i></div><span>rata-rata ${mean.toFixed(1)}/${g.maxStars}${full ? ` · ${full} tamat` : ''}</span></div>
      </li>`;
    }).join('');
    const games = `<div class="card adm-card">
        <h2 class="title-sm">Per game</h2>
        <ul class="adm-gamelist">${gameRows}</ul></div>`;

    const list = `<div class="card adm-card">
        <div class="adm-listhead"><h2 class="title-sm">Siswa</h2>
          <form data-form="adm-search" class="adm-search" role="search"><label class="sr-only" for="adm-q">Cari siswa</label>
            <input id="adm-q" name="q" type="search" placeholder="Cari nama / username" value="${esc(A.q)}" data-key="adm-q" autocomplete="off"></form>
          <label class="adm-sortlab"><span class="sr-only">Urutkan</span><select id="adm-sort" data-key="adm-sort">${ADM_SORTS.map((s) => `<option value="${s.id}"${s.id === A.sort ? ' selected' : ''}>${s.label}</option>`).join('')}</select></label></div>
        <div class="filters" role="group" aria-label="Tampilkan">${ADM_SHOW.map((f) => `<button type="button" class="filter${A.show === f.id ? ' on' : ''}" aria-pressed="${A.show === f.id}" data-act="adm-show" data-f="${f.id}" data-key="adm-f-${f.id}">${f.label} <b class="count">${students.filter(f.test).length}</b></button>`).join('')}</div>
        ${A.err ? `<p class="form-err" role="alert">${icon('warn')} ${esc(A.err)}</p>` : ''}
        <div id="adm-list">${admList()}</div>
      </div>`;
    return `<section class="admin">${head}${stats}${list}${games}</section>`;
  }

  function levelChips(levels, g) {
    let list = [];
    if (Array.isArray(levels)) list = levels.map((v, i) => [String(i + 1), v]);
    else if (levels && typeof levels === 'object') list = Object.keys(levels).map((k) => [k, levels[k]]);
    if (!list.length) return '<p class="muted small">Belum ada level yang selesai.</p>';
    return `<div class="lv-chips">${list.slice(0, 40).map(([k, v]) => {
      const n = Math.max(0, Math.min(3, Math.floor(Number(v) || 0)));
      return `<span class="lv s${n}" title="Level ${esc(k)}: ${n} bintang"><b>${esc(k.length > 10 ? k.slice(0, 9) + '…' : k)}</b>${'★'.repeat(n)}${'☆'.repeat(3 - n)}</span>`;
    }).join('')}</div><p class="muted small">${list.filter(([, v]) => Number(v) > 0).length} dari ${g.levels} level punya bintang.</p>`;
  }

  function viewAdminDetail() {
    const A = S.adm, p = adminSelected();
    const back = `<a class="btn ghost tiny adm-back" href="#/admin">${icon('back')} Semua siswa</a>`;
    if (!A.list) return `<section class="admin">${back}<div class="card adm-empty"><p class="muted">${A.err ? esc(A.err) : spinner + ' Memuat…'}</p></div></section>`;
    if (!p) return `<section class="admin">${back}<div class="card adm-empty"><p>Akun <b>@${esc(S.route.arg)}</b> tidak ditemukan.</p></div></section>`;
    const me = S.profile && p.id === S.profile.id;
    const d = A.detailId === p.id ? A.detail : null;
    const saves = d ? d.saves : [];
    // Played games first, so the teacher sees what matters without scrolling past empty ones.
    const gameCards = GAMES.slice().sort((a, b) => (saves.some((x) => x.game === b.slug) ? 1 : 0) - (saves.some((x) => x.game === a.slug) ? 1 : 0)).map((g) => {
      const sv = saves.find((x) => x.game === g.slug);
      const v = pBest(p, g);
      return `<div class="adm-game${sv ? '' : ' unplayed'}" style="--c:${g.color}">
        <div class="ag-top"><span class="ag-ic">${Art.gameIcon(g.slug)}</span><div><b>${esc(g.title)}</b><small>${sv ? 'terakhir ' + esc(ago(sv.at)) : 'belum dimainkan'}</small></div>
          <span class="ag-stars ${starCls(v, g.maxStars)}">${star()} ${v}/${g.maxStars}</span></div>
        <div class="bar"><i style="width:${pct(v, g.maxStars)}%"></i></div>
        ${d && sv ? levelChips(sv.levels, g) : ''}
      </div>`;
    }).join('');
    const buys = d ? (d.purchases.length
      ? `<ul class="adm-buys">${d.purchases.map((b) => { const it = ITEMS[b.item]; return `<li><span>${it ? thumb(W.normalizeAvatar(p.avatar), it, 34) : ''}</span><b>${esc(it ? it.name : b.item)}</b><small>${star()} ${b.price} · ${esc(dateStr(b.at))}</small></li>`; }).join('')}</ul>`
      : '<p class="muted small">Belum membeli item.</p>') : '';
    return `<section class="admin">
      ${back}
      <div class="adm-detail">
        <div class="card adm-person">
          ${W.renderAvatar(p.avatar, 120, { label: 'Avatar ' + p.display_name })}
          <h1 class="hero-name">${esc(p.display_name)}${p.is_admin ? ' <span class="adm-badge">Admin</span>' : ''}</h1>
          <p class="hero-user">@${esc(p.username)}</p>
          <div class="stats">
            <div class="stat"><b>${star()} ${p.earned}</b><span>Didapat</span></div>
            <div class="stat"><b>${p.spent}</b><span>Dipakai</span></div>
            <div class="stat"><b>${p.earned - p.spent}</b><span>Saldo</span></div>
            <div class="stat"><b>${p.items}</b><span>Item</span></div>
          </div>
          <dl class="adm-facts">
            <dt>Daftar</dt><dd>${esc(dateStr(p.created_at))}</dd>
            <dt>Login terakhir</dt><dd>${esc(ago(p.last_sign_in))}</dd>
            <dt>Main terakhir</dt><dd>${esc(ago(p.last_played))}</dd>
            <dt>Progress total</dt><dd>${pct(p.earned, MAX_TOTAL)}% (${p.earned}/${MAX_TOTAL})</dd>
            <dt>SMP / SMA</dt><dd>${levelStarsOf(p, 'SMP')} / ${levelStarsOf(p, 'SMA')} bintang</dd>
          </dl>
          ${!p.is_admin || me ? `<div class="adm-actions">
            <button class="btn ghost wide" data-act="adm-pw" data-key="adm-pw" ${A.act ? 'disabled' : ''}>${A.act === 'pw' ? spinner : icon('key')} Reset password</button>
            ${p.is_admin ? '' : `<button class="btn danger wide" data-act="adm-del" data-key="adm-del" ${A.act ? 'disabled' : ''}>${A.act === 'del' ? spinner : icon('trash')} Hapus akun</button>`}
          </div>` : ''}
        </div>
        <div class="adm-side">
          <div class="card adm-card"><h2 class="title-sm">Progress per game</h2>
            ${A.detailErr ? `<p class="form-err" role="alert">${icon('warn')} ${esc(A.detailErr)}</p>` : ''}
            ${!d && A.detailBusy ? `<p class="muted small">${spinner} Memuat detail level…</p>` : ''}
            <div class="adm-games-grid">${gameCards}</div></div>
          <div class="card adm-card"><h2 class="title-sm">Item yang dibeli</h2>${d ? buys : `<p class="muted small">${spinner} Memuat…</p>`}</div>
        </div>
      </div>
    </section>`;
  }

  // text typed into an admin modal input (modals only return the button value)
  let admInput = '';
  doc.addEventListener('input', (e) => { if (e.target && e.target.matches && e.target.matches('[data-adm-input]')) admInput = e.target.value; });
  function newPassword() {
    const abc = 'abcdefghjkmnpqrstuvwxyz', num = '23456789';
    const r = (s) => s[Math.floor(Math.random() * s.length)];
    return r(abc) + r(abc) + r(abc) + r(abc) + '-' + r(num) + r(num) + r(num) + r(num);
  }
  async function adminResetPassword() {
    const p = adminSelected(), A = S.adm;
    if (!p || A.act) return;
    admInput = newPassword();
    const v = await openModal({
      icon: icon('key'), title: 'Reset password @' + esc(p.username),
      body: `<p>Password baru untuk <b>${esc(p.display_name)}</b>. Boleh diganti, minimal 6 karakter.</p>
        <div class="field"><label for="adm-pw-in">Password baru</label><input id="adm-pw-in" class="adm-input" data-adm-input value="${esc(admInput)}" autocomplete="off" spellcheck="false"></div>
        <p class="muted small">Catat dan berikan ke siswa. Siswa bisa langsung login dengan password ini.</p>`,
      actions: [{ label: 'Batal', value: 'no', cls: 'ghost' }, { label: 'Simpan password', value: 'yes', cls: 'primary' }],
    });
    if (v !== 'yes') return;
    const pw = admInput.trim();
    if (pw.length < 6) { Sound.error(); toast('Password minimal 6 karakter.', 'err'); return; }
    A.act = 'pw'; render();
    try {
      const r = await Cloud.client.rpc('admin_set_password', { p_id: p.id, p_password: pw });
      if (r.error) throw r.error;
      Sound.coin();
      openModal({ icon: icon('check'), title: 'Password diganti', body: `<p>Password baru <b>@${esc(p.username)}</b>:</p><p class="adm-newpw">${esc(pw)}</p><p class="muted small">Berikan ke siswa, lalu tutup jendela ini.</p>` });
    } catch (e) { Sound.error(); toast(admErr(e), 'err'); }
    A.act = ''; render();
  }
  async function adminDelete() {
    const p = adminSelected(), A = S.adm;
    if (!p || p.is_admin || A.act) return;
    admInput = '';
    const v = await openModal({
      icon: icon('trash'), title: 'Hapus akun @' + esc(p.username) + '?',
      body: `<p>Akun <b>${esc(p.display_name)}</b> beserta <b>semua progres game, bintang, dan item</b>-nya akan dihapus permanen. Ini tidak bisa dibatalkan.</p>
        <div class="field"><label for="adm-del-in">Ketik <b>${esc(p.username)}</b> untuk konfirmasi</label><input id="adm-del-in" class="adm-input" data-adm-input autocomplete="off" spellcheck="false"></div>`,
      actions: [{ label: 'Batal', value: 'no', cls: 'ghost' }, { label: 'Hapus permanen', value: 'yes', cls: 'danger' }],
    });
    if (v !== 'yes') return;
    if (admInput.trim().toLowerCase() !== p.username) { Sound.error(); toast('Username tidak cocok, akun tidak dihapus.', 'err'); return; }
    A.act = 'del'; render();
    try {
      const r = await Cloud.client.rpc('admin_delete_player', { p_id: p.id });
      if (r.error) throw r.error;
      A.list = A.list.filter((x) => x.id !== p.id);
      A.detail = null; A.detailId = null; A.act = '';
      toast('Akun @' + p.username + ' dihapus.', 'ok');
      location.hash = '#/admin';
      return;
    } catch (e) { Sound.error(); toast(admErr(e), 'err'); }
    A.act = ''; render();
  }
  function adminCsv() {
    const list = (S.adm.list || []).filter((p) => !p.is_admin).sort(ADM_SORTS[1].fn);
    if (!list.length) return;
    const cell = (v) => {
      if (typeof v === 'number') return String(v);
      let s = String(v == null ? '' : v);
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;           // keep spreadsheet formulas out
      return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const head = ['Username', 'Nama', 'Bintang didapat', 'Bintang dipakai', 'Saldo', 'Item dibeli', 'Progress %', 'Daftar', 'Terakhir main']
      .concat(GAMES.map((g) => g.title + ' (maks ' + g.maxStars + ')'));
    const rows = list.map((p) => [p.username, p.display_name, p.earned, p.spent, p.earned - p.spent, p.items, pct(p.earned, MAX_TOTAL), dateStr(p.created_at), p.last_played ? dateTimeStr(p.last_played) : '']
      .concat(GAMES.map((g) => pBest(p, g))));
    const csv = '﻿' + [head].concat(rows).map((r) => r.map(cell).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = doc.createElement('a');
    a.href = url; a.download = 'english-arcade-nilai-' + new Date().toISOString().slice(0, 10) + '.csv';
    doc.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    Sound.coin(); toast('CSV diunduh: ' + list.length + ' siswa', 'ok');
  }

  /* ================= render ================= */
  let miniKey = '', pendingRender = false;
  // Background updates wait while the player is typing, so phones keep their keyboard open.
  function softRender() {
    const ae = doc.activeElement;
    if (ae && ae.closest && ae.closest('#view') && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { pendingRender = true; return; }
    render();
  }
  function render() {
    const view = $('#view');
    if (!view) return;
    pendingRender = false;
    // remember focus + scroll positions so re-rendering feels seamless
    const ae = doc.activeElement;
    const fKey = ae && ae.dataset ? ae.dataset.key : null;
    const sel = ae && typeof ae.selectionStart === 'number' ? [ae.selectionStart, ae.selectionEnd] : null;
    const scrolls = {};
    view.querySelectorAll('[data-scroll]').forEach((el) => { scrolls[el.dataset.scroll] = [el.scrollTop, el.scrollLeft]; });
    // same screen again: don't replay the entrance animations
    const screen = S.phase + ':' + (S.phase === 'app' ? S.route.name + ':' + (S.route.arg || '') : S.auth.tab);
    const again = view.dataset.screen === screen;

    let html;
    if (S.phase === 'boot') html = viewBoot();
    else if (S.phase === 'fatal') html = viewFatal();
    else if (S.phase === 'auth') html = viewAuth();
    else html = ({ home: viewHome, wardrobe: viewWardrobe, shop: viewShop, profile: viewProfile, admin: viewAdmin }[S.route.name] || viewHome)();
    view.dataset.screen = screen;
    view.classList.toggle('steady', again);
    view.innerHTML = html;
    doc.body.dataset.phase = S.phase;
    doc.body.dataset.route = S.phase === 'app' ? S.route.name : S.phase;

    view.querySelectorAll('[data-scroll]').forEach((el) => {
      const p = scrolls[el.dataset.scroll];
      if (p) { el.scrollTop = p[0]; el.scrollLeft = p[1]; }
      // keep the chosen category visible in the sideways tab strip
      const on = el.classList.contains('tabs') && el.querySelector('.tab.on');
      if (on && (on.offsetLeft < el.scrollLeft || on.offsetLeft + on.offsetWidth > el.scrollLeft + el.clientWidth)) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
    });
    if (fKey) {
      const el = view.querySelector('[data-key="' + (W.CSS && CSS.escape ? CSS.escape(fKey) : fKey) + '"]');
      if (el && !el.disabled) {
        el.focus({ preventScroll: true });
        if (sel && typeof el.setSelectionRange === 'function') { try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* type without selection */ } }
      }
    }
    renderChrome();
  }
  function renderChrome() {
    const bar = $('#topbar');
    if (!bar) return;
    bar.hidden = S.phase !== 'app';
    if (S.phase !== 'app') return;
    doc.querySelectorAll('[data-nav]').forEach((a) => {
      const on = a.dataset.nav === S.route.name;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const adminNav = doc.querySelector('[data-nav="admin"]');
    if (adminNav) adminNav.hidden = !S.isAdmin;
    const chip = $('#wallet-chip');
    if (chip) { chip.innerHTML = star() + ' <b>' + fmt(balance()) + '</b>'; chip.setAttribute('aria-label', 'Saldo ' + fmt(balance()) + ' bintang, buka Shop'); }
    const mute = $('#mute-btn');
    if (mute) { mute.innerHTML = icon(S.muted ? 'mute' : 'sound'); mute.setAttribute('aria-pressed', String(S.muted)); mute.setAttribute('aria-label', S.muted ? 'Nyalakan suara' : 'Matikan suara'); }
    const mini = $('#mini-av');
    const key = JSON.stringify(S.profile && S.profile.avatar);
    if (mini && key !== miniKey) { miniKey = key; mini.innerHTML = W.renderAvatar(S.profile && S.profile.avatar, 40, { decorative: true }); }
  }

  /* ================= modal + toast + celebration ================= */
  let modalN = 0;
  function setBackgroundInert(on) {
    ['#view', '#topbar'].forEach((s) => { const el = $(s); if (el) el.inert = on; });
  }
  // o.icon is trusted markup (an SVG), o.title must already be escaped.
  function openModal(o) {
    return new Promise((resolve) => {
      const root = $('#modal-root');
      const prev = doc.activeElement;
      const prevKey = prev && prev.dataset ? prev.dataset.key : null;
      const id = 'mt-' + (++modalN);
      const openedAt = W.performance.now();
      const wrap = doc.createElement('div');
      wrap.className = 'modal-wrap';
      wrap.innerHTML = `<div class="modal-back" data-mval="__dismiss"></div>
        <div class="modal card pop-in" role="dialog" aria-modal="true" aria-labelledby="${id}">
          ${o.icon ? `<div class="modal-icon" aria-hidden="true">${o.icon}</div>` : ''}
          <h2 class="title-md" id="${id}">${o.title}</h2>
          <div class="modal-body">${o.body || ''}</div>
          <div class="modal-actions">${(o.actions || [{ label: 'OK', value: 'ok', cls: 'primary' }]).map((a) =>
            `<button type="button" class="btn ${a.cls || ''}" data-mval="${a.value}">${a.label}</button>`).join('')}</div>
        </div>`;
      let done = false;
      function close(v) {
        if (done) return;
        done = true;
        doc.removeEventListener('keydown', onKey, true);
        wrap.remove();
        if (!root.children.length) { doc.body.classList.remove('modal-open'); setBackgroundInert(false); }
        const back = prev && prev.isConnected ? prev : prevKey ? $('#view [data-key="' + prevKey + '"]') : null;
        if (back && back.focus) back.focus({ preventScroll: true });
        resolve(v);
      }
      function onKey(e) {
        if (root.lastElementChild !== wrap) return;
        if (e.key === 'Escape') { e.preventDefault(); if (o.dismissable !== false) close(null); return; }
        if (e.key === 'Tab') {
          const f = [...wrap.querySelectorAll('button:not([disabled]), a[href], input')];
          if (!f.length) return;
          const i = f.indexOf(doc.activeElement);
          if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
        }
      }
      wrap.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mval]');
        if (!b) return;
        // the second tap of a double-tap must not answer (or close) the question
        if (e.detail !== 0 && W.performance.now() - openedAt < 350) return;
        if (b.dataset.mval === '__dismiss') { if (o.dismissable !== false) close(null); return; }
        Sound.click();
        close(b.dataset.mval);
      });
      doc.addEventListener('keydown', onKey, true);
      root.appendChild(wrap);
      doc.body.classList.add('modal-open');
      setBackgroundInert(true);
      // destructive questions start on "cancel"
      const btns = [...wrap.querySelectorAll('.modal-actions button')];
      const input = wrap.querySelector('.modal-body input');
      const safe = wrap.querySelector('.modal-actions .danger') ? wrap.querySelector('.modal-actions .ghost') : wrap.querySelector('.modal-actions .primary, .modal-actions .buy');
      const target = input || safe || btns[btns.length - 1];
      if (target) target.focus({ preventScroll: true });
    });
  }
  function toast(msg, kind) {
    const root = $('#toast-root');
    if (!root) return;
    const t = doc.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    root.appendChild(t);
    while (root.children.length > 3) root.firstElementChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 2800);
  }
  function celebrate(o) {
    const reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    doc.querySelectorAll('.celebrate').forEach((el) => el.remove());
    const box = doc.createElement('div');
    box.className = 'celebrate';
    box.setAttribute('role', 'status');
    const cols = ['#ffd23f', '#ff4f8b', '#4fd1ff', '#3be8a5', '#9b6bff', '#ff9f43'];
    let parts = '';
    const n = reduce ? 0 : 34;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 240;
      parts += `<i aria-hidden="true" class="cp${i % 5 === 0 ? ' st' : ''}" style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;--d:${(Math.random() * 0.15).toFixed(2)}s;--c:${cols[i % cols.length]}">${i % 5 === 0 ? star() : ''}</i>`;
    }
    box.innerHTML = `${parts}<div class="cele-card"><div class="cele-art">${o.art || ''}</div><b>${esc(o.title)}</b><span>${esc(o.sub || '')}</span></div>`;
    doc.body.appendChild(box);
    setTimeout(() => box.remove(), 2400);
  }

  /* ================= actions ================= */
  function launch(slug, from) {
    const g = gameBySlug(slug);
    if (!g) return;
    try { Cloud.prepareLaunch(slug); } catch (e) { /* the game still works without the name */ }
    Prog.markLaunch(S.prog, slug, Date.now()); saveProg();
    Sound.play();
    const card = from && from.closest('.game-card, .next');
    if (card) card.classList.add('launching');
    setTimeout(() => { location.href = g.path; }, 180);
  }

  async function saveWardrobe() {
    const w = S.wr;
    if (!w.draft) return false;
    w.busy = true; w.err = ''; render();
    try {
      S.profile = await Cloud.updateProfile({ avatar: w.draft });
      cacheProfile();
      w.base = clone(w.draft);
      Sound.coin(); toast('Look baru tersimpan!', 'ok');
      return true;
    } catch (e) {
      w.err = e.message || 'Gagal menyimpan.'; Sound.error();
      return false;
    } finally { w.busy = false; render(); }
  }

  async function buyItem(id, skipConfirm) {
    const it = ITEMS[id], sh = S.shop;
    if (!it || isOwned(it) || sh.busy || doc.body.classList.contains('modal-open')) return;
    const bal = balance();
    if (bal == null) return;
    if (!skipConfirm) {
      const after = Object.assign({}, equipped(), { [it.slot]: it.id });
      const ok = await openModal({
        title: 'Beli item ini?',
        body: `<div class="buy-preview">${W.renderAvatar(withItem(after, it), 132, { decorative: true })}</div>
          <p class="buy-name"><b>${esc(it.name)}</b> ${rarityTag(it)}</p>
          <p>Harga <b>${star()} ${it.price}</b> · saldo setelah beli: <b>${star()} ${bal - it.price}</b></p>
          <p class="muted small">Bintang yang sudah dipakai tidak bisa dikembalikan, tapi itemnya jadi milikmu selamanya.</p>`,
        actions: [{ label: 'Batal', value: 'no', cls: 'ghost' }, { label: `Beli · ${star()} ${it.price}`, value: 'yes', cls: 'buy' }],
      });
      if (ok !== 'yes') return;
    }
    sh.busy = true; sh.err = ''; render();
    try {
      const wallet = await Cloud.buy(id);
      if (wallet && typeof wallet === 'object') S.wallet = wallet;
      if (!S.owned) S.owned = new Set();
      S.owned.add(id);
      if (S.prog.target === id) { S.prog.target = null; saveProg(); }
      sh.busy = false; render();
      Sound.buy(); celebrate({ art: thumb(equipped(), it, 120), title: 'Terbuka!', sub: it.name });
      refreshWallet();
      setTimeout(async () => {
        if (S.phase !== 'app' || doc.body.classList.contains('modal-open') || !isOwned(it)) return;
        const v = await openModal({
          icon: thumb(equipped(), it, 96), title: esc(it.name) + ' jadi milikmu!',
          body: '<p>Mau langsung dipakai?</p>',
          actions: [{ label: 'Nanti', value: 'later', cls: 'ghost' }, { label: 'Pakai sekarang', value: 'wear', cls: 'primary' }],
        });
        if (v === 'wear') wearItem(id);
      }, 900);
    } catch (e) {
      sh.busy = false; sh.err = e.message || 'Gagal membeli.'; Sound.error(); render();
      refreshWallet();
    }
  }

  async function wearItem(id) {
    const it = ITEMS[id], sh = S.shop;
    if (!it || !isOwned(it)) return;
    sh.busy = true; sh.err = ''; render();
    try {
      const av = Object.assign({}, equipped(), { [it.slot]: it.id });
      if (it.slot === 'hair' || it.slot === 'hairColor') av.hijab = 'hijab-none';
      S.profile = await Cloud.updateProfile({ avatar: av });
      cacheProfile();
      S.wr.draft = null;
      Sound.coin(); toast('Sekarang kamu pakai ' + it.name, 'ok');
    } catch (e) { sh.err = e.message || 'Gagal memakai item.'; Sound.error(); }
    sh.busy = false; render();
  }

  async function doLogout() {
    const ok = await openModal({
      icon: icon('logout'), title: 'Logout?',
      body: '<p>Progres akan disinkronkan ke cloud dulu, lalu data game di perangkat ini dihapus supaya aman.</p>',
      actions: [{ label: 'Batal', value: 'no', cls: 'ghost' }, { label: 'Logout', value: 'yes', cls: 'danger' }],
    });
    if (ok !== 'yes') return;
    S.prof.busy = 'logout'; render();
    for (;;) {
      let failed = [];
      try {
        const res = await Cloud.syncAll();
        failed = res.filter((r) => r.result === 'error').map((r) => r.slug);
      } catch (e) { failed = []; }
      // Anything still marked "dirty" locally would be lost by logging out now.
      failed = [...new Set(failed.concat(pendingSlugs()))].filter((s) => gameBySlug(s));
      if (!failed.length) break;
      const v = await openModal({
        icon: icon('warn'), title: 'Progres belum tersimpan',
        body: `<p>Progres <b>${esc(gameTitles(failed))}</b> belum terkirim ke cloud (mungkin offline).</p>
          <p>Kalau logout sekarang, progres itu <b>hilang</b> dari perangkat ini.</p>`,
        actions: [{ label: 'Batal', value: 'cancel', cls: 'ghost' }, { label: 'Tetap logout', value: 'force', cls: 'danger' }, { label: 'Coba lagi', value: 'retry', cls: 'primary' }],
      });
      if (v === 'retry') continue;
      if (v !== 'force') { S.prof.busy = ''; render(); return; }
      break;
    }
    let unsynced = [];
    try { unsynced = (await Cloud.signOut()) || []; } catch (e) { unsynced = []; }
    resetSession();
    toAuth();
    if (unsynced.length) {
      openModal({ icon: icon('warn'), title: 'Perhatian', body: `<p>Progres <b>${esc(gameTitles(unsynced))}</b> tidak sempat tersimpan ke cloud sebelum logout.</p>` });
    } else toast('Sampai jumpa!', 'ok');
  }
  function resetSession() {
    S.profile = null; S.wallet = null; S.owned = null; S.sync = null; S.syncState = 'idle'; S.syncError = '';
    S.wr = { slot: 'hair', base: null, draft: null, sel: null, busy: false, err: '' };
    S.shop = { slot: 'top', filter: 'all', sel: null, busy: false, err: '' };
    S.prof = { busy: '', err: '', ok: '', name: null };
    S.prog = Prog.blank(); S.offline = false; S.touring = false;
    dropCache();
    S.isAdmin = false;
    S.adm = { list: null, busy: false, err: '', q: '', sort: 'stars', show: 'all', loadedAt: 0, detail: null, detailId: null, detailBusy: false, detailErr: '', act: '' };
    S.auth = { tab: 'login', busy: false, error: '', fieldErr: {}, f: { login: {}, register: {} }, showPw: false };
    miniKey = '';
  }

  function randomLook() {
    const w = S.wr;
    const pick = (slot) => { const opts = CAT.filter((i) => i.slot === slot && isOwned(i)); return opts[Math.floor(Math.random() * opts.length)].id; };
    const d = {};
    SLOTS.forEach((s) => { d[s.id] = pick(s.id); });
    if (Math.random() < 0.6) d.hijab = 'hijab-none';
    if (Math.random() < 0.4) d.hat = 'hat-none';
    d.skin = w.draft.skin;               // keep the player's skin tone
    w.draft = d;
  }

  const ACT = {
    'retry'() { if (S.fatal && S.fatal.retry === 'profile') enterApp(false); else location.reload(); },
    'reload'() { location.reload(); },
    'retry-online'() { Sound.click(); enterApp(false); },
    async 'logout-now'() { try { await Cloud.signOut(); } catch (e) { /* ignore */ } resetSession(); toAuth(); },
    'auth-tab'(el) { S.auth.tab = el.dataset.tab; S.auth.error = ''; S.auth.fieldErr = {}; Sound.tab(); render(); },
    'pw-toggle'() { S.auth.showPw = !S.auth.showPw; render(); },
    'play'(el) { launch(el.dataset.slug, el); },
    'sync'() { Sound.click(); refreshAll(); },
    'wr-slot'(el) { S.wr.slot = el.dataset.slot; S.wr.sel = null; Sound.tab(); render(); },
    'wr-pick'(el) {
      const it = ITEMS[el.dataset.id], w = S.wr;
      if (!it) return;
      w.sel = it.id;
      if (!isOwned(it)) { Sound.pick(); render(); return; }   // try it on, don't wear it
      w.draft[it.slot] = it.id;
      if ((it.slot === 'hair' || it.slot === 'hairColor') && w.draft.hijab !== 'hijab-none') { w.draft.hijab = 'hijab-none'; toast('Hijab dilepas supaya rambut terlihat', ''); }
      w.err = ''; Sound.pick(); render();
    },
    'wr-reset'() { S.wr.draft = clone(S.wr.base); S.wr.sel = null; S.wr.err = ''; Sound.click(); render(); },
    'wr-save'() { saveWardrobe(); },
    'wr-random'() { S.wr.sel = null; randomLook(); Sound.pick(); render(); },
    'sh-slot'(el) { S.shop.slot = el.dataset.slot; S.shop.sel = null; S.shop.err = ''; Sound.tab(); setHash('shop'); render(); },
    'sh-pick'(el) { S.shop.sel = el.dataset.id; S.shop.err = ''; Sound.pick(); setHash('shop', el.dataset.id); render(); },
    'sh-buy'() { if (S.shop.sel) buyItem(S.shop.sel, false); },
    'sh-filter'(el) { S.shop.filter = el.dataset.f; S.shop.sel = null; S.shop.err = ''; Sound.tab(); setHash('shop'); render(); },
    'sh-pin'() {
      const id = S.shop.sel;
      if (!id) return;
      const on = S.prog.target !== id;
      S.prog.target = on ? id : null; saveProg();
      Sound.pick(); if (on) toast('Target dipasang di Home', 'ok'); render();
    },
    'grade'(el) { S.prog.grade = el.dataset.grade; saveProg(); Sound.tab(); render(); },
    'tour'() { location.hash = '#/home'; setTimeout(startTour, 60); },
    async 'install'() {
      const ev = S.install;
      if (!ev) return;
      S.install = null;
      try { ev.prompt(); await ev.userChoice; } catch (e) { /* dismissed */ }
      render();
    },
    'sh-wear'() { if (S.shop.sel) wearItem(S.shop.sel); },
    'logout'() { doLogout(); },
    'adm-refresh'() { Sound.click(); adminLoad(true); },
    'adm-show'(el) { S.adm.show = el.dataset.f; Sound.tab(); render(); },
    'adm-csv'() { adminCsv(); },
    'adm-row'(el) { location.hash = '#/admin/' + encodeURIComponent(el.dataset.user); },
    'adm-pw'() { adminResetPassword(); },
    'adm-del'() { adminDelete(); },
  };

  const FORMS = {
    async login(f) {
      const A = S.auth, v = A.f.login;
      const u = String(v.username || '').trim().toLowerCase();
      A.fieldErr = {}; A.error = '';
      if (!u) A.fieldErr.username = 'Isi username-mu.';
      if (!v.password) A.fieldErr.password = 'Isi password-mu.';
      if (Object.keys(A.fieldErr).length) { Sound.error(); render(); focusFirstError(); return; }
      A.busy = true; render();
      try { await Cloud.signIn(u, v.password); A.busy = false; A.f.login = {}; Sound.coin(); await enterApp(false); }
      catch (e) { A.busy = false; A.error = e.message || 'Gagal masuk.'; Sound.error(); render(); }
    },
    async register(f) {
      const A = S.auth, v = A.f.register;
      const u = String(v.username || '').trim().toLowerCase();
      const d = String(v.display || '').trim().replace(/\s+/g, ' ');
      A.fieldErr = {}; A.error = '';
      if (!USER_RE.test(u)) A.fieldErr.username = 'Username 3–20 karakter: huruf kecil, angka, titik atau _ (tanpa spasi).';
      if (d.length < 2 || d.length > 28) A.fieldErr.display = 'Nama tampilan 2–28 karakter.';
      if (!v.password || v.password.length < 6) A.fieldErr.password = 'Password minimal 6 karakter.';
      if ((v.confirm || '') !== (v.password || '')) A.fieldErr.confirm = 'Password tidak sama.';
      if (Object.keys(A.fieldErr).length) { Sound.error(); render(); focusFirstError(); return; }
      A.busy = true; render();
      try { await Cloud.signUp(u, v.password, d); A.busy = false; A.f.register = {}; Sound.buy(); await enterApp(true); }
      catch (e) { A.busy = false; A.error = e.message || 'Gagal mendaftar.'; Sound.error(); render(); }
    },
    'adm-search'() { /* filtering happens while typing */ },
    async name() {
      const P = S.prof, d = String(P.name != null ? P.name : S.profile.display_name).trim().replace(/\s+/g, ' ');
      P.err = ''; P.ok = '';
      if (d.length < 2 || d.length > 28) { P.err = 'Nama tampilan 2–28 karakter.'; Sound.error(); render(); return; }
      if (d === S.profile.display_name) { P.ok = 'Nama tidak berubah.'; render(); return; }
      P.busy = 'name'; render();
      try { S.profile = await Cloud.updateProfile({ display_name: d }); cacheProfile(); P.name = null; P.ok = 'Nama tersimpan ✓'; Sound.coin(); }
      catch (e) { P.err = e.message || 'Gagal menyimpan nama.'; Sound.error(); }
      P.busy = ''; render();
    },
  };
  function focusFirstError() {
    const el = $('#view [aria-invalid="true"]');
    if (el) el.focus();
  }

  /* ================= event wiring ================= */
  doc.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled || el.closest('#modal-root')) return;
    const link = e.target.closest('a[href]');
    if (link && link !== el && el.contains(link)) return;   // a link inside a clickable card stays a link
    const fn = ACT[el.dataset.act];
    if (!fn) return;
    e.preventDefault();
    fn(el, e);
  });
  doc.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const fn = FORMS[f.dataset.form];
    if (fn) fn(f);
  });
  doc.addEventListener('input', (e) => {
    const el = e.target, f = el.closest && el.closest('form[data-form]');
    if (!f || !el.name) return;
    const form = f.dataset.form;
    if (form === 'name') { S.prof.name = el.value; return; }
    if (form === 'adm-search') { S.adm.q = el.value; const list = $('#adm-list'); if (list) list.innerHTML = admList(); return; }
    if (el.name === 'username') {
      const clean = el.value.toLowerCase().replace(/\s+/g, '');
      if (clean !== el.value) { const p = el.selectionStart; el.value = clean; try { el.setSelectionRange(p, p); } catch (x) { /* ignore */ } }
    }
    if (S.auth.f[form]) S.auth.f[form][el.name] = el.value;
    if (S.auth.fieldErr[el.name]) { delete S.auth.fieldErr[el.name]; }
  });
  // "skip to content" must not be read as a route (#view)
  const skip = $('.skip-link');
  if (skip) skip.addEventListener('click', (e) => { e.preventDefault(); const v = $('#view'); if (v) v.focus(); });
  // nav links + game-y click sound
  doc.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (a && !a.closest('#modal-root')) Sound.tab();
  }, true);
  // arrow keys inside tab lists
  doc.addEventListener('keydown', (e) => {
    const t = e.target;
    if (!t || t.getAttribute('role') !== 'tab' || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = [...t.parentElement.querySelectorAll('[role="tab"]')];
    let i = tabs.indexOf(t);
    i = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    e.preventDefault();
    tabs[i].click();
    const again = $('#view [data-key="' + tabs[i].dataset.key + '"]');
    if (again) { again.focus(); again.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  });
  doc.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'adm-sort') { S.adm.sort = e.target.value; Sound.tab(); const list = $('#adm-list'); if (list) list.innerHTML = admList(); }
  });
  doc.addEventListener('focusout', () => { if (pendingRender) setTimeout(() => { if (pendingRender) softRender(); }, 120); });
  W.addEventListener('hashchange', onHashChange);
  W.addEventListener('beforeunload', (e) => { if (S.phase === 'app' && wrDirty()) { e.preventDefault(); e.returnValue = ''; } });
  W.addEventListener('online', () => {
    if (S.phase === 'auth') render();
    else if (S.phase === 'app' && S.offline) enterApp(false);
    else if (S.phase === 'app' && S.syncState === 'error') refreshAll();
  });
  W.addEventListener('offline', () => { if (S.phase === 'auth') render(); });
  if (WIDE.addEventListener) WIDE.addEventListener('change', () => { if (S.phase === 'app' && S.route.name === 'admin') softRender(); });
  W.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.install = e; if (S.phase === 'app' && S.route.name === 'profile') softRender(); });
  doc.addEventListener('visibilitychange', () => {
    // back from a game tab → refresh stars
    if (doc.visibilityState === 'visible' && S.phase === 'app' && Date.now() - S.syncedAt > 20000) refreshAll();
  });
  W.addEventListener('pageshow', (e) => { if (e.persisted && S.phase === 'app') refreshAll(); });
  const muteBtn = $('#mute-btn');
  if (muteBtn) muteBtn.addEventListener('click', () => { S.muted = !S.muted; lsSet(MUTE_KEY, S.muted ? '1' : '0'); renderChrome(); Sound.click(); });
  setInterval(() => { if (S.phase === 'app' && S.route.name === 'home' && S.syncState === 'ok' && !doc.querySelector('#view :focus') && !doc.body.classList.contains('modal-open')) render(); }, 60000);

  // Install button art, then offline support (network first, so updates always arrive).
  doc.querySelectorAll('[data-ic]').forEach((el) => { el.innerHTML = icon(el.dataset.ic); });
  if ('serviceWorker' in W.navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    W.addEventListener('load', () => { W.navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }

  // Small handle for debugging / node smoke tests.
  W.ArcadeHub = { state: S, render, boot, saveWardrobe, buyItem, wearItem, refreshAll, thumb, startTour, views: { viewAuth, viewHome, viewWardrobe, viewShop, viewProfile, viewAdmin, viewBoot, viewFatal } };

  boot();
})();
