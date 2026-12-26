// rpg-battle.js — Emberfall battler
// Fighting-game style combat: light / heavy / special strings, combo meter,
// juggle counter, type matchups, class signatures, bonded creatures, enemy AI.
// Headless-testable: simulateBattle() runs a whole battle with no DOM.
// Plain words, goth, Tony's register. No AI-code/brain content, no Emmi.

import { CREATURES as DATA_CREATURES, TYPE_CHART as DATA_TYPE_CHART, CLASSES as DATA_CLASSES } from './rpg-data.js?v=2.4.92';
import { gearStats as systemsGearStats } from './rpg-systems.js?v=2.4.92'; // 2.4.89: epic gear stats fight for real

// ---------------------------------------------------------------------------
// Fallbacks — if the data file is missing a field, use these instead of crashing.
// ---------------------------------------------------------------------------

const FALLBACK_TYPE_CHART = {
  // chart[attacking type][defending type] = multiplier. 2 = strong, 0.5 = weak, 0 = no effect.
  ember:  { ember: 0.5, tide: 0.5, thorn: 2,   spark: 1,   shade: 1,   light: 1,   charm: 1 },
  tide:   { ember: 2,   tide: 0.5, thorn: 0.5, spark: 1,   shade: 1,   light: 1,   charm: 1 },
  thorn:  { ember: 0.5, tide: 2,   thorn: 0.5, spark: 1,   shade: 1,   light: 1,   charm: 0.5 },
  spark:  { ember: 1,   tide: 2,   thorn: 0.5, spark: 0.5, shade: 1,   light: 1,   charm: 1 },
  shade:  { ember: 1,   tide: 1,   thorn: 1,   spark: 1,   shade: 2,   light: 0.5, charm: 2 },
  light:  { ember: 1,   tide: 1,   thorn: 1,   spark: 1,   shade: 2,   light: 0.5, charm: 1 },
  charm:  { ember: 1,   tide: 1,   thorn: 2,   spark: 1,   shade: 0.5, light: 1,   charm: 0.5 },
};

const FALLBACK_CREATURES = [
  { id: 'emberkit',  name: 'Emberkit',  type: 'ember', baseHp: 40, baseAtk: 12, moves: [{ id: 'ember_nip', name: 'Ember Nip', type: 'ember', power: 20 }], evolvesTo: 'emberfox', evolveLevel: 12 },
  { id: 'emberfox',  name: 'Emberfox',  type: 'ember', baseHp: 70, baseAtk: 20, moves: [{ id: 'ember_bite', name: 'Ember Bite', type: 'ember', power: 35 }] },
  { id: 'tidepup',   name: 'Tidepup',   type: 'tide',  baseHp: 45, baseAtk: 10, moves: [{ id: 'splash', name: 'Splash', type: 'tide', power: 18 }], evolvesTo: 'tidehound', evolveLevel: 12 },
  { id: 'shadebat',  name: 'Shadebat',  type: 'shade', baseHp: 35, baseAtk: 14, moves: [{ id: 'shadow_peck', name: 'Shadow Peck', type: 'shade', power: 22 }] },
  { id: 'thornbun',  name: 'Thornbun',  type: 'thorn', baseHp: 42, baseAtk: 11, moves: [{ id: 'thorn_tap', name: 'Thorn Tap', type: 'thorn', power: 19 }] },
  { id: 'sparkmoth', name: 'Sparkmoth', type: 'spark', baseHp: 36, baseAtk: 13, moves: [{ id: 'static_dust', name: 'Static Dust', type: 'spark', power: 21 }] },
  { id: 'lightmoth', name: 'Lightmoth', type: 'light', baseHp: 38, baseAtk: 11, moves: [{ id: 'soft_glow', name: 'Soft Glow', type: 'light', power: 18 }] },
  { id: 'charmkit',  name: 'Charmkit',  type: 'charm', baseHp: 44, baseAtk: 10, moves: [{ id: 'sweet_paw', name: 'Sweet Paw', type: 'charm', power: 18 }] },
];

const FALLBACK_CLASSES = {
  trainer:   { id: 'trainer',   name: 'Creature Trainer',    skills: ['bind', 'train_up'],      signature: 'bind' },
  harmony:   { id: 'harmony',   name: 'Harmony Keeper',      skills: ['harmony_burst', 'kind_words'], signature: 'harmony_burst' },
  collector: { id: 'collector', name: 'Collector Crafter',   skills: ['perfect_blend', 'collectors_eye'], signature: 'perfect_blend' },
  twilight:  { id: 'twilight',  name: 'Twilight All-Rounder', skills: ['shadow_weave', 'borrowed_light'], signature: 'shadow_weave' },
};

// Re-export the chart (fallback if the data file has none yet).
export const TYPE_CHART = (DATA_TYPE_CHART && Object.keys(DATA_TYPE_CHART).length)
  ? DATA_TYPE_CHART
  : FALLBACK_TYPE_CHART;

const CREATURES = (Array.isArray(DATA_CREATURES) && DATA_CREATURES.length) ? DATA_CREATURES : FALLBACK_CREATURES;
const CLASSES = (DATA_CLASSES && Object.keys(DATA_CLASSES).length) ? DATA_CLASSES : FALLBACK_CLASSES;

// Creature lookup by id (data file may use an array or an object map).
function creatureSpecies(id) {
  if (!id) return null;
  if (Array.isArray(CREATURES)) return CREATURES.find((c) => c.id === id) || null;
  return CREATURES[id] || null;
}

// ---------------------------------------------------------------------------
// Combo table — named strings, Killer Instinct style.
// seq: the inputs in order. scale: damage multiplier for each hit in the string
// (later hits hit harder). meter: combo-meter points the finisher is worth.
// ---------------------------------------------------------------------------

export const COMBOS = [
  { id: 'ember_chain',     name: 'Ember Chain',      seq: ['light', 'light', 'heavy'],          scale: [1.0, 1.1, 1.8],  desc: 'Quick jabs, then a heavy ember slam.' },
  { id: 'shadow_weave',    name: 'Shadow Weave',     seq: ['light', 'heavy', 'special'],        scale: [1.0, 1.2, 2.0],  desc: 'A jab, a heavy cross, then a shadow spell.' },
  { id: 'thorn_rush',      name: 'Thorn Rush',       seq: ['heavy', 'light', 'light'],          scale: [1.2, 1.0, 1.1],  desc: 'A heavy opener that keeps them pinned.' },
  { id: 'tide_waltz',      name: 'Tide Waltz',       seq: ['light', 'special', 'light'],        scale: [1.0, 1.5, 1.2],  desc: 'Flow in, spell out, flow back in.' },
  { id: 'spark_breaker',   name: 'Spark Breaker',    seq: ['heavy', 'heavy', 'light'],          scale: [1.2, 1.3, 1.4],  desc: 'Two heavy hits that crack their guard.' },
  { id: 'moonlit_charm',   name: 'Moonlit Charm',    seq: ['special', 'light', 'heavy'],        scale: [1.4, 1.0, 1.8],  desc: 'A charm spell, a jab, a heavy finish.' },
  { id: 'emberfall_finale', name: 'Emberfall Finale', seq: ['light', 'light', 'light', 'heavy'], scale: [1.0, 1.1, 1.2, 2.2], desc: 'The long chain. Four hits, one big ending.' },
  { id: 'grave_song',      name: 'Grave Song',       seq: ['heavy', 'special', 'heavy'],        scale: [1.2, 1.6, 1.9],  desc: 'Heavy, spell, heavy. Sings them to sleep.' },
];

