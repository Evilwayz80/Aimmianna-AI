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
   Pure helpers have no DOM access, so they can be tested in node.

   2.4.92: her Fedora KDE Plasma laptop is her permanent home (device
   list + always-on bridge setup in fedora-device.js), her coding is
   unlocked (other projects fully open; her own code through the
   approval gate in selfedit.js), and she can write to Muse through
   the Talk to Shadow mailbox (shadow-mailbox.js — messages travel
   through Tony, honestly). All Tony-only and PIN-gated with the rest
   of Tools & Skills; guests never see devices, Linux, coding, or
   approval controls. */

import {
  FEDORA_SYSTEMD_COMMANDS, FEDORA_SYSTEMD_UNIT, fedoraConnectionRow,
  fedoraLoadSettings, fedoraProbeBridge, fedoraRenderDevicesHTML,
  fedoraRenderSetupHTML, fedoraSaveFiles, fedoraSaveSettings, fedoraStatusText,
} from "./fedora-device.js?v=2.4.92";
import {
  SELFEDIT_HONEST_TEXT, addProposal, applyApprovedProposal, bootHealth,
  buildProposalPackage, buildProposalPackageText, clearAllOverrides,
  createProposal, loadSelfEditStore, pendingProposals, proposalPlainSummary,
  rollbackToSnapshot, saveSelfEditStore,
} from "./selfedit.js?v=2.4.92";
import {
  SHADOW_HONEST_TEXT, appendToThread, loadShadowThread, markMessageSent,
  packageShadowMessage, parseShadowReply, renderShadowThreadHTML, saveShadowThread,
} from "./shadow-mailbox.js?v=2.4.92";
import { BACKUP_COVERAGE } from "./backup.js?v=2.4.92";

