// rpg-puzzles.js — Emberfall puzzles (Silent Hill / Zelda / Resident Evil style)
// ES module, no external deps. Logic is pure (no DOM) so the harness can
// solve every puzzle by scripted actions; render() only draws the UI.
//
// Shared save shape (from CONTRACT.md): S = state().rpg, tolerated missing.
//   S.flags     — object, puzzle progress lives in S.flags['puzzle:' + id]
//   S.inventory — object { itemId: count }
//   S.flags['puzzle:' + id + ':solved'] is set true when a puzzle is solved.
//
// Every puzzle exports:
//   { id, area, title, desc, hint, setup(S), check(S, action), render(el, api) }
//   setup(S)  — lazy-inits this puzzle's flag slot, returns it.
//   check(S, action) -> { ok, msg, solved }
//     ok: the action was valid / made progress (a wrong code is ok:false).
//     msg: plain-words text to show the player.
//     solved: true once the puzzle is done (stays true afterwards).
//   render(el, api) — draws the puzzle UI into a DOM element.
//     api = { S, save, toast } — save() persists, toast(msg) shows a message.
//     Both are optional; render never throws when they are missing.
//
// Action shapes (one per puzzle, see each puzzle's comment block):
//   starfall_ruins : { type:'read', what:'note'|'carving' } | { type:'code', value:'7319' }
//   hollow_mine    : { type:'light', value:'coal'|'ember'|'gold'|'frost' } | { type:'reset' }
//   whisper_woods  : { type:'search' } | { type:'take', item:'moonpetal_key' }
//                    | { type:'use', item:'moonpetal_key' }
//   emberfall_town : { type:'ring'|'step', value:'bell_dawn'|'bell_noon'|'bell_dusk'|'bell_midnight' }
//                    | { type:'reset' }
//
// SOLVE_SCRIPT below is the exact action list that solves each puzzle from a
// fresh save — the harness runs it to prove every puzzle is solvable.

function flagsOf(S) {
  if (!S || typeof S !== 'object') S = {};
  if (!S.flags || typeof S.flags !== 'object') S.flags = {};
  return S.flags;
}

function invOf(S) {
  if (!S || typeof S !== 'object') S = {};
  if (!S.inventory || typeof S.inventory !== 'object') S.inventory = {};
  return S.inventory;
}

function slot(S, id) {
  const flags = flagsOf(S);
  const key = 'puzzle:' + id;
  if (!flags[key] || typeof flags[key] !== 'object') {
    flags[key] = { progress: [], attempts: 0, solved: false };
  }
  const s = flags[key];
  if (!Array.isArray(s.progress)) s.progress = [];
  if (typeof s.attempts !== 'number') s.attempts = 0;
  if (typeof s.solved !== 'boolean') s.solved = false;
  return s;
}

function markSolved(S, id) {
  const s = slot(S, id);
  s.solved = true;
  flagsOf(S)['puzzle:' + id + ':solved'] = true;
  return s;
}

function alreadySolved(S, id, doneMsg) {
  const s = slot(S, id);
  if (s.solved) return { ok: true, msg: doneMsg, solved: true };
  return null;
}

function setupPuzzle(S, id) {
  return slot(S, id);
}

// ---------------------------------------------------------------------------
// 1. starfall_ruins — code / lock puzzle (Silent Hill style)
//    A locked star door. The code comes from two clues in the ruins:
//    a torn note and a constellation carving. Both clues are printed in
//    the puzzle text too, so the player is never stuck without them.
//    Code: 7-3-1-9 — the point-count of each of the four carved stars.
// ---------------------------------------------------------------------------
const STARFALL_CODE = '7319';
const STARFALL_RHYME =
  'Seven points on the first star’s crown, three on the second as it tumbles down, ' +
  'one on the third, small and bright, nine on the last that fell that night.';

