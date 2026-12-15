/* One-click full backup (2.4.32, completed 2.4.92) — pure functions,
   no DOM, no storage. The app (app.js) wires these to Settings:
   "Back up everything" writes one file, "Bring everything back"
   reads it.

   2.4.92 completeness audit — what the full backup covers now:
   - Her whole world (state): memories (all stores: memories, chat,
     behavior rules, things/find-my-stuff), settings, wardrobe state
     (outfit, hair/makeup picks, wings + halo, accessories, salon
     look + nails, closet looks, Summer/Autumn/Tony wardrobes),
     Style Points + style ranks/earned, weapons + gear levels/sets,
     garden + job state, sign language (emojiLang), notes,
     reminders, journal (growth), tasks, calendar notes, day plan,
     steering, studio projects, RPG save, patches, code drafts,
     books, media favourites — everything in state rides along
     because the whole state object is carried.
   - Builder World + slots, drawings, guest list/codes/mode/requests,
     Tony's secondary-device code, per-person media accounts.
   - NEW in 2.4.92 (these lived OUTSIDE state and were missing):
     Our Files index + file contents (IndexedDB blobs, carried as
     base64 in the single file), wall album photos (IndexedDB
     data URLs; state only held their labels), skate boards/skates/
     gear/rider (localStorage), her self-edit store (proposals,
     snapshots, approved overrides — so rollback survives a restore),
     the Talk to Shadow thread log, and the Fedora bridge address +
     mode (the address is not a secret; the token stays out).
   NEVER included (unchanged, never weakened): his PIN (any format),
   raw API keys, OAuth auth tokens, the live/memory-sync token,
   bridge/Git/itch.io tokens, or this device's tier/name/claim —
   those stay on the device that owns them. A backup restored onto
   another phone must never make that phone the primary, never hand
   it the live room, and never wipe the keys/PIN that phone has.
   Import restores WITHOUT wiping anything not in the file: state
   fields absent from an older backup keep this phone's current
   values, Our Files/album entries merge by id (nothing is deleted),
   and sections absent from the file leave this phone's data alone. */

export const FULL_BACKUP_KIND = "aimmianna-full-backup";
export const FULL_BACKUP_VERSION = 2; // 2.4.92: + ourFiles, albumPhotos, skate, selfedit, shadowThread, fedora

/* State fields that are raw API key / auth material. Never written
   to a file, never read back from one — the phone that restores
   keeps its own keys and Tony re-pastes a key himself if a new
   phone needs one. 2.4.92 adds the OAuth auth blobs (spotifyAuth,
   youtubeAuth), which can hold live tokens. */
export const API_KEY_FIELDS = [
  "geminiKey",
  "perplexityKey",
  "typecastKey",
  "fishKey",
  "elevenKey",
  "youtubeKey",
  "youtubeClientId",
  "spotifyAuth",
  "youtubeAuth",
];

export function stripApiKeysFromState(state) {
  if (!state || typeof state !== "object") return {};
  let copy;
  try { copy = JSON.parse(JSON.stringify(state)); } catch (e) { return {}; }
  for (const f of API_KEY_FIELDS) {
    if (f in copy) copy[f] = f.endsWith("Auth") ? null : "";
  }
  return copy;
}

/* Plain-words coverage list (shown in Maintenance / Settings so Tony
   can see exactly what the one file holds). */
export const BACKUP_COVERAGE = [
  "Her memories, chat, rules and notes about Tony",
  "Settings, reminders, tasks, journal, calendar notes and day plan",
  "Her wardrobe: outfit, hair and makeup picks, wings and halo, accessories, salon look and nails, saved looks",
  "Style Points and ranks, weapons and gear levels",
  "Wall album photos and her photo album labels",
  "Garden, her Studio job, sign language, Studio projects and the RPG save",
  "Our Files — the file list and the files themselves",
  "Drawings, Builder World, guest codes, secondary-device code, music logins (per person)",
  "Skate boards, skates and rider picks",
  "Her self-edit proposals, snapshots and approved code changes (so rollback still works)",
  "The Talk to Shadow thread (messages to and from Muse)",
  "The Fedora laptop address and bridge mode (never the token)",
  "Never in the file: his PIN, API keys, tokens, or this device's main/spare role — those stay on this phone",
];

function cleanOurFiles(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.filter((r) => r && r.id && r.name).map((r) => ({
    id: String(r.id),
    name: String(r.name),
    type: String(r.type || "application/octet-stream"),
    size: Number(r.size) || 0,
    at: Number(r.at) || 0,
    cloud: !!r.cloud,
    thumb: typeof r.thumb === "string" ? r.thumb : null,
    dataBase64: typeof r.dataBase64 === "string" ? r.dataBase64 : "",
  }));
}

