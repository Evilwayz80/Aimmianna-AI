# Aimmianna 3D — BUILD NOTE 2.4.56 (webBuild 297)

## What shipped
- **8 NEW pickable outfits (outfit75–82), Aimmianna only, from Tony's
  second picture batch (23 images sent Dec 7 ~23:45 EST, no words with
  them).** Every picture below was cropped from Tony's files with PIL
  to 768×1190 `.webp` and VIEWED before wiring. No image-tool
  generation was used. Each new spec lives in `OUTFIT_3D`
  (outfits3d.js) and in the pickable `OUTFITS` catalogue (app.js,
  `isNew: true`), with an `OUTFIT_STYLE` entry. Slots outfit25–59
  were NOT reused for any new spec.
- **The honest result on the 35: 0 of 35 now pickable.** None of the
  usable images shows a bedroom slip, bikini, lingerie set, swim
  one-piece, or the specific minis/shorts/tops/dresses in the
  2.4.49 batch (outfit25–47) or the 2.4.53 batch (outfit48–59). The
  35 stay code-ready and unpickable; outfit25–59 stay RESERVED and
  empty. The harness asserts all 35 are still absent from the
  `OUTFITS` catalogue (35 checks, all passing).
- **Branch deploy:** this release was built on branch
  `release-2.4.56` (from main at 2.4.55/296) and merged to main by
  fast-forward — no file was put to main directly. See "Deploy" below.

## Dedupe
- 23 files sent, 20 unique (md5): 3 byte-identical duplicates —
  D14F227F == E8D380A8 (Sally), CB690AF1 == 7C10B3A5 (grey tank +
  black ruffle mini, real person), 55F802E7 == 5042F915 (red/black
  corset mannequin). The second copy of each was skipped.

## File → slot mapping (all 768×1190 .webp in assets/outfits/)
| File | Slot | Spec | Picture crop (fractions of source) |
|---|---|---|---|
| 99B65D52 (leather jacket + crop + shorts + fishnets, AI art) | outfit75_leather_jacket_shorts | leather_jacket_shorts: black leather jacket + black shorts, studded choker | whole image x 0.016–0.984, y 0.00–1.00, direct resize |
| 3C4521C4 (Jack Skellington set, AI art) | outfit76_jack_skellington | jack_skellington: black knit crop + black ruffle mini + striped thigh-highs | whole image x 0.015–0.985, y 0.00–1.00, direct resize |
| B58028E2 (brocade corset + red ruffle mini, AI art) | outfit77_brocade_corset_red | brocade_corset_red: black corset + red mini + black thigh-highs | left full-body panel only x 0.005–0.505, y 0.00–1.00, contain-fit |
| E6D8EC38 (purple skull crop + purple plaid mini, AI art) | outfit78_purple_skull_plaid | purple_skull_plaid: black knit crop + purple plaid mini + black thigh-highs | whole image x 0.016–0.984, y 0.00–1.00, direct resize |
| D14F227F (Sally patchwork set, AI art) | outfit79_sally_patchwork | sally_patchwork: cream knit crop + cream shorts | x 0.00–0.85, y 0.00–1.00, contain-fit — cuts the "4/6" badge + "Lala" signature |
| E19E5499 (Misfits tee + grey plaid mini, AI art) | outfit80_misfits_plaid | misfits_plaid: black knit tee + grey plaid mini + striped thigh-highs | x 0.068–0.932, y 0.00–1.00, direct resize |
| 34411F5E (puppy paw set, AI art) | outfit81_puppy_paw | puppy_paw: white knit crop + black mini | left full-body panel only x 0.00–0.51, y 0.00–1.00, contain-fit |
| 55F802E7 (red/black corset mannequin, product shot) | outfit82_red_corset_plaid | red_corset_plaid: red corset + red plaid mini + black thigh-highs | whole image, contain-fit |

