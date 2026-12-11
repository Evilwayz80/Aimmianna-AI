// 2.4.78 logic test — Tony's twenty swim/outfit pictures wired in
// (all flat-lay/product, nobody modeling; 19 pictures -> 24 pickable
// outfits, multi-bikini split into 4, three-black-sets split into 3;
// corkboard gold-stud bikini dropped entirely — pinned photo of a
// person overlapping the top, could not be cropped out). Tony kept
// sending: 60 more pictures, 31 duplicates of already-wired pictures
// (in once), 29 unique -> 68 more outfits (outfit140-207).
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

check("version.json is 2.4.78 / 321", ver.webVersion === "2.4.78" && ver.webBuild === 321, ver.webVersion);
check("app.js version string is 2.4.78", app.includes('const VERSION = "Aimmianna 3D v2.4.78"'));
check("sw.js cache version is 2.4.78", sw.includes('const VERSION = "aimmianna-3d-v2.4.78"'));
check("APP_BUILD mismatch deliberately untouched", app.includes("const APP_BUILD = 297;"));
check("2.4.77 outfits intact", app.includes("gray_knit_crop_shorts") && app.includes("mini_plaid_goth"));
check("2.4.76 outfits intact", app.includes("halloween_halter_shorts") && app.includes("pink_mint_lace"));
check("2.4.75 joining intact", app.includes("joinMe") && app.includes("Lay with her"));
check("2.4.74 rule clarity intact", app.includes("readProjectFile"));
check("2.4.73 free voice always intact", app.includes('voiceMode: "free"'));
check("base look still lingerie_black_lace", app.includes('const BASE_OUTFIT = "lingerie_black_lace";'));
check("base spec untouched (black corset + thighhigh + choker)",
  outfits.includes('lingerie_black_lace: { top: ["#0d0c0f", "corset", "#0d0c0f"], bottom: ["#0d0c0f", "swimsuit", "#1a1512"], shoes: ["#121014"], boots: { style: "thighhigh", color: "#0d0c0f", accent: "#8c1020" }, choker: true }'));
check("cleanup guard still present", app.includes("outfitStillExists") && app.includes("state.wardrobe.outfit = BASE_OUTFIT"));
check("Summer wardrobe intact", world.includes("SUMMER_WARDROBE"));
check("Autumn wardrobe intact", world.includes("AUTUMN_WARDROBE"));
// Dropped corkboard picture: no outfit built from it
check("no gold-stud corkboard outfit", !app.includes("gold_stud") && !outfits.includes("gold_stud"));

