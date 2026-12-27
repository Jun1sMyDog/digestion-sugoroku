// File: js/board.js
import { NODES } from "./data/nodes.js";
import { ROLES } from "./data/roles.js";
import { fxFor, parseFx } from "./engine.js";

const NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function tokenOffset(i) {
  const offsets = [
    [0, 0],
    [1.6, -1.3],
    [-1.6, 1.3],
    [1.6, 1.3],
    [-1.6, -1.3],
  ];
  return offsets[i % offsets.length];
}

function tokenPos(roleKey, pos, playerIndex) {
  const role = ROLES[roleKey];
  const nodeId = role.path[pos];
  const node = NODES[nodeId];
  const [dx, dy] = tokenOffset(playerIndex);
  return {
    x: node.x + dx,
    y: node.y + dy,
  };
}

function setTranslate(el, x, y) {
  el.setAttribute("transform", `translate(${x} ${y})`);
}

function tween(el, from, to, duration = 140) {
  return new Promise((resolve) => {
    const start = performance.now();

    function ease(t) {
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const e = ease(t);
      const x = from.x + (to.x - from.x) * e;
      const y = from.y + (to.y - from.y) * e;
      setTranslate(el, x, y);

      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    }

    requestAnimationFrame(frame);
  });
}

function nodeBadge(fx) {
  if (!fx) return "";
  if (fx.type === "card") return "🃏";
  if (fx.type === "skip") return "💤";
  return fx.v > 0 ? `+${fx.v}` : `${fx.v}`;
}

function roleColor(roleId) {
  return ROLES[roleId]?.color ?? "#4f7cff";
}

export function createBoard(svg, onNodeClick = () => {}) {
  svg.innerHTML = "";
  svg.setAttribute("viewBox", "0 0 162 102");
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

  const lineLayer = svgEl("g", { class: "board-layer board-layer--lines" });
  const nodeLayer = svgEl("g", { class: "board-layer board-layer--nodes" });
  const tokenLayer = svgEl("g", { class: "board-layer board-layer--tokens" });

  svg.appendChild(lineLayer);
  svg.appendChild(nodeLayer);
  svg.appendChild(tokenLayer);

  const lineEls = new Map();
  const nodeEls = new Map();
  const tokenEls = [];

  for (const [roleId, role] of Object.entries(ROLES)) {
    const pts = role.path
      .map((id) => `${NODES[id].x},${NODES[id].y}`)
      .join(" ");
    const poly = svgEl("polyline", {
      points: pts,
      fill: "none",
      stroke: role.color,
      class: "routeLine",
    });
    lineLayer.appendChild(poly);
    lineEls.set(roleId, poly);
  }

  for (const node of Object.values(NODES)) {
    const g = svgEl("g", { class: `node region-${node.region}` });
    g.dataset.nodeId = node.id;

    const circle = svgEl("circle", {
      cx: node.x,
      cy: node.y,
      r: 2.6,
    });

    const label = svgEl("text", {
      x: node.x,
      y: node.y + 4.8,
      class: "label",
    });
    label.textContent = node.name;

    const badge = svgEl("text", {
      x: node.x + 2.2,
      y: node.y - 2.0,
      class: "badge",
    });

    g.appendChild(circle);
    g.appendChild(label);
    g.appendChild(badge);

    g.addEventListener("click", () => onNodeClick(node));
    nodeLayer.appendChild(g);

    nodeEls.set(node.id, { g, circle, label, badge });
  }

  function ensureTokens(game) {
    while (tokenEls.length < game.players.length) {
      const idx = tokenEls.length;
      const g = svgEl("g", { class: "token" });
      const ring = svgEl("circle", { cx: 0, cy: 0, r: 2.15 });
      const inner = svgEl("circle", {
        cx: 0,
        cy: 0,
        r: 1.55,
        class: "token__inner",
      });
      const text = svgEl("text", {
        x: 0,
        y: 0.28,
        class: "token__text",
      });

      g.appendChild(ring);
      g.appendChild(inner);
      g.appendChild(text);
      tokenLayer.appendChild(g);

      tokenEls.push({
        g,
        ring,
        inner,
        text,
        index: idx,
      });
    }

    while (tokenEls.length > game.players.length) {
      const t = tokenEls.pop();
      t.g.remove();
    }
  }

  function syncTokens(game) {
    ensureTokens(game);

    game.players.forEach((p, i) => {
      const token = tokenEls[i];
      const pos = tokenPos(p.role, p.pos, i);
      setTranslate(token.g, pos.x, pos.y);
      token.text.textContent = ROLES[p.role].icon;
      token.ring.setAttribute("fill", roleColor(p.role));
      token.inner.setAttribute("fill", roleColor(p.role));
      token.g.classList.toggle("is-current", i === game.turn && !game.winner);
    });
  }

  function syncNodes(game, focusRole) {
    const routeSet = focusRole ? new Set(ROLES[focusRole].path) : null;

    for (const [nodeId, refs] of nodeEls.entries()) {
      const onRoute = routeSet ? routeSet.has(nodeId) : true;
      refs.g.classList.toggle("dim", !!routeSet && !onRoute);

      const node = NODES[nodeId];
      const fx = focusRole ? parseFx(fxFor(node, focusRole)) : null;
      refs.badge.textContent = onRoute ? nodeBadge(fx) : "";
      refs.badge.classList.toggle("show", !!(onRoute && fx));
    }

    for (const [roleId, line] of lineEls.entries()) {
      const focused = !focusRole || roleId === focusRole;
      line.classList.toggle("focus", focused);
      line.style.opacity = focused ? "0.95" : "0.16";
      line.style.strokeWidth = focused ? "1.8" : "0.9";
    }
  }

  function sync(game, focusRole = game?.current?.role) {
    if (!game) {
      syncNodes(null, null);
      for (const token of tokenEls) token.g.remove();
      tokenEls.length = 0;
      return;
    }

    syncNodes(game, focusRole);
    syncTokens(game);
  }

  async function animatePath(playerIndex, roleKey, from, to, stepMs = 120) {
    if (!tokenEls[playerIndex]) return;

    if (from === to) {
      const pos = tokenPos(roleKey, to, playerIndex);
      setTranslate(tokenEls[playerIndex].g, pos.x, pos.y);
      return;
    }

    const step = to > from ? 1 : -1;
    for (let p = from + step; p !== to + step; p += step) {
      const start = tokenPos(roleKey, p - step, playerIndex);
      const end = tokenPos(roleKey, p, playerIndex);
      await tween(tokenEls[playerIndex].g, start, end, stepMs);
    }
  }

  return {
    sync,
    animatePath,
  };
}
