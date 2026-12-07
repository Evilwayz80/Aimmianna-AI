# Aimmianna 3D v2.4.52 — setup wizard escape fix

## Bug (reported by Tony 2026-12-06 ~19:55 EST, iPhone Safari)
First-run setup wizard stuck on screen: all five steps ticked, but tapping
"Done — I'm set up" did nothing, "Later" did nothing, wizard never dismissed.

## Root cause
`.start-ov` in styles.css sets `display: flex`. An author `display` rule beats
the UA stylesheet's `[hidden] { display: none }`, so the `hidden` attribute
never hid `#setupWizard` (or `#startOverlay`). `hideSetupWizard()` sets
`hidden = true`, which changed nothing visually. The wizard was visible from
page load (under the start overlay, which covers it until Enter fades it),
and `maybeShowSetupWizard`'s all-done path returns without hiding — so it
showed even with every step ticked. Both buttons' handlers ran fine; hiding
was a no-op. `.pin-screen` and `.dedication-card` already had the
`[hidden] { display: none; }` override — `.start-ov` was the only overlay
missing it.

## Fix (CSS only, no JS change)
Appended to styles.css:
`.start-ov[hidden] { display: none; }`
With this, `hidden` works again: wizard hidden at load, shown only by
`maybeShowSetupWizard` when steps are left, dismissed by Done / Later.

## Files
- styles.css (fix) + app.js (VERSION 2.4.52, APP_BUILD 293) + sw.js
  (cache aimmianna-3d-v2.4.52) + version.json (2.4.52/293) + this note.
- No AI code, guest codes, live codes, household token, Emmi card, wardrobe
  or RPG files touched.

## On-phone check (Tony)
Fully close Safari (swipe it away) and reopen, tap Enter. The wizard should
not appear at all (everything is already set on his phone). If it ever does,
Done or Later now closes it for real.
