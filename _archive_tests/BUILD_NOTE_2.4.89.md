# Build note — Aimmianna 2.4.89 (webBuild 334)

Tony's feedback (2026-12-13 06:09–06:32 EST, six iPhone
screenshots): "i just want to get wardrobe right to move on to
next issue ultra detail and style" (clothes look like cardboard
cutouts; missing straps, chains, studs, spikes, cuffs, hats,
rips, lace, sparkle); "make her more 3d movement she looks like
a stiff stick in viewer poses positions" (assignments list +
props, more feature controls, rotate all directions); "in chat
make the typing box bigger so i can see what im typing"; weapons
bigger, standout, exquisite, oversized Final Fantasy / Quest 64
style with matching-set abilities and stats (Armor/defence,
toughness, spirit, dodge, Health, Recover, Glamour, special
Attack, Special, Style Points); expand the backyard, build
upstairs rooms, bigger living room and rooms, room for future
add-ons; skateboards with wheels and real detail; "photos dont
save long in photo album make a album on the wall you touch and
it expands in various 3D style perspective movement drag expand
3D interactive".

## 1. Ultra-detail wardrobe (top priority)

Root cause of "cardboard": detail was flat texture paint only —
no raised pieces, no light play, nothing that moved with her
body beyond the repaint.

Fix, in three layers:

- **Texture ultra pass** (`pattern()` in outfits3d.js): crossing
  fold fields with a top-light sweep so cloth shades like it
  folds; raised seam highlights; strap shadow bands with buckle
  glints (corset/leather/shorts/cargo); stud-row glints with
  shadows; a second finer lace mesh with scallop light/shadow;
  denser sequin/sparkle glints with cross sparkles; denim whisker
  fade and fray light; knit rib columns; ripped holes gain
  frayed pale threads and shadowed torn edges. Cloth only —
  the 2.4.83 bare-skin protection is untouched.
- **Real 3D detail pieces** (`buildUltraDetail` +
  `outfitDetailProfile`): every outfit resolves a detail profile
  from its spec/picture (straps, chains, studs, spikes, cuffs,
  hat, rips, lace, sparkle, buckles, arm warmers, thigh strap),
  then builds skinned pieces on her figure: waist and underbust
  strap bands with buckles, pins and studs (spikes on punk
  looks), shoulder straps, thigh straps, hanging chain swags
  with gold charms, a chest chain, wrist cuffs (lace or strap),
  arm warmers, lace collar + lace skirt shell + lace thigh
  bands, frayed rip strips with threads, sparkle gems, outfit
  hats (cowboy, cat ears, maid, bunny, beanie, cap, beret,
  crown, witch), boot chain anklets and toe studs. Chains,
  cuffs and rip strips use **two-bone blended skinning**
  (`blendGeometry`) so they sway and bend with her body instead
  of riding rigid — no cardboard. Studs/gems carry glint phases
  and pulse in the world tick, catching light as she moves.
- **Portrait mirror** (`portraitUltraDetail` in app.js): her
  Wardrobe previews paint the same straps, buckles, stud rows,
  chains, lace scallops, sparkle and fold shading, so previews
  read as detailed as the apartment.

The base black lace set's profile is lace + sparkle only — the
undress floor is exactly itself. Bikinis get straps/buckles/
sparkle, no chains/cuffs/spikes. Every outfit carries some
raised detail ("less generic").

## 2. Lifelike 3D movement — viewer, assignments, props

- **Idle life everywhere** (avatarLife.js): pose/viewer modes no
  longer freeze to breathing-only — head turns, weight shifts
  and breathing stay on under poses, plus new clavicle breath
  rise, out-of-phase upper-arm sway, forearm drift and a second
  head/neck roll rate (hair rides the Head bone, so it reads as
  hair sway). All angles stay inside the existing natural-range
  clamps. A life-intensity scale (0–2) tunes it; 0 holds her
  still for photos. Apartment poses get the same life — no
  stiff stick anywhere.
- **3D Viewer** (Poses panel + world): drag orbits her a full
  circle with tilt up/down and pinch/wheel zoom (0.35–2.2);
  buttons turn/tilt/zoom, a turntable spins her slowly, reset
  recentres. The camera frames her at eye level, floor-aware
  (works upstairs too).
- **Assignments**: 12 presets pairing a pose with a real hand
  prop she holds (Bookworm/book, Coffee Date/mug, Starlight/
  star wand, Rock Star/mic, Photographer/camera, Sweetheart/
  heart, Rainy Day/umbrella, Crow Cuddle/plush, Selfie/phone,
  Rose/flower, Tea Time/teacup, Fan Dance/fan), each with her
  line and Style Points. Props are procedural 3D skinned to her
  hand (`buildHandProp`, 13 props); any pose can mix with any
  prop from the picker.
