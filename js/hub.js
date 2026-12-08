/* ============================================================
   English Arcade · Home hub (single-page app, hash routes)
   #/login  #/home  #/wardrobe  #/shop[/itemId]  #/profile  #/admin[/username]
   Needs: HUB_CONFIG, HUB_GAMES, Cloud (shared/), avatar.js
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
  const USER_RE = /^[a-z0-9_.]{3,20}$/;

  const $ = (s, r) => (r || doc).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const sameAvatar = (a, b) => SLOTS.every((s) => (a && a[s.id]) === (b && b[s.id]));
  const slotInfo = (id) => SLOTS.find((s) => s.id === id) || { id, label: id, icon: '•' };
  const gameBySlug = (slug) => GAMES.find((g) => g.slug === slug);
  const fmt = (n) => (n == null || isNaN(n) ? '…' : String(n));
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
    shop: { slot: 'top', sel: null, busy: false, err: '' },
    prof: { busy: '', err: '', ok: '', name: null },
    isAdmin: false,
    adm: { list: null, busy: false, err: '', q: '', sort: 'stars', loadedAt: 0, detail: null, detailId: null, detailBusy: false, detailErr: '', act: '' },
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
  function suggestGame() {
    let best = null, rem = 0;
    GAMES.forEach((g) => { const r = g.maxStars - gameBest(g); if (r > rem) { rem = r; best = g; } });
    return best ? { game: best, rem } : null;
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
  const rarityTag = (it) => { const r = W.avatarRarity(it.price); return `<span class="rarity r-${r.id}">${r.label}</span>`; };

  /* ================= routing ================= */
  const ROUTES = ['home', 'wardrobe', 'shop', 'profile', 'admin'];
  function parseHash() {
    const parts = (location.hash || '').replace(/^#\/?/, '').split('/');
    return { name: parts[0] || '', arg: parts[1] ? decodeURIComponent(parts[1]) : null };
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
      icon: '👕', title: 'Simpan perubahan?',
      body: '<p>Kamu mengganti look avatar tapi belum menyimpannya.</p>',
      actions: [{ label: 'Tetap di sini', value: 'stay', cls: 'ghost' }, { label: 'Buang', value: 'discard', cls: 'danger' }, { label: '💾 Simpan', value: 'save', cls: 'primary' }],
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
  async function enterApp(welcome) {
    S.phase = 'boot'; S.bootMsg = 'Memuat profil…'; render();
    try { S.profile = await Cloud.loadProfile(); }
    catch (e) { S.phase = 'fatal'; S.fatal = { msg: e.message || 'Profil tidak bisa dimuat.', retry: 'profile' }; render(); return; }
    if (!S.profile) { toAuth(); return; }
    S.isAdmin = await checkAdmin();
    S.phase = 'app';
    const r = parseHash();
    const okRoute = ROUTES.includes(r.name) && (r.name !== 'admin' || S.isAdmin);
    if (!okRoute) setHash('home');
    S.route = okRoute ? r : { name: 'home', arg: null };
    if (S.route.name === 'shop' && S.route.arg && ITEMS[S.route.arg]) { S.shop.slot = ITEMS[S.route.arg].slot; S.shop.sel = S.route.arg; }
    render();
    if (welcome) toast('Selamat datang, ' + S.profile.display_name + '! 🎉', 'ok');
    refreshAll();
    if (S.route.name === 'admin') adminEnter();
  }
  async function refreshAll() {
    if (S.syncState === 'syncing' || S.phase !== 'app') return;
    S.syncState = 'syncing'; S.syncError = ''; render();
    try {
      S.sync = await Cloud.syncAll();
      const res = await Promise.all([Cloud.wallet(), Cloud.owned()]);
      S.wallet = res[0]; S.owned = res[1];
      const failed = S.sync.filter((r) => r.result === 'error').map((r) => r.slug);
      S.syncState = failed.length ? 'error' : 'ok';
      S.syncError = failed.length ? 'Gagal sinkron: ' + gameTitles(failed) : '';
      S.syncedAt = Date.now();
    } catch (e) {
      S.syncState = 'error'; S.syncError = e.message || 'Gagal sinkron.';
      try { if (!S.wallet) S.wallet = await Cloud.wallet(); if (!S.owned) S.owned = await Cloud.owned(); } catch (e2) { /* stay offline */ }
    }
    if (S.phase === 'app') render();
  }
  async function refreshWallet() {
    try { const res = await Promise.all([Cloud.wallet(), Cloud.owned()]); S.wallet = res[0]; S.owned = res[1]; render(); } catch (e) { /* keep old */ }
  }

  /* ================= views ================= */
  const spinner = '<span class="spin" aria-hidden="true"></span>';

  function viewBoot() {
    return `<section class="center-screen"><div class="boot-card card pop-in">
      <div class="boot-logo" aria-hidden="true">🎮</div><h1 class="title-xl">English <b>Arcade</b></h1>
      <p class="muted">${spinner} ${esc(S.bootMsg)}</p></div></section>`;
  }
  function viewFatal() {
    const f = S.fatal || {};
    return `<section class="center-screen"><div class="boot-card card pop-in" role="alert">
      <div class="boot-logo" aria-hidden="true">📡</div><h1 class="title-lg">Ups, ada masalah</h1>
      <p>${esc(f.msg)}</p>
      <div class="row-center"><button class="btn primary" data-act="retry" data-key="retry">🔄 Coba lagi</button>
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
      ${pw ? `<button type="button" class="pw-eye" data-act="pw-toggle" aria-label="${S.auth.showPw ? 'Sembunyikan' : 'Tampilkan'} password">${S.auth.showPw ? '🙈' : '👁️'}</button>` : ''}</div>
      ${err ? `<p class="f-err" id="${id}-e">${esc(err)}</p>` : opts.hint ? `<p class="f-hint" id="${id}-h">${opts.hint}</p>` : ''}
    </div>`;
  }
  function viewAuth() {
    const A = S.auth, reg = A.tab === 'register';
    const offline = !W.Cloud || !Cloud.client;
    const floaters = GAMES.map((g, i) => `<span class="floater f${i}" style="--c:${g.color}">${g.icon}</span>`).join('');
    const form = reg
      ? `<form data-form="register" novalidate>
          ${field('register', 'username', 'Username', 'text', { max: 20, ac: 'username', hint: '3–20 huruf kecil, angka, titik atau _ · contoh: <b>budi.s</b>' })}
          ${field('register', 'display', 'Nama tampilan', 'text', { max: 28, ac: 'nickname', hint: 'Nama yang muncul di game (2–28 karakter).' })}
          ${field('register', 'password', 'Password', 'password', { ac: 'new-password', hint: 'Minimal 6 karakter.' })}
          ${field('register', 'confirm', 'Ulangi password', 'password', { ac: 'new-password' })}
          ${A.error ? `<div class="form-err" role="alert">⚠️ ${esc(A.error)}</div>` : ''}
          <button type="submit" class="btn primary big wide" data-key="reg-submit" ${A.busy || offline ? 'disabled' : ''}>${A.busy ? spinner + ' Membuat akun…' : '🚀 Buat akun'}</button>
        </form>`
      : `<form data-form="login" novalidate>
          ${field('login', 'username', 'Username', 'text', { max: 20, ac: 'username' })}
          ${field('login', 'password', 'Password', 'password', { ac: 'current-password' })}
          ${A.error ? `<div class="form-err" role="alert">⚠️ ${esc(A.error)}</div>` : ''}
          <button type="submit" class="btn primary big wide" data-key="login-submit" ${A.busy || offline ? 'disabled' : ''}>${A.busy ? spinner + ' Masuk…' : '▶ Masuk'}</button>
        </form>`;
    return `<section class="auth">
      <div class="auth-hero">
        <div class="floaters" aria-hidden="true">${floaters}</div>
        <div class="auth-logo pop-in"><span class="logo-badge big" aria-hidden="true">EA</span>
          <h1 class="title-xl">English <b>Arcade</b></h1></div>
        <p class="tagline">10 game seru buat jago bahasa Inggris. Kumpulkan ⭐, buka item keren, dandani avatarmu!</p>
      </div>
      <div class="auth-card card pop-in">
        ${offline ? '<div class="banner warn" role="alert">📡 Server tidak bisa dihubungi. <button class="link-btn" data-act="retry">Muat ulang</button></div>' : ''}
        <div class="seg" role="tablist" aria-label="Masuk atau daftar">
          <button role="tab" class="seg-btn${reg ? '' : ' on'}" aria-selected="${!reg}" data-act="auth-tab" data-tab="login" data-key="tab-login">Masuk</button>
          <button role="tab" class="seg-btn${reg ? ' on' : ''}" aria-selected="${reg}" data-act="auth-tab" data-tab="register" data-key="tab-register">Daftar</button>
        </div>
        ${form}
        <p class="note">🔑 <b>Tidak pakai e-mail</b>, jadi ingat baik-baik username &amp; password-mu.
          Lupa password? Minta guru untuk me-reset-nya di Supabase.</p>
      </div>
    </section>`;
  }

  function syncChip() {
    const st = S.syncState;
    if (st === 'syncing') return `<div class="sync-chip syncing" role="status">${spinner}<span>Menyinkronkan progres…</span></div>`;
    if (st === 'error') return `<div class="sync-chip error" role="status"><span>⚠️ ${esc(S.syncError || 'Offline')}</span><button class="btn tiny" data-act="sync" data-key="sync">Coba lagi</button></div>`;
    if (st === 'ok') {
      const min = Math.floor((Date.now() - S.syncedAt) / 60000);
      return `<div class="sync-chip ok" role="status"><span>☁️ Tersimpan di cloud · ${min < 1 ? 'baru saja' : min + ' mnt lalu'}</span><button class="icon-btn tiny" data-act="sync" data-key="sync" aria-label="Sinkronkan lagi">↻</button></div>`;
    }
    return '';
  }
  function walletBig() {
    const w = S.wallet;
    return `<a class="wallet-big" href="#/shop" aria-label="Saldo ${fmt(w && w.balance)} bintang, buka Shop">
      <span class="wb-star" aria-hidden="true">⭐</span>
      <span class="wb-main"><b>${fmt(w && w.balance)}</b><small>bintang</small></span>
      <span class="wb-sub">dapat ${fmt(w && w.earned)} · pakai ${fmt(w && w.spent)}</span></a>`;
  }
  function viewHome() {
    const p = S.profile, tb = totalBest(), pct = MAX_TOTAL ? Math.round((tb / MAX_TOTAL) * 100) : 0;
    const card = (g, i) => {
      const best = gameBest(g), done = best >= g.maxStars, gp = Math.round((best / g.maxStars) * 100);
      return `<article class="game-card" style="--c:${g.color};--i:${i}">
        <div class="gc-top"><span class="gc-icon" aria-hidden="true">${g.icon}</span>
          ${done ? '<span class="sticker gold">🏆 Tamat</span>' : best === 0 ? '<span class="sticker">✨ Baru</span>' : ''}</div>
        <h3 class="gc-title">${esc(g.title)}</h3>
        <p class="gc-tag">${esc(g.tag)}</p>
        <p class="gc-desc">${esc(g.desc)}</p>
        <div class="gc-prog"><div class="bar" role="progressbar" aria-label="Bintang ${esc(g.title)}" aria-valuemin="0" aria-valuemax="${g.maxStars}" aria-valuenow="${best}"><i style="width:${gp}%"></i></div>
          <span class="gc-stars">⭐ ${best}/${g.maxStars}</span></div>
        <button class="btn play" data-act="play" data-slug="${g.slug}" data-key="play-${g.slug}">▶ Play<span class="sr-only"> ${esc(g.title)}</span></button>
      </article>`;
    };
    let n = 0;
    const known = (g) => LEVELS.some((l) => l.id === g.level);
    const groups = LEVELS.concat(GAMES.some((g) => !known(g)) ? [{ id: 'other', icon: '🎮', name: 'Lainnya', sub: '' }] : []).map((lv) => {
      const list = GAMES.filter((g) => (lv.id === 'other' ? !known(g) : g.level === lv.id));
      if (!list.length) return '';
      const got = list.reduce((t, g) => t + gameBest(g), 0), max = list.reduce((t, g) => t + g.maxStars, 0);
      return `<section class="level-group lv-${lv.id.toLowerCase()}" aria-labelledby="lvh-${lv.id}">
        <div class="section-head level-head">
          <h2 class="title-md" id="lvh-${lv.id}"><span class="level-badge" aria-hidden="true">${lv.icon}</span> ${esc(lv.name)} <span class="level-sub">${esc(lv.sub)}</span></h2>
          <span class="muted small">${list.length} game · ⭐ ${got}/${max}</span></div>
        <div class="game-grid">${list.map((g) => card(g, n++)).join('')}</div>
      </section>`;
    }).join('');
    return `<section class="home">
      <aside class="hero card">
        <a class="hero-av" href="#/wardrobe" aria-label="Ganti look di Wardrobe">${W.renderAvatar(p.avatar, 168, { live: true, label: 'Avatar ' + p.display_name })}<span class="edit-badge" aria-hidden="true">✏️</span></a>
        <div class="hero-id"><h1 class="hero-name">${esc(p.display_name)}</h1><p class="hero-user">@${esc(p.username)}</p></div>
        ${walletBig()}
        ${syncChip()}
        <div class="total">
          <div class="total-head"><span>🎯 Total progress</span><b>${tb}/${MAX_TOTAL} ⭐</b></div>
          <div class="bar big" role="progressbar" aria-label="Total progress" aria-valuemin="0" aria-valuemax="${MAX_TOTAL}" aria-valuenow="${tb}"><i style="width:${pct}%"></i></div>
          <p class="muted small">${pct}% dari semua bintang di ${GAMES.length} game</p>
        </div>
        <div class="hero-actions"><a class="btn" href="#/wardrobe">👕 Wardrobe</a><a class="btn accent" href="#/shop">🛍️ Shop</a></div>
      </aside>
      <div class="games">
        <div class="section-head"><h2 class="title-md">Pilih game 🎮</h2><span class="muted small">Tiap level maks ⭐⭐⭐</span></div>
        ${groups}
      </div>
    </section>`;
  }

  function slotTabs(slots, cur, act) {
    return `<div class="tabs" role="tablist" aria-label="Kategori">${slots.map((s) =>
      `<button role="tab" class="tab${s.id === cur ? ' on' : ''}" aria-selected="${s.id === cur}" data-act="${act}" data-slot="${s.id}" data-key="${act}-${s.id}" tabindex="${s.id === cur ? 0 : -1}">
        <span aria-hidden="true">${s.icon}</span> ${esc(s.label)}</button>`).join('')}</div>`;
  }

  function viewWardrobe() {
    const w = S.wr;
    if (!w.draft || !wrDirty()) { w.base = sanitize(S.profile.avatar); w.draft = clone(w.base); }
    const dirty = wrDirty();
    const items = CAT.filter((i) => i.slot === w.slot);
    const tiles = items.map((it) => {
      const own = isOwned(it), on = w.draft[it.slot] === it.id;
      const r = W.avatarRarity(it.price).id;
      const status = on ? 'dipakai' : own ? (it.price ? 'milikmu' : 'gratis') : 'terkunci, ' + it.price + ' bintang';
      return `<button class="tile r-${r}${on ? ' on' : ''}${own ? '' : ' locked'}" data-act="wr-pick" data-id="${it.id}" data-key="wr-${it.id}" aria-pressed="${on}" aria-label="${esc(it.name)} — ${status}">
        <span class="tile-art">${thumb(w.draft, it, 72)}</span><span class="tile-name">${esc(it.name)}</span>
        ${on ? '<span class="tile-badge check">✓</span>' : !own ? `<span class="tile-badge price">🔒 ⭐${it.price}</span>` : it.price ? '<span class="tile-badge owned">Owned</span>' : ''}
      </button>`;
    }).join('');
    const sel = w.sel && ITEMS[w.sel] && ITEMS[w.sel].slot === w.slot ? ITEMS[w.sel] : null;
    let detail = `<p class="muted small">${S.owned ? 'Pilih item untuk dipakai. Item 🔒 bisa dibeli di Shop.' : spinner + ' Memuat item milikmu…'}</p>`;
    if (sel && !isOwned(sel)) {
      detail = `<div class="detail locked-detail"><span>🔒 <b>${esc(sel.name)}</b> ${rarityTag(sel)} · ⭐ ${sel.price}</span>
        <a class="btn tiny accent" href="#/shop/${sel.id}" data-key="wr-buy">🛍️ Buy in Shop</a></div>`;
    }
    return `<section class="locker">
      <div class="locker-preview card">
        <div class="stage">${W.renderAvatar(w.draft, 240, { live: true, label: 'Preview avatar' })}</div>
        <p class="preview-status ${dirty ? 'warn' : 'ok'}">${dirty ? '● Belum disimpan' : '✓ Tersimpan'}</p>
        <div class="locker-actions">
          <button class="btn icon" data-act="wr-random" data-key="wr-random" aria-label="Look acak">🎲</button>
          <button class="btn ghost" data-act="wr-reset" data-key="wr-reset" ${dirty && !w.busy ? '' : 'disabled'}>↩ Batal</button>
          <button class="btn primary" data-act="wr-save" data-key="wr-save" ${dirty && !w.busy ? '' : 'disabled'}>${w.busy ? spinner + ' Menyimpan' : '💾 Simpan'}</button>
        </div>
        ${w.err ? `<p class="form-err" role="alert">⚠️ ${esc(w.err)}</p>` : ''}
      </div>
      <div class="locker-panel card">
        <div class="panel-head"><h1 class="title-md">Wardrobe 👕</h1>${S.wallet ? `<a class="wallet-chip small" href="#/shop">⭐ <b>${fmt(balance())}</b></a>` : ''}</div>
        ${slotTabs(SLOTS, w.slot, 'wr-slot')}
        <div class="detail-bar">${detail}</div>
        <div class="item-grid" data-scroll="wr-grid">${tiles}</div>
      </div>
    </section>`;
  }

  const SHOP_SLOTS = () => SLOTS.filter((s) => CAT.some((i) => i.slot === s.id && i.price > 0));
  function viewShop() {
    const sh = S.shop, slots = SHOP_SLOTS();
    if (!slots.some((s) => s.id === sh.slot)) sh.slot = slots.length ? slots[0].id : 'top';
    const items = CAT.filter((i) => i.slot === sh.slot && i.price > 0).sort((a, b) => a.price - b.price || a.sort - b.sort);
    const eq = equipped(), bal = balance();
    const sel = sh.sel && ITEMS[sh.sel] && ITEMS[sh.sel].price > 0 ? ITEMS[sh.sel] : null;
    const tryOn = sel ? Object.assign({}, eq, { [sel.slot]: sel.id }, sel.slot === 'hair' || sel.slot === 'hairColor' ? { hijab: 'hijab-none' } : {}) : eq;
    const tiles = items.map((it) => {
      const own = isOwned(it), on = sh.sel === it.id, afford = bal != null && bal >= it.price;
      const r = W.avatarRarity(it.price).id;
      return `<button class="tile r-${r}${on ? ' on' : ''}${own ? ' is-owned' : ''}${!own && bal != null && !afford ? ' poor' : ''}" data-act="sh-pick" data-id="${it.id}" data-key="sh-${it.id}" aria-pressed="${on}" aria-label="${esc(it.name)} — ${own ? 'sudah dimiliki' : it.price + ' bintang'}">
        <span class="tile-art">${thumb(eq, it, 72)}</span><span class="tile-name">${esc(it.name)}</span>
        ${own ? '<span class="tile-badge owned">✓ Owned</span>' : `<span class="tile-badge price">⭐${it.price}</span>`}
      </button>`;
    }).join('');

    let detail;
    if (!sel) {
      detail = `<div class="shop-detail empty"><p class="title-sm">👀 Try-on</p><p class="muted small">Pilih item untuk mencobanya di avatarmu.</p></div>`;
    } else {
      const own = isOwned(sel), wearing = eq[sel.slot] === sel.id;
      let action;
      if (own) {
        action = wearing ? '<p class="ok-line">✓ Sedang kamu pakai</p>'
          : `<button class="btn primary wide" data-act="sh-wear" data-key="sh-wear" ${sh.busy ? 'disabled' : ''}>${sh.busy ? spinner : '✨'} Pakai sekarang</button>`;
      } else if (bal == null) {
        action = `<button class="btn wide" disabled>${spinner} Memuat saldo…</button>`;
      } else if (bal >= sel.price) {
        action = `<button class="btn buy wide" data-act="sh-buy" data-key="sh-buy" ${sh.busy ? 'disabled' : ''}>${sh.busy ? spinner + ' Membeli…' : `Buy · ⭐ ${sel.price}`}</button>`;
      } else {
        const need = sel.price - bal, sug = suggestGame();
        action = `<div class="poor-box"><p><b>Kurang ⭐ ${need} lagi</b></p>
          ${sug ? `<p class="small">Main <b>${esc(sug.game.title)}</b> ${sug.game.icon} — masih ada ⭐ ${sug.rem} yang bisa kamu kumpulkan.</p>
          <button class="btn play wide" style="--c:${sug.game.color}" data-act="play" data-slug="${sug.game.slug}" data-key="sh-play">▶ Main ${esc(sug.game.title)}</button>`
          : '<p class="small">Kamu sudah menamatkan semua game! 🏆</p>'}</div>`;
      }
      detail = `<div class="shop-detail"><div class="sd-name">${rarityTag(sel)}<p class="title-sm">${esc(sel.name)}</p>
        <p class="muted small">${slotInfo(sel.slot).icon} ${esc(slotInfo(sel.slot).label)} · ${own ? 'sudah dimiliki' : '⭐ ' + sel.price}</p></div>${action}
        ${sh.err ? `<p class="form-err" role="alert">⚠️ ${esc(sh.err)}</p>` : ''}</div>`;
    }
    return `<section class="locker shop">
      <div class="locker-preview card">
        <div class="stage">${sel && eq[sel.slot] !== sel.id ? '<span class="tryon-tag">👀 Try-on</span>' : ''}${W.renderAvatar(tryOn, 240, { live: true, label: 'Preview try-on' })}</div>
        ${detail}
      </div>
      <div class="locker-panel card">
        <div class="panel-head"><h1 class="title-md">Shop 🛍️</h1><span class="wallet-chip small" aria-label="Saldo">⭐ <b>${fmt(bal)}</b></span></div>
        ${slotTabs(slots, sh.slot, 'sh-slot')}
        <div class="item-grid" data-scroll="sh-grid">${tiles}</div>
      </div>
    </section>`;
  }

  function viewProfile() {
    const p = S.profile, w = S.wallet, P = S.prof;
    const ownedCount = S.owned ? CAT.filter((i) => i.price > 0 && S.owned.has(i.id)).length : null;
    const paidCount = CAT.filter((i) => i.price > 0).length;
    const name = P.name != null ? P.name : p.display_name;
    return `<section class="profile">
      <div class="card profile-card">
        <div class="pc-head">${W.renderAvatar(p.avatar, 112, { live: true, label: 'Avatar ' + p.display_name })}
          <div><h1 class="hero-name">${esc(p.display_name)}</h1><p class="hero-user">@${esc(p.username)}</p></div></div>
        <div class="stats">
          <div class="stat"><b>⭐ ${fmt(w && w.balance)}</b><span>Saldo</span></div>
          <div class="stat"><b>${fmt(w && w.earned)}</b><span>Didapat</span></div>
          <div class="stat"><b>${fmt(w && w.spent)}</b><span>Dipakai</span></div>
          <div class="stat"><b>${ownedCount == null ? '…' : ownedCount}/${paidCount}</b><span>Item</span></div>
        </div>
        <form data-form="name" class="name-form" novalidate>
          <div class="field${P.err ? ' has-err' : ''}"><label for="pf-name">Nama tampilan</label>
            <div class="input-row"><input id="pf-name" name="display" value="${esc(name)}" maxlength="28" data-key="pf-name" autocomplete="nickname" ${P.err ? 'aria-invalid="true" aria-describedby="pf-name-e"' : ''}>
            <button class="btn primary" type="submit" data-key="pf-save" ${P.busy ? 'disabled' : ''}>${P.busy === 'name' ? spinner : 'Simpan'}</button></div>
            ${P.err ? `<p class="f-err" id="pf-name-e">${esc(P.err)}</p>` : P.ok ? `<p class="f-ok">${esc(P.ok)}</p>` : '<p class="f-hint">2–28 karakter. Nama ini juga dipakai di dalam game.</p>'}
          </div>
        </form>
        <button class="btn danger wide" data-act="logout" data-key="logout" ${P.busy ? 'disabled' : ''}>${P.busy === 'logout' ? spinner + ' Menyinkronkan…' : '🚪 Logout'}</button>
      </div>
      <div class="card help">
        <h2 class="title-sm">⭐ Cara dapat bintang</h2>
        <ul>
          <li>Tiap level di tiap game memberi sampai <b>3 bintang</b>.</li>
          <li>Yang dihitung adalah <b>hasil terbaikmu</b>. Ulangi level untuk menaikkan bintangmu.</li>
          <li>Me-reset atau mengulang game <b>tidak pernah</b> mengurangi bintang yang sudah kamu dapat.</li>
          <li>Total ada <b>${MAX_TOTAL} ⭐</b> di 10 game. Pakai bintang untuk membeli item di Shop.</li>
        </ul>
        <h2 class="title-sm">💻 Pakai komputer sekolah / bersama?</h2>
        <p>Selalu <b>Logout</b> setelah selesai, supaya progres dan avatarmu tidak dipakai orang lain. Progres tersimpan di cloud, jadi bisa lanjut di perangkat lain.</p>
        <h2 class="title-sm">🔑 Lupa password?</h2>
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
    A.busy = true; A.err = ''; render();
    try {
      const r = await Cloud.client.rpc('admin_players');
      if (r.error) throw r.error;
      A.list = r.data || []; A.loadedAt = Date.now();
    } catch (e) { A.err = admErr(e); }
    A.busy = false;
    if (S.route.name !== 'admin') return;
    render();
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
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const starCls = (v, max) => (v >= max ? 'full' : v > 0 ? 'part' : 'none');
  const ADM_SORTS = [
    { id: 'stars', label: '⭐ Terbanyak', fn: (a, b) => b.earned - a.earned || a.display_name.localeCompare(b.display_name) },
    { id: 'name', label: '🔤 Nama', fn: (a, b) => a.display_name.localeCompare(b.display_name, 'id') },
    { id: 'recent', label: '🕒 Terakhir main', fn: (a, b) => (Date.parse(b.last_played || 0) || 0) - (Date.parse(a.last_played || 0) || 0) },
    { id: 'new', label: '🆕 Terbaru daftar', fn: (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) },
  ];

  function viewAdmin() {
    const A = S.adm;
    if (S.route.arg) return viewAdminDetail();
    const all = A.list || [];
    const students = all.filter((p) => !p.is_admin);
    const weekAgo = Date.now() - 7 * 86400000;
    const active = students.filter((p) => p.last_played && Date.parse(p.last_played) > weekAgo).length;
    const avg = students.length ? Math.round(students.reduce((t, p) => t + p.earned, 0) / students.length) : 0;
    const items = students.reduce((t, p) => t + p.items, 0);

    const q = A.q.trim().toLowerCase();
    const sort = ADM_SORTS.find((s) => s.id === A.sort) || ADM_SORTS[0];
    const shown = students.filter((p) => !q || p.username.includes(q) || p.display_name.toLowerCase().includes(q)).sort(sort.fn);

    const head = `<div class="adm-head">
        <div><h1 class="title-lg">🛡️ Admin</h1><p class="muted small">Rekap semua siswa English Arcade${A.loadedAt ? ' · diperbarui ' + ago(new Date(A.loadedAt).toISOString()) : ''}</p></div>
        <div class="adm-tools">
          <button class="btn ghost" data-act="adm-refresh" data-key="adm-refresh" ${A.busy ? 'disabled' : ''}>${A.busy ? spinner : '🔄'} Muat ulang</button>
          <button class="btn primary" data-act="adm-csv" data-key="adm-csv" ${students.length ? '' : 'disabled'}>⬇️ Unduh CSV</button>
        </div></div>`;
    if (!A.list) {
      return `<section class="admin">${head}<div class="card adm-empty">${A.err ? `<p class="form-err" role="alert">⚠️ ${esc(A.err)}</p>` : `<p class="muted">${spinner} Memuat data siswa…</p>`}</div></section>`;
    }

    const stats = `<div class="adm-stats">
        <div class="card adm-stat"><b>${students.length}</b><span>Siswa terdaftar</span></div>
        <div class="card adm-stat"><b>${active}</b><span>Main 7 hari terakhir</span></div>
        <div class="card adm-stat"><b>⭐ ${avg}</b><span>Rata-rata bintang / ${MAX_TOTAL}</span></div>
        <div class="card adm-stat"><b>${items}</b><span>Item dibeli di Shop</span></div>
      </div>`;

    const gameRows = GAMES.map((g) => {
      const played = students.filter((p) => p.games && p.games[g.slug]).length;
      const full = students.filter((p) => pBest(p, g) >= g.maxStars).length;
      const mean = played ? students.filter((p) => p.games && p.games[g.slug]).reduce((t, p) => t + pBest(p, g), 0) / played : 0;
      return `<tr><th scope="row"><span aria-hidden="true">${g.icon}</span> ${esc(g.title)}<small>${esc(g.level || "")} · ${esc(g.tag)}</small></th>
        <td>${played}<small>/${students.length}</small></td>
        <td><div class="adm-meter"><div class="bar" style="--c:${g.color}"><i style="width:${pct(mean, g.maxStars)}%"></i></div><span>${mean.toFixed(1)}/${g.maxStars}</span></div></td>
        <td>${full}</td></tr>`;
    }).join('');
    const games = `<div class="card adm-card">
        <h2 class="title-sm">🎮 Per game</h2>
        <div class="adm-scroll"><table class="adm-table adm-games">
          <thead><tr><th scope="col">Game</th><th scope="col">Pernah main</th><th scope="col">Rata-rata ⭐ (yang main)</th><th scope="col">Bintang penuh</th></tr></thead>
          <tbody>${gameRows}</tbody></table></div></div>`;

    const rows = shown.map((p, i) => `<tr data-act="adm-row" data-user="${esc(p.username)}">
        <td class="num">${i + 1}</td>
        <td class="who"><span class="adm-av">${W.renderAvatar(p.avatar, 36, { decorative: true })}</span>
          <a href="#/admin/${encodeURIComponent(p.username)}"><b>${esc(p.display_name)}</b><small>@${esc(p.username)}</small></a></td>
        <td class="tot"><b>⭐ ${p.earned}</b><div class="bar"><i style="width:${pct(p.earned, MAX_TOTAL)}%"></i></div></td>
        <td>${p.earned - p.spent}</td>
        <td>${p.items}</td>
        <td class="when" title="${esc(dateTimeStr(p.last_played))}">${esc(ago(p.last_played))}</td>
        ${GAMES.map((g) => { const v = pBest(p, g); return `<td class="gc ${starCls(v, g.maxStars)}" title="${esc(g.title)}: ${v}/${g.maxStars}">${v}</td>`; }).join('')}
      </tr>`).join('');
    const table = `<div class="card adm-card">
        <div class="adm-listhead"><h2 class="title-sm">👩‍🎓 Siswa</h2>
          <form data-form="adm-search" class="adm-search" role="search"><label class="sr-only" for="adm-q">Cari siswa</label>
            <input id="adm-q" name="q" type="search" placeholder="🔍 Cari nama / username" value="${esc(A.q)}" data-key="adm-q" autocomplete="off"></form></div>
        <div class="tabs adm-sorts" role="group" aria-label="Urutkan">${ADM_SORTS.map((s) => `<button type="button" class="tab${s.id === sort.id ? ' on' : ''}" data-act="adm-sort" data-sort="${s.id}" data-key="adm-sort-${s.id}" aria-pressed="${s.id === sort.id}">${s.label}</button>`).join('')}</div>
        ${A.err ? `<p class="form-err" role="alert">⚠️ ${esc(A.err)}</p>` : ''}
        ${shown.length ? `<div class="adm-scroll" data-scroll="adm-list"><table class="adm-table adm-students">
          <thead><tr><th scope="col">#</th><th scope="col">Siswa</th><th scope="col">Bintang /${MAX_TOTAL}</th><th scope="col">Saldo</th><th scope="col">Item</th><th scope="col">Terakhir main</th>
          ${GAMES.map((g) => `<th scope="col" class="gh" title="${esc(g.title)} (maks ${g.maxStars})"><span aria-hidden="true">${g.icon}</span><span class="sr-only">${esc(g.title)}</span></th>`).join('')}</tr></thead>
          <tbody>${rows}</tbody></table></div>
          <p class="muted small adm-legend">Angka di kolom game = bintang terbaik siswa di game itu. <span class="gc full">penuh</span> <span class="gc part">sebagian</span> <span class="gc none">belum</span></p>`
          : `<p class="muted adm-none">${students.length ? 'Tidak ada siswa yang cocok dengan pencarian.' : 'Belum ada siswa yang mendaftar.'}</p>`}
      </div>`;
    return `<section class="admin">${head}${stats}${table}${games}</section>`;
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
    const back = '<a class="btn ghost tiny adm-back" href="#/admin">← Semua siswa</a>';
    if (!A.list) return `<section class="admin">${back}<div class="card adm-empty"><p class="muted">${A.err ? '⚠️ ' + esc(A.err) : spinner + ' Memuat…'}</p></div></section>`;
    if (!p) return `<section class="admin">${back}<div class="card adm-empty"><p>Akun <b>@${esc(S.route.arg)}</b> tidak ditemukan.</p></div></section>`;
    const me = S.profile && p.id === S.profile.id;
    const d = A.detailId === p.id ? A.detail : null;
    const saves = d ? d.saves : [];
    const gameCards = GAMES.map((g) => {
      const sv = saves.find((x) => x.game === g.slug);
      const v = pBest(p, g);
      return `<div class="adm-game" style="--c:${g.color}">
        <div class="ag-top"><span class="ag-ic" aria-hidden="true">${g.icon}</span><div><b>${esc(g.title)}</b><small>${sv ? 'terakhir ' + esc(ago(sv.at)) : 'belum dimainkan'}</small></div>
          <span class="ag-stars ${starCls(v, g.maxStars)}">⭐ ${v}/${g.maxStars}</span></div>
        <div class="bar"><i style="width:${pct(v, g.maxStars)}%"></i></div>
        ${d ? (sv ? levelChips(sv.levels, g) : '') : ''}
      </div>`;
    }).join('');
    const buys = d ? (d.purchases.length
      ? `<ul class="adm-buys">${d.purchases.map((b) => { const it = ITEMS[b.item]; return `<li><span>${it ? thumb(W.normalizeAvatar(p.avatar), it, 34) : ''}</span><b>${esc(it ? it.name : b.item)}</b><small>⭐ ${b.price} · ${esc(dateStr(b.at))}</small></li>`; }).join('')}</ul>`
      : '<p class="muted small">Belum membeli item.</p>') : '';
    return `<section class="admin">
      ${back}
      <div class="adm-detail">
        <div class="card adm-person">
          ${W.renderAvatar(p.avatar, 120, { label: 'Avatar ' + p.display_name })}
          <h1 class="hero-name">${esc(p.display_name)}${p.is_admin ? ' <span class="adm-badge">Admin</span>' : ''}</h1>
          <p class="hero-user">@${esc(p.username)}</p>
          <div class="stats">
            <div class="stat"><b>⭐ ${p.earned}</b><span>Didapat</span></div>
            <div class="stat"><b>${p.spent}</b><span>Dipakai</span></div>
            <div class="stat"><b>${p.earned - p.spent}</b><span>Saldo</span></div>
            <div class="stat"><b>${p.items}</b><span>Item</span></div>
          </div>
          <dl class="adm-facts">
            <dt>Daftar</dt><dd>${esc(dateStr(p.created_at))}</dd>
            <dt>Login terakhir</dt><dd>${esc(ago(p.last_sign_in))}</dd>
            <dt>Main terakhir</dt><dd>${esc(ago(p.last_played))}</dd>
            <dt>Progress total</dt><dd>${pct(p.earned, MAX_TOTAL)}% (${p.earned}/${MAX_TOTAL})</dd>
          </dl>
          ${!p.is_admin || me ? `<div class="adm-actions">
            <button class="btn ghost wide" data-act="adm-pw" data-key="adm-pw" ${A.act ? 'disabled' : ''}>${A.act === 'pw' ? spinner : '🔑'} Reset password</button>
            ${p.is_admin ? '' : `<button class="btn danger wide" data-act="adm-del" data-key="adm-del" ${A.act ? 'disabled' : ''}>${A.act === 'del' ? spinner : '🗑️'} Hapus akun</button>`}
          </div>` : ''}
        </div>
        <div class="adm-side">
          <div class="card adm-card"><h2 class="title-sm">🎮 Progress per game</h2>
            ${A.detailErr ? `<p class="form-err" role="alert">⚠️ ${esc(A.detailErr)}</p>` : ''}
            ${!d && A.detailBusy ? `<p class="muted small">${spinner} Memuat detail level…</p>` : ''}
            <div class="adm-games-grid">${gameCards}</div></div>
          <div class="card adm-card"><h2 class="title-sm">🛍️ Item yang dibeli</h2>${d ? buys : `<p class="muted small">${spinner} Memuat…</p>`}</div>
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
      icon: '🔑', title: 'Reset password @' + esc(p.username),
      body: `<p>Password baru untuk <b>${esc(p.display_name)}</b>. Boleh diganti, minimal 6 karakter.</p>
        <div class="field"><label for="adm-pw-in">Password baru</label><input id="adm-pw-in" class="adm-input" data-adm-input value="${esc(admInput)}" autocomplete="off" spellcheck="false"></div>
        <p class="muted small">Catat dan berikan ke siswa. Siswa bisa langsung login dengan password ini.</p>`,
      actions: [{ label: 'Batal', value: 'no', cls: 'ghost' }, { label: '🔑 Simpan password', value: 'yes', cls: 'primary' }],
    });
    if (v !== 'yes') return;
    const pw = admInput.trim();
    if (pw.length < 6) { Sound.error(); toast('Password minimal 6 karakter.', 'err'); return; }
    A.act = 'pw'; render();
    try {
      const r = await Cloud.client.rpc('admin_set_password', { p_id: p.id, p_password: pw });
      if (r.error) throw r.error;
      Sound.coin();
      openModal({ icon: '✅', title: 'Password diganti', body: `<p>Password baru <b>@${esc(p.username)}</b>:</p><p class="adm-newpw">${esc(pw)}</p><p class="muted small">Berikan ke siswa, lalu tutup jendela ini.</p>` });
    } catch (e) { Sound.error(); toast(admErr(e), 'err'); }
    A.act = ''; render();
  }
  async function adminDelete() {
    const p = adminSelected(), A = S.adm;
    if (!p || p.is_admin || A.act) return;
    admInput = '';
    const v = await openModal({
      icon: '🗑️', title: 'Hapus akun @' + esc(p.username) + '?',
      body: `<p>Akun <b>${esc(p.display_name)}</b> beserta <b>semua progres game, bintang, dan item</b>-nya akan dihapus permanen. Ini tidak bisa dibatalkan.</p>
        <div class="field"><label for="adm-del-in">Ketik <b>${esc(p.username)}</b> untuk konfirmasi</label><input id="adm-del-in" class="adm-input" data-adm-input autocomplete="off" spellcheck="false"></div>`,
      actions: [{ label: 'Batal', value: 'no', cls: 'ghost' }, { label: '🗑️ Hapus permanen', value: 'yes', cls: 'danger' }],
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
  let miniKey = '';
  function render() {
    const view = $('#view');
    if (!view) return;
    // remember focus + scroll positions so re-rendering feels seamless
    const ae = doc.activeElement;
    const fKey = ae && ae.dataset ? ae.dataset.key : null;
    const sel = ae && typeof ae.selectionStart === 'number' ? [ae.selectionStart, ae.selectionEnd] : null;
    const scrolls = {};
    view.querySelectorAll('[data-scroll]').forEach((el) => { scrolls[el.dataset.scroll] = el.scrollTop; });

    let html;
    if (S.phase === 'boot') html = viewBoot();
    else if (S.phase === 'fatal') html = viewFatal();
    else if (S.phase === 'auth') html = viewAuth();
    else html = ({ home: viewHome, wardrobe: viewWardrobe, shop: viewShop, profile: viewProfile, admin: viewAdmin }[S.route.name] || viewHome)();
    view.innerHTML = html;
    doc.body.dataset.phase = S.phase;
    doc.body.dataset.route = S.phase === 'app' ? S.route.name : S.phase;

    view.querySelectorAll('[data-scroll]').forEach((el) => { if (scrolls[el.dataset.scroll]) el.scrollTop = scrolls[el.dataset.scroll]; });
    if (fKey) {
      const el = view.querySelector('[data-key="' + fKey + '"]');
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
    if (chip) chip.innerHTML = '⭐ <b>' + fmt(balance()) + '</b>';
    const mute = $('#mute-btn');
    if (mute) { mute.textContent = S.muted ? '🔇' : '🔊'; mute.setAttribute('aria-pressed', String(S.muted)); mute.setAttribute('aria-label', S.muted ? 'Nyalakan suara' : 'Matikan suara'); }
    const mini = $('#mini-av');
    const key = JSON.stringify(S.profile && S.profile.avatar);
    if (mini && key !== miniKey) { miniKey = key; mini.innerHTML = W.renderAvatar(S.profile && S.profile.avatar, 40, { decorative: true }); }
  }

  /* ================= modal + toast + celebration ================= */
  let modalN = 0;
  function openModal(o) {
    return new Promise((resolve) => {
      const root = $('#modal-root');
      const prev = doc.activeElement;
      const id = 'mt-' + (++modalN);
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
        if (!root.children.length) doc.body.classList.remove('modal-open');
        if (prev && prev.isConnected && prev.focus) prev.focus({ preventScroll: true });
        resolve(v);
      }
      function onKey(e) {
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
        if (b.dataset.mval === '__dismiss') { if (o.dismissable !== false) close(null); return; }
        Sound.click();
        close(b.dataset.mval);
      });
      doc.addEventListener('keydown', onKey, true);
      root.appendChild(wrap);
      doc.body.classList.add('modal-open');
      const btns = wrap.querySelectorAll('.modal-actions button');
      const primary = wrap.querySelector('.modal-actions .primary, .modal-actions .buy') || btns[btns.length - 1];
      if (primary) primary.focus();
    });
  }
  function toast(msg, kind) {
    const root = $('#toast-root');
    if (!root) return;
    const t = doc.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    root.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 2800);
  }
  function celebrate(it) {
    const reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = doc.createElement('div');
    box.className = 'celebrate';
    box.setAttribute('aria-hidden', 'true');
    const cols = ['#ffd23f', '#ff4f8b', '#4fd1ff', '#3be8a5', '#9b6bff', '#ff9f43'];
    let parts = '';
    const n = reduce ? 0 : 46;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 260;
      parts += `<i class="cp${i % 5 === 0 ? ' st' : ''}" style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;--d:${(Math.random() * 0.15).toFixed(2)}s;--c:${cols[i % cols.length]}">${i % 5 === 0 ? '⭐' : ''}</i>`;
    }
    box.innerHTML = `${parts}<div class="cele-card"><div class="cele-art">${thumb(equipped(), it, 120)}</div><b>UNLOCKED!</b><span>${esc(it.name)}</span></div>`;
    doc.body.appendChild(box);
    setTimeout(() => box.remove(), 2300);
  }

  /* ================= actions ================= */
  function launch(slug) {
    const g = gameBySlug(slug);
    if (!g) return;
    try { Cloud.prepareLaunch(slug); } catch (e) { /* the game still works without the name */ }
    Sound.play();
    const btn = doc.querySelector('[data-slug="' + slug + '"]');
    if (btn) btn.classList.add('launching');
    setTimeout(() => { location.href = g.path; }, 180);
  }

  async function saveWardrobe() {
    const w = S.wr;
    if (!w.draft) return false;
    w.busy = true; w.err = ''; render();
    try {
      S.profile = await Cloud.updateProfile({ avatar: w.draft });
      w.base = clone(w.draft);
      Sound.coin(); toast('Look baru tersimpan! ✨', 'ok');
      return true;
    } catch (e) {
      w.err = e.message || 'Gagal menyimpan.'; Sound.error();
      return false;
    } finally { w.busy = false; render(); }
  }

  async function buyItem(id, skipConfirm) {
    const it = ITEMS[id], sh = S.shop;
    if (!it || isOwned(it) || sh.busy) return;
    const bal = balance();
    if (!skipConfirm) {
      const after = Object.assign({}, equipped(), { [it.slot]: it.id });
      const ok = await openModal({
        title: 'Beli item ini?',
        body: `<div class="buy-preview">${W.renderAvatar(after, 132, { decorative: true })}</div>
          <p class="buy-name"><b>${esc(it.name)}</b> ${rarityTag(it)}</p>
          <p>Harga <b>⭐ ${it.price}</b> · saldo setelah beli: <b>⭐ ${bal - it.price}</b></p>
          <p class="muted small">Bintang yang sudah dipakai tidak bisa dikembalikan, tapi itemnya jadi milikmu selamanya.</p>`,
        actions: [{ label: 'Batal', value: 'no', cls: 'ghost' }, { label: `Beli · ⭐ ${it.price}`, value: 'yes', cls: 'buy' }],
      });
      if (ok !== 'yes') return;
    }
    sh.busy = true; sh.err = ''; render();
    try {
      const wallet = await Cloud.buy(id);
      if (wallet && typeof wallet === 'object') S.wallet = wallet;
      if (!S.owned) S.owned = new Set();
      S.owned.add(id);
      sh.busy = false; render();
      Sound.buy(); celebrate(it);
      refreshWallet();
      setTimeout(async () => {
        const v = await openModal({
          icon: '🎉', title: esc(it.name) + ' jadi milikmu!',
          body: '<p>Mau langsung dipakai?</p>',
          actions: [{ label: 'Nanti', value: 'later', cls: 'ghost' }, { label: '✨ Pakai sekarang', value: 'wear', cls: 'primary' }],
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
      S.wr.draft = null;
      Sound.coin(); toast('Sekarang kamu pakai ' + it.name + ' ✨', 'ok');
    } catch (e) { sh.err = e.message || 'Gagal memakai item.'; Sound.error(); }
    sh.busy = false; render();
  }

  async function doLogout() {
    const ok = await openModal({
      icon: '🚪', title: 'Logout?',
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
        icon: '⚠️', title: 'Progres belum tersimpan',
        body: `<p>Progres <b>${esc(gameTitles(failed))}</b> belum terkirim ke cloud (mungkin offline).</p>
          <p>Kalau logout sekarang, progres itu <b>hilang</b> dari perangkat ini.</p>`,
        actions: [{ label: 'Batal', value: 'cancel', cls: 'ghost' }, { label: 'Tetap logout', value: 'force', cls: 'danger' }, { label: '🔄 Coba lagi', value: 'retry', cls: 'primary' }],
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
      openModal({ icon: '⚠️', title: 'Perhatian', body: `<p>Progres <b>${esc(gameTitles(unsynced))}</b> tidak sempat tersimpan ke cloud sebelum logout.</p>` });
    } else toast('Sampai jumpa! 👋', 'ok');
  }
  function resetSession() {
    S.profile = null; S.wallet = null; S.owned = null; S.sync = null; S.syncState = 'idle'; S.syncError = '';
    S.wr = { slot: 'hair', base: null, draft: null, sel: null, busy: false, err: '' };
    S.shop = { slot: 'top', sel: null, busy: false, err: '' };
    S.prof = { busy: '', err: '', ok: '', name: null };
    S.isAdmin = false;
    S.adm = { list: null, busy: false, err: '', q: '', sort: 'stars', loadedAt: 0, detail: null, detailId: null, detailBusy: false, detailErr: '', act: '' };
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
    async 'logout-now'() { try { await Cloud.signOut(); } catch (e) { /* ignore */ } resetSession(); toAuth(); },
    'auth-tab'(el) { S.auth.tab = el.dataset.tab; S.auth.error = ''; S.auth.fieldErr = {}; Sound.tab(); render(); },
    'pw-toggle'() { S.auth.showPw = !S.auth.showPw; render(); },
    'play'(el) { launch(el.dataset.slug); },
    'sync'() { Sound.click(); refreshAll(); },
    'wr-slot'(el) { S.wr.slot = el.dataset.slot; S.wr.sel = null; Sound.tab(); render(); },
    'wr-pick'(el) {
      const it = ITEMS[el.dataset.id], w = S.wr;
      if (!it) return;
      w.sel = it.id;
      if (!isOwned(it)) { Sound.error(); render(); return; }
      w.draft[it.slot] = it.id;
      if ((it.slot === 'hair' || it.slot === 'hairColor') && w.draft.hijab !== 'hijab-none') { w.draft.hijab = 'hijab-none'; toast('Hijab dilepas supaya rambut terlihat', ''); }
      w.err = ''; Sound.pick(); render();
    },
    'wr-reset'() { S.wr.draft = clone(S.wr.base); S.wr.err = ''; Sound.click(); render(); },
    'wr-save'() { saveWardrobe(); },
    'wr-random'() { randomLook(); Sound.pick(); render(); },
    'sh-slot'(el) { S.shop.slot = el.dataset.slot; S.shop.sel = null; S.shop.err = ''; Sound.tab(); setHash('shop'); render(); },
    'sh-pick'(el) { S.shop.sel = el.dataset.id; S.shop.err = ''; Sound.pick(); setHash('shop', el.dataset.id); render(); },
    'sh-buy'() { if (S.shop.sel) buyItem(S.shop.sel, false); },
    'sh-wear'() { if (S.shop.sel) wearItem(S.shop.sel); },
    'logout'() { doLogout(); },
    'adm-refresh'() { Sound.click(); adminLoad(true); },
    'adm-sort'(el) { S.adm.sort = el.dataset.sort; Sound.tab(); render(); },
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
      try { S.profile = await Cloud.updateProfile({ display_name: d }); P.name = null; P.ok = 'Nama tersimpan ✓'; Sound.coin(); }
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
    if (form === 'adm-search') { S.adm.q = el.value; render(); return; }
    if (el.name === 'username') {
      const clean = el.value.toLowerCase().replace(/\s+/g, '');
      if (clean !== el.value) { const p = el.selectionStart; el.value = clean; try { el.setSelectionRange(p, p); } catch (x) { /* ignore */ } }
    }
    if (S.auth.f[form]) S.auth.f[form][el.name] = el.value;
    if (S.auth.fieldErr[el.name]) { delete S.auth.fieldErr[el.name]; }
  });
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
  W.addEventListener('hashchange', onHashChange);
  W.addEventListener('beforeunload', (e) => { if (S.phase === 'app' && wrDirty()) { e.preventDefault(); e.returnValue = ''; } });
  W.addEventListener('online', () => { if (S.phase === 'app' && S.syncState === 'error') refreshAll(); });
  doc.addEventListener('visibilitychange', () => {
    // back from a game tab → refresh stars
    if (doc.visibilityState === 'visible' && S.phase === 'app' && Date.now() - S.syncedAt > 20000) refreshAll();
  });
  W.addEventListener('pageshow', (e) => { if (e.persisted && S.phase === 'app') refreshAll(); });
  const muteBtn = $('#mute-btn');
  if (muteBtn) muteBtn.addEventListener('click', () => { S.muted = !S.muted; lsSet(MUTE_KEY, S.muted ? '1' : '0'); renderChrome(); Sound.click(); });
  setInterval(() => { if (S.phase === 'app' && S.route.name === 'home' && S.syncState === 'ok' && !doc.querySelector('#view :focus')) render(); }, 60000);

  // Small handle for debugging / node smoke tests.
  W.ArcadeHub = { state: S, render, boot, saveWardrobe, buyItem, wearItem, refreshAll, thumb, views: { viewAuth, viewHome, viewWardrobe, viewShop, viewProfile, viewAdmin, viewBoot, viewFatal } };

  boot();
})();
