# Aimmianna 2.4.82 — Tony's avatar head fix (webBuild 327)

Tony must close her fully and reopen to get 2.4.82. Update over the
top, never uninstall — keys, codes and memories survive. Her memory
is never wiped. Whether his head looks right is his on-device
confirmation; the harness/render checks below are not phone proof.

Tony's words: "Can you reduce the front of my face or the whole head
if need be but throat of my head the face sticks out to far."

## What was wrong

His shared-apartment figure (`Tony_0_7ymz.glb`) carries a baked
`head_match` morph target that uniformly enlarges his head ×2.781
about the Head joint, tapered to 1.0 at the neck base (re-baked in
2.4.32 to match Aimmianna's face width). Uniform enlargement moves
the face front forward by the same factor as everything else, so
his face sat far ahead of his chest — exactly what he reported.

Decoded-model measurement (bind pose, model units; the world fit
scales model units ×0.96 from the 1.92 / 2.0 base-height fit).
Head-affected vertices are those with |head_match delta| > 0.01
(110,952 of 1,023,920):

- Before: head bounds 0.606 wide × 0.722 high × 0.739 deep;
  face front at z +0.337.
- After: head bounds 0.443 wide × 0.546 high × 0.431 deep;
  face front at z +0.153.

## What shipped

`GuestAvatar` gained an opt-in `headMorphScale` option. Only
`makeTonyAvatar()` passes it: `{ x: 0.58, y: 0.58, z: 0.35 }`.
When Tony's model loads, after every morph target is pinned on as
before, the `head_match` morph delta is reshaped per axis in
memory before first render:

- **Depth first:** model +Z (the way his face points) is cut to
  0.35 of the baked delta — the front of his face pulls back by
  over half (z +0.337 → +0.153) and head depth drops ~42%.
- **Whole head too:** width and height deltas are cut to 0.58, so
  the head also comes down to a natural size on his body
  (width −27%, height −24%) while staying recognisably him.

Front and side point-cloud renders of the decoded model (before /
after, same framing) were checked: side profile no longer juts
ahead of his chest, front view keeps his face and hair shape at a
smaller, natural size. A geometry guard
(`tonyHeadReshaped2482`) stops the delta ever being scaled twice
on a reload of the same geometry.

Untouched: his GLB file and chunk version (`TONY_VERSION` still
"2432" — no re-download), his 1.92 (5'10") height setting, body,
skeleton, animations, join poses, and every other figure —
Aimmianna, Summer and Autumn construct without the option and
load exactly as before. His private Game Mode figure
(`life-figures.js`, the older `Tony_0_vvq4.glb`, no head_match
morph) is unchanged.

## Hard rules held

Constitution Rule 1 untouched. Adult side Aimmianna only,
Tony-only, PIN-gated, invisible to guests, suggestive never
explicit. Summer/Autumn unchanged. Emmi excluded everywhere.
Base lingerie look + undress floor unchanged. Guests unchanged.
Her own code/brain/rules locked (Tony+Muse only). She/her, never
"it". Memory never wiped. APP_BUILD mismatch (297) left alone
beyond the normal version bump. No generated pictures; no
declined generation retried.

## Honest limits

- Tony must close her fully and reopen to get 2.4.82; update over
  the top, never uninstall.
- Whether his head looks right — front and side, standing and in
  join poses — is his on-device confirmation. The measurements
  and renders here are bind-pose harness checks, not phone proof.
- The reshape is a per-axis morph-delta scale, not a re-sculpt:
  his face keeps its shape, just pulled back and sized down. If
  he wants it smaller or bigger still, the three factors are the
  one place to tune.
- His crown still sits above the 1.92 base-height fit in bind
  pose because the baked morph raises it (measured crown ≈2.30
  world units before, ≈2.14 after); the 1.92 setting and body
  scale were deliberately not changed in this fix.

## Files changed

- `world3d.js` — `GuestAvatar` `headMorphScale` option + per-axis
  `head_match` delta reshape in `load()`; Tony passes
  `{ x: 0.58, y: 0.58, z: 0.35 }`.
- `app.js` — version string 2.4.82 only.
- `sw.js` — cache `aimmianna-3d-v2.4.82b`.
- `version.json` — 2.4.82 / webBuild 327.
- `test-2.4.82.js` — 23 checks, all passing.
