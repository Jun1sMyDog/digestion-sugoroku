// File: js/engine.js
import { NODES } from "./data/nodes.js";
import { ROLES } from "./data/roles.js";
import { CARDS } from "./data/cards.js";

export function fxFor(node, roleKey) {
  return node.fx?.[roleKey] ?? node.fx?.["*"] ?? null;
}

export function parseFx(entry) {
  if (!entry) return null;
  const [code, note = ""] = entry;

  if (code === "C") return { type: "card", note };
  if (code === "S") return { type: "skip", note };

  return { type: "move", v: Number(code), note };
}

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export class Game {
  constructor(roleKeys, { rng = Math.random } = {}) {
    this.rng = rng;
    this.players = roleKeys.map((role) => ({
      role,
      pos: 0,
      skip: 0,
    }));
    this.turn = 0;
    this.winner = null;
    this.deck = [];
  }

  get current() {
    return this.players[this.turn];
  }

  nodeOf(p) {
    const nodeId = ROLES[p.role].path[p.pos];
    return NODES[nodeId];
  }

  lastIndex(p) {
    return ROLES[p.role].path.length - 1;
  }

  move(p, d) {
    p.pos = Math.max(0, Math.min(this.lastIndex(p), p.pos + d));
  }

  drawCard() {
    if (this.deck.length === 0) {
      this.deck = shuffle(CARDS, this.rng);
    }
    return this.deck.pop();
  }

  nextTurn() {
    this.turn = (this.turn + 1) % this.players.length;
  }

  step(dice = null) {
    const events = [];
    events.playerIndex = this.turn;
    events.dice = dice ?? 1 + Math.floor(this.rng() * 6);

    if (this.winner) return events;

    const pIndex = this.turn;
    const p = this.current;

    if (p.skip > 0) {
      p.skip -= 1;
      events.push({
        type: "rest",
        playerIndex: pIndex,
        role: p.role,
      });
      this.nextTurn();
      return events;
    }

    const roll = events.dice;
    const from0 = p.pos;
    this.move(p, roll);

    events.push({
      type: "dice",
      v: roll,
      from: from0,
      to: p.pos,
      node: this.nodeOf(p),
      playerIndex: pIndex,
      role: p.role,
    });

    if (p.pos < this.lastIndex(p)) {
      const fx = parseFx(fxFor(this.nodeOf(p), p.role));

      if (fx?.type === "move") {
        const from1 = p.pos;
        this.move(p, fx.v);

        events.push({
          type: "move",
          v: fx.v,
          note: fx.note,
          from: from1,
          to: p.pos,
          node: this.nodeOf(p),
          playerIndex: pIndex,
          role: p.role,
        });
      } else if (fx?.type === "skip") {
        p.skip = 1;
        events.push({
          type: "skip",
          note: fx.note,
          playerIndex: pIndex,
          role: p.role,
        });
      } else if (fx?.type === "card") {
        const card = this.drawCard();
        const v = card.e[p.role] || 0;
        const from2 = p.pos;
        this.move(p, v);

        events.push({
          type: "card",
          card,
          v,
          from: from2,
          to: p.pos,
          node: this.nodeOf(p),
          playerIndex: pIndex,
          role: p.role,
        });
      }
    }

    if (p.pos >= this.lastIndex(p)) {
      this.winner = p;
      events.push({
        type: "win",
        playerIndex: pIndex,
        role: p.role,
      });
    } else {
      this.nextTurn();
    }

    return events;
  }
}
