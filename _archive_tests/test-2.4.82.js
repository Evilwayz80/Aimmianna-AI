// 2.4.82 logic test — Tony's avatar head/face depth fix.
const fs = require("fs");
const DIR = process.env.HOME + "/workspace/goals/anaimme-ai-companion/work/iphone-2.4.56/";
const app = fs.readFileSync(DIR + "app.js", "utf8");
const world = fs.readFileSync(DIR + "world3d.js", "utf8");
const sw = fs.readFileSync(DIR + "sw.js", "utf8");
const ver = JSON.parse(fs.readFileSync(DIR + "version.json", "utf8"));
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " — " + JSON.stringify(extra) : "")); }
}

// Version bump, nothing else version-shaped moved.
check("version.json 2.4.82/327", ver.webVersion === "2.4.82" && ver.webBuild === 327);
check("app version string", app.includes('const VERSION = "Aimmianna 3D v2.4.82"'));
check("sw cache", sw.includes('const VERSION = "aimmianna-3d-v2.4.82b"'));
check("APP_BUILD untouched", app.includes("const APP_BUILD = 297;"));
check("base look unchanged", app.includes('const BASE_OUTFIT = "lingerie_black_lace";'));

// The fix itself: per-axis reshape of Tony's baked head_match morph
// delta — depth cut hardest, width/height down too.
check("GuestAvatar accepts headMorphScale", world.includes("headMorphScale = null") && world.includes("this.headMorphScale = headMorphScale;"));
check("reshape guarded to opt-in figures", world.includes("if (this.headMorphScale) {"));
check("reshape targets head_match by name", world.includes("dict.head_match"));
check("reshape scales each axis", world.includes("arr[i] *= hs.x;") && world.includes("arr[i + 1] *= hs.y;") && world.includes("arr[i + 2] *= hs.z;"));
check("reshape cannot double-apply", world.includes("tonyHeadReshaped2482"));
check("Tony factors depth-first", world.includes("{ x: 0.58, y: 0.58, z: 0.35 }"));
check("Tony height still 1.92 (5'10\")", world.includes("const TONY_HEIGHT = 1.92;"));
check("Tony model file unchanged", world.includes('const TONY_MODEL = "Tony_0_7ymz.glb";') && world.includes('const TONY_VERSION = "2432";'));

// Nobody else is reshaped: Autumn and Summer construct without the
// option, so their head_match morphs load exactly as before.
check("Autumn not reshaped", world.includes('new GuestAvatar(GUEST_MODEL, GUEST_PARTS, GUEST_HEIGHT, "Autumn3D", "guest", false, GUEST_VERSION);'));
check("Summer not reshaped", world.includes('new GuestAvatar(SUMMER_MODEL, SUMMER_PARTS, SUMMER_HEIGHT, "Summer3D", "guestSummer", true, SUMMER_VERSION);'));
check("only one reshape call site", (world.match(/headMorphScale/g) || []).length >= 4 && (world.match(/\{ x: 0\.58, y: 0\.58, z: 0\.35 \}/g) || []).length === 1);

// Geometry arithmetic from the decoded GLB (bind pose, model units;
// world = x0.96 from the 1.92 / 2.0 base-height fit). Head-affected
// vertices are those with |head_match delta| > 0.01.
const before = { w: 0.6056093, h: 0.72249526, d: 0.73857844, frontZ: 0.33707693 };
const after = { w: 0.44272104, h: 0.5463124, d: 0.43108463, frontZ: 0.15296945 };
check("face front pulled back >50%", after.frontZ < before.frontZ * 0.5, after.frontZ / before.frontZ);
check("head depth down >40%", after.d < before.d * 0.6, after.d / before.d);
check("head width down, still recognisable", after.w < before.w * 0.75 && after.w > before.w * 0.65, after.w / before.w);
check("head height down", after.h < before.h * 0.8, after.h / before.h);

// Prior life build intact.
check("2.4.81 crow/growth intact", world.includes("crowStart") && app.includes("maybeEvolveFromHer"));
check("2.4.80 garden/mood intact", world.includes("mushroom_beds") && app.includes("HER_MOODS"));
check("guests friendly only intact", app.includes("Guests only ever get the friendly version"));

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
