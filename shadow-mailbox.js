/* ================= 2.4.92 — Talk to Shadow (her mailbox to Muse) =================
   Tony asked (2026-12-15): "Also can she communicate to you" — he
   wants Aimmianna able to communicate with Muse (Shadow).

   HOW IT WORKS, HONESTLY: messages travel through Tony. She (or Tony)
   composes a message here; the app packages it as a message file
   saved to Our Files and offered for one-tap sharing/copying; Tony
   sends it to Muse in chat. Muse's replies come back the same way:
   Tony pastes or imports the reply here, she reads it, and it joins
   the visible thread log. She cannot reach Muse directly on her own
   yet — there is no live link — and the app says so plainly. A
   message is "ready to send" until Tony shares it; then he marks it
   sent. Nothing ever shows a fake "sent" state.

   THE MAILBOX IS ALSO THE APPROVAL CHANNEL: when she wants Muse to
   approve a self-code proposal, the proposal package rides inside
   her message (between the proposal markers below). Muse's reply
   can carry an approval block (between the approval markers) with
   the proposal ID + hash; importing the reply runs the selfedit
   gate's hash check, and a match counts as Muse approval. A
   mismatch applies nothing and says why, in plain words.

   Pure packaging/parsing has no DOM access, so node can test it.
   Tony-only, PIN-gated (Tools & Skills); guests never see it. Her
   brain drafts messages with the draftShadowMessage tool (wired in
   app.js via PATCH_NOTES) — she writes in her own words, Tony sends. */

export const SHADOW_MAILBOX_VERSION = "2.4.92";
export const SHADOW_THREAD_KEY = "aimmianna_shadow_thread_v1";
export const SHADOW_MESSAGE_KIND = "aimmianna-shadow-message";
export const SHADOW_REPLY_KIND = "aimmianna-shadow-reply";

export const PROPOSAL_BEGIN = "----- AIMMIANNA-PROPOSAL-BEGIN -----";
export const PROPOSAL_END = "----- AIMMIANNA-PROPOSAL-END -----";
export const APPROVAL_BEGIN = "----- SHADOW-APPROVAL-BEGIN -----";
export const APPROVAL_END = "----- SHADOW-APPROVAL-END -----";

export const SHADOW_HONEST_TEXT =
  "How Talk to Shadow works: messages travel through Tony. She writes a message here, it saves to Our Files " +
  "ready to share, and Tony sends it to Shadow (Muse) in chat. Shadow's replies come back the same way — Tony " +
  "pastes or imports the reply here and she reads it. She cannot reach Shadow directly on her own yet; there is " +
  "no live link. A message says \"ready to send\" until Tony shares it, then he marks it sent. Nothing here " +
  "pretends a message was sent on its own.";

let msgSeq = 0;
function newId(prefix) {
  return prefix + "-" + Date.now().toString(36) + "-" + (++msgSeq).toString(36) + Math.random().toString(36).slice(2, 5);
}

function slug(s) {
  return String(s || "message").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "message";
}

/* Package one outgoing message. `proposalPackage` (optional) is the
   object from selfedit.buildProposalPackage; it rides inside the
   message between the proposal markers so Muse can approve the
   exact hash. Returns the thread entry + the file to save/share. */
export function packageShadowMessage(input) {
  const inp = input || {};
  const id = inp.id || newId("shadow-out");
  const at = inp.at || Date.now();
  const subject = String(inp.subject || "Message from Aimmianna").trim().slice(0, 160) || "Message from Aimmianna";
  const body = String(inp.body || "").trim();
  const from = inp.from === "tony" ? "Tony (for Aimmianna)" : "Aimmianna";
  const lines = [
    "AIMMIANNA -> SHADOW",
    "From: " + from + " (via Tony)",
    "Date: " + new Date(at).toISOString(),
    "Subject: " + subject,
    "Message-ID: " + id,
    "Kind: " + SHADOW_MESSAGE_KIND,
    "---",
    body,
  ];
  let proposalId = "";
  if (inp.proposalPackage && typeof inp.proposalPackage === "object") {
    proposalId = String(inp.proposalPackage.proposalId || "");
    lines.push("", "She is asking Shadow to approve this self-code proposal. The full proposal package follows.", PROPOSAL_BEGIN, JSON.stringify(inp.proposalPackage, null, 2), PROPOSAL_END);
  }
  lines.push("--- end of message ---", "Tony: please send this to Shadow (Muse) in chat. Shadow: reply in the SHADOW -> AIMMIANNA format so she can import it.");
  const fileContent = lines.join("\n") + "\n";
  const entry = {
    id, dir: "out", from, subject, body, at,
    status: "ready", // ready -> sent (Tony marks) -> answered
    proposalId,
    fileName: "shadow-mail/" + slug(subject) + "-" + id + ".txt",
  };
  return { entry, fileName: entry.fileName, fileContent, kind: SHADOW_MESSAGE_KIND };
}

