// File: js/main.js
// 全体の司令塔：エンジンが返したイベントを、順番にアニメーション再生する
import { ROLES } from "./data/roles.js";
import { Game } from "./engine.js";
import {
  drawBoard,
  placeTokens,
  renderBubbles,
  clearBubbles,
} from "./board.js";
import * as ui from "./ui.js";
import { checkBalance, simulate } from "./balance.js";

// アニメーションの速さ（ミリ秒）。展示で遅い・速いと感じたらここを調整
const ANIM = {
  dice: 900, // サイコロが転がる時間
  step: 280, // 1マス進むのにかかる時間
  afterLand: 700, // 止まってから次の演出までの間
  effect: 1400, // 「+2マス進む」などを読ませる時間
  card: 2400, // カードを読ませる時間
  rest: 1100, // 「1回休み」の表示時間
};

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let selected = [];
let game = null;
let display = []; // 画面上のコマ位置（アニメーション中はゲーム内部の位置と一時的にずれる）
let busy = false;

function refresh() {
  display = game.players.map((p) => p.pos);
  drawBoard($("board"), game, display, (node) =>
    ui.showNodeInfo(node, game.current.role),
  );
  renderBubbles(
    game,
    display,
    game.winner ? game.players.indexOf(game.winner) : game.turn,
  );
  ui.renderSide(game);
  $("rollBtn").disabled = !!game.winner || busy;
}

// i番目のコマを from から to まで1マスずつ動かす
async function walk(i, from, to) {
  if (from === to) return;
  clearBubbles();
  const dir = Math.sign(to - from);
  for (let pos = from; pos !== to; ) {
    pos += dir;
    display[i] = pos;
    placeTokens(game, display, i);
    await sleep(ANIM.step);
  }
  renderBubbles(game, display, i);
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
  ui.hideBanner();
  $("setup").classList.add("hidden");
  refresh();
}

async function roll() {
  if (busy || !game || game.winner) return;
  busy = true;
  $("rollBtn").disabled = true;

  const idx = game.turn; // step() の後は次の人に変わるので先に覚えておく
  const p = game.current;
  const r = ROLES[p.role];
  const events = game.step(); // 結果は先に全部決まる → 画面はそれを順に再生

  for (const ev of events) {
    switch (ev.type) {
      case "rest":
        ui.showBanner("💤 お休み中", `${r.icon}${r.name}は今回お休み`, "rest");
        ui.log(`${r.icon} 1回休み`);
        await sleep(ANIM.rest);
        break;

      case "dice":
        await ui.rollDice(ev.v, ANIM.dice);
        ui.showBanner(`🎲 ${ev.v}`, `${r.icon}${r.name}が${ev.v}マス進む`);
        await walk(idx, ev.from, ev.to);
        ui.hideBanner();
        ui.showNodeInfo(ev.node, p.role);
        ui.log(`${r.icon} 🎲${ev.v} →【${ev.node.name}】`);
        await sleep(ANIM.afterLand);
        break;

      case "move":
        ui.showBanner(
          ev.v > 0 ? `⏩ ${ev.v}マス進む！` : `⏪ ${-ev.v}マス戻る…`,
          ev.note,
          ev.v > 0 ? "good" : "bad",
        );
        await sleep(ANIM.effect);
        await walk(idx, ev.from, ev.to);
        ui.hideBanner();
        ui.showNodeInfo(ev.node, p.role);
        ui.log(
          `　${ev.note}：${ev.v > 0 ? "+" : ""}${ev.v} →【${ev.node.name}】`,
        );
        await sleep(ANIM.afterLand);
        break;

      case "skip":
        ui.showBanner("💤 次の番は1回休み", ev.note, "rest");
        ui.log(`　💤 ${ev.note}（次回休み）`);
        await sleep(ANIM.effect);
        break;

      case "card":
        ui.showCard(ev.card, ev.v, p.role);
        ui.showBanner(
          `🃏 ${ev.card.n}`,
          `${r.icon}${r.name}には：${ui.effectText(ev.v)}`,
          "card",
        );
        ui.log(`　🃏 ${ev.card.n}：${ev.v > 0 ? "+" : ""}${ev.v}`);
        await sleep(ANIM.card);
        await walk(idx, ev.from, ev.to);
        ui.hideBanner();
        await sleep(ANIM.afterLand);
        break;

      case "win":
        ui.showBanner(
          "🏆 ゴール！",
          `${r.icon}${r.name}が「${r.goal}」に到達`,
          "win",
        );
        ui.log(`🏆 ${r.icon} ゴール！`);
        break;
    }
  }

  if (!game.winner) ui.hideBanner();
  busy = false;
  refresh();
}

$("startBtn").onclick = start;
$("rollBtn").onclick = roll;
$("resetBtn").onclick = () => {
  if (busy) return; // アニメーション中はリセットしない
  selected = [];
  ui.hideBanner();
  ui.renderRolePicker(selected, toggleRole);
  $("setup").classList.remove("hidden");
};

ui.renderRolePicker(selected, toggleRole);
checkBalance();
if (location.search.includes("sim")) {
  simulate();
}
