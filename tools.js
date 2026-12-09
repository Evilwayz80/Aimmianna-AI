/* ================= 2.4.60 — Tools & Skills (coder tools) =================
   Tony's aim is revenue: Aimmianna as a full-on coder in his Linux setup —
   app development, test marketing, and controlling the maintenance.
   This module holds the skill list as DATA (TOOLS_SKILLS) so a new skill
   can be added later with one entry, plus the pure helpers the skills use:
   project scaffolds, store-listing drafts, and test-result checks.
   Nothing in here posts, publishes, or runs anything on its own — the
   skills draft and check only, until Tony says go. The Linux Bridge is
   NOT connected until Tony installs it on his Linux box and starts it;
   the app says so plainly and only offers the download and the steps.
   Pure helpers have no DOM access, so they can be tested in node. */

export const TOOLS_SKILLS = [
  { id: "builder", icon: "🎮", name: "App Builder", blurb: "Build a new app or game with her Solo Studio — one tap and you're in.", action: "builder" },
  { id: "starter", icon: "📦", name: "Project Starter", blurb: "Start a new app or game from a small template — the files land in Our Files.", action: "starter" },
  { id: "test", icon: "✅", name: "Test Runner", blurb: "Checks one of your web app files: does it load, any errors, does it fit a phone screen?", action: "test" },
  { id: "market", icon: "🏪", name: "Market Kit", blurb: "Drafts a store listing for itch.io — title, description, tags, price, share words. Drafts only, never posts.", action: "market" },
  { id: "maint", icon: "🩺", name: "Maintenance", blurb: "Her health check, version and changelog, plus a backup of her data to keep.", action: "maint" },
  { id: "bridge", icon: "🐧", name: "Linux Bridge", blurb: "A small helper for your Linux box so she can run commands, run tests and push updates there. Not connected yet — download it here.", action: "bridge" },
  { id: "git", icon: "🐙", name: "Git", blurb: "Push a Studio project to GitHub from inside the app — so she can ship updates herself. Needs your own token, pasted once.", action: "git" },
  { id: "income", icon: "💰", name: "Income log", blurb: "Sales per project and a running total, so the money is right there. Add sales from the project screen in Solo Studio.", action: "income" },
];

// Add a skill later without rewriting the page. Returns false if the
// entry is missing its name/action or reuses an id that already exists.
export function toolsAddSkill(skill) {
  if (!skill || typeof skill.name !== "string" || !skill.name.trim()) return false;
  if (typeof skill.action !== "string" || !skill.action.trim()) return false;
  if (!skill.id || TOOLS_SKILLS.some((s) => s.id === skill.id)) return false;
  TOOLS_SKILLS.push({ icon: skill.icon || "✦", blurb: skill.blurb || "", ...skill });
  return true;
}

export function toolsRenderListHTML() {
  return TOOLS_SKILLS.map((s) =>
    "<div class=\"tool-card\">" +
    "<h3>" + s.icon + " " + escapeHtml(s.name) + "</h3>" +
    "<p>" + escapeHtml(s.blurb) + "</p>" +
    "<button type=\"button\" class=\"wide-btn\" data-tool-open=\"" + s.id + "\">Open " + escapeHtml(s.name) + "</button>" +
    "</div>").join("");
}

function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function toolsSlug(name) {
  const slug = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "my-project";
}

