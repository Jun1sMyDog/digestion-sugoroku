// File: js/board.js
// 体内マップをSVGで描く
import { NODES } from "./data/nodes.js";
import { ROLES } from "./data/roles.js";
import { fxFor, parseFx } from "./engine.js";

const NS = "http://www.w3.org/2000/svg";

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

export function renderBoard(svg, game, onNodeClick) {
  svg.innerHTML = "";
  svg.setAttribute("viewBox", "0 0 162 102");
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

  // 3) コマ（同じマスでも重ならないように少しずらす）
  game.players.forEach((p, i) => {
    const node = game.nodeOf(p);
    const t = el(
      "text",
      {
        x: node.x + (i - 2) * 1.8,
        y: node.y - 3.4,
        class: "token",
      },
      svg,
    );
    t.textContent = ROLES[p.role].icon;
  });
}