function cleanAlbumPhotos(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.filter((r) => r && r.id && typeof r.dataUrl === "string" && r.dataUrl.indexOf("data:") === 0).map((r) => ({
    id: String(r.id),
    dataUrl: r.dataUrl,
    label: String(r.label || "Photo"),
    at: Number(r.at) || 0,
    source: String(r.source || "album"),
  }));
}

function cleanSkate(skate) {
  if (!skate || typeof skate !== "object") return null;
  return {
    boards: Array.isArray(skate.boards) ? JSON.parse(JSON.stringify(skate.boards)) : [],
    skates: Array.isArray(skate.skates) ? JSON.parse(JSON.stringify(skate.skates)) : [],
    gear: skate.gear && typeof skate.gear === "object" ? JSON.parse(JSON.stringify(skate.gear)) : null,
    rider: typeof skate.rider === "string" ? skate.rider : "",
  };
}

function cleanSelfedit(store) {
  if (!store || typeof store !== "object") return null;
  // Proposals/snapshots/overrides only — this store never holds a
  // PIN, key or token by design (selfedit.js never reads them).
  return JSON.parse(JSON.stringify({
    overrides: store.overrides || {},
    promptOverrides: store.promptOverrides || {},
    snapshots: Array.isArray(store.snapshots) ? store.snapshots : [],
    proposals: Array.isArray(store.proposals) ? store.proposals : [],
    log: Array.isArray(store.log) ? store.log : [],
  }));
}

function cleanShadowThread(thread) {
  if (!thread || !Array.isArray(thread.entries)) return null;
  return { entries: JSON.parse(JSON.stringify(thread.entries)) };
}

function cleanFedora(fedora) {
  if (!fedora || typeof fedora !== "object") return null;
  // Address + mode only. The bridge token is a secret and stays out,
  // exactly like every other token.
  return { host: String(fedora.host || ""), mode: fedora.mode === "lan" ? "lan" : "local" };
}

/* Build the envelope. `input` is plain data the app collects (the
   app reads IndexedDB and base64-encodes Our Files blobs before
   calling — nothing here touches storage, so Node can test it). */
export function buildFullBackup(input = {}) {
  const state = stripApiKeysFromState(input.state || {});
  return {
    app: "Aimmianna 3D",
    kind: FULL_BACKUP_KIND,
    backupVersion: FULL_BACKUP_VERSION,
    version: input.version || "",
    webBuild: input.webBuild || 0,
    exportedAt: new Date().toISOString(),
    state,
    builder: input.builder ?? null,
    builderSlots: input.builderSlots ?? null,
    drawings: Array.isArray(input.drawings) ? input.drawings : [],
    guestCodes: Array.isArray(input.guestCodes) ? input.guestCodes : [],
    guestCodeMode: input.guestCodeMode || "same",
    guestResets: Array.isArray(input.guestResets) ? input.guestResets : [],
    secondaryCode: input.secondaryCode ?? null,
    mediaAccounts: input.mediaAccounts ?? null,
    // 2.4.92 completeness sections. null/absent in an older file
    // means "not in this backup" — restore leaves this phone's
    // current data for that section untouched.
    ourFiles: cleanOurFiles(input.ourFiles),
    albumPhotos: cleanAlbumPhotos(input.albumPhotos),
    skate: cleanSkate(input.skate),
    selfedit: cleanSelfedit(input.selfedit),
    shadowThread: cleanShadowThread(input.shadowThread),
    fedora: cleanFedora(input.fedora),
  };
}

/* Merge-by-id restore plan for Our Files / album photos: entries in
   the file are added or updated; entries only on this phone are
   NEVER deleted. Returns the merged list plus counts for the
   plain-words status line. */
export function mergeById(current, incoming) {
  const cur = Array.isArray(current) ? current : [];
  const inc = Array.isArray(incoming) ? incoming : [];
  const byId = new Map();
  cur.forEach((r) => { if (r && r.id) byId.set(String(r.id), r); });
  let added = 0, updated = 0;
  inc.forEach((r) => {
    if (!r || !r.id) return;
    if (byId.has(String(r.id))) updated++; else added++;
    byId.set(String(r.id), r);
  });
  return { merged: Array.from(byId.values()), added, updated, kept: cur.length - updated > 0 ? cur.length - updated : 0 };
}

/* State restore that never wipes what the file does not hold:
   start from this phone's current state, overlay the file's fields,
   then put this phone's own keys back. An older backup missing a
   newer field (garden, job, stylePoints…) keeps this phone's
   current value for it instead of blanking it. */
