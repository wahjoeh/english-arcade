/* English Arcade · game registry (shared by the Home hub and the cloud-save script inside each game). */
window.HUB_GAMES = [
  { slug: 'night-warden', level: 'SMP', title: 'Night Warden', src: 'Prison Break', key: 'night-warden-progress', levels: 10, nameField: null,
    icon: '🔦', color: '#f4b400', tag: 'Manhunt · Grammar & vocabulary', desc: 'Seorang napi kabur saat badai. Baca petunjuk bahasa Inggris dan temukan dia sebelum pagi.' },
  { slug: 'night-detective', level: 'SMA', title: 'Night Detective', src: 'Night Detective', key: 'night-detective-v1', levels: 9, nameField: 'name',
    icon: '🕵️', color: '#7c5cff', tag: 'Mystery · Grammar & texts', desc: 'Pecahkan kasus pencurian di museum lewat kesaksian, bukti, dan teks.' },
  { slug: 'breaking-news', level: 'SMA', title: 'Breaking News', src: 'Breaking News', key: 'breaking-news-v1', levels: 6, nameField: 'name',
    icon: '📰', color: '#e63946', tag: 'Newsroom · News item text', desc: 'Liput berita, wawancara narasumber, dan tulis news item text.' },
  { slug: 'career-quest', level: 'SMA', title: 'Career Quest', src: 'Career Quest', key: 'career-quest-v1', levels: 6, nameField: 'name',
    icon: '💼', color: '#2a9d8f', tag: 'Job hunt · Application letter', desc: 'Lamar kerja: iklan lowongan, CV, surat lamaran, telepon, dan wawancara.' },
  { slug: 'debate-arena', level: 'SMA', title: 'Debate Arena', src: 'Debate Arena', key: 'debate-arena-v1', levels: 6, nameField: 'name',
    icon: '🎤', color: '#2a7de1', tag: 'Debate · Analytical exposition', desc: 'Pilih PRO atau CONTRA, kumpulkan bukti, kalahkan lawan di depan juri.' },
  { slug: 'recipe-rush', level: 'SMA', title: 'Recipe Rush', src: 'Recipe Rush', key: 'recipe-rush-v1', levels: 10, nameField: 'name',
    icon: '🍳', color: '#ff6b4a', tag: 'Cooking chaos · Procedure text', desc: 'Jalankan channel masak: urutkan langkah, kata kerja perintah, dan buat tutorial viral.' },
  { slug: 'throwback', level: 'SMA', title: 'Throwback', src: 'Throwback', key: 'throwback-recount-v1', levels: 9, nameField: 'name', handleField: 'handle',
    icon: '📸', color: '#e040a0', tag: 'Rhythm & feed · Recount text', desc: 'Pulihkan galeri yang glitch, main Past Tense Beat, dan posting recount.' },
  { slug: 'squad-chat', level: 'SMA', title: 'Squad Chat', src: 'Squad Chat', key: 'squad-chat-v1', levels: 10, nameField: 'name',
    icon: '💬', color: '#8b5cf6', tag: 'Chat life-sim · Suggestion & offering', desc: 'Jadi murid baru, beri saran dan tawarkan bantuan di grup chat.' },
  { slug: 'if-deck', level: 'SMA', title: 'If Deck', src: 'If Deck', key: 'if-deck-v1', levels: 7, nameField: 'name',
    icon: '🃏', color: '#ff3d6e', tag: 'Card roguelike · Conditionals', desc: 'Pasangkan kartu IF dan RESULT, kumpulkan chips × mult di multiverse.' },
  { slug: 'pigeon-post', level: 'SMA', title: 'Pigeon Post', src: 'Pigeon Post', key: 'pigeon-post-v1', levels: 12, nameField: 'name',
    icon: '🕊️', color: '#f48fb1', tag: 'Cozy village · Personal letters', desc: 'Jadi tukang pos di Lumi Island: periksa, antar, dan balas surat.' },
];
window.HUB_GAMES.forEach((g) => { g.maxStars = g.levels * 3; g.path = 'games/' + g.slug + '/'; });

/* School levels, in the order Home shows them. Move a game by changing its `level` above. */
window.HUB_LEVELS = [
  { id: 'SMP', icon: '🎒', name: 'SMP', sub: 'Kelas VII–IX' },
  { id: 'SMA', icon: '🎓', name: 'SMA', sub: 'Kelas X–XII' },
];

/* Stars in a save: every game stores level → 0..3 (Night Warden uses an array). */
window.hubCountStars = function (data) {
  const s = data && data.stars;
  if (!s || typeof s !== 'object') return 0;
  const vals = Array.isArray(s) ? s : Object.values(s);
  return vals.reduce((t, v) => t + Math.max(0, Math.min(3, parseInt(v, 10) || 0)), 0);
};
