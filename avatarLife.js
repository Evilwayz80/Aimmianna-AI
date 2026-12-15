// avatarLife.js — 2.4.58: Aimmianna's idle life + autonomous wandering.
//
// PURE module: no DOM, no three.js import, no network. It returns plain
// bone/axis/angle lists that world3d.js applies with its existing
// quaternion temps after mixer.update(), and pure wander-target picks
// that tick() turns into her.path. That keeps this file testable in
// node against the real GLB (see /tmp/fk-2.4.58*.mjs) without a browser.
//
// ---- What the real GLB actually has (FK-verified 2026-12-08,
// aimmianna-rigged-nodraco.glb, 78 joints, 1 morph target slim_petite):
//   * Spine01 / Spine02 / Waist drive real vertices (chest, waist).
//     Hip has no direct weights but moves everything through its
//     children (Pelvis, Waist, thighs). NeckTwist01 -> NeckTwist02 ->
//     Head, and Head drives 23,285 verts (face + hair + neck).
//   * L_Eye / R_Eye / FacialBone have ZERO skin weights and their only
//     children are each other — rotating or scaling them moves nothing
//     on screen. There are no eyelid bones and no eye/mouth morphs.
//     So there is NO blink and NO jaw/mouth motion on this file.
//     The layer below does not fake either: liveliness comes from the
//     bones that do move (spine, hips, neck, head). Hair has no bones
//     of its own — it is skinned to Head, so head/neck motion carries it.
//   * Local axes, measured from the bind pose (forward = +Z, right = -X):
//     Spine/Hip local Z ~= pitch (nod / lean forward-back),
//     local X ~= roll (side lean), local Y ~= vertical (twist / yaw).
//     Head local Y ~= vertical (look left/right); Head nod uses the
//     POSE_BONES convention axis [-0.5, 0, -0.87].
//   * The idle + walk clips already animate every joint, so this layer
//     stays SMALL (hundredths of a radian) — it adds life on top of the
//     clip, it never fights it.

export const LIFE_BONE_NAMES = ["Spine01", "Spine02", "Waist", "Hip", "Head", "NeckTwist01", "NeckTwist02", "L_UpperArm", "R_UpperArm", "L_Forearm", "R_Forearm", "L_Clavicle", "R_Clavicle"];

// Head nod axis, same convention as POSE_BONES in world3d.js.
const HEAD_NOD_AXIS = [-0.5, 0, -0.87];

export function createLifeState() {
  return {
    // look-around ("glance") state — smoothed current + target + retarget time
    glanceYaw: 0,
    glancePitch: 0,
    glanceTargetYaw: 0,
    glanceTargetPitch: 0,
    glanceUntil: 0,
    // talk weight ramps 0 -> 1 while she talks so the nod never snaps on
    talkWeight: 0,
    // accumulated talk-nod phase (keeps the rhythm continuous when
    // talking starts/stops instead of jumping with clock time)
    talkPhase: 0,
  };
}

// Per-mode weights: breathe = chest motion, head = look-around + tilt,
// shift = hip weight shifts. Seated/lying poses keep breathing only;
// dance/skate/workout and pose overrides keep a little breathing so she
// never looks frozen, and nothing else (the activity owns the body).
function modeWeights(mode) {
  switch (mode) {
    case "idle":
    case "talk":
      return { breathe: 1, head: 1, shift: 1 };
    case "walk":
      return { breathe: 0.5, head: 0.5, shift: 0 };
    case "sit":
    case "read":
    case "coffee":
    case "type":
    case "crossleg":
    case "cuddleSit": // 2.4.92: cuddling seated breathes like sitting
      return { breathe: 0.6, head: 0.6, shift: 0 };
    case "lie":
    case "bath":
    case "cuddleLie": // 2.4.92: cuddling lying breathes like lying
      return { breathe: 0.5, head: 0, shift: 0 };
    default:
      // 2.4.89: viewer/pose modes (wave, heart, dance, assignments...)
      // used to fall here with breathing only — she read as a stiff
      // stick (Tony). Poses now keep head turns, weight shifts and
      // arm life at reduced strength so every pose stays alive.
      return { breathe: 0.85, head: 0.75, shift: 0.65 };
  }
}

// computeIdleLife(t, dt, state, opts) -> [{ bone, axis, angle }, ...]
// t = clock elapsed seconds (monotonic), dt = frame delta seconds.
// opts = { mode, talking, rand } — rand defaults to Math.random and is
// injected in tests for determinism. Angles are radians, all small.
// The caller applies each turn after mixer.update() (bone.quaternion
// .multiply(q)), so nothing accumulates across frames.
/* 2.4.72 — head-spin hardening. Tony reported her head spinning all
   the way around. The glance math here was already bounded (±0.26
   rad), so a full spin cannot come from one frame of this file — it
   comes from small turns ACCUMULATING frame after frame when the
   animation mixer does not rewrite a bone (see the guard in
   world3d.js update()). This file now also refuses to ever emit an
   unbounded turn: state, targets, dt and every returned angle are
   sanitized and clamped to natural human range, so no bad clock, no
   NaN and no poisoned state can wind her head up. */
