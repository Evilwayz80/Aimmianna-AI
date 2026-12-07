# Aimmianna 3D — BUILD NOTE 2.4.54 (webBuild 295)

## What shipped
- **15 NEW pickable outfits (outfit60–74), Aimmianna only, from Tony's
  supplied pictures.** All 37 reference images were on disk in
  `~/workspace/user/files/`; every picture below was cropped from
  Tony's files with PIL to 768×1190 `.webp` and VIEWED before wiring.
  No image-tool generation was used (none was needed — and the tool
  had declined every wardrobe-picture request in 2.4.49/2.4.53).
  Each new spec lives in `OUTFIT_3D` (outfits3d.js) and in the pickable
  `OUTFITS` catalogue (app.js, `isNew: true`), with an `OUTFIT_STYLE`
  entry. Slots outfit25–59 were NOT reused for any new spec.
- **The honest result on the 35: 0 of 35 now pickable.** None of the
  usable adult images shows a bedroom slip, bikini, lingerie set,
  swim one-piece, or the specific minis/shorts/tops/dresses in the
  2.4.49 batch (outfit25–47) or the 2.4.53 batch (outfit48–59). The
  35 stay code-ready and unpickable; outfit25–59 stay RESERVED and
  empty. The harness asserts all 35 are still absent from the
  `OUTFITS` catalogue (35 checks, all passing).

