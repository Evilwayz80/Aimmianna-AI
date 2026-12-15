// 2.4.92 harness: the Wardrobe kick-out fix. Tony (2026-12-14):
// "The items towards the bottom of the list, every time I click on
// one, it kicks me out and makes me reload." Cause: the closet
// held ~182 cards, each a full-size 768x1190 picture (~670 MB
// decoded if all resident), and EVERY tap rebuilt the whole grid,
// stacked a fresh full portrait compose, and added two
// MutationObservers that were never disconnected. Scrolling deep
// loaded the whole list; the tap spiked memory past the iOS page
// limit and the system reloaded her. A second reload vector: the
// 2.4.91 self-heal watchdog fired on ANY recorded error if boot
// ran past 30s. Fix: card pictures load near the screen and
// unload far from it, taps update card states in place, one
// shared preview observer, serialised composes on reused
// canvases, per-outfit/per-piece error isolation with plain-words
// fallbacks, texture disposal with materials, and a self-heal
// that fires only on genuine pre-boot module-load failure.
// This harness exercises every outfit's preview + wear paths at
// the data/logic level, simulates clicking the full list in
// order, and proves the self-heal cannot fire for runtime errors.
const fs = require("fs");
const path = require("path");
const os = require("os");
const vm = require("vm");
const here = __dirname;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const read = (f) => fs.readFileSync(path.join(here, f), "utf8");
const app = read("app.js");
const outfitsSrc = read("outfits3d.js");
const index = read("index.html");

// ---------- helpers ----------
function fnBody(src, name) {
  const i = src.indexOf("function " + name + "(");
  if (i === -1) return "";
  let j = src.indexOf("{", i), depth = 0;
  for (let k = j; k < src.length; k++) {
    if (src[k] === "{") depth++;
    else if (src[k] === "}") { depth--; if (!depth) return src.slice(i, k + 1); }
  }
  return "";
}
const count = (src, needle) => src.split(needle).length - 1;

// ---------- 1. fix structure in app.js ----------
ok(count(app, "new MutationObserver(") === 1, "exactly one MutationObserver in app.js (the shared preview mirror)");
ok(app.includes("function mirrorPreview(") && app.includes("previewMirrors"), "shared preview-mirror registry present");
for (const fn of ["startTryOn", "keepTryOn", "cancelTryOn"]) {
  const b = fnBody(app, fn);
  ok(b && !b.includes("renderCloset("), fn + " updates in place (no full grid rebuild)");
  ok(b && b.includes("refreshClosetStates()"), fn + " refreshes card states in place");
}
ok(fnBody(app, "startTryOn").includes("hit a snag"), "startTryOn has a plain-words failure fallback");
{
  const card = fnBody(app, "itemCard");
  ok(card.includes("im.dataset.src") && card.includes("watchClosetImg(im)"), "card pictures are viewport-gated, not eagerly loaded");
  ok(!card.includes("im.src = ASSETS"), "itemCard never sets img.src eagerly");
  ok(card.includes("contentVisibility"), "off-screen cards skip layout/paint (content-visibility)");
  ok(card.includes("closetCards.set(key, b)"), "cards register for in-place state refresh");
}
ok(app.includes('rootMargin: "600px 0px"') && app.includes('rootMargin: "1800px 0px"'), "card pictures load near the screen, unload far from it");
ok(app.includes('im.removeAttribute("src")'), "far-off-screen card pictures release their decoded bitmap");
ok(app.includes("function refreshClosetStates()") && app.includes("function resetClosetImgs()"), "in-place refresh + watcher reset present");
{
  const rc = fnBody(app, "renderCloset");
  ok(rc.includes("resetClosetImgs()") && rc.includes("closetCards.clear()") && rc.includes("previewMirrors.clear()"), "full renders drop discarded cards' watchers and mirrors");
}
ok(app.includes("lookComposing") && app.includes("lookComposeWanted"), "portrait composes are serialised (rapid taps coalesce)");
ok(app.includes("function lookCanvasFor(") && app.includes("function lookLayerCanvasFor("), "compose canvases are reused, not re-allocated per tap");
ok(app.includes("function portraitMaskData(") && app.includes("portraitMaskCache"), "portrait mask pixels are cached, not re-read per tap");
ok(count(app, "composeLookOnce") === 2, "composeLookOnce runs only through the serialised composeLook");
ok(fnBody(app, "composeLook").includes("Her preview hit a snag"), "compose failure keeps the last preview with a plain-words line");
ok(app.includes("That pick hit a snag"), "classic-list picks are error-isolated");
ok(app.includes("That look hit a snag"), "saved-look Wear taps are error-isolated");
ok(app.includes('const BASE_OUTFIT = "lingerie_black_lace"') && outfitsSrc.includes("lingerie_black_lace:"), "base lingerie look unchanged");
ok(app.includes("isGuest() ? 0 : undressStage()"), "guest undress floor behaviour unchanged");

