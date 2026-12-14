// rpg-systems.js — Emberfall systems (Pokémon / MLP / Hello Kitty blend)
// Pure functions over the shared save object S. No DOM, no AI-code content.
// Every function tolerates missing fields and thin data tables.
// Data comes from ./rpg-data.js; every table is guarded with a fallback
// so this file never crashes if the data agent's tables are still thin.
import { CREATURES, TYPE_CHART, CLASSES, GEAR, ITEMS, MATERIALS, RECIPES, QUESTS, AREAS, HARVEST_NODES } from './rpg-data.js?v=2.4.91';

// ---------------------------------------------------------------- guards
const arr = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const table = (v) => arr(v).length || Object.keys(obj(v)).length ? v : null;
// Look a table up by id whether it is an array of {id,...} or a map.
function findIn(tbl, id) {
  if (!tbl || id == null) return null;
  if (Array.isArray(tbl)) return tbl.find((e) => e && (e.id === id || e.species === id)) || null;
  return tbl[id] || null;
}
function byId(tbl) {
  const out = {};
  if (Array.isArray(tbl)) for (const e of tbl) if (e && e.id) out[e.id] = e;
  else Object.assign(out, obj(tbl));
  return out;
}
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const normId = (v) => String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

// ---------------------------------------------------------------- save shape
export function ensureSave(S) {
  if (!S || typeof S !== 'object') S = {};
  S.party = arr(S.party);
  S.creatures = arr(S.creatures);
  S.inventory = obj(S.inventory);
  S.materials = obj(S.materials);
  S.quests = obj(S.quests);
  S.friendship = obj(S.friendship);
  S.collections = obj(S.collections);
  S.flags = obj(S.flags);
  if (typeof S.gold !== 'number') S.gold = 0;
  if (typeof S.stylePoints !== 'number' || S.stylePoints < 0) S.stylePoints = 0; // 2.4.89
  if (!S.area) S.area = 'emberfall_town';
  if (typeof S.chapter !== 'number') S.chapter = 1;
  if (!S.pos) S.pos = { x: 0, y: 0 };
  for (const m of S.party) ensureMember(m);
  for (const c of S.creatures) ensureCreature(c);
  return S;
}
function ensureMember(m) {
  if (!m || typeof m !== 'object') return null;
  if (typeof m.level !== 'number' || m.level < 1) m.level = 1;
  if (typeof m.xp !== 'number') m.xp = 0;
  if (typeof m.maxHp !== 'number') m.maxHp = 30;
  if (typeof m.hp !== 'number') m.hp = m.maxHp;
  if (typeof m.mp !== 'number') m.mp = 10;
  if (typeof m.maxMp !== 'number') m.maxMp = m.mp;
  m.skills = arr(m.skills);
  m.gear = obj(m.gear);
  if (!('weapon' in m.gear)) m.gear.weapon = null;
  if (!('armor' in m.gear)) m.gear.armor = null;
  if (!('trinket' in m.gear)) m.gear.trinket = null;
  return m;
}
function ensureCreature(c) {
  if (!c || typeof c !== 'object') return null;
  if (typeof c.level !== 'number' || c.level < 1) c.level = 1;
  if (typeof c.xp !== 'number') c.xp = 0;
  if (typeof c.maxHp !== 'number') c.maxHp = 20 + c.level * 4;
  if (typeof c.hp !== 'number') c.hp = c.maxHp;
  c.moves = arr(c.moves);
  if (typeof c.friendship !== 'number') c.friendship = 10;
  return c;
}
function member(S, charId) {
  ensureSave(S);
  const want = normId(charId);
  return S.party.find((m) => normId(m.id) === want) || null;
}
function creatureByUid(S, uid) {
  ensureSave(S);
  return S.creatures.find((c) => String(c.uid) === String(uid)) || null;
}

// ---------------------------------------------------------------- XP curve
// Level L -> L+1 costs 100 x L XP. Total to reach level L: 50 x L x (L-1).
export function xpNeeded(level) { return 100 * Math.max(1, level); }
export function xpTotalFor(level) { return 50 * level * (level - 1); }

// ---------------------------------------------------------------- classes
export const CLASS_IDS = {
  creature_trainer: 'creature_trainer',
  harmony_keeper: 'harmony_keeper',
  collector_crafter: 'collector_crafter',
  twilight_allrounder: 'twilight_allrounder',
};
// Fallback class defs, used only when rpg-data.js CLASSES is thin.
const CLASS_FALLBACK = {
  creature_trainer: {
    id: 'creature_trainer', name: 'Creature Trainer', affinity: 'pokemon',
    base: { maxHp: 34, maxMp: 12, attack: 7, defense: 5, magic: 4, speed: 6 },
    skills: [
      { id: 'bind', name: 'Bind', unlockLevel: 1 },
      { id: 'train_up', name: 'Train Up', unlockLevel: 2 },
      { id: 'combo_strike', name: 'Combo Strike', unlockLevel: 3 },
      { id: 'creature_call', name: 'Creature Call', unlockLevel: 5 },
    ],
  },
  harmony_keeper: {
    id: 'harmony_keeper', name: 'Harmony Keeper', affinity: 'mlp',
    base: { maxHp: 30, maxMp: 20, attack: 4, defense: 6, magic: 8, speed: 5 },
    skills: [
      { id: 'kind_words', name: 'Kind Words', unlockLevel: 1 },
      { id: 'harmony_burst', name: 'Harmony Burst', unlockLevel: 2 },
      { id: 'soothe', name: 'Soothe', unlockLevel: 4 },
      { id: 'radiant_shield', name: 'Radiant Shield', unlockLevel: 6 },
    ],
  },
  collector_crafter: {
    id: 'collector_crafter', name: 'Collector Crafter', affinity: 'hello_kitty',
    base: { maxHp: 30, maxMp: 16, attack: 5, defense: 5, magic: 6, speed: 7 },
    skills: [
      { id: 'collectors_eye', name: "Collector's Eye", unlockLevel: 1 },
      { id: 'perfect_blend', name: 'Perfect Blend', unlockLevel: 2 },
      { id: 'pocket_toss', name: 'Pocket Toss', unlockLevel: 3 },
      { id: 'lucky_find', name: 'Lucky Find', unlockLevel: 5 },
    ],
  },
  twilight_allrounder: {
    id: 'twilight_allrounder', name: 'Twilight All-Rounder', affinity: 'all',
    base: { maxHp: 32, maxMp: 16, attack: 6, defense: 6, magic: 6, speed: 6 },
    skills: [
      { id: 'shadow_weave', name: 'Shadow Weave', unlockLevel: 1 },
      { id: 'borrowed_light', name: 'Borrowed Light', unlockLevel: 2 },
      { id: 'dusk_step', name: 'Dusk Step', unlockLevel: 4 },
      { id: 'ember_veil', name: 'Ember Veil', unlockLevel: 6 },
    ],
  },
};
function classDef(clsId) {
  const data = findIn(CLASSES, clsId);
  const fb = CLASS_FALLBACK[normId(clsId)];
  if (!data && !fb) return null;
  const merged = Object.assign({}, fb || {}, data || {});
  if (!merged.base) merged.base = (fb && fb.base) || { maxHp: 30, maxMp: 10, attack: 5, defense: 5, magic: 5, speed: 5 };
  if (!arr(merged.skills).length && fb) merged.skills = fb.skills;
  return merged;
}
function classSkillList(def) {
  return arr(def && def.skills).map((s) => (typeof s === 'string' ? { id: s, unlockLevel: 1 } : s)).filter((s) => s && s.id);
}