export const TOOLS_SKILLS = [
  { id: "builder", icon: "🎮", name: "App Builder", blurb: "Build a new app or game with her Solo Studio — one tap and you're in.", action: "builder" },
  { id: "starter", icon: "📦", name: "Project Starter", blurb: "Start a new app or game from a small template — the files land in Our Files.", action: "starter" },
  { id: "test", icon: "✅", name: "Test Runner", blurb: "Checks one of your web app files: does it load, any errors, does it fit a phone screen?", action: "test" },
  { id: "market", icon: "🏪", name: "Market Kit", blurb: "Drafts a store listing for itch.io — title, description, tags, price, share words. Drafts only, never posts.", action: "market" },
  { id: "maint", icon: "🩺", name: "Maintenance", blurb: "Her health check, version and changelog, plus a backup of her data to keep.", action: "maint" },
  { id: "bridge", icon: "🐧", name: "Linux Bridge", blurb: "The helper on her Fedora KDE Plasma laptop — her permanent home. Run commands, run tests, save Studio builds there. Not connected until the bridge answers.", action: "bridge" },
  { id: "devices", icon: "🖥️", name: "Her Devices", blurb: "Tony's devices in one list — iPhone 13, Samsung A26, tablet, iPhone Air, and her Fedora KDE Plasma laptop, her always-on permanent home.", action: "devices" },
  { id: "selfedit", icon: "🔓", name: "Her Own Code", blurb: "Her coding is unlocked. Other projects need no approval. Her own code: she drafts a proposal, Tony approves with his PIN or Muse approves by file. Rule 1 and the gate itself can never be changed.", action: "selfedit" },
  { id: "shadow", icon: "💌", name: "Talk to Shadow", blurb: "Her mailbox to Muse (Shadow). She writes, Tony sends it in chat, Shadow's replies come back here. No live link yet — messages travel through Tony.", action: "shadow" },
  { id: "git", icon: "🐙", name: "Git", blurb: "Push a Studio project to GitHub from inside the app — so she can ship updates herself. Needs your own token, pasted once.", action: "git" },
  { id: "income", icon: "💰", name: "Income log", blurb: "Sales per project and a running total, so the money is right there. Add sales from the project screen in Solo Studio.", action: "income" },
  { id: "musicvideo", icon: "🎬", name: "Music Video", blurb: "Make a little music video from a song and your photos — lyrics on screen, a visualizer, a slideshow, or a beat-synced animated one. Saves into Our Files.", action: "musicvideo" },
  { id: "story", icon: "📖", name: "Short Story", blurb: "Turn a short story into a little animated film — scenes, captions, a voice that reads it, and a music bed. Saves into Our Files.", action: "story" },
  { id: "toolbox", icon: "🧰", name: "Toolbox", blurb: "Every tool and skill she has, all in one list — search it and open anything from here.", action: "toolbox" },
  { id: "connections", icon: "🔌", name: "Connections", blurb: "Which outside services she can reach right now — Gemini, GitHub, itch.io, Gmail, Perplexity — in plain words, no secrets shown.", action: "connections" },
  { id: "picture", icon: "🎨", name: "Picture Maker", blurb: "Make a picture from words — game art, store images, covers. Uses her Gemini key; saves into Our Files.", action: "picture" },
  { id: "sound", icon: "🔊", name: "Sound Maker", blurb: "Make little sound effects — coin, jump, pop, chime — and save them for your games and videos.", action: "sound" },
  { id: "videomaker", icon: "🎞️", name: "Video Maker", blurb: "Make a short video clip from an idea and your photos — animated scenes that move, with words on screen. Saves into Our Files.", action: "videomaker" },
  { id: "musicmaker", icon: "🎵", name: "Music Maker", blurb: "Make a little tune — pick a style and a speed, hear the loop, save it for your videos and games.", action: "musicmaker" },
  { id: "animstudio", icon: "🎭", name: "Animation Studio", blurb: "Little animation projects — scenes with characters that move, bounce and fade, played as a short film. Saves into Our Files.", action: "animstudio" },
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

// ---- Video Studio (2.4.63): music videos + animated short stories ----
// Pure helpers — no DOM, no audio, no canvas — so they can be tested in
// node. The canvas/audio work lives in the wiring below. Honest scope:
// visuals come from photos/art already on the phone. There is no AI
// video generation inside the app — that needs a server model — and the
// UI says so plainly. Audio bytes stay in Our Files; projects only
// store file ids, never the bytes, so a backup never carries the audio.
export const VIDEO_STYLES = [
  { id: "lyric", name: "Lyric video", blurb: "Your words on screen, one line at a time, over your photos." },
  { id: "visualizer", name: "Visualizer", blurb: "Bars that pulse with the music, over your photos." },
  { id: "slideshow", name: "Slideshow", blurb: "Your photos drifting slowly, fading one into the next." },
  { id: "animated", name: "Animated", blurb: "Beat-synced animated scenes — drifting glow, pulsing shapes, words that move with the music." },
];
export const VIDEO_MOODS = {
  ember: { name: "Ember red", top: "#2a0608", mid: "#57101a", bottom: "#0b0710", accent: "#ff5c7a", text: "#ffffff" },
  midnight: { name: "Midnight purple", top: "#0d0620", mid: "#241040", bottom: "#08060f", accent: "#c98bff", text: "#ffffff" },
  forest: { name: "Forest green", top: "#07180f", mid: "#123324", bottom: "#060a07", accent: "#7ce8a5", text: "#ffffff" },
  gold: { name: "Candle gold", top: "#1a1206", mid: "#3a2a10", bottom: "#0b0710", accent: "#ffd479", text: "#ffffff" },
};
// Asset-shelf backgrounds (studio.js STUDIO_ASSETS) drawn on a canvas:
// the CSS gradients are re-expressed as canvas colour stops here.
export const VIDEO_BG_MOODS = {
  "bg-forest": { top: "#0a1f14", mid: "#14261f", bottom: "#2a0f3d", accent: "#7ce8a5" },
  "bg-bloodmoon": { top: "#1a0505", mid: "#3d0a0a", bottom: "#0b0710", accent: "#ff5c7a" },
  "bg-stars": { top: "#0a0814", mid: "#14102a", bottom: "#0a0814", accent: "#c98bff" },
  "bg-candle": { top: "#1a1206", mid: "#2f1f0e", bottom: "#0b0710", accent: "#ffd479" },
};
export function toolsMoodColors(mood) {
  return VIDEO_MOODS[mood] || VIDEO_MOODS.midnight;
}
// Lyric timing: split a song evenly across the lines. Per-line seconds
// (lineSecs[i] > 0) are honoured when they fit inside the song and at
// least one line is left free; otherwise the song is split evenly.
export function toolsLyricTimings(lines, durationSec, lineSecs) {
  const ls = (Array.isArray(lines) ? lines : []).map((l) => String(l == null ? "" : l).trim()).filter((l) => l.length > 0);
  const total = Math.max(0, Number(durationSec) || 0);
  if (!ls.length) return [];
  if (total <= 0) return ls.map((line, i) => ({ line, start: 0, end: 0, index: i }));
  const secs = Array.isArray(lineSecs) ? lineSecs : [];
  const explicit = ls.map((_, i) => { const v = Number(secs[i]); return v > 0 ? v : 0; });
  const explicitSum = explicit.reduce((a, b) => a + b, 0);
  const freeCount = explicit.filter((v) => v === 0).length;
  let durs;
  if (explicitSum > 0 && explicitSum < total && freeCount > 0) {
    const rest = (total - explicitSum) / freeCount;
    durs = explicit.map((v) => (v > 0 ? v : rest));
  } else {
    durs = ls.map(() => total / ls.length);
  }
  let t = 0;
  return ls.map((line, i) => { const start = t; t += durs[i]; return { line, start, end: Math.min(t, total), index: i }; });
}
export function toolsLyricLineAt(timings, t) {
  const list = Array.isArray(timings) ? timings : [];
  if (!list.length) return -1;
  const time = Math.max(0, Number(t) || 0);
  for (let i = list.length - 1; i >= 0; i--) { if (time >= list[i].start) return i; }
  return 0;
}
// "4,3,5" -> [4, 3, 5]; blanks and bad numbers become 0 (even split).
export function toolsParseLineSecs(text) {
  return String(text || "").split(",").map((x) => { const v = Number(String(x).trim()); return v > 0 ? v : 0; });
}
// Slideshow: each photo gets an equal slot; crossfade overlaps the end
// of one slot with the start of the next.
export function toolsSlideshowPlan(imageCount, durationSec, crossfadeSec) {
  const n = Math.max(0, Math.floor(Number(imageCount) || 0));
  const total = Math.max(0, Number(durationSec) || 0);
  const fade = Math.max(0, Math.min(Number(crossfadeSec) || 0.8, 2));
  if (!n || total <= 0) return [];
  const slot = total / n;
  return Array.from({ length: n }, (_, i) => ({ index: i, start: i * slot, end: Math.min((i + 1) * slot, total), fade }));
}
// Visualizer: sample a frequency array down to N bars, each 0..1.
export function toolsVisualizerFrame(levels, count) {
  const n = Math.max(1, Math.floor(Number(count) || 32));
  const src = (levels && typeof levels.length === "number") ? levels : [];
  const out = [];
  for (let i = 0; i < n; i++) {
    const idx = Math.floor((i / n) * (src.length || 1));
    const v = src.length ? (Number(src[idx]) || 0) / 255 : 0;
    out.push(Math.max(0, Math.min(1, v)));
  }
  return out;
}
// Beat energy from AnalyserNode time-domain bytes (128 = silence).
export function toolsEnergyFromTimeData(data) {
  const src = (data && typeof data.length === "number") ? data : [];
  if (!src.length) return 0;
  let sum = 0;
  for (let i = 0; i < src.length; i++) { const v = (Number(src[i]) || 0) - 128; sum += v * v; }
  return Math.max(0, Math.min(1, Math.sqrt(sum / src.length) / 64));
}
// Pick the first recording format this browser says it can do.
// isSupported is MediaRecorder.isTypeSupported live, a mock in tests.
export function toolsPickMimeType(isSupported) {
  const cands = [
    { mime: 'video/mp4;codecs="avc1.42E01E,mp4a.40.2"', ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mime: "video/webm", ext: "webm" },
  ];
  for (const c of cands) { try { if (isSupported(c.mime)) return c; } catch (e) {} }
  return null;
}
export function toolsVideoFileName(title, ext, when) {
  const slug = toolsSlug(title || "my-video");
  const d = when instanceof Date ? when : new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + pad(d.getHours()) + pad(d.getMinutes());
  return "studio-videos/" + slug + "-" + stamp + "." + (ext || "mp4");
}
// Split a story into scenes: blank lines first; a long paragraph is
// split into sentence pairs; a single paragraph becomes its sentences.
// Capped at 12 scenes so a long story stays a short film.
function splitSentences(p) {
  const m = String(p).match(/[^.!?]+[.!?]+["'”)]?\s*/g);
  if (!m) return [String(p)];
  return m.map((s) => s.trim()).filter(Boolean);
}
export function toolsSplitStory(text) {
  const raw = String(text || "").replace(/\r\n?/g, "\n").trim();
  if (!raw) return [];
  const paras = raw.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  let chunks = [];
  for (const p of paras) {
    const sentences = splitSentences(p);
    if (sentences.length > 2) {
      for (let i = 0; i < sentences.length; i += 2) chunks.push(sentences.slice(i, i + 2).join(" "));
    } else chunks.push(p);
  }
  if (chunks.length === 1) {
    const sentences = splitSentences(chunks[0]);
    if (sentences.length > 1) chunks = sentences;
  }
  return chunks.slice(0, 12).map((text, i) => ({
    text,
    caption: text.length > 60 ? text.slice(0, 57).trim() + "…" : text,
    visual: "mood:midnight",
    voice: true,
    secs: 6,
    index: i,
  }));
}
// Video projects: stored in state.videos (music + stories). They only
// ever store file ids — the song and photos stay in Our Files, so a
// backup never carries the audio bytes. The UI says so plainly.
export function toolsNewMVProject() {
  return { id: "mv-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: "", style: "lyric", songFileId: null, songName: "", imageIds: [], bg: "", mood: "midnight", lyrics: "", lineSecsText: "", at: Date.now() };
}
export function toolsNewStoryProject() {
  return { id: "st-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: "", text: "", scenes: [], musicFileId: null, musicName: "", at: Date.now() };
}
export function toolsMigrateVideos(stateObj) {
  const s = stateObj || {};
  if (!s.videos || typeof s.videos !== "object") s.videos = { music: [], stories: [] };
  if (!Array.isArray(s.videos.music)) s.videos.music = [];
  if (!Array.isArray(s.videos.stories)) s.videos.stories = [];
  if (!Array.isArray(s.videos.animations)) s.videos.animations = []; // 2.4.66: Animation Studio projects
  if (!Array.isArray(s.videos.clips)) s.videos.clips = []; // 2.4.66: Video Maker clip projects
  return s.videos;
}

// ---- 2.4.66: Video Maker, Music Maker, Animation Studio ----
// Pure helpers — no DOM, no audio, no canvas — testable in node.
// Honest scope, same as 2.4.63: clips, loops and little films are made
// right here on the phone from your photos, words and the animation she
// draws. An AI video model or a full-song music service would need a
// key and paid credits — the panels hold a key field for one, but the
// app calls no such service yet, and the UI says so plainly. No song
// made here is ever claimed to be a real artist's work.
export const VIDEO_CLIP_STYLES = [
  { id: "drift", name: "Drifting photos", blurb: "Photos drifting slowly across the screen." },
  { id: "orbs", name: "Glowing orbs", blurb: "Photos with drifting glowing orbs over them." },
  { id: "words", name: "Words on screen", blurb: "Your words, big on screen, over the photos." },
];
export const VIDEO_CLIP_MOTIONS = ["drift", "zoom", "pan"];
// Clip plan: each photo gets an equal slot of the clip, with a motion
// assigned round-robin. Duration clamped 5–30s; empty without photos.
export function toolsClipPlan(imageCount, durationSec) {
  const n = Math.max(0, Math.floor(Number(imageCount) || 0));
  const total = Math.max(0, Math.min(Number(durationSec) || 0, 30));
  if (!n || total < 5) return [];
  const slot = total / n;
  return Array.from({ length: n }, (_, i) => ({ index: i, start: i * slot, end: Math.min((i + 1) * slot, total), motion: VIDEO_CLIP_MOTIONS[i % VIDEO_CLIP_MOTIONS.length] }));
}
export function toolsVideoKeyStatus(hasKey) {
  return hasKey
    ? "AI video key saved on this phone. The app doesn't call an AI video service yet — clips made here use your photos and the animation she draws."
    : "No AI video service set up — clips made here work without it, from your photos and the animation she draws. An AI video service would need a key and paid credits.";
}
export function toolsMusicKeyStatus(hasKey) {
  return hasKey
    ? "Music service key saved on this phone. The app doesn't call a music service yet — loops made here are built on the phone. A full-song service would need a key and usually paid credits."
    : "No music service set up — loops made here need no key, they are built on the phone. Full songs from a music service would need a key and usually paid credits.";
}
// Music Maker: five styles, each a fixed drum/bass/lead recipe so the
// same pick always makes the same loop. Patterns are pure data — the
// synth lives in the wiring below. midi note = semitones from middle C.
export const MUSIC_STYLES = [
  { id: "chill", name: "Chill", blurb: "Slow and soft — a gentle groove.", bpm: 80, root: 45, kick: [0, 8], snare: [4, 12], hatEvery: 2, bassSteps: [0, 2, 4, 6, 8, 10, 12, 14], leadEvery: 5, seed: 3 },
  { id: "trap", name: "Trap", blurb: "Heavy and bouncy — big drums.", bpm: 140, root: 41, kick: [0, 6, 10], snare: [8], hatEvery: 1, bassSteps: [0, 3, 6, 10, 12], leadEvery: 4, seed: 7 },
  { id: "pop", name: "Pop", blurb: "Bright and catchy.", bpm: 110, root: 48, kick: [0, 4, 8, 12], snare: [4, 12], hatEvery: 2, bassSteps: [0, 4, 8, 12], leadEvery: 3, seed: 5 },
  { id: "goth", name: "Dark goth", blurb: "Slow, low and moody.", bpm: 90, root: 44, kick: [0, 8], snare: [4, 12], hatEvery: 4, bassSteps: [0, 6, 8, 14], leadEvery: 6, seed: 11 },
  { id: "dance", name: "Dance", blurb: "Four on the floor — keeps moving.", bpm: 125, root: 43, kick: [0, 4, 8, 12], snare: [4, 12], hatEvery: 1, bassSteps: [0, 2, 4, 6, 8, 10, 12, 14], leadEvery: 4, seed: 9 },
];
export function toolsMidiFreq(midi) {
  return 440 * Math.pow(2, ((Number(midi) || 69) - 69) / 12);
}
// A loop is bars of 16 steps. Kick/snare/hats from the style recipe;
// bass walks the root with a [0,0,-4,-2] bar progression; the lead
// picks minor-pentatonic notes deterministically (no randomness, so a
// test can replay the same loop). Events: { at, dur, type, f0, f1, vol,
// kind, hp? } — type "noise" is snare/hat (band-passed), the rest are
// oscillator tones. Returns { style, bpm, bars, duration, events }.
export function toolsMusicPattern(styleId, bpm, bars) {
  const style = MUSIC_STYLES.find((s) => s.id === styleId) || MUSIC_STYLES[0];
  const beat = Math.max(60, Math.min(180, Number(bpm) || style.bpm));
  const nBars = Math.max(1, Math.min(8, Math.floor(Number(bars) || 4)));
  const step = 60 / beat / 4;
  const total = nBars * 16 * step;
  const penta = [0, 3, 5, 7, 10];
  const bassProg = [0, 0, -4, -2];
  const events = [];
  for (let b = 0; b < nBars; b++) {
    for (let s = 0; s < 16; s++) {
      const at = (b * 16 + s) * step;
      if (style.kick.includes(s)) events.push({ at, dur: 0.25, type: "tone", f0: 150, f1: 50, vol: 0.8, kind: "kick" });
      if (style.snare.includes(s)) events.push({ at, dur: 0.18, type: "noise", f0: 0, f1: null, vol: 0.5, kind: "snare", hp: 1800 });
      if (s % style.hatEvery === 0) events.push({ at, dur: 0.05, type: "noise", f0: 0, f1: null, vol: s % 4 === 2 ? 0.3 : 0.2, kind: "hat", hp: 7000 });
      if (style.bassSteps.includes(s)) {
        const root = style.root + bassProg[b % bassProg.length];
        events.push({ at, dur: 0.22, type: "tone", f0: toolsMidiFreq(root), f1: null, vol: 0.45, kind: "bass" });
      }
      if ((s + b * 3 + style.seed) % style.leadEvery === 0) {
        const deg = penta[(s * 7 + b * 5 + style.seed) % penta.length];
        events.push({ at, dur: 0.3, type: "tone", f0: toolsMidiFreq(style.root + 12 + deg), f1: null, vol: 0.3, kind: "lead" });
      }
    }
  }
  events.sort((a, b) => a.at - b.at);
  return { style: style.id, bpm: beat, bars: nBars, duration: total, events };
}
export function toolsMusicFileName(styleId, bpm, when) {
  const d = when instanceof Date ? when : new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + pad(d.getHours()) + pad(d.getMinutes());
  return "studio-sounds/" + toolsSlug(styleId || "loop") + "-loop-" + (Number(bpm) || 100) + "bpm-" + stamp + ".wav";
}
// Animation Studio: a project is scenes, each with a visual (photo /
// background / mood), a motion, seconds, and a caption. Timeline caps
// at 8 scenes, 2–12s each, so a project stays a short film.
export const ANIM_MOTIONS = [
  { id: "move", name: "Move across", blurb: "Slides gently from one side to the other." },
  { id: "bounce", name: "Bounce", blurb: "Hops up and down." },
  { id: "fade", name: "Fade in and out", blurb: "Fades in, then fades out at the end." },
  { id: "grow", name: "Grow bigger", blurb: "Slowly zooms in." },
];
export function toolsNewAnimProject() {
  return { id: "an-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: "", scenes: [], musicFileId: null, musicName: "", at: Date.now() };
}
export function toolsAnimTimeline(scenes) {
  const list = (Array.isArray(scenes) ? scenes : []).slice(0, 8);
  let t = 0;
  const slots = list.map((s, i) => {
    const secs = Math.max(2, Math.min(12, Number(s && s.secs) || 6));
    const start = t; t += secs;
    return { index: i, start, end: t, secs };
  });
  return { slots, total: t };
}
// Motion at time t (seconds) into a scene of dur seconds. All values
// are fractions of the frame (dx/dy) or multipliers (scale) — the
// canvas code multiplies them by the real pixels.
export function toolsAnimMotionAt(motion, t, dur) {
  const d = Math.max(0.1, Number(dur) || 1);
  const time = Math.max(0, Number(t) || 0);
  const p = Math.max(0, Math.min(1, time / d));
  const fadeIO = Math.max(0, Math.min(1, Math.min(time / 0.8, (d - time) / 0.8)));
  switch (motion) {
    case "bounce": return { dx: 0, dy: -Math.abs(Math.sin(p * Math.PI * 2)) * 0.06, scale: 1, alpha: 1 };
    case "fade": return { dx: 0, dy: 0, scale: 1, alpha: fadeIO };
    case "grow": return { dx: 0, dy: 0, scale: 1 + 0.3 * p, alpha: fadeIO };
    case "move": default: return { dx: (p - 0.5) * 0.16, dy: 0, scale: 1.05, alpha: fadeIO };
  }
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

// ================= 2.4.64 — Toolbox, Connections, Picture Maker, Sound Maker =================

// Toolbox: every tool and skill in one searchable list. The skills come
// from TOOLS_SKILLS; the extras are her main capabilities (app panels).
// An entry is { icon, name, blurb, kind: "tool" | "panel", target } — a
// tool opens its skill panel, a panel opens that part of the app.
export const TOOLBOX_EXTRAS = [
  { icon: "🏠", name: "Solo Studio", blurb: "Her app workshop — build apps and games, test them, send them to beta.", kind: "panel", target: "studioSection" },
  { icon: "💬", name: "Talk to Aimmianna", blurb: "Chat with her — she remembers, helps, and keeps your notes.", kind: "panel", target: "chatSection" },
  { icon: "🗂", name: "Our Files", blurb: "Photos, videos and files you both share — open, download, trim.", kind: "panel", target: "filesSection" },
  { icon: "📷", name: "AR with her", blurb: "See her in your camera view — full-screen, with the thumb bar.", kind: "panel", target: "arSection" },
  { icon: "👗", name: "Wardrobe", blurb: "Her outfits — pick a picture and she looks like it.", kind: "panel", target: "wardrobeSection" },
  { icon: "⏰", name: "Routines", blurb: "Her daily routines and reminders.", kind: "panel", target: "routinesSection" },
  { icon: "📝", name: "Chalkboard Notes", blurb: "Quick notes on her chalkboard.", kind: "panel", target: "notesSection" },
  { icon: "📅", name: "Calendar", blurb: "Days and notes, month by month.", kind: "panel", target: "calendarSection" },
  { icon: "🗺", name: "Maps", blurb: "Find places and get directions.", kind: "panel", target: "mapSection" },
  { icon: "✉", name: "Mailbox", blurb: "Your Gmail, inside the app.", kind: "panel", target: "mailboxSection" },
  { icon: "📚", name: "Books", blurb: "Books to read.", kind: "panel", target: "booksSection" },
  { icon: "🕹", name: "Retro Console", blurb: "Her little games.", kind: "panel", target: "gamesSection" },
  { icon: "🎵", name: "Stereo", blurb: "Music — play your tracks.", kind: "panel", target: "stereoSection" },
  { icon: "📺", name: "TV", blurb: "Her TV.", kind: "panel", target: "tvSection" },
  { icon: "⚡", name: "Shortcuts", blurb: "Shortcuts to your iPhone apps.", kind: "panel", target: "shortcutsSection" },
  { icon: "📦", name: "My Stuff", blurb: "Things you own — trackers and finds.", kind: "panel", target: "thingsSection" },
  { icon: "🔳", name: "Point, Speak, Scan", blurb: "Scan a QR code, or make one.", kind: "panel", target: "qrSection" },
  { icon: "💃", name: "Poses", blurb: "Her poses.", kind: "panel", target: "posesSection" },
  { icon: "🃏", name: "Card Games", blurb: "Card games to play together.", kind: "panel", target: "cardsSection" },
  { icon: "🛹", name: "Skate Park", blurb: "Her 3D skate park.", kind: "panel", target: "parkSection" },
  { icon: "💭", name: "Ask Muse", blurb: "Ask Muse a question from inside her app.", kind: "panel", target: "askMuseSection" },
  { icon: "📋", name: "Today — Your Plan", blurb: "Today's plan, built for you.", kind: "panel", target: "planSection" },
  { icon: "💖", name: "Her Skills & Bond", blurb: "What she can do, and how close you two are.", kind: "panel", target: "skillsSection" },
  { icon: "⚙", name: "Settings", blurb: "Her settings and your PIN.", kind: "panel", target: "settingsSection" },
];
export function toolsToolboxEntries() {
  const skills = TOOLS_SKILLS.map((s) => ({ icon: s.icon, name: s.name, blurb: s.blurb, kind: "tool", target: s.id }));
  const extras = TOOLBOX_EXTRAS.map((e) => ({ icon: e.icon, name: e.name, blurb: e.blurb, kind: e.kind, target: e.target }));
  return skills.concat(extras);
}
export function toolsToolboxFilter(query) {
  const q = String(query || "").trim().toLowerCase();
  const all = toolsToolboxEntries();
  if (!q) return all;
  return all.filter((e) => (e.name + " " + e.blurb).toLowerCase().indexOf(q) !== -1);
}
export function toolsRenderToolboxHTML(entries) {
  if (!entries || !entries.length) return "<p class=\"status-line\">Nothing matches that — try a different word.</p>";
  return entries.map((e) =>
    "<div class=\"tool-card\"><h3>" + e.icon + " " + escapeHtml(e.name) + "</h3><p>" + escapeHtml(e.blurb) + "</p>" +
    "<button type=\"button\" class=\"wide-btn\" data-toolbox-open=\"" + escapeHtml(e.target) + "\" data-toolbox-kind=\"" + e.kind + "\">Open " + escapeHtml(e.name) + "</button></div>"
  ).join("");
}

// Connections: statuses arrive as plain booleans only — no key or token
// value ever passes through here, so nothing secret can leak into the page.
export function toolsConnectionRows(st) {
  const s = st || {};
  return [
    { name: "Gemini — her brain", ok: !!s.gemini, detail: s.gemini ? "Key saved on this phone — she can think, write code, and make pictures." : "No key saved — add it in Settings so she can think and make pictures." },
    fedoraConnectionRow(s.fedora || {}),
    { name: "GitHub — pushing projects", ok: !!s.github, detail: s.github ? "Token saved on this phone — the Git tool can push projects." : "No token saved — paste one in the Git tool to push projects." },
    { name: "itch.io — selling games later", ok: !!s.itchio, detail: s.itchio ? "Key saved — ready for later publish. Publishing is not built yet; Market Kit drafts the listing meanwhile." : "No key yet — publishing comes later. Market Kit drafts the listing meanwhile." },
    { name: "Gmail — her mailbox", ok: !!s.gmail, detail: s.gmail ? "Connected — mail works inside the app." : "Not connected — sign in from Mailbox." },
    { name: "Perplexity — backup search", ok: !!s.perplexityKey, detail: s.perplexityKey ? "Key saved. Backup is " + (s.perplexityOn ? "on" : "off") + " — it only runs if her usual search fails." : "No key saved — backup stays off by default." },
    { name: "Web search", ok: !!s.gemini, detail: s.gemini ? "Ready — web questions work." : "Needs her Gemini key first." },
    { name: "Weather", ok: true, detail: "Ready — no key needed (Open-Meteo)." },
    { name: "Maps", ok: true, detail: "Ready — no key needed (OpenStreetMap)." },
    { name: "Shadow (Muse) — Talk to Shadow", ok: true, detail: "Mailbox ready — messages travel through Tony (no live link yet). She writes, Tony sends, replies come back into the thread." },
  ];
}

// Picture Maker: build the prompt from words + style, and pull the picture
// bytes out of a Gemini image reply. The picture is made-up art from
// words — never claimed to be a photo of a real person.
export const PICTURE_STYLES = [
  { id: "game", label: "Game art", lead: "Colourful game art, bold shapes, clean edges" },
  { id: "cover", label: "Store cover", lead: "Eye-catching store cover art, big clear subject, dark goth style" },
  { id: "character", label: "Character", lead: "Original character art, full figure, detailed outfit" },
  { id: "scene", label: "Scene", lead: "Atmospheric scene art, moody light, lots of detail" },
  { id: "icon", label: "Icon", lead: "Simple bold app icon, one clear symbol, flat colours" },
];
export function toolsPicturePrompt(words, styleId) {
  const w = String(words || "").trim().slice(0, 500);
  const st = PICTURE_STYLES.find((x) => x.id === styleId) || PICTURE_STYLES[0];
  return st.lead + ": " + w;
}
export function toolsExtractImageData(json) {
  try {
    const cands = (json && json.candidates) || [];
    const parts = (cands[0] && cands[0].content && cands[0].content.parts) || [];
    for (const p of parts) {
      if (p && p.inlineData && p.inlineData.data) {
        return { mime: p.inlineData.mimeType || "image/png", data: p.inlineData.data };
      }
    }
  } catch (e) {}
  return null;
}
export function toolsPictureFileName(words, ext, when) {
  const slug = toolsSlug(words || "picture");
  const d = when instanceof Date ? when : new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + pad(d.getHours()) + pad(d.getMinutes());
  return "studio-pictures/" + slug + "-" + stamp + "." + (ext || "png");
}

// Sound Maker: little synth sound effects. Each sound is a list of plain
// events { at, dur, type, f0, f1, vol } — no DOM, no audio, so the list
// can be tested in node. The browser turns events into real sound.
export const SOUND_DEFS = [
  { id: "coin", icon: "🪙", name: "Coin", blurb: "Two bright blips — picking something up.", events: [{ at: 0, dur: 0.09, type: "sine", f0: 988, vol: 0.5 }, { at: 0.09, dur: 0.25, type: "sine", f0: 1319, vol: 0.5 }] },
  { id: "jump", icon: "⬆", name: "Jump", blurb: "A quick springy hop upwards.", events: [{ at: 0, dur: 0.25, type: "square", f0: 300, f1: 900, vol: 0.3 }] },
  { id: "pop", icon: "💥", name: "Pop", blurb: "A short bubbly pop.", events: [{ at: 0, dur: 0.12, type: "sine", f0: 600, f1: 150, vol: 0.5 }] },
  { id: "chime", icon: "🔔", name: "Chime", blurb: "Three soft bells, one after the other.", events: [{ at: 0, dur: 0.4, type: "sine", f0: 523, vol: 0.4 }, { at: 0.12, dur: 0.4, type: "sine", f0: 659, vol: 0.4 }, { at: 0.24, dur: 0.5, type: "sine", f0: 784, vol: 0.4 }] },
  { id: "drum", icon: "🥁", name: "Drum thump", blurb: "A deep low thump.", events: [{ at: 0, dur: 0.3, type: "sine", f0: 150, f1: 55, vol: 0.7 }] },
  { id: "sparkle", icon: "✨", name: "Sparkle", blurb: "Four twinkling high notes.", events: [{ at: 0, dur: 0.15, type: "sine", f0: 1568, vol: 0.35 }, { at: 0.07, dur: 0.15, type: "sine", f0: 2093, vol: 0.35 }, { at: 0.14, dur: 0.15, type: "sine", f0: 1760, vol: 0.35 }, { at: 0.21, dur: 0.3, type: "sine", f0: 2637, vol: 0.35 }] },
  { id: "laser", icon: "🔫", name: "Laser", blurb: "A zappy zap downwards.", events: [{ at: 0, dur: 0.3, type: "sawtooth", f0: 1200, f1: 200, vol: 0.25 }] },
  { id: "powerup", icon: "⚡", name: "Power-up", blurb: "Four notes climbing up — you got stronger.", events: [{ at: 0, dur: 0.12, type: "square", f0: 523, vol: 0.3 }, { at: 0.1, dur: 0.12, type: "square", f0: 659, vol: 0.3 }, { at: 0.2, dur: 0.12, type: "square", f0: 784, vol: 0.3 }, { at: 0.3, dur: 0.35, type: "square", f0: 1047, vol: 0.3 }] },
];
export function toolsSoundEvents(id) {
  const def = SOUND_DEFS.find((x) => x.id === id);
  return def ? def.events.map((e) => ({ at: e.at, dur: e.dur, type: e.type, f0: e.f0, f1: e.f1 || null, vol: e.vol })) : null;
}
export function toolsSoundDuration(id) {
  const evs = toolsSoundEvents(id);
  if (!evs) return 0;
  return evs.reduce((m, e) => Math.max(m, (e.at || 0) + (e.dur || 0)), 0);
}
export function toolsSoundFileName(id, when) {
  const d = when instanceof Date ? when : new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + pad(d.getHours()) + pad(d.getMinutes());
  return "studio-sounds/" + toolsSlug(id || "sound") + "-" + stamp + ".wav";
}
// 16-bit PCM mono WAV from raw samples. Pure — no audio APIs.
export function toolsEncodeWav(samples, sampleRate) {
  const sr = sampleRate || 44100;
  const n = samples.length;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const wstr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wstr(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); wstr(8, "WAVE"); wstr(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  wstr(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buf);
}

// ---- wiring: called once from app.js with the section element ----
export function makeTools(root, deps) {
  const d = deps || {};
  const $ = (id) => (root ? root.querySelector("#" + id) : null);
  const BRIDGE_TOKEN_KEY = "aimmianna_bridge_token";
  const GIT_TOKEN_KEY = "aimmianna_git_token";
  const ITCHIO_KEY = "aimmianna_itchio_key"; // 2.4.64: itch.io API key, on-device only — publish comes later
  const VIDEO_MODEL_KEY = "aimmianna_videomodel_key"; // 2.4.66: AI video service key, on-device only — no AI video call exists yet
  const MUSIC_KEY = "aimmianna_music_key"; // 2.4.66: full music service key, on-device only — no music service call exists yet
  const LAST_CHECK_KEY = "aimmianna_tools_lastcheck";
  let lastListing = null;
  let lastPicture = null; // 2.4.64: { mime, data, words } — the last generated picture, until saved
  let soundCtx = null; // 2.4.64: live AudioContext for Sound Maker previews

  // ---- Video Studio (2.4.63): music videos + animated short stories ----
  // One <audio> element is reused for the song and the story music bed
  // (a MediaElementSource stays attached to the element across songs).
  // The canvas is 720x1280 (phone portrait). Recording is the same
  // canvas + audio stream through MediaRecorder; when the browser can't
  // record, nothing is saved and she says so plainly.
  let mvProject = null;
  let stProject = null;
  let mvAudio = null;
  let mvCtx = null, mvAnalyser = null, mvDest = null;
  let mvLoadedImgs = [];      // loaded photos for the current MV, in order
  let stLoadedImgs = new Map(); // fileId -> loaded photo, for story scenes
  let stPhotos = [];          // image rows in Our Files, for scene pickers
  let mvPlaying = false, mvRaf = 0, mvRecorder = null, mvChunks = [];
  let mvMode = null;          // "preview" | "export"
  let mvDuration = 0;
  let stPlaying = false, stRaf = 0, stRecorder = null, stChunks = [];
  let stMode = null, stStartAt = 0, stTotal = 0, stLastScene = -1;

  // ---- 2.4.66: Video Maker, Music Maker, Animation Studio ----
  let vm2Project = null;              // the clip being made
  let vm2Playing = false, vm2Raf = 0, vm2Recorder = null, vm2Chunks = [];
  let vm2Duration = 10, vm2StartAt = 0;
  let vm2LoadedImgs = [];            // loaded photos for the current clip, in order
  let mmCtx = null, mmGain = null, mmPlaying = false; // Music Maker live preview
  let anProject = null;              // the animation project being made
  let anPlaying = false, anRaf = 0, anRecorder = null, anChunks = [];
  let anLoadedImgs = new Map();      // fileId -> loaded photo, for animation scenes
  let anPhotos = [];                 // image rows in Our Files, for scene pickers
  let anTotal = 0, anStartAt = 0, anMode = null;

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
    if (skill.action === "devices") renderDevices();
    if (skill.action === "selfedit") renderSelfedit();
    if (skill.action === "shadow") renderShadow();
    if (skill.action === "git") { loadGitToken(); refreshGitProjects(); }
    if (skill.action === "income") renderIncome();
    if (skill.action === "musicvideo") mvOpen();
    if (skill.action === "story") stOpen();
    if (skill.action === "videomaker") vm2Open();
    if (skill.action === "musicmaker") mmOpen();
    if (skill.action === "animstudio") anOpen();
    if (skill.action === "toolbox") renderToolbox("");
    if (skill.action === "connections") renderConnections();
    if (skill.action === "picture") renderPicture();
    if (skill.action === "sound") renderSound();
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
    const cov = $("maintCoverage");
    if (cov) cov.innerHTML = "<div class=\"tool-check pass\"><b>What the one backup file holds</b><span>" + BACKUP_COVERAGE.map(escapeHtml).join("<br>") + "</span></div>";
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
      const name = "aimmianna-full-backup-" + d.todayKey() + ".json";
      // 2.4.92: prefer the complete full backup (Our Files contents,
      // wall album photos, skate, self-edits, Shadow thread) when the
      // app provides it; the older backupJSON stays as fallback.
      let payload = null;
      if (d.fullBackupFile) payload = await d.fullBackupFile();
      if (!payload) payload = d.backupJSON();
      d.downloadJson(name, payload);
      if (statusEl) statusEl.textContent = "Backed up — saved as " + name + ". On iPhone, pick Save to Files in the share sheet. Her PIN, keys and tokens are not in it.";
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

  // ---- Linux Bridge + Fedora KDE Plasma permanent home (2.4.92) ----
  // Honest connection state: connected ONLY after the bridge answers
  // /health AND the authed /ping accepts the token. Starts
  // not-connected on every open; nothing here fakes it.
  let bridgeState = { connected: false, answered: false, tokenOk: false, checked: false, mode: "local" };
  function bridgeSettingsFromForm() {
    const saved = fedoraLoadSettings(localStorage);
    const tokenEl = $("bridgeToken"), hostEl = $("bridgeHost"), modeEl = $("bridgeMode");
    return {
      token: (tokenEl && tokenEl.value ? tokenEl.value : saved.token || "").trim(),
      host: (hostEl && hostEl.value ? hostEl.value : saved.host || "").trim(),
      mode: (modeEl && modeEl.value ? modeEl.value : saved.mode) === "lan" ? "lan" : "local",
    };
  }
  function timedFetch(url, opts) {
    const c = new AbortController();
    const to = setTimeout(() => c.abort(), 5000);
    return fetch(url, Object.assign({}, opts || {}, { signal: c.signal })).finally(() => clearTimeout(to));
  }
  function renderBridge() {
    const saved = fedoraLoadSettings(localStorage);
    const input = $("bridgeToken");
    if (input) input.value = saved.token || "";
    const hostEl = $("bridgeHost"); if (hostEl) hostEl.value = saved.host || "";
    const modeEl = $("bridgeMode"); if (modeEl) modeEl.value = saved.mode;
    const setup = $("bridgeFedoraSetup");
    if (setup && !setup.dataset.done) { setup.innerHTML = fedoraRenderSetupHTML(); setup.dataset.done = "1"; wireFedoraCopyButtons(); }
    const statusEl = $("bridgeStatus");
    if (statusEl && !statusEl.dataset.touched) statusEl.textContent = fedoraStatusText(bridgeState);
    const devHome = $("bridgeDevHome");
    if (devHome) devHome.textContent = bridgeState.connected
      ? "Her dev home is awake: Solo Studio builds can save and run on the Fedora laptop while it stays connected."
      : "Her dev home sleeps until the bridge answers — Studio builds still save in Our Files on this phone meanwhile.";
  }
  function wireFedoraCopyButtons() {
    const copy = async (text, okMsg) => {
      const st = $("fedoraSetupStatus");
      try { await navigator.clipboard.writeText(text); if (st) st.textContent = okMsg; }
      catch (e) { if (st) st.textContent = "Copy did not work here — long-press the text above to copy it by hand."; }
    };
    const u = $("fedoraCopyUnitBtn"); if (u) u.addEventListener("click", () => copy(FEDORA_SYSTEMD_UNIT, "Service file copied — paste it into ~/.config/systemd/user/aimmianna-bridge.service on the laptop."));
    const c = $("fedoraCopyCmdsBtn"); if (c) c.addEventListener("click", () => copy(FEDORA_SYSTEMD_COMMANDS.join("\n"), "Commands copied — paste them into Konsole on the laptop, one line at a time."));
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
      if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Downloaded — copy it to the Fedora laptop as ~/aimmianna-linux-bridge.py and follow the steps below."; }
    } catch (e) { if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Couldn't download it right now — check you're online and try again."; } }
  }
  function saveBridgeToken() {
    const statusEl = $("bridgeStatus");
    const s = bridgeSettingsFromForm();
    try { if (s.token) localStorage.setItem(BRIDGE_TOKEN_KEY, s.token); else localStorage.removeItem(BRIDGE_TOKEN_KEY); } catch (e) {}
    fedoraSaveSettings(localStorage, s);
    if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = s.token ? "Token and laptop address saved on this phone. Tap “Check if it's running” to see if the bridge answers." : "Token cleared."; }
  }
  async function checkBridge() {
    const statusEl = $("bridgeStatus");
    const s = bridgeSettingsFromForm();
    if (!s.token) { if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Paste the token the bridge printed first, then check again."; } return bridgeState; }
    if (s.mode === "lan" && !s.host) { if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Type the laptop's home address first (the bridge prints it, like 192.168.1.50), then check again."; } return bridgeState; }
    if (statusEl) { statusEl.dataset.touched = "1"; statusEl.textContent = "Checking…"; }
    bridgeState = await fedoraProbeBridge(timedFetch, s);
    if (statusEl) {
      statusEl.textContent = fedoraStatusText(bridgeState) +
        (!bridgeState.connected && !bridgeState.answered ? " (If it keeps failing, this browser may be blocking local checks, or Fedora's firewall needs the port opened — see the steps.)" : "");
    }
    renderBridge();
    renderDevices();
    return bridgeState;
  }
  /* Save Studio build files onto the Fedora laptop (her dev home).
     Honest result: ok only when the bridge confirmed every write. */
  async function saveToFedora(files, folder) {
    const s = bridgeSettingsFromForm();
    if (!bridgeState.connected) {
      const probe = await fedoraProbeBridge(timedFetch, s);
      bridgeState = probe;
      if (!probe.connected) return { ok: false, saved: 0, total: (files || []).length, error: "not-connected", detail: fedoraStatusText(probe) };
    }
    return fedoraSaveFiles(timedFetch, s, files, folder);
  }

  // ---- Her Devices (2.4.92) ----
  function renderDevices() {
    const list = $("devicesList");
    if (list) list.innerHTML = fedoraRenderDevicesHTML(bridgeState);
    const setup = $("devicesFedoraSetup");
    if (setup && !setup.dataset.done) { setup.innerHTML = fedoraRenderSetupHTML(); setup.dataset.done = "1"; wireFedoraCopyButtons(); }
    const st = $("devicesStatus");
    if (st) st.textContent = fedoraStatusText(bridgeState);
  }

  // ---- Her Own Code: the approval gate UI (2.4.92) ----
  const OVERRIDE_CACHE = "aimmianna-selfedit-overrides-v1";
  function seLoad() { return loadSelfEditStore(localStorage); }
  async function syncOverridesToCache(store) {
    try {
      if (!("caches" in window)) return false;
      const cache = await caches.open(OVERRIDE_CACHE);
      const keys = await cache.keys();
      for (const k of keys) await cache.delete(k);
      for (const name of Object.keys(store.overrides || {})) {
        await cache.put("/selfedit-overrides/" + name, new Response(String(store.overrides[name]), { headers: { "Content-Type": "text/javascript; charset=utf-8" } }));
      }
      return true;
    } catch (e) { return false; }
  }
  async function seSave(store) {
    const ok = saveSelfEditStore(localStorage, store);
    await syncOverridesToCache(store);
    return ok;
  }
  function seStatus(msg) { const el = $("selfeditStatus"); if (el) el.textContent = msg; }
  function pinGate(go) {
    if (d.requestPinStepUp) { d.requestPinStepUp("toolsSection", go); return; }
    seStatus("PIN approval needs the app's PIN step-up — open Her Own Code from Tools & Skills after the 2.4.92 integration, or use Muse's approval file instead. Nothing was applied.");
  }
  function renderSelfedit() {
    const store = seLoad();
    const honest = $("selfeditHonest");
    if (honest) honest.textContent = SELFEDIT_HONEST_TEXT;
    const health = bootHealth(localStorage, store);
    const banner = $("selfeditBootBanner");
    if (banner) { banner.hidden = !health.offerRollback; banner.textContent = health.text || ""; }
    const list = $("selfeditProposals");
    if (list) {
      const props = store.proposals || [];
      list.innerHTML = props.length ? props.map((p) => {
        const diffText = (p.diff || []).map((x) => x.text).join("\n\n");
        const refused = p.classification === "forbidden";
        const actions = refused
          ? "<p class=\"status-line\">" + escapeHtml(p.refusal || "Refused by the gate.") + "</p>"
          : p.status === "applied"
            ? "<p class=\"status-line\">Applied — approved by " + escapeHtml(p.appliedBy || "") + ". Snapshot " + escapeHtml(p.snapshotId || "") + " saved first. Reload her to run the new code.</p>"
            : "<div class=\"btn-row\">" +
              "<button type=\"button\" class=\"wide-btn accent\" data-se-approve=\"" + escapeHtml(p.id) + "\">Approve with my PIN</button>" +
              "<button type=\"button\" class=\"wide-btn\" data-se-export=\"" + escapeHtml(p.id) + "\">Download proposal for Muse</button>" +
              "<button type=\"button\" class=\"wide-btn\" data-se-shadow=\"" + escapeHtml(p.id) + "\">Ask Shadow to approve</button></div>";
        return "<div class=\"tool-card\"><h3>" + escapeHtml(p.title) + "</h3>" +
          "<p>" + escapeHtml(p.summary || "") + "</p>" +
          "<p class=\"status-line\">" + escapeHtml(proposalPlainSummary(p)).replace(/\n/g, "<br>") + "</p>" +
          "<details><summary>Readable diff</summary><pre class=\"tool-results\">" + escapeHtml(diffText) + "</pre></details>" +
          actions + "</div>";
      }).join("") : "<p class=\"status-line\">No proposals yet. She can draft one in Solo Studio, or create one below. Other projects never need a proposal — only her own code does.</p>";
    }
    const snaps = $("selfeditSnapshots");
    if (snaps) {
      const rows = (store.snapshots || []).slice().reverse();
      snaps.innerHTML = rows.length ? rows.map((s) =>
        "<div class=\"tool-check pass\"><b>" + escapeHtml(s.label) + "</b><span>" + escapeHtml(new Date(s.at).toLocaleString()) + " · " + Object.keys(s.overrides || {}).length + " code override(s)</span>" +
        "<button type=\"button\" class=\"wide-btn\" data-se-rollback=\"" + escapeHtml(s.id) + "\">Roll back to this</button></div>").join("")
        : "<p class=\"status-line\">No snapshots yet — the first approved change saves one automatically.</p>";
    }
    const active = $("selfeditActive");
    if (active) {
      const names = Object.keys(store.overrides || {});
      active.textContent = names.length
        ? "Active self-edits on this device: " + names.join(", ") + ". The deployed files stay underneath as the fallback."
        : "No active self-edits — she is running her deployed files.";
    }
    const sel = $("shadowProposalPick");
    if (sel) {
      const pend = pendingProposals(store);
      sel.innerHTML = "<option value=\"\">No proposal attached</option>" + pend.map((p) => "<option value=\"" + escapeHtml(p.id) + "\">" + escapeHtml(p.title) + "</option>").join("");
    }
  }
  async function seApplyWithApproval(proposal, approval) {
    const store = seLoad();
    const fresh = (store.proposals || []).find((x) => x.id === proposal.id) || proposal;
    const res = applyApprovedProposal(store, fresh, approval);
    if (!res.ok) { seStatus(res.error); renderSelfedit(); return res; }
    await seSave(store);
    seStatus("Applied — approved by " + res.by + ". A snapshot was saved first. " + (res.needsReload ? "Reload her to run the new code." : "The new wording is live for her next reply."));
    renderSelfedit();
    return res;
  }
  async function seCreateProposal() {
    const title = ($("seTitle") && $("seTitle").value || "").trim();
    const summary = ($("seSummary") && $("seSummary").value || "").trim();
    const path = ($("sePath") && $("sePath").value || "").trim();
    const kind = ($("seKind") && $("seKind").value) === "prompt" ? "prompt" : "code";
    const content = ($("seContent") && $("seContent").value) || "";
    if (!path || !content.trim()) { seStatus("Pick the file and paste the full new contents first — a proposal carries the whole file, never a fragment."); return; }
    let oldContent = "";
    if (kind === "code") {
      try { const r = await fetch("./" + path.split("/").pop(), { cache: "no-store" }); if (r.ok) oldContent = await r.text(); } catch (e) { /* diff still works from empty */ }
    }
    const store = seLoad();
    const currentOverride = (store.overrides || {})[path.split("/").pop()];
    if (typeof currentOverride === "string") oldContent = currentOverride;
    const p = createProposal({ title: title || ("Change " + path), summary, files: [{ path, kind, oldContent, newContent: content }] });
    addProposal(store, p);
    await seSave(store);
    seStatus(p.classification === "forbidden" ? p.refusal : "Proposal ready — nothing has changed yet. Approve it with your PIN, or ask Shadow (Muse) to approve it.");
    renderSelfedit();
  }
  async function seImportApproval() {
    const textEl = $("seApprovalText");
    const raw = (textEl && textEl.value || "").trim();
    if (!raw) { seStatus("Paste Muse's approval file (or Shadow's reply carrying one) first."); return; }
    let approval = null;
    try { approval = JSON.parse(raw); } catch (e) { /* may be a Shadow reply */ }
    if (!approval || approval.kind !== "aimmianna-claude-approval") {
      const parsed = parseShadowReply(raw);
      if (parsed.ok && parsed.approval) approval = parsed.approval;
    }
    if (!approval) { seStatus("That does not carry a Muse approval — nothing was applied. Ask Muse for the approval block, or approve with your PIN."); return; }
    const store = seLoad();
    const p = (store.proposals || []).find((x) => x.id === approval.proposalId);
    if (!p) { seStatus("That approval names a proposal this phone does not have — nothing was applied."); return; }
    await seApplyWithApproval(p, approval);
  }

  // ---- Talk to Shadow mailbox (2.4.92) ----
  let lastShadowFile = null; // { fileName, fileContent }
  function shadowStatus(msg) { const el = $("shadowStatus"); if (el) el.textContent = msg; }
  function renderShadow() {
    const honest = $("shadowHonest");
    if (honest) honest.textContent = SHADOW_HONEST_TEXT;
    renderSelfedit(); // keeps the proposal picker fresh
    const thread = loadShadowThread(localStorage);
    const log = $("shadowThread");
    if (log) log.innerHTML = renderShadowThreadHTML(thread);
  }
  async function shadowSaveMessage(subject, body, proposalId) {
    const store = seLoad();
    let proposalPackage = null;
    if (proposalId) {
      const p = (store.proposals || []).find((x) => x.id === proposalId);
      if (p) proposalPackage = buildProposalPackage(p);
    }
    const packaged = packageShadowMessage({ subject, body, proposalPackage });
    const thread = appendToThread(loadShadowThread(localStorage), packaged.entry);
    saveShadowThread(localStorage, thread);
    lastShadowFile = { fileName: packaged.fileName, fileContent: packaged.fileContent };
    let savedNote = "";
    try {
      const blob = new Blob([packaged.fileContent], { type: "text/plain" });
      await d.filesIdbPut({ id: d.uid(), name: packaged.fileName, type: "text/plain", size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
      try { d.renderFiles(); } catch (e) {}
      savedNote = " Saved to Our Files as " + packaged.fileName + ".";
    } catch (e) { savedNote = " (Our Files save failed — use Copy below so the message is not lost.)"; }
    renderShadow();
    shadowStatus("Ready to send — Tony sends this to Shadow in chat, then marks it sent below." + savedNote);
    return packaged;
  }
  async function shadowCompose() {
    const subject = ($("shadowSubject") && $("shadowSubject").value || "").trim();
    const body = ($("shadowBody") && $("shadowBody").value || "").trim();
    const proposalId = ($("shadowProposalPick") && $("shadowProposalPick").value) || "";
    if (!body && !proposalId) { shadowStatus("Write the message first — in her words or yours."); return; }
    await shadowSaveMessage(subject || "Message from Aimmianna", body || "Shadow, please look at this proposal and approve it if it is right.", proposalId);
  }
  async function shadowCopyLast() {
    if (!lastShadowFile) { shadowStatus("Save a message first, then copy it."); return; }
    try { await navigator.clipboard.writeText(lastShadowFile.fileContent); shadowStatus("Copied — paste it to Shadow in chat, then mark it sent in the thread."); }
    catch (e) { shadowStatus("Copy did not work here — open the message file in Our Files and copy it by hand."); }
  }
  async function shadowShareLast() {
    if (!lastShadowFile) { shadowStatus("Save a message first, then share it."); return; }
    try {
      if (navigator.share) { await navigator.share({ title: "Aimmianna to Shadow", text: lastShadowFile.fileContent }); shadowStatus("Shared — mark it sent in the thread once Shadow has it."); }
      else await shadowCopyLast();
    } catch (e) { /* Tony cancelled the share sheet — the message stays ready */ }
  }
  async function shadowImportReply() {
    const textEl = $("shadowReplyText");
    const raw = (textEl && textEl.value || "").trim();
    if (!raw) { shadowStatus("Paste Shadow's reply first (or pick the reply file)."); return; }
    const parsed = parseShadowReply(raw);
    if (!parsed.ok) { shadowStatus(parsed.error); return; }
    const thread = appendToThread(loadShadowThread(localStorage), parsed.entry);
    saveShadowThread(localStorage, thread);
    let note = "Shadow's reply is in the thread — she has read it.";
    if (parsed.proposalPackage && parsed.proposalPackage.proposalId) {
      const store = seLoad();
      const known = (store.proposals || []).some((x) => x.id === parsed.proposalPackage.proposalId);
      if (!known && Array.isArray(parsed.proposalPackage.files)) {
        const p = createProposal({
          id: parsed.proposalPackage.proposalId,
          title: parsed.proposalPackage.title,
          summary: parsed.proposalPackage.summary,
          files: parsed.proposalPackage.files.map((f) => ({ path: f.path, kind: f.kind, newContent: f.newContent })),
        });
        if (p.hash === parsed.proposalPackage.proposalHash) { addProposal(store, p); await seSave(store); note += " The proposal it carries is now pending here too."; }
      }
    }
    if (parsed.approval) {
      const store = seLoad();
      const p = (store.proposals || []).find((x) => x.id === parsed.approval.proposalId);
      if (!p) note += " It carries an approval, but that proposal is not on this phone — nothing was applied.";
      else {
        const res = await seApplyWithApproval(p, parsed.approval);
        note += res.ok
          ? " Muse's approval matched the proposal hash, so the change is applied (snapshot saved first)."
          : " Muse's approval did not apply: " + res.error;
      }
    }
    renderShadow();
    shadowStatus(note);
    if (textEl) textEl.value = "";
  }
  /* Her brain's draftShadowMessage tool lands here (app.js wiring in
     PATCH_NOTES): she writes, the message saves ready-to-send, Tony
     carries it. Returns plain facts — never a fake "sent". */
  async function shadowDraft(input) {
    const inp = input || {};
    const packaged = await shadowSaveMessage(
      String(inp.subject || "Message from Aimmianna"),
      String(inp.body || ""),
      String(inp.proposalId || ""));
    return { ok: true, messageId: packaged.entry.id, fileName: packaged.fileName, status: "ready", note: "Ready for Tony to send to Shadow. Not sent yet — Tony carries it." };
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

  // ---- Video Studio (2.4.63): music videos + animated short stories ----
  function videosState() {
    try {
      const s = d.state ? d.state() : null;
      if (!s) return { music: [], stories: [] };
      return toolsMigrateVideos(s);
    } catch (e) { return { music: [], stories: [] }; }
  }
  function saveVideos() { try { if (d.save) d.save(); } catch (e) {} }
  function videoStatus(which, text) {
    const el = $(which === "story" ? "stStatus" : "mvStatus");
    if (el) el.textContent = text;
  }
  function videoProgress(which, text) {
    const el = $(which === "story" ? "stProgress" : "mvProgress");
    if (el) el.textContent = text;
  }
  function videoNoRecord(which) {
    videoStatus(which, "This browser can't record video here — nothing was saved. Your phone's own screen recording still works: play the preview and record it from Control Center.");
  }

  // -- shared audio + canvas --
  function ensureMvAudio() {
    if (!mvAudio) { mvAudio = new Audio(); mvAudio.preload = "auto"; mvAudio.playsInline = true; }
    return mvAudio;
  }
  function ensureMvGraph() {
    if (mvCtx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !mvAudio) return false;
    try {
      mvCtx = new AC();
      mvAnalyser = mvCtx.createAnalyser(); mvAnalyser.fftSize = 256;
      const src = mvCtx.createMediaElementSource(mvAudio);
      mvDest = mvCtx.createMediaStreamDestination();
      src.connect(mvAnalyser); mvAnalyser.connect(mvCtx.destination); mvAnalyser.connect(mvDest);
      return true;
    } catch (e) { return false; }
  }
  async function mvLoadAudio(fileId) {
    const blob = await d.filesBlobFor(fileId);
    if (!blob) throw new Error("no blob");
    const url = URL.createObjectURL(blob);
    const a = ensureMvAudio();
    a.src = url;
    await new Promise((res, rej) => { a.onloadedmetadata = () => res(); a.onerror = () => rej(new Error("audio")); });
    return a.duration || 0;
  }
  async function loadImageEl(fileId) {
    const blob = await d.filesBlobFor(fileId);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    const img = new Image();
    await new Promise((res) => { img.onload = () => res(true); img.onerror = () => res(false); img.src = url; });
    if (!img.naturalWidth) return null;
    return img;
  }
  function drawMood(ctx, W, H, moodKey, bgKey) {
    const m = (bgKey && VIDEO_BG_MOODS[bgKey]) || toolsMoodColors(moodKey);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, m.top); g.addColorStop(0.55, m.mid); g.addColorStop(1, m.bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function drawKenBurns(ctx, img, W, H, t, slot, seed) {
    const p = slot > 0 ? Math.min(1, Math.max(0, t / slot)) : 0;
    const zoom = 1.0 + 0.12 * p;
    const dx = (seed % 2 === 0 ? 1 : -1) * 0.02 * W * p;
    const dy = (seed % 3 === 0 ? 1 : -1) * 0.015 * H * p;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const scale = Math.max(W / iw, H / ih) * zoom;
    const dw = iw * scale, dh = ih * scale;
    ctx.drawImage(img, (W - dw) / 2 + dx, (H - dh) / 2 + dy, dw, dh);
  }
  function wrapTextLines(ctx, text, maxW) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = []; let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [String(text)];
  }
  function drawLyricLine(ctx, W, H, text, alpha, scale, dy) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.lineWidth = 8; ctx.lineJoin = "round";
    const fs = Math.round(46 * (scale || 1));
    ctx.font = "bold " + fs + "px sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const lines = wrapTextLines(ctx, text, W * 0.86);
    const lh = Math.round(58 * (scale || 1));
    const y0 = H * 0.55 + (dy || 0) - ((lines.length - 1) * lh) / 2;
    lines.forEach((ln, i) => {
      ctx.strokeText(ln, W / 2, y0 + i * lh);
      ctx.fillText(ln, W / 2, y0 + i * lh);
    });
    ctx.restore();
  }
  function drawOrbs(ctx, W, H, t, energy, accent) {
    const orbs = [
      { x: 0.3, y: 0.35, r: 90, sp: 0.21, ph: 0 },
      { x: 0.7, y: 0.55, r: 70, sp: 0.16, ph: 2 },
      { x: 0.5, y: 0.75, r: 110, sp: 0.11, ph: 4 },
      { x: 0.25, y: 0.65, r: 55, sp: 0.27, ph: 1 },
      { x: 0.75, y: 0.25, r: 60, sp: 0.19, ph: 3 },
    ];
    for (const o of orbs) {
      const cx = W * o.x + Math.sin(t * o.sp * 2 + o.ph) * 40;
      const cy = H * o.y + Math.cos(t * o.sp * 1.6 + o.ph) * 30;
      const r = o.r * (1 + energy * 0.35);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, accent + "55"); g.addColorStop(1, accent + "00");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save();
    ctx.strokeStyle = accent; ctx.globalAlpha = 0.35 + energy * 0.4; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.42, 90 + energy * 60, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function mvEnergy() {
    if (mvAnalyser) {
      const td = new Uint8Array(mvAnalyser.fftSize);
      mvAnalyser.getByteTimeDomainData(td);
      return toolsEnergyFromTimeData(td);
    }
    return 0.35 + 0.3 * Math.sin(Date.now() / 500);
  }
  function drawMvTitle(ctx, W, H, t, big) {
    const title = (mvProject && mvProject.title) || "";
    if (!title || t > 3) return;
    const a = t < 0.4 ? t / 0.4 : (t > 2.4 ? Math.max(0, (3 - t) / 0.6) : 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 40px sans-serif"; ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 12;
    ctx.fillText(title, W / 2, big ? H * 0.5 : H * 0.12);
    ctx.restore();
  }
  // One frame of the music video at song-time t (seconds).
  function mvDrawFrame(canvas, t) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    const p = mvProject; if (!p) return;
    const dur = Math.max(1, mvDuration || 1);
    const imgs = mvLoadedImgs;
    const mood = toolsMoodColors(p.mood);
    // --- background: photos with slow Ken Burns + crossfades, else mood ---
    if (imgs.length) {
      const slot = dur / imgs.length;
      const idx = Math.max(0, Math.min(imgs.length - 1, Math.floor(t / slot)));
      const localT = Math.max(0, t - idx * slot);
      drawKenBurns(ctx, imgs[idx], W, H, localT, slot, idx);
      if (idx + 1 < imgs.length && localT > slot - 0.8) {
        ctx.globalAlpha = Math.max(0, Math.min(1, (localT - (slot - 0.8)) / 0.8));
        drawKenBurns(ctx, imgs[idx + 1], W, H, 0, slot, idx + 1);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(0, 0, W, H);
    } else {
      drawMood(ctx, W, H, p.mood, p.bg);
    }
    const energy = mvEnergy();
    const accent = mood.accent;
    if (p.style === "visualizer") {
      let levels = [];
      if (mvAnalyser) {
        const fd = new Uint8Array(mvAnalyser.frequencyBinCount);
        mvAnalyser.getByteFrequencyData(fd);
        levels = toolsVisualizerFrame(fd, 48);
      } else {
        levels = Array.from({ length: 48 }, (_, i) => 0.15 + 0.25 * Math.abs(Math.sin(t * 2 + i * 0.4)));
      }
      const barW = W / levels.length;
      const baseY = H * 0.92;
      const maxH = H * 0.55;
      levels.forEach((v, i) => {
        const h = Math.max(4, v * maxH);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.55 + 0.45 * v;
        ctx.fillRect(i * barW + 2, baseY - h, barW - 4, h);
      });
      ctx.globalAlpha = 1;
      const r = 60 + energy * 50;
      const g = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, r * 2);
      g.addColorStop(0, accent + "cc"); g.addColorStop(1, accent + "00");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, H * 0.4, r * 2, 0, Math.PI * 2); ctx.fill();
      drawMvTitle(ctx, W, H, t);
    } else if (p.style === "lyric" || p.style === "animated") {
      const lines = String(p.lyrics || "").split("\n").map((l) => l.trim()).filter(Boolean);
      const timings = toolsLyricTimings(lines, dur, toolsParseLineSecs(p.lineSecsText));
      const li = toolsLyricLineAt(timings, t);
      if (p.style === "animated") {
        drawOrbs(ctx, W, H, t, energy, accent);
        if (li >= 0 && timings[li]) {
          const seg = timings[li];
          const edge = Math.min(t - seg.start, seg.end - t);
          const a = Math.max(0, Math.min(1, edge / 0.4));
          drawLyricLine(ctx, W, H, seg.line, a, 1 + energy * 0.1, -energy * 14);
        }
      } else if (li >= 0 && timings[li]) {
        const seg = timings[li];
        const edge = Math.min(t - seg.start, seg.end - t);
        const a = Math.max(0, Math.min(1, edge / 0.4));
        drawLyricLine(ctx, W, H, seg.line, a, 1, 0);
      }
      drawMvTitle(ctx, W, H, t);
    } else {
      // slideshow: title card for the first few seconds, photos do the rest
      if (t < 2.5) drawMvTitle(ctx, W, H, t, true);
    }
  }

  // -- music video: projects, pickers, preview, export --
  function mvReadForm() {
    if (!mvProject) mvProject = toolsNewMVProject();
    mvProject.title = (($("mvTitle") && $("mvTitle").value) || "").trim();
    mvProject.style = ($("mvStylePick") && $("mvStylePick").value) || "lyric";
    mvProject.bg = ($("mvBgPick") && $("mvBgPick").value) || "";
    mvProject.mood = ($("mvMoodPick") && $("mvMoodPick").value) || "midnight";
    mvProject.lyrics = ($("mvLyrics") && $("mvLyrics").value) || "";
    mvProject.lineSecsText = ($("mvLineSecs") && $("mvLineSecs").value) || "";
    return mvProject;
  }
  function mvFillForm() {
    const p = mvProject; if (!p) return;
    const set = (id, v) => { const el = $(id); if (el) el.value = v == null ? "" : v; };
    set("mvTitle", p.title); set("mvStylePick", p.style); set("mvBgPick", p.bg);
    set("mvMoodPick", p.mood); set("mvLyrics", p.lyrics); set("mvLineSecs", p.lineSecsText);
    renderMvProjects(); refreshMvSongPick(); refreshMvImageList();
  }
  function renderMvProjects() {
    const sel = $("mvProjectPick"); if (!sel) return;
    const list = videosState().music;
    const cur = mvProject && mvProject.id;
    sel.innerHTML = "<option value=\"\">— new music video —</option>" +
      list.map((p) => "<option value=\"" + p.id + "\"" + (cur === p.id ? " selected" : "") + ">" + escapeHtml(p.title || "Untitled video") + "</option>").join("");
  }
  function mvOpen() {
    if (!mvProject) mvProject = toolsNewMVProject();
    stopMvPlayback();
    mvFillForm();
  }
  function mvSaveProject() {
    mvReadForm();
    const list = videosState().music;
    const i = list.findIndex((p) => p.id === mvProject.id);
    const copy = JSON.parse(JSON.stringify(mvProject));
    if (i >= 0) list[i] = copy; else list.push(copy);
    saveVideos();
    renderMvProjects();
    videoStatus("mv", "Saved — reopen it any time from the list above. The song stays in Our Files; only the choice is saved.");
    d.toast("Music video saved.");
  }
  function mvLoadProject(id) {
    const found = videosState().music.find((p) => p.id === id);
    mvProject = found ? JSON.parse(JSON.stringify(found)) : toolsNewMVProject();
    stopMvPlayback();
    mvFillForm();
  }
  function mvNewProject() {
    mvProject = toolsNewMVProject();
    stopMvPlayback();
    mvFillForm();
    videoStatus("mv", "New music video — pick a song and some photos, then preview it.");
  }
  function mvDeleteProject() {
    if (!mvProject || !mvProject.id) return;
    const list = videosState().music;
    const i = list.findIndex((p) => p.id === mvProject.id);
    if (i >= 0) { list.splice(i, 1); saveVideos(); }
    mvProject = toolsNewMVProject();
    stopMvPlayback();
    mvFillForm();
    videoStatus("mv", "Deleted.");
  }
  async function refreshMvSongPick() {
    const sel = $("mvSongPick"); if (!sel) return;
    let rows = [];
    try { rows = await d.filesIdbAll(); } catch (e) { rows = []; }
    const audio = rows.filter((f) => /^audio\//i.test(f.type || "") || /\.(mp3|m4a|wav|aac|ogg|flac)$/i.test(f.name || ""));
    audio.sort((a, b) => (b.at || 0) - (a.at || 0));
    const cur = mvProject && mvProject.songFileId;
    sel.innerHTML = "<option value=\"\">— pick a song —</option>" +
      audio.map((f) => "<option value=\"" + f.id + "\"" + (cur === f.id ? " selected" : "") + ">" + escapeHtml(f.name) + "</option>").join("");
    if (!audio.length) sel.innerHTML = "<option value=\"\">No audio in Our Files yet — upload one below</option>";
    const nameEl = $("mvSongName");
    if (nameEl) nameEl.textContent = (mvProject && mvProject.songName) ? "Song: " + mvProject.songName : "No song picked yet.";
  }
  async function refreshMvImageList() {
    const box = $("mvImageList"); if (!box) return;
    let rows = [];
    try { rows = await d.filesIdbAll(); } catch (e) { rows = []; }
    const imgs = rows.filter((f) => /^image\//i.test(f.type || "") || /\.(jpe?g|png|webp|gif)$/i.test(f.name || ""));
    imgs.sort((a, b) => (b.at || 0) - (a.at || 0));
    const picked = new Set((mvProject && mvProject.imageIds) || []);
    box.innerHTML = imgs.length
      ? imgs.map((f) => "<label class=\"mv-pick\"><input type=\"checkbox\" data-mv-img=\"" + f.id + "\"" + (picked.has(f.id) ? " checked" : "") + "> " + escapeHtml(f.name) + "</label>").join("")
      : "<p class=\"status-line\">No photos in Our Files yet — add some first, or use a background or mood colour below.</p>";
  }
  async function mvUploadSong(file) {
    if (!file) return;
    try {
      const rec = { id: d.uid(), name: file.name, type: file.type || "audio/mpeg", size: file.size, at: Date.now(), cloud: false, thumb: null, blob: file };
      await d.filesIdbPut(rec);
      try { d.renderFiles(); } catch (e) {}
      if (!mvProject) mvProject = toolsNewMVProject();
      mvProject.songFileId = rec.id; mvProject.songName = file.name;
      await refreshMvSongPick();
      videoStatus("mv", "Song saved in Our Files — " + file.name + ".");
    } catch (e) { videoStatus("mv", "Couldn't save that song — storage may be full."); }
  }
  async function loadMvImages() {
    const ids = (mvProject && Array.isArray(mvProject.imageIds)) ? mvProject.imageIds : [];
    const loaded = [];
    for (const id of ids) { const img = await loadImageEl(id); if (img) loaded.push(img); }
    mvLoadedImgs = loaded;
    return loaded;
  }
  function stopMvPlayback() {
    mvPlaying = false;
    if (mvRaf) cancelAnimationFrame(mvRaf);
    mvRaf = 0;
    try { if (mvAudio) mvAudio.pause(); } catch (e) {}
    try { if (mvRecorder && mvRecorder.state === "recording") mvRecorder.stop(); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function mvLoop() {
    if (!mvPlaying) return;
    const canvas = $("mvCanvas");
    const t = mvAudio ? mvAudio.currentTime : 0;
    if (canvas) mvDrawFrame(canvas, t);
    if (mvDuration) videoProgress("mv", (mvMode === "export" ? "Recording — " : "Playing — ") + Math.floor(t) + "s of " + Math.floor(mvDuration) + "s. Keep the app open until it finishes.");
    if (mvAudio && mvAudio.ended) {
      if (mvMode === "export") {
        mvPlaying = false;
        if (mvRaf) cancelAnimationFrame(mvRaf);
        mvRaf = 0;
        try { if (mvRecorder && mvRecorder.state === "recording") mvRecorder.stop(); } catch (e) {}
      } else {
        stopMvPlayback();
        videoStatus("mv", "Done — tap Export to save it as a video file.");
      }
      return;
    }
    mvRaf = requestAnimationFrame(mvLoop);
  }
  async function mvPreview() {
    if (!mvProject) mvProject = toolsNewMVProject();
    mvReadForm();
    if (!mvProject.songFileId) { videoStatus("mv", "Pick a song first — upload one or pick one from Our Files."); return; }
    try {
      stopMvPlayback();
      const dur = await mvLoadAudio(mvProject.songFileId);
      mvDuration = dur;
      await loadMvImages();
      ensureMvGraph();
      if (mvCtx && mvCtx.state === "suspended") { try { await mvCtx.resume(); } catch (e) {} }
      mvMode = "preview"; mvPlaying = true;
      const a = ensureMvAudio();
      a.loop = false; a.volume = 1; a.currentTime = 0;
      await a.play();
      mvLoop();
      videoStatus("mv", "Playing — tap Stop when you've seen enough.");
    } catch (e) {
      stopMvPlayback();
      videoStatus("mv", "Couldn't play that song — the file may be broken or gone from Our Files. Pick another song.");
    }
  }
  async function mvExport() {
    if (!mvProject) mvProject = toolsNewMVProject();
    mvReadForm();
    if (!mvProject.songFileId) { videoStatus("mv", "Pick a song first — upload one or pick one from Our Files."); return; }
    if (!("MediaRecorder" in window)) { videoNoRecord("mv"); return; }
    const canvas = $("mvCanvas");
    if (!canvas || !canvas.captureStream) { videoNoRecord("mv"); return; }
    const pick = toolsPickMimeType((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
    if (!pick) { videoNoRecord("mv"); return; }
    try {
      stopMvPlayback();
      const dur = await mvLoadAudio(mvProject.songFileId);
      mvDuration = dur;
      await loadMvImages();
      ensureMvGraph();
      if (mvCtx && mvCtx.state === "suspended") { try { await mvCtx.resume(); } catch (e) {} }
      const stream = new MediaStream();
      try { canvas.captureStream(30).getVideoTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) {}
      try { if (mvDest) mvDest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) {}
      if (!stream.getVideoTracks().length) { videoNoRecord("mv"); return; }
      mvChunks = [];
      mvRecorder = new MediaRecorder(stream, { mimeType: pick.mime });
      mvRecorder.ondataavailable = (e) => { if (e.data && e.data.size) mvChunks.push(e.data); };
      mvRecorder.onstop = () => mvFinishExport(pick);
      mvRecorder.start(500);
      mvMode = "export"; mvPlaying = true;
      const a = ensureMvAudio();
      a.loop = false; a.volume = 1; a.currentTime = 0;
      await a.play();
      mvLoop();
      videoStatus("mv", "Recording… keep the app open until it finishes. Saving as a " + pick.ext + " video.");
    } catch (e) {
      stopMvPlayback();
      videoStatus("mv", "Couldn't start the recording — " + (e.message || e) + ". Your phone's screen recording still works: play the preview and record it.");
    }
  }
  async function mvFinishExport(pick) {
    stopMvPlayback();
    const blob = new Blob(mvChunks, { type: pick.mime.split(";")[0] });
    if (!blob.size) { videoStatus("mv", "The recording came out empty — nothing was saved. Try the preview first, or use your phone's screen recording."); return; }
    const name = toolsVideoFileName(mvProject.title || "my-music-video", pick.ext);
    try {
      await d.filesIdbPut({ id: d.uid(), name, type: blob.type || ("video/" + pick.ext), size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
      try { d.renderFiles(); } catch (e) {}
      videoStatus("mv", "Saved — " + name + " is in Our Files under studio-videos (" + pick.ext + " video).");
      videoProgress("mv", "");
      d.toast("Music video saved in Our Files.");
    } catch (e) {
      videoStatus("mv", "The video recorded but couldn't save — storage may be full. Free some space and try again.");
    }
  }

  // -- short story: scenes, narration, music bed, preview, export --
  // The voice reads each scene out loud while you preview, using this
  // phone's own voice. It does NOT go into the saved video — a phone
  // can't record its own speech voice into a file — so the saved video
  // has the music and the captions. The panel says so plainly.
  function stReadForm() {
    if (!stProject) stProject = toolsNewStoryProject();
    stProject.title = (($("stTitle") && $("stTitle").value) || "").trim();
    stProject.text = ($("stText") && $("stText").value) || "";
    return stProject;
  }
  function stFillForm() {
    const p = stProject; if (!p) return;
    const set = (id, v) => { const el = $(id); if (el) el.value = v == null ? "" : v; };
    set("stTitle", p.title); set("stText", p.text);
    renderStProjects(); refreshStMusicPick(); stRenderScenes();
  }
  function renderStProjects() {
    const sel = $("stProjectPick"); if (!sel) return;
    const list = videosState().stories;
    const cur = stProject && stProject.id;
    sel.innerHTML = "<option value=\"\">— new short story —</option>" +
      list.map((p) => "<option value=\"" + p.id + "\"" + (cur === p.id ? " selected" : "") + ">" + escapeHtml(p.title || "Untitled story") + "</option>").join("");
  }
  function stOpen() {
    if (!stProject) stProject = toolsNewStoryProject();
    stopStPlayback();
    stFillForm();
    refreshStPhotos();
  }
  function stSaveProject() {
    stReadForm();
    const list = videosState().stories;
    const i = list.findIndex((p) => p.id === stProject.id);
    const copy = JSON.parse(JSON.stringify(stProject));
    if (i >= 0) list[i] = copy; else list.push(copy);
    saveVideos();
    renderStProjects();
    videoStatus("story", "Saved — reopen it any time from the list above. The music stays in Our Files; only the choice is saved.");
    d.toast("Short story saved.");
  }
  function stLoadProject(id) {
    const found = videosState().stories.find((p) => p.id === id);
    stProject = found ? JSON.parse(JSON.stringify(found)) : toolsNewStoryProject();
    stopStPlayback();
    stFillForm();
  }
  function stNewProject() {
    stProject = toolsNewStoryProject();
    stopStPlayback();
    stFillForm();
    videoStatus("story", "New short story — write or paste it above, then split it into scenes.");
  }
  function stDeleteProject() {
    if (!stProject || !stProject.id) return;
    const list = videosState().stories;
    const i = list.findIndex((p) => p.id === stProject.id);
    if (i >= 0) { list.splice(i, 1); saveVideos(); }
    stProject = toolsNewStoryProject();
    stopStPlayback();
    stFillForm();
    videoStatus("story", "Deleted.");
  }
  function stSplitScenes() {
    stReadForm();
    const scenes = toolsSplitStory(stProject.text);
    if (!scenes.length) { videoStatus("story", "Write the story first — a few lines at least — then split it into scenes."); return; }
    stProject.scenes = scenes;
    stRenderScenes();
    videoStatus("story", scenes.length + " scene" + (scenes.length === 1 ? "" : "s") + " — pick a look for each one below, then preview it.");
  }
  async function refreshStPhotos() {
    let rows = [];
    try { rows = await d.filesIdbAll(); } catch (e) { rows = []; }
    stPhotos = rows.filter((f) => /^image\//i.test(f.type || "") || /\.(jpe?g|png|webp|gif)$/i.test(f.name || ""));
    stPhotos.sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  function stVisualOptions(scene) {
    const cur = (scene && scene.visual) || "mood:midnight";
    const opt = (v, label) => "<option value=\"" + v + "\"" + (cur === v ? " selected" : "") + ">" + escapeHtml(label) + "</option>";
    let html = "";
    for (const key of Object.keys(VIDEO_MOODS)) html += opt("mood:" + key, "Mood: " + VIDEO_MOODS[key].name);
    for (const key of Object.keys(VIDEO_BG_MOODS)) {
      const name = { "bg-forest": "Midnight forest", "bg-bloodmoon": "Blood moon", "bg-stars": "Star field", "bg-candle": "Candle glow" }[key] || key;
      html += opt("bg:" + key, "Background: " + name);
    }
    for (const f of stPhotos) html += opt("img:" + f.id, "Photo: " + f.name);
    return html;
  }
  function stRenderScenes() {
    const box = $("stScenes"); if (!box) return;
    const p = stProject;
    if (!p || !p.scenes.length) { box.innerHTML = "<p class=\"status-line\">No scenes yet — write or paste a story above and tap “Split into scenes”.</p>"; return; }
    box.innerHTML = p.scenes.map((s, i) =>
      "<div class=\"scene-row\">" +
      "<b>Scene " + (i + 1) + "</b>" +
      "<p class=\"scene-text\">" + escapeHtml(s.text) + "</p>" +
      "<label>Caption (shown on screen)</label>" +
      "<input type=\"text\" data-st-cap=\"" + i + "\" value=\"" + escapeHtml(s.caption || "") + "\">" +
      "<label>Look</label>" +
      "<select data-st-vis=\"" + i + "\">" + stVisualOptions(s) + "</select>" +
      "<div class=\"btn-row\"><label class=\"scene-mini\">Seconds <input type=\"number\" min=\"2\" max=\"30\" data-st-secs=\"" + i + "\" value=\"" + (Number(s.secs) || 6) + "\"></label>" +
      "<label class=\"scene-mini\"><input type=\"checkbox\" data-st-voice=\"" + i + "\"" + (s.voice === false ? "" : " checked") + "> Read it out loud</label></div>" +
      "</div>").join("");
  }
  async function refreshStMusicPick() {
    const sel = $("stMusicPick"); if (!sel) return;
    let rows = [];
    try { rows = await d.filesIdbAll(); } catch (e) { rows = []; }
    const audio = rows.filter((f) => /^audio\//i.test(f.type || "") || /\.(mp3|m4a|wav|aac|ogg|flac)$/i.test(f.name || ""));
    audio.sort((a, b) => (b.at || 0) - (a.at || 0));
    const cur = stProject && stProject.musicFileId;
    sel.innerHTML = "<option value=\"\">— no music bed —</option>" +
      audio.map((f) => "<option value=\"" + f.id + "\"" + (cur === f.id ? " selected" : "") + ">" + escapeHtml(f.name) + "</option>").join("");
    const nameEl = $("stMusicName");
    if (nameEl) nameEl.textContent = (stProject && stProject.musicName) ? "Music bed: " + stProject.musicName + " (loops quietly under the story)." : "No music bed — the story will play quiet, with just the voice and captions.";
  }
  async function stUploadMusic(file) {
    if (!file) return;
    try {
      const rec = { id: d.uid(), name: file.name, type: file.type || "audio/mpeg", size: file.size, at: Date.now(), cloud: false, thumb: null, blob: file };
      await d.filesIdbPut(rec);
      try { d.renderFiles(); } catch (e) {}
      if (!stProject) stProject = toolsNewStoryProject();
      stProject.musicFileId = rec.id; stProject.musicName = file.name;
      await refreshStMusicPick();
      videoStatus("story", "Music saved in Our Files — " + file.name + ".");
    } catch (e) { videoStatus("story", "Couldn't save that music — storage may be full."); }
  }
  async function stLoadSceneImages() {
    const ids = new Set();
    for (const s of (stProject && stProject.scenes) || []) {
      if (s && typeof s.visual === "string" && s.visual.startsWith("img:")) ids.add(s.visual.slice(4));
    }
    for (const id of ids) {
      if (!stLoadedImgs.has(id)) {
        const img = await loadImageEl(id);
        if (img) stLoadedImgs.set(id, img);
      }
    }
  }
  function drawStoryVisual(ctx, W, H, scene, localT, slot, seed) {
    const v = (scene && scene.visual) || "mood:midnight";
    if (v.startsWith("img:")) {
      const img = stLoadedImgs.get(v.slice(4));
      if (img) { drawKenBurns(ctx, img, W, H, localT, slot, seed); ctx.fillStyle = "rgba(0,0,0,0.30)"; ctx.fillRect(0, 0, W, H); return; }
    }
    if (v.startsWith("bg:")) { drawMood(ctx, W, H, "midnight", v.slice(3)); return; }
    drawMood(ctx, W, H, (v.split(":")[1] || "midnight"), "");
  }
  function stSceneStarts() {
    const starts = []; let acc = 0;
    for (const s of (stProject && stProject.scenes) || []) { starts.push(acc); acc += Number(s.secs) || 6; }
    return { starts, total: acc };
  }
  function stSceneAt(t) {
    const { starts } = stSceneStarts();
    let idx = 0;
    for (let i = 0; i < starts.length; i++) { if (t >= starts[i]) idx = i; }
    return idx;
  }
  function stDrawFrame(canvas, elapsed) {
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    const p = stProject; if (!p || !p.scenes.length) return;
    const total = stTotal || 1;
    const t = Math.min(elapsed, total);
    const { starts } = stSceneStarts();
    const idx = stSceneAt(t);
    const scene = p.scenes[idx];
    const localT = t - starts[idx];
    const sceneDur = Number(scene.secs) || 6;
    drawStoryVisual(ctx, W, H, scene, localT, sceneDur, idx);
    // crossfade from the previous scene in the first 0.8s
    if (idx > 0 && localT < 0.8) {
      const prev = p.scenes[idx - 1];
      ctx.globalAlpha = 1 - localT / 0.8;
      drawStoryVisual(ctx, W, H, prev, Number(prev.secs) || 6, Number(prev.secs) || 6, idx - 1);
      ctx.globalAlpha = 1;
    }
    // caption bar at the bottom
    const cap = scene.caption || "";
    if (cap) {
      ctx.font = "34px sans-serif";
      const lines = wrapTextLines(ctx, cap, W * 0.86);
      const lh = 44;
      const barH = lines.length * lh + 32;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, H - barH - 48, W, barH);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      lines.forEach((ln, i) => ctx.fillText(ln, W / 2, H - barH - 48 + 16 + lh / 2 + i * lh));
    }
    // title on the first scene
    const title = p.title || "";
    if (idx === 0 && title && t < 2.5) {
      const a = t < 0.4 ? t / 0.4 : (t > 1.9 ? Math.max(0, (2.5 - t) / 0.6) : 1);
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 40px sans-serif"; ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 12;
      ctx.fillText(title, W / 2, H * 0.42);
      ctx.restore();
    }
  }
  function stSpeakScene(idx) {
    const p = stProject; if (!p || !p.scenes[idx]) return;
    const s = p.scenes[idx];
    if (s.voice === false) return;
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(s.text);
      u.rate = 1;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function stopStPlayback() {
    stPlaying = false;
    if (stRaf) cancelAnimationFrame(stRaf);
    stRaf = 0;
    try { if (mvAudio) mvAudio.pause(); } catch (e) {}
    try { if (stRecorder && stRecorder.state === "recording") stRecorder.stop(); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function stLoop() {
    if (!stPlaying) return;
    const elapsed = (performance.now() - stStartAt) / 1000;
    const canvas = $("stCanvas");
    if (canvas) stDrawFrame(canvas, elapsed);
    const idx = stSceneAt(elapsed);
    if (idx !== stLastScene) { stLastScene = idx; if (stMode === "preview") stSpeakScene(idx); }
    videoProgress("story", (stMode === "export" ? "Recording — " : "Playing — ") + Math.floor(elapsed) + "s of " + Math.floor(stTotal) + "s. Keep the app open until it finishes.");
    if (elapsed >= stTotal) {
      if (stMode === "export") {
        stPlaying = false;
        if (stRaf) cancelAnimationFrame(stRaf);
        stRaf = 0;
        try { if (stRecorder && stRecorder.state === "recording") stRecorder.stop(); } catch (e) {}
      } else {
        stopStPlayback();
        videoStatus("story", "Done — tap Export to save it as a video file.");
      }
      return;
    }
    stRaf = requestAnimationFrame(stLoop);
  }
  async function stPreview() {
    if (!stProject) stProject = toolsNewStoryProject();
    stReadForm();
    if (!stProject.scenes.length) { videoStatus("story", "Write the story and tap “Split into scenes” first."); return; }
    try {
      stopStPlayback();
      await stLoadSceneImages();
      let bedOk = false;
      if (stProject.musicFileId) {
        try {
          await mvLoadAudio(stProject.musicFileId);
          ensureMvGraph();
          if (mvCtx && mvCtx.state === "suspended") { try { await mvCtx.resume(); } catch (e) {} }
          bedOk = true;
        } catch (e) { bedOk = false; }
      }
      if (bedOk) { const a = ensureMvAudio(); a.loop = true; a.volume = 0.35; a.currentTime = 0; a.play().catch(() => {}); }
      if (!("speechSynthesis" in window)) videoStatus("story", "This phone has no voice to read it — captions will show instead. Playing now.");
      else videoStatus("story", "Playing your story — tap Stop when you've seen enough.");
      const { total } = stSceneStarts();
      stTotal = total; stMode = "preview"; stPlaying = true; stLastScene = -1; stStartAt = performance.now();
      stLoop();
    } catch (e) {
      stopStPlayback();
      videoStatus("story", "Couldn't play it — " + (e.message || e) + ".");
    }
  }
  async function stExport() {
    if (!stProject) stProject = toolsNewStoryProject();
    stReadForm();
    if (!stProject.scenes.length) { videoStatus("story", "Write the story and tap “Split into scenes” first."); return; }
    if (!("MediaRecorder" in window)) { videoNoRecord("story"); return; }
    const canvas = $("stCanvas");
    if (!canvas || !canvas.captureStream) { videoNoRecord("story"); return; }
    const pick = toolsPickMimeType((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
    if (!pick) { videoNoRecord("story"); return; }
    try {
      stopStPlayback();
      await stLoadSceneImages();
      let bedOk = false;
      if (stProject.musicFileId) {
        try {
          await mvLoadAudio(stProject.musicFileId);
          ensureMvGraph();
          if (mvCtx && mvCtx.state === "suspended") { try { await mvCtx.resume(); } catch (e) {} }
          bedOk = true;
        } catch (e) { bedOk = false; }
      }
      const stream = new MediaStream();
      try { canvas.captureStream(30).getVideoTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) {}
      try { if (bedOk && mvDest) mvDest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) {}
      if (!stream.getVideoTracks().length) { videoNoRecord("story"); return; }
      stChunks = [];
      stRecorder = new MediaRecorder(stream, { mimeType: pick.mime });
      stRecorder.ondataavailable = (e) => { if (e.data && e.data.size) stChunks.push(e.data); };
      stRecorder.onstop = () => stFinishExport(pick);
      stRecorder.start(500);
      const { total } = stSceneStarts();
      stTotal = total; stMode = "export"; stPlaying = true; stLastScene = -1; stStartAt = performance.now();
      if (bedOk) { const a = ensureMvAudio(); a.loop = true; a.volume = 0.35; a.currentTime = 0; a.play().catch(() => {}); }
      stLoop();
      videoStatus("story", "Recording your story… keep the app open until it finishes. Saving as a " + pick.ext + " video. The voice reads in the preview only — the saved video has the music and captions.");
    } catch (e) {
      stopStPlayback();
      videoStatus("story", "Couldn't start the recording — " + (e.message || e) + ". Your phone's screen recording still works: play the preview and record it.");
    }
  }
  async function stFinishExport(pick) {
    stopStPlayback();
    const blob = new Blob(stChunks, { type: pick.mime.split(";")[0] });
    if (!blob.size) { videoStatus("story", "The recording came out empty — nothing was saved. Try the preview first, or use your phone's screen recording."); return; }
    const name = toolsVideoFileName(stProject.title || "my-short-story", pick.ext);
    try {
      await d.filesIdbPut({ id: d.uid(), name, type: blob.type || ("video/" + pick.ext), size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
      try { d.renderFiles(); } catch (e) {}
      videoStatus("story", "Saved — " + name + " is in Our Files under studio-videos (" + pick.ext + " video).");
      videoProgress("story", "");
      d.toast("Short story saved in Our Files.");
    } catch (e) {
      videoStatus("story", "The video recorded but couldn't save — storage may be full. Free some space and try again.");
    }
  }

  // ---- Toolbox (2.4.64) ----
  // One searchable list of everything she has. Skills open their panel;
  // capabilities open that part of the app (the PIN flow still applies
  // for private areas — openPanel handles it).
  function renderToolbox(q) {
    const out = $("toolboxResults"); if (!out) return;
    const entries = toolsToolboxFilter(q);
    out.innerHTML = toolsRenderToolboxHTML(entries);
    const count = $("toolboxCount");
    if (count) count.textContent = entries.length + " tool" + (entries.length === 1 ? "" : "s") + " — tap Open on any of them.";
  }

  // ---- Connections (2.4.64) ----
  // Plain-words status per service. Statuses arrive as booleans only —
  // no key or token value is ever rendered, so nothing secret can leak.
  function renderConnections() {
    const out = $("connResults"); if (!out) return;
    let st = {};
    try { st = (d.connStatus && d.connStatus()) || {}; } catch (e) { st = {}; }
    let itchio = false;
    try { itchio = !!localStorage.getItem(ITCHIO_KEY); } catch (e) {}
    st.itchio = itchio;
    st.fedora = bridgeState; // 2.4.92: proven by probe only, never assumed
    try { st.github = !!localStorage.getItem(GIT_TOKEN_KEY); } catch (e) {}
    const rows = toolsConnectionRows(st);
    const okN = rows.filter((r) => r.ok).length;
    out.innerHTML = "<p class=\"status-line\">" + okN + " of " + rows.length + " ready.</p>" +
      rows.map((r) => "<div class=\"tool-check " + (r.ok ? "pass" : "fail") + "\"><b>" + (r.ok ? "✓ " : "○ ") + escapeHtml(r.name) + "</b><span>" + escapeHtml(r.detail) + "</span></div>").join("");
    const input = $("itchioKey");
    if (input) input.value = "";
    const stEl = $("itchioStatus");
    if (stEl) stEl.textContent = itchio ? "itch.io key saved on this phone — ready for later publish." : "No itch.io key saved yet — publishing comes later; Market Kit drafts the listing meanwhile.";
  }
  function saveItchioKey() {
    const input = $("itchioKey"), statusEl = $("itchioStatus");
    const key = (input && input.value ? input.value : "").trim();
    try { if (key) localStorage.setItem(ITCHIO_KEY, key); else localStorage.removeItem(ITCHIO_KEY); } catch (e) {}
    if (statusEl) statusEl.textContent = key ? "itch.io key saved on this phone." : "itch.io key cleared.";
    renderConnections();
  }
  function clearItchioKey() {
    try { localStorage.removeItem(ITCHIO_KEY); } catch (e) {}
    const input = $("itchioKey"); if (input) input.value = "";
    const statusEl = $("itchioStatus"); if (statusEl) statusEl.textContent = "itch.io key cleared.";
    renderConnections();
  }

  // ---- Picture Maker (2.4.64) ----
  // Words in, picture out, through her Gemini key. No key, no usable
  // image path → she says so plainly and saves nothing. The picture is
  // made-up art from words — never claimed to be a photo of a real person.
  function renderPicture() {
    const key = d.geminiKey ? d.geminiKey() : "";
    const statusEl = $("picStatus");
    if (statusEl) statusEl.textContent = key ? "Gemini key saved — describe a picture and tap Make." : "She needs her Gemini key (Settings) to make pictures — add it there first.";
    const makeBtn = $("picMakeBtn"); if (makeBtn) makeBtn.disabled = !key;
    const img = $("picPreview"); if (img) { img.hidden = true; img.removeAttribute("src"); }
    const saveBtn = $("picSaveBtn"); if (saveBtn) saveBtn.hidden = true;
    lastPicture = null;
  }
  async function makePicture() {
    const wordsEl = $("picWords"), styleEl = $("picStyle"), aspectEl = $("picAspect"), statusEl = $("picStatus");
    const words = (wordsEl && wordsEl.value ? wordsEl.value : "").trim();
    if (!words) { if (statusEl) statusEl.textContent = "Describe the picture first — a few words is enough."; return; }
    const key = d.geminiKey ? d.geminiKey() : "";
    if (!key) { if (statusEl) statusEl.textContent = "She needs her Gemini key (Settings) to make pictures."; return; }
    if (!d.geminiImage) { if (statusEl) statusEl.textContent = "Picture making isn't wired up on this version — update the app and try again."; return; }
    if (statusEl) statusEl.textContent = "Drawing it — this can take a few seconds…";
    const prompt = toolsPicturePrompt(words, styleEl && styleEl.value);
    const aspect = (aspectEl && aspectEl.value) || "1:1";
    let res = null;
    try { res = await d.geminiImage(prompt, aspect); }
    catch (e) { res = { ok: false, error: "Couldn't reach Gemini — " + (e.message || e) }; }
    if (!res || !res.ok || !res.data) {
      if (statusEl) statusEl.textContent = "Couldn't make the picture — " + ((res && res.error) || "unknown error") + " She didn't save anything.";
      return;
    }
    const img = $("picPreview");
    if (img) { img.src = "data:" + (res.mime || "image/png") + ";base64," + res.data; img.hidden = false; }
    lastPicture = { mime: res.mime || "image/png", data: res.data, words };
    const saveBtn = $("picSaveBtn"); if (saveBtn) saveBtn.hidden = false;
    if (statusEl) statusEl.textContent = "Done — tap Save this picture to keep it in Our Files.";
  }
  async function savePicture() {
    const statusEl = $("picStatus");
    if (!lastPicture) { if (statusEl) statusEl.textContent = "Make a picture first."; return; }
    try {
      const bin = atob(lastPicture.data);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const blob = new Blob([bytes], { type: lastPicture.mime || "image/png" });
      const ext = (lastPicture.mime || "").indexOf("jpeg") !== -1 ? "jpg" : "png";
      const name = toolsPictureFileName(lastPicture.words || "picture", ext);
      await d.filesIdbPut({ id: d.uid(), name, type: blob.type, size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
      try { d.renderFiles(); } catch (e) {}
      if (statusEl) statusEl.textContent = "Saved — " + name + " is in Our Files under studio-pictures.";
      d.toast("Picture saved in Our Files.");
    } catch (e) { if (statusEl) statusEl.textContent = "Couldn't save it — storage may be full."; }
  }

  // ---- Sound Maker (2.4.64) ----
  // Little synth sound effects, made with Web Audio. Preview plays them
  // live; Save renders one to a WAV file in Our Files under studio-sounds.
  function scheduleSoundEvents(ctx, dest, events, when) {
    const t0 = (typeof when === "number" ? when : ctx.currentTime) || 0;
    for (const ev of events) {
      const start = t0 + (ev.at || 0);
      const dur = ev.dur || 0.2;
      const osc = ctx.createOscillator();
      osc.type = ev.type || "sine";
      osc.frequency.setValueAtTime(Math.max(20, ev.f0 || 440), start);
      if (ev.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, ev.f1), start + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(ev.vol || 0.5, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(g); g.connect(dest);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    }
  }
  function renderSound() {
    const out = $("soundList"); if (!out) return;
    out.innerHTML = SOUND_DEFS.map((s) =>
      "<div class=\"tool-card\"><h3>" + s.icon + " " + escapeHtml(s.name) + "</h3><p>" + escapeHtml(s.blurb) + "</p>" +
      "<div class=\"btn-row\"><button type=\"button\" class=\"wide-btn\" data-sound-preview=\"" + s.id + "\">▶ Preview</button>" +
      "<button type=\"button\" class=\"wide-btn\" data-sound-save=\"" + s.id + "\">💾 Save sound</button></div></div>"
    ).join("");
  }
  async function previewSound(id) {
    const events = toolsSoundEvents(id);
    const statusEl = $("soundStatus");
    if (!events) return;
    try {
      if (!soundCtx) soundCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (soundCtx.state === "suspended") await soundCtx.resume();
      scheduleSoundEvents(soundCtx, soundCtx.destination, events, soundCtx.currentTime + 0.05);
      if (statusEl) statusEl.textContent = "Playing — " + id + ".";
    } catch (e) { if (statusEl) statusEl.textContent = "Couldn't play it — tap again, the browser may be blocking sound."; }
  }
  async function saveSound(id) {
    const events = toolsSoundEvents(id);
    const statusEl = $("soundStatus");
    if (!events) return;
    if (!("OfflineAudioContext" in window)) { if (statusEl) statusEl.textContent = "This browser can't render sound files — use Preview to hear it instead."; return; }
    try {
      const dur = toolsSoundDuration(id);
      const sr = 44100;
      const off = new OfflineAudioContext(1, Math.ceil(dur * sr) + Math.floor(sr / 10), sr);
      scheduleSoundEvents(off, off.destination, events, 0);
      const buf = await off.startRendering();
      const samples = buf.getChannelData(0);
      const wav = toolsEncodeWav(samples, sr);
      const blob = new Blob([wav], { type: "audio/wav" });
      const name = toolsSoundFileName(id);
      await d.filesIdbPut({ id: d.uid(), name, type: "audio/wav", size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
      try { d.renderFiles(); } catch (e) {}
      if (statusEl) statusEl.textContent = "Saved — " + name + " is in Our Files under studio-sounds.";
      d.toast("Sound saved in Our Files.");
    } catch (e) { if (statusEl) statusEl.textContent = "Couldn't save it — " + (e.message || e) + "."; }
  }

  // ---- Video Maker (2.4.66) ----
  // Short animated clips from an idea and your photos, made right here
  // on the phone — no AI video service involved. The clip is silent;
  // pair it with a Music Maker loop or a song in Music Video.
  function vm2Status(text) { const el = $("vm2Status"); if (el) el.textContent = text; }
  function vm2Progress(text) { const el = $("vm2Progress"); if (el) el.textContent = text; }
  function vm2NoRecord() { vm2Status("This browser can't record video here — nothing was saved. Your phone's own screen recording still works: play the preview and record it from Control Center."); }
  function vm2ReadForm() {
    if (!vm2Project) vm2Project = { id: "vm2-" + Date.now().toString(36), title: "", idea: "", style: "drift", imageIds: [], bg: "", mood: "midnight", overlay: "", duration: 10, at: Date.now() };
    vm2Project.title = (($("vm2Title") && $("vm2Title").value) || "").trim();
    vm2Project.idea = (($("vm2Idea") && $("vm2Idea").value) || "").trim();
    vm2Project.style = ($("vm2StylePick") && $("vm2StylePick").value) || "drift";
    vm2Project.bg = ($("vm2BgPick") && $("vm2BgPick").value) || "";
    vm2Project.mood = ($("vm2MoodPick") && $("vm2MoodPick").value) || "midnight";
    vm2Project.overlay = (($("vm2Overlay") && $("vm2Overlay").value) || "").trim();
    vm2Project.duration = Math.max(5, Math.min(30, Number(($("vm2Duration") && $("vm2Duration").value) || 10)));
    vm2Duration = vm2Project.duration;
    return vm2Project;
  }
  function vm2FillForm() {
    const p = vm2Project; if (!p) return;
    const set = (id, v) => { const el = $(id); if (el) el.value = v == null ? "" : v; };
    set("vm2Title", p.title); set("vm2Idea", p.idea); set("vm2StylePick", p.style);
    set("vm2BgPick", p.bg); set("vm2MoodPick", p.mood); set("vm2Overlay", p.overlay);
    set("vm2Duration", String(p.duration || 10));
    renderVm2Projects(); refreshVm2ImageList(); renderVm2Key();
  }
  function renderVm2Projects() {
    const sel = $("vm2ProjectPick"); if (!sel) return;
    const list = videosState().clips;
    const cur = vm2Project && vm2Project.id;
    sel.innerHTML = "<option value=\"\">— new clip —</option>" +
      list.map((p) => "<option value=\"" + p.id + "\"" + (cur === p.id ? " selected" : "") + ">" + escapeHtml(p.title || "Untitled clip") + "</option>").join("");
  }
  function vm2NewClip() {
    return { id: "vm2-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: "", idea: "", style: "drift", imageIds: [], bg: "", mood: "midnight", overlay: "", duration: 10, at: Date.now() };
  }
  function vm2Open() {
    if (!vm2Project) vm2Project = vm2NewClip();
    stopVm2Playback();
    vm2FillForm();
  }
  function vm2SaveProject() {
    vm2ReadForm();
    const list = videosState().clips;
    const i = list.findIndex((p) => p.id === vm2Project.id);
    const copy = JSON.parse(JSON.stringify(vm2Project));
    if (i >= 0) list[i] = copy; else list.push(copy);
    saveVideos();
    renderVm2Projects();
    vm2Status("Saved — reopen it any time from the list above.");
    d.toast("Clip saved.");
  }
  function vm2LoadProject(id) {
    const found = videosState().clips.find((p) => p.id === id);
    vm2Project = found ? JSON.parse(JSON.stringify(found)) : vm2NewClip();
    stopVm2Playback();
    vm2FillForm();
  }
  function vm2NewProject() {
    vm2Project = vm2NewClip();
    stopVm2Playback();
    vm2FillForm();
    vm2Status("New clip — write an idea, pick some photos, then preview it.");
  }
  function vm2DeleteProject() {
    if (!vm2Project || !vm2Project.id) return;
    const list = videosState().clips;
    const i = list.findIndex((p) => p.id === vm2Project.id);
    if (i >= 0) { list.splice(i, 1); saveVideos(); }
    vm2Project = vm2NewClip();
    stopVm2Playback();
    vm2FillForm();
    vm2Status("Deleted.");
  }
  async function refreshVm2ImageList() {
    const box = $("vm2ImageList"); if (!box) return;
    let rows = [];
    try { rows = await d.filesIdbAll(); } catch (e) { rows = []; }
    const imgs = rows.filter((f) => /^image\//i.test(f.type || "") || /\.(jpe?g|png|webp|gif)$/i.test(f.name || ""));
    imgs.sort((a, b) => (b.at || 0) - (a.at || 0));
    const picked = new Set((vm2Project && vm2Project.imageIds) || []);
    box.innerHTML = imgs.length
      ? imgs.map((f) => "<label class=\"mv-pick\"><input type=\"checkbox\" data-vm-img=\"" + f.id + "\"" + (picked.has(f.id) ? " checked" : "") + "> " + escapeHtml(f.name) + "</label>").join("")
      : "<p class=\"status-line\">No photos in Our Files yet — add some first, or use a background or mood colour below.</p>";
  }
  function vm2DrawFrame(canvas, t) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const p = vm2Project || {};
    drawMood(ctx, W, H, p.mood || "midnight", p.bg || "");
    const plan = toolsClipPlan(vm2LoadedImgs.length, vm2Duration);
    let idx = 0;
    for (let i = plan.length - 1; i >= 0; i--) { if (t >= plan[i].start) { idx = i; break; } }
    const slot = plan[idx];
    const img = vm2LoadedImgs[idx];
    if (img && slot) {
      const lt = Math.max(0, t - slot.start), ld = Math.max(0.1, slot.end - slot.start);
      const iw = img.naturalWidth, ih = img.naturalHeight;
      if (slot.motion === "zoom") {
        const scale = 1 + 0.25 * Math.min(1, lt / ld);
        const base = Math.max(W / iw, H / ih) * scale;
        const dw = iw * base, dh = ih * base;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      } else if (slot.motion === "pan") {
        const base = Math.max(W / iw, H / ih) * 1.15;
        const dw = iw * base, dh = ih * base;
        const x = (W - dw) / 2 + ((lt / ld) - 0.5) * 0.12 * W;
        ctx.drawImage(img, x, (H - dh) / 2, dw, dh);
      } else {
        drawKenBurns(ctx, img, W, H, lt, ld, idx);
      }
    }
    if (p.style === "orbs") {
      const m = toolsMoodColors(p.mood || "midnight");
      drawOrbs(ctx, W, H, t, 0.5, m.accent);
    }
    if (p.style === "words" && (p.overlay || "").trim()) {
      drawLyricLine(ctx, W, H, p.overlay.trim(), 1, 1, 0);
    }
    if ((p.idea || "").trim()) {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, H - 64, W, 64);
      ctx.fillStyle = "#fff"; ctx.font = "24px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const lines = wrapTextLines(ctx, p.idea.trim(), W * 0.86);
      ctx.fillText(lines[0] || "", W / 2, H - 32);
      ctx.restore();
    }
  }
  function stopVm2Playback() {
    vm2Playing = false;
    if (vm2Raf) cancelAnimationFrame(vm2Raf);
    vm2Raf = 0;
    try { if (vm2Recorder && vm2Recorder.state === "recording") vm2Recorder.stop(); } catch (e) {}
  }
  function vm2Loop() {
    if (!vm2Playing) return;
    const canvas = $("vm2Canvas");
    const t = (Date.now() - vm2StartAt) / 1000;
    if (canvas) vm2DrawFrame(canvas, t);
    vm2Progress("Playing — " + Math.floor(t) + "s of " + Math.floor(vm2Duration) + "s. Keep the app open until it finishes.");
    if (t >= vm2Duration) {
      vm2Playing = false;
      if (vm2Raf) cancelAnimationFrame(vm2Raf);
      vm2Raf = 0;
      try { if (vm2Recorder && vm2Recorder.state === "recording") vm2Recorder.stop(); } catch (e) {}
      if (!vm2Recorder) vm2Status("Done — tap Export to save it as a video file.");
      return;
    }
    vm2Raf = requestAnimationFrame(vm2Loop);
  }
  async function vm2LoadImages() {
    const ids = (vm2Project && Array.isArray(vm2Project.imageIds)) ? vm2Project.imageIds : [];
    const loaded = [];
    for (const id of ids) { const img = await loadImageEl(id); if (img) loaded.push(img); }
    vm2LoadedImgs = loaded;
    return loaded;
  }
  function vm2HasVisuals() {
    vm2ReadForm();
    return (vm2Project.imageIds && vm2Project.imageIds.length > 0) || (vm2Project.idea || "").trim() || (vm2Project.overlay || "").trim();
  }
  async function vm2Preview() {
    if (!vm2HasVisuals()) { vm2Status("Pick at least one photo, or write an idea — otherwise the clip is just a colour."); return; }
    stopVm2Playback();
    await vm2LoadImages();
    vm2StartAt = Date.now();
    vm2Playing = true; vm2Recorder = null;
    vm2Loop();
    vm2Status("Playing — tap Stop when you've seen enough.");
  }
  async function vm2Export() {
    if (!vm2HasVisuals()) { vm2Status("Pick at least one photo, or write an idea — otherwise the clip is just a colour."); return; }
    if (!("MediaRecorder" in window)) { vm2NoRecord(); return; }
    const canvas = $("vm2Canvas");
    if (!canvas || !canvas.captureStream) { vm2NoRecord(); return; }
    const pick = toolsPickMimeType((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
    if (!pick) { vm2NoRecord(); return; }
    try {
      stopVm2Playback();
      await vm2LoadImages();
      const stream = new MediaStream();
      try { canvas.captureStream(30).getVideoTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) {}
      if (!stream.getVideoTracks().length) { vm2NoRecord(); return; }
      vm2Chunks = [];
      vm2Recorder = new MediaRecorder(stream, { mimeType: pick.mime });
      vm2Recorder.ondataavailable = (e) => { if (e.data && e.data.size) vm2Chunks.push(e.data); };
      vm2Recorder.onstop = () => vm2FinishExport(pick);
      vm2Recorder.start(500);
      vm2StartAt = Date.now();
      vm2Playing = true;
      vm2Loop();
      vm2Status("Recording… keep the app open until it finishes. Saving as a " + pick.ext + " video.");
    } catch (e) {
      stopVm2Playback();
      vm2Status("Couldn't start the recording — " + (e.message || e) + ". Your phone's screen recording still works: play the preview and record it.");
    }
  }
  async function vm2FinishExport(pick) {
    stopVm2Playback();
    const blob = new Blob(vm2Chunks, { type: pick.mime.split(";")[0] });
    if (!blob.size) { vm2Status("The recording came out empty — nothing was saved. Try the preview first, or use your phone's screen recording."); return; }
    const name = toolsVideoFileName(vm2Project.title || "my-video-clip", pick.ext);
    try {
      await d.filesIdbPut({ id: d.uid(), name, type: blob.type || ("video/" + pick.ext), size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
      try { d.renderFiles(); } catch (e) {}
      vm2Status("Saved — " + name + " is in Our Files under studio-videos (" + pick.ext + " video).");
      vm2Progress("");
      d.toast("Clip saved in Our Files.");
    } catch (e) {
      vm2Status("The clip recorded but couldn't save — storage may be full. Free some space and try again.");
    }
  }
  function renderVm2Key() {
    let has = false;
    try { has = !!(window.localStorage && localStorage.getItem(VIDEO_MODEL_KEY)); } catch (e) {}
    const el = $("vm2KeyStatus"); if (el) el.textContent = toolsVideoKeyStatus(has);
  }
  function saveVm2Key() {
    const el = $("vm2Key");
    const v = el ? (el.value || "").trim() : "";
    try { if (v) localStorage.setItem(VIDEO_MODEL_KEY, v); else localStorage.removeItem(VIDEO_MODEL_KEY); } catch (e) {}
    if (el) el.value = "";
    renderVm2Key();
    d.toast(v ? "AI video key saved on this phone." : "AI video key cleared.");
  }
  function clearVm2Key() {
    try { localStorage.removeItem(VIDEO_MODEL_KEY); } catch (e) {}
    const el = $("vm2Key"); if (el) el.value = "";
    renderVm2Key();
  }

  // ---- Music Maker (2.4.66) ----
  // Little tunes built right here on the phone: pick a style and a
  // speed, hear the loop, save it as a WAV for your videos and games.
  // No key needed, no real artist's work involved — the notes are
  // generated from the style recipe. A full-song service would need a
  // key and usually paid credits; the field below holds one for later.
  function mmStatus(text) { const el = $("mmStatus"); if (el) el.textContent = text; }
  function mmReadForm() {
    const style = ($("mmStylePick") && $("mmStylePick").value) || "chill";
    const def = MUSIC_STYLES.find((s) => s.id === style) || MUSIC_STYLES[0];
    const bpm = Math.max(60, Math.min(180, Number(($("mmBpm") && $("mmBpm").value) || def.bpm)));
    const bars = Math.max(1, Math.min(8, Number(($("mmBars") && $("mmBars").value) || 4)));
    return { style: def.id, bpm, bars };
  }
  function mmPattern() { const f = mmReadForm(); return toolsMusicPattern(f.style, f.bpm, f.bars); }
  function scheduleMusicEvents(ctx, dest, events, when) {
    const t0 = (typeof when === "number" ? when : ctx.currentTime) || 0;
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    for (const ev of events) {
      const start = t0 + (ev.at || 0);
      const dur = ev.dur || 0.2;
      if (ev.type === "noise") {
        const src = ctx.createBufferSource(); src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = ev.hp || 1800; bp.Q.value = 0.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(ev.vol || 0.4, start + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        src.connect(bp); bp.connect(g); g.connect(dest);
        src.start(start); src.stop(start + dur + 0.05);
      } else {
        const osc = ctx.createOscillator();
        osc.type = ev.kind === "bass" ? "sawtooth" : ev.kind === "kick" ? "sine" : "triangle";
        osc.frequency.setValueAtTime(Math.max(20, ev.f0 || 440), start);
        if (ev.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, ev.f1), start + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(ev.vol || 0.5, start + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(g); g.connect(dest);
        osc.start(start); osc.stop(start + dur + 0.05);
      }
    }
  }
  function mmStopSilent() {
    if (mmGain && mmCtx) { try { mmGain.gain.setTargetAtTime(0, mmCtx.currentTime, 0.02); } catch (e) {} }
    mmPlaying = false;
  }
  function mmOpen() {
    renderMmKey();
    const bpmEl = $("mmBpm"), valEl = $("mmBpmVal");
    if (bpmEl && valEl) valEl.textContent = bpmEl.value + " BPM";
  }
  async function mmPreview() {
    const pat = mmPattern();
    try {
      if (!mmCtx) mmCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (mmCtx.state === "suspended") await mmCtx.resume();
      mmStopSilent();
      mmGain = mmCtx.createGain(); mmGain.gain.value = 1; mmGain.connect(mmCtx.destination);
      scheduleMusicEvents(mmCtx, mmGain, pat.events, mmCtx.currentTime + 0.05);
      mmPlaying = true;
      const name = (MUSIC_STYLES.find((s) => s.id === pat.style) || {}).name || pat.style;
      mmStatus("Playing — " + pat.bars + " bars of " + name + " at " + pat.bpm + " BPM (" + pat.duration.toFixed(1) + "s). Tap Stop when you've heard enough.");
    } catch (e) { mmStatus("Couldn't play it — tap again, the browser may be blocking sound."); }
  }
  function mmStop() { mmStopSilent(); mmStatus("Stopped."); }
  async function mmSaveLoop() {
    const pat = mmPattern();
    if (!("OfflineAudioContext" in window)) { mmStatus("This browser can't render sound files — use Preview to hear it instead."); return; }
    try {
      const sr = 44100;
      const off = new OfflineAudioContext(1, Math.ceil(pat.duration * sr) + Math.floor(sr / 10), sr);
      scheduleMusicEvents(off, off.destination, pat.events, 0);
      const buf = await off.startRendering();
      const samples = buf.getChannelData(0);
      const wav = toolsEncodeWav(samples, sr);
      const blob = new Blob([wav], { type: "audio/wav" });
      const name = toolsMusicFileName(pat.style, pat.bpm);
      await d.filesIdbPut({ id: d.uid(), name, type: "audio/wav", size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
      try { d.renderFiles(); } catch (e) {}
      mmStatus("Saved — " + name + " is in Our Files under studio-sounds. Use it in Music Video or Short Story as the song.");
      d.toast("Loop saved in Our Files.");
    } catch (e) { mmStatus("Couldn't save it — " + (e.message || e) + "."); }
  }
  function renderMmKey() {
    let has = false;
    try { has = !!(window.localStorage && localStorage.getItem(MUSIC_KEY)); } catch (e) {}
    const el = $("mmKeyStatus"); if (el) el.textContent = toolsMusicKeyStatus(has);
  }
  function saveMmKey() {
    const el = $("mmKey");
    const v = el ? (el.value || "").trim() : "";
    try { if (v) localStorage.setItem(MUSIC_KEY, v); else localStorage.removeItem(MUSIC_KEY); } catch (e) {}
    if (el) el.value = "";
    renderMmKey();
    d.toast(v ? "Music service key saved on this phone." : "Music service key cleared.");
  }
  function clearMmKey() {
    try { localStorage.removeItem(MUSIC_KEY); } catch (e) {}
    const el = $("mmKey"); if (el) el.value = "";
    renderMmKey();
  }

  // ---- Animation Studio (2.4.66) ----
  // Small animation projects: scenes with a look and a motion, played
  // as a little film and exported like a music video. The music bed is
  // optional; the saved film keeps the music and the captions.
  function anStatus(text) { const el = $("anStatus"); if (el) el.textContent = text; }
  function anProgress(text) { const el = $("anProgress"); if (el) el.textContent = text; }
  function anReadForm() {
    if (!anProject) anProject = toolsNewAnimProject();
    anProject.title = (($("anTitle") && $("anTitle").value) || "").trim();
    return anProject;
  }
  function anFillForm() {
    const p = anProject; if (!p) return;
    const set = (id, v) => { const el = $(id); if (el) el.value = v == null ? "" : v; };
    set("anTitle", p.title);
    renderAnProjects(); refreshAnMusicPick(); anRenderScenes(); refreshAnPhotos();
  }
  function renderAnProjects() {
    const sel = $("anProjectPick"); if (!sel) return;
    const list = videosState().animations;
    const cur = anProject && anProject.id;
    sel.innerHTML = "<option value=\"\">— new animation —</option>" +
      list.map((p) => "<option value=\"" + p.id + "\"" + (cur === p.id ? " selected" : "") + ">" + escapeHtml(p.title || "Untitled animation") + "</option>").join("");
  }
  function anOpen() {
    if (!anProject) anProject = toolsNewAnimProject();
    stopAnPlayback();
    anFillForm();
  }
  function anSaveProject() {
    anReadForm();
    const list = videosState().animations;
    const i = list.findIndex((p) => p.id === anProject.id);
    const copy = JSON.parse(JSON.stringify(anProject));
    if (i >= 0) list[i] = copy; else list.push(copy);
    saveVideos();
    renderAnProjects();
    anStatus("Saved — reopen it any time from the list above. The music stays in Our Files; only the choice is saved.");
    d.toast("Animation saved.");
  }
  function anLoadProject(id) {
    const found = videosState().animations.find((p) => p.id === id);
    anProject = found ? JSON.parse(JSON.stringify(found)) : toolsNewAnimProject();
    stopAnPlayback();
    anFillForm();
  }
  function anNewProject() {
    anProject = toolsNewAnimProject();
    stopAnPlayback();
    anFillForm();
    anStatus("New animation — add scenes, one at a time, then preview it.");
  }
  function anDeleteProject() {
    if (!anProject || !anProject.id) return;
    const list = videosState().animations;
    const i = list.findIndex((p) => p.id === anProject.id);
    if (i >= 0) { list.splice(i, 1); saveVideos(); }
    anProject = toolsNewAnimProject();
    stopAnPlayback();
    anFillForm();
    anStatus("Deleted.");
  }
  function anAddScene() {
    anReadForm();
    if (anProject.scenes.length >= 8) { anStatus("Eight scenes is the most for one short film — finish this one first."); return; }
    anProject.scenes.push({ visual: "mood:midnight", motion: "move", secs: 6, caption: "" });
    anRenderScenes();
    anStatus("Scene " + anProject.scenes.length + " added — pick a look and a motion for it.");
  }
  function anVisualOptions(scene) {
    const cur = (scene && scene.visual) || "mood:midnight";
    const opt = (v, label) => "<option value=\"" + v + "\"" + (cur === v ? " selected" : "") + ">" + escapeHtml(label) + "</option>";
    let html = "";
    for (const key of Object.keys(VIDEO_MOODS)) html += opt("mood:" + key, "Mood: " + VIDEO_MOODS[key].name);
    for (const key of Object.keys(VIDEO_BG_MOODS)) {
      const name = { "bg-forest": "Midnight forest", "bg-bloodmoon": "Blood moon", "bg-stars": "Star field", "bg-candle": "Candle glow" }[key] || key;
      html += opt("bg:" + key, "Background: " + name);
    }
    for (const f of anPhotos) html += opt("img:" + f.id, "Photo: " + f.name);
    return html;
  }
  function anRenderScenes() {
    const box = $("anScenes"); if (!box) return;
    const p = anProject;
    if (!p || !p.scenes.length) { box.innerHTML = "<p class=\"status-line\">No scenes yet — tap “Add a scene” and build the film one scene at a time.</p>"; return; }
    box.innerHTML = p.scenes.map((s, i) =>
      "<div class=\"scene-row\">" +
      "<b>Scene " + (i + 1) + "</b>" +
      "<label>Look</label><select data-an-vis=\"" + i + "\">" + anVisualOptions(s) + "</select>" +
      "<label>Motion</label><select data-an-motion=\"" + i + "\">" + ANIM_MOTIONS.map((m) => "<option value=\"" + m.id + "\"" + (s.motion === m.id ? " selected" : "") + ">" + escapeHtml(m.name) + "</option>").join("") + "</select>" +
      "<div class=\"btn-row\"><label class=\"scene-mini\">Seconds <input type=\"number\" min=\"2\" max=\"12\" data-an-secs=\"" + i + "\" value=\"" + (Number(s.secs) || 6) + "\"></label>" +
      "<button type=\"button\" class=\"wide-btn\" data-an-remove=\"" + i + "\">Remove</button></div>" +
      "<label>Caption (shown on screen)</label>" +
      "<input type=\"text\" data-an-cap=\"" + i + "\" value=\"" + escapeHtml(s.caption || "") + "\" placeholder=\"What happens in this scene…\">" +
      "</div>").join("");
  }
  async function refreshAnPhotos() {
    let rows = [];
    try { rows = await d.filesIdbAll(); } catch (e) { rows = []; }
    anPhotos = rows.filter((f) => /^image\//i.test(f.type || "") || /\.(jpe?g|png|webp|gif)$/i.test(f.name || ""));
    anPhotos.sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  async function refreshAnMusicPick() {
    const sel = $("anMusicPick"); if (!sel) return;
    let rows = [];
    try { rows = await d.filesIdbAll(); } catch (e) { rows = []; }
    const audio = rows.filter((f) => /^audio\//i.test(f.type || "") || /\.(mp3|m4a|wav|aac|ogg|flac)$/i.test(f.name || ""));
    audio.sort((a, b) => (b.at || 0) - (a.at || 0));
    const cur = anProject && anProject.musicFileId;
    sel.innerHTML = "<option value=\"\">— no music bed —</option>" +
      audio.map((f) => "<option value=\"" + f.id + "\"" + (cur === f.id ? " selected" : "") + ">" + escapeHtml(f.name) + "</option>").join("");
    const nameEl = $("anMusicName");
    if (nameEl) nameEl.textContent = (anProject && anProject.musicName) ? "Music bed: " + anProject.musicName : "No music bed — the film will play quiet, with just the captions.";
  }
  async function anUploadMusic(file) {
    if (!file) return;
    try {
      const rec = { id: d.uid(), name: file.name, type: file.type || "audio/mpeg", size: file.size, at: Date.now(), cloud: false, thumb: null, blob: file };
      await d.filesIdbPut(rec);
      try { d.renderFiles(); } catch (e) {}
      if (!anProject) anProject = toolsNewAnimProject();
      anProject.musicFileId = rec.id; anProject.musicName = file.name;
      await refreshAnMusicPick();
      anStatus("Music saved in Our Files — " + file.name + ".");
    } catch (e) { anStatus("Couldn't save that music — storage may be full."); }
  }
  async function anLoadSceneImages() {
    anLoadedImgs = new Map();
    const ids = new Set();
    for (const s of (anProject && anProject.scenes) || []) {
      if (s.visual && s.visual.indexOf("img:") === 0) ids.add(s.visual.slice(4));
    }
    for (const id of ids) { const img = await loadImageEl(id); if (img) anLoadedImgs.set(id, img); }
  }
  function anDrawFrame(canvas, t) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const p = anProject || {};
    const tl = toolsAnimTimeline(p.scenes || []);
    let slot = tl.slots[0] || null, scene = (p.scenes || [])[0] || null;
    for (let i = tl.slots.length - 1; i >= 0; i--) { if (t >= tl.slots[i].start) { slot = tl.slots[i]; scene = p.scenes[i]; break; } }
    if (!scene || !slot) { drawMood(ctx, W, H, "midnight", ""); return; }
    const lt = Math.max(0, t - slot.start);
    const m = toolsAnimMotionAt(scene.motion || "move", lt, slot.secs);
    const vis = scene.visual || "mood:midnight";
    if (vis.indexOf("img:") === 0) {
      const img = anLoadedImgs.get(vis.slice(4));
      if (img) {
        ctx.save();
        ctx.globalAlpha = m.alpha;
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const base = Math.max(W / iw, H / ih) * m.scale;
        const dw = iw * base, dh = ih * base;
        ctx.drawImage(img, (W - dw) / 2 + m.dx * W, (H - dh) / 2 + m.dy * H, dw, dh);
        ctx.restore();
      } else drawMood(ctx, W, H, "midnight", "");
    } else if (vis.indexOf("bg:") === 0) {
      drawMood(ctx, W, H, "midnight", vis.slice(3));
    } else {
      drawMood(ctx, W, H, (vis.split(":")[1] || "midnight"), "");
    }
    if ((scene.caption || "").trim()) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, m.alpha));
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, H - 110, W, 110);
      ctx.fillStyle = "#fff"; ctx.font = "bold 34px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const lines = wrapTextLines(ctx, scene.caption.trim(), W * 0.86);
      lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, W / 2, H - 78 + i * 42));
      ctx.restore();
    }
  }
  function stopAnPlayback() {
    anPlaying = false;
    if (anRaf) cancelAnimationFrame(anRaf);
    anRaf = 0;
    try { if (anRecorder && anRecorder.state === "recording") anRecorder.stop(); } catch (e) {}
    try { if (mvAudio) mvAudio.pause(); } catch (e) {}
  }
  function anLoop() {
    if (!anPlaying) return;
    const canvas = $("anCanvas");
    const t = (Date.now() - anStartAt) / 1000;
    if (canvas) anDrawFrame(canvas, t);
    anProgress("Playing — " + Math.floor(t) + "s of " + Math.floor(anTotal) + "s. Keep the app open until it finishes.");
    if (t >= anTotal) {
      anPlaying = false;
      if (anRaf) cancelAnimationFrame(anRaf);
      anRaf = 0;
      try { if (anRecorder && anRecorder.state === "recording") anRecorder.stop(); } catch (e) {}
      try { if (mvAudio) mvAudio.pause(); } catch (e) {}
      if (!anRecorder) anStatus("Done — tap Export to save it as a video file.");
      return;
    }
    anRaf = requestAnimationFrame(anLoop);
  }
  async function anStartBed() {
    if (!anProject || !anProject.musicFileId) return false;
    try {
      await mvLoadAudio(anProject.musicFileId);
      ensureMvGraph();
      if (mvCtx && mvCtx.state === "suspended") { try { await mvCtx.resume(); } catch (e) {} }
      const a = ensureMvAudio();
      a.loop = true; a.volume = 0.5; a.currentTime = 0;
      await a.play();
      return true;
    } catch (e) { return false; }
  }
  async function anPreview() {
    anReadForm();
    if (!anProject.scenes.length) { anStatus("Add a scene first — one scene at least, then preview it."); return; }
    stopAnPlayback(); stopMvPlayback(); stopStPlayback();
    await anLoadSceneImages();
    anTotal = toolsAnimTimeline(anProject.scenes).total;
    await anStartBed();
    anStartAt = Date.now();
    anPlaying = true; anMode = "preview"; anRecorder = null;
    anLoop();
    anStatus("Playing — tap Stop when you've seen enough.");
  }
  async function anExport() {
    anReadForm();
    if (!anProject.scenes.length) { anStatus("Add a scene first — one scene at least, then export it."); return; }
    if (!("MediaRecorder" in window)) { anStatus("This browser can't record video here — nothing was saved. Your phone's own screen recording still works: play the preview and record it from Control Center."); return; }
    const canvas = $("anCanvas");
    if (!canvas || !canvas.captureStream) { anStatus("This browser can't record video here — nothing was saved. Your phone's own screen recording still works: play the preview and record it from Control Center."); return; }
    const pick = toolsPickMimeType((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
    if (!pick) { anStatus("This browser can't record video here — nothing was saved. Your phone's own screen recording still works: play the preview and record it from Control Center."); return; }
    try {
      stopAnPlayback(); stopMvPlayback(); stopStPlayback();
      await anLoadSceneImages();
      anTotal = toolsAnimTimeline(anProject.scenes).total;
      const bed = await anStartBed();
      const stream = new MediaStream();
      try { canvas.captureStream(30).getVideoTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) {}
      try { if (bed && mvDest) mvDest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr)); } catch (e) {}
      if (!stream.getVideoTracks().length) { anStatus("This browser can't record video here — nothing was saved."); return; }
      anChunks = [];
      anRecorder = new MediaRecorder(stream, { mimeType: pick.mime });
      anRecorder.ondataavailable = (e) => { if (e.data && e.data.size) anChunks.push(e.data); };
      anRecorder.onstop = () => anFinishExport(pick);
      anRecorder.start(500);
      anStartAt = Date.now();
      anPlaying = true; anMode = "export";
      anLoop();
      anStatus("Recording… keep the app open until it finishes. Saving as a " + pick.ext + " video.");
    } catch (e) {
      stopAnPlayback();
      anStatus("Couldn't start the recording — " + (e.message || e) + ". Your phone's screen recording still works: play the preview and record it.");
    }
  }
  async function anFinishExport(pick) {
    stopAnPlayback();
    const blob = new Blob(anChunks, { type: pick.mime.split(";")[0] });
    if (!blob.size) { anStatus("The recording came out empty — nothing was saved. Try the preview first, or use your phone's screen recording."); return; }
    const name = toolsVideoFileName(anProject.title || "my-animation", pick.ext);
    try {
      await d.filesIdbPut({ id: d.uid(), name, type: blob.type || ("video/" + pick.ext), size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
      try { d.renderFiles(); } catch (e) {}
      anStatus("Saved — " + name + " is in Our Files under studio-videos (" + pick.ext + " video).");
      anProgress("");
      d.toast("Animation saved in Our Files.");
    } catch (e) {
      anStatus("The film recorded but couldn't save — storage may be full. Free some space and try again.");
    }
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
  wire("devicesCheckBtn", checkBridge);
  wire("seCreateBtn", seCreateProposal);
  wire("seImportApprovalBtn", seImportApproval);
  wire("seReloadBtn", () => { try { location.reload(); } catch (e) {} });
  wire("seClearBtn", () => pinGate(async () => {
    const store = seLoad();
    clearAllOverrides(store, "Before clearing all self-edits");
    await seSave(store);
    seStatus("All self-edits set aside — she runs her deployed files again. A snapshot was saved first, so this can be undone. Reload her to be sure.");
    renderSelfedit();
  }));
  wire("shadowSaveBtn", shadowCompose);
  wire("shadowCopyBtn", shadowCopyLast);
  wire("shadowShareBtn", shadowShareLast);
  wire("shadowImportBtn", shadowImportReply);
  wire("gitPushBtn", gitPush);
  wire("gitSaveTokenBtn", saveGitToken);
  wire("gitClearTokenBtn", clearGitToken);
  wire("mvNewBtn", mvNewProject);
  wire("mvSaveBtn", mvSaveProject);
  wire("mvDeleteBtn", mvDeleteProject);
  wire("mvPreviewBtn", mvPreview);
  wire("mvStopBtn", () => { stopMvPlayback(); videoStatus("mv", "Stopped."); videoProgress("mv", ""); });
  wire("mvExportBtn", mvExport);
  wire("stNewBtn", stNewProject);
  wire("stSaveBtn", stSaveProject);
  wire("stDeleteBtn", stDeleteProject);
  wire("stSplitBtn", stSplitScenes);
  wire("stPreviewBtn", stPreview);
  wire("stStopBtn", () => { stopStPlayback(); videoStatus("story", "Stopped."); videoProgress("story", ""); });
  wire("stExportBtn", stExport);
  wire("picMakeBtn", makePicture);
  wire("picSaveBtn", savePicture);
  wire("itchioSaveBtn", saveItchioKey);
  wire("itchioClearBtn", clearItchioKey);
  wire("connRefreshBtn", renderConnections);
  wire("vm2NewBtn", vm2NewProject);
  wire("vm2SaveBtn", vm2SaveProject);
  wire("vm2DeleteBtn", vm2DeleteProject);
  wire("vm2PreviewBtn", vm2Preview);
  wire("vm2StopBtn", () => { stopVm2Playback(); vm2Status("Stopped."); vm2Progress(""); });
  wire("vm2ExportBtn", vm2Export);
  wire("vm2SaveKeyBtn", saveVm2Key);
  wire("vm2ClearKeyBtn", clearVm2Key);
  wire("mmPreviewBtn", mmPreview);
  wire("mmStopBtn", mmStop);
  wire("mmSaveBtn", mmSaveLoop);
  wire("mmSaveKeyBtn", saveMmKey);
  wire("mmClearKeyBtn", clearMmKey);
  wire("anNewBtn", anNewProject);
  wire("anSaveBtn", anSaveProject);
  wire("anDeleteBtn", anDeleteProject);
  wire("anAddSceneBtn", anAddScene);
  wire("anPreviewBtn", anPreview);
  wire("anStopBtn", () => { stopAnPlayback(); anStatus("Stopped."); anProgress(""); });
  wire("anExportBtn", anExport);
  if (root) root.addEventListener("input", (e) => {
    const t = e.target;
    if (t && t.id === "toolboxSearch") renderToolbox(t.value);
    if (t && t.id === "mmBpm") { const v = $("mmBpmVal"); if (v) v.textContent = t.value + " BPM"; }
  });
  if (root) root.addEventListener("change", (e) => {
    const t = e.target;
    if (!t) return;
    if (t.id === "mvProjectPick") { if (t.value) mvLoadProject(t.value); return; }
    if (t.id === "vm2ProjectPick") { if (t.value) vm2LoadProject(t.value); return; }
    if (t.id === "anProjectPick") { if (t.value) anLoadProject(t.value); return; }
    if (t.id === "anMusicPick") {
      if (!anProject) anProject = toolsNewAnimProject();
      anProject.musicFileId = t.value || null;
      anProject.musicName = t.value ? (t.options[t.selectedIndex] ? t.options[t.selectedIndex].textContent : "") : "";
      refreshAnMusicPick();
      return;
    }
    if (t.id === "anMusicUpload") { if (t.files && t.files[0]) anUploadMusic(t.files[0]); return; }
    if (t.id === "seApprovalFile" && t.files && t.files[0]) {
      t.files[0].text().then((txt) => { const el = $("seApprovalText"); if (el) el.value = txt; seImportApproval(); }).catch(() => seStatus("That approval file could not be read."));
      return;
    }
    if (t.id === "shadowReplyFile" && t.files && t.files[0]) {
      t.files[0].text().then((txt) => { const el = $("shadowReplyText"); if (el) el.value = txt; shadowImportReply(); }).catch(() => shadowStatus("That reply file could not be read."));
      return;
    }
    const vmBox = t.closest ? t.closest("[data-vm-img]") : null;
    if (vmBox || (t.getAttribute && t.getAttribute("data-vm-img"))) {
      const id = t.getAttribute("data-vm-img");
      if (!vm2Project) vm2Project = vm2NewClip();
      vm2Project.imageIds = Array.isArray(vm2Project.imageIds) ? vm2Project.imageIds : [];
      if (t.checked) { if (!vm2Project.imageIds.includes(id)) vm2Project.imageIds.push(id); }
      else vm2Project.imageIds = vm2Project.imageIds.filter((x) => x !== id);
      return;
    }
    if (t.id === "mvSongPick") {
      if (!mvProject) mvProject = toolsNewMVProject();
      mvProject.songFileId = t.value || null;
      mvProject.songName = t.value ? (t.options[t.selectedIndex] ? t.options[t.selectedIndex].textContent : "") : "";
      const nameEl = $("mvSongName");
      if (nameEl) nameEl.textContent = mvProject.songName ? "Song: " + mvProject.songName : "No song picked yet.";
      return;
    }
    if (t.id === "mvSongUpload") { if (t.files && t.files[0]) mvUploadSong(t.files[0]); return; }
    if (t.id === "stProjectPick") { if (t.value) stLoadProject(t.value); return; }
    if (t.id === "stMusicPick") {
      if (!stProject) stProject = toolsNewStoryProject();
      stProject.musicFileId = t.value || null;
      stProject.musicName = t.value ? (t.options[t.selectedIndex] ? t.options[t.selectedIndex].textContent : "") : "";
      refreshStMusicPick();
      return;
    }
    if (t.id === "stMusicUpload") { if (t.files && t.files[0]) stUploadMusic(t.files[0]); return; }
    const imgBox = t.closest ? t.closest("[data-mv-img]") : null;
    if (imgBox || (t.getAttribute && t.getAttribute("data-mv-img"))) {
      const id = t.getAttribute("data-mv-img");
      if (!mvProject) mvProject = toolsNewMVProject();
      mvProject.imageIds = Array.isArray(mvProject.imageIds) ? mvProject.imageIds : [];
      if (t.checked) { if (!mvProject.imageIds.includes(id)) mvProject.imageIds.push(id); }
      else mvProject.imageIds = mvProject.imageIds.filter((x) => x !== id);
      return;
    }
    if (t.getAttribute) {
      const cap = t.getAttribute("data-st-cap");
      if (cap != null && stProject && stProject.scenes[Number(cap)]) { stProject.scenes[Number(cap)].caption = t.value; return; }
      const vis = t.getAttribute("data-st-vis");
      if (vis != null && stProject && stProject.scenes[Number(vis)]) { stProject.scenes[Number(vis)].visual = t.value; return; }
      const secs = t.getAttribute("data-st-secs");
      if (secs != null && stProject && stProject.scenes[Number(secs)]) { const v = Math.max(2, Math.min(30, Number(t.value) || 6)); stProject.scenes[Number(secs)].secs = v; return; }
      const voice = t.getAttribute("data-st-voice");
      if (voice != null && stProject && stProject.scenes[Number(voice)]) { stProject.scenes[Number(voice)].voice = !!t.checked; return; }
      const anVis = t.getAttribute("data-an-vis");
      if (anVis != null && anProject && anProject.scenes[Number(anVis)]) { anProject.scenes[Number(anVis)].visual = t.value; return; }
      const anMotion = t.getAttribute("data-an-motion");
      if (anMotion != null && anProject && anProject.scenes[Number(anMotion)]) { anProject.scenes[Number(anMotion)].motion = t.value; return; }
      const anSecs = t.getAttribute("data-an-secs");
      if (anSecs != null && anProject && anProject.scenes[Number(anSecs)]) { const v = Math.max(2, Math.min(12, Number(t.value) || 6)); anProject.scenes[Number(anSecs)].secs = v; return; }
      const anCap = t.getAttribute("data-an-cap");
      if (anCap != null && anProject && anProject.scenes[Number(anCap)]) { anProject.scenes[Number(anCap)].caption = t.value; return; }
    }
  });
  if (root) root.addEventListener("click", (e) => {
    const anRem = e.target && e.target.closest ? e.target.closest("[data-an-remove]") : null;
    if (anRem) {
      const i = Number(anRem.getAttribute("data-an-remove"));
      if (anProject && anProject.scenes[i]) { anProject.scenes.splice(i, 1); anRenderScenes(); anStatus("Scene removed."); }
      return;
    }
    const sndP = e.target && e.target.closest ? e.target.closest("[data-sound-preview]") : null;
    if (sndP) { previewSound(sndP.getAttribute("data-sound-preview")); return; }
    const sndS = e.target && e.target.closest ? e.target.closest("[data-sound-save]") : null;
    if (sndS) { saveSound(sndS.getAttribute("data-sound-save")); return; }
    const tb = e.target && e.target.closest ? e.target.closest("[data-toolbox-open]") : null;
    if (tb) {
      const kind = tb.getAttribute("data-toolbox-kind");
      const target = tb.getAttribute("data-toolbox-open");
      if (kind === "tool") openSkill(target);
      else if (kind === "panel" && d.openPanel) d.openPanel(target);
      return;
    }
    const inc = e.target && e.target.closest ? e.target.closest("[data-income-open]") : null;
    if (inc) { if (d.openStudioProject) d.openStudioProject(inc.getAttribute("data-income-open")); return; }
    const seAp = e.target && e.target.closest ? e.target.closest("[data-se-approve]") : null;
    if (seAp) {
      const store = seLoad();
      const p = (store.proposals || []).find((x) => x.id === seAp.getAttribute("data-se-approve"));
      if (p) pinGate(() => seApplyWithApproval(p, { by: "tony", pinVerified: true, proposalHash: p.hash }));
      return;
    }
    const seEx = e.target && e.target.closest ? e.target.closest("[data-se-export]") : null;
    if (seEx) {
      const store = seLoad();
      const p = (store.proposals || []).find((x) => x.id === seEx.getAttribute("data-se-export"));
      if (p) {
        const name = "aimmianna-proposal-" + p.id + ".txt";
        d.downloadJson(name, buildProposalPackageText(p));
        seStatus("Proposal package saved as " + name + " — bring it to Muse, or use Ask Shadow to approve and Tony carries it in the mailbox.");
      }
      return;
    }
    const seSh = e.target && e.target.closest ? e.target.closest("[data-se-shadow]") : null;
    if (seSh) {
      const store = seLoad();
      const p = (store.proposals || []).find((x) => x.id === seSh.getAttribute("data-se-shadow"));
      if (p) {
        openSkill("shadow");
        const subj = $("shadowSubject"); if (subj) subj.value = "Please approve my self-code proposal: " + p.title;
        const bodyEl = $("shadowBody"); if (bodyEl) bodyEl.value = "Shadow, I wrote a change to my own code and I need your approval before it can apply.\n\n" + proposalPlainSummary(p) + "\n\nThe full proposal package is attached below. If it is right, please reply with the approval block for this exact hash. If it is not right, tell me what to fix.";
        const pick = $("shadowProposalPick"); if (pick) pick.value = p.id;
        shadowStatus("Proposal attached — tap Save message, then send it to Shadow in chat.");
      }
      return;
    }
    const seRb = e.target && e.target.closest ? e.target.closest("[data-se-rollback]") : null;
    if (seRb) {
      pinGate(async () => {
        const store = seLoad();
        const res = rollbackToSnapshot(store, seRb.getAttribute("data-se-rollback"));
        if (!res.ok) { seStatus(res.error); return; }
        await seSave(store);
        seStatus("Rolled back to \"" + res.snapshot.label + "\". Reload her to run the restored code.");
        renderSelfedit();
      });
      return;
    }
    const shSent = e.target && e.target.closest ? e.target.closest("[data-shadow-sent]") : null;
    if (shSent) {
      const thread = loadShadowThread(localStorage);
      const res = markMessageSent(thread, shSent.getAttribute("data-shadow-sent"));
      if (res.ok) { saveShadowThread(localStorage, thread); renderShadow(); shadowStatus("Marked sent — Shadow's reply will come back through Tony into this thread."); }
      return;
    }
    const open = e.target && e.target.closest ? e.target.closest("[data-tool-open]") : null;
    if (open) { openSkill(open.getAttribute("data-tool-open")); return; }
    const back = e.target && e.target.closest ? e.target.closest("[data-tool-back]") : null;
    if (back) showList();
  });

  return {
    render, openSkill, prefillMarket, refreshTestFiles, renderMaint, runHealth,
    // 2.4.92: Fedora dev home + self-edit gate + Shadow mailbox hooks
    // for app.js (Studio dev-home saves, brain tools, backup).
    bridgeState: () => bridgeState,
    checkBridge,
    saveToFedora,
    renderDevices, renderSelfedit, renderShadow,
    shadowDraft,
    selfeditStore: () => seLoad(),
  };
}
