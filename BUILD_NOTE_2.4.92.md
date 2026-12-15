# Aimmianna 2.4.92 — wardrobe, halo, Fedora home, unlocked coding, Talk to Shadow

Tony, 2026-12-14 evening into 2026-12-15, five jobs: the Wardrobe
kick-out, halo/pose defects, his Fedora KDE Plasma laptop as her
device, unlocking her coding, a complete backup — plus "can she
communicate to you".

## 1. The Wardrobe kick-out

"The items towards the bottom of the list, every time I click on
one, it kicks me out and makes me reload." Cause: iOS memory
pressure. The closet held all 182 full-size card pictures (~3.6 MB
decoded each), rebuilt the entire grid on every tap, leaked a
MutationObserver per tap, and composed previews with fresh
full-size canvases and undisposed GPU textures. Scrolling deep
loaded the whole list into the page until the system reloaded it.
No outfit was broken — all 182 specs paint and build clean.

Fix: card pictures load only near the screen and release far from
it; taps update cards, the try-on bar and the carousel in place
(scroll place survives); one shared preview observer; composes
serialise on reused canvases with cached masks; skirt/boot textures
dispose; every click path is error-isolated with a plain-words
fallback instead of a reload. The 2.4.91 self-heal now fires only
on a genuine pre-boot module-load failure — never on a runtime
error, never after boot (its watchdog previously fired on any
recorded error past 30s).

## 2. Halo, floor-lying, bed, salon chair

One root cause drove three of the four: a single mode string
controlled both her body placement and her bone pose, and a
temporary pose override replaced it wholesale.

- **Halo:** the 2.4.88 lift was in Head-bone local units along a
  twisted, forward-tilted axis; measured on her real figure the
  ring's lowest point sat inside her hair. The halo is now built
  in world units and anchored every frame to her measured head
  top, clearing her hair in every pose and style, pushed out
  while lying so it clears the pillow.
- **Lying on the floor after a wardrobe pick:** a stale bedtime
  "lie" override survived the walk to the vanity and outranked
  its standing pose. Now the spot owns her body; overrides layer
  bones on top; a lie override at a standing spot is ignored as
  stale; going somewhere clears the override; wearing an outfit
  snapshots and restores pose/spot/position, so an outfit change
  can never move her.
- **Standing on the bed:** Tony's join set `cuddleLie`, which the
  body code didn't recognise as lying. Same-family overrides now
  own the body variant — she lies in bed, head on the pillow,
  and Tony's join matches.
- **Salon chair:** `setPose("art")` replaced "sit", standing her
  inside the chair. The whole class was re-measured against her
  figure: a systematic ~9 cm seat sink fixed, PC-chair legs,
  bath feet on the tub floor, benches facing their view, the
  upstairs lounge spot off the coffee table, the daybed head on
  its pillow, a nail stool built, furniture heights matched to
  her legs, Tony's joins re-measured to the same surfaces.

## 3. Fedora KDE Plasma — her permanent home

Her devices list now includes the **Fedora KDE Plasma laptop**:
her always-on permanent home and programming/developing/coding
platform. The Linux Bridge (v2.0) speaks Fedora: `--lan`
home-Wi-Fi mode with the token still required (exposure stated
plainly everywhere it can be enabled — anyone on the home Wi-Fi
with the token could run commands as Tony; without it, nothing
but a hello), an authed `/ping` probe so "connected" is only
ever shown after the bridge actually answers, and always-on
setup as a systemd user service with the exact commands, in-app
and via `--print-systemd-unit`. When connected, Solo Studio
finished builds save to the laptop automatically (a save failure
never fails the build) and Connections shows it as her dev home.

## 4. Her coding unlocked (Tony's rule, 2026-12-15)

"Unlock her so she can write to her code but must be approved by
you or me; any other coding unlocked, no blocks; only her own
code needs approval."

- **Other projects:** fully open — no approval, no blocks. The
  old hard refusals in Studio/draftCode are gone.