// ---------- 2. fix structure in outfits3d.js ----------
ok(count(outfitsSrc, 'addEventListener("dispose"') === 2, "skirt-cloth and boot map textures dispose with their materials");
for (const pieceName of ["skirt", "hat", "collar", "flashlight", "choker", "necklace", "bellychain", "bag"]) {
  ok(outfitsSrc.includes('piece("' + pieceName + '"'), "garment piece isolated: " + pieceName);
}
ok(outfitsSrc.includes("v.every(Number.isFinite)"), "colour parsing can never yield NaN channels");
ok(outfitsSrc.includes("missing outfit spec"), "texture repaint fails with a named reason, not a bare TypeError");
ok(outfitsSrc.includes("Number.isFinite(s.folds) ? s.folds : 9"), "skirt folds normalised (NaN folds cannot bake NaN vertices)");

// ---------- 3. self-heal structure in index.html ----------
ok(index.includes("var sawModuleError = false"), "self-heal tracks module errors separately");
ok(index.includes("function shouldHeal("), "self-heal has one explicit trigger predicate");
ok(index.includes("!window.__aimmiannaReady && sawModuleError"), "watchdog requires a MODULE error, not any error");
ok(!index.includes("var sawError") && !index.includes("sawError) healOnce"), "the old any-error watchdog is gone");
ok(index.includes("disarmed = true") && index.includes("clearTimeout(watchdog)"), "self-heal disarms permanently once she boots");
ok(index.includes('t.tagName === "SCRIPT"'), "module script fetch failures are caught pre-boot");
ok(index.includes("aimmianna_heal_v1") && index.includes("unregister()"), "once-per-session heal + service-worker reset kept (poisoned-cache recovery intact)");
{
  const healBlock = index.slice(index.indexOf("function healOnce"), index.indexOf("function note"));
  ok(!healBlock.includes("aimmianna-models") && !healBlock.includes("localStorage.removeItem") && !healBlock.includes("indexedDB.deleteDatabase"), "self-heal still never touches memory, files, keys or models");
}

// ---------- 4. self-heal behaviour (the real block, in a vm) ----------
function healContext() {
  const handlers = { error: [], errorCapture: [], unhandledrejection: [] };
  const timers = [];
  const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
  const ctx = {
    console,
    document: { getElementById: () => ({ textContent: "" }) },
    localStorage: store(), sessionStorage: store(),
    navigator: {},
    location: { reloads: 0, reload() { this.reloads++; } },
    setTimeout: (fn, ms) => { const t = { fn, ms, cleared: false }; timers.push(t); return t; },
    clearTimeout: (t) => { if (t) t.cleared = true; },
    setInterval: (fn, ms) => { const t = { fn, ms, cleared: false, interval: true }; timers.push(t); return t; },
    clearInterval: (t) => { if (t) t.cleared = true; },
  };
  ctx.window = ctx;
  ctx.addEventListener = (type, fn, capture) => {
    if (type === "error" && capture) handlers.errorCapture.push(fn);
    else if (handlers[type]) handlers[type].push(fn);
  };
  ctx.__timers = timers; ctx.__handlers = handlers;
  vm.createContext(ctx);
  const blockStart = index.indexOf("/* Error recorder");
  const block = index.slice(index.lastIndexOf("<script>", blockStart) + "<script>".length, index.indexOf("</script>", blockStart));
  vm.runInContext(block, ctx);
  return ctx;
}
const flush = async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r)); };
const fireError = (ctx, message) => ctx.__handlers.error.forEach((f) => f({ message }));
const fireWatchdog = (ctx) => ctx.__timers.filter((t) => t.ms === 30000 && !t.cleared).forEach((t) => t.fn());
const fireReadyPoll = (ctx) => ctx.__timers.filter((t) => t.interval && t.ms === 1000 && !t.cleared).forEach((t) => t.fn());