// Character affinities — small bonuses when a fighter matches their class affinity.
// Tony / Pokémon, Autumn / MLP, Summer / Hello Kitty, Aimmianna / all-rounder +5% across.
const AFFINITY = {
  tony:      { cls: 'trainer',   bind: 0.10, creatureXp: 0.10 },
  autumn:    { cls: 'harmony',   friendship: 0.10, harmonyPower: 0.10 },
  summer:    { cls: 'collector', drops: 0.10, craftDiscount: 0.10 },
  aimmianna: { cls: 'twilight',  bind: 0.05, friendship: 0.05, drops: 0.05, harmonyPower: 0.05, creatureXp: 0.05 },
};

function affinityFor(member) {
  if (!member || !member.id) return {};
  return AFFINITY[String(member.id).toLowerCase()] || {};
}

const MOVE_POWER = { light: 1.0, heavy: 1.6, special: 1.4 };
const JUGGLE_CAP = 10;          // juggle stops growing after 10 hits in the air
const JUGGLE_BONUS = 0.05;      // +5% damage per juggle hit
const METER_FULL = 100;         // combo meter needed to spend on a signature
const METER_PER_HIT = 12;       // meter gained per landed hit
const METER_HIT_LOSS = 25;      // meter lost when the fighter gets hit
const METER_IDLE_DRAIN = 4;     // meter lost at the end of a round with no hits

// ---------------------------------------------------------------------------
// Type matchups — resolves whatever shape the data chart uses.
// Supports: chart[atk][def] = number, or chart[atk] = { strong:[...], weak:[...], immune:[...] }.
// ---------------------------------------------------------------------------

export function typeMultiplier(atkType, defType) {
  if (!atkType || !defType) return 1;
  const chart = TYPE_CHART || FALLBACK_TYPE_CHART;
  const row = chart[atkType];
  if (row == null) return 1;
  if (typeof row === 'number') return row;
  if (typeof row === 'object') {
    if (typeof row[defType] === 'number') return row[defType];
    if (Array.isArray(row.strong) && row.strong.includes(defType)) return 2;
    if (Array.isArray(row.weak) && row.weak.includes(defType)) return 0.5;
    if (Array.isArray(row.immune) && row.immune.includes(defType)) return 0;
    if (Array.isArray(row.superEffective) && row.superEffective.includes(defType)) return 2;
    if (Array.isArray(row.resisted) && row.resisted.includes(defType)) return 0.5;
    if (Array.isArray(row.noEffect) && row.noEffect.includes(defType)) return 0;
  }
  return 1;
}

function typeWord(mult) {
  if (mult === 0) return 'It does nothing. Immune.';
  if (mult >= 2) return "Super effective! It hits hard.";
  if (mult <= 0.5) return 'Not very strong. Resisted.';
  return '';
}

// ---------------------------------------------------------------------------
// Fighter setup
// ---------------------------------------------------------------------------

function classOf(member) {
  // Coordinator patch (integration): the data file uses long class ids
  // (creature_trainer, harmony_keeper, collector_crafter, twilight_allrounder)
  // while this module's combat logic keys on short ids ('trainer', 'harmony',
  // 'collector', 'twilight'). Normalize here so signatures, Bind, and
  // Borrowed Light dispatch correctly for real saves.
  const SHORT_CLASS = { creature_trainer: 'trainer', harmony_keeper: 'harmony', collector_crafter: 'collector', twilight_allrounder: 'twilight' };
  const LONG_CLASS = { trainer: 'creature_trainer', harmony: 'harmony_keeper', collector: 'collector_crafter', twilight: 'twilight_allrounder' };
  const cls = member && member.cls ? member.cls : 'twilight';
  const want = LONG_CLASS[cls] || cls;
  const raw = (CLASSES && CLASSES[cls]) || (CLASSES && CLASSES[want])
    || Object.values(CLASSES || {}).find((c) => c && (c.id === cls || c.id === want || c.name === cls))
    || FALLBACK_CLASSES[cls] || FALLBACK_CLASSES.twilight;
  const short = SHORT_CLASS[raw.id] || raw.id;
  return Object.assign({}, raw, { id: short });
}

function makeFighter(member, idx) {
  const level = (member && member.level) || 1;
  // 2.4.89: epic gear stats ride into battle — attack feeds atk,
  // health feeds maxHp, armor/toughness cut damage, dodge slips
  // hits, spirit powers specials, recover heals each round,
  // glamour crits and earns Style Points.
  const gs = (member && member.gearStats) || {};
  const maxHp = ((member && member.maxHp) || (60 + level * 12)) + (gs.health || 0);
  const cls = classOf(member);
  return {
    id: (member && member.id) || ('fighter' + idx),
    name: (member && member.name) || ('Fighter ' + (idx + 1)),
    cls: cls.id || 'twilight',
    clsName: cls.name || 'Twilight All-Rounder',
    level,
    xp: (member && member.xp) || 0,
    hp: Math.min(maxHp, (member && member.hp != null) ? member.hp : maxHp),
    maxHp,
    mp: (member && member.mp != null) ? member.mp : 20,
    atk: ((member && member.atk) || (10 + level * 2)) + Math.round((gs.attack || 0) * 0.4),
    specialStat: gs.special || 0,
    armor: gs.armor || 0,
    toughness: gs.toughness || 0,
    spirit: gs.spirit || 0,
    dodge: gs.dodge || 0,
    recover: gs.recover || 0,
    glamour: gs.glamour || 0,
    style: gs.style || 0,
    setName: gs.setName || '',
    setPieces: gs.setPieces || 0,
    setSpecialName: (gs.setPieces >= 3 && gs.specialName) ? gs.specialName : '',
    setSpecialDesc: gs.specialDesc || '',
    type: (member && member.type) || 'charm',
    skills: (member && member.skills) || (cls.skills ? cls.skills.slice() : []),
    gear: (member && member.gear) || {},
    meter: 0,                 // combo meter 0-100
    juggle: 0,                // hits landed on a foe still in the air
    blocking: false,
    comboSeq: [],             // recent attack inputs, for combo matching
    borrowedLightUsed: false, // Twilight: copy an ally signature once per battle
    collectorsEye: false,     // Collector: rare-drop buff active this battle
    alive: ((member && member.hp != null) ? member.hp : maxHp) > 0,
  };
}

