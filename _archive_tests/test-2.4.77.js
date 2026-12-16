// 2.4.77 logic test — Tony's twenty saved outfit pictures wired in
// (all flat-lay/collage/mannequin, nobody modeling; 7 reserved specs
// filled, 18 new outfits) + problem-wardrobe cleanup (23 unpickable
// reserved specs removed, scene_kid_hoodie removed, guard lands her
// on her base set).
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

check("version.json is 2.4.77 / 320", ver.webVersion === "2.4.77" && ver.webBuild === 320, ver.webVersion);
check("app.js version string is 2.4.77", app.includes('const VERSION = "Aimmianna 3D v2.4.77"'));
check("sw.js cache version is 2.4.77", sw.includes('const VERSION = "aimmianna-3d-v2.4.77"'));
check("APP_BUILD mismatch deliberately untouched", app.includes("const APP_BUILD = 297;"));
check("2.4.76 outfits intact", app.includes("halloween_halter_shorts") && app.includes("pink_mint_lace"));
check("2.4.75 joining intact", app.includes("joinMe") && app.includes("Lay with her"));
check("2.4.74 rule clarity intact", app.includes("readProjectFile"));
check("2.4.73 free voice always intact", app.includes('voiceMode: "free"'));
check("base look still lingerie_black_lace", app.includes('const BASE_OUTFIT = "lingerie_black_lace";'));
check("base spec untouched (black corset + thighhigh + choker)",
  outfits.includes('lingerie_black_lace: { top: ["#0d0c0f", "corset", "#0d0c0f"], bottom: ["#0d0c0f", "swimsuit", "#1a1512"], shoes: ["#121014"], boots: { style: "thighhigh", color: "#0d0c0f", accent: "#8c1020" }, choker: true }'));

const wired = [
  ["mini_plaid_goth", "outfit28_mini_plaid_goth.webp"],
  ["mini_chain_goth", "outfit31_mini_chain_goth.webp"],
  ["shorts_denim_cutoff", "outfit40_shorts_denim_cutoff.webp"],
  ["top_crop_goth", "outfit43_top_crop_goth.webp"],
  ["top_offshoulder", "outfit44_top_offshoulder.webp"],
  ["top_mesh_goth", "outfit45_top_mesh_goth.webp"],
  ["dress_goth_mini", "outfit46_dress_goth_mini.webp"],
  ["striped_hoodie_shorts", "outfit98_striped_hoodie_shorts.webp"],
  ["ripped_tights_band_tee", "outfit99_ripped_tights_band_tee.webp"],
  ["skull_cami_red", "outfit100_skull_cami_red.webp"],
  ["wings_lace_cami", "outfit101_wings_lace_cami.webp"],
  ["cross_wings_cami", "outfit102_cross_wings_cami.webp"],
  ["red_skull_tank", "outfit103_red_skull_tank.webp"],
  ["pentagram_stripe_cami", "outfit104_pentagram_stripe_cami.webp"],
  ["paisley_cami_mini", "outfit105_paisley_cami_mini.webp"],
  ["distressed_sweater_cargo", "outfit106_distressed_sweater_cargo.webp"],
  ["white_tank_laceup_shorts", "outfit107_white_tank_laceup_shorts.webp"],
  ["graphic_tee_laceup_shorts", "outfit108_graphic_tee_laceup_shorts.webp"],
  ["burgundy_corset_shredded", "outfit109_burgundy_corset_shredded.webp"],
  ["band_tee_ripped_jeans", "outfit110_band_tee_ripped_jeans.webp"],
  ["spiderweb_skull_mini", "outfit111_spiderweb_skull_mini.webp"],
  ["plaid_skirt_ripped_jeans", "outfit112_plaid_skirt_ripped_jeans.webp"],
  ["distressed_knit_mini", "outfit113_distressed_knit_mini.webp"],
  ["smiley_shorts_set", "outfit114_smiley_shorts_set.webp"],
  ["gray_knit_crop_shorts", "outfit115_gray_knit_crop_shorts.webp"]
];
for (const [id, file] of wired) {
  check("catalogue has " + id, app.includes('{ id: "' + id + '"') && app.includes('file: "outfits/' + file + '"'));
  check("spec exists for " + id, new RegExp("\\b" + id + "\\s*:").test(outfits));
  check("picture file exists " + file, fs.existsSync(DIR + "assets/outfits/" + file) && fs.statSync(DIR + "assets/outfits/" + file).size > 5000);
  check("style entry for " + id, app.includes(id + ': "'));
}

