// 2.4.80 logic test — her garden, her recipes, her mood/personality.
const fs = require("fs");
const DIR = process.env.HOME + "/workspace/goals/anaimme-ai-companion/work/iphone-2.4.56/";
const app = fs.readFileSync(DIR + "app.js", "utf8");
const world = fs.readFileSync(DIR + "world3d.js", "utf8");
const html = fs.readFileSync(DIR + "index.html", "utf8");
const sw = fs.readFileSync(DIR + "sw.js", "utf8");
const ver = JSON.parse(fs.readFileSync(DIR + "version.json", "utf8"));
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " — " + JSON.stringify(extra) : "")); }
}
check("beach barista bar + 420 section + stargazing", app.includes('id: "barista"') && app.includes('id: "beachchill"') && app.includes('id: "stargazing"') && world.includes("baristabar") && world.includes("smokesection") && world.includes("stargaze:"));
check("version.json 2.4.80/325", ver.webVersion === "2.4.80" && ver.webBuild === 325);
check("app version string", app.includes('const VERSION = "Aimmianna 3D v2.4.80"'));
check("sw cache", sw.includes('const VERSION = "aimmianna-3d-v2.4.80b"'));
check("APP_BUILD untouched", app.includes("const APP_BUILD = 297;"));
check("base look unchanged", app.includes('const BASE_OUTFIT = "lingerie_black_lace";'));
// garden world
check("garden room+spots", world.includes('garden:   { id: "garden"') && world.includes("mushroom_beds") && world.includes("herb_rows") && world.includes("garden_bench"));
check("garden lamp (tick safety)", world.includes("roomLights.garden"));
check("garden roomAt + clamp + camera", world.includes('return "garden"') && world.includes("33.2") && world.includes('cam.room === "garden"'));
check("garden geometry tags", ["gardensign","gardenarch","mushroombeds","herbrows","gardenbench","wateringcan","gardenskull","recipebook"].every(k => world.includes('"' + k + '"')));
check("garden join places", world.includes("mushroom_beds: { x: 15.35") && world.includes("garden_bench:  { x: 16.62"));
check("room select garden", html.includes('value="garden"'));
check("ROOM_IDS garden", app.includes('"beach", "salon", "garden"]'));
check("joinMe garden+cooking", app.includes('"salon", "garden", "cooking"') && app.includes('garden: { spot: "mushroom_beds"'));
// garden life
check("garden state+migration", app.includes("garden: { mushroomGrowth:") && app.includes("out.garden = freshState().garden"));
check("tend garden + harvest", app.includes("function tendHerGarden") && app.includes("Harvest day in my garden"));
check("garden routine", app.includes('id: "garden"') && app.includes('r.kind === "garden"'));
check("garden tap cases", app.includes('case "mushroombeds"') && app.includes('case "herbrows"') && app.includes('case "recipebook"'));
check("old yard tendGarden intact", app.includes("function tendGarden()") && app.includes('$("yardTend")'));
// recipes
check("recipe book", app.includes("const HER_RECIPES") && app.includes("function cookRecipe") && app.includes("function toggleRecipeFavourite"));
check("recipes both kinds", (app.match(/kind: "mushroom"/g) || []).length >= 4 && (app.match(/kind: "420"/g) || []).length >= 4);
check("recipes state+migration", app.includes("recipes: { favourites: []") && app.includes("out.recipes = freshState().recipes"));
check("cooking routine + panel", app.includes('id: "cooking"') && app.includes("data-recipe-make") && app.includes("data-recipe-surprise"));
// mood / personality / flirty
check("mood engine", app.includes("const HER_MOODS") && app.includes("function herMoodNow") && app.includes("function herMoodPromptBlock"));
check("mood range bitchy+bedroom", app.includes('name: "bitchy"') && app.includes('name: "bedroom"') && app.includes("BEDROOM_MOOD_LINES"));
check("mood state+migration", app.includes("herMood: { name:") && app.includes("out.herMood = freshState().herMood"));
check("flirt only in mood, guest/pin/quiet guards", app.includes("function maybeFlirtFromHer") && app.includes("if (!mood.flirty) return false") && app.includes('isGuest() || pinNeeds("chatSection") || inQuietHours()'));
check("flirt wired into reach-out", app.includes("maybeFlirtFromHer()) return"));
check("guests friendly only", app.includes("Guests only ever get the friendly version") && app.includes("never for guests"));
check("persona: own being, not boss/master", app.includes("Tony is not your boss or your master, he is just") && app.includes("a little bitchy sometimes, cute, flirty, sarcastic"));
check("argue sometimes, her choice", app.includes("function maybeArgueFromHer") && app.includes("ARGUE_LINES") && app.includes("never cruel, never shaming"));
check("mood prompt in system prompt", app.includes("herMoodPromptBlock() + "));
// prior intact
check("2.4.79 beach/salon intact", world.includes("BEACH & POOL") && world.includes("salonstock") && app.includes("function reachOutTick"));
check("2.4.78 wardrobe intact", app.includes("outfit116") || app.includes("blush_net_onepiece"));
check("guests mature refused", app.includes("guests never see"));
console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
