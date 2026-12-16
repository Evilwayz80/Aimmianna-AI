# Aimmianna 3D — Build Note 2.4.40 (webBuild 281)

Tony's ask, 2026-12-01: "Yes, fix them in 2.4.40" — the four things the
browser wardrobe test found in 2.4.39 (see
`agent_notes/diagnosis-2.4.40-2026-12-01.md`): the dye-pick freeze, the
Goth Velvet Dress with no skirt on the 3D figure, outfits whose shoes
never followed the description, and the cherry-blossom tree filling the
camera's view. Verified-local only — NOT deployed live by this build;
the parent deploys it after this report and browser-checks it live
before Tony is told to open it.

## 1 — The freeze: chunked repaint + a breadcrumb (world3d.js, app.js, index.html)

The 2.4.39 freeze (Teal Dip-Dye pick, tab hung ~5 min in the browser
test and on Tony's iPhone) had no cause findable by reading: the repaint
loops benchmarked at ~67 ms (outfit) and ~16 ms (look) in V8, and the
pick path is fully try/catch guarded with no unbounded loop. So 2.4.40
does two things instead of guessing a culprit:

- The repaint yields between its passes (`tick()`, a setTimeout-0, in
  `HerFigure.refreshOutfit` between the outfit texture, the look
  texture and the garment build), so a pick can never hold the main
  thread across two passes without a breath, and the portrait can paint
  while the 3D repaint runs.
- Every pick leaves a breadcrumb in localStorage
  (`aimmianna_pick_crumb`: which pick, which step — `portrait`,
  `outfit-texture`, `look-texture`, `garments`), written BEFORE each
  heavy pass and cleared when the pick lands. If a pick ever freezes
  again, the next open reports exactly where it died ("Wardrobe pick
  froze at step X for outfit Y") into the error log
  (`aimmianna_errors_v1`) instead of leaving another mystery. A crumb
  under a minute old is just a reload mid-pick and is cleared quietly.
  The recorder hook is now exposed as `window.__aimmiannaNote` so app
  code can write into the same list.

## 2 — The dress: a self-check that rebuilds and says so (world3d.js)

The Goth Velvet Dress spec was correct (mini skirt, #17101a) and the
geometry test passed for all 13 skirt outfits on the real GLB bind
data — yet the browser test saw no skirt on her 3D figure. No static
fault was found in the wiring (showModel → refreshOutfit →
applyOutfitMap → clearExtras → buildGarments → base.parent.add), and
her goth-corset gown renders fine on Tony's phone, so the mechanism
works and the mini-skirt miss is specific, not systemic. 2.4.40 adds a
belt-and-braces check in `refreshOutfit`: after the garment build, if
the spec has a skirt and zero garment meshes landed, it rebuilds once
and, if still empty, records "Dress X built no skirt on the 3D
figure." in the error log. The live browser check (after deploy) is
the real proof for this one — front zoom + walking.

## 3 — An outfit brings its shoes, everybody (world3d.js, app.js)

Code-confirmed cause: `applyTonyWardrobe` / `applyAutumnWardrobe` /
`applySummerWardrobe` all built the spec as `shoes: shoes-slot pick ?
[hexCss(shoes.accent)] : outfit.shoes` — the shoes SLOT won, so an
outfit description naming boots never delivered them. Fix: every
outfit now carries a `shoesId` naming the shoe its description
promises (45 outfits: Tony 13, Autumn 14, Summer 18), and an outfit
pick sets the shoes slot to it, in both layers — the world
(`setTonyWardrobe` / `setAutumnWardrobe` / `setSummerWardrobe`) and the
saved state (`setTonyWardrobePick` / `setAutumnWardrobePick` /
`setSummerWardrobePick`). A separate shoes pick still sticks until the
next outfit pick. Two shoes were missing from the lists and are added:
Tony's Black Boots (`black_boots`, #1a1a1a — Red Flannel and Plaid
Pants both promise them) and Summer's Red Goth Boots (`red_boots`,
#a01226 — Goth Street) and Fuzzy Slippers (`fuzzy_slippers` — Satin
Slumber Set). Autumn's School Run description said "pink trainers"
with no pink shoe in her list — it now says "white sneakers", which is
what she gets. A 2.4.39 save is corrected once on the first 2.4.40
load (outfit's shoes win, flag `shoesFollowMigrated` set); after that
a deliberate shoes pick is never touched. The migration sits in its
own try/catch inside `loadState` — a catalogue problem can never take
down the state load (2.4.35 lesson). Caught by the harness during this
build: the first version of the migration threw in the vm (missing
catalogues) and `loadState` fell back to fresh defaults — that is
exactly why the try/catch exists, and the harness now mirrors the
app's real context.

## 4 — The sakura trees stop blocking the camera (world3d.js)

Geometry-confirmed: the follow camera trails ~4.4 behind her at y 3.8
looking down at her head, so a tree between her and the camera fills
the centre of the view. The old canopy (blobs up to y 2.9, reaching
0.75 out from the trunk) sat right on that sight line for the sakura
spot (west tree) and the bamboo spot (east tree). Fix: the canopy is
smaller and lower (blobs top out near y 2.1, reach 0.66 out), and the
west tree moved from (6.0, 7.1) to (5.7, 7.2), clear of the gate path
too. The sight line now passes over the canopy for every yard spot.
Trees stay by the pond, the hammock still hangs between them, the
petals still fall in the same area.

## Versions

- `VERSION` "Aimmianna 3D v2.4.40", `APP_BUILD` 281, `version.json`
  2.4.40 / 281, `sw.js` cache `aimmianna-3d-v2.4.40`, `index.html` span
  2.4.40.
- Kept: everything from 2.4.39 (Tony's wardrobe, dresses/skirts on the
  3D figure, hair/dye/makeup on the 3D figure, the coding split), 2.4.38
  pants + hug fix, 2.4.37 Ask Muse hub, Prime Freeform, 2.4.35 load
  fix, 2.4.34 wardrobe pick that stays, 2.4.33 music IDs.

## Tests (all Node, real code — see work/)

- `smoke281.mjs`: **207/207** (incl. new section 22: every outfit has
  a resolving shoesId, the flagged mismatches, both pick layers, the
  migration, the freeze guards, the dress self-check, the tree).
- `test-2.4.40-tony-stays.mjs`: **36/36** — the 2.4.39 pick-sticks
  sequences plus section H: Red Flannel brings black boots (state +
  storage, immediately), a shoes pick after the outfit sticks, the next
  outfit brings its own shoes again, a 2.4.39 save migrates once, a
  deliberate shoes pick survives the next reload. Caught the
  loadState-migration throw during this build (see §3).
- `test-2.4.40-load.mjs`: **22/22** — the 2.4.39 load checks plus the
  migration: a 2.4.39 save loads with Tony/Autumn/Summer shoes
  corrected (black_boots / boots / red_boots), flag set, deliberate
  pick survives.
- `test-2.4.39-look.mjs`: **33/33** (unchanged code path).
- `test-2.4.39-dresses.mjs`: NOT re-run — its fixtures lived in
  ephemeral `/tmp/tony-mask`, which was wiped. The geometry code it
  covers (`buildGarments` / `skirtGeometry` in outfits3d.js) is
  untouched since 2.4.39's 107/107. The dress proof for 2.4.40 is the
  live browser check below.
- Syntax: `node --check` clean on app.js, world3d.js, outfits3d.js.

## Live browser check (parent runs after deploy, before Tony opens it)

1. Pick Teal Dip-Dye in her wardrobe — no freeze, dye shows.
2. Pick Goth Velvet Dress — skirt visible front (zoomed) and walking.
3. Pick Tony Red Flannel — black boots on his figure, not skates.
4. Pick Autumn Chic Alt Black — boots on, not white sneakers.
5. Walk her through the yard/park — no tree in the middle of the view.

## What Tony must do on-device (after the parent deploys it live)

1. Fully close the app (swipe it away) and reopen it — that is enough.
   No cache clear, no refresh, no reinstall. Install over the top,
   never uninstall first, so keys, codes and memories survive.
2. Try the four things above on his phone: the dye pick, the velvet
   dress, Tony's boots, Autumn's boots, and a walk through the yard.
3. If a pick ever freezes again, just close and reopen — the app now
   records where it died, and he should tell Muse it happened.
