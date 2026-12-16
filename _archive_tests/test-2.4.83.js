// 2.4.83 logic test — bikini + leg-markings fix.
const fs = require("fs");
const DIR = process.env.HOME + "/workspace/goals/anaimme-ai-companion/work/iphone-2.4.56/";
const app = fs.readFileSync(DIR + "app.js", "utf8");
const outfits = fs.readFileSync(DIR + "outfits3d.js", "utf8");
const sw = fs.readFileSync(DIR + "sw.js", "utf8");
const ver = JSON.parse(fs.readFileSync(DIR + "version.json", "utf8"));
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " — " + JSON.stringify(extra) : "")); }
}

// Version bump, nothing else version-shaped moved.
check("version.json 2.4.83/328", ver.webVersion === "2.4.83" && ver.webBuild === 328);
check("app version string", app.includes('const VERSION = "Aimmianna 3D v2.4.83"'));
check("sw cache", sw.includes('const VERSION = "aimmianna-3d-v2.4.83b"'));
check("APP_BUILD untouched", app.includes("const APP_BUILD = 297;"));
check("base look unchanged", app.includes('const BASE_OUTFIT = "lingerie_black_lace";'));

// Leg markings: fabric detail never touches a skin texel.
check("onSkin tracked in pattern", outfits.includes("let onSkin = false;"));
check("thighhigh bare leg is skin", outfits.includes("else { c = SKIN; onSkin = true; }"));
check("fabric detail exempts skin texels", outfits.includes('if (kind !== "skin" && !onSkin) {'));
check("stitch rows still exist for cloth", outfits.includes("dashed stitch row") && outfits.includes("dashed stitch column"));

// Bikini brief kind.
check("bikiniBrief kind exists", outfits.includes('case "bikiniBrief":'));
check("brief reads B=100 coverage", outfits.includes("ov[2] >= 96 && ov[2] <= 104"));
check("brief outside is clean skin", outfits.includes("else { c = SKIN; onSkin = true; }"));

// Bikini shaping in the repaint.
check("brief claim for waist band", outfits.includes("const briefClaim =") && outfits.includes("k !== 0"));
check("no spill on bikini sets", outfits.includes("if (k === 1 && parts[0] && !spec.bikini) {"));
check("top shaping needs overlay", outfits.includes("if (spec.bikini && overlay && k === 0) {"));
check("bottom shaping to brief", outfits.includes('p = { base: p.base, kind: "bikiniBrief", alt: p.alt };'));
check("bandeau mark read", outfits.includes('spec.bikini === "bandeau" && ov[2] >= 76 && ov[2] <= 84'));
check("rose disc counts as cup", outfits.includes("ov[0] === 0"));

// Every bikini spec flagged; bandeaus flagged bandeau; nothing else.
const flagged = [...outfits.matchAll(/^([a-z0-9_]+):\s*\{\s*bikini:\s*(true|"bandeau"),/gm)].map(m => [m[1], m[2]]);
check("29 bikini specs flagged", flagged.length === 29, flagged.length);
check("all flagged names are bikinis", flagged.every(([n]) => n.includes("bikini")));
check("2 bandeau specs", flagged.filter(([, f]) => f === '"bandeau"').length === 2);
check("red set from screenshot flagged", flagged.some(([n]) => n === "red_lace_ruffle_bikini"));
check("one-pieces not flagged", !flagged.some(([n]) => ["goth_beach", "blush_net_onepiece", "neon_green_coverup"].includes(n)));
check("lingerie not flagged", !flagged.some(([n]) => n.startsWith("lingerie_")));

// Affected-set counts (bare legs painted SKIN below the garment).
const swimsuit = (outfits.match(/bottom:\s*\[[^\]]*"swimsuit"/g) || []).length;
const shorts = (outfits.match(/bottom:\s*\[[^\]]*"shorts"/g) || []).length;
const thigh = (outfits.match(/bottom:\s*\[[^\]]*"thighhigh"/g) || []).length;
check("41 swimsuit-bottom sets", swimsuit === 41, swimsuit);
check("40 shorts-bottom sets", shorts === 40, shorts);
check("11 thighhigh-bottom sets", thigh === 11, thigh);

// Overlay carries the bikini marks and kept every old mark (byte-level
// channel checks are in the build; here: file exists and is 1024x1024).
const ov = fs.readFileSync(DIR + "assets/models/corset-overlay.png");
check("overlay is PNG 1024", ov.readUInt32BE(16) === 1024 && ov.readUInt32BE(20) === 1024);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