export const AFFINITY = {
  tony: 'Pokémon',
  autumn: 'MLP',
  summer: 'Hello Kitty',
  aimmianna: 'All-Rounder',
};
export const DEFAULT_CLASS = {
  tony: 'creature_trainer',
  autumn: 'harmony_keeper',
  summer: 'collector_crafter',
  aimmianna: 'twilight_allrounder',
};

// The character's natural affinity: Tony Pokémon, Autumn MLP,
// Summer Hello Kitty, Aimmianna all-rounder.
export function affinityFor(charId) {
  return AFFINITY[normId(charId)] || 'All-Rounder';
}

// Small bonus when a character plays their affinity class.
// Returns plain numbers other systems can multiply in, plus a plain-words label.
export function affinityBonus(S, charId, clsId) {
  const who = normId(charId);
  const cls = normId(clsId);
  const out = { bindChance: 0, creatureXp: 0, friendship: 0, harmonyBurst: 0, rareDrops: 0, craftingCost: 0, label: '' };
  if (who === 'tony' && cls === 'creature_trainer') {
    out.bindChance = 0.10; out.creatureXp = 0.10;
    out.label = 'Tony feels right at home as a Creature Trainer: +10% bind, +10% creature XP.';
  } else if (who === 'autumn' && cls === 'harmony_keeper') {
    out.friendship = 0.10; out.harmonyBurst = 0.10;
    out.label = 'Autumn shines as a Harmony Keeper: +10% friendship, +10% Harmony Burst.';
  } else if (who === 'summer' && cls === 'collector_crafter') {
    out.rareDrops = 0.10; out.craftingCost = -0.10;
    out.label = 'Summer sparkles as a Collector Crafter: +10% rare drops, crafting costs 10% less.';
  } else if (who === 'aimmianna' && cls === 'twilight_allrounder') {
    out.bindChance = 0.05; out.friendship = 0.05; out.rareDrops = 0.05;
    out.label = 'Aimmianna weaves it all together: +5% bind, friendship and drops.';
  }
  return out;
}

// Any avatar can pick any class. Sets the class and grants its
// level-appropriate skills. Returns {ok, msg}.
export function chooseClass(S, charId, classId) {
  ensureSave(S);
  const m = member(S, charId);
  if (!m) return { ok: false, msg: `No party member called ${charId}.` };
  const def = classDef(classId);
  if (!def) return { ok: false, msg: `No class called ${classId} yet — pick one of the four.` };
  m.cls = def.id;
  const base = def.base || {};
  if (typeof base.maxHp === 'number' && m.maxHp < base.maxHp) { m.maxHp = base.maxHp; m.hp = Math.min(m.hp, m.maxHp); }
  if (typeof base.maxMp === 'number' && m.maxMp < base.maxMp) m.maxMp = base.maxMp;
  const unlocked = classSkillList(def).filter((s) => (s.unlockLevel || 1) <= m.level).map((s) => s.id);
  for (const id of unlocked) if (!m.skills.includes(id)) m.skills.push(id);
  const bonus = affinityBonus(S, charId, def.id);
  return { ok: true, msg: `${m.id} is now a ${def.name}. ${bonus.label}`.trim(), cls: def.id, skills: unlocked.slice() };
}

// Skills this character can actually use right now.
export function classSkills(S, charId) {
  const m = member(S, charId);
  if (!m) return [];
  const def = classDef(m.cls);
  const fromClass = def ? classSkillList(def).filter((s) => (s.unlockLevel || 1) <= m.level).map((s) => s.id) : [];
  const all = Array.from(new Set([...arr(m.skills), ...fromClass]));
  return all;
}

