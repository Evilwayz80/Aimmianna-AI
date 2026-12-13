# Aimmianna 2.4.90 — the second floor stops blocking the camera

Tony, 2026-12-13, with two iPhone screenshots: **"The second floor is
interfering the camera angle."** In the Upstairs Lounge the view was cut
by the floor slab with the camera awkwardly behind/above them; in the
Living Room the whole screen was the upstairs floor plane and she
wasn't visible at all.

## The cause

The 2.4.89 upstairs slab sits at y 3.4 across the whole house. The old
camera never knew about it:

- Downstairs, Follow Her put the camera at about y 3.8 — above the
  slab, looking down through it. The sightline to her crossed the
  slab, so the upstairs floorboards filled the screen.
- Room views were higher still (about y 5.7), straight through the
  slab.
- Upstairs, the same steep angle put the camera above the back wall,
  so the slab edge and the downstairs band split the frame.

## What changed (world3d.js only, plus version bumps)

- **Dollhouse cutaway per viewed floor.** The upstairs slab,
  partitions, balcony rail, stairwell guard and upstairs furniture
  now live in one group that fades out while a downstairs room is
  being viewed, and fades back in on her floor. The upstairs back
  walls stay up (the house reads as continuing upward, never as a
  blocker), and the stair landing stays with the stairs. The floor
  fades on its own cloned materials, so nothing downstairs ever
  fades with it.
- **Camera framing per floor** (`camWantMath`, pure and harness-proven):
  - Downstairs framing is byte-for-byte the 2.4.89 numbers — it just
    works now, because the slab is gone from the view.
  - Upstairs, Follow Her frames closer and lower (portrait distance
    4.3, elevation 0.34 instead of 5.0/0.5), so the lounge couch
    reads from the front instead of over the slab edge.
  - Upstairs room views cap their distance (11 portrait / 10
    landscape) and use a gentler angle, so a whole upstairs room
    fits without the camera climbing over the house.
  - Outdoor rooms (yard, park, beach, garden, builder) keep the
    house standing — the camera is already in front of it.
- **Stair transit.** Mid-climb her feet sit in the stairwell slot
  behind the slab's front strip. Low on the stairs the camera ducks
  level so the sightline passes under the strip; near the top it
  rises so the sightline clears over it into the slot. The viewed
  floor flips exactly once (at y 2.2), and the fade follows it — no
  frame where the slab fills the screen.
- **Slab-band and ground clamps** (`clampCamY`): the travelling
  camera, the 3D Viewer orbit and the gyro shift can never sit
  inside the slab band over the house footprint or under her floor.
- **Taps and people follow the cutaway.** Taps pass through the
  faded floor to the room actually being viewed; nobody floats on a
  hidden floor (anyone upstairs steps out of the render while
  downstairs is viewed, and back the moment their floor is viewed —
  their walks and fades keep ticking untouched); her speech bubble
  doesn't hang over the cutaway.
- **Small fix along the way:** the gold caps on the downstairs
  partition posts poked through her upstairs floorboards; they now
  stop under the floor (the salon's cap, with no floor above it,
  stays).

Nothing else moved: routines, spots, paths, joins, wardrobe, gear,
album, guests and the adult side are exactly as 2.4.89 left them.
Constitution Rule 1 untouched; she/her everywhere; her memory never
wiped; update over the top, never uninstall. The `APP_BUILD`
mismatch was left alone beyond the normal version bump.

## Verification

`test-2.4.90.js` — **39/39 passed.** It evaluates the real camera
math and proves, in portrait and landscape:

- all 72 spots frame her clear (downstairs spots fade the upstairs
  out; upstairs spots keep it and every sightline to her head and
  feet clears the slab; outdoor spots keep the house and clear it);
- all 15 room views clear the same way, camera always in front;
- the stair transit flips the viewed floor once with no
  slab-crossing sightline at any sampled height;
- the viewer orbit (full circle × tilt × zoom extremes, four spots)
  never lands in the slab band or under a floor;
- downstairs follow framing matches the 2.4.89 formula exactly;
- the lounge-couch camera sits lower than the old slab-splitting
  angle (6.11 vs 7.08) with a clear sightline.

Prior suites re-run: 2.4.89 fails only its three superseded version
checks (115 passed); 2.4.83/84/87 likewise; 2.4.85/86/88 fail only
checks superseded by 2.4.89 (chat textarea, skateboard rider,
weapon count, portrait import line) plus versions. No regressions
from this build.

## Honest limits

- Tony must close her fully and reopen to get 2.4.90.
- Whether the camera reads right on both floors is his on-device
  confirmation — the harness proves the geometry, his phone proves
  the feel.
- Mid-stair, during the half-second the camera swings from its low
  duck to its high rise, her feet can pass behind the floor edge
  for a blink (her head and body stay in view the whole climb) —
  the same way real stairs hide feet for a step.
- The cutaway is a fade, not a rebuild: while downstairs is viewed
  the upstairs back walls still stand, by design, so the house
  reads as a house. If Tony wants the walls gone too, that's a
  one-line change to ask for.
