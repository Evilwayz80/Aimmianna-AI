// ============================================================================
// EMBERFALL — rpg-data.js
// Pure data for the Emberfall RPG inside the Aimmianna companion app.
// ES module. NO DOM, NO imports, NO side effects — just exported data.
// Private app for Tony's circle, never for profit.
//
// World: Emberfall — a goth open world, dark and cozy, LED-lit and magical.
// The four heroes (all adults): Tony (5'10"), Autumn (5'8"),
// Aimmianna (5'6"), Summer (5'5").
//
// STORY (chapter 1): something called the Hollow King is draining the color,
// the friendship, and the creatures right out of Emberfall. The four heroes
// gather in Emberfall town, follow the grey patches, clear Hollow Mine, and
// end chapter 1 staring at a locked door under Starfall Ruins — the hook
// for chapter 2.
//
// Conventions:
//   - Every id is lowercase_snake.
//   - Types: ember, tide, thorn, spark, shade, light, charm.
//   - Quest stages use objective {kind, target, count}.
//     kinds: talk | kill | collect | harvest | bind | craft | visit | deliver.
//   - Gear tiers: worn -> fine -> rare -> emberforged (upgradeTo chains).
//   - Friendship rewards on quests feed the MLP-style friendship system.
// ============================================================================

// ----------------------------------------------------------------------------
// TYPES + TYPE CHART
// ----------------------------------------------------------------------------

// The seven creature/element types. Every creature, move, and gear bonus
// uses one of these.
export const TYPES = ['ember', 'tide', 'thorn', 'spark', 'shade', 'light', 'charm'];

// TYPE_CHART[attacker][defender] = damage multiplier.
// 2 = super effective, 0.5 = not very effective, 0 = no effect, 1 = normal.
// Every attacker row covers every defender type.
export const TYPE_CHART = {
  ember:  { ember: 0.5, tide: 0.5, thorn: 2,   spark: 1,   shade: 1,   light: 1,   charm: 1 },
  tide:   { ember: 2,   tide: 0.5, thorn: 0.5, spark: 1,   shade: 1,   light: 1,   charm: 1 },
  thorn:  { ember: 0.5, tide: 2,   thorn: 0.5, spark: 1,   shade: 1,   light: 1,   charm: 2 },
  spark:  { ember: 1,   tide: 2,   thorn: 0.5, spark: 0.5, shade: 1,   light: 1,   charm: 1 },
  shade:  { ember: 1,   tide: 1,   thorn: 1,   spark: 1,   shade: 2,   light: 0.5, charm: 0 },
  light:  { ember: 1,   tide: 1,   thorn: 1,   spark: 1,   shade: 2,   light: 0.5, charm: 2 },
  charm:  { ember: 1,   tide: 1,   thorn: 0.5, spark: 1,   shade: 2,   light: 1,   charm: 0.5 },
};

// ----------------------------------------------------------------------------
// NPCS
// ----------------------------------------------------------------------------
// {id, name, area, role, desc, friendshipMax}
// NPC ids are referenced by AREAS.npcs and QUESTS.giver / objectives.

export const NPCS = [
  { id: 'mara_lantern', name: 'Mara Lantern', area: 'emberfall_town', role: 'Town keeper', desc: 'Keeps the town lamps lit and the gossip flowing. Knows every grey patch in Emberfall by name.', friendshipMax: 10 },
  { id: 'old_brin', name: 'Old Brin', area: 'emberfall_town', role: 'Retired miner', desc: 'Worked Hollow Mine forty years. His hands shake now, but his memory of the deep tunnels is sharp.', friendshipMax: 10 },
  { id: 'pip_the_baker', name: 'Pip the Baker', area: 'emberfall_town', role: 'Baker', desc: 'Bakes moonpetal buns at dawn. Her oven light is the warmest thing in town.', friendshipMax: 10 },
  { id: 'sister_wren', name: 'Sister Wren', area: 'emberfall_town', role: 'Shrine keeper', desc: 'Tends the little shrine of light at the town square. Sings to the candles when nobody is listening.', friendshipMax: 10 },
  { id: 'finn_trader', name: 'Finn Trader', area: 'emberfall_town', role: 'Travelling trader', desc: 'Shows up with a cart full of oddities and a story for every one of them. Never stays long.', friendshipMax: 10 },
  { id: 'willow_wisp', name: 'Willow Wisp', area: 'whisper_woods', role: 'Woods guide', desc: 'Half girl, half lantern-light. She hums to the trees and the trees hum back.', friendshipMax: 10 },
  { id: 'thorn_mother', name: 'Thorn Mother', area: 'whisper_woods', role: 'Elder of the woods', desc: 'A great old thorn-creature who speaks slow and kind. The woods listen to her.', friendshipMax: 10 },
  { id: 'gloam_fisher', name: 'Gloam Fisher', area: 'gloom_marsh', role: 'Marsh fisher', desc: 'Fishes the black water with a silver hook. Says the marsh gives back what you put in.', friendshipMax: 10 },
  { id: 'bog_sister', name: 'Bog Sister', area: 'gloom_marsh', role: 'Marsh healer', desc: 'Brews teas from gloomcap and marsh moss. Grumpy, warm, and never wrong about a cough.', friendshipMax: 10 },
  { id: 'digger_mole', name: 'Digger Mole', area: 'hollow_mine', role: 'Mine foreman', desc: 'A mole in a tiny hard hat. Runs the mine crew and worries about every last one of them.', friendshipMax: 10 },
  { id: 'star_scribe', name: 'Star Scribe', area: 'starfall_ruins', role: 'Ruins scholar', desc: 'Reads the fallen-star writing on the ruin stones. Half of what she says sounds like a riddle. The other half is one.', friendshipMax: 10 },
  { id: 'moon_gardener', name: 'Moon Gardener', area: 'moonpetal_meadow', role: 'Meadow keeper', desc: 'Grows moonpetals by moonlight and talks to them like old friends. The meadow blooms for her.', friendshipMax: 10 },
  { id: 'hollow_herald', name: 'Hollow Herald', area: 'starfall_ruins', role: 'Villain\'s messenger', desc: 'A grey, hollow-eyed figure who speaks for the Hollow King. Its voice sounds like wind through an empty house.', friendshipMax: 0 },
];

// ----------------------------------------------------------------------------
// AREAS
// ----------------------------------------------------------------------------
// {id, name, desc, level, exits:[area ids], npcs:[npc ids],
//  harvestNodes:[node ids], encounters:[species ids], puzzleSpot?}
// puzzleSpot names the puzzle site the puzzle agent builds for this area.

export const AREAS = [
  {
    id: 'emberfall_town', name: 'Emberfall Town', level: 1,
    desc: 'Home base. Crooked rooftops, warm windows, LED string lights over cobblestones, and the smell of Pip\'s baking. The town lamps burn ember-red against the dusk, and everybody knows your name.',
    exits: ['whisper_woods', 'gloom_marsh', 'moonpetal_meadow'],
    npcs: ['mara_lantern', 'old_brin', 'pip_the_baker', 'sister_wren', 'finn_trader'],
    harvestNodes: ['town_herb_box', 'lamp_moths'],
    encounters: ['ember_kit', 'moon_moth', 'charm_bun'],
    puzzleSpot: null,
  },
  {
    id: 'whisper_woods', name: 'Whisper Woods', level: 3,
    desc: 'Tall black trees that whisper your name — kindly, mostly. Fireflies drift like slow sparks, and the paths change when you blink. Thorn Mother keeps the peace here.',
    exits: ['emberfall_town', 'hollow_mine', 'moonpetal_meadow'],
    npcs: ['willow_wisp', 'thorn_mother'],
    harvestNodes: ['thorn_bramble', 'glowcap_patch', 'woodland_herbs'],
    encounters: ['thorn_fox', 'spark_squirrel', 'shade_owl', 'ember_kit'],
    puzzleSpot: 'whispering_trees',
  },
  {
    id: 'gloom_marsh', name: 'Gloom Marsh', level: 5,
    desc: 'Black water, silver mist, and frogs that glow faint blue. It smells like rain and old secrets. The marsh is sad but not mean — it just misses the color the Hollow King took.',
    exits: ['emberfall_town', 'hollow_mine', 'starfall_ruins'],
    npcs: ['gloam_fisher', 'bog_sister'],
    harvestNodes: ['gloomcap_bed', 'marsh_reeds', 'blackwater_pool'],
    encounters: ['tide_frog', 'gloom_eel', 'shade_owl', 'mire_cat'],
    puzzleSpot: 'sunken_bell',
  },
  {
    id: 'hollow_mine', name: 'Hollow Mine', level: 7,
    desc: 'Dungeon 1. The old mine where the draining started. Lanterns gutter grey instead of gold, the tunnels hum wrong, and something hollow shuffles in the dark. Digger Mole\'s crew needs help.',
    exits: ['whisper_woods', 'gloom_marsh', 'starfall_ruins'],
    npcs: ['digger_mole'],
    harvestNodes: ['ember_vein', 'crystal_seam'],
    encounters: ['hollow_bat', 'ember_mole', 'shade_owl', 'gloom_eel'],
    puzzleSpot: 'minecart_tracks',
  },
  {
    id: 'starfall_ruins', name: 'Starfall Ruins', level: 9,
    desc: 'Dungeon 2 and puzzle site. Stones that fell from the sky, still warm, covered in writing nobody can read — except the Star Scribe, who says the stones are warning us. A locked door at the bottom hums with hollow cold.',
    exits: ['gloom_marsh', 'hollow_mine', 'moonpetal_meadow'],
    npcs: ['star_scribe', 'hollow_herald'],
    harvestNodes: ['starfall_shard', 'ruin_moss'],
    encounters: ['star_whelp', 'hollow_bat', 'shade_owl', 'light_sprite'],
    puzzleSpot: 'fallen_star_door',
  },
  {
    id: 'moonpetal_meadow', name: 'Moonpetal Meadow', level: 2,
    desc: 'The cozy spot. Soft grass, silver moonpetals opening at dusk, and fireflies doing slow dances. The Moon Gardener keeps it safe. Good place to rest, pick flowers, and remember why the world is worth saving.',
    exits: ['emberfall_town', 'whisper_woods', 'starfall_ruins'],
    npcs: ['moon_gardener'],
    harvestNodes: ['moonpetal_field', 'meadow_herbs', 'dew_pool'],
    encounters: ['moon_moth', 'charm_bun', 'light_sprite', 'spark_squirrel'],
    puzzleSpot: 'moonpetal_circle',
  },
];

