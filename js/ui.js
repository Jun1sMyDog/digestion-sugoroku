// File: js/ui.js
import { ROLES } from "./data/roles.js";
import { fxFor, parseFx } from "./engine.js";

const $ = (id) => document.getElementById(id);

const NODE_HELP = {
  mouth: "食べ物をかみ砕き、唾液と混ぜて飲み込みやすくする場所。",
  saliva: "唾液が出て、でんぷんの分解が少し始まる。",
  pharynx: "飲み込んだ食べ物を食道へ送る通り道。",
  esophagus: "筋肉の波で食べ物を胃へ運ぶ。",
  les: "胃の入口。ふだんは閉じていて、逆流を防ぐ。",
  stomach: "強い酸とペプシンで食べ物を細かくする。",
  fundic: "胃酸や内因子を作る場所。ビタミンB12にも関係する。",
  pylorus: "胃から十二指腸へ出す量を調節する。",
  duodenum: "胆汁と膵液が集まり、消化が本格化する最初の小腸。",
  vater: "胆汁と膵液が小腸へ入る出口。",
  jejunum: "栄養を吸収しやすい小腸の中心部。",
  brush: "微絨毛の表面で、最後の分解と吸収が進む。",
  sglt1: "ナトリウムと一緒に糖を取り込む入口。",
  glut2: "細胞の外側へ糖を出して血液へ渡す輸送体。",
  pept1: "小さなペプチドを細胞内へ取り込む入口。",
  cytopept: "細胞の中で、ペプチドをさらにアミノ酸に分ける。",
  portal: "小腸で吸収された栄養を肝臓へ運ぶ血管ルート。",
  smv: "小腸の血液を集める大きな静脈。",
  liver: "栄養をためたり、使いやすい形に変える代謝の中心。",
  hepv: "肝臓から出て、全身へ戻る血管。",
  ivc: "下大静脈。心臓へ戻る大きな静脈。",
  heart: "血液を全身へ送り出すポンプ。",
  lung: "血液に酸素を足して、また心臓へ戻す場所。",
  aorta: "酸素を含む血液を全身へ配る大動脈。",
  micelle: "脂肪を水に溶けやすくして吸収しやすくする形。",
  reester: "吸収した脂肪を、体内で使える形に作り直す。",
  chylo: "脂肪を運ぶ粒。カイロミクロン。",
  lacteal: "脂肪を門脈ではなくリンパへ運ぶ入口。",
  cisterna: "リンパが一時的に集まる場所。",
  thoracic: "リンパを静脈へ返す大きな通り道。",
  venang: "鎖骨の近くでリンパが静脈系に入る場所。",
  svc: "上大静脈。心臓へ戻る大きな静脈。",
  ileum: "B12や胆汁酸の回収にも関わる小腸の終盤。",
  tileum: "B12と内因子複合体を取り込む場所。",
  cubilin: "B12を受け取るための受容体。",
  tc2: "B12を血中で運ぶ運搬タンパク。",
  icv: "小腸と大腸の境目。逆流を防ぐ。",
  cecum: "大腸の始まり。水分吸収と発酵が少しずつ始まる。",
  appendix: "虫垂。腸管の免疫に関わるリンパ組織を含む。",
  ascending: "水分を回収しながら便の形を整える。",
  hepflex: "上行結腸と横行結腸の曲がり角。",
  transverse: "腸内細菌が働きやすい大腸の真ん中。",
  splflex: "横行結腸と下行結腸の曲がり角。",
  descending: "便が形成される。",
  sigmoid: "便をためる区間。便秘が起こりやすい。",
  rectum: "便がたまると、便意が生まれる。",
  ias: "ふだんは閉じている内側の括約筋。",
  rair: "直腸に便が来ると、内括約筋がゆるむ反射。",
  eas: "自分の意志で締められる外側の括約筋。",
  puborect: "直腸を折り曲げて、漏れにくくする筋肉。",
  analcanal: "便が通る最後の出口。",
  goal_f: "排便完了。ここでゴール。",
  beta: "血糖を感じてインスリンを出す膵臓の細胞。",
  glut4: "筋肉や脂肪細胞へ糖を入れる運び手。",
  hexo: "入ってきた糖を、すぐ使える形に変える。",
  glyco: "糖を分解してエネルギーを取り出す基本の流れ。",
  pdh: "糖をTCA回路につなぐ入口。",
  tca: "エネルギーを生み出す回路。",
  oxphos: "ATPをたくさん作る仕上げの工程。",
  mcap: "筋肉へ栄養を届ける細かい血管。",
  aat: "分岐鎖アミノ酸を運ぶ輸送体。",
  leucine: "筋合成スイッチのひとつ。",
  mtor: "体を作るかどうかを決める合図の中心。",
  s6k: "タンパク合成を進める下流の分子。",
  ribosome: "タンパク質を実際に組み立てる機械。",
  elong: "長い鎖にしていく作業。",
  goal_p: "筋タンパク合成完了。",
  apoc2: "LPLを動かす助っ人タンパク。",
  lpl: "血中の脂肪を分解する酵素。",
  cd36: "脂肪酸を細胞へ入れる入口。",
  adipo: "脂肪をためる場所。",
  dgat: "脂肪酸を再び中性脂肪にする酵素。",
  perilipin: "脂肪滴を守るカバー。",
  goal_l: "脂肪貯蔵完了。",
  marrow: "赤血球を作る骨髄。",
  ms: "B12がないと働きにくい酵素。",
  mmcoa: "B12が必要な代謝の要所。",
  thf: "DNA合成に必要な葉酸の再利用。",
  erythro: "赤血球のもとになる細胞。",
  goal_b: "正常造血完了。",
};