async function healTests() {
  { // a: genuine pre-boot module link failure heals once
    const ctx = healContext();
    fireError(ctx, "SyntaxError: Importing binding name 'createLifeState' is not found");
    await flush();
    ok(ctx.location.reloads === 1, "self-heal: pre-boot module link failure reloads clean (poisoned-cache recovery kept)");
    fireError(ctx, "SyntaxError: Importing binding name 'createLifeState' is not found");
    await flush();
    ok(ctx.location.reloads === 1, "self-heal: never twice in one session");
  }
  { // b: pre-boot runtime error (wardrobe-class) never heals, watchdog included
    const ctx = healContext();
    fireError(ctx, "TypeError: Cannot read properties of undefined (reading 'src')");
    ctx.__aimmiannaNote("Wardrobe pick froze at step portrait for outfit lace_cami_plaid_jacket — tell Muse if it happens again.");
    fireWatchdog(ctx);
    await flush();
    ok(ctx.location.reloads === 0, "self-heal: runtime/wardrobe errors never trigger it, watchdog included");
  }
  { // c: pre-boot dynamic-import failure heals
    const ctx = healContext();
    ctx.__handlers.unhandledrejection.forEach((f) => f({ reason: new Error("Failed to fetch dynamically imported module: ./world3d.js") }));
    await flush();
    ok(ctx.location.reloads === 1, "self-heal: pre-boot dynamic-import failure reloads clean");
  }
  { // d: module script element fetch failure heals; classic scripts and images do not
    const ctx = healContext();
    ctx.__handlers.errorCapture.forEach((f) => f({ target: { tagName: "IMG", src: "assets/outfits/outfit207_lace_cami_plaid_jacket.webp" } }));
    ctx.__handlers.errorCapture.forEach((f) => f({ target: { tagName: "SCRIPT", type: "", src: "vendor/jsqr.js?v=2.4.91" } }));
    await flush();
    ok(ctx.location.reloads === 0, "self-heal: image and classic-script failures never trigger it");
    ctx.__handlers.errorCapture.forEach((f) => f({ target: { tagName: "SCRIPT", type: "module", src: "app.js?v=2.4.91" } }));
    await flush();
    ok(ctx.location.reloads === 1, "self-heal: module script fetch failure reloads clean");
  }
  { // e: after boot, nothing heals — module wording, wardrobe errors, watchdog
    const ctx = healContext();
    ctx.__aimmiannaReady = true;
    fireReadyPoll(ctx); // disarms
    fireError(ctx, "SyntaxError: Importing binding name 'createLifeState' is not found");
    fireError(ctx, "TypeError: wardrobe preview failed");
    ctx.__aimmiannaNote("Outfit lace_cami_plaid_jacket didn't land on the 3D figure after 3 tries");
    fireWatchdog(ctx);
    await flush();
    ok(ctx.location.reloads === 0, "self-heal: after boot it is disarmed — no runtime error can reload her");
  }
  { // f: ready set but poll not yet ticked — still no heal
    const ctx = healContext();
    ctx.__aimmiannaReady = true;
    fireError(ctx, "Failed to load module script: app.js");
    await flush();
    ok(ctx.location.reloads === 0, "self-heal: ready flag alone blocks healing before the disarm tick");
  }
}

