// File: js/ui.js
// 右側の欄・ロール選択・サイコロ・バナーの表示
import { ROLES } from "./data/roles.js";
import { fxFor, parseFx } from "./engine.js";

const $ = (id) => document.getElementById(id);
const FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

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

export function renderSide(game, display = null) {
  const box = $("players");
  box.innerHTML = "";
  game.players.forEach((p, i) => {
    const r = ROLES[p.role];
    const pos = display ? display[i] : p.pos;
    const div = document.createElement("div");
    div.className =
      "player" + (p === game.current && !game.winner ? " active" : "");
    div.style.setProperty("--c", r.color);
    div.innerHTML = `<span>P${i + 1} ${r.icon} ${r.name}${p.skip ? " 💤" : ""}</span><span>${pos}/${r.path.length - 1}</span>`;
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
  const eff = fx?.note
    ? `<br><b>${ROLES[roleKey].icon}への効果：</b>${fx.note}`
    : "";
  const info = $("info");
  info.classList.remove("card-pop");
  info.innerHTML = `${icon}<b>${node.name}</b><br>${node.desc}${eff}`;
}

export function effectText(v) {
  return v > 0 ? `${v}マス進む！` : v < 0 ? `${-v}マス戻る…` : "影響なし";
}

export function showCard(card, v, roleKey) {
  const r = ROLES[roleKey];
  const info = $("info");
  info.classList.remove("card-pop");
  void info.offsetWidth; // アニメーションを最初から再生するため
  info.classList.add("card-pop");
  info.innerHTML = `<b>🃏 ${card.n}</b><br>${card.d}<br><b>${r.icon}${r.name}には：${effectText(v)}</b>`;
}

// サイコロを転がす演出 → 最後に v の目で止まる
export function rollDice(v, duration = 900) {
  const d = $("dice");
  d.classList.remove("landed");
  d.classList.add("rolling");
  return new Promise((resolve) => {
    const t0 = performance.now();
    const id = setInterval(() => {
      d.textContent = FACES[Math.floor(Math.random() * 6)];
      if (performance.now() - t0 >= duration) {
        clearInterval(id);
        d.textContent = FACES[v - 1];
        d.classList.remove("rolling");
        d.classList.add("landed");
        resolve();
      }
    }, 70);
  });
}

// 盤面中央に大きく表示する（kind: good / bad / card / rest / win）
export function showBanner(main, sub = "", kind = "") {
  const b = $("banner");
  b.querySelector(".banner-main").textContent = main;
  b.querySelector(".banner-sub").textContent = sub;
  b.className = "banner";
  void b.offsetWidth;
  b.className = `banner show ${kind}`;
}

export function hideBanner() {
  $("banner").className = "banner";
}

export function log(msg) {
  const p = document.createElement("div");
  p.innerHTML = msg;
  $("log").prepend(p);
}

export function clearLog() {
  $("log").innerHTML = "";
}
