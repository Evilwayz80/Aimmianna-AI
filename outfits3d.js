/* Aimmianna 3D — wardrobe on the 3D model (v2.3.1).
   Every closet outfit has a 3D "recipe":
   - top / bottom / shoes repaint her own clothes on the model's texture
     (a mask marks which bits of the texture are top, bottoms and shoes, and
     skin is always left alone), keeping the original folds and shading;
   - optional real 3D pieces (skirts, dresses, floor gowns, underlayers, lace
     trims, a witch hat, a vampire collar, a belt flashlight) are built here
     and skinned to her skeleton so they move when she walks.
   2.4.22: every outfit's bottom and shoes now read as DIFFERENT from the
   others — distinct deep tones in the goth palette (deep red, violet, navy,
   forest, plum, gold, cream) instead of a wall of near-black #0d0b0f–#121216
   bottoms and shoes, which is why only the top seemed to change on her
   phone. Tops are untouched. Skirt colours are deepened the same way, and
   a few outfits that suit it gained a skirt (hoodies, knits, flannels).
   2.4.26: two causes, both fixed. (a) rgb() used THREE.Color(hex), which
   linearises — every repaint came out double-dark on screen, so all dark
   bottoms read as the same black pants (see rgb, below). (b) The bottoms
   themselves were a wall of near-black, so every bottom is now a clearly
   visible goth colour in the same hue family, and each skirt matches its
   outfit's bottom so the outfit still reads as one piece. Tops and shoes
   are untouched (their values; the rgb fix makes them render as designed,
   so they read a little brighter too).
   2.4.27: the 3D pieces (skirts, dresses, gowns, hat, collar, flashlight,
   weapons) never showed on her legs at all — they were authored in BODY
   space (feet y=0, hip y≈0.466) but bound to the skeleton as if they were
   already in skin space, so skinning re-applied the skeleton's bind
   transform and a floor gown landed at chest height. skinned() now
   converts every authored vertex into skin space first (see below). The
   texture repaint and the 2.4.26 palette are untouched.
   2.4.38: the 2.4.29 "pictures match" pass overwrote the 2.4.26 visible
   bottoms with near-black (#121014 / #1a1a1e) on ten outfits, so in 3D
   the pants could not visibly change no matter what Tony picked — the
   repaint ran, but a #1a1a1e bottom on the dark base texture reads as
   the same black pants (verified by pixel simulation on the real
   basecolor + mask: violet_rose bottom went (53,39,44) -> (31,31,35)).
   The ten bottoms below are restored to the 2.4.26 distinct goth
   palette (the last version where pants visibly changed), and the
   portrait pictures for those ten outfits were recoloured to match,
   so portrait and 3D agree again. Skirt colours match their bottoms. */
