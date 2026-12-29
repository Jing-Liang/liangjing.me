(() => {
  const host = document.getElementById('panel-gomoku');
  if (!host) return;

  const N = 13;
  const CELLS = N * N;
  const COLS = 'ABCDEFGHIJKLM';
  const STARS = [
    [3, 3], [9, 3], [6, 6], [3, 9], [9, 9],
  ];
  const LS_KEY = 'lj_gomoku_v4_rec';
  const MAX_ENERGY = 5;
  const MAX_HAND = 6;

  const gx = i => i % N;
  const gy = i => Math.floor(i / N);
  const at = (x, y) => (x < 0 || x >= N || y < 0 || y >= N ? -1 : y * N + x);
  const coordLabel = i => (i < 0 ? '' : `${COLS[gx(i)]}${gy(i) + 1}`);

  const TIERS = [
    { id: 'UR', cls: 't-ur', minWins: 3, title: 'UR · 3GPP 主席·阿蓝克星', sub: '3 胜达成 · 破局神选王' },
    { id: 'SSR', cls: 't-ssr', minWins: 2, title: 'SSR · 蓝猫谈判专家', sub: '2 胜达成 · 熟练用技能反杀' },
    { id: 'SR', cls: 't-sr', minWins: 1, title: 'SR · 逆风翻盘老友', sub: '1 胜达成 · 懂阿蓝才能赢' },
    { id: 'R', cls: 't-r', minWins: 0, title: 'R · 初入棋局挑战者', sub: '答题三选一拿技能破局！' },
  ];

  // Exactly the 8 skills approved by Liangjing
  const SKILLS = {
    remove: {
      id: 'remove',
      icon: '💥',
      short: '移除',
      name: '移除白子',
      cost: 1,
      bg: '#fee2e2',
      mode: 'enemy',
      confirmText: '确认移除',
      desc: '移除阿蓝的一颗白子。',
    },
    convert: {
      id: 'convert',
      icon: '🀄',
      short: '策反',
      name: '红中碰·策反',
      cost: 2,
      bg: '#ffd1dc',
      mode: 'enemy',
      confirmText: '确认策反',
      desc: '把阿蓝的一颗白子变成你的黑子。',
    },
    undo: {
      id: 'undo',
      icon: '⏪',
      short: '悔棋',
      name: '时光悔棋',
      cost: 1,
      bg: '#e0f2fe',
      mode: 'instant_undo',
      confirmText: '确认悔棋',
      desc: '撤回上一轮你和阿蓝的落子与局势。',
    },
    double: {
      id: 'double',
      icon: '⚡',
      short: '连下',
      name: '双机位连拍',
      cost: 2,
      bg: '#ede9fe',
      mode: 'instant_double',
      confirmText: '确认连下',
      desc: '本回合连续落下 2 颗黑子。',
    },
    stealth: {
      id: 'stealth',
      icon: '👻',
      short: '隐身',
      name: '隐身落子',
      cost: 1,
      bg: '#e0e7ff',
      mode: 'empty',
      confirmText: '确认隐身落子',
      desc: '下一颗只有你看得见的黑子，可偷偷凑五连；阿蓝下到同一点会把它踩出并拿掉。',
    },
    scan: {
      id: 'scan',
      icon: '📡',
      short: '扫描',
      name: '扫描 5×5',
      cost: 1,
      bg: '#cffafe',
      mode: 'area5',
      confirmText: '确认扫描 5×5',
      desc: '查看一片 5×5 区域，把隐身子和炸弹全部照出来。',
    },
    bomb: {
      id: 'bomb',
      icon: '💣',
      short: '炸弹',
      name: '埋炸弹',
      cost: 1,
      bg: '#ffedd5',
      mode: 'empty',
      confirmText: '确认埋炸弹',
      desc: '在空位埋雷，之后谁踩到，周围 3×3 的黑白子一起炸掉。',
    },
    shuffle: {
      id: 'shuffle',
      icon: '🎲',
      short: '重排',
      name: '3×3 随机重排',
      cost: 2,
      bg: '#f3e8ff',
      mode: 'area3',
      confirmText: '确认重排 3×3',
      desc: '选一片 3×3，里面的棋子随机换位置，可能伤到双方。',
    },
  };
  const SKILL_LIST = Object.values(SKILLS);

  // Clear Boss abilities matched to the 8-skill counterplay loop
  const BOSS_SKILLS = [
    {
      id: 'cat',
      icon: '🐱',
      name: '蓝猫压盘',
      short: '3×3 封9点',
      desc: '蓝猫压住 3×3 共 9 个交叉点，持续 2 回合，这些点不能落子。',
    },
    {
      id: 'bomb',
      icon: '💣',
      name: '暗中埋雷',
      short: '隐藏炸弹',
      desc: '阿蓝在空位偷偷埋下 1 颗炸弹，谁踩到周围 3×3 全炸掉（可用扫描照出）。',
    },
    {
      id: 'stealth',
      icon: '👻',
      name: '隐身白子',
      short: '暗藏白子',
      desc: '阿蓝偷偷落下一颗隐身白子，可凑五连（踩到同一点可踩掉，或用扫描照出）。',
    },
    {
      id: 'double',
      icon: '⚡',
      name: '连下两子',
      short: '双落白子',
      desc: '阿蓝本回合连续落下 2 颗白子强攻！',
    },
  ];

  const QUIZZES = [
    { q: '阿蓝做 5G/6G 通信标准十年，大致攒了多少件全球授权专利？', opts: [{ t: '150+ 件全球授权专利', ok: true }, { t: '不到 15 件', ok: false }, { t: '只有 2 件外观专利', ok: false }], fact: '200+ 篇 3GPP 技术文稿 + 150+ 全球授权专利！' },
    { q: '给阿蓝发微信，最符合现实的朋友体验是？', opts: [{ t: '脑内秒回但手上慢半拍，真见面超真诚', ok: true }, { t: '3 秒必回人肉回复机', ok: false }, { t: '只发 60 秒长语音', ok: false }], fact: '70% INFP 的经典毛病：脑海里回完了忘了点发送！' },
    { q: '阿蓝买过 4 台大疆无人机，最真实的名场面战绩是？', opts: [{ t: '进过广州湖、挂过雅典与老家树、泉州飞丢过 1 台', ok: true }, { t: '零炸机完美老飞手', ok: false }, { t: '买来至今没拆封', ok: false }], fact: '4 次史诗名场面，但新疆航拍真的美哭！' },
    { q: '大学毕业后，阿蓝干过的第一份最反差兼职是？', opts: [{ t: '在传奇扑克当裁判和发牌荷官', ok: true }, { t: '健身房私教', ok: false }, { t: '酒吧驻唱吉他手', ok: false }], fact: '外加四川麻将业余 9 级 + 立直麻将业余 8 级！' },
    { q: '阿蓝家里真正的话事人，一屁股能坐住 9 个交叉点的是？', opts: [{ t: '一只 8.7kg 的蓝猫主子', ok: true }, { t: '一只每天 5 点拆家的柴犬', ok: false }, { t: '一缸安静的锦鲤', ok: false }], fact: '8.7kg 蓝猫，走路自带低音炮！' },
    { q: '阿蓝在加拿大卡尔加里出差，拿着拍风景的相机去干了啥？', opts: [{ t: '给一群通信工程师组的摇滚乐队做多机位全场直播', ok: true }, { t: '通宵拍极光延时摄影', ok: false }, { t: '借给了酒店大堂经理', ok: false }], fact: '一群写标准的工程师在异国舞台摇滚的滚烫夜晚！' },
    { q: '阿蓝抖音播放最高（25.66 万）的爆款视频拍了什么？', opts: [{ t: '把中国无人机交给荷兰小镇小孩拍摄', ok: true }, { t: '极简工位桌面改造', ok: false }, { t: '十小时写 PPT 实录', ok: false }], fact: '荷兰小镇奇遇记，温暖又出圈！' },
    { q: '30 多岁后，阿蓝对“智力竞技与游戏”的新感悟是？', opts: [{ t: '朋友大过输赢，创造游戏比赢更有价值', ok: true }, { t: '每盘必须算出 100% 胜率', ok: false }, { t: '彻底卸载所有游戏', ok: false }], fact: '这也是这个网站小游戏诞生的原因！' },
  ];

  // Synthesized Web Audio
  let sfxOn = true, actx = null;
  function getCtx() {
    if (!sfxOn) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch { return null; }
  }
  function tone(freq, dur, type = 'triangle', vol = 0.11, delay = 0, endFreq = null) {
    const c = getCtx(); if (!c) return;
    const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const SFX = {
    place(me) { tone(me ? 290 : 215, 0.08, 'triangle', 0.14, 0, me ? 135 : 98); },
    preview() { tone(520, 0.04, 'sine', 0.05, 0, 620); },
    bossUlt() { tone(165, 0.34, 'sawtooth', 0.12, 0, 68); tone(230, 0.25, 'square', 0.07, 0.08, 108); },
    gacha() { [440, 554, 659, 880].forEach((f, i) => tone(f, 0.24, 'triangle', 0.11, i * 0.06)); },
    skill() { [392, 587, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.11, i * 0.04)); },
    scan() { tone(420, 0.28, 'sine', 0.1, 0, 1200); tone(840, 0.2, 'sine', 0.08, 0.12, 1480); },
    boom() { tone(120, 0.42, 'sawtooth', 0.18, 0, 36); tone(85, 0.38, 'square', 0.12, 0.05, 28); },
    undo() { [587, 440, 330].forEach((f, i) => tone(f, 0.14, 'sine', 0.1, i * 0.05)); },
    oops() { tone(240, 0.24, 'sawtooth', 0.11, 0, 95); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, 'triangle', 0.13, i * 0.065)); },
  };

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } }
  function saveWin(won) {
    const r = loadRec();
    if (won) r.wins = (r.wins || 0) + 1;
    r.games = (r.games || 0) + 1;
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
  }

  host.innerHTML = `
    <div id="g4-root" class="g4-root">
      <!-- Slim Top Status Bar (board-first, zero clutter) -->
      <div class="g4-topbar">
        <div class="g4-top-left">
          <span id="g4-turn-pill" class="g4-turn-pill">● 轮到你</span>
          <button type="button" id="g4-boss-chip" class="g4-boss-chip" title="点击查看阿蓝下一招说明">
            <span class="g4-boss-name">○ 阿蓝</span>
            <span id="g4-boss-pips" class="g4-boss-pips"></span>
            <span id="g4-boss-next" class="g4-boss-next">下招 🐱</span>
          </button>
        </div>
        <div class="g4-top-right">
          <span id="g4-round-pill" class="g4-round-pill">第 1 回合</span>
          <button type="button" id="g4-sfx-btn" class="g4-icon-btn is-on" aria-label="开关音效" title="开关音效">🔊</button>
          <button type="button" id="g4-rule-btn" class="g4-icon-btn" aria-label="规则与战绩" title="规则与战绩">📖</button>
          <button type="button" id="g4-restart-btn" class="g4-icon-btn" aria-label="重开棋局" title="重开棋局">↻</button>
        </div>
      </div>

      <!-- Unmissable Turn Quiz Reminder Banner (shown when it's player's turn & quiz unused) -->
      <button type="button" id="g4-quiz-banner" class="g4-quiz-banner">
        <span class="g4-qb-pulse" aria-hidden="true"></span>
        <span class="g4-qb-text"><strong>本回合可答题！</strong>答对 3 选 1 拿技能 +1 能量</span>
        <span class="g4-qb-cta">去答题 →</span>
      </button>

      <!-- Active Skill / Cat Alert Strip (only shown when relevant) -->
      <div id="g4-alert-bar" class="g4-alert-bar" hidden>
        <span id="g4-alert-txt"></span>
        <button type="button" id="g4-cancel-skill" class="g4-cancel-btn" hidden>取消技能</button>
      </div>

      <!-- 2-Column Core Stage: ALWAYS Left Skill Rail + Right Main Board (Desktop & Mobile!) -->
      <div id="g4-arena" class="g4-arena">
        <aside class="g4-skill-rail" aria-label="技能栏">
          <div class="g4-energy-chip" id="g4-energy-chip" title="当前技能能量">
            <span class="g4-e-val" id="g4-energy-val">⚡2/5</span>
            <div class="g4-e-pips" id="g4-energy-pips"></div>
          </div>

          <button type="button" id="g4-quiz-btn" class="g4-rail-quiz">
            <span class="g4-rq-dot" id="g4-rq-dot" aria-hidden="true"></span>
            <span class="g4-rq-ico">❓</span>
            <strong class="g4-rq-title">答题</strong>
            <small class="g4-rq-sub">3选1</small>
          </button>

          <div id="g4-hand" class="g4-hand-list"></div>
        </aside>

        <div class="g4-board-col">
          <div class="g4-board-wrap" id="g4-board-wrap">
            <svg id="g4-svg" class="g4-board-svg" viewBox="0 0 1300 1300" role="application" aria-label="13路五子棋盘">
              <defs>
                <radialGradient id="g4-grad-black" cx="32%" cy="26%" r="70%">
                  <stop offset="0%" stop-color="#5a6c70" />
                  <stop offset="55%" stop-color="#1a2c2e" />
                  <stop offset="100%" stop-color="#0b1315" />
                </radialGradient>
                <radialGradient id="g4-grad-white" cx="32%" cy="26%" r="70%">
                  <stop offset="0%" stop-color="#ffffff" />
                  <stop offset="62%" stop-color="#fff9ed" />
                  <stop offset="100%" stop-color="#cfc5b2" />
                </radialGradient>
                <filter id="g4-stone-shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#3c260d" flood-opacity="0.34" />
                </filter>
              </defs>
              <g id="g4-layer-grid"></g>
              <g id="g4-layer-zones"></g>
              <g id="g4-layer-stones"></g>
              <g id="g4-layer-badges"></g>
              <g id="g4-layer-preview"></g>
            </svg>
          </div>

          <!-- Touch Preview Confirmation Bar / Slim Note -->
          <div id="g4-confirm-bar" class="g4-confirm-bar" hidden>
            <span id="g4-confirm-txt">已选 G7 · 再点该点或确认</span>
            <div class="g4-confirm-btns">
              <button type="button" id="g4-confirm-ok" class="g4-confirm-ok">✓ 确认落子</button>
              <button type="button" id="g4-confirm-no" class="g4-confirm-no" aria-label="取消预览">✕</button>
            </div>
          </div>

          <div id="g4-note" class="g4-note-line">点交叉点预览落子，再点确认；左侧随时选技能或答题 3 选 1。</div>
        </div>
      </div>

      <!-- Diagonal Cut-In Banner -->
      <div id="g4-cutin" class="ng-cutin" aria-hidden="true">
        <div class="ng-cutin-inner">
          <span id="g4-cutin-tag" class="ng-cutin-tag">SKILL</span>
          <strong id="g4-cutin-name">技能触发</strong>
          <small id="g4-cutin-sub"></small>
        </div>
      </div>

      <dialog id="g4-dlg" class="ng-dlg"></dialog>
    </div>
  `;

  const $ = id => document.getElementById(id);

  // ===== GAME STATE =====
  let board = new Int8Array(CELLS);   // 0=empty, 1=visible black, 2=visible white
  let stealth = new Map();            // idx -> 1 (player stealth black) | 2 (boss stealth white)
  let bombs = new Map();              // idx -> { owner: 1 | 2, revealed: boolean }
  let catCenter = -1;
  let catTurns = 0;
  let history = [];

  let round = 1;
  let myTurn = true;
  let gameOver = false;
  let extraMoves = 0;
  let myEnergy = 2;
  let bossEnergy = 2;
  let bossSkillIdx = 0;
  let hand = [];
  let activeCardIdx = -1;
  let lastMove = -1;
  let quizUsedThisTurn = false;
  let quizCursor = 0;
  let cardsPlayed = 0;
  let winLine = [];

  // Visual transient effects
  let flashEffect = null; // { type: 'scan'|'boom'|'shuffle', cells: Set<number>, center: number, until: number }
  let recentlyRevealed = new Set();

  // Pointer preview / touch confirm state
  let previewIdx = -1;
  let hoverIdx = -1;
  let pointerDragging = false;
  let dragStartIdx = -1;
  let dragMoved = false;

  // Build static SVG grid once
  function buildStaticGrid() {
    const g = $('g4-layer-grid');
    const parts = [];
    // Subtle coordinate labels along top & left margin
    for (let i = 0; i < N; i++) {
      const p = 50 + i * 100;
      parts.push(`<text x="${p}" y="26" text-anchor="middle" font-size="22" font-weight="700" fill="#7c5b36" opacity="0.58" font-family="ui-monospace,monospace">${COLS[i]}</text>`);
      parts.push(`<text x="20" y="${p + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="#7c5b36" opacity="0.58" font-family="ui-monospace,monospace">${i + 1}</text>`);
    }
    // 13 horizontal + 13 vertical grid lines strictly at 50 + k * 100
    for (let i = 0; i < N; i++) {
      const p = 50 + i * 100;
      const sw = (i === 0 || i === N - 1) ? 4 : 2.6;
      parts.push(`<line x1="50" y1="${p}" x2="1250" y2="${p}" stroke="#6b4e2e" stroke-width="${sw}" stroke-linecap="square" />`);
      parts.push(`<line x1="${p}" y1="50" x2="${p}" y2="1250" stroke="#6b4e2e" stroke-width="${sw}" stroke-linecap="square" />`);
    }
    // 5 exact star points
    for (const [sx, sy] of STARS) {
      parts.push(`<circle cx="${50 + sx * 100}" cy="${50 + sy * 100}" r="11" fill="#52391f" />`);
    }
    g.innerHTML = parts.join('');
  }

  function cloneBombs(map) {
    const m = new Map();
    for (const [k, v] of map.entries()) m.set(k, { ...v });
    return m;
  }

  function snapshot() {
    history.push({
      board: new Int8Array(board),
      stealth: new Map(stealth),
      bombs: cloneBombs(bombs),
      catCenter,
      catTurns,
      bossEnergy,
      bossSkillIdx,
      lastMove,
      round,
    });
    if (history.length > 20) history.shift();
  }

  function catCells() {
    if (catCenter < 0 || catTurns <= 0) return new Set();
    const s = new Set(), cx = gx(catCenter), cy = gy(catCenter);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const idx = at(cx + dx, cy + dy);
        if (idx >= 0) s.add(idx);
      }
    }
    return s;
  }

  function areaCells(centerIdx, radius) {
    const res = [];
    if (centerIdx < 0) return res;
    const cx = gx(centerIdx), cy = gy(centerIdx);
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const ni = at(cx + dx, cy + dy);
        if (ni >= 0) res.push(ni);
      }
    }
    return res;
  }

  function setFlash(type, center, radius, durationMs = 1100) {
    const cells = new Set(areaCells(center, radius));
    flashEffect = { type, center, radius, cells };
    renderBoardSvg();
    clearTimeout(setFlash._t);
    setFlash._t = setTimeout(() => {
      flashEffect = null;
      renderBoardSvg();
    }, durationMs);
  }

  function showCutIn(tag, name, sub, accent = '#ffce19') {
    const el = $('g4-cutin');
    el.style.setProperty('--cut-accent', accent);
    $('g4-cutin-tag').textContent = tag;
    $('g4-cutin-name').textContent = name;
    $('g4-cutin-sub').textContent = sub;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1450);
  }

  function shake(hard = false) {
    const st = $('g4-arena');
    st.classList.remove('ng-shake', 'ng-shake-hard');
    void st.offsetWidth;
    st.classList.add(hard ? 'ng-shake-hard' : 'ng-shake');
  }

  function stoneAt(idx, who) {
    return board[idx] === who || stealth.get(idx) === who;
  }

  function checkWin(who) {
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (let i = 0; i < CELLS; i++) {
      if (!stoneAt(i, who)) continue;
      const x0 = gx(i), y0 = gy(i);
      for (const [dx, dy] of dirs) {
        const line = [i];
        for (let k = 1; k < 5; k++) {
          const ni = at(x0 + dx * k, y0 + dy * k);
          if (ni < 0 || !stoneAt(ni, who)) break;
          line.push(ni);
        }
        if (line.length >= 5) return line;
      }
    }
    return null;
  }

  function countVisibleStones(who) {
    let n = 0;
    for (let i = 0; i < CELLS; i++) if (board[i] === who) n++;
    return n;
  }

  function countAllStones() {
    let n = 0;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== 0 || stealth.has(i)) n++;
    }
    return n;
  }

  function hasHiddenOrHazardOnBoard() {
    return stealth.size > 0 || bombs.size > 0;
  }

  // ===== AI VIEW & STRONG 2-PLY EVALUATOR =====
  // Alan CANNOT see player's stealth black stones or unrevealed player bombs!
  function buildAiBoardView() {
    const view = new Int8Array(board);
    for (const [idx, owner] of stealth.entries()) {
      if (owner === 2 && view[idx] === 0) view[idx] = 2; // Alan sees his own stealth white stones
    }
    return view;
  }

  function aiAvoidSet() {
    const avoid = catCells();
    for (const [idx, b] of bombs.entries()) {
      // Alan avoids his own bombs and bombs already revealed by scan,
      // but CANNOT see unrevealed player bombs so he can walk into them!
      if (b.owner === 2 || b.revealed) avoid.add(idx);
    }
    return avoid;
  }

  function evalLinePattern(idx, who, bArr) {
    const x0 = gx(idx), y0 = gy(idx);
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    let score = 0, open3 = 0, half4 = 0;

    for (const [dx, dy] of dirs) {
      let cnt = 1, openEnds = 0, jumpCnt = 0;
      for (const s of [-1, 1]) {
        let gapUsed = false;
        for (let k = 1; k <= 5; k++) {
          const ni = at(x0 + dx * k * s, y0 + dy * k * s);
          if (ni < 0) break;
          const v = bArr[ni];
          if (v === who) {
            if (!gapUsed) cnt++; else jumpCnt++;
          } else if (v === 0) {
            if (!gapUsed && k <= 3) {
              const nextI = at(x0 + dx * (k + 1) * s, y0 + dy * (k + 1) * s);
              if (nextI >= 0 && bArr[nextI] === who) {
                gapUsed = true; continue;
              }
            }
            openEnds++;
            break;
          } else {
            break;
          }
        }
      }
      const eff = cnt + (jumpCnt > 0 ? Math.min(jumpCnt, 1) : 0);
      if (cnt >= 5) score += 2000000;
      else if (cnt === 4 && openEnds === 2) score += 160000;
      else if ((cnt === 4 && openEnds === 1) || (eff >= 4 && jumpCnt > 0 && openEnds >= 1)) { half4++; score += 14000; }
      else if (cnt === 3 && openEnds === 2) { open3++; score += 11000; }
      else if (eff === 3 && openEnds === 2) { open3++; score += 6200; }
      else if (cnt === 3 && openEnds === 1) score += 1100;
      else if (cnt === 2 && openEnds === 2) score += 950;
      else if (cnt === 2 && openEnds === 1) score += 140;
    }
    if (half4 >= 2 || (half4 >= 1 && open3 >= 1)) score += 95000;
    else if (open3 >= 2) score += 65000;
    const centerDist = Math.abs(x0 - 6) + Math.abs(y0 - 6);
    return score + Math.max(0, 18 - centerDist);
  }

  function getAiCandidates(view, avoid) {
    const cands = new Set();
    let hasAny = false;
    for (let i = 0; i < CELLS; i++) {
      if (view[i] === 0) continue;
      hasAny = true;
      const x0 = gx(i), y0 = gy(i);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ni = at(x0 + dx, y0 + dy);
          if (ni >= 0 && view[ni] === 0 && !avoid.has(ni)) cands.add(ni);
        }
      }
    }
    if (!hasAny && !avoid.has(6 * N + 6)) cands.add(6 * N + 6);
    if (!cands.size) {
      for (let i = 0; i < CELLS; i++) if (view[i] === 0 && !avoid.has(i)) cands.add(i);
    }
    return [...cands];
  }

  function pickStrongAiMove() {
    const view = buildAiBoardView();
    const avoid = aiAvoidSet();
    const cands = getAiCandidates(view, avoid);
    if (!cands.length) return -1;

    let mustBlock = -1, maxDef = -1;
    const scored = [];
    for (const i of cands) {
      const atk = evalLinePattern(i, 2, view);
      if (atk >= 2000000) return i;
      const def = evalLinePattern(i, 1, view);
      if (def >= 2000000) return i;
      if (def > maxDef) { maxDef = def; mustBlock = i; }
      scored.push({ i, base: atk * 1.18 + def * 1.05, atk, def });
    }
    scored.sort((a, b) => b.base - a.base);
    if (scored[0].atk >= 150000) return scored[0].i;
    if (maxDef >= 150000) return mustBlock;

    const top = scored.slice(0, 10);
    let bestMove = top[0].i, bestNet = -Infinity;
    for (const cand of top) {
      view[cand.i] = 2;
      let worstReply = 0;
      const replies = getAiCandidates(view, avoid);
      for (const r of replies) {
        const pAtk = evalLinePattern(r, 1, view);
        if (pAtk > worstReply) worstReply = pAtk;
        if (worstReply >= 150000) break;
      }
      view[cand.i] = 0;
      const net = cand.atk * 1.24 + cand.def * 0.92 - worstReply * 0.85 + Math.random() * 12;
      if (net > bestNet) { bestNet = net; bestMove = cand.i; }
    }
    return bestMove;
  }

  function findBestPlayerAnchor() {
    const view = buildAiBoardView();
    let best = -1, bestS = -1;
    for (let i = 0; i < CELLS; i++) {
      if (view[i] !== 1) continue;
      view[i] = 0;
      const s = evalLinePattern(i, 1, view);
      view[i] = 1;
      if (s > bestS) { bestS = s; best = i; }
    }
    return best;
  }

  // ===== BOMB DETONATION (3x3 clears all black & white stones) =====
  function detonateBomb(centerIdx, whoStepped) {
    bombs.delete(centerIdx);
    const blast = areaCells(centerIdx, 1);
    let cleared = 0;
    for (const ni of blast) {
      if (board[ni] !== 0) { board[ni] = 0; cleared++; }
      if (stealth.has(ni)) { stealth.delete(ni); cleared++; }
      recentlyRevealed.delete(ni);
    }
    if (lastMove >= 0 && blast.includes(lastMove)) lastMove = -1;
    SFX.boom();
    shake(true);
    setFlash('boom', centerIdx, 1, 950);
    const stepper = whoStepped === 1 ? '你' : '阿蓝';
    showCutIn('💣 炸弹引爆！', `${stepper}踩中了炸弹！`, `以 ${coordLabel(centerIdx)} 为中心 3×3 共炸掉 ${cleared} 颗黑白子！`, '#f97316');
    $('g4-note').textContent = `💣 ${stepper}在 ${coordLabel(centerIdx)} 踩到炸弹！周围 3×3 的黑白子全部炸飞（共 ${cleared} 颗）！`;
  }

  // ===== SKILL VALIDATION & TARGETING =====
  function isSkillUsableNow(sk) {
    if (sk.id === 'remove' || sk.id === 'convert') return countVisibleStones(2) > 0;
    if (sk.id === 'undo') return history.length > 0;
    if (sk.id === 'shuffle') return countAllStones() >= 1;
    return true;
  }

  function getActiveSkill() {
    return activeCardIdx >= 0 ? hand[activeCardIdx] : null;
  }

  function validateTarget(idx) {
    if (idx < 0 || idx >= CELLS) return { ok: false, reason: '请点棋盘交叉点。' };
    const blocked = catCells();
    const sk = getActiveSkill();

    if (!sk) {
      if (blocked.has(idx)) {
        return { ok: false, reason: `🐱 蓝猫压住这 3×3 共 9 个交叉点，剩 ${catTurns} 回合内不能落子。` };
      }
      if (board[idx] !== 0) return { ok: false, reason: '这个交叉点已有棋子，请选择空交叉点。' };
      if (stealth.get(idx) === 1) return { ok: false, reason: '这里已有你的隐身黑子。' };
      return { ok: true, label: '确认落子' };
    }

    if (sk.mode === 'enemy') {
      if (board[idx] !== 2) return { ok: false, reason: `【${sk.name}】请选择棋盘上高亮的阿蓝白子。` };
      return { ok: true, label: sk.confirmText };
    }
    if (sk.mode === 'empty') {
      if (blocked.has(idx)) {
        return { ok: false, reason: `🐱 蓝猫压住这 3×3 共 9 个交叉点，不能在此使用【${sk.name}】。` };
      }
      if (board[idx] !== 0 || stealth.get(idx) === 1) {
        return { ok: false, reason: `【${sk.name}】请选择空白交叉点。` };
      }
      if (sk.id === 'bomb' && bombs.has(idx) && (bombs.get(idx).owner === 1 || bombs.get(idx).revealed)) {
        return { ok: false, reason: '这个点已经有炸弹了，换一个空位埋雷吧。' };
      }
      return { ok: true, label: sk.confirmText };
    }
    if (sk.mode === 'area5') {
      return { ok: true, label: sk.confirmText };
    }
    if (sk.mode === 'area3') {
      const cells = areaCells(idx, 1).filter(c => !blocked.has(c));
      const hasStone = cells.some(c => board[c] !== 0 || stealth.has(c));
      if (!hasStone) return { ok: false, reason: '这片 3×3 里没有棋子，请选有棋子的区域。' };
      return { ok: true, label: sk.confirmText };
    }
    return { ok: false, reason: '' };
  }

  // ===== RENDERING =====
  function renderBoardSvg() {
    const blocked = catCells();
    const sk = getActiveSkill();
    const zones = [];
    const stones = [];
    const badges = [];
    const prev = [];

    // 1. Zones Layer: Cat 3x3 pressure box (under stones) + crisp badge (above stones so never occluded!)
    if (catCenter >= 0 && catTurns > 0) {
      const cx = gx(catCenter), cy = gy(catCenter);
      const x0 = Math.max(0, cx - 1) * 100;
      const y0 = Math.max(0, cy - 1) * 100;
      const x1 = (Math.min(N - 1, cx + 1) + 1) * 100;
      const y1 = (Math.min(N - 1, cy + 1) + 1) * 100;
      const w = x1 - x0, h = y1 - y0;
      const midX = x0 + w / 2;
      const badgeW = 340, badgeH = 54;
      const bx = Math.max(16, Math.min(1300 - badgeW - 16, midX - badgeW / 2));
      const by = y0 >= badgeH + 14 ? (y0 - badgeH - 6) : Math.min(1300 - badgeH - 12, y1 + 8);
      zones.push(`
        <rect x="${x0 + 6}" y="${y0 + 6}" width="${w - 12}" height="${h - 12}" rx="22"
          fill="rgba(220,38,38,0.16)" stroke="#dc2626" stroke-width="6" stroke-dasharray="18 10" />
      `);
      badges.push(`
        <g class="g4-cat-zone">
          <rect x="${bx}" y="${by}" width="${badgeW}" height="${badgeH}" rx="16"
            fill="rgba(15,23,42,0.92)" stroke="#fca5a5" stroke-width="3" />
          <text x="${bx + badgeW / 2}" y="${by + 35}" text-anchor="middle" font-size="22" font-weight="800" fill="#fef08a">🐱 蓝猫压住9点不能落子·剩${catTurns}回合</text>
        </g>
      `);
    }

    if (flashEffect) {
      const cx = gx(flashEffect.center), cy = gy(flashEffect.center), r = flashEffect.radius;
      const x0 = Math.max(0, cx - r) * 100 + 8;
      const y0 = Math.max(0, cy - r) * 100 + 8;
      const x1 = (Math.min(N - 1, cx + r) + 1) * 100 - 8;
      const y1 = (Math.min(N - 1, cy + r) + 1) * 100 - 8;
      const colors = {
        scan: ['rgba(6,182,212,0.22)', '#0891b2'],
        boom: ['rgba(249,115,22,0.34)', '#ea580c'],
        shuffle: ['rgba(168,85,247,0.26)', '#9333ea'],
      }[flashEffect.type] || ['rgba(255,206,25,0.24)', '#d97706'];
      zones.push(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="20" fill="${colors[0]}" stroke="${colors[1]}" stroke-width="7" />`);
    }

    if (sk && sk.mode === 'enemy') {
      for (let i = 0; i < CELLS; i++) {
        if (board[i] === 2) {
          const cx = 50 + gx(i) * 100, cy = 50 + gy(i) * 100;
          zones.push(`<circle cx="${cx}" cy="${cy}" r="48" fill="rgba(16,185,129,0.22)" stroke="#059669" stroke-width="6" />`);
        }
      }
    }

    // 2. Stones & Visible Hazards Layer
    const winSet = new Set(winLine);
    for (let i = 0; i < CELLS; i++) {
      const cx = 50 + gx(i) * 100, cy = 50 + gy(i) * 100;

      // Visible bombs (player's own OR scanned/revealed)
      const bm = bombs.get(i);
      if (bm && (bm.owner === 1 || bm.revealed)) {
        const stroke = bm.owner === 1 ? '#ea580c' : '#dc2626';
        const fill = bm.owner === 1 ? 'rgba(251,146,60,0.28)' : 'rgba(239,68,68,0.32)';
        stones.push(`
          <g>
            <circle cx="${cx}" cy="${cy}" r="38" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-dasharray="10 6" />
            <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="38">💣</text>
          </g>
        `);
      }

      // Player's stealth black stone (visible to player, hidden from Alan!)
      if (stealth.get(i) === 1 && board[i] === 0) {
        const winRing = winSet.has(i) ? `<circle cx="${cx}" cy="${cy}" r="47" fill="none" stroke="#ffce19" stroke-width="8" />` : '';
        stones.push(`
          <g>
            ${winRing}
            <circle cx="${cx}" cy="${cy}" r="41" fill="url(#g4-grad-black)" fill-opacity="0.58" stroke="#4f46e5" stroke-width="5" stroke-dasharray="11 6" />
            <text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="28" font-weight="900" fill="#e0e7ff">隐</text>
          </g>
        `);
      }

      // Visible normal stones
      if (board[i] !== 0) {
        const isWhite = board[i] === 2;
        const winRing = winSet.has(i) ? `<circle cx="${cx}" cy="${cy}" r="47" fill="none" stroke="#ffce19" stroke-width="8" />` : '';
        const scanRing = recentlyRevealed.has(i) ? `<circle cx="${cx}" cy="${cy}" r="47" fill="none" stroke="#06b6d4" stroke-width="6" stroke-dasharray="10 6" />` : '';
        const lastDot = i === lastMove ? `<circle cx="${cx}" cy="${cy}" r="11" fill="#ee633e" />` : '';
        stones.push(`
          <g>
            ${winRing}${scanRing}
            <circle cx="${cx}" cy="${cy}" r="42"
              fill="url(#${isWhite ? 'g4-grad-white' : 'g4-grad-black'})"
              stroke="${isWhite ? '#7c6a52' : '#111d20'}" stroke-width="3"
              filter="url(#g4-stone-shadow)" />
            ${lastDot}
          </g>
        `);
      }
    }

    // 3. Preview / Crosshair Layer
    const pIdx = previewIdx >= 0 ? previewIdx : hoverIdx;
    if (pIdx >= 0 && myTurn && !gameOver) {
      const px = gx(pIdx), py = gy(pIdx);
      const cx = 50 + px * 100, cy = 50 + py * 100;
      const v = validateTarget(pIdx);
      const stroke = v.ok ? '#0a2138' : '#dc2626';

      // Crisp alignment crosshair guides
      prev.push(`<line x1="50" y1="${cy}" x2="1250" y2="${cy}" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="10 10" opacity="0.48" />`);
      prev.push(`<line x1="${cx}" y1="50" x2="${cx}" y2="1250" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="10 10" opacity="0.48" />`);

      if (sk && (sk.mode === 'area5' || sk.mode === 'area3')) {
        const rad = sk.mode === 'area5' ? 2 : 1;
        const x0 = Math.max(0, px - rad) * 100 + 8;
        const y0 = Math.max(0, py - rad) * 100 + 8;
        const x1 = (Math.min(N - 1, px + rad) + 1) * 100 - 8;
        const y1 = (Math.min(N - 1, py + rad) + 1) * 100 - 8;
        const fill = sk.mode === 'area5' ? 'rgba(6,182,212,0.22)' : 'rgba(168,85,247,0.22)';
        const border = sk.mode === 'area5' ? '#0891b2' : '#9333ea';
        prev.push(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="20" fill="${fill}" stroke="${border}" stroke-width="6" stroke-dasharray="16 8" />`);
        prev.push(`<circle cx="${cx}" cy="${cy}" r="14" fill="${border}" />`);
      } else if (sk && sk.id === 'bomb' && v.ok) {
        prev.push(`<circle cx="${cx}" cy="${cy}" r="42" fill="rgba(249,115,22,0.32)" stroke="#ea580c" stroke-width="6" stroke-dasharray="12 7" />`);
        prev.push(`<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="38">💣</text>`);
      } else if (sk && sk.mode === 'enemy' && v.ok) {
        prev.push(`<circle cx="${cx}" cy="${cy}" r="48" fill="rgba(239,68,68,0.2)" stroke="#dc2626" stroke-width="7" />`);
      } else if (v.ok) {
        prev.push(`<circle cx="${cx}" cy="${cy}" r="41" fill="url(#g4-grad-black)" fill-opacity="${sk?.id === 'stealth' ? '0.45' : '0.62'}" stroke="#ffce19" stroke-width="6" stroke-dasharray="12 7" />`);
        if (sk?.id === 'stealth') {
          prev.push(`<text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="28" font-weight="900" fill="#fff">隐</text>`);
        }
      } else {
        prev.push(`<circle cx="${cx}" cy="${cy}" r="36" fill="rgba(220,38,38,0.2)" stroke="#dc2626" stroke-width="5" />`);
      }
    }

    $('g4-layer-zones').innerHTML = zones.join('');
    $('g4-layer-stones').innerHTML = stones.join('');
    $('g4-layer-badges').innerHTML = badges.join('');
    $('g4-layer-preview').innerHTML = prev.join('');
  }

  function renderAll() {
    renderBoardSvg();

    // Top bar
    const skBoss = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
    $('g4-round-pill').textContent = `第 ${round} 回合`;
    const turnEl = $('g4-turn-pill');
    if (gameOver) {
      turnEl.textContent = '对局结束';
      turnEl.className = 'g4-turn-pill is-done';
    } else if (myTurn) {
      turnEl.textContent = extraMoves > 0 ? '● 连下第 2 颗' : '● 轮到你';
      turnEl.className = 'g4-turn-pill is-me';
    } else {
      turnEl.textContent = '○ 阿蓝思考中…';
      turnEl.className = 'g4-turn-pill is-ai';
    }

    $('g4-boss-pips').innerHTML = [0, 1, 2].map(k => `<i class="${k < bossEnergy ? 'on' : ''} ${bossEnergy >= 3 ? 'full' : ''}"></i>`).join('');
    $('g4-boss-next').textContent = `下招 ${skBoss.icon}${skBoss.name}`;
    $('g4-boss-chip').classList.toggle('danger', bossEnergy >= 2);

    // Unmissable Quiz Banner (only prominent when player's turn & quiz unused)
    const canQuiz = myTurn && !gameOver && !quizUsedThisTurn;
    const qBanner = $('g4-quiz-banner');
    qBanner.hidden = !canQuiz;

    // Alert bar (Active Skill OR Cat Pressure OR Hidden Threat Reminder)
    const activeSk = getActiveSkill();
    const alertBar = $('g4-alert-bar');
    const cancelBtn = $('g4-cancel-skill');
    if (activeSk) {
      alertBar.hidden = false;
      alertBar.className = 'g4-alert-bar is-skill';
      $('g4-alert-txt').textContent = `${activeSk.icon} ${activeSk.name}（⚡${activeSk.cost}）：${activeSk.desc}`;
      cancelBtn.hidden = false;
    } else if (catTurns > 0) {
      alertBar.hidden = false;
      alertBar.className = 'g4-alert-bar is-cat';
      $('g4-alert-txt').textContent = `🐱 蓝猫压盘中：已压住 3×3 共 9 个交叉点，这些点不能落子（剩 ${catTurns} 回合）`;
      cancelBtn.hidden = true;
    } else {
      const hiddenBossCount = [...stealth.values()].filter(v => v === 2).length
        + [...bombs.values()].filter(b => b.owner === 2 && !b.revealed).length;
      if (hiddenBossCount > 0) {
        alertBar.hidden = false;
        alertBar.className = 'g4-alert-bar is-warn';
        $('g4-alert-txt').textContent = `⚠️ 阿蓝在场上藏了 ${hiddenBossCount} 个隐蔽棋子/炸弹，可用【📡 扫描】照出！`;
        cancelBtn.hidden = true;
      } else {
        alertBar.hidden = true;
        cancelBtn.hidden = true;
      }
    }

    // Left Skill Rail: Energy + Quiz button + Skill cards
    $('g4-energy-val').textContent = `⚡${myEnergy}/${MAX_ENERGY}`;
    $('g4-energy-pips').innerHTML = [0, 1, 2, 3, 4].map(k => `<i class="${k < myEnergy ? 'on' : ''}"></i>`).join('');

    const qBtn = $('g4-quiz-btn');
    qBtn.disabled = !canQuiz;
    qBtn.classList.toggle('can-quiz', canQuiz);
    $('g4-rq-dot').hidden = !canQuiz;
    qBtn.querySelector('.g4-rq-title').textContent = canQuiz ? '答题' : (quizUsedThisTurn ? '已答' : '等待');
    qBtn.querySelector('.g4-rq-sub').textContent = canQuiz ? '3选1' : (quizUsedThisTurn ? '下回合' : '阿蓝中');

    $('g4-hand').innerHTML = hand.length === 0
      ? '<div class="g4-rail-empty">点上方<br/>答题拿技能</div>'
      : hand.map((sk, idx) => {
        const lowE = sk.cost > myEnergy;
        const usable = isSkillUsableNow(sk);
        const active = activeCardIdx === idx;
        return `
          <button type="button" class="g4-scard ${active ? 'active' : ''} ${lowE ? 'low-e' : ''} ${!usable ? 'unusable' : ''}"
            style="--sc-bg:${sk.bg}" data-si="${idx}" title="${sk.name}（⚡${sk.cost}）：${sk.desc}">
            <span class="g4-sc-cost">⚡${sk.cost}</span>
            <span class="g4-sc-ico">${sk.icon}</span>
            <span class="g4-sc-short">${sk.short}</span>
            <span class="g4-sc-full"><b>${sk.name}</b><small>${sk.desc}</small></span>
          </button>
        `;
      }).join('');

    $('g4-hand').querySelectorAll('button[data-si]').forEach(btn => {
      btn.onclick = () => onSkillClick(Number(btn.dataset.si));
    });

    // Touch Confirm Bar
    const cBar = $('g4-confirm-bar');
    if (previewIdx >= 0 && myTurn && !gameOver) {
      const v = validateTarget(previewIdx);
      if (v.ok) {
        cBar.hidden = false;
        const actionName = activeSk ? `${activeSk.icon} ${activeSk.name}` : '黑子落点';
        $('g4-confirm-txt').textContent = `${actionName}：${coordLabel(previewIdx)}（再点该点或确认）`;
        $('g4-confirm-ok').textContent = `✓ ${v.label}`;
      } else {
        cBar.hidden = true;
      }
    } else {
      cBar.hidden = true;
    }
  }

  // ===== SKILL INTERACTION =====
  function onSkillClick(idx) {
    if (!myTurn || gameOver) return;
    const sk = hand[idx];
    if (!sk) return;

    if (activeCardIdx === idx) {
      activeCardIdx = -1;
      previewIdx = -1;
      $('g4-note').textContent = '已取消技能，点棋盘交叉点正常落子。';
      renderAll();
      return;
    }

    if (sk.cost > myEnergy) {
      $('g4-note').textContent = `能量不足（需要 ⚡${sk.cost}）！点【答题】答对立刻 +1 能量并三选一拿技能！`;
      return;
    }

    if (!isSkillUsableNow(sk)) {
      if (sk.id === 'undo') $('g4-note').textContent = '还没下过棋，先落子再用【⏪ 时光悔棋】！';
      else if (sk.id === 'remove' || sk.id === 'convert') $('g4-note').textContent = '棋盘上还没有可见的白子，稍后再用吧！';
      else if (sk.id === 'shuffle') $('g4-note').textContent = '棋盘上还没有棋子可重排！';
      return;
    }

    // Instant skills
    if (sk.mode === 'instant_undo') {
      myEnergy -= sk.cost;
      hand.splice(idx, 1);
      cardsPlayed++;
      activeCardIdx = -1;
      previewIdx = -1;
      const prev = history.pop();
      board = prev.board;
      stealth = prev.stealth;
      bombs = prev.bombs;
      catCenter = prev.catCenter;
      catTurns = prev.catTurns;
      bossEnergy = prev.bossEnergy;
      bossSkillIdx = prev.bossSkillIdx;
      lastMove = prev.lastMove;
      round = prev.round;
      recentlyRevealed.clear();
      SFX.undo();
      showCutIn('SKILL', '⏪ 时光悔棋！', '撤回了上一轮你和阿蓝的落子与局势！', '#0ea5e9');
      $('g4-note').textContent = '悔棋成功！趁现在重新走一手好棋！';
      renderAll();
      return;
    }

    if (sk.mode === 'instant_double') {
      myEnergy -= sk.cost;
      hand.splice(idx, 1);
      cardsPlayed++;
      activeCardIdx = -1;
      previewIdx = -1;
      extraMoves += 1;
      SFX.skill();
      showCutIn('SKILL', '⚡ 双机位连拍！', '本回合可以连续落下 2 颗黑子！', '#a855f7');
      $('g4-note').textContent = '连下两颗生效！请落下第 1 颗黑子！';
      renderAll();
      return;
    }

    // Targeted skills
    activeCardIdx = idx;
    previewIdx = -1;
    $('g4-note').textContent = `${sk.icon} 已选【${sk.name}】：${sk.desc}`;
    renderAll();
  }

  // ===== EXECUTE AT EXACT INTERSECTION =====
  function executeAt(idx) {
    if (!myTurn || gameOver) return;
    const v = validateTarget(idx);
    if (!v.ok) {
      if (v.reason) $('g4-note').textContent = v.reason;
      previewIdx = -1;
      renderAll();
      return;
    }

    const sk = getActiveSkill();
    previewIdx = -1;

    if (sk) {
      // 1. Remove white stone
      if (sk.id === 'remove') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        board[idx] = 0;
        recentlyRevealed.delete(idx);
        if (lastMove === idx) lastMove = -1;
        SFX.skill();
        shake(false);
        showCutIn('SKILL', '💥 移除白子！', `已移除 ${coordLabel(idx)} 的白子！`, '#ef4444');
        $('g4-note').textContent = `已移除阿蓝在 ${coordLabel(idx)} 的白子，现在继续你的落子！`;
        renderAll();
        return;
      }

      // 2. Convert white stone to black
      if (sk.id === 'convert') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        board[idx] = 1;
        recentlyRevealed.delete(idx);
        lastMove = idx;
        SFX.gacha();
        shake(true);
        showCutIn('SKILL', '🀄 红中碰·策反！', `${coordLabel(idx)} 的白子已变成你的黑子！`, '#ec4899');
        $('g4-note').textContent = `策反成功！${coordLabel(idx)} 已变成你的黑子！`;
        const w = checkWin(1);
        if (w) { endMatch(true, w); return; }
        renderAll();
        return;
      }

      // 3. Scan 5x5
      if (sk.id === 'scan') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        const cells = areaCells(idx, 2);
        let foundStealth = 0, foundBombs = 0;
        for (const ni of cells) {
          if (stealth.get(ni) === 2) {
            stealth.delete(ni);
            board[ni] = 2;
            recentlyRevealed.add(ni);
            foundStealth++;
          }
          const bm = bombs.get(ni);
          if (bm && !bm.revealed) {
            bm.revealed = true;
            foundBombs++;
          }
        }
        SFX.scan();
        setFlash('scan', idx, 2, 1300);
        const msg = (foundStealth + foundBombs > 0)
          ? `照出 ${foundStealth} 颗隐身白子、${foundBombs} 颗炸弹！`
          : '这片 5×5 安全，未发现隐身子或炸弹。';
        showCutIn('📡 扫描 5×5', `扫描 ${coordLabel(idx)} 周围 5×5`, msg, '#06b6d4');
        $('g4-note').textContent = `📡 扫描完成：${msg}（本回合还可正常落子）`;
        renderAll();
        return;
      }

      // 4. Plant Bomb
      if (sk.id === 'bomb') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        // If Alan already hid a bomb at the exact same spot, boom!
        if (bombs.has(idx)) {
          detonateBomb(idx, 1);
          renderAll();
          return;
        }
        // If Alan hid a stealth white stone there, expose & remove it and detonate or plant!
        if (stealth.get(idx) === 2) {
          stealth.delete(idx);
          bombs.set(idx, { owner: 1, revealed: false });
          SFX.skill();
          showCutIn('💣 埋雷撞隐身！', '踩掉阿蓝隐身白子并埋好炸弹！', `${coordLabel(idx)} 的隐身白子被清掉，炸弹已就位！`, '#f97316');
        } else {
          bombs.set(idx, { owner: 1, revealed: false });
          SFX.skill();
          showCutIn('💣 埋炸弹', `已在 ${coordLabel(idx)} 埋雷！`, '之后谁踩到，周围 3×3 的黑白子一起炸掉！', '#f97316');
        }
        $('g4-note').textContent = `💣 已在 ${coordLabel(idx)} 埋好炸弹（阿蓝看不见），现在请继续正常落子！`;
        renderAll();
        return;
      }

      // 5. 3x3 Random Shuffle
      if (sk.id === 'shuffle') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        const blocked = catCells();
        const cells = areaCells(idx, 1).filter(c => !blocked.has(c));
        const items = cells.map(c => {
          if (board[c] !== 0) return { kind: 'vis', who: board[c] };
          if (stealth.has(c)) return { kind: 'stl', who: stealth.get(c) };
          return null;
        });
        const sig = arr => arr.map(x => (x ? `${x.kind}${x.who}` : '_')).join(',');
        const origSig = sig(items);
        let shuffled = [...items];
        for (let attempt = 0; attempt < 12; attempt++) {
          shuffled = [...items];
          for (let j = shuffled.length - 1; j > 0; j--) {
            const k = Math.floor(Math.random() * (j + 1));
            [shuffled[j], shuffled[k]] = [shuffled[k], shuffled[j]];
          }
          if (sig(shuffled) !== origSig) break;
        }
        const triggeredBombs = [];
        cells.forEach((c, ci) => {
          board[c] = 0;
          stealth.delete(c);
          recentlyRevealed.delete(c);
          const it = shuffled[ci];
          if (it) {
            if (bombs.has(c)) {
              triggeredBombs.push(c);
            } else if (it.kind === 'vis') {
              board[c] = it.who;
            } else {
              stealth.set(c, it.who);
            }
          }
        });
        SFX.skill();
        shake(false);
        setFlash('shuffle', idx, 1, 950);
        showCutIn('🎲 3×3 随机重排', `${coordLabel(idx)} 周围 3×3 已打乱！`, '区域内黑白棋子已随机换位！', '#a855f7');
        for (const bc of triggeredBombs) {
          if (bombs.has(bc)) detonateBomb(bc, 1);
        }
        const w1 = checkWin(1);
        if (w1) { endMatch(true, w1); return; }
        const w2 = checkWin(2);
        if (w2) { endMatch(false, w2); return; }
        $('g4-note').textContent = `🎲 ${coordLabel(idx)} 周围 3×3 棋子已随机换位，现在请继续落子！`;
        renderAll();
        return;
      }

      // 6. Stealth Placement (counts as a placement move!)
      if (sk.id === 'stealth') {
        if (extraMoves === 0) snapshot();
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        commitPlayerStone(idx, true);
        return;
      }
    }

    // Normal black stone placement
    if (extraMoves === 0) snapshot();
    commitPlayerStone(idx, false);
  }

  function commitPlayerStone(idx, isStealth) {
    // Check bomb trigger first
    if (bombs.has(idx)) {
      detonateBomb(idx, 1);
      if (extraMoves > 0) {
        extraMoves--;
        renderAll();
        return;
      }
      myTurn = false;
      renderAll();
      setTimeout(runBossTurn, 520);
      return;
    }

    // Check if stepping on Alan's hidden stealth white stone
    let steppedBossStealth = false;
    if (stealth.get(idx) === 2) {
      stealth.delete(idx);
      steppedBossStealth = true;
    }

    if (isStealth) {
      stealth.set(idx, 1);
      SFX.skill();
      showCutIn(
        '👻 隐身落子',
        steppedBossStealth ? '踩破阿蓝隐身子并潜行落子！' : `已在 ${coordLabel(idx)} 隐身落子！`,
        '只有你看得见这颗黑子，阿蓝下到同一点才会踩出拿掉！',
        '#6366f1'
      );
      $('g4-note').textContent = `👻 已在 ${coordLabel(idx)} 落下隐身黑子（阿蓝看不见，可偷偷凑五连）！`;
    } else {
      board[idx] = 1;
      lastMove = idx;
      SFX.place(true);
      if (steppedBossStealth) {
        shake(false);
        showCutIn('👻 踩出隐身白子！', '阿蓝的隐身子被踩掉啦！', `你在 ${coordLabel(idx)} 踩破并拿掉了阿蓝的隐身白子！`, '#10b981');
        $('g4-note').textContent = `💥 好运！你在 ${coordLabel(idx)} 踩出并拿掉了阿蓝的隐身白子！`;
      }
    }

    const w = checkWin(1);
    if (w) {
      // Reveal any winning stealth stones so the 5-in-a-row shines clearly
      for (const wi of w) {
        if (stealth.get(wi) === 1) { stealth.delete(wi); board[wi] = 1; }
      }
      endMatch(true, w);
      return;
    }

    if (extraMoves > 0) {
      extraMoves--;
      $('g4-note').textContent = '⚡ 双机位连拍第 2 颗！请再落 1 颗黑子！';
      renderAll();
      return;
    }

    myTurn = false;
    renderAll();
    setTimeout(runBossTurn, 420);
  }

  // ===== BOSS TURN =====
  function placeBossStone(mv, isStealth = false) {
    if (mv < 0) return;

    // Bomb trigger!
    if (bombs.has(mv)) {
      detonateBomb(mv, 2);
      return;
    }

    // Did Alan step on player's stealth black stone?!
    if (stealth.get(mv) === 1) {
      stealth.delete(mv);
      if (isStealth) stealth.set(mv, 2);
      else { board[mv] = 2; lastMove = mv; }
      SFX.oops();
      shake(false);
      showCutIn('👻 隐身子被踩破！', `阿蓝正好下到了 ${coordLabel(mv)}！`, '你的隐身黑子被踩出来并拿掉了！', '#f59e0b');
      $('g4-note').textContent = `👻 糟了！阿蓝下到 ${coordLabel(mv)}，把你的隐身黑子踩出拿掉了！`;
      return;
    }

    if (isStealth) {
      stealth.set(mv, 2);
    } else {
      board[mv] = 2;
      lastMove = mv;
      SFX.place(false);
    }
  }

  function runBossTurn() {
    if (gameOver) return;
    recentlyRevealed.clear();

    if (catTurns > 0) {
      catTurns--;
      if (catTurns === 0) catCenter = -1;
    }

    if (round % 2 === 0) bossEnergy = Math.min(3, bossEnergy + 1);

    if (bossEnergy >= 3) {
      bossEnergy = 0;
      const sk = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
      bossSkillIdx++;
      executeBossSkill(sk);
      const bw0 = checkWin(2);
      if (bw0) {
        revealWinningStealth(bw0, 2);
        endMatch(false, bw0);
        return;
      }
    }

    const mv = pickStrongAiMove();
    placeBossStone(mv, false);

    const bw = checkWin(2);
    if (bw) {
      revealWinningStealth(bw, 2);
      endMatch(false, bw);
      return;
    }

    round++;
    myTurn = true;
    quizUsedThisTurn = false;
    if (round % 2 === 1) myEnergy = Math.min(MAX_ENERGY, myEnergy + 1);
    renderAll();
  }

  function revealWinningStealth(line, who) {
    for (const wi of line) {
      if (stealth.get(wi) === who) { stealth.delete(wi); board[wi] = who; }
    }
  }

  function executeBossSkill(sk) {
    SFX.bossUlt();
    shake(true);
    if (sk.id === 'cat') {
      const anchor = findBestPlayerAnchor();
      const cx = anchor >= 0 ? Math.max(1, Math.min(N - 2, gx(anchor))) : 6;
      const cy = anchor >= 0 ? Math.max(1, Math.min(N - 2, gy(anchor))) : 6;
      catCenter = at(cx, cy);
      catTurns = 2;
      showCutIn('BOSS 技能', '🐱 8.7kg 蓝猫压盘！', '蓝猫压住 3×3 共 9 个交叉点，持续 2 回合，这些点不能落子！', '#ef4444');
      $('g4-note').textContent = '🐱 蓝猫压盘：压住 3×3 共 9 个交叉点，持续 2 回合，这些点不能落子。';
    } else if (sk.id === 'bomb') {
      const view = buildAiBoardView();
      const avoid = aiAvoidSet();
      const cands = getAiCandidates(view, avoid).filter(i => !bombs.has(i) && stealth.get(i) !== 2);
      if (cands.length) {
        // Plant near player's active area so scanning matters!
        cands.sort((a, b) => evalLinePattern(b, 1, view) - evalLinePattern(a, 1, view));
        const pick = cands[Math.floor(Math.random() * Math.min(4, cands.length))];
        if (stealth.get(pick) === 1) {
          stealth.delete(pick);
        }
        bombs.set(pick, { owner: 2, revealed: false });
      }
      showCutIn('BOSS 技能', '💣 阿蓝暗中埋雷！', '阿蓝在空位偷偷埋了 1 颗炸弹，快用【📡 扫描】照出来！', '#f97316');
      $('g4-note').textContent = '💣 阿蓝暗中埋了 1 颗炸弹！答对题选【📡 扫描 5×5】可照出位置。';
    } else if (sk.id === 'stealth') {
      const mv = pickStrongAiMove();
      if (mv >= 0) placeBossStone(mv, true);
      showCutIn('BOSS 技能', '👻 阿蓝隐身落子！', '阿蓝偷偷落了 1 颗隐身白子，用【📡 扫描】可照出显形！', '#6366f1');
      $('g4-note').textContent = '👻 阿蓝暗藏了 1 颗隐身白子！可用【📡 扫描 5×5】照出或踩破它。';
    } else if (sk.id === 'double') {
      const m1 = pickStrongAiMove();
      placeBossStone(m1, false);
      showCutIn('BOSS 技能', '⚡ 阿蓝连下两子！', '需求临时加急，阿蓝本回合连续落下 2 颗白子！', '#ef4444');
      $('g4-note').textContent = '⚡ 阿蓝连下两子！快用左侧技能或答题三选一反制！';
    }
  }

  // ===== QUIZ -> 3-PICK-1 SKILL SELECTION =====
  function pickThreeSkills() {
    const chosen = [];
    const chosenIds = new Set();
    const hasHidden = hasHiddenOrHazardOnBoard();

    // Mandatory rule: if stealth stone or bomb exists on board, at least 1 of the 3 is Scan!
    if (hasHidden) {
      chosen.push(SKILLS.scan);
      chosenIds.add('scan');
    }

    const handCounts = new Map();
    for (const h of hand) handCounts.set(h.id, (handCounts.get(h.id) || 0) + 1);

    // Build usable pool (avoid clearly useless skills right now)
    const usable = SKILL_LIST.filter(sk => !chosenIds.has(sk.id) && isSkillUsableNow(sk));
    // Prefer variety (not already duplicated in hand) + randomness
    usable.sort((a, b) => {
      const ca = handCounts.get(a.id) || 0;
      const cb = handCounts.get(b.id) || 0;
      if (ca !== cb) return ca - cb;
      return Math.random() - 0.5;
    });

    for (const sk of usable) {
      if (chosen.length >= 3) break;
      chosen.push(sk);
      chosenIds.add(sk.id);
    }

    // Safety fallback so we always offer 3 distinct skills
    for (const sk of SKILL_LIST) {
      if (chosen.length >= 3) break;
      if (!chosenIds.has(sk.id)) {
        chosen.push(sk);
        chosenIds.add(sk.id);
      }
    }

    // Shuffle display order slightly while keeping all 3 distinct
    return chosen.sort(() => Math.random() - 0.5);
  }

  function openQuizDraw() {
    if (!myTurn || gameOver || quizUsedThisTurn) return;
    const dlg = $('g4-dlg');
    const q = QUIZZES[quizCursor % QUIZZES.length];
    quizCursor++;
    const opts = [...q.opts].sort(() => Math.random() - 0.5);

    dlg.innerHTML = `
      <div class="ng-dlg-kicker">❓ 答题 3 选 1 · 拿技能 +1 能量</div>
      <h3>答对后从 3 张技能中任选 1 张！</h3>
      <p class="ng-q-text">${q.q}</p>
      <div id="g4-q-opts">
        ${opts.map((o, i) => `<button type="button" class="ng-dlg-opt" data-ok="${o.ok ? '1' : '0'}">${String.fromCharCode(65 + i)}. ${o.t}</button>`).join('')}
      </div>
      <button type="button" class="ng-dlg-opt ghost" id="g4-q-cancel">先下棋，稍后再答</button>
    `;

    $('g4-q-cancel').onclick = () => dlg.close();
    dlg.querySelectorAll('button[data-ok]').forEach(btn => {
      btn.onclick = () => {
        quizUsedThisTurn = true;
        if (btn.dataset.ok === '1') {
          myEnergy = Math.min(MAX_ENERGY, myEnergy + 1);
          SFX.gacha();
          openThreePickModal(q.fact);
        } else {
          dlg.close();
          bossEnergy = Math.min(3, bossEnergy + 1);
          SFX.oops();
          showCutIn('答错了', '阿蓝蓄力 +1', `真相：${q.fact}`, '#f59e0b');
          $('g4-note').textContent = `答错啦（阿蓝蓄力 +1）。真相：${q.fact}`;
          renderAll();
        }
      };
    });
    dlg.showModal();
  }

  function openThreePickModal(fact) {
    const dlg = $('g4-dlg');
    const choices = pickThreeSkills();
    const hasHidden = hasHiddenOrHazardOnBoard();

    dlg.innerHTML = `
      <div class="ng-dlg-kicker">✨ 答对啦！能量 +1 · 技能三选一</div>
      <h3>选 1 张放进左侧技能栏</h3>
      <p class="g4-pick-fact">💡 ${fact}</p>
      <div class="g4-pick-grid">
        ${choices.map((sk, idx) => `
          <button type="button" class="g4-pick-card" style="--pk-bg:${sk.bg}" data-pick="${idx}">
            <div class="g4-pk-head">
              <span class="g4-pk-ico">${sk.icon}</span>
              <span class="g4-pk-cost">⚡${sk.cost}</span>
            </div>
            <strong>${sk.name}</strong>
            <p>${sk.desc}</p>
            ${sk.id === 'scan' && hasHidden ? '<span class="g4-pk-rec">🔍 场上有隐身/炸弹推荐</span>' : ''}
          </button>
        `).join('')}
      </div>
    `;

    dlg.querySelectorAll('button[data-pick]').forEach(btn => {
      btn.onclick = () => {
        const picked = choices[Number(btn.dataset.pick)];
        if (hand.length >= MAX_HAND) hand.shift();
        hand.push(picked);
        dlg.close();
        SFX.skill();
        $('g4-note').textContent = `已把【${picked.icon} ${picked.name}】收进左侧技能栏（能量 ⚡${myEnergy}/${MAX_ENERGY}）！`;
        renderAll();
      };
    });
  }

  // ===== EXACT POINTER / TOUCH SNAPPING ON SVG BOARD =====
  function shouldUseConfirmMode(ev) {
    if (ev && ev.pointerType === 'touch') return true;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    return window.innerWidth <= 860;
  }

  function getBoardIndexFromClient(clientX, clientY) {
    const svg = $('g4-svg');
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    const col = Math.max(0, Math.min(N - 1, Math.round(relX * N - 0.5)));
    const row = Math.max(0, Math.min(N - 1, Math.round(relY * N - 0.5)));
    return row * N + col;
  }

  function bindBoardEvents() {
    const svg = $('g4-svg');

    svg.addEventListener('pointerdown', ev => {
      if (!myTurn || gameOver) return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      const idx = getBoardIndexFromClient(ev.clientX, ev.clientY);
      if (idx < 0) return;

      if (shouldUseConfirmMode(ev)) {
        ev.preventDefault();
        pointerDragging = true;
        dragStartIdx = idx;
        dragMoved = false;
        try { svg.setPointerCapture(ev.pointerId); } catch {}
        if (previewIdx !== idx) {
          hoverIdx = idx;
          renderBoardSvg();
        }
      } else {
        executeAt(idx);
      }
    });

    svg.addEventListener('pointermove', ev => {
      if (!myTurn || gameOver) return;
      const idx = getBoardIndexFromClient(ev.clientX, ev.clientY);
      if (pointerDragging) {
        ev.preventDefault();
        if (idx !== dragStartIdx) dragMoved = true;
        if (idx !== previewIdx) {
          previewIdx = idx;
          hoverIdx = -1;
          renderAll();
        }
      } else if (ev.pointerType === 'mouse' && !shouldUseConfirmMode(ev)) {
        if (idx !== hoverIdx) {
          hoverIdx = idx;
          renderBoardSvg();
        }
      }
    });

    function finishTouchPointer(ev) {
      if (!pointerDragging) return;
      pointerDragging = false;
      hoverIdx = -1;
      try { svg.releasePointerCapture(ev.pointerId); } catch {}
      const idx = getBoardIndexFromClient(ev.clientX, ev.clientY);
      if (idx < 0) return;

      const v = validateTarget(idx);
      if (!v.ok) {
        previewIdx = -1;
        if (v.reason) $('g4-note').textContent = v.reason;
        renderAll();
        return;
      }

      if (!dragMoved && previewIdx === idx) {
        // Second tap on the exact same previewed intersection -> confirm immediately!
        executeAt(idx);
      } else {
        previewIdx = idx;
        SFX.preview();
        renderAll();
      }
    }

    svg.addEventListener('pointerup', finishTouchPointer);
    svg.addEventListener('pointercancel', () => {
      pointerDragging = false;
      hoverIdx = -1;
      renderBoardSvg();
    });
    svg.addEventListener('pointerleave', () => {
      if (!pointerDragging) {
        hoverIdx = -1;
        renderBoardSvg();
      }
    });

    $('g4-confirm-ok').onclick = () => {
      if (previewIdx >= 0) executeAt(previewIdx);
    };
    $('g4-confirm-no').onclick = () => {
      previewIdx = -1;
      renderAll();
    };
  }

  // ===== VICTORY VOUCHER & MODALS =====
  function buildVoucherPng() {
    const c = document.createElement('canvas');
    c.width = 960; c.height = 540;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 960, 540);
    bg.addColorStop(0, '#1e1309'); bg.addColorStop(0.5, '#3b2410'); bg.addColorStop(1, '#140c05');
    g.fillStyle = bg; g.fillRect(0, 0, 960, 540);
    g.strokeStyle = '#ffce19'; g.lineWidth = 6; g.strokeRect(24, 24, 912, 492);
    g.fillStyle = '#ffce19'; g.font = '800 18px ui-monospace, monospace';
    g.fillText('ALAN’S ARCADE · OFFICIAL VICTORY VOUCHER', 64, 92);
    g.fillStyle = '#ffffff'; g.font = '900 44px sans-serif';
    g.fillText('🏆 击败认真模式阿蓝 · 认证凭证', 64, 162);
    g.fillStyle = '#fde68a'; g.font = '700 24px sans-serif';
    g.fillText('凭此卡找梁敬（阿蓝）线下兑换：手冲咖啡免排队一杯 ☕', 64, 224);
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(64, 268, 832, 130);
    g.fillStyle = '#e5e7eb'; g.font = '600 22px sans-serif';
    g.fillText(`• 棋局规模：13×13 技能五子棋（8 技能三选一）`, 92, 314);
    g.fillText(`• 决胜战报：第 ${round} 回合逆转胜 ｜ 累计使用 ${cardsPlayed} 个技能`, 92, 356);
    g.fillStyle = '#94a3b8'; g.font = '600 17px ui-monospace, monospace';
    g.fillText(`ISSUED BY LIANGJING.ME  ·  ${new Date().toISOString().slice(0, 10)}`, 64, 468);
    return c.toDataURL('image/png');
  }

  function endMatch(playerWon, line) {
    gameOver = true;
    winLine = line;
    previewIdx = -1;
    activeCardIdx = -1;
    saveWin(playerWon);
    if (playerWon) SFX.win(); else SFX.oops();
    renderAll();

    const dlg = $('g4-dlg');
    const voucherUrl = playerWon ? buildVoucherPng() : '';
    dlg.innerHTML = `
      <div class="ng-dlg-kicker">${playerWon ? '🏆 胜 利 · 逆风反杀！' : '💥 翻 车 · 阿蓝五连了！'}</div>
      <h3>${playerWon ? '太强了！你赢下了阿蓝！' : '阿蓝赢下了这盘！'}</h3>
      <p>${playerWon
        ? `第 ${round} 回合制胜，共用 ${cardsPlayed} 个技能！已生成可保存纪念凭证：`
        : '记得每回合点【答题】三选一拿技能，用隐身、炸弹、扫描和策反打乱阿蓝节奏！'}</p>
      ${playerWon ? `<img src="${voucherUrl}" alt="胜利凭证" style="width:100%;border-radius:12px;border:2px solid #ffce19;margin-bottom:12px"/>` : ''}
      ${playerWon ? `<a class="ng-dlg-opt primary" href="${voucherUrl}" download="alan-gomoku-voucher.png" style="text-decoration:none;display:block;text-align:center">📥 保存纪念凭证 (PNG)</a>` : ''}
      <button type="button" class="ng-dlg-opt ${playerWon ? 'ghost' : 'primary'}" id="g4-rematch">↻ 再来一局</button>
    `;
    dlg.showModal();
    $('g4-rematch').onclick = () => { dlg.close(); startGame(); };
  }

  function openRulesAndRecord() {
    const r = loadRec();
    const w = r.wins || 0;
    const tier = TIERS.find(t => w >= t.minWins) || TIERS[TIERS.length - 1];
    const skBoss = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
    const dlg = $('g4-dlg');
    dlg.innerHTML = `
      <div class="ng-dlg-kicker">📖 玩法说明与本机战绩</div>
      <h3>13×13 技能五子棋</h3>
      <p><strong>本机战绩：</strong>胜 ${w} 局 / 共 ${r.games || 0} 局（当前段位：<strong>${tier.title}</strong>）</p>
      <p><strong>手机落子：</strong>点击交叉点先显示落点预览（可拖动微调），再点同一点或点【✓ 确认落子】。</p>
      <p><strong>答题三选一：</strong>每回合轮到你时可答 1 题，答对 +1⚡ 并从 3 个技能中选 1 个（场上有隐身子或炸弹时必含【📡 扫描】）。</p>
      <p><strong>阿蓝下一招（${bossEnergy}/3 蓄力）：</strong>${skBoss.icon} ${skBoss.name} — ${skBoss.desc}</p>
      <div class="g4-skill-doc">
        ${SKILL_LIST.map(s => `<div><span>${s.icon} <b>${s.name}</b> (⚡${s.cost})</span><small>${s.desc}</small></div>`).join('')}
      </div>
      <button type="button" class="ng-dlg-opt primary" id="g4-r-ok">回到棋盘</button>
    `;
    dlg.showModal();
    $('g4-r-ok').onclick = () => dlg.close();
  }

  function startGame() {
    board.fill(0);
    stealth.clear();
    bombs.clear();
    recentlyRevealed.clear();
    history = [];
    catCenter = -1;
    catTurns = 0;
    round = 1;
    myTurn = true;
    gameOver = false;
    extraMoves = 0;
    myEnergy = 2;
    bossEnergy = 2;
    bossSkillIdx = 0;
    activeCardIdx = -1;
    lastMove = -1;
    winLine = [];
    previewIdx = -1;
    hoverIdx = -1;
    quizUsedThisTurn = false;
    cardsPlayed = 0;
    flashEffect = null;
    hand = [SKILLS.undo, SKILLS.stealth];
    $('g4-note').textContent = '点交叉点预览落子，再点确认；本回合记得点上方【去答题】3 选 1 拿技能！';
    renderAll();
  }

  // Bind controls
  $('g4-quiz-btn').onclick = openQuizDraw;
  $('g4-quiz-banner').onclick = openQuizDraw;
  $('g4-restart-btn').onclick = startGame;
  $('g4-rule-btn').onclick = openRulesAndRecord;
  $('g4-cancel-skill').onclick = () => {
    activeCardIdx = -1;
    previewIdx = -1;
    $('g4-note').textContent = '已取消技能，点棋盘交叉点正常落子。';
    renderAll();
  };
  $('g4-boss-chip').onclick = () => {
    const sk = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
    $('g4-note').textContent = `阿蓝蓄力 ${bossEnergy}/3，满格将放【${sk.icon} ${sk.name}】：${sk.desc}`;
  };
  $('g4-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    $('g4-sfx-btn').classList.toggle('is-on', sfxOn);
    $('g4-sfx-btn').textContent = sfxOn ? '🔊' : '🔇';
  };

  buildStaticGrid();
  bindBoardEvents();
  startGame();
})();
