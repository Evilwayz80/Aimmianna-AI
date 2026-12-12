# Aimmianna 2.4.83 — bikini + leg-markings fix (webBuild 328)

Tony must close her fully and reopen to get 2.4.83. Update over the
top, never uninstall — keys, codes and memories survive. Her memory
is never wiped. Whether her legs are clean and the bikinis look right
is his on-device confirmation; the harness/render checks below are
not phone proof.

Tony sent a screenshot (2026-12-12, iPhone, Skate Park) and asked:
"Is that how the bikini supposed to look and her legs whats all over
legs", then added: "Ok all bikinis do that."

## What was wrong

**The leg markings.** The 2.4.72 fabric detail (weave, dashed stitch
rows and columns, fold shading) exempted only the plain `skin` kind.
But swimsuit, shorts and thigh-high bottoms paint bare SKIN below
the garment — and those skin texels still took the fabric detail,
so dashed stitch lines were drawn all over her bare legs. Every set
with bare legs was affected: **92 sets** (41 swimsuit-bottom,
40 shorts-bottom, 11 thigh-high-bottom), including all 29 bikini
sets. The same shared code paints Summer's and Autumn's swim sets,
so their legs are fixed by the same change.

**The bikini shape.** A bikini top repainted the whole baked tank
top, and the bottom used the one-piece hip box (waist-high coverage
with a straight hem), so a bikini read as a top plus a waistband
with a small tab — exactly what Tony's screenshot showed.

## What shipped

- `pattern()` now tracks skin texels (`onSkin`): swimsuit/shorts
  legs below the garment, thigh-high bare legs and bikini-brief
  outsides are clean skin with no weave, stitching or fold shading.
  Cloth keeps its full fabric detail.
- New overlay marks baked from her real geometry
  (`work/gen-2.4.83-overlays.py`, B-channel codes no existing kind
  reads): B=100 cups + brief coverage, B=80 bandeau band, B=60
  underbust band/straps/back band + brief trim. R, G and A channels
  are byte-identical to 2.4.82; B only gained 0→60/80/100 texels,
  so every existing design (corset lacing, rose, piping, hip box,
  stockings) is unchanged.
- All **29 bikini specs** carry a `bikini` flag (the two bandeau
  sets `bikini: "bandeau"`). Their tops paint only on the cup/band/
  strap marks — two cups with an underbust band, straps and a back
  band (a bandeau band on bandeau sets) — and clean skin elsewhere.
  Their bottoms paint as a bikini brief (new `bikiniBrief` kind):
  lower coverage, leg openings angled up at the sides, alt-colour
  trim. Shaping only applies with the overlay loaded; without it
  the top paints as before rather than erasing.
- One-piece swimsuits, lingerie sets and shorts keep their existing
  coverage — only their legs got clean. The base lingerie look and
  undress floor are unchanged.

## Verification

- `test-2.4.83.js`: 28 passed, 0 failed (version bump, skin-detail
  exemption, brief kind, shaping guards, all 29 flags, affected-set
  counts 41/40/11). `test-2.4.82.js` fails only its 3 superseded
  version-string checks. `node --check` clean on app.js, sw.js,
  outfits3d.js.
- Harness (`work/harness-2.4.83.py`, numpy port of the repaint on
  the real base texture/mask/overlay): front and side filled-
  triangle renders before/after for red_lace_ruffle_bikini (the
  screenshot set), red_scoop_bikini, pink_bandeau_bikini, plus
  lingerie_black_lace, goth_beach and shorts_denim_cutoff controls.
  Before: stitch shading across the legs, tank-top block, waistband
  bottom. After: legs clean skin (clean-skin fraction 0.989–1.000;
  the bikini remainder is brief texels), top outside the cups 99.5%
  skin, cups + band + brief read as a bikini front and side,
  bandeau reads as a band, controls unchanged apart from clean legs.
- Overlay diff vs 2.4.82: R/G/A channels 0 changed pixels; B only
  0→60 (5,004 px), 0→80 (1,055 px), 0→100 (5,287 px) before the
  cup enlargement; final overlay regenerated with slightly larger
  cups and re-verified by the harness.

## Hard rules held

Constitution Rule 1 untouched. Adult side Aimmianna only,
Tony-only, PIN-gated, invisible to guests, suggestive never
explicit. Summer/Autumn content unchanged (the shared skin-detail
fix cleans their swim-set legs too; no guest spec or mark changed).
Emmi excluded everywhere. Base lingerie look + undress floor
unchanged. Guests unchanged. Her own code/brain/rules locked
(Tony+Muse only). She/her, never "it". Memory never wiped.
APP_BUILD mismatch (297) left alone beyond the normal version bump.
No generated pictures; no declined generation retried.

## Honest limits

- Tony must close her fully and reopen to get 2.4.83; update over
  the top, never uninstall.
- Whether her legs are clean and each bikini looks like its picture
  on his phones is his on-device confirmation — the renders here
  are harness checks on the real model, not phone proof.
- Cups, band, straps and brief are texture shaping on her baked
  figure, not new geometry: cup shape follows the baked chest, and
  straps paint only where the baked top has fabric (above its edge
  the source is skin and stays skin). Triangle/string details from
  some pictures (rings, ties, charms) still read through colour,
  trim and the existing bellychain/accent pieces, not new geometry.
- Summer's and Autumn's bikini tops keep their previous full-top
  rendering (their overlays have no cup marks); their legs are
  clean. Shaping theirs would need marks baked from their models.

## Files changed

- `outfits3d.js` — skin-texel fabric-detail exemption, `bikiniBrief`
  kind, bikini top/bottom shaping + brief claim + spill guard,
  `bikini` flags on 29 specs.
- `assets/models/corset-overlay.png` — bikini cup/band/brief marks
  added (B channel only).
- `app.js` — version string 2.4.83 only.
- `sw.js` — cache `aimmianna-3d-v2.4.83b`.
- `version.json` — 2.4.83 / webBuild 328.
- `test-2.4.83.js` — 28 checks, all passing.