import * as THREE from "./vendor/three.module.min.js?v=2.4.92";
const BODY = {"cx":0.005,"cz":0.06,"ys":[0.6,0.58,0.56,0.54,0.52,0.5,0.48,0.46,0.44,0.42,0.4,0.38,0.36,0.34,0.32,0.3],"r":[[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[0.067,0.0,0.0,0.0,0.049,0.0,0.043,0.039,0.039,0.039,0.042,0.042,0.049,0.049,0.056,0.056,0.062,0.066,0.067,0.072,0.076,0.077,0.077,0.078,0.079,0.079,0.08,0.08,0.079,0.075,0.075,0.072],[0.069,0.069,0.065,0.06,0.055,0.051,0.047,0.044,0.042,0.043,0.046,0.048,0.052,0.056,0.059,0.063,0.063,0.064,0.069,0.072,0.073,0.075,0.077,0.078,0.079,0.079,0.078,0.079,0.079,0.076,0.075,0.071],[0.073,0.072,0.067,0.067,0.056,0.056,0.047,0.043,0.042,0.042,0.051,0.051,0.057,0.064,0.065,0.065,0.067,0.069,0.073,0.074,0.077,0.078,0.078,0.079,0.08,0.08,0.08,0.081,0.081,0.079,0.077,0.075],[0.078,0.077,0.073,0.07,0.067,0.066,0.053,0.05,0.048,0.048,0.054,0.063,0.063,0.064,0.069,0.071,0.072,0.074,0.075,0.075,0.075,0.077,0.077,0.079,0.08,0.08,0.079,0.08,0.08,0.08,0.08,0.08],[0.085,0.083,0.075,0.07,0.067,0.063,0.053,0.058,0.058,0.054,0.054,0.063,0.063,0.064,0.068,0.078,0.08,0.08,0.08,0.077,0.075,0.075,0.075,0.076,0.077,0.077,0.078,0.079,0.079,0.081,0.085,0.085],[0.087,0.083,0.088,0.088,0.082,0.077,0.073,0.065,0.064,0.069,0.071,0.077,0.082,0.082,0.082,0.078,0.083,0.084,0.083,0.082,0.076,0.073,0.07,0.066,0.069,0.069,0.066,0.076,0.081,0.087,0.089,0.089],[0.092,0.0,0.089,0.089,0.088,0.083,0.077,0.069,0.066,0.073,0.075,0.081,0.084,0.084,0.084,0.0,0.086,0.086,0.084,0.08,0.068,0.058,0.0,0.057,0.059,0.059,0.056,0.0,0.071,0.083,0.087,0.092],[0.094,0.093,0.093,0.091,0.088,0.086,0.076,0.066,0.066,0.07,0.076,0.081,0.086,0.086,0.088,0.088,0.088,0.088,0.084,0.076,0.067,0.059,0.045,0.053,0.055,0.055,0.052,0.052,0.074,0.079,0.0,0.094],[0.094,0.0,0.0,0.09,0.088,0.083,0.071,0.059,0.049,0.048,0.074,0.08,0.082,0.085,0.0,0.089,0.089,0.088,0.08,0.08,0.067,0.06,0.049,0.037,0.037,0.037,0.043,0.052,0.073,0.073,0.087,0.094],[0.093,0.093,0.089,0.085,0.075,0.063,0.039,0.0,0.0,0.033,0.049,0.066,0.072,0.077,0.0,0.088,0.088,0.086,0.083,0.0,0.0,0.052,0.041,0.029,0.012,0.004,0.042,0.042,0.073,0.082,0.082,0.092],[0.09,0.089,0.0,0.0,0.062,0.062,0.038,0.002,0.015,0.027,0.0,0.061,0.065,0.074,0.083,0.083,0.086,0.086,0.078,0.077,0.064,0.05,0.0,0.012,0.012,0.004,0.041,0.053,0.073,0.082,0.082,0.09],[0.087,0.008,0.08,0.075,0.058,0.058,0.039,0.0,0.0,0.031,0.045,0.057,0.067,0.067,0.002,0.0,0.078,0.078,0.072,0.072,0.065,0.058,0.035,0.0,0.0,0.0,0.0,0.045,0.045,0.073,0.082,0.087],[0.082,0.0,0.01,0.066,0.066,0.026,0.026,0.0,0.0,0.0,0.045,0.053,0.064,0.004,0.0,0.0,0.078,0.075,0.072,0.0,0.049,0.049,0.022,0.0,0.0,0.0,0.0,0.036,0.055,0.066,0.073,0.082],[0.079,0.076,0.011,0.066,0.066,0.052,0.038,0.0,0.0,0.031,0.045,0.045,0.007,0.066,0.0,0.07,0.07,0.004,0.0,0.058,0.053,0.038,0.017,0.0,0.0,0.0,0.0,0.031,0.036,0.066,0.066,0.072],[0.076,0.076,0.073,0.069,0.063,0.04,0.04,0.0,0.0,0.029,0.029,0.0,0.061,0.066,0.069,0.07,0.07,0.066,0.059,0.044,0.044,0.017,0.0,0.0,0.0,0.0,0.0,0.0,0.028,0.039,0.061,0.061]]};

const C = (h) => new THREE.Color(h);
// paint: [color, pattern, color2, shine]
export const OUTFIT_3D = {
  original: null,
  "black-top": { top: ["#121014", "graphicMoon", "#8a7fd0"], boots: { style: "chunky", color: "#121014", accent: "#8c1020" } },
  // 2.4.93 wardrobe reset: old catalogue recipes removed with the old
  // wardrobe. Base look (lingerie_black_lace) kept — it is her base, not
  // a catalogue pick. New app-only recipes below, one per catalogue entry.
  lingerie_black_lace: { top: ["#0d0c0f", "corset", "#0d0c0f"], bottom: ["#0d0c0f", "swimsuit", "#1a1512"], shoes: ["#121014"], boots: { style: "thighhigh", color: "#0d0c0f", accent: "#8c1020" }, choker: true },
  "app_goth_velvet_corset_chain_d_ring_mini": {"top": ["#17101a", "corset", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#8c1020"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 9, "trim": "#8c1020", "chain": true}},
  "app_goth_velvet_corset_lace_trim_knee_skirt": {"top": ["#17101a", "corset", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#8c1020"}, "bottom": ["#1a1216"], "skirt": {"len": "knee", "color": "#1a1216", "folds": 9, "trim": "#8c1020"}},
  "app_goth_velvet_corset_floor_gown_skirt": {"top": ["#17101a", "corset", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "thighhigh", "color": "#121014", "accent": "#8c1020"}, "bottom": ["#17101a"], "skirt": {"len": "gown", "color": "#17101a", "folds": 9, "trim": "#8c1020"}},
  "app_goth_velvet_corset_thigh_high_stocking_set": {"top": ["#17101a", "corset", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#8c1020"}, "bottom": ["#121014", "thighhigh", "#8c1020"]},
  "app_goth_velvet_corset_lace_up_swim": {"top": ["#17101a", "corset", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#8c1020"}, "bottom": ["#0d0c0f", "swimsuit", "#8c1020"], "bikini": true},
  "app_goth_lace_harness_top_chain_d_ring_mini": {"top": ["#0d0c0f", "lace", "#3a3a42"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#3a3a42"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 10, "trim": "#3a3a42", "chain": true}},
  "app_goth_lace_harness_top_lace_trim_knee_skirt": {"top": ["#0d0c0f", "lace", "#3a3a42"], "shoes": ["#121014"], "boots": {"style": "thighhigh", "color": "#121014", "accent": "#3a3a42"}, "bottom": ["#1a1216"], "skirt": {"len": "knee", "color": "#1a1216", "folds": 10, "trim": "#3a3a42"}},
  "app_goth_lace_harness_top_floor_gown_skirt": {"top": ["#0d0c0f", "lace", "#3a3a42"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#3a3a42"}, "bottom": ["#17101a"], "skirt": {"len": "gown", "color": "#17101a", "folds": 10, "trim": "#3a3a42"}},
  "app_goth_lace_harness_top_thigh_high_stocking_set": {"top": ["#0d0c0f", "lace", "#3a3a42"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#3a3a42"}, "bottom": ["#121014", "thighhigh", "#3a3a42"]},
  "app_goth_lace_harness_top_lace_up_swim": {"top": ["#0d0c0f", "lace", "#3a3a42"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#3a3a42"}, "bottom": ["#0d0c0f", "swimsuit", "#3a3a42"]},
  "app_goth_chainmail_mesh_top_chain_d_ring_mini": {"top": ["#121014", "fishnet", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "thighhigh", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 11, "trim": "#c0c0c8", "chain": true}},
  "app_goth_chainmail_mesh_top_lace_trim_knee_skirt": {"top": ["#121014", "fishnet", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#1a1216"], "skirt": {"len": "knee", "color": "#1a1216", "folds": 11, "trim": "#c0c0c8"}},
  "app_goth_chainmail_mesh_top_floor_gown_skirt": {"top": ["#121014", "fishnet", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#17101a"], "skirt": {"len": "gown", "color": "#17101a", "folds": 11, "trim": "#c0c0c8"}},
  "app_goth_chainmail_mesh_top_thigh_high_stocking_set": {"top": ["#121014", "fishnet", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#121014", "thighhigh", "#c0c0c8"]},
  "app_goth_chainmail_mesh_top_lace_up_swim": {"top": ["#121014", "fishnet", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#0d0c0f", "swimsuit", "#c0c0c8"], "bikini": true},
  "app_goth_tattered_moon_gown_top_chain_d_ring_mini": {"top": ["#110f14", "tattered", "#5d2a8f"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#5d2a8f"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 12, "trim": "#5d2a8f", "chain": true}},
  "app_goth_tattered_moon_gown_top_lace_trim_knee_skirt": {"top": ["#110f14", "tattered", "#5d2a8f"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#5d2a8f"}, "bottom": ["#1a1216"], "skirt": {"len": "knee", "color": "#1a1216", "folds": 12, "trim": "#5d2a8f"}},
  "app_goth_tattered_moon_gown_top_floor_gown_skirt": {"top": ["#110f14", "tattered", "#5d2a8f"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#5d2a8f"}, "bottom": ["#17101a"], "skirt": {"len": "gown", "color": "#17101a", "folds": 12, "trim": "#5d2a8f"}},
  "app_goth_tattered_moon_gown_top_thigh_high_stocking_set": {"top": ["#110f14", "tattered", "#5d2a8f"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#5d2a8f"}, "bottom": ["#121014", "thighhigh", "#5d2a8f"]},
  "app_goth_tattered_moon_gown_top_lace_up_swim": {"top": ["#110f14", "tattered", "#5d2a8f"], "shoes": ["#121014"], "boots": {"style": "thighhigh", "color": "#121014", "accent": "#5d2a8f"}, "bottom": ["#0d0c0f", "swimsuit", "#5d2a8f"]},
  "app_goth_satin_vampire_blouse_chain_d_ring_mini": {"top": ["#7a0a14", "velvet", "#1a0b0e"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#1a0b0e"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 13, "trim": "#1a0b0e", "chain": true}},
  "app_goth_satin_vampire_blouse_lace_trim_knee_skirt": {"top": ["#7a0a14", "velvet", "#1a0b0e"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#1a0b0e"}, "bottom": ["#1a1216"], "skirt": {"len": "knee", "color": "#1a1216", "folds": 13, "trim": "#1a0b0e"}},
  "app_goth_satin_vampire_blouse_floor_gown_skirt": {"top": ["#7a0a14", "velvet", "#1a0b0e"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#1a0b0e"}, "bottom": ["#17101a"], "skirt": {"len": "gown", "color": "#17101a", "folds": 13, "trim": "#1a0b0e"}},
  "app_goth_satin_vampire_blouse_thigh_high_stocking_set": {"top": ["#7a0a14", "velvet", "#1a0b0e"], "shoes": ["#121014"], "boots": {"style": "thighhigh", "color": "#121014", "accent": "#1a0b0e"}, "bottom": ["#121014", "thighhigh", "#1a0b0e"]},
  "app_goth_satin_vampire_blouse_lace_up_swim": {"top": ["#7a0a14", "velvet", "#1a0b0e"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#1a0b0e"}, "bottom": ["#0d0c0f", "swimsuit", "#1a0b0e"], "bikini": true},
  "app_goth_buckle_strap_bustier_chain_d_ring_mini": {"top": ["#141216", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 9, "trim": "#c0c0c8", "chain": true}},
  "app_goth_buckle_strap_bustier_lace_trim_knee_skirt": {"top": ["#141216", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#1a1216"], "skirt": {"len": "knee", "color": "#1a1216", "folds": 9, "trim": "#c0c0c8"}},
  "app_goth_buckle_strap_bustier_floor_gown_skirt": {"top": ["#141216", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "thighhigh", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#17101a"], "skirt": {"len": "gown", "color": "#17101a", "folds": 9, "trim": "#c0c0c8"}},
  "app_goth_buckle_strap_bustier_thigh_high_stocking_set": {"top": ["#141216", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#121014", "thighhigh", "#c0c0c8"]},
  "app_goth_buckle_strap_bustier_lace_up_swim": {"top": ["#141216", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#0d0c0f", "swimsuit", "#c0c0c8"]},
  "app_grunge_crimson_plaid_flannel_ripped_stonewash_jeans": {"top": ["#7a1620", "plaid", "#121012"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#121012"}, "bottom": ["#527aae", "ripped"]},
  "app_grunge_crimson_plaid_flannel_olive_cargo_pants": {"top": ["#7a1620", "plaid", "#121012"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#121012"}, "bottom": ["#5a6a3a", "cargo"]},
  "app_grunge_crimson_plaid_flannel_denim_cutoff_shorts": {"top": ["#7a1620", "plaid", "#121012"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#121012"}, "bottom": ["#3a4a6a", "shorts"]},
  "app_grunge_crimson_plaid_flannel_black_skinny_jeans": {"top": ["#7a1620", "plaid", "#121012"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#121012"}, "bottom": ["#1a1a1e"], "skirt": null},
  "app_grunge_crimson_plaid_flannel_high_waist_swim_shorts_set": {"top": ["#7a1620", "plaid", "#121012"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#121012"}, "bottom": ["#1a3a4a", "swimsuit", "#121012"], "bikini": true},
  "app_grunge_skull_graphic_tee_ripped_stonewash_jeans": {"top": ["#e8e2d8", "graphicSkull", "#1a1518"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#1a1518"}, "bottom": ["#527aae", "ripped"]},
  "app_grunge_skull_graphic_tee_olive_cargo_pants": {"top": ["#e8e2d8", "graphicSkull", "#1a1518"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#1a1518"}, "bottom": ["#5a6a3a", "cargo"]},
  "app_grunge_skull_graphic_tee_denim_cutoff_shorts": {"top": ["#e8e2d8", "graphicSkull", "#1a1518"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#1a1518"}, "bottom": ["#3a4a6a", "shorts"]},
  "app_grunge_skull_graphic_tee_black_skinny_jeans": {"top": ["#e8e2d8", "graphicSkull", "#1a1518"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#1a1518"}, "bottom": ["#1a1a1e"], "skirt": null},
  "app_grunge_skull_graphic_tee_high_waist_swim_shorts_set": {"top": ["#e8e2d8", "graphicSkull", "#1a1518"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#1a1518"}, "bottom": ["#1a3a4a", "swimsuit", "#1a1518"]},
  "app_grunge_faded_band_hoodie_ripped_stonewash_jeans": {"top": ["#2a2a30", "knit", "#8a8a92"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#8a8a92"}, "bottom": ["#527aae", "ripped"]},
  "app_grunge_faded_band_hoodie_olive_cargo_pants": {"top": ["#2a2a30", "knit", "#8a8a92"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#8a8a92"}, "bottom": ["#5a6a3a", "cargo"]},
  "app_grunge_faded_band_hoodie_denim_cutoff_shorts": {"top": ["#2a2a30", "knit", "#8a8a92"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#8a8a92"}, "bottom": ["#3a4a6a", "shorts"]},
  "app_grunge_faded_band_hoodie_black_skinny_jeans": {"top": ["#2a2a30", "knit", "#8a8a92"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#8a8a92"}, "bottom": ["#1a1a1e"], "skirt": null},
  "app_grunge_faded_band_hoodie_high_waist_swim_shorts_set": {"top": ["#2a2a30", "knit", "#8a8a92"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#8a8a92"}, "bottom": ["#1a3a4a", "swimsuit", "#8a8a92"], "bikini": true},
  "app_grunge_violet_plaid_flannel_ripped_stonewash_jeans": {"top": ["#4c1f73", "plaid", "#111014"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#111014"}, "bottom": ["#527aae", "ripped"]},
  "app_grunge_violet_plaid_flannel_olive_cargo_pants": {"top": ["#4c1f73", "plaid", "#111014"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#111014"}, "bottom": ["#5a6a3a", "cargo"]},
  "app_grunge_violet_plaid_flannel_denim_cutoff_shorts": {"top": ["#4c1f73", "plaid", "#111014"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#111014"}, "bottom": ["#3a4a6a", "shorts"]},
  "app_grunge_violet_plaid_flannel_black_skinny_jeans": {"top": ["#4c1f73", "plaid", "#111014"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#111014"}, "bottom": ["#1a1a1e"], "skirt": null},
  "app_grunge_violet_plaid_flannel_high_waist_swim_shorts_set": {"top": ["#4c1f73", "plaid", "#111014"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#111014"}, "bottom": ["#1a3a4a", "swimsuit", "#111014"]},
  "app_grunge_leather_moto_jacket_ripped_stonewash_jeans": {"top": ["#121014", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#527aae", "ripped"]},
  "app_grunge_leather_moto_jacket_olive_cargo_pants": {"top": ["#121014", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#5a6a3a", "cargo"]},
  "app_grunge_leather_moto_jacket_denim_cutoff_shorts": {"top": ["#121014", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#3a4a6a", "shorts"]},
  "app_grunge_leather_moto_jacket_black_skinny_jeans": {"top": ["#121014", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#1a1a1e"], "skirt": null},
  "app_grunge_leather_moto_jacket_high_waist_swim_shorts_set": {"top": ["#121014", "leather", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#1a3a4a", "swimsuit", "#c0c0c8"], "bikini": true},
  "app_grunge_striped_long_sleeve_ripped_stonewash_jeans": {"top": ["#3a3a40", "cardigan", "#c8b8a0"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#c8b8a0"}, "bottom": ["#527aae", "ripped"]},
  "app_grunge_striped_long_sleeve_olive_cargo_pants": {"top": ["#3a3a40", "cardigan", "#c8b8a0"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#c8b8a0"}, "bottom": ["#5a6a3a", "cargo"]},
  "app_grunge_striped_long_sleeve_denim_cutoff_shorts": {"top": ["#3a3a40", "cardigan", "#c8b8a0"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#c8b8a0"}, "bottom": ["#3a4a6a", "shorts"]},
  "app_grunge_striped_long_sleeve_black_skinny_jeans": {"top": ["#3a3a40", "cardigan", "#c8b8a0"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#c8b8a0"}, "bottom": ["#1a1a1e"], "skirt": null},
  "app_grunge_striped_long_sleeve_high_waist_swim_shorts_set": {"top": ["#3a3a40", "cardigan", "#c8b8a0"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#c8b8a0"}, "bottom": ["#1a3a4a", "swimsuit", "#c8b8a0"]},
  "app_alt_rose_graphic_street_tee_violet_cargo_pants": {"top": ["#141416", "graphicRose", "#a01226"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#a01226"}, "bottom": ["#8270d6", "cargo"], "skirt": null},
  "app_alt_rose_graphic_street_tee_stripe_stocking_mini": {"top": ["#141416", "graphicRose", "#a01226"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#a01226"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 9, "trim": "#a01226"}},
  "app_alt_rose_graphic_street_tee_rose_print_skirt": {"top": ["#141416", "graphicRose", "#a01226"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#a01226"}, "bottom": ["#5c1022"], "skirt": {"len": "knee", "color": "#5c1022", "folds": 9, "trim": "#a01226"}},
  "app_alt_rose_graphic_street_tee_satin_lounge_pants": {"top": ["#141416", "graphicRose", "#a01226"], "shoes": ["#121014"], "boots": {"style": "fuzzy", "color": "#121014", "accent": "#a01226"}, "bottom": ["#c98f9c"]},
  "app_alt_rose_graphic_street_tee_wrap_sarong_swim": {"top": ["#141416", "graphicRose", "#a01226"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#a01226"}, "bottom": ["#121014", "swimsuit", "#a01226"], "bikini": true, "skirt": {"len": "sarong", "color": "#121014", "folds": 10, "sheer": 0.55}},
  "app_alt_mesh_layer_top_violet_cargo_pants": {"top": ["#1a1a20", "fishnet", "#7a3fb4"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#7a3fb4"}, "bottom": ["#8270d6", "cargo"], "skirt": null},
  "app_alt_mesh_layer_top_stripe_stocking_mini": {"top": ["#1a1a20", "fishnet", "#7a3fb4"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#7a3fb4"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 10, "trim": "#7a3fb4"}},
  "app_alt_mesh_layer_top_rose_print_skirt": {"top": ["#1a1a20", "fishnet", "#7a3fb4"], "shoes": ["#121014"], "boots": {"style": "fuzzy", "color": "#121014", "accent": "#7a3fb4"}, "bottom": ["#5c1022"], "skirt": {"len": "knee", "color": "#5c1022", "folds": 10, "trim": "#7a3fb4"}},
  "app_alt_mesh_layer_top_satin_lounge_pants": {"top": ["#1a1a20", "fishnet", "#7a3fb4"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#7a3fb4"}, "bottom": ["#c98f9c"]},
  "app_alt_mesh_layer_top_wrap_sarong_swim": {"top": ["#1a1a20", "fishnet", "#7a3fb4"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#7a3fb4"}, "bottom": ["#121014", "swimsuit", "#7a3fb4"], "skirt": {"len": "sarong", "color": "#121014", "folds": 10, "sheer": 0.55}},
  "app_alt_striped_cardigan_violet_cargo_pants": {"top": ["#aa7dcd", "cardigan", "#121014"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#121014"}, "bottom": ["#8270d6", "cargo"], "skirt": null},
  "app_alt_striped_cardigan_stripe_stocking_mini": {"top": ["#aa7dcd", "cardigan", "#121014"], "shoes": ["#121014"], "boots": {"style": "fuzzy", "color": "#121014", "accent": "#121014"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 11, "trim": "#121014"}},
  "app_alt_striped_cardigan_rose_print_skirt": {"top": ["#aa7dcd", "cardigan", "#121014"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#121014"}, "bottom": ["#5c1022"], "skirt": {"len": "knee", "color": "#5c1022", "folds": 11, "trim": "#121014"}},
  "app_alt_striped_cardigan_satin_lounge_pants": {"top": ["#aa7dcd", "cardigan", "#121014"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#121014"}, "bottom": ["#c98f9c"]},
  "app_alt_striped_cardigan_wrap_sarong_swim": {"top": ["#aa7dcd", "cardigan", "#121014"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#121014"}, "bottom": ["#121014", "swimsuit", "#121014"], "bikini": true, "skirt": {"len": "sarong", "color": "#121014", "folds": 10, "sheer": 0.55}},
  "app_alt_moon_graphic_hoodie_violet_cargo_pants": {"top": ["#141216", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "fuzzy", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["#8270d6", "cargo"], "skirt": null},
  "app_alt_moon_graphic_hoodie_stripe_stocking_mini": {"top": ["#141216", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 12, "trim": "#8a7fd0"}},
  "app_alt_moon_graphic_hoodie_rose_print_skirt": {"top": ["#141216", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["#5c1022"], "skirt": {"len": "knee", "color": "#5c1022", "folds": 12, "trim": "#8a7fd0"}},
  "app_alt_moon_graphic_hoodie_satin_lounge_pants": {"top": ["#141216", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["#c98f9c"]},
  "app_alt_moon_graphic_hoodie_wrap_sarong_swim": {"top": ["#141216", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["#121014", "swimsuit", "#8a7fd0"], "skirt": {"len": "sarong", "color": "#121014", "folds": 10, "sheer": 0.55}},
  "app_alt_piped_satin_camisole_violet_cargo_pants": {"top": ["#121014", "piping", "#c9a24a"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#c9a24a"}, "bottom": ["#8270d6", "cargo"], "skirt": null},
  "app_alt_piped_satin_camisole_stripe_stocking_mini": {"top": ["#121014", "piping", "#c9a24a"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#c9a24a"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 13, "trim": "#c9a24a"}},
  "app_alt_piped_satin_camisole_rose_print_skirt": {"top": ["#121014", "piping", "#c9a24a"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#c9a24a"}, "bottom": ["#5c1022"], "skirt": {"len": "knee", "color": "#5c1022", "folds": 13, "trim": "#c9a24a"}},
  "app_alt_piped_satin_camisole_satin_lounge_pants": {"top": ["#121014", "piping", "#c9a24a"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#c9a24a"}, "bottom": ["#c98f9c"]},
  "app_alt_piped_satin_camisole_wrap_sarong_swim": {"top": ["#121014", "piping", "#c9a24a"], "shoes": ["#121014"], "boots": {"style": "fuzzy", "color": "#121014", "accent": "#c9a24a"}, "bottom": ["#121014", "swimsuit", "#c9a24a"], "bikini": true, "skirt": {"len": "sarong", "color": "#121014", "folds": 10, "sheer": 0.55}},
  "app_alt_sequin_star_top_violet_cargo_pants": {"top": ["#1a2340", "sequin", "#dfe8ff"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#dfe8ff"}, "bottom": ["#8270d6", "cargo"], "skirt": null},
  "app_alt_sequin_star_top_stripe_stocking_mini": {"top": ["#1a2340", "sequin", "#dfe8ff"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#dfe8ff"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#121014", "folds": 9, "trim": "#dfe8ff"}},
  "app_alt_sequin_star_top_rose_print_skirt": {"top": ["#1a2340", "sequin", "#dfe8ff"], "shoes": ["#121014"], "boots": {"style": "knee", "color": "#121014", "accent": "#dfe8ff"}, "bottom": ["#5c1022"], "skirt": {"len": "knee", "color": "#5c1022", "folds": 9, "trim": "#dfe8ff"}},
  "app_alt_sequin_star_top_satin_lounge_pants": {"top": ["#1a2340", "sequin", "#dfe8ff"], "shoes": ["#121014"], "boots": {"style": "fuzzy", "color": "#121014", "accent": "#dfe8ff"}, "bottom": ["#c98f9c"]},
  "app_alt_sequin_star_top_wrap_sarong_swim": {"top": ["#1a2340", "sequin", "#dfe8ff"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#dfe8ff"}, "bottom": ["#121014", "swimsuit", "#dfe8ff"], "skirt": {"len": "sarong", "color": "#121014", "folds": 10, "sheer": 0.55}},
  "app_emo_crimson_emo_hoodie_black_ripped_skinnies": {"top": ["#7a1620", "knit", "#d8d8d8"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#d8d8d8"}, "bottom": ["#121014", "ripped"]},
  "app_emo_crimson_emo_hoodie_plaid_emo_mini": {"top": ["#7a1620", "knit", "#d8d8d8"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#d8d8d8"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#6e1220", "folds": 9, "trim": "#d8d8d8"}},
  "app_emo_crimson_emo_hoodie_striped_thigh_highs_set": {"top": ["#7a1620", "knit", "#d8d8d8"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#d8d8d8"}, "bottom": ["#2a2a30", "thighhigh", "#d8d8d8"]},
  "app_emo_crimson_emo_hoodie_crimson_shorts_set": {"top": ["#7a1620", "knit", "#d8d8d8"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#d8d8d8"}, "bottom": ["#5e1224", "shorts"], "skirt": null},
  "app_emo_crimson_emo_hoodie_cut_out_halter_swim": {"top": ["#7a1620", "knit", "#d8d8d8"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#d8d8d8"}, "bottom": ["#0d0c0f", "swimsuit", "#d8d8d8"], "bikini": true},
  "app_emo_skeleton_hand_hoodie_black_ripped_skinnies": {"top": ["#121014", "graphicSkull", "#e8e0d8"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#e8e0d8"}, "bottom": ["#121014", "ripped"]},
  "app_emo_skeleton_hand_hoodie_plaid_emo_mini": {"top": ["#121014", "graphicSkull", "#e8e0d8"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#e8e0d8"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#6e1220", "folds": 10, "trim": "#e8e0d8"}},
  "app_emo_skeleton_hand_hoodie_striped_thigh_highs_set": {"top": ["#121014", "graphicSkull", "#e8e0d8"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#e8e0d8"}, "bottom": ["#2a2a30", "thighhigh", "#e8e0d8"]},
  "app_emo_skeleton_hand_hoodie_crimson_shorts_set": {"top": ["#121014", "graphicSkull", "#e8e0d8"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#e8e0d8"}, "bottom": ["#5e1224", "shorts"], "skirt": null},
  "app_emo_skeleton_hand_hoodie_cut_out_halter_swim": {"top": ["#121014", "graphicSkull", "#e8e0d8"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#e8e0d8"}, "bottom": ["#0d0c0f", "swimsuit", "#e8e0d8"]},
  "app_emo_striped_emo_sweater_black_ripped_skinnies": {"top": ["#2a2a30", "cardigan", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#8c1020"}, "bottom": ["#121014", "ripped"]},
  "app_emo_striped_emo_sweater_plaid_emo_mini": {"top": ["#2a2a30", "cardigan", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#8c1020"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#6e1220", "folds": 11, "trim": "#8c1020"}},
  "app_emo_striped_emo_sweater_striped_thigh_highs_set": {"top": ["#2a2a30", "cardigan", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#8c1020"}, "bottom": ["#2a2a30", "thighhigh", "#8c1020"]},
  "app_emo_striped_emo_sweater_crimson_shorts_set": {"top": ["#2a2a30", "cardigan", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#8c1020"}, "bottom": ["#5e1224", "shorts"], "skirt": null},
  "app_emo_striped_emo_sweater_cut_out_halter_swim": {"top": ["#2a2a30", "cardigan", "#8c1020"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#8c1020"}, "bottom": ["#0d0c0f", "swimsuit", "#8c1020"], "bikini": true},
  "app_emo_moon_tears_tee_black_ripped_skinnies": {"top": ["#1a1518", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["#121014", "ripped"]},
  "app_emo_moon_tears_tee_plaid_emo_mini": {"top": ["#1a1518", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#6e1220", "folds": 12, "trim": "#8a7fd0"}},
  "app_emo_moon_tears_tee_striped_thigh_highs_set": {"top": ["#1a1518", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["#2a2a30", "thighhigh", "#8a7fd0"]},
  "app_emo_moon_tears_tee_crimson_shorts_set": {"top": ["#1a1518", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["#5e1224", "shorts"], "skirt": null},
  "app_emo_moon_tears_tee_cut_out_halter_swim": {"top": ["#1a1518", "graphicMoon", "#8a7fd0"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#8a7fd0"}, "bottom": ["#0d0c0f", "swimsuit", "#8a7fd0"]},
  "app_emo_checkered_flannel_shirt_black_ripped_skinnies": {"top": ["#22222a", "plaid", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#121014", "ripped"]},
  "app_emo_checkered_flannel_shirt_plaid_emo_mini": {"top": ["#22222a", "plaid", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#6e1220", "folds": 13, "trim": "#c0c0c8"}},
  "app_emo_checkered_flannel_shirt_striped_thigh_highs_set": {"top": ["#22222a", "plaid", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#2a2a30", "thighhigh", "#c0c0c8"]},
  "app_emo_checkered_flannel_shirt_crimson_shorts_set": {"top": ["#22222a", "plaid", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#5e1224", "shorts"], "skirt": null},
  "app_emo_checkered_flannel_shirt_cut_out_halter_swim": {"top": ["#22222a", "plaid", "#c0c0c8"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#c0c0c8"}, "bottom": ["#0d0c0f", "swimsuit", "#c0c0c8"], "bikini": true},
  "app_emo_rose_lace_emo_top_black_ripped_skinnies": {"top": ["#3b1235", "lace", "#c06080"], "shoes": ["#121014"], "boots": {"style": "sneaker", "color": "#121014", "accent": "#c06080"}, "bottom": ["#121014", "ripped"]},
  "app_emo_rose_lace_emo_top_plaid_emo_mini": {"top": ["#3b1235", "lace", "#c06080"], "shoes": ["#121014"], "boots": {"style": "chunky", "color": "#121014", "accent": "#c06080"}, "bottom": ["skin", "thighhigh", "#121014"], "skirt": {"len": "mini", "color": "#6e1220", "folds": 9, "trim": "#c06080"}},
  "app_emo_rose_lace_emo_top_striped_thigh_highs_set": {"top": ["#3b1235", "lace", "#c06080"], "shoes": ["#121014"], "boots": {"style": "platform", "color": "#121014", "accent": "#c06080"}, "bottom": ["#2a2a30", "thighhigh", "#c06080"]},
  "app_emo_rose_lace_emo_top_crimson_shorts_set": {"top": ["#3b1235", "lace", "#c06080"], "shoes": ["#121014"], "boots": {"style": "heel", "color": "#121014", "accent": "#c06080"}, "bottom": ["#5e1224", "shorts"], "skirt": null},
  "app_emo_rose_lace_emo_top_cut_out_halter_swim": {"top": ["#3b1235", "lace", "#c06080"], "shoes": ["#121014"], "boots": {"style": "sandal", "color": "#121014", "accent": "#c06080"}, "bottom": ["#0d0c0f", "swimsuit", "#c06080"]},

};

/* 2.4.39 — AUTUMN_BODY: Autumn's own radius profile, measured from HER
   mesh the same way BODY was measured from Aimmianna's (per-height, per-
   angle max radius of torso/leg verts around her own body axis). She is
   taller and ~30% wider at the hip than Aimmianna, and her axis sits
   further back (cz -0.006 vs 0.06) — so a skirt built on BODY sat ~0.1
   forward of her legs and her thighs poked out the back and sides.
   buildGarments takes the wearer's profile; Aimmianna keeps BODY. */
export const AUTUMN_BODY = {
  cx: -0.003, cz: -0.006,
  ys: [0.6, 0.58, 0.56, 0.54, 0.52, 0.5, 0.48, 0.46, 0.44, 0.42, 0.4, 0.38, 0.36, 0.34, 0.32, 0.3],
  r: [
    [0.096, 0.088, 0.088, 0.085, 0.087, 0.089, 0.089, 0.085, 0.078, 0.081, 0.094, 0.099, 0.099, 0.094, 0.091, 0.103, 0.107, 0.106, 0.103, 0.112, 0.112, 0.106, 0.100, 0.098, 0.098, 0.096, 0.104, 0.105, 0.106, 0.105, 0.104, 0.103],
    [0.102, 0.100, 0.093, 0.089, 0.086, 0.089, 0.089, 0.088, 0.082, 0.082, 0.094, 0.100, 0.100, 0.093, 0.102, 0.108, 0.108, 0.104, 0.110, 0.114, 0.114, 0.106, 0.101, 0.100, 0.099, 0.097, 0.104, 0.105, 0.107, 0.107, 0.105, 0.104],
    [0.103, 0.104, 0.103, 0.100, 0.094, 0.090, 0.089, 0.089, 0.086, 0.085, 0.094, 0.101, 0.101, 0.102, 0.107, 0.109, 0.107, 0.109, 0.113, 0.116, 0.115, 0.104, 0.102, 0.102, 0.101, 0.098, 0.104, 0.106, 0.107, 0.107, 0.106, 0.104],
    [0.107, 0.108, 0.106, 0.104, 0.101, 0.097, 0.093, 0.091, 0.089, 0.092, 0.099, 0.103, 0.105, 0.106, 0.109, 0.110, 0.109, 0.112, 0.119, 0.120, 0.115, 0.105, 0.103, 0.102, 0.102, 0.103, 0.107, 0.108, 0.107, 0.107, 0.106, 0.107],
    [0.103, 0.099, 0.097, 0.097, 0.097, 0.095, 0.091, 0.083, 0.082, 0.091, 0.098, 0.101, 0.102, 0.102, 0.107, 0.109, 0.109, 0.109, 0.104, 0.095, 0.086, 0.078, 0.073, 0.071, 0.070, 0.072, 0.077, 0.084, 0.092, 0.099, 0.103, 0.104],
    [0.106, 0.104, 0.101, 0.101, 0.099, 0.097, 0.092, 0.085, 0.083, 0.092, 0.099, 0.102, 0.105, 0.106, 0.109, 0.112, 0.113, 0.112, 0.108, 0.098, 0.082, 0.071, 0.066, 0.064, 0.064, 0.066, 0.071, 0.082, 0.095, 0.104, 0.107, 0.107],
    [0.109, 0.107, 0.104, 0.102, 0.099, 0.095, 0.090, 0.082, 0.080, 0.090, 0.097, 0.102, 0.107, 0.109, 0.113, 0.115, 0.115, 0.115, 0.111, 0.102, 0.085, 0.067, 0.058, 0.055, 0.055, 0.059, 0.068, 0.085, 0.099, 0.107, 0.109, 0.110],
    [0.111, 0.109, 0.105, 0.101, 0.096, 0.089, 0.080, 0.068, 0.063, 0.079, 0.090, 0.099, 0.105, 0.109, 0.114, 0.116, 0.116, 0.116, 0.112, 0.103, 0.086, 0.065, 0.040, 0.036, 0.040, 0.052, 0.069, 0.087, 0.100, 0.108, 0.110, 0.111],
    [0.110, 0.107, 0.102, 0.094, 0.083, 0.068, 0.044, 0.027, 0.014, 0.029, 0.063, 0.085, 0.097, 0.106, 0.112, 0.115, 0.116, 0.115, 0.111, 0.103, 0.086, 0.064, 0.040, 0.015, 0.032, 0.051, 0.068, 0.087, 0.100, 0.107, 0.110, 0.110],
    [0.107, 0.103, 0.096, 0.086, 0.073, 0.058, 0.042, 0.026, 0.009, 0.028, 0.053, 0.072, 0.088, 0.100, 0.108, 0.113, 0.114, 0.113, 0.109, 0.101, 0.085, 0.060, 0.002, 0.007, 0.025, 0.046, 0.065, 0.085, 0.098, 0.104, 0.108, 0.108],
    [0.103, 0.098, 0.092, 0.084, 0.073, 0.058, 0.041, 0.041, 0.041, 0.054, 0.054, 0.073, 0.087, 0.096, 0.103, 0.109, 0.110, 0.110, 0.106, 0.098, 0.082, 0.051, 0.051, 0.051, 0.034, 0.034, 0.059, 0.082, 0.095, 0.102, 0.104, 0.105],
    [0.099, 0.094, 0.090, 0.084, 0.074, 0.058, 0.030, 0.030, 0.030, 0.050, 0.050, 0.074, 0.087, 0.095, 0.099, 0.104, 0.106, 0.107, 0.104, 0.094, 0.075, 0.075, 0.075, 0.075, 0.051, 0.051, 0.051, 0.077, 0.092, 0.099, 0.101, 0.101],
    [0.095, 0.092, 0.088, 0.082, 0.072, 0.054, 0.054, 0.054, 0.054, 0.071, 0.071, 0.071, 0.085, 0.093, 0.098, 0.101, 0.103, 0.103, 0.099, 0.088, 0.067, 0.067, 0.067, 0.067, 0.070, 0.070, 0.070, 0.070, 0.086, 0.095, 0.098, 0.098],
    [0.093, 0.090, 0.086, 0.078, 0.065, 0.044, 0.044, 0.044, 0.044, 0.064, 0.064, 0.064, 0.081, 0.090, 0.096, 0.098, 0.099, 0.098, 0.093, 0.080, 0.054, 0.054, 0.054, 0.054, 0.062, 0.062, 0.062, 0.062, 0.079, 0.088, 0.093, 0.094],
    [0.090, 0.088, 0.082, 0.073, 0.059, 0.059, 0.059, 0.059, 0.056, 0.056, 0.056, 0.056, 0.075, 0.086, 0.093, 0.096, 0.096, 0.093, 0.087, 0.073, 0.073, 0.073, 0.073, 0.073, 0.054, 0.054, 0.054, 0.054, 0.072, 0.083, 0.088, 0.090],
    [0.088, 0.087, 0.081, 0.071, 0.056, 0.056, 0.056, 0.056, 0.051, 0.051, 0.051, 0.051, 0.072, 0.085, 0.092, 0.094, 0.093, 0.089, 0.081, 0.068, 0.068, 0.068, 0.068, 0.068, 0.068, 0.068, 0.068, 0.068, 0.068, 0.077, 0.084, 0.088]
  ]
};
/* 2.4.41 — SUMMER_BODY: Summer's own radius profile, measured from HER
   mesh the same way (per-height, per-angle max radius of torso/leg verts
   around her own axis). Her baked figure wears a flared dress to mid-
   thigh — the profile is wide (max radius ~0.16) down to y 0.40 and
   drops to bare legs (~0.10) below y 0.38, so a skirt built on it is
   full at the waist and encloses her baked dress instead of letting it
   poke through; a gown reads as a ballgown, a skater skirt as a full
   flare. Her axis is centred (cx -0.001, cz -0.002). Until 2.4.41 her
   thirteen dresses had NO skirt in their spec at all (see
   applySummerWardrobe), so the 3D figure could only ever show a leg
   repaint — a dark dress repainted her legs near-black, which is
   exactly the "tight black pants" Tony reported. */
export const SUMMER_BODY = {
  cx: -0.001, cz: -0.002,
  ys: [0.6, 0.58, 0.56, 0.54, 0.52, 0.5, 0.48, 0.46, 0.44, 0.42, 0.4, 0.38, 0.36, 0.34, 0.32, 0.3],
  r: [
    [0.148, 0.132, 0.128, 0.128, 0.129, 0.129, 0.129, 0.129, 0.130, 0.130, 0.130, 0.130, 0.131, 0.131, 0.131, 0.132, 0.132, 0.132, 0.132, 0.133, 0.133, 0.133, 0.133, 0.134, 0.134, 0.134, 0.134, 0.135, 0.135, 0.135, 0.136, 0.149],
    [0.149, 0.132, 0.128, 0.127, 0.124, 0.122, 0.111, 0.101, 0.090, 0.098, 0.104, 0.110, 0.116, 0.116, 0.132, 0.143, 0.143, 0.141, 0.136, 0.127, 0.121, 0.117, 0.113, 0.117, 0.118, 0.118, 0.117, 0.118, 0.120, 0.122, 0.138, 0.150],
    [0.150, 0.133, 0.127, 0.127, 0.126, 0.124, 0.116, 0.100, 0.092, 0.101, 0.118, 0.124, 0.124, 0.116, 0.132, 0.144, 0.144, 0.142, 0.136, 0.127, 0.124, 0.120, 0.116, 0.118, 0.119, 0.119, 0.117, 0.118, 0.120, 0.123, 0.140, 0.151],
    [0.151, 0.134, 0.127, 0.127, 0.127, 0.126, 0.118, 0.102, 0.094, 0.103, 0.120, 0.126, 0.125, 0.118, 0.134, 0.145, 0.145, 0.143, 0.137, 0.128, 0.126, 0.124, 0.118, 0.119, 0.120, 0.119, 0.117, 0.120, 0.121, 0.125, 0.143, 0.152],
    [0.152, 0.136, 0.127, 0.129, 0.129, 0.128, 0.119, 0.104, 0.096, 0.106, 0.122, 0.128, 0.127, 0.120, 0.135, 0.147, 0.147, 0.144, 0.139, 0.129, 0.127, 0.124, 0.118, 0.119, 0.120, 0.119, 0.116, 0.121, 0.123, 0.128, 0.145, 0.153],
    [0.153, 0.137, 0.128, 0.131, 0.131, 0.130, 0.121, 0.106, 0.098, 0.107, 0.124, 0.130, 0.129, 0.122, 0.138, 0.149, 0.149, 0.146, 0.141, 0.130, 0.127, 0.124, 0.116, 0.119, 0.119, 0.119, 0.115, 0.122, 0.124, 0.129, 0.147, 0.155],
    [0.154, 0.139, 0.128, 0.133, 0.133, 0.132, 0.123, 0.108, 0.100, 0.109, 0.126, 0.132, 0.131, 0.125, 0.140, 0.151, 0.150, 0.148, 0.141, 0.130, 0.127, 0.124, 0.114, 0.119, 0.119, 0.117, 0.116, 0.123, 0.124, 0.129, 0.148, 0.156],
    [0.156, 0.141, 0.129, 0.134, 0.135, 0.134, 0.124, 0.109, 0.102, 0.111, 0.128, 0.133, 0.133, 0.127, 0.143, 0.153, 0.152, 0.149, 0.141, 0.130, 0.127, 0.124, 0.113, 0.119, 0.119, 0.116, 0.118, 0.125, 0.125, 0.129, 0.149, 0.158],
    [0.157, 0.143, 0.130, 0.136, 0.138, 0.136, 0.126, 0.111, 0.103, 0.113, 0.130, 0.135, 0.135, 0.129, 0.145, 0.155, 0.154, 0.151, 0.142, 0.130, 0.128, 0.123, 0.113, 0.118, 0.118, 0.115, 0.119, 0.126, 0.126, 0.128, 0.152, 0.159],
    [0.159, 0.144, 0.131, 0.137, 0.139, 0.137, 0.126, 0.112, 0.104, 0.114, 0.131, 0.136, 0.135, 0.130, 0.146, 0.155, 0.155, 0.152, 0.143, 0.131, 0.128, 0.123, 0.114, 0.118, 0.118, 0.116, 0.119, 0.126, 0.126, 0.130, 0.154, 0.160],
    [0.159, 0.144, 0.131, 0.136, 0.138, 0.052, 0.031, 0.035, 0.039, 0.043, 0.047, 0.050, 0.068, 0.127, 0.146, 0.155, 0.155, 0.152, 0.143, 0.131, 0.127, 0.122, 0.114, 0.117, 0.117, 0.116, 0.119, 0.125, 0.126, 0.130, 0.154, 0.160],
    [0.103, 0.098, 0.091, 0.082, 0.068, 0.051, 0.050, 0.050, 0.049, 0.049, 0.048, 0.048, 0.068, 0.083, 0.093, 0.100, 0.105, 0.107, 0.107, 0.104, 0.097, 0.070, 0.062, 0.053, 0.045, 0.036, 0.028, 0.074, 0.096, 0.103, 0.105, 0.105],
    [0.100, 0.095, 0.090, 0.081, 0.068, 0.044, 0.047, 0.051, 0.054, 0.058, 0.061, 0.065, 0.068, 0.083, 0.091, 0.097, 0.102, 0.103, 0.103, 0.101, 0.092, 0.088, 0.084, 0.080, 0.077, 0.073, 0.069, 0.065, 0.091, 0.100, 0.101, 0.101],
    [0.097, 0.093, 0.088, 0.080, 0.067, 0.066, 0.066, 0.066, 0.066, 0.066, 0.066, 0.066, 0.066, 0.082, 0.090, 0.095, 0.099, 0.100, 0.100, 0.097, 0.085, 0.085, 0.085, 0.085, 0.085, 0.085, 0.085, 0.085, 0.085, 0.096, 0.098, 0.098],
    [0.094, 0.092, 0.086, 0.078, 0.059, 0.059, 0.059, 0.059, 0.059, 0.058, 0.058, 0.058, 0.078, 0.088, 0.094, 0.096, 0.097, 0.097, 0.091, 0.075, 0.075, 0.075, 0.075, 0.075, 0.075, 0.075, 0.075, 0.075, 0.090, 0.095, 0.096],
    [0.093, 0.093, 0.087, 0.078, 0.054, 0.054, 0.053, 0.053, 0.052, 0.052, 0.052, 0.051, 0.051, 0.079, 0.089, 0.095, 0.095, 0.094, 0.091, 0.082, 0.065, 0.065, 0.065, 0.065, 0.065, 0.066, 0.066, 0.066, 0.066, 0.081, 0.090, 0.092]
  ]
};
export const hasOutfit3D = (name) => Object.prototype.hasOwnProperty.call(OUTFIT_3D, name);

/* 2.4.84: piece-by-piece undress. Stage 0 = dressed as picked.
   Stage 1 = her top is off — she is in her black lace lingerie top
   with the outfit's own bottom still on. Stage 2 = the floor: the
   full black lace lingerie set, exactly the base look. The floor
   never goes below the lingerie set. Bikini flag drops at stage 1+
   (the lingerie top is not a bikini top); a skirt stays with the
   bottom at stage 1 and goes at stage 2. */
export function undressSpec(spec, stage) {
  if (!spec || !stage) return spec;
  const base = OUTFIT_3D.lingerie_black_lace;
  if (!base) return spec;
  if (stage >= 2) return base;
  const merged = Object.assign({}, spec, { top: base.top });
  delete merged.bikini;
  return merged;
}

/* -------------------------------------------------------------- top cuts
   2.4.88: Tony — "Her top always looks like that color changes
   mostly but always same top" / "Top always stay the same look".
   The repaint only recoloured the baked tank top, so every outfit
   wore the same silhouette. Now every outfit gets a CUT — neckline,
   sleeves, hem, front detail — shaped in body space from the
   topshape overlay (per-texel body coords baked from her real
   geometry by work/gen-2.4.88-topshape.py): a corset reads as a
   corset, a halter as a halter, off-shoulder bares her shoulders,
   a crop shows her midriff, long sleeves vs straps vs strapless
   are different silhouettes front and side. Cuts are derived from
   each outfit's name + fabric kind (its picture's shape), with a
   deterministic per-outfit variation so two outfits of the same
   kind do not read as the same top in different colours. */
const cutHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); };
const CUT_OVERRIDES = {
  // picture-described shapes (wardrobe comments / names)
  top_crop_goth:        { neck: "strapless", sleeve: "none", hem: "crop", detail: "trim" },
  top_offshoulder:      { neck: "offshoulder", sleeve: "long", hem: "fitted", detail: "plain" },
  top_mesh_goth:        { neck: "scoop", sleeve: "mesh", hem: "fitted", detail: "plain" },
  burgundy_lace_halter: { neck: "halter", sleeve: "none", hem: "fitted", detail: "trim" },
  lingerie_black_lace:  { neck: "sweetheart", sleeve: "straps", hem: "fitted", detail: "laceup" },
  goth_corset:          { neck: "sweetheart", sleeve: "none", hem: "fitted", detail: "laceup" },
  violet_corset_gown:   { neck: "strapless", sleeve: "none", hem: "fitted", detail: "laceup" },
  wednesday_addams:     { neck: "highneck", sleeve: "long", hem: "fitted", detail: "collar" },
  ghost_hunter:         { neck: "vneck", sleeve: "long", hem: "fitted", detail: "zip" },
  leather_jacket_shorts:{ neck: "vneck", sleeve: "long", hem: "fitted", detail: "zip" },
  vampire_gown:         { neck: "sweetheart", sleeve: "long", hem: "fitted", detail: "trim" },
  witch_moon:           { neck: "scoop", sleeve: "bell", hem: "fitted", detail: "trim" },
  lounge_satin:         { neck: "vneck", sleeve: "long", hem: "long", detail: "buttons" },
  gold_trim_satin:      { neck: "vneck", sleeve: "long", hem: "long", detail: "buttons" },
  dark_hoodie:          { neck: "highneck", sleeve: "long", hem: "long", detail: "hood" },
  crimson_emo_hoodie:   { neck: "highneck", sleeve: "long", hem: "long", detail: "hood" },
  lil_peep_hoodie_pink: { neck: "highneck", sleeve: "long", hem: "long", detail: "hood" },
  lil_peep_hoodie_black:{ neck: "highneck", sleeve: "long", hem: "long", detail: "hood" },
  lil_peep_hoodie_wings:{ neck: "highneck", sleeve: "long", hem: "long", detail: "hood" },
  pastel_goth:          { neck: "vneck", sleeve: "long", hem: "long", detail: "buttons" },
  lilac_pastel_goth:    { neck: "vneck", sleeve: "long", hem: "long", detail: "buttons" },
  yuna_cardigan:        { neck: "vneck", sleeve: "long", hem: "long", detail: "buttons" },
  grunge_flannel:       { neck: "crew", sleeve: "long", hem: "long", detail: "buttons" },
  purple_grunge_flannel:{ neck: "crew", sleeve: "long", hem: "long", detail: "buttons" },
  cozy_knit:            { neck: "crew", sleeve: "long", hem: "long", detail: "plain" },
  oxblood_knit:         { neck: "scoop", sleeve: "long", hem: "long", detail: "plain" },
  goth_velvet_dress:    { neck: "sweetheart", sleeve: "none", hem: "fitted", detail: "trim" },
  burgundy_dress:       { neck: "scoop", sleeve: "cap", hem: "fitted", detail: "trim" },
  violet_velvet_dress:  { neck: "offshoulder", sleeve: "long", hem: "fitted", detail: "trim" },
  midnight_plum_dress:  { neck: "straps", sleeve: "none", hem: "fitted", detail: "plain" },
  streetwear:           { neck: "crew", sleeve: "short", hem: "fitted", detail: "plain" },
  violet_rose_streetwear:{ neck: "scoop", sleeve: "short", hem: "crop", detail: "plain" },
  shorts_denim_cutoff:  { neck: "scoop", sleeve: "none", hem: "crop", detail: "plain" },
  "black-top":          { neck: "crew", sleeve: "short", hem: "fitted", detail: "plain" }
};
export function topCutFor(id, spec) {
  if (!spec || spec.bikini) return null;
  if (id && CUT_OVERRIDES[id]) return CUT_OVERRIDES[id];
  const kind = (spec.top && spec.top[1]) || "solid";
  const name = String(id || "");
  const h = cutHash(name || kind);
  const pick = (arr, salt) => arr[(h >>> (salt || 0)) % arr.length];
  const has = (re) => re.test(name);
  // name keywords win — they carry the picture's shape
  if (has(/halter/)) return { neck: "halter", sleeve: "none", hem: pick(["fitted", "crop"], 3), detail: pick(["trim", "plain"], 5) };
  if (has(/offshoulder|off_shoulder/)) return { neck: "offshoulder", sleeve: pick(["long", "short"], 3), hem: "fitted", detail: "plain" };
  if (has(/oneshoulder|one_shoulder|asym/)) return { neck: "oneshoulder", sleeve: pick(["none", "long"], 3), hem: "fitted", detail: "plain" };
  if (has(/tube|strapless|bandeau/)) return { neck: "strapless", sleeve: "none", hem: pick(["crop", "fitted"], 3), detail: "trim" };
  if (has(/hoodie|hood/)) return { neck: "highneck", sleeve: "long", hem: "long", detail: "hood" };
  if (has(/zip|jacket|coat/)) return { neck: "vneck", sleeve: "long", hem: "fitted", detail: "zip" };
  if (has(/mesh|sheer/)) return { neck: pick(["scoop", "vneck"], 3), sleeve: "mesh", hem: pick(["fitted", "crop"], 5), detail: "plain" };
  if (has(/crop/)) return { neck: pick(["scoop", "straps", "crew"], 3), sleeve: pick(["none", "short", "cap"], 5), hem: "crop", detail: pick(["plain", "trim"], 7) };
  if (has(/tank|cami/)) return { neck: pick(["scoop", "straps"], 3), sleeve: "none", hem: pick(["fitted", "crop"], 5), detail: "plain" };
  if (has(/bustier|corset/)) return { neck: pick(["sweetheart", "strapless"], 3), sleeve: "none", hem: "fitted", detail: "laceup" };
  if (has(/cardigan/)) return { neck: "vneck", sleeve: "long", hem: "long", detail: "buttons" };
  if (has(/flannel|shirt/)) return { neck: "crew", sleeve: "long", hem: "long", detail: "buttons" };
  if (has(/sweater|knit/)) return { neck: pick(["crew", "highneck", "scoop"], 3), sleeve: "long", hem: pick(["long", "fitted"], 5), detail: "plain" };
  if (has(/tee|shirt/)) return { neck: pick(["crew", "scoop", "vneck"], 3), sleeve: pick(["short", "cap"], 5), hem: pick(["fitted", "crop"], 7), detail: "plain" };
  if (has(/gown|dress/)) return { neck: pick(["sweetheart", "scoop", "offshoulder", "straps", "vneck"], 3), sleeve: pick(["none", "cap", "long", "mesh"], 5), hem: "fitted", detail: pick(["trim", "plain", "laceup"], 7) };
  // fabric-kind shapes, varied per outfit so same-kind tops differ
  switch (kind) {
    case "corset": return { neck: pick(["sweetheart", "strapless"], 3), sleeve: "none", hem: "fitted", detail: "laceup" };
    case "cardigan": return { neck: "vneck", sleeve: "long", hem: "long", detail: "buttons" };
    case "graphicSkull": case "graphicRose": case "graphicMoon": case "graphicWings": case "graphicPaw": case "graphicStar": case "butterfly": case "bows":
      return { neck: pick(["crew", "scoop", "vneck", "square"], 3), sleeve: pick(["short", "cap", "none"], 5), hem: pick(["fitted", "crop", "long"], 7), detail: "plain" };
    case "knit": return { neck: pick(["crew", "highneck", "scoop"], 3), sleeve: "long", hem: pick(["long", "fitted"], 5), detail: "plain" };
    case "plaid": return { neck: "crew", sleeve: "long", hem: "long", detail: "buttons" };
    case "leather": return { neck: "vneck", sleeve: "long", hem: "fitted", detail: "zip" };
    case "piping": return { neck: "vneck", sleeve: "long", hem: "long", detail: "buttons" };
    case "fishnet": return { neck: pick(["scoop", "vneck"], 3), sleeve: "mesh", hem: pick(["fitted", "crop"], 5), detail: "plain" };
    case "lace": return { neck: pick(["halter", "scoop", "straps", "sweetheart", "vneck"], 3), sleeve: pick(["none", "mesh", "cap"], 5), hem: pick(["fitted", "crop"], 7), detail: pick(["trim", "laceup", "plain"], 9) };
    case "velvet": case "velvetTrim": return { neck: pick(["sweetheart", "scoop", "offshoulder", "straps", "square"], 3), sleeve: pick(["none", "cap", "long", "bell"], 5), hem: "fitted", detail: pick(["trim", "plain"], 7) };
    case "satin": return { neck: pick(["scoop", "straps", "vneck"], 3), sleeve: pick(["none", "cap"], 5), hem: pick(["fitted", "crop"], 7), detail: "plain" };
    case "sequin": return { neck: pick(["straps", "sweetheart", "halter"], 3), sleeve: "none", hem: pick(["fitted", "crop"], 5), detail: "trim" };
    case "tattered": return { neck: pick(["scoop", "vneck"], 3), sleeve: pick(["short", "none", "long"], 5), hem: pick(["fitted", "long"], 7), detail: pick(["cutout", "plain"], 9) };
    case "chestRose": case "roses": case "moons": return { neck: pick(["crew", "scoop"], 3), sleeve: pick(["short", "none"], 5), hem: pick(["fitted", "crop"], 7), detail: "plain" };
    default: return { neck: pick(["scoop", "crew", "vneck", "square", "straps"], 3), sleeve: pick(["none", "short", "cap", "long"], 5), hem: pick(["fitted", "crop", "long"], 7), detail: pick(["plain", "trim", "buttons"], 9) };
  }
}
/* Body-space neckline edge: fabric exists at (bx, by) when by is at
   or below the edge (front), with halter/strap exceptions. Landmarks
   (model units): waist 0.0, bust centre 0.285, bust top ~0.38,
   shoulder ~0.47, neck base ~0.52. */
const gauss = (v, s) => Math.exp(-(v * v) / (s * s));
function neckEdgeFront(neck, bx) {
  const ax = Math.abs(bx);
  switch (neck) {
    case "crew": return 0.475 - 0.02 * gauss(bx, 0.05);
    case "scoop": return 0.465 - 0.085 * gauss(bx, 0.055);
    case "vneck": return 0.48 - 0.13 * gauss(bx, 0.04);
    case "deepv": return 0.48 - 0.19 * gauss(bx, 0.028);
    case "sweetheart": return 0.375 + 0.03 * gauss(ax - 0.052, 0.03) - 0.015 * gauss(bx, 0.02);
    case "strapless": case "straps": return 0.37;
    case "offshoulder": return 0.385;
    case "highneck": return 0.545;
    case "square": return ax < 0.07 ? 0.40 : 0.475;
    case "oneshoulder": { const t = Math.max(0, Math.min(1, (bx + 0.07) / 0.14)); return 0.37 + 0.10 * t * t * (3 - 2 * t); }
    case "halter": return 0.50; // width test handles the shape
    default: return 0.465 - 0.085 * gauss(bx, 0.055);
  }
}
function neckEdgeBack(neck, bx) {
  const ax = Math.abs(bx);
  switch (neck) {
    case "crew": return 0.48;
    case "scoop": return 0.42;
    case "vneck": return 0.40;
    case "deepv": return 0.38;
    case "sweetheart": case "strapless": case "straps": return 0.37;
    case "offshoulder": return 0.385;
    case "highneck": return 0.545;
    case "square": return ax < 0.07 ? 0.44 : 0.48;
    case "oneshoulder": { const t = Math.max(0, Math.min(1, (bx + 0.07) / 0.14)); return 0.37 + 0.10 * t * t * (3 - 2 * t); }
    case "halter": return 0.32; // open back below the neck band
    default: return 0.42;
  }
}
function strapAt(bx, by, side) {
  // spaghetti strap: a narrow band over the shoulder line
  const cx = side > 0 ? 0.055 : -0.055;
  return Math.abs(bx - cx) < 0.011 && by >= 0.36 && by <= 0.505;
}
/* Returns "fabric" | "skin" | "trim" for a torso/neck texel, plus a
   shade multiplier in out[1]. zone: 40 front, 80 back, 120 side,
   240 neck. */
export function topCutAt(cut, bx, by, zone, out) {
  out[1] = 1;
  const ax = Math.abs(bx);
  if (zone === 240) {
    if (cut.neck === "highneck") return by <= 0.545 ? "fabric" : "skin";
    if (cut.neck === "halter" && ax < 0.045 && by >= 0.495 && by <= 0.555) return "fabric"; // neck band
    return "skin";
  }
  const front = zone !== 80;
  let edge = front ? neckEdgeFront(cut.neck, bx) : neckEdgeBack(cut.neck, bx);
  if (zone === 120) edge = Math.max(edge, neckEdgeBack(cut.neck, bx));
  let fabric = by <= edge;
  if (cut.neck === "halter" && front) {
    const halfW = 0.028 + Math.max(0, 0.50 - by) * 0.28;
    fabric = by <= 0.50 && ax < halfW;
    if (by > 0.495 && ax < 0.045) fabric = true;
  }
  if (cut.neck === "straps" && (strapAt(bx, by, 1) || strapAt(bx, by, -1))) fabric = true;
  if (cut.neck === "oneshoulder" && strapAt(bx, by, 1)) fabric = true;
  if (cut.sleeve === "straps" && (strapAt(bx, by, 1) || strapAt(bx, by, -1))) fabric = true;
  if (!fabric) {
    // soft shadow on the skin just above the fabric edge
    if (by - edge < 0.014) out[1] = 0.93;
    return "skin";
  }
  if (edge - by < 0.009 && edge - by >= 0 && cut.neck !== "highneck") return "trim"; // straps/bands above the edge stay fabric
  if (cut.hem === "crop" && by < 0.15) return "skin";
  if (cut.hem === "layered" && by >= 0.05 && by < 0.085) out[1] = 0.82;
  return "fabric";
}
export function sleeveAt(cut, bx, by, out) {
  // arm progress: 0 at the shoulder (y~0.47), 1 at the wrist (y~-0.33)
  const p = (0.47 - by) / 0.80;
  out[1] = 1;
  let cover = -1;
  switch (cut.sleeve) {
    case "cap": cover = 0.18; break;
    case "short": cover = 0.38; break;
    case "threequarter": cover = 0.72; break;
    case "long": case "mesh": cover = 0.97; break;
    case "bell": cover = 0.55; break;
    case "puff": cover = 0.30; break;
    default: return "skin";
  }
  if (cut.neck === "offshoulder" && p < 0.10) return "skin"; // bare shoulder cap
  if (p > cover) return "skin";
  if (cover - p < 0.03) return "trim"; // cuff band
  if (cut.sleeve === "bell" && p > 0.38) out[1] = 1.06 + 0.10 * Math.sin(by * 40); // flared cuff light
  if (cut.sleeve === "puff") out[1] = 1.05 + 0.12 * Math.sin(p * Math.PI); // puffed shoulder light
  return "fabric";
}
/* Front details painted over the fabric: lace-up column, buttons,
   zip, cutout, chain, bow, collar, hood strings, ruffle edge.
   Returns true when the texel is claimed (colour written to out). */
export function topDetailAt(cut, bx, by, base, alt, out) {
  const ax = Math.abs(bx);
  const d = cut.detail;
  if (d === "cutout") {
    const e = (bx / 0.030) ** 2 + ((by - 0.30) / 0.045) ** 2;
    if (e < 1) { out[0] = -1; return true; } // skin cutout
    if (e < 1.35) { out[0] = alt[0]; out[1] = alt[1]; out[2] = alt[2]; out[3] = 1.2; return true; }
    return false;
  }
  if (d === "laceup") {
    if (ax < 0.020 && by > 0.10 && by < 0.36) {
      const diag = ((by * 26 + (bx > 0 ? 1 : -1) * bx * 26) % 1 + 1) % 1;
      if (diag < 0.32) { out[0] = alt[0]; out[1] = alt[1]; out[2] = alt[2]; out[3] = 1.25; return true; }
      out[0] = base[0] * 0.55; out[1] = base[1] * 0.55; out[2] = base[2] * 0.55; out[3] = 0.8; return true;
    }
    if (Math.abs(ax - 0.024) < 0.004 && by > 0.10 && by < 0.36 && ((by * 26) % 1) < 0.3) { out[0] = 196; out[1] = 196; out[2] = 202; out[3] = 1.5; return true; } // eyelets
    return false;
  }
  if (d === "buttons") {
    if (Math.abs(ax - 0.013) < 0.0025 && by > 0.06 && by < 0.44) { out[0] = base[0] * 0.6; out[1] = base[1] * 0.6; out[2] = base[2] * 0.6; out[3] = 0.85; return true; } // placket
    if (ax < 0.008 && by > 0.06 && by < 0.44) {
      const f = (by * 20) % 1;
      if (f < 0.22) { out[0] = 30; out[1] = 26; out[2] = 32; out[3] = 1.3; return true; } // button
    }
    return false;
  }
  if (d === "zip") {
    if (ax < 0.005 && by > 0.06 && by < 0.46) { out[0] = 170; out[1] = 170; out[2] = 178; out[3] = ((by * 60) % 1) < 0.5 ? 1.4 : 0.9; return true; }
    if (Math.abs(ax - 0.010) < 0.0025 && by > 0.06 && by < 0.46) { out[0] = base[0] * 0.6; out[1] = base[1] * 0.6; out[2] = base[2] * 0.6; out[3] = 0.85; return true; }
    return false;
  }
  if (d === "chain") {
    const cy = 0.415 - 0.05 * gauss(bx, 0.07);
    if (Math.abs(by - cy) < 0.006 && ax < 0.11 && ((bx * 90) % 1 + 1) % 1 < 0.55) { out[0] = 200; out[1] = 200; out[2] = 208; out[3] = 1.45; return true; }
    return false;
  }
  if (d === "bow") {
    const e1 = ((bx + 0.028) / 0.026) ** 2 + ((by - 0.40) / 0.016) ** 2;
    const e2 = ((bx - 0.028) / 0.026) ** 2 + ((by - 0.40) / 0.016) ** 2;
    if (e1 < 1 || e2 < 1 || (ax < 0.008 && Math.abs(by - 0.40) < 0.010)) { out[0] = alt[0]; out[1] = alt[1]; out[2] = alt[2]; out[3] = 1.2; return true; }
    return false;
  }
  if (d === "collar") {
    if (by > 0.42 && by < 0.50 && ax < 0.075 && ax > 0.012) { out[0] = alt[0]; out[1] = alt[1]; out[2] = alt[2]; out[3] = 1.1; return true; } // collar wings
    return false;
  }
  if (d === "hood") {
    if (Math.abs(ax - 0.030) < 0.004 && by > 0.30 && by < 0.45) { out[0] = alt[0]; out[1] = alt[1]; out[2] = alt[2]; out[3] = 1.2; return true; } // drawstrings
    return false;
  }
  if (d === "ruffle") {
    const edge = neckEdgeFront(cut.neck, bx);
    if (edge - by >= 0.009 && edge - by < 0.026 && Math.sin(bx * 160) > 0) { out[0] = alt[0]; out[1] = alt[1]; out[2] = alt[2]; out[3] = 1.15; return true; }
    return false;
  }
  return false;
}

/* -------------------------------------------------------------- texture */
let maskCache = new Map();
async function loadMask(url) {
  // 2.4.31: the mask used to be cached in ONE slot, so the first mask
  // loaded (hers) was silently reused for every later repaint — a guest
  // repaint would have worn Aimmianna's mask. Cache per URL instead.
  if (maskCache.has(url)) return maskCache.get(url);
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const data = { w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data };
  maskCache.set(url, data);
  return data;
}
/* 2.4.45: the design overlay. The repaint paints in texture (UV)
   space, where the torso is shattered into dozens of tiny atlas
   islands - so a "centre lacing column" or "one rose on the chest"
   cannot be drawn from texture x/y alone. The overlay is a 1024x1024
   RGBA region map baked from the real model geometry by
   work/gen-2.4.45-overlays.py (one per figure: corset-overlay.png for
   her, corset-overlay-summer.png for Summer; Autumn and Tony have no
   overlay - their outfits need none). Channels:
     R: lacing column (255 strand, 128 eyelet, 80 column recess)
     G: bodice (255 bust trim, 190 cardigan bow, 128 waist belt,
        64 cardigan dress panel)
     B: accents (255 rose petals / lace crossing, 190 piping edge,
        128 rose centre)
     A: thigh-high stocking (255 stocking, 128 lace band at the top)
   The values are exact region codes, never colours: pattern() maps
   each code to the outfit's own colours. When no overlay is loaded
   (ov all zero) every overlay kind falls back to its plain base
   colour - a missing overlay file must never break a repaint. */
let overlayCache = new Map();
async function loadOverlay(url) {
  if (!url) return null;
  if (overlayCache.has(url)) return overlayCache.get(url);
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const data = { w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data };
  overlayCache.set(url, data);
  return data;
}
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function pattern(kind, x, y, base, alt, out, ov) {
  // returns [r,g,b] multipliers / colors written to out, plus shine factor
  // ov is the 2.4.45 design overlay at this texel ([r,g,b,a] region
  // codes, see above); all-zero when no overlay is loaded.
  ov = ov || [0, 0, 0, 0];
  let c = base, shine = 1;
  // 2.4.83: set when this texel is bare skin (swimsuit/shorts legs
  // below the garment, thigh-high bare leg, bikini-brief outside).
  // Bare skin must never take the fabric detail below — Tony's
  // screenshot showed the dashed stitch rows/columns drawn all over
  // her legs on every bikini because the detail block only exempted
  // kind "skin", not skin texels of clothing kinds.
  let onSkin = false;
  switch (kind) {
    case "plaid": {
      const a = (x % 48) < 14, b = (y % 48) < 14, thin = (x % 48) === 30 || (y % 48) === 30;
      c = a && b ? alt : a || b ? mix(base, alt, 0.55) : base;
      if (thin) c = mix(c, [235, 225, 210], 0.35);
      break;
    }
    case "fishnet": c = ((x + y) % 11 < 2 || (x - y + 4096) % 11 < 2) ? alt : base; break;
    case "stripes": c = ((y >> 3) & 1) ? alt : base; break;
    case "check": c = (((x >> 4) + (y >> 4)) & 1) ? alt : base; break;
    case "lace": {
      // 2.4.72: real lace, not dots — a diamond mesh with scalloped
      // flowers and strong contrast so the lace reads at phone size.
      // 2.4.87: finer, richer lace like the pictures — a second,
      // smaller mesh inside the diamonds, petal shading on each
      // flower (light centre, dark rim), tiny picot dots where the
      // mesh crosses, and a scalloped edge row so hems read as
      // scalloped lace, not a straight cut.
      const dx = ((x % 18) + 18) % 18, dy = ((y % 18) + 18) % 18;
      const meshLine = Math.abs(dx - dy) < 2 || Math.abs(dx + dy - 18) < 2;
      const fineMesh = Math.abs(dx - dy) === 4 || Math.abs(dx + dy - 18) === 4;
      const fd = (dx - 9) ** 2 + (dy - 9) ** 2;
      const flower = fd < 14;
      const hole = fd < 4;
      const picot = ((x % 9) === 4 && (y % 9) === 4);
      const scallop = (y % 36) >= 33 && Math.sin(x * 0.55) > 0.2;
      if (hole) { c = mix(base, [0, 0, 0], 0.6); shine = 0.65; }
      else if (flower) { const t = Math.max(0, 1 - fd / 14); c = mix(alt, [255, 255, 255], 0.28 * t); shine = 1.1 + 0.25 * t; }
      else if (meshLine) { c = alt; shine = 1.18; }
      else if (picot) { c = mix(alt, [255, 255, 255], 0.35); shine = 1.3; }
      else if (fineMesh) { c = mix(base, alt, 0.5); shine = 1.0; }
      else if (scallop) { c = mix(base, alt, 0.65); shine = 1.12; }
      else { c = mix(base, alt, 0.2); shine = 0.88; }
      break;
    }
    case "knit": shine = 0.82 + 0.2 * Math.abs(Math.sin(x * 0.9)) + 0.15 * Math.abs(Math.sin(y * 1.3)); break;
    case "velvet": shine = 0.85 + 0.25 * hash(x >> 1, y >> 1); break;
    case "satin": shine = 1.15 + 0.25 * Math.sin((x + y) * 0.05); break;
    case "leather": shine = 1.05 + 0.2 * Math.sin(x * 0.04) * Math.sin(y * 0.05); break;
    case "fuzzy": shine = 0.7 + 0.6 * hash(x, y); break;
    case "cargo": shine = (y % 64) < 2 ? 0.6 : 1; break;
    case "ripped": { const r = hash(x >> 4, y >> 3); if (r > 0.95 && ((x & 15) > 3) && ((y & 7) > 1)) { out[3] = 1; return; } shine = 0.85 + 0.3 * hash(x >> 2, y); if (r > 0.9) shine *= ((x + y) % 3 === 0) ? 1.35 : 0.72; else if (r > 0.84 && (x % 5) === 0) shine *= 1.22; break; } // 2.4.89: frayed pale threads + shadowed torn edges around each hole
    case "corset": {
      // 2.4.45: the old code painted a red grid everywhere
      // (x%24 / y%18) - that was the "no design like the picture"
      // bug Tony reported. The picture is black velvet with a centre
      // lacing column (criss-cross laces + eyelets), lace trim at the
      // bust, and a waistband - all read from the geometry overlay,
      // never from texture x/y. The red accent lives only in the
      // skirt underlayer (the skirt spec), never on the corset.
      shine = 0.85 + 0.25 * hash(x >> 1, y >> 1);
      // 2.4.87: richer corsetry like the pictures — scalloped bust
      // trim, a stitched waistband with a metal buckle where the
      // lacing column crosses it, shadowed lace strands, eyelets
      // with a bright rim, and soft boning-panel shading either
      // side of the column so the bodice reads as panels, not a
      // flat tube.
      if (ov[1] >= 200) { c = [58, 52, 60]; shine = Math.sin(x * 0.5) > 0.3 ? 1.22 : 0.98; } // scalloped bust lace trim
      else if (ov[1] >= 110 && ov[1] < 150) {
        if (ov[0] > 0) { c = [168, 158, 120]; shine = 1.45; } // buckle where column meets band
        else { c = mix(base, [200, 200, 200], 0.18); shine = ((y % 6) < 2 && (x % 7) < 4) ? 0.8 : 1.15; } // waistband + stitch dashes
      }
      // Crossing: only ON the lacing column (R>0). The overlay's B
      // channel is shared: the rose disc (chestRose) is also B=255
      // but has R=0, so without this gate the corset grows a grey
      // rose-disc ring on the left chest (seen in the 2.4.45 render).
      else if (ov[2] >= 200 && ov[0] > 0) { c = [70, 63, 72]; shine = 1.28; } // lace crossing, lit
      else if (ov[0] >= 200) { c = [40, 36, 42]; shine = 1.1; } // lace strand
      else if (ov[0] >= 100) { c = hash(x, y) > 0.5 ? [196, 196, 202] : [120, 120, 126]; shine = 1.5; } // eyelet, bright rim
      else if (ov[0] > 0) { c = mix(base, [0, 0, 0], 0.4); shine = 0.8; } // column recess, deeper
      else { c = base; shine *= 0.96 + 0.08 * Math.abs(Math.sin(x * 0.05)); } // boning panel shading
      break;
    }
    case "chestRose": {
      // 2.4.45: one rose on the chest (streetwear, violet_rose_
      // streetwear). The old "roses" kind scattered blobs everywhere;
      // the overlay holds a single rose disc and alt is its colour.
      // The B channel is shared with the corset's lace crossings,
      // which are also B=255 but sit ON the lacing column (R>0) -
      // so a petal is only a petal off the column (R<50), or the
      // rose grows a dotted red line down the centre of the tee
      // (seen in the 2.4.45 render) and onto the pants via spillover.
      if (ov[2] >= 200 && ov[0] < 50) { c = alt; shine = 1.05; } // petals
      else if (ov[2] >= 110 && ov[2] < 150 && ov[0] < 50) { c = mix(alt, [0, 0, 0], 0.45); } // dark centre
      else { c = base; shine = 0.95 + 0.1 * hash(x >> 1, y >> 1); }
      break;
    }
    case "thighhigh": {
      // 2.4.45: thigh-high stockings (goth_velvet_dress). Overlay A
      // marks the stocking; everywhere else the leg is bare skin.
      // Spec is ["skin", "thighhigh", alt]: base is SKIN, alt is the
      // stocking colour. A=128 is the lace band at the stocking top.
      if (ov[3] >= 200) { c = alt; shine = 0.9 + 0.2 * hash(x >> 1, y >> 1); }
      else if (ov[3] >= 100) { c = mix(alt, [220, 220, 220], 0.25); shine = 1.05; }
      else { c = SKIN; onSkin = true; }
      break;
    }
    case "velvetTrim": {
      // 2.4.45: velvet with a lace trim at the bust (Summer's
      // crimson_princess). Overlay G marks the trim band; alt is the
      // trim colour. Without an overlay it is plain velvet.
      shine = 0.85 + 0.25 * hash(x >> 1, y >> 1);
      if (ov[1] >= 200) { c = alt; shine = 1.1; }
      else c = base;
      break;
    }
    case "sequin": {
      // 2.4.45: scattered star sequins on velvet (Summer's
      // starlight_goth, lilac_moonlight). Small bright dots; alt is
      // the sequin colour. The old code painted these plain velvet.
      const r = hash(x >> 5, y >> 5), dx = (x & 31) - 16, dy = (y & 31) - 16;
      if (r > 0.85 && dx * dx + dy * dy < 25) { c = alt; shine = 1.5; }
      else { c = base; shine = 0.85 + 0.25 * hash(x >> 1, y >> 1); }
      break;
    }
    case "cardigan": {
      // 2.4.45: open cardigan over a dress (pastel_goth, lilac_pastel_
      // goth). Overlay G marks the black dress panel (64) with a
      // column of bows (190, in the cardigan's own colour) and the
      // lace trim (255). base is the cardigan colour, alt the panel.
      if (ov[1] >= 170 && ov[1] < 220) { c = base; shine = 1.1; } // bow
      else if (ov[1] >= 50 && ov[1] < 100) { c = alt; shine = 0.9; } // dress panel
      else if (ov[1] >= 200) { c = [238, 228, 232]; shine = 1.1; } // lace trim (pale)
      else { c = base; shine = 0.82 + 0.2 * Math.abs(Math.sin(x * 0.9)) + 0.15 * Math.abs(Math.sin(y * 1.3)); }
      break;
    }
    case "piping": {
      // 2.4.45: the old code painted a piping grid everywhere
      // (x%40 / y%56) - the same class of bug as the corset. The
      // picture has piping only at the edges (hem, cuffs, collar),
      // marked in overlay B=190. Elsewhere it is plain satin.
      if (ov[2] >= 170 && ov[2] < 220) { c = alt; shine = 1.2; }
      else { c = base; shine = 1.15 + 0.25 * Math.sin((x + y) * 0.05); }
      break;
    }
    case "roses": { const r = hash(x >> 5, y >> 5), dx = (x & 31) - 16, dy = (y & 31) - 16; if (r > 0.7 && dx * dx + dy * dy < 60) c = alt; break; }
    case "moons": {
      const r = hash(x >> 5, y >> 5), dx = (x & 31) - 16, dy = (y & 31) - 16;
      if (r > 0.75 && dx * dx + dy * dy < 40 && (dx + 3) ** 2 + dy * dy > 30) c = alt;
      else if (ov[1] >= 110 && ov[1] < 150) { c = alt; shine = 1.2; } // crystal belt at the waist
      break;
    }
    case "swimsuit":
    case "shorts": {
      // 2.4.49: hip coverage from overlay A (64 = coverage, 32 = trim
      // band). The overlay is triangle-FILL rasterized (see
      // gen-2.4.49-overlays.py), so the hip box is complete — the
      // pelvis is covered, the legs below it are bare skin. The whole
      // bottom region must NOT be painted: the baked bottoms are
      // full-length leggings, so painting the region would make a
      // swimsuit read as tights. The hip marks still matter for the
      // WAIST band (see the hipClaim in buildOutfitTexture): skin
      // texels between the baked tank top's hem and the baked bottoms
      // that carry A=64/32 are claimed for the bottom region, so the
      // one-piece covers the waist too. Swimsuit = satin sheen,
      // shorts = leather sheen; both are hot-pants length (the baked
      // bottoms only reach the upper thigh, so longer cutoffs would
      // need a lower hem mark). The trim band is the alt colour
      // (lace / frayed edge).
      const satin = kind === "swimsuit";
      if (ov[3] >= 60 && ov[3] <= 68) { c = base; shine = satin ? 1.15 + 0.25 * Math.sin((x + y) * 0.05) : 1.05 + 0.2 * Math.sin(x * 0.04) * Math.sin(y * 0.05); }
      else if (ov[3] >= 28 && ov[3] <= 36) { c = alt; shine = satin ? 1.15 + 0.25 * Math.sin((x + y) * 0.05) : 1.05 + 0.2 * Math.sin(x * 0.04) * Math.sin(y * 0.05); }
      else { c = SKIN; onSkin = true; }
      break;
    }
    case "bikiniBrief": {
      // 2.4.83: a bikini brief, shaped by the overlay's B marks
      // (100 = brief coverage, 60 = waist/leg trim; the piping hem
      // B=190 at the waist reads as trim too). Coverage sits lower
      // than the one-piece hip box and the leg openings angle up at
      // the sides, so the bottom reads as a bikini brief instead of
      // a waistband with a tab. Outside the brief: clean bare skin.
      if (ov[2] >= 96 && ov[2] <= 104) { c = base; shine = 1.15 + 0.25 * Math.sin((x + y) * 0.05); }
      else if ((ov[2] >= 56 && ov[2] <= 64) || (ov[2] >= 186 && ov[2] <= 194)) { c = alt; shine = 1.15 + 0.25 * Math.sin((x + y) * 0.05); }
      else { c = SKIN; onSkin = true; }
      break;
    }
    case "graphicSkull":
    case "graphicRose":
    case "graphicMoon":
    case "graphicWings":
    case "graphicPaw":
    case "graphicStar": {
      // 2.4.72: images printed on shirts. The overlay's chest disc
      // (B>=200 petals / B 110-150 centre, off the lacing column) is
      // the print area; fresh procedural art fills it — a pale skull
      // with dark eyes, a rose, a moon, wings, a paw, a star — in the
      // outfit's own alt colour, with a printed ring so it reads as a
      // band-tee graphic, not a stain. Outside the disc: knit fabric.
      const inPrint = ov[2] >= 110 && ov[0] < 50;
      if (!inPrint) { c = base; shine = 0.82 + 0.2 * Math.abs(Math.sin(x * 0.9)) + 0.15 * Math.abs(Math.sin(y * 1.3)); break; }
      const centre = ov[2] >= 110 && ov[2] < 150;
      const cell = hash(x >> 3, y >> 3);
      if (kind === "graphicSkull") {
        // pale skull face, dark eye sockets + teeth lines
        c = mix(alt, [240, 236, 228], 0.55); shine = 1.05;
        if (centre && cell > 0.35) { c = mix(base, [0, 0, 0], 0.3); } // eye/nose dark
        else if ((y % 7) === 0 && !centre) { c = mix(c, base, 0.45); } // teeth shading
      } else if (kind === "graphicRose") {
        c = alt; shine = 1.08;
        if (centre) c = mix(alt, [0, 0, 0], 0.5);
        else if (cell > 0.72) c = mix(alt, [255, 255, 255], 0.35); // petal highlights
        else if (cell < 0.18) c = mix(alt, [20, 60, 30], 0.55); // leaf flecks
      } else if (kind === "graphicMoon") {
        c = mix(base, alt, 0.25); shine = 0.95; // night disc
        if (!centre && ((x + y) % 13) < 6) { c = alt; shine = 1.25; } // crescent sweep
        else if (cell > 0.9) { c = [240, 240, 250]; shine = 1.4; } // stars
      } else if (kind === "graphicWings") {
        c = base; shine = 0.95;
        const feather = ((x - y) % 11 + 11) % 11;
        if (!centre && feather < 5) { c = alt; shine = 1.15; } // feather bands
        if (centre) { c = mix(alt, [255, 255, 255], 0.4); shine = 1.2; } // heart/body
      } else if (kind === "graphicPaw") {
        c = base; shine = 0.95;
        if (centre || cell > 0.78) { c = alt; shine = 1.1; } // pad + toes
      } else { // graphicStar
        c = mix(base, alt, 0.2); shine = 0.95;
        if (centre || ((x % 9) === 4 || (y % 9) === 4)) { c = alt; shine = 1.3; }
      }
      break;
    }
    case "butterfly": {
      // 2.4.76: pink butterfly print (pink_butterfly_lace) — paired
      // wing shapes in alt on a pale sheer base, dark body line.
      const bx = ((x % 56) + 56) % 56 - 28, by = ((y % 56) + 56) % 56 - 28;
      const wing = (Math.abs(bx) > 3 && Math.abs(bx) < 24 && Math.abs(by + Math.abs(bx) * 0.35) < 13) ||
                   (Math.abs(bx) > 3 && Math.abs(bx) < 18 && Math.abs(by - 14) < 9);
      if (Math.abs(bx) <= 2 && Math.abs(by) < 18) { c = mix(base, [20, 16, 20], 0.8); shine = 0.9; }
      else if (wing) { c = alt; shine = 1.1; if (hash(x >> 2, y >> 2) > 0.82) c = mix(alt, [255, 255, 255], 0.45); }
      else { c = base; shine = 1.05 + 0.15 * Math.sin((x + y) * 0.05); }
      break;
    }
    case "bows": {
      // 2.4.76: pink bow print on mint sheer (mint_sheer_bow) — two
      // loops and a knot in alt, scattered on the sheer base.
      const bx = ((x % 48) + 48) % 48 - 24, by = ((y % 48) + 48) % 48 - 24;
      const loop = (Math.abs(Math.abs(bx) - 10) < 7 && Math.abs(by) < 6);
      if (Math.abs(bx) <= 3 && Math.abs(by) <= 4) { c = mix(alt, [0, 0, 0], 0.25); shine = 1.15; }
      else if (loop) { c = alt; shine = 1.12; }
      else { c = base; shine = 1.1 + 0.18 * Math.sin((x + y) * 0.05); }
      break;
    }
    case "tattered": {
      // 2.4.72: worn, torn fabric — faded patches, dark worn spots,
      // fray lines. The ragged hem geometry is in skirtGeometry.
      const patch = hash(x >> 5, y >> 5), wear = hash(x >> 2, y >> 2);
      c = base; shine = 0.8 + 0.25 * wear;
      if (patch > 0.78) { c = mix(base, [200, 190, 175], 0.38); shine = 0.9; } // faded patch
      else if (patch < 0.14) { c = mix(base, [0, 0, 0], 0.5); shine = 0.65; } // worn-through dark
      if ((y % 23) === 0 || (x % 29) === 0) { c = mix(c, alt || base, 0.35); } // fray / seam lines
      break;
    }
    default: break;
  }
  // 2.4.72: fabric detail on EVERY outfit — weave, stitching and
  // shading so nothing is a flat colour swap. Weave is a fine
  // checker of light; stitch lines run in dashed rows; a soft
  // vertical shading keeps folds reading. Applied after the pattern
  // so prints/lace keep their shapes and gain cloth texture.
  // 2.4.83: never on bare skin (onSkin) — the stitch rows/columns
  // were drawn across her legs on every swimsuit/shorts/thigh-high
  // set because those kinds paint SKIN below the garment.
  if (kind !== "skin" && !onSkin) {
    const weave = ((x + y) & 1) ? 1.045 : 0.955;
    const thread = ((x % 3) === 0 || (y % 3) === 0) ? 0.97 : 1.0;
    shine *= weave * thread;
    if ((y % 42) < 2 && (x % 8) < 5) shine *= 0.78; // dashed stitch row
    if ((x % 56) < 2 && (y % 8) < 5) shine *= 0.82; // dashed stitch column
    shine *= 0.94 + 0.10 * Math.abs(Math.sin(x * 0.021)); // soft fold shading
    /* 2.4.87 — deeper design detail, driven by the outfit's own
       kind + overlay marks, cloth only (never bare skin):
       - double stitching: a second dashed row/column beside the
         first, the way real seams are sewn;
       - piping hems get a shadow line under the edge so hems sit
         ON the cloth instead of floating;
       - swimsuit/bikini cloth gets ruching (soft vertical gathers)
         and stitched trim, like the gathered sets in the pictures;
       - stocking lace bands scallop; knit gains cable columns;
         leather gains creases; satin a stronger diagonal sheen;
         sequins glint; fishnet knots dot its crossings; plaid
         gains woven thread lines; prints distress a little. */
    if (((y + 4) % 42) < 2 && (x % 8) < 5) shine *= 0.86; // second stitch row
    if (((x + 4) % 56) < 2 && (y % 8) < 5) shine *= 0.88; // second stitch column
    if (ov[2] >= 170 && ov[2] < 220) shine *= 0.9; // hem shadow under piping edge
    if (kind === "swimsuit" || kind === "bikiniBrief") {
      shine *= 0.95 + 0.09 * Math.abs(Math.sin(x * 0.11)); // ruching gathers
      if ((y % 5) < 2 && (x % 6) < 3) shine *= 0.88; // trim stitching
    } else if (kind === "thighhigh") {
      shine *= 0.97 + 0.05 * Math.abs(Math.sin(x * 0.3)); // fine stocking rib
      if (ov[3] >= 100 && ov[3] < 200 && Math.sin(x * 0.5) > 0.4) shine *= 1.12; // lace band scallop light
    } else if (kind === "knit" || kind === "cardigan") {
      shine *= 0.94 + 0.1 * Math.abs(Math.sin(x * 0.16 + Math.sin(y * 0.05))); // cable-knit columns
    } else if (kind === "leather" || kind === "shorts") {
      if (hash(x >> 3, y >> 3) > 0.93) shine *= 0.82; // leather creases
      shine *= 0.98 + 0.05 * hash(x, y); // grain
      if (kind === "shorts" && (y % 9) === 0) shine *= 0.9; // pocket stitch rows
    } else if (kind === "satin") {
      shine *= 1.02 + 0.12 * Math.sin((x - y) * 0.03); // diagonal sheen sweep
    } else if (kind === "sequin") {
      if (hash(x, y) > 0.985) shine *= 1.6; // sequin glints
    } else if (kind === "fishnet") {
      if ((x % 11) < 2 && (y % 11) < 2) shine *= 1.25; // net knots
    } else if (kind === "plaid") {
      if ((x % 6) === 0 || (y % 6) === 0) shine *= 0.96; // woven thread lines
    } else if (kind.startsWith("graphic") || kind === "butterfly" || kind === "bows" || kind === "roses" || kind === "moons") {
      if (hash(x >> 2, y >> 2) > 0.94) shine *= 0.9; // print distress, worn-in
    } else if (kind === "tattered") {
      if ((x % 31) === 0 || (y % 31) === 0) shine *= 0.85; // patch stitch borders
    } else if (kind === "velvet" || kind === "velvetTrim") {
      shine *= 0.97 + 0.07 * Math.sin(y * 0.04); // velvet pile bands
    }
    /* 2.4.89 — ULTRA detail pass (Tony: "clothes look like cardboard
       cutouts... straps, chains, studs, spikes, cuffs, hats, rips,
       lace, sparkle — detailed style, less generic"). Texture half
       of the fix; raised 3D straps/chains/studs/cuffs/hats ride
       her bones in buildUltraDetail below. Everything here stays
       cloth-only (this block never runs on bare skin):
       - two crossing fold fields + a soft top-light so cloth
         shades and folds with her body instead of reading flat;
       - seam highlight beside the stitch rows, so seams sit
         raised on the cloth;
       - strap shadow bands with a lit top edge on strap-bearing
         kinds (corset, leather, shorts, cargo);
       - stud/spike glints in ordered rows on stud-bearing kinds;
       - layered lace: a second finer mesh + scallop light;
       - sequin/sparkle: denser glints + tiny cross sparkles;
       - denim/ripped: whisker fade lines + fray light. */
    shine *= 0.93 + 0.07 * Math.sin(x * 0.05 + Math.sin(y * 0.013) * 2.2) + 0.05 * Math.sin(y * 0.09 + x * 0.004); // crossing fold fields
    shine *= 0.97 + 0.06 * Math.sin((x - y) * 0.006); // broad top-light sweep
    if (((y + 2) % 42) < 1 && (x % 8) < 5) shine *= 1.14; // raised seam highlight
    if (((x + 2) % 56) < 1 && (y % 8) < 5) shine *= 1.12;
    if (kind === "corset" || kind === "leather" || kind === "shorts" || kind === "cargo") {
      const band = (y % 64); // strap shadow bands with a lit top edge
      if (band < 3) shine *= 1.18; else if (band < 10) shine *= 0.8; else if (band < 13) shine *= 0.92;
      if (band >= 4 && band < 6 && (x % 18) < 3) shine *= 1.5; // buckle glints on the strap
    }
    if (kind === "corset" || kind === "leather" || kind === "cargo" || kind === "shorts" || kind === "tattered") {
      if ((y % 48) < 3 && (x % 24) < 3) shine *= 1.55; // stud row glints
      if ((y % 48) >= 3 && (y % 48) < 5 && (x % 24) < 3) shine *= 0.7; // stud shadow
    }
    if (kind === "lace" || kind === "fishnet" || kind === "velvetTrim") {
      if (((x + y) % 7) === 0 || ((x - y + 700) % 7) === 0) shine *= 1.1; // second finer lace mesh
      if (Math.sin(x * 0.42) > 0.86 && (y % 26) < 5) shine *= 1.22; // scallop light
      if (Math.sin(x * 0.42 + 1.2) > 0.9 && (y % 26) >= 5 && (y % 26) < 9) shine *= 0.88; // layered lace shadow
    }
    if (kind === "sequin" || kind === "satin" || kind === "velvetTrim") {
      if (hash(x, y) > 0.972) shine *= 1.9; // denser sparkle glints
      if (hash(x >> 1, y >> 1) > 0.994) shine *= 2.2; // cross sparkles
    }
    if (kind === "ripped" || kind === "tattered" || kind === "shorts") {
      if (Math.abs(Math.sin(x * 0.08 + y * 0.02)) > 0.965) shine *= 1.16; // denim whisker fade
      if (hash(x >> 3, y >> 4) > 0.93 && (x % 4) === 0) shine *= 1.3; // fray thread light
    }
    if (kind === "knit" || kind === "cardigan") {
      if ((x % 13) < 2) shine *= 0.9; // rib columns between cables
      if ((y % 17) < 2) shine *= 1.06; // row light
    }
  }
  out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; out[3] = 0; out[4] = shine;
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// 2.4.26: the repaint writes into a canvas texture tagged sRGB, so the
// colours must be raw sRGB 0-255 numbers. THREE.Color(hex) linearises
// (ColorManagement is on), which double-darkened every repaint on screen —
// a navy #34435f came out (9,14,29), so every dark bottom read as the same
// black pants while skirts (material colours, correctly linearised) showed
// the true hex. Parse the hex directly instead. C() stays for materials.
// 2.4.92: a malformed colour paints as plain dark cloth instead
// of NaN channels — NaN texels read as a broken repaint and one
// bad spec value must never poison an outfit's whole texture.
const rgb = (hex) => {
  const s = String(hex || "");
  const v = [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  return v.every(Number.isFinite) ? v : [18, 16, 20];
};
const SKIN = [218, 160, 138];
const isSkin = (r, g, b) => r > 90 && g > 50 && r > g && g > b && r - g < 100 && g - b > 8;
const MEDIAN = [32, 27, 20];

export async function buildOutfitTexture(originalTexture, spec, maskUrl, overlayUrl, shapeUrl, outfitId) {
  // 2.4.92: fail with a named reason (callers keep her usual look
  // and retry at half size) instead of an anonymous TypeError
  // deep in the pixel loop.
  if (!spec) throw new Error("3D outfit repaint: missing outfit spec for " + (outfitId || "unknown outfit"));
  if (!originalTexture || !originalTexture.image) throw new Error("3D outfit repaint: source texture unavailable");
  const src = originalTexture.image;
  const w = src.width, h = src.height;
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.drawImage(src, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), d = img.data;
  const mask = await loadMask(maskUrl);
  // 2.4.45: the design overlay (see loadOverlay above). A missing or
  // unloadable overlay must never kill the repaint - every overlay
  // kind falls back to its plain base colour with ov all zero.
  let overlay = null;
  if (overlayUrl) {
    try { overlay = await loadOverlay(overlayUrl); }
    catch (e) { console.warn("Outfit design overlay unavailable; painting plain colours.", e); overlay = null; }
  }
  // 2.4.88: the topshape overlay (body coords per texel) + this
  // outfit's cut. Only her figure passes a shapeUrl; guests keep
  // their repaint exactly as before. A missing shape overlay means
  // no cut shaping — the top paints as it did in 2.4.87.
  let shape = null;
  const cut = shapeUrl && spec && !spec.bikini ? topCutFor(outfitId, spec) : null;
  if (shapeUrl && cut) {
    try { shape = await loadOverlay(shapeUrl); }
    catch (e) { console.warn("Topshape overlay unavailable; painting the unshaped top.", e); shape = null; }
  }
  const sx = mask.w / w, sy = mask.h / h;
  const osx = overlay ? overlay.w / w : 0, osy = overlay ? overlay.h / h : 0;
  const ssx = shape ? shape.w / w : 0, ssy = shape ? shape.h / h : 0;
  const parts = [spec.top, spec.bottom, spec.shoes].map((p) => p && {
    // 2.4.45: a part may name its kind even when its colour is "skin"
    // (["skin", "thighhigh", alt] = bare legs with thigh-high
    // stockings); a bare ["skin"] still means the plain skin kind.
    base: p[0] === "skin" ? SKIN : rgb(p[0]), kind: p[1] || (p[0] === "skin" ? "skin" : "solid"), alt: p[2] ? rgb(p[2]) : null
  });
  const out = [0, 0, 0, 0, 1];
  const ov = [0, 0, 0, 0];
  for (let y = 0; y < h; y++) {
    const my = Math.min(mask.h - 1, (y * sy) | 0) * mask.w;
    const oy = overlay ? Math.min(overlay.h - 1, (y * osy) | 0) * overlay.w : 0;
    for (let x = 0; x < w; x++) {
      const mi = (my + Math.min(mask.w - 1, (x * sx) | 0)) * 4;
      // The overlay is read first: its hip marks can claim a texel
      // for the bottom region (see hipClaim below).
      if (overlay) {
        const oi = (oy + Math.min(overlay.w - 1, (x * osx) | 0)) * 4;
        ov[0] = overlay.d[oi]; ov[1] = overlay.d[oi + 1]; ov[2] = overlay.d[oi + 2]; ov[3] = overlay.d[oi + 3];
      } else { ov[0] = ov[1] = ov[2] = ov[3] = 0; }
      let k = mask.d[mi + 2] > 127 ? 2 : mask.d[mi + 1] > 127 ? 1 : mask.d[mi] > 127 ? 0 : -1;
      // 2.4.49: hip coverage. A swimsuit/shorts bottom claims the
      // overlay's hip marks (A 64 = coverage, 32 = trim band) even
      // where the mask says skin or top: the waist band between the
      // baked tank top's frilly hem and the baked bottoms is bare skin
      // in the source, and a one-piece must cover it. Only these two
      // kinds claim it, so crop tops and trousers are unaffected, and
      // the skin-skip below is lifted for claimed texels on purpose.
      const hipClaim = parts[1] && (parts[1].kind === "swimsuit" || parts[1].kind === "shorts") &&
        ((ov[3] >= 60 && ov[3] <= 68) || (ov[3] >= 28 && ov[3] <= 36));
      // 2.4.83: bikini brief marks (overlay B=100) claim bottom/skin
      // texels the same way, so the brief covers the waist skin band
      // where it reaches it. Never top-mask texels: B=100 is also
      // the cup mark on the chest, and cups belong to the top.
      const briefClaim = parts[1] && parts[1].kind === "swimsuit" && spec.bikini &&
        ov[2] >= 96 && ov[2] <= 104 && k !== 0;
      if (hipClaim || briefClaim) k = 1;
      // 2.4.88: topshape decode + cut claims. Sleeves claim arm
      // texels the mask leaves bare; a collar/halter band claims
      // neck texels; a long hem claims the waist band of the bottom
      // region so a tunic covers it. Claims lift the skin-skip below
      // the same way hipClaim does.
      let bx = 0, by = 0, zone = 0, sleevePaint = false, cutClaim = false;
      if (shape && cut) {
        const si = (Math.min(shape.h - 1, (y * ssy) | 0) * shape.w + Math.min(shape.w - 1, (x * ssx) | 0)) * 4;
        by = shape.d[si] / 255 * 0.62 - 0.12;
        bx = shape.d[si + 1] / 255 * 0.68 - 0.34;
        zone = shape.d[si + 3];
        if (zone === 160 || zone === 200) {
          const so = [0, 1];
          if (sleeveAt(cut, bx, by, so) !== "skin") { k = 0; sleevePaint = true; cutClaim = true; }
        } else if (zone === 240) {
          const co = [0, 1];
          if (topCutAt(cut, bx, by, zone, co) !== "skin") { k = 0; cutClaim = true; }
        } else if (k === 1 && (zone === 40 || zone === 80 || zone === 120)) {
          if (cut.hem === "long" && by > -0.04 && parts[1] && parts[1].kind !== "swimsuit") { k = 0; cutClaim = true; }
        }
      }
      if (k < 0 || !parts[k]) continue;
      const i = (y * w + x) * 4, r = d[i], gg = d[i + 1], b = d[i + 2];
      // 2.4.84: cup claim — bikini cup/band texels paint even where
      // the baked source is skin-toned (the projected chest image),
      // so the top can never drop out on a skin-toned source patch.
      const cupClaim = spec.bikini && k === 0 &&
        ((ov[2] >= 96 && ov[2] <= 104) || (ov[2] >= 56 && ov[2] <= 64) || ov[2] === 160 ||
          (spec.bikini === "bandeau" && ov[2] >= 76 && ov[2] <= 84));
      if (isSkin(r, gg, b) && !hipClaim && !briefClaim && !cupClaim && !cutClaim) continue;
      let p = parts[k];
      // 2.4.45: the mask's top/bottom boundary sits at y~0.12 on the
      // figure, but the bodice designs (corset lacing, cardigan panel,
      // rose, trim, belt, piping hem) run down to the waist (y~0.0) -
      // so their lower ends land in the BOTTOM mask region, where the
      // bottom spec would paint over them. When the top kind is an
      // overlay kind and this bottom texel carries one of its marks,
      // paint it with the top's pattern instead. The bottom's own
      // designs (thigh-high stockings, striped legs) use different
      // overlay channels, so they are never stolen by this rule.
      // 2.4.83: no spill on bikini sets — the waist is bare skin, so
      // a piping hem mark must not paint top fabric across it.
      if (k === 1 && parts[0] && !spec.bikini) {
        const tk = parts[0].kind;
        const spill =
          (tk === "corset" && (ov[0] > 0 || ov[1] > 0 || (ov[2] >= 200 && ov[0] > 0))) ||
          (tk === "cardigan" && ov[1] > 0) ||
          (tk === "chestRose" && ov[2] >= 200 && ov[0] < 50) ||
          (tk.indexOf("graphic") === 0 && ov[2] >= 110 && ov[0] < 50) ||
          (tk === "velvetTrim" && ov[1] >= 200) ||
          (tk === "piping" && ov[2] >= 170 && ov[2] < 220);
        if (spill) p = parts[0];
      }
      // 2.4.49: flat shade — the outfit colour lands true. The old
      // luminance shade carried the baked clothes' folds, ribbing and
      // frill hem through every outfit (the "clothed base shows
      // through" bug): a black top over the pink tank top still read
      // as the tank top's shape, and light tops came out blotchy
      // (pastel_goth's cardigan was the worst). The pattern kinds
      // still give each fabric its own texture (velvet/satin/knit
      // shine), and the mesh lighting gives the form — so nothing
      // looks flat. Harness ghost deviation: source 10.61, flat 0.00.
      let shade = 1;
      if (p.kind === "skin") { d[i] = SKIN[0]; d[i + 1] = SKIN[1]; d[i + 2] = SKIN[2]; continue; }
      // 2.4.83: bikini shaping. The top paints only where the
      // overlay's bikini marks are (B=100 cups, B=60 underbust band
      // + straps + back band, B=80 bandeau band; the chest-rose
      // disc B=255/128 with R=0 sits inside the left cup and counts
      // as cup) — everywhere else in the top region is clean bare
      // skin, so the top reads as two cups with straps instead of
      // the whole baked tank top repainted. The bottom paints as a
      // bikini brief (bikiniBrief kind) instead of the one-piece
      // hip box. Only with an overlay loaded: without one there
      // are no marks and shaping would erase the top.
      if (spec.bikini && overlay && k === 0) {
        const cupMark = (ov[2] >= 96 && ov[2] <= 104) || (ov[2] >= 56 && ov[2] <= 64) || ov[2] === 160 ||
          (spec.bikini === "bandeau" && ov[2] >= 76 && ov[2] <= 84) ||
          ((ov[2] >= 250 || (ov[2] >= 124 && ov[2] <= 132)) && ov[0] === 0);
        if (!cupMark) {
          // 2.4.84: form shading on the skin around the top — a soft
          // shadow under the band (B=88 deep, B=90 soft) and a gentle
          // centre shadow (B=165), so her chest reads real and the
          // top sits on her instead of floating flat. Everywhere
          // else stays clean bare skin.
          const sf = ov[2] === 88 ? 0.80 : ov[2] === 90 ? 0.88 : ov[2] === 165 ? 0.90 : 1;
          d[i] = SKIN[0] * sf; d[i + 1] = SKIN[1] * sf; d[i + 2] = SKIN[2] * sf; continue;
        }
      }
      if (spec.bikini && overlay && k === 1 && p.kind === "swimsuit") {
        p = { base: p.base, kind: "bikiniBrief", alt: p.alt };
      }
      // 2.4.88: the cut. Torso/neck texels above the neckline edge
      // (or below a crop hem) become clean bare skin with the same
      // form shading the bikini shaping uses, so the silhouette
      // changes shape instead of just colour. Sleeve texels paint
      // the top's fabric down the arm (mesh sleeves paint fishnet).
      // A crop hem also bares the waist band of the bottom region,
      // so the midriff actually shows above her bottoms.
      let cutTrim = false, cutShade = 1;
      if (shape && cut && k === 1 && cut.hem === "crop" && by > 0.05 &&
          (zone === 40 || zone === 80 || zone === 120) && parts[1] && parts[1].kind !== "swimsuit") {
        d[i] = SKIN[0]; d[i + 1] = SKIN[1]; d[i + 2] = SKIN[2]; continue;
      }
      if (shape && cut && k === 0) {
        if (sleevePaint) {
          const so = [0, 1];
          const sr = sleeveAt(cut, bx, by, so);
          if (sr === "skin") { d[i] = SKIN[0]; d[i + 1] = SKIN[1]; d[i + 2] = SKIN[2]; continue; }
          cutTrim = sr === "trim"; cutShade = so[1];
          p = { base: p.base, kind: cut.sleeve === "mesh" ? "fishnet" : p.kind, alt: p.alt };
        } else if (zone === 40 || zone === 80 || zone === 120 || zone === 240) {
          const co = [0, 1];
          const cr = topCutAt(cut, bx, by, zone, co);
          if (cr === "skin") {
            const sf = co[1] * (ov[2] === 88 ? 0.80 : ov[2] === 90 ? 0.88 : ov[2] === 165 ? 0.90 : 1);
            d[i] = SKIN[0] * sf; d[i + 1] = SKIN[1] * sf; d[i + 2] = SKIN[2] * sf; continue;
          }
          cutTrim = cr === "trim"; cutShade = co[1];
        }
      }
      pattern(p.kind, x, y, p.base, p.alt || p.base, out, ov);
      if (shape && cut && k === 0) {
        if (cutTrim) {
          const altC = p.alt || p.base;
          out[0] = altC[0] * 0.75 + out[0] * 0.25; out[1] = altC[1] * 0.75 + out[1] * 0.25; out[2] = altC[2] * 0.75 + out[2] * 0.25;
          out[4] *= Math.sin(bx * 160) > 0 ? 1.12 : 0.95; // scalloped edge light
        }
        if (zone === 40 && !sleevePaint) {
          const do2 = [0, 0, 0, 1];
          if (topDetailAt(cut, bx, by, p.base, p.alt || p.base, do2)) {
            if (do2[0] === -1) { d[i] = SKIN[0] * 0.96; d[i + 1] = SKIN[1] * 0.96; d[i + 2] = SKIN[2] * 0.96; continue; }
            out[0] = do2[0]; out[1] = do2[1]; out[2] = do2[2]; out[4] *= do2[3];
          }
        }
        out[4] *= cutShade;
      }
      if (out[3]) { d[i] = SKIN[0] * 0.95; d[i + 1] = SKIN[1] * 0.95; d[i + 2] = SKIN[2] * 0.95; continue; }
      shade *= out[4];
      // 2.4.84: chest contour — the cup marks carry form shading so
      // tops sit on her like they would on a real woman: a highlight
      // on the upper cup (B=160), a touch of lift on the cup body
      // (B=100), the band/straps a shade deeper so they read as
      // straps. Bikini tops get the full treatment; every other top
      // (lingerie, regular) gets a gentle version — same colours,
      // just real form under them.
      if (overlay && k === 0) {
        if (ov[2] === 160) shade *= spec.bikini ? 1.16 : 1.08;
        else if (ov[2] >= 96 && ov[2] <= 104) shade *= spec.bikini ? 1.03 : 1.04;
        else if (spec.bikini && ov[2] >= 56 && ov[2] <= 64) shade *= 0.96;
      }
      // dark colours still need a little lift so seams and folds read
      d[i] = Math.min(255, out[0] * shade + 6 * shade);
      d[i + 1] = Math.min(255, out[1] * shade + 6 * shade);
      d[i + 2] = Math.min(255, out[2] * shade + 6 * shade);
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  for (const key of ["colorSpace", "flipY", "magFilter", "minFilter", "wrapS", "wrapT", "anisotropy", "channel"]) tex[key] = originalTexture[key];
  tex.needsUpdate = true;
  return tex;
}

// 2.4.44: the half-size repaint. The full-size canvas pass can fail on
// iOS Safari (a 1024x1024 getImageData loop plus a second canvas is a
// lot of memory on a phone that is also holding the 3D room), and when
// it failed the outfit just stayed on her usual look with no visible
// reason. A half-size pass uses a quarter of the pixels, so it is the
// fallback before giving up: same colours and patterns, just a softer
// texture — far better than no outfit at all. The mask scales to the
// smaller canvas inside buildOutfitTexture (sx/sy are computed from
// the source size), so the pattern lands in the right places.
export async function buildOutfitTextureDownscaled(originalTexture, spec, maskUrl, overlayUrl, shapeUrl, outfitId) {
  const src = originalTexture.image;
  const w = Math.max(2, (src.width / 2) | 0), h = Math.max(2, (src.height / 2) | 0);
  const small = document.createElement("canvas");
  small.width = w; small.height = h;
  small.getContext("2d").drawImage(src, 0, 0, w, h);
  return buildOutfitTexture({ image: small }, spec, maskUrl, overlayUrl, shapeUrl, outfitId);
}

/* 2.4.39: her hair, dye and makeup on the 3D figure — the same canvas
   repaint idea as the outfit pass, but for her LOOK instead of her
   clothes. The masks were built from her real model file:
   - face-mask.png (RGBA): R = hair, G = lips, B = eyes, A = cheeks.
     Hair comes from the Head-weighted triangle map; the face features
     are the true face (found by geometry — eye/mouth-line verts), NOT
     the face-like image Tripo projected onto her torso triangles.
   - faceskin-mask.png (R): face + neck skin, for foundation.
   `look` is { hairTint:[r,g,b]|null, lipstick:"#hex"|null,
   eyeshadow:"#hex"|null, blush:"#hex"|null, foundationTint:[r,g,b]|null }.
   Hair and foundation are multipliers (they keep her folds and shading);
   lips/eyes/cheeks are blends toward the makeup colour. The source is
   the outfit texture when she is wearing a 3D outfit, else her original
   map — so the look always lands on top of what she is wearing. */
export const FACE_MASK_URL = "assets/models/face-mask.png";
export const FACE_SKIN_MASK_URL = "assets/models/faceskin-mask.png";
export async function buildLookTexture(sourceTexture, look) {
  const src = sourceTexture.image;
  const w = src.width, h = src.height;
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.drawImage(src, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), d = img.data;
  const mask = await loadMask(FACE_MASK_URL);
  const skin = await loadMask(FACE_SKIN_MASK_URL);
  const sx = mask.w / w, sy = mask.h / h;
  const lip = look.lipstick ? rgb(look.lipstick) : null;
  const eye = look.eyeshadow ? rgb(look.eyeshadow) : null;
  const blu = look.blush ? rgb(look.blush) : null;
  for (let y = 0; y < h; y++) {
    const my = Math.min(mask.h - 1, (y * sy) | 0) * mask.w;
    const sy2 = Math.min(skin.h - 1, (y * (skin.h / h)) | 0) * skin.w;
    for (let x = 0; x < w; x++) {
      // 2.4.72: skx used x BEFORE the x loop existed (TDZ throw) —
      // hair/makeup repaint could die on its first row. Moved inside.
      const skx = Math.min(skin.w - 1, (x * (skin.w / w)) | 0);
      const mx = Math.min(mask.w - 1, (x * sx) | 0);
      const mi = (my + mx) * 4;
      const i = (y * w + x) * 4;
      // foundation first: it tints the skin the lips/eyes/cheeks sit on
      if (look.foundationTint && skin.d[(sy2 + skx) * 4] > 127) {
        d[i] = Math.min(255, d[i] * look.foundationTint[0]);
        d[i + 1] = Math.min(255, d[i + 1] * look.foundationTint[1]);
        d[i + 2] = Math.min(255, d[i + 2] * look.foundationTint[2]);
      }
      if (look.hairTint && mask.d[mi] > 127) {
        d[i] = Math.min(255, d[i] * look.hairTint[0]);
        d[i + 1] = Math.min(255, d[i + 1] * look.hairTint[1]);
        d[i + 2] = Math.min(255, d[i + 2] * look.hairTint[2]);
      }
      if (lip && mask.d[mi + 1] > 127) {
        d[i] = d[i] + (lip[0] - d[i]) * 0.85;
        d[i + 1] = d[i + 1] + (lip[1] - d[i + 1]) * 0.85;
        d[i + 2] = d[i + 2] + (lip[2] - d[i + 2]) * 0.85;
      }
      if (eye && mask.d[mi + 2] > 127) {
        d[i] = d[i] + (eye[0] - d[i]) * 0.7;
        d[i + 1] = d[i + 1] + (eye[1] - d[i + 1]) * 0.7;
        d[i + 2] = d[i + 2] + (eye[2] - d[i + 2]) * 0.7;
      }
      if (blu && mask.d[mi + 3] > 127) {
        d[i] = d[i] + (blu[0] - d[i]) * 0.45;
        d[i + 1] = d[i + 1] + (blu[1] - d[i + 1]) * 0.45;
        d[i + 2] = d[i + 2] + (blu[2] - d[i + 2]) * 0.45;
      }
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  for (const key of ["colorSpace", "flipY", "magFilter", "minFilter", "wrapS", "wrapT", "anisotropy", "channel"]) tex[key] = sourceTexture[key];
  tex.needsUpdate = true;
  return tex;
}

/* -------------------------------------------------------------- garments */
const LEN = { mini: 0.355, knee: 0.25, gown: 0.03, sarong: 0.33 }; // 2.4.49: sarong was 0.2 (just above the knee, a long opaque drape) — the picture's wrap is a sheer mid-thigh sarong, so it now ends at mid-thigh like a mini
const FLARE = { mini: 0.05, knee: 0.07, gown: 0.16, sarong: 0.04 };
function bodyRadius(angleIndex, yTop, yLow, body = BODY) {
  // Max profile radius at this angle over the rows between yLow and yTop.
  // 2.4.39: the top ring calls this with yTop == yLow == 0.535, which sits
  // exactly between the 0.52 and 0.54 grid rows, so NO row matched and it
  // fell back to a hardcoded 0.08. That happens to be Aimmianna's hip, so
  // her skirts fit anyway — but Autumn's waist is 0.12, and her hips poked
  // out of the waistband. Now a miss falls back to the NEAREST row instead.
  let r = 0, best = -1, bestD = Infinity;
  body.ys.forEach((y, row) => {
    const d = y < yLow ? yLow - y : y > yTop ? y - yTop : 0;
    if (d < bestD) { bestD = d; best = row; }
    if (y <= yTop + 0.001 && y >= yLow - 0.001) {
      for (const di of [-1, 0, 1]) r = Math.max(r, body.r[row][(angleIndex + di + 32) % 32]);
    }
  });
  if (!r && best >= 0) {
    for (const di of [-1, 0, 1]) r = Math.max(r, body.r[best][(angleIndex + di + 32) % 32]);
  }
  return r || 0.08;
}
function boneIndex(skeleton, name) {
  const i = skeleton.bones.findIndex((b) => b.name === name || b.name.replace(/[^A-Za-z0-9_]/g, "") === name);
  return Math.max(0, i);
}
/* 2.4.27 — BODY space to skin space. Every garment recipe below is
   authored in BODY space: the figure's world space at bind pose (feet
   y=0, hip y≈0.466, fist y≈0.405, hat brim y≈0.935). But a skinned mesh
   feeds its vertices through the skeleton's bind transform first: on the
   real file every bone's bind transform is one shared uniform scale plus
   a y-offset (the Tripo export normalised the geometry to [-1,1] and
   left the skeleton in world units — measured on the real GLB, Hip's
   boneMatrix is a 0.489 scale with a 0.489 y-offset). Binding BODY-space
   vertices as-is therefore re-applies that transform, so a floor gown
   landed at chest height, a mini at shoulder height, the hat above her
   head, the collar at her chin, the flashlight inside her hip and every
   weapon inside her fist — while the texture repaint still showed, which
   is exactly what Tony saw ("stays on pants even with dress").
   Fix: convert every authored vertex into skin space with the inverse of
   that shared bind transform before binding. The transform is derived
   at runtime from the Hip bone's boneMatrix — never a hardcoded number.
   The bind transform is a pure scale + translation (no rotation), so it
   is recovered pose-independently: the scale is the mean length of the
   boneMatrix basis columns and the offset is its translation column,
   both of which barely move as she animates — so a wardrobe tap while
   she is mid-walk still lands the garment right, instead of baking the
   pose at tap time into the geometry.
   2.4.42 — FLOATING SKIRTS: the 2.4.27 recovery read the Hip bone's
   boneMatrix straight from the skeleton, but that matrix is in WORLD
   space: it carries her current position in the room, her yaw, and the
   whole app transform on top of the file's own bind transform. The
   inverse built from it therefore baked WHERE SHE WAS STANDING (and
   which way she faced) into the garment's vertices — a skirt picked
   at the living-room centre stayed glued to that spot in the world
   while she walked to the couch and sat down, floating detached on
   the floor exactly as Tony photographed ("Skirts floating", 2.4.41).
   The 2.4.41 clearance harness never caught it: it loaded each GLB
   standalone at the origin in bind pose, where the world matrix is
   the identity and the two transforms coincide.
   Fix: strip the app transform FIRST. The GLB scene root's world
   matrix is recovered from the mesh alone — base.matrixWorld times
   the inverse of base.bindMatrix (the mesh's own bind-time matrix,
   which is stable; bindMatrixInverse is NOT used, because in
   AttachedBindMode three.js rewrites it every frame to the inverse
   of the CURRENT matrixWorld). Dividing the live Hip boneMatrix by
   that scene matrix leaves the file's own bind transform, which
   never moves: measured on the real file it is the same 0.489 scale
   + 0.489 y-offset in the app hierarchy as standalone, it is stable
   to ~1 mm / ~0.2 deg across the idle clip, and the skirt then rides
   the bones — sitting, walking, hugging — instead of the room.
   The inverse is recomputed fresh on every build (it is a few matrix
   ops; the old per-skeleton cache is gone on purpose, so a pick made
   mid-stride can never freeze that stride's hip sway into every
   later build — each pick uses the pose at pick time, and an
   idle/sitting pick is exact to ~1-2 mm. A pick made mid-walk can
   still sit up to ~3 cm off the hips until the next pick, which is
   the hip's own animation, not a detachment.) */
/* 2.4.57 — the bind transform is a property of the FILE, not the pose.
   skinSpaceInverse below derives the BODY->skin conversion from the Hip
   bone's CURRENT boneMatrix, so a pick made mid-walk or mid-sit baked
   that stride's hip sway into the skirt until the next pick (measured
   in node against the real GLB: a walk-time build stayed ~5-6 cm off
   after returning to idle, and the 2.4.56 screenshot showed the Red
   Corset Plaid skirt floating ~10 cm to her left, tilted — a pick made
   at a bigger walk moment). The fix: snapshot the conversion once per
   skeleton, right after the GLB loads while the skeleton is still at
   rest pose (before any clip plays). At rest pose the derivation is
   exact (scale 0.489 + 0.489 y-offset for her model); the scale part
   is pose-independent, only the offset leaks the pose, and the
   snapshot removes the leak for every garment that goes through
   skinSpaceInverse — skirts, dresses, hats, collars, chains, bags —
   not just one outfit. A skeleton that was never captured keeps the
   old live derivation as fallback, so nothing else changes behaviour. */
const bindSkinCache = new WeakMap();
export function captureBindSkin(base) {
  try {
    if (!base?.skeleton) return;
    if (bindSkinCache.has(base.skeleton)) return;
    // At rest pose the live derivation IS the bind transform, so this
    // one call both derives and stores it.
    bindSkinCache.set(base.skeleton, skinSpaceInverse(base));
  } catch (e) { /* fall back to the live derivation at build time */ }
}
function skinSpaceInverse(base) {
  const skeleton = base.skeleton;
  // 2.4.57: use the bind-pose snapshot when one was captured (see
  // captureBindSkin below) — the conversion must not depend on the
  // pose she happens to be in when the outfit is picked.
  const cached = bindSkinCache.get(skeleton);
  if (cached) return cached;
  // 2.4.42: the strip below divides a CURRENT world-space boneMatrix
  // by the CURRENT scene matrix, so the two must be from the same
  // moment — a pick that runs right after she moves, before the next
  // render frame, would otherwise divide a stale bone matrix by a
  // fresh scene matrix (or vice versa) and land the garment wrong.
  // Refresh the whole skeleton chain (root bone, ancestors first,
  // then every bone) and the mesh before reading either matrix.
  try { skeleton.bones[0]?.updateWorldMatrix(true, true); } catch (e) { /* fall through */ }
  try { base.updateWorldMatrix(true, false); } catch (e) { /* fall through */ }
  try { skeleton.update(); } catch (e) { /* boneMatrices already current */ }
  const hip = boneIndex(skeleton, "Hip");
  const mats = skeleton.boneMatrices;
  if (!mats || mats.length < (hip + 1) * 16) throw new Error("3D wardrobe: skeleton bind matrix unavailable");
  let m = new THREE.Matrix4().fromArray(mats, hip * 16);
  // 2.4.42: divide out the app transform (her position, her yaw, the
  // room) so only the file's own bind transform remains. M_scene is
  // the GLB scene root's world matrix, recovered from the mesh alone.
  // NOTE: this uses base.bindMatrix, the mesh's own bind-time matrix
  // (stable). It must NOT use base.bindMatrixInverse: in
  // AttachedBindMode three.js rewrites that every frame to the inverse
  // of the CURRENT matrixWorld.
  try {
    const mScene = new THREE.Matrix4().copy(base.matrixWorld)
      .multiply(new THREE.Matrix4().copy(base.bindMatrix).invert());
    m = new THREE.Matrix4().copy(mScene).invert().multiply(m);
  } catch (e) { /* fall back to the raw world-space matrix (2.4.27) */ }
  const e = m.elements;
  const s = (Math.hypot(e[0], e[1], e[2]) + Math.hypot(e[4], e[5], e[6]) + Math.hypot(e[8], e[9], e[10])) / 3;
  if (!(s > 0)) throw new Error("3D wardrobe: skeleton bind scale unavailable");
  // Inverse of (uniform scale s + translation t): p -> (p - t) / s.
  const inv = new THREE.Matrix4().makeScale(1 / s, 1 / s, 1 / s);
  inv.setPosition(-e[12] / s, -e[13] / s, -e[14] / s);
  return inv;
}
function toSkinSpace(base, geo) {
  const inv = skinSpaceInverse(base);
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(inv); p.setXYZ(i, v.x, v.y, v.z); }
  return geo;
}
function skinned(base, geometry, material) {
  // Authored BODY-space vertices -> skin space (see note above). Uniform
  // scale + translation, so normals (computed at geometry creation) keep
  // their direction; only positions move.
  toSkinSpace(base, geometry);
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.position.copy(base.position); mesh.quaternion.copy(base.quaternion); mesh.scale.copy(base.scale);
  mesh.bind(base.skeleton, base.bindMatrix);
  mesh.frustumCulled = false;
  mesh.userData.tap = "her";
  return mesh;
}
function clothMaterial(hex, opts = {}) {
  const c = C(hex);
  return new THREE.MeshStandardMaterial({
    color: c, roughness: opts.shine ? 0.45 : 0.85, metalness: 0, side: THREE.DoubleSide,
    emissive: c.clone().multiplyScalar(0.55), transparent: !!opts.opacity, opacity: opts.opacity || 1,
    depthWrite: !opts.opacity
  });
}

// 2.4.49: patterned skirt cloth. Skirts are solid-colour materials by
// default, so a plaid or striped mini read as plain black. The skirt
// geometry carries UVs (u around, v top->bottom), so a small canvas
// texture with the pattern drawn on it maps around the skirt. Only the
// kinds a skirt can show at this scale: plaid, stripes, check, lace,
// studs. (A full pattern() port is not needed — these are drawn, not
// repainted.)
function clothPatternMaterial(kind, base, alt) {
  if (typeof document === "undefined") return new THREE.MeshLambertMaterial({ color: new THREE.Color(base) }); // headless guard
  const S = 256, cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const g = cv.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  g.fillStyle = alt; g.strokeStyle = alt;
  if (kind === "plaid") {
    for (const p of [0, 64, 128, 192]) { g.fillRect(p, 0, 22, S); g.fillRect(0, p, S, 22); }
    g.strokeStyle = "rgba(235,225,210,0.8)"; g.lineWidth = 2;
    for (const p of [48, 112, 176, 240]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(S, p); g.stroke(); }
  } else if (kind === "stripes") {
    for (let y = 0; y < S; y += 16) g.fillRect(0, y, S, 8);
  } else if (kind === "check") {
    for (let y = 0; y < S; y += 32) for (let x = 0; x < S; x += 32) if (((x + y) / 32) % 2 === 0) g.fillRect(x, y, 32, 32);
  } else if (kind === "lace") {
    // 2.4.72: full lace cloth — diamond mesh + flowers over the whole
    // skirt, scalloped hem band at the bottom (v near 1).
    g.lineWidth = 3;
    for (let p = -S; p < S * 2; p += 24) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p + S, S); g.stroke();
      g.beginPath(); g.moveTo(p + S, 0); g.lineTo(p, S); g.stroke();
    }
    for (let y = 24; y < S; y += 48) for (let x = 24; x < S; x += 48) {
      g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = base; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); g.fillStyle = alt;
    }
    for (let x = 0; x < S; x += 16) { g.beginPath(); g.arc(x + 8, S - 8, 8, 0, Math.PI * 2); g.fill(); }
  } else if (kind === "tattered") {
    // 2.4.72: worn patches, dark holes, fray streaks on the cloth.
    for (let i = 0; i < 46; i++) {
      const px = (hash(i, 7) * S) | 0, py = (hash(3, i) * S) | 0, pr = 8 + hash(i, i) * 30;
      g.fillStyle = i % 3 ? "rgba(205,192,172,0.35)" : "rgba(0,0,0,0.55)";
      g.beginPath(); g.ellipse(px, py, pr, pr * 0.6, hash(i, 1) * 3, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = alt; g.lineWidth = 2;
    for (let i = 0; i < 30; i++) {
      const px = (hash(i, 11) * S) | 0;
      g.beginPath(); g.moveTo(px, S - 40 - hash(i, 5) * 60); g.lineTo(px + 6, S); g.stroke();
    }
    g.fillStyle = alt;
  } else if (kind === "studs") {
    g.fillStyle = "#c8ccd4";
    for (let y = 16; y < S; y += 32) for (let x = 16; x < S; x += 32) { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const c = C(base);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0, side: THREE.DoubleSide, emissive: c.clone().multiplyScalar(0.55) });
  // 2.4.92: material.dispose() does not dispose its map — every
  // patterned-skirt tap leaked a GPU texture (and its canvas) for
  // the rest of the session. The map now dies with the material.
  mat.addEventListener("dispose", () => tex.dispose());
  return mat;
}

function skirtGeometry(skeleton, opt) {
  const hip = boneIndex(skeleton, "Hip"), lt = boneIndex(skeleton, "L_Thigh"), rt = boneIndex(skeleton, "R_Thigh");
  const yTop = opt.yTop ?? 0.535, yLow = opt.yLow, A = 64, R = opt.rows ?? 14;
  const B = opt.body || BODY; // the WEARER's profile (Aimmianna's by default)
  const cx = B.cx, cz = B.cz;
  const pos = [], uv = [], si = [], sw = [], idx = [];
  const hipMax = []; for (let a = 0; a < 32; a++) hipMax.push(bodyRadius(a, yTop, Math.max(0.36, yLow), B));
  const from = opt.from || 0, shell = opt.shell || 1;
  for (let row = 0; row <= R; row++) {
    const t = from + (1 - from) * row / R, y = yTop + (yLow - yTop) * t;
    for (let a = 0; a <= A; a++) {
      const th = -Math.PI + 2 * Math.PI * (a % A) / A;
      const ai = Math.round((a % A) / 2) % 32;
      const fit = bodyRadius(ai, yTop, Math.max(y, 0.36), B);
      const top = hipMax[ai];
      let r = Math.max(fit, t * top + (1 - t) * fit) + 0.010 + 0.012 * (1 - t) + opt.flare * Math.pow(t, 1.4) + (opt.extra || 0);
      r += Math.sin(th * opt.folds) * 0.006 * (0.2 + t);           // soft folds
      let yy = y;
      // 2.4.72: a truly tattered hem — torn points and strips of
      // different lengths over the last rows, not one wavy row.
      if (opt.ragged && row >= R - 2) {
        const tear = Math.abs(Math.sin(th * 7 + 1.3)) * 0.6 + Math.abs(Math.sin(th * 13)) * 0.4;
        const depth = row === R ? 1 : row === R - 1 ? 0.45 : 0.18;
        yy += (tear - 0.45) * 0.11 * depth;
        if (row === R && Math.sin(th * 17) > 0.82) yy -= 0.055; // hanging torn strip
      }
      if (opt.slit && row > R * 0.4) { const s = Math.cos(th - 0.6); yy += Math.max(0, s - 0.6) * 0.25 * t; }
      r = r * shell + (shell > 1 ? 0.002 : 0);
      pos.push(cx + Math.cos(th) * r, yy, cz + Math.sin(th) * r);
      uv.push(a / A, t);

      const legs = Math.min(opt.legMax, Math.max(0, (0.47 - y) / 0.17));
      const side = Math.min(1, Math.max(0, 0.5 + Math.cos(th) * 0.9)); // +x is her left leg
      si.push(hip, lt, rt, 0);
      sw.push(1 - legs, legs * side, legs * (1 - side), 0);
    }
  }
  for (let row = 0; row < R; row++) for (let a = 0; a < A; a++) {
    const i = row * (A + 1) + a, j = i + A + 1;
    idx.push(i, j, i + 1, i + 1, j, j + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function rigidGeometry(skeleton, boneName, geo) {
  const b = boneIndex(skeleton, boneName), n = geo.attributes.position.count;
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(new Array(n * 4).fill(0).map((_, k) => (k % 4 ? 0 : b)), 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(new Array(n * 4).fill(0).map((_, k) => (k % 4 ? 0 : 1)), 4));
  return geo;
}
/* 2.4.89: two-bone blended skinning for ultra-detail pieces that
   cross a joint or hang between bones (chains, straps, cuffs,
   lace layers). weightFn(x, y, z) returns bone B's share 0..1, so
   a hanging chain is anchored at the hip and free at the thigh —
   it sways with her walk instead of riding rigid like cardboard. */
function blendGeometry(skeleton, geo, boneA, boneB, weightFn) {
  const a = boneIndex(skeleton, boneA), b = boneIndex(skeleton, boneB);
  const p = geo.attributes.position, n = p.count;
  const si = new Array(n * 4).fill(0), sw = new Array(n * 4).fill(0);
  for (let i = 0; i < n; i++) {
    const w = Math.max(0, Math.min(1, weightFn(p.getX(i), p.getY(i), p.getZ(i), i) || 0));
    si[i * 4] = a; si[i * 4 + 1] = b; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w;
  }
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  return geo;
}

/* 2.4.72 — REAL BOOTS. Shoes used to be only a colour repaint of the
   baked boot shape, so she "always stays same boots" (Tony). Now the
   outfit spec carries boots { style, color, accent } and real skinned
   geometry is built per leg: a shaped shaft (thigh-high / knee /
   ankle), a foot, and a sole/heel/platform that changes with the
   style, with a drawn leather texture (laces, stitching, straps,
   buckles) so they read as boots, not tubes. Styles: thighhigh,
   knee, platform, chunky, heel, sneaker, fuzzy, sandal. The shaft
   rides Thigh/Calf/Foot bones by height so it bends when she walks.
   Leg centres/radii are in BODY space (hip y~0.47, knee y~0.25,
   ankle y~0.06); the wearer profile scales them for guests. */
const BOOT_STYLES = {
  thighhigh: { top: 0.405, sole: 0.030, heel: 0.035, toe: 0.115 },
  knee:      { top: 0.285, sole: 0.026, heel: 0.026, toe: 0.110 },
  platform:  { top: 0.150, sole: 0.045, heel: 0.045, toe: 0.112 },
  chunky:    { top: 0.135, sole: 0.034, heel: 0.020, toe: 0.112 },
  heel:      { top: 0.110, sole: 0.012, heel: 0.055, toe: 0.105 },
  sneaker:   { top: 0.095, sole: 0.026, heel: 0.010, toe: 0.115 },
  fuzzy:     { top: 0.120, sole: 0.022, heel: 0.008, toe: 0.108 },
  sandal:    { top: 0.055, sole: 0.020, heel: 0.014, toe: 0.105 }
};
function bootMaterial(style, color, accent) {
  if (typeof document === "undefined") return new THREE.MeshLambertMaterial({ color: new THREE.Color(color) }); // headless guard
  const S = 256, cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const g = cv.getContext("2d");
  g.fillStyle = color; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.10)";
    g.fillRect((hash(i, 3) * S) | 0, (hash(5, i) * S) | 0, 3, 2);
  }
  g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(30, 0, 26, S);
  g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(190, 0, 40, S);
  g.strokeStyle = accent; g.lineWidth = 3; g.setLineDash([8, 6]);
  for (const px of [14, S - 14]) { g.beginPath(); g.moveTo(px, 0); g.lineTo(px, S); g.stroke(); }
  g.setLineDash([]);
  if (style === "thighhigh" || style === "knee" || style === "chunky" || style === "platform") {
    g.strokeStyle = accent; g.lineWidth = 6;
    for (let y = 18; y < S - 20; y += 30) {
      g.beginPath(); g.moveTo(S / 2 - 26, y); g.lineTo(S / 2 + 26, y + 22); g.stroke();
      g.beginPath(); g.moveTo(S / 2 + 26, y); g.lineTo(S / 2 - 26, y + 22); g.stroke();
    }
    g.fillStyle = "#c8ccd4";
    for (let y = 18; y < S - 10; y += 30) for (const px of [S / 2 - 30, S / 2 + 30]) {
      g.beginPath(); g.arc(px, y, 5, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, 0, S, 30);
    g.strokeStyle = "#c9a24a"; g.lineWidth = 5; g.strokeRect(S / 2 - 22, 4, 44, 22);
  }
  if (style === "thighhigh") {
    g.fillStyle = accent;
    for (let x = 0; x < S; x += 18) { g.beginPath(); g.arc(x + 9, 6, 8, 0, Math.PI * 2); g.fill(); }
  }
  if (style === "sneaker") {
    g.fillStyle = accent; g.fillRect(0, S - 46, S, 20);
    g.strokeStyle = "#e8e8e8"; g.lineWidth = 6;
    for (let y = 40; y < 150; y += 26) { g.beginPath(); g.moveTo(S / 2 - 30, y); g.lineTo(S / 2 + 30, y + 14); g.stroke(); }
  }
  if (style === "fuzzy") {
    for (let i = 0; i < 500; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.20)" : "rgba(0,0,0,0.12)";
      g.fillRect((hash(i, 9) * S) | 0, (hash(9, i) * S) | 0, 5, 5);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const c = C(color);
  const mat = new THREE.MeshStandardMaterial({
    map: tex, roughness: style === "fuzzy" ? 0.95 : 0.42, metalness: 0.05,
    side: THREE.DoubleSide, emissive: c.clone().multiplyScalar(0.5)
  });
  // 2.4.92: same map-disposal fix as the skirt cloth — boot
  // textures must not outlive their material.
  mat.addEventListener("dispose", () => tex.dispose());
  return mat;
}
function bootLegGeometry(skeleton, sideSign, style, body) {
  const st = BOOT_STYLES[style] || BOOT_STYLES.chunky;
  const B = body || BODY;
  const scale = Math.min(1.18, Math.max(0.92, ((B.r && B.r[8] && B.r[8][16]) || 0.088) / 0.088));
  const thigh = boneIndex(skeleton, sideSign > 0 ? "L_Thigh" : "R_Thigh");
  const calf = boneIndex(skeleton, sideSign > 0 ? "L_Calf" : "R_Calf");
  const foot = boneIndex(skeleton, sideSign > 0 ? "L_Foot" : "R_Foot");
  const pos = [], uv = [], si = [], sw = [], idx = [];
  const A = 28;
  /* 2.4.73 — boots wrap the WHOLE leg, front and back. The 2.4.72
     shaft was a full tube, but every row was centred on the hip axis
     (B.cz). Her leg centre moves backwards as it goes down: measured
     on her morphed model it sits about 0.008 behind that axis at
     thigh height, 0.020 behind at the knee, and 0.032-0.037 behind
     through the calf and ankle. The old tube therefore poked out of
     the FRONT of her calf/ankle while its back half stayed buried
     inside the leg — exactly Tony's report: from behind, bare leg,
     not boot. Every boot style shared the same centre, so every
     style had the same front-only fault below the knee.
     These rows are the measured leg cross-sections (centre offsets
     from the wearer profile axis, then leg radii), with about
     0.009 clearance added all the way round. The shaft is centred
     on the leg at EACH height and sized wider/deeper than the leg
     at that height, so the closed tube encloses her front, sides,
     and back while the existing thigh/calf/foot skin weights carry
     it through turns and walking. */
  const measured = [
    // y, |centre x offset|, centre z offset, radius x, radius z
    [0.405, 0.045, -0.008, 0.049, 0.053],
    [0.355, 0.041, -0.007, 0.045, 0.049],
    [0.300, 0.037, -0.012, 0.039, 0.040],
    [0.250, 0.036, -0.020, 0.037, 0.043],
    [0.180, 0.037, -0.037, 0.037, 0.033],
    [0.150, 0.035, -0.035, 0.033, 0.031],
    [0.120, 0.034, -0.036, 0.033, 0.035],
    [0.095, 0.038, -0.032, 0.031, 0.038],
    [0.075, 0.036, -0.032, 0.032, 0.038],
    [0.055, 0.036, -0.025, 0.034, 0.045],
    [0.045, 0.036, -0.020, 0.035, 0.047]
  ];
  const atY = (y) => {
    if (y >= measured[0][0]) return measured[0].slice(1);
    for (let i = 0; i < measured.length - 1; i++) {
      const hi = measured[i], lo = measured[i + 1];
      if (y <= hi[0] && y >= lo[0]) {
        const t = (hi[0] - y) / Math.max(0.0001, hi[0] - lo[0]);
        return hi.slice(1).map((v, k) => v + (lo[k + 1] - v) * t);
      }
    }
    return measured[measured.length - 1].slice(1);
  };
  const rowYs = [st.top, ...measured.map((p) => p[0]).filter((y) => y < st.top - 0.004 && y > 0.045), 0.045]
    .filter((y, i, arr) => i === 0 || y < arr[i - 1] - 0.002);
  const prof = rowYs.map((y) => [y, ...atY(y)]);
  // The foot, sole, heel, and sandal straps use the ANKLE centre, not
  // the hip axis. That also moves them back onto her real foot: the
  // measured foot runs z -0.017..0.130 in BODY space, and the old
  // hip-axis placement put the sole/heel about 0.032 too far forward.
  const ankle = atY(0.075);
  const cx = B.cx + sideSign * ankle[0] * scale;
  const cz = B.cz + ankle[1] * scale;
  const weightFor = (y) => {
    const tW = Math.min(1, Math.max(0, (y - 0.24) / 0.10));
    const fW = Math.min(1, Math.max(0, (0.11 - y) / 0.06));
    const cW = Math.max(0, 1 - tW - fW);
    return [thigh, calf, foot, tW, cW, fW];
  };
  prof.forEach(([y, centreX, centreZ, radiusX, radiusZ], row) => {
    const rowCx = B.cx + sideSign * centreX * scale;
    const rowCz = B.cz + centreZ * scale;
    for (let a = 0; a <= A; a++) {
      const th = -Math.PI + 2 * Math.PI * (a % A) / A;
      const px = rowCx + Math.sin(th) * radiusX * scale;
      const pz = rowCz + Math.cos(th) * radiusZ * scale;
      pos.push(px, y, pz);
      uv.push(a / A, 1 - row / Math.max(1, prof.length - 1));
      const w = weightFor(y);
      si.push(w[0], w[1], w[2], 0); sw.push(w[3], w[4], w[5], 0);
    }
  });
  for (let row = 0; row < prof.length - 1; row++) for (let a = 0; a < A; a++) {
    const i = row * (A + 1) + a, j = i + A + 1;
    idx.push(i, j, i + 1, i + 1, j, j + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return { shaft: geo, cx, cz, scale, st };
}
function buildBoots(base, spec, body) {
  const list = [];
  const sk = base.skeleton;
  const boots = spec.boots || {};
  // Guests carry shoesId instead of boots — map their shoe pick to a
  // real shape so their shoes change too (lace boots, heels, skates
  // read as platforms, sneakers, fuzzy slippers...).
  const byShoesId = { lace_boots: "knee", red_boots: "knee", boots: "chunky", black_boots: "chunky",
    ankle_boots: "chunky", tan_boots: "chunky", crystal_heels: "heel", heels: "heel",
    velvet_flats: "heel", flats: "heel", fuzzy_slippers: "fuzzy", sneakers: "sneaker",
    skate_shoes: "sneaker", violet_kicks: "sneaker", red_skates: "platform", white_skates: "platform",
    mary_janes: "platform", thigh_highs: "thighhigh", thighhigh_boots: "thighhigh" };
  const style = BOOT_STYLES[boots.style] ? boots.style
    : byShoesId[spec.shoesId] || (spec.shoes && spec.shoes[1] === "fuzzy" ? "fuzzy" : "chunky");
  const color = boots.color || (spec.shoes && spec.shoes[0]) || "#121014";
  const accent = boots.accent || (spec.top && spec.top[2]) || "#8c1020";
  const mat = bootMaterial(style, color, accent);
  const soleMat = clothMaterial(style === "sneaker" ? "#e8e8e8" : "#0a090c", { shine: true });
  for (const sideSign of [1, -1]) {
    const leg = bootLegGeometry(sk, sideSign, style, body);
    const footBone = sideSign > 0 ? "L_Foot" : "R_Foot";
    list.push(skinned(base, leg.shaft, mat));
    const footGeo = new THREE.SphereGeometry(0.034 * leg.scale, 18, 12);
    footGeo.scale(0.92, 0.72, 1.9);
    footGeo.translate(leg.cx, 0.038, leg.cz + 0.038);
    list.push(skinned(base, rigidGeometry(sk, footBone, footGeo), mat));
    const sole = new THREE.BoxGeometry(0.062 * leg.scale, leg.st.sole, leg.st.toe + 0.03);
    sole.translate(leg.cx, leg.st.sole / 2, leg.cz + 0.030);
    list.push(skinned(base, rigidGeometry(sk, footBone, sole), soleMat));
    if (leg.st.heel > 0.016) {
      const heel = new THREE.BoxGeometry(0.040 * leg.scale, leg.st.heel, 0.034);
      heel.translate(leg.cx, leg.st.heel / 2, leg.cz - 0.028);
      list.push(skinned(base, rigidGeometry(sk, footBone, heel), soleMat));
    }
    if (style === "sandal") {
      for (const dz of [0.055, 0.015]) {
        const strap = new THREE.TorusGeometry(0.032 * leg.scale, 0.006, 6, 18, Math.PI);
        strap.rotateY(Math.PI / 2); strap.translate(leg.cx, 0.045, leg.cz + dz);
        list.push(skinned(base, rigidGeometry(sk, footBone, strap), mat));
      }
    }
    // 2.4.87: real buckle straps on the taller boots — a strap band
    // at the shaft top and one at the ankle, each with a metal
    // buckle at the front, like the buckled boots in the pictures.
    if (style === "thighhigh" || style === "knee" || style === "platform" || style === "chunky") {
      const strapMat = clothMaterial(accent, { shine: true });
      const buckleMat = metal("#c8ccd4");
      for (const sy of [leg.st.top - 0.012, 0.085]) {
        if (sy < 0.06) continue;
        const band = new THREE.TorusGeometry(0.045 * leg.scale, 0.007, 6, 24);
        band.rotateX(Math.PI / 2); band.scale(1, 1, 0.92);
        band.translate(leg.cx, sy, leg.cz);
        list.push(skinned(base, rigidGeometry(sk, sy > 0.24 ? (sideSign > 0 ? "L_Thigh" : "R_Thigh") : (sideSign > 0 ? "L_Calf" : "R_Calf"), band), strapMat));
        const buckle = new THREE.BoxGeometry(0.02, 0.016, 0.006);
        buckle.translate(leg.cx, sy, leg.cz + 0.046 * leg.scale);
        list.push(skinned(base, rigidGeometry(sk, sy > 0.24 ? (sideSign > 0 ? "L_Thigh" : "R_Thigh") : (sideSign > 0 ? "L_Calf" : "R_Calf"), buckle), buckleMat));
      }
    }
  }
  return list;
}

/* -------------------------------------------------------------- ultra detail (2.4.89)
   Tony: "clothes look like cardboard cutouts moving when she
   does... straps, chains, studs, spikes, cuffs, hats, rips/tears,
   lace, sparkle — detailed style, less generic... i just want to
   get wardrobe right." The texture pass (pattern()) shades cloth;
   THIS pass builds the raised 3D detail on her figure: straps
   with buckles, hanging chain swags, stud/spike rows, wrist
   cuffs and arm warmers, layered lace, frayed rip strips,
   sparkle gems that glint as she moves, outfit hats, boot
   chains. Every piece is skinned — straps to the torso bones,
   chains and cuffs BLENDED across joints so they sway and bend
   with her walk and poses instead of riding rigid. Driven per
   outfit by its spec + id (outfitDetailProfile), so a corset
   outfit gets straps and studs, a lace set gets layered lace,
   a ripped set gets fray — the picture's detail, on her body. */
export function outfitDetailProfile(spec, outfitId = "") {
  const id = String(outfitId || "").toLowerCase();
  const top = (spec && spec.top) || [], bot = (spec && spec.bottom) || [], sk = spec && spec.skirt;
  const tk = top[1] || "", bk = bot[1] || "";
  const has = (...ws) => ws.some((w) => id.indexOf(w) !== -1);
  const p = { straps: false, chains: false, studs: false, spikes: false, cuffs: false, hat: null, rips: false, lace: false, sparkle: false, buckles: false, armWarmers: false, thighStrap: false };
  if (tk === "corset" || has("corset", "buckle", "bondage", "harness", "strap")) { p.straps = true; p.buckles = true; p.studs = true; }
  if (tk === "leather" || bk === "cargo" || has("leather", "bondage", "punk", "rock", "apocalypse", "biker")) { p.straps = true; p.studs = true; p.spikes = true; p.buckles = true; }
  if (bk === "shorts" || bk === "cargo" || has("shorts", "chain")) p.chains = true;
  if (sk && (sk.chain || sk.pattern === "studs")) { p.chains = true; p.studs = true; }
  if (has("chain")) p.chains = true;
  if (tk === "lace" || bk === "lace" || (sk && (sk.pattern === "lace" || sk.laceTrim)) || has("lace")) p.lace = true;
  if (tk === "sequin" || tk === "satin" || has("sequin", "sparkle", "glitter", "crystal", "star", "shimmer")) p.sparkle = true;
  if (bk === "ripped" || tk === "tattered" || bk === "tattered" || has("ripped", "torn", "distress", "tattered")) p.rips = true;
  if (has("spike", "spiked", "stud")) { p.studs = true; p.spikes = true; }
  if (has("cuff", "warmer", "sleeve")) { p.cuffs = true; p.armWarmers = true; }
  if (tk === "knit" || tk === "cardigan" || has("sweater", "hoodie", "knit")) p.armWarmers = true;
  if (has("thigh", "garter", "stocking")) p.thighStrap = true;
  if (spec && spec.hat) p.hat = "witch";
  else if (has("witch")) p.hat = "witch";
  else if (has("beanie", "winter", "snow")) p.hat = "beanie";
  else if (has("cap", "skate", "skater")) p.hat = "cap";
  else if (has("beret", "paris")) p.hat = "beret";
  else if (has("crown", "princess", "royal", "queen")) p.hat = "crown";
  else if (has("cowboy", "western")) p.hat = "cowboy";
  else if (has("cat", "kitty", "neko")) p.hat = "catears";
  else if (has("maid")) p.hat = "maid";
  else if (has("bunny")) p.hat = "bunny";
  // Her base black lace set stays exactly itself — lace + a soft
  // sparkle only, no straps/hats added to the undress floor.
  if (id === "lingerie_black_lace") return { straps: false, chains: false, studs: false, spikes: false, cuffs: false, hat: null, rips: false, lace: true, sparkle: true, buckles: false, armWarmers: false, thighStrap: false };
  if (spec && spec.bikini) { p.straps = true; p.buckles = true; p.sparkle = true; p.chains = false; p.cuffs = false; p.spikes = false; }
  // Less generic: every outfit carries SOME raised detail.
  if (!p.straps && !p.chains && !p.studs && !p.lace && !p.sparkle) { p.straps = true; p.studs = true; p.buckles = true; }
  return p;
}
function buildUltraDetail(base, spec, body, outfitId) {
  const list = [];
  if (!base?.isSkinnedMesh || !spec) return list;
  const sk = base.skeleton;
  const B = body || BODY;
  const cx = B.cx, cz = B.cz;
  const p = outfitDetailProfile(spec, outfitId);
  const top = spec.top || [], bot = spec.bottom || [];
  const topHex = top[0] || "#121014", altHex = top[2] || bot[2] || "#c0c0c8";
  const strapMat = clothMaterial("#17101a", { shine: true });
  const buckleMat = metal("#c8ccd4");
  const goldMat = metal("#c9a24a");
  const chainMat = metal("#c8ccd4");
  const laceMat = clothPatternMaterial("lace", topHex, altHex);
  const push = (geo, mat, glint) => {
    if (geo.computeVertexNormals) geo.computeVertexNormals();
    const m = skinned(base, geo, mat);
    if (glint != null) m.userData.glint = glint;
    list.push(m);
  };
  const rigid = (bone, geo, mat, glint) => push(rigidGeometry(sk, bone, geo), mat, glint);
  const blend = (a, b, fn, geo, mat, glint) => push(blendGeometry(sk, geo, a, b, fn), mat, glint);
  const sph = (bone, r, x, y, z, mat, glint) => { const g = new THREE.SphereGeometry(r, 10, 8); g.translate(x, y, z); rigid(bone, g, mat, glint); };
  // ---- straps with buckles + studs (waist, chest, shoulders) ----
  const strapBand = (y, r, bone, boneB, opts = {}) => {
    const g = new THREE.TorusGeometry(r, 0.009, 8, 36);
    g.rotateX(Math.PI / 2); g.scale(1, 1, 0.9); g.translate(cx, y, cz - 0.02);
    if (boneB) blend(bone, boneB, (x, yy) => Math.max(0, Math.min(1, (y + 0.02 - yy) / 0.05)), g, strapMat);
    else rigid(bone, g, strapMat);
    if (opts.buckle !== false) {
      const b = new THREE.BoxGeometry(0.03, 0.022, 0.007);
      b.translate(cx, y, cz - 0.02 + r * 0.9 + 0.006);
      rigid(bone, b, buckleMat);
      const pin = new THREE.BoxGeometry(0.004, 0.016, 0.009);
      pin.translate(cx, y, cz - 0.02 + r * 0.9 + 0.007);
      rigid(bone, pin, goldMat);
    }
    if (p.studs) for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      sph(bone, 0.0042, cx + Math.cos(a) * (r + 0.004), y, cz - 0.02 + Math.sin(a) * (r * 0.9 + 0.004), buckleMat, i * 0.7);
    }
    if (p.spikes && opts.spikes) for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      const sp = new THREE.ConeGeometry(0.004, 0.014, 6);
      sp.rotateX(Math.PI / 2); sp.rotateY(-a);
      sp.translate(cx + Math.cos(a) * (r + 0.008), y, cz - 0.02 + Math.sin(a) * (r * 0.9 + 0.008));
      rigid(bone, sp, buckleMat);
    }
  };
  if (p.straps) {
    strapBand(0.545, 0.104, "Hip", "Waist", { spikes: p.spikes });       // waist strap
    strapBand(0.632, 0.09, "Spine02", "Spine01", {});                    // underbust strap
    for (const s of [1, -1]) {                                           // shoulder straps
      const g = new THREE.BoxGeometry(0.02, 0.1, 0.006);
      g.rotateZ(s * -0.22); g.translate(cx + s * 0.055, 0.678, cz + 0.045);
      rigid("Spine02", g, strapMat);
      const b = new THREE.BoxGeometry(0.02, 0.016, 0.007);
      b.translate(cx + s * 0.062, 0.645, cz + 0.052);
      rigid("Spine02", b, buckleMat);
      if (p.spikes) for (let i = 0; i < 3; i++) {
        const sp = new THREE.ConeGeometry(0.004, 0.014, 6);
        sp.rotateX(Math.PI / 2); sp.translate(cx + s * (0.048 + i * 0.008), 0.7 - i * 0.012, cz + 0.055);
        rigid("Spine02", sp, buckleMat);
      }
    }
  }
  if (p.thighStrap) for (const s of [1, -1]) {
    const bone = s > 0 ? "L_Thigh" : "R_Thigh", calf = s > 0 ? "L_Calf" : "R_Calf";
    const g = new THREE.TorusGeometry(0.052, 0.007, 8, 24);
    g.rotateX(Math.PI / 2); g.translate(cx + s * 0.045, 0.365, cz - 0.012);
    blend(bone, calf, (x, y) => Math.max(0, Math.min(1, (0.38 - y) / 0.08)), g, strapMat);
    const b = new THREE.BoxGeometry(0.02, 0.016, 0.006);
    b.translate(cx + s * 0.045, 0.365, cz + 0.042);
    rigid(bone, b, buckleMat);
  }
  // ---- hanging chains (blended Hip -> Thigh so they sway) ----
  if (p.chains) {
    const swag = (side) => {
      const thigh = side > 0 ? "L_Thigh" : "R_Thigh";
      const x0 = cx + side * 0.095, x1 = cx + side * 0.02, x2 = cx + side * 0.075;
      const y0 = 0.535, y1 = 0.465, y2 = 0.405, z0 = cz + 0.045, z1 = cz + 0.085, z2 = cz + 0.05;
      const N = 11;
      for (let i = 0; i <= N; i++) {
        const t = i / N, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * x1 + t * t * x2;
        const y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
        const z = u * u * z0 + 2 * u * t * z1 + t * t * z2;
        const link = new THREE.TorusGeometry(0.0075, 0.0024, 6, 12);
        link.rotateY(i % 2 ? 0.6 : -0.6); link.rotateX(0.3);
        link.translate(x, y, z);
        blend("Hip", thigh, (lx, ly) => Math.max(0, Math.min(1, (0.535 - ly) / 0.13)), link, chainMat, i * 0.5);
      }
      sph(thigh, 0.007, x2, y2 - 0.012, z2, goldMat, 2); // charm at the low end
    };
    swag(1); swag(-1);
    // chest chain between the shoulder straps
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, x = cx - 0.055 + t * 0.11, y = 0.655 - Math.sin(t * Math.PI) * 0.028;
      const link = new THREE.TorusGeometry(0.0055, 0.002, 6, 10);
      link.rotateY(i % 2 ? 0.5 : -0.5); link.translate(x, y, cz + 0.058);
      rigid("Spine02", link, chainMat, i * 0.6);
    }
  }
  // ---- cuffs + arm warmers ----
  if (p.cuffs || p.lace || p.armWarmers) {
    for (const s of [1, -1]) {
      const fore = s > 0 ? "L_Forearm" : "R_Forearm", hand = s > 0 ? "L_Hand" : "R_Hand";
      const wx = s * 0.152, wy = 0.505, wz = 0.05;
      if (p.armWarmers) {
        const g = new THREE.CylinderGeometry(0.033, 0.036, 0.1, 18, 1, true);
        g.translate(wx, wy + 0.055, wz);
        blend(fore, hand, (x, y) => Math.max(0, Math.min(1, (0.56 - y) / 0.1)), g, top[1] === "stripes" ? clothPatternMaterial("stripes", topHex, altHex) : clothMaterial(topHex));
      }
      if (p.cuffs || p.lace) {
        const g = new THREE.CylinderGeometry(0.032, 0.035, 0.03, 18, 1, true);
        g.translate(wx, wy, wz);
        blend(fore, hand, (x, y) => Math.max(0, Math.min(1, (0.52 - y) / 0.05)), g, p.lace ? laceMat : strapMat);
        if (p.spikes) for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const sp = new THREE.ConeGeometry(0.0038, 0.012, 6);
          sp.rotateX(Math.PI / 2); sp.rotateY(-a);
          sp.translate(wx + Math.cos(a) * 0.036, wy, wz + Math.sin(a) * 0.036);
          rigid(fore, sp, buckleMat);
        }
        if (p.studs) for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.4;
          sph(fore, 0.0036, wx + Math.cos(a) * 0.035, wy + 0.012, wz + Math.sin(a) * 0.035, buckleMat, i);
        }
      }
    }
  }
  // ---- layered lace ----
  if (p.lace) {
    const collar = new THREE.TorusGeometry(0.066, 0.009, 8, 28);
    collar.rotateX(Math.PI / 2); collar.translate(cx, 0.698, cz - 0.025);
    rigid("Spine02", collar, laceMat);
    if (spec.skirt) {
      const s2 = spec.skirt, yLow = LEN[s2.len] ?? 0.35, flare = FLARE[s2.len] ?? 0.05;
      const legMax = s2.len === "gown" ? 0.8 : 0.9;
      push(skirtGeometry(sk, { yLow, flare, folds: (s2.folds || 9) + 4, legMax, from: 0.76, shell: 1.055, rows: 3, body: B }), laceMat);
    }
    if (bot[1] === "thighhigh") for (const s of [1, -1]) {
      const bone = s > 0 ? "L_Thigh" : "R_Thigh";
      const g = new THREE.TorusGeometry(0.053, 0.008, 8, 24);
      g.rotateX(Math.PI / 2); g.translate(cx + s * 0.045, 0.39, cz - 0.012);
      rigid(bone, g, laceMat);
    }
  }
  // ---- frayed rips: hanging torn strips + threads (skin shows
  // through the texture holes; these are the raised torn edges) ----
  if (p.rips) {
    for (const s of [1, -1]) {
      const thigh = s > 0 ? "L_Thigh" : "R_Thigh", calf = s > 0 ? "L_Calf" : "R_Calf";
      const denim = clothMaterial(bot[0] && bot[0] !== "skin" ? bot[0] : topHex);
      for (let i = 0; i < 4; i++) {
        const g = new THREE.BoxGeometry(0.009, 0.045 + (i % 2) * 0.02, 0.0025);
        g.rotateX(0.25 + i * 0.06); g.rotateZ((i - 1.5) * 0.12);
        g.translate(cx + s * 0.045 + (i - 1.5) * 0.012, 0.3 - (i % 2) * 0.03, cz + 0.04);
        blend(thigh, calf, (x, y) => Math.max(0, Math.min(1, (0.32 - y) / 0.1)), g, denim);
        const th = new THREE.CylinderGeometry(0.0012, 0.0012, 0.03, 4);
        th.translate(cx + s * 0.045 + (i - 1.5) * 0.012, 0.275 - (i % 2) * 0.03, cz + 0.045);
        blend(thigh, calf, (x, y) => Math.max(0, Math.min(1, (0.3 - y) / 0.1)), th, clothMaterial("#d8d0c0"));
      }
    }
  }
  // ---- sparkle gems (glint animated by the world tick) ----
  if (p.sparkle) {
    const gem = (bone, x, y, z, phase) => {
      const g = new THREE.OctahedronGeometry(0.006, 0);
      g.scale(1, 1.4, 0.6); g.translate(x, y, z);
      rigid(bone, g, metal(altHex === "#c0c0c8" ? "#e8c85a" : altHex, altHex === "#c0c0c8" ? "#e8c85a" : altHex), phase);
    };
    gem("Spine02", cx, 0.632, cz + 0.075, 0);
    gem("Hip", cx, 0.545, cz + 0.085, 1.3);
    gem("Spine02", cx - 0.05, 0.66, cz + 0.06, 2.1);
    gem("Spine02", cx + 0.05, 0.66, cz + 0.06, 3.4);
    if (spec.skirt) for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      gem("Hip", cx + Math.cos(a) * 0.1, 0.42, cz - 0.02 + Math.sin(a) * 0.095, i * 0.9);
    }
  }
  // ---- outfit hat (spec.hat witch is built in buildGarments) ----
  if (p.hat && !spec.hat) {
    const hatMat = clothMaterial(topHex);
    const hy = 0.935, hz = 0.05;
    if (p.hat === "cowboy") {
      const brim = new THREE.CylinderGeometry(0.16, 0.165, 0.01, 32); brim.scale(1, 1, 1.15); brim.translate(cx, hy, hz); rigid("Head", brim, hatMat);
      const crown = new THREE.SphereGeometry(0.075, 18, 12); crown.scale(1, 0.75, 1.1); crown.translate(cx, hy + 0.035, hz); rigid("Head", crown, hatMat);
      const band = new THREE.CylinderGeometry(0.077, 0.08, 0.02, 24, 1, true); band.translate(cx, hy + 0.012, hz); rigid("Head", band, clothMaterial(altHex));
    } else if (p.hat === "catears") {
      const band = new THREE.TorusGeometry(0.082, 0.008, 8, 24, Math.PI); band.rotateY(Math.PI / 2); band.translate(cx, 0.9, hz); rigid("Head", band, hatMat);
      for (const s of [1, -1]) { const ear = new THREE.ConeGeometry(0.024, 0.05, 4); ear.rotateZ(s * -0.25); ear.translate(cx + s * 0.055, 0.975, hz); rigid("Head", ear, hatMat); const inner = new THREE.ConeGeometry(0.012, 0.03, 4); inner.rotateZ(s * -0.25); inner.translate(cx + s * 0.055, 0.97, hz + 0.012); rigid("Head", inner, clothMaterial("#f2a8c4")); }
    } else if (p.hat === "maid") {
      const band = new THREE.TorusGeometry(0.08, 0.01, 8, 24, Math.PI); band.rotateY(Math.PI / 2); band.translate(cx, 0.905, hz); rigid("Head", band, clothMaterial("#f4f0ea"));
      for (const s of [1, -1]) { const g = new THREE.ConeGeometry(0.018, 0.04, 4); g.rotateZ(s * 1.35); g.scale(1, 1, 0.45); g.translate(cx + s * 0.03, 0.96, hz + 0.01); rigid("Head", g, clothMaterial("#f4f0ea")); }
    } else if (p.hat === "bunny") {
      const band = new THREE.TorusGeometry(0.082, 0.008, 8, 24, Math.PI); band.rotateY(Math.PI / 2); band.translate(cx, 0.9, hz); rigid("Head", band, hatMat);
      for (const s of [1, -1]) { const ear = new THREE.CylinderGeometry(0.014, 0.018, 0.11, 10); ear.rotateZ(s * -0.18); ear.translate(cx + s * 0.045, 1.0, hz); rigid("Head", ear, hatMat); const tip = new THREE.SphereGeometry(0.015, 10, 8); tip.translate(cx + s * 0.055, 1.055, hz); rigid("Head", tip, hatMat); }
    } else if (p.hat === "beanie") {
      const g = new THREE.SphereGeometry(0.088, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55); g.scale(1, 0.85, 1); g.translate(cx, 0.905, hz); rigid("Head", g, hatMat);
      const band = new THREE.CylinderGeometry(0.089, 0.09, 0.024, 24, 1, true); band.translate(cx, 0.912, hz); rigid("Head", band, clothMaterial(altHex));
    } else if (p.hat === "cap") {
      const g = new THREE.SphereGeometry(0.086, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5); g.scale(1, 0.8, 1.05); g.translate(cx, 0.908, hz); rigid("Head", g, hatMat);
      const brim = new THREE.CylinderGeometry(0.075, 0.075, 0.006, 20, 1, false, -0.7, 1.4); brim.scale(1, 1, 1.3); brim.translate(cx, 0.918, hz + 0.04); rigid("Head", brim, clothMaterial(altHex));
    } else if (p.hat === "beret") {
      const g = new THREE.SphereGeometry(0.095, 20, 12); g.scale(1.05, 0.32, 1.05); g.rotateZ(0.18); g.translate(cx + 0.01, 0.945, hz); rigid("Head", g, hatMat);
      sph("Head", 0.008, cx + 0.01, 0.975, hz, hatMat);
    } else if (p.hat === "crown") {
      const band = new THREE.CylinderGeometry(0.062, 0.066, 0.026, 20, 1, true); band.translate(cx, 0.955, hz); rigid("Head", band, goldMat);
      for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; const sp = new THREE.ConeGeometry(0.009, 0.03, 4); sp.translate(cx + Math.cos(t) * 0.062, 0.982, hz + Math.sin(t) * 0.062); rigid("Head", sp, goldMat); }
      sph("Head", 0.007, cx, 0.955, hz + 0.065, metal("#8a5cff", "#8a5cff"), 1);
    } else if (p.hat === "witch") {
      const brim = new THREE.CylinderGeometry(0.21, 0.215, 0.012, 40); brim.translate(cx, hy, hz); rigid("Head", brim, hatMat);
      const cone = new THREE.ConeGeometry(0.115, 0.27, 32, 6, true); cone.translate(cx, hy + 0.135, hz); rigid("Head", cone, hatMat);
      const band = new THREE.CylinderGeometry(0.113, 0.116, 0.03, 32, 1, true); band.translate(cx, hy + 0.02, hz); rigid("Head", band, clothMaterial(altHex));
    }
  }
  // ---- boot chains + toe studs ----
  const bStyle = (spec.boots && spec.boots.style) || "";
  if (bStyle === "platform" || bStyle === "chunky" || bStyle === "knee" || bStyle === "thighhigh") {
    for (const s of [1, -1]) {
      const calf = s > 0 ? "L_Calf" : "R_Calf", foot = s > 0 ? "L_Foot" : "R_Foot";
      const ax = cx + s * 0.036, az = cz - 0.032;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const link = new THREE.TorusGeometry(0.006, 0.002, 6, 10);
        link.rotateY(i % 2 ? 0.6 : -0.6);
        link.translate(ax + Math.cos(a) * 0.042, 0.095, az + Math.sin(a) * 0.044);
        blend(calf, foot, (x, y) => Math.max(0, Math.min(1, (0.11 - y) / 0.05)), link, chainMat, i * 0.4);
      }
      for (let i = 0; i < 3; i++) sph(foot, 0.004, ax + (i - 1) * 0.016, 0.045, az + 0.075, buckleMat, i);
    }
  }
  return list;
}

export function buildGarments(base, spec, body, outfitId) {
  // body: the WEARER's radius profile (BODY = Aimmianna's by default).
  // A guest with a different build needs her own profile or the skirt
  // sits on the wrong axis and her legs poke out (Autumn, 2.4.39).
  const list = [];
  if (!spec || !base?.isSkinnedMesh) return list;
  const sk = base.skeleton;
  // 2.4.92: each garment piece builds in isolation — one piece
  // failing (a bad geometry input, a missing bone) must not drop
  // the rest of the outfit or fail the whole pick. Boots and
  // ultra-detail already worked this way; now every piece does.
  const piece = (name, build) => {
    try { build(); }
    catch (e) { console.warn("3D garment piece unavailable (" + name + "); the rest of the outfit still shows.", e); }
  };
  piece("skirt", () => { if (spec.skirt) {
    const s = spec.skirt, yLow = LEN[s.len] ?? 0.35, flare = FLARE[s.len] ?? 0.05;
    // 2.4.92: NaN folds would bake NaN vertices (an invisible
    // skirt); a missing folds count means a plain nine-fold skirt.
    const folds = Number.isFinite(s.folds) ? s.folds : 9;
    const legMax = s.len === "gown" ? 0.8 : 0.9;
    if (s.under) list.push(skinned(base, skirtGeometry(sk, { yLow: yLow - 0.005, flare: flare * 0.85, folds: folds + 3, legMax, extra: -0.004, yTop: 0.47, body }), clothMaterial(s.under)));
    const mainOpt = { yLow: s.under ? yLow + 0.06 : yLow, flare, folds, legMax, ragged: s.ragged, slit: s.len === "sarong", rows: s.len === "gown" ? 20 : 12, body };
    // 2.4.49: a patterned skirt (plaid, stripes, check, lace, studs)
    // gets a canvas pattern texture instead of a solid colour; a waist
    // chain is a metallic torus at the skirt waist.
    const skirtMat = s.pattern ? clothPatternMaterial(s.pattern, s.color, s.patternAlt || "#e8e8e8") : clothMaterial(s.color, { opacity: s.sheer });
    list.push(skinned(base, skirtGeometry(sk, { yLow: s.under ? yLow + 0.06 : yLow, flare, folds, legMax, ragged: s.ragged, slit: s.len === "sarong", rows: s.len === "gown" ? 20 : 12, body }), skirtMat));
    if (s.trim) list.push(skinned(base, skirtGeometry(sk, { ...mainOpt, from: s.len === "gown" ? 0.93 : 0.82, shell: 1.025, rows: 3 }), clothMaterial(s.trim)));
    // 2.4.72: lace trim shell at the hem — real lace cloth, scalloped.
    if (s.laceTrim) list.push(skinned(base, skirtGeometry(sk, { ...mainOpt, from: 0.86, shell: 1.03, rows: 3 }), clothPatternMaterial("lace", s.color, s.laceTrim)));
    // 2.4.87: a layered ruffle hem — a second, shorter shell with
    // its own folds riding just outside the main skirt, so minis
    // and knee skirts read as layered like the pictures instead of
    // one smooth cone. Gowns keep their underlayer instead.
    if (s.len === "mini" || s.len === "knee") {
      list.push(skinned(base, skirtGeometry(sk, { ...mainOpt, from: 0.7, shell: 1.045, rows: 3, folds: folds + 5 }), clothMaterial(s.trim || s.color)));
    }
    if (s.chain) {
      // 2.4.87: a real chain — individual links around the waist,
      // alternating tilt, instead of one smooth torus.
      const linkMat = metal("#c8ccd4");
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const link = new THREE.TorusGeometry(0.011, 0.0032, 6, 12);
        link.rotateY(a); link.rotateX(i % 2 ? 0.5 : -0.5);
        link.translate(0.006 + Math.cos(a) * 0.108, 0.53 - Math.abs(Math.sin(a)) * 0.008, 0.035 + Math.sin(a) * 0.1);
        list.push(skinned(base, rigidGeometry(sk, "Hip", link), linkMat));
      }
    }
  } });
  // 2.4.72: her boots/shoes are real geometry now and change with
  // the outfit (thigh-highs, platforms, sneakers, heels...).
  try { for (const m of buildBoots(base, spec, body)) list.push(m); }
  catch (e) { console.warn("Boots unavailable; shoe repaint still shows.", e); }
  piece("hat", () => { if (spec.hat) {
    const g = new THREE.Group();
    const brim = new THREE.CylinderGeometry(0.21, 0.215, 0.012, 40);
    brim.translate(0.005, 0.935, 0.05);
    const cone = new THREE.ConeGeometry(0.115, 0.27, 32, 6, true);
    // bend the tip back a little, witch-style
    const p = cone.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = Math.max(0, p.getY(i) + 0.135); p.setZ(i, p.getZ(i) - Math.pow(y / 0.27, 2.2) * 0.07); p.setX(i, p.getX(i) + Math.pow(y / 0.27, 3) * 0.02); }
    cone.translate(0.005, 0.935 + 0.135, 0.05);
    const band = new THREE.CylinderGeometry(0.113, 0.116, 0.03, 32, 1, true);
    band.translate(0.005, 0.955, 0.05);
    for (const [geo, col] of [[brim, spec.hat], [cone, spec.hat], [band, "#5d2a8f"]]) {
      geo.computeVertexNormals();
      list.push(skinned(base, rigidGeometry(sk, "Head", geo), clothMaterial(col)));
    }
  } });
  piece("collar", () => { if (spec.collar) {
    const geo = new THREE.CylinderGeometry(0.085, 0.06, 0.075, 36, 1, true, Math.PI * 0.15, Math.PI * 1.7);
    geo.rotateY(Math.PI / 2);
    geo.translate(0.006, 0.745, 0.035);
    list.push(skinned(base, rigidGeometry(sk, "Spine02", geo), clothMaterial(spec.collar, { opacity: 0.9 })));
  } });
  piece("flashlight", () => { if (spec.flashlight) {
    const body = new THREE.CylinderGeometry(0.013, 0.013, 0.09, 14);
    body.translate(-0.088, 0.45, 0.08);
    const head = new THREE.CylinderGeometry(0.019, 0.014, 0.025, 14);
    head.translate(-0.088, 0.395, 0.08);
    const lens = new THREE.CircleGeometry(0.017, 14);
    lens.rotateX(Math.PI / 2); lens.translate(-0.088, 0.382, 0.08);
    list.push(skinned(base, rigidGeometry(sk, "Hip", body), clothMaterial("#2b2b2e", { shine: true })));
    list.push(skinned(base, rigidGeometry(sk, "Hip", head), clothMaterial("#3a3a3e", { shine: true })));
    const lm = clothMaterial("#fff6c8"); lm.emissive.set("#fff2b0"); lm.emissiveIntensity = 1.2;
    list.push(skinned(base, rigidGeometry(sk, "Hip", lens), lm));
  } });
  // 2.4.49: dress-up accessories — small 3D pieces that show exactly
  // what the wardrobe pick says. Choker (neck), necklace + pendant
  // (chest), belly chain (waist), bag (hip, with a chain strap). They
  // ride on the outfit spec (an outfit can carry its own choker/bag)
  // or on a guest's extras pick. Earrings, rings and bracelets are too
  // small to read on the 3D figure — they need portrait-layer pictures,
  // which this build does not have; they are not faked on the figure.
  piece("choker", () => { if (spec.choker) {
    const geo = new THREE.TorusGeometry(0.062, 0.008, 8, 32);
    geo.rotateX(Math.PI / 2); geo.translate(0.006, 0.70, 0.035);
    list.push(skinned(base, rigidGeometry(sk, "Spine02", geo), metal(spec.choker === true ? "#1a1512" : spec.choker)));
    // 2.4.87: her choker carries a little cross pendant at the
    // front, like the pictures — a plain ring read as a collar.
    const pv = new THREE.BoxGeometry(0.006, 0.024, 0.004); pv.translate(0.006, 0.678, 0.1);
    const ph = new THREE.BoxGeometry(0.016, 0.005, 0.004); ph.translate(0.006, 0.683, 0.1);
    list.push(skinned(base, rigidGeometry(sk, "Spine02", pv), metal("#c8ccd4")));
    list.push(skinned(base, rigidGeometry(sk, "Spine02", ph), metal("#c8ccd4")));
  } });
  piece("necklace", () => { if (spec.necklace) {
    const geo = new THREE.TorusGeometry(0.078, 0.004, 8, 32);
    geo.rotateX(Math.PI / 2); geo.translate(0.006, 0.68, 0.035);
    list.push(skinned(base, rigidGeometry(sk, "Spine02", geo), metal("#c8ccd4")));
    const pendant = new THREE.SphereGeometry(0.012, 12, 8);
    pendant.translate(0.006, 0.63, 0.10);
    list.push(skinned(base, rigidGeometry(sk, "Spine02", pendant), metal(spec.necklace === true ? "#8a5cff" : spec.necklace, spec.necklace === true ? "#6a3cff" : spec.necklace)));
  } });
  piece("bellychain", () => { if (spec.bellychain) {
    const geo = new THREE.TorusGeometry(0.11, 0.005, 8, 40);
    geo.rotateX(Math.PI / 2); geo.translate(0.006, 0.50, 0.035);
    list.push(skinned(base, rigidGeometry(sk, "Hip", geo), metal("#c8ccd4")));
  } });
  piece("bag", () => { if (spec.bag) {
    const style = typeof spec.bag === "string" ? spec.bag : "tote";
    const col = style === "studded" ? "#1a1512" : style === "chain" ? "#2a1a20" : style === "backpack" ? "#3a1a2a" : "#1a1512";
    const box = new THREE.BoxGeometry(0.09, 0.11, 0.03);
    box.translate(-0.14, 0.42, 0.04);
    list.push(skinned(base, rigidGeometry(sk, "Hip", box), clothMaterial(col, { shine: style === "chain" })));
    const clasp = new THREE.SphereGeometry(0.008, 10, 8);
    clasp.translate(-0.14, 0.46, 0.06);
    list.push(skinned(base, rigidGeometry(sk, "Hip", clasp), metal("#c9a24a")));
    if (style === "studded") {
      for (const [dx, dy] of [[-0.03, 0.03], [0.03, 0.03], [-0.03, -0.03], [0.03, -0.03], [0, 0]]) {
        const stud = new THREE.SphereGeometry(0.005, 8, 6);
        stud.translate(-0.14 + dx, 0.42 + dy, 0.058);
        list.push(skinned(base, rigidGeometry(sk, "Hip", stud), metal("#c8ccd4")));
      }
    }
    if (style === "chain") {
      // a chain strap up over the shoulder (rigid to Hip, like the bag)
      const strap = new THREE.CylinderGeometry(0.003, 0.003, 0.16, 6);
      strap.rotateZ(0.42); strap.translate(-0.115, 0.55, 0.045);
      list.push(skinned(base, rigidGeometry(sk, "Hip", strap), metal("#c8ccd4")));
    }
  } });
  // 2.4.89: ultra-detail pieces (straps/chains/studs/cuffs/hats/
  // lace/rips/sparkle) ride her bones on top of the garments.
  try { for (const m of buildUltraDetail(base, spec, body, outfitId)) list.push(m); }
  catch (e) { console.warn("Ultra wardrobe detail unavailable; base garments still show.", e); }
  return list;
}

/* -------------------------------------------------------------- accessories (2.4.87)
   Tony: "accessories collection" — a real accessories wardrobe she
   can wear: chokers, necklaces, earrings, bracelets/cuffs, rings,
   hair bows/clips, belts, bags, sunglasses, hats. One pick per
   slot; slots stack with each other and with any outfit. Pieces
   are spec-driven procedural 3D (Tony will send purse/accessory
   photos later — those wire in under the nobody-in-them rule;
   until then these are her collection). Every piece is skinned
   to the bone it rides so it moves with her. */
// 2.4.93 wardrobe SETS (Tony, 2026-12-25): completed sets grant stat
// bonuses and a money-earned bonus; sets have tiers, fusion and
// evolution, and duplicates always have options. See WARDROBE_SET_RULES.
export const WARDROBE_SETS = {
 "app_goth_velvet_corset": {
  "label": "Velvet Corset Set",
  "family": "goth",
  "avatar": "aimmianna",
  "pieces": [
   "app_goth_velvet_corset_chain_d_ring_mini",
   "app_goth_velvet_corset_lace_trim_knee_skirt",
   "app_goth_velvet_corset_floor_gown_skirt",
   "app_goth_velvet_corset_thigh_high_stocking_set",
   "app_goth_velvet_corset_lace_up_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Moonlit Recline pose + Vampire Glam salon makeup option"
    }
   }
  }
 },
 "app_goth_lace_harness_top": {
  "label": "Lace Harness Top Set",
  "family": "goth",
  "avatar": "aimmianna",
  "pieces": [
   "app_goth_lace_harness_top_chain_d_ring_mini",
   "app_goth_lace_harness_top_lace_trim_knee_skirt",
   "app_goth_lace_harness_top_floor_gown_skirt",
   "app_goth_lace_harness_top_thigh_high_stocking_set",
   "app_goth_lace_harness_top_lace_up_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Moonlit Recline pose + Vampire Glam salon makeup option"
    }
   }
  }
 },
 "app_goth_chainmail_mesh_top": {
  "label": "Chainmail Mesh Top Set",
  "family": "goth",
  "avatar": "aimmianna",
  "pieces": [
   "app_goth_chainmail_mesh_top_chain_d_ring_mini",
   "app_goth_chainmail_mesh_top_lace_trim_knee_skirt",
   "app_goth_chainmail_mesh_top_floor_gown_skirt",
   "app_goth_chainmail_mesh_top_thigh_high_stocking_set",
   "app_goth_chainmail_mesh_top_lace_up_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Moonlit Recline pose + Vampire Glam salon makeup option"
    }
   }
  }
 },
 "app_goth_tattered_moon_gown_top": {
  "label": "Tattered Moon Gown Top Set",
  "family": "goth",
  "avatar": "aimmianna",
  "pieces": [
   "app_goth_tattered_moon_gown_top_chain_d_ring_mini",
   "app_goth_tattered_moon_gown_top_lace_trim_knee_skirt",
   "app_goth_tattered_moon_gown_top_floor_gown_skirt",
   "app_goth_tattered_moon_gown_top_thigh_high_stocking_set",
   "app_goth_tattered_moon_gown_top_lace_up_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Moonlit Recline pose + Vampire Glam salon makeup option"
    }
   }
  }
 },
 "app_goth_satin_vampire_blouse": {
  "label": "Satin Vampire Blouse Set",
  "family": "goth",
  "avatar": "aimmianna",
  "pieces": [
   "app_goth_satin_vampire_blouse_chain_d_ring_mini",
   "app_goth_satin_vampire_blouse_lace_trim_knee_skirt",
   "app_goth_satin_vampire_blouse_floor_gown_skirt",
   "app_goth_satin_vampire_blouse_thigh_high_stocking_set",
   "app_goth_satin_vampire_blouse_lace_up_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Moonlit Recline pose + Vampire Glam salon makeup option"
    }
   }
  }
 },
 "app_goth_buckle_strap_bustier": {
  "label": "Buckle Strap Bustier Set",
  "family": "goth",
  "avatar": "aimmianna",
  "pieces": [
   "app_goth_buckle_strap_bustier_chain_d_ring_mini",
   "app_goth_buckle_strap_bustier_lace_trim_knee_skirt",
   "app_goth_buckle_strap_bustier_floor_gown_skirt",
   "app_goth_buckle_strap_bustier_thigh_high_stocking_set",
   "app_goth_buckle_strap_bustier_lace_up_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Moonlit Recline pose + Vampire Glam salon makeup option"
    }
   }
  }
 },
 "app_grunge_crimson_plaid_flannel": {
  "label": "Crimson Plaid Flannel Set",
  "family": "grunge",
  "avatar": "aimmianna",
  "pieces": [
   "app_grunge_crimson_plaid_flannel_ripped_stonewash_jeans",
   "app_grunge_crimson_plaid_flannel_olive_cargo_pants",
   "app_grunge_crimson_plaid_flannel_denim_cutoff_shorts",
   "app_grunge_crimson_plaid_flannel_black_skinny_jeans",
   "app_grunge_crimson_plaid_flannel_high_waist_swim_shorts_set"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+job",
     "label": "Night Run skate spot option + Studio Session job pay tier"
    }
   }
  }
 },
 "app_grunge_skull_graphic_tee": {
  "label": "Skull Graphic Tee Set",
  "family": "grunge",
  "avatar": "aimmianna",
  "pieces": [
   "app_grunge_skull_graphic_tee_ripped_stonewash_jeans",
   "app_grunge_skull_graphic_tee_olive_cargo_pants",
   "app_grunge_skull_graphic_tee_denim_cutoff_shorts",
   "app_grunge_skull_graphic_tee_black_skinny_jeans",
   "app_grunge_skull_graphic_tee_high_waist_swim_shorts_set"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+job",
     "label": "Night Run skate spot option + Studio Session job pay tier"
    }
   }
  }
 },
 "app_grunge_faded_band_hoodie": {
  "label": "Faded Band Hoodie Set",
  "family": "grunge",
  "avatar": "aimmianna",
  "pieces": [
   "app_grunge_faded_band_hoodie_ripped_stonewash_jeans",
   "app_grunge_faded_band_hoodie_olive_cargo_pants",
   "app_grunge_faded_band_hoodie_denim_cutoff_shorts",
   "app_grunge_faded_band_hoodie_black_skinny_jeans",
   "app_grunge_faded_band_hoodie_high_waist_swim_shorts_set"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+job",
     "label": "Night Run skate spot option + Studio Session job pay tier"
    }
   }
  }
 },
 "app_grunge_violet_plaid_flannel": {
  "label": "Violet Plaid Flannel Set",
  "family": "grunge",
  "avatar": "aimmianna",
  "pieces": [
   "app_grunge_violet_plaid_flannel_ripped_stonewash_jeans",
   "app_grunge_violet_plaid_flannel_olive_cargo_pants",
   "app_grunge_violet_plaid_flannel_denim_cutoff_shorts",
   "app_grunge_violet_plaid_flannel_black_skinny_jeans",
   "app_grunge_violet_plaid_flannel_high_waist_swim_shorts_set"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+job",
     "label": "Night Run skate spot option + Studio Session job pay tier"
    }
   }
  }
 },
 "app_grunge_leather_moto_jacket": {
  "label": "Leather Moto Jacket Set",
  "family": "grunge",
  "avatar": "aimmianna",
  "pieces": [
   "app_grunge_leather_moto_jacket_ripped_stonewash_jeans",
   "app_grunge_leather_moto_jacket_olive_cargo_pants",
   "app_grunge_leather_moto_jacket_denim_cutoff_shorts",
   "app_grunge_leather_moto_jacket_black_skinny_jeans",
   "app_grunge_leather_moto_jacket_high_waist_swim_shorts_set"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+job",
     "label": "Night Run skate spot option + Studio Session job pay tier"
    }
   }
  }
 },
 "app_grunge_striped_long_sleeve": {
  "label": "Striped Long-Sleeve Set",
  "family": "grunge",
  "avatar": "aimmianna",
  "pieces": [
   "app_grunge_striped_long_sleeve_ripped_stonewash_jeans",
   "app_grunge_striped_long_sleeve_olive_cargo_pants",
   "app_grunge_striped_long_sleeve_denim_cutoff_shorts",
   "app_grunge_striped_long_sleeve_black_skinny_jeans",
   "app_grunge_striped_long_sleeve_high_waist_swim_shorts_set"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+job",
     "label": "Night Run skate spot option + Studio Session job pay tier"
    }
   }
  }
 },
 "app_alt_rose_graphic_street_tee": {
  "label": "Rose Graphic Street Tee Set",
  "family": "alt",
  "avatar": "aimmianna",
  "pieces": [
   "app_alt_rose_graphic_street_tee_violet_cargo_pants",
   "app_alt_rose_graphic_street_tee_stripe_stocking_mini",
   "app_alt_rose_graphic_street_tee_rose_print_skirt",
   "app_alt_rose_graphic_street_tee_satin_lounge_pants",
   "app_alt_rose_graphic_street_tee_wrap_sarong_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+ar",
     "label": "Barista Bar beach spot option + Star Frame AR option"
    }
   }
  }
 },
 "app_alt_mesh_layer_top": {
  "label": "Mesh Layer Top Set",
  "family": "alt",
  "avatar": "aimmianna",
  "pieces": [
   "app_alt_mesh_layer_top_violet_cargo_pants",
   "app_alt_mesh_layer_top_stripe_stocking_mini",
   "app_alt_mesh_layer_top_rose_print_skirt",
   "app_alt_mesh_layer_top_satin_lounge_pants",
   "app_alt_mesh_layer_top_wrap_sarong_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+ar",
     "label": "Barista Bar beach spot option + Star Frame AR option"
    }
   }
  }
 },
 "app_alt_striped_cardigan": {
  "label": "Striped Cardigan Set",
  "family": "alt",
  "avatar": "aimmianna",
  "pieces": [
   "app_alt_striped_cardigan_violet_cargo_pants",
   "app_alt_striped_cardigan_stripe_stocking_mini",
   "app_alt_striped_cardigan_rose_print_skirt",
   "app_alt_striped_cardigan_satin_lounge_pants",
   "app_alt_striped_cardigan_wrap_sarong_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+ar",
     "label": "Barista Bar beach spot option + Star Frame AR option"
    }
   }
  }
 },
 "app_alt_moon_graphic_hoodie": {
  "label": "Moon Graphic Hoodie Set",
  "family": "alt",
  "avatar": "aimmianna",
  "pieces": [
   "app_alt_moon_graphic_hoodie_violet_cargo_pants",
   "app_alt_moon_graphic_hoodie_stripe_stocking_mini",
   "app_alt_moon_graphic_hoodie_rose_print_skirt",
   "app_alt_moon_graphic_hoodie_satin_lounge_pants",
   "app_alt_moon_graphic_hoodie_wrap_sarong_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+ar",
     "label": "Barista Bar beach spot option + Star Frame AR option"
    }
   }
  }
 },
 "app_alt_piped_satin_camisole": {
  "label": "Piped Satin Camisole Set",
  "family": "alt",
  "avatar": "aimmianna",
  "pieces": [
   "app_alt_piped_satin_camisole_violet_cargo_pants",
   "app_alt_piped_satin_camisole_stripe_stocking_mini",
   "app_alt_piped_satin_camisole_rose_print_skirt",
   "app_alt_piped_satin_camisole_satin_lounge_pants",
   "app_alt_piped_satin_camisole_wrap_sarong_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+ar",
     "label": "Barista Bar beach spot option + Star Frame AR option"
    }
   }
  }
 },
 "app_alt_sequin_star_top": {
  "label": "Sequin Star Top Set",
  "family": "alt",
  "avatar": "aimmianna",
  "pieces": [
   "app_alt_sequin_star_top_violet_cargo_pants",
   "app_alt_sequin_star_top_stripe_stocking_mini",
   "app_alt_sequin_star_top_rose_print_skirt",
   "app_alt_sequin_star_top_satin_lounge_pants",
   "app_alt_sequin_star_top_wrap_sarong_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+ar",
     "label": "Barista Bar beach spot option + Star Frame AR option"
    }
   }
  }
 },
 "app_emo_crimson_emo_hoodie": {
  "label": "Crimson Emo Hoodie Set",
  "family": "emo",
  "avatar": "aimmianna",
  "pieces": [
   "app_emo_crimson_emo_hoodie_black_ripped_skinnies",
   "app_emo_crimson_emo_hoodie_plaid_emo_mini",
   "app_emo_crimson_emo_hoodie_striped_thigh_highs_set",
   "app_emo_crimson_emo_hoodie_crimson_shorts_set",
   "app_emo_crimson_emo_hoodie_cut_out_halter_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+music",
     "label": "Wall Lean pose option + Emo Classics stereo playlist option"
    }
   }
  }
 },
 "app_emo_skeleton_hand_hoodie": {
  "label": "Skeleton Hand Hoodie Set",
  "family": "emo",
  "avatar": "aimmianna",
  "pieces": [
   "app_emo_skeleton_hand_hoodie_black_ripped_skinnies",
   "app_emo_skeleton_hand_hoodie_plaid_emo_mini",
   "app_emo_skeleton_hand_hoodie_striped_thigh_highs_set",
   "app_emo_skeleton_hand_hoodie_crimson_shorts_set",
   "app_emo_skeleton_hand_hoodie_cut_out_halter_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+music",
     "label": "Wall Lean pose option + Emo Classics stereo playlist option"
    }
   }
  }
 },
 "app_emo_striped_emo_sweater": {
  "label": "Striped Emo Sweater Set",
  "family": "emo",
  "avatar": "aimmianna",
  "pieces": [
   "app_emo_striped_emo_sweater_black_ripped_skinnies",
   "app_emo_striped_emo_sweater_plaid_emo_mini",
   "app_emo_striped_emo_sweater_striped_thigh_highs_set",
   "app_emo_striped_emo_sweater_crimson_shorts_set",
   "app_emo_striped_emo_sweater_cut_out_halter_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+music",
     "label": "Wall Lean pose option + Emo Classics stereo playlist option"
    }
   }
  }
 },
 "app_emo_moon_tears_tee": {
  "label": "Moon Tears Tee Set",
  "family": "emo",
  "avatar": "aimmianna",
  "pieces": [
   "app_emo_moon_tears_tee_black_ripped_skinnies",
   "app_emo_moon_tears_tee_plaid_emo_mini",
   "app_emo_moon_tears_tee_striped_thigh_highs_set",
   "app_emo_moon_tears_tee_crimson_shorts_set",
   "app_emo_moon_tears_tee_cut_out_halter_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+music",
     "label": "Wall Lean pose option + Emo Classics stereo playlist option"
    }
   }
  }
 },
 "app_emo_checkered_flannel_shirt": {
  "label": "Checkered Flannel Shirt Set",
  "family": "emo",
  "avatar": "aimmianna",
  "pieces": [
   "app_emo_checkered_flannel_shirt_black_ripped_skinnies",
   "app_emo_checkered_flannel_shirt_plaid_emo_mini",
   "app_emo_checkered_flannel_shirt_striped_thigh_highs_set",
   "app_emo_checkered_flannel_shirt_crimson_shorts_set",
   "app_emo_checkered_flannel_shirt_cut_out_halter_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+music",
     "label": "Wall Lean pose option + Emo Classics stereo playlist option"
    }
   }
  }
 },
 "app_emo_rose_lace_emo_top": {
  "label": "Rose Lace Emo Top Set",
  "family": "emo",
  "avatar": "aimmianna",
  "pieces": [
   "app_emo_rose_lace_emo_top_black_ripped_skinnies",
   "app_emo_rose_lace_emo_top_plaid_emo_mini",
   "app_emo_rose_lace_emo_top_striped_thigh_highs_set",
   "app_emo_rose_lace_emo_top_crimson_shorts_set",
   "app_emo_rose_lace_emo_top_cut_out_halter_swim"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+music",
     "label": "Wall Lean pose option + Emo Classics stereo playlist option"
    }
   }
  }
 },
 "summer_midnight_velvet_gown_top": {
  "label": "Midnight Velvet Gown Top Set",
  "family": "summer",
  "avatar": "summer",
  "pieces": [
   "summer_app_midnight_velvet_gown_top_velvet_gown_skirt",
   "summer_app_midnight_velvet_gown_top_crimson_gown_skirt",
   "summer_app_midnight_velvet_gown_top_flared_mini_skirt",
   "summer_app_midnight_velvet_gown_top_striped_skirt",
   "summer_app_midnight_velvet_gown_top_satin_slumber_pants"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Princess Twirl pose + Rose Glam salon option"
    }
   }
  }
 },
 "summer_crimson_silk_bodice": {
  "label": "Crimson Silk Bodice Set",
  "family": "summer",
  "avatar": "summer",
  "pieces": [
   "summer_app_crimson_silk_bodice_velvet_gown_skirt",
   "summer_app_crimson_silk_bodice_crimson_gown_skirt",
   "summer_app_crimson_silk_bodice_flared_mini_skirt",
   "summer_app_crimson_silk_bodice_striped_skirt",
   "summer_app_crimson_silk_bodice_satin_slumber_pants"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Princess Twirl pose + Rose Glam salon option"
    }
   }
  }
 },
 "summer_lilac_chiffon_top": {
  "label": "Lilac Chiffon Top Set",
  "family": "summer",
  "avatar": "summer",
  "pieces": [
   "summer_app_lilac_chiffon_top_velvet_gown_skirt",
   "summer_app_lilac_chiffon_top_crimson_gown_skirt",
   "summer_app_lilac_chiffon_top_flared_mini_skirt",
   "summer_app_lilac_chiffon_top_striped_skirt",
   "summer_app_lilac_chiffon_top_satin_slumber_pants"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Princess Twirl pose + Rose Glam salon option"
    }
   }
  }
 },
 "summer_onyx_satin_bodice": {
  "label": "Onyx Satin Bodice Set",
  "family": "summer",
  "avatar": "summer",
  "pieces": [
   "summer_app_onyx_satin_bodice_velvet_gown_skirt",
   "summer_app_onyx_satin_bodice_crimson_gown_skirt",
   "summer_app_onyx_satin_bodice_flared_mini_skirt",
   "summer_app_onyx_satin_bodice_striped_skirt",
   "summer_app_onyx_satin_bodice_satin_slumber_pants"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Princess Twirl pose + Rose Glam salon option"
    }
   }
  }
 },
 "summer_rose_velvet_top": {
  "label": "Rose Velvet Top Set",
  "family": "summer",
  "avatar": "summer",
  "pieces": [
   "summer_app_rose_velvet_top_velvet_gown_skirt",
   "summer_app_rose_velvet_top_crimson_gown_skirt",
   "summer_app_rose_velvet_top_flared_mini_skirt",
   "summer_app_rose_velvet_top_striped_skirt",
   "summer_app_rose_velvet_top_satin_slumber_pants"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Princess Twirl pose + Rose Glam salon option"
    }
   }
  }
 },
 "summer_star_sequin_top": {
  "label": "Star Sequin Top Set",
  "family": "summer",
  "avatar": "summer",
  "pieces": [
   "summer_app_star_sequin_top_velvet_gown_skirt",
   "summer_app_star_sequin_top_crimson_gown_skirt",
   "summer_app_star_sequin_top_flared_mini_skirt",
   "summer_app_star_sequin_top_striped_skirt",
   "summer_app_star_sequin_top_satin_slumber_pants"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Princess Twirl pose + Rose Glam salon option"
    }
   }
  }
 },
 "summer_lace_doll_top": {
  "label": "Lace Doll Top Set",
  "family": "summer",
  "avatar": "summer",
  "pieces": [
   "summer_app_lace_doll_top_velvet_gown_skirt",
   "summer_app_lace_doll_top_crimson_gown_skirt",
   "summer_app_lace_doll_top_flared_mini_skirt",
   "summer_app_lace_doll_top_striped_skirt",
   "summer_app_lace_doll_top_satin_slumber_pants"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Princess Twirl pose + Rose Glam salon option"
    }
   }
  }
 },
 "summer_plaid_emo_shirt": {
  "label": "Plaid Emo Shirt Set",
  "family": "summer",
  "avatar": "summer",
  "pieces": [
   "summer_app_plaid_emo_shirt_velvet_gown_skirt",
   "summer_app_plaid_emo_shirt_crimson_gown_skirt",
   "summer_app_plaid_emo_shirt_flared_mini_skirt",
   "summer_app_plaid_emo_shirt_striped_skirt",
   "summer_app_plaid_emo_shirt_satin_slumber_pants"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "pose+salon",
     "label": "Princess Twirl pose + Rose Glam salon option"
    }
   }
  }
 },
 "autumn_burgundy_wrap_top": {
  "label": "Burgundy Wrap Top Set",
  "family": "autumn",
  "avatar": "autumn",
  "pieces": [
   "autumn_app_burgundy_wrap_top_black_midi_skirt",
   "autumn_app_burgundy_wrap_top_denim_jeans",
   "autumn_app_burgundy_wrap_top_pleated_mini_skirt",
   "autumn_app_burgundy_wrap_top_cargo_trousers",
   "autumn_app_burgundy_wrap_top_velvet_evening_skirt"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "room+salon",
     "label": "Reading Nook room option + Chic Alt salon option"
    }
   }
  }
 },
 "autumn_olive_utility_shirt": {
  "label": "Olive Utility Shirt Set",
  "family": "autumn",
  "avatar": "autumn",
  "pieces": [
   "autumn_app_olive_utility_shirt_black_midi_skirt",
   "autumn_app_olive_utility_shirt_denim_jeans",
   "autumn_app_olive_utility_shirt_pleated_mini_skirt",
   "autumn_app_olive_utility_shirt_cargo_trousers",
   "autumn_app_olive_utility_shirt_velvet_evening_skirt"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "room+salon",
     "label": "Reading Nook room option + Chic Alt salon option"
    }
   }
  }
 },
 "autumn_cream_knit_sweater": {
  "label": "Cream Knit Sweater Set",
  "family": "autumn",
  "avatar": "autumn",
  "pieces": [
   "autumn_app_cream_knit_sweater_black_midi_skirt",
   "autumn_app_cream_knit_sweater_denim_jeans",
   "autumn_app_cream_knit_sweater_pleated_mini_skirt",
   "autumn_app_cream_knit_sweater_cargo_trousers",
   "autumn_app_cream_knit_sweater_velvet_evening_skirt"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "room+salon",
     "label": "Reading Nook room option + Chic Alt salon option"
    }
   }
  }
 },
 "autumn_plum_cardigan": {
  "label": "Plum Cardigan Set",
  "family": "autumn",
  "avatar": "autumn",
  "pieces": [
   "autumn_app_plum_cardigan_black_midi_skirt",
   "autumn_app_plum_cardigan_denim_jeans",
   "autumn_app_plum_cardigan_pleated_mini_skirt",
   "autumn_app_plum_cardigan_cargo_trousers",
   "autumn_app_plum_cardigan_velvet_evening_skirt"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "room+salon",
     "label": "Reading Nook room option + Chic Alt salon option"
    }
   }
  }
 },
 "autumn_black_blazer_top": {
  "label": "Black Blazer Top Set",
  "family": "autumn",
  "avatar": "autumn",
  "pieces": [
   "autumn_app_black_blazer_top_black_midi_skirt",
   "autumn_app_black_blazer_top_denim_jeans",
   "autumn_app_black_blazer_top_pleated_mini_skirt",
   "autumn_app_black_blazer_top_cargo_trousers",
   "autumn_app_black_blazer_top_velvet_evening_skirt"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "room+salon",
     "label": "Reading Nook room option + Chic Alt salon option"
    }
   }
  }
 },
 "autumn_denim_jacket_top": {
  "label": "Denim Jacket Top Set",
  "family": "autumn",
  "avatar": "autumn",
  "pieces": [
   "autumn_app_denim_jacket_top_black_midi_skirt",
   "autumn_app_denim_jacket_top_denim_jeans",
   "autumn_app_denim_jacket_top_pleated_mini_skirt",
   "autumn_app_denim_jacket_top_cargo_trousers",
   "autumn_app_denim_jacket_top_velvet_evening_skirt"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 5,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "room+salon",
     "label": "Reading Nook room option + Chic Alt salon option"
    }
   }
  }
 },
 "tony_skull_hoodie": {
  "label": "Skull Hoodie Set",
  "family": "tony",
  "avatar": "tony",
  "pieces": [
   "tony_app_skull_hoodie_black_skinnies",
   "tony_app_skull_hoodie_cargo_shorts",
   "tony_app_skull_hoodie_ripped_jeans",
   "tony_app_skull_hoodie_camo_cargos"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 4,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+skate",
     "label": "Half-Pipe Night spot option + board graphic option"
    }
   }
  }
 },
 "tony_black_flannel_shirt": {
  "label": "Black Flannel Shirt Set",
  "family": "tony",
  "avatar": "tony",
  "pieces": [
   "tony_app_black_flannel_shirt_black_skinnies",
   "tony_app_black_flannel_shirt_cargo_shorts",
   "tony_app_black_flannel_shirt_ripped_jeans",
   "tony_app_black_flannel_shirt_camo_cargos"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 4,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+skate",
     "label": "Half-Pipe Night spot option + board graphic option"
    }
   }
  }
 },
 "tony_band_tee": {
  "label": "Band Tee Set",
  "family": "tony",
  "avatar": "tony",
  "pieces": [
   "tony_app_band_tee_black_skinnies",
   "tony_app_band_tee_cargo_shorts",
   "tony_app_band_tee_ripped_jeans",
   "tony_app_band_tee_camo_cargos"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 4,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+skate",
     "label": "Half-Pipe Night spot option + board graphic option"
    }
   }
  }
 },
 "tony_moto_jacket": {
  "label": "Moto Jacket Set",
  "family": "tony",
  "avatar": "tony",
  "pieces": [
   "tony_app_moto_jacket_black_skinnies",
   "tony_app_moto_jacket_cargo_shorts",
   "tony_app_moto_jacket_ripped_jeans",
   "tony_app_moto_jacket_camo_cargos"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 4,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+skate",
     "label": "Half-Pipe Night spot option + board graphic option"
    }
   }
  }
 },
 "tony_striped_skater_tee": {
  "label": "Striped Skater Tee Set",
  "family": "tony",
  "avatar": "tony",
  "pieces": [
   "tony_app_striped_skater_tee_black_skinnies",
   "tony_app_striped_skater_tee_cargo_shorts",
   "tony_app_striped_skater_tee_ripped_jeans",
   "tony_app_striped_skater_tee_camo_cargos"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 4,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+skate",
     "label": "Half-Pipe Night spot option + board graphic option"
    }
   }
  }
 },
 "tony_crimson_hoodie": {
  "label": "Crimson Hoodie Set",
  "family": "tony",
  "avatar": "tony",
  "pieces": [
   "tony_app_crimson_hoodie_black_skinnies",
   "tony_app_crimson_hoodie_cargo_shorts",
   "tony_app_crimson_hoodie_ripped_jeans",
   "tony_app_crimson_hoodie_camo_cargos"
  ],
  "tiers": {
   "tier1": {
    "pieces": 2,
    "stats": {
     "style": 2,
     "glamour": 2
    }
   },
   "tier2": {
    "pieces": 3,
    "stats": {
     "style": 4,
     "glamour": 4,
     "spirit": 2
    },
    "moneyBonusPct": 5
   },
   "tier3": {
    "pieces": 4,
    "stats": {
     "style": 8,
     "glamour": 8,
     "spirit": 4,
     "dodge": 2
    },
    "moneyBonusPct": 10,
    "unlock": {
     "kind": "spot+skate",
     "label": "Half-Pipe Night spot option + board graphic option"
    }
   }
  }
 }
};
export const WARDROBE_SET_RULES = {
 "counting": "A set's tier counts pieces owned: Aimmianna defaults are owned from the start; earnables count once unlocked (bond level). Guest defaults/earnables the same.",
 "statStacking": "Stat bonuses stack across sets, capped at +40 Style and +40 Glamour total. Stats use the app's own keys (GEAR_STAT_KEYS: style, glamour, spirit, dodge).",
 "moneyBonus": "While any piece of a set at tier 2+ is worn, coins earned from jobs, games and caf\u00e9-style work are increased by that set's moneyBonusPct (tier 2: +5%, tier 3: +10%). Only the best worn set's money bonus applies; it does not stack across sets.",
 "fusion": "Fuse 3 duplicates of the same piece into that piece: +1 upgrade level, max +5 (same cap as her weapons). Each upgrade level adds +2 Style and +2 Glamour to the piece and a visible trim/glow step on the avatar.",
 "evolution": "A piece at upgrade +5 whose owner reaches its evolveLevel (its unlockLevel + 5) evolves: new Evolved form \u2014 name gains 'Evolved', the recipe gains its accent glow trim and the picture is redrawn in the evolved trim. The original form stays in the collection.",
 "duplicates": {
  "fuse": "3 duplicates -> +1 upgrade level on that piece (see fusion).",
  "tradeIn": "Trade a duplicate in for coins: 15 + 5 x the piece's unlockLevel (defaults count as level 1), or 2 Thread materials toward salon stock.",
  "gift": "Gift a duplicate to another avatar: it converts into that avatar's own matching set piece of the same family and tier slot (per-character pieces are never identical, so the gift arrives as their version, in their style).",
  "keepVariant": "Keep the duplicate as a colour variant of the piece \u2014 a variant, never counted as a new item."
 }
};
/* 2.4.93 bonus wiring: the set rules above, as working math. Pure
   helpers — the caller passes the set of owned piece ids (defaults
   count as owned; earnables count once unlocked). app.js feeds the
   results into her gear stats, the money-earned bonus on payout
   paths, and the tier-3 unlock registry. */
export function wardrobeSetTier(set, ownedIds) {
  if (!set || !set.pieces) return 0;
  const owned = ownedIds instanceof Set ? ownedIds : new Set(ownedIds || []);
  const n = set.pieces.filter((p) => owned.has(p)).length;
  let tier = 0;
  for (const t of [1, 2, 3]) {
    const need = set.tiers && set.tiers["tier" + t] && set.tiers["tier" + t].pieces;
    if (typeof need === "number" && n >= need) tier = t;
  }
  return tier;
}
export function wardrobeSetProgress(ownedByAvatar) {
  // ownedByAvatar: { avatarName: [owned piece ids] } -> one row per set.
  const rows = [];
  for (const [setId, set] of Object.entries(WARDROBE_SETS)) {
    const ownedIds = new Set((ownedByAvatar && ownedByAvatar[set.avatar]) || []);
    const ownedCount = set.pieces.filter((p) => ownedIds.has(p)).length;
    const tier = wardrobeSetTier(set, ownedIds);
    const tierDef = tier ? set.tiers["tier" + tier] : null;
    rows.push({
      setId, label: set.label, avatar: set.avatar, family: set.family,
      owned: ownedCount, total: set.pieces.length, tier,
      stats: tierDef && tierDef.stats ? { ...tierDef.stats } : {},
      moneyBonusPct: tierDef && typeof tierDef.moneyBonusPct === "number" ? tierDef.moneyBonusPct : 0,
      unlock: tier >= 3 && set.tiers.tier3 ? set.tiers.tier3.unlock : null,
    });
  }
  return rows;
}
export function wardrobeStatTotals(ownedByAvatar, avatar) {
  // Stacked stat bonuses for one avatar's sets, capped per the rules.
  const totals = {};
  for (const row of wardrobeSetProgress(ownedByAvatar)) {
    if (row.avatar !== avatar) continue;
    for (const [k, v] of Object.entries(row.stats)) totals[k] = (totals[k] || 0) + v;
  }
  if (totals.style > 40) totals.style = 40;
  if (totals.glamour > 40) totals.glamour = 40;
  return totals;
}
export function wardrobeWornMoneyPct(wornPieceId, ownedByAvatar, avatar) {
  // Best money bonus among sets the worn piece belongs to (tier 2+).
  if (!wornPieceId) return 0;
  let best = 0;
  for (const row of wardrobeSetProgress(ownedByAvatar)) {
    if (row.avatar !== avatar || row.tier < 2) continue;
    const set = WARDROBE_SETS[row.setId];
    if (set && set.pieces.indexOf(wornPieceId) !== -1 && row.moneyBonusPct > best) best = row.moneyBonusPct;
  }
  return best;
}
export function wardrobeTier3Unlocks(ownedByAvatar) {
  // The named tier-3 unlocks actually earned, one entry per set.
  return wardrobeSetProgress(ownedByAvatar)
    .filter((r) => r.tier >= 3 && r.unlock)
    .map((r) => ({ setId: r.setId, avatar: r.avatar, family: r.family, kind: r.unlock.kind, label: r.unlock.label }));
}
export const ACCESSORY_SLOTS = ["choker", "necklace", "earrings", "bracelet", "ring", "hairpiece", "belt", "bag", "sunglasses", "hat"];
export const ACCESSORIES_3D = [
  // 2.4.93: accessories are their own separate list (Tony's rule), each
  // made to match a named outfit in her new app wardrobe (see match).
  {"id": "app_acc_choker_velvet_cross_choker", "slot": "choker", "label": "Velvet Cross Choker", "desc": "Made to match Velvet Corset & Chain D-Ring Mini", "style": "velvet", "color": "#17101a", "accent": "#c8ccd4", "match": "app_goth_velvet_corset_chain_d_ring_mini"},
  {"id": "app_acc_choker_spiked_choker", "slot": "choker", "label": "Spiked Choker", "desc": "Made to match Velvet Corset & Lace Trim Knee Skirt", "style": "spiked", "color": "#121014", "accent": "#c8ccd4", "match": "app_goth_velvet_corset_lace_trim_knee_skirt"},
  {"id": "app_acc_choker_chain_choker", "slot": "choker", "label": "Chain Choker", "desc": "Made to match Velvet Corset & Floor Gown Skirt", "style": "chain", "color": "#121014", "accent": "#c0c0c8", "match": "app_goth_velvet_corset_floor_gown_skirt"},
  {"id": "app_acc_necklace_moon_pendant_necklace", "slot": "necklace", "label": "Moon Pendant Necklace", "desc": "Made to match Velvet Corset & Thigh-High Stocking Set", "style": "pendant", "color": "#8a7fd0", "accent": "#c8ccd4", "match": "app_goth_velvet_corset_thigh_high_stocking_set"},
  {"id": "app_acc_necklace_cross_pendant_necklace", "slot": "necklace", "label": "Cross Pendant Necklace", "desc": "Made to match Velvet Corset & Lace-Up Swim", "style": "pendant", "color": "#c0c0c8", "accent": "#8c1020", "match": "app_goth_velvet_corset_lace_up_swim"},
  {"id": "app_acc_necklace_pearl_drop_necklace", "slot": "necklace", "label": "Pearl Drop Necklace", "desc": "Made to match Lace Harness Top & Chain D-Ring Mini", "style": "pearl", "color": "#efe6da", "accent": "#c9a24a", "match": "app_goth_lace_harness_top_chain_d_ring_mini"},
  {"id": "app_acc_earrings_silver_hoop_earrings", "slot": "earrings", "label": "Silver Hoop Earrings", "desc": "Made to match Lace Harness Top & Lace Trim Knee Skirt", "style": "hoop", "color": "#c0c0c8", "accent": "#c8ccd4", "match": "app_goth_lace_harness_top_lace_trim_knee_skirt"},
  {"id": "app_acc_earrings_cross_drop_earrings", "slot": "earrings", "label": "Cross Drop Earrings", "desc": "Made to match Lace Harness Top & Floor Gown Skirt", "style": "drop", "color": "#c0c0c8", "accent": "#8c1020", "match": "app_goth_lace_harness_top_floor_gown_skirt"},
  {"id": "app_acc_earrings_star_stud_earrings", "slot": "earrings", "label": "Star Stud Earrings", "desc": "Made to match Lace Harness Top & Thigh-High Stocking Set", "style": "stud", "color": "#dfe8ff", "accent": "#7a3fb4", "match": "app_goth_lace_harness_top_thigh_high_stocking_set"},
  {"id": "app_acc_bracelet_chain_bracelet", "slot": "bracelet", "label": "Chain Bracelet", "desc": "Made to match Lace Harness Top & Lace-Up Swim", "style": "chain", "color": "#c0c0c8", "accent": "#121014", "match": "app_goth_lace_harness_top_lace_up_swim"},
  {"id": "app_acc_bracelet_spiked_cuff", "slot": "bracelet", "label": "Spiked Cuff", "desc": "Made to match Chainmail Mesh Top & Chain D-Ring Mini", "style": "spiked", "color": "#121014", "accent": "#c0c0c8", "match": "app_goth_chainmail_mesh_top_chain_d_ring_mini"},
  {"id": "app_acc_bracelet_beaded_bracelet", "slot": "bracelet", "label": "Beaded Bracelet", "desc": "Made to match Chainmail Mesh Top & Lace Trim Knee Skirt", "style": "beaded", "color": "#5d2a8f", "accent": "#c06080", "match": "app_goth_chainmail_mesh_top_lace_trim_knee_skirt"},
  {"id": "app_acc_ring_skull_ring", "slot": "ring", "label": "Skull Ring", "desc": "Made to match Crimson Plaid Flannel & Ripped Stonewash Jeans", "style": "skull", "color": "#c0c0c8", "accent": "#121014", "match": "app_grunge_crimson_plaid_flannel_ripped_stonewash_jeans"},
  {"id": "app_acc_ring_moonstone_ring", "slot": "ring", "label": "Moonstone Ring", "desc": "Made to match Crimson Plaid Flannel & Olive Cargo Pants", "style": "gem", "color": "#8a7fd0", "accent": "#dfe8ff", "match": "app_grunge_crimson_plaid_flannel_olive_cargo_pants"},
  {"id": "app_acc_ring_thorn_ring", "slot": "ring", "label": "Thorn Ring", "desc": "Made to match Crimson Plaid Flannel & Denim Cutoff Shorts", "style": "thorn", "color": "#8c1020", "accent": "#121014", "match": "app_grunge_crimson_plaid_flannel_denim_cutoff_shorts"},
  {"id": "app_acc_hairpiece_lace_bow_hairpiece", "slot": "hairpiece", "label": "Lace Bow Hairpiece", "desc": "Made to match Crimson Plaid Flannel & Black Skinny Jeans", "style": "bow", "color": "#17101a", "accent": "#8c1020", "match": "app_grunge_crimson_plaid_flannel_black_skinny_jeans"},
  {"id": "app_acc_hairpiece_moon_clip_hairpiece", "slot": "hairpiece", "label": "Moon Clip Hairpiece", "desc": "Made to match Crimson Plaid Flannel & High-Waist Swim Shorts Set", "style": "clip", "color": "#8a7fd0", "accent": "#c8ccd4", "match": "app_grunge_crimson_plaid_flannel_high_waist_swim_shorts_set"},
  {"id": "app_acc_hairpiece_rose_hairpiece", "slot": "hairpiece", "label": "Rose Hairpiece", "desc": "Made to match Skull Graphic Tee & Ripped Stonewash Jeans", "style": "flower", "color": "#a01226", "accent": "#121014", "match": "app_grunge_skull_graphic_tee_ripped_stonewash_jeans"},
  {"id": "app_acc_belt_chain_belt", "slot": "belt", "label": "Chain Belt", "desc": "Made to match Skull Graphic Tee & Olive Cargo Pants", "style": "chain", "color": "#c0c0c8", "accent": "#121014", "match": "app_grunge_skull_graphic_tee_olive_cargo_pants"},
  {"id": "app_acc_belt_studded_belt", "slot": "belt", "label": "Studded Belt", "desc": "Made to match Skull Graphic Tee & Denim Cutoff Shorts", "style": "studded", "color": "#121014", "accent": "#c0c0c8", "match": "app_grunge_skull_graphic_tee_denim_cutoff_shorts"},
  {"id": "app_acc_belt_corset_belt", "slot": "belt", "label": "Corset Belt", "desc": "Made to match Skull Graphic Tee & Black Skinny Jeans", "style": "corset", "color": "#17101a", "accent": "#8c1020", "match": "app_grunge_skull_graphic_tee_black_skinny_jeans"},
  {"id": "app_acc_bag_mini_skull_bag", "slot": "bag", "label": "Mini Skull Bag", "desc": "Made to match Skull Graphic Tee & High-Waist Swim Shorts Set", "style": "mini", "color": "#121014", "accent": "#c0c0c8", "match": "app_grunge_skull_graphic_tee_high_waist_swim_shorts_set"},
  {"id": "app_acc_bag_velvet_clutch", "slot": "bag", "label": "Velvet Clutch", "desc": "Made to match Faded Band Hoodie & Ripped Stonewash Jeans", "style": "clutch", "color": "#17101a", "accent": "#8c1020", "match": "app_grunge_faded_band_hoodie_ripped_stonewash_jeans"},
  {"id": "app_acc_bag_chain_strap_bag", "slot": "bag", "label": "Chain Strap Bag", "desc": "Made to match Faded Band Hoodie & Olive Cargo Pants", "style": "chain", "color": "#1a1a20", "accent": "#7a3fb4", "match": "app_grunge_faded_band_hoodie_olive_cargo_pants"},
  {"id": "app_acc_sunglasses_blackout_sunglasses", "slot": "sunglasses", "label": "Blackout Sunglasses", "desc": "Made to match Rose Graphic Street Tee & Violet Cargo Pants", "style": "blackout", "color": "#0d0c0f", "accent": "#121014", "match": "app_alt_rose_graphic_street_tee_violet_cargo_pants"},
  {"id": "app_acc_sunglasses_red_lens_sunglasses", "slot": "sunglasses", "label": "Red Lens Sunglasses", "desc": "Made to match Rose Graphic Street Tee & Stripe Stocking Mini", "style": "tinted", "color": "#8c1020", "accent": "#121014", "match": "app_alt_rose_graphic_street_tee_stripe_stocking_mini"},
  {"id": "app_acc_sunglasses_star_frame_sunglasses", "slot": "sunglasses", "label": "Star Frame Sunglasses", "desc": "Made to match Rose Graphic Street Tee & Rose Print Skirt", "style": "star", "color": "#dfe8ff", "accent": "#1a2340", "match": "app_alt_rose_graphic_street_tee_rose_print_skirt"},
  {"id": "app_acc_hat_witch_brim_hat", "slot": "hat", "label": "Witch Brim Hat", "desc": "Made to match Rose Graphic Street Tee & Satin Lounge Pants", "style": "brim", "color": "#110f14", "accent": "#5d2a8f", "match": "app_alt_rose_graphic_street_tee_satin_lounge_pants"},
  {"id": "app_acc_hat_buckle_cap", "slot": "hat", "label": "Buckle Cap", "desc": "Made to match Rose Graphic Street Tee & Wrap Sarong Swim", "style": "cap", "color": "#121014", "accent": "#c0c0c8", "match": "app_alt_rose_graphic_street_tee_wrap_sarong_swim"},
  {"id": "app_acc_hat_lace_veil_hat", "slot": "hat", "label": "Lace Veil Hat", "desc": "Made to match Mesh Layer Top & Violet Cargo Pants", "style": "veil", "color": "#17101a", "accent": "#3a3a42", "match": "app_alt_mesh_layer_top_violet_cargo_pants"},

];
export const accessoryById = (id) => ACCESSORIES_3D.find((a) => a.id === id) || null;

export function buildAccessories(base, picks) {
  const list = [];
  if (!base?.isSkinnedMesh || !picks) return list;
  const sk = base.skeleton;
  const put = (bone, geo, mat) => list.push(skinned(base, rigidGeometry(sk, bone, geo), mat));
  const box = (bone, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) => {
    const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); put(bone, g, mat);
  };
  const sph = (bone, r, x, y, z, mat, sx = 1, sy = 1, sz = 1) => {
    const g = new THREE.SphereGeometry(r, 14, 10); g.scale(sx, sy, sz); g.translate(x, y, z); put(bone, g, mat);
  };
  const tor = (bone, r, tube, x, y, z, mat, rx = Math.PI / 2, arc = Math.PI * 2) => {
    const g = new THREE.TorusGeometry(r, tube, 8, 32, arc); if (rx) g.rotateX(rx); g.translate(x, y, z); put(bone, g, mat);
  };
  const cross = (bone, x, y, z, s, mat) => { box(bone, 0.005 * s, 0.022 * s, 0.004, x, y, z, mat); box(bone, 0.015 * s, 0.005 * s, 0.004, x, y + 0.004 * s, z, mat); };
  const NECK = [0.006, 0.70, 0.035];
  for (const slot of ACCESSORY_SLOTS) {
    const a = accessoryById(picks[slot]);
    if (!a) continue;
    const main = a.style === "pearl" || a.style === "beads" ? clothMaterial(a.color) : metal(a.color);
    const acc = metal(a.accent);
    if (slot === "choker") {
      if (a.style === "velvet" || a.style === "lace") {
        const band = new THREE.CylinderGeometry(0.06, 0.062, 0.022, 28, 1, true); band.translate(NECK[0], NECK[1], NECK[2]);
        put("Spine02", band, a.style === "lace" ? clothPatternMaterial("lace", a.color, a.accent) : clothMaterial(a.color));
        if (a.style === "velvet") cross("Spine02", NECK[0], NECK[1] - 0.02, 0.1, 1, acc);
      } else if (a.style === "spiked") {
        tor("Spine02", 0.06, 0.009, NECK[0], NECK[1], NECK[2], clothMaterial(a.color));
        for (let i = 0; i < 12; i++) {
          const t = (i / 12) * Math.PI * 2;
          const spike = new THREE.ConeGeometry(0.005, 0.016, 6);
          spike.rotateX(Math.PI / 2); spike.rotateY(-t);
          spike.translate(NECK[0] + Math.cos(t) * 0.066, NECK[1], NECK[2] + Math.sin(t) * 0.066);
          put("Spine02", spike, acc);
        }
      } else if (a.style === "pearl") {
        for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; sph("Spine02", 0.0075, NECK[0] + Math.cos(t) * 0.06, NECK[1] - 0.004, NECK[2] + Math.sin(t) * 0.06, main); }
      } else if (a.style === "chain") {
        tor("Spine02", 0.06, 0.0035, NECK[0], NECK[1], NECK[2], main);
        sph("Spine02", 0.009, NECK[0], NECK[1] - 0.016, 0.098, acc, 1, 1.15, 0.6);
      }
    } else if (slot === "necklace") {
      tor("Spine02", 0.078, 0.0035, NECK[0], NECK[1] - 0.02, NECK[2], a.style === "rosary" ? clothMaterial(a.color) : metal("#c8ccd4"));
      if (a.style === "cross") cross("Spine02", NECK[0], 0.622, 0.112, 1.3, acc);
      else if (a.style === "moon") { const g = new THREE.TorusGeometry(0.013, 0.004, 6, 16, Math.PI * 1.4); g.rotateZ(2.2); g.translate(NECK[0], 0.63, 0.112); put("Spine02", g, acc); }
      else if (a.style === "crystal") { const g = new THREE.ConeGeometry(0.009, 0.026, 6); g.rotateX(Math.PI); g.translate(NECK[0], 0.628, 0.112); put("Spine02", g, metal(a.color, a.accent)); }
      else if (a.style === "heart") sph("Spine02", 0.011, NECK[0], 0.63, 0.112, metal(a.color), 1, 1.1, 0.55);
      else if (a.style === "rosary") {
        for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2; sph("Spine02", 0.0045, NECK[0] + Math.cos(t) * 0.078, NECK[1] - 0.02 - Math.max(0, Math.sin(t)) * 0.012, NECK[2] + Math.sin(t) * 0.078, main); }
        cross("Spine02", NECK[0], 0.612, 0.114, 1.2, acc);
      }
    } else if (slot === "earrings") {
      for (const s of [1, -1]) {
        const ex = 0.006 + s * 0.058, ey = 0.862, ez = 0.045;
        if (a.style === "hoops") tor("Head", 0.013, 0.0028, ex, ey - 0.012, ez, main, 0);
        else if (a.style === "cross") cross("Head", ex, ey - 0.016, ez, 0.8, main);
        else if (a.style === "studs") sph("Head", 0.005, ex, ey, ez, main);
        else if (a.style === "bats") { sph("Head", 0.006, ex, ey - 0.01, ez, clothMaterial(a.color), 1, 0.8, 0.5); box("Head", 0.024, 0.006, 0.003, ex, ey - 0.008, ez, clothMaterial(a.color)); }
      }
    } else if (slot === "bracelet") {
      const bone = "L_Forearm", wx = 0.152, wy = 0.505, wz = 0.05;
      if (a.style === "cuff") { const g = new THREE.CylinderGeometry(0.03, 0.032, 0.034, 20, 1, true); g.translate(wx, wy, wz); put(bone, g, clothMaterial(a.color)); for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; const sp = new THREE.ConeGeometry(0.004, 0.012, 6); sp.rotateX(Math.PI / 2); sp.rotateY(-t); sp.translate(wx + Math.cos(t) * 0.034, wy, wz + Math.sin(t) * 0.034); put(bone, sp, acc); } }
      else if (a.style === "chain") { for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; tor(bone, 0.006, 0.002, wx + Math.cos(t) * 0.028, wy, wz + Math.sin(t) * 0.028, main, 0); } }
      else if (a.style === "beads") { for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; sph(bone, 0.0055, wx + Math.cos(t) * 0.029, wy, wz + Math.sin(t) * 0.029, i % 2 ? clothMaterial(a.accent) : main); } }
      else if (a.style === "lace") { const g = new THREE.CylinderGeometry(0.03, 0.033, 0.026, 20, 1, true); g.translate(wx, wy, wz); put(bone, g, clothPatternMaterial("lace", a.color, a.accent)); }
    } else if (slot === "ring") {
      const bone = "L_Hand", rx2 = 0.155, ry = 0.462, rz = 0.058;
      tor(bone, 0.0075, 0.0022, rx2, ry, rz, main, 0.4);
      if (a.style === "skull") sph(bone, 0.006, rx2, ry + 0.004, rz + 0.004, main, 1, 0.9, 0.8);
      else if (a.style === "gem") sph(bone, 0.0045, rx2, ry + 0.005, rz + 0.003, metal(a.accent, a.accent));
    } else if (slot === "hairpiece") {
      if (a.style === "bow") {
        for (const s of [1, -1]) { const g = new THREE.ConeGeometry(0.02, 0.045, 4); g.rotateZ(s * 1.35); g.scale(1, 1, 0.45); g.translate(0.006 + 0.062 + s * 0.026, 0.945, 0.055); put("Head", g, clothMaterial(a.color)); }
        sph("Head", 0.009, 0.068, 0.945, 0.058, clothMaterial(a.accent));
      } else if (a.style === "clip") {
        box("Head", 0.03, 0.008, 0.006, 0.068, 0.928, 0.075, main, 0, 0, -0.3);
        if (a.id === "hair_clip_skull") sph("Head", 0.009, 0.068, 0.932, 0.08, main, 1, 0.9, 0.6);
        else { const g = new THREE.TorusGeometry(0.01, 0.0035, 6, 14, Math.PI * 1.4); g.rotateZ(2.2); g.translate(0.068, 0.932, 0.08); put("Head", g, main); }
      } else if (a.style === "band") {
        const g = new THREE.TorusGeometry(0.082, 0.009, 8, 28, Math.PI); g.rotateZ(0); g.rotateY(Math.PI / 2); g.translate(0.006, 0.9, 0.045);
        put("Head", g, clothPatternMaterial("lace", a.color, a.accent));
      }
    } else if (slot === "belt") {
      if (a.style === "chain") { tor("Hip", 0.108, 0.004, 0.006, 0.545, 0.035, main); tor("Hip", 0.11, 0.004, 0.006, 0.528, 0.035, main); }
      else if (a.style === "corset") {
        const g = new THREE.CylinderGeometry(0.098, 0.104, 0.055, 28, 1, true); g.scale(1, 1, 0.88); g.translate(0.006, 0.545, 0.035); put("Hip", g, clothMaterial(a.color));
        for (let i = 0; i < 4; i++) box("Hip", 0.02, 0.004, 0.004, 0.006, 0.528 + i * 0.011, 0.128, acc, 0, 0, i % 2 ? 0.5 : -0.5);
      } else {
        tor("Hip", 0.106, 0.011, 0.006, 0.545, 0.035, clothMaterial(a.color));
        if (a.style === "studded") for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2; sph("Hip", 0.0045, 0.006 + Math.cos(t) * 0.11, 0.545, 0.035 + Math.sin(t) * 0.104, acc); }
        if (a.style === "moon") { const g = new THREE.TorusGeometry(0.014, 0.0045, 6, 16, Math.PI * 1.4); g.rotateZ(2.2); g.translate(0.006, 0.545, 0.142); put("Hip", g, acc); }
        else box("Hip", 0.026, 0.02, 0.007, 0.006, 0.545, 0.14, acc);
      }
    } else if (slot === "bag") {
      const col = clothMaterial(a.color, { shine: a.style === "chain" });
      if (a.style === "heart") sph("Hip", 0.045, -0.145, 0.43, 0.045, col, 1, 0.95, 0.5);
      else if (a.style === "backpack") { box("Hip", 0.085, 0.11, 0.045, 0.006, 0.56, -0.055, col); box("Hip", 0.05, 0.05, 0.02, 0.006, 0.53, -0.085, col); }
      else box("Hip", 0.09, 0.11, 0.03, -0.145, 0.42, 0.04, col);
      sph("Hip", 0.008, a.style === "backpack" ? 0.006 : -0.145, a.style === "backpack" ? 0.6 : 0.46, a.style === "backpack" ? -0.082 : 0.062, acc);
      if (a.style === "studded") for (const [dx, dy] of [[-0.03, 0.03], [0.03, 0.03], [-0.03, -0.03], [0.03, -0.03], [0, 0]]) sph("Hip", 0.005, -0.145 + dx, 0.42 + dy, 0.058, acc);
      if (a.style === "chain") { const g = new THREE.CylinderGeometry(0.003, 0.003, 0.17, 6); g.rotateZ(0.42); g.translate(-0.118, 0.555, 0.045); put("Hip", g, acc); }
    } else if (slot === "sunglasses") {
      const lens = clothMaterial(a.color, { shine: true }); lens.transparent = true; lens.opacity = 0.88;
      for (const s of [1, -1]) {
        if (a.style === "round") { const g = new THREE.CylinderGeometry(0.021, 0.021, 0.005, 18); g.rotateX(Math.PI / 2); g.translate(0.006 + s * 0.033, 0.884, 0.118); put("Head", g, lens); tor("Head", 0.021, 0.0025, 0.006 + s * 0.033, 0.884, 0.118, acc, 0); }
        else if (a.style === "heart") sph("Head", 0.02, 0.006 + s * 0.033, 0.882, 0.118, lens, 1.15, 1, 0.3);
        else box("Head", 0.046, 0.03, 0.006, 0.006 + s * 0.033, 0.884, 0.118, lens);
        box("Head", 0.004, 0.004, 0.07, 0.006 + s * 0.058, 0.89, 0.085, acc);
      }
      box("Head", 0.02, 0.004, 0.004, 0.006, 0.89, 0.118, acc);
    } else if (slot === "hat") {
      if (a.style === "witch") {
        const brim = new THREE.CylinderGeometry(0.21, 0.215, 0.012, 40); brim.translate(0.005, 0.935, 0.05); put("Head", brim, clothMaterial(a.color));
        const cone = new THREE.ConeGeometry(0.115, 0.27, 32, 6, true);
        const p = cone.attributes.position;
        for (let i = 0; i < p.count; i++) { const y = Math.max(0, p.getY(i) + 0.135); p.setZ(i, p.getZ(i) - Math.pow(y / 0.27, 2.2) * 0.07); p.setX(i, p.getX(i) + Math.pow(y / 0.27, 3) * 0.02); }
        cone.translate(0.005, 1.07, 0.05); cone.computeVertexNormals(); put("Head", cone, clothMaterial(a.color));
        const band = new THREE.CylinderGeometry(0.113, 0.116, 0.03, 32, 1, true); band.translate(0.005, 0.955, 0.05); put("Head", band, clothMaterial(a.accent));
      } else if (a.style === "beanie") {
        const g = new THREE.SphereGeometry(0.088, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55); g.scale(1, 0.85, 1); g.translate(0.006, 0.905, 0.045); put("Head", g, clothMaterial(a.color));
        const band = new THREE.CylinderGeometry(0.089, 0.09, 0.024, 24, 1, true); band.translate(0.006, 0.912, 0.045); put("Head", band, clothMaterial(a.accent));
      } else if (a.style === "cap") {
        const g = new THREE.SphereGeometry(0.086, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5); g.scale(1, 0.8, 1.05); g.translate(0.006, 0.908, 0.045); put("Head", g, clothMaterial(a.color));
        const brim = new THREE.CylinderGeometry(0.075, 0.075, 0.006, 20, 1, false, -0.7, 1.4); brim.scale(1, 1, 1.3); brim.translate(0.006, 0.918, 0.085); put("Head", brim, clothMaterial(a.accent));
      } else if (a.style === "beret") {
        const g = new THREE.SphereGeometry(0.095, 20, 12); g.scale(1.05, 0.32, 1.05); g.rotateZ(0.18); g.translate(0.016, 0.945, 0.045); put("Head", g, clothMaterial(a.color));
        sph("Head", 0.008, 0.016, 0.975, 0.045, clothMaterial(a.color));
      } else if (a.style === "crown") {
        const band = new THREE.CylinderGeometry(0.062, 0.066, 0.026, 20, 1, true); band.translate(0.006, 0.955, 0.045); put("Head", band, metal(a.color));
        for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; const sp = new THREE.ConeGeometry(0.009, 0.03, 4); sp.translate(0.006 + Math.cos(t) * 0.062, 0.982, 0.045 + Math.sin(t) * 0.062); put("Head", sp, metal(a.color)); }
        sph("Head", 0.007, 0.006, 0.955, 0.11, metal(a.accent, a.accent));
      }
    }
  }
  return list;
}

/* 2.4.87 — salon nails ON her 3D figure. Her hands are one baked
   piece, so polish cannot be painted per nail honestly; instead
   tiny nail tips ride her hand bones — colour and shape (almond,
   stiletto point, square, coffin) read up close and change the
   moment she gets a new set. Ten small tips, five per hand. */
export function buildNails(base, nail) {
  const list = [];
  if (!base?.isSkinnedMesh || !nail || !nail.colorHex) return list;
  const sk = base.skeleton;
  const mat = clothMaterial(nail.colorHex, { shine: true });
  const shape = nail.shape || "almond";
  for (const s of [1, -1]) {
    const bone = s > 0 ? "L_Hand" : "R_Hand";
    const hx = s * 0.155, hy = 0.452, hz = 0.062;
    for (let f = 0; f < 5; f++) {
      const fx = hx + s * (f - 2) * 0.009, fy = hy - Math.abs(f - 2) * 0.004;
      let g;
      if (shape === "stiletto") { g = new THREE.ConeGeometry(0.0032, 0.014, 6); g.rotateX(Math.PI * 0.62); }
      else if (shape === "square" || shape === "squoval") { g = new THREE.BoxGeometry(0.006, 0.011, 0.0025); g.rotateX(0.5); }
      else if (shape === "coffin") { g = new THREE.CylinderGeometry(0.0022, 0.0034, 0.012, 6); g.rotateX(0.55); }
      else { g = new THREE.SphereGeometry(0.0036, 8, 6); g.scale(1, 1.6, 0.45); g.rotateX(0.5); }
      g.translate(fx, fy, hz);
      list.push(skinned(base, rigidGeometry(sk, bone, g), mat));
    }
  }
  return list;
}

/* -------------------------------------------------------------- weapons
   Fantasy weapons for adventure role-play. Each one is held in her hand
   (skinned to the hand bone) so it swings with her when she walks.
   2.4.88: a real collection (Tony: "add many more designs styles
   upgrades selection collection to the weapons epic styles and
   apealing design") — 26 designs across types, five tiers
   (Common, Rare, Epic, Legendary, Mythic) with distinct 3D
   silhouettes, and five upgrade levels per weapon that visibly
   improve the design: gem, glow edge, runes, floating shards,
   aura ring. Designs are parametric geometry (blades, hilts,
   gems, glows), never recolours of one model. */
export const WEAPON_TIERS = {
  common:    { label: "Common", color: "#9a9aa2", rank: 0 },
  rare:      { label: "Rare", color: "#4a9ae8", rank: 1 },
  epic:      { label: "Epic", color: "#a55eea", rank: 2 },
  legendary: { label: "Legendary", color: "#e8a83a", rank: 3 },
  mythic:    { label: "Mythic", color: "#f0506e", rank: 4 }
};
export const WEAPONS_3D = {
  none:    { label: "No weapon", type: "none", tier: "common", desc: "Empty hands" },
  // blades
  sword:   { label: "Moonsteel Sword", type: "sword", tier: "rare", desc: "A silver longsword with a violet moonstone", blade: "#d9dde6", edge: "#b49bff", gem: "#8a5cff", grip: "#2a1c22", guard: "#c9a24a", len: 0.32 },
  katana:  { label: "Crimson Katana", type: "katana", tier: "epic", desc: "A curved crimson-edged katana with a wrapped grip", blade: "#e8e2da", edge: "#c01535", gem: "#c01535", grip: "#1a0f14", guard: "#8c1020", len: 0.34 },
  rapier:  { label: "Thorn Rapier", type: "rapier", tier: "rare", desc: "A needle-thin rapier with a rose-guard", blade: "#eef0f4", edge: "#e8a8c4", gem: "#e86a9a", grip: "#241428", guard: "#c9a24a", len: 0.36 },
  dagger:  { label: "Vampire Dagger", type: "dagger", tier: "rare", desc: "Short black blade with a blood-red edge", blade: "#1a1416", edge: "#9c0c1a", gem: "#9c0c1a", grip: "#120a0e", guard: "#5a4a52", len: 0.15 },
  twin_daggers: { label: "Twin Fangs", type: "twin", tier: "epic", desc: "A matched pair of curved fang daggers", blade: "#d9dde6", edge: "#8a5cff", gem: "#8a5cff", grip: "#1c1420", guard: "#c9a24a", len: 0.16 },
  buster:  { label: "Buster Blade", type: "greatsword", tier: "legendary", desc: "An oversized broadsword, almost as tall as she is", blade: "#d9dde6", edge: "#b49bff", gem: "#8a5cff", grip: "#2a1c22", guard: "#c9a24a", len: 0.5 },
  gunblade: { label: "Gunblade", type: "gunblade", tier: "epic", desc: "A long blade with a revolver chamber at the guard", blade: "#d9dde6", edge: "#e8c85a", gem: "#e8a83a", grip: "#2a1c22", guard: "#3a3440", len: 0.3 },
  voidblade: { label: "Voidreaver", type: "sword", tier: "mythic", desc: "A black blade that drinks the light, violet runes crawling its length", blade: "#14101c", edge: "#8a5cff", gem: "#a55eea", grip: "#0a0812", guard: "#5d2a8f", len: 0.36 },
  // hafted
  axe:     { label: "Ember Axe", type: "axe", tier: "rare", desc: "A bearded axe with an ember core in the head", blade: "#cfd4de", edge: "#ff7a3a", gem: "#ff5a2a", grip: "#3a2418", guard: "#6b4428", len: 0.3 },
  warhammer: { label: "Gravemace Hammer", type: "hammer", tier: "epic", desc: "A heavy war hammer with a skull-crowned head", blade: "#8a8a96", edge: "#c8ccd4", gem: "#5d2a8f", grip: "#241a20", guard: "#3a3440", len: 0.34 },
  mace:    { label: "Thorn Mace", type: "mace", tier: "common", desc: "A flanged mace, honest and heavy", blade: "#6a6a74", edge: "#9a9aa2", gem: "#9a9aa2", grip: "#2e2018", guard: "#4a3a2a", len: 0.26 },
  spear:   { label: "Starfall Spear", type: "spear", tier: "rare", desc: "A long spear tipped with a fallen-star leaf blade", blade: "#e8ecf4", edge: "#aac8e8", gem: "#7ab8e8", grip: "#2a2438", guard: "#c9a24a", len: 0.62 },
  halberd: { label: "Reaper Halberd", type: "halberd", tier: "legendary", desc: "Axe, spear and hook in one tall, wicked polearm", blade: "#d9dde6", edge: "#9c0c1a", gem: "#9c0c1a", grip: "#1c1418", guard: "#8c1020", len: 0.66 },
  trident: { label: "Tide Trident", type: "trident", tier: "epic", desc: "A three-pronged trident of deep-sea steel", blade: "#bfe0ea", edge: "#4ad8c8", gem: "#1a9a8a", grip: "#14242c", guard: "#c9a24a", len: 0.6 },
  // magic
  staff:   { label: "Witch Staff", type: "staff", tier: "rare", desc: "Dark wood staff topped with a glowing amethyst", blade: "#a066ff", edge: "#8040ff", gem: "#a066ff", grip: "#6b4428", guard: "#c9a24a", len: 0.5 },
  wand:    { label: "Spell Wand", type: "wand", tier: "common", desc: "Bone-white wand with a star-bright tip", blade: "#fff6c8", edge: "#fff0a0", gem: "#fff0a0", grip: "#efe6d4", guard: "#c9a24a", len: 0.17 },
  orb_staff: { label: "Orb of Emberfall", type: "orb", tier: "mythic", desc: "A floating ember orb caged in gold rings", blade: "#ff8a4a", edge: "#ffb37a", gem: "#ff5a2a", grip: "#2a1a12", guard: "#c9a24a", len: 0.46 },
  scepter: { label: "Night Scepter", type: "scepter", tier: "legendary", desc: "A royal scepter crowned with a violet night-gem", blade: "#8a5cff", edge: "#b49bff", gem: "#8a5cff", grip: "#1c1428", guard: "#c9a24a", len: 0.3 },
  // reaper & ranged
  scythe:  { label: "Reaper Scythe", type: "scythe", tier: "epic", desc: "Tall shadow scythe with a moon-curved blade", blade: "#cfd4de", edge: "#8a5cff", gem: "#5d2a8f", grip: "#3a3440", guard: "#8c1020", len: 0.56 },
  soul_scythe: { label: "Soulharvest Scythe", type: "scythe", tier: "mythic", desc: "A double-curved scythe with a soul-gem that glows when she swings", blade: "#e8e2f4", edge: "#f0506e", gem: "#f0506e", grip: "#140a18", guard: "#5d2a8f", len: 0.6 },
  bow:     { label: "Nightshade Bow", type: "bow", tier: "rare", desc: "Black recurve bow strung with silver", blade: "#3a2a40", edge: "#e6e8ee", gem: "#8a5cff", grip: "#241428", guard: "#c9a24a", len: 0.44 },
  longbow: { label: "Moonwood Longbow", type: "bow", tier: "legendary", desc: "A tall moonwood longbow with glowing limb runes", blade: "#d8cbb0", edge: "#ffd97a", gem: "#e8a83a", grip: "#4a3620", guard: "#c9a24a", len: 0.58 },
  crossbow: { label: "Gravebolt Crossbow", type: "crossbow", tier: "epic", desc: "A compact crossbow with a grave-iron prod", blade: "#4a4a56", edge: "#c8ccd4", gem: "#9c0c1a", grip: "#241a14", guard: "#3a3440", len: 0.3 },
  // exotic
  claws:   { label: "Crow Claws", type: "claws", tier: "epic", desc: "Three curved claws from a black gauntlet — her little crow's gift", blade: "#d9dde6", edge: "#5d2a8f", gem: "#5d2a8f", grip: "#14101c", guard: "#c9a24a", len: 0.14 },
  chakram: { label: "Halo Chakram", type: "chakram", tier: "legendary", desc: "A ring blade like a fallen halo, gold and sharp", blade: "#e8c85a", edge: "#ffd97a", gem: "#e8a83a", grip: "#3a2a12", guard: "#c9a24a", len: 0.16 },
  chain_whip: { label: "Chain of Thorns", type: "whip", tier: "rare", desc: "A chain whip ending in a thorned weight", blade: "#8a8a96", edge: "#9c0c1a", gem: "#9c0c1a", grip: "#241418", guard: "#5a4a52", len: 0.4 },
  // 2.4.89: oversized epic designs — Final Fantasy / Quest 64 scale,
  // glamorous shine, each with its own special attack.
  moonfall_greatsword: { label: "Moonfall Greatsword", type: "greatsword", tier: "mythic", desc: "A cathedral-wide moonsteel greatsword wreathed in violet starlight", blade: "#e8ecf6", edge: "#b49bff", gem: "#8a5cff", grip: "#1c1428", guard: "#c9a24a", len: 0.62, special: "Moonfall Waltz", specialDesc: "A spinning moonlit arc that strikes every foe and leaves starlight burning on them" },
  starlight_rapier: { label: "Starlight Rapier", type: "rapier", tier: "legendary", desc: "A needle of fallen starlight with a rose-gold guard", blade: "#f4f6ff", edge: "#ffd97a", gem: "#e8a83a", grip: "#241428", guard: "#c9a24a", len: 0.44, special: "Starfall Pierce", specialDesc: "Seven starlight thrusts in one breath; the last one always finds the weak point" },
  rose_reaper: { label: "Rose Reaper Scythe", type: "scythe", tier: "legendary", desc: "A tall scythe grown from black roses, petals drifting off the blade", blade: "#e8e2f4", edge: "#f0506e", gem: "#b01a30", grip: "#140a18", guard: "#8c1020", len: 0.64, special: "Petal Requiem", specialDesc: "A sweeping harvest of rose petals that heals her for part of the damage dealt" },
  celestial_staff: { label: "Celestial Staff", type: "staff", tier: "mythic", desc: "A towering staff crowned with a caged miniature moon", blade: "#b49bff", edge: "#e8e2ff", gem: "#a55eea", grip: "#2a2438", guard: "#c9a24a", len: 0.62, special: "Lunar Benediction", specialDesc: "Moonlight mends the whole party and raises Spirit for the rest of the battle" },
  dragon_axe: { label: "Dragonbone Axe", type: "axe", tier: "legendary", desc: "An axe hewn from a dragon's rib, ember-heart still beating in the head", blade: "#e8dcc8", edge: "#ff7a3a", gem: "#ff5a2a", grip: "#3a2418", guard: "#6b4428", len: 0.42, special: "Ember Cleave", specialDesc: "A cleaving blow that cracks armor and leaves embers burning in the wound" },
  halo_bow: { label: "Halo Longbow", type: "bow", tier: "mythic", desc: "A bow bent from a fallen halo, strung with light itself", blade: "#f0e6c8", edge: "#ffd97a", gem: "#e8a83a", grip: "#3a2a12", guard: "#c9a24a", len: 0.68, special: "Judgment Rain", specialDesc: "A volley of halo-lit arrows rains over every enemy on the field" },
  crystal_chakram: { label: "Crystal Chakram", type: "chakram", tier: "mythic", desc: "A ring of living crystal that sings as it spins", blade: "#bfe0ea", edge: "#4ad8c8", gem: "#1a9a8a", grip: "#14242c", guard: "#c9a24a", len: 0.24, special: "Tide Song", specialDesc: "The chakram orbits her, striking twice and raising her Dodge" },
  void_daggers: { label: "Void Twin Fangs", type: "twin", tier: "mythic", desc: "Twin void-black fangs that leave violet afterimages", blade: "#14101c", edge: "#a55eea", gem: "#a55eea", grip: "#0a0812", guard: "#5d2a8f", len: 0.22, special: "Void Waltz", specialDesc: "A blink-step flurry — she is everywhere at once, and hard to hit after" }
};
export const hasWeapon3D = (name) => Object.prototype.hasOwnProperty.call(WEAPONS_3D, name);
export const WEAPON_MAX_LEVEL = 5;
function metal(hex, glow) {
  const c = C(hex);
  return new THREE.MeshStandardMaterial({ color: c, metalness: 0.1, roughness: 0.35, emissive: C(glow || hex).multiplyScalar(glow ? 0.9 : 0.45) });
}
export function buildWeapon(base, name, level) {
  const list = [];
  if (!base?.isSkinnedMesh || !name || name === "none" || !hasWeapon3D(name)) return list;
  const W = WEAPONS_3D[name];
  const lvl = Math.max(0, Math.min(WEAPON_MAX_LEVEL, level | 0));
  const rank = (WEAPON_TIERS[W.tier] || WEAPON_TIERS.common).rank;
  // visual power: tier sets the base design, upgrade level adds on top
  const power = rank + lvl; // 0..9
  const sk = base.skeleton;
  const right = W.type !== "bow" && W.type !== "crossbow";
  const gx = right ? -0.118 : 0.12, gy = 0.405, gz = 0.075;  // where her fist closes
  const bone = right ? "R_Hand" : "L_Hand";
  // 2.4.89: oversized epic scale (Tony: "weapons bigger, standout,
  // exquisite, oversized Final Fantasy / Quest 64 style"). The
  // whole design scales around her fist by tier + upgrade level,
  // so a mythic blade towers over her and even a dagger reads
  // big and glamorous instead of a toy.
  const epicScale = 1.12 + rank * 0.24 + lvl * 0.06 + ((W.len || 0.3) < 0.2 ? 0.35 : 0);
  const add = (geo, mat, glint) => {
    geo.translate(-gx, -gy, -gz); geo.scale(epicScale, epicScale, epicScale); geo.translate(gx, gy, gz);
    geo.computeVertexNormals();
    const m = skinned(base, rigidGeometry(sk, bone, geo), mat);
    if (glint != null) m.userData.glint = glint;
    list.push(m);
    return m;
  };
  const at = (geo, x, y, z) => { geo.translate(gx + x, gy + y, gz + z); return geo; };
  const bladeM = metal(W.blade), edgeM = metal(W.edge, W.edge), gripM = metal(W.grip), guardM = metal(W.guard), gemM = metal(W.gem, W.gem);
  const glowEdge = power >= 2, hasGem = power >= 1, hasRunes = power >= 4, hasShards = power >= 6, hasAura = power >= 8;
  // shared upgrades: runes along a blade line, floating shards, aura ring
  const runes = (y0, y1, n) => { if (!hasRunes) return; for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i / Math.max(1, n - 1)); const r = new THREE.BoxGeometry(0.006, 0.012, 0.002); r.rotateZ(i % 2 ? 0.5 : -0.5); add(at(r, 0, y, 0.006), edgeM); } };
  const shards = (cy, rad, n) => { if (!hasShards) return; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.6; const s = new THREE.OctahedronGeometry(0.011, 0); s.scale(1, 1.9, 0.5); add(at(s, Math.cos(a) * rad, cy + Math.sin(a * 2) * 0.02, Math.sin(a) * rad), gemM); } };
  const aura = (cy, rad) => { if (!hasAura) return; const ring = new THREE.TorusGeometry(rad, 0.0028, 6, 36); ring.rotateX(Math.PI / 2.4); add(at(ring, 0, cy, 0), edgeM); };
  const grip = (len, r) => { add(at(new THREE.CylinderGeometry(r || 0.008, r || 0.008, len, 10), 0, 0, 0), gripM); if (power >= 3) for (const dy of [-len * 0.3, len * 0.3]) add(at(new THREE.TorusGeometry((r || 0.008) + 0.0015, 0.0022, 6, 14).rotateX(Math.PI / 2), 0, dy, 0), guardM); };
  const pommel = (big) => { if (!hasGem) { add(at(new THREE.SphereGeometry(0.009, 10, 8), 0, 0.033, 0), guardM); return; } const g = new THREE.OctahedronGeometry(big ? 0.016 : 0.012, 0); g.scale(1, 1.4, 1); add(at(g, 0, 0.036, 0), gemM); if (hasAura) for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; add(at(new THREE.ConeGeometry(0.0035, 0.016, 5), Math.cos(a) * 0.012, 0.048, Math.sin(a) * 0.012), guardM); } };
  const bladeGeo = (len, wdt, curve) => {
    const b = new THREE.CylinderGeometry(0.0018, wdt, len, 4, 6);
    b.scale(1, 1, 0.32);
    if (curve) { const p = b.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i); p.setX(i, p.getX(i) + curve * Math.pow((yy + len / 2) / len, 2) * len); } }
    return b;
  };
  const edgeStrip = (len, wdt, curve) => { const e = new THREE.CylinderGeometry(0.0008, wdt * 0.3, len * 0.96, 4, 6); e.scale(1, 1, 0.4); if (curve) { const p = e.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i); p.setX(i, p.getX(i) + curve * Math.pow((yy + len / 2) / len, 2) * len); } } return e; };
  const swordLike = (len, wdt, curve, guardW) => {
    grip(0.055); pommel(rank >= 3);
    add(at(new THREE.BoxGeometry(guardW, 0.009, 0.014), 0, -0.032, 0), guardM);
    if (power >= 5) for (const sx of [-1, 1]) add(at(new THREE.ConeGeometry(0.005, 0.02, 6).rotateZ(sx * Math.PI / 2), sx * guardW * 0.55, -0.032, 0), guardM);
    add(at(bladeGeo(len, wdt, curve), 0, -0.037 - len / 2, 0), bladeM);
    if (glowEdge) add(at(edgeStrip(len, wdt, curve), 0, -0.037 - len / 2, 0.0032), edgeM);
    runes(-0.06, -0.037 - len * 0.85, 5);
    shards(-0.037 - len * 0.55, 0.055, 3);
    aura(-0.037 - len * 0.4, 0.07);
  };
  const haft = (top, bottom, r) => { add(at(new THREE.CylinderGeometry(r, r, top - bottom, 10), 0, (top + bottom) / 2, 0), gripM); if (power >= 3) for (const f of [0.25, 0.55, 0.85]) add(at(new THREE.TorusGeometry(r + 0.0015, 0.0022, 6, 14).rotateX(Math.PI / 2), 0, bottom + (top - bottom) * f, 0), guardM); };
  switch (W.type) {
    case "sword": swordLike(W.len, 0.013, 0, 0.07); break;
    case "katana": swordLike(W.len, 0.011, 0.10, 0.045); break;
    case "rapier": {
      grip(0.05); pommel(false);
      const cup = new THREE.SphereGeometry(0.026, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2); cup.rotateX(Math.PI);
      add(at(cup, 0, -0.03, 0), guardM);
      add(at(bladeGeo(W.len, 0.005, 0), 0, -0.037 - W.len / 2, 0), bladeM);
      if (glowEdge) add(at(edgeStrip(W.len, 0.005, 0), 0, -0.037 - W.len / 2, 0.002), edgeM);
      runes(-0.08, -0.037 - W.len * 0.8, 4); shards(-0.2, 0.045, 3);
      break;
    }
    case "dagger": swordLike(W.len, 0.011, 0.06, 0.045); break;
    case "twin": {
      swordLike(W.len, 0.010, 0.12, 0.04);
      // second fang mirrored beside the first, crossed at the grip
      const b2 = bladeGeo(W.len * 0.9, 0.010, -0.12); b2.rotateZ(0.5);
      add(at(b2, 0.02, -0.09, -0.01), bladeM);
      if (glowEdge) { const e2 = edgeStrip(W.len * 0.9, 0.010, -0.12); e2.rotateZ(0.5); add(at(e2, 0.02, -0.09, -0.007), edgeM); }
      break;
    }
    case "greatsword": {
      grip(0.09, 0.009); pommel(true);
      add(at(new THREE.BoxGeometry(0.2, 0.025, 0.02), 0, -0.05, 0), guardM);
      if (power >= 5) for (const sx of [-1, 1]) add(at(new THREE.SphereGeometry(0.011, 10, 8), sx * 0.105, -0.05, 0), gemM);
      add(at(new THREE.BoxGeometry(0.15, W.len, 0.01), 0, -0.062 - W.len / 2, 0), bladeM);
      const tip = new THREE.CylinderGeometry(0.001, 0.075, 0.12, 4, 1); tip.scale(1, 1, 0.12);
      add(at(tip, 0, -0.062 - W.len - 0.06, 0), bladeM);
      if (glowEdge) add(at(new THREE.BoxGeometry(0.008, W.len, 0.012), 0.075, -0.062 - W.len / 2, 0), edgeM);
      if (hasGem) for (const dy of [-0.14, -0.3]) add(at(new THREE.OctahedronGeometry(0.012, 0), 0, dy, 0.008), gemM); // materia slots
      runes(-0.1, -0.062 - W.len * 0.85, 5); shards(-0.3, 0.11, 4); aura(-0.3, 0.13);
      break;
    }
    case "gunblade": {
      grip(0.07); pommel(false);
      add(at(new THREE.BoxGeometry(0.07, 0.012, 0.016), 0, -0.04, 0), guardM);
      add(at(bladeGeo(W.len, 0.013, 0), 0, -0.046 - W.len / 2, 0), bladeM);
      if (glowEdge) add(at(edgeStrip(W.len, 0.013, 0), 0, -0.046 - W.len / 2, 0.003), edgeM);
      const chamber = new THREE.CylinderGeometry(0.028, 0.028, 0.05, 10); chamber.rotateX(Math.PI / 2);
      add(at(chamber, 0, -0.045, 0.01), guardM);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(at(new THREE.CylinderGeometry(0.005, 0.005, 0.052, 6).rotateX(Math.PI / 2), Math.cos(a) * 0.017, -0.045 + Math.sin(a) * 0.017, 0.01), metal("#141216")); }
      const barrel = new THREE.CylinderGeometry(0.007, 0.007, 0.12, 8); barrel.rotateX(Math.PI / 2);
      add(at(barrel, 0, -0.1, 0.035), metal("#1c1a20"));
      runes(-0.08, -0.046 - W.len * 0.8, 4); shards(-0.2, 0.05, 3);
      break;
    }
    case "axe": {
      haft(0.16, -0.2, 0.009);
      const head = new THREE.CylinderGeometry(0.001, 0.075, 0.13, 4, 1); head.scale(1, 1, 0.18); head.rotateZ(Math.PI / 2);
      add(at(head, -0.055, -0.16, 0), bladeM);
      if (glowEdge) { const e = new THREE.CylinderGeometry(0.001, 0.06, 0.12, 4, 1); e.scale(1, 1, 0.2); e.rotateZ(Math.PI / 2); add(at(e, -0.085, -0.16, 0), edgeM); }
      add(at(new THREE.ConeGeometry(0.009, 0.05, 6).rotateZ(-Math.PI / 2), 0.035, -0.16, 0), bladeM); // back spike
      if (hasGem) add(at(new THREE.OctahedronGeometry(0.013, 0), 0, -0.16, 0.008), gemM);
      runes(-0.05, 0.1, 3); shards(-0.16, 0.07, 3); aura(-0.16, 0.085);
      break;
    }
    case "hammer": case "mace": {
      haft(0.14, -0.18, 0.009);
      if (W.type === "hammer") {
        add(at(new THREE.BoxGeometry(0.11, 0.055, 0.055), 0, -0.16, 0), bladeM);
        for (const sx of [-1, 1]) add(at(new THREE.CylinderGeometry(0.02, 0.024, 0.02, 8).rotateZ(Math.PI / 2), sx * 0.062, -0.16, 0), guardM);
        if (power >= 4) add(at(new THREE.SphereGeometry(0.016, 10, 8), 0, -0.125, 0), gemM); // skull crown gem
      } else {
        add(at(new THREE.SphereGeometry(0.028, 12, 10), 0, -0.16, 0), bladeM);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(at(new THREE.BoxGeometry(0.008, 0.05, 0.014), Math.cos(a) * 0.028, -0.16, Math.sin(a) * 0.028), bladeM); }
        add(at(new THREE.ConeGeometry(0.008, 0.035, 6).rotateX(Math.PI), 0, -0.2, 0), bladeM);
        if (hasGem) add(at(new THREE.OctahedronGeometry(0.011, 0), 0, -0.16, 0.026), gemM);
      }
      shards(-0.16, 0.065, 3); aura(-0.16, 0.08);
      break;
    }
    case "spear": case "trident": {
      haft(0.3, -0.34, 0.008);
      if (W.type === "spear") {
        const leaf = bladeGeo(0.14, 0.016, 0); add(at(leaf, 0, -0.41, 0), bladeM);
        if (glowEdge) add(at(edgeStrip(0.14, 0.016, 0), 0, -0.41, 0.003), edgeM);
        if (hasGem) add(at(new THREE.OctahedronGeometry(0.012, 0), 0, -0.33, 0.006), gemM);
      } else {
        for (const sx of [-0.035, 0, 0.035]) {
          const prong = bladeGeo(sx === 0 ? 0.17 : 0.13, 0.008, 0);
          add(at(prong, sx, -0.4, 0), bladeM);
          if (glowEdge) add(at(edgeStrip(0.12, 0.008, 0), sx, -0.4, 0.002), edgeM);
        }
        add(at(new THREE.BoxGeometry(0.09, 0.012, 0.012), 0, -0.335, 0), guardM);
        if (hasGem) add(at(new THREE.OctahedronGeometry(0.013, 0), 0, -0.335, 0.008), gemM);
      }
      runes(-0.1, 0.2, 4); shards(-0.4, 0.06, 3); aura(-0.4, 0.075);
      break;
    }
    case "halberd": {
      haft(0.32, -0.36, 0.009);
      const axeHead = new THREE.CylinderGeometry(0.001, 0.07, 0.12, 4, 1); axeHead.scale(1, 1, 0.16); axeHead.rotateZ(Math.PI / 2);
      add(at(axeHead, -0.05, -0.28, 0), bladeM);
      if (glowEdge) { const e = new THREE.CylinderGeometry(0.001, 0.055, 0.11, 4, 1); e.scale(1, 1, 0.18); e.rotateZ(Math.PI / 2); add(at(e, -0.078, -0.28, 0), edgeM); }
      add(at(bladeGeo(0.16, 0.011, 0), 0, -0.44, 0), bladeM); // spear point
      const hook = new THREE.TorusGeometry(0.03, 0.005, 6, 12, Math.PI * 0.8); hook.rotateZ(2.4);
      add(at(hook, 0.03, -0.27, 0), bladeM);
      if (hasGem) add(at(new THREE.OctahedronGeometry(0.013, 0), 0, -0.28, 0.007), gemM);
      runes(-0.05, 0.22, 4); shards(-0.3, 0.07, 3); aura(-0.3, 0.085);
      break;
    }
    case "staff": {
      haft(W.len - 0.06, -0.385, 0.0105);
      const orb = new THREE.OctahedronGeometry(0.03, 0); orb.scale(1, 1.5, 1);
      add(at(orb, 0, W.len - 0.02, 0), gemM);
      for (const a of [0, 2.1, 4.2]) add(at(new THREE.TorusGeometry(0.025, 0.003, 6, 12, Math.PI).rotateY(a), 0, W.len - 0.055, 0), guardM);
      if (power >= 4) add(at(new THREE.TorusGeometry(0.042, 0.0028, 6, 24).rotateX(Math.PI / 2.3), 0, W.len - 0.02, 0), edgeM);
      runes(-0.2, 0.3, 5); shards(W.len - 0.02, 0.055, 4); aura(W.len - 0.02, 0.065);
      break;
    }
    case "orb": {
      haft(0.3, -0.3, 0.009);
      add(at(new THREE.SphereGeometry(0.034, 16, 12), 0, 0.42, 0), gemM);
      for (const rx of [0, Math.PI / 3, -Math.PI / 3]) { const ring = new THREE.TorusGeometry(0.048, 0.0035, 6, 28); ring.rotateX(Math.PI / 2 + rx); add(at(ring, 0, 0.42, 0), guardM); }
      if (power >= 4) add(at(new THREE.SphereGeometry(0.012, 10, 8), 0.06, 0.5, 0.02), edgeM);
      runes(-0.15, 0.2, 4); shards(0.42, 0.075, 5); aura(0.42, 0.085);
      break;
    }
    case "scepter": {
      haft(0.1, -0.18, 0.008);
      add(at(new THREE.SphereGeometry(0.02, 12, 10), 0, -0.21, 0), guardM);
      const gem = new THREE.OctahedronGeometry(0.024, 0); gem.scale(1, 1.5, 1);
      add(at(gem, 0, -0.26, 0), gemM);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(at(new THREE.ConeGeometry(0.004, 0.02, 5), Math.cos(a) * 0.02, -0.225, Math.sin(a) * 0.02), guardM); }
      shards(-0.26, 0.05, 4); aura(-0.26, 0.06);
      break;
    }
    case "wand": {
      const w = new THREE.CylinderGeometry(0.003, 0.006, W.len, 8); w.rotateX(Math.PI / 2);
      add(at(w, 0, -0.01, 0.07), gripM);
      const tip = new THREE.OctahedronGeometry(hasGem ? 0.014 : 0.011, 0); tip.scale(1, 1.4, 1);
      add(at(tip, 0, -0.01, 0.16), gemM);
      if (power >= 3) add(at(new THREE.TorusGeometry(0.02, 0.0022, 6, 16).rotateX(Math.PI / 2.5), 0, -0.01, 0.16), guardM);
      if (power >= 2) for (let i = 0; i < 3; i++) add(at(new THREE.TorusGeometry(0.0075 - i * 0.001, 0.0016, 6, 12), 0, -0.01, 0.05 + i * 0.035), edgeM); // rune rings up the shaft
      if (power >= 4) { const star = new THREE.OctahedronGeometry(0.008, 0); star.scale(1, 1.6, 0.4); add(at(star, 0, 0.008, 0.16), edgeM); }
      shards(0.30, 0.04, 3);
      // shards() centres on the grip; nudge the wand's sparkles to the tip
      break;
    }
    case "scythe": {
      const top = W.len, bottom = -0.385;
      haft(top, bottom, 0.0105);
      const blade = new THREE.TorusGeometry(0.16, 0.012, 4, 24, Math.PI * 0.62);
      blade.scale(1, 1, 0.25); blade.rotateZ(-Math.PI * 0.12); blade.rotateY(-Math.PI / 2);
      add(at(blade, -0.01, top - 0.16, 0), bladeM);
      if (glowEdge) { const e = new THREE.TorusGeometry(0.163, 0.004, 4, 24, Math.PI * 0.62); e.scale(1, 1, 0.25); e.rotateZ(-Math.PI * 0.12); e.rotateY(-Math.PI / 2); add(at(e, -0.01, top - 0.16, 0.003), edgeM); }
      if (rank >= 4) { const b2 = new THREE.TorusGeometry(0.11, 0.009, 4, 20, Math.PI * 0.5); b2.scale(1, 1, 0.25); b2.rotateZ(Math.PI * 0.75); b2.rotateY(-Math.PI / 2); add(at(b2, 0.01, top - 0.05, 0), bladeM); }
      if (hasGem) add(at(new THREE.OctahedronGeometry(0.014, 0), 0, top - 0.02, 0.008), gemM);
      runes(-0.15, 0.35, 5); shards(top - 0.1, 0.07, 4); aura(top - 0.1, 0.085);
      break;
    }
    case "bow": {
      const R = W.len / 2;
      const arc = new THREE.TorusGeometry(R, 0.006, 6, 30, Math.PI * 0.8);
      arc.rotateZ(-Math.PI * 0.4); arc.rotateY(-Math.PI / 2);
      add(at(arc, 0, 0, -R), bladeM);
      const s = new THREE.CylinderGeometry(0.0012, 0.0012, 2 * R * Math.sin(Math.PI * 0.4), 4);
      add(at(s, 0, 0, -R + R * Math.cos(Math.PI * 0.4)), metal("#e6e8ee"));
      if (power >= 3) { // nocked arrow
        const ar = new THREE.CylinderGeometry(0.0022, 0.0022, 0.3, 6); ar.rotateX(Math.PI / 2);
        add(at(ar, 0, 0, -R + R * Math.cos(Math.PI * 0.4) + 0.1), metal("#d8cbb0"));
        add(at(new THREE.ConeGeometry(0.007, 0.03, 6).rotateX(Math.PI / 2), 0, 0, -R + R * Math.cos(Math.PI * 0.4) + 0.26), edgeM);
      }
      if (hasGem) add(at(new THREE.OctahedronGeometry(0.011, 0), 0, 0, -R + 0.01), gemM);
      runes(-R * 0.6, R * 0.6, 4); shards(0, 0.06, 3);
      break;
    }
    case "crossbow": {
      add(at(new THREE.BoxGeometry(0.035, 0.05, 0.3), 0, 0, 0.05), gripM); // stock
      const prod = new THREE.TorusGeometry(0.14, 0.005, 6, 24, Math.PI * 0.7);
      prod.rotateZ(-Math.PI * 0.35); prod.rotateY(-Math.PI / 2);
      add(at(prod, 0, 0.01, 0.16), bladeM);
      const str = new THREE.CylinderGeometry(0.0012, 0.0012, 2 * 0.14 * Math.sin(Math.PI * 0.35), 4);
      add(at(str, 0, 0.01, 0.16 + 0.14 * Math.cos(Math.PI * 0.35)), metal("#e6e8ee"));
      const bolt = new THREE.CylinderGeometry(0.0025, 0.0025, 0.22, 6); bolt.rotateX(Math.PI / 2);
      add(at(bolt, 0, 0.02, 0.12), metal("#d8cbb0"));
      add(at(new THREE.ConeGeometry(0.008, 0.03, 6).rotateX(Math.PI / 2), 0, 0.02, 0.245), edgeM);
      if (hasGem) add(at(new THREE.OctahedronGeometry(0.011, 0), 0, -0.03, 0.05), gemM);
      shards(0.05, 0.05, 3); aura(0.05, 0.06);
      break;
    }
    case "claws": {
      add(at(new THREE.BoxGeometry(0.055, 0.03, 0.07), 0, 0, 0.01), gripM); // gauntlet plate
      for (const sx of [-0.02, 0, 0.02]) {
        const claw = bladeGeo(W.len, 0.007, sx * 2.2); claw.rotateX(Math.PI / 2);
        add(at(claw, sx, -0.005, 0.09), bladeM);
        if (glowEdge) { const e = edgeStrip(W.len, 0.007, sx * 2.2); e.rotateX(Math.PI / 2); add(at(e, sx, -0.005, 0.09), edgeM); }
      }
      if (hasGem) add(at(new THREE.OctahedronGeometry(0.011, 0), 0, 0.018, 0.01), gemM);
      shards(0.02, 0.045, 3);
      break;
    }
    case "chakram": {
      const ring = new THREE.TorusGeometry(W.len / 2, 0.006, 4, 36); ring.scale(1, 1, 0.4);
      add(at(ring, 0, -0.02, 0.05), bladeM);
      if (glowEdge) { const e = new THREE.TorusGeometry(W.len / 2 + 0.004, 0.002, 4, 36); e.scale(1, 1, 0.4); add(at(e, 0, -0.02, 0.05), edgeM); }
      add(at(new THREE.CylinderGeometry(0.007, 0.007, 0.05, 8), 0, -0.02, 0.05), gripM);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; if (power >= 3) add(at(new THREE.OctahedronGeometry(0.008, 0), Math.cos(a) * W.len / 2, -0.02 + Math.sin(a) * W.len / 2, 0.05), gemM); }
      shards(-0.02, 0.11, 4); aura(-0.02, 0.12);
      break;
    }
    case "whip": {
      grip(0.06); pommel(false);
      let px = 0, py = -0.04, pz = 0;
      for (let i = 0; i < 9; i++) {
        const seg = new THREE.CylinderGeometry(0.004, 0.004, 0.045, 6);
        seg.rotateZ(0.35 + i * 0.06);
        px += Math.sin(0.35 + i * 0.06) * 0.02; py -= 0.04;
        add(at(seg, px, py, pz), i % 2 ? guardM : bladeM);
      }
      add(at(new THREE.OctahedronGeometry(0.013, 0), px + 0.01, py - 0.03, pz), hasGem ? gemM : bladeM);
      shards(py + 0.1, 0.05, 3);
      break;
    }
    default: swordLike(W.len || 0.3, 0.013, 0, 0.07); break;
  }
  // 2.4.89: glamour shine — a halo ring + orbiting sparkle gems
  // that glint as she moves (the world tick animates userData.glint
  // materials). Epic and up always shine; upgrades bring it sooner.
  if (power >= 2) {
    const midY = W.type === "staff" || W.type === "orb" || W.type === "scythe" ? 0.3 : -0.22;
    const ring = new THREE.TorusGeometry(0.055 + rank * 0.008, 0.0028, 6, 36);
    ring.rotateX(Math.PI / 2.6);
    add(at(ring, 0, midY, 0), edgeM, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      const s = new THREE.OctahedronGeometry(0.008, 0);
      s.scale(1, 1.8, 0.5);
      add(at(s, Math.cos(a) * 0.065, midY + Math.sin(a * 2) * 0.025, Math.sin(a) * 0.065), gemM, i * 1.1);
    }
    if (power >= 5) {
      const crown = new THREE.TorusGeometry(0.035, 0.0022, 6, 28);
      crown.rotateX(Math.PI / 3);
      add(at(crown, 0, midY + 0.09, 0), guardM, 2.2);
    }
  }
  return list;
}

/* -------------------------------------------------------------- epic gear (2.4.89)
   Tony: "unique epic gear, high-design glamorous big standout
   shine; abilities special when matching set pieces; stats —
   Armor/defence, toughness, spirit with abilities, dodge,
   Health, Recover; complete set + weapon special armor bonus
   adds Glamour, bonuses, special Attack, Special, Style Points."
   Sets pair a weapon with armor + trinket; wearing 2 pieces
   grants the 2-piece bonus, the full set grants the special
   attack + Glamour surge. Stats feed the collection screen and
   Emberfall battles (rpg-data mirrors these numbers). */
export const GEAR_STAT_KEYS = ["attack", "special", "armor", "toughness", "spirit", "dodge", "health", "recover", "glamour", "style"];
export const GEAR_STAT_LABELS = { attack: "Attack", special: "Special", armor: "Armor", toughness: "Toughness", spirit: "Spirit", dodge: "Dodge", health: "Health", recover: "Recover", glamour: "Glamour", style: "Style Points" };
const TYPE_SPECIALS = {
  sword: ["Moonlit Arc", "A crescent arc of moonlight that cuts through guard"],
  katana: ["Crimson Draw", "One draw, one cut — bonus damage to a fresh foe"],
  rapier: ["Rose Thrust", "A precise thrust that ignores part of the foe's armor"],
  dagger: ["Vampire Kiss", "A quick strike that returns a little health to her"],
  twin: ["Twin Waltz", "Two blades, two hits, and a step out of reach"],
  greatsword: ["Cathedral Slam", "An overhead slam that shakes the whole field"],
  gunblade: ["Trigger Break", "Blade and shot together — a burst that cracks armor"],
  axe: ["Ember Cleave", "A cleaving blow that leaves embers burning"],
  hammer: ["Gravemace Drop", "A crushing drop that staggers the foe"],
  mace: ["Thorn Flurry", "A flurry of flanged strikes"],
  spear: ["Starfall Dive", "A diving spear strike from above"],
  halberd: ["Reaper Sweep", "A wide sweep that hits every foe in reach"],
  trident: ["Tide Surge", "A surge of deep-sea force that pushes foes back"],
  staff: ["Amethyst Bloom", "Violet magic blooms — damage and a Spirit lift"],
  wand: ["Star Spark", "A bright spark of raw magic"],
  orb: ["Ember Nova", "The orb erupts in a nova of embers"],
  scepter: ["Night Decree", "A royal decree of violet night-magic"],
  scythe: ["Soul Harvest", "A harvesting sweep that feeds on the fallen"],
  bow: ["Nightshade Volley", "A volley of silver-strung arrows"],
  crossbow: ["Gravebolt", "A grave-iron bolt that pierces armor"],
  claws: ["Crow Rend", "Three raking slashes from her crow's gift"],
  chakram: ["Halo Orbit", "The ring blade orbits, striking twice"],
  whip: ["Thorn Lash", "A lashing chain that leaves thorns behind"]
};
export function weaponStats(name, level = 0) {
  const W = WEAPONS_3D[name];
  if (!W || name === "none") return { attack: 0, special: 0, armor: 0, toughness: 0, spirit: 0, dodge: 0, health: 0, recover: 0, glamour: 0, style: 0, specialName: "", specialDesc: "" };
  const rank = (WEAPON_TIERS[W.tier] || WEAPON_TIERS.common).rank;
  const lvl = Math.max(0, Math.min(WEAPON_MAX_LEVEL, level | 0));
  const typeBase = { greatsword: 22, scythe: 20, halberd: 20, hammer: 19, axe: 18, katana: 17, sword: 16, spear: 16, trident: 17, gunblade: 17, rapier: 15, twin: 15, bow: 15, crossbow: 15, claws: 14, dagger: 12, mace: 13, staff: 12, orb: 13, scepter: 12, chakram: 14, whip: 13, wand: 9 }[W.type] || 12;
  const magic = ["staff", "wand", "orb", "scepter"].indexOf(W.type) !== -1;
  const sp = W.special ? [W.special, W.specialDesc || ""] : (TYPE_SPECIALS[W.type] || ["Special Attack", "A signature strike"]);
  return {
    attack: typeBase + rank * 4 + lvl * 2,
    special: (magic ? 18 : 10) + rank * 5 + lvl * 3,
    armor: rank * 2 + lvl,
    toughness: rank * 2 + lvl,
    spirit: (magic ? 14 : 5) + rank * 3 + lvl * 2,
    dodge: (W.type === "rapier" || W.type === "twin" || W.type === "dagger" || W.type === "claws" ? 8 : 2) + rank + lvl,
    health: rank * 6 + lvl * 4,
    recover: rank + lvl,
    glamour: rank * 7 + lvl * 2 + (rank >= 3 ? 10 : 0),
    style: rank * 12 + lvl * 5,
    specialName: sp[0], specialDesc: sp[1]
  };
}
export const GEAR_SETS_3D = {
  moonsteel: { label: "Moonsteel Regalia", weapon: "moonfall_greatsword", armorName: "Moonsteel Plate", trinketName: "Moonstone Charm", color: "#d9dde6", accent: "#8a5cff", gem: "#8a5cff", desc: "Silver moonsteel plate over violet silk, crowned with a moonstone circlet", stats: { armor: 22, toughness: 16, spirit: 14, dodge: 6, health: 42, recover: 5, glamour: 30, style: 36 }, bonus2: { armor: 6, glamour: 8 }, bonus3: { special: 12, glamour: 14, style: 20 }, specialName: "Moonfall Waltz", specialDesc: "Full set: her special becomes a spinning moonlit arc striking every foe" },
  crimson_rose: { label: "Crimson Rose Court", weapon: "katana", armorName: "Rose Thorn Armor", trinketName: "Blood Rose Brooch", color: "#2a0f16", accent: "#c01535", gem: "#b01a30", desc: "Black thorned plate with crimson rose enamel and a blood-red brooch", stats: { armor: 16, toughness: 12, spirit: 10, dodge: 14, health: 30, recover: 7, glamour: 26, style: 34 }, bonus2: { dodge: 6, recover: 3 }, bonus3: { special: 10, recover: 5, style: 18 }, specialName: "Petal Requiem", specialDesc: "Full set: her special harvests rose petals and heals her" },
  emberfall: { label: "Emberfall Oracle", weapon: "orb_staff", armorName: "Ember Oracle Robes", trinketName: "Ember Heart", color: "#3a1a12", accent: "#ff7a3a", gem: "#ff5a2a", desc: "Ember-threaded robes with gold oracle rings and a living ember heart", stats: { armor: 12, toughness: 10, spirit: 26, dodge: 8, health: 34, recover: 8, glamour: 28, style: 32 }, bonus2: { spirit: 8, recover: 3 }, bonus3: { special: 14, spirit: 8, style: 18 }, specialName: "Ember Nova", specialDesc: "Full set: her special erupts as an ember nova over all foes" },
  soulharvest: { label: "Soulharvest Reaper", weapon: "soul_scythe", armorName: "Reaper Shroud Plate", trinketName: "Soul Gem", color: "#140a18", accent: "#f0506e", gem: "#f0506e", desc: "Void-black reaper plate, soul-gems burning pink at the shoulders", stats: { armor: 18, toughness: 14, spirit: 18, dodge: 10, health: 38, recover: 6, glamour: 32, style: 40 }, bonus2: { spirit: 6, glamour: 8 }, bonus3: { special: 12, health: 16, style: 22 }, specialName: "Soul Harvest", specialDesc: "Full set: her special reaps every foe and feeds on the fallen" },
  starfall: { label: "Starfall Vanguard", weapon: "spear", armorName: "Starfall Mail", trinketName: "Fallen Star Pendant", color: "#2a2438", accent: "#aac8e8", gem: "#7ab8e8", desc: "Midnight mail inlaid with fallen-star silver, a star pendant at her throat", stats: { armor: 20, toughness: 18, spirit: 12, dodge: 12, health: 40, recover: 5, glamour: 24, style: 30 }, bonus2: { toughness: 6, dodge: 4 }, bonus3: { special: 10, armor: 6, style: 16 }, specialName: "Starfall Dive", specialDesc: "Full set: her special dives from the stars onto the strongest foe" },
  nightshade: { label: "Nightshade Huntress", weapon: "halo_bow", armorName: "Nightshade Leathers", trinketName: "Halo Feather", color: "#1c1420", accent: "#ffd97a", gem: "#e8a83a", desc: "Black huntress leathers with gold halo trim and a feather of light", stats: { armor: 14, toughness: 12, spirit: 12, dodge: 18, health: 30, recover: 6, glamour: 30, style: 38 }, bonus2: { dodge: 7, style: 8 }, bonus3: { special: 12, dodge: 6, style: 20 }, specialName: "Judgment Rain", specialDesc: "Full set: her special rains halo-lit arrows over every foe" },
  buster: { label: "Buster Colossus", weapon: "buster", armorName: "Colossus Plate", trinketName: "Materia Core", color: "#3a3440", accent: "#b49bff", gem: "#8a5cff", desc: "Massive riveted plate with glowing materia cores — built to match the blade", stats: { armor: 26, toughness: 22, spirit: 8, dodge: 4, health: 52, recover: 4, glamour: 22, style: 28 }, bonus2: { armor: 7, toughness: 5 }, bonus3: { special: 10, health: 18, style: 16 }, specialName: "Cathedral Slam", specialDesc: "Full set: her special slams the field and staggers every foe" }
};
export function gearSetTotals(setId, pieces, weaponLevel = 0) {
  const set = GEAR_SETS_3D[setId];
  const zero = { attack: 0, special: 0, armor: 0, toughness: 0, spirit: 0, dodge: 0, health: 0, recover: 0, glamour: 0, style: 0 };
  if (!set) return { ...zero, pieces: 0, specialName: "", specialDesc: "" };
  const has = { weapon: !!(pieces && pieces.weapon), armor: !!(pieces && pieces.armor), trinket: !!(pieces && pieces.trinket) };
  const count = (has.weapon ? 1 : 0) + (has.armor ? 1 : 0) + (has.trinket ? 1 : 0);
  const out = { ...zero, pieces: count, specialName: "", specialDesc: "" };
  const addStats = (src, scale = 1) => { for (const k of GEAR_STAT_KEYS) if (src && src[k]) out[k] += Math.round(src[k] * scale); };
  if (has.weapon) addStats(weaponStats(set.weapon, weaponLevel));
  if (has.armor) addStats(set.stats, 0.75);
  if (has.trinket) addStats(set.stats, 0.35);
  if (count >= 2) addStats(set.bonus2);
  if (count >= 3) { addStats(set.bonus3); out.specialName = set.specialName; out.specialDesc = set.specialDesc; }
  else if (has.weapon) { const ws = weaponStats(set.weapon, weaponLevel); out.specialName = ws.specialName; out.specialDesc = ws.specialDesc; }
  return out;
}
/* Equipped armor ON her figure: pauldrons, chest plate, belt +
   tassets, a cape that blends spine->hip so it flows when she
   walks, a circlet, arm guards, and floating glamour shards. */
export function buildGearArmor(base, setId) {
  const list = [];
  const set = GEAR_SETS_3D[setId];
  if (!base?.isSkinnedMesh || !set) return list;
  const sk = base.skeleton;
  const plate = metal(set.color);
  const trim = metal(set.accent, set.accent);
  const gemM = metal(set.gem, set.gem);
  const capeMat = clothMaterial(set.color);
  const push = (geo, mat, glint) => { geo.computeVertexNormals(); const m = skinned(base, geo, mat); if (glint != null) m.userData.glint = glint; list.push(m); };
  const rigid = (bone, geo, mat, glint) => push(rigidGeometry(sk, bone, geo), mat, glint);
  const blend = (a, b, fn, geo, mat, glint) => push(blendGeometry(sk, geo, a, b, fn), mat, glint);
  for (const s of [1, -1]) {
    const sh = s > 0 ? "L_UpperArm" : "R_UpperArm";
    const pauldron = new THREE.SphereGeometry(0.052, 16, 12);
    pauldron.scale(1.15, 0.75, 1.15); pauldron.translate(0.006 + s * 0.105, 0.715, 0.04);
    rigid(sh, pauldron, plate);
    const rim = new THREE.TorusGeometry(0.05, 0.005, 6, 20);
    rim.rotateX(Math.PI / 2); rim.translate(0.006 + s * 0.105, 0.7, 0.04);
    rigid(sh, rim, trim, s);
    const spike = new THREE.ConeGeometry(0.008, 0.03, 6);
    spike.translate(0.006 + s * 0.105, 0.755, 0.04);
    rigid(sh, spike, trim);
    const guard = new THREE.CylinderGeometry(0.03, 0.032, 0.07, 14, 1, true);
    guard.translate(s * 0.148, 0.55, 0.05);
    rigid(s > 0 ? "L_Forearm" : "R_Forearm", guard, plate);
    const tasset = new THREE.BoxGeometry(0.07, 0.09, 0.008);
    tasset.rotateX(0.15); tasset.translate(0.006 + s * 0.07, 0.47, 0.085);
    blend("Hip", s > 0 ? "L_Thigh" : "R_Thigh", (x, y) => Math.max(0, Math.min(1, (0.5 - y) / 0.08)), tasset, plate);
  }
  const chest = new THREE.CylinderGeometry(0.095, 0.085, 0.11, 24, 1, true, Math.PI * 0.18, Math.PI * 0.64);
  chest.rotateY(Math.PI / 2); chest.scale(1, 1, 0.92); chest.translate(0.006, 0.645, 0.04);
  rigid("Spine02", chest, plate);
  const chestGem = new THREE.OctahedronGeometry(0.014, 0);
  chestGem.scale(1, 1.4, 0.6); chestGem.translate(0.006, 0.645, 0.125);
  rigid("Spine02", chestGem, gemM, 0);
  const belt = new THREE.TorusGeometry(0.104, 0.01, 8, 32);
  belt.rotateX(Math.PI / 2); belt.scale(1, 1, 0.9); belt.translate(0.006, 0.545, 0.04);
  rigid("Hip", belt, trim, 1);
  const buckle = new THREE.OctahedronGeometry(0.013, 0);
  buckle.scale(1, 1.3, 0.6); buckle.translate(0.006, 0.545, 0.135);
  rigid("Hip", buckle, gemM, 2);
  const cape = new THREE.BoxGeometry(0.17, 0.34, 0.006);
  cape.translate(0.006, 0.55, -0.055);
  blend("Spine02", "Hip", (x, y) => Math.max(0, Math.min(1, (0.72 - y) / 0.3)), cape, capeMat);
  const circlet = new THREE.TorusGeometry(0.068, 0.004, 6, 28);
  circlet.rotateX(Math.PI / 2.2); circlet.translate(0.006, 0.93, 0.05);
  rigid("Head", circlet, trim, 3);
  const circletGem = new THREE.OctahedronGeometry(0.009, 0);
  circletGem.translate(0.006, 0.925, 0.115);
  rigid("Head", circletGem, gemM, 4);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.5;
    const shard = new THREE.OctahedronGeometry(0.009, 0);
    shard.scale(1, 1.9, 0.5);
    shard.translate(0.006 + Math.cos(a) * 0.13, 0.72 + Math.sin(a * 2) * 0.03, 0.04 + Math.sin(a) * 0.11);
    rigid("Spine02", shard, gemM, i * 1.3);
  }
  return list;
}

/* -------------------------------------------------------------- hand props (2.4.89)
   Pose assignments carry props she actually holds: a book, a
   mug, a flower, a phone, an umbrella, a plush, a microphone, a
   camera, a heart, a star wand. Skinned to her hand bone like
   her weapons, so they move with her pose. */
export const HAND_PROPS_3D = {
  none: { label: "No prop" },
  book: { label: "Book" },
  mug: { label: "Coffee mug" },
  flower: { label: "Rose" },
  phone: { label: "Phone" },
  umbrella: { label: "Umbrella" },
  plush: { label: "Plush crow" },
  mic: { label: "Microphone" },
  camera: { label: "Camera" },
  heart: { label: "Heart" },
  starwand: { label: "Star wand" },
  fan: { label: "Lace fan" },
  teacup: { label: "Teacup" }
};
export function buildHandProp(base, propId) {
  const list = [];
  if (!base?.isSkinnedMesh || !propId || propId === "none" || !HAND_PROPS_3D[propId]) return list;
  const sk = base.skeleton;
  const gx = -0.118, gy = 0.405, gz = 0.075; // her right fist, same anchor as weapons
  const add = (geo, mat, glint) => { geo.computeVertexNormals(); const m = skinned(base, rigidGeometry(sk, "R_Hand", geo), mat); if (glint != null) m.userData.glint = glint; list.push(m); };
  const at = (geo, x, y, z) => { geo.translate(gx + x, gy + y, gz + z); return geo; };
  if (propId === "book") {
    add(at(new THREE.BoxGeometry(0.07, 0.095, 0.014), 0, -0.01, 0.045), clothMaterial("#5c1022"));
    add(at(new THREE.BoxGeometry(0.062, 0.087, 0.016), 0.002, -0.01, 0.046), clothMaterial("#efe6d4"));
    add(at(new THREE.BoxGeometry(0.004, 0.087, 0.017), 0, -0.01, 0.046), clothMaterial("#c9a24a"));
  } else if (propId === "mug" || propId === "teacup") {
    add(at(new THREE.CylinderGeometry(0.02, 0.016, 0.028, 16), 0, -0.005, 0.04), clothMaterial(propId === "mug" ? "#8c1020" : "#efe6d4", { shine: true }));
    add(at(new THREE.TorusGeometry(0.011, 0.003, 6, 14, Math.PI), 0.022, -0.005, 0.04), clothMaterial(propId === "mug" ? "#8c1020" : "#efe6d4"));
    add(at(new THREE.CylinderGeometry(0.017, 0.017, 0.003, 16), 0, 0.01, 0.04), clothMaterial("#3a2418"));
  } else if (propId === "flower") {
    add(at(new THREE.CylinderGeometry(0.002, 0.002, 0.09, 6), 0, 0.02, 0.03), clothMaterial("#2a5a2a"));
    add(at(new THREE.SphereGeometry(0.014, 12, 10), 0, 0.07, 0.03), clothMaterial("#b01a30"));
    add(at(new THREE.SphereGeometry(0.009, 10, 8), 0, 0.078, 0.036), clothMaterial("#f0506e"));
    add(at(new THREE.ConeGeometry(0.008, 0.02, 6).rotateZ(0.8), 0.012, 0.02, 0.03), clothMaterial("#2a5a2a"));
  } else if (propId === "phone") {
    add(at(new THREE.BoxGeometry(0.032, 0.06, 0.005), 0, -0.005, 0.04), clothMaterial("#121014", { shine: true }));
    const screen = clothMaterial("#8a5cff"); screen.emissive.set("#8a5cff"); screen.emissiveIntensity = 0.9;
    add(at(new THREE.BoxGeometry(0.027, 0.052, 0.006), 0, -0.005, 0.04), screen, 1);
  } else if (propId === "umbrella") {
    add(at(new THREE.CylinderGeometry(0.003, 0.003, 0.3, 8), 0, 0.08, 0.02), clothMaterial("#2a2a30"));
    const canopy = new THREE.ConeGeometry(0.13, 0.05, 16, 1, true);
    add(at(canopy, 0, 0.24, 0.02), clothMaterial("#5d2a8f"));
    add(at(new THREE.SphereGeometry(0.008, 8, 6), 0, 0.27, 0.02), metal("#c9a24a"), 2);
  } else if (propId === "plush") {
    add(at(new THREE.SphereGeometry(0.028, 14, 12), 0, -0.01, 0.045), clothMaterial("#17101a"));
    add(at(new THREE.SphereGeometry(0.018, 12, 10), 0, 0.022, 0.05), clothMaterial("#17101a"));
    add(at(new THREE.ConeGeometry(0.006, 0.02, 6).rotateX(Math.PI / 2), 0, 0.02, 0.07), clothMaterial("#e8a83a"));
    add(at(new THREE.SphereGeometry(0.004, 8, 6), -0.008, 0.026, 0.065), clothMaterial("#f0506e"), 1);
    add(at(new THREE.SphereGeometry(0.004, 8, 6), 0.008, 0.026, 0.065), clothMaterial("#f0506e"), 2);
  } else if (propId === "mic") {
    add(at(new THREE.CylinderGeometry(0.006, 0.007, 0.07, 10), 0, 0.01, 0.03), clothMaterial("#1c1a20", { shine: true }));
    add(at(new THREE.SphereGeometry(0.016, 14, 12), 0, 0.055, 0.03), metal("#8a8a96"), 1);
  } else if (propId === "camera") {
    add(at(new THREE.BoxGeometry(0.05, 0.032, 0.02), 0, -0.005, 0.045), clothMaterial("#1c1a20", { shine: true }));
    add(at(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 14).rotateX(Math.PI / 2), 0, -0.005, 0.06), metal("#3a3440"), 1);
    add(at(new THREE.BoxGeometry(0.01, 0.006, 0.006), 0.015, 0.014, 0.045), metal("#c8ccd4"));
  } else if (propId === "heart") {
    const h = new THREE.SphereGeometry(0.02, 14, 12); h.scale(1, 1.1, 0.55);
    add(at(h, 0, 0.01, 0.04), metal("#b01a30", "#f0506e"), 0);
    add(at(new THREE.ConeGeometry(0.014, 0.025, 10).rotateX(Math.PI), 0, -0.015, 0.04), metal("#b01a30", "#f0506e"), 1);
  } else if (propId === "starwand") {
    add(at(new THREE.CylinderGeometry(0.0025, 0.0035, 0.14, 8), 0, 0.03, 0.03), clothMaterial("#efe6d4"));
    const star = new THREE.OctahedronGeometry(0.016, 0); star.scale(1, 1.5, 0.4);
    add(at(star, 0, 0.11, 0.03), metal("#e8c85a", "#ffd97a"), 0);
    add(at(new THREE.TorusGeometry(0.02, 0.002, 6, 18).rotateX(Math.PI / 2.5), 0, 0.11, 0.03), metal("#c9a24a"), 2);
  } else if (propId === "fan") {
    const fan = new THREE.CylinderGeometry(0.055, 0.055, 0.003, 16, 1, false, -0.6, 1.2);
    fan.rotateX(Math.PI / 2);
    add(at(fan, 0, 0.01, 0.04), clothPatternMaterial("lace", "#121014", "#c0c0c8"));
    add(at(new THREE.BoxGeometry(0.006, 0.03, 0.004), 0, -0.02, 0.04), metal("#c9a24a"));
  }
  return list;
}
