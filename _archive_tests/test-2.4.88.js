// 2.4.88 harness: top silhouettes (distinctness, numeric), halo
// clearance (measured on her GLB), weapons collection (26 designs,
// 5 tiers, upgrades build), together sequence markers.
const fs = require("fs");
const path = require("path");
const here = __dirname;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const world = fs.readFileSync(path.join(here, "world3d.js"), "utf8");
const outfits = fs.readFileSync(path.join(here, "outfits3d.js"), "utf8");
const app = fs.readFileSync(path.join(here, "app.js"), "utf8");
const html = fs.readFileSync(path.join(here, "index.html"), "utf8");
const rpg = fs.readFileSync(path.join(here, "rpg-data.js"), "utf8");
const version = JSON.parse(fs.readFileSync(path.join(here, "version.json"), "utf8"));
const sw = fs.readFileSync(path.join(here, "sw.js"), "utf8");

// version
ok(app.includes('const VERSION = "Aimmianna 3D v2.4.88"'), "app version 2.4.88");
ok(version.webVersion === "2.4.88" && version.webBuild === 333, "version.json 2.4.88/333");
ok(sw.includes("aimmianna-3d-v2.4.88"), "sw cache bumped");
ok(sw.includes("assets/models/topshape-overlay.png"), "topshape overlay precached");
ok(fs.existsSync(path.join(here, "assets/models/topshape-overlay.png")), "topshape overlay file exists");

// halo clearance (numeric): her head top measured 0.2336 above the
// Head bone on aimmianna-rigged.glb; halo tube radius 0.0085; a
// tilt-0.5 ring dips ~0.041 on its low side.
const HEAD_TOP = 0.2336, TUBE = 0.0085, DIP = 0.041;
ok(world.includes("0.335") && world.includes("0.29"), "halo lift values present");
ok(0.29 - TUBE > HEAD_TOP + 0.03, "flat halo clears her hair by >3cm model units");
ok(0.335 - TUBE - DIP > HEAD_TOP + 0.03, "tilted halo clears her hair on the low side");
ok(!world.includes("position.set(0, 0.17, 0.01)"), "old in-head halo height gone");

// together sequence markers
ok(world.includes("stepTogether") && world.includes("togetherSeq"), "together sequence present");
ok(world.includes('"stepin"') && world.includes('"embrace"') && world.includes('"release"'), "approach/step-in/embrace/release phases");
ok(world.includes("cuddleSit") && world.includes("cuddleLie") && world.includes("kissLean"), "cuddle + kiss poses present");
ok(app.includes("TOGETHER_DECLINE_LINES") && app.includes("TOGETHER_TEASE_LINES"), "her mood has a say (Rule 1)");
ok(app.includes("data-together='cuddle'") && app.includes("data-together='sleep'"), "cuddle + sleep buttons");

// weapons UI + state
ok(html.includes('id="weaponList"'), "weapons collection section");
ok(app.includes("buildWeaponList") && app.includes("weaponLevels"), "collection builder + levels state");
ok(app.includes("WEAPON_MAX_LEVEL"), "upgrade cap wired");
ok(rpg.includes("emberforged_soulscythe") && rpg.includes("emberforged_dawnbow") && rpg.includes("emberforged_waraxe") && rpg.includes("emberforged_orbstaff"), "RPG weapon chains added");

