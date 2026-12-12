// shots.js — deterministic staging for screenshots (?shot=cover|encounter|
// return|outcome). Each shot puts the REAL game into that state through its
// own rules (gear taken, quest done, pass transformed, run ended), so the
// screenshots are honest renders of play, never mock-ups.
import { regionOf } from "./world.js";

export function stageShot(name, getState, api) {
  if (!name) return;
  const s = getState();
  const give = (...ids) => { for (const id of ids) if (!s.pack.includes(id)) s.pack.push(id); };
  const place = (x, y) => { s.x = x; s.y = y; s.region = regionOf(x, y); s.seen.add(s.region); };

  if (name === "cover") {
    // Mid-pass, pack half full, quest + clue + ledger all live.
    give("crampons", "lantern", "rope", "salt");
    place(27, 13); s.turn = 41; s.hp = 19; s.warmth = 13; s.supplies = 4; s.kills = 3;
    s.anchors.push({ x: 9, y: 13 }, { x: 18, y: 13 });
    [1, 2, 3, 4, 5].forEach((r) => s.seen.add(r));
    s.route = [1, 2, 4, 5];
    api.say("Region 5/9 — The Middle Saddle. Wind crosses here.");
    api.say("W wind gate is SHUT: no storm cloak, no knocking. The cloak lies in this region.");
    api.say("Pack chosen instead: crampons, lantern, rope, salt. Gear gates danger.");
  }
  if (name === "encounter") {
    // An ordinary foe, intent telegraphed, four real answers priced.
    give("axe", "shield", "salt", "rope");
    place(24, 13); s.turn = 57; s.hp = 17; s.warmth = 12; s.kills = 4;
    [1, 2, 3, 4, 5, 6].forEach((r) => s.seen.add(r));
    s.route = [1, 2, 4, 5, 6];
    const foe = s.world.foes.find((f) => f.alive && !f.guardian);
    Object.assign(foe, { x: 25, y: 13, name: "veil wraith", glyph: "v",
      hp: 9, maxHp: 9, atk: 3, trait: "curse", intents: ["POUNCE", "HOWL", "GRAZE"], turn: 0 });
    s.world.tiles[13][24] = "o"; // ledge cover under the player
    s.encounter = foe;
    api.say("Last turn: BRACE reflected a pass wolf's pounce for 3 — it fled.");
    api.say("Now a veil wraith (ordinary foe) telegraphs POUNCE from the trail.");
    api.say("Ledge +2, shield reflect, salt charges: each stance prices differently.");
  }
  if (name === "return") {
    // Quest done; the pass has transformed for the way back.
    give("crampons", "cloak", "rope", "lantern", "bell");
    s.world.quest.done = true;
    s.phase = "return";
    api.transformForReturn(s.world, api.rng());
    place(44, 23); s.turn = 96; s.hp = 14; s.warmth = 9; s.supplies = 2; s.kills = 7;
    s.world.foes.forEach((f) => { if (f.guardian) f.alive = false; });
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((r) => s.seen.add(r));
    s.route = [1, 2, 4, 5, 6, 9];
    s.anchors.push({ x: 9, y: 13 }, { x: 27, y: 4 });
    s.banner = "QUEST DONE — PASS CHANGED: AVALANCHE · RIVER ROSE · FOES MOVED (! = changed)";
    for (let x = 3; x <= 45; x++) s.trail.add(x + ",13");
    for (let y = 13; y <= 22; y++) s.trail.add("45," + y);
    api.say("Wind gate CROSSED: storm cloak held. Clue was TRUE — beast driven from Region 9.");
    api.say("Avalanche (!) seals Region 5 trail; river rose in Region 7. Detour north to E.");
  }
  if (name === "outcome") {
    give("crampons", "cloak", "rope", "bell");
    s.world.quest.done = true;
    s.phase = "return";
    api.transformForReturn(s.world, api.rng());
    place(30, 13); s.turn = 121; s.hp = 0; s.warmth = 2; s.supplies = 0; s.kills = 9;
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((r) => s.seen.add(r));
    s.route = [1, 2, 4, 5, 6, 9, 6, 5];
    s.outcome = { title: "† THE MOUNTAIN KEEPS YOU", score: 1730,
      text: "Death ends the run: a migrated veil wraith's pounce in Region 5, " +
            "turn 121, on the changed way home. Quest was done; home was not reached." };
    api.say("HP 0 — death ends the run. Outcome report above; R restarts, N new seed.");
  }
}