const starfallRuins = {
  id: 'starfall_ruins',
  area: 'starfall_ruins',
  title: 'The Star Door',
  desc:
    'A heavy door of black stone, cut with four stars. A brass dial waits for ' +
    'four numbers. Tucked in a crack beside it is a torn note, and above the ' +
    'door a constellation is carved into the rock. The note reads: "' +
    STARFALL_RHYME + '" The carving shows the same four stars — count their points.',
  hint:
    'Count the points on each carved star, left to right: 7, then 3, then 1, then 9. ' +
    'The code is 7319.',
  setup(S) {
    return setupPuzzle(S, this.id);
  },
  check(S, action) {
    const done = alreadySolved(S, this.id, 'The Star Door already stands open. Starlight spills through.');
    if (done) return done;
    const a = action || {};
    if (a.type === 'read' && (a.what === 'note' || a.what === 'torn_note')) {
      const s = slot(S, this.id);
      s.noteRead = true;
      return { ok: true, msg: 'The torn note reads: "' + STARFALL_RHYME + '"', solved: false };
    }
    if (a.type === 'read' && (a.what === 'carving' || a.what === 'constellation')) {
      const s = slot(S, this.id);
      s.carvingRead = true;
      return {
        ok: true,
        msg: 'The carving shows four stars. Counting their points, left to right: 7, 3, 1, 9.',
        solved: false,
      };
    }
    if (a.type === 'code') {
      const value = String(a.value == null ? '' : a.value).replace(/\D/g, '');
      const s = slot(S, this.id);
      if (value === STARFALL_CODE) {
        markSolved(S, this.id);
        return { ok: true, msg: 'Click-click-click-click. The stars line up, and the Star Door swings open.', solved: true };
      }
      s.attempts += 1;
      const extra = s.attempts >= 3
        ? ' The note by the door has the whole rhyme — read it again.'
        : ' The rhyme on the torn note gives the numbers, one star at a time.';
      return { ok: false, msg: 'The dial sticks. Wrong code.' + extra, solved: false };
    }
    return { ok: false, msg: 'That does nothing here. Try reading the note or the carving, or entering the 4-digit code.', solved: false };
  },
  render(el, api) {
    if (!el) return;
    const S = (api && api.S) || {};
    const save = (api && api.save) || function () {};
    const toast = (api && api.toast) || function () {};
    const say = (m) => { try { toast(m); } catch (e) { /* toast is best-effort */ } };
    el.innerHTML = '';
    const doc = el.ownerDocument || document;
    const wrap = doc.createElement('div');
    wrap.style.cssText = 'font-family:inherit;color:inherit;';
    const h = doc.createElement('h3');
    h.textContent = '✦ The Star Door ✦';
    wrap.appendChild(h);
    const p = doc.createElement('p');
    p.textContent = starfallRuins.desc;
    wrap.appendChild(p);
    const out = doc.createElement('p');
    out.setAttribute('aria-live', 'polite');
    wrap.appendChild(out);
    const show = (msg) => { out.textContent = msg; say(msg); save(); };

    const mkBtn = (label, fn) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer;';
      b.addEventListener('click', fn);
      wrap.appendChild(b);
      return b;
    };
    mkBtn('Read the torn note', () => {
      show(starfallRuins.check(S, { type: 'read', what: 'note' }).msg);
    });
    mkBtn('Look at the carving', () => {
      show(starfallRuins.check(S, { type: 'read', what: 'carving' }).msg);
    });
    const input = doc.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.maxLength = 4;
    input.placeholder = '4-digit code';
    input.setAttribute('aria-label', '4-digit code');
    input.style.cssText = 'margin:4px;padding:8px;letter-spacing:4px;width:120px;';
    wrap.appendChild(input);
    mkBtn('Turn the dial', () => {
      show(starfallRuins.check(S, { type: 'code', value: input.value }).msg);
    });
    const hintBtn = doc.createElement('button');
    hintBtn.type = 'button';
    hintBtn.textContent = 'Hint';
    hintBtn.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer;';
    hintBtn.addEventListener('click', () => { show(starfallRuins.hint); });
    wrap.appendChild(hintBtn);
    el.appendChild(wrap);
  },
};

