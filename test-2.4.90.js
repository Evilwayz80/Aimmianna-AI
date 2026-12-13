// 2.4.90 harness: second-floor camera fix. Tony: "The second
// floor is interfering the camera angle." The upstairs slab
// (y 3.4) sat between the old camera (y ~3.8 downstairs) and her,
// filling the screen. Fix: dollhouse cutaway per viewed floor
// (upstairs fades out downstairs), reframed upstairs camera,
// slab-band + ground clamps. This harness evaluates the pure
// camera math and proves every room/spot sightline clears the
// slab (or the slab is hidden) in portrait and landscape.
const fs = require("fs");
const path = require("path");
const here = __dirname;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const world = fs.readFileSync(path.join(here, "world3d.js"), "utf8");
const app = fs.readFileSync(path.join(here, "app.js"), "utf8");
const version = JSON.parse(fs.readFileSync(path.join(here, "version.json"), "utf8"));
const sw = fs.readFileSync(path.join(here, "sw.js"), "utf8");

// ---------- version ----------
ok(app.includes('const VERSION = "Aimmianna 3D v2.4.90"'), "app version 2.4.90");
ok(version.webVersion === "2.4.90" && version.webBuild === 335, "version.json 2.4.90/335");
ok(sw.includes("aimmianna-3d-v2.4.90"), "sw cache bumped");
ok(app.includes("const APP_BUILD = 297"), "APP_BUILD mismatch left alone");

// ---------- cutaway structure ----------
ok(world.includes("export function camWantMath"), "pure camera math exported");
ok(world.includes("export function clampCamY"), "camera Y clamp exported");
ok(world.includes("const upGroup = new THREE.Group()"), "upstairs cutaway group");
ok(world.includes("const upWallGroup = new THREE.Group()"), "upstairs back walls stay up");
ok(world.includes("upFadeMats"), "cutaway fade materials");
ok(world.includes("c.userData.floor2 = true"), "upstairs meshes tagged for tap filtering");
ok(world.includes("upSlab(-1.6, -0.44, 1.3, 2.5, scene)"), "stair landing stays with the stairs");
ok(world.includes("if (x > 15)"), "downstairs caps no longer poke through upstairs floor");
ok(world.includes("cam.floor2 = m.floor2; cam.upVisible = m.upVisible"), "computeWant stores viewed floor");
ok(world.includes("cam.pos.y = clampCamY(cam.pos.y"), "travelling camera clamped out of slab band");
ok(world.includes("camera.position.y = clampCamY(camera.position.y"), "gyro-shifted camera clamped too");
ok(world.includes("upGroup.visible = upFade > 0.02"), "cutaway fade drives visibility");
ok(world.includes("h.object.userData.floor2 && (upFade == null || upFade < 0.5)"), "taps pass through faded floor");
ok(world.includes("herFloorHidden"), "nobody floats on the faded floor");
ok(world.includes("getViewFloor"), "view-floor state exposed");

// ---------- camera math + sightline proof ----------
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
const roomsM = world.match(/const ROOMS = \{[\s\S]*?\n\};/);
const spotsM = world.match(/const SPOTS = \{[\s\S]*?\n\};/);
const clampFn = grabFn("clampCamY"), mathFn = grabFn("camWantMath");
ok(!!(roomsM && spotsM && clampFn && mathFn), "camera math extractable");

