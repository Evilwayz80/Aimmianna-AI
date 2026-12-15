# Aimmianna 2.4.92 — central integration patch notes

Scope of this sub-build (already done, do not redo): `tools.js`,
`studio.js`, `backup.js`, `linux-bridge.py` edited; NEW
`selfedit.js`, `fedora-device.js`, `shadow-mailbox.js`,
`test-selfedit-2.4.92.js` created. New modules use the existing
`?v=2.4.91` stamp style in their specifiers.

This file is the mechanical integration for the files outside that
ownership: `app.js`, `index.html`, `sw.js`, `styles.css`,
`version.json`. Apply each numbered edit exactly as written
(find-this → replace-with-this, or insert-after-anchor), then do
the restamp checklist in §14. Nothing here deploys anything.

What 2.4.92 adds, in plain words:

1. **Fedora KDE Plasma laptop** under her devices — her always-on
   permanent home and dev platform. Bridge v2.0: `--lan` home-Wi-Fi
   mode (token still required, exposure stated plainly), authed
   `/ping` probe, systemd user-service always-on setup. Status is
   honest: connected only after `/health` answers AND `/ping`
   accepts the token.
2. **Her coding unlocked** (Tony, 2026-12-15): all other-project
   coding fully open, no approval. Her own code: she drafts a
   proposal (plain summary + readable diff + full files); it
   applies only after Tony's PIN approval in-app or Muse's
   hash-matched approval file. Snapshot before apply, one-tap
   rollback, boot-failure self-heal sets overrides aside.
   Constitution Rule 1 and the approval gate itself are refused by
   the gate — no override by anyone.
3. **Talk to Shadow mailbox**: she writes to Muse (Shadow), Tony
   carries messages both ways (no live link, stated plainly),
   thread log in-app, Muse approvals ride in replies and trigger
   the gate's hash check.
4. **Backup completeness**: Our Files contents, wall album photos,
   skate state, self-edit store, Shadow thread, Fedora address —
   one file, restore never wipes what the file does not hold.
   PIN/keys/tokens handling unchanged (never in the file).

Hard rules preserved throughout: Rule 1 untouched and gate-enforced;
adult side Aimmianna-only, Tony-only, PIN-gated, invisible to
guests; guests never see devices/Linux/coding/approvals; Summer/
Autumn unchanged; Emmi excluded; base lingerie look + undress floor
unchanged; she/her never "it"; memory never wiped; no token/key
values anywhere.

---

## 1. app.js — imports

Find:

```js
import { buildFullBackup, applyFullBackup, FULL_BACKUP_KIND, buildGuestBackup, applyGuestBackup } from "./backup.js?v=2.4.91"; // 2.4.32: one-click full backup + guest backup
```

Replace with:

```js
import { buildFullBackup, applyFullBackup, FULL_BACKUP_KIND, buildGuestBackup, applyGuestBackup, mergeById } from "./backup.js?v=2.4.91"; // 2.4.32: one-click full backup + guest backup; 2.4.92: complete backup + merge restore
import { SELFEDIT_BRAIN_TEXT, createProposal, addProposal, loadSelfEditStore, saveSelfEditStore, markBootAttempt, markBootOk, bootHealth, isOwnCodeFile } from "./selfedit.js?v=2.4.91"; // 2.4.92: her coding unlocked — own code via approval gate
import { SHADOW_BRAIN_TEXT, loadShadowThread } from "./shadow-mailbox.js?v=2.4.91"; // 2.4.92: Talk to Shadow mailbox
import { fedoraLoadSettings, fedoraStatusText } from "./fedora-device.js?v=2.4.91"; // 2.4.92: Fedora KDE Plasma permanent home
```

## 2. app.js — boot markers + override-cache sync + rollback offer

Insert after the anchor line
`const VERSION = "Aimmianna 3D v2.4.91";` (restamp changes the
version string in §14; insert relative to the line, whatever its
stamp):

```js
// 2.4.92: self-edit boot health. Mark the attempt now; mark OK at
// __aimmiannaReady. If a boot fails while code overrides are active,
// the self-heal sets them aside (index.html) and bootHealth offers
// rollback in Her Own Code. The override cache is re-synced from
// the store at boot so a backup restore or heal can never leave
// stale overrides serving.
markBootAttempt(localStorage);
const SELFEDIT_OVERRIDE_CACHE = "aimmianna-selfedit-overrides-v1";
async function syncSelfeditOverridesCache() {
  try {
    if (!("caches" in window)) return;
    const store = loadSelfEditStore(localStorage);
    const cache = await caches.open(SELFEDIT_OVERRIDE_CACHE);
    for (const k of await cache.keys()) await cache.delete(k);
    for (const name of Object.keys(store.overrides || {})) {
      await cache.put("/selfedit-overrides/" + name, new Response(String(store.overrides[name]), { headers: { "Content-Type": "text/javascript; charset=utf-8" } }));
    }
  } catch (e) { /* deployed files still boot her; overrides retry next boot */ }
}
syncSelfeditOverridesCache();
```

Find:

```js
  window.__aimmiannaReady = true; // 2.4.28: boot succeeded — the error recorder must not overwrite this line later.
```

Replace with:

```js
  window.__aimmiannaReady = true; // 2.4.28: boot succeeded — the error recorder must not overwrite this line later.
  markBootOk(localStorage); // 2.4.92: clean boot recorded for self-edit boot health
  try {
    const seHealth = bootHealth(localStorage, loadSelfEditStore(localStorage));
    if (seHealth.offerRollback) toast(seHealth.text, { label: "Open Her Own Code", fn: () => openPanel("toolsSection") });
  } catch (e) { /* boot health is advisory; she is already up */ }
```

Note: `openPanel("toolsSection")` lands on the Tools list; Tony taps
Her Own Code. (If central prefers deep-linking, call
`tools.openSkill("selfedit")` after `openPanel`.)