Crop notes: whole-image windows are already ~0.645–0.667 aspect, so
they resize directly. Panel crops are far narrower (aspect
~0.33–0.52), so they are contain-fit onto a dark `#0d0c0f` canvas —
never stretched. Every crop was viewed; the final windows above are
the versions that passed.

## Skipped files — exact reasons (never used as a picture)
- **Duplicates:** E8D380A8 (== D14F227F), 7C10B3A5 (== CB690AF1),
  5042F915 (== 55F802E7).
- **Real-person photos — never her pictures (outfits may inspire
  specs only):** 7469B5B8 (mirror selfie, black graphic top + black
  pleated mini + leg warmers), D492F3F3 (skull tee + leather jacket +
  plaid mini + fishnets), C02BC3C2 (split photo, black "ANGEL" tank +
  studded ruffle mini + platform boots), 65B3B5A1 (mirror selfie,
  Kuromi crop + pink plaid mini + fishnets), 878883DA (outdoor
  back view, plain black loungewear — no spec value either),
  2B4008F8 (black metal-band bodysuit + black shorts + studded belt),
  C7043EA5 (split photo, grey tee + ruffle mini + lace-up jeans),
  EDFE3554 (mirror selfie, black vinyl corset + fishnet top + black
  leather pleated mini — closest to a bedroom spec, still a real
  person and an outerwear corset, not a slip/lingerie piece),
  ED8186D7 (white biohazard crop + black shorts + fishnet tights +
  knee-high lace-up boots), CB690AF1 (grey tank + black ruffle mini
  + striped thigh-highs).
- **5ECEDE92 ("Rei", Street Gyaru) — skipped, age unstated on the
  sheet.** Profile gives name, height 175cm, style "Street Gyaru
  Y2K Sexy Cool Feminine" — no age field. Same rule as 2.4.54: when
  age is unstated and the character could read as under 18, leave
  it out.
- **13593201 — purple/black pumpkin platform boots, watermarked
  "ghoulishshoes". Shoes only; no shoes-only spec exists and baked
  boot shapes can't change. REFERENCE-ONLY for boot style.**
- **Reference-only (outfit inspo, never a picture):** mirror-selfie
  graphic top + pleated mini, skull-tee leather-jacket plaid set,
  ANGEL tank + studded ruffle mini, Kuromi crop + pink plaid mini,
  metal-band bodysuit + shorts, grey tee + ruffle mini + lace-up
  jeans, vinyl corset + leather mini, biohazard crop + shorts +
  fishnets, grey tank + ruffle mini, Rei street-gyaru off-shoulder
  top + denim mini, pumpkin platform boots.

## Known approximations (picture vs 3D figure)
- Tee/crop prints never render on the 3D figure (knit top is a flat
  colour + weave). The picture carries the print. Same standing
  limit as outfit04/12/13 and the 2.4.54 hoodies/tees.
- `leather_jacket_shorts`: fishnets cannot render with shorts (one
  bottom kind only); shorts win. Boots not visible in the seated
  shot — plain black boots.
- `jack_skellington`: the source carries a very faint diagonal
  stock watermark across the middle; it survives the crop because
  it spans the whole figure. It is barely visible at wardrobe size.
- `brocade_corset_red`: brocade does not render (corset is solid +
  lacing); lace thigh-highs read as solid black thigh-highs.
- `purple_skull_plaid` / `misfits_plaid` / `red_corset_plaid`:
  plaid DOES render on the skirt (pattern plaid, as on
  mini_plaid_goth). Fishnet weave does not render.
- `sally_patchwork`: patchwork does not render (single cream);
  striped socks lose to shorts (one bottom kind); the crop cuts
  her left hand and the tip of her left foot with the badge and
  signature — the outfit itself is complete in frame.
- `misfits_plaid`: stripes kind renders thigh-high; the socks in
  the picture are knee-high — closest available.