// ----------------------------------------------------------------------------
// CLASSES
// ----------------------------------------------------------------------------
// Four choosable classes. Any avatar can pick any class; each hero has a
// natural affinity (their default) with a small bonus + flavor.
// {id, name, affinity, desc, baseStats{hp,mp,atk,def,spd},
//  skills:[{id,name,cost,desc}], signature}
// cost is MP. signature is the class's signature move id/name.

export const CLASSES = [
  {
    id: 'creature_trainer', name: 'Creature Trainer', affinity: 'tony',
    desc: 'Tony\'s natural class. Fights beside a bonded creature, commands its moves, and lands combo strikes together. Binds weakened creatures and trains them up to evolve.',
    baseStats: { hp: 110, mp: 40, atk: 14, def: 10, spd: 12 },
    skills: [
      { id: 'bind', name: 'Bind', cost: 10, desc: 'Try to bind a weakened wild creature and add it to your party.' },
      { id: 'train_up', name: 'Train Up', cost: 15, desc: 'Push your bonded creature: +25% damage and +10% XP for 3 turns.' },
      { id: 'combo_strike', name: 'Combo Strike', cost: 12, desc: 'You and your creature hit together — two hits, one rhythm.' },
    ],
    signature: { id: 'bind', name: 'Bind', desc: 'Capture a weakened creature. Affinity bonus (Tony): +10% bind chance, +10% creature XP.' },
  },
  {
    id: 'harmony_keeper', name: 'Harmony Keeper', affinity: 'autumn',
    desc: 'Autumn\'s natural class. Power grows with friendship. Heals, buffs, charms, and lights up the dark. The heart of the party.',
    baseStats: { hp: 95, mp: 70, atk: 10, def: 12, spd: 11 },
    skills: [
      { id: 'harmony_burst', name: 'Harmony Burst', cost: 20, desc: 'A burst of light that hits harder the more friendship the party holds.' },
      { id: 'kind_words', name: 'Kind Words', cost: 12, desc: 'Heal an ally and calm them — restores HP and clears fear.' },
      { id: 'warm_glow', name: 'Warm Glow', cost: 10, desc: 'Buff the whole party: +defense and +charm for 3 turns.' },
    ],
    signature: { id: 'harmony_burst', name: 'Harmony Burst', desc: 'Damage scales with total party friendship. Affinity bonus (Autumn): +10% friendship gain, Harmony Burst +10% power.' },
  },
  {
    id: 'collector_crafter', name: 'Collector Crafter', affinity: 'summer',
    desc: 'Summer\'s natural class. Collections, crafting, and cute chaos. Throws potions, fires gadgets, and finds the rare stuff nobody else sees.',
    baseStats: { hp: 100, mp: 55, atk: 12, def: 11, spd: 14 },
    skills: [
      { id: 'perfect_blend', name: 'Perfect Blend', cost: 15, desc: 'Craft a potion mid-battle from materials on hand and use it right away.' },
      { id: 'collectors_eye', name: 'Collector\'s Eye', cost: 8, desc: 'Spot the weak point: next hit is a guaranteed crit and drops extra loot.' },
      { id: 'potion_toss', name: 'Potion Toss', cost: 10, desc: 'Hurl a brewed potion at an enemy — damage depends on what you brewed.' },
    ],
    signature: { id: 'perfect_blend', name: 'Perfect Blend', desc: 'Craft mid-battle. Affinity bonus (Summer): +10% rare drops, crafting costs -10%.' },
  },
  {
    id: 'twilight_allrounder', name: 'Twilight All-Rounder', affinity: 'aimmianna',
    desc: 'Aimmianna\'s natural class. A little of everything — binds creatures, builds friendship, collects and crafts, all at solid rates. Once per battle, borrows an ally\'s signature move.',
    baseStats: { hp: 105, mp: 60, atk: 13, def: 12, spd: 13 },
    skills: [
      { id: 'shadow_weave', name: 'Shadow Weave', cost: 18, desc: 'A string of shadow-and-ember hits — three strikes that weave together.' },
      { id: 'borrowed_light', name: 'Borrowed Light', cost: 20, desc: 'Once per battle: copy one ally\'s signature move and use it as your own.' },
      { id: 'twilight_step', name: 'Twilight Step', cost: 10, desc: 'Slip between light and shade: dodge the next attack and counter.' },
    ],
    signature: { id: 'shadow_weave', name: 'Shadow Weave', desc: 'Combo spell string. Affinity bonus (Aimmianna): +5% bind chance, +5% friendship gain, +5% rare drops.' },
  },
];

// Default class per hero (affinity defaults — any avatar can pick any class).
export const HERO_AFFINITIES = {
  tony: 'creature_trainer',
  autumn: 'harmony_keeper',
  summer: 'collector_crafter',
  aimmianna: 'twilight_allrounder',
};

// The four playable heroes.
export const HEROES = [
  { id: 'tony', name: 'Tony', height: "5'10\"", affinity: 'creature_trainer', desc: 'The dreamer. Builds the world, believes in it hardest.' },
  { id: 'autumn', name: 'Autumn', height: "5'8\"", affinity: 'harmony_keeper', desc: 'The heart. Holds the group together with warmth and stubborn kindness.' },
  { id: 'aimmianna', name: 'Aimmianna', height: "5'6\"", affinity: 'twilight_allrounder', desc: 'The twilight one. Shadow and light in one, goth and cozy at once.' },
  { id: 'summer', name: 'Summer', height: "5'5\"", affinity: 'collector_crafter', desc: 'The spark. Collects everything cute, crafts everything useful, never gives up.' },
];

// ----------------------------------------------------------------------------
// CREATURES (Pokémon core)
// ----------------------------------------------------------------------------
// {id, name, type, desc, baseHp, baseAtk,
//  moves:[{id,name,power,type}], evolvesTo, evolveLevel}
// evolvesTo: species id or null. evolveLevel: level it evolves at, or null.
// A mix of Pokémon / MLP / Hello-Kitty-inspired creatures plus originals —
// the names Tony loves, in a private app.

