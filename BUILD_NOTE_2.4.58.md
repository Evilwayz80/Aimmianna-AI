# Aimmianna 2.4.58 — build note

**Version:** 2.4.58 / webBuild 299 (was 2.4.57 / 298)
**Date:** 2026-12-08 ~08:30 EST
**Trigger:** Tony: "Make her more avatar animated" → chose **Both** — idle life in place AND roaming the room — then clarified: "make her more like the 3D avatar animated", i.e. real 3D avatar animation on her GLB model in the three.js scene, NOT CSS/DOM animation on the canvas.

## 1. What the real GLB actually has (FK-verified, not assumed)

Inspected `assets/models/aimmianna-rigged-nodraco.glb` with a node parser + three.js FK (`/tmp/fk-2.4.58.mjs`, `/tmp/fk-2.4.58b.mjs`, `/tmp/fk-2.4.58c.mjs`): 78 joints, 1 morph target (`slim_petite`).

- **Real, weighted bones:** Head (23,285 verts — face + hair + neck), Spine02 (19,893), Spine01, Waist, thighs, calves. Hip has no direct weights but moves everything through its children (Pelvis, Waist, thighs). NeckTwist01 → NeckTwist02 → Head, so neck turns move the head.
- **Dead bones:** L_Eye / R_Eye / FacialBone have **zero** skin weights, and their only children are each other. Rotating or scaling them moves nothing on screen. There are **no eyelid bones and no eye/mouth morphs**.
- **Consequence, stated plainly:** there is NO blink and NO jaw/mouth (lip) movement on this file, and none is faked. Liveliness comes from the bones that do move. Hair has no bones of its own — it is skinned to Head, so head/neck motion carries it.
- **Local axes, measured from the bind pose** (forward = +Z, right = −X): Spine/Hip local Z ≈ pitch (lean forward/back), local X ≈ roll (side lean), local Y ≈ vertical (twist/yaw). Head local Y ≈ vertical (look left/right); Head nod uses the existing POSE_BONES convention axis `[-0.5, 0, -0.87]`. Probe: Spine02 local-Z +0.15 rad moves the head 2.7 cm backward; local-X +0.15 moves it 2.7 cm sideways.

## 2. Idle life — real bone animation (`avatarLife.js` + `world3d.js`)

New pure module `avatarLife.js` (no DOM, no three.js import — returns plain bone/axis/angle lists; node-testable). `world3d.js` imports it, collects `lifeBones` in `loadModel()` (same pattern as `poseBones`), and `BuiltInAvatar.applyIdleLife()` multiplies the bone quaternions **after** `mixer.update()`, exactly like `applyPoseBones` — the clip is never fought, nothing accumulates across frames. `tick()` passes `talking: her.talking` into the avatar update.

- **Breathing:** Spine02/Spine01 pitch, ~4 s cycle, ±0.022 rad — a touch faster/deeper while talking.
- **Weight shifts:** Hip roll ±0.018 rad + Waist counter-roll, very slow (two summed sines, ~14 s / ~27 s periods) — she never holds a perfectly still stance.
- **Look-around:** a glance target (yaw ±0.26 rad / ~15°, pitch −0.11…+0.07 rad) picked every 3.5–8.5 s and eased toward; the neck shares the turn (NeckTwist01 45%, NeckTwist02 25%, Head 30%) so it reads as a head turn, plus a tiny continuous head roll.
- **Talk reactions:** rhythmic head nods (talk phase accumulates only while talking, so the rhythm never jumps when she starts/stops) + faster breathing. No mouth motion exists on this GLB.
- **Mode gating:** full weight in idle/talk; half breathing + half head in walk (the walk clip owns the hips); breathing only at half weight while sitting/lying/bathing; a little breathing (0.4) during poses, dance, skate, workout — she never looks frozen, and the activity always owns the body.
- **Cost:** ~7 bones × a few sine calls per frame, quaternion multiplies only — no new allocations in the hot path (reuses `this._poseQ` / `this._poseAxis`).

## 3. Roaming — a real 3D walk (`stepWander` in `world3d.js`)

After a quiet dwell of **18–48 s** with nothing else driving her, she walks to another plain spot in the **same room** — the existing walk clip + `her.path`, the same machinery as a floor tap — pauses there, and **every third wander drifts back to her home spot** (the spot she was standing on when wandering started; `living_center` by default). Target picking is the pure `pickWanderTarget()` in `avatarLife.js`.

