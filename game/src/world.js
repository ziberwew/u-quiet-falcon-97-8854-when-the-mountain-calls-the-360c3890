// world.js — builds the seeded pass: 9 connected regions on one legible map,
// the seed's single quest with its true clue, gated vaults, gear, foes, shrines,
// and the RETURN transformation that changes the pass on the way back.
import { REGIONS, GEAR, FOES, QUESTS } from "./data.js";
import { makeRng } from "./rng.js";

export const W = 54, H = 27;          // 3x3 regions, each 18x9 tiles
export const regionOf = (x, y) =>
  Math.min(2, Math.floor(y / 9)) * 3 + Math.min(2, Math.floor(x / 18)) + 1;
export const regionName = (n) => REGIONS[n - 1].name;

export function generate(seed) {
  const rng = makeRng("saddles:" + seed);
  const tiles = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      const r = REGIONS[regionOf(x, y) - 1];
      let t = r.ground;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) t = "#";
      else if (rng.chance(0.06)) t = "#";                    // crags
      else if (rng.chance(0.09)) t = "^";                    // pines
      else if (rng.chance(0.05)) t = "o";                    // boulders (ledge cover)
      row.push(t);
    }
    tiles.push(row);
  }
  // Carve the connected pass: three east-west trails, three north-south trails.
  const carve = (x, y, t = ".") => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) tiles[y][x] = t; };
  for (const y of [4, 13, 22]) for (let x = 1; x < W - 1; x++) carve(x, y);
  for (const x of [9, 27, 45]) for (let y = 1; y < H - 1; y++) carve(x, y);
  // Region divider ridges with passes where the trails cross.
  for (const x of [18, 36]) for (let y = 1; y < H - 1; y++)
    if (![4, 13, 22].includes(y) && rng.chance(0.75)) tiles[y][x] = "#";
  for (const y of [9, 18]) for (let x = 1; x < W - 1; x++)
    if (![9, 27, 45].includes(x) && rng.chance(0.75)) tiles[y][x] = "#";

  // Rivers in the gorge (region 7) and a chasm shortcut in region 5.
  for (let y = 19; y < 26; y++) if (y !== 22) tiles[y][8] = "~";
  for (let x = 22; x < 33; x++) if (x !== 27) tiles[11][x] = "=";

  // The seed deals exactly one quest.
  const quest = { ...QUESTS[rng.int(0, 2)], done: false };
  const qx = quest.region === 9 ? 47 : 43, qy = quest.region === 9 ? 23 : 21;
  // Vault walls around the quest target; its gate tile needs the named gear.
  const gateTile = quest.kind === "relic" ? "%" : quest.kind === "curse" ? "&" : "W";
  for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (Math.abs(dx) === 3 || Math.abs(dy) === 2) tiles[qy + dy][qx + dx] = "#";
  }
  tiles[qy][qx - 3] = gateTile;                              // the one way in
  tiles[qy][qx] = "X";
  quest.x = qx; quest.y = qy;
  quest.gateTile = gateTile;
  const gearName = GEAR.find((g) => g.id === quest.gateGear).name;
  quest.title = `${quest.verb}: ${quest.target}`;
  quest.clue =
    `TRUE CLUE: “${quest.target} waits in Region ${quest.region} — ` +
    `${regionName(quest.region)}, behind ${quest.gateLabel}. ` +
    `Carry ${gearName} or do not knock.”`;

  // Side gates guarding rich pockets (gear gates danger, not just the quest).
  const pockets = [
    { x: 14, y: 2, tile: ":", gear: "tonic" },   // dark pocket, region 1
    { x: 31, y: 6, tile: "%", gear: "axe" },     // ice pocket, region 2
    { x: 49, y: 11, tile: "&", gear: "bell" },   // curse pocket, region 6
    { x: 5, y: 16, tile: "=", gear: "shield" },  // chasm pocket, region 4
  ];
  const items = [];
  const putItem = (id, x, y) => items.push({ id, x, y, taken: false });
  for (const p of pockets) {
    tiles[p.y][p.x - 1] = p.tile; tiles[p.y][p.x] = "."; putItem(p.gear, p.x, p.y);
  }

  // Gear placement: quest gear always reachable before its gate (regions 2-5),
  // the rest scattered so the 6-slot pack is a real choice.
  const spots = {
    crampons: [24, 4], salt: [27, 7], cloak: [27, 13], lantern: [11, 4],
    rope: [9, 16], flare: [20, 13], boots: [13, 22], stove: [36, 13],
    rations: [4, 4], map: [27, 4], hook: [40, 13], mask: [38, 22],
    piton: [18, 13], lens: [45, 7], muffler: [33, 22], skates: [42, 4],
  };
  for (const [id, [x, y]] of Object.entries(spots)) { tiles[y][x] = "."; putItem(id, x, y); }

  // Clue stone in region 2, shrines in regions 2/4/6/8, exit in region 1.
  tiles[3][12] = "?";
  const shrines = [[15, 7], [6, 11], [48, 16], [38, 24]]
    .map(([x, y]) => { tiles[y][x] = "+"; return { x, y, used: false }; });
  tiles[4][2] = "E";

  // Foes: stronger kinds deeper in the pass; the quest guardian is biggest.
  const foes = [];
  const open = (x, y) => ". ,*:".includes(tiles[y][x]) &&
    !foes.some((f) => f.x === x && f.y === y) && !(x === 3 && y === 4);
  for (let i = 0; i < 26; i++) {
    const region = rng.int(1, 9);
    const rx = ((region - 1) % 3) * 18, ry = Math.floor((region - 1) / 3) * 9;
    for (let tries = 0; tries < 40; tries++) {
      const x = rx + rng.int(2, 15), y = ry + rng.int(1, 7);
      if (!open(x, y)) continue;
      const kind = FOES[Math.min(FOES.length - 1, rng.int(0, 5 + region))];
      foes.push({ ...kind, x, y, maxHp: kind.hp, turn: rng.int(0, 2), alive: true });
      break;
    }
  }
  const guardian = quest.kind === "beast"
    ? { glyph: "B", name: "the Beast of Beastwatch", hp: 20, atk: 5, trait: "brute",
        intents: ["POUNCE", "HOWL", "GRAZE"] }
    : { glyph: "Y", name: "vault yeti guardian", hp: 18, atk: 5, trait: "brute",
        intents: ["GRAZE", "POUNCE", "HOWL"] };
  foes.push({ ...guardian, x: qx + 1, y: qy, maxHp: guardian.hp, turn: 0, alive: true, guardian: true });

  // Weather is seeded too: the Wind Ledger forecast is always honest.
  const weather = Array.from({ length: 400 }, () =>
    rng.pick(["calm", "calm", "gust", "whiteout", "thaw", "calm"]));

  return { tiles, quest, items, foes, shrines, weather, changed: new Set() };
}

// RETURN phase: the pass you cross back is not the pass you crossed out.
// Avalanche seals the middle trail, thaw widens the river, a rope shortcut
// opens through the pines, and fresh foes migrate onto the home trail.
export function transformForReturn(world, rng) {
  const { tiles, changed } = world;
  const mark = (x, y, t) => { tiles[y][x] = t; changed.add(x + "," + y); };
  for (let x = 23; x <= 31; x++) if (x !== 27) mark(x, 13, "#");   // avalanche
  for (let y = 19; y < 26; y++) if (y !== 22) mark(7, y, "~");     // river widens
  for (let y = 10; y <= 17; y++) mark(12, y, ".");                  // shortcut opens
  for (const [x, y] of [[16, 4], [30, 22], [44, 13], [20, 22], [38, 4]]) {
    const kind = FOES[rng.int(6, 15)];
    world.foes.push({ ...kind, x, y, maxHp: kind.hp, turn: 0, alive: true, migrated: true });
    changed.add(x + "," + y);
  }
  return "AVALANCHE! The middle trail is sealed, the river rose, " +
         "new foes hold the home trail — the pass has changed. Reach E.";
}
