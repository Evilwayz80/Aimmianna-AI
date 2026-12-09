# Aimmianna 2.4.68 — build note

**Version:** 2.4.68 / webBuild 309 (was 2.4.67 / 308)
**Date:** 2026-12-08 ~23:20 EST (logged Dec 8 EST; UTC Dec 9 04:20)
**Trigger:** Tony reported at 22:32 EST Dec 8 that free Gemini voice lasts only about five conversations and she drops back to the phone's default voice. He is trying to pay for the extra AI brain later today. Blanket deploy permission for 12 hours from 22:43 EST Dec 8 — deployed live as it landed.

## Finding: which voice link runs dry first

**The Gemini voice (TTS) is the link that runs dry.** Evidence, all verifiable:

1. **It is the only voice service with a key saved and switched on.** Typecast / Fish Audio / ElevenLabs keys are empty in state — Tony never supplied them (Typecast key and voice ID are still pending from earlier notes). On the web the free neural voice is skipped because there is no voice server on GitHub Pages. So on iPhone/web the cascade is really **Gemini → device voice** — which is exactly the symptom Tony sees: about 5 conversations, then the phone's default voice, while the brain still answers in text.
2. **The free TTS allowance is small.** Outside reports put it at roughly 10–100 voice lines a day. Google doesn't publish the exact number — it only shows in AI Studio for his own project. Each spoken reply is one TTS request, so ~5 conversations fits a small daily allowance. (For comparison, the chat brain's free tier is far larger, which is why the brain keeps answering while the voice drops.)
3. **The app cannot see remaining quota.** Google sends no remaining-quota headers in API responses (verified by an independent check in Nov 2026: one tier header, zero rate-limit/quota/remaining headers). The app only learns the allowance is spent when a call comes back **429**. RPD quotas reset at midnight Pacific time.
4. **Second defect, in this file:** a 429 was treated like any transient error — retry on the next line, 10–30s lockout after repeated failures — so a spent daily allowance was retried line after line and she fell to the device voice silently after the first failure. The status line only said anything on the first failure.

**What was NOT claimed:** the exact free-tier number (Google doesn't publish it; the app can't see it). The build note and the in-app meter both say "roughly 10–100" as an outside estimate and label the meter counts as measured-by-the-phone, not Google's number.

## What was built

All in Settings (Tony-only, PIN-gated like the rest of Settings). Plain words, big buttons.

### 1. Smooth fallback — a spent voice stays spent, and says so (app.js)

- `geminiSpeak` now keeps the HTTP status on the error (`err.status`), so the caller can tell a spent quota (429) from any other failure.
- In `speakReply`, a 429 calls `noteGeminiVoiceQuotaHit()`: the free voice is marked spent for the rest of the day (`voiceUsage.spentDay`), she stops calling it entirely (the provider list skips Gemini while spent), and the app says plainly: *"Free Gemini voice used up for today — she's talking in her phone voice until it resets at 3:00 AM your time (midnight Pacific)."* Toast once, on the first quota hit of the day.
- Non-429 failures keep the old behaviour: retry on the next line, 10s lockout after the 2nd, 30s after the 3rd+.
- The success branch now labels the device voice with the reason when the free voice is spent: *"Voice: Device voice (free Gemini voice used up today — resets 3:00 AM)"* — in the status line and the speech bubble. No more silent downgrade.
- The Preview button refuses a call on a spent allowance instead of burning one: *"Free Gemini voice used up for today — try the preview again after it resets at 3:00 AM your time."*
- `refreshGeminiVoiceStatus()` shows the spent state in Settings too.

### 2. Usage meter — "Her voice use — today" (app.js, index.html)

- New `state.voiceUsage` (merged on load like the other nested state): `{ day, geminiLines, geminiFails, quotaHits, deviceLines, spentDay, lastVoice }`. Counts reset on a new local day. Only what this phone can measure:
  - Gemini voice lines spoken today (counted on success in `speakReply`).
  - Phone-voice lines today (counted the same way).
  - Times the free voice said "too much" today (429s).
  - Times her Gemini voice didn't work today (non-429 failures).