// ---------------------------------------------------------------- gear
const GEAR_FALLBACK = {
  rusty_blade: { id: 'rusty_blade', name: 'Rusty Blade', slot: 'weapon', stats: { attack: 2 }, upgradeTo: 'ember_blade', upgradeCost: { gold: 40, materials: { iron_shard: 2 } } },
  ember_blade: { id: 'ember_blade', name: 'Ember Blade', slot: 'weapon', stats: { attack: 5, magic: 1 }, upgradeTo: 'gloomfang', upgradeCost: { gold: 120, materials: { iron_shard: 4, ember_crystal: 1 } } },
  gloomfang: { id: 'gloomfang', name: 'Gloomfang', slot: 'weapon', stats: { attack: 9, magic: 3 } },
  worn_cloak: { id: 'worn_cloak', name: 'Worn Cloak', slot: 'armor', stats: { defense: 2 }, upgradeTo: 'moonweave_cloak', upgradeCost: { gold: 40, materials: { moon_thread: 2 } } },
  moonweave_cloak: { id: 'moonweave_cloak', name: 'Moonweave Cloak', slot: 'armor', stats: { defense: 5, magic: 1 } },
  lucky_charm: { id: 'lucky_charm', name: 'Lucky Charm', slot: 'trinket', stats: { speed: 1, magic: 1 } },
  thorn_ring: { id: 'thorn_ring', name: 'Thorn Ring', slot: 'trinket', stats: { attack: 1, defense: 1 } },
};
function gearDef(gearId) {
  const data = findIn(GEAR, gearId);
  const fb = GEAR_FALLBACK[normId(gearId)];
  if (!data && !fb) return null;
  return Object.assign({}, fb || {}, data || {});
}
function gearSlot(def) { return (def && (def.slot || def.type)) || 'trinket'; }
function gearStatMap(def) {
  // 2.4.89: full stat block; legacy atk/def mirror into attack/armor
  // so every piece of gear — old and epic — counts in battle.
  const out = { ...obj(def && (def.stats || def.bonuses || def.statBonus)) };
  if (def && typeof def.atk === 'number' && typeof out.attack !== 'number') out.attack = def.atk;
  if (def && typeof def.def === 'number' && typeof out.armor !== 'number') out.armor = def.def;
  if (typeof out.defense === 'number' && typeof out.armor !== 'number') out.armor = out.defense;
  return out;
}
// 2.4.89: matching set bonuses. 2 pieces wake the set; all 3 unlock
// the special attack and the full glamour bonus.
export const GEAR_SET_BONUSES = {
  moonsteel: { name: 'Moonsteel Regalia', bonus2: { glamour: 6, spirit: 4 }, bonus3: { attack: 6, style: 8 }, specialName: 'Moonfall Waltz', specialDesc: 'A spinning moonlit waltz of cuts — spirit makes every step land harder.' },
  crimson_rose: { name: 'Crimson Rose Regalia', bonus2: { dodge: 5, glamour: 5 }, bonus3: { attack: 5, style: 8 }, specialName: 'Crimson Petal Cut', specialDesc: 'One perfect draw-cut through a storm of rose petals.' },
  emberfall: { name: 'Emberfall Regalia', bonus2: { spirit: 6, recover: 4 }, bonus3: { special: 6, style: 8 }, specialName: 'Emberfall Nova', specialDesc: 'The orb bursts into a falling star of embers.' },
  soulharvest: { name: 'Soulharvest Regalia', bonus2: { spirit: 6, toughness: 4 }, bonus3: { attack: 6, style: 8 }, specialName: 'Soul Harvest', specialDesc: 'The scythe reaps light itself — spirit feeds the harvest.' },
  starfall: { name: 'Starfall Regalia', bonus2: { dodge: 5, glamour: 5 }, bonus3: { special: 5, style: 8 }, specialName: 'Starfall Lance', specialDesc: 'A lance of falling starlight, thrown true.' },
  nightshade: { name: 'Nightshade Regalia', bonus2: { dodge: 6, glamour: 5 }, bonus3: { attack: 5, style: 8 }, specialName: 'Halo Rain', specialDesc: 'A rain of halo-lit arrows from a clear night sky.' },
  buster: { name: 'Buster Regalia', bonus2: { toughness: 6, health: 10 }, bonus3: { attack: 7, style: 8 }, specialName: 'Buster Break', specialDesc: 'One enormous overhead break. Doors, shields, gloom — split.' },
};
export function addStylePoints(S, n) {
  ensureSave(S);
  const add = Math.max(0, Math.floor(n || 0));
  S.stylePoints += add;
  return S.stylePoints;
}

// Equip a piece of gear from the inventory onto a party member.
// The old piece goes back into the bag. Returns {ok, msg}.
export function equipGear(S, charId, gearId) {
  ensureSave(S);
  const m = member(S, charId);
  if (!m) return { ok: false, msg: `No party member called ${charId}.` };
  const def = gearDef(gearId);
  if (!def) return { ok: false, msg: `No gear called ${gearId} in the bag.` };
  if ((S.inventory[gearId] || 0) < 1 && m.gear[gearSlot(def)] !== gearId) {
    return { ok: false, msg: `You don't have a ${def.name || gearId} yet.` };
  }
  const slot = gearSlot(def);
  const old = m.gear[slot];
  if (old === gearId) return { ok: true, msg: `${def.name || gearId} is already worn.` };
  if (old) S.inventory[old] = (S.inventory[old] || 0) + 1;
  if ((S.inventory[gearId] || 0) > 0) S.inventory[gearId] -= 1;
  m.gear[slot] = gearId;
  return { ok: true, msg: `${m.id} wears the ${def.name || gearId}.`, old: old || null };
}

// Upgrade a piece of gear along its upgrade chain (gold + materials).
// Works whether the gear is in the bag or worn by someone.
export function upgradeGear(S, gearId) {
  ensureSave(S);
  const def = gearDef(gearId);
  if (!def) return { ok: false, msg: `No gear called ${gearId}.` };
  if (!def.upgradeTo) return { ok: false, msg: `The ${def.name || gearId} is already at its best — nothing above it.` };
  const next = gearDef(def.upgradeTo);
  if (!next) return { ok: false, msg: `The next step up from ${def.name || gearId} isn't in the forge yet.` };
  const cost = obj(def.upgradeCost);
  const goldCost = typeof cost.gold === 'number' ? cost.gold : 0;
  const mats = obj(cost.materials);
  const missing = [];
  if (S.gold < goldCost) missing.push({ id: 'gold', need: goldCost, have: S.gold });
  for (const [mat, n] of Object.entries(mats)) {
    if ((S.materials[mat] || 0) < n) missing.push({ id: mat, need: n, have: S.materials[mat] || 0 });
  }
  if (missing.length) return { ok: false, msg: 'Not enough to forge that yet.', missing };
  S.gold -= goldCost;
  for (const [mat, n] of Object.entries(mats)) S.materials[mat] -= n;
  // Swap it wherever it lives: bag, or worn by a party member.
  let swapped = false;
  if ((S.inventory[gearId] || 0) > 0) { S.inventory[gearId] -= 1; S.inventory[def.upgradeTo] = (S.inventory[def.upgradeTo] || 0) + 1; swapped = true; }
  for (const p of S.party) {
    for (const slot of ['weapon', 'armor', 'trinket']) {
      if (p.gear && p.gear[slot] === gearId) { p.gear[slot] = def.upgradeTo; swapped = true; }
    }
  }
  if (!swapped) return { ok: false, msg: `You don't have a ${def.name || gearId} to upgrade.` };
  return { ok: true, msg: `The ${def.name || gearId} becomes the ${next.name || def.upgradeTo}.`, gearId: def.upgradeTo };
}

