#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../..');
const DIST_ABOUT = path.join(REPO, 'dist', 'about', 'index.html');
const OUT_HTML = path.join(__dirname, 'about-flip-preview.html');

const src = fs.readFileSync(DIST_ABOUT, 'utf8');
const mainMatch = src.match(/<main id="profile"[\s\S]*?<\/main>/);
if (!mainMatch) throw new Error('Could not find <main id="profile"> in dist/about/index.html');
let aboutMain = mainMatch[0];

// 1. Add top-of-page subtle interactive pill inside .about-links so skimmers immediately spot the game!
aboutMain = aboutMain.replace(
  '<div class="about-links">',
  `<div class="about-links">
          <button type="button" class="about-game-nudge" data-open-picker><span class="nudge-dot"></span>🎮 觉得了解我了？答题或玩局游戏试试 →</button>`
);

// 2. Insert Mid-Page Editorial Challenge Portal Card right after #bside (and before #culture)!
const portalSection = `
    <section id="game-portal" class="portal-section">
      <div class="portal-card">
        <div class="portal-glow" aria-hidden="true"></div>
        <div class="portal-inner">
          <div>
            <div class="portal-kicker">✦ HIDDEN FLIP-SIDE · 72 题真题 × 7 种玩法（纯答题 + 6 款精品游戏）</div>
            <h2>觉得已经很了解我了？来答题或在游戏里打败我</h2>
            <p class="portal-desc">可以直接开启 <strong>纯答题模式（10 / 20 / 30 / 全部 72 题）</strong>，或挑一款喜欢的游戏触发整页 <strong>3D 翻转上色</strong>——每局结束都会生成一张专属你的 <strong>白底黄手写撕纸纪念卡</strong>。</p>
            <div class="portal-chips">
              <button type="button" class="portal-chip" data-quick-game="pure-quiz">📝 纯答题挑战（10/20/30/全72题）</button>
              <button type="button" class="portal-chip" data-quick-game="bridge-rush">🚀 打完这波就下班（轻慢放 × 读完秒冲）</button>
              <button type="button" class="portal-chip" data-quick-game="blackjack21">🃏 巫术 21 点（明牌博弈 × 荷官AI）</button>
              <button type="button" class="portal-chip" data-quick-game="secret-garden">🌿 阿蓝的秘密花园（6 幅名画像素配色）</button>
              <button type="button" class="portal-chip" data-quick-game="monument">🏛️ 光影记忆塔（大富翁 6 蓝图 × 4 道具）</button>
              <button type="button" class="portal-chip" data-quick-game="sky-drift">🕊️ 云海漫游（90s 星光大框 × 日出地标合影）</button>
              <button type="button" class="portal-chip" data-quick-game="gomoku">♟️ 13×13 技能五子棋（单击落子 × 免费悔棋）</button>
            </div>
          </div>
          <div class="portal-cta-col">
            <button type="button" class="portal-cta-btn" data-open-picker>🃏 选一种玩法 · 3D 翻转进入 →</button>
            <span class="portal-cta-sub">纯答题 + 6 款游戏任选 · 随时一键翻回「关于我」</span>
          </div>
        </div>
      </div>
    </section>

    <section id="culture">`;

if (!aboutMain.includes('<section id="culture">')) {
  throw new Error('Could not find <section id="culture"> anchor in dist/about/index.html');
}
aboutMain = aboutMain.replace('<section id="culture">', portalSection);

const V = '20261231v15b';
const out = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>关于梁敬 · 3D 翻牌彩蛋完整体验（纯答题 + 6 款精品库）</title>
  <link rel="icon" href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTMiIGZpbGw9IiMwOTI1NDEiLz48cGF0aCBkPSJNMTIgMThIMjZWMzZDMjYgNDYgMTkgNTAgMTIgNDhWNDJDMTEgNDMgMTggNDMgMTggMzZWMThIMTJaIiBmaWxsPSIjZmZjZTE5Ii8+PHBhdGggZD0iTTMyIDE4SDM5VjQxSDUyVjQ3SDMyVjE4WiIgZmlsbD0iI2ZmZmZmZiIvPjwvc3ZnPg==" />
  <link rel="stylesheet" href="/assets/site.css?v=20261229g3" />
  <link rel="stylesheet" href="/arcade/arcade.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/arcade-quiz-core.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/game-pure-quiz.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/game-secret-garden.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/game-blackjack21.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/game-monument.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/game-bridge-rush.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/game-sky-drift.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/game-gomoku-v2.css?v=${V}" />
  <link rel="stylesheet" href="/arcade/about-flip.css?v=${V}" />
