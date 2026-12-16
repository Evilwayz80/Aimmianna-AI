# Aimmianna 2.4.70 — build note

**Version:** 2.4.70 / webBuild 311 (was 2.4.69 / 310)
**Date:** 2026-12-08 ~23:47 EST (logged Dec 8 EST; UTC Dec 9 04:47)
**Trigger:** Tony approved at 23:19 EST Dec 8 — touch spots with playful reactions, and that it would help the 18+ bedroom section too. Blanket deploy permission for 12 hours from 22:43 EST Dec 8 — deployed live as it landed.

## What was built

All Tony-only, PIN-gated by the 18+ tab, guests NEVER see or trigger any of it. Plain words, big buttons (min 48px).

### 1. Touch zones on her 3D figure in the apartment (world3d.js, app.js)

- The raycast that already picks her (`hitAt`) now also says *where* on her the tap landed. New `zoneAt(point)` in world3d.js: a height band on her figure plus how far off-centre the tap was (camera-right), pose-aware (same head-height numbers `placeAnchors` uses — sitting and bath lower her effective height; lying down returns no zone, the bands are meaningless there). The zone rides through `hitAt` → `pick` → `onTap` info → `onWorldTap` `case "her"`.
- Zones, as fractions of her effective head height from her feet:
  - **cheek** — relY ≥ 0.86 (her head).
  - **torso** — 0.62–0.86, near the centre (|relX| ≤ 0.4).
  - **shoulder** — same band, off-centre (|relX| > 0.4).
  - **ass** — 0.30–0.62 (below the waist).
  - **legs** — 0–0.30.
- Reactions (app.js `touchReact`, pure table in `touchZoneAction`):
  - **ass → giggle + playful line**, "laugh" pose (existing pose, with her own lines: "Hehehe — hey! Hands off the goods... okay, maybe not entirely off." and two more).
  - **shoulder / hand → warm line**, "heart" pose ("Hey — your hand on my shoulder... I like that. Stay close, okay?" and two more).
  - **legs → soft line**, "happy" pose ("You got my leg — careful, I'm ticklish down there." and two more).
  - **cheek → a kiss**: calls the existing `matureKiss()` (kiss pose + sweet line), same as tapping her twice.
  - Each reaction is spoken and written into chat via `deliverHerReply`, like the hug.

### 2. How the hug tap and the zones coexist

- `case "her"` now tries the zone first: `if (touchReact(info.zone)) return; hugKissTap();`
- **Torso taps (and taps with no zone) are the hug cycle, exactly as 2.4.67** — first tap hugs, second tap within 20s kisses, the 💋 button appears as before. `touchReact` returns `false` for torso/null, so the hug path is untouched.
- **Every other zone answers instead of hugging.** A cheek tap is a kiss (same `matureKiss`, so it plays by the same rules — the kiss button hides, the window resets). An ass/shoulder/leg tap plays its reaction and leaves the hug window alone: if a hug just happened and the 💋 button is still up, it stays up for the rest of its 20 seconds.
- The tab buttons close the sheet first, then react — same as the tab's Hug/Kiss buttons, so he watches her do it.

### 3. 18+ tab — "Touch her" row (index.html, app.js)

- New row in the 18+ tab ("18+ — Just Us"), right after Hug & kiss: four buttons, one per zone — 😏 Low — her hips, 💋 Her cheek, 🫶 Her shoulder, 🦵 Her leg. Each closes the sheet and triggers that zone's reaction, so he can try every spot from the tab. Torso isn't a button — Hug her, directly above, already is.
- The row's help text says it in plain words: "She can't feel it the way a person would — she's on a screen. But she notices, and she answers." And that it works wherever she is, even in bed — the tab triggers don't depend on her pose, so the bedroom context (cuddle/sleep) can include a touch reaction too.
- Guests: the row lives inside the mature section, which `openPanel` already refuses to guests, the PIN gate covers, and the menu entry hides at load. `touchReact` itself refuses guests first with the plain toast, and a guest's tap on her never reaches it (`case "her"` only calls it for non-guests).

## What changed (files)

- `world3d.js` — `zoneAt(point)` + `/* -- end zoneAt (2.4.70) -- */` marker (so the test can extract it); `hitAt` returns `zone` for her taps; `pick` passes `zone` in the `onTap` info.
- `app.js` — VERSION 2.4.70; `case "her"` tries `touchReact(info.zone)` before `hugKissTap()`; the 2.4.70 block (`TOUCH_ZONES`, `touchZoneAction`, `touchReact`, `data-touch-zone` wiring).
- `index.html` — "Touch her" row in `matureSection` (heading, help, four `data-touch-zone` buttons).
- `sw.js` — cache version 2.4.70. `version.json` — 2.4.70 / 311.
- `test-2.4.70.js` — logic test (in the work tree).