const DICE_FACE = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fxLabel(fx) {
  if (!fx) return "";
  if (fx.type === "move") {
    return fx.v >= 0 ? `進む ${fx.v} マス` : `戻る ${Math.abs(fx.v)} マス`;
  }
  if (fx.type === "skip") return "次のターン休み";
  if (fx.type === "card") return "カードを引く";
  return "";
}

export function renderRolePicker(selected, onToggle) {
  const list = $("roleList");
  list.innerHTML = "";

  for (const [key, role] of Object.entries(ROLES)) {
    const idx = selected.indexOf(key);
    const btn = document.createElement("button");
    btn.className = "role-btn" + (idx >= 0 ? " selected" : "");
    btn.style.setProperty("--c", role.color);
    btn.innerHTML = `
      <b>${role.icon} ${escapeHtml(role.name)}</b>
      ${idx >= 0 ? `（P${idx + 1}）` : ""}
      <br>
      <small>ゴール：${escapeHtml(role.goal)}</small>
    `;
    btn.onclick = () => onToggle(key);
    list.appendChild(btn);
  }

  $("startBtn").disabled = selected.length === 0;
}

export function renderSide(game) {
  const status = $("status");
  const box = $("players");

  if (!game) {
    status.textContent = "ロールを選択してください";
    box.innerHTML = "";
    $("selectedRole").textContent = "-";
    $("currentNode").textContent = "-";
    $("turnLabel").textContent = `0 / 8`;
    $("progressLabel").textContent = "0%";
    $("progressBar").style.width = "0%";
    return;
  }

  box.innerHTML = "";

  game.players.forEach((p, i) => {
    const r = ROLES[p.role];
    const div = document.createElement("div");
    div.className =
      "player" + (p === game.current && !game.winner ? " active" : "");
    div.style.setProperty("--c", r.color);
    div.innerHTML = `
      <span>P${i + 1} ${r.icon} ${escapeHtml(r.name)}${p.skip ? " 💤" : ""}</span>
      <span>${p.pos}/${r.path.length - 1}</span>
    `;
    box.appendChild(div);
  });

  if (game.winner) {
    const r = ROLES[game.winner.role];
    status.textContent = `🎉 ${r.icon} ${r.name} が「${r.goal}」に到達！`;
  } else {
    const r = ROLES[game.current.role];
    status.textContent = `P${game.turn + 1}（${r.icon}${r.name}）の番`;
  }

  $("selectedRole").textContent = game.players
    .map((p) => ROLES[p.role].icon)
    .join(" / ");
  $("currentNode").textContent = game.nodeOf(game.current)?.name ?? "-";
  $("turnLabel").textContent = `${game.turn} / 8`;
  $("progressLabel").textContent =
    `${Math.round((game.current.pos / (game.lastIndex(game.current) || 1)) * 100)}%`;
  $("progressBar").style.width =
    `${Math.round((game.current.pos / (game.lastIndex(game.current) || 1)) * 100)}%`;
}

export function showNodeInfo(node, roleKey, extra = "") {
  const role = ROLES[roleKey] ?? { icon: "🍽️", name: "消化", color: "#e67e22" };
  const fx = roleKey ? parseFx(fxFor(node, roleKey)) : null;
  const help = NODE_HELP[node.id] ?? node.desc ?? "";

  const fxText = fx ? fxLabel(fx) : "";
  const effectText = fx?.note ? fx.note : "";

  const info = $("info");
  info.style.setProperty("--accent", role.color);
  info.innerHTML = `
    <div class="info__kicker">${escapeHtml(role.icon)} ${escapeHtml(role.name)} / 現在地</div>
    <div class="info__title">${escapeHtml(node.name)}</div>
    <div class="info__desc">${escapeHtml(help)}</div>
    ${fxText ? `<div class="info__effect">このマスの効果: ${escapeHtml(fxText)}</div>` : ""}
    ${effectText ? `<div class="info__effect">補足: ${escapeHtml(effectText)}</div>` : ""}
    ${extra ? `<div class="info__effect">追加: ${escapeHtml(extra)}</div>` : ""}
  `;
}

export function showCard(card, v, roleKey) {
  const role = ROLES[roleKey] ?? { icon: "🍽️", name: "消化", color: "#e67e22" };
  const info = $("info");
  info.style.setProperty("--accent", role.color);
  const effect =
    v > 0 ? `+${v} マス前進` : v < 0 ? `${Math.abs(v)} マス後退` : "変化なし";

  info.innerHTML = `
    <div class="info__kicker">🃏 カードイベント</div>
    <div class="info__title">${escapeHtml(card.n)}</div>
    <div class="info__desc">${escapeHtml(card.d)}</div>
    <div class="info__effect">${escapeHtml(role.name)}には: ${escapeHtml(effect)}</div>
  `;
}

export function showDice(v) {
  $("dice").textContent = DICE_FACE[v - 1] ?? "🎲";
}

export async function animateDice(finalValue) {
  const dice = $("dice");
  dice.classList.add("rolling");

  const endAt = performance.now() + 650;
  while (performance.now() < endAt) {
    dice.textContent = DICE_FACE[Math.floor(Math.random() * 6)];
    await sleep(55);
  }

  dice.textContent = DICE_FACE[finalValue - 1] ?? "🎲";
  dice.classList.remove("rolling");
}

export function log(msg) {
  const p = document.createElement("div");
  p.innerHTML = msg;
  $("log").prepend(p);
}

export function clearLog() {
  $("log").innerHTML = "";
}