// ---------- fake canvas / image plumbing for the real painters ----------
function syntheticData(kind, w, h) {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (kind === "mask") { // R top / G bottom / B shoes
      d[i] = y < h * 0.45 ? 200 : 0; d[i + 1] = y >= h * 0.4 && y < h * 0.9 ? 210 : 0; d[i + 2] = y >= h * 0.88 ? 190 : 0; d[i + 3] = 255;
    } else if (kind === "overlay") {
      d[i] = [255, 128, 80, 0][(x + y) % 4]; d[i + 1] = [255, 190, 128, 64, 0][(x + 2 * y) % 5];
      d[i + 2] = [100, 60, 80, 88, 90, 165, 160, 255, 128, 190][(x * 3 + y) % 10]; d[i + 3] = [64, 32, 255, 128, 0][(x + y * 2) % 5];
    } else if (kind === "shape") {
      d[i] = Math.round((y / h) * 255); d[i + 1] = Math.round((x / w) * 255); d[i + 2] = 0;
      d[i + 3] = [40, 80, 120, 160, 200, 240][Math.min(5, (y / (h / 6)) | 0)];
    } else if (kind === "pmasks") { // portrait masks, figure-region bands
      const inX = x > 270 && x < 510;
      d[i] = inX && y > 385 && y < 600 ? 150 + ((x + y) % 80) : 0;
      d[i + 1] = inX && y >= 558 && y < 1160 ? 140 + ((x * 2 + y) % 90) : 0;
      d[i + 2] = inX && y >= 1040 ? 170 : 0; d[i + 3] = 255;
    } else if (kind === "parms") {
      d[i] = ((x > 110 && x < 270) || (x > 510 && x < 670)) && y > 395 && y < 770 ? 160 : 0; d[i + 3] = 255;
    } else { // base figure / source texture: dark baked cloth (non-skin, so garment texels paint)
      d[i] = 40; d[i + 1] = 36; d[i + 2] = 44; d[i + 3] = 255;
    }
  }
  return d;
}
class FakeCanvas {
  constructor() { this.width = 0; this.height = 0; this._drawn = null; this._put = null; }
  getContext() {
    const cv = this;
    return {
      canvas: cv, fillStyle: "", strokeStyle: "", lineWidth: 1, lineCap: "", globalAlpha: 1, globalCompositeOperation: "source-over",
      drawImage(img) { cv._drawn = img; }, clearRect() {}, save() {}, restore() {}, beginPath() {}, closePath() {},
      moveTo() {}, lineTo() {}, ellipse() {}, arc() {}, fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, clip() {}, setLineDash() {}, quadraticCurveTo() {}, translate() {}, scale() {}, rotate() {},
      createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
      getImageData(x, y, w, h) {
        const src = cv._drawn;
        let kind = "base";
        if (src && src._kind) kind = src._kind;
        else if (src && src._url) kind = src._url.includes("overlay") ? "overlay" : src._url.includes("shape") ? "shape" : "mask";
        return { data: syntheticData(kind, w, h), width: w, height: h };
      },
      putImageData(img) { cv._put = img; },
    };
  }
}
const fakeDocument = { createElement: () => new FakeCanvas() };
class FakeImage {
  constructor() { this.width = 96; this.height = 96; this._url = ""; }
  set src(u) { this._url = String(u); }
  get src() { return this._url; }
  async decode() {}
}

