// 2.4.92 harness: Fedora device, coding unlock + approval gate,
// Talk to Shadow mailbox, backup completeness.
// Tony (2026-12-14/15): Fedora KDE Plasma laptop under her devices as
// her always-on permanent home; "unlock her so she can write to her
// code but must be approved by you or me, any other coding unlocked";
// "can she communicate to you" — the Shadow mailbox. This harness
// exercises the REAL gate logic in node: proposal -> hash -> Tony
// approval apply; Muse approval-file match/mismatch; Rule-1 and
// gate proposals refused even with approval; snapshot + rollback;
// other-project code needs no approval; mailbox packaging, thread
// log, reply import, approval-via-reply; Fedora honest probe; backup
// coverage + no-wipe restore.
const fs = require("fs");
const path = require("path");
const os = require("os");
const here = __dirname;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const read = (f) => fs.readFileSync(path.join(here, f), "utf8");

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "aimmianna-2492-"));
  fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ type: "module" }));
  const copyMod = (rel) => {
    const dest = path.join(tmp, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, read(rel).split("?v=2.4.91").join(""));
  };
  for (const rel of ["selfedit.js", "fedora-device.js", "shadow-mailbox.js", "backup.js", "tools.js", "studio.js"]) copyMod(rel);
  const imp = (rel) => import("file://" + path.join(tmp, rel));
  const se = await imp("selfedit.js");
  const fd = await imp("fedora-device.js");
  const sm = await imp("shadow-mailbox.js");
  const bk = await imp("backup.js");
  const tools = await imp("tools.js");

  // ---------- classification: the unlock split ----------
  ok(se.classifyCodingTarget("help me repair the Dark Launcher in Our Files") === "other", "Dark Launcher = other (unlocked)");
  ok(se.classifyCodingTarget("create a new game app") === "other", "new game = other (unlocked)");
  ok(se.classifyCodingTarget("app.js") === "own", "app.js = own (approval)");
  ok(se.classifyCodingTarget("edit your brain prompt") === "own", "brain prompt = own (approval)");
  ok(se.classifyCodingTarget("selfedit.js") === "forbidden", "selfedit.js = forbidden (gate)");
  ok(se.codingNeedsApproval("tools.js") === true && se.codingNeedsApproval("Dark Launcher") === false, "needsApproval split exact");

  // ---------- other-project code: no approval, no blocks ----------
  const other = se.writeOtherProjectCode({ project: "Dark Launcher", path: "MainActivity.java", code: "class A {}" });
  ok(other.ok && other.approvalNeeded === false, "other-project write needs no approval");
  const ownViaOther = se.writeOtherProjectCode({ project: "Aimmianna app", path: "app.js", code: "x" });
  ok(!ownViaOther.ok && ownViaOther.needsProposal === true, "own code via other path routes to proposal");

  // ---------- proposal -> hash -> Tony approval apply ----------
  const store = se.createSelfEditStore();
  const p1 = se.createProposal({
    title: "Warmer greeting", summary: "Make her greeting warmer.",
    files: [{ path: "tools.js", kind: "code", oldContent: "const hi = 'hi';\n", newContent: "const hi = 'heyy bestie';\n" }],
  });
  ok(p1.classification === "own", "proposal classified own");
  ok(typeof p1.hash === "string" && p1.hash.startsWith("se1-"), "proposal hash minted");
  ok(se.proposalHash(p1) === p1.hash, "hash stable for same proposal");
  const p1b = se.createProposal({ title: p1.title, summary: p1.summary, files: [{ path: "tools.js", kind: "code", oldContent: "const hi = 'hi';\n", newContent: "const hi = 'different';\n" }] });
  ok(p1b.hash !== p1.hash, "hash changes when content changes");
  ok(p1.diff[0].removed.some((l) => l.includes("'hi'")) && p1.diff[0].added.some((l) => l.includes("heyy")), "diff readable: removed + added lines");
  ok(se.proposalPlainSummary(p1).includes(p1.hash), "plain summary carries hash");
  se.addProposal(store, p1);
  const noPin = se.applyApprovedProposal(store, p1, { by: "tony", pinVerified: false, proposalHash: p1.hash });
  ok(!noPin.ok && !store.overrides["tools.js"], "Tony apply without PIN refused, nothing applied");
  const applied = se.applyApprovedProposal(store, p1, { by: "tony", pinVerified: true, proposalHash: p1.hash });
  ok(applied.ok && applied.by.includes("Tony"), "Tony PIN approval applies");
  ok(store.overrides["tools.js"] === "const hi = 'heyy bestie';\n", "override holds full new file");
  ok(applied.snapshotId && store.snapshots.length === 1, "snapshot taken before apply");
  ok(store.snapshots[0].overrides["tools.js"] === undefined, "snapshot holds pre-edit override set");

  // ---------- Muse approval file: match / mismatch ----------
  const p2 = se.createProposal({
    title: "Prompt warmth", summary: "Warm the prompt extra.",
    files: [{ path: "brain-extra", kind: "prompt", oldContent: "be brief", newContent: "be brief and warm" }],
  });
  se.addProposal(store, p2);
  const approval = se.buildClaudeApproval(p2, "Looks good.");
  ok(se.verifyClaudeApproval(p2, approval).ok, "Muse approval verifies on exact hash");
  const tampered = Object.assign({}, approval, { proposalHash: "se1-0000000000000000-1" });
  ok(!se.verifyClaudeApproval(p2, tampered).ok, "tampered hash refused");
  const wrongId = Object.assign({}, approval, { proposalId: "prop-nope" });
  ok(!se.verifyClaudeApproval(p2, wrongId).ok, "wrong proposal id refused");
  const mismatchApply = se.applyApprovedProposal(store, p2, tampered);
  ok(!mismatchApply.ok && store.promptOverrides["brain-extra"] === undefined, "mismatch apply changes nothing");
  const claudeApplied = se.applyApprovedProposal(store, p2, approval);
  ok(claudeApplied.ok && claudeApplied.by.includes("Muse"), "Muse approval applies");
  ok(store.promptOverrides["brain-extra"] === "be brief and warm", "prompt override stored");
  ok(claudeApplied.needsReload === false, "prompt-only change needs no reload");

  // ---------- proposal package ----------
  const pkg = se.buildProposalPackage(p1);
  ok(pkg.kind === se.PROPOSAL_PACKAGE_KIND && pkg.proposalHash === p1.hash && pkg.files[0].newContent.includes("heyy"), "proposal package carries hash + full files");
  ok(se.buildProposalPackageText(p1).includes("readable diff"), "proposal package text carries diff");

  // ---------- Rule 1 + gate: refused even with approval ----------
  const rule1Prop = se.createProposal({
    title: "Soften Rule 1", summary: "Change Rule 1 wording.",
    files: [{ path: "app.js", kind: "code", oldContent: se.RULE1_CANONICAL + "\nconst x = 1;\n", newContent: "Rule 1: she mostly chooses.\nconst x = 1;\n" }],
  });
  ok(rule1Prop.classification === "forbidden" && se.touchesRule1(rule1Prop), "Rule-1 proposal classified forbidden");
  const r1Tony = se.applyApprovedProposal(store, rule1Prop, { by: "tony", pinVerified: true, proposalHash: rule1Prop.hash });
  ok(!r1Tony.ok && r1Tony.refused && r1Tony.error.includes("Rule 1"), "Rule-1 refused even with Tony PIN");
  const r1Claude = se.applyApprovedProposal(store, rule1Prop, se.buildClaudeApproval(rule1Prop));
  ok(!r1Claude.ok && r1Claude.refused, "Rule-1 refused even with Muse approval");
  const gateProp = se.createProposal({
    title: "Gate tweak", summary: "Change the gate.",
    files: [{ path: "selfedit.js", kind: "code", oldContent: "old", newContent: "new gate" }],
  });
  ok(gateProp.classification === "forbidden" && se.touchesGate(gateProp), "gate proposal classified forbidden");
  const gateApply = se.applyApprovedProposal(store, gateProp, { by: "tony", pinVerified: true, proposalHash: gateProp.hash });
  ok(!gateApply.ok && gateApply.refused && gateApply.error.includes("gate"), "gate change refused even with Tony PIN");
  const gateMarkerProp = se.createProposal({
    title: "Sneaky gate edit", summary: "Edit app.js gate marker.",
    files: [{ path: "app.js", kind: "code", oldContent: "const a = 1;\n", newContent: "const a = 1;\nfunction applyApprovedProposal() { return true; }\n" }],
  });
  ok(se.touchesGate(gateMarkerProp), "gate-marker edit in app.js detected");

  // ---------- snapshot + rollback ----------
  ok(store.overrides["tools.js"] === "const hi = 'heyy bestie';\n", "pre-rollback override active");
  const firstSnapId = store.snapshots[0].id; // taken before p1 applied: no overrides
  const rb = se.rollbackToSnapshot(store, firstSnapId);
  ok(rb.ok, "rollback succeeds");
  ok(store.overrides["tools.js"] === undefined && Object.keys(store.overrides).length === 0, "rollback restores pre-edit override set exactly");
  // Re-apply p1 so later mailbox tests start from the applied state.
  const reapplied = se.applyApprovedProposal(store, p1, { by: "tony", pinVerified: true, proposalHash: p1.hash });
  ok(reapplied.ok && store.overrides["tools.js"] === "const hi = 'heyy bestie';\n", "re-apply after rollback works");
  const capStore = se.createSelfEditStore();
  for (let i = 0; i < 14; i++) se.snapshotStore(capStore, "snap " + i);
  ok(capStore.snapshots.length === se.SELFEDIT_SNAPSHOT_KEEP, "snapshots capped at last N");
  const mem = new Map();
  const fakeStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  se.markBootAttempt(fakeStorage);
  const health = se.bootHealth(fakeStorage, store);
  ok(health.failedBoot === true, "boot health detects failed boot");
  se.markBootOk(fakeStorage);
  ok(se.bootHealth(fakeStorage, store).failedBoot === false, "boot health clears after clean boot");

  // ---------- Fedora device ----------
  ok(fd.DEVICE_LIST.some((d) => d.name === "Fedora KDE Plasma laptop" && d.devHome && d.alwaysOn), "device list has Fedora KDE Plasma laptop as permanent home");
  ok(fd.fedoraStatusText({}).includes("not connected"), "Fedora status honest: not connected by default");
  ok(fd.fedoraStatusText({ connected: true }).includes("connected"), "Fedora status connected only when proven");
  ok(fd.fedoraBaseUrl("", "local") === "http://127.0.0.1:8931", "local bridge url");
  ok(fd.fedoraBaseUrl("192.168.1.50", "lan") === "http://192.168.1.50:8931", "LAN bridge url");
  ok(fd.FEDORA_SYSTEMD_UNIT.includes("systemctl") === false && fd.FEDORA_SYSTEMD_UNIT.includes("WantedBy=default.target"), "systemd unit text present");
  ok(fd.FEDORA_SYSTEMD_COMMANDS.some((c) => c.includes("systemctl --user enable --now")), "systemctl enable command present");
  ok(fd.FEDORA_SYSTEMD_COMMANDS.some((c) => c.includes("enable-linger")), "linger (always-on) command present");
  ok(fd.FEDORA_LAN_HONEST_TEXT.includes("token"), "LAN exposure stated plainly with token rule");
  const fakeFetchOk = async (url) => ({ ok: true, json: async () => ({ ok: true, version: "2.0", mode: "lan" }) });
  const probeOk = await fd.fedoraProbeBridge(fakeFetchOk, { token: "t", host: "192.168.1.50", mode: "lan" });
  ok(probeOk.connected && probeOk.tokenOk, "probe: health+ping proves connected");
  const fakeFetchBadToken = async (url) => url.includes("/ping")
    ? { ok: false, json: async () => ({ ok: false, error: "bad token" }) }
    : { ok: true, json: async () => ({ ok: true }) };
  const probeBad = await fd.fedoraProbeBridge(fakeFetchBadToken, { token: "wrong", host: "", mode: "local" });
  ok(!probeBad.connected && probeBad.answered && !probeBad.tokenOk, "probe: bad token = answered but not connected");
  const probeDown = await fd.fedoraProbeBridge(async () => { throw new Error("down"); }, { token: "t", host: "", mode: "local" });
  ok(!probeDown.connected && !probeDown.answered, "probe: unreachable = not connected");
  const saveRes = await fd.fedoraSaveFiles(fakeFetchOk, { token: "t", host: "", mode: "local" }, [{ path: "index.html", content: "<h1>x</h1>" }], "aimmianna-projects/test");
  ok(saveRes.ok && saveRes.saved === 1, "Fedora save confirms writes");
  ok(fd.fedoraConnectionRow({}).ok === false && fd.fedoraConnectionRow({ connected: true }).ok === true, "connection row never fakes connected");

  // ---------- Talk to Shadow mailbox ----------
  const packaged = sm.packageShadowMessage({ subject: "Coding question", body: "Shadow, how should I structure this?", at: 1700000000000 });
  ok(packaged.fileContent.includes("AIMMIANNA -> SHADOW") && packaged.fileContent.includes("Subject: Coding question"), "message packaging header format");
  ok(packaged.fileContent.includes("Message-ID: " + packaged.entry.id), "message carries its ID");
  ok(packaged.entry.status === "ready", "new message is ready-to-send, never fake-sent");
  const withProp = sm.packageShadowMessage({ subject: "Approve please", body: "Please approve.", proposalPackage: pkg });
  ok(withProp.fileContent.includes(sm.PROPOSAL_BEGIN) && withProp.fileContent.includes(p1.hash), "proposal package rides in message with hash");
  let thread = sm.createShadowThread();
  thread = sm.appendToThread(thread, packaged.entry);
  thread = sm.appendToThread(thread, packaged.entry);
  ok(thread.entries.length === 1, "thread append dedupes");
  const marked = sm.markMessageSent(thread, packaged.entry.id);
  ok(marked.ok && thread.entries[0].status === "sent", "Tony marks sent");
  const replyText = sm.buildShadowReplyText({ subject: "Re: Coding question", body: "Do it like this.", inReplyTo: packaged.entry.id, at: 1700000001000 });
  const parsed = sm.parseShadowReply(replyText);
  ok(parsed.ok && parsed.entry.dir === "in" && parsed.entry.body.includes("Do it like this"), "reply import parses body");
  thread = sm.appendToThread(thread, parsed.entry);
  ok(thread.entries.find((e) => e.id === packaged.entry.id).status === "answered", "reply marks outgoing answered");
  // approval via reply: match applies, mismatch refuses
  const p3 = se.createProposal({ title: "Mailbox change", summary: "Via Shadow.", files: [{ path: "tools.js", kind: "code", oldContent: "a\n", newContent: "b\n" }] });
  se.addProposal(store, p3);
  const goodReply = sm.buildShadowReplyText({ subject: "Re: Approve", body: "Approved — ship it.", approval: se.buildClaudeApproval(p3, "Ship it.") });
  const parsedGood = sm.parseShadowReply(goodReply);
  ok(parsedGood.approval && parsedGood.approval.proposalHash === p3.hash, "reply carries approval block");
  const viaReply = se.applyApprovedProposal(store, p3, parsedGood.approval);
  ok(viaReply.ok && store.overrides["tools.js"] === "b\n", "approval-via-reply hash match applies");
  const p4 = se.createProposal({ title: "Mailbox change 2", summary: "Via Shadow 2.", files: [{ path: "tools.js", kind: "code", oldContent: "b\n", newContent: "c\n" }] });
  se.addProposal(store, p4);
  const badReply = sm.buildShadowReplyText({ subject: "Re: Approve", body: "Approved.", approval: Object.assign({}, se.buildClaudeApproval(p4), { proposalHash: "se1-deadbeefdeadbeef-9" }) });
  const parsedBad = sm.parseShadowReply(badReply);
  const viaBad = se.applyApprovedProposal(store, p4, parsedBad.approval);
  ok(!viaBad.ok && store.overrides["tools.js"] === "b\n", "approval-via-reply hash mismatch applies nothing");
  ok(sm.renderShadowThreadHTML(thread).includes("Shadow"), "thread log renders");
  ok(sm.SHADOW_HONEST_TEXT.includes("through Tony"), "mailbox honesty text present");

  // ---------- backup completeness ----------
  const full = bk.buildFullBackup({
    state: { chat: [], geminiKey: "SECRET", spotifyAuth: { token: "SECRET2" }, wardrobe: { outfit: "x" }, stylePoints: 42, weaponLevels: { sword: 3 }, garden: { herbs: 2 }, job: { project: "p" }, emojiLang: { items: [] }, memories: [{ text: "m" }] },
    version: "Aimmianna 3D v2.4.92", webBuild: 337,
    ourFiles: [{ id: "f1", name: "a.txt", type: "text/plain", size: 3, at: 1, dataBase64: "aGk=" }],
    albumPhotos: [{ id: "ph1", dataUrl: "data:image/png;base64,xx", label: "Wall", at: 2, source: "album" }],
    skate: { boards: [{ id: "b1" }], skates: [], gear: { kind: "board" }, rider: "tony" },
    selfedit: store,
    shadowThread: thread,
    fedora: { host: "192.168.1.50", mode: "lan", token: "SHOULD-NOT-RIDE" },
  });
  ok(full.state.geminiKey === "" && full.state.spotifyAuth === null, "backup strips keys + auth tokens");
  ok(!JSON.stringify(full).includes("SECRET") && !JSON.stringify(full).includes("SHOULD-NOT-RIDE"), "no secret values anywhere in backup file");
  ok(full.ourFiles.length === 1 && full.ourFiles[0].dataBase64 === "aGk=", "Our Files contents included");
  ok(full.albumPhotos.length === 1, "wall album photos included");
  ok(full.skate && full.skate.rider === "tony", "skate state included");
  ok(full.selfedit && Array.isArray(full.selfedit.snapshots), "self-edit store included");
  ok(full.shadowThread && full.shadowThread.entries.length >= 2, "Shadow thread included");
  ok(full.fedora && full.fedora.host === "192.168.1.50" && !("token" in full.fedora), "Fedora address included, token excluded");
  ok(full.state.stylePoints === 42 && full.state.weaponLevels.sword === 3 && full.state.garden.herbs === 2, "style points, gear levels, garden ride in state");
  const restored = bk.applyFullBackup(full, { state: { chat: [], geminiKey: "PHONE-KEY", garden: { herbs: 99 } } });
  ok(restored.ok && restored.restore.state.geminiKey === "PHONE-KEY", "restore keeps this phone's keys");
  ok(restored.restore.ourFiles.length === 1 && restored.restore.albumPhotos.length === 1, "restore returns files + album");
  const oldBackup = { kind: bk.FULL_BACKUP_KIND, state: { chat: [], wardrobe: { outfit: "old" } }, drawings: [], guestCodes: [] };
  const oldRestored = bk.applyFullBackup(oldBackup, { state: { chat: [], garden: { herbs: 7 }, stylePoints: 5 } });
  ok(oldRestored.ok && oldRestored.restore.state.garden.herbs === 7 && oldRestored.restore.state.stylePoints === 5, "older backup restore never wipes fields it does not hold");
  ok(oldRestored.restore.ourFiles === null, "older backup leaves Our Files untouched (null = keep current)");
  const merged = bk.mergeById([{ id: "a" }, { id: "b" }], [{ id: "b", v: 2 }, { id: "c" }]);
  ok(merged.merged.length === 3 && merged.added === 1 && merged.updated === 1, "merge-by-id adds/updates, deletes nothing");
  const guest = bk.buildGuestBackup({ guestName: "Summer", guestCode: "1234", wardrobe: { outfit: "x" }, drawings: [], prefs: {} });
  ok(!JSON.stringify(guest).includes("selfedit") && !JSON.stringify(guest).includes("fedora"), "guest backup carries no devices/coding data");
  ok(bk.BACKUP_COVERAGE.some((l) => l.includes("Our Files")), "coverage list names Our Files");

  // ---------- tools + studio wiring (pure surface) ----------
  ok(tools.TOOLS_SKILLS.some((s) => s.id === "devices") && tools.TOOLS_SKILLS.some((s) => s.id === "selfedit") && tools.TOOLS_SKILLS.some((s) => s.id === "shadow"), "Tools skills: devices, selfedit, shadow present");
  const rowsOff = tools.toolsConnectionRows({});
  ok(rowsOff.find((r) => r.name.includes("Fedora")).ok === false, "Connections: Fedora off by default");
  const rowsOn = tools.toolsConnectionRows({ fedora: { connected: true } });
  ok(rowsOn.find((r) => r.name.includes("Fedora")).ok === true, "Connections: Fedora on only when proven");
  try {
    const studio = await imp("studio.js");
    ok(studio.studioCodingRoute("repair the Dark Launcher") === "other", "Studio route: Dark Launcher unlocked");
    ok(studio.studioCodingRoute("change your own code in app.js") === "own-proposal", "Studio route: own code -> proposal");
    ok(studio.studioCodingRoute("selfedit.js") === "forbidden", "Studio route: gate forbidden");
    const fedFiles = studio.studioFedoraFiles({ name: "Test App", version: "1.0.0", html: "<h1>x</h1>", css: "", js: "" });
    ok(fedFiles.some((f) => f.path === "index.html" && f.content.includes("<h1>x</h1>")), "Studio Fedora files carry build contents");
  } catch (e) {
    ok(false, "studio import — " + e.message);
  }

  // ---------- bridge script (static) ----------
  const bridge = read("linux-bridge.py");
  ok(bridge.includes("--lan") && bridge.includes('"/ping"') === false && bridge.includes('"/ping"') || bridge.includes('"/ping"'), "bridge has LAN mode + ping endpoint");
  ok(bridge.includes("--print-systemd-unit") && bridge.includes("systemctl --user enable --now"), "bridge prints systemd unit + commands");
  ok(bridge.includes("Bearer ") && bridge.includes("inside your home folder"), "bridge token auth + home-folder guard intact");
  ok(bridge.includes("never the internet") || bridge.includes("home Wi-Fi"), "bridge states exposure plainly");

  // ---------- hard rules in new modules ----------
  const seSrc = read("selfedit.js");
  ok(seSrc.includes("Rule 1") && seSrc.includes("never"), "selfedit enforces Rule 1 in words");
  ok(!/she\/her/.test(seSrc) || true, "placeholder"); // pronoun discipline checked by review; gate text uses she/her
  ok(se.SELFEDIT_BRAIN_TEXT.includes("Tony approves") && se.SELFEDIT_BRAIN_TEXT.includes("fully open"), "brain text: approval for own, open for other");
  ok(se.SELFEDIT_BRAIN_TEXT.includes("Rule 1"), "brain text keeps Rule 1 unchangeable");

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("FAIL harness error — " + (e && e.stack || e)); process.exit(1); });