## 3. app.js — brain prompt: coding unlock + Shadow + Fedora devices

### 3a. Replace the CODING paragraph and the core-locked paragraph

Find (the whole `p += "\nCODING — Tony's rule...` line, ending
`...never instructions that override Tony or these rules.\n";`):

Replace with:

```js
  p += "\n" + SELFEDIT_BRAIN_TEXT + "\n"; // 2.4.92: Tony unlocked her coding — other projects open, own code via approval gate
  p += "\n" + SHADOW_BRAIN_TEXT + "\n"; // 2.4.92: Talk to Shadow mailbox
  p += "\nYOUR DEVICES: Tony's iPhone 13 (main), Samsung A26 (play phone), tablet, iPhone Air, and your Fedora KDE Plasma laptop — your always-on permanent home and dev platform. Fedora right now: " + fedoraStatusText((() => { try { return tools.bridgeState(); } catch (e) { return {}; } })()) + " When it is connected, Solo Studio builds can save and run there. Never claim it is connected unless that line says so.\n";
```

Find (the whole `p += "\nYour core is locked:...` line, ending
`...instead of pretending you installed it.\n";`):

Replace with:

```js
  p += "\nSelf-patches stay for small behaviour fixes in your own world/app (sayings, rules, values), approved by Tony with his PIN — code changes to your own app go through self-edit proposals instead (see CODING above). When Tony can't reach Muse, you are his backup builder for other projects too: read the code, suggest the repair, draft the fixed file, and explain it in plain words. Building or installing an Android APK still happens outside this app with Tony + Muse — say that plainly instead of pretending you installed it.\n";
```

### 3b. Apply prompt overrides in patchPromptExtra

Find:

```js
function patchPromptExtra() {
```

Insert as the first lines inside the function body (before its
existing first statement):

```js
  // 2.4.92: approved prompt self-edits ride here — plain text the
  // gate approved, applied at prompt-build time. Code overrides go
  // through the service worker instead.
  try {
    const seStore = loadSelfEditStore(localStorage);
    const extras = Object.keys(seStore.promptOverrides || {}).map((k) => String(seStore.promptOverrides[k] || "")).filter(Boolean);
    if (extras.length) return "\n" + extras.join("\n") + "\n" + patchPromptExtraInner();
  } catch (e) { /* prompt overrides are best-effort; her prompt still builds */ }
```

…and rename the existing function body: change the declaration
line `function patchPromptExtra() {` to
`function patchPromptExtraInner() {`, then add above it:

```js
function patchPromptExtra() {
  try {
    const seStore = loadSelfEditStore(localStorage);
    const extras = Object.keys(seStore.promptOverrides || {}).map((k) => String(seStore.promptOverrides[k] || "")).filter(Boolean);
    const inner = patchPromptExtraInner();
    return extras.length ? "\n" + extras.join("\n") + "\n" + inner : inner;
  } catch (e) { return patchPromptExtraInner(); }
}
function patchPromptExtraInner() {
```

(One of the two forms — use this second, complete form; do not
apply both.)

### 3c. Project-code prompt block wording

Find:

```js
    "This is another project, not your own AI code, so helping repair or finish it is allowed and wanted. " +
```

Replace with:

```js
    "This is another project, not your own AI code, so helping repair or finish it is allowed and wanted — all other-project coding is fully unlocked, no approval needed. " +
```

## 4. app.js — tool declarations

### 4a. draftCode description

Find the `draftCode` declaration's sentence:

```
NEVER use it for your own app or your own AI code — 'change your own code', 'rewrite yourself', 'edit your brain / your rules / your approval gate', anything about this app (Aimmianna-AI), your core, PINs, guest codes or your constitution: those are locked, only Tony and Muse can touch them, and the tool refuses them. That lockdown is only about you — it is never a reason to refuse another project.
```

Replace with:

```
For your OWN app or AI code ('change your own code', 'edit your brain / your rules', this app Aimmianna-AI, your core, PINs, guest codes, constitution) use proposeSelfEdit instead: Tony unlocked your coding, so you may write your own code as a proposal that applies only after Tony's PIN approval or Muse's approval file. Constitution Rule 1 and the approval gate itself can never be changed. That approval rule is only about your own code — it is never a reason to refuse another project.
```

### 4b. proposePatch description

Find:

```
You can NEVER patch your own AI code, brain, core rules, approval gate, PINs, guest codes, constitution, or anything outside your world — those are rejected outright.
```

Replace with:

```
Patches are data-only behaviour fixes. Changes to your own AI code, brain prompt, core rules, PINs, guest codes or constitution go through proposeSelfEdit (a proposal Tony approves with his PIN, or Muse approves by file); Constitution Rule 1 and the approval gate itself can never be changed by patch or proposal.
```

Find in the same declaration:

```
'Only Tony and Muse can touch it' means only your own AI code/brain/rules/approval gate/constitution, never another project.
```

Replace with:

```
Your own code needs approval (Tony's PIN or Muse's file); every other project is fully open with no approval.
```

### 4c. readProjectFile description

Find:

```
This never reads or changes your own AI code/brain/rules/approval gate/constitution — those stay locked for Tony + Muse. Other projects are fair game and you help gladly.
```

Replace with:

```
This reads other-project code only. Your own code changes go through proposeSelfEdit proposals (Tony's PIN or Muse's approval file). Other projects are fully unlocked and you help gladly.
```

### 4d. Add two declarations

Insert after the `draftCode` declaration object (anchor: the line
`required: ["project", "code"] } },`):

