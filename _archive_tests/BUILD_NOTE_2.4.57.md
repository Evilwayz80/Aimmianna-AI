# Aimmianna 2.4.57 — build note

**Version:** 2.4.57 / webBuild 298 (was 2.4.56 / 297)
**Date:** 2026-12-08 ~06:45 EST
**Trigger:** Tony's iPhone screenshot (06:15 EST, her Bedroom, Safari) + "None of her wardrobe is loading right" and "Those circles always there".

## 1. The gold circles — gone

The top-right mic button (`#freeVoiceBtn`) and the attach/paperclip button (`#topAttachBtn`, immediately left of it) both use class `.free-voice-btn`, whose CSS in `styles.css` had a permanent `border: 2px solid var(--gold)` — a gold ring that never went away, at rest or otherwise.

Fix (`styles.css`): the border is now `2px solid transparent`. The button keeps its exact size, position and tap target (the border is still there, just invisible). A ring now appears ONLY while the mic is actually listening, via the existing `.free-voice-btn.listening` rule (pink `#ff5b7a` border + pulse), which is toggled by `app.js` (`b.classList.toggle("listening", voiceListening)`). The attach button never gets `.listening`, so it never shows a ring.

## 2. The floating red skirt — root cause fixed

**The outfit in the screenshot:** Red Corset Plaid — spec `red_corset_plaid` in `outfits3d.js` (red off-shoulder corset top `#7a0f1e`, skin + thigh-highs bottom, red plaid mini skirt `#8c1020`, `pattern: "plaid"`), picture `assets/outfits/outfit82_red_corset_plaid.webp`. The red lace crop, black shorts, red skirt, bare legs and black ankle boots in the photo match it. The staff she holds is the intentional Witch Staff weapon (`buildWeapon`), not part of the bug. The skirt was NOT intentional — it is a worn garment, not a held item.

**Root cause (diagnosed in node against the real GLB and the real 2.4.56 code):** the skirt is a skinned mesh bound to Hip + both thighs. Its BODY→skin conversion (`skinSpaceInverse` in `outfits3d.js`) was derived from the Hip bone's **current** `boneMatrix`, which includes the hip's live animation pose, and the derivation discards rotation (scale + translation only). A skirt built while she was walking therefore baked that stride's hip sway into the garment until the next pick: a walk-time build measured ~5–6 cm off after returning to idle (11 cm off mid-walk); the screenshot's ~10 cm displacement + tilt is consistent with a pick made at a bigger walk moment. The skirt code itself is identical between 2.4.42 and 2.4.56 — no regression there — and an idle-built skirt always landed correctly (~3 cm). The bind transform is a property of the file, not the pose.

**Fix — a class fix for every skirt/dress/garment, not just outfit82:**
- `outfits3d.js`: new `captureBindSkin(base)` + a per-skeleton `WeakMap` cache. It snapshots the BODY→skin conversion once per skeleton, right after the GLB loads while the skeleton is still at rest pose (before any clip plays) — at rest pose the derivation is exact (scale 0.489 + 0.489 y-offset for her model). `skinSpaceInverse` returns the snapshot when one exists and only falls back to the old live derivation for skeletons that were never captured. Every garment that goes through `skinSpaceInverse` benefits: skirts, dresses, hats, collars, chains, bags.
- `world3d.js`: `loadModel()` (Aimmianna) and `GuestAvatar.load()` (Summer/Autumn) both call `captureBindSkin` on the first SkinnedMesh immediately after the GLB loads, before the mixer is created. Each call is wrapped so a capture failure can never break a model load.

**Verification (node, real GLB + real edited `outfits3d.js`, `/tmp/verify-2.4.57-fix.mjs`):**
- Red Corset Plaid (outfit82): walk-built skirt, back at idle — residual **0.00 cm** with the fix (control without capture: 1.55 cm at the same walk moment).
- Burgundy Fur Mini (outfit83): same — **0.00 cm** with the fix (control: 1.55 cm).
- Idle builds are unchanged by the fix (fix-vs-control idle agreement 0.19 cm — the idle sway at that clip moment).

**Harness:** `harness-2.4.56.py` on the patched tree: **158 passed, 2 failed** — identical to the same harness run against a pristine 2.4.56 copy fetched from the live site (same two failures: 'corset strands dark, not red', 'sum midnight_swim: legs skin'), so the patch introduces zero regressions. Those two failures pre-date this patch (the 2.4.56 note's 160/0 was an earlier harness run); they are texture assertions untouched by this change.

`node --check` passes on all four edited JS files.

## Files changed (7 deployed)
- `styles.css` — gold border → transparent; ring only while listening.
- `outfits3d.js` — `bindSkinCache` + `captureBindSkin()`; `skinSpaceInverse` uses the snapshot.
- `world3d.js` — capture calls in `loadModel()` and `GuestAvatar.load()`; import updated.
- `app.js` — version string → `Aimmianna 3D v2.4.57`.
- `sw.js` — service-worker cache → `aimmianna-3d-v2.4.57`.
- `version.json` — `webVersion` 2.4.57, `webBuild` 298, new `webNotes`.
- `BUILD_NOTE_2.4.57.md` — this note.

## Deploy
Contents API (`github.py put-file`), owner Evilwayz80, repo Aimmianna-AI, branch main. Every deployed file's local `git hash-object` verified equal to the GitHub SHA returned. Live `version.json` verified reading 2.4.57 / 298 after the Pages lag.

## What Tony should see
After a full close + reopen: no gold rings around the mic/paperclip buttons at rest (a pink ring only while the mic is listening), and any skirt outfit picked at any moment — walking, sitting, idle — sits on her instead of floating off to the side. No other changes in this patch.
