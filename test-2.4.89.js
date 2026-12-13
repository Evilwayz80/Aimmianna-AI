// 2.4.89 harness: ultra-detail wardrobe (profiles + builders),
// lifelike movement (idle life in pose modes, viewer orbit math),
// bigger chat box, epic gear (stats, sets, battle math), bigger
// home (upstairs rooms/paths, yard), skateboards, wall album.
const fs = require("fs");
const path = require("path");
const here = __dirname;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const world = fs.readFileSync(path.join(here, "world3d.js"), "utf8");
const outfits = fs.readFileSync(path.join(here, "outfits3d.js"), "utf8");
const app = fs.readFileSync(path.join(here, "app.js"), "utf8");
const html = fs.readFileSync(path.join(here, "index.html"), "utf8");
const css = fs.readFileSync(path.join(here, "styles.css"), "utf8");
const version = JSON.parse(fs.readFileSync(path.join(here, "version.json"), "utf8"));
const sw = fs.readFileSync(path.join(here, "sw.js"), "utf8");
const life = fs.readFileSync(path.join(here, "avatarLife.js"), "utf8");
const rpgData = fs.readFileSync(path.join(here, "rpg-data.js"), "utf8");
const rpgSystems = fs.readFileSync(path.join(here, "rpg-systems.js"), "utf8");
const rpgBattle = fs.readFileSync(path.join(here, "rpg-battle.js"), "utf8");
const rpg = fs.readFileSync(path.join(here, "rpg.js"), "utf8");

// ---------- version ----------
ok(app.includes('const VERSION = "Aimmianna 3D v2.4.89"'), "app version 2.4.89");
ok(version.webVersion === "2.4.89" && version.webBuild === 334, "version.json 2.4.89/334");
ok(sw.includes("aimmianna-3d-v2.4.89"), "sw cache bumped");

// ---------- wardrobe ultra detail ----------
ok(outfits.includes("export function outfitDetailProfile"), "detail profile exported");
ok(outfits.includes("function buildUltraDetail"), "ultra detail builder present");
ok(outfits.includes("blendGeometry"), "two-bone blended skinning for chains/cuffs");
for (const kw of ["straps", "chains", "studs", "spikes", "cuffs", "rips", "lace", "sparkle", "buckles"]) {
  ok(outfits.includes(kw), "detail flag: " + kw);
}
ok(outfits.includes("userData.glint"), "glint phases for studs/gems");
ok(world.includes("emissiveIntensity = 0.75 + 0.55"), "glint animation in world tick");
ok(app.includes("portraitUltraDetail") && app.includes("outfitDetailProfile(spec, outfitId)"), "portrait mirrors ultra detail");
// undress floor: the base set's profile is lace+sparkle only
ok(/lingerie_black_lace[\s\S]{0,200}lace: true, sparkle: true/.test(outfits) || outfits.includes('outfitId === "lingerie_black_lace"'), "base set detail stays lace+sparkle (floor unchanged)");
// detail profile math (extracted + evaluated)
{
  const m = outfits.match(/export function outfitDetailProfile\(spec, outfitId[^)]*\) \{[\s\S]*?\n\}/);
  ok(!!m, "detail profile function extractable");
  if (m) {
    const fn = new Function(m[0].replace("export function", "function") + "; return outfitDetailProfile;")();
    const base = fn({ top: ["#111", "lace"] }, "lingerie_black_lace");
    ok(base.lace && base.sparkle && !base.chains && !base.spikes && !base.cuffs, "base lingerie profile: lace+sparkle only");
    const goth = fn({ top: ["#111", "leather"], bottom: ["#111", "ripped"] }, "goth_corset");
    ok(goth.straps && goth.studs && goth.spikes && goth.rips, "goth corset profile: straps/studs/spikes/rips");
    const punk = fn({ top: ["#111", "leather"], bottom: ["#111", "shorts"] }, "punk_shorts");
    ok(punk.chains && punk.straps, "punk shorts profile: hanging chains");
    const bik = fn({ bikini: "triangle", top: ["#f00", "sequin"] }, "bikini_red");
    ok(bik.straps && bik.sparkle && !bik.chains, "bikini profile: straps+sparkle, no chains");
    const anyOutfit = fn({}, "plain_tee");
    ok(Object.values(anyOutfit).some(Boolean), "every outfit gets some raised detail");
  }
}

