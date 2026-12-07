# BUILD NOTE — Aimmianna 2.4.55 (build 296)

## What this build is
Tony asked (Dec 7): "need add photos files attachments option on her chat
and app file transfer or storage we both access me an aimmianna so we have
a joint storage for she could crop it but i cant give it to her or dont
know how". He circled the mic button top-right in a screenshot.

2.4.55 adds **Our Files** — a shared files store for Tony and Aimmianna —
plus the attach button where he pointed, and folds in two small fixes
from his Dec 7 4:11pm screenshots (wardrobe portrait framing, routine
card doubling).

## What changed (6 files, app tree only)
- `index.html` — 📎 `topAttachBtn` immediately left of the mic
  (`#freeVoiceBtn`); 📎 `fileBtn` in the chat row next to 📷; hidden
  `#filePicker` (image/video/pdf/txt/md/doc/docx); `filesSection` (Our
  Files); `filesHubBtn` in the More hub grid.
- `app.js` — VERSION 2.4.55 / APP_BUILD 296. New Our Files module
  (~2.4.55 block after the photo flow): IndexedDB store, cloud sync,
  file chat bubbles, video trim, "trim it to a minute" chat fast path.
  `filesSection` in PANEL_TITLES/TALL + guest-refused in openPanel.
  Photos perm line now says Photos & Files (videos and files too).
  FIX 2: move routine remind (see below).
- `styles.css` — `.attach-top-btn` (right: 72px, next to the mic);
  `.file-row` / `.file-thumb` / `.file-mid` / `.file-acts` list styles.
  FIX 1: `.preview-wrap` framing (see below).
- `sw.js` — cache `aimmianna-3d-v2.4.55`.
- `version.json` — 2.4.55 / 296.
- `BUILD_NOTE_2.4.55.md` — this file.

## How Tony uses it (on his phone)
1. **Send her a file:** tap the 📎 button right next to the round mic
   at the top right (anywhere in the app), or the 📎 in the Talk row
   next to 📷. Pick a photo, video, or file from Photos/Files. It
   appears in chat as a playable/downloadable message AND lands in
   Our Files. Photos still work exactly as before via 📷.
2. **Our Files:** More (···) → Our Files. Every shared file is listed
   newest first with a thumbnail (photo thumb, or a poster frame from
   the video), name, size, date, and ☁ cloud / 📱 this-phone badge.
   Open / Download / Delete on each row; videos also get
   ✂ Trim to 1 min.