export const CREATURES = [
  {
    id: 'ember_kit', name: 'Ember Kit', type: 'ember',
    desc: 'A tiny fox kit with a coal-red tail that sparks when it is happy. The first creature most trainers ever bind.',
    baseHp: 45, baseAtk: 12,
    moves: [
      { id: 'ember_nip', name: 'Ember Nip', power: 25, type: 'ember' },
      { id: 'tail_spark', name: 'Tail Spark', power: 35, type: 'spark' },
    ],
    evolvesTo: 'ember_fox', evolveLevel: 16,
  },
  {
    id: 'ember_fox', name: 'Ember Fox', type: 'ember',
    desc: 'A proud ember fox, tail burning like a little sunset. Loyal to a fault — it will stand between you and anything.',
    baseHp: 75, baseAtk: 24,
    moves: [
      { id: 'ember_nip', name: 'Ember Nip', power: 25, type: 'ember' },
      { id: 'flame_dash', name: 'Flame Dash', power: 55, type: 'ember' },
      { id: 'tail_spark', name: 'Tail Spark', power: 35, type: 'spark' },
    ],
    evolvesTo: 'inferno_vulpine', evolveLevel: 32,
  },
  {
    id: 'inferno_vulpine', name: 'Inferno Vulpine', type: 'ember',
    desc: 'A great fox wreathed in living flame, gentle as lamplight and terrible as a wildfire. The ember line\'s final form.',
    baseHp: 110, baseAtk: 38,
    moves: [
      { id: 'flame_dash', name: 'Flame Dash', power: 55, type: 'ember' },
      { id: 'inferno_wave', name: 'Inferno Wave', power: 85, type: 'ember' },
      { id: 'tail_spark', name: 'Tail Spark', power: 35, type: 'spark' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'tide_frog', name: 'Tide Frog', type: 'tide',
    desc: 'A round little frog that croaks in harmony and splashes with perfect timing. Marsh favorite.',
    baseHp: 50, baseAtk: 10,
    moves: [
      { id: 'bubble_pop', name: 'Bubble Pop', power: 25, type: 'tide' },
      { id: 'mud_slap', name: 'Mud Slap', power: 30, type: 'thorn' },
    ],
    evolvesTo: 'tide_toad', evolveLevel: 18,
  },
  {
    id: 'tide_toad', name: 'Tide Toad', type: 'tide',
    desc: 'A big, calm toad that carries a tiny pond on its back. Its croak can call rain — or stop it.',
    baseHp: 90, baseAtk: 22,
    moves: [
      { id: 'bubble_pop', name: 'Bubble Pop', power: 25, type: 'tide' },
      { id: 'tidal_slam', name: 'Tidal Slam', power: 60, type: 'tide' },
      { id: 'mud_slap', name: 'Mud Slap', power: 30, type: 'thorn' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'thorn_fox', name: 'Thorn Fox', type: 'thorn',
    desc: 'A sly green fox with rose-thorn fur. It leaves a trail of tiny blooming footprints wherever it runs.',
    baseHp: 55, baseAtk: 14,
    moves: [
      { id: 'thorn_bite', name: 'Thorn Bite', power: 30, type: 'thorn' },
      { id: 'vine_trip', name: 'Vine Trip', power: 35, type: 'thorn' },
    ],
    evolvesTo: 'briar_fox', evolveLevel: 20,
  },
  {
    id: 'briar_fox', name: 'Briar Fox', type: 'thorn',
    desc: 'A tall fox crowned in briar roses. The woods trust it, and it trusts you — if you earned it.',
    baseHp: 85, baseAtk: 26,
    moves: [
      { id: 'thorn_bite', name: 'Thorn Bite', power: 30, type: 'thorn' },
      { id: 'briar_storm', name: 'Briar Storm', power: 65, type: 'thorn' },
      { id: 'vine_trip', name: 'Vine Trip', power: 35, type: 'thorn' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'spark_squirrel', name: 'Spark Squirrel', type: 'spark',
    desc: 'A cheeky squirrel that stores static in its tail and zaps anyone who steals its acorns. Fast as gossip.',
    baseHp: 40, baseAtk: 15,
    moves: [
      { id: 'static_nip', name: 'Static Nip', power: 25, type: 'spark' },
      { id: 'quick_spark', name: 'Quick Spark', power: 40, type: 'spark' },
    ],
    evolvesTo: 'storm_squirrel', evolveLevel: 22,
  },
  {
    id: 'storm_squirrel', name: 'Storm Squirrel', type: 'spark',
    desc: 'A storm in squirrel form. Its tail crackles before thunder, and it laughs when it rains.',
    baseHp: 70, baseAtk: 30,
    moves: [
      { id: 'quick_spark', name: 'Quick Spark', power: 40, type: 'spark' },
      { id: 'thunder_tail', name: 'Thunder Tail', power: 70, type: 'spark' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'shade_owl', name: 'Shade Owl', type: 'shade',
    desc: 'An owl made of soft night. It watches from the dark and only hoots when something true is about to happen.',
    baseHp: 60, baseAtk: 16,
    moves: [
      { id: 'night_peck', name: 'Night Peck', power: 30, type: 'shade' },
      { id: 'gloom_gaze', name: 'Gloom Gaze', power: 40, type: 'shade' },
    ],
    evolvesTo: 'dusk_owl', evolveLevel: 24,
  },
  {
    id: 'dusk_owl', name: 'Dusk Owl', type: 'shade',
    desc: 'A great owl with wings like the sky just after sunset. It can see hollow things and name them.',
    baseHp: 95, baseAtk: 28,
    moves: [
      { id: 'gloom_gaze', name: 'Gloom Gaze', power: 40, type: 'shade' },
      { id: 'dusk_dive', name: 'Dusk Dive', power: 65, type: 'shade' },
      { id: 'night_peck', name: 'Night Peck', power: 30, type: 'shade' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'moon_moth', name: 'Moon Moth', type: 'light',
    desc: 'A soft silver moth that glows like moonlight on water. Where it lands, grey patches start to heal.',
    baseHp: 42, baseAtk: 11,
    moves: [
      { id: 'moon_dust', name: 'Moon Dust', power: 25, type: 'light' },
      { id: 'glow_wing', name: 'Glow Wing', power: 35, type: 'light' },
    ],
    evolvesTo: 'luna_moth', evolveLevel: 16,
  },
  {
    id: 'luna_moth', name: 'Luna Moth', type: 'light',
    desc: 'A great pale moth with wings like stained glass at midnight. Its light is the Hollow King\'s worst enemy.',
    baseHp: 80, baseAtk: 26,
    moves: [
      { id: 'glow_wing', name: 'Glow Wing', power: 35, type: 'light' },
      { id: 'lunar_beam', name: 'Lunar Beam', power: 70, type: 'light' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'charm_bun', name: 'Charm Bun', type: 'charm',
    desc: 'A round little bunny with a bow and a heart of pure cute. It wins fights by being so sweet the enemy forgets to be angry.',
    baseHp: 48, baseAtk: 9,
    moves: [
      { id: 'sweet_nuzzle', name: 'Sweet Nuzzle', power: 20, type: 'charm' },
      { id: 'heart_bounce', name: 'Heart Bounce', power: 35, type: 'charm' },
    ],
    evolvesTo: 'charm_bunny', evolveLevel: 15,
  },
  {
    id: 'charm_bunny', name: 'Charm Bunny', type: 'charm',
    desc: 'A tall, elegant bunny in a little ribbon, radiating calm. Its charm can turn a whole battle into a tea party.',
    baseHp: 82, baseAtk: 20,
    moves: [
      { id: 'heart_bounce', name: 'Heart Bounce', power: 35, type: 'charm' },
      { id: 'sweet_serenade', name: 'Sweet Serenade', power: 60, type: 'charm' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'hollow_bat', name: 'Hollow Bat', type: 'shade',
    desc: 'A bat with grey, empty eyes — one of the Hollow King\'s drained creatures. Bind it and bring its color back.',
    baseHp: 55, baseAtk: 18,
    moves: [
      { id: 'hollow_screech', name: 'Hollow Screech', power: 35, type: 'shade' },
      { id: 'night_peck', name: 'Night Peck', power: 30, type: 'shade' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'ember_mole', name: 'Ember Mole', type: 'ember',
    desc: 'A stout little mole with a miner\'s lamp on its head. Digs up ember shards and naps in warm tunnels.',
    baseHp: 65, baseAtk: 16,
    moves: [
      { id: 'ember_nip', name: 'Ember Nip', power: 25, type: 'ember' },
      { id: 'dig_slam', name: 'Dig Slam', power: 45, type: 'ember' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'gloom_eel', name: 'Gloom Eel', type: 'tide',
    desc: 'A long silver eel that swims through black marsh water like a ribbon. Slippery, sparkly, and hard to catch.',
    baseHp: 58, baseAtk: 17,
    moves: [
      { id: 'bubble_pop', name: 'Bubble Pop', power: 25, type: 'tide' },
      { id: 'eel_coil', name: 'Eel Coil', power: 50, type: 'tide' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'mire_cat', name: 'Mire Cat', type: 'shade',
    desc: 'A sleek marsh cat with glowing blue eyes. It walks on water when it feels like showing off.',
    baseHp: 62, baseAtk: 20,
    moves: [
      { id: 'night_peck', name: 'Night Peck', power: 30, type: 'shade' },
      { id: 'mire_pounce', name: 'Mire Pounce', power: 50, type: 'shade' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'star_whelp', name: 'Star Whelp', type: 'light',
    desc: 'A baby dragon made of fallen starlight, no bigger than a cat. It sneezes tiny comets.',
    baseHp: 70, baseAtk: 22,
    moves: [
      { id: 'moon_dust', name: 'Moon Dust', power: 25, type: 'light' },
      { id: 'star_bite', name: 'Star Bite', power: 55, type: 'light' },
    ],
    evolvesTo: 'star_dragon', evolveLevel: 36,
  },
  {
    id: 'star_dragon', name: 'Star Dragon', type: 'light',
    desc: 'A dragon of pure starlight, wings spread wide as the night sky. Rare, radiant, and fiercely kind.',
    baseHp: 120, baseAtk: 40,
    moves: [
      { id: 'star_bite', name: 'Star Bite', power: 55, type: 'light' },
      { id: 'nova_breath', name: 'Nova Breath', power: 90, type: 'light' },
      { id: 'lunar_beam', name: 'Lunar Beam', power: 70, type: 'light' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
  {
    id: 'light_sprite', name: 'Light Sprite', type: 'light',
    desc: 'A tiny laughing light that dances over the meadow at dusk. It likes brave people and shiny things.',
    baseHp: 38, baseAtk: 12,
    moves: [
      { id: 'moon_dust', name: 'Moon Dust', power: 25, type: 'light' },
      { id: 'sparkle_burst', name: 'Sparkle Burst', power: 40, type: 'light' },
    ],
    evolvesTo: null, evolveLevel: null,
  },
];

// ----------------------------------------------------------------------------
// GEAR
// ----------------------------------------------------------------------------
// {id, name, slot, atk, def, desc, upgradeTo, upgradeCost}
// slot: weapon | armor | trinket. atk/def are the stat bonuses.
// Tiers: worn -> fine -> rare -> emberforged (upgradeTo chains, null = max).
// upgradeCost is gold to upgrade to the next tier.

export const GEAR = [
  // --- Weapons ---
  { id: 'worn_stick', name: 'Worn Stick', slot: 'weapon', atk: 3, def: 0, desc: 'A sturdy stick. It has seen things. It has also hit things.', upgradeTo: 'fine_club', upgradeCost: 40 },
  { id: 'fine_club', name: 'Fine Club', slot: 'weapon', atk: 7, def: 0, desc: 'A proper club, sanded smooth and wrapped in red ribbon.', upgradeTo: 'rare_maul', upgradeCost: 150 },
  { id: 'rare_maul', name: 'Rare Maul', slot: 'weapon', atk: 13, def: 0, desc: 'A heavy maul with an ember core. It hums when you swing it.', upgradeTo: 'emberforged_maul', upgradeCost: 400 },
  { id: 'emberforged_maul', name: 'Emberforged Maul', slot: 'weapon', atk: 22, def: 2, desc: 'Forged in living ember. Hits like a small sunset.', upgradeTo: null, upgradeCost: null },
  { id: 'worn_dagger', name: 'Worn Dagger', slot: 'weapon', atk: 4, def: 0, desc: 'A chipped dagger, quick and honest.', upgradeTo: 'fine_blade', upgradeCost: 50 },
  { id: 'fine_blade', name: 'Fine Blade', slot: 'weapon', atk: 8, def: 0, desc: 'A slim blade that catches the light just right.', upgradeTo: 'rare_moonblade', upgradeCost: 180 },
  { id: 'rare_moonblade', name: 'Rare Moonblade', slot: 'weapon', atk: 14, def: 1, desc: 'A blade folded from moonlight and starfall shards. Cold, bright, beautiful.', upgradeTo: 'emberforged_moonblade', upgradeCost: 450 },
  { id: 'emberforged_moonblade', name: 'Emberforged Moonblade', slot: 'weapon', atk: 24, def: 3, desc: 'Moonlight and ember, forged as one. The Hollow King\'s grey cannot stand it.', upgradeTo: null, upgradeCost: null },
  { id: 'worn_wand', name: 'Worn Wand', slot: 'weapon', atk: 5, def: 0, desc: 'A twig wand with a glowcap tip. It sparks when you\'re excited.', upgradeTo: 'fine_wand', upgradeCost: 60 },
  { id: 'fine_wand', name: 'Fine Wand', slot: 'weapon', atk: 9, def: 0, desc: 'A carved wand, warm to the touch, that likes being held.', upgradeTo: 'rare_starwand', upgradeCost: 200 },
  { id: 'rare_starwand', name: 'Rare Starwand', slot: 'weapon', atk: 15, def: 1, desc: 'A wand tipped with a fallen star. It whispers spells you haven\'t learned yet.', upgradeTo: 'emberforged_starwand', upgradeCost: 500 },
  { id: 'emberforged_starwand', name: 'Emberforged Starwand', slot: 'weapon', atk: 25, def: 3, desc: 'Starlight and ember in one wand. Casts like a song.', upgradeTo: null, upgradeCost: null },
  // 2.4.88: more weapon families, matching her 3D collection —
  // scythes, bows, axes and staffs join the upgrade chains.
  { id: 'worn_scythe', name: 'Worn Scythe', slot: 'weapon', atk: 5, def: 0, desc: 'A farm scythe with a wicked curve. The harvest fears it.', upgradeTo: 'fine_scythe', upgradeCost: 70 },
  { id: 'fine_scythe', name: 'Fine Scythe', slot: 'weapon', atk: 10, def: 0, desc: 'A polished scythe, honed thin enough to slice moonbeams.', upgradeTo: 'rare_reaper', upgradeCost: 220 },
  { id: 'rare_reaper', name: 'Rare Reaper Scythe', slot: 'weapon', atk: 17, def: 1, desc: 'A reaper\'s scythe with a violet edge. It sighs when swung.', upgradeTo: 'emberforged_soulscythe', upgradeCost: 550 },
  { id: 'emberforged_soulscythe', name: 'Emberforged Soul Scythe', slot: 'weapon', atk: 27, def: 3, desc: 'A double-bladed soul scythe, ember-lit. The Hollow King flinches at its name.', upgradeTo: null, upgradeCost: null },
  { id: 'worn_bow', name: 'Worn Bow', slot: 'weapon', atk: 4, def: 1, desc: 'A bentwood bow, string a little frayed. Still true.', upgradeTo: 'fine_bow', upgradeCost: 55 },
  { id: 'fine_bow', name: 'Fine Bow', slot: 'weapon', atk: 9, def: 1, desc: 'A recurved bow of dark yew, arrows whispering off it.', upgradeTo: 'rare_nightbow', upgradeCost: 190 },
  { id: 'rare_nightbow', name: 'Rare Nightshade Bow', slot: 'weapon', atk: 15, def: 2, desc: 'A nightshade bow strung with silver thread. Its arrows glow faintly purple.', upgradeTo: 'emberforged_dawnbow', upgradeCost: 480 },
  { id: 'emberforged_dawnbow', name: 'Emberforged Dawnbow', slot: 'weapon', atk: 25, def: 4, desc: 'A longbow that shoots first light. Every arrow arrives like morning.', upgradeTo: null, upgradeCost: null },
  { id: 'worn_axe', name: 'Worn Axe', slot: 'weapon', atk: 5, def: 0, desc: 'A woodcutter\'s axe, edge nicked. Heavy and honest.', upgradeTo: 'fine_axe', upgradeCost: 60 },
  { id: 'fine_axe', name: 'Fine War Axe', slot: 'weapon', atk: 10, def: 1, desc: 'A bearded war axe, balanced for a long fight.', upgradeTo: 'rare_emberaxe', upgradeCost: 210 },
  { id: 'rare_emberaxe', name: 'Rare Ember Axe', slot: 'weapon', atk: 16, def: 2, desc: 'An axe with an ember heart in its head. Sparks on every swing.', upgradeTo: 'emberforged_waraxe', upgradeCost: 520 },
  { id: 'emberforged_waraxe', name: 'Emberforged War Axe', slot: 'weapon', atk: 26, def: 4, desc: 'Forged where the ember river runs. Doors, shields, gloom — all split.', upgradeTo: null, upgradeCost: null },
  { id: 'worn_staff', name: 'Worn Staff', slot: 'weapon', atk: 4, def: 2, desc: 'A walking staff, good for leaning and bonking.', upgradeTo: 'fine_staff', upgradeCost: 50 },
  { id: 'fine_staff', name: 'Fine Moon Staff', slot: 'weapon', atk: 8, def: 3, desc: 'A moon staff with a pale orb. It glows when she is near.', upgradeTo: 'rare_orbstaff', upgradeCost: 200 },
  { id: 'rare_orbstaff', name: 'Rare Orb Staff', slot: 'weapon', atk: 14, def: 4, desc: 'An orb staff caged in silver rings. The orb dreams of storms.', upgradeTo: 'emberforged_orbstaff', upgradeCost: 500 },
  { id: 'emberforged_orbstaff', name: 'Emberforged Orb Staff', slot: 'weapon', atk: 24, def: 5, desc: 'Ember and starlight caged together. The grey cannot look at it directly.', upgradeTo: null, upgradeCost: null },
  // --- Armor ---
  { id: 'worn_cloak', name: 'Worn Cloak', slot: 'armor', atk: 0, def: 3, desc: 'A patched black cloak. Cozy, at least.', upgradeTo: 'fine_cloak', upgradeCost: 40 },
  { id: 'fine_cloak', name: 'Fine Cloak', slot: 'armor', atk: 0, def: 7, desc: 'A fine cloak lined with soft red. Warm and a little dramatic.', upgradeTo: 'rare_shadowcloak', upgradeCost: 150 },
  { id: 'rare_shadowcloak', name: 'Rare Shadowcloak', slot: 'armor', atk: 1, def: 13, desc: 'A cloak woven from twilight itself. Shadows slide off it.', upgradeTo: 'emberforged_shadowcloak', upgradeCost: 400 },
  { id: 'emberforged_shadowcloak', name: 'Emberforged Shadowcloak', slot: 'armor', atk: 2, def: 22, desc: 'Twilight and ember, stitched together. The dark protects you now.', upgradeTo: null, upgradeCost: null },
  { id: 'worn_leather', name: 'Worn Leather', slot: 'armor', atk: 0, def: 4, desc: 'Scuffed leather armor. Smells like the woods.', upgradeTo: 'fine_leather', upgradeCost: 50 },
  { id: 'fine_leather', name: 'Fine Leather', slot: 'armor', atk: 0, def: 8, desc: 'Supple leather, dyed deep red, fitted just right.', upgradeTo: 'rare_briarplate', upgradeCost: 180 },
  { id: 'rare_briarplate', name: 'Rare Briarplate', slot: 'armor', atk: 1, def: 14, desc: 'Plate grown from living briar, blooming with tiny roses. Pretty and hard as stone.', upgradeTo: 'emberforged_briarplate', upgradeCost: 450 },
  { id: 'emberforged_briarplate', name: 'Emberforged Briarplate', slot: 'armor', atk: 2, def: 24, desc: 'Briar and ember, blooming with fire-roses. Beautiful and unbreakable.', upgradeTo: null, upgradeCost: null },
  // --- Trinkets ---
  { id: 'lucky_button', name: 'Lucky Button', slot: 'trinket', atk: 1, def: 1, desc: 'A shiny button found on the road. Probably lucky. Definitely cute.', upgradeTo: 'silver_charm', upgradeCost: 60 },
  { id: 'silver_charm', name: 'Silver Charm', slot: 'trinket', atk: 2, def: 2, desc: 'A little silver charm shaped like a moon. Warm when danger is near.', upgradeTo: 'ember_heart_charm', upgradeCost: 200 },
  { id: 'ember_heart_charm', name: 'Ember Heart Charm', slot: 'trinket', atk: 4, def: 4, desc: 'A heart of living ember in a silver cage. Beats in time with yours.', upgradeTo: null, upgradeCost: null },
  { id: 'moonpetal_brooch', name: 'Moonpetal Brooch', slot: 'trinket', atk: 0, def: 3, desc: 'A silver moonpetal that never wilts. Smells faintly of the meadow at dusk.', upgradeTo: 'starfall_brooch', upgradeCost: 180 },
  { id: 'starfall_brooch', name: 'Starfall Brooch', slot: 'trinket', atk: 3, def: 5, desc: 'A brooch set with a fallen-star chip. It glints even in the dark.', upgradeTo: null, upgradeCost: null },
  // --- Epic gear sets (2.4.89): oversized glamour gear matching her 3D
  // collection. stats carry the full stat block (attack, special, armor,
  // toughness, spirit, dodge, health, recover, glamour, style); set
  // bonuses live in rpg-systems. Matching all three unlocks the special.
  { id: 'moonsteel_blade', name: 'Moonfall Greatsword', slot: 'weapon', set: 'moonsteel', atk: 30, def: 4, stats: { attack: 30, special: 18, spirit: 14, glamour: 16, style: 18 }, special: { name: 'Moonfall Waltz', desc: 'A spinning moonlit waltz of cuts — spirit makes every step land harder.' }, desc: 'An oversized moonsteel greatsword that hums with moonlight.', upgradeTo: null, upgradeCost: null },
  { id: 'moonsteel_plate', name: 'Moonsteel Plate', slot: 'armor', set: 'moonsteel', atk: 2, def: 26, stats: { armor: 26, toughness: 16, health: 30, spirit: 8, glamour: 10, style: 12 }, desc: 'Moonsteel plate with a glowing chest gem and floating shards.', upgradeTo: null, upgradeCost: null },
  { id: 'moonsteel_charm', name: 'Moonsteel Charm', slot: 'trinket', set: 'moonsteel', atk: 3, def: 5, stats: { dodge: 12, recover: 10, spirit: 10, glamour: 12, style: 12 }, desc: 'A crescent charm that steadies the heart mid-battle.', upgradeTo: null, upgradeCost: null },
  { id: 'crimson_rose_katana', name: 'Crimson Rose Katana', slot: 'weapon', set: 'crimson_rose', atk: 26, def: 2, stats: { attack: 26, special: 16, dodge: 12, glamour: 14, style: 16 }, special: { name: 'Crimson Petal Cut', desc: 'One perfect draw-cut through a storm of rose petals.' }, desc: 'A rose-etched katana, beautiful and merciless.', upgradeTo: null, upgradeCost: null },
  { id: 'crimson_rose_armor', name: 'Crimson Rose Armor', slot: 'armor', set: 'crimson_rose', atk: 2, def: 20, stats: { armor: 20, toughness: 12, dodge: 8, health: 22, style: 12 }, desc: 'Rose-briar armor blooming with dark petals.', upgradeTo: null, upgradeCost: null },
  { id: 'crimson_rose_charm', name: 'Crimson Rose Charm', slot: 'trinket', set: 'crimson_rose', atk: 2, def: 4, stats: { spirit: 10, dodge: 8, recover: 8, glamour: 12, style: 10 }, desc: 'A pressed black rose in glass. It never wilts.', upgradeTo: null, upgradeCost: null },
  { id: 'emberfall_orbstaff', name: 'Emberfall Orb Staff', slot: 'weapon', set: 'emberfall', atk: 24, def: 5, stats: { attack: 24, special: 22, spirit: 18, glamour: 12, style: 14 }, special: { name: 'Emberfall Nova', desc: 'The orb bursts into a falling star of embers.' }, desc: 'An orb staff caged in ember rings, dreaming of storms.', upgradeTo: null, upgradeCost: null },
  { id: 'emberfall_armor', name: 'Emberfall Armor', slot: 'armor', set: 'emberfall', atk: 2, def: 22, stats: { armor: 22, toughness: 14, health: 26, spirit: 10, style: 10 }, desc: 'Ember-lit armor warm as a hearth in winter.', upgradeTo: null, upgradeCost: null },
  { id: 'emberfall_charm', name: 'Emberfall Charm', slot: 'trinket', set: 'emberfall', atk: 2, def: 4, stats: { recover: 12, spirit: 12, health: 14, glamour: 10, style: 10 }, desc: 'A living ember in a silver cage, beating with your heart.', upgradeTo: null, upgradeCost: null },
  { id: 'soulharvest_scythe', name: 'Soulharvest Scythe', slot: 'weapon', set: 'soulharvest', atk: 28, def: 3, stats: { attack: 28, special: 20, spirit: 16, dodge: 8, style: 14 }, special: { name: 'Soul Harvest', desc: 'The scythe reaps light itself — spirit feeds the harvest.' }, desc: 'A double-bladed soul scythe with a violet edge.', upgradeTo: null, upgradeCost: null },
  { id: 'soulharvest_armor', name: 'Soulharvest Armor', slot: 'armor', set: 'soulharvest', atk: 2, def: 24, stats: { armor: 24, toughness: 18, health: 28, spirit: 8, style: 10 }, desc: 'Twilight plate that drinks the grey and gives back strength.', upgradeTo: null, upgradeCost: null },
  { id: 'soulharvest_charm', name: 'Soulharvest Charm', slot: 'trinket', set: 'soulharvest', atk: 2, def: 4, stats: { spirit: 14, recover: 10, dodge: 6, glamour: 8, style: 10 }, desc: 'A wisp in a locket. It whispers encouragement.', upgradeTo: null, upgradeCost: null },
  { id: 'starfall_spear', name: 'Starfall Spear', slot: 'weapon', set: 'starfall', atk: 27, def: 3, stats: { attack: 27, special: 17, dodge: 10, glamour: 14, style: 16 }, special: { name: 'Starfall Lance', desc: 'A lance of falling starlight, thrown true.' }, desc: 'A spear tipped with a fallen star.', upgradeTo: null, upgradeCost: null },
  { id: 'starfall_armor', name: 'Starfall Armor', slot: 'armor', set: 'starfall', atk: 2, def: 21, stats: { armor: 21, toughness: 13, health: 24, dodge: 6, style: 12 }, desc: 'Armor dusted with starlight, bright even underground.', upgradeTo: null, upgradeCost: null },
  { id: 'starfall_charm', name: 'Starfall Charm', slot: 'trinket', set: 'starfall', atk: 3, def: 4, stats: { dodge: 12, spirit: 10, glamour: 12, style: 12 }, desc: 'A star chip that glints when danger is near.', upgradeTo: null, upgradeCost: null },
  { id: 'nightshade_halo_bow', name: 'Nightshade Halo Bow', slot: 'weapon', set: 'nightshade', atk: 25, def: 4, stats: { attack: 25, special: 19, dodge: 14, glamour: 16, style: 16 }, special: { name: 'Halo Rain', desc: 'A rain of halo-lit arrows from a clear night sky.' }, desc: 'A halo bow strung with silver thread and moonlight.', upgradeTo: null, upgradeCost: null },
  { id: 'nightshade_armor', name: 'Nightshade Armor', slot: 'armor', set: 'nightshade', atk: 2, def: 19, stats: { armor: 19, toughness: 11, dodge: 12, health: 20, style: 12 }, desc: 'Nightshade weave, light as shadow, tough as briar.', upgradeTo: null, upgradeCost: null },
  { id: 'nightshade_charm', name: 'Nightshade Charm', slot: 'trinket', set: 'nightshade', atk: 2, def: 4, stats: { dodge: 14, recover: 8, spirit: 8, glamour: 12, style: 10 }, desc: 'A nightshade bloom that opens only for its wearer.', upgradeTo: null, upgradeCost: null },
  { id: 'buster_blade', name: 'Buster Blade', slot: 'weapon', set: 'buster', atk: 32, def: 2, stats: { attack: 32, special: 16, toughness: 10, glamour: 10, style: 14 }, special: { name: 'Buster Break', desc: 'One enormous overhead break. Doors, shields, gloom — split.' }, desc: 'An enormous slab of a blade. Subtlety not included.', upgradeTo: null, upgradeCost: null },
  { id: 'buster_armor', name: 'Buster Armor', slot: 'armor', set: 'buster', atk: 2, def: 28, stats: { armor: 28, toughness: 20, health: 34, style: 10 }, desc: 'Heavy plate that shrugs off the worst of it.', upgradeTo: null, upgradeCost: null },
  { id: 'buster_charm', name: 'Buster Charm', slot: 'trinket', set: 'buster', atk: 2, def: 5, stats: { toughness: 12, health: 18, recover: 8, style: 10 }, desc: 'An iron charm, heavy in the palm, steady in a fight.', upgradeTo: null, upgradeCost: null },
];

// ----------------------------------------------------------------------------
// ITEMS
// ----------------------------------------------------------------------------
// {id, name, kind, desc, effect}
// kind: potion | charm | quest | utility. effect is plain-words, systems
// implement the numbers (see rpg-systems.js).

export const ITEMS = [
  { id: 'healing_potion', name: 'Healing Potion', kind: 'potion', desc: 'Warm red potion. Restores HP. Tastes like cherries and courage.', effect: 'restore_hp' },
  { id: 'mana_potion', name: 'Mana Potion', kind: 'potion', desc: 'Cool blue potion. Restores MP. Tastes like rain.', effect: 'restore_mp' },
  { id: 'antidote', name: 'Antidote', kind: 'potion', desc: 'Bitter green potion. Cures poison and gloom-sickness.', effect: 'cure_poison' },
  { id: 'charm_tea', name: 'Charm Tea', kind: 'potion', desc: 'Sweet pink tea in a little bottle. Boosts charm for a while — great for befriending.', effect: 'boost_charm' },
  { id: 'shadow_oil', name: 'Shadow Oil', kind: 'potion', desc: 'Dark, slick oil. Coats a weapon so it hits shade creatures harder.', effect: 'boost_vs_shade' },
  { id: 'ember_salve', name: 'Ember Salve', kind: 'potion', desc: 'A warm golden salve. Heals burns and restores a little HP over time.', effect: 'heal_over_time' },
  { id: 'bind_stone', name: 'Bind Stone', kind: 'utility', desc: 'A smooth stone that glows when a wild creature is weak enough to bind. Trainers never leave home without one.', effect: 'enable_bind' },
  { id: 'friendship_ribbon', name: 'Friendship Ribbon', kind: 'charm', desc: 'A ribbon braided from four colors — one for each hero. Gift it to an NPC to gain friendship fast.', effect: 'gift_friendship' },
  { id: 'moon_lantern', name: 'Moon Lantern', kind: 'utility', desc: 'A little lantern that burns with moonlight. Lights dark places and scares off hollow things.', effect: 'light_dark' },
  { id: 'grey_sample', name: 'Grey Sample', kind: 'quest', desc: 'A jar of the grey dust the Hollow King leaves behind. Cold to the touch. Sister Wren wants to study it.', effect: 'quest_item' },
  { id: 'mine_key', name: 'Mine Key', kind: 'quest', desc: 'A heavy iron key from the Hollow Mine. Opens the deep gate.', effect: 'quest_item' },
  { id: 'star_map', name: 'Star Map', kind: 'quest', desc: 'A map of the fallen stars, drawn by the Star Scribe. Shows the way to the locked door.', effect: 'quest_item' },
  { id: 'moonpetal_bouquet', name: 'Moonpetal Bouquet', kind: 'quest', desc: 'A bouquet of fresh moonpetals, tied with red ribbon. For someone who needs cheering up.', effect: 'quest_item' },
  { id: 'hollow_crown_shard', name: 'Hollow Crown Shard', kind: 'quest', desc: 'A shard of the Hollow King\'s crown, taken from the mine. It whispers. Don\'t listen.', effect: 'quest_item' },
];

// ----------------------------------------------------------------------------
// MATERIALS (harvestables)
// ----------------------------------------------------------------------------
// {id, name, desc, nodes:[harvest node ids that yield it], rarity}

export const MATERIALS = [
  { id: 'moonpetal', name: 'Moonpetal', desc: 'A silver petal that opens at dusk. Soft, glowing, smells like night rain.', nodes: ['moonpetal_field'], rarity: 'common' },
  { id: 'ember_shard', name: 'Ember Shard', desc: 'A chip of living ember, warm as a coal. The town lamps burn on these.', nodes: ['ember_vein', 'lamp_moths'], rarity: 'common' },
  { id: 'gloomcap', name: 'Gloomcap', desc: 'A pale mushroom that grows in the marsh dark. Bog Sister swears by it.', nodes: ['gloomcap_bed', 'glowcap_patch'], rarity: 'common' },
  { id: 'thorn_vine', name: 'Thorn Vine', desc: 'A tough green vine with tiny rose thorns. Stronger than rope, prettier too.', nodes: ['thorn_bramble'], rarity: 'common' },
  { id: 'glowcap', name: 'Glowcap', desc: 'A mushroom that glows soft blue. Lights the woods like little lamps.', nodes: ['glowcap_patch'], rarity: 'common' },
  { id: 'marsh_moss', name: 'Marsh Moss', desc: 'Soft silver moss from the marsh edge. Good for salves and soft pillows.', nodes: ['marsh_reeds'], rarity: 'common' },
  { id: 'starfall_dust', name: 'Starfall Dust', desc: 'Dust from a fallen star. Warm, glittering, and a little bit magic.', nodes: ['starfall_shard', 'ruin_moss'], rarity: 'rare' },
  { id: 'blackwater', name: 'Blackwater', desc: 'Dark marsh water in a bottle. Cold, still, and full of old secrets.', nodes: ['blackwater_pool'], rarity: 'common' },
  { id: 'meadow_herb', name: 'Meadow Herb', desc: 'A sweet green herb from the meadow. Good in tea, better in potions.', nodes: ['meadow_herbs', 'woodland_herbs', 'town_herb_box'], rarity: 'common' },
  { id: 'dew_drop', name: 'Dew Drop', desc: 'A drop of pure morning dew, bottled at dawn. Clear as a promise.', nodes: ['dew_pool'], rarity: 'common' },
  { id: 'crystal_shard', name: 'Crystal Shard', desc: 'A sharp little crystal from the deep mine seams. Catches light and holds it.', nodes: ['crystal_seam'], rarity: 'rare' },
  { id: 'ruin_moss', name: 'Ruin Moss', desc: 'Ancient moss from the fallen-star stones. Older than the town, softer than velvet.', nodes: ['ruin_moss'], rarity: 'rare' },
];

// Harvest node ids used by AREAS.harvestNodes, with what they yield.
// (Nodes themselves live here so areas stay tidy.)
export const HARVEST_NODES = [
  { id: 'town_herb_box', name: 'Town Herb Box', area: 'emberfall_town', yields: ['meadow_herb'] },
  { id: 'lamp_moths', name: 'Lamp Moths', area: 'emberfall_town', yields: ['ember_shard'] },
  { id: 'thorn_bramble', name: 'Thorn Bramble', area: 'whisper_woods', yields: ['thorn_vine'] },
  { id: 'glowcap_patch', name: 'Glowcap Patch', area: 'whisper_woods', yields: ['glowcap', 'gloomcap'] },
  { id: 'woodland_herbs', name: 'Woodland Herbs', area: 'whisper_woods', yields: ['meadow_herb'] },
  { id: 'gloomcap_bed', name: 'Gloomcap Bed', area: 'gloom_marsh', yields: ['gloomcap'] },
  { id: 'marsh_reeds', name: 'Marsh Reeds', area: 'gloom_marsh', yields: ['marsh_moss'] },
  { id: 'blackwater_pool', name: 'Blackwater Pool', area: 'gloom_marsh', yields: ['blackwater'] },
  { id: 'ember_vein', name: 'Ember Vein', area: 'hollow_mine', yields: ['ember_shard'] },
  { id: 'crystal_seam', name: 'Crystal Seam', area: 'hollow_mine', yields: ['crystal_shard'] },
  { id: 'starfall_shard', name: 'Starfall Shard', area: 'starfall_ruins', yields: ['starfall_dust'] },
  { id: 'ruin_moss', name: 'Ruin Moss', area: 'starfall_ruins', yields: ['ruin_moss', 'starfall_dust'] },
  { id: 'moonpetal_field', name: 'Moonpetal Field', area: 'moonpetal_meadow', yields: ['moonpetal'] },
  { id: 'meadow_herbs', name: 'Meadow Herbs', area: 'moonpetal_meadow', yields: ['meadow_herb'] },
  { id: 'dew_pool', name: 'Dew Pool', area: 'moonpetal_meadow', yields: ['dew_drop'] },
];

// ----------------------------------------------------------------------------
// RECIPES (alchemy / crafting)
// ----------------------------------------------------------------------------
// {id, name, needs:{materialId: count}, result:{itemId, count}}

export const RECIPES = [
  { id: 'brew_healing_potion', name: 'Brew Healing Potion', needs: { meadow_herb: 2, dew_drop: 1 }, result: { item: 'healing_potion', count: 1 } },
  { id: 'brew_mana_potion', name: 'Brew Mana Potion', needs: { glowcap: 2, blackwater: 1 }, result: { item: 'mana_potion', count: 1 } },
  { id: 'brew_antidote', name: 'Brew Antidote', needs: { gloomcap: 1, meadow_herb: 1, dew_drop: 1 }, result: { item: 'antidote', count: 1 } },
  { id: 'brew_charm_tea', name: 'Brew Charm Tea', needs: { moonpetal: 2, meadow_herb: 1 }, result: { item: 'charm_tea', count: 1 } },
  { id: 'brew_shadow_oil', name: 'Brew Shadow Oil', needs: { blackwater: 2, gloomcap: 1 }, result: { item: 'shadow_oil', count: 1 } },
  { id: 'brew_ember_salve', name: 'Brew Ember Salve', needs: { ember_shard: 1, marsh_moss: 2 }, result: { item: 'ember_salve', count: 1 } },
  { id: 'craft_bind_stone', name: 'Craft Bind Stone', needs: { crystal_shard: 1, ember_shard: 1 }, result: { item: 'bind_stone', count: 1 } },
  { id: 'craft_friendship_ribbon', name: 'Craft Friendship Ribbon', needs: { thorn_vine: 1, moonpetal: 1, starfall_dust: 1 }, result: { item: 'friendship_ribbon', count: 1 } },
  { id: 'craft_moon_lantern', name: 'Craft Moon Lantern', needs: { glowcap: 2, crystal_shard: 1, ember_shard: 1 }, result: { item: 'moon_lantern', count: 1 } },
  { id: 'brew_moonpetal_elixir', name: 'Brew Moonpetal Elixir', needs: { moonpetal: 3, starfall_dust: 1, dew_drop: 2 }, result: { item: 'healing_potion', count: 3 } },
];

// ----------------------------------------------------------------------------
// STORY — Chapter 1: "The Grey Is Spreading"
// ----------------------------------------------------------------------------
// The Hollow King is draining the color, the friendship, and the creatures
// out of Emberfall. Chapter 1: the four heroes gather in Emberfall town,
// investigate the draining, clear Hollow Mine, and end at a locked door
// under Starfall Ruins — the hook for chapter 2.

export const STORY = {
  title: 'Emberfall',
  chapter: 1,
  chapterTitle: 'The Grey Is Spreading',
  villain: {
    name: 'The Hollow King',
    desc: 'A king with no heart and no color, who rules a grey hollow under the world. He sends his Herald to collect what he cannot feel: color, friendship, and creatures. He does not hate Emberfall — he envies it, and envy is worse.',
  },
  arc: [
    'The town lamps burn grey instead of gold, and the flowers in Emberfall town have lost their color. Mara Lantern calls the four heroes home.',
    'The heroes gather at the town square — Tony, Autumn, Aimmianna, and Summer, together for the first time in a long while — and promise to find out what is draining their world.',
    'Following the grey patches, they help the townsfolk, gather clues from the woods and the marsh, and learn the draining started in Hollow Mine.',
    'They clear Hollow Mine, free Digger Mole\'s crew, and face the Hollow Herald — who warns them the King is only getting started.',
    'At Starfall Ruins, the Star Scribe reads the fallen-star writing: the King is coming for the heart of Emberfall itself, and the door under the ruins is where it begins.',
    'Chapter 1 ends with the four heroes standing before a locked door humming with hollow cold — and a whisper from inside that knows all their names.',
  ],
  hooks: [
    'What is behind the locked door under Starfall Ruins?',
    'Who was the Hollow King before he was hollow?',
    'Can a drained creature ever get its color back — and what does it cost?',
    'The Star Scribe\'s map points somewhere new: the Emberfall coast (chapter 2).',
  ],
};

// ----------------------------------------------------------------------------
// QUESTS
// ----------------------------------------------------------------------------
// {id, title, giver, desc, type:'main|side',
//  stages:[{text, objective:{kind, target, count}}],
//  rewards:{gold, xp, items[], friendship?}}
// giver: npc id, hero id, or 'none'.
// friendship: {npcId: amount} friendship gained on completion.
// Objective kinds: talk | kill | collect | harvest | bind | craft | visit | deliver.

export const QUESTS = [
  // --- MAIN CHAIN (chapter 1, ~6 quests) ---
  {
    id: 'main_gathering', title: 'The Gathering', giver: 'mara_lantern', type: 'main',
    desc: 'The town lamps are burning grey. Mara Lantern has called all four heroes home to Emberfall town. Come to the square and hear what she has to say.',
    stages: [
      { text: 'Meet Mara Lantern in Emberfall town.', objective: { kind: 'talk', target: 'mara_lantern', count: 1 } },
      { text: 'Gather the four heroes at the town square.', objective: { kind: 'visit', target: 'emberfall_town', count: 1 } },
      { text: 'Talk to Sister Wren about the grey.', objective: { kind: 'talk', target: 'sister_wren', count: 1 } },
    ],
    rewards: { gold: 50, xp: 100, items: ['bind_stone'], friendship: { mara_lantern: 1 } },
  },
  {
    id: 'main_grey_patches', title: 'Grey Patches', giver: 'sister_wren', type: 'main',
    desc: 'Sister Wren says the grey is spreading from the wilds. Check the Whisper Woods and the Gloom Marsh, and bring back a sample of the grey dust so she can study it.',
    stages: [
      { text: 'Visit the Whisper Woods and look for grey patches.', objective: { kind: 'visit', target: 'whisper_woods', count: 1 } },
      { text: 'Visit the Gloom Marsh and look for grey patches.', objective: { kind: 'visit', target: 'gloom_marsh', count: 1 } },
      { text: 'Collect a grey sample from the wilds.', objective: { kind: 'collect', target: 'grey_sample', count: 1 } },
      { text: 'Bring the grey sample to Sister Wren.', objective: { kind: 'deliver', target: 'sister_wren', count: 1 } },
    ],
    rewards: { gold: 80, xp: 150, items: ['moon_lantern'], friendship: { sister_wren: 1 } },
  },
  {
    id: 'main_woods_and_marsh', title: 'Friends in Dark Places', giver: 'willow_wisp', type: 'main',
    desc: 'The woods and the marsh are scared, not mean. Willow Wisp and the Gloam Fisher need help: calm the wild creatures the draining has frightened, and bind one to show it the world is still kind.',
    stages: [
      { text: 'Talk to Thorn Mother in the Whisper Woods.', objective: { kind: 'talk', target: 'thorn_mother', count: 1 } },
      { text: 'Talk to the Gloam Fisher in the Gloom Marsh.', objective: { kind: 'talk', target: 'gloam_fisher', count: 1 } },
      { text: 'Bind a wild creature and bring it home.', objective: { kind: 'bind', target: 'any', count: 1 } },
    ],
    rewards: { gold: 100, xp: 200, items: ['bind_stone', 'charm_tea'], friendship: { willow_wisp: 1, thorn_mother: 1, gloam_fisher: 1 } },
  },
  {
    id: 'main_into_the_mine', title: 'Into Hollow Mine', giver: 'old_brin', type: 'main',
    desc: 'Old Brin is sure of it now: the draining started in Hollow Mine. Digger Mole\'s crew is trapped in the deep tunnels, and the lanterns down there burn grey. Bring a moon lantern and go in.',
    stages: [
      { text: 'Talk to Old Brin about the mine.', objective: { kind: 'talk', target: 'old_brin', count: 1 } },
      { text: 'Enter Hollow Mine.', objective: { kind: 'visit', target: 'hollow_mine', count: 1 } },
      { text: 'Find Digger Mole in the deep tunnels.', objective: { kind: 'talk', target: 'digger_mole', count: 1 } },
      { text: 'Clear the hollow creatures from the mine.', objective: { kind: 'kill', target: 'hollow_bat', count: 3 } },
    ],
    rewards: { gold: 150, xp: 300, items: ['mine_key', 'healing_potion'], friendship: { old_brin: 1, digger_mole: 2 } },
  },
  {
    id: 'main_herald', title: 'The Hollow Herald', giver: 'digger_mole', type: 'main',
    desc: 'The mine is clear — but the Herald is waiting at the deep gate, speaking for the Hollow King. Face it, take the crown shard it leaves behind, and hear what the King wants.',
    stages: [
      { text: 'Open the deep gate with the mine key.', objective: { kind: 'visit', target: 'hollow_mine', count: 1 } },
      { text: 'Defeat the Hollow Herald.', objective: { kind: 'kill', target: 'hollow_herald', count: 1 } },
      { text: 'Collect the hollow crown shard.', objective: { kind: 'collect', target: 'hollow_crown_shard', count: 1 } },
    ],
    rewards: { gold: 200, xp: 400, items: ['shadow_oil', 'ember_salve'], friendship: { digger_mole: 1 } },
  },
  {
    id: 'main_starfall_door', title: 'The Door Under the Ruins', giver: 'star_scribe', type: 'main',
    desc: 'The Star Scribe has read the fallen-star writing: the Hollow King is coming for the heart of Emberfall, and the door under Starfall Ruins is where it begins. Go to the ruins, read the stones, and stand before the door. Chapter 1 ends here — for now.',
    stages: [
      { text: 'Talk to the Star Scribe at Starfall Ruins.', objective: { kind: 'talk', target: 'star_scribe', count: 1 } },
      { text: 'Visit Starfall Ruins and read the fallen-star stones.', objective: { kind: 'visit', target: 'starfall_ruins', count: 1 } },
      { text: 'Stand before the locked door under the ruins.', objective: { kind: 'visit', target: 'starfall_ruins', count: 1 } },
    ],
    rewards: { gold: 250, xp: 500, items: ['star_map', 'moonpetal_bouquet'], friendship: { star_scribe: 2 } },
  },

  // --- SIDE QUESTS (character-driven, collection, creature) ---
  {
    id: 'side_pips_buns', title: 'Pip\'s Moonpetal Buns', giver: 'pip_the_baker', type: 'side',
    desc: 'Pip\'s oven light is going grey and her buns have lost their glow. She needs moonpetals from the meadow to bake the batch that will cheer the whole town up.',
    stages: [
      { text: 'Harvest moonpetals in Moonpetal Meadow.', objective: { kind: 'harvest', target: 'moonpetal', count: 5 } },
      { text: 'Bring the moonpetals to Pip.', objective: { kind: 'deliver', target: 'pip_the_baker', count: 1 } },
    ],
    rewards: { gold: 60, xp: 120, items: ['healing_potion'], friendship: { pip_the_baker: 2 } },
  },
  {
    id: 'side_brins_lantern', title: 'Old Brin\'s Lantern', giver: 'old_brin', type: 'side',
    desc: 'Old Brin\'s mining lantern has gone out for good. He misses the warm light — it was his father\'s. Gather ember shards and help him light it again.',
    stages: [
      { text: 'Collect ember shards.', objective: { kind: 'collect', target: 'ember_shard', count: 4 } },
      { text: 'Bring the ember shards to Old Brin.', objective: { kind: 'deliver', target: 'old_brin', count: 1 } },
    ],
    rewards: { gold: 70, xp: 130, items: ['moon_lantern'], friendship: { old_brin: 2 } },
  },
  {
    id: 'side_willows_song', title: 'Willow\'s Lost Song', giver: 'willow_wisp', type: 'side',
    desc: 'Willow Wisp has forgotten her song — the trees stopped humming when the grey came. She needs someone to sit with her in the woods and sing it back, one verse at a time.',
    stages: [
      { text: 'Sit with Willow Wisp in the Whisper Woods.', objective: { kind: 'talk', target: 'willow_wisp', count: 1 } },
      { text: 'Find the three verses hidden in the woods.', objective: { kind: 'collect', target: 'glowcap', count: 3 } },
      { text: 'Sing the song back to Willow.', objective: { kind: 'talk', target: 'willow_wisp', count: 1 } },
    ],
    rewards: { gold: 90, xp: 180, items: ['charm_tea'], friendship: { willow_wisp: 2, thorn_mother: 1 } },
  },
  {
    id: 'side_bog_sisters_tea', title: 'Bog Sister\'s Tea', giver: 'bog_sister', type: 'side',
    desc: 'Bog Sister is out of gloomcap for her healing tea, and half the marsh has a cough. She is grumpy about it, which means she cares a lot. Fetch the gloomcap and she will pretend she is not grateful.',
    stages: [
      { text: 'Harvest gloomcap in the Gloom Marsh.', objective: { kind: 'harvest', target: 'gloomcap', count: 4 } },
      { text: 'Bring the gloomcap to Bog Sister.', objective: { kind: 'deliver', target: 'bog_sister', count: 1 } },
    ],
    rewards: { gold: 60, xp: 120, items: ['antidote', 'ember_salve'], friendship: { bog_sister: 2 } },
  },
  {
    id: 'side_moon_garden', title: 'The Moon Garden', giver: 'moon_gardener', type: 'side',
    desc: 'The Moon Gardener\'s moonpetals are wilting grey at the edges. She needs dew drops and a little company to bring the meadow back to silver.',
    stages: [
      { text: 'Collect dew drops from the meadow.', objective: { kind: 'harvest', target: 'dew_drop', count: 3 } },
      { text: 'Help the Moon Gardener replant the grey petals.', objective: { kind: 'talk', target: 'moon_gardener', count: 1 } },
      { text: 'Craft a moonpetal bouquet for the town square.', objective: { kind: 'craft', target: 'craft_friendship_ribbon', count: 1 } },
    ],
    rewards: { gold: 80, xp: 160, items: ['friendship_ribbon'], friendship: { moon_gardener: 2, mara_lantern: 1 } },
  },
  {
    id: 'side_finns_oddities', title: 'Finn\'s Oddities', giver: 'finn_trader', type: 'side',
    desc: 'Finn Trader will trade you something rare for a set of oddities: a starfall shard, a crystal shard, and a ruin-moss clump. Collectors know a good trade when they see one.',
    stages: [
      { text: 'Collect a starfall dust sample.', objective: { kind: 'collect', target: 'starfall_dust', count: 1 } },
      { text: 'Collect a crystal shard.', objective: { kind: 'collect', target: 'crystal_shard', count: 1 } },
      { text: 'Collect ruin moss.', objective: { kind: 'collect', target: 'ruin_moss', count: 1 } },
      { text: 'Trade the oddities to Finn.', objective: { kind: 'deliver', target: 'finn_trader', count: 1 } },
    ],
    rewards: { gold: 120, xp: 200, items: ['charm_tea', 'mana_potion'], friendship: { finn_trader: 2 } },
  },
  {
    id: 'side_first_friend', title: 'First Friend', giver: 'tony', type: 'side',
    desc: 'Tony wants every hero to have a creature friend of their own. Bind your first wild creature — any one will do — and show it a kind hand.',
    stages: [
      { text: 'Bind any wild creature.', objective: { kind: 'bind', target: 'any', count: 1 } },
      { text: 'Show your new friend to Tony.', objective: { kind: 'talk', target: 'mara_lantern', count: 1 } },
    ],
    rewards: { gold: 50, xp: 150, items: ['bind_stone', 'charm_tea'], friendship: {} },
  },
  {
    id: 'side_moth_light', title: 'Moth Light', giver: 'sister_wren', type: 'side',
    desc: 'Sister Wren\'s shrine candles keep going out in the grey. Moon moths carry the only light that stays lit. Bind a moon moth and let it bless the shrine.',
    stages: [
      { text: 'Bind a moon moth in the meadow or the town.', objective: { kind: 'bind', target: 'moon_moth', count: 1 } },
      { text: 'Bring the moon moth to Sister Wren\'s shrine.', objective: { kind: 'deliver', target: 'sister_wren', count: 1 } },
    ],
    rewards: { gold: 70, xp: 140, items: ['friendship_ribbon'], friendship: { sister_wren: 2 } },
  },
  {
    id: 'side_hollow_rescue', title: 'Hollow Rescue', giver: 'digger_mole', type: 'side',
    desc: 'The Hollow King drained a whole family of hollow bats in the mine — they are grey and scared, not bad. Bind one and bring its color back with kindness and a little ember warmth.',
    stages: [
      { text: 'Bind a hollow bat in Hollow Mine.', objective: { kind: 'bind', target: 'hollow_bat', count: 1 } },
      { text: 'Show the rescued bat to Digger Mole.', objective: { kind: 'talk', target: 'digger_mole', count: 1 } },
    ],
    rewards: { gold: 90, xp: 180, items: ['ember_salve', 'bind_stone'], friendship: { digger_mole: 2 } },
  },
  {
    id: 'side_brew_master', title: 'Brew Master', giver: 'bog_sister', type: 'side',
    desc: 'Bog Sister says a real crafter can brew three potions before lunch. Prove it: brew a healing potion, a mana potion, and an antidote.',
    stages: [
      { text: 'Brew a healing potion.', objective: { kind: 'craft', target: 'brew_healing_potion', count: 1 } },
      { text: 'Brew a mana potion.', objective: { kind: 'craft', target: 'brew_mana_potion', count: 1 } },
      { text: 'Brew an antidote.', objective: { kind: 'craft', target: 'brew_antidote', count: 1 } },
    ],
    rewards: { gold: 100, xp: 200, items: ['charm_tea', 'shadow_oil'], friendship: { bog_sister: 1, pip_the_baker: 1 } },
  },
];

// ----------------------------------------------------------------------------
// PACKS (expansion structure)
// ----------------------------------------------------------------------------
// A pack is a self-contained expansion: new areas, quests, creatures, gear,
// (and optionally npcs, items, materials, recipes, classes).
//
// PACK SHAPE:
//   {
//     id: 'pack2',                 // lowercase_snake, unique
//     title: 'Chapter 2: ...',     // plain-words title
//     chapter: 2,                  // chapter number this pack opens
//     areas: [ ...area objects, same shape as AREAS... ],
//     npcs: [ ...npc objects, same shape as NPCS... ],        // optional
//     quests: [ ...quest objects, same shape as QUESTS... ],
//     creatures: [ ...creature objects, same shape as CREATURES... ],
//     gear: [ ...gear objects, same shape as GEAR... ],
//     items: [ ...item objects, same shape as ITEMS... ],     // optional
//     materials: [ ...material objects... ],                  // optional
//     recipes: [ ...recipe objects, same shape as RECIPES... ], // optional
//     classes: [ ...class objects, same shape as CLASSES... ],  // optional
//   }
//
// RULES for later packs (so the core never breaks):
//   - Only ADD new ids. Never reuse a core id, and never edit a core entry.
//   - New areas may list exits to core areas (and vice versa is done by the
//     pack itself — core areas are not edited; the game links exits both ways).
//   - Quests in a pack may reference core npcs/areas/items, but core quests
//     never reference pack ids.
//   - mergePack(base, pack) returns a NEW merged data object; it never
//     mutates `base` or `pack`, and it throws if any id collides with core.
//   - The game loads packs in order and calls mergePack for each one.
//
// Example pack (chapter 2 hook): the Emberfall coast, where the Star Scribe's
// map points after the locked door. Sketched, not finished — the pack agent
// fills it in.

export const PACKS = [
  {
    id: 'pack2',
    title: 'Chapter 2: The Tide Turns Grey',
    chapter: 2,
    areas: [
      {
        id: 'emberfall_coast', name: 'Emberfall Coast', level: 10,
        desc: 'Where the Star Scribe\'s map points. Grey tide, silver sand, and gulls that fly backwards. Something is draining the sea.',
        exits: ['starfall_ruins', 'moonpetal_meadow'],
        npcs: ['tide_warden'],
        harvestNodes: ['tidepool_rocks', 'driftwood_pile'],
        encounters: ['tide_frog', 'gloom_eel', 'mire_cat'],
        puzzleSpot: 'tide_locked_chest',
      },
    ],
    npcs: [
      { id: 'tide_warden', name: 'Tide Warden', area: 'emberfall_coast', role: 'Coast keeper', desc: 'Keeps the tide charts and the lighthouse. Worried — the sea has gone grey at the edges.', friendshipMax: 10 },
    ],
    quests: [
      {
        id: 'pack2_first_tide', title: 'The Grey Tide', giver: 'tide_warden', type: 'main',
        desc: 'The tide has gone grey, and the Tide Warden needs help. (Chapter 2 main quest — to be finished by the pack agent.)',
        stages: [
          { text: 'Talk to the Tide Warden on the coast.', objective: { kind: 'talk', target: 'tide_warden', count: 1 } },
        ],
        rewards: { gold: 100, xp: 200, items: [], friendship: { tide_warden: 1 } },
      },
    ],
    creatures: [
      {
        id: 'tide_gull', name: 'Tide Gull', type: 'tide',
        desc: 'A gull that flies backwards over the grey tide. It knows the way to the lighthouse.',
        baseHp: 55, baseAtk: 16,
        moves: [
          { id: 'bubble_pop', name: 'Bubble Pop', power: 25, type: 'tide' },
          { id: 'gull_dive', name: 'Gull Dive', power: 45, type: 'tide' },
        ],
        evolvesTo: null, evolveLevel: null,
      },
    ],
    gear: [
      { id: 'tide_charm', name: 'Tide Charm', slot: 'trinket', atk: 2, def: 3, desc: 'A charm of sea-glass and silver. Smells like the coast before the grey came.', upgradeTo: null, upgradeCost: null },
    ],
    items: [],
    materials: [
      { id: 'sea_glass', name: 'Sea Glass', desc: 'Smooth grey-green glass from the tidepools. Pretty, and a little bit magic.', nodes: ['tidepool_rocks'], rarity: 'common' },
    ],
    recipes: [],
    classes: [],
  },
];

// Merge a pack into base data WITHOUT touching core.
// base: {AREAS, NPCS, QUESTS, CREATURES, GEAR, ITEMS, MATERIALS, RECIPES, CLASSES}
// Returns a new object with the same keys, pack entries appended.
// Throws on any id collision with the base (packs only add, never overwrite).
export function mergePack(base, pack) {
  const keys = ['AREAS', 'NPCS', 'QUESTS', 'CREATURES', 'GEAR', 'ITEMS', 'MATERIALS', 'RECIPES', 'CLASSES'];
  const out = {};
  for (const key of keys) {
    const baseList = base[key] || [];
    const packList = pack[key.toLowerCase()] || pack[key] || [];
    const seen = new Set(baseList.map((e) => e.id));
    for (const entry of packList) {
      if (seen.has(entry.id)) {
        throw new Error(`mergePack: id collision in ${key}: "${entry.id}" already exists in base data`);
      }
      seen.add(entry.id);
    }
    out[key] = [...baseList, ...packList];
  }
  return out;
}

// Convenience: the full base data object, for mergePack and the harness.
export const BASE_DATA = {
  TYPES, TYPE_CHART, AREAS, NPCS, CLASSES, HEROES, HERO_AFFINITIES,
  CREATURES, GEAR, ITEMS, MATERIALS, HARVEST_NODES, RECIPES, QUESTS, STORY,
};

export default BASE_DATA;