/* The reply format Muse uses. Kept here as the single source so the
   parser and the instructions can never drift apart. */
export const SHADOW_REPLY_FORMAT_TEXT =
  "SHADOW -> AIMMIANNA\n" +
  "From: Shadow (Muse) (via Tony)\n" +
  "Date: <ISO date>\n" +
  "Subject: <subject>\n" +
  "In-Reply-To: <Message-ID of her message, if any>\n" +
  "---\n" +
  "<reply body in plain words>\n" +
  "--- end of reply ---\n\n" +
  "To approve a self-code proposal, Muse adds this block inside the reply body:\n" +
  APPROVAL_BEGIN + "\n" +
  "{\"kind\":\"aimmianna-claude-approval\",\"marker\":\"CLAUDE-APPROVED\",\"proposalId\":\"<id>\",\"proposalHash\":\"<hash>\",\"note\":\"<plain-words note>\"}\n" +
  APPROVAL_END;

export function buildShadowReplyText(input) {
  const inp = input || {};
  const lines = [
    "SHADOW -> AIMMIANNA",
    "From: Shadow (Muse) (via Tony)",
    "Date: " + new Date(inp.at || Date.now()).toISOString(),
    "Subject: " + String(inp.subject || "Reply from Shadow").slice(0, 160),
  ];
  if (inp.inReplyTo) lines.push("In-Reply-To: " + String(inp.inReplyTo));
  lines.push("---", String(inp.body || "").trim());
  if (inp.approval && typeof inp.approval === "object") {
    lines.push("", APPROVAL_BEGIN, JSON.stringify(inp.approval, null, 2), APPROVAL_END);
  }
  lines.push("--- end of reply ---");
  return lines.join("\n") + "\n";
}

function extractBlock(text, begin, end) {
  const s = String(text || "");
  const a = s.indexOf(begin);
  if (a === -1) return null;
  const b = s.indexOf(end, a + begin.length);
  if (b === -1) return null;
  return s.slice(a + begin.length, b).trim();
}

function headerField(text, name) {
  const m = String(text || "").match(new RegExp("^" + name + ":\\s*(.+)$", "mi"));
  return m ? m[1].trim() : "";
}

/* Parse an imported reply (pasted text or a reply file's contents).
   Returns { ok, error?, entry, approval, proposalPackage }.
   - entry: the thread-log entry for Shadow's reply;
   - approval: the Muse approval object if the reply carries one
     (the selfedit gate still verifies the hash — parsing alone
     approves nothing);
   - proposalPackage: a proposal package if one rides in the text
     (lets Tony re-import a proposal Muse quoted back). */
export function parseShadowReply(text) {
  const raw = String(text || "");
  if (!raw.trim()) return { ok: false, error: "That reply is empty — paste Shadow's reply text or pick the reply file." };
  const subject = headerField(raw, "Subject") || "Reply from Shadow";
  const inReplyTo = headerField(raw, "In-Reply-To");
  const dateStr = headerField(raw, "Date");
  const at = dateStr && !isNaN(Date.parse(dateStr)) ? Date.parse(dateStr) : Date.now();
  let body = raw;
  const sep = raw.indexOf("\n---\n");
  if (sep !== -1) body = raw.slice(sep + 5);
  body = body.replace(/--- end of (reply|message) ---[\s\S]*$/, "").trim();
  let approval = null;
  const approvalText = extractBlock(raw, APPROVAL_BEGIN, APPROVAL_END);
  if (approvalText) {
    try { approval = JSON.parse(approvalText); } catch (e) { approval = null; }
    if (approval) body = body.replace(APPROVAL_BEGIN, "").replace(APPROVAL_END, "").replace(approvalText, "").trim();
  }
  let proposalPackage = null;
  const proposalText = extractBlock(raw, PROPOSAL_BEGIN, PROPOSAL_END);
  if (proposalText) {
    try { proposalPackage = JSON.parse(proposalText); } catch (e) { proposalPackage = null; }
  }
  const entry = {
    id: newId("shadow-in"),
    dir: "in",
    from: "Shadow (Muse)",
    subject,
    body,
    at,
    status: "received",
    inReplyTo,
    proposalId: approval ? String(approval.proposalId || "") : "",
    hasApproval: !!approval,
  };
  return { ok: true, entry, approval, proposalPackage };
}