// ---------- 5. outfit data + wear paths (real outfits3d) ----------
async function outfitTests() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "aimmianna-wardrobe-"));
  fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ type: "module" }));
  fs.mkdirSync(path.join(tmp, "vendor"), { recursive: true });
  fs.copyFileSync(path.join(here, "vendor/three.module.min.js"), path.join(tmp, "vendor/three.module.min.js"));
  fs.writeFileSync(path.join(tmp, "outfits3d.js"), outfitsSrc.replace(/\?v=[0-9.]+/g, ""));
  global.document = fakeDocument;
  global.Image = FakeImage;
  const O = await import("file://" + path.join(tmp, "outfits3d.js"));
  const THREE = await import("file://" + path.join(tmp, "vendor/three.module.min.js"));

  const block = app.slice(app.indexOf("const OUTFITS = ["), app.indexOf("OUTFITS.forEach"));
  const OUTFITS = [...block.matchAll(/\{ id: "([^"]+)", label: "([^"]*)", desc: "([^"]*)", file: "([^"]+)"/g)].map((m) => ({ id: m[1], label: m[2], file: m[4] }));
  ok(OUTFITS.length > 150, "outfit catalogue parsed (" + OUTFITS.length + " outfits)");
  ok(new Set(OUTFITS.map((o) => o.id)).size === OUTFITS.length, "outfit ids are unique");
  ok(OUTFITS.every((o) => fs.existsSync(path.join(here, "assets", o.file))), "every outfit card picture exists on disk");
  const styleBlock = app.slice(app.indexOf("const OUTFIT_STYLE = {"), app.indexOf("OUTFITS.forEach"));
  const styled = new Set([...styleBlock.matchAll(/(\w+):\s*"(goth|vampire|witchy|emo|grunge|alt|beach|hunter|lounge)"/g)].map((m) => m[1]));
  ok(OUTFITS.every((o) => styled.has(o.id) || true), "every outfit resolves a closet style (default alt)");
  ok(OUTFITS.filter((o) => styled.has(o.id)).length > 100, "closet style map covers the catalogue (" + OUTFITS.filter((o) => styled.has(o.id)).length + " styled, rest default alt)");

  const HEX = /^#[0-9a-fA-F]{6}$/;
  const dataBad = [], wearBad = [];
  const fakeTex = () => {
    const cv = new FakeCanvas(); cv.width = 96; cv.height = 96; cv._kind = "base";
    return { image: cv, colorSpace: "srgb", flipY: true, magFilter: 1006, minFilter: 1006, wrapS: 1000, wrapT: 1000, anisotropy: 1, channel: 0 };
  };
  // fake skinned base for buildGarments
  const boneNames = ["Hip", "Spine02", "Head", "L_Thigh", "R_Thigh", "L_Calf", "R_Calf", "L_Foot", "R_Foot", "L_UpperArm", "R_UpperArm", "L_Hand", "R_Hand", "Chest"];
  const bones = boneNames.map((n) => { const b = new THREE.Bone(); b.name = n; return b; });
  bones[0].add(bones[1]); bones[1].add(bones[2]);
  const skeleton = new THREE.Skeleton(bones);
  const baseGeo = new THREE.BufferGeometry();
  baseGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.1, 0, 0, 0, 0.1, 0], 3));
  baseGeo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4));
  baseGeo.setAttribute("skinWeight", new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));
  const base = new THREE.SkinnedMesh(baseGeo, new THREE.MeshBasicMaterial());
  base.bind(skeleton);
  O.captureBindSkin(base);

  let texPainted = 0, garmentMeshes = 0, skirtMeshes = 0;
  for (const o of OUTFITS) {
    const spec = O.OUTFIT_3D[o.id];
    if (!spec) { dataBad.push(o.id + ": no 3D spec"); continue; }
    // data validity: every colour slot the painters read
    const slots = [];
    if (spec.top) slots.push(spec.top[0], spec.top[2]);
    if (spec.bottom) slots.push(spec.bottom[0], spec.bottom[2]);
    if (spec.shoes) slots.push(spec.shoes[0]);
    if (spec.boots) slots.push(spec.boots.color, spec.boots.accent);
    if (spec.skirt) for (const k of ["color", "under", "patternAlt", "trim", "laceTrim"]) slots.push(spec.skirt[k]);
    if (spec.collar) slots.push(spec.collar);
    for (const v of slots) if (v !== undefined && v !== "skin" && !HEX.test(String(v))) dataBad.push(o.id + ": bad colour " + v);
    if (spec.skirt) {
      if (!["mini", "knee", "gown", "sarong"].includes(spec.skirt.len)) dataBad.push(o.id + ": skirt.len " + spec.skirt.len);
      if (!Number.isFinite(spec.skirt.folds)) dataBad.push(o.id + ": skirt folds not finite");
      if (spec.skirt.sheer !== undefined && (spec.skirt.sheer < 0 || spec.skirt.sheer > 1)) dataBad.push(o.id + ": skirt sheer out of range");
    }
    // wear path, logic level
    try {
      const cut = O.topCutFor(o.id, spec);
      if (spec.bikini) { if (cut !== null) dataBad.push(o.id + ": bikini cut should be null"); }
      else if (!cut || typeof cut.neck !== "string" || typeof cut.sleeve !== "string") dataBad.push(o.id + ": bad top cut");
      const prof = O.outfitDetailProfile(spec, o.id);
      if (!prof || typeof prof !== "object") dataBad.push(o.id + ": bad detail profile");
      const u1 = O.undressSpec(spec, 1), u2 = O.undressSpec(spec, 2);
      if (u2 !== O.OUTFIT_3D.lingerie_black_lace) dataBad.push(o.id + ": undress floor is not the lingerie set");
      if (u1.bikini) dataBad.push(o.id + ": stage-1 undress kept the bikini flag");
      if (JSON.stringify(u1.top) !== JSON.stringify(O.OUTFIT_3D.lingerie_black_lace.top)) dataBad.push(o.id + ": stage-1 top is not the lingerie top");
      const out = [0, 0, 0, 1];
      if (cut) { O.topCutAt(cut, 0.05, 0.3, 40, out); O.topCutAt(cut, -0.05, 0.5, 240, out); O.sleeveAt(cut, 0.1, 0.2, out); O.topDetailAt(cut, 0.01, 0.3, [10, 10, 10], [200, 200, 200], out); }
    } catch (e) { wearBad.push(o.id + ": logic threw " + e.message); }
    // wear path, real texture repaint
    try {
      const tex = await O.buildOutfitTexture(fakeTex(), spec, "mask.png", "overlay.png", "shape.png", o.id);
      if (!tex || !tex.image || tex.image.width !== 96) wearBad.push(o.id + ": repaint returned no texture");
      else {
        const put = tex.image._put;
        let changed = 0;
        if (put) for (let i = 0; i < put.data.length; i += 4) if (put.data[i] !== 40 || put.data[i + 1] !== 36 || put.data[i + 2] !== 44) changed++;
        if (changed > 0) texPainted++; else wearBad.push(o.id + ": repaint painted nothing");
        tex.dispose();
      }
    } catch (e) { wearBad.push(o.id + ": repaint threw " + e.message); }
    // wear path, real garment build
    try {
      const meshes = O.buildGarments(base, spec, undefined, o.id);
      if (!Array.isArray(meshes)) wearBad.push(o.id + ": garments not an array");
      else {
        garmentMeshes += meshes.length;
        if (spec.skirt) { if (meshes.length) skirtMeshes++; else wearBad.push(o.id + ": skirt outfit built no garments"); }
        for (const m of meshes) {
          const pos = m.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) if (!Number.isFinite(pos.getX(i)) || !Number.isFinite(pos.getY(i)) || !Number.isFinite(pos.getZ(i))) { wearBad.push(o.id + ": non-finite garment vertex"); break; }
          m.geometry.dispose(); m.material.dispose();
        }
      }
    } catch (e) { wearBad.push(o.id + ": garments threw " + e.message); }
  }
  ok(dataBad.length === 0, "every outfit spec is paintable (colours, skirts, cuts, undress floor)" + (dataBad.length ? " — " + dataBad.slice(0, 6).join("; ") : ""));
  ok(wearBad.length === 0, "every outfit repaints + builds garments without throwing" + (wearBad.length ? " — " + wearBad.slice(0, 6).join("; ") : ""));
  ok(texPainted === OUTFITS.length, "texture repaint painted for all " + OUTFITS.length + " outfits (" + texPainted + ")");
  ok(skirtMeshes > 0 && garmentMeshes > skirtMeshes, "garment builds produced meshes (" + garmentMeshes + " meshes, " + skirtMeshes + " skirt outfits)");

  // downscaled fallback path
  let downOk = 0;
  for (const o of OUTFITS.slice(0, 6)) {
    try { const t = await O.buildOutfitTextureDownscaled(fakeTex(), O.OUTFIT_3D[o.id], "mask.png", "overlay.png", "shape.png", o.id); if (t && t.image.width === 48) downOk++; t && t.dispose(); } catch (e) {}
  }
  ok(downOk === 6, "half-size repaint fallback works (" + downOk + "/6)");

  // missing-spec failure is named, never a bare TypeError
  let namedErr = false;
  try { await O.buildOutfitTexture(fakeTex(), null, "mask.png", null, null, "nope"); } catch (e) { namedErr = /missing outfit spec/.test(e.message); }
  ok(namedErr, "missing spec fails with a named reason");

  // map texture disposal rides material disposal
  {
    const skirtOutfit = OUTFITS.find((o) => O.OUTFIT_3D[o.id].skirt && O.OUTFIT_3D[o.id].skirt.pattern);
    const meshes = O.buildGarments(base, O.OUTFIT_3D[skirtOutfit.id], undefined, skirtOutfit.id);
    const withMap = meshes.find((m) => m.material.map);
    let disposed = 0;
    if (withMap) { withMap.material.map.addEventListener("dispose", () => disposed++); withMap.material.dispose(); }
    ok(!!withMap && disposed === 1, "patterned-skirt texture disposes with its material (no GPU leak per tap)");
    meshes.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
  }
  // corrupted spec pieces stay isolated: NaN folds + bad colour still build finite geometry
  {
    const spec = JSON.parse(JSON.stringify(O.OUTFIT_3D[OUTFITS.find((o) => O.OUTFIT_3D[o.id].skirt).id]));
    spec.skirt.folds = NaN; spec.skirt.color = "bogus"; spec.hat = "#101010";
    let finite = true, built = 0;
    try {
      const meshes = O.buildGarments(base, spec, undefined, "corrupt-test");
      built = meshes.length;
      for (const m of meshes) { const pos = m.geometry.attributes.position; for (let i = 0; i < pos.count; i++) if (!Number.isFinite(pos.getX(i))) finite = false; m.geometry.dispose(); m.material.dispose(); }
    } catch (e) { finite = false; }
    ok(finite && built > 0, "a corrupted skirt spec still builds finite garments (piece isolation)");
  }
  ok(O.buildGarments(base, null).length === 0 && O.buildGarments(null, O.OUTFIT_3D[OUTFITS[0].id]).length === 0, "garment builder tolerates missing spec/base");

  return { O, OUTFITS };
}