// Project Starter: a small, real, test-clean scaffold. The index.html
// files carry a phone viewport and no fixed widths, so they pass the
// Test Runner's fit check as written.
export function toolsScaffoldFiles(name, kind) {
  const clean = String(name || "").trim() || "My new project";
  const k = ["game", "app", "tool"].includes(kind) ? kind : "game";
  const slug = toolsSlug(clean);
  const head = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>" + escapeHtml(clean) + "</title>\n";
  const readme =
    clean + " — starter project, made with Aimmianna.\n\n" +
    "WHAT'S HERE\n" +
    "index.html — the page. Open it in a browser to see it.\n" +
    (k === "game" ? "game.js — the game code. Change it to change the game.\n" : k === "app" ? "app.js — the app code. Change it to change the app.\nstyle.css — how it looks. Change colours and sizes here.\n" : "tool.js — the tool code. Change it to change what it does.\n") +
    "\nHOW TO TEST IT\n" +
    "In Aimmianna, open Tools & Skills, then Test Runner, pick this\n" +
    "project's index.html, and run the checks. It should load, show no\n" +
    "errors, and fit a phone screen.\n\n" +
    "HOW TO SELL IT\n" +
    "In Tools & Skills, open Market Kit and draft a store listing for\n" +
    "itch.io from this project's name and description.\n";
  if (k === "game") {
    const index = head +
      "<style>body{margin:0;background:#160a1e;color:#fff;font-family:sans-serif;text-align:center}canvas{display:block;margin:12px auto;background:#241232;border:2px solid #c9a227;max-width:96vw}button{font-size:18px;padding:12px 20px;margin:8px}</style>\n</head>\n<body>\n<h1>" + escapeHtml(clean) + "</h1>\n<p>Tap Start, then tap the glowing dots. First to 10 wins.</p>\n<canvas id=\"game\" width=\"360\" height=\"360\"></canvas>\n<p>Score: <span id=\"score\">0</span></p>\n<button type=\"button\" id=\"startBtn\">Start</button>\n<script src=\"game.js\"></script>\n</body>\n</html>\n";
    const js = "// " + clean + " — tiny starter game.\n" +
      "var score = 0, dot = null, playing = false;\n" +
      "var cv = document.getElementById('game');\n" +
      "var cx = cv.getContext('2d');\n" +
      "var scoreEl = document.getElementById('score');\n" +
      "function draw() {\n" +
      "  cx.clearRect(0, 0, cv.width, cv.height);\n" +
      "  if (!dot) return;\n" +
      "  cx.beginPath(); cx.arc(dot.x, dot.y, 18, 0, Math.PI * 2);\n" +
      "  cx.fillStyle = '#e8b4ff'; cx.fill();\n" +
      "  cx.strokeStyle = '#c9a227'; cx.lineWidth = 3; cx.stroke();\n" +
      "}\n" +
      "function place() { dot = { x: 30 + Math.random() * 300, y: 30 + Math.random() * 300 }; draw(); }\n" +
      "cv.addEventListener('click', function (e) {\n" +
      "  if (!playing || !dot) return;\n" +
      "  var r = cv.getBoundingClientRect();\n" +
      "  var x = (e.clientX - r.left) * (cv.width / r.width);\n" +
      "  var y = (e.clientY - r.top) * (cv.height / r.height);\n" +
      "  if (Math.hypot(x - dot.x, y - dot.y) < 24) { score++; scoreEl.textContent = score; if (score >= 10) { playing = false; alert('You win!'); } else place(); }\n" +
      "});\n" +
      "document.getElementById('startBtn').addEventListener('click', function () { score = 0; scoreEl.textContent = '0'; playing = true; place(); });\n" +
      "draw();\n";
    return [
      { name: slug + "/index.html", type: "text/html", content: index },
      { name: slug + "/game.js", type: "text/javascript", content: js },
      { name: slug + "/README.txt", type: "text/plain", content: readme },
    ];
  }
  const scriptName = k === "app" ? "app.js" : "tool.js";
  const index = head +
    "<link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n<h1>" + escapeHtml(clean) + "</h1>\n<p>" + (k === "app" ? "A little app, made with Aimmianna. Tap the button and it talks back." : "A handy little tool, made with Aimmianna. Type something and tap Go.") + "</p>\n" +
    (k === "app"
      ? "<button type=\"button\" id=\"goBtn\">Say hello</button>\n<p id=\"out\"></p>\n"
      : "<input id=\"toolInput\" type=\"text\" placeholder=\"Type something…\">\n<button type=\"button\" id=\"goBtn\">Go</button>\n<p id=\"out\"></p>\n") +
    "<script src=\"" + scriptName + "\"></script>\n</body>\n</html>\n";
  const css = "body{margin:0;padding:16px;background:#160a1e;color:#fff;font-family:sans-serif;max-width:640px}\n" +
    "h1{color:#e8b4ff}button{font-size:18px;padding:12px 20px;margin:8px 0;min-height:48px}\n" +
    "input{font-size:16px;padding:12px;width:100%;box-sizing:border-box;margin:8px 0;min-height:48px}\n";
  const js = k === "app"
    ? "// " + clean + " — tiny starter app.\n" +
      "document.getElementById('goBtn').addEventListener('click', function () {\n" +
      "  document.getElementById('out').textContent = 'Heyy, it works! Now make it yours.';\n" +
      "});\n"
    : "// " + clean + " — tiny starter tool.\n" +
      "document.getElementById('goBtn').addEventListener('click', function () {\n" +
      "  var v = document.getElementById('toolInput').value || '';\n" +
      "  document.getElementById('out').textContent = v ? 'You typed: ' + v : 'Type something first, then tap Go.';\n" +
      "});\n";
  return [
    { name: slug + "/index.html", type: "text/html", content: index },
    { name: slug + "/" + scriptName, type: "text/javascript", content: js },
    { name: slug + "/style.css", type: "text/css", content: css },
    { name: slug + "/README.txt", type: "text/plain", content: readme },
  ];
}

