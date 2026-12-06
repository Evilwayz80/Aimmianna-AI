# 2.4.48 — Solo Creator Studio

Her one place to make apps, open from the menu: **Solo Studio**.

## What she can do
- **Projects**: a home screen showing every app project, its stage, version, open bugs, and anything waiting for Tony.
- **Build**: describe an app in plain words and she writes it, or start from a template. Includes a live phone/tablet preview, toolbox, code checker, console and terminal, saved versions, and her chat code drafts.
- **Start to finish**: tap "Let her finish it" and she writes it, tests it (presses every button and fills every box in a locked sandbox), logs bugs, fixes them (up to 3 tries), writes the notes, and sends it to Tony.
- **Pipeline**: Build → Test → Beta → Release → patches (1.0.1, 1.1.0, 2.0.0). Approved betas and releases are saved copies, so her edits never break what's live.
- **Bugs & updates**: log bugs or ideas yourself, from the console, from beta testers, or from feedback; she can fix any of them.
- **Monitor & repair**: a daily health check on every live app, crash reports while people play, and star ratings with comments. Problems become bugs. With self-repair on she fixes them and sends Tony the patch.
- **Store kit**: listing text (she can write it), an icon maker, and a zip ready for itch.io (free), a free website, or Google Play through PWABuilder (Google charges a one-time $25 fee).
- **Lessons**, **Her Apps** (released apps as a room in her apartment, plus betas to try), **Vibes / Keepsakes / Teach her**, and studio backups.

## The rules
- She writes NEW apps only. Her own app and AI code stay locked (only Tony and Muse).
- Beta and release always need Tony: his role, on Windows, with his PIN.
- Apps run in a locked sandbox with no access to her data or keys.
- Everything saves in her world (`state.studio`) and is included in the full backup. Restored projects start back at Build.

## Files
- `studio.js` (new), `app.js`, `index.html`, `sw.js` (cache v2.4.48), `version.json`.