</head>
<body id="top" data-home="0">
  <div class="local-arcade-banner">
    <span>🔒 <strong>纯本地「关于我 + 3D 翻牌」7 合一互动库预览</strong> — 仅在本机运行，线上 <code>liangjing.me</code> 仍保持纯净版待双备案</span>
    <span><a href="/arcade/">直达七合一试玩台</a> · <a href="/">内容编辑器</a></span>
  </div>

  <header class="outer">
    <a href="/" class="brand" lang="en" aria-label="Jing Liang · Local Preview">
      <span class="star" aria-hidden="true">*</span>
      <span class="brand-name">Jing Liang</span>
      <span class="home-cue" lang="zh-CN">← 首页</span>
    </a>
    <nav aria-label="主导航">
      <a href="/about-preview/" class="nav-about-pill-link" aria-current="page"><span>关于我</span><em class="nav-egg-pill">互动</em></a>
      <button type="button" class="copy-email" data-open-picker style="background:#fff9db;border-color:#0a2138;color:#0a2138;font-weight:700">🎮 进互动 (7种)</button>
    </nav>
  </header>

  <script>
    window.__lj = {
      english: false,
      tr(zh, en) { return this.english ? en : zh; },
      listeners: [],
      onLang(fn) { this.listeners.push(fn); },
    };
  </script>

  <!-- FRONT FACE: Real Clean Editorial /about/ Page -->
  <div id="about-front-view">
    ${aboutMain}
  </div>

  <!-- BACK FACE: Stereoscopic 3D Game Tabletop (revealed via 3D Card Flip!) -->
  <div id="game-table-view" hidden>
    <div class="table-topbar">
      <button type="button" id="flip-back-about" class="table-back-btn">↩ 3D 翻转回「关于我」</button>
      <button type="button" id="table-switch-game" class="table-switch-btn">🎮 换一种玩法（再翻一次！）</button>
    </div>
    <div class="table-deck-3d">
      <div class="table-surface">
        <section id="panel-pure-quiz" class="arcade-panel" hidden></section>
        <section id="panel-bridge-rush" class="arcade-panel" hidden></section>
        <section id="panel-blackjack21" class="arcade-panel" hidden></section>
        <section id="panel-secret-garden" class="arcade-panel" hidden></section>
        <section id="panel-monument" class="arcade-panel" hidden></section>
        <section id="panel-sky-drift" class="arcade-panel" hidden></section>
        <section id="panel-gomoku" class="arcade-panel" hidden></section>
      </div>
    </div>
  </div>

  <!-- STEP 1 MODAL: Choose Your Game Cartridge BEFORE 3D Flip! -->
  <dialog id="flip-picker" class="picker-modal">
    <div class="picker-head">
      <div>
        <div class="picker-head-kicker">STEP 1 / CHOOSE YOUR WORLD · 72 题真题 × 7 种玩法任选</div>
        <h3>先挑一种玩法，整页立刻 3D 翻牌变身！</h3>
      </div>
      <button type="button" class="picker-close" id="picker-close" aria-label="关闭">✕</button>
    </div>
    <div class="picker-body">
      <p class="picker-lead">不想玩操作也能直接纯答题；想边玩边了解阿蓝，6 大风格任你挑，每题都带<strong>「我不知道 / 谁在乎」命运轮盘</strong>与<strong>白底黄手写撕纸纪念卡</strong>：</p>
      <div class="picker-grid">
        <button type="button" class="cartridge" data-launch-game="pure-quiz"
          style="--c-bg:linear-gradient(135deg,#fffdf7,#fff7cc,#fef3c7);--c-fg:#092541;--c-shadow:#092541;--c-pill-bg:#092541;--c-pill-fg:#ffce19">
          <div class="cart-top"><span class="cart-tag">NEW · 纯答题不玩游戏</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>📝 纯答题挑战 · 梁敬认知测验</strong>
          <p>支持 10 题速测 / 20 题进阶 / 30 题硬核 / 全部 72 题大通关，可按「初识同事 / 熟人铁粉」筛选，完赛立出个性化撕纸分享卡！</p>
          <span class="cart-vibe">翻面质感：白底撕纸手写档案桌</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="bridge-rush"
          style="--c-bg:linear-gradient(135deg,#2a1614,#5c2216,#1b1318);--c-fg:#fff7ed;--c-shadow:#c2410c;--c-pill-bg:#fb923c;--c-pill-fg:#1c0c04">
          <div class="cart-top"><span class="cart-tag">V9 · 真防线漏兵 × 读完秒冲</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🚀 打完这波就下班</strong>
          <p>居中全息题牌 + 1.35s 轻慢放 + 读完秒冲撞门！真实防线漏兵扣血、3 大火力流派答题升阶，轰碎「周一上午九点」三阶段航母 Boss！</p>
          <span class="cart-vibe">翻面质感：余烬钢铁大桥竖版战场</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="blackjack21"
          style="--c-bg:linear-gradient(135deg,#134337,#0b2921,#1d362c);--c-fg:#f8f3e6;--c-shadow:#7e5c26;--c-pill-bg:#f7df9c;--c-pill-fg:#1f1404">
          <div class="cart-top"><span class="cart-tag">V8 · 终局明牌定格 × 聪明荷官</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🃏 阿蓝的 21 点牌局</strong>
          <p>双方「点数 / 上限」同框高亮、单槽祝福升阶、荷官认真模式反击，终局先定格明牌死因再居中弹出再来一局与长按预览撕纸卡！</p>
          <span class="cart-vibe">翻面质感：深墨绿丝绒牌桌与香槟金嵌线</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="secret-garden"
          style="--c-bg:linear-gradient(135deg,#fdfaf0,#f3e8d2,#e8f0eb);--c-fg:#2c2319;--c-shadow:#98723a;--c-pill-bg:#382c21;--c-pill-fg:#f7e2b3">
          <div class="cart-top"><span class="cart-tag">V9 · 6 幅名画 × 长按成图预览</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🌿 阿蓝的秘密花园</strong>
          <p>含班夫梦莲湖 &amp; 重庆洪崖洞 6 幅名画！答对无缝鎏金绽放，答错进景物配色台挑色，完稿自动截屏出撕纸纪念卡长按存相册！</p>
          <span class="cart-vibe">翻面质感：温润棉质画纸与胡桃木画架</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="monument"
          style="--c-bg:linear-gradient(135deg,#fdf1e7,#ece3f2,#dcebf2);--c-fg:#2d263d;--c-shadow:#6a5d85;--c-pill-bg:#43385c;--c-pill-fg:#fde7c9">
          <div class="cart-top"><span class="cart-tag">V5 · 大富翁 6 蓝图 × 清晰 4 道具</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🏛️ 光影建筑师 · 记忆之塔</strong>
          <p>三座塔均拉长至 6 蓝图 + 2 命运机会格（必满 6 题出正式称号），严封周一加急路障、去绕路二次扣血，4 枚大富翁战术道具一眼看懂！</p>
          <span class="cart-vibe">翻面质感：柔彩莫兰迪暮色云端神殿</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="sky-drift"
          style="--c-bg:linear-gradient(135deg,#172554,#2a3b75,#134e4a);--c-fg:#f8fafc;--c-shadow:#1e1b4b;--c-pill-bg:#fde68a;--c-pill-fg:#0f172a">
          <div class="cart-top"><span class="cart-tag">V12 · 星光大框 × 无敌盾 × 日出合影</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🕊️ 云海漫游 · 日出合影版</strong>
          <p>90 秒大画幅文艺漫游（炸弹减量 + 发光大框吸星不吸雷 + 3.5s 无敌光盾碎雷），最后 8 秒飞入城市日出地标光柱，按进化×城市同框定格明信片！</p>
          <span class="cart-vibe">翻面质感：深邃极光云海立体视窗</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="gomoku"
          style="--c-bg:linear-gradient(135deg,#fff8e6,#f4dec0);--c-fg:#2b190a;--c-shadow:#7c4d25;--c-pill-bg:#4a2e14;--c-pill-fg:#ffce19">
          <div class="cart-top"><span class="cart-tag">V9 · 双子不挨着 × 终局定格重来</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>♟️ 13×13 技能五子棋</strong>
          <p>全局单击秒落子 + 免费 3 次悔棋 + 双连第 2 子禁挨 8 格平衡！五连绝杀先定格高亮胜负线，再居中弹出再来一局与撕纸纪念卡！</p>
          <span class="cart-vibe">翻面质感：温润雕花立体木纹棋桌</span>
        </button>
      </div>
    </div>
  </dialog>

  <!-- STEP 2 CINEMATIC 3D CARD FLIP + COLOR-WASH STAGE -->
  <div id="flip-stage" class="flip-stage-overlay" aria-hidden="true">
    <div id="flip-wash" class="flip-color-wash"></div>
    <div class="flip-card-3d" id="flip-card-3d">
      <div class="flip-face flip-face-front">
        <div class="ff-kicker">ABOUT JING LIANG · 关于梁敬</div>
        <h2 class="ff-title">梁敬 Jing Liang</h2>
        <div class="ff-lines"><i></i><i></i><i></i></div>
        <div class="ff-stamp" id="ff-stamp">🃏 正在 3D 翻转进入立体互动桌…</div>
      </div>
      <div class="flip-face flip-face-back" id="flip-face-back">
        <div class="fb-sheen"></div>
        <div class="fb-icon" id="fb-icon">📝</div>
        <div class="fb-badge" id="fb-badge">3D TABLETOP READY</div>
        <h2 class="fb-title" id="fb-title">立体互动桌展开中！</h2>
        <p class="fb-sub" id="fb-sub">准备进入阿蓝的翻面世界</p>
      </div>
    </div>
  </div>

  <footer class="inner" id="contact">
    <div class="social">
      <a href="mailto:hyrzlj@hotmail.com">邮箱 <span>hyrzlj@hotmail.com</span></a>
      <a href="https://github.com/Jing-Liang" target="_blank" rel="noopener noreferrer">GitHub <span>Jing-Liang</span></a>
    </div>
    <div class="footer-actions">
      <button type="button" class="copy-email" data-open-picker>🎮 进入互动游戏室</button>
      <a class="back" href="#top">回到顶部</a>
    </div>
  </footer>

  <script src="/arcade/arcade-questions.js?v=${V}"></script>
  <script src="/arcade/arcade-quiz-core.js?v=${V}"></script>
  <script src="/arcade/game-pure-quiz.js?v=${V}"></script>
  <script src="/arcade/game-bridge-rush.js?v=${V}"></script>
  <script src="/arcade/game-blackjack21.js?v=${V}"></script>
  <script src="/arcade/game-secret-garden.js?v=${V}"></script>
  <script src="/arcade/game-monument.js?v=${V}"></script>
  <script src="/arcade/game-sky-drift.js?v=${V}"></script>
  <script src="/arcade/game-gomoku-v2.js?v=${V}"></script>
  <script>
    (() => {
      const THEMES = {
        'pure-quiz': {
          cls: 'theme-quiz', icon: '📝', badge: 'PURE TRIVIA ARCHIVE',
          title: '梁敬 72 题真题档案展开！', sub: '10/20/30/全题库任选 · 完赛即得个性化撕纸纪念卡',
          wash: 'radial-gradient(circle at 50% 40%, #1e3a5f, #09192b)',
          grad: 'linear-gradient(135deg, #092541, #1e3a5f, #92400e)',
        },
        'bridge-rush': {
          cls: 'theme-bridge', icon: '🚀', badge: 'CLOCK OUT AT 18:00 · V8',
          title: '打完这波就下班！', sub: '1.35s 轻慢放 + 读完秒冲撞门 · 轰碎「周一上午九点」航母 Boss',
          wash: 'radial-gradient(circle at 50% 40%, #7c2d12, #1c0b09)',
          grad: 'linear-gradient(135deg, #7c2d12, #ea580c, #1f1419)',
        },
        blackjack21: {
          cls: 'theme-blackjack', icon: '🃏', badge: 'WUSHU 21 V7',
          title: '巫术 21 点丝绒桌展开！', sub: '双方点数/上限同框高亮 · 单槽祝福升阶 × 荷官认真模式',
          wash: 'radial-gradient(circle at 50% 40%, #165141, #061813)',
          grad: 'linear-gradient(135deg, #0d3a2e, #1a5847, #61441b)',
        },
        'secret-garden': {
          cls: 'theme-garden', icon: '🌿', badge: 'SECRET GARDEN V8',
          title: '秘密花园画纸展开！', sub: '含班夫梦莲湖 & 重庆洪崖洞 6 幅名画 · 无缝鎏金 × 景物配色',
          wash: 'radial-gradient(circle at 50% 40%, #6b543a, #211810)',
          grad: 'linear-gradient(135deg, #56422d, #987341, #385852)',
        },
        monument: {
          cls: 'theme-monument', icon: '🏛️', badge: 'MEMORY TOWER V4',
          title: '大富翁记忆之塔展开！', sub: '6 蓝图 + 2 命运机会格 · 羽翼/护身符/重锤/遥控骰破障登顶',
          wash: 'radial-gradient(circle at 50% 40%, #565d8a, #1d2236)',
          grad: 'linear-gradient(135deg, #4a456e, #8d6e84, #c59684)',
        },
        'sky-drift': {
          cls: 'theme-sky', icon: '🕊️', badge: 'SKY SUNRISE V12',
          title: '云海漫游 · 日出合影展开！', sub: '发光大框吸星 + 3.5s 无敌光盾 · 终点飞入城市日出地标光柱定格',
          wash: 'radial-gradient(circle at 50% 40%, #1d356b, #080f24)',
          grad: 'linear-gradient(135deg, #172554, #2b4c7e, #115e59)',
        },
        gomoku: {
          cls: 'theme-gomoku', icon: '♟️', badge: 'SKILL GOMOKU V8',
          title: '13×13 立体棋桌展开！', sub: '全局单击落子 + 免费 3 次悔棋 · 超大亮黄答题按钮防反大招',
          wash: 'radial-gradient(circle at 50% 40%, #5c3a1d, #1f1208)',
          grad: 'linear-gradient(135deg, #4b2d14, #875529, #2c190a)',
        },
      };

      const picker = document.getElementById('flip-picker');
      const stage = document.getElementById('flip-stage');
      const frontView = document.getElementById('about-front-view');
      const gameView = document.getElementById('game-table-view');
      const panels = {
        'pure-quiz': document.getElementById('panel-pure-quiz'),
        'bridge-rush': document.getElementById('panel-bridge-rush'),
        blackjack21: document.getElementById('panel-blackjack21'),
        'secret-garden': document.getElementById('panel-secret-garden'),
        monument: document.getElementById('panel-monument'),
        'sky-drift': document.getElementById('panel-sky-drift'),
        gomoku: document.getElementById('panel-gomoku'),
      };
      let flipping = false;
      let savedScrollY = 0;

      function playFlipSfx(toGame) {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const now = ctx.currentTime;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(toGame ? 220 : 520, now);
          o.frequency.exponentialRampToValueAtTime(toGame ? 660 : 210, now + 0.35);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.09, now + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
          o.connect(g).connect(ctx.destination);
          o.start(now); o.stop(now + 0.44);
          const notes = toGame ? [440, 554.37, 659.25, 880] : [587.33, 440, 329.63];
          notes.forEach((f, i) => {
            const osc = ctx.createOscillator(), gn = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + 0.28 + i * 0.05);
            gn.gain.setValueAtTime(0.08, now + 0.28 + i * 0.05);
            gn.gain.exponentialRampToValueAtTime(0.001, now + 0.28 + i * 0.05 + 0.45);
            osc.connect(gn).connect(ctx.destination);
            osc.start(now + 0.28 + i * 0.05); osc.stop(now + 0.28 + i * 0.05 + 0.48);
          });
        } catch {}
      }

      function openPicker() {
        if (flipping) return;
        if (picker.open) picker.close();
        picker.showModal();
      }

      function applyThemeBody(gameId) {
        document.body.classList.remove('theme-quiz', 'theme-bridge', 'theme-garden', 'theme-blackjack', 'theme-monument', 'theme-sky', 'theme-gomoku');
        if (gameId && THEMES[gameId]) {
          document.body.classList.add('in-game-mode', THEMES[gameId].cls);
        } else {
          document.body.classList.remove('in-game-mode');
        }
      }

      function launchGameWith3DFlip(gameId) {
        if (flipping || !THEMES[gameId]) return;
        if (picker.open) picker.close();
        flipping = true;
        if (!document.body.classList.contains('in-game-mode')) {
          savedScrollY = window.scrollY || 0;
        }
        const th = THEMES[gameId];
        stage.style.setProperty('--wash-bg', th.wash);
        stage.style.setProperty('--back-grad', th.grad);
        document.getElementById('fb-icon').textContent = th.icon;
        document.getElementById('fb-badge').textContent = th.badge;
        document.getElementById('fb-title').textContent = th.title;
        document.getElementById('fb-sub').textContent = th.sub;

        stage.classList.remove('flipped', 'washing', 'start-back', 'to-front', 'reverse-wash');
        stage.classList.add('active');
        playFlipSfx(true);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            stage.classList.add('flipped', 'washing');
          });
        });

        setTimeout(() => {
          frontView.hidden = true;
          gameView.hidden = false;
          applyThemeBody(gameId);
          Object.entries(panels).forEach(([k, el]) => { if (el) el.hidden = k !== gameId; });
          window.scrollTo({ top: 0, behavior: 'instant' });
          window.dispatchEvent(new CustomEvent('arcade-tab-change', { detail: gameId }));
        }, 560);

        setTimeout(() => {
          stage.classList.remove('active', 'flipped', 'washing');
          flipping = false;
          window.dispatchEvent(new CustomEvent('arcade-tab-change', { detail: gameId }));
        }, 1120);
      }

      function flipBackToAbout() {
        if (flipping) return;
        flipping = true;
        stage.classList.remove('flipped', 'washing', 'to-front', 'reverse-wash');
        stage.classList.add('active', 'start-back');
        playFlipSfx(false);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            stage.classList.remove('start-back');
            stage.classList.add('to-front', 'reverse-wash');
          });
        });

        setTimeout(() => {
          gameView.hidden = true;
          frontView.hidden = false;
          applyThemeBody(null);
          Object.values(panels).forEach(el => { if (el) el.hidden = true; });
          window.dispatchEvent(new CustomEvent('arcade-tab-change', { detail: null }));
          window.scrollTo({ top: savedScrollY, behavior: 'instant' });
        }, 520);

        setTimeout(() => {
          stage.classList.remove('active', 'to-front', 'reverse-wash');
          flipping = false;
        }, 1020);
      }

      document.querySelectorAll('[data-open-picker]').forEach(b => b.addEventListener('click', openPicker));
      document.getElementById('picker-close').onclick = () => picker.close();
      picker.addEventListener('click', e => { if (e.target === picker) picker.close(); });
      document.querySelectorAll('[data-quick-game]').forEach(b => {
        b.addEventListener('click', () => launchGameWith3DFlip(b.dataset.quickGame));
      });
      document.querySelectorAll('[data-launch-game]').forEach(b => {
        b.addEventListener('click', () => launchGameWith3DFlip(b.dataset.launchGame));
      });
      document.getElementById('flip-back-about').onclick = flipBackToAbout;
      document.getElementById('table-switch-game').onclick = openPicker;

      const cp = document.getElementById('reach-copy');
      cp?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText('hyrzlj@hotmail.com'); } catch {}
        cp.textContent = '已复制';
        setTimeout(() => { cp.textContent = '复制邮箱地址'; }, 1800);
      });
    })();
  </script>
</body>
</html>
`;

fs.writeFileSync(OUT_HTML, out, 'utf8');
console.log('Generated 7-mode 3D Flip About Preview:', OUT_HTML, '(' + out.length + ' bytes)');
