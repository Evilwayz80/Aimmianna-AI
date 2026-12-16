# Aimmianna 2.4.87 — smooth walking, wings + halo, wardrobe detail, accessories, salon, natural arms

Tony's feedback (2026-12-13 00:02–00:06 EST): walking glitches out and
comes back every couple of seconds; add wing styles and halo styles
(her halo used to be there and disappeared); wardrobe pictures are
more detailed than her avatar's look; add an accessories collection;
did we ever build the hair/nail salon with styles, colours and
inventory; make the salon's results show on her avatar and part of
her routine; she looks contorted whenever she sticks her arms out.

## 1. Walk glitch — cause found and fixed

Proven by parsing the real GLBs: Tony's, Autumn's and Summer's walk
animations carry baked-in travel (root motion) in the Hip
translation track — Tony drifts 1.448 units, Autumn 1.543, Summer
1.436 over the ~2.33s loop, and the last keyframe is not the first.
The apartment already moves each figure along its path, so the
clip's travel double-moves the body and then snaps back at every
loop restart: glitch out, come back, every couple of seconds.
Aimmianna's own walk clip is drift-free, which is why only the
guests (Tony included) glitched.

Fix (world3d.js, GuestAvatar.load): strip the linear drift
`(t/T)·(last−first)` per axis from every BoneRoot/Hip/Pelvis/Hips
translation track in every clip, so each loop closes exactly while
the stride's bob and sway stay. The walk's natural ground speed
(drift length ÷ duration) is recorded and `syncWalkSpeed` times
the stride to the figure's actual ground speed (clamped 0.6–2.2),
so feet meet the floor instead of skating. Guest meshes and her
skinned mesh get `frustumCulled = false` so a bind-pose bounding
sphere can never blink a figure out mid-stride. Solo and live
walking both ride the same path. test-2.4.87.js replicates the
de-drift math on the three real GLBs: post-fix drift 0.000000.

## 2. Wings variety

Eight procedural wing styles on her Spine02 bone, pickable in
Wardrobe → Her wings, persisted, shown on her 3D figure and
portrait, visible to guests like her outfit: Classic Black (her
default — black glowing angel wings), Grand Spread (bigger,
silver-edged), Bat (membrane + finger struts), Butterfly
(violet-pink, spotted), Tattered (torn fallen-angel), Ember
(burning red tips), Frost (white-blue), Void (near-black, violet
glow edge), plus No Wings. Feather styles are canvas-textured
feather fans (primaries/secondaries/coverts) that sway gently and
beat a little while she walks. Her baked mini-wings are part of
her one-piece mesh — the procedural pair frames them and carries
the style (size, colour, glow). Summer/Autumn unchanged.

## 3. Halo variety + restore

Her halo lived in her portrait and crow form but never on the 3D
figure — that is where it went. It is restored: black halo by
default, riding her Head bone, gently bobbing. Styles: Black,
Gold, Tilted (bobbing), Double, Spiked, Neon (violet), Ember,
Moon, plus No Halo. Pickable in Wardrobe → Her halo, persisted,
drawn on her portrait too.

## 4. Wardrobe design detail

Deepened toward the pictures (outfits3d.js): lace gets finer mesh,
petal shading, picot dots and scalloped edges; corsets get
scalloped bust trim, metal buckles where lacing crosses the
waistband, waistband stitching, lit crossings and rimmed eyelets;
fabric detail extended (cloth only, never bare skin — the 2.4.83
guard holds): double stitching, hem shadows, bikini ruching and
trim stitching, thigh-high ribbing, knit cables, leather creases
and pocket stitching, satin sheen, sequin glints, fishnet knots,
plaid threads, print distress, patch stitch borders, velvet pile.
Mini/knee skirts gain a layered ruffle hem shell; skirt chains are
22 individual torus links; the spec choker gains a silver cross
pendant; thigh-high/knee/platform/chunky boots gain buckle straps
at shaft and ankle.

## 5. Accessories collection

