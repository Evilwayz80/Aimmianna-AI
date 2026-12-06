# Aimmianna 3D — Build Note 2.4.49 (webBuild 290)

## What Tony reported (2026-12-06, screenshot 08:04 EST)

Aimmianna in the bedroom wearing her bathing suit. Three asks, which grew
into a full wardrobe expansion for all three girls:
1. Bedroom clothing — adult, mature, 18+.
2. More mini skirts with goth details and sexy appeal.
3. Her wardrobe issues worked out if possible.

Then, in order: arms still crossed; wardrobe not looking as its picture;
base must be plain skin; more bathing suits in the black one's style;
lingerie (proper bra-and-panties, lace, black main + dark red / deep
purple); 420 breaks richer + longer, with a bong / big blunt prop;
all three girls get the upgrade (Summer high-class goth emo princess,
Autumn modern mom / chic alt); adult 18+ items extended to Summer and
Autumn too ("Theirs can be adult mature 18+ we are all adults" — Tony's
explicit override of the old Aimmianna-only limit, wardrobe items only);
more skirts, short shorts, revealing outfits, more tops (crop,
off-shoulder, lace, mesh, corset); dress-up-game direction (more
selection, more colours, more styles, shoes matching pictures exactly);
makeup / hair dye / accessories for all three; purses and bags; more
shoes (boots, slides, tennis, heels), dresses, mini skirts, tight
shorts, short revealing tops; bikinis; jewelry (necklaces, chokers,
earrings, rings, bracelets, belly chains); emo / grunge / alt / goth
throughout; Summer polished glam luxe, Autumn modern with goth/emo/alt
mixed in; wide variety, more collections, not just more of the same.

## Diagnosis

### The outfit in the screenshot is goth_beach (outfit23)
Spec was `top: ["#0d0c0f","corset","#0d0c0f"], bottom: ["skin"],
shoes: ["#121014"], skirt: { len: "sarong", ... }`. Picture
(`assets/outfits/outfit23_goth_beach.webp`): black one-piece lace-up
swimsuit, sheer black sarong knotted at her left hip (mid-thigh), black
platform sandals with ankle straps, arms at sides.
Mismatches: (a) one-piece bottom missing — bottom was `["skin"]`, so her
hips were bare skin; (b) sarong too long and opaque (`LEN.sarong` was
0.2 = mid-shin, no sheer) vs the picture's sheer mid-thigh wrap;
(c) shoes are black boots (baked geometry, repaint only) vs the
picture's platform sandals — not fixable by repaint; (d) the corset
lacing column does render on the beach top (visible in the harness
render). Pose code and beach spec unchanged since 2.4.38 / 2.4.45, so
these are live bugs in main, not cache artifacts — Tony still needs
close + reopen to see any fix (Safari cache).

### Arms — ROOT CAUSE: the sideways-raise axis was backwards
The old comment in world3d.js said `[1,0,0]` = sideways raise and
`[0,0,-1]` = forward swing. That is BACKWARDS. FK probing on the real
GLB (idle clip, same local-space composition as the app's
`bone.quaternion.multiply(poseQ)`): rotating the R upperarm about local
`[1,0,0]` by +0.5 moves the hand from x=-0.107 to x=+0.006 (INWARD
across the chest); +1.0 → +0.100; +1.5 → +0.153. The L arm about
`[-1,0,0]` mirrors it. So a positive local-X turn swings the upper arm
INWARD across the body, not outward. `[0,0,-1]` on the upperarm is the
true raise (hand stays on its own side, rises and moves forward).
Consequence: EVERY upperarm pose using `[1,0,0]`/`[-1,0,0]` with
positive angles crossed the arms. Reducing the angles was the wrong
fix — cheer at 1.5 still crossed (gap -0.234) because the axis itself
is inward. The fix is to FLIP the axis: R `[-1,0,0]`, L `[1,0,0]` for
outward-intent poses. 9 poses flipped (cheer, excited, happy, hips,
sad, skate, stretch, wave, workout — workout is the one in Tony's
screenshot). Hug and heart keep the inward axis on purpose (hands are
meant to meet). FK check 2.4.49: PASS — all 20 poses open, 0 swaps.
Guest figures use their GLB idle clip only, no POSE_BONES — nothing to
fix for guests. Summer's arms hang still at her sides (separate fact).