// Total stats for a character: class base + everything worn.
// Call as gearStats(S, charId); gearStats(charId) alone returns base stats only.
export function gearStats(S, charId) {
  if (typeof S === 'string' && charId === undefined) { charId = S; S = null; }
  const who = normId(charId);
  const m = S ? member(S, charId) : null;
  const def = classDef(m ? m.cls : DEFAULT_CLASS[who]);
  const base = (def && def.base) || { maxHp: 30, maxMp: 10, attack: 5, defense: 5, magic: 5, speed: 5 };
  const totals = { maxHp: base.maxHp || 30, maxMp: base.maxMp || 10, attack: base.attack || 0, defense: base.defense || 0, magic: base.magic || 0, speed: base.speed || 0,
    // 2.4.89 epic stat block
    special: 0, armor: 0, toughness: 0, spirit: 0, dodge: 0, health: 0, recover: 0, glamour: 0, style: 0,
    setName: '', setPieces: 0, specialName: '', specialDesc: '' };
  if (m) {
    const setCounts = {};
    for (const slot of ['weapon', 'armor', 'trinket']) {
      const g = m.gear && m.gear[slot] ? gearDef(m.gear[slot]) : null;
      if (!g) continue;
      for (const [k, v] of Object.entries(gearStatMap(g))) {
        if (typeof v === 'number') totals[k] = (totals[k] || 0) + v;
      }
      if (g.set) setCounts[g.set] = (setCounts[g.set] || 0) + 1;
      if (g.special && g.special.name && !totals.specialName) { totals.specialName = g.special.name; totals.specialDesc = g.special.desc || ''; }
    }
    // Set bonuses: the best-matching set wins.
    let bestSet = '', bestCount = 0;
    for (const [setId, n] of Object.entries(setCounts)) if (n > bestCount) { bestCount = n; bestSet = setId; }
    if (bestSet && GEAR_SET_BONUSES[bestSet]) {
      const sb = GEAR_SET_BONUSES[bestSet];
      totals.setName = sb.name; totals.setPieces = bestCount;
      if (bestCount >= 2) for (const [k, v] of Object.entries(sb.bonus2)) totals[k] = (totals[k] || 0) + v;
      if (bestCount >= 3) {
        for (const [k, v] of Object.entries(sb.bonus3)) totals[k] = (totals[k] || 0) + v;
        totals.specialName = sb.specialName; totals.specialDesc = sb.specialDesc;
      }
    }
    totals.maxHp += totals.health || 0;
    totals.defense = (totals.defense || 0) + (totals.armor || 0);
  }
  return totals;
}

// ---------------------------------------------------------------- skills / XP
// Give a party member XP. Level-ups grant +4 max HP, +2 max MP, heal the
// gain, and unlock class skills at their unlock levels.
export function gainXP(S, charId, n) {
  ensureSave(S);
  const m = member(S, charId);
  if (!m) return { ok: false, msg: `No party member called ${charId}.` };
  const amount = Math.max(0, Math.floor(n || 0));
  m.xp += amount;
  let levelsGained = 0;
  const unlocked = [];
  while (m.xp >= xpNeeded(m.level)) {
    m.xp -= xpNeeded(m.level);
    m.level += 1;
    levelsGained += 1;
    m.maxHp += 4;
    m.maxMp += 2;
    m.hp = Math.min(m.maxHp, m.hp + 4);
    m.mp = Math.min(m.maxMp, m.mp + 2);
    const def = classDef(m.cls);
    if (def) {
      for (const s of classSkillList(def)) {
        if ((s.unlockLevel || 1) === m.level && !m.skills.includes(s.id)) {
          m.skills.push(s.id);
          unlocked.push(s.id);
        }
      }
    }
  }
  return {
    ok: true,
    msg: levelsGained
      ? `${m.id} reaches level ${m.level}! ${unlocked.length ? 'New skill: ' + unlocked.join(', ') + '.' : 'Stronger in the dark.'}`
      : `${m.id} gains ${amount} XP.`,
    levelsGained, newLevel: m.level, unlocked, xp: m.xp,
  };
}

// Learn a skill outright (must belong to the character's class and level).
export function learnSkill(S, charId, skillId) {
  ensureSave(S);
  const m = member(S, charId);
  if (!m) return { ok: false, msg: `No party member called ${charId}.` };
  if (m.skills.includes(skillId)) return { ok: true, msg: `${m.id} already knows that one.` };
  const def = classDef(m.cls);
  const known = def ? classSkillList(def).find((s) => s.id === skillId) : null;
  if (def && !known) return { ok: false, msg: `That skill isn't part of the ${def.name || m.cls} path.` };
  if (known && (known.unlockLevel || 1) > m.level) {
    return { ok: false, msg: `That skill opens at level ${known.unlockLevel} — ${m.id} is level ${m.level}.` };
  }
  m.skills.push(skillId);
  return { ok: true, msg: `${m.id} learns ${skillId}.` };
}

// ---------------------------------------------------------------- harvesting
const NODE_FALLBACK = {
  emberfall_town: [
    { id: 'town_herb_patch', name: 'Herb Patch', yields: { moonpetal: 2 }, area: 'emberfall_town' },
    { id: 'town_old_well', name: 'Old Well', yields: { stillwater: 2 }, area: 'emberfall_town' },
  ],
  whispering_woods: [
    { id: 'woods_mushroom_ring', name: 'Mushroom Ring', yields: { gloomcap: 2 }, area: 'whispering_woods' },
    { id: 'woods_iron_vein', name: 'Iron Vein', yields: { iron_shard: 2 }, area: 'whispering_woods' },
  ],
  ember_caves: [
    { id: 'caves_crystal_seam', name: 'Crystal Seam', yields: { ember_crystal: 1 }, area: 'ember_caves' },
    { id: 'caves_iron_vein', name: 'Deep Iron Vein', yields: { iron_shard: 3 }, area: 'ember_caves' },
  ],
};
const NODE_RESPAWN_MS = 10 * 60 * 1000; // a node rests 10 minutes after gathering
function allNodes() {
  // Coordinator patch (integration): data nodes live in HARVEST_NODES
  // (areas only list node ids in `harvestNodes`); fall back to embedded
  // area nodes, then the local fallback table.
  if (Array.isArray(HARVEST_NODES) && HARVEST_NODES.length) return HARVEST_NODES.slice();
  const fromData = [];
  for (const a of arr(AREAS)) for (const n of arr(a.nodes)) fromData.push(Object.assign({ area: a.id }, n));
  if (fromData.length) return fromData;
  return Object.values(NODE_FALLBACK).flat();
}
function nodeDef(nodeId) {
  const data = allNodes().find((n) => n.id === nodeId);
  if (data) return data;
  for (const list of Object.values(NODE_FALLBACK)) {
    const hit = list.find((n) => n.id === nodeId);
    if (hit) return hit;
  }
  return null;
}

