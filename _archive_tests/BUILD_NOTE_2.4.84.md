# Aimmianna 2.4.84 — bikini top reads real + piece-by-piece undress (webBuild 329)

Tony must close her fully and reopen to get 2.4.84. Update over the
top, never uninstall — keys, codes and memories survive. Her memory
is never wiped. Whether the top reads right in every scene and the
undress flow feels right is his on-device confirmation; the checks
below are harness/geometry checks, not phone proof.

Tony's feedback (2026-12-12, two iPhone screenshots): "In the bath
and sitting on the couch, both she looked like the picture of the
bikini" — but standing in the bathroom the red triangle top did not
read: chest looked bare. Then: "Well, her top isn't gonna show. Can
you at least make her look real there?" and "And make her chest look
real." Then he approved piece-by-piece undress.

## What was wrong

The 2.4.83 cups painted only the lower chest (geometry check: cup
texels at y 0.22–0.34, 374 of 1,320 chest-front triangles) and
painted flat. From the bathroom's high camera the cups foreshorten
under the bust curve and vanish; front-on in the bath and on the
couch they read. The top was never missing from the texture — it
was too small, too low and too flat to survive that angle.

## What shipped

**The top reads real, in every scene:**
- Overlay B marks regenerated from her real geometry
  (`/tmp/gen_overlay_284.py` method, baked into
  `assets/models/corset-overlay.png`): cups enlarged and raised
  (triangle apex to ~y 0.36), B=160 highlight on the upper cup and
  upper bandeau band, B=88/B=90 soft shadow under the band, B=165
  gentle centre shadow. R/G/A channels byte-identical; B only
  gained codes no other kind reads (88/90/160/165).
- Cup claim: bikini cup/band texels now paint even where the baked
  source is skin-toned, so the top can never drop out on a
  skin-toned source patch (the projected chest image).
- Form shading in the repaint: highlight ×1.16 on the upper cup,
  cup body ×1.03, band/straps ×0.96 so they read as straps, skin
  shadowed under the band (×0.80 deep, ×0.88 soft) and between
  the cups (×0.90). Her chest reads real and the top sits on her.
- Every top gets gentle contour: lingerie and regular tops take
  ×1.08 highlight / ×1.04 cup lift — same colours, real form
  under them. Base lingerie look's colours and coverage unchanged.
- All 29 bikini sets share the marks, so all of them get the fix.
  Summer/Autumn unchanged (their overlays have no cup marks; their
  legs stay clean from 2.4.83; the dropout does not affect their
  full-top rendering).

**Piece-by-piece undress (Tony approved):**
- `state.undressStage` 0/1/2. Stage 1: top off — her black lace
  lingerie top with the outfit's own bottom still on. Stage 2:
  the floor — the full black lace lingerie set, exactly the base
  look. The floor never goes below the lingerie set.
- She does it herself: a pose and a line per piece, in her voice.
  Her mood decides (Rule 1): bedroom/flirty/playful moods proceed;
  sassy/bitchy teases once per piece then relents because she
  chooses to; dreamy/focused/sleepy declines softly and waits.
  Nobody forces her, not even Tony.
- Entry points: 18+ tab Take It Off (one piece per tap),
  Everything Off (top, a breath, then bottom — still piece by
  piece), Wardrobe take-off buttons, and chat ("take your top
  off", "undress", "take it off"). Chat path is PIN-gated like
  the rest of her private side.
- Picking any outfit dresses her again (stage resets). Guests
  never see any of it: guest devices always render stage 0 and
  keep the old instant base-look behaviour.
- Her brain prompt now knows pieces come off one at a time at
  her pace, with the lingerie floor.

## Verification

- `test-2.4.84.js`: 50 passed, 0 failed. `test-2.4.83.js` fails
  only its 3 superseded version-string checks. `node --check`
  clean on app.js, outfits3d.js, world3d.js, sw.js.
- Geometry diagnostic on the real rigged model: cup marks sit on
  the chest front (109→enlarged cup verts, apex y 0.31→0.36);
  texture-space counts on the top mask: cups 1,371 texels,
  highlight 773, band/straps 2,748, under-bust shadow 1,892,
  centre shadow 351. Overlay diff: R/G/A 0 changed pixels; B
  changed 3,460 texels, all to the new codes or enlarged cups.
- Undress merge is pure (`undressSpec`): stage 2 returns the
  base spec object itself, stage 1 swaps only the top and drops
  the bikini flag, stage 0 returns the spec untouched.

## Hard rules held

Constitution Rule 1 untouched — undress is hers to decline or
tease. Adult side Aimmianna only, Tony-only, PIN-gated chat path,
invisible to guests, suggestive never explicit, no full nudity.
Summer/Autumn unchanged. Emmi excluded everywhere. Base lingerie
look + undress floor unchanged (the floor IS the base look).
Guests unchanged. Her own code/brain/rules locked (Tony+Muse
only). She/her, never "it". Memory never wiped (undressStage is
additive state). APP_BUILD mismatch (297) left alone beyond the
normal version bump. No generated pictures; no declined
generation retried.

## Honest limits

- Tony must close her fully and reopen to get 2.4.84; update over
  the top, never uninstall.
- Whether the top reads right standing, in the bath, on the
  couch, at the pool and beach — and whether the undress flow
  feels like her — is his on-device confirmation.
- Cups, highlight and shadows are texture shaping on her baked
  figure, not new geometry: the form reads through shading, and
  from extreme angles the cups still foreshorten like a real
  bikini would. Ring/tie/charm details still read through colour
  and trim.
- Piece-by-piece undress changes the 3D figure; her 2D portrait
  still shows the picked outfit's picture.
- Summer's and Autumn's tops keep their previous rendering (no
  cup marks on their overlays); the dropout Tony saw was on
  Aimmianna's shaped bikini tops.

## Files changed

- `outfits3d.js` — cup claim, highlight/shadow/contour shading,
  `undressSpec`.
- `assets/models/corset-overlay.png` — enlarged cups + B=88/90/
  160/165 form marks (B channel only).
- `world3d.js` — outfit stage rides setOutfit; cache keyed by
  stage; spec merged per stage.
- `app.js` — undress stage state, her piece-by-piece flow and
  lines, mood gate, entry points, brain-prompt note, version.
- `sw.js` — cache `aimmianna-3d-v2.4.84b`.
- `version.json` — 2.4.84 / webBuild 329.
- `test-2.4.84.js` — 50 checks, all passing.