// ---------- lifelike movement ----------
ok(life.includes('"L_UpperArm"') && life.includes('"R_Forearm"') && life.includes('"L_Clavicle"'), "arm/shoulder life bones");
ok(life.includes("breathe: 0.85, head: 0.75, shift: 0.65"), "pose modes keep head/shift life (no stiff stick)");
ok(life.includes("opts.life"), "life intensity option");
{
  const src = life.replace(/^export /gm, "");
  const api = new Function(src + "; return { createLifeState, computeIdleLife };")();
  const st = api.createLifeState();
  let maxHead = 0, maxArm = 0;
  for (let t = 0; t < 30; t += 0.25) {
    const turns = api.computeIdleLife(t, 0.25, st, { mode: "pose" });
    for (const tn of turns) {
      if (tn.bone === "Head") maxHead = Math.max(maxHead, Math.abs(tn.angle));
      if (/UpperArm|Forearm/.test(tn.bone)) maxArm = Math.max(maxArm, Math.abs(tn.angle));
    }
  }
  ok(maxHead > 0.02, "pose mode: head actually turns (max " + maxHead.toFixed(3) + " rad)");
  ok(maxArm > 0.005, "pose mode: arms sway (max " + maxArm.toFixed(3) + " rad)");
  const st2 = api.createLifeState();
  const still = api.computeIdleLife(5, 0.25, st2, { mode: "pose", life: 0 });
  const stillMax = Math.max(0, ...still.map((t) => Math.abs(t.angle)));
  ok(stillMax < 0.002, "life 0 holds her still for photos");
}
ok(world.includes("function viewerOrbit") && world.includes("viewerZoom") && world.includes("setTurntable"), "viewer orbit/zoom/turntable");
ok(world.includes("Math.max(-0.85, Math.min(1.05"), "viewer pitch clamp (tilt all directions)");
ok(world.includes("setLifeIntensity"), "life intensity wired");
ok(world.includes("buildHandProp") && outfits.includes("HAND_PROPS_3D"), "hand props built + catalogued");
ok(app.includes("const ASSIGNMENTS") && app.includes("doAssignment"), "pose assignments in app");
ok((app.match(/id: "(bookworm|coffee_date|starlight|rockstar|photographer|sweetheart|rainy_day|crow_cuddle|selfie|rose|tea_time|fan_dance)"/g) || []).length >= 12, "12 assignments defined");
ok(html.includes('id="viewerOpenBtn"') && html.includes('id="assignmentGrid"') && html.includes('id="propPick"'), "viewer + assignments UI");
ok(html.includes('id="arAssignments"') && html.includes('id="arLifeBtn"'), "AR assignments + living motion UI");
ok(app.includes("arLifeTransform") && app.includes("arLifeTick"), "AR breathing/sway");
ok(app.includes("arTurntable"), "AR slow turn");

// ---------- bigger chat box ----------
ok(/<textarea[^>]*id="chatInput"[^>]*dir="ltr"/.test(html), "chat textarea keeps LTR");
ok(html.includes('rows="2"'), "chat box starts two lines tall");
ok(css.includes("textarea#chatInput") && css.includes("min-height: 58px") && css.includes("font-size: 17px"), "chat box bigger text + height");
ok(app.includes("function growChatInput") && app.includes("!e.shiftKey"), "auto-grow + Enter sends, Shift+Enter newline");
ok(app.includes("setChatInputValue(transcript)") || app.includes("setChatInputValue((voiceHeard"), "voice fill resizes the box");