if (roomsM && spotsM && clampFn && mathFn) {
  const consts = "const Z_BACK = -4, Z_FRONT = 3.4, FLOOR2_Y = 3.4;\n";
  const api = new Function(consts + roomsM[0].replace("export ", "") + "\n" + spotsM[0].replace("export ", "") + "\n" + clampFn + "\n" + mathFn + "; return { camWantMath, clampCamY, ROOMS, SPOTS };")();
  const { camWantMath, clampCamY, ROOMS, SPOTS } = api;
  const F2 = 3.4;
  // slab as built in 2.4.90 (pieces incl. the stairwell slot)
  const SLAB = [
    { x0: -14, x1: -1.6, z0: -4, z1: 3.4 },
    { x0: -1.6, x1: -0.44, z0: -4, z1: 1.3 },
    { x0: -1.6, x1: -0.44, z0: 1.3, z1: 2.5 },
    { x0: -1.6, x1: -0.44, z0: 2.5, z1: 3.4 },
    { x0: -0.44, x1: 15, z0: -4, z1: 1.3 },
    { x0: -0.44, x1: 15, z0: 2.5, z1: 3.4 }
  ].map((b) => ({ ...b, y0: F2 - 0.12, y1: F2 }));
  // segment vs box interior (shrunk so standing ON the floor is fine)
  function segHitsSlab(a, b) {
    const e = 0.02;
    for (const bx of SLAB) {
      const lo = [bx.x0 + e, bx.y0 + e, bx.z0 + e], hi = [bx.x1 - e, bx.y1 - e, bx.z1 - e];
      const p = [a.x, a.y, a.z], d = [b.x - a.x, b.y - a.y, b.z - a.z];
      let t0 = 0, t1 = 1, hit = true;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(d[i]) < 1e-9) { if (p[i] < lo[i] || p[i] > hi[i]) { hit = false; break; } }
        else {
          let ta = (lo[i] - p[i]) / d[i], tb = (hi[i] - p[i]) / d[i];
          if (ta > tb) { const t = ta; ta = tb; tb = t; }
          t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
          if (t0 > t1) { hit = false; break; }
        }
      }
      if (hit) return true;
    }
    return false;
  }
  const PORTRAIT = { aspect: 0.46, fov: 58 }, LAND = { aspect: 1.8, fov: 50 };
  const base = { yaw: 0, pitch: 0, zoom: 1, page: 0.5, viewerOn: false, life: false };
  const liftFor = (pose, y) => y + (pose === "lie" ? 0.6 : pose === "bath" ? 0.5 : pose === "sit" ? 0.7 : 1.0);
  const headTopFor = (pose, y) => y + (pose === "lie" ? 0.7 : pose === "bath" ? 1.05 : pose === "sit" ? 1.15 : 1.55);
  const spotFloorY = (s) => (ROOMS[s.room] && ROOMS[s.room].y) || 0;
  const OUTDOOR = new Set(["yard", "park", "beach", "garden", "builder"]);

  // clamp unit checks
  ok(clampCamY(-2, 0, 0, false, false) === 0.35, "clamp: never under the ground floor");
  ok(clampCamY(2, 0, 0, true, true) === F2 + 0.35, "clamp: never under her upstairs floor");
  ok(clampCamY(3.4, 0, 0, true, true) === F2 + 0.35, "clamp: pushed out of the slab band");
  ok(clampCamY(3.4, 0, 9, true, false) === 3.4, "clamp: slab band only over the house footprint");
  ok(clampCamY(5, 0, 0, true, true) === 5, "clamp: clear heights untouched");

  // downstairs framing unchanged vs the 2.4.89 formula (slab hidden now)
  {
    const m = camWantMath({ ...base, ...PORTRAIT, mode: "follow", room: null, head: { x: -0.6, y: 0, z: 0.9 }, lift: 1.0 });
    const dist = 5.0, el = 0.5;
    const wantY = 1.0 + Math.sin(el) * dist + 0.4, wantZ = 0.9 + Math.cos(el) * dist;
    ok(Math.abs(m.pos.y - wantY) < 1e-9 && Math.abs(m.pos.z - wantZ) < 1e-9, "downstairs follow framing matches 2.4.89");
    ok(m.upVisible === false && m.floor2 === false, "downstairs follow hides the upstairs");
  }

  // every spot, follow mode, both orientations
  let spotFails = [];
  for (const [name, s] of Object.entries(SPOTS)) {
    const fy = spotFloorY(s), feetY = fy + (s.y != null ? s.y : (s.pose === "lie" ? 0.68 : 0));
    const head = { x: s.x, y: feetY, z: s.z };
    for (const V of [PORTRAIT, LAND]) {
      const m = camWantMath({ ...base, ...V, mode: "follow", room: null, head, lift: liftFor(s.pose, feetY) });
      const tag = name + (V === PORTRAIT ? "/portrait" : "/landscape");
      if (fy > 0) {
        if (!m.upVisible || !m.floor2) spotFails.push(tag + ": upstairs spot must view floor 2");
        if (segHitsSlab(m.pos, { x: s.x, y: headTopFor(s.pose, feetY), z: s.z })) spotFails.push(tag + ": sightline to her head crosses slab");
        if (segHitsSlab(m.pos, head)) spotFails.push(tag + ": sightline to her feet crosses slab");
        if (m.pos.y < F2 + 0.35) spotFails.push(tag + ": camera under upstairs floor");
      } else if (OUTDOOR.has(s.room)) {
        if (!m.upVisible) spotFails.push(tag + ": outdoor view keeps house standing");
        if (segHitsSlab(m.pos, { x: s.x, y: headTopFor(s.pose, feetY), z: s.z })) spotFails.push(tag + ": outdoor sightline crosses slab");
      } else {
        if (m.upVisible) spotFails.push(tag + ": downstairs spot must fade the upstairs out");
        if (m.pos.y < 0.35) spotFails.push(tag + ": camera under ground floor");
      }
      // she stays framed: look target is her, camera in front-ish
      if (Math.abs(m.look.x - s.x) > 1e-9 || Math.abs(m.look.z - (s.z - 0.4)) > 1e-9) spotFails.push(tag + ": look target off her");
    }
  }
  ok(spotFails.length === 0, "all " + Object.keys(SPOTS).length + " spots framed clear (fails: " + spotFails.slice(0, 4).join("; ") + ")");

  // every room view
  let roomFails = [];
  for (const id of Object.keys(ROOMS)) {
    for (const V of [PORTRAIT, LAND]) {
      const m = camWantMath({ ...base, ...V, mode: "room", room: id, head: null, lift: 1 });
      const tag = id + (V === PORTRAIT ? "/portrait" : "/landscape");
      if (ROOMS[id].floor) {
        if (!m.upVisible || !m.floor2) roomFails.push(tag + ": upstairs room must view floor 2");
        if (segHitsSlab(m.pos, m.look)) roomFails.push(tag + ": room sightline crosses slab");
        if (m.pos.y < F2 + 0.35) roomFails.push(tag + ": camera under upstairs floor");
      } else if (OUTDOOR.has(id)) {
        if (!m.upVisible) roomFails.push(tag + ": outdoor room keeps house standing");
        if (segHitsSlab(m.pos, m.look)) roomFails.push(tag + ": outdoor room sightline crosses slab");
      } else {
        if (m.upVisible) roomFails.push(tag + ": downstairs room must fade the upstairs out");
      }
      if (m.pos.z <= m.look.z) roomFails.push(tag + ": camera not in front of the room");
    }
  }
  ok(roomFails.length === 0, "all " + Object.keys(ROOMS).length + " room views clear (fails: " + roomFails.slice(0, 4).join("; ") + ")");

  // stairs transit: floor flips once, camera never in the slab
  {
    let flips = 0, prev = null, transitFails = [];
    for (let y = 0; y <= F2 + 1e-9; y += 0.17) {
      const m = camWantMath({ ...base, ...PORTRAIT, mode: "follow", room: null, head: { x: 1.4, y, z: 1.9 }, lift: y + 1.0 });
      if (prev !== null && m.floor2 !== prev) flips++;
      prev = m.floor2;
      if (m.upVisible && segHitsSlab(m.pos, { x: 1.4, y: y + 1.55, z: 1.9 })) transitFails.push("y=" + y.toFixed(2) + " head sightline crosses slab");
      if (m.upVisible && segHitsSlab(m.pos, { x: 1.4, y, z: 1.9 })) transitFails.push("y=" + y.toFixed(2) + " feet sightline crosses slab");
      if (m.pos.y < (m.floor2 ? F2 + 0.35 : 0.35)) transitFails.push("y=" + y.toFixed(2) + " camera under floor");
    }
    ok(flips === 1, "stairs: viewed floor flips exactly once");
    ok(transitFails.length === 0, "stairs: no slab-filled frame in transit (fails: " + transitFails.slice(0, 3).join("; ") + ")");
  }

  // viewer orbit: full circle, wide tilt, zoom extremes — never in the slab
  {
    let viewerFails = [];
    for (const spotName of ["living_center", "lounge_couch", "tub", "daybed"]) {
      const s = SPOTS[spotName], fy = spotFloorY(s), feetY = fy + (s.y != null ? s.y : 0);
      for (let yaw = -Math.PI; yaw <= Math.PI; yaw += Math.PI / 4) {
        for (const pitch of [-0.85, -0.4, 0, 0.5, 1.05]) {
          for (const zoom of [0.35, 1, 2.2]) {
            const m = camWantMath({ ...base, ...PORTRAIT, mode: "follow", room: null, viewerOn: true, yaw, pitch, zoom, head: { x: s.x, y: feetY, z: s.z }, lift: liftFor(s.pose, feetY) });
            const tag = spotName + " yaw" + yaw.toFixed(2) + " p" + pitch + " z" + zoom;
            if (m.pos.y < (m.floor2 ? F2 + 0.35 : 0.35)) viewerFails.push(tag + ": under floor");
            if (m.upVisible && m.pos.x >= -14 && m.pos.x < 15 && m.pos.z >= -4 && m.pos.z <= 3.4 && m.pos.y > F2 - 0.35 && m.pos.y < F2 + 0.35) viewerFails.push(tag + ": inside slab band");
            if (m.upVisible && segHitsSlab(m.pos, { x: s.x, y: headTopFor(s.pose, feetY), z: s.z })) viewerFails.push(tag + ": sightline crosses slab");
          }
        }
      }
    }
    ok(viewerFails.length === 0, "viewer orbit never lands in the slab (fails: " + viewerFails.slice(0, 3).join("; ") + ")");
  }

  // upstairs lounge couch: the screenshot case — framed closer/lower than 2.4.89
  {
    const s = SPOTS.lounge_couch, feetY = F2 + s.y;
    const m = camWantMath({ ...base, ...PORTRAIT, mode: "follow", room: null, head: { x: s.x, y: feetY, z: s.z }, lift: liftFor("sit", feetY) });
    const oldY = (feetY + 0.7) + Math.sin(0.5) * 5.0 + 0.4; // 2.4.89 steep angle
    ok(m.pos.y < oldY - 0.8, "lounge couch camera lower than the old slab-splitting angle (" + m.pos.y.toFixed(2) + " vs " + oldY.toFixed(2) + ")");
    ok(!segHitsSlab(m.pos, { x: s.x, y: headTopFor("sit", feetY), z: s.z }), "lounge couch sightline clear");
  }
}

// ---------- hard rules untouched ----------
ok(app.includes('const BASE_OUTFIT = "lingerie_black_lace"'), "base lingerie look unchanged");
ok(!app.includes("MASTER_RELEASE = {"), "master release untouched");
ok(world.includes("isGuest() ? 0 : undressStage()") || app.includes("isGuest() ? 0 : undressStage()"), "guests still stage 0");
ok(world.includes("const FLOOR2_Y = 3.4"), "upstairs floor height unchanged");
ok(world.includes("planPathFrom"), "floor-aware paths untouched");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
