# Emberfall RPG — Build Note 2.4.50

Branch: `rpg-2.4.50` (from main @ 43bc2397, the 2.4.48 merge). Ready to merge
after the 2.4.49 wardrobe build lands. NO version bump, NO wardrobe/outfit
files touched, nothing in her AI code / brain / rules / approval gate /
guest codes / live codes / household token / Emmi dedication card touched.

## What it is

A long, expansive open-world RPG that grows with expansion packs. Four
playable avatars — Tony, Summer, Autumn, Aimmianna — plus creatures from
Pokémon / MLP / Hello Kitty-style systems as enemies and companions.

Story chapter 1, "The Grey Is Spreading": the Hollow King is draining
color, friendship, and creatures out of Emberfall. The party gathers
lantern-light, learns the Hollow Herald is coming, and ends at a locked
door under Starfall Ruins. Chapter 2 is sketched as a pack ("The Tide
Turns Grey").

## The loop (all playable in v1)

1. **Explore** — six areas (Emberfall Town, Whisper Woods, Gloom Marsh,
   Hollow Mine, Starfall Ruins, Moonpetal Meadow) with exits, NPCs to talk
   to (friendship +1), harvest nodes, wild fights, puzzle spots, grey
   patches to examine, and the Hollow Herald boss in Starfall Ruins.
2. **Quest** — 16 quests (6 main, 10 side), sequential stages
   (talk / visit / collect / deliver / bind / kill / harvest / craft).
   Main quest 1 completes end to end in the harness.
3. **Battle** — Mortal Kombat / Street Fighter-style with Killer
   Instinct combo strings: light / heavy / special, 8 named combos
   (Ember Chain, Shadow Weave, Thorn Rush, Tide Waltz, Spark Breaker,
   Moonlit Charm, Emberfall Finale, Grave Song), combo meter, juggle
   counter (cap 10), type matchups (7 types), class signatures, bonded
   creature fights beside you, enemy AI, Bind (catch weakened creatures).
4. **Puzzle** — 4 real puzzles, Silent Hill / Zelda / Resident Evil
   style: The Star Door (code 7319), The Cold Braziers (coal → ember →
   gold → frost), The Sealed Hollow Door (find the moonpetal key, use it),
   The Four Bells (Dawn → Noon → Dusk → Midnight).
5. **Harvest + craft** — 15 nodes, 10-minute respawn, 25% lucky +1.
   10 recipes: potions, rituals, spells (healing potion brewed end to
   end in the harness).
6. **Classes** — choosable, never locked. Defaults (affinities):
   Tony = Creature Trainer (Pokémon), Autumn = Harmony Keeper (MLP),
   Summer = Collector Crafter (Hello Kitty), Aimmianna = Twilight
   All-Rounder (blends all three, +5% bind / friendship / drops).
   Affinity gives a small bonus + flavor, not a lock.
7. **Creatures** — 22 creatures, 7 evolution lines, bind / train /
   evolve (Moon Moth → Luna Moth), collection log with bonuses.
   Gear: 25 pieces, upgrades with gold + materials, 14 items, 12 materials.

## Files

- `rpg.js` — main module, `makeRPGGame(container, deps)`, tabs
  Map / Quests / Party / Bag / Craft / Creatures. Same pattern as
  ritual.js / studio.js. Lazy `state().rpg` init, localStorage fallback
  `aimmianna_rpg_v1`, never throws on render.
- `rpg-data.js` — areas, quests, creatures, gear, classes, items,
  materials, recipes, NPCs, harvest nodes, 7×7 type chart, STORY,
  PACKS + `mergePack` (throws on id collision).
- `rpg-battle.js` — `simulateBattle` (pure, headless) + `createBattle`
  (DOM). Combo table, meter, juggle, signatures, Bind, enemy AI.
- `rpg-puzzles.js` — 4 puzzles with `SOLVE_SCRIPT` for the harness.
- `rpg-systems.js` — 22 exports: classes, gear, XP, skills, harvest,
  craft, bind, train, friendship, collections, quests, newGame, heal.
- `harness.mjs` — full-loop headless playthrough (NOT uploaded to the
  repo; lives in the workspace under work/rpg/). Run: `node harness.mjs`.
- `app.js` / `index.html` — wiring only: import, `state.rpg = {}`,
  `onPanelOpened` line, init block after the studio init, menu button,
  `<section id="rpgSection">`, Games card. 18 added lines in app.js,
  10 in index.html. VERSION untouched.

## Integration fixes made by the coordinator

- `rpg-systems.js` `questObjectives` derives flat objectives from
  `def.stages[].objective` (data has no top-level `objectives`).
- `rpg-systems.js` `completeQuest` normalizes `rewards.items` when it is
  an array of ids (data format) into counts.
- `rpg-systems.js` `acceptQuest` message falls back to `def.desc`.
- `rpg-battle.js` `classOf` normalizes long class ids
  (creature_trainer / harmony_keeper / collector_crafter /
  twilight_allrounder) to the battle module's short ids, so signatures,
  Bind, and Borrowed Light dispatch correctly for real saves. Without
  this, Tony could not Bind (his class read as neither 'trainer' nor
  'twilight') and every fighter fell through to the Twilight signature.
- `rpg-systems.js` `recipeCost` reads `recipe.needs` (data) as well as
  `recipe.materials` (fallback). Without this, every recipe cost 0.
- `rpg-systems.js` `gatherNode` / `listNodes` accept `yields` as an
  array of material ids (data) as well as `{mat: n}` (fallback).
  Without this, gathering produced nothing (array indexes as keys).
- `rpg-systems.js` `allNodes` reads `HARVEST_NODES` first (data keeps
  nodes there; areas only list node ids). Without this, no real node
  was findable at all.

## Harness — ALL GREEN (38 checks, `node harness.mjs`)

New game → Whisper Woods → talk Thorn Mother → main quest 1 accepted
and completed with rewards → combo battle won in 4 turns (Ember Chain,
super-effective, juggle x3) → live module battle won → Tony binds a
wild Ember Kit with his real class (77%) → all 4 puzzles solve from
their scripts → harvest moonpetal / dew / herbs → craft gating reports
the missing material, then brews a healing potion → binds + trains a
Moon Moth to level 11 → class swap works (Summer → Trainer → back to
Collector Crafter) → affinity bonus confirmed → module still renders.

Also verified: no Emmi content and no AI-code / brain / gate / code
content in any RPG file (comments stripped before the check).

## Next packs (not in v1)

- Chapter 2 pack: "The Tide Turns Grey" (Emberfall Coast) — sketched
  in data PACKS, needs its areas / quests / creatures built out.
- Puzzles for gloom_marsh (sunken_bell) and moonpetal_meadow
  (moonpetal_circle) — spots exist in data, no puzzle built yet.
- More classes (jobs system beyond the 4), more areas / creatures /
  gear, gear rewards on quests (data only has `rewards.items` today;
  a `rewards.gear` field would need adding), puzzle → quest linking
  (solving a puzzle advancing a quest stage).
- Boss fights beyond the Hollow Herald; chapter-1 ending door opens
  in the chapter-2 pack.

## Needs Tony's call

- Aimmianna's affinity is locked as all-rounder (his pick, 2026-12-06).
- Nothing else pending on the design side. On-device check after
  merge: open Emberfall RPG from Games, walk to Whisper Woods, fight
  one wild creature, solve the Four Bells in town.