const wired = [
  ["blush_net_onepiece", "outfit116_blush_net_onepiece.webp"],
  ["orange_purple_bikini", "outfit117_orange_purple_bikini.webp"],
  ["red_leopard_ring_bikini", "outfit118_red_leopard_ring_bikini.webp"],
  ["black_lace_floral_bikini", "outfit119_black_lace_floral_bikini.webp"],
  ["black_moon_constellation_bikini", "outfit120_black_moon_constellation_bikini.webp"],
  ["black_wrap_halter_shorts", "outfit121_black_wrap_halter_shorts.webp"],
  ["teal_crochet_bikini_shorts", "outfit122_teal_crochet_bikini_shorts.webp"],
  ["black_pink_layered_bikini", "outfit123_black_pink_layered_bikini.webp"],
  ["neon_green_coverup", "outfit124_neon_green_coverup.webp"],
  ["red_lace_ruffle_bikini", "outfit125_red_lace_ruffle_bikini.webp"],
  ["pink_bandeau_bikini", "outfit126_pink_bandeau_bikini.webp"],
  ["red_scoop_bikini", "outfit127_red_scoop_bikini.webp"],
  ["lime_green_bikini", "outfit128_lime_green_bikini.webp"],
  ["gold_triangle_bikini", "outfit129_gold_triangle_bikini.webp"],
  ["black_shell_charm_bikini", "outfit130_black_shell_charm_bikini.webp"],
  ["black_white_trim_bikini", "outfit131_black_white_trim_bikini.webp"],
  ["black_gold_rose_bikini", "outfit132_black_gold_rose_bikini.webp"],
  ["hot_pink_triangle_bikini", "outfit133_hot_pink_triangle_bikini.webp"],
  ["black_lace_skirt_bikini", "outfit134_black_lace_skirt_bikini.webp"],
  ["black_lace_tie_bikini", "outfit135_black_lace_tie_bikini.webp"],
  ["cream_blue_floral_bikini_shorts", "outfit136_cream_blue_floral_bikini_shorts.webp"],
  ["black_lace_sand_bikini", "outfit137_black_lace_sand_bikini.webp"],
  ["navy_lace_ruffle_bikini", "outfit138_navy_lace_ruffle_bikini.webp"],
  ["black_string_platform_bikini", "outfit139_black_string_platform_bikini.webp"],
  ["deep_red_triangle_bikini", "outfit140_deep_red_triangle_bikini.webp"],
  ["leaf_print_bandeau_bikini", "outfit141_leaf_print_bandeau_bikini.webp"],
  ["leaf_print_bow_bikini", "outfit142_leaf_print_bow_bikini.webp"],
  ["tan_triangle_bikini", "outfit143_tan_triangle_bikini.webp"],
  ["black_bikini_white_bg", "outfit144_black_bikini_white_bg.webp"],
  ["grey_glitter_bikini", "outfit145_grey_glitter_bikini.webp"],
  ["lime_pool_bikini", "outfit146_lime_pool_bikini.webp"],
  ["striped_offshoulder_top", "outfit147_striped_offshoulder_top.webp"],
  ["skeleton_hoodie_top", "outfit148_skeleton_hoodie_top.webp"],
  ["grey_star_tee", "outfit149_grey_star_tee.webp"],
  ["skull_crossbones_tank", "outfit150_skull_crossbones_tank.webp"],
  ["studded_shorts_belts", "outfit151_studded_shorts_belts.webp"],
  ["cross_graphic_tank", "outfit152_cross_graphic_tank.webp"],
  ["pink_graphic_tee", "outfit153_pink_graphic_tee.webp"],
  ["blue_graphic_tee", "outfit154_blue_graphic_tee.webp"],
  ["rotten_black_dress", "outfit155_rotten_black_dress.webp"],
  ["leopard_lace_cami", "outfit156_leopard_lace_cami.webp"],
  ["skull_studded_top", "outfit157_skull_studded_top.webp"],
  ["grey_graphic_tank", "outfit158_grey_graphic_tank.webp"],
  ["spiral_striped_sweater", "outfit159_spiral_striped_sweater.webp"],
  ["grey_zip_hoodie", "outfit160_grey_zip_hoodie.webp"],
  ["ruffle_skirt_legwarmers", "outfit161_ruffle_skirt_legwarmers.webp"],
  ["star_tee_cargo", "outfit162_star_tee_cargo.webp"],
  ["burgundy_cami_star_cargos", "outfit163_burgundy_cami_star_cargos.webp"],
  ["ghost_heart_crop_wide", "outfit164_ghost_heart_crop_wide.webp"],
  ["ghost_stripe_sweater_skirt", "outfit165_ghost_stripe_sweater_skirt.webp"],
  ["ghost_burgundy_cami_wide", "outfit166_ghost_burgundy_cami_wide.webp"],
  ["ghost_zip_plaid_skirt", "outfit167_ghost_zip_plaid_skirt.webp"],
  ["ghost_white_shirt_wide", "outfit168_ghost_white_shirt_wide.webp"],
  ["ghost_corset_layered_skirt", "outfit169_ghost_corset_layered_skirt.webp"],
  ["ghost_cutout_cargo", "outfit170_ghost_cutout_cargo.webp"],
  ["ghost_sheer_corset_wide", "outfit171_ghost_sheer_corset_wide.webp"],
  ["lace_vest_corset", "outfit172_lace_vest_corset.webp"],
  ["ruffle_blouse_corset", "outfit173_ruffle_blouse_corset.webp"],
  ["halter_lace_corset", "outfit174_halter_lace_corset.webp"],
  ["buckle_corset_top", "outfit175_buckle_corset_top.webp"],
  ["striped_halter_corset", "outfit176_striped_halter_corset.webp"],
  ["bow_corset_top", "outfit177_bow_corset_top.webp"],
  ["cross_halter_chain_shorts", "outfit178_cross_halter_chain_shorts.webp"],
  ["cross_baggy_pants", "outfit179_cross_baggy_pants.webp"],
  ["graphic_tee_baggy_jeans", "outfit180_graphic_tee_baggy_jeans.webp"],
  ["corset_top_jeans", "outfit181_corset_top_jeans.webp"],
  ["leopard_cami_mannequin", "outfit182_leopard_cami_mannequin.webp"],
  ["band_tee_plaid_mini", "outfit183_band_tee_plaid_mini.webp"],
  ["skeleton_top_plaid", "outfit184_skeleton_top_plaid.webp"],
  ["bondage_pants_tee", "outfit185_bondage_pants_tee.webp"],
  ["platform_boots_lace", "outfit186_platform_boots_lace.webp"],
  ["eye_sweater_jeans", "outfit187_eye_sweater_jeans.webp"],
  ["skeleton_sweater_set", "outfit188_skeleton_sweater_set.webp"],
  ["striped_sweater_dress", "outfit189_striped_sweater_dress.webp"],
  ["black_bell_dress", "outfit190_black_bell_dress.webp"],
  ["cross_sweatshirt_set", "outfit191_cross_sweatshirt_set.webp"],
  ["plum_corset_pleated_skirt", "outfit192_plum_corset_pleated_skirt.webp"],
  ["graphic_tee_ripped_wide", "outfit193_graphic_tee_ripped_wide.webp"],
  ["guns_graphic_tee", "outfit194_guns_graphic_tee.webp"],
  ["go_ahead_skull_tank", "outfit195_go_ahead_skull_tank.webp"],
  ["zebra_graphic_tee", "outfit196_zebra_graphic_tee.webp"],
  ["blood_graphic_tank", "outfit197_blood_graphic_tank.webp"],
  ["grey_tube_studded_skirt", "outfit198_grey_tube_studded_skirt.webp"],
  ["hoodie_studded_corset", "outfit199_hoodie_studded_corset.webp"],
  ["offshoulder_ripped_fishnet", "outfit200_offshoulder_ripped_fishnet.webp"],
  ["alchemy_tee_denim_shorts", "outfit201_alchemy_tee_denim_shorts.webp"],
  ["mesh_crop_cross_skirt", "outfit202_mesh_crop_cross_skirt.webp"],
  ["burgundy_corset_ruffle_skirt", "outfit203_burgundy_corset_ruffle_skirt.webp"],
  ["lace_cami_bullet_shorts", "outfit204_lace_cami_bullet_shorts.webp"],
  ["lace_corset_cargo_mini", "outfit205_lace_corset_cargo_mini.webp"],
  ["skeleton_hand_hoodie", "outfit206_skeleton_hand_hoodie.webp"],
  ["lace_cami_plaid_jacket", "outfit207_lace_cami_plaid_jacket.webp"]
];
for (const [id, file] of wired) {
  check("catalogue has " + id, app.includes('{ id: "' + id + '"') && app.includes('file: "outfits/' + file + '"'));
  check("spec exists for " + id, new RegExp("\\b" + id + "\\s*:").test(outfits));
  check("picture file exists " + file, fs.existsSync(DIR + "assets/outfits/" + file) && fs.statSync(DIR + "assets/outfits/" + file).size > 5000);
  check("style entry for " + id, app.includes(id + ': "'));
}

