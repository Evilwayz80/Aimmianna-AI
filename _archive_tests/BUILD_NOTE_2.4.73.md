# Aimmianna 2.4.73 — brain loop fix, honest brain status, free voice always, whole-leg boots, English-only voice, any-file Our Files, Share to Aimmianna

Tony's reports (2026-12-11): "She defaulting to programmed responses
like she's in a loop"; his choice: "Free voice always"; thigh-high
boots only covering the front of her legs; her free voice in Spanish;
the whole Dark Launcher practice zip would not go into Our Files,
and then: "can we add a share to link" — Samsung My Files browses
into the zip like a folder instead of sending it whole.
This amended 2.4.73 is webBuild 316 with service-worker cache
`aimmianna-3d-v2.4.73c`, so a phone that cached an earlier 2.4.73
still picks up these fixes on close/reopen.

## What was causing the loop
A real code bug, plus loop-shaped behaviour around every failure:

- **Broken tool declaration.** The `draftCode` tool required a `code`
  field it never declared in its parameters. A strict schema check
  can reject EVERY chat request that carries her tools for that —
  while the Settings "Test Gemini connection" (a plain request with
  no tools) still passes. So her brain looked connected, chat failed
  every time, and she silently fell back to programmed lines. The
  declaration now declares `code`, a test scans every tool so no
  required field is ever undeclared again, and the agent retries
  once without tools on any 400 — no declaration problem can ever
  take her brain down again. An empty reply (often the token budget
  spent thinking) also retries once plain with room to answer.
- **Malformed history could 400 every message.** History is now
  sanitised before sending: no empty turns, no leading model turn,
  consecutive same-role turns merged.
- **Every failure looked the same.** Errors were flattened to one
  string, the same error bubble showed every time, then the same
  small pool of canned lines — and a spent quota waited ~20 s and
  got hammered again on the next message. That is the loop Tony felt.

## Honest brain status (Settings + chat)
- `geminiRequest` now returns the HTTP status and kind: quota (429),
  key refused (401/403), bad request (400), no connection, timeout,
  empty reply, Google error — with Google's own retry hint kept.
  The 429 wait between models is capped at 3 s, not 20 s.
- Settings → Her AI brain shows her brain in plain words:
  connected / no key saved / free allowance spent (with when she
  tries again) / no connection / key refused / Google error. No
  cheerful "ON" while she is on built-in lines.
- She says plainly ONCE per outage, in her own words, why she can't
  think live — never silently looping canned lines pretending to
  think. The repeated error bubble is gone.

## No looping fallback
- Fallback lines vary and use context: what Tony just said, the
  time of day, what she's doing, his open task/reminder. Generic
  branches and any repeat route to a contextual line; the same line
  never lands twice in a row, even across reloads (the rotation is
  saved). Questions get honesty — she won't fake an answer while
  her brain is down. Local commands and sign-back still work first.

## Recovery
- A spent quota is not hammered: she waits until Google's retry
  time (or 15 minutes), then probes on her own and says plainly
  when her real brain is back. Coming back online, reopening the
  app, or saving a fixed key all reconnect her without Tony
  restarting anything. If his next message gets a live answer after
  an announced outage, she says she reconnected.

## Free voice always (Tony's choice)
- The tuned free phone voice from 2.4.72 — best female voice the
  phone offers, enhanced/neural preferred, real pauses and pacing,
  not a robot — is now her DEFAULT voice. A one-time seed on update
  sets it; after that, Tony's Settings choice ("Her Gemini voice
  when it lasts" / "Free voice always") persists across loads and
  updates and is never overridden.

## Boots wrap her whole leg — front and back, every style
- Cause: the 2.4.72 shaft was already a closed tube, but every row
  was centred on the hip axis. Her leg centre moves backwards going
  down — measured on her morphed model, about 0.008 behind the axis
  at thigh height, 0.020 at the knee, and 0.032–0.037 through calf
  and ankle. The tube poked out of the front of her calf/ankle while
  its back half stayed buried inside the leg, so from behind it was
  bare leg. Every style (thighhigh, knee, platform, chunky, heel,
  sneaker, fuzzy, sandal) shared that centre and had the same fault.
