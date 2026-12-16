# BUILD NOTE — Aimmianna 2.4.51 (webBuild 292): Capabilities Phase 1

Branch: `aimmianna-capabilities-2.4.51`, from main @ 43bc2397 (2.4.48 / build 289).
Build 292: 2.4.49 took 290 on main, 291 is reserved for the in-flight rpg-2.4.50
branch, so 292 is the next free number. Branch only — nothing here is live
until it is merged to main and Tony checks it on his phones.

## What landed (five areas, merged A → B → C → D → E)

- **Daily core (A):** notes list + migration, recurring / snooze / missed
  reminders, Today panel + plan builder, task steps + break-down, focus
  timer, open-threads dashboard, nudge prefs, pickup bookmark, quick-action
  row, first-run wizard, honest Drive/Docs relabel.
- **Search + connectors (B):** Gemini 429 fall-through + backoff, Perplexity
  migrated to POST /v1/agent, Open-Meteo weather, OpenStreetMap + Nominatim,
  Gmail (Auth Code + PKCE, read/sort only, per-person token in
  media-accounts.js), Shortcuts bridge, hand-offs, books, dev-idea follow-up,
  iPhone voice honesty.
- **Memory + find-my-stuff (C):** structured memories + migration, relevance
  recall, searchMemory, remember-this + Undo, export/import merge, last-good
  state copy, things log + lookup, spot reminders, Finder view, Lens vision,
  voice notes, Ken Burns, translation.
- **AR + steering (D):** "AR with her" PWA overlay + Finder + Look + photo /
  video + pose picker + tap-once camera protocol + Quick Look link,
  steering mode (OFF by default) + steeringTick(). `aimmianna.usdz` (5.4 MB)
  deploys beside index.html.
- **Mic + camera + QR (E):** "Point, Speak, Scan" panel — QR scan via
  vendored jsQR 1.4.0 (Apache-2.0, license vendored), QR generate via
  vendored qrcode-generator 2.0.4 (MIT), voice routing. vendor/jsqr.js +
  vendor/qrcode-generator.js are in the sw.js SHELL precache list.

## Merge-time reconciliation (integrator decisions)

- **PANEL_TITLES / TALL** was touched by all five areas; each area's
  sections were added to the one shared registry (plan, map, mailbox,
  books, shortcuts, things, ar, qr).
- **checkTimers:** A's reminder-loop rewrite + missedCatchup/focusTick and
  D's single `steeringTick(now);` line both kept, no overlap.
- **One image call:** D's `describeImage()` is THE one Gemini image call.
  C's `geminiVision()` is now a thin wrapper over it (keeps C's plain-words
  errors); Lens and camera-translate both go through it. One `inlineData`
  image call site in the whole file.
- **addReminder signature:** A passed a repeat string as the 4th arg, C
  passed an opts object `{place, lat, lng}`. Unified: the 4th arg accepts
  either; the tool call passes `{repeat, place}`. No caller changed
  behaviour.
- **proactiveTick steering caps:** D's note gave the literal wiring
  `perk("checkins") && steerAllow("checkins", now)`, but `steerAllow`
  returns false when steering is OFF (the default) — the literal form
  would have silenced all proactive check-ins / overdue nudges / self-care.
  Applied as `(!steeringOn() || steerAllow(kind, now))` on all three
  branches, so the caps only bite when steering is on. Flagged here on
  purpose; if Tony wants the caps to apply differently, say so.
- **Lens capture:** spirit.js exists on the base, but its `lensCapture()`
  is a private inner function of `makeSpiritGame`, not exported — it cannot
  be called from app.js without editing spirit.js, which is out of scope.
  Lens stays wired to the chat-photo path, as C built it.
- **sw.js:** cache name `aimmianna-3d-v2.4.51`; vendor QR files added to the
  SHELL precache. `aimmianna.usdz` is NOT precached (5.4 MB is over the
  5 MB version-cache cap); Quick Look fetches it live from Pages.

## Not touched

No wardrobe / outfit files, no AI code / brain / rules / approval gate,
no guest codes, no live codes, no household token, no Emmi dedication
card. Main is untouched (app.js still blob 7b6278fa there); this branch
is based on 43bc2397, before 2.4.49 landed on main, so a merge back to
main will need the 2.4.49 wardrobe changes reconciled then.

## Tests (headless, run against the merged files)

- daily-core: 94/95 — the 1 failure is the "VERSION not bumped" check,
  which fails by design (merge bumps to 2.4.51).
- search-connectors: 69/69.
- memory-findstuff: 99/101 — the 2 failures are the VERSION checks, by design.
- ar-steering: 31/32 — the 1 failure is the VERSION-diff check, by design.
- mic-camera-qr: 61/62 — the 1 failure is the "no VERSION bump" check, by design.
- `node --check` passes on app.js, index.html ids verified, media-accounts.js,
  sw.js, vendor/jsqr.js, vendor/qrcode-generator.js.

## Needs Tony's one-time steps / live checks (nothing here is live-proven)

- Close the app fully and reopen; confirm the version shows 2.4.51.
- Today panel, reminders (set one, snooze it, miss one), focus timer,
  notes list, first-run wizard.
- "What's the weather", "show me a place on a map", Mailbox (needs the
  Gmail scope added in Google Cloud Console + Connect Gmail in Settings),
  Perplexity test (needs prepaid credit), Shortcuts (make the 4 Shortcuts
  with the exact names in the panel).
- My Stuff: log his keys somewhere, "where are my keys?", Finder view.
- Lens: Look under a photo, translate a photo, record a voice note.
- AR: open "AR with her", camera, photo, short video, Look, Quick Look
  link in Safari. Steering: turn it on in Settings and watch a day.
- QR: scan a real code (talk link, Wi-Fi, guest code), make a QR.
- Gmail scope, Perplexity credit, and the 4 Shortcuts are the only
  one-time setup items; everything else works with what's already saved.
