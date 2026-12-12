// render.js — draws the whole run at a glance: ASCII pass with region tints,
// and a side panel that always names seed, region, the one quest, its true
// clue, carried gear with the gates it opens, the Wind Ledger and the log.
import { REGIONS, GEAR, GATE_TILES } from "./data.js";
import { W, H, regionOf, regionName } from "./world.js";
import { intentOf, stanceOptions } from "./combat.js";
import { forecast, foeHidden } from "./weather.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const COLORS = {
  "#": "#8d99a6", "^": "#3f9e6e", ".": "#5c6658", ",": "#a08b62", "*": "#cfe6f2",
  "~": "#4fa8d8", "=": "#c98a4b", "%": "#9fe8ff", ":": "#7a86c9", "&": "#c97ac9",
  "o": "#b8a888", "+": "#ffd76b", "?": "#4fd8c4", "X": "#ffb454", "E": "#7dff9a", "W": "#9fe8ff",
  "A": "#ffb454", "$": "#ffd76b", "@": "#ffffff", "!": "#ff6b5e",
};

export function render(state, els) {
  const { world } = state;
  const foeAt = new Map(world.foes.filter((f) => f.alive).map((f) => [f.x + "," + f.y, f]));
  const itemAt = new Map(world.items.filter((i) => !i.taken).map((i) => [i.x + "," + i.y, i]));
  let html = "";
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const tint = REGIONS[regionOf(x, y) - 1].tint;
      let ch = world.tiles[y][x], color = COLORS[ch] || "#ccc", bold = "";
      if (ch === "X" && world.quest.done) { ch = "★"; color = "#7dff9a"; bold = "font-weight:bold"; }
      // Region number in each region's corner: the 9 regions read at a glance.
      if ([1, 19, 37].includes(x) && [1, 10, 19].includes(y)) {
        ch = String(regionOf(x, y)); color = "#ffb454"; bold = "font-weight:bold";
      }
      if (itemAt.has(x + "," + y)) { ch = "$"; color = COLORS.$; bold = "font-weight:bold"; }
      const foe = foeAt.get(x + "," + y);
      if (foe) {
        ch = foeHidden(state, foe) ? "?" : foe.glyph;
        color = foe.guardian ? "#ff6b5e" : "#ff9d5c"; bold = "font-weight:bold";
      }
      if (state.anchors.some((a) => a.x === x && a.y === y)) { ch = "A"; color = COLORS.A; }
      if (state.trail && state.trail.has(x + "," + y) && ". ,*:".includes(ch)) {
        ch = "·"; color = "#ffb454"; bold = "font-weight:bold";
      }
      if (world.changed.has(x + "," + y) && !(x === state.x && y === state.y) && !foe)
        html += `<span style="background:#3a1a16;color:#ff8a7a;font-weight:bold">!</span>`;
      else if (x === state.x && y === state.y)
        html += `<span style="background:#ffb454;color:#14100a;font-weight:bold">@</span>`;
      else
        html += `<span style="background:${tint};color:${color};${bold}">${esc(ch)}</span>`;
    }
    html += "\n";
  }
  els.map.innerHTML = html;

  els.seedline.innerHTML =
    `SEED <b>${esc(String(state.seed))}</b> · REGION <b>${state.region}/9 — ${regionName(state.region)}</b>` +
    ` · TURN ${state.turn}`;
  els.phase.textContent = state.phase === "return"
    ? "◀ RETURN — PASS CHANGED" : "QUEST OUTBOUND ▶";
  els.phase.className = state.phase === "return" ? "return" : "";

  const bar = (v, max, cls) =>
    `<span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></i></span>`;
  els.vitals.innerHTML =
    `<span class="big">@ the adventurer</span> &nbsp; HP ${bar(state.hp, state.maxHp, "hp")} <b>${state.hp}/${state.maxHp}</b><br>` +
    `Warmth ${bar(state.warmth, 20, "warm")} <b>${state.warmth}</b> · Supplies <b>${state.supplies}</b>` +
    ` · Foes felled <b>${state.kills}</b> · Anchors <b>${state.anchors.length}/3</b><br>` +
    `<span class="amber">ROUTE ${state.route.join("›")}</span> <span class="dim">${state.seen.size}/9 regions · home E = Region 1</span>`;

  const q = world.quest;
  els.quest.innerHTML =
    `<span class="big amber">${esc(q.title)}</span><br>` +
    (q.done ? `<span class="teal">Quest done — reach E in Region 1 to end the run alive.</span>`
            : `Target in <b>Region ${q.region} — ${regionName(q.region)}</b>, behind ${q.gateLabel}.`);
  els.clue.textContent = q.done
    ? "RETURN DECISION: avalanche (!) seals the Region 5 trail you came by; " +
      "the Region 7 river rose. Detour north through Regions 6›3›2 to E in Region 1."
    : q.clue;

  els.ledger.innerHTML = forecast(world, state.turn).map((f) =>
    `${f.inTurns === 0 ? "<b class='amber'>NOW</b>" : "+" + f.inTurns} <b>${f.label}</b> <span class="dim">${f.note}</span>`
  ).join("<br>");

  const carried = state.pack.map((id) => GEAR.find((g) => g.id === id));
  els.gear.innerHTML = carried.length
    ? carried.map((g) => `<span class="teal">▸ ${g.name}</span> <span class="dim">${g.blurb}</span>`).join("<br>")
    : `<span class="dim">Empty pack — walk over $ and press G. 20 gear items hide in the pass.</span>`;
  const gates = ["ice", "dark", "chasm", "curse", "wind"].map((gate) => {
    const open = carried.some((g) => g.gate === gate);
    const tile = Object.entries(GATE_TILES).find(([, v]) => v.gate === gate);
    return `<span class="${open ? "teal" : "red"}">${tile ? tile[0] : ""} ${gate} gate ${open ? "OPEN" : "SHUT"}</span>`;
  });
  els.gates.innerHTML = gates.join(" · ");

  els.ledger.parentElement.style.display = state.encounter ? "none" : "block";
  if (state.encounter) {
    const foe = state.encounter;
    els.encounter.style.display = "block";
    els.encounter.innerHTML =
      `<h3>ENCOUNTER — CHOOSE A STANCE (1-4)</h3>` +
      `<div class="big">${foe.glyph} ${esc(foe.name)} · HP ${foe.hp}/${foe.maxHp} · ` +
      `intent: <span class="amber">${intentOf(foe)}</span></div>` +
      stanceOptions(state, foe).map((o) =>
        `<div class="opt"><b>[${o.key}] ${o.name}</b> — ${esc(o.text)}</div>`).join("") +
      `<div class="opt dim">1 stance = 1 turn; next intent ` +
      `${foe.intents[(foe.turn + 1) % foe.intents.length]} (HOWL unbraced -1 HP/-2 warmth), ` +
      `weather ${forecast(world, state.turn)[1].label}. BRACE forever starves.</div>`;
  } else els.encounter.style.display = "none";

  els.log.innerHTML = state.log.slice(-4).map((l) => `<div>${esc(l)}</div>`).join("");
  els.banner.style.display = state.banner ? "block" : "none";
  els.banner.textContent = state.banner || "";

  if (state.outcome) {
    const o = state.outcome;
    els.outcome.style.display = "flex";
    els.outcome.innerHTML = `<div class="card">
      <h2>${o.title}</h2><div>${esc(o.text)}</div>
      <div class="row"><span>Seed</span><b>${esc(String(state.seed))}</b></div>
      <div class="row"><span>Quest</span><b>${esc(q.title)} — ${q.done ? "DONE" : "unfinished"}</b></div>
      <div class="row"><span>Turns / regions seen</span><b>${state.turn} / ${state.seen.size} of 9</b></div>
      <div class="row"><span>Foes felled · gear carried</span><b>${state.kills} · ${state.pack.length}</b></div>
      <div class="row"><span>Score</span><b class="amber">${o.score}</b></div>
      <div class="dim">Press R for a new run on this seed, N for a new seed.<br>
      ASCII art &amp; code: Freya (@wew-ziber), original — no external assets.</div></div>`;
  } else els.outcome.style.display = "none";
}
