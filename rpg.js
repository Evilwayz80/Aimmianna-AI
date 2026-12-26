/* Emberfall — an open-world RPG inside Aimmianna (v1, 2.4.50)
   Explore Emberfall with the four heroes (Tony, Autumn, Aimmianna, Summer),
   take quests, fight combo battles, solve puzzles, harvest ingredients and
   brew potions. Systems blend Pokémon (catch/train/battle creatures),
   MLP (friendship + character quests) and Hello Kitty (collections + cozy
   crafting). Classes are choosable; affinities are defaults:
   Tony = Pokémon, Autumn = MLP, Summer = Hello Kitty, Aimmianna = all-rounder.
   Chapter 1 is playable start to finish; later chapters arrive as packs.
   Private to Tony's circle, never for profit. */

import {
  AREAS, NPCS, QUESTS, CREATURES, GEAR, ITEMS, MATERIALS, RECIPES,
  CLASSES, HEROES, HERO_AFFINITIES, STORY, PACKS,
} from "./rpg-data.js?v=2.4.92";
import { createBattle, COMBOS } from "./rpg-battle.js?v=2.4.93";
import { getPuzzle } from "./rpg-puzzles.js?v=2.4.92";
import * as SYS from "./rpg-systems.js?v=2.4.92";

const byId = (list) => {
  const m = {};
  for (const e of list || []) if (e && e.id) m[e.id] = e;
  return m;
};
const AREAS_BY_ID = byId(AREAS);
const NPCS_BY_ID = byId(NPCS);
const QUESTS_BY_ID = byId(QUESTS);
const CREATURES_BY_ID = byId(CREATURES);
const GEAR_BY_ID = byId(GEAR);
const ITEMS_BY_ID = byId(ITEMS);
const MATERIALS_BY_ID = byId(MATERIALS);
const RECIPES_BY_ID = byId(RECIPES);
const CLASSES_BY_ID = byId(CLASSES);
const HEROES_BY_ID = byId(HEROES);

// Which area holds which built puzzle (v1 has 4; gloom_marsh and
// moonpetal_meadow get theirs in a later pack).
const PUZZLE_BY_AREA = {
  emberfall_town: "emberfall_town",
  whisper_woods: "whisper_woods",
  hollow_mine: "hollow_mine",
  starfall_ruins: "starfall_ruins",
};

