#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../..');
const DIST_ABOUT = path.join(REPO, 'dist', 'about', 'index.html');
const OUT_HTML = path.join(__dirname, 'about-flip-preview.html');
const HAS_MONUMENT_CSS = fs.existsSync(path.join(__dirname, 'game-monument.css'));
const HAS_MONUMENT_JS = fs.existsSync(path.join(__dirname, 'game-monument.js'));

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
            <p class="portal-desc">选一款风格的小游戏，整页会像立体卡牌一样 <strong>3D 翻转上色</strong>，直接变成专属立体画桌或丝绒牌桌——在水彩秘密花园里唤醒记忆，或在前荷官阿蓝的 21 点牌桌上抽王牌反杀。</p>
            <div class="portal-chips">
              <button type="button" class="portal-chip" data-quick-game="secret-garden">🌿 阿蓝的秘密花园（水彩绘本）</button>
              <button type="button" class="portal-chip" data-quick-game="blackjack21">🃏 阿蓝的 21 点牌局（技能卡牌）</button>
              <button type="button" class="portal-chip" data-quick-game="gomoku">♟️ 13×13 技能五子棋</button>
              <button type="button" class="portal-chip" data-quick-game="monument">🏛️ 纪念碑谷 · 记忆之塔</button>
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

const monumentPlaceholder = HAS_MONUMENT_JS ? '' : `
          <div class="mv-placeholder">
            <span class="mv-ph-tag">SCHEME C · PRE-WIRED FOR GROK BOT</span>
            <h3>🏛️ 纪念碑谷 · 记忆之塔（槽位已预埋）</h3>
            <p>本游戏由 <strong>Grok Bot</strong> 负责制作。因命令行无头模式（<code>grok -p</code>）禁止静默写文件，槽位与 3D 翻牌主题已全部预接好；在 Grok Bot 桌面端写完以下两个文件并刷新即可直接开玩：</p>
            <div class="mv-ph-code">tools/arcade-preview/game-monument.js &amp; game-monument.css</div>
          </div>`;

const out = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>关于梁敬 · 3D 翻牌彩蛋完整体验（本地预览）</title>
  <link rel="icon" href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTMiIGZpbGw9IiMwOTI1NDEiLz48cGF0aCBkPSJNMTIgMThIMjZWMzZDMjYgNDYgMTkgNTAgMTIgNDhWNDJDMTEgNDMgMTggNDMgMTggMzZWMThIMTJaIiBmaWxsPSIjZmZjZTE5Ii8+PHBhdGggZD0iTTMyIDE4SDM5VjQxSDUyVjQ3SDMyVjE4WiIgZmlsbD0iI2ZmZmZmZiIvPjwvc3ZnPg==" />
  <link rel="stylesheet" href="/assets/site.css?v=20261229g3" />
  <link rel="stylesheet" href="/arcade/arcade.css?v=20261229v5" />
  <link rel="stylesheet" href="/arcade/game-secret-garden.css?v=20261229v5" />
  <link rel="stylesheet" href="/arcade/game-blackjack21.css?v=20261229v5" />
  ${HAS_MONUMENT_CSS ? '<link rel="stylesheet" href="/arcade/game-monument.css?v=20261229v5" />' : ''}
  <link rel="stylesheet" href="/arcade/about-flip.css?v=20261229v5" />
