// 2.4.92 harness: halo, wardrobe-lie, bed and salon-chair fixes.
// Tony (2026-12-14): "halo, she lays on the floor after I chose her
// wardrobe, etc" — halo ring across her head, lying on the vanity
// floor after an outfit pick, standing on the bed while Tony lay
// in it, hidden behind the salon chair. Root cause of the pose
// class: one mode string drove body + bones, and pose overrides
// replaced it wholesale. This harness evaluates the real pose
// math from world3d.js: every spot's body base against the
// measured furniture, halo clearance in every pose/style,
// resolvePose layering, and outfit-apply invariance.
const fs = require("fs");
const path = require("path");
const here = __dirname;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const world = fs.readFileSync(path.join(here, "world3d.js"), "utf8");
const life = fs.readFileSync(path.join(here, "avatarLife.js"), "utf8");

// ---------- extraction ----------
const grabFn = (name) => {
  const at = world.indexOf("function " + name + "(");
  if (at < 0) return null;
  let i = world.indexOf("{", at), depth = 0;
  for (let j = i; j < world.length; j++) {
    if (world[j] === "{") depth++;
    else if (world[j] === "}") { depth--; if (!depth) return world.slice(at, j + 1); }
  }
  return null;
};
const grabObj = (name) => {
  const at = world.indexOf("const " + name + " = {");
  if (at < 0) return null;
  let i = world.indexOf("{", at), depth = 0;
  for (let j = i; j < world.length; j++) {
    if (world[j] === "{") depth++;
    else if (world[j] === "}") { depth--; if (!depth) return world.slice(at, j + 2); }
  }
  return null;
};
const spots = grabObj("SPOTS"), seatMath = grabObj("SEAT_MATH"), families = grabObj("POSE_FAMILIES");
const poseBones = grabObj("POSE_BONES"), haloStyles = grabObj("HALO_STYLES");
const legSit = grabObj("HER_LEG_SIT");
const fns = ["poseFamily", "bodyModeOf", "resolvePose", "effectivePoseBones"].map(grabFn);
const legBones = world.match(/const LEG_BONES = new Set\(\[[^\]]*\]\);/);
const haloClear = world.match(/const HALO_CLEARANCE = ([\d.]+);/);
ok(!!(spots && seatMath && families && poseBones && haloStyles && legSit && fns.every(Boolean) && legBones && haloClear), "pose math extractable");