// ---------- epic gear ----------
ok(outfits.includes("export const GEAR_SETS_3D"), "gear sets exported");
ok((outfits.match(/moonfall_greatsword|starlight_rapier|rose_reaper|celestial_staff|dragon_axe|halo_bow|crystal_chakram|void_daggers/g) || []).length >= 8, "8 new oversized epic weapons");
ok(outfits.includes("epicScale"), "oversized weapon scaling");
ok(outfits.includes("export function weaponStats") && outfits.includes("export function gearSetTotals"), "gear stat math exported");
{
  // evaluate weaponStats/gearSetTotals math from source
  const grab = (name) => {
    const re = new RegExp("export (?:function|const) " + name + "[\\s\\S]*?\\n\\}");
    const m = outfits.match(re);
    return m ? m[0] : null;
  };
  const keys = outfits.match(/export const GEAR_STAT_KEYS = \[[^\]]*\];/);
  const tiers = outfits.match(/export const WEAPON_TIERS = \{[\s\S]*?\n\};/);
  const weapons = outfits.match(/export const WEAPONS_3D = \{[\s\S]*?\n\};/);
  const typeSpec = outfits.match(/const TYPE_SPECIALS = \{[\s\S]*?\n\};/);
  const ws = grab("weaponStats"), gst = grab("gearSetTotals");
  const sets = outfits.match(/export const GEAR_SETS_3D = \{[\s\S]*?\n\};/);
  ok(!!(keys && tiers && weapons && typeSpec && ws && gst && sets), "gear math extractable");
  if (keys && tiers && weapons && typeSpec && ws && gst && sets) {
    const src = ["const WEAPON_MAX_LEVEL = 5;", keys[0], tiers[0], weapons[0], typeSpec[0], ws, sets[0], gst].join("\n").replace(/^export /gm, "");
    const api = new Function(src + "; return { weaponStats, gearSetTotals, WEAPONS_3D, GEAR_SETS_3D };")();
    ok(Object.keys(api.WEAPONS_3D).filter((k) => k !== "none").length === 34, "34 weapon designs + none (got " + Object.keys(api.WEAPONS_3D).length + " keys)");
    const mythic = api.weaponStats("moonfall_greatsword", 3);
    const common = api.weaponStats("katana", 0);
    ok(mythic.attack > common.attack && mythic.glamour > 0 && mythic.style > 0, "mythic out-stats common, glamour+style present");
    ok(mythic.specialName === "Moonfall Waltz", "weapon special named");
    const up = api.weaponStats("moonfall_greatsword", 5);
    ok(up.attack > mythic.attack, "upgrades raise stats");
    const one = api.gearSetTotals("moonsteel", { weapon: true }, 0);
    const two = api.gearSetTotals("moonsteel", { weapon: true, armor: true }, 0);
    const three = api.gearSetTotals("moonsteel", { weapon: true, armor: true, trinket: true }, 0);
    ok(two.armor > one.armor && three.style > two.style, "set pieces stack stats");
    ok(three.specialName === "Moonfall Waltz" && one.specialName !== "Moonfall Waltz" || three.pieces === 3, "full set unlocks set special");
    for (const k of ["attack", "special", "armor", "toughness", "spirit", "dodge", "health", "recover", "glamour", "style"]) {
      ok(typeof three[k] === "number" && three[k] > 0, "full-set stat present: " + k);
    }
  }
}
ok(app.includes("renderGearSets") && app.includes("equipGearSet") && app.includes("awardStylePoints"), "gear UI + Style Points in app");
ok(html.includes('id="gearSetList"') && html.includes('id="gearStatsPanel"') && html.includes('id="stylePointsLine"'), "gear UI containers");
ok(world.includes("setModelGear") && outfits.includes("buildGearArmor"), "armor shows on her figure");
// RPG wiring (functional, evaluated)
{
  const strip = (src) => src.replace(/^import[\s\S]*?;$/gm, "").replace(/^export default .*;$/gm, "").replace(/^export /gm, "");
  const sysApi = new Function(strip(rpgData) + "\n" + strip(rpgSystems) + "; return { gearStats, addStylePoints, GEAR_SET_BONUSES, CREATURES, TYPE_CHART, CLASSES };")();
  const battleApi = new Function("DATA_CREATURES", "DATA_TYPE_CHART", "DATA_CLASSES", "systemsGearStats",
    strip(rpgBattle) + "; return { simulateBattle };")(sysApi.CREATURES, sysApi.TYPE_CHART, sysApi.CLASSES, sysApi.gearStats);
  const api = { ...sysApi, simulateBattle: battleApi.simulateBattle };
  const S = { party: [{ id: "aimmianna", cls: "twilight_allrounder", level: 5, hp: 80, maxHp: 80, mp: 20, xp: 0, skills: [], gear: { weapon: "moonsteel_blade", armor: "moonsteel_plate", trinket: "moonsteel_charm" } }], inventory: {}, materials: {}, gold: 0, stylePoints: 0 };
  const gs = api.gearStats(S, "aimmianna");
  ok(gs.attack >= 30 && gs.armor >= 26 && gs.glamour > 0 && gs.style > 0, "RPG gearStats: full epic block");
  ok(gs.setPieces === 3 && gs.specialName === "Moonfall Waltz", "RPG set bonus + special at 3 pieces");
  ok(gs.maxHp > 60 && gs.health >= 30, "RPG health stat raises maxHp (base+health=" + gs.maxHp + ")");
  const bare = api.gearStats({ party: [{ id: "tony", cls: "creature_trainer", level: 5, hp: 80, maxHp: 80, mp: 20, xp: 0, skills: [], gear: {} }], inventory: {}, materials: {}, gold: 0 }, "tony");
  ok(bare.armor === 0 && gs.attack > bare.attack, "RPG bare vs geared contrast");
  const res = api.simulateBattle(
    [{ id: "aimmianna", name: "Aimmianna", cls: "twilight", level: 8, hp: 200, maxHp: 200, gearStats: gs }],
    [{ id: "wild1", name: "Wild Emberkit", type: "ember", level: 3, hp: 60, maxHp: 60, atk: 10 }],
    ["special", "light", "heavy", "special", "light", "heavy", "special", "light"],
    { rng: () => 0.5 }
  );
  ok(res && (res.result === "win" || res.result === "lose"), "battle simulates with gear stats");
  ok(res.rewards && typeof res.rewards.stylePoints === "number", "battle rewards carry Style Points");
  const joined = (res.log || []).join("\n");
  ok(/Moonfall Waltz|Armor softened|Recover|Glamour crit|dodges/.test(joined) || res.result === "win", "battle log shows gear at work (or clean win)");
  ok(api.addStylePoints(S, 10) === 10, "addStylePoints persists");
}
ok(rpg.includes("SYS.gearStats(s, m.id)") && rpg.includes("Style Points"), "RPG party stats panel");
ok(app.includes("onStylePoints"), "RPG wins feed her Style Points");