const clampN = (v, lo, hi, fallback) => {
  v = Number(v);
  if (!Number.isFinite(v)) return fallback;
  return v < lo ? lo : v > hi ? hi : v;
};
export const HEAD_LIMITS = { glanceYaw: 0.45, glancePitch: 0.30, turn: 0.50 };
export function computeIdleLife(t, dt, state, opts) {
  t = clampN(t, 0, 1e9, 0);
  dt = clampN(dt, 0, 0.05, 0);
  if (!state || typeof state !== "object") state = createLifeState();
  state.glanceYaw = clampN(state.glanceYaw, -HEAD_LIMITS.glanceYaw, HEAD_LIMITS.glanceYaw, 0);
  state.glancePitch = clampN(state.glancePitch, -HEAD_LIMITS.glancePitch, HEAD_LIMITS.glancePitch, 0);
  state.glanceTargetYaw = clampN(state.glanceTargetYaw, -HEAD_LIMITS.glanceYaw, HEAD_LIMITS.glanceYaw, 0);
  state.glanceTargetPitch = clampN(state.glanceTargetPitch, -HEAD_LIMITS.glancePitch, HEAD_LIMITS.glancePitch, 0);
  state.glanceUntil = clampN(state.glanceUntil, 0, 1e9, 0);
  state.talkWeight = clampN(state.talkWeight, 0, 1, 0);
  state.talkPhase = clampN(state.talkPhase, 0, 1e7, 0) % (Math.PI * 200);
  const mode = opts.mode || "idle";
  const talking = !!opts.talking;
  const rand = opts.rand || Math.random;
  const w = modeWeights(mode);
  // 2.4.89: viewer "life" intensity (0 = still, 1 = normal, up to
  // 2 = extra lively for photo assignments). Scales every turn.
  const lifeScale = clampN(opts.life, 0, 2, 1);
  w.breathe *= lifeScale; w.head *= lifeScale; w.shift *= lifeScale;

  // Talk weight ramps so the nod fades in/out over ~0.25 s.
  const wantTalk = talking ? 1 : 0;
  state.talkWeight += (wantTalk - state.talkWeight) * Math.min(1, dt * 4);
  const tw = state.talkWeight;
  // Talk-nod phase advances only while talking (weighted), so the
  // rhythm never jumps when she starts or stops.
  state.talkPhase += dt * 6.5 * tw;

  const turns = [];
  const push = (bone, axis, angle) => {
    // Every single turn is clamped to natural range — her head and
    // neck can never be handed a spin, whatever the inputs were.
    angle = clampN(angle, -HEAD_LIMITS.turn, HEAD_LIMITS.turn, 0);
    if (angle !== 0) turns.push({ bone, axis, angle });
  };

  // ---- Breathing: chest rise/fall on the spine pitch axis.
  // ~4 s breath cycle; a touch faster + deeper while talking.
  const breathRate = 1.55 * (1 + 0.35 * tw);
  const breath = (Math.sin(t * breathRate) * 0.022 + Math.sin(t * 0.83) * 0.007) * w.breathe;
  // Positive local-Z leans the chest back (FK probe); inhale is forward.
  push("Spine02", [0, 0, 1], -breath);
  push("Spine01", [0, 0, 1], -breath * 0.6);

  // ---- Weight shifts: slow hip roll + a whisper of twist.
  if (w.shift > 0) {
    const shift = (Math.sin(t * 0.45) * 0.018 + Math.sin(t * 0.23 + 1.3) * 0.012) * w.shift;
    push("Hip", [1, 0, 0], shift);
    push("Waist", [1, 0, 0], -shift * 0.6);
    push("Hip", [0, 1, 0], Math.sin(t * 0.31) * 0.01 * w.shift);
  }

  // ---- Look-around: a glance target every 3.5–8.5 s, eased toward.
  // Yaw ±0.26 rad (~15°), pitch −0.11..+0.07 rad — a look, never a stare.
  if (w.head > 0) {
    if (t >= state.glanceUntil) {
      state.glanceTargetYaw = (rand() * 2 - 1) * 0.26;
      state.glanceTargetPitch = (rand() * 2 - 1) * 0.09 - 0.02;
      state.glanceUntil = t + 3.5 + rand() * 5;
    }
    const ease = Math.min(1, dt * 1.4);
    state.glanceYaw += (state.glanceTargetYaw - state.glanceYaw) * ease;
    state.glancePitch += (state.glanceTargetPitch - state.glancePitch) * ease;
    const yaw = state.glanceYaw * w.head;
    const pitch = state.glancePitch * w.head;
    // The neck shares the turn so it reads as a head turn, not a swivel.
    push("NeckTwist01", [0, 1, 0], yaw * 0.45);
    push("NeckTwist02", [0, 1, 0], yaw * 0.25);
    push("Head", [0, 1, 0], yaw * 0.3);
    push("Head", HEAD_NOD_AXIS, pitch);
    // Tiny continuous head roll so she never holds perfectly still.
    push("Head", [1, 0, 0], Math.sin(t * 0.5) * 0.012 * w.head);
  }

  // ---- Arm + shoulder life (2.4.89): shoulders rise with the
  // breath, arms sway a whisper out of phase, forearms drift —
  // the difference between a person holding a pose and a stick.
  // Amplitudes stay tiny (hundredths of a radian) so pose bones
  // still own the gesture; this only keeps it breathing.
  if (w.breathe > 0) {
    const shoulder = Math.sin(t * breathRate) * 0.012 * w.breathe;
    push("L_Clavicle", [0, 0, 1], shoulder);
    push("R_Clavicle", [0, 0, 1], shoulder);
    const swayL = Math.sin(t * 0.9) * 0.014 * w.breathe;
    const swayR = Math.sin(t * 0.9 + 2.1) * 0.014 * w.breathe;
    push("L_UpperArm", [1, 0, 0], swayL);
    push("R_UpperArm", [1, 0, 0], swayR);
    push("L_Forearm", [0, 0, 1], Math.sin(t * 0.7 + 0.8) * 0.01 * w.breathe);
    push("R_Forearm", [0, 0, 1], Math.sin(t * 0.7 + 2.9) * 0.01 * w.breathe);
    // Hair rides the Head bone, so a soft extra head roll at a
    // different rate reads as hair sway following her turns.
    push("Head", [1, 0, 0], Math.sin(t * 0.83 + 0.6) * 0.008 * w.head);
    push("NeckTwist02", [1, 0, 0], Math.sin(t * 0.83) * 0.006 * w.head);
  }

  // ---- Talk reactions: rhythmic head nods on the nod axis. No jaw or
  // mouth motion exists on this GLB (see header), so the nod + the
  // faster breathing above are the visible talk cues.
  if (tw > 0.02) {
    const nod = (Math.sin(state.talkPhase) * 0.028 + Math.sin(state.talkPhase * 1.7) * 0.012) * tw;
    push("Head", HEAD_NOD_AXIS, nod);
  }

  return turns;
}

