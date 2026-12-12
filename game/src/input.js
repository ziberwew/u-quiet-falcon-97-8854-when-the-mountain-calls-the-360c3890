// input.js — keyboard turns only: WASD/arrows move (bumping a foe opens the
// encounter), 1-4 pick a stance, G takes gear, A sets an anchor, . waits.
export function bindKeys(handler) {
  const moves = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
    W: [0, -1], S: [0, 1], A: null, D: [1, 0], // capital A is anchor, below
  };
  window.addEventListener("keydown", (ev) => {
    const k = ev.key;
    if (k.startsWith("Arrow")) ev.preventDefault();
    if (moves[k]) return handler({ type: "move", dx: moves[k][0], dy: moves[k][1] });
    if (["1", "2", "3", "4"].includes(k)) return handler({ type: "stance", key: k });
    if (k === "g" || k === "G") return handler({ type: "take" });
    if (k === "A") return handler({ type: "anchor" });
    if (k === "." || k === " ") return handler({ type: "wait" });
    if (k === "r" || k === "R") return handler({ type: "restart" });
    if (k === "n" || k === "N") return handler({ type: "newseed" });
  });
}