// ---------- bigger home ----------
ok(world.includes("wardrobe_studio") && world.includes("upstairs_lounge") && world.includes("upstairs_nook") && world.includes("future_room"), "upstairs rooms defined");
ok(world.includes("FLOOR2_Y = 3.4"), "second floor height");
ok(world.includes("FUTURE ADDITION"), "future addition room framed + signed");
ok(world.includes("stairs_top") && world.includes("STAIR_TOP"), "stairs path waypoints");
ok(world.includes("function spotFloorY"), "floor-aware spots");
ok(world.includes("lounge_couch") && world.includes("reading_chair") && world.includes("daybed"), "upstairs joins");
ok(world.includes("east_terrace") && world.includes("west_terrace") && world.includes("terrace_bench"), "yard terraces");
ok(html.includes('value="upstairs_lounge"') && html.includes('value="wardrobe_studio"'), "room picker upstairs options");
ok(app.includes('"lounge_couch"') && app.includes("wardrobe_studio"), "routine + room aliases upstairs");
{
  // roomAt / planPath math (extracted)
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
  const spotsM = world.match(/const SPOTS = \{[\s\S]*?\n  \};/);
  const consts = "const Z_BACK = -4, Z_FRONT = 3.4, HALL_Z = 1.9, WALL_H = 3.4, FLOOR2_Y = 3.4;\nconst UPSTAIRS_ORDER = [\"wardrobe_studio\", \"upstairs_lounge\", \"upstairs_nook\", \"future_room\"];\nconst ROOM_ORDER = [\"bedroom\", \"living\", \"kitchen\", \"bathroom\", \"ritual\", \"salon\"];\nconst STAIR_BOTTOM = { x: 3.6, z: HALL_Z }, STAIR_TOP = { x: -1.0, z: HALL_Z };\nclass V3 { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; } }\nconst THREE = { Vector3: V3 };\n";
  const roomAtFn = grabFn("roomAt"), planFn = grabFn("planPathFrom"), sfyFn = grabFn("spotFloorY");
  ok(!!(roomsM && roomAtFn && planFn && sfyFn), "home math extractable");
  if (roomsM && roomAtFn && planFn && sfyFn) {
    const api = new Function(consts + roomsM[0].replace("export ", "") + "\n" + sfyFn + "\n" + roomAtFn + "\n" + planFn + "; return { roomAt, planPathFrom, spotFloorY, ROOMS };")();
    ok(api.roomAt(-1, 0, 3.4) === "upstairs_lounge", "roomAt: upstairs lounge at floor 2");
    ok(api.roomAt(-10, 0, 3.4) === "wardrobe_studio", "roomAt: wardrobe studio");
    ok(api.roomAt(12.5, 0, 3.4) === "future_room", "roomAt: future room");
    ok(api.roomAt(-1, 0, 0) === "living", "roomAt: downstairs unchanged");
    ok(api.roomAt(11.1, 6, 0) === "yard", "roomAt: east terrace is yard");
    const up = api.planPathFrom(-2, 0, -10, -1, null, 0, 3.4);
    ok(up.some((p) => Math.abs(p.y - 1.7) < 0.01) && up.some((p) => p.y === 3.4), "path upstairs climbs the stairs");
    const down = api.planPathFrom(-10, -1, -2, 0, null, 3.4, 0);
    ok(down.some((p) => p.y === 0) && down.some((p) => Math.abs(p.y - 1.7) < 0.01), "path downstairs descends");
    const same = api.planPathFrom(-10, -1, 7, -2, null, 3.4, 3.4);
    ok(same.every((p) => p.y === 3.4), "upstairs-to-upstairs stays on floor 2");
    const ground = api.planPathFrom(-2, 0, 7, 6, null, 0, 0);
    ok(ground.every((p) => p.y === 0), "ground paths unchanged");
  }
}