// Gather from a node: materials in, plus a small lucky bonus sometimes.
// A gathered node rests (respawn flag) for 10 minutes.
export function gatherNode(S, nodeId) {
  ensureSave(S);
  const node = nodeDef(nodeId);
  if (!node) return { ok: false, msg: `Nothing to gather called ${nodeId}.` };
  const flagKey = `node:${nodeId}`;
  const state = obj(S.flags[flagKey]);
  const now = Date.now();
  if (state.gatheredAt && now - state.gatheredAt < NODE_RESPAWN_MS) {
    const mins = Math.ceil((NODE_RESPAWN_MS - (now - state.gatheredAt)) / 60000);
    return { ok: false, msg: `The ${node.name || nodeId} is still resting — about ${mins} minute${mins === 1 ? '' : 's'} left.`, resting: true };
  }
  const got = {};
  // Coordinator patch (integration): data nodes use yields as an array of
  // material ids (1 each); systems' fallbacks use {mat: n}. Accept both.
  const yields = Array.isArray(node.yields)
    ? Object.fromEntries(node.yields.map((m) => [m, 1]))
    : obj(node.yields);
  for (const [mat, n] of Object.entries(yields)) {
    got[mat] = n;
    S.materials[mat] = (S.materials[mat] || 0) + n;
  }
  // Small random bonus: a lucky extra find, about 1 time in 4.
  let bonus = null;
  if (Math.random() < 0.25) {
    const keys = Object.keys(got);
    const pick = keys[Math.floor(Math.random() * keys.length)];
    got[pick] += 1;
    S.materials[pick] += 1;
    bonus = { id: pick, n: 1 };
  }
  S.flags[flagKey] = { gatheredAt: now, respawnAt: now + NODE_RESPAWN_MS };
  return { ok: true, msg: `Gathered from the ${node.name || nodeId}.${bonus ? ' A lucky extra find!' : ''}`, got, bonus };
}

// Every gatherable node in an area, with whether it is resting.
export function listNodes(S, areaId) {
  ensureSave(S);
  const area = areaId || S.area || 'emberfall_town';
  const now = Date.now();
  return allNodes()
    .filter((n) => n.area === area)
    .map((n) => {
      const state = obj(S.flags[`node:${n.id}`]);
      const resting = !!(state.gatheredAt && now - state.gatheredAt < NODE_RESPAWN_MS);
      const yields = Array.isArray(n.yields)
        ? Object.fromEntries(n.yields.map((m) => [m, 1]))
        : obj(n.yields);
      return { id: n.id, name: n.name || n.id, area, yields, resting };
    });
}

// ---------------------------------------------------------------- alchemy
// Fallback recipes, used only when rpg-data.js RECIPES is thin.
// Potions, rituals and spells all come from recipes + materials.
const RECIPE_FALLBACK = {
  ember_tea: {
    id: 'ember_tea', name: 'Ember Tea', kind: 'potion',
    materials: { moonpetal: 2, stillwater: 1 },
    result: { item: 'ember_tea', n: 1 },
    effect: 'Restores 30 HP to one friend.',
  },
  moon_salve: {
    id: 'moon_salve', name: 'Moon Salve', kind: 'potion',
    materials: { moonpetal: 1, gloomcap: 1 },
    result: { item: 'moon_salve', n: 1 },
    effect: 'Restores 20 MP to one friend.',
  },
  ember_philter: {
    id: 'ember_philter', name: 'Ember Philter', kind: 'ritual',
    materials: { ember_crystal: 1, moonpetal: 2 },
    result: { item: 'ember_philter', n: 1 },
    effect: 'A warm ritual draught — cures a curse and restores 20 HP.',
  },
};
function recipeDef(recipeId) {
  const data = findIn(RECIPES, recipeId);
  const fb = RECIPE_FALLBACK[normId(recipeId)];
  if (!data && !fb) return null;
  return Object.assign({}, fb || {}, data || {});
}
function recipeCost(recipe, S) {
  // Coordinator patch (integration): data recipes use `needs`, not `materials`.
  const mats = obj(recipe.needs || recipe.materials);
  // Summer's affinity: Collector Crafter pays 10% less on materials.
  const summer = S && arr(S.party).find((p) => normId(p.id) === 'summer' && normId(p.cls) === 'collector_crafter');
  const discount = summer ? 0.10 : 0;
  const cost = {};
  for (const [mat, n] of Object.entries(mats)) cost[mat] = Math.max(1, Math.ceil(n * (1 - discount)));
  return cost;
}

// Can this be crafted right now? {ok, missing: [{id, need, have}]}.
export function canCraft(S, recipeId) {
  ensureSave(S);
  const recipe = recipeDef(recipeId);
  if (!recipe) return { ok: false, msg: `No recipe called ${recipeId} in the book yet.`, missing: [{ id: recipeId, need: 1, have: 0 }] };
  const cost = recipeCost(recipe, S);
  const missing = [];
  for (const [mat, n] of Object.entries(cost)) {
    if ((S.materials[mat] || 0) < n) missing.push({ id: mat, need: n, have: S.materials[mat] || 0 });
  }
  return { ok: missing.length === 0, missing, cost };
}

// Brew it: check materials, use them up, add the potion to the bag.
export function craftPotion(S, recipeId) {
  ensureSave(S);
  const recipe = recipeDef(recipeId);
  if (!recipe) return { ok: false, msg: `No recipe called ${recipeId} in the book yet.` };
  const check = canCraft(S, recipeId);
  if (!check.ok) {
    const names = check.missing.map((m) => `${m.id} (${m.have}/${m.need})`).join(', ');
    return { ok: false, msg: `Missing materials for ${recipe.name || recipeId}: ${names}.`, missing: check.missing };
  }
  for (const [mat, n] of Object.entries(check.cost || recipeCost(recipe, S))) S.materials[mat] -= n;
  const result = obj(recipe.result);
  const itemId = result.item || recipeId;
  const n = typeof result.n === 'number' ? result.n : 1;
  S.inventory[itemId] = (S.inventory[itemId] || 0) + n;
  return { ok: true, msg: `Brewed ${n} x ${recipe.name || itemId}. ${recipe.effect || ''}`.trim(), itemId, n };
}

