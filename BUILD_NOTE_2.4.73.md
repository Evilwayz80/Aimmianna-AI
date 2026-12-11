# Aimmianna 2.4.73 — brain loop fix, honest brain status, free voice always

Tony's report (2026-12-11): "She defaulting to programmed responses
like she's in a loop." And his choice: "Free voice always."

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

## Unchanged
Everything from 2.4.72 (memory-backup fix — her memory is never
wiped; wardrobe detail/boots/lace/tattered/shirt graphics; head-spin
fix; free-voice tuning + Gemini line cache), 2.4.71 Our Files
zip/code, base lingerie look + undress floor, guests, Tony-only
PIN-gated adult side, 35 unpickable specs (no declined picture
requests retried), Emmi excluded everywhere, APP_BUILD mismatch
left alone. She/her throughout.

## Honest limits
If the cause on his phone is Google's free quota, code cannot
create quota — she will say so plainly, answer from varied built-in
lines, and reconnect on her own when it resets. Tony must fully
close her and reopen to get 2.4.73. Whether she answers live again
on his phones is his on-device confirmation; tests (40/40) prove
the logic, not Google's allowance. The recovery probe is one tiny
request when an outage window ends — it can itself meet a spent
quota, in which case she waits and tries again later.
