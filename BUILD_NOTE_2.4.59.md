# Aimmianna 2.4.59 — build note

**Version:** 2.4.59 / webBuild 300 (was 2.4.58 / 299)
**Date:** 2026-12-08 ~08:45 EST
**Trigger:** Tony used the AR camera this morning (5 AR shots of her in real places) and said: "I need bigger view screen in AR camera more ui convenience." The view was a 3:4 box (`aspect-ratio: 3 / 4; max-height: 70vh`) inside a scrolling sheet, with the controls scattered in rows below it.

## 1. Bigger AR view — full-screen, edge to edge

When the camera opens, the sheet stretches to the full viewport and the camera fills the whole phone — no letterbox, no small box. When the camera stops, everything goes back to normal.

- `arStart()` calls `arEnterFullscreen()` (adds `body.ar-fullscreen`); `arStop()` calls `arExitFullscreen()`. Every exit path goes through `arStop()` — leaving the panel, closing the sheet, tapping Exit — so the fullscreen can never get stuck on.
- The fullscreen is done by stretching the **sheet itself** (`body.ar-fullscreen #sheet { height: 100dvh; max-width: none; left/right/bottom: 0; width: auto; z-index: 300; }`), not by fixed-positioning the AR section: the sheet has a `transform` (the slide-up animation), and a transformed ancestor traps `position: fixed` children inside it. Stretching the sheet avoids that trap entirely. The desktop media query restyles the sheet as a 440px side panel, so the fullscreen rule also resets `left/right/bottom/width`.
- While fullscreen, the sheet head and everything in the AR section except the view hide (`#arSection > :not(#arView) { display: none; }`); the view becomes `flex: 1` with no aspect ratio and no max-height. The guidance cards stay — they live inside the view, over the top of the camera.
- Her avatar stays anchored: `arFigureRect()` is % -based on the view size, and `arPlaceFigure()` is re-called on entering/exiting fullscreen and on window resize (rotating the phone), because her on-screen spot is stored in px and the view just changed size. She also gets bigger — figure height is 62% of view height, and the view is now the whole screen.
- Safe areas respected: the cards sit below `env(safe-area-inset-top)`, the thumb bar above `env(safe-area-inset-bottom)`, so nothing important hides under the notch or the home indicator.
- The toast z-index went 45 → 400 in `styles.css` (one line) so "Photo saved" / "Recording" is still visible above the fullscreen layer (300). A fullscreen toast position was added too (just above the thumb bar).

## 2. More convenient AR UI — thumb bar, one tap each

A thumb bar now lives at the bottom of the camera view (it shows in the small sheet view too — same buttons, same place):

| Button | What it does |
|---|---|
| ✕ Exit | Stops the camera AND closes the sheet — straight back to the apartment. First button, big and obvious. |
| 🎙 Talk | Same as the old Talk button — `startListening()`. |
| 📷 Photo | The big pink shutter in the middle — one tap, photo saved. |
| 🎥 Video | One tap to record, one tap to stop and save. Turns red and pulses while recording. |
| 💃 Pose | One tap, next pose — cycles through all 27 poses in order, wrapping around; the button's label always names the pose she's in. She strikes it in the apartment behind the camera and talks the part, as before. |
| 🙈 Hide | Hides the buttons and cards for a clean shot. |

- **Tap-to-hide-UI:** tapping the empty camera view hides the bar and the cards; tapping again brings them back. Taps on her, on any button, or on a card never hide anything — they drag her or do their job. (The guard is `e.target.closest("#arBar, .ar-card, #arFigure")`.)
- **No stuck hidden UI:** opening the camera or stopping it always clears the hidden class, so the buttons can never stay hidden for next time.
- **Bigger tap targets:** every bar button is at least 48px wide and 56px tall (shutter 64×68px); every AR button in the section (`#arSection .wide-btn`, `.ar-pose`) is at least 48px tall.
- The old buttons below the view (Open/Close camera, Take a photo, Record video, Look, Stay with me, Find my stuff, Done, the pose pills, Quick Look) are all still there and still work — the bar is an addition, not a replacement. Placement (drag her, pinch to resize), USDZ/Quick Look, photo save, video, Look, focus, finder, and voice commands are untouched.