// Whole-wardrobe integrity after cleanup
const outfitBlock = app.slice(app.indexOf("const OUTFITS = ["), app.indexOf("const OUTFIT_STYLE"));
const entries = [...outfitBlock.matchAll(/\{ id: "([a-z0-9_-]+)", label: "[^"]+", desc: "[^"]+", file: "outfits\/([^"]+)"/g)]
  .map((m) => [m[1], m[2]]);
const ids = entries.map((e) => e[0]);
check("catalogue count is 90", ids.length === 90, ids.length);
check("no duplicate catalogue ids", new Set(ids).size === ids.length);
check("no duplicate picture files", new Set(entries.map((e) => e[1])).size === entries.length);
for (const [id, file] of entries) {
  check("spec for catalogue " + id, new RegExp("\\b" + id + "\\s*:").test(outfits));
  check("picture for catalogue " + id, fs.existsSync(DIR + "assets/outfits/" + file));
}
// Every OUTFIT_3D spec (except the two baked-look entries) is pickable
const specBlock = outfits.slice(outfits.indexOf("export const OUTFIT_3D = {"), outfits.indexOf("AUTUMN_BODY"));
const specIds = [...specBlock.matchAll(/^  ([a-z0-9_-]+):/gm)].map((m) => m[1]);
const unpickable = specIds.filter((id) => id !== "original" && !ids.includes(id));
check("no unpickable specs left", unpickable.length === 0, unpickable);

// Cleanup: 23 dead reserved specs gone from outfits3d.js
const removed = ["bedroom_satin_slip","bedroom_crimson_cami","bedroom_violet_robe",
  "mini_leather_stud","mini_lace_trim","swim_crimson_lace","swim_violet_chain",
  "swim_black_mesh","bikini_crimson_chain","lingerie_violet","shorts_leather",
  "shorts_plaid","dress_violet_mini","bedroom_black_silk","bedroom_crimson_silk",
  "bedroom_black_robe","bedroom_violet_silk","lingerie_plum_lace",
  "lingerie_crimson_silk","swim_plum_lace","swim_crimson_mesh",
  "bikini_violet_lace","bikini_black_chain"];
for (const id of removed)
  check("removed spec gone: " + id, !new RegExp("\\b" + id + "\\s*:").test(outfits));
// scene_kid_hoodie gone everywhere in her wardrobe code
check("scene_kid_hoodie removed from app.js", !app.includes('{ id: "scene_kid_hoodie"') && !app.includes("scene_kid_hoodie:"));
check("scene_kid_hoodie removed from outfits3d.js", !outfits.includes("scene_kid_hoodie"));
check("Scene Saturday look swapped to pink Lil Peep hoodie",
  app.includes('{ outfit: "lil_peep_hoodie_pink", hair: "pastel_pink"'));
// Summer/Autumn wardrobes untouched (their inline ids stay in world3d.js)
check("Summer wardrobe intact", world.includes("SUMMER_WARDROBE") && world.includes('"bedroom_satin_slip"'));
check("Autumn wardrobe intact", world.includes("AUTUMN_WARDROBE") && world.includes('"bedroom_satin_slip"'));
// Cleanup guard lands her on her base set
check("cleanup guard present", app.includes("outfitStillExists") && app.includes("state.wardrobe.outfit = BASE_OUTFIT"));
check("cleanup guard covers saved looks", app.includes("state.closet.looks") && app.includes("l.w.outfit = BASE_OUTFIT"));
check("cleanup guard covers manual pick", app.includes("state.manualOutfit = BASE_OUTFIT"));
// Pattern kinds the new specs use all exist in the painter / skirt cloth
for (const kind of ["graphicSkull", "graphicWings", "stripes", "lace", "corset", "fishnet",
                    "knit", "tattered", "roses", "velvet", "cargo", "ripped", "shorts", "plaid"])
  check("pattern kind " + kind, outfits.includes('case "' + kind + '":') || outfits.includes('kind === "' + kind + '"'));

console.log("2.4.77: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
