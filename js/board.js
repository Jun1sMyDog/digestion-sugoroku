// File: js/board.js
// 体内マップをSVGで描く
// drawBoard   : 盤面（線・マス）とコマを作る（手番が変わるたび）
// placeTokens : コマの位置だけを動かす（アニメーション中に何度も呼ぶ）
// renderBubbles / clearBubbles : コマが乗っているマスの吹き出し
import { NODES } from "./data/nodes.js";
import { ROLES } from "./data/roles.js";
import { fxFor, parseFx } from "./engine.js";

const NS = "http://www.w3.org/2000/svg";
const VIEW_W = 162;
const VIEW_H = 102;

let tokenEls = [];
let bubbleLayer = null;

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    e.setAttribute(k, v);
  }
  parent.appendChild(e);
  return e;
}

function badgeText(fx) {
  if (fx.type === "card") return "🃏";
  if (fx.type === "skip") return "💤";
  return fx.v > 0 ? `+${fx.v}` : `${fx.v}`;
}

function nodeAt(game, i, pos) {
  return NODES[ROLES[game.players[i].role].path[pos]];
}

// 同じマスにいてもコマが重ならないよう、横に少しずらす
function tokenXY(game, i, pos) {
  const node = nodeAt(game, i, pos);
  const n = game.players.length;
  return [node.x + (i - (n - 1) / 2) * 1.8, node.y - 3.4];
}

export function drawBoard(svg, game, display, onNodeClick) {
  svg.innerHTML = "";
  svg.setAttribute("viewBox", `0 0 ${VIEW_W} ${VIEW_H}`);
  const focus = game.current.role;
  const onPath = new Set(ROLES[focus].path);

  // 1) ルートの線（手番のロールを強調）
  const edges = el("g", {}, svg);
  for (const [key, role] of Object.entries(ROLES)) {
    const pts = role.path
      .map((id) => `${NODES[id].x},${NODES[id].y}`)
      .join(" ");
    el(
      "polyline",
      {
        points: pts,
        stroke: role.color,
        class: "edge" + (key === focus ? " focus" : ""),
      },
      edges,
    );
  }

  // 2) マス
  for (const node of Object.values(NODES)) {
    const g = el(
      "g",
      {
        class: "node" + (onPath.has(node.id) ? "" : " dim"),
        transform: `translate(${node.x} ${node.y})`,
      },
      svg,
    );
    el("circle", { r: node.icon ? 3 : 2.4, class: `region-${node.region}` }, g);

    if (node.icon) {
      const img = el(
        "image",
        {
          href: `assets/icons/${node.icon}.svg`,
          x: -2,
          y: -2,
          width: 4,
          height: 4,
        },
        g,
      );
      img.addEventListener("error", () => img.remove());
    }

    const fx = parseFx(fxFor(node, focus));
    if (fx && onPath.has(node.id)) {
      const cls = fx.type === "move" ? (fx.v > 0 ? "plus" : "minus") : "";
      const t = el("text", { x: 2.2, y: -2.2, class: `badge ${cls}` }, g);
      t.textContent = badgeText(fx);
    }

    const label = el("text", { y: 5, class: "label" }, g);
    label.textContent = node.name;
    g.addEventListener("click", () => onNodeClick(node));
  }

  // 3) 吹き出し用のレイヤー（コマより下・マスより上）
  bubbleLayer = el("g", { class: "bubbles" }, svg);

  // 4) コマ
  const tokenLayer = el("g", {}, svg);
  tokenEls = game.players.map((p, i) => {
    const g = el(
      "g",
      { class: "token-g" + (i === game.turn && !game.winner ? " active" : "") },
      tokenLayer,
    );
    const t = el("text", { class: "token" }, g);
    t.textContent = ROLES[p.role].icon;
    g.style.transition = "none"; // 最初の配置ではアニメーションしない
    return { g, t };
  });
  placeTokens(game, display);
  requestAnimationFrame(() => {
    tokenEls.forEach(({ g }) => (g.style.transition = ""));
  });
}

// display[i] = i番目のプレイヤーの「画面上の」位置
export function placeTokens(game, display, hopIndex = -1) {
  display.forEach((pos, i) => {
    const [x, y] = tokenXY(game, i, pos);
    tokenEls[i].g.style.transform = `translate(${x}px, ${y}px)`;
    if (i === hopIndex) {
      // ぴょんと跳ねる
      tokenEls[i].t.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(-2.5px)" },
          { transform: "translateY(0)" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    }
  });
}

export function clearBubbles() {
  if (bubbleLayer) bubbleLayer.innerHTML = "";
}

// コマが乗っているマスにだけ吹き出しを出す（手番のプレイヤーは大きく手前に）
export function renderBubbles(game, display, activeIdx) {
  clearBubbles();

  // マスID → そこにいるプレイヤー番号の一覧
  const groups = new Map();
  display.forEach((pos, i) => {
    const id = nodeAt(game, i, pos).id;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(i);
  });

  // 手番のプレイヤーがいるマスを最後に描く（＝一番手前）
  const entries = [...groups.entries()].sort(
    ([, a], [, b]) => a.includes(activeIdx) - b.includes(activeIdx),
  );

  for (const [id, idxs] of entries) {
    const node = NODES[id];
    const isActive = idxs.includes(activeIdx);
    const W = isActive ? 42 : 30; // 盤面の座標単位での幅
    const H = 26;
    const above = node.y >= 30;
    const x = Math.max(1, Math.min(VIEW_W - W - 1, node.x - W / 2));
    const y = above
      ? Math.max(0, node.y - 4.5 - H)
      : Math.min(VIEW_H - H, node.y + 6.5);

    const notes = idxs
      .map((i) => {
        const role = ROLES[game.players[i].role];
        const fx = parseFx(fxFor(node, game.players[i].role));
        return fx?.note ? `<div class="fx">${role.icon} ${fx.note}</div>` : "";
      })
      .join("");

    // 小さすぎる文字がブラウザに拡大されないよう、10倍で作って0.1倍に縮める
    const g = el(
      "g",
      { transform: `translate(${x} ${y}) scale(0.1)` },
      bubbleLayer,
    );
    const fo = el(
      "foreignObject",
      { x: 0, y: 0, width: W * 10, height: H * 10 },
      g,
    );
    fo.innerHTML = `
      <div xmlns="http://www.w3.org/1999/xhtml" class="bubble-wrap ${above ? "above" : "below"}">
        <div class="bubble ${isActive ? "" : "sub"}">
          <b>${idxs.map((i) => ROLES[game.players[i].role].icon).join("")} ${node.name}</b>
          <p>${node.desc}</p>
          ${notes}
        </div>
      </div>`;
  }
}
