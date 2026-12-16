# Aimmianna 2.4.71 — build note

**Version:** 2.4.71 / webBuild 312 (was 2.4.70 / 311)  
**Date:** 2026-12-11 ~06:45 EST  
**Trigger:** Tony approved the update after `dark-launcher-practice.zip` showed greyed out in Our Files on his Samsung A26. He wants to hand Aimmianna the Dark Launcher source so they can practise coding together and she can finish where they stopped.

## What was built

### Our Files now accepts zip and code files

- The shared file picker (`index.html`, `#filePicker`) now accepts `.zip`, `.java`, `.kt`, `.xml`, `.json`, `.py`, `.js`, `.html`, `.css`, `.gradle`, `.sh`, `.properties`, `.yml`, and `.yaml`, in addition to the existing image, video, PDF, text, Markdown, and Word types.
- The Our Files help text now says plainly that zip and code files are included.
- Android does not always provide a useful MIME type for these files, so `app.js` now recognises them by extension as well:
  - `.zip` is stored and downloaded as `application/zip`.
  - `.json` is stored as `application/json`.
  - Other code files open as plain text, never as a live web page from inside her app.
  - Zip files show with a 🗜 icon and code files with a 💻 icon in Our Files and in the chat file card.
- The rest of the path was checked end to end:
  - `saveSharedFile` stores the original file bytes in IndexedDB (`aimmianna-files-v1`) and keeps only metadata in chat.
  - The Our Files list renders the file name, formatted size, date, and local/cloud state, with Open, Download, and Delete actions.
  - Open and Download repair an empty or generic Android MIME type from the filename without changing the bytes, so a zip downloads back intact under its original name.
  - The background cloud-copy attempt is unchanged.

## What changed (files)

- `index.html` — expanded `#filePicker` accept list; Our Files help mentions zip and code files.
- `app.js` — VERSION 2.4.71; extension-based type/icon helpers (`filesExt`, `filesTypeFor`, `filesIcon`, `filesTypedBlob`); save/list/chat/open/download use them.
- `sw.js` — cache version 2.4.71.
- `version.json` — 2.4.71 / 312, with plain-words release notes.
- `test-2.4.71.js` — logic and static path test in the work tree.
- `BUILD_NOTE_2.4.71.md` — this note.

## What did NOT change

- Existing limits stay: 50 MB per file and 200 files maximum in the cloud list.
- Guests still never see Our Files controls, the Our Files entry, or the file list; the panel and file actions still refuse guests.
- The Photos & Files permission gate is unchanged.
- Everything from 2.4.70 and earlier remains intact, including touch zones, sign language, voice fallback/meter, hug/kiss and the 18+ tab, media makers, AR, Tools & Skills, Studio, Git, Toolbox, wardrobe, PIN/guest rules, and Emmi material.
- Pre-existing note, deliberately untouched: `APP_BUILD` in `app.js` remains 297 while `webBuild` is now 312. This was already known to have no live effect because `MASTER_RELEASE` is null.

## Known honest limits

- Tony still needs to close Aimmianna fully and reopen her on the A26 to receive 2.4.71. On-device proof that the zip is no longer greyed out is his test.
- This update lets Our Files receive and keep the zip; it does not by itself unzip or read the Dark Launcher source inside the app. Tony and Aimmianna still need to open or share the relevant code in their practice flow.
- Code files open as plain text for safety. Downloading preserves the original filename and bytes, so an HTML or Java file can be used normally outside the app.
- Cloud copy behaviour is unchanged: the local IndexedDB copy is saved first, and the cloud copy remains subject to the existing worker/R2 availability and limits.

## Verification

- `node --check` passes on `app.js`, `sw.js`, and `test-2.4.71.js`; `version.json` parses.
- **Logic/path test** (`test-2.4.71.js`): **91 passed, 0 failed** — version markers; every old and new picker type; extension/type/icon handling for zip and every code type; save permission/guest/size gates; IndexedDB byte storage; metadata-only chat record; list name/size/icon/actions; guest refusals; byte-for-byte typed zip round trip; code text round trip; light regression checks for 2.4.65–2.4.70.
- **Harness** `harness-2.4.56.py`: **158 passed, 2 failed** — identical to the established baseline (the same two pre-existing texture failures: `corset strands dark, not red` and `sum midnight_swim: legs skin`). Zero regressions.
- **Tree-vs-live check before deploy:** local `git hash-object` matched the live Contents API SHA for `app.js`, `index.html`, `sw.js`, and `version.json` before editing.
- **Deploy:** Contents API through `custom.github/bin/github.py put-file` to `Evilwayz80/Aimmianna-AI` on `main`. The returned GitHub SHA equalled the local `git hash-object` for `index.html`, `app.js`, `sw.js`, and `version.json`; a follow-up Contents API read confirmed the same four SHAs. Live GitHub Pages `version.json` was then verified reading **2.4.71 / 312** after the Pages lag.

## What Tony should see

After a full close and reopen on the A26:

1. Open Our Files and tap **Send her a photo, video or file**.
2. `dark-launcher-practice.zip` should no longer be greyed out.
3. Pick it; it should appear in Our Files with its name, size, and a 🗜 icon.
4. Download should return the same zip under the same name.
5. Guests still see no Our Files entry, controls, or list.