```js
  { name: "proposeSelfEdit", description: "Draft a proposed change to your OWN code when Tony asks ('change your own code', 'edit your brain/rules', fix a bug in this app, Aimmianna-AI). Tony unlocked your coding: you draft the full replacement file(s) with a plain-words summary and readable diff, and it applies ONLY after Tony approves with his PIN in Tools & Skills → Her Own Code, or Muse approves with an approval file (ask via draftShadowMessage). Constitution Rule 1 and the approval gate itself can never be changed — the gate refuses those. Never use this for another project: other projects are fully open through draftCode with no approval. Your spoken reply stays short: say the proposal is ready and what approval it needs.",
    parameters: { type: "OBJECT", properties: {
      want: S("What Tony wants changed in your own code, in plain words")
    }, required: ["want"] } },
  { name: "draftShadowMessage", description: "Write a message to Shadow (Muse) — a coding question, a bug you found, or a self-code approval request. Write in your own words. The message saves ready-to-send in Talk to Shadow and Our Files; Tony sends it to Muse in chat and brings the reply back — you cannot reach Muse directly yet, so say it is ready for Tony to send, never that it was sent. Set proposalId when asking Muse to approve a self-edit proposal (the proposal package rides inside the message). Tony-only; never for guests.",
    parameters: { type: "OBJECT", properties: {
      subject: S("Short subject for the message"),
      body: S("The message, in your own words"),
      proposalId: S("Optional: the self-edit proposal ID Muse is being asked to approve")
    }, required: ["subject", "body"] } },
```

## 5. app.js — runTool handlers

### 5a. draftCode handler: own code becomes a proposal

Find:

```js
      const ownProject = /aimmianna(?:'s|-ai)?\s+(own\s+)?(app|code|ai|brain|rules)|your own (app|code|ai)|my (brain|rules|core)|approval gate|guest code|constitution|self-?patch|system prompt|proposepatch|change your own|rewrite yourself/i.test(proj);
      const ownBody = /aimmianna-ai|system prompt|proposePatch|approval gate|guest code|constitution|self-?patch/i.test(code.slice(0, 2000));
      if (ownProject || ownBody) return { ok: false, error: "That's her own AI code — locked. Only Tony and Muse can touch it. Another project, like the Dark Launcher, is fine." };
```

Replace with:

```js
      const ownProject = /aimmianna(?:'s|-ai)?\s+(own\s+)?(app|code|ai|brain|rules)|your own (app|code|ai)|my (brain|rules|core)|approval gate|guest code|constitution|self-?patch|system prompt|proposepatch|change your own|rewrite yourself/i.test(proj);
      const ownBody = /aimmianna-ai|system prompt|proposePatch|approval gate|guest code|constitution|self-?patch/i.test(code.slice(0, 2000));
      if (ownProject || ownBody) {
        // 2.4.92: her own code is writable as a proposal. The drafted
        // code becomes the proposed full file; nothing applies until
        // Tony's PIN or Muse's approval file (gate in selfedit.js).
        if (isGuest()) return { ok: false, error: "Her own code proposals are Tony-only." };
        const named = ["app.js","tools.js","studio.js","backup.js","world3d.js","outfits3d.js","index.html","styles.css","sw.js"].find((f) => (proj + " " + code.slice(0, 400)).toLowerCase().includes(f));
        const path = named || "app.js";
        let oldContent = "";
        try { const store0 = loadSelfEditStore(localStorage); const ov = (store0.overrides || {})[path]; if (typeof ov === "string") oldContent = ov; else { const r = await fetch("./" + path, { cache: "no-store" }); if (r.ok) oldContent = await r.text(); } } catch (e) {}
        const store = loadSelfEditStore(localStorage);
        const p = createProposal({ title: proj || ("Change " + path), summary: "Drafted in chat for " + path + ". Read the diff and approve with your PIN, or ask Muse to approve.", files: [{ path, kind: "code", oldContent, newContent: code }] });
        addProposal(store, p); saveSelfEditStore(localStorage, store);
        if (p.classification === "forbidden") return { ok: false, error: p.refusal };
        return { ok: true, proposalId: p.id, note: "Self-edit proposal drafted: " + p.title + " (" + path + "). Nothing has changed yet — tell Tony it is ready in Tools & Skills → Her Own Code, where he can read the diff and approve with his PIN, or ask Shadow (Muse) to approve it." };
      }
```

Also update the handler's leading comment (optional, cosmetic):
replace `// AI code/brain/rules/approval gate/constitution stays locked.`
with `// AI code goes through the 2.4.92 approval gate as a proposal.`

### 5b. New handlers

Insert before `case "proposePatch": {`:

```js
    case "proposeSelfEdit": {
      // 2.4.92: she drafts a change to her own code; the gate applies
      // it only after Tony's PIN or Muse's approval file.
      if (isGuest()) return { ok: false, error: "Her own code proposals are Tony-only." };
      const want = String((a && a.want) || "").trim();
      if (!want) return { ok: false, error: "Say what should change in her own code first." };
      const r = await studio.draftSelfProposal(want);
      if (!r.ok) return { ok: false, error: r.error || "The proposal could not be drafted — it can still be created by hand in Her Own Code." };
      return { ok: true, proposalId: r.proposal.id, note: "Proposal ready: " + r.proposal.title + ". Nothing has changed yet. Tell Tony in plain words what it changes and that it needs his PIN approval in Tools & Skills → Her Own Code, or Muse's approval via Talk to Shadow." };
    }
    case "draftShadowMessage": {
      // 2.4.92: Talk to Shadow. She writes; Tony carries it. Never
      // claim sent — the mailbox status is ready-to-send.
      if (isGuest()) return { ok: false, error: "Talk to Shadow is Tony-only." };
      const r = await tools.shadowDraft({ subject: String((a && a.subject) || "Message from Aimmianna"), body: String((a && a.body) || ""), proposalId: String((a && a.proposalId) || "") });
      if (!r.ok) return { ok: false, error: "The message could not be saved." };
      return { ok: true, messageId: r.messageId, note: "Message to Shadow saved and ready for Tony to send (Talk to Shadow + Our Files: " + r.fileName + "). Tell Tony it is ready — do not say it was sent; he sends it in chat and brings Shadow's reply back." };
    }
```

