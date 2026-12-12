// combat.js — ordinary encounters are the game: every foe telegraphs its
// intent (POUNCE / GRAZE / HOWL), and the player answers with a stance.
// Terrain and carried gear change what each stance is worth, and the panel
// shows the predicted outcome before the player commits.

export const intentOf = (foe) => foe.intents[foe.turn % foe.intents.length];

export function terrainAt(world, x, y) {
  const t = world.tiles[y][x];
  if (t === "o") return "ledge";
  if (t === "*") return "ice";
  if (t === ",") return "scree";
  if (t === "^") return "pines";
  return "trail";
}

// The four answers to any ordinary encounter, with honest predictions.
export function stanceOptions(state, foe) {
  const intent = intentOf(foe);
  const gear = new Set(state.pack);
  const terrain = terrainAt(state.world, state.x, state.y);
  const pressBase = 4 + (gear.has("axe") && foe.trait === "brute" ? 4 : 0)
    + (terrain === "ledge" ? 2 : 0);
  const pressDmg = intent === "GRAZE" ? pressBase + 3 : pressBase;
  const pressTaken = intent === "POUNCE" ? foe.atk : intent === "HOWL" ? 1 : 0;
  const braceTaken = intent === "POUNCE"
    ? (gear.has("shield") ? 0 : 1) : 0;
  const slipOk = terrain === "ice" && !gear.has("crampons") && !gear.has("skates")
    ? "risky on ice without crampons" : "clean escape, foe loses your trail";
  const counter = counterGear(state, foe);
  return [
    { key: "1", name: "PRESS", intent,
      text: `strike for ${pressDmg} total${intent === "GRAZE" ? " (it grazes — exposed!)" : ""}` +
            `${terrain === "ledge" ? ", ledge +2 included" : ""}, take ${pressTaken}` },
    { key: "2", name: "BRACE", intent,
      text: intent === "POUNCE"
        ? `absorb the pounce, take ${braceTaken}${gear.has("shield") ? ", shield reflects 3" : ", counter for 2"}`
        : intent === "HOWL" ? "cover your ears: no warmth loss, counter for 2"
        : "wait it out safely, foe keeps grazing" },
    { key: "3", name: "SLIP AWAY", intent,
      text: `${slipOk}${intent === "POUNCE" ? ", but a pounce may clip you for 1" : ""}` },
    { key: "4", name: counter ? `USE ${counter.label}` : "USE GEAR", intent,
      text: counter ? counter.text : "no carried gear answers this foe — pack choice matters",
      disabled: !counter },
  ];
}

function counterGear(state, foe) {
  const gear = new Set(state.pack);
  const charges = state.charges || {};
  if (foe.trait === "curse" && gear.has("salt") && (charges.salt ?? 3) > 0)
    return { id: "salt", label: "SALT POUCH",
      text: `salt burns a curse-foe for 7, recoil = no retaliation (1 of ${charges.salt ?? 3} charges)` };
  if (foe.trait === "dark" && gear.has("flare") && (charges.flare ?? 2) > 0)
    return { id: "flare", label: "SIGNAL FLARE",
      text: `flare blinds a dark-foe: 5 dmg, it flees (uses 1 of ${charges.flare ?? 2} charges)` };
  if (foe.trait === "howl" && gear.has("bell"))
    return { id: "bell", label: "SHRINE BELL", text: "bell silences the howl: 4 dmg, warmth restored" };
  if (gear.has("rope"))
    return { id: "rope", label: "ANCHOR ROPE", text: "snare it: foe skips its next 2 turns" };
  return null;
}

// Resolve one stance. Returns log lines; mutates hp/positions via callbacks.
export function resolveStance(state, foe, choice, rng) {
  const intent = intentOf(foe);
  const gear = new Set(state.pack);
  const terrain = terrainAt(state.world, state.x, state.y);
  const lines = [];
  let slipped = false;
  if (choice === "1") {
    let dmg = 4 + (gear.has("axe") && foe.trait === "brute" ? 4 : 0)
      + (terrain === "ledge" ? 2 : 0) + (intent === "GRAZE" ? 3 : 0);
    foe.hp -= dmg;
    lines.push(`PRESS: you strike the ${foe.name} for ${dmg}.`);
    if (foe.hp > 0 && intent === "POUNCE") { state.hp -= foe.atk; lines.push(`Its pounce lands for ${foe.atk}.`); }
    if (foe.hp > 0 && intent === "HOWL") { state.hp -= 1; state.warmth -= 2; lines.push("Its howl chills you: -1 HP, -2 warmth."); }
  } else if (choice === "2") {
    if (intent === "POUNCE") {
      const taken = gear.has("shield") ? 0 : 1;
      state.hp -= taken;
      const back = gear.has("shield") ? 3 : 2;
      foe.hp -= back;
      lines.push(`BRACE: pounce absorbed (-${taken} HP), counter for ${back}.`);
    } else if (intent === "HOWL") {
      foe.hp -= 2; lines.push("BRACE: ears covered, you counter for 2. No chill.");
    } else lines.push("BRACE: it grazes on, unaware. Free breath (+1 warmth)."), state.warmth += 1;
  } else if (choice === "3") {
    const icy = terrain === "ice" && !gear.has("crampons") && !gear.has("skates");
    if (icy && rng.chance(0.5)) { state.hp -= 2; lines.push("SLIP: you skid on ice (-2 HP) but break away."); }
    else lines.push("SLIP: you melt into the pines. It loses your trail.");
    if (intent === "POUNCE" && rng.chance(0.5)) { state.hp -= 1; lines.push("A claw clips you for 1."); }
    slipped = true;
    foe.turn += 2; // it hunts where you were
  } else if (choice === "4") {
    const c = counterGear(state, foe);
    if (!c) return { lines: ["No gear answers this foe."], slipped: false, wasted: true };
    state.charges = state.charges || { salt: 3, flare: 2 };
    if (c.id === "salt") { state.charges.salt--; foe.hp -= 7; lines.push(`SALT: the ${foe.name} recoils, burned for 7 (${state.charges.salt} charges left).`); }
    if (c.id === "flare") { state.charges.flare--; foe.hp -= 5; foe.turn += 2; lines.push(`FLARE: blinded, the ${foe.name} takes 5 and flees a turn (${state.charges.flare} left).`); }
    if (c.id === "bell") { foe.hp -= 4; state.warmth += 3; lines.push("BELL: the howl dies. 4 dmg, +3 warmth."); }
    if (c.id === "rope") { foe.snared = 2; lines.push(`ROPE: snared! The ${foe.name} skips 2 turns.`); }
  }
  if (foe.hp <= 0 && foe.alive) {
    foe.alive = false;
    state.kills++;
    state.supplies += 1;
    lines.push(`The ${foe.name} falls. +1 supplies from its cache.`);
  }
  foe.turn++;
  return { lines, slipped };
}
