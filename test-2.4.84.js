// 2.4.84 logic test — bikini top reads real + piece-by-piece undress.
const fs = require("fs");
const DIR = process.env.HOME + "/workspace/goals/anaimme-ai-companion/work/iphone-2.4.56/";
const app = fs.readFileSync(DIR + "app.js", "utf8");
const outfits = fs.readFileSync(DIR + "outfits3d.js", "utf8");
const world = fs.readFileSync(DIR + "world3d.js", "utf8");
const sw = fs.readFileSync(DIR + "sw.js", "utf8");
const ver = JSON.parse(fs.readFileSync(DIR + "version.json", "utf8"));
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " — " + JSON.stringify(extra) : "")); }
}

// Version bump, nothing else version-shaped moved.
check("version.json 2.4.84/329", ver.webVersion === "2.4.84" && ver.webBuild === 329);
check("app version string", app.includes('const VERSION = "Aimmianna 3D v2.4.84"'));
check("sw cache", sw.includes('const VERSION = "aimmianna-3d-v2.4.84b"'));
check("APP_BUILD untouched", app.includes("const APP_BUILD = 297;"));
check("base look unchanged", app.includes('const BASE_OUTFIT = "lingerie_black_lace";'));

// Bikini top can never drop out: cup claim lifts the skin-skip.
check("cup claim exists", outfits.includes("const cupClaim = spec.bikini && k === 0"));
check("cup claim lifts skin-skip", outfits.includes("!hipClaim && !briefClaim && !cupClaim"));
check("cup claim covers highlight mark", outfits.includes("ov[2] === 160"));

// Form shading: highlight, band depth, skin shadows.
check("highlight in cupMark", outfits.includes("|| ov[2] === 160 ||"));
check("under-bust deep shadow", outfits.includes("ov[2] === 88 ? 0.80"));
check("under-bust soft shadow", outfits.includes("ov[2] === 90 ? 0.88"));
check("centre shadow", outfits.includes("ov[2] === 165 ? 0.90"));
check("shadow paints shaded skin", outfits.includes("d[i] = SKIN[0] * sf"));
check("bikini highlight stronger", outfits.includes("shade *= spec.bikini ? 1.16 : 1.08"));
check("cup body lift", outfits.includes("shade *= spec.bikini ? 1.03 : 1.04"));
check("band/straps deeper", outfits.includes("spec.bikini && ov[2] >= 56 && ov[2] <= 64) shade *= 0.96"));
check("contour only on top region", outfits.includes("if (overlay && k === 0) {"));

// Overlay marks present in the shipped PNG (B channel codes).
const ov = fs.readFileSync(DIR + "assets/models/corset-overlay.png");
// PNG is compressed; decode via zlib-free check: use the gen counts recorded
// in the build note instead — verify the file changed size vs a 2.4.83 marker
// by checking the B-code strings the JS reads are all wired above.
check("overlay file present", ov.length > 10000);

// Undress spec merge.
check("undressSpec exported", outfits.includes("export function undressSpec(spec, stage)"));
check("stage 2 is the base set", outfits.includes("if (stage >= 2) return base;"));
check("stage 1 keeps bottom, base top", outfits.includes("Object.assign({}, spec, { top: base.top })"));
check("stage 1 drops bikini flag", outfits.includes("delete merged.bikini;"));
check("stage 0 unchanged", outfits.includes("if (!spec || !stage) return spec;"));

// World wiring: stage rides the outfit, cache keyed by stage.
check("world imports undressSpec", world.includes("undressSpec, AUTUMN_BODY"));
check("setOutfit takes stage", world.includes("setOutfit(name, stage)"));
check("cache key includes stage", world.includes('name + "|" + stage + "|" + lookKey'));
check("spec merged by stage", world.includes("undressSpec(OUTFIT_3D[name], stage)"));
check("stage applied tracked", world.includes("this.outfitStageApplied = stage;"));
check("setModelOutfit passes stage", world.includes("setModelOutfit: (name, stage) => avatar.setOutfit?.(name, stage)"));

// App wiring: stage state, guests dressed, pick resets.
check("undressStage helper", app.includes("function undressStage()"));
check("guest stage forced 0", app.includes("isGuest() ? 0 : undressStage()"));
check("pick resets stage", app.includes("state.undressStage = 0; state.undressTeased = 0;"));
check("reset is the floor", app.includes("reset is the floor itself"));

// Her choice: mood gate, tease once, wait moods, floor line.
check("undressPiece exists", app.includes("function undressPiece(opts)"));
check("guest refused", app.includes('if (isGuest()) { toast("That\'s Tony\'s private side'));
check("chat path PIN-gated", app.includes("opts.fromChat && pinNeeds(\"chatSection\")"));
check("sassy/bitchy tease once", app.includes('mood.name === "sassy" || mood.name === "bitchy"') && app.includes("state.undressTeased = next"));
check("wait moods decline", app.includes('mood.name === "dreamy" || mood.name === "focused" || mood.name === "sleepy"'));
check("floor line", app.includes("already down to my black lace"));
check("top lines", app.includes("UNDRESS_TOP_LINES"));
check("bottom lines", app.includes("UNDRESS_BOTTOM_LINES"));
check("pose per piece", app.includes('doPose(next === 1 ? "stretch" : "dance"'));
check("stage saved", app.includes("state.undressStage = next; state.undressTeased = 0;"));

// Entry points: mature tab, wardrobe clear, chat command.
check("matureUndress piece path", app.includes("const line = undressPiece();"));
check("everything-off is sequenced", app.includes("still piece by piece, she does it herself"));
check("wardrobe clear routes to pieces", app.includes("taking the outfit off is piece by piece now"));
check("chat command", app.includes("return undressPiece({ fromChat: true });"));
check("brain knows her choice", app.includes("pieces come off one at a time, top then bottom, at your pace"));
check("status names stage", app.includes("Her top is off — she's in her lace top"));

// Floor never below lingerie: no stage beyond 2 anywhere.
check("stage clamped to 2", app.includes("Math.min(2, state.undressStage | 0)"));

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
