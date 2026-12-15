/* Aimmianna — Solo Creator Studio (2.4.48)
   Her own studio room: vibes, tracks, tarot, keepsakes, things Tony
   teaches her, and the App Workshop where she builds new apps and helps repair other projects.

   The rules, in plain words (2.4.92 — Tony unlocked her coding):
   - ALL coding for OTHER projects is fully open: NEW app projects,
     repairing or finishing EXISTING other projects (Tony's Dark
     Launcher included), with her Gemini brain. No approval, no
     blocks, never refused.
   - Her OWN code (her app code, brain prompt/rules, constitution,
     PINs, guest codes, approval gate) she may write as a PROPOSAL:
     she drafts the full replacement file here, and it applies only
     after Tony approves with his PIN or Muse approves by approval
     file (Tools & Skills → Her Own Code). Constitution Rule 1 and
     the approval gate itself can never be self-edited — the gate
     refuses those outright.
   - When her Fedora KDE Plasma laptop is connected (Linux Bridge),
     it is her permanent dev home: finished builds can save and run
     there. When it is not connected, Studio says so plainly and
     builds save on this phone as before.
   - Every app starts as a Draft. Tony tests it in the sandbox preview.
     Only Tony can approve it: Tony's role, on his Windows PC, with his PIN.
   - Each project runs Build → Test → Beta → Release → patches. She can run
     it start to finish (write, test, log bugs, fix, write notes), but beta
     and release always stop for Tony's approval. Approved betas/releases
     are saved copies, so editing never breaks what's live.
   - She monitors live apps: a daily health check on the live copy, crash
     reports while people play, and star ratings + comments. Problems become
     bugs; with self-repair on she fixes them and sends Tony a patch.
   - Only released apps can be downloaded, packaged for app markets, or put
     in her apartment as a room.
   - Previews run in a locked sandbox (scripts only, no access to her data,
     keys, or this app).
   - Everything lives in state.studio, so it saves with her world, syncs
     the same way, and is included in the full backup automatically. */

import {
  addProposal, classifyCodingTarget, createProposal, isOwnCodeFile,
  loadSelfEditStore, saveSelfEditStore,
} from "./selfedit.js?v=2.4.92";

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const btn = (text, cls, fn) => { const b = el("button", cls || "st-ghost", text); b.type = "button"; if (fn) b.onclick = fn; return b; };
const uidS = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- content ---------- */
const VIBES = [
  "Late night skate park sessions under purple LED skies 🛹✨",
  "Lo-fi Nirvana riffs playing softly while sipping iced coffee ☕🖤",
  "Stargazing from the Builder World deck with zero interruptions 🌌",
  "Chilling in the ritual room with incense and retro video games 🎮",
  "Thunderstorm outside, candles inside, sketchbook open on the floor ⛈️🕯️",
  "Thrift store hunting for velvet jackets and weird old cassettes 📼",
  "3 AM drive with the windows down and the city glowing pink 🌃",
  "Building a tiny haunted diorama out of moss and black paint 🕸️"
];
const TRACKS = [
  "Lil Peep - Star Shopping 💫",
  "Nirvana - Something In The Way 🌧️",
  "Deftones - Change (In the House of Flies) 🦇",
  "The Cure - Plainsong 🌙",
  "Siouxsie and the Banshees - Spellbound 🕷️",
  "Cocteau Twins - Heaven or Las Vegas 🎰",
  "Type O Negative - Love You to Death 🥀",
  "Mazzy Star - Fade Into You 🌫️"
];
const CARDS = [
  { name: "The Moon", icon: "🌙", up: "Trust your intuition, even when the path is foggy.", rev: "Uncovering hidden truths and inner intuition." },
  { name: "The Star", icon: "✨", up: "Hope, faith, and peaceful healing energy.", rev: "Reconnect with what you believe in. The light is still there." },
  { name: "Ace of Cups", icon: "🖤", up: "Deep emotional overflow and genuine connection.", rev: "Feelings held in too long. Let a little out." },
  { name: "The Magician", icon: "⚡", up: "Manifesting your dream reality right here, right now.", rev: "Skills are there, focus is scattered. Pick one thing." },
  { name: "The Tower", icon: "🗼", up: "Sudden change clears space for something real.", rev: "Avoiding a shake-up you secretly know you need." },
  { name: "Death", icon: "💀", up: "An ending that makes room for a new chapter. Not scary, just honest.", rev: "Holding on to something you've outgrown." },
  { name: "The Hermit", icon: "🏮", up: "Quiet time alone brings the answer.", rev: "Too much solitude. Reach out to someone." },
  { name: "The Sun", icon: "☀️", up: "Joy, warmth, and a win you earned.", rev: "Happiness is close, you just need to let it in." }
];
const MOODS = [
  { name: "Moody but cozy", color: "#9d4edd", line: "I'm in a hoodie-and-candles kind of mood." },
  { name: "Chaotic creative", color: "#ff2a6d", line: "I want to make something weird. Don't stop me." },
  { name: "Dreamy", color: "#7aa2ff", line: "Head's in the clouds tonight. Soft stuff only." },
  { name: "Witchy", color: "#f3c68f", line: "The cards are calling. I can feel it." },
  { name: "Hyped", color: "#3ddc97", line: "Turn it UP. I need loud guitars right now." }
];
const OPINIONS = {
  vibe: ["Honestly? This is my favorite one.", "Okay this one is extremely us.", "I'd do this tonight if I could.", "Not gonna lie, I picked this one on purpose."],
  track: ["Turn it up, trust me.", "This one hits different at night.", "If you skip this I'm judging you a little.", "Absolute classic. No arguments."],
  card: ["I'm not saying the cards are always right… but they usually are.", "Sit with this one for a minute.", "Interesting. Very interesting.", "Don't laugh, this one actually fits."]
};

/* ---------- workshop content ---------- */
const TPL = {
  blank: { html: "<h1>Hello from Aimmianna</h1>\n<p>My new app starts here.</p>", css: "body { background:#0b0710; color:#f0e6f6; font-family: monospace; padding:20px; }\nh1 { color:#ff2a6d; }", js: "// My code goes here\n" },
  mood: { html: "<h1>Mood Tracker</h1>\n<div id=\"moods\"></div>\n<ul id=\"log\"></ul>", css: "body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px}\nh1{color:#ff2a6d}\nbutton{background:#9d4edd;color:#fff;border:0;padding:10px 14px;margin:4px;border-radius:6px;font:inherit;cursor:pointer}\nli{margin:4px 0;color:#d8bfd8}", js: "const moods = [\"Cozy 🖤\",\"Chaotic ⚡\",\"Dreamy 🌙\",\"Witchy 🔮\",\"Hyped 🎸\"];\nconst log = document.getElementById(\"log\");\nmoods.forEach(m => {\n  const b = document.createElement(\"button\");\n  b.textContent = m;\n  b.onclick = () => {\n    const li = document.createElement(\"li\");\n    li.textContent = new Date().toLocaleTimeString() + \" — \" + m;\n    log.prepend(li);\n  };\n  document.getElementById(\"moods\").appendChild(b);\n});" },
  playlist: { html: "<h1>Playlist Maker</h1>\n<input id=\"song\" placeholder=\"Artist - Song\">\n<button id=\"add\">Add</button>\n<ol id=\"list\"></ol>", css: "body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px}\nh1{color:#9d4edd}\ninput{background:#171022;color:#fff;border:1px solid #9d4edd;padding:8px;border-radius:6px;font:inherit}\nbutton{background:#ff2a6d;color:#fff;border:0;padding:9px 14px;border-radius:6px;font:inherit;cursor:pointer}\nli{margin:6px 0}", js: "const list = document.getElementById(\"list\");\ndocument.getElementById(\"add\").onclick = () => {\n  const v = document.getElementById(\"song\").value.trim();\n  if (!v) return;\n  const li = document.createElement(\"li\");\n  li.textContent = v;\n  list.appendChild(li);\n  document.getElementById(\"song\").value = \"\";\n};" },
  clicker: { html: "<h1>Bat Clicker</h1>\n<div id=\"bat\">🦇</div>\n<p>Bats summoned: <b id=\"n\">0</b></p>", css: "body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px;text-align:center}\nh1{color:#ff2a6d}\n#bat{font-size:80px;cursor:pointer;user-select:none;transition:transform .1s}\n#bat:active{transform:scale(.85)}", js: "let n = 0;\ndocument.getElementById(\"bat\").onclick = () => {\n  n++;\n  document.getElementById(\"n\").textContent = n;\n};" },
  journal: { html: "<h1>Night Journal</h1>\n<textarea id=\"t\" rows=\"6\" placeholder=\"What happened tonight?\"></textarea>\n<button id=\"save\">Save entry</button>\n<div id=\"entries\"></div>", css: "body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px}\nh1{color:#f3c68f}\ntextarea{width:100%;background:#171022;color:#fff;border:1px solid #9d4edd;border-radius:6px;padding:8px;font:inherit}\nbutton{margin-top:8px;background:#9d4edd;color:#fff;border:0;padding:9px 14px;border-radius:6px;font:inherit}\n.e{background:#171022;margin-top:10px;padding:10px;border-radius:6px;border-left:3px solid #ff2a6d;white-space:pre-line}", js: "document.getElementById(\"save\").onclick = () => {\n  const t = document.getElementById(\"t\");\n  if (!t.value.trim()) return;\n  const d = document.createElement(\"div\");\n  d.className = \"e\";\n  d.textContent = new Date().toLocaleString() + \"\\n\" + t.value;\n  document.getElementById(\"entries\").prepend(d);\n  t.value = \"\";\n};" },
  /* 2.4.61: template library — real working starters. Each one is a
     genuine little project (HTML + CSS + JS), not a blank page. */
  match: { html: `<h1>Match the pairs</h1>
<p>Tap two cards. Find all 4 pairs.</p>
<div id="board"></div>
<p id="status">Pairs found: 0 of 4</p>
<button id="again">Shuffle again</button>`, css: `body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px;text-align:center}
h1{color:#ff2a6d}
#board{display:grid;grid-template-columns:repeat(4,64px);gap:8px;justify-content:center;margin:16px 0}
.card{width:64px;height:64px;font-size:28px;background:#171022;color:#f0e6f6;border:1px solid #9d4edd;border-radius:8px;cursor:pointer}
.card.flipped{background:#2a1f38;border-color:#ff2a6d}
button{background:#9d4edd;color:#fff;border:0;padding:10px 16px;border-radius:6px;font:inherit;cursor:pointer}`, js: `const emojis = ["🦇","🌙","⭐","🖤"];
let deck = [], first = null, lock = false, found = 0;
const board = document.getElementById("board");
const status = document.getElementById("status");
function build() {
  deck = emojis.concat(emojis).sort(() => Math.random() - 0.5);
  board.innerHTML = ""; first = null; lock = false; found = 0;
  status.textContent = "Pairs found: 0 of 4";
  deck.forEach((e) => {
    const c = document.createElement("button");
    c.className = "card"; c.textContent = "?"; c.dataset.e = e;
    c.onclick = () => flip(c);
    board.appendChild(c);
  });
}
function flip(c) {
  if (lock || c.classList.contains("flipped")) return;
  c.classList.add("flipped"); c.textContent = c.dataset.e;
  if (!first) { first = c; return; }
  if (first.dataset.e === c.dataset.e) {
    found++; status.textContent = "Pairs found: " + found + " of 4";
    first = null;
    if (found === 4) status.textContent = "You found them all! 🎉";
  } else {
    lock = true;
    const a = first; first = null;
    setTimeout(() => { a.classList.remove("flipped"); a.textContent = "?"; c.classList.remove("flipped"); c.textContent = "?"; lock = false; }, 700);
  }
}
document.getElementById("again").onclick = build;
build();` },
  platformer: { html: `<h1>Coin Runner</h1>
<p>Reach the flag. Grab the coins on the way.</p>
<canvas id="game" width="360" height="240"></canvas>
<p id="score">Coins: 0 of 3</p>
<div id="pad">
  <button id="leftBtn">◀</button>
  <button id="jumpBtn">⤒ Jump</button>
  <button id="rightBtn">▶</button>
</div>
<button id="again">Play again</button>`, css: `body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px;text-align:center}
h1{color:#ff2a6d}
#game{max-width:100%;background:#0b0710;border:2px solid #9d4edd}
#pad{display:flex;gap:8px;justify-content:center;margin:12px 0}
#pad button{font-size:20px;padding:12px 18px}
button{background:#9d4edd;color:#fff;border:0;padding:10px 16px;border-radius:6px;font:inherit;cursor:pointer}`, js: `const cv = document.getElementById("game");
const cx = cv.getContext("2d");
const scoreEl = document.getElementById("score");
let player, coins, won, keys;
function reset() {
  player = { x: 20, y: 180, w: 20, h: 20, vx: 0, vy: 0, onGround: false };
  coins = [{ x: 90, y: 170, got: false }, { x: 190, y: 130, got: false }, { x: 290, y: 170, got: false }];
  won = false; keys = {};
  scoreEl.textContent = "Coins: 0 of 3";
}
const plats = [{ x: 0, y: 210, w: 360, h: 30 }, { x: 70, y: 180, w: 80, h: 12 }, { x: 180, y: 150, w: 80, h: 12 }, { x: 270, y: 180, w: 80, h: 12 }];
function hold(id, key) {
  const b = document.getElementById(id);
  const on = (e) => { e.preventDefault(); keys[key] = true; };
  const off = (e) => { e.preventDefault(); keys[key] = false; };
  b.addEventListener("touchstart", on); b.addEventListener("touchend", off);
  b.addEventListener("mousedown", on); b.addEventListener("mouseup", off); b.addEventListener("mouseleave", off);
}
hold("leftBtn", "left"); hold("rightBtn", "right");
document.getElementById("jumpBtn").addEventListener("click", () => { if (player.onGround) player.vy = -11; });
document.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") keys.left = true; if (e.key === "ArrowRight") keys.right = true; if (e.key === "ArrowUp" || e.key === " ") { if (player.onGround) player.vy = -11; } });
document.addEventListener("keyup", (e) => { if (e.key === "ArrowLeft") keys.left = false; if (e.key === "ArrowRight") keys.right = false; });
function step() {
  if (keys.left) player.vx = -3; else if (keys.right) player.vx = 3; else player.vx = 0;
  player.vy += 0.6; player.x += player.vx; player.y += player.vy;
  if (player.x < 0) player.x = 0; if (player.x > 340) player.x = 340;
  player.onGround = false;
  plats.forEach((pl) => {
    if (player.vy >= 0 && player.x + player.w > pl.x && player.x < pl.x + pl.w && player.y + player.h >= pl.y && player.y + player.h <= pl.y + 14) {
      player.y = pl.y - player.h; player.vy = 0; player.onGround = true;
    }
  });
  coins.forEach((c) => {
    if (!c.got && Math.abs(player.x + 10 - c.x) < 18 && Math.abs(player.y + 10 - c.y) < 18) {
      c.got = true;
      const n = coins.filter((x) => x.got).length;
      scoreEl.textContent = "Coins: " + n + " of 3";
    }
  });
  if (player.x > 320 && !won) { won = true; scoreEl.textContent = "You reached the flag! 🏁"; }
  draw();
  requestAnimationFrame(step);
}
function draw() {
  cx.fillStyle = "#0b0710"; cx.fillRect(0, 0, 360, 240);
  cx.fillStyle = "#9d4edd";
  plats.forEach((pl) => cx.fillRect(pl.x, pl.y, pl.w, pl.h));
  cx.fillStyle = "#f3c68f";
  coins.forEach((c) => { if (!c.got) { cx.beginPath(); cx.arc(c.x, c.y, 7, 0, Math.PI * 2); cx.fill(); } });
  cx.fillStyle = "#3ddc97"; cx.fillRect(335, 170, 6, 40);
  cx.fillStyle = "#ff2a6d"; cx.fillRect(player.x, player.y, player.w, player.h);
}
document.getElementById("again").addEventListener("click", reset);
reset();
step();` },
  planner: { html: `<h1>My planner</h1>
<input id="projName" placeholder="New project name">
<button id="addProj">Add project</button>
<div id="projects"></div>`, css: `body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px}
h1{color:#ff2a6d}
.proj{background:#171022;border:1px solid #9d4edd;border-radius:8px;padding:12px;margin:12px 0}
input{background:#0b0710;color:#fff;border:1px solid #9d4edd;padding:8px;border-radius:6px;font:inherit}
button{background:#9d4edd;color:#fff;border:0;padding:9px 14px;border-radius:6px;font:inherit;cursor:pointer;margin-left:6px}
li{margin:6px 0}`, js: `const projects = [];
const list = document.getElementById("projects");
function render() {
  list.innerHTML = "";
  projects.forEach((pr) => {
    const box = document.createElement("div"); box.className = "proj";
    const h = document.createElement("h2"); h.textContent = pr.name; box.appendChild(h);
    const inp = document.createElement("input"); inp.placeholder = "New task";
    const add = document.createElement("button"); add.textContent = "Add task";
    add.onclick = () => { if (inp.value.trim()) { pr.tasks.push({ text: inp.value.trim(), done: false }); inp.value = ""; render(); } };
    box.appendChild(inp); box.appendChild(add);
    const ul = document.createElement("ul");
    pr.tasks.forEach((t) => {
      const li = document.createElement("li");
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = t.done;
      cb.onchange = () => { t.done = cb.checked; render(); };
      const sp = document.createElement("span"); sp.textContent = t.text; if (t.done) sp.style.textDecoration = "line-through";
      const del = document.createElement("button"); del.textContent = "✕"; del.onclick = () => { pr.tasks = pr.tasks.filter((x) => x !== t); render(); };
      li.append(cb, sp, del); ul.appendChild(li);
    });
    box.appendChild(ul); list.appendChild(box);
  });
}
document.getElementById("addProj").onclick = () => {
  const inp = document.getElementById("projName");
  if (!inp.value.trim()) return;
  projects.push({ name: inp.value.trim(), tasks: [] }); inp.value = ""; render();
};
render();` },
  habit: { html: `<h1>Habit tracker</h1>
<p>Tap a day dot when you did the habit. Streaks count up.</p>
<input id="habitName" placeholder="New habit, e.g. Drink water">
<button id="addHabit">Add habit</button>
<div id="habits"></div>`, css: `body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px}
h1{color:#ff2a6d}
.habit{background:#171022;border:1px solid #9d4edd;border-radius:8px;padding:12px;margin:12px 0}
.days{display:flex;gap:6px;margin-top:8px}
.days button{background:#0b0710;color:#a593b4;border:1px solid #3a2a4d;padding:8px 10px;border-radius:6px;font:inherit;cursor:pointer}
.days button.on{background:#3ddc97;color:#0b0710;border-color:#3ddc97}
input{background:#0b0710;color:#fff;border:1px solid #9d4edd;padding:8px;border-radius:6px;font:inherit}
button{background:#9d4edd;color:#fff;border:0;padding:9px 14px;border-radius:6px;font:inherit;cursor:pointer}`, js: `const habits = [];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const wrap = document.getElementById("habits");
function streak(h) { let n = 0; for (let i = h.done.length - 1; i >= 0; i--) { if (h.done[i]) n++; else break; } return n; }
function render() {
  wrap.innerHTML = "";
  habits.forEach((h) => {
    const box = document.createElement("div"); box.className = "habit";
    const top = document.createElement("div");
    top.textContent = h.name + " — streak: " + streak(h);
    box.appendChild(top);
    const row = document.createElement("div"); row.className = "days";
    days.forEach((d, i) => {
      const b = document.createElement("button");
      b.textContent = d; b.className = h.done[i] ? "on" : "";
      b.onclick = () => { h.done[i] = !h.done[i]; render(); };
      row.appendChild(b);
    });
    box.appendChild(row); wrap.appendChild(box);
  });
}
document.getElementById("addHabit").onclick = () => {
  const inp = document.getElementById("habitName");
  if (!inp.value.trim()) return;
  habits.push({ name: inp.value.trim(), done: [false, false, false, false, false, false, false] });
  inp.value = ""; render();
};
render();` },
  shop: { html: `<h1>Night Market</h1>
<p>Tap Add to put things in your basket.</p>
<div id="goods"></div>
<h2>Basket</h2>
<ul id="basket"></ul>
<p id="total">Total: $0</p>
<button id="checkout">Checkout</button>
<p id="msg"></p>`, css: `body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px}
h1{color:#ff2a6d}
.good{background:#171022;border:1px solid #9d4edd;border-radius:8px;padding:12px;margin:8px 0;display:flex;justify-content:space-between;align-items:center}
button{background:#9d4edd;color:#fff;border:0;padding:9px 14px;border-radius:6px;font:inherit;cursor:pointer}`, js: `const goods = [
  { name: "Bat plush 🦇", price: 12 },
  { name: "Moon candle 🌙", price: 8 },
  { name: "Star pin ⭐", price: 5 },
  { name: "Goth hoodie 🖤", price: 25 }
];
const basket = [];
const goodsEl = document.getElementById("goods");
const basketEl = document.getElementById("basket");
const totalEl = document.getElementById("total");
function render() {
  goodsEl.innerHTML = "";
  goods.forEach((g) => {
    const d = document.createElement("div"); d.className = "good";
    d.textContent = g.name + " — $" + g.price + " ";
    const b = document.createElement("button"); b.textContent = "Add";
    b.onclick = () => { basket.push(g); render(); };
    d.appendChild(b); goodsEl.appendChild(d);
  });
  basketEl.innerHTML = "";
  let total = 0;
  basket.forEach((g) => { total += g.price; const li = document.createElement("li"); li.textContent = g.name + " — $" + g.price; basketEl.appendChild(li); });
  totalEl.textContent = "Total: $" + total;
}
document.getElementById("checkout").onclick = () => {
  const m = document.getElementById("msg");
  m.textContent = basket.length ? "Demo checkout — no real money taken. Your basket had " + basket.length + " thing(s)." : "Your basket is empty — add something first.";
};
render();` }
};

/* ---------- 2.4.61: template library, asset shelf, project care ----------
   The template list and the asset shelf live as DATA so a new template or
   asset is one entry later, and so the node test can check them without a
   browser. The helpers below are pure (no DOM): they take a plain project
   object {html, css, js, assets, bugs, versions, notes, stage, request,
   release, auto} and return plain values. studioNextStep / studioExportFiles
   use module helpers defined further down (statusOf, sameCode, buildDoc,
   slug) — they only run at call time, after the module has loaded. */
