// File: js/main.js
import { ROLES } from "./data/roles.js";
import { Game } from "./engine.js";
import { createBoard } from "./board.js";
import * as ui from "./ui.js";
import { checkBalance, simulate } from "./balance.js";

const $ = (id) => document.getElementById(id);

const board = createBoard($("board"), (node) => {
  if (!game) return;
  ui.showNodeInfo(node, game.current.role);
});

let selected = [];
let game = null;
let busy = false;

function renderAll() {
  ui.renderRolePicker(selected, toggleRole);
  ui.renderSide(game);
  board.sync(game, game?.current?.role);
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
  if (selected.length === 0) return;

  game = new Game(selected);
  busy = false;
  $("setup").classList.add("hidden");
  ui.clearLog();
  ui.log(
    `ゲーム開始: ${selected.map((k) => ROLES[k].icon).join(" / ")}`,
    "neutral",
  );
  ui.renderSide(game);
  board.sync(game, game.current.role);
  ui.showNodeInfo(game.nodeOf(game.current), game.current.role, "ゲーム開始");
  $("rollBtn").disabled = false;
}

async function roll() {
  if (!game || busy || game.winner) return;

  busy = true;
  $("rollBtn").disabled = true;

  const actorIndex = game.turn;
  const actorRole = game.current.role;
  const dice = 1 + Math.floor(Math.random() * 6);

  await ui.animateDice(dice);

  const events = game.step(dice);

  for (const ev of events) {
    if (ev.type === "rest") {
      ui.log(`P${actorIndex + 1} ${ROLES[ev.role].icon} 1回休み`, "warn");
      continue;
    }

    if (ev.type === "dice") {
      ui.log(
        `P${actorIndex + 1} ${ROLES[ev.role].icon} 🎲${ev.v} →【${ev.node.name}】`,
        "neutral",
      );
      await board.animatePath(actorIndex, actorRole, ev.from, ev.to, 120);
      ui.showNodeInfo(ev.node, actorRole);
      continue;
    }

    if (ev.type === "move") {
      ui.log(
        `　${ev.note}：${ev.v > 0 ? "+" : ""}${ev.v} →【${ev.node.name}】`,
        ev.v >= 0 ? "good" : "bad",
      );
      await board.animatePath(actorIndex, actorRole, ev.from, ev.to, 120);
      ui.showNodeInfo(ev.node, actorRole, ev.note);
      continue;
    }

    if (ev.type === "card") {
      ui.showCard(ev.card, ev.v, actorRole);
      ui.log(
        `　🃏 ${ev.card.n}：${ev.v > 0 ? "+" : ""}${ev.v}`,
        ev.v >= 0 ? "good" : "bad",
      );
      await board.animatePath(actorIndex, actorRole, ev.from, ev.to, 120);
      ui.showNodeInfo(ev.node, actorRole, ev.card.d);
      continue;
    }

    if (ev.type === "skip") {
      ui.log(`　💤 ${ev.note}（次回休み）`, "bad");
      ui.showNodeInfo(
        game.nodeOf(game.players[actorIndex]),
        actorRole,
        ev.note,
      );
      continue;
    }

    if (ev.type === "win") {
      ui.log(`🏆 P${actorIndex + 1} ${ROLES[ev.role].icon} ゴール！`, "good");
    }
  }

  board.sync(game, game.current?.role);
  ui.renderSide(game);

  busy = false;
  $("rollBtn").disabled = !!game.winner;
}

function reset() {
  selected = [];
  game = null;
  busy = false;
  ui.clearLog();
  $("setup").classList.remove("hidden");
  ui.renderRolePicker(selected, toggleRole);
  ui.renderSide(null);
  board.sync(null);
  ui.showNodeInfo(
    {
      id: "mouth",
      name: "ロールを選択してください",
      desc: "ここに現在地の説明が出ます。",
    },
    "s",
    "説明は、マスに乗った時だけ表示されます。",
  );
  $("rollBtn").disabled = true;
}

$("startBtn").onclick = start;
$("rollBtn").onclick = roll;
$("resetBtn").onclick = reset;
$("roleList").addEventListener("change", () => {
  ui.renderRolePicker(selected, toggleRole);
});

ui.renderRolePicker(selected, toggleRole);
ui.renderSide(null);
board.sync(null);
ui.showNodeInfo(
  {
    id: "mouth",
    name: "ロールを選択してください",
    desc: "ここに現在地の説明が出ます。",
  },
  "s",
  "ゲーム開始前は説明だけ表示されます。",
);

checkBalance();
if (location.search.includes("sim")) {
  simulate();
}
