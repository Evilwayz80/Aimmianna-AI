# BUILD NOTE 2.4.78 — Tony's twenty swim/outfit pictures

Date: 2026-12-11. Web build 321. Tree: `iphone-2.4.56/`.

Tony sent twenty swim/outfit pictures in two drops of ten.

## Audit — all twenty pictures

Every picture was looked at. Nineteen are flat-lay or product shots
with **nobody modeling**. All twenty MD5s are distinct; no duplicates
against each other or the existing wardrobe.

**One picture was removed entirely, per Tony's rule** ("remove the
ones that have someone else in them"): the black gold-stud triangle
bikini pinned on a corkboard. A pinned photo of a person overlaps the
bikini's right cup and strap, so she could not be cropped out without
cutting the outfit itself. Dropped — not wired, no spec built from
it, not used in any way.

The black wrap halter + frayed shorts picture was a phone screenshot;
the phone/Pinterest UI (back arrow, menu, Remix/Save buttons, status
bar) was cropped out before wiring.

## What went in — 24 pickable outfits (outfit116–139)

First ten, one outfit each: blush net one-piece, orange-purple
bikini, red leopard ring bikini, black lace floral bikini, moon
constellation bikini, wrap halter frayed shorts, teal crochet bikini
shorts, black-pink layered bikini, neon green cover-up, red lace
ruffle bikini.

Second ten: the multi-bikini flat lay was **split into four sets**
(pink bandeau, red scoop, lime green, gold triangle top paired with
black bottoms — the other tops in that picture were not split out),
and the three-black-sets picture was **split into three** (shell
charm, white trim, gold rose). The other seven went in one each: hot
pink triangle, black lace skirt, black lace tie, floral bikini lace
shorts, black lace sand, navy lace ruffle, black string platform.
Split crops keep small pieces of neighbouring sets at their edges —
the sets overlap in the source pictures.

Wardrobe rule holds: top, bottom, skirt/shorts/cover-up, colours,
lace/net/ring/chain details, 2.4.72 fabric detail, and shoes
following the outfit — sandals on the swim sets, flip-flop tan on
the teal crochet set, platform on the black string set. The white
cover-up shirt reads via the sheer sarong wrap; the straw hat, bags,
and jewellery are carried by the picture. Pictures are Tony's own,
contain-fit 768×1190 webp on the dark canvas, never stretched. No
new pictures of her were generated; no declined generation was
retried.

**Wardrobe count after: 114 pickable outfits** (90 + 24), every one
with a picture and a spec. Zero unpickable specs.

Kept exactly as they were: her base black lace set and undress
floor, every working pickable outfit, Summer's and Autumn's
wardrobes, guests, the Tony-only PIN-gated adult side, her locked
code/brain/rules, constitution Rule 1, she/her language, her memory.
The pre-existing `APP_BUILD` 297 mismatch was not touched beyond the
normal version bump.

## Tests

`test-2.4.78.js`: 354 passed, 0 failed (version strings, prior
features intact, all 24 wired with catalogue/spec/picture/style,
catalogue count 114, no duplicates, no unpickable specs, dropped
corkboard picture built nothing, Summer/Autumn intact, pattern kinds
exist, base spec untouched). `node --check` clean on `app.js`,
`outfits3d.js`, and `sw.js`. All 24 pictures were visually checked
on a contact sheet (screenshot UI fully cropped out, splits sane).

## Honest limits

- Tony must close her fully and reopen to get 2.4.78.
- Whether each outfit looks like its picture on her is his on-device
  confirmation; harness and hash checks are not phone proof.
- Split crops from the two multi-set pictures are softer than the
  full-size pictures and show neighbouring pieces at their edges.