- The meter names the voice she's on right now (from the last spoken line, or the enabled voice if nothing's been said yet).
- The reset line says plainly: *"Free voice resets at 3:00 AM your time (midnight Pacific). Google doesn't tell this app how much free voice is left — these counts are what this phone has played, so they're a guide, not Google's number."* No provider-side quota number is ever invented.

### 3. Paid panel — "Longer voice — the paid way" (index.html)

- What paying unlocks: longer voice. Free allowance is small (roughly 10–100 voice lines a day, Google doesn't publish the exact number; Tony's own count is about 5 conversations). Once billing is on for the Google project, the daily voice allowance jumps to thousands of lines a day.
- What it costs — **rough, check before you pay** (prices from Google's published rates, checked Dec 2026 via three independent sources, all agreeing): her voice (Gemini 3.8 Flash-Lite TTS) costs about **$0.54 for a whole hour of talking through Dec 31, 2026, then about $1.08 an hour from Jan 1, 2027**, when Google's prices double. A whole evening of talking costs well under a dollar at today's rates — flagged as an estimate, because Google bills by the token, not by the minute, and the price can change. The brain is billed separately at Google's rates.
- How he pays — he does it himself, the app never takes payment details: 1) aistudio.google.com, same Google account as the key; 2) turn on billing for the project (the Aimmianna project), card or PayPal; 3) the same key then runs on the paid tier — nothing new to paste into the app; 4) a budget alert in Google Cloud can tell him when spending reaches an amount he chooses. If he ever pays $100 in total and waits 3 days, Google raises the daily voice allowance to 10,000 lines a day — flagged as Google's stated rule, check before you pay.
- Remembering: her remembering across days lives in her memory store on this phone — already his, costs nothing. Paying helps her hold more of a long conversation in mind at once.

## What changed (files)

- `app.js` — VERSION 2.4.68; `voiceUsage` in DEFAULT_STATE + load merge; the 2.4.68 block (`voiceUsageToday`, `geminiVoiceSpentToday`, `isGeminiQuotaError`, `noteGeminiVoiceQuotaHit`, `refreshVoiceMeter`); `geminiSpeak` keeps the HTTP status; `speakReply` skips Gemini while spent, handles 429s plainly, counts lines by voice, labels the device voice with the spent reason; `refreshGeminiVoiceStatus` shows the spent state and refreshes the meter; preview button refuses a spent allowance; meter element assignments.
- `index.html` — "Her voice use — today" meter (voiceMeterNow/Counts/Reset) + "Longer voice — the paid way" panel, in Settings under "Her speaking voice".
- `sw.js` — cache version 2.4.68.
- `version.json` — 2.4.68 / 309.
- `test-2.4.68.js` — logic test (in the work tree).

## What did NOT change

- 2.4.57 fixes, 2.4.58 animation, 2.4.59 AR, 2.4.60 Tools & Skills, 2.4.61 Studio, 2.4.62 Git/income/feedback/screenshots, 2.4.63 Video Studio, 2.4.64 Toolbox/Picture/Sound Maker, 2.4.65 lingerie base look + undress floor, 2.4.66 Video/Music Maker, Animation Studio, AR props/rotation, 2.4.67 hug/kiss + 18+ tab — all intact; no other panel was edited.
- No wardrobe picks, PIN, guest rules, constitution, adult activities/conversations, or Emmi material touched.
- Pre-existing note (not this patch): `APP_BUILD` in app.js is still 297 while `webBuild` is 309 — same drift as 2.4.57–2.4.67. No live effect (`MASTER_RELEASE` is `null`). Left alone.

## Known honest limits