### Base — flat shade, not blur
The repaint's `shade` came from the baked garment's luminance, so the
baked tank top's folds/ribbing/frill hem showed through every outfit
as a ghost (goth_beach ghost deviation 16.53 source-mode). Blur does
NOT fix it (10.23–15.59 — the ghost is broad luminance shape, not fine
texture). Decision: FLAT shade (shade = 1.0). Ghost deviation 0.00.
Pattern kinds still give fabric texture (velvet/satin/knit shine) and
mesh lighting gives form. The frill at the waist is the MASK's shape
(the top region's bottom edge follows the baked tank-top hem), not
luminance — flat shade does not remove it; the swimsuit's hip coverage
is what covers it. The base is still the baked clothed texture
underneath (a true skin-base texture would need a new GLB export), but
with flat shade + the hip claim, no base clothing shows through any
outfit: skin shows where the outfit leaves skin bare, and the outfit
covers where it covers. Verified by harness renders (see below).

### Overlay rasterization — triangle-fill + corner tolerance
The overlay generator point-sampled (nearest 6/20/60 triangle
centroids in UV space). On this shattered atlas the islands are so
small that a grid point at a triangle corner can fall just outside its
own triangle's footprint and never be claimed — 24% of the
front-centre pelvis texels came out A=0, which left the swimsuit's
hips mottled black-and-skin. Fixed two ways: (1) triangle-FILL
rasterization (fill each triangle's UV footprint, first triangle
wins); (2) barycentric tolerance -0.15 (not -0.02) so corner texels
are claimed without reaching a neighbouring island. Front-centre
pelvis A=0 dropped 21 → 5; hip coverage 12,738 → 19,742 px
(Aimmianna). R/G/B channels match the 2.4.45 originals (the lacing,
bodice, rose and piping marks are unchanged in position).

### The swimsuit's leg opening — a trap, avoided
The bottom mask region is the FULL legs (the baked bottoms are
full-length leggings, 0.0% skin). Painting the whole bottom region
for a swimsuit makes black tights, not a swimsuit (tried, reverted).
The swimsuit/shorts kinds paint ONLY the hip box (overlay A=64) with
the base colour and the trim band (A=32) with the alt colour; every
other bottom-region texel is bare skin. The hip box is the pelvis
(|x| < 0.14, y -0.10 to 0.08, rising to 0.14 at the ribcage sides
where the tank top's hem is a scoop, so the one-piece has no skin gap
at the waist sides; front-centre stays at 0.08 so a bikini / crop top
keeps a bare front midriff). Verified by pixel-tracing the render:
pelvis centre (350,500) samples a black texel (A=64); the thigh
below the hip box samples skin.

## What changed

### outfits3d.js
- Flat shade in `buildOutfitTexture` (shade = 1; `MEDIAN` now unused
  in JS, kept as a declared const). Hip-claim: overlay read moved
  before the region lookup; when the bottom kind is swimsuit/shorts,
  overlay A 64/32 texels join the bottom region and the isSkin skip is
  lifted for them.
- New `pattern()` kinds `swimsuit` (satin sheen; hip → base, trim →
  alt, else → SKIN) and `shorts` (leather sheen; same coverage).
- `LEN.sarong` 0.2 → 0.33 (mid-thigh); spec `sheer` already flowed as
  skirt opacity.
- New `clothPatternMaterial(kind, base, alt)` (plaid/stripes/check/
  lace/studs canvas textures) + skirt `pattern`/`patternAlt`/`chain`
  support in `buildGarments`; new accessory pieces `choker` (torus at
  neck), `necklace` + pendant, `bellychain` (torus at waist),
  `bag` (box at hip; styles studded/chain/backpack/tote; chain style
  adds a diagonal strap cylinder).
- goth_beach fixed: bottom `["#0d0c0f", "swimsuit", "#1a1512"]`,
  skirt `{ len: "sarong", color: "#121014", folds: 10, sheer: 0.55 }`.
- 23 new Aimmianna specs in `OUTFIT_3D` (CODE-READY, NOT catalogued —
  see "Wardrobe pictures" below): bedroom 3 (bedroom_satin_slip,
  bedroom_crimson_cami, bedroom_violet_robe), goth mini skirts 4
  (mini_plaid_goth, mini_leather_stud, mini_lace_trim,
  mini_chain_goth), swim one-piece 3 (swim_crimson_lace,
  swim_violet_chain, swim_black_mesh), bikinis 2 (bikini_black_lace,
  bikini_crimson_chain), lingerie 3 (lingerie_black_lace,
  lingerie_crimson, lingerie_violet), short shorts 3
  (shorts_denim_cutoff, shorts_leather, shorts_plaid), revealing tops
  3 (top_crop_goth, top_offshoulder, top_mesh_goth), dresses 2
  (dress_goth_mini, dress_violet_mini).

### world3d.js
- POSE_BONES: 9 poses axis-flipped (see Arms above); header comment
  corrected; FK PASS.
- Summer `midnight_swim` bottom fixed to the swimsuit kind (same
  missing-bottom issue as goth_beach).
- Summer: 23 new outfits (bedroom 3, swim 3, bikinis 2, lingerie 3,
  minis 4, shorts 2, tops 3, dresses 3); shoes +4 (goth_slides,
  tennis_goth, stiletto_heels, platform_boots); makeup +4
  (smoky_plum, crimson_glam, violet_doll, goth_gloss); dye +3
  (solid_crimson, solid_violet, plum_black); nails +2 (nails_plum,
  nails_crimson_glitter); NEW `extras` list (12: none, black_choker,
  spike_choker, silver_necklace, gold_necklace, belly_chain,
  studded_bag, chain_bag, mini_backpack, goth_hoops, spike_bracelet,
  full_glam) each with a `pieces` object; `applySummerWardrobe`
  merges outfit accessories + picked extras into the spec.
- Autumn: 17 new outfits (bedroom 2, swim 2, bikinis 2, lingerie 2,
  skirts 3, shorts 2, tops 2, dresses 2); shoes +3 (slides, tennis,
  platform_boots); hair +2 (low_pony, half_up); extras gained
  `pieces` (cross_necklace → necklace, tote_bag → bag, all_extras →
  necklace + bag; gold_hoops/sunglasses recorded only) + 4 new
  (black_choker, belly_chain, studded_bag, chain_bag);
  `applyAutumnWardrobe` now passes Autumn's overlay and merges
  outfit accessories + picked extras.

### app.js
- `VERSION` "Aimmianna 3D v2.4.47" → "Aimmianna 3D v2.4.49";
  `APP_BUILD` 288 → 290. (2.4.48 shipped with app.js still saying
  2.4.47 / build 288 while version.json said 289 — the in-app update
  check would always say an update is available. Fixed here.)
- Aimmianna makeup/hair shade-variants (portrait reuses the closest
  existing picture file; the 3D figure gets the exact colour):
  HAIRS +3 (solid_plum, solid_burgundy, black_purple), LIPSTICKS +3
  (blood_red, plum, crimson_gloss), EYESHADOWS +3 (plum_smoky,
  crimson_smoky, silver_glitter), BLUSHES +2 (deep_rose, plum_blush),
  FOUNDATIONS +2 (porcelain, warm_tan).
- Summer extras UI: `["extras", "Extras — pick one:"]` added to
  `SUMMER_WARDROBE_KINDS`; "extras" added to
  `summerWardrobeSummary`; `extras: "none"` added to freshState
  `summerWardrobe`.

### index.html / sw.js / version.json
- index.html: Summer Extras section (`summerExtrasList`) after the
  Tan section, with a help line explaining earrings/bracelets are
  saved and shown in the panel but too small to read on the figure.
- sw.js cache name `aimmianna-3d-v2.4.48` → `aimmianna-3d-v2.4.49`.
- version.json: webVersion 2.4.49, webBuild 290.

### Overlays (assets/models/)
- `corset-overlay.png` (Aimmianna), `corset-overlay-summer.png`,
  NEW `corset-overlay-autumn.png` (Autumn's first overlay) —
  regenerated with the triangle-fill rasterizer. Aimmianna R/G/B match
  the 2.4.45 originals; hip 64: 19,742 px, trim 32: 3,256 px.
  Summer hip 8,377 + trim 1,859. Autumn hip 8,643 + trim 1,398.
  Stocking marks preserved (thigh-highs still win in the overlap).

## Wardrobe pictures — BLOCKED (do not retry)
The media image tool declined TWO image-generation requests in this
session: (1) a 2×2 contact sheet of the same girl in four outfits
including a black satin slip nightdress, a black lace-trim bikini and
a black lace bra-and-panties set; (2) a 2×2 sheet of four
fully-clothed non-adult outfits (plaid mini, leather mini, denim
cutoffs, mesh crop top), both using
`assets/outfits/outfit23_goth_beach.webp` as the identity reference.
Both returned `integrity_check_failed`. Per the tool instruction
received, do not retry or rewrite these requests, and do not route
around the block with exec, curl, another tool, or an invented
endpoint. The picture pipeline via the image tool is closed for this
build.
Consequence: Aimmianna's 23 new outfit specs are built in `OUTFIT_3D`
and harness-verified on the 3D side (code-ready), but they are NOT in
the pickable `OUTFITS` catalogue (each entry needs a `file` picture;
a missing file falls back to the base figure + an error message).
They become pickable the moment pictures exist (Tony supplies them,
or the picture route is retried as a new request). Summer/Autumn
expansion is fully pickable (their UI is text-card based, no picture
files). A 3D-render-as-picture fallback was considered and rejected:
the portrait compose draws the picture as the whole figure, and the
software renderer produces a gray-background mannequin render (no
hair/wings/skirt geometry) in different framing — it would look wrong
as a portrait.

## Verification (harness-2.4.49.py, fk-check-2.4.49.py)
- Full flat-mode run: **11 passed, 0 failed** — all 47 Aimmianna +
  41 Summer + 31 Autumn + 13 Tony specs repaint without throwing;
  2.4.45 regressions hold (corset strands dark not red, eyelets
  metallic, streetwear rose alt red, thigh-high stocking dark, legs
  below stocking skin); beach fix verified (hips black swimsuit, legs
  skin, trim band exists); Summer midnight_swim verified (hips
  covered, legs skin). Ghost deviation goth_beach: source 15.52,
  flat 0.00, blur 14.61.
- FK check 2.4.49: **PASS** — all 20 poses open, 0 swaps (cheer
  +0.581, stretch +0.611, happy +0.536, excited +0.550, workout
  +0.475, skate +0.531, hips +0.330, sad +0.303, wave +0.316).
- Renders viewed: goth_beach (one-piece, sheer sarong is runtime
  geometry — needs on-device check), swim_crimson_lace (crimson
  one-piece, pelvis covered), lingerie_black_lace (identical 3D spec
  to goth_beach — black corset + black swimsuit + choker; the
  renderer does not draw the choker), shorts_denim_cutoff (denim
  blue pelvis), bedroom_crimson_cami, mini_plaid_goth. Pixel-traced:
  pelvis centre samples a black texel (A=64); thigh below the hip box
  samples skin; the inner-thigh darkening is lambertian shading, not
  a bug.
- `node --check` passes on outfits3d.js, world3d.js, app.js.

## 420 breaks — FLAGGED for 2.4.50 (not in this build)
Scope, already mapped: `smoke420` routine (app.js) runs at hours
[10, 13, 16, 19, 21], spot "yard_center", pose "smoke" (right arm
already raises to her face — a smoking pose). What's missing: (1) a
goth bong / big blunt 3D prop (build like the weapons in
`buildWeapon`, attached to her right hand, shown only during the
smoke pose); (2) a smoke particle effect (the room already has an
incense smoke system to reuse); (3) a longer smoke420 duration (the
routine entries carry no duration field — the runner's default
applies; extend smoke420 specifically). No other routine timing
touched.

## Honest limits (unchanged / new)
- Aimmianna's ankle can poke ~1–6 cm past floor-length gown / beach
  sarong hems at stride extremes while walking.
- Sheer lace sleeves can't be painted (repaint `isSkin` preserves
  skin; sleeves sit over bare arms).
- Summer's ballgown chains and rose-thorn embroidery still unfixed,
  awaiting Tony's call.
- White/light shoes read as light grey, not pure white (repaint shade
  darkens light colours over near-black source).
- Shoe shapes are baked boots — platform sandals / heels / slides
  shapes cannot be matched on the 3D figure (colour and pick show).
- Aimmianna's 23 new outfits are code-ready but NOT pickable until
  wardrobe pictures exist (picture route blocked — see above).
- Earrings / rings / bracelets cannot render on the 3D figure (too
  small); recorded and shown in the panel only for Summer/Autumn.
- A crop top cannot currently show a bare midriff on the FRONT
  (the top mask region is painted wholesale; the hip box's
  front-centre top stays at y=0.08 so a bikini/crop keeps a bare
  front midriff only where the bottom kind leaves it — in practice
  the top paints the whole torso). Mini-skirt legs under the skirt
  are painted by the bottom spec, not by the base.
- Shorts read as hot-pants length (the baked bottoms only reach the
  upper thigh); longer cutoffs would need a lower hem mark.
- Bikinis vs one-pieces differ only by contrasting top/bottom
  colours (top mask covers the full torso).
- The sarong is runtime skirt geometry — its length/sheer needs
  Tony's on-device check (the harness renderer does not draw skirts).