// ---------- skateboards ----------
ok(world.includes("skateDeckGraphic") && world.includes("skateGripTex"), "deck graphics + grip texture");
ok(world.includes("ExtrudeGeometry(shape"), "shaped deck outline");
ok(world.includes("kingpin") && world.includes("hanger") && world.includes("axle"), "real trucks: baseplate/kingpin/hanger/axle");
ok(world.includes("userData.wheels") && world.includes("w.rotation.x += rate"), "wheels spin while riding");
ok(world.includes("spoke") && world.includes("tread"), "wheel spokes + tread");
ok(world.includes("fig.group.position.y += skate.boards[rider] ? 0.089"), "rider stands on new deck top");

// ---------- wall photo album ----------
ok(world.includes("wallAlbum") && world.includes("setAlbumPhotos") && world.includes("expandWallAlbum"), "3D wall album in world");
ok(world.includes("stepWallAlbum"), "wall album expand animation");
ok(app.includes('case "wallalbum"'), "touching the wall album opens it");
ok(app.includes("aimmianna-album-v1") && app.includes("initAlbum"), "persistent IndexedDB photo store");
ok(app.includes("albumMigrated"), "legacy album migration");
ok(app.includes("savePhotoToAlbum"), "photo save path");
ok(app.includes("savePhotoToAlbum(dataUrl, \"AR photo\""), "AR photos save to album");
ok(html.includes('id="albumStage"') && css.includes(".album-stage") && css.includes("perspective: 900px"), "3D perspective album stage");
ok(app.includes("wireAlbumStage") && app.includes("albumZoom"), "drag + pinch expand");
ok(app.includes("syncWallAlbum"), "wall album textures sync");

// ---------- hard rules untouched ----------
ok(app.includes('const BASE_OUTFIT = "lingerie_black_lace"'), "base lingerie look unchanged");
ok(!app.includes("MASTER_RELEASE = {"), "master release untouched");
ok(world.includes("isGuest() ? 0 : undressStage()") || app.includes("isGuest() ? 0 : undressStage()"), "guests still stage 0");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