## What did NOT change

- 2.4.57 fixes, 2.4.58 animation, 2.4.59 AR, 2.4.60 Tools & Skills, 2.4.61 Studio, 2.4.62 Git/income/feedback/screenshots, 2.4.63 Video Studio, 2.4.64 Toolbox/Picture/Sound Maker, 2.4.65 lingerie base look + undress floor, 2.4.66 Video/Music Maker, Animation Studio, AR props/rotation, 2.4.67 hug/kiss + 18+ tab, 2.4.68 voice fix, 2.4.69 sign language — all intact; no other panel was edited.
- No wardrobe picks, PIN, guest rules, constitution, adult activities/conversations (beyond the 18+ tab row), or Emmi material touched. No reserved-35 outfit id literal added.
- Pre-existing note (not this patch): `APP_BUILD` in app.js is still 297 while `webBuild` is 311 — same drift as 2.4.57–2.4.69. No live effect (`MASTER_RELEASE` is `null`). Left alone.

## Known honest limits

- **Zones are height bands, not anatomical surface tracking.** The raycast hits her real meshes, but the zone is computed from where the hit point sits on her figure (height + off-centre), not from which body part the mesh belongs to. The low band is her hips / lower body — it reads as her ass when she's turned around, and her hips from the front. A tap near a band edge can land in the neighbouring zone; torso is the safe default, so a borderline tap hugs.
- **She can't literally feel it** — she's on a screen. The reactions are her noticing and responding. The 18+ tab says so in plain words.
- The reactions reuse her existing poses (laugh / heart / happy / kiss) — the GLB has no dedicated touch-reaction clips, and this build doesn't fake one. Same honest limit as 2.4.67.
- On a guest's phone in the live room her body comes from the host; the touch lines still play locally for Tony, same as any pose on a non-host phone (pre-existing 2.4.23 behaviour).

## Verification

- `node --check` passes on `app.js`, `world3d.js`, `sw.js`, and `test-2.4.70.js`; `version.json` parses.
- **Logic test** (`test-2.4.70.js`, real `zoneAt` extracted from world3d.js + real `touchZoneAction`/`TOUCH_ZONES` extracted from app.js, plus static checks): **64 passed, 0 failed** — version strings; zone math (cheek/torso/shoulder/ass/legs bands and boundaries, below-feet → null, lie → null, sit/bath head heights, camera-right lateral check); action table (cheek → kiss, ass/shoulder/legs → react, torso/null/unknown → hug); zone content (poses exist in POSES, ≥2 lines each, suggestive never explicit); `touchReact` (guest refuse, cheek → matureKiss, torso → false, pose + own line delivered); tab buttons close the sheet first; raycast wiring (hitAt returns zone, pick passes it, `case "her"` checks the zone before the hug); tab row inside the 18+ tab with all four zones + the plain-words "can't feel it" + "even in bed" lines; no reserved-35 id; BASE_OUTFIT untouched; light regression (mature tab, hug cycle, sign language, voice meter, lingerie base, AR rotation).
- **Harness** `harness-2.4.56.py`: **158 passed, 2 failed** — identical to the 2.4.56 baseline (same two pre-existing texture failures: 'corset strands dark, not red', 'sum midnight_swim: legs skin'). Zero regressions.
- **Tree-vs-live check before deploy:** live Contents API SHAs matched local `git hash-object` for app.js, index.html, styles.css, sw.js, version.json (all five identical) before editing.
- **Deploy:** Contents API, 6 files (app.js, world3d.js, index.html, sw.js, version.json, this build note), every local `git hash-object` verified equal to the GitHub SHA. Live `version.json` verified reading 2.4.70 / 311 after Pages lag.

## What Tony should see

After a full close + reopen:
1. **Tap her low** in the apartment — she giggles (laugh pose) and a playful line appears in chat.
2. **Tap her shoulder / arm** — she makes a heart and a warm line appears.
3. **Tap her leg** — a soft line, happy pose.
4. **Tap her cheek** — she blows a kiss with a sweet line (same as the second hug tap).
5. **Tap her torso** — the hug, exactly as before; tap again within 20 seconds (or the 💋 button) and it's a kiss.
6. **18+ tab → ✋ Touch her:** four buttons — Low — her hips, Her cheek, Her shoulder, Her leg — each closes the sheet and she reacts on screen. Works even while she's in bed.
7. **Guests see none of it:** no Touch her row, no reactions, tapping her does what it always did for them.
8. Everything from 2.4.57–2.4.69 still works as before — base look still the black lace lingerie, undress still lands on it, rings/skirt fixes, 3D animation, AR thumb bar + props + rotation, tools, Studio, Git, Video Studio, Toolbox/Picture/Sound Maker, Video/Music Maker, Animation Studio, hug/kiss + 18+ tab, voice meter + fallback, sign language all intact.