function makeEnemy(def, idx) {
  const level = (def && def.level) || 1;
  const maxHp = (def && def.maxHp) || (def && def.hp) || (40 + level * 10);
  return {
    id: (def && def.id) || ('enemy' + idx),
    name: (def && def.name) || ('Wild creature ' + (idx + 1)),
    type: (def && def.type) || 'ember',
    species: (def && def.species) || (def && def.id) || null,
    level,
    hp: (def && def.hp != null) ? def.hp : maxHp,
    maxHp,
    atk: (def && def.atk) || (8 + level * 2),
    moves: (def && def.moves) || null,
    healMove: (def && def.healMove) || null,
    drops: (def && def.drops) || null,
    gold: (def && def.gold) || (8 + level * 6),
    xp: (def && def.xp) || (10 + level * 6),
    bindable: def ? def.bindable !== false : true,
    blocking: false,
    juggle: 0,
    alive: true,
  };
}

function makeCreature(owned, save) {
  // owned: a save.creatures entry {uid, species, level, xp, hp, moves[], friendship}
  if (!owned) return null;
  const species = creatureSpecies(owned.species) || creatureSpecies(owned.id);
  const level = owned.level || 1;
  const maxHp = owned.maxHp || (species ? species.baseHp + level * 6 : 40 + level * 6);
  return {
    uid: owned.uid || ('creature-' + (owned.species || 'wild')),
    species: owned.species || (species && species.id) || 'emberkit',
    name: owned.name || (species && species.name) || 'Bonded creature',
    type: owned.type || (species && species.type) || 'ember',
    level,
    xp: owned.xp || 0,
    hp: owned.hp != null ? owned.hp : maxHp,
    maxHp,
    atk: owned.atk || (species ? species.baseAtk + level * 2 : 10 + level * 2),
    moves: (owned.moves && owned.moves.length ? owned.moves : (species && species.moves) || [{ id: 'tackle', name: 'Tackle', type: 'charm', power: 15 }]),
    friendship: owned.friendship || 0,
    evolvesTo: (species && species.evolvesTo) || owned.evolvesTo || null,
    evolveLevel: (species && species.evolveLevel) || owned.evolveLevel || null,
    alive: (owned.hp == null || owned.hp > 0),
  };
}

function pickActiveCreature(save) {
  if (!save || !Array.isArray(save.creatures) || !save.creatures.length) return null;
  const activeId = save.activeCreatureId || save.partyCreatureId;
  const owned = (activeId && save.creatures.find((c) => c.uid === activeId || c.species === activeId))
    || save.creatures.find((c) => c.hp == null || c.hp > 0)
    || save.creatures[0];
  return makeCreature(owned, save);
}

// ---------------------------------------------------------------------------
// Battle engine (shared by simulateBattle and createBattle)
// ---------------------------------------------------------------------------

