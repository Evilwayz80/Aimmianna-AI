# Aimmianna 2.4.66 — build note

**Version:** 2.4.66 / webBuild 307 (was 2.4.65 / 306)
**Date:** 2026-12-08 ~23:00 EST (logged Dec 8 EST; UTC Dec 9 04:00)
**Trigger:** Tony wants her to generate images, videos, music videos, and music; small animation projects; and more use of AR. Scope addition same evening: she doesn't rotate in AR (pinch only zooms) — add rotation, full 360°, upside down included.

## What was built

All Tony-only, PIN-gated like Tools & Skills, plain words, big buttons (min 48px). Images via Picture Maker and music videos via Video Studio already exist from 2.4.64/2.4.63 — those were NOT rebuilt; the new skills complement them.

### 1. Video Maker (tools.js, index.html)

Short animated clips from an idea + chosen photos, made right here on the phone — no AI video service involved. Pure helpers: `toolsClipPlan` (each photo gets an equal slot, motions cycle drift/zoom/pan, duration clamped 5–30s), `toolsVideoKeyStatus`.

- My clips list (save/reopen/delete), title, idea, photo picker from Our Files, background, mood colour, style (Drifting photos / Glowing orbs / Words on screen), words-on-screen text, duration 5/10/15/30s.
- Preview on the 2.4.63 canvas engine (720×1280), export via MediaRecorder into Our Files under `studio-videos/` (mp4 preferred, webm fallback). The clip is silent — the panel says so and points at Music Maker loops or a song in Music Video.
- AI video key field (localStorage `aimmianna_videomodel_key`, on-device only, never shown back). The panel and the status line say plainly: the app calls no AI video service yet; clips work without it; a service would need a key and paid credits. No model is named as available.

### 2. Music Maker (tools.js, index.html)

Little tunes built on the phone. Pure helpers: `toolsMusicPattern` (deterministic per style — same pick, same loop), `toolsMidiFreq`, `toolsMusicFileName`, `toolsMusicKeyStatus`, `toolsEncodeWav` (existing, reused).

- Five styles, each a fixed drum/bass/lead recipe: Chill (80 BPM), Trap (140), Pop (110), Dark goth (90), Dance (125). Speed slider 60–180 BPM, 1–8 bars (default 4).
- Preview through Web Audio (kick/snare/hats/bass/lead, scheduled per event). Save renders offline to a WAV into Our Files under `studio-sounds/` for use in videos and games.
- Music service key field (localStorage `aimmianna_music_key`, on-device only, never shown back). The panel says plainly: loops need no key; a full-song service would need a key and usually paid credits. No song is ever claimed to be a real artist's work.

### 3. Animation Studio (tools.js, index.html)

Small animation projects. Pure helpers: `toolsNewAnimProject`, `toolsAnimTimeline` (max 8 scenes, 2–12s each), `toolsAnimMotionAt` (move/bounce/fade/grow).

- My animations list (save/reopen/delete), title, up to 8 scenes. Each scene: a look (mood colour, asset-shelf background, or a photo from Our Files), a motion (Move across / Bounce / Fade in and out / Grow bigger), seconds, and a caption shown on screen.
- Music bed: pick an audio file from Our Files (loops quietly) or upload one from the phone — it saves into Our Files; the project stores only the file id + name, never the bytes.
- Preview plays the little film on the 720×1280 canvas; export uses the 2.4.63 MediaRecorder engine into Our Files under `studio-videos/` (music bed included in the recording when one is playing).
- If the browser can't record video, nothing is saved and she says so plainly, pointing at the phone's own screen recording.

### 4. AR, more use (app.js, index.html)

Props/effects row in the AR camera, plus rotation (scope addition).

- **✨ Props toggle** top-right of the camera view, opening a row above the thumb bar: Filter (No filter / Warm / Cool / Black & white / Vintage / Glow), Prop for her (Top hat / Crown / Cool glasses / Halo), Frame (Gold / Hearts / Soft edges), Scene (Birthday / Enchanted forest / Party — emoji prop sets placed around the view).
- Choices live in `state.arProps`, stick between opens, and are saved with state. The filter colours the live video AND photos/videos (same CSS filter string on the canvas). Props turn with her; scene items and the frame belong to the view and stay put. Everything goes into photos and videos via `arDrawFrame`.
- **Rotation:** two-finger twist turns her around her centre — full 360°, upside down included. `arNormDeg` keeps the angle 0–359; `arTwistDelta` takes the short way across the ±180° line so twisting past it is a small turn, not a wild spin. A **Rotate** button on the thumb bar turns her 90° per tap (four taps, full spin). A small **Reset** button puts her upright again. Drag still moves her, pinch still zooms — distance drives zoom, angle drives rotation, neither touches the other or her spot. Rotation survives photos, video and pose changes; only Reset clears it. The thumb bar wraps to two rows on narrow phones so every button stays ≥48px; the props row sits above it.
- Existing AR untouched: full-screen camera, thumb bar (Exit/Talk/Photo/Video/Pose/Hide), drag/pinch placement, Quick Look, photo/video, Look, focus, finder, voice commands.

## What changed (files)

