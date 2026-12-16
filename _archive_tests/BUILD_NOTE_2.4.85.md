# BUILD NOTE — Aimmianna 3D v2.4.85 (webBuild 330)

Date: 2026-12-12. Tony's reports: "And why is my keyboard typing in reverse
when I chat with her" (four Android screenshots), then "Same in bathtub bed",
"Couch", "Skatepark hammock", then "Need her to be a programmer and developer
for new apps games projects" and "She won't make she only drafts it."

## 1. Chat typing in reverse — cause and fix

Cause: the chat lives inside `#sheet`, the sliding panel. The panel always
carried `transform: translateY(105%)` (closed) / `translateY(0)` (open) plus
`backdrop-filter`. Android Chrome's keyboard has a long-standing bug with
text inputs inside transformed ancestors: the caret sticks at the start of
the field, so every new character inserts at position 0 and the text comes
out reversed. No CSS `direction: rtl`, `unicode-bidi`, `scaleX(-1)`, or JS
string reversal existed anywhere in the app — the transform was the cause.

Fix:
- `.sheet.open { transform: none; }` and `body.chat-first #sheet { transform: none; }`
  (styles.css). The open/close slide still animates (a transform-to-none
  transition interpolates through the identity).
- Guard rule `:where(input, textarea, select) { direction: ltr; unicode-bidi: normal; text-align: left; }`
  — zero specificity, so deliberate rules (e.g. centered PIN entry) still win.
- `dir="ltr"` on the chat input (index.html).
- Caret guard in app.js: on focusin of any text input/textarea, if the field
  has text and the caret sits at 0/0, move it to the end. Covers Talk,
  notes, search, and settings fields — every input shares the sheet ancestor,
  so one fix covers the whole defect class.

## 2. Furniture occlusion — cause and fix

Cause: her `POSE_BONES` had no sit/lie/bath/cross-legged entries at all — no
leg bends. The body code only lowered her (sit −0.42, bath −0.62) with
straight legs, so she sank into every seat; arrival also forced y=0 (or 0.68
for lying) regardless of seat height. Tony's avatar got proper sit bends in
2.4.75; hers never did. The salon chair was also built with its back on the
camera side of the seat, and her salon spot used a standing "art" pose.

Fix (world3d.js):
- New POSE_BONES: `sit` (thigh 1.42 / calf 1.38), `bath` (reclined, arms to
  the rim), `lie` (legs relaxed, arms down), `crossleg`; leg bends added to
  `read`, `coffee`, `type`, `skate`, `surf`. Swimming sinks to the waterline.
- Lying uses a proper pivot rotation (YXZ order) so she can lie along the
  hammock's length (heading π/2) instead of across it. Sitting/bathing, her
  model faces the spot's heading instead of billboarding to the camera.
- Every sit/lie spot now carries a measured seat height (`y`) and facing
  (`heading`); arrival and placement apply them. Measured seat tops: couch
  0.59, bench 0.53, garden bench 0.505, salon chair 0.68, bed covers 0.68,
  tub rim 0.78 / water 0.6, bistro stools 0.58, barista stools 0.65, lounge
  chairs ~0.365, hammock cloth 0.62, PC chair 0.55.
- Salon chair rebuilt in local coordinates with the back behind the sitter;
  a second salon chair added for Tony's avatar and a nail stool added (his
  salon_nails join had no stool at all).
- Salon chair spot pose is now "sit"; she sits in the tub with her back at
  the −x end, lies on top of the bed covers, sits on the couch cushions
  facing the TV, and lies in the hammock along its ropes.
- Skateboard group raised so the wheels touch the ground (deck top 0.103)
  and riders stand on the deck/skates instead of sinking through them;
  trick paths unchanged. Surf numbers were already right.
- Tony's JOIN_PLACES re-measured against the same furniture (couch, bed,
  bedside, kitchen table, bench, PC desk + a second desk chair mesh, salon
  chair, nail stool, hammock, pool deck, barista bar, smoke lounge, sakura,
  ritual rug, towels, stargazing).

## 3. Developer workflow — she finishes real builds

Tony: "She won't make she only drafts it." Solo Studio and her job shifts
now run a real developer workflow:
- **Plan**: `makePlan` — what it is, 3–6 features, 3–6 build steps, each
  step a complete working piece. Shown as a checklist in the project.
- **Build → test → fix loop**: `devLoop` builds each plan step with her
  brain, runs her sandboxed test runner (loads the app, presses every
  button), fixes problems with her brain (up to 3 rounds per step), retests,
  and only then marks the step done. Plain-words progress in her work log.
- **Finished builds, not drafts**: when every step is built and the final
  test passes, `finishBuild` snapshots a finished build (v1.0.0, then minor
  bumps), writes version notes, and the build is playable immediately
  (Play finished build button + Her Apps arcade). Tweaks produce a new
  finished version. Store release still goes through Tony's approval —
  playing a finished build does not need it.
- **Job shifts do real work**: `runStudioJobShift` calls `studio.devShift`,
  which finds or starts the project, plans it, and builds the next steps for
  real; progress is plan steps done. With her brain off she plans only and
  says so plainly — no fake progress.
- "Build it for me" (new app) and "Change this app" run the same loop.
  Share finished build exports a zip (index.html + README) via the share
  sheet or download.
- Honest limit stated in-app: she builds web apps/games that run in the
  browser; store-ready native apps still need Tony + Muse.
- Her own code/brain/rules stay locked: BUILD_RULES + the OWN_CODE guard run
  on every plan/build/fix call, unchanged.

## Hard rules held

Constitution Rule 1 untouched. Adult side Aimmianna only, Tony-only,
PIN-gated, invisible to guests, suggestive never explicit. Base lingerie
look and undress floor unchanged. Summer/Autumn unchanged. Emmi excluded
everywhere. Guests unchanged. Her memory never wiped. APP_BUILD mismatch
left alone beyond the normal version bump. No generated pictures; no
retrying declined generation.

## Honest limits

- Tony must close her fully and reopen to get 2.4.85.
- Whether typing reads right and she sits right in the salon chair, tub,
  bed, couch, hammock, and skatepark is his on-device confirmation — the
  harness checks code, not phone feel.
- Her developer workflow needs her brain on (Gemini key) to write code; with
  the brain off she plans only and says so.
- Finished builds are web apps/games playable in the browser; native
  store-ready apps still need Tony + Muse.
