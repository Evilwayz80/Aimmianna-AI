// 2.4.91 harness: the load fix. Tony's iPhone failed to load 2.4.90
// with "SyntaxError: Importing binding name 'createLifeState' is not
// found" even though the live files were correct (repo SHAs matched
// local, live avatarLife.js exports createLifeState): unstamped
// module URLs + per-file network-first serving let the phone link a
// mismatched module set during the update. Fix: every module URL is
// version-stamped (?v=2.4.91), the service worker precaches the
// WHOLE module graph as one set fetched past the HTTP cache, stamped
// files are served cache-first, and index.html self-heals once if a
// module load ever fails before boot. This harness is the load test:
// it resolves every named import against the exporting module the
// way the browser linker does, so this failure class is caught
// before deploy.
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");
const here = __dirname;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const read = (f) => fs.readFileSync(path.join(here, f), "utf8");
const app = read("app.js");
const world = read("world3d.js");
const sw = read("sw.js");
const index = read("index.html");
const version = JSON.parse(read("version.json"));
const STAMP = "2.4.92";

// ---------- version ----------
ok(app.includes('const VERSION = "Aimmianna 3D v2.4.92"'), "app version 2.4.92");
ok(version.webVersion === "2.4.92" && version.webBuild === 337, "version.json 2.4.92/337");
ok(sw.includes('const VERSION = "aimmianna-3d-v2.4.92b"'), "sw cache bumped to 2.4.92b");
ok(sw.includes('const STAMP = "2.4.92"'), "sw stamp constant");
ok(app.includes("const APP_BUILD = 297"), "APP_BUILD mismatch left alone");

