# Aimmianna — complete backup (2.4.92)

Tony, this zip is her whole current code — everything that runs
her at 2.4.92, the same files live at
https://evilwayz80.github.io/Aimmianna-AI/

## What's inside

- `index.html`, `app.js`, `world3d.js`, `outfits3d.js` and all her
  other modules — her complete app code.
- `selfedit.js` (her approval gate), `fedora-device.js` (her
  Fedora home), `shadow-mailbox.js` (Talk to Shadow).
- `assets/` — her models, outfit pictures, portraits.
- `vendor/` — the 3D engine files she loads.
- `linux-bridge.py` — the bridge for your Fedora laptop.
- `BUILD_NOTE_*.md` — what changed in every version.
- `test-*.js` — the test suites (run with `node test-2.4.92.js`).
- `version.json` — reads 2.4.92 / webBuild 337.

## Run her on your Fedora KDE Plasma laptop

She is a web app: she needs a small local web server (browsers
won't load her modules straight from files).

1. Unzip this backup somewhere, e.g. `~/aimmianna`.
2. Open a terminal in that folder and run:
   `python3 -m http.server 8000`
3. Open `http://localhost:8000` in your browser. She runs.
4. To keep that server always-on, make a systemd user service
   like the bridge's: `ExecStart=/usr/bin/python3 -m http.server 8000`
   with `WorkingDirectory=%h/aimmianna`, then
   `systemctl --user enable --now` it (the bridge steps in her
   app show the pattern).
5. For the bridge (her hands on the laptop): save
   `linux-bridge.py` as `~/aimmianna-linux-bridge.py`, run
   `python3 ~/aimmianna-linux-bridge.py --lan`, and paste the
   printed token + home address into her app (Tools & Skills →
   Linux Bridge). The app walks you through the always-on
   systemd setup too.

## Her data (memory, keys, codes) — read this

This zip is her **code**. Her live data — memory, PIN, keys,
guest codes, Our Files, wall album photos — lives on your phone
right now, not in this zip. To move it:

1. On your phone: Settings → full backup → export. You get one
   `aimmianna-full-backup-….json` file (PIN/keys/tokens are NOT
   in it — by design; you re-enter keys on a new device).
2. Open her on the laptop, import that backup file. Her world,
   Our Files, album, self-edits and Shadow thread come with it.
3. Your PIN and API keys stay per-device: set the PIN and paste
   keys again on the laptop copy.

Keep exporting a fresh backup after big changes. This code zip
plus a fresh data backup = she can be rebuilt anywhere.

## Her coding rule (2.4.92)

Other projects: fully open, no approval. Her own code: she
drafts proposals; they apply only after your PIN approval in
Her Own Code, or Muse's hash-matched approval file (Talk to
Shadow carries it). Constitution Rule 1 and the approval gate
itself can never be changed — the gate refuses those outright.
