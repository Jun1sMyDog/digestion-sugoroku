// File: js/ui.js
// 右側の欄とロール選択画面の表示
import { ROLES } from "./data/roles.js";
import { fxFor, parseFx } from "./engine.js";

const $ = (id) => document.getElementById(id);

export function renderRolePicker(selected, onToggle) {
  const list = $("roleList");
  list.innerHTML = "";
  for (const [key, r] of Object.entries(ROLES)) {
    const idx = selected.indexOf(key);
    const b = document.createElement("button");
    b.className = "role-btn" + (idx >= 0 ? " selected" : "");
    b.style.setProperty("--c", r.color);
    b.innerHTML = `<b>${r.icon} ${r.name}</b>${idx >= 0 ? `（P${idx + 1}）` : ""}<br><small>ゴール：${r.goal}</small>`;
    b.onclick = () => onToggle(key);
    list.appendChild(b);
  }
  $("startBtn").disabled = selected.length === 0;
}

export function renderSide(game) {
  const box = $("players");
  box.innerHTML = "";
  game.players.forEach((p, i) => {
    const r = ROLES[p.role];
    const div = document.createElement("div");
    div.className =
      "player" + (p === game.current && !game.winner ? " active" : "");
    div.style.setProperty("--c", r.color);
    div.innerHTML = `<span>P${i + 1} ${r.icon} ${r.name}${p.skip ? " 💤" : ""}</span><span>${p.pos}/${r.path.length - 1}</span>`;
    box.appendChild(div);
  });

  if (game.winner) {
    const r = ROLES[game.winner.role];
    $("status").textContent = `🎉 ${r.icon}${r.name} が「${r.goal}」に到達！`;
  } else {
    const r = ROLES[game.current.role];
    $("status").textContent = `P${game.turn + 1}（${r.icon}${r.name}）の番`;
  }
}

export function showNodeInfo(node, roleKey) {
  const fx = parseFx(fxFor(node, roleKey));
  const icon = node.icon
    ? `<img src="assets/icons/${node.icon}.svg" alt="" onerror="this.remove()"> `
    : "";
  const eff = fx ? `<br><b>${ROLES[roleKey].icon}への効果：</b>${fx.note}` : "";
  $("info").innerHTML = `${icon}<b>${node.name}</b><br>${node.desc}${eff}`;
}

export function showCard(card, v, roleKey) {
  const r = ROLES[roleKey];
  const eff = v > 0 ? `${v}マス進む！` : v < 0 ? `${-v}マス戻る…` : "影響なし";
  $("info").innerHTML =
    `<b>🃏 ${card.n}</b><br>${card.d}<br><b>${r.icon}${r.name}には：${eff}</b>`;
}

export function showDice(v) {
  $("dice").textContent = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][v - 1];
}

export function log(msg) {
  const p = document.createElement("div");
  p.innerHTML = msg;
  $("log").prepend(p);
}

export function clearLog() {
  $("log").innerHTML = "";
}
