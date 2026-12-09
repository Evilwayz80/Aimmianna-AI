# Aimmianna 2.4.67 — build note

**Version:** 2.4.67 / webBuild 308 (was 2.4.66 / 307)
**Date:** 2026-12-08 ~23:05 EST (logged Dec 8 EST; UTC Dec 9 04:05)
**Trigger:** Tony approved both at 22:47–22:48 EST Dec 8 — a hug and a kiss he can tap in the apartment, and an 18+ mature tab gathering all the grown-up stuff in one private place. Blanket deploy permission for 12 hours from 22:43 EST Dec 8 — deployed live as it landed.

## What was built

All Tony-only, PIN-gated, guests NEVER see any of it. Plain words, big buttons (min 48px).

### 1. Hug/kiss tap in the apartment (app.js, index.html, styles.css)

- Tap her in the apartment and she leans in for a hug: the existing `hug` pose (arms open, heart fx) plus a warm line from her — spoken and written into chat via `deliverHerReply`, so it reads as a chat moment too. The pose holds her still for 90 seconds (existing `doPose` hold), so roaming never interrupts the hug.
- Tap her again within 20 seconds — or tap the little **💋 Kiss** button that appears bottom-centre above the dock — and it's a kiss: the existing `kiss` pose (blow a kiss, "mwah" fx) plus a sweet line in chat. The button hides itself after 20 seconds, when any panel opens, or after the kiss.
- The tap cycle is one pure helper, `hugTapNext(nowMs, windowUntil)`: inside the window a tap is a kiss, otherwise it starts a new hug.
- **Trade-off to tell Tony:** tapping her used to open Talk. Now a tap hugs (then kisses). Talk is still one tap away — the Talk button in the dock, or the More menu. Guests are unchanged: their tap still tries to open Talk and gets the plain "That's Tony's private side" stop, with no hug, no kiss, no button, and no hint either exists.

### 2. 18+ mature tab (app.js, index.html)

- New section `matureSection`, title "18+ — Just Us", tall sheet. Entry in the More menu (`matureHubBtn`, 🔞 18+ — Just Us) next to Tools & Skills.
- Gating, three layers, same patterns as the rest of the app: `openPanel` refuses guests outright, the PIN gate covers it like chat/tools/settings, and the menu button is hidden at load for guests. The kiss button is hidden the same way. Every function behind the tab refuses guests first with the plain toast.
- The tab gathers what already exists — nothing is rebuilt:
  - **🫂 Hug & kiss:** Hug her / Kiss her buttons — same actions as the tap, and the sheet closes first so he watches her do it.
  - **💕 Bedroom:** Cuddle up / Sleep together — call the existing `bedroomActivity`, same as the Bedtime panel buttons.
  - **💬 Private talk:** five buttons — Stay the night, Cuddle in bed, Morning after, Hold me all night, Goodnight in bed — each opens Talk, puts the phrase in as his message, and delivers her existing local private line straight via `deliverLocalReply`, so a live brain never answers these in her place. (Verified: each phrase hits its own branch, not a neighbour — "cuddle in bed" hits cuddle_bed, not bed; "goodnight in bed" hits goodnight_bed, not goodbye.) Plus a "Talk to her, just us" button that just opens Talk.
  - **♰ Wardrobe:** a note that her base look is black lace lingerie, then Take her outfit off / Take EVERYTHING off — the existing `clearWardrobeKind("outfit")` / `resetWardrobe()`, which land on the lingerie base (2.4.65 floor, verified in the logic test) — and "Open the Wardrobe — Take It Off", which opens the Wardrobe panel scrolled to the Take It Off heading (new anchor id `takeItOffHead`).
  - **🛁 Bath:** Bath time — clicks the exact Care-panel bath button, so the same toggle and the same 3D tub; tap again to drain it.
  - A status line at the top refreshes on open: what she's wearing now (`lookSummary()`) plus the note that her base look underneath it all is black lace lingerie.
- Suggestive, never explicit. No Emmi material touched; no wardrobe picks added or removed; no PIN, guest-rule, constitution, or adult-activity/conversation changes beyond gathering them in the tab.

## What changed (files)

- `app.js` — VERSION 2.4.67; `matureSection` in PANEL_TITLES + TALL; guest + PIN gates in `openPanel`; `hideKissBtn()` on any panel open; `case "her"` branches on `isGuest()` to `hugKissTap()`; the 2.4.67 block (`hugTapNext`, `hugKissTap`, `matureHug`, `matureKiss`, `matureSay`, `matureUndress`, `matureBath`, `matureOpenWardrobe`, `refreshMatureTab`, wiring, guest load-time hide); `onPanelOpened` refreshes the tab.
- `index.html` — `matureHubBtn` in the More menu; `kissTapBtn` floating button (hidden by default); the `matureSection` markup; `takeItOffHead` anchor on the Take It Off heading.
- `styles.css` — `.kiss-tap-btn` rule (fixed, bottom centre above the dock, 52px, pink) plus `.kiss-tap-btn[hidden] { display: none; }` (the display rule would otherwise beat the `hidden` attribute).
- `sw.js` — cache version 2.4.67.
- `version.json` — 2.4.67 / 308.
- `test-2.4.67.js` — logic test (in the work tree).

