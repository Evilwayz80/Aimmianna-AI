/* Per-person music accounts (2.4.32) — pure helpers + localStorage.
   Tony, Summer and Autumn each sign in with their OWN Spotify /
   YouTube account on their own phone. The sign-in tokens live here,
   keyed by person — never in the shared state, so one person's login
   can never show up for another person.
   What lives here per person: spotifyAuth + youtubeAuth (the OAuth
   tokens — the actual logins), favs (their recent & saved music),
   lastMedia (what they played last), and gmailAuth (2.4.51: the Gmail
   OAuth tokens — same per-person rule, so Summer and Autumn each
   connect their own Gmail and nobody's mail ever shows up for
   anyone else).
   What does NOT live here: the Spotify / YouTube Client IDs and the
   YouTube API key. Those are the APP's identity, not a login — one
   per device, in state, shared by everyone on that phone. Tony
   pastes them once per phone; after that each person just signs in
   with their own account.
   No passwords are ever stored anywhere — sign-in is each service's
   normal OAuth flow, and only the tokens that flow returns are kept.
   Migration: 2.4.31 kept one shared spotifyAuth / youtubeAuth /
   mediaFavs / lastMedia in state (Tony's, on his phone). First run
   moves those into Tony's slot here and clears the state fields, so
   nothing is lost and nothing is left in two places. */

export const MEDIA_ACCOUNTS_KEY = "aimmianna_media_accounts_v1";

function ls() {
  try { return typeof localStorage !== "undefined" ? localStorage : null; }
  catch (e) { return null; }
}

export function mediaAccountsGet() {
  const store = ls();
  if (!store) return {};
  try {
    const v = JSON.parse(store.getItem(MEDIA_ACCOUNTS_KEY) || "{}");
    return v && typeof v === "object" ? v : {};
  } catch (e) { return {}; }
}

export function mediaAccountsSet(all) {
  const store = ls();
  if (!store) return;
  try { store.setItem(MEDIA_ACCOUNTS_KEY, JSON.stringify(all || {})); } catch (e) {}
}

export function mediaAccountFor(key) {
  if (!key) return {};
  const a = mediaAccountsGet()[key];
  return a && typeof a === "object" ? a : {};
}

export function mediaAccountSave(key, patch) {
  if (!key) return;
  const all = mediaAccountsGet();
  all[key] = Object.assign({}, all[key] || {}, patch || {});
  mediaAccountsSet(all);
}

export function mediaAccountClear(key) {
  if (!key) return;
  const all = mediaAccountsGet();
  delete all[key];
  mediaAccountsSet(all);
}

/* Move the old shared fields out of state into Tony's slot. Returns
   true if it moved anything (the app then saves state, so the old
   copies don't linger). Never overwrites an account that is already
   there — the per-person store always wins over the legacy fields. */
export function migrateMediaAccounts(state) {
  if (!state || typeof state !== "object") return false;
  const tony = mediaAccountFor("tony");
  let moved = false;
  const patch = {};
  if (state.spotifyAuth && !tony.spotifyAuth) { patch.spotifyAuth = state.spotifyAuth; moved = true; }
  if (state.youtubeAuth && !tony.youtubeAuth) { patch.youtubeAuth = state.youtubeAuth; moved = true; }
  if (Array.isArray(state.mediaFavs) && state.mediaFavs.length && !(tony.favs || []).length) { patch.favs = state.mediaFavs; moved = true; }
  if (state.lastMedia && !tony.lastMedia) { patch.lastMedia = state.lastMedia; moved = true; }
  if (moved) {
    mediaAccountSave("tony", patch);
    state.spotifyAuth = null;
    state.youtubeAuth = null;
    state.mediaFavs = [];
    state.lastMedia = null;
  }
  return moved;
}
