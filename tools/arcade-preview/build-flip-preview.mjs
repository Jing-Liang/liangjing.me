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
          <button type="button" class="about-game-nudge" data-open-picker><span class="nudge-dot"></span>🎮 觉得了解我了？玩局游戏试试 →</button>`
);

// 2. Insert Mid-Page Editorial Challenge Portal Card right after #bside (and before #culture)!
const portalSection = `
    <section id="game-portal" class="portal-section">
      <div class="portal-card">
        <div class="portal-glow" aria-hidden="true"></div>
        <div class="portal-inner">
          <div>
            <div class="portal-kicker">✦ HIDDEN FLIP-SIDE · 隐藏翻面游戏室</div>
            <h2>觉得已经很了解我了？在游戏中打败我试试</h2>
            <p class="portal-desc">选一款风格的小游戏，整页会像立体卡牌一样 <strong>3D 翻转上色</strong>，直接变成专属立体游戏桌——答对关于我的反差问题就能放大招、画壁画或绽放整片山河。</p>
            <div class="portal-chips">
              <button type="button" class="portal-chip" data-quick-game="gomoku">♟️ 13×13 技能五子棋</button>
              <button type="button" class="portal-chip" data-quick-game="sky-drift">🕊️ 2.5D 云海 5 城巡游</button>
              <button type="button" class="portal-chip" data-quick-game="splat-turf">🎨 周一涂色大作战</button>
              <button type="button" class="portal-chip" data-quick-game="neon-slice">⚡ 霓虹涂鸦快切</button>
            </div>
          </div>
          <div class="portal-cta-col">
            <button type="button" class="portal-cta-btn" data-open-picker>🃏 选一款游戏 · 3D 翻转进入 →</button>
            <span class="portal-cta-sub">随时可一键翻转回「关于我」</span>
          </div>
        </div>
      </div>
    </section>

    <section id="culture">`;

if (!aboutMain.includes('<section id="culture">')) {
  throw new Error('Could not find <section id="culture"> anchor in dist/about/index.html');
}
aboutMain = aboutMain.replace('<section id="culture">', portalSection);

const out = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>关于梁敬 · 3D 翻牌彩蛋完整体验（本地预览）</title>
  <link rel="icon" href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTMiIGZpbGw9IiMwOTI1NDEiLz48cGF0aCBkPSJNMTIgMThIMjZWMzZDMjYgNDYgMTkgNTAgMTIgNDhWNDJDMTEgNDMgMTggNDMgMTggMzZWMThIMTJaIiBmaWxsPSIjZmZjZTE5Ii8+PHBhdGggZD0iTTMyIDE4SDM5VjQxSDUyVjQ3SDMyVjE4WiIgZmlsbD0iI2ZmZmZmZiIvPjwvc3ZnPg==" />
  <link rel="stylesheet" href="/assets/site.css?v=20261229g3" />
  <link rel="stylesheet" href="/arcade/arcade.css?v=20261229v2" />
  <link rel="stylesheet" href="/arcade/about-flip.css?v=20261229v3" />
</head>
<body id="top" data-home="0">
  <div class="local-arcade-banner">
    <span>🔒 <strong>纯本地「关于我 + 3D 翻牌」完整体验预览</strong> — 仅在本机运行，线上 <code>liangjing.me</code> 仍保持纯净版待双备案</span>
    <span><a href="/arcade/">直达四合一试玩台</a> · <a href="/">内容编辑器</a></span>
  </div>

  <header class="outer">
    <a href="/" class="brand" lang="en" aria-label="Jing Liang · Local Preview">
      <span class="star" aria-hidden="true">*</span>
      <span class="brand-name">Jing Liang</span>
      <span class="home-cue" lang="zh-CN">← 首页</span>
    </a>
    <nav aria-label="主导航">
      <a href="/about-preview/" class="nav-about-pill-link" aria-current="page"><span>关于我</span><em class="nav-egg-pill">游戏</em></a>
      <button type="button" class="copy-email" data-open-picker style="background:#fff9db;border-color:#0a2138;color:#0a2138;font-weight:700">🎮 进游戏</button>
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
      <button type="button" id="table-switch-game" class="table-switch-btn">🎮 换一款游戏（再翻一次！）</button>
    </div>
    <div class="table-deck-3d">
      <div class="table-surface">
        <section id="panel-gomoku" class="arcade-panel" hidden></section>
        <section id="panel-sky-drift" class="arcade-panel" hidden></section>
        <section id="panel-splat-turf" class="arcade-panel" hidden></section>
        <section id="panel-neon-slice" class="arcade-panel" hidden></section>
      </div>
    </div>
  </div>

  <!-- STEP 1 MODAL: Choose Your Game Cartridge BEFORE 3D Flip! -->
  <dialog id="flip-picker" class="picker-modal">
    <div class="picker-head">
      <div>
        <div class="picker-head-kicker">STEP 1 / CHOOSE YOUR WORLD · 选择游戏卡匣</div>
        <h3>先挑一款游戏，整页立刻 3D 翻牌变身！</h3>
      </div>
      <button type="button" class="picker-close" id="picker-close" aria-label="关闭">✕</button>
    </div>
    <div class="picker-body">
      <p class="picker-lead">每款游戏拥有专属的 <strong>3D 翻牌上色特效与立体桌面氛围</strong>，点任意一张卡片即可触发翻面入场：</p>
      <div class="picker-grid">
        <button type="button" class="cartridge" data-launch-game="gomoku"
          style="--c-bg:linear-gradient(135deg,#fff8e6,#f4dec0);--c-fg:#2b190a;--c-shadow:#7c4d25;--c-pill-bg:#4a2e14;--c-pill-fg:#ffce19">
          <div class="cart-top"><span class="cart-tag">策略整活 · 木纹棋桌</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>♟️ 13×13 正常五子棋 V2</strong>
          <p>Boss 蓄力放大招（连下两子/冰封/8.7kg 蓝猫压盘），答错给他充能！用闭麦护盾 + 答题抽 SSR 卡反杀！</p>
          <span class="cart-vibe">翻面质感：温润雕花立体木纹棋桌</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="sky-drift"
          style="--c-bg:linear-gradient(135deg,#172554,#312e81,#134e4a);--c-fg:#f8fafc;--c-shadow:#1e1b4b;--c-pill-bg:#fde68a;--c-pill-fg:#0f172a">
          <div class="cart-top"><span class="cart-tag">光遇文艺 · 极光视窗</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🕊️ 2.5D 云海巡游 · 5 大秘境</strong>
          <p>可选新疆雪山瀑布、雅典卫城、班夫雪国极光、京都鸟居或深圳灯海飞行，答对瞬间绽放整片山河！</p>
          <span class="cart-vibe">翻面质感：深邃极光星夜立体画框</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="splat-turf"
          style="--c-bg:linear-gradient(135deg,#fff1f2,#fef9c3,#ecfeff);--c-fg:#0f172a;--c-shadow:#db2777;--c-pill-bg:#ff2a85;--c-pill-fg:#fff">
          <div class="cart-top"><span class="cart-tag">高彩解压 · 荧光画室</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🎨 周一涂色大作战 V2</strong>
          <p>把 3 个灰色周一据点改造成咖啡吧、登机口与蓝猫窝；颜料见底必答升级彩虹滚筒与三连爆浆炮！</p>
          <span class="cart-vibe">翻面质感：高饱和荧光喷漆涂鸦画台</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="neon-slice"
          style="--c-bg:linear-gradient(135deg,#0f172a,#1e1b4b);--c-fg:#f8fafc;--c-shadow:#00c4a7;--c-pill-bg:#00f5d4;--c-pill-fg:#08121f">
          <div class="cart-top"><span class="cart-tag">街头快切 · 霓虹暗巷</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>⚡ 霓虹涂鸦快切 V2</strong>
          <p>顶部大题 + 3 块超大慢速霓虹灯牌，一刀劈开正确答案亲手炸出 6 格街头真相壁画！</p>
          <span class="cart-vibe">翻面质感：午夜荧光霓虹暗巷砖墙</span>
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
        <div class="ff-stamp" id="ff-stamp">🃏 正在 3D 翻转进入立体游戏桌…</div>
      </div>
      <div class="flip-face flip-face-back" id="flip-face-back">
        <div class="fb-sheen"></div>
        <div class="fb-icon" id="fb-icon">♟️</div>
        <div class="fb-badge" id="fb-badge">3D TABLETOP READY</div>
        <h2 class="fb-title" id="fb-title">立体棋桌展开中！</h2>
        <p class="fb-sub" id="fb-sub">准备接受阿蓝的挑战</p>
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

  <script src="/arcade/game-gomoku-v2.js?v=20261229v2"></script>
  <script src="/arcade/game-sky-drift.js?v=20261229v2"></script>
  <script src="/arcade/game-splat-turf.js?v=20261229v2"></script>
  <script src="/arcade/game-neon-slice.js?v=20261229v2"></script>
  <script>
    (() => {
      const THEMES = {
        gomoku: {
          cls: 'theme-gomoku', icon: '♟️', badge: 'WOODEN 3D TABLETOP',
          title: '13×13 立体棋桌展开！', sub: '温润木纹棋盘就位 · 小心阿蓝满能量放大招',
          wash: 'radial-gradient(circle at 50% 40%, #5c3a1d, #1f1208)',
          grad: 'linear-gradient(135deg, #4b2d14, #875529, #2c190a)',
        },
        'sky-drift': {
          cls: 'theme-sky', icon: '🕊️', badge: '2.5D AURORA SKY',
          title: '2.5D 极光云海展开！', sub: '展翼起飞 · 选一座阿蓝去过的城唤醒山河',
          wash: 'radial-gradient(circle at 50% 40%, #1d356b, #080f24)',
          grad: 'linear-gradient(135deg, #172554, #2b4c7e, #115e59)',
        },
        'splat-turf': {
          cls: 'theme-splat', icon: '🎨', badge: 'POP GRAFFITI STUDIO',
          title: '荧光涂鸦画室展开！', sub: '拿起颜料桶 · 把 3 个灰色周一据点喷成彩虹',
          wash: 'radial-gradient(circle at 50% 40%, #701a75, #18122b)',
          grad: 'linear-gradient(135deg, #ff2a85, #ff6b00, #7c3aed)',
        },
        'neon-slice': {
          cls: 'theme-neon', icon: '⚡', badge: 'MIDNIGHT NEON ALLEY',
          title: '霓虹暗巷砖墙展开！', sub: '拔出喷漆霓虹刀 · 一刀劈出 6 格真相壁画',
          wash: 'radial-gradient(circle at 50% 40%, #0f2a3f, #060913)',
          grad: 'linear-gradient(135deg, #0f172a, #1e1b4b, #0d9488)',
        },
      };

      const picker = document.getElementById('flip-picker');
      const stage = document.getElementById('flip-stage');
      const frontView = document.getElementById('about-front-view');
      const gameView = document.getElementById('game-table-view');
      const panels = {
        gomoku: document.getElementById('panel-gomoku'),
        'sky-drift': document.getElementById('panel-sky-drift'),
        'splat-turf': document.getElementById('panel-splat-turf'),
        'neon-slice': document.getElementById('panel-neon-slice'),
      };
      let currentGame = null;
      let flipping = false;
      let savedScrollY = 0;

      // Magical Web Audio 3D Card-Flip Swoosh + Theme Chime!
      function playFlipSfx(toGame) {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const now = ctx.currentTime;
          // Airy whoosh sweep
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(toGame ? 220 : 520, now);
          o.frequency.exponentialRampToValueAtTime(toGame ? 660 : 210, now + 0.35);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.09, now + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
          o.connect(g).connect(ctx.destination);
          o.start(now); o.stop(now + 0.44);
          // Sparkling arrival chord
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
        document.body.classList.remove('theme-gomoku', 'theme-sky', 'theme-splat', 'theme-neon');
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

        // Swap real DOM cleanly right after 90-degree midpoint while card is mid-flight
        setTimeout(() => {
          frontView.hidden = true;
          gameView.hidden = false;
          applyThemeBody(gameId);
          currentGame = gameId;
          Object.entries(panels).forEach(([k, el]) => { if (el) el.hidden = k !== gameId; });
          window.scrollTo({ top: 0, behavior: 'instant' });
          window.dispatchEvent(new CustomEvent('arcade-tab-change', { detail: gameId }));
        }, 560);

        // Reveal settled stereoscopic 3D tabletop!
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

      // Clicking a chip right inside the mid-page card ALSO lets you jump directly into that game's 3D flip!
      document.querySelectorAll('[data-quick-game]').forEach(b => {
        b.addEventListener('click', () => launchGameWith3DFlip(b.dataset.quickGame));
      });
      document.querySelectorAll('[data-launch-game]').forEach(b => {
        b.addEventListener('click', () => launchGameWith3DFlip(b.dataset.launchGame));
      });
      document.getElementById('flip-back-about').onclick = flipBackToAbout;
      document.getElementById('table-switch-game').onclick = openPicker;

      // Keep real email copy button on /about/ working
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
console.log('Generated local 3D Flip About Preview:', OUT_HTML, '(' + out.length + ' bytes)');