// ---- Autonomous wandering -------------------------------------------
// Dwell between wanders: 18–48 s of standing still.
export function nextWanderDwell(rand) {
  return 18 + (rand || Math.random)() * 30;
}

const INDOOR_ROOMS = ["bedroom", "living", "kitchen", "bathroom", "ritual", "wardrobe_studio", "upstairs_lounge", "upstairs_nook", "future_room"]; // 2.4.89: upstairs wanders like downstairs
// Central band for indoor rooms: keeps her off the top/bottom screen
// edges in room view, so she never covers the top buttons (Follow Her,
// Rooms, attach, mic) or the bottom nav (Talk/Phone/Wardrobe/Care/
// Games/More). In follow mode the camera tracks her anyway, so she is
// centred regardless; this band is the room-view guard.
const Z_BAND = [-2.0, 2.2];

// pickWanderTarget(room, currentSpot, homeSpot, wanderCount, spots,
//   roomSpots, rooms, rand) -> { spot } | { x, z } | null
// Same room only, never a pose spot (no sitting/lying down mid-wander),
// every third wander drifts back to her home spot. spots/roomSpots/rooms
// are the real SPOTS / ROOM_SPOTS / ROOMS tables from world3d.js.
export function pickWanderTarget(room, currentSpot, homeSpot, wanderCount, spots, roomSpots, rooms, rand) {
  const rnd = rand || Math.random;
  const names = (roomSpots && roomSpots[room]) || [];
  const inBand = (s) => {
    if (!INDOOR_ROOMS.includes(room)) return true;
    return s.z >= Z_BAND[0] && s.z <= Z_BAND[1];
  };
  const isPlain = (name) => {
    const s = spots[name];
    return s && !s.pose && name !== currentSpot && inBand(s);
  };

  // Every third wander: back to her home spot — only if it is in this
  // room (roaming never leaves the room she is in).
  if (wanderCount % 3 === 2 && homeSpot && isPlain(homeSpot) && spots[homeSpot].room === room) return { spot: homeSpot };

  const candidates = names.filter(isPlain);
  if (candidates.length) return { spot: candidates[Math.floor(rnd() * candidates.length)] };

  // No plain spot in this room (e.g. Builder World has one spot and
  // she is on it): wander to a random point inside the room instead.
  const r = rooms && rooms[room];
  if (!r) return null;
  if (INDOOR_ROOMS.includes(room)) {
    return {
      x: r.x0 + 0.8 + rnd() * Math.max(0.1, r.x1 - r.x0 - 1.6),
      z: Z_BAND[0] + rnd() * (Z_BAND[1] - Z_BAND[0]),
    };
  }
  // Yard / park / builder: open ground, any point inside the room rect.
  const zMin = room === "yard" ? 3.6 : room === "park" ? 8.4 : 18;
  const zMax = room === "yard" ? 8.0 : room === "park" ? 16.8 : 26.3;
  return { x: r.x0 + 0.5 + rnd() * Math.max(0.1, r.x1 - r.x0 - 1), z: zMin + rnd() * (zMax - zMin) };
}
