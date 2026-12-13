// test-2.4.86.js — harness checks for the wardrobe portrait preview fix.
// Run: node test-2.4.86.js
const fs = require("fs");
const read = (f) => fs.readFileSync(f, "utf8");
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) { pass++; } else { fail++; console.log("FAIL:", name); } };

const css = read("styles.css"), html = read("index.html"), app = read("app.js"),
  o3 = read("outfits3d.js"), sw = read("sw.js"),
  vj = JSON.parse(read("version.json"));

// ---- version ----
ok(app.includes('const VERSION = "Aimmianna 3D v2.4.86"'), "app version 2.4.86");
ok(sw.includes("aimmianna-3d-v2.4.86b"), "sw cache 2.4.86b");
ok(vj.webVersion === "2.4.86" && vj.webBuild === 331, "version.json 2.4.86/331");
ok(sw.includes("assets/portraits/portrait-masks.png") && sw.includes("assets/portraits/portrait-arms.png"), "portrait masks precached");

// ---- cause: product picture was the portrait base ----
ok(app.includes("HER_RENDER_OUTFITS"), "her-render set exists");
ok(app.includes("paintPortraitOutfit"), "portrait painter exists");
ok(app.includes('import { OUTFIT_3D } from "./outfits3d.js"'), "portrait uses the 3D outfit recipes");
ok(app.includes("const paintId = o && !HER_RENDER_OUTFITS.has(o.id) && OUTFIT_3D[o.id] ? o.id : null;"), "paintId only for non-render outfits with a spec");
ok(app.includes("const base = paintId ? BASE_FIGURE : o ? ASSETS + o.file : BASE_FIGURE;"), "painted outfits start from her figure, never the product photo");
ok(app.includes("await paintPortraitOutfit(g, W, H, paintId)"), "compose paints before hair/makeup layers");
ok(app.indexOf("await paintPortraitOutfit(g, W, H, paintId)") < app.indexOf("if (layers.length)"), "paint runs before hair/makeup stacking");
ok(app.includes("Her outfit painting didn't load"), "paint failure fails loud, keeps her figure");
ok(!app.includes("const base = o ? ASSETS + o.file : BASE_FIGURE;\n  const h = byId(HAIRS"), "old product-photo base is gone");

// ---- coverage: all 182 outfits ----
const outfitsBlock = app.match(/const OUTFITS = \[([\s\S]*?)\n\];/)[1];
const outfitIds = [...outfitsBlock.matchAll(/\{\s*id:\s*"([^"]+)"/g)].map((m) => m[1]);
ok(outfitIds.length === 182, "182 catalogue outfits (" + outfitIds.length + ")");
const herSet = new Set([...app.match(/HER_RENDER_OUTFITS = new Set\(\[([^\]]+)\]\)/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
ok(herSet.size === 22, "22 her-render outfits keep their render (" + herSet.size + ")");
ok([...herSet].every((id) => outfitIds.includes(id)), "every her-render id is catalogued");
const specSeg = o3.slice(o3.indexOf("export const OUTFIT_3D = {"), o3.indexOf("/* 2.4.39 — AUTUMN_BODY"));
const specKeys = new Set([...specSeg.matchAll(/^\s{0,2}"?([a-z0-9_\-]+)"?\s*:/gm)].map((m) => m[1]));
const painted = outfitIds.filter((id) => !herSet.has(id));
ok(painted.length === 160, "160 outfits painted onto her figure (" + painted.length + ")");
ok(painted.every((id) => specKeys.has(id)), "every painted outfit has an OUTFIT_3D spec");
ok(outfitIds.every((id) => specKeys.has(id)), "every catalogue outfit has a spec (182/182)");
// every spec the painter reads has the fields it needs
for (const id of painted) {
  const m = specSeg.match(new RegExp("(?:^|\\n)\\s{0,2}\"?(" + id + ")\"?\\s*:\\s*\\{([^}]*)\\}"));
  if (!m) { ok(false, "spec parse " + id); continue; }
  const body = m[2];
  if (!/top:\s*\["#[0-9a-fA-F]{6}"/.test(body)) ok(false, "spec top colour " + id);
  if (!/bottom:\s*\["/.test(body)) ok(false, "spec bottom " + id);
  if (!/shoes:\s*\["#[0-9a-fA-F]{6}"/.test(body)) ok(false, "spec shoes colour " + id);
}
ok(true, "spec field audit done");

// ---- painter pieces ----
for (const fn of ["portraitPatternColor", "drawPortraitGlyph", "paintPortraitOutfit", "refreshOutfitPicture"])
  ok(app.includes("function " + fn) || app.includes("async function " + fn), "app has " + fn);
for (const pat of ["plaid", "stripes", "knit", "lace", "fishnet", "corset", "cardigan", "piping", "check", "roses", "moons", "bows", "sequin", "tattered", "velvet"])
  ok(app.includes('case "' + pat + '"'), "pattern painted: " + pat);
for (const glyph of ["graphicSkull", "graphicMoon", "graphicStar", "graphicRose", "graphicWings", "graphicPaw", "butterfly"])
  ok(app.includes('"' + glyph + '"'), "glyph painted: " + glyph);
ok(app.includes('bikini === "bandeau"'), "bandeau band painted");
ok(app.includes("inCup(x, y, 42)"), "bikini cups painted");
ok(app.includes('bStyle === "thighhigh" && y >= 772'), "thigh-high boots painted");
ok(app.includes('bStyle === "sandal"'), "sandals painted");
ok(app.includes("sk.len === \"sarong\""), "sarong skirt painted");
ok(app.includes("Waistband strip"), "waistband strip fix present");
ok(fs.existsSync("assets/portraits/portrait-masks.png") && fs.existsSync("assets/portraits/portrait-arms.png"), "mask assets exist");
const maskHead = fs.readFileSync("assets/portraits/portrait-masks.png");
ok(maskHead[0] === 0x89 && maskHead[1] === 0x50, "mask asset is a PNG");

// ---- the picture stays available, small and labelled ----
ok(html.includes('id="outfitPicture"') && html.includes('id="outfitPictureImg"') && html.includes('id="outfitPictureBtn"'), "picture view in the page");
ok(html.includes("See the picture bigger"), "picture toggle labelled");
ok(app.includes("The picture: \" + o.label"), "picture caption names the outfit");
ok(css.includes(".outfit-picture img { display: block; height: 120px;"), "picture stays small by default");
ok(css.includes(".outfit-picture.big img"), "picture can be seen bigger on tap");

// ---- every preview surface shows her ----
ok(app.includes("els.wardrobePreview.src = url; els.careFigure.src = url;"), "wardrobe + care previews share the composed look");
ok(app.includes("mini.src = els.wardrobePreview.src"), "try-on mini mirrors her preview");
ok(app.includes("the centre card is the try-on — it shows HER wearing it"), "carousel centre card shows her");
ok(app.includes("world.setLook(cv)"), "wardrobe-portrait avatar gets the same composed figure");

// ---- hard rules untouched ----
ok(app.includes('const BASE_OUTFIT = "lingerie_black_lace";'), "base lingerie look unchanged");
ok(app.includes("undressStage()"), "undress floor wiring unchanged");
ok(!/Emmi/.test(app.slice(app.indexOf("2.4.86 — her portrait wears"), app.indexOf("function lookLayers()"))), "no Emmi in the portrait painter");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
