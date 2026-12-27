/* File: css/style.css（末尾に追加） */

/* ===== 盤面：バナーを重ねるための基準 ===== */
.board-wrap {
  position: relative;
}

/* ===== コマ ===== */
.token-g {
  transition: transform 0.25s ease-out;
}

.token-g.active .token {
  filter: drop-shadow(0 0 0.6px #c0392b) drop-shadow(0 0 0.6px #c0392b);
}

/* ===== 吹き出し（マスの説明） ===== */
.bubbles {
  pointer-events: none;
}

.bubble-wrap {
  width: 100%;
  height: 100%;
  display: flex;
}

.bubble-wrap.above {
  align-items: flex-end;
}

.bubble-wrap.below {
  align-items: flex-start;
}

.bubble {
  background: rgba(255, 255, 255, 0.96);
  border: 3px solid #e67e22;
  border-radius: 12px;
  padding: 8px 12px;
  font-size: 15px;
  line-height: 1.45;
  color: #333;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18);
  animation: bubble-in 0.3s ease-out;
}

.bubble.sub {
  font-size: 12px;
  border-width: 2px;
  border-color: #bbb;
  opacity: 0.85;
}

.bubble b {
  font-size: 1.1em;
}

.bubble p {
  margin: 4px 0 0;
}

.bubble .fx {
  margin-top: 4px;
  padding-top: 4px;
  border-top: 1px dashed #ccc;
  font-weight: bold;
}

@keyframes bubble-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* ===== 盤面中央のバナー ===== */
.banner {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  min-width: 260px;
  max-width: 80%;
  padding: 14px 22px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.97);
  border: 4px solid #c0392b;
  text-align: center;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
}

.banner.show {
  visibility: visible;
  animation: banner-pop 0.35s ease-out forwards;
}

.banner-main {
  font-size: 1.8rem;
  font-weight: bold;
}

.banner-sub {
  font-size: 0.95rem;
  margin-top: 4px;
}

.banner.good { border-color: #27ae60; }
.banner.bad { border-color: #c0392b; }
.banner.card { border-color: #e67e22; background: #fff7ec; }
.banner.rest { border-color: #5d6dbe; }
.banner.win { border-color: #d4ac0d; background: #fffbe6; }

@keyframes banner-pop {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.7);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

/* ===== サイコロ ===== */
.dice {
  display: inline-block;
}

.dice.rolling {
  animation: dice-shake 0.15s linear infinite;
}

.dice.landed {
  animation: dice-land 0.4s ease-out;
}

@keyframes dice-shake {
  0% { transform: rotate(0deg) translateY(0); }
  25% { transform: rotate(15deg) translateY(-4px); }
  50% { transform: rotate(0deg) translateY(0); }
  75% { transform: rotate(-15deg) translateY(-4px); }
  100% { transform: rotate(0deg) translateY(0); }
}

@keyframes dice-land {
  0% { transform: scale(1.6); }
  100% { transform: scale(1); }
}

/* ===== カード表示時の右側の欄 ===== */
.info.card-pop {
  animation: card-flip 0.5s ease-out;
}

@keyframes card-flip {
  from { transform: rotateY(90deg); }
  to { transform: rotateY(0deg); }
}