// Market Kit: drafts a store listing only. It never posts or publishes.
const MARKET_TAGS = {
  game: ["indie", "goth", "casual", "2d"],
  app: ["utility", "productivity", "android"],
  tool: ["tool", "utility", "indie"],
};
const MARKET_PRICES = { game: "$4.99", app: "$2.99", tool: "$4.99" };
export function toolsMakeListing(input) {
  const src = input || {};
  const name = String(src.name || "").trim() || "My new project";
  const kind = ["game", "app", "tool"].includes(src.kind) ? src.kind : "game";
  const desc = String(src.desc || "").trim();
  const shortDesc = desc || (kind === "game" ? "A new indie game, made with Aimmianna." : kind === "app" ? "A new app, made with Aimmianna." : "A handy new tool, made with Aimmianna.");
  const price = String(src.price || "").trim() || MARKET_PRICES[kind];
  const title = name.slice(0, 60);
  const shareCopy = "I made " + title + "! " + shortDesc + " (Link coming once it's listed.)";
  return { title, shortDesc, tags: MARKET_TAGS[kind].slice(), price, shareCopy };
}

// Test Runner: pure check of a test outcome. `errors` is the list the
// error hook caught while the page ran; `contentWidth` is the page's
// scroll width in px; `viewWidth` is the phone-width frame it ran in.
export function toolsEvaluateTestResult(input) {
  const src = input || {};
  const loaded = src.loaded === true;
  const errors = Array.isArray(src.errors) ? src.errors : [];
  const viewWidth = Number(src.viewWidth) || 390;
  const contentWidth = Number(src.contentWidth) || 0;
  const fits = loaded && contentWidth > 0 && contentWidth <= viewWidth + 1;
  return [
    { name: "Page loads", pass: loaded, detail: loaded ? "It loaded." : "It did not load — check the file is a full HTML page." },
    { name: "No errors", pass: errors.length === 0, detail: errors.length === 0 ? "No errors while it ran." : errors.slice(0, 3).join(" | ") + (errors.length > 3 ? " (+" + (errors.length - 3) + " more)" : "") },
    { name: "Fits a phone screen", pass: fits, detail: contentWidth > 0 ? (fits ? "It fits (" + contentWidth + "px wide on a " + viewWidth + "px screen)." : "It is " + contentWidth + "px wide — too wide for a " + viewWidth + "px phone screen, so it would scroll sideways.") : "Could not measure the width." },
  ];
}