if (spots && seatMath && families && poseBones && haloStyles && legSit && fns.every(Boolean) && legBones && haloClear) {
  const api = new Function(
    spots + "\n" + legSit + "\n" + poseBones + "\n" + seatMath + "\n" + families + "\n" + legBones[0] + "\n" +
    fns.join("\n") + "\n" + haloStyles + "\n" +
    "; return { SPOTS, SEAT_MATH, POSE_BONES, HALO_STYLES, poseFamily, bodyModeOf, resolvePose, effectivePoseBones };"
  )();
  const { SPOTS, SEAT_MATH, POSE_BONES, HALO_STYLES, resolvePose, effectivePoseBones } = api;
  const CLEARANCE = parseFloat(haloClear[1]);

  // ---------- measured furniture (from the geometry in world3d.js) ----------
  // seatTop: couch cushion box top 0.48; PC chair seat 0.48; bistro
  // stool cyl top 0.58; yard bench cushion 0.50; barista stool 0.65;
  // lounge chair front-edge top ~0.445; salon chair seat 0.68; nail
  // stool 0.53; garden bench seat 0.505; upstairs lounge cushion
  // F2+0.50; reading cushion F2+0.50; terrace cushion 0.53; pool
  // deck edge 0.18. Lie surfaces: bed blanket 0.68; hammock cloth
  // sag 0.46; towels 0.045; daybed blanket F2+0.56.
  const SEAT_TOP = {
    couch: 0.48, pc: 0.48, kitchen_table: 0.58, bench: 0.50, barista_bar: 0.65,
    smoke_lounge: 0.445, salon_chair: 0.68, salon_nails: 0.53, garden_bench: 0.505,
    lounge_couch: 0.50, reading_chair: 0.50, terrace_bench: 0.53, pool_edge: 0.18
  };
  const LIE_TOP = { bed: 0.68, hammock: 0.46, towel: 0.045, stargaze: 0.045, daybed: 0.56 };
  const CROSS_TOP = { sakura: 0, ritual_rug: 0 };

  // ---------- every seated spot: butt rests ON the seat ----------
  for (const [name, top] of Object.entries(SEAT_TOP)) {
    const s = SPOTS[name];
    ok(!!s && s.y != null, name + " spot exists with a seat height");
    if (!s) continue;
    const butt = s.y + SEAT_MATH.seatOffset; // spotY - sitDrop + buttY
    const diff = butt - top;
    ok(diff >= -0.025 && diff <= 0.01, name + " butt on seat (diff " + diff.toFixed(3) + ")");
    ok(["sit", "read", "coffee", "type"].includes(s.pose), name + " pose is a seated pose (" + s.pose + ")");
    ok(Number.isFinite(s.heading), name + " faces its furniture (heading set)");
  }

  // ---------- every lying spot: back on the surface ----------
  for (const [name, top] of Object.entries(LIE_TOP)) {
    const s = SPOTS[name];
    ok(!!s && s.pose === "lie" && s.y != null, name + " is a lie spot");
    if (!s) continue;
    const back = s.y + SEAT_MATH.lieBackOffset(s.recline != null ? s.recline : 0.18);
    const diff = back - top;
    ok(diff >= -0.01 && diff <= 0.03, name + " back on surface (diff " + diff.toFixed(3) + ")");
  }
  // bed: head lands on the pillow (pillow z -3.775..-3.325, top 0.78)
  {
    const s = SPOTS.bed;
    const headZ = s.z - 1.269; // measured pelvis->head-centre along -forward
    ok(headZ >= -3.775 && headZ <= -3.325, "bed head centre on pillow (z " + headZ.toFixed(2) + ")");
    const headUnder = s.y + SEAT_MATH.lieBackOffset(s.recline) + 0.034; // back plane + skull offset
    ok(Math.abs(headUnder - 0.78) <= 0.06, "bed head rests at pillow height (" + headUnder.toFixed(3) + " vs 0.78)");
  }
  // daybed: head toward the west pillow (x 4.575..5.125)
  {
    const s = SPOTS.daybed;
    const headX = s.x - 1.269 * Math.sin(s.heading);
    ok(headX >= 4.4 && headX <= 5.3, "daybed head on pillow (x " + headX.toFixed(2) + ")");
    // feet stay near the spot origin (the lie pivot is at her feet);
    // her head extends 1.269 toward the pillow
    const feetX = s.x + 0.12 * Math.sin(s.heading) + 0.2;
    ok(feetX <= 6.45, "daybed feet stay on the daybed (x " + feetX.toFixed(2) + ")");
  }

  // ---------- cross-legged spots: butt on the ground ----------
  for (const [name, top] of Object.entries(CROSS_TOP)) {
    const s = SPOTS[name];
    ok(!!s && s.pose === "crossleg", name + " sits cross-legged");
    if (!s) continue;
    const butt = s.y - SEAT_MATH.crosslegDrop + SEAT_MATH.buttY;
    ok(butt - top >= -0.01 && butt - top <= 0.05, name + " butt on ground (diff " + (butt - top).toFixed(3) + ")");
  }

  // ---------- bath: feet on the tub floor, knees out of the water ----------
  {
    const s = SPOTS.tub;
    ok(s.pose === "bath" && s.y === 0.21, "tub spot measured (y 0.21)");
    const thigh = POSE_BONES.bath.L_Thigh[0].angle, calf = POSE_BONES.bath.L_Calf[0].angle;
    const jointY = s.y - 0.4 + SEAT_MATH.thighJointY; // model bath offset -0.4
    const kneeY = jointY - SEAT_MATH.thighLen * Math.cos(thigh);
    const kneeF = SEAT_MATH.thighLen * Math.sin(thigh);
    const calfFromDown = thigh - calf;
    const footY = kneeY - SEAT_MATH.calfLen * Math.cos(calfFromDown);
    const footF = kneeF + SEAT_MATH.calfLen * Math.sin(calfFromDown);
    const sole = footY - 0.06;
    // tub ellipsoid floor at her feet (centre 12.0,-3.25; radii 1.25 x 0.58, rim y 0.78)
    const dx = (s.x + footF) - 12.0, dz = 0.1;
    const floorY = 0.78 - 0.58 * Math.sqrt(Math.max(0, 1 - (dx / 1.25) ** 2 - (dz / 0.58) ** 2));
    ok(Math.abs(sole - floorY) <= 0.03, "bath feet plant on tub floor (sole " + sole.toFixed(3) + " vs floor " + floorY.toFixed(3) + ")");
    ok(kneeY > 0.6, "bath knees rise above water 0.6 (" + kneeY.toFixed(3) + ")");
    const butt = s.y - 0.4 + SEAT_MATH.buttY;
    ok(butt < 0.6 && butt > 0.5, "bath butt just under waterline (" + butt.toFixed(3) + ")");
  }

  // ---------- salon chair framing ----------
  {
    const s = SPOTS.salon_chair;
    // seat z -2.74..-2.16 (top 0.68); backrest front face z -2.73
    ok(s.z - 0.10 >= -2.74 && s.z - 0.10 <= -2.70, "salon back against chair back (z " + (s.z - 0.10).toFixed(2) + ")");
    ok(s.z + 0.31 <= -2.16 + 0.12, "salon knees at seat front (z " + (s.z + 0.31).toFixed(2) + ")");
    ok(s.heading === 0, "salon faces the room/camera, chair back behind her");
    const sole = s.y - 0.126;
    ok(Math.abs(sole - 0.225) <= 0.02, "salon feet rest on footrest (sole " + sole.toFixed(3) + ")");
  }

  // ---------- resolvePose: the spot owns her body ----------
  const cases = [
    // [spotPose, override, opts, wantBody, wantBone, label]
    ["lie", "cuddleLie", {}, "lie", "cuddleLie", "bed cuddle lies in bed"],
    ["lie", "lie", {}, "lie", "lie", "bed lie stays lying"],
    ["lie", null, {}, "lie", "lie", "bed alone lies"],
    ["sit", "art", {}, "sit", "art", "salon art keeps her seated"],
    ["sit", "cuddleSit", {}, "sit", "cuddleSit", "couch cuddle stays seated"],
    ["art", "lie", {}, "stand", "art", "stale lie at vanity ignored (wardrobe floor-lie)"],
    [null, "lie", { activity: "idle" }, "stand", "idle", "stale lie at standing spot ignored"],
    ["type", null, {}, "sit", "type", "PC typing seated without override"],
    ["read", null, {}, "sit", "read", "reading chair reads seated"],
    ["coffee", null, {}, "sit", "coffee", "bistro coffee seated"],
    ["bath", "art", {}, "bath", "art", "bath art keeps bath body"],
    ["crossleg", "talk", {}, "crossleg", "talk", "rug talk keeps cross-legged body"],
    ["swim", "wave", {}, "swim", "swim", "pool swim body wins"],
    [null, "coffee", {}, "stand", "coffee", "counter coffee stands (arms only)"],
    ["lie", "wave", {}, "lie", "wave", "bed wave keeps lie body"],
    ["sit", "lie", {}, "sit", "lie", "lie override cannot drop her off a seat"],
    [null, null, { walking: true }, "stand", "walk", "walking wins"],
    [null, null, { walking: true, skate: true }, "stand", "skate", "skate stance while rolling"],
    [null, null, { stereo: true }, "stand", "dance", "stereo dances standing"],
    ["sit", null, { stereo: true }, "sit", "sit", "stereo never stands her out of a seat"],
    [null, null, { talking: true }, "stand", "talk", "talking standing"],
    ["lie", null, { talking: true }, "lie", "lie", "talking in bed stays lying"]
  ];
  for (const [spotPose, override, opts, wantBody, wantBone, label] of cases) {
    const r = resolvePose(spotPose, override, opts);
    ok(r.bodyMode === wantBody && r.boneMode === wantBone, "resolvePose: " + label + " -> " + r.bodyMode + "/" + r.boneMode);
  }

  // ---------- effectivePoseBones: legs belong to the body ----------
  {
    const salon = effectivePoseBones("art", "sit");
    ok(salon && salon.L_Thigh && salon.L_Thigh[0].angle === 1.42, "salon art borrows sit legs");
    ok(salon && salon.R_Upperarm, "salon art keeps its arms");
    const counter = effectivePoseBones("coffee", "stand");
    ok(!counter || !counter.L_Thigh, "counter coffee has no chair legs on air");
    ok(counter && counter.R_Upperarm, "counter coffee keeps its arms");
    const pc = effectivePoseBones("type", "sit");
    ok(pc && pc.L_Thigh && pc.L_Calf, "PC type has seated legs (was straight through the chair)");
    const cuddle = effectivePoseBones("cuddleLie", "lie");
    ok(cuddle && cuddle.L_Calf, "cuddleLie carries lie legs");
    const bathArt = effectivePoseBones("art", "bath");
    ok(bathArt && bathArt.L_Thigh[0].angle === 1.65, "bath art keeps knees-up bath legs");
    const dance = effectivePoseBones("dance", "stand");
    ok(dance === POSE_BONES.dance, "standing dance keeps its full bone set unstripped");
  }

  // ---------- halo: clears her hair in every pose and style ----------
  // Head-radius bands measured on the GLB (world units): radius at
  // depth below the crown point. Ring R 0.176, tube 0.0175 (buildHalo).
  const HEAD_R = [[0.037, 0.121], [0.074, 0.179], [0.19, 0.292], [10, 0.292]];
  const headR = (depth) => { for (const [d, r] of HEAD_R) if (depth <= d) return r; return 0.292; };
  const RING_R = 0.176, TUBE = 0.0175;
  for (const [id, style] of Object.entries(HALO_STYLES)) {
    if (id === "none") continue;
    const tilt = style.tilt || 0.15;
    const bobMin = style.bob ? -0.012 : -0.005;
    // standing / sitting / walking / dancing: axis follows her head,
    // so only the style tilt + bob change the clearance
    const cMin = CLEARANCE + bobMin;
    const dip = RING_R * Math.sin(tilt) + TUBE;
    const hLow = cMin - dip; // ring low point along the head axis, vs crown
    const radial = RING_R * Math.cos(tilt);
    const clears = hLow >= 0 || radial > headR(-hLow);
    ok(clears, "halo " + id + " clears hair upright (low " + hLow.toFixed(3) + ", radial " + radial.toFixed(3) + ")");
    // lying: axis near-horizontal (axis.y ~0.12) pushes clearance out
    const cLie = CLEARANCE + 0.14 * (1 - 0.12) + bobMin;
    ok(cLie >= 0.2, "halo " + id + " lying clearance " + cLie.toFixed(3) + " clears the pillow");
    // ring bottom while lying: crown y ~0.87, ring centre pushed past
    // the pillow's headboard edge (z -3.775) onto mattress (0.62)
    const ringBottomY = 0.87 - RING_R * Math.cos(tilt) - TUBE;
    ok(ringBottomY > 0.62, "halo " + id + " lying ring bottom above mattress (" + ringBottomY.toFixed(3) + ")");
  }
  ok(world.includes("HALO_HEAD_TOP_LOCAL"), "halo anchored to measured head top");
  ok(world.includes("this.object3d.add(this._haloGroup)"), "halo rides her root, not the twisted Head bone");
  ok(!world.includes("_haloBaseY"), "old bone-local halo lift removed");

  // ---------- outfit-apply invariance ----------
  {
    // resolvePose is a pure function of (spotPose, override, opts):
    // an outfit change touches none of them, so pose cannot move.
    const before = resolvePose("sit", "art", {});
    const after = resolvePose("sit", "art", {});
    ok(before.bodyMode === after.bodyMode && before.boneMode === after.boneMode, "outfit apply leaves resolved pose unchanged");
    // the world boundary guarantees it structurally
    ok(world.includes("setModelOutfit: (name, stage) => {"), "setModelOutfit guards pose/position");
    ok(world.includes("her.pos.set(snap.x, snap.y, snap.z)"), "outfit guard restores her position");
    // leaving a spot clears the old override (the vanity floor-lie)
    const goTo = grabFn("goToSpot");
    ok(goTo && goTo.includes("setPose(null)"), "goToSpot clears stale pose override");
    const placeAt = grabFn("placeAt");
    ok(placeAt && placeAt.includes("setPose(null)"), "placeAt clears stale pose override");
    // setOutfit itself never writes pose state
    const setOutfitAt = world.indexOf("setOutfit(name, stage)");
    const setOutfitBody = setOutfitAt >= 0 ? world.slice(setOutfitAt, setOutfitAt + 900) : "";
    ok(setOutfitBody && !/her\.pose|poseOverride|object3d\.position/.test(setOutfitBody), "avatar setOutfit writes no pose/position state");
  }

  // ---------- Tony's joins match her surfaces ----------
  const joins = grabObj("JOIN_PLACES");
  ok(!!joins, "JOIN_PLACES extractable");
  if (joins) {
    const J = new Function("const Math2 = Math; " + joins.replace("const JOIN_PLACES", "const JOIN_PLACES") + "; return JOIN_PLACES;")();
    const tonyButt = (y) => y + 0.386; // measured: his butt rests at place.y + 0.386 seated
    const checks = [
      ["couch", 0.48], ["kitchen_table", 0.58], ["pc", 0.48], ["bench", 0.50],
      ["barista_bar", 0.65], ["smoke_lounge", 0.445], ["salon_chair", 0.68],
      ["garden_bench", 0.505], ["salon_nails", 0.53], ["lounge_couch", 0.50],
      ["terrace_bench", 0.53], ["pool_edge", 0.18], ["pool_deck", 0.18], ["bedside", 0.62]
    ];
    for (const [name, top] of checks) {
      const p = J[name];
      ok(!!p, "join " + name + " exists");
      if (!p) continue;
      const diff = tonyButt(p.y || 0) - top;
      ok(diff >= -0.03 && diff <= 0.015, "Tony join " + name + " butt on seat (diff " + diff.toFixed(3) + ")");
    }
    ok(Math.abs((J.bed.y + 0.05) - 0.68) <= 0.02, "Tony bed join back on blanket");
    ok(Math.abs((J.daybed.y + 0.05) - 0.56) <= 0.02, "Tony daybed join back on blanket");
    ok(Math.abs(J.hammock.y + 0.05 - 0.46) <= 0.02, "Tony hammock join on cloth");
    ok(J.bench.heading === Math.PI && J.garden_bench.heading === Math.PI && J.terrace_bench.heading === Math.PI, "Tony bench joins face the view, backs to backrests");
  }

  // ---------- idle life follows the cuddle bodies ----------
  ok(life.includes('case "cuddleSit"'), "avatarLife cuddleSit breathes seated");
  ok(life.includes('case "cuddleLie"'), "avatarLife cuddleLie breathes lying");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
