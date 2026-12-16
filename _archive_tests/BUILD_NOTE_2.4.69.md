# Aimmianna 2.4.69 — build note

**Version:** 2.4.69 / webBuild 310 (was 2.4.68 / 309)
**Date:** 2026-12-08 ~23:27 EST (logged Dec 8 EST; UTC Dec 9 04:27)
**Trigger:** Tony's idea, refined 22:55–22:56 EST Dec 8 — a custom emoji language between him and her, made of poses. Blanket deploy permission for 12 hours from 22:43 EST Dec 8 — deployed live as it landed.

## What was built

All private to Tony (his language with her). Guests never see the studio, the picker, the dictionary, or any sign — three layers, same patterns as the 18+ tab: `openPanel` refuses guests outright, the PIN gate covers the section like chat/tools/settings, the menu entry and the picker button are hidden at load for guests, and every emoji function refuses guests first with the plain toast.

### 1. Emoji Language studio — "Our Sign Language" (app.js, index.html)

- New tall sheet section, entry in the More menu (🤟 Our Sign Language) next to the 18+ tab.
- **Make one from her poses:** all 27 of her poses as tap buttons (icon + label). The picture is her existing pose icon — no per-pose 2D picture exists in the repo (see the `arSetPose` note), and no new pictures were generated.
- **Make one from a photo of you:** pick a photo from Our Files on this phone (local only — a cloud-only photo lives on the cloud copy, and the Files panel downloads those) or upload one. The photo is centre-cropped square to 256px JPEG (~15 KB) before it's stored, so the set stays small in localStorage. Only his photos — never another person's photo.
- **Name it & mean it:** name (max 24 chars) + meaning (max 80 chars), both required, names kept unique ("Wave" taken → "Wave 2"). Save creates a sign or updates the one being edited. 40 signs max.
- **Dictionary:** the whole set listed — art tile, name, who it's from (her pose / a photo of you), meaning — with Edit (fills the form, Save updates in place) and Delete (two taps: first tap arms it, second tap removes it for good).
- The set lives in `state.emojiLang` (`{ seeded, items }`), so it's in backup with the rest of state. `normalizeEmojiLang` validates on load (bad names/meanings, pose items without a pose id, Tony-photo items that aren't `data:image/` data URLs, duplicate names, cap 40).

### 2. Starter set — the language starts with something in it

Seeded once on first 2.4.69 load (flag `emojiLangSeeded` + `emojiLang.seeded`):

- Wave = hello (her wave pose)
- Hug = love you (her hug pose)
- Kiss = miss you (her kiss pose)
- Happy = I'm so happy (her happy pose)

Tony can change or delete any of them in the Dictionary. The starter list is inlined in the seed block, not read from a later `const` — the seed runs during the first script evaluation, before a later `const` would exist (same TDZ trap the 2.4.35 note warns about; `normalizeEmojiLang` is a hoisted function declaration and references no later `const`, so `loadState` can call it safely).

### 3. Picker in Talk + sending a sign (app.js, index.html)

- New 🤟 button in the chat row, next to the 📷 attach button.
- Tapping it opens a panel above the chat with his set as tiles (pose icon or his photo + name) and a "Make more signs" button that opens the studio.
- Tapping a sign sends it: the bubble renders the sign's art (big pose icon + label, or his square photo) with a caption ("You signed: Wave — hello"). The chat record holds the art data, so it re-renders on reopen.
- **The meaning travels with the message as context for her brain:** the message text is `[signed: Wave — hello]`, which is what `buildAiHistory` hands Gemini — and the dictionary sits in her system prompt (`emojiPromptBlock`), so she knows what he signed. A signed message never triggers the pose fast-path (`poseHit && !isSign`), so it reaches her brain instead of just striking the pose.

### 4. She replies with them too