- **Her own code:** she drafts a proposal (plain-words summary +
  readable diff + full replacement files). It applies only after
  **Tony's PIN approval** in Tools & Skills → Her Own Code, or
  **Muse's approval file** (hash-matched; the mailbox carries
  it). Before applying, the gate snapshots her current code;
  one-tap rollback restores any snapshot. Approved code serves
  as an on-device override over the deployed files (the service
  worker never overrides `selfedit.js` itself); approved
  brain-prompt wording applies to her next reply. If a boot
  fails with overrides active, the self-heal sets them aside and
  Her Own Code offers rollback. Overrides persist across version
  bumps until rolled back or set aside.
- **Never:** Constitution Rule 1 and the approval gate itself are
  refused by the gate outright — no PIN and no Muse approval
  overrides that.
- Honest limit, stated in-app: the hash match proves an approval
  is for that exact proposal; it is not cryptographic identity
  proof. Self-edits live on-device as overrides; Tony + Muse can
  bake approved changes into a deployed build.

## 5. Talk to Shadow

She can write to Muse (Shadow). In Talk to Shadow she (or Tony)
composes a message; it saves as a packaged file in Our Files,
status **ready to send** — never a fake "sent". Tony sends it in
chat and marks it sent; Shadow's reply pastes/imports back into
a visible thread log, and she acts on it — a reply carrying the
approval block runs the gate's hash check. Her brain has a
`draftShadowMessage` tool (coding questions, bugs she found,
approval requests) and a `proposeSelfEdit` tool. In-app text is
plain about it: messages travel through Tony; she cannot reach
Shadow directly yet.

## 6. Backup completeness

The one-file backup now also carries Our Files contents (base64),
wall album photos, skate state, the self-edit store, the Shadow
thread and the Fedora address (never the token). Restore merges
by id and never deletes anything the file does not hold; older
backup files still restore, leaving newer sections untouched.
PIN/keys/tokens handling unchanged — never in the file.

## Verification

- `test-2.4.92.js` (load test): **56/56** — graph links clean at
  40 modules with the three new modules precached stamped;
  self-heal, override serving and hard-rule checks pass.
- `test-wardrobe-2.4.92.js`: **75/75** — all 182 outfits paint,
  build and click through in order; self-heal fires only on
  pre-boot module failure.
- `test-poses-2.4.92.js`: **177/177** — per-spot seating against
  measured furniture, bed head-on-pillow, bath geometry, halo
  clearance all styles upright and lying, outfit-apply
  invariance, Tony join heights.
- `test-selfedit-2.4.92.js`: **99/99** — Tony-PIN apply, Muse
  hash match/mismatch, Rule-1 and gate refusals under both
  approvals, snapshot/rollback exact, Fedora honest probe,
  mailbox round-trip, backup coverage and no-wipe restore.
- Prior suites: only superseded checks fail (version stamps;
  2.4.85 spot literals replaced by the 2.4.92 re-measurement;
  the 2.4.88 halo lift replaced by the measured anchor; the old
  own-code lock literal — removed by Tony's unlock rule; the
  2.4.86 portrait-import literal now carries its version stamp,
  semantics verified by the wardrobe suite).
- `node --check` clean on every touched file; `linux-bridge.py`
  compiles; its systemd-unit output was read and verified.

## Honest limits

- Tony must close her fully and reopen to get 2.4.92 (update over
  the top, never uninstall). Whether the wardrobe list, halo,
  poses and salon read right is his on-device confirmation.
- The Fedora connection needs him to run the bridge on the laptop
  (plain steps in-app); status stays "not connected" until it
  answers.
- Muse's approvals travel through Tony via the mailbox — no live
  link yet.
- The complete backup zip (code + README) is separate from her
  in-app data backup: live data (memory, keys, codes) lives on
  his phone until he exports it with the in-app backup.

Hard rules held: Rule 1 untouched and gate-enforced; adult side
Aimmianna only, Tony-only, PIN-gated, invisible to guests;
guests never see devices, Linux, coding or approvals; Summer/
Autumn unchanged; Emmi excluded; base lingerie look + undress
floor unchanged; she/her; memory never wiped; `APP_BUILD`
mismatch left alone; no generated pictures of her.