// Whole-wardrobe integrity
const outfitBlock = app.slice(app.indexOf("const OUTFITS = ["), app.indexOf("const OUTFIT_STYLE"));
const entries = [...outfitBlock.matchAll(/\{ id: "([a-z0-9_-]+)", label: "[^"]+", desc: "[^"]+", file: "outfits\/([^"]+)"/g)]
  .map((m) => [m[1], m[2]]);
const ids = entries.map((e) => e[0]);
check("catalogue count is 182", ids.length === 182, ids.length);
check("no duplicate catalogue ids", new Set(ids).size === ids.length);
check("no duplicate picture files", new Set(entries.map((e) => e[1])).size === entries.length);
for (const [id, file] of entries) {
  check("spec for catalogue " + id, new RegExp("\\b" + id + "\\s*:").test(outfits));
  check("picture for catalogue " + id, fs.existsSync(DIR + "assets/outfits/" + file));
}
const specBlock = outfits.slice(outfits.indexOf("export const OUTFIT_3D = {"), outfits.indexOf("AUTUMN_BODY"));
const specIds = [...specBlock.matchAll(/^  ([a-z0-9_-]+):/gm)].map((m) => m[1]);
const unpickable = specIds.filter((id) => id !== "original" && id !== "black-top" && !ids.includes(id));
check("no unpickable specs left", unpickable.length === 0, unpickable);
// Pattern kinds the new specs use all exist in the painter / skirt cloth
for (const kind of ["fishnet", "piping", "roses", "lace", "moons", "velvet", "knit",
                    "satin", "swimsuit", "shorts"])
  check("pattern kind " + kind, outfits.includes('case "' + kind + '":') || outfits.includes('kind === "' + kind + '"'));
check("sandal shoe style exists", outfits.includes('sandal:'));

console.log("2.4.78: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
