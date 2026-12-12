// main.js — run orchestration: keyboard turns, movement against gates and
// gear, foe turns, the quest, the changed RETURN pass, death and the outcome
// report. Auto-starts into the densest frame: no menu, the pass is the cover.
import { GEAR, GATE_TILES } from "./data.js";
import { generate, transformForReturn, regionOf, regionName } from "./world.js";
import { resolveStance } from "./combat.js";
import { applyWeather } from "./weather.js";
import { render } from "./render.js";
import { bindKeys } from "./input.js";
import { makeRng } from "./rng.js";
import { stageShot } from "./shots.js";

const els = Object.fromEntries(
  ["map", "seedline", "phase", "vitals", "quest", "clue", "ledger", "gear",
   "gates", "log", "encounter", "banner", "outcome"]
    .map((id) => [id, document.getElementById(id)]));

const params = new URLSearchParams(location.search);
let seed = params.get("seed") || "NINE-SADDLES-7";
let state, rng;

export function newRun(newSeed) {
  seed = newSeed;
  rng = makeRng("run:" + seed);
  state = {
    seed, world: generate(seed), x: 3, y: 4, region: 1, turn: 1,
    hp: 24, maxHp: 24, warmth: 16, supplies: 3, kills: 0,
    pack: [], anchors: [], seen: new Set([1]), phase: "outbound",
    charges: { salt: 3, flare: 2 }, trail: new Set(["3,4"]), route: [1],
    encounter: null, outcome: null, banner: "",
    log: [`The mountain calls. Seed ${seed} deals one quest — read the true clue.`],
  };
  return state;
}

const say = (line) => { state.log.push(line); };
const gearName = (id) => GEAR.find((g) => g.id === id).name;
const hasGate = (gate) =>
  state.pack.some((id) => GEAR.find((g) => g.id === id).gate === gate) ||
  (gate === "river" && (state.pack.includes("rope") || state.pack.includes("hook")));

function canStand(x, y) {
  const t = state.world.tiles[y]?.[x];
  if (!t || t === "#" || t === "^") return false;
  const gate = GATE_TILES[t];
  if (gate && t !== "~" && !hasGate(gate.gate)) return false;
  return !state.world.foes.some((f) => f.alive && f.x === x && f.y === y);
}

function endRun(won, cause) {
  const q = state.world.quest;
  const score = state.kills * 40 + state.seen.size * 60 + state.turn * 2
    + (q.done ? 500 : 0) + (won ? 700 + state.hp * 15 : 0);
  state.outcome = won
    ? { title: "★ YOU CAME HOME", score,
        text: `${q.done ? q.title + " — done." : ""} The pass changed behind you, and still you crossed it back.` }
    : { title: "† THE MOUNTAIN KEEPS YOU", score,
        text: `Death ends the run: ${cause} The pass keeps its quest for the next seed.` };
  say(state.outcome.title + ` Score ${score}.`);
}

function checkTile() {
  const { world } = state;
  const t = world.tiles[state.y][state.x];
  const item = world.items.find((i) => !i.taken && i.x === state.x && i.y === state.y);
  if (item) say(`Here lies ${gearName(item.id)} — press G to take it (pack ${state.pack.length}/6).`);
  if (t === "?") say(world.quest.clue);
  if (t === "+") {
    const shrine = world.shrines.find((s) => s.x === state.x && s.y === state.y);
    if (shrine && !shrine.used) {
      shrine.used = true;
      const heal = state.pack.includes("bell") ? 10 : 6;
      state.hp = Math.min(state.maxHp, state.hp + heal);
      state.warmth = Math.min(20, state.warmth + 6);
      say(`Shrine of Region ${state.region}: +${heal} HP, +6 warmth. One of 4 shrines.`);
    }
  }
  if (t === "X" && !world.quest.done) {
    world.quest.done = true;
    state.phase = "return";
    state.banner = "QUEST DONE — NOW GET HOME: THE PASS HAS CHANGED";
    say(world.quest.done);
    say(transformForReturn(world, rng));
  }
  if (t === "E" && state.phase === "return" && !state.outcome) endRun(true);
  else if (t === "E") say("The trailhead. Leaving now would abandon the quest.");
}

function foeTurns() {
  for (const foe of state.world.foes) {
    if (!foe.alive) continue;
    if (foe.snared > 0) { foe.snared--; continue; }
    const dist = Math.abs(foe.x - state.x) + Math.abs(foe.y - state.y);
    if (dist === 1 && !state.encounter) { state.encounter = foe; say(`A ${foe.name} blocks you — choose a stance (1-4).`); }
    else if (dist <= 5 && dist > 1 && rng.chance(0.7)) {
      const dx = Math.sign(state.x - foe.x), dy = Math.sign(state.y - foe.y);
      const steps = Math.abs(state.x - foe.x) > Math.abs(state.y - foe.y)
        ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
      for (const [sx, sy] of steps) {
        const nx = foe.x + sx, ny = foe.y + sy;
        const t = state.world.tiles[ny]?.[nx];
        if (t && !"#^%&:=~W".includes(t) &&
            !state.world.foes.some((f) => f.alive && f !== foe && f.x === nx && f.y === ny)) {
          foe.x = nx; foe.y = ny; break;
        }
      }
    }
    foe.turn++;
  }
}