function createEngine(partyDefs, enemyDefs, opts) {
  opts = opts || {};
  const log = [];
  const party = (partyDefs || []).map(makeFighter);
  if (!party.length) party.push(makeFighter({ id: 'tony', name: 'Tony', cls: 'trainer', level: 1 }, 0));
  const enemies = (enemyDefs || [{ id: 'wild1', name: 'Wild Emberkit', type: 'ember', level: 1 }]).map(makeEnemy);
  const creature = opts.creature || null;
  const inventory = opts.inventory || {};
  const friendshipTotal = opts.friendshipTotal || 0;

  const engine = {
    party, enemies, creature, inventory, log,
    friendshipTotal,
    turns: 0,
    result: null,           // 'win' | 'lose' | 'flee' | null
    rewards: null,
    bound: [],              // creatures caught with Bind this battle
    activeIdx: 0,
    lastCombo: null,
    styleEarned: 0, // 2.4.89: Style Points earned this battle (combos, crits, set specials)
    rng: opts.rng || Math.random,
  };

  function say(msg) { log.push(msg); }

  function activeFighter() {
    for (let i = 0; i < party.length; i++) {
      if (party[i].alive && party[i].hp > 0) return party[i];
    }
    return null;
  }

  function livingEnemies() { return enemies.filter((e) => e.alive && e.hp > 0); }
  function weakestEnemy() {
    const alive = livingEnemies();
    if (!alive.length) return null;
    return alive.reduce((a, b) => (a.hp < b.hp ? a : b));
  }
  function weakestFighter() {
    const alive = party.filter((f) => f.alive && f.hp > 0);
    if (!alive.length) return null;
    return alive.reduce((a, b) => (a.hp < b.hp ? a : b));
  }

  // --- damage ---------------------------------------------------------------
  function dealDamage(attacker, target, basePower, moveType, opts2) {
    opts2 = opts2 || {};
    const mult = typeMultiplier(moveType || attacker.type, target.type);
    if (mult === 0) return { dmg: 0, mult, dodged: false, crit: false };
    // 2.4.89: dodge slips the hit entirely.
    if ((target.dodge || 0) > 0 && engine.rng() < Math.min(0.35, target.dodge * 0.004)) {
      return { dmg: 0, mult, dodged: true, crit: false };
    }
    let dmg = Math.max(1, Math.round(basePower * mult * (opts2.scale || 1) * (1 + (target.juggle || 0) * JUGGLE_BONUS)));
    // Glamour crit: shine that hits harder, and earns Style.
    let crit = false;
    if ((attacker.glamour || 0) > 0 && engine.rng() < Math.min(0.2, attacker.glamour * 0.002)) {
      crit = true; dmg = Math.round(dmg * 1.5); engine.styleEarned += 2;
    }
    // Armor + toughness soften every hit that lands.
    const guard = (target.armor || 0) + (target.toughness || 0) * 0.5;
    if (guard > 0) dmg = Math.max(1, Math.round(dmg * 100 / (100 + guard)));
    if (target.blocking && !opts2.ignoreBlock) dmg = Math.floor(dmg / 2);
    target.hp = Math.max(0, target.hp - dmg);
    if (target.hp <= 0) target.alive = false;
    return { dmg, mult, dodged: false, crit };
  }

  function checkCombo(fighter) {
    // Match the longest combo whose seq is the tail of the fighter's recent inputs.
    const seq = fighter.comboSeq;
    let best = null;
    for (const combo of COMBOS) {
      if (seq.length < combo.seq.length) continue;
      const tail = seq.slice(seq.length - combo.seq.length);
      if (tail.every((v, i) => v === combo.seq[i])) {
        if (!best || combo.seq.length > best.seq.length) best = combo;
      }
    }
    return best;
  }

  // --- player attacks -------------------------------------------------------
  function playerAttack(fighter, kind, target) {
    target = target || weakestEnemy();
    if (!target) return false;
    fighter.blocking = false;
    fighter.comboSeq.push(kind);
    if (fighter.comboSeq.length > 6) fighter.comboSeq.shift();
    const combo = checkCombo(fighter);
    const hitIdx = combo ? combo.seq.length - 1 : 0;
    let scale = combo ? (combo.scale[hitIdx] || combo.scale[combo.scale.length - 1]) : 1;
    // 2.4.89: spirit powers spell strikes; combos earn Style Points.
    if (kind === 'special') scale *= 1 + (fighter.spirit || 0) * 0.01 + (fighter.specialStat || 0) * 0.004;
    if (combo) engine.styleEarned += 3;
    const base = fighter.atk * MOVE_POWER[kind];
    const moveType = fighter.type;
    const { dmg, mult, dodged, crit } = dealDamage(fighter, target, base, moveType, { scale });
    if (dodged) { say(target.name + ' slips aside — ' + fighter.name + "'s hit whiffs past."); return true; }
    target.juggle = Math.min((target.juggle || 0) + 1, JUGGLE_CAP);
    fighter.meter = Math.min(METER_FULL, fighter.meter + METER_PER_HIT + (combo ? 8 : 0));
    const kindWord = kind === 'light' ? 'quick strike' : kind === 'heavy' ? 'heavy hit' : 'spell strike';
    let msg = fighter.name + ' lands a ' + kindWord + ' on ' + target.name + ' for ' + dmg + ' damage.' + (crit ? ' Glamour crit — it shines!' : '');
    const tw = typeWord(mult);
    if (tw) msg += ' ' + tw;
    if (target.juggle > 1) msg += ' Juggle x' + target.juggle + ' — still in the air.';
    if (combo) {
      engine.lastCombo = combo.name;
      msg += ' Combo! ' + combo.name + '!';
      say(msg);
      say(combo.name + ' — the hits land harder as the string goes on.');
    } else {
      say(msg);
    }
    if (!target.alive) {
      say(target.name + ' goes down.');
      target.juggle = 0;
    }
    return true;
  }

  // --- class signatures -----------------------------------------------------
  function useSignature(fighter, target) {
    const aff = affinityFor(fighter);
    const cls = fighter.cls;
    target = target || weakestEnemy();

    if (cls === 'trainer') {
      // Train Up — the trainer's signature here is a rally: creature + fighter hit harder.
      say(fighter.name + ' calls out: Train Up! The bond flares — the next hits land harder.');
      fighter.trainUp = true;
      if (creature && creature.alive) { creature.atk += 2; say(creature.name + ' stands taller, ready.'); }
      return true;
    }
    if (cls === 'harmony') {
      // Harmony Burst — damage scales with total friendship.
      if (!target) return false;
      const power = 20 + engine.friendshipTotal * 2;
      const bonus = aff.harmonyPower ? Math.round(power * aff.harmonyPower) : 0;
      const { dmg, mult } = dealDamage(fighter, target, power + bonus, 'light', { ignoreBlock: false });
      say(fighter.name + ' lets out a Harmony Burst — every friend in their heart behind it — for ' + dmg + ' damage.' + (bonus ? ' (Affinity: +' + bonus + '.)' : '') + (mult >= 2 ? " Super effective!" : ''));
      if (!target.alive) say(target.name + ' goes down.');
      return true;
    }
    if (cls === 'collector') {
      // Perfect Blend — craft and use a potion mid-battle.
      return perfectBlend(fighter);
    }
    // twilight — Shadow Weave is the combo spell string; signature = big shadow hit.
    if (!target) return false;
    const { dmg } = dealDamage(fighter, target, fighter.atk * 2.4, 'shade', {});
    say(fighter.name + ' weaves a Shadow Weave — dark threads, one bright cut — for ' + dmg + ' damage.');
    if (!target.alive) say(target.name + ' goes down.');
    return true;
  }

  function kindWords(fighter) {
    // Harmony Keeper second skill: heal the weakest ally + calm the enemy (lower its attack).
    const hurt = party.filter((f) => f.alive && f.hp < f.maxHp).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
    const heal = 15 + fighter.level * 3;
    if (hurt) {
      hurt.hp = Math.min(hurt.maxHp, hurt.hp + heal);
      say(fighter.name + ' speaks Kind Words to ' + hurt.name + ' — +' + heal + ' HP, and the room feels calmer.');
    } else {
      say(fighter.name + ' speaks Kind Words. Everyone feels a little steadier.');
    }
    const foe = weakestEnemy();
    if (foe) { foe.atk = Math.max(1, foe.atk - 2); say(foe.name + ' calms down a little. Its hits will be softer.'); }
    return true;
  }

  function perfectBlend(fighter) {
    // Collector Crafter: craft a potion mid-battle from materials, or use one if held.
    const inv = engine.inventory;
    const hasPotion = (inv.potion || 0) > 0 || (inv.ember_potion || 0) > 0;
    const key = (inv.potion || 0) > 0 ? 'potion' : 'ember_potion';
    if (hasPotion) {
      inv[key] -= 1;
      const hurt = party.filter((f) => f.alive).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      const heal = 25 + fighter.level * 3;
      if (hurt) { hurt.hp = Math.min(hurt.maxHp, hurt.hp + heal); say(fighter.name + ' mixes a Perfect Blend on the spot — ' + hurt.name + ' recovers ' + heal + ' HP.'); }
      return true;
    }
    // No potion held: brew one from scrap materials if any are around.
    const mats = inv.scrap || inv.ember_shard || 0;
    if (mats >= 2) {
      if (inv.scrap) inv.scrap -= 2; else inv.ember_shard -= 2;
      const hurt = party.filter((f) => f.alive).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      const heal = 20 + fighter.level * 2;
      if (hurt) { hurt.hp = Math.min(hurt.maxHp, hurt.hp + heal); say(fighter.name + ' brews a fresh blend from scraps — ' + hurt.name + ' recovers ' + heal + ' HP.'); }
      return true;
    }
    say(fighter.name + ' reaches for a blend, but the pouch is empty. No potion, no scraps.');
    return false;
  }

  function collectorsEye(fighter) {
    fighter.collectorsEye = true;
    say(fighter.name + " uses Collector's Eye — rare drops will shine brighter this fight.");
    return true;
  }

  function borrowedLight(fighter) {
    // Twilight: copy one ally's signature once per battle.
    if (fighter.borrowedLightUsed) { say(fighter.name + ' already borrowed light once this battle.'); return false; }
    const ally = party.find((f) => f !== fighter && f.alive && f.cls !== 'twilight');
    if (!ally) { say('No ally to borrow from right now.'); return false; }
    fighter.borrowedLightUsed = true;
    say(fighter.name + ' borrows ' + ally.name + "'s light — copying " + ally.clsName + "'s signature for one turn.");
    const savedCls = fighter.cls;
    fighter.cls = ally.cls;
    const ok = useSignature(fighter, weakestEnemy());
    fighter.cls = savedCls;
    return ok;
  }

  function bindAttempt(fighter, target) {
    target = target || weakestEnemy();
    if (!target) return false;
    if (fighter.cls !== 'trainer' && fighter.cls !== 'twilight') {
      say('Only a Creature Trainer (or a Twilight All-Rounder) can Bind. ' + fighter.name + ' is a ' + fighter.clsName + '.');
      return false;
    }
    if (!target.bindable) { say(target.name + ' cannot be bound.'); return false; }
    const hpFrac = target.hp / target.maxHp;
    let chance = 0.15 + (1 - hpFrac) * 0.65; // weaker enemy = easier catch
    const aff = affinityFor(fighter);
    if (aff.bind) chance += aff.bind;
    if (fighter.cls === 'twilight') chance -= 0.05; // all-rounder binds a little worse
    chance = Math.max(0.05, Math.min(0.95, chance));
    const roll = engine.rng();
    if (roll < chance) {
      target.alive = false;
      target.bound = true;
      engine.bound.push({ species: target.species || target.id, name: target.name, type: target.type, level: target.level });
      say(fighter.name + ' binds ' + target.name + '! The light settles — it joins the party. (' + Math.round(chance * 100) + '% chance.)');
      return true;
    }
    say(fighter.name + ' tries to bind ' + target.name + '... it slips free. (' + Math.round(chance * 100) + '% chance.) Weaken it more first.');
    return false;
  }

  // --- creature turn --------------------------------------------------------
  // Returns true if the creature landed a hit (keeps the juggle going).
  function creatureTurn() {
    const c = engine.creature;
    if (!c || !c.alive || c.hp <= 0) return false;
    const target = weakestEnemy();
    if (!target) return false;
    const move = (c.moves && c.moves.length ? c.moves[Math.floor(engine.rng() * c.moves.length)] : { name: 'Tackle', type: c.type, power: 15 });
    const power = (move.power || 15) + c.atk * 0.5;
    const { dmg, mult } = dealDamage(c, target, power, move.type || c.type, {});
    target.juggle = Math.min((target.juggle || 0) + 1, JUGGLE_CAP);
    let msg = c.name + ' uses ' + (move.name || 'Tackle') + ' on ' + target.name + ' for ' + dmg + ' damage.';
    const tw = typeWord(mult);
    if (tw) msg += ' ' + tw;
    if (target.juggle > 1) msg += ' Juggle x' + target.juggle + ' — still in the air.';
    say(msg);
    if (!target.alive) { say(target.name + ' goes down.'); target.juggle = 0; }
    return true;
  }

  // --- enemy AI -------------------------------------------------------------
  function enemyTurn(enemy) {
    if (!enemy.alive || enemy.hp <= 0) return;
    enemy.blocking = false;
    const roll = engine.rng();
    const fighter = weakestFighter();
    // Heal when low and a heal is available.
    if (enemy.hp / enemy.maxHp < 0.3 && enemy.healMove && roll < 0.45) {
      const heal = 12 + enemy.level * 3;
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
      say(enemy.name + ' steadies itself and recovers ' + heal + ' HP.');
      return;
    }
    // Block sometimes.
    if (roll < 0.15) {
      enemy.blocking = true;
      say(enemy.name + ' guards itself.');
      return;
    }
    if (!fighter) return;
    const move = (enemy.moves && enemy.moves.length)
      ? enemy.moves[Math.floor(engine.rng() * enemy.moves.length)]
      : null;
    const moveType = (move && move.type) || enemy.type;
    const power = enemy.atk * (move ? (move.power || 15) / 15 : 1);
    const { dmg, mult, dodged } = dealDamage(enemy, fighter, power, moveType, {});
    if (dodged) { say(fighter.name + ' dodges — ' + enemy.name + "'s hit slides past the glamour."); return; }
    fighter.meter = Math.max(0, fighter.meter - METER_HIT_LOSS);
    fighter.juggle = 0;
    let msg = enemy.name + (move ? ' uses ' + (move.name || 'Strike') : ' strikes') + ' ' + fighter.name + ' for ' + dmg + ' damage.';
    if ((fighter.armor || 0) + (fighter.toughness || 0) > 0) msg += ' (Armor softened it.)';
    if (fighter.blocking) msg += ' (Blocked — half damage.)';
    const tw = typeWord(mult);
    if (tw) msg += ' ' + tw;
    say(msg);
    if (fighter.hp <= 0) {
      fighter.alive = false;
      say(fighter.name + ' is down!');
      const next = activeFighter();
      if (next) say(next.name + ' steps forward.');
    }
  }

  // --- one player action + the rest of the round -----------------------------
  function playerAction(action, opts2) {
    opts2 = opts2 || {};
    const fighter = activeFighter();
    if (!fighter || engine.result) return false;
    const target = weakestEnemy();
    let acted = false;
    let hitLanded = false;

    switch (action) {
      case 'light': case 'heavy': case 'special': {
        if (action === 'special' && fighter.meter >= METER_FULL && fighter.setSpecialName && target) {
          // 2.4.89: a complete epic set fires its special attack.
          say(fighter.name + "'s " + fighter.setName + " blazes — " + fighter.setSpecialName + '!');
          const power = fighter.atk * 2.6 * (1 + (fighter.spirit || 0) * 0.015) + (fighter.specialStat || 0) * 0.8;
          const r = dealDamage(fighter, target, power, fighter.type, {});
          engine.styleEarned += 5;
          say(fighter.setSpecialName + ' lands on ' + target.name + ' for ' + r.dmg + ' damage.' + (r.crit ? ' Glamour crit!' : ''));
          if (!target.alive) { say(target.name + ' goes down.'); target.juggle = 0; }
          acted = true; hitLanded = r.dmg > 0;
          fighter.meter = 0;
        } else if (action === 'special' && fighter.meter >= METER_FULL) {
          say(fighter.name + "'s combo meter is full — unleashing the signature!");
          acted = useSignature(fighter, target);
          fighter.meter = 0;
          hitLanded = acted;
        } else {
          if (action === 'special' && fighter.meter < METER_FULL) {
            say(fighter.name + ' throws a spell strike. (Full meter would unleash the signature.)');
          }
          const before = target ? target.hp : 0;
          acted = playerAttack(fighter, action, target);
          hitLanded = acted && target && target.hp < before;
        }
        break;
      }
      case 'block':
        fighter.blocking = true;
        say(fighter.name + ' holds guard. Next hit will be halved.');
        acted = true;
        break;
      case 'creature':
        hitLanded = creatureTurn();
        acted = true;
        break;
      case 'item': {
        const inv = engine.inventory;
        const key = (inv.potion || 0) > 0 ? 'potion' : (inv.ember_potion || 0) > 0 ? 'ember_potion' : null;
        if (key) {
          inv[key] -= 1;
          const heal = 30;
          fighter.hp = Math.min(fighter.maxHp, fighter.hp + heal);
          say(fighter.name + ' drinks a potion — +' + heal + ' HP.');
          acted = true;
        } else {
          say('No potions left in the bag.');
          acted = false;
        }
        break;
      }
      case 'bind':
        acted = bindAttempt(fighter, target);
        hitLanded = acted;
        break;
      case 'flee': {
        const chance = 0.7;
        if (engine.rng() < chance) {
          engine.result = 'flee';
          say('The party slips away into the dark. No shame in living to fight again.');
          return true;
        }
        say('No way out — the fight holds them here.');
        acted = true;
        break;
      }
      case 'signature':
        if (fighter.meter >= METER_FULL) {
          acted = useSignature(fighter, target);
          fighter.meter = 0;
          hitLanded = acted;
        } else {
          say('The combo meter is not full yet (' + fighter.meter + '/100). Land more hits.');
          acted = false;
        }
        break;
      case 'kind_words':
        acted = kindWords(fighter);
        break;
      case 'collectors_eye':
        acted = collectorsEye(fighter);
        break;
      case 'borrowed_light':
        acted = borrowedLight(fighter);
        break;
      case 'train_up':
        acted = useSignature(fighter, target); // trainer signature
        fighter.meter = 0;
        break;
      default:
        say('Unknown move: ' + action + '. ' + fighter.name + ' hesitates.');
        acted = false;
    }

    if (engine.result) return acted;

    // Creature acts on its own turn, right after the player (unless the player just commanded it).
    let creatureHit = false;
    if (action !== 'creature') creatureHit = creatureTurn();

    // Enemies take their turns.
    for (const enemy of livingEnemies()) {
      enemyTurn(enemy);
      if (!activeFighter()) break;
    }

    // End of round: idle meter drain, and the juggle ends if nobody landed a
    // hit this round — the foe finally touches the ground.
    const landedThisRound = hitLanded || creatureHit;
    if (!landedThisRound) {
      fighter.meter = Math.max(0, fighter.meter - METER_IDLE_DRAIN);
      for (const enemy of enemies) {
        if (enemy.alive) enemy.juggle = 0;
      }
    }
    fighter.blocking = false;
    // 2.4.89: Recover gear mends its wearer every round.
    for (const f of party) {
      if (f.alive && f.hp > 0 && (f.recover || 0) > 0 && f.hp < f.maxHp) {
        const heal = Math.max(1, Math.round(f.recover * 0.3));
        f.hp = Math.min(f.maxHp, f.hp + heal);
        say(f.name + "'s gear mends them — +" + heal + ' HP (Recover).');
      }
    }
    engine.turns += 1;
    checkEnd();
    return acted;
  }

  function checkEnd() {
    if (engine.result) return;
    if (!livingEnemies().length) {
      engine.result = 'win';
      say('The fight is won. The dark steps back — for now.');
      engine.rewards = buildRewards();
    } else if (!activeFighter()) {
      engine.result = 'lose';
      say('The party falls... but this is not the end. They wake in town, lighter by half their gold.');
      engine.rewards = { gold: 0, goldLost: 0, xp: 0, drops: [], friendship: 0 };
    }
  }

  function buildRewards() {
    const fallen = enemies.filter((e) => !e.alive && !e.bound);
    const totalXp = fallen.reduce((s, e) => s + e.xp, 0) + engine.bound.length * 5;
    let gold = fallen.reduce((s, e) => s + e.gold, 0);
    const drops = [];
    const dropBonus = party.some((f) => f.collectorsEye) ? 0.15 : 0;
    const summerBonus = party.reduce((s, f) => s + (affinityFor(f).drops || 0), 0);
    for (const e of fallen) {
      if (e.drops && e.drops.length) {
        for (const d of e.drops) drops.push(d);
      } else if (engine.rng() < 0.35 + dropBonus + summerBonus) {
        drops.push('ember_shard');
      }
      if (engine.rng() < 0.08 + dropBonus + summerBonus) drops.push('rare_trinket');
    }
    const friendshipGain = 1 + party.reduce((s, f) => s + (affinityFor(f).friendship || 0), 0);
    // 2.4.89: Style Points — battle flair plus the party's gear Style.
    const stylePoints = engine.styleEarned + Math.round(party.reduce((s, f) => s + (f.style || 0), 0) / 10) + 5;
    return { gold, xp: totalXp, drops, friendship: Math.round(friendshipGain), bound: engine.bound.slice(), stylePoints };
  }

  // --- XP, levels, evolution --------------------------------------------------
  function applyXpAndEvolve() {
    if (engine.result !== 'win') return [];
    const notes = [];
    const perMember = Math.floor((engine.rewards.xp || 0) / Math.max(1, party.length));
    for (const f of party) {
      f.xp = (f.xp || 0) + perMember;
      let need = f.level * 20;
      while (f.xp >= need) {
        f.xp -= need;
        f.level += 1;
        f.maxHp += 12;
        f.hp = Math.min(f.maxHp, f.hp + 12);
        f.atk += 2;
        notes.push(f.name + ' reached level ' + f.level + '!');
        need = f.level * 20;
      }
    }
    if (creature && creature.alive) {
      const affXp = party.reduce((s, f) => s + (affinityFor(f).creatureXp || 0), 0);
      const gain = Math.round((engine.rewards.xp || 0) * 0.5 * (1 + affXp));
      creature.xp = (creature.xp || 0) + gain;
      let need = creature.level * 15;
      while (creature.xp >= need) {
        creature.xp -= need;
        creature.level += 1;
        creature.maxHp += 6;
        creature.hp = Math.min(creature.maxHp, creature.hp + 6);
        creature.atk += 2;
        notes.push(creature.name + ' reached level ' + creature.level + '!');
        need = creature.level * 15;
      }
      // Evolution check after the battle.
      if (creature.evolvesTo && creature.level >= (creature.evolveLevel || 99)) {
        const next = creatureSpecies(creature.evolvesTo);
        const oldName = creature.name;
        creature.species = creature.evolvesTo;
        creature.name = (next && next.name) || creature.evolvesTo;
        creature.type = (next && next.type) || creature.type;
        creature.maxHp += 15;
        creature.hp = creature.maxHp;
        creature.moves = (next && next.moves) || creature.moves;
        creature.evolvesTo = (next && next.evolvesTo) || null;
        creature.evolveLevel = (next && next.evolveLevel) || null;
        notes.push(oldName + ' evolved into ' + creature.name + '!');
      }
    }
    return notes;
  }

  return { say, activeFighter, livingEnemies, weakestEnemy, playerAction, checkEnd, buildRewards, applyXpAndEvolve, engine };
}