// ---------------------------------------------------------------------------
// 2. hollow_mine — environmental puzzle (Zelda style)
//    Four cold braziers. Light them in the order the carts used to run,
//    written in chalk on the mine wall. Wrong brazier and they all go out.
//    Order: coal -> ember -> gold -> frost. When the last one catches, the
//    old mine cart rolls down its track and knocks the blocked way open.
// ---------------------------------------------------------------------------
const MINE_BRAZIERS = ['coal', 'ember', 'gold', 'frost'];
const MINE_ORDER = ['coal', 'ember', 'gold', 'frost'];
const MINE_CLUE =
  'Chalk on the wall reads: "First the coal that starts the fire, then the ember, ' +
  'then the gold that pays, last the frost that cools the day."';

const hollowMine = {
  id: 'hollow_mine',
  area: 'hollow_mine',
  title: 'The Cold Braziers',
  desc:
    'Four cold braziers stand along the mine track, each marked with a carved ' +
    'stone: coal, ember, gold, frost. A rusted mine cart waits at the top of the ' +
    'slope, behind a blocked tunnel. ' + MINE_CLUE,
  hint:
    'Light them in the chalk order: coal first, then ember, then gold, then frost last. ' +
    'One wrong flame and they all go out — start again from coal.',
  setup(S) {
    return setupPuzzle(S, this.id);
  },
  check(S, action) {
    const done = alreadySolved(S, this.id, 'The tunnel is already open — the mine cart did its work.');
    if (done) return done;
    const a = action || {};
    if (a.type === 'reset') {
      slot(S, this.id).progress = [];
      return { ok: true, msg: 'The braziers go dark. Start again from the coal.', solved: false };
    }
    if (a.type === 'light') {
      const value = String(a.value == null ? '' : a.value).toLowerCase().trim();
      const s = slot(S, this.id);
      if (MINE_BRAZIERS.indexOf(value) === -1) {
        return { ok: false, msg: 'There is no brazier called that here. The stones read: coal, ember, gold, frost.', solved: false };
      }
      const next = MINE_ORDER[s.progress.length];
      if (value === next) {
        s.progress.push(value);
        if (s.progress.length === MINE_ORDER.length) {
          markSolved(S, this.id);
          return {
            ok: true,
            msg: 'The frost brazier catches — and the mine cart rattles down the track, smashing the blocked tunnel open. The way through is clear.',
            solved: true,
          };
        }
        return { ok: true, msg: 'The ' + value + ' brazier catches and burns steady. ' + (MINE_ORDER.length - s.progress.length) + ' to go.', solved: false };
      }
      s.progress = [];
      s.attempts += 1;
      return {
        ok: false,
        msg: 'The ' + value + ' brazier sputters and dies — and takes the other flames with it. All out. ' + MINE_CLUE,
        solved: false,
      };
    }
    return { ok: false, msg: 'That does nothing here. Light a brazier: coal, ember, gold, or frost.', solved: false };
  },
  render(el, api) {
    if (!el) return;
    const S = (api && api.S) || {};
    const save = (api && api.save) || function () {};
    const toast = (api && api.toast) || function () {};
    const say = (m) => { try { toast(m); } catch (e) { /* best-effort */ } };
    el.innerHTML = '';
    const doc = el.ownerDocument || document;
    const wrap = doc.createElement('div');
    wrap.style.cssText = 'font-family:inherit;color:inherit;';
    const h = doc.createElement('h3');
    h.textContent = '⛏ The Cold Braziers ⛏';
    wrap.appendChild(h);
    const p = doc.createElement('p');
    p.textContent = hollowMine.desc;
    wrap.appendChild(p);
    const out = doc.createElement('p');
    out.setAttribute('aria-live', 'polite');
    wrap.appendChild(out);
    const show = (msg) => { out.textContent = msg; say(msg); save(); };
    MINE_BRAZIERS.forEach((name) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = 'Light the ' + name + ' brazier';
      b.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer;display:block;';
      b.addEventListener('click', () => {
        show(hollowMine.check(S, { type: 'light', value: name }).msg);
      });
      wrap.appendChild(b);
    });
    const hintBtn = doc.createElement('button');
    hintBtn.type = 'button';
    hintBtn.textContent = 'Hint';
    hintBtn.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer;';
    hintBtn.addEventListener('click', () => { show(hollowMine.hint); });
    wrap.appendChild(hintBtn);
    el.appendChild(wrap);
  },
};

