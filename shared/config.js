/* English Arcade · Supabase connection (publishable key: safe to ship in the browser). */
window.HUB_CONFIG = {
  url: 'https://ebydqqyqysiysahlolcc.supabase.co',
  key: 'sb_publishable_0wp3m_kFAtxYdl7Qdqr8RQ_JTN1DX6b',
  // Students log in with a username; Supabase needs an e-mail, so we build one from it.
  // "Confirm email" must be switched OFF in Supabase (Authentication → Sign In / Providers → Email).
  emailDomain: 'players.englisharcade.app',
  supabaseJs: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js',
};
