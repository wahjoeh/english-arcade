/* ============================================================
   English Arcade · hub-only progress (kept on this device)
   Nothing here is sent to the server and no game save is changed.
   Per account: chosen school level, today's mission, play streak,
   shop target, and which tour was seen.
   Pure logic (no DOM) so tools/check-hub.js can test it.
   ============================================================ */
(function (root) {
  'use strict';

  const PREFIX = 'arcade-hub-user:';
  const DAILY_GOAL = 3;            // new stars per day
  const KEEP_DAYS = 60;
  const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  // Gentle first games, per school level.
  const STARTERS = {
    SMP: ['night-warden'],
    SMA: ['squad-chat', 'throwback', 'recipe-rush', 'pigeon-post', 'night-detective', 'breaking-news', 'career-quest', 'debate-arena', 'if-deck'],
  };

  const pad = (n) => (n < 10 ? '0' : '') + n;
  function dayKey(t) {
    const d = new Date(t);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function addDays(t, n) {
    const d = new Date(t);
    d.setHours(12, 0, 0, 0);       // noon: safe around daylight-saving changes
    d.setDate(d.getDate() + n);
    return d.getTime();
  }

  function blank() { return { v: 1, grade: null, tour: false, day: null, base: {}, seen: null, days: [], target: null, recent: {}, mission: null }; }
  function clean(raw) {
    const s = blank();
    if (!raw || typeof raw !== 'object') return s;
    if (raw.grade === 'SMP' || raw.grade === 'SMA') s.grade = raw.grade;
    s.tour = !!raw.tour;
    if (typeof raw.day === 'string') s.day = raw.day;
    if (raw.base && typeof raw.base === 'object') s.base = raw.base;
    if (raw.seen && typeof raw.seen === 'object') s.seen = raw.seen;
    if (Array.isArray(raw.days)) s.days = raw.days.filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).slice(-KEEP_DAYS);
    if (typeof raw.target === 'string') s.target = raw.target;
    if (typeof raw.mission === 'string') s.mission = raw.mission;
    if (raw.recent && typeof raw.recent === 'object') s.recent = raw.recent;
    return s;
  }
  function load(uid) {
    try { return clean(JSON.parse(root.localStorage.getItem(PREFIX + uid))); } catch (e) { return blank(); }
  }
  function save(uid, state) {
    try { root.localStorage.setItem(PREFIX + uid, JSON.stringify(state)); } catch (e) { /* private mode / full */ }
  }

  function addDay(state, key) {
    if (!state.days.includes(key)) {
      state.days.push(key);
      state.days.sort();
      if (state.days.length > KEEP_DAYS) state.days.splice(0, state.days.length - KEEP_DAYS);
    }
  }

  /* Call only after a successful cloud sync.
     bests:   { slug: best stars } for every game
     savedAt: { slug: ISO time of the cloud save } (may be missing)
     Returns { gained: stars won since the hub last looked }. */
  function observe(state, bests, savedAt, now) {
    const today = dayKey(now);
    const seen = state.seen;
    const at = savedAt || {};
    if (state.day !== today) {
      const base = {};
      Object.keys(bests).forEach((slug) => {
        const playedToday = at[slug] && dayKey(Date.parse(at[slug])) === today;
        base[slug] = playedToday && seen && seen[slug] != null ? Math.min(seen[slug], bests[slug]) : bests[slug];
      });
      state.day = today;
      state.base = base;
    }
    let gained = 0;
    const next = Object.assign({}, seen);
    Object.keys(bests).forEach((slug) => {
      if (state.base[slug] == null) state.base[slug] = bests[slug];
      if (seen) gained += Math.max(0, bests[slug] - (seen[slug] || 0));
      next[slug] = Math.max(next[slug] || 0, bests[slug]);
    });
    state.seen = next;
    Object.keys(at).forEach((slug) => { if (at[slug] && !isNaN(Date.parse(at[slug]))) addDay(state, dayKey(Date.parse(at[slug]))); });
    if (todayStars(state, bests, now) > 0) addDay(state, today);
    return { gained };
  }
  function todayStars(state, bests, now) {
    if (state.day !== dayKey(now)) return 0;
    return Object.keys(bests).reduce((t, slug) => t + Math.max(0, bests[slug] - (state.base[slug] != null ? state.base[slug] : bests[slug])), 0);
  }
  function markLaunch(state, slug, now) {
    state.recent[slug] = now;
    addDay(state, dayKey(now));
  }

  /* Consecutive days with play, ending today (or yesterday: still alive). */
  function streak(state, now) {
    const set = new Set(state.days);
    const today = set.has(dayKey(now));
    let t = today ? now : addDays(now, -1), count = 0;
    while (set.has(dayKey(t)) && count < KEEP_DAYS) { count++; t = addDays(t, -1); }
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(now, -i);
      week.push({ label: DAY_NAMES[new Date(d).getDay()], on: set.has(dayKey(d)), today: i === 0 });
    }
    return { count, today, week };
  }

  /* What should this student play now? */
  function nextGame(games, bests, state, savedAt, grade) {
    const at = savedAt || {};
    const when = (g) => Math.max((state.recent && state.recent[g.slug]) || 0, at[g.slug] ? Date.parse(at[g.slug]) || 0 : 0);
    const unfinished = games.filter((g) => bests[g.slug] > 0 && bests[g.slug] < g.maxStars)
      .sort((a, b) => when(b) - when(a) || bests[b.slug] - bests[a.slug]);
    if (unfinished.length) return { game: unfinished[0], reason: 'continue' };
    const order = (STARTERS[grade] || []).concat(STARTERS.SMA, STARTERS.SMP);
    for (const slug of order) {
      const g = games.find((x) => x.slug === slug);
      if (g && !bests[g.slug]) return { game: g, reason: games.some((x) => bests[x.slug] > 0) ? 'new' : 'start' };
    }
    const rest = games.find((g) => bests[g.slug] < g.maxStars);
    if (rest) return { game: rest, reason: 'new' };
    const last = games.slice().sort((a, b) => when(b) - when(a))[0];
    return last ? { game: last, reason: 'replay' } : null;
  }

  /* Shop goal: the pinned item while not owned, else the cheapest one still out of reach, else the cheapest unowned. */
  function target(state, catalog, owned, balance) {
    const open = catalog.filter((it) => it.price > 0 && !(owned && owned.has(it.id))).sort((a, b) => a.price - b.price || a.sort - b.sort);
    if (!open.length) return null;
    const pinned = open.find((it) => it.id === state.target);
    if (pinned) return { item: pinned, pinned: true };
    const item = open.find((it) => balance == null || it.price > balance) || open[0];
    return { item, pinned: false };
  }

  root.HUB_PROGRESS = { DAILY_GOAL, STARTERS, dayKey, blank, clean, load, save, observe, todayStars, markLaunch, streak, nextGame, target };
})(typeof window !== 'undefined' ? window : globalThis);