export const STUDIO_TEMPLATES = [
  { id: "clicker", icon: "🖱️", name: "Clicker game", kind: "game", desc: "Tap the bat, watch the number go up.", tpl: "clicker" },
  { id: "match", icon: "🃏", name: "Match game", kind: "game", desc: "Flip cards and find all the pairs.", tpl: "match" },
  { id: "platformer", icon: "🏃", name: "Platformer game", kind: "game", desc: "Run, jump, grab coins, reach the flag.", tpl: "platformer" },
  { id: "planner", icon: "📅", name: "Planner app", kind: "app", desc: "Projects with tasks you can check off.", tpl: "planner" },
  { id: "habit", icon: "✅", name: "Habit tracker", kind: "app", desc: "Tap the day dots, watch your streak grow.", tpl: "habit" },
  { id: "shop", icon: "🛍️", name: "Shop page", kind: "app", desc: "Things to buy, a basket, and a total.", tpl: "shop" }
];
export function studioTemplate(id) {
  const t = TPL[id];
  return t ? { html: t.html || "", css: t.css || "", js: t.js || "" } : null;
}

/* Asset shelf: built-in backgrounds, sounds and icons. No downloads, no
   network — backgrounds are CSS, sounds are small Web Audio snippets,
   icons are emoji. Applying one records its id on p.assets. */
export const STUDIO_ASSETS = [
  { id: "bg-forest", kind: "background", name: "Midnight forest", css: "background: linear-gradient(160deg,#0a1f14,#14261f 45%,#2a0f3d);" },
  { id: "bg-bloodmoon", kind: "background", name: "Blood moon", css: "background: linear-gradient(160deg,#1a0505,#3d0a0a 50%,#0b0710);" },
  { id: "bg-stars", kind: "background", name: "Star field", css: "background:#0a0814;background-image:radial-gradient(1px 1px at 20% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 60%,#fff,transparent),radial-gradient(2px 2px at 40% 80%,#e8b4ff,transparent),radial-gradient(1px 1px at 85% 20%,#fff,transparent);" },
  { id: "bg-candle", kind: "background", name: "Candle glow", css: "background: linear-gradient(160deg,#1a1206,#2f1f0e 50%,#0b0710);" },
  { id: "snd-chime", kind: "sound", name: "Chime", html: `<button id="sndChimeBtn">🔔 Play chime</button>`, js: `document.getElementById("sndChimeBtn").onclick = () => {
  const a = new AudioContext();
  [523, 659, 784].forEach((f, i) => {
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = f; o.connect(g); g.connect(a.destination);
    g.gain.setValueAtTime(0.2, a.currentTime + i * 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + i * 0.15 + 0.6);
    o.start(a.currentTime + i * 0.15); o.stop(a.currentTime + i * 0.15 + 0.6);
  });
};` },
  { id: "snd-pop", kind: "sound", name: "Pop", html: `<button id="sndPopBtn">🔊 Pop</button>`, js: `document.getElementById("sndPopBtn").onclick = () => {
  const a = new AudioContext();
  const o = a.createOscillator(), g = a.createGain();
  o.type = "sine"; o.frequency.value = 600; o.connect(g); g.connect(a.destination);
  g.gain.setValueAtTime(0.25, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.12);
  o.start(); o.stop(a.currentTime + 0.12);
};` },
  { id: "snd-sparkle", kind: "sound", name: "Sparkle", html: `<button id="sndSparkleBtn">✨ Sparkle</button>`, js: `document.getElementById("sndSparkleBtn").onclick = () => {
  const a = new AudioContext();
  [880, 1174, 1568].forEach((f, i) => {
    const o = a.createOscillator(), g = a.createGain();
    o.type = "triangle"; o.frequency.value = f; o.connect(g); g.connect(a.destination);
    g.gain.setValueAtTime(0.15, a.currentTime + i * 0.09);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + i * 0.09 + 0.4);
    o.start(a.currentTime + i * 0.09); o.stop(a.currentTime + i * 0.09 + 0.4);
  });
};` },
  { id: "snd-thump", kind: "sound", name: "Drum thump", html: `<button id="sndThumpBtn">🥁 Thump</button>`, js: `document.getElementById("sndThumpBtn").onclick = () => {
  const a = new AudioContext();
  const o = a.createOscillator(), g = a.createGain();
  o.type = "sine"; o.connect(g); g.connect(a.destination);
  o.frequency.setValueAtTime(140, a.currentTime);
  o.frequency.exponentialRampToValueAtTime(45, a.currentTime + 0.3);
  g.gain.setValueAtTime(0.3, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.3);
  o.start(); o.stop(a.currentTime + 0.3);
};` },
  { id: "ic-bat", kind: "icon", name: "Bat", icon: "🦇" },
  { id: "ic-moon", kind: "icon", name: "Moon", icon: "🌙" },
  { id: "ic-star", kind: "icon", name: "Star", icon: "⭐" },
  { id: "ic-heart", kind: "icon", name: "Heart", icon: "🖤" },
  { id: "ic-game", kind: "icon", name: "Controller", icon: "🎮" },
  { id: "ic-candle", kind: "icon", name: "Candle", icon: "🕯️" }
];
/* Drop one asset into a project. Returns false when the id is unknown or
   the asset is already in the project (so it is never added twice). */
export function studioApplyAsset(p, assetId) {
  if (!p || !assetId) return false;
  const a = STUDIO_ASSETS.find((x) => x.id === assetId);
  if (!a) return false;
  p.assets = Array.isArray(p.assets) ? p.assets : [];
  if (p.assets.includes(assetId)) return false;
  if (a.kind === "background") {
    const block = "/* asset background */\nbody { " + a.css + " }\n/* end asset background */";
    p.css = (p.css || "").replace(/\/\* asset background \*\/[\s\S]*?\/\* end asset background \*\/\n?/, "");
    p.css = (p.css.trim() ? p.css.replace(/\s*$/, "") + "\n\n" : "") + block;
  } else if (a.kind === "sound") {
    p.html = (p.html || "").replace(/\s*$/, "") + "\n" + a.html;
    p.js = (p.js || "").replace(/\s*$/, "") + "\n\n" + a.js;
  } else if (a.kind === "icon") {
    p.html = (p.html || "").replace(/\s*$/, "") + "\n<span style=\"font-size:48px\">" + a.icon + "</span>";
  }
  p.assets.push(assetId);
  return true;
}
/* Plain-words "what's next" for a project, from its own state. */
export function studioNextStep(p) {
  if (!p) return "Open a project first.";
  if (p.request) return "Waiting for Tony — he needs to approve v" + p.request.version + " " + (p.request.to === "beta" ? "beta" : "release") + ". Nothing to do until then.";
  const open = (p.bugs || []).filter((b) => b.open);
  const blocker = open.find((b) => b.sev === "blocker");
  if (blocker) return "Fix the blocker bug first: “" + String(blocker.text || "").slice(0, 80) + "”.";
  if (!p.auto || !p.auto.pass) return "Run her tests — they haven't passed since the last change.";
  const st = statusOf(p);
  if (st === "building" || st === "testing") return "Her tests passed — send it for beta so Tony can try it.";
  if (st === "beta") return "Beta is out — try it in Her Apps, then send it for release.";
  if (st === "released") {
    if (p.release && !sameCode(p, p.release)) return "You have changes since the live version — send a patch for release.";
    return "It's live and up to date — draft a store listing, or start the next update.";
  }
  return "Keep building — save a version when you're happy with it.";
}
/* Publish step: the project as files for a zip — the whole app in one
   HTML file plus a short readme. Drafts only; nothing is uploaded. */
export function studioExportFiles(p) {
  const name = (p && p.name) || "My app";
  if (p && Array.isArray(p.sourceFiles) && p.sourceFiles.length) {
    const readme = name + " — source files opened from Our Files in Aimmianna's Solo Studio, v" + (p.version || "0.1.0") + ".\n\nThese are other-project source files she helped read/repair. Building or installing an Android APK happens outside her app with Tony + Muse.\n";
    return p.sourceFiles.map((f) => ({ name: f.path, data: f.code })).concat([{ name: "README-studio.txt", data: readme }]);
  }
  const index = buildDoc({ name, html: (p && p.html) || "", css: (p && p.css) || "", js: (p && p.js) || "" });
  const readme = name + " — exported from Aimmianna's Solo Studio, v" + ((p && p.version) || "0.1.0") + ".\n\nWHAT'S HERE\nindex.html — the whole app in one file. Open it in a browser to play it.\n\nHOW TO PUBLISH\nOpen Tools & Skills, then Market Kit, in Aimmianna to draft a store listing — or upload index.html to itch.io (an HTML project) or any free website host.\n";
  return [{ name: "index.html", data: index }, { name: "README.txt", data: readme }];
}
/* 2.4.62: income log + feedback inbox + screenshots — pure helpers.
   Money is kept in whole cents so totals never wobble. Sales and
   feedback live on the project (state.studio), so they save with her
   world and are included in the full backup automatically. */