3. **Ask her to trim a video:** send the video first, then say in Talk
   "trim the boat video to a minute" (or "cut it to 60 seconds", "trim
   it to 2 minutes" — any length 5s–10min). She trims the latest video
   and saves the trimmed copy as a new file in Our Files, e.g.
   "IMG_1321 (first 60s).mp4". Or tap ✂ Trim to 1 min on the video
   itself, in chat or in Our Files.
4. **She can see photos:** an image file in chat gets a 👁 Look button
   — same Lens vision as chat photos (Gemini) — and she can open any
   shared photo or video from Our Files.

## Storage route and exact limits
- **Local first: IndexedDB** (`aimmianna-files-v1` on the phone). The
  file is saved here before anything else, so it works offline and a
  cloud failure never loses it. Chat only ever stores file *meta*
  (id, name, type, size) — never bytes — so her saved chat never bloats.
- **Cloud copy: R2 via the live worker** (`aimmianna-files` bucket,
  worker 1.2.0 — see below). After the local save, the app uploads a
  copy in the background with the household token as an `Authorization:
  Bearer` header only — never in a URL, a log, or a file. His other
  phone sees the same files (cloud-only rows show as "☁ cloud only").
  If the cloud is off or unreachable, Our Files still works from the
  phone and says "cloud off — on this phone only for now".
- **Limits:** 50 MB per file, 200 files max in the cloud list. An
  over-50 MB file is refused up front with a plain message; a full
  cloud store refuses new uploads with 413 and never evicts old files.
  There is no total-bytes cap in the app — the binding constraint is
  the phone's own storage and the 200-file cloud list. Deleting removes
  the file from the phone, the cloud, and the chat message.
- **Who can see what:** Tony only. Guests (Summer/Autumn) never see the
  attach buttons, the Our Files entry, or the list — hidden at load
  AND refused in every handler AND refused in openPanel. PIN guard
  unchanged (PIN still guards private chat/memory/Settings).
  Honest limit: the worker cannot tell Tony from a guest by itself —
  the household token is the same on every household phone — so the
  guest block lives in the app by role. A guest with the token and the
  worker address could technically call /files; the app never gives
  them either, and they never see the list through the app.

## The trim — what was proven, what was not
- **Proven on the VM with ffmpeg:** Tony's boat video
  (`B477369C-...-IMG_1321.mp4`, 91.3s, 24 MB) trims to 60.07s / 15.8 MB
  with `ffmpeg -t 60 -c copy` — the first 60 seconds, audio kept.
  Proof file: `work/boat-60s-proof.mp4`. Trim math is covered in the
  smoke test (91.3 → 60 keeps 0–60s).
- **In-app trim: MediaRecorder re-encode** (video element
  `captureStream()` → MediaRecorder, mp4 preferred, webm fallback,
  feature-detected). Nothing leaves the phone; no server, no ffmpeg.
- **NOT proven on a phone:** the in-app MediaRecorder path has never
  run on iPhone Safari — there is no browser here to prove it with.
  If the phone can't do it, the app says so plainly in her own words
  ("I can't trim video on this phone — send the clip to Muse in chat
  and he'll cut it to a minute for you") instead of pretending.
  Also unproven: whether a trimmed clip keeps its audio on iOS
  (Safari's captureStream audio behaviour) — Tony should play the
  trimmed clip once and check sound.
- **ffmpeg.wasm was evaluated and NOT shipped:** GitHub Pages cannot
  set the COOP/COEP headers it needs for threads, so it would run
  single-threaded and heavy on a phone-sized clip. Not worth it when
  MediaRecorder does the same job natively where supported.

## Worker 1.2.0 (live-server-2423) — READY, NOT YET DEPLOYED
- `src/index.js` v1.2.0: `GET /files` (list meta), `PUT /files/:id`
  (upload, `x-file-name` / `x-file-type` headers), `GET /files/:id`
  (download), `DELETE /files/:id`. Bearer-token auth, 401 without it,
  50 MB / 200-file caps with 413. Room protocol untouched.
- `wrangler.toml`: `[[r2_buckets]] binding = "FILES",
  bucket_name = "aimmianna-files"`. `deploy-via-api.py` metadata
  carries the same `r2_bucket` binding.
- **Blocked at deploy time:** the Cloudflare `execute` approval expired
  (egress approval timed out) before the R2 bucket could be created or
  the worker redeployed, and the instruction was not to retry it
  without the user asking. So: **the R2 bucket `aimmianna-files` does
  NOT exist yet and worker 1.2.0 is NOT live.** The app is built to
  work fully on the local IndexedDB leg until the Cloudflare leg is
  approved and deployed — it will show "cloud off" and keep everything
  on the phone. Once approved: create the bucket, run
  `deploy-via-api.py`, re-run the worker smoke test, and confirm live
  `/health` reads 1.2.0.
- **Proven locally:** `npm test` in live-server-2423 — ALL SMOKE CHECKS
  PASSED, including the new /files round-trip (401 without token, 401
  bad token, PUT → list → GET same bytes → DELETE → 404, bad id 404)
  against wrangler dev's local R2. One real finding: local miniflare's
  `list()` drops `customMetadata` (name/type fall back to key/empty) —
  real R2 returns it; the smoke test asserts the name via the
  download's content-disposition instead.

## FIX 1 — Wardrobe portrait framing
The Nu-Goth Witchcraft Tee portrait showed the 768×1190 picture as a
narrow ~245px strip with black bars left and right. Cause: the picture
was `max-height: 380px` inside a full-width `.preview-wrap` panel.
Fix (CSS only): the wrap now hugs the picture — `width: fit-content;
margin: 0 auto` — and the image is `display: block; height: 380px;
width: auto`. Same 380px height as before, same aspect, no stretch.
Verified by rendering old vs new framing with the actual outfit69
picture (768×1190, same aspect as the default figure): old shows the
wide dark panel with bars, new shows the frame exactly around the
picture. The picture itself is untouched (byte-identical to 2.4.54),
and the default figure image is untouched too — both are 768×1190, so
the fix looks right for both.

## FIX 2 — Routine card doubles up
The "Move and stretch" popup read "Move and stretch — Move and stretch
— she's on the rug…" because `runNamedRoutine` toasts
`"Routine: " + r.label + " — " + r.remind` and only the move routine's
`remind` embedded its own label. Fixed at the source: remind is now
"She's on the rug. Join her for a minute?" — matching every other
routine. Checked all 13 routines/health reminders: no other one embeds
its label. Her speech line ("Move with me for a sec — stretch it out…")
is untouched.

## Verification
- `node --check` clean: app.js, sw.js, live.js, worker src/index.js,
  worker smoke test.
- `work/test-2.4.55-files.mjs` — ALL 2.4.55 CHECKS PASSED (43 checks:
  versions, attach buttons, guest gating, Our Files store/render,
  trim math, worker endpoints + R2 binding, both fixes, token hygiene).
- Worker smoke test (`live-server-2423`, `npm test`) — ALL SMOKE CHECKS
  PASSED (room protocol + new /files round-trip).
- Harness 2.4.54 NOT re-run: no wardrobe code was touched
  (outfits3d.js untouched; app.js wardrobe code untouched — only the
  preview CSS framing and the routines/files code changed).
- 2.4.45/2.4.49 wardrobe regressions intact by construction — no
  outfit spec, catalogue entry, or style entry was touched.

## What did NOT change
Her AI code/brain/rules/approval gate, guest codes, live codes,
household token, and the Emmi dedication card were not touched.
Summer/Autumn wardrobes untouched. Emmi excluded everywhere. No files
were stored in the GitHub repo as the user-facing path (the boat proof
clip lives in `work/`, not in the app tree).

## On-phone check for Tony
Close the app FULLY (swipe it away) and reopen it. Then:
1. Tap the 📎 next to the round mic top-right → pick the boat video →
   it appears in chat and in More → Our Files.
2. In Our Files, tap ✂ Trim to 1 min on the boat video — if the phone
   trims it, a "(first 60s)" copy appears; if it can't, she'll say so
   and Muse can cut it instead.
3. Open her Wardrobe, tap Nu-Goth Witchcraft Tee — the portrait should
   fill its frame with no black bars. (The picture is the same faceless
   mannequin from the lineup — only the frame changed.)
4. Nothing else changes: same 15 new outfits from 2.4.54, same 35
   reserved specs still waiting on pictures.
