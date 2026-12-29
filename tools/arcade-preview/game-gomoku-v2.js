(() => {
  const host = document.getElementById('panel-gomoku');
  if (!host) return;

  // Inject minimal scoped styles for Boss Telegraph & Player Counterplay (never modifies arcade.css)
  if (!document.getElementById('ng-v4-counter-css')) {
    const st = document.createElement('style');
    st.id = 'ng-v4-counter-css';
    st.textContent = `
      .g4-ult-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 11px;border:2px solid #fbbf24;border-radius:11px;background:linear-gradient(90deg,#7f1d1d 0%,#b91c1c 58%,#991b1b 100%);color:#fff;font-size:12.5px;font-weight:700;line-height:1.38;box-shadow:0 3px 0 #450a0a,0 0 0 0 rgba(239,68,68,.55);animation:g4-ult-glow 1.4s ease-in-out infinite}
      .g4-ult-banner[hidden]{display:none}
      .g4-ult-banner strong{color:#fde047;font-weight:900}
      .g4-ult-banner.is-shielded{border-color:#fde047;background:linear-gradient(90deg,#065f46 0%,#047857 60%,#065f46 100%);box-shadow:0 3px 0 #022c22;animation:none}
      .g4-ult-tag{flex:none;padding:2px 7px;border-radius:999px;background:#fde047;color:#7f1d1d;font:900 10.5px/1.2 ui-monospace,monospace;white-space:nowrap}
      .g4-ult-banner.is-shielded .g4-ult-tag{background:#fde047;color:#064e3b}
      .g4-ult-txt{flex:1;min-width:0}
      @keyframes g4-ult-glow{0%,100%{box-shadow:0 3px 0 #450a0a,0 0 0 0 rgba(239,68,68,.48)}50%{box-shadow:0 3px 0 #450a0a,0 0 0 5px rgba(239,68,68,0)}}

      .g4-quiz-banner.is-counter{border-color:#7f1d1d;background:linear-gradient(90deg,#ef4444 0%,#f59e0b 52%,#fde047 100%);color:#111827;box-shadow:0 3px 0 #7f1d1d;animation:g4-counter-glow 1.15s ease-in-out infinite}
      .g4-quiz-banner.is-counter .g4-qb-pulse{background:#fff;box-shadow:0 0 0 4px rgba(255,255,255,.35)}
      .g4-quiz-banner.is-counter .g4-qb-text{color:#fff;text-shadow:0 1px 2px rgba(69,10,10,.5)}
      .g4-quiz-banner.is-counter .g4-qb-text strong{color:#fef08a}
      .g4-quiz-banner.is-counter .g4-qb-cta{background:#7f1d1d;color:#fde047;border:1.5px solid #fde047}
      @keyframes g4-counter-glow{0%,100%{box-shadow:0 3px 0 #7f1d1d,0 0 0 0 rgba(245,158,11,.65)}50%{box-shadow:0 3px 0 #7f1d1d,0 0 0 7px rgba(239,68,68,0)}}

      .g4-rail-quiz.can-quiz.is-counter{background:linear-gradient(135deg,#dc2626,#f59e0b);color:#fff;border-color:#7f1d1d;box-shadow:0 3px 0 #7f1d1d,0 0 12px rgba(239,68,68,.45);animation:g4-counter-glow 1.2s ease-in-out infinite}
      .g4-rail-quiz.can-quiz.is-counter .g4-rq-sub{color:#fef08a;opacity:1}

      .g4-boss-chip.is-locked{border-color:#dc2626;background:#fee2e2;color:#7f1d1d;box-shadow:0 0 0 2px rgba(220,38,38,.2)}
      .g4-boss-chip.is-shielded{border-color:#059669;background:#d1fae5;color:#065f46}
      .g4-scard.is-counter-card{border-color:#b45309;box-shadow:0 2px 0 #b45309,0 0 8px rgba(245,158,11,.35)}
      .g4-pk-rec.is-counter{background:linear-gradient(135deg,#dc2626,#d97706);color:#fff}

      .g4-lock-pulse{animation:g4-svg-lock 1.05s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
      @keyframes g4-svg-lock{0%,100%{opacity:1}50%{opacity:.52}}
      .g4-shield-pulse{animation:g4-svg-shield 1.6s ease-in-out infinite}
      @keyframes g4-svg-shield{0%,100%{opacity:1}50%{opacity:.68}}

      @media(max-width:680px){
        .g4-ult-banner{padding:5px 8px;font-size:11.5px;gap:6px}
        .g4-ult-tag{padding:2px 5px;font-size:9.5px}
      }
    `;
    document.head.appendChild(st);
  }

  const N = 13;
  const CELLS = N * N;
  const COLS = 'ABCDEFGHIJKLM';
  const STARS = [
    [3, 3], [9, 3], [6, 6], [3, 9], [9, 9],
  ];
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
  const LS_KEY = 'lj_gomoku_v4_rec';
  const MAX_ENERGY = 5;
  const MAX_HAND = 6;
  const BOSS_MAX_ENERGY = 3;

  const gx = i => i % N;
  const gy = i => Math.floor(i / N);
  const at = (x, y) => (x < 0 || x >= N || y < 0 || y >= N ? -1 : y * N + x);
  const coordLabel = i => (i < 0 ? '' : `${COLS[gx(i)]}${gy(i) + 1}`);

  const TIERS = [
    { id: 'UR', cls: 't-ur', minWins: 3, title: 'UR · 3GPP 主席·阿蓝克星', sub: '3 胜达成 · 破局神选王' },
    { id: 'SSR', cls: 't-ssr', minWins: 2, title: 'SSR · 蓝猫谈判专家', sub: '2 胜达成 · 熟练见招拆招' },
    { id: 'SR', cls: 't-sr', minWins: 1, title: 'SR · 逆风翻盘老友', sub: '1 胜达成 · 懂阿蓝才能赢' },
    { id: 'R', cls: 't-r', minWins: 0, title: 'R · 初入棋局挑战者', sub: '答题三选一见招拆招！' },
  ];

  // Player Skills (Original 8 + Balanced Fairness Rules + New Counter Shield!)
  const SKILLS = {
    counter: {
      id: 'counter',
      icon: '🛡️',
      short: '金身',
      name: '见招拆招·金身反制',
      cost: 1,
      bg: '#fef3c7',
      mode: 'instant_counter',
      confirmText: '开启金身反制',
      desc: '给被锁定黑子套金身护盾，反弹阿蓝下回合大招令其失效，并反送你 1 次额外 3 选 1 摸牌！',
    },
    remove: {
      id: 'remove',
      icon: '💥',
      short: '移除',
      name: '移除白子',
      cost: 1,
      bg: '#fee2e2',
      mode: 'enemy',
      rage: 1,
      confirmText: '确认移除',
      desc: '移除阿蓝 1 颗白子（该点本回合不可回填，并令阿蓝怒气 +1）。',
    },
    convert: {
      id: 'convert',
      icon: '🀄',
      short: '策反',
      name: '红中碰·策反',
      cost: 2,
      bg: '#ffd1dc',
      mode: 'enemy',
      rage: 1,
      confirmText: '确认策反(计落子)',
      desc: '将阿蓝 1 颗白子变黑（计作本回合落子，不可直接连五绝杀，阿蓝怒气 +1）。',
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
      desc: '撤回上一轮你和阿蓝的落子、大招锁定与局势。',
    },
    double: {
      id: 'double',
      icon: '⚡',
      short: '连下',
      name: '双机位连拍',
      cost: 2,
      bg: '#ede9fe',
      mode: 'instant_double',
      rage: 1,
      confirmText: '确认连拍',
      desc: '本回合连落 2 颗黑子（第 2 子用于做双杀/强力防守，不能直接连五秒杀；阿蓝怒气 +1）。',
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
      desc: '下一颗只有你看得见的黑子，可偷偷凑五连；阿蓝下到同一点会踩出并拿掉。',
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
      desc: '照出 5×5 内阿蓝的暗影白子，并直接拆除该区域内阿蓝埋的暗雷！',
    },
    bomb: {
      id: 'bomb',
      icon: '💣',
      short: '炸弹',
      name: '埋炸弹',
      cost: 1,
      bg: '#ffedd5',
      mode: 'empty',
      rage: 1,
      confirmText: '确认埋炸弹',
      desc: '在空位埋雷，谁踩到周围 3×3 黑白子全炸飞（金身子免疫；阿蓝怒气 +1）。',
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
      desc: '选一片 3×3，里面的未护盾棋子随机换位，可打乱阿蓝攻势（可能伤到双方）。',
    },
  };
  const SKILL_LIST = Object.values(SKILLS);

  // Symmetric, 1-Turn Telegraphed Boss Skills (Zero sneak attacks — always gives player 1 full counter turn!)
  const BOSS_SKILLS = [
    {
      id: 'convert',
      icon: '🔄',
      name: '荷官策反',
      short: '黑变白',
      targetType: 'playerStone',
      desc: '提前锁定你的威胁黑子，下回合若未反制将直接把它染成白子！',
    },
    {
      id: 'double',
      icon: '⚡',
      name: '荷官双落',
      short: '连落两白',
      targetType: 'none',
      desc: '下回合连续落下 2 颗白子反攻（第 2 子不可直接连五秒杀，用于做杀/双堵）！',
    },
    {
      id: 'remove',
      icon: '💨',
      name: '微信撤回',
      short: '移除一黑',
      targetType: 'playerStone',
      desc: '提前锁定你的关键进攻黑子，下回合将其直接移除！',
    },
    {
      id: 'cat',
      icon: '🐾',
      name: '8.7kg 蓝猫压盘',
      short: '压9点2回合',
      targetType: 'catArea',
      desc: '下回合蓝猫压住红框 3×3 共 9 个交叉点，持续 2 回合不能落子！',
    },
    {
      id: 'stealth',
      icon: '👻',
      name: '暗影白子',
      short: '隐身白子',
      targetType: 'none',
      desc: '下回合在关键处落下一颗隐身白子（可用【📡 扫描 5×5】照出显形）！',
    },
    {
      id: 'bomb',
      icon: '💣',
      name: '荷官暗雷',
      short: '埋藏暗雷',
      targetType: 'none',
      desc: '下回合在关键处偷偷埋下暗雷（可用【📡 扫描 5×5】一扫拆弹）！',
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
    warn() { tone(330, 0.14, 'sawtooth', 0.08, 0, 440); tone(440, 0.2, 'sawtooth', 0.09, 0.14, 290); },
    bossUlt() { tone(165, 0.34, 'sawtooth', 0.12, 0, 68); tone(230, 0.25, 'square', 0.07, 0.08, 108); },
    counter() { [523, 784, 1046, 1318].forEach((f, i) => tone(f, 0.2, 'triangle', 0.12, i * 0.045)); },
    shield() { tone(440, 0.18, 'sine', 0.11, 0, 880); tone(660, 0.22, 'triangle', 0.1, 0.07, 990); },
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
          <button type="button" id="g4-boss-chip" class="g4-boss-chip" title="点击查看阿蓝怒气与大招说明">
            <span class="g4-boss-name">○ 阿蓝</span>
            <span id="g4-boss-pips" class="g4-boss-pips"></span>
            <span id="g4-boss-next" class="g4-boss-next">怒气 1/3</span>
          </button>
        </div>
        <div class="g4-top-right">
          <span id="g4-round-pill" class="g4-round-pill">第 1 回合</span>
          <button type="button" id="g4-sfx-btn" class="g4-icon-btn is-on" aria-label="开关音效" title="开关音效">🔊</button>
          <button type="button" id="g4-rule-btn" class="g4-icon-btn" aria-label="规则与战绩" title="规则与战绩">📖</button>
          <button type="button" id="g4-restart-btn" class="g4-icon-btn" aria-label="重开棋局" title="重开棋局">↻</button>
        </div>
      </div>

      <!-- Boss Telegraph Warning Banner (1-turn open-info warning with zero sneak attacks) -->
      <div id="g4-ult-banner" class="g4-ult-banner" hidden>
        <span id="g4-ult-tag" class="g4-ult-tag">⚠️ 预警</span>
        <span id="g4-ult-txt" class="g4-ult-txt"></span>
      </div>

      <!-- Unmissable Turn Quiz Reminder / Counter-Interrupt Banner -->
      <button type="button" id="g4-quiz-banner" class="g4-quiz-banner">
        <span class="g4-qb-pulse" aria-hidden="true"></span>
        <span id="g4-qb-text" class="g4-qb-text"><strong>本回合可答题！</strong>答对 3 选 1 拿技能 +1 能量</span>
        <span id="g4-qb-cta" class="g4-qb-cta">去答题 →</span>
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
  let shieldedStones = new Map();     // idx -> remaining turns of Gold Shield protection for black stone
  let catCenter = -1;
  let catTurns = 0;
  let history = [];

  let round = 1;
  let myTurn = true;
  let gameOver = false;
  let doubleStep = 0;                 // 0 = normal, 1 = double active (placing 1st stone), 2 = placing 2nd stone (no instant 5!)
  let removedThisTurnIdx = -1;        // intersection removed by player's Remove this turn (cannot refill same turn)
  let myEnergy = 2;
  let bossEnergy = 1;                 // 0..3 rage bar
  let bossMoveCount = 0;              // +1 energy every 3 Alan moves
  let bossPendingUlt = null;          // null | { skill: BOSS_SKILLS_ITEM, targetIdx: number }
  let bossSkillBag = [];
  let lastBossSkillId = '';
  let playerCounterArmed = false;     // true when 🛡️ 金身反制 is armed for Alan's next ult
  let bonusDrawPending = false;       // true when Counter Shield reflected an ult -> free extra 3-pick-1!
  let counterCount = 0;               // number of Boss ults disrupted / reflected this match

  let hand = [];
  let activeCardIdx = -1;
  let lastMove = -1;
  let quizUsedThisTurn = false;
  let quizCursor = 0;
  let cardsPlayed = 0;
  let winLine = [];

  // Visual transient effects
  let flashEffect = null; // { type: 'scan'|'boom'|'shuffle'|'counter', center: number, radius: number, cells: Set<number> }
  let recentlyRevealed = new Set();

  // Pointer preview / touch confirm state
  let previewIdx = -1;
  let hoverIdx = -1;
  let pointerDragging = false;
  let dragStartIdx = -1;
  let dragMoved = false;
  let bossTimers = [];

  function clearBossTimers() {
    while (bossTimers.length) clearTimeout(bossTimers.pop());
  }

  function scheduleBoss(fn, ms) {
    const id = setTimeout(() => {
      bossTimers = bossTimers.filter(t => t !== id);
      fn();
    }, ms);
    bossTimers.push(id);
  }

  // Build static SVG grid once (strict 50 + k * 100 intersections for 0px exact snap)
  function buildStaticGrid() {
    const g = $('g4-layer-grid');
    const parts = [];
    for (let i = 0; i < N; i++) {
      const p = 50 + i * 100;
      parts.push(`<text x="${p}" y="26" text-anchor="middle" font-size="22" font-weight="700" fill="#7c5b36" opacity="0.58" font-family="ui-monospace,monospace">${COLS[i]}</text>`);
      parts.push(`<text x="20" y="${p + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="#7c5b36" opacity="0.58" font-family="ui-monospace,monospace">${i + 1}</text>`);
    }
    for (let i = 0; i < N; i++) {
      const p = 50 + i * 100;
      const sw = (i === 0 || i === N - 1) ? 4 : 2.6;
      parts.push(`<line x1="50" y1="${p}" x2="1250" y2="${p}" stroke="#6b4e2e" stroke-width="${sw}" stroke-linecap="square" />`);
      parts.push(`<line x1="${p}" y1="50" x2="${p}" y2="1250" stroke="#6b4e2e" stroke-width="${sw}" stroke-linecap="square" />`);
    }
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
      shieldedStones: new Map(shieldedStones),
      catCenter,
      catTurns,
      bossEnergy,
      bossMoveCount,
      bossPendingUlt: bossPendingUlt ? { skill: bossPendingUlt.skill, targetIdx: bossPendingUlt.targetIdx } : null,
      bossSkillBag: [...bossSkillBag],
      lastBossSkillId,
      playerCounterArmed,
      lastMove,
      round,
    });
    if (history.length > 20) history.shift();
  }

  function catCells(center = catCenter, turns = catTurns) {
    if (center < 0 || turns <= 0) return new Set();
    const s = new Set(), cx = gx(center), cy = gy(center);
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
    el._t = setTimeout(() => el.classList.remove('show'), 1550);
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

  // Checks if placing/converting `who` at `idx` immediately forms a 5-in-a-row (using full real board + who's stealth)
  function wouldMakeFive(idx, who) {
    const x0 = gx(idx), y0 = gy(idx);
    for (const [dx, dy] of DIRS) {
      let cnt = 1;
      for (const s of [-1, 1]) {
        for (let k = 1; k < 5; k++) {
          const ni = at(x0 + dx * k * s, y0 + dy * k * s);
          if (ni < 0 || !stoneAt(ni, who)) break;
          cnt++;
        }
      }
      if (cnt >= 5) return true;
    }
    return false;
  }

  // Checks if placing `who` at `idx` on a given Int8Array `bArr` forms 5-in-a-row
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
      if (!stoneAt(i, who)) continue;
      const x0 = gx(i), y0 = gy(i);
      for (const [dx, dy] of DIRS) {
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

  function countConvertibleWhiteStones() {
    let n = 0;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] === 2 && !wouldMakeFive(i, 1)) n++;
    }
    return n;
  }

  function countAllStones() {
    let n = 0;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== 0 || stealth.has(i)) n++;
    }
    return n;
  }

  function countHiddenBossHazards() {
    let n = 0;
    for (const v of stealth.values()) if (v === 2) n++;
    for (const b of bombs.values()) if (b.owner === 2 && !b.revealed) n++;
    return n;
  }

  function hasHiddenOrHazardOnBoard() {
    return countHiddenBossHazards() > 0 ||
      (bossPendingUlt && (bossPendingUlt.skill.id === 'stealth' || bossPendingUlt.skill.id === 'bomb'));
  }

  function addBossEnergy(delta) {
    if (delta <= 0) return;
    bossEnergy = Math.min(BOSS_MAX_ENERGY, bossEnergy + delta);
  }

  // ===== HIGH-STRENGTH TACTICAL GOMOKU AI ENGINE =====
  // Exact 4-axis pattern scanner + combo threat detector + shallow VCF + 2-ply Minimax lookahead
  // Alan respects fog-of-war: cannot see player's stealth black stones or unrevealed player bombs.
  function buildAiBoardView() {
    const view = new Int8Array(board);
    for (const [idx, owner] of stealth.entries()) {
      if (owner === 2 && view[idx] === 0) view[idx] = 2;
    }
    return view;
  }

  function aiAvoidSet() {
    const avoid = catCells();
    for (const [idx, b] of bombs.entries()) {
      if (b.owner === 2 || b.revealed) avoid.add(idx);
    }
    return avoid;
  }

  // Reusable 11-cell scratch buffer (indices 0..10, center = 5) for zero-GC speed
  const _lineBuf = new Int8Array(11);

  const PAT_NONE = 0;
  const PAT_SLEEP2 = 1;
  const PAT_OPEN2 = 2;
  const PAT_SLEEP3 = 3;
  const PAT_OPEN3 = 4;
  const PAT_RUSH4 = 5;
  const PAT_OPEN4 = 6;
  const PAT_FIVE = 7;

  // Analyze exact tactical shape created by placing `who` at (x0, y0) along axis (dx, dy)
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

    // 1. Check FIVE (contiguous >= 5 around center 5)
    let l = 5, r = 5;
    while (l > 0 && _lineBuf[l - 1] === 1) l--;
    while (r < 10 && _lineBuf[r + 1] === 1) r++;
    if (r - l + 1 >= 5) return { pat: PAT_FIVE, winOff: 0 };

    // 2. Check win points (empty cells p in 1..9 that complete a FIVE containing center 5)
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

    // 3. Check true OPEN_THREE (live 3 or split live 3: adding 1 stone at p in 2..8 creates 011110 containing center 5)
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

    // 4. Check SLEEP_THREE (any 5-window containing center 5 has 3 friendly + 2 empty, 0 blocked)
    for (let s = 1; s <= 5; s++) {
      let ones = 0, blocked = false;
      for (let j = s; j < s + 5; j++) {
        if (_lineBuf[j] === 2) { blocked = true; break; }
        if (_lineBuf[j] === 1) ones++;
      }
      if (!blocked && ones >= 3) return { pat: PAT_SLEEP3, winOff: 0 };
    }

    // 5. Check OPEN_TWO (any 6-window containing center 5 with both ends empty, 0 blocked, >= 2 friendly)
    for (let s = 0; s <= 5; s++) {
      if (_lineBuf[s] !== 0 || _lineBuf[s + 5] !== 0) continue;
      let ones = 0, blocked = false;
      for (let j = s + 1; j < s + 5; j++) {
        if (_lineBuf[j] === 2) { blocked = true; break; }
        if (_lineBuf[j] === 1) ones++;
      }
      if (!blocked && ones >= 2) return { pat: PAT_OPEN2, winOff: 0 };
    }

    // 6. Check SLEEP_TWO (any 5-window containing center 5 with 2 friendly + 3 empty, 0 blocked)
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

  // Exact tactical evaluation matching required tier hierarchy:
  // FIVE(1000000) > OPEN_FOUR(180000) > DOUBLE_FOUR/FOUR_THREE(140000) > RUSH_FOUR(45000)
  // > DOUBLE_THREE(42000) > OPEN_THREE(12000) > SLEEP_THREE(2800) > DOUBLE_TWO(2600) > OPEN_TWO(800)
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

    // Center control & nearby stone cohesion tie-breaker
    const centerDist = Math.abs(x0 - 6) + Math.abs(y0 - 6);
    score += Math.max(0, 24 - centerDist * 2);

    return { score, five, open4, rush4, open3, sleep3, open2, sleep2, rush4WinIdx };
  }

  function getAiCandidates(view, avoid, radius = 2) {
    const cands = new Set();
    let hasAny = false;
    for (let i = 0; i < CELLS; i++) {
      if (view[i] === 0) continue;
      hasAny = true;
      const x0 = gx(i), y0 = gy(i);
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const ni = at(x0 + dx, y0 + dy);
          if (ni >= 0 && view[ni] === 0 && !avoid.has(ni)) cands.add(ni);
        }
      }
    }
    if (!hasAny) {
      if (!avoid.has(6 * N + 6)) cands.add(6 * N + 6);
      else {
        for (let i = 0; i < CELLS; i++) if (!avoid.has(i)) { cands.add(i); break; }
      }
    }
    if (!cands.size) {
      for (let i = 0; i < CELLS; i++) if (view[i] === 0 && !avoid.has(i)) cands.add(i);
    }
    return [...cands];
  }

  // Shallow VCF (Victory by Continuous Fours) verification — finds forcing 冲四连杀 up to 5 plies!
  function findVcfMove(view, who, aiAvoid, catBlocked, maxDepth, budget) {
    if (maxDepth <= 0 || budget.nodes <= 0) return -1;
    const opp = who === 2 ? 1 : 2;
    const cands = getAiCandidates(view, who === 2 ? aiAvoid : catBlocked, 2);
    const forcing = [];

    // First check if opponent already has an immediate FIVE — if so, only an immediate FIVE by `who` wins!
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
      if (det.open4 >= 1 || det.rush4 >= 2) return idx; // Unstoppable!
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
      if (catBlocked.has(winIdx)) {
        // Opponent literally cannot block inside blue cat's 9 locked points -> instant win!
        view[idx] = 0;
        return idx;
      }
      // Opponent MUST block at winIdx
      const oppCounterWin = wouldMakeFiveOnArr(winIdx, opp, view);
      if (!oppCounterWin) {
        view[winIdx] = opp;
        const nextWin = findVcfMove(view, who, aiAvoid, catBlocked, maxDepth - 2, budget);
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
    const { forbidInstantWin = false, excludeIdx = -1 } = opts;
    const view = buildAiBoardView();
    const avoid = aiAvoidSet();
    if (excludeIdx >= 0) avoid.add(excludeIdx);
    const catOnly = catCells();
    let cands = getAiCandidates(view, avoid, 2);
    if (!cands.length) return -1;

    if (forbidInstantWin) {
      const nonWin = cands.filter(i => !wouldMakeFiveOnArr(i, 2, view));
      if (nonWin.length) cands = nonWin;
    }

    const scored = [];
    let bestBlockFive = -1, bestBlockFiveAtk = -1;
    let bestAtk = -1, maxAtkScore = -1;
    let maxDefScore = -1;

    for (let k = 0; k < cands.length; k++) {
      const i = cands[k];
      const atk = evalMoveDetailed(i, 2, view);
      if (!forbidInstantWin && atk.five >= 1) return i; // Instant 5-in-a-row win!
      const def = evalMoveDetailed(i, 1, view);
      if (def.five >= 1 && atk.score > bestBlockFiveAtk) {
        bestBlockFiveAtk = atk.score;
        bestBlockFive = i;
      }
      if (atk.score > maxAtkScore) { maxAtkScore = atk.score; bestAtk = i; }
      if (def.score > maxDefScore) { maxDefScore = def.score; }
      scored.push({ i, atk, def, base: atk.score * 1.16 + def.score * 1.08 });
    }

    // Must block player's immediate 5-in-a-row
    if (bestBlockFive >= 0) return bestBlockFive;

    // Shallow VCF attack verification (only when winning is permitted)
    if (!forbidInstantWin) {
      if (maxAtkScore >= 180000) return bestAtk; // Alan's unstoppable 活四!
      const vcfMove = findVcfMove(view, 2, avoid, catOnly, 5, { nodes: 48 });
      if (vcfMove >= 0) return vcfMove;
    }

    // Build top 12 high-value candidates (blend of top combined, top attack, top defense)
    scored.sort((a, b) => b.base - a.base);
    const pickedMap = new Map();
    for (const s of scored.slice(0, 10)) pickedMap.set(s.i, s);
    const byDef = [...scored].sort((a, b) => b.def.score - a.def.score);
    for (const s of byDef.slice(0, 4)) if (pickedMap.size < 14) pickedMap.set(s.i, s);
    const byAtk = [...scored].sort((a, b) => b.atk.score - a.atk.score);
    for (const s of byAtk.slice(0, 4)) if (pickedMap.size < 14) pickedMap.set(s.i, s);
    const top = [...pickedMap.values()];

    // 2-Ply Minimax Lookahead: simulate Alan's move -> evaluate Player's sharpest reply & Alan's follow-up
    let bestMove = top[0].i;
    let bestNet = -Infinity;

    for (let t = 0; t < top.length; t++) {
      const cand = top[t];
      view[cand.i] = 2;

      let worstReply = 0;
      let bestWhiteFollow = 0;
      const replies = getAiCandidates(view, catOnly, 2);

      // If Alan's candidate creates a forcing RUSH_FOUR (and player has no FIVE), player MUST block at rush4WinIdx!
      const forcedIdx = (cand.atk.rush4 >= 1 && cand.atk.rush4WinIdx >= 0 && view[cand.atk.rush4WinIdx] === 0 && !catOnly.has(cand.atk.rush4WinIdx))
        ? cand.atk.rush4WinIdx
        : -1;

      if (forcedIdx >= 0) {
        // Check if player has an existing FIVE elsewhere first
        let playerCanWinNow = false;
        for (let r = 0; r < replies.length; r++) {
          if (wouldMakeFiveOnArr(replies[r], 1, view)) { playerCanWinNow = true; break; }
        }
        if (playerCanWinNow) {
          worstReply = 1000000;
        } else {
          // Player is forced to play forcedIdx! Evaluate player's accidental counter-threat + Alan's next strike
          const forcedDet = evalMoveDetailed(forcedIdx, 1, view);
          worstReply = forcedDet.score;
          view[forcedIdx] = 1;
          const followCands = getAiCandidates(view, avoid, 2);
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
          const ri = replies[r];
          const pDet = evalMoveDetailed(ri, 1, view);
          if (pDet.score > worstReply) worstReply = pDet.score;
          if (pDet.score >= 42000) blackMultiThreats++;
          if (worstReply >= 1000000) break;
        }
        if (blackMultiThreats >= 2 && worstReply < 140000) {
          worstReply = Math.max(worstReply, 95000);
        }
        // Check Alan's offensive follow-up potential (constructs 四三杀 & 双活三 proactively!)
        if (worstReply < 140000) {
          const wCands = getAiCandidates(view, avoid, 1);
          for (let f = 0; f < wCands.length; f++) {
            const fi = wCands[f];
            const wDet = evalMoveDetailed(fi, 2, view);
            if (wDet.score > bestWhiteFollow) bestWhiteFollow = wDet.score;
            if (bestWhiteFollow >= 180000) break;
          }
        }
      }

      view[cand.i] = 0;

      let net = cand.atk.score * 1.18 + cand.def.score * 0.96;

      // Penalize allowing player lethal/forcing counterplay
      if (worstReply >= 1000000) net -= 1200000;
      else if (worstReply >= 180000) net -= 340000;
      else if (worstReply >= 140000) net -= 260000;
      else if (worstReply >= 45000) net -= 72000;
      else if (worstReply >= 42000) net -= 88000; // Must stop player 双活三!
      else if (worstReply >= 12000) net -= 22000; // Must pre-empt player 活三!
      else net -= worstReply * 0.75;

      // Reward Alan's follow-up attack threats (四三杀 / 双活三 construction)
      if (worstReply < 140000) {
        if (bestWhiteFollow >= 180000) net += 36000;
        else if (bestWhiteFollow >= 140000) net += 30000;
        else if (bestWhiteFollow >= 42000) net += 15000;
        else net += bestWhiteFollow * 0.22;
      }

      // Bonus for proactively building Alan's own 活四/四三杀/双活三 when safe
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

  // Find player's highest-threat visible black stone (for Boss Convert / Remove lock-on)
  function findBestPlayerTarget(opts = {}) {
    const { forbidWhiteInstantWin = false, includeShielded = false } = opts;
    const view = buildAiBoardView();
    let best = -1, bestS = -1;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== 1) continue;
      if (!includeShielded && shieldedStones.has(i)) continue;
      if (forbidWhiteInstantWin && wouldMakeFiveOnArr(i, 2, view)) continue;
      view[i] = 0;
      const pScore = evalMoveDetailed(i, 1, view).score;
      const wScore = evalMoveDetailed(i, 2, view).score;
      view[i] = 1;
      const total = pScore * 1.15 + wScore * 0.35;
      if (total > bestS) { bestS = total; best = i; }
    }
    return best;
  }

  // Find densest player attack cluster for 8.7kg Blue Cat 3x3 pressure (always 9 points inside 1..N-2)
  function findBestCatCenter() {
    const view = buildAiBoardView();
    let bestCenter = 6 * N + 6;
    let bestScore = -1;
    for (let cy = 1; cy <= N - 2; cy++) {
      for (let cx = 1; cx <= N - 2; cx++) {
        let s = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ni = at(cx + dx, cy + dy);
            if (view[ni] === 1) s += 380;
            else if (view[ni] === 2) s -= 260;
            else if (view[ni] === 0) {
              const pDet = evalMoveDetailed(ni, 1, view);
              s += Math.min(pDet.score, 45000) * 0.08;
            }
          }
        }
        if (s > bestScore) { bestScore = s; bestCenter = at(cx, cy); }
      }
    }
    return bestCenter;
  }

  // ===== BOMB DETONATION (3x3 clears all unshielded black & white stones) =====
  function detonateBomb(centerIdx, whoStepped) {
    bombs.delete(centerIdx);
    const blast = areaCells(centerIdx, 1);
    let cleared = 0, savedByShield = 0;
    for (const ni of blast) {
      if (shieldedStones.has(ni) && board[ni] === 1) {
        savedByShield++;
        continue;
      }
      if (board[ni] !== 0) { board[ni] = 0; cleared++; }
      if (stealth.has(ni)) { stealth.delete(ni); cleared++; }
      recentlyRevealed.delete(ni);
    }
    if (lastMove >= 0 && blast.includes(lastMove) && board[lastMove] === 0) lastMove = -1;
    SFX.boom();
    shake(true);
    setFlash('boom', centerIdx, 1, 950);
    const stepper = whoStepped === 1 ? '你' : '阿蓝';
    const shieldNote = savedByShield > 0 ? `（🛡️ ${savedByShield} 颗金身黑子免疫爆炸！）` : '';
    showCutIn('💣 炸弹引爆！', `${stepper}踩中了炸弹！`, `以 ${coordLabel(centerIdx)} 为中心 3×3 共炸掉 ${cleared} 颗棋子！${shieldNote}`, '#f97316');
    $('g4-note').textContent = `💣 ${stepper}在 ${coordLabel(centerIdx)} 踩到炸弹！周围 3×3 炸飞 ${cleared} 颗棋子！${shieldNote}`;
  }

  // ===== SKILL VALIDATION & TARGETING =====
  function isSkillUsableNow(sk) {
    if (sk.id === 'remove') return countVisibleStones(2) > 0;
    if (sk.id === 'convert') return countConvertibleWhiteStones() > 0;
    if (sk.id === 'undo') return history.length > 0;
    if (sk.id === 'double') return doubleStep === 0;
    if (sk.id === 'shuffle') return countAllStones() >= 1;
    if (sk.id === 'counter') return !playerCounterArmed;
    return true;
  }

  function getActiveSkill() {
    return activeCardIdx >= 0 ? hand[activeCardIdx] : null;
  }

  function hasLegalDoubleSecondMove() {
    const blocked = catCells();
    for (let i = 0; i < CELLS; i++) {
      if (blocked.has(i) || i === removedThisTurnIdx) continue;
      if (board[i] !== 0 || stealth.get(i) === 1) continue;
      if (!wouldMakeFive(i, 1)) return true;
    }
    return false;
  }

  function validateTarget(idx) {
    if (idx < 0 || idx >= CELLS) return { ok: false, reason: '请点棋盘交叉点。' };
    const blocked = catCells();
    const sk = getActiveSkill();

    if (!sk) {
      if (blocked.has(idx)) {
        return { ok: false, reason: `🐾 蓝猫压住这 3×3 共 9 个交叉点，剩 ${catTurns} 回合内不能落子。` };
      }
      if (idx === removedThisTurnIdx) {
        return { ok: false, reason: `💥 ${coordLabel(idx)} 刚被移除余波未散，本回合请在其他空交叉点落子。` };
      }
      if (board[idx] !== 0) return { ok: false, reason: '这个交叉点已有棋子，请选择空交叉点。' };
      if (stealth.get(idx) === 1) return { ok: false, reason: '这里已有你的隐身黑子。' };
      if (doubleStep === 2 && wouldMakeFive(idx, 1)) {
        return { ok: false, reason: '⚡ 双机位连拍第 2 子不可直接连五绝杀！请用于做双杀/活四或强力防守。' };
      }
      return { ok: true, label: doubleStep === 2 ? '确认连拍第2子' : '确认落子' };
    }

    if (sk.mode === 'enemy') {
      if (board[idx] !== 2) return { ok: false, reason: `【${sk.name}】请选择棋盘上绿圈高亮的阿蓝白子。` };
      if (sk.id === 'convert' && wouldMakeFive(idx, 1)) {
        return { ok: false, reason: '🀄 策反白变黑不能一步直接变出五连绝杀！请用于破阿蓝攻势或做双活三。' };
      }
      return { ok: true, label: sk.confirmText };
    }
    if (sk.mode === 'empty') {
      if (blocked.has(idx)) {
        return { ok: false, reason: `🐾 蓝猫压住这 3×3 共 9 个交叉点，不能在此使用【${sk.name}】。` };
      }
      if (sk.id === 'stealth' && idx === removedThisTurnIdx) {
        return { ok: false, reason: `💥 ${coordLabel(idx)} 刚被移除余波未散，本回合不能立刻回填。` };
      }
      if (board[idx] !== 0 || stealth.get(idx) === 1) {
        return { ok: false, reason: `【${sk.name}】请选择空白交叉点。` };
      }
      if (sk.id === 'stealth' && doubleStep === 2 && wouldMakeFive(idx, 1)) {
        return { ok: false, reason: '⚡ 连拍第 2 子（含隐身）不可直接连五绝杀！请用于做双杀或防守。' };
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
      const hasStone = cells.some(c => (board[c] !== 0 && !shieldedStones.has(c)) || stealth.has(c));
      if (!hasStone) return { ok: false, reason: '这片 3×3 里没有可重排的棋子，请选其他有棋子的区域。' };
      return { ok: true, label: sk.confirmText };
    }
    return { ok: false, reason: '' };
  }

  // ===== RENDERING =====
  function renderBoardSvg() {
    const sk = getActiveSkill();
    const zones = [];
    const stones = [];
    const badges = [];
    const prev = [];

    // 1. Zones Layer: Active Blue Cat 3x3 pressure box + crisp badge above stones
    if (catCenter >= 0 && catTurns > 0) {
      const cx = gx(catCenter), cy = gy(catCenter);
      const x0 = Math.max(0, cx - 1) * 100;
      const y0 = Math.max(0, cy - 1) * 100;
      const x1 = (Math.min(N - 1, cx + 1) + 1) * 100;
      const y1 = (Math.min(N - 1, cy + 1) + 1) * 100;
      const w = x1 - x0, h = y1 - y0;
      const midX = x0 + w / 2;
      const badgeW = 348, badgeH = 54;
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
          <text x="${bx + badgeW / 2}" y="${by + 35}" text-anchor="middle" font-size="22" font-weight="800" fill="#fef08a">🐾 蓝猫压住9点不能落子·剩${catTurns}回合</text>
        </g>
      `);
    }

    // Telegraphed Blue Cat 3x3 Target Zone (next turn preview!)
    if (bossPendingUlt && bossPendingUlt.skill.id === 'cat' && bossPendingUlt.targetIdx >= 0) {
      const t = bossPendingUlt.targetIdx;
      const cx = gx(t), cy = gy(t);
      const x0 = Math.max(0, cx - 1) * 100;
      const y0 = Math.max(0, cy - 1) * 100;
      const x1 = (Math.min(N - 1, cx + 1) + 1) * 100;
      const y1 = (Math.min(N - 1, cy + 1) + 1) * 100;
      const w = x1 - x0, h = y1 - y0;
      const midX = x0 + w / 2;
      const isShielded = playerCounterArmed;
      const badgeW = 336, badgeH = 52;
      const bx = Math.max(16, Math.min(1300 - badgeW - 16, midX - badgeW / 2));
      const by = y0 >= badgeH + 14 ? (y0 - badgeH - 6) : Math.min(1300 - badgeH - 12, y1 + 8);
      zones.push(`
        <rect class="${isShielded ? 'g4-shield-pulse' : 'g4-lock-pulse'}"
          x="${x0 + 8}" y="${y0 + 8}" width="${w - 16}" height="${h - 16}" rx="22"
          fill="${isShielded ? 'rgba(16,185,129,0.16)' : 'rgba(239,68,68,0.14)'}"
          stroke="${isShielded ? '#059669' : '#dc2626'}" stroke-width="7" stroke-dasharray="16 10" />
      `);
      badges.push(`
        <g>
          <rect x="${bx}" y="${by}" width="${badgeW}" height="${badgeH}" rx="15"
            fill="${isShielded ? 'rgba(6,78,59,0.94)' : 'rgba(127,29,29,0.94)'}"
            stroke="${isShielded ? '#fde047' : '#fbbf24'}" stroke-width="3" />
          <text x="${bx + badgeW / 2}" y="${by + 34}" text-anchor="middle" font-size="21" font-weight="900" fill="#fef08a">
            ${isShielded ? '🛡️ 金身已拦截·下回合反弹蓝猫' : '🎯 下回合蓝猫将压此 3×3 共9点'}
          </text>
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
        counter: ['rgba(16,185,129,0.28)', '#059669'],
      }[flashEffect.type] || ['rgba(255,206,25,0.24)', '#d97706'];
      zones.push(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="20" fill="${colors[0]}" stroke="${colors[1]}" stroke-width="7" />`);
    }

    // Highlight scorched spot from Remove this turn
    if (removedThisTurnIdx >= 0 && myTurn) {
      const cx = 50 + gx(removedThisTurnIdx) * 100, cy = 50 + gy(removedThisTurnIdx) * 100;
      zones.push(`
        <circle cx="${cx}" cy="${cy}" r="36" fill="rgba(245,158,11,0.14)" stroke="#d97706" stroke-width="4" stroke-dasharray="10 8" />
        <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="24" font-weight="800" fill="#b45309">余波</text>
      `);
    }

    // Highlight enemy target stones when Remove / Convert is selected
    if (sk && sk.mode === 'enemy') {
      for (let i = 0; i < CELLS; i++) {
        if (board[i] !== 2) continue;
        const cx = 50 + gx(i) * 100, cy = 50 + gy(i) * 100;
        const forbidden = sk.id === 'convert' && wouldMakeFive(i, 1);
        if (forbidden) {
          zones.push(`<circle cx="${cx}" cy="${cy}" r="48" fill="rgba(220,38,38,0.16)" stroke="#dc2626" stroke-width="5" stroke-dasharray="10 6" />`);
          badges.push(`<text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="22" font-weight="900" fill="#dc2626">禁五</text>`);
        } else {
          zones.push(`<circle cx="${cx}" cy="${cy}" r="48" fill="rgba(16,185,129,0.22)" stroke="#059669" stroke-width="6" />`);
        }
      }
    }

    // Mark forbidden instant-5 empty cells during Double Move Step 2 (so player sees rule clearly!)
    if (doubleStep === 2 && myTurn && !gameOver && (!sk || sk.id === 'stealth')) {
      const blocked = catCells();
      for (let i = 0; i < CELLS; i++) {
        if (board[i] !== 0 || stealth.get(i) === 1 || blocked.has(i) || i === removedThisTurnIdx) continue;
        if (wouldMakeFive(i, 1)) {
          const cx = 50 + gx(i) * 100, cy = 50 + gy(i) * 100;
          zones.push(`
            <circle cx="${cx}" cy="${cy}" r="36" fill="rgba(220,38,38,0.16)" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 6" />
            <text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="22" font-weight="900" fill="#dc2626">禁五</text>
          `);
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
        const isShielded = !isWhite && shieldedStones.has(i);
        const shieldRing = isShielded
          ? `<circle class="g4-shield-pulse" cx="${cx}" cy="${cy}" r="48" fill="rgba(250,204,21,0.16)" stroke="#f59e0b" stroke-width="7" />`
          : '';
        const lastDot = i === lastMove ? `<circle cx="${cx}" cy="${cy}" r="11" fill="#ee633e" />` : '';
        const shieldIcon = isShielded
          ? `<text x="${cx + 28}" y="${cy - 22}" text-anchor="middle" font-size="30">🛡️</text>`
          : '';
        stones.push(`
          <g>
            ${winRing}${scanRing}${shieldRing}
            <circle cx="${cx}" cy="${cy}" r="42"
              fill="url(#${isWhite ? 'g4-grad-white' : 'g4-grad-black'})"
              stroke="${isWhite ? '#7c6a52' : '#111d20'}" stroke-width="3"
              filter="url(#g4-stone-shadow)" />
            ${lastDot}${shieldIcon}
          </g>
        `);
      }
    }

    // 2.5 Boss Locked Stone Target Reticle (for 荷官策反 / 微信撤回 — pulsing red ring + 🎯 锁定 badge!)
    if (bossPendingUlt && bossPendingUlt.targetIdx >= 0 &&
        (bossPendingUlt.skill.id === 'convert' || bossPendingUlt.skill.id === 'remove')) {
      const t = bossPendingUlt.targetIdx;
      const cx = 50 + gx(t) * 100, cy = 50 + gy(t) * 100;
      const isProtected = playerCounterArmed || shieldedStones.has(t);
      const pillW = 166, pillH = 42;
      const px = Math.max(12, Math.min(1300 - pillW - 12, cx - pillW / 2));
      const py = cy >= 110 ? (cy - 92) : (cy + 54);
      const lockText = isProtected
        ? '🛡️ 金身反制'
        : (bossPendingUlt.skill.id === 'convert' ? '🎯 策反锁定' : '🎯 撤回锁定');
      badges.push(`
        <g class="${isProtected ? 'g4-shield-pulse' : 'g4-lock-pulse'}">
          <circle cx="${cx}" cy="${cy}" r="50" fill="none"
            stroke="${isProtected ? '#eab308' : '#dc2626'}" stroke-width="8" stroke-dasharray="16 8" />
          <line x1="${cx - 60}" y1="${cy}" x2="${cx - 42}" y2="${cy}" stroke="${isProtected ? '#eab308' : '#dc2626'}" stroke-width="6" />
          <line x1="${cx + 42}" y1="${cy}" x2="${cx + 60}" y2="${cy}" stroke="${isProtected ? '#eab308' : '#dc2626'}" stroke-width="6" />
          <line x1="${cx}" y1="${cy - 60}" x2="${cx}" y2="${cy - 42}" stroke="${isProtected ? '#eab308' : '#dc2626'}" stroke-width="6" />
          <line x1="${cx}" y1="${cy + 42}" x2="${cx}" y2="${cy + 60}" stroke="${isProtected ? '#eab308' : '#dc2626'}" stroke-width="6" />
          <rect x="${px}" y="${py}" width="${pillW}" height="${pillH}" rx="12"
            fill="${isProtected ? 'rgba(6,78,59,0.95)' : 'rgba(153,27,27,0.96)'}"
            stroke="#fde047" stroke-width="3" />
          <text x="${px + pillW / 2}" y="${py + 28}" text-anchor="middle" font-size="21" font-weight="900" fill="#fef08a">${lockText}</text>
        </g>
      `);
    }

    // 3. Preview / Crosshair Layer
    const pIdx = previewIdx >= 0 ? previewIdx : hoverIdx;
    if (pIdx >= 0 && myTurn && !gameOver) {
      const px = gx(pIdx), py = gy(pIdx);
      const cx = 50 + px * 100, cy = 50 + py * 100;
      const v = validateTarget(pIdx);
      const stroke = v.ok ? '#0a2138' : '#dc2626';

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
    $('g4-round-pill').textContent = `第 ${round} 回合`;
    const turnEl = $('g4-turn-pill');
    if (gameOver) {
      turnEl.textContent = '对局结束';
      turnEl.className = 'g4-turn-pill is-done';
    } else if (myTurn) {
      turnEl.textContent = doubleStep === 2 ? '● 连拍第2子(禁五)' : (doubleStep === 1 ? '● 连拍第1子' : '● 轮到你');
      turnEl.className = 'g4-turn-pill is-me';
    } else {
      turnEl.textContent = '○ 阿蓝思考中…';
      turnEl.className = 'g4-turn-pill is-ai';
    }

    // Compact Boss Energy Capsule (0~3 pips + live status)
    $('g4-boss-pips').innerHTML = [0, 1, 2].map(k => `<i class="${k < bossEnergy ? 'on' : ''} ${bossEnergy >= BOSS_MAX_ENERGY ? 'full' : ''}"></i>`).join('');
    const bossChip = $('g4-boss-chip');
    bossChip.classList.toggle('danger', bossEnergy >= 2 && !playerCounterArmed);
    bossChip.classList.toggle('is-locked', Boolean(bossPendingUlt) && !playerCounterArmed);
    bossChip.classList.toggle('is-shielded', playerCounterArmed);

    if (bossPendingUlt) {
      $('g4-boss-next').textContent = playerCounterArmed
        ? `🛡️ 反制 ${bossPendingUlt.skill.icon}`
        : `⚠️ 锁定 ${bossPendingUlt.skill.icon}${bossPendingUlt.skill.short}`;
    } else if (playerCounterArmed) {
      $('g4-boss-next').textContent = `🛡️ 反制待命 (${bossEnergy}/3)`;
    } else if (bossEnergy >= BOSS_MAX_ENERGY) {
      $('g4-boss-next').textContent = '⚡ 满怒待锁定';
    } else {
      $('g4-boss-next').textContent = `怒气 ${bossEnergy}/3`;
    }

    // Boss 1-Turn Open Telegraph Banner
    const ultBar = $('g4-ult-banner');
    if (bossPendingUlt && !gameOver) {
      ultBar.hidden = false;
      const u = bossPendingUlt;
      const locStr = u.targetIdx >= 0 ? `（锁定 ${coordLabel(u.targetIdx)}）` : '';
      if (playerCounterArmed) {
        ultBar.className = 'g4-ult-banner is-shielded';
        $('g4-ult-tag').textContent = '🛡️ 已布防';
        $('g4-ult-txt').innerHTML = `金身反制就位！阿蓝下回合<strong>【${u.skill.icon} ${u.skill.name}】</strong>将反弹失效并反送你 1 次额外摸牌！`;
      } else {
        ultBar.className = 'g4-ult-banner';
        $('g4-ult-tag').textContent = '⚠️ 大招预警';
        $('g4-ult-txt').innerHTML = `阿蓝满怒！下回合释放<strong>【${u.skill.icon} ${u.skill.name}】${locStr}</strong> · 可答题破招或出🛡️金身反制！`;
      }
    } else if (playerCounterArmed && !gameOver) {
      ultBar.hidden = false;
      ultBar.className = 'g4-ult-banner is-shielded';
      $('g4-ult-tag').textContent = '🛡️ 金身待命';
      $('g4-ult-txt').innerHTML = '反制护盾生效中：将自动反弹阿蓝下一次大招并反送你额外摸牌！';
    } else {
      ultBar.hidden = true;
    }

    // Quiz Banner — transforms into ⚡ 答题拆招！ when Alan has a locked ult!
    const canQuiz = myTurn && !gameOver && !quizUsedThisTurn;
    const isCounterQuiz = canQuiz && Boolean(bossPendingUlt) && !playerCounterArmed;
    const qBanner = $('g4-quiz-banner');
    qBanner.hidden = !canQuiz;
    qBanner.classList.toggle('is-counter', isCounterQuiz);
    if (isCounterQuiz) {
      $('g4-qb-text').innerHTML = `<strong>⚡ 答题拆招！</strong>答对震碎【${bossPendingUlt.skill.name}】清空 2 怒 + 3 选 1 拿卡！`;
      $('g4-qb-cta').textContent = '⚡ 破招 →';
    } else {
      $('g4-qb-text').innerHTML = '<strong>本回合可答题！</strong>答对 3 选 1 拿技能 +1 能量';
      $('g4-qb-cta').textContent = '去答题 →';
    }

    // Alert bar (Active Skill OR Double-2 Rule OR Blue Cat OR Hidden Hazards)
    const activeSk = getActiveSkill();
    const alertBar = $('g4-alert-bar');
    const cancelBtn = $('g4-cancel-skill');
    if (activeSk) {
      alertBar.hidden = false;
      alertBar.className = 'g4-alert-bar is-skill';
      $('g4-alert-txt').textContent = `${activeSk.icon} ${activeSk.name}（⚡${activeSk.cost}）：${activeSk.desc}`;
      cancelBtn.hidden = false;
    } else if (doubleStep === 2) {
      alertBar.hidden = false;
      alertBar.className = 'g4-alert-bar is-skill';
      $('g4-alert-txt').textContent = '⚡ 双机位连拍第 2 子：用于做活四/双活三或强力防守，不可直接连五秒杀！';
      cancelBtn.hidden = true;
    } else if (catTurns > 0) {
      alertBar.hidden = false;
      alertBar.className = 'g4-alert-bar is-cat';
      $('g4-alert-txt').textContent = `🐾 蓝猫压盘中：已压住 3×3 共 9 个交叉点，这些点不能落子（剩 ${catTurns} 回合）`;
      cancelBtn.hidden = true;
    } else {
      const hiddenBossCount = countHiddenBossHazards();
      if (hiddenBossCount > 0 && !bossPendingUlt) {
        alertBar.hidden = false;
        alertBar.className = 'g4-alert-bar is-warn';
        $('g4-alert-txt').textContent = `⚠️ 阿蓝在场上藏了 ${hiddenBossCount} 个暗影白子/暗雷，可用【📡 扫描 5×5】显形拆弹！`;
        cancelBtn.hidden = true;
      } else {
        alertBar.hidden = true;
        cancelBtn.hidden = true;
      }
    }

    // Left Skill Rail: Energy + Quiz/Counter button + Skill cards
    $('g4-energy-val').textContent = `⚡${myEnergy}/${MAX_ENERGY}`;
    $('g4-energy-pips').innerHTML = [0, 1, 2, 3, 4].map(k => `<i class="${k < myEnergy ? 'on' : ''}"></i>`).join('');

    const qBtn = $('g4-quiz-btn');
    qBtn.disabled = !canQuiz;
    qBtn.classList.toggle('can-quiz', canQuiz);
    qBtn.classList.toggle('is-counter', isCounterQuiz);
    $('g4-rq-dot').hidden = !canQuiz;
    qBtn.querySelector('.g4-rq-ico').textContent = isCounterQuiz ? '⚡' : '❓';
    qBtn.querySelector('.g4-rq-title').textContent = isCounterQuiz
      ? '拆招'
      : (canQuiz ? '答题' : (quizUsedThisTurn ? '已答' : '等待'));
    qBtn.querySelector('.g4-rq-sub').textContent = isCounterQuiz
      ? '破大招'
      : (canQuiz ? '3选1' : (quizUsedThisTurn ? '下回合' : '阿蓝中'));

    $('g4-hand').innerHTML = hand.length === 0
      ? '<div class="g4-rail-empty">点上方<br/>答题拿技能</div>'
      : hand.map((sk, idx) => {
        const lowE = sk.cost > myEnergy;
        const usable = isSkillUsableNow(sk);
        const active = activeCardIdx === idx;
        const highlightCounter = sk.id === 'counter' && Boolean(bossPendingUlt) && !playerCounterArmed && !lowE;
        return `
          <button type="button" class="g4-scard ${active ? 'active' : ''} ${lowE ? 'low-e' : ''} ${!usable ? 'unusable' : ''} ${highlightCounter ? 'is-counter-card' : ''}"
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
        const actionName = activeSk ? `${activeSk.icon} ${activeSk.name}` : (doubleStep === 2 ? '连拍第2子' : '黑子落点');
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
      else if (sk.id === 'remove') $('g4-note').textContent = '棋盘上还没有可见的白子，稍后再用吧！';
      else if (sk.id === 'convert') $('g4-note').textContent = '当前没有可策反的白子（策反白变黑不可一步直接连五绝杀）！';
      else if (sk.id === 'double') $('g4-note').textContent = '本回合已经发动【⚡ 双机位连拍】啦！';
      else if (sk.id === 'counter') $('g4-note').textContent = '🛡️ 金身反制已在待命中，无需重复开启！';
      else if (sk.id === 'shuffle') $('g4-note').textContent = '棋盘上还没有棋子可重排！';
      return;
    }

    // Instant Skill 1: Counter Shield (🛡️ 见招拆招·金身反制)
    if (sk.mode === 'instant_counter') {
      myEnergy -= sk.cost;
      hand.splice(idx, 1);
      cardsPlayed++;
      activeCardIdx = -1;
      previewIdx = -1;
      playerCounterArmed = true;

      let shieldedIdx = -1;
      if (bossPendingUlt && bossPendingUlt.targetIdx >= 0 &&
          (bossPendingUlt.skill.id === 'convert' || bossPendingUlt.skill.id === 'remove') &&
          board[bossPendingUlt.targetIdx] === 1) {
        shieldedIdx = bossPendingUlt.targetIdx;
      } else {
        shieldedIdx = findBestPlayerTarget({ includeShielded: false });
      }
      if (shieldedIdx >= 0) {
        shieldedStones.set(shieldedIdx, 2);
      }

      SFX.shield();
      if (bossPendingUlt) {
        showCutIn(
          '🛡️ 见招拆招！',
          '金身反制已就位！',
          `已看穿阿蓝的【${bossPendingUlt.skill.name}】！下回合大招将反弹失效并反送你额外摸牌！`,
          '#10b981'
        );
        $('g4-note').textContent = `🛡️ 金身反制启动！${shieldedIdx >= 0 ? `${coordLabel(shieldedIdx)} 黑子已套金身护盾，` : ''}阿蓝下回合【${bossPendingUlt.skill.name}】将反弹失效并送你额外摸牌！`;
      } else {
        showCutIn(
          '🛡️ 金身反制！',
          '护盾反制已待命！',
          `${shieldedIdx >= 0 ? `${coordLabel(shieldedIdx)} 已获金身护盾，` : ''}将自动反弹阿蓝下一次大招并反送额外摸牌！`,
          '#10b981'
        );
        $('g4-note').textContent = `🛡️ 金身反制待命中！${shieldedIdx >= 0 ? `${coordLabel(shieldedIdx)} 黑子已套金身，` : ''}继续正常落子吧！`;
      }
      renderAll();
      return;
    }

    // Instant Skill 2: Undo (⏪ 时光悔棋)
    if (sk.mode === 'instant_undo') {
      myEnergy -= sk.cost;
      hand.splice(idx, 1);
      cardsPlayed++;
      activeCardIdx = -1;
      previewIdx = -1;
      doubleStep = 0;
      removedThisTurnIdx = -1;
      const prev = history.pop();
      board = prev.board;
      stealth = prev.stealth;
      bombs = prev.bombs;
      shieldedStones = prev.shieldedStones;
      catCenter = prev.catCenter;
      catTurns = prev.catTurns;
      bossEnergy = prev.bossEnergy;
      bossMoveCount = prev.bossMoveCount;
      bossPendingUlt = prev.bossPendingUlt;
      bossSkillBag = prev.bossSkillBag;
      lastBossSkillId = prev.lastBossSkillId;
      playerCounterArmed = prev.playerCounterArmed;
      lastMove = prev.lastMove;
      round = prev.round;
      recentlyRevealed.clear();
      SFX.undo();
      showCutIn('SKILL', '⏪ 时光悔棋！', '撤回了上一轮你和阿蓝的落子与大招局势！', '#0ea5e9');
      $('g4-note').textContent = '悔棋成功！趁现在重新走一手好棋！';
      renderAll();
      return;
    }

    // Instant Skill 3: Double Move (⚡ 双机位连拍 — 2nd stone cannot directly make 5, Alan rage +1)
    if (sk.mode === 'instant_double') {
      myEnergy -= sk.cost;
      hand.splice(idx, 1);
      cardsPlayed++;
      activeCardIdx = -1;
      previewIdx = -1;
      doubleStep = 1;
      addBossEnergy(sk.rage || 1);
      SFX.skill();
      showCutIn(
        'SKILL · 阿蓝怒气 +1',
        '⚡ 双机位连拍！',
        '本回合连落 2 颗黑子（第 2 子用于做双杀/防守，不能直接连五秒杀）！',
        '#a855f7'
      );
      $('g4-note').textContent = `⚡ 双机位连拍启动（阿蓝怒气 ${bossEnergy}/3）！请落下第 1 颗黑子（第 2 子不可直接连五）。`;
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
      // 1. Remove white stone (rage +1, spot cools down this turn so it can't replace Convert)
      if (sk.id === 'remove') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        board[idx] = 0;
        recentlyRevealed.delete(idx);
        removedThisTurnIdx = idx;
        if (lastMove === idx) lastMove = -1;
        addBossEnergy(sk.rage || 1);
        SFX.skill();
        shake(false);
        showCutIn('SKILL · 阿蓝怒气 +1', '💥 移除白子！', `已移除 ${coordLabel(idx)} 的白子（该点本回合余波不可回填）！`, '#ef4444');
        $('g4-note').textContent = `已移除 ${coordLabel(idx)} 的白子（阿蓝怒气 ${bossEnergy}/3），请在其他位置继续落子！`;
        renderAll();
        return;
      }

      // 2. Convert white stone to black (counts as placement, cannot directly make 5, rage +1!)
      if (sk.id === 'convert') {
        if (doubleStep <= 1) snapshot();
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        board[idx] = 1;
        recentlyRevealed.delete(idx);
        lastMove = idx;
        addBossEnergy(sk.rage || 1);
        SFX.gacha();
        shake(true);
        showCutIn('SKILL · 阿蓝怒气 +1', '🀄 红中碰·策反！', `${coordLabel(idx)} 的白子已策反为黑子（计作本回合落子）！`, '#ec4899');
        $('g4-note').textContent = `🀄 策反成功！${coordLabel(idx)} 已变黑（阿蓝怒气 ${bossEnergy}/3）！`;

        if (doubleStep === 1) {
          if (hasLegalDoubleSecondMove()) {
            doubleStep = 2;
            $('g4-note').textContent = '⚡ 连拍第 2 颗！请再落 1 颗黑子做双杀或防守（不可直接连五）！';
            renderAll();
            return;
          }
          doubleStep = 0;
        } else {
          doubleStep = 0;
        }
        myTurn = false;
        renderAll();
        scheduleBoss(runBossTurn, 460);
        return;
      }

      // 3. Scan 5x5 (reveals stealth white stones AND disarms Alan's hidden bombs!)
      if (sk.id === 'scan') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        const cells = areaCells(idx, 2);
        let foundStealth = 0, disarmedBombs = 0;
        for (const ni of cells) {
          if (stealth.get(ni) === 2) {
            stealth.delete(ni);
            board[ni] = 2;
            recentlyRevealed.add(ni);
            foundStealth++;
          }
          const bm = bombs.get(ni);
          if (bm && bm.owner === 2) {
            bombs.delete(ni);
            disarmedBombs++;
          }
        }
        SFX.scan();
        setFlash('scan', idx, 2, 1300);
        const msg = (foundStealth + disarmedBombs > 0)
          ? `照出 ${foundStealth} 颗暗影白子、拆除 ${disarmedBombs} 颗荷官暗雷！`
          : '这片 5×5 安全，未发现暗影白子或暗雷。';
        showCutIn('📡 扫描显形拆弹', `扫描 ${coordLabel(idx)} 周围 5×5`, msg, '#06b6d4');
        $('g4-note').textContent = `📡 扫描完成：${msg}（本回合还可正常落子）`;
        renderAll();
        return;
      }

      // 4. Plant Bomb (rage +1)
      if (sk.id === 'bomb') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        addBossEnergy(sk.rage || 1);
        if (bombs.has(idx)) {
          detonateBomb(idx, 1);
          renderAll();
          return;
        }
        if (stealth.get(idx) === 2) {
          stealth.delete(idx);
          bombs.set(idx, { owner: 1, revealed: false });
          SFX.skill();
          showCutIn('💣 埋雷撞暗影！', '踩破阿蓝暗影白子并埋好炸弹！', `${coordLabel(idx)} 的暗影白子已被清掉，炸弹就位（阿蓝怒气 +1）！`, '#f97316');
        } else {
          bombs.set(idx, { owner: 1, revealed: false });
          SFX.skill();
          showCutIn('💣 埋炸弹 · 阿蓝怒气 +1', `已在 ${coordLabel(idx)} 埋雷！`, '谁踩到周围 3×3 黑白子全炸飞！', '#f97316');
        }
        $('g4-note').textContent = `💣 已在 ${coordLabel(idx)} 埋雷（阿蓝看不见，阿蓝怒气 ${bossEnergy}/3），继续正常落子！`;
        renderAll();
        return;
      }

      // 5. 3x3 Random Shuffle (gold-shielded stones remain anchored!)
      if (sk.id === 'shuffle') {
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        const blocked = catCells();
        const cells = areaCells(idx, 1).filter(c => !blocked.has(c) && !shieldedStones.has(c));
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
        showCutIn('🎲 3×3 随机重排', `${coordLabel(idx)} 周围 3×3 已打乱！`, '区域内未护盾棋子已随机换位！', '#a855f7');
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
        if (doubleStep <= 1) snapshot();
        myEnergy -= sk.cost;
        hand.splice(activeCardIdx, 1);
        activeCardIdx = -1;
        cardsPlayed++;
        commitPlayerStone(idx, true);
        return;
      }
    }

    // Normal black stone placement
    if (doubleStep <= 1) snapshot();
    commitPlayerStone(idx, false);
  }

  function commitPlayerStone(idx, isStealth) {
    // Check bomb trigger first
    if (bombs.has(idx)) {
      detonateBomb(idx, 1);
      if (doubleStep === 1 && hasLegalDoubleSecondMove()) {
        doubleStep = 2;
        renderAll();
        return;
      }
      doubleStep = 0;
      myTurn = false;
      renderAll();
      scheduleBoss(runBossTurn, 540);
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
        steppedBossStealth ? '踩破阿蓝暗影白子并潜行落子！' : `已在 ${coordLabel(idx)} 隐身落子！`,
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
        showCutIn('👻 踩出暗影白子！', '阿蓝的暗影白子被踩掉啦！', `你在 ${coordLabel(idx)} 踩破并拿掉了阿蓝的暗影白子！`, '#10b981');
        $('g4-note').textContent = `💥 好运！你在 ${coordLabel(idx)} 踩出并拿掉了阿蓝的暗影白子！`;
      }
    }

    const w = checkWin(1);
    if (w) {
      for (const wi of w) {
        if (stealth.get(wi) === 1) { stealth.delete(wi); board[wi] = 1; }
      }
      endMatch(true, w);
      return;
    }

    if (doubleStep === 1) {
      if (hasLegalDoubleSecondMove()) {
        doubleStep = 2;
        $('g4-note').textContent = '⚡ 双机位连拍第 2 颗！用于做双杀/防守（红圈禁五点不可直接连五绝杀）！';
        renderAll();
        return;
      }
      doubleStep = 0;
    } else {
      doubleStep = 0;
    }

    myTurn = false;
    renderAll();
    scheduleBoss(runBossTurn, 420);
  }

  // ===== BOSS TELEGRAPHED ULT & TURN EXECUTION =====
  function pickNextBossSkill() {
    if (!bossSkillBag.length) {
      bossSkillBag = [...BOSS_SKILLS].sort(() => Math.random() - 0.5);
    }

    const canTargetConvert = findBestPlayerTarget({ forbidWhiteInstantWin: true }) >= 0;
    const canTargetRemove = findBestPlayerTarget({ forbidWhiteInstantWin: false }) >= 0;

    const isEligible = sk => {
      if (sk.id === 'convert' && !canTargetConvert) return false;
      if (sk.id === 'remove' && !canTargetRemove) return false;
      if (sk.id === 'cat' && catTurns > 0) return false;
      return true;
    };

    // Prefer next eligible non-repeating skill from shuffled bag
    let pickIdx = bossSkillBag.findIndex(sk => isEligible(sk) && sk.id !== lastBossSkillId);
    if (pickIdx < 0) pickIdx = bossSkillBag.findIndex(sk => isEligible(sk));
    if (pickIdx >= 0) {
      const [chosen] = bossSkillBag.splice(pickIdx, 1);
      return chosen;
    }

    const fallback = BOSS_SKILLS.filter(sk => isEligible(sk) && sk.id !== lastBossSkillId);
    if (fallback.length) return fallback[Math.floor(Math.random() * fallback.length)];
    return BOSS_SKILLS.find(sk => sk.id === 'double');
  }

  function armBossUlt() {
    if (bossPendingUlt || gameOver) return;
    const sk = pickNextBossSkill();
    let targetIdx = -1;
    if (sk.id === 'convert') {
      targetIdx = findBestPlayerTarget({ forbidWhiteInstantWin: true });
    } else if (sk.id === 'remove') {
      targetIdx = findBestPlayerTarget({ forbidWhiteInstantWin: false });
    } else if (sk.id === 'cat') {
      targetIdx = findBestCatCenter();
    }

    bossPendingUlt = { skill: sk, targetIdx };
    lastBossSkillId = sk.id;

    // If player already pre-armed Counter Shield, also shield the locked stone visually!
    if (playerCounterArmed && targetIdx >= 0 && (sk.id === 'convert' || sk.id === 'remove') && board[targetIdx] === 1) {
      shieldedStones.set(targetIdx, 2);
    }

    SFX.warn();
    const locTxt = targetIdx >= 0 ? `锁定 ${coordLabel(targetIdx)}` : '全盘戒备';
    showCutIn(
      '⚠️ 阿蓝大招预警！',
      `下回合准备：【${sk.icon} ${sk.name}】`,
      `${locTxt}！本回合可【⚡ 答题拆招】直接打断，或出【🛡️ 金身反制】反弹！`,
      '#ef4444'
    );
    $('g4-note').textContent = `⚠️ 阿蓝蓄满大招！下回合准备释放【${sk.icon} ${sk.name}】！快点【⚡ 答题拆招】或用【🛡️ 金身反制】！`;
  }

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

  function revealWinningStealth(line, who) {
    for (const wi of line) {
      if (stealth.get(wi) === who) { stealth.delete(wi); board[wi] = who; }
    }
  }

  function executeBossUlt(ult) {
    const sk = ult.skill;
    SFX.bossUlt();
    shake(true);

    if (sk.id === 'convert') {
      let t = ult.targetIdx;
      if (t < 0 || board[t] !== 1 || shieldedStones.has(t)) {
        t = findBestPlayerTarget({ forbidWhiteInstantWin: true });
      }
      if (t >= 0) {
        board[t] = 2;
        lastMove = t;
        setFlash('shuffle', t, 0, 900);
        showCutIn('BOSS 大招 · 荷官策反', '🔄 黑子被染白了！', `阿蓝把你在 ${coordLabel(t)} 的黑子策反成了白子！`, '#ec4899');
        $('g4-note').textContent = `🔄 阿蓝发动【荷官策反】，将 ${coordLabel(t)} 的黑子染成了白子！`;
      } else {
        showCutIn('BOSS 大招落空', '🔄 荷官策反未命中！', '被锁定的黑子已不在原位，阿蓝策反落空！', '#10b981');
      }
      return { triggerDoubleSecond: false };
    }

    if (sk.id === 'remove') {
      let t = ult.targetIdx;
      if (t < 0 || board[t] !== 1 || shieldedStones.has(t)) {
        t = findBestPlayerTarget({ forbidWhiteInstantWin: false });
      }
      if (t >= 0) {
        board[t] = 0;
        if (lastMove === t) lastMove = -1;
        setFlash('boom', t, 0, 800);
        showCutIn('BOSS 大招 · 微信撤回', '💨 你的进攻黑子被撤回！', `阿蓝撤回了你在 ${coordLabel(t)} 的黑子！`, '#ef4444');
        $('g4-note').textContent = `💨 阿蓝发动【微信撤回】，移除了你在 ${coordLabel(t)} 的黑子！`;
        return { triggerDoubleSecond: false, excludedMoveIdx: t };
      } else {
        showCutIn('BOSS 大招落空', '💨 微信撤回未命中！', '被锁定的黑子已转移，阿蓝撤回落空！', '#10b981');
      }
      return { triggerDoubleSecond: false, excludedMoveIdx: -1 };
    }

    if (sk.id === 'cat') {
      catCenter = ult.targetIdx >= 0 ? ult.targetIdx : findBestCatCenter();
      catTurns = 2;
      showCutIn('BOSS 大招', '🐾 8.7kg 蓝猫压盘！', '蓝猫压住 3×3 共 9 个交叉点，持续 2 回合，这些点不能落子！', '#ef4444');
      $('g4-note').textContent = '🐾 蓝猫压盘：压住 3×3 共 9 个交叉点，持续 2 回合，这些点不能落子。';
      return { triggerDoubleSecond: false };
    }

    if (sk.id === 'stealth') {
      const smv = pickStrongAiMove({ forbidInstantWin: true });
      if (smv >= 0) placeBossStone(smv, true);
      showCutIn('BOSS 大招', '👻 阿蓝暗影白子！', '阿蓝暗藏了 1 颗隐身白子！快用【📡 扫描 5×5】一扫显形！', '#6366f1');
      $('g4-note').textContent = '👻 阿蓝落下了 1 颗暗影白子！答对题三选一必刷【📡 扫描 5×5】照出它！';
      return { triggerDoubleSecond: false };
    }

    if (sk.id === 'bomb') {
      const view = buildAiBoardView();
      const avoid = aiAvoidSet();
      const cands = getAiCandidates(view, avoid, 2).filter(i => !bombs.has(i) && stealth.get(i) !== 2);
      if (cands.length) {
        cands.sort((a, b) => evalMoveDetailed(b, 1, view).score - evalMoveDetailed(a, 1, view).score);
        const pick = cands[Math.floor(Math.random() * Math.min(4, cands.length))];
        if (stealth.get(pick) === 1) stealth.delete(pick);
        bombs.set(pick, { owner: 2, revealed: false });
      }
      showCutIn('BOSS 大招', '💣 荷官暗雷！', '阿蓝在关键处偷偷埋下暗雷！快用【📡 扫描 5×5】一扫拆弹！', '#f97316');
      $('g4-note').textContent = '💣 阿蓝埋下了 1 颗荷官暗雷！三选一必刷【📡 扫描 5×5】可直接显形拆弹！';
      return { triggerDoubleSecond: false };
    }

    if (sk.id === 'double') {
      showCutIn('BOSS 大招', '⚡ 荷官双落！', '阿蓝本回合连续落 2 颗白子反攻（第 2 子不直接连五）！', '#ef4444');
      $('g4-note').textContent = '⚡ 阿蓝发动【荷官双落】，连续落下 2 颗白子反攻！';
      return { triggerDoubleSecond: true };
    }

    return { triggerDoubleSecond: false };
  }

  function finishBossTurn() {
    if (gameOver) return;

    // 1-Turn Open Telegraph: if Alan reached 3/3 energy, lock on NOW so player gets a FULL turn to counter!
    if (bossEnergy >= BOSS_MAX_ENERGY && !bossPendingUlt) {
      armBossUlt();
    }

    round++;
    myTurn = true;
    quizUsedThisTurn = false;
    doubleStep = 0;
    removedThisTurnIdx = -1;
    if (round % 2 === 1) myEnergy = Math.min(MAX_ENERGY, myEnergy + 1);
    renderAll();

    // Award free extra 3-pick-1 if player's Counter Shield reflected Alan's ult!
    if (bonusDrawPending) {
      bonusDrawPending = false;
      scheduleBoss(() => {
        if (!gameOver && myTurn) {
          openThreePickModal('🛡️ 金身反制生效！阿蓝大招反弹落空，额外送你 1 次免费三选一摸牌！', true);
        }
      }, 650);
    }
  }

  function runBossTurn() {
    if (gameOver) return;
    recentlyRevealed.clear();
    removedThisTurnIdx = -1;

    if (catTurns > 0) {
      catTurns--;
      if (catTurns === 0) catCenter = -1;
    }

    // Decay gold shields on player stones
    for (const [k, t] of [...shieldedStones.entries()]) {
      if (board[k] !== 1 || t <= 1) shieldedStones.delete(k);
      else shieldedStones.set(k, t - 1);
    }

    let triggerDoubleSecond = false;
    let excludedMoveIdx = -1;

    // Step 1: Resolve previously telegraphed Boss Ult (if any)
    if (bossPendingUlt) {
      const ult = bossPendingUlt;
      bossPendingUlt = null;
      bossEnergy = 0;

      const stoneShielded = ult.targetIdx >= 0 && shieldedStones.has(ult.targetIdx) &&
        (ult.skill.id === 'convert' || ult.skill.id === 'remove');

      if (playerCounterArmed || stoneShielded) {
        playerCounterArmed = false;
        counterCount++;
        bonusDrawPending = true;
        SFX.counter();
        shake(false);
        if (ult.targetIdx >= 0) setFlash('counter', ult.targetIdx, ult.skill.id === 'cat' ? 1 : 0, 1000);
        showCutIn(
          '🛡️ 金身反制触发！',
          `反弹了【${ult.skill.icon} ${ult.skill.name}】！`,
          '阿蓝大招彻底失效，反送你 1 次额外 3 选 1 摸牌！',
          '#10b981'
        );
        $('g4-note').textContent = `🛡️ 金身反制大成功！反弹了阿蓝的【${ult.skill.name}】，即将送你 1 次免费 3 选 1 摸牌！`;
      } else {
        const res = executeBossUlt(ult);
        triggerDoubleSecond = Boolean(res && res.triggerDoubleSecond);
        if (res && typeof res.excludedMoveIdx === 'number') excludedMoveIdx = res.excludedMoveIdx;
        const bwUlt = checkWin(2);
        if (bwUlt) {
          revealWinningStealth(bwUlt, 2);
          endMatch(false, bwUlt);
          return;
        }
      }
    }

    // Step 2: Alan's normal white stone placement (strong 2-ply + VCF AI!)
    const mv = pickStrongAiMove({ forbidInstantWin: false, excludeIdx: excludedMoveIdx });
    placeBossStone(mv, false);
    bossMoveCount++;
    // Every 3 Alan moves -> +1 energy
    if (bossMoveCount % 3 === 0) {
      addBossEnergy(1);
    }

    const bw = checkWin(2);
    if (bw) {
      revealWinningStealth(bw, 2);
      endMatch(false, bw);
      return;
    }

    // Step 3: If Alan triggered ⚡ 荷官双落, visually place 2nd white stone after 340ms (cannot directly make 5!)
    if (triggerDoubleSecond) {
      renderAll();
      scheduleBoss(() => {
        if (gameOver) return;
        const mv2 = pickStrongAiMove({ forbidInstantWin: true });
        placeBossStone(mv2, false);
        const bw2 = checkWin(2);
        if (bw2) {
          revealWinningStealth(bw2, 2);
          endMatch(false, bw2);
          return;
        }
        finishBossTurn();
      }, 360);
      return;
    }

    finishBossTurn();
  }

  // ===== QUIZ -> 3-PICK-1 SKILL SELECTION (+ ⚡ 答题破招 COUNTER-INTERRUPT!) =====
  function pickThreeSkills() {
    const chosen = [];
    const chosenIds = new Set();
    const hasHidden = hasHiddenOrHazardOnBoard();
    const bossChargingOrLocked = Boolean(bossPendingUlt) || bossEnergy >= 2;

    // Guarantee 1: When Alan is charging/locking an ult, ALWAYS include 🛡️ 金身反制 in 3-pick-1!
    if (bossChargingOrLocked && !playerCounterArmed && !hand.some(h => h.id === 'counter')) {
      chosen.push(SKILLS.counter);
      chosenIds.add('counter');
    }

    // Guarantee 2: When hidden stealth white stone or bomb exists (or Alan locked stealth/bomb), ALWAYS include 📡 扫描 5×5!
    if (hasHidden) {
      chosen.push(SKILLS.scan);
      chosenIds.add('scan');
    }

    const handCounts = new Map();
    for (const h of hand) handCounts.set(h.id, (handCounts.get(h.id) || 0) + 1);

    const usable = SKILL_LIST.filter(sk => !chosenIds.has(sk.id) && isSkillUsableNow(sk));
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

    for (const sk of SKILL_LIST) {
      if (chosen.length >= 3) break;
      if (!chosenIds.has(sk.id)) {
        chosen.push(sk);
        chosenIds.add(sk.id);
      }
    }

    return chosen.sort(() => Math.random() - 0.5);
  }

  function openQuizDraw() {
    if (!myTurn || gameOver || quizUsedThisTurn) return;
    const dlg = $('g4-dlg');
    const q = QUIZZES[quizCursor % QUIZZES.length];
    quizCursor++;
    const opts = [...q.opts].sort(() => Math.random() - 0.5);
    const isInterrupt = Boolean(bossPendingUlt) && !playerCounterArmed;
    const lockedName = bossPendingUlt ? `${bossPendingUlt.skill.icon} ${bossPendingUlt.skill.name}` : '';

    dlg.innerHTML = `
      <div class="ng-dlg-kicker">${isInterrupt ? '⚡ 答题拆招！答对立刻破除阿蓝大招锁定' : '❓ 答题 3 选 1 · 拿技能 +1 能量'}</div>
      <h3>${isInterrupt ? `答对震碎【${lockedName}】+ 清空阿蓝 2 怒 + 3 选 1！` : '答对后从 3 张技能中任选 1 张！'}</h3>
      <p class="ng-q-text">${q.q}</p>
      <div id="g4-q-opts">
        ${opts.map((o, i) => `<button type="button" class="ng-dlg-opt" data-ok="${o.ok ? '1' : '0'}">${String.fromCharCode(65 + i)}. ${o.t}</button>`).join('')}
      </div>
      <button type="button" class="ng-dlg-opt ghost" id="g4-q-cancel">先看棋盘，稍后再答</button>
    `;

    $('g4-q-cancel').onclick = () => dlg.close();
    dlg.querySelectorAll('button[data-ok]').forEach(btn => {
      btn.onclick = () => {
        quizUsedThisTurn = true;
        if (btn.dataset.ok === '1') {
          myEnergy = Math.min(MAX_ENERGY, myEnergy + 1);
          let extraMsg = '';
          if (isInterrupt && bossPendingUlt) {
            const brokenName = `${bossPendingUlt.skill.icon} ${bossPendingUlt.skill.name}`;
            bossPendingUlt = null;
            bossEnergy = Math.max(0, bossEnergy - 2);
            counterCount++;
            SFX.counter();
            shake(false);
            showCutIn(
              '⚡ 答题拆招成功！',
              `震碎【${brokenName}】！`,
              '阿蓝大招被打断、怒气 -2，且你照常 +1⚡ 并 3 选 1 拿技能！',
              '#10b981'
            );
            extraMsg = `⚡ 拆招成功！已打断【${brokenName}】并清空阿蓝 2 格怒气！ `;
          } else {
            SFX.gacha();
          }
          renderAll();
          openThreePickModal(`${extraMsg}${q.fact}`, false);
        } else {
          dlg.close();
          addBossEnergy(1);
          SFX.oops();
          if (bossPendingUlt) {
            showCutIn('答错未破招', `【${bossPendingUlt.skill.name}】锁定仍在！`, `真相：${q.fact}（还可以出 🛡️ 金身反制挡下！）`, '#f59e0b');
            $('g4-note').textContent = `答错啦！阿蓝的【${bossPendingUlt.skill.name}】锁定仍在（可用 🛡️ 金身反制挡下）。真相：${q.fact}`;
          } else {
            showCutIn('答错了', `阿蓝怒气 +1（${bossEnergy}/3）`, `真相：${q.fact}`, '#f59e0b');
            $('g4-note').textContent = `答错啦（阿蓝怒气 ${bossEnergy}/3）。真相：${q.fact}`;
          }
          renderAll();
        }
      };
    });
    dlg.showModal();
  }

  function openThreePickModal(fact, isBonus = false) {
    const dlg = $('g4-dlg');
    const choices = pickThreeSkills();
    const hasHidden = hasHiddenOrHazardOnBoard();
    const bossThreat = Boolean(bossPendingUlt) || bossEnergy >= 2;

    dlg.innerHTML = `
      <div class="ng-dlg-kicker">${isBonus ? '🛡️ 金身反制奖励 · 免费额外摸牌！' : '✨ 答对啦！能量 +1 · 技能三选一'}</div>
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
            ${sk.id === 'counter' && bossThreat ? '<span class="g4-pk-rec is-counter">🛡️ 阿蓝蓄大招·必刷反制推荐</span>' : ''}
            ${sk.id === 'scan' && hasHidden ? '<span class="g4-pk-rec">🔍 场上有暗影/暗雷·一扫拆弹</span>' : ''}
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
    if (!dlg.open) dlg.showModal();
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
    g.fillText('• 棋局规模：13×13 技能五子棋（强力AI + 攻防反制版）', 92, 314);
    g.fillText(`• 决胜战报：第 ${round} 回合制胜 ｜ 使用 ${cardsPlayed} 技能 ｜ 拆招反制 ${counterCount} 次`, 92, 356);
    g.fillStyle = '#94a3b8'; g.font = '600 17px ui-monospace, monospace';
    g.fillText(`ISSUED BY LIANGJING.ME  ·  ${new Date().toISOString().slice(0, 10)}`, 64, 468);
    return c.toDataURL('image/png');
  }

  function endMatch(playerWon, line) {
    clearBossTimers();
    gameOver = true;
    winLine = line;
    previewIdx = -1;
    activeCardIdx = -1;
    doubleStep = 0;
    bonusDrawPending = false;
    saveWin(playerWon);
    if (playerWon) SFX.win(); else SFX.oops();
    renderAll();

    const dlg = $('g4-dlg');
    const voucherUrl = playerWon ? buildVoucherPng() : '';
    dlg.innerHTML = `
      <div class="ng-dlg-kicker">${playerWon ? '🏆 胜 利 · 见招拆招反杀！' : '💥 翻 车 · 阿蓝五连了！'}</div>
      <h3>${playerWon ? '太强了！你赢下了认真模式阿蓝！' : '阿蓝赢下了这盘！'}</h3>
      <p>${playerWon
        ? `第 ${round} 回合制胜，共用 ${cardsPlayed} 个技能、拆招反制 ${counterCount} 次！已生成纪念凭证：`
        : '阿蓝升级后非常擅长做四三杀与双活三！记得看预警用【⚡ 答题拆招】和【🛡️ 金身反制】打断他节奏！'}</p>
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
    const dlg = $('g4-dlg');
    const ultStatus = bossPendingUlt
      ? `${bossPendingUlt.skill.icon} ${bossPendingUlt.skill.name}（${bossPendingUlt.targetIdx >= 0 ? `已锁定 ${coordLabel(bossPendingUlt.targetIdx)}` : '下回合发动'}）`
      : `当前怒气 ${bossEnergy}/${BOSS_MAX_ENERGY}（满 3 格提前 1 回合明牌预警，零偷袭！）`;
    dlg.innerHTML = `
      <div class="ng-dlg-kicker">📖 攻防反制规则与本机战绩</div>
      <h3>13×13 技能五子棋 · 见招拆招版</h3>
      <p><strong>本机战绩：</strong>胜 ${w} 局 / 共 ${r.games || 0} 局（段位：<strong>${tier.title}</strong>）</p>
      <p><strong>公平防秒杀规则：</strong>【⚡ 双机位连拍】第 2 子与【🀄 红中碰·策反】均不可一步直接连五绝杀，用于做双杀/夺中枢，且发动强攻技能（连拍/策反/移除/炸弹）会令阿蓝怒气 +1。</p>
      <p><strong>阿蓝大招预警：</strong>阿蓝每走 3 步或遭你强攻/答错题 +1 怒气；满 3 格提前 1 回合红圈明牌锁定（荷官策反/荷官双落/微信撤回/蓝猫压盘/暗影白子/荷官暗雷）。当前：<strong>${ultStatus}</strong></p>
      <p><strong>3 条反制路径：</strong>① <strong>⚡ 答题拆招</strong>：预警时答对立刻震碎大招锁定、清空阿蓝 2 怒 + 3 选 1；② <strong>🛡️ 金身反制</strong>：套金身护盾反弹大招并反送 1 次额外摸牌；③ <strong>📡 扫描 5×5</strong>：一扫照出暗影白子并拆除暗雷！</p>
      <div class="g4-skill-doc">
        ${SKILL_LIST.map(s => `<div><span>${s.icon} <b>${s.name}</b> (⚡${s.cost})</span><small>${s.desc}</small></div>`).join('')}
      </div>
      <button type="button" class="ng-dlg-opt primary" id="g4-r-ok">回到棋盘</button>
    `;
    dlg.showModal();
    $('g4-r-ok').onclick = () => dlg.close();
  }

  function startGame() {
    clearBossTimers();
    board.fill(0);
    stealth.clear();
    bombs.clear();
    shieldedStones.clear();
    recentlyRevealed.clear();
    history = [];
    catCenter = -1;
    catTurns = 0;
    round = 1;
    myTurn = true;
    gameOver = false;
    doubleStep = 0;
    removedThisTurnIdx = -1;
    myEnergy = 2;
    bossEnergy = 1;
    bossMoveCount = 0;
    bossPendingUlt = null;
    bossSkillBag = [...BOSS_SKILLS].sort(() => Math.random() - 0.5);
    lastBossSkillId = '';
    playerCounterArmed = false;
    bonusDrawPending = false;
    counterCount = 0;
    activeCardIdx = -1;
    lastMove = -1;
    winLine = [];
    previewIdx = -1;
    hoverIdx = -1;
    quizUsedThisTurn = false;
    cardsPlayed = 0;
    flashEffect = null;
    hand = [SKILLS.undo, SKILLS.stealth];
    $('g4-note').textContent = '点交叉点预览落子，再点确认；阿蓝满 3 怒会提前 1 回合明牌预警，可答题拆招或用金身反制！';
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
    if (bossPendingUlt) {
      const u = bossPendingUlt;
      const loc = u.targetIdx >= 0 ? `（锁定 ${coordLabel(u.targetIdx)}）` : '';
      $('g4-note').textContent = `⚠️ 阿蓝已锁定下回合释放【${u.skill.icon} ${u.skill.name}】${loc}：${u.skill.desc} 可点【⚡ 答题拆招】打断或出【🛡️ 金身反制】反弹！`;
    } else {
      $('g4-note').textContent = `阿蓝当前怒气 ${bossEnergy}/${BOSS_MAX_ENERGY}（每走 3 步/玩家打连拍·策反·移除·炸弹/答错题各 +1）；满 3 格将提前 1 回合明牌预警！`;
    }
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