- **With a live brain:** new `signEmoji` Gemini tool (declared next to `strikePose`). The system prompt tells her to answer in words and sometimes sign back with it — picking the sign that fits, including his poses back to him. The tool validates the id against the dictionary and refuses unknown ids; the sign rides on her next reply bubble (`pendingHerEmoji` → `deliverHerReply`'s new 5th param) while her words stay her words.
- **With no live brain:** the local sign-back answers in `localCommand` — the same sign back, so she signs his pose back to him when that's the sign, with a short line woven around the meaning. Pose-specific lines for wave/hug/kiss/happy, generic ones otherwise.

## What changed (files)

- `app.js` — VERSION 2.4.69; `emojiLang` in DEFAULT_STATE + `normalizeEmojiLang` merge in `loadState`; one-time starter seed; `emojiSection` in PANEL_TITLES + TALL; guest + PIN gates in `openPanel`; `renderEmojiStudio()` on open; `emojiPromptBlock()` in `buildSystemPrompt`; `signEmoji` in TOOL_DECLS + `runTool` case; `opts.emoji` branch in `addBubble`; `emoji` passthrough in `renderChat`; 5th `emoji` param on `deliverHerReply`; `nextChatEmoji` consumed at the top of `sendChat` + pose guard for signs; `takePendingHerEmoji()` passed in the Gemini and both local reply paths; sign branch at the top of `localCommand`; new emoji ids in the `els` registry; the 2.4.69 block (pure helpers, picker, studio, wiring, guest hide).
- `index.html` — `emojiBtn` in the chat row; `emojiPickerPanel` (grid + Make more signs); `emojiHubBtn` in the More menu; `emojiSection` markup (pose grid, photo pick/upload, name/meaning, dictionary).
- `styles.css` — `.emoji-tile`, `.emoji-glyph`, `.emoji-pose-label`, `.emoji-cap`, `.emoji-picker-grid`, `.emoji-pick`, `.emoji-pose-pick`, `.emoji-photo-preview`, `.emoji-dict-row` (+ art/mid/name/meaning/acts).
- `sw.js` — cache version 2.4.69.
- `version.json` — 2.4.69 / 310.
- `test-2.4.69.js` — logic test (in the work tree).

## What did NOT change

- 2.4.57 fixes, 2.4.58 animation, 2.4.59 AR, 2.4.60 Tools & Skills, 2.4.61 Studio, 2.4.62 Git/income/feedback/screenshots, 2.4.63 Video Studio, 2.4.64 Toolbox/Picture/Sound Maker, 2.4.65 lingerie base look + undress floor, 2.4.66 Video/Music Maker, Animation Studio, AR props/rotation, 2.4.67 hug/kiss + 18+ tab, 2.4.68 voice fix — all intact; no other panel was edited.
- No wardrobe picks, PIN, guest rules, constitution, adult activities/conversations, or Emmi material touched.
- Pre-existing note (not this patch): `APP_BUILD` in app.js is still 297 while `webBuild` is 310 — same drift as 2.4.57–2.4.68. No live effect (`MASTER_RELEASE` is `null`). Left alone.

## Known honest limits

- Her pose art is her pose icon (a glyph), not a picture of her in the pose — no per-pose 2D picture exists in the repo, and none was generated. The 3D figure still strikes the pose in the apartment when she signs back with a pose she knows (via the signEmoji tool's sister, strikePose — the sign itself is the chat tile).
- With a live brain she signs back *sometimes*, when the sign fits — the model chooses. The local sign-back always answers with the same sign.
- A Tony-photo sign holds a 256px square crop, not the full photo — the full photo stays in Our Files.
- The dictionary is per-device (in state, in backup). A sign made on his iPhone isn't on his Android until a backup restore carries it over — same as the rest of state.
- If the dictionary is empty, the prompt block is empty and the signEmoji tool has nothing to sign with — the studio seeds four signs on first load so this only happens if he deletes them all.

## Verification

- `node --check` passes on `app.js`, `sw.js`, and `test-2.4.69.js`; `version.json` parses.
- **Logic test** (`test-2.4.69.js`): **67 passed, 0 failed** — version strings; normalize (null/garbage → empty, keeps good pose + Tony-photo items, drops bad pose id / hotlinked photo / empty name / empty meaning, duplicate names dropped first-wins, caps at 40); sign text round-trip (`[signed: Wave — hello]` parses back to name + meaning; plain text is not a sign); lookups (by id, by name case-insensitive); chat data (pose icon + label from POSES, unknown pose falls back to 🤟, Tony photo data URL passes through); prompt block (names the sign language + signEmoji tool, lists ids + meanings, says his poses sign back to him, empty when the set is empty); local sign-back lines; unique names (free stays, taken gets a number, editing keeps its name); HTML (section/picker/studio/menu ids once each, guest + photo rules in the help text); gating (PANEL_TITLES + TALL, guest refuse + PIN gate, re-render on open, send/save/delete/picker refuse guests, guest hide covers both buttons); chat wiring (nextChatEmoji consumed at top, pose guard, pending sign passed in Gemini + both local paths, deliverHerReply stores + renders the emoji, addBubble emoji branch, signEmoji declared + refuses unknown ids, localCommand signs back, system prompt includes the dictionary, starter seed inlines the four signs, Tony-photo art is a square data URL only); CSS rules; light regression (mature tab, lingerie base, voice meter state, AR rotation, hug/kiss tap).
- **Harness** `harness-2.4.56.py`: **158 passed, 2 failed** — identical to the 2.4.56 baseline (same two pre-existing texture failures: 'corset strands dark, not red', 'sum midnight_swim: legs skin'). Zero regressions.
- **Tree-vs-live check before deploy:** live Contents API SHAs matched local `git hash-object` for app.js, index.html, styles.css, sw.js, version.json (all five identical) before editing.
- **Deploy:** Contents API, 6 files (app.js, index.html, styles.css, sw.js, version.json, this build note), every local `git hash-object` verified equal to the GitHub SHA. Live `version.json` verified reading 2.4.69 / 310 after Pages lag.

## What Tony should see

After a full close + reopen:
1. **Talk → 🤟 button** next to the 📷 button opens "Our signs" — the four starter signs are there (Wave, Hug, Kiss, Happy). Tap Wave — the bubble shows her wave sign with "You signed: Wave — hello", and she answers in words (with her live brain on, she sometimes signs one back; with it off, she signs the same one back).
2. **More menu → 🤟 Our Sign Language** (PIN if asked): pick one of her poses — say Dance — name it, say what it means, Save this sign. It appears in the Dictionary below and in the 🤟 picker.
3. **Make one from a photo of you:** Pick from Our Files (a photo of him already there) or Upload a photo — the preview shows it cropped square. Name it, say what it means, save it. Send it in Talk and watch her sign his photo back to him.
4. **Dictionary:** every sign listed with its meaning; Edit changes the name/meaning/picture; Delete asks twice before removing it.
5. **Guests see none of it:** no 🤟 button in their Talk, no Our Sign Language entry in their More menu, and no sign ever renders on their side.
6. Everything from 2.4.57–2.4.68 still works as before — base look still the black lace lingerie, undress still lands on it, rings/skirt fixes, 3D animation, AR thumb bar + props + rotation, tools, Studio, Git, Video Studio, Toolbox/Picture/Sound Maker, Video/Music Maker, Animation Studio, hug/kiss + 18+ tab, voice meter + fallback all intact.
