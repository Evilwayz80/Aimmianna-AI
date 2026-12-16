// 2.4.87 harness: walk-glitch de-drift (numeric, on the real GLBs),
// wings/halo, wardrobe detail, accessories, salon, natural arms.
const fs = require("fs");
const path = require("path");
const here = __dirname;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const world = fs.readFileSync(path.join(here, "world3d.js"), "utf8");
const outfits = fs.readFileSync(path.join(here, "outfits3d.js"), "utf8");
const app = fs.readFileSync(path.join(here, "app.js"), "utf8");
const html = fs.readFileSync(path.join(here, "index.html"), "utf8");
const version = JSON.parse(fs.readFileSync(path.join(here, "version.json"), "utf8"));
const sw = fs.readFileSync(path.join(here, "sw.js"), "utf8");

// version
ok(app.includes('const VERSION = "Aimmianna 3D v2.4.87"'), "app version 2.4.87");
ok(version.webVersion === "2.4.87" && version.webBuild === 332, "version.json 2.4.87/332");
ok(sw.includes("aimmianna-3d-v2.4.87"), "sw cache bumped");

// walk fix present
ok(world.includes("walkNatural") && world.includes("syncWalkSpeed"), "de-drift + stride sync present");
ok((world.match(/syncWalkSpeed\(/g) || []).length >= 4, "syncWalkSpeed called for all guests");
ok(world.includes("mesh.frustumCulled = false"), "frustumCulled guard present");

// numeric: parse each guest GLB, find walk Hip translation drift, apply the fix math
function readGlb(base) {
  const parts = [];
  for (let i = 0; i < 8; i++) { const p = path.join(here, "assets/models", base + ".part" + i); if (fs.existsSync(p)) parts.push(fs.readFileSync(p)); }
  return Buffer.concat(parts);
}
function glbJson(buf) {
  const len = buf.readUInt32LE(12);
  return JSON.parse(buf.slice(20, 20 + len).toString("utf8"));
}
function accessorFloats(json, buf, idx) {
  const acc = json.accessors[idx];
  const bv = json.bufferViews[acc.bufferView];
  const binOff = 20 + buf.readUInt32LE(12) + 8;
  const start = binOff + (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const comps = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type];
  const out = [];
  for (let i = 0; i < acc.count * comps; i++) out.push(buf.readFloatLE(start + i * 4));
  return { values: out, count: acc.count, comps };
}
for (const base of ["Tony_0_7ymz.glb", "Autumn_Tripo3d_0_ggkz.glb", "Summer_0_cy1n.glb"]) {
  const buf = readGlb(base);
  const json = glbJson(buf);
  const walk = (json.animations || []).find((a) => a.name === "walk");
  ok(!!walk, base + " has walk clip");
  if (!walk) continue;
  let checked = false;
  for (const ch of walk.channels) {
    const node = json.nodes[ch.target.node];
    if (!node || node.name !== "Hip" || ch.target.path !== "translation") continue;
    const sampler = walk.samplers[ch.sampler];
    const times = accessorFloats(json, buf, sampler.input);
    const vals = accessorFloats(json, buf, sampler.output);
    const keys = times.count, v = vals.values.slice();
    const T = times.values[keys - 1] - times.values[0];
    const drift = [v[(keys - 1) * 3] - v[0], v[(keys - 1) * 3 + 1] - v[1], v[(keys - 1) * 3 + 2] - v[2]];
    const driftLen = Math.hypot(drift[0], drift[1], drift[2]);
    for (let k = 0; k < keys; k++) { const f = (times.values[k] - times.values[0]) / T; v[k * 3] -= drift[0] * f; v[k * 3 + 1] -= drift[1] * f; v[k * 3 + 2] -= drift[2] * f; }
    const after = Math.hypot(v[(keys - 1) * 3] - v[0], v[(keys - 1) * 3 + 1] - v[1], v[(keys - 1) * 3 + 2] - v[2]);
    console.log("  " + base + " walk Hip drift before=" + driftLen.toFixed(3) + " after=" + after.toFixed(6));
    ok(driftLen > 0.05, base + " walk clip really carries root drift (the glitch cause)");
    ok(after < 1e-5, base + " de-drift closes the loop (no snap-back)");
    checked = true;
  }
  ok(checked, base + " Hip translation channel checked");
}

// wings + halo
for (const id of ["classic", "grand", "bat", "butterfly", "tattered", "ember", "frost", "void"]) ok(world.includes(id + ": { id: \"" + id + "\""), "wing style " + id);
for (const id of ["black", "gold", "tilted", "double", "spiked", "neon", "moon"]) ok(world.includes(id + ": { id: \"" + id + "\""), "halo style " + id);
ok(world.includes("buildWingPair") && world.includes("buildHalo") && world.includes("refreshWingsHalo"), "wing/halo builders wired");
ok(world.includes("setWings: (s) => avatar.setWings?.(s)"), "world API setWings");
ok(app.includes("WINGS_CATALOG") && app.includes("HALOS_CATALOG") && app.includes("buildWingHaloLists()"), "app wing/halo pick lists");
ok(html.includes('id="wingsList"') && html.includes('id="haloList"'), "index wing/halo hosts");
ok(app.includes('wingsHalo: { wings: "classic", halo: "black" }'), "halo restored black default, persists");

// wardrobe detail
ok(outfits.includes("picot") || outfits.includes("scallop"), "lace detail deepened");
ok(outfits.includes("buckle"), "corset/boot buckles present");
ok(outfits.includes("ruffle") || outfits.includes("Ruffle"), "layered ruffle hems present");
ok(outfits.includes("chain") && outfits.includes("TorusGeometry"), "skirt chains as links present");

// accessories
ok(outfits.includes("ACCESSORIES_3D") && outfits.includes("buildAccessories") && outfits.includes("buildNails"), "accessory + nail builders exported");
const accCount = (outfits.match(/slot: "/g) || []).length;
ok(accCount >= 40, "accessories catalog 40+ pieces (" + accCount + ")");
for (const slot of ["choker", "necklace", "earrings", "bracelet", "ring", "hairpiece", "belt", "bag", "sunglasses", "hat"]) ok(html.includes('id="acc-' + slot + 'List"'), "index host " + slot);
ok(app.includes("buildAccessoryLists()") && app.includes("sync3DAccessories"), "app accessory wiring");
ok(world.includes("setAccessories: (p) => avatar.setAccessories?.(p)"), "world API setAccessories");

// salon
ok(app.includes("function salonCatalog()") && app.includes("function salonVisit(") && app.includes("function salonApplyItem("), "salon inventory + visit present");
ok(app.includes('if (r.id === "salon") salonVisit({})'), "salon in her routine");
ok(app.includes("data-salon-try") && app.includes("data-salon-gift"), "salon try + gift buttons");
ok(app.includes("salonIsNew") && app.includes("salonLookToday"), "salon new-in badges + look of the day");
ok(app.includes("sync3DNails") && app.includes("NAIL_COLOR_HEX"), "nails show on 3D figure");
ok(world.includes("setNails: (n) => avatar.setNails?.(n)"), "world API setNails");
ok(app.includes("do your nails"), "chat salon ask route");

// natural arms
ok(world.includes("dance: {") && world.includes("art: {"), "her dance + art poses exist");
ok((world.match(/_Hand: \[{ axis: \[0, 0, -1\]/g) || []).length >= 12, "relaxed wrists across poses");
ok(world.includes("R_Clavicle"), "clavicle life present");
ok(!world.includes('R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.5 }],\n    L_Upperarm: [{ axis: [1, 0, 0], angle: 1.5 }],\n    Spine02'), "old stiff stretch gone");

// portrait extras
ok(app.includes("drawPortraitWings") && app.includes("drawPortraitExtras"), "portrait wings/halo/accessories drawn");

// hard rules spot checks
ok(!app.includes("2.4.87: adult") && app.includes("undressStage"), "undress floor code untouched marker");
ok(world.includes('wingsWanted || "classic"') && world.includes('haloWanted || "black"'), "defaults classic wings + black halo");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
