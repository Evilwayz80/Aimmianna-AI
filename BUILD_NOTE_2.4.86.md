# BUILD NOTE — Aimmianna 3D v2.4.86 (webBuild 331)

Date: 2026-12-12. Tony's screenshots (21:14 EST): the Wardrobe big
preview showed the outfit's flat product picture (black lace set on
white) pasted over her portrait, with only her eyes and lips peeking
above it.

## Cause

`lookLayers()` used the outfit's catalogue picture (`o.file`) as the
portrait base, then blended hair and makeup over it through figure
masks. That is right for the 22 outfits whose picture IS a render of
her wearing it. The other 160 catalogue pictures are Tony's flat
product photos (nobody in them — his standing wardrobe rule), so the
preview pasted the product photo over her body and the face-mask
layers left her eyes and lips showing above the picture's top edge.

## Fix — she wears it in the preview

- Product-picture outfits are now painted onto her own portrait
  figure (`assets/figure/aimmianna_human_fullbody.png`) with the same
  `OUTFIT_3D` recipe her 3D figure wears: top/bottom/shoes colours,
  patterns (plaid, stripes, knit, lace, fishnet, corset, cardigan,
  piping, check, roses/moons/bows scatter, sequin, tattered,
  velvet/satin/leather sheen), chest graphics (skull, moon, star,
  rose, wings, paw, butterfly), sleeves on knit/cardigan/leather/
  plaid/tattered tops and hoodie/sweater/flannel/jacket outfits,
  bottoms (pants, ripped with skin patches, cargo pockets, shorts,
  striped/thigh-high legs, skin), bikini cups + straps and bandeau
  band, bra tops and one-pieces, briefs with angled leg openings,
  skirts (mini/knee/gown/sarong, folds, plaid/lace/stripes/studs
  patterns, trims, sheer, chain, underlayer), boots (thigh-high,
  knee, platform, chunky, sneaker, heel, fuzzy, sandals), choker,
  collar, belly chain, flashlight. Her shading is kept (mask values
  carry her folds), skin is her skin tone with leg light, and a
  waistband strip fix stops her old tank hem showing as a pink line
  at the waist.
- Painting masks are measured from her portrait figure and shipped
  as `assets/portraits/portrait-masks.png` (R top / G bottom /
  B shoes, value = shading) and `portrait-arms.png` (sleeves),
  precached in the service worker.
- The 22 her-render outfits (outfit01–24 family: goth_velvet_dress,
  grunge_flannel, pastel_goth, dark_hoodie, burgundy_dress,
  cozy_knit, streetwear, goth_corset, lounge_satin,
  violet_velvet_dress, crimson_emo_hoodie, purple_grunge_flannel,
  violet_corset_gown, lilac_pastel_goth, midnight_plum_dress,
  oxblood_knit, violet_rose_streetwear, gold_trim_satin,
  witch_moon, vampire_gown, goth_beach, ghost_hunter) keep their
  render as the base, untouched — classified by head-region match
  against her figure (diff < 90 vs > 195 for product photos).
- Hair colour and makeup stacking is unchanged and now stacks on
  the painted figure exactly as it did on the renders.
- The flat product picture stays available as the small
  "The picture" view under the preview (caption names the outfit,
  tap "See the picture bigger" to enlarge) and on the closet cards.
- The carousel's centre card (the try-on) now mirrors her preview —
  her wearing it — instead of the product picture; side cards keep
  their pictures. The try-on mini, the care-studio portrait, and
  the wardrobe-portrait avatar all use the same fixed compose
  (`world.setLook` gets a figure-aligned canvas again).
- If the painting files ever fail to load, she shows as herself in
  her usual look and the panel says so plainly — the product photo
  is never pasted over her as a fallback.

## Verification

- `test-2.4.86.js`: 66 passed, 0 failed — version, cause/fix wiring,
  coverage (182 outfits = 22 renders + 160 painted, every painted
  outfit has a spec with top/bottom/shoes colours), pattern/glyph
  coverage, picture view, every preview surface, hard rules.
  Prior suites (2.4.85/2.4.84) fail only their superseded version
  checks. `node --check` clean on app.js/sw.js.
- Full audit render of all 160 painted outfits (JS-mirrored logic):
  her face region unchanged on every one, torso/legs change on
  every one, no product-photo white block on any — 0 fails.
  Contact sheets eyeballed across bikinis, bandeau, lingerie,
  one-piece, skirts, gowns, sarong, cargo, ripped, stripes,
  cardigan, hoodies, graphics.
- Deployed via Contents API; every file's local `git hash-object`
  verified equal to the GitHub SHA on read-back. Live
  `version.json` checked after deploy (Pages lag allowed).

## Hard rules held

Constitution Rule 1 untouched. Adult side Aimmianna only, Tony-only,
PIN-gated, invisible to guests, suggestive never explicit (painted
bikinis/lingerie stay covered exactly as her 3D figure wears them).
Base lingerie look and undress floor unchanged — her base set now
also paints onto her portrait instead of showing its product photo.
Summer/Autumn unchanged. Emmi excluded everywhere. Guests unchanged.
Her own code/brain/rules locked (Tony+Muse only) — the painter reads
her outfit recipes, it does not change them. She/her throughout.
Her memory never wiped. APP_BUILD mismatch left alone beyond the
normal version bump. No generated pictures; no retrying declined
generation; wardrobe picture rules stand (only nobody-in-them
pictures wired, unchanged).

## Honest limits

- Tony must close her fully and reopen to get 2.4.86; update over
  the top, never uninstall. If she still shows an older number,
  wait a bit and reopen again.
- Whether the preview reads right on his phone is his on-device
  confirmation — the harness and audit renders prove the code and
  the painting, not phone feel.
- The painted portrait follows her outfit recipe (colours, pattern,
  shape) the same way her 3D figure does; fine product details
  (exact lace weave, ring/chain hardware, tee print artwork) read
  through colour, pattern and glyph, and the product picture itself
  stays one tap away in "The picture" view.
- Skirts and cups are painted shapes on her portrait figure, not
  new portrait renders; the 22 rendered outfits keep their real
  renders.
