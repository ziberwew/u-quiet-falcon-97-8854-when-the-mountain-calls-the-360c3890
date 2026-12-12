// weather.js — the Wind Ledger: a seeded, honest 3-turn forecast. Gusts push
// exposed climbers, whiteouts hide foes, thaw makes rivers bite. Planning
// around the ledger (or carrying the cloak) is a decision every few turns.
import { WEATHERS } from "./data.js";

export const weatherAt = (world, turn) =>
  WEATHERS.find((w) => w.id === world.weather[turn % world.weather.length]);

export function forecast(world, turn) {
  return [0, 1, 2].map((d) => ({ inTurns: d, ...weatherAt(world, turn + d) }));
}

// Apply this turn's weather after the player acts. Returns log lines.
export function applyWeather(state, canStand) {
  const w = weatherAt(state.world, state.turn);
  const lines = [];
  const gear = new Set(state.pack);
  if (w.id === "gust" && state.region >= 5 && !gear.has("cloak") && !gear.has("muffler")) {
    if (canStand(state.x + 1, state.y)) {
      state.x += 1;
      lines.push("GUST: the wind shoves you east. A storm cloak would hold you.");
    }
  }
  if (w.id === "thaw" && state.world.tiles[state.y][state.x] === "~") {
    if (!gear.has("rope") && !gear.has("hook")) {
      state.hp -= 2;
      lines.push("THAW: the risen river bites for 2. Rope would ford it safely.");
    }
  }
  if (w.id === "whiteout" && !gear.has("lantern")) state.warmth -= 1;
  return lines;
}

export const foeHidden = (state, foe) =>
  weatherAt(state.world, state.turn).id === "whiteout" &&
  !state.pack.includes("lantern") &&
  Math.abs(foe.x - state.x) + Math.abs(foe.y - state.y) > 2;