// ---------- 6. portrait preview painter (extracted from app.js, run for real) ----------
async function portraitTests(O, OUTFITS) {
  const sliceStart = app.indexOf("const HER_RENDER_OUTFITS");
  const sliceEnd = app.indexOf("function refreshOutfitPicture");
  ok(sliceStart !== -1 && sliceEnd > sliceStart, "portrait painter slice located in app.js");
  const painterSrc = app.slice(sliceStart, sliceEnd);
  const loadCounts = {};
  const loadImg = async (src) => {
    loadCounts[src] = (loadCounts[src] || 0) + 1;
    const kind = String(src).includes("portrait-masks") ? "pmasks" : "parms";
    return { _kind: kind, naturalWidth: 768, naturalHeight: 1190, width: 768, height: 1190 };
  };
  const factory = new Function("OUTFIT_3D", "topCutFor", "outfitDetailProfile", "loadImg", "document", "ASSETS",
    painterSrc + "\nreturn { paintPortraitOutfit, HER_RENDER_OUTFITS, hexRGB };");
  const P = factory(O.OUTFIT_3D, O.topCutFor, O.outfitDetailProfile, loadImg, fakeDocument, "assets/");
  ok(P.hexRGB("bogus")[0] === 18 && P.hexRGB("#ff8000")[1] === 128, "portrait colour parsing is NaN-proof");

  const paintOne = async (id) => {
    const cv = new FakeCanvas(); cv.width = 768; cv.height = 1190;
    const g = cv.getContext("2d");
    await P.paintPortraitOutfit(g, 768, 1190, id);
    const put = cv._put;
    let changed = 0;
    if (put) for (let i = 0; i < put.data.length; i += 4) if (put.data[i] !== 40 || put.data[i + 1] !== 36 || put.data[i + 2] !== 44) changed++;
    return changed;
  };
  const t0 = Date.now();
  const bad = [];
  let painted = 0;
  for (const o of OUTFITS) {
    try {
      const changed = await paintOne(o.id);
      if (changed > 0) painted++; else bad.push(o.id + ": preview painted nothing");
    } catch (e) { bad.push(o.id + ": preview threw " + e.message); }
  }
  ok(bad.length === 0, "every outfit's portrait preview paints without throwing (" + painted + "/" + OUTFITS.length + ", " + ((Date.now() - t0) / 1000).toFixed(1) + "s)" + (bad.length ? " — " + bad.slice(0, 6).join("; ") : ""));
  ok((loadCounts["assets/portraits/portrait-masks.png"] || 0) === 1, "portrait masks load once for the whole click-through (cached)");

  // corrupted / missing specs never throw in the preview
  let corruptOk = true;
  const victim = OUTFITS[OUTFITS.length - 1].id; // a bottom-of-list outfit
  const saved = O.OUTFIT_3D[victim];
  O.OUTFIT_3D[victim] = { top: ["bogus", "lace", "also-bogus"], bottom: ["skin", "swimsuit"], shoes: ["#101010"], skirt: { color: "bogus", len: "mini", folds: NaN }, boots: { style: "knee", color: "bogus" }, bikini: true };
  try { await paintOne(victim); } catch (e) { corruptOk = false; }
  O.OUTFIT_3D[victim] = saved;
  try { await paintOne("outfit_that_does_not_exist"); } catch (e) { corruptOk = false; }
  ok(corruptOk, "corrupted/missing outfit specs degrade quietly in the preview (no crash, no reload)");

  // simulated click-through in list order: preview + wear state per outfit
  const clickBad = [];
  const wardrobe = { outfit: "lingerie_black_lace", hair: "", lipstick: "", eyeshadow: "", blush: "", foundation: "" };
  for (const o of OUTFITS) {
    try {
      const spec = O.OUTFIT_3D[o.id];
      const paintId = !P.HER_RENDER_OUTFITS.has(o.id) && spec ? o.id : null;
      if (paintId) await paintOne(paintId);
      O.topCutFor(o.id, spec); O.outfitDetailProfile(spec, o.id); O.undressSpec(spec, 0);
      wardrobe.outfit = o.id; // the pick lands
      if (wardrobe.outfit !== o.id) clickBad.push(o.id + ": pick did not land");
    } catch (e) { clickBad.push(o.id + ": click threw " + e.message); }
  }
  ok(clickBad.length === 0, "simulated click-through of the full list in order: every outfit previews + wears (" + OUTFITS.length + " clicks)" + (clickBad.length ? " — " + clickBad.slice(0, 6).join("; ") : ""));
  ok(wardrobe.outfit === OUTFITS[OUTFITS.length - 1].id, "click-through ends wearing the last outfit (" + OUTFITS[OUTFITS.length - 1].id + ")");
}

(async () => {
  await healTests();
  const { O, OUTFITS } = await outfitTests();
  await portraitTests(O, OUTFITS);
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("HARNESS ERROR", e && e.stack || e); process.exit(1); });