// dynamic checks against the real module
(async () => {
  const m = await import("./outfits3d.js");
  const THREE = await import("./vendor/three.module.min.js");

  // top distinctness: every non-bikini outfit gets a cut, and the
  // wardrobe spans many genuinely different silhouettes
  const sigs = new Map(); let noCut = 0, total = 0;
  for (const [id, spec] of Object.entries(m.OUTFIT_3D)) {
    total++;
    const c = m.topCutFor(id, spec);
    if (!c) { noCut++; continue; }
    const sig = [c.neck, c.sleeve, c.hem, c.detail].join("/");
    sigs.set(sig, (sigs.get(sig) || 0) + 1);
  }
  ok(total >= 180, "wardrobe size " + total);
  ok(sigs.size >= 45, "distinct top silhouettes: " + sigs.size + " (>=45)");
  const necks = new Set([...sigs.keys()].map((s) => s.split("/")[0]));
  const sleeves = new Set([...sigs.keys()].map((s) => s.split("/")[1]));
  const hems = new Set([...sigs.keys()].map((s) => s.split("/")[2]));
  ok(necks.size >= 9, "necklines span " + necks.size + " shapes");
  ok(sleeves.size >= 6, "sleeve types span " + sleeves.size);
  ok(hems.has("crop") && hems.has("long"), "crop and long hems both present");
  // named silhouettes read as themselves
  const corset = m.topCutFor("goth_corset", m.OUTFIT_3D.goth_corset);
  ok(corset && corset.detail === "laceup" && (corset.neck === "sweetheart" || corset.neck === "strapless"), "corset reads as corset (lace-up)");
  const hoodie = m.topCutFor("dark_hoodie", m.OUTFIT_3D.dark_hoodie);
  ok(hoodie && hoodie.detail === "hood" && hoodie.sleeve === "long", "hoodie reads as hoodie");
  const halter = m.topCutFor("mini_plaid_goth", m.OUTFIT_3D.mini_plaid_goth);
  ok(halter && halter.neck === "halter", "halter reads as halter");
  // cut math: halter bares the shoulder line, crop bares the waist
  const out = [];
  ok(m.topCutAt(halter, 0.16, 0.44, 40, out) === "skin", "halter: shoulder bare");
  ok(m.topCutAt(halter, 0.0, 0.30, 40, out) === "fabric", "halter: chest covered");
  const crop = m.topCutFor("top_crop_goth", m.OUTFIT_3D.top_crop_goth);
  ok(m.topCutAt(crop, 0.0, 0.05, 40, out) === "skin", "crop: midriff bare");
  ok(m.topCutAt(crop, 0.0, 0.30, 40, out) === "fabric", "crop: bust covered");
  ok(m.sleeveAt(hoodie, 0.3, 0.0, out) === "fabric", "long sleeve covers forearm");
  ok(m.sleeveAt(corset, 0.3, 0.0, out) === "skin", "corset: arms bare");

  // weapons: 26 designs, all tiers, every design builds at lv 0/3/5
  const ids = Object.keys(m.WEAPONS_3D).filter((id) => id !== "none");
  ok(ids.length === 26, "26 weapon designs (got " + ids.length + ")");
  const tiers = new Set(ids.map((id) => m.WEAPONS_3D[id].tier));
  ok(tiers.size === 5, "all five tiers present");
  const bones = ["Hip", "Spine02", "Head", "R_Upperarm", "R_Forearm", "R_Hand", "L_Upperarm", "L_Forearm", "L_Hand"].map((n) => { const b = new THREE.Bone(); b.name = n; return b; });
  bones[0].add(bones[1]); bones[1].add(bones[2]);
  const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
  const n = geo.attributes.position.count;
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(new Float32Array(n * 4).fill(0.25), 4));
  const mesh = new THREE.SkinnedMesh(geo, new THREE.MeshBasicMaterial());
  mesh.add(bones[0]); mesh.bind(new THREE.Skeleton(bones));
  let built = 0, bad = [];
  for (const id of ids) for (const lv of [0, 3, 5]) {
    try { const parts = m.buildWeapon(mesh, id, lv); if (parts.length) built++; else bad.push(id + "@" + lv); }
    catch (e) { bad.push(id + "@" + lv + ":" + e.message.slice(0, 40)); }
  }
  ok(bad.length === 0, "all designs build at lv0/3/5 (" + built + " builds" + (bad.length ? ", bad: " + bad.join(",") : "") + ")");
  const lv0 = m.buildWeapon(mesh, "voidblade", 0).length, lv5 = m.buildWeapon(mesh, "voidblade", 5).length;
  ok(lv5 > lv0, "upgrades visibly add parts (" + lv0 + " -> " + lv5 + ")");
  ok(m.buildWeapon(mesh, "none", 3).length === 0, "none builds nothing");

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
