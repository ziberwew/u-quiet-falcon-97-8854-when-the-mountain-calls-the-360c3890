// data.js — the pass's vocabulary: 9 named regions, 20 gear items that gate
// danger, 18 foe kinds with telegraphed intents, and the 3 quest shapes.
// Exactly one quest is dealt per seed; its clue is always true.

export const REGIONS = [
  { n: 1, name: "Emberfoot Meadow",  ground: ".", tint: "#16211a", note: "the trailhead" },
  { n: 2, name: "Pinewhisper Steps", ground: ".", tint: "#12211c", note: "a clue stone stands here" },
  { n: 3, name: "Scree Choir",       ground: ",", tint: "#201c16", note: "loose stone, slow going" },
  { n: 4, name: "Lantern Dark",      ground: ":", tint: "#101623", note: "no light but what you carry" },
  { n: 5, name: "The Middle Saddle", ground: ",", tint: "#1d1a24", note: "wind crosses here" },
  { n: 6, name: "Glass Icefall",     ground: "*", tint: "#12222b", note: "ice gates the vault" },
  { n: 7, name: "Saltwind Gorge",    ground: ",", tint: "#241a14", note: "the river runs high" },
  { n: 8, name: "Sunken Shrine",     ground: ".", tint: "#1a1426", note: "old bells under snow" },
  { n: 9, name: "Beastwatch Summit", ground: "*", tint: "#26161c", note: "something watches" },
];

// gate: which danger this gear opens. counter: foe trait it answers.
export const GEAR = [
  { id: "crampons",  name: "Iron crampons",   gate: "ice",    weight: 1, blurb: "cross ice gates, never slip" },
  { id: "lantern",   name: "Storm lantern",   gate: "dark",   weight: 1, blurb: "enter the dark, see whiteout foes" },
  { id: "rope",      name: "Anchor rope",     gate: "chasm",  weight: 1, blurb: "bridge chasms, ford thaw rivers" },
  { id: "salt",      name: "Salt pouch",      gate: "curse",  weight: 0, blurb: "pass curse gates, burn curse-foes" },
  { id: "cloak",     name: "Storm cloak",     gate: "wind",   weight: 1, blurb: "gusts cannot move you" },
  { id: "flare",     name: "Signal flares",   gate: null,     weight: 0, counter: "dark",  blurb: "blind dark-foes in an encounter" },
  { id: "axe",       name: "Ice axe",         gate: null,     weight: 2, counter: "brute", blurb: "PRESS hits brutes twice as hard" },
  { id: "shield",    name: "Kettle shield",   gate: null,     weight: 2, counter: "pounce", blurb: "BRACE reflects a pounce" },
  { id: "boots",     name: "Scree boots",     gate: null,     weight: 1, blurb: "scree and heavy pack never slow you" },
  { id: "stove",     name: "Pocket stove",    gate: null,     weight: 1, blurb: "warmth returns each turn" },
  { id: "rations",   name: "Trail rations",   gate: null,     weight: 0, blurb: "+2 supplies when taken" },
  { id: "tonic",     name: "Ember tonic",     gate: null,     weight: 0, blurb: "heal 6 HP when taken" },
  { id: "bell",      name: "Shrine bell",     gate: null,     weight: 1, counter: "howl", blurb: "silence a howl, shrines heal more" },
  { id: "map",       name: "Surveyor's map",  gate: null,     weight: 0, blurb: "quest target marked from afar" },
  { id: "hook",      name: "Grapple hook",    gate: "chasm",  weight: 1, blurb: "also bridges chasms" },
  { id: "mask",      name: "Ash mask",        gate: "curse",  weight: 0, blurb: "also passes curse gates" },
  { id: "piton",    name: "Piton kit",       gate: null,     weight: 1, blurb: "anchors also heal 2 HP" },
  { id: "lens",      name: "Far lens",        gate: null,     weight: 0, blurb: "see foe intent from 4 tiles" },
  { id: "muffler",   name: "Wool muffler",    gate: "wind",   weight: 0, blurb: "also stands against gusts" },
  { id: "skates",    name: "Bone skates",     gate: "ice",    weight: 1, blurb: "also cross ice, SLIP goes further" },
];