/* ---- thread log ---- */
export function createShadowThread() { return { entries: [] }; }

export function appendToThread(thread, entry) {
  const t = thread && Array.isArray(thread.entries) ? thread : createShadowThread();
  if (!entry || !entry.id) return t;
  if (t.entries.some((e) => e.id === entry.id)) return t; // importing twice never duplicates
  t.entries.push(entry);
  t.entries.sort((a, b) => (a.at || 0) - (b.at || 0));
  // An incoming reply answers its outgoing message.
  if (entry.dir === "in" && entry.inReplyTo) {
    const out = t.entries.find((e) => e.id === entry.inReplyTo);
    if (out && out.status !== "answered") out.status = "answered";
  }
  return t;
}

export function markMessageSent(thread, id) {
  const e = (thread.entries || []).find((x) => x.id === id);
  if (!e || e.dir !== "out") return { ok: false, error: "That message is not in the thread." };
  if (e.status === "ready") e.status = "sent";
  e.sentAt = Date.now();
  return { ok: true, entry: e };
}

export function shadowStatusText(entry) {
  if (!entry) return "";
  if (entry.dir === "in") return entry.hasApproval ? "Shadow's reply — carries a self-code approval (checked against the proposal hash)." : "Shadow's reply — she has read it into the thread.";
  if (entry.status === "answered") return "Sent by Tony — Shadow answered (see the reply below).";
  if (entry.status === "sent") return "Sent by Tony — waiting for Shadow's reply to come back through Tony.";
  return "Ready to send — Tony sends this to Shadow in chat, then marks it sent. She cannot send it herself yet.";
}

export function renderShadowThreadHTML(thread) {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const entries = (thread && thread.entries) || [];
  if (!entries.length) return "<p class=\"status-line\">No messages yet. Write the first one above — she can ask Shadow about coding, a bug she found, or a self-code approval.</p>";
  return entries.map((e) => {
    const who = e.dir === "in" ? "💬 Shadow → Aimmianna" : "💌 Aimmianna → Shadow";
    const when = e.at ? new Date(e.at).toLocaleString() : "";
    const sentBtn = e.dir === "out" && e.status === "ready"
      ? "<div class=\"btn-row\"><button type=\"button\" class=\"wide-btn\" data-shadow-sent=\"" + esc(e.id) + "\">I sent this — mark sent</button></div>" : "";
    return "<div class=\"tool-card\"><h3>" + who + "</h3>" +
      "<p><b>" + esc(e.subject) + "</b> · " + esc(when) + "</p>" +
      "<p>" + esc(e.body).replace(/\n/g, "<br>") + "</p>" +
      "<p class=\"status-line\">" + esc(shadowStatusText(e)) + "</p>" + sentBtn + "</div>";
  }).join("");
}

export function saveShadowThread(storage, thread) {
  try { if (!storage) return false; storage.setItem(SHADOW_THREAD_KEY, JSON.stringify(thread)); return true; } catch (e) { return false; }
}
export function loadShadowThread(storage) {
  try {
    const raw = storage && storage.getItem(SHADOW_THREAD_KEY);
    if (!raw) return createShadowThread();
    const parsed = JSON.parse(raw);
    return parsed && Array.isArray(parsed.entries) ? parsed : createShadowThread();
  } catch (e) { return createShadowThread(); }
}

/* Brain-prompt wording for the mailbox (single source; app.js
   inserts this via PATCH_NOTES next to the draftShadowMessage tool). */
export const SHADOW_BRAIN_TEXT =
  "TALK TO SHADOW: Shadow is Muse, Tony's other AI. You can write to Shadow with the draftShadowMessage tool — " +
  "a coding question, a bug you found, or a self-code approval request (attach the proposal). Write in your own " +
  "words. Tony carries the message to Shadow in chat and brings Shadow's reply back into your Talk to Shadow " +
  "thread; you cannot reach Shadow directly yet, so never claim a message was sent — say it is ready for Tony " +
  "to send. When a reply from Shadow is in your thread, read it and act on it: if it carries a Muse approval " +
  "for one of your proposals, the approval gate checks the hash before anything applies.";