// ---------------------------------------------------------------------------
// 3. whisper_woods — find-and-use puzzle (Resident Evil style)
//    A hollow oak door, sealed shut, with a keyhole shaped like a petal.
//    The moonpetal key grows under the hollow oak in the woods — search for
//    it (or pick it up if the world already placed it in your bag), then use
//    it on the door. Using it without the key in your inventory fails.
//    Item id: 'moonpetal_key' (count in S.inventory).
// ---------------------------------------------------------------------------
const WOODS_ITEM = 'moonpetal_key';

const whisperWoods = {
  id: 'whisper_woods',
  area: 'whisper_woods',
  title: 'The Sealed Hollow Door',
  desc:
    'A door grown into a hollow oak, sealed shut. Its keyhole is shaped like ' +
    'a petal. Something pale glows under the roots nearby — a moonpetal, ' +
    'and where there is a moonpetal, there is a moonpetal key. Search under the oak.',
  hint:
    'Search under the hollow oak to find the moonpetal key, then use the key on the door. ' +
    'The key has to be in your bag — the door will not open for empty hands.',
  setup(S) {
    return setupPuzzle(S, this.id);
  },
  check(S, action) {
    const done = alreadySolved(S, this.id, 'The hollow door already stands open, moonlight coming through.');
    if (done) return done;
    const a = action || {};
    if (a.type === 'search' || (a.type === 'take' && (a.item === WOODS_ITEM || a.item == null))) {
      const inv = invOf(S);
      if ((inv[WOODS_ITEM] || 0) > 0) {
        return { ok: true, msg: 'You already carry the moonpetal key. Use it on the hollow door.', solved: false };
      }
      inv[WOODS_ITEM] = (inv[WOODS_ITEM] || 0) + 1;
      slot(S, this.id).keyFound = true;
      return { ok: true, msg: 'Under the roots, glowing soft blue: the moonpetal key. Taken. Now use it on the hollow door.', solved: false };
    }
    if (a.type === 'take' && a.item !== WOODS_ITEM) {
      return { ok: false, msg: 'There is nothing like that to take here. Look for the moonpetal key under the oak.', solved: false };
    }
    if (a.type === 'use') {
      const item = String(a.item == null ? '' : a.item);
      const inv = invOf(S);
      if (item !== WOODS_ITEM) {
        return { ok: false, msg: 'That does not fit the petal keyhole. The door needs the moonpetal key.', solved: false };
      }
      if ((inv[WOODS_ITEM] || 0) <= 0) {
        return {
          ok: false,
          msg: 'Your hands are empty — the moonpetal key is not in your bag yet. Search under the hollow oak; something glows there.',
          solved: false,
        };
      }
      markSolved(S, this.id);
      return { ok: true, msg: 'The moonpetal key turns like it was always meant to. The hollow door sighs open.', solved: true };
    }
    return { ok: false, msg: 'That does nothing here. Search under the oak for the key, then use it on the door.', solved: false };
  },
  render(el, api) {
    if (!el) return;
    const S = (api && api.S) || {};
    const save = (api && api.save) || function () {};
    const toast = (api && api.toast) || function () {};
    const say = (m) => { try { toast(m); } catch (e) { /* best-effort */ } };
    el.innerHTML = '';
    const doc = el.ownerDocument || document;
    const wrap = doc.createElement('div');
    wrap.style.cssText = 'font-family:inherit;color:inherit;';
    const h = doc.createElement('h3');
    h.textContent = '🌙 The Sealed Hollow Door 🌙';
    wrap.appendChild(h);
    const p = doc.createElement('p');
    p.textContent = whisperWoods.desc;
    wrap.appendChild(p);
    const out = doc.createElement('p');
    out.setAttribute('aria-live', 'polite');
    wrap.appendChild(out);
    const show = (msg) => { out.textContent = msg; say(msg); save(); };
    const mkBtn = (label, fn) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer;';
      b.addEventListener('click', fn);
      wrap.appendChild(b);
      return b;
    };
    mkBtn('Search under the hollow oak', () => {
      show(whisperWoods.check(S, { type: 'search' }).msg);
    });
    mkBtn('Use the moonpetal key on the door', () => {
      show(whisperWoods.check(S, { type: 'use', item: WOODS_ITEM }).msg);
    });
    const hintBtn = doc.createElement('button');
    hintBtn.type = 'button';
    hintBtn.textContent = 'Hint';
    hintBtn.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer;';
    hintBtn.addEventListener('click', () => { show(whisperWoods.hint); });
    wrap.appendChild(hintBtn);
    el.appendChild(wrap);
  },
};