## File → slot mapping (all 768×1190 .webp in assets/outfits/)
| File | Slot | Spec | Picture crop (fractions of source) |
|---|---|---|---|
| 107097_5_lqcr.jpg (Catalina, stated age 29) | outfit60_catalina_goth | catalina_goth: black crop top + long sheer black gown skirt + white boots, choker | main full-body panel x 0.34–0.62, y 0.02–0.92, contain-fit on dark #0d0c0f canvas |
| 107086_14_4qsi.jpg (Yuna, stated age 20) | outfit61_yuna_cardigan | yuna_cardigan: lavender cardigan + black mini + black boots | left main panel x 0.13–0.30, y 0.095–0.96, contain-fit |
| 107083_15_1m6a.jpg (Ayaka Kurogami, stated age 19) | outfit62_ayaka_mini | ayaka_mini: black sleeveless top + black pleated mini, red trim + black boots | main panel x 0.215–0.58, y 0.07–0.99, contain-fit |
| 107075_27_zbvq.jpg (Wednesday Addams flat lay) | outfit63_wednesday_addams | wednesday_addams: black pinstripe corset + white collar + black pleated mini | portrait window over central costume x 0.30–0.73, y 0.01–0.99, contain-fit |
| c26ec50f-…-1_all_4629_34_aa1r.jpg (pink Lil Peep hoodie) | outfit64_lil_peep_hoodie_pink | lil_peep_hoodie_pink: pink knit hoodie + black pants | front view (left hoodie) x 0.00–0.50, y 0.02–0.98, contain-fit |
| c26ec50f-…-1_all_4630_35_pev1.jpg (black Lil Peep hoodie) | outfit65_lil_peep_hoodie_black | lil_peep_hoodie_black: black knit hoodie + black pants | front view (left hoodie) x 0.00–0.515, y 0.005–0.98, contain-fit |
| c26ec50f-…-1_all_4632_36_tyht.jpg (black winged-skull Lil Peep hoodie) | outfit66_lil_peep_hoodie_wings | lil_peep_hoodie_wings: black knit hoodie + black pants | whole image x 0.04–0.96, y 0.09–0.91 (inside the listing's checker border), contain-fit |
| 107089_9_7xwy.jpg (Nu-Goth lineup) fig 1 | outfit67_nugoth_f1_ruffle_mini | nugoth_f1_ruffle_mini: black ruffle mini dress + cardigan + black thigh-highs, choker | x 0.00–0.172, y 0.01–0.99, contain-fit |
| 107089_9_7xwy.jpg fig 2 | outfit68_nugoth_f2_band_tee | nugoth_f2_band_tee: black band tee + black shorts | x 0.19–0.295, y 0.01–0.99, contain-fit |
| 107089_9_7xwy.jpg fig 6 | outfit69_nugoth_f6_witchcraft_tee | nugoth_f6_witchcraft_tee: WITCHCRAFT tee + black shorts | x 0.72–0.825, y 0.01–0.95, contain-fit |
| 107089_9_7xwy.jpg fig 7 | outfit70_nugoth_f7_lace_corset | nugoth_f7_lace_corset: black lace corset + ruffle mini + black thigh-highs, choker | x 0.845–0.99, y 0.01–0.99, contain-fit |
| 107077_22_24io.jpg (Gothic Bottom Wear) Ruched Maxi Skirt | outfit71_skirt_ruched_maxi | skirt_ruched_maxi: black crop top + ruched black maxi skirt | row1 col4 x 0.735–0.985, y 0.095–0.335 (label excluded), direct resize |
| 107077_22_24io.jpg Layered Tulle Skirt | outfit72_skirt_layered_tulle | skirt_layered_tulle: black crop top + layered black tulle skirt | row2 col3 x 0.495–0.73, y 0.38–0.62 (label excluded), direct resize |
| 107077_22_24io.jpg Wrap Skirt | outfit73_skirt_wrap | skirt_wrap: black crop top + black wrap maxi skirt | row3 col1 x 0.015–0.25, y 0.665–0.905 (label excluded), direct resize |
| 107077_22_24io.jpg Asymmetrical Skirt Pants | outfit74_skirt_asym_pants | skirt_asym_pants: black crop top + asymmetrical black skirt over black pants | row1 col2 x 0.255–0.49, y 0.095–0.335 (label excluded), direct resize |

Crop notes: character-sheet panels are far narrower than the 768/1190
target (aspect ~0.2–0.36), so they are contain-fit onto a dark
`#0d0c0f` canvas — never stretched. Grid panels are already ~0.65
aspect, so they resize directly. Every crop was viewed; the final
windows above are the versions that passed (earlier windows leaked
title text, neighbouring panels, or the TikTok watermark and were
re-cut — see "Crop iterations" below).

## Flagged specs — decisions
- **Catalina long/maxi skirt: BUILT.** The flag asked whether a
  long/maxi skirt length can render faithfully. Yes: `LEN.gown` is
  floor length (already used by goth_corset / vampire_gown) and
  `sheer` is an established skirt option (bedroom slips). The spec
  uses `len: "gown", sheer: 0.55`. What does NOT render: the thigh
  straps (no strap piece), the bare midriff (the top paints the whole
  torso — standing limit), and the white/red boots (shoes are a
  single-colour repaint; white reads light grey, as the harness
  render shows).
- **Psyche pink coat: SKIPPED (spec + picture).** Her pink coat
  dominates the main panel — it drapes over her shoulders and flows
  to the floor on both sides. There is no coat garment kind, and any
  full-body crop shows the coat as the outfit. Wiring it would break
  the wardrobe rule (pick a picture, she looks like that picture),
  so the spec `psyche_pink` was not built and no picture was made.
  File 107078_23_xwyq.jpg unused.
- **Lil Peep hoodies: BUILT (all three).** The flag asked whether a
  hoodie top can be specced faithfully, checking outfit04
  dark_hoodie. Yes: outfit04 is `top: ["#141216", "knit"], bottom:
  ["#478a5c"], shoes: ["#121014"]` — a knit top + pants bottom +
  shoes. All three Lil Peep specs follow that exact pattern (pink /
  black knit top, black pants, black boots). The hoodie prints are
  not renderable on the 3D figure (same as the existing hoodies —
  outfit04's bat logo doesn't render either); the picture carries
  the print. `lil_peep_hoodie_black` and `lil_peep_hoodie_wings`
  share one 3D spec (different pictures, different prints).
- **Grid pants panels: REFERENCE-ONLY, no specs.** The 8 pants
  panels (Wide Leg, Lace Up, Cargo, Fishnet Flares, Cutout, Harem,
  Strap Detail Flares, Velvet Bell Bottoms) were not built — the
  task's flag left them reference-only, and the one hybrid panel
  built (Asymmetrical Skirt Pants) is a skirt spec, not a pants
  spec. Asymmetry itself does not render (skirts are symmetric); a
  knee skirt over a black pants bottom carries the layered look.
- **Nu-Goth figure 5: SKIPPED (spec + picture).** The "Nu-Goth"
  title text ends across her blue plaid mini and the `@ashley.grace`
  watermark sits at the bottom of her figure; no text-free window
  keeps the outfit (the text sits ON her skirt). Figures 3 and 4
  were skipped for the same text reason, as assigned. Figures 1, 2,
  6, 7 built — 4 of the 5 assigned, 3 of them (1, 2, 6) only after
  re-cutting to measured figure boundaries (see below).

## Skipped files — exact reasons (never used as a picture)
- **107096_4_7q0u.jpg (Elyra Veyne) — EXCLUDED, stated age 17.**
  Not touched for pictures at all.
- **107084_16_3q6e.jpg (Yuki Hanamichi) — EXCLUDED, stated age 14.**
  Not touched for pictures at all.
- **107078_23_xwyq.jpg (Psyche) — skipped per the coat flag above.**
- **107089_9_7xwy.jpg figures 3, 4 — "Nu-Goth" text overlays them.**
  Figure 5 — text across her skirt + watermark (above).
- **107081_20_tef9.jpg — byte-identical duplicate of 107081_19**
  (same sha256); skipped as duplicate.
- **Age unstated on the sheet, so not usable:** 107100_0 Spectra
  (galaxy bodysuit, no spec match anyway), 107099_1 school-uniform
  girl (school uniform, reads under 18), 107098_2 Noah sheet
  (includes school-uniform + lingerie/bikini panels on one sheet —
  no panel cropped), 107095_3 Vampiric Bloodhound, 107094_6 purple
  ghostly girl (long gown, no spec match), 107092_8 black robot nun
  (habit, no spec match), 107090_10 Monster High-style doll
  (teen-coded doll), 107088_12 black gothic dress girl in rain
  (long gown, no spec match), 107082_18 Butterfly Fairy,
  107081_19_t91n.jpg black lace corset woman, 107080_21 Reina (red
  hair, no age on sheet), 107079_24 Yuri-hyeon, 107072_30 Lilith
  (Arabic sheet, age unknown), 107070_31 Vaelira Nocteris (no age
  field on sheet).
- **Real-person photos — never her pictures:** 107093_7 crop-top
  woman, 107091_11 woman in white lolita dress in coffin,
  107087_13 black vinyl corset gown cathedral, 107085_17 mirror
  selfie, 107076_25 parking-garage corset, 107074_26 Gucci set,
  107071_28 second mirror selfie, 107073_29 tube-top street,
  107068_33 black mesh top + ruffled skirt.
- **107069_32 platform boots product photo — boots only; no
  shoes-only spec exists and baked boot shapes can't change.
  REFERENCE-ONLY for boot style.**
- **Reference-only (outfit inspo, never a picture):** Noah casual
  outfits, Bloodhound chain mini, file 7 crop + leather shorts,
  Monster High pink/black corset mini, rain-girl long black gown,
  mirror selfies (denim cutoffs + crop — specs already exist),
  corset-woman lace corset + ruffle mini, Reina black cami + white
  overshirt + shorts, Yuri-hyeon off-shoulder corset + shorts,
  parking-garage corset + ruffle mini + fishnets, Lilith corset mini
  dress, Vaelira lace lingerie set, platform boots, mesh-top tiered
  ruffle skirt.

## Crop iterations (why the final windows differ from the first pass)
The parent-assigned windows were the starting point; every crop was
viewed and re-cut where it leaked text or a neighbouring panel:
- Catalina: first window (x 0.30–0.62) leaked the portrait panel's
  hair/earring at top-left and the bottom strip's clock + "Saru…"
  text. Final x 0.34–0.62, y 0.02–0.92. Residual: a small pink-hair
  sliver at the top-left corner (reads as her own hair — same colour
  and flower accessories) and her left boot is ~75% in frame; no
  rectangle keeps the boot fully while excluding the portrait.
- Yuna: first window (x 0.02–0.36) included the "Yuna" title, side
  text blocks, and the EXTRA face panel. Final x 0.13–0.30, y
  0.095–0.96. Residual: her hair's left edge and the cardigan's left
  flare are trimmed at the frame edge; face and outfit complete.
- Ayaka: first window (x 0.14–0.58) leaked the left info column
  ("Kurogami", "Shadow Manipulation", …). Final x 0.215–0.58, y
  0.07–0.99 — re-cut four times, one letter-fragment at a time,
  until no text remained. Residual: her right arm's outer edge is
  trimmed; outfit complete.
- Wednesday: the wide window (x 0.10–0.75) included the "styled by
  Jenae Monroe / SEXY Wednesday Addams COSTUME" text, so the
  text-free window (x 0.30–0.73) was used. It shows the corset,
  white collar, and pleated mini fully; the platform shoes and left
  sleeve sit outside it (the text block overlaps them). Spec shoes
  stay plain black boots.
- Pink hoodie: tightened x1 0.52 → 0.50 to drop the back view's
  sleeve print at the right edge. Black hoodie: x1 0.49 cut the
  final P of "LIL PEEP", 0.52 leaked the back view — 0.515 keeps the
  print complete with only a thin same-hoodie sliver at the edge.
- Winged-skull hoodie: the listing's transparency-checker border
  needed three tightenings (final x 0.04–0.96, y 0.09–0.91) before
  the checker was gone from all four edges. The print text on the
  hoodie ("WAR ZONE IN MY MIND", etc.) is garment print, not an
  overlay.
- Nu-Goth: figure boundaries were measured from the dark-pixel runs
  (heads/legs/boots bands) because the figures overlap — f1's right
  boot and f2's left arm share x-range at different heights. Final
  splits (f1 0.00–0.172, f2 0.19–0.295, f6 0.72–0.825, f7
  0.845–0.99) keep each figure whole with no neighbour leaking in;
  f6's y1 is 0.95 to cut the `@ashley.grace.nicole` watermark (f7's
  window misses it entirely).