// ---------------------------------------------------------------- creatures
const SPECIES_FALLBACK = {
  ember_kit: {
    id: 'ember_kit', name: 'Ember Kit', types: ['fire'], catchRate: 0.45,
    moves: [{ id: 'ember_nip', unlockLevel: 1 }, { id: 'warm_purr', unlockLevel: 3 }, { id: 'cinder_leap', unlockLevel: 6 }],
    evolvesTo: 'ember_lynx', evolveLevel: 10, baseHp: 22,
  },
  ember_lynx: {
    id: 'ember_lynx', name: 'Ember Lynx', types: ['fire'], catchRate: 0.3,
    moves: [{ id: 'ember_nip', unlockLevel: 1 }, { id: 'cinder_leap', unlockLevel: 1 }, { id: 'flame_weave', unlockLevel: 8 }],
    baseHp: 34,
  },
  gloom_moth: {
    id: 'gloom_moth', name: 'Gloom Moth', types: ['shadow'], catchRate: 0.5,
    moves: [{ id: 'dust_cloud', unlockLevel: 1 }, { id: 'moon_glide', unlockLevel: 4 }],
    evolvesTo: 'gloom_morpho', evolveLevel: 12, baseHp: 18,
  },
  gloom_morpho: {
    id: 'gloom_morpho', name: 'Gloom Morpho', types: ['shadow', 'flying'], catchRate: 0.3,
    moves: [{ id: 'dust_cloud', unlockLevel: 1 }, { id: 'moon_glide', unlockLevel: 1 }, { id: 'eclipse_wing', unlockLevel: 9 }],
    baseHp: 30,
  },
};
function speciesDef(speciesId) {
  const data = findIn(CREATURES, speciesId);
  const fb = SPECIES_FALLBACK[normId(speciesId)];
  if (!data && !fb) return null;
  return Object.assign({}, fb || {}, data || {});
}
function speciesMoves(def, level) {
  return arr(def && def.moves)
    .map((mv) => (typeof mv === 'string' ? { id: mv, unlockLevel: 1 } : mv))
    .filter((mv) => mv && mv.id && (mv.unlockLevel || 1) <= level)
    .map((mv) => mv.id);
}

// Chance to bind a creature, 0..1. Weaker foes bind easier;
// Tony's affinity adds +10% as a Creature Trainer.
export function bindChance(S, speciesId, enemyHpPct) {
  ensureSave(S);
  const def = speciesDef(speciesId);
  const catchRate = def && typeof def.catchRate === 'number' ? def.catchRate : 0.35;
  const hpPct = clamp(typeof enemyHpPct === 'number' ? enemyHpPct : 0.5, 0, 1);
  let chance = catchRate * (0.35 + 0.65 * (1 - hpPct));
  const tony = arr(S.party).find((p) => normId(p.id) === 'tony' && normId(p.cls) === 'creature_trainer');
  if (tony) chance += affinityBonus(S, 'tony', 'creature_trainer').bindChance;
  const aim = arr(S.party).find((p) => normId(p.id) === 'aimmianna' && normId(p.cls) === 'twilight_allrounder');
  if (aim) chance += affinityBonus(S, 'aimmianna', 'twilight_allrounder').bindChance;
  return clamp(chance, 0.05, 0.95);
}

// Try to bind a creature. enemyHpPct is how hurt it is (0 = nearly down).
// Returns {ok, creature?} — ok false just means it slipped away.
export function bindCreature(S, speciesId, level, enemyHpPct) {
  ensureSave(S);
  const def = speciesDef(speciesId);
  if (!def) return { ok: false, msg: `No creature called ${speciesId} in the wilds.` };
  const chance = bindChance(S, speciesId, enemyHpPct);
  if (Math.random() >= chance) {
    return { ok: false, msg: `The ${def.name || speciesId} slips away into the dark... try again when it is weaker.`, chance };
  }
  const lv = Math.max(1, Math.floor(level || 1));
  const maxHp = (def.baseHp || 20) + lv * 4;
  const c = {
    uid: `c_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`,
    species: def.id || speciesId, level: lv, xp: 0,
    hp: maxHp, maxHp, moves: speciesMoves(def, lv), friendship: 10,
  };
  S.creatures.push(c);
  return { ok: true, msg: `Bound! The ${def.name || speciesId} joins your side.`, creature: c, chance };
}

// Train a creature: XP, level-ups, and evolution at its evolve level.
export function trainCreature(S, uid, xp) {
  ensureSave(S);
  const c = creatureByUid(S, uid);
  if (!c) return { ok: false, msg: `No creature with that mark.` };
  const amount = Math.max(0, Math.floor(xp || 0));
  const tony = arr(S.party).find((p) => normId(p.id) === 'tony' && normId(p.cls) === 'creature_trainer');
  const boosted = tony ? Math.floor(amount * (1 + affinityBonus(S, 'tony', 'creature_trainer').creatureXp)) : amount;
  c.xp += boosted;
  let levelsGained = 0;
  while (c.xp >= xpNeeded(c.level)) {
    c.xp -= xpNeeded(c.level);
    c.level += 1;
    levelsGained += 1;
    c.maxHp += 4;
    c.hp = Math.min(c.maxHp, c.hp + 4);
  }
  let evolvedTo = null;
  const def = speciesDef(c.species);
  if (def && def.evolvesTo && typeof def.evolveLevel === 'number' && c.level >= def.evolveLevel) {
    const next = speciesDef(def.evolvesTo);
    c.species = def.evolvesTo;
    c.moves = Array.from(new Set([...c.moves, ...speciesMoves(next || def, c.level)]));
    evolvedTo = def.evolvesTo;
  }
  return {
    ok: true,
    msg: evolvedTo
      ? `${c.species} evolves! It becomes a ${evolvedTo} at level ${c.level}.`
      : levelsGained ? `Your creature reaches level ${c.level}.` : `Your creature gains ${boosted} XP.`,
    levelsGained, newLevel: c.level, evolvedTo, xp: c.xp,
  };
}

// Moves a creature knows right now. Call as creatureMoves(S, uid).
export function creatureMoves(S, uid) {
  if (typeof S === 'string' && uid === undefined) return [];
  ensureSave(S);
  const c = creatureByUid(S, uid);
  if (!c) return [];
  const def = speciesDef(c.species);
  return Array.from(new Set([...arr(c.moves), ...speciesMoves(def, c.level)]));
}