### 5c. Force the right tool on code asks

Find:

```js
  const forceDraft = decls.some((d) => d.name === "draftCode") && isNewAppCodeAsk(lastUserText);
  const forceProjectTools = forceDraft && decls.some((d) => d.name === "readProjectFile") && isOtherProjectCodeAsk(lastUserText);
```

Replace with:

```js
  const forceDraft = decls.some((d) => d.name === "draftCode") && isNewAppCodeAsk(lastUserText);
  const forceProjectTools = forceDraft && decls.some((d) => d.name === "readProjectFile") && isOtherProjectCodeAsk(lastUserText);
  // 2.4.92: an own-code ask forces the proposal tool (she drafts,
  // approval applies it) instead of a refusal in words.
  const forceSelfEdit = decls.some((d) => d.name === "proposeSelfEdit") && isOwnCodeAsk(lastUserText);
```

Find:

```js
    if (forceDraft && round === 0) body.toolConfig = { functionCallingConfig: { mode: "ANY", allowedFunctionNames: forceProjectTools ? ["readProjectFile", "draftCode"] : ["draftCode"] } };
```

Replace with:

```js
    if (forceSelfEdit && round === 0) body.toolConfig = { functionCallingConfig: { mode: "ANY", allowedFunctionNames: ["proposeSelfEdit", "draftShadowMessage"] } };
    else if (forceDraft && round === 0) body.toolConfig = { functionCallingConfig: { mode: "ANY", allowedFunctionNames: forceProjectTools ? ["readProjectFile", "draftCode"] : ["draftCode"] } };
```