- Grid: panel bounds from the 4×3 grid under the ~8% title header;
  each crop excludes the label band at the panel bottom. All four
  panels verified label-free.

## Known approximations (picture vs 3D figure)
- Hoodie / tee prints never render on the 3D figure (knit top is a
  flat colour + weave). The picture carries the print. Same standing
  limit as outfit04/12/13.
- `nugoth_f2` / `nugoth_f6` share one 3D spec (black tee + black
  shorts); the fishnet thigh-highs in both pictures cannot render
  together with shorts (one bottom kind only). Shorts win as the
  bottom garment.
- `nugoth_f1` / `nugoth_f7` use the solid `thighhigh` bottom kind —
  the fishnet weave on the legs does not render.
- `wednesday_addams` white collar DOES render (the `collar` piece,
  as on vampire_gown, in `#e8e8e8`). The pinstripe on the corset
  does not render (corset kind is a solid + lacing).
- `skirt_layered_tulle`: opaque tiers end at the knee but sheer
  tulle continues to mid-calf; `knee` is the closest available
  length below `gown`, with sheer 0.4 carrying the tulle read.
- `skirt_wrap`: the slit and fishnet underlayer do not render
  (slit exists only on `sarong`); the floor-length wrap silhouette
  does.
- `skirt_asym_pants`: asymmetry does not render.
- `catalina_goth`: see the flag decision above.
- Grid skirt pictures are waist-down only; the spec top (black
  velvet crop) matches the black crop-top edge visible at the top of
  each panel.

