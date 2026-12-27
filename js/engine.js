// File: js/engine.js
// ゲームのルールだけを扱う（画面には触れない → シミュレーションにも再利用できる）
import { NODES } from "./data/nodes.js";
import { ROLES } from "./data/roles.js";
import { CARDS } from "./data/cards.js";

// あるマスの、そのロールにとっての効果 [コード, 解説] を返す
export function fxFor(node, roleKey) {
  return node.fx[roleKey] ?? node.fx["*"] ?? null;
}

// "+2" / "C" / "S" を扱いやすい形にする
export function parseFx(entry) {
  if (!entry) return null;
  const [code, note = ""] = entry;
  if (code === "C") return { type: "card", note };
  if (code === "S") return { type: "skip", note };
  return { type: "move", v: Number(code), note };
}

function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export class Game {
  constructor(roleKeys, { rng = Math.random } = {}) {
    this.rng = rng;
    this.players = roleKeys.map((role) => ({ role, pos: 0, skip: 0 }));
    this.turn = 0;
    this.winner = null;
    this.deck = [];
  }

  get current() {
    return this.players[this.turn];
  }

  nodeOf(p) {
    return NODES[ROLES[p.role].path[p.pos]];
  }

  lastIndex(p) {
    return ROLES[p.role].path.length - 1;
  }

  move(p, d) {
    p.pos = Math.max(0, Math.min(this.lastIndex(p), p.pos + d));
  }

  drawCard() {
    if (this.deck.length === 0) {
      this.deck = shuffle([...CARDS], this.rng);
    }
    return this.deck.pop();
  }

  // 1手進める。起きたことをイベントの配列で返す（画面側が表示に使う）
  step() {
    if (this.winner) return [];
    const p = this.current;
    const events = [];

    if (p.skip > 0) {
      p.skip--;
      events.push({ type: "rest" });
      this.nextTurn();
      return events;
    }

    const dice = 1 + Math.floor(this.rng() * 6);
    this.move(p, dice);
    events.push({ type: "dice", v: dice, node: this.nodeOf(p) });

    if (p.pos < this.lastIndex(p)) {
      const fx = parseFx(fxFor(this.nodeOf(p), p.role));
      if (fx?.type === "move") {
        this.move(p, fx.v);
        events.push({
          type: "move",
          v: fx.v,
          note: fx.note,
          node: this.nodeOf(p),
        });
      } else if (fx?.type === "skip") {
        p.skip = 1;
        events.push({ type: "skip", note: fx.note });
      } else if (fx?.type === "card") {
        const card = this.drawCard();
        const v = card.e[p.role] || 0;
        this.move(p, v);
        events.push({ type: "card", card, v, node: this.nodeOf(p) });
      }
    }

    if (p.pos >= this.lastIndex(p)) {
      this.winner = p;
      events.push({ type: "win" });
    } else {
      this.nextTurn();
    }
    return events;
  }

  nextTurn() {
    this.turn = (this.turn + 1) % this.players.length;
  }
}