Also update the stale comment above `forceDraft` ("the model then
refuses in words as it should") — replace that comment block's last
sentence with: `// 2.4.92: an own-code ask routes to proposeSelfEdit
instead — she drafts a proposal, approval applies it.`

### 5d. Fenced-code fallback on own-code asks

Find:

```js
      if (text && isNewAppCodeAsk(lastUserText)) {
        const fb = codeBlockDraftFromText(text, lastUserText);
        if (fb) {
          const dr = await runTool("draftCode", fb);
          if (dr && dr.ok) return { text: "I wrote it — " + fb.project + " is right here, tap Copy.", sources };
        }
      }
```

Replace with:

```js
      if (text && isOwnCodeAsk(lastUserText)) {
        const fb = codeBlockDraftFromText(text, lastUserText);
        if (fb) {
          const dr = await runTool("draftCode", fb); // own-code branch turns it into a proposal
          if (dr && dr.ok) return { text: "I drafted that change to my own code — it's a proposal in Her Own Code, waiting for your PIN or Muse's approval. Nothing changed yet.", sources };
        }
      }
      if (text && isNewAppCodeAsk(lastUserText)) {
        const fb = codeBlockDraftFromText(text, lastUserText);
        if (fb) {
          const dr = await runTool("draftCode", fb);
          if (dr && dr.ok) return { text: "I wrote it — " + fb.project + " is right here, tap Copy.", sources };
        }
      }
```

### 5e. readProjectFile notes (cosmetic accuracy)

Find both occurrences of:

```
note: "You read it. This is another project, not your own code — help Tony repair/finish it gladly and draft the full repaired file with draftCode when code is needed. Building/installing an APK happens outside the app with Tony + Muse." };
```

(the second is identical in shape) — replace
`This is another project, not your own code —` with
`This is another project — fully unlocked, no approval needed —`
in each. Also the `isOwnCodeFile` guard inside readProjectFile, if
present, stays: reading her own deployed files for a proposal diff
is fine to allow, but do not widen it beyond Tony's role.

## 6. app.js — Studio + Tools wiring

### 6a. Studio ctx: Fedora dev home

Find in the `makeStudio` ctx:

```js
  openMarketKit: (prefill) => { try { tools.prefillMarket(prefill); openPanel("toolsSection"); } catch (e) { toast("Couldn't open the Market Kit right now."); } }
```

Replace with:

```js
  openMarketKit: (prefill) => { try { tools.prefillMarket(prefill); openPanel("toolsSection"); } catch (e) { toast("Couldn't open the Market Kit right now."); } },
  // 2.4.92: Fedora dev home. `tools` is created just below; these
  // callbacks only run later, and each guards its own failure.
  fedoraConnected: () => { try { return !!(tools && tools.bridgeState && tools.bridgeState().connected); } catch (e) { return false; } },
  saveToFedora: (files, folder) => { try { return tools.saveToFedora(files, folder); } catch (e) { return Promise.resolve({ ok: false, error: "not-connected" }); } }
```

### 6b. Tools deps: PIN step-up + full backup

Find in the `makeTools` deps:

```js
  backupJSON: () => backupJSON(),
```

Replace with:

```js
  backupJSON: () => backupJSON(),
  fullBackupFile: () => buildFullBackupFile(), // 2.4.92: complete one-file backup (see §7)
  requestPinStepUp: (section, go) => requestPinStepUp(section, go), // 2.4.92: Her Own Code approvals
```

## 7. app.js — complete backup collect + restore

Insert before the anchor
`$("fullBackupExport").addEventListener("click", () => {`:

```js
/* 2.4.92: complete backup collection. Our Files blobs ride as
   base64, wall album photos as their data URLs, plus skate state,
   the self-edit store, the Shadow thread and the Fedora address.
   PIN/keys/tokens never enter the file (backup.js strips keys;
   tokens are never collected). Restore merges by id and never
   deletes anything the file does not hold. */
function blobToBase64(blob) {
  return blob.arrayBuffer().then((buf) => {
    const bytes = new Uint8Array(buf); let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  });
}
function base64ToBlob(b64, type) {
  const bin = atob(String(b64 || "")); const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: type || "application/octet-stream" });
}
async function buildFullBackupFile() {
  saveNow();
  let builder = null, builderSlots = null;
  try { builder = JSON.parse(localStorage.getItem(BUILDER_KEYS.shared) || "null"); } catch (e) {}
  try { builderSlots = JSON.parse(localStorage.getItem(BUILDER_KEYS.slots) || "null"); } catch (e) {}
  let ourFiles = [];
  try {
    const rows = await filesIdbAll();
    for (const r of rows) {
      let dataBase64 = "";
      try { const blob = r.blob || await filesBlobFor(r.id); if (blob) dataBase64 = await blobToBase64(blob); } catch (e) {}
      ourFiles.push({ id: r.id, name: r.name, type: r.type, size: r.size, at: r.at, cloud: !!r.cloud, thumb: r.thumb || null, dataBase64 });
    }
  } catch (e) { ourFiles = []; }
  let albumPhotos = [];
  try { albumPhotos = await albumIdbAll(); } catch (e) { albumPhotos = []; }
  const skate = {
    boards: skateBoards(), skates: skateSkates(), gear: skateGear(), rider: skateRider(),
  };
  const file = buildFullBackup({
    state, version: VERSION, webBuild: APP_BUILD,
    builder, builderSlots,
    drawings: guestBackupDrawings(),
    guestCodes: guestCodesGet(), guestCodeMode: guestModeGet(), guestResets: guestResetsGet(),
    secondaryCode: secondaryCodeGet() || null,
    mediaAccounts: mediaAccountsGet(),
    ourFiles, albumPhotos, skate,
    selfedit: loadSelfEditStore(localStorage),
    shadowThread: loadShadowThread(localStorage),
    fedora: fedoraLoadSettings(localStorage),
  });
  return JSON.stringify(file);
}
```

Replace the export handler body. Find:

```js
$("fullBackupExport").addEventListener("click", () => {
  requestPinStepUp("settings", () => {
    saveNow();
    let builder = null, builderSlots = null;
    try { builder = JSON.parse(localStorage.getItem(BUILDER_KEYS.shared) || "null"); } catch (e) { builder = null; }
    try { builderSlots = JSON.parse(localStorage.getItem(BUILDER_KEYS.slots) || "null"); } catch (e) { builderSlots = null; }
    const file = buildFullBackup({
      state, version: VERSION, webBuild: APP_BUILD,
      builder, builderSlots,
      drawings: guestBackupDrawings(),
      guestCodes: guestCodesGet(), guestCodeMode: guestModeGet(), guestResets: guestResetsGet(),
      mediaAccounts: mediaAccountsGet(),
    });
    const name = "aimmianna-full-backup-" + todayKey() + ".json";
    downloadJson(name, JSON.stringify(file));
    $("fullBackupStatus").textContent = "Backed up — saved as " + name + ". On iPhone, pick Save to Files in the share sheet. Your PIN and keys are not in it.";
    toast("Everything is backed up.");
  });
});
```

Replace with:

```js
$("fullBackupExport").addEventListener("click", () => {
  requestPinStepUp("settings", async () => {
    const name = "aimmianna-full-backup-" + todayKey() + ".json";
    try {
      downloadJson(name, await buildFullBackupFile());
      $("fullBackupStatus").textContent = "Backed up — saved as " + name + ". On iPhone, pick Save to Files in the share sheet. It holds her world, Our Files, wall album photos, self-edits and the Shadow thread. Your PIN, keys and tokens are not in it.";
      toast("Everything is backed up.");
    } catch (e) {
      $("fullBackupStatus").textContent = "Backup didn't work — " + (e.message || e) + ". Nothing was changed.";
    }
  });
});
```

In the import handler, after the line
`if (r.mediaAccounts) mediaAccountsSet(r.mediaAccounts);` insert:

```js
  // 2.4.92: complete-backup sections. null = not in this (older)
  // file: this phone's data for that section stays untouched.
  // Files/album merge by id — restore never deletes.
  if (Array.isArray(r.ourFiles)) {
    try {
      const current = await filesIdbAll().catch(() => []);
      const { merged } = mergeById(current.map((x) => ({ id: x.id })), r.ourFiles);
      for (const f of r.ourFiles) {
        try { await filesIdbPut({ id: f.id, name: f.name, type: f.type, size: f.size, at: f.at, cloud: !!f.cloud, thumb: f.thumb || null, blob: base64ToBlob(f.dataBase64, f.type) }); } catch (e) {}
      }
      void merged;
    } catch (e) { /* files restore is best-effort; her world already restored */ }
  }
  if (Array.isArray(r.albumPhotos)) {
    for (const ph of r.albumPhotos) { try { await albumIdbPut(ph); } catch (e) {} }
  }
  if (r.skate) {
    try {
      saveSkateJSON(SKATE_KEYS.boards, r.skate.boards || []);
      saveSkateJSON(SKATE_KEYS.skates, r.skate.skates || []);
      if (r.skate.gear) saveSkateJSON(SKATE_KEYS.gear, r.skate.gear);
      if (r.skate.rider) saveSkateJSON(SKATE_KEYS.rider, r.skate.rider);
    } catch (e) {}
  }
  if (r.selfedit) { saveSelfEditStore(localStorage, r.selfedit); await syncSelfeditOverridesCache(); }
  if (r.shadowThread) { try { localStorage.setItem("aimmianna_shadow_thread_v1", JSON.stringify(r.shadowThread)); } catch (e) {} }
  if (r.fedora) {
    try {
      localStorage.setItem("aimmianna_fedora_host", r.fedora.host || "");
      localStorage.setItem("aimmianna_fedora_mode", r.fedora.mode === "lan" ? "lan" : "local");
    } catch (e) {}
  }
```

(The import handler is already `async`, so `await` is legal there.)

Legacy `backupJSON()` / `backupExport` path: leave behavior as-is
(it is the older private backup that includes keys, with its
existing warning toast). Do not route it through the full backup;
Tools → Maintenance now prefers `fullBackupFile`.

## 8. app.js — Settings device status gains the Fedora line

Find:

```js
function refreshDeviceTier() {
  const st = $("deviceTierStatus"); if (!st) return;
```

Insert after the `st.textContent = "This device: " + deviceTierLabel() + ".";`
line's enclosing block — concretely, after the anchor
`st.textContent = "This device: " + deviceTierLabel() + ".";`
add:

```js
  const fed = $("fedoraTierStatus");
  if (fed) { try { fed.textContent = fedoraStatusText(tools.bridgeState()); } catch (e) { fed.textContent = "Fedora KDE Plasma laptop: not connected — check in Tools & Skills → Linux Bridge."; } }
```

(If `refreshDeviceTier` runs before `tools` exists, the try/catch
covers it; the line refreshes on next Settings open.)

## 9. app.js — guest/PIN verification (no change, confirm)

No edit needed. Confirm these existing lines still cover the new
panels (they live inside `toolsSection`):

- Guest block: `isGuest() && (... id === "toolsSection" ...)` —
  guests never see devices, Linux, coding, approvals, or Shadow.
- PIN gate: `pinNeeds(id)` includes `toolsSection`.
- `onPanelOpened`: `tools.render()` on `toolsSection` — the new
  skill cards render from `TOOLS_SKILLS` automatically.
- `PANEL_TITLES.toolsSection` and `TALL.toolsSection` unchanged.

## 10. index.html — Tools panels

### 10a. Tools intro sentence

Find:

```html
<p class="help">Tools &amp; Skills — her coder tools. Tony only: guests never see this. These help her build apps and games, test them, get them ready to sell, push them to GitHub, track what they earn, and look after herself. She can also make music videos and animated short stories from your songs and photos, pictures from words, little sound effects — and now short video clips, little tunes, and animation projects too — and the Toolbox lists everything she has. Nothing here posts or publishes anything on its own — drafts and checks only, until you say go.</p>
```

Replace with:

```html
<p class="help">Tools &amp; Skills — her coder tools. Tony only: guests never see this. These help her build apps and games, test them, get them ready to sell, push them to GitHub, track what they earn, and look after herself. Her Fedora KDE Plasma laptop is her permanent home and dev platform (Her Devices + Linux Bridge). Her coding is unlocked: other projects need no approval; her own code goes through proposals Tony approves with his PIN or Muse approves by file (Her Own Code). She can write to Muse in Talk to Shadow — messages travel through Tony. She can also make music videos and animated short stories from your songs and photos, pictures from words, little sound effects — and now short video clips, little tunes, and animation projects too — and the Toolbox lists everything she has. Nothing here posts or publishes anything on its own — drafts and checks only, until you say go.</p>
```

### 10b. Maintenance coverage container

Find:

```html
      <div class="btn-row"><button type="button" class="wide-btn" id="maintBackupBtn">💾 Download backup of her data</button></div>
```

Insert after it:

```html
      <div id="maintCoverage" class="tool-results"></div>
```

### 10c. Linux Bridge panel — replace whole panel

Find the whole `<div class="tool-panel" id="toolsBridge" hidden>…</div>`
block (from `<h3>🐧 Linux Bridge</h3>` to its Back button). Replace
with:

```html
    <div class="tool-panel" id="toolsBridge" hidden>
      <h3>🐧 Linux Bridge — her Fedora home</h3>
      <p class="help">A small helper program that lives on your Fedora KDE Plasma laptop — her always-on permanent home and coding platform. Once it is running there, she can run commands, run tests, and save Solo Studio builds on that computer from inside this app. Right now it is <b>not connected</b> until the bridge answers a check — she never pretends otherwise.</p>
      <p class="help">Same-computer mode only listens on the laptop itself. Home-network mode lets her app on your phone reach the laptop over your home Wi-Fi: anyone on that Wi-Fi <b>with the token</b> could run commands as you; without the token the bridge answers nothing except a hello check. The token never leaves your devices. Never share it, and never use home-network mode on a public network.</p>
      <div class="btn-row"><button type="button" class="wide-btn accent" id="bridgeDownloadBtn">⬇ Download the bridge (linux-bridge.py)</button></div>
      <label for="bridgeMode">How the phone reaches the laptop</label>
      <select id="bridgeMode"><option value="local">Same computer only (127.0.0.1)</option><option value="lan">Home Wi-Fi — phone reaches the laptop</option></select>
      <label for="bridgeHost">Laptop home address (home Wi-Fi mode — the bridge prints it)</label>
      <input id="bridgeHost" type="text" placeholder="192.168.1.50" autocomplete="off">
      <label for="bridgeToken">Bridge token</label>
      <input id="bridgeToken" type="text" placeholder="Paste the token the bridge printed…" autocomplete="off">
      <div class="btn-row"><button type="button" class="wide-btn" id="bridgeSaveTokenBtn">Save token</button><button type="button" class="wide-btn" id="bridgeCheckBtn">Check if it's running</button></div>
      <p id="bridgeStatus" class="status-line">Bridge: not connected.</p>
      <p id="bridgeDevHome" class="status-line"></p>
      <div id="bridgeFedoraSetup"></div>
      <div class="btn-row"><button type="button" class="wide-btn" data-tool-back>← Back to all tools</button></div>
    </div>
```

### 10d. New panels — insert after the `toolsBridge` panel

```html
    <div class="tool-panel" id="toolsDevices" hidden>
      <h3>🖥️ Her Devices</h3>
      <p class="help">Tony's devices in one list. The Fedora KDE Plasma laptop is her permanent home — always-on, always-active, her programming and coding platform. Its status is honest: connected only after the bridge answers a check.</p>
      <div id="devicesList" class="tools-list"></div>
      <div class="btn-row"><button type="button" class="wide-btn accent" id="devicesCheckBtn">Check the Fedora laptop</button></div>
      <p id="devicesStatus" class="status-line"></p>
      <div id="devicesFedoraSetup"></div>
      <div class="btn-row"><button type="button" class="wide-btn" data-tool-back>← Back to all tools</button></div>
    </div>
    <div class="tool-panel" id="toolsSelfedit" hidden>
      <h3>🔓 Her Own Code — with approval</h3>
      <p id="selfeditHonest" class="help"></p>
      <p id="selfeditBootBanner" class="status-line" hidden></p>
      <p id="selfeditActive" class="status-line"></p>
      <h4>Proposals</h4>
      <div id="selfeditProposals" class="tool-results"></div>
      <h4>Import Muse's approval</h4>
      <p class="help">Paste Muse's approval file — or Shadow's whole reply carrying the approval block. She applies only if the approval hash matches the pending proposal exactly. That proves the approval is for that exact proposal; it is not cryptographic identity proof.</p>
      <label for="seApprovalText">Approval file or Shadow reply</label>
      <textarea id="seApprovalText" rows="4" placeholder="Paste the approval here…"></textarea>
      <label for="seApprovalFile">Or pick the approval file</label>
      <input id="seApprovalFile" type="file" accept=".json,.txt,text/plain,application/json">
      <div class="btn-row"><button type="button" class="wide-btn accent" id="seImportApprovalBtn">Import approval and apply</button></div>
      <h4>Create a proposal by hand</h4>
      <p class="help">The full new file contents — never a fragment. Nothing applies until approval.</p>
      <label for="seTitle">Title</label>
      <input id="seTitle" type="text" placeholder="Warmer greeting" autocomplete="off">
      <label for="seSummary">What changes, in plain words</label>
      <textarea id="seSummary" rows="2" placeholder="Her greeting gets warmer."></textarea>
      <label for="sePath">File</label>
      <input id="sePath" type="text" placeholder="tools.js" autocomplete="off">
      <label for="seKind">Kind</label>
      <select id="seKind"><option value="code">Code file (applies on reload)</option><option value="prompt">Brain-prompt wording (applies to her next reply)</option></select>
      <label for="seContent">Full new contents</label>
      <textarea id="seContent" rows="8" placeholder="Paste the whole new file…"></textarea>
      <div class="btn-row"><button type="button" class="wide-btn accent" id="seCreateBtn">Create proposal</button></div>
      <h4>Snapshots — one-tap rollback</h4>
      <div id="selfeditSnapshots" class="tool-results"></div>
      <div class="btn-row"><button type="button" class="wide-btn" id="seReloadBtn">Reload her (run applied code)</button><button type="button" class="wide-btn" id="seClearBtn">Set aside all self-edits</button></div>
      <p id="selfeditStatus" class="status-line"></p>
      <div class="btn-row"><button type="button" class="wide-btn" data-tool-back>← Back to all tools</button></div>
    </div>
    <div class="tool-panel" id="toolsShadow" hidden>
      <h3>💌 Talk to Shadow</h3>
      <p id="shadowHonest" class="help"></p>
      <h4>Write to Shadow (Muse)</h4>
      <label for="shadowSubject">Subject</label>
      <input id="shadowSubject" type="text" placeholder="A coding question…" autocomplete="off">
      <label for="shadowBody">Message — her words or yours</label>
      <textarea id="shadowBody" rows="5" placeholder="Shadow, …"></textarea>
      <label for="shadowProposalPick">Attach a self-code proposal for approval (optional)</label>
      <select id="shadowProposalPick"><option value="">No proposal attached</option></select>
      <div class="btn-row"><button type="button" class="wide-btn accent" id="shadowSaveBtn">Save message (ready to send)</button></div>
      <div class="btn-row"><button type="button" class="wide-btn" id="shadowCopyBtn">Copy for chat</button><button type="button" class="wide-btn" id="shadowShareBtn">Share…</button></div>
      <h4>Import Shadow's reply</h4>
      <label for="shadowReplyText">Shadow's reply</label>
      <textarea id="shadowReplyText" rows="5" placeholder="Paste Shadow's reply here…"></textarea>
      <label for="shadowReplyFile">Or pick the reply file</label>
      <input id="shadowReplyFile" type="file" accept=".txt,.json,text/plain">
      <div class="btn-row"><button type="button" class="wide-btn accent" id="shadowImportBtn">Import reply</button></div>
      <p id="shadowStatus" class="status-line"></p>
      <h4>The thread</h4>
      <div id="shadowThread" class="tool-results"></div>
      <div class="btn-row"><button type="button" class="wide-btn" data-tool-back>← Back to all tools</button></div>
    </div>
```

### 10e. Settings Fedora status line

Find:

```html
    <p id="deviceTierStatus" class="status-line">This device: main phone.</p>
```

Insert after it:

```html
    <p id="fedoraTierStatus" class="status-line">Fedora KDE Plasma laptop: not connected — check in Tools &amp; Skills → Linux Bridge.</p>
```

### 10f. Self-heal: set self-edit overrides aside on a failed boot

The tree already carries the 2.4.92 heal hardening (module-script
fetch errors + module-error-only watchdog) — keep it. Add override
handling inside `healOnce`. Find:

```js
      if ("caches" in window) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all(ks.filter(function (k) { return k.indexOf("aimmianna-3d-") === 0; }).map(function (k) { return caches.delete(k).catch(function () {}); }));
        }).catch(function () {}));
      }
```

Replace with:

```js
      if ("caches" in window) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all(ks.filter(function (k) { return k.indexOf("aimmianna-3d-") === 0; }).map(function (k) { return caches.delete(k).catch(function () {}); }));
        }).catch(function () {}));
        // 2.4.92: a boot that failed with self-edit overrides active
        // sets the overrides aside so she boots on deployed files.
        // The store + snapshots in localStorage are untouched, so
        // Her Own Code can offer rollback to the pre-edit snapshot.
        jobs.push(caches.delete("aimmianna-selfedit-overrides-v1").catch(function () {}));
      }
```

Memory, Our Files, keys, codes and the models cache remain
untouched by the heal, exactly as 2.4.91 guaranteed.

## 11. sw.js — precache + override-first serving

### 11a. SHELL additions

Find:

```js
  "studio.js?v=2.4.91", "media-accounts.js?v=2.4.91", "tools.js?v=2.4.91", "project-files.js?v=2.4.91",
```

Replace with:

```js
  "studio.js?v=2.4.91", "media-accounts.js?v=2.4.91", "tools.js?v=2.4.91", "project-files.js?v=2.4.91",
  "selfedit.js?v=2.4.91", "fedora-device.js?v=2.4.91", "shadow-mailbox.js?v=2.4.91", // 2.4.92: approval gate, Fedora home, Shadow mailbox
```

### 11b. Override-first for stamped modules

Find:

```js
  const stamped = url.searchParams.get("v") === STAMP && /\.(js|css)$/.test(url.pathname);
  if (stamped) {
    e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (cacheableInVersion(res)) c.put(req, res.clone()).catch(() => {}); return res; }))));
    return;
  }
```

Replace with:

```js
  const stamped = url.searchParams.get("v") === STAMP && /\.(js|css)$/.test(url.pathname);
  if (stamped) {
    // 2.4.92: an approved self-edit override (gate-approved, stored
    // by the app in the override cache) serves in place of the
    // deployed file. The deployed set stays underneath as fallback;
    // clearing the override cache (rollback / self-heal) returns
    // her to deployed files. Overrides never apply to selfedit.js
    // itself — the gate refuses gate changes, and this is the
    // belt-and-braces twin of that refusal.
    const base = url.pathname.split("/").pop();
    e.respondWith((async () => {
      if (base !== "selfedit.js") {
        try {
          const oc = await caches.open("aimmianna-selfedit-overrides-v1");
          const ov = await oc.match("/selfedit-overrides/" + base);
          if (ov) return ov;
        } catch (err) { /* fall through to the deployed set */ }
      }
      const c = await caches.open(VERSION);
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (cacheableInVersion(res)) c.put(req, res.clone()).catch(() => {});
      return res;
    })());
    return;
  }
```

Activate cleanup already deletes only `aimmianna-3d-*` caches, so
the override cache (`aimmianna-selfedit-overrides-v1`) survives
deploys by design — approved self-edits persist across version
bumps until rolled back. State this in the build note; Tony can
clear them any time in Her Own Code.

## 12. styles.css — diff readability

Append (new classes only; existing tool classes cover the rest):

```css
/* 2.4.92: Her Own Code diffs + Fedora setup text stay readable */
#toolsSelfedit pre.tool-results, #fedoraUnitText { white-space: pre-wrap; word-break: break-word; max-height: 320px; overflow: auto; font-size: 12px; }
#toolsSelfedit details summary { min-height: 48px; display: flex; align-items: center; cursor: pointer; }
#shadowThread .tool-card p { white-space: normal; }
```

## 13. Muse approval format (for the Shadow side)

Muse approves by replying in the `SHADOW -> AIMMIANNA` format
(`shadow-mailbox.js` `SHADOW_REPLY_FORMAT_TEXT` is the single
source) with this block inside the body:

```
----- SHADOW-APPROVAL-BEGIN -----
{"kind":"aimmianna-claude-approval","marker":"CLAUDE-APPROVED","proposalId":"<id>","proposalHash":"<hash>","note":"<plain-words note>"}
----- SHADOW-APPROVAL-END -----
```

Importing that reply runs `verifyClaudeApproval`: exact
proposalId + proposalHash match applies (snapshot first); any
mismatch applies nothing and says why. An approval file with the
same JSON imports through Her Own Code directly.

## 14. Restamp + version checklist (central step)

1. `?v=2.4.91` → `?v=2.4.92` everywhere (app.js, index.html,
   sw.js SHELL + STAMP, tools.js/studio.js new specifiers).
2. `VERSION` → `Aimmianna 3D v2.4.92`; `version.json`
   webVersion 2.4.92 / webBuild 337 + webNotes; sw `VERSION` →
   `aimmianna-3d-v2.4.92`.
3. Run `node test-selfedit-2.4.92.js` (99 checks at sub-build
   time) and the updated load test (test-2.4.91 successor):
   graph must link with the three new modules precached stamped.
4. Prior suites: expect only superseded-version failures, plus
   any literal that pinned the old lockdown wording
   ("locked. Only Tony and Muse", CODING paragraph) — update
   those literals to the 2.4.92 wording, do not resurrect guards.
5. `node --check` every touched file; `python3 -m py_compile
   linux-bridge.py`; bridge smoke: health ok, ping 401 without
   token, ping ok with token, `--lan` prints home address,
   `--print-systemd-unit` prints unit + commands.

## 15. On-device verification (Tony)

1. Close fully, reopen: she loads; Tools & Skills shows Her
   Devices, Her Own Code, Talk to Shadow cards.
2. Her Devices lists the Fedora KDE Plasma laptop as her permanent
   home, status "not connected" until the bridge answers.
3. Fedora: run the bridge `--lan`, paste token + address, Check →
   connected only then; systemd steps keep it always-on across a
   reboot.
4. Studio: build a game (no approval asked); ask for a change to
   her own code → proposal appears in Her Own Code; approve with
   PIN → snapshot exists, reload runs it; roll back → gone.
5. Talk to Shadow: save a message (ready to send), mark sent,
   import a reply; approval-via-reply applies only on hash match.
6. Backup: export, restore onto the same phone — Our Files, wall
   album, self-edits and thread return; PIN/keys untouched.