- Fix: the shaft now follows measured leg cross-sections at each
  height — centre and radii per row, with about 0.009 clearance all
  the way round — and keeps the thigh/calf/foot skin weights, so it
  encloses front, sides, and back while she turns and walks. The
  foot, sole, heel, and sandal straps moved from the hip axis to
  the ankle centre too, back onto her real foot.
- Test: generated geometry for all eight styles, both legs, checked
  row by row against the measured leg bounds — clearance on every
  side, back included.

## Free voice is English only
- Cause: the picker only penalised a non-English voice by 30 points,
  so a Spanish female/enhanced voice could still outscore every
  English voice on Tony's phone.
- Fix: language is a hard filter before scoring — en-US preferred,
  then other English; Spanish and every other non-English voice are
  excluded outright. The pick is rechecked at every speak time, and
  the utterance is never handed to the phone default. Settings shows
  the picked English voice by name; if the phone has no English
  voice, Settings says so plainly and she does not speak in Spanish
  or another language in the free voice.

## Our Files takes any file whole
- The picker is now `accept="*/*"`: nothing is greyed out by MIME
  type or extension on Android, including the whole
  `dark-launcher-practice.zip`.
- The 50 MB limit is enforced in code with a plain-words message
  naming the file's actual size. Under the limit, any type goes in
  whole as the exact original bytes, is listed with name/size/date,
  and downloads back byte-for-byte (zip/code type repair for Open
  still never changes the bytes).
- Test: the real practice zip was run through the add path with an
  empty Android-style MIME type, stored, and downloaded — SHA-256
  identical at every step. An unknown extension is accepted too;
  a 51 MB file is refused with the plain message.

## Share to Aimmianna (Android share sheet)
- The manifest declares a Web Share Target: POST,
  multipart/form-data, any file type. On Android's installed app
  she appears in the share sheet — Share → Aimmianna — so Tony
  never has to fight Samsung My Files browsing into the zip.
- The service worker receives the shared file(s) and stores them
  WHOLE in the same Our Files IndexedDB store, same 50 MB limit,
  plain-words refusal over it, then lands him in the app at Our
  Files with a plain confirmation ("Got it — ... is in Our Files
  now, whole") and the file in chat like a picker send. Shared
  words/links become a note.
- Guests never see Our Files: the app mirrors the device role
  where the service worker can check it, and a guest device's
  share is refused before anything is stored.
- Honest words in Our Files: share-to works from the installed
  app on Android; iPhone Safari does not offer it.
- Test: simulated share POSTs — the real practice zip stored
  byte-for-byte with text/link receipt, a 51 MB share refused
  with nothing stored, and a guest share refused with nothing
  stored and no text kept.

## Unchanged
Everything from 2.4.72 (memory-backup fix — her memory is never
wiped; wardrobe detail/lace/tattered/shirt graphics; head-spin
fix; free-voice tuning + Gemini line cache), base lingerie look +
undress floor, guests, Tony-only PIN-gated adult side, 35
unpickable specs (no declined picture requests retried), Emmi
excluded everywhere, APP_BUILD mismatch left alone. She/her
throughout.

## Honest limits
If the cause on his phone is Google's free quota, code cannot
create quota — she will say so plainly, answer from varied built-in
lines, and reconnect on her own when it resets. Tony must fully
close her and reopen to get 2.4.73. Whether she answers live again,
the boots sit right on his phone while she walks, the free voice
sounds real in English, and the zip picker is no longer greyed out
on his Android, and Aimmianna appearing in his share sheet after
the installed app updates, are his on-device confirmations; tests (97/97) prove
the logic and geometry, not Google's allowance or the phone's
picker. The recovery probe is one tiny request when an outage
window ends — it can itself meet a spent quota, in which case she
waits and tries again later. If his phone truly has no English
voice installed, the free voice stays silent until he adds one —
Settings says that plainly instead of speaking Spanish.