// ---------------------------------------------------------------- friendship
// Friendship points -> level. Thresholds: 0/50/120/220/350/500.
export const FRIENDSHIP_THRESHOLDS = [0, 50, 120, 220, 350, 500];
export function friendshipLevel(S, npcId) {
  ensureSave(S);
  const pts = typeof S.friendship[npcId] === 'number' ? S.friendship[npcId] : 0;
  let level = 1;
  for (let i = 0; i < FRIENDSHIP_THRESHOLDS.length; i++) {
    if (pts >= FRIENDSHIP_THRESHOLDS[i]) level = i + 1;
  }
  return level;
}

// Grow friendship with an NPC. Level-ups unlock quest flags
// (flags.friendship_<npc>_lv<N>) other systems can read.
export function gainFriendship(S, npcId, n) {
  ensureSave(S);
  if (!npcId) return { ok: false, msg: 'No friend named.' };
  const before = friendshipLevel(S, npcId);
  let amount = Math.max(0, Math.floor(n || 0));
  const autumn = arr(S.party).find((p) => normId(p.id) === 'autumn' && normId(p.cls) === 'harmony_keeper');
  if (autumn) amount = Math.floor(amount * (1 + affinityBonus(S, 'autumn', 'harmony_keeper').friendship));
  const aim = arr(S.party).find((p) => normId(p.id) === 'aimmianna' && normId(p.cls) === 'twilight_allrounder');
  if (aim) amount = Math.floor(amount * (1 + affinityBonus(S, 'aimmianna', 'twilight_allrounder').friendship));
  S.friendship[npcId] = (typeof S.friendship[npcId] === 'number' ? S.friendship[npcId] : 0) + amount;
  const after = friendshipLevel(S, npcId);
  if (after > before) {
    S.flags[`friendship_${normId(npcId)}_lv${after}`] = true;
    return { ok: true, msg: `Friendship with ${npcId} reaches level ${after} — something new opens up.`, level: after, leveledUp: true, points: S.friendship[npcId] };
  }
  return { ok: true, msg: `Friendship with ${npcId} grows (${S.friendship[npcId]}).`, level: after, leveledUp: false, points: S.friendship[npcId] };
}

// ---------------------------------------------------------------- collections
function collectionDef(setId) {
  // Data tables may hold collection sets under ITEMS.sets or a COLLECTIONS export;
  // fall back to: the set is whatever has been logged so far.
  const sets = obj(ITEMS && ITEMS.sets) ;
  if (sets[setId]) return sets[setId];
  return null;
}
function setSize(S, setId) {
  const def = collectionDef(setId);
  if (def && arr(def.items).length) return def.items.length;
  if (def && typeof def.size === 'number') return def.size;
  return null; // unknown size: completeness is decided by the data table only
}

// Log one found thing into a collection set. Completing a set pays out.
export function logCollection(S, setId, itemId) {
  ensureSave(S);
  if (!setId || !itemId) return { ok: false, msg: 'Need a set and an item to log.' };
  if (!Array.isArray(S.collections[setId])) S.collections[setId] = [];
  const got = S.collections[setId];
  const already = got.includes(itemId);
  if (!already) got.push(itemId);
  const bonus = collectionBonus(S, setId);
  return {
    ok: true,
    msg: already
      ? `${itemId} is already in the ${setId} set.`
      : bonus.complete
        ? `The ${setId} set is complete! ${bonus.rewardMsg || ''}`.trim()
        : `Logged ${itemId} into the ${setId} set (${got.length} found).`,
    added: !already, complete: bonus.complete, count: got.length,
  };
}

// If a set is complete, grant its reward once and say what it was.
export function collectionBonus(S, setId) {
  ensureSave(S);
  const got = arr(S.collections[setId]);
  const size = setSize(S, setId);
  const def = collectionDef(setId);
  if (!size || got.length < size) return { complete: false, count: got.length, size };
  const flagKey = `collection_reward:${setId}`;
  if (S.flags[flagKey]) return { complete: true, count: got.length, size, alreadyClaimed: true, rewardMsg: 'Reward already claimed.' };
  S.flags[flagKey] = true;
  const reward = obj(def && def.reward);
  const gold = typeof reward.gold === 'number' ? reward.gold : 50;
  const items = obj(reward.items);
  S.gold += gold;
  for (const [item, n] of Object.entries(items)) S.inventory[item] = (S.inventory[item] || 0) + n;
  const rewardMsg = `Reward: ${gold} gold${Object.keys(items).length ? ' and ' + Object.entries(items).map(([i, n]) => `${n} x ${i}`).join(', ') : ''}.`;
  return { complete: true, count: got.length, size, reward: { gold, items }, rewardMsg };
}

// ---------------------------------------------------------------- quests
function questDef(questId) {
  return findIn(QUESTS, questId);
}
function questObjectives(def) {
  // Coordinator patch (integration): the data file shapes quests as
  // stages[].objective {kind,target,count} — derive flat objectives from
  // stages when no top-level objectives array exists.
  const flat = arr(def && def.objectives).map((o) => (typeof o === 'string' ? { id: o, count: 1 } : o)).filter((o) => o && o.id);
  if (flat.length) return flat;
  return arr(def && def.stages).map((s, i) => {
    const o = obj(s && s.objective);
    return { id: 'stage' + i, count: o.count || 1, kind: o.kind || '', target: o.target || '' };
  });
}

// Take a quest on. Returns {ok, msg}.
export function acceptQuest(S, questId) {
  ensureSave(S);
  const def = questDef(questId);
  if (!def && !questId) return { ok: false, msg: 'No quest named.' };
  const q = S.quests[questId];
  if (q && q.status === 'active') return { ok: true, msg: `The quest "${(def && def.title) || questId}" is already underway.` };
  if (q && q.status === 'done') return { ok: false, msg: `The quest "${(def && def.title) || questId}" is already finished.` };
  S.quests[questId] = { status: 'active', stage: 0, progress: {} };
  return { ok: true, msg: `Quest accepted: "${(def && def.title) || questId}". ${(def && def.description) || ''}`.trim() };
}