## 3. What did NOT change

- **2.4.57 fixes intact:** `captureBindSkin` calls + `bindSkinCache` in `outfits3d.js` untouched (verified by grep after editing); `styles.css` `.free-voice-btn` border transparent, pink ring only while listening, untouched except the toast z-index/position lines.
- **2.4.58 animation intact:** `avatarLife.js` untouched; `world3d.js` untouched. Idle life + roaming carry over.
- No wardrobe, PIN, guest-rule, constitution, adult-content, or Emmi changes.
- Pre-existing note (not this patch): `APP_BUILD` in `app.js` is 297 while `version.json` `webBuild` is 300 — same drift as 2.4.57/2.4.58. It has no live effect: `MASTER_RELEASE` is `null` (draft only), so `checkUpdates()` returns before comparing. Left alone deliberately.

## Verification

- `node --check` passes on `app.js` and `sw.js`; `version.json` parses.
- **AR logic test** (`/tmp/verify-2.4.59.cjs`, 20 checks — new helpers extracted from the real `app.js` and run against a stub DOM): fullscreen enter/exit idempotent, hide-UI toggle both ways, pose cycle Wave → Hug → Dance → wrap to Wave with the label following, `arStart`/`arStop` call the fullscreen helpers and clear the hidden class, all six bar buttons wired, view-tap guard, resize listener. **20 passed, 0 failed.**
- **CSS check:** all three `<style>` blocks in `index.html` brace-balanced.
- **ID check:** all 9 new IDs referenced in `app.js` exist in `index.html`.
- **Harness** `harness-2.4.56.py`: **158 passed, 2 failed** — identical to the 2.4.56 baseline (same two pre-existing texture failures: 'corset strands dark, not red', 'sum midnight_swim: legs skin'). Zero regressions. (Expected: `outfits3d.js` was not touched.)

## Files changed (6 deployed)
- `index.html` — AR full-screen CSS, thumb-bar CSS + hide-UI CSS + 48px tap targets; the `#arBar` bottom bar inside `#arView`; help text now says the camera fills the screen and how to hide the buttons.
- `app.js` — version string → `Aimmianna 3D v2.4.59`; `arEnterFullscreen` / `arExitFullscreen` / `arToggleUi` / `arNextPose` / `arRefreshPoseCycleLabel`; fullscreen enter in `arStart`, exit in `arStop`, hidden-class cleared on both; bar state synced in `refreshArStatus`; bar buttons + view tap + resize listener wired in `wireArSteering`.
- `styles.css` — `.toast` z-index 45 → 400 (visible above the fullscreen layer) + fullscreen toast position above the thumb bar. Nothing else.
- `sw.js` — cache → `aimmianna-3d-v2.4.59`.
- `version.json` — `webVersion` 2.4.59, `webBuild` 300, new `webNotes`.
- `BUILD_NOTE_2.4.59.md` — this note.

## Deploy
Contents API (`github.py put-file`), owner Evilwayz80, repo Aimmianna-AI, branch main. Every deployed file's local `git hash-object` verified equal to the GitHub SHA returned. Live `version.json` verified reading 2.4.59 / 300 after the Pages lag.

## What Tony should see
After a full close + reopen: open AR with her and tap Open camera — the camera fills the whole screen, edge to edge, her bigger in the middle. The bottom bar has Exit, Talk, the big pink photo button, video, pose, and hide — all thumb-sized. One tap takes a photo; one tap starts video (button goes red and pulses, tap again to stop and save); one tap on the pose button switches her pose and the label follows. Tap the empty camera view to hide the buttons and cards for a clean shot, tap again to bring them back. Tap Exit and you're straight back in the apartment. Dragging her and pinching to resize still work the same.