## What did NOT change

- 2.4.57 fixes, 2.4.58 animation, 2.4.59 AR, 2.4.60 Tools & Skills, 2.4.61 Studio, 2.4.62 Git/income/feedback/screenshots, 2.4.63 Video Studio, 2.4.64 Toolbox/Picture/Sound Maker, 2.4.65 lingerie base look + undress floor, 2.4.66 Video/Music Maker, Animation Studio, AR props/rotation — all intact; no other panel was edited.
- `BASE_OUTFIT`, `resolved3DOutfit`, `clearWardrobeKind`, `resetWardrobe` untouched. No reserved-35 outfit id literal added; no wardrobe pick catalogued.
- Pre-existing note (not this patch): `APP_BUILD` in app.js is still 297 while `version.json` `webBuild` is 308 — same drift as 2.4.57–2.4.66. No live effect (`MASTER_RELEASE` is `null`). Left alone.

## Known honest limits

- The hug and kiss are her existing procedural poses (arms/lean + heart/mwah fx), the same as the Poses menu — the GLB has no dedicated hug/kiss animation clips, and this build doesn't fake one.
- On a guest's phone in the live room her body comes from the host; the hug/kiss lines still play locally for Tony, same as any pose asked for on a non-host phone (pre-existing 2.4.23 behaviour).
- If the PIN has gone stale since the 18+ tab was opened, a chat-path button asks for the PIN first and then says the line — it never sends behind the PIN screen.

## Verification

- `node --check` passes on `app.js` and `sw.js`; `version.json` parses.
- **Logic test** (`test-2.4.67.js`, real functions extracted from the tree + static checks): **76 passed, 0 failed** — version strings; tap cycle (inside window → kiss, at/after the edge → new hug, no window → hug); guest gating (openPanel guest + PIN lists, PANEL_TITLES/TALL, tap branch, every mature function refuses guests, load-time hide of both buttons, kiss button hidden by default + hidden by openPanel + CSS `[hidden]` rule); hug/kiss poses exist with their warm/sweet lines and are delivered to chat; all five private chat phrases hit their own branch (plus hug/kiss); undress floor via the real `clearWardrobeKind`/`resetWardrobe` (outfit + manualOutfit land on `lingerie_black_lace`, picks cleared); the tab lists every item and each opens the existing feature (bedroomActivity, clearWardrobeKind/resetWardrobe, bath button click, wardrobe scroll, local chat lines).
- **Harness** `harness-2.4.56.py`: **158 passed, 2 failed** — identical to the 2.4.56 baseline (same two pre-existing texture failures: 'corset strands dark, not red', 'sum midnight_swim: legs skin'). Zero regressions.
- **Tree-vs-live check before deploy:** live Pages copies of app.js/index.html/styles.css/sw.js/version.json were diffed against the tree — removed lines were only this build's own edits (6 in app.js, 1 in index.html, 0 in styles.css, 1 in sw.js, 3 in version.json). The tree matched live 2.4.66 before editing.
- **Deploy:** Contents API, 6 files (app.js, index.html, styles.css, sw.js, version.json, this build note), every local `git hash-object` verified equal to the GitHub SHA. Live `version.json` verified reading 2.4.67 / 308 after Pages lag.

## What Tony should see

After a full close + reopen (PIN unlocks the private side as usual):
1. **Hug tap:** tap her in the apartment — she leans in for a hug, a warm line appears in chat, and the 💋 Kiss button pops up above the dock. Tap her again (or the button) within 20 seconds — she blows a kiss with a sweet line, and the button goes away.
2. **18+ tab:** More menu → 🔞 18+ — Just Us (PIN if asked). Inside: Hug her / Kiss her (the sheet closes so you watch her), Cuddle up / Sleep together (she goes to the bed), five private-talk buttons (each opens Talk and she answers with her private line), Take her outfit off / Take EVERYTHING off (she lands on the black lace lingerie), Open the Wardrobe — Take It Off (jumps to that part of the Wardrobe), and Bath time (she gets in the tub).
3. **Guests see none of it:** no 18+ entry in their More menu, no kiss button, tapping her does what it always did for them, and none of the tab's buttons exist on their side.
4. Everything from 2.4.57–2.4.66 still works as before — base look still the black lace lingerie, undress still lands on it, rings/skirt fixes, 3D animation, AR thumb bar + props + rotation, tools, Studio, Git, Video Studio, Toolbox/Picture/Sound Maker, Video/Music Maker, Animation Studio all intact.
