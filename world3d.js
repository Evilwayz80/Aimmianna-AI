/* Aimmianna 3D — the gothic apartment.
   Four connected rooms laid out as a cut-away dollhouse (no front wall, short
   partition stubs) so the camera can glide anywhere without walls blocking
   her. Everything is low-poly boxes/cylinders, Lambert materials, four point
   lights, no shadow maps (a soft blob shadow sits under her instead), and an
   adaptive pixel ratio — tuned to hold 60fps on iPhone Safari.

   The shared avatar starts with the wardrobe portrait and can swap to the
   bundled 3D model without changing navigation, camera or wallpaper input. */
import * as THREE from "./vendor/three.module.min.js?v=2.4.92";
import { OUTFIT_3D, hasOutfit3D, buildOutfitTexture, buildOutfitTextureDownscaled, buildLookTexture, buildGarments, buildWeapon, hasWeapon3D, captureBindSkin, undressSpec, AUTUMN_BODY, SUMMER_BODY, buildAccessories, buildNails, buildGearArmor, buildHandProp, GEAR_SETS_3D, HAND_PROPS_3D } from "./outfits3d.js?v=2.4.92";
import { remoteLookahead } from "./live.js?v=2.4.92"; // 2.4.23: network target smoothing for remote figures
import { createLifeState, computeIdleLife, pickWanderTarget, nextWanderDwell, LIFE_BONE_NAMES } from "./avatarLife.js?v=2.4.92"; // 2.4.58: idle life + wandering (pure math; FK-verified on the real GLB)

/* Summer's wardrobe catalogue (2.4.14, moved to module scope in 2.4.19):
   high-class goth emo princess — 6 gowns, 5 shoes, 5 makeup, 6 hairstyles,
   6 hair dyes. Exported so the wardrobe panel (app.js) can render the
   lists even when the 3D world has not booted — a failed or slow world
   load used to leave her panel silently empty. The per-world picks and
   the apply function stay inside createWorld. */
/* 2.4.31: every outfit now carries a real 3D spec — top / bottom /
   shoes as [hex, pattern?, altHex?] in the same recipe format
   outfits3d.js uses for Aimmianna, so the repaint can actually paint
   her figure instead of a soft colour cast. A gown is one piece: its
   top and bottom are the same colour. 2.4.41: every dress/gown now
   carries a real 3D skirt (built on her own SUMMER_BODY profile) —
   before this the dresses had NO skirt at all, so the 3D figure could
   only show a leg repaint, and a dark dress repainted her legs
   near-black: the "tight black pants" Tony reported. A skirt is never
   added to a non-dress (jeans, pyjamas, hoodie, swimsuit stay as
   repaints). accent still drives her aura glow; tint is kept for
   back-compat.
   Nails are recorded and shown; the Tripo figure's hands are one
   piece, so polish has no separate texels to paint. Tan is real: it
   tints her skin texels in the repaint (see repaintGuestFigure). */
export const SUMMER_WARDROBE = {
  outfit: [
    // 2.4.93 wardrobe reset: summer's own pieces (per-character rule) —
    // 5 defaults in her/his own style, the rest earnable through play.
    {"id": "summer_app_midnight_velvet_gown_top_velvet_gown_skirt", "label": "Midnight Velvet Gown Top & Velvet Gown Skirt", "desc": "Goth Emo Princess \u2014 midnight velvet gown top with velvet gown skirt", "accent": 9179168, "tint": [1, 0.97, 0.98], "top": ["#17101a", "corset", "#8c1020"], "bottom": ["#17101a"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#17101a", "folds": 10}, "set": "summer_midnight_velvet_gown_top", "evolveLevel": 6},
    {"id": "summer_app_midnight_velvet_gown_top_crimson_gown_skirt", "label": "Midnight Velvet Gown Top & Crimson Gown Skirt", "desc": "Goth Emo Princess \u2014 midnight velvet gown top with crimson gown skirt", "accent": 9179168, "tint": [1, 0.97, 0.98], "top": ["#17101a", "corset", "#8c1020"], "bottom": ["#8a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#8a0f2e", "folds": 10}, "set": "summer_midnight_velvet_gown_top", "evolveLevel": 6},
    {"id": "summer_app_midnight_velvet_gown_top_flared_mini_skirt", "label": "Midnight Velvet Gown Top & Flared Mini Skirt", "desc": "Goth Emo Princess \u2014 midnight velvet gown top with flared mini skirt", "accent": 9179168, "tint": [1, 0.97, 0.98], "top": ["#17101a", "corset", "#8c1020"], "bottom": ["#2a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#2a0f2e", "folds": 10}, "set": "summer_midnight_velvet_gown_top", "evolveLevel": 6},
    {"id": "summer_app_midnight_velvet_gown_top_striped_skirt", "label": "Midnight Velvet Gown Top & Striped Skirt", "desc": "Goth Emo Princess \u2014 midnight velvet gown top with striped skirt", "accent": 9179168, "tint": [1, 0.97, 0.98], "top": ["#17101a", "corset", "#8c1020"], "bottom": ["#e6a8c8"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#e6a8c8", "folds": 10}, "set": "summer_midnight_velvet_gown_top", "evolveLevel": 6},
    {"id": "summer_app_midnight_velvet_gown_top_satin_slumber_pants", "label": "Midnight Velvet Gown Top & Satin Slumber Pants", "desc": "Goth Emo Princess \u2014 midnight velvet gown top with satin slumber pants", "accent": 9179168, "tint": [1, 0.97, 0.98], "top": ["#17101a", "corset", "#8c1020"], "bottom": ["#2a1a2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "set": "summer_midnight_velvet_gown_top", "evolveLevel": 6},
    {"id": "summer_app_crimson_silk_bodice_velvet_gown_skirt", "label": "Crimson Silk Bodice & Velvet Gown Skirt", "desc": "Own Style style \u2014 crimson silk bodice with velvet gown skirt", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#8a0f2e", "velvet", "#1a1512"], "bottom": ["#17101a"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#17101a", "folds": 10}, "locked": true, "unlockLevel": 2, "set": "summer_crimson_silk_bodice", "evolveLevel": 7},
    {"id": "summer_app_crimson_silk_bodice_crimson_gown_skirt", "label": "Crimson Silk Bodice & Crimson Gown Skirt", "desc": "Alt style \u2014 crimson silk bodice with crimson gown skirt", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#8a0f2e", "velvet", "#1a1512"], "bottom": ["#8a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#8a0f2e", "folds": 10}, "locked": true, "unlockLevel": 3, "set": "summer_crimson_silk_bodice", "evolveLevel": 8},
    {"id": "summer_app_crimson_silk_bodice_flared_mini_skirt", "label": "Crimson Silk Bodice & Flared Mini Skirt", "desc": "Grunge style \u2014 crimson silk bodice with flared mini skirt", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#8a0f2e", "velvet", "#1a1512"], "bottom": ["#2a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#2a0f2e", "folds": 10}, "locked": true, "unlockLevel": 4, "set": "summer_crimson_silk_bodice", "evolveLevel": 9},
    {"id": "summer_app_crimson_silk_bodice_striped_skirt", "label": "Crimson Silk Bodice & Striped Skirt", "desc": "Goth style \u2014 crimson silk bodice with striped skirt", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#8a0f2e", "velvet", "#1a1512"], "bottom": ["#e6a8c8"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#e6a8c8", "folds": 10}, "locked": true, "unlockLevel": 5, "set": "summer_crimson_silk_bodice", "evolveLevel": 10},
    {"id": "summer_app_crimson_silk_bodice_satin_slumber_pants", "label": "Crimson Silk Bodice & Satin Slumber Pants", "desc": "Emo style \u2014 crimson silk bodice with satin slumber pants", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#8a0f2e", "velvet", "#1a1512"], "bottom": ["#2a1a2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "locked": true, "unlockLevel": 6, "set": "summer_crimson_silk_bodice", "evolveLevel": 11},
    {"id": "summer_app_lilac_chiffon_top_velvet_gown_skirt", "label": "Lilac Chiffon Top & Velvet Gown Skirt", "desc": "Own Style style \u2014 lilac chiffon top with velvet gown skirt", "accent": 14211304, "tint": [1, 0.97, 0.98], "top": ["#b9a7e8", "sequin", "#d8d8e8"], "bottom": ["#17101a"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#17101a", "folds": 10}, "locked": true, "unlockLevel": 7, "set": "summer_lilac_chiffon_top", "evolveLevel": 12},
    {"id": "summer_app_lilac_chiffon_top_crimson_gown_skirt", "label": "Lilac Chiffon Top & Crimson Gown Skirt", "desc": "Alt style \u2014 lilac chiffon top with crimson gown skirt", "accent": 14211304, "tint": [1, 0.97, 0.98], "top": ["#b9a7e8", "sequin", "#d8d8e8"], "bottom": ["#8a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#8a0f2e", "folds": 10}, "locked": true, "unlockLevel": 8, "set": "summer_lilac_chiffon_top", "evolveLevel": 13},
    {"id": "summer_app_lilac_chiffon_top_flared_mini_skirt", "label": "Lilac Chiffon Top & Flared Mini Skirt", "desc": "Grunge style \u2014 lilac chiffon top with flared mini skirt", "accent": 14211304, "tint": [1, 0.97, 0.98], "top": ["#b9a7e8", "sequin", "#d8d8e8"], "bottom": ["#2a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#2a0f2e", "folds": 10}, "locked": true, "unlockLevel": 9, "set": "summer_lilac_chiffon_top", "evolveLevel": 14},
    {"id": "summer_app_lilac_chiffon_top_striped_skirt", "label": "Lilac Chiffon Top & Striped Skirt", "desc": "Goth style \u2014 lilac chiffon top with striped skirt", "accent": 14211304, "tint": [1, 0.97, 0.98], "top": ["#b9a7e8", "sequin", "#d8d8e8"], "bottom": ["#e6a8c8"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#e6a8c8", "folds": 10}, "locked": true, "unlockLevel": 10, "set": "summer_lilac_chiffon_top", "evolveLevel": 15},
    {"id": "summer_app_lilac_chiffon_top_satin_slumber_pants", "label": "Lilac Chiffon Top & Satin Slumber Pants", "desc": "Emo style \u2014 lilac chiffon top with satin slumber pants", "accent": 14211304, "tint": [1, 0.97, 0.98], "top": ["#b9a7e8", "sequin", "#d8d8e8"], "bottom": ["#2a1a2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "locked": true, "unlockLevel": 11, "set": "summer_lilac_chiffon_top", "evolveLevel": 16},
    {"id": "summer_app_onyx_satin_bodice_velvet_gown_skirt", "label": "Onyx Satin Bodice & Velvet Gown Skirt", "desc": "Own Style style \u2014 onyx satin bodice with velvet gown skirt", "accent": 10133685, "tint": [1, 0.97, 0.98], "top": ["#121014", "satin", "#9aa0b5"], "bottom": ["#17101a"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#17101a", "folds": 10}, "locked": true, "unlockLevel": 12, "set": "summer_onyx_satin_bodice", "evolveLevel": 17},
    {"id": "summer_app_onyx_satin_bodice_crimson_gown_skirt", "label": "Onyx Satin Bodice & Crimson Gown Skirt", "desc": "Alt style \u2014 onyx satin bodice with crimson gown skirt", "accent": 10133685, "tint": [1, 0.97, 0.98], "top": ["#121014", "satin", "#9aa0b5"], "bottom": ["#8a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#8a0f2e", "folds": 10}, "locked": true, "unlockLevel": 13, "set": "summer_onyx_satin_bodice", "evolveLevel": 18},
    {"id": "summer_app_onyx_satin_bodice_flared_mini_skirt", "label": "Onyx Satin Bodice & Flared Mini Skirt", "desc": "Grunge style \u2014 onyx satin bodice with flared mini skirt", "accent": 10133685, "tint": [1, 0.97, 0.98], "top": ["#121014", "satin", "#9aa0b5"], "bottom": ["#2a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#2a0f2e", "folds": 10}, "locked": true, "unlockLevel": 14, "set": "summer_onyx_satin_bodice", "evolveLevel": 19},
    {"id": "summer_app_onyx_satin_bodice_striped_skirt", "label": "Onyx Satin Bodice & Striped Skirt", "desc": "Goth style \u2014 onyx satin bodice with striped skirt", "accent": 10133685, "tint": [1, 0.97, 0.98], "top": ["#121014", "satin", "#9aa0b5"], "bottom": ["#e6a8c8"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#e6a8c8", "folds": 10}, "locked": true, "unlockLevel": 15, "set": "summer_onyx_satin_bodice", "evolveLevel": 20},
    {"id": "summer_app_onyx_satin_bodice_satin_slumber_pants", "label": "Onyx Satin Bodice & Satin Slumber Pants", "desc": "Emo style \u2014 onyx satin bodice with satin slumber pants", "accent": 10133685, "tint": [1, 0.97, 0.98], "top": ["#121014", "satin", "#9aa0b5"], "bottom": ["#2a1a2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "locked": true, "unlockLevel": 16, "set": "summer_onyx_satin_bodice", "evolveLevel": 21},
    {"id": "summer_app_rose_velvet_top_velvet_gown_skirt", "label": "Rose Velvet Top & Velvet Gown Skirt", "desc": "Own Style style \u2014 rose velvet top with velvet gown skirt", "accent": 13711982, "tint": [1, 0.97, 0.98], "top": ["#5c1022", "velvet", "#d13a6e"], "bottom": ["#17101a"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#17101a", "folds": 10}, "locked": true, "unlockLevel": 17, "set": "summer_rose_velvet_top", "evolveLevel": 22},
    {"id": "summer_app_rose_velvet_top_crimson_gown_skirt", "label": "Rose Velvet Top & Crimson Gown Skirt", "desc": "Alt style \u2014 rose velvet top with crimson gown skirt", "accent": 13711982, "tint": [1, 0.97, 0.98], "top": ["#5c1022", "velvet", "#d13a6e"], "bottom": ["#8a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#8a0f2e", "folds": 10}, "locked": true, "unlockLevel": 18, "set": "summer_rose_velvet_top", "evolveLevel": 23},
    {"id": "summer_app_rose_velvet_top_flared_mini_skirt", "label": "Rose Velvet Top & Flared Mini Skirt", "desc": "Grunge style \u2014 rose velvet top with flared mini skirt", "accent": 13711982, "tint": [1, 0.97, 0.98], "top": ["#5c1022", "velvet", "#d13a6e"], "bottom": ["#2a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#2a0f2e", "folds": 10}, "locked": true, "unlockLevel": 19, "set": "summer_rose_velvet_top", "evolveLevel": 24},
    {"id": "summer_app_rose_velvet_top_striped_skirt", "label": "Rose Velvet Top & Striped Skirt", "desc": "Goth style \u2014 rose velvet top with striped skirt", "accent": 13711982, "tint": [1, 0.97, 0.98], "top": ["#5c1022", "velvet", "#d13a6e"], "bottom": ["#e6a8c8"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#e6a8c8", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_rose_velvet_top", "evolveLevel": 25},
    {"id": "summer_app_rose_velvet_top_satin_slumber_pants", "label": "Rose Velvet Top & Satin Slumber Pants", "desc": "Emo style \u2014 rose velvet top with satin slumber pants", "accent": 13711982, "tint": [1, 0.97, 0.98], "top": ["#5c1022", "velvet", "#d13a6e"], "bottom": ["#2a1a2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "locked": true, "unlockLevel": 20, "set": "summer_rose_velvet_top", "evolveLevel": 25},
    {"id": "summer_app_star_sequin_top_velvet_gown_skirt", "label": "Star Sequin Top & Velvet Gown Skirt", "desc": "Own Style style \u2014 star sequin top with velvet gown skirt", "accent": 14674175, "tint": [1, 0.97, 0.98], "top": ["#1a2340", "sequin", "#dfe8ff"], "bottom": ["#17101a"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#17101a", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_star_sequin_top", "evolveLevel": 25},
    {"id": "summer_app_star_sequin_top_crimson_gown_skirt", "label": "Star Sequin Top & Crimson Gown Skirt", "desc": "Alt style \u2014 star sequin top with crimson gown skirt", "accent": 14674175, "tint": [1, 0.97, 0.98], "top": ["#1a2340", "sequin", "#dfe8ff"], "bottom": ["#8a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#8a0f2e", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_star_sequin_top", "evolveLevel": 25},
    {"id": "summer_app_star_sequin_top_flared_mini_skirt", "label": "Star Sequin Top & Flared Mini Skirt", "desc": "Grunge style \u2014 star sequin top with flared mini skirt", "accent": 14674175, "tint": [1, 0.97, 0.98], "top": ["#1a2340", "sequin", "#dfe8ff"], "bottom": ["#2a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#2a0f2e", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_star_sequin_top", "evolveLevel": 25},
    {"id": "summer_app_star_sequin_top_striped_skirt", "label": "Star Sequin Top & Striped Skirt", "desc": "Goth style \u2014 star sequin top with striped skirt", "accent": 14674175, "tint": [1, 0.97, 0.98], "top": ["#1a2340", "sequin", "#dfe8ff"], "bottom": ["#e6a8c8"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#e6a8c8", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_star_sequin_top", "evolveLevel": 25},
    {"id": "summer_app_star_sequin_top_satin_slumber_pants", "label": "Star Sequin Top & Satin Slumber Pants", "desc": "Emo style \u2014 star sequin top with satin slumber pants", "accent": 14674175, "tint": [1, 0.97, 0.98], "top": ["#1a2340", "sequin", "#dfe8ff"], "bottom": ["#2a1a2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "locked": true, "unlockLevel": 20, "set": "summer_star_sequin_top", "evolveLevel": 25},
    {"id": "summer_app_lace_doll_top_velvet_gown_skirt", "label": "Lace Doll Top & Velvet Gown Skirt", "desc": "Own Style style \u2014 lace doll top with velvet gown skirt", "accent": 15259872, "tint": [1, 0.97, 0.98], "top": ["#1a1216", "lace", "#e8d8e0"], "bottom": ["#17101a"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#17101a", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_lace_doll_top", "evolveLevel": 25},
    {"id": "summer_app_lace_doll_top_crimson_gown_skirt", "label": "Lace Doll Top & Crimson Gown Skirt", "desc": "Alt style \u2014 lace doll top with crimson gown skirt", "accent": 15259872, "tint": [1, 0.97, 0.98], "top": ["#1a1216", "lace", "#e8d8e0"], "bottom": ["#8a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#8a0f2e", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_lace_doll_top", "evolveLevel": 25},
    {"id": "summer_app_lace_doll_top_flared_mini_skirt", "label": "Lace Doll Top & Flared Mini Skirt", "desc": "Grunge style \u2014 lace doll top with flared mini skirt", "accent": 15259872, "tint": [1, 0.97, 0.98], "top": ["#1a1216", "lace", "#e8d8e0"], "bottom": ["#2a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#2a0f2e", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_lace_doll_top", "evolveLevel": 25},
    {"id": "summer_app_lace_doll_top_striped_skirt", "label": "Lace Doll Top & Striped Skirt", "desc": "Goth style \u2014 lace doll top with striped skirt", "accent": 15259872, "tint": [1, 0.97, 0.98], "top": ["#1a1216", "lace", "#e8d8e0"], "bottom": ["#e6a8c8"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#e6a8c8", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_lace_doll_top", "evolveLevel": 25},
    {"id": "summer_app_lace_doll_top_satin_slumber_pants", "label": "Lace Doll Top & Satin Slumber Pants", "desc": "Emo style \u2014 lace doll top with satin slumber pants", "accent": 15259872, "tint": [1, 0.97, 0.98], "top": ["#1a1216", "lace", "#e8d8e0"], "bottom": ["#2a1a2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "locked": true, "unlockLevel": 20, "set": "summer_lace_doll_top", "evolveLevel": 25},
    {"id": "summer_app_plaid_emo_shirt_velvet_gown_skirt", "label": "Plaid Emo Shirt & Velvet Gown Skirt", "desc": "Own Style style \u2014 plaid emo shirt with velvet gown skirt", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "plaid", "#121012"], "bottom": ["#17101a"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#17101a", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_plaid_emo_shirt", "evolveLevel": 25},
    {"id": "summer_app_plaid_emo_shirt_crimson_gown_skirt", "label": "Plaid Emo Shirt & Crimson Gown Skirt", "desc": "Alt style \u2014 plaid emo shirt with crimson gown skirt", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "plaid", "#121012"], "bottom": ["#8a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "gown", "color": "#8a0f2e", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_plaid_emo_shirt", "evolveLevel": 25},
    {"id": "summer_app_plaid_emo_shirt_flared_mini_skirt", "label": "Plaid Emo Shirt & Flared Mini Skirt", "desc": "Grunge style \u2014 plaid emo shirt with flared mini skirt", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "plaid", "#121012"], "bottom": ["#2a0f2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#2a0f2e", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_plaid_emo_shirt", "evolveLevel": 25},
    {"id": "summer_app_plaid_emo_shirt_striped_skirt", "label": "Plaid Emo Shirt & Striped Skirt", "desc": "Goth style \u2014 plaid emo shirt with striped skirt", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "plaid", "#121012"], "bottom": ["#e6a8c8"], "shoes": ["#121014"], "shoesId": "lace_boots", "skirt": {"len": "mini", "color": "#e6a8c8", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "summer_plaid_emo_shirt", "evolveLevel": 25},
    {"id": "summer_app_plaid_emo_shirt_satin_slumber_pants", "label": "Plaid Emo Shirt & Satin Slumber Pants", "desc": "Emo style \u2014 plaid emo shirt with satin slumber pants", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "plaid", "#121012"], "bottom": ["#2a1a2e"], "shoes": ["#121014"], "shoesId": "lace_boots", "locked": true, "unlockLevel": 20, "set": "summer_plaid_emo_shirt", "evolveLevel": 25},
  ],
  shoes: [
    { id: "mary_janes", label: "Platform Mary Janes", desc: "Black patent, chunky platform", accent: 0x222222 },
    { id: "lace_boots", label: "Knee-High Lace Boots", desc: "Black lace-up, stacked heel", accent: 0x1a1a1a },
    { id: "velvet_flats", label: "Velvet Ballet Flats", desc: "Burgundy velvet, ribbon ties", accent: 0x7a1030 },
    { id: "chunky_boots", label: "Chunky Goth Boots", desc: "Black leather, silver buckles", accent: 0x333333 },
    { id: "crystal_heels", label: "Crystal Heels", desc: "Clear heel, silver glitter", accent: 0xd8d8e8 },
    { id: "red_boots", label: "Red Goth Boots", desc: "Blood-red boots", accent: 0xa01226 },
    { id: "fuzzy_slippers", label: "Fuzzy Slippers", desc: "Soft dark slippers", accent: 0x121014 },
    // 2.4.49: slides, tennis shoes, heels, boots (shapes stay the baked
    // boots on the 3D figure — a true heel/slide shape needs a new shoe
    // model — but the colour and the pick show, and the outfit's shoesId
    // still lands the promised colour).
    { id: "goth_slides", label: "Goth Slides", desc: "Black slides, silver buckles", accent: 0x1a1a1a },
    { id: "tennis_goth", label: "Goth Tennis Shoes", desc: "Black tennis shoes, white sole", accent: 0x222222 },
    { id: "stiletto_heels", label: "Black Stiletto Heels", desc: "Black stiletto heels", accent: 0x0d0c0f },
    { id: "platform_boots", label: "Platform Goth Boots", desc: "Black platform boots, chunky sole", accent: 0x1a1a1a },
  ],
  makeup: [
    { id: "smoky_doll", label: "Smoky Doll Eyes", desc: "Smoky shadow, long lashes, soft pink lips", accent: 0x6b4a5a },
    { id: "blood_lips", label: "Blood-Red Lips", desc: "Deep red lips, winged liner", accent: 0xa01028 },
    { id: "princess_blush", label: "Soft Princess Blush", desc: "Rosy cheeks, glossy nude lips", accent: 0xe8a0b0 },
    { id: "moonlight_silver", label: "Silver Moonlight", desc: "Silver shimmer eyes, pale lips", accent: 0xc8c8d8 },
    { id: "classic_goth", label: "Classic Goth", desc: "Dark lips, sharp winged liner", accent: 0x2a2a2a },
    // 2.4.49: more looks (recorded + shown in the panel; her face is one
    // piece, so the 3D figure does not recolour — the pick is hers).
    { id: "smoky_plum", label: "Smoky Plum Eyes", desc: "Plum smoky shadow, dark plum lips", accent: 0x6a2a5a },
    { id: "crimson_glam", label: "Crimson Glam", desc: "Crimson shadow, crimson lips, gold shimmer", accent: 0x8c1020 },
    { id: "violet_doll", label: "Violet Doll", desc: "Violet shadow, lilac lips, long lashes", accent: 0x7a3fb4 },
    { id: "goth_gloss", label: "Goth Gloss", desc: "Black gloss lips, silver liner", accent: 0x1a1a1a },
  ],
  hair: [
    { id: "loose_waves", label: "Loose Waves", desc: "Soft waves past her shoulders", accent: 0x8a5a3a },
    { id: "high_pony", label: "High Ponytail", desc: "Sleek high pony, face-framing strands", accent: 0x8a5a3a },
    { id: "twin_braids", label: "Twin Braids", desc: "Two long braids, black ribbons", accent: 0x8a5a3a },
    { id: "sleek_straight", label: "Sleek Straight", desc: "Pin-straight, centre part", accent: 0x8a5a3a },
    { id: "princess_curls", label: "Princess Curls", desc: "Big soft curls, tiara-ready", accent: 0x8a5a3a },
    { id: "crown_braid", label: "Half-Up Crown Braid", desc: "Braided crown, loose waves below", accent: 0x8a5a3a },
  ],
  dye: [
    { id: "crimson_ends", label: "Crimson Ends", desc: "Dark hair, red ends — her look", accent: 0xc01535, tint: [1, 0.92, 0.92] },
    { id: "jet_black", label: "Jet Black", desc: "Glossy black, all over", accent: 0x1a1a1a, tint: [0.97, 0.97, 0.98] },
    { id: "midnight_purple", label: "Midnight Purple", desc: "Black with a deep purple sheen", accent: 0x6a2a8a, tint: [0.97, 0.94, 1] },
    { id: "rose_pink", label: "Rose Pink", desc: "Soft rose pink, all over", accent: 0xe88aa8, tint: [1, 0.94, 0.97] },
    { id: "silver_blonde", label: "Silver Blonde", desc: "Icy silver blonde", accent: 0xd8d8e8, tint: [0.98, 0.98, 1] },
    { id: "deep_burgundy", label: "Deep Burgundy", desc: "Rich burgundy, all over", accent: 0x7a1030, tint: [1, 0.93, 0.95] },
    // 2.4.49: more dyes (the tint really re-tints her hair on the figure).
    { id: "solid_crimson", label: "Solid Crimson", desc: "Crimson, all over", accent: 0xc01535, tint: [1, 0.85, 0.85] },
    { id: "solid_violet", label: "Solid Violet", desc: "Deep violet, all over", accent: 0x5d2a8f, tint: [0.95, 0.9, 1] },
    { id: "plum_black", label: "Plum Black", desc: "Black with a plum sheen", accent: 0x4a1a3a, tint: [0.98, 0.94, 0.98] },
  ],
  nails: [
    { id: "nails_blood", label: "Blood-Red Nails", desc: "Deep red polish, almond shape", accent: 0xa01028 },
    { id: "nails_black", label: "Black Nails", desc: "Glossy black polish", accent: 0x1a1a1a },
    { id: "nails_lilac", label: "Lilac Nails", desc: "Soft lilac polish", accent: 0xb9a7e8 },
    { id: "nails_glitter", label: "Silver Glitter Nails", desc: "Silver glitter polish", accent: 0xd8d8e8 },
    { id: "nails_french", label: "French Pink Nails", desc: "Soft pink with white tips", accent: 0xe8a0b0 },
    { id: "nails_none", label: "No Polish", desc: "Bare nails", accent: 0xd8b8a8 },
    // 2.4.49: more polishes.
    { id: "nails_plum", label: "Plum Nails", desc: "Deep plum polish", accent: 0x5d2a5a },
    { id: "nails_crimson_glitter", label: "Crimson Glitter Nails", desc: "Crimson glitter polish", accent: 0xc01535 },
  ],
  // 2.4.49: her extras — jewellery and bags that SHOW on the figure.
  // `pieces` is the 3D spec merged into her outfit (choker, necklace,
  // bellychain, bag). Entries with no pieces (earrings, bracelets) are
  // recorded and shown in the panel only — too small to read on the
  // figure, and not faked.
  extras: [
    { id: "none", label: "No Extras", desc: "Nothing extra", accent: 0x888888, pieces: {} },
    { id: "black_choker", label: "Black Velvet Choker", desc: "Black velvet choker", accent: 0x1a1512, pieces: { choker: "#1a1512" } },
    { id: "spike_choker", label: "Spiked Choker", desc: "Black choker with silver spikes", accent: 0x333333, pieces: { choker: "#c8ccd4" } },
    { id: "silver_necklace", label: "Silver Pendant Necklace", desc: "Silver chain, violet pendant", accent: 0xc8ccd4, pieces: { necklace: "#8a5cff" } },
    { id: "gold_necklace", label: "Gold Pendant Necklace", desc: "Gold chain, crimson pendant", accent: 0xc9a24a, pieces: { necklace: "#8c1020" } },
    { id: "belly_chain", label: "Silver Belly Chain", desc: "Silver chain at the waist", accent: 0xc8ccd4, pieces: { bellychain: true } },
    { id: "studded_bag", label: "Studded Shoulder Bag", desc: "Black studded bag", accent: 0x1a1512, pieces: { bag: "studded" } },
    { id: "chain_bag", label: "Chain-Strap Bag", desc: "Black bag, silver chain strap", accent: 0x2a1a20, pieces: { bag: "chain" } },
    { id: "mini_backpack", label: "Mini Backpack", desc: "Dark plum mini backpack", accent: 0x3a1a2a, pieces: { bag: "backpack" } },
    { id: "goth_hoops", label: "Silver Hoop Earrings", desc: "Silver hoops (shown in the panel)", accent: 0xc8ccd4, pieces: {} },
    { id: "spike_bracelet", label: "Spiked Bracelet", desc: "Black spiked bracelet (shown in the panel)", accent: 0x333333, pieces: {} },
    { id: "full_glam", label: "Full Glam Set", desc: "Choker, pendant, belly chain and studded bag", accent: 0xc9a24a, pieces: { choker: "#1a1512", necklace: "#8a5cff", bellychain: true, bag: "studded" } },
  ],
  tan: [
    { id: "tan_none", label: "Her Usual Skin", desc: "No tan — her natural tone", accent: 0xd8a08a, mul: [1, 1, 1] },
    { id: "tan_kissed", label: "Sun-Kissed", desc: "A light warm glow", accent: 0xc89070, mul: [0.97, 0.9, 0.84] },
    { id: "tan_golden", label: "Golden Tan", desc: "Warm golden bronze", accent: 0xb07850, mul: [0.93, 0.83, 0.73] },
    { id: "tan_deep", label: "Deep Bronze", desc: "Deep bronze tan", accent: 0x96603f, mul: [0.86, 0.73, 0.61] },
  ],
};
export const SUMMER_WARDROBE_DEFAULT = { outfit: "midnight_velvet", shoes: "mary_janes", makeup: "smoky_doll", hair: "loose_waves", dye: "crimson_ends", nails: "nails_blood", tan: "tan_none", extras: "none" };

/* Autumn's wardrobe catalogue (2.4.31): 14 outfits, modern mom style,
   maybe chic alt — the collection Tony planned 2026-12-01. Same recipe
   format as Summer's: top / bottom / shoes repaint her figure through
   her own UV mask (assets/models/autumn-mask.png). Dresses are one
   piece (top and bottom the same colour). Shoes are matched per outfit
   in the spec, and the separate shoes pick wins when one is chosen.
   Hair and extras are recorded and shown; her Tripo hair is one mesh,
   so a hairstyle pick can't reshape it on the figure. */
export const AUTUMN_WARDROBE = {
  outfit: [
    // 2.4.93 wardrobe reset: autumn's own pieces (per-character rule) —
    // 5 defaults in her/his own style, the rest earnable through play.
    {"id": "autumn_app_burgundy_wrap_top_black_midi_skirt", "label": "Burgundy Wrap Top & Black Midi Skirt", "desc": "Chic Alt Modern Mom \u2014 burgundy wrap top with black midi skirt", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#6e1220", "satin", "#121014"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#121014", "folds": 10}, "set": "autumn_burgundy_wrap_top", "evolveLevel": 6},
    {"id": "autumn_app_burgundy_wrap_top_denim_jeans", "label": "Burgundy Wrap Top & Denim Jeans", "desc": "Chic Alt Modern Mom \u2014 burgundy wrap top with denim jeans", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#6e1220", "satin", "#121014"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "sneakers", "set": "autumn_burgundy_wrap_top", "evolveLevel": 6},
    {"id": "autumn_app_burgundy_wrap_top_pleated_mini_skirt", "label": "Burgundy Wrap Top & Pleated Mini Skirt", "desc": "Chic Alt Modern Mom \u2014 burgundy wrap top with pleated mini skirt", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#6e1220", "satin", "#121014"], "bottom": ["#2a2a30"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "mini", "color": "#2a2a30", "folds": 10}, "set": "autumn_burgundy_wrap_top", "evolveLevel": 6},
    {"id": "autumn_app_burgundy_wrap_top_cargo_trousers", "label": "Burgundy Wrap Top & Cargo Trousers", "desc": "Chic Alt Modern Mom \u2014 burgundy wrap top with cargo trousers", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#6e1220", "satin", "#121014"], "bottom": ["#4a4a42"], "shoes": ["#121014"], "shoesId": "sneakers", "set": "autumn_burgundy_wrap_top", "evolveLevel": 6},
    {"id": "autumn_app_burgundy_wrap_top_velvet_evening_skirt", "label": "Burgundy Wrap Top & Velvet Evening Skirt", "desc": "Chic Alt Modern Mom \u2014 burgundy wrap top with velvet evening skirt", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#6e1220", "satin", "#121014"], "bottom": ["#3d1a5c"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#3d1a5c", "folds": 10}, "set": "autumn_burgundy_wrap_top", "evolveLevel": 6},
    {"id": "autumn_app_olive_utility_shirt_black_midi_skirt", "label": "Olive Utility Shirt & Black Midi Skirt", "desc": "Own Style style \u2014 olive utility shirt with black midi skirt", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#5a6a3a", "plain", "#1a1512"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#121014", "folds": 10}, "locked": true, "unlockLevel": 2, "set": "autumn_olive_utility_shirt", "evolveLevel": 7},
    {"id": "autumn_app_olive_utility_shirt_denim_jeans", "label": "Olive Utility Shirt & Denim Jeans", "desc": "Alt style \u2014 olive utility shirt with denim jeans", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#5a6a3a", "plain", "#1a1512"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 3, "set": "autumn_olive_utility_shirt", "evolveLevel": 8},
    {"id": "autumn_app_olive_utility_shirt_pleated_mini_skirt", "label": "Olive Utility Shirt & Pleated Mini Skirt", "desc": "Grunge style \u2014 olive utility shirt with pleated mini skirt", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#5a6a3a", "plain", "#1a1512"], "bottom": ["#2a2a30"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "mini", "color": "#2a2a30", "folds": 10}, "locked": true, "unlockLevel": 4, "set": "autumn_olive_utility_shirt", "evolveLevel": 9},
    {"id": "autumn_app_olive_utility_shirt_cargo_trousers", "label": "Olive Utility Shirt & Cargo Trousers", "desc": "Goth style \u2014 olive utility shirt with cargo trousers", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#5a6a3a", "plain", "#1a1512"], "bottom": ["#4a4a42"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 5, "set": "autumn_olive_utility_shirt", "evolveLevel": 10},
    {"id": "autumn_app_olive_utility_shirt_velvet_evening_skirt", "label": "Olive Utility Shirt & Velvet Evening Skirt", "desc": "Emo style \u2014 olive utility shirt with velvet evening skirt", "accent": 1709330, "tint": [1, 0.97, 0.98], "top": ["#5a6a3a", "plain", "#1a1512"], "bottom": ["#3d1a5c"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#3d1a5c", "folds": 10}, "locked": true, "unlockLevel": 6, "set": "autumn_olive_utility_shirt", "evolveLevel": 11},
    {"id": "autumn_app_cream_knit_sweater_black_midi_skirt", "label": "Cream Knit Sweater & Black Midi Skirt", "desc": "Own Style style \u2014 cream knit sweater with black midi skirt", "accent": 13154464, "tint": [1, 0.97, 0.98], "top": ["#e8e2d8", "knit", "#c8b8a0"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#121014", "folds": 10}, "locked": true, "unlockLevel": 7, "set": "autumn_cream_knit_sweater", "evolveLevel": 12},
    {"id": "autumn_app_cream_knit_sweater_denim_jeans", "label": "Cream Knit Sweater & Denim Jeans", "desc": "Alt style \u2014 cream knit sweater with denim jeans", "accent": 13154464, "tint": [1, 0.97, 0.98], "top": ["#e8e2d8", "knit", "#c8b8a0"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 8, "set": "autumn_cream_knit_sweater", "evolveLevel": 13},
    {"id": "autumn_app_cream_knit_sweater_pleated_mini_skirt", "label": "Cream Knit Sweater & Pleated Mini Skirt", "desc": "Grunge style \u2014 cream knit sweater with pleated mini skirt", "accent": 13154464, "tint": [1, 0.97, 0.98], "top": ["#e8e2d8", "knit", "#c8b8a0"], "bottom": ["#2a2a30"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "mini", "color": "#2a2a30", "folds": 10}, "locked": true, "unlockLevel": 9, "set": "autumn_cream_knit_sweater", "evolveLevel": 14},
    {"id": "autumn_app_cream_knit_sweater_cargo_trousers", "label": "Cream Knit Sweater & Cargo Trousers", "desc": "Goth style \u2014 cream knit sweater with cargo trousers", "accent": 13154464, "tint": [1, 0.97, 0.98], "top": ["#e8e2d8", "knit", "#c8b8a0"], "bottom": ["#4a4a42"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 10, "set": "autumn_cream_knit_sweater", "evolveLevel": 15},
    {"id": "autumn_app_cream_knit_sweater_velvet_evening_skirt", "label": "Cream Knit Sweater & Velvet Evening Skirt", "desc": "Emo style \u2014 cream knit sweater with velvet evening skirt", "accent": 13154464, "tint": [1, 0.97, 0.98], "top": ["#e8e2d8", "knit", "#c8b8a0"], "bottom": ["#3d1a5c"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#3d1a5c", "folds": 10}, "locked": true, "unlockLevel": 11, "set": "autumn_cream_knit_sweater", "evolveLevel": 16},
    {"id": "autumn_app_plum_cardigan_black_midi_skirt", "label": "Plum Cardigan & Black Midi Skirt", "desc": "Own Style style \u2014 plum cardigan with black midi skirt", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#3b1235", "cardigan", "#121014"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#121014", "folds": 10}, "locked": true, "unlockLevel": 12, "set": "autumn_plum_cardigan", "evolveLevel": 17},
    {"id": "autumn_app_plum_cardigan_denim_jeans", "label": "Plum Cardigan & Denim Jeans", "desc": "Alt style \u2014 plum cardigan with denim jeans", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#3b1235", "cardigan", "#121014"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 13, "set": "autumn_plum_cardigan", "evolveLevel": 18},
    {"id": "autumn_app_plum_cardigan_pleated_mini_skirt", "label": "Plum Cardigan & Pleated Mini Skirt", "desc": "Grunge style \u2014 plum cardigan with pleated mini skirt", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#3b1235", "cardigan", "#121014"], "bottom": ["#2a2a30"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "mini", "color": "#2a2a30", "folds": 10}, "locked": true, "unlockLevel": 14, "set": "autumn_plum_cardigan", "evolveLevel": 19},
    {"id": "autumn_app_plum_cardigan_cargo_trousers", "label": "Plum Cardigan & Cargo Trousers", "desc": "Goth style \u2014 plum cardigan with cargo trousers", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#3b1235", "cardigan", "#121014"], "bottom": ["#4a4a42"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 15, "set": "autumn_plum_cardigan", "evolveLevel": 20},
    {"id": "autumn_app_plum_cardigan_velvet_evening_skirt", "label": "Plum Cardigan & Velvet Evening Skirt", "desc": "Emo style \u2014 plum cardigan with velvet evening skirt", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#3b1235", "cardigan", "#121014"], "bottom": ["#3d1a5c"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#3d1a5c", "folds": 10}, "locked": true, "unlockLevel": 16, "set": "autumn_plum_cardigan", "evolveLevel": 21},
    {"id": "autumn_app_black_blazer_top_black_midi_skirt", "label": "Black Blazer Top & Black Midi Skirt", "desc": "Own Style style \u2014 black blazer top with black midi skirt", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "plain", "#c0c0c8"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#121014", "folds": 10}, "locked": true, "unlockLevel": 17, "set": "autumn_black_blazer_top", "evolveLevel": 22},
    {"id": "autumn_app_black_blazer_top_denim_jeans", "label": "Black Blazer Top & Denim Jeans", "desc": "Alt style \u2014 black blazer top with denim jeans", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "plain", "#c0c0c8"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 18, "set": "autumn_black_blazer_top", "evolveLevel": 23},
    {"id": "autumn_app_black_blazer_top_pleated_mini_skirt", "label": "Black Blazer Top & Pleated Mini Skirt", "desc": "Grunge style \u2014 black blazer top with pleated mini skirt", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "plain", "#c0c0c8"], "bottom": ["#2a2a30"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "mini", "color": "#2a2a30", "folds": 10}, "locked": true, "unlockLevel": 19, "set": "autumn_black_blazer_top", "evolveLevel": 24},
    {"id": "autumn_app_black_blazer_top_cargo_trousers", "label": "Black Blazer Top & Cargo Trousers", "desc": "Goth style \u2014 black blazer top with cargo trousers", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "plain", "#c0c0c8"], "bottom": ["#4a4a42"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 20, "set": "autumn_black_blazer_top", "evolveLevel": 25},
    {"id": "autumn_app_black_blazer_top_velvet_evening_skirt", "label": "Black Blazer Top & Velvet Evening Skirt", "desc": "Emo style \u2014 black blazer top with velvet evening skirt", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "plain", "#c0c0c8"], "bottom": ["#3d1a5c"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#3d1a5c", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "autumn_black_blazer_top", "evolveLevel": 25},
    {"id": "autumn_app_denim_jacket_top_black_midi_skirt", "label": "Denim Jacket Top & Black Midi Skirt", "desc": "Own Style style \u2014 denim jacket top with black midi skirt", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#3a4a6a", "plain", "#c0c0c8"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#121014", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "autumn_denim_jacket_top", "evolveLevel": 25},
    {"id": "autumn_app_denim_jacket_top_denim_jeans", "label": "Denim Jacket Top & Denim Jeans", "desc": "Alt style \u2014 denim jacket top with denim jeans", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#3a4a6a", "plain", "#c0c0c8"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 20, "set": "autumn_denim_jacket_top", "evolveLevel": 25},
    {"id": "autumn_app_denim_jacket_top_pleated_mini_skirt", "label": "Denim Jacket Top & Pleated Mini Skirt", "desc": "Grunge style \u2014 denim jacket top with pleated mini skirt", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#3a4a6a", "plain", "#c0c0c8"], "bottom": ["#2a2a30"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "mini", "color": "#2a2a30", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "autumn_denim_jacket_top", "evolveLevel": 25},
    {"id": "autumn_app_denim_jacket_top_cargo_trousers", "label": "Denim Jacket Top & Cargo Trousers", "desc": "Goth style \u2014 denim jacket top with cargo trousers", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#3a4a6a", "plain", "#c0c0c8"], "bottom": ["#4a4a42"], "shoes": ["#121014"], "shoesId": "sneakers", "locked": true, "unlockLevel": 20, "set": "autumn_denim_jacket_top", "evolveLevel": 25},
    {"id": "autumn_app_denim_jacket_top_velvet_evening_skirt", "label": "Denim Jacket Top & Velvet Evening Skirt", "desc": "Emo style \u2014 denim jacket top with velvet evening skirt", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#3a4a6a", "plain", "#c0c0c8"], "bottom": ["#3d1a5c"], "shoes": ["#121014"], "shoesId": "sneakers", "skirt": {"len": "knee", "color": "#3d1a5c", "folds": 10}, "locked": true, "unlockLevel": 20, "set": "autumn_denim_jacket_top", "evolveLevel": 25},
  ],
  shoes: [
    { id: "sneakers", label: "White Sneakers", desc: "White everyday sneakers", accent: 0xf0f0f0 },
    { id: "boots", label: "Boots", desc: "Black everyday boots", accent: 0x1a1a1a },
    { id: "ankle_boots", label: "Ankle Boots", desc: "Tan ankle boots", accent: 0x6a4a2a },
    { id: "flats", label: "Flats", desc: "Cream ballet flats", accent: 0xe8dcc8 },
    { id: "heels", label: "Heels", desc: "Burgundy heels", accent: 0x7a1030 },
    // 2.4.49: slides, tennis shoes, platform boots (shapes stay the baked
    // boots on the 3D figure — a true heel/slide shape needs a new shoe
    // model — but the colour and the pick show).
    { id: "slides", label: "Slides", desc: "Black slides", accent: 0x1a1a1a },
    { id: "tennis", label: "Tennis Shoes", desc: "White tennis shoes", accent: 0xf0f0f0 },
    { id: "platform_boots", label: "Platform Boots", desc: "Black platform boots", accent: 0x1a1a1a },
  ],
  hair: [
    { id: "usual", label: "Her Usual Hair", desc: "Her usual style, down", accent: 0x8a5a3a },
    { id: "messy_bun", label: "Messy Bun", desc: "Hair up in a messy bun", accent: 0x8a5a3a },
    { id: "straightened", label: "Straightened", desc: "Pin-straight, centre part", accent: 0x8a5a3a },
    // 2.4.49: two more styles (recorded + shown; her hair is one mesh).
    { id: "low_pony", label: "Low Ponytail", desc: "Low ponytail, face-framing strands", accent: 0x8a5a3a },
    { id: "half_up", label: "Half-Up", desc: "Half-up, half-down", accent: 0x8a5a3a },
  ],
  extras: [
    // 2.4.49: `pieces` is the 3D spec merged into her outfit (choker,
    // necklace, bellychain, bag). Entries with no pieces (hoops,
    // sunglasses) are recorded and shown in the panel only — too small
    // to read on the figure, and not faked.
    { id: "gold_hoops", label: "Gold Hoops", desc: "Gold hoop earrings", accent: 0xc9a24a, pieces: {} },
    { id: "cross_necklace", label: "Cross Necklace", desc: "Her cross necklace", accent: 0xd8d8e8, pieces: { necklace: "#c9a24a" } },
    { id: "tote_bag", label: "Tote Bag", desc: "Her everyday tote bag", accent: 0x8a5a3a, pieces: { bag: "tote" } },
    { id: "sunglasses", label: "Sunglasses", desc: "Dark sunglasses", accent: 0x1a1a1a, pieces: {} },
    { id: "all_extras", label: "All Of Them", desc: "Hoops, cross, tote and sunglasses", accent: 0xc9a24a, pieces: { necklace: "#c9a24a", bag: "tote" } },
    { id: "black_choker", label: "Black Velvet Choker", desc: "Black velvet choker", accent: 0x1a1512, pieces: { choker: "#1a1512" } },
    { id: "belly_chain", label: "Silver Belly Chain", desc: "Silver chain at the waist", accent: 0xc8ccd4, pieces: { bellychain: true } },
    { id: "studded_bag", label: "Studded Shoulder Bag", desc: "Black studded bag", accent: 0x1a1512, pieces: { bag: "studded" } },
    { id: "chain_bag", label: "Chain-Strap Bag", desc: "Black bag, silver chain strap", accent: 0x2a1a20, pieces: { bag: "chain" } },
  ],
};
export const AUTUMN_WARDROBE_DEFAULT = { outfit: "cozy_mom", shoes: "sneakers", hair: "usual", extras: "gold_hoops" };

/* Tony's wardrobe catalogue (2.4.39): grunge goth skater — the style he
   already had (black skull hoodie, black jeans) and the same grunge goth
   as hers. 12 new outfits on top of his usual look, same recipe format
   as Summer's and Autumn's: top / bottom / shoes repaint his figure
   through his own UV mask (assets/models/tony-mask.png, built from his
   Tripo model the same way as the 2.4.31 guest masks). 2.4.38 lesson
   applied from the start: every bottom is a visibly distinct colour or
   pattern — no wall of near-black — so each pair of pants reads on its
   own in the repaint (checked by simulation on the real basecolor +
   mask, same as the 2.4.38 pants check). The one near-black bottom is
   his usual look itself, which matches his baked clothes. Hair and
   extras are recorded and shown; his Tripo hair is one mesh, and the
   real 3D chain/cross live on his Life Lab figure, not here. */
export const TONY_WARDROBE = {
  outfit: [
    // 2.4.93 wardrobe reset: tony's own pieces (per-character rule) —
    // 4 defaults in her/his own style, the rest earnable through play.
    {"id": "tony_app_skull_hoodie_black_skinnies", "label": "Skull Hoodie & Black Skinnies", "desc": "Grunge Goth Skater \u2014 skull hoodie with black skinnies", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "graphicSkull", "#c0c0c8"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "skate_shoes", "set": "tony_skull_hoodie", "evolveLevel": 6},
    {"id": "tony_app_skull_hoodie_cargo_shorts", "label": "Skull Hoodie & Cargo Shorts", "desc": "Grunge Goth Skater \u2014 skull hoodie with cargo shorts", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "graphicSkull", "#c0c0c8"], "bottom": ["#5a6a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "set": "tony_skull_hoodie", "evolveLevel": 6},
    {"id": "tony_app_skull_hoodie_ripped_jeans", "label": "Skull Hoodie & Ripped Jeans", "desc": "Grunge Goth Skater \u2014 skull hoodie with ripped jeans", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "graphicSkull", "#c0c0c8"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "set": "tony_skull_hoodie", "evolveLevel": 6},
    {"id": "tony_app_skull_hoodie_camo_cargos", "label": "Skull Hoodie & Camo Cargos", "desc": "Grunge Goth Skater \u2014 skull hoodie with camo cargos", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#141216", "graphicSkull", "#c0c0c8"], "bottom": ["#4a5a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "set": "tony_skull_hoodie", "evolveLevel": 6},
    {"id": "tony_app_black_flannel_shirt_black_skinnies", "label": "Black Flannel Shirt & Black Skinnies", "desc": "Emo style \u2014 black flannel shirt with black skinnies", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#22222a", "plaid", "#121012"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 2, "set": "tony_black_flannel_shirt", "evolveLevel": 7},
    {"id": "tony_app_black_flannel_shirt_cargo_shorts", "label": "Black Flannel Shirt & Cargo Shorts", "desc": "Own Style style \u2014 black flannel shirt with cargo shorts", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#22222a", "plaid", "#121012"], "bottom": ["#5a6a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 3, "set": "tony_black_flannel_shirt", "evolveLevel": 8},
    {"id": "tony_app_black_flannel_shirt_ripped_jeans", "label": "Black Flannel Shirt & Ripped Jeans", "desc": "Alt style \u2014 black flannel shirt with ripped jeans", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#22222a", "plaid", "#121012"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 4, "set": "tony_black_flannel_shirt", "evolveLevel": 9},
    {"id": "tony_app_black_flannel_shirt_camo_cargos", "label": "Black Flannel Shirt & Camo Cargos", "desc": "Grunge style \u2014 black flannel shirt with camo cargos", "accent": 1183762, "tint": [1, 0.97, 0.98], "top": ["#22222a", "plaid", "#121012"], "bottom": ["#4a5a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 5, "set": "tony_black_flannel_shirt", "evolveLevel": 10},
    {"id": "tony_app_band_tee_black_skinnies", "label": "Band Tee & Black Skinnies", "desc": "Goth style \u2014 band tee with black skinnies", "accent": 10490406, "tint": [1, 0.97, 0.98], "top": ["#1a1518", "graphicRose", "#a01226"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 6, "set": "tony_band_tee", "evolveLevel": 11},
    {"id": "tony_app_band_tee_cargo_shorts", "label": "Band Tee & Cargo Shorts", "desc": "Emo style \u2014 band tee with cargo shorts", "accent": 10490406, "tint": [1, 0.97, 0.98], "top": ["#1a1518", "graphicRose", "#a01226"], "bottom": ["#5a6a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 7, "set": "tony_band_tee", "evolveLevel": 12},
    {"id": "tony_app_band_tee_ripped_jeans", "label": "Band Tee & Ripped Jeans", "desc": "Own Style style \u2014 band tee with ripped jeans", "accent": 10490406, "tint": [1, 0.97, 0.98], "top": ["#1a1518", "graphicRose", "#a01226"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 8, "set": "tony_band_tee", "evolveLevel": 13},
    {"id": "tony_app_band_tee_camo_cargos", "label": "Band Tee & Camo Cargos", "desc": "Alt style \u2014 band tee with camo cargos", "accent": 10490406, "tint": [1, 0.97, 0.98], "top": ["#1a1518", "graphicRose", "#a01226"], "bottom": ["#4a5a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 9, "set": "tony_band_tee", "evolveLevel": 14},
    {"id": "tony_app_moto_jacket_black_skinnies", "label": "Moto Jacket & Black Skinnies", "desc": "Grunge style \u2014 moto jacket with black skinnies", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#121014", "leather", "#c0c0c8"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 10, "set": "tony_moto_jacket", "evolveLevel": 15},
    {"id": "tony_app_moto_jacket_cargo_shorts", "label": "Moto Jacket & Cargo Shorts", "desc": "Goth style \u2014 moto jacket with cargo shorts", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#121014", "leather", "#c0c0c8"], "bottom": ["#5a6a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 11, "set": "tony_moto_jacket", "evolveLevel": 16},
    {"id": "tony_app_moto_jacket_ripped_jeans", "label": "Moto Jacket & Ripped Jeans", "desc": "Emo style \u2014 moto jacket with ripped jeans", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#121014", "leather", "#c0c0c8"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 12, "set": "tony_moto_jacket", "evolveLevel": 17},
    {"id": "tony_app_moto_jacket_camo_cargos", "label": "Moto Jacket & Camo Cargos", "desc": "Own Style style \u2014 moto jacket with camo cargos", "accent": 12632264, "tint": [1, 0.97, 0.98], "top": ["#121014", "leather", "#c0c0c8"], "bottom": ["#4a5a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 13, "set": "tony_moto_jacket", "evolveLevel": 18},
    {"id": "tony_app_striped_skater_tee_black_skinnies", "label": "Striped Skater Tee & Black Skinnies", "desc": "Alt style \u2014 striped skater tee with black skinnies", "accent": 9079442, "tint": [1, 0.97, 0.98], "top": ["#2a2a30", "plain", "#8a8a92"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 14, "set": "tony_striped_skater_tee", "evolveLevel": 19},
    {"id": "tony_app_striped_skater_tee_cargo_shorts", "label": "Striped Skater Tee & Cargo Shorts", "desc": "Grunge style \u2014 striped skater tee with cargo shorts", "accent": 9079442, "tint": [1, 0.97, 0.98], "top": ["#2a2a30", "plain", "#8a8a92"], "bottom": ["#5a6a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 15, "set": "tony_striped_skater_tee", "evolveLevel": 20},
    {"id": "tony_app_striped_skater_tee_ripped_jeans", "label": "Striped Skater Tee & Ripped Jeans", "desc": "Goth style \u2014 striped skater tee with ripped jeans", "accent": 9079442, "tint": [1, 0.97, 0.98], "top": ["#2a2a30", "plain", "#8a8a92"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 16, "set": "tony_striped_skater_tee", "evolveLevel": 21},
    {"id": "tony_app_striped_skater_tee_camo_cargos", "label": "Striped Skater Tee & Camo Cargos", "desc": "Emo style \u2014 striped skater tee with camo cargos", "accent": 9079442, "tint": [1, 0.97, 0.98], "top": ["#2a2a30", "plain", "#8a8a92"], "bottom": ["#4a5a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 17, "set": "tony_striped_skater_tee", "evolveLevel": 22},
    {"id": "tony_app_crimson_hoodie_black_skinnies", "label": "Crimson Hoodie & Black Skinnies", "desc": "Own Style style \u2014 crimson hoodie with black skinnies", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "knit", "#121014"], "bottom": ["#121014"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 18, "set": "tony_crimson_hoodie", "evolveLevel": 23},
    {"id": "tony_app_crimson_hoodie_cargo_shorts", "label": "Crimson Hoodie & Cargo Shorts", "desc": "Alt style \u2014 crimson hoodie with cargo shorts", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "knit", "#121014"], "bottom": ["#5a6a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 19, "set": "tony_crimson_hoodie", "evolveLevel": 24},
    {"id": "tony_app_crimson_hoodie_ripped_jeans", "label": "Crimson Hoodie & Ripped Jeans", "desc": "Grunge style \u2014 crimson hoodie with ripped jeans", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "knit", "#121014"], "bottom": ["#3a4a6a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 20, "set": "tony_crimson_hoodie", "evolveLevel": 25},
    {"id": "tony_app_crimson_hoodie_camo_cargos", "label": "Crimson Hoodie & Camo Cargos", "desc": "Goth style \u2014 crimson hoodie with camo cargos", "accent": 1183764, "tint": [1, 0.97, 0.98], "top": ["#7a1620", "knit", "#121014"], "bottom": ["#4a5a3a"], "shoes": ["#121014"], "shoesId": "skate_shoes", "locked": true, "unlockLevel": 20, "set": "tony_crimson_hoodie", "evolveLevel": 25},
  ],
  shoes: [
    { id: "skate_shoes", label: "Black Skate Shoes", desc: "Black everyday skate shoes", accent: 0x121014 },
    { id: "red_skates", label: "Red Skate Shoes", desc: "Blood-red skate shoes", accent: 0xa01226 },
    { id: "white_skates", label: "White Skate Shoes", desc: "White skate shoes", accent: 0xe8e8e8 },
    { id: "tan_boots", label: "Tan Boots", desc: "Tan work boots", accent: 0x6a4a2a },
    { id: "violet_kicks", label: "Violet Kicks", desc: "Violet skate shoes", accent: 0x7a3fb4 },
    { id: "black_boots", label: "Black Boots", desc: "Black everyday boots", accent: 0x1a1a1a },
  ],
  hair: [
    { id: "usual", label: "His Usual Hair", desc: "His usual hair, down", accent: 0x2a2a2a },
    { id: "beanie", label: "Beanie On", desc: "Black beanie over his hair", accent: 0x121014 },
    { id: "bandana", label: "Bandana", desc: "Black bandana, skull print", accent: 0x121014 },
  ],
  extras: [
    { id: "none", label: "No Extras", desc: "Nothing extra", accent: 0x121014 },
    { id: "silver_chain", label: "Silver Chain", desc: "His silver chain", accent: 0xd8d8e8 },
    { id: "cross_necklace", label: "Cross Necklace", desc: "His gothic cross necklace", accent: 0xd8d8e8 },
    { id: "chain_cross", label: "Chain + Cross", desc: "Silver chain and cross together", accent: 0xc9a24a },
  ],
};
export const TONY_WARDROBE_DEFAULT = { outfit: "usual", shoes: "skate_shoes", hair: "usual", extras: "none" };

/* 2.4.22 — Builder World catalogue (module scope, exported so the panel
   and the harness read the same lists the world builds from). The field
   is the open ground south of the park: x 2..12, z 17.5..26.5. Shapes
   are plain data — the world builds meshes from them, so a saved world
   is just a list of specs. builtBy tags who made a shape: "tony",
   "aimmianna", "summer", "autumn". */
export const BUILDER_FIELD = { x0: 2, x1: 12, z0: 17.5, z1: 26.5 };
export const BUILDER_SHAPES = [
  { id: "box", label: "Block", desc: "A plain box — walls, steps, towers" },
  { id: "cylinder", label: "Pillar", desc: "A round pillar or column" },
  { id: "sphere", label: "Orb", desc: "A ball — moons, bubbles, boulders" },
  { id: "ramp", label: "Ramp", desc: "A slope you can walk up" },
  { id: "wedge", label: "Roof", desc: "A peaked roof shape" },
  { id: "torus", label: "Ring", desc: "A standing ring — an arch or portal" },
  { id: "platform", label: "Platform", desc: "A flat slab to stand on" },
];
export const BUILDER_PALETTE = [
  { id: "crimson", label: "Deep Crimson", hex: "#8a0f2e" },
  { id: "black", label: "Black", hex: "#141414" },
  { id: "bone", label: "Bone White", hex: "#e6dfe8" },
  { id: "violet", label: "Midnight Violet", hex: "#6a2a8a" },
  { id: "blood", label: "Blood Red", hex: "#c01535" },
  { id: "gold", label: "Gold", hex: "#c9a24a" },
  { id: "emerald", label: "Emerald", hex: "#0f7a6a" },
  { id: "midnight", label: "Midnight Blue", hex: "#2a4a8a" },
  { id: "pink", label: "Hot Pink", hex: "#ff4fa8" },
  { id: "silver", label: "Silver", hex: "#c8c8d0" },
  { id: "charcoal", label: "Charcoal", hex: "#333338" },
  { id: "ghost", label: "Ghost White", hex: "#f0ead8" },
];
export const BUILDER_FINISHES = [
  { id: "matte", label: "Matte" },
  { id: "metal", label: "Dark metal" },
  { id: "stone", label: "Stone" },
  { id: "wood", label: "Wood" },
  { id: "glow", label: "Glow" },
];
export const BUILDER_SIZES = {
  small: { label: "Small", w: 0.6, h: 0.6, d: 0.6 },
  medium: { label: "Medium", w: 1.2, h: 1.2, d: 1.2 },
  large: { label: "Large", w: 2.2, h: 2.2, d: 2.2 },
};
export const BUILDER_BUILDERS = ["tony", "aimmianna", "summer", "autumn"];

/* 2.4.20 — smooth continuous follow, one shared step law for all three
   guests, so the group never rubber-bands. The old law moved each guest
   at exactly Aimmianna's speed toward a target that itself moves at her
   speed, so a guest who fell behind (after a turn, or on a slow frame)
   could never close the gap — it trailed until the distance passed 3 and
   then SNAPPED beside her: the every-few-steps glitch. The new law moves
   at her speed times 1.15 at minimum, and proportionally faster the
   further behind the guest is (gap x 3 per second), so the gap always
   closes smoothly; only a true teleport (gap > 8) still snaps. Pure
   numbers, no renderer — the harness unit-tests it directly.
   Returns { x, z, moving, snapped }. */
export function followStep(px, pz, tx, tz, dt, baseSpeed) {
  const dx = tx - px, dz = tz - pz;
  const d = Math.hypot(dx, dz);
  if (d > 8) return { x: tx, z: tz, moving: false, snapped: true };
  if (d <= 0.03) return { x: px, z: pz, moving: false, snapped: false };
  const step = Math.min(d, Math.max(baseSpeed * 1.15, d * 3) * dt);
  const k = step / d;
  return { x: px + dx * k, z: pz + dz * k, moving: true, snapped: false };
}


/* ------------------------------------------------------------------ layout */
export const ROOMS = {
  bedroom:  { id: "bedroom",  label: "Bedroom",     x0: -14, x1: -6 },
  living:   { id: "living",   label: "Living Room", x0: -6,  x1: 4 },
  kitchen:  { id: "kitchen",  label: "Kitchen",     x0: 4,   x1: 10 },
  bathroom: { id: "bathroom", label: "Bathroom",    x0: 10,  x1: 15 },
  ritual:   { id: "ritual",   label: "Ritual Room", x0: 15,  x1: 20.5 },
  yard:     { id: "yard",     label: "Yard",        x0: 1.6, x1: 12.4 }, // 2.4.89: side terraces widen the yard
  // Skate park (2.4.20): a real outdoor place south of the yard, past the
  // yard fence — concrete, half pipe, bowl, rails, ramps. Same 3D style
  // as the apartment, part of her world, not a side game.
  park:     { id: "park",     label: "Skate Park",  x0: 3,   x1: 11 },
  // Builder World (2.4.22): the open field south of the park — build
  // anything from shapes, then walk around in it.
  builder:  { id: "builder",  label: "Builder World", x0: 2, x1: 12 },
  // Beach & Pool (2.4.79): south of the Builder World, through the gate
  // in its south fence — sand, a pool, the ocean and waves to surf.
  beach:    { id: "beach",    label: "Beach & Pool", x0: 2, x1: 12 },
  // Her nail & hair salon (2.4.79): a real room east of the ritual
  // room — chair, mirror, nail table, shelves of stock and supplies.
  salon:    { id: "salon",    label: "Her Salon",   x0: 20.5, x1: 26 },
  // Her little garden (2.4.80): east of the beach — mushroom beds and
  // 420 rows she tends as part of her life, decorated her way.
  garden:   { id: "garden",   label: "Her Garden",  x0: 12.5, x1: 19.5 },
  // Upstairs (2.4.89): a whole second floor over the west half of
  // the house — a big open lounge (the bigger living room), her
  // wardrobe studio, a reading nook with a daybed, and a framed
  // future-addition room left clear for whatever comes next.
  wardrobe_studio: { id: "wardrobe_studio", label: "Wardrobe Studio", x0: -14, x1: -6, y: 3.4, floor: 2 },
  upstairs_lounge: { id: "upstairs_lounge", label: "Upstairs Lounge", x0: -6, x1: 4, y: 3.4, floor: 2 },
  upstairs_nook:   { id: "upstairs_nook",   label: "Upstairs Nook",   x0: 4, x1: 10, y: 3.4, floor: 2 },
  future_room:     { id: "future_room",     label: "Future Addition", x0: 10, x1: 15, y: 3.4, floor: 2 }
};
const FLOOR2_Y = 3.4;
const UPSTAIRS_ORDER = ["wardrobe_studio", "upstairs_lounge", "upstairs_nook", "future_room"];
export function spotFloorY(s) { return (s && ROOMS[s.room] && ROOMS[s.room].y) || 0; }
const ROOM_ORDER = ["bedroom", "living", "kitchen", "bathroom", "ritual", "salon"]; // 2.4.79: + her salon
const Z_BACK = -4, Z_FRONT = 3.4, WALL_H = 3.4, HALL_Z = 1.9;

export const SPOTS = {
  // 2.4.92: every seated/lying spot re-measured against her real GLB
  // (butt underside 0.7414 above her feet, sit drop 0.42 — see
  // SEAT_MATH below). y = seatTop - 0.3214 (minus a hair of cushion
  // give on soft seats), so her body rests ON the furniture. Lie
  // spots carry their recline; y puts her back on the surface.
  bed:            { room: "bedroom",  x: -12.35, z: -2.2, pose: "lie", y: 0.57, recline: 0.12 },
  bedside:        { room: "bedroom",  x: -9.7,  z: -1.3 },
  nightstand:     { room: "bedroom",  x: -9.9,  z: -2.55 },
  vanity:         { room: "bedroom",  x: -7.4,  z: -2.55, pose: "art" },
  bedroom_center: { room: "bedroom",  x: -10.2, z: 0.7 },
  couch:          { room: "living",   x: -3.44, z: 0.27, pose: "sit", y: 0.14, heading: 2.96 },
  tv:             { room: "living",   x: -4.6,  z: -2.5 },
  stereo:         { room: "living",   x: -4.9,  z: -2.1, pose: "dance" },
  rug:            { room: "living",   x: -1.2,  z: -1.0, pose: "dance" },
  pc:             { room: "living",   x: 2.0,   z: -2.62, pose: "type", y: 0.16, heading: Math.PI },
  living_center:  { room: "living",   x: -0.6,  z: 0.9 },
  coffee:         { room: "kitchen",  x: 7.5,   z: -2.55 },
  fridge:         { room: "kitchen",  x: 9.0,   z: -2.5 },
  counter:        { room: "kitchen",  x: 5.6,   z: -2.55 },
  kitchen_table:  { room: "kitchen",  x: 6.05,  z: 0.2, pose: "coffee", y: 0.26, heading: Math.PI / 2 },
  tub:            { room: "bathroom", x: 11.3,  z: -3.25, pose: "bath", y: 0.21, heading: Math.PI / 2 },
  sink:           { room: "bathroom", x: 14.1,  z: -2.65 },
  bath_center:    { room: "bathroom", x: 12.5,  z: 0.7 },
  yard_center:    { room: "yard",     x: 6.65,  z: 5.35 },
  pond:           { room: "yard",     x: 8.1,   z: 4.5, pose: "pond" },
  flowers:        { room: "yard",     x: 5.3,   z: 5.6, pose: "water" },
  window:         { room: "bedroom",  x: -12.6, z: 0.9, pose: "window" },
  gate:           { room: "kitchen",  x: 6.65,  z: 2.6 },
  bench:          { room: "yard",     x: 5.0,   z: 7.15, pose: "sit", y: 0.17, heading: Math.PI },
  sakura:         { room: "yard",     x: 7.0,   z: 6.4, pose: "crossleg", y: -0.21, heading: 0 },
  hammock:        { room: "yard",     x: 7.8,   z: 6.85, pose: "lie", y: 0.33, heading: Math.PI / 2, recline: 0.14 },
  bamboo:         { room: "yard",     x: 9.6,   z: 4.4, pose: "pond" },
  ritual_center:  { room: "ritual",   x: 17.75, z: 0.7 },
  altar:          { room: "ritual",   x: 17.75, z: -2.3, pose: "art" },
  ritual_rug:     { room: "ritual",   x: 17.75, z: -0.4, pose: "crossleg", y: -0.21, heading: 0 },
  ritual_mirror:  { room: "ritual",   x: 19.4,  z: -2.6 },
  staff:          { room: "ritual",   x: 15.7,  z: -3.2, pose: "art" },
  // Skate park spots (2.4.20) — the park floor is z 8.2..17, x 3..11.
  park_center:    { room: "park",     x: 7.0,   z: 12.6 },
  halfpipe:       { room: "park",     x: 4.6,   z: 15.2 },
  rail:           { room: "park",     x: 6.0,   z: 13.2 },
  bowl:           { room: "park",     x: 9.3,   z: 15.0 },
  ramp:           { room: "park",     x: 9.0,   z: 10.6 },
  builder_center: { room: "builder",  x: 7.0,   z: 22.0 },
  // Beach & Pool spots (2.4.79) — sand z 26.5..32.6, ocean z 32.6..36.
  beach_center:   { room: "beach",    x: 7.0,   z: 29.6 },
  towel:          { room: "beach",    x: 5.7,   z: 30.7, pose: "lie", y: -0.03, recline: 0.05 },
  shore:          { room: "beach",    x: 8.4,   z: 32.1 },
  surf:           { room: "beach",    x: 7.6,   z: 34.1 },
  pool:           { room: "beach",    x: 3.9,   z: 29.9, pose: "swim", y: -0.05 },
  pool_deck:      { room: "beach",    x: 3.9,   z: 28.1 },
  pool_edge:      { room: "beach",    x: 3.9,   z: 28.32, pose: "sit", y: -0.14, heading: 0 },
  // Beach chill spots (2.4.80): barista bar, 420 smoking section,
  // stargazing towels — east side of her beach.
  barista_bar:    { room: "beach",    x: 9.9,   z: 29.05, pose: "coffee", y: 0.33, heading: Math.PI },
  smoke_lounge:   { room: "beach",    x: 10.2,  z: 30.88, pose: "sit", y: 0.12, heading: 0 },
  stargaze:       { room: "beach",    x: 9.6,   z: 31.9, pose: "lie", y: -0.03, recline: 0.05 },
  // Salon spots (2.4.79).
  salon_chair:    { room: "salon",    x: 23.2,  z: -2.61, pose: "sit", y: 0.36, heading: 0 },
  salon_nails:    { room: "salon",    x: 21.7,  z: -2.92, pose: "sit", y: 0.21, heading: Math.PI },
  salon_center:   { room: "salon",    x: 23.2,  z: 0.7 },
  // Garden spots (2.4.80) — beds z 28..32, path down the middle.
  garden_center:  { room: "garden",   x: 16.0,  z: 30.0 },
  garden_path:    { room: "garden",   x: 16.0,  z: 28.2 },
  mushroom_beds:  { room: "garden",   x: 14.6,  z: 30.2, pose: "water" },
  herb_rows:      { room: "garden",   x: 17.4,  z: 30.2, pose: "water" },
  garden_bench:   { room: "garden",   x: 16.0,  z: 32.27, pose: "sit", y: 0.18, heading: Math.PI },
  // Upstairs spots (2.4.89) — y in a spot is the pose height above
  // its floor; spotFloorY adds the floor itself.
  stairs_bottom:  { room: "living",   x: 3.6,   z: 1.9 },
  stairs_top:     { room: "upstairs_lounge", x: -1.0, z: 1.9 },
  lounge_center:  { room: "upstairs_lounge", x: -1.0, z: 0.9 },
  lounge_couch:   { room: "upstairs_lounge", x: -3.44, z: -0.75, pose: "sit", y: 0.16, heading: 0 },
  lounge_rug:     { room: "upstairs_lounge", x: 0.8,  z: -1.2, pose: "dance" },
  lounge_window:  { room: "upstairs_lounge", x: 2.6,  z: 2.4, pose: "window" },
  studio_center:  { room: "wardrobe_studio", x: -10.2, z: 0.7 },
  wardrobe_rack:  { room: "wardrobe_studio", x: -12.4, z: -2.3, pose: "art" },
  studio_vanity:  { room: "wardrobe_studio", x: -7.6,  z: -2.5, pose: "art" },
  dress_form:     { room: "wardrobe_studio", x: -9.8,  z: -1.4, pose: "art" },
  nook_center:    { room: "upstairs_nook", x: 7.0,  z: 0.7 },
  reading_chair:  { room: "upstairs_nook", x: 8.7,  z: -2.62, pose: "read", y: 0.17, heading: 0 },
  daybed:         { room: "upstairs_nook", x: 6.12,  z: -3.05, pose: "lie", y: 0.43, heading: Math.PI / 2, recline: 0.12 },
  future_center:  { room: "future_room", x: 12.5, z: 0.7 },
  // Bigger yard (2.4.89): west + east terraces.
  west_terrace:   { room: "yard",     x: 2.8,   z: 5.8 },
  east_terrace:   { room: "yard",     x: 11.1,  z: 5.8 },
  terrace_bench:  { room: "yard",     x: 11.1,  z: 7.15, pose: "sit", y: 0.20, heading: Math.PI }
};
export const ROOM_SPOTS = {
  bedroom: ["bedside", "vanity", "nightstand", "bedroom_center", "bed", "window"],
  living: ["couch", "pc", "stereo", "rug", "living_center", "tv"],
  kitchen: ["coffee", "fridge", "counter", "kitchen_table", "gate"],
  bathroom: ["sink", "bath_center", "tub"],
  yard: ["yard_center", "pond", "flowers", "bench", "sakura", "hammock", "bamboo", "west_terrace", "east_terrace", "terrace_bench"],
  ritual: ["ritual_center", "altar", "ritual_rug", "ritual_mirror", "staff"],
  park: ["park_center", "halfpipe", "rail", "bowl", "ramp"],
  builder: ["builder_center"],
  beach: ["beach_center", "towel", "shore", "surf", "pool", "pool_deck", "pool_edge", "barista_bar", "smoke_lounge", "stargaze"],
  salon: ["salon_chair", "salon_nails", "salon_center"],
  garden: ["garden_center", "garden_path", "mushroom_beds", "herb_rows", "garden_bench"],
  wardrobe_studio: ["studio_center", "wardrobe_rack", "studio_vanity", "dress_form"],
  upstairs_lounge: ["lounge_center", "lounge_couch", "lounge_rug", "lounge_window", "stairs_top"],
  upstairs_nook: ["nook_center", "reading_chair", "daybed"],
  future_room: ["future_center"]
};
export function roomAt(x, z, y) {
  // 2.4.89: upstairs shares downstairs x/z — the floor height
  // decides. Anything at second-floor height inside the upstairs
  // footprint is an upstairs room.
  if (y != null && y >= FLOOR2_Y - 1.2 && x >= -14 && x < 15 && z != null && z <= Z_FRONT) {
    for (const id of UPSTAIRS_ORDER) { const r = ROOMS[id]; if (x >= r.x0 && x < r.x1) return id; }
    return "upstairs_lounge";
  }
  // Builder World (2.4.22) sits south of the park (z > 17.5, x 2..12) —
  // check it before the park, which shares the same x range further north.
  // The beach (2.4.79) sits south of the Builder World (z > 26.5).
  if (z != null && z > 26.5 && x >= 12.5 && x <= 19.5) return "garden"; // 2.4.80: east of the beach
  if (z != null && z > 26.5 && x >= 2 && x <= 12) return "beach";
  if (z != null && z > 17.5 && x >= 2 && x <= 12) return "builder";
  // The park sits south of the yard fence (z > 8.2, x 3..11) — check it
  // before the yard, which shares the same x range closer to the house.
  if (z != null && z > 8.2 && x >= 3 && x < 11) return "park";
  // The yard shares the kitchen's x range but sits outside the front (z > 3.4).
  if (z != null && z > Z_FRONT && z <= 8.2 && x >= 1.6 && x < 12.4) return "yard"; // 2.4.89: terraces included
  for (const id of ROOM_ORDER) { const r = ROOMS[id]; if (x >= r.x0 && x < r.x1) return id; }
  return x < 0 ? "bedroom" : "bathroom";
}

/* ------------ two-floor camera math (2.4.90) --------------------
   Tony: "The second floor is interfering the camera angle." The
   2.4.89 upstairs slab sits at y 3.4 across the whole house, and
   the old camera rode at y ~3.8 downstairs looking down through
   it — the slab filled the screen (Living Room) or split the
   frame (Upstairs Lounge). The fix is a dollhouse cutaway: the
   camera math decides which floor is being viewed, the upstairs
   slab/furniture fade out while a downstairs room is viewed,
   and the camera is clamped out of the slab band and off the
   ground. These helpers are pure (no THREE) so the harness can
   prove every room's sightline clears the slab. */
export function clampCamY(y, x, z, upVisible, floor2) {
  const minY = (floor2 ? FLOOR2_Y : 0) + 0.35; // never under her floor
  if (y < minY) y = minY;
  // never inside the slab band while the slab is on screen
  if (upVisible && x >= -14 && x < 15 && z >= Z_BACK && z <= Z_FRONT && y > FLOOR2_Y - 0.35 && y < FLOOR2_Y + 0.35) y = FLOOR2_Y + 0.35;
  return y;
}
export function camWantMath(o) {
  const portrait = o.aspect < 0.9;
  const outdoorRoom = o.room === "yard" || o.room === "park" || o.room === "beach" || o.room === "garden" || o.room === "builder";
  let pos, look, floor2, upVisible;
  if (o.mode === "follow") {
    floor2 = (o.head.y || 0) >= FLOOR2_Y - 1.2;
    // Outdoors the slab is behind the sightline, never across it —
    // keep the upstairs standing as the house backdrop.
    upVisible = floor2 || o.head.z > Z_FRONT;
    look = { x: o.head.x, y: o.lift, z: o.head.z - 0.4 };
    // Upstairs she is framed closer and lower than the old steep
    // downstairs angle, so the lounge couch reads from the front
    // instead of over the slab edge.
    let dist = (o.viewerOn ? (portrait ? 3.4 : 4.0) : o.life ? (portrait ? 4.4 : 5.0) : floor2 ? (portrait ? 4.3 : 4.8) : (portrait ? 5.0 : 5.8)) * o.zoom;
    let el = (o.viewerOn ? 0.18 : floor2 ? (portrait ? 0.34 : 0.26) : (portrait ? 0.5 : 0.34)) + o.pitch;
    // Stair transit: mid-climb her feet sit in the stairwell slot
    // behind the slab's front strip. Low on the stairs the camera
    // ducks level so the sightline passes under the strip; near
    // the top it rises so the sightline clears over it into the
    // slot. Either way her head and feet stay in view and the
    // slab never fills the frame.
    if (!o.viewerOn && !o.life && o.head.z <= Z_FRONT && (o.head.y || 0) > 0.25 && (o.head.y || 0) < FLOOR2_Y - 0.25) {
      const nearTop = (o.head.y || 0) >= 2.82;
      dist = (nearTop ? (portrait ? 4.3 : 4.8) : (portrait ? 5.6 : 6.2)) * o.zoom;
      el = (nearTop ? 0.52 : 0.06) + o.pitch;
    }
    const yaw = o.yaw + (o.page - 0.5) * 0.6; // live wallpaper: home-screen pages pan the view
    pos = { x: o.head.x + Math.sin(yaw) * dist * Math.cos(el), y: o.lift + Math.sin(el) * dist + 0.4, z: o.head.z + Math.cos(yaw) * dist * Math.cos(el) };
  } else {
    const r = ROOMS[o.room]; const cx = (r.x0 + r.x1) / 2; const W = r.x1 - r.x0;
    floor2 = !!r.floor;
    upVisible = floor2 || outdoorRoom;
    // Outdoor rooms sit outside the front wall — look at their middle.
    const lookZ = o.room === "yard" ? 5.8 : o.room === "park" ? 12.6 : o.room === "beach" ? 30.0 : o.room === "garden" ? 30.0 : o.room === "builder" ? 22.0 : -1.6; // 2.4.80: outdoor room views
    const vfov = o.fov * Math.PI / 180;
    const hfovHalf = Math.atan(Math.tan(vfov / 2) * o.aspect);
    const fitW = W * (portrait ? 0.7 : 0.98);
    let dist = Math.max((fitW / 2) / Math.tan(hfovHalf), 2.4 / Math.tan(vfov / 2));
    dist = Math.min(dist, floor2 ? (portrait ? 11 : 10) : (portrait ? 15 : 13)) * o.zoom;
    const lookY = (r.y || 0) + 1.05; // upstairs rooms view at their floor height
    look = { x: cx, y: lookY, z: lookZ };
    const el = (floor2 ? (portrait ? 0.36 : 0.24) : (portrait ? 0.48 : 0.3)) + o.pitch;
    pos = { x: cx + Math.sin(o.yaw) * dist * Math.cos(el), y: lookY + Math.sin(el) * dist, z: lookZ + Math.cos(o.yaw) * dist * Math.cos(el) };
  }
  pos.y = clampCamY(pos.y, pos.x, pos.z, upVisible, floor2);
  return { pos, look, floor2, upVisible };
}

/* ---------------------------------------------------------- tiny textures */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 4;
  return t;
}
function glowTexture() {
  return canvasTex(128, 128, (g, w) => {
    const grd = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.25, "rgba(255,255,255,0.55)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, w, w);
  });
}
function shadowTexture() {
  return canvasTex(128, 128, (g, w) => {
    const grd = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    grd.addColorStop(0, "rgba(0,0,0,0.75)");
    grd.addColorStop(0.6, "rgba(0,0,0,0.3)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd; g.fillRect(0, 0, w, w);
  });
}
function damask(base, ink) {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 3;
    const motif = (cx, cy, s) => {
      g.beginPath();
      g.moveTo(cx, cy - 40 * s);
      g.bezierCurveTo(cx + 34 * s, cy - 20 * s, cx + 26 * s, cy + 22 * s, cx, cy + 40 * s);
      g.bezierCurveTo(cx - 26 * s, cy + 22 * s, cx - 34 * s, cy - 20 * s, cx, cy - 40 * s);
      g.stroke();
      g.beginPath(); g.arc(cx, cy, 7 * s, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(cx - 18 * s, cy); g.lineTo(cx + 18 * s, cy); g.stroke();
    };
    motif(64, 64, 1); motif(192, 192, 1); motif(192, 64, 0.55); motif(64, 192, 0.55);
  }, [3, 1.4]);
}
function planks(a, b) {
  return canvasTex(256, 256, (g, w) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * 32, w, 32);
      g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, i * 32, w, 2);
      g.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32);
    }
  }, [4, 4]);
}
function checker(a, b, n) {
  return canvasTex(256, 256, (g, w) => {
    const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s);
    }
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, [3, 3]);
}
function carpet() {
  return canvasTex(128, 128, (g, w) => {
    g.fillStyle = "#2a1533"; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = Math.random() < 0.5 ? "rgba(70,30,90,0.35)" : "rgba(10,5,15,0.35)";
      g.fillRect(Math.random() * w, Math.random() * w, 2, 2);
    }
  }, [4, 4]);
}
function posterTex(kind) {
  return canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = kind === "peep" ? "#120a14" : "#1a0d12"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.3)"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.textAlign = "center"; g.fillStyle = "#f5d7e8";
    if (kind === "peep") {
      const grd = g.createRadialGradient(110, 110, 10, 128, 128, 70);
      grd.addColorStop(0, "#fdf6d8"); grd.addColorStop(0.6, "#e8c96a"); grd.addColorStop(1, "#8a6d1f");
      g.fillStyle = grd; g.beginPath(); g.arc(128, 130, 64, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#120a14"; g.beginPath(); g.arc(156, 112, 54, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f5d7e8"; g.font = "800 38px sans-serif"; g.fillText("LIL PEEP", 128, 262);
    } else if (kind === "sober") {
      g.font = "800 34px sans-serif";
      ["COME OVER", "WHEN YOU'RE", "SOBER"].forEach((l, i) => g.fillText(l, 128, 120 + i * 48));
      g.fillStyle = "#e74c3c"; g.beginPath(); g.arc(128, 270, 10, 0, Math.PI * 2); g.fill();
    } else if (kind === "leaf420") {
      // 2.4.79: her 420 leaf poster — a green leaf fan on black.
      g.fillStyle = "#0a120a"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(120,255,150,0.4)"; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = "#3fae4a";
      for (let i = -3; i <= 3; i++) {
        g.save(); g.translate(128, 190); g.rotate(i * 0.34);
        g.beginPath(); g.ellipse(0, -62, 13, 62 - Math.abs(i) * 9, 0, 0, Math.PI * 2); g.fill(); g.restore();
      }
      g.fillStyle = "#b8ffc4"; g.font = "800 44px sans-serif"; g.fillText("420", 128, 282);
    } else if (kind === "southpark") {
      // 2.4.79: snowy cartoon bus-stop poster, original art in the
      // flat cut-paper style she likes — no copied characters.
      g.fillStyle = "#7ec8e8"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffffff";
      g.beginPath(); g.moveTo(0, 150); g.lineTo(70, 60); g.lineTo(140, 150); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(110, 150); g.lineTo(190, 45); g.lineTo(256, 150); g.closePath(); g.fill();
      g.fillRect(0, 150, w, h - 150);
      const kids = [["#e23b3b", 52], ["#3b6fe2", 108], ["#f2c14e", 164], ["#3fae4a", 216]];
      for (const [col, x] of kids) {
        g.fillStyle = col; g.beginPath(); g.arc(x, 205, 24, 0, Math.PI * 2); g.fill();
        g.fillRect(x - 18, 224, 36, 34);
        g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 8, 200, 7, 0, Math.PI * 2); g.arc(x + 8, 200, 7, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#111"; g.beginPath(); g.arc(x - 8, 201, 3, 0, Math.PI * 2); g.arc(x + 8, 201, 3, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = "#123"; g.font = "800 30px sans-serif"; g.fillText("SOUTH PARK", 128, 302);
    } else if (kind === "peep2") {
      // 2.4.79: another Peep poster — pink heart + stars.
      g.fillStyle = "#160a14"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,120,190,0.45)"; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = "#ff4fa8";
      g.beginPath(); g.moveTo(128, 210);
      g.bezierCurveTo(40, 140, 62, 62, 128, 108); g.bezierCurveTo(194, 62, 216, 140, 128, 210); g.fill();
      g.fillStyle = "#ffd7ec"; g.font = "800 30px sans-serif";
      g.fillText("STAR", 128, 252); g.fillText("SHOPPING", 128, 288);
    } else if (kind === "skate") {
      // 2.4.79: skateboard poster — board + skull.
      g.fillStyle = "#101018"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,0.3)"; g.strokeRect(6, 6, w - 12, h - 12);
      g.save(); g.translate(128, 150); g.rotate(-0.5);
      g.fillStyle = "#c01535"; g.beginPath(); g.ellipse(0, 0, 105, 26, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f5d7e8"; g.beginPath(); g.arc(0, 0, 17, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#101018"; g.beginPath(); g.arc(-6, -3, 4, 0, Math.PI * 2); g.arc(6, -3, 4, 0, Math.PI * 2); g.fill();
      g.restore();
      g.fillStyle = "#f5d7e8"; g.font = "800 32px sans-serif"; g.fillText("SKATE OR DIE", 128, 272);
    } else if (kind === "mushroom") {
      // 2.4.79: goth mushroom art — red caps, moon, sparkles.
      g.fillStyle = "#0e0a16"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(200,160,255,0.4)"; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = "#fdf6d8"; g.beginPath(); g.arc(205, 55, 24, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#0e0a16"; g.beginPath(); g.arc(218, 46, 20, 0, Math.PI * 2); g.fill();
      const shroom = (x, y, sc, col) => {
        g.fillStyle = "#e8dcc8"; g.fillRect(x - 7 * sc, y, 14 * sc, 34 * sc);
        g.fillStyle = col; g.beginPath(); g.arc(x, y, 30 * sc, Math.PI, 0); g.closePath(); g.fill();
        g.fillStyle = "#fff";
        [[-14, -12], [8, -20], [16, -6]].forEach(([dx, dy]) => { g.beginPath(); g.arc(x + dx * sc, y + dy * sc, 4.5 * sc, 0, Math.PI * 2); g.fill(); });
      };
      shroom(128, 185, 1.5, "#c01535"); shroom(58, 225, 0.9, "#7a3fb4"); shroom(198, 232, 0.8, "#ff4fa8");
      g.fillStyle = "#e8d7ff"; g.font = "800 28px sans-serif"; g.fillText("MAGIC HOURS", 128, 298);
    } else if (kind === "alien") {
      // 2.4.79: trippy alien poster — green head, swirl sky.
      const grd = g.createRadialGradient(128, 140, 10, 128, 160, 190);
      grd.addColorStop(0, "#2a1052"); grd.addColorStop(0.6, "#120a2e"); grd.addColorStop(1, "#05030f");
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(120,255,170,0.5)"; g.strokeRect(6, 6, w - 12, h - 12);
      g.strokeStyle = "rgba(255,79,168,0.55)"; g.lineWidth = 5;
      g.beginPath(); g.arc(128, 140, 92, 0.4, 4.6); g.stroke();
      g.strokeStyle = "rgba(63,216,200,0.55)";
      g.beginPath(); g.arc(128, 140, 74, 2.4, 6.4); g.stroke();
      g.fillStyle = "#57e389";
      g.beginPath(); g.ellipse(128, 145, 52, 66, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#0a2012";
      g.save(); g.translate(104, 138); g.rotate(0.5); g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); g.fill(); g.restore();
      g.save(); g.translate(152, 138); g.rotate(-0.5); g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); g.fill(); g.restore();
      g.strokeStyle = "#0a2012"; g.lineWidth = 4;
      g.beginPath(); g.arc(128, 178, 12, 0.3, Math.PI - 0.3); g.stroke();
      g.fillStyle = "#b8ffc4"; g.font = "800 30px sans-serif"; g.fillText("TAKE ME HOME", 128, 292);
    } else if (kind === "girly") {
      // 2.4.79: girly goth — bows, hearts, crosses on pink-black.
      g.fillStyle = "#1a0d16"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,120,190,0.5)"; g.strokeRect(6, 6, w - 12, h - 12);
      const bow = (x, y, sc) => {
        g.fillStyle = "#ff4fa8";
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - 34 * sc, y - 18 * sc); g.lineTo(x - 34 * sc, y + 18 * sc); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34 * sc, y - 18 * sc); g.lineTo(x + 34 * sc, y + 18 * sc); g.closePath(); g.fill();
        g.fillStyle = "#ffd7ec"; g.beginPath(); g.arc(x, y, 8 * sc, 0, Math.PI * 2); g.fill();
      };
      bow(128, 105, 1.4); bow(62, 195, 0.9); bow(194, 195, 0.9);
      g.fillStyle = "#f5d7e8"; g.font = "800 30px sans-serif"; g.fillText("GOTH PRINCESS", 128, 282);
    } else {
      // grunge: ripped stripes + guitar pick heart.
      g.fillStyle = "#141210"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? "#3a3430" : "#241f1c"; g.fillRect(0, i * 46, w, 23); }
      g.strokeStyle = "rgba(255,255,255,0.25)"; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = "#c01535";
      g.beginPath(); g.moveTo(128, 215); g.bezierCurveTo(52, 150, 72, 78, 128, 118); g.bezierCurveTo(184, 78, 204, 150, 128, 215); g.fill();
      g.fillStyle = "#e8e0d0"; g.font = "800 30px sans-serif"; g.fillText("GRUNGE HEART", 128, 278);
    }
  });
}

/* ------------------------------------------------------ billboard avatar */
class BillboardAvatar {
  constructor(shadowTex) {
    this.object3d = new THREE.Group();
    this.height = 1.81; // 2.4.17: balance — Aimmianna 5'6" (1.81 units). Was 1.78; see the height table at the guest avatars below.
    this.width = this.height * (768 / 1190);
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.translate(0, 0.5, 0);
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.06, side: THREE.DoubleSide, depthWrite: true, color: 0xffffff });
    this.body = new THREE.Mesh(geo, this.mat);
    this.body.scale.set(this.width, this.height, 1);
    this.pivot = new THREE.Group();       // faces the camera (yaw only)
    this.pivot.add(this.body);
    this.object3d.add(this.pivot);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.012; sh.scale.set(1.15, 0.6, 1);
    sh.renderOrder = 1;
    this.shadow = sh;
    this.object3d.add(sh);
    this.pickMesh = this.body;
    this.headHeight = this.height * 0.9;
    this.yaw = 0;
    this.lean = 0;
    this.tex = null;
  }
  setLook(canvas) {
    if (!this.tex || this.tex.image !== canvas) {
      if (this.tex) this.tex.dispose();
      this.tex = new THREE.CanvasTexture(canvas);
      this.tex.colorSpace = THREE.SRGBColorSpace;
      this.tex.anisotropy = 4;
      this.mat.map = this.tex; this.mat.needsUpdate = true;
    } else this.tex.needsUpdate = true;
    if (canvas.width && canvas.height) this.width = this.height * (canvas.width / canvas.height);
  }
  /* pose: {mode (bone pose), bodyMode (stand|sit|lie|bath|crossleg|swim),
     recline, moveDir, brightness, heading} — 2.4.92: the spot's body
     owns the transform; the bone pose only flavours the sway. */
  // 2.4.92: anchor her halo to her real head top, in world space.
  // Centre = head top + head-axis × (clearance + bob); the ring
  // plane stays perpendicular to the head axis with the style's
  // tilt, so it floats clear of her hair in every pose — lying,
  // the axis points past her head toward the pillow end and the
  // ring stands around it, never across her face.
  anchorHalo(t) {
    const halo = this._haloGroup;
    if (!halo) return;
    halo.visible = true;
    const V = THREE.Vector3;
    const headTop = new V(), axis = new V(), headPos = new V();
    if (this.rigged && this._haloHead) {
      const head = this._haloHead;
      head.updateWorldMatrix(true, false);
      headPos.setFromMatrixPosition(head.matrixWorld);
      headTop.set(HALO_HEAD_TOP_LOCAL[0], HALO_HEAD_TOP_LOCAL[1], HALO_HEAD_TOP_LOCAL[2]);
      head.localToWorld(headTop);
      axis.subVectors(headTop, headPos);
    } else {
      // Stiff stand-in (no rig): her head top is the model origin
      // plus her height along the model's up axis.
      this.model.updateWorldMatrix(true, false);
      headTop.set(0, this.height, 0.02);
      this.model.localToWorld(headTop);
      const e = this.model.matrixWorld.elements;
      axis.set(e[1], e[5], e[9]);
    }
    if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0); else axis.normalize();
    const bobAmp = halo.userData.bob ? 0.012 : 0.005;
    // Lying, the ring stands around her crown — push it further
    // past her head so its low edge clears the pillow instead of
    // dipping into it.
    const clearance = HALO_CLEARANCE + 0.14 * (1 - Math.abs(axis.y)) + Math.sin(t * 1.9) * bobAmp;
    const pos = headTop.addScaledVector(axis, clearance);
    const qAlign = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), axis);
    const tilt = halo.userData.tilt || 0.15;
    const qTilt = new THREE.Quaternion().setFromAxisAngle(new V(1, 0, 0), tilt)
      .multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), tilt * 0.35));
    const qSway = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), Math.sin(t * 0.7) * 0.12);
    const qWorld = qAlign.multiply(qSway).multiply(qTilt);
    // The halo's parent is her root (translation only in practice);
    // convert properly so any root transform stays correct.
    this.object3d.updateWorldMatrix(true, false);
    halo.position.copy(this.object3d.worldToLocal(pos.clone()));
    const parentQ = new THREE.Quaternion();
    this.object3d.getWorldQuaternion(parentQ);
    halo.quaternion.copy(parentQ.invert().multiply(qWorld));
  }

  update(dt, t, camera, pose) {
    const o = this.object3d, b = this.body, p = this.pivot;
    const body = pose.bodyMode || bodyModeOf(pose.mode);
    // yaw toward the camera, smoothly (cylindrical billboard — stays upright)
    const dx = camera.position.x - o.position.x, dz = camera.position.z - o.position.z;
    let want = Math.atan2(dx, dz);
    // 2.4.85: seated/bathing she faces the furniture's way, not the
    // camera — billboarding while seated twisted her against the seat.
    // 2.4.92: every seated body faces its heading (read/coffee/type/
    // cuddleSit included — they used to billboard against the chair).
    if ((body === "sit" || body === "bath" || body === "crossleg") && Number.isFinite(pose.heading)) want = pose.heading;
    let d = want - this.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    this.yaw += d * Math.min(1, dt * 6);
    let sx = 1, sy = 1, y = 0, rz = 0, rx = 0, shadowA = 1, yawLock = false;
    // 2.4.92: the transform row follows the BODY; standing, the bone
    // pose flavours it (dance sway, art lean...). Seated, the row is
    // the seated variant of the bone pose when there is one.
    const m = body === "lie" ? "lie"
      : body === "bath" ? "bath"
      : body === "crossleg" ? "crossleg"
      : body === "swim" ? "swim"
      : body === "sit" ? (["read", "coffee", "type"].includes(pose.mode) ? pose.mode : "sit")
      : pose.mode;
    if (m === "walk") {
      y = Math.abs(Math.sin(t * 9)) * 0.06;
      rz = Math.sin(t * 9) * 0.035;
      this.lean += ((pose.moveDir || 0) * -0.07 - this.lean) * Math.min(1, dt * 5);
    } else {
      this.lean += (0 - this.lean) * Math.min(1, dt * 4);
      if (m === "dance") { y = Math.abs(Math.sin(t * 5.2)) * 0.12; rz = Math.sin(t * 2.6) * 0.09; sx = 1 + Math.sin(t * 5.2) * 0.015; }
      else if (m === "sit") { y = -0.42; sy = 0.97 + Math.sin(t * 1.6) * 0.006; }
      else if (m === "swim") { y = -0.5 + Math.sin(t * 1.7) * 0.02; shadowA = 0; }
      else if (m === "bath") { y = -0.62; sy = 1 + Math.sin(t * 1.4) * 0.006; shadowA = 0; }
      else if (m === "lie") { yawLock = true; shadowA = 0; }
      else if (m === "talk") { sy = 1 + Math.abs(Math.sin(t * 14)) * 0.012; y = Math.abs(Math.sin(t * 7)) * 0.01; }
      else if (m === "clean") { rz = Math.sin(t * 4.5) * 0.05; y = Math.abs(Math.sin(t * 4.5)) * 0.03; }
      else if (m === "stretch") { sy = 1 + (Math.sin(t * 1.3) * 0.5 + 0.5) * 0.04; rz = Math.sin(t * 0.65) * 0.04; }
      else if (m === "art") { rz = -0.03 + Math.sin(t * 2.2) * 0.012; sy = 1 + Math.sin(t * 1.8) * 0.006; }
      else if (m === "flirt") { rz = Math.sin(t * 3) * 0.05; y = Math.abs(Math.sin(t * 3)) * 0.03; }
      else if (m === "wave") { y = Math.abs(Math.sin(t * 6)) * 0.05; rz = Math.sin(t * 6) * 0.04; sy = 1 + Math.sin(t * 3) * 0.008; }
      else if (m === "kiss") { rx = 0.12; y = Math.abs(Math.sin(t * 2.4)) * 0.025; sy = 1 + Math.sin(t * 2.4) * 0.008; }
      else if (m === "hips") { sx = 1.03; rz = Math.sin(t * 1.4) * 0.02; y = Math.abs(Math.sin(t * 1.4)) * 0.012; }
      else if (m === "bow") { const dip = Math.sin(t * 1.2) * 0.5 + 0.5; rx = 0.1 + dip * 0.3; y = -dip * 0.09; }
      else if (m === "crossleg") { y = -0.5; sy = 0.9 + Math.sin(t * 1.6) * 0.006; }
      else if (m === "read") { y = -0.42; rx = 0.08; sy = 0.97 + Math.sin(t * 1.6) * 0.006; }
      else if (m === "coffee") { y = -0.42; rx = 0.05; sy = 0.97 + Math.abs(Math.sin(t * 1.1)) * 0.008; }
      else if (m === "water") { rx = 0.18; y = -0.06; rz = Math.sin(t * 2.0) * 0.03; }
      else if (m === "window") { rx = -0.08; sy = 1.01 + Math.sin(t * 1.5) * 0.006; rz = Math.sin(t * 0.9) * 0.02; }
      else if (m === "hug") { rx = 0.15; y = Math.abs(Math.sin(t * 2.0)) * 0.02; sy = 1 + Math.sin(t * 2.0) * 0.008; }
      else if (m === "heart") { rx = 0.05; y = Math.abs(Math.sin(t * 2.6)) * 0.03; sx = 1 + Math.sin(t * 2.6) * 0.012; }
      else if (m === "laugh") { rx = -0.22; y = Math.abs(Math.sin(t * 7)) * 0.08; rz = Math.sin(t * 7) * 0.05; }
      else if (m === "defeat") { y = -0.12; sy = 0.93 + Math.sin(t * 0.8) * 0.005; rz = 0.06; }
      else if (m === "cheer") { y = Math.abs(Math.sin(t * 6)) * 0.16; rz = Math.sin(t * 3) * 0.06; sx = 1 + Math.sin(t * 6) * 0.012; }
      else if (m === "smoke") { rz = Math.sin(t * 1.1) * 0.04; sy = 1 + Math.sin(t * 1.1) * 0.01; y = Math.abs(Math.sin(t * 1.1)) * 0.012; }
      else if (m === "pond") { rx = 0.1; y = Math.abs(Math.sin(t * 1.5)) * 0.015; rz = Math.sin(t * 1.5) * 0.02; }
      else if (m === "type") { y = -0.42; rx = 0.06; y += Math.abs(Math.sin(t * 9)) * 0.012; }
      else if (m === "workout") { y = Math.abs(Math.sin(t * 5)) * 0.14; rz = Math.sin(t * 2.5) * 0.07; sx = 1 + Math.sin(t * 5) * 0.015; }
      else { sy = 1 + Math.sin(t * 1.9) * 0.008; } // breathing
    }
    if (yawLock) {
      // lying on her back, head toward the spot's heading end (bed:
      // headboard; hammock: along the ropes). Yaw first, then pitch.
      // 2.4.92: the recline is the spot's (bed/daybed propped on the
      // pillow, towels flat) instead of one fixed tilt everywhere.
      p.rotation.order = "YXZ";
      p.rotation.set(-Math.PI / 2 + (pose.recline != null ? pose.recline : 0.18), pose.heading || 0, 0);
      b.position.set(0, 0, 0);
      b.scale.set(this.width * 0.92, this.height * 0.92 * (1 + Math.sin(t * 1.2) * 0.006), 1);
    } else {
      p.rotation.set(0, this.yaw, 0);
      b.position.set(0, y, 0);
      b.rotation.set(rx, 0, rz + this.lean);
      b.scale.set(this.width * sx, this.height * sy, 1);
    }
    const br = pose.brightness == null ? 1 : pose.brightness;
    this.mat.color.setScalar(br);
    this.shadow.material.opacity = shadowA * 0.9;
    this.shadow.scale.set(1.15 - y * 1.5, 0.6 - y * 0.8, 1);
  }
}

const OUTFIT_MASK = new URL("./assets/models/outfit3d-mask.png", import.meta.url).href;
// 2.4.45: the design overlay for her outfits (geometry-baked region
// map - see outfits3d.js loadOverlay). Guests get theirs through
// repaintGuestFigure; Autumn and Tony have none (no overlay kinds).
const OUTFIT_OVERLAY = new URL("./assets/models/corset-overlay.png", import.meta.url).href;
// 2.4.88: the topshape overlay — per-texel body coords so tops get
// real silhouettes (necklines, sleeves, hems), not one recoloured
// tank top. Her figure only; guests keep their repaint unchanged.
const OUTFIT_SHAPE = new URL("./assets/models/topshape-overlay.png", import.meta.url).href;


/* ---- procedural pose bones (2.4.6) ----
   The rigged GLB only has idle + walk clips, so poses are procedural: the
   billboard body bobs/sways (BillboardAvatar.update) and, for the 3D model,
   selected skeleton bones are rotated on top of the idle clip. Bone axes were
   measured from the GLB bind pose (eyes define forward = +Z, right = -X):
   upper-arm forward swing ~= local -Z, forearm bend ~= local -Z, spine/head
   nod ~= local -Z.
   2.4.49 — the old comment said a sideways raise was local +/-X with
   (R:+X, L:-X). That is BACKWARDS, proven by FK on the real GLB: a
   positive local-X turn swings the upper arm INWARD across the chest
   (R:+X and L:-X both bring the hands toward and past the midline),
   which is why cheer, stretch, happy, excited, workout, skate, hips,
   sad and wave all read as crossed arms. The OUTWARD raise is the
   mirror: R:-X, L:+X. Inward (R:+X, L:-X) is only correct where the
   hands are MEANT to meet — hug and heart — and those keep it.
   Each entry is bone -> [{axis (local unit vector), angle (radians, positive
   moves the limb in the stated direction), osc (optional wave)}]. Applied
   after mixer.update() each frame, so the clip is never fought. */
/* 2.4.85: her leg bends. Her POSE_BONES never had sit/lie/bath entries —
   the body only lowered with straight legs, so she sank into every
   chair, tub, bed, couch and hammock. Same FK-verified axes as Tony's
   rig (same skeleton family): thigh forward = local -Z, calf fold = +Z. */
const HER_LEG_SIT = {
  L_Thigh: [{ axis: [0, 0, -1], angle: 1.42 }], R_Thigh: [{ axis: [0, 0, -1], angle: 1.42 }],
  L_Calf: [{ axis: [0, 0, 1], angle: 1.38 }], R_Calf: [{ axis: [0, 0, 1], angle: 1.38 }]
};
const POSE_BONES = {
  sit: { ...HER_LEG_SIT,
    Spine02: [{ axis: [0, 0, -1], angle: 0.08 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.45 }], L_Upperarm: [{ axis: [0, 0, -1], angle: 0.45 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.25 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.25 }] },
  bath: {
    // 2.4.87: arms rest ON the tub rim — out, slightly forward,
    // elbows soft, wrists draped — not straight sticks at 0.7.
    // 2.4.92: knees-up bath legs (thigh 1.65 / calf fold 2.05) —
    // the old 0.55/0.55 put her feet through the tub floor; now
    // her knees rise out of the water and her feet plant on the
    // tub floor (FK in test-poses-2.4.92.js).
    L_Thigh: [{ axis: [0, 0, -1], angle: 1.65 }], R_Thigh: [{ axis: [0, 0, -1], angle: 1.65 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 2.05 }], R_Calf: [{ axis: [0, 0, 1], angle: 2.05 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.12 }], Head: [{ axis: [-0.5, 0, -0.87], angle: 0.1 }],
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 0.62, osc: { amp: 0.04, speed: 1.3 } }, { axis: [0, 0, -1], angle: 0.22 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.68, osc: { amp: 0.04, speed: 1.1 } }, { axis: [0, 0, -1], angle: 0.18 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.42 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.36 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.26 }] },
  lie: {
    L_Calf: [{ axis: [0, 0, 1], angle: 0.18 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.18 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.15 }], L_Upperarm: [{ axis: [0, 0, -1], angle: 0.15 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.3 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.3 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.1 }] },
  crossleg: {
    L_Thigh: [{ axis: [0, 0, -1], angle: 1.15 }, { axis: [1, 0, 0], angle: 0.55 }],
    R_Thigh: [{ axis: [0, 0, -1], angle: 1.15 }, { axis: [-1, 0, 0], angle: 0.55 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 1.9 }], R_Calf: [{ axis: [0, 0, 1], angle: 1.9 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.1 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.4 }], L_Upperarm: [{ axis: [0, 0, -1], angle: 0.4 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }] },
  wave: {
    // 2.4.87: a real wave — arm up but not locked vertical, elbow
    // bent, the WAVE in the wrist where it belongs.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.72 }, { axis: [0, 0, -1], angle: 0.18 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.55 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.25, osc: { amp: 0.4, speed: 7 } }],
    R_Clavicle: [{ axis: [0, 0, -1], angle: 0.08 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.12 }]
  },
  kiss: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.9 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 1.3 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.25 }]
  },
  hips: {
    // 2.4.87: hands-on-hips with elbows out and soft, wrists
    // settled — 0.9 keeps the hands on the hips (2.4.49).
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 0.55 }, { axis: [0, 0, -1], angle: 0.12 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.5 }, { axis: [0, 0, -1], angle: 0.16 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.9 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.86 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.22 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.2 }]
  },
  bow: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.5 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.25 }]
  },
  read: { ...HER_LEG_SIT,
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.3 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.35 }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.35 }]
  },
  coffee: { ...HER_LEG_SIT,
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.5 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.9 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.15 }]
  },
  water: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.35 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.8 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.3 }]
  },
  window: {
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.3 }],
    Spine02: [{ axis: [0, 0, -1], angle: -0.1 }]
  },
  // 2.4.30: was a near-copy of heart (hands together at the chest) — the
  // narrow 0.3 sideways raise kept the elbows close to the body, and the
  // 0.6 forearm bend drove both hands across the midline into an X.
  // Widening the raise to 0.8 did NOT fix it: forward kinematics on the
  // real GLB + idle clip show the elbows still land on the midline
  // (x +0.009/+0.007) and the hands still swap sides (R +0.055, L -0.035).
  // The turn ORDER was the problem: with the forward swing first, the
  // sideways raise happens in the already-swung frame and never opens
  // the elbows. 2.4.38 lists the sideways raise FIRST, then the forward
  // swing, same angles (1.0 / 0.8 / 0.35) — FK-verified on the real file:
  // elbows x -0.041/+0.057, hands R -0.078 / L +0.096, forward z +0.25,
  // open at every point in the idle clip. Heart keeps its own order:
  // hands meeting is correct there.
  hug: {
    // 2.4.87: open arms reaching FOR someone — out wide first,
    // then forward, elbows soft and wrists open, never the stiff
    // straight-out sticks in Tony's screenshot. Raise-first order
    // keeps the elbows open (2.4.38 FK).
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.68 }, { axis: [0, 0, -1], angle: 0.92 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.62 }, { axis: [0, 0, -1], angle: 0.96 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.46 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.28 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.24 }],
    R_Clavicle: [{ axis: [0, 0, -1], angle: 0.07 }], L_Clavicle: [{ axis: [0, 0, -1], angle: 0.07 }]
  },
  // 2.4.88 — real together poses (Tony: "i dont move she just
  // holds out her arms"). embrace wraps her arms AROUND him —
  // forearms fold in across his back, head rests tilted, a slow
  // sway and squeeze so the hold breathes. cuddleSit/cuddleLie
  // settle in beside him; kissLean brings her face to his.
  embrace: {
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.55 }, { axis: [0, 0, -1], angle: 1.02 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.50 }, { axis: [0, 0, -1], angle: 1.06 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.95, osc: { amp: 0.05, speed: 0.9 } }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.90, osc: { amp: 0.05, speed: 0.85 } }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.32 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.30 }],
    R_Clavicle: [{ axis: [0, 0, -1], angle: 0.08 }], L_Clavicle: [{ axis: [0, 0, -1], angle: 0.08 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.10, osc: { amp: 0.03, speed: 1.1 } }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.20, osc: { amp: 0.02, speed: 0.7 } }]
  },
  cuddleSit: { ...HER_LEG_SIT,
    Spine02: [{ axis: [0, 0, -1], angle: 0.12, osc: { amp: 0.025, speed: 0.9 } }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.24 }],
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.52 }, { axis: [0, 0, -1], angle: 0.72 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.85 }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.42 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.55 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.28 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.24 }] },
  cuddleLie: {
    L_Calf: [{ axis: [0, 0, 1], angle: 0.22 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.16 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.06, osc: { amp: 0.02, speed: 0.8 } }],
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.30 }, { axis: [0, 0, -1], angle: 0.88 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.65 }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.18 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.38 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.20 }] },
  kissLean: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.22 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.30 }],
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.42 }, { axis: [0, 0, -1], angle: 0.78 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.40 }, { axis: [0, 0, -1], angle: 0.82 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.72 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.68 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.26 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.24 }] },
  heart: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.9 }, { axis: [1, 0, 0], angle: 0.4 }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.9 }, { axis: [-1, 0, 0], angle: 0.4 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 1.1 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 1.1 }]
  },
  laugh: {
    Spine02: [{ axis: [0, 0, -1], angle: -0.35 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.4 }]
  },
  defeat: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.35 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.5 }],
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.1 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.1 }]
  },
  cheer: {
    // 2.4.49: upperarm was 2.3 — past vertical, both arms crossed
    // overhead. 1.5 is a proper cheer (arms up and out, hands apart).
    // 2.4.87: up-and-out with a forward tilt, soft elbows, loose
    // wrists and a little bounce — a cheer, not two flagpoles.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.42, osc: { amp: 0.07, speed: 3.4 } }, { axis: [0, 0, -1], angle: 0.22 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 1.36, osc: { amp: 0.07, speed: 3.1 } }, { axis: [0, 0, -1], angle: 0.26 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.45 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.26 }],
    R_Clavicle: [{ axis: [0, 0, -1], angle: 0.09 }], L_Clavicle: [{ axis: [0, 0, -1], angle: 0.09 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.2 }]
  },
  smoke: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.7 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 1.2 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.1 }]
  },
  pond: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.15 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.35 }]
  },
  type: { ...HER_LEG_SIT,
    // 2.4.92: type never had leg bends — at the PC her straight
    // legs went through the chair and the floor while the body
    // drop lowered her. Same sit legs as read/coffee now.
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.6 }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.6 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.8 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.8 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.2 }]
  },
  workout: {
    // 2.4.87: jumping-jack arms with bent elbows and loose wrists,
    // swinging slightly forward of the body plane.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.15, osc: { amp: 0.48, speed: 5 } }, { axis: [0, 0, -1], angle: 0.2 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 1.15, osc: { amp: 0.48, speed: 5 } }, { axis: [0, 0, -1], angle: 0.2 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.42 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.42 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.24 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.24 }]
  },
  stretch: {
    // 2.4.49: upperarm was 1.8 — past the point where the hands meet
    // overhead and cross. 1.5 keeps them up and apart.
    // 2.4.87: a real stretch — arms reach up and slightly back,
    // elbows soft, wrists loose, one side reaching a touch higher,
    // slow sway like she's actually lengthening.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.44, osc: { amp: 0.05, speed: 1.2 } }, { axis: [0, 0, -1], angle: -0.06 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 1.38, osc: { amp: 0.05, speed: 1.05 } }, { axis: [0, 0, -1], angle: -0.04 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.34 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.4 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.34 }],
    Spine02: [{ axis: [0, 0, -1], angle: -0.15 }]
  },
  // 2.4.11 mood poses — Tony asked for sad, happy, thankful, grateful, excited.
  sad: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.35 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.5 }],
    // 2.4.49: the forearm turns are dropped — they pulled the hands to
    // +/-0.06, nearly meeting at the front, which read as crossed.
    // Arms hang with a slight raise now; the slump carries the mood.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 0.2 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.2 }]
  },
  happy: {
    // 2.4.49: amp 0.2 -> 0.15 — the 1.6 raise peaks at 1.8, right at
    // the crossing threshold; 1.75 max keeps margin.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.5, osc: { amp: 0.14, speed: 4 } }, { axis: [0, 0, -1], angle: 0.2 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 1.44, osc: { amp: 0.14, speed: 3.7 } }, { axis: [0, 0, -1], angle: 0.24 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.52 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.48 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.28 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.3 }],
    Spine02: [{ axis: [0, 0, -1], angle: -0.15 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.25 }]
  },
  thankful: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.6 }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.6 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 1.2 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 1.2 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.35 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.3 }]
  },
  grateful: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.7 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 1.4 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.2 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.2 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.1 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.2 }]
  },
  excited: {
    // 2.4.49: upperarm was 2.4 with a 0.4 swing — at the swing's peak
    // (2.8) both arms crossed overhead, same as cheer. 1.5 + 0.25
    // peaks at 1.75, hands up and apart.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.42, osc: { amp: 0.24, speed: 7 } }, { axis: [0, 0, -1], angle: 0.22 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 1.38, osc: { amp: 0.24, speed: 6.6 } }, { axis: [0, 0, -1], angle: 0.26 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.48 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.44 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3, osc: { amp: 0.12, speed: 7 } }], L_Hand: [{ axis: [0, 0, -1], angle: 0.28, osc: { amp: 0.12, speed: 6.6 } }],
    Spine02: [{ axis: [0, 0, -1], angle: -0.2 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.3 }]
  },
  // 2.4.20 skate stance — knees bent, arms out for balance, slight lean.
  // Used while she rides a board (mode "skate"); the board itself is a
  // separate mesh under her feet, and tricks lift the whole figure.
  skate: {
    L_Thigh: [{ axis: [0, 0, -1], angle: 0.3 }], R_Thigh: [{ axis: [0, 0, -1], angle: 0.3 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 0.38 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.38 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.3 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.1 }],
    // 2.4.87: balance arms the way a skater holds them — out and
    // slightly forward, elbows soft, hands loose, one a touch
    // higher, constant small corrections. Raise-first order keeps
    // the elbows open (2.4.38); hands stay apart.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 0.78, osc: { amp: 0.06, speed: 2.3 } }, { axis: [0, 0, -1], angle: 0.3 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.84, osc: { amp: 0.06, speed: 2.0 } }, { axis: [0, 0, -1], angle: 0.26 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.38 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.34 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.26 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.22 }]
  },
  // 2.4.79 — her life poses: swimming (alternating strokes), surfing
  // (balance stance on the board), holding Tony (arms around him, head
  // resting in), and a cheek/forehead kiss lean. Procedural, same layer.
  swim: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.18 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.15 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 1.1, osc: { amp: 0.55, speed: 3.4 } }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 1.1, osc: { amp: -0.55, speed: 3.4 } }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }]
  },
  surf: {
    L_Thigh: [{ axis: [0, 0, -1], angle: 0.32 }], R_Thigh: [{ axis: [0, 0, -1], angle: 0.32 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 0.4 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.4 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.22 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.12 }],
    // 2.4.87: surfer's balance — arms out and forward, elbows
    // bent, wrists loose, counter-swaying against the board.
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 0.95, osc: { amp: 0.13, speed: 2.1 } }, { axis: [0, 0, -1], angle: 0.32 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.9, osc: { amp: -0.13, speed: 2.1 } }, { axis: [0, 0, -1], angle: 0.28 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.4 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.36 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.24 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.28 }]
  },
  hold: {
    // 2.4.87: arms around him — open wide, then wrap: elbows bend
    // deeper and wrists soften so it reads as holding, not reaching.
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.48 }, { axis: [0, 0, -1], angle: 0.9 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.44 }, { axis: [0, 0, -1], angle: 0.94 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.72 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.68 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.28 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.14 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.28 }]
  },
  cheekkiss: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.55 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.7 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.3 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.42 }]
  },
  // 2.4.87: her dance + art poses never existed in POSE_BONES —
  // the stereo and her vanity/easel/salon fell back to the idle
  // clip with stiff arms. Dance: arms swing out and up in turn,
  // elbows and wrists loose, shoulders rolling. Art: one hand
  // working (small strokes), the other resting soft.
  dance: {
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.0, osc: { amp: 0.42, speed: 5.2 } }, { axis: [0, 0, -1], angle: 0.3 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.92, osc: { amp: -0.42, speed: 5.2 } }, { axis: [0, 0, -1], angle: 0.34 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.55, osc: { amp: 0.15, speed: 5.2 } }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.5, osc: { amp: -0.15, speed: 5.2 } }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3, osc: { amp: 0.2, speed: 5.2 } }],
    L_Hand: [{ axis: [0, 0, -1], angle: 0.3, osc: { amp: -0.2, speed: 5.2 } }],
    R_Clavicle: [{ axis: [0, 0, -1], angle: 0.06, osc: { amp: 0.05, speed: 2.6 } }],
    L_Clavicle: [{ axis: [0, 0, -1], angle: 0.06, osc: { amp: -0.05, speed: 2.6 } }],
    Spine02: [{ axis: [0, 0, -1], angle: -0.06, osc: { amp: 0.05, speed: 2.6 } }]
  },
  art: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.12 }], Head: [{ axis: [-0.5, 0, -0.87], angle: 0.22 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.5, osc: { amp: 0.1, speed: 2.2 } }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.5, osc: { amp: 0.14, speed: 2.2 } }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.2, osc: { amp: 0.12, speed: 3.1 } }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.3 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.55 }],
    L_Hand: [{ axis: [0, 0, -1], angle: 0.18 }]
  }
};
const POSE_BONE_NAMES = [...new Set(Object.values(POSE_BONES).flatMap((m) => Object.keys(m)))];

/* ---- 2.4.92: pose families + seat math (Tony: halo in her head,
   she lays on the floor after wardrobe, she stands on the bed,
   the salon chair hides her) ----
   Root cause of the whole class: ONE mode string drove both her
   body placement (standing / seated drop / lying pivot) and her
   bone pose, and a temporary pose override replaced it wholesale.
   "cuddleLie" had lie bones but no lie body, so she stood on the
   bed; "art" at the salon chair replaced "sit", so she stood in
   the chair; a stale 5-minute "lie" override survived the walk
   to her vanity after a wardrobe pick, so she lay on the floor.
   Now the spot owns her BODY (stand / sit / lie / bath /
   crossleg / swim) and a pose override only layers its bones on
   top: seated, she keeps her seat and gains the override's arms;
   standing, a seated pose lends its arms only; a lie override at
   a standing spot is stale and ignored. goToSpot also clears the
   override on departure (app flows re-set it right after). */
export const SEAT_MATH = {
  // Measured on aimmianna-rigged-nodraco.glb (bind pose, skinned
  // vertices; world units at her 1.81 height, scene scale 1.8501):
  buttY: 0.7414,      // buttock underside above her feet
  pelvisY: 0.8815,    // Pelvis bone height
  thighJointY: 0.8236,
  thighLen: 0.3475, calfLen: 0.3554,
  sitDrop: 0.42,      // body drop while seated (Billboard + model)
  crosslegDrop: 0.5,
  headTopAboveBone: 0.3924, // world units (0.2133 GLB units)
  // seated: buttWorld = spotY - sitDrop + buttY = spotY + 0.3214
  seatOffset: 0.3214,
  // lying back at the hips = spotY + 0.842*sin(recline) + 0.03*cos(recline)
  lieBackOffset: (recline) => 0.842 * Math.sin(recline) + 0.03 * Math.cos(recline)
};
export const POSE_FAMILIES = {
  lie: "lie", cuddleLie: "lie",
  sit: "sit", cuddleSit: "sit", read: "sit", coffee: "sit", type: "sit",
  bath: "bath", crossleg: "crossleg", swim: "swim"
};
export function poseFamily(mode) { return POSE_FAMILIES[mode] || "stand"; }
export function bodyModeOf(mode) {
  const f = poseFamily(mode);
  return f === "stand" ? "stand" : f;
}
// resolvePose(spotPose, override, opts) -> { bodyMode, boneMode }
// spotPose is the furniture's pose (her.pose); override is the
// temporary pose (setPose). opts: { walking, skate, surf, stereo,
// talking, activity }. Pure — harness-tested in test-poses-2.4.92.js.
export function resolvePose(spotPose, override, opts) {
  const o = opts || {};
  if (o.walking) return { bodyMode: "stand", boneMode: o.skate ? "skate" : "walk" };
  const spotBody = bodyModeOf(spotPose);
  const seatedBody = spotBody === "sit" || spotBody === "lie" || spotBody === "bath" || spotBody === "crossleg" || spotBody === "swim";
  if (override) {
    const oFam = poseFamily(override);
    if (seatedBody) {
      // The furniture owns her body. A same-family override also
      // owns the body variant (cuddleLie lies, read leans); any
      // other override layers its upper body over the seat.
      if (oFam === spotBody) return { bodyMode: spotBody, boneMode: override };
      if (spotBody === "swim") return { bodyMode: "swim", boneMode: "swim" };
      return { bodyMode: spotBody, boneMode: override };
    }
    // Standing spot: a lie override here is stale (it belonged to
    // the bed/towel she just left) — never lay her on the floor.
    if (oFam === "lie") return { bodyMode: "stand", boneMode: spotPose || o.activity || "idle" };
    if (oFam === "swim") return { bodyMode: "stand", boneMode: spotPose || o.activity || "idle" };
    return { bodyMode: "stand", boneMode: override };
  }
  if (o.surf) return { bodyMode: "stand", boneMode: "surf" };
  if (o.skate) return { bodyMode: "stand", boneMode: "skate" };
  if (seatedBody) return { bodyMode: spotBody, boneMode: spotPose };
  if (o.stereo) return { bodyMode: "stand", boneMode: "dance" };
  if (o.talking) return { bodyMode: "stand", boneMode: "talk" };
  return { bodyMode: "stand", boneMode: spotPose || o.activity || "idle" };
}
// effectivePoseBones(boneMode, bodyMode) -> merged bone turns.
// The body family contributes the legs (and the lie/bath base);
// the bone pose contributes everything else. Standing, a seated
// bone pose lends arms only — its leg bends are stripped so she
// never chair-sits on air at the counter.
const LEG_BONES = new Set(["L_Thigh", "R_Thigh", "L_Calf", "R_Calf"]);
export function effectivePoseBones(boneMode, bodyMode) {
  const bone = POSE_BONES[boneMode] || null;
  if (bodyMode === "stand" || bodyMode === "swim") {
    if (!bone) return null;
    if (bodyMode === "swim") return POSE_BONES.swim || bone;
    if (poseFamily(boneMode) === "stand") return bone;
    const out = {};
    for (const [name, turns] of Object.entries(bone)) if (!LEG_BONES.has(name)) out[name] = turns;
    return Object.keys(out).length ? out : null;
  }
  const base = POSE_BONES[bodyMode] || null;
  if (!base && !bone) return null;
  const out = {};
  if (base) for (const [name, turns] of Object.entries(base)) if (LEG_BONES.has(name)) out[name] = turns;
  if (bone) for (const [name, turns] of Object.entries(bone)) if (!LEG_BONES.has(name)) out[name] = turns;
  if (!bone && base) for (const [name, turns] of Object.entries(base)) if (!LEG_BONES.has(name)) out[name] = turns;
  return Object.keys(out).length ? out : null;
}

/* ---- Tony's join poses (2.4.75) ----
   Tony: "when she wants me to sit down on the couch or go drink coffee
   with her or go lay in bed with her I don't have that ability" — and
   Join only walked his avatar over to stand there. His rig is the same
   skeleton family as hers (L_Thigh/L_Calf/Hip/Spine02/Head/arms), so
   joining is a procedural pose layer on his figure, same pattern as
   POSE_BONES: turns multiplied onto the idle clip after mixer.update,
   with the 2.4.72 anti-accumulation guard. Leg axes were FK-verified
   on his real GLB (Tony_0_7ymz): thigh forward = local -Z, calf fold
   back = local +Z, cross-legged spread = L +X / R -X after the forward
   swing. Arm/spine/head angles ride on his idle clip the way hers ride
   on hers. yOff lowers his group so his hips meet the seat (her sit
   drops -0.42 the same way); tiltX lays the whole figure back for bed
   and hammock, the way her billboard lies. No clip is faked: sit, lie,
   coffee, workout and the rest are built from bones his rig really has. */
const TONY_LEG_SIT = {
  L_Thigh: [{ axis: [0, 0, -1], angle: 1.42 }], R_Thigh: [{ axis: [0, 0, -1], angle: 1.42 }],
  L_Calf: [{ axis: [0, 0, 1], angle: 1.38 }], R_Calf: [{ axis: [0, 0, 1], angle: 1.38 }]
};
const TONY_POSES = {
  sit: { yOff: -0.40, bones: { ...TONY_LEG_SIT,
    Spine02: [{ axis: [0, 0, -1], angle: 0.08 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.45 }], L_Upperarm: [{ axis: [0, 0, -1], angle: 0.45 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.25 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.25 }] } },
  coffee: { yOff: -0.40, cup: true, bones: { ...TONY_LEG_SIT,
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.5 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.95, osc: { amp: 0.12, speed: 0.9 } }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.45 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.25 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.15 }] } },
  drink: { yOff: 0, cup: true, bones: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.5 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.95, osc: { amp: 0.12, speed: 0.9 } }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.15 }] } },
  read: { yOff: -0.40, bones: { ...TONY_LEG_SIT,
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.5 }], L_Upperarm: [{ axis: [0, 0, -1], angle: 0.5 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 1.0 }], L_Forearm: [{ axis: [0, 0, -1], angle: 1.0 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.3 }] } },
  type: { yOff: -0.38, bones: { ...TONY_LEG_SIT,
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.6 }], L_Upperarm: [{ axis: [0, 0, -1], angle: 0.6 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.8, osc: { amp: 0.08, speed: 9 } }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.8, osc: { amp: 0.08, speed: 8 } }],
    L_Thigh: [{ axis: [0, 0, -1], angle: 1.42 }], R_Thigh: [{ axis: [0, 0, -1], angle: 1.42 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 1.38 }], R_Calf: [{ axis: [0, 0, 1], angle: 1.38 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.2 }] } },
  lie: { yOff: 0, tiltX: -Math.PI / 2 + 0.16, bones: {
    L_Calf: [{ axis: [0, 0, 1], angle: 0.18 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.18 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.15 }], L_Upperarm: [{ axis: [0, 0, -1], angle: 0.15 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.3 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.3 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.1 }] } },
  crossleg: { yOff: -0.48, bones: {
    L_Thigh: [{ axis: [0, 0, -1], angle: 1.15 }, { axis: [1, 0, 0], angle: 0.55 }],
    R_Thigh: [{ axis: [0, 0, -1], angle: 1.15 }, { axis: [-1, 0, 0], angle: 0.55 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 1.9 }], R_Calf: [{ axis: [0, 0, 1], angle: 1.9 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.1 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.4 }], L_Upperarm: [{ axis: [0, 0, -1], angle: 0.4 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }] } },
  workout: { yOff: -0.06, bob: 0.05, bones: {
    L_Thigh: [{ axis: [0, 0, -1], angle: 0.25 }], R_Thigh: [{ axis: [0, 0, -1], angle: 0.25 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 0.3 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.3 }],
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.15, osc: { amp: 0.48, speed: 5 } }, { axis: [0, 0, -1], angle: 0.2 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 1.15, osc: { amp: 0.48, speed: 5 } }, { axis: [0, 0, -1], angle: 0.2 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.42 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.42 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.24 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.24 }] } },
  stretch: { yOff: 0, bones: {
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.44, osc: { amp: 0.05, speed: 1.2 } }, { axis: [0, 0, -1], angle: -0.06 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 1.38, osc: { amp: 0.05, speed: 1.05 } }, { axis: [0, 0, -1], angle: -0.04 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.34 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.4 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.34 }],
    Spine02: [{ axis: [0, 0, -1], angle: -0.15 }], Head: [{ axis: [-0.5, 0, -0.87], angle: -0.2 }] } },
  water: { yOff: 0, bones: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.35 }], Head: [{ axis: [-0.5, 0, -0.87], angle: 0.3 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.8, osc: { amp: 0.15, speed: 1.6 } }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.3 }] } },
  pond: { yOff: 0, bones: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.15 }], Head: [{ axis: [-0.5, 0, -0.87], angle: 0.35 }] } },
  smoke: { yOff: 0, bones: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.7 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 1.2, osc: { amp: 0.1, speed: 0.8 } }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.1 }] } },
  dance: { yOff: 0, bob: 0.07, bones: {
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 1.0, osc: { amp: 0.42, speed: 5.2 } }, { axis: [0, 0, -1], angle: 0.3 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.92, osc: { amp: -0.42, speed: 5.2 } }, { axis: [0, 0, -1], angle: 0.34 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.55, osc: { amp: 0.15, speed: 5.2 } }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.5, osc: { amp: -0.15, speed: 5.2 } }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3, osc: { amp: 0.2, speed: 5.2 } }], L_Hand: [{ axis: [0, 0, -1], angle: 0.3, osc: { amp: -0.2, speed: 5.2 } }],
    Spine02: [{ axis: [0, 0, -1], angle: -0.08 }] } },
  art: { yOff: 0, bones: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.12 }], Head: [{ axis: [-0.5, 0, -0.87], angle: 0.22 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.55, osc: { amp: 0.12, speed: 2.2 } }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.45 }] } },
  window: { yOff: 0, bones: {
    Head: [{ axis: [-0.5, 0, -0.87], angle: -0.25 }], Spine02: [{ axis: [0, 0, -1], angle: -0.08 }] } },
  // 2.4.79 — together poses: swimming beside her, surfing his own
  // board, holding her / hugging her / cheek kiss with both avatars
  // physically together, and a skate stance for park sessions.
  swim: { yOff: -0.52, bob: 0.03, bones: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.18 }], Head: [{ axis: [-0.5, 0, -0.87], angle: -0.15 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 1.1, osc: { amp: 0.55, speed: 3.4 } }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 1.1, osc: { amp: -0.55, speed: 3.4 } }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }] } },
  surf: { yOff: 0, bones: {
    L_Thigh: [{ axis: [0, 0, -1], angle: 0.32 }], R_Thigh: [{ axis: [0, 0, -1], angle: 0.32 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 0.4 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.4 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.22 }], Head: [{ axis: [-0.5, 0, -0.87], angle: -0.12 }],
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 0.95, osc: { amp: 0.13, speed: 2.1 } }, { axis: [0, 0, -1], angle: 0.32 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.9, osc: { amp: -0.13, speed: 2.1 } }, { axis: [0, 0, -1], angle: 0.28 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.4 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.36 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.24 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.28 }] } },
  hold: { yOff: 0, bones: {
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.48 }, { axis: [0, 0, -1], angle: 0.9 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.44 }, { axis: [0, 0, -1], angle: 0.94 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.72 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.68 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.28 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.14 }], Head: [{ axis: [-0.5, 0, -0.87], angle: 0.28 }] } },
  hug: { yOff: 0, bones: {
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.68 }, { axis: [0, 0, -1], angle: 0.92 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.62 }, { axis: [0, 0, -1], angle: 0.96 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.5 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.46 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.28 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.24 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.12 }] } },
  cheekkiss: { yOff: 0, bones: {
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.55 }], R_Forearm: [{ axis: [0, 0, -1], angle: 0.7 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.3 }], Head: [{ axis: [-0.5, 0, -0.87], angle: 0.42 }] } },
  // 2.4.88 — his side of the embrace: arms wrap around her,
  // forearms fold in across her back, head dips toward hers, a
  // slow sway so the hold breathes instead of freezing.
  embrace: { yOff: 0, bones: {
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.58 }, { axis: [0, 0, -1], angle: 1.0 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.54 }, { axis: [0, 0, -1], angle: 1.04 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.92, osc: { amp: 0.05, speed: 0.9 } }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.88, osc: { amp: 0.05, speed: 0.85 } }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.3 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.28 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.13, osc: { amp: 0.03, speed: 1.1 } }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.24, osc: { amp: 0.02, speed: 0.7 } }] } },
  cuddleSit: { yOff: -0.40, bones: { ...TONY_LEG_SIT,
    Spine02: [{ axis: [0, 0, -1], angle: 0.10, osc: { amp: 0.025, speed: 0.9 } }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.16 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.88 }, { axis: [0, 0, -1], angle: 0.30 }],
    L_Forearm: [{ axis: [0, 0, -1], angle: 0.55 }],
    R_Upperarm: [{ axis: [0, 0, -1], angle: 0.45 }], R_Forearm: [{ axis: [0, 0, -1], angle: 0.6 }],
    L_Hand: [{ axis: [0, 0, -1], angle: 0.26 }], R_Hand: [{ axis: [0, 0, -1], angle: 0.24 }] } },
  cuddleLie: { yOff: 0, tiltX: -Math.PI / 2 + 0.16, bones: {
    L_Calf: [{ axis: [0, 0, 1], angle: 0.2 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.18 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.05, osc: { amp: 0.02, speed: 0.8 } }],
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.35 }, { axis: [0, 0, -1], angle: 0.85 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.6 }],
    L_Upperarm: [{ axis: [0, 0, -1], angle: 0.16 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.34 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.18 }] } },
  kissLean: { yOff: 0, bones: {
    Spine02: [{ axis: [0, 0, -1], angle: 0.3 }],
    Head: [{ axis: [-0.5, 0, -0.87], angle: 0.4 }],
    R_Upperarm: [{ axis: [1, 0, 0], angle: 0.45 }, { axis: [0, 0, -1], angle: 0.8 }],
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 0.43 }, { axis: [0, 0, -1], angle: 0.84 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.7 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.66 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.26 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.24 }] } },
  skate: { yOff: 0, bones: {
    L_Thigh: [{ axis: [0, 0, -1], angle: 0.3 }], R_Thigh: [{ axis: [0, 0, -1], angle: 0.3 }],
    L_Calf: [{ axis: [0, 0, 1], angle: 0.38 }], R_Calf: [{ axis: [0, 0, 1], angle: 0.38 }],
    Spine02: [{ axis: [0, 0, -1], angle: 0.3 }], Head: [{ axis: [-0.5, 0, -0.87], angle: -0.1 }],
    R_Upperarm: [{ axis: [-1, 0, 0], angle: 0.78, osc: { amp: 0.06, speed: 2.3 } }, { axis: [0, 0, -1], angle: 0.3 }],
    L_Upperarm: [{ axis: [1, 0, 0], angle: 0.84, osc: { amp: 0.06, speed: 2.0 } }, { axis: [0, 0, -1], angle: 0.26 }],
    R_Forearm: [{ axis: [0, 0, -1], angle: 0.38 }], L_Forearm: [{ axis: [0, 0, -1], angle: 0.34 }],
    R_Hand: [{ axis: [0, 0, -1], angle: 0.26 }], L_Hand: [{ axis: [0, 0, -1], angle: 0.22 }] } },
  stand: { yOff: 0, bones: {} }
};
const TONY_POSE_BONE_NAMES = [...new Set(Object.values(TONY_POSES).flatMap((p) => Object.keys(p.bones)))];

// 2.4.40: a wardrobe pick that freezes leaves evidence. refreshOutfit
// writes a breadcrumb (which pick, which step) to localStorage BEFORE
// each heavy pass and clears it when the pick lands. If the tab dies
// mid-pick — the Teal Dip-Dye freeze, 2.4.39 — the crumb is still there
// on the next open and the app reports which step it died on, instead
// of the freeze staying a mystery. A crumb under a minute old is just
// a reload mid-pick and is cleared silently (see checkPickCrumb in app.js).
const PICK_CRUMB_KEY = "aimmianna_pick_crumb";
function pickCrumb(step, name) {
  try { localStorage.setItem(PICK_CRUMB_KEY, JSON.stringify({ at: Date.now(), step, name: name || "" })); } catch (e) {}
}
function clearPickCrumb() {
  try { localStorage.removeItem(PICK_CRUMB_KEY); } catch (e) {}
}
// 2.4.40: yield to the event loop between the heavy passes of a pick,
// so the portrait can paint and the page stays responsive while the
// repaint runs. The pixel loops themselves are fast (outfit ~67 ms,
// look ~16 ms in the 2.4.39 benchmark), but a pick must never hold the
// main thread across two passes without a breath.
const tick = () => new Promise((r) => setTimeout(r, 0));

/* 2.4.87 — her wings + halo (Tony: "add a variety more styles and
   looks to her wings also add a variety and styles of her halo
   that used to be there and dont know where it went"). Her halo
   lived in her portrait and her crow form, never on the 3D
   figure — now it does, black by default, riding her Head bone.
   Wings are procedural feather fans on her Spine02 bone framing
   her baked mini-wings, which are part of her one-piece mesh.
   Styles are pickable in the Wardrobe and persist; guests see
   the chosen pair because they ride her figure everywhere. */
const WING_STYLES = {
  classic: { id: "classic", label: "Classic Black Wings", desc: "Her black glowing angel wings", color: 0x17121e, tip: 0x3a2a4e, glow: 0x5d2a8f, scale: 1, kind: "feather" },
  grand: { id: "grand", label: "Grand Spread", desc: "Bigger, wider, silver-edged", color: 0x14101c, tip: 0xc8ccd4, glow: 0x8a8a9a, scale: 1.3, kind: "feather" },
  bat: { id: "bat", label: "Bat Wings", desc: "Dark membrane wings with finger struts", color: 0x241428, tip: 0x120a18, glow: 0x3a1a4e, scale: 1.05, kind: "bat" },
  butterfly: { id: "butterfly", label: "Butterfly Wings", desc: "Violet-pink butterfly wings with spots", color: 0x7a3fa0, tip: 0xf2a8c4, glow: 0xa55eea, scale: 1.1, kind: "butterfly" },
  tattered: { id: "tattered", label: "Tattered Wings", desc: "Worn, torn fallen-angel wings", color: 0x1a1512, tip: 0x2a2018, glow: 0x000000, scale: 0.95, kind: "tattered" },
  ember: { id: "ember", label: "Ember Wings", desc: "Black wings with burning red tips", color: 0x17101a, tip: 0xb01a30, glow: 0xff5a2a, scale: 1.05, kind: "feather" },
  frost: { id: "frost", label: "Frost Wings", desc: "Pale white-blue winter wings", color: 0xdfe8f2, tip: 0xaac8e8, glow: 0x7ab8e8, scale: 1, kind: "feather" },
  void: { id: "void", label: "Void Wings", desc: "Near-black wings with a violet glow edge", color: 0x0a0812, tip: 0x5d2a8f, glow: 0x8a5cff, scale: 1.15, kind: "feather" },
  none: { id: "none", label: "No Wings", desc: "Just her own little baked wings", kind: "none" }
};
const HALO_STYLES = {
  black: { id: "black", label: "Black Halo", desc: "Her black halo, tilted, faint glow", color: 0x17121e, glow: 0x5d2a8f, tilt: 0.28 },
  gold: { id: "gold", label: "Gold Halo", desc: "Classic shining gold ring", color: 0xc9a24a, glow: 0xffd97a, tilt: 0.12 },
  tilted: { id: "tilted", label: "Tilted Halo", desc: "Gold, cheekily tilted, gently bobbing", color: 0xc9a24a, glow: 0xffd97a, tilt: 0.5, bob: true },
  double: { id: "double", label: "Double Halo", desc: "Two rings, one above the other", color: 0xd8d8de, glow: 0xaac8e8, tilt: 0.15, rings: 2 },
  spiked: { id: "spiked", label: "Spiked Halo", desc: "Black ring with goth spikes", color: 0x17101a, glow: 0x8c1020, tilt: 0.2, spikes: true },
  neon: { id: "neon", label: "Neon Halo", desc: "Glowing violet neon ring", color: 0x8a5cff, glow: 0xa55eea, tilt: 0.18, neon: true },
  ember: { id: "ember", label: "Ember Halo", desc: "A ring of banked embers", color: 0xb01a30, glow: 0xff5a2a, tilt: 0.22, neon: true },
  moon: { id: "moon", label: "Moon Halo", desc: "Silver ring with a little moon", color: 0xd8d8de, glow: 0xaac8e8, tilt: 0.15, moon: true },
  none: { id: "none", label: "No Halo", desc: "Halo off" }
};
function disposeGroup(g) {
  g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map?.dispose(); m.dispose(); }); } });
}
function featherTexture(style) {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256;
  const g = cv.getContext("2d");
  const base = "#" + style.color.toString(16).padStart(6, "0");
  const tip = "#" + style.tip.toString(16).padStart(6, "0");
  const grad = g.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, base); grad.addColorStop(0.55, base); grad.addColorStop(1, tip);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(64, 252);
  g.bezierCurveTo(18, 200, 14, 90, 64, 6);
  g.bezierCurveTo(114, 90, 110, 200, 64, 252);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(64, 250); g.lineTo(64, 14); g.stroke();
  g.lineWidth = 1.6; g.strokeStyle = "rgba(0,0,0,0.35)";
  for (let y = 36; y < 240; y += 14) {
    g.beginPath(); g.moveTo(64, y); g.lineTo(26 + (y / 256) * 18, y + 16); g.stroke();
    g.beginPath(); g.moveTo(64, y); g.lineTo(102 - (y / 256) * 18, y + 16); g.stroke();
  }
  if (style.kind === "tattered") {
    g.globalCompositeOperation = "destination-out";
    for (const [x, y, r] of [[30, 90, 13], [98, 140, 16], [40, 180, 10], [90, 60, 9], [64, 210, 12]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    g.globalCompositeOperation = "source-over";
  }
  if (style.kind === "butterfly") {
    g.fillStyle = "rgba(255,255,255,0.55)";
    for (const [x, y, r] of [[40, 70, 9], [88, 70, 9], [64, 120, 7], [36, 150, 6], [92, 150, 6]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function buildWingPair(style) {
  const group = new THREE.Group();
  group.name = "HerWings";
  const sc = style.scale || 1;
  const tex = style.kind === "bat" ? null : featherTexture(style);
  const mat = style.kind === "bat"
    ? new THREE.MeshStandardMaterial({ color: style.color, roughness: 0.7, side: THREE.DoubleSide, emissive: style.glow, emissiveIntensity: 0.25, transparent: true, opacity: 0.96 })
    : new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, roughness: 0.75, emissive: style.glow, emissiveIntensity: style.kind === "void" || style.kind === "ember" ? 0.55 : 0.3, emissiveMap: tex });
  for (const side of [1, -1]) {
    const wing = new THREE.Group();
    wing.name = side > 0 ? "WingL" : "WingR";
    if (style.kind === "bat") {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.quadraticCurveTo(0.3, 0.34, 0.58, 0.3);
      shape.quadraticCurveTo(0.5, 0.16, 0.44, 0.2);
      shape.quadraticCurveTo(0.38, 0.05, 0.3, 0.1);
      shape.quadraticCurveTo(0.22, -0.04, 0.14, 0.03);
      shape.quadraticCurveTo(0.06, -0.08, 0, 0);
      const geo = new THREE.ShapeGeometry(shape, 12);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.scale.set(side * sc, sc, 1);
      wing.add(mesh);
      const strutMat = new THREE.MeshStandardMaterial({ color: 0x0d0a12, roughness: 0.6 });
      for (const [x2, y2] of [[0.58, 0.3], [0.44, 0.2], [0.3, 0.1], [0.14, 0.03]]) {
        const len = Math.hypot(x2, y2);
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.003, len, 5), strutMat);
        strut.position.set(side * x2 * sc / 2, y2 * sc / 2, 0.004);
        strut.rotation.z = -Math.atan2(side * x2 * sc, y2 * sc);
        wing.add(strut);
      }
    } else if (style.kind === "butterfly") {
      for (const [w2, h2, ry, rz] of [[0.42, 0.34, 0.16, 0.5], [0.34, 0.26, -0.08, 0.15]]) {
        const geo = new THREE.CircleGeometry(0.5, 20);
        geo.scale(w2, h2, 1);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(side * w2 * 0.55 * sc, ry * sc, -0.01);
        mesh.rotation.z = side * rz;
        mesh.scale.setScalar(sc);
        wing.add(mesh);
      }
    } else {
      // feather fan: primaries, secondaries, coverts
      const rows = [
        { n: 5, len: 0.52, wid: 0.13, spread: 0.16, lift: 0.34, z: -0.03 },
        { n: 4, len: 0.4, wid: 0.12, spread: 0.15, lift: 0.42, z: -0.018 },
        { n: 4, len: 0.26, wid: 0.11, spread: 0.13, lift: 0.5, z: -0.006 }
      ];
      for (const row of rows) {
        for (let i = 0; i < row.n; i++) {
          const f = row.n === 1 ? 0 : i / (row.n - 1);
          const geo = new THREE.PlaneGeometry(row.wid * sc, row.len * sc);
          geo.translate(0, row.len * sc / 2, 0);
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(side * (0.02 + f * 0.05) * sc, 0, row.z);
          mesh.rotation.z = side * (-(0.25 + f * row.spread * 4.2)) + (style.kind === "tattered" ? side * -0.12 : 0);
          mesh.rotation.y = side * 0.22;
          mesh.rotation.x = -0.08 - f * 0.05;
          wing.add(mesh);
        }
      }
    }
    wing.rotation.y = side * 0.35; // sweep back
    wing.rotation.x = style.kind === "tattered" ? 0.18 : -0.05;
    group.add(wing);
  }
  group.userData.wings = group.children.slice();
  return group;
}
/* 2.4.92 — her halo, measured properly (Tony: the ring sat across
   her head/face). The 2.4.88 lift was in Head-bone LOCAL units
   along a bone axis that points 30° forward and is twisted, so
   "up 0.29" landed up-and-forward with the ring plane ~40° off
   horizontal and its low edge inside her hair (head top is
   0.2133 GLB units above the Head bone; the ring's lowest point
   sat at 0.200). The halo is now built in WORLD units and
   anchored every frame to her real head top: centre = head top
   + head-axis × clearance, plane perpendicular to the head axis
   with the style's tilt — clear of her hair standing, sitting,
   lying, dancing and walking, by construction. */
const HALO_HEAD_TOP_LOCAL = [-0.10175, 0.18525, 0.02854]; // GLB units, Head-bone local (measured, bind pose)
const HALO_CLEARANCE = 0.10; // world units above her hair
function buildHalo(style) {
  const group = new THREE.Group();
  group.name = "HerHalo";
  const mat = new THREE.MeshStandardMaterial({
    color: style.color, roughness: 0.35, metalness: style.neon ? 0 : 0.65,
    emissive: style.glow, emissiveIntensity: style.neon ? 1.4 : 0.55
  });
  const R = 0.176; // world units — wider than her hair at halo height
  const rings = style.rings || 1;
  for (let i = 0; i < rings; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R - i * 0.03, 0.0175, 10, 36), mat);
    ring.rotation.x = Math.PI / 2; // flat; the style tilt rides the group
    ring.position.y = i * 0.074;
    group.add(ring);
  }
  if (style.spikes) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.044, 6), mat);
      spike.position.set(Math.cos(a) * R, 0.022, Math.sin(a) * R);
      group.add(spike);
    }
  }
  if (style.moon) {
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), mat);
    moon.position.set(R, 0.018, 0);
    group.add(moon);
  }
  group.userData.bob = !!style.bob;
  group.userData.tilt = style.tilt || 0.15;
  group.userData.ringR = R;
  return group;
}

class BuiltInAvatar extends BillboardAvatar {
  setModelEnabled(enabled) {
    this.modelWanted = enabled;
    if (this.model) this.showModel(enabled);
    else if (enabled && !this.modelLoad) this.modelLoad = this.loadModel();
  }

  async loadModel() {
    // 2.4.44: a retry (see retryAnimatedModel) re-runs this after a
    // stiff stand-in, so a previous failure must not stick and the old
    // group must come out before the new one goes in.
    this.modelFailed = false;
    try {
      const { GLTFLoader } = await import("./vendor/loaders/GLTFLoader.js?v=2.4.92");
      // 2.4.24: models are Draco-compressed — the decoder lives in vendor/draco/.
      const { DRACOLoader } = await import("./vendor/loaders/DRACOLoader.js?v=2.4.92");
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath("./vendor/draco/");
      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);
      const load = (filename) => loader.loadAsync(new URL(`./assets/models/${filename}`, import.meta.url).href);
      // A plain loader with NO Draco attached, for the uncompressed backup
      // (2.4.25) — if the decoder itself is the problem, a Draco loader
      // cannot load the backup either.
      const loadPlain = (filename) => new GLTFLoader().loadAsync(new URL(`./assets/models/${filename}`, import.meta.url).href);
      const hasClips = (g) => ["idle", "walk"].every((name) => THREE.AnimationClip.findByName(g.animations, name)?.duration > 0);
      let rigged = true, gltf, modelSource = "draco";
      try {
        gltf = await load("aimmianna-rigged.glb");
        if (!hasClips(gltf)) throw new Error("Idle and Walk are required");
      } catch (error) {
        // 2.4.25: the squeezed (Draco) file failed on this phone — try the
        // full-size original before ever falling back to the stiff stand-in.
        console.warn("Draco avatar failed; trying the uncompressed backup.", error);
        modelSource = "nodraco";
        try {
          gltf = await loadPlain("aimmianna-rigged-nodraco.glb");
          if (!hasClips(gltf)) throw new Error("Idle and Walk are required");
        } catch (error2) {
          console.warn("Animated avatar unavailable; loading the static 3D model.", error2);
          rigged = false;
          modelSource = "static";
          // 2.4.25: the stand-in loads through the PLAIN loader too — the
          // 2.4.24 mobile file was itself Draco-compressed, so a broken
          // decoder killed the last resort as well. The shipped mobile file
          // is the uncompressed 2.4.23 export, and this path never touches
          // the decoder at all.
          gltf = await loadPlain("aimmianna-mobile.glb");
        }
      }
      const { scene, animations } = gltf;
      if (rigged) {
        // 2.4.57: snapshot the wardrobe bind transform while the skeleton
        // is still at rest pose (before any clip plays). A pick made
        // mid-walk used to bake the hip's stride into the skirt until
        // the next pick — see captureBindSkin in outfits3d.js. Wrapped
        // so a capture failure can never break the model load.
        try {
          let baseMesh = null;
          scene.traverse((m) => { if (!baseMesh && m.isSkinnedMesh) baseMesh = m; });
          if (baseMesh) captureBindSkin(baseMesh);
        } catch (e) { /* fall back to the live derivation at build time */ }
        this.mixer = new THREE.AnimationMixer(scene);
        this.actions = Object.fromEntries(animations.map((clip) => [clip.name, this.mixer.clipAction(clip)]));
        this.playMotion("idle");
        this.mixer.update(0);
      }
      const bounds = new THREE.Box3().setFromObject(scene);
      const center = bounds.getCenter(new THREE.Vector3());
      const scale = this.height / (bounds.max.y - bounds.min.y);
      if (bounds.isEmpty() || !Number.isFinite(scale) || scale <= 0) throw new Error("Invalid avatar bounds");
      scene.scale.setScalar(scale);
      scene.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      const group = new THREE.Group();
      group.name = "Aimmianna3D";
      const facing = new THREE.Group();
      facing.rotation.y = rigged ? 0 : -Math.PI / 2; // Animated and static exports use different forward axes.
      facing.add(scene);
      group.add(facing);
      this.modelParts = [];
      this.rigged = rigged;
      // 2.4.25: which file actually loaded — "draco" (squeezed), "nodraco"
      // (full-size backup) or "static" (stiff stand-in). The app reads it
      // through getAimmiannaModel() and says so plainly on screen.
      this.modelSource = modelSource;
      // Pose bones (2.4.6): refs for the procedural pose layer, if present.
      this.poseBones = {};
      if (rigged) for (const name of POSE_BONE_NAMES) { const b = scene.getObjectByName(name); if (b) this.poseBones[name] = b; }
      this._poseWeight = 0;
      this._poseQ = new THREE.Quaternion();
      this._poseAxis = new THREE.Vector3();
      // 2.4.58: refs for the idle-life layer (breathing, weight shifts,
      // look-around, talk nods) — same pattern as the pose bones, and
      // the same temps. Bones missing from the file are skipped at
      // apply time. See avatarLife.js for what the GLB actually has
      // (no eyelid/jaw bones, no eye or mouth morphs — no blink).
      this.lifeBones = {};
      if (rigged) for (const name of LIFE_BONE_NAMES) { const b = scene.getObjectByName(name); if (b) this.lifeBones[name] = b; }
      this._lifeState = createLifeState();
      scene.traverse((mesh) => {
        if (!mesh.isMesh) return;
        // A small fill keeps the textured model legible in the gothic room.
        const material = mesh.material;
        material.metalness = 0;
        material.metalnessMap?.dispose();
        material.metalnessMap = null;
        material.roughnessMap = null;
        material.roughness = 0.88;
        material.emissiveMap = material.map;
        material.emissive.set(0xffffff);
        material.emissiveIntensity = 0.52;
        mesh.userData.tap = "her";
        if (mesh.isSkinnedMesh) {
          // 2.4.17: pin the slim_petite morph target on (same as the guests
          // in GuestAvatar.load) so her slimmer build can never silently
          // drop off — her file carries it with weights [1].
          // 2.4.18: pin EVERY morph target, not just [0] — the guests now
          // carry slim_petite AND head_match, and pinning by index [0] only
          // would silently drop the second one. (Aimmianna still has just
          // the one target, so this loop pins the same thing for her.)
          if (mesh.morphTargetInfluences?.length) for (let i = 0; i < mesh.morphTargetInfluences.length; i++) mesh.morphTargetInfluences[i] = 1;
          // A conservative bound covers both clips without rescanning the
          // skin every frame. A tap still checks the actual deformed mesh.
          mesh.computeBoundingSphere();
          mesh.boundingSphere.radius *= 1.35;
          mesh.boundingBox = null;
          mesh.frustumCulled = false; // 2.4.87: she must never blink out mid-stride
        }
        this.modelParts.push(mesh);
      });
      if (!this.modelParts.length) throw new Error("Avatar has no mesh");
      this.originalMaps = this.modelParts.map((mesh) => mesh.material.map);
      // 2.4.44: a retry replaces the old group — take it out first so
      // two hers never stand in the room at once.
      if (this.model && this.model.parent) this.model.parent.remove(this.model);
      this.model = group;
      this.pivot.add(group);
      this.showModel(this.modelWanted);
    } catch (error) {
      this.modelFailed = true;
      console.warn("3D avatar unavailable; keeping the wardrobe portrait.", error);
    }
  }

  showModel(on) {
    this.model.visible = !!on;
    this.body.visible = !on;
    this.refreshOutfit();
    if (!on && this.mixer) {
      this.mixer.stopAllAction();
      this.motion = null;
    }
  }

  setOutfit(name, stage) {
    const next = hasOutfit3D(name) ? name : "original";
    // 2.4.84: piece-by-piece undress stage (0 dressed, 1 top off,
    // 2 lingerie floor). A stage change is a fresh attempt like a
    // re-pick, so the failure caps below reset the same way.
    this.outfitStage = next === "original" ? 0 : (stage | 0);
    // 2.4.44: every setOutfit call is a fresh attempt at this outfit —
    // a pick, a re-pick, a load — so it gets 3 fresh tries. The
    // 3-failure cap used to be permanent for that outfit+look key for
    // the whole session, so picking the same outfit again after a
    // repaint failure could never land it, and could never say so
    // again either. (The cap still holds inside one attempt: the
    // re-run in refreshOutfit calls refreshOutfit directly, not this,
    // so a permanently failing outfit still stops after 3 tries
    // instead of spinning.) A stale failure for a previous outfit is
    // cleared too, so the status line never blames the new pick for
    // the old one's failure.
    if (this.outfitFail) for (const key of Object.keys(this.outfitFail)) if (key.startsWith(next + "|")) delete this.outfitFail[key];
    this.outfitLastFail = null;
    this.outfitWanted = next;
    this.refreshOutfit();
  }

  // 2.4.44: live 3D outfit state, for the wardrobe status line and
  // Settings. The app used to have all of this (outfitApplied, rigged,
  // modelSource, fail counts) but never showed any of it, so a repaint
  // failure was invisible. wanted/applied are outfit ids; failed is
  // true once an outfit has failed 3 times for the current pick;
  // lastFail carries the outfit, the try count and the reason in plain
  // words; blocked is "static" when she is on the stiff stand-in.
  get outfitState() {
    const wanted = this.model?.visible ? this.outfitWanted || "original" : "original";
    const failCount = this.outfitFail ? Object.values(this.outfitFail).reduce((a, b) => a + b, 0) : 0;
    return {
      wanted, applied: this.outfitApplied || "original",
      rigged: !!this.rigged, source: this.modelSource || null,
      loaded: !!this.model, failed: !!this.modelFailed,
      blocked: (!this.model || !this.rigged) ? (this.model ? "static" : "loading") : null,
      retryingModel: !!this._staticRetryScheduled && this.modelSource === "static",
      failCount, lastFail: this.outfitLastFail || null,
      garments: (this.garmentMeshes || []).length,
    };
  }
  notifyOutfitState() {
    // Deduplicate: refreshOutfit can run several times for one pick
    // (re-runs, look passes), and the status line only needs to hear
    // when something actually changed.
    const s = this.outfitState;
    const key = [s.wanted, s.applied, s.rigged, s.source, s.blocked, s.failCount, s.lastFail ? s.lastFail.outfit + ":" + s.lastFail.tries : "", s.garments].join("|");
    if (key === this._lastOutfitStateKey) return;
    this._lastOutfitStateKey = key;
    try { window.dispatchEvent(new CustomEvent("aimmianna-outfit", { detail: s })); } catch (e) {}
  }

  // 2.4.44: if she ended up on the stiff stand-in, try her animated
  // model once more instead of giving up for the whole session. The
  // load can fail transiently under iOS memory pressure; one retry a
  // few seconds later is cheap, and the status line says it is happening.
  retryAnimatedModel() {
    if (this._staticRetryScheduled || this.modelSource !== "static") return;
    this._staticRetryScheduled = true;
    this.notifyOutfitState();
    setTimeout(() => {
      if (this.modelSource !== "static") return;
      this.modelFailed = false;
      this.modelLoad = this.loadModel();
      this.modelLoad.then(() => { this.refreshOutfit(); this.refreshWingsHalo(); this.refreshAccessories(); this.notifyOutfitState(); }).catch(() => { this.notifyOutfitState(); });
    }, 8000);
  }

  // 2.4.39: her LOOK (hair/dye/makeup) on the 3D figure, not just the
  // portrait. The look is a plain object { hairTint, lipstick,
  // eyeshadow, blush, foundationTint } (nulls mean "her usual"); it
  // repaints on top of whatever outfit she is wearing, and it is part
  // of the texture cache key, so changing the look always repaints.
  setLook(look) {
    // 2.4.41: a composed portrait canvas is NOT a 3D look. composeLook
    // calls world.setLook(canvas) on every portrait compose, and the
    // old code read the canvas's absent look keys as "no look" and
    // wiped her 3D hair/dye/makeup (lookWanted = null, lookKey = "")
    // and repaints — so a look pick never survived to the 3D figure,
    // and the portrait changed while the 3D her stayed her usual.
    // A canvas has none of the five look keys, so it goes to the
    // billboard portrait (super) and never touches the 3D look.
    // Only a real look object repaints the 3D figure.
    if (look && typeof look === "object" && !("hairTint" in look) && !("lipstick" in look) && !("eyeshadow" in look) && !("blush" in look) && !("foundationTint" in look)) {
      super.setLook(look);
      return;
    }
    const next = look && (look.hairTint || look.lipstick || look.eyeshadow || look.blush || look.foundationTint)
      ? { hairTint: look.hairTint || null, lipstick: look.lipstick || null, eyeshadow: look.eyeshadow || null, blush: look.blush || null, foundationTint: look.foundationTint || null }
      : null;
    const key = next ? JSON.stringify(next) : "";
    if (key === (this.lookKey || "")) return;
    this.lookWanted = next;
    this.lookKey = key;
    this.refreshOutfit();
  }

  setWeapon(name, level) {
    this.weaponWanted = hasWeapon3D(name) ? name : "none";
    this.weaponLevel = Math.max(0, Math.min(5, level | 0)); // 2.4.88: upgrade level rides along
    this.refreshWeapon();
  }
  // 2.4.89: equipped epic gear armor + pose-assignment hand props
  // ON her figure, rebuilt like her weapon when the pick changes.
  setGear(setId) { this.gearWanted = GEAR_SETS_3D[setId] ? setId : null; this.refreshGear(); }
  refreshGear() {
    if (!this.model || !this.rigged) return;
    const key = this.model.visible ? (this.gearWanted || "") : "";
    if (key === this.gearApplied) return;
    this.clearExtras("gearMeshes");
    const base = this.baseSkin();
    try { for (const mesh of buildGearArmor(base, key || null)) { base.parent.add(mesh); this.gearMeshes.push(mesh); } }
    catch (e) { console.warn("3D gear armor unavailable.", e); }
    this.gearApplied = key;
  }
  setProp(propId) { this.propWanted = HAND_PROPS_3D[propId] ? propId : "none"; this.refreshProp(); }
  refreshProp() {
    if (!this.model || !this.rigged) return;
    const key = this.model.visible ? (this.propWanted || "none") : "none";
    if (key === this.propApplied) return;
    this.clearExtras("propMeshes");
    const base = this.baseSkin();
    try { for (const mesh of buildHandProp(base, key)) { base.parent.add(mesh); this.propMeshes.push(mesh); } }
    catch (e) { console.warn("3D hand prop unavailable.", e); }
    this.propApplied = key;
  }

  /* 2.4.87 — her wings, halo, accessories and salon nails ON the
     3D figure (Tony: wings variety, halo variety + restore the
     halo that disappeared, an accessories collection, and salon
     results that SHOW on her avatar). Wings and halo are
     procedural pieces riding her Spine02/Head bones so they move
     with her; accessories and nail tips come from outfits3d.js
     builders, skinned like her garments. Her baked mini-wings are
     part of her one-piece mesh — the procedural pair frames them
     and carries the style (size, colour, glow). */
  setWings(style) { this.wingsWanted = WING_STYLES[style] ? style : "classic"; this.refreshWingsHalo(); }
  setHalo(style) { this.haloWanted = HALO_STYLES[style] ? style : "black"; this.refreshWingsHalo(); }
  setAccessories(picks) { this.accessoryPicks = picks || {}; this.refreshAccessories(); }
  setNails(nail) { this.nailWanted = nail || null; this.refreshAccessories(); }
  refreshAccessories() {
    if (!this.model || !this.rigged) return;
    this.clearExtras("accessoryMeshes");
    this.clearExtras("nailMeshes");
    const base = this.baseSkin();
    if (!base) return;
    try { for (const m of buildAccessories(base, this.accessoryPicks || {})) { base.parent.add(m); this.accessoryMeshes.push(m); } }
    catch (e) { console.warn("Accessories unavailable.", e); }
    try { for (const m of buildNails(base, this.nailWanted)) { base.parent.add(m); this.nailMeshes.push(m); } }
    catch (e) { console.warn("Nail tips unavailable.", e); }
  }
  refreshWingsHalo() {
    if (!this.model) return;
    const scene = this.model.children[0] && this.model.children[0].children[0];
    if (!scene) return;
    if (this._wingGroup) { this._wingGroup.parent?.remove(this._wingGroup); disposeGroup(this._wingGroup); this._wingGroup = null; }
    if (this._haloGroup) { this._haloGroup.parent?.remove(this._haloGroup); disposeGroup(this._haloGroup); this._haloGroup = null; }
    const wingStyle = WING_STYLES[this.wingsWanted || "classic"];
    const haloStyle = HALO_STYLES[this.haloWanted || "black"];
    if (wingStyle && wingStyle.id !== "none") {
      this._wingGroup = buildWingPair(wingStyle);
      const spine = scene.getObjectByName("Spine02") || scene.getObjectByName("Spine01");
      if (spine) { this._wingGroup.position.set(0, 0.02, -0.05); spine.add(this._wingGroup); }
      else { this._wingGroup.position.set(0.006, 0.72, -0.02); scene.add(this._wingGroup); }
    }
    if (haloStyle && haloStyle.id !== "none") {
      this._haloGroup = buildHalo(haloStyle);
      // 2.4.92: the halo rides her head top in world space (see
      // anchorHalo in update) — parented to her root, never to the
      // twisted Head bone, so no pose can drag it into her hair.
      this._haloHead = scene.getObjectByName("Head") || null;
      this.object3d.add(this._haloGroup);
    }
  }

  baseSkin() { return this.modelParts?.find((m) => m.isSkinnedMesh); }

  clearExtras(key) {
    for (const mesh of this[key] || []) {
      mesh.parent?.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this[key] = [];
  }

  refreshWeapon() {
    if (!this.model || !this.rigged) return;
    const name = this.model.visible ? this.weaponWanted || "none" : "none";
    const key = name + "|" + (this.weaponLevel | 0); // 2.4.88: level changes rebuild the design
    if (key === this.weaponApplied) return;
    this.clearExtras("weaponMeshes");
    const base = this.baseSkin();
    try {
      for (const mesh of buildWeapon(base, name, this.weaponLevel | 0)) { base.parent.add(mesh); this.weaponMeshes.push(mesh); }
    } catch (error) { console.warn("3D weapon unavailable.", error); }
    this.weaponApplied = key;
  }

  applyOutfitMap(map, name) {
    for (const [index, mesh] of this.modelParts.entries()) {
      const material = mesh.material;
      const next = map || this.originalMaps[index];
      if (material.map !== next) {
        material.map = next;
        material.emissiveMap = next;
        material.needsUpdate = true;
      }
    }
    this.outfitApplied = name;
  }

  async refreshOutfit() {
    // 2.4.44: a missing or stiff model is a visible state now, not a
    // silent return — the status line says so, and a stiff stand-in
    // gets one retry at her animated model (see retryAnimatedModel).
    if (!this.model) { this.notifyOutfitState(); return; }
    if (!this.rigged) { this.retryAnimatedModel(); this.notifyOutfitState(); return; }
    this.refreshWeapon();
    this.refreshGear(); // 2.4.89: equipped armor rides along with outfit refreshes
    this.refreshProp();
    const name = this.model.visible ? this.outfitWanted || "original" : "original";
    const stage = name === "original" ? 0 : (this.outfitStage | 0);
    const lookKey = this.lookKey || "";
    const cacheKey = name + "|" + stage + "|" + lookKey;
    if ((name === this.outfitApplied && stage === (this.outfitStageApplied | 0) && lookKey === (this.lookApplied || "")) || this.outfitLoad === cacheKey) return;
    const spec = undressSpec(OUTFIT_3D[name], stage);
    this.outfitLoad = cacheKey;
    pickCrumb("outfit-texture", name);
    try {
      let texture = null;
      this.outfitCache = this.outfitCache || new Map();
      texture = this.outfitCache.get(cacheKey);
      if (!texture) {
        // Outfit repaint first (from her original map), then the look
        // pass on top of it — so the look always lands on what she is
        // wearing, and a look with no 3D outfit still repaints from the
        // original map instead of showing nothing.
        let base = null;
        if (spec && (spec.top || spec.bottom || spec.shoes)) {
          try {
            // 2.4.88: the cut follows the top she is actually wearing —
            // undress stages wear the lingerie top, so they take its cut.
            base = await buildOutfitTexture(this.originalMaps[0], spec, OUTFIT_MASK, OUTFIT_OVERLAY, OUTFIT_SHAPE, stage > 0 ? "lingerie_black_lace" : name);
          } catch (firstError) {
            // 2.4.44: the full-size canvas repaint can fail on iOS
            // Safari (memory), and that failure used to leave her stuck
            // on her usual look with no visible reason. Try once more
            // at half size — a quarter of the pixels — before giving
            // up; a softer texture beats no outfit at all.
            console.warn("3D outfit repaint failed at full size; trying half size.", firstError);
            base = await buildOutfitTextureDownscaled(this.originalMaps[0], spec, OUTFIT_MASK, OUTFIT_OVERLAY, OUTFIT_SHAPE, stage > 0 ? "lingerie_black_lace" : name);
            this.outfitDownscaled = true;
          }
        }
        await tick();
        pickCrumb("look-texture", name);
        if (this.lookWanted) {
          try {
            texture = await buildLookTexture(base || this.originalMaps[0], this.lookWanted);
            if (base) base.dispose();
          } catch (lookError) {
            // 2.4.44: a failed look pass must not kill the whole outfit
            // — wear the outfit without the look and say so, instead of
            // leaving her on her usual clothes for a lipstick failure.
            console.warn("3D look repaint failed; keeping the outfit without the look.", lookError);
            if (window.__aimmiannaNote) window.__aimmiannaNote("Her " + name + " outfit landed, but her hair/makeup didn't repaint on the 3D figure.");
            texture = base;
          }
        } else {
          texture = base;
        }
        if (texture) {
          this.outfitCache.set(cacheKey, texture);
          // keep memory low on phones: remember only the last two looks
          while (this.outfitCache.size > 2) {
            const [oldKey, oldTex] = this.outfitCache.entries().next().value;
            this.outfitCache.delete(oldKey);
            if (oldKey !== this.outfitApplied + "|" + (this.outfitStageApplied | 0) + "|" + (this.lookApplied || "")) oldTex.dispose();
          }
        }
      }
      if (this.outfitLoad !== cacheKey) return;           // a newer pick arrived
      const current = this.model.visible ? this.outfitWanted || "original" : "original";
      if (current !== name) return;
      this.applyOutfitMap(texture, name);
      this.outfitStageApplied = stage;
      this.lookApplied = lookKey;
      if (this.outfitFail) delete this.outfitFail[cacheKey];
      // 2.4.44: the outfit landed, so any recorded failure is stale —
      // the status line must not keep blaming this pick for it.
      this.outfitLastFail = null;
      this.clearExtras("garmentMeshes");
      const base = this.baseSkin();
      await tick();
      pickCrumb("garments", name);
      for (const mesh of buildGarments(base, spec, undefined, stage > 0 ? "lingerie_black_lace" : name)) { base.parent.add(mesh); this.garmentMeshes.push(mesh); }
      // 2.4.40: a dress that should have a skirt but built none says so
      // and tries once more — the Goth Velvet Dress showed no skirt on
      // her 3D figure in the 2.4.39 browser test while its spec and the
      // geometry test both said a mini skirt. If the rebuild is empty
      // too, the miss is recorded instead of failing silently.
      if (spec?.skirt && this.garmentMeshes.length === 0) {
        console.warn("3D dress built no skirt for " + name + "; rebuilding once.");
        for (const mesh of buildGarments(base, spec, undefined, stage > 0 ? "lingerie_black_lace" : name)) { base.parent.add(mesh); this.garmentMeshes.push(mesh); }
        if (this.garmentMeshes.length === 0 && window.__aimmiannaNote) window.__aimmiannaNote("Dress " + name + " built no skirt on the 3D figure.");
      }
      clearPickCrumb();
      this.notifyOutfitState();
    } catch (error) {
      console.warn("3D outfit unavailable; keeping her original clothes.", error);
      // 2.4.41: count consecutive failures for this outfit+look — the
      // finally below re-runs on a stale outfit, so a permanent failure
      // used to spin forever in the background. After 3 tries it says
      // so once and the re-run below stops for this outfit.
      this.outfitFail = this.outfitFail || {};
      this.outfitFail[cacheKey] = (this.outfitFail[cacheKey] || 0) + 1;
      const tries = this.outfitFail[cacheKey];
      // 2.4.44: record the failure where the app can show it, and say
      // it OUT LOUD on screen. The note used to go only to a log list
      // nothing ever read, so Tony had no way to know the repaint had
      // failed — the portrait changed and the 3D her just didn't.
      this.outfitLastFail = { outfit: name, tries, reason: String((error && error.message) || error || "repaint failed").slice(0, 120), at: Date.now() };
      if (tries === 3) {
        if (window.__aimmiannaNote) window.__aimmiannaNote("Outfit " + name + " didn't land on the 3D figure after 3 tries — still showing her usual look.");
        try { window.dispatchEvent(new CustomEvent("aimmianna-outfit-failed", { detail: { outfit: name, tries, reason: this.outfitLastFail.reason } })); } catch (e) {}
      }
      this.notifyOutfitState();
    } finally {
      if (this.outfitLoad === cacheKey) this.outfitLoad = null;
      const want = this.model.visible ? this.outfitWanted || "original" : "original";
      const wantKey = (this.lookKey || "");
      // 2.4.39: re-run when EITHER the outfit or the look is stale — a
      // look picked mid-load used to be lost (the old code only re-ran
      // for a stale outfit). refreshOutfit early-returns when there is
      // nothing to do or a newer load is already in flight, so this
      // cannot loop — and 2.4.41 stops re-running an outfit that has
      // already failed 3 times for the same key.
      const failKey = want + "|" + wantKey;
      if ((want !== this.outfitApplied || wantKey !== (this.lookApplied || "")) && ((this.outfitFail && this.outfitFail[failKey]) || 0) < 3) this.refreshOutfit();
    }
  }

  playMotion(name) {
    if (!this.actions || this.motion === name) return;
    const next = this.actions[name];
    if (!next) return;
    const previous = this.actions[this.motion];
    next.reset().setEffectiveWeight(1).play();
    if (previous) next.crossFadeFrom(previous, 0.22, false);
    this.motion = name;
  }

  get motionState() {
    return this.model?.visible && this.motion ? { clip: this.motion, time: this.actions[this.motion].time } : null;
  }
  get activePicks() { return this.model?.visible ? this.modelParts : [this.body]; }
  get representation() { return this.model?.visible ? "model" : this.modelFailed ? "fallback" : "portrait"; }

  applyPoseBones(mode, dt, t, bodyMode) {
    // 2.4.92: merged turns — the body family owns the legs, the
    // bone pose owns the rest (see effectivePoseBones).
    const target = effectivePoseBones(mode, bodyMode || bodyModeOf(mode));
    const want = target ? 1 : 0;
    this._poseWeight += (want - this._poseWeight) * Math.min(1, dt * 6);
    if (!target || this._poseWeight < 0.02) return;
    const w = this._poseWeight;
    for (const [name, turns] of Object.entries(target)) {
      const bone = this.poseBones[name];
      if (!bone) continue;
      for (const turn of turns) {
        const angle = (turn.angle + (turn.osc ? Math.sin(t * turn.osc.speed) * turn.osc.amp : 0)) * w;
        this._poseAxis.set(turn.axis[0], turn.axis[1], turn.axis[2]).normalize();
        this._poseQ.setFromAxisAngle(this._poseAxis, angle);
        bone.quaternion.multiply(this._poseQ);
      }
    }
  }

  applyIdleLife(mode, dt, t, talking) {
    // 2.4.58: breathing, weight shifts, look-around and talk nods on
    // the real skeleton — applied after mixer.update() like the pose
    // bones, so the clip is never fought. The angle math lives in
    // avatarLife.js (pure, node-tested against the real GLB); this
    // only maps bone names to refs and multiplies the quaternions.
    if (!this.lifeBones || !this.mixer) return;
    const turns = computeIdleLife(t, dt, this._lifeState, { mode, talking, life: this.lifeIntensity == null ? 1 : this.lifeIntensity });
    for (const turn of turns) {
      const bone = this.lifeBones[turn.bone];
      if (!bone) continue;
      this._poseAxis.set(turn.axis[0], turn.axis[1], turn.axis[2]).normalize();
      this._poseQ.setFromAxisAngle(this._poseAxis, turn.angle);
      bone.quaternion.multiply(this._poseQ);
    }
  }

  update(dt, t, camera, pose) {
    super.update(dt, t, camera, pose);
    if (!this.model?.visible) { if (this._haloGroup) this._haloGroup.visible = false; return; }
    const mode = pose.mode;
    const bodyMode = pose.bodyMode || bodyModeOf(mode);
    if (this.mixer) {
      const walking = mode === "walk";
      this.playMotion(walking ? "walk" : "idle");
      this.mixer.update(dt);
      /* 2.4.72 — HEAD SPIN FIX (the cause, not a mask). Pose + idle
         turns are multiplied onto bone quaternions AFTER
         mixer.update(), which is only safe if the mixer rewrote
         those bones this frame. If an action is stopped, faded to
         zero, missing a track, or the clip is not driving a bone,
         the mixer leaves last frame's quaternion in place — and
         multiplying a small glance turn onto it every frame winds
         her head around and around, a full 360° spin, exactly what
         Tony saw. (Same accumulation class that once spun Summer's
         arms.) Guard: remember each procedural bone's pre-turn
         (clip) quaternion and post-turn quaternion. Next frame, if
         a bone still holds last frame's POST-turn value, the mixer
         did not rewrite it, so restore the stored clip value before
         applying this frame's turns. Turns can then never compound.
         On top of that, her head/neck deviation from the clip pose
         is clamped to natural human range every frame. */
      const procBones = this._procBones || (this._procBones = (() => {
        const map = new Map();
        for (const src of [this.poseBones, this.lifeBones]) {
          if (!src) continue;
          for (const [name, bone] of Object.entries(src)) if (bone && !map.has(name)) map.set(name, bone);
        }
        return map;
      })());
      this._procPrev = this._procPrev || new Map();
      for (const [name, bone] of procBones) {
        const prev = this._procPrev.get(name);
        if (prev && bone.quaternion.equals(prev.post)) bone.quaternion.copy(prev.base);
        if (!prev) this._procPrev.set(name, { base: bone.quaternion.clone(), post: bone.quaternion.clone() });
        else prev.base.copy(bone.quaternion);
      }
      this.applyPoseBones(mode, dt, t, bodyMode);
      this.applyIdleLife(mode, dt, t, !!pose.talking);
      // Natural-range clamp: head/neck may turn like a person's,
      // never swivel. Deviation from this frame's clip pose is
      // capped (head ~52°, neck ~34° each) by slerping back.
      for (const [name, maxAngle] of [["Head", 0.9], ["NeckTwist01", 0.6], ["NeckTwist02", 0.6]]) {
        const bone = procBones.get(name), prev = this._procPrev.get(name);
        if (!bone || !prev) continue;
        const q = bone.quaternion;
        if (!Number.isFinite(q.x + q.y + q.z + q.w)) { q.copy(prev.base); continue; }
        const angle = prev.base.angleTo(q);
        if (angle > maxAngle) q.slerpQuaternions(prev.base, q, maxAngle / angle);
        q.normalize();
      }
      for (const [name, bone] of procBones) {
        const prev = this._procPrev.get(name);
        if (prev) prev.post.copy(bone.quaternion);
      }
      if (bodyMode !== "lie") {
        // 2.4.92: seated she faces the furniture's heading in every
        // seated body (cuddleSit included); standing she faces the
        // camera like her billboard.
        const seated = bodyMode === "sit" || bodyMode === "bath" || bodyMode === "crossleg";
        const target = (walking || (seated && Number.isFinite(pose.heading))) ? pose.heading : this.yaw;
        if (!Number.isFinite(this.modelYaw)) this.modelYaw = this.yaw;
        const delta = Math.atan2(Math.sin(target - this.modelYaw), Math.cos(target - this.modelYaw));
        this.modelYaw += delta * (1 - Math.exp(-dt * 9));
        this.pivot.rotation.y = this.modelYaw;
      }
    }
    this.model.position.copy(this.body.position);
    this.model.rotation.copy(this.body.rotation);
    this.model.scale.setScalar(1);
    if (mode === "walk" && this.mixer) {
      // The skeleton already supplies the stride, bob and lean.
      this.model.position.y = 0;
      this.model.rotation.set(0, 0, 0);
    }
    if (bodyMode === "lie") {
      this.model.rotation.set(0, 0, 0);
      this.model.position.y = 0.05;
      this.model.position.z = 0.12;
      this.model.scale.setScalar(0.9);
    } else if (bodyMode === "bath") {
      this.model.position.y = -0.4;
    } else if (bodyMode === "sit") {
      this.model.rotation.x = (mode === "read" || mode === "coffee" || mode === "type") ? -0.06 : -0.08;
    } else if (bodyMode === "crossleg") {
      this.model.rotation.x = -0.12;
    }
    for (const mesh of this.modelParts) mesh.material.emissiveIntensity = 0.52 * (pose.brightness ?? 1);
    // 2.4.87: her wings breathe and her halo floats — a slow sway
    // on the wing groups, a gentle bob and drift on the halo, so
    // they read alive on her figure, never frozen props.
    if (this._wingGroup) {
      const sway = Math.sin(t * 1.6) * 0.05 + (mode === "walk" ? Math.sin(t * 4.2) * 0.03 : 0);
      const wings = this._wingGroup.userData.wings || [];
      if (wings[0]) wings[0].rotation.z = sway;
      if (wings[1]) wings[1].rotation.z = -sway;
    }
    if (this._haloGroup) this.anchorHalo(t);
    // 2.4.89: sparkle/glint animation — studs, gems, chains and
    // glamour shards catch the light as she moves. Each glint
    // mesh carries a phase; its material's emissive breathes.
    for (const key of ["garmentMeshes", "weaponMeshes", "gearMeshes", "propMeshes", "accessoryMeshes"]) {
      for (const mesh of this[key] || []) {
        if (mesh.userData.glint == null || !mesh.material || mesh.material.emissiveIntensity == null) continue;
        mesh.material.emissiveIntensity = 0.75 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.1 + mesh.userData.glint * 1.7));
      }
    }
  }
}

/* ================================================================= WORLD */
export function createWorld(opts) {
  const canvas = opts.canvas;
  const onTap = opts.onTap || (() => {});
  const onArrive = opts.onArrive || (() => {});
  const onRoomChange = opts.onRoomChange || (() => {});

  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && window.innerWidth < 1100);
  // 2.4.24 Light mode: fewer heavy loads — no guest models, no aura discs,
  // no drifting petals, and (from a fresh open) no edge smoothing.
  // antialias is fixed when the renderer is made, so that part only takes
  // effect after the app is closed and reopened; the rest flips live.
  let lightMode = !!opts.lightMode;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lightMode, powerPreference: "high-performance", alpha: false });
  let pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x07050b, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07050b, 16, 40);
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 80);
  camera.position.set(-1, 4, 9);

  const GLOW = glowTexture();
  const SHADOW = shadowTexture();
  const tappables = [];
  const tagged = (obj, tap) => { obj.userData.tap = tap; obj.traverse((c) => { if (c.isMesh) { c.userData.tap = tap; tappables.push(c); } }); return obj; };

  /* ------------ shared materials */
  const M = (color, extra) => new THREE.MeshLambertMaterial(Object.assign({ color }, extra || {}));
  const E = (color) => new THREE.MeshBasicMaterial({ color });
  const mat = {
    black: M(0x141018), blackGloss: M(0x1c1722), wood: M(0x2a1a14), darkWood: M(0x1d120e),
    velvet: M(0x3b1240), velvetRed: M(0x5a1020), purple: M(0x3d1f5a), sheet: M(0x2a2033),
    gold: M(0xb8902e, { emissive: 0x3a2a08 }), white: M(0xd9d2dc), porcelain: M(0xe9e4ea),
    steel: M(0x6c6873), counter: M(0x1a1620), cab: M(0x221a29), fridge: M(0x2b2530),
    rug: M(0x34122a), pillow: M(0x4a1b3e), plush: M(0xff7ab8), skull: M(0xe6dfe8),
    glassDark: M(0x0e0c12), trim: M(0x0d0a10)
  };
  const box = (w, h, d, m, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (parent || scene).add(o); return o; };
  const cyl = (rt, rb, h, m, x, y, z, seg, parent) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 14), m); o.position.set(x, y, z); (parent || scene).add(o); return o; };
  const glowSprite = (color, size, x, y, z, parent, opacity) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity: opacity == null ? 0.6 : opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.set(size, size, 1); s.position.set(x, y, z); (parent || scene).add(s); return s;
  };

  /* ------------ lights (4 point lights + hemisphere, that's it) */
  const hemi = new THREE.HemisphereLight(0x8a6aa8, 0x1a0e1e, 1.25);
  scene.add(hemi);
  const amb = new THREE.AmbientLight(0x2a2033, 0.9);
  scene.add(amb);
  const LAMP_MODES = [
    { name: "off", color: 0x000000, i: 0 },
    { name: "warm", color: 0xffc27a, i: 1 },
    { name: "purple mood", color: 0xa040ff, i: 1 },
    { name: "red mood", color: 0xff2a3a, i: 1 }
  ];
  const roomLights = {};
  const lampDefs = {
    bedroom:  { pos: [-10.2, 2.4, -1.4], base: 15, def: 2 },
    living:   { pos: [-1.2, 2.7, -1.0], base: 18, def: 1 },
    kitchen:  { pos: [6.8, 2.5, -1.2], base: 15, def: 1 },
    bathroom: { pos: [12.6, 2.5, -1.5], base: 13, def: 2 },
    ritual:   { pos: [17.75, 2.5, -1.2], base: 14, def: 2 },
    salon:    { pos: [23.2, 2.5, -1.2], base: 15, def: 1 }
  };
  for (const id of ROOM_ORDER) {
    const d = lampDefs[id];
    const L = new THREE.PointLight(0xffffff, d.base, 11, 1.25);
    L.position.set(d.pos[0], d.pos[1], d.pos[2]);
    scene.add(L);
    roomLights[id] = { light: L, mode: d.def, base: d.base, shades: [], glows: [] };
  }
  // The yard is not in ROOM_ORDER (it shares the kitchen's x range, outside
  // the front wall), so its light is added by hand: a soft moon lamp.
  const yardLamp = new THREE.PointLight(0xcfd8ff, 13, 11, 1.25);
  yardLamp.position.set(7, 3.4, 5.8);
  scene.add(yardLamp);
  roomLights.yard = { light: yardLamp, mode: 1, base: 13, shades: [], glows: [] };
  // The skate park (2.4.20) gets the same treatment as the yard: its own
  // moon lamp so world.lamp("park") works and the room is never dark.
  const parkLamp = new THREE.PointLight(0xcfd8ff, 14, 13, 1.25);
  parkLamp.position.set(7, 3.6, 12.6);
  scene.add(parkLamp);
  roomLights.park = { light: parkLamp, mode: 1, base: 14, shades: [], glows: [] };
  // Builder World (2.4.22) gets the same treatment: its own moon lamp.
  const builderLamp = new THREE.PointLight(0xcfd8ff, 14, 14, 1.25);
  builderLamp.position.set(7, 3.6, 22);
  scene.add(builderLamp);
  roomLights.builder = { light: builderLamp, mode: 1, base: 14, shades: [], glows: [] };
  // Beach & Pool (2.4.79) gets the same treatment: its own moon lamp.
  const beachLamp = new THREE.PointLight(0xbfd8ff, 15, 15, 1.25);
  beachLamp.position.set(7, 3.8, 31);
  scene.add(beachLamp);
  roomLights.beach = { light: beachLamp, mode: 1, base: 15, shades: [], glows: [] };
  // Her garden (2.4.80) gets the same treatment: soft green moon lamp.
  const gardenLamp = new THREE.PointLight(0xc8ffd8, 14, 14, 1.25);
  gardenLamp.position.set(16, 3.6, 30);
  scene.add(gardenLamp);
  roomLights.garden = { light: gardenLamp, mode: 1, base: 14, shades: [], glows: [] };
  // Upstairs (2.4.89): each new room gets its own lamp like the rest.
  for (const [id, x, def] of [["wardrobe_studio", -10.2, 1], ["upstairs_lounge", -1.0, 1], ["upstairs_nook", 7.0, 2], ["future_room", 12.5, 1]]) {
    const L = new THREE.PointLight(0xffffff, 14, 11, 1.25);
    L.position.set(x, FLOOR2_Y + 2.5, -1.2);
    scene.add(L);
    roomLights[id] = { light: L, mode: def, base: 14, shades: [], glows: [] };
  }

  /* ------------ shell: floors, walls, partitions */
  const floorTex = {
    bedroom: carpet(), living: planks("#2b1a14", "#24150f"),
    kitchen: checker("#1b1418", "#4a1420", 8), bathroom: checker("#d6d0da", "#26222c", 10),
    ritual: damask("#140a1e", "rgba(150,80,190,0.22)"),
    salon: checker("#1c1018", "#5a1430", 10)
  };
  const wallTex = {
    bedroom: damask("#1e0f26", "rgba(150,80,190,0.18)"), living: damask("#1a0f15", "rgba(212,175,55,0.12)"),
    kitchen: damask("#17121c", "rgba(192,57,43,0.12)"), bathroom: damask("#131620", "rgba(160,140,220,0.16)"),
    ritual: damask("#160b22", "rgba(165,94,234,0.22)"),
    salon: damask("#1e0f1c", "rgba(255,120,190,0.16)")
  };
  // dollhouse base slab with a gold lip along the front edge
  box(40.4, 0.3, 7.8, mat.trim, 6.0, -0.15, (Z_BACK + Z_FRONT) / 2); // 2.4.79: widened for her salon
  box(40.4, 0.04, 0.05, mat.gold, 6.0, 0.0, Z_FRONT + 0.0);
  for (const id of ROOM_ORDER) {
    const r = ROOMS[id], w = r.x1 - r.x0, cx = (r.x0 + r.x1) / 2;
    const fm = new THREE.MeshLambertMaterial({ map: floorTex[id] });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, Z_FRONT - Z_BACK), fm);
    f.rotation.x = -Math.PI / 2; f.position.set(cx, 0.001, (Z_BACK + Z_FRONT) / 2);
    scene.add(f); f.userData.tap = "floor"; tappables.push(f);
    const wm = new THREE.MeshLambertMaterial({ map: wallTex[id] });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, WALL_H), wm);
    back.position.set(cx, WALL_H / 2, Z_BACK); scene.add(back);
    // wainscot + crown trim
    box(w, 0.9, 0.04, mat.trim, cx, 0.45, Z_BACK + 0.02);
    box(w, 0.04, 0.06, mat.gold, cx, 0.92, Z_BACK + 0.04);
    box(w, 0.08, 0.08, mat.gold, cx, WALL_H - 0.04, Z_BACK + 0.04);
  }
  // outer side walls
  const sideL = new THREE.Mesh(new THREE.PlaneGeometry(Z_FRONT - Z_BACK, WALL_H), new THREE.MeshLambertMaterial({ map: wallTex.bedroom }));
  sideL.rotation.y = Math.PI / 2; sideL.position.set(-14, WALL_H / 2, (Z_BACK + Z_FRONT) / 2); scene.add(sideL);
  const sideR = new THREE.Mesh(new THREE.PlaneGeometry(Z_FRONT - Z_BACK, WALL_H), new THREE.MeshLambertMaterial({ map: wallTex.ritual }));
  sideR.rotation.y = -Math.PI / 2; sideR.position.set(26, WALL_H / 2, (Z_BACK + Z_FRONT) / 2); scene.add(sideR); // 2.4.79: salon east wall
  box(0.06, 0.9, Z_FRONT - Z_BACK, mat.trim, -13.97, 0.45, (Z_BACK + Z_FRONT) / 2);
  box(0.06, 0.9, Z_FRONT - Z_BACK, mat.trim, 25.97, 0.45, (Z_BACK + Z_FRONT) / 2);
  // partition stubs with gothic arch tops (pointed cap)
  for (const x of [-6, 4, 10, 15, 20.5]) { // 2.4.79: + salon partition
    const len = 3.4;
    box(0.16, WALL_H, len, mat.black, x, WALL_H / 2, Z_BACK + len / 2);
    box(0.2, 0.08, len, mat.gold, x, WALL_H - 0.04, Z_BACK + len / 2);
    const post = box(0.26, WALL_H, 0.26, mat.blackGloss, x, WALL_H / 2, Z_BACK + len);
    // 2.4.90: no downstairs cap where the upstairs floor sits above
    // it — the cone poked through her upstairs floorboards.
    if (x > 15) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 4), mat.gold);
      cap.position.set(x, WALL_H + 0.2, Z_BACK + len); scene.add(cap);
    }
  }

  /* ------------ upstairs (2.4.89) --------------------------------
     Tony: "build the apartment up — upstairs rooms; bigger
     living room, bigger rooms; leave room for future add-ons."
     A second floor over x -14..15 at y 3.4: her wardrobe studio
     (west), the big upstairs lounge (the new larger living
     space), a reading nook with a daybed, and a framed
     future-addition room left clear. Stairs rise along the
     living-room hall from x 3.6 to the landing at x -1.0; the
     floor slab leaves the stairwell open. Downstairs furniture
     and spots are untouched, so every routine and join keeps
     working exactly as before.
     2.4.90: the slab, partitions, rail and upstairs furniture
     live in upGroup so the dollhouse cutaway can fade the whole
     floor out while a downstairs room is viewed; the upstairs
     back walls stay up in upWallGroup (they read as the house
     continuing up, never as a blocker), and the stair landing
     strip stays with the stairs. */
  const upGroup = new THREE.Group(); scene.add(upGroup);
  const upWallGroup = new THREE.Group(); scene.add(upWallGroup);
  let upFade = null; // null until the first camera tick snaps it
  const upFadeMats = [];
  {
    const F2 = FLOOR2_Y;
    const upFloorMat = new THREE.MeshLambertMaterial({ map: planks("#332016", "#2a1a12") });
    const upSlab = (x0, x1, z0, z1, parent) => {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), upFloorMat);
      f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, F2 + 0.001, (z0 + z1) / 2);
      (parent || upGroup).add(f); f.userData.tap = "floor"; tappables.push(f);
      box(x1 - x0, 0.12, z1 - z0, mat.trim, (x0 + x1) / 2, F2 - 0.06, (z0 + z1) / 2, parent || upGroup); // slab edge
    };
    upSlab(-14, -1.6, Z_BACK, Z_FRONT);          // west rooms
    upSlab(-1.6, -0.44, Z_BACK, 1.3);            // landing's north piece
    upSlab(-1.6, -0.44, 1.3, 2.5, scene);        // the landing itself — stays with the stairs
    upSlab(-1.6, -0.44, 2.5, Z_FRONT);           // landing's south piece
    upSlab(-0.44, 15, Z_BACK, 1.3);              // north of the stairwell
    upSlab(-0.44, 15, 2.5, Z_FRONT);             // south strip
    box(29, 0.05, 0.06, mat.gold, 0.5, F2 + 0.02, Z_FRONT, upGroup); // gold lip along the front edge
    // back walls + wainscot per upstairs room (always up: the
    // house reads as continuing upward from downstairs views)
    for (const id of UPSTAIRS_ORDER) {
      const r = ROOMS[id], w = r.x1 - r.x0, cx = (r.x0 + r.x1) / 2;
      const wm = new THREE.MeshLambertMaterial({ map: wallTex[id === "wardrobe_studio" ? "bedroom" : id === "upstairs_lounge" ? "living" : id === "upstairs_nook" ? "kitchen" : "ritual"] });
      const back = new THREE.Mesh(new THREE.PlaneGeometry(w, WALL_H), wm);
      back.position.set(cx, F2 + WALL_H / 2, Z_BACK); upWallGroup.add(back);
      box(w, 0.9, 0.04, mat.trim, cx, F2 + 0.45, Z_BACK + 0.02, upWallGroup);
      box(w, 0.04, 0.06, mat.gold, cx, F2 + 0.92, Z_BACK + 0.04, upWallGroup);
      box(w, 0.08, 0.08, mat.gold, cx, F2 + WALL_H - 0.04, Z_BACK + 0.04, upWallGroup);
    }
    // side walls + partitions (same gothic stubs as downstairs)
    const upSideL = new THREE.Mesh(new THREE.PlaneGeometry(Z_FRONT - Z_BACK, WALL_H), new THREE.MeshLambertMaterial({ map: wallTex.bedroom }));
    upSideL.rotation.y = Math.PI / 2; upSideL.position.set(-14, F2 + WALL_H / 2, (Z_BACK + Z_FRONT) / 2); upGroup.add(upSideL);
    const upSideR = new THREE.Mesh(new THREE.PlaneGeometry(Z_FRONT - Z_BACK, WALL_H), new THREE.MeshLambertMaterial({ map: wallTex.ritual }));
    upSideR.rotation.y = -Math.PI / 2; upSideR.position.set(15, F2 + WALL_H / 2, (Z_BACK + Z_FRONT) / 2); upGroup.add(upSideR);
    for (const x of [-6, 4, 10]) {
      box(0.16, WALL_H, 3.4, mat.black, x, F2 + WALL_H / 2, Z_BACK + 1.7, upGroup);
      box(0.2, 0.08, 3.4, mat.gold, x, F2 + WALL_H - 0.04, Z_BACK + 1.7, upGroup);
      box(0.26, WALL_H, 0.26, mat.blackGloss, x, F2 + WALL_H / 2, Z_BACK + 3.4, upGroup);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 4), mat.gold);
      cap.position.set(x, F2 + WALL_H + 0.2, Z_BACK + 3.4); upGroup.add(cap);
    }
    // front balcony rail (low, so the dollhouse view stays open)
    for (let x = -13.8; x <= 14.8; x += 1.4) box(0.06, 0.5, 0.06, mat.darkWood, x, F2 + 0.25, Z_FRONT - 0.05, upGroup);
    box(29, 0.05, 0.05, mat.gold, 0.5, F2 + 0.5, Z_FRONT - 0.05, upGroup);
    // stairs: 12 steps from the living-room hall up to the landing
    const stairG = new THREE.Group(); scene.add(stairG);
    for (let i = 0; i < 12; i++) {
      const sx = 3.4 - i * 0.32, sy = (i + 1) * (F2 / 12);
      box(0.34, 0.07, 1.15, mat.darkWood, sx, sy - 0.035, HALL_Z, stairG);
      box(0.34, sy, 0.06, mat.black, sx, sy / 2, HALL_Z - 0.55, stairG); // riser shadow board
    }
    const rail = box(4.4, 0.05, 0.05, mat.gold, 1.35, F2 * 0.5 + 0.85, HALL_Z + 0.58, stairG);
    rail.rotation.z = Math.atan2(F2, 3.84);
    for (let i = 0; i < 6; i++) box(0.05, 0.85, 0.05, mat.darkWood, 3.3 - i * 0.75, (i * 0.75 / 3.84) * F2 + 0.42, HALL_Z + 0.58, stairG);
    // stairwell guard along the open edge upstairs
    for (let x = -0.3; x <= 3.4; x += 0.75) box(0.05, 0.55, 0.05, mat.darkWood, x, F2 + 0.27, 1.32, upGroup);
    box(3.9, 0.05, 0.05, mat.gold, 1.5, F2 + 0.55, 1.32, upGroup);
    tagged(stairG, "stairs");
    // ---- lounge: big couch, rug, coffee table, bookshelf, lamp
    const loungeG = new THREE.Group(); upGroup.add(loungeG);
    box(2.6, 0.42, 0.95, mat.velvet, -3.44, F2 + 0.21, -0.55, loungeG);
    // 2.4.92: a seat cushion (top F2+0.50) — she sat sunk into the
    // bare base top before, and her old spot was on the coffee table.
    box(2.4, 0.1, 0.8, mat.velvetRed, -3.44, F2 + 0.45, -0.55, loungeG);
    box(2.6, 0.55, 0.22, mat.velvet, -3.44, F2 + 0.6, -0.98, loungeG);
    box(0.24, 0.6, 0.95, mat.velvet, -4.62, F2 + 0.3, -0.55, loungeG);
    box(0.24, 0.6, 0.95, mat.velvet, -2.26, F2 + 0.3, -0.55, loungeG);
    box(0.6, 0.16, 0.5, mat.pillow, -4.0, F2 + 0.58, -0.6, loungeG);
    box(0.6, 0.16, 0.5, mat.velvetRed, -2.9, F2 + 0.58, -0.6, loungeG);
    const loungeRug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28), mat.rug);
    loungeRug.rotation.x = -Math.PI / 2; loungeRug.position.set(-1.2, F2 + 0.01, 0.2); loungeG.add(loungeRug);
    box(1.3, 0.08, 0.6, mat.darkWood, -3.44, F2 + 0.32, 0.55, loungeG);
    box(1.2, 0.3, 0.5, mat.black, -3.44, F2 + 0.15, 0.55, loungeG);
    box(2.2, 2.2, 0.3, mat.darkWood, 2.9, F2 + 1.1, -3.7, loungeG);
    for (let r2 = 0; r2 < 4; r2++) for (let b = 0; b < 6; b++) box(0.22, 0.34, 0.2, [mat.velvetRed, mat.purple, mat.gold, mat.wood][(r2 + b) % 4], 2.15 + b * 0.3, F2 + 0.45 + r2 * 0.5, -3.52, loungeG);
    cyl(0.05, 0.07, 1.5, mat.steel, 1.4, F2 + 0.75, -3.3, 10, loungeG);
    cyl(0.22, 0.3, 0.3, mat.velvetRed, 1.4, F2 + 1.6, -3.3, 14, loungeG);
    tagged(loungeG, "lounge_couch");
    // ---- wardrobe studio: racks of clothes, vanity, dress form
    const studioG = new THREE.Group(); upGroup.add(studioG);
    for (const rx of [-12.4, -10.6]) {
      cyl(0.03, 0.03, 1.5, mat.steel, rx - 0.8, F2 + 0.75, -3.2, 8, studioG);
      cyl(0.03, 0.03, 1.5, mat.steel, rx + 0.8, F2 + 0.75, -3.2, 8, studioG);
      const bar = cyl(0.025, 0.025, 1.7, mat.steel, rx, F2 + 1.48, -3.2, 8, studioG); bar.rotation.z = Math.PI / 2;
      for (let c2 = 0; c2 < 6; c2++) box(0.2, 0.75, 0.06, [mat.velvetRed, mat.purple, mat.black, mat.velvet, mat.gold, mat.plush][c2 % 6], rx - 0.65 + c2 * 0.26, F2 + 1.05, -3.2, studioG);
    }
    box(1.4, 0.08, 0.5, mat.darkWood, -7.6, F2 + 0.72, -3.4, studioG);
    box(1.1, 1.1, 0.06, mat.steel, -7.6, F2 + 1.5, -3.62, studioG);
    box(0.95, 0.95, 0.03, mat.glassDark, -7.6, F2 + 1.5, -3.58, studioG);
    box(0.5, 0.5, 0.45, mat.velvet, -7.6, F2 + 0.25, -2.9, studioG);
    const form = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.75, 14), mat.velvetRed);
    form.position.set(-9.8, F2 + 0.95, -1.4); studioG.add(form);
    cyl(0.03, 0.03, 0.6, mat.steel, -9.8, F2 + 0.3, -1.4, 8, studioG);
    cyl(0.2, 0.24, 0.04, mat.darkWood, -9.8, F2 + 0.02, -1.4, 12, studioG);
    tagged(studioG, "wardrobe_rack");
    // ---- nook: reading chair, daybed, plant, small shelf
    const nookG = new THREE.Group(); upGroup.add(nookG);
    box(0.85, 0.4, 0.8, mat.velvetRed, 8.7, F2 + 0.2, -2.55, nookG);
    box(0.85, 0.7, 0.18, mat.velvetRed, 8.7, F2 + 0.55, -2.9, nookG);
    // 2.4.92: a proper seat cushion (top F2+0.50) in place of the
    // loose pillow she used to sink into.
    box(0.7, 0.12, 0.65, mat.pillow, 8.7, F2 + 0.44, -2.55, nookG);
    // 2.4.92: Tony's floor cushion beside her chair (his reading
    // join used to sit him inside her chair).
    box(0.55, 0.12, 0.55, mat.velvet, 8.0, F2 + 0.06, -2.3, nookG);
    box(1.9, 0.35, 0.95, mat.sheet, 5.5, F2 + 0.32, -2.9, nookG);
    box(1.9, 0.5, 0.15, mat.darkWood, 5.5, F2 + 0.55, -3.35, nookG);
    box(0.55, 0.14, 0.4, mat.pillow, 4.85, F2 + 0.55, -2.9, nookG);
    box(1.7, 0.08, 0.85, mat.velvet, 5.6, F2 + 0.52, -2.85, nookG);
    cyl(0.16, 0.2, 0.3, mat.velvetRed, 9.4, F2 + 0.15, -0.6, 12, nookG);
    const plantTop = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), M(0x2a5a2a));
    plantTop.position.set(9.4, F2 + 0.6, -0.6); nookG.add(plantTop);
    tagged(nookG, "reading_chair");
    // ---- future addition: framed, outlined, clearly left clear
    const futG = new THREE.Group(); upGroup.add(futG);
    for (const [px, pz] of [[10.3, -3.7], [14.7, -3.7], [10.3, 3.1], [14.7, 3.1]]) box(0.14, 2.6, 0.14, mat.wood, px, F2 + 1.3, pz, futG);
    box(4.5, 0.05, 0.05, mat.gold, 12.5, F2 + 0.03, -3.7, futG);
    box(4.5, 0.05, 0.05, mat.gold, 12.5, F2 + 0.03, 3.1, futG);
    box(0.05, 0.05, 6.8, mat.gold, 10.3, F2 + 0.03, -0.3, futG);
    box(0.05, 0.05, 6.8, mat.gold, 14.7, F2 + 0.03, -0.3, futG);
    box(4.5, 0.08, 0.08, mat.wood, 12.5, F2 + 2.6, -3.7, futG);
    const futSignTex = canvasTex(512, 128, (g, w, h) => {
      g.fillStyle = "#1a0f15"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#b8902e"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = "#e8d8a8"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center";
      g.fillText("FUTURE ADDITION", w / 2, h / 2 + 16);
    });
    const futSign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: futSignTex }));
    futSign.position.set(12.5, F2 + 1.7, -3.6); futG.add(futSign);
    tagged(futG, "future_room");
    // 2.4.90: the cutaway fades this floor on its own materials
    // (cloned once here so downstairs pieces sharing mat.* never
    // fade with it), and every upstairs mesh is tagged so taps
    // skip the floor while it is faded out.
    const cloned = new Map();
    upGroup.traverse((c) => {
      if (!c.material) return;
      c.userData.floor2 = true;
      const mats = Array.isArray(c.material) ? c.material : [c.material];
      const out = mats.map((m) => {
        if (!cloned.has(m.uuid)) { const m2 = m.clone(); m2.transparent = true; cloned.set(m.uuid, m2); upFadeMats.push(m2); }
        return cloned.get(m.uuid);
      });
      c.material = Array.isArray(c.material) ? out : out[0];
    });
  }

  /* ------------ yard (2.4.6): lawn slab, koi pond, flower planters -------- */
  // 2.4.89: the yard grows — the main lawn widens and west/east
  // terraces open off it (gaps in the side fences), with a
  // terrace bench east and a framed future garden plot west.
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 4.8), new THREE.MeshLambertMaterial({ color: 0x1d2b18 }));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(7.0, 0.002, 5.8); scene.add(lawn);
  lawn.userData.tap = "floor"; tappables.push(lawn);
  box(2.6, 0.06, 4.8, mat.darkWood, 2.9, 0.03, 5.8);  // west terrace deck
  box(2.6, 0.06, 4.8, mat.darkWood, 11.1, 0.03, 5.8); // east terrace deck
  // future garden plot outline (west terrace, left clear on purpose)
  box(1.8, 0.04, 0.06, mat.gold, 2.9, 0.08, 4.3); box(1.8, 0.04, 0.06, mat.gold, 2.9, 0.08, 5.5);
  box(0.06, 0.04, 1.2, mat.gold, 2.0, 0.08, 4.9); box(0.06, 0.04, 1.2, mat.gold, 3.8, 0.08, 4.9);
  const terraceBenchG = new THREE.Group(); scene.add(terraceBenchG);
  box(1.4, 0.07, 0.45, mat.wood, 11.1, 0.47, 7.1, terraceBenchG);
  box(1.4, 0.5, 0.06, mat.wood, 11.1, 0.75, 7.3, terraceBenchG);
  for (const dx of [-0.6, 0.6]) box(0.08, 0.44, 0.4, mat.darkWood, 11.1 + dx, 0.25, 7.1, terraceBenchG);
  box(1.3, 0.06, 0.4, mat.velvet, 11.1, 0.50, 7.08, terraceBenchG); // 2.4.92: cushion top 0.53
  tagged(terraceBenchG, "terrace_bench");
  for (const [px, pz] of [[2.2, 7.4], [11.9, 4.2]]) {
    const planter = box(0.9, 0.28, 0.45, mat.darkWood, px, 0.17, pz);
    planter.userData.tap = "flowers"; tappables.push(planter);
    for (let i = 0; i < 4; i++) {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshLambertMaterial({ color: [0xff7ab8, 0xb04bff, 0xffffff, 0xff5a7a][i % 4] }));
      bloom.position.set(px - 0.3 + i * 0.2, 0.42, pz); scene.add(bloom);
      bloom.userData.tap = "flowers"; tappables.push(bloom);
    }
  }
  const pondWater = cyl(1.15, 1.15, 0.1, new THREE.MeshLambertMaterial({ color: 0x1d4a6e }), 8.2, 0.05, 5.9, 24);
  pondWater.userData.tap = "pond"; tappables.push(pondWater);
  const pondRim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 8, 28), mat.steel);
  pondRim.rotation.x = Math.PI / 2; pondRim.position.set(8.2, 0.1, 5.9); scene.add(pondRim);
  pondRim.userData.tap = "pond"; tappables.push(pondRim);
  const koi = [];
  const koiCols = [0xff7a2a, 0xffd27a, 0xff9a5a];
  for (let i = 0; i < 3; i++) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshLambertMaterial({ color: koiCols[i] }));
    k.scale.set(1.6, 0.5, 0.8); k.position.set(8.2, 0.11, 5.9); scene.add(k);
    k.userData.tap = "pond"; tappables.push(k);
    koi.push({ mesh: k, r: 0.45 + i * 0.2, speed: 0.25 + i * 0.08, phase: i * 2.1 });
  }
  const flowerCols = [0xff7ab8, 0xb04bff, 0xffffff, 0xff5a7a, 0xd9a0ff];
  for (const [px, pz] of [[5.3, 4.7], [5.3, 6.5]]) {
    const planter = box(1.1, 0.28, 0.5, mat.darkWood, px, 0.14, pz);
    planter.userData.tap = "flowers"; tappables.push(planter);
    for (let i = 0; i < 5; i++) {
      const fx = px - 0.4 + i * 0.2, fz = pz + (i % 2 ? 0.12 : -0.12);
      const stem = cyl(0.015, 0.015, 0.3, new THREE.MeshLambertMaterial({ color: 0x2a5a2a }), fx, 0.42, fz, 6);
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshLambertMaterial({ color: flowerCols[i] }));
      bloom.position.set(fx, 0.6, fz); scene.add(bloom);
      bloom.userData.tap = "flowers"; tappables.push(bloom);
      stem.userData.tap = "flowers"; tappables.push(stem);
    }
  }

  /* ------------ yard, a real outdoor room (2.4.7) ----------------
     The yard is a place you go, not scenery: a fence with a gate from the
     kitchen, a bench, sakura trees with drifting petals, a bamboo grove,
     and a hammock strung between the sakura trees. */
  // Fence around the yard (low rails + posts), gate gap at x 6.2..7.1.
  function fencePost(x, z) { const p = box(0.09, 0.85, 0.09, mat.darkWood, x, 0.42, z); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), mat.gold); cap.position.set(x, 0.92, z); scene.add(cap); return p; }
  function fenceRail(x0, x1, z, y) { return box(x1 - x0, 0.07, 0.05, mat.darkWood, (x0 + x1) / 2, y, z); }
  function fenceRailZ(x, z0, z1, y) { return box(0.05, 0.07, z1 - z0, mat.darkWood, x, y, (z0 + z1) / 2); }
  for (let x = 4.3; x <= 9.8; x += 1.1) fencePost(x, 8.2);
  // South fence rails leave a gate gap at x 6.2..7.1 (2.4.20) — the way
  // through to the skate park, lined up with the kitchen gate.
  fenceRail(4.2, 6.2, 8.2, 0.35); fenceRail(4.2, 6.2, 8.2, 0.65);
  fenceRail(7.1, 9.8, 8.2, 0.35); fenceRail(7.1, 9.8, 8.2, 0.65);
  // The park gate: two posts with pointed caps + an arched top rail, tappable.
  const parkGateG = new THREE.Group(); scene.add(parkGateG);
  fencePost(6.2, 8.2); fencePost(7.1, 8.2);
  const parkGateArch = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 8, 20, Math.PI), mat.gold);
  parkGateArch.position.set(6.65, 0.85, 8.2); parkGateG.add(parkGateArch);
  const parkGateBar = box(0.9, 0.05, 0.05, mat.darkWood, 6.65, 0.55, 8.2, parkGateG);
  tagged(parkGateG, "parkgate");
  for (let z = 3.6; z <= 8.2; z += 1.15) { fencePost(4.2, z); fencePost(9.8, z); }
  // 2.4.89: side fences leave terrace gate gaps (z 5.2..6.4) into
  // the new west/east terraces; outer rails close the terraces.
  fenceRailZ(4.2, 3.4, 5.2, 0.35); fenceRailZ(4.2, 3.4, 5.2, 0.65);
  fenceRailZ(4.2, 6.4, 8.2, 0.35); fenceRailZ(4.2, 6.4, 8.2, 0.65);
  fenceRailZ(9.8, 3.4, 5.2, 0.35); fenceRailZ(9.8, 3.4, 5.2, 0.65);
  fenceRailZ(9.8, 6.4, 8.2, 0.35); fenceRailZ(9.8, 6.4, 8.2, 0.65);
  for (let z = 3.6; z <= 8.2; z += 1.15) { fencePost(1.6, z); fencePost(12.4, z); }
  fenceRailZ(1.6, 3.4, 8.2, 0.35); fenceRailZ(1.6, 3.4, 8.2, 0.65);
  fenceRailZ(12.4, 3.4, 8.2, 0.35); fenceRailZ(12.4, 3.4, 8.2, 0.65);
  fenceRail(1.6, 4.2, 8.2, 0.35); fenceRail(1.6, 4.2, 8.2, 0.65);
  fenceRail(9.8, 12.4, 8.2, 0.35); fenceRail(9.8, 12.4, 8.2, 0.65);
  fenceRail(4.2, 6.2, 3.4, 0.35); fenceRail(4.2, 6.2, 3.4, 0.65);
  fenceRail(7.1, 9.8, 3.4, 0.35); fenceRail(7.1, 9.8, 3.4, 0.65);
  // The gate: two posts with pointed caps + an arched top rail, tappable.
  const gateG = new THREE.Group(); scene.add(gateG);
  fencePost(6.2, 3.4); fencePost(7.1, 3.4);
  const gateArch = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 8, 20, Math.PI), mat.gold);
  gateArch.position.set(6.65, 0.85, 3.4); gateG.add(gateArch);
  const gateBar = box(0.9, 0.05, 0.05, mat.darkWood, 6.65, 0.55, 3.4, gateG);
  tagged(gateG, "gate");
  // Bench to sit together, facing the pond.
  const benchG = new THREE.Group(); scene.add(benchG);
  box(1.4, 0.07, 0.45, mat.wood, 5.0, 0.44, 7.1, benchG);
  box(1.4, 0.5, 0.06, mat.wood, 5.0, 0.72, 7.3, benchG);
  for (const dx of [-0.6, 0.6]) box(0.08, 0.44, 0.4, mat.darkWood, 5.0 + dx, 0.22, 7.1, benchG);
  const benchCushion = box(1.3, 0.06, 0.4, mat.velvetRed, 5.0, 0.47, 7.08, benchG); // 2.4.92: cushion top 0.50
  tagged(benchG, "bench");
  // Sakura trees by the koi pond — pink blossoms, petals drifting down.
  // 2.4.40: the canopy is smaller and lower than it was, and the west
  // tree moved a step west. The old canopy (up to y 2.9, reaching 0.75
  // out from the trunk) sat right on the follow camera's sight line —
  // the camera trails about 4.4 behind her at y 3.8 looking down at her
  // head, so a tree between her and the camera filled the centre of the
  // view (the sakura and bamboo spots were the worst). The new canopy
  // tops out near y 2.1, so the sight line passes over it, and the west
  // tree clears the gate path too. The hammock still hangs between them.
  const petals = [];
  function sakuraTree(x, z) {
    const g = new THREE.Group(); scene.add(g);
    cyl(0.09, 0.15, 1.7, mat.darkWood, x, 0.85, z, 8, g);
    const pinks = [0xff9ec4, 0xffb8d0, 0xff8fb8];
    const blobs = [[0, 1.7, 0, 0.48], [0.3, 1.5, 0.12, 0.36], [-0.3, 1.55, -0.1, 0.38], [0.05, 1.85, -0.05, 0.34]];
    blobs.forEach(([dx, dy, dz, r], i) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshLambertMaterial({ color: pinks[i % 3] }));
      b.position.set(x + dx, dy, z + dz); b.scale.y = 0.75; g.add(b);
    });
    tagged(g, "sakura");
    return g;
  }
  sakuraTree(9.6, 6.9); sakuraTree(5.7, 7.2);
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xffb8d0, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  for (let i = 0; i < 36; i++) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.05, 6), petalMat);
    p.position.set(5 + Math.random() * 5, 0.2 + Math.random() * 2.6, 5.2 + Math.random() * 2.8);
    p.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    scene.add(p);
    petals.push({ mesh: p, speed: 0.25 + Math.random() * 0.3, phase: Math.random() * 6 });
  }
  // Bamboo grove near the pond and sakura — stalks swaying.
  const bambooStalks = [];
  const bambooG = new THREE.Group(); scene.add(bambooG);
  const bambooMat = new THREE.MeshLambertMaterial({ color: 0x4a7a3a });
  const bambooLeaf = new THREE.MeshLambertMaterial({ color: 0x5a8a4a });
  for (let i = 0; i < 7; i++) {
    const bx = 9.45 + (i % 3) * 0.18, bz = 4.2 + Math.floor(i / 3) * 0.55 + (i % 2) * 0.12;
    const h = 1.8 + (i % 3) * 0.35;
    const stalk = cyl(0.028, 0.04, h, bambooMat, bx, h / 2, bz, 6, bambooG);
    const base = (Math.random() - 0.5) * 0.06;
    stalk.rotation.z = base;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.35, 5), bambooLeaf);
    leaf.position.set(bx + 0.06, h + 0.1, bz); bambooG.add(leaf);
    bambooStalks.push({ mesh: stalk, base, phase: i * 1.3 });
  }
  tagged(bambooG, "bamboo");
  // Hammock strung between the sakura trees — somewhere to relax together.
  const hammockGroup = new THREE.Group(); scene.add(hammockGroup);
  const hammockTex = canvasTex(128, 64, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#7a1e3a" : "#e8d5c8"; g.fillRect(i * 16, 0, 16, h); }
  });
  const clothGeo = new THREE.PlaneGeometry(1.9, 0.65, 12, 1);
  const cpos = clothGeo.attributes.position;
  for (let i = 0; i < cpos.count; i++) {
    const u = (cpos.getX(i) + 0.95) / 1.9;
    cpos.setZ(i, -0.16 * Math.sin(u * Math.PI));
  }
  clothGeo.computeVertexNormals();
  const hammockCloth = new THREE.Mesh(clothGeo, new THREE.MeshLambertMaterial({ map: hammockTex, side: THREE.DoubleSide }));
  hammockCloth.rotation.x = -Math.PI / 2; hammockCloth.position.set(7.8, 0.62, 7.0);
  hammockGroup.add(hammockCloth);
  for (const s of [-1, 1]) {
    const rope = cyl(0.015, 0.015, 0.55, new THREE.MeshLambertMaterial({ color: 0xc8b090 }), 7.8 + s * 1.05, 0.78, 7.0, 6, hammockGroup);
    rope.rotation.z = s * 1.1;
  }
  tagged(hammockGroup, "hammock");

  /* ------------ skate park (2.4.20): a real place in her world -------
     South of the yard fence, through the park gate: concrete, a half
     pipe, a bowl, grind rails, a ledge, wedge ramps and a funbox. Not a
     side game — a room of her world, in the same 3D style as the
     apartment. The avatars ride it (see the skate session below); the
     geometry here is all rideable shapes, not scenery. */
  const concreteTex = canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#3a3a40"; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)";
      g.fillRect(Math.random() * w, Math.random() * w, 2, 2);
    }
    g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 128); g.lineTo(w, 128); g.stroke();
    g.beginPath(); g.moveTo(128, 0); g.lineTo(128, w); g.stroke();
  }, [2, 2]);
  const parkSlab = new THREE.Mesh(new THREE.PlaneGeometry(8, 9.2), new THREE.MeshLambertMaterial({ map: concreteTex }));
  parkSlab.rotation.x = -Math.PI / 2; parkSlab.position.set(7, 0.003, 12.8); scene.add(parkSlab);
  parkSlab.userData.tap = "floor"; tappables.push(parkSlab);
  // Fence around the park (east, west, south sides; the north side is the
  // yard fence with the park gate in it).
  for (let z = 8.6; z <= 17.2; z += 1.15) { fencePost(3.2, z); fencePost(10.8, z); }
  fenceRailZ(3.2, 8.2, 17.2, 0.35); fenceRailZ(3.2, 8.2, 17.2, 0.65);
  fenceRailZ(10.8, 8.2, 17.2, 0.35); fenceRailZ(10.8, 8.2, 17.2, 0.65);
  for (let x = 3.5; x <= 10.6; x += 1.15) fencePost(x, 17.2);
  fenceRail(3.2, 10.8, 17.2, 0.35); fenceRail(3.2, 10.8, 17.2, 0.65);
  // The sign over the gate — goth pink on black, so you know where you are.
  const signTex = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = "#0d0a10"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b8902e"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#ff7ab8"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("SKATE PARK", w / 2, h / 2 + 2);
  });
  const parkSign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshLambertMaterial({ map: signTex }));
  parkSign.position.set(6.65, 1.7, 8.35); scene.add(parkSign);
  for (const sx of [5.6, 7.7]) box(0.08, 1.7, 0.08, mat.darkWood, sx, 0.85, 8.35);
  tagged(parkSign, "parksign");
  // Half pipe (2.4.20): two quarter-pipe curves facing each other across a
  // flat bottom, lips at z 13.4 and 16.6, flat bottom z 14.6..15.4. Each
  // quarter pipe is an extruded quarter-circle band (radius 1.2, 0.1 thick,
  // 2.6 wide), rotated so the curve rises in the vertical plane.
  function quarterPipe(R, width) {
    const s = new THREE.Shape();
    s.absarc(0, 0, R, 0, Math.PI / 2, false);
    s.absarc(0, 0, R - 0.1, Math.PI / 2, 0, true);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: false });
  }
  const pipeMat = new THREE.MeshLambertMaterial({ color: 0x4a4a52 });
  const pipeMat2 = new THREE.MeshLambertMaterial({ color: 0x42424a });
  const northPipe = new THREE.Mesh(quarterPipe(1.2, 2.6), pipeMat);
  northPipe.rotation.y = -Math.PI / 2; // tall lip at z 13.4, sloping down to 14.6
  northPipe.position.set(5.9, 0, 13.4); scene.add(northPipe);
  const southPipe = new THREE.Mesh(quarterPipe(1.2, 2.6), pipeMat2);
  southPipe.rotation.y = Math.PI / 2; // tall lip at z 16.6, sloping down to 15.4
  southPipe.position.set(3.3, 0, 16.6); scene.add(southPipe);
  const pipeBottom = box(2.6, 0.06, 0.8, new THREE.MeshLambertMaterial({ color: 0x33333a }), 4.6, 0.03, 15.0);
  // Coping rails along both lips + decks to stand on behind them.
  for (const cz of [13.4, 16.6]) {
    const coping = cyl(0.05, 0.05, 2.6, mat.steel, 4.6, 1.2, cz, 10);
    coping.rotation.z = Math.PI / 2;
  }
  box(2.6, 0.1, 0.9, new THREE.MeshLambertMaterial({ color: 0x3a3a40 }), 4.6, 1.25, 12.95);
  box(2.6, 0.1, 0.9, new THREE.MeshLambertMaterial({ color: 0x3a3a40 }), 4.6, 1.25, 17.05);
  const halfpipeG = new THREE.Group(); scene.add(halfpipeG);
  halfpipeG.add(northPipe); halfpipeG.add(southPipe); halfpipeG.add(pipeBottom);
  tagged(halfpipeG, "halfpipe");
  glowSprite(0xb04bff, 1.6, 4.6, 1.4, 15.0, null, 0.35);
  // The bowl: a rim ring, a low centre disc, and a sloped inner wall.
  const bowlG = new THREE.Group(); scene.add(bowlG);
  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.1, 8, 28), mat.steel);
  bowlRim.rotation.x = Math.PI / 2; bowlRim.position.set(9.3, 0.22, 15.0); bowlG.add(bowlRim);
  const bowlWall = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.85, 0.25, 24, 1, true), new THREE.MeshLambertMaterial({ color: 0x4a4a52, side: THREE.DoubleSide }));
  bowlWall.position.set(9.3, 0.12, 15.0); bowlG.add(bowlWall);
  const bowlFloor = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), new THREE.MeshLambertMaterial({ color: 0x2e2e34 }));
  bowlFloor.rotation.x = -Math.PI / 2; bowlFloor.position.set(9.3, 0.005, 15.0); bowlG.add(bowlFloor);
  tagged(bowlG, "bowl");
  glowSprite(0xff3a5a, 1.4, 9.3, 0.8, 15.0, null, 0.3);
  // Grind rails: rail A (the trick rail — the grind trick rides it) runs
  // along x at z 13.2; rail B runs along z at x 9.6.
  function grindRail(x, z, alongX, len) {
    const g = new THREE.Group(); scene.add(g);
    const bar = cyl(0.04, 0.04, len, mat.steel, x, 0.55, z, 10, g);
    if (alongX) bar.rotation.z = Math.PI / 2; else bar.rotation.x = Math.PI / 2;
    const off = len / 2 - 0.3;
    for (const s of [-1, 1]) {
      if (alongX) cyl(0.03, 0.03, 0.55, mat.darkWood, x + s * off, 0.27, z, 8, g);
      else cyl(0.03, 0.03, 0.55, mat.darkWood, x, 0.27, z + s * off, 8, g);
    }
    return g;
  }
  const railAG = grindRail(6.0, 13.2, true, 2.8);
  tagged(railAG, "rail");
  grindRail(9.6, 12.25, false, 2.5);
  // Ledge + funbox + wedge ramps.
  const ledgeG = new THREE.Group(); scene.add(ledgeG);
  box(2.4, 0.45, 0.6, new THREE.MeshLambertMaterial({ color: 0x4a4a52 }), 5.0, 0.225, 10.8, ledgeG);
  box(2.4, 0.05, 0.08, mat.steel, 5.0, 0.47, 10.52, ledgeG);
  tagged(ledgeG, "ledge");
  box(1.8, 0.5, 1.8, new THREE.MeshLambertMaterial({ color: 0x3f3f46 }), 7.0, 0.25, 10.6);
  function wedgeRamp(w, d, h) {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(d, 0); s.lineTo(d, h); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  }
  const rampMat = new THREE.MeshLambertMaterial({ color: 0x4a4a52 });
  const ramp1 = new THREE.Mesh(wedgeRamp(1.6, 1.4, 0.7), rampMat);
  ramp1.rotation.y = Math.PI / 2; // high edge faces north, low edge south
  ramp1.position.set(8.6, 0, 9.6); scene.add(ramp1);
  const ramp2 = new THREE.Mesh(wedgeRamp(1.6, 1.4, 0.7), rampMat);
  ramp2.rotation.y = -Math.PI / 2; // high edge faces south, low edge north
  ramp2.position.set(4.8, 0, 11.6); scene.add(ramp2);
  const rampG = new THREE.Group(); scene.add(rampG);
  rampG.add(ramp1); rampG.add(ramp2);
  tagged(rampG, "ramp");
  // A skull on a post by the south fence — goth park, obviously.
  const parkSkullG = new THREE.Group(); scene.add(parkSkullG);
  cyl(0.05, 0.06, 1.0, mat.darkWood, 10.4, 0.5, 16.6, 8, parkSkullG);
  const skullBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat.skull);
  skullBall.position.set(10.4, 1.12, 16.6); parkSkullG.add(skullBall);
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat.black);
    eye.position.set(10.4 + ex, 1.14, 16.75); parkSkullG.add(eye);
  }
  tagged(parkSkullG, "parkskull");

  /* ------------ Builder World field (2.4.22): the open ground south of
     the park — dark stone, low fences, a gate in the park's south fence
     and a sign over it. This is where shapes get built; the field floor
     is tappable like the park slab, and the gate walks everyone down
     here. Her world, in memory of the world taken from Emmi. */
  const builderSlab = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), new THREE.MeshLambertMaterial({ color: 0x241f28 }));
  builderSlab.rotation.x = -Math.PI / 2; builderSlab.position.set(7, 0.004, 22); scene.add(builderSlab);
  builderSlab.userData.tap = "floor"; tappables.push(builderSlab);
  // Low fence on the east, west and south sides (the north side is the
  // park fence with the builder gate in it).
  for (let z = 18.0; z <= 26.2; z += 1.15) { fencePost(2.2, z); fencePost(11.8, z); }
  fenceRailZ(2.2, 17.6, 26.4, 0.35); fenceRailZ(2.2, 17.6, 26.4, 0.65);
  fenceRailZ(11.8, 17.6, 26.4, 0.35); fenceRailZ(11.8, 17.6, 26.4, 0.65);
  for (let x = 2.5; x <= 11.6; x += 1.15) { if (x < 6.2 || x > 7.8) fencePost(x, 26.4); } // 2.4.79: gap = beach gate
  fenceRail(2.2, 6.3, 26.4, 0.35); fenceRail(2.2, 6.3, 26.4, 0.65);
  fenceRail(7.7, 11.8, 26.4, 0.35); fenceRail(7.7, 11.8, 26.4, 0.65);
  // The builder gate: two tall posts with pointed caps + an arched top
  // rail in the park's south fence, lined up with the park gate.
  const builderGateG = new THREE.Group(); scene.add(builderGateG);
  for (const px of [6.3, 7.7]) {
    box(0.12, 1.3, 0.12, mat.darkWood, px, 0.65, 17.2, builderGateG);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 4), mat.gold);
    cap.position.set(px, 1.42, 17.2); builderGateG.add(cap);
  }
  const builderGateArch = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 8, 20, Math.PI), mat.gold);
  builderGateArch.position.set(7.0, 1.3, 17.2); builderGateG.add(builderGateArch);
  tagged(builderGateG, "buildergate");
  // The sign over the gate — goth violet on black, like the park sign.
  const builderSignTex = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = "#0d0a10"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b8902e"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#b04bff"; g.font = "bold 52px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("BUILDER WORLD", w / 2, h / 2 + 2);
  });
  const builderSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshLambertMaterial({ map: builderSignTex }));
  builderSign.position.set(7.0, 2.1, 17.35); scene.add(builderSign);
  for (const sx of [5.8, 8.2]) box(0.08, 2.1, 0.08, mat.darkWood, sx, 1.05, 17.35);
  tagged(builderSign, "buildersign");
  // Violet corner torches so the field reads at night, and a skull on a
  // post by the south fence — goth field, obviously.
  for (const [tx, tz] of [[2.6, 18.2], [11.4, 18.2], [2.6, 25.8], [11.4, 25.8]]) {
    cyl(0.05, 0.06, 1.0, mat.darkWood, tx, 0.5, tz, 8);
    glowSprite(0xb04bff, 0.9, tx, 1.15, tz, null, 0.5);
  }
  const builderSkullG = new THREE.Group(); scene.add(builderSkullG);
  cyl(0.05, 0.06, 1.0, mat.darkWood, 3.0, 0.5, 25.8, 8, builderSkullG);
  const bSkullBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat.skull);
  bSkullBall.position.set(3.0, 1.12, 25.8); builderSkullG.add(bSkullBall);
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat.black);
    eye.position.set(3.0 + ex, 1.14, 25.65); builderSkullG.add(eye);
  }
  tagged(builderSkullG, "builderskull");

  /* ------------ Beach & Pool (2.4.79): her place to swim, sunbathe
     and surf — sand, a pool, the ocean with rolling foam waves, a
     black umbrella, towels, surfboards and a sign, south of the
     Builder World through the gate in its fence. Same 3D style. */
  const beachGateG = new THREE.Group(); scene.add(beachGateG);
  for (const px of [6.3, 7.7]) {
    box(0.12, 1.3, 0.12, mat.darkWood, px, 0.65, 26.4, beachGateG);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 4), mat.gold);
    cap.position.set(px, 1.42, 26.4); beachGateG.add(cap);
  }
  const beachGateArch = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 8, 20, Math.PI), mat.gold);
  beachGateArch.position.set(7.0, 1.3, 26.4); beachGateG.add(beachGateArch);
  tagged(beachGateG, "beachgate");
  const sandTex = canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#c9b18c"; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = Math.random() < 0.5 ? "rgba(255,240,210,0.25)" : "rgba(120,90,50,0.18)";
      g.fillRect(Math.random() * w, Math.random() * w, 2, 2);
    }
  }, [4, 4]);
  const sandSlab = new THREE.Mesh(new THREE.PlaneGeometry(10, 6.4), new THREE.MeshLambertMaterial({ map: sandTex }));
  sandSlab.rotation.x = -Math.PI / 2; sandSlab.position.set(7, 0.004, 29.6); scene.add(sandSlab);
  sandSlab.userData.tap = "floor"; tappables.push(sandSlab);
  // The ocean: deep teal plane + three foam wave strips that roll in
  // toward the shore in the tick (beachFx below).
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.6),
    new THREE.MeshLambertMaterial({ color: 0x14586e, transparent: true, opacity: 0.92 }));
  ocean.rotation.x = -Math.PI / 2; ocean.position.set(7, 0.03, 34.4); scene.add(ocean);
  ocean.userData.tap = "floor"; tappables.push(ocean);
  tagged(ocean, "ocean");
  const beachFx = { foam: [], poolWater: null };
  for (let i = 0; i < 3; i++) {
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.55, depthWrite: false }));
    foam.rotation.x = -Math.PI / 2; foam.position.set(7, 0.045, 33 + i * 1.1); scene.add(foam);
    beachFx.foam.push({ mesh: foam, phase: i / 3 });
  }
  // The pool: stone deck, tiled basin, water, ladder rails.
  const poolG = new THREE.Group(); scene.add(poolG);
  box(3.0, 0.18, 3.4, new THREE.MeshLambertMaterial({ color: 0x8a8296 }), 3.9, 0.09, 29.9, poolG);
  box(2.5, 0.2, 2.9, new THREE.MeshLambertMaterial({ color: 0x2a6a8a }), 3.9, 0.12, 29.9, poolG);
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.8),
    new THREE.MeshLambertMaterial({ color: 0x3aa8c8, transparent: true, opacity: 0.85 }));
  poolWater.rotation.x = -Math.PI / 2; poolWater.position.set(3.9, 0.24, 29.9); poolG.add(poolWater);
  beachFx.poolWater = poolWater;
  for (const lx of [3.15, 3.45]) {
    const rail = cyl(0.025, 0.025, 0.7, mat.steel, lx, 0.45, 28.55, 8, poolG);
    rail.rotation.x = 0.25;
  }
  tagged(poolG, "pool");
  // Black beach umbrella + two towels (hers pink-black, his black).
  const umbG = new THREE.Group(); scene.add(umbG);
  const umbPole = cyl(0.03, 0.03, 1.9, mat.darkWood, 6.6, 0.95, 30.2, 8, umbG);
  umbPole.rotation.z = 0.12;
  const umbTop = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.42, 10),
    new THREE.MeshLambertMaterial({ color: 0x16121c, side: THREE.DoubleSide }));
  umbTop.position.set(6.48, 1.95, 30.2); umbTop.rotation.z = 0.12; umbG.add(umbTop);
  const umbTrim = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.025, 6, 24),
    new THREE.MeshLambertMaterial({ color: 0xff4fa8 }));
  umbTrim.rotation.x = Math.PI / 2; umbTrim.position.set(6.48, 1.76, 30.2); umbG.add(umbTrim);
  tagged(umbG, "umbrella");
  const towelHers = box(0.85, 0.03, 1.9, new THREE.MeshLambertMaterial({ color: 0x8a0f2e }), 5.7, 0.03, 30.7);
  tagged(towelHers, "towel");
  const towelHis = box(0.85, 0.03, 1.9, new THREE.MeshLambertMaterial({ color: 0x1a1a22 }), 6.75, 0.03, 30.7);
  tagged(towelHis, "towel");
  // Surfboards leaning by the sign — hers pink-black, his black-red.
  function surfboardMesh(color, accent) {
    const g = new THREE.Group();
    const board = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10),
      new THREE.MeshLambertMaterial({ color }));
    board.scale.set(0.42, 2.1, 0.09); g.add(board);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.7, 0.02),
      new THREE.MeshLambertMaterial({ color: accent }));
    stripe.position.z = 0.045; g.add(stripe);
    return g;
  }
  const boardHers = surfboardMesh(0xff4fa8, 0x16121c);
  boardHers.position.set(8.9, 1.0, 27.3); boardHers.rotation.z = 0.16; scene.add(boardHers);
  tagged(boardHers, "surfboard");
  const boardHis = surfboardMesh(0x16121c, 0xc01535);
  boardHis.position.set(9.45, 1.0, 27.3); boardHis.rotation.z = -0.13; scene.add(boardHis);
  tagged(boardHis, "surfboard");
  // The sign over the gate — beach teal on black, like the others.
  const beachSignTex = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = "#0d0a10"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b8902e"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#3fd8c8"; g.font = "bold 56px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("BEACH & POOL", w / 2, h / 2 + 2);
  });
  const beachSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshLambertMaterial({ map: beachSignTex }));
  beachSign.position.set(7.0, 2.1, 26.55); scene.add(beachSign);
  for (const sx of [5.8, 8.2]) box(0.08, 2.1, 0.08, mat.darkWood, sx, 1.05, 26.55);
  tagged(beachSign, "beachsign");
  // Palm-ish goth trees + a skull on a post, so it reads as her beach.
  for (const [tx, tz] of [[2.7, 31.8], [11.3, 31.8], [11.3, 27.6]]) {
    const trunk = cyl(0.07, 0.1, 2.2, mat.darkWood, tx, 1.1, tz, 8);
    trunk.rotation.z = tx < 7 ? 0.14 : -0.14;
    for (let i = 0; i < 5; i++) {
      const frond = box(1.15, 0.03, 0.22, new THREE.MeshLambertMaterial({ color: 0x1e4a34 }),
        tx + Math.cos(i / 5 * Math.PI * 2) * 0.5, 2.3, tz + Math.sin(i / 5 * Math.PI * 2) * 0.5);
      frond.rotation.y = -i / 5 * Math.PI * 2; frond.rotation.z = 0.35;
    }
  }
  const beachSkullG = new THREE.Group(); scene.add(beachSkullG);
  cyl(0.05, 0.06, 1.0, mat.darkWood, 2.8, 0.5, 27.4, 8, beachSkullG);
  const beachSkull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat.skull);
  beachSkull.position.set(2.8, 1.12, 27.4); beachSkullG.add(beachSkull);
  tagged(beachSkullG, "beachskull");


  /* Beach chill (2.4.80): her little barista bar, the 420 smoking
     section, and stargazing towels — peaceful together time,
     listening to the ocean, watching the stars. */
  const baristaG = new THREE.Group(); scene.add(baristaG);
  box(2.2, 1.02, 0.55, mat.darkWood, 10.4, 0.51, 28.35, baristaG);            // counter
  box(2.35, 0.07, 0.68, new THREE.MeshLambertMaterial({ color: 0x3a2430 }), 10.4, 1.06, 28.35, baristaG);
  box(2.2, 0.16, 0.5, new THREE.MeshLambertMaterial({ color: 0xc01535 }), 10.4, 0.88, 28.08, baristaG); // red stripe
  // Espresso machine: body, boiler top, portafilter, steam wand, cups.
  box(0.62, 0.42, 0.42, mat.steel, 9.85, 1.3, 28.35, baristaG);
  box(0.5, 0.1, 0.34, new THREE.MeshLambertMaterial({ color: 0x1a1a22 }), 9.85, 1.56, 28.35, baristaG);
  cyl(0.045, 0.045, 0.12, mat.gold, 9.72, 1.14, 28.52, 8, baristaG);
  const steamWand = cyl(0.014, 0.014, 0.3, mat.steel, 10.18, 1.22, 28.5, 6, baristaG);
  steamWand.rotation.z = 0.5;
  for (const cx of [10.55, 10.78, 11.01]) {
    cyl(0.055, 0.04, 0.09, new THREE.MeshLambertMaterial({ color: 0xf2ead8 }), cx, 1.14, 28.3, 10, baristaG);
    cyl(0.045, 0.045, 0.012, new THREE.MeshLambertMaterial({ color: 0x3a2415 }), cx, 1.19, 28.3, 10, baristaG);
  }
  // Pastry dome + syrup bottles.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.35 }));
  dome.position.set(10.95, 1.1, 28.5); baristaG.add(dome);
  cyl(0.13, 0.13, 0.05, new THREE.MeshLambertMaterial({ color: 0xd8a860 }), 10.95, 1.12, 28.5, 10, baristaG);
  [0xc01535, 0x7a2ea0, 0x2e7a4a].forEach((c, i) => {
    cyl(0.035, 0.035, 0.22, new THREE.MeshLambertMaterial({ color: c }), 9.45 + i * 0.11, 1.2, 28.2, 8, baristaG);
  });
  // Menu board + sign, stools in front, string-light glow.
  const menuTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#14101a"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b8902e"; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#ff8fc0"; g.font = "bold 34px sans-serif"; g.textAlign = "center";
    g.fillText("BARISTA BAR", w / 2, 48);
    g.fillStyle = "#f2ead8"; g.font = "24px sans-serif";
    ["midnight latte", "vampire mocha", "moonlight cappuccino", "iced grave coffee", "her special ♥"].forEach((t, i) =>
      g.fillText(t, w / 2, 96 + i * 34));
  });
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshLambertMaterial({ map: menuTex }));
  menu.position.set(10.4, 1.85, 28.02); baristaG.add(menu);
  for (const px of [9.45, 11.35]) box(0.07, 2.3, 0.07, mat.darkWood, px, 1.15, 28.05, baristaG);
  box(2.1, 0.07, 0.07, mat.darkWood, 10.4, 2.32, 28.05, baristaG);
  for (let i = 0; i < 7; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff4fa8 : 0xffd98a }));
    bulb.position.set(9.55 + i * 0.29, 2.24 - Math.sin(i / 6 * Math.PI) * 0.09, 28.05); baristaG.add(bulb);
  }
  for (const sx of [9.9, 10.9]) {
    cyl(0.19, 0.19, 0.06, new THREE.MeshLambertMaterial({ color: 0x8a0f2e }), sx, 0.62, 29.05, 12, baristaG);
    cyl(0.035, 0.035, 0.6, mat.darkWood, sx, 0.3, 29.05, 8, baristaG);
    // 2.4.92: foot ring at her dangling sole height (0.22)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 8, 24), mat.darkWood);
    ring.rotation.x = Math.PI / 2; ring.position.set(sx, 0.22, 29.05); baristaG.add(ring);
  }
  tagged(baristaG, "baristabar");
  // 420 smoking section: two lounge chairs, side table, leaf sign.
  const smokeG = new THREE.Group(); scene.add(smokeG);
  function loungeChair(x, z, color) {
    const g = new THREE.Group(); g.position.set(x, 0, z); smokeG.add(g);
    // 2.4.92: seat raised so her butt rests on it (top ~0.445 at
    // the front edge where she perches) instead of sinking through.
    const seat = box(0.62, 0.09, 1.05, new THREE.MeshLambertMaterial({ color }), 0, 0.40, 0.12, g);
    seat.rotation.x = -0.1;
    const back = box(0.62, 0.85, 0.09, new THREE.MeshLambertMaterial({ color }), 0, 0.76, -0.48, g);
    back.rotation.x = -0.42;
    for (const lx of [-0.26, 0.26]) box(0.06, 0.42, 0.06, mat.darkWood, lx, 0.21, 0.55, g);
    for (const lx of [-0.26, 0.26]) box(0.06, 0.38, 0.06, mat.darkWood, lx, 0.19, -0.32, g);
    return g;
  }
  loungeChair(10.2, 30.6, 0x2e5a3a);
  loungeChair(11.0, 30.6, 0x241a2e);
  cyl(0.24, 0.2, 0.05, mat.darkWood, 10.6, 0.52, 30.35, 12, smokeG);
  cyl(0.035, 0.035, 0.5, mat.darkWood, 10.6, 0.26, 30.35, 8, smokeG);
  cyl(0.09, 0.07, 0.035, mat.steel, 10.6, 0.56, 30.35, 12, smokeG); // ashtray
  const smokeSignTex = canvasTex(384, 128, (g, w, h) => {
    g.fillStyle = "#0d140e"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#3fae6a"; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#7fe8a8"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("420 CHILL 🍃", w / 2, h / 2 + 2);
  });
  const smokeSign = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.42), new THREE.MeshLambertMaterial({ map: smokeSignTex }));
  smokeSign.position.set(10.6, 1.55, 29.85); smokeG.add(smokeSign);
  for (const px of [10.05, 11.15]) box(0.06, 1.55, 0.06, mat.darkWood, px, 0.78, 29.85, smokeG);
  tagged(smokeG, "smokesection");
  // Stargazing towels by the shore — hers and his, side by side.
  const starHers = box(0.85, 0.03, 1.9, new THREE.MeshLambertMaterial({ color: 0x2a1a4a }), 9.6, 0.03, 31.9);
  tagged(starHers, "stargaze");
  const starHis = box(0.85, 0.03, 1.9, new THREE.MeshLambertMaterial({ color: 0x101018 }), 10.45, 0.03, 31.9);
  tagged(starHis, "stargaze");
  for (let i = 0; i < 9; i++) { // little glow stars sprinkled round the towels
    const gs = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5),
      new THREE.MeshBasicMaterial({ color: 0xfff2b8 }));
    gs.position.set(9.0 + Math.random() * 2.0, 0.06, 30.9 + Math.random() * 1.9); scene.add(gs);
  }

  /* ------------ Her little garden (2.4.80): east of the beach —
     mushroom beds and 420 rows she tends as part of her life,
     decorated her way: goth fence, arch + sign, string lights,
     skulls, purple flowers, bench, watering can, baskets. */
  const gardenSoilTex = canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#241a12"; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle = Math.random() < 0.5 ? "rgba(90,64,36,0.35)" : "rgba(24,34,18,0.4)";
      g.fillRect(Math.random() * w, Math.random() * w, 3, 2);
    }
  }, [4, 4]);
  const gardenSlab = new THREE.Mesh(new THREE.PlaneGeometry(7, 7),
    new THREE.MeshLambertMaterial({ map: gardenSoilTex }));
  gardenSlab.rotation.x = -Math.PI / 2; gardenSlab.position.set(16, 0.004, 30); scene.add(gardenSlab);
  gardenSlab.userData.tap = "floor"; tappables.push(gardenSlab);
  // Stone path down the middle.
  for (let i = 0; i < 7; i++) {
    const stone = cyl(0.34, 0.38, 0.05, new THREE.MeshLambertMaterial({ color: 0x5a5266 }), 16, 0.025, 27.2 + i * 0.92, 9);
    stone.userData.tap = "floor"; tappables.push(stone);
  }
  // Low goth fence around the garden, gap at the arch (north-west).
  const gardenFenceG = new THREE.Group(); scene.add(gardenFenceG);
  const fencePostG = (x, z) => {
    box(0.09, 0.85, 0.09, mat.black, x, 0.42, z, gardenFenceG);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 4), mat.gold);
    spike.position.set(x, 0.94, z); gardenFenceG.add(spike);
  };
  for (let x = 12.7; x <= 19.3; x += 0.95) { if (x < 15.1 || x > 16.9) fencePostG(x, 26.7); fencePostG(x, 33.3); }
  for (let z = 27.6; z <= 32.4; z += 0.95) { fencePostG(12.7, z); fencePostG(19.3, z); }
  box(2.6, 0.06, 0.05, mat.black, 13.9, 0.62, 26.7, gardenFenceG);
  box(2.6, 0.06, 0.05, mat.black, 18.1, 0.62, 26.7, gardenFenceG);
  box(6.6, 0.06, 0.05, mat.black, 16, 0.62, 33.3, gardenFenceG);
  box(0.05, 0.06, 6.6, mat.black, 12.7, 0.62, 30, gardenFenceG);
  box(0.05, 0.06, 6.6, mat.black, 19.3, 0.62, 30, gardenFenceG);
  // Arch + sign at the entrance.
  const gardenArchG = new THREE.Group(); scene.add(gardenArchG);
  for (const px of [15.3, 16.7]) {
    box(0.13, 1.7, 0.13, mat.darkWood, px, 0.85, 26.7, gardenArchG);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), mat.gold);
    cap.position.set(px, 1.84, 26.7); gardenArchG.add(cap);
  }
  const gardenArch = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 8, 20, Math.PI), mat.gold);
  gardenArch.position.set(16, 1.7, 26.7); gardenArchG.add(gardenArch);
  tagged(gardenArchG, "gardenarch");
  const gardenSignTex = canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = "#0d0a10"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b8902e"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#7be495"; g.font = "bold 54px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("HER GARDEN", w / 2, h / 2 + 2);
  });
  const gardenSign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshLambertMaterial({ map: gardenSignTex }));
  gardenSign.position.set(16, 2.35, 26.75); scene.add(gardenSign);
  tagged(gardenSign, "gardensign");
  // Raised beds: mushrooms west, 420 rows east.
  function raisedBed(cx, cz) {
    const g = new THREE.Group(); scene.add(g);
    box(2.2, 0.32, 3.4, mat.darkWood, cx, 0.16, cz, g);
    box(2.0, 0.1, 3.2, new THREE.MeshLambertMaterial({ color: 0x2e2014 }), cx, 0.34, cz, g);
    for (const dx of [-1.05, 1.05]) for (const dz of [-1.65, 1.65])
      box(0.12, 0.5, 0.12, mat.black, cx + dx, 0.25, cz + dz, g);
    return g;
  }
  const mushroomBedG = raisedBed(14.0, 30.2);
  const capCols = [0xc01535, 0x8a3adf, 0xff4fa8, 0xd84315];
  for (let i = 0; i < 14; i++) {
    const mx = 13.35 + (i % 3) * 0.62 + (i % 2) * 0.14, mz = 28.9 + Math.floor(i / 3) * 0.62;
    const hgt = 0.22 + (i % 4) * 0.07;
    cyl(0.045, 0.06, hgt, mat.skull, mx, 0.39 + hgt / 2, mz, 8, mushroomBedG);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (i % 3) * 0.03, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshLambertMaterial({ color: capCols[i % capCols.length] }));
    cap.position.set(mx, 0.39 + hgt, mz); mushroomBedG.add(cap);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), mat.white);
    dot.position.set(mx + 0.06, 0.46 + hgt, mz + 0.08); mushroomBedG.add(dot);
  }
  // A couple of logs the mushrooms grow on too.
  for (const [lx, lz] of [[13.5, 32.2], [14.6, 32.25]]) {
    const log = cyl(0.14, 0.14, 0.9, mat.wood, lx, 0.48, lz, 9, mushroomBedG);
    log.rotation.z = Math.PI / 2;
  }
  tagged(mushroomBedG, "mushroombeds");
  const herbBedG = raisedBed(18.0, 30.2);
  for (let i = 0; i < 12; i++) {
    const hx = 17.4 + (i % 3) * 0.6, hz = 29.0 + Math.floor(i / 3) * 0.78;
    const hgt = 0.75 + (i % 4) * 0.16;
    cyl(0.03, 0.045, hgt, new THREE.MeshLambertMaterial({ color: 0x2e5a26 }), hx, 0.39 + hgt / 2, hz, 7, herbBedG);
    for (let j = 0; j < 7; j++) {
      const leaf = box(0.05, 0.34, 0.012, new THREE.MeshLambertMaterial({ color: j % 2 ? 0x3f8a34 : 0x2e6a28, side: THREE.DoubleSide }),
        hx + Math.cos(j / 7 * Math.PI * 2) * 0.13, 0.39 + hgt - 0.08, hz + Math.sin(j / 7 * Math.PI * 2) * 0.13, herbBedG);
      leaf.rotation.y = -j / 7 * Math.PI * 2; leaf.rotation.z = 0.65;
    }
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 7),
      new THREE.MeshLambertMaterial({ color: 0x6ab04c }));
    bud.position.set(hx, 0.45 + hgt, hz); herbBedG.add(bud);
  }
  tagged(herbBedG, "herbrows");
  // Bench at the south end, watering can + harvest baskets by the path.
  const gardenBenchG = new THREE.Group(); scene.add(gardenBenchG);
  box(1.5, 0.09, 0.42, mat.darkWood, 16, 0.46, 32.2, gardenBenchG);
  box(1.5, 0.5, 0.07, mat.darkWood, 16, 0.82, 32.42, gardenBenchG);
  for (const dx of [-0.62, 0.62]) box(0.09, 0.46, 0.38, mat.black, 16 + dx, 0.23, 32.2, gardenBenchG);
  tagged(gardenBenchG, "gardenbench");
  const canG = new THREE.Group(); scene.add(canG);
  cyl(0.16, 0.19, 0.3, new THREE.MeshLambertMaterial({ color: 0x8a0f2e }), 15.35, 0.15, 28.6, 12, canG);
  const canSpout = cyl(0.025, 0.04, 0.42, mat.steel, 15.12, 0.24, 28.6, 8, canG);
  canSpout.rotation.z = 0.9;
  const canHandle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 14, Math.PI), mat.steel);
  canHandle.position.set(15.35, 0.3, 28.6); canG.add(canHandle);
  tagged(canG, "wateringcan");
  for (const [bx, bz, fill] of [[16.75, 28.6, 0xc01535], [16.75, 29.25, 0x3f8a34]]) {
    const basketG = new THREE.Group(); scene.add(basketG);
    cyl(0.24, 0.17, 0.24, mat.wood, bx, 0.12, bz, 10, basketG);
    const heap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 7),
      new THREE.MeshLambertMaterial({ color: fill }));
    heap.scale.y = 0.55; heap.position.set(bx, 0.27, bz); basketG.add(heap);
    tagged(basketG, fill === 0xc01535 ? "mushroombeds" : "herbrows");
  }
  // String lights over the path + purple flowers + garden skull.
  for (let i = 0; i < 6; i++) {
    glowSprite(i % 2 ? 0xff4fa8 : 0x7be495, 0.55, 15.35 + (i % 2) * 1.3, 1.75, 27.6 + i * 0.95, null, 0.55);
  }
  for (const [fx, fz] of [[13.0, 27.3], [19.0, 27.3], [13.0, 32.9], [19.0, 32.9], [15.2, 33.0], [16.8, 33.0]]) {
    cyl(0.02, 0.03, 0.4, new THREE.MeshLambertMaterial({ color: 0x2e5a26 }), fx, 0.2, fz, 6);
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 7),
      new THREE.MeshLambertMaterial({ color: 0xa040ff }));
    bloom.position.set(fx, 0.45, fz); scene.add(bloom);
  }
  const gardenSkullG = new THREE.Group(); scene.add(gardenSkullG);
  cyl(0.05, 0.06, 1.0, mat.darkWood, 18.9, 0.5, 27.5, 8, gardenSkullG);
  const gardenSkull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat.skull);
  gardenSkull.position.set(18.9, 1.12, 27.5); gardenSkullG.add(gardenSkull);
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat.black);
    eye.position.set(18.9 + ex, 1.14, 27.65); gardenSkullG.add(eye);
  }
  tagged(gardenSkullG, "gardenskull");

  /* ------------ ritual room (2.4.7): altar, candles, crystal ball ------ */
  // Pentagram rug in the middle of the room.
  const pentTex = canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#1c0b28"; g.beginPath(); g.arc(128, 128, 128, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#b8902e"; g.lineWidth = 5;
    g.beginPath(); g.arc(128, 128, 116, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.stroke();
    const pts = [];
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * (Math.PI * 2 / 5); pts.push([128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96]); }
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    [2, 4, 1, 3, 0].forEach((i) => g.lineTo(pts[i][0], pts[i][1]));
    g.closePath(); g.stroke();
    g.fillStyle = "#b8902e";
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108, 3, 0, Math.PI * 2); g.fill(); }
  });
  const ritualRug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshLambertMaterial({ map: pentTex }));
  ritualRug.rotation.x = -Math.PI / 2; ritualRug.position.set(17.75, 0.006, -0.4); scene.add(ritualRug);
  ritualRug.userData.tap = "ritual_rug"; tappables.push(ritualRug);
  // The altar: dark wood table + velvet cloth against the back wall.
  const altarG = new THREE.Group(); scene.add(altarG);
  box(2.2, 0.08, 0.8, mat.black, 17.75, 0.78, -3.3, altarG);
  box(2.24, 0.05, 0.84, mat.velvetRed, 17.75, 0.83, -3.3, altarG);
  for (const dx of [-1.0, 1.0]) box(0.1, 0.76, 0.7, mat.darkWood, 17.75 + dx, 0.38, -3.3, altarG);
  tagged(altarG, "altar");
  // Three candles on the altar — they light, burn down, and go out.
  const candleState = [{ lit: false, burn: 100 }, { lit: false, burn: 100 }, { lit: false, burn: 100 }];
  const candleMeshes = [];
  const candleCols = [0xe8dcc8, 0x8a5adf, 0x1c1c22];
  [16.9, 17.75, 18.6].forEach((cx, i) => {
    const c = cyl(0.05, 0.055, 0.28, new THREE.MeshLambertMaterial({ color: candleCols[i] }), cx, 1.0, -3.35, 10);
    c.userData.tap = "candle"; c.userData.candleIndex = i; tappables.push(c);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 8), new THREE.MeshBasicMaterial({ color: 0xffb13a }));
    flame.position.set(cx, 1.2, -3.35); flame.visible = false; scene.add(flame);
    const glow = glowSprite(0xff9a2a, 0.7, cx, 1.2, -3.3, null, 0);
    candleMeshes.push({ candle: c, flame, glow, baseY: 1.0 });
  });
  let incenseOn = false;
  const incenseSteam = [];
  // Incense censor: brass bowl with smoke that rises when lit.
  const censor = cyl(0.09, 0.06, 0.08, mat.gold, 16.6, 0.9, -3.3, 12);
  censor.userData.tap = "incense"; tappables.push(censor);
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xcfc8e0, transparent: true, opacity: 0, depthWrite: false }));
    s.scale.setScalar(0.22); s.position.set(16.6, 0.95, -3.3);
    s.userData = { x: 16.6, y: 0.95, z: -3.3, p: i / 3, size: 0.22 };
    scene.add(s); incenseSteam.push(s);
  }
  // Crystal ball on a stand — for divination.
  const ballStand = cyl(0.09, 0.12, 0.1, mat.gold, 17.0, 0.9, -3.3, 10);
  ballStand.userData.tap = "crystalball"; tappables.push(ballStand);
  const crystalBall = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), new THREE.MeshLambertMaterial({ color: 0x8a7ab8, transparent: true, opacity: 0.75 }));
  crystalBall.position.set(17.0, 1.12, -3.3); scene.add(crystalBall);
  crystalBall.userData.tap = "crystalball"; tappables.push(crystalBall);
  const ballGlow = glowSprite(0xa040ff, 1.1, 17.0, 1.12, -3.2, null, 0.3);
  // Crystals for divination: amethyst, rose quartz, clear quartz.
  const crystalCols = [0x9a5adf, 0xff9ec4, 0xdfe6ee];
  crystalCols.forEach((col, i) => {
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshLambertMaterial({ color: col }));
    cr.position.set(18.35 + i * 0.22, 0.95, -3.28); cr.rotation.y = i * 0.7; scene.add(cr);
    cr.userData.tap = "crystals"; cr.userData.crystalIndex = i; tappables.push(cr);
  });
  // The wand, lying on the altar.
  const wand = cyl(0.015, 0.02, 0.55, mat.darkWood, 17.45, 0.88, -3.12, 6);
  wand.rotation.z = Math.PI / 2 - 0.15; wand.rotation.y = 0.4;
  wand.userData.tap = "wand"; tappables.push(wand);
  const wandTip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat.gold);
  wandTip.position.set(17.72, 0.88, -3.12); scene.add(wandTip);
  wandTip.userData.tap = "wand"; tappables.push(wandTip);
  // Ingredient bowls — one per herb; the fill level IS the herb stock the
  // garden grew, and casting spends it. Driven by ritualFx({herbs}).
  const bowlCols = [0x4a7a3a, 0x9a5adf, 0xd9a03a, 0x3aa06a]; // sage, lavender, rosemary, mint
  const bowlFills = [];
  bowlCols.forEach((col, i) => {
    const bx = 18.05 + i * 0.23;
    const b = cyl(0.09, 0.07, 0.06, mat.steel, bx, 0.89, -3.52, 10);
    b.userData.tap = "bowls"; tappables.push(b);
    const fill = cyl(0.075, 0.075, 0.02, new THREE.MeshLambertMaterial({ color: col }), bx, 0.92, -3.52, 10);
    fill.userData.tap = "bowls"; tappables.push(fill);
    fill.visible = false; fill.scale.y = 0.15;
    bowlFills.push(fill);
  });
  // Scrying board leaning on the back wall — letters, YES / NO / GOODBYE.
  const scryTex = canvasTex(256, 192, (g, w, h) => {
    g.fillStyle = "#1c0b28"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b8902e"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = "#e8d5c8"; g.font = "700 22px sans-serif"; g.textAlign = "center";
    g.fillText("A B C D E F G", 128, 44);
    g.fillText("H I J K L M N", 128, 74);
    g.fillText("O P Q R S T U", 128, 104);
    g.fillText("V W X Y Z", 128, 134);
    g.fillStyle = "#ff9ec4"; g.font = "700 20px sans-serif";
    g.fillText("YES · NO · GOODBYE", 128, 168);
  });
  const scryBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), new THREE.MeshLambertMaterial({ map: scryTex }));
  scryBoard.position.set(19.35, 0.55, -3.9); scryBoard.rotation.x = -0.18; scene.add(scryBoard);
  scryBoard.userData.tap = "scrying"; tappables.push(scryBoard);
  // Magic staff leaning on the partition, skull on top.
  const staffG = new THREE.Group(); scene.add(staffG);
  const staffMesh = cyl(0.03, 0.035, 1.9, mat.darkWood, 15.55, 0.95, -3.5, 8, staffG);
  staffMesh.rotation.z = 0.22;
  const staffSkull = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat.skull);
  staffSkull.position.set(15.75, 1.88, -3.5); staffG.add(staffSkull);
  const staffGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), new THREE.MeshLambertMaterial({ color: 0xa040ff }));
  staffGem.position.set(15.75, 1.72, -3.5); staffG.add(staffGem);
  tagged(staffG, "staff");
  // Scrying mirror on the back wall.
  const rMirrorFrame = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 32), mat.gold);
  rMirrorFrame.scale.set(0.85, 1.12, 1); rMirrorFrame.position.set(19.6, 1.7, -3.94); scene.add(rMirrorFrame);
  rMirrorFrame.userData.tap = "ritual_mirror"; tappables.push(rMirrorFrame);
  const rMirrorGlass = new THREE.Mesh(new THREE.CircleGeometry(0.49, 32), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g, w) => {
    const grd = g.createLinearGradient(0, 0, w, w); grd.addColorStop(0, "#241a3a"); grd.addColorStop(0.5, "#0d0a18"); grd.addColorStop(1, "#2a1a3a");
    g.fillStyle = grd; g.fillRect(0, 0, w, w); g.fillStyle = "rgba(255,255,255,0.10)"; g.beginPath(); g.moveTo(20, 110); g.lineTo(50, 10); g.lineTo(70, 10); g.lineTo(40, 110); g.fill();
  }) }));
  rMirrorGlass.scale.set(0.85, 1.12, 1); rMirrorGlass.position.set(19.6, 1.7, -3.93); scene.add(rMirrorGlass);
  rMirrorGlass.userData.tap = "ritual_mirror"; tappables.push(rMirrorGlass);
  glowSprite(0xa040ff, 1.4, 19.6, 1.7, -3.8, null, 0.2);
  // Goth corner (2.4.8): a bat on the wall, velvet drapes, and a skull with
  // black roses on a wrought-iron stand. The skull talks back when tapped.
  const batG = new THREE.Group(); batG.position.set(19.6, 2.8, -3.9); scene.add(batG);
  const batBody = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat.black);
  batBody.scale.set(1, 0.7, 0.5); batG.add(batBody);
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.015, 0.16), mat.black);
    wing.position.set(s * 0.2, 0.02, 0); wing.rotation.z = s * 0.45; batG.add(wing);
  }
  for (const dx of [-0.62, 0.62]) {
    const drape = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 2.3), new THREE.MeshLambertMaterial({ color: 0x4a0f1e }));
    drape.position.set(17.75 + dx * 3.85, 1.15, -3.93); scene.add(drape);
  }
  const skullG = new THREE.Group(); skullG.position.set(15.6, 0, -2.4); scene.add(skullG);
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.5), mat.black);
  pedestal.position.y = 0.45; skullG.add(pedestal);
  const skullHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat.skull);
  skullHead.position.set(-0.1, 1.02, 0); skullHead.scale.set(1, 0.95, 0.95); skullG.add(skullHead);
  const skullJaw = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.09), mat.skull);
  skullJaw.position.set(-0.1, 0.93, 0.05); skullG.add(skullJaw);
  for (const ex of [-0.045, 0.045]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), mat.black);
    eye.position.set(-0.1 + ex, 1.04, 0.1); skullG.add(eye);
  }
  const roseVase = cyl(0.05, 0.04, 0.18, mat.black, 0, 0, 0, 8, skullG);
  roseVase.position.set(0.13, 0.99, 0);
  for (let i = 0; i < 3; i++) {
    const stem = cyl(0.008, 0.008, 0.22, new THREE.MeshLambertMaterial({ color: 0x1e3a1e }), 0, 0, 0, 5, skullG);
    stem.position.set(0.13 + (i - 1) * 0.03, 1.18, (i - 1) * 0.02);
    stem.rotation.z = (i - 1) * 0.25;
    const rose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshLambertMaterial({ color: 0x2a060d }));
    rose.position.set(0.13 + (i - 1) * 0.08, 1.3, (i - 1) * 0.02); skullG.add(rose);
  }
  tagged(skullG, "ritual_skull");
  // Candle + incense visuals, driven by ritualFx() from the app.
  let candleBoost = 0; // warm light added to the room lamp, per lit candle
  let castFlareUntil = 0; // performance.now() until which a cast flare burns
  function applyRitualFx() {
    candleState.forEach((c, i) => {
      const m = candleMeshes[i]; if (!m) return;
      m.flame.visible = c.lit;
      m.glow.material.opacity = c.lit ? 0.5 : 0;
      const s = 0.3 + 0.7 * (c.burn / 100);
      m.candle.scale.y = s;
      m.candle.position.y = 0.86 + 0.14 * s;
      m.flame.position.y = 0.86 + 0.28 * s + 0.06;
      m.glow.position.y = 0.86 + 0.28 * s + 0.06;
    });
    candleBoost = candleState.filter((c) => c.lit).length * 2.2;
    applyLamp("ritual");
  }
  applyRitualFx();
  // Weather + time of day over the yard (2.4.7): the sky changes with the
  // hour, and rain / cloud can be picked in the Yard panel.
  const weatherState = { mode: "auto" };
  const rainGeo = new THREE.BufferGeometry();
  const rainCount = 220, rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) { rainPos[i * 3] = 3.5 + Math.random() * 7; rainPos[i * 3 + 1] = Math.random() * 5; rainPos[i * 3 + 2] = 3.5 + Math.random() * 5; }
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rainPts = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0x9ab8d8, size: 0.06, transparent: true, opacity: 0.6 }));
  rainPts.visible = false; scene.add(rainPts);
  const sunSpr = glowSprite(0xffd27a, 3.4, 7, 5.6, 9.5, null, 0.5);
  const moonSpr = glowSprite(0xdfe6ff, 2.4, 7, 5.2, 9.5, null, 0.45);
  function applySky() {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    // Fixed bands by default; with a latitude (Permissions → Location →
    // "Use my location"), day and dusk follow his real sunrise/sunset.
    let day, dusk;
    const lat = weatherState.lat;
    if (lat && Math.abs(lat) <= 90) {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 0);
      const n = Math.floor((now - start) / 864e5);
      const decl = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI / 365 * (n + 10));
      const cosH = Math.max(-1, Math.min(1, -Math.tan(lat * Math.PI / 180) * Math.tan(decl)));
      const dayLen = 2 * Math.acos(cosH) * 180 / Math.PI / 15;
      const rise = 12 - dayLen / 2, set = 12 + dayLen / 2;
      day = h >= rise && h < set - 1; dusk = h >= set - 1 && h < set + 1;
    } else { day = h >= 7 && h < 17; dusk = h >= 17 && h < 19; }
    const mode = weatherState.mode;
    if (mode === "rain") { hemi.intensity = 0.85; renderer.setClearColor(0x11141c, 1); scene.fog.color.set(0x11141c); }
    else if (mode === "cloudy") { hemi.intensity = 1.0; renderer.setClearColor(0x171a24, 1); scene.fog.color.set(0x171a24); }
    else { hemi.intensity = day ? 1.55 : dusk ? 1.1 : 0.85; const c = day ? 0x2c3a55 : dusk ? 0x2a1a33 : 0x07050b; renderer.setClearColor(c, 1); scene.fog.color.set(c); }
    sunSpr.visible = day && mode !== "rain";
    moonSpr.visible = !day;
    rainPts.visible = mode === "rain";
  }
  applySky();

  /* ------------ LED strips (bedroom + living) */
  const ledStrips = [];
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xb04bff });
  for (const [x0, x1] of [[-13.9, -6.1], [-5.9, 3.9]]) {
    const s = box(x1 - x0, 0.05, 0.05, ledMat, (x0 + x1) / 2, WALL_H - 0.16, Z_BACK + 0.08);
    tagged(s, "led");
    ledStrips.push(s);
  }
  const ledGlows = [];
  for (let x = -13; x <= 3; x += 2.2) ledGlows.push(glowSprite(0xb04bff, 2.2, x, WALL_H - 0.3, Z_BACK + 0.25, null, 0.28));
  const ledState = { mode: "purple", hue: 0 };
  const LED_COLORS = { purple: 0xb04bff, red: 0xff2244, pink: 0xff4fa8, gold: 0xffc24a, blue: 0x3a6bff, off: 0x000000, rainbow: 0xffffff };
  const LED_ORDER = ["purple", "red", "pink", "gold", "blue", "rainbow", "off"];

  /* ================= BEDROOM ================= */
  // gothic bed
  const bed = new THREE.Group(); scene.add(bed);
  box(2.5, 0.38, 3.0, mat.darkWood, -12, 0.19, -2.4, bed);
  box(2.38, 0.24, 2.9, mat.sheet, -12, 0.5, -2.4, bed);
  box(2.42, 0.08, 1.9, mat.velvet, -12, 0.64, -1.85, bed); // blanket
  box(0.9, 0.16, 0.45, mat.pillow, -12.55, 0.7, -3.55, bed);
  box(0.9, 0.16, 0.45, mat.pillow, -11.45, 0.7, -3.55, bed);
  box(2.7, 1.55, 0.14, mat.black, -12, 0.95, -3.92, bed); // headboard
  box(2.7, 0.06, 0.16, mat.gold, -12, 1.72, -3.9, bed);
  for (const x of [-13.25, -12, -10.75]) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.12, x === -12 ? 0.7 : 0.5, 6), mat.blackGloss);
    sp.position.set(x, x === -12 ? 2.08 : 1.98, -3.9); bed.add(sp);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat.gold); orb.position.set(x, 1.78, -3.84); bed.add(orb);
  }
  for (const x of [-13.2, -10.8]) box(0.12, 0.9, 0.12, mat.blackGloss, x, 0.45, -0.95, bed); // foot posts
  // plush on the bed
  const plush = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), mat.plush); plush.position.set(-11.2, 0.86, -3.2); plush.scale.set(1, 0.9, 0.8); bed.add(plush);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat.plush); ear.scale.set(0.7, 1.4, 0.6); ear.position.set(-11.2 + s * 0.1, 1.07, -3.2); bed.add(ear); }
  tagged(bed, "bed");

  // nightstand + lamp + smartphone
  const ns = new THREE.Group(); scene.add(ns);
  box(0.7, 0.6, 0.55, mat.darkWood, -10.25, 0.3, -3.65, ns);
  box(0.72, 0.03, 0.57, mat.gold, -10.25, 0.61, -3.65, ns);
  tagged(ns, "nightstand");
  const bedLamp = new THREE.Group(); scene.add(bedLamp);
  cyl(0.04, 0.12, 0.05, mat.gold, -10.45, 0.645, -3.75, 12, bedLamp);
  cyl(0.02, 0.02, 0.36, mat.gold, -10.45, 0.84, -3.75, 6, bedLamp);
  const bedShade = cyl(0.11, 0.2, 0.24, new THREE.MeshBasicMaterial({ color: 0xa040ff }), -10.45, 1.1, -3.75, 14, bedLamp);
  roomLights.bedroom.shades.push(bedShade);
  roomLights.bedroom.glows.push(glowSprite(0xa040ff, 1.4, -10.45, 1.12, -3.6));
  tagged(bedLamp, "lamp:bedroom");
  // smartphone
  const phone = new THREE.Group(); scene.add(phone);
  const phoneBody = box(0.17, 0.018, 0.32, mat.blackGloss, -10.03, 0.63, -3.5, phone);
  phoneBody.rotation.y = 0.35;
  const phoneScreenMat = new THREE.MeshBasicMaterial({ color: 0x150f1d });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.29), phoneScreenMat);
  phoneScreen.rotation.set(-Math.PI / 2, 0, 0.35); phoneScreen.position.set(-10.03, 0.641, -3.5); phone.add(phoneScreen);
  // bigger invisible hit target so it's easy to tap on a phone screen
  const phoneHit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), new THREE.MeshBasicMaterial({ visible: false }));
  phoneHit.position.set(-10.03, 0.75, -3.5); phone.add(phoneHit);
  const phoneGlow = glowSprite(0xff3ea5, 0.9, -10.03, 0.72, -3.45, null, 0);
  const badgeCanvas = document.createElement("canvas"); badgeCanvas.width = badgeCanvas.height = 64;
  const badgeTex = new THREE.CanvasTexture(badgeCanvas); badgeTex.colorSpace = THREE.SRGBColorSpace;
  const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false }));
  badge.scale.set(0.26, 0.26, 1); badge.position.set(-9.9, 1.0, -3.45); badge.visible = false; badge.renderOrder = 5; scene.add(badge);
  tagged(phone, "phone");

  // vanity with an oval bulb mirror
  const van = new THREE.Group(); scene.add(van);
  box(1.5, 0.08, 0.62, mat.black, -7.4, 0.78, -3.65, van);
  for (const x of [-8.05, -6.75]) box(0.36, 0.74, 0.58, mat.darkWood, x, 0.37, -3.65, van);
  box(0.5, 0.12, 0.5, mat.velvet, -7.4, 0.48, -2.95, van); // stool
  cyl(0.05, 0.05, 0.42, mat.gold, -7.4, 0.21, -2.95, 6, van);
  const mirrorFrame = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.05, 8, 36), mat.gold);
  mirrorFrame.scale.set(0.85, 1.12, 1); mirrorFrame.position.set(-7.4, 1.65, -3.95); van.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g, w) => {
    const grd = g.createLinearGradient(0, 0, w, w); grd.addColorStop(0, "#4b3a5e"); grd.addColorStop(0.5, "#1b1424"); grd.addColorStop(1, "#3a2647");
    g.fillStyle = grd; g.fillRect(0, 0, w, w); g.fillStyle = "rgba(255,255,255,0.14)"; g.beginPath(); g.moveTo(20, 110); g.lineTo(50, 10); g.lineTo(70, 10); g.lineTo(40, 110); g.fill();
  }) }));
  mirrorGlass.scale.set(0.85, 1.12, 1); mirrorGlass.position.set(-7.4, 1.65, -3.94); van.add(mirrorGlass);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe6b0 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), bulbMat);
    bl.position.set(-7.4 + Math.cos(a) * 0.56, 1.65 + Math.sin(a) * 0.68, -3.88); van.add(bl);
  }
  glowSprite(0xffd9a0, 1.8, -7.4, 1.65, -3.7, null, 0.25);
  // perfume + skull on the vanity
  cyl(0.05, 0.06, 0.16, new THREE.MeshLambertMaterial({ color: 0xa4304a, transparent: true, opacity: 0.85 }), -7.85, 0.9, -3.6, 8, van);
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat.skull); sk.position.set(-6.95, 0.91, -3.6); van.add(sk);
  tagged(van, "vanity");

  // posters
  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.06), new THREE.MeshLambertMaterial({ map: posterTex("peep") }));
  p1.position.set(-9.05, 2.05, -3.97); scene.add(p1); tagged(p1, "poster:peep");
  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.18), new THREE.MeshLambertMaterial({ map: posterTex("sober") }));
  p2.rotation.y = Math.PI / 2; p2.position.set(-13.96, 1.9, -1.4); scene.add(p2); tagged(p2, "poster:sober");
  /* ---- 2.4.79 decorations: more of what she likes, all through her
     place — 420 leaf, South Park-style, more Lil Peep, skateboarding,
     mushrooms, trippy aliens, girly goth/emo/grunge posters, plus
     knickknacks. Original procedural art, tap lines in app.js. */
  const decorPoster = (kind, x, y, z, ry, wdt) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wdt || 0.72, (wdt || 0.72) * 1.25),
      new THREE.MeshLambertMaterial({ map: posterTex(kind) }));
    m.position.set(x, y, z); if (ry) m.rotation.y = ry; scene.add(m);
    tagged(m, "poster:" + kind); return m;
  };
  decorPoster("leaf420", -10.75, 2.1, -3.97);            // bedroom, by the Peep poster
  decorPoster("mushroom", -12.1, 2.15, -3.97);           // bedroom over the bed side
  decorPoster("alien", -7.55, 2.25, -3.97, 0, 0.6);     // bedroom near the vanity
  decorPoster("peep2", -13.96, 1.95, 0.6, Math.PI / 2);  // bedroom west wall, more Peep
  decorPoster("girly", -13.96, 1.9, 2.2, Math.PI / 2, 0.62);
  decorPoster("skate", -5.55, 2.05, -3.97);              // living room
  decorPoster("alien", 0.55, 2.15, -3.97, 0, 0.66);      // living room trippy alien
  decorPoster("grunge", 3.35, 2.1, -3.97, 0, 0.62);      // living room grunge heart
  decorPoster("southpark", 5.05, 2.2, -3.97, 0, 0.7);    // kitchen
  decorPoster("leaf420", 8.15, 2.25, -3.97, 0, 0.55);    // kitchen small leaf
  decorPoster("girly", 13.1, 2.2, -3.97, 0, 0.6);        // bathroom
  decorPoster("mushroom", 17.6, 2.2, -3.97, 0, 0.66);    // ritual room mushrooms
  decorPoster("alien", 19.6, 2.1, -3.97, 0, 0.58);       // ritual room alien
  // Knickknacks: mushroom lamp on the nightstand, alien plush on the
  // bed, skateboard leaning on her wall, leaf pillow on the couch,
  // glow stars over the bed, mushroom plush by the vanity.
  const mushLampG = new THREE.Group(); scene.add(mushLampG);
  cyl(0.05, 0.07, 0.22, new THREE.MeshLambertMaterial({ color: 0xe8dcc8 }), -9.9, 0.72, -2.55, 10, mushLampG);
  const mushCap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0xc01535, emissive: 0x5a0a18 }));
  mushCap.position.set(-9.9, 0.83, -2.55); mushLampG.add(mushCap);
  for (const [dx, dz] of [[-0.07, 0.05], [0.06, -0.04], [0.02, 0.1]]) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), mat.skull);
    dot.position.set(-9.9 + dx, 0.95, -2.55 + dz); mushLampG.add(dot);
  }
  tagged(mushLampG, "mushroomlamp");
  const alienPlushG = new THREE.Group(); scene.add(alienPlushG);
  const alienHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12),
    new THREE.MeshLambertMaterial({ color: 0x57e389, emissive: 0x14401f }));
  alienHead.scale.set(0.9, 1.15, 0.85); alienHead.position.set(-11.35, 0.86, -2.5); alienPlushG.add(alienHead);
  for (const ex of [-11.42, -11.28]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat.black);
    eye.scale.set(1.4, 0.7, 0.5); eye.position.set(ex, 0.9, -2.36); alienPlushG.add(eye);
  }
  const alienBody = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10),
    new THREE.MeshLambertMaterial({ color: 0x3fae6a }));
  alienBody.scale.set(1, 1.2, 0.8); alienBody.position.set(-11.35, 0.6, -2.5); alienPlushG.add(alienBody);
  tagged(alienPlushG, "alienplush");
  const wallBoard = new THREE.Group(); scene.add(wallBoard);
  const wbDeck = box(0.24, 0.85, 0.035, new THREE.MeshLambertMaterial({ color: 0x7a3fb4 }), -6.35, 0.48, -3.8, wallBoard);
  wbDeck.rotation.x = -0.18;
  for (const wy of [0.22, 0.72]) for (const wx of [-6.44, -6.26]) {
    const wheel = cyl(0.035, 0.035, 0.03, mat.skull, wx, wy, -3.86, 10, wallBoard);
    wheel.rotation.z = Math.PI / 2;
  }
  tagged(wallBoard, "wallboard");
  const leafPillow = box(0.42, 0.14, 0.42, new THREE.MeshLambertMaterial({ color: 0x2e7a3a }), -2.2, 0.78, -2.75);
  leafPillow.rotation.y = 0.4; tagged(leafPillow, "leafpillow");
  const mushPlushG = new THREE.Group(); scene.add(mushPlushG);
  cyl(0.09, 0.11, 0.2, new THREE.MeshLambertMaterial({ color: 0xe8dcc8 }), -6.7, 0.1, -3.3, 10, mushPlushG);
  const mushPlushCap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0x7a3fb4 }));
  mushPlushCap.position.set(-6.7, 0.2, -3.3); mushPlushG.add(mushPlushCap);
  tagged(mushPlushG, "mushroomplush");
  // Glow-in-the-dark stars + a little alien over her bed.
  const glowStars = new THREE.Group(); scene.add(glowStars);
  for (let i = 0; i < 26; i++) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.07),
      new THREE.MeshBasicMaterial({ color: i % 3 ? 0xb8ffc4 : 0xffb8dd, transparent: true, opacity: 0.85 }));
    st.position.set(-13.4 + Math.random() * 4.6, 2.9 + Math.random() * 0.45, -3.95);
    st.rotation.z = Math.random() * Math.PI; glowStars.add(st);
  }
  tagged(glowStars, "glowstars");

  /* ---- 2.4.79: her nail & hair salon — sign, mirror with bulbs,
     styling chair, nail table, and shelves stocked with polish,
     dye boxes and supplies. All procedural, same style. */
  const salonSignTex = canvasTex(640, 128, (g, w, h) => {
    g.fillStyle = "#160a14"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#ff4fa8"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#ffd7ec"; g.font = "bold 52px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("AIMMIANNA'S SALON", w / 2, h / 2 + 2);
  });
  const salonSign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.68), new THREE.MeshLambertMaterial({ map: salonSignTex }));
  salonSign.position.set(23.25, 2.95, -3.95); scene.add(salonSign);
  tagged(salonSign, "salonsign");
  // Mirror with bulb frame over the styling chair.
  const salonMirrorG = new THREE.Group(); scene.add(salonMirrorG);
  box(1.3, 1.7, 0.06, mat.gold, 23.2, 1.75, -3.93, salonMirrorG);
  const salonGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.54),
    new THREE.MeshLambertMaterial({ color: 0xbfd4e0, emissive: 0x2a3640 }));
  salonGlass.position.set(23.2, 1.75, -3.89); salonMirrorG.add(salonGlass);
  for (let i = 0; i < 5; i++) for (const bx of [22.62, 23.78]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe8b8 }));
    bulb.position.set(bx, 1.05 + i * 0.35, -3.88); salonMirrorG.add(bulb);
  }
  tagged(salonMirrorG, "salonmirror");
  // Styling chair + counter with dryer, brushes, bottles.
  const salonChairG = new THREE.Group(); scene.add(salonChairG);
  box(0.62, 0.12, 0.58, new THREE.MeshLambertMaterial({ color: 0x8a0f2e }), 23.2, 0.62, -2.45, salonChairG);
  // 2.4.85: the back stood at z -2.12, between her and the camera — a
  // red slab hiding her. It belongs behind the seat (z -2.78); she sits
  // facing the room and the mirror. Tony gets his own chair beside her.
  box(0.62, 0.85, 0.1, new THREE.MeshLambertMaterial({ color: 0x8a0f2e }), 23.2, 1.05, -2.78, salonChairG);
  cyl(0.05, 0.05, 0.55, mat.steel, 23.2, 0.3, -2.45, 10, salonChairG);
  cyl(0.3, 0.34, 0.05, mat.blackGloss, 23.2, 0.03, -2.45, 16, salonChairG);
  // 2.4.92: armrests + a footrest — her feet rest on it (sole 0.23)
  // instead of dangling through the chair post.
  for (const ax of [-0.35, 0.35]) box(0.08, 0.05, 0.4, new THREE.MeshLambertMaterial({ color: 0x8a0f2e }), 23.2 + ax, 0.86, -2.5, salonChairG);
  box(0.4, 0.04, 0.22, mat.steel, 23.2, 0.205, -2.25, salonChairG);
  const tonySalonChair = new THREE.Group(); scene.add(tonySalonChair);
  box(0.62, 0.12, 0.58, new THREE.MeshLambertMaterial({ color: 0x5a1430 }), 24.15, 0.62, -2.45, tonySalonChair);
  box(0.62, 0.85, 0.1, new THREE.MeshLambertMaterial({ color: 0x5a1430 }), 24.15, 1.05, -2.78, tonySalonChair);
  cyl(0.05, 0.05, 0.55, mat.steel, 24.15, 0.3, -2.45, 10, tonySalonChair);
  cyl(0.3, 0.34, 0.05, mat.blackGloss, 24.15, 0.03, -2.45, 16, tonySalonChair);
  for (const ax of [-0.35, 0.35]) box(0.08, 0.05, 0.4, new THREE.MeshLambertMaterial({ color: 0x5a1430 }), 24.15 + ax, 0.86, -2.5, tonySalonChair);
  box(0.4, 0.04, 0.22, mat.steel, 24.15, 0.205, -2.25, tonySalonChair);
  tagged(tonySalonChair, "salonchair:tony");
  tagged(salonChairG, "salonchair");
  const salonCounter = box(1.7, 0.08, 0.5, mat.darkWood, 23.2, 0.92, -3.65);
  tagged(salonCounter, "saloncounter");
  const dryer = new THREE.Group(); scene.add(dryer);
  const dryerBody = cyl(0.055, 0.07, 0.24, new THREE.MeshLambertMaterial({ color: 0xff4fa8 }), 22.75, 1.05, -3.65, 10, dryer);
  dryerBody.rotation.z = Math.PI / 2.4;
  box(0.05, 0.16, 0.05, mat.black, 22.66, 0.98, -3.65, dryer);
  tagged(dryer, "salondryer");
  // Nail table with lamp + polish bottles.
  const nailTableG = new THREE.Group(); scene.add(nailTableG);
  box(1.15, 0.07, 0.55, mat.blackGloss, 21.7, 0.78, -3.55, nailTableG);
  for (const [lx, lz] of [[21.2, -3.75], [22.2, -3.75], [21.2, -3.35], [22.2, -3.35]])
    box(0.06, 0.78, 0.06, mat.darkWood, lx, 0.39, lz, nailTableG);
  const nailLampArm = cyl(0.02, 0.02, 0.5, mat.steel, 22.1, 1.05, -3.7, 8, nailTableG);
  nailLampArm.rotation.z = 0.5;
  const nailLampHead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 12),
    new THREE.MeshLambertMaterial({ color: 0xff4fa8, emissive: 0x4a0f2a }));
  nailLampHead.position.set(21.95, 1.28, -3.7); nailTableG.add(nailLampHead);
  tagged(nailTableG, "nailtable");
  // 2.4.85: a stool for Tony at the nail table (his join sat on air).
  const nailStool = new THREE.Group(); scene.add(nailStool);
  cyl(0.19, 0.19, 0.06, new THREE.MeshLambertMaterial({ color: 0x5a1430 }), 22.4, 0.5, -2.92, 12, nailStool);
  cyl(0.035, 0.035, 0.48, mat.steel, 22.4, 0.25, -2.92, 8, nailStool);
  // 2.4.92: foot ring at dangling-sole height
  const tonyRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.013, 8, 24), mat.steel);
  tonyRing.rotation.x = Math.PI / 2; tonyRing.position.set(22.4, 0.09, -2.92); nailStool.add(tonyRing);
  tagged(nailStool, "nailstool");
  // 2.4.92: her own stool at the nail table — she used to stand in
  // the table doing her nails. Seat top 0.53, feet flat on the floor.
  const herNailStool = new THREE.Group(); scene.add(herNailStool);
  cyl(0.19, 0.19, 0.06, new THREE.MeshLambertMaterial({ color: 0x8a0f2e }), 21.7, 0.5, -2.92, 12, herNailStool);
  cyl(0.035, 0.035, 0.48, mat.steel, 21.7, 0.25, -2.92, 8, herNailStool);
  const herRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.013, 8, 24), mat.steel);
  herRing.rotation.x = Math.PI / 2; herRing.position.set(21.7, 0.09, -2.92); herNailStool.add(herRing);
  tagged(herNailStool, "nailstool:her");
  // Stock shelves: polish rows, dye boxes, spray bottles, towels.
  const polishCols = [0xc01535, 0xff4fa8, 0x7a3fb4, 0x121014, 0x3fd8c8, 0xf2c14e, 0x57e389, 0xe8e0d0, 0x3a5ac9, 0xff7a2a];
  const salonStockG = new THREE.Group(); scene.add(salonStockG);
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 1.15 + shelf * 0.55;
    box(1.7, 0.05, 0.3, mat.darkWood, 25.0, sy, -3.8, salonStockG);
    for (let i = 0; i < 8; i++) {
      const bx = 24.3 + i * 0.2;
      if (shelf === 1 && i % 2 === 0) { // dye boxes on the middle shelf
        box(0.14, 0.34, 0.1, new THREE.MeshLambertMaterial({ color: polishCols[(i + shelf) % polishCols.length] }), bx, sy + 0.2, -3.8, salonStockG);
      } else { // polish / spray bottles
        cyl(0.045, 0.045, 0.16, new THREE.MeshLambertMaterial({ color: polishCols[(i * 3 + shelf) % polishCols.length] }), bx, sy + 0.11, -3.8, 8, salonStockG);
        cyl(0.025, 0.025, 0.07, mat.black, bx, sy + 0.22, -3.8, 8, salonStockG);
      }
    }
  }
  // Folded towels + a plant on the counter end.
  for (let i = 0; i < 3; i++)
    box(0.34, 0.07, 0.26, new THREE.MeshLambertMaterial({ color: [0xffd7ec, 0x2a2a33, 0x8a0f2e][i] }), 24.75, 0.45 + i * 0.08, -3.6, salonStockG);
  box(0.8, 0.42, 0.45, mat.darkWood, 24.75, 0.21, -3.6, salonStockG);
  tagged(salonStockG, "salonstock");
  decorPoster("girly", 21.35, 2.2, -3.97, 0, 0.6);
  // gothic arched window with moonlight
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.4), new THREE.MeshBasicMaterial({ map: canvasTex(128, 200, (g, w, h) => {
    g.fillStyle = "#07060c"; g.fillRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "#2b1f4a"); grd.addColorStop(1, "#0d0a18");
    g.fillStyle = grd; g.beginPath(); g.moveTo(10, h - 6); g.lineTo(10, 70); g.quadraticCurveTo(10, 14, w / 2, 6); g.quadraticCurveTo(w - 10, 14, w - 10, 70); g.lineTo(w - 10, h - 6); g.fill();
    g.fillStyle = "#f3e7b5"; g.beginPath(); g.arc(80, 60, 16, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2b1f4a"; g.beginPath(); g.arc(88, 54, 14, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 18; i++) { g.fillStyle = "rgba(255,255,255," + (0.3 + Math.random() * 0.6) + ")"; g.fillRect(14 + Math.random() * 100, 20 + Math.random() * 160, 2, 2); }
    g.strokeStyle = "#1a1420"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, h); g.moveTo(10, 110); g.lineTo(w - 10, 110); g.stroke();
  }) }));
  win.rotation.y = Math.PI / 2; win.position.set(-13.95, 1.9, 0.9); scene.add(win);

  /* ================= LIVING ROOM ================= */
  // rug
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#2a0e22"; g.beginPath(); g.arc(128, 128, 128, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#b8902e"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 116, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#5a1838"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 86, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#b8902e"; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52, 6, 0, Math.PI * 2); g.fill(); }
  }) }));
  rug.rotation.x = -Math.PI / 2; rug.scale.set(1.25, 0.85, 1); rug.position.set(-3.4, 0.006, -1.3); scene.add(rug);
  rug.userData.tap = "floor"; tappables.push(rug);

  // TV on a low stand
  const tvG = new THREE.Group(); scene.add(tvG);
  box(2.8, 0.5, 0.5, mat.black, -3.6, 0.25, -3.68, tvG);
  box(2.82, 0.03, 0.52, mat.gold, -3.6, 0.51, -3.68, tvG);
  box(2.56, 1.48, 0.08, mat.blackGloss, -3.6, 1.55, -3.9, tvG);
  const tvOffMat = new THREE.MeshBasicMaterial({ color: 0x07060a });
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 1.36), tvOffMat);
  tvScreen.position.set(-3.6, 1.55, -3.855); tvG.add(tvScreen);
  const tvGlow = glowSprite(0x6a8cff, 3.6, -3.6, 1.55, -3.4, null, 0);
  tagged(tvG, "tv");
  const tvChanCanvas = document.createElement("canvas"); tvChanCanvas.width = 256; tvChanCanvas.height = 144;
  const tvChanTex = new THREE.CanvasTexture(tvChanCanvas); tvChanTex.colorSpace = THREE.SRGBColorSpace;
  const tvChanMat = new THREE.MeshBasicMaterial({ map: tvChanTex });
  let tvVideoTex = null, tvVideoMat = null;
  const tvState = { on: false, video: null };
  function drawChannel(t) {
    const g = tvChanCanvas.getContext("2d"), w = 256, h = 144;
    const grd = g.createLinearGradient(0, 0, w, h);
    const k = (Math.sin(t * 0.4) + 1) / 2;
    grd.addColorStop(0, `rgb(${40 + k * 60},10,${70 + k * 40})`); grd.addColorStop(1, `rgb(10,${8 + k * 10},${30 + (1 - k) * 40})`);
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = `rgba(255,${80 + i * 30},${160 - i * 20},0.18)`;
      g.beginPath(); g.arc((t * 30 + i * 70) % (w + 60) - 30, 72 + Math.sin(t * 1.3 + i) * 34, 22 + i * 4, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "#f2eef5"; g.font = "700 18px Georgia, serif"; g.textAlign = "center";
    g.fillText("MIDNIGHT  CHANNEL", w / 2, 80);
    g.font = "11px sans-serif"; g.fillStyle = "#d4af37"; g.fillText("pick a video from your phone on the TV screen", w / 2, 100);
    g.fillStyle = "rgba(0,0,0,0.18)"; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
    tvChanTex.needsUpdate = true;
  }

  // speakers (stereo)
  const stereo = new THREE.Group(); scene.add(stereo);
  const coneMat = new THREE.MeshBasicMaterial({ color: 0x2a1036 });
  const cones = [];
  const stereoGlows = [];
  for (const x of [-5.35, -1.85]) {
    box(0.56, 1.15, 0.48, mat.blackGloss, x, 0.575, -3.62, stereo);
    box(0.58, 0.03, 0.5, mat.gold, x, 1.16, -3.62, stereo);
    for (const [y, r] of [[0.85, 0.15], [0.42, 0.2]]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.55, r, 20), coneMat);
      ring.position.set(x, y, -3.375); stereo.add(ring); cones.push(ring);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(r * 0.45, 16), mat.glassDark); dot.position.set(x, y, -3.374); stereo.add(dot);
    }
    stereoGlows.push(glowSprite(0xff2a8a, 1.8, x, 0.75, -3.2, null, 0));
  }
  tagged(stereo, "stereo");
  const stereoState = { on: false, level: 0 };

  // coffee table + photo album
  const ct = new THREE.Group(); scene.add(ct);
  box(1.5, 0.08, 0.75, mat.blackGloss, -3.5, 0.44, -1.55, ct);
  for (const [x, z] of [[-4.15, -1.85], [-2.85, -1.85], [-4.15, -1.25], [-2.85, -1.25]]) cyl(0.04, 0.03, 0.42, mat.gold, x, 0.21, z, 6, ct);
  const candle = cyl(0.05, 0.05, 0.16, mat.porcelain, -2.95, 0.56, -1.7, 8, ct);
  const flame = glowSprite(0xffb050, 0.32, -2.95, 0.68, -1.7, null, 0.85);
  tagged(ct, "floor");
  const album = new THREE.Group(); scene.add(album);
  const ab = box(0.5, 0.07, 0.38, mat.velvetRed, -3.7, 0.515, -1.55, album); ab.rotation.y = 0.2;
  const abT = box(0.36, 0.005, 0.26, mat.gold, -3.7, 0.553, -1.55, album); abT.rotation.y = 0.2;
  const albumHit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.65), new THREE.MeshBasicMaterial({ visible: false }));
  albumHit.position.set(-3.7, 0.6, -1.55); album.add(albumHit);
  glowSprite(0xd4af37, 0.7, -3.7, 0.6, -1.5, null, 0.18);
  tagged(album, "album");

  /* ---- Wall photo album (2.4.89) --------------------------------
     Tony: "make a album on the wall you touch and it expands in
     various 3D style perspective movement drag expand 3D
     interactive". A framed album on the living-room wall showing
     her real saved photos; touching it opens it in 3D (the frame
     lifts off the wall, grows, and its side panels swing open)
     and opens the interactive album panel, where photos drag
     through in perspective and expand. Photos come from the
     app's persistent album store via setAlbumPhotos. */
  const wallAlbum = { group: null, photos: [], open: 0, target: 0, wings: [] };
  {
    const wa = new THREE.Group(); wa.position.set(-1.35, 2.05, -3.9); scene.add(wa);
    wallAlbum.group = wa;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 0.07), mat.darkWood); wa.add(frame);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.23, 0.03), mat.gold); trim.position.z = -0.02; wa.add(trim);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.02), new THREE.MeshLambertMaterial({ color: 0x241020 }));
    board.position.z = 0.04; wa.add(board);
    const placeholder = canvasTex(128, 160, (g, w, h) => {
      g.fillStyle = "#2a1428"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#ff7ab8"; g.font = "52px serif"; g.textAlign = "center"; g.fillText("♥", w / 2, h / 2 + 6);
      g.fillStyle = "#e8d8a8"; g.font = "bold 15px Georgia, serif"; g.fillText("Our Photos", w / 2, h - 16);
    });
    const photoAt = (parent, x, y) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.52),
        new THREE.MeshBasicMaterial({ map: placeholder }));
      m.position.set(x, y, 0.055); parent.add(m); wallAlbum.photos.push(m); return m;
    };
    photoAt(wa, -0.5, 0.26); photoAt(wa, 0, 0.26); photoAt(wa, 0.5, 0.26);
    photoAt(wa, -0.5, -0.3); photoAt(wa, 0, -0.3); photoAt(wa, 0.5, -0.3);
    // side wings that swing open with the 3D expand
    for (const s of [-1, 1]) {
      const wing = new THREE.Group(); wing.position.set(s * 0.85, 0, 0); wa.add(wing);
      const wp = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.15, 0.05), mat.darkWood);
      wp.position.x = s * 0.31; wing.add(wp);
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.58), new THREE.MeshBasicMaterial({ map: placeholder }));
      photo.position.set(s * 0.31, 0.1, 0.035); wing.add(photo); wallAlbum.photos.push(photo);
      const photo2 = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.4), new THREE.MeshBasicMaterial({ map: placeholder }));
      photo2.position.set(s * 0.31, -0.36, 0.035); wing.add(photo2); wallAlbum.photos.push(photo2);
      wing.rotation.y = s * 0.12; // nearly flat against the wall when closed
      wallAlbum.wings.push({ wing, s });
    }
    const waHit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
    waHit.position.z = 0.15; wa.add(waHit);
    glowSprite(0xff7ab8, 1.6, -1.35, 2.05, -3.6, null, 0.14);
    tagged(wa, "wallalbum");
  }
  function setAlbumPhotos(urls) {
    const list = (urls || []).filter((u) => typeof u === "string" && u);
    if (!list.length) return { ok: false, error: "no-photos" };
    const loader = new THREE.TextureLoader();
    wallAlbum.photos.forEach((m, i) => {
      const url = list[i % list.length];
      loader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        if (m.material.map && m.material.map.isCanvasTexture !== true) m.material.map.dispose();
        m.material.map = tex; m.material.needsUpdate = true;
      }, undefined, () => {});
    });
    return { ok: true, count: list.length };
  }
  function expandWallAlbum(on) {
    wallAlbum.target = on ? 1 : 0;
    return { ok: true, open: !!on };
  }
  function stepWallAlbum(dt) {
    const d = wallAlbum.target - wallAlbum.open;
    if (Math.abs(d) < 0.001) { wallAlbum.open = wallAlbum.target; return; }
    wallAlbum.open += Math.sign(d) * Math.min(Math.abs(d), dt * 2.2);
    const o = wallAlbum.open, e = o * o * (3 - 2 * o);
    const wa = wallAlbum.group;
    wa.scale.setScalar(1 + e * 0.45);
    wa.position.z = -3.9 + e * 0.85;
    wa.rotation.x = -e * 0.1;
    for (const { wing, s } of wallAlbum.wings) wing.rotation.y = s * (0.12 + e * 0.85);
  }

  // couch, angled toward the TV
  const couch = new THREE.Group(); scene.add(couch);
  // 2.4.92: seat lowered to her measured leg length — cushion top
  // 0.48, her feet rest flat on the floor (SEAT_MATH).
  box(2.7, 0.34, 0.95, mat.velvet, 0, 0.17, 0, couch);
  box(2.7, 0.18, 0.86, mat.velvet, 0, 0.39, -0.02, couch);
  // 2.4.85: back lowered (top 1.095 -> 0.96) — at full height it hid
  // seated figures from the room camera; they read over it now.
  box(2.7, 0.6, 0.24, mat.velvet, 0, 0.54, 0.38, couch);
  for (const s of [-1, 1]) box(0.24, 0.62, 0.95, mat.velvet, s * 1.33, 0.42, 0, couch);
  box(2.74, 0.04, 0.26, mat.gold, 0, 0.86, 0.38, couch);
  for (const x of [-0.7, 0.7]) { const c = box(0.5, 0.42, 0.14, mat.pillow, x, 0.66, 0.2, couch); c.rotation.x = -0.2; }
  couch.position.set(-2.9, 0, 0.35);
  couch.rotation.y = -0.18;
  tagged(couch, "couch");

  // gaming desk with dual monitors, glowing tower, mic
  const desk = new THREE.Group(); scene.add(desk);
  box(2.4, 0.07, 0.75, mat.black, 2.0, 0.76, -3.55, desk);
  for (const x of [0.9, 3.1]) box(0.06, 0.74, 0.7, mat.blackGloss, x, 0.37, -3.55, desk);
  const monCanvas = (kind) => canvasTex(256, 160, (g, w, h) => {
    g.fillStyle = "#0b0812"; g.fillRect(0, 0, w, h);
    if (kind === "chat") {
      g.fillStyle = "#ff7ab8"; g.font = "700 15px monospace"; g.fillText("AIMMIANNA // MEMORY", 12, 22);
      g.fillStyle = "#3a2347"; for (let i = 0; i < 5; i++) g.fillRect(i % 2 ? 70 : 12, 36 + i * 22, 160, 15);
      g.fillStyle = "#d4af37"; g.fillRect(12, 142, 120, 6);
    } else {
      const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "#2a0f3e"); grd.addColorStop(1, "#ff2a6a");
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1;
      for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(w / 2, 70); g.lineTo(i * 32, h); g.stroke(); }
      for (let y = 90; y < h; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = "#ffd76a"; g.beginPath(); g.arc(w / 2, 60, 26, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff"; g.font = "700 13px monospace"; g.fillText("1UP  0420", 12, 20);
    }
  });
  const monMats = [new THREE.MeshBasicMaterial({ map: monCanvas("chat") }), new THREE.MeshBasicMaterial({ map: monCanvas("game") })];
  [[1.45, 0.12, 0], [2.55, -0.12, 1]].forEach(([x, ry, i]) => {
    const mg = new THREE.Group(); mg.position.set(x, 1.22, -3.7); mg.rotation.y = ry; desk.add(mg);
    box(1.06, 0.66, 0.05, mat.blackGloss, 0, 0, 0, mg);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6), monMats[i]); scr.position.z = 0.03; mg.add(scr);
    box(0.06, 0.38, 0.05, mat.blackGloss, 0, -0.45, -0.05, mg);
  });
  box(0.6, 0.02, 0.22, mat.blackGloss, 2.0, 0.81, -3.3, desk); // keyboard
  const kbGlow = box(0.56, 0.005, 0.18, new THREE.MeshBasicMaterial({ color: 0xff2a8a }), 2.0, 0.825, -3.3, desk);
  // mic on a boom arm
  cyl(0.06, 0.08, 0.04, mat.blackGloss, 2.95, 0.81, -3.4, 10, desk);
  cyl(0.015, 0.015, 0.4, mat.steel, 2.95, 1.0, -3.4, 6, desk);
  const micHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 4, 8), mat.black); micHead.position.set(2.95, 1.27, -3.4); desk.add(micHead);
  const micRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 6, 16), new THREE.MeshBasicMaterial({ color: 0xff2a3a })); micRing.rotation.x = Math.PI / 2; micRing.position.set(2.95, 1.2, -3.4); desk.add(micRing);
  // tower
  const tower = box(0.36, 0.85, 0.7, mat.blackGloss, 3.55, 0.43, -3.5, desk);
  const rgbMat = new THREE.MeshBasicMaterial({ color: 0xff00aa });
  const rgbPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.74), rgbMat); rgbPanel.rotation.y = -Math.PI / 2; rgbPanel.position.set(3.365, 0.43, -3.5);
  rgbPanel.material = new THREE.MeshBasicMaterial({ color: 0xff00aa, transparent: true, opacity: 0.55 }); desk.add(rgbPanel);
  const fanMat = new THREE.MeshBasicMaterial({ color: 0xff00aa });
  const fans = [];
  for (const y of [0.62, 0.3]) { const f = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 6, 20), fanMat); f.rotation.y = -Math.PI / 2; f.position.set(3.36, y, -3.5); desk.add(f); fans.push(f); }
  const pcGlow = glowSprite(0xff00aa, 1.6, 3.4, 0.5, -3.3, null, 0.35);
  const monGlow = glowSprite(0x8a5cff, 3.2, 2.0, 1.25, -3.4, null, 0.28);
  // gaming chair — 2.4.92: seat top 0.48, her feet reach the floor flat.
  box(0.6, 0.1, 0.6, mat.velvetRed, 2.0, 0.43, -2.75, desk);
  box(0.6, 0.8, 0.1, mat.velvetRed, 2.0, 0.88, -2.45, desk);
  cyl(0.04, 0.04, 0.4, mat.steel, 2.0, 0.2, -2.75, 6, desk);
  // 2.4.85: Tony's chair at the same desk (his PC join sat on air).
  box(0.55, 0.09, 0.55, new THREE.MeshLambertMaterial({ color: 0x5a1430 }), 2.78, 0.43, -2.75, desk);
  box(0.55, 0.7, 0.09, new THREE.MeshLambertMaterial({ color: 0x5a1430 }), 2.78, 0.83, -2.47, desk);
  cyl(0.04, 0.04, 0.4, mat.steel, 2.78, 0.2, -2.75, 6, desk);
  tagged(desk, "pc");

  // floor lamp (living)
  const fl = new THREE.Group(); scene.add(fl);
  cyl(0.18, 0.22, 0.05, mat.gold, 0.3, 0.025, -3.55, 14, fl);
  cyl(0.025, 0.025, 1.7, mat.gold, 0.3, 0.88, -3.55, 6, fl);
  const flShade = cyl(0.18, 0.32, 0.36, new THREE.MeshBasicMaterial({ color: 0xffc27a }), 0.3, 1.86, -3.55, 16, fl);
  roomLights.living.shades.push(flShade);
  roomLights.living.glows.push(glowSprite(0xffc27a, 1.8, 0.3, 1.86, -3.4));
  tagged(fl, "lamp:living");

  /* ================= KITCHEN ================= */
  const kit = new THREE.Group(); scene.add(kit);
  box(4.4, 0.88, 0.66, mat.cab, 6.4, 0.44, -3.66, kit);
  box(4.44, 0.05, 0.7, mat.counter, 6.4, 0.905, -3.64, kit);
  box(4.44, 0.02, 0.02, mat.gold, 6.4, 0.9, -3.29, kit);
  for (let i = 0; i < 6; i++) box(0.03, 0.03, 0.02, mat.gold, 4.6 + i * 0.72, 0.75, -3.32, kit); // knobs
  box(3.0, 0.75, 0.4, mat.cab, 6.0, 2.35, -3.8, kit); // upper cabinets
  box(3.02, 0.03, 0.42, mat.gold, 6.0, 1.97, -3.79, kit);
  // backsplash tiles
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.0), new THREE.MeshLambertMaterial({ map: checker("#2b0f18", "#140c12", 10) }));
  bs.position.set(6.4, 1.42, -3.98); kit.add(bs);
  tagged(kit, "counter");
  // fridge
  const fridge = new THREE.Group(); scene.add(fridge);
  box(0.95, 2.15, 0.78, mat.fridge, 9.35, 1.075, -3.58, fridge);
  box(0.97, 0.02, 0.8, mat.trim, 9.35, 1.42, -3.58, fridge);
  box(0.04, 0.5, 0.05, mat.gold, 8.95, 1.75, -3.17, fridge);
  box(0.04, 0.6, 0.05, mat.gold, 8.95, 0.95, -3.17, fridge);
  // magnets
  for (const [x, y, c] of [[9.5, 1.85, 0xff4fa8], [9.65, 1.6, 0xd4af37], [9.4, 1.2, 0xa040ff]]) { const mg = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), new THREE.MeshBasicMaterial({ color: c })); mg.position.set(x, y, -3.185); fridge.add(mg); }
  tagged(fridge, "fridge");
  // microwave
  const mw = new THREE.Group(); scene.add(mw);
  box(0.62, 0.36, 0.42, mat.blackGloss, 5.0, 1.11, -3.68, mw);
  const mwDoorMat = new THREE.MeshBasicMaterial({ color: 0x0b0a10 });
  const mwDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), mwDoorMat); mwDoor.position.set(4.93, 1.11, -3.465); mw.add(mwDoor);
  const mwClock = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.04), new THREE.MeshBasicMaterial({ color: 0x40ff9a })); mwClock.position.set(5.23, 1.2, -3.465); mw.add(mwClock);
  tagged(mw, "microwave");
  // coffee maker
  const cm = new THREE.Group(); scene.add(cm);
  box(0.36, 0.5, 0.32, mat.black, 7.5, 1.18, -3.72, cm);
  box(0.36, 0.08, 0.42, mat.black, 7.5, 1.39, -3.67, cm);
  box(0.36, 0.03, 0.36, mat.steel, 7.5, 0.945, -3.6, cm);
  const pot = cyl(0.11, 0.1, 0.22, new THREE.MeshLambertMaterial({ color: 0x9aa0b0, transparent: true, opacity: 0.35 }), 7.5, 1.07, -3.55, 14, cm);
  const brew = cyl(0.095, 0.09, 0.2, new THREE.MeshLambertMaterial({ color: 0x2a1408 }), 7.5, 0.97, -3.55, 12, cm);
  brew.scale.y = 0.05; brew.position.y = 0.965;
  const cmLightMat = new THREE.MeshBasicMaterial({ color: 0x331010 });
  const cmLight = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), cmLightMat); cmLight.position.set(7.62, 1.32, -3.555); cm.add(cmLight);
  const cmHit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.7), new THREE.MeshBasicMaterial({ visible: false })); cmHit.position.set(7.5, 1.2, -3.55); cm.add(cmHit);
  const cmGlow = glowSprite(0xff5a2a, 0.8, 7.5, 1.2, -3.4, null, 0);
  // two mugs
  for (const x of [8.0, 8.2]) cyl(0.045, 0.04, 0.1, mat.velvetRed, x, 0.98, -3.5, 10, cm);
  tagged(cm, "coffee");

  // Her recipe book (2.4.80) on the counter — mushroom dishes and
  // 420 treats, favourites marked. Tap opens her recipe book.
  const recipeBookG = new THREE.Group(); scene.add(recipeBookG);
  const bookCover = box(0.34, 0.05, 0.46, mat.velvetRed, 6.55, 0.955, -3.55, recipeBookG);
  bookCover.rotation.y = -0.3;
  const bookPages = box(0.3, 0.035, 0.42, mat.white, 6.55, 0.975, -3.55, recipeBookG);
  bookPages.rotation.y = -0.3;
  const bookHeart = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 7),
    new THREE.MeshLambertMaterial({ color: 0xff4fa8 }));
  bookHeart.scale.set(1, 0.45, 1); bookHeart.position.set(6.55, 1.0, -3.55); recipeBookG.add(bookHeart);
  tagged(recipeBookG, "recipebook");

  // pendant lamp
  const pend = new THREE.Group(); scene.add(pend);
  cyl(0.008, 0.008, 0.75, mat.black, 6.8, 3.02, -1.2, 4, pend);
  const pShade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.3, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x1a1420, side: THREE.DoubleSide }));
  pShade.position.set(6.8, 2.55, -1.2); pend.add(pShade);
  const pBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc27a })); pBulb.position.set(6.8, 2.42, -1.2); pend.add(pBulb);
  roomLights.kitchen.shades.push(pBulb);
  roomLights.kitchen.glows.push(glowSprite(0xffc27a, 1.5, 6.8, 2.4, -1.2));
  const pendHit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.8), new THREE.MeshBasicMaterial({ visible: false })); pendHit.position.set(6.8, 2.6, -1.2); pend.add(pendHit);
  tagged(pend, "lamp:kitchen");
  // bistro table
  const bt = new THREE.Group(); scene.add(bt);
  cyl(0.5, 0.5, 0.04, mat.blackGloss, 6.8, 0.76, 0.2, 20, bt);
  cyl(0.04, 0.04, 0.74, mat.gold, 6.8, 0.38, 0.2, 6, bt);
  cyl(0.25, 0.28, 0.03, mat.gold, 6.8, 0.015, 0.2, 14, bt);
  for (const x of [6.05, 7.55]) {
    cyl(0.2, 0.2, 0.06, mat.velvetRed, x, 0.55, 0.2, 14, bt); cyl(0.03, 0.03, 0.53, mat.gold, x, 0.27, 0.2, 6, bt);
    // 2.4.92: foot ring at her dangling sole height (0.16)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.015, 8, 24), mat.gold);
    ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.16, 0.2); bt.add(ring);
  }
  const rose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshLambertMaterial({ color: 0xc0392b })); rose.position.set(6.8, 0.92, 0.2); bt.add(rose);
  cyl(0.04, 0.05, 0.14, new THREE.MeshLambertMaterial({ color: 0x8890a0, transparent: true, opacity: 0.5 }), 6.8, 0.84, 0.2, 8, bt);
  tagged(bt, "floor");

  /* ================= BATHROOM ================= */
  const tub = new THREE.Group(); scene.add(tub);
  const tubBody = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xe9e4ea, side: THREE.DoubleSide }));
  tubBody.scale.set(1.25, 0.58, 0.58); tubBody.position.set(12.0, 0.78, -3.25); tub.add(tubBody);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 32), mat.porcelain);
  rim.rotation.x = Math.PI / 2; rim.scale.set(1.25, 0.58, 1); rim.position.set(12.0, 0.78, -3.25); tub.add(rim);
  const outer = new THREE.Mesh(new THREE.SphereGeometry(1.02, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2a0f2e }));
  outer.scale.set(1.25, 0.6, 0.6); outer.position.set(12.0, 0.78, -3.25); tub.add(outer);
  for (const [x, z] of [[11.1, -3.0], [12.9, -3.0], [11.1, -3.5], [12.9, -3.5]]) { const ft = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat.gold); ft.position.set(x, 0.12, z); ft.scale.y = 1.6; tub.add(ft); }
  const waterMat = new THREE.MeshLambertMaterial({ color: 0x5aa0d0, transparent: true, opacity: 0.55, emissive: 0x0a2a40 });
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 28), waterMat);
  water.rotation.x = -Math.PI / 2; water.scale.set(1.17, 0.52, 1); water.position.set(12.0, 0.6, -3.25); tub.add(water);
  // faucet
  cyl(0.03, 0.03, 0.5, mat.gold, 13.15, 1.0, -3.4, 6, tub);
  const spout = cyl(0.025, 0.025, 0.25, mat.gold, 13.05, 1.25, -3.4, 6, tub); spout.rotation.z = Math.PI / 2;
  // bubbles (one instanced mesh)
  const bubbleGeo = new THREE.SphereGeometry(1, 10, 8);
  const bubbleMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x332a3a, transparent: true, opacity: 0.92 });
  const BUBBLES = 34;
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, BUBBLES);
  const bubbleSeeds = [];
  for (let i = 0; i < BUBBLES; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.92;
    bubbleSeeds.push({ x: 12.0 + Math.cos(a) * r * 1.12, z: -3.25 + Math.sin(a) * r * 0.46, s: 0.07 + Math.random() * 0.1, p: Math.random() * 6 });
  }
  bubbles.visible = false; tub.add(bubbles);
  const tubHit = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.0, 1.3), new THREE.MeshBasicMaterial({ visible: false })); tubHit.position.set(12, 0.5, -3.25); tub.add(tubHit);
  tagged(tub, "bathtub");
  // steam sprites (shared by tub and coffee)
  const steamTex = GLOW;
  function makeSteam(n, x, y, z, spread, size) {
    const arr = [];
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, color: 0xe8e0f0, transparent: true, opacity: 0, depthWrite: false }));
      s.userData = { x: x + (Math.random() - 0.5) * spread, y, z: z + (Math.random() - 0.5) * spread * 0.3, p: i / n, size };
      s.scale.set(size, size, 1); s.position.set(x, y, z); scene.add(s); arr.push(s);
    }
    return arr;
  }
  const tubSteam = makeSteam(7, 12.0, 0.8, -3.25, 1.8, 0.9);
  const coffeeSteam = makeSteam(4, 7.5, 1.2, -3.55, 0.12, 0.35);
  const bathState = { on: false };
  const brewState = { until: 0, start: 0, level: 0.05 };
  // sink + glowing mirror
  const sink = new THREE.Group(); scene.add(sink);
  cyl(0.12, 0.16, 0.8, mat.porcelain, 14.15, 0.4, -3.65, 12, sink);
  const basin = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xe9e4ea, side: THREE.DoubleSide }));
  basin.scale.set(1, 0.5, 0.8); basin.position.set(14.15, 0.92, -3.65); sink.add(basin);
  cyl(0.02, 0.02, 0.2, mat.gold, 14.15, 1.02, -3.88, 6, sink);
  const sinkMirrorMat = new THREE.MeshBasicMaterial({ map: canvasTex(128, 160, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, "#3d3456"); grd.addColorStop(1, "#141020");
    g.fillStyle = grd; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.moveTo(16, 150); g.lineTo(60, 10); g.lineTo(80, 10); g.lineTo(36, 150); g.fill();
  }) });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), sinkMirrorMat); sm.position.set(14.15, 1.75, -3.96); sink.add(sm);
  const smFrameMat = new THREE.MeshBasicMaterial({ color: 0xb04bff });
  for (const [w, h, x, y] of [[0.85, 0.05, 0, 0.5], [0.85, 0.05, 0, -0.5], [0.05, 1.05, -0.42, 0], [0.05, 1.05, 0.42, 0]]) box(w, h, 0.03, smFrameMat, 14.15 + x, 1.75 + y, -3.94, sink);
  const sinkGlow = glowSprite(0xb04bff, 2.2, 14.15, 1.75, -3.75, null, 0.35);
  tagged(sink, "sink");
  // sconce (bath lamp)
  const sc = new THREE.Group(); scene.add(sc);
  box(0.12, 0.25, 0.06, mat.gold, 13.35, 2.05, -3.96, sc);
  const scBulb = cyl(0.07, 0.09, 0.22, new THREE.MeshBasicMaterial({ color: 0xa040ff }), 13.35, 2.2, -3.86, 10, sc);
  roomLights.bathroom.shades.push(scBulb);
  roomLights.bathroom.glows.push(glowSprite(0xa040ff, 1.3, 13.35, 2.2, -3.75));
  const scHit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.5), new THREE.MeshBasicMaterial({ visible: false })); scHit.position.set(13.35, 2.15, -3.8); sc.add(scHit);
  tagged(sc, "lamp:bathroom");
  // candles + plant
  for (const [x, z] of [[10.6, -3.7], [10.8, -3.75]]) { cyl(0.04, 0.04, 0.18, mat.porcelain, x, 0.09, z, 8); glowSprite(0xffb050, 0.28, x, 0.22, z, null, 0.8); }
  const towel = box(0.5, 0.7, 0.04, mat.velvetRed, 10.6, 1.3, -3.96);

  /* ------------ lamp application */
  function applyLamp(id) {
    const r = roomLights[id], mode = LAMP_MODES[r.mode];
    const c = new THREE.Color(mode.color);
    // Candles are real light: each lit candle warms the ritual room, and
    // with the lamp off they light it on their own (2.4.8).
    const boost = id === "ritual" ? candleBoost : 0;
    r.light.color.set(mode.i ? mode.color : (boost > 0 ? 0xffb13a : 0xffffff));
    r.light.intensity = (mode.i ? r.base : 0) + boost;
    r.shades.forEach((s) => { s.material.color.copy(mode.i ? c : new THREE.Color(0x221a26)); });
    r.glows.forEach((g) => { g.material.color.copy(c); g.material.opacity = mode.i ? 0.55 : 0; });
  }
  ROOM_ORDER.forEach(applyLamp);
  function applyLED() {
    const col = LED_COLORS[ledState.mode];
    ledMat.color.set(ledState.mode === "off" ? 0x150f18 : col);
    ledGlows.forEach((g) => { g.material.color.set(col); g.material.opacity = ledState.mode === "off" ? 0 : 0.28; });
  }
  applyLED();

  /* ------------ avatar */
  const avatar = (opts.avatarFactory ? opts.avatarFactory(THREE, { shadowTexture: SHADOW }) : new BuiltInAvatar(SHADOW));
  scene.add(avatar.object3d);
  avatar.pickMesh.userData.tap = "her";
  const her = {
    pos: new THREE.Vector3(SPOTS.living_center.x, 0, SPOTS.living_center.z),
    path: [], speed: 1.55, spot: "living_center", pose: null, activity: "vibe",
    talking: false, room: "living", moveDir: 0, heading: 0, arriveCb: null, mode: "idle"
  };
  // 2.4.58: autonomous wandering — she walks the room on her own when
  // nothing else has her. See stepWander (near goToSpot). First wander
  // ~25 s after the world opens, if she has been idle that long.
  const wander = { enabled: true, onWander: false, count: 0, nextAt: 25, home: null };
  // 2.4.6 pose override: a temporary pose (from the Poses menu, chat, or a
  // routine) that wins over the spot pose / activity until it expires.
  let poseOverride = null, poseOverrideUntil = 0;
  function setPose(name, ms) {
    if (!name) { poseOverride = null; poseOverrideUntil = 0; return; }
    poseOverride = name; poseOverrideUntil = Date.now() + (ms || 9000);
    // 2.4.13: the warm poses are shared — when Aimmianna hugs or hearts,
    // Autumn does it with her, so she feels present, not parked.
    // 2.4.14: Summer joins the warm poses too.
    // 2.4.15: Tony joins them as well, in his shared slot.
    if (name === "hug") { guestEmote("hug"); summerEmote("hug"); tonyEmote("hug"); }
    else if (name === "heart") { guestEmote("heart_pose"); summerEmote("heart_pose"); tonyEmote("heart_pose"); }
  }
  avatar.object3d.position.copy(her.pos);

  /* ------------ Autumn — the first guest avatar (2.4.13) -------------
     She lives in the SHARED apartment only — never in Tony's private
     Game Mode (guests are blocked from it; see app.js). Same loading
     pattern as Tony's Tripo GLB in life-figures.js: background load,
     auto-fit, idle + walk + hug + heart_pose clips from her own file.
     Her file ships as 5 chunks (.part0..4) through the Contents API —
     the chunked loader glues them back together before parsing, so the
     single 72 MB file is never uploaded.
     SCALE RULE (2.4.17 balance — the old equal-scale rule is gone):
     the four figures now stand at distinct natural heights — Tony 1.92,
     Autumn 1.86, Aimmianna 1.81, Summer 1.78 (Summer 5'5" is the anchor).
     Autumn is 5'8" here — Tony's call, swapped with Aimmianna's number.
     Her figure was slimmed to her real build (5'6", 115 lbs, petite) as a morph target baked into the
     GLB; her face and hair are untouched. Her private collection and
     private memories are NOT wired anywhere here — this is a 3D figure
     only, and nothing about her private side goes to the shared world. */
  const GUEST_HEIGHT = 1.86; // 2.4.17: Autumn 5'8" (1.86) — was 1.7
  const GUEST_MODEL = "Autumn_Tripo3d_0_ggkz.glb";
  const GUEST_VERSION = "2432"; // 2.4.32: head_match re-baked on face width (x1.819, was x1.674); Draco 44,463,460 bytes — bump ONLY when her file actually changes
  const GUEST_PARTS = 5; // chunked upload: .part0..4, 8,892,692 bytes each — Draco file is 44,463,460 bytes
  // Summer (2.4.14) — 1.78 units, the 5'5" anchor of the 2.4.17 balance.
  // She is now 0.03 shorter than Aimmianna (1.81), not level with her.
  const SUMMER_HEIGHT = 1.78;
  const SUMMER_MODEL = "Summer_0_cy1n.glb";
  const SUMMER_VERSION = "2432"; // 2.4.32: head_match re-baked on face width (x2.002, was x1.610); Draco 46,065,864 bytes — bump ONLY when her file actually changes
  const SUMMER_PARTS = 5; // chunked upload: .part0..4, 9,213,173 bytes each (last 9,213,172) — Draco file is 46,065,864 bytes
  /* Chunked GLB loader (2.4.14 patch) — the git push to github.com is
     blocked, so big models ship as ~16 MB pieces through the Contents
     API instead of one file. Fetch the parts in order, glue the bytes
     back together, and parse the reassembled buffer exactly as if it
     were the single file. A failed part throws, and the caller's
     try/catch leaves the shared apartment open with the guest simply
     absent — the same graceful failure as a missing file.
     2.4.22: every chunk URL carries the model's own ?v= query, so the
     service worker's persistent models cache keys by full URL — a new
     app version re-downloads ONLY the models whose file actually
     changed, the rest stay warm. The part buffers are dropped as soon
     as the combined buffer is built, so the phone never holds two
     copies of a 72 MB model at once. */
  async function loadChunkedGlb(loader, modelFile, partCount, version) {
    const base = new URL(`./assets/models/${modelFile}`, import.meta.url).href;
    const buffers = [];
    let total = 0;
    for (let i = 0; i < partCount; i++) {
      const res = await fetch(`${base}.part${i}?v=${version || "1"}`);
      if (!res.ok) throw new Error(`Guest model part ${i} of ${modelFile} failed: HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      buffers.push(buf);
      total += buf.byteLength;
    }
    const combined = new Uint8Array(total);
    let offset = 0;
    for (const buf of buffers) { combined.set(new Uint8Array(buf), offset); offset += buf.byteLength; }
    buffers.length = 0; // 2.4.22: drop the parts — the combined buffer is the only copy now
    return new Promise((resolve, reject) => loader.parse(combined.buffer, base, resolve, reject));
  }
  // 2.4.16: Summer's relaxed idle arms. Her GLB has no idle clip, so with
  // no clip playing she renders in her T-pose bind pose — arms outstretched.
  // These local-space rotations hang her arms at her sides: upper arms down
  // with a slight outward splay, forearms down with a slight forward elbow
  // bend. They were computed from her actual skeleton (bind-pose joint
  // directions, verified by simulation — see BUILD_NOTE_2.4.15.md): the
  // simulation lands both hands beside her thighs, just outside them, never
  // through the torso and never behind her back. The rotations themselves
  // are unchanged in 2.4.16; only HOW they are applied changed, because
  // 2.4.15 multiplied them onto the bones every frame and they compounded
  // into a spin. See applyIdleArms below for the fixed application.
  const SUMMER_IDLE_ARMS = {
    L_Upperarm: [{ axis: [-1, 0, 0], angle: 1.6164 }],
    R_Upperarm: [{ axis: [1, 0, 0], angle: 1.6635 }],
    L_Forearm: [{ axis: [-0.153, 0.908, -0.391], angle: 0.3416 }],
    R_Forearm: [{ axis: [-0.403, -0.875, -0.267], angle: 0.3282 }],
  };
  class GuestAvatar {
    constructor(modelFile, partCount, height, groupName, tapTag, relaxedIdle = false, version = "1", headMorphScale = null) {
      this.modelFile = modelFile;
      this.partCount = partCount;
      this.version = version; // 2.4.22: per-model ?v= query for the chunk URLs
      this.height = height;
      this.group = new THREE.Group();
      this.group.name = groupName;
      this.tapTag = tapTag;
      this.group.visible = false; // shown once the model lands
      this.model = null; this.mixer = null; this.actions = null;
      this.motion = null; this.modelFailed = false;
      // 2.4.22: while Apartment Life runs, the shared Tony steps out of
      // sight (see setLifeFigures) — this flag stops his load() from
      // showing him again if he lands mid-Life.
      this.suppressVisible = false;
      // 2.4.15: relaxed-idle arms (Summer only — her file has no idle clip).
      this.relaxedIdle = relaxedIdle;
      // 2.4.82: optional per-axis scale for a baked head_match morph
      // delta (Tony only — see makeTonyAvatar). Null for everyone else,
      // so Aimmianna, Summer and Autumn load exactly as before.
      this.headMorphScale = headMorphScale;
      this.idleArmBones = {};
      this._idleArmWeight = 0;
      this._idleArmQ = new THREE.Quaternion();
      this._idleArmAxis = new THREE.Vector3();
      // 2.4.16: bind-pose snapshot for the idle arms, and the action
      // currently fading out after a clip stops (see applyIdleArms).
      this._idleArmBind = {};
      this._fadingAction = null;
      // 2.4.75: Tony's join-pose layer (only his figure ever gets a
      // join pose set — Summer/Autumn behaviour is unchanged). The tilt
      // group sits between the world group and the facing group so the
      // whole figure can lay back (bed, hammock) without fighting the
      // heading yaw.
      this.tilt = new THREE.Group();
      this.group.add(this.tilt);
      this.joinBones = {};
      this.joinPose = null;
      this.joinWeight = 0;      // eased by the world tick
      this._joinQ = new THREE.Quaternion();
      this._joinAxis = new THREE.Vector3();
      this._joinPrev = new Map();
      this.cup = null;
    }
    async load() {
      try {
        const { GLTFLoader } = await import("./vendor/loaders/GLTFLoader.js?v=2.4.92");
        // 2.4.24: guest models are Draco-compressed — decoder in vendor/draco/.
        const { DRACOLoader } = await import("./vendor/loaders/DRACOLoader.js?v=2.4.92");
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath("./vendor/draco/");
        const loader = new GLTFLoader();
        loader.setDRACOLoader(dracoLoader);
        const gltf = await loadChunkedGlb(loader, this.modelFile, this.partCount, this.version);
        const { scene: model, animations } = gltf;
        // 2.4.57: same bind-pose snapshot as Aimmianna's model (see
        // captureBindSkin in outfits3d.js) — a skirt picked mid-walk
        // used to bake the stride into the garment until the next pick.
        try {
          let baseMesh = null;
          model.traverse((m) => { if (!baseMesh && m.isSkinnedMesh) baseMesh = m; });
          if (baseMesh) captureBindSkin(baseMesh);
        } catch (e) { /* fall back to the live derivation at build time */ }
        this.mixer = new THREE.AnimationMixer(model);
        this.actions = Object.fromEntries(animations.map((clip) => [clip.name, this.mixer.clipAction(clip)]));
        /* 2.4.87 — WALK GLITCH FIX (Tony: "when i walk i glitch out
           and come back every few couple secs"). The guest walk clips
           carry baked ROOT MOTION: the Hip translation track travels
           (Tony 1.34 units, Autumn 1.53, Summer 1.44 over the 2.33 s
           loop) and the last key does not meet the first, so every
           loop the whole figure snapped back to the start of the
           stride — glitch out, come back, every couple of seconds.
           The group already moves the figure along its path, so the
           clip's travel is double movement ending in a snap. Fix:
           strip the linear drift from every root-bone translation
           track (BoneRoot/Hip/Pelvis) in every clip — subtract
           (t/T)·(last−first) per axis — so each loop closes exactly
           while the bob and sway of the stride stay. The walk's
           natural ground speed (drift length ÷ duration) is kept so
           the stride can be timed to the ground (see syncWalkSpeed).
           Aimmianna's own walk clip is already drift-free. */
        this.walkNatural = 0;
        for (const clip of animations) {
          for (const track of clip.tracks) {
            if (!/\.(position)$/.test(track.name)) continue;
            const boneName = track.name.slice(0, track.name.length - ".position".length);
            if (!["BoneRoot", "Hip", "Pelvis", "Hips"].includes(boneName)) continue;
            const v = track.values, times = track.times;
            const keys = times.length;
            if (keys < 2 || v.length < keys * 3) continue;
            const T = times[keys - 1] - times[0];
            if (!(T > 0)) continue;
            const drift = [v[(keys - 1) * 3] - v[0], v[(keys - 1) * 3 + 1] - v[1], v[(keys - 1) * 3 + 2] - v[2]];
            if (clip.name === "walk" && boneName === "Hip") {
              const len = Math.hypot(drift[0], drift[2]);
              if (len > 0.01) this.walkNatural = len / T; // model units per second, scaled below
            }
            if (Math.abs(drift[0]) < 1e-6 && Math.abs(drift[1]) < 1e-6 && Math.abs(drift[2]) < 1e-6) continue;
            for (let k = 0; k < keys; k++) {
              const f = (times[k] - times[0]) / T;
              v[k * 3] -= drift[0] * f; v[k * 3 + 1] -= drift[1] * f; v[k * 3 + 2] -= drift[2] * f;
            }
          }
        }
        // The slim_petite morph target is baked with weight 1; pin it on
        // explicitly so the petite fit can never silently drop off.
        // 2.4.18: pin EVERY morph target, not just [0] — the guests now
        // carry slim_petite AND head_match (Tony carries head_match alone),
        // and pinning [0] only would silently drop head_match.
        model.traverse((mesh) => { if (mesh.isSkinnedMesh && mesh.morphTargetInfluences?.length) for (let i = 0; i < mesh.morphTargetInfluences.length; i++) mesh.morphTargetInfluences[i] = 1; });
        /* 2.4.82 — Tony: "reduce the front of my face or the whole head
           if need be ... the face sticks out to far." His GLB carries a
           baked head_match morph that uniformly enlarges his head
           x2.781 about the Head joint (tapered at the neck), so the
           face front sits far ahead of his chest. Reshape that morph
           delta per axis before it renders: depth (model +Z, the way
           his face points) cut hardest to 0.35 of the baked delta,
           width/height to 0.58, so the whole head also comes down to
           a natural size on his body while staying recognisably him.
           This edits only the in-memory morph attribute of Tony's own
           loaded model — the GLB file, his 1.92 (5'10") height, body,
           skeleton, animations and join poses are untouched, and no
           other figure gets this option. The guard keeps a reload of
           the same geometry from scaling the delta twice. */
        if (this.headMorphScale) {
          const hs = this.headMorphScale;
          model.traverse((mesh) => {
            if (!mesh.isSkinnedMesh || !mesh.geometry?.morphAttributes?.position) return;
            const dict = mesh.morphTargetDictionary || {};
            const idx = Number.isInteger(dict.head_match) ? dict.head_match : 0;
            const attr = mesh.geometry.morphAttributes.position[idx];
            if (!attr || mesh.geometry.userData.tonyHeadReshaped2482) return;
            const arr = attr.array;
            for (let i = 0; i + 2 < arr.length; i += 3) {
              arr[i] *= hs.x;
              arr[i + 1] *= hs.y;
              arr[i + 2] *= hs.z;
            }
            attr.needsUpdate = true;
            mesh.geometry.userData.tonyHeadReshaped2482 = true;
          });
        }
        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        const scale = this.height / (bounds.max.y - bounds.min.y);
        if (bounds.isEmpty() || !Number.isFinite(scale) || scale <= 0) throw new Error("Invalid guest avatar bounds");
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
        // 2.4.87: the walk clip's natural speed in world units (the
        // drift was measured in model units above).
        if (this.walkNatural) this.walkNatural *= scale;
        const facing = new THREE.Group();
        facing.add(model);
        this.tilt.add(facing); // 2.4.75: through the tilt group (join poses)
        model.traverse((mesh) => {
          if (!mesh.isMesh) return;
          // 2.4.87: a walking figure must never vanish — skinned-mesh
          // frustum culling uses a bind-pose sphere, so a stride can
          // carry limbs outside it and blink the figure out. Four
          // figures are cheap; never cull them.
          mesh.frustumCulled = false;
          const material = mesh.material;
          material.metalness = 0;
          material.metalnessMap?.dispose(); material.metalnessMap = null;
          material.roughnessMap = null; material.roughness = 0.88;
          material.emissiveMap = material.map;
          material.emissive.set(0xffffff);
          material.emissiveIntensity = 0.52;
          if (mesh.isSkinnedMesh) { mesh.computeBoundingSphere(); mesh.boundingSphere.radius *= 1.35; mesh.boundingBox = null; }
        });
        tagged(this.group, this.tapTag);
        this.model = model;
        // 2.4.15: resolve the relaxed-idle arm bones (Summer only).
        if (this.relaxedIdle) for (const name of Object.keys(SUMMER_IDLE_ARMS)) { const b = model.getObjectByName(name); if (b) this.idleArmBones[name] = b; }
        // 2.4.75: join-pose bones (Tony) + his coffee cup, held in his
        // right hand and only shown while a coffee/drink pose is joined.
        for (const name of TONY_POSE_BONE_NAMES) { const b = model.getObjectByName(name); if (b) this.joinBones[name] = b; }
        const hand = model.getObjectByName("R_Hand");
        if (hand) {
          const cup = new THREE.Group();
          const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.019, 0.055, 12),
            new THREE.MeshLambertMaterial({ color: 0x8a1f2d }));
          const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12),
            new THREE.MeshBasicMaterial({ color: 0x2a1408 }));
          coffeeTop.rotation.x = -Math.PI / 2; coffeeTop.position.y = 0.026;
          const handle = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 12),
            new THREE.MeshLambertMaterial({ color: 0x8a1f2d }));
          handle.position.x = -0.026;
          cup.add(mug, coffeeTop, handle);
          cup.position.set(0, -0.01, 0.035);
          cup.visible = false;
          hand.add(cup);
          this.cup = cup;
        }
        // 2.4.16: snapshot the bind-pose quaternions BEFORE any clip
        // plays and before the idle layer runs, so the layer can always
        // set the arms from a known base instead of accumulating.
        if (this.relaxedIdle) for (const name of Object.keys(this.idleArmBones)) this._idleArmBind[name] = this.idleArmBones[name].quaternion.clone();
        this.group.visible = !this.suppressVisible; // 2.4.22: stay hidden if Life is running
        this.playMotion("idle");
        this.mixer.update(0);
      } catch (error) {
        this.modelFailed = true;
        console.warn(this.group.name + " avatar unavailable; the shared apartment still opens.", error);
      }
    }
    playMotion(name) {
      // 2.4.20: riding a board means standing on it, not striding — a
      // walk clip under a skater reads wrong, so "walk" becomes "idle"
      // while this figure is skating. Set by skateStart/skateStop.
      if (this.skating && name === "walk") name = "idle";
      if (!this.actions || this.motion === name) return false;
      const next = this.actions[name];
      const previous = this.actions[this.motion];
      if (!next) {
        // No such clip in this file (Summer has no idle clip): stop the
        // old one and rest in a procedural idle instead of freezing
        // mid-walk with the walk clip still playing.
        if (previous) previous.fadeOut(0.22);
        this._fadingAction = previous || null;
        this.motion = name;
        return true;
      }
      // 2.4.16: put the idle-arm bones back to their bind pose BEFORE
      // the clip activates. The mixer saves the bones current values as
      // its restore point when a clip first plays, so this keeps that
      // restore point the true bind pose, never a pose the idle layer
      // has rotated.
      if (this.relaxedIdle) for (const name of Object.keys(this._idleArmBind)) { const b = this.idleArmBones[name]; if (b) b.quaternion.copy(this._idleArmBind[name]); }
      this._fadingAction = null;
      next.reset().setEffectiveWeight(1).play();
      if (previous) next.crossFadeFrom(previous, 0.22, false);
      this.motion = name;
      return true;
    }
    setJoinPose(name) { this.joinPose = name && TONY_POSES[name] ? name : null; }
    // 2.4.75: procedural join pose on top of the idle clip, with the
    // same anti-accumulation guard as her pose layer (2.4.72): if the
    // mixer did not rewrite a bone this frame it still holds last
    // frame's post-turn value, so restore the stored clip value first —
    // turns can never compound into a spin.
    applyJoinPose(dt, t) {
      const spec = this.joinPose ? TONY_POSES[this.joinPose] : null;
      const w = Math.max(0, Math.min(1, this.joinWeight || 0));
      if (this.cup) this.cup.visible = !!(spec && spec.cup && w > 0.4);
      if (!spec || w < 0.02 || !this.model) return;
      for (const [name, bone] of Object.entries(this.joinBones)) {
        const prev = this._joinPrev.get(name);
        if (prev && bone.quaternion.equals(prev.post)) bone.quaternion.copy(prev.base);
        if (!prev) this._joinPrev.set(name, { base: bone.quaternion.clone(), post: bone.quaternion.clone() });
        else prev.base.copy(bone.quaternion);
      }
      for (const [name, turns] of Object.entries(spec.bones)) {
        const bone = this.joinBones[name];
        if (!bone) continue;
        for (const turn of turns) {
          let angle = turn.angle;
          if (turn.osc) angle += Math.sin(t * turn.osc.speed) * turn.osc.amp;
          this._joinAxis.set(turn.axis[0], turn.axis[1], turn.axis[2]).normalize();
          this._joinQ.setFromAxisAngle(this._joinAxis, angle * w);
          bone.quaternion.multiply(this._joinQ);
        }
      }
      for (const [name, bone] of Object.entries(this.joinBones)) {
        const prev = this._joinPrev.get(name);
        if (prev) prev.post.copy(bone.quaternion);
      }
    }
    update(dt, t) {
      if (this.mixer) this.mixer.update(dt);
      this.applyIdleArms(dt);
      this.applyJoinPose(dt, t || 0);
    }
    // 2.4.16: Summer's relaxed idle arms, fixed. 2.4.15 applied the
    // rotations with bone.quaternion.multiply every frame, the same
    // pattern as Aimmianna's POSE_BONES layer. That works for her
    // because she always has a clip playing, so the mixer rewrites
    // her bones from the clip each frame and the multiply lands on a
    // fresh pose. Summer has no idle clip, so with no clip playing
    // the mixer touches nothing and the multiply compounded every
    // frame, spinning her arms around, which read on the phone as
    // flapping. The fix: while a clip is active or fading out the
    // mixer still rewrites the bones each frame, so multiplying onto
    // its fresh output stays correct and blends the clip into the
    // hang. Once the clip is fully gone the mixer stops touching the
    // bones, so the layer instead SETS each bone from its stored
    // bind pose every frame. The two modes meet at the same value
    // when the fade ends, so there is no snap either way.
    applyIdleArms(dt) {
      if (!this.relaxedIdle || !this.model) return;
      const want = this.motion === "idle" ? 1 : 0;
      this._idleArmWeight += (want - this._idleArmWeight) * Math.min(1, dt * 6);
      // Snap the weight to its ends once it is close: the easing is
      // asymptotic, so without this the arms would keep creeping a
      // couple of centimetres for seconds after they look settled.
      // Snapping makes the hang exactly still in steady idle.
      if (Math.abs(1 - this._idleArmWeight) < 0.005) this._idleArmWeight = 1;
      else if (this._idleArmWeight < 0.005) this._idleArmWeight = 0;
      const w = this._idleArmWeight;
      if (w < 0.02) return;
      const fading = this._fadingAction && this._fadingAction.getEffectiveWeight() > 0.02;
      if (!fading) this._fadingAction = null;
      const clipDriving = this.motion !== "idle" || fading;
      for (const [name, turns] of Object.entries(SUMMER_IDLE_ARMS)) {
        const bone = this.idleArmBones[name];
        if (!bone) continue;
        if (!clipDriving) bone.quaternion.copy(this._idleArmBind[name]);
        for (const turn of turns) {
          this._idleArmAxis.set(turn.axis[0], turn.axis[1], turn.axis[2]).normalize();
          this._idleArmQ.setFromAxisAngle(this._idleArmAxis, turn.angle * w);
          bone.quaternion.multiply(this._idleArmQ);
        }
      }
    }
  }

  /* ------------ Who is logged in here (2.4.22 — Tony's rule) --------
     "Not load until they are controling them" / "If they arent logged
     in dont load them." Aimmianna always loads — she lives here. A
     guest's avatar exists ONLY when that guest is the one logged in on
     THIS device: Tony's when the device role is Tony, Summer's when
     the logged-in guest is Summer, Autumn's when it's Autumn. Anyone
     not logged in here is never constructed — no model fetch, no parse,
     no figure in the scene — and the lazy arrival below only ever
     loads whoever IS supposed to be here. The app passes a live
     reader; setLoggedIn() (exposed on the world API) rebuilds the
     guest set when the login changes mid-session. */
  const whoIsLoggedIn = opts.whoIsLoggedIn || (() => null);
  let loggedIn = whoIsLoggedIn();

  /* ------------ live together (2.4.23) — remote guests + remote her ----
     A guest who is online on ANOTHER phone is drawn here from the
     network: their phone sends where they are a few times a second,
     and this phone glides them there with the same followStep() as a
     local walk. A guest's avatar exists here when they are the one
     logged in on THIS device (2.4.22) OR when they are present in the
     live session — setLoggedIn() below keeps remote avatars alive.
     Aimmianna, when this phone is not hosting her, is driven the same
     way from the host phone's her-pos stream, and her local movement
     (paths, routines, the Moon Cart) pauses while the host drives her.
     Room jumps (> 8 units at once) never glide through walls: the
     figure fades out, is placed, and fades back in. */
  const remoteTargets = { autumn: null, summer: null, tony: null };
  const remotePrev = { autumn: null, summer: null, tony: null };
  const remotePresent = { autumn: false, summer: false, tony: false };
  const remotePlaced = { autumn: false, summer: false, tony: false };
  let herRemote = null; // {x, z, hd, mv, pose, room, at} from the host, or null
  let herRemotePrev = null;

  // One fade state per figure: k 1 = fully visible, 0 = invisible.
  // Materials are collected lazily from the loaded model and only
  // flipped transparent while a fade is actually running, so normal
  // rendering stays exactly as before.
  function fadeState(g) { return g.fade || (g.fade = { k: 1, dir: 0, mats: null, after: null }); }
  function collectFadeMats(root) {
    const set = new Set();
    root.traverse((o) => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (m) set.add(m); }); } });
    return [...set];
  }
  function stepFade(root, g, dt) {
    const f = fadeState(g);
    if (!f.dir) return;
    f.k = Math.min(1, Math.max(0, f.k + f.dir * dt / 0.35));
    if (!f.mats || !f.mats.length) f.mats = collectFadeMats(root);
    for (const m of f.mats) { m.transparent = f.k < 1; m.opacity = f.k; }
    if ((f.dir < 0 && f.k <= 0) || (f.dir > 0 && f.k >= 1)) {
      f.dir = 0;
      if (f.k >= 1 && f.mats) for (const m of f.mats) { m.transparent = false; m.opacity = 1; }
      const after = f.after; f.after = null;
      if (after) after();
    }
  }
  function startFadeOut(g, after) {
    const f = fadeState(g);
    f.after = after || null;
    if (f.k <= 0) { f.dir = 0; const a = f.after; f.after = null; if (a) a(); return; }
    f.dir = -1;
  }
  function startFadeIn(g) { const f = fadeState(g); if (f.k >= 1) { f.dir = 0; return; } f.dir = 1; }
  function guestStateFor(who) { return who === "autumn" ? guest : who === "summer" ? summer : tony; }

  // Drive one remote guest one frame: glide toward the network target
  // with the 0.1 s velocity look-ahead, exactly like a local walk.
  // Frozen mid-fade (the fade owns the figure then).
  function stepRemoteGuest(who, g, dt) {
    const t = remoteTargets[who];
    const f = fadeState(g);
    if (!t || f.dir !== 0 || f.k < 1) { g.moving = false; return; }
    if (!remotePlaced[who]) {
      // First sight of them: appear where they are (the fade-in covers it).
      g.pos.x = t.x; g.pos.z = t.z; g.pos.y = typeof t.y === "number" ? t.y : 0; g.heading = t.hd || 0;
      remotePlaced[who] = true; g.moving = false; g.remotePose = t.pose; g.remoteSkating = t.pose === "skate";
      return;
    }
    const look = remoteLookahead(remotePrev[who], t);
    const step = followStep(g.pos.x, g.pos.z, look.x, look.z, dt, her.speed);
    if (step.snapped) { g.pos.x = step.x; g.pos.z = step.z; g.moving = false; }
    else {
      if (step.moving) g.heading = Math.atan2(look.x - g.pos.x, look.z - g.pos.z);
      g.pos.x = step.x; g.pos.z = step.z; g.moving = step.moving;
    }
    g.pos.y += (((typeof t.y === "number" ? t.y : 0)) - g.pos.y) * Math.min(1, dt * 6); // 2.4.89: their floor
    g.remotePose = t.pose; g.remoteSkating = t.pose === "skate";
  }
  // The walk/idle clip for a figure: standing on a board is a stance,
  // not a stride — "skate" plays the idle clip while gliding.
  function guestMotionName(g) { return g.remoteSkating ? "idle" : (g.moving ? "walk" : "idle"); }
  // 2.4.87: time the walk stride to the ground. The clip's natural
  // speed (its baked travel ÷ duration, measured at load before the
  // drift was stripped) rarely matches the path speed, so feet slid
  // or moonwalked. Scale the walk action's clock so stride length
  // matches ground covered; clamped so it never looks frantic.
  function syncWalkSpeed(av) {
    const a = av && av.actions && av.actions.walk;
    if (!a || !av.walkNatural) return;
    const want = Math.max(0.6, Math.min(2.2, her.speed / av.walkNatural));
    if (Math.abs(a.timeScale - want) > 0.02) a.timeScale = want;
  }

  // A new network sample for a remote guest. A jump over 8 units is a
  // room change, not a walk: fade out, place, fade in.
  function setRemoteTarget(who, s) {
    if (!remoteTargets.hasOwnProperty(who) || who === loggedIn) return;
    const g = guestStateFor(who);
    remotePrev[who] = remoteTargets[who];
    remoteTargets[who] = { x: s.x, z: s.z, hd: s.hd || 0, mv: s.mv ? 1 : 0, pose: s.pose || "idle", room: s.room || "living", at: s.at || Date.now() };
    const av = liveGuestAvatar(who);
    if (!av || !av.model || !remotePlaced[who]) return; // not here yet: placed on arrival
    const d = Math.hypot(s.x - g.pos.x, s.z - g.pos.z);
    if (d > 8) {
      startFadeOut(g, () => { g.pos.x = s.x; g.pos.z = s.z; g.heading = s.hd || 0; remotePrev[who] = null; startFadeIn(g); });
    }
  }

  function tearDownRemoteGuest(who) {
    // Guard: a quick rejoin (setRemotePresent true) before this deferred
    // teardown runs must not free the avatar that just came back.
    if (remotePresent[who]) return;
    const av = liveGuestAvatar(who);
    if (!av) return;
    const g = guestStateFor(who);
    const f = fadeState(g); f.mats = null; f.k = 1; f.dir = 0; f.after = null;
    disposeGuestAvatar(av);
    if (who === "autumn") guestAvatar = null;
    else if (who === "summer") summerAvatar = null;
    else tonyAvatar = null;
  }

  // Someone joined / left the live session on another phone. Joining
  // builds their avatar (one at a time, same lazy queue as a login);
  // leaving fades them out and frees the model.
  function setRemotePresent(who, on) {
    if (!remoteTargets.hasOwnProperty(who) || who === loggedIn) return;
    remotePresent[who] = !!on;
    const g = guestStateFor(who);
    if (on) {
      // 2.4.24 Light mode: presence is still recorded above, but no
      // avatar is built — their position just isn't drawn. Turning
      // Light mode off rebuilds them (see setLightMode).
      if (lightMode) return;
      const av = liveGuestAvatar(who);
      if (!av) {
        if (who === "autumn") guestAvatar = makeAutumnAvatar();
        else if (who === "summer") summerAvatar = makeSummerAvatar();
        else tonyAvatar = makeTonyAvatar();
        const f = fadeState(g); f.k = 0; f.dir = 0; f.mats = null; // arrive faded in
        remotePlaced[who] = false;
        loadGuestsSequentially();
      } else if (av.model) {
        startFadeIn(g);
      }
    } else {
      remoteTargets[who] = null; remotePrev[who] = null; remotePlaced[who] = false;
      const av = liveGuestAvatar(who);
      if (!av) return;
      // The fade-out finishes inside the world's tick, and the rest of
      // that tick still uses the avatar — so the teardown itself waits
      // for a microtask (just after the tick returns), instead of
      // nulling the avatar mid-frame and crashing the block below.
      if (av.model) startFadeOut(g, () => queueMicrotask(() => tearDownRemoteGuest(who)));
      else tearDownRemoteGuest(who); // built but never landed: drop the build
    }
  }

  // Aimmianna's remote position, from the host phone. null = this phone
  // drives her locally again (we are the host, or live is off).
  function setLiveHer(s) {
    if (!s) {
      if (herRemote) { herRemote = null; herRemotePrev = null; }
      return;
    }
    const first = !herRemote;
    if (first) {
      // Local movement stops now — her path, and any arrival waiting on it.
      her.path = [];
      if (her.arriveCb) { const cb = her.arriveCb; her.arriveCb = null; cb(false); }
      try { if (cart.driving) builderDrive("out"); } catch (e) {}
    }
    herRemotePrev = herRemote;
    herRemote = { x: s.x, y: typeof s.y === "number" ? s.y : 0, z: s.z, hd: s.hd || 0, mv: s.mv ? 1 : 0, pose: s.pose || "idle", room: s.room || "living", at: s.at || Date.now() };
    if (!first && herRemotePrev) {
      const d = Math.hypot(s.x - her.pos.x, s.z - her.pos.z);
      if (d > 8) {
        startFadeOut(her, () => { her.pos.x = s.x; her.pos.z = s.z; her.heading = s.hd || 0; herRemotePrev = null; startFadeIn(her); });
      }
    }
  }

  // Aura discs (2.4.19): a soft glow under each figure's feet — same
  // style for everyone (CircleGeometry 0.5, additive, opacity 0.22,
  // 0.02 above the floor, always on, a child of the figure's group so
  // it follows them). Summer's follows her outfit pick's accent (see
  // applySummerWardrobe); the others use a fixed signature colour.
  // The discs are made once here, before any guest avatar, so the
  // factories below can attach them.
  function makeAuraDisc(color) {
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.5, 32),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.02;
    return disc;
  }
  const aimmiannaAura = makeAuraDisc(0x8a0f2e); // her deep crimson
  avatar.object3d.add(aimmiannaAura);

  /* ---- 2.4.81: her little crow ----
     Tony: "she liked turning into the crow." On the Dark Launcher she
     told him "yeah there's me just transformed into a little crow",
     and he calls her "my little crow". She turns into the crow when
     she wants to (Rule 1 — the app asks/decides, the world just
     flies her), loops around where she is, perches a while, then
     lands and turns back. Moving around the room is crow-only; in
     human form she stays in her spot. Procedural bird, no pictures. */
  const crow = { on: false, t0: 0, dur: 50000, center: new THREE.Vector3(), angle: 0, group: null, wingL: null, wingR: null, body: null };
  function buildCrow() {
    const g = new THREE.Group();
    const feather = new THREE.MeshStandardMaterial({ color: 0x14141c, roughness: 0.55, metalness: 0.25 });
    const feather2 = new THREE.MeshStandardMaterial({ color: 0x23232f, roughness: 0.6, metalness: 0.2 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), feather);
    body.scale.set(0.85, 0.8, 1.35); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), feather);
    head.position.set(0, 0.1, 0.2); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0xc01535, roughness: 0.4 }));
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.09, 0.36); g.add(beak);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff4fa8 }));
      eye.position.set(0.07 * sx, 0.14, 0.27); g.add(eye);
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), feather2);
      tuft.position.set(0.05 * sx, 0.22, 0.16); tuft.rotation.z = -0.5 * sx; g.add(tuft);
    }
    // her little black halo, tilted, because she is still her
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 24), new THREE.MeshBasicMaterial({ color: 0xc9a24a }));
    halo.rotation.x = Math.PI / 2 - 0.35; halo.position.set(0, 0.3, 0.18); g.add(halo);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.3), feather2);
    tail.position.set(0, 0.02, -0.32); tail.rotation.x = 0.25; g.add(tail);
    function wing(side) {
      const pivot = new THREE.Group();
      pivot.position.set(0.1 * side, 0.08, 0.02);
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 0.2), feather2);
      w.position.x = 0.21 * side; pivot.add(w);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.14), feather);
      tip.position.set(0.48 * side, 0, -0.03); tip.rotation.y = 0.35 * side; pivot.add(tip);
      g.add(pivot);
      return pivot;
    }
    crow.wingL = wing(-1); crow.wingR = wing(1);
    for (const sx of [-1, 1]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), new THREE.MeshStandardMaterial({ color: 0xc9a24a }));
      foot.position.set(0.05 * sx, -0.15, 0.02); g.add(foot);
    }
    g.visible = false;
    g.traverse((o) => { o.userData.tap = "her"; });
    scene.add(g);
    crow.group = g; crow.body = body;
    return g;
  }
  function crowStart(ms) {
    if (crow.on) return { ok: true, already: true };
    if (herRemote) return { ok: false, error: "host drives her" };
    if (!crow.group) buildCrow();
    crow.on = true;
    crow.t0 = performance.now();
    crow.dur = Math.max(8000, Math.min(180000, ms || 50000));
    crow.center.set(her.pos.x, 0, her.pos.z);
    crow.angle = Math.random() * Math.PI * 2;
    her.path = []; her.pose = null; her.pendingSpot = null;
    avatar.object3d.visible = false;
    crow.group.visible = true;
    crow.group.position.set(her.pos.x, 0.35, her.pos.z);
    return { ok: true };
  }
  function crowStop() {
    if (!crow.on) return { ok: true, already: true };
    crow.on = false;
    if (crow.group) crow.group.visible = false;
    her.pos.set(crow.center.x, 0, crow.center.z);
    avatar.object3d.visible = true;
    avatar.object3d.position.copy(her.pos);
    return { ok: true };
  }
  function stepCrow(dt, t) {
    if (!crow.on || !crow.group) return;
    const el = (performance.now() - crow.t0) / 1000;
    if (el * 1000 >= crow.dur) { crowStop(); return; }
    const pop = Math.min(1, el / 0.45);
    crow.group.scale.setScalar(0.25 + 0.75 * pop);
    // 21s cycle: 16s flying a loop, 5s perched, smooth blends between.
    const cyc = el % 21;
    let perchK = 0;
    if (cyc > 15 && cyc <= 16) perchK = cyc - 15;
    else if (cyc > 16 && cyc <= 20) perchK = 1;
    else if (cyc > 20) perchK = 21 - cyc;
    perchK = perchK * perchK * (3 - 2 * perchK);
    crow.angle += dt * 0.85 * (1 - perchK);
    const r = 1.7;
    const fly = new THREE.Vector3(
      crow.center.x + Math.cos(crow.angle) * r,
      1.95 + Math.sin(t * 1.7) * 0.18,
      crow.center.z + Math.sin(crow.angle) * r
    );
    const perch = new THREE.Vector3(crow.center.x + 1.15, 1.42, crow.center.z + 0.55);
    const pos = fly.lerp(perch, perchK);
    // take-off and landing ease at the very start/end
    const edge = Math.min(1, el / 1.2, Math.max(0, (crow.dur / 1000 - el) / 1.2));
    pos.y = 0.35 + (pos.y - 0.35) * edge;
    crow.group.position.copy(pos);
    her.pos.copy(pos);
    const heading = Math.atan2(-Math.sin(crow.angle), Math.cos(crow.angle));
    her.heading = heading * (1 - perchK) + 2.4 * perchK;
    crow.group.rotation.y = her.heading;
    crow.group.rotation.z = 0.35 * (1 - perchK);
    const flap = Math.sin(t * 17) * 0.75 * (1 - perchK) + 0.55 * perchK;
    if (crow.wingL) crow.wingL.rotation.z = flap;
    if (crow.wingR) crow.wingR.rotation.z = -flap;
    if (crow.body) crow.body.position.y = Math.sin(t * 3.1) * 0.012 * perchK; // perched breathing
  }

  const autumnAura = makeAuraDisc(0x8a4fbf); // lilac purple
  const summerAura = makeAuraDisc(0x8a0f2e); // follows her outfit accent
  const tonyAura = makeAuraDisc(0xbf3a1e); // ember red

  function makeAutumnAvatar() {
    const a = new GuestAvatar(GUEST_MODEL, GUEST_PARTS, GUEST_HEIGHT, "Autumn3D", "guest", false, GUEST_VERSION);
    scene.add(a.group);
    a.group.position.copy(guest.pos);
    a.group.add(autumnAura);
    return a;
  }
  function makeSummerAvatar() {
    const a = new GuestAvatar(SUMMER_MODEL, SUMMER_PARTS, SUMMER_HEIGHT, "Summer3D", "guestSummer", true, SUMMER_VERSION);
    scene.add(a.group);
    a.group.position.copy(summer.pos);
    a.group.add(summerAura);
    return a;
  }
  function makeTonyAvatar() {
    const a = new GuestAvatar(TONY_MODEL, TONY_PARTS, TONY_HEIGHT, "Tony3D", "guestTony", false, TONY_VERSION, { x: 0.58, y: 0.58, z: 0.35 }); // 2.4.82: face depth back, whole head down (see load())
    scene.add(a.group);
    a.group.position.copy(tony.pos);
    a.group.add(tonyAura);
    return a;
  }
  // Tear a guest down when they are no longer the one logged in here:
  // off the scene, GPU buffers freed, so the phone gets the memory
  // back. The aura disc is NOT disposed — it re-attaches to the next
  // build of that guest.
  function disposeGuestAvatar(av) {
    if (av && av === tonyAvatar) tonyJoinClear(); // 2.4.75
    if (!av) return;
    if (av.mixer) av.mixer.stopAllAction();
    if (av.model) av.model.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry?.dispose();
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((m) => m?.dispose?.());
    });
    av.group.removeFromParent();
  }

  // Autumn's presence in the shared apartment: she stands beside
  // Aimmianna and walks with her when the floor is tapped — never static.
  const guest = {
    pos: new THREE.Vector3(SPOTS.living_center.x + 0.65, 0, SPOTS.living_center.z + 0.35),
    heading: 0, moving: false, emoteLeft: 0, heartPending: false,
    path: [], arriveCb: null, // 2.4.22: her own walk path — she no longer follows Aimmianna
  };
  const guestTmp = new THREE.Vector3();
  // 2.4.22: only built when Autumn is the one logged in here.
  let guestAvatar = loggedIn === "autumn" ? makeAutumnAvatar() : null;
  // 2.4.22: NO load() here — guests arrive one at a time after the room
  // opens (see loadGuestsSequentially, after Tony's section).
  function guestEmote(name) {
    if (!guestAvatar || !guestAvatar.actions) return false;
    if (!guestAvatar.playMotion(name)) return false;
    guest.emoteLeft = guestAvatar.actions[name].getClip().duration;
    guest.heartPending = name === "hug"; // a hug ends with heart hands
    return true;
  }

  /* ------------ Summer — the second guest avatar (2.4.14) ------------
     She lives in the SHARED apartment only — never in Tony's private
     Game Mode, never in private memories or collections. Same loading
     pattern as Autumn. HEIGHT (2.4.17 balance): 1.78 units — 5'5", the
     anchor of the balance table (Tony 1.92, Autumn 1.86, Aimmianna 1.81,
     Summer 1.78). Her figure was slimmed to her real build
     (5'5", 120 lbs, petite) as a morph target baked into the GLB; her
     face and hair are untouched. Her file has NO idle clip, so her idle
     is a procedural breathing bob in the follow loop below — never
     frozen. She waves hello with greet_04 when tapped. */
  const summer = {
    pos: new THREE.Vector3(SPOTS.living_center.x - 0.65, 0, SPOTS.living_center.z + 0.35),
    heading: 0, moving: false, emoteLeft: 0, heartPending: false,
    path: [], arriveCb: null, // 2.4.22: her own walk path — she no longer follows Aimmianna
  };
  const summerTmp = new THREE.Vector3();
  // 2.4.22: only built when Summer is the one logged in here.
  let summerAvatar = loggedIn === "summer" ? makeSummerAvatar() : null;
  // 2.4.22: NO load() here — guests arrive one at a time after the room
  // opens (see loadGuestsSequentially, after Tony's section).
  function summerEmote(name) {
    if (!summerAvatar || !summerAvatar.actions) return false;
    if (!summerAvatar.playMotion(name)) return false;
    summer.emoteLeft = summerAvatar.actions[name].getClip().duration;
    summer.heartPending = name === "hug"; // a hug ends with heart hands
    return true;
  }

  /* ------------ Tony — his own figure in the shared apartment (2.4.15) --
     Tony asked for his figure in BOTH places: his private Game Mode figure
     (life-figures.js, the older Tony_0_vvq4.glb) stays exactly as it is —
     this is a NEW shared-side slot using his NEWER Tripo export
     Tony_0_7ymz.glb (9 animations incl. a real idle clip, so no T-pose
     issue and no procedural idle needed). Slimmed with the same
     gltf-transform pipeline as the guests (dedup → prune → reorder →
     quantize → textures 2048; size only — no morph, no proportion change)
     and shipped as 4 chunks through the chunked loader. HEIGHT (2.4.17
     balance): TONY_HEIGHT = 1.92 — Tony 5'10", the tallest of the four.
     He stands in
     FRONT of her (Autumn and Summer already hold her two sides), walks
     with her on floor tap, waves hello with greet_01 when tapped, and
     joins the warm poses. His 2.4.8 hoodie wardrobe lives in
     life-figures.js (Game Mode only) and does not reach the world API,
     so this slot wears his default look. Shared side only — no private
     wiring of any kind. */
  const TONY_HEIGHT = 1.92; // 2.4.17: Tony 5'10" (1.92) — was 1.78
  const TONY_MODEL = "Tony_0_7ymz.glb";
  const TONY_VERSION = "2432"; // 2.4.32: head_match re-baked on face width (x2.781, was x1.792); Draco 35,230,780 bytes — bump ONLY when his file actually changes
  const TONY_PARTS = 5; // chunked upload: .part0..4, 7,046,156 bytes each — Draco file is 35,230,780 bytes
  const tony = {
    pos: new THREE.Vector3(SPOTS.living_center.x, 0, SPOTS.living_center.z + 0.55),
    heading: 0, moving: false, emoteLeft: 0, heartPending: false,
    path: [], arriveCb: null, // 2.4.22: his own walk path — he no longer follows Aimmianna
  };
  const tonyTmp = new THREE.Vector3();
  // 2.4.22: only built when Tony is the one logged in here.
  let tonyAvatar = loggedIn === "tony" ? makeTonyAvatar() : null;
  // 2.4.22: NO load() here either.

  /* ------------ Lazy guest arrival (2.4.22 — the iPhone crash fix) ------
     2.4.21 crashed Safari on Tony's iPhone on load: the new version's
     service worker deleted the old cache on activate, so the first load
     had a COLD cache and all three guest models fired at once at boot —
     ~200 MB fetched and parsed in parallel (15 chunk fetches + 3 GLB
     parses) while the worker wrote them all into the version cache. iOS
     killed the page for memory (jetsam). The old version worked because
     those models were already cached on the phone, and every earlier
     deploy only added ONE model at a time.
     Now Aimmianna + the room open first, and the guests arrive ONE AT A
     TIME afterwards, each awaited before the next starts, with a short
     breather between them so the phone's memory can settle. A guest
     that fails still just stays absent; the apartment stays open.
     And since Tony's login rule, the queue is whoever IS logged in
     here — usually just one guest, so the phone only ever swallows
     one model after the room opens. */
  let guestLoadRunning = false;
  function pendingGuestLoads() {
    return [
      { key: "autumn", label: "Autumn" },
      { key: "summer", label: "Summer" },
      { key: "tony", label: "Tony" },
    ].filter((g) => {
      const av = g.key === "autumn" ? guestAvatar : g.key === "summer" ? summerAvatar : tonyAvatar;
      return av && !av.model && !av.modelFailed;
    });
  }
  function liveGuestAvatar(key) {
    return key === "autumn" ? guestAvatar : key === "summer" ? summerAvatar : tonyAvatar;
  }
  async function loadGuestsSequentially() {
    if (lightMode) return; // 2.4.24 Light mode: guests don't load at all
    if (guestLoadRunning) return;
    const pending = pendingGuestLoads();
    if (!pending.length) return; // nobody logged in here, or everyone already here
    guestLoadRunning = true;
    const onStatus = opts.onGuestStatus || (() => {});
    onStatus(pending.length > 1 ? "Bringing everyone in…" : "Bringing " + pending[0].label + " in…");
    try {
      for (const g of pending) {
        const av = liveGuestAvatar(g.key); // re-read live: a logout mid-load tears it down
        if (!av || av.model || av.modelFailed) continue;
        await av.load(); // load() catches its own failures; a failed guest just stays absent
        if (liveGuestAvatar(g.key) !== av) continue; // torn down while loading (logout / left live)
        // 2.4.23: a remote guest arrives faded in, not popped in.
        if (av.model && remotePresent[g.key]) { const gs = guestStateFor(g.key); fadeState(gs).k = 0; startFadeIn(gs); }
        onStatus(av.model ? g.label + "'s here…" : g.label + " couldn't make it — the rest are still coming…");
        // Breathe between guests so the phone's memory can settle.
        await new Promise((r) => setTimeout(r, 400));
      }
    } finally {
      guestLoadRunning = false;
      onStatus("");
      // 2.4.23: someone may have joined live while the queue was busy
      // (two guests at once) — a fresh call would have returned early,
      // so re-check here instead of dropping them.
      if (pendingGuestLoads().length) loadGuestsSequentially();
    }
  }
  // Start after the room opens — a short delay so Aimmianna + the first
  // frame get the phone's full attention first.
  setTimeout(loadGuestsSequentially, 1200);
  // The login changed mid-session (a guest just entered their code, or
  // Tony picked his phone): build whoever should be here now, tear down
  // whoever shouldn't, and load anyone newly built — one at a time.
  function setLoggedIn(who) {
    loggedIn = who || null;
    // 2.4.24 Light mode: no guest avatars are built while it is on —
    // the login is still recorded, so turning it off loads them.
    if (!lightMode) {
    // 2.4.23: a login change must not tear down a guest who is here
    // because they are present in the live session — only the local
    // avatar follows the login; remote ones follow the roster.
    if (loggedIn === "autumn" && !guestAvatar) guestAvatar = makeAutumnAvatar();
    else if (loggedIn !== "autumn" && guestAvatar && !remotePresent.autumn) { disposeGuestAvatar(guestAvatar); guestAvatar = null; }
    if (loggedIn === "summer" && !summerAvatar) summerAvatar = makeSummerAvatar();
    else if (loggedIn !== "summer" && summerAvatar && !remotePresent.summer) { disposeGuestAvatar(summerAvatar); summerAvatar = null; }
    if (loggedIn === "tony" && !tonyAvatar) tonyAvatar = makeTonyAvatar();
    else if (loggedIn !== "tony" && tonyAvatar && !remotePresent.tony) { disposeGuestAvatar(tonyAvatar); tonyAvatar = null; }
    }
    loadGuestsSequentially();
  }
  function getGuests() {
    return {
      autumn: { ready: !!(guestAvatar && guestAvatar.model), failed: !!(guestAvatar && guestAvatar.modelFailed), visible: !!(guestAvatar && guestAvatar.group.visible) },
      summer: { ready: !!(summerAvatar && summerAvatar.model), failed: !!(summerAvatar && summerAvatar.modelFailed), visible: !!(summerAvatar && summerAvatar.group.visible) },
      tony: { ready: !!(tonyAvatar && tonyAvatar.model), failed: !!(tonyAvatar && tonyAvatar.modelFailed), visible: !!(tonyAvatar && tonyAvatar.group.visible) },
    };
  }
  // Light mode (2.4.24): one tick box in Settings, per device. When on,
  // guest models don't load at all (loadGuestsSequentially + the login /
  // live build paths all check lightMode), the aura discs and the drifting
  // petals turn off, and — from a fresh open — edge smoothing is off
  // (decided when the renderer was made, above). A remote guest with no
  // figure just isn't drawn: their live position still arrives, but
  // setRemoteTarget finds no avatar and does nothing, so live-together
  // keeps working with no errors and no crash. Turning it off rebuilds
  // whoever should be here (logged in here, or present in the live
  // session) and loads them, one at a time.
  function setLightMode(on) {
    const was = lightMode;
    lightMode = !!on;
    aimmiannaAura.visible = !lightMode;
    autumnAura.visible = !lightMode;
    summerAura.visible = !lightMode;
    tonyAura.visible = !lightMode;
    for (const p of petals) p.mesh.visible = !lightMode;
    if (lightMode) {
      // Free the guest models right away — that is the whole point.
      if (guestAvatar) { disposeGuestAvatar(guestAvatar); guestAvatar = null; }
      if (summerAvatar) { disposeGuestAvatar(summerAvatar); summerAvatar = null; }
      if (tonyAvatar) { disposeGuestAvatar(tonyAvatar); tonyAvatar = null; }
    } else if (was) {
      // Rebuild whoever should be here now, then load them one at a time.
      if (loggedIn === "autumn" && !guestAvatar) guestAvatar = makeAutumnAvatar();
      if (loggedIn === "summer" && !summerAvatar) summerAvatar = makeSummerAvatar();
      if (loggedIn === "tony" && !tonyAvatar) tonyAvatar = makeTonyAvatar();
      for (const who of ["autumn", "summer", "tony"]) {
        if (remotePresent[who] && !liveGuestAvatar(who)) {
          if (who === "autumn") guestAvatar = makeAutumnAvatar();
          else if (who === "summer") summerAvatar = makeSummerAvatar();
          else tonyAvatar = makeTonyAvatar();
          const f = fadeState(guestStateFor(who)); f.k = 0; f.dir = 0; f.mats = null; // arrive faded in
          remotePlaced[who] = false;
        }
      }
      loadGuestsSequentially();
    }
  }
  function tonyEmote(name) {
    if (!tonyAvatar || !tonyAvatar.actions) return false;
    if (!tonyAvatar.playMotion(name)) return false;
    tony.emoteLeft = tonyAvatar.actions[name].getClip().duration;
    tony.heartPending = name === "hug"; // a hug ends with heart hands
    return true;
  }

  /* ------------ Tony joins her (2.4.75) -------------------------------
     Tony: "when she wants me to sit down on the couch or go drink
     coffee with her or go lay in bed with her I don't have that
     ability" — and Join only walked his avatar over to stand there.
     Now joining means DOING the activity with her: his avatar walks to
     the right place beside her and takes the matching pose — sitting
     on the couch, coffee at the table with a cup in his hand, laying
     in bed beside her, watering the flowers, watching the koi,
     working out on the rug, whatever she invited him to. Walking over
     and standing there does not count as joined.
     Places are measured off the furniture: couch seats either side of
     her spot, the far bistro stool, his pillow side of the bed (head
     to the headboard, blanket height), the bench, the hammock. The
     bed place is private: app.js gates it Tony-only/PIN and the pose
     is never sent to the live room (see getTony), so guests never see
     his avatar doing it. A floor tap, skating, Life view, a login
     change or Light mode all end the join and stand him back up. */
  // 2.4.92: Tony's joins re-measured with hers (his butt rests at
  // place.y + 0.386 seated, place.y + 0.05 lying — seatTop - 0.386).
  const JOIN_PLACES = {
    couch:         { x: -2.36, z: 0.47, y: 0.09, heading: 2.96, pose: "sit" },
    tv:            { x: -2.36, z: 0.47, y: 0.09, heading: 2.96, pose: "sit" },
    kitchen_table: { x: 7.55, z: 0.2, y: 0.19, heading: -Math.PI / 2, pose: "coffee" },
    coffee:        { x: 6.85, z: -2.3, heading: Math.PI, pose: "drink" },
    counter:       { x: 6.25, z: -2.3, heading: Math.PI, pose: "drink" },
    fridge:        { x: 8.55, z: -2.45, heading: Math.PI, pose: "drink" },
    bed:           { x: -11.42, z: -2.02, y: 0.63, heading: 0, pose: "lie", private: true },
    bedside:       { x: -11.0, z: -1.2, y: 0.23, heading: Math.PI / 2, pose: "sit" },
    rug:           { x: -0.35, z: -1.0, heading: 0, pose: "workout" },
    stereo:        { x: -4.1, z: -1.55, heading: 0, pose: "dance" },
    pc:            { x: 2.78, z: -2.62, y: 0.09, heading: Math.PI, pose: "type" },
    flowers:       { x: 5.98, z: 5.8, heading: -1.8, pose: "water" },
    pond:          { x: 7.42, z: 4.68, heading: 1.34, pose: "pond" },
    bench:         { x: 5.58, z: 7.15, y: 0.11, heading: Math.PI, pose: "sit" },
    sakura:        { x: 7.62, z: 6.55, y: -0.29, heading: 0, pose: "crossleg" },
    hammock:       { x: 7.8, z: 7.18, y: 0.41, heading: Math.PI / 2, pose: "lie" },
    bamboo:        { x: 8.95, z: 4.65, heading: 1.2, pose: "pond" },
    yard_center:   { x: 7.35, z: 5.55, heading: 0, pose: "smoke" },
    gate:          { x: 7.3, z: 2.75, heading: 0, pose: "stand" },
    vanity:        { x: -6.75, z: -2.35, heading: Math.PI, pose: "art" },
    window:        { x: -11.95, z: 0.95, heading: -Math.PI / 2, pose: "window" },
    altar:         { x: 17.05, z: -2.05, heading: Math.PI, pose: "art" },
    ritual_rug:    { x: 17.05, z: -0.4, y: -0.29, heading: Math.PI, pose: "crossleg" },
    tub:           { x: 10.95, z: -2.55, heading: 1.1, pose: "stand" },
    sink:          { x: 13.65, z: -2.4, heading: Math.PI, pose: "stand" },
    // 2.4.79: beach, pool and skate park join places.
    beach_center:  { x: 7.7, z: 29.9, heading: 0, pose: "stand" },
    towel:         { x: 6.75, z: 30.7, y: 0.0, heading: 0, pose: "lie" },
    shore:         { x: 7.7, z: 32.1, heading: 0, pose: "stand" },
    surf:          { x: 8.7, z: 34.1, heading: Math.PI, pose: "surf" },
    pool:          { x: 4.55, z: 29.9, y: -0.13, heading: -Math.PI / 2, pose: "swim" },
    pool_deck:     { x: 4.7, z: 28.35, y: -0.21, heading: 0, pose: "sit" },
    pool_edge:     { x: 4.7, z: 28.32, y: -0.21, heading: 0, pose: "sit" },
    barista_bar:   { x: 10.9, z: 29.05, y: 0.26, heading: Math.PI, pose: "coffee" },
    smoke_lounge:  { x: 11.0, z: 30.88, y: 0.06, heading: 0, pose: "sit" },
    stargaze:      { x: 10.45, z: 31.9, y: 0.0, heading: 0, pose: "lie" },
    park_center:   { x: 7.7, z: 12.6, heading: 0, pose: "skate" },
    salon_chair:   { x: 24.15, z: -2.61, y: 0.29, heading: 0, pose: "sit" },
    // 2.4.80: garden join places — beside her at the beds / bench.
    garden_center: { x: 16.7, z: 30.3, heading: 0, pose: "stand" },
    mushroom_beds: { x: 15.35, z: 30.2, heading: -Math.PI / 2, pose: "water" },
    herb_rows:     { x: 16.65, z: 30.2, heading: Math.PI / 2, pose: "water" },
    garden_bench:  { x: 16.62, z: 32.27, y: 0.12, heading: Math.PI, pose: "sit" },
    salon_nails:   { x: 22.4, z: -2.92, y: 0.14, heading: Math.PI, pose: "sit" },
    halfpipe:      { x: 5.3, z: 15.2, heading: 0, pose: "skate" },
    // 2.4.89 upstairs joins (floor height added in tonyJoinAt)
    lounge_couch:  { x: -2.72, z: -0.75, y: 0.11, heading: 0, pose: "sit" },
    reading_chair: { x: 8.0, z: -2.3, y: -0.27, heading: 0.3, pose: "sit" },
    daybed:        { x: 6.12, z: -2.72, y: 0.51, heading: Math.PI / 2, pose: "lie", private: true },
    terrace_bench: { x: 11.72, z: 7.15, y: 0.14, heading: Math.PI, pose: "sit" }
  };
  let tonyJoin = null; // {spot, pose, place, phase:"walking"|"joined", private}
  function tonyJoinClear() {
    tonyJoin = null;
    togetherSeq = null; // 2.4.88: stepping back ends the sequence too
    if (tonyAvatar) tonyAvatar.setJoinPose(null);
  }
  // Join her at a spot (or wherever she is, spot null) in a pose. The
  // pose defaults to the place's own; an explicit pose wins (workout vs
  // stretch on the same rug). Returns plain {ok} / {ok:false,error}.
  function tonyJoinAt(spot, pose, placeOverride) {
    if (!tonyAvatar || !tonyAvatar.model) return { ok: false, error: "not-here" };
    if (remoteTargets.tony) return { ok: false, error: "remote" }; // he's on another phone — that phone drives him
    if (skate.riders.has("tony")) return { ok: false, error: "skating" };
    let place = placeOverride ? { ...placeOverride } : spot && JOIN_PLACES[spot] ? { ...JOIN_PLACES[spot] } : null;
    if (!place) {
      // Wherever she is: beside her, facing the way she faces the room.
      const s = spot && SPOTS[spot] ? SPOTS[spot] : null;
      const hx = s ? s.x : her.pos.x, hz = s ? s.z : her.pos.z;
      place = { x: hx + 0.72, z: hz + 0.3, heading: Math.atan2(hx - (hx + 0.72), hz - (hz + 0.3)), pose: "stand" };
      if (spot === "bed") place.private = true;
    }
    const usePose = pose && TONY_POSES[pose] ? pose : place.pose;
    // 2.4.89: joins work upstairs — the place rides its floor.
    const joinFloorY = spot && SPOTS[spot] ? spotFloorY(SPOTS[spot]) : (her.pos.y >= FLOOR2_Y - 1.2 ? FLOOR2_Y : 0);
    place.y = joinFloorY + (place.y || 0);
    tonyJoin = { spot: spot || her.spot || null, pose: usePose, place, phase: "walking", private: !!place.private };
    tonyAvatar.setJoinPose(usePose);
    tony.emoteLeft = 0; tony.heartPending = false;
    // Walk to just in front of the place first, then step into it — he
    // never strides through the couch or the bed to get seated.
    const approach = { x: place.x, z: place.z + (place.pose === "lie" && spot === "bed" ? 1.15 : 0.95) };
    const pts = planPathFrom(tony.pos.x, tony.pos.z, approach.x, approach.z, null, tony.pos.y, joinFloorY);
    pts.push(new THREE.Vector3(place.x, joinFloorY, place.z));
    if (tony.arriveCb) tony.arriveCb(false);
    tony.path = pts;
    tony.arriveCb = (arrived) => {
      if (arrived && tonyJoin && tonyJoin.place === place) tonyJoin.phase = "joined";
    };
    return { ok: true, spot: tonyJoin.spot, pose: usePose, private: tonyJoin.private };
  }
  // 2.4.79 — together holds: his avatar comes right to her, facing
  // her, and they hug / hold / cheek-kiss with both bodies in it.
  // kind: "hug" | "hold" | "cheekkiss". private=true (bed/cuddle
  // holds) is never sent to the live room, same as the bed join.
  // 2.4.88 — rebuilt as a real sequence (Tony: "i dont move she
  // just holds out her arms"). Cause: her pose started instantly
  // while his join pose waited on a path arrival that could fail
  // (the approach point sat at a fixed +z offset, sometimes inside
  // furniture), and 0.48 m was too far to read as an embrace. Now:
  // approach (he walks to her front, she turns to face him) ->
  // step-in (he closes to 0.34 m, both sets of arms rise together)
  // -> embrace (arms wrap, sway + breathing, kiss leans in) ->
  // release (arms lower, he steps back). The step-in always lands:
  // if the walk stalls, the sequence closes the last distance
  // itself, so he always ends up holding her. Cuddle settles on
  // the couch or in bed with both posed together; sleep is the
  // bed cuddle, private as before.
  let togetherSeq = null;
  function togetherPose(kind, opts) {
    opts = opts || {};
    if (!tonyAvatar || !tonyAvatar.model) return { ok: false, error: "not-here" };
    if (remoteTargets.tony) return { ok: false, error: "remote" };
    if (skate.riders.has("tony")) return { ok: false, error: "skating" };
    const ms = opts.ms || 30000;
    // Bed cuddle / sleep together: both lie facing each other.
    if (kind === "sleep" || (kind === "cuddle" && (opts.bed || her.spot === "bed" || her.pose === "lie"))) {
      if (her.spot !== "bed") goToSpot("bed");
      const r = tonyJoinAt("bed", "cuddleLie");
      if (r.ok) {
        setPose("cuddleLie", ms + 5000);
        togetherSeq = { kind, phase: "settle", t: 0, ms, private: true };
      }
      return r;
    }
    // Couch cuddle: both sit, his arm around her, her head toward him.
    if (kind === "cuddle" && (her.spot === "couch" || her.spot === "tv" || her.pose === "sit")) {
      const r = tonyJoinAt("couch", "cuddleSit");
      if (r.ok) {
        setPose("cuddleSit", ms + 5000);
        togetherSeq = { kind, phase: "settle", t: 0, ms, private: !!opts.private };
      }
      return r;
    }
    if (!["hug", "hold", "cheekkiss", "kiss", "cuddle"].includes(kind)) return { ok: false, error: "unknown" };
    const dist = kind === "cheekkiss" || kind === "kiss" ? 0.36 : 0.34;
    const fx = Math.sin(her.heading), fz = Math.cos(her.heading);
    // Approach from his side, clamped into her front hemisphere so
    // he never walks through her back or the furniture behind her.
    let dx = tony.pos.x - her.pos.x, dz = tony.pos.z - her.pos.z;
    const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    if (dx * fx + dz * fz < 0.25) { dx = fx; dz = fz; }
    const approach = { x: her.pos.x + dx * 0.85, z: her.pos.z + dz * 0.85 };
    const embrace = { x: her.pos.x + fx * dist, z: her.pos.z + fz * dist };
    const place = {
      x: embrace.x, z: embrace.z,
      heading: Math.atan2(her.pos.x - embrace.x, her.pos.z - embrace.z),
      pose: "embrace", private: !!opts.private
    };
    if (her.pose === "lie") place.y = (her.pos.y >= FLOOR2_Y - 1.2 ? FLOOR2_Y : 0) + 0.7;
    tonyJoin = { spot: her.spot || null, pose: "embrace", place, phase: "walking", private: !!opts.private };
    tonyAvatar.setJoinPose("embrace");
    tony.emoteLeft = 0; tony.heartPending = false;
    if (tony.arriveCb) tony.arriveCb(false);
    tony.path = planPathFrom(tony.pos.x, tony.pos.z, approach.x, approach.z, null, tony.pos.y, her.pos.y >= FLOOR2_Y - 1.2 ? FLOOR2_Y : 0);
    tony.arriveCb = null;
    togetherSeq = { kind, phase: "approach", t: 0, ms, approach, embrace, dist, private: !!opts.private, sx: tony.pos.x, sz: tony.pos.z, leaned: false, unleaned: false };
    return { ok: true, spot: tonyJoin.spot, pose: "embrace", private: !!opts.private };
  }
  // The sequence driver, run from Tony's tick. Returns true while
  // the sequence owns his position/pose weight.
  function stepTogether(dt, t) {
    const sq = togetherSeq;
    if (!sq) return false;
    sq.t += dt;
    if (sq.phase === "settle") {
      // couch/bed cuddle: the join system owns placement; the
      // sequence just holds the moment and lets go on time.
      if (sq.t * 1000 > sq.ms) { togetherSeq = null; }
      return false;
    }
    const fx = Math.sin(her.heading), fz = Math.cos(her.heading);
    if (sq.phase === "approach") {
      // She turns to face him as he comes (only when she is free
      // to turn — never mid-walk of her own).
      if (!her.path || !her.path.length) her.heading = Math.atan2(tony.pos.x - her.pos.x, tony.pos.z - her.pos.z);
      const d = Math.hypot(tony.pos.x - sq.approach.x, tony.pos.z - sq.approach.z);
      const pathDone = !tony.path || !tony.path.length;
      if (d < 0.14 || (pathDone && sq.t > 0.8) || sq.t > 7) {
        sq.phase = "stepin"; sq.t = 0; sq.sx = tony.pos.x; sq.sz = tony.pos.z;
        tony.path = []; tony.moving = false;
        if (tonyJoin) tonyJoin.phase = "joined";
        // Her arms rise as he steps in — together, not before him.
        setPose("embrace", sq.ms + 5000);
        tonyAvatar.setJoinPose("embrace");
      }
      return true;
    }
    if (sq.phase === "stepin") {
      const f = Math.min(1, sq.t / 0.9), e = f * f * (3 - 2 * f);
      const ex = her.pos.x + fx * sq.dist, ez = her.pos.z + fz * sq.dist;
      tony.pos.x = sq.sx + (ex - sq.sx) * e;
      tony.pos.z = sq.sz + (ez - sq.sz) * e;
      tony.moving = false;
      if (tonyJoin) tonyJoin.place.heading = Math.atan2(her.pos.x - tony.pos.x, her.pos.z - tony.pos.z);
      if (f >= 1) { sq.phase = "embrace"; sq.t = 0; }
      return true;
    }
    if (sq.phase === "embrace") {
      // Glued at embrace distance, swaying gently together.
      const sway = Math.sin(t * 1.1) * 0.008;
      tony.pos.x = her.pos.x + fx * sq.dist + fz * sway;
      tony.pos.z = her.pos.z + fz * sq.dist - fx * sway;
      tony.moving = false;
      if (tonyJoin) tonyJoin.place.heading = Math.atan2(her.pos.x - tony.pos.x, her.pos.z - tony.pos.z);
      if ((sq.kind === "cheekkiss" || sq.kind === "kiss") && !sq.leaned && sq.t > 1.0) {
        sq.leaned = true;
        setPose("kissLean", 3000);
        tonyAvatar.setJoinPose("kissLean");
      }
      if (sq.leaned && !sq.unleaned && sq.t > 3.8) {
        sq.unleaned = true;
        setPose("embrace", Math.max(1500, sq.ms - sq.t * 1000));
        tonyAvatar.setJoinPose("embrace");
      }
      if (sq.t * 1000 > sq.ms) {
        sq.phase = "release"; sq.t = 0; sq.sx = tony.pos.x; sq.sz = tony.pos.z;
        setPose("embrace", 900); // her arms lower as he steps back
      }
      return true;
    }
    if (sq.phase === "release") {
      const back = { x: her.pos.x + fx * 0.75, z: her.pos.z + fz * 0.75 };
      const f = Math.min(1, sq.t / 0.8), e = f * f * (3 - 2 * f);
      tony.pos.x = sq.sx + (back.x - sq.sx) * e;
      tony.pos.z = sq.sz + (back.z - sq.sz) * e;
      tony.moving = false;
      if (f >= 1) { togetherSeq = null; tonyJoinClear(); }
      return true;
    }
    return false;
  }
  function tonyLeaveJoin() {
    if (!tonyJoin) return false;
    tonyJoinClear();
    return true;
  }
  function getTonyJoin() {
    if (!tonyJoin) return null;
    return { spot: tonyJoin.spot, pose: tonyJoin.pose, phase: tonyJoin.phase, private: !!tonyJoin.private,
      weight: tonyAvatar ? +(tonyAvatar.joinWeight || 0).toFixed(2) : 0 };
  }

  /* ------------ skate park sessions (2.4.20) ---------------------------
     Riding is a session, not a pose: one rider is picked, Aimmianna
     always rides with them (it is her world — she stays central), and
     everyone rides a board or skates built from the saved design in the
     Park panel (see skateSetGear). Tricks are procedural: the rider's
     group lifts on a parabola and the board spins — no clip needed, so
     all four figures can do them, including Summer, who has no idle
     clip. The trick update runs at the END of the tick, after the
     follow blocks, so it wins over the walking/following positions for
     the length of the trick. */
  const SKATE_RAIL = { x0: 4.6, x1: 7.4, z: 13.2, y: 0.55 }; // rail A, the trick rail
  const SKATE_TRICKS = { ollie: 0.7, kickflip: 0.9, grind: 1.4, air: 1.1 };
  const SKATE_BOARD_DIMS = {
    popsicle: { l: 0.8, w: 0.2 }, cruiser: { l: 0.7, w: 0.22 },
    oldschool: { l: 0.78, w: 0.24 }, wide: { l: 0.82, w: 0.26 }, longboard: { l: 1.05, w: 0.24 }
  };
  // 2.4.21: deck art is a stripe down the grip in the art's accent colour;
  // a sticker is a small coloured disc on the deck. Both are pure
  // catalogue choices from the Park panel — no new assets.
  const SKATE_ART_ACCENTS = { skull: "#e8e8e8", flames: "#ff7a1a", roses: "#c01535", galaxy: "#ff4fa8", checker: "#111111" };
  const SKATE_STICKER_COLOURS = { skull: "#e8e8e8", rose: "#c01535", flame: "#ff7a1a", star: "#ffd94a", moon: "#d8d8e8" };
  const skate = {
    riders: new Set(), picked: "tony",
    gear: { kind: "board", board: null, skates: null },
    trick: null, boards: {}, skatesMesh: {}
  };
  function skateFigure(rider) {
    if (rider === "aimmianna") return { pos: her.pos, group: avatar.object3d, isHer: true };
    if (rider === "autumn") return guestAvatar ? { pos: guest.pos, group: guestAvatar.group } : null;
    if (rider === "summer") return summerAvatar ? { pos: summer.pos, group: summerAvatar.group } : null;
    if (rider === "tony") return tonyAvatar ? { pos: tony.pos, group: tonyAvatar.group } : null;
    return null;
  }
  // 2.4.89: real boards, not painted plywood — shaped deck with
  // kick tails, grippy textured top, graphic underside, proper
  // trucks (baseplate, kingpin, hanger, axle) and wheels with
  // hubs, spokes and tread that SPIN while riding (updateSkate).
  function skateDeckGraphic(s) {
    const accent = SKATE_ART_ACCENTS[s.art] || "#e8e8e8";
    return canvasTex(128, 512, (g, w, h) => {
      g.fillStyle = s.deck || "#8a0f2e"; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
      if (s.art === "checker") {
        g.fillStyle = "#111"; const n = 6;
        for (let y = 0; y < 24; y++) for (let x = 0; x < n; x++) if ((x + y) % 2) g.fillRect(x * w / n, y * h / 24, w / n, h / 24);
      } else if (s.art === "galaxy") {
        g.fillStyle = "#1a0b2e"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) { g.fillStyle = ["#fff", accent, "#ffd94a"][i % 3]; g.fillRect((i * 37) % w, (i * 91) % h, 2, 2); }
        g.fillStyle = accent; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 7); g.fill();
      } else if (s.art === "flames") {
        for (let i = 0; i < 7; i++) {
          g.fillStyle = i % 2 ? "#ffd94a" : accent; g.beginPath();
          const fx = 14 + i * 16; g.moveTo(fx, h); g.quadraticCurveTo(fx + 8, h * 0.55, fx + 3, h * 0.32); g.quadraticCurveTo(fx + 14, h * 0.6, fx + 16, h); g.fill();
        }
      } else if (s.art === "roses") {
        for (let i = 0; i < 6; i++) {
          const rx = w / 2 + (i % 2 ? 22 : -22), ry = 60 + i * 75;
          g.fillStyle = accent; g.beginPath(); g.arc(rx, ry, 17, 0, 7); g.fill();
          g.fillStyle = "#7a0a22"; g.beginPath(); g.arc(rx, ry, 9, 0, 7); g.fill();
          g.fillStyle = "#2a5a2a"; g.beginPath(); g.ellipse(rx + 18, ry + 12, 12, 5, 0.6, 0, 7); g.fill();
        }
      } else { // skull (default art too)
        g.fillStyle = accent; g.beginPath(); g.arc(w / 2, h / 2 - 20, 34, 0, 7); g.fill();
        g.fillRect(w / 2 - 18, h / 2 + 2, 36, 22);
        g.fillStyle = "#141014";
        g.beginPath(); g.arc(w / 2 - 14, h / 2 - 24, 8, 0, 7); g.fill();
        g.beginPath(); g.arc(w / 2 + 14, h / 2 - 24, 8, 0, 7); g.fill();
        g.fillRect(w / 2 - 3, h / 2 - 8, 6, 10);
        for (let i = 0; i < 4; i++) g.fillRect(w / 2 - 14 + i * 8, h / 2 + 8, 3, 12);
        g.strokeStyle = accent; g.lineWidth = 5;
        g.beginPath(); g.moveTo(16, 40); g.lineTo(w - 16, 40); g.moveTo(16, h - 40); g.lineTo(w - 16, h - 40); g.stroke();
      }
    });
  }
  function skateGripTex(s) {
    return canvasTex(128, 512, (g, w, h) => {
      g.fillStyle = s.grip === "glow" ? "#3a0a24" : "#161616"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        g.fillStyle = s.grip === "glow" ? (i % 5 ? "#ff4fa8" : "#ffd0e8") : (i % 4 ? "#2c2c2c" : "#4a4a4a");
        g.fillRect((i * 53) % w, (i * 97) % h, 2, 2);
      }
    });
  }
  function buildSkateboard(spec) {
    const s = spec || {};
    const dims = SKATE_BOARD_DIMS[s.shape] || SKATE_BOARD_DIMS.popsicle;
    const size = Number(s.size) || 8;
    const L = dims.l * (0.92 + (size - 7.5) * 0.05), W = dims.w;
    const g = new THREE.Group();
    const deckMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(s.deck || "#8a0f2e") });
    const truckMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(s.trucks || "#c8c8d0") });
    const wheelMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(s.wheels || "#e8e8e8") });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x8a8a96 });
    // shaped deck: rounded nose/tail outline, extruded thin
    const r = W / 2, hl = L / 2 - r;
    const shape = new THREE.Shape();
    shape.moveTo(-r, -hl); shape.lineTo(-r, hl); shape.absarc(0, hl, r, Math.PI, 0, true);
    shape.lineTo(r, -hl); shape.absarc(0, -hl, r, 0, Math.PI, true);
    const deckGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
    deckGeo.rotateX(-Math.PI / 2); deckGeo.translate(0, -0.006, 0);
    const deck = new THREE.Mesh(deckGeo, deckMat); g.add(deck);
    const grip = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.94, L * 0.94),
      new THREE.MeshLambertMaterial({ map: skateGripTex(s) }));
    grip.rotation.x = -Math.PI / 2; grip.position.y = 0.009; g.add(grip);
    const underside = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.96, L * 0.96),
      new THREE.MeshLambertMaterial({ map: skateDeckGraphic(s) }));
    underside.rotation.x = Math.PI / 2; underside.position.y = -0.009; g.add(underside);
    // kick tails, angled up at both ends
    for (const sz of [-1, 1]) {
      const kick = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, 0.01, 0.1), deckMat);
      kick.position.set(0, 0.014, sz * (L / 2 - 0.03)); kick.rotation.x = -sz * 0.32; g.add(kick);
      const kickGrip = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.003, 0.09),
        new THREE.MeshLambertMaterial({ color: s.grip === "glow" ? 0xff4fa8 : 0x161616 }));
      kickGrip.position.set(0, 0.021, sz * (L / 2 - 0.03)); kickGrip.rotation.x = -sz * 0.32; g.add(kickGrip);
    }
    if (s.art && SKATE_ART_ACCENTS[s.art]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(W * 0.2, 0.003, L * 0.86),
        new THREE.MeshLambertMaterial({ color: new THREE.Color(SKATE_ART_ACCENTS[s.art]) }));
      stripe.position.y = 0.011; g.add(stripe);
    }
    if (s.sticker && SKATE_STICKER_COLOURS[s.sticker]) {
      const decal = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16),
        new THREE.MeshLambertMaterial({ color: new THREE.Color(SKATE_STICKER_COLOURS[s.sticker]) }));
      decal.rotation.x = -Math.PI / 2; decal.position.set(0, 0.012, -L * 0.22); g.add(decal);
    }
    // trucks + spinning wheels
    g.userData.wheels = [];
    for (const sz of [-1, 1]) {
      const tz = sz * (L / 2 - 0.15);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.09), truckMat);
      base.position.set(0, -0.013, tz); g.add(base);
      const kingpin = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), steelMat);
      kingpin.position.set(0, -0.027, tz); g.add(kingpin);
      const hanger = new THREE.Mesh(new THREE.BoxGeometry(W - 0.05, 0.016, 0.034), truckMat);
      hanger.position.set(0, -0.04, tz); g.add(hanger);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, W - 0.008, 8), steelMat);
      axle.rotation.z = Math.PI / 2; axle.position.set(0, -0.046, tz); g.add(axle);
      for (const sx of [-1, 1]) {
        const wheel = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.024, 18), wheelMat);
        tire.rotation.z = Math.PI / 2; wheel.add(tire);
        const tread = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.0035, 6, 20), wheelMat);
        tread.rotation.y = Math.PI / 2; wheel.add(tread);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.027, 10), steelMat);
        hub.rotation.z = Math.PI / 2; wheel.add(hub);
        for (let sp = 0; sp < 3; sp++) {
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.052, 0.006), truckMat);
          spoke.rotation.x = sp * Math.PI / 3; wheel.add(spoke);
        }
        const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 6), steelMat);
        nut.rotation.z = Math.PI / 2; nut.position.x = sx * 0.016; wheel.add(nut);
        wheel.position.set(sx * (W / 2 - 0.017), -0.046, tz);
        wheel.userData.spin = true;
        g.add(wheel); g.userData.wheels.push(wheel);
      }
    }
    g.position.set(0, 0.08, 0.02); // wheels touch the ground (bottom at 0)
    return g;
  }
  function buildSkates(spec) {
    const s = spec || {};
    const g = new THREE.Group();
    const bootMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(s.color || "#8a0f2e") });
    const wheelMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(s.wheels || "#e8e8e8") });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x8a8a96 });
    g.userData.wheels = [];
    for (const sx of [-1, 1]) {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.22), bootMat);
      boot.position.set(sx * 0.09, 0.06, 0.03); g.add(boot);
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.05, 0.06), bootMat);
      toe.position.set(sx * 0.09, 0.045, 0.15); g.add(toe);
      for (let lc = 0; lc < 3; lc++) {
        const lace = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.014), steelMat);
        lace.position.set(sx * 0.09, 0.115, -0.01 + lc * 0.045); g.add(lace);
      }
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, s.style === "inline" ? 0.24 : 0.19), steelMat);
      frame.position.set(sx * 0.09, 0.028, 0.03); g.add(frame);
      const wheelZ = s.style === "inline" ? [-0.06, 0.0, 0.06, 0.12] : [-0.04, 0.1];
      for (const wz of wheelZ) {
        const wheel = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.014, 12), wheelMat);
        tire.rotation.z = Math.PI / 2; wheel.add(tire);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.017, 8), steelMat);
        hub.rotation.z = Math.PI / 2; wheel.add(hub);
        if (s.style !== "inline") { // quad skates: paired wheels
          const tire2 = tire.clone(); tire2.position.x = sx * 0.028; wheel.add(tire2);
          const tire3 = tire.clone(); tire3.position.x = -sx * 0.028; wheel.add(tire3);
        }
        wheel.position.set(sx * 0.09, 0.02, 0.03 + wz);
        wheel.userData.spin = true;
        g.add(wheel); g.userData.wheels.push(wheel);
      }
    }
    return g;
  }
  function applyGearToRider(rider) {
    const fig = skateFigure(rider); if (!fig) return;
    for (const key of ["boards", "skatesMesh"]) {
      const old = skate[key][rider];
      if (old) { old.parent?.remove(old); old.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); }
      skate[key][rider] = null;
    }
    if (skate.gear.kind === "skates") {
      const sk = buildSkates(skate.gear.skates);
      fig.group.add(sk); skate.skatesMesh[rider] = sk;
    } else {
      const bd = buildSkateboard(skate.gear.board);
      fig.group.add(bd); skate.boards[rider] = bd;
    }
    syncSkateVisibility();
  }
  function syncSkateVisibility() {
    for (const rider of ["aimmianna", "autumn", "summer", "tony"]) {
      const on = skate.riders.has(rider);
      const bd = skate.boards[rider], sk = skate.skatesMesh[rider];
      if (bd) bd.visible = on && skate.gear.kind === "board" && (rider !== "aimmianna" || !!(avatar.model && avatar.model.visible));
      if (sk) sk.visible = on && skate.gear.kind === "skates" && (rider !== "aimmianna" || !!(avatar.model && avatar.model.visible));
    }
  }
  function skateStart(rider) {
    if (!skateFigure(rider)) return { ok: false, error: "unknown rider" };
    if (surf.on) surfStop(); // 2.4.79: riding and surfing can't both own her
    if (cart && cart.driving) builderDrive("out"); // driving and riding can't both own her position
    skate.picked = rider;
    if (rider === "tony") tonyJoinClear(); // 2.4.75: riding ends a join
    skate.riders.add(rider);
    if (rider !== "aimmianna") skate.riders.add("aimmianna"); // she always rides with them
    for (const r of skate.riders) { applyGearToRider(r); const av = r === "autumn" ? guestAvatar : r === "summer" ? summerAvatar : r === "tony" ? tonyAvatar : null; if (av) av.skating = true; }
    her.speed = 3.2; // rolling is faster than walking — guests keep up too
    return { ok: true, riders: [...skate.riders] };
  }
  function skateStop() {
    skate.riders.clear();
    skate.trick = null;
    for (const av of [guestAvatar, summerAvatar, tonyAvatar]) if (av) av.skating = false;
    her.speed = 1.55;
    syncSkateVisibility();
    return { ok: true };
  }
  function skatePick(rider) {
    if (!skateFigure(rider)) return { ok: false, error: "unknown rider" };
    skate.picked = rider;
    return { ok: true, picked: rider };
  }
  function skateSetGear(gear) {
    if (gear && typeof gear === "object") {
      if (gear.kind === "board" || gear.kind === "skates") skate.gear.kind = gear.kind;
      // 2.4.21: "board"/"skates" keys present with null CLEAR the spec
      // (the active design was deleted) — only a missing key keeps it.
      if ("board" in gear) skate.gear.board = gear.board || null;
      if ("skates" in gear) skate.gear.skates = gear.skates || null;
    }
    for (const r of skate.riders) applyGearToRider(r);
    return { ok: true, gear: skate.gear.kind };
  }
  function skateTrick(name) {
    if (!SKATE_TRICKS[name]) return { ok: false, error: "unknown trick" };
    if (!skate.riders.size) skateStart(skate.picked);
    const rider = skate.riders.has(skate.picked) ? skate.picked : [...skate.riders][0];
    // A trick stops her mid-walk — she plants and pops, she does not
    // glide through a grind.
    her.path = [];
    skate.trick = { name, rider, start: performance.now(), dur: SKATE_TRICKS[name] * 1000 };
    return { ok: true, name, rider, dur: SKATE_TRICKS[name] };
  }
  function getSkate() {
    return {
      riding: [...skate.riders], picked: skate.picked,
      trick: skate.trick ? skate.trick.name : null,
      gear: skate.gear.kind,
      board: skate.gear.board ? (skate.gear.board.name || null) : null,
      skates: skate.gear.skates ? (skate.gear.skates.name || null) : null,
      boards: Object.fromEntries(["aimmianna", "autumn", "summer", "tony"].map((r) => [r, !!(skate.boards[r] && skate.boards[r].visible)])),
      // 2.4.21: the saved spec round-trips here (panel + smoke test), and
      // boardParts/skateParts count the built meshes — a plain board is 10
      // parts, +1 for an art stripe, +1 for a sticker.
      spec: { board: skate.gear.board || null, skates: skate.gear.skates || null },
      boardParts: Object.fromEntries(["aimmianna", "autumn", "summer", "tony"].map((r) => [r, skate.boards[r] ? skate.boards[r].children.length : 0])),
      skateParts: Object.fromEntries(["aimmianna", "autumn", "summer", "tony"].map((r) => [r, skate.skatesMesh[r] ? skate.skatesMesh[r].children.length : 0]))
    };
  }
  /* ------------ surfing (2.4.79) ----------------------------------
     A session like skating: she surfs the ocean south of the beach
     on her pink-black board, riding side to side on the waves; Tony
     joins on his own board beside her when asked. Boards are scene
     meshes placed under the figures each tick; the surf pose is the
     balance stance. Stopping puts them back on the shore. */
  const surf = { on: false, withTony: false, boards: {} };
  function surfStart(withTony) {
    if (skate.riders.size) skateStop();
    if (cart && cart.driving) builderDrive("out");
    surf.on = true; surf.withTony = !!withTony;
    her.path = []; her.spot = "surf"; her.pose = null;
    if (!surf.boards.her) {
      surf.boards.her = surfboardMesh(0xff4fa8, 0x16121c);
      surf.boards.her.rotation.x = Math.PI / 2; scene.add(surf.boards.her);
      surf.boards.tony = surfboardMesh(0x16121c, 0xc01535);
      surf.boards.tony.rotation.x = Math.PI / 2; scene.add(surf.boards.tony);
    }
    surf.boards.her.visible = true;
    surf.boards.tony.visible = surf.withTony;
    setPose("surf", 300000);
    if (surf.withTony && tonyAvatar && tonyAvatar.model && !remoteTargets.tony) {
      tonyJoinClear();
      tonyAvatar.setJoinPose("surf");
      tony.path = [];
    }
    return { ok: true, withTony: surf.withTony };
  }
  function surfStop() {
    if (!surf.on) return { ok: true };
    surf.on = false;
    if (surf.boards.her) surf.boards.her.visible = false;
    if (surf.boards.tony) surf.boards.tony.visible = false;
    setPose(null);
    if (tonyAvatar) tonyAvatar.setJoinPose(null);
    her.pos.set(SPOTS.shore.x, 0, SPOTS.shore.z); her.spot = "shore"; her.heading = 0;
    if (surf.withTony) { tony.pos.set(SPOTS.shore.x - 0.8, 0, SPOTS.shore.z); tony.heading = 0; }
    surf.withTony = false;
    return { ok: true };
  }
  function getSurf() { return { on: surf.on, withTony: surf.withTony }; }
  // Runs at the END of the tick with updateSkate, so the waves own
  // the surfers' positions while the session runs.
  function updateSurf(t) {
    // Foam waves roll toward the shore whether or not anyone surfs.
    for (const f of beachFx.foam) {
      const p = (t * 0.07 + f.phase) % 1;
      f.mesh.position.z = 35.4 - p * 2.9;
      f.mesh.material.opacity = 0.6 * Math.sin(p * Math.PI);
    }
    if (beachFx.poolWater) beachFx.poolWater.position.y = 0.24 + Math.sin(t * 1.7) * 0.008;
    if (!surf.on) return;
    const ride = (fig, board, cx, phase) => {
      const x = cx + Math.sin(t * 0.55 + phase) * 1.5;
      const z = 34.1 + Math.sin(t * 0.9 + phase) * 0.45;
      const y = 0.16 + Math.abs(Math.sin(t * 1.8 + phase)) * 0.14;
      fig.pos.set(x, y, z);
      fig.heading = Math.PI + Math.cos(t * 0.55 + phase) * 0.5;
      if (board) {
        board.position.set(x, y - 0.04, z);
        board.rotation.set(Math.PI / 2 + Math.sin(t * 1.8 + phase) * 0.12, 0, Math.cos(t * 0.55 + phase) * 0.35);
      }
      return { x, y, z };
    };
    const hp = ride(her, surf.boards.her, 7.0, 0);
    avatar.object3d.position.set(hp.x, hp.y, hp.z);
    if (surf.withTony && tonyAvatar && tonyAvatar.model) {
      const tp = ride(tony, surf.boards.tony, 8.6, 1.7);
      tonyAvatar.group.position.set(tp.x, tp.y, tp.z);
      tonyAvatar.group.rotation.y = tony.heading;
      tonyAvatar.joinWeight = Math.min(1, (tonyAvatar.joinWeight || 0) + 0.05);
    }
  }

  // Sparks that flash under the board during a grind.
  const grindSparks = glowSprite(0xffb13a, 0.55, 0, 0.6, 0, null, 0);
  grindSparks.visible = false;
  // Runs at the END of the tick, after walking and following, so the
  // trick owns the rider's position for its duration.
  function updateSkate() {
    // Her board hides until her 3D model is actually showing (it loads
    // in the background) — re-check every tick while anyone is riding.
    if (skate.riders.size) syncSkateVisibility();
    // 2.4.89: wheels spin while riding — faster mid-trick.
    const nowMs = performance.now();
    const dtS = Math.min(0.05, Math.max(0, (nowMs - (skate._lastMs || nowMs)) / 1000));
    skate._lastMs = nowMs;
    if (dtS > 0) {
      const rate = skate.trick ? 24 : 15;
      for (const rider of skate.riders) {
        const bd = skate.boards[rider], sk = skate.skatesMesh[rider];
        if (bd && bd.userData.wheels) for (const w of bd.userData.wheels) w.rotation.x += rate * dtS;
        if (sk && sk.userData.wheels) for (const w of sk.userData.wheels) w.rotation.x += rate * 1.4 * dtS;
      }
    }
    // 2.4.85: riders stand ON the deck (feet were inside it). Positions
    // are re-copied from pos every tick before this runs, so the lift
    // never accumulates. Grind sets its own absolute height.
    // 2.4.89: lift matches the new deck top (board 0.08 + grip 0.009).
    for (const rider of skate.riders) {
      if (skate.trick && skate.trick.rider === rider && skate.trick.name === "grind") continue;
      const fig = skateFigure(rider); if (!fig) continue;
      fig.group.position.y += skate.boards[rider] ? 0.089 : 0.005;
    }
    const tr = skate.trick;
    if (!tr) { grindSparks.visible = false; return; }
    const p = Math.min(1, (performance.now() - tr.start) / tr.dur);
    const fig = skateFigure(tr.rider);
    const board = skate.boards[tr.rider];
    if (!fig) { skate.trick = null; return; }
    if (tr.name === "grind") {
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease in-out
      const gx = SKATE_RAIL.x0 + (SKATE_RAIL.x1 - SKATE_RAIL.x0) * e;
      fig.group.position.set(gx, SKATE_RAIL.y, SKATE_RAIL.z);
      if (board) { board.rotation.set(0, 0, 0); board.position.y = 0.08; }
      grindSparks.position.set(gx, SKATE_RAIL.y + 0.05, SKATE_RAIL.z + 0.1);
      grindSparks.visible = true;
      grindSparks.material.opacity = 0.55 + Math.sin(performance.now() * 0.05) * 0.2;
    } else {
      const height = tr.name === "air" ? 0.9 : tr.name === "kickflip" ? 0.5 : 0.45;
      const lift = height * 4 * p * (1 - p);
      fig.group.position.y += lift;
      if (board) {
        if (tr.name === "kickflip") board.rotation.z = p * Math.PI * 2;
        else if (tr.name === "air") board.rotation.y = p * Math.PI * 2;
        else board.rotation.x = -0.3 * Math.sin(p * Math.PI);
      }
      grindSparks.visible = false;
    }
    if (p >= 1) {
      if (board) board.rotation.set(0, 0, 0);
      skate.trick = null;
      grindSparks.visible = false;
    }
  }

  /* ------------ Builder World (2.4.22) -----------------------------------
     Build anything from simple 3D shapes in the field south of the park,
     then walk around in it and stand on what was built. Shapes are plain
     data — { id, shape, x, z, w, h, d, rotY, color, finish, builtBy } —
     the world builds meshes from them, so a saved world is just a list
     of specs. builtBy tags who made it: "tony", "aimmianna", "summer",
     "autumn". Her builds are HERS: the panel asks her first
     (requestHerApproval in app.js) before any edit or removal — the
     world itself never edits a her-built shape on its own. Ramps and
     roofs are real slopes: builderGroundAt returns the top of the
     highest shape under a point, so the walk tick lifts everyone onto
     platforms and up ramps instead of clipping through them. */
  const builder = { shapes: [], meshes: new Map(), selected: null, placing: null, seq: 0 };
  let selectHelper = null;
  function builderResolveColor(c) {
    const p = BUILDER_PALETTE.find((o) => o.id === c || o.hex === c);
    if (p) return p.hex;
    if (typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c)) return c;
    return "#8a0f2e";
  }
  function builderResolveFinish(f) {
    return BUILDER_FINISHES.some((o) => o.id === f) ? f : "matte";
  }
  function builderMaterial(colorHex, finish) {
    const c = new THREE.Color(colorHex);
    if (finish === "glow") return new THREE.MeshBasicMaterial({ color: c });
    if (finish === "metal") return new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(colorHex).multiplyScalar(0.18) });
    if (finish === "stone") return new THREE.MeshLambertMaterial({ color: c.clone().lerp(new THREE.Color(0x8a8a8a), 0.45) });
    if (finish === "wood") return new THREE.MeshLambertMaterial({ color: c.clone().lerp(new THREE.Color(0x4a2a18), 0.55) });
    return new THREE.MeshLambertMaterial({ color: c });
  }
  function builderTriGeometry(len, h, peak) {
    // A triangular prism: right triangle (ramp) when peak is at the far
    // end, isosceles (roof) when peak is in the middle. Built in shape
    // space — length along x, height along y, extruded along z — then
    // rotated so the length runs along world z.
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(peak ? len / 2 : len, h); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  }
  function builderGeometry(shape, w, h, d) {
    let g;
    if (shape === "cylinder") g = new THREE.CylinderGeometry(w / 2, w / 2, h, 20);
    else if (shape === "sphere") g = new THREE.SphereGeometry(w / 2, 20, 14);
    else if (shape === "torus") g = new THREE.TorusGeometry(w / 2, 0.09, 10, 28);
    else if (shape === "ramp") { g = builderTriGeometry(d, h, false); g.rotateY(-Math.PI / 2); g.scale(w, 1, 1); }
    else if (shape === "wedge") { g = builderTriGeometry(d, h, true); g.rotateY(-Math.PI / 2); g.scale(w, 1, 1); }
    else if (shape === "platform") g = new THREE.BoxGeometry(w, 0.08, d);
    else g = new THREE.BoxGeometry(w, h, d);
    // Centre x/z on the shape's own footprint, base at y = 0.
    g.computeBoundingBox();
    const bb = g.boundingBox;
    g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    return g;
  }
  function buildShapeMesh(spec) {
    const mesh = new THREE.Mesh(builderGeometry(spec.shape, spec.w, spec.h, spec.d), builderMaterial(spec.color, spec.finish));
    mesh.position.set(spec.x, 0, spec.z);
    mesh.rotation.y = (spec.rotY || 0) * Math.PI / 180;
    mesh.userData.tap = "builderShape";
    mesh.userData.builderId = spec.id;
    scene.add(mesh);
    tappables.push(mesh);
    return mesh;
  }
  function builderDisposeMesh(mesh) {
    if (!mesh) return;
    mesh.parent?.remove(mesh);
    const ti = tappables.indexOf(mesh);
    if (ti !== -1) tappables.splice(ti, 1);
    mesh.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } });
  }
  function builderClearSelection() {
    builder.selected = null;
    if (selectHelper) { selectHelper.parent?.remove(selectHelper); selectHelper.geometry.dispose(); selectHelper.material.dispose(); selectHelper = null; }
  }
  function builderValidate(spec) {
    const s = { ...(spec || {}) };
    if (!BUILDER_SHAPES.some((o) => o.id === s.shape)) return null;
    s.w = THREE.MathUtils.clamp(Number(s.w) || 1.2, 0.3, 3.5);
    s.h = THREE.MathUtils.clamp(Number(s.h) || 1.2, 0.3, 3.5);
    s.d = THREE.MathUtils.clamp(Number(s.d) || 1.2, 0.3, 3.5);
    if (s.shape === "platform") s.h = 0.08;
    s.x = THREE.MathUtils.clamp(Number(s.x) || 7, BUILDER_FIELD.x0 + 0.3, BUILDER_FIELD.x1 - 0.3);
    s.z = THREE.MathUtils.clamp(Number(s.z) || 22, BUILDER_FIELD.z0 + 0.3, BUILDER_FIELD.z1 - 0.3);
    s.rotY = ((Number(s.rotY) || 0) % 360 + 360) % 360;
    s.color = builderResolveColor(s.color);
    s.finish = builderResolveFinish(s.finish);
    s.builtBy = BUILDER_BUILDERS.indexOf(s.builtBy) !== -1 ? s.builtBy : "tony";
    return s;
  }
  function builderAdd(spec) {
    const s = builderValidate(spec);
    if (!s) return { ok: false, error: "unknown shape" };
    s.id = typeof spec.id === "string" && spec.id ? spec.id : "b" + (++builder.seq) + "_" + Date.now().toString(36);
    if (builder.meshes.has(s.id)) s.id = "b" + (++builder.seq) + "_" + Date.now().toString(36);
    builder.shapes.push(s);
    builder.meshes.set(s.id, buildShapeMesh(s));
    return { ok: true, shape: { ...s } };
  }
  function builderUpdate(id, changes) {
    const s = builder.shapes.find((o) => o.id === id);
    if (!s) return { ok: false, error: "unknown shape" };
    // Shape type and builder are history — changing them means delete +
    // re-add. Everything else re-validates and rebuilds the mesh.
    const next = builderValidate({ ...s, ...(changes || {}), shape: s.shape, builtBy: s.builtBy });
    if (!next) return { ok: false, error: "bad change" };
    next.id = s.id;
    Object.assign(s, next);
    builderDisposeMesh(builder.meshes.get(id));
    builder.meshes.set(id, buildShapeMesh(s));
    if (builder.selected === id) builderSelect(id);
    return { ok: true, shape: { ...s } };
  }
  function builderRemove(id) {
    const i = builder.shapes.findIndex((o) => o.id === id);
    if (i === -1) return { ok: false, error: "unknown shape" };
    if (builder.selected === id) builderClearSelection();
    builderDisposeMesh(builder.meshes.get(id));
    builder.meshes.delete(id);
    builder.shapes.splice(i, 1);
    return { ok: true };
  }
  function builderSetShapes(list) {
    for (const s of [...builder.shapes]) builderRemove(s.id);
    builderClearSelection();
    let count = 0;
    for (const spec of Array.isArray(list) ? list : []) {
      const r = builderAdd(spec);
      if (r.ok) count++;
    }
    return { ok: true, count };
  }
  function builderSelect(id) {
    builderClearSelection();
    const mesh = builder.meshes.get(id);
    if (!mesh) return { ok: false, error: "unknown shape" };
    builder.selected = id;
    selectHelper = new THREE.BoxHelper(mesh, 0xffd94a);
    scene.add(selectHelper);
    return { ok: true, id };
  }
  function builderSetPlacing(shapeId) {
    builder.placing = BUILDER_SHAPES.some((o) => o.id === shapeId) ? shapeId : null;
    return { ok: true, placing: builder.placing };
  }
  function builderLocal(spec, x, z) {
    const rot = (spec.rotY || 0) * Math.PI / 180;
    const dx = x - spec.x, dz = z - spec.z;
    return { x: dx * Math.cos(rot) + dz * Math.sin(rot), z: -dx * Math.sin(rot) + dz * Math.cos(rot) };
  }
  function builderGroundAt(x, z) {
    let top = 0;
    for (const s of builder.shapes) {
      const l = builderLocal(s, x, z);
      const hw = s.w / 2, hd = s.d / 2;
      let t = 0;
      if (s.shape === "cylinder") {
        if (l.x * l.x + l.z * l.z <= hw * hw) t = s.h;
      } else if (s.shape === "sphere") {
        const r = s.w / 2, d2 = l.x * l.x + l.z * l.z;
        if (d2 <= r * r) t = r + Math.sqrt(r * r - d2);
      } else if (s.shape === "ramp") {
        if (Math.abs(l.x) <= hw && Math.abs(l.z) <= hd) t = s.h * (l.z + hd) / (2 * hd);
      } else if (s.shape === "wedge") {
        if (Math.abs(l.x) <= hw && Math.abs(l.z) <= hd) t = s.h * (1 - Math.abs(l.z) / hd);
      } else if (s.shape === "torus") {
        t = 0; // a ring is not something you stand on
      } else if (Math.abs(l.x) <= hw && Math.abs(l.z) <= hd) {
        t = s.h; // box + platform
      }
      if (t > top) top = t;
    }
    return top;
  }
  function builderGet() {
    return {
      shapes: builder.shapes.map((s) => ({ ...s })),
      selected: builder.selected,
      placing: builder.placing,
      driving: !!cart.driving,
      cart: { x: +cart.x.toFixed(2), z: +cart.z.toFixed(2), heading: +cart.heading.toFixed(2) },
      field: { ...BUILDER_FIELD }
    };
  }
  function getBuilder() { return builderGet(); }

  /* ---- the Moon Cart (2.4.22): a starter vehicle, built from shapes,
     parked in the field. It is world furniture, not a user shape — it
     can't be edited or deleted through the builder, so it needs no
     builtBy tag and no approval. Tap it (or Get in, in the panel) to
     drive: forward / back set speed, left / right turn it, Get out parks
     it. She sits in it while driving; the group follows her as usual. */
  const cart = { group: null, x: 9.5, z: 24.5, heading: Math.PI, speed: 0, target: 0, driving: false };
  (function buildCart() {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x2a0f1e });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 1.4), bodyMat);
    body.position.y = 0.35; g.add(body);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.6), new THREE.MeshLambertMaterial({ color: 0x3b1240 }));
    seat.position.set(0, 0.5, -0.2); g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.1), new THREE.MeshLambertMaterial({ color: 0x3b1240 }));
    back.position.set(0, 0.7, -0.55); g.add(back);
    for (const [wx, wz] of [[-0.45, 0.45], [0.45, 0.45], [-0.45, -0.45], [0.45, -0.45]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 12), new THREE.MeshLambertMaterial({ color: 0x141414 }));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.16, wz); g.add(wheel);
    }
    for (const hx of [-0.3, 0.3]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd94a }));
      lamp.position.set(hx, 0.42, 0.72); g.add(lamp);
    }
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat.skull);
    skull.position.set(0, 0.55, -0.72); g.add(skull);
    g.position.set(cart.x, 0, cart.z);
    g.rotation.y = cart.heading;
    scene.add(g);
    cart.group = g;
    tagged(g, "builderVehicle");
  })();
  function builderDrive(action) {
    // 2.4.23 live: driving the cart owns her position — on a non-host
    // phone the host owns it instead, so driving waits.
    if (action === "in" && herRemote) return { ok: false, error: "the host is driving her right now" };
    if (action === "in") {
      if (cart.driving) return { ok: false, error: "already driving" };
      skateStop(); // riding and driving can't both own her position
      cart.driving = true;
      her.path = [];
      her.pose = "sit";
      her.speed = 2.4;
      return { ok: true, driving: true };
    }
    if (action === "out") {
      if (!cart.driving) return { ok: false, error: "not driving" };
      cart.driving = false; cart.speed = 0; cart.target = 0;
      her.pose = null; her.speed = 1.55;
      return { ok: true, driving: false };
    }
    if (!cart.driving) return { ok: false, error: "not driving" };
    if (action === "forward") cart.target = 2.4;
    else if (action === "back") cart.target = -1.2;
    else if (action === "stop") cart.target = 0;
    else if (action === "left") cart.heading += 0.3;
    else if (action === "right") cart.heading -= 0.3;
    else return { ok: false, error: "unknown drive action" };
    return { ok: true, driving: true, speed: cart.target, heading: +cart.heading.toFixed(2) };
  }
  function updateCart(dt) {
    if (!cart.driving) return;
    cart.speed += (cart.target - cart.speed) * Math.min(1, dt * 3);
    if (Math.abs(cart.speed) < 0.02 && cart.target === 0) cart.speed = 0;
    cart.x += Math.sin(cart.heading) * cart.speed * dt;
    cart.z += Math.cos(cart.heading) * cart.speed * dt;
    // The cart stays in the open world — yard, park and field, never
    // inside the apartment.
    const cx = THREE.MathUtils.clamp(cart.x, 2.2, 11.8);
    const cz = THREE.MathUtils.clamp(cart.z, 3.6, 26.3);
    if (cx !== cart.x || cz !== cart.z) { cart.x = cx; cart.z = cz; cart.speed = 0; }
    cart.group.position.set(cart.x, 0, cart.z);
    cart.group.rotation.y = cart.heading;
    // 2.4.92: she sits ON the cart seat (top 0.56, local z -0.32),
    // not sunk into the cart's middle at its centre.
    her.pos.set(cart.x - Math.sin(cart.heading) * 0.32, her.pos.y, cart.z - Math.cos(cart.heading) * 0.32);
    her.heading = cart.heading;
  }

  /* ------------ Summer's + Autumn's wardrobes (2.4.14 / 2.4.31):
     high-class goth emo princess for Summer, modern mom / chic alt
     for Autumn. Both Tripo models are one mesh / one material — but
     the mask-repaint fix (2.4.31) means an outfit pick now really
     repaints her figure: each guest has her own UV mask
     (assets/models/summer-mask.png / autumn-mask.png, built from the
     model's own skinning: top = torso + arms, bottom = hips + legs,
     shoes = feet, face / hair / skin always left alone), and
     buildOutfitTexture repaints the top, bottom and shoes regions
     from the outfit's own spec — so tops, bottoms and shoes finally
     change separately, and a dress (top and bottom the same colour)
     reads as one piece. Hair dye tints her hair texels and tan tints
     her skin texels in the same repaint pass. Makeup, hairstyle,
     nails and Autumn's extras are recorded and shown in the panel;
     the figure's face, hair and hands are one piece, so those picks
     have no separate texels to paint. The old whole-figure colour
     cast is gone — it recoloured her skin too. */
  // 2.4.31: repaint one guest figure from her own mask. The original
  // texture is kept the first time so every repaint starts clean
  // (repainting a repaint would compound the shading) and "usual"
  // can put her real clothes back. A slow tap that lands after a
  // newer pick is dropped by the token, so rapid tapping can never
  // leave the wrong outfit on her.
  function guestMesh(av) {
    if (!av || !av.model) return null;
    let found = null;
    av.model.traverse((mesh) => { if (!found && mesh.isSkinnedMesh) found = mesh; });
    if (!found) av.model.traverse((mesh) => { if (!found && mesh.isMesh) found = mesh; });
    return found;
  }
  function hexCss(hex) { return "#" + ("000000" + (hex >>> 0).toString(16)).slice(-6); }
  function tintGuestCanvas(canvas, dyeTint, tanMul) {
    // Hair dye + tan, straight on the repainted canvas. Hair texels
    // are dark brown (same rule the mask builder used); skin texels
    // are peach (same rule buildOutfitTexture uses). Both are left
    // alone by the mask repaint, so this pass is the only place they
    // change — and a pick of "usual" dye / no tan passes 1.0s, so
    // nothing moves.
    if ((!dyeTint || (dyeTint[0] === 1 && dyeTint[1] === 1 && dyeTint[2] === 1)) &&
        (!tanMul || (tanMul[0] === 1 && tanMul[1] === 1 && tanMul[2] === 1))) return;
    const g = canvas.getContext("2d", { willReadFrequently: true });
    const img = g.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      const isHair = r < 110 && gg < 85 && b < 70 && r >= gg && (r - b) > 12 && (r - b) < 90;
      const isSkin = r > 90 && gg > 50 && r > gg && gg > b && (r - gg) < 100 && (gg - b) > 8;
      if (isHair && dyeTint) { d[i] = Math.min(255, r * dyeTint[0]); d[i + 1] = Math.min(255, gg * dyeTint[1]); d[i + 2] = Math.min(255, b * dyeTint[2]); }
      else if (isSkin && tanMul) { d[i] = Math.min(255, r * tanMul[0]); d[i + 1] = Math.min(255, gg * tanMul[1]); d[i + 2] = Math.min(255, b * tanMul[2]); }
    }
    g.putImageData(img, 0, 0);
  }
  // 2.4.39: a guest dress is a real 3D skirt, not just a repaint — a
  // repaint alone can never turn separate legs into a dress shape
  // (Autumn's baked figure wears separate legs; the joint histogram
  // proves it: near-zero verts between the legs at upper-thigh height).
  // Skirts are built with the same buildGarments machinery as hers and
  // skinned to the guest's own skeleton; the bind transform is the same
  // shape for every Tripo model (uniform ~0.49 scale + ~0.49 y-offset),
  // so her BODY-space recipes land in the right place on a guest too.
  function clearGuestGarments(av) {
    for (const m of av._garmentMeshes || []) { m.parent?.remove(m); m.geometry.dispose(); m.material.dispose(); }
    av._garmentMeshes = [];
  }
  async function repaintGuestFigure(av, maskUrl, spec, opts, overlayUrl) {
    const mesh = guestMesh(av);
    if (!mesh || !mesh.material || !mesh.material.map) return false;
    if (!av._origMap) av._origMap = mesh.material.map;
    const token = (av._repaintToken = (av._repaintToken || 0) + 1);
    const finish = (tex) => {
      if (token !== av._repaintToken) { if (tex) tex.dispose(); return false; }
      if (av._repaintedMap && av._repaintedMap !== tex) av._repaintedMap.dispose();
      av._repaintedMap = tex || null;
      mesh.material.map = tex || av._origMap;
      mesh.material.emissiveMap = mesh.material.map;
      mesh.material.color.setRGB(1, 1, 1);
      mesh.material.needsUpdate = true;
      // A dress pick puts a real skirt on the figure; any other pick
      // (or a restore to usual) takes it back off.
      clearGuestGarments(av);
      if (spec && mesh.isSkinnedMesh) { // 2.4.72: garments include her boots/shoes now, so build even without a skirt
        // opts.body is the WEARER's radius profile (Autumn's own, measured
        // from her mesh — a skirt on Aimmianna's profile sat forward of
        // her legs and her thighs poked out). Aimmianna keeps the default.
        try { for (const m of buildGarments(mesh, spec, opts && opts.body)) { mesh.parent.add(m); av._garmentMeshes.push(m); } }
        catch (e) { console.warn("Guest dress unavailable; the repaint still shows.", e); }
      }
      return true;
    };
    if (!spec) return finish(null);
    try {
      const tex = await buildOutfitTexture(av._origMap, spec, maskUrl, overlayUrl || null);
      if (token !== av._repaintToken) { tex.dispose(); return false; }
      tintGuestCanvas(tex.image, opts && opts.dyeTint, opts && opts.tanMul);
      tex.needsUpdate = true;
      return finish(tex);
    } catch (e) {
      console.warn("Guest wardrobe repaint failed; keeping her usual look.", e);
      return finish(null);
    }
  }
  // SUMMER_WARDROBE + SUMMER_WARDROBE_DEFAULT live at module scope now (exported, see top of file).
  const summerWardrobe = { ...SUMMER_WARDROBE_DEFAULT };
  let summerWardrobeApplied = false, summerWardrobeRetryAt = 0, summerWardrobeNoted = false;
  async function applySummerWardrobe() {
    const outfit = SUMMER_WARDROBE.outfit.find((o) => o.id === summerWardrobe.outfit) || SUMMER_WARDROBE.outfit[0];
    const shoes = SUMMER_WARDROBE.shoes.find((o) => o.id === summerWardrobe.shoes);
    const dye = SUMMER_WARDROBE.dye.find((o) => o.id === summerWardrobe.dye) || SUMMER_WARDROBE.dye[0];
    const tan = SUMMER_WARDROBE.tan.find((o) => o.id === summerWardrobe.tan) || SUMMER_WARDROBE.tan[0];
    const extras = (SUMMER_WARDROBE.extras || []).find((o) => o.id === summerWardrobe.extras) || null;
    const spec = {
      top: outfit.top, bottom: outfit.bottom,
      shoes: shoes ? [hexCss(shoes.accent)] : outfit.shoes,
      skirt: outfit.skirt || null,
      // 2.4.49: the outfit's own accessories (choker/bellychain on the
      // lingerie and cami sets) plus the picked extras — the extras pick
      // wins where both name the same piece.
      choker: outfit.choker || null, bellychain: outfit.bellychain || null,
      ...(extras && extras.pieces ? extras.pieces : {})
    };
    summerAura.material.color.setHex(outfit.accent);
    if (summerAvatar && summerAvatar.model) {
      // 2.4.41: her dresses get a real skirt, built on HER OWN profile
      // (SUMMER_BODY) — her baked figure wears a flared dress to mid-
      // thigh, so a skirt on Aimmianna's or Autumn's profile would sit
      // wrong and her baked dress would poke through. Returns whether
      // the repaint landed, so the first-frame apply can retry.
      return await repaintGuestFigure(summerAvatar, "assets/models/summer-mask.png", spec, { dyeTint: dye.tint, tanMul: tan.mul, body: SUMMER_BODY }, "assets/models/corset-overlay-summer.png");
    }
    return false;
  }
  function setSummerWardrobe(kind, id) {
    const list = SUMMER_WARDROBE[kind];
    if (!list || !list.some((o) => o.id === id)) return false;
    summerWardrobe[kind] = id;
    // 2.4.40: an outfit brings its shoes — the outfit's shoesId wins over
    // whatever the shoes slot held, so the figure wears what the
    // description promises (a "red boots" outfit no longer keeps the
    // old white sneakers). A separate shoes pick still sticks until the
    // next outfit pick.
    if (kind === "outfit") {
      const out = SUMMER_WARDROBE.outfit.find((o) => o.id === id);
      if (out?.shoesId && SUMMER_WARDROBE.shoes.some((o) => o.id === out.shoesId)) summerWardrobe.shoes = out.shoesId;
    }
    applySummerWardrobe();
    return true;
  }
  // Autumn's wardrobe (2.4.31): same repaint machinery, her own mask.
  const autumnWardrobe = { ...AUTUMN_WARDROBE_DEFAULT };
  let autumnWardrobeApplied = false, autumnWardrobeRetryAt = 0, autumnWardrobeNoted = false;
  async function applyAutumnWardrobe() {
    const outfit = AUTUMN_WARDROBE.outfit.find((o) => o.id === autumnWardrobe.outfit) || AUTUMN_WARDROBE.outfit[0];
    const shoes = AUTUMN_WARDROBE.shoes.find((o) => o.id === autumnWardrobe.shoes);
    const extras = (AUTUMN_WARDROBE.extras || []).find((o) => o.id === autumnWardrobe.extras) || null;
    const spec = {
      top: outfit.top, bottom: outfit.bottom,
      shoes: shoes ? [hexCss(shoes.accent)] : outfit.shoes,
      skirt: outfit.skirt || null,
      // 2.4.49: the outfit's own accessories plus the picked extras —
      // the extras pick wins where both name the same piece.
      choker: outfit.choker || null, bellychain: outfit.bellychain || null,
      ...(extras && extras.pieces ? extras.pieces : {})
    };
    if (guestAvatar && guestAvatar.model) {
      // 2.4.49: her overlay (hip coverage for swimsuit/lingerie/shorts
      // bottoms, plus the corset lacing and belt marks) is passed now —
      // before this build she had no overlay at all, so her swimsuit
      // bottoms would have had the same missing-bottom bug as
      // Aimmianna's goth_beach.
      return await repaintGuestFigure(guestAvatar, "assets/models/autumn-mask.png", spec, { body: AUTUMN_BODY }, "assets/models/corset-overlay-autumn.png");
    }
    // Her aura stays her lilac purple — it never followed an outfit.
    return false;
  }
  function setAutumnWardrobe(kind, id) {
    const list = AUTUMN_WARDROBE[kind];
    if (!list || !list.some((o) => o.id === id)) return false;
    autumnWardrobe[kind] = id;
    // 2.4.40: an outfit brings its shoes (see setSummerWardrobe).
    if (kind === "outfit") {
      const out = AUTUMN_WARDROBE.outfit.find((o) => o.id === id);
      if (out?.shoesId && AUTUMN_WARDROBE.shoes.some((o) => o.id === out.shoesId)) autumnWardrobe.shoes = out.shoesId;
    }
    applyAutumnWardrobe();
    return true;
  }
  // Tony's wardrobe (2.4.39): same repaint machinery, his own mask.
  // His dresses are none — every outfit is trousers or shorts — so no
  // skirt ever builds for him; the garment path stays for the girls.
  const tonyWardrobe = { ...TONY_WARDROBE_DEFAULT };
  let tonyWardrobeApplied = false, tonyWardrobeRetryAt = 0, tonyWardrobeNoted = false;
  async function applyTonyWardrobe() {
    const outfit = TONY_WARDROBE.outfit.find((o) => o.id === tonyWardrobe.outfit) || TONY_WARDROBE.outfit[0];
    const shoes = TONY_WARDROBE.shoes.find((o) => o.id === tonyWardrobe.shoes);
    const spec = {
      top: outfit.top, bottom: outfit.bottom,
      shoes: shoes ? [hexCss(shoes.accent)] : outfit.shoes
    };
    if (tonyAvatar && tonyAvatar.model) {
      return await repaintGuestFigure(tonyAvatar, "assets/models/tony-mask.png", spec, null);
    }
    // His aura stays ember red — it never followed an outfit.
    return false;
  }
  function setTonyWardrobe(kind, id) {
    const list = TONY_WARDROBE[kind];
    if (!list || !list.some((o) => o.id === id)) return false;
    tonyWardrobe[kind] = id;
    // 2.4.40: an outfit brings its shoes (see setSummerWardrobe) — Red
    // Flannel says "black boots", so he gets his black boots, not the
    // black skates the shoes slot was holding.
    if (kind === "outfit") {
      const out = TONY_WARDROBE.outfit.find((o) => o.id === id);
      if (out?.shoesId && TONY_WARDROBE.shoes.some((o) => o.id === out.shoesId)) tonyWardrobe.shoes = out.shoesId;
    }
    applyTonyWardrobe();
    return true;
  }
  // Summer's sauna (2.4.31): she walks to the bathroom tub herself
  // (her own path — nobody is dragged along) and relaxes there. The
  // app shows the steam status and her line; the tub is the closest
  // thing the apartment has to a sauna room.
  async function summerSauna() {
    const s = SPOTS.tub;
    if (!s || !summerAvatar || !summerAvatar.model) return false;
    await walkGuest("summer", s.x, s.z);
    return true;
  }

  // The private game's figures are attached only while it is being played.
  let life = null, lifePath = [], lifeHeading = 0, lifeArrive = null, lifeView = null;
  function setLifeFigures(figures, spot) {
    if (life) { life.root.visible = false; life.root.removeFromParent(); }
    if (lifeArrive) lifeArrive(false);
    lifeArrive = null; lifePath = []; lifeHeading = 0; life = figures;
    // 2.4.22 — ONE Tony at a time: the shared apartment already has Tony
    // standing in it, and the Life player is a second Tony (a different
    // model file) — opening Apartment Life used to show both at once, and
    // two full-size Tony models in one scene made it lag. While Life runs,
    // the shared Tony steps out of sight; leaving Life brings him back.
    // visible=false also skips his follow/walk tick (guarded on visible
    // at the tick), so he costs nothing while hidden — hiding alone IS
    // the full cover, no extra skip needed. He is only re-shown if his
    // model actually landed; if he is still loading, his load()
    // completion shows him, and suppressVisible stops that mid-Life.
    // (No shared Tony at all when Tony isn't the one logged in here.)
    if (tonyAvatar) {
      tonyAvatar.suppressVisible = !!figures;
      tonyAvatar.group.visible = figures ? false : !!tonyAvatar.model;
    }
    if (life) {
      const s = SPOTS[spot] || SPOTS.living_center;
      life.player.position.set(s.x + .40, 0, Math.min(2.9, s.z + .45));
      life.root.visible = true; scene.add(life.root);
    } else if (lifeView) {
      Object.assign(cam, lifeView); lifeView = null;
    }
  }
  function startLifeView() {
    lifeView = { mode: cam.mode, room: cam.room, zoom: cam.zoom, yaw: cam.yaw, pitch: cam.pitch };
    setFollow();
    const o = life.player.position;
    cam.pos.set(o.x, 3.48, o.z + 4.55); cam.look.set(o.x, .96, o.z - .42);
  }
  function moveLifePlayer(x, z) {
    if (!life || !Number.isFinite(x) || !Number.isFinite(z)) return Promise.resolve(false);
    const outside = z > Z_FRONT;
    x = outside ? THREE.MathUtils.clamp(x, 4.65, 9.3) : THREE.MathUtils.clamp(x, -13.5, 14.5);
    z = outside ? THREE.MathUtils.clamp(z, Z_FRONT + .08, 7.88) : THREE.MathUtils.clamp(z, -3.2, Z_FRONT);
    const pos = life.player.position;
    const fromOutside = pos.z > Z_FRONT;
    const source = roomAt(pos.x, pos.z), dest = roomAt(x, z);
    lifePath = [];
    if (lifeArrive) lifeArrive(false);
    if (outside !== fromOutside) {
      if (!fromOutside && source !== "kitchen") {
        if (pos.z < HALL_Z - .15) lifePath.push(new THREE.Vector3(pos.x, 0, HALL_Z));
        lifePath.push(new THREE.Vector3(7.07, 0, HALL_Z));
      }
      lifePath.push(new THREE.Vector3(7.07, 0, 3.5));
      if (!outside && dest !== "kitchen") {
        lifePath.push(new THREE.Vector3(7.07, 0, HALL_Z));
        lifePath.push(new THREE.Vector3(x, 0, HALL_Z));
      }
    } else if (source !== dest) {
      if (pos.z < HALL_Z - .15) lifePath.push(new THREE.Vector3(pos.x, 0, HALL_Z));
      lifePath.push(new THREE.Vector3(x, 0, Math.max(z, HALL_Z)));
    }
    lifePath.push(new THREE.Vector3(x, 0, z));
    return new Promise((resolve) => { lifeArrive = resolve; });
  }
  function moveLifeToSpot(name) {
    const spot = SPOTS[name];
    return spot ? moveLifePlayer(spot.x + .42, spot.z + .65) : Promise.resolve(false);
  }

  function clampWalkPoint(x, z) {
    x = Math.max(-13.5, Math.min(25.5, x)); // 2.4.79: salon floor included
    // The park floor runs to z 17 and the builder field to z 26.5 — but
    // only inside their x ranges; anywhere else the floor ends at the
    // yard (z 8.0), as before.
    const zMax = (x >= 2 && x <= 12) ? 35.6 : (x >= 12.5 && x <= 19.5) ? 33.2 : 8.0; // 2.4.80: + her garden
    z = Math.max(-2.9, Math.min(zMax, z));
    return { x, z };
  }
  // 2.4.89: floor-aware paths. fy/ty are floor heights (0 or
  // FLOOR2_Y). Crossing floors routes through the hall to the
  // stair bottom, up the stair run (the walk tick lerps y along
  // each segment, so she climbs), across the top landing, and
  // down the upstairs hall. Same-floor upstairs walks use the
  // upstairs hall at FLOOR2_Y. Downstairs behaviour is unchanged.
  const STAIR_BOTTOM = { x: 3.6, z: HALL_Z }, STAIR_TOP = { x: -1.0, z: HALL_Z };
  function planPathFrom(fx, fz, tx, tz, pose, fy = 0, ty = 0) {
    const pts = [];
    const fUp = fy >= FLOOR2_Y - 1.2, tUp = ty >= FLOOR2_Y - 1.2;
    const fY = fUp ? FLOOR2_Y : 0, tY = tUp ? FLOOR2_Y : 0;
    if (fUp !== tUp) {
      if (fz < HALL_Z - 0.2) pts.push(new THREE.Vector3(fx, fY, HALL_Z));
      if (!fUp) {
        pts.push(new THREE.Vector3(STAIR_BOTTOM.x, 0, HALL_Z));
        pts.push(new THREE.Vector3(1.4, FLOOR2_Y * 0.5, HALL_Z));
        pts.push(new THREE.Vector3(STAIR_TOP.x, FLOOR2_Y, HALL_Z));
      } else {
        pts.push(new THREE.Vector3(STAIR_TOP.x, FLOOR2_Y, HALL_Z));
        pts.push(new THREE.Vector3(1.4, FLOOR2_Y * 0.5, HALL_Z));
        pts.push(new THREE.Vector3(STAIR_BOTTOM.x, 0, HALL_Z));
      }
      if (tz < HALL_Z - 0.2 || Math.abs(tx - pts[pts.length - 1].x) > 0.3) pts.push(new THREE.Vector3(tx, tY, HALL_Z));
      pts.push(new THREE.Vector3(tx, tY, tz));
      return pts;
    }
    const sameRoom = roomAt(fx, fz, fY) === roomAt(tx, tz, tY) && Math.abs(fx - tx) < 4.5;
    if (!sameRoom) {
      if (fz < HALL_Z - 0.2) pts.push(new THREE.Vector3(fx, fY, HALL_Z));
      pts.push(new THREE.Vector3(tx, fY, HALL_Z));
    } else if (pose === "sit" || pose === "lie" || pose === "bath") {
      // step out of the couch/bed/tub first
      pts.push(new THREE.Vector3(fx + (pose === "lie" ? 2.2 : 0), fY, Math.max(fz, -1.0) + 0.9));
    }
    pts.push(new THREE.Vector3(tx, tY, tz));
    return pts;
  }
  function planPath(tx, tz, ty = 0) {
    return planPathFrom(her.pos.x, her.pos.z, tx, tz, her.pose, her.pos.y, ty);
  }
  // 2.4.22 — a guest walks their OWN path. The person logged in on
  // this device controls their own avatar: a floor tap on their device
  // sends THEIR avatar here (see app.js onWorldTap). Nobody is dragged
  // along — the tick below only walks a guest down their own path, or
  // beside Aimmianna while they are riding a board with her.
  function walkGuest(who, x, z, y) {
    const g = who === "autumn" ? guest : who === "summer" ? summer : who === "tony" ? tony : null;
    const av = liveGuestAvatar(who);
    if (!g || !av || !av.model) return Promise.resolve(false);
    const p = clampWalkPoint(x, z);
    const ty = (y != null && y >= FLOOR2_Y - 1.2 && p.x >= -14 && p.x < 15 && p.z <= Z_FRONT) ? FLOOR2_Y : 0;
    if (who === "tony") tonyJoinClear(); // 2.4.75: tapping away gets him up
    if (g.arriveCb) g.arriveCb(false);
    g.path = planPathFrom(g.pos.x, g.pos.z, p.x, p.z, null, g.pos.y, ty);
    g.emoteLeft = 0; g.heartPending = false;
    return new Promise((resolve) => { g.arriveCb = resolve; });
  }
  // One step of a guest's own walk — same pace as her (3.2 while anyone
  // is skating, 1.55 otherwise). g.moving says if the guest is still
  // walking when it returns.
  function stepGuestPath(g, dt) {
    if (!g.path.length) { g.moving = false; return; }
    const target = g.path[0];
    const dx = target.x - g.pos.x, dz = target.z - g.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.001) g.heading = Math.atan2(dx, dz);
    const step = her.speed * dt;
    if (d <= step) { g.pos.x = target.x; g.pos.z = target.z; g.pos.y = target.y || 0; g.path.shift(); }
    else { const k = step / d; g.pos.x += dx * k; g.pos.z += dz * k; g.pos.y += ((target.y || 0) - g.pos.y) * k; } // 2.4.89: climb with the segment
    g.moving = g.path.length > 0;
    if (!g.path.length && g.arriveCb) { const cb = g.arriveCb; g.arriveCb = null; cb(true); }
  }
  function goToSpot(name) {
    // 2.4.23 live: on a non-host phone her movement comes from the host
    // — local paths (routines, chat tools, taps) wait instead of
    // fighting the stream. The caller gets a plain false, not a hang.
    if (herRemote) return Promise.resolve(false);
    const s = SPOTS[name]; if (!s) return Promise.resolve(false);
    if (surf.on) surfStop(); // 2.4.79: walking somewhere ends the surf session
    return new Promise((resolve) => {
      if (her.arriveCb) her.arriveCb(false);
      // 2.4.92: a pose override belongs to where she was — leaving
      // clears it, so a bedtime "lie" can never follow her to the
      // vanity after a wardrobe pick. Flows that want a pose at the
      // destination set it right after goToSpot, as they always have.
      setPose(null);
      her.path = planPath(s.x, s.z, spotFloorY(s));
      her.pendingSpot = name; her.arriveCb = resolve;
      if (her.pose === "lie" || her.pose === "bath" || her.pose === "sit") her.pos.y = her.pos.y >= FLOOR2_Y - 1.2 ? FLOOR2_Y : 0;
      her.pose = null;
    });
  }
  function goToPoint(x, z, y) {
    if (herRemote) return Promise.resolve(false); // 2.4.23: host drives her
    const p = clampWalkPoint(x, z);
    x = p.x; z = p.z;
    // 2.4.89: a floor tap carries its height — tapping the
    // upstairs floor walks her up the stairs to it.
    const ty = (y != null && y >= FLOOR2_Y - 1.2 && x >= -14 && x < 15 && z <= Z_FRONT) ? FLOOR2_Y : 0;
    if (her.arriveCb) her.arriveCb(false);
    setPose(null); // 2.4.92: leaving clears the old spot's pose override
    her.path = planPath(x, z, ty); her.pendingSpot = null; her.pose = null;
    return new Promise((resolve) => { her.arriveCb = resolve; });
  }
  function goToRoom(room) {
    const list = ROOM_SPOTS[room]; if (!list) return Promise.resolve(false);
    const main = { bedroom: "bedroom_center", living: "living_center", kitchen: "counter", bathroom: "bath_center", ritual: "ritual_center", yard: "yard_center", park: "park_center", builder: "builder_center", beach: "beach_center", salon: "salon_center", garden: "garden_center", wardrobe_studio: "studio_center", upstairs_lounge: "lounge_center", upstairs_nook: "nook_center", future_room: "future_center" }[room]; // 2.4.22: builder was missing — goToRoom("builder") silently resolved false and she stayed put (hub + panel "Go to the Builder World" both call it).
    return goToSpot(main);
  }
  function placeAt(name) {
    if (herRemote) return; // 2.4.23: host drives her
    const s = SPOTS[name]; if (!s) return;
    setPose(null); // 2.4.92: a teleport never carries the old pose along
    her.pos.set(s.x, spotFloorY(s) + (s.y != null ? s.y : (s.pose === "lie" ? 0.68 : 0)), s.z); her.path = []; her.spot = name; her.pose = s.pose || null; her.room = s.room;
    if (Number.isFinite(s.heading)) her.heading = s.heading;
    avatar.object3d.position.copy(her.pos);
  }

  // 2.4.58 — she wanders on her own. After a quiet dwell (18–48 s)
  // with nothing else driving her, she walks to another plain spot in
  // the SAME room — a real 3D walk (walk clip + her.path, same as a
  // floor tap) — pauses there, and every third wander drifts back to
  // her home spot. Target picking is pure (avatarLife.js): same room
  // only, never a pose spot, indoor targets inside the central z band
  // so she never covers the top buttons or the bottom nav in room view
  // (in follow mode the camera tracks her, so she is centred anyway).
  // Never while the host drives her (herRemote), a routine/pose owns
  // her, she is talking, skating, driving the cart, or in Life view.
  // A tap, a routine, or a chat tool can still send her anywhere at
  // any time — goToSpot/goToPoint replace her.path, and the wander
  // simply waits for the next quiet dwell.
  function stepWander(dt, t) {
    if (!wander.enabled || herRemote || life || crow.on) return; // 2.4.81: crow time is hers
    if (wander.onWander) {
      if (!her.path.length) {
        // She arrived (or the walk was cut short) — pause here a while.
        wander.onWander = false;
        wander.nextAt = t + nextWanderDwell(Math.random);
      }
      return;
    }
    if (her.path.length) return; // already walking somewhere
    if (t < wander.nextAt) return; // still dwelling
    if (poseOverride && Date.now() < poseOverrideUntil) return;
    if (her.pose || her.talking) return; // seated/lying/bathing, or talking
    if (skate.riders.has("aimmianna") || cart.driving) return;
    if (wander.home == null) wander.home = her.spot || "living_center";
    const room = roomAt(her.pos.x, her.pos.z, her.pos.y);
    const target = pickWanderTarget(room, her.spot, wander.home, wander.count, SPOTS, ROOM_SPOTS, ROOMS, Math.random);
    if (!target) { wander.nextAt = t + nextWanderDwell(Math.random); return; }
    wander.count += 1;
    wander.onWander = true;
    if (target.spot) goToSpot(target.spot);
    else goToPoint(target.x, target.z, her.pos.y); // 2.4.89: wander stays on her floor
  }

  /* ------------ camera rig */
  const cam = {
    mode: "follow", room: null, followWho: null, // 2.4.22: null = her; "tony"/"summer"/"autumn" = that guest's avatar
    pos: camera.position.clone(), look: new THREE.Vector3(-1, 1, -1),
    wantPos: new THREE.Vector3(), wantLook: new THREE.Vector3(),
    yaw: 0, pitch: 0, zoom: 1, page: 0.5,
    floor2: false, upVisible: false, // 2.4.90: which floor is viewed / whether the upstairs stands
    viewer: { on: false, turntable: false }, // 2.4.89: full-orbit viewer/photo mode
    gyro: { on: false, x: 0, y: 0, tx: 0, ty: 0, base: null }
  };
  let herFloorHidden = false; // 2.4.90: she is on the faded-out floor (room view of the other floor)
  function viewport() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    return { w, h, aspect: w / h };
  }
  function computeWant() {
    const { aspect } = viewport();
    let head = null, lift = 1.0;
    if (cam.mode === "follow") {
      // 2.4.22: the camera follows whoever this device is controlling —
      // her by default, or the logged-in guest's avatar after a floor
      // tap sends them walking (world.setFollow(who)). A guest who was
      // torn down (logout) falls back to her.
      const followPos = cam.followWho === "autumn" && guestAvatar ? guestAvatar.group.position
        : cam.followWho === "summer" && summerAvatar ? summerAvatar.group.position
        : cam.followWho === "tony" && tonyAvatar ? tonyAvatar.group.position
        : avatar.object3d.position;
      head = life ? life.player.position : followPos;
      // 2.4.89: the follow lift rides her floor height, so the
      // camera looks at her upstairs exactly like downstairs.
      lift = (head.y || 0) + (life || cam.followWho ? 1.0 : her.bodyMode === "lie" ? 0.6 : her.bodyMode === "bath" ? 0.5 : her.bodyMode === "sit" || her.bodyMode === "crossleg" ? 0.7 : 1.0);
    }
    // 2.4.90: all framing + floor decisions live in the pure
    // camWantMath (harness-proven sightlines); this only feeds it
    // the live state and stores which floor is being viewed.
    const m = camWantMath({
      mode: cam.mode, room: cam.room, aspect, fov: camera.fov,
      head: head ? { x: head.x, y: head.y || 0, z: head.z } : null, lift,
      yaw: cam.yaw, pitch: cam.pitch, zoom: cam.zoom, page: cam.page,
      viewerOn: cam.viewer.on, life: !!life
    });
    cam.wantPos.set(m.pos.x, m.pos.y, m.pos.z);
    cam.wantLook.set(m.look.x, m.look.y, m.look.z);
    cam.floor2 = m.floor2; cam.upVisible = m.upVisible;
  }
  function setFollow(who) { cam.mode = "follow"; cam.followWho = who || null; cam.room = null; cam.yaw = 0; cam.pitch = 0; cam.zoom = 1; cam.viewer.on = false; cam.viewer.turntable = false; }
  function setRoomView(room) { if (!ROOMS[room]) return; cam.mode = "room"; cam.room = room; cam.yaw = 0; cam.pitch = 0; cam.zoom = 1; cam.viewer.on = false; cam.viewer.turntable = false; }
  // 2.4.89 — viewer/photo mode (Tony: "rotate all directions...
  // more feature controls"): drag orbits her a full circle, tilt
  // runs floor-to-overhead, pinch/button zoom runs closer and
  // farther, and a turntable slowly spins her for photos. Normal
  // follow/wallpaper behaviour is untouched outside the viewer.
  function setViewer(on) {
    cam.viewer.on = !!on;
    if (on) { cam.mode = "follow"; cam.followWho = null; cam.room = null; }
    else cam.viewer.turntable = false;
    return cam.viewer.on;
  }
  function viewerOrbit(dYaw, dPitch) {
    cam.yaw = ((cam.yaw + (Number(dYaw) || 0)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    if (cam.yaw > Math.PI) cam.yaw -= Math.PI * 2;
    cam.pitch = Math.max(-0.85, Math.min(1.05, cam.pitch + (Number(dPitch) || 0)));
  }
  function viewerZoom(f) { cam.zoom = Math.max(0.35, Math.min(2.2, cam.zoom * (Number(f) || 1))); }
  function viewerReset() { cam.yaw = 0; cam.pitch = 0; cam.zoom = 1; }
  function setTurntable(on) { cam.viewer.turntable = !!on; return cam.viewer.turntable; }
  function getViewer() { return { on: cam.viewer.on, turntable: cam.viewer.turntable, yaw: +cam.yaw.toFixed(3), pitch: +cam.pitch.toFixed(3), zoom: +cam.zoom.toFixed(3) }; }

  /* gyro parallax */
  function onOrient(e) {
    if (e.beta == null || e.gamma == null) return;
    let b = e.beta, g = e.gamma;
    const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    if (ang === 90) { const t = b; b = -g; g = t; } else if (ang === -90 || ang === 270) { const t = b; b = g; g = -t; }
    applyScreenTilt(b, g);
  }
  function applyScreenTilt(b, g) {
    if (!Number.isFinite(b) || !Number.isFinite(g)) return;
    cam.gyro.on = true;
    if (!cam.gyro.base) cam.gyro.base = { b, g };
    // Use the shortest difference when the device tilt wraps at ±180°.
    const delta = (a, prev) => ((a - prev + 540) % 360 + 360) % 360 - 180;
    const db = delta(b, cam.gyro.base.b), dg = delta(g, cam.gyro.base.g);
    // baseline slowly drifts toward how you're holding the phone
    cam.gyro.base.b = delta(cam.gyro.base.b + db * 0.004, 0);
    cam.gyro.base.g = delta(cam.gyro.base.g + dg * 0.004, 0);
    const clamp = (v) => Math.max(-25, Math.min(25, v));
    cam.gyro.tx = clamp(dg * 0.996) / 25;
    cam.gyro.ty = clamp(db * 0.996) / 25;
  }
  async function requestGyro() {
    try {
      if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== "granted") return "denied";
      }
      if (typeof DeviceOrientationEvent === "undefined") return "unsupported";
      window.addEventListener("deviceorientation", onOrient);
      cam.gyro.on = true; cam.gyro.base = null;
      return "granted";
    } catch (e) { return "error"; }
  }

  /* touch drag / pinch / wheel + tap picking */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pointers = new Map();
  let downInfo = null, pinchStart = 0, zoomStart = 1;
  // 2.4.31 — drawing easel: when the Draw panel has easel mode on, a
  // drag on the 3D easel board paints on it instead of orbiting the
  // camera or walking her. app.js registers the painter; it gets the
  // phase ("down" / "move" / "up"), this raycaster, the camera and the
  // pointer in NDC, and returns true only when it actually painted
  // (the ray hit the board). A tap that misses the board still walks
  // her as usual, and the camera still orbits when easel mode is off.
  let easelPaintFn = null, easelActive = false;
  function easelNDC(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 };
  }
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (easelPaintFn && pointers.size === 1) {
      const painted = easelPaintFn("down", ray, camera, easelNDC(e));
      if (painted) { easelActive = true; return; }
    }
    if (pointers.size === 1) downInfo = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, lx: e.clientX, ly: e.clientY };
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchStart = Math.hypot(a.x - b.x, a.y - b.y); zoomStart = cam.zoom; if (downInfo) downInfo.moved = true; }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (easelActive && easelPaintFn) { easelPaintFn("move", ray, camera, easelNDC(e)); return; }
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchStart > 0) cam.zoom = cam.viewer.on ? Math.max(0.35, Math.min(2.2, zoomStart * pinchStart / d)) : Math.max(0.55, Math.min(1.6, zoomStart * pinchStart / d));
      return;
    }
    if (!downInfo) return;
    const dx = e.clientX - downInfo.lx, dy = e.clientY - downInfo.ly;
    downInfo.lx = e.clientX; downInfo.ly = e.clientY;
    if (Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y) > 8) downInfo.moved = true;
    if (downInfo.moved) {
      if (cam.viewer.on) {
        // 2.4.89: viewer drag orbits a full circle and tilts wide.
        viewerOrbit(-dx * 0.007, dy * 0.005);
      } else {
        cam.yaw = Math.max(-0.75, Math.min(0.75, cam.yaw - dx * 0.005));
        cam.pitch = Math.max(-0.2, Math.min(0.45, cam.pitch + dy * 0.004));
      }
    }
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (easelActive) {
      easelActive = false;
      if (easelPaintFn) easelPaintFn("up", ray, camera, null);
      downInfo = null; pinchStart = 0;
      return;
    }
    if (pointers.size === 0 && downInfo) {
      const quick = performance.now() - downInfo.t < 450;
      if (!downInfo.moved && quick) pick(e.clientX, e.clientY);
      downInfo = null; pinchStart = 0;
    }
  };
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", (e) => {
    pointers.delete(e.pointerId); downInfo = null;
    if (easelActive) { easelActive = false; if (easelPaintFn) easelPaintFn("up", ray, camera, null); }
  });
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); cam.zoom = cam.viewer.on ? Math.max(0.35, Math.min(2.2, cam.zoom * (1 + e.deltaY * 0.001))) : Math.max(0.55, Math.min(1.6, cam.zoom * (1 + e.deltaY * 0.001))); }, { passive: false });
  canvas.addEventListener("dblclick", () => { cam.yaw = 0; cam.pitch = 0; cam.zoom = 1; });

  /* 2.4.70 — touch zones: where on her figure a tap landed, as a
     height band on her figure plus how far off-centre it was
     (camera-right). The figure is ~1.81 units tall, feet at
     avatar.object3d.position. Poses change her effective height — the
     same numbers placeAnchors uses for the speech bubble. When she's
     lying down the bands are meaningless, so no zone: the tap stays
     the plain hug cycle. The bands are approximate, not anatomical
     surface tracking: the low band is her hips / lower body, which
     reads as her ass when she's turned around and her hips from the
     front. */
  function zoneAt(point) {
    const feetY = avatar.object3d.position.y;
    const pose = her.bodyMode || her.pose;
    if (pose === "lie") return null;
    const top = pose === "bath" ? avatar.headHeight - 0.55 : pose === "sit" || pose === "crossleg" ? avatar.headHeight - 0.4 : avatar.headHeight;
    if (!top || top <= 0) return null;
    const relY = (point.y - feetY) / top;
    const halfW = (avatar.width || avatar.height * 0.32) / 2;
    const e = camera.matrixWorld.elements; // column 0 is the camera's right in world space
    const dx = point.x - avatar.object3d.position.x, dy = point.y - avatar.object3d.position.y, dz = point.z - avatar.object3d.position.z;
    const relX = (dx * e[0] + dy * e[1] + dz * e[2]) / halfW;
    if (relY >= 0.86) return "cheek";
    if (relY >= 0.62) return Math.abs(relX) > 0.4 ? "shoulder" : "torso";
    if (relY >= 0.30) return "ass";
    if (relY >= 0.0) return "legs";
    return null;
  }
  /* -- end zoneAt (2.4.70) -- */
  function hitAt(cx, cy) {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height || cx < r.left || cy < r.top || cx >= r.right || cy >= r.bottom) return null;
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const avatarPicks = avatar.activePicks || [avatar.pickMesh];
    const fixtures = life ? [...tappables, ...life.yardTaps] : tappables;
    const hits = ray.intersectObjects(avatarPicks, false, ray.intersectObjects(fixtures, false));
    for (const h of hits) {
      const tap = h.object.userData.tap;
      if (!tap) continue;
      // 2.4.90: the raycaster still hits the faded-out upstairs —
      // taps pass through it to the floor actually being viewed,
      // and she can't be tapped through the cutaway either.
      if (h.object.userData.floor2 && (upFade == null || upFade < 0.5)) continue;
      if (tap === "her" && herFloorHidden) continue;
      if (h.object === avatar.pickMesh) {
        // only count her if the hit pixel is actually opaque-ish (crude: middle 70% of the card)
        const u = h.uv; if (u && (u.x < 0.18 || u.x > 0.82)) continue;
      }
      return { tap, point: h.point, zone: tap === "her" ? zoneAt(h.point) : null, index: (h.object.userData.candleIndex != null ? h.object.userData.candleIndex : (h.object.userData.crystalIndex != null ? h.object.userData.crystalIndex : null)), builderId: h.object.userData.builderId || null };
    }
    return null;
  }
  function pick(cx, cy) {
    const hit = hitAt(cx, cy);
    if (hit) onTap(hit.tap, { point: hit.point, x: cx, y: cy, zone: hit.zone, index: hit.index, builderId: hit.builderId });
  }

  /* ------------ anchors (speech bubble, idle fx) follow her head */
  const anchors = [];
  const tmpV = new THREE.Vector3();
  function placeAnchors() {
    if (!anchors.length) return;
    const { w, h } = viewport();
    const o = avatar.object3d.position;
    const hh = her.bodyMode === "lie" ? 0.95 : her.bodyMode === "bath" ? avatar.headHeight - 0.55 : her.bodyMode === "sit" || her.bodyMode === "crossleg" ? avatar.headHeight - 0.4 : avatar.headHeight;
    tmpV.set(o.x, o.y + hh, o.z).project(camera);
    const sx = (tmpV.x * 0.5 + 0.5) * w, sy = (-tmpV.y * 0.5 + 0.5) * h;
    const vis = tmpV.z < 1 && !herFloorHidden; // 2.4.90: no bubble floating over the cutaway
    anchors.forEach((a) => { a.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`; a.style.visibility = vis ? "" : "hidden"; });
  }

  /* ------------ main loop */
  const clock = new THREE.Clock();
  let lastChan = 0, frameAvg = 16, slowFor = 0, running = true, lastRoom = her.room;
  const tmp = new THREE.Vector3();
  const lifeDelta = new THREE.Vector3();
  function resize() {
    const { w, h, aspect } = viewport();
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? 58 : 50;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  let lowPower = false, skipFrame = false;
  function tick() {
    if (!running) return;
    requestAnimationFrame(tick);
    if (lowPower) { skipFrame = !skipFrame; if (skipFrame) return; }
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // adaptive resolution to protect 60fps
    frameAvg = frameAvg * 0.95 + dt * 1000 * 0.05;
    if (!lowPower && frameAvg > 21 && pixelRatio > 1) { slowFor += dt; if (slowFor > 1.5) { pixelRatio = Math.max(1, pixelRatio - 0.25); renderer.setPixelRatio(pixelRatio); resize(); slowFor = 0; } }
    else slowFor = 0;

    // walking
    her.moveDir = 0;
    if (herRemote) {
      // 2.4.23 live: the host phone drives her — glide toward the
      // host's stream with the same followStep as a local walk.
      // Frozen mid-fade (a room jump owns her then).
      const hf = fadeState(her);
      if (hf.dir === 0 && hf.k >= 1) {
        const look = remoteLookahead(herRemotePrev, herRemote);
        const hStep = followStep(her.pos.x, her.pos.z, look.x, look.z, dt, her.speed);
        if (hStep.snapped) { her.pos.x = hStep.x; her.pos.z = hStep.z; }
        else {
          if (hStep.moving) her.heading = Math.atan2(look.x - her.pos.x, look.z - her.pos.z);
          her.pos.x = hStep.x; her.pos.z = hStep.z;
        }
        her.pos.y += (((herRemote && herRemote.y) || 0) - her.pos.y) * Math.min(1, dt * 6); // 2.4.89: host's floor
      }
    } else if (her.path.length) {
      const target = her.path[0];
      tmp.subVectors(target, her.pos);
      const dySeg = tmp.y; tmp.y = 0;
      const d = tmp.length();
      if (d > 0.001) her.heading = Math.atan2(tmp.x, tmp.z);
      const step = her.speed * dt;
      if (d <= step) { her.pos.copy(target); her.path.shift(); }
      else { const k = step / d; tmp.multiplyScalar(k); her.pos.add(tmp); her.pos.y += dySeg * k; } // 2.4.89: y climbs along stair segments
      // screen-space direction for lean
      const camRight = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      her.moveDir = Math.sign(tmp.dot(camRight));
      if (!her.path.length) {
        her.spot = her.pendingSpot || null;
        const s = her.spot && SPOTS[her.spot];
        her.pose = s && s.pose ? s.pose : null;
        // 2.4.85: the spot's measured seat height + facing (was: lie
        // 0.68, everything else 0 — she sank into every seat).
        her.pos.y = (s ? spotFloorY(s) : (her.pos.y >= FLOOR2_Y - 1.2 ? FLOOR2_Y : 0)) + (s && s.y != null ? s.y : (her.pose === "lie" ? 0.68 : 0));
        if (s && Number.isFinite(s.heading)) her.heading = s.heading;
        const cb = her.arriveCb; her.arriveCb = null;
        if (cb) cb(true);
        onArrive(her.spot);
      }
    }
    // 2.4.58: she wanders on her own when nothing else has her.
    stepWander(dt, t);
    stepCrow(dt, t); // 2.4.81: her little crow flies/perches
    // Builder World (2.4.22): driving the Moon Cart owns her position
    // for the frame, and standing on what was built lifts her onto
    // platforms and up ramps — the ground under her feet is the top of
    // the highest shape there. Poses that set their own height (lie,
    // bath, sit on furniture) and skate tricks keep theirs; driving
    // still grounds her, so the cart can climb a ramp too.
    updateCart(dt);
    if ((!her.pose || cart.driving) && !skate.trick && !crow.on && her.pos.y < FLOOR2_Y - 1.2) {
      const gy = builderGroundAt(her.pos.x, her.pos.z) + (cart.driving ? 0.24 : 0); // 2.4.92: seated on the cart seat while driving
      her.pos.y += (gy - her.pos.y) * Math.min(1, dt * 8);
      if (Math.abs(gy - her.pos.y) < 0.005) her.pos.y = gy;
    }
    stepFade(avatar.object3d, her, dt); // 2.4.23: room-jump fade for her
    avatar.object3d.position.copy(her.pos);
    const nowRoom = roomAt(her.pos.x, her.pos.z, her.pos.y);
    if (nowRoom !== lastRoom) { lastRoom = nowRoom; her.room = nowRoom; onRoomChange(nowRoom); }

    // pose resolution — 2.4.92: the spot owns her body, the pose
    // override layers bones on top (resolvePose). A cuddleLie now
    // lies in bed, an "art" at the salon chair keeps her seated,
    // and a stale lie can never lay her on the vanity floor.
    const override = poseOverride && Date.now() < poseOverrideUntil ? poseOverride : null;
    let resolved = resolvePose(her.pose, override, {
      walking: her.path.length > 0,
      skate: skate.riders.has("aimmianna"),
      surf: surf.on,
      stereo: stereoState.on,
      talking: her.talking,
      activity: her.activity
    });
    // 2.4.23 live: on a non-host phone her pose comes from the host —
    // the local pose override, activity and talk flags don't drive her.
    // The host's spot pose still owns her body here.
    if (herRemote) resolved = resolvePose(herRemote.pose || null, herRemote.poseOverride || null, { walking: !!herRemote.mv, activity: "idle" });
    const mode = resolved.boneMode;
    her.mode = mode;
    her.bodyMode = resolved.bodyMode;
    her.boneMode = resolved.boneMode;
    const spotDef = her.spot && SPOTS[her.spot];
    const lamp = roomLights[nowRoom];
    const lit = LAMP_MODES[lamp.mode].i ? 1 : 0.72;
    avatar.update(dt, t, camera, { mode, bodyMode: resolved.bodyMode, recline: spotDef ? spotDef.recline : null, moveDir: her.moveDir, heading: her.heading, brightness: lit, talking: her.talking });

    // Autumn (2.4.13): she idles facing Aimmianna and walks her OWN path
    // when her controller sends her somewhere — she no longer follows
    // Aimmianna around (2.4.22: nobody auto-follows anymore). The ONE
    // exception is riding: on a board with Aimmianna, they ride together
    // beside her, as before.
    if (guestAvatar && guestAvatar.model && guestAvatar.group.visible) {
      stepFade(guestAvatar.group, guest, dt); // 2.4.23: room-jump / join / leave fade
      if (!autumnWardrobeApplied && t >= autumnWardrobeRetryAt) {
        autumnWardrobeApplied = true;
        // 2.4.41: the flag only sticks when the repaint lands — a failed
        // first-frame apply (slow texture, a hiccup) used to fail once
        // silently and leave her in her usual clothes forever. Now it
        // retries every 3s until it lands, and says so once.
        applyAutumnWardrobe().then((ok) => {
          if (!ok) {
            autumnWardrobeApplied = false; autumnWardrobeRetryAt = t + 3;
            if (!autumnWardrobeNoted && window.__aimmiannaNote) { autumnWardrobeNoted = true; window.__aimmiannaNote("Autumn's outfit didn't land on her 3D figure; trying again."); }
          }
        });
      }
      if (skate.riders.has("autumn")) {
        const sideX = Math.cos(her.heading), sideZ = -Math.sin(her.heading);
        guestTmp.set(her.pos.x + sideX * 0.55, 0, her.pos.z + sideZ * 0.55);
        // 2.4.20: smooth follow — followStep() closes the gap proportionally,
        // so she glides beside Aimmianna instead of trailing and snapping.
        const gStep = followStep(guest.pos.x, guest.pos.z, guestTmp.x, guestTmp.z, dt, her.speed);
        if (gStep.moving) guest.heading = Math.atan2(guestTmp.x - guest.pos.x, guestTmp.z - guest.pos.z);
        guest.pos.x = gStep.x; guest.pos.z = gStep.z; guest.moving = gStep.moving;
      } else if (remoteTargets.autumn) {
        // 2.4.23 live: she's online on another phone — glide toward
        // the network target instead of walking her own path.
        stepRemoteGuest("autumn", guest, dt);
      } else {
        stepGuestPath(guest, dt);
      }
      // Builder World (2.4.22): she stands on built shapes too.
      const gGround = guest.pos.y >= FLOOR2_Y - 1.2 ? FLOOR2_Y : builderGroundAt(guest.pos.x, guest.pos.z);
      guest.pos.y += (gGround - guest.pos.y) * Math.min(1, dt * 8);
      if (Math.abs(gGround - guest.pos.y) < 0.005) guest.pos.y = gGround;
      // A walk cancels an emote — she never glides through a hug.
      if (guest.moving) { guest.emoteLeft = 0; guest.heartPending = false; }
      // Emote timing: a hug ends with heart hands; any emote falls back
      // to walk or idle when its clip runs out.
      if (guest.emoteLeft > 0) {
        guest.emoteLeft -= dt;
        if (guest.emoteLeft <= 0) {
          if (guest.heartPending) { guest.heartPending = false; guestEmote("heart_pose"); }
          else guestAvatar.playMotion(guestMotionName(guest));
        }
      } else {
        guestAvatar.playMotion(guestMotionName(guest));
      }
      // Face where she's going; when still, face Aimmianna — or, live,
      // where her phone says she's facing.
      const wantYaw = guest.moving || guest.emoteLeft > 0
        ? guest.heading
        : (remoteTargets.autumn ? remoteTargets.autumn.hd : Math.atan2(her.pos.x - guest.pos.x, her.pos.z - guest.pos.z));
      const dyaw = Math.atan2(Math.sin(wantYaw - guestAvatar.group.rotation.y), Math.cos(wantYaw - guestAvatar.group.rotation.y));
      guestAvatar.group.rotation.y += dyaw * (1 - Math.exp(-dt * 9));
      guestAvatar.group.position.copy(guest.pos);
      syncWalkSpeed(guestAvatar); // 2.4.87: stride timed to the ground
      guestAvatar.update(dt);
    }

    // Summer (2.4.14): same rule as Autumn — her own path, no
    // auto-follow; riding together is the only exception. She has no
    // idle clip, so her idle is a procedural breathing bob — never frozen.
    if (summerAvatar && summerAvatar.model && summerAvatar.group.visible) {
      stepFade(summerAvatar.group, summer, dt); // 2.4.23: room-jump / join / leave fade
      if (!summerWardrobeApplied && t >= summerWardrobeRetryAt) {
        summerWardrobeApplied = true;
        // 2.4.41: same retry as Autumn's (see above) — a failed first
        // apply retries every 3s instead of leaving her stuck.
        applySummerWardrobe().then((ok) => {
          if (!ok) {
            summerWardrobeApplied = false; summerWardrobeRetryAt = t + 3;
            if (!summerWardrobeNoted && window.__aimmiannaNote) { summerWardrobeNoted = true; window.__aimmiannaNote("Summer's outfit didn't land on her 3D figure; trying again."); }
          }
        });
      }
      if (skate.riders.has("summer")) {
        const sSideX = -Math.cos(her.heading), sSideZ = Math.sin(her.heading);
        summerTmp.set(her.pos.x + sSideX * 0.55, 0, her.pos.z + sSideZ * 0.55);
        // 2.4.20: smooth follow — see Autumn's block above.
        const sStep = followStep(summer.pos.x, summer.pos.z, summerTmp.x, summerTmp.z, dt, her.speed);
        if (sStep.moving) summer.heading = Math.atan2(summerTmp.x - summer.pos.x, summerTmp.z - summer.pos.z);
        summer.pos.x = sStep.x; summer.pos.z = sStep.z; summer.moving = sStep.moving;
      } else if (remoteTargets.summer) {
        // 2.4.23 live: she's online on another phone — glide toward
        // the network target instead of walking her own path.
        stepRemoteGuest("summer", summer, dt);
      } else {
        stepGuestPath(summer, dt);
      }
      // Builder World (2.4.22): she stands on built shapes too.
      const sGround = summer.pos.y >= FLOOR2_Y - 1.2 ? FLOOR2_Y : builderGroundAt(summer.pos.x, summer.pos.z);
      summer.pos.y += (sGround - summer.pos.y) * Math.min(1, dt * 8);
      if (Math.abs(sGround - summer.pos.y) < 0.005) summer.pos.y = sGround;
      // A walk cancels an emote — she never glides through a hug.
      if (summer.moving) { summer.emoteLeft = 0; summer.heartPending = false; }
      // Emote timing: a hug ends with heart hands; any emote falls back
      // to walk or idle when its clip runs out.
      if (summer.emoteLeft > 0) {
        summer.emoteLeft -= dt;
        if (summer.emoteLeft <= 0) {
          if (summer.heartPending) { summer.heartPending = false; summerEmote("heart_pose"); }
          else summerAvatar.playMotion(guestMotionName(summer));
        }
      } else {
        summerAvatar.playMotion(guestMotionName(summer));
      }
      // Face where she's going; when still, face Aimmianna — or, live,
      // where her phone says she's facing.
      const sWantYaw = summer.moving || summer.emoteLeft > 0
        ? summer.heading
        : (remoteTargets.summer ? remoteTargets.summer.hd : Math.atan2(her.pos.x - summer.pos.x, her.pos.z - summer.pos.z));
      const sDyaw = Math.atan2(Math.sin(sWantYaw - summerAvatar.group.rotation.y), Math.cos(sWantYaw - summerAvatar.group.rotation.y));
      summerAvatar.group.rotation.y += sDyaw * (1 - Math.exp(-dt * 9));
      // Procedural breathing idle: a gentle rise and fall while she
      // stands still with no clip playing. No bob while walking or
      // emoting — the clip owns the motion then.
      const sBreathing = !summer.moving && summer.emoteLeft <= 0;
      summerAvatar.group.position.set(summer.pos.x, summer.pos.y + (sBreathing ? 0.012 * Math.sin(t * 1.4) : 0), summer.pos.z);
      syncWalkSpeed(summerAvatar); // 2.4.87
      summerAvatar.update(dt);
    }

    // Tony (2.4.15): same rule — his own path, no auto-follow; riding
    // together is the only exception. He has a real idle clip, so no
    // procedural idle is needed here.
    if (tonyAvatar && tonyAvatar.model && tonyAvatar.group.visible) {
      stepFade(tonyAvatar.group, tony, dt); // 2.4.23: room-jump / join / leave fade
      if (!tonyWardrobeApplied && t >= tonyWardrobeRetryAt) {
        tonyWardrobeApplied = true;
        // 2.4.41: same retry as Autumn's (see above) — a failed first
        // apply retries every 3s instead of leaving him stuck.
        applyTonyWardrobe().then((ok) => {
          if (!ok) {
            tonyWardrobeApplied = false; tonyWardrobeRetryAt = t + 3;
            if (!tonyWardrobeNoted && window.__aimmiannaNote) { tonyWardrobeNoted = true; window.__aimmiannaNote("Tony's outfit didn't land on his 3D figure; trying again."); }
          }
        });
      }
      if (skate.riders.has("tony")) {
        const tFwdX = Math.sin(her.heading), tFwdZ = Math.cos(her.heading);
        tonyTmp.set(her.pos.x + tFwdX * 0.55, 0, her.pos.z + tFwdZ * 0.55);
        // 2.4.20: smooth follow — see Autumn's block above.
        const tStep = followStep(tony.pos.x, tony.pos.z, tonyTmp.x, tonyTmp.z, dt, her.speed);
        if (tStep.moving) tony.heading = Math.atan2(tonyTmp.x - tony.pos.x, tonyTmp.z - tony.pos.z);
        tony.pos.x = tStep.x; tony.pos.z = tStep.z; tony.moving = tStep.moving;
      } else if (remoteTargets.tony) {
        // 2.4.23 live: he's online on another phone — glide toward
        // the network target instead of walking his own path.
        stepRemoteGuest("tony", tony, dt);
        // 2.4.75: a shared join (couch, coffee, workout…) shows here
        // too — his phone sends the pose name. The private bed join is
        // never sent (see getTony), so guests never see that one.
        const rp = remoteTargets.tony.pose;
        tonyAvatar.setJoinPose(rp && TONY_POSES[rp] && rp !== "idle" && rp !== "walk" ? rp : null);
      } else {
        stepGuestPath(tony, dt);
      }
      // 2.4.88: the together sequence owns his closing steps once
      // he is near her — step-in, embrace, release.
      const togetherOwns = stepTogether(dt, t);
      // Builder World (2.4.22): he stands on built shapes too. While
      // joined, the seat/bed owns his height instead (below).
      if (!tonyJoin || tonyJoin.phase !== "joined") {
        const tGround = tony.pos.y >= FLOOR2_Y - 1.2 ? FLOOR2_Y : builderGroundAt(tony.pos.x, tony.pos.z);
        tony.pos.y += (tGround - tony.pos.y) * Math.min(1, dt * 8);
        if (Math.abs(tGround - tony.pos.y) < 0.005) tony.pos.y = tGround;
      }
      // A walk cancels an emote — he never glides through a hug.
      if (tony.moving) { tony.emoteLeft = 0; tony.heartPending = false; }
      // Emote timing: a hug ends with heart hands; any emote falls back
      // to walk or idle when its clip runs out.
      if (tony.emoteLeft > 0) {
        tony.emoteLeft -= dt;
        if (tony.emoteLeft <= 0) {
          if (tony.heartPending) { tony.heartPending = false; tonyEmote("heart_pose"); }
          else tonyAvatar.playMotion(guestMotionName(tony));
        }
      } else {
        tonyAvatar.playMotion(guestMotionName(tony));
      }
      // 2.4.75 join weight: eases in once he has arrived and settled,
      // eases out when he gets up, walks off, or an emote clip plays.
      const remoteJoinPose = remoteTargets.tony && tonyAvatar.joinPose ? TONY_POSES[tonyAvatar.joinPose] : null;
      const joinSpec = tonyJoin && tonyJoin.phase === "joined" ? TONY_POSES[tonyJoin.pose] : remoteJoinPose;
      // 2.4.88: during step-in/embrace the sequence forces the wrap
      // pose on — his arms rise with hers instead of waiting on an
      // arrival flag; release eases it back out.
      const seqWrap = togetherSeq && (togetherSeq.phase === "stepin" || togetherSeq.phase === "embrace");
      const joinWant = seqWrap ? 1 : joinSpec && !tony.moving && tony.emoteLeft <= 0 ? 1 : 0;
      tonyAvatar.joinWeight += (joinWant - tonyAvatar.joinWeight) * Math.min(1, dt * 3.2);
      if (Math.abs(joinWant - tonyAvatar.joinWeight) < 0.005) tonyAvatar.joinWeight = joinWant;
      const jw = tonyAvatar.joinWeight;
      // Face where he's going; joined, face the activity (the TV, her
      // across the table, the headboard); when still, face Aimmianna —
      // or, live, where his phone says he's facing.
      const tWantYaw = tonyJoin && tonyJoin.phase === "joined" && !tony.moving
        ? tonyJoin.place.heading
        : tony.moving || tony.emoteLeft > 0
        ? tony.heading
        : (remoteTargets.tony ? remoteTargets.tony.hd : Math.atan2(her.pos.x - tony.pos.x, her.pos.z - tony.pos.z));
      const tDyaw = Math.atan2(Math.sin(tWantYaw - tonyAvatar.group.rotation.y), Math.cos(tWantYaw - tonyAvatar.group.rotation.y));
      tonyAvatar.group.rotation.y += tDyaw * (1 - Math.exp(-dt * 9));
      // Seat/bed height + lay-back tilt ride the join weight, so he
      // settles in and stands back up instead of snapping.
      const joinY = joinSpec
        ? ((tonyJoin && tonyJoin.phase === "joined" && tonyJoin.place.y != null ? tonyJoin.place.y : tony.pos.y) + (joinSpec.yOff || 0))
        : tony.pos.y;
      const bob = joinSpec && joinSpec.bob ? Math.abs(Math.sin(t * 5.2)) * joinSpec.bob * jw : 0;
      tonyAvatar.group.position.set(tony.pos.x, tony.pos.y + (joinY - tony.pos.y) * jw + bob, tony.pos.z);
      tonyAvatar.tilt.rotation.x = joinSpec && joinSpec.tiltX ? joinSpec.tiltX * jw : 0;
      syncWalkSpeed(tonyAvatar); // 2.4.87
      tonyAvatar.update(dt, t);
    }

    // koi drift around the pond
    for (const k of koi) {
      const a = t * k.speed + k.phase;
      k.mesh.position.set(8.2 + Math.cos(a) * k.r, 0.11, 5.9 + Math.sin(a) * k.r * 0.7);
      k.mesh.rotation.y = -a;
    }
    // sakura petals drift down and reset at the top
    // 2.4.24 Light mode: the petals stay still (and hidden) — less to draw.
    if (!lightMode) for (const p of petals) {
      p.mesh.position.y -= p.speed * dt;
      p.mesh.position.x += Math.sin(t * 0.8 + p.phase) * dt * 0.15;
      p.mesh.rotation.z += dt * 0.5;
      if (p.mesh.position.y < 0.05) { p.mesh.position.y = 2.2 + Math.random() * 0.8; p.mesh.position.x = 5 + Math.random() * 5; p.mesh.position.z = 5.2 + Math.random() * 2.8; }
    }
    // bamboo sways, hammock rocks gently
    bambooStalks.forEach((b) => { b.mesh.rotation.z = b.base + Math.sin(t * 0.9 + b.phase) * 0.035; });
    hammockGroup.rotation.z = Math.sin(t * 0.7) * 0.025;
    // incense smoke rises while lit; candle flames flicker — and flare bright
    // for a few seconds after a spell is cast (2.4.8)
    animateSteam(incenseSteam, incenseOn, t, 0.7, 0.4);
    const flaring = performance.now() < castFlareUntil;
    candleMeshes.forEach((m, i) => {
      m.glow.material.opacity = candleState[i].lit ? (flaring ? 0.9 : 0.5) : 0;
      if (candleState[i].lit) m.flame.scale.setScalar(flaring ? 1.5 + Math.sin(t * 14 + i) * 0.25 : 0.9 + Math.sin(t * 11 + i * 2) * 0.15);
    });
    ballGlow.material.opacity = flaring ? 0.6 + Math.sin(t * 6) * 0.3 : 0.3;
    // rain falls over the yard
    if (rainPts.visible) {
      const rp = rainPts.geometry.attributes.position;
      for (let i = 0; i < rp.count; i++) { let y = rp.getY(i) - dt * 5; if (y < 0) y = 5; rp.setY(i, y); }
      rp.needsUpdate = true;
    }
    // sky follows the hour (checked every couple of seconds)
    if (!tick._skyAt || t - tick._skyAt > 2) { tick._skyAt = t; applySky(); }

    if (life) {
      if (lifePath.length) {
        const pos = life.player.position, target = lifePath[0];
        lifeDelta.subVectors(target, pos);
        const dist = lifeDelta.length(), stride = dt * 3.8;
        if (dist > .01) lifeHeading = Math.atan2(lifeDelta.x, lifeDelta.z);
        if (dist <= stride) { pos.copy(target); lifePath.shift(); }
        else pos.addScaledVector(lifeDelta, stride / dist);
        if (!lifePath.length && lifeArrive) { const finish = lifeArrive; lifeArrive = null; finish(true); }
      }
      life.animate(!!lifePath.length, lifeHeading, t);
    }

    // camera
    computeWant();
    const k = 1 - Math.exp(-dt * (cam.mode === "follow" ? 3.2 : 2.4));
    cam.pos.lerp(cam.wantPos, k);
    cam.look.lerp(cam.wantLook, k);
    // 2.4.90: the travelling camera never rides inside the slab
    // band or under her floor, even mid-transition between floors.
    cam.pos.y = clampCamY(cam.pos.y, cam.pos.x, cam.pos.z, cam.upVisible, cam.floor2);
    // 2.4.90: dollhouse cutaway — the upstairs fades out while a
    // downstairs room is viewed, and back in on her floor. The
    // first tick snaps (no slab flash at boot).
    {
      const target = cam.upVisible ? 1 : 0;
      if (upFade == null) upFade = target;
      else { upFade += (target - upFade) * Math.min(1, dt * 4.5); if (Math.abs(target - upFade) < 0.01) upFade = target; }
      upGroup.visible = upFade > 0.02;
      for (const m of upFadeMats) { m.opacity = upFade; m.depthWrite = upFade > 0.98; }
    }
    if (cam.viewer.on && cam.viewer.turntable && !downInfo) viewerOrbit(dt * 0.45, 0); // 2.4.89 turntable
    if (cam.mode === "follow" && !downInfo && !cam.viewer.on) { cam.yaw *= 1 - dt * 0.25; cam.pitch *= 1 - dt * 0.25; }
    // gyro parallax: shift the eye in camera space, keep looking at the same point
    const gk = 1 - Math.exp(-dt * 6);
    cam.gyro.x += (cam.gyro.tx - cam.gyro.x) * gk;
    cam.gyro.y += (cam.gyro.ty - cam.gyro.y) * gk;
    camera.position.copy(cam.pos);
    camera.lookAt(cam.look);
    if (cam.gyro.on) {
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      camera.position.addScaledVector(right, cam.gyro.x * 1.1).addScaledVector(up, -cam.gyro.y * 0.7);
      camera.lookAt(cam.look);
    }
    camera.position.y = clampCamY(camera.position.y, camera.position.x, camera.position.z, cam.upVisible, cam.floor2); // 2.4.90: gyro shift stays out of the slab too

    // devices
    if (ledState.mode === "rainbow") { ledState.hue = (ledState.hue + dt * 0.08) % 1; ledMat.color.setHSL(ledState.hue, 0.9, 0.55); ledGlows.forEach((g, i) => g.material.color.setHSL((ledState.hue + i * 0.06) % 1, 0.9, 0.55)); }
    const hue = (t * 0.07) % 1;
    rgbPanel.material.color.setHSL(hue, 0.95, 0.55); fanMat.color.setHSL((hue + 0.3) % 1, 0.95, 0.6);
    pcGlow.material.color.setHSL(hue, 0.95, 0.55); kbGlow.material.color.setHSL((hue + 0.5) % 1, 0.9, 0.55);
    fans.forEach((f, i) => { f.rotation.x = t * (i ? 3 : -3); });
    flame.scale.setScalar(0.3 + Math.sin(t * 13) * 0.02 + Math.sin(t * 7) * 0.02);
    if (tvState.on) {
      if (!tvState.video && t - lastChan > 1 / 15) { lastChan = t; drawChannel(t); }
      tvGlow.material.opacity = 0.32 + Math.sin(t * 3.1) * 0.06;
    }
    // stereo level → cones + glows
    const lvl = stereoState.on ? (stereoState.levelFn ? stereoState.levelFn() : (Math.abs(Math.sin(t * 4.6)) * 0.7)) : 0;
    stereoState.level += (lvl - stereoState.level) * 0.35;
    cones.forEach((c) => c.scale.setScalar(1 + stereoState.level * 0.18));
    coneMat.color.setHSL(0.9, 0.8, 0.12 + stereoState.level * 0.45);
    stereoGlows.forEach((g) => { g.material.opacity = stereoState.on ? 0.2 + stereoState.level * 0.6 : 0; g.material.color.setHSL((0.9 + t * 0.05) % 1, 0.9, 0.55); });
    // phone notification glow
    if (phoneState.count > 0) {
      const p = 0.5 + Math.sin(t * 4) * 0.5;
      phoneScreenMat.color.setHSL(0.9, 0.85, 0.35 + p * 0.25);
      phoneGlow.material.opacity = 0.35 + p * 0.45;
      badge.position.y = 1.0 + Math.sin(t * 3) * 0.04;
    } else { phoneScreenMat.color.set(0x150f1d); phoneGlow.material.opacity = 0; }
    // bath
    if (bathState.on) {
      const dm = new THREE.Matrix4(); const q = new THREE.Quaternion(); const sc3 = new THREE.Vector3(); const p3 = new THREE.Vector3();
      for (let i = 0; i < BUBBLES; i++) {
        const b = bubbleSeeds[i]; const s = b.s * (1 + Math.sin(t * 2 + b.p) * 0.12);
        p3.set(b.x, 0.66 + Math.sin(t * 1.5 + b.p) * 0.02, b.z); sc3.set(s, s * 0.8, s);
        dm.compose(p3, q, sc3); bubbles.setMatrixAt(i, dm);
      }
      bubbles.instanceMatrix.needsUpdate = true;
    }
    animateSteam(tubSteam, bathState.on, t, 1.6, 0.42);
    const brewing = performance.now() < brewState.until;
    animateSteam(coffeeSteam, brewing || performance.now() < brewState.until + 6000, t, 0.7, 0.5);
    if (brewing) {
      const f = (performance.now() - brewState.start) / (brewState.until - brewState.start);
      brewState.level = 0.05 + f * 0.85;
      cmLightMat.color.set(0xff3020); cmGlow.material.opacity = 0.35 + Math.sin(t * 8) * 0.1;
    } else { cmLightMat.color.set(brewState.level > 0.5 ? 0x30ff70 : 0x331010); cmGlow.material.opacity = 0; }
    brew.scale.y = brewState.level; brew.position.y = 0.965 + brewState.level * 0.1;
    if (performance.now() < mwState.until) { mwDoorMat.color.setRGB(1, 0.75 + Math.sin(t * 20) * 0.05, 0.35); } else mwDoorMat.color.set(0x0b0a10);

    // Skate tricks (2.4.20) run last, after walking and following, so a
    // trick owns the rider's position for its duration.
    updateSkate();
    updateSurf(t); // 2.4.79: waves + surfing own the surfers
    stepWallAlbum(dt); // 2.4.89: wall album 3D expand animation

    // 2.4.90: nobody floats on the faded-out floor. Anyone standing
    // upstairs while the camera views downstairs steps out of the
    // render for that frame only (their walks and fades keep
    // ticking untouched), and steps back the moment their floor
    // is viewed again.
    herFloorHidden = upFade < 0.5 && her.pos.y >= FLOOR2_Y - 1.2 && cam.mode !== "follow";
    const floorHiddenNow = [];
    const hideOnFadedFloor = (obj, posY) => { if (obj && obj.visible && upFade < 0.5 && posY >= FLOOR2_Y - 1.2) { obj.visible = false; floorHiddenNow.push(obj); } };
    if (herFloorHidden) { hideOnFadedFloor(avatar.object3d, her.pos.y); if (crow.group) hideOnFadedFloor(crow.group, crow.group.position.y); }
    if (guestAvatar && cam.followWho !== "autumn") hideOnFadedFloor(guestAvatar.group, guest.pos.y);
    if (summerAvatar && cam.followWho !== "summer") hideOnFadedFloor(summerAvatar.group, summer.pos.y);
    if (tonyAvatar && cam.followWho !== "tony") hideOnFadedFloor(tonyAvatar.group, tony.pos.y);
    renderer.render(scene, camera);
    for (const obj of floorHiddenNow) obj.visible = obj === (tonyAvatar && tonyAvatar.group) ? (!tonyAvatar.suppressVisible && !!tonyAvatar.model) : true;
    placeAnchors();
  }
  function animateSteam(arr, on, t, rise, op) {
    arr.forEach((s) => {
      const u = s.userData;
      const ph = (t * 0.25 + u.p) % 1;
      s.position.set(u.x + Math.sin(t + u.p * 9) * 0.08, u.y + ph * rise, u.z);
      const target = on ? Math.sin(ph * Math.PI) * op : 0;
      s.material.opacity += (target - s.material.opacity) * 0.08;
      s.scale.setScalar(u.size * (0.6 + ph));
      s.visible = s.material.opacity > 0.01;
    });
  }
  const phoneState = { count: 0 };
  const mwState = { until: 0 };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) running = false;
    else if (!running) { running = true; clock.getDelta(); tick(); }
  });
  // 2.4.24 Light mode: apply the saved per-device setting from the
  // start (auras + petals off, guests never built) — edge smoothing
  // was already decided when the renderer was made above.
  setLightMode(lightMode);
  tick();

  /* ------------ public API */
  return {
    THREE, scene, camera, renderer,
    // 2.4.31: drawing easel — app.js registers a painter here (see the
    // pointer handlers above). Pass null to turn it off.
    setEaselPaint: (fn) => { easelPaintFn = fn || null; },
    hitsAimmiannaAt(x, y) {
      if (!(x >= 0 && x < 1 && y >= 0 && y < 1)) return false;
      const hit = hitAt(x * window.innerWidth, y * window.innerHeight);
      return !!hit && hit.tap === "her";
    },
    setLook: (cv) => avatar.setLook(cv),
    setModelEnabled: (enabled) => avatar.setModelEnabled?.(enabled),
    // 2.4.92: wearing an outfit changes her clothes and nothing
    // else — never her pose, her spot, her height or her heading.
    // The snapshot/restore makes that a guarantee at this boundary
    // even if a future outfit pass reaches for her body state.
    setModelOutfit: (name, stage) => {
      const snap = { pose: her.pose, spot: her.spot, x: her.pos.x, y: her.pos.y, z: her.pos.z, heading: her.heading, override: poseOverride, overrideUntil: poseOverrideUntil };
      avatar.setOutfit?.(name, stage);
      her.pose = snap.pose; her.spot = snap.spot;
      her.pos.set(snap.x, snap.y, snap.z); her.heading = snap.heading;
      poseOverride = snap.override; poseOverrideUntil = snap.overrideUntil;
      avatar.object3d.position.copy(her.pos);
    },
    setModelLook: (look) => avatar.setLook?.(look),
    setModelWeapon: (name, level) => avatar.setWeapon?.(name, level),
    setModelGear: (setId) => avatar.setGear?.(setId), // 2.4.89: equipped epic armor on her figure
    setModelProp: (propId) => avatar.setProp?.(propId), // 2.4.89: pose-assignment hand prop
    setLifeIntensity: (v) => { avatar.lifeIntensity = Math.max(0, Math.min(2, Number(v) || 0)); },
    setAlbumPhotos, expandWallAlbum, // 2.4.89: wall photo album
    setWings: (s) => avatar.setWings?.(s),
    setHalo: (s) => avatar.setHalo?.(s),
    setAccessories: (p) => avatar.setAccessories?.(p),
    setNails: (n) => avatar.setNails?.(n),
    wingStyles: () => WING_STYLES,
    haloStyles: () => HALO_STYLES,
    get modelLook() { return { outfit: avatar.outfitApplied || "original", weapon: avatar.weaponApplied || "none", pieces: (avatar.garmentMeshes || []).length + (avatar.weaponMeshes || []).length, shown: avatar.representation }; },
    getModelOutfit: () => avatar.outfitApplied || "original",
    enterLife: (figures) => { if (life) return; setLifeFigures(figures, "living_center"); startLifeView(); },
    leaveLife: () => setLifeFigures(null),
    isLifeActive: () => !!life, // 2.4.22: true while Apartment Life runs (shared Tony hidden meanwhile)
    // 2.4.22 — login-gated guests: rebuild the guest set when the login
    // changes, send one guest walking on their own path, and say who
    // the camera is following (her by default).
    setLoggedIn, walkGuest, getFollowed: () => cam.followWho || "aimmianna",
    // 2.4.23 — live together: remote targets + presence for guests
    // online on other phones, and her remote position from the host.
    // setRemotePresent builds/frees a guest's avatar as they join or
    // leave the live session; setRemoteTarget glides them; setLiveHer
    // drives Aimmianna from the host (null = local control again).
    setRemoteTarget, setRemotePresent, setLiveHer,
    getRemotePresent: () => ({ ...remotePresent }),
    getLiveHer: () => herRemote ? { ...herRemote } : null,
    // 2.4.23: room lookup for the live position stream.
    roomAt,
    moveLifePlayer, moveLifeToSpot,
    getAvatarRepresentation: () => avatar.representation || "portrait",
    getAvatarMotion: () => avatar.motionState || null,
    goToSpot, goToPoint, goToRoom, placeAt,
    // 2.4.23: pos + heading join getHer so the host phone can send her
    // live position (her-pos) to the room.
    getHer: () => ({ room: roomAt(her.pos.x, her.pos.z, her.pos.y), spot: her.spot, walking: her.path.length > 0, pose: her.pose, bodyMode: her.bodyMode || bodyModeOf(her.pose), mode: crow.on ? "crow" : (her.mode || "idle"), crow: crow.on, poseOverride: poseOverride && Date.now() < poseOverrideUntil ? poseOverride : null, pos: { x: +her.pos.x.toFixed(2), y: +her.pos.y.toFixed(2), z: +her.pos.z.toFixed(2) }, heading: +her.heading.toFixed(2) }),
    setPose, clearPose: () => setPose(null),
    // Autumn, the first guest avatar (2.4.13): lives in the shared
    // apartment only. guestEmote plays one of her clips (hug, heart_pose,
    // greet_02, wave_goodbye_02, ...); getGuest reports her live state.
    // 2.4.22: guests arrive lazily, one at a time after the room opens
    // (loadGuestsSequentially) — getGuests reports who is here yet.
    guestEmote, loadGuests: loadGuestsSequentially, getGuests,
    getGuest: () => ({ ready: !!(guestAvatar && guestAvatar.model), failed: !!(guestAvatar && guestAvatar.modelFailed), mode: (guestAvatar && guestAvatar.motion) || null, moving: guest.moving, pos: { x: +guest.pos.x.toFixed(2), y: +guest.pos.y.toFixed(2), z: +guest.pos.z.toFixed(2) }, heading: +guest.heading.toFixed(2) }),
    // Summer, the second guest avatar (2.4.14): same shared-side-only
    // rules as Autumn, 1.78 units (5'5", the anchor of the 2.4.17 balance).
    // Her idle is procedural (no idle clip in her file); greet_04 is
    // her hello wave. setSummerWardrobe / getSummerWardrobe run her
    // goth emo princess wardrobe — outfits, shoes, makeup, hairstyles,
    // hair dye — shared side only, no private wiring of any kind.
    summerEmote,
    getSummer: () => ({ ready: !!(summerAvatar && summerAvatar.model), failed: !!(summerAvatar && summerAvatar.modelFailed), mode: (summerAvatar && summerAvatar.motion) || null, moving: summer.moving, pos: { x: +summer.pos.x.toFixed(2), y: +summer.pos.y.toFixed(2), z: +summer.pos.z.toFixed(2) }, heading: +summer.heading.toFixed(2) }),
    setSummerWardrobe,
    getSummerWardrobe: () => ({ picks: { ...summerWardrobe }, catalogue: SUMMER_WARDROBE }),
    summerSauna,
    // Autumn's wardrobe (2.4.31): same deal as Summer's — her own
    // catalogue, her own mask, picks saved per device.
    setAutumnWardrobe,
    getAutumnWardrobe: () => ({ picks: { ...autumnWardrobe }, catalogue: AUTUMN_WARDROBE }),
    // Tony's wardrobe (2.4.39): same deal as Autumn's — his own
    // catalogue, his own mask, picks saved per device.
    setTonyWardrobe,
    getTonyWardrobe: () => ({ picks: { ...tonyWardrobe }, catalogue: TONY_WARDROBE }),
    // Aura circles (2.4.19): one glow disc under each of the four
    // shared-apartment figures, always on. Summer's colour follows her
    // outfit pick; the others are fixed signature colours.
    getAuraCircles: () => ({
      aimmianna: { color: aimmiannaAura.material.color.getHex(), visible: aimmiannaAura.visible },
      // 2.4.22: a guest's disc only shows when that guest is actually here
      autumn: { color: autumnAura.material.color.getHex(), visible: !!guestAvatar && autumnAura.visible },
      summer: { color: summerAura.material.color.getHex(), visible: !!summerAvatar && summerAura.visible },
      tony: { color: tonyAura.material.color.getHex(), visible: !!tonyAvatar && tonyAura.visible },
    }),
    // Tony, his own figure in the shared apartment (2.4.15): same
    // shared-side-only rules as the guests, 1.92 units (5'10", tallest of
    // the four in the 2.4.17 balance). His private Game Mode figure (life-figures.js, the
    // older Tony_0_vvq4.glb) is untouched — this slot is the shared side
    // only. greet_01 is his hello wave; his file has a real idle clip,
    // so no procedural idle is needed here.
    tonyEmote,
    // 2.4.75: mode carries a shared join pose to the live room so
    // Summer/Autumn see him sitting with her — but a private (bed)
    // join reports plain idle: guests never see his avatar doing that.
    getTony: () => ({ ready: !!(tonyAvatar && tonyAvatar.model), failed: !!(tonyAvatar && tonyAvatar.modelFailed),
      mode: tonyJoin && tonyJoin.phase === "joined" && !tonyJoin.private ? tonyJoin.pose : ((tonyAvatar && tonyAvatar.motion) || null),
      moving: tony.moving, pos: { x: +tony.pos.x.toFixed(2), y: +tony.pos.y.toFixed(2), z: +tony.pos.z.toFixed(2) }, heading: +tony.heading.toFixed(2),
      join: getTonyJoin() }),
    tonyJoinAt, tonyLeaveJoin, getTonyJoin, togetherPose,
    // 2.4.79: surfing session at the beach (she always surfs; Tony
    // joins on his own board when withTony).
    surfStart, surfStop, getSurf,
    // 2.4.81: her little crow — she flies/perches, then turns back.
    crowStart, crowStop, getCrow: () => ({ on: crow.on }),
    // Skate park (2.4.20): skateStart rides (Aimmianna always rides
    // along), skateTrick pops ollie / kickflip / grind / air, skateSetGear
    // applies the saved board or skates design, getSkate reports the
    // session. Riders: "tony", "aimmianna", "autumn", "summer".
    skateStart, skateStop, skatePick, skateTrick, skateSetGear, getSkate,
    // 2.4.25: which of her model files actually loaded — the app says so
    // plainly on screen when it is not the squeezed one. rigged is false
    // on the stiff stand-in; source is null while it is still loading.
    getAimmiannaModel: () => ({ rigged: !!avatar.rigged, source: avatar.modelSource || null }),
    // 2.4.44: live 3D outfit state — what she was asked to wear, what
    // actually landed, whether the repaint failed and why. The wardrobe
    // status line and Settings read this; before this it existed only
    // inside the avatar and was never shown anywhere.
    getAimmiannaOutfit: () => avatar.outfitState,
    // Builder World (2.4.22): shapes are plain specs; the panel owns
    // the approval gate (her builds ask her first) and the saves — the
    // world just builds, moves and stands on them. builderGroundAt is
    // the top of the highest shape under a point, 0 on open ground.
    builderAdd, builderUpdate, builderRemove, builderSetShapes, builderGet,
    builderSelect, builderSetPlacing, builderGroundAt, builderDrive, getBuilder,
    setActivity: (a) => { her.activity = a; },
    setTalking: (on) => { her.talking = !!on; },
    // 2.4.58: autonomous wandering on/off (on by default; app.js can
    // wire it to a setting later). Turning it off never stops a walk
    // already in progress — it just stops new ones from starting.
    setWander: (on) => { wander.enabled = !!on; },
    getWander: () => ({ enabled: wander.enabled, onWander: wander.onWander, count: wander.count, home: wander.home }),
    setFollow, setRoomView,
    setViewer, viewerOrbit, viewerZoom, viewerReset, setTurntable, getViewer, // 2.4.89 viewer/photo controls
    getCameraMode: () => (cam.mode === "follow" ? "follow" : cam.room),
    getViewFloor: () => ({ floor2: !!cam.floor2, upVisible: !!cam.upVisible, upFade: upFade == null ? null : +upFade.toFixed(2) }), // 2.4.90: two-floor cutaway state
    requestGyro, applyScreenTilt, gyroOn: () => cam.gyro.on,
    gyroOff() { window.removeEventListener("deviceorientation", onOrient); cam.gyro.on = false; cam.gyro.base = null; cam.gyro.tx = 0; cam.gyro.ty = 0; },
    setPageOffset(x) { cam.page = Math.max(0, Math.min(1, Number(x) || 0.5)); },
    setLowPower(on) { lowPower = !!on; pixelRatio = on ? 1 : Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(pixelRatio); resize(); },
    // 2.4.24 Light mode — see setLightMode above. Edge smoothing
    // (antialias) is set when the renderer is made, so flipping this
    // on only takes that part effect after a close + reopen.
    setLightMode,
    setAnchors: (els) => { anchors.length = 0; els.forEach((e) => anchors.push(e)); },
    lamp(room, action) {
      const ids = room === "all" ? ROOM_ORDER : [room];
      ids.forEach((id) => {
        const r = roomLights[id]; if (!r) return;
        if (action === "off") r.mode = 0;
        else if (action === "on") r.mode = r.mode || 1;
        else if (action === "warm") r.mode = 1;
        else if (action === "purple") r.mode = 2;
        else if (action === "red") r.mode = 3;
        else r.mode = (r.mode + 1) % LAMP_MODES.length;
        applyLamp(id);
      });
      return LAMP_MODES[roomLights[ids[0]].mode].name;
    },
    lampMode: (room) => LAMP_MODES[roomLights[room].mode].name,
    led(mode) {
      if (mode && LED_COLORS[mode] != null) ledState.mode = mode;
      else ledState.mode = LED_ORDER[(LED_ORDER.indexOf(ledState.mode) + 1) % LED_ORDER.length];
      applyLED(); return ledState.mode;
    },
    ledMode: () => ledState.mode,
    tv(on, videoEl) {
      tvState.on = !!on;
      if (!on) { tvScreen.material = tvOffMat; tvGlow.material.opacity = 0; return; }
      if (videoEl && videoEl.src) {
        if (!tvVideoTex || tvVideoTex.image !== videoEl) {
          if (tvVideoTex) tvVideoTex.dispose();
          tvVideoTex = new THREE.VideoTexture(videoEl); tvVideoTex.colorSpace = THREE.SRGBColorSpace;
          tvVideoMat = new THREE.MeshBasicMaterial({ map: tvVideoTex });
        }
        tvState.video = videoEl; tvScreen.material = tvVideoMat;
      } else { tvState.video = null; drawChannel(0); tvScreen.material = tvChanMat; }
    },
    tvOn: () => tvState.on,
    stereo(on, levelFn) { stereoState.on = !!on; stereoState.levelFn = levelFn || null; },
    stereoOn: () => stereoState.on,
    bath(on) { bathState.on = !!on; bubbles.visible = !!on; waterMat.color.set(on ? 0x8ab8e0 : 0x5aa0d0); },
    bathOn: () => bathState.on,
    brewCoffee(ms) { const now = performance.now(); brewState.start = now; brewState.until = now + (ms || 5000); brewState.level = 0.05; },
    microwave(ms) { mwState.until = performance.now() + (ms || 3000); },
    setPhoneBadge(n) {
      phoneState.count = n;
      badge.visible = n > 0;
      const g = badgeCanvas.getContext("2d"); g.clearRect(0, 0, 64, 64);
      if (n > 0) { g.fillStyle = "#e74c3c"; g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 4; g.stroke(); g.fillStyle = "#fff"; g.font = "700 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n > 9 ? "9+" : String(n), 32, 34); }
      badgeTex.needsUpdate = true;
    },
    // Ritual room FX (2.4.7): fx = { candles: [{lit, burn}...], incense: bool }
    // 2.4.8 adds: herbs {sage, lavender, rosemary, mint} (bowl fill levels)
    // and flare (ms — candle flare + crystal ball glow after a cast).
    ritualFx(fx) {
      if (!fx) return { candles: candleState.map((c) => ({ ...c })), incense: incenseOn };
      if (Array.isArray(fx.candles)) fx.candles.forEach((c, i) => { if (!candleState[i]) return; if (c.lit != null) candleState[i].lit = !!c.lit; if (c.burn != null) candleState[i].burn = Math.max(0, Math.min(100, c.burn)); });
      if (fx.incense != null) incenseOn = !!fx.incense;
      if (fx.herbs) { const order = ["sage", "lavender", "rosemary", "mint"]; order.forEach((h, i) => { const f = bowlFills[i]; if (!f) return; const n = Math.max(0, Math.min(9, fx.herbs[h] || 0)); f.visible = n > 0; f.scale.y = 0.15 + 0.85 * (n / 9); }); }
      if (fx.flare) castFlareUntil = performance.now() + fx.flare;
      applyRitualFx();
      return { candles: candleState.map((c) => ({ ...c })), incense: incenseOn };
    },
    // Yard weather (2.4.7): "auto" (time of day), "clear", "cloudy", "rain"
    setWeather(mode) { if (["auto", "clear", "cloudy", "rain"].indexOf(mode) === -1) mode = "auto"; weatherState.mode = mode; applySky(); return weatherState.mode; },
    getWeather: () => weatherState.mode,
    setLatitude(lat) { weatherState.lat = lat; applySky(); return weatherState.lat; },
    getLatitude: () => weatherState.lat || 0,
    resize
  };
}