- The meter counts what this phone played. It cannot see Google's quota, so it can never say "you have N lines left" — only "she has used N lines today, and the free voice said 'too much' N times." If Tony talks to her from another phone, that phone counts its own lines.
- The exact free daily allowance is unknown to the app (Google shows it only in AI Studio for his own project). The "roughly 10–100" figure is an outside estimate; Tony's own ~5 conversations is the real-world number for his project.
- The paid prices are Google's published rates as checked Dec 2026. They double on Jan 1, 2027, and Google can change them — the panel says "check before you pay" twice.
- A 429 is treated as "spent for the day" because RPD quotas reset at midnight Pacific. A 429 that is really a short rate-limit burst (too many lines in one minute) is also treated as spent for the day — the safe side for the free tier, since the app can't tell the two apart from the response. If that ever misfires, the voice comes back on its own the next day.
- The greeting clip is a pre-recorded file, not a Gemini call — it doesn't use the voice allowance and isn't counted in the meter.

## Verification

- `node --check` passes on `app.js`, `sw.js`, and `test-2.4.68.js`; `version.json` parses.
- **Logic test** (`test-2.4.68.js`): **41 passed, 0 failed** — version strings; rollover (new day resets counts + spent, same day keeps them); quota detection (429 yes, 400/403/500/timeout/no-status no; quota hit marks spent, second hit counts up); meter (names current voice, shows measured counts only, labels them a guide not Google's number, names the 3:00 AM reset, says phone voice when spent); fallback chain (Gemini skipped while spent, device voice still last, 429 branch marks spent + says so plainly, non-429 keeps the backoff, lines counted by voice, device voice labelled with the spent reason, geminiSpeak keeps the status, Settings status shows spent, preview refuses a spent allowance); HTML (meter ids once each, paid panel says "check before you pay" twice, only the verified prices $0.54/$1.08/$100, Jan 1 2027 doubling, app never takes payment details, same key works after billing, remembering across days is free, free allowance as a rough range not a promise); light regression (2.4.67 mature tab, 2.4.65 lingerie base, 2.4.66 AR rotation, cascade order).
- **Harness** `harness-2.4.56.py`: **158 passed, 2 failed** — identical to the 2.4.56 baseline (same two pre-existing texture failures: 'corset strands dark, not red', 'sum midnight_swim: legs skin'). Zero regressions.
- **Tree-vs-live check before deploy:** live Pages copies diffed against the tree — removed lines were only this build's own edits (14 in app.js, 0 in index.html, 0 in styles.css, 1 in sw.js, 3 in version.json). The tree matched live 2.4.67 before editing.
- **Deploy:** Contents API, 5 files (app.js, index.html, sw.js, version.json, this build note), every local `git hash-object` verified equal to the GitHub SHA. Live `version.json` verified reading 2.4.68 / 309 after Pages lag.

## What Tony should see

After a full close + reopen:
1. **Settings → Her speaking voice:** a new "Her voice use — today" section showing which voice she's on right now, the counts (Gemini voice lines, phone-voice lines, times the free voice said "too much", times her Gemini voice didn't work), and the reset line (3:00 AM your time, counts are a guide not Google's number).
2. **Paid panel** right below it: what paying unlocks, what it costs (about $0.54 an hour through Dec 31, about $1.08 an hour from Jan 1 — rough, check before you pay), and the steps he takes himself in AI Studio. No payment details anywhere in the app.
3. **Fallback, when the free voice runs out:** she keeps talking in her phone voice, and the status line says plainly "free Gemini voice used up today — resets 3:00 AM" instead of silently dropping. The next day she goes back to her Gemini voice on her own.
4. Everything from 2.4.57–2.4.67 still works as before — base look still the black lace lingerie, undress still lands on it, rings/skirt fixes, 3D animation, AR thumb bar + props + rotation, tools, Studio, Git, Video Studio, Toolbox/Picture/Sound Maker, Video/Music Maker, Animation Studio, hug/kiss + 18+ tab all intact.