// ---------------------------------------------------------------------------
// 4. emberfall_town — sequence puzzle (Zelda style)
//    Four town bells: Dawn, Noon, Dusk, Midnight. A rhyme nailed to the
//    bell post gives the order they must be rung. One wrong bell and the
//    tune falls apart — start again from the top.
//    Order: bell_dawn -> bell_noon -> bell_dusk -> bell_midnight.
// ---------------------------------------------------------------------------
const TOWN_BELLS = ['bell_dawn', 'bell_noon', 'bell_dusk', 'bell_midnight'];
const TOWN_ORDER = ['bell_dawn', 'bell_noon', 'bell_dusk', 'bell_midnight'];
const TOWN_RHYME =
  'First the Dawn bell wakes the street, then the Noon bell calls to eat, ' +
  'Dusk bell rings the workers home, last the Midnight bell, soft and low, ' +
  'for the ones who wander and roam.';
const TOWN_BELL_NAMES = {
  bell_dawn: 'Dawn bell',
  bell_noon: 'Noon bell',
  bell_dusk: 'Dusk bell',
  bell_midnight: 'Midnight bell',
};

const emberfallTown = {
  id: 'emberfall_town',
  area: 'emberfall_town',
  title: 'The Four Bells',
  desc:
    'Four bells hang over the town square — Dawn, Noon, Dusk, Midnight. A rhyme ' +
    'is nailed to the bell post: "' + TOWN_RHYME + '" Ring them in the rhyme’s order ' +
    'and the old gate at the end of the square will open.',
  hint:
    'Follow the rhyme, in order: Dawn first, then Noon, then Dusk, then Midnight last. ' +
    'One wrong bell and the tune falls apart — start again from Dawn.',
  setup(S) {
    return setupPuzzle(S, this.id);
  },
  check(S, action) {
    const done = alreadySolved(S, this.id, 'The bells already rang true — the old gate stands open.');
    if (done) return done;
    const a = action || {};
    if (a.type === 'reset') {
      slot(S, this.id).progress = [];
      return { ok: true, msg: 'The tune fades. Start again from the Dawn bell.', solved: false };
    }
    if (a.type === 'ring' || a.type === 'step') {
      let value = String(a.value == null ? '' : a.value).toLowerCase().trim();
      // Tolerate bare names ('dawn') as well as full ids ('bell_dawn').
      if (TOWN_BELLS.indexOf(value) === -1 && TOWN_BELLS.indexOf('bell_' + value) !== -1) {
        value = 'bell_' + value;
      }
      const s = slot(S, this.id);
      if (TOWN_BELLS.indexOf(value) === -1) {
        return { ok: false, msg: 'There is no bell called that here. The bells are Dawn, Noon, Dusk, and Midnight.', solved: false };
      }
      const next = TOWN_ORDER[s.progress.length];
      if (value === next) {
        s.progress.push(value);
        if (s.progress.length === TOWN_ORDER.length) {
          markSolved(S, this.id);
          return {
            ok: true,
            msg: 'The Midnight bell fades soft and low — and the old gate at the end of the square swings open.',
            solved: true,
          };
        }
        return { ok: true, msg: 'The ' + TOWN_BELL_NAMES[value] + ' rings true. ' + (TOWN_ORDER.length - s.progress.length) + ' to go.', solved: false };
      }
      s.progress = [];
      s.attempts += 1;
      return {
        ok: false,
        msg: 'Wrong bell — the tune falls apart and the square goes quiet. Start again from the Dawn bell. The rhyme on the post has the order.',
        solved: false,
      };
    }
    return { ok: false, msg: 'That does nothing here. Ring a bell: Dawn, Noon, Dusk, or Midnight.', solved: false };
  },
  render(el, api) {
    if (!el) return;
    const S = (api && api.S) || {};
    const save = (api && api.save) || function () {};
    const toast = (api && api.toast) || function () {};
    const say = (m) => { try { toast(m); } catch (e) { /* best-effort */ } };
    el.innerHTML = '';
    const doc = el.ownerDocument || document;
    const wrap = doc.createElement('div');
    wrap.style.cssText = 'font-family:inherit;color:inherit;';
    const h = doc.createElement('h3');
    h.textContent = '🔔 The Four Bells 🔔';
    wrap.appendChild(h);
    const p = doc.createElement('p');
    p.textContent = emberfallTown.desc;
    wrap.appendChild(p);
    const out = doc.createElement('p');
    out.setAttribute('aria-live', 'polite');
    wrap.appendChild(out);
    const show = (msg) => { out.textContent = msg; say(msg); save(); };
    TOWN_BELLS.forEach((bell) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = 'Ring the ' + TOWN_BELL_NAMES[bell];
      b.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer;display:block;';
      b.addEventListener('click', () => {
        show(emberfallTown.check(S, { type: 'ring', value: bell }).msg);
      });
      wrap.appendChild(b);
    });
    const hintBtn = doc.createElement('button');
    hintBtn.type = 'button';
    hintBtn.textContent = 'Hint';
    hintBtn.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer;';
    hintBtn.addEventListener('click', () => { show(emberfallTown.hint); });
    wrap.appendChild(hintBtn);
    el.appendChild(wrap);
  },
};