// Log progress on one objective. Finishing all objectives moves the
// quest to its final stage, ready to complete.
export function advanceQuest(S, questId, objectiveId, n) {
  ensureSave(S);
  const q = S.quests[questId];
  if (!q || q.status !== 'active') return { ok: false, msg: `The quest ${questId} isn't active right now.` };
  const def = questDef(questId);
  const objectives = questObjectives(def);
  q.progress = obj(q.progress);
  q.progress[objectiveId] = (q.progress[objectiveId] || 0) + Math.max(0, Math.floor(n || 1));
  const doneCount = objectives.filter((o) => (q.progress[o.id] || 0) >= (o.count || 1)).length;
  q.stage = objectives.length ? doneCount : q.stage + 1;
  const ready = !objectives.length || doneCount >= objectives.length;
  return {
    ok: true,
    msg: ready
      ? `All done for "${(def && def.title) || questId}" — go finish it.`
      : `Progress on ${objectiveId}: ${q.progress[objectiveId]}.`,
    stage: q.stage, ready,
  };
}

// Finish a quest and hand out its rewards: gold, XP, items, friendship.
export function completeQuest(S, questId) {
  ensureSave(S);
  const q = S.quests[questId];
  if (!q) return { ok: false, msg: `The quest ${questId} was never taken on.` };
  if (q.status === 'done') return { ok: false, msg: `The quest ${questId} is already finished.` };
  if (q.status !== 'active') return { ok: false, msg: `The quest ${questId} isn't active — accept it first.` };
  const def = questDef(questId);
  const objectives = questObjectives(def);
  const doneCount = objectives.filter((o) => ((q.progress || {})[o.id] || 0) >= (o.count || 1)).length;
  if (objectives.length && doneCount < objectives.length) {
    return { ok: false, msg: `Not finished yet — ${objectives.length - doneCount} part${objectives.length - doneCount === 1 ? '' : 's'} left.`, stage: q.stage };
  }
  q.status = 'done';
  q.stage = objectives.length || 1;
  const rewards = obj(def && def.rewards);
  const gold = typeof rewards.gold === 'number' ? rewards.gold : 25;
  const xp = typeof rewards.xp === 'number' ? rewards.xp : 50;
  // Coordinator patch (integration): data rewards.items is an array of ids.
  const itemsRaw = rewards.items;
  const items = Array.isArray(itemsRaw)
    ? itemsRaw.reduce((m, id) => { m[id] = (m[id] || 0) + 1; return m; }, {})
    : obj(itemsRaw);
  const friend = obj(rewards.friendship);
  S.gold += gold;
  for (const [item, n] of Object.entries(items)) S.inventory[item] = (S.inventory[item] || 0) + n;
  for (const p of S.party) gainXP(S, p.id, xp);
  for (const [npc, pts] of Object.entries(friend)) gainFriendship(S, npc, pts);
  const bits = [`${gold} gold`, `${xp} XP for the whole party`];
  if (Object.keys(items).length) bits.push(Object.entries(items).map(([i, n]) => `${n} x ${i}`).join(', '));
  if (Object.keys(friend).length) bits.push(Object.entries(friend).map(([n, p]) => `+${p} friendship with ${n}`).join(', '));
  return { ok: true, msg: `Quest complete: "${(def && def.title) || questId}". Rewards: ${bits.join('; ')}.`, rewards: { gold, xp, items, friendship: friend } };
}

// ---------------------------------------------------------------- party / save
// A fresh save: the four avatars at level 1 in Emberfall Town, default
// classes (their affinities), starter gear, and one starter creature for Tony.
export function newGame(S) {
  const starterSpecies = (arr(CREATURES)[0] && (arr(CREATURES)[0].id || arr(CREATURES)[0].species)) || 'ember_kit';
  const starterDef = speciesDef(starterSpecies) || SPECIES_FALLBACK.ember_kit;
  const starterMaxHp = (starterDef.baseHp || 20) + 5 * 4;
  const starterUid = 'c_starter_tony';
  const fresh = {
    party: [
      { id: 'tony', cls: 'creature_trainer', level: 1, xp: 0, hp: 34, maxHp: 34, mp: 12, maxMp: 12, skills: ['bind'], gear: { weapon: 'rusty_blade', armor: 'worn_cloak', trinket: 'lucky_charm' }, creatureId: starterUid },
      { id: 'autumn', cls: 'harmony_keeper', level: 1, xp: 0, hp: 30, maxHp: 30, mp: 20, maxMp: 20, skills: ['kind_words'], gear: { weapon: 'rusty_blade', armor: 'worn_cloak', trinket: 'thorn_ring' }, creatureId: null },
      { id: 'summer', cls: 'collector_crafter', level: 1, xp: 0, hp: 30, maxHp: 30, mp: 16, maxMp: 16, skills: ['collectors_eye'], gear: { weapon: 'rusty_blade', armor: 'worn_cloak', trinket: 'lucky_charm' }, creatureId: null },
      { id: 'aimmianna', cls: 'twilight_allrounder', level: 1, xp: 0, hp: 32, maxHp: 32, mp: 16, maxMp: 16, skills: ['shadow_weave'], gear: { weapon: 'rusty_blade', armor: 'worn_cloak', trinket: 'thorn_ring' }, creatureId: null },
    ],
    creatures: [
      { uid: starterUid, species: starterDef.id || starterSpecies, level: 5, xp: 0, hp: starterMaxHp, maxHp: starterMaxHp, moves: speciesMoves(starterDef, 5), friendship: 10 },
    ],
    inventory: { ember_tea: 2 },
    materials: {},
    quests: {},
    friendship: {},
    collections: {},
    flags: {},
    gold: 50,
    area: 'emberfall_town',
    pos: { x: 0, y: 0 },
    chapter: 1,
  };
  if (S && typeof S === 'object') {
    for (const k of Object.keys(S)) delete S[k];
    Object.assign(S, fresh);
    return S;
  }
  return fresh;
}

// Rest the whole party (and all creatures) back to full HP and MP.
export function healParty(S) {
  ensureSave(S);
  let healed = 0;
  for (const m of S.party) {
    if (m.hp < m.maxHp || m.mp < (m.maxMp || m.mp)) healed += 1;
    m.hp = m.maxHp;
    m.mp = m.maxMp || m.mp;
  }
  for (const c of S.creatures) {
    if (c.hp < c.maxHp) healed += 1;
    c.hp = c.maxHp;
  }
  return { ok: true, msg: healed ? `Everyone rests by the emberlight — all healed.` : 'Everyone is already at full strength.', healed };
}

// Re-exported so other modules can use the chart without importing data.
export { TYPE_CHART };