// ---------------------------------------------------------------------------
// simulateBattle — pure logic, NO DOM. The harness plays this.
// party: [{id, name, cls, level, xp, hp, maxHp, mp, atk, type, skills[], gear}]
// enemies: [{id, name, type, level, hp, maxHp, atk, moves[], drops[], gold, xp}]
// inputs: ['light','heavy','special','block','creature','item','flee','bind', ...]
//   one input per round; when inputs run out, the fighter keeps using 'light'.
// opts: { creature, inventory, friendship, rng, maxTurns }
// Returns { result, log, rewards, turns, party, enemies, creature, bound, combosUsed }
// ---------------------------------------------------------------------------

export function simulateBattle(partyDefs, enemiesDefs, inputs, opts) {
  opts = opts || {};
  const creature = opts.creature ? makeCreature(opts.creature) : null;
  const friendshipTotal = typeof opts.friendship === 'number'
    ? opts.friendship
    : (opts.friendshipTotal || 0);
  const eng = createEngine(partyDefs, enemiesDefs, {
    creature,
    inventory: Object.assign({}, opts.inventory || {}),
    friendshipTotal,
    rng: opts.rng || Math.random,
  });
  const { engine } = eng;

  const names = engine.party.map((f) => f.name + ' (' + f.clsName + ')').join(', ');
  eng.say('A fight begins. ' + names + ' face ' + engine.enemies.map((e) => e.name).join(', ') + '.');
  if (creature) eng.say(creature.name + ' stands beside them, ready.');

  const script = Array.isArray(inputs) ? inputs.slice() : [];
  const maxTurns = opts.maxTurns || 200;
  let i = 0;
  while (!engine.result && engine.turns < maxTurns) {
    const action = i < script.length ? script[i] : 'light';
    i += 1;
    eng.playerAction(action);
  }
  if (!engine.result) {
    engine.result = 'lose';
    engine.rewards = { gold: 0, goldLost: 0, xp: 0, drops: [], friendship: 0 };
    eng.say('The fight drags on too long and the party is worn down.');
  }

  const evolveNotes = eng.applyXpAndEvolve();
  for (const n of evolveNotes) eng.say(n);

  return {
    result: engine.result,
    log: engine.log,
    rewards: engine.rewards,
    turns: engine.turns,
    party: engine.party.map((f) => ({
      id: f.id, name: f.name, cls: f.cls, level: f.level, xp: f.xp,
      hp: f.hp, maxHp: f.maxHp, mp: f.mp, atk: f.atk, alive: f.alive,
    })),
    enemies: engine.enemies.map((e) => ({
      id: e.id, name: e.name, type: e.type, hp: e.hp, maxHp: e.maxHp, alive: e.alive, bound: !!e.bound,
    })),
    creature: engine.creature ? {
      uid: engine.creature.uid, species: engine.creature.species, name: engine.creature.name,
      type: engine.creature.type, level: engine.creature.level, xp: engine.creature.xp,
      hp: engine.creature.hp, maxHp: engine.creature.maxHp, alive: engine.creature.alive,
    } : null,
    bound: engine.bound,
    combosUsed: engine.lastCombo ? [engine.lastCombo] : [],
    inventory: engine.inventory,
  };
}