export const PUZZLES = [starfallRuins, hollowMine, whisperWoods, emberfallTown];

export function getPuzzle(id) {
  return PUZZLES.find((p) => p.id === id) || null;
}

// SOLVE_SCRIPT — the exact actions that solve each puzzle from a fresh save
// (S = {}). The harness can run these verbatim and every puzzle must end solved.
export const SOLVE_SCRIPT = [
  {
    id: 'starfall_ruins',
    actions: [
      { type: 'read', what: 'note' },
      { type: 'read', what: 'carving' },
      { type: 'code', value: '7319' },
    ],
  },
  {
    id: 'hollow_mine',
    actions: [
      { type: 'light', value: 'coal' },
      { type: 'light', value: 'ember' },
      { type: 'light', value: 'gold' },
      { type: 'light', value: 'frost' },
    ],
  },
  {
    id: 'whisper_woods',
    actions: [
      { type: 'search' },
      { type: 'use', item: 'moonpetal_key' },
    ],
  },
  {
    id: 'emberfall_town',
    actions: [
      { type: 'ring', value: 'bell_dawn' },
      { type: 'ring', value: 'bell_noon' },
      { type: 'ring', value: 'bell_dusk' },
      { type: 'ring', value: 'bell_midnight' },
    ],
  },
];

export default PUZZLES;