</head>
<body id="top" data-home="0">
  <div class="local-arcade-banner">
    <span>🔒 <strong>纯本地「关于我 + 3D 翻牌」精品游戏预览</strong> — 仅在本机运行，线上 <code>liangjing.me</code> 仍保持纯净版待双备案</span>
    <span><a href="/arcade/">直达精品试玩台</a> · <a href="/">内容编辑器</a></span>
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
        <section id="panel-secret-garden" class="arcade-panel" hidden></section>
        <section id="panel-blackjack21" class="arcade-panel" hidden></section>
        <section id="panel-gomoku" class="arcade-panel" hidden></section>
        <section id="panel-monument" class="arcade-panel" hidden>${monumentPlaceholder}</section>
      </div>
    </div>
  </div>

  <!-- STEP 1 MODAL: Choose Your Game Cartridge BEFORE 3D Flip! -->
  <dialog id="flip-picker" class="picker-modal">
    <div class="picker-head">
      <div>
        <div class="picker-head-kicker">STEP 1 / CHOOSE YOUR WORLD · 选择精品卡匣</div>
        <h3>先挑一款游戏，整页立刻 3D 翻牌变身！</h3>
      </div>
      <button type="button" class="picker-close" id="picker-close" aria-label="关闭">✕</button>
    </div>
    <div class="picker-body">
      <p class="picker-lead">全面升级为 <strong>精品艺术与策略卡牌路线</strong>，点击任意卡匣立刻触发专属 <strong>3D 翻牌上色</strong>：</p>
      <div class="picker-grid">
        <button type="button" class="cartridge" data-launch-game="secret-garden"
          style="--c-bg:linear-gradient(135deg,#fdfaf0,#f3e8d2,#e8f0eb);--c-fg:#2c2319;--c-shadow:#98723a;--c-pill-bg:#382c21;--c-pill-fg:#f7e2b3">
          <div class="cart-top"><span class="cart-tag">方案 B · 水彩绘本</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🌿 阿蓝的秘密花园</strong>
          <p>《秘密花园》钢笔线稿 × 《GRIS》液态水彩晕染！轻触 7 枚金漆火漆印解锁记忆，也能用指尖画笔亲手涂色，通关导出博物馆装裱 PNG。</p>
          <span class="cart-vibe">翻面质感：温润棉质画纸与胡桃木画架</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="blackjack21"
          style="--c-bg:linear-gradient(135deg,#134337,#0b2921,#1d362c);--c-fg:#f8f3e6;--c-shadow:#7e5c26;--c-pill-bg:#f7df9c;--c-pill-fg:#1f1404">
          <div class="cart-top"><span class="cart-tag">方案 A · 技能 21 点</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🃏 阿蓝的 21 点牌局</strong>
          <p>终末地「巫数乱斗」风！挑战前荷官阿蓝，答题抽蓝猫压秤(上限25)/无人机透视/倒带/红中碰换牌等 7 大王牌，赢取烫金咖啡凭证 PNG。</p>
          <span class="cart-vibe">翻面质感：深墨绿丝绒牌桌与香槟金嵌线</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="gomoku"
          style="--c-bg:linear-gradient(135deg,#fff8e6,#f4dec0);--c-fg:#2b190a;--c-shadow:#7c4d25;--c-pill-bg:#4a2e14;--c-pill-fg:#ffce19">
          <div class="cart-top"><span class="cart-tag">保留王牌 · SVG 精准吸附</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>♟️ 13×13 技能五子棋</strong>
          <p>手机端精准交叉点吸附 + 左侧紧凑技能栏！答题三选一拿 8 大技能（移除、策反、悔棋、连下、隐身、扫描、炸弹、3×3 重排）。</p>
          <span class="cart-vibe">翻面质感：温润雕花立体木纹棋桌</span>
        </button>

        <button type="button" class="cartridge" data-launch-game="monument"
          style="--c-bg:linear-gradient(135deg,#fdf1e7,#ece3f2,#dcebf2);--c-fg:#2d263d;--c-shadow:#6a5d85;--c-pill-bg:#43385c;--c-pill-fg:#fde7c9">
          <div class="cart-top"><span class="cart-tag">${HAS_MONUMENT_JS ? '方案 C · 2.5D 建筑解谜' : '方案 C · 待 Grok 桌面端写入'}</span><span class="cart-flip-hint">点击 3D 翻牌 →</span></div>
          <strong>🏛️ 纪念碑谷 · 记忆之塔</strong>
          <p>等距 2.5D 柔彩几何塔楼解谜（旋转黄铜桥 / 升降石柱），登顶唤醒阿蓝亲拍高清旅行明信片（新疆 / 巴黎 / 班夫）。</p>
          <span class="cart-vibe">翻面质感：柔彩莫兰迪暮色云端神殿</span>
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
        <div class="fb-icon" id="fb-icon">🌿</div>
        <div class="fb-badge" id="fb-badge">3D TABLETOP READY</div>
        <h2 class="fb-title" id="fb-title">立体画桌展开中！</h2>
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

  <script src="/arcade/game-secret-garden.js?v=20261229v5"></script>
  <script src="/arcade/game-blackjack21.js?v=20261229v5"></script>
  <script src="/arcade/game-gomoku-v2.js?v=20261229v5"></script>
  ${HAS_MONUMENT_JS ? '<script src="/arcade/game-monument.js?v=20261229v5"></script>' : ''}
  <script>
    (() => {
      const THEMES = {
        'secret-garden': {
          cls: 'theme-garden', icon: '🌿', badge: 'SECRET GARDEN × GRIS',
          title: '秘密花园画纸展开！', sub: '钢笔线稿静候水彩绽放 · 轻触金漆火漆印唤醒阿蓝的记忆',
          wash: 'radial-gradient(circle at 50% 40%, #6b543a, #211810)',
          grad: 'linear-gradient(135deg, #56422d, #987341, #385852)',
        },
        blackjack21: {
          cls: 'theme-blackjack', icon: '🃏', badge: 'EMERALD VELVET 21',
          title: '21 点丝绒牌桌展开！', sub: '传奇前荷官阿蓝已洗好牌 · 答题抽王牌反杀',
          wash: 'radial-gradient(circle at 50% 40%, #165141, #061813)',
          grad: 'linear-gradient(135deg, #0d3a2e, #1a5847, #61441b)',
        },
        gomoku: {
          cls: 'theme-gomoku', icon: '♟️', badge: 'WOODEN 3D TABLETOP',
          title: '13×13 立体棋桌展开！', sub: '温润木纹棋盘就位 · 精准吸附落子 + 8 大技能反杀',
          wash: 'radial-gradient(circle at 50% 40%, #5c3a1d, #1f1208)',
          grad: 'linear-gradient(135deg, #4b2d14, #875529, #2c190a)',
        },
        monument: {
          cls: 'theme-monument', icon: '🏛️', badge: 'MONUMENT OF MEMORIES',
          title: '记忆之塔神殿展开！', sub: '旋转等距几何桥廊 · 唤醒 92 城实拍明信片',
          wash: 'radial-gradient(circle at 50% 40%, #565d8a, #1d2236)',
          grad: 'linear-gradient(135deg, #4a456e, #8d6e84, #c59684)',
        },
      };

      const picker = document.getElementById('flip-picker');
      const stage = document.getElementById('flip-stage');
      const frontView = document.getElementById('about-front-view');
      const gameView = document.getElementById('game-table-view');
      const panels = {
        'secret-garden': document.getElementById('panel-secret-garden'),
        blackjack21: document.getElementById('panel-blackjack21'),
        gomoku: document.getElementById('panel-gomoku'),
        monument: document.getElementById('panel-monument'),
      };
      let currentGame = null;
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
        document.body.classList.remove('theme-garden', 'theme-blackjack', 'theme-gomoku', 'theme-monument');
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
          currentGame = gameId;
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
console.log('Generated local 3D Flip About Preview:', OUT_HTML, '(' + out.length + ' bytes)');