export function mergeStateForRestore(currentState, fileState) {
  const current = currentState && typeof currentState === "object" ? currentState : {};
  const fromFile = stripApiKeysFromState(fileState || {});
  let merged;
  try { merged = JSON.parse(JSON.stringify(current)); } catch (e) { merged = {}; }
  for (const k of Object.keys(fromFile)) merged[k] = fromFile[k];
  for (const f of API_KEY_FIELDS) {
    if (current && current[f]) merged[f] = current[f];
    else if (!(f in merged)) merged[f] = f.endsWith("Auth") ? null : "";
  }
  return merged;
}

export function applyFullBackup(backup, current = {}) {
  const notes = [];
  if (!backup || typeof backup !== "object") return { ok: false, error: "That file isn't a backup.", restore: null, notes };
  if (backup.kind !== FULL_BACKUP_KIND) return { ok: false, error: "That file isn't a full backup — it looks like an older save.", restore: null, notes };
  if (!backup.state || typeof backup.state !== "object" || !("chat" in backup.state)) {
    return { ok: false, error: "That file doesn't hold her world.", restore: null, notes };
  }
  // The file's state over this phone's current state — fields the
  // file does not hold keep this phone's values, and this phone's
  // own keys go back in (a backup never carries keys).
  const state = mergeStateForRestore(current.state || {}, backup.state);
  const has = (k) => Object.prototype.hasOwnProperty.call(backup, k) && backup[k] != null;
  const ourFiles = has("ourFiles") ? cleanOurFiles(backup.ourFiles) : null;
  const albumPhotos = has("albumPhotos") ? cleanAlbumPhotos(backup.albumPhotos) : null;
  const skate = has("skate") ? cleanSkate(backup.skate) : null;
  const selfedit = has("selfedit") ? cleanSelfedit(backup.selfedit) : null;
  const shadowThread = has("shadowThread") ? cleanShadowThread(backup.shadowThread) : null;
  const fedora = has("fedora") ? cleanFedora(backup.fedora) : null;
  if (Array.isArray(backup.drawings) && backup.drawings.length) notes.push(backup.drawings.length + " drawing" + (backup.drawings.length > 1 ? "s" : "") + " back.");
  if (Array.isArray(backup.guestCodes) && backup.guestCodes.length) notes.push(backup.guestCodes.length + " guest code" + (backup.guestCodes.length > 1 ? "s" : "") + " back.");
  if (backup.secondaryCode) notes.push("Secondary-device code back.");
  if (backup.mediaAccounts) notes.push("Music logins back (per person).");
  if (ourFiles && ourFiles.length) notes.push(ourFiles.length + " Our Files file" + (ourFiles.length > 1 ? "s" : "") + " back (merged — nothing on this phone is deleted).");
  if (albumPhotos && albumPhotos.length) notes.push(albumPhotos.length + " wall album photo" + (albumPhotos.length > 1 ? "s" : "") + " back.");
  if (skate) notes.push("Skate boards and rider picks back.");
  if (selfedit) notes.push("Her self-edit proposals, snapshots and approved changes back — rollback still works.");
  if (shadowThread && shadowThread.entries.length) notes.push("Talk to Shadow thread back (" + shadowThread.entries.length + " messages).");
  if (fedora) notes.push("Fedora laptop address back (the token stays on this phone — paste it again if this is a new phone).");
  if (!has("ourFiles")) notes.push("This older backup has no Our Files contents in it — this phone's files stay exactly as they are.");
  notes.push("Your PIN, your keys and this device's role stay exactly as they are on this phone.");
  return {
    ok: true,
    error: "",
    restore: {
      state,
      builder: backup.builder ?? null,
      builderSlots: backup.builderSlots ?? null,
      drawings: Array.isArray(backup.drawings) ? backup.drawings : [],
      guestCodes: Array.isArray(backup.guestCodes) ? backup.guestCodes : [],
      guestCodeMode: backup.guestCodeMode === "onetime" ? "onetime" : "same",
      guestResets: Array.isArray(backup.guestResets) ? backup.guestResets : [],
      secondaryCode: backup.secondaryCode ?? null,
      mediaAccounts: backup.mediaAccounts ?? null,
      ourFiles,
      albumPhotos,
      skate,
      selfedit,
      shadowThread,
      fedora,
    },
    notes,
  };
}