- Never a pose spot (she never sits/lies down mid-wander).
- Indoor targets stay inside the central z band **[−2.0, 2.2]**, so in room view she never covers the top buttons (Follow Her, Rooms, attach, mic) or the bottom nav (Talk/Phone/Wardrobe/Care/Games/More). In follow mode (the default) the camera tracks her, so she is centred regardless.
- Never while the host drives her (`herRemote`), a routine/pose owns her, she is talking, skating, driving the Moon Cart, or in Life view. A tap, routine, or chat tool can still send her anywhere at any time — `goToSpot`/`goToPoint` replace `her.path` and the wander just waits for the next quiet dwell.
- This deliberately changes the old standing rule that human-form movement was crow-only — Tony chose it.
- API: `world.setWander(on)` / `world.getWander()` exported (on by default; app.js can wire a setting later). Turning it off stops new wanders, never a walk already in progress.

## 4. What did NOT change

- **2.4.57 fixes intact:** `captureBindSkin` calls in `loadModel()` / `GuestAvatar.load()` and `bindSkinCache` in `outfits3d.js` untouched; `styles.css` untouched (`.free-voice-btn` border transparent, pink ring only while listening). Verified by grep after editing.
- No wardrobe, PIN, guest-rule, constitution, adult-content, or Emmi changes. No CSS/DOM animation anywhere in this patch. Guests are not affected (no life layer on `GuestAvatar`).

## Verification

- `node --check` passes on `world3d.js`, `avatarLife.js`, `app.js`, `sw.js`; `version.json` parses.
- **Pure-math test** (`/tmp/verify-2.4.58.mjs`, 19 checks): max |angle| ≤ 0.35 rad over 120 s idle at 60 fps; max per-frame angle jump ≤ 0.01 rad; glance yaw/pitch within bounds; talk nod present while talking, no jump on toggle, talk weight settles to ~0 after; walk has no hip shift but still breathes; lie/dance breathe only; idle has the full bone set; 90 living-room wander picks all non-pose + same room + in-band, every 3rd returns home 30/30; home in another room never returned; Builder World falls back to a random point inside its rect; unknown room → null; dwell in [18, 48] s. **19 passed, 0 failed.**
- **FK skin test** (`/tmp/fk-2.4.58-apply.mjs`): the real `computeIdleLife` turns applied to the real GLB skeleton with full vertex skinning (6,459 sampled verts, 10 s idle+talk) — max vertex displacement **3.58 cm** (head/hair at a glance extreme), i.e. visible but gentle. **Pass.**
- **Harness** `harness-2.4.56.py`: **158 passed, 2 failed** — identical to the 2.4.56 baseline (same two pre-existing texture failures: 'corset strands dark, not red', 'sum midnight_swim: legs skin'). Zero regressions. (Expected: `outfits3d.js` was not touched.)

## Files changed (6 deployed)
- `avatarLife.js` — NEW: idle-life angle math + wander-target picking (pure, tested).
- `world3d.js` — import; `lifeBones` + `_lifeState` in `loadModel()`; `applyIdleLife()` + call in `update()`; `wander` state; `stepWander()` + call in `tick()`; `talking` passed to avatar update; `setWander`/`getWander` exports.
- `app.js` — version string → `Aimmianna 3D v2.4.58`.
- `sw.js` — cache → `aimmianna-3d-v2.4.58`; `avatarLife.js` added to the SHELL precache list.
- `version.json` — `webVersion` 2.4.58, `webBuild` 299, new `webNotes`.
- `BUILD_NOTE_2.4.58.md` — this note.

## Deploy
Contents API (`github.py put-file`), owner Evilwayz80, repo Aimmianna-AI, branch main. Every deployed file's local `git hash-object` verified equal to the GitHub SHA returned. Live `version.json` verified reading 2.4.58 / 299 after the Pages lag.

## What Tony should see
After a full close + reopen: she breathes, shifts her weight, and looks around on her own while standing still; she nods a little while she talks; and after she has stood quietly for a while (about half a minute, sometimes longer), she walks to another spot in the same room on her own, pauses, and every few wanders comes back to her home spot. She never walks off-screen, never covers the top buttons or the bottom nav, and a tap or a routine still sends her anywhere instantly. Honest limit to tell him: her eyes don't blink and her mouth doesn't move when she talks — the model file has no eyelid or jaw bones for that, so the aliveness is in her body and head, not her face.
