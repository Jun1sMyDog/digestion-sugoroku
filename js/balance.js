// File: js/balance.js
// 公平性チェック。URLの末尾に ?sim を付けるとシミュレーションも実行
import { NODES } from "./data/nodes.js";
import { ROLES } from "./data/roles.js";
import { CARDS } from "./data/cards.js";
import { Game, fxFor } from "./engine.js";

export function checkBalance() {
  const rows = {};
  for (const [key, r] of Object.entries(ROLES)) {
    const codes = r.path
      .map((id) => {
        if (!NODES[id]) console.error(`未定義のマス: ${id}`);
        return fxFor(NODES[id], key)?.[0];
      })
      .filter(Boolean)
      .sort()
      .join(" ");
    const cardSum = CARDS.reduce((a, c) => a + (c.e[key] || 0), 0);
    rows[r.name] = {
      マス数: r.path.length,
      マス効果: codes,
      カード合計: cardSum,
    };
  }
  console.table(rows);

  const sigs = new Set(
    Object.values(rows).map((x) => `${x.マス数}|${x.マス効果}|${x.カード合計}`),
  );
  if (sigs.size > 1 || Object.values(rows).some((x) => x.カード合計 !== 0)) {
    console.warn("⚠ ロール間でバランスが崩れています");
  } else {
    console.log("✅ 全ロールの条件が一致しています");
  }
}

export function simulate(games = 20000) {
  const keys = Object.keys(ROLES);
  const wins = Object.fromEntries(keys.map((k) => [k, 0]));
  for (let i = 0; i < games; i++) {
    // 手番の有利不利を消すため、席順を毎回シャッフル
    const order = [...keys].sort(() => Math.random() - 0.5);
    const g = new Game(order);
    while (!g.winner) {
      g.step();
    }
    wins[g.winner.role]++;
  }
  const result = {};
  for (const k of keys) {
    result[ROLES[k].name] = `${((wins[k] / games) * 100).toFixed(1)}%`;
  }
  console.log(`5人対戦 × ${games}回 の勝率（理想は各20%）`);
  console.table(result);
}