- `tools.js` — Video Maker / Music Maker / Animation Studio pure helpers + wiring (panels, pickers, preview/export, key fields); `toolsMigrateVideos` now also creates `videos.animations` and `videos.clips` lists.
- `app.js` — AR props data + apply/render functions, `arDrawFrame` filter/prop/scene/frame drawing, rotation state + helpers + twist gesture + Rotate/Reset wiring; version string 2.4.66.
- `index.html` — three new tool panels (Video Maker, Music Maker, Animation Studio), AR props toggle/row/layers, Rotate + Reset thumb-bar buttons, `flex-wrap` on the thumb bar, props-row clearance, updated Tools & Skills and AR help text.
- `sw.js` — cache version 2.4.66.
- `version.json` — 2.4.66 / 307.
- `test-2.4.66.js` — logic test (in the work tree).

## What did NOT change

- 2.4.57 fixes, 2.4.58 animation, 2.4.59 AR (except the additions above), 2.4.60 Tools & Skills, 2.4.61 Studio, 2.4.62 Git/income/feedback/screenshots, 2.4.63 Video Studio, 2.4.64 Toolbox/Picture/Sound Maker — all intact; no other tool panel was edited.
- 2.4.65 lingerie base look and undress floor untouched (`BASE_OUTFIT`, `resolved3DOutfit`, `clearWardrobeKind`, `resetWardrobe`, migration — none edited). No wardrobe picks added or removed; no PIN, guest-rule, constitution, adult-activity/conversation, or Emmi changes. No itch.io publishing.
- Pre-existing note (not this patch): `APP_BUILD` in app.js is still 297 while `version.json` `webBuild` is 307 — same drift as 2.4.57–2.4.65. No live effect (`MASTER_RELEASE` is `null`). Left alone.

## Known honest limits

- Video Maker clips are silent by design; the voice reads in Short Story preview only (same 2.4.63 limit) — a saved Animation Studio film keeps its music bed and captions, not a spoken voice.
- In-app video recording (MediaRecorder canvas capture) is unproven on iPhone Safari — if it can't run, she says so plainly and the phone's screen recording works instead. The saved clip keeps audio only for the Animation Studio music bed path; the Video Maker clip has no audio track at all.
- Music Maker loops are generated from fixed recipes, not a real artist and not a full song — a full-song service would need a key and usually paid credits; the key field holds one for later.
- The AR props, scenes and rotation are the same honest overlay as the rest of AR — she doesn't stick to a real spot when the phone moves. Rotation is visual only: drag still moves her in screen space.
- The AI video and music key fields hold a key for later; no AI video or music service is called yet.

## Verification

- `node --check` passes on `app.js`, `tools.js`, and `sw.js`; `version.json` parses.
- **Logic test** (`test-2.4.66.js`, pure functions extracted from the tree): **60 passed, 0 failed** — clip plan (slots, motions, clamps, file naming); key-field honesty (no AI video/music claimed without a key); music loops (all 5 styles produce a playable in-bounds sequence, BPM/bars clamps, trap hats, goth default 90 BPM, pop loop repeats bar-for-bar, WAV headers); Animation Studio (timeline chaining + clamps, all 4 motions, save/load round-trip); AR props (lists, bounds, fallbacks, prop rect); rotation (angle normalize, twist delta across ±180°, four 90° taps = full spin, two taps = upside down, twist adds to existing rotation, live-view/canvas/button wiring present).
- **Harness** `harness-2.4.56.py`: **158 passed, 2 failed** — identical to the 2.4.56 baseline (same two pre-existing texture failures: 'corset strands dark, not red', 'sum midnight_swim: legs skin'). Zero regressions.
- **Tree-vs-live check before deploy:** live Pages copies of app.js/tools.js/index.html/sw.js/version.json were diffed against the tree — every removed line was one of this build's own edits (version strings, replaced drawImage/pinch lines, help paragraphs); tools.js had zero removed lines (pure additions). The tree matched live 2.4.65 before editing.
- **Deploy:** Contents API, 5 files (app.js, tools.js, index.html, sw.js, version.json) + this build note, every local `git hash-object` verified equal to the GitHub SHA. Live `version.json` verified reading 2.4.66 / 307 after Pages lag.

## What Tony should see

After a full close + reopen, Tools & Skills (Tony-only, PIN) has three new cards: Video Maker, Music Maker, Animation Studio. In the AR camera there is a ✨ Props button and Rotate + Reset on the thumb bar.
1. **Video Maker:** write an idea, pick photos from Our Files, tap Preview — the clip plays on the canvas; tap Export and the file lands in Our Files under studio-videos. The key field says plainly no AI video service is set up.
2. **Music Maker:** pick a style and a speed, tap Hear the loop — it plays; tap Save loop and a WAV lands in Our Files under studio-sounds. The key field says plainly loops need no key.
3. **Animation Studio:** add scenes (look + motion + seconds + caption), pick a music bed or upload one, tap Preview — the little film plays; tap Export and it lands in Our Files under studio-videos.
4. **AR props:** open the camera, tap ✨ Props — pick a filter, a hat or glasses for her, a frame, a scene; they show live and go into photos and videos too.
5. **AR rotation:** twist two fingers on her — she turns, full circle, even upside down. Tap Rotate — she turns 90°; four taps is a full spin. Tap Reset — she's upright again. Drag still moves her, pinch still zooms, and she stays turned through photos, video and pose changes.
6. Everything from 2.4.57–2.4.65 still works as before — base look still the black lace lingerie, undress still lands on it, rings/skirt fixes, 3D animation, AR thumb bar, tools, Studio, Git, Video Studio, Toolbox/Picture/Sound Maker all intact.