## Verification (harness-2.4.54.py, flat mode)
- **102 passed, 0 failed.** 74 Aimmianna outfits repainted (59 from
  2.4.53 + 15 new), Summer 41, Autumn 31, Tony 13 — no throws.
  2.4.45 regressions hold (corset strands dark, eyelets metallic,
  streetwear rose red, thigh-highs dark with skin legs below,
  goth_beach hips covered with skin legs). New checks: all 15 specs
  present; skin-bottom specs keep skin legs; both shorts specs cover
  the hips with skin legs below; all 15 catalogue entries exist in
  app.js and point at real 768×1190 picture files; all 35 reserved
  specs confirmed absent from the catalogue.
- Renders of all 15 new specs in `work/renders-2.4.54/flat/` — the
  harness renderer draws the painted texture only (no skirt/collar/
  choker geometry, no hair/wings), same as prior builds: Catalina's
  black top + skin legs + light-grey boots, Yuna's lavender cardigan
  top, and the rest land as specced. Skirt lengths/sheer and the
  Wednesday collar are runtime 3D geometry — they need Tony's
  on-device check.
- `node --check` clean on app.js, outfits3d.js, sw.js.

## Files changed (20, deployed to main via Contents API)
- `outfits3d.js` — 15 new specs in `OUTFIT_3D` (outfit60–74).
- `app.js` — VERSION 2.4.54 / APP_BUILD 295; 15 new `OUTFITS`
  catalogue entries; 15 new `OUTFIT_STYLE` entries.
- `sw.js` — cache `aimmianna-3d-v2.4.54`.
- `version.json` — 2.4.54 / 295.
- `BUILD_NOTE_2.4.54.md` — this file (new).
- `assets/outfits/outfit60_catalina_goth.webp` … 
  `assets/outfits/outfit74_skirt_asym_pants.webp` — 15 new pictures.

## What did NOT change
- Her own AI code/brain/rules/approval gate, guest codes, live
  codes, household token, and the Emmi dedication card were not
  touched. Summer/Autumn wardrobes untouched. Emmi excluded
  everywhere. No image-tool generation was attempted or retried.

## On-phone check for Tony
Close the app FULLY (swipe it away) and reopen it — the new version
loads fresh. Then open her wardrobe: 15 new outfits appear, all
marked (new) — Catalina Goth, Yuna Cardigan, Ayaka Mini, Wednesday
Addams, 3 Lil Peep hoodies (Pink / Black / Wings), 4 Nu-Goth looks
(Ruffle Mini, Band Tee, Witchcraft Tee, Lace Corset), and 4 skirts
(Ruched Maxi, Layered Tulle, Wrap Maxi, Asymmetrical Skirt Pants).
Pick one and she should look like its picture — the long skirts
(Catalina, Ruched Maxi, Wrap) are the ones to look at most closely,
since their length is runtime geometry. Nothing else in her wardrobe
changes: the 35 bedroom/lingerie/swim/bikini outfits from before are
still not there — none of this batch's pictures matched them, so
they stay hidden until pictures that do match them turn up.
