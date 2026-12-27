// File: js/main.js
// 全体の司令塔：ボタン操作とエンジン・表示をつなぐ
import { ROLES } from "./data/roles.js";
import { Game } from "./engine.js";
import { renderBoard } from "./board.js";
import * as ui from "./ui.js";
import { checkBalance, simulate } from "./balance.js";

const $ = (id) => document.getElementById(id);
let selected = [];
let game = null;

function refresh() {
  renderBoard($("board"), game, (node) =>
    ui.showNodeInfo(node, game.current.role),
  );
  ui.renderSide(game);
  $("rollBtn").disabled = !!game.winner;
}

function toggleRole(key) {
  const i = selected.indexOf(key);
  if (i >= 0) {
    selected.splice(i, 1);
  } else {
    selected.push(key);
  }
  ui.renderRolePicker(selected, toggleRole);
}

function start() {
  game = new Game(selected);
  ui.clearLog();
  $("setup").classList.add("hidden");
  refresh();
}

function roll() {
  const p = game.current;
  const tag = `${ROLES[p.role].icon}`;
  for (const ev of game.step()) {
    if (ev.type === "rest") ui.log(`${tag} 1回休み`);
    if (ev.type === "dice") {
      ui.showDice(ev.v);
      ui.showNodeInfo(ev.node, p.role);
      ui.log(`${tag} 🎲${ev.v} →【${ev.node.name}】`);
    }
    if (ev.type === "move")
      ui.log(
        `　${ev.note}：${ev.v > 0 ? "+" : ""}${ev.v} →【${ev.node.name}】`,
      );
    if (ev.type === "skip") ui.log(`　💤 ${ev.note}（次回休み）`);
    if (ev.type === "card") {
      ui.showCard(ev.card, ev.v, p.role);
      ui.log(`　🃏 ${ev.card.n}：${ev.v > 0 ? "+" : ""}${ev.v}`);
    }
    if (ev.type === "win") ui.log(`🏆 ${tag} ゴール！`);
  }
  refresh();
}

$("startBtn").onclick = start;
$("rollBtn").onclick = roll;
$("resetBtn").onclick = () => {
  selected = [];
  ui.renderRolePicker(selected, toggleRole);
  $("setup").classList.remove("hidden");
};

ui.renderRolePicker(selected, toggleRole);
checkBalance();
if (location.search.includes("sim")) {
  simulate();
}
