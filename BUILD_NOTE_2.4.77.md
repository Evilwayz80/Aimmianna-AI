# BUILD NOTE 2.4.77 — Tony's twenty outfit pictures + problem-wardrobe cleanup

Date: 2026-12-11. Web build 320. Tree: `iphone-2.4.56/`.

Tony sent twenty saved outfit pictures in two drops of ten (the
Pinterest pins he approved, saved and sent as pictures after Pinterest
blocked direct fetching). He also directed: "Get rid of any of the old
wardrobe that was problem."

## Audit — all twenty pictures

Every picture was looked at. All twenty are flat-lay, collage, or
headless-mannequin shots. **No full person is modeling in any of
them.** Cropped legs/tights, a cropped hand with rings, cropped hands
in arm warmers, and a cropped eye appear in collage corners — accepted
per the pins Tony approved. Nothing was dropped. All twenty MD5s are
distinct; no duplicates against each other or the existing wardrobe.

The tops-grid picture (eleven tops in one image) was split: six tops
cropped out as individual outfits, each paired with a standard black
bottom (the same precedent as hoodie-only product shots). The other
five tops in the grid were not split out. One crop (red skull tank)
stops above a text overlay printed across the source picture.

## What went in — 25 pickable outfits

Seven filled reserved specs (recoloured to their pictures, reserved
outfit numbers kept):

| Picture | Outfit | Spec filled |
|---|---|---|
| Black lace lace-up top, black plaid pleated skirt, striped knee socks, buckle platform boots | outfit28 | `mini_plaid_goth` |
| Black lace-up corset top, black D-ring mini skirt, chunky platform sneakers | outfit31 | `mini_chain_goth` |
| White skull tank, denim micro shorts, chunky platform boots | outfit40 | `shorts_denim_cutoff` |
| Black ribbed tube top, faded denim shorts, double studded belts, black lace stockings | outfit43 | `top_crop_goth` |
| Off-shoulder band tee (tops-grid crop) | outfit44 | `top_offshoulder` |
| Black sheer star top + asymmetric plaid skirt on mannequin, platform Mary Janes | outfit45 | `top_mesh_goth` |
| Burgundy brocade corset with strap cage, black ruffle mini skirt, spiderweb thigh-highs, red/black platform boots | outfit46 | `dress_goth_mini` |

Eighteen new outfits (outfit98–115): striped hoodie shorts, band tee
ripped tights, red skull cami / wings lace cami / cross wings cami /
red skull tank / pentagram stripe cami (tops-grid crops), paisley cami
polka mini, distressed sweater cargo, white tank lace-up shorts,
graphic tee lace-up shorts (mannequin), burgundy corset shredded mini,
band tee ripped jeans, spiderweb skull mini, plaid skirt ripped
jeans, distressed knit mini, smiley shorts set, grey knit crop shorts.

Wardrobe rule holds: top, bottom, skirt/shorts/pants, boots/shoes,
shirt graphics, chains/spikes/crosses as accents, 2.4.72 fabric
detail, boots following the outfit. Pictures are Tony's own,
contain-fit 768×1190 webp on the dark canvas, never stretched.
One bottom kind only in 3D, so stockings/tights pictured with shorts
are carried by the picture and the boots; garter straps, rings, bows
and bag/hat pieces with no 3D piece are carried by the picture and
the closest accent, never faked as geometry. No new pictures of her
were generated; no declined generation was retried.

## Cleanup — what was removed, exactly

1. **The 23 remaining unpickable reserved specs** — code-ready since
   2.4.49/2.4.53 but never given a picture, so they could not be
   picked: `bedroom_satin_slip`, `bedroom_crimson_cami`,
   `bedroom_violet_robe`, `mini_leather_stud`, `mini_lace_trim`,
   `swim_crimson_lace`, `swim_violet_chain`, `swim_black_mesh`,
   `bikini_crimson_chain`, `lingerie_violet`, `shorts_leather`,
   `shorts_plaid`, `dress_violet_mini`, `bedroom_black_silk`,
   `bedroom_crimson_silk`, `bedroom_black_robe`,
   `bedroom_violet_silk`, `lingerie_plum_lace`,
   `lingerie_crimson_silk`, `swim_plum_lace`, `swim_crimson_mesh`,
   `bikini_violet_lace`, `bikini_black_chain`. Removed from
   `outfits3d.js` only. Summer's and Autumn's wardrobes in
   `world3d.js` carry their own inline definitions under some of the
   same ids and are untouched.
2. **`scene_kid_hoodie`** — the one problem piece found in the
   pickable wardrobe. Its picture is a dark plum hoodie set, but its
   spec and description said hot magenta, so she did not look like
   her picture, and it near-duplicated `crimson_emo_hoodie`. Removed
   from the catalogue, style map, rarity map, and specs; the Scene
   Saturday weekly look now uses the pink Lil Peep hoodie. Its
   picture file stays in the repo, unreferenced.

The rest of the old wardrobe was audited mechanically and visually
(all 66 pictures against their descriptions): no broken entries, no
missing pictures or specs, no exact duplicates, no plain/no-detail
leftovers (2.4.72 detail covers all), and every other outfit looks
like its picture. Nothing else was removed.

**Wardrobe count after: 90 pickable outfits** (66 − 1 removed + 25
added), every one with a picture and a spec. Zero unpickable specs
remain.

Safety: a cleanup guard runs after the catalogue loads — if her worn
outfit, the manual pick, or a saved look names a removed outfit, it
lands on her black lace base set. Her memory and the rest of the save
are untouched. The guard deliberately does not run inside `loadState`
(the 2.4.72 TDZ lesson).

Kept exactly as they were: her base black lace set and undress floor,
every working pickable outfit, Summer's and Autumn's wardrobes,
guests, the Tony-only PIN-gated adult side, her locked
code/brain/rules, constitution Rule 1, she/her language. The
pre-existing `APP_BUILD` 297 mismatch was not touched beyond the
normal version bump.

## Tests

`test-2.4.77.js`: 339 passed, 0 failed (version strings, prior
features intact, all 25 wired with catalogue/spec/picture/style,
catalogue count 90, no duplicates, no unpickable specs, removed specs
and scene_kid gone, Summer/Autumn intact, guard present, pattern
kinds exist, base spec untouched). `test-2.4.76.js` now fails only
the superseded version-string and "still unpickable" checks (the
cleanup removed those specs on purpose); `test-2.4.75.js` fails only
superseded version strings. `node --check` clean on `app.js` and
`outfits3d.js`.

## Honest limits

- Tony must close her fully and reopen to get 2.4.77.
- Whether each outfit looks like its picture on her is his on-device
  confirmation; harness and hash checks are not phone proof.
- Tops-grid crops are upscaled from a small source picture, so they
  are softer than the full-size pictures.