- `puppy_paw`: the varsity jacket cannot render as a separate
  piece — the top is the white crop (her torso shows the crop; the
  jacket is worn open off-shoulder) and the picture carries the
  jacket and the paw prints. Platform sneakers read as plain black
  boots.
- `red_corset_plaid`: asymmetry does not render (skirts are
  symmetric); leg warmers do not render.

## Verification (harness-2.4.56.py, flat mode)
- **136 passed, 0 failed.** 82 Aimmianna outfits repainted (74 from
  2.4.54 + 8 new), Summer 41, Autumn 31, Tony 13 — no throws. 2.4.45
  regressions hold (corset strands dark, eyelets metallic, streetwear
  rose red, thigh-highs dark with skin legs below, goth_beach hips
  covered with skin legs). New checks: all 8 specs present;
  skin-bottom specs keep skin legs; both shorts specs cover the hips
  with skin legs below; both stripes specs have striped (not skin)
  legs; all 8 catalogue entries exist in app.js and point at real
  768×1190 picture files; all 35 reserved specs confirmed absent from
  the catalogue.
- First run: 135 passed, 1 failed — `sally_patchwork: hips
  covered`. Root cause was the check, not the spec: the old check
  required hip mean < 80, which only fits dark shorts. Sally's
  shorts are cream (#d8cbb0); the diagnostic showed the hip region
  painted cream (mean [230, 219, 191], 13,406 texels near cream)
  and the render shows the cream hip band. The check was fixed to
  "hip colour differs from skin on at least one channel by > 30"
  and the harness was re-run.
- Renders of all 8 new specs in `work/renders-2.4.56/flat/` — the
  harness renderer draws the painted texture only (no skirt/collar/
  choker geometry, no hair/wings), same as prior builds. Skirt
  lengths/plaid and the leather jacket are runtime 3D geometry —
  they need Tony's on-device check.
- `node --check` clean on app.js, outfits3d.js, sw.js.

## Files changed (13, deployed to branch release-2.4.56, merged to main)
- `outfits3d.js` — 8 new specs in `OUTFIT_3D` (outfit75–82).
- `app.js` — VERSION 2.4.56 / APP_BUILD 297; 8 new `OUTFITS`
  catalogue entries; 8 new `OUTFIT_STYLE` entries.
- `sw.js` — cache `aimmianna-3d-v2.4.56`.
- `version.json` — 2.4.56 / 297.
- `BUILD_NOTE_2.4.56.md` — this file (new).
- `assets/outfits/outfit75_leather_jacket_shorts.webp` …
  `assets/outfits/outfit82_red_corset_plaid.webp` — 8 new pictures.

## Deploy
- Branch `release-2.4.56` created from main (2.4.55/296, HEAD
  `daad491f26027d3b1cb8c5f0ecfe5423d6896a16`) via the Contents API
  (`put-file --branch release-2.4.56` creates the branch from main
  on first use). Every file hash-verified (`git hash-object` ==
  GitHub sha) on the branch, then main fast-forwarded to the branch
  head via `git-ref-update`. Live `version.json` confirmed TODO.

## What did NOT change
- Her own AI code/brain/rules/approval gate, guest codes, live
  codes, household token, and the Emmi dedication card were not
  touched. Summer/Autumn wardrobes untouched. Emmi excluded
  everywhere. No image-tool generation was attempted or retried.

## On-phone check for Tony
Close the app FULLY (swipe it away) and reopen it — the new version
loads fresh. Then open her wardrobe: 8 new outfits appear, all
marked (new) — Leather Jacket Shorts, Jack Skellington, Brocade
Corset Red, Purple Skull Plaid, Sally Patchwork, Misfits Plaid,
Puppy Paw, and Red Corset Plaid. Pick one and she should look like
its picture. Nothing else in her wardrobe changes: the 35
bedroom/lingerie/swim/bikini outfits from before are still not
there — none of this batch's pictures matched them either, so they
stay hidden until pictures that do match them turn up.