// ---------- module graph resolution (the browser link step) ----------
function stripBlockComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
}
const modCache = new Map();
function parseModule(abs) {
  if (modCache.has(abs)) return modCache.get(abs);
  const rec = { imports: [], dynamic: [], exports: new Set(), reexports: [], starReexports: [], missing: false };
  modCache.set(abs, rec);
  if (!fs.existsSync(abs)) { rec.missing = true; return rec; }
  const src = stripBlockComments(fs.readFileSync(abs, "utf8"));
  let m;
  const impRe = /^\s*import\s+(?:([^'";]+?)\s+from\s+)?["']([^"']+)["']/gm;
  while ((m = impRe.exec(src))) {
    const clause = (m[1] || "").trim();
    const names = [];
    let def = null;
    const brace = clause.match(/\{([\s\S]*?)\}/);
    if (brace) {
      for (let part of brace[1].split(",")) {
        part = part.trim(); if (!part) continue;
        names.push(part.split(/\s+as\s+/)[0].trim());
      }
      const before = clause.slice(0, brace.index).replace(/,\s*$/, "").trim();
      if (before) def = before;
    } else if (clause && !clause.startsWith("*")) {
      def = clause.split(",")[0].trim();
    }
    rec.imports.push({ spec: m[2], names, def });
  }
  const dynRe = /import\s*\(\s*["']([^"']+)["']\s*\)/g;
  while ((m = dynRe.exec(src))) rec.dynamic.push(m[1]);
  const expDecl = /^\s*export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm;
  while ((m = expDecl.exec(src))) rec.exports.add(m[1]);
  // export lists anywhere (minified three uses export{a as B,...})
  const expList = /\bexport\s*\{([^}]*)\}(\s+from\s+["']([^"']+)["'])?/g;
  while ((m = expList.exec(src))) {
    const names = m[1].split(",").map(s => s.trim()).filter(Boolean).map(s => {
      const as = s.split(/\s+as\s+/); return { local: as[0].trim(), exported: (as[1] || as[0]).trim() };
    });
    if (m[3]) rec.reexports.push({ spec: m[3], names });
    else for (const n of names) rec.exports.add(n.exported);
  }
  const expStar = /\bexport\s*\*\s+from\s+["']([^"']+)["']/g;
  while ((m = expStar.exec(src))) rec.starReexports.push(m[1]);
  if (/\bexport\s+default\b/.test(src)) rec.exports.add("default");
  return rec;
}
function resolveSpec(fromAbs, spec) {
  return path.resolve(path.dirname(fromAbs), spec.split("?")[0]);
}
function exportsOf(abs, seen) {
  seen = seen || new Set();
  const rec = parseModule(abs);
  if (rec.missing) return null;
  if (seen.has(abs)) return rec.exports;
  seen.add(abs);
  const out = new Set(rec.exports);
  for (const r of rec.reexports) {
    const t = exportsOf(resolveSpec(abs, r.spec), seen);
    for (const n of r.names) if (t && t.has(n.local)) out.add(n.exported);
  }
  for (const s of rec.starReexports) {
    const t = exportsOf(resolveSpec(abs, s), seen);
    if (t) for (const x of t) if (x !== "default") out.add(x);
  }
  return out;
}

const entryAbs = path.join(here, "app.js");
const queue = [entryAbs];
const visited = new Set();
const problems = [];
const allSpecs = [];
while (queue.length) {
  const abs = queue.shift();
  if (visited.has(abs)) continue;
  visited.add(abs);
  const rec = parseModule(abs);
  const rel = path.relative(here, abs);
  if (rec.missing) { problems.push("missing file " + rel); continue; }
  const checkSpec = (spec, names, def) => {
    allSpecs.push(spec);
    if (!spec.startsWith(".")) { problems.push("bare specifier " + spec + " in " + rel); return; }
    if (!spec.endsWith("?v=" + STAMP)) problems.push("unstamped specifier " + spec + " in " + rel);
    const target = resolveSpec(abs, spec);
    queue.push(target);
    const exps = exportsOf(target);
    if (!exps) { problems.push("missing module " + spec + " imported by " + rel); return; }
    for (const n of names || []) if (!exps.has(n)) problems.push(rel + " imports { " + n + " } from " + spec + " — not exported");
    if (def && !exps.has("default")) problems.push(rel + " default-imports " + spec + " — no default export");
  };
  for (const imp of rec.imports) checkSpec(imp.spec, imp.names, imp.def);
  for (const d of rec.dynamic) checkSpec(d, [], null);
  for (const r of rec.reexports) checkSpec(r.spec, [], null);
  for (const s of rec.starReexports) checkSpec(s, [], null);
}
ok(problems.length === 0, "module graph links clean (" + visited.size + " modules, " + allSpecs.length + " specifiers)" + (problems.length ? " — " + problems.slice(0, 5).join("; ") : ""));
const lifeExports = exportsOf(path.join(here, "avatarLife.js"));
ok(lifeExports && lifeExports.has("createLifeState"), "avatarLife.js exports createLifeState (the 2.4.90 failure)");
ok(world.includes('from "./avatarLife.js?v=' + STAMP + '"'), "world3d imports avatarLife under the stamped URL");
ok(index.includes('<script type="module" src="app.js?v=' + STAMP + '">'), "index.html entry is the stamped app.js");

// ---------- simulated phone load: URL resolution from the entry ----------
{
  const scope = "https://evilwayz80.github.io/Aimmianna-AI/";
  const seenUrls = new Set();
  const q = [scope + "app.js?v=" + STAMP];
  let unstamped = 0;
  while (q.length) {
    const u = q.shift();
    if (seenUrls.has(u)) continue;
    seenUrls.add(u);
    if (!u.includes("?v=" + STAMP)) unstamped++;
    const relPath = new URL(u).pathname.replace("/Aimmianna-AI/", "");
    const rec = parseModule(path.join(here, relPath));
    const specs = [...rec.imports.map(i => i.spec), ...rec.dynamic, ...rec.reexports.map(r => r.spec), ...rec.starReexports];
    for (const s of specs) q.push(new URL(s, u).href);
  }
  ok(unstamped === 0, "simulated phone load reaches only stamped module URLs (" + seenUrls.size + " URLs)");
  ok(seenUrls.size === visited.size, "simulated load covers the whole graph (" + seenUrls.size + " = " + visited.size + ")");
}

// ---------- service-worker precache covers the whole graph ----------
{
  const shellBlock = sw.match(/const SHELL = \[([\s\S]*?)\];/)[1];
  const shell = [...shellBlock.matchAll(/"([^"]+)"/g)].map(x => x[1]);
  const shellSet = new Set(shell);
  let missing = [];
  for (const abs of visited) {
    const rel = path.relative(here, abs).split(path.sep).join("/");
    if (!shellSet.has(rel + "?v=" + STAMP)) missing.push(rel);
  }
  ok(missing.length === 0, "sw precache covers every graph module stamped" + (missing.length ? " — missing " + missing.join(", ") : ""));
  for (const extra of ["styles.css?v=" + STAMP, "draw.css?v=" + STAMP, "vendor/jsqr.js?v=" + STAMP, "vendor/qrcode-generator.js?v=" + STAMP]) {
    ok(shellSet.has(extra), "sw precache includes " + extra);
  }
  ok(index.includes('href="styles.css?v=' + STAMP + '"') && index.includes('href="draw.css?v=' + STAMP + '"'), "index.html stylesheets stamped");
  ok(index.includes('src="vendor/jsqr.js?v=' + STAMP + '"') && index.includes('src="vendor/qrcode-generator.js?v=' + STAMP + '"'), "index.html classic scripts stamped");
  ok(sw.includes('{ cache: "reload" }'), "precache fetches bypass the HTTP cache");
  ok(sw.includes('url.searchParams.get("v") === STAMP'), "stamped shell files served cache-first");
  ok(sw.includes('k.startsWith("aimmianna-3d-") && k !== VERSION'), "activate deletes old version caches");
  ok(sw.includes('const MODELS_CACHE = "aimmianna-models"') && sw.includes('url.pathname.includes(".part")'), "models cache untouched");
}

// ---------- ESM parse check on every graph file ----------
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "aimmianna-parse-"));
  let parseFails = [];
  for (const abs of visited) {
    const tmpFile = path.join(tmp, path.basename(abs).replace(/\.js$/, ".mjs"));
    fs.copyFileSync(abs, tmpFile);
    try { execFileSync(process.execPath, ["--check", tmpFile], { stdio: "pipe" }); }
    catch (e) { parseFails.push(path.relative(here, abs)); }
  }
  ok(parseFails.length === 0, "every graph file parses as an ES module" + (parseFails.length ? " — " + parseFails.join(", ") : ""));
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---------- real imports in node (link + evaluate) ----------
async function realImports() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "aimmianna-load-"));
  fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ type: "module" }));
  const copyMod = (rel) => {
    const dest = path.join(tmp, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const src = fs.readFileSync(path.join(here, rel), "utf8").split("?v=" + STAMP).join("");
    fs.writeFileSync(dest, src);
  };
  for (const rel of ["avatarLife.js", "project-files.js", "companion-memory.js", "live.js", "outfits3d.js", "vendor/three.module.min.js"]) copyMod(rel);
  const imp = (rel) => import("file://" + path.join(tmp, rel));
  const browserGlobal = /document|window|localStorage|navigator|location|WebSocket|self is not defined|HTMLElement|matchMedia/;
  try {
    const life = await imp("avatarLife.js");
    ok(typeof life.createLifeState === "function", "node import: avatarLife.createLifeState is a function");
    const st = life.createLifeState();
    ok(st && typeof st === "object" && "glanceYaw" in st, "createLifeState returns a life state");
    const turns = life.computeIdleLife(1, 0.016, st, { mode: "idle", talking: false, rand: () => 0.5 });
    ok(Array.isArray(turns), "computeIdleLife runs on the imported state");
  } catch (e) { ok(false, "node import avatarLife — " + e.message); }
  try {
    const pf = await imp("project-files.js");
    ok(typeof pf.parseZipEntries === "function", "node import: project-files.parseZipEntries is a function");
  } catch (e) { ok(false, "node import project-files — " + e.message); }
  // These link against the graph; evaluation may reach browser APIs
  // that node lacks. A link error (missing export) fails; a browser-
  // global ReferenceError proves linking succeeded.
  for (const rel of ["companion-memory.js", "live.js", "outfits3d.js"]) {
    try {
      await imp(rel);
      ok(true, "node import links + evaluates: " + rel);
    } catch (e) {
      const linkErr = /does not provide an export|Cannot find module|SyntaxError/.test(String(e && e.message));
      ok(!linkErr && browserGlobal.test(String(e && e.message)), "node import links (browser API reached at evaluate): " + rel + " — " + String(e && e.message).slice(0, 80));
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---------- self-heal in index.html ----------
ok(index.includes("aimmianna_heal_v1"), "self-heal once-per-session guard present");
ok(index.includes("Importing binding name"), "self-heal watches for module link failures");
ok(index.includes("unregister()"), "self-heal unregisters the service worker");
ok(index.includes('k.indexOf("aimmianna-3d-") === 0'), "self-heal clears only app-shell caches");
{
  const healBlock = index.slice(index.indexOf("function healOnce"), index.indexOf("function note"));
  ok(!healBlock.includes("aimmianna-models") && !healBlock.includes("localStorage.removeItem") && !healBlock.includes("indexedDB.deleteDatabase"), "self-heal never touches memory, files, keys or models");
}
ok(index.includes("location.reload()"), "self-heal reloads clean");
ok(index.includes("}, 30000);"), "self-heal watchdog present");

// ---------- hard rules untouched ----------
ok(app.includes('const BASE_OUTFIT = "lingerie_black_lace"'), "base lingerie look unchanged");
ok(world.includes("export function camWantMath") && world.includes("export function clampCamY"), "2.4.90 camera fix intact");
ok(!app.includes("MASTER_RELEASE = {"), "master release untouched");

// ---------- 2.4.92 features ----------
{
  const selfedit = read("selfedit.js"), fedora = read("fedora-device.js"), shadow = read("shadow-mailbox.js");
  const tools = read("tools.js"), studio = read("studio.js"), backup = read("backup.js"), outfits = read("outfits3d.js");
  ok(sw.includes('"selfedit.js?v=2.4.92"') && sw.includes('"fedora-device.js?v=2.4.92"') && sw.includes('"shadow-mailbox.js?v=2.4.92"'), "2.4.92 modules precached stamped");
  ok(sw.includes("aimmianna-selfedit-overrides-v1") && sw.includes('base !== "selfedit.js"'), "SW serves approved overrides, never for the gate itself");
  ok(index.includes('caches.delete("aimmianna-selfedit-overrides-v1")'), "self-heal sets self-edit overrides aside on failed boot");
  ok(app.includes('from "./selfedit.js?v=2.4.92"') && app.includes("SELFEDIT_BRAIN_TEXT"), "app wires the approval gate into the brain prompt");
  ok(app.includes('name: "proposeSelfEdit"') && app.includes('name: "draftShadowMessage"'), "brain tools proposeSelfEdit + draftShadowMessage declared");
  ok(app.includes('case "proposeSelfEdit"') && app.includes('case "draftShadowMessage"'), "brain tool handlers present");
  ok(!app.includes("That's her own AI code — locked"), "old own-code hard refusal gone");
  ok(selfedit.includes("SELFEDIT_BRAIN_TEXT") && /Rule 1/.test(selfedit), "gate carries brain text + Rule 1 enforcement");
  ok(shadow.includes("SHADOW-APPROVAL") || shadow.includes("SHADOW_APPROVAL"), "mailbox carries Muse approval block format");
  ok(fedora.includes("Fedora KDE Plasma"), "Fedora device present");
  ok(index.includes('id="toolsDevices"') && index.includes('id="toolsSelfedit"') && index.includes('id="toolsShadow"'), "Tools panels: devices, own code, shadow");
  ok(index.includes('id="fedoraTierStatus"'), "Settings Fedora status line present");
  ok(app.includes("buildFullBackupFile") && backup.includes("BACKUP_COVERAGE"), "complete backup collect + coverage present");
  ok(world.includes("resolvePose") && world.includes("SEAT_MATH"), "pose layering + seat math present");
  ok(world.includes("HALO_HEAD_TOP_LOCAL"), "halo anchored to measured head top");
  ok(app.includes("IntersectionObserver"), "wardrobe card pictures load near-screen only");
}

realImports().then(() => {
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
});