export const GATE_TILES = {
  "%": { gate: "ice",   label: "ice gate" },
  "=": { gate: "chasm", label: "chasm" },
  ":": { gate: "dark",  label: "dark gate" },
  "&": { gate: "curse", label: "curse gate" },
  "~": { gate: "river", label: "thaw river" },
  "W": { gate: "wind",  label: "wind gate" },
};

// intent cycle is telegraphed: the player always sees the foe's next move.
export const FOES = [
  { glyph: "w", name: "pass wolf",      hp: 6,  atk: 2, trait: "pounce", intents: ["POUNCE", "GRAZE", "POUNCE"] },
  { glyph: "g", name: "scree goat",     hp: 5,  atk: 2, trait: "brute",  intents: ["GRAZE", "POUNCE", "GRAZE"] },
  { glyph: "c", name: "cinder crow",    hp: 4,  atk: 1, trait: "howl",   intents: ["HOWL", "GRAZE", "HOWL"] },
  { glyph: "s", name: "snow serpent",   hp: 7,  atk: 3, trait: "pounce", intents: ["GRAZE", "POUNCE", "POUNCE"] },
  { glyph: "d", name: "dark hound",     hp: 8,  atk: 3, trait: "dark",   intents: ["POUNCE", "HOWL", "GRAZE"] },
  { glyph: "t", name: "toll troll",     hp: 12, atk: 4, trait: "brute",  intents: ["GRAZE", "GRAZE", "POUNCE"] },
  { glyph: "h", name: "howling monk",   hp: 8,  atk: 2, trait: "howl",   intents: ["HOWL", "HOWL", "GRAZE"] },
  { glyph: "y", name: "young yeti",     hp: 14, atk: 4, trait: "brute",  intents: ["POUNCE", "GRAZE", "HOWL"] },
  { glyph: "v", name: "veil wraith",    hp: 9,  atk: 3, trait: "curse",  intents: ["HOWL", "POUNCE", "GRAZE"] },
  { glyph: "b", name: "bell bat",       hp: 4,  atk: 1, trait: "dark",   intents: ["GRAZE", "HOWL", "POUNCE"] },
  { glyph: "r", name: "river otter",    hp: 6,  atk: 2, trait: "pounce", intents: ["GRAZE", "POUNCE", "GRAZE"] },
  { glyph: "m", name: "marmot bandit",  hp: 5,  atk: 2, trait: "brute",  intents: ["POUNCE", "GRAZE", "GRAZE"] },
  { glyph: "k", name: "kestrel shade",  hp: 6,  atk: 3, trait: "dark",   intents: ["HOWL", "POUNCE", "HOWL"] },
  { glyph: "o", name: "old ox",         hp: 13, atk: 3, trait: "brute",  intents: ["GRAZE", "GRAZE", "HOWL"] },
  { glyph: "f", name: "frost fox",      hp: 6,  atk: 2, trait: "pounce", intents: ["POUNCE", "POUNCE", "GRAZE"] },
  { glyph: "e", name: "echo eater",     hp: 10, atk: 3, trait: "curse",  intents: ["HOWL", "GRAZE", "POUNCE"] },
  { glyph: "j", name: "juniper jackal", hp: 7,  atk: 2, trait: "pounce", intents: ["GRAZE", "POUNCE", "HOWL"] },
  { glyph: "z", name: "zephyr imp",     hp: 5,  atk: 2, trait: "howl",   intents: ["HOWL", "POUNCE", "GRAZE"] },
];

export const QUESTS = [
  { kind: "relic", verb: "Recover the relic", target: "the Sun Bell Relic",
    region: 8, gateGear: "crampons", gateLabel: "the ice gate",
    done: "The Sun Bell Relic is in your pack. Now get home." },
  { kind: "curse", verb: "Break the curse", target: "the curse of the Sunken Shrine",
    region: 8, gateGear: "salt", gateLabel: "the curse gate",
    done: "The curse breaks like thin ice. Now get home." },
  { kind: "beast", verb: "Drive out the beast", target: "the Beast of Beastwatch",
    region: 9, gateGear: "cloak", gateLabel: "the wind gate",
    done: "The beast flees over the summit. Now get home." },
];

export const WEATHERS = [
  { id: "calm",     label: "CALM",     note: "nothing stirs" },
  { id: "gust",     label: "GUST →",   note: "exposed climbers are pushed east" },
  { id: "whiteout", label: "WHITEOUT", note: "foes hide beyond 2 tiles" },
  { id: "thaw",     label: "THAW",     note: "rivers rise and bite" },
];