- **AR**: her picture breathes, sways and bobs with a per-pose
  tilt, a slow-turn toggle rotates her full circle, assignments
  work in AR (pose + prop overlay), new props (cat ears, bow,
  rose, heart, star wand, umbrella), and photos/video carry the
  motion state. Still an honest picture overlay, not anchored
  3D — she just feels alive in it.

## 3. Bigger chat box

The Talk input is now a multi-line textarea: two lines tall to
start, 17px text, grows to 160px as he types so the whole
message stays visible. Enter sends, Shift+Enter makes a new
line. Auto-grow runs on typing, voice transcripts and
programmatic fills; LTR + the 2.4.85 caret-to-end guard are
preserved. Send/mic buttons align to the box's bottom edge.

## 4. Epic gear system

- **Weapons**: 8 new oversized designs (Moonfall Greatsword,
  Starlight Rapier, Rose Reaper, Celestial Staff, Dragon Axe,
  Halo Bow, Crystal Chakram, Void Twin Fangs) — 34 total.
  Every design scales up by tier + level (`epicScale`) so
  high-tier weapons read Final Fantasy-oversized in her hand,
  with a glamour halo ring, orbiting sparkle gems and a crown
  ring at top power, all glinting.
- **Stats + sets** (`weaponStats`, `GEAR_SETS_3D`,
  `gearSetTotals`): Attack, Special, Armor, Toughness, Spirit,
  Dodge, Health, Recover, Glamour, Style, plus a named special
  attack per weapon. Seven matching sets (Moonsteel, Crimson
  Rose, Emberfall, Soulharvest, Starfall, Nightshade, Buster):
  2 pieces wake the set bonus, the full set + weapon unlocks
  the set special and full glamour. The Wardrobe gains an Epic
  gear sets card with a live stats panel, per-piece toggles and
  Equip full set; her armor (pauldrons, chest plate + gem,
  tassets, cape, circlet, floating glamour shards) shows on
  her figure.
- **Style Points**: earned from assignments, set completions,
  weapon upgrades, AR photos and Emberfall wins; ranks from
  Fresh Face to Style Icon. Persisted in state; daily caps per
  source keep it honest.
- **Emberfall**: the 21 epic set pieces exist in-game with the
  same stat blocks. `gearStats` now maps legacy atk/def into
  attack/armor and adds set bonuses + specials; battles use
  them for real — armor/toughness soften hits, dodge slips
  them, spirit scales spell strikes, recover mends each round,
  glamour crits (+Style), combos earn Style, and a full set
  fires its special attack at full meter. Wins pay Style Points
  into both the RPG save and her Style Points total. The Party
  tab shows each hero's full stat panel and set state.

## 5. Bigger home

- **Upstairs floor** at y 3.4 over x −14..15: **Upstairs
  Lounge** (the new bigger living room — big couch, rug, coffee
  table, bookshelf, lamp), **Wardrobe Studio** (two clothing
  racks, vanity + mirror, dress form), **Upstairs Nook**
  (reading chair, daybed, plant), and a **Future Addition**
  room framed with gold floor outline, corner posts and a sign
  — left clear on purpose. Real stairs (12 steps, stringer,
  railing, landing, stairwell guard) rise from the living-room
  hall; the floor slab leaves the stairwell open; balcony rail
  keeps the dollhouse view open. Every upstairs room has its
  own lamp, spots, joins (lounge couch, reading chair, daybed),
  routine entries, room-picker options and chat room names.
- **Paths are floor-aware**: cross-floor routes go hall → stair
  bottom → mid-stair → landing → target; upstairs-to-upstairs
  stays on floor 2; guests, Tony joins, together time and live
  sync all carry floor height. Downstairs furniture, spots and
  footprints are untouched, so every existing routine and join
  keeps working exactly as before.
- **Yard grows**: the lawn widens to x 1.6..12.4 with west and
  east terraces (gate gaps in the side fences, outer rails,
  terrace bench with a join, planters, and a framed future
  garden plot on the west terrace). The park gate and kitchen
  gate are unchanged.

## 6. Skateboards

Real boards now: shaped deck outline (rounded nose/tail,
extruded thin) with kick tails, a speckled grip texture (glow
variant included), a graphic underside per art choice (skull,
flames, roses, galaxy, checker), proper trucks (baseplate,
kingpin, hanger, axle, nuts) and wheels with tires, tread
rings, hubs, spokes and axle nuts that **spin while riding**
(faster mid-trick). Rider lift matches the new deck top so
feet sit on the grip. Skates gain boots with toe caps and
laces, frames, and spinning wheels (inline or quad). Tony's
joining board uses the same builder.