// ---- Git (2.4.62): push a Studio project to GitHub, pure + testable ----
// The token is never in these helpers — the caller passes it in, and it
// lives only in localStorage on Tony's phone. Nothing here writes it to
// a file, a backup, or anywhere except api.github.com.
export function toolsGitParseRepo(str) {
  const m = /^([\w.-]+)\/([\w.-]+)$/.exec(String(str || "").trim());
  return m ? { owner: m[1], repo: m[2] } : null;
}
export function toolsGitB64(str) {
  const s = String(str == null ? "" : str);
  if (typeof Buffer !== "undefined") return Buffer.from(s, "utf8").toString("base64");
  return btoa(unescape(encodeURIComponent(s)));
}
export function toolsGitErrorText(status, ghMessage) {
  if (status === 401) return "GitHub said the token isn't right — check the token you pasted.";
  if (status === 404) return "GitHub can't find that repo or branch — check the owner/repo and the branch.";
  if (status === 403) return "GitHub refused — the token may not have write access (it needs the repo scope).";
  if (status === 422) return "GitHub refused the change — the file may have changed since. Try again.";
  return (ghMessage ? String(ghMessage) : "") || ("GitHub said no (http " + status + ").");
}
function toolsGitReadError(r) {
  return Promise.resolve().then(() => r.json()).then((j) => (j && j.message) || "").catch(() => "");
}
// Build the push list from studioExportFiles output: the whole app in
// one index.html plus a README, under one folder named after the project.
export function toolsGitPushOps(files, folder) {
  const f = String(folder || "app").replace(/[^a-z0-9-]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "app";
  return (Array.isArray(files) ? files : []).map((x) => ({ path: f + "/" + String(x.name || "file"), content: String(x.data == null ? "" : x.data) }));
}
// Push with an injectable fetch (a mock in tests, window.fetch live).
// Per file: GET its SHA if it exists, then PUT create/update. Returns
// { ok, results: [{ path, ok, status, detail }] } — never throws.
export async function toolsGitRun(fetchFn, opts) {
  const o = opts || {};
  const token = String(o.token || "");
  const owner = o.owner, repo = o.repo, branch = o.branch || "main", message = String(o.message || "Update from Aimmianna");
  const files = Array.isArray(o.files) ? o.files : [];
  const auth = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" };
  const results = [];
  for (const f of files) {
    const url = "https://api.github.com/repos/" + owner + "/" + repo + "/contents/" + String(f.path).split("/").map(encodeURIComponent).join("/");
    let sha = null, getErr = null, netErr = false;
    try {
      const r = await fetchFn(url + "?ref=" + encodeURIComponent(branch), { headers: auth });
      if (r.ok) { const j = await r.json(); sha = (j && j.sha) || null; }
      else if (r.status !== 404) { getErr = await toolsGitReadError(r); }
    } catch (e) { netErr = true; }
    if (netErr) { results.push({ path: f.path, ok: false, status: 0, detail: "Couldn't reach GitHub — check you're online and try again." }); continue; }
    if (getErr) { results.push({ path: f.path, ok: false, status: 0, detail: "Couldn't check the file on GitHub — " + getErr }); continue; }
    const body = { message, content: toolsGitB64(f.content), branch };
    if (sha) body.sha = sha;
    try {
      const r = await fetchFn(url, { method: "PUT", headers: { ...auth, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (r.ok || r.status === 201) { results.push({ path: f.path, ok: true, status: r.status, detail: sha ? "Updated." : "Created." }); }
      else { const m = await toolsGitReadError(r); results.push({ path: f.path, ok: false, status: r.status, detail: toolsGitErrorText(r.status, m) }); }
    } catch (e) { results.push({ path: f.path, ok: false, status: 0, detail: "Couldn't reach GitHub — check you're online and try again." }); }
  }
  return { ok: results.length > 0 && results.every((r) => r.ok), results };
}

// ---- Income log (2.4.62): totals from plain project summaries ----
// Each project: { id, name, sales: [{ amountCents }] }. Money in cents.
export function toolsFormatMoney(cents) {
  const c = Math.max(0, Math.round(Number(cents) || 0));
  return "$" + (c / 100).toFixed(2);
}
export function toolsIncomeTotals(projects) {
  const per = (Array.isArray(projects) ? projects : []).map((p) => {
    const sales = Array.isArray(p.sales) ? p.sales : [];
    const cents = sales.reduce((sum, s) => sum + Math.round(Number(s && s.amountCents) || 0), 0);
    return { id: p.id, name: p.name || "Untitled app", cents, count: sales.length };
  });
  return { overallCents: per.reduce((sum, x) => sum + x.cents, 0), per };
}

// Error hook injected at the top of a test page so the runner can see
// what went wrong while it ran. Runs inside the test iframe only.
export const TOOLS_TEST_HOOK = "<script>window.__toolsErrors=[];window.addEventListener('error',function(e){window.__toolsErrors.push(e.message||'script error')});window.addEventListener('unhandledrejection',function(e){var r=e.reason;window.__toolsErrors.push('promise: '+((r&&r.message)||r))});</script>";
export function toolsInjectTestHook(html) {
  const src = String(html || "");
  if (/<head[^>]*>/i.test(src)) return src.replace(/<head[^>]*>/i, (m) => m + TOOLS_TEST_HOOK);
  return TOOLS_TEST_HOOK + src;
}

// ---- wiring: called once from app.js with the section element ----
export function makeTools(root, deps) {
  const d = deps || {};
  const $ = (id) => (root ? root.querySelector("#" + id) : null);
  const BRIDGE_TOKEN_KEY = "aimmianna_bridge_token";
  const GIT_TOKEN_KEY = "aimmianna_git_token";
  const LAST_CHECK_KEY = "aimmianna_tools_lastcheck";
  let lastListing = null;

  function showList() {
    const list = $("toolsList"); if (list) list.hidden = false;
    root.querySelectorAll(".tool-panel").forEach((p) => { p.hidden = true; });
  }
  function openSkill(id) {
    const skill = TOOLS_SKILLS.find((s) => s.id === id);
    if (!skill) return;
    if (skill.action === "builder") { d.openPanel("studioSection"); return; }
    const list = $("toolsList"); if (list) list.hidden = true;
    root.querySelectorAll(".tool-panel").forEach((p) => { p.hidden = true; });
    const panel = $("tools" + skill.action.charAt(0).toUpperCase() + skill.action.slice(1));
    if (panel) panel.hidden = false;
    if (skill.action === "test") refreshTestFiles();
    if (skill.action === "maint") renderMaint();
    if (skill.action === "bridge") renderBridge();
    if (skill.action === "git") { loadGitToken(); refreshGitProjects(); }
    if (skill.action === "income") renderIncome();
    root.scrollTop = 0;
  }

  // ---- Project Starter ----
  async function buildStarter() {
    const nameEl = $("starterName"), kindEl = $("starterKind"), statusEl = $("starterStatus");
    const name = (nameEl && nameEl.value ? nameEl.value : "").trim() || "My new project";
    const kind = (kindEl && kindEl.value) || "game";
    const files = toolsScaffoldFiles(name, kind);
    const folder = files.length ? files[0].name.split("/")[0] : "project";
    let saved = 0;
    for (const f of files) {
      try {
        const blob = new Blob([f.content], { type: f.type });
        await d.filesIdbPut({ id: d.uid(), name: f.name, type: f.type, size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
        saved++;
      } catch (e) { /* one file failing must not lose the rest */ }
    }
    try { d.renderFiles(); } catch (e) {}
    const ok = saved === files.length;
    if (statusEl) statusEl.textContent = ok
      ? "Done — " + saved + " files saved in Our Files under " + folder + ". Open Our Files to see them, or test the index.html right here in Test Runner."
      : "Saved " + saved + " of " + files.length + " — storage may be full. Try again, or free space first.";
    d.toast(ok ? "Starter saved — " + saved + " files in Our Files." : "Only " + saved + " of " + files.length + " files saved.");
  }

  // ---- Test Runner ----
  async function refreshTestFiles() {
    const sel = $("testFilePick"); if (!sel) return;
    let rows = [];
    try { rows = await d.filesIdbAll(); } catch (e) { rows = []; }
    const html = rows.filter((f) => /\.html?$/i.test(f.name || "") || (f.type || "") === "text/html");
    html.sort((a, b) => (b.at || 0) - (a.at || 0));
    sel.innerHTML = html.length
      ? html.map((f) => "<option value=\"" + f.id + "\">" + escapeHtml(f.name) + "</option>").join("")
      : "<option value=\"\">No HTML files in Our Files yet — build a starter first</option>";
  }
  function renderTestResults(results) {
    const out = $("testResults"); if (!out) return;
    const passed = results.filter((r) => r.pass).length;
    out.innerHTML = "<p class=\"status-line\">" + passed + " of " + results.length + " checks passed.</p>" +
      results.map((r) => "<div class=\"tool-check " + (r.pass ? "pass" : "fail") + "\"><b>" + (r.pass ? "✓ " : "✗ ") + escapeHtml(r.name) + "</b><span>" + escapeHtml(r.detail) + "</span></div>").join("");
  }
  async function runTest() {
    const sel = $("testFilePick"), out = $("testResults"), frame = $("testFrame");
    if (!sel || !sel.value) { if (out) out.innerHTML = "<p class=\"status-line\">Pick a file first — no HTML files in Our Files yet? Build a starter and it will show up here.</p>"; return; }
    if (out) out.innerHTML = "<p class=\"status-line\">Running the checks…</p>";
    let text = "";
    try {
      const blob = await d.filesBlobFor(sel.value);
      if (!blob) throw new Error("no blob");
      text = await blob.text();
    } catch (e) {
      renderTestResults(toolsEvaluateTestResult({ loaded: false, errors: ["could not read the file"], contentWidth: 0, viewWidth: 390 }));
      return;
    }
    const url = URL.createObjectURL(new Blob([toolsInjectTestHook(text)], { type: "text/html" }));
    const loaded = await new Promise((resolve) => {
      let done = false;
      const to = setTimeout(() => { if (!done) { done = true; resolve(false); } }, 10000);
      frame.onload = () => { if (!done) { done = true; clearTimeout(to); resolve(true); } };
      frame.onerror = () => { if (!done) { done = true; clearTimeout(to); resolve(false); } };
      frame.src = url;
    });
    await new Promise((r) => setTimeout(r, 2500)); // let its scripts settle
    let errors = [], contentWidth = 0;
    try {
      const w = frame.contentWindow;
      errors = (w && w.__toolsErrors) || [];
      const doc = frame.contentDocument;
      contentWidth = doc ? doc.documentElement.scrollWidth : 0;
    } catch (e) { errors = ["could not read the page back — " + (e.message || e)]; }
    const viewWidth = (frame && frame.clientWidth) || 390;
    renderTestResults(toolsEvaluateTestResult({ loaded, errors, contentWidth, viewWidth }));
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // ---- Market Kit ----
  function draftMarket() {
    const listing = toolsMakeListing({
      name: $("marketName") && $("marketName").value,
      kind: $("marketKind") && $("marketKind").value,
      desc: $("marketDesc") && $("marketDesc").value,
      price: $("marketPrice") && $("marketPrice").value,
    });
    lastListing = listing;
    const out = $("marketOut");
    if (out) {
      out.innerHTML =
        "<div class=\"tool-check pass\"><b>Title</b><span>" + escapeHtml(listing.title) + "</span></div>" +
        "<div class=\"tool-check pass\"><b>Short description</b><span>" + escapeHtml(listing.shortDesc) + "</span></div>" +
        "<div class=\"tool-check pass\"><b>Tags</b><span>" + escapeHtml(listing.tags.join(", ")) + "</span></div>" +
        "<div class=\"tool-check pass\"><b>Price</b><span>" + escapeHtml(listing.price) + " — change it if you want, it's only a suggestion.</span></div>" +
        "<div class=\"tool-check pass\"><b>Share words</b><span>" + escapeHtml(listing.shareCopy) + "</span></div>" +
        "<p class=\"help\">Draft only — nothing posted anywhere. Copy it and paste it into itch.io when you're ready.</p>";
    }
    const copyBtn = $("marketCopyBtn"); if (copyBtn) copyBtn.hidden = false;
  }
  async function copyMarket() {
    if (!lastListing) return;
    const text = lastListing.title + "\n\n" + lastListing.shortDesc + "\n\nTags: " + lastListing.tags.join(", ") + "\nPrice: " + lastListing.price + "\n\n" + lastListing.shareCopy;
    try { await navigator.clipboard.writeText(text); d.toast("Listing copied — paste it into itch.io."); }
    catch (e) { d.toast("Copy didn't work — long-press the draft to copy it by hand."); }
  }

  // ---- Maintenance ----
  function renderMaint() {
    const v = $("maintVersion");
    if (v) v.textContent = "This phone is running " + d.getVersion() + ". The health check below asks her live site what version it is, so you can see if this phone is behind.";
    const last = $("maintLastCheck");
    let when = "";
    try { when = localStorage.getItem(LAST_CHECK_KEY) || ""; } catch (e) {}
    if (last) last.textContent = when ? "Last health check: " + when + "." : "No health check run yet on this phone.";
  }
  async function runHealth() {
    const out = $("maintResults"), notesEl = $("maintNotes");
    if (out) out.innerHTML = "<p class=\"status-line\">Checking…</p>";
    const rows = [];
    let ver = null;
    try {
      const r = await fetch("version.json", { cache: "no-store" });
      ver = r.ok ? await r.json() : null;
    } catch (e) { ver = null; }
    rows.push({ name: "Her version file answers", pass: !!(ver && ver.webVersion), detail: ver ? ("Live version " + ver.webVersion + " / build " + ver.webBuild + ".") : "version.json did not answer — she may be offline." });
    const files = ["index.html", "app.js", "styles.css", "tools.js"];
    for (const f of files) {
      let ok = false;
      try { const r = await fetch(f, { method: "HEAD", cache: "no-store" }); ok = r.ok; } catch (e) { ok = false; }
      rows.push({ name: f + " is there", pass: ok, detail: ok ? "Found." : "Missing or unreachable." });
    }
    const passed = rows.filter((r) => r.pass).length;
    if (out) out.innerHTML = "<p class=\"status-line\">" + passed + " of " + rows.length + " checks passed.</p>" +
      rows.map((r) => "<div class=\"tool-check " + (r.pass ? "pass" : "fail") + "\"><b>" + (r.pass ? "✓ " : "✗ ") + escapeHtml(r.name) + "</b><span>" + escapeHtml(r.detail) + "</span></div>").join("");
    if (notesEl && ver && ver.webNotes) notesEl.innerHTML = "<div class=\"tool-check pass\"><b>What's new</b><span>" + escapeHtml(String(ver.webNotes).slice(0, 400)) + "</span></div>";
    const stamp = new Date().toLocaleString();
    try { localStorage.setItem(LAST_CHECK_KEY, stamp); } catch (e) {}
    const last = $("maintLastCheck"); if (last) last.textContent = "Last health check: " + stamp + ".";
  }
  async function exportBackup() {
    const statusEl = $("maintStatus");
    try {
      const name = "aimmianna-backup-" + d.todayKey() + ".json";
      d.downloadJson(name, d.backupJSON());
      if (statusEl) statusEl.textContent = "Backed up — saved as " + name + ". On iPhone, pick Save to Files in the share sheet. Her PIN and keys are not in it.";
      d.toast("Everything is backed up.");
    } catch (e) { if (statusEl) statusEl.textContent = "Backup didn't work — " + (e.message || e) + "."; }
  }
  async function exportFilesList() {
    const statusEl = $("maintStatus");
    try {
      const rows = await d.filesIdbAll();
      const list = rows.map((f) => ({ name: f.name, type: f.type, size: f.size, date: new Date(f.at || Date.now()).toISOString(), cloud: !!f.cloud }));
      d.downloadJson("aimmianna-files-list-" + d.todayKey() + ".json", JSON.stringify({ exportedAt: new Date().toISOString(), count: list.length, files: list }, null, 2));
      if (statusEl) statusEl.textContent = "Files list saved — " + list.length + " file" + (list.length === 1 ? "" : "s") + " in Our Files (names and sizes only, not the files themselves).";
    } catch (e) { if (statusEl) statusEl.textContent = "Files list didn't work — " + (e.message || e) + "."; }
  }

  // ---- Linux Bridge ----
  function renderBridge() {
    const input = $("bridgeToken");
    if (input) { try { input.value = localStorage.getItem(BRIDGE_TOKEN_KEY) || ""; } catch (e) {} }
    const statusEl = $("bridgeStatus");
    if (statusEl && !statusEl.dataset.touched) statusEl.textContent = "Bridge: not connected — nothing here talks to your Linux box until you install the bridge and start it.";
  }
  async function downloadBridge() {
    const statusEl = $("bridgeStatus");
    try {
      const r = await fetch("./linux-bridge.py", { cache: "no-store" });
      if (!r.ok) throw new Error("http " + r.status);
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "aimmianna-linux-bridge.py";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Downloaded — copy it to your Linux box and follow the steps above."; }
    } catch (e) { if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Couldn't download it right now — check you're online and try again."; } }
  }
  function saveBridgeToken() {
    const input = $("bridgeToken"), statusEl = $("bridgeStatus");
    const token = (input && input.value ? input.value : "").trim();
    try { if (token) localStorage.setItem(BRIDGE_TOKEN_KEY, token); else localStorage.removeItem(BRIDGE_TOKEN_KEY); } catch (e) {}
    if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = token ? "Token saved on this phone. Tap “Check if it's running” to see if the bridge answers." : "Token cleared."; }
  }
  async function checkBridge() {
    const statusEl = $("bridgeStatus");
    const input = $("bridgeToken");
    const token = (input && input.value ? input.value : "").trim();
    if (!token) { if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Paste the token the bridge printed first, then check again."; } return; }
    if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Checking…"; }
    try {
      const c = new AbortController();
      const to = setTimeout(() => c.abort(), 4000);
      const r = await fetch("http://127.0.0.1:8931/health", { headers: { Authorization: "Bearer " + token }, signal: c.signal });
      clearTimeout(to);
      const j = await r.json().catch(() => null);
      if (statusEl) statusEl.textContent = (r.ok && j && j.ok)
        ? "Bridge: connected — it's running on your Linux box."
        : "Bridge: not connected — the bridge answered but the token didn't match. Check the token.";
    } catch (e) {
      if (statusEl) statusEl.textContent = "Bridge: not connected — nothing answering yet. Start it on your Linux box and check again. (If it keeps failing, this browser may be blocking local checks.)";
    }
  }

  // ---- Git (2.4.62) ----
  // The token lives only in localStorage on this phone. It is never
  // written into a file, never included in a backup, and never sent
  // anywhere except api.github.com.
  function loadGitToken() {
    const input = $("gitToken");
    if (input) { try { input.value = localStorage.getItem(GIT_TOKEN_KEY) || ""; } catch (e) {} }
    const statusEl = $("gitTokenStatus");
    if (statusEl) {
      let has = false;
      try { has = !!localStorage.getItem(GIT_TOKEN_KEY); } catch (e) {}
      statusEl.textContent = has ? "Token saved on this phone." : "No token saved yet — paste one above.";
    }
  }
  function saveGitToken() {
    const input = $("gitToken"), statusEl = $("gitTokenStatus");
    const token = (input && input.value ? input.value : "").trim();
    try { if (token) localStorage.setItem(GIT_TOKEN_KEY, token); else localStorage.removeItem(GIT_TOKEN_KEY); } catch (e) {}
    if (statusEl) statusEl.textContent = token ? "Token saved on this phone." : "Token cleared.";
  }
  function clearGitToken() {
    try { localStorage.removeItem(GIT_TOKEN_KEY); } catch (e) {}
    const input = $("gitToken"); if (input) input.value = "";
    const statusEl = $("gitTokenStatus"); if (statusEl) statusEl.textContent = "Token cleared.";
  }
  function refreshGitProjects() {
    const sel = $("gitProject"); if (!sel) return;
    let projects = [];
    try { projects = (d.studioProjects ? d.studioProjects() : []) || []; } catch (e) { projects = []; }
    sel.innerHTML = projects.length
      ? projects.map((p) => "<option value=\"" + escapeHtml(p.id) + "\">" + escapeHtml(p.name) + " (v" + escapeHtml(p.version || "0.1.0") + ")</option>").join("")
      : "<option value=\"\">No Studio projects yet — build one in Solo Studio first</option>";
  }
  function renderGitResults(res) {
    const out = $("gitResults"); if (!out) return;
    const passed = res.results.filter((r) => r.ok).length;
    out.innerHTML = "<p class=\"status-line\">" + passed + " of " + res.results.length + " files pushed.</p>" +
      res.results.map((r) => "<div class=\"tool-check " + (r.ok ? "pass" : "fail") + "\"><b>" + (r.ok ? "✓ " : "✗ ") + escapeHtml(r.path) + "</b><span>" + escapeHtml(r.detail) + "</span></div>").join("");
  }
  async function gitPush() {
    const statusEl = $("gitStatus");
    const setStatus = (t) => { if (statusEl) statusEl.textContent = t; };
    let token = "";
    try { token = localStorage.getItem(GIT_TOKEN_KEY) || ""; } catch (e) {}
    if (!token) { setStatus("No token saved yet — paste your GitHub token above and tap “Save token” first."); return; }
    const parsed = toolsGitParseRepo($("gitRepo") && $("gitRepo").value);
    if (!parsed) { setStatus("That repo doesn't look right — type it as owner/repo, like Evilwayz80/my-game."); return; }
    const branch = (($("gitBranch") && $("gitBranch").value) || "main").trim() || "main";
    const sel = $("gitProject");
    if (!sel || !sel.value) { setStatus("Pick a project first — no Studio projects yet? Build one in Solo Studio."); return; }
    let proj = null;
    try { proj = d.studioProjectFiles ? d.studioProjectFiles(sel.value) : null; } catch (e) { proj = null; }
    if (!proj || !proj.files) { setStatus("Couldn't read that project — open Solo Studio and try again."); return; }
    const message = (($("gitMessage") && $("gitMessage").value) || "").trim() || ("Update " + proj.name + " from Aimmianna");
    const folder = String(proj.name || "app").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "app";
    setStatus("Pushing " + proj.files.length + " files to " + parsed.owner + "/" + parsed.repo + " (" + branch + ")…");
    const res = await toolsGitRun(fetch, { token, owner: parsed.owner, repo: parsed.repo, branch, message, files: toolsGitPushOps(proj.files, folder) });
    renderGitResults(res);
    setStatus(res.ok
      ? "Pushed — " + proj.name + " is now on GitHub at " + parsed.owner + "/" + parsed.repo + " (" + branch + ")."
      : "Push didn't finish — see the file list above for what went wrong. Nothing was pretended.");
    d.toast(res.ok ? "Pushed to GitHub." : "Push didn't finish — see Tools & Skills → Git.");
  }

  // ---- Income log (2.4.62) ----
  function renderIncome() {
    const overallEl = $("incomeOverall"), rowsEl = $("incomeRows"), statusEl = $("incomeStatus");
    let projects = [];
    try { projects = (d.studioProjects ? d.studioProjects() : []) || []; } catch (e) { projects = []; }
    const totals = toolsIncomeTotals(projects);
    if (overallEl) {
      overallEl.innerHTML = "<div class=\"tool-check pass\"><b>All together: " + escapeHtml(toolsFormatMoney(totals.overallCents)) + "</b><span>Across " + totals.per.length + " project" + (totals.per.length === 1 ? "" : "s") + ".</span></div>";
    }
    if (rowsEl) {
      rowsEl.innerHTML = totals.per.length
        ? totals.per.map((p) => "<div class=\"tool-check " + (p.cents > 0 ? "pass" : "") + "\"><b>" + escapeHtml(p.name) + " — " + escapeHtml(toolsFormatMoney(p.cents)) + "</b><span>" + p.count + " sale" + (p.count === 1 ? "" : "s") + " logged.</span><div class=\"btn-row\"><button type=\"button\" class=\"wide-btn\" data-income-open=\"" + escapeHtml(p.id) + "\">Open in Solo Studio</button></div></div>").join("")
        : "<p class=\"status-line\">No projects yet — build one in Solo Studio, then log a sale from its project screen.</p>";
    }
    if (statusEl) statusEl.textContent = totals.overallCents > 0 ? "" : "No sales logged yet — open a project in Solo Studio and add one in the income log there.";
  }

  // 2.4.61: prefill the Market Kit from Solo Studio ("Draft store listing").
  // Sets the fields, opens the Market Kit panel, and drafts the listing.
  function prefillMarket(prefill) {
    const src = prefill || {};
    const nameEl = $("marketName"), kindEl = $("marketKind"), descEl = $("marketDesc");
    if (nameEl && src.name != null) nameEl.value = String(src.name);
    if (kindEl && src.kind) kindEl.value = ["game", "app", "tool"].includes(src.kind) ? src.kind : "game";
    if (descEl && src.desc != null) descEl.value = String(src.desc);
    openSkill("market");
    draftMarket();
  }

  function render() {
    const list = $("toolsList");
    if (list) list.innerHTML = toolsRenderListHTML();
    showList();
  }

  // Wire the static buttons once.
  const wire = (id, fn) => { const el = $(id); if (el) el.addEventListener("click", fn); };
  wire("starterBuild", buildStarter);
  wire("testRunBtn", runTest);
  wire("marketDraftBtn", draftMarket);
  wire("marketCopyBtn", copyMarket);
  wire("maintCheckBtn", runHealth);
  wire("maintBackupBtn", exportBackup);
  wire("maintFilesBtn", exportFilesList);
  wire("bridgeDownloadBtn", downloadBridge);
  wire("bridgeSaveTokenBtn", saveBridgeToken);
  wire("bridgeCheckBtn", checkBridge);
  wire("gitPushBtn", gitPush);
  wire("gitSaveTokenBtn", saveGitToken);
  wire("gitClearTokenBtn", clearGitToken);
  if (root) root.addEventListener("click", (e) => {
    const inc = e.target && e.target.closest ? e.target.closest("[data-income-open]") : null;
    if (inc) { if (d.openStudioProject) d.openStudioProject(inc.getAttribute("data-income-open")); return; }
    const open = e.target && e.target.closest ? e.target.closest("[data-tool-open]") : null;
    if (open) { openSkill(open.getAttribute("data-tool-open")); return; }
    const back = e.target && e.target.closest ? e.target.closest("[data-tool-back]") : null;
    if (back) showList();
  });

  return { render, openSkill, prefillMarket, refreshTestFiles, renderMaint, runHealth };
}