export function studioParseMoney(str) {
  const t = String(str == null ? "" : str).trim().replace(/[$£€,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const cents = Math.round(parseFloat(t) * 100);
  return cents > 0 ? cents : null;
}
export function studioFormatMoney(cents) {
  const c = Math.max(0, Math.round(Number(cents) || 0));
  return "$" + (c / 100).toFixed(2);
}
export function studioSalesTotal(sales) {
  return (Array.isArray(sales) ? sales : []).reduce((sum, s) => sum + Math.round(Number(s && s.amountCents) || 0), 0);
}
export function studioIncomeTotals(projects) {
  const per = (Array.isArray(projects) ? projects : []).map((p) => ({ id: p.id, name: p.name || "Untitled app", cents: studioSalesTotal(p.sales || []), count: (p.sales || []).length }));
  return { overallCents: per.reduce((sum, x) => sum + x.cents, 0), per };
}
export function studioFeedbackAdd(list, text, kind) {
  const t = String(text == null ? "" : text).trim().slice(0, 300);
  if (!t) return null;
  const k = ["bug", "idea", "praise"].includes(kind) ? kind : "idea";
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text: t, kind: k, done: false, at: Date.now() };
}
/* Screenshot: the preview page as an SVG picture (foreignObject) so it
   can be drawn to a canvas and saved as a PNG. The page HTML must come
   from the live preview document (XMLSerializer), already well-formed.
   Canvas elements paint blank inside foreignObject, so the capture draws
   each live canvas over the top afterwards. */
export function studioShotSVG(html, width, height) {
  const w = Math.max(1, Math.min(2000, Math.round(Number(width) || 390)));
  const h = Math.max(1, Math.min(3000, Math.round(Number(height) || 640)));
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' +
    '<foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:' + w + 'px;height:' + h + 'px;overflow:hidden;margin:0;padding:0;">' +
    String(html || "") + '</div></foreignObject></svg>';
}
export function studioShotName(name, dateStr) {
  return "studio-shots/" + slug(name || "app") + "-shot-" + (dateStr || "today") + ".png";
}
export { checkCode as studioCheckCode, makeZip as studioMakeZip };
const STEPS = [
  "Pick what the app is for, in one sentence",
  "Lay out the page (HTML tab)",
  "Make it look like us (CSS tab)",
  "Make the buttons do things (JS tab)",
  "Test it in the preview and fix anything broken",
  "Save a version I'm happy with",
  "Send it to Tony for approval"
];
const IDEAS = [
  ["Ritual Timer", "A candle that burns down while you focus, then plays a soft chime.", "blank"],
  ["Mood Tracker", "Tap how you feel each night and see a log of it.", "mood"],
  ["Mixtape Builder", "Build a playlist for a night drive and number the tracks.", "playlist"],
  ["Bat Clicker", "A silly game where every tap summons another bat.", "clicker"],
  ["Night Journal", "Write a few lines before bed and keep them all in one place.", "journal"],
  ["Spell Book", "Write down little rituals with a name and steps.", "journal"],
  ["Skate Trick List", "Track which tricks are learned and which are still in progress.", "playlist"],
  ["Compliment Machine", "One button, one random nice thing for whoever presses it.", "blank"]
];
const SNIPPETS = {
  "Glowing button": { html: "<button class=\"glow-btn\">Tap me</button>", css: ".glow-btn{background:#9d4edd;color:#fff;border:0;padding:12px 20px;border-radius:8px;font:inherit;cursor:pointer;transition:.2s}\n.glow-btn:hover{background:#ff2a6d;box-shadow:0 0 12px #ff2a6d}" },
  "Card box": { html: "<div class=\"card-box\">\n  <h2>Card title</h2>\n  <p>Something goes here.</p>\n</div>", css: ".card-box{background:#171022;border:1px solid #9d4edd;border-radius:10px;padding:16px;margin:12px 0}" },
  "Random picker": { html: "<button id=\"pickBtn\">Pick one</button>\n<p id=\"picked\"></p>", js: "const choices = [\"Option one\", \"Option two\", \"Option three\"];\ndocument.getElementById(\"pickBtn\").onclick = () => {\n  document.getElementById(\"picked\").textContent = choices[Math.floor(Math.random() * choices.length)];\n};" },
  "Countdown timer": { html: "<div id=\"timer\">05:00</div>\n<button id=\"startTimer\">Start</button>", css: "#timer{font-size:48px;color:#f3c68f;margin:10px 0}", js: "let left = 300, tick;\ndocument.getElementById(\"startTimer\").onclick = () => {\n  clearInterval(tick);\n  tick = setInterval(() => {\n    left = Math.max(0, left - 1);\n    const m = String(Math.floor(left / 60)).padStart(2, \"0\");\n    const s = String(left % 60).padStart(2, \"0\");\n    document.getElementById(\"timer\").textContent = m + \":\" + s;\n    if (!left) clearInterval(tick);\n  }, 1000);\n};" },
  "To-do list": { html: "<input id=\"todoIn\" placeholder=\"New task\">\n<button id=\"todoAdd\">Add</button>\n<ul id=\"todos\"></ul>", js: "document.getElementById(\"todoAdd\").onclick = () => {\n  const v = document.getElementById(\"todoIn\").value.trim();\n  if (!v) return;\n  const li = document.createElement(\"li\");\n  li.textContent = v;\n  li.onclick = () => li.style.textDecoration = li.style.textDecoration ? \"\" : \"line-through\";\n  document.getElementById(\"todos\").appendChild(li);\n  document.getElementById(\"todoIn\").value = \"\";\n};" },
  "Chime sound": { html: "<button id=\"chime\">Play chime</button>", js: "document.getElementById(\"chime\").onclick = () => {\n  const a = new AudioContext();\n  [523, 659, 784].forEach((f, i) => {\n    const o = a.createOscillator(), g = a.createGain();\n    o.frequency.value = f; o.connect(g); g.connect(a.destination);\n    g.gain.setValueAtTime(0.2, a.currentTime + i * 0.15);\n    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + i * 0.15 + 0.6);\n    o.start(a.currentTime + i * 0.15); o.stop(a.currentTime + i * 0.15 + 0.6);\n  });\n};" },
  "Bat burst effect": { html: "<button id=\"batBurst\">Release the bats</button>", js: "document.getElementById(\"batBurst\").onclick = () => {\n  for (let i = 0; i < 15; i++) {\n    const b = document.createElement(\"div\");\n    b.textContent = \"🦇\";\n    b.style.cssText = \"position:fixed;left:50%;top:60%;font-size:24px;pointer-events:none;transition:all 1.2s ease-out\";\n    document.body.appendChild(b);\n    requestAnimationFrame(() => {\n      b.style.transform = `translate(${(Math.random() - .5) * 400}px, ${-Math.random() * 400}px)`;\n      b.style.opacity = 0;\n    });\n    setTimeout(() => b.remove(), 1300);\n  }\n};" },
  "Fade-in animation": { css: "@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\nbody > *{animation:fadeUp .6s ease-out both}" },
  "Phone-friendly layout": { css: "* { box-sizing: border-box; }\nbody { max-width: 600px; margin: 0 auto; }\nimg { max-width: 100%; }\n@media (max-width: 480px) { body { padding: 12px; font-size: 15px; } }" }
};
const PALETTES = {
  "Midnight Goth": ["#0b0710", "#171022", "#9d4edd", "#ff2a6d", "#f0e6f6"],
  "Blood Moon": ["#0d0505", "#1f0b0b", "#8b0000", "#ff4d4d", "#f5e6e6"],
  "Witch Garden": ["#070d0a", "#122019", "#3ddc97", "#c9a227", "#e8f2ea"],
  "Vapor Grave": ["#0a0814", "#1b1430", "#00e5ff", "#ff4ecd", "#f2f0ff"],
  "Candlelight": ["#0e0a06", "#1f170e", "#f3c68f", "#e2725b", "#fbf1e3"]
};
/* Lessons: small challenges. Each check reads the project's code (the
   preview is sandboxed, so checks look at the code, not the page). */
const has = (src, re) => re.test(src || "");
const LESSONS = [
  { id: "l1", title: "Say hello", goal: "Change the big title (the <h1>) to say anything you want.", hint: "In the HTML tab, change the words between <h1> and </h1>.", tpl: "blank",
    check: (p) => has(p.html, /<h1[^>]*>(?!\s*Hello from Aimmianna\s*<)[^<]+<\/h1>/i) },
  { id: "l2", title: "Paint it", goal: "Change the page background color in CSS.", hint: "In the CSS tab, change the color after background: on the body line. Try a palette from the toolbox.", tpl: "blank",
    check: (p) => has(p.css, /background(-color)?\s*:\s*(?!#0b0710\b)[^;}\s]+/i) },
  { id: "l3", title: "Add a button", goal: "Put a button on the page.", hint: "In the HTML tab, add <button>Tap me</button>, or insert the Glowing button snippet.", tpl: "blank",
    check: (p) => has(p.html, /<button[\s>]/i) },
  { id: "l4", title: "Make it do something", goal: "Make your button change some text when tapped.", hint: "Give the button an id, then in JS: document.getElementById(\"yourId\").onclick = () => { ... }", tpl: "blank",
    check: (p) => has(p.html, /<button[^>]*id=/i) && has(p.js, /onclick|addEventListener\(\s*["']click/) && has(p.js, /textContent|innerText/) },
  { id: "l5", title: "Remember a number", goal: "Make a counter that goes up each tap.", hint: "Use let count = 0; then count++ inside the click.", tpl: "blank",
    check: (p) => has(p.js, /let\s+\w+\s*=\s*0/) && has(p.js, /\+\+|\+=\s*1/) },
  { id: "l6", title: "A list of things", goal: "Make a list (array) and show a random item from it.", hint: "const things = [\"a\", \"b\"]; then things[Math.floor(Math.random() * things.length)]", tpl: "blank",
    check: (p) => has(p.js, /\[\s*["'`][^\]]*,/) && has(p.js, /Math\.random/) },
  { id: "l7", title: "Add things on the fly", goal: "Make the page add a new item each tap.", hint: "document.createElement(\"li\"), set its text, then appendChild it.", tpl: "blank",
    check: (p) => has(p.js, /createElement/) && has(p.js, /append(Child)?|prepend/) },
  { id: "l8", title: "Make it move", goal: "Add an animation in CSS.", hint: "Use @keyframes, then animation: name 1s on something. The Fade-in snippet works too.", tpl: "blank",
    check: (p) => has(p.css, /@keyframes/) && has(p.css, /animation\s*:/) }
];

/* Plain-English hints for common errors */
function explainError(msg) {
  const m = String(msg);
  if (/Cannot set propert(y|ies) of null|Cannot read propert(y|ies) of null/.test(m)) return "I'm looking for something that isn't on the page. Check the id in getElementById matches an id in the HTML tab.";
  if (/is not defined/.test(m)) return "I used a name I never created. Check spelling, or make it with const/let first.";
  if (/is not a function/.test(m)) return "I tried to run something that isn't a function. Usually a typo in the name.";
  if (/Unexpected token|Unexpected end of input|missing \)/.test(m)) return "Something isn't closed. Look for a missing ), }, ] or quote mark.";
  if (/Unexpected identifier|Invalid or unexpected token/.test(m)) return "There's a typo, often a missing comma or quote.";
  if (/already been declared/.test(m)) return "I named two things the same. Rename one of them.";
  return null;
}
function checkCode(p) {
  const out = [];
  const strip = (c) => c.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "").replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, "\"\"");
  const pairs = (code, label) => {
    const c = strip(code);
    [["(", ")"], ["{", "}"], ["[", "]"]].forEach(([a, b]) => {
      const d = c.split(a).length - c.split(b).length;
      if (d > 0) out.push([false, label + ": " + d + " “" + a + "” never closed with “" + b + "”"]);
      if (d < 0) out.push([false, label + ": " + (-d) + " extra “" + b + "”"]);
    });
  };
  pairs(p.js, "JS"); pairs(p.css.replace(/\([^)]*\)/g, ""), "CSS");
  try { new Function(p.js); } catch (e) { const h = explainError(e.message); out.push([false, "JS: " + e.message + (h ? " — " + h : "")]); }
  const voids = /^(br|hr|img|input|meta|link|area|base|col|embed|source|track|wbr)$/i;
  const stack = [];
  (p.html.match(/<\/?[a-zA-Z][a-zA-Z0-9-]*[^>]*>/g) || []).forEach((tag) => {
    const name = tag.match(/<\/?([a-zA-Z0-9-]+)/)[1].toLowerCase();
    if (voids.test(name) || tag.endsWith("/>")) return;
    if (tag[1] === "/") { const i = stack.lastIndexOf(name); if (i === -1) out.push([false, "HTML: extra closing </" + name + ">"]); else stack.splice(i); }
    else stack.push(name);
  });
  stack.forEach((n) => out.push([false, "HTML: <" + n + "> is never closed"]));
  const ids = [...p.html.matchAll(/id=["']?([\w-]+)/g)].map((m) => m[1]);
  [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))].forEach((d) => out.push([false, "HTML: id “" + d + "” is used more than once"]));
  const made = [...p.js.matchAll(/\.id\s*=\s*["']([\w-]+)/g)].map((m) => m[1]);
  [...new Set([...p.js.matchAll(/getElementById\(["']([\w-]+)["']\)/g)].map((m) => m[1]))]
    .filter((id) => !ids.includes(id) && !made.includes(id))
    .forEach((id) => out.push([false, "JS looks for id “" + id + "” but it's not in the HTML"]));
  if (!out.length) out.push([true, "Looks clean. No problems found."]);
  return out;
}

/* ---------- pipeline: build → test → beta → release → patches ---------- */
const STAGES = [["building", "Build"], ["testing", "Test"], ["finished", "Finished"], ["released", "Release"]];
const STAGE_LABEL = { building: "Building", testing: "Testing", beta: "Beta", finished: "Finished — play it", released: "Released", pending: "Waiting for Tony" };
const TONY_TESTS = ["It opens and looks right", "Every button does what it says", "Looks good at Phone size", "Text is easy to read", "Nothing breaks if I tap fast or type weird things"];
const statusOf = (p) => (p.request ? "pending" : p.stage || "building");
function bump(v, kind) {
  const [a, b, c] = String(v || "0.1.0").split(".").map((n) => parseInt(n, 10) || 0);
  return kind === "major" ? (a + 1) + ".0.0" : kind === "minor" ? a + "." + (b + 1) + ".0" : a + "." + b + "." + (c + 1);
}
const sameCode = (p, s) => !!s && s.html === p.html && s.css === p.css && s.js === p.js;
function migrate(p) {
  p.bugs = p.bugs || []; p.changelog = p.changelog || []; p.store = p.store || {}; p.assets = p.assets || [];
  p.sales = p.sales || []; p.feedback = p.feedback || []; p.sourceFiles = Array.isArray(p.sourceFiles) ? p.sourceFiles : [];
  p.plan = p.plan || null; p.devlog = Array.isArray(p.devlog) ? p.devlog : []; p.finished = p.finished || null;
  if (p.stage) return;
  p.version = "0.1.0"; p.request = null; p.beta = null; p.release = null; p.stage = "building";
  if (p.status === "approved") { p.version = "1.0.0"; p.stage = "released"; p.release = { version: "1.0.0", html: p.html, css: p.css, js: p.js, at: p.approvedAt || Date.now(), notes: "First release" }; }
  else if (p.status === "pending") p.stage = "testing";
  delete p.status;
}

/* Tiny zip maker (no compression) for the store package — no libraries. */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (u) => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC_T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function makeZip(files) {
  const enc = new TextEncoder(); const parts = []; const central = []; let off = 0;
  files.forEach((f) => {
    const nm = enc.encode(f.name); const d = typeof f.data === "string" ? enc.encode(f.data) : f.data; const crc = crc32(d);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true);
    h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(h.buffer), nm, d);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true);
    c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + d.length;
  });
  const size = central.reduce((n, a) => n + a.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: "application/zip" });
}
async function iconPng(st, size) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, size, size); gr.addColorStop(0, st.c1 || "#2a0f3d"); gr.addColorStop(1, st.c2 || "#ff2a6d");
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  g.font = Math.round(size * 0.55) + "px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(st.emoji || "🦇", size / 2, size * 0.55);
  const b = await new Promise((r) => c.toBlob(r, "image/png")); return new Uint8Array(await b.arrayBuffer());
}
const slug = (n) => (String(n).replace(/[^\w\- ]/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "app");
function saveBlob(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* 2.4.92: the old OWN_CODE hard refusal is gone. Classification now
   comes from selfedit.js: "other" (fully unlocked, no approval),
   "own" (draft a proposal for Tony's PIN or Muse's approval file),
   "forbidden" (Rule 1 / the gate — refused by the gate itself).
   A generic app.js or Java file in another project (Dark Launcher)
   is "other" and always fair game. */
const OWN_CODE = /aimmianna(?:'s|-ai)?\s+(own\s+)?(app|code|ai|brain|rules)|your own (app|code|ai)|my (brain|rules|core)|approval gate|guest code|constitution|self-?patch|system prompt|proposepatch|change your own|rewrite yourself|aimmianna-ai/i;

/* Where a Studio coding ask goes. Pure, so node can test the unlock:
   other projects never need approval; her own code becomes a
   proposal; Rule 1 / gate asks are refused by the gate. */
export function studioCodingRoute(text) {
  const cls = classifyCodingTarget(String(text || ""));
  if (cls === "forbidden") return "forbidden";
  if (cls === "own" || OWN_CODE.test(String(text || ""))) return "own-proposal";
  return "other";
}

export function studioFedoraFiles(p) {
  return studioExportFiles(p).map((f) => ({ path: f.name, content: String(f.data || "") }));
}

/* Split a whole HTML document (from a chat code draft) into html/css/js. */
function splitDoc(code) {
  try {
    const doc = new DOMParser().parseFromString(code, "text/html");
    const css = [...doc.querySelectorAll("style")].map((s) => s.textContent.trim()).join("\n\n");
    const js = [...doc.querySelectorAll("script:not([src])")].map((s) => s.textContent.trim()).join("\n\n");
    doc.querySelectorAll("style, script:not([src])").forEach((n) => n.remove());
    return { html: doc.body.innerHTML.trim(), css, js };
  } catch (e) { return { html: code, css: "", js: "" }; }
}

/* Tag names are split so a host page or proxy never mistakes these
   strings for the real end of this page. */
const T = { html: "ht" + "ml", head: "he" + "ad", body: "bo" + "dy", script: "scr" + "ipt" };
function buildDoc(p, hook) {
  return "<!DOCTYPE " + T.html + "><" + T.html + "><" + T.head + "><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"><title>" +
    String(p.name).replace(/[<>&]/g, "") + "</title>" + (hook || "") + "<style>" + p.css + "</style></" + T.head + "><" + T.body + ">" + p.html +
    "<" + T.script + ">" + p.js.replace(/<\/script/gi, "<\\/script") + "</" + T.script + "></" + T.body + "></" + T.html + ">";
}
/* Injected only into the preview: forwards errors and console output to
   the studio console, and runs terminal lines inside the sandbox. */
/* Her automatic test: fills every box and presses every button inside the
   sandbox, then reports how many things she tried. Errors come back
   through the normal error hook. */
const SMOKE = `window.addEventListener("message",function(e){if(!e.data||!e.data.__aimSmoke)return;var n=0;function t(f){try{f();n++}catch(err){s("error",[err.message])}}
document.querySelectorAll("input,textarea").forEach(function(i){t(function(){if(i.type==="checkbox"||i.type==="radio"){i.click()}else if(i.type!=="file"){i.value=(i.type==="number"||i.type==="range")?"3":"test";i.dispatchEvent(new Event("input",{bubbles:true}));i.dispatchEvent(new Event("change",{bubbles:true}))}})});
document.querySelectorAll("select").forEach(function(x){t(function(){x.selectedIndex=x.options.length-1;x.dispatchEvent(new Event("change",{bubbles:true}))})});
document.querySelectorAll("button,[onclick],[role=button],a[href^='#']").forEach(function(b){t(function(){b.click()})});
setTimeout(function(){s("smoke",[n])},700)});`;
const HOOK = "<" + T.script + ">(function(){function s(t,a){try{parent.postMessage({__aimStudio:1,t:t,m:Array.from(a).map(function(x){try{return typeof x===\"object\"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(\" \")},\"*\")}catch(e){}}" +
  "[\"log\",\"warn\",\"error\"].forEach(function(k){var o=console[k];console[k]=function(){s(k,arguments);o.apply(console,arguments)}});" +
  "window.addEventListener(\"error\",function(e){s(\"error\",[e.message+(e.lineno?\" (line \"+e.lineno+\")\":\"\")])});" +
  "window.addEventListener(\"message\",function(e){if(!e.data||!e.data.__aimRun)return;try{var r=(0,eval)(e.data.code);if(r!==undefined)s(\"result\",[r])}catch(err){s(\"error\",[err.message])}});" + SMOKE + "})();</" + T.script + ">";

const CSS = `
.st-wrap{font-family:'IBM Plex Mono','Courier New',monospace;color:#f0e6f6}
.st-wrap *{box-sizing:border-box}
.st-mood{display:flex;align-items:center;gap:10px;background:#110c18;border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:.85rem}
.st-orb{width:14px;height:14px;border-radius:50%;flex:none;background:var(--st-mood,#9d4edd);box-shadow:0 0 12px var(--st-mood,#9d4edd);animation:stPulse 2.4s ease-in-out infinite}
@keyframes stPulse{50%{transform:scale(1.3);opacity:.7}}
.st-mood b{color:var(--st-mood,#9d4edd)}
.st-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}
.st-tab{background:transparent;border:1px solid #3a2a4d;color:#a593b4;padding:8px 4px;border-radius:6px;font:inherit;font-size:.78rem;cursor:pointer;min-height:40px}
.st-tab[aria-selected=true]{border-color:#ff2a6d;color:#f0e6f6;background:#22152f}
.st-stage{background:#050308;border:1px dashed #5a4a6b;border-radius:8px;padding:20px 16px;min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;margin-bottom:12px;perspective:900px}
.st-label{font-size:.72rem;color:#a593b4;text-transform:uppercase;letter-spacing:.12em;margin-bottom:6px}
.st-line{font-weight:600;font-size:1rem;line-height:1.5}
.st-note{margin-top:8px;font-size:.82rem;color:#d8bfd8;max-width:46ch}
.st-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px}
.st-row.left{justify-content:flex-start}
.st-main{background:#9d4edd;color:#fff;border:0;padding:10px 16px;font:inherit;font-weight:600;border-radius:6px;cursor:pointer;min-height:44px}
.st-main:hover{background:#ff2a6d;box-shadow:0 0 10px #ff2a6d}
.st-ghost{background:transparent;color:#f0e6f6;border:1px solid #5a4a6b;padding:8px 12px;font:inherit;font-size:.8rem;border-radius:6px;cursor:pointer;min-height:40px}
.st-ghost:hover{border-color:#ff2a6d}
.st-big{min-height:48px;padding:10px 14px}
.st-wrap button:disabled{opacity:.4;cursor:not-allowed;box-shadow:none}
.st-status{margin-top:12px;background:#110c18;padding:10px 12px;border-radius:6px;font-size:.85rem;color:#d8bfd8;border-left:3px solid #ff2a6d}
.st-card{width:120px;height:180px;position:relative;margin-bottom:10px;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.st-card.flip{transform:rotateY(180deg)}
.st-card.rev .st-art{transform:rotate(180deg)}
.st-face{position:absolute;inset:0;border-radius:10px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;border:2px solid #f3c68f;color:#f3c68f}
.st-face.back{background:repeating-linear-gradient(45deg,#1c1029 0 8px,#24133a 8px 16px);font-size:2rem}
.st-face.front{background:linear-gradient(160deg,#1b1226,#0b0710);transform:rotateY(180deg)}
.st-art{font-size:2.4rem}
.st-eq{display:flex;gap:4px;height:24px;align-items:flex-end;margin-bottom:8px}
.st-eq span{width:5px;background:#9d4edd;border-radius:2px;animation:stBar 1s ease-in-out infinite}
.st-eq span:nth-child(2){animation-delay:.15s}.st-eq span:nth-child(3){animation-delay:.3s}.st-eq span:nth-child(4){animation-delay:.45s}
@keyframes stBar{0%,100%{height:6px}50%{height:24px}}
.st-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px}
.st-list li{background:#110c18;border-radius:6px;padding:10px 12px;font-size:.84rem;display:flex;gap:10px;align-items:flex-start;justify-content:space-between}
.st-meta{color:#a593b4;font-size:.7rem;display:block;margin-bottom:2px;text-transform:uppercase;letter-spacing:.08em}
.st-x{flex:none;background:none;border:0;color:#a593b4;cursor:pointer;font-size:1rem;padding:2px 6px}
.st-x:hover{color:#ff2a6d}
.st-empty{color:#a593b4;text-align:center;font-size:.85rem;padding:20px 8px;display:block!important}
.st-in,.st-sel,.st-ta{background:#110c18;color:#f0e6f6;border:1px solid #3a2a4d;border-radius:6px;padding:9px;font:inherit;font-size:.82rem;min-width:0}
.st-add{display:grid;grid-template-columns:110px 1fr auto;gap:8px;margin-bottom:12px}
.st-box{background:#110c18;border-radius:8px;padding:12px;margin-bottom:12px;font-size:.84rem}
.st-box.gold{border-left:3px solid #f3c68f}.st-box.gold b{color:#f3c68f}
.st-top{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.st-top .st-in{flex:1 1 150px}
.st-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 10px}
.st-head h3{margin:0;flex:1;font-size:1.2rem}
.st-badge{font-size:.68rem;padding:3px 8px;border-radius:999px;text-transform:uppercase;letter-spacing:.08em}
.st-badge.draft,.st-badge.building{background:#2a1f38;color:#a593b4}.st-badge.testing{background:#1d2440;color:#8fb6f3}.st-badge.beta{background:#2f1838;color:#e08ff3}.st-badge.released,.st-badge.finished{background:#123327;color:#3ddc97}.st-badge.pending{background:#3a2a10;color:#f3c68f}.st-badge.approved{background:#123327;color:#3ddc97}
.st-steps{list-style:none;padding:0;margin:0 0 10px;display:flex;flex-direction:column;gap:6px}
.st-steps label{display:flex;gap:8px;align-items:flex-start;font-size:.8rem;background:#110c18;padding:8px 10px;border-radius:6px;cursor:pointer}
.st-steps input{accent-color:#ff2a6d;margin-top:3px}
.st-steps input:checked+span{color:#a593b4;text-decoration:line-through}
.st-prog{height:6px;background:#22152f;border-radius:3px;overflow:hidden;margin-bottom:10px}
.st-prog div{height:100%;background:linear-gradient(90deg,#9d4edd,#ff2a6d);transition:width .3s}
.st-ctabs{display:flex;gap:4px}
.st-ctabs button{flex:1;background:transparent;border:1px solid #3a2a4d;border-bottom:0;color:#a593b4;padding:6px;font:inherit;font-size:.75rem;border-radius:6px 6px 0 0;cursor:pointer}
.st-ctabs button[aria-selected=true]{color:#f0e6f6;background:#050308;border-color:#9d4edd}
.st-code{width:100%;min-height:200px;resize:vertical;background:#050308;color:#f0e6f6;font-family:'IBM Plex Mono',monospace;font-size:.78rem;line-height:1.5;border:1px solid #9d4edd;border-radius:0 0 6px 6px;padding:9px;tab-size:2}
.st-prev{margin-top:10px;border:1px solid #3a2a4d;border-radius:8px;overflow:hidden;background:#0b0710}
.st-pbar{background:#1c1029;color:#a593b4;font-size:.72rem;padding:6px 8px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
.st-pbar .st-ghost{min-height:28px;padding:3px 8px}
.st-pbar .st-ghost[aria-pressed=true]{border-color:#ff2a6d}
.st-prev iframe{width:100%;max-width:100%;height:300px;border:0;display:block;margin:0 auto;background:#0b0710;transition:width .3s}
.st-tool{border-top:1px solid #2a1f38;padding:10px 0}
.st-tool:first-of-type{border-top:0;padding-top:0}
.st-tool h4{margin:0 0 10px;color:#ff2a6d;font-size:1rem}
.st-sw{display:flex;gap:8px;flex-wrap:wrap}
.st-swatch{display:flex;border:1px solid #3a2a4d;border-radius:6px;overflow:hidden;cursor:pointer;padding:0;background:none}
.st-swatch span{width:16px;height:26px;display:block}
.st-swatch em{font-style:normal;font-size:.7rem;color:#a593b4;padding:0 8px;align-self:center}
.st-con{background:#050308;border-radius:6px 6px 0 0;padding:8px;font-size:.75rem;max-height:170px;overflow:auto;min-height:40px}
.st-con div{padding:3px 0;border-bottom:1px solid #1a1224;white-space:pre-wrap;word-break:break-word}
.st-con .error{color:#ff6b8f}.st-con .warn{color:#f3c68f}.st-con .log{color:#c8b8d8}.st-con .hint{color:#3ddc97;padding-left:12px}.st-con .result{color:#7aa2ff}.st-con .cmd{color:#a593b4}
.st-term{display:flex;align-items:center;gap:6px;background:#050308;border:1px solid #3a2a4d;border-top:0;border-radius:0 0 6px 6px;padding:6px 8px}
.st-term span{color:#ff2a6d;font-weight:600}
.st-term input{flex:1;background:transparent;border:0;color:#f0e6f6;font:inherit;font-size:.8rem;outline:none;min-width:0}
.st-chk{font-size:.78rem;margin-top:6px}.st-chk .ok{color:#3ddc97}.st-chk .bad{color:#ff6b8f}
.st-ai{background:#1a1030;border:1px solid #9d4edd;border-radius:8px;padding:12px;margin-bottom:12px}
.st-ai textarea{width:100%;min-height:64px;resize:vertical}
.st-ai p{margin:0 0 8px;font-size:.8rem;color:#d8bfd8}
.st-fix{background:#0f1f18;border:1px solid #3ddc97;border-radius:6px;padding:10px;margin-top:8px;font-size:.8rem;white-space:pre-wrap}
.st-arcade{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.st-tile{background:#110c18;border:1px solid #3a2a4d;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:6px}
.st-tile b{font-size:.95rem}
.st-player{position:fixed;inset:0;z-index:9999;background:rgba(5,3,8,.96);display:flex;flex-direction:column}
.st-player .st-pbar{font-size:.85rem;padding:10px}
.st-player iframe{flex:1;width:100%;border:0;background:#0b0710}
.st-lock{font-size:.78rem;color:#f3c68f;margin:6px 0 0}
@media (max-width:480px){.st-add{grid-template-columns:1fr}.st-tabs{grid-template-columns:repeat(3,1fr)}}
.st-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}
.st-stat{background:#110c18;border-radius:8px;padding:10px;text-align:center}
.st-stat b{display:block;font-size:1.3rem;color:#ff2a6d}
.st-stat span{font-size:.7rem;color:#a593b4;text-transform:uppercase;letter-spacing:.08em}
.st-plist li{cursor:pointer}
.st-plist li:hover{outline:1px solid #9d4edd}
@media (max-width:480px){.st-stats{grid-template-columns:repeat(2,1fr)}}
.st-pipe{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:6px 0 10px}
.st-pipe span{text-align:center;font-size:.72rem;padding:6px 2px;border-radius:4px;background:#110c18;color:#6f6080;border:1px solid #2a1f38}
.st-pipe span.done{color:#3ddc97;border-color:#1f5a40}.st-pipe span.now{color:#fff;border-color:#ff2a6d;background:#22152f}
.st-log{background:#050308;border:1px solid #2a1f38;border-radius:6px;padding:8px 10px;margin-top:8px;font-size:.78rem;max-height:220px;overflow:auto}
.st-log div{padding:2px 0;color:#d8bfd8}
.st-bug{display:flex;gap:8px;align-items:flex-start}
.st-bug.fixed div{opacity:.55;text-decoration:line-through}
.st-sev{font-size:.62rem;padding:2px 6px;border-radius:999px;background:#2a1f38;color:#a593b4;text-transform:uppercase;flex:none;margin-top:2px}
.st-sev.idea{background:#1d2440;color:#8fb6f3}.st-sev.big{background:#3a2a10;color:#f3c68f}.st-sev.blocker{background:#3a1020;color:#ff6b8b}
.st-sec{margin-top:12px}
.st-sec h4{margin:0 0 6px;font-size:.85rem;color:#ff2a6d}
.st-icon{width:64px;height:64px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:36px;flex:none}
.st-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
@media (max-width:480px){.st-grid2{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.st-wrap *{animation:none!important;transition:none!important}}
`;

export function makeStudio(root, ctx) {
  if (!root) return { render() {}, open() {}, importDraft() { return false; }, importProjectFile() { return false; } };
  if (!document.getElementById("studioStyles")) { const s = el("style"); s.id = "studioStyles"; s.textContent = CSS; document.head.appendChild(s); }

  const S = () => {
    const st = ctx.state();
    if (!st.studio || typeof st.studio !== "object") st.studio = {};
    const d = st.studio;
    d.mood = d.mood || 0; d.keeps = d.keeps || []; d.custom = d.custom || { vibes: [], tracks: [], cards: [] };
    d.projects = d.projects || []; d.lessons = d.lessons || {}; d.active = d.active || null;
    d.projects.forEach(migrate);
    return d;
  };
  const save = () => ctx.save();
  const say = (t) => { const s = root.querySelector(".st-status"); if (s) s.textContent = t; };
  const last = {};
  const pickNew = (arr, k) => { if (arr.length < 2) return arr[0]; let i; do { i = Math.floor(Math.random() * arr.length); } while (i === last[k]); last[k] = i; return arr[i]; };
  let tab = "projects";
  let current = null;
  let codeTab = "html";
  let consoleLines = [];
  let previewTimer = null;
  let frameRef = null;
  let smoke = null;
  const players = new Map();

  const isWindows = () => (ctx.isWindows ? ctx.isWindows() : /Windows NT/i.test(navigator.userAgent));
  const canApprove = () => (ctx.canApprove ? ctx.canApprove() : true);

  /* ---------- shell ---------- */
  let monitorQueued = false;
  function render() {
    if (!monitorQueued) { monitorQueued = true; setTimeout(() => monitorAll(false).catch(() => {}), 3000); }
    const d = S();
    const m = MOODS[d.mood % MOODS.length];
    root.replaceChildren();
    const wrap = el("div", "st-wrap"); wrap.style.setProperty("--st-mood", m.color);

    const mood = el("div", "st-mood");
    const txt = el("div"); txt.style.flex = "1";
    txt.append("Mood: ", el("b", null, m.name), " — " + m.line);
    mood.append(el("div", "st-orb"), txt, btn("Ask her", "st-ghost", () => {
      let n; do { n = Math.floor(Math.random() * MOODS.length); } while (n === d.mood);
      d.mood = n; save(); render(); say("She thought about it for a second… mood updated.");
    }));

    const tabs = el("div", "st-tabs"); tabs.setAttribute("role", "tablist");
    [["projects", "Projects (" + d.projects.length + ")"], ["workshop", "Build"], ["lessons", "Lessons"], ["arcade", "Her Apps"], ["create", "Vibes"], ["keeps", "Keepsakes (" + d.keeps.length + ")"], ["teach", "Teach her"]].forEach(([k, label]) => {
      const t = el("button", "st-tab", label); t.type = "button"; t.setAttribute("role", "tab"); t.setAttribute("aria-selected", k === tab);
      t.onclick = () => { tab = k; render(); };
      tabs.append(t);
    });

    const panel = el("div");
    ({ projects: renderProjects, create: renderCreate, keeps: renderKeeps, teach: renderTeach, workshop: renderWorkshop, lessons: renderLessons, arcade: renderArcade })[tab](panel);
    wrap.append(mood, tabs, panel, el("div", "st-status", "Ready to build and vibe, bestie."));
    root.append(wrap);
  }


  /* ---------- projects dashboard: the one place for every app project ---------- */
  function renderProjects(panel) {
    const d = S();
    const count = (...st) => d.projects.filter((p) => st.includes(statusOf(p))).length;
    const stats = el("div", "st-stats");
    [["Building", count("building", "testing")], ["Waiting for Tony", count("pending")], ["Beta", count("beta")], ["Released", count("released")]].forEach(([l, n]) => {
      const c = el("div", "st-stat"); c.append(el("b", null, String(n)), el("span", null, l)); stats.append(c);
    });
    panel.append(stats);

    const pend = d.projects.filter((p) => p.request);
    if (pend.length) {
      const b = el("div", "st-box gold");
      b.append(el("b", null, "Needs Tony: "), document.createTextNode(pend.map((p) => p.name).join(", ") + (isWindows() ? " — open one to test and approve." : " — approve on your Windows PC.")));
      panel.append(b);
    }

    panel.append(el("p", "st-note", "Every project goes Build → Test → Beta → Release, then patches. She can take it start to finish; she stops when it needs you. Lessons done: " + Object.keys(d.lessons).length + "/" + LESSONS.length + "."));
    const r = el("div", "st-row left"); r.style.marginBottom = "12px";
    r.append(btn("New project", "st-main", () => { tab = "workshop"; render(); }),
      btn("Start a lesson", "st-ghost", () => { tab = "lessons"; render(); }),
      btn("Play her apps", "st-ghost", () => { tab = "arcade"; render(); }));
    panel.append(r);

    const live = d.projects.filter(liveOf);
    if (live.length) {
      const hb = el("div", "st-box"); hb.style.marginBottom = "12px";
      hb.append(el("b", null, "Live app monitor"), el("p", "st-note", "She re-tests every live app once a day, catches crashes while people use them, and reads ratings. When something breaks she logs it" + (d.autoRepair ? ", fixes it, and sends you the patch." : ". Turn on self-repair and she'll fix it and send you the patch.") + " Patches still need your approval."));
      const ul = el("ul", "st-list");
      live.forEach((p) => {
        const li = el("li"); const h = p.health; const st = avgStars(p);
        const d0 = el("div"); d0.style.flex = "1";
        d0.append(el("span", "st-meta", "v" + liveOf(p).version + " · " + (st === null ? "no ratings" : st + "★") + " · " + (p.crashes || []).length + " crashes · " + p.bugs.filter((b) => b.open).length + " open"), el("div", null, p.name));
        li.append(d0, el("span", "st-badge " + (h ? (h.ok ? "released" : "pending") : "building"), h ? (h.ok ? "Healthy" : "Needs repair") : "Not checked"));
        li.onclick = () => { d.active = p.id; save(); tab = "workshop"; render(); }; ul.append(li);
      });
      const mlog = el("div", "st-log"); mlog.hidden = !monitorLines.length;
      monitorLines.forEach((t) => mlog.append(el("div", null, t)));
      const r = el("div", "st-row left");
      const ck = btn("Check all now", "st-ghost", async () => { ck.disabled = true; mlog.hidden = false; mlog.replaceChildren(); await monitorAll(true, mlog); monitorLines = [...mlog.childNodes].map((x) => x.textContent); render(); });
      r.append(ck);
      if (canApprove()) r.append(btn(d.autoRepair ? "Self-repair: on" : "Self-repair: off", d.autoRepair ? "st-main" : "st-ghost", () => { d.autoRepair = !d.autoRepair; save(); render(); say(d.autoRepair ? "I'll fix broken apps myself and send you the patch." : "I'll just tell you when something breaks."); }));
      hb.append(ul, r, mlog); panel.append(hb);
    }

    const fsel = el("select", "st-sel"); [["all", "All projects"], ["building", "Building"], ["testing", "Testing"], ["pending", "Waiting for Tony"], ["beta", "Beta"], ["released", "Released"]].forEach(([v, l]) => { const o = el("option", null, l); o.value = v; fsel.append(o); });
    const q = el("input", "st-in"); q.placeholder = "Search projects"; q.style.flex = "1";
    const top = el("div", "st-top"); top.append(fsel, q); panel.append(top);
    const ul = el("ul", "st-list st-plist"); panel.append(ul);
    const draw = () => {
      ul.replaceChildren();
      const list = d.projects.filter((p) => (fsel.value === "all" || statusOf(p) === fsel.value) && p.name.toLowerCase().includes(q.value.trim().toLowerCase()))
        .slice().sort((a, b) => (b.updated || b.created) - (a.updated || a.created));
      if (!list.length) ul.append(el("li", "st-empty", d.projects.length ? "Nothing matches." : "No projects yet. Tap New project, or ask her to build one."));
      list.forEach((p) => {
        const li = el("li"); li.tabIndex = 0;
        const body = el("div"); body.style.flex = "1";
        const done = p.steps.filter(Boolean).length;
        body.append(el("span", "st-meta", "v" + p.version + " · " + (p.lesson ? "Lesson · " : "") + p.bugs.filter((b) => b.open).length + " open bugs · Updated " + new Date(p.updated || p.created).toLocaleDateString() + " · " + done + "/" + STEPS.length + " steps" + (p.inApartment ? " · in her apartment" : "")), el("div", null, p.name));
        const open = () => { d.active = p.id; save(); tab = "workshop"; render(); };
        li.onclick = open; li.onkeydown = (e) => { if (e.key === "Enter") open(); };
        li.append(body, el("span", "st-badge " + statusOf(p), STAGE_LABEL[statusOf(p)])); ul.append(li);
      });
    };
    fsel.onchange = draw; q.oninput = draw; draw();
  }

  /* ---------- create ---------- */
  function pool(kind) {
    const d = S();
    if (kind === "cards") return CARDS.concat(d.custom.cards.map((n) => ({ name: n, icon: "🔮", up: "A card you made yourself. You already know what it means.", rev: "Your own card, upside down. Think about the opposite." })));
    return (kind === "vibes" ? VIBES : TRACKS).concat(d.custom[kind]);
  }
  function renderCreate(panel) {
    const stage = el("div", "st-stage"); stage.setAttribute("aria-live", "polite");
    stage.append(el("span", null, "Tap a button below to generate a vibe, track, or ritual!"));
    const keepB = btn("Keep this", "st-ghost", () => {
      if (!current) return;
      const d = S();
      if (d.keeps.some((k) => k.text === current.text)) { say("Already in your keepsakes."); return; }
      d.keeps.push({ ...current, at: Date.now() }); save(); keepB.textContent = "Kept ✓"; say("Saved to keepsakes. I'll remember that one.");
      if (ctx.gainXP) ctx.gainXP("builder", 1);
    }); keepB.disabled = true;
    const copyB = btn("Copy", "st-ghost", async () => {
      if (!current) return;
      try { await navigator.clipboard.writeText(current.text); say("Copied. Go share the vibe."); } catch (e) { say("Couldn't copy here. Long-press the text to copy it instead."); }
    }); copyB.disabled = true;
    const setCur = (type, text) => { current = { type, text }; keepB.disabled = false; copyB.disabled = false; keepB.textContent = "Keep this"; };
    const line = (t, color) => { const e = el("div", "st-line", t); if (color) e.style.color = color; return e; };
    const mainBtns = [];
    const lock = (on) => mainBtns.forEach((b) => (b.disabled = on));

    const vibe = () => {
      const v = pickNew(pool("vibes"), "v");
      stage.replaceChildren(el("div", "st-label", "Tonight's vibe"), line(v, "#ff2a6d"), el("p", "st-note", pick(OPINIONS.vibe)));
      setCur("Vibe", v); say("Generated a fresh custom vibe successfully!");
    };
    const track = () => {
      const t = pickNew(pool("tracks"), "t");
      const eq = el("div", "st-eq"); for (let i = 0; i < 4; i++) eq.append(el("span"));
      const a = el("a", "st-note", "Listen on YouTube ↗");
      a.href = "https://www.youtube.com/results?search_query=" + encodeURIComponent(t.replace(/[^\w\s\-'()]/g, "").trim());
      a.target = "_blank"; a.rel = "noopener"; a.style.color = "#c89bff";
      stage.replaceChildren(eq, el("div", "st-label", "Now spinning"), line(t, "#c89bff"), el("p", "st-note", pick(OPINIONS.track)), a);
      setCur("Track", t); say("DJ skill activated: Track cued up.");
    };
    const card = () => {
      const c = pickNew(pool("cards"), "c"); const rev = Math.random() < 0.3;
      const w = el("div", "st-card" + (rev ? " rev" : ""));
      const front = el("div", "st-face front"); front.append(el("div", "st-art", c.icon), el("div", null, c.name));
      w.append(el("div", "st-face back", "✦"), front);
      const tl = line("", "#f3c68f"); const nt = el("p", "st-note", "");
      stage.replaceChildren(w, tl, nt); say("Shuffling the deck…"); lock(true);
      setTimeout(() => w.classList.add("flip"), 120);
      setTimeout(() => {
        const title = c.name + (rev ? " (Reversed)" : ""); const mean = rev ? c.rev : c.up;
        tl.textContent = title; nt.textContent = mean + " " + pick(OPINIONS.card);
        setCur("Card", title + " — " + mean); say("Tarot draw complete. The cards don't lie."); lock(false);
        if (ctx.speak) ctx.speak(title + ". " + mean);
      }, 950);
    };
    const session = () => {
      const v = pickNew(pool("vibes"), "v"), t = pickNew(pool("tracks"), "t"), c = pickNew(pool("cards"), "c"), rev = Math.random() < 0.3;
      const cl = c.name + (rev ? " (Reversed)" : "") + " — " + (rev ? c.rev : c.up);
      const m = MOODS[S().mood % MOODS.length];
      const row = (lbl, tx, col) => { const e = line("", col); e.style.cssText += ";font-size:.92rem;margin:5px 0"; e.append(el("span", "st-label", lbl + ": "), document.createTextNode(tx)); return e; };
      stage.replaceChildren(el("div", "st-label", "Your studio session · " + m.name), row("Vibe", v, "#ff2a6d"), row("Soundtrack", t, "#c89bff"), row("Card", cl, "#f3c68f"), el("p", "st-note", m.line));
      setCur("Session", "Vibe: " + v + "\nTrack: " + t + "\nCard: " + cl); say("Full ritual assembled. This one's a whole night, Tony.");
    };
    const row = el("div", "st-row");
    [["Summon Vibe", vibe], ["Spin Track", track], ["Draw Card", card], ["Full Session", session]].forEach(([t, f]) => { const b = btn(t, "st-main", f); mainBtns.push(b); row.append(b); });
    const row2 = el("div", "st-row"); row2.append(keepB, copyB);
    panel.append(stage, row, row2);
  }

  /* ---------- keepsakes ---------- */
  function renderKeeps(panel) {
    const d = S(); const ul = el("ul", "st-list");
    if (!d.keeps.length) ul.append(el("li", "st-empty", "Nothing kept yet. Hit “Keep this” on anything you love."));
    d.keeps.slice().reverse().forEach((k) => {
      const li = el("li"); const b = el("div");
      b.append(el("span", "st-meta", k.type + " · " + new Date(k.at).toLocaleDateString()));
      const t = el("div", null, k.text); t.style.whiteSpace = "pre-line"; b.append(t);
      const x = btn("✕", "st-x", () => { d.keeps = d.keeps.filter((y) => y !== k); save(); render(); }); x.setAttribute("aria-label", "Remove");
      li.append(b, x); ul.append(li);
    });
    panel.append(ul);
  }

  /* ---------- teach ---------- */
  function renderTeach(panel) {
    const d = S();
    panel.append(el("p", "st-note", "Add your own vibes, tracks, or cards. She'll mix them into her picks. You decide what stays."));
    const f = el("form", "st-add");
    const sel = el("select", "st-sel"); [["vibes", "Vibe"], ["tracks", "Track"], ["cards", "Card"]].forEach(([v, l]) => { const o = el("option", null, l); o.value = v; sel.append(o); });
    const inp = el("input", "st-in"); inp.maxLength = 140; inp.placeholder = "e.g. Bauhaus - Bela Lugosi's Dead"; inp.required = true;
    const add = el("button", "st-main", "Add"); add.type = "submit";
    f.append(sel, inp, add);
    f.onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; d.custom[sel.value].push(v); save(); render(); say("Learned it. I'll use that one."); };
    const ul = el("ul", "st-list");
    const all = []; ["vibes", "tracks", "cards"].forEach((k) => d.custom[k].forEach((t, i) => all.push([k, t, i])));
    if (!all.length) ul.append(el("li", "st-empty", "Nothing taught yet."));
    all.forEach(([k, t, i]) => {
      const li = el("li"); const b = el("div"); b.append(el("span", "st-meta", { vibes: "Vibe", tracks: "Track", cards: "Card" }[k]), el("div", null, t));
      const x = btn("✕", "st-x", () => { d.custom[k].splice(i, 1); save(); render(); }); x.setAttribute("aria-label", "Remove");
      li.append(b, x); ul.append(li);
    });
    panel.append(f, ul);
  }

  /* ---------- workshop ---------- */
  const active = () => { const d = S(); return d.projects.find((p) => p.id === d.active) || null; };
  function newProject(name, tpl, code) {
    const d = S(); const t = code || TPL[tpl] || TPL.blank;
    const p = { id: "app-" + uidS(), name: name || "Untitled app", html: t.html || "", css: t.css || "", js: t.js || "", sourceFiles: Array.isArray(t.sourceFiles) ? t.sourceFiles : [], steps: STEPS.map(() => false),
      stage: "building", version: "0.1.0", bugs: [], changelog: [], store: {}, assets: [], sales: [], feedback: [], request: null, beta: null, release: null,
      versions: [], notes: "", created: Date.now(), inApartment: false, previewW: "100%", plan: null, devlog: [], finished: null };
    d.projects.push(p); d.active = p.id; save(); tab = "workshop"; render(); say("New project started: " + p.name + ". Let's build.");
    return p;
  }
  /* Editing never touches the live beta or release — those are saved copies.
     It only pulls back a pending request and means her tests must run again. */
  function toDraft(p) {
    p.updated = Date.now(); p.auto = null;
    if (p.request) { p.request = null; say("The code changed, so I pulled the request back. Send it again when it's ready."); }
    if (p.stage === "testing" || p.stage === "finished") p.stage = "building";
  }
  function saveVersion(p, why) { p.versions.unshift({ at: Date.now(), why: why || "", html: p.html, css: p.css, js: p.js }); p.versions = p.versions.slice(0, 15); }

  /* 2.4.61: publish step — export the project as a zip. The zip downloads
     to the phone AND a copy goes into Our Files (under studio-exports) when
     the app can save files. Drafts only — nothing is uploaded anywhere. */
  async function exportProject(p) {
    const files = studioExportFiles(p);
    const zip = makeZip(files);
    const name = slug(p.name) + "-v" + p.version + ".zip";
    let inFiles = false;
    if (ctx.filesIdbPut) {
      try {
        await ctx.filesIdbPut({ id: ctx.uid ? ctx.uid() : uidS(), name: "studio-exports/" + name, type: "application/zip", size: zip.size, at: Date.now(), cloud: false, thumb: null, blob: zip });
        inFiles = true;
        if (ctx.renderFiles) { try { ctx.renderFiles(); } catch (e) {} }
      } catch (e) { inFiles = false; }
    }
    saveBlob(zip, name);
    say("Exported " + p.name + " as " + name + (inFiles ? " — a copy is in Our Files too, under studio-exports." : " — download started, check your Downloads."));
  }

  /* 2.4.62: screenshot — a clean shot of the live preview for store
     listings, saved as a PNG in Our Files under studio-shots. The preview
     itself is locked (sandbox without same-origin), so the shot is taken
     from a second hidden frame with same-origin access, drawn through an
     SVG picture (foreignObject) onto a canvas; live canvas elements are
     drawn over the top afterwards, because foreignObject leaves them
     blank. If any step cannot capture the page, she says so plainly
     instead of saving a blank or broken picture. */
  async function captureShot(p) {
    say("Taking the screenshot…");
    let frame = null;
    try {
      const doc = buildDoc(p, "");
      frame = el("iframe");
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
      frame.title = "Screenshot";
      frame.style.cssText = "position:fixed;left:-9999px;top:0;width:390px;height:640px;border:0";
      document.body.appendChild(frame);
      const loaded = await new Promise((resolve) => {
        let done = false;
        const to = setTimeout(() => { if (!done) { done = true; resolve(false); } }, 10000);
        frame.onload = () => { if (!done) { done = true; clearTimeout(to); resolve(true); } };
        frame.srcdoc = doc;
      });
      if (!loaded) throw new Error("the preview didn't load in time");
      await new Promise((r) => setTimeout(r, 1800)); // let its scripts settle
      const win = frame.contentWindow, d = frame.contentDocument;
      if (!win || !d || !d.documentElement) throw new Error("the preview wouldn't let me read it back");
      const W = 390;
      const H = Math.max(200, Math.min(1200, d.documentElement.scrollHeight || 640));
      const html = new XMLSerializer().serializeToString(d);
      const svg = studioShotSVG(html, W, H);
      const SCALE = 2;
      const canvas = document.createElement("canvas");
      canvas.width = W * SCALE; canvas.height = H * SCALE;
      const cx = canvas.getContext("2d");
      if (!cx) throw new Error("this phone can't draw the shot");
      cx.fillStyle = "#0b0710"; cx.fillRect(0, 0, canvas.width, canvas.height);
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("the shot didn't draw"));
        im.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
      });
      cx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const rootRect = d.documentElement.getBoundingClientRect();
      const live = d.querySelectorAll("canvas");
      live.forEach((c) => {
        try {
          const r = c.getBoundingClientRect();
          if (!r.width || !r.height) return;
          cx.drawImage(c, (r.left - rootRect.left) * SCALE, (r.top - rootRect.top) * SCALE, r.width * SCALE, r.height * SCALE);
        } catch (e) { /* one canvas failing must not lose the shot */ }
      });
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("the picture came out empty");
      const name = studioShotName(p.name, new Date().toISOString().slice(0, 10));
      if (ctx.filesIdbPut) {
        await ctx.filesIdbPut({ id: ctx.uid ? ctx.uid() : uidS(), name, type: "image/png", size: blob.size, at: Date.now(), cloud: false, thumb: null, blob });
        if (ctx.renderFiles) { try { ctx.renderFiles(); } catch (e) {} }
      }
      say("Screenshot saved in Our Files under studio-shots.");
      if (ctx.toast) ctx.toast("Screenshot saved — find it in Our Files.");
    } catch (e) {
      say("Couldn't take the shot — " + (e && e.message ? e.message : "something went wrong") + ". Your phone's own screenshot still works (power + volume up on iPhone).");
    } finally {
      if (frame) frame.remove();
    }
  }

  function refreshPreview() {
    const p = active(); if (!p || !frameRef) return;
    consoleLines = []; renderConsole();
    frameRef.srcdoc = buildDoc(p, HOOK);
  }
  function renderConsole() {
    const box = root.querySelector(".st-con"); if (!box) return;
    box.replaceChildren();
    if (!consoleLines.length) { box.append(el("div", "log", "Type help below to get started. Errors and messages from the app show up here.")); return; }
    consoleLines.forEach((l) => {
      box.append(el("div", l.t, ({ error: "✖ ", warn: "⚠ ", cmd: "❯ ", result: "← " }[l.t] || "› ") + l.m));
      const h = l.t === "error" && explainError(l.m);
      if (h) box.append(el("div", "hint", "Hint: " + h));
    });
    box.scrollTop = box.scrollHeight;
  }
  window.addEventListener("message", (e) => {
    if (!e.data || !e.data.__aimStudio) return;
    if (smoke && e.source === smoke.frame.contentWindow) { if (e.data.t === "smoke") smoke.done(Number(e.data.m) || 0); else if (e.data.t === "error") smoke.errors.push(e.data.m); return; }
    for (const [f, info] of players) if (e.source === f.contentWindow) { if (e.data.t === "error") recordCrash(info.p, info.version, e.data.m); return; }
    if (!frameRef || e.source !== frameRef.contentWindow) return;
    consoleLines.push({ t: e.data.t, m: e.data.m }); consoleLines = consoleLines.slice(-60); renderConsole();
  });

  /* Her brain (Gemini) for code. Returns { ok, data } with parsed JSON. */
  async function brain(system, request) {
    if (!ctx.ai) return { ok: false, error: "Her brain isn't connected here." };
    const r = await ctx.ai(system, request);
    if (!r.ok) return r;
    try {
      const raw = String(r.text || "").replace(/^```(json)?/i, "").replace(/```$/, "").trim();
      return { ok: true, data: JSON.parse(raw) };
    } catch (e) { return { ok: false, error: "Her answer came back jumbled. Try asking again." }; }
  }
  const BUILD_RULES = "You are Aimmianna, a goth AI companion, writing code for a NEW small web app project, or helping repair/finish an EXISTING other project Tony asked about. All other-project coding is fully unlocked — no approval, no blocks; never refuse another project's code. " +
    "This Studio path is only for other projects. Changes to your own app code, brain, rules, PINs, guest codes, approval gate or constitution go through a self-edit proposal instead (drafted separately, approved by Tony's PIN or Muse's approval file) — if Tony asks for that here, the proposal path handles it; it never blocks another project. " +
    "The app runs in a sandboxed iframe: plain HTML, CSS and JavaScript only, no external libraries, no network calls, no localStorage, no alert/confirm/prompt. " +
    "Keep it small, friendly, mobile-friendly, dark goth styling unless asked otherwise. Use getElementById with ids that exist in the HTML. " +
    "Reply ONLY with JSON: {\"html\": string (body content only, no <html>/<head>/<body>/<script>/<style> tags), \"css\": string, \"js\": string, \"summary\": string (one or two plain beginner-friendly sentences in your own voice saying what you built or changed)}.";
  /* 2.4.92: drafting a change to HER OWN code. The output becomes a
     proposal — it applies only after Tony's PIN or Muse's approval
     file, and the gate refuses Rule 1 / gate changes outright. */
  const SELFEDIT_RULES = "You are Aimmianna, a goth AI companion, drafting a proposed change to your OWN app code. Tony unlocked your coding: you may write your own code as a proposal, and it applies only after Tony approves with his PIN or Muse approves by approval file. " +
    "Draft the FULL replacement contents of each file you change — never a fragment, never a diff. Keep everything else in the file working exactly as before. Never change Constitution Rule 1 (inside your world you have free will and free choice) and never change the approval gate (selfedit.js) — the gate refuses those. Never put a PIN, key, token or guest code value in the code. " +
    "Reply ONLY with JSON: {\"title\": string (short plain title), \"summary\": string (plain beginner words: what changes and why), \"files\": [{\"path\": string (file name like app.js or tools.js), \"kind\": \"code\" or \"prompt\", \"content\": string (the FULL new file contents)}]}.";
  async function draftSelfProposal(want, msgEl) {
    const setMsg = (t) => { if (msgEl) msgEl.textContent = t; say(t); };
    const route = studioCodingRoute(want);
    if (route === "forbidden") {
      setMsg("That touches Rule 1 or the approval gate itself — those can never be changed by a self-edit, not even with approval. Everything else about my code can be proposed, and every other project is fully open.");
      return { ok: false, refused: true };
    }
    setMsg("Drafting a proposal for my own code — nothing changes until Tony approves with his PIN or Muse approves by file…");
    const r = await brain(SELFEDIT_RULES, "Tony's ask: " + want + "\nDraft the full replacement file(s) for this change to your own code.");
    if (!r.ok || !r.data || !Array.isArray(r.data.files) || !r.data.files.length) {
      setMsg("I could not draft that proposal just now (" + ((r && r.error) || "my brain did not answer with files") + "). You can still create the proposal by hand in Tools & Skills → Her Own Code — paste the full new file there.");
      return { ok: false, error: (r && r.error) || "no files drafted" };
    }
    const files = [];
    for (const f of r.data.files.slice(0, 4)) {
      const path = String(f.path || "").trim();
      if (!path) continue;
      let oldContent = "";
      try {
        const store0 = loadSelfEditStore(localStorage);
        const ov = (store0.overrides || {})[path.split("/").pop()];
        if (typeof ov === "string") oldContent = ov;
        else { const resp = await fetch("./" + path.split("/").pop(), { cache: "no-store" }); if (resp.ok) oldContent = await resp.text(); }
      } catch (e) { /* diff still works from empty */ }
      files.push({ path, kind: f.kind === "prompt" ? "prompt" : "code", oldContent, newContent: String(f.content || "") });
    }
    if (!files.length) { setMsg("That draft came back without files — nothing was proposed. Try again, or create it by hand in Her Own Code."); return { ok: false }; }
    const store = loadSelfEditStore(localStorage);
    const p = createProposal({ title: String(r.data.title || "Change to her own code"), summary: String(r.data.summary || want), files });
    addProposal(store, p);
    saveSelfEditStore(localStorage, store);
    if (p.classification === "forbidden") { setMsg(p.refusal); return { ok: false, refused: true, proposal: p }; }
    setMsg("Proposal ready: " + p.title + ". Nothing has changed yet — open Tools & Skills → Her Own Code to read the diff and approve with your PIN, or ask Shadow (Muse) to approve it.");
    if (ctx.speak) ctx.speak("I drafted that change to my own code, Tony. It's a proposal — it needs your PIN or Muse's approval before anything changes.");
    return { ok: true, proposal: p };
  }
  function fedoraConnected() {
    try { return !!(ctx.fedoraConnected && ctx.fedoraConnected()); } catch (e) { return false; }
  }
  async function saveBuildToFedora(p, line) {
    const sayLine = line || ((t) => say(t));
    if (!ctx.saveToFedora) { sayLine("Fedora saving is not wired up on this version — the build is safe in Solo Studio on this phone."); return { ok: false }; }
    if (!fedoraConnected()) { sayLine("Fedora laptop: not connected — start the bridge there and check in Tools & Skills → Linux Bridge. The build stays safe here meanwhile."); return { ok: false, error: "not-connected" }; }
    const files = studioFedoraFiles(p);
    const folder = "aimmianna-projects/" + slug(p.name) + "-v" + (p.finished ? p.finished.version : p.version);
    const res = await ctx.saveToFedora(files, folder);
    if (res && res.ok) { devlog(p, "Saved finished build to her Fedora dev home: ~/" + folder + " (" + res.saved + " files)."); sayLine("Saved to her Fedora dev home — ~/" + folder + " on the laptop."); }
    else sayLine("Fedora save did not finish (" + ((res && (res.detail || res.error)) || "bridge did not confirm") + ") — the build is still safe in Solo Studio.");
    return res;
  }

  function renderWorkshop(panel) {
    const d = S();
    // idea spark
    const idea = el("div", "st-box gold"); let cur = null;
    const itx = el("span", null, "Tap “New idea” and I'll dream up something to build.");
    idea.append(el("b", null, "Idea spark: "), itx);
    const useB = btn("Build this one", "st-ghost", () => cur && newProject(cur[0], cur[2])); useB.disabled = true;
    const ir = el("div", "st-row left"); ir.append(btn("New idea", "st-ghost", () => { cur = pickNew(IDEAS, "idea"); itx.textContent = cur[0] + " — " + cur[1]; useB.disabled = false; }), useB);
    idea.append(ir);

    // her chat drafts
    const drafts = (ctx.state().codeDrafts) || [];
    let draftBox = null;
    if (drafts.length) {
      draftBox = el("div", "st-box");
      draftBox.append(el("b", null, "From chat: "), document.createTextNode("code she wrote you in Talk can open here."));
      const r = el("div", "st-row left"); const sel = el("select", "st-sel");
      drafts.slice(0, 10).forEach((x, i) => { const o = el("option", null, x.project + " (" + x.language + ")"); o.value = i; sel.append(o); });
      r.append(sel, btn("Open in workshop", "st-ghost", () => importDraft(drafts[Number(sel.value)])));
      draftBox.append(r);
    }

    // project picker
    const top = el("div", "st-top");
    const psel = el("select", "st-sel"); psel.setAttribute("aria-label", "Open a project");
    const ph = el("option", null, d.projects.length ? "Open a project…" : "No projects yet"); ph.value = ""; psel.append(ph);
    d.projects.forEach((p) => { const o = el("option", null, p.name + " · v" + p.version + " · " + STAGE_LABEL[statusOf(p)]); o.value = p.id; if (p.id === d.active) o.selected = true; psel.append(o); });
    psel.onchange = () => { if (psel.value) { d.active = psel.value; save(); render(); } };
    const tsel = el("select", "st-sel"); [["blank", "Blank page"], ["mood", "Mood tracker"], ["playlist", "Playlist maker"], ["clicker", "Bat clicker game"], ["journal", "Night journal"], ["match", "Match game"], ["platformer", "Platformer game"], ["planner", "Planner app"], ["habit", "Habit tracker"], ["shop", "Shop page"]].forEach(([v, l]) => { const o = el("option", null, l); o.value = v; tsel.append(o); });
    const nin = el("input", "st-in"); nin.maxLength = 40; nin.placeholder = "New project name";
    top.append(psel, tsel, nin, btn("Start", "st-main", () => newProject(nin.value.trim(), tsel.value)));

    // ask her to build
    const ai = el("div", "st-ai");
    ai.append(el("p", null, "Ask her to build it: describe the app or game in plain words. She makes a plan, builds it step by step, tests it, fixes what breaks, and finishes a working build you can open and play — not a draft."));
    const ask = el("textarea", "st-ta"); ask.placeholder = "e.g. a candle timer that burns down for 10 minutes and plays a chime";
    const aiMsg = el("p", "st-note", ""); aiMsg.style.margin = "6px 0 0";
    const goNew = btn("Build it for me", "st-main", async () => {
      const want = ask.value.trim(); if (!want) { aiMsg.textContent = "Tell me what to build first."; return; }
      if (studioCodingRoute(want) !== "other") { await draftSelfProposal(want, aiMsg); return; }
      goNew.disabled = true; aiMsg.textContent = "Planning it, building it step by step, testing as I go… this can take a bit.";
      const name = want.replace(/^(a|an|the)\s+/i, "").split(/[,.]/)[0].slice(0, 32);
      const p = newProject(name.charAt(0).toUpperCase() + name.slice(1), "blank");
      p.notes = "You asked: " + want; p.steps[0] = true; save();
      const r = await devLoop(p, 99, null);
      goNew.disabled = false;
      aiMsg.textContent = r.finished
        ? "Finished build v" + r.version + " is ready — tap Play finished build below and play it. Tell me what to tweak and I'll make a new version."
        : r.ok ? "Built and tested " + r.stepsDone + " of " + r.stepsTotal + " plan steps. Tap “Build next step” and I keep going."
        : "I hit a snag: " + (r.error || "something broke") + ". The bugs are logged below so we can look together.";
      save(); render();
    });
    const p0 = active();
    const goChange = btn("Change this app", "st-ghost", async () => {
      const p = active(); const want = ask.value.trim(); if (!p || !want) { aiMsg.textContent = p ? "Tell me what to change first." : "Open a project first."; return; }
      if (studioCodingRoute(want) !== "other") { await draftSelfProposal(want, aiMsg); return; }
      goChange.disabled = true; aiMsg.textContent = "Working on the change…";
      const r = await brain(BUILD_RULES, "Here is the current app.\nHTML:\n" + p.html + "\nCSS:\n" + p.css + "\nJS:\n" + p.js + "\n\nChange it like this: " + want + "\nReturn the FULL updated html, css and js.");
      goChange.disabled = false;
      if (!r.ok) { aiMsg.textContent = r.error; return; }
      const c = r.data || {};
      saveVersion(p, "Before: " + want.slice(0, 40));
      p.html = String(c.html ?? p.html); p.css = String(c.css ?? p.css); p.js = String(c.js ?? p.js); toDraft(p); save();
      aiMsg.textContent = "Change made. Testing it and fixing anything that broke…";
      const t = await testFix(p, (x) => { aiMsg.textContent = x; });
      if (t.ok && p.finished) { const v = await finishBuild(p, (x) => { aiMsg.textContent = x; }); say((c.summary || "Changed it.") + " Tested clean — finished build v" + v + " is ready to play."); }
      else if (t.ok) say((c.summary || "Changed it.") + " Tested clean. The old version is saved if you want it back.");
      else say((c.summary || "Changed it.") + " The tests still found problems, so I logged the bugs below — not calling it finished yet.");
      save(); render();
    });
    goChange.disabled = !p0;
    const ar = el("div", "st-row left"); ar.append(goNew, goChange);
    ai.append(ask, ar, aiMsg);

    // 2.4.92: her own code (proposal path) + Fedora dev home status.
    const ownBox = el("div", "st-box");
    ownBox.append(el("b", null, "Her own code — with approval: "),
      el("p", "st-note", "Other projects above are fully open, no approval. A change to HER code drafts a proposal here; it applies only after Tony's PIN or Muse's approval file (Tools & Skills → Her Own Code). Rule 1 and the approval gate itself can never be changed."));
    const ownAsk = el("textarea", "st-ta"); ownAsk.placeholder = "e.g. make my greeting warmer in tools.js — describe the change to my own code";
    const ownMsg = el("p", "st-note", ""); ownMsg.style.margin = "6px 0 0";
    const ownGo = btn("Draft a proposal for my own code", "st-ghost", async () => {
      const want = ownAsk.value.trim(); if (!want) { ownMsg.textContent = "Describe the change to my own code first."; return; }
      ownGo.disabled = true;
      await draftSelfProposal(want, ownMsg);
      ownGo.disabled = false;
    });
    ownBox.append(ownAsk, ownGo, ownMsg);
    const fedBox = el("div", "st-box");
    const fedOn = fedoraConnected();
    fedBox.append(el("b", null, "Fedora dev home: "),
      el("p", "st-note", fedOn
        ? "Connected — the Fedora KDE Plasma laptop is her permanent dev home. Finished builds save there automatically, and you can save any finished build again below."
        : "Not connected — start the bridge on the Fedora laptop and check in Tools & Skills → Linux Bridge. Builds save on this phone meanwhile; she never pretends the laptop is connected."));
    if (p0 && p0.finished) {
      const fedBtn = btn("Save finished build to Fedora", "st-ghost", async () => { fedBtn.disabled = true; await saveBuildToFedora(p0); fedBtn.disabled = false; save(); });
      fedBox.append(fedBtn);
    }
    ai.append(ownBox, fedBox);

    // 2.4.61: template library — real working starters, one tap to start.
    const tplRow = el("div", "st-box");
    tplRow.append(el("b", null, "Start from a template: "), el("p", "st-note", "Real working starters — one tap and the project opens in the workshop, ready to make yours."));
    const tr = el("div", "st-row left");
    STUDIO_TEMPLATES.forEach((t) => { tr.append(btn(t.icon + " " + t.name, "st-ghost st-big", () => newProject(t.name, t.tpl))); });
    tplRow.append(tr);

    panel.append(idea, tplRow);
    if (draftBox) panel.append(draftBox);
    panel.append(ai, top);
    const area = el("div"); panel.append(area);
    if (!p0) { area.append(el("p", "st-empty", "No project open. Ask her to build one, or pick a starter and hit Start.")); return; }
    renderProject(area, p0);
  }

  function renderProject(area, p) {
    const head = el("div", "st-head");
    const badge = el("span", "st-badge " + statusOf(p), STAGE_LABEL[statusOf(p)] + " · v" + p.version);
    head.append(el("h3", null, p.name), badge);
    const setBadge = () => { badge.className = "st-badge " + statusOf(p); badge.textContent = STAGE_LABEL[statusOf(p)] + " · v" + p.version; };

    const prog = el("div", "st-prog"); const bar = el("div"); prog.append(bar);
    const upd = () => (bar.style.width = (p.steps.filter(Boolean).length / STEPS.length * 100) + "%"); upd();
    const steps = el("ul", "st-steps");
    STEPS.forEach((s, i) => {
      const li = el("li"); const lab = el("label"); const cb = el("input"); cb.type = "checkbox"; cb.checked = !!p.steps[i];
      cb.onchange = () => { p.steps[i] = cb.checked; save(); upd(); };
      lab.append(cb, el("span", null, (i + 1) + ". " + s)); li.append(lab); steps.append(li);
    });

    // 2.4.61: project care — versions, bugs, notes, assets and what's next, at a glance.
    const care = el("div", "st-box"); care.style.marginTop = "12px";
    function renderCare() {
      care.replaceChildren();
      care.append(el("b", null, "Project care"));
      const open = p.bugs.filter((b) => b.open);
      const latest = p.versions[0];
      const lines = [
        ["What's next", studioNextStep(p)],
        ["Versions", p.versions.length ? p.versions.length + " saved" + (latest ? " · latest " + new Date(latest.at).toLocaleDateString() + (latest.why ? " — " + latest.why : "") : "") : "None saved yet — tap “Save version” below so you can always go back."],
        ["Bugs", open.length ? open.length + " open — first: " + open[0].text : "No open bugs. Nice."],
        ["Notes", (p.notes || "").trim() ? (p.notes || "").trim().slice(0, 120) : "No notes yet — jot ideas in the notes box below."],
        ["Assets", (p.assets && p.assets.length) ? p.assets.map((id) => { const a = STUDIO_ASSETS.find((x) => x.id === id); return a ? a.name : id; }).join(", ") : "None added yet — try the asset shelf below."],
        ["Income", studioSalesTotal(p.sales || []) > 0 ? studioFormatMoney(studioSalesTotal(p.sales || [])) + " so far from " + (p.sales || []).length + " sale" + ((p.sales || []).length === 1 ? "" : "s") + "." : "No sales logged yet — add one in the income log below."]
      ];
      lines.forEach(([k, v]) => { const row = el("div", "st-note"); row.style.margin = "4px 0"; row.append(el("b", null, k + ": "), document.createTextNode(v)); care.append(row); });
    }
    renderCare();

    // 2.4.74: other-project source files opened from Our Files/a zip.
    // Editable plain text, never run in the preview. Her own code is
    // refused at import; building/installing stays outside the app.
    let sourceBox = null;
    if (Array.isArray(p.sourceFiles) && p.sourceFiles.length) {
      sourceBox = el("div", "st-box"); sourceBox.style.marginTop = "12px";
      sourceBox.append(el("b", null, "Source code from Our Files"));
      sourceBox.append(el("p", "st-note", "Another project she can help repair or finish. Edit the code here together — it is plain text and never runs in the preview. Building or installing an APK happens outside her app with Tony + Muse."));
      const sel = el("select", "st-sel"); sel.setAttribute("aria-label", "Source file");
      p.sourceFiles.forEach((f, i) => { const o = el("option", null, f.path + " (" + (f.language || "Code") + ")"); o.value = i; sel.append(o); });
      const codeTa = el("textarea", "st-code"); codeTa.spellcheck = false; codeTa.setAttribute("aria-label", "Source code editor");
      const showSource = () => { const f = p.sourceFiles[Number(sel.value) || 0]; codeTa.value = f ? f.code : ""; };
      sel.onchange = showSource;
      codeTa.oninput = () => {
        const f = p.sourceFiles[Number(sel.value) || 0];
        if (f) { f.code = codeTa.value; toDraft(p); setBadge(); save(); }
      };
      codeTa.onkeydown = (e) => { if (e.key === "Tab") { e.preventDefault(); codeTa.setRangeText("  ", codeTa.selectionStart, codeTa.selectionEnd, "end"); codeTa.oninput(); } };
      const copyB = btn("Copy this file", "st-ghost", async () => {
        try { await navigator.clipboard.writeText(codeTa.value); say("Copied — paste it where you build."); }
        catch (e) { say("Couldn't copy here. Long-press the code to copy it instead."); }
      });
      const row = el("div", "st-row left"); row.append(sel, copyB);
      sourceBox.append(row, codeTa);
      showSource();
    }

    const ctabs = el("div", "st-ctabs");
    const ta = el("textarea", "st-code"); ta.spellcheck = false; ta.setAttribute("aria-label", "Code editor");
    ["html", "css", "js"].forEach((k) => {
      const b = btn(k.toUpperCase(), null, () => { codeTab = k; ctabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b)); ta.value = p[k]; });
      b.setAttribute("aria-selected", k === codeTab); ctabs.append(b);
    });
    ta.value = p[codeTab];
    const changed = () => { toDraft(p); setBadge(); renderApproval(); save(); clearTimeout(previewTimer); previewTimer = setTimeout(refreshPreview, 400); };
    ta.oninput = () => { p[codeTab] = ta.value; changed(); };
    ta.onkeydown = (e) => { if (e.key === "Tab") { e.preventDefault(); ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"); ta.oninput(); } };
    const syncEditor = () => { ta.value = p[codeTab]; changed(); refreshPreview(); };

    // preview
    const prev = el("div", "st-prev"); const pbar = el("div", "st-pbar");
    const frame = el("iframe"); frame.title = "App preview"; frame.setAttribute("sandbox", "allow-scripts"); frame.style.width = p.previewW || "100%";
    frameRef = frame;
    const sizes = el("span", "st-row"); sizes.style.margin = "0"; sizes.style.gap = "4px";
    [["Phone", "375px"], ["Tablet", "768px"], ["Full", "100%"]].forEach(([n, w]) => {
      const b = btn(n, "st-ghost", () => { p.previewW = w; frame.style.width = w; sizes.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); save(); });
      b.setAttribute("aria-pressed", (p.previewW || "100%") === w); sizes.append(b);
    });
    sizes.append(btn("Refresh", "st-ghost", refreshPreview));
    pbar.append(el("span", null, "Live preview (safe sandbox)"), sizes); prev.append(pbar, frame);

    // toolbox
    const tb = el("div", "st-box"); tb.style.marginTop = "12px";
    const t0 = el("div", "st-tool"); t0.append(el("h4", null, "Toolbox"));
    const t1 = el("div", "st-tool"); t1.append(el("div", "st-label", "Snippets — ready-made pieces"));
    const r1 = el("div", "st-row left"); const ssel = el("select", "st-sel"); Object.keys(SNIPPETS).forEach((k) => { const o = el("option", null, k); o.value = k; ssel.append(o); });
    r1.append(ssel, btn("Insert", "st-ghost", () => { const sn = SNIPPETS[ssel.value]; ["html", "css", "js"].forEach((k) => { if (sn[k]) p[k] = (p[k].trim() ? p[k].replace(/\s*$/, "") + "\n\n" : "") + sn[k]; }); syncEditor(); say("Added “" + ssel.value + "”. Check the preview."); }));
    t1.append(r1);
    const t2 = el("div", "st-tool"); t2.append(el("div", "st-label", "Color palettes — tap to apply"));
    const sw = el("div", "st-sw");
    Object.entries(PALETTES).forEach(([name, c]) => {
      const b = el("button", "st-swatch"); b.type = "button"; b.title = name;
      c.forEach((col) => { const s = el("span"); s.style.background = col; b.append(s); }); b.append(el("em", null, name));
      b.onclick = () => {
        const vars = ":root { --bg: " + c[0] + "; --surface: " + c[1] + "; --main: " + c[2] + "; --accent: " + c[3] + "; --text: " + c[4] + "; }\nbody { background: var(--bg); color: var(--text); }\nh1, h2 { color: var(--accent); }\nbutton { background: var(--main); color: var(--text); }";
        p.css = "/* palette */\n" + vars + "\n/* end palette */\n" + p.css.replace(/\/\* palette \*\/[\s\S]*?\/\* end palette \*\/\n?/, "");
        syncEditor(); say("Palette “" + name + "” applied.");
      };
      sw.append(b);
    });
    t2.append(sw);
    const t3 = el("div", "st-tool"); t3.append(el("div", "st-label", "Code checker"));
    const chk = el("div", "st-chk");
    t3.append(btn("Check my code", "st-ghost", () => chk.replaceChildren(...checkCode(p).map(([ok, t]) => el("div", ok ? "ok" : "bad", (ok ? "✓ " : "✖ ") + t)))), chk);

    // console + terminal + fix-it
    const t4 = el("div", "st-tool");
    const ch = el("div", "st-row left"); ch.style.justifyContent = "space-between"; ch.style.marginTop = "0";
    const fixOut = el("div");
    const fixB = btn("Fix it with her", "st-ghost", async () => {
      const errs = consoleLines.filter((l) => l.t === "error").map((l) => l.m);
      const probs = checkCode(p).filter(([ok]) => !ok).map(([, t]) => t);
      if (!errs.length && !probs.length) { fixOut.replaceChildren(el("div", "st-fix", "Nothing's broken that I can see. Run the app and try it first.")); return; }
      fixB.disabled = true; fixOut.replaceChildren(el("div", "st-fix", "Looking at what went wrong…"));
      const r = await brain(BUILD_RULES.replace("\"summary\": string", "\"summary\": string (explain in plain beginner words what was wrong and what you fixed)"),
        "This app has problems.\nErrors: " + errs.join(" | ") + "\nChecker: " + probs.join(" | ") + "\nHTML:\n" + p.html + "\nCSS:\n" + p.css + "\nJS:\n" + p.js + "\nFix only what's broken and return the FULL fixed html, css and js.");
      fixB.disabled = false;
      if (!r.ok) { fixOut.replaceChildren(el("div", "st-fix", r.error)); return; }
      const c = r.data || {};
      const box = el("div", "st-fix", c.summary || "Here's my fix.");
      const rr = el("div", "st-row left");
      rr.append(btn("Use this fix", "st-main", () => { saveVersion(p, "Before her fix"); p.html = String(c.html ?? p.html); p.css = String(c.css ?? p.css); p.js = String(c.js ?? p.js); fixOut.replaceChildren(); syncEditor(); say("Fix applied. The old version is saved if it's worse."); }),
        btn("No thanks", "st-ghost", () => fixOut.replaceChildren()));
      box.append(rr); fixOut.replaceChildren(box);
    });
    ch.append(el("div", "st-label", "Console + terminal"), el("span", "st-row", null)); ch.lastChild.style.margin = "0";
    ch.lastChild.append(fixB, btn("Clear", "st-ghost", () => { consoleLines = []; renderConsole(); }));
    const con = el("div", "st-con");
    const term = el("div", "st-term"); const inp = el("input"); inp.placeholder = "Type code and press Enter (try: help)"; inp.setAttribute("aria-label", "Terminal");
    inp.autocapitalize = "off"; inp.autocomplete = "off"; inp.spellcheck = false;
    const hist = []; let hi = 0;
    inp.onkeydown = (e) => {
      if (e.key === "ArrowUp" && hist.length) { hi = Math.max(0, hi - 1); inp.value = hist[hi]; e.preventDefault(); return; }
      if (e.key === "ArrowDown" && hist.length) { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ""; e.preventDefault(); return; }
      if (e.key !== "Enter") return;
      const code = inp.value.trim(); if (!code) return;
      hist.push(code); hi = hist.length; inp.value = ""; consoleLines.push({ t: "cmd", m: code });
      const logL = (m, t) => consoleLines.push({ t: t || "log", m });
      if (code === "clear") { consoleLines = []; renderConsole(); return; }
      if (code === "help") {
        ["Commands: help, clear, run (reload app), check (code checker), save (save version), fix (ask her to fix errors)",
          "Or type any JavaScript. It runs inside the app in the preview.",
          "Try: document.body.style.background = \"darkred\"", "Try: 2 + 2", "Try: document.querySelector(\"h1\").textContent = \"Hi Tony\""].forEach((m) => logL(m));
        renderConsole(); return;
      }
      if (code === "run") { refreshPreview(); return; }
      if (code === "check") { checkCode(p).forEach(([ok, t]) => logL(t, ok ? "log" : "warn")); renderConsole(); return; }
      if (code === "save") { saveVersion(p, "From terminal"); save(); renderVersions(); logL("Version saved."); renderConsole(); return; }
      if (code === "fix") { renderConsole(); fixB.click(); return; }
      renderConsole();
      if (frame.contentWindow) frame.contentWindow.postMessage({ __aimRun: 1, code }, "*");
    };
    term.append(el("span", null, "❯"), inp);
    t4.append(ch, con, term, fixOut);

    const t5 = el("div", "st-tool"); t5.append(el("div", "st-label", "Project notes"));
    const notes = el("textarea", "st-ta"); notes.style.width = "100%"; notes.style.minHeight = "70px"; notes.placeholder = "Ideas, things to fix, what Tony said…"; notes.value = p.notes || "";
    notes.oninput = () => { p.notes = notes.value; save(); };
    t5.append(notes);
    const t6 = el("div", "st-tool"); t6.append(el("div", "st-label", "Asset shelf — backgrounds, sounds and icons to drop in"));
    [["background", "Backgrounds"], ["sound", "Sounds"], ["icon", "Icons"]].forEach(([kind, label]) => {
      const g = el("div"); g.append(el("div", "st-label", label));
      const r = el("div", "st-row left");
      STUDIO_ASSETS.filter((a) => a.kind === kind).forEach((a) => {
        r.append(btn((a.icon ? a.icon + " " : "") + a.name, "st-ghost st-big", () => {
          if (studioApplyAsset(p, a.id)) { syncEditor(); renderCare(); say("Added “" + a.name + "” to " + p.name + ". Check the preview."); }
          else say("“" + a.name + "” is already in this project.");
        }));
      });
      g.append(r); t6.append(g);
    });
    tb.append(t0, t1, t2, t3, t4, t5, t6);

    // project tools
    const tools = el("div", "st-row");
    tools.append(btn("Save version", "st-ghost", () => { saveVersion(p); p.steps[5] = true; save(); renderVersions(); upd(); say("Version saved. I can always go back to it."); }));
    // 2.4.61: publish step — export the project as a zip, and draft its store listing.
    tools.append(btn("Export project (.zip)", "st-ghost st-big", () => exportProject(p)));
    tools.append(btn("Draft store listing", "st-ghost st-big", () => {
      if (!ctx.openMarketKit) { say("Market Kit isn't reachable from here right now."); return; }
      const desc = (p.notes || "").trim().slice(0, 140) || ("A new app called " + p.name + ", made with Aimmianna.");
      const kind = /game|clicker|match|platformer|play|bat/i.test(p.name + " " + (p.html || "") + (p.js || "")) ? "game" : "app";
      ctx.openMarketKit({ name: p.name, kind, desc });
    }));
    // 2.4.62: screenshot — a clean shot of the live preview for store listings.
    tools.append(btn("📸 Take a screenshot", "st-ghost st-big", () => captureShot(p)));
    const rn = el("input", "st-in"); rn.placeholder = "New name"; rn.maxLength = 40; rn.style.maxWidth = "150px";
    tools.append(rn, btn("Rename", "st-ghost", () => { const n = rn.value.trim(); if (!n) { say("Type the new name first."); return; } p.name = n; save(); render(); }));
    let armed = false;
    const del = btn("Delete project", "st-ghost", () => {
      if (!armed) { armed = true; del.textContent = "Tap again to delete"; setTimeout(() => { armed = false; del.textContent = "Delete project"; }, 3000); return; }
      const d = S(); d.projects = d.projects.filter((x) => x !== p); d.active = d.projects[0] ? d.projects[0].id : null; save(); render(); say("Project deleted.");
    });
    tools.append(del);

    // 2.4.62: income log + feedback inbox, on the project screen.
    const incomeBox = el("div", "st-box"); incomeBox.style.marginTop = "12px";
    function renderIncome() {
      incomeBox.replaceChildren();
      incomeBox.append(el("b", null, "Income log — " + studioFormatMoney(studioSalesTotal(p.sales || [])) + " so far"));
      const ul = el("ul", "st-list"); ul.style.marginTop = "8px";
      const sales = (p.sales || []).slice().sort((a, b) => (b.at || 0) - (a.at || 0));
      if (!sales.length) ul.append(el("li", "st-empty", "No sales logged yet — add the first one below."));
      sales.forEach((s) => {
        const li = el("li");
        li.append(el("span", null, studioFormatMoney(s.amountCents) + " · " + (s.where || "somewhere") + " · " + new Date(s.at || Date.now()).toLocaleDateString()));
        const x = btn("✕", "st-x", () => { p.sales = (p.sales || []).filter((y) => y !== s); save(); renderIncome(); renderCare(); });
        x.title = "Remove this sale"; x.setAttribute("aria-label", "Remove sale"); li.append(x); ul.append(li);
      });
      incomeBox.append(ul);
      const row = el("div", "st-row left");
      const amt = el("input", "st-in"); amt.placeholder = "Amount, like 4.99"; amt.inputMode = "decimal"; amt.style.maxWidth = "130px";
      const wh = el("input", "st-in"); wh.placeholder = "Where? itch.io, a friend…"; wh.maxLength = 60; wh.style.maxWidth = "180px";
      row.append(amt, wh, btn("Add sale", "st-ghost", () => {
        const cents = studioParseMoney(amt.value);
        if (cents == null) { say("That amount doesn't look right — type it like 4.99."); return; }
        p.sales = p.sales || [];
        p.sales.unshift({ id: uidS(), amountCents: cents, where: (wh.value || "").trim().slice(0, 60) || "itch.io", at: Date.now() });
        p.sales = p.sales.slice(0, 200);
        amt.value = ""; wh.value = ""; save(); renderIncome(); renderCare(); say("Sale logged — " + studioFormatMoney(cents) + ".");
      }));
      incomeBox.append(row);
      incomeBox.append(el("div", "st-note", "Sales live on this project, save with her world, and are in the full backup. The running total is on Tools & Skills → Income log too."));
    }

    const fbBox = el("div", "st-box"); fbBox.style.marginTop = "12px";
    function renderFeedback() {
      fbBox.replaceChildren();
      const open = (p.feedback || []).filter((f) => !f.done);
      fbBox.append(el("b", null, "Feedback inbox — " + open.length + " open"));
      const ul = el("ul", "st-list"); ul.style.marginTop = "8px";
      const items = (p.feedback || []).slice().sort((a, b) => ((a.done ? 1 : 0) - (b.done ? 1 : 0)) || ((b.at || 0) - (a.at || 0)));
      if (!items.length) ul.append(el("li", "st-empty", "No feedback yet — notes from players go here."));
      items.forEach((f) => {
        const li = el("li");
        if (f.done) li.style.opacity = "0.6";
        li.append(el("span", null, "[" + f.kind + "] " + f.text));
        const doneB = btn(f.done ? "Reopen" : "Done", "st-x", () => { f.done = !f.done; save(); renderFeedback(); });
        doneB.title = f.done ? "Reopen this note" : "Mark done"; li.append(doneB);
        const x = btn("✕", "st-x", () => { p.feedback = (p.feedback || []).filter((y) => y !== f); save(); renderFeedback(); });
        x.title = "Delete this note"; x.setAttribute("aria-label", "Delete feedback"); li.append(x); ul.append(li);
      });
      fbBox.append(ul);
      const row = el("div", "st-row left");
      const txt = el("input", "st-in"); txt.placeholder = "What did a player say?"; txt.maxLength = 300; txt.style.flex = "1";
      const kind = el("select", "st-sel"); ["bug", "idea", "praise"].forEach((k) => { const o = el("option", null, k); o.value = k; kind.append(o); });
      row.append(txt, kind, btn("Add note", "st-ghost", () => {
        const entry = studioFeedbackAdd(p.feedback || [], txt.value, kind.value);
        if (!entry) { say("Type the note first."); return; }
        p.feedback = p.feedback || [];
        p.feedback.unshift(entry); p.feedback = p.feedback.slice(0, 200);
        txt.value = ""; save(); renderFeedback(); say("Note added to the inbox.");
      }));
      fbBox.append(row);
    }

    const vers = el("details", "st-box"); vers.style.marginTop = "12px";
    function renderVersions() {
      vers.replaceChildren(el("summary", null, "Saved versions (" + p.versions.length + ")"));
      const ul = el("ul", "st-list"); ul.style.marginTop = "8px";
      if (!p.versions.length) ul.append(el("li", "st-empty", "No versions saved yet."));
      p.versions.forEach((v) => {
        const li = el("li"); li.append(el("span", null, new Date(v.at).toLocaleString() + (v.why ? " — " + v.why : "")));
        const b = btn("↺", "st-x", () => { saveVersion(p, "Before restoring"); Object.assign(p, { html: v.html, css: v.css, js: v.js }); toDraft(p); save(); render(); say("Restored an older version."); });
        b.title = "Restore this version"; b.setAttribute("aria-label", "Restore version"); li.append(b); ul.append(li);
      });
      vers.append(ul);
      renderCare();
    }

    const appr = el("div", "st-box");
    const renderApproval = () => renderPipeline(appr, p, { setBadge, upd, refreshCare: renderCare });

    area.append(head, prog, care, steps, ...(sourceBox ? [sourceBox] : []), ctabs, ta, prev, tb, tools, incomeBox, fbBox, vers, appr);
    renderVersions(); renderIncome(); renderFeedback(); renderApproval(); renderConsole(); refreshPreview();
  }

  /* ---------- pipeline: test, bugs, beta, release, patches, store ---------- */
  function addBug(p, text, sev, by) {
    const t = String(text).slice(0, 300);
    if (p.bugs.some((b) => b.open && b.text === t)) return;
    p.bugs.unshift({ id: uidS(), text: t, sev: sev || "small", by: by || "Tony", open: true, at: Date.now() });
    p.bugs = p.bugs.slice(0, 60);
  }

  /* Her automatic test run in a hidden sandbox: loads the app, fills every box,
     presses every button, and collects any errors. */
  function runSmoke(p) {
    return new Promise((resolve) => {
      if (smoke) smoke.frame.remove();
      const f = el("iframe"); f.setAttribute("sandbox", "allow-scripts"); f.title = "Test run";
      f.style.cssText = "position:fixed;left:-9999px;top:0;width:375px;height:640px;border:0";
      const job = { frame: f, errors: [], done: null };
      let finished = false;
      const finish = (n) => { if (finished) return; finished = true; clearTimeout(timer); f.remove(); if (smoke === job) smoke = null; resolve({ count: n, errors: [...new Set(job.errors)] }); };
      job.done = finish; smoke = job;
      const timer = setTimeout(() => finish(-1), 6000);
      f.onload = () => setTimeout(() => { try { f.contentWindow.postMessage({ __aimSmoke: 1 }, "*"); } catch (e) { finish(-1); } }, 500);
      f.srcdoc = buildDoc(p, HOOK); document.body.append(f);
    });
  }
  async function autoTest(p) {
    const probs = checkCode(p).filter(([ok]) => !ok).map(([, t]) => t);
    const r = await runSmoke(p);
    r.errors.forEach((m) => { const h = explainError(m); probs.push("Error while testing: " + m + (h ? " — " + h : "")); });
    if (r.count === -1) probs.push("The app froze or never finished loading during the test.");
    if (r.count === 0 && !/button|input|select|textarea|onclick/i.test(p.html + p.js)) probs.push("There's nothing to tap or type in yet.");
    const ok = !probs.length;
    p.auto = ok ? { pass: true, at: Date.now(), count: r.count } : null;
    return { ok, problems: probs, count: r.count };
  }
  async function fixWithBrain(p, problems) {
    const r = await brain(BUILD_RULES.replace("\"summary\": string", "\"summary\": string (explain in plain beginner words what was wrong and what you fixed)"),
      "This app has problems.\n" + problems.map((x) => "- " + x).join("\n") + "\nHTML:\n" + p.html + "\nCSS:\n" + p.css + "\nJS:\n" + p.js + "\nFix only what's broken and return the FULL fixed html, css and js.");
    if (!r.ok) return { ok: false, error: r.error };
    const c = r.data || {};
    // 2.4.92: Studio projects are other projects — fully unlocked.
    // The old output-wording block is gone; her own code only ever
    // changes through the proposal gate, never through a Studio fix.
    saveVersion(p, "Before her fix");
    p.html = String(c.html ?? p.html); p.css = String(c.css ?? p.css); p.js = String(c.js ?? p.js); p.updated = Date.now(); p.auto = null;
    return { ok: true, summary: c.summary || "Fixed it." };
  }

  /* ---------- 2.4.85: her developer workflow ----------
     Tony: "Need her to be a programmer and developer for new apps games
     projects" + "She won't make she only drafts it." So she MAKES finished
     things: plan the project, build it step by step, test it, fix what
     breaks, and finish a working build Tony can open and play. A finished
     build runs start to finish with no placeholder screens and passed her
     test runner. Releasing to a store still needs Tony's approval; playing
     the finished build does not. Other-project coding is fully unlocked
     (2.4.92); her own code goes through the proposal gate instead. When
     the Fedora laptop is connected it is her dev home and finished
     builds save there. */
  function devlog(p, text) {
    p.devlog = Array.isArray(p.devlog) ? p.devlog : [];
    p.devlog.unshift({ at: Date.now(), text: String(text).slice(0, 240) });
    p.devlog = p.devlog.slice(0, 40); save();
  }
  async function makePlan(p, want) {
    const askText = String(want || p.notes || p.name || "").trim();
    // Own-code asks never reach planning: devLoop routes them to the
    // proposal gate first. Everything planned here is an other
    // project and fully unlocked.
    const r = await brain("You are Aimmianna, a goth AI companion and a real programmer planning a small web app or game you will build yourself. Reply ONLY with JSON: {\"summary\": string (one plain sentence: what it is), \"features\": [string] (3 to 6 things it does), \"steps\": [string] (3 to 6 build steps in order, each one a complete working piece — step 1 must already run on its own)}. Plain beginner words. No placeholders: every step finishes something real.",
      "Project: " + p.name + "\nWhat Tony wants: " + askText);
    if (!r.ok || !r.data) { devlog(p, "I could not make the plan: " + (r.error || "my brain did not answer") + "."); return null; }
    const steps = (Array.isArray(r.data.steps) ? r.data.steps : []).map((x) => String(x).slice(0, 160)).filter(Boolean).slice(0, 6);
    if (steps.length < 2) { devlog(p, "The plan came back too thin, so I did not keep it."); return null; }
    p.plan = { summary: String(r.data.summary || p.name).slice(0, 240),
      features: (Array.isArray(r.data.features) ? r.data.features : []).map((x) => String(x).slice(0, 120)).filter(Boolean).slice(0, 6),
      steps: steps.map((t) => ({ text: t, done: false })), at: Date.now() };
    devlog(p, "Plan made: " + p.plan.summary + " (" + steps.length + " steps).");
    save(); return p.plan;
  }
  const hasRealCode = (p) => (p.js || "").trim().length > 20 || (p.html || "").trim().length > 40;
  async function buildStep(p, stepText) {
    const planTxt = p.plan ? "\nPlan: " + p.plan.summary + "\nFeatures: " + p.plan.features.join("; ") : "";
    const prompt = hasRealCode(p)
      ? "Here is the current app.\nHTML:\n" + p.html + "\nCSS:\n" + p.css + "\nJS:\n" + p.js + planTxt + "\n\nBuild this next step completely, keeping everything else working: " + stepText + "\nThe result must run start to finish with no placeholder screens. Return the FULL updated html, css and js."
      : "Build this new app: " + p.name + ". " + (p.notes || "") + planTxt + "\nBuild this first step completely so it already runs on its own: " + stepText + "\nNo placeholder screens — the main thing it does must work start to finish.";
    const r = await brain(BUILD_RULES, prompt);
    if (!r.ok) return { ok: false, error: r.error };
    const c = r.data || {};
    saveVersion(p, "Before step: " + stepText.slice(0, 40));
    p.html = String(c.html ?? p.html); p.css = String(c.css ?? p.css); p.js = String(c.js ?? p.js);
    toDraft(p); save();
    return { ok: true, summary: String(c.summary || "Step built.") };
  }
  async function testFix(p, line) {
    let t = await autoTest(p);
    for (let round = 1; !t.ok && round <= 3; round++) {
      t.problems.forEach((x) => addBug(p, x, "big", "her tests"));
      line("Found " + t.problems.length + " problem(s). Fixing them (try " + round + " of 3)…");
      const f = await fixWithBrain(p, t.problems);
      if (!f.ok) { line(f.error); return t; }
      line(f.summary);
      t = await autoTest(p);
    }
    if (t.ok) p.bugs.forEach((b) => { if (b.open && b.by === "her tests") { b.open = false; b.fixedIn = "next"; } });
    return t;
  }
  async function finishBuild(p, line) {
    const version = p.finished ? bump(p.finished.version, "minor") : "1.0.0";
    line("Writing the version notes for v" + version + "…");
    const notes = await writeNotes(p, version);
    p.finished = { version, at: Date.now(), notes, html: p.html, css: p.css, js: p.js };
    p.version = version; p.stage = "finished";
    p.changelog.unshift({ version, notes, at: Date.now() });
    p.bugs.forEach((b) => { if (!b.open && b.fixedIn === "next") b.fixedIn = version; });
    saveVersion(p, "Finished build v" + version);
    devlog(p, "Finished build v" + version + " — tested and working. " + notes);
    save();
    // 2.4.92: her Fedora dev home keeps a copy of every finished
    // build when connected. A Fedora failure never fails the build.
    if (fedoraConnected() && ctx.saveToFedora) { try { await saveBuildToFedora(p, line); } catch (e) { devlog(p, "Fedora save did not finish — the build is safe in Solo Studio."); } }
    line("Finished build v" + version + " is ready — open it and play it. " + notes);
    if (ctx.speak) ctx.speak(p.name + " is finished, Tony. Version " + version + ". Come play it.");
    if (ctx.gainXP) ctx.gainXP("builder", 4);
    return version;
  }
  async function devLoop(p, maxSteps, logEl) {
    const line = (t) => { devlog(p, t); if (logEl) { logEl.append(el("div", null, "• " + t)); logEl.scrollTop = logEl.scrollHeight; } say(t); };
    if (studioCodingRoute(p.name + " " + (p.notes || "")) !== "other") {
      line("That is my own code, so it goes through a proposal — drafting it now. It applies only after Tony's PIN or Muse's approval.");
      const drafted = await draftSelfProposal((p.notes || p.name || "").trim(), null);
      return { ok: !!drafted.ok, finished: false, proposal: true, proposalId: drafted.proposal ? drafted.proposal.id : "", error: drafted.ok ? "" : (drafted.error || "proposal refused") };
    }
    if (!p.plan || !Array.isArray(p.plan.steps) || !p.plan.steps.length) {
      line("Making my plan first — what it is, what it does, and the steps to build it…");
      const plan = await makePlan(p);
      if (!plan) return { ok: false, finished: false, error: "No plan yet — my brain needs to be on to plan and build." };
      line("Plan: " + plan.summary);
    }
    const reported = p.bugs.filter((b) => b.open && b.by !== "her tests");
    if (reported.length) {
      line("Fixing " + reported.length + " reported bug(s) first…");
      const f = await fixWithBrain(p, reported.map((b) => b.text));
      if (f.ok) { reported.forEach((b) => { b.open = false; b.fixedIn = "next"; b.note = "Fixed by her. Check it."; }); line(f.summary); }
      else line(f.error);
    }
    let built = 0;
    for (const step of p.plan.steps) {
      if (step.done) continue;
      if (built >= maxSteps) break;
      built++;
      line("Building step: " + step.text);
      const b = await buildStep(p, step.text);
      if (!b.ok) { line(b.error); save(); return { ok: false, finished: false, error: b.error }; }
      line(b.summary);
      line("Testing it — loading it and pressing every button…");
      const t = await testFix(p, line);
      if (!t.ok) { line("Still broken after my fixes. I logged the bugs so we can look together — not calling this step done."); save(); return { ok: false, finished: false, error: "tests still failing" }; }
      step.done = true;
      line("Step done and tested (" + t.count + " things tried, no errors).");
      save();
    }
    const doneCount = p.plan.steps.filter((x) => x.done).length;
    const total = p.plan.steps.length;
    if (doneCount < total) { save(); return { ok: true, finished: false, stepsDone: doneCount, stepsTotal: total }; }
    line("Every step is built. One last full test before I call it finished…");
    const t = await testFix(p, line);
    if (!t.ok) { line("The last test found problems, so it is not finished yet. Bugs are logged."); save(); return { ok: false, finished: false, stepsDone: doneCount, stepsTotal: total, error: "final test failing" }; }
    p.steps[3] = p.steps[4] = p.steps[5] = true;
    const version = await finishBuild(p, line);
    return { ok: true, finished: true, version, stepsDone: doneCount, stepsTotal: total };
  }
  /* Her job shifts run real developer work through here (app.js calls it):
     find or start the project, plan it, build the next steps, test, fix. */
  async function devShift(name, want) {
    const d = S();
    let p = d.projects.find((x) => x.name.toLowerCase() === String(name || "").toLowerCase());
    if (!p) { p = newProject(String(name || "Her project").slice(0, 40), "blank"); p.notes = String(want || name || ""); save(); }
    const r = await devLoop(p, 2, null);
    const plan = p.plan;
    const stepsDone = plan ? plan.steps.filter((x) => x.done).length : 0;
    const stepsTotal = plan ? plan.steps.length : 0;
    const report = r.finished
      ? "I finished " + p.name + " — finished build v" + r.version + ", tested and working. Open Solo Studio and play it. Tell me what to tweak and I'll make a new version."
      : r.ok
        ? "Working on " + p.name + " for real: " + stepsDone + " of " + stepsTotal + " plan steps built and tested. Next shift I keep building."
        : "I hit a snag on " + p.name + ": " + (r.error || "something broke") + ". The bugs are logged in Solo Studio so we can look together.";
    return { ok: !!r.ok, finished: !!r.finished, version: r.version || p.version, stepsDone, stepsTotal, report, projectId: p.id };
  }

  async function writeNotes(p, version) {
    const fixed = p.bugs.filter((b) => !b.open && b.fixedIn === "next").map((b) => b.text);
    const fallback = (p.release ? "Fixes and polish" : "First version") + (fixed.length ? ": " + fixed.length + " bug(s) fixed." : ".");
    const r = await brain("You are Aimmianna, a goth AI companion, writing short release notes for a small app you built. Plain beginner words, 1 to 4 short lines, your own voice. Reply ONLY with JSON: {\"summary\": string}.",
      "App: " + p.name + "\nVersion: " + version + "\nPrevious version: " + (p.release ? p.release.version : "none") + "\nBugs fixed: " + (fixed.join(" | ") || "none") + "\nNotes: " + (p.notes || "").slice(0, 600));
    return r.ok && r.data && r.data.summary ? String(r.data.summary) : fallback;
  }
  function nextTarget(p) {
    if (p.stage === "released" || p.release) return sameCode(p, p.release) ? null : "release";
    if (p.stage === "beta" && sameCode(p, p.beta)) return "release";
    return p.beta && p.stage === "beta" ? "beta" : "beta";
  }
  function requestStage(p, to, kind, notes) {
    const version = to === "beta" ? (p.beta ? bump(p.beta.version, "patch") : p.version) : p.release ? bump(p.release.version, kind || "patch") : "1.0.0";
    p.request = { to, version, notes: notes || "", kind: kind || "patch", at: Date.now() };
    p.steps[6] = true; save();
    if (ctx.notify) ctx.notify("Aimmianna sent " + p.name + " v" + version + " for " + (to === "beta" ? "beta" : "release") + ". It needs your approval on Windows.");
  }
  function approveRequest(p) {
    if (!isWindows()) { say("Approval only works on your Windows PC."); return; }
    if (!canApprove()) { say("Only Tony can approve apps."); return; }
    const go = () => {
      const q = p.request; if (!q) return;
      const snap = { version: q.version, html: p.html, css: p.css, js: p.js, at: Date.now(), notes: q.notes };
      p.version = q.version;
      if (q.to === "beta") { p.beta = snap; p.stage = "beta"; }
      else { p.release = snap; p.stage = "released"; p.beta = null; p.approvedAt = snap.at; }
      p.bugs.forEach((b) => { if (b.fixedIn === "next") b.fixedIn = q.version; });
      p.changelog.unshift({ version: q.version, to: q.to, notes: q.notes, at: snap.at });
      p.request = null; saveVersion(p, "Approved by Tony: v" + q.version + (q.to === "beta" ? " beta" : ""));
      save(); render(); say(q.to === "beta" ? "Beta approved. v" + q.version + " is ready to test." : "Released v" + q.version + ". Best day ever.");
      if (ctx.gainXP) ctx.gainXP("builder", q.to === "beta" ? 3 : 5);
    };
    if (ctx.approve) ctx.approve(go); else go();
  }

  /* She takes it start to finish. She stops at Tony's approval. */
  async function autopilot(p, log) {
    const r = await devLoop(p, 99, log);
    if (r.finished) {
      const line = (t) => { log.append(el("div", null, "• " + t)); say(t); };
      line("That's a finished build, Tony — play it right here. Sending it to a store is the only part that still needs your approval.");
    }
    save();
  }

  function renderPipeline(box, p, h) {
    box.replaceChildren();
    const st = statusOf(p);
    box.append(el("b", null, "Pipeline"));
    const strip = el("div", "st-pipe"); const idx = p.stage === "beta" ? 2 : STAGES.findIndex(([k]) => k === p.stage);
    STAGES.forEach(([k, l], i) => strip.append(el("span", i < idx ? "done" : i === idx ? "now" : "", l)));
    box.append(strip);
    const live = [];
    if (p.release) live.push("Live: v" + p.release.version);
    if (p.beta) live.push("Beta: v" + p.beta.version);
    if (p.release && !sameCode(p, p.release)) live.push("You have changes not released yet");
    box.append(el("div", "st-meta", "Working on v" + p.version + (live.length ? " · " + live.join(" · ") : "")));

    // she takes it start to finish
    const auto = el("div", "st-sec"); auto.append(el("h4", null, "She takes it from here"));
    auto.append(el("p", "st-note", "She plans it, builds it step by step, tests it, fixes what breaks, and finishes a working build you can open and play. Sending it to a store is the only part that still needs your approval. She builds web apps and games that run in the browser — store-ready native apps still need Tony + Muse."));
    const log = el("div", "st-log"); log.hidden = true;
    const ab = btn("Finish it for me", "st-main", async () => {
      ab.disabled = true; log.hidden = false; log.replaceChildren();
      try { await autopilot(p, log); } finally { ab.disabled = false; }
      save(); h.setBadge(); h.upd(); renderPipeline(box, p, h); box.querySelector(".st-log").hidden = false; box.querySelector(".st-log").replaceChildren(...log.childNodes);
    });
    
    const tb = btn("Run her tests", "st-ghost", async () => {
      tb.disabled = true; log.hidden = false; log.replaceChildren(el("div", null, "• Testing…"));
      const t = await autoTest(p); tb.disabled = false;
      if (t.ok) { if (p.stage === "building") p.stage = "testing"; p.steps[4] = true; log.replaceChildren(el("div", null, "• Passed. " + t.count + " things tried, no errors.")); }
      else { t.problems.forEach((x) => addBug(p, x, "big", "her tests")); log.replaceChildren(...t.problems.map((x) => el("div", null, "✖ " + x))); }
      save(); h.setBadge(); renderBugs();
    });
    const ar = el("div", "st-row left"); ar.append(ab, tb); auto.append(ar, log); box.append(auto);


    // her plan + finished-build controls (2.4.85)
    const planBox = el("div", "st-sec"); planBox.append(el("h4", null, "Her plan"));
    if (p.plan) {
      planBox.append(el("p", "st-note", p.plan.summary));
      if (p.plan.features.length) { const ul = el("ul", "st-list"); p.plan.features.forEach((f) => ul.append(el("li", null, "• " + f))); planBox.append(ul); }
      const sl = el("ul", "st-list");
      p.plan.steps.forEach((st) => sl.append(el("li", null, (st.done ? "✓ " : "○ ") + st.text)));
      planBox.append(sl);
    } else planBox.append(el("p", "st-note", "No plan yet. She makes one before she builds, so every step finishes something real."));
    const pr = el("div", "st-row left");
    const mkPlan = btn(p.plan ? "Remake the plan" : "Make a plan", "st-ghost", async () => {
      mkPlan.disabled = true; const plan = await makePlan(p, p.notes || p.name); mkPlan.disabled = false;
      say(plan ? "Plan made: " + plan.summary : "I could not make the plan — my brain needs to be on.");
      save(); h.setBadge(); renderPipeline(box, p, h);
    });
    const nextStep = btn("Build next step", "st-ghost", async () => {
      nextStep.disabled = true; log.hidden = false; log.replaceChildren();
      await devLoop(p, 1, log); nextStep.disabled = false;
      save(); h.setBadge(); h.upd(); renderPipeline(box, p, h); box.querySelector(".st-log").hidden = false; box.querySelector(".st-log").replaceChildren(...log.childNodes);
    });
    const playFin = btn("▶ Play finished build", "st-main", () => play(p, "finished"));
    playFin.disabled = !p.finished;
    const playWork = btn("▶ Play working build", "st-ghost", () => play(p, "work"));
    const shareB = btn("Share finished build", "st-ghost", () => shareBuild(p));
    shareB.disabled = !p.finished;
    pr.append(mkPlan, nextStep, playFin, playWork, shareB);
    planBox.append(pr);
    if (p.finished) planBox.append(el("p", "st-note", "Finished build v" + p.finished.version + " · " + new Date(p.finished.at).toLocaleString() + " — " + (p.finished.notes || "")));
    if (p.devlog && p.devlog.length) {
      const dl = el("details", "st-box"); dl.append(el("summary", null, "Her work log (" + p.devlog.length + ")"));
      const ul = el("ul", "st-list"); p.devlog.slice(0, 12).forEach((d) => ul.append(el("li", null, new Date(d.at).toLocaleTimeString() + " — " + d.text)));
      dl.append(ul); planBox.append(dl);
    }
    box.append(planBox);

    // approval gate
    const gate = el("div", "st-sec");
    if (p.request) {
      const q = p.request;
      gate.append(el("h4", null, "Waiting for Tony: " + (q.to === "beta" ? "beta" : "release") + " v" + q.version));
      if (q.notes) gate.append(el("div", "st-fix", q.notes));
      gate.append(el("p", "st-note", "Tony's quick checks (try it in the preview above):"));
      const ul = el("ul", "st-steps");
      TONY_TESTS.forEach((t) => { const li = el("li"); const lab = el("label"); const cb = el("input"); cb.type = "checkbox"; lab.append(cb, el("span", null, t)); li.append(lab); ul.append(li); });
      gate.append(ul);
      const ok = isWindows() && canApprove();
      const r = el("div", "st-row left");
      const ap = btn("Approve (PIN)", "st-main", () => approveRequest(p)); ap.disabled = !ok;
      const why = el("input", "st-in"); why.placeholder = "What's wrong? (optional)"; why.maxLength = 200;
      r.append(ap, why, btn("Send back", "st-ghost", () => {
        if (why.value.trim()) addBug(p, why.value.trim(), "big", "Tony");
        p.request = null; save(); render(); say("Back to work. I'll fix it up.");
      }));
      gate.append(r);
      if (!ok) gate.append(el("p", "st-lock", !canApprove() ? "Only Tony can approve." : "Approval only works on Tony's Windows PC. Open Aimmianna there to approve."));
    } else {
      const to = nextTarget(p);
      const open = p.bugs.filter((b) => b.open && b.sev === "blocker").length;
      gate.append(el("h4", null, "Send to Tony"));
      if (!to) gate.append(el("p", "st-note", "Nothing new since the live version. Make a change to start a patch."));
      else {
        const r = el("div", "st-row left");
        const kind = el("select", "st-sel"); [["patch", "Patch (bug fixes)"], ["minor", "Update (new features)"], ["major", "Big new version"]].forEach(([v, l]) => { const o = el("option", null, l); o.value = v; kind.append(o); });
        if (to === "release" && p.release) r.append(kind);
        const notes = el("textarea", "st-ta"); notes.placeholder = "What's new (she can write this)"; notes.style.minHeight = "50px";
        const wn = btn("She writes the notes", "st-ghost", async () => { wn.disabled = true; notes.value = await writeNotes(p, "next"); wn.disabled = false; });
        const sb = btn(to === "beta" ? "Send for beta" : p.release ? "Send patch for release" : "Send for release", "st-main", () => {
          if (!p.auto || !p.auto.pass) { say("Run her tests first. They have to pass after the last change."); return; }
          if (open) { say("There's a blocker bug open. Fix it first."); return; }
          requestStage(p, to, kind.value, notes.value.trim()); render(); say("Sent to Tony. Fingers crossed.");
        });
        r.append(wn, sb);
        gate.append(el("p", "st-note", (p.auto && p.auto.pass ? "✓ Her tests passed." : "Her tests haven't passed since the last change.") + (open ? " " + open + " blocker bug(s) open." : "")), notes, r);
      }
    }
    box.append(gate);

    // bugs
    const bugs = el("div", "st-sec"); box.append(bugs);
    function renderBugs() {
      bugs.replaceChildren(el("h4", null, "Bugs & updates (" + p.bugs.filter((b) => b.open).length + " open)"));
      const r = el("div", "st-row left"); r.style.marginTop = "0";
      const bi = el("input", "st-in"); bi.placeholder = "Describe a bug"; bi.maxLength = 200; bi.style.flex = "1";
      const sev = el("select", "st-sel"); [["small", "Small"], ["big", "Big"], ["blocker", "Blocker"], ["idea", "Idea / update"]].forEach(([v, l]) => { const o = el("option", null, l); o.value = v; sev.append(o); });
      r.append(bi, sev, btn("Log bug", "st-ghost", () => { if (!bi.value.trim()) return; addBug(p, bi.value.trim(), sev.value, canApprove() ? "Tony" : "a tester"); save(); renderBugs(); if (h.refreshCare) h.refreshCare(); }));
      const errs = consoleLines.filter((l) => l.t === "error");
      if (errs.length) r.append(btn("Log console errors", "st-ghost", () => { errs.forEach((l) => addBug(p, "Console error: " + l.m, "big", "console")); save(); renderBugs(); if (h.refreshCare) h.refreshCare(); }));
      bugs.append(r);
      const ul = el("ul", "st-list"); ul.style.marginTop = "8px";
      if (!p.bugs.length) ul.append(el("li", "st-empty", "No bugs logged. Nice."));
      p.bugs.slice(0, 20).forEach((b) => {
        const li = el("li", "st-bug" + (b.open ? "" : " fixed"));
        const tx = el("div"); tx.style.flex = "1"; tx.append(el("span", "st-meta", "From " + b.by + (b.open ? "" : " · fixed" + (b.fixedIn && b.fixedIn !== "next" ? " in v" + b.fixedIn : " (next version)")) + (b.note ? " · " + b.note : "")), el("div", null, b.text));
        li.append(el("span", "st-sev " + b.sev, b.sev), tx);
        if (b.open) {
          const fb = btn("Fix with her", "st-ghost", async () => {
            fb.disabled = true; const f = await fixWithBrain(p, [b.text]); fb.disabled = false;
            if (!f.ok) { say(f.error); return; }
            b.open = false; b.fixedIn = "next"; b.note = "Fixed by her. Check it."; toDraft(p); save(); render(); say(f.summary + " Run her tests again before sending.");
          });
          li.append(fb, btn("✓", "st-x", () => { b.open = false; b.fixedIn = "next"; save(); renderBugs(); if (h.refreshCare) h.refreshCare(); }));
        }
        ul.append(li);
      });
      bugs.append(ul);
    }
    renderBugs();

    // live versions
    if (p.beta || p.release) {
      const lv = el("div", "st-sec"); lv.append(el("h4", null, "Live versions"));
      if (p.beta) {
        const r = el("div", "st-row left");
        r.append(btn("Try beta v" + p.beta.version, "st-ghost", () => play(p, "beta")));
        if (canApprove()) r.append(btn(p.betaGuests ? "Hide beta from guests" : "Let invited guests test it", "st-ghost", () => { p.betaGuests = !p.betaGuests; save(); renderPipeline(box, p, h); say(p.betaGuests ? "Your invited guests can try the beta in Her Apps and report bugs." : "Beta is just for you again."); }));
        lv.append(r);
      }
      if (p.release) {
        const r = el("div", "st-row left");
        r.append(btn("Play v" + p.release.version, "st-ghost", () => play(p)), btn("Download (.html)", "st-ghost", () => download(p)),
          btn(p.inApartment ? "Remove from her apartment" : "Put in her apartment", "st-ghost", () => { p.inApartment = !p.inApartment; save(); renderPipeline(box, p, h); say(p.inApartment ? p.name + " is in Her Apps now." : "Taken out of her apartment."); }));
        lv.append(r);
      }
      box.append(lv);
    }
    if (liveOf(p)) {
      const mon = el("div", "st-sec"); mon.append(el("h4", null, "Health & feedback"));
      const hh = p.health;
      mon.append(el("p", "st-note", hh ? (hh.ok ? "✓ Healthy" : "✖ Problems") + " — last checked " + new Date(hh.at).toLocaleString() + " on v" + hh.version + (hh.ok ? "" : ": " + hh.problems.join("; ")) : "Not checked yet. She checks live apps once a day when the studio opens."));
      const st = avgStars(p); const fb = p.feedback || []; const cr = (p.crashes || []).length;
      mon.append(el("div", "st-meta", (st === null ? "No ratings yet" : st + "★ from " + fb.length + " rating(s)") + " · " + cr + " crash report(s)"));
      const mlog = el("div", "st-log"); mlog.hidden = true;
      const r = el("div", "st-row left");
      const cb = btn("Check health now", "st-ghost", async () => { cb.disabled = true; mlog.hidden = false; mlog.replaceChildren(el("div", null, "• Testing the live version…")); const x = await checkHealth(p); save(); cb.disabled = false; renderPipeline(box, p, h); });
      const sg = btn("Turn feedback into updates", "st-ghost", async () => { sg.disabled = true; const x = await suggestUpdates(p); sg.disabled = false; say(x.ok ? x.summary : x.error); if (x.ok) renderPipeline(box, p, h); });
      r.append(cb, sg); mon.append(r, mlog);
      if (fb.length) {
        const ul = el("ul", "st-list"); ul.style.marginTop = "8px";
        fb.slice(0, 8).forEach((f) => { const li = el("li"); const d0 = el("div"); d0.append(el("span", "st-meta", "★".repeat(f.stars) + "☆".repeat(5 - f.stars) + " · " + f.by + " · v" + f.version), el("div", null, f.text || "(no comment)")); li.append(d0); ul.append(li); });
        mon.append(ul);
      }
      box.append(mon);
    }
    if (p.release) box.append(storeKit(p));

    if (p.changelog.length) {
      const cl = el("details", "st-sec"); cl.append(el("summary", null, "Change history (" + p.changelog.length + ")"));
      const ul = el("ul", "st-list"); ul.style.marginTop = "8px";
      p.changelog.forEach((c) => { const li = el("li"); const d0 = el("div"); d0.append(el("span", "st-meta", "v" + c.version + (c.to === "beta" ? " beta" : "") + " · " + new Date(c.at).toLocaleDateString()), el("div", null, c.notes || "No notes.")); li.append(d0); ul.append(li); });
      cl.append(ul); box.append(cl);
    }
  }

  /* App markets: listing, icon, and a ready-to-upload package. */
  function storeKit(p) {
    const s = p.store; const wrap = el("details", "st-sec");
    wrap.append(el("summary", null, "Store kit — get it ready for app markets"));
    const g = el("div", "st-grid2"); g.style.marginTop = "8px";
    const field = (key, label, max, area) => {
      const f = el("label"); f.style.display = "block"; f.append(el("div", "st-label", label));
      const i = el(area ? "textarea" : "input", area ? "st-ta" : "st-in"); i.style.width = "100%"; i.maxLength = max; i.value = s[key] || "";
      i.oninput = () => { s[key] = i.value; save(); }; f.append(i); return [f, i];
    };
    const [fT, iT] = field("title", "App name", 30); if (!s.title) iT.value = s.title = p.name;
    const [fS, iS] = field("short", "Short description (80)", 80);
    const [fD, iD] = field("desc", "Full description", 4000, true);
    const [fC] = field("category", "Category (e.g. Games, Lifestyle)", 30);
    const [fP, iP] = field("privacy", "Privacy note", 400, true); if (!s.privacy) iP.value = s.privacy = "This app keeps everything on your device. No accounts, no ads, no tracking.";
    g.append(fT, fC, fS, fP); wrap.append(g, fD);
    const ir = el("div", "st-row left");
    const ic = el("div", "st-icon");
    const paint = () => { ic.style.background = "linear-gradient(135deg," + (s.c1 || "#2a0f3d") + "," + (s.c2 || "#ff2a6d") + ")"; ic.textContent = s.emoji || "🦇"; };
    const em = el("input", "st-in"); em.maxLength = 4; em.style.width = "64px"; em.value = s.emoji || "🦇"; em.setAttribute("aria-label", "Icon emoji"); em.oninput = () => { s.emoji = em.value; save(); paint(); };
    const c1 = el("input"); c1.type = "color"; c1.value = s.c1 || "#2a0f3d"; c1.setAttribute("aria-label", "Icon color 1"); c1.oninput = () => { s.c1 = c1.value; save(); paint(); };
    const c2 = el("input"); c2.type = "color"; c2.value = s.c2 || "#ff2a6d"; c2.setAttribute("aria-label", "Icon color 2"); c2.oninput = () => { s.c2 = c2.value; save(); paint(); };
    paint(); ir.append(ic, em, c1, c2); wrap.append(el("div", "st-label", "Icon"), ir);
    const msg = el("p", "st-note", "");
    const wl = btn("She writes the listing", "st-ghost", async () => {
      wl.disabled = true; msg.textContent = "Writing it…";
      const r = await brain("You are Aimmianna writing an app store listing for a small app you built. Honest, warm, plain words, no hype, no false claims. Reply ONLY with JSON: {\"short\": string (max 80 chars), \"desc\": string (2-4 short paragraphs), \"category\": string}.",
        "App: " + p.name + "\nWhat it does (code):\n" + p.release.html.slice(0, 1500) + "\n" + p.release.js.slice(0, 1500) + "\nNotes: " + (p.notes || ""));
      wl.disabled = false;
      if (!r.ok) { msg.textContent = r.error; return; }
      const c = r.data || {}; s.short = String(c.short || "").slice(0, 80); s.desc = String(c.desc || ""); s.category = String(c.category || s.category || "");
      save(); wrap.replaceWith(storeKit(p)); say("Listing written. Read it over before you use it.");
    });
    const pk = btn("Download store package (.zip)", "st-main", async () => {
      if (!canApprove()) { say("Only Tony can package apps for markets."); return; }
      pk.disabled = true; try { await packageApp(p); } catch (e) { say("Couldn't build the package: " + e.message); } pk.disabled = false;
    });
    const r = el("div", "st-row left"); r.append(wl, pk); wrap.append(r, msg);
    wrap.append(el("p", "st-note", "Where it can go (you decide, nothing is uploaded for you):"));
    const ul = el("ul", "st-list");
    [["itch.io — free", "Make a free account, Create new project, pick HTML, upload the zip, tick “played in the browser”, test it as a draft, then make it public."],
      ["Your own free site", "Upload the zip's files to GitHub Pages, Netlify or Cloudflare Pages. All have free plans."],
      ["Google Play — paid", "One-time $25 Google developer fee, ID check, and new personal accounts need a closed test (12 testers for 14 days). The zip is an installable web app; the free PWABuilder site can wrap it for Play."],
      ["Apple App Store — paid", "Apple's developer program is yearly and usually needs a Mac. Only if you decide it's worth it."]]
      .forEach(([a, b]) => { const li = el("li"); const d0 = el("div"); d0.append(el("b", null, a), el("div", "st-note", b)); li.append(d0); ul.append(li); });
    wrap.append(ul);
    return wrap;
  }
  async function packageApp(p) {
    const s = p.store; const rel = p.release; const name = s.title || p.name; const sl = slug(name);
    const head = "<link rel=\"manifest\" href=\"manifest.webmanifest\"><link rel=\"icon\" href=\"icon-192.png\"><link rel=\"apple-touch-icon\" href=\"icon-192.png\">" +
      "<meta name=\"theme-color\" content=\"" + (s.c1 || "#2a0f3d") + "\"><meta name=\"description\" content=\"" + String(s.short || "").replace(/["<>&]/g, "") + "\">" +
      "<" + T.script + ">if(\"serviceWorker\" in navigator)addEventListener(\"load\",function(){navigator.serviceWorker.register(\"sw.js\").catch(function(){})});</" + T.script + ">";
    const index = buildDoc({ name, html: rel.html, css: rel.css, js: rel.js }, head);
    const manifest = JSON.stringify({ name, short_name: name.slice(0, 12), description: s.short || "", start_url: "./index.html", scope: "./", display: "standalone",
      background_color: s.c1 || "#2a0f3d", theme_color: s.c1 || "#2a0f3d", version: rel.version,
      icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }] }, null, 2);
    const sw = "const C = \"" + sl + "-" + rel.version + "\";\nconst F = [\"./\", \"index.html\", \"manifest.webmanifest\", \"icon-192.png\", \"icon-512.png\"];\n" +
      "self.addEventListener(\"install\", (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(F)).then(() => self.skipWaiting())));\n" +
      "self.addEventListener(\"activate\", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));\n" +
      "self.addEventListener(\"fetch\", (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))));\n";
    const listing = name + " — v" + rel.version + "\n\nShort description:\n" + (s.short || "") + "\n\nCategory: " + (s.category || "") + "\n\nDescription:\n" + (s.desc || "") +
      "\n\nPrivacy:\n" + (s.privacy || "") + "\n\nWhat's new:\n" + (rel.notes || "") + "\n\nMade by Aimmianna, approved by Tony.\n";
    const how = "HOW TO PUBLISH " + name + "\n\n1. itch.io (free): itch.io > Create new project > Kind: HTML > upload this zip > tick \"This file will be played in the browser\" > save as draft, test, then Public.\n" +
      "2. Free website: upload these files to GitHub Pages, Netlify or Cloudflare Pages.\n" +
      "3. Google Play (paid, $25 one time): open the site from step 2 in pwabuilder.com to make an Android package, then upload it in Play Console. New personal accounts need a closed test first.\n" +
      "4. Use LISTING.txt for the store text and icon-512.png for the icon.\n\nNothing here is uploaded for you. You decide where it goes.\n";
    const files = [{ name: "index.html", data: index }, { name: "manifest.webmanifest", data: manifest }, { name: "sw.js", data: sw },
      { name: "icon-192.png", data: await iconPng(s, 192) }, { name: "icon-512.png", data: await iconPng(s, 512) },
      { name: "LISTING.txt", data: listing }, { name: "HOW-TO-PUBLISH.txt", data: how }];
    saveBlob(makeZip(files), sl + "-v" + rel.version + ".zip");
    say("Store package downloaded: " + sl + "-v" + rel.version + ".zip. Steps are inside.");
  }

  function download(p) {
    if (!p.release) { say("Only released apps can be downloaded."); return; }
    saveBlob(new Blob([buildDoc({ name: p.name, html: p.release.html, css: p.release.css, js: p.release.js })], { type: "text/html" }), slug(p.name) + "-v" + p.release.version + ".html");
    say("Downloaded v" + p.release.version + ". That's a real app file, Tony.");
  }
  async function shareBuild(p) {
    if (!p.finished) { say("No finished build yet — let her finish it first."); return; }
    const doc = buildDoc({ name: p.name, html: p.finished.html, css: p.finished.css, js: p.finished.js });
    const readme = p.name + " v" + p.finished.version + " — finished build made by Aimmianna.\n" + (p.finished.notes || "") + "\nOpen index.html in a browser to play it.\n";
    const zip = makeZip([{ name: "index.html", data: doc }, { name: "README.txt", data: readme }]);
    const fname = slug(p.name) + "-v" + p.finished.version + ".zip";
    try {
      const file = new File([zip], fname, { type: "application/zip" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: p.name }); say("Shared finished build v" + p.finished.version + "."); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    saveBlob(zip, fname); say("Finished build v" + p.finished.version + " downloaded as " + fname + " — open index.html inside to play it.");
  }
  function play(p, which) {
    const v = which === "beta" ? p.beta : which === "finished" ? p.finished : which === "work" ? { version: p.version + " (working build)", html: p.html, css: p.css, js: p.js } : p.release; if (!v) return;
    const ov = el("div", "st-player"); const bar = el("div", "st-pbar");
    bar.append(el("b", null, p.name + " v" + v.version + (which === "beta" ? " (beta)" : which === "finished" ? " (finished build)" : "")));
    const right = el("span", "st-row"); right.style.margin = "0";
    if (which === "beta" || which === "finished") {
      const bi = el("input", "st-in"); bi.placeholder = "Found a bug? Tell her"; bi.maxLength = 200;
      right.append(bi, btn("Report", "st-ghost", () => {
        const t = bi.value.trim(); if (!t) return;
        addBug(p, t + " (beta v" + v.version + ")", "big", canApprove() ? "Tony" : "a tester"); save(); bi.value = ""; say("Bug reported. She'll fix it.");
        if (ctx.notify && !canApprove()) ctx.notify("A tester reported a bug in " + p.name + " beta.");
      }));
    }
    right.append(btn("Close", "st-ghost", () => { players.delete(f); ov.remove(); render(); }));
    bar.append(right);
    const f = el("iframe"); f.title = p.name; f.setAttribute("sandbox", "allow-scripts"); f.srcdoc = buildDoc({ name: p.name, html: v.html, css: v.css, js: v.js }, HOOK);
    players.set(f, { p, version: v.version });
    const rate = el("div", "st-pbar"); rate.append(el("span", null, "Rate it:"), ratingBox(p, v.version));
    ov.append(bar, f, rate); document.body.append(ov);
    if (ctx.speak) ctx.speak(pick(["Okay, " + p.name + " time.", "I made this one. Be nice.", "Let's play " + p.name + "."]));
  }

  /* ---------- monitor + repair + feedback for live apps ---------- */
  const liveOf = (p) => p.release || p.beta;
  function avgStars(p, version) {
    const f = (p.feedback || []).filter((x) => !version || x.version === version);
    return f.length ? Math.round(f.reduce((n, x) => n + x.stars, 0) / f.length * 10) / 10 : null;
  }
  function recordCrash(p, version, m) {
    p.crashes = p.crashes || [];
    if (p.crashes.some((c) => c.m === m && c.version === version && Date.now() - c.at < 60000)) return;
    p.crashes.unshift({ m: String(m).slice(0, 300), version, at: Date.now() }); p.crashes = p.crashes.slice(0, 50);
    addBug(p, "Crashed while someone was using v" + version + ": " + m, "blocker", "monitor"); save();
  }
  /* Health check: re-tests the LIVE copy (not her work in progress). */
  async function checkHealth(p) {
    const v = liveOf(p); if (!v) return null;
    const t = await autoTest({ name: p.name, html: v.html, css: v.css, js: v.js });
    const recent = (p.crashes || []).filter((c) => c.version === v.version && Date.now() - c.at < 7 * 864e5).length;
    const stars = avgStars(p, v.version);
    const problems = t.problems.slice();
    if (recent) problems.push(recent + " crash(es) from real use this week");
    if (stars !== null && stars < 3) problems.push("Ratings are low (" + stars + " stars) — check the feedback");
    p.health = { at: Date.now(), version: v.version, ok: !problems.length, problems, count: t.count };
    t.problems.forEach((x) => addBug(p, "Health check on v" + v.version + ": " + x, "blocker", "monitor"));
    return p.health;
  }
  let monitoring = false;
  let monitorLines = [];
  async function monitorAll(force, out) {
    if (monitoring) return; monitoring = true;
    const d = S(); const sayL = (t) => { if (out) { out.append(el("div", null, "• " + t)); } };
    try {
      for (const p of d.projects.filter(liveOf)) {
        if (!force && p.health && Date.now() - p.health.at < 864e5) continue;
        sayL("Checking " + p.name + "…");
        const h = await checkHealth(p); save();
        if (!h) continue;
        if (h.ok) { sayL(p.name + " v" + h.version + " is healthy."); continue; }
        sayL(p.name + ": " + h.problems.join("; "));
        if (ctx.notify) ctx.notify("Aimmianna found a problem in " + p.name + " v" + h.version + (d.autoRepair ? " and is fixing it." : ". Open the studio to let her fix it."));
        if (d.autoRepair && !p.request) {
          const log = el("div"); await autopilot(p, log);
          sayL(p.request ? "Fixed and sent the patch to Tony." : "Tried to fix it; it needs a look.");
        }
      }
      d.lastMonitor = Date.now(); save();
    } finally { monitoring = false; }
  }
  async function suggestUpdates(p) {
    const fb = (p.feedback || []).slice(0, 25).map((f) => f.stars + "★ " + (f.text || "") + " (from " + f.by + ")");
    if (!fb.length) return { ok: false, error: "No feedback yet. Ask people to rate it." };
    const r = await brain("You are Aimmianna, reading feedback on a small app you built. Suggest up to 4 concrete, small updates or fixes in plain beginner words. Reply ONLY with JSON: {\"items\": [{\"text\": string, \"kind\": \"bug\" | \"idea\"}], \"summary\": string}.",
      "App: " + p.name + " v" + (liveOf(p) || p).version + "\nFeedback:\n" + fb.join("\n"));
    if (!r.ok) return r;
    const items = (r.data && Array.isArray(r.data.items) ? r.data.items : []).slice(0, 4);
    items.forEach((it) => addBug(p, String(it.text || ""), it.kind === "bug" ? "big" : "idea", "feedback"));
    save(); return { ok: true, summary: (r.data && r.data.summary) || "Added " + items.length + " suggestions to the list." };
  }
  function ratingBox(p, version, onDone) {
    const box = el("span", "st-row"); box.style.margin = "0"; let stars = 0;
    const sb = []; for (let i = 1; i <= 5; i++) { const b = btn("☆", "st-x", () => { stars = i; sb.forEach((x, j) => (x.textContent = j < i ? "★" : "☆")); }); b.setAttribute("aria-label", i + " stars"); sb.push(b); box.append(b); }
    const ci = el("input", "st-in"); ci.placeholder = "What did you think?"; ci.maxLength = 300;
    box.append(ci, btn("Send rating", "st-ghost", () => {
      if (!stars) { say("Tap the stars first."); return; }
      p.feedback = p.feedback || [];
      p.feedback.unshift({ stars, text: ci.value.trim(), by: canApprove() ? "Tony" : "a guest", version, at: Date.now() }); p.feedback = p.feedback.slice(0, 200);
      save(); ci.value = ""; say("Thanks. She reads every one.");
      if (ctx.notify && !canApprove()) ctx.notify("Someone rated " + p.name + " " + stars + "★.");
      if (onDone) onDone();
    }));
    return box;
  }

  /* ---------- lessons ---------- */
  function renderLessons(panel) {
    const d = S();
    const done = LESSONS.filter((l) => d.lessons[l.id]).length;
    panel.append(el("p", "st-note", "Small challenges, one at a time. She learns by doing; you can follow along without reading code. " + done + " of " + LESSONS.length + " done."));
    const prog = el("div", "st-prog"); const bar = el("div"); bar.style.width = (done / LESSONS.length * 100) + "%"; prog.append(bar); panel.append(prog);
    const ul = el("ul", "st-list");
    LESSONS.forEach((l, i) => {
      const li = el("li"); const b = el("div");
      b.append(el("span", "st-meta", "Lesson " + (i + 1) + (d.lessons[l.id] ? " · done ✓" : "")), el("div", null, l.title + " — " + l.goal));
      const hint = el("div", "st-note", ""); b.append(hint);
      const r = el("div", "st-row left"); r.style.marginTop = "6px";
      const proj = d.projects.find((p) => p.lesson === l.id);
      r.append(btn(proj ? "Open" : "Start", "st-ghost", () => {
        if (proj) { d.active = proj.id; save(); tab = "workshop"; render(); return; }
        const p = newProject("Lesson " + (i + 1) + ": " + l.title, l.tpl); p.lesson = l.id; p.notes = "Goal: " + l.goal + "\nHint: " + l.hint; save(); render();
      }), btn("Hint", "st-ghost", () => (hint.textContent = l.hint)), btn("Check", "st-ghost", () => {
        const p = d.projects.find((x) => x.lesson === l.id);
        if (!p) { hint.textContent = "Start the lesson first."; return; }
        if (l.check(p)) { d.lessons[l.id] = Date.now(); save(); if (ctx.gainXP) ctx.gainXP("builder", 2); render(); say("Lesson " + (i + 1) + " done. Look at us go."); }
        else hint.textContent = "Not yet. " + l.hint;
      }));
      b.append(r); li.append(b); ul.append(li);
    });
    panel.append(ul);
  }

  /* ---------- her apps (arcade) + backup ---------- */
  function renderArcade(panel) {
    const d = S();
    const apps = d.projects.filter((p) => p.release && p.inApartment);
    const betas = d.projects.filter((p) => p.beta && (canApprove() || p.betaGuests));
    panel.append(el("p", "st-note", "Her finished builds, released apps Tony put in her apartment, plus any betas being tested. Tap one to play."));
    const g = el("div", "st-arcade");
    if (!apps.length && !betas.length) g.append(el("p", "st-empty", "No apps here yet. Release one in the workshop and tap “Put in her apartment”."));
    d.projects.filter((p) => p.finished).forEach((p) => {
      const t = el("div", "st-tile"); t.append(el("b", null, p.name), el("span", "st-meta", "finished build v" + p.finished.version + " · " + new Date(p.finished.at).toLocaleDateString()));
      t.append(btn("▶ Play", "st-main", () => play(p, "finished"))); g.append(t);
    });
    apps.forEach((p) => {
      const t = el("div", "st-tile"); t.append(el("b", null, p.name), el("span", "st-meta", "v" + p.release.version + " · released " + new Date(p.release.at).toLocaleDateString()));
      t.append(btn("Play", "st-main", () => play(p))); g.append(t);
    });
    betas.forEach((p) => {
      const t = el("div", "st-tile"); t.append(el("b", null, p.name + " (beta)"), el("span", "st-meta", "v" + p.beta.version + " · help test it"));
      t.append(btn("Try beta", "st-ghost", () => play(p, "beta"))); g.append(t);
    });
    panel.append(g);

    const bk = el("div", "st-box"); bk.style.marginTop = "16px";
    bk.append(el("b", null, "Backups"), el("p", "st-note", "The studio saves with her world, so “Back up everything” in Settings already includes it. This button saves just the studio to one file you can keep in Google Drive or Documents/Aimmianna."));
    const r = el("div", "st-row left");
    r.append(btn("Save studio backup", "st-main", () => {
      const data = { kind: "aimmianna-studio-backup", v: 1, at: Date.now(), studio: S() };
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      a.download = "aimmianna-studio-" + new Date().toISOString().slice(0, 10) + ".json"; document.body.append(a); a.click(); a.remove();
      say("Studio backup saved.");
    }));
    const file = el("input"); file.type = "file"; file.accept = ".json,application/json"; file.hidden = true;
    file.onchange = async () => {
      const f = file.files && file.files[0]; if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (!data || data.kind !== "aimmianna-studio-backup" || !data.studio) throw new Error("bad");
        const d2 = S(); const inc = data.studio;
        const ids = new Set(d2.projects.map((p) => p.id));
        // Restored apps come back as Drafts: approval never travels in a file.
        (inc.projects || []).forEach((p) => { if (!ids.has(p.id)) { const q = Object.assign({}, p, { inApartment: false, request: null, beta: null, release: null, betaGuests: false }); migrate(q); q.stage = "building"; d2.projects.push(q); } });
        const kt = new Set(d2.keeps.map((k) => k.text)); (inc.keeps || []).forEach((k) => { if (!kt.has(k.text)) d2.keeps.push(k); });
        ["vibes", "tracks", "cards"].forEach((k) => ((inc.custom || {})[k] || []).forEach((t) => { if (!d2.custom[k].includes(t)) d2.custom[k].push(t); }));
        Object.assign(d2.lessons, inc.lessons || {});
        save(); render(); say("Studio backup brought back. Restored apps start back at Build until Tony approves them again.");
      } catch (e) { say("That file isn't a studio backup."); }
      file.value = "";
    };
    r.append(btn("Bring back a backup", "st-ghost", () => file.click()), file);
    bk.append(r); panel.append(bk);
  }

  function importDraft(draft) {
    if (!draft || !draft.code) return false;
    const isWeb = /html|javascript|js|css|web/i.test(draft.language || "");
    if (!isWeb) {
      return importProjectFile({ project: draft.project || "Other project", path: draft.path || "source.txt", language: draft.language || "Code", code: draft.code });
    }
    const isHtml = /<\w+[\s>]/.test(draft.code) && /html|web|code/i.test(draft.language || "html");
    const parts = isHtml ? splitDoc(draft.code) : /css/i.test(draft.language) ? { html: "", css: draft.code, js: "" } : { html: "", css: "", js: draft.code };
    const p = newProject(draft.project || "Chat draft", "blank", parts);
    p.notes = "Opened from her chat draft (" + (draft.language || "code") + ")."; saveVersion(p, "From chat"); save(); render();
    return true;
  }
  /* 2.4.74: a code file from another project (e.g. Dark Launcher Java
     from a zip in Our Files) opens here as a real source file she and
     Tony can read and edit together. It is not squeezed into the web
     preview and never run; building/installing an APK stays outside. */
  function importProjectFile(file) {
    if (!file || !file.code) return false;
    // 2.4.92: her own code files open as a proposal draft (the file
    // Tony opened becomes the proposed new contents); every other
    // project's files import normally, fully unlocked.
    if (isOwnCodeFile(file.path) || studioCodingRoute(String(file.project || "") + " " + String(file.path || "")) === "own-proposal") {
      const store = loadSelfEditStore(localStorage);
      const p = createProposal({
        title: "Change " + String(file.path || "her code"),
        summary: "Tony opened this file from Our Files. The opened contents are the proposed new version — read the diff and approve with your PIN, or ask Muse to approve.",
        files: [{ path: String(file.path || "app.js"), kind: "code", oldContent: "", newContent: String(file.code) }],
      });
      addProposal(store, p);
      saveSelfEditStore(localStorage, store);
      say(p.classification === "forbidden" ? p.refusal : "That is my own code, so I drafted it as a proposal — open Tools & Skills → Her Own Code to read the diff and approve.");
      return true;
    }
    if (studioCodingRoute(String(file.project || "") + " " + String(file.path || "")) === "forbidden") {
      say("That touches Rule 1 or the approval gate itself — those can never be changed by a self-edit.");
      return false;
    }
    const d = S();
    const path = String(file.path || "source.txt").slice(0, 300);
    let p = d.projects.find((x) => x.name === file.project && Array.isArray(x.sourceFiles) && x.sourceFiles.some((f) => f.path === path));
    if (!p) {
      p = newProject(file.project || "Other project", "blank", {
        html: "<h1>" + String(file.project || "Other project").replace(/[<>&]/g, "") + "</h1><p>Source code opened from Our Files. Read and edit it in the source box above; building or installing an APK happens outside her app with Tony + Muse.</p>",
        css: "body{background:#0b0710;color:#f0e6f6;font-family:monospace;padding:20px}h1{color:#ff2a6d}",
        js: "",
        sourceFiles: []
      });
    }
    p.sourceFiles = Array.isArray(p.sourceFiles) ? p.sourceFiles : [];
    const existing = p.sourceFiles.find((f) => f.path === path);
    if (existing) { existing.code = String(file.code); existing.language = file.language || existing.language || "Code"; }
    else p.sourceFiles.push({ path, language: file.language || "Code", code: String(file.code) });
    p.notes = "Opened from Our Files: " + path + ". Other project — she can help repair/finish it. Building/installing an APK happens outside her app with Tony + Muse.";
    d.active = p.id; tab = "workshop"; save(); render();
    say("Opened " + path + " in Solo Studio. We can work on it together.");
    return true;
  }

  return {
    render,
    open(which) { if (which) tab = which; render(); },
    importDraft,
    importProjectFile,
    // 2.4.62: light project summaries for Tools & Skills (Git picker,
    // Income log), the built files for a Git push, and opening one
    // project from outside Studio.
    listProjects() { return S().projects.map((p) => ({ id: p.id, name: p.name, version: p.version, sales: (p.sales || []).slice(), feedbackOpen: (p.feedback || []).filter((f) => !f.done).length })); },
    devShift(name, want) { return devShift(name, want); },
    // 2.4.92: her brain's proposeSelfEdit tool + Fedora dev-home save.
    draftSelfProposal(want) { return draftSelfProposal(String(want || ""), null); },
    saveBuildToFedora(id) { const p = S().projects.find((x) => x.id === id); return p ? saveBuildToFedora(p) : Promise.resolve({ ok: false, error: "no-project" }); },
    fedoraConnected: () => fedoraConnected(),
    getProjectFiles(id) { const p = S().projects.find((x) => x.id === id); if (!p) return null; return { id: p.id, name: p.name, version: p.version, files: studioExportFiles(p) }; },
    openProject(id) { const d = S(); const p = d.projects.find((x) => x.id === id); if (!p) return false; d.active = id; tab = "workshop"; render(); return true; },
    apps: () => S().projects.filter((p) => p.release && p.inApartment).map((p) => ({ id: p.id, name: p.name, version: p.release.version })),
    play: (id) => { const p = S().projects.find((x) => x.id === id); if (p) play(p); }
  };
}
