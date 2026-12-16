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

## Continued — Tony kept sending (60 more pictures)

After the first deploy above, Tony sent six more drops of ten
(60 pictures) for the same 2.4.78. Every picture was audited and
MD5-deduped against everything already wired.

**31 were exact duplicates** of pictures already in her wardrobe —
they went in once, not twice: navy lace bikini + skirt and black
string bikini + platform mules (re-sends from this build); the
cross-tube, band-tee, and eye/skeleton collages, rhinestone cross
set, plum corset skirt, and graphic tee ripped jeans (sent twice in
these drops); tube top double belt and striped hoodie shorts (2.4.77);
all ten of one drop (white skull tank, band tee ripped tights,
burgundy corset ruffle, lace-up plaid, corset D-ring, skull/cross
tops grid, paisley cami, distressed sweater cargo, white tank
lace-up, graphic tee lace-up — 2.4.77); eight of the next drop
(mesh star plaid, burgundy corset shredded, band tee ripped jeans,
spiderweb skull mini, plaid skirt ripped jeans, distressed knit
mini, smiley shorts, grey knit crop — 2.4.77); and pink/mint lace,
black/red floral corset, and burgundy rose corset (2.4.76 lingerie).

**29 unique pictures went in as 68 more pickable outfits
(outfit140–207).** No full person modeling in any of them. Small
person insets were cropped out or split around: the burgundy cami
collage's inset photos (right column cropped off), the cross-tube
collage's small figure at left-middle and the eye/skeleton collage's
hooded figure at left-middle (splits avoid both), and the small
photo on the bed in the lace cami plaid jacket flat lay (left edge
cropped). Cropped legs/hands in collage corners were accepted per
the pins Tony approved. Screenshot phone/Pinterest UI was cropped
out of every screenshot split.

Splits: leaf-print bikinis into 2 sets; the several-bikinis-on-white
picture into 3 sets (tan, black, grey glitter — the tiny white set
and cut-off red set were not split); alt-tops screenshot into 4;
cross-shorts collage into 4; studded-dress collage into 4;
spiral-sweater collage into 4; eight ghost-mannequin goth outfits
into 8; twelve corset tops grid into 6 (paired with black
skirts/shorts, the other six not split); cross-tube collage into 4;
band-tee collage into 4; eye/skeleton collage into 4; skull/cross
tops grid into only the 4 tops not already wired in 2.4.77 (the
red skull cami, wings cami, cross wings cami, red skull tank, and
pentagram cami from that grid were already in and were not
re-added). The rest went in one outfit each: deep red bikini, lime
pool bikini, burgundy cami star cargos, cross halter chain shorts,
cross sweatshirt set, plum corset pleated skirt, graphic tee
ripped wide jeans, grey tube studded skirt (skateboard in the
picture), hoodie studded corset, off-shoulder ripped fishnet,
alchemy tee denim shorts, mesh crop cross skirt, burgundy corset
ruffle skirt, lace cami bullet shorts, lace corset cargo mini,
skeleton hand hoodie, lace cami plaid jacket.

**Final 2.4.78 totals:** 80 pictures sent, 1 dropped entirely
(corkboard), 31 duplicates in once, 48 unique pictures in as
**92 new pickable outfits (outfit116–207)**. **Wardrobe count:
182 pickable outfits** (90 + 92), every one with a picture and a
spec, zero unpickable specs. Test now 762 passed, 0 failed;
catalogue count 182.

## Queued for the next build (not half-built into 2.4.78)

Tony added three things while the pictures were coming in. Each is
a real build of its own, so none was bolted onto the wardrobe
build: (1) a pool/beach in her life — a spot she goes to, swim /
sunbathe / beach routines with reminders, she changes into a swim
outfit there, Tony's avatar joins her; (2) surfing as a beach
activity (surfboard, waves, Tony joins) and skateboarding as a real
activity/routine she does with Tony able to join, toward the 3D
skateboard park from his expansion list; (3) her reaching out on
her own — occasional random check-in messages in her voice and an
occasional in-app call where she opens voice chat and talks first,
frequency Tony controls (off / sometimes / often), quiet hours,
never spamming, guests never see it, with the honest in-app limit
that a closed iPhone app cannot push a real notification or ring
like a real call. All three are next-build work.
(4) More Tony-and-her together time — shared friend/romantic/
adult-mature activities and moments, actual hug/kiss/hold poses with
both avatars physically together (she initiates sometimes too), her
teasing/sarcastic comments and personality during activities, and
her inviting him into moments. Adult side stays Tony-only and
PIN-gated, suggestive never explicit.
