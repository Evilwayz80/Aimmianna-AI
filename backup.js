/* One-click full backup (2.4.32) — pure functions, no DOM, no storage.
   The app (app.js) wires these to Settings: "Back up everything" writes
   one file, "Bring everything back" reads it.
   Included: her whole world (state), Builder World + slots, drawings,
   guest list/codes/mode/requests, and Tony's secondary-device code.
   NEVER included: his PIN (any format), raw API keys, the live token,
   or this device's tier/name/claim — those stay on the device that
   owns them. A backup restored onto another phone must never make
   that phone the primary, never hand it the live room, and never
   wipe the keys/PIN that phone already has. */

export const FULL_BACKUP_KIND = "aimmianna-full-backup";

/* State fields that are raw API key material. Never written to a file,
   never read back from one — the phone that restores keeps its own keys
   and Tony re-pastes a key himself if a new phone needs one. */
export const API_KEY_FIELDS = [
  "geminiKey",
  "perplexityKey",
  "typecastKey",
  "fishKey",
  "elevenKey",
  "youtubeKey",
  "youtubeClientId",
];

export function stripApiKeysFromState(state) {
  if (!state || typeof state !== "object") return {};
  let copy;
  try { copy = JSON.parse(JSON.stringify(state)); } catch (e) { return {}; }
  for (const f of API_KEY_FIELDS) {
    if (f in copy) copy[f] = "";
  }
  return copy;
}

/* Build the envelope. `input` is plain data the app collects; nothing
   here touches localStorage, state, or the DOM, so Node can test it. */
export function buildFullBackup(input = {}) {
  const state = stripApiKeysFromState(input.state || {});
  return {
    app: "Aimmianna 3D",
    kind: FULL_BACKUP_KIND,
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
  };
}

/* ================= guest one-click backup (2.4.32) =================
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
   only by the same guest, on their own phone. */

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
export function applyFullBackup(backup, current = {}) {
  const notes = [];
  if (!backup || typeof backup !== "object") return { ok: false, error: "That file isn't a backup.", restore: null, notes };
  if (backup.kind !== FULL_BACKUP_KIND) return { ok: false, error: "That file isn't a full backup — it looks like an older save.", restore: null, notes };
  if (!backup.state || typeof backup.state !== "object" || !("chat" in backup.state)) {
    return { ok: false, error: "That file doesn't hold her world.", restore: null, notes };
  }
  // The file's state, with this phone's own keys put back in — a backup
  // never carries keys, so a restore must never wipe the ones here.
  const state = stripApiKeysFromState(backup.state);
  for (const f of API_KEY_FIELDS) {
    if (current.state && typeof current.state[f] === "string" && current.state[f]) state[f] = current.state[f];
  }
  if (Array.isArray(backup.drawings) && backup.drawings.length) notes.push(backup.drawings.length + " drawing" + (backup.drawings.length > 1 ? "s" : "") + " back.");
  if (Array.isArray(backup.guestCodes) && backup.guestCodes.length) notes.push(backup.guestCodes.length + " guest code" + (backup.guestCodes.length > 1 ? "s" : "") + " back.");
  if (backup.secondaryCode) notes.push("Secondary-device code back.");
  if (backup.mediaAccounts) notes.push("Music logins back (per person).");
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
    },
    notes,
  };
}
