(() => {
  const host = document.getElementById('panel-gomoku');
  if (!host) return;

  const N = 13;
  const CELLS = N * N;
  const COLS = 'ABCDEFGHIJKLM';
  const STARS = [[3, 3], [9, 3], [6, 6], [3, 9], [9, 9]];
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
  const BOSS_MAX_CHARGE = 3;
  const MAX_HAND = 5;
  const FREE_UNDO_MAX = 3;

  const gx = i => i % N;
  const gy = i => Math.floor(i / N);
  const at = (x, y) => (x < 0 || x >= N || y < 0 || y >= N ? -1 : y * N + x);
  const coordLabel = i => (i < 0 ? '' : `${COLS[gx(i)]}${gy(i) + 1}`);
  const chebyshev = (a, b) => Math.max(Math.abs(gx(a) - gx(b)), Math.abs(gy(a) - gy(b)));

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ===== PLAYER SKILLS (6 Standard + 1 SSR Supreme Card) =====
  const SKILLS = {
    double: {
      id: 'double',
      icon: '⚡',
      name: '双连落子',
      short: '双连落子',
      effect: '本回合连下 2 子（第 2 子不能紧挨第 1 子）',
      shortEffect: '连下2子·勿紧挨',
      bg: '#ede9fe',
      mode: 'instant_double',
      desc: '本回合连下 2 子（第 2 子不能紧挨第 1 子），强攻双杀或双线急防！',
    },
    convert: {
      id: 'convert',
      icon: '🔄',
      name: '白变黑',
      short: '白变黑',
      effect: '把 1 颗白子策反成黑子（消耗本回合落子）',
      shortEffect: '白变黑·耗本手',
      bg: '#fce7f3',
      mode: 'enemy',
      desc: '把棋盘上任意 1 颗阿蓝白子策反成你的黑子（消耗本回合落子机会，净赚 2 子翻盘）！',
      armedHint: '点击棋盘上任意白子，把它策反成你的黑子（消耗本回合落子）！',
    },
    blast: {
      id: 'blast',
      icon: '🌪️',
      name: '飞沙走石',
      short: '飞沙走石',
      effect: '免费震飞 1 颗白子（仍可继续落子！）',
      shortEffect: '免费删1白',
      bg: '#fee2e2',
      mode: 'enemy',
      desc: '免费震飞棋盘上任意 1 颗阿蓝白子，不消耗本回合落子！',
      armedHint: '点击棋盘上任意白子，免费将它震飞出盘（仍可继续落子）！',
    },
    shield: {
      id: 'shield',
      icon: '🛡️',
      name: '金身护盾',
      short: '金身护盾',
      effect: '保护 1 颗黑子免疫大招 3 回合',
      shortEffect: '护1子3回合',
      bg: '#fef3c7',
      mode: 'shield',
      desc: '保护 1 颗黑子免疫大招 3 回合，并开启屏障弹反阿蓝下次大招！',
      armedHint: '点击你的任意 1 颗黑子，保护它免疫大招 3 回合（并弹反下次大招）！',
    },
    undo: {
      id: 'undo',
      icon: '⏪',
      name: '悔棋重来',
      short: '悔棋重来',
      effect: '撤回上一回合双方落子',
      shortEffect: '撤回上回合',
      bg: '#e0f2fe',
      mode: 'instant_undo',
      desc: '撤回上一回合双方落子与阿蓝大招状态，重新落子！',
    },
    interrupt: {
      id: 'interrupt',
      icon: '🚫',
      name: '破招打断',
      short: '破招打断',
      effect: '清空阿蓝蓄力并取消下个大招',
      shortEffect: '清空蓄力',
      bg: '#d1fae5',
      mode: 'instant_interrupt',
      desc: '清空阿蓝全部蓄力并取消下个大招预警！',
    },
    ssr_supreme: {
      id: 'ssr_supreme',
      icon: '👑',
      name: '终极反制',
      short: '终极反制',
      effect: '清空阿蓝蓄力 + 立即连下 2 子（第 2 子不能紧挨第 1 子）',
      shortEffect: '清蓄力+连2子',
      ssr: true,
      bg: '#fef08a',
      mode: 'instant_ssr',
      desc: 'SSR 神技：清空阿蓝蓄力 + 立即连下 2 子（第 2 子不能紧挨第 1 子）！',
    },
  };

  const STANDARD_SKILLS = [
    SKILLS.double,
    SKILLS.convert,
    SKILLS.blast,
    SKILLS.shield,
    SKILLS.undo,
    SKILLS.interrupt,
  ];

  // ===== ALAN'S 6 EQUALLY POWERFUL BOSS SKILLS =====
  const BOSS_SKILLS = [
    {
      id: 'convert',
      icon: '🔄',
      name: '反客为主',
      short: '黑变白',
      effect: '把你 1 颗黑子策反成白子',
      desc: '把你 1 颗黑子策反成白子',
    },
    {
      id: 'double',
      icon: '⚡',
      name: '双连压境',
      short: '连落两白',
      effect: '阿蓝本回合连续落 2 颗白子（第 2 子不能紧挨第 1 子）',
      desc: '阿蓝本回合连续落 2 颗白子（第 2 子不能紧挨第 1 子）',
    },
    {
      id: 'cat',
      icon: '🐱',
      name: '8.7kg 蓝猫镇盘',
      short: '封锁2×2',
      effect: '蓝猫压住 2×2 四格，封锁 3 回合',
      desc: '蓝猫压住 2×2 四格，封锁 3 回合',
    },
    {
      id: 'whistle',
      icon: '⏪',
      name: '裁判吹哨',
      short: '退回黑子',
      effect: '退回你刚才落下的最后 1 颗黑子',
      desc: '退回你刚才落下的最后 1 颗黑子',
    },
    {
      id: 'tornado',
      icon: '🌪️',
      name: '飞沙走石',
      short: '震飞黑子',
      effect: '直接震飞你场上 1 颗关键黑子',
      desc: '直接震飞你场上 1 颗关键黑子',
    },
    {
      id: 'lock3gpp',
      icon: '🔒',
      name: '3GPP 协议封锁',
      short: '封锁空位',
      effect: '封锁你 1 个最关键空位 2 回合',
      desc: '封锁你 1 个最关键空位 2 回合',
    },
  ];

  // Fallback question if LJQuizCore hasn't loaded yet (safety net only)
  const FALLBACK_QUIZ = {
    id: 0,
    q: '阿蓝家里真正的话事人，一屁股能镇住棋盘的是？',
    options: ['一只 8.7kg 的蓝猫主子', '一只柴犬', '一缸锦鲤', '我不知道 / 谁在乎'],
    answer: 0,
    idkIndex: 3,
    difficulty: 'easy',
    fact: '养了一只 8.7kg 的蓝猫',
    roast: '8.7kg 蓝猫压盘，谁顶得住！',
  };

  // ===== SYNTHESIZED WEB AUDIO SFX =====
  let sfxOn = true;
  let actx = null;
  function getCtx() {
    if (!sfxOn) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      return actx;
    } catch {
      return null;
    }
  }
  function tone(freq, dur, type = 'triangle', vol = 0.11, delay = 0, endFreq = null) {
    const c = getCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.025);
  }
  const SFX = {
    place(me) { tone(me ? 305 : 220, 0.075, 'triangle', 0.14, 0, me ? 140 : 96); },
    preview() { tone(540, 0.038, 'sine', 0.045, 0, 640); },
    chargeUp(lvl) {
      const base = lvl >= 3 ? 520 : (lvl === 2 ? 410 : 310);
      tone(base, 0.12, 'sawtooth', 0.075, 0, base * 1.42);
      if (lvl >= 2) tone(base * 1.25, 0.16, 'triangle', 0.08, 0.09, base * 1.6);
    },
    warn() {
      tone(340, 0.13, 'sawtooth', 0.07, 0, 460);
      tone(460, 0.18, 'sawtooth', 0.08, 0.12, 300);
    },
    bossCast(skillId) {
      if (skillId === 'whistle') {
        tone(2150, 0.13, 'sine', 0.08, 0, 2450);
        tone(2350, 0.22, 'sine', 0.09, 0.14, 1920);
      } else if (skillId === 'cat') {
        tone(145, 0.32, 'sawtooth', 0.15, 0, 48);
        tone(620, 0.14, 'triangle', 0.07, 0.1, 360);
      } else if (skillId === 'tornado') {
        tone(420, 0.34, 'sawtooth', 0.1, 0, 110);
        tone(280, 0.28, 'triangle', 0.09, 0.08, 680);
      } else if (skillId === 'lock3gpp') {
        tone(620, 0.08, 'square', 0.09, 0, 440);
        tone(290, 0.22, 'square', 0.11, 0.09, 175);
      } else if (skillId === 'double') {
        tone(240, 0.16, 'sawtooth', 0.11, 0, 110);
        tone(340, 0.2, 'sawtooth', 0.12, 0.12, 130);
      } else {
        tone(190, 0.28, 'sawtooth', 0.12, 0, 440);
        tone(440, 0.22, 'triangle', 0.1, 0.14, 180);
      }
    },
    playerSkill() {
      [420, 600, 820].forEach((f, i) => tone(f, 0.15, 'triangle', 0.1, i * 0.045));
    },
    ssr() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.05));
    },
    shield() {
      tone(460, 0.16, 'sine', 0.1, 0, 880);
      tone(690, 0.22, 'triangle', 0.09, 0.07, 1040);
    },
    interrupt() {
      tone(780, 0.1, 'square', 0.08, 0, 310);
      tone(520, 0.18, 'triangle', 0.1, 0.08, 920);
    },
    undo() { [587, 440, 330].forEach((f, i) => tone(f, 0.13, 'sine', 0.09, i * 0.045)); },
    oops() { tone(235, 0.24, 'sawtooth', 0.1, 0, 96); },
    win() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.06)); },
  };

  // ===== ALAN BOSS AVATAR SVG (Changes expression with Charge 0..3!) =====
  function renderBossAvatarSvg(charge) {
    const furious = charge >= 3;
    const alert = charge === 2;
    const bg = furious ? '#fecaca' : (alert ? '#fed7aa' : '#e0f2fe');
    const brow = furious
      ? '<path d="M16 24 L27 28 M48 24 L37 28" stroke="#7f1d1d" stroke-width="3.2" stroke-linecap="round"/>'
      : (alert
        ? '<path d="M17 25 L27 27 M47 25 L37 27" stroke="#9a3412" stroke-width="2.6" stroke-linecap="round"/>'
        : '<path d="M18 25 Q22 23 26 25 M38 25 Q42 23 46 25" stroke="#092541" stroke-width="2.2" fill="none" stroke-linecap="round"/>');
    const eyes = furious
      ? '<circle cx="23" cy="32" r="3.4" fill="#dc2626"/><circle cx="41" cy="32" r="3.4" fill="#dc2626"/><circle cx="23" cy="32" r="1.3" fill="#fef08a"/><circle cx="41" cy="32" r="1.3" fill="#fef08a"/>'
      : '<circle cx="23" cy="32" r="3" fill="#092541"/><circle cx="41" cy="32" r="3" fill="#092541"/><circle cx="24" cy="31" r="1" fill="#fff"/><circle cx="42" cy="31" r="1" fill="#fff"/>';
    const mouth = furious
      ? '<path d="M24 44 Q32 39 40 44" stroke="#7f1d1d" stroke-width="3" fill="none" stroke-linecap="round"/>'
      : (alert
        ? '<path d="M25 43 Q32 46 39 41" stroke="#092541" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
        : '<path d="M25 42 Q32 47 39 42" stroke="#092541" stroke-width="2.4" fill="none" stroke-linecap="round"/>');
    const aura = furious
      ? '<path d="M6 12 L13 18 M58 12 L51 18 M32 3 L32 10" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>'
      : '';
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" fill="${bg}"/>
        ${aura}
        <path d="M13 24 C13 12 22 8 32 8 C42 8 51 12 51 24 L50 28 C44 21 20 21 14 28 Z" fill="#1e293b"/>
        <circle cx="32" cy="34" r="17" fill="#fde6c4" stroke="#092541" stroke-width="2.4"/>
        <rect x="16" y="27" width="14" height="10" rx="4" fill="rgba(255,255,255,0.42)" stroke="#092541" stroke-width="2"/>
        <rect x="34" y="27" width="14" height="10" rx="4" fill="rgba(255,255,255,0.42)" stroke="#092541" stroke-width="2"/>
        <line x1="30" y1="32" x2="34" y2="32" stroke="#092541" stroke-width="2"/>
        ${brow}${eyes}${mouth}
        <circle cx="53" cy="52" r="9" fill="#64748b" stroke="#092541" stroke-width="2"/>
        <text x="53" y="56" text-anchor="middle" font-size="11">🐱</text>
      </svg>
    `;
  }

  // ===== MOUNT CLEAN, DECLUTTERED V9 DOM =====
  host.innerHTML = `
    <div id="g5-root" class="g5-root">
      <!-- Pulsing RED ALERT Telegraph Banner (ONLY visible when Alan is at 2/3, 3/3, or Shielded!) -->
      <div id="g5-telegraph" class="g5-telegraph" hidden>
        <span id="g5-tg-badge" class="g5-tg-badge">⚠️ 高能预警</span>
        <span id="g5-tg-text" class="g5-tg-text"></span>
      </div>

      <!-- Tight 2-Column Combat Stage (Desktop: Board Left + Command Rail Right | Mobile: Boss Top + Board + Skill Dock Bottom) -->
      <div id="g5-stage" class="g5-stage">
        <!-- Board Column -->
        <div class="g5-board-area">
          <!-- Flush Armed Skill Instruction / Instant Confirmation Bar -->
          <div id="g5-armed-bar" class="g5-armed-bar" hidden>
            <span id="g5-armed-txt" class="g5-armed-txt"></span>
            <button type="button" id="g5-target-cancel" class="g5-target-cancel" hidden>取消</button>
          </div>

          <div id="g5-end-banner" class="g5-end-banner" hidden></div>

          <div id="g5-board-wrap" class="g5-board-wrap">
            <svg id="g5-svg" class="g5-board-svg" viewBox="0 0 1300 1300" role="application" aria-label="13×13 技能五子棋盘">
              <defs>
                <radialGradient id="g5-grad-black" cx="32%" cy="26%" r="70%">
                  <stop offset="0%" stop-color="#5a6c70" />
                  <stop offset="55%" stop-color="#1a2c2e" />
                  <stop offset="100%" stop-color="#0b1315" />
                </radialGradient>
                <radialGradient id="g5-grad-white" cx="32%" cy="26%" r="70%">
                  <stop offset="0%" stop-color="#ffffff" />
                  <stop offset="62%" stop-color="#fff9ed" />
                  <stop offset="100%" stop-color="#cfc5b2" />
                </radialGradient>
                <filter id="g5-stone-shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#3c260d" flood-opacity="0.34" />
                </filter>
              </defs>
              <g id="g5-layer-grid"></g>
              <g id="g5-layer-zones"></g>
              <g id="g5-layer-stones"></g>
              <g id="g5-layer-badges"></g>
              <g id="g5-layer-vfx"></g>
              <g id="g5-layer-preview"></g>
            </svg>

            <!-- Floating Coordinate Toasts Layer -->
            <div id="g5-float-layer" class="g5-float-layer" aria-hidden="true"></div>

            <!-- Dramatic Center-Board Cut-In VFX Overlay -->
            <div id="g5-cutin" class="g5-cutin" aria-hidden="true">
              <div class="g5-cutin-slash">
                <span id="g5-cutin-kicker" class="g5-cutin-kicker">BOSS SKILL</span>
                <strong id="g5-cutin-title" class="g5-cutin-title"></strong>
                <small id="g5-cutin-sub" class="g5-cutin-sub"></small>
              </div>
            </div>

            <div id="g5-end-fx" class="g5-end-fx" hidden aria-hidden="true"></div>
            <div id="g5-end-card" class="g5-end-card" hidden>
              <div class="g5-end-card-panel">
                <strong id="g5-end-title" class="g5-end-title"></strong>
                <p id="g5-end-reason" class="g5-end-reason"></p>
                <div class="g5-end-actions">
                  <button type="button" id="g5-end-replay" class="g5-end-replay">🔄 再来一局</button>
                  <button type="button" id="g5-end-ticket" class="g5-end-ticket">🎫 查看撕纸纪念卡</button>
                </div>
                <button type="button" id="g5-end-hide" class="g5-end-hide">👀 隐藏浮卡看棋盘</button>
              </div>
            </div>
          </div>

          <!-- Board-adjacent action strip: giant quiz CTA + free undo -->
          <div id="g5-action-strip" class="g5-action-strip">
            <div class="g5-quiz-wrap">
              <button type="button" id="g5-quiz-btn" class="g5-quiz-cta">
                <span id="g5-quiz-cta-main">📚 答题抽技能</span>
                <span id="g5-quiz-cta-sub" class="g5-quiz-cta-sub">答对拿神卡反制阿蓝 · 高难抽 SSR</span>
              </button>
              <span id="g5-quiz-bubble" class="g5-quiz-bubble" hidden></span>
            </div>
            <button type="button" id="g5-free-undo-btn" class="g5-free-undo" title="每局免费悔棋 3 次">↩️ 悔棋 (剩3)</button>
          </div>
        </div>

        <!-- Boss 阿蓝 Status Card -->
        <div role="region" id="g5-boss-card" class="g5-boss-card" data-charge="1" aria-label="Boss 阿蓝状态">
          <div class="g5-boss-top-row">
            <div class="g5-boss-head">
              <div id="g5-boss-avatar" class="g5-boss-avatar"></div>
              <div class="g5-boss-meta">
                <div class="g5-boss-title-row">
                  <strong>○ Boss 阿蓝</strong>
                  <span id="g5-turn-badge" class="g5-turn-badge">● 轮到你</span>
                </div>
                <span id="g5-boss-sub" class="g5-boss-sub">每回合蓄力 +1 · 满 3 格必放大招！</span>
              </div>
            </div>

            <div id="g5-charge-box" class="g5-charge-box">
              <div class="g5-charge-top">
                <span id="g5-charge-label" class="g5-charge-label">⚡ 阿蓝蓄力</span>
                <span id="g5-charge-num" class="g5-charge-num">1 / 3</span>
              </div>
              <div id="g5-charge-cells" class="g5-charge-cells">
                <div class="g5-orb" data-orb="0">○</div>
                <div class="g5-orb" data-orb="1">○</div>
                <div class="g5-orb" data-orb="2">○</div>
              </div>
            </div>
          </div>

          <div class="g5-next-skill" id="g5-next-skill" title="阿蓝满 3 格蓄力后即将发动的大招与实际效果">
            <span class="g5-next-tag">下招</span>
            <strong id="g5-next-name" class="g5-next-name">🔄 反客为主</strong>
            <span class="g5-next-sep" aria-hidden="true">·</span>
            <span id="g5-next-effect" class="g5-next-effect">把你 1 颗黑子策反成白子</span>
          </div>
        </div>

        <!-- Player Skill Dock (Flush right beside board!) -->
        <div role="region" class="g5-player-card" aria-label="我方技能卡槽">
          <div class="g5-hand-head">
            <span id="g5-hand-count">我方技能卡 (1/5)</span>
            <span id="g5-shield-pill" class="g5-shield-pill" hidden>🛡️ 金身屏障中</span>
          </div>

          <div id="g5-hand-list" class="g5-hand-list"></div>
        </div>

        <!-- Compact 1-Line Combat Status + Icon Controls -->
        <div class="g5-footer-bar">
          <span id="g5-status" class="g5-status-line">单击交叉点立刻落黑子，答题抽技能反制阿蓝！</span>
          <div class="g5-footer-btns">
            <button type="button" id="g5-report-btn" class="g5-ico-btn is-report" hidden>📋 战报</button>
            <button type="button" id="g5-sfx-btn" class="g5-ico-btn is-on" title="开关音效" aria-label="开关音效">🔊</button>
            <button type="button" id="g5-restart-btn" class="g5-ico-btn" title="重新开局" aria-label="重新开局">🔄</button>
          </div>
        </div>
      </div>

      <dialog id="g5-dlg" class="g5-dlg"></dialog>
    </div>
  `;

  // Fallback stylesheet loader only if game-gomoku-v2.css was neither linked nor inlined
  requestAnimationFrame(() => {
    const rootEl = document.getElementById('g5-root');
    if (rootEl && !getComputedStyle(rootEl).getPropertyValue('--g5-loaded').trim()) {
      if (!document.querySelector('link[href*="game-gomoku-v2.css"]')) {
        const lk = document.createElement('link');
        lk.rel = 'stylesheet';
        lk.href = '/arcade/game-gomoku-v2.css';
        document.head.appendChild(lk);
      }
    }
  });

  const $ = id => document.getElementById(id);

  // ===== GAME STATE =====
  let quizSession = null;
  let board = new Int8Array(CELLS);      // 0=empty, 1=black (player), 2=white (Alan)
  let shieldedStones = new Map();        // idx -> remaining turns (3 turns protection)
  let playerMoveOrder = [];              // stack of player black stone placements (for Referee Whistle)
  let catSealOrigin = -1;                // top-left idx of 2x2 pawprint seal (-1 if none)
  let catSealTurns = 0;                  // remaining turns (3 when cast)
  let protocolLockIdx = -1;              // single intersection locked by 3GPP Protocol (-1 if none)
  let protocolLockTurns = 0;             // remaining turns (2 when cast)

  let history = [];                      // full round snapshots for Undo
  let hand = [];                         // player held skill cards
  let activeCardIdx = -1;

  let round = 1;
  let moves = 0;                         // total stones placed
  let mySkills = 0;                      // player skills cast
  let aiSkills = 0;                      // Alan Boss skills cast
  let myTurn = true;
  let gameOver = false;
  let lastResult = null;                 // 'win' | 'lose' | 'draw'
  let doubleRemaining = 0;               // 0 = normal, 2 = 1st of 2, 1 = 2nd of 2
  let doubleFirstIdx = -1;               // first stone of current double-drop; 2nd must be Chebyshev >= 2
  let goldenBarrier = false;             // 1-turn personal barrier deflecting Alan's next Boss Skill
  let quizUsedThisTurn = false;
  let turnsWithoutQuiz = 0;              // consecutive player turns without answering quiz
  let freeUndosLeft = FREE_UNDO_MAX;     // independent free undos, reset each match
  let lastMove = -1;
  let winLine = [];
  let endOverlayReady = false;
  let endOverlayVisible = false;

  // Persistent multi-step move & boss-effect indicators (cleared on player's next board move)
  let recentAiMoves = [];                // [{ idx, r, c, stepNo, isDouble }]
  let recentPlayerMoves = [];            // [{ idx, r, c, stepNo, isDouble }]
  let recentBossEffect = null;           // { kind: 'removed' | 'flipped', skillId, idx, tag }
  let actionToast = null;                // { text, tone: 'confirm' | 'ssr' | 'double' }
  let actionToastTimer = null;

  // Alan Boss Skill Engine State
  let bossCharge = 1;                    // 0..3 orbs (gains +1 EVERY player turn + +1 wrong quiz + +2 roulette penalty!)
  let bossSkillBag = [];
  let bossNextSkill = BOSS_SKILLS[0];
  let lastBossSkillId = '';
  let lastFilledOrb = -1;
  let bossTargetStone = null;            // { r, c, idx, skillId } pre-locked 1 turn early at 2/3 charge for convert/tornado

  // On-board transient VFX items
  // Each item: { id, kind, idx, extraIdx, expiresAt }
  let activeVfx = [];
  let vfxSeq = 1;

  // Pointer hover / tap state (single-click placement; no 2-tap confirm)
  let previewIdx = -1;
  let hoverIdx = -1;
  let pointerPressIdx = -1;
  let pointerPressX = 0;
  let pointerPressY = 0;
  let pointerMoved = false;

  let pendingTimers = [];
  function clearTimers() {
    while (pendingTimers.length) clearTimeout(pendingTimers.pop());
    if (actionToastTimer) {
      clearTimeout(actionToastTimer);
      actionToastTimer = null;
    }
  }
  function schedule(fn, ms) {
    const id = setTimeout(() => {
      pendingTimers = pendingTimers.filter(t => t !== id);
      fn();
    }, ms);
    pendingTimers.push(id);
    return id;
  }

  function ensureQuizSession(reset = false) {
    if (window.LJQuizCore && typeof window.LJQuizCore.createSession === 'function') {
      if (!quizSession) {
        quizSession = window.LJQuizCore.createSession({
          gameId: 'gomoku',
          gameName: '♟️ 13×13 技能五子棋',
        });
      } else if (reset) {
        quizSession.reset();
      }
      return quizSession;
    }
    return null;
  }

  // ===== STATIC SVG BOARD GRID (Exact 50 + k*100 Intersections) =====
  function buildStaticGrid() {
    const g = $('g5-layer-grid');
    const parts = [];
    for (let i = 0; i < N; i++) {
      const p = 50 + i * 100;
      parts.push(`<text x="${p}" y="27" text-anchor="middle" font-size="22" font-weight="700" fill="#6b4e2e" opacity="0.6" font-family="ui-monospace,monospace">${COLS[i]}</text>`);
      parts.push(`<text x="20" y="${p + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="#6b4e2e" opacity="0.6" font-family="ui-monospace,monospace">${i + 1}</text>`);
    }
    for (let i = 0; i < N; i++) {
      const p = 50 + i * 100;
      const sw = (i === 0 || i === N - 1) ? 4.2 : 2.6;
      parts.push(`<line x1="50" y1="${p}" x2="1250" y2="${p}" stroke="#6b4e2e" stroke-width="${sw}" stroke-linecap="square" />`);
      parts.push(`<line x1="${p}" y1="50" x2="${p}" y2="1250" stroke="#6b4e2e" stroke-width="${sw}" stroke-linecap="square" />`);
    }
    for (const [sx, sy] of STARS) {
      parts.push(`<circle cx="${50 + sx * 100}" cy="${50 + sy * 100}" r="11" fill="#4f361c" />`);
    }
    g.innerHTML = parts.join('');
  }

  // ===== SEALED INTERSECTION HELPERS =====
  function getCatSealCells(origin = catSealOrigin, turns = catSealTurns) {
    const s = new Set();
    if (origin < 0 || turns <= 0) return s;
    const ox = gx(origin), oy = gy(origin);
    for (let dy = 0; dy <= 1; dy++) {
      for (let dx = 0; dx <= 1; dx++) {
        const idx = at(ox + dx, oy + dy);
        if (idx >= 0) s.add(idx);
      }
    }
    return s;
  }

  function getBlockedSet() {
    const s = getCatSealCells();
    if (protocolLockIdx >= 0 && protocolLockTurns > 0) {
      s.add(protocolLockIdx);
    }
    return s;
  }

  function isCellSealed(idx) {
    if (protocolLockTurns > 0 && protocolLockIdx === idx) return '3gpp';
    if (getCatSealCells().has(idx)) return 'cat';
    return '';
  }

  function setStatus(msg) {
    $('g5-status').textContent = msg;
  }

  function shakeBoard(hard = false) {
    const el = $('g5-board-wrap');
    el.classList.remove('shake-soft', 'shake-hard');
    void el.offsetWidth;
    el.classList.add(hard ? 'shake-hard' : 'shake-soft');
  }

  function showCenterCutIn(kicker, title, sub, theme = 'boss', durationMs = 1280) {
    const el = $('g5-cutin');
    const palettes = {
      boss: { bg: '#991b1b', accent: '#fde047', glow: 'rgba(239,68,68,0.72)' },
      player: { bg: '#092541', accent: '#ffce19', glow: 'rgba(255,206,25,0.55)' },
      shield: { bg: '#065f46', accent: '#fde047', glow: 'rgba(16,185,129,0.65)' },
      ssr: { bg: '#92400e', accent: '#fef08a', glow: 'rgba(250,204,21,0.8)' },
    };
    const p = palettes[theme] || palettes.boss;
    el.style.setProperty('--cut-bg', p.bg);
    el.style.setProperty('--cut-accent', p.accent);
    el.style.setProperty('--cut-glow', p.glow);
    $('g5-cutin-kicker').textContent = kicker;
    $('g5-cutin-title').textContent = title;
    $('g5-cutin-sub').textContent = sub;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), durationMs);
  }

  function showActionToast(text, tone = 'confirm', durationMs = 3400) {
    actionToast = { text, tone };
    if (actionToastTimer) clearTimeout(actionToastTimer);
    actionToastTimer = setTimeout(() => {
      actionToastTimer = null;
      actionToast = null;
      renderPlayerPanel();
    }, durationMs);
  }

  function clearActionToast() {
    if (actionToastTimer) {
      clearTimeout(actionToastTimer);
      actionToastTimer = null;
    }
    actionToast = null;
  }

  function spawnCellToast(idx, text, toneClass = '', durationMs = 1320) {
    if (idx < 0) return;
    const layer = $('g5-float-layer');
    const el = document.createElement('div');
    const isLong = durationMs >= 1500;
    el.className = `g5-cell-toast ${toneClass} ${isLong ? 'is-long' : ''}`;
    el.textContent = text;
    // Clamp horizontal position so toast never clips outside board edges
    const pctX = Math.max(20, Math.min(80, ((50 + gx(idx) * 100) / 1300) * 100));
    const pctY = Math.max(15, Math.min(91, ((50 + gy(idx) * 100) / 1300) * 100));
    el.style.left = `${pctX}%`;
    el.style.top = `${pctY}%`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), durationMs);
  }

  function spawnBoardVfx(kind, idx, durationMs = 1220) {
    const id = vfxSeq++;
    activeVfx.push({ id, kind, idx });
    renderBoardSvg();
    schedule(() => {
      activeVfx = activeVfx.filter(v => v.id !== id);
      renderBoardSvg();
    }, durationMs);
  }

  function showChargeDeltaPop(text, isDown = false) {
    const box = $('g5-charge-box');
    const el = document.createElement('span');
    el.className = `g5-charge-delta ${isDown ? 'is-down' : ''}`;
    el.textContent = text;
    box.appendChild(el);
    setTimeout(() => el.remove(), 1020);
  }

  // ===== SNAPSHOT FOR UNDO (taken at the start of every player turn) =====
  function saveSnapshot() {
    history.push({
      board: new Int8Array(board),
      shieldedStones: new Map(shieldedStones),
      playerMoveOrder: [...playerMoveOrder],
      catSealOrigin,
      catSealTurns,
      protocolLockIdx,
      protocolLockTurns,
      bossCharge,
      bossSkillBag: [...bossSkillBag],
      bossNextSkill,
      lastBossSkillId,
      bossTargetStone: bossTargetStone ? { ...bossTargetStone } : null,
      goldenBarrier,
      lastMove,
      recentAiMoves: recentAiMoves.map(m => ({ ...m })),
      recentPlayerMoves: recentPlayerMoves.map(m => ({ ...m })),
      recentBossEffect: recentBossEffect ? { ...recentBossEffect } : null,
      round,
      moves,
      hand: [...hand],
      quizUsedThisTurn,
      turnsWithoutQuiz,
      doubleRemaining,
      doubleFirstIdx,
      mySkills,
      aiSkills,
    });
    if (history.length > 24) history.shift();
  }

  function canUndoLastRound() {
    return myTurn && !gameOver && history.length >= 2;
  }

  function restoreSnapshot(prev) {
    board = new Int8Array(prev.board);
    shieldedStones = new Map(prev.shieldedStones);
    playerMoveOrder = [...prev.playerMoveOrder];
    catSealOrigin = prev.catSealOrigin;
    catSealTurns = prev.catSealTurns;
    protocolLockIdx = prev.protocolLockIdx;
    protocolLockTurns = prev.protocolLockTurns;
    bossCharge = prev.bossCharge;
    bossSkillBag = [...prev.bossSkillBag];
    bossNextSkill = prev.bossNextSkill;
    lastBossSkillId = prev.lastBossSkillId;
    bossTargetStone = prev.bossTargetStone ? { ...prev.bossTargetStone } : null;
    goldenBarrier = prev.goldenBarrier;
    lastMove = prev.lastMove;
    recentAiMoves = prev.recentAiMoves ? prev.recentAiMoves.map(m => ({ ...m })) : [];
    recentPlayerMoves = prev.recentPlayerMoves ? prev.recentPlayerMoves.map(m => ({ ...m })) : [];
    recentBossEffect = prev.recentBossEffect ? { ...prev.recentBossEffect } : null;
    round = prev.round;
    moves = prev.moves;
    hand = prev.hand ? [...prev.hand] : hand;
    quizUsedThisTurn = Boolean(prev.quizUsedThisTurn);
    turnsWithoutQuiz = Number(prev.turnsWithoutQuiz) || 0;
    doubleRemaining = Number(prev.doubleRemaining) || 0;
    doubleFirstIdx = Number.isInteger(prev.doubleFirstIdx) ? prev.doubleFirstIdx : -1;
    mySkills = Number(prev.mySkills) || 0;
    aiSkills = Number(prev.aiSkills) || 0;
    myTurn = true;
    gameOver = false;
    lastResult = null;
    activeCardIdx = -1;
    previewIdx = -1;
    hoverIdx = -1;
    winLine = [];
    lastFilledOrb = -1;
    activeVfx = [];
    endOverlayReady = false;
    endOverlayVisible = false;
    clearEndPresentation();
    clearActionToast();
    const floatLayer = $('g5-float-layer');
    if (floatLayer) floatLayer.innerHTML = '';
    const cutin = $('g5-cutin');
    if (cutin) cutin.classList.remove('show');
  }

  function undoLastRound() {
    if (!canUndoLastRound()) return false;
    clearTimers();
    history.pop();
    restoreSnapshot(history[history.length - 1]);
    return true;
  }

  // ===== WIN & BOARD CHECKS =====
  function wouldMakeFiveOnArr(idx, who, bArr) {
    const x0 = gx(idx), y0 = gy(idx);
    for (const [dx, dy] of DIRS) {
      let cnt = 1;
      for (const s of [-1, 1]) {
        for (let k = 1; k < 5; k++) {
          const ni = at(x0 + dx * k * s, y0 + dy * k * s);
          if (ni < 0 || bArr[ni] !== who) break;
          cnt++;
        }
      }
      if (cnt >= 5) return true;
    }
    return false;
  }

  function checkWin(who) {
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== who) continue;
      const x0 = gx(i), y0 = gy(i);
      for (const [dx, dy] of DIRS) {
        const line = [i];
        for (let k = 1; k < 5; k++) {
          const ni = at(x0 + dx * k, y0 + dy * k);
          if (ni < 0 || board[ni] !== who) break;
          line.push(ni);
        }
        if (line.length >= 5) return line;
      }
    }
    return null;
  }

  function countStones(who) {
    let n = 0;
    for (let i = 0; i < CELLS; i++) if (board[i] === who) n++;
    return n;
  }

  function countLegalEmptyCells() {
    const blocked = getBlockedSet();
    let n = 0;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] === 0 && !blocked.has(i)) n++;
    }
    return n;
  }

  function isTooCloseToDoubleFirst(idx) {
    return doubleFirstIdx >= 0 && chebyshev(idx, doubleFirstIdx) < 2;
  }

  function getDoubleForbiddenEmptyNeighbors() {
    const out = [];
    if (doubleFirstIdx < 0) return out;
    const x0 = gx(doubleFirstIdx), y0 = gy(doubleFirstIdx);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const ni = at(x0 + dx, y0 + dy);
        if (ni >= 0 && board[ni] === 0) out.push(ni);
      }
    }
    return out;
  }

  function countLegalDoubleSecondCells() {
    const blocked = getBlockedSet();
    let n = 0;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== 0 || blocked.has(i)) continue;
      if (isTooCloseToDoubleFirst(i)) continue;
      n++;
    }
    return n;
  }

  function shouldShowDoubleBanMarks() {
    if (gameOver || doubleFirstIdx < 0) return false;
    if (myTurn && doubleRemaining === 1) return true;
    return !myTurn;
  }

  function doubleSecondHint() {
    return `⚡ 第 1 子已落 ${coordLabel(doubleFirstIdx)}！第 2 子不能紧挨第 1 子（避开红叉 8 格）`;
  }

  function countAnyEmptyCells() {
    let n = 0;
    for (let i = 0; i < CELLS; i++) if (board[i] === 0) n++;
    return n;
  }

  // ===== HIGH-STRENGTH 2-PLY TACTICAL GOMOKU AI ENGINE + SHALLOW VCF =====
  // Preserved intact from V4 and adapted cleanly to V5's 2x2 Cat Seal & 3GPP Protocol Lock!
  const _lineBuf = new Int8Array(11);
  const PAT_NONE = 0;
  const PAT_SLEEP2 = 1;
  const PAT_OPEN2 = 2;
  const PAT_SLEEP3 = 3;
  const PAT_OPEN3 = 4;
  const PAT_RUSH4 = 5;
  const PAT_OPEN4 = 6;
  const PAT_FIVE = 7;

  function analyzeAxis(x0, y0, dx, dy, who, bArr) {
    _lineBuf[5] = 1;
    for (let k = 1; k <= 5; k++) {
      const rp = at(x0 + dx * k, y0 + dy * k);
      if (rp < 0) _lineBuf[5 + k] = 2;
      else {
        const v = bArr[rp];
        _lineBuf[5 + k] = v === who ? 1 : (v === 0 ? 0 : 2);
      }
      const lp = at(x0 - dx * k, y0 - dy * k);
      if (lp < 0) _lineBuf[5 - k] = 2;
      else {
        const v = bArr[lp];
        _lineBuf[5 - k] = v === who ? 1 : (v === 0 ? 0 : 2);
      }
    }

    let l = 5, r = 5;
    while (l > 0 && _lineBuf[l - 1] === 1) l--;
    while (r < 10 && _lineBuf[r + 1] === 1) r++;
    if (r - l + 1 >= 5) return { pat: PAT_FIVE, winOff: 0 };

    let winCount = 0;
    let firstWinOff = 0;
    for (let p = 1; p <= 9; p++) {
      if (_lineBuf[p] !== 0) continue;
      _lineBuf[p] = 1;
      let a = 5, b = 5;
      while (a > 0 && _lineBuf[a - 1] === 1) a--;
      while (b < 10 && _lineBuf[b + 1] === 1) b++;
      _lineBuf[p] = 0;
      if (b - a + 1 >= 5) {
        winCount++;
        if (winCount === 1) firstWinOff = p - 5;
        if (winCount >= 2) return { pat: PAT_OPEN4, winOff: firstWinOff };
      }
    }
    if (winCount === 1) return { pat: PAT_RUSH4, winOff: firstWinOff };

    for (let p = 2; p <= 8; p++) {
      if (_lineBuf[p] !== 0) continue;
      _lineBuf[p] = 1;
      let a = 5, b = 5;
      while (a > 0 && _lineBuf[a - 1] === 1) a--;
      while (b < 10 && _lineBuf[b + 1] === 1) b++;
      const isOpenFour = (b - a + 1 === 4 && a > 0 && b < 10 && _lineBuf[a - 1] === 0 && _lineBuf[b + 1] === 0);
      _lineBuf[p] = 0;
      if (isOpenFour) return { pat: PAT_OPEN3, winOff: 0 };
    }

    for (let s = 1; s <= 5; s++) {
      let ones = 0, blocked = false;
      for (let j = s; j < s + 5; j++) {
        if (_lineBuf[j] === 2) { blocked = true; break; }
        if (_lineBuf[j] === 1) ones++;
      }
      if (!blocked && ones >= 3) return { pat: PAT_SLEEP3, winOff: 0 };
    }

    for (let s = 0; s <= 5; s++) {
      if (_lineBuf[s] !== 0 || _lineBuf[s + 5] !== 0) continue;
      let ones = 0, blocked = false;
      for (let j = s + 1; j < s + 5; j++) {
        if (_lineBuf[j] === 2) { blocked = true; break; }
        if (_lineBuf[j] === 1) ones++;
      }
      if (!blocked && ones >= 2) return { pat: PAT_OPEN2, winOff: 0 };
    }

    for (let s = 1; s <= 5; s++) {
      let ones = 0, blocked = false;
      for (let j = s; j < s + 5; j++) {
        if (_lineBuf[j] === 2) { blocked = true; break; }
        if (_lineBuf[j] === 1) ones++;
      }
      if (!blocked && ones >= 2) return { pat: PAT_SLEEP2, winOff: 0 };
    }

    return { pat: PAT_NONE, winOff: 0 };
  }

  function evalMoveDetailed(idx, who, bArr) {
    const x0 = gx(idx), y0 = gy(idx);
    let five = 0, open4 = 0, rush4 = 0, open3 = 0, sleep3 = 0, open2 = 0, sleep2 = 0;
    let rush4WinIdx = -1;

    for (let d = 0; d < 4; d++) {
      const dx = DIRS[d][0], dy = DIRS[d][1];
      const res = analyzeAxis(x0, y0, dx, dy, who, bArr);
      switch (res.pat) {
        case PAT_FIVE: five++; break;
        case PAT_OPEN4: open4++; break;
        case PAT_RUSH4:
          rush4++;
          if (rush4WinIdx < 0) rush4WinIdx = at(x0 + dx * res.winOff, y0 + dy * res.winOff);
          break;
        case PAT_OPEN3: open3++; break;
        case PAT_SLEEP3: sleep3++; break;
        case PAT_OPEN2: open2++; break;
        case PAT_SLEEP2: sleep2++; break;
        default: break;
      }
    }

    let score = 0;
    if (five >= 1) {
      score = 1000000;
    } else if (open4 >= 1) {
      score = 180000 + rush4 * 8000 + open3 * 4000;
    } else if (rush4 >= 2 || (rush4 >= 1 && open3 >= 1)) {
      score = 140000 + rush4 * 6000 + open3 * 4000;
    } else if (rush4 === 1) {
      score = 45000 + sleep3 * 2800 + (open2 >= 2 ? 2600 : open2 * 800) + sleep2 * 180;
    } else if (open3 >= 2) {
      score = 42000 + (open3 - 2) * 8000 + sleep3 * 2800 + open2 * 800;
    } else if (open3 === 1) {
      score = 12000 + sleep3 * 2800 + (open2 >= 2 ? 2600 : open2 * 800) + sleep2 * 180;
    } else {
      score = sleep3 * 2800
        + (open2 >= 2 ? 2600 + (open2 - 2) * 800 : open2 * 800)
        + sleep2 * 180;
      if (sleep3 >= 2) score += 2000;
    }

    const centerDist = Math.abs(x0 - 6) + Math.abs(y0 - 6);
    score += Math.max(0, 24 - centerDist * 2);

    return { score, five, open4, rush4, open3, sleep3, open2, sleep2, rush4WinIdx };
  }

  function getAiCandidates(view, blocked, radius = 2) {
    const cands = new Set();
    let hasAny = false;
    for (let i = 0; i < CELLS; i++) {
      if (view[i] === 0) continue;
      hasAny = true;
      const x0 = gx(i), y0 = gy(i);
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const ni = at(x0 + dx, y0 + dy);
          if (ni >= 0 && view[ni] === 0 && !blocked.has(ni)) cands.add(ni);
        }
      }
    }
    if (!hasAny) {
      if (!blocked.has(6 * N + 6)) cands.add(6 * N + 6);
      else {
        for (let i = 0; i < CELLS; i++) if (!blocked.has(i)) { cands.add(i); break; }
      }
    }
    if (!cands.size) {
      for (let i = 0; i < CELLS; i++) if (view[i] === 0 && !blocked.has(i)) cands.add(i);
    }
    return [...cands];
  }

  function findVcfMove(view, who, blocked, maxDepth, budget) {
    if (maxDepth <= 0 || budget.nodes <= 0) return -1;
    const opp = who === 2 ? 1 : 2;
    const cands = getAiCandidates(view, blocked, 2);
    const forcing = [];

    let oppHasFive = false;
    for (let i = 0; i < cands.length; i++) {
      const idx = cands[i];
      if (wouldMakeFiveOnArr(idx, who, view)) return idx;
      if (!oppHasFive && wouldMakeFiveOnArr(idx, opp, view)) oppHasFive = true;
    }
    if (oppHasFive) return -1;

    for (let i = 0; i < cands.length; i++) {
      const idx = cands[i];
      const det = evalMoveDetailed(idx, who, view);
      if (det.open4 >= 1 || det.rush4 >= 2) return idx;
      if (det.rush4 === 1 && det.rush4WinIdx >= 0 && view[det.rush4WinIdx] === 0) {
        forcing.push({ idx, winIdx: det.rush4WinIdx, prio: det.score });
      }
    }

    if (maxDepth <= 1 || !forcing.length) return -1;
    forcing.sort((a, b) => b.prio - a.prio);
    const limit = Math.min(forcing.length, 5);

    for (let k = 0; k < limit; k++) {
      if (budget.nodes <= 0) break;
      budget.nodes--;
      const { idx, winIdx } = forcing[k];
      view[idx] = who;
      if (blocked.has(winIdx)) {
        view[idx] = 0;
        return idx;
      }
      if (!wouldMakeFiveOnArr(winIdx, opp, view)) {
        view[winIdx] = opp;
        const nextWin = findVcfMove(view, who, blocked, maxDepth - 2, budget);
        view[winIdx] = 0;
        if (nextWin >= 0) {
          view[idx] = 0;
          return idx;
        }
      }
      view[idx] = 0;
    }
    return -1;
  }

  function pickStrongAiMove(opts = {}) {
    const { forbidInstantWin = false, excludeIdx = -1, forbidNearIdx = -1 } = opts;
    const view = new Int8Array(board);
    const blocked = getBlockedSet();
    if (excludeIdx >= 0) blocked.add(excludeIdx);
    if (forbidNearIdx >= 0) {
      const nx = gx(forbidNearIdx), ny = gy(forbidNearIdx);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ni = at(nx + dx, ny + dy);
          if (ni >= 0) blocked.add(ni);
        }
      }
    }
    let cands = getAiCandidates(view, blocked, 2);
    if (!cands.length) return -1;

    if (forbidInstantWin) {
      const nonWin = cands.filter(i => !wouldMakeFiveOnArr(i, 2, view));
      if (nonWin.length) cands = nonWin;
    }

    const scored = [];
    let bestBlockFive = -1, bestBlockFiveAtk = -1;
    let bestAtk = -1, maxAtkScore = -1;

    for (let k = 0; k < cands.length; k++) {
      const i = cands[k];
      const atk = evalMoveDetailed(i, 2, view);
      if (!forbidInstantWin && atk.five >= 1) return i;
      const def = evalMoveDetailed(i, 1, view);
      if (def.five >= 1 && atk.score > bestBlockFiveAtk) {
        bestBlockFiveAtk = atk.score;
        bestBlockFive = i;
      }
      if (atk.score > maxAtkScore) { maxAtkScore = atk.score; bestAtk = i; }
      scored.push({ i, atk, def, base: atk.score * 1.16 + def.score * 1.08 });
    }

    if (bestBlockFive >= 0) return bestBlockFive;

    if (!forbidInstantWin) {
      if (maxAtkScore >= 180000) return bestAtk;
      const vcfMove = findVcfMove(view, 2, blocked, 5, { nodes: 48 });
      if (vcfMove >= 0) return vcfMove;
    }

    scored.sort((a, b) => b.base - a.base);
    const pickedMap = new Map();
    for (const s of scored.slice(0, 10)) pickedMap.set(s.i, s);
    const byDef = [...scored].sort((a, b) => b.def.score - a.def.score);
    for (const s of byDef.slice(0, 4)) if (pickedMap.size < 14) pickedMap.set(s.i, s);
    const byAtk = [...scored].sort((a, b) => b.atk.score - a.atk.score);
    for (const s of byAtk.slice(0, 4)) if (pickedMap.size < 14) pickedMap.set(s.i, s);
    const top = [...pickedMap.values()];

    let bestMove = top[0].i;
    let bestNet = -Infinity;

    for (let t = 0; t < top.length; t++) {
      const cand = top[t];
      view[cand.i] = 2;

      let worstReply = 0;
      let bestWhiteFollow = 0;
      const replies = getAiCandidates(view, blocked, 2);

      const forcedIdx = (cand.atk.rush4 >= 1 && cand.atk.rush4WinIdx >= 0 && view[cand.atk.rush4WinIdx] === 0 && !blocked.has(cand.atk.rush4WinIdx))
        ? cand.atk.rush4WinIdx
        : -1;

      if (forcedIdx >= 0) {
        let playerCanWinNow = false;
        for (let r = 0; r < replies.length; r++) {
          if (wouldMakeFiveOnArr(replies[r], 1, view)) { playerCanWinNow = true; break; }
        }
        if (playerCanWinNow) {
          worstReply = 1000000;
        } else {
          worstReply = evalMoveDetailed(forcedIdx, 1, view).score;
          view[forcedIdx] = 1;
          const followCands = getAiCandidates(view, blocked, 2);
          for (let f = 0; f < followCands.length; f++) {
            const fi = followCands[f];
            if (forbidInstantWin && wouldMakeFiveOnArr(fi, 2, view)) continue;
            const wDet = evalMoveDetailed(fi, 2, view);
            if (wDet.score > bestWhiteFollow) bestWhiteFollow = wDet.score;
            if (bestWhiteFollow >= 180000) break;
          }
          view[forcedIdx] = 0;
        }
      } else {
        let blackMultiThreats = 0;
        for (let r = 0; r < replies.length; r++) {
          const pDet = evalMoveDetailed(replies[r], 1, view);
          if (pDet.score > worstReply) worstReply = pDet.score;
          if (pDet.score >= 42000) blackMultiThreats++;
          if (worstReply >= 1000000) break;
        }
        if (blackMultiThreats >= 2 && worstReply < 140000) {
          worstReply = Math.max(worstReply, 95000);
        }
        if (worstReply < 140000) {
          const wCands = getAiCandidates(view, blocked, 1);
          for (let f = 0; f < wCands.length; f++) {
            const wDet = evalMoveDetailed(wCands[f], 2, view);
            if (wDet.score > bestWhiteFollow) bestWhiteFollow = wDet.score;
            if (bestWhiteFollow >= 180000) break;
          }
        }
      }

      view[cand.i] = 0;

      let net = cand.atk.score * 1.18 + cand.def.score * 0.96;
      if (worstReply >= 1000000) net -= 1200000;
      else if (worstReply >= 180000) net -= 340000;
      else if (worstReply >= 140000) net -= 260000;
      else if (worstReply >= 45000) net -= 72000;
      else if (worstReply >= 42000) net -= 88000;
      else if (worstReply >= 12000) net -= 22000;
      else net -= worstReply * 0.75;

      if (worstReply < 140000) {
        if (bestWhiteFollow >= 180000) net += 36000;
        else if (bestWhiteFollow >= 140000) net += 30000;
        else if (bestWhiteFollow >= 42000) net += 15000;
        else net += bestWhiteFollow * 0.22;
      }

      if (cand.atk.score >= 140000 && worstReply < 180000) net += 90000;
      else if (cand.atk.score >= 42000 && worstReply < 45000) net += 28000;

      net += Math.random() * 6;
      if (net > bestNet) {
        bestNet = net;
        bestMove = cand.i;
      }
    }

    return bestMove;
  }

  // ===== BOSS SKILL TARGET FINDERS =====
  function findDangerousPlayerBlackStone(forbidWhiteInstantFive = false) {
    const view = new Int8Array(board);
    let best = -1, bestScore = -1;
    let fallback = -1, fallbackScore = -1;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== 1 || shieldedStones.has(i)) continue;
      view[i] = 0;
      const pThreat = evalMoveDetailed(i, 1, view).score;
      const wGain = evalMoveDetailed(i, 2, view).score;
      view[i] = 1;
      const total = pThreat * 1.25 + wGain * 0.35;
      if (total > fallbackScore) { fallbackScore = total; fallback = i; }
      if (forbidWhiteInstantFive && wouldMakeFiveOnArr(i, 2, view)) continue;
      if (total > bestScore) { bestScore = total; best = i; }
    }
    return best >= 0 ? best : fallback;
  }

  function findLastUnshieldedPlayerStone() {
    for (let k = playerMoveOrder.length - 1; k >= 0; k--) {
      const idx = playerMoveOrder[k];
      if (board[idx] === 1 && !shieldedStones.has(idx)) return idx;
    }
    return findDangerousPlayerBlackStone(false);
  }

  function findBestCat2x2Origin() {
    const view = new Int8Array(board);
    let bestOrigin = at(5, 5);
    let bestScore = -Infinity;
    for (let oy = 0; oy <= N - 2; oy++) {
      for (let ox = 0; ox <= N - 2; ox++) {
        let s = 0;
        let empties = 0;
        for (let dy = 0; dy <= 1; dy++) {
          for (let dx = 0; dx <= 1; dx++) {
            const ni = at(ox + dx, oy + dy);
            if (view[ni] === 0) {
              empties++;
              const pDet = evalMoveDetailed(ni, 1, view);
              const wDet = evalMoveDetailed(ni, 2, view);
              // Prioritize sealing empty intersections where player wants to extend!
              s += Math.min(pDet.score, 50000) * 0.14 - Math.min(wDet.score, 40000) * 0.06;
            } else if (view[ni] === 1) {
              s += 420;
            } else {
              s -= 260;
            }
          }
        }
        if (empties === 0) continue; // Ensure the 2x2 seal actually blocks playable intersections
        const dist = Math.abs(ox + 0.5 - 6) + Math.abs(oy + 0.5 - 6);
        s += Math.max(0, 60 - dist * 5);
        if (s > bestScore) { bestScore = s; bestOrigin = at(ox, oy); }
      }
    }
    return bestOrigin;
  }

  function findBest3gppLockCell() {
    const view = new Int8Array(board);
    const blocked = getBlockedSet();
    const cands = getAiCandidates(view, blocked, 2);
    if (!cands.length) return -1;
    let best = cands[0], bestS = -1;
    for (const i of cands) {
      const pDet = evalMoveDetailed(i, 1, view);
      const wDet = evalMoveDetailed(i, 2, view);
      // Lock the single most valuable hotspot intersection for the player!
      const s = pDet.score * 1.3 + wDet.score * 0.25;
      if (s > bestS) { bestS = s; best = i; }
    }
    return best;
  }

  function isBossSkillEligible(sk) {
    const unshieldedBlacks = (() => {
      let c = 0;
      for (let i = 0; i < CELLS; i++) if (board[i] === 1 && !shieldedStones.has(i)) c++;
      return c;
    })();
    if (sk.id === 'convert') return unshieldedBlacks >= 1;
    if (sk.id === 'whistle') return unshieldedBlacks >= 1;
    if (sk.id === 'tornado') return unshieldedBlacks >= 2;
    if (sk.id === 'cat') return catSealTurns <= 0;
    if (sk.id === 'lock3gpp') return protocolLockTurns <= 0 && countLegalEmptyCells() >= 2;
    if (sk.id === 'double') return countLegalEmptyCells() >= 2;
    return true;
  }

  function isTargetingBossSkill(sk) {
    return Boolean(sk && (sk.id === 'convert' || sk.id === 'tornado'));
  }

  function syncBossTargetStone(forceRecompute = false) {
    if (gameOver || bossCharge < 2 || !isTargetingBossSkill(bossNextSkill)) {
      bossTargetStone = null;
      return null;
    }
    if (
      !forceRecompute &&
      bossTargetStone &&
      bossTargetStone.skillId === bossNextSkill.id &&
      bossTargetStone.idx >= 0 &&
      board[bossTargetStone.idx] === 1
    ) {
      return bossTargetStone;
    }
    const targetIdx = findDangerousPlayerBlackStone(bossNextSkill.id === 'convert');
    if (targetIdx >= 0) {
      bossTargetStone = {
        r: gy(targetIdx),
        c: gx(targetIdx),
        idx: targetIdx,
        skillId: bossNextSkill.id,
      };
    } else {
      bossTargetStone = null;
    }
    return bossTargetStone;
  }

  function rollNextBossSkill(requireEligible = false) {
    if (!bossSkillBag.length) {
      bossSkillBag = [...BOSS_SKILLS].sort(() => Math.random() - 0.5);
    }
    let idx = bossSkillBag.findIndex(sk => sk.id !== lastBossSkillId && (!requireEligible || isBossSkillEligible(sk)));
    if (idx < 0) idx = bossSkillBag.findIndex(sk => !requireEligible || isBossSkillEligible(sk));
    if (idx >= 0) {
      const [chosen] = bossSkillBag.splice(idx, 1);
      bossNextSkill = chosen;
      syncBossTargetStone(true);
      return chosen;
    }
    const eligible = BOSS_SKILLS.filter(sk => sk.id !== lastBossSkillId && isBossSkillEligible(sk));
    bossNextSkill = eligible.length ? eligible[Math.floor(Math.random() * eligible.length)] : BOSS_SKILLS[1];
    syncBossTargetStone(true);
    return bossNextSkill;
  }

  function addBossCharge(delta, reasonText = '') {
    if (delta === 0) return;
    const prev = bossCharge;
    bossCharge = Math.max(0, Math.min(BOSS_MAX_CHARGE, bossCharge + delta));
    const actual = bossCharge - prev;
    if (actual > 0) {
      lastFilledOrb = bossCharge - 1;
      SFX.chargeUp(bossCharge);
      showChargeDeltaPop(`+${actual}⚡ 蓄力`, false);
      const hasDefendedTarget = Boolean(
        goldenBarrier ||
        (bossTargetStone && bossTargetStone.idx >= 0 && board[bossTargetStone.idx] === 1 && shieldedStones.has(bossTargetStone.idx))
      );
      if (bossCharge >= 2 && !hasDefendedTarget && !isBossSkillEligible(bossNextSkill)) {
        rollNextBossSkill(true);
      } else {
        syncBossTargetStone(false);
      }
      if (bossCharge >= 2) SFX.warn();
    } else if (actual < 0) {
      lastFilledOrb = -1;
      showChargeDeltaPop(`${actual}⚡ 破招`, true);
      syncBossTargetStone(false);
    } else {
      syncBossTargetStone(false);
    }
    if (reasonText) setStatus(reasonText);
    schedule(() => { lastFilledOrb = -1; renderBossPanel(); }, 460);
  }

  // ===== PLAYER SKILL VALIDATION =====
  function getActiveSkill() {
    return activeCardIdx >= 0 ? hand[activeCardIdx] : null;
  }

  function isPlayerSkillUsable(sk) {
    if (!myTurn || gameOver) return false;
    if (sk.id === 'convert' || sk.id === 'blast') return countStones(2) > 0;
    if (sk.id === 'undo') return history.length >= 2;
    if (sk.id === 'double') return doubleRemaining === 0;
    if (sk.id === 'interrupt') return bossCharge > 0;
    if (sk.id === 'ssr_supreme') return bossCharge > 0 || doubleRemaining === 0;
    return true;
  }

  function validateCellAction(idx) {
    if (idx < 0 || idx >= CELLS) return { ok: false, reason: '请点击棋盘交叉点。' };
    const sk = getActiveSkill();

    if (!sk) {
      const seal = isCellSealed(idx);
      if (seal === 'cat') return { ok: false, reason: `🐱 8.7kg 蓝猫镇盘中！这 2×2 共 4 格剩 ${catSealTurns} 回合不可落子。` };
      if (seal === '3gpp') return { ok: false, reason: `🔒 3GPP 协议封锁中！${coordLabel(idx)} 剩 ${protocolLockTurns} 回合不可落子。` };
      if (board[idx] !== 0) return { ok: false, reason: '该交叉点已有棋子，请选择空白交叉点。' };
      if (doubleRemaining === 1 && isTooCloseToDoubleFirst(idx)) {
        return { ok: false, reason: `⚡ 第 2 子不能紧挨第 1 子！请避开 ${coordLabel(doubleFirstIdx)} 周围红叉 8 格。` };
      }
      return { ok: true, label: doubleRemaining === 1 ? '落下第2子' : '落黑子' };
    }

    if (sk.mode === 'enemy') {
      if (board[idx] !== 2) return { ok: false, reason: `【${sk.name}】请选择棋盘上高亮的阿蓝白子！` };
      return { ok: true, label: sk.id === 'convert' ? '白变黑' : '震飞白子' };
    }

    if (sk.mode === 'shield') {
      if (board[idx] !== 1) return { ok: false, reason: '【🛡️ 金身护盾】请选择棋盘上你的任意 1 颗黑子！' };
      return { ok: true, label: '套上金身盾' };
    }

    return { ok: false, reason: '' };
  }

  // ===== RENDERING =====
  function renderBoardSvg() {
    const sk = getActiveSkill();
    const zones = [];
    const stones = [];
    const badges = [];
    const vfxParts = [];
    const prev = [];

    // 1. Active 2x2 Blue Cat Pawprint Seal (4 intersections!)
    if (catSealOrigin >= 0 && catSealTurns > 0) {
      const ox = gx(catSealOrigin), oy = gy(catSealOrigin);
      const x0 = ox * 100 + 8;
      const y0 = oy * 100 + 8;
      const w = 200 - 16, h = 200 - 16;
      zones.push(`
        <rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="24"
          fill="rgba(220, 38, 38, 0.2)" stroke="#dc2626" stroke-width="6.5" stroke-dasharray="16 9" />
      `);
      for (const ci of getCatSealCells()) {
        const cx = 50 + gx(ci) * 100, cy = 50 + gy(ci) * 100;
        zones.push(`
          <circle cx="${cx}" cy="${cy}" r="34" fill="rgba(254, 202, 202, 0.55)" stroke="#ef4444" stroke-width="3.5" />
          <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="38" opacity="0.88">🐾</text>
        `);
      }
      const badgeW = 292, badgeH = 44;
      const bx = Math.max(14, Math.min(1300 - badgeW - 14, x0 + w / 2 - badgeW / 2));
      const by = y0 >= badgeH + 14 ? (y0 - badgeH - 6) : Math.min(1300 - badgeH - 12, y0 + h + 8);
      badges.push(`
        <g>
          <rect x="${bx}" y="${by}" width="${badgeW}" height="${badgeH}" rx="13"
            fill="rgba(127, 29, 29, 0.94)" stroke="#fde047" stroke-width="3" />
          <text x="${bx + badgeW / 2}" y="${by + 29}" text-anchor="middle" font-size="20" font-weight="900" fill="#fef08a">🐱 蓝猫镇盘4格 · 剩${catSealTurns}回合</text>
        </g>
      `);
    }

    // 2. Active 3GPP Protocol Lock (single highest-value intersection!)
    if (protocolLockIdx >= 0 && protocolLockTurns > 0) {
      const cx = 50 + gx(protocolLockIdx) * 100, cy = 50 + gy(protocolLockIdx) * 100;
      zones.push(`
        <circle cx="${cx}" cy="${cy}" r="44" fill="rgba(220, 38, 38, 0.24)" stroke="#dc2626" stroke-width="6" stroke-dasharray="12 7" />
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="40">🔒</text>
      `);
      const badgeW = 216, badgeH = 38;
      const bx = Math.max(12, Math.min(1300 - badgeW - 12, cx - badgeW / 2));
      const by = cy >= 110 ? (cy - 88) : (cy + 52);
      badges.push(`
        <g>
          <rect x="${bx}" y="${by}" width="${badgeW}" height="${badgeH}" rx="11"
            fill="rgba(153, 27, 27, 0.94)" stroke="#fde047" stroke-width="2.6" />
          <text x="${bx + badgeW / 2}" y="${by + 25}" text-anchor="middle" font-size="18.5" font-weight="900" fill="#fef08a">🔒 3GPP封锁·剩${protocolLockTurns}回合</text>
        </g>
      `);
    }

    // 2.5 Persistent faint boss-effect crater (when Alan removed a black stone via Tornado / Whistle)
    if (recentBossEffect && recentBossEffect.kind === 'removed' && recentBossEffect.idx >= 0 && board[recentBossEffect.idx] === 0) {
      const cx = 50 + gx(recentBossEffect.idx) * 100;
      const cy = 50 + gy(recentBossEffect.idx) * 100;
      zones.push(`
        <circle class="g5-crater-pulse" cx="${cx}" cy="${cy}" r="39"
          fill="rgba(220, 38, 38, 0.14)" stroke="#ef4444" stroke-width="5.5" stroke-dasharray="12 8" />
        <line x1="${cx - 16}" y1="${cy - 16}" x2="${cx + 16}" y2="${cy + 16}" stroke="#dc2626" stroke-width="5" stroke-linecap="round" opacity="0.72" />
        <line x1="${cx + 16}" y1="${cy - 16}" x2="${cx - 16}" y2="${cy + 16}" stroke="#dc2626" stroke-width="5" stroke-linecap="round" opacity="0.72" />
      `);
      const tagText = recentBossEffect.tag || '已移除!';
      const pillW = 148, pillH = 34;
      const bx = Math.max(12, Math.min(1300 - pillW - 12, cx - pillW / 2));
      const by = cy >= 115 ? (cy - 78) : (cy + 46);
      badges.push(`
        <g>
          <rect x="${bx}" y="${by}" width="${pillW}" height="${pillH}" rx="10"
            fill="rgba(153, 27, 27, 0.92)" stroke="#fca5a5" stroke-width="2.5" />
          <text x="${bx + pillW / 2}" y="${by + 23}" text-anchor="middle" font-size="18" font-weight="900" fill="#fef08a">${escapeHtml(tagText)}</text>
        </g>
      `);
    }

    // 2.55 Double-drop ban marks: 8 neighboring empties around stone #1 cannot receive stone #2
    if (shouldShowDoubleBanMarks()) {
      for (const ni of getDoubleForbiddenEmptyNeighbors()) {
        const cx = 50 + gx(ni) * 100, cy = 50 + gy(ni) * 100;
        zones.push(`
          <circle cx="${cx}" cy="${cy}" r="32" fill="rgba(254, 202, 202, 0.42)" stroke="#ef4444" stroke-width="3.2" />
          <line x1="${cx - 13}" y1="${cy - 13}" x2="${cx + 13}" y2="${cy + 13}" stroke="#dc2626" stroke-width="5.2" stroke-linecap="round" />
          <line x1="${cx + 13}" y1="${cy - 13}" x2="${cx - 13}" y2="${cy + 13}" stroke="#dc2626" stroke-width="5.2" stroke-linecap="round" />
        `);
      }
    }

    // 2.6 Subtle dual-drop connector trail so eyes effortlessly link Stone #1 -> Stone #2
    const activeAiDouble = recentAiMoves.filter(m => m.isDouble && m.idx >= 0 && board[m.idx] === 2);
    if (activeAiDouble.length === 2) {
      const x1 = 50 + gx(activeAiDouble[0].idx) * 100, y1 = 50 + gy(activeAiDouble[0].idx) * 100;
      const x2 = 50 + gx(activeAiDouble[1].idx) * 100, y2 = 50 + gy(activeAiDouble[1].idx) * 100;
      zones.push(`
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
          stroke="#dc2626" stroke-width="7" stroke-dasharray="14 10" stroke-linecap="round" opacity="0.45" />
      `);
    }
    const activePlayerDouble = recentPlayerMoves.filter(m => m.isDouble && m.idx >= 0 && board[m.idx] === 1);
    if (activePlayerDouble.length === 2 && activeAiDouble.length === 0) {
      const x1 = 50 + gx(activePlayerDouble[0].idx) * 100, y1 = 50 + gy(activePlayerDouble[0].idx) * 100;
      const x2 = 50 + gx(activePlayerDouble[1].idx) * 100, y2 = 50 + gy(activePlayerDouble[1].idx) * 100;
      zones.push(`
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
          stroke="#f59e0b" stroke-width="6.5" stroke-dasharray="14 10" stroke-linecap="round" opacity="0.5" />
      `);
    }

    // 3. Targetable stone highlights when player activates a targeted skill
    if (sk && sk.mode === 'enemy') {
      for (let i = 0; i < CELLS; i++) {
        if (board[i] !== 2) continue;
        const cx = 50 + gx(i) * 100, cy = 50 + gy(i) * 100;
        zones.push(`<circle cx="${cx}" cy="${cy}" r="48" fill="rgba(245, 158, 11, 0.24)" stroke="#d97706" stroke-width="6.5" stroke-dasharray="12 7" />`);
      }
    } else if (sk && sk.mode === 'shield') {
      for (let i = 0; i < CELLS; i++) {
        if (board[i] !== 1) continue;
        const cx = 50 + gx(i) * 100, cy = 50 + gy(i) * 100;
        zones.push(`<circle cx="${cx}" cy="${cy}" r="48" fill="rgba(16, 185, 129, 0.22)" stroke="#059669" stroke-width="6.5" stroke-dasharray="12 7" />`);
      }
    }

    // 4. Winning 5-in-a-Row Connecting Beam (gold on win, crimson on lose)
    if (winLine.length >= 5) {
      const first = winLine[0], last = winLine[winLine.length - 1];
      const x1 = 50 + gx(first) * 100, y1 = 50 + gy(first) * 100;
      const x2 = 50 + gx(last) * 100, y2 = 50 + gy(last) * 100;
      const loseBeam = lastResult === 'lose';
      const beam = loseBeam ? '#dc2626' : '#ffce19';
      const core = loseBeam ? '#fecaca' : '#ffffff';
      zones.push(`
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${beam}" stroke-width="20" stroke-linecap="round" opacity="0.5" />
        <line class="g5-win-beam" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${core}" stroke-width="7" stroke-linecap="round" opacity="0.95" />
      `);
    }

    // 5. Stones Layer (dead-center on 50 + k*100 intersections!)
    const winSet = new Set(winLine);
    const aiDoubleStepMap = new Map();
    for (const m of activeAiDouble) aiDoubleStepMap.set(m.idx, m.stepNo);
    const playerDoubleStepMap = new Map();
    if (activeAiDouble.length === 0) {
      for (const m of activePlayerDouble) playerDoubleStepMap.set(m.idx, m.stepNo);
    }
    const flippedIdx = recentBossEffect && recentBossEffect.kind === 'flipped' && board[recentBossEffect.idx] === 2
      ? recentBossEffect.idx
      : -1;

    for (let i = 0; i < CELLS; i++) {
      if (board[i] === 0) continue;
      const cx = 50 + gx(i) * 100, cy = 50 + gy(i) * 100;
      const isWhite = board[i] === 2;
      const isWin = winSet.has(i);
      const isShielded = !isWhite && shieldedStones.has(i);
      const aiStep = isWhite ? (aiDoubleStepMap.get(i) || 0) : 0;
      const playerStep = !isWhite ? (playerDoubleStepMap.get(i) || 0) : 0;
      const isFlipped = isWhite && i === flippedIdx;

      const winRing = isWin
        ? `<circle class="g5-win-pulse" cx="${cx}" cy="${cy}" r="50" fill="${lastResult === 'lose' ? 'rgba(220, 38, 38, 0.28)' : 'rgba(255, 206, 25, 0.28)'}" stroke="${lastResult === 'lose' ? '#dc2626' : '#ffce19'}" stroke-width="9" />`
        : '';
      const shieldRing = isShielded
        ? `<circle class="g5-shield-halo" cx="${cx}" cy="${cy}" r="49" fill="rgba(250, 204, 21, 0.18)" stroke="#f59e0b" stroke-width="7" />`
        : '';
      const aiDoubleRing = aiStep
        ? `<circle class="g5-double-ai-halo" cx="${cx}" cy="${cy}" r="50" fill="rgba(239, 68, 68, 0.22)" stroke="#dc2626" stroke-width="7.5" />
           <circle cx="${cx}" cy="${cy}" r="45" fill="none" stroke="#fde047" stroke-width="3.5" />`
        : '';
      const playerDoubleRing = playerStep
        ? `<circle class="g5-double-player-halo" cx="${cx}" cy="${cy}" r="49" fill="rgba(255, 206, 25, 0.2)" stroke="#ffce19" stroke-width="7" />`
        : '';
      const flippedRing = isFlipped
        ? `<circle class="g5-flip-halo" cx="${cx}" cy="${cy}" r="50" fill="rgba(220, 38, 38, 0.16)" stroke="#dc2626" stroke-width="6.5" stroke-dasharray="14 8" />`
        : '';

      let centerBadge = '';
      if (aiStep) {
        centerBadge = `
          <circle cx="${cx}" cy="${cy}" r="24" fill="#dc2626" stroke="#fef08a" stroke-width="4" />
          <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="33" font-weight="900" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif">${aiStep}</text>
        `;
      } else if (playerStep) {
        centerBadge = `
          <circle cx="${cx}" cy="${cy}" r="23" fill="#ffce19" stroke="#092541" stroke-width="3.5" />
          <text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="31" font-weight="900" fill="#092541" font-family="system-ui,-apple-system,sans-serif">${playerStep}</text>
        `;
      } else if (isFlipped) {
        centerBadge = `<text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="30">🔄</text>`;
      } else if (i === lastMove) {
        centerBadge = `<circle cx="${cx}" cy="${cy}" r="11" fill="${isWhite ? '#dc2626' : '#ffce19'}" stroke="#ffffff" stroke-width="2.5" />`;
      }

      const shieldBadge = isShielded
        ? `<text x="${cx + 28}" y="${cy - 22}" text-anchor="middle" font-size="30">🛡️</text>`
        : '';
      stones.push(`
        <g>
          ${winRing}${shieldRing}${aiDoubleRing}${playerDoubleRing}${flippedRing}
          <circle cx="${cx}" cy="${cy}" r="42"
            fill="url(#${isWhite ? 'g5-grad-white' : 'g5-grad-black'})"
            stroke="${isWhite ? '#7c6a52' : '#0f1b1e'}" stroke-width="3"
            filter="url(#g5-stone-shadow)" />
          ${centerBadge}${shieldBadge}
        </g>
      `);

      // Persistent "已变白!" badge right next to flipped stone until player's next move
      if (isFlipped) {
        const pillW = 148, pillH = 34;
        const bx = Math.max(12, Math.min(1300 - pillW - 12, cx - pillW / 2));
        const by = cy >= 115 ? (cy - 82) : (cy + 48);
        badges.push(`
          <g>
            <rect x="${bx}" y="${by}" width="${pillW}" height="${pillH}" rx="10"
              fill="rgba(153, 27, 27, 0.94)" stroke="#fde047" stroke-width="2.6" />
            <text x="${bx + pillW / 2}" y="${by + 23}" text-anchor="middle" font-size="18" font-weight="900" fill="#fef08a">🔄 已变白!</text>
          </g>
        `);
      }
    }

    // 5.5 Alan 1-Turn Early Target Lock Crosshair + 🎯瞄准 Badge (at 2/3+ charge for 反客为主 / 飞沙走石!)
    if (
      !gameOver &&
      bossCharge >= 2 &&
      bossTargetStone &&
      bossTargetStone.idx >= 0 &&
      board[bossTargetStone.idx] === 1 &&
      isTargetingBossSkill(bossNextSkill)
    ) {
      const tIdx = bossTargetStone.idx;
      const cx = 50 + gx(tIdx) * 100;
      const cy = 50 + gy(tIdx) * 100;
      const isDefended = shieldedStones.has(tIdx) || goldenBarrier;

      if (!isDefended) {
        zones.push(`
          <circle class="g5-target-ring" cx="${cx}" cy="${cy}" r="53"
            fill="rgba(220, 38, 38, 0.26)" stroke="#dc2626" stroke-width="7.5" />
        `);
        badges.push(`
          <g class="g5-target-cross">
            <circle cx="${cx}" cy="${cy}" r="47" fill="none" stroke="#ef4444" stroke-width="5.5" stroke-dasharray="15 9" />
            <line x1="${cx}" y1="${cy - 64}" x2="${cx}" y2="${cy - 42}" stroke="#fef08a" stroke-width="9" stroke-linecap="round" />
            <line x1="${cx}" y1="${cy - 64}" x2="${cx}" y2="${cy - 42}" stroke="#dc2626" stroke-width="5.5" stroke-linecap="round" />
            <line x1="${cx}" y1="${cy + 42}" x2="${cx}" y2="${cy + 64}" stroke="#fef08a" stroke-width="9" stroke-linecap="round" />
            <line x1="${cx}" y1="${cy + 42}" x2="${cx}" y2="${cy + 64}" stroke="#dc2626" stroke-width="5.5" stroke-linecap="round" />
            <line x1="${cx - 64}" y1="${cy}" x2="${cx - 42}" y2="${cy}" stroke="#fef08a" stroke-width="9" stroke-linecap="round" />
            <line x1="${cx - 64}" y1="${cy}" x2="${cx - 42}" y2="${cy}" stroke="#dc2626" stroke-width="5.5" stroke-linecap="round" />
            <line x1="${cx + 42}" y1="${cy}" x2="${cx + 64}" y2="${cy}" stroke="#fef08a" stroke-width="9" stroke-linecap="round" />
            <line x1="${cx + 42}" y1="${cy}" x2="${cx + 64}" y2="${cy}" stroke="#dc2626" stroke-width="5.5" stroke-linecap="round" />
          </g>
        `);
        const pillW = 122, pillH = 34;
        const bx = Math.max(12, Math.min(1300 - pillW - 12, cx - pillW / 2));
        const by = cy >= 118 ? (cy - 98) : (cy + 62);
        badges.push(`
          <g class="g5-target-badge">
            <rect x="${bx}" y="${by}" width="${pillW}" height="${pillH}" rx="10"
              fill="rgba(185, 28, 28, 0.96)" stroke="#fef08a" stroke-width="3" />
            <text x="${bx + pillW / 2}" y="${by + 23}" text-anchor="middle" font-size="19" font-weight="900" fill="#fef08a">🎯瞄准</text>
          </g>
        `);
      } else {
        const pillW = 148, pillH = 34;
        const bx = Math.max(12, Math.min(1300 - pillW - 12, cx - pillW / 2));
        const by = cy >= 118 ? (cy - 92) : (cy + 56);
        badges.push(`
          <g>
            <rect x="${bx}" y="${by}" width="${pillW}" height="${pillH}" rx="10"
              fill="rgba(6, 95, 70, 0.95)" stroke="#fde047" stroke-width="2.8" />
            <text x="${bx + pillW / 2}" y="${by + 23}" text-anchor="middle" font-size="17.5" font-weight="900" fill="#fef08a">🎯→🛡️已防</text>
          </g>
        `);
      }
    }

    // 6. On-Board Animated VFX Layer (Shockwaves, Cat Paw Slam, Flip Halo, Tornado, Whistle Eject, Lock Clamp!)
    for (const v of activeVfx) {
      if (v.idx < 0) continue;
      const cx = 50 + gx(v.idx) * 100, cy = 50 + gy(v.idx) * 100;
      if (v.kind === 'boss_shock' || v.kind === 'double_white') {
        vfxParts.push(`
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="46" fill="none" stroke="#ef4444" stroke-width="12" />
          <circle class="g5-vfx-ring-2" cx="${cx}" cy="${cy}" r="46" fill="none" stroke="#fde047" stroke-width="9" />
        `);
      } else if (v.kind === 'player_double') {
        vfxParts.push(`
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="46" fill="none" stroke="#ffce19" stroke-width="11" />
          <circle class="g5-vfx-ring-2" cx="${cx}" cy="${cy}" r="46" fill="none" stroke="#092541" stroke-width="8" />
        `);
      } else if (v.kind === 'boss_convert') {
        vfxParts.push(`
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="48" fill="rgba(239,68,68,0.24)" stroke="#dc2626" stroke-width="11" />
          <circle class="g5-vfx-ring-2" cx="${cx}" cy="${cy}" r="48" fill="none" stroke="#fde047" stroke-width="8" />
          <g class="g5-vfx-spin">
            <circle cx="${cx}" cy="${cy}" r="58" fill="none" stroke="#fde047" stroke-width="9" stroke-dasharray="28 18" />
            <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="44">🔄</text>
          </g>
        `);
      } else if (v.kind === 'boss_cat') {
        const ox = gx(v.idx), oy = gy(v.idx);
        const mx = (ox + 1) * 100, my = (oy + 1) * 100;
        vfxParts.push(`
          <circle class="g5-vfx-ring" cx="${mx}" cy="${my}" r="96" fill="none" stroke="#dc2626" stroke-width="14" />
          <circle class="g5-vfx-ring-2" cx="${mx}" cy="${my}" r="96" fill="none" stroke="#fde047" stroke-width="10" />
          <g class="g5-vfx-paw-slam">
            <circle cx="${mx}" cy="${my}" r="76" fill="rgba(127, 29, 29, 0.85)" stroke="#fde047" stroke-width="7" />
            <text x="${mx}" y="${my + 26}" text-anchor="middle" font-size="80">🐾</text>
          </g>
        `);
      } else if (v.kind === 'boss_whistle') {
        vfxParts.push(`
          <circle class="g5-vfx-crater" cx="${cx}" cy="${cy}" r="42" fill="rgba(220,38,38,0.22)" stroke="#ef4444" stroke-width="7" stroke-dasharray="14 8" />
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="48" fill="none" stroke="#dc2626" stroke-width="11" />
          <circle class="g5-vfx-ring-2" cx="${cx}" cy="${cy}" r="48" fill="none" stroke="#facc15" stroke-width="8" />
          <g class="g5-vfx-eject">
            <circle cx="${cx}" cy="${cy}" r="38" fill="url(#g5-grad-black)" opacity="0.72" stroke="#ef4444" stroke-width="5" />
            <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="38">⏪</text>
          </g>
        `);
      } else if (v.kind === 'boss_tornado') {
        vfxParts.push(`
          <circle class="g5-vfx-crater" cx="${cx}" cy="${cy}" r="44" fill="rgba(220,38,38,0.22)" stroke="#ef4444" stroke-width="7" stroke-dasharray="14 8" />
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="50" fill="rgba(220,38,38,0.2)" stroke="#dc2626" stroke-width="10" />
          <g class="g5-vfx-tornado">
            <circle cx="${cx}" cy="${cy}" r="60" fill="none" stroke="#ef4444" stroke-width="9" stroke-dasharray="30 16" />
            <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="54">🌪️</text>
          </g>
        `);
      } else if (v.kind === 'boss_lock') {
        vfxParts.push(`
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="52" fill="rgba(220,38,38,0.26)" stroke="#dc2626" stroke-width="12" />
          <g class="g5-vfx-paw-slam">
            <circle cx="${cx}" cy="${cy}" r="50" fill="rgba(153,27,27,0.85)" stroke="#fde047" stroke-width="6" />
            <text x="${cx}" y="${cy + 17}" text-anchor="middle" font-size="48">🔒</text>
          </g>
        `);
      } else if (v.kind === 'player_convert' || v.kind === 'player_blast') {
        vfxParts.push(`
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="46" fill="none" stroke="#ffce19" stroke-width="10" />
          <circle class="g5-vfx-ring-2" cx="${cx}" cy="${cy}" r="46" fill="none" stroke="#092541" stroke-width="8" />
        `);
      } else if (v.kind === 'player_shield') {
        vfxParts.push(`
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="50" fill="rgba(250,204,21,0.25)" stroke="#10b981" stroke-width="11" />
          <circle class="g5-vfx-ring-2" cx="${cx}" cy="${cy}" r="50" fill="none" stroke="#fde047" stroke-width="8" />
        `);
      } else if (v.kind === 'shield_rebound') {
        vfxParts.push(`
          <circle class="g5-vfx-rebound-red" cx="${cx}" cy="${cy}" r="56" fill="none" stroke="#dc2626" stroke-width="12" stroke-dasharray="26 16" />
          <circle class="g5-vfx-ring" cx="${cx}" cy="${cy}" r="52" fill="rgba(16,185,129,0.28)" stroke="#fde047" stroke-width="13" />
          <circle class="g5-vfx-ring-2" cx="${cx}" cy="${cy}" r="52" fill="none" stroke="#10b981" stroke-width="9" />
          <g class="g5-vfx-paw-slam">
            <circle cx="${cx}" cy="${cy}" r="52" fill="rgba(6, 95, 70, 0.86)" stroke="#fde047" stroke-width="6.5" />
            <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="52">🛡️</text>
          </g>
        `);
      }
    }

    // 7. Crosshair & Placement Preview Layer
    const pIdx = previewIdx >= 0 ? previewIdx : hoverIdx;
    if (pIdx >= 0 && myTurn && !gameOver) {
      const px = gx(pIdx), py = gy(pIdx);
      const cx = 50 + px * 100, cy = 50 + py * 100;
      const v = validateCellAction(pIdx);
      const stroke = v.ok ? '#092541' : '#dc2626';

      prev.push(`<line x1="50" y1="${cy}" x2="1250" y2="${cy}" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="10 10" opacity="0.45" />`);
      prev.push(`<line x1="${cx}" y1="50" x2="${cx}" y2="1250" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="10 10" opacity="0.45" />`);

      if (sk && sk.mode === 'enemy' && v.ok) {
        prev.push(`<circle cx="${cx}" cy="${cy}" r="49" fill="rgba(239,68,68,0.22)" stroke="#dc2626" stroke-width="7" />`);
      } else if (sk && sk.mode === 'shield' && v.ok) {
        prev.push(`<circle cx="${cx}" cy="${cy}" r="49" fill="rgba(250,204,21,0.28)" stroke="#059669" stroke-width="7" />`);
      } else if (v.ok) {
        prev.push(`<circle cx="${cx}" cy="${cy}" r="41" fill="url(#g5-grad-black)" fill-opacity="0.58" stroke="#ffce19" stroke-width="6" stroke-dasharray="12 7" />`);
      } else {
        prev.push(`<circle cx="${cx}" cy="${cy}" r="36" fill="rgba(220,38,38,0.2)" stroke="#dc2626" stroke-width="5" />`);
      }
    }

    $('g5-layer-zones').innerHTML = zones.join('');
    $('g5-layer-stones').innerHTML = stones.join('');
    $('g5-layer-badges').innerHTML = badges.join('');
    $('g5-layer-vfx').innerHTML = vfxParts.join('');
    $('g5-layer-preview').innerHTML = prev.join('');
  }

  function renderBossPanel() {
    const card = $('g5-boss-card');
    card.dataset.charge = String(bossCharge);
    $('g5-boss-avatar').innerHTML = renderBossAvatarSvg(bossCharge);

    const turnBadge = $('g5-turn-badge');
    if (gameOver) {
      turnBadge.textContent = lastResult === 'win' ? '🏆 你赢了' : (lastResult === 'draw' ? '🤝 平局' : '💥 落败');
      turnBadge.className = 'g5-turn-badge is-done';
    } else if (!myTurn) {
      turnBadge.textContent = '○ 阿蓝行动中';
      turnBadge.className = 'g5-turn-badge is-ai';
    } else if (doubleRemaining > 0) {
      turnBadge.textContent = `⚡ 连落剩 ${doubleRemaining} 子`;
      turnBadge.className = 'g5-turn-badge is-double';
    } else {
      turnBadge.textContent = '● 轮到你';
      turnBadge.className = 'g5-turn-badge';
    }

    $('g5-boss-sub').textContent = bossCharge >= 3
      ? '🔥 满蓄 3/3！落子后立刻发动大招！'
      : (bossCharge === 2
        ? '⚠️ 下回合必放大招！快答题抽盾/破招！'
        : '每回合蓄力 +1 · 满 3 格必放大招！');

    const lvlCls = bossCharge >= 3 ? 'lvl-3' : (bossCharge === 2 ? 'lvl-2' : 'lvl-1');
    $('g5-charge-label').textContent = bossCharge >= 3
      ? '🔥 蓄力已满 · 必放！'
      : (bossCharge === 2 ? '⚠️ 蓄力临界 · 下回合放！' : '⚡ 阿蓝蓄力');
    $('g5-charge-num').textContent = `${bossCharge} / ${BOSS_MAX_CHARGE}`;

    $('g5-charge-cells').innerHTML = [0, 1, 2].map(idx => {
      const on = idx < bossCharge;
      const pop = idx === lastFilledOrb ? 'just-filled' : '';
      return `<div class="g5-orb ${on ? `is-on ${lvlCls}` : ''} ${pop}">${on ? '⚡' : '○'}</div>`;
    }).join('');

    const hasLiveTarget = !gameOver &&
      bossCharge >= 2 &&
      bossTargetStone &&
      bossTargetStone.idx >= 0 &&
      board[bossTargetStone.idx] === 1 &&
      isTargetingBossSkill(bossNextSkill);
    const targetCoord = hasLiveTarget ? coordLabel(bossTargetStone.idx) : '';
    const isTargetShielded = hasLiveTarget && shieldedStones.has(bossTargetStone.idx);

    $('g5-next-name').textContent = `${bossNextSkill.icon} ${bossNextSkill.name}`;
    $('g5-next-effect').textContent = hasLiveTarget && !isTargetShielded && !goldenBarrier
      ? `🎯 瞄准标红黑子 ${targetCoord} · ${bossNextSkill.effect}`
      : bossNextSkill.effect;

    // Pulsing RED ALERT TELEGRAPH BANNER (above combat stage — ALWAYS includes plain-Chinese effect!)
    const tg = $('g5-telegraph');
    if (!gameOver && (isTargetShielded || goldenBarrier)) {
      tg.hidden = false;
      tg.className = 'g5-telegraph is-shielded';
      $('g5-tg-badge').textContent = isTargetShielded ? '🛡️ 精准布防' : '🛡️ 金身屏障';
      $('g5-tg-text').innerHTML = isTargetShielded
        ? `已给被瞄准的 <strong>${escapeHtml(targetCoord)}</strong> 黑子套上金身护盾！阿蓝下回合发动<strong>【${escapeHtml(bossNextSkill.icon)} ${escapeHtml(bossNextSkill.name)}】</strong>将撞盾弹飞！`
        : `金身屏障生效中！阿蓝下次大招<strong>【${escapeHtml(bossNextSkill.icon)} ${escapeHtml(bossNextSkill.name)}】</strong>（${escapeHtml(bossNextSkill.effect)}）将被当场弹反失效！`;
    } else if (!gameOver && bossCharge >= 2) {
      tg.hidden = false;
      tg.className = `g5-telegraph ${bossCharge >= 3 ? 'is-max' : ''}`;
      if (hasLiveTarget) {
        $('g5-tg-badge').textContent = bossCharge >= 3 ? '🔥 满蓄瞄准' : '🎯 阿蓝瞄准中';
        $('g5-tg-text').innerHTML = bossCharge >= 3
          ? `⚠️ 阿蓝已锁定标红黑子 <strong>${escapeHtml(targetCoord)}</strong>，即将发动<strong>【${escapeHtml(bossNextSkill.icon)} ${escapeHtml(bossNextSkill.name)}】</strong>— 快给它套「🛡️ 金身护盾」或答题「🚫 破招」！`
          : `⚠️ 阿蓝下回合将对标红黑子 <strong>${escapeHtml(targetCoord)}</strong> 发动<strong>【${escapeHtml(bossNextSkill.icon)} ${escapeHtml(bossNextSkill.name)}】</strong>— 快给它套「🛡️ 金身护盾」或答题「🚫 破招」！`;
      } else {
        $('g5-tg-badge').textContent = bossCharge >= 3 ? '🔥 满蓄即发' : '⚠️ 下回合大招';
        $('g5-tg-text').innerHTML = bossCharge >= 3
          ? `阿蓝蓄力 3/3 即将发动<strong>【${escapeHtml(bossNextSkill.icon)} ${escapeHtml(bossNextSkill.name)}】</strong>· ${escapeHtml(bossNextSkill.effect)} — 立刻出「金身护盾」或「破招打断」！`
          : `阿蓝下回合必放大招<strong>【${escapeHtml(bossNextSkill.icon)} ${escapeHtml(bossNextSkill.name)}】</strong>· ${escapeHtml(bossNextSkill.effect)} — 快答题抽盾或破招！`;
      }
    } else {
      tg.hidden = true;
    }
  }

  function renderPlayerPanel() {
    const canQuiz = myTurn && !gameOver && !quizUsedThisTurn;
    const chargeNudge = canQuiz && bossCharge >= 2 && !goldenBarrier;
    const emptyHandNudge = canQuiz && hand.length === 0 && turnsWithoutQuiz >= 2;
    const isUrgent = chargeNudge || emptyHandNudge;

    const qBtn = $('g5-quiz-btn');
    qBtn.disabled = !canQuiz;
    qBtn.classList.toggle('is-urgent', isUrgent);
    qBtn.classList.toggle('is-nudge', isUrgent);
    $('g5-quiz-cta-main').textContent = '📚 答题抽技能';
    $('g5-quiz-cta-sub').textContent = canQuiz
      ? '答对拿神卡反制阿蓝 · 高难抽 SSR'
      : (gameOver ? '对局结束' : (quizUsedThisTurn ? '本回合已答' : '阿蓝行动中'));

    const bubble = $('g5-quiz-bubble');
    if (isUrgent) {
      bubble.hidden = false;
      bubble.textContent = chargeNudge
        ? '⚠️ 下回合必放大招！快答题抽盾'
        : '📚 手牌空了，快答题抽卡！';
    } else {
      bubble.hidden = true;
      bubble.textContent = '';
    }

    const undoBtn = $('g5-free-undo-btn');
    const canFreeUndo = canUndoLastRound() && freeUndosLeft > 0;
    undoBtn.disabled = !canFreeUndo;
    undoBtn.textContent = `↩️ 悔棋 (剩${freeUndosLeft})`;
    undoBtn.title = freeUndosLeft > 0
      ? `每局免费悔棋，还剩 ${freeUndosLeft} 次`
      : '本局免费悔棋次数已用完';

    $('g5-hand-count').textContent = `我方技能卡 (${hand.length}/${MAX_HAND})`;
    $('g5-shield-pill').hidden = !goldenBarrier;

    const listEl = $('g5-hand-list');
    if (hand.length === 0) {
      listEl.innerHTML = '<div class="g5-hand-empty">暂无技能卡 · 点「📚 答题抽技能」立刻抽牌！</div>';
    } else {
      listEl.innerHTML = hand.map((sk, idx) => {
        const active = activeCardIdx === idx;
        const usable = isPlayerSkillUsable(sk);
        const rec = usable && bossCharge >= 2 && !goldenBarrier &&
          (sk.id === 'shield' || sk.id === 'interrupt' || sk.id === 'ssr_supreme');
        return `
          <button type="button"
            class="g5-card ${active ? 'is-active' : ''} ${sk.ssr ? 'is-ssr' : ''} ${rec ? 'is-recommended' : ''}"
            style="--sc-bg:${sk.bg}"
            data-ci="${idx}"
            ${!usable && !active ? 'disabled' : ''}
            title="${escapeHtml(sk.name)}：${escapeHtml(sk.effect)}">
            <span class="g5-card-ico">${sk.icon}</span>
            <span class="g5-card-body">
              <span class="g5-card-name">
                <span class="g5-card-mob-ico" aria-hidden="true">${sk.icon}</span>
                <span>${escapeHtml(sk.name)}</span>
                ${sk.ssr ? '<span class="g5-card-ssr-tag">SSR</span>' : ''}
              </span>
              <span class="g5-card-desc">${escapeHtml(sk.effect)}</span>
              <span class="g5-card-short">${escapeHtml(sk.shortEffect)}</span>
            </span>
            <span class="g5-card-use">${active ? '取消' : '发动'}</span>
          </button>
        `;
      }).join('');

      listEl.querySelectorAll('button[data-ci]').forEach(btn => {
        btn.onclick = () => onSkillCardClick(Number(btn.dataset.ci));
      });
    }

    // Flush Armed Skill Instruction Bar / Instant Confirmation Toast directly above board!
    const sk = getActiveSkill();
    const wrap = $('g5-board-wrap');
    const aBar = $('g5-armed-bar');
    const aTxt = $('g5-armed-txt');
    const aCancel = $('g5-target-cancel');
    wrap.classList.toggle('is-targeting', Boolean(sk) || (doubleRemaining > 0 && myTurn && !gameOver));

    if (sk && myTurn && !gameOver) {
      aBar.hidden = false;
      aBar.className = 'g5-armed-bar is-armed';
      aTxt.textContent = `✅ 正在发动【${sk.icon} ${sk.name}】：${sk.armedHint || sk.effect}`;
      aCancel.hidden = false;
    } else if (doubleRemaining > 0 && myTurn && !gameOver) {
      aBar.hidden = false;
      aBar.className = 'g5-armed-bar is-double';
      aTxt.textContent = doubleRemaining === 2
        ? '⚡ 正在发动【双连落子】：点击棋盘空位落下第 1 颗黑子（第 2 子不能紧挨第 1 子）！'
        : ((actionToast && actionToast.text) ? actionToast.text : doubleSecondHint());
      aCancel.hidden = true;
    } else if (actionToast && !gameOver) {
      aBar.hidden = false;
      aBar.className = `g5-armed-bar is-${actionToast.tone || 'confirm'}`;
      aTxt.textContent = actionToast.text;
      aCancel.hidden = true;
    } else {
      aBar.hidden = true;
      aCancel.hidden = true;
    }

    $('g5-report-btn').hidden = !gameOver;
  }

  function renderAll() {
    renderBoardSvg();
    renderBossPanel();
    renderPlayerPanel();
  }

  function addCardToHand(sk) {
    if (!sk) return;
    if (hand.length >= MAX_HAND) hand.shift();
    hand.push(sk);
  }

  // ===== PLAYER SKILL ACTIVATION =====
  function onSkillCardClick(idx) {
    if (!myTurn || gameOver) return;
    const sk = hand[idx];
    if (!sk) return;

    if (activeCardIdx === idx) {
      activeCardIdx = -1;
      previewIdx = -1;
      setStatus('已取消技能，点棋盘交叉点正常落子。');
      renderAll();
      return;
    }

    if (!isPlayerSkillUsable(sk)) return;

    // 1. Instant: ⚡ 双连落子
    if (sk.mode === 'instant_double') {
      hand.splice(idx, 1);
      mySkills++;
      activeCardIdx = -1;
      previewIdx = -1;
      doubleRemaining = 2;
      clearActionToast();
      SFX.playerSkill();
      doubleFirstIdx = -1;
      showCenterCutIn('PLAYER SKILL', '⚡ 双连落子！', '本回合连下 2 子（第 2 子不能紧挨第 1 子）！', 'player', 980);
      setStatus('⚡ 已发动【双连落子】：请先落下第 1 颗黑子，第 2 子不能紧挨第 1 子！');
      renderAll();
      return;
    }

    // 2. Instant: 🚫 破招打断
    if (sk.mode === 'instant_interrupt') {
      hand.splice(idx, 1);
      mySkills++;
      activeCardIdx = -1;
      previewIdx = -1;
      const cancelledSkill = bossNextSkill;
      const drop = bossCharge;
      if (drop > 0) addBossCharge(-drop);
      rollNextBossSkill(false);
      SFX.interrupt();
      shakeBoard(false);
      showCenterCutIn(
        'COUNTER BREAK!',
        '🚫 破招打断！',
        `清空阿蓝蓄力，原定大招【${cancelledSkill.icon} ${cancelledSkill.name}】已取消！`,
        'shield',
        1180
      );
      showActionToast(
        `✅ 已发动【🚫 破招打断】：阿蓝蓄力已清空，原定大招【${cancelledSkill.icon} ${cancelledSkill.name}】已取消！`,
        'confirm',
        3600
      );
      setStatus(`🚫 破招打断成功！清空阿蓝蓄力并取消【${cancelledSkill.name}】，本回合继续落子！`);
      renderAll();
      return;
    }

    // 3. Instant: 👑 SSR 终极反制
    if (sk.mode === 'instant_ssr') {
      hand.splice(idx, 1);
      mySkills++;
      activeCardIdx = -1;
      previewIdx = -1;
      const drop = bossCharge;
      if (drop > 0) addBossCharge(-drop);
      rollNextBossSkill(false);
      doubleRemaining = 2;
      doubleFirstIdx = -1;
      SFX.ssr();
      shakeBoard(true);
      showCenterCutIn('👑 SSR SUPREME', '👑 终极反制！', '清空阿蓝全部蓄力 + 立即连下 2 子（第 2 子不能紧挨第 1 子）！', 'ssr', 1050);
      showActionToast('👑 已发动【终极反制 (SSR)】：阿蓝蓄力清零 + 获赠连下 2 子（第 2 子不能紧挨第 1 子）！', 'ssr', 3200);
      setStatus('👑 SSR 终极反制生效！阿蓝蓄力归零，立刻连下 2 子，第 2 子不能紧挨第 1 子！');
      renderAll();
      return;
    }

    // 4. Instant: ⏪ 悔棋重来
    if (sk.mode === 'instant_undo') {
      if (!canUndoLastRound()) return;
      hand.splice(idx, 1);
      activeCardIdx = -1;
      previewIdx = -1;
      if (!undoLastRound()) return;
      const undoCardIdx = hand.findIndex(card => card.id === 'undo');
      if (undoCardIdx >= 0) hand.splice(undoCardIdx, 1);
      mySkills++;
      SFX.undo();
      showCenterCutIn('PLAYER SKILL', '⏪ 悔棋重来！', '已撤回上一回合双方落子与阿蓝大招局势！', 'player', 1080);
      showActionToast('✅ 已发动【⏪ 悔棋重来】：已撤回上一回合双方落子与阿蓝大招状态！', 'confirm', 3400);
      setStatus('⏪ 悔棋成功！已撤回上一回合双方落子，重新规划你的致胜一手！');
      renderAll();
      return;
    }

    // 5. Shield: if player has NO black stones yet, immediately activate 1-turn Golden Barrier!
    if (sk.mode === 'shield' && countStones(1) === 0) {
      hand.splice(idx, 1);
      mySkills++;
      activeCardIdx = -1;
      previewIdx = -1;
      goldenBarrier = true;
      SFX.shield();
      showCenterCutIn('DEFENSE UP!', '🛡️ 金身护盾！', '已开启金身屏障，直接弹反阿蓝下一次大招！', 'shield', 1080);
      showActionToast('✅ 已发动【🛡️ 金身护盾】：已开启金身屏障，将弹反阿蓝下次大招！', 'confirm', 3400);
      setStatus('🛡️ 金身屏障就位！继续落子，阿蓝下次大招将直接弹反失效！');
      renderAll();
      return;
    }

    // Targeted skills: 🔄 白变黑, 🌪️ 飞沙走石, 🛡️ 金身护盾 (target a stone on board!)
    clearActionToast();
    activeCardIdx = idx;
    previewIdx = -1;
    setStatus(`✅ 正在发动【${sk.icon} ${sk.name}】：${sk.armedHint || sk.effect}`);
    renderAll();
  }

  // ===== EXECUTE AT EXACT BOARD INTERSECTION =====
  function executeAt(idx) {
    if (!myTurn || gameOver) return;
    const v = validateCellAction(idx);
    if (!v.ok) {
      if (v.reason) {
        setStatus(v.reason);
        if (doubleRemaining === 1 && v.reason.includes('不能紧挨')) {
          SFX.oops();
          showActionToast(v.reason, 'confirm', 2600);
        }
      }
      previewIdx = -1;
      renderAll();
      return;
    }

    const sk = getActiveSkill();
    previewIdx = -1;

    if (sk) {
      // 🔄 白变黑 (Consumes your stone placement for this turn — balanced net +2 swing without double-action cheese!)
      if (sk.id === 'convert') {
        if (doubleRemaining !== 1) {
          recentAiMoves = [];
          recentBossEffect = null;
          recentPlayerMoves = [];
        }
        clearActionToast();
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        mySkills++;
        board[idx] = 1;
        playerMoveOrder.push(idx);
        lastMove = idx;
        moves++;
        SFX.playerSkill();
        shakeBoard(false);
        spawnBoardVfx('player_convert', idx, 1250);
        spawnCellToast(idx, '🔄 白→黑策反！', 'is-player', 1550);

        if (doubleRemaining === 2) {
          recentPlayerMoves = [{ idx, r: gy(idx), c: gx(idx), stepNo: 1, isDouble: true }];
        } else if (doubleRemaining === 1) {
          recentPlayerMoves.push({ idx, r: gy(idx), c: gx(idx), stepNo: 2, isDouble: true });
        } else {
          recentPlayerMoves = [{ idx, r: gy(idx), c: gx(idx), stepNo: 1, isDouble: false }];
        }

        const w = checkWin(1);
        if (w) { endMatch('win', w); return; }

        if (doubleRemaining === 2) {
          doubleFirstIdx = idx;
          if (countLegalDoubleSecondCells() > 0) {
            doubleRemaining = 1;
            showCenterCutIn('PLAYER SKILL', '🔄 白变黑！', `已把 ${coordLabel(idx)} 白子策反成黑子（消耗连落第 1 手），第 2 子不能紧挨这颗子！`, 'player', 880);
            showActionToast(doubleSecondHint(), 'confirm', 3400);
            setStatus(doubleSecondHint());
            renderAll();
            return;
          }
        }

        doubleRemaining = 0;
        doubleFirstIdx = -1;
        showCenterCutIn('PLAYER SKILL', '🔄 白变黑！', `已把 ${coordLabel(idx)} 的白子策反成你的黑子（消耗本回合落子）！`, 'player', 820);
        setStatus(`🔄 已把 ${coordLabel(idx)} 白子策反成黑子（已消耗本回合落子），轮到阿蓝行动！`);

        if (countAnyEmptyCells() === 0) {
          endMatch('draw', []);
          return;
        }

        myTurn = false;
        renderAll();
        schedule(() => {
          if (!gameOver) beginAlanTurn();
        }, 620);
        return;
      }

      // 🌪️ 飞沙走石 (FREE tempo removal — does NOT consume your normal move!)
      if (sk.id === 'blast') {
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        mySkills++;
        board[idx] = 0;
        recentAiMoves = recentAiMoves.filter(m => m.idx !== idx);
        if (recentBossEffect && recentBossEffect.idx === idx) recentBossEffect = null;
        if (lastMove === idx) lastMove = -1;
        SFX.playerSkill();
        shakeBoard(false);
        spawnBoardVfx('player_blast', idx, 1250);
        spawnCellToast(idx, '🌪️ 免费震飞白子！', 'is-player', 1550);
        showCenterCutIn('PLAYER SKILL', '🌪️ 飞沙走石！', `免费震飞阿蓝在 ${coordLabel(idx)} 的白子，本回合仍可继续落子！`, 'player', 980);
        showActionToast(`✅ 【🌪️ 飞沙走石】免费震飞 ${coordLabel(idx)} 白子（不耗落子），请继续落黑子！`, 'confirm', 3400);
        setStatus(`🌪️ 免费震飞 ${coordLabel(idx)} 的白子！本回合仍可继续落黑子！`);
        renderAll();
        return;
      }

      // 🛡️ 金身护盾
      if (sk.id === 'shield') {
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        mySkills++;
        shieldedStones.set(idx, 3);
        goldenBarrier = true;
        const shieldedBossTarget = Boolean(
          bossCharge >= 2 &&
          bossTargetStone &&
          bossTargetStone.idx === idx &&
          isTargetingBossSkill(bossNextSkill)
        );
        SFX.shield();
        spawnBoardVfx('player_shield', idx, 1250);
        spawnCellToast(
          idx,
          shieldedBossTarget ? '🛡️ 精准锁防！静候弹反！' : '🛡️ 免疫大招 3 回合！',
          'is-shield',
          1600
        );
        showCenterCutIn(
          shieldedBossTarget ? '🛡️ 精准布防！' : 'DEFENSE UP!',
          '🛡️ 金身护盾！',
          shieldedBossTarget
            ? `已给被瞄准的 ${coordLabel(idx)} 黑子套盾，下回合阿蓝放大招将直接撞盾弹飞！`
            : `${coordLabel(idx)} 黑子免疫大招 3 回合 + 弹反阿蓝下次大招！`,
          'shield',
          1020
        );
        showActionToast(
          shieldedBossTarget
            ? `✅ 精准布防！已给标红黑子 ${coordLabel(idx)} 套上金身护盾，静候阿蓝撞盾弹飞！继续落子！`
            : `✅ 【🛡️ 金身护盾】生效：${coordLabel(idx)} 黑子免疫大招 3 回合，且将弹反阿蓝下次大招！`,
          'confirm',
          3600
        );
        setStatus(
          shieldedBossTarget
            ? `🛡️ 精准布防完成！${coordLabel(idx)} 已套金身护盾，下回合阿蓝大招将被弹飞，继续落子！`
            : `🛡️ ${coordLabel(idx)} 已套 3 回合免疫金身盾，本回合继续落子！`
        );
        renderAll();
        return;
      }
    }

    // Normal black stone placement (clears previous turn's Alan ① ② / boss-effect badges!)
    if (doubleRemaining !== 1) {
      recentAiMoves = [];
      recentBossEffect = null;
      recentPlayerMoves = [];
    }
    clearActionToast();

    board[idx] = 1;
    playerMoveOrder.push(idx);
    lastMove = idx;
    moves++;
    SFX.place(true);

    if (doubleRemaining === 2) {
      recentPlayerMoves = [{ idx, r: gy(idx), c: gx(idx), stepNo: 1, isDouble: true }];
      spawnBoardVfx('player_double', idx, 1200);
      spawnCellToast(idx, `⚡ 第 1 子 · ${coordLabel(idx)}`, 'is-player', 1550);
    } else if (doubleRemaining === 1) {
      recentPlayerMoves.push({ idx, r: gy(idx), c: gx(idx), stepNo: 2, isDouble: true });
      spawnBoardVfx('player_double', idx, 1200);
      spawnCellToast(idx, `⚡ 第 2 子 · ${coordLabel(idx)}`, 'is-player', 1550);
    } else {
      recentPlayerMoves = [{ idx, r: gy(idx), c: gx(idx), stepNo: 1, isDouble: false }];
    }

    const w = checkWin(1);
    if (w) { endMatch('win', w); return; }

    if (doubleRemaining === 2) {
      doubleFirstIdx = idx;
      if (countLegalDoubleSecondCells() > 0) {
        doubleRemaining = 1;
        setStatus(doubleSecondHint());
        showActionToast(doubleSecondHint(), 'double', 3600);
        renderAll();
        return;
      }
      doubleRemaining = 0;
      doubleFirstIdx = -1;
      setStatus(`⚡ 第 1 子已落 ${coordLabel(idx)}，全盘没有可落的第 2 子（不能紧挨），本回合结束。`);
    } else {
      doubleRemaining = 0;
      doubleFirstIdx = -1;
    }

    if (countAnyEmptyCells() === 0) {
      endMatch('draw', []);
      return;
    }

    // End of player turn -> Alan's Boss Turn!
    myTurn = false;
    renderAll();
    beginAlanTurn();
  }

  // ===== ALAN BOSS TURN ENGINE (+1 CHARGE EVERY TURN, DRAMATIC CAST AT 3/3!) =====
  function beginAlanTurn() {
    if (gameOver) return;

    // Reset previous Alan turn's indicators before his new turn resolves
    recentAiMoves = [];
    recentBossEffect = null;

    // Decay existing seals & stone shields at start of Alan's turn
    if (catSealTurns > 0) {
      catSealTurns--;
      if (catSealTurns === 0) catSealOrigin = -1;
    }
    if (protocolLockTurns > 0) {
      protocolLockTurns--;
      if (protocolLockTurns === 0) protocolLockIdx = -1;
    }
    for (const [k, t] of [...shieldedStones.entries()]) {
      if (board[k] !== 1 || t <= 1) shieldedStones.delete(k);
      else shieldedStones.set(k, t - 1);
    }

    // EVERY player turn grants Alan +1 Charge Orb (visible surge right away!)
    addBossCharge(1);
    renderAll();

    // Did Alan hit 3/3 FULL CHARGE? -> UNLEASH BOSS SKILL!
    if (bossCharge >= BOSS_MAX_CHARGE) {
      // 220ms white-hot overdrive pause before unleashing Boss Skill!
      schedule(() => {
        if (gameOver) return;
        fireAlanBossSkill();
      }, 220);
      return;
    }

    // Normal strong 2-ply AI move
    schedule(() => {
      if (gameOver) return;
      executeAlanRegularMove(-1);
    }, 340);
  }

  function fireAlanBossSkill() {
    if (gameOver) return;

    // Check if the pre-targeted black stone was shielded OR Player's Golden Barrier intercepts Alan's Boss Skill!
    const lockedTargetIdx = (bossTargetStone && isTargetingBossSkill(bossNextSkill))
      ? bossTargetStone.idx
      : -1;
    const targetedStoneShielded = lockedTargetIdx >= 0 &&
      board[lockedTargetIdx] === 1 &&
      shieldedStones.has(lockedTargetIdx);

    if (targetedStoneShielded || goldenBarrier) {
      const sk = bossNextSkill;
      const reboundIdx = targetedStoneShielded
        ? lockedTargetIdx
        : (lockedTargetIdx >= 0 && board[lockedTargetIdx] === 1
          ? lockedTargetIdx
          : ([...shieldedStones.keys()].find(i => board[i] === 1) ?? -1));
      goldenBarrier = false;
      bossCharge = 0;
      bossTargetStone = null;
      lastBossSkillId = sk.id;
      rollNextBossSkill(false);
      SFX.shield();
      shakeBoard(false);
      if (reboundIdx >= 0) {
        spawnBoardVfx('shield_rebound', reboundIdx, 1550);
        spawnCellToast(
          reboundIdx,
          targetedStoneShielded ? '🛡️ 精准防反！大招弹飞！' : '🛡️ 金身护盾弹飞！',
          'is-shield',
          1750
        );
      }
      showCenterCutIn(
        targetedStoneShielded ? '🛡️ 精准防反！' : '🛡️ 完美弹反！',
        '阿蓝大招被金身护盾弹飞！',
        targetedStoneShielded
          ? `${coordLabel(reboundIdx)} 金身护盾正面硬接【${sk.icon} ${sk.name}】，阿蓝蓄力清零！`
          : `金身护盾弹飞【${sk.icon} ${sk.name}】（${sk.effect}），阿蓝蓄力清零！`,
        'shield',
        1280
      );
      showActionToast(
        targetedStoneShielded
          ? `🛡️ 精准防反！阿蓝对 ${coordLabel(reboundIdx)} 发动的【${sk.icon} ${sk.name}】被金身护盾弹飞！`
          : `🛡️ 精准防反！阿蓝大招【${sk.icon} ${sk.name}】被金身护盾弹飞！`,
        'confirm',
        3600
      );
      setStatus(
        targetedStoneShielded
          ? `🛡️ 精准防反！阿蓝对 ${coordLabel(reboundIdx)} 发动的【${sk.name}】被金身护盾弹飞！`
          : `🛡️ 精准防反！阿蓝大招【${sk.name}】被金身护盾弹飞！`
      );
      renderAll();
      schedule(() => {
        if (gameOver) return;
        executeAlanRegularMove(-1);
      }, 860);
      return;
    }

    // Pick eligible skill (respects telegraphed bossNextSkill whenever eligible!)
    let sk = bossNextSkill;
    if (!isBossSkillEligible(sk)) {
      sk = rollNextBossSkill(true);
    }
    const preTargetedIdx = (bossTargetStone && bossTargetStone.skillId === sk.id)
      ? bossTargetStone.idx
      : -1;
    bossTargetStone = null;

    // Unleash Alan's Boss Skill!
    aiSkills++;
    bossCharge = 0;
    lastBossSkillId = sk.id;
    SFX.bossCast(sk.id);
    shakeBoard(true);

    // 1. 🔄 反客为主（把你 1 颗黑子策反成白子）
    if (sk.id === 'convert') {
      const target = (preTargetedIdx >= 0 && board[preTargetedIdx] === 1 && !shieldedStones.has(preTargetedIdx))
        ? preTargetedIdx
        : findDangerousPlayerBlackStone(true);
      if (target >= 0) {
        showCenterCutIn(
          '🔥 BOSS 绝技发动',
          `🔥 阿蓝发动【${sk.icon} ${sk.name}】`,
          `把你 ${coordLabel(target)} 的 1 颗黑子直接策反成白子！`,
          'boss',
          780
        );
        setStatus(`🔄 阿蓝发动【反客为主】：把你 ${coordLabel(target)} 的 1 颗黑子策反成白子！`);
        renderAll();

        schedule(() => {
          if (gameOver) return;
          board[target] = 2;
          lastMove = target;
          recentBossEffect = { kind: 'flipped', skillId: 'convert', idx: target, tag: '已变白!' };
          SFX.place(false);
          shakeBoard(false);
          spawnBoardVfx('boss_convert', target, 1650);
          spawnCellToast(target, `🔄 已变白！· ${coordLabel(target)}`, '', 1650);
          rollNextBossSkill(false);
          renderAll();
          const w = checkWin(2);
          if (w) { endMatch('lose', w); return; }
          schedule(() => executeAlanRegularMove(-1), 760);
        }, 720);
        return;
      }
    }

    // 2. ⚡ 双连压境（阿蓝本回合连续落 2 颗白子 — Step 1 -> 620ms pause -> Step 2, persistent ① & ② badges!)
    if (sk.id === 'double') {
      showCenterCutIn(
        '🔥 BOSS 绝技发动',
        `🔥 阿蓝发动【${sk.icon} ${sk.name}】`,
        '连续落下 2 颗白子（第 2 子不能紧挨第 1 子，注意棋盘 ① ② 标记）！',
        'boss',
        760
      );
      setStatus('⚡ 阿蓝发动【双连压境】· 单回合连续落 2 颗白子，第 2 子不能紧挨第 1 子！');
      rollNextBossSkill(false);
      renderAll();

      // Step 1: Wait until cut-in clears so player clearly watches Stone #1 land!
      schedule(() => {
        if (gameOver) return;
        const mv1 = pickStrongAiMove({ forbidInstantWin: false });
        if (mv1 >= 0) {
          board[mv1] = 2;
          lastMove = mv1;
          moves++;
          recentAiMoves = [{ idx: mv1, r: gy(mv1), c: gx(mv1), stepNo: 1, isDouble: true }];
          SFX.place(false);
          shakeBoard(false);
          spawnBoardVfx('double_white', mv1, 1380);
          spawnCellToast(mv1, `⚡ 第 1 子 · ${coordLabel(mv1)}`, '', 1600);
          doubleFirstIdx = mv1;
          setStatus(`⚡ 双连压境 ①：第 1 颗白子落在 ${coordLabel(mv1)}，第 2 子不能紧挨这颗子…`);
        }
        renderAll();
        const w1 = checkWin(2);
        if (w1) { endMatch('lose', w1); return; }

        // Step 2: Wait ~620ms so player's eyes clearly track Stone #1 before Stone #2 lands!
        schedule(() => {
          if (gameOver) return;
          const mv2 = mv1 >= 0
            ? pickStrongAiMove({ forbidInstantWin: false, forbidNearIdx: mv1 })
            : pickStrongAiMove({ forbidInstantWin: false });
          if (mv2 >= 0) {
            board[mv2] = 2;
            lastMove = mv2;
            moves++;
            recentAiMoves.push({ idx: mv2, r: gy(mv2), c: gx(mv2), stepNo: 2, isDouble: true });
            SFX.place(false);
            shakeBoard(false);
            spawnBoardVfx('double_white', mv2, 1380);
            spawnCellToast(mv2, `⚡ 第 2 子 · ${coordLabel(mv2)}`, '', 1600);
            setStatus(`⚡ 双连压境完成！白子落在 ① ${mv1 >= 0 ? coordLabel(mv1) : ''} 与 ② ${coordLabel(mv2)}（两子不相邻）！`);
          } else if (mv1 >= 0) {
            setStatus(`⚡ 双连压境：第 1 子已落 ${coordLabel(mv1)}，全盘没有可落的第 2 子（不能紧挨），跳过第 2 子。`);
          }
          doubleFirstIdx = -1;
          renderAll();
          const w2 = checkWin(2);
          if (w2) { endMatch('lose', w2); return; }
          finishAlanTurn();
        }, 620);
      }, 800);
      return;
    }

    // 3. 🐱 8.7kg 蓝猫镇盘 (蓝猫压住 2×2 四格，封锁 3 回合)
    if (sk.id === 'cat') {
      const origin = findBestCat2x2Origin();
      showCenterCutIn(
        '🔥 BOSS 绝技发动',
        `🔥 阿蓝发动【${sk.icon} ${sk.name}】`,
        `蓝猫压住 ${coordLabel(origin)} 附近 2×2 四格，封锁 3 回合！`,
        'boss',
        780
      );
      setStatus(`🐱 阿蓝发动【8.7kg 蓝猫镇盘】：蓝猫压住 2×2 四格，封锁 3 回合！`);
      renderAll();

      schedule(() => {
        if (gameOver) return;
        catSealOrigin = origin;
        catSealTurns = 3;
        shakeBoard(true);
        spawnBoardVfx('boss_cat', origin, 1450);
        spawnCellToast(origin, '🐾 压住 2×2 四格·封 3 回合！', '', 1650);
        rollNextBossSkill(false);
        renderAll();
        schedule(() => executeAlanRegularMove(-1), 720);
      }, 720);
      return;
    }

    // 4. ⏪ 裁判吹哨（退回你刚才落下的最后 1 颗黑子）
    if (sk.id === 'whistle') {
      const target = findLastUnshieldedPlayerStone();
      if (target >= 0) {
        showCenterCutIn(
          '🔥 BOSS 绝技发动',
          `🔥 阿蓝发动【${sk.icon} ${sk.name}】`,
          `退回你刚才在 ${coordLabel(target)} 落下的最后 1 颗黑子！`,
          'boss',
          780
        );
        setStatus(`⏪ 阿蓝发动【裁判吹哨】：退回你刚才在 ${coordLabel(target)} 落下的最后 1 颗黑子！`);
        renderAll();

        schedule(() => {
          if (gameOver) return;
          board[target] = 0;
          playerMoveOrder = playerMoveOrder.filter(i => i !== target);
          if (lastMove === target) lastMove = -1;
          recentBossEffect = { kind: 'removed', skillId: 'whistle', idx: target, tag: '⏪ 被吹回!' };
          shakeBoard(false);
          spawnBoardVfx('boss_whistle', target, 1650);
          spawnCellToast(target, `⏪ 被吹回！· ${coordLabel(target)}`, '', 1650);
          rollNextBossSkill(false);
          renderAll();
          schedule(() => executeAlanRegularMove(target), 760);
        }, 720);
        return;
      }
    }

    // 5. 🌪️ 飞沙走石（直接震飞你场上 1 颗关键黑子）
    if (sk.id === 'tornado') {
      const target = (preTargetedIdx >= 0 && board[preTargetedIdx] === 1 && !shieldedStones.has(preTargetedIdx))
        ? preTargetedIdx
        : findDangerousPlayerBlackStone(false);
      if (target >= 0) {
        showCenterCutIn(
          '🔥 BOSS 绝技发动',
          `🔥 阿蓝发动【${sk.icon} ${sk.name}】`,
          `直接震飞你场上 ${coordLabel(target)} 的 1 颗关键黑子！`,
          'boss',
          780
        );
        setStatus(`🌪️ 阿蓝发动【飞沙走石】：直接震飞你场上 ${coordLabel(target)} 的 1 颗关键黑子！`);
        renderAll();

        schedule(() => {
          if (gameOver) return;
          board[target] = 0;
          playerMoveOrder = playerMoveOrder.filter(i => i !== target);
          if (lastMove === target) lastMove = -1;
          recentBossEffect = { kind: 'removed', skillId: 'tornado', idx: target, tag: '🌪️ 被震飞!' };
          shakeBoard(false);
          spawnBoardVfx('boss_tornado', target, 1650);
          spawnCellToast(target, `🌪️ 被震飞！· ${coordLabel(target)}`, '', 1650);
          rollNextBossSkill(false);
          renderAll();
          schedule(() => executeAlanRegularMove(target), 760);
        }, 720);
        return;
      }
    }

    // 6. 🔒 3GPP 协议封锁 (封锁你 1 个最关键空位 2 回合)
    if (sk.id === 'lock3gpp') {
      const target = findBest3gppLockCell();
      if (target >= 0) {
        showCenterCutIn(
          '🔥 BOSS 绝技发动',
          `🔥 阿蓝发动【${sk.icon} ${sk.name}】`,
          `封锁你最关键空位 ${coordLabel(target)}，禁止落子 2 回合！`,
          'boss',
          780
        );
        setStatus(`🔒 阿蓝发动【3GPP 协议封锁】：封锁你最关键空位 ${coordLabel(target)}，持续 2 回合！`);
        renderAll();

        schedule(() => {
          if (gameOver) return;
          protocolLockIdx = target;
          protocolLockTurns = 2;
          shakeBoard(false);
          spawnBoardVfx('boss_lock', target, 1450);
          spawnCellToast(target, `🔒 封锁空位 · ${coordLabel(target)}`, '', 1650);
          rollNextBossSkill(false);
          renderAll();
          schedule(() => executeAlanRegularMove(-1), 720);
        }, 720);
        return;
      }
    }

    // Safety fallback if somehow no target matched -> play regular move
    rollNextBossSkill(false);
    executeAlanRegularMove(-1);
  }

  function executeAlanRegularMove(excludeIdx) {
    if (gameOver) return;
    const mv = pickStrongAiMove({ forbidInstantWin: false, excludeIdx });
    if (mv >= 0) {
      board[mv] = 2;
      lastMove = mv;
      recentAiMoves = [{ idx: mv, r: gy(mv), c: gx(mv), stepNo: 1, isDouble: false }];
      moves++;
      SFX.place(false);
      const w = checkWin(2);
      if (w) {
        endMatch('lose', w);
        return;
      }
    }
    finishAlanTurn();
  }

  function finishAlanTurn() {
    if (gameOver) return;
    if (countAnyEmptyCells() === 0 || countLegalEmptyCells() === 0) {
      endMatch('draw', []);
      return;
    }

    // Ensure next telegraphed skill is eligible once Alan is at 2/3, and pre-lock target stone!
    if (bossCharge >= 2 && !isBossSkillEligible(bossNextSkill)) {
      rollNextBossSkill(true);
    } else {
      syncBossTargetStone(true);
    }

    round++;
    myTurn = true;
    if (quizUsedThisTurn) turnsWithoutQuiz = 0;
    else turnsWithoutQuiz++;
    quizUsedThisTurn = false;
    doubleRemaining = 0;
    doubleFirstIdx = -1;
    saveSnapshot();

    if (bossCharge >= 2 && !goldenBarrier) {
      if (bossTargetStone && board[bossTargetStone.idx] === 1 && !shieldedStones.has(bossTargetStone.idx)) {
        setStatus(`🎯 阿蓝已瞄准标红黑子 ${coordLabel(bossTargetStone.idx)}，下回合将发动【${bossNextSkill.icon} ${bossNextSkill.name}】！快套「🛡️ 金身护盾」或答题「🚫 破招」！`);
      } else {
        setStatus(`⚠️ 阿蓝下回合必放【${bossNextSkill.icon} ${bossNextSkill.name}】（${bossNextSkill.effect}）！立刻答题抽盾/破招！`);
      }
    }
    renderAll();
  }

  // ===== UNIFIED 72-QUESTION BANK QUIZ + SIGNATURE EGGS + DIFFICULTY REWARDS + OPTION D ROULETTE =====
  function pickSkillCandidates(count = 3, opts = {}) {
    const { guaranteeTopTier = false } = opts;
    const picked = [];
    const ids = new Set();

    if (guaranteeTopTier && count >= 3) {
      picked.push(SKILLS.ssr_supreme);
      ids.add(SKILLS.ssr_supreme.id);
    }

    // When Alan is at 2/3 or 3/3 and player has no Golden Barrier, guarantee 🛡️ 金身护盾 or 🚫 破招打断!
    if (bossCharge >= 2 && !goldenBarrier) {
      const counterChoice = !hand.some(h => h.id === 'shield')
        ? SKILLS.shield
        : (!hand.some(h => h.id === 'interrupt') ? SKILLS.interrupt : SKILLS.shield);
      if (!ids.has(counterChoice.id)) {
        picked.push(counterChoice);
        ids.add(counterChoice.id);
      }
    }

    const topTierPool = [SKILLS.double, SKILLS.shield, SKILLS.interrupt, SKILLS.blast, SKILLS.convert];
    const pool = guaranteeTopTier ? topTierPool : [...STANDARD_SKILLS];
    const rest = pool.filter(s => !ids.has(s.id)).sort(() => Math.random() - 0.5);
    for (const s of rest) {
      if (picked.length >= count) break;
      picked.push(s);
      ids.add(s.id);
    }
    if (guaranteeTopTier && picked[0] && picked[0].ssr) {
      return [picked[0], ...picked.slice(1).sort(() => Math.random() - 0.5)];
    }
    return picked.sort(() => Math.random() - 0.5);
  }

  function triggerSignatureEggReward(egg) {
    if (!egg || !egg.key) return null;

    if (egg.key === 'wechat') {
      const hadCharge = bossCharge > 0;
      if (hadCharge) addBossCharge(-1);
      SFX.interrupt();
      return {
        egg,
        title: '💬 已读不回！阿蓝蓄力立刻 -1 格！',
        desc: hadCharge
          ? `微信慢回神功生效，阿蓝蓄力立刻 -1 格（当前 ${bossCharge}/${BOSS_MAX_CHARGE}），本回合照常抽技能！`
          : '微信慢回神功生效，阿蓝蓄力被牢牢压在 0 格，本回合照常抽技能！',
        toast: hadCharge
          ? `💬 名场面彩蛋「已读不回」触发！阿蓝蓄力 -1 格（现 ${bossCharge}/3）！`
          : '💬 名场面彩蛋「已读不回」触发！阿蓝蓄力被压制在 0 格！',
        guaranteeTopTier: false,
      };
    }

    if (egg.key === 'bluecat') {
      addCardToHand(SKILLS.shield);
      SFX.shield();
      return {
        egg,
        title: '🐱 8.7kg 蓝猫偏心！额外送你 1 张「🛡️ 金身护盾」！',
        desc: '蓝猫主子亲自给你塞了 1 张「🛡️ 金身护盾」进卡槽，下面还能再抽 1 张技能卡！',
        toast: '🐱 名场面彩蛋！8.7kg 蓝猫偏心，已额外送你 1 张「🛡️ 金身护盾」！',
        guaranteeTopTier: false,
      };
    }

    if (egg.key === 'referee') {
      const hadTarget = Boolean(
        bossCharge >= 2 &&
        ((bossTargetStone && board[bossTargetStone.idx] === 1) || isTargetingBossSkill(bossNextSkill))
      );
      const lockedCoord = bossTargetStone && bossTargetStone.idx >= 0 ? coordLabel(bossTargetStone.idx) : '';
      if (hadTarget && bossCharge > 0) {
        addBossCharge(-1);
        SFX.interrupt();
        return {
          egg,
          title: '🃏 扑克裁判吹哨！瞄准犯规，阿蓝蓄力 -1 格！',
          desc: lockedCoord
            ? `阿蓝正瞄准你的 ${lockedCoord} 黑子，裁判直接吹哨额外削减 1 格蓄力（现 ${bossCharge}/${BOSS_MAX_CHARGE}）！`
            : `阿蓝正准备锁子发招，裁判直接吹哨额外削减 1 格蓄力（现 ${bossCharge}/${BOSS_MAX_CHARGE}）！`,
          toast: `🃏 扑克裁判吹哨！阿蓝瞄准犯规，蓄力额外 -1 格（现 ${bossCharge}/3）！`,
          guaranteeTopTier: false,
        };
      }
      SFX.ssr();
      return {
        egg,
        title: '🃏 扑克裁判吹哨！全场绿灯 + 保底顶级技能池！',
        desc: '阿蓝暂未瞄准你的棋子，裁判直接给你亮绿灯——本轮必刷顶级神技候选！',
        toast: '🃏 名场面彩蛋「扑克裁判认证」触发！获赠顶级强力技能抽选！',
        guaranteeTopTier: true,
      };
    }

    // Celebratory top-tier skill guarantee eggs: cola / yam / drone / neon / linalg
    const customFlavor = {
      cola:   { title: '🥤 冰阔落狂暴续命！必刷顶级神技！', desc: '续命可乐一口满状态！名场面彩蛋触发，本轮保底刷新顶级强力技能（含 SSR 终极反制）！' },
      yam:    { title: '🍠 热乎烤红薯回血！必刷顶级神技！', desc: '街头烤红薯暖心回血！名场面彩蛋触发，本轮保底刷新顶级强力技能（含 SSR 终极反制）！' },
      drone:  { title: '🛸 泉州失联无人机空投！必刷顶级神技！', desc: '失联无人机带着顶级装备飞回来了！名场面彩蛋触发，本轮保底刷新顶级强力技能（含 SSR 终极反制）！' },
      neon:   { title: '🪩 荧光舞黑历史觉醒！必刷顶级神技！', desc: '大学迎新荧光舞全开！名场面彩蛋触发，本轮保底刷新顶级强力技能（含 SSR 终极反制）！' },
      linalg: { title: '📐 线代满分降维打击！必刷顶级神技！', desc: '线性代数 100 分降维打击！名场面彩蛋触发，本轮保底刷新顶级强力技能（含 SSR 终极反制）！' },
    }[egg.key] || {
      title: `${egg.icon || '✨'} ${egg.label || '名场面彩蛋'}！必刷顶级神技！`,
      desc: '名场面彩蛋触发，本轮保底刷新顶级强力技能（含 SSR 终极反制）！',
    };
    SFX.ssr();
    return {
      egg,
      title: customFlavor.title,
      desc: customFlavor.desc,
      toast: `${egg.icon || '✨'} 名场面彩蛋「${egg.label}」触发！顶级技能已入槽！`,
      guaranteeTopTier: true,
    };
  }

  function renderEggBannerHtml(eggEffect) {
    if (!eggEffect) return '';
    const icon = (eggEffect.egg && eggEffect.egg.icon) || '✨';
    const label = (eggEffect.egg && eggEffect.egg.label) || '名场面彩蛋';
    return `
      <div class="g5-dlg-egg">
        <div class="g5-dlg-egg-tag">${escapeHtml(icon)} 名场面彩蛋 · ${escapeHtml(label)}</div>
        <strong class="g5-dlg-egg-title">${escapeHtml(eggEffect.title)}</strong>
        <p class="g5-dlg-egg-desc">${escapeHtml(eggEffect.desc)}</p>
      </div>
    `;
  }

  function openQuizModal() {
    if (!myTurn || gameOver || quizUsedThisTurn) return;
    if (activeCardIdx >= 0 || previewIdx >= 0) {
      activeCardIdx = -1;
      previewIdx = -1;
      renderAll();
    }
    const core = window.LJQuizCore;
    const session = ensureQuizSession(false);
    const q = session ? session.next() : FALLBACK_QUIZ;
    if (!q) return;

    const dlg = $('g5-dlg');
    const diff = q.difficulty || 'medium';
    const isHard = diff === 'hard';
    const diffPillHtml = core && core.renderDiffPill
      ? core.renderDiffPill(diff)
      : `<span class="ljq-diff-pill ljq-diff-${diff}">${isHard ? '高难 · 铁粉' : (diff === 'easy' ? '初级 · 破冰' : '中级 · 熟人')}</span>`;

    // Shuffle real options while keeping Option D ("我不知道 / 谁在乎") pinned at the end!
    const realIdxList = [];
    for (let i = 0; i < q.options.length; i++) {
      if (i !== q.idkIndex) realIdxList.push(i);
    }
    realIdxList.sort(() => Math.random() - 0.5);
    const orderedIdxList = realIdxList.concat(typeof q.idkIndex === 'number' ? [q.idkIndex] : []);

    const targetedRedStone = bossCharge >= 2 &&
      !goldenBarrier &&
      bossTargetStone &&
      bossTargetStone.idx >= 0 &&
      board[bossTargetStone.idx] === 1 &&
      !shieldedStones.has(bossTargetStone.idx) &&
      isTargetingBossSkill(bossNextSkill);

    const urgentNotice = bossCharge >= 2 && !goldenBarrier
      ? (targetedRedStone
        ? `<div class="g5-dlg-urgent">🎯 阿蓝下回合将对标红黑子 ${escapeHtml(coordLabel(bossTargetStone.idx))} 发动【${escapeHtml(bossNextSkill.icon)} ${escapeHtml(bossNextSkill.name)}】！答对必刷「🛡️ 金身护盾 / 🚫 破招」反制！</div>`
        : `<div class="g5-dlg-urgent">⚠️ 阿蓝下回合必放【${escapeHtml(bossNextSkill.icon)} ${escapeHtml(bossNextSkill.name)}】（${escapeHtml(bossNextSkill.effect)}）！答对必刷「金身护盾 / 破招打断」反制！</div>`)
      : '';

    dlg.innerHTML = `
      <div class="g5-dlg-head">
        ${diffPillHtml}
        <span class="g5-dlg-reward-tag ${isHard ? 'is-hard' : ''}">
          ${isHard ? '🔥 高难大奖：抽 2 张技能 或 SSR 终极反制！' : '🎁 答对抽 1 张强力技能卡'}
        </span>
      </div>
      ${urgentNotice}
      <h3 class="g5-dlg-q">${escapeHtml(q.q)}</h3>
      <div class="g5-dlg-opts">
        ${orderedIdxList.map((origIdx, dispIdx) => {
          const isIdk = origIdx === q.idkIndex;
          const letter = String.fromCharCode(65 + dispIdx);
          return `
            <button type="button" class="g5-opt-btn ${isIdk ? 'ljq-idk-btn' : ''}" data-oidx="${origIdx}">
              <span>${letter}. ${escapeHtml(q.options[origIdx])}</span>
              ${isIdk ? '<span class="ljq-idk-tag">🎲 命运轮盘</span>' : ''}
            </button>
          `;
        }).join('')}
      </div>
      <button type="button" id="g5-q-cancel" class="g5-dlg-cancel">先看棋盘，稍后再答</button>
    `;

    $('g5-q-cancel').onclick = () => dlg.close();

    dlg.querySelectorAll('button[data-oidx]').forEach(btn => {
      btn.onclick = () => {
        const origIdx = Number(btn.dataset.oidx);
        quizUsedThisTurn = true;
        turnsWithoutQuiz = 0;

        // Option D: 我不知道 / 谁在乎 -> LJQuizCore Random Roulette!
        if (origIdx === q.idkIndex) {
          dlg.close();
          if (core && typeof core.rollRoulette === 'function') {
            core.rollRoulette({
              gameEffects: {
                buff: {
                  title: '神抽降临 · 获赠 SSR 技能卡！',
                  desc: '命运站在你这边，直接塞给你一张高阶神技！',
                },
                neutral: {
                  title: '棋盘静默 · 无事发生',
                  desc: '阿蓝没加怒气，你也没抽卡，稳健继续下棋。',
                },
                penalty: {
                  title: '阿蓝暴怒 · 蓄力 +2 格！',
                  desc: '敢说谁在乎？阿蓝直接飙升 2 格大招蓄力！',
                },
              },
              onComplete(res) {
                if (session) session.record(q, origIdx, res);
                if (res && res.kind === 'buff') {
                  addCardToHand(SKILLS.ssr_supreme);
                  SFX.ssr();
                  showCenterCutIn('🎲 命运神抽！', '获赠 SSR【👑 终极反制】！', '清空阿蓝全部蓄力 + 连落两子，立刻收进右侧卡槽！', 'ssr');
                  setStatus('🎲 命运轮盘触发神抽！已获得 SSR【👑 终极反制】！');
                } else if (res && res.kind === 'penalty') {
                  SFX.oops();
                  shakeBoard(true);
                  addBossCharge(2, `💥 命运轮盘惩罚！阿蓝暴怒蓄力 +2（当前 ${Math.min(3, bossCharge + 2)}/3）！`);
                } else {
                  setStatus('🌀 棋盘静默，无事发生。继续稳健落子吧！');
                }
                renderAll();
              },
            });
          } else {
            setStatus('🌀 命运轮盘无事发生，继续下棋。');
            renderAll();
          }
          return;
        }

        // RIGHT ANSWER! (Check LJQuizCore.getSignatureEgg(q) for 8 iconic verified question easter eggs!)
        if (origIdx === q.answer) {
          if (session) session.record(q, origIdx);
          const sigEgg = (core && typeof core.getSignatureEgg === 'function')
            ? core.getSignatureEgg(q)
            : (q && q.egg ? q.egg : null);
          const eggEffect = triggerSignatureEggReward(sigEgg);
          renderAll();
          if (isHard) {
            SFX.ssr();
            openHardRewardModal(q, eggEffect);
          } else {
            if (!eggEffect) SFX.playerSkill();
            openStandardSkillPickModal(q, eggEffect);
          }
          return;
        }

        // WRONG ANSWER -> Reveals roast + true answer + adds +1 Charge Orb to Alan!
        if (session) session.record(q, origIdx);
        SFX.oops();
        shakeBoard(false);
        addBossCharge(1);
        renderAll();
        openWrongAnswerModal(q);
      };
    });

    dlg.showModal();
  }

  function openStandardSkillPickModal(q, eggEffect = null) {
    const dlg = $('g5-dlg');
    const guaranteeTopTier = Boolean(eggEffect && eggEffect.guaranteeTopTier);
    const choices = pickSkillCandidates(3, { guaranteeTopTier });
    const bossThreat = bossCharge >= 2 && !goldenBarrier;

    dlg.innerHTML = `
      <div class="g5-dlg-kicker ${eggEffect ? 'is-hard' : ''}">${eggEffect ? '🎉 名场面彩蛋触发 · 额外福利 + 抽技能！' : '✨ 答对啦 · 任选 1 张技能入槽'}</div>
      <h3 class="g5-dlg-title">${guaranteeTopTier ? '彩蛋福利 · 保底顶级神技任选 1 张！' : '选择你的战术技能卡'}</h3>
      ${renderEggBannerHtml(eggEffect)}
      <div class="g5-dlg-roast"><strong>💡 ${escapeHtml(q.roast || q.fact || '答得漂亮！')}</strong></div>
      <div class="g5-pick-grid">
        ${choices.map((sk, idx) => {
          const isCounter = bossThreat && (sk.id === 'shield' || sk.id === 'interrupt' || sk.ssr);
          const recTag = sk.ssr
            ? '<span class="g5-pick-rec">✨ 彩蛋保底 · 顶级 SSR 神技</span>'
            : (isCounter ? '<span class="g5-pick-rec">⚡ 阿蓝即将放大招 · 推荐反制</span>' : '');
          return `
            <button type="button" class="g5-pick-btn ${sk.ssr ? 'is-ssr' : ''}" style="--pk-bg:${sk.bg}" data-pick="${idx}">
              <span class="g5-pick-ico">${sk.icon}</span>
              <span class="g5-pick-body">
                <strong>${escapeHtml(sk.name)} ${sk.ssr ? '<span class="g5-card-ssr-tag">SSR</span>' : ''}</strong>
                <small>${escapeHtml(sk.effect)}</small>
                ${recTag}
              </span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    dlg.querySelectorAll('button[data-pick]').forEach(btn => {
      btn.onclick = () => {
        const chosen = choices[Number(btn.dataset.pick)];
        addCardToHand(chosen);
        dlg.close();
        if (chosen.ssr) SFX.ssr();
        else SFX.playerSkill();
        if (eggEffect) {
          showCenterCutIn(
            '✨ SIGNATURE EGG!',
            eggEffect.title,
            `已选【${chosen.icon} ${chosen.name}】入槽！`,
            'ssr',
            1100
          );
          showActionToast(`${eggEffect.toast} 已选【${chosen.icon} ${chosen.name}】入槽！`, 'ssr', 3800);
          setStatus(`${eggEffect.toast} 并抽中【${chosen.icon} ${chosen.name}】！`);
        } else {
          setStatus(`已抽中【${chosen.icon} ${chosen.name}】，点击棋盘旁技能卡即可 1 键发动！`);
        }
        renderAll();
      };
    });

    if (!dlg.open) dlg.showModal();
  }

  function openHardRewardModal(q, eggEffect = null) {
    const dlg = $('g5-dlg');
    const twoCards = pickSkillCandidates(2, { guaranteeTopTier: Boolean(eggEffect && eggEffect.guaranteeTopTier) });

    dlg.innerHTML = `
      <div class="g5-dlg-kicker is-hard">${eggEffect ? '🔥 高难题 + 名场面彩蛋 · 双倍狂喜！' : '🔥 高难题答对 · 铁粉级大奖二选一！'}</div>
      <h3 class="g5-dlg-title">任选：SSR 终极反制 OR 连抽 2 张技能！</h3>
      ${renderEggBannerHtml(eggEffect)}
      <div class="g5-dlg-roast"><strong>💡 ${escapeHtml(q.roast || q.fact || '硬核铁粉！')}</strong></div>
      <div class="g5-pick-grid">
        <button type="button" class="g5-pick-btn is-ssr" id="g5-pick-ssr">
          <span class="g5-pick-ico">👑</span>
          <span class="g5-pick-body">
            <strong>SSR 终极反制 <span class="g5-card-ssr-tag">SSR</span></strong>
            <small>${escapeHtml(SKILLS.ssr_supreme.effect)}</small>
            <span class="g5-pick-rec">👑 至尊反杀神技</span>
          </span>
        </button>
        <button type="button" class="g5-pick-btn" style="--pk-bg:#eef2ff" id="g5-pick-two">
          <span class="g5-pick-ico">${twoCards[0].icon}</span>
          <span class="g5-pick-body">
            <strong>🎁 连拿 2 张强力技能</strong>
            <small>【${escapeHtml(twoCards[0].icon)} ${escapeHtml(twoCards[0].name)} · ${escapeHtml(twoCards[0].shortEffect)}】+【${escapeHtml(twoCards[1].icon)} ${escapeHtml(twoCards[1].name)} · ${escapeHtml(twoCards[1].shortEffect)}】</small>
          </span>
        </button>
      </div>
    `;

    $('g5-pick-ssr').onclick = () => {
      addCardToHand(SKILLS.ssr_supreme);
      dlg.close();
      SFX.ssr();
      if (eggEffect) {
        showCenterCutIn('✨ SIGNATURE EGG!', eggEffect.title, 'SSR【👑 终极反制】已收入卡槽！', 'ssr', 1100);
        showActionToast(`${eggEffect.toast} SSR【👑 终极反制】已入槽！`, 'ssr', 3800);
        setStatus(`${eggEffect.toast} SSR【终极反制】已入槽！`);
      } else {
        setStatus('👑 高难大奖！SSR【终极反制】已入槽，随时一键清空阿蓝蓄力+连落两子！');
      }
      renderAll();
    };
    $('g5-pick-two').onclick = () => {
      addCardToHand(twoCards[0]);
      addCardToHand(twoCards[1]);
      dlg.close();
      SFX.playerSkill();
      if (eggEffect) {
        showCenterCutIn('✨ SIGNATURE EGG!', eggEffect.title, `【${twoCards[0].name}】+【${twoCards[1].name}】已入槽！`, 'ssr', 1100);
        showActionToast(`${eggEffect.toast} 已获【${twoCards[0].name}】+【${twoCards[1].name}】！`, 'ssr', 3800);
        setStatus(`${eggEffect.toast} 已将【${twoCards[0].name}】与【${twoCards[1].name}】收入卡槽！`);
      } else {
        setStatus(`🎁 高难双抽！已将【${twoCards[0].name}】与【${twoCards[1].name}】同时收入卡槽！`);
      }
      renderAll();
    };

    if (!dlg.open) dlg.showModal();
  }

  function openWrongAnswerModal(q) {
    const dlg = $('g5-dlg');
    const trueAns = q.options[q.answer] || '';
    const extraAlert = bossCharge >= 2
      ? `（⚠️ 阿蓝蓄力已达 ${bossCharge}/3，即将发动【${bossNextSkill.icon} ${bossNextSkill.name}】：${bossNextSkill.effect}！）`
      : `（当前蓄力 ${bossCharge}/3）`;

    dlg.innerHTML = `
      <div class="g5-dlg-kicker is-wrong">💥 答错了 · 阿蓝趁机蓄力 +1！</div>
      <h3 class="g5-dlg-title">正确答案：${escapeHtml(trueAns)}</h3>
      <div class="g5-dlg-roast">${escapeHtml(q.roast || `其实他${q.fact || ''}。`)}</div>
      <div class="g5-wrong-charge-box">⚡ 阿蓝大招蓄力 +1 格！${escapeHtml(extraAlert)}</div>
      <button type="button" id="g5-wrong-ok" class="g5-dlg-primary">记住了，继续下棋 →</button>
    `;

    $('g5-wrong-ok').onclick = () => {
      dlg.close();
      setStatus(`答错触发阿蓝蓄力 +1（${bossCharge}/3）！稳住阵脚继续落子！`);
      renderAll();
    };
    if (!dlg.open) dlg.showModal();
  }

  // ===== END OF GAME: 1.2s WINNING-LINE FREEZE -> CENTERED REMATCH CARD =====
  function formatWinSpan(line) {
    if (!line || line.length < 2) return '';
    return `${coordLabel(line[0])}–${coordLabel(line[line.length - 1])}`;
  }

  function endReasonText(result, line) {
    const span = formatWinSpan(line);
    if (result === 'win') {
      return span ? `🏆 击败阿蓝 · 黑子在 ${span} 连成五子` : '🏆 击败阿蓝 · 黑子五连制胜！';
    }
    if (result === 'draw') return '🤝 满盘平局 · 你与阿蓝棋逢对手';
    return span ? `💔 惜败阿蓝 · 白子在 ${span} 连成五子` : '💔 惜败阿蓝 · 白子五连绝杀';
  }

  function clearEndPresentation() {
    const banner = $('g5-end-banner');
    const card = $('g5-end-card');
    const fx = $('g5-end-fx');
    const wrap = $('g5-board-wrap');
    if (banner) {
      banner.hidden = true;
      banner.textContent = '';
      banner.className = 'g5-end-banner';
    }
    if (card) card.hidden = true;
    if (fx) {
      fx.hidden = true;
      fx.innerHTML = '';
    }
    if (wrap) wrap.classList.remove('is-end-win', 'is-end-lose', 'is-end-draw');
    endOverlayVisible = false;
  }

  function spawnEndAtmosphere(result) {
    const fx = $('g5-end-fx');
    if (!fx) return;
    fx.hidden = false;
    fx.innerHTML = '';
    fx.className = `g5-end-fx is-${result}`;
    if (result === 'win') {
      const bits = [];
      for (let i = 0; i < 22; i++) {
        const left = 6 + ((i * 17) % 88);
        const delay = (i % 7) * 0.06;
        const hue = i % 3 === 0 ? '#ffce19' : (i % 3 === 1 ? '#fde047' : '#fb7185');
        bits.push(`<span class="g5-confetti" style="left:${left}%;animation-delay:${delay}s;background:${hue}"></span>`);
      }
      fx.innerHTML = bits.join('');
    } else if (result === 'lose') {
      fx.innerHTML = '<span class="g5-end-alert-veil"></span>';
    }
  }

  function showEndOverlay() {
    if (!gameOver || !endOverlayReady) return;
    const card = $('g5-end-card');
    if (!card) return;
    $('g5-end-title').textContent = lastResult === 'win'
      ? '🏆 击败阿蓝'
      : (lastResult === 'draw' ? '🤝 满盘平局' : '💔 惜败阿蓝');
    $('g5-end-reason').textContent = endReasonText(lastResult, winLine);
    card.hidden = false;
    endOverlayVisible = true;
    setStatus(`${endReasonText(lastResult, winLine)} · 可点「🔄 再来一局」或查看撕纸纪念卡`);
  }

  function hideEndOverlay() {
    const card = $('g5-end-card');
    if (card) card.hidden = true;
    endOverlayVisible = false;
    if (gameOver) setStatus('👀 已隐藏浮卡，点棋盘或底部条可随时呼回结算卡。');
  }

  function recallEndOverlayIfNeeded() {
    if (gameOver && endOverlayReady && !endOverlayVisible) showEndOverlay();
  }

  function closeTornResultIfOpen() {
    document.querySelectorAll('.ljq-result-backdrop').forEach(el => el.remove());
    const dlg = $('g5-dlg');
    if (dlg && dlg.open) dlg.close();
  }

  function showTornResultModal() {
    const core = window.LJQuizCore;
    const session = ensureQuizSession(false);
    const isWin = lastResult === 'win';
    const isDraw = lastResult === 'draw';
    const stats = session ? session.getStats() : { right: 0, total: 0 };

    const outcomeLine = isWin
      ? '你在技能五子棋上击败了梁敬。但他不一定服气。'
      : (isDraw
        ? '13×13 满盘激战平局！你与阿蓝棋逢对手，再来一局决胜负！'
        : '被阿蓝的高频大招连招带走了——下局多答高难题抽 SSR 反制盾！');

    if (core && typeof core.showResultModal === 'function') {
      core.showResultModal({
        session,
        gameId: 'gomoku',
        stampKey: 'gomoku',
        gameName: '♟️ 13×13 技能五子棋',
        outcomeLine,
        recordBucket: 'gomoku',
        recordBucketLabel: '13×13 技能五子棋',
        recordTag: isWin ? '胜' : (isDraw ? '平' : '负'),
        score: isWin ? Math.max(100, 320 - moves * 2 + mySkills * 15) : moves,
        extraMetrics: [
          { label: '总手数', value: `${moves} 手` },
          { label: '技能交锋', value: `你${mySkills} : 蓝${aiSkills}` },
          { label: '答题正确', value: `${stats.right}/${stats.total}` },
        ],
        onReplay: () => startGame(),
        onClose: () => {
          if (gameOver) showEndOverlay();
        },
      });
      return;
    }

    // Minimal fallback if LJQuizCore is absent
    const dlg = $('g5-dlg');
    dlg.innerHTML = `
      <div class="g5-dlg-kicker">${isWin ? '🏆 胜 利' : (isDraw ? '🤝 平 局' : '💥 落 败')}</div>
      <h3 class="g5-dlg-title">${escapeHtml(outcomeLine)}</h3>
      <p class="g5-dlg-roast">总手数：${moves} 手 · 技能交锋：你 ${mySkills} : 蓝 ${aiSkills}</p>
      <button type="button" id="g5-fb-replay" class="g5-dlg-primary">🔄 再来一局</button>
    `;
    $('g5-fb-replay').onclick = () => { dlg.close(); startGame(); };
    dlg.showModal();
  }

  function endMatch(result, line) {
    clearTimers();
    gameOver = true;
    lastResult = result;
    winLine = line || [];
    bossTargetStone = null;
    activeCardIdx = -1;
    previewIdx = -1;
    doubleRemaining = 0;
    doubleFirstIdx = -1;
    endOverlayReady = false;
    endOverlayVisible = false;
    closeTornResultIfOpen();
    clearEndPresentation();

    const wrap = $('g5-board-wrap');
    const banner = $('g5-end-banner');
    wrap.classList.add(result === 'win' ? 'is-end-win' : (result === 'draw' ? 'is-end-draw' : 'is-end-lose'));
    spawnEndAtmosphere(result);

    if (result === 'win') {
      SFX.win();
      banner.hidden = false;
      banner.className = 'g5-end-banner is-win';
      banner.textContent = '🎉 五连绝杀阿蓝！';
      setStatus(endReasonText('win', winLine));
    } else if (result === 'draw') {
      SFX.shield();
      banner.hidden = false;
      banner.className = 'g5-end-banner is-draw';
      banner.textContent = '🤝 满盘平局！';
      setStatus('🤝 满盘激战平局！');
    } else {
      SFX.oops();
      shakeBoard(true);
      banner.hidden = false;
      banner.className = 'g5-end-banner is-lose';
      banner.textContent = '💔 阿蓝五连绝杀！';
      setStatus(endReasonText('lose', winLine));
    }

    renderAll();

    // Freeze the highlighted 5-in-a-row for ~1.2s so the player can see how the match ended.
    schedule(() => {
      if (!gameOver) return;
      endOverlayReady = true;
      showEndOverlay();
    }, 1200);
  }

  // ===== EXACT POINTER / TOUCH COORDINATE SNAPPING ON 13x13 SVG =====
  function getBoardIndexFromClient(clientX, clientY) {
    const svg = $('g5-svg');
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    const col = Math.max(0, Math.min(N - 1, Math.round(relX * N - 0.5)));
    const row = Math.max(0, Math.min(N - 1, Math.round(relY * N - 0.5)));
    return row * N + col;
  }

  function bindBoardEvents() {
    const svg = $('g5-svg');

    svg.addEventListener('pointerdown', ev => {
      if (gameOver) {
        recallEndOverlayIfNeeded();
        return;
      }
      if (!myTurn) return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      const idx = getBoardIndexFromClient(ev.clientX, ev.clientY);
      if (idx < 0) return;
      pointerPressIdx = idx;
      pointerPressX = ev.clientX;
      pointerPressY = ev.clientY;
      pointerMoved = false;
      if (ev.pointerType !== 'mouse') {
        ev.preventDefault();
        try { svg.setPointerCapture(ev.pointerId); } catch {}
      }
      hoverIdx = idx;
      renderBoardSvg();
    });

    svg.addEventListener('pointermove', ev => {
      if (!myTurn || gameOver) return;
      const idx = getBoardIndexFromClient(ev.clientX, ev.clientY);
      if (pointerPressIdx >= 0) {
        const dx = ev.clientX - pointerPressX;
        const dy = ev.clientY - pointerPressY;
        if ((dx * dx + dy * dy) > 144) pointerMoved = true;
        if (ev.pointerType !== 'mouse') ev.preventDefault();
      }
      if (ev.pointerType === 'mouse' || pointerPressIdx >= 0) {
        if (idx !== hoverIdx) {
          hoverIdx = idx;
          renderBoardSvg();
        }
      }
    });

    svg.addEventListener('pointerup', ev => {
      if (pointerPressIdx < 0) return;
      const moved = pointerMoved;
      pointerPressIdx = -1;
      pointerMoved = false;
      try { svg.releasePointerCapture(ev.pointerId); } catch {}
      const idx = getBoardIndexFromClient(ev.clientX, ev.clientY);
      if (moved) {
        hoverIdx = ev.pointerType === 'mouse' ? idx : -1;
        renderBoardSvg();
        return;
      }
      hoverIdx = ev.pointerType === 'mouse' ? idx : -1;
      if (idx >= 0) executeAt(idx);
    });
    svg.addEventListener('pointercancel', () => {
      pointerPressIdx = -1;
      pointerMoved = false;
      hoverIdx = -1;
      renderBoardSvg();
    });
    svg.addEventListener('pointerleave', () => {
      if (pointerPressIdx < 0) {
        hoverIdx = -1;
        renderBoardSvg();
      }
    });
  }

  // ===== START / RESET MATCH =====
  function startGame() {
    clearTimers();
    ensureQuizSession(true);
    board.fill(0);
    shieldedStones.clear();
    playerMoveOrder = [];
    catSealOrigin = -1;
    catSealTurns = 0;
    protocolLockIdx = -1;
    protocolLockTurns = 0;
    history = [];
    activeVfx = [];
    $('g5-float-layer').innerHTML = '';
    $('g5-cutin').classList.remove('show');

    round = 1;
    moves = 0;
    mySkills = 0;
    aiSkills = 0;
    myTurn = true;
    gameOver = false;
    lastResult = null;
    doubleRemaining = 0;
    doubleFirstIdx = -1;
    endOverlayReady = false;
    endOverlayVisible = false;
    closeTornResultIfOpen();
    clearEndPresentation();
    goldenBarrier = false;
    quizUsedThisTurn = false;
    turnsWithoutQuiz = 0;
    freeUndosLeft = FREE_UNDO_MAX;
    activeCardIdx = -1;
    lastMove = -1;
    recentAiMoves = [];
    recentPlayerMoves = [];
    recentBossEffect = null;
    clearActionToast();
    winLine = [];
    previewIdx = -1;
    hoverIdx = -1;
    pointerPressIdx = -1;
    pointerMoved = false;

    // Alan starts at 1/3 Charge so his first 2/3 Red Alert triggers after Turn 1 and first Boss Ult fires on Turn 2!
    bossCharge = 1;
    lastFilledOrb = -1;
    lastBossSkillId = '';
    bossTargetStone = null;
    bossSkillBag = [...BOSS_SKILLS].sort(() => Math.random() - 0.5);
    // Start with a flashy opening telegraphed skill (prefer convert / double / cat / lock3gpp)
    rollNextBossSkill(false);

    // Give player 1 starter Shield card so the right-side skill dock is immediately tactile & ready for Turn-2 counterplay!
    hand = [SKILLS.shield];
    saveSnapshot();

    setStatus('单击交叉点立刻落黑子！阿蓝每回合蓄力 +1，满 3 格必放强力大招！');
    renderAll();
  }

  function onFreeUndoClick() {
    if (!myTurn || gameOver) return;
    if (freeUndosLeft <= 0) {
      setStatus('本局免费悔棋次数已用完。');
      return;
    }
    if (!canUndoLastRound()) {
      setStatus('还没有可撤销的上一步。');
      return;
    }
    if (!undoLastRound()) return;
    freeUndosLeft--;
    SFX.undo();
    showActionToast(`↩️ 免费悔棋成功！已撤回上一步与阿蓝回应，还剩 ${freeUndosLeft} 次`, 'confirm', 3200);
    setStatus(`↩️ 免费悔棋成功！棋盘、蓄力、标靶与手牌已恢复，还剩 ${freeUndosLeft} 次。`);
    renderAll();
  }

  // ===== BIND CONTROLS =====
  $('g5-quiz-btn').onclick = openQuizModal;
  $('g5-free-undo-btn').onclick = onFreeUndoClick;
  $('g5-restart-btn').onclick = startGame;
  $('g5-report-btn').onclick = () => {
    if (gameOver) showTornResultModal();
  };
  $('g5-end-replay').onclick = () => startGame();
  $('g5-end-ticket').onclick = () => {
    if (gameOver) showTornResultModal();
  };
  $('g5-end-hide').onclick = () => hideEndOverlay();
  $('g5-end-card').addEventListener('click', ev => {
    ev.stopPropagation();
  });
  document.querySelector('.g5-footer-bar').addEventListener('click', ev => {
    if (ev.target.closest('button')) return;
    recallEndOverlayIfNeeded();
  });
  $('g5-target-cancel').onclick = () => {
    activeCardIdx = -1;
    previewIdx = -1;
    setStatus('已取消技能，点棋盘交叉点正常落子。');
    renderAll();
  };
  $('g5-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    $('g5-sfx-btn').classList.toggle('is-on', sfxOn);
    $('g5-sfx-btn').textContent = sfxOn ? '🔊' : '🔇';
  };

  buildStaticGrid();
  bindBoardEvents();
  startGame();
})();