// ---------------------------------------------------------------------------
// createBattle — the live, rendered battler for the app.
// api = { S, save, toast, onEnd(result) }
//   S() returns the shared save object:
//   { party:[...], creatures:[...], friendship:{}, inventory:{}, gold, ... }
// Returns { render(el), input(action), state }.
// ---------------------------------------------------------------------------

export function createBattle(api) {
  api = api || {};
  const S = typeof api.S === 'function' ? api.S : () => ({});
  const save = typeof api.save === 'function' ? api.save : () => {};
  const toast = typeof api.toast === 'function' ? api.toast : () => {};
  const onEnd = typeof api.onEnd === 'function' ? api.onEnd : () => {};

  let eng = null;
  let el = null;
  let ended = false;

  function readSave() {
    let s = {};
    try { s = S() || {}; } catch (e) { s = {}; }
    return s;
  }

  function start(enemyDefs) {
    const s = readSave();
    const partyDefsRaw = Array.isArray(s.party) && s.party.length ? s.party : [
      { id: 'tony', name: 'Tony', cls: 'trainer', level: 1 },
      { id: 'autumn', name: 'Autumn', cls: 'harmony', level: 1 },
      { id: 'aimmianna', name: 'Aimmianna', cls: 'twilight', level: 1 },
      { id: 'summer', name: 'Summer', cls: 'collector', level: 1 },
    ];
    // 2.4.89: epic gear stats computed from the save ride into battle.
    const partyDefs = partyDefsRaw.map((m) => {
      let gs = null;
      try { gs = systemsGearStats(s, m.id); } catch (e) { gs = null; }
      return gs ? { ...m, gearStats: gs } : m;
    });
    const friendshipTotal = s.friendship
      ? Object.values(s.friendship).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0)
      : 0;
    eng = createEngine(partyDefs, enemyDefs || [{ id: 'wild1', name: 'Wild Emberkit', type: 'ember', level: 1 }], {
      creature: pickActiveCreature(s),
      inventory: Object.assign({}, s.inventory || {}),
      friendshipTotal,
    });
    ended = false;
    eng.say('A fight begins in the dark. ' + eng.engine.party.map((f) => f.name).join(', ') + ' stand ready.');
    if (eng.engine.creature) eng.say(eng.engine.creature.name + ' stands beside them.');
    return eng;
  }

  function finish() {
    if (ended || !eng || !eng.engine.result) return;
    ended = true;
    const { engine } = eng;
    const result = engine.result;
    const s = readSave();
    const notes = eng.applyXpAndEvolve();
    for (const n of notes) eng.say(n);

    if (result === 'win' && engine.rewards) {
      // 2.4.93: her worn wardrobe set's money bonus (best tier-2+ set)
      // tops up gold won in battle, via the app's callback.
      let goldBonus = 0;
      if (typeof api.goldBonusPct === 'function' && engine.rewards.gold > 0) {
        try { const pct = api.goldBonusPct() || 0; if (pct > 0) goldBonus = Math.floor(engine.rewards.gold * pct / 100); } catch (e) { goldBonus = 0; }
      }
      if (goldBonus > 0) { engine.rewards.goldBonus = goldBonus; engine.rewards.gold = (engine.rewards.gold || 0) + goldBonus; }
      s.gold = (s.gold || 0) + (engine.rewards.gold || 0);
      if (Array.isArray(s.party)) {
        engine.party.forEach((f, i) => {
          if (s.party[i]) { s.party[i].level = f.level; s.party[i].xp = f.xp; s.party[i].hp = f.hp; s.party[i].maxHp = f.maxHp; s.party[i].atk = f.atk; }
        });
      }
      if (engine.creature && Array.isArray(s.creatures)) {
        const owned = s.creatures.find((c) => c.uid === engine.creature.uid || c.species === engine.creature.species);
        if (owned) {
          owned.level = engine.creature.level; owned.xp = engine.creature.xp;
          owned.hp = engine.creature.hp; owned.maxHp = engine.creature.maxHp;
          owned.species = engine.creature.species; owned.name = engine.creature.name;
          owned.type = engine.creature.type;
        }
      }
      for (const d of engine.rewards.drops || []) {
        s.inventory = s.inventory || {};
        s.inventory[d] = (s.inventory[d] || 0) + 1;
      }
      for (const b of engine.bound || []) {
        s.creatures = s.creatures || [];
        s.creatures.push({ uid: 'bound-' + Date.now() + '-' + b.species, species: b.species, name: b.name, type: b.type, level: b.level, xp: 0, hp: 30, friendship: 1 });
        eng.say(b.name + ' is now part of the collection.');
      }
      s.friendship = s.friendship || {};
      const gain = engine.rewards.friendship || 0;
      for (const f of engine.party) {
        s.friendship[f.id] = (s.friendship[f.id] || 0) + gain;
      }
      s.inventory = Object.assign(s.inventory || {}, eng.engine.inventory);
      s.stylePoints = (s.stylePoints || 0) + (engine.rewards.stylePoints || 0); // 2.4.89
      toast('Won the fight! +' + (engine.rewards.gold || 0) + ' gold' + (engine.rewards.goldBonus ? ' (incl. +' + engine.rewards.goldBonus + ' wardrobe set bonus)' : '') + ', +' + (engine.rewards.xp || 0) + ' XP, +' + (engine.rewards.stylePoints || 0) + ' Style Points.');
    }

    if (result === 'lose') {
      // Never a hard dead end: revive at town, half the gold gone.
      const lost = Math.floor((s.gold || 0) / 2);
      s.gold = (s.gold || 0) - lost;
      engine.rewards = engine.rewards || {};
      engine.rewards.goldLost = lost;
      if (Array.isArray(s.party)) {
        for (const m of s.party) { m.hp = m.maxHp || 60; }
      }
      s.area = 'emberfall_town';
      toast('The party wakes in town. Lost ' + lost + ' gold, but alive.');
    }

    if (result === 'flee') {
      toast('Got away clean.');
    }

    try { save(); } catch (e) { /* save is best-effort */ }
    renderInto();
    try {
      onEnd({
        result,
        rewards: engine.rewards,
        log: engine.log.slice(),
        turns: engine.turns,
        party: engine.party,
        bound: engine.bound,
      });
    } catch (e) { /* onEnd is best-effort */ }
  }

  function input(action) {
    if (!eng) start();
    if (ended || eng.engine.result) return eng.engine.result;
    eng.playerAction(action);
    if (eng.engine.result) finish();
    renderInto();
    return eng.engine.result;
  }

  function bar(hp, maxHp) {
    const pct = Math.max(0, Math.min(100, Math.round((hp / Math.max(1, maxHp)) * 100)));
    const color = pct > 50 ? '#7a1f2b' : pct > 25 ? '#a33' : '#d33';
    return '<div style="height:10px;background:#222;border:1px solid #555;border-radius:5px;overflow:hidden">'
      + '<div style="height:100%;width:' + pct + '%;background:' + color + '"></div></div>';
  }

  function esc(str) {
    return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderInto() {
    if (!el || !eng) return;
    const { engine } = eng;
    const fighter = eng.activeFighter();
    const foe = engine.enemies.find((e) => e.alive) || engine.enemies[0];
    const meterPct = fighter ? fighter.meter : 0;
    const canSig = fighter && fighter.meter >= METER_FULL;

    let html = '<div style="font-family:inherit;color:#e8dfe8">';
    html += '<h3 style="margin:0 0 8px">Emberfall — Fight</h3>';

    // Enemies
    html += '<div style="margin-bottom:10px">';
    for (const e of engine.enemies) {
      html += '<div style="margin-bottom:6px"><b>' + esc(e.name) + '</b> <span style="opacity:.7">Lv ' + e.level + ' · ' + esc(e.type) + '</span>'
        + (e.bound ? ' <span style="color:#c9a0ff">— bound!</span>' : '')
        + '<br>' + bar(e.hp, e.maxHp) + '<small>' + e.hp + ' / ' + e.maxHp + ' HP'
        + (e.juggle ? ' · Juggle x' + e.juggle : '') + '</small></div>';
    }
    html += '</div>';

    // Party
    html += '<div style="margin-bottom:10px">';
    for (const f of engine.party) {
      const isActive = fighter && f.id === fighter.id;
      html += '<div style="margin-bottom:6px;opacity:' + (f.alive ? 1 : 0.45) + '"><b>' + esc(f.name) + '</b>'
        + (isActive ? ' <span style="color:#ff9db1">— fighting now</span>' : '')
        + ' <span style="opacity:.7">Lv ' + f.level + ' · ' + esc(f.clsName) + '</span><br>'
        + bar(f.hp, f.maxHp) + '<small>' + f.hp + ' / ' + f.maxHp + ' HP</small></div>';
    }
    if (engine.creature) {
      const c = engine.creature;
      html += '<div style="margin-bottom:6px"><b>' + esc(c.name) + '</b> <span style="opacity:.7">bonded creature · Lv ' + c.level + ' · ' + esc(c.type) + '</span><br>'
        + bar(c.hp, c.maxHp) + '<small>' + c.hp + ' / ' + c.maxHp + ' HP</small></div>';
    }
    html += '</div>';

    // Combo meter + juggle
    if (fighter) {
      html += '<div style="margin-bottom:10px"><small>Combo meter — ' + fighter.meter + ' / 100'
        + (canSig ? ' · <b style="color:#ff9db1">Signature ready!</b> Press Special.' : '')
        + '</small><div style="height:10px;background:#222;border:1px solid #555;border-radius:5px;overflow:hidden">'
        + '<div style="height:100%;width:' + meterPct + '%;background:#c9a0ff"></div></div>';
      if (engine.lastCombo) html += '<small>Last combo: <b>' + esc(engine.lastCombo) + '</b></small>';
      html += '</div>';
    }

    // Buttons
    if (!engine.result) {
      const btn = (act, label, disabled) => '<button data-battle-act="' + act + '" ' + (disabled ? 'disabled' : '')
        + ' style="margin:2px;padding:8px 12px;background:#2a1218;color:#e8dfe8;border:1px solid #7a1f2b;border-radius:8px;cursor:pointer">' + label + '</button>';
      html += '<div style="margin-bottom:10px">'
        + btn('light', 'Light strike') + btn('heavy', 'Heavy hit') + btn('special', canSig ? 'Special — Signature!' : 'Special')
        + btn('block', 'Block') + btn('creature', 'Creature move') + btn('item', 'Use potion')
        + btn('bind', 'Bind') + btn('flee', 'Run away')
        + '</div>';
      html += '<div style="margin-bottom:10px"><small>Combos to try: '
        + COMBOS.slice(0, 6).map((c) => esc(c.name) + ' (' + c.seq.join(' → ') + ')').join(' · ')
        + '</small></div>';
    } else {
      html += '<div style="margin-bottom:10px"><b>'
        + (engine.result === 'win' ? 'Won. The dark steps back.' : engine.result === 'flee' ? 'Got away clean.' : 'Down... but waking in town, alive.')
        + '</b></div>';
      if (engine.rewards) {
        html += '<div style="margin-bottom:10px"><small>Rewards: ' + (engine.rewards.gold || 0) + ' gold · '
          + (engine.rewards.xp || 0) + ' XP · drops: ' + ((engine.rewards.drops || []).join(', ') || 'none')
          + (engine.rewards.goldLost ? ' · lost ' + engine.rewards.goldLost + ' gold' : '')
          + '</small></div>';
      }
    }

    // Log
    html += '<div style="max-height:180px;overflow:auto;background:#14090d;border:1px solid #3a1a22;border-radius:8px;padding:8px;font-size:13px;line-height:1.5">';
    for (const line of engine.log.slice(-40)) html += '<div>' + esc(line) + '</div>';
    html += '</div></div>';

    el.innerHTML = html;
    const buttons = el.querySelectorAll ? el.querySelectorAll('[data-battle-act]') : [];
    buttons.forEach((b) => {
      b.addEventListener('click', () => input(b.getAttribute('data-battle-act')));
    });
  }

  function render(targetEl, enemyDefs) {
    el = targetEl;
    if (!eng) start(enemyDefs);
    renderInto();
  }

  return {
    render,
    input,
    start,
    get state() {
      if (!eng) return null;
      return {
        result: eng.engine.result,
        turns: eng.engine.turns,
        party: eng.engine.party,
        enemies: eng.engine.enemies,
        creature: eng.engine.creature,
        log: eng.engine.log,
        rewards: eng.engine.rewards,
      };
    },
  };
}

export default createBattle;