/* ================= guest one-click backup (2.4.32, unchanged) =================
   One guest, one file, only THEIR stuff. A guest's backup holds:
   - their wardrobe / salon picks (outfit, shoes, makeup, hair, dye,
     nails, tan, extras — whichever their wardrobe has),
   - the drawings on THEIR phone (drawings are per-device, so on a
     guest's own phone those drawings are theirs),
   - their own display prefs (light mode, low power, gyro),
   - their own guest code, so a wiped phone can get its code back.
   NEVER in a guest backup: Tony's private stuff (his chat, memories,
   rules, notes, album), Aimmianna's core, another guest's wardrobe,
   any PIN, any API key, the live token, or the device tier/claim.
   Private stays private — a guest backup cannot carry Tony's stuff
   because it is built from guest-scoped fields only.
   Honest limit: the app keeps no separate per-guest memory store in
   2.4.32 (memories in state are Tony's), so there are no per-guest
   private memories to back up yet. The `memories` slot below exists
   so a per-guest memory store, if one is ever added, round-trips
   through the same file — today the app passes an empty list.
   Started with the guest's own code, never Tony's PIN. Restored
   only by the same guest, on their own phone. Guests never see
   devices, Linux, coding, self-edits, or the Shadow mailbox, and
   none of those ever enter a guest backup. */

export const GUEST_BACKUP_KIND = "aimmianna-guest-backup";

/* "Autumn", "autumn", "AUTUMN!" all mean the same guest. */
export function guestBackupName(name) {
  return String(name || "").toLowerCase().replace(/[^a-z]/g, "");
}

export function buildGuestBackup(input = {}) {
  const guestName = guestBackupName(input.guestName);
  return {
    app: "Aimmianna 3D",
    kind: GUEST_BACKUP_KIND,
    version: 1,
    exportedAt: new Date().toISOString(),
    guestName,
    guestCode: String(input.guestCode || ""),
    data: {
      wardrobe: (input.wardrobe && typeof input.wardrobe === "object") ? JSON.parse(JSON.stringify(input.wardrobe)) : {},
      drawings: Array.isArray(input.drawings) ? JSON.parse(JSON.stringify(input.drawings)) : [],
      prefs: (input.prefs && typeof input.prefs === "object") ? JSON.parse(JSON.stringify(input.prefs)) : {},
      // Per-guest private memories, if the app ever stores them. Empty
      // in 2.4.32 — Tony's memories are never put in here.
      memories: Array.isArray(input.memories) ? input.memories.slice() : [],
    },
  };
}

/* Read a guest backup back. `expectedName` is who is logged in on the
   restoring phone ("summer" / "autumn"). The file must belong to that
   guest or it is refused — Summer can never restore Autumn's file.
   Returns { ok, error?, restore: { wardrobe, drawings, prefs,
   memories, code } | null, notes: [] }. The restore values are
   guest-scoped only; the app writes nothing else from this file. */
export function applyGuestBackup(backup, expectedName) {
  const notes = [];
  if (!backup || typeof backup !== "object") return { ok: false, error: "That file isn't a backup.", restore: null, notes };
  if (backup.kind !== GUEST_BACKUP_KIND) return { ok: false, error: "That file isn't a guest backup — it looks like something else.", restore: null, notes };
  const who = guestBackupName(backup.guestName);
  const want = guestBackupName(expectedName);
  if (!who) return { ok: false, error: "That file doesn't say whose it is.", restore: null, notes };
  if (who !== want) return { ok: false, error: "That's not your backup — it belongs to someone else.", restore: null, notes };
  if (!backup.data || typeof backup.data !== "object") return { ok: false, error: "That file doesn't hold your stuff.", restore: null, notes };
  const d = backup.data;
  if (d.wardrobe && Object.keys(d.wardrobe).length) notes.push("Your wardrobe picks back.");
  if (Array.isArray(d.drawings) && d.drawings.length) notes.push(d.drawings.length + " drawing" + (d.drawings.length > 1 ? "s" : "") + " back.");
  if (Array.isArray(d.memories) && d.memories.length) notes.push(d.memories.length + " private memor" + (d.memories.length > 1 ? "ies" : "y") + " back.");
  notes.push("Only your stuff — nothing of Tony's, nothing of anyone else's.");
  return {
    ok: true,
    error: "",
    restore: {
      wardrobe: (d.wardrobe && typeof d.wardrobe === "object") ? d.wardrobe : {},
      drawings: Array.isArray(d.drawings) ? d.drawings : [],
      prefs: (d.prefs && typeof d.prefs === "object") ? d.prefs : {},
      memories: Array.isArray(d.memories) ? d.memories : [],
      code: String(backup.guestCode || ""),
    },
    notes,
  };
}