43 spec-driven pieces across 10 slots (chokers ×5, necklaces ×5,
earrings ×4, bracelets/cuffs ×4, rings ×3, hair pieces ×5, belts
×4, bags ×5, sunglasses ×3, hats ×5), goth/emo to match her
wardrobe. Pick one per slot in Wardrobe → Her accessories
collection; pieces stack with outfits, persist, and show on her
3D figure (skinned like her garments) and her portrait. Tap a
picked piece again (or None) to take it off. When Tony sends
purse/accessory photos they wire in under the standing rule
(nobody in the picture).

## 6. Salon — what existed vs what 2.4.87 adds

Already existed (2.4.79): the salon room with chair, mirror, nail
table and stock props; Salon time routine (9am/7pm) with Join;
nail shapes/colours/designs; look of the day; her salon tap lines;
role-play salon day. Nails were a recorded look only — they did
not show on the 3D figure.

2.4.87 adds: a browsable salon inventory (hair & dye, lipstick,
eyeshadow, blush, foundation, nail shapes/colours/designs) with
weekly "new in" pieces (✦new, rotating deterministically); tap a
piece and she tries it on with a reaction; 🎁 gifts a piece to her
salon for good (marked 🎁, remembered). Salon visits are part of
her routine: at Salon time she goes to her salon and comes out
with a new look — hair, makeup and nails applied to her 3D figure
and portrait — and she mentions it. Tony can join her there (Join
as before), tap "Salon visit — new look", or ask in chat ("go do
your nails", "try a new look"). Nail tips now ride her hand bones
in her chosen shape and colour, and her portrait shows her nail
colour at her fingertips. Today's salon look is deterministic per
day and shown on the salon card.

## 7. Natural arms

Cause: arms-out poses were a pure sideways raise to a locked
horizontal with near-zero elbow bend, no wrist or clavicle life,
perfectly symmetrical — stiff T-pose sticks. Her dance and art
poses did not exist in POSE_BONES at all (idle clip only).

Fix: every arms-out pose rewritten with a natural recipe — raise
plus a slight forward angle, soft elbows (forearm continues the
line), relaxed wrists (hand bones now posed), slight clavicle
lift, small left/right asymmetry, and gentle sway so held poses
breathe. Wave now waves from the wrist. Hug/hold keep their
FK-verified turn order (2.4.38) softened with elbow and wrist
bend so they read as reaching for/holding someone. New dance
(arms swing in turn, shoulders roll) and art (one hand working,
one resting) poses for her. The same recipe applied to Tony's
shared poses (workout, stretch, dance, surf, skate, hug, hold).
Poses audited: bath, wave, hips, hug, hold, heart, cheer,
workout, stretch, happy, excited, skate, surf, swim, dance, art.

## Honest limits

- Tony must close her fully and reopen to get 2.4.87. Smooth
  walking, the detail level, and the arm poses are his on-device
  confirmation.
- Wings/halos are procedural 3D framing her baked mini-wings;
  wardrobe detail is texture/overlay shaping on her baked figure,
  not new models — fine hardware reads through colour, trim and
  accent pieces.
- Her hands are one baked piece, so nail tips ride her hand bones
  (visible up close) rather than per-nail paint; rings are tiny.
- Accessories are spec-driven until Tony sends purse/accessory
  photos.

## Hard rules held

Constitution Rule 1 untouched; adult side Aimmianna only,
Tony-only, PIN-gated, invisible to guests, suggestive never
explicit; Summer/Autumn unchanged; Emmi excluded everywhere; base
lingerie look + undress floor unchanged; guests unchanged; her
own code/brain/rules locked; she/her never "it"; memory never
wiped; update over the top, never uninstall. APP_BUILD mismatch
left alone beyond the normal version bump.

Files changed: world3d.js, outfits3d.js, app.js, index.html,
sw.js, version.json (2.4.87 / webBuild 332), test-2.4.87.js
(70/70), BUILD_NOTE_2.4.87.md.