function advanceTurn() {
  state.turn++;
  state.region = regionOf(state.x, state.y);
  if (!state.seen.has(state.region)) {
    state.seen.add(state.region);
    state.route.push(state.region);
    say(`Region ${state.region}/9 — ${regionName(state.region)}.`);
  }
  for (const line of applyWeather(state, canStand)) say(line);
  state.region = regionOf(state.x, state.y);
  if (state.pack.includes("stove")) state.warmth = Math.min(20, state.warmth + 1);
  if (state.turn % 6 === 0) {
    if (state.supplies > 0) { state.supplies--; say("You eat. -1 supplies."); }
    else { state.hp -= 2; say("Hungry: -2 HP. Foes and rations feed you."); }
  }
  if (state.warmth <= 0) { state.hp -= 2; state.warmth = 2; say("Freezing: -2 HP. Find a shrine or a stove."); }
  foeTurns();
  checkTile();
  if (state.hp <= 0 && !state.outcome) endRun(false, "your strength gave out on the trail.");
  render(state, els);
}

function move(dx, dy) {
  if (state.outcome || state.encounter) return;
  const nx = state.x + dx, ny = state.y + dy;
  const foe = state.world.foes.find((f) => f.alive && f.x === nx && f.y === ny);
  if (foe) { state.encounter = foe; say(`You face the ${foe.name}. Its intent is telegraphed — choose.`); render(state, els); return; }
  const t = state.world.tiles[ny]?.[nx];
  const gate = GATE_TILES[t];
  if (gate && t !== "~" && !hasGate(gate.gate)) {
    const need = GEAR.filter((g) => g.gate === gate.gate).map((g) => g.name).join(" or ");
    say(`A ${gate.label} bars the way. Gear gates danger: carry ${need}.`);
    render(state, els); return;
  }
  if (!canStand(nx, ny)) { say(t === "^" ? "Pines block you." : "Crags block you."); render(state, els); return; }
  // Heavy pack on scree without boots costs the turn's warmth.
  const weight = state.pack.reduce((s, id) => s + GEAR.find((g) => g.id === id).weight, 0);
  state.x = nx; state.y = ny;
  state.trail.add(nx + "," + ny);
  if (t === "," && weight >= 5 && !state.pack.includes("boots")) {
    state.warmth -= 1; say("Heavy pack on scree: -1 warmth. Scree boots would help.");
  }
  if (t === "~") say(hasGate("river") ? "You ford the river on your rope." : "Cold river! Thaw will make it bite.");
  advanceTurn();
}

function stance(key) {
  if (!state.encounter || state.outcome) return;
  const foe = state.encounter;
  const { lines, slipped, wasted } = resolveStance(state, foe, key, rng);
  lines.forEach(say);
  if (wasted) { render(state, els); return; }
  if (slipped || !foe.alive) state.encounter = null;
  if (foe.guardian && !foe.alive && state.world.quest.kind === "beast" && !state.world.quest.done) {
    state.x = state.world.quest.x; state.y = state.world.quest.y; // step onto X
  }
  advanceTurn();
}

function take() {
  const item = state.world.items.find((i) => !i.taken && i.x === state.x && i.y === state.y);
  if (!item) { say("Nothing to take here."); render(state, els); return; }
  if (item.id === "rations") { item.taken = true; state.supplies += 2; say("Trail rations: +2 supplies."); }
  else if (item.id === "tonic") { item.taken = true; state.hp = Math.min(state.maxHp, state.hp + 6); say("Ember tonic: +6 HP."); }
  else if (state.pack.length >= 6) { say("Pack full (6/6) — choosing gear is choosing risk."); render(state, els); return; }
  else { item.taken = true; state.pack.push(item.id); say(`Took ${gearName(item.id)}: ${GEAR.find((g) => g.id === item.id).blurb}.`); }
  advanceTurn();
}

function anchor() {
  if (state.anchors.length >= 3) { say("Three anchors already sing on the pass."); render(state, els); return; }
  state.anchors.push({ x: state.x, y: state.y });
  if (state.pack.includes("piton")) state.hp = Math.min(state.maxHp, state.hp + 2);
  say(`Anchor ${state.anchors.length}/3 set in Region ${state.region} — a safe mark for the way back.`);
  advanceTurn();
}

bindKeys((ev) => {
  if (ev.type === "move") move(ev.dx, ev.dy);
  else if (ev.type === "stance") stance(ev.key);
  else if (ev.type === "take") take();
  else if (ev.type === "anchor") anchor();
  else if (ev.type === "wait") { say("You wait, watching the Wind Ledger."); advanceTurn(); }
  else if (ev.type === "restart") { newRun(seed); render(state, els); }
  else if (ev.type === "newseed") { newRun("SADDLE-" + Math.floor(Math.random() * 90000 + 10000)); render(state, els); }
});

newRun(seed);
stageShot(params.get("shot"), () => state, { say, render: () => render(state, els), transformForReturn, rng: () => rng });
render(state, els);