// Boss fights that aren't wild creatures.
const BOSSES = {
  hollow_herald: { id: "hollow_herald", name: "The Hollow Herald", type: "shade", level: 8, hp: 170, maxHp: 170, atk: 14 },
};

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function makeRPGGame(container, deps) {
  deps = deps || {};
  const LS_KEY = "aimmianna_rpg_v1";
  let fallback = null;
  function fallbackState() {
    if (fallback) return fallback;
    try { fallback = JSON.parse(localStorage.getItem(LS_KEY) || "null") || {}; } catch (e) { fallback = {}; }
    return fallback;
  }
  function fallbackSave() { try { localStorage.setItem(LS_KEY, JSON.stringify(fallback || {})); } catch (e) {} }
  const state = () => (deps.state ? deps.state() : fallbackState());
  const save = () => { if (deps.save) deps.save(); else fallbackSave(); };
  const toast = (m, a) => { if (deps.toast) deps.toast(m, a); };
  const gainXP = (k, n) => { if (deps.gainXP) deps.gainXP(k, n); };
  const speak = (t) => { if (deps.speak) deps.speak(t); };

  // The RPG save lives at state().rpg; first run starts a new game.
  function S() {
    const st = state();
    if (!st.rpg || !Array.isArray(st.rpg.party) || !st.rpg.party.length) {
      st.rpg = {};
      SYS.newGame(st.rpg);
      save();
    }
    SYS.ensureSave(st.rpg);
    return st.rpg;
  }

  // ---- view state (not saved) ----
  let tab = "map";
  let mode = "tabs"; // tabs | battle | puzzle
  let battle = null;
  let battleMeta = null;
  let puzzleId = null;
  let newGameArmed = false;

  function areaDef(id) { return AREAS_BY_ID[id] || AREAS[0]; }
  function npcDef(id) { return NPCS_BY_ID[id]; }
  function questDef(id) { return QUESTS_BY_ID[id]; }
  function creatureDef(id) { return CREATURES_BY_ID[id]; }

  // ---- quest progress -------------------------------------------------
  // Current-stage conditions, checked after every action. Only the current
  // stage can advance, so quests stay in story order.
  function stageDone(s, stage) {
    const o = stage.objective || {};
    const f = s.flags || {};
    switch (o.kind) {
      case "talk": return !!f["talked:" + o.target];
      case "visit": return !!f["visited:" + o.target];
      case "deliver": return !!f["talked:" + o.target];
      case "collect": return ((s.inventory[o.target] || 0) + (s.materials[o.target] || 0)) >= (o.count || 1);
      case "harvest": return (f["harvest_total:" + o.target] || 0) >= (o.count || 1);
      case "kill": return (f["kills:" + o.target] || 0) >= (o.count || 1);
      case "bind": return o.target === "any" ? (f["bound_total"] || 0) >= (o.count || 1) : (f["bound:" + o.target] || 0) >= (o.count || 1);
      case "craft": return (f["crafted:" + o.target] || 0) >= (o.count || 1);
      default: return false;
    }
  }
  function refreshQuests() {
    const s = S();
    let changed = false;
    for (const qid of Object.keys(s.quests || {})) {
      const q = s.quests[qid];
      if (!q || q.status !== "active") continue;
      const def = questDef(qid);
      if (!def || !Array.isArray(def.stages) || !def.stages.length) continue;
      // Advance through as many consecutive finished stages as apply.
      let guard = 0;
      while (guard++ < 10) {
        const idx = q.stage || 0;
        if (idx >= def.stages.length) break;
        if (!stageDone(s, def.stages[idx])) break;
        const r = SYS.advanceQuest(s, qid, "stage" + idx, 999);
        if (!r.ok) break;
        changed = true;
        if (r.ready) { toast("Quest ready to turn in: " + (def.title || qid)); break; }
      }
    }
    if (changed) save();
    return changed;
  }

  // ---- actions --------------------------------------------------------
  function moveTo(areaId) {
    const s = S();
    const a = areaDef(areaId);
    if (!a) return;
    s.area = a.id;
    s.flags["visited:" + a.id] = true;
    refreshQuests();
    save();
    render();
  }
  function talkTo(npcId) {
    const s = S();
    const n = npcDef(npcId);
    if (!n) return;
    s.flags["talked:" + npcId] = true;
    const r = SYS.gainFriendship(s, npcId, 1);
    refreshQuests();
    save();
    toast((n.name || npcId) + ": " + (n.desc || "Good to see you out here."));
    if (r && r.msg) toast(r.msg);
    render();
  }
  function gather(nodeId) {
    const s = S();
    const r = SYS.gatherNode(s, nodeId);
    if (r.ok && r.got) {
      for (const [mat, n] of Object.entries(r.got)) {
        s.flags["harvest_total:" + mat] = (s.flags["harvest_total:" + mat] || 0) + n;
      }
    }
    refreshQuests();
    save();
    toast(r.msg || "Gathered.");
    render();
  }
  function craft(recipeId) {
    const s = S();
    const r = SYS.craftPotion(s, recipeId);
    if (r.ok) s.flags["crafted:" + recipeId] = (s.flags["crafted:" + recipeId] || 0) + 1;
    refreshQuests();
    save();
    toast(r.msg || "Brewed.");
    render();
  }
  function useItem(itemId) {
    const s = S();
    if ((s.inventory[itemId] || 0) < 1) { toast("None left."); return; }
    const def = ITEMS_BY_ID[itemId];
    if (!def) return;
    if (itemId === "healing_potion" || itemId === "ember_salve") {
      const hurt = [...s.party].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      if (!hurt || hurt.hp >= hurt.maxHp) { toast("Nobody needs healing right now."); return; }
      hurt.hp = Math.min(hurt.maxHp, hurt.hp + 30);
      s.inventory[itemId] -= 1;
      toast(hurt.id + " feels better (+30 HP).");
    } else if (itemId === "mana_potion" || itemId === "charm_tea") {
      const low = [...s.party].sort((a, b) => (a.mp / (a.maxMp || 1)) - (b.mp / (b.maxMp || 1)))[0];
      if (!low) return;
      low.mp = Math.min(low.maxMp || low.mp, low.mp + 20);
      s.inventory[itemId] -= 1;
      toast(low.id + " feels sharper (+20 MP).");
    } else {
      toast((def.name || itemId) + " — best kept for the right moment.");
      return;
    }
    save();
    render();
  }
  function examineGrey() {
    const s = S();
    const key = "grey_patch:" + s.area;
    if (s.flags[key]) { toast("This patch is already picked clean."); return; }
    s.flags[key] = true;
    s.inventory.grey_sample = (s.inventory.grey_sample || 0) + 1;
    refreshQuests();
    save();
    toast("You scrape a grey sample off the ground. It feels cold, and wrong.");
    render();
  }

  // ---- battles --------------------------------------------------------
  function enemyDefFor(speciesId, level) {
    const def = creatureDef(speciesId);
    const lv = Math.max(1, level || 1);
    if (!def) return { id: "wild", name: "Wild thing", type: "shade", level: lv, hp: 30, maxHp: 30, atk: 7 };
    return {
      id: "wild_" + def.id, species: def.id, name: "Wild " + def.name,
      type: def.type, level: lv,
      hp: (def.baseHp || 25) + lv * 6, maxHp: (def.baseHp || 25) + lv * 6,
      atk: (def.baseAtk || 8) + lv,
    };
  }
  function startBattle(enemyDefs, meta) {
    battleMeta = meta || {};
    mode = "battle";
    battle = createBattle({
      S: () => S(),
      save: () => save(),
      toast: (m) => toast(m),
      goldBonusPct: () => { try { return deps.wardrobeMoneyBonusPct ? deps.wardrobeMoneyBonusPct() : 0; } catch (e) { return 0; } }, // 2.4.93 wardrobe set money bonus
      onEnd: (res) => {
        const s = S();
        if (res && res.result === "win") {
          for (const e of (res.enemies || [])) {
            if (e && (e.hp <= 0 || e.alive === false)) {
              const sp = e.species || (String(e.id || "").startsWith("wild_") ? String(e.id).slice(5) : null);
              if (sp) s.flags["kills:" + sp] = (s.flags["kills:" + sp] || 0) + 1;
            }
          }
          for (const b of (res.bound || [])) {
            const sp = b.species || b.id;
            if (sp) { s.flags["bound:" + sp] = (s.flags["bound:" + sp] || 0) + 1; s.flags["bound_total"] = (s.flags["bound_total"] || 0) + 1; }
          }
          if (battleMeta && battleMeta.boss === "hollow_herald") {
            s.inventory.hollow_crown_shard = (s.inventory.hollow_crown_shard || 0) + 1;
            toast("The Hollow Herald falls — a crown shard drops from the dark.");
          }
          gainXP("rpg", 5);
          if (deps.onStylePoints && res.rewards && res.rewards.stylePoints) { try { deps.onStylePoints(res.rewards.stylePoints); } catch (e) {} } // 2.4.89
        }
        refreshQuests();
        save();
        mode = "tabs";
        battle = null;
        render();
      },
    });
    render();
    try { battle.render(document.getElementById("rpgBattleRoot"), enemyDefs); } catch (e) { console.warn("RPG battle failed", e); mode = "tabs"; render(); }
  }
  function startWildFight(speciesId) {
    const s = S();
    const area = areaDef(s.area);
    const lv = (area.level || 1) + Math.floor(Math.random() * 2);
    startBattle([enemyDefFor(speciesId, lv)], { species: speciesId });
  }
  function startBossFight(bossId) {
    const b = BOSSES[bossId];
    if (!b) return;
    startBattle([{ ...b }], { boss: bossId });
  }

  // ---- puzzles --------------------------------------------------------
  function openPuzzle(pid) {
    puzzleId = pid;
    mode = "puzzle";
    render();
    try {
      const pz = getPuzzle(pid);
      const root = document.getElementById("rpgPuzzleRoot");
      if (pz && root) pz.render(root, { S: () => S(), save: () => save(), toast: (m) => toast(m) });
    } catch (e) { console.warn("RPG puzzle failed", e); mode = "tabs"; render(); }
  }

  // ---- rendering ------------------------------------------------------
  function h(html) { container.innerHTML = html; bind(); }
  function tabBtn(id, label) {
    return '<button type="button" data-rpg-tab="' + id + '" class="tab' + (tab === id ? " active" : "") + '" role="tab">' + esc(label) + "</button>";
  }
  function headerHtml(s) {
    const area = areaDef(s.area);
    const totalXp = s.party.reduce((a, m) => a + (m.xp || 0), 0);
    return '<h3 style="margin:0 0 4px">Emberfall — Chapter ' + (s.chapter || 1) + (STORY && STORY.chapterTitle ? ": " + esc(STORY.chapterTitle) : "") + '</h3>'
      + '<p class="status-line">' + esc(area.name) + " · " + (s.gold || 0) + " gold · party XP banked " + totalXp + "</p>"
      + '<div class="btn-row tabs" role="tablist">'
      + tabBtn("map", "Map") + tabBtn("quests", "Quests") + tabBtn("party", "Party")
      + tabBtn("bag", "Bag") + tabBtn("craft", "Craft") + tabBtn("creatures", "Creatures")
      + "</div>";
  }

  function mapHtml(s) {
    const area = areaDef(s.area);
    let html = '<p class="help">' + esc(area.desc || "") + "</p>";
    // Exits
    html += '<h4 style="margin:10px 0 4px">Go somewhere</h4><div class="btn-row">';
    for (const ex of area.exits || []) {
      const d = areaDef(ex);
      html += '<button type="button" class="wide-btn" data-rpg-go="' + esc(ex) + '">' + esc(d.name) + " (Lv " + (d.level || 1) + ")</button>";
    }
    html += "</div>";
    // People
    if ((area.npcs || []).length) {
      html += '<h4 style="margin:10px 0 4px">People here</h4><div class="btn-row">';
      for (const nid of area.npcs) {
        const n = npcDef(nid);
        if (!n) continue;
        const fl = SYS.friendshipLevel ? SYS.friendshipLevel(s, nid) : (s.friendship[nid] || 0);
        html += '<button type="button" class="wide-btn" data-rpg-talk="' + esc(nid) + '">' + esc(n.name) + " — " + esc(n.role || "") + " · ♥" + fl + "</button>";
      }
      html += "</div>";
    }
    // Harvest nodes
    const nodes = SYS.listNodes ? SYS.listNodes(s, area.id) : [];
    if (nodes.length) {
      html += '<h4 style="margin:10px 0 4px">Gather</h4><div class="btn-row">';
      for (const n of nodes) {
        html += '<button type="button" class="wide-btn" data-rpg-gather="' + esc(n.id) + '"' + (n.resting ? " disabled" : "") + ">"
          + esc(n.name) + (n.resting ? " (resting)" : " — " + esc(Object.keys(n.yields || {}).join(", "))) + "</button>";
      }
      html += "</div>";
    }
    // Grey patches (world item for the main quest)
    if (s.area === "whisper_woods" || s.area === "gloom_marsh") {
      html += '<div class="btn-row"><button type="button" class="wide-btn" data-rpg-grey="1">Examine the grey patch</button></div>';
    }
    // Wild encounters
    if ((area.encounters || []).length) {
      html += '<h4 style="margin:10px 0 4px">Creatures about</h4><div class="btn-row">';
      for (const sp of area.encounters) {
        const c = creatureDef(sp);
        if (!c) continue;
        html += '<button type="button" class="wide-btn" data-rpg-fight="' + esc(sp) + '">Fight wild ' + esc(c.name) + " · " + esc(c.type) + "</button>";
      }
      html += "</div>";
    }
    // Puzzle spot
    const pz = PUZZLE_BY_AREA[s.area];
    if (pz) {
      const solved = s.flags["puzzle:" + pz + ":solved"];
      html += '<div class="btn-row"><button type="button" class="wide-btn accent" data-rpg-puzzle="' + esc(pz) + '">'
        + (solved ? "The way stands open — look again" : "Something strange here — investigate") + "</button></div>";
    }
    // Boss: the Hollow Herald, in the mine once that quest is active
    if (s.area === "hollow_mine" && s.quests.main_herald && s.quests.main_herald.status === "active") {
      html += '<div class="btn-row"><button type="button" class="wide-btn accent" data-rpg-boss="hollow_herald">Face the Hollow Herald</button></div>';
    }
    // Rest
    html += '<div class="btn-row"><button type="button" class="wide-btn" data-rpg-rest="1">Rest the party (full heal)</button></div>';
    return html;
  }

  function questsHtml(s) {
    let html = "";
    const list = (filter, title) => {
      const qs = QUESTS.filter((q) => filter(q));
      if (!qs.length) return "";
      let out = "<h4 style=\"margin:10px 0 4px\">" + esc(title) + "</h4>";
      for (const q of qs) {
        const st = s.quests[q.id];
        const cur = st && st.status === "active" && Array.isArray(q.stages) ? q.stages[Math.min(st.stage || 0, q.stages.length - 1)] : null;
        out += '<div style="margin-bottom:8px"><b>' + esc(q.title) + "</b> <small>· " + esc(q.type) + "</small><br>"
          + '<span style="opacity:.85">' + esc(q.desc || "") + "</span>";
        if (cur) out += "<br><small>Now: " + esc(cur.text || "") + "</small>";
        if (!st) out += ' <button type="button" class="wide-btn" data-rpg-accept="' + esc(q.id) + '">Take quest</button>';
        else if (st.status === "active") {
          const ready = (st.stage || 0) >= (q.stages || []).length;
          if (ready) out += ' <button type="button" class="wide-btn accent" data-rpg-complete="' + esc(q.id) + '">Turn in</button>';
          else out += " <small>· stage " + ((st.stage || 0) + 1) + " of " + (q.stages || []).length + "</small>";
        } else if (st.status === "done") out += ' <small style="color:#c9a0ff">— done</small>';
        out += "</div>";
      }
      return out;
    };
    html += list((q) => (s.quests[q.id] || {}).status === "active", "Underway");
    html += list((q) => !(s.quests[q.id]), "Available");
    html += list((q) => (s.quests[q.id] || {}).status === "done", "Finished");
    html += '<p class="help">Main quests carry chapter 1. Side quests are how you meet people, find creatures, and stock up. Expansion packs add chapters later — pack 2, "The Tide Turns Grey", is sketched in the notes.</p>';
    html += '<div class="btn-row"><button type="button" class="wide-btn" data-rpg-newgame="1">' + (newGameArmed ? "Tap again to start fresh (erases this save)" : "Start fresh (new game)") + "</button></div>";
    return html;
  }

  function partyHtml(s) {
    let html = "";
    for (const m of s.party) {
      const hero = HEROES_BY_ID[m.id] || {};
      const cls = CLASSES_BY_ID[m.cls] || {};
      const aff = HERO_AFFINITIES[m.id];
      html += '<div style="margin-bottom:10px"><b>' + esc(m.id) + "</b> <small>· " + esc(hero.height || "") + " · Lv " + m.level + " · " + m.hp + "/" + m.maxHp + " HP · " + m.mp + "/" + (m.maxMp || m.mp) + " MP · " + m.xp + " XP</small><br>";
      html += '<label>Class: <select data-rpg-class="' + esc(m.id) + '">';
      for (const c of CLASSES) {
        html += '<option value="' + esc(c.id) + '"' + (c.id === m.cls ? " selected" : "") + ">" + esc(c.name) + (aff === c.id ? " ★ affinity" : "") + "</option>";
      }
      html += "</select></label><br>";
      html += "<small>Skills: " + (m.skills || []).join(", ") + "</small><br>";
      html += "<small>Gear: ";
      for (const slot of ["weapon", "armor", "trinket"]) {
        const g = m.gear && m.gear[slot];
        html += esc(slot) + ": " + esc(g ? (GEAR_BY_ID[g] || {}).name || g : "—") + " ";
      }
      html += "</small><br>";
      // 2.4.89: epic stat panel — the same numbers that fight in battle.
      try {
        const gs = SYS.gearStats(s, m.id);
        html += "<small>Attack <b>" + gs.attack + "</b> · Special <b>" + (gs.special || 0) + "</b> · Armor <b>" + (gs.armor || 0) + "</b> · Toughness <b>" + (gs.toughness || 0) + "</b> · Spirit <b>" + (gs.spirit || 0) + "</b> · Dodge <b>" + (gs.dodge || 0) + "</b> · Health <b>" + (gs.health || 0) + "</b> · Recover <b>" + (gs.recover || 0) + "</b> · Glamour <b>" + (gs.glamour || 0) + "</b> · Style <b>" + (gs.style || 0) + "</b></small><br>";
        if (gs.setName) html += "<small>Set: <b>" + esc(gs.setName) + "</b> (" + gs.setPieces + "/3)" + (gs.setPieces >= 3 ? " — special ready: ✦ " + esc(gs.specialName) : gs.setPieces >= 2 ? " — set bonus active" : "") + "</small><br>";
        else if (gs.specialName) html += "<small>✦ " + esc(gs.specialName) + "</small><br>";
      } catch (e) { /* stats panel is additive; never break the party tab */ }
      html += "</div>";
    }
    // Gear in the bag, to equip
    const bagGear = Object.keys(s.inventory || {}).filter((id) => GEAR_BY_ID[id] && s.inventory[id] > 0);
    if (bagGear.length) {
      html += '<h4 style="margin:10px 0 4px">Gear in the bag</h4>';
      for (const gid of bagGear) {
        const g = GEAR_BY_ID[gid];
        html += '<div><small>' + esc(g.name) + " (" + esc(g.slot) + ", +" + (g.atk || g.def || 0) + ") x" + s.inventory[gid] + "</small> ";
        for (const m of s.party) html += '<button type="button" data-rpg-equip="' + esc(m.id) + ":" + esc(gid) + '">Give to ' + esc(m.id) + "</button> ";
        html += '<button type="button" data-rpg-upgrade="' + esc(gid) + '">Upgrade</button></div>';
      }
    }
    return html;
  }

  function bagHtml(s) {
    let html = "<p><b>" + (s.gold || 0) + " gold</b> · <b>" + (s.stylePoints || 0) + " Style Points</b></p><p class=\"help\">Style Points come from combos, glamour crits, set specials and wins — they also count on her Style Points total in the Wardrobe.</p>";
    const items = Object.keys(s.inventory || {}).filter((id) => s.inventory[id] > 0);
    html += "<h4>Items</h4>";
    if (!items.length) html += "<p class=\"help\">Nothing yet — go gather, win fights, finish quests.</p>";
    for (const id of items) {
      const d = ITEMS_BY_ID[id] || GEAR_BY_ID[id] || {};
      html += '<div><small>' + esc(d.name || id) + " x" + s.inventory[id] + " — " + esc(d.desc || "") + "</small>";
      if (["healing_potion", "mana_potion", "ember_salve", "charm_tea"].includes(id)) {
        html += ' <button type="button" data-rpg-use="' + esc(id) + '">Use</button>';
      }
      html += "</div>";
    }
    const mats = Object.keys(s.materials || {}).filter((id) => s.materials[id] > 0);
    html += "<h4>Materials</h4>";
    if (!mats.length) html += "<p class=\"help\">No materials yet — harvest nodes around Emberfall.</p>";
    for (const id of mats) {
      const d = MATERIALS_BY_ID[id] || {};
      html += "<div><small>" + esc(d.name || id) + " x" + s.materials[id] + "</small></div>";
    }
    return html;
  }

  function craftHtml(s) {
    let html = "<p class=\"help\">Brew potions and alchemy from what you harvest. Summer's Collector Crafter touch makes it cheaper.</p>";
    for (const r of RECIPES) {
      const check = SYS.canCraft ? SYS.canCraft(s, r.id) : { ok: false };
      const needs = Object.entries(r.needs || {}).map(([m, n]) => esc(m) + " " + (s.materials[m] || 0) + "/" + n).join(", ");
      html += '<div style="margin-bottom:8px"><b>' + esc(r.name) + "</b> <small>— needs " + needs + "</small> "
        + '<button type="button" class="wide-btn" data-rpg-craft="' + esc(r.id) + '"' + (check.ok ? "" : " disabled") + ">Brew</button></div>";
    }
    return html;
  }

  function creaturesHtml(s) {
    let html = "<p class=\"help\">Creatures you have bound. They fight beside the party and grow with it. Tony's Creature Trainer touch trains them faster.</p>";
    if (!s.creatures.length) html += "<p class=\"help\">No creatures yet — weaken one in a fight and Bind it.</p>";
    for (const c of s.creatures) {
      const def = creatureDef(c.species) || {};
      const active = (s.activeCreatureId || (s.party[0] || {}).creatureId) === c.uid;
      html += '<div style="margin-bottom:8px"><b>' + esc(def.name || c.species) + "</b> <small>· " + esc(def.type || c.type || "") + " · Lv " + c.level + " · " + c.hp + "/" + c.maxHp + " HP · " + c.xp + " XP · ♥" + (c.friendship || 0) + "</small><br>"
        + "<small>Moves: " + (c.moves || []).join(", ") + "</small><br>"
        + '<button type="button" data-rpg-active-creature="' + esc(c.uid) + '"' + (active ? " disabled" : "") + ">" + (active ? "Active now" : "Set active") + "</button> "
        + '<button type="button" data-rpg-train="' + esc(c.uid) + '">Train (+50 XP, 10 gold)</button></div>';
    }
    const known = new Set((s.creatures || []).map((c) => c.species));
    html += "<h4>Seen in the wild</h4><p class=\"help\">" + CREATURES.map((c) => esc(c.name) + (known.has(c.id) ? " ✓" : "")).join(" · ") + "</p>";
    return html;
  }

  function render() {
    try {
      const s = S();
      if (mode === "battle") {
        if (!document.getElementById("rpgBattleRoot")) {
          container.innerHTML = '<div id="rpgBattleRoot"></div><div class="btn-row"><button type="button" class="wide-btn" data-rpg-flee="1">Run away</button></div>';
          bind();
        }
        return;
      }
      if (mode === "puzzle") {
        if (!document.getElementById("rpgPuzzleRoot")) {
          const pz = getPuzzle(puzzleId);
          container.innerHTML = "<h3>" + esc(pz ? pz.title : "Something strange") + "</h3>"
            + '<p class="help">' + esc(pz ? pz.desc : "") + "</p>"
            + '<div id="rpgPuzzleRoot"></div><div class="btn-row"><button type="button" class="wide-btn" data-rpg-puzzle-back="1">Back to the map</button></div>';
          bind();
          if (pz) pz.render(document.getElementById("rpgPuzzleRoot"), { S: () => S(), save: () => save(), toast: (m) => toast(m) });
        }
        return;
      }
      let html = headerHtml(s);
      if (tab === "map") html += mapHtml(s);
      else if (tab === "quests") html += questsHtml(s);
      else if (tab === "party") html += partyHtml(s);
      else if (tab === "bag") html += bagHtml(s);
      else if (tab === "craft") html += craftHtml(s);
      else if (tab === "creatures") html += creaturesHtml(s);
      h(html);
    } catch (e) {
      console.warn("RPG render failed", e);
      try { container.innerHTML = '<p class="help">Emberfall stumbled — tap the tab again and it should be right back.</p>'; } catch (e2) {}
    }
  }

  function bind() {
    container.querySelectorAll("[data-rpg-tab]").forEach((b) => {
      b.addEventListener("click", () => { tab = b.getAttribute("data-rpg-tab"); mode = "tabs"; newGameArmed = false; render(); });
    });
    container.querySelectorAll("[data-rpg-go]").forEach((b) => b.addEventListener("click", () => moveTo(b.getAttribute("data-rpg-go"))));
    container.querySelectorAll("[data-rpg-talk]").forEach((b) => b.addEventListener("click", () => talkTo(b.getAttribute("data-rpg-talk"))));
    container.querySelectorAll("[data-rpg-gather]").forEach((b) => b.addEventListener("click", () => gather(b.getAttribute("data-rpg-gather"))));
    container.querySelectorAll("[data-rpg-grey]").forEach((b) => b.addEventListener("click", () => examineGrey()));
    container.querySelectorAll("[data-rpg-fight]").forEach((b) => b.addEventListener("click", () => startWildFight(b.getAttribute("data-rpg-fight"))));
    container.querySelectorAll("[data-rpg-puzzle]").forEach((b) => b.addEventListener("click", () => openPuzzle(b.getAttribute("data-rpg-puzzle"))));
    container.querySelectorAll("[data-rpg-boss]").forEach((b) => b.addEventListener("click", () => startBossFight(b.getAttribute("data-rpg-boss"))));
    container.querySelectorAll("[data-rpg-rest]").forEach((b) => b.addEventListener("click", () => {
      const s = S(); SYS.healParty(s); save(); toast("The party rests. Full HP, full MP."); render();
    }));
    container.querySelectorAll("[data-rpg-accept]").forEach((b) => b.addEventListener("click", () => {
      const r = SYS.acceptQuest(S(), b.getAttribute("data-rpg-accept")); toast(r.msg || "Quest accepted."); refreshQuests(); save(); render();
    }));
    container.querySelectorAll("[data-rpg-complete]").forEach((b) => b.addEventListener("click", () => {
      const r = SYS.completeQuest(S(), b.getAttribute("data-rpg-complete")); toast(r.msg || "Turned in."); if (r.ok) { // 2.4.93: wardrobe set money bonus tops up quest gold too
        try { const pct = deps.wardrobeMoneyBonusPct ? deps.wardrobeMoneyBonusPct() : 0; const base = r.rewards && r.rewards.gold ? r.rewards.gold : 0; const bonus = pct > 0 && base > 0 ? Math.floor(base * pct / 100) : 0; if (bonus > 0) { const sq = S(); sq.gold = (sq.gold || 0) + bonus; toast("Wardrobe set bonus: +" + bonus + " gold (" + pct + "%)."); } } catch (e) {}
        speak("Quest done. The town feels a little brighter already."); } save(); render();
    }));
    container.querySelectorAll("[data-rpg-newgame]").forEach((b) => b.addEventListener("click", () => {
      if (!newGameArmed) { newGameArmed = true; render(); return; }
      const st = state(); st.rpg = {}; SYS.newGame(st.rpg); save(); newGameArmed = false; tab = "map"; toast("A new story begins in Emberfall."); render();
    }));
    container.querySelectorAll("[data-rpg-equip]").forEach((b) => b.addEventListener("click", () => {
      const [mid, gid] = (b.getAttribute("data-rpg-equip") || "").split(":");
      const r = SYS.equipGear(S(), mid, gid); toast(r.msg || "Equipped."); save(); render();
    }));
    container.querySelectorAll("[data-rpg-upgrade]").forEach((b) => b.addEventListener("click", () => {
      const r = SYS.upgradeGear(S(), b.getAttribute("data-rpg-upgrade")); toast(r.msg || "Upgraded."); save(); render();
    }));
    container.querySelectorAll("[data-rpg-use]").forEach((b) => b.addEventListener("click", () => useItem(b.getAttribute("data-rpg-use"))));
    container.querySelectorAll("[data-rpg-craft]").forEach((b) => b.addEventListener("click", () => craft(b.getAttribute("data-rpg-craft"))));
    container.querySelectorAll("[data-rpg-active-creature]").forEach((b) => b.addEventListener("click", () => {
      const s = S(); s.activeCreatureId = b.getAttribute("data-rpg-active-creature"); save(); toast("Active creature set."); render();
    }));
    container.querySelectorAll("[data-rpg-train]").forEach((b) => b.addEventListener("click", () => {
      const s = S();
      if ((s.gold || 0) < 10) { toast("Training costs 10 gold."); return; }
      s.gold -= 10;
      const r = SYS.trainCreature(s, b.getAttribute("data-rpg-train"), 50);
      toast(r.msg || "Trained."); save(); render();
    }));
    container.querySelectorAll("[data-rpg-class]").forEach((sel) => sel.addEventListener("change", () => {
      const r = SYS.chooseClass(S(), sel.getAttribute("data-rpg-class"), sel.value);
      toast(r.msg || "Class picked."); save(); render();
    }));
    container.querySelectorAll("[data-rpg-flee]").forEach((b) => b.addEventListener("click", () => {
      try { if (battle) battle.input("flee"); } catch (e) { mode = "tabs"; battle = null; render(); }
    }));
    container.querySelectorAll("[data-rpg-puzzle-back]").forEach((b) => b.addEventListener("click", () => {
      refreshQuests(); save(); mode = "tabs"; puzzleId = null; render();
    }));
  }

  return {
    render,
    sync: render,
    // Harness/test handle (also handy for debugging in the live app).
    _harness: { S, refreshQuests, moveTo, talkTo, gather, craft, useItem, examineGrey, startWildFight, startBossFight, openPuzzle, get battle() { return battle; }, get mode() { return mode; } },
  };
}

export default makeRPGGame;