## 7. Wall photo album

- **Persistent store**: photos move out of the state save into
  their own IndexedDB store (`aimmianna-album-v1`, up to 200).
  The legacy in-state album migrates once; legacy copies clear
  only after the store reads back complete (that storage-full
  squeeze was why photos "didn't save long"). If IndexedDB is
  unavailable, photos fall back to the old in-state path —
  never lost.
- **Wall album in 3D**: a framed album on the living-room wall
  shows her real saved photos (textures from the store). Touch
  it (or the coffee-table album) and it lifts off the wall,
  grows and swings its side panels open in 3D, she heads to
  the couch, and the album panel opens.
- **3D album panel**: a perspective carousel — drag side to
  side to move through photos (they rotate and recede in 3D),
  pinch/scroll/Expand buttons zoom the front photo big, tap a
  photo to centre it. Previous/Next/Remove/Add all preserved.
- **Captures land here**: AR photos save into the album (and
  still download), and every save refreshes the wall album's
  photos.

## Verification

`test-2.4.89.js`: **118/118 pass** — version strings; detail
profiles evaluated (base set lace+sparkle only, goth/punk/
bikini profiles read right, every outfit gets detail); idle
life evaluated in pose mode (head turns 0.041 rad, arms sway,
life 0 holds still); chat textarea LTR + auto-grow; gear math
evaluated (34 designs, mythic > common, upgrades raise stats,
set pieces stack, full set unlocks special, all 10 stats > 0);
RPG evaluated end-to-end (gearStats full block + set special,
battle simulates with gear, rewards carry Style Points,
addStylePoints persists); home math evaluated (roomAt upstairs
+ yard terraces, paths climb/descend/stay on floor 2, ground
paths unchanged); skateboard/wall-album/chat markers; hard-rule
markers. Headless 3D smoke (three.js in node, fake skeleton):
garments for sampled outfits, all 9 sampled weapons with
glamour glints, all 7 gear armors, all 13 hand props build
with finite geometry (47/48; "original" builds zero meshes by
design — her baked clothes). `node --check` clean on app.js,
world3d.js, outfits3d.js, avatarLife.js, live.js, rpg.js,
rpg-data.js, rpg-systems.js, rpg-battle.js, sw.js. Prior suites
2.4.83–2.4.88 re-run: only superseded version/literal checks
fail (weapon count 26→34, deck lift 0.103→0.089 for the new
deck top, chat input→textarea, import line grew) — semantics
verified intact.

## Honest limits

- Detail is texture/overlay shading plus procedural 3D pieces
  on her baked figure, not sculpted cloth simulation. Chains,
  cuffs and rip strips sway via two-bone blended skinning, not
  cloth physics; fabric folds are shading, not simulated cloth.
- Oversized weapons, armor and props are procedural 3D from
  shaped primitives with materials and glow — designed per
  piece, not sculpted models.
- AR remains a picture over the live feed, not true anchored
  3D; the living motion is breathing/sway/tilt on that picture.
  Quick Look is still the true-3D placement (quiet/static).
- Downstairs room footprints were kept so furniture, routines
  and joins stay exact — the bigger living space is the new
  upstairs lounge. Upstairs and terrace geometry is procedural
  dollhouse style, matching the rest of her home.
- Album photos persist in this device's IndexedDB; they ride
  backups through album metadata, but the photo bytes
  themselves live on the device (same as Our Files).
- Whether the detail, movement, gear, home and album read
  right is Tony's on-device call. He must close her fully and
  reopen to get 2.4.89; updates install over the top — never
  uninstall, so keys, codes and memories survive.

## Hard rules held

Constitution Rule 1 untouched; adult side Aimmianna only,
Tony-only, PIN-gated, invisible to guests, suggestive never
explicit; Summer/Autumn unchanged; Emmi excluded everywhere;
base lingerie look + undress floor unchanged (its detail
profile is lace+sparkle only); guests unchanged (stage 0,
no viewer/gear/album changes reach guest rendering of her);
her own code/brain/rules locked; she/her never "it"; memory
never wiped (album migration clears legacy photo copies only
after the persistent store verifies complete); update over the
top, never uninstall. APP_BUILD mismatch left alone beyond the
normal version bump. No generated pictures; no declined
generation retried.

Files changed: outfits3d.js, world3d.js, avatarLife.js,
app.js, index.html, styles.css, live.js, rpg.js, rpg-data.js,
rpg-systems.js, rpg-battle.js, sw.js, version.json (2.4.89 /
webBuild 334), test-2.4.89.js (118/118), BUILD_NOTE_2.4.89.md.
