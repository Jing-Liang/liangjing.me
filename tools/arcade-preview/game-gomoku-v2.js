(() => {
  const host = document.getElementById('panel-gomoku');
  if (!host) return;

  const N = 13; // Spacious 13x13 board (169 cells!)
  const CELLS = N * N;
  const STARS = new Set([3 * N + 3, 3 * N + 9, 6 * N + 6, 9 * N + 3, 9 * N + 9]);
  const LS_KEY = 'lj_gomoku_v2_rec';
  const gx = i => i % N;
  const gy = i => Math.floor(i / N);
  const at = (x, y) => (x < 0 || x >= N || y < 0 || y >= N ? -1 : y * N + x);

  const TIERS = [
    { id: 'UR', cls: 't-ur', minWins: 3, title: 'UR · 3GPP 主席·阿蓝克星', sub: '连破 3 关大招 · 策略与默契双满级' },
    { id: 'SSR', cls: 't-ssr', minWins: 2, title: 'SSR · 蓝猫谈判专家', sub: '赢下 2 关 · 熟练反制 Boss 技能' },
    { id: 'SR', cls: 't-sr', minWins: 1, title: 'SR · 识破反差萌老友', sub: '赢下 1 关 · 懂得用护盾与抽卡翻盘' },
    { id: 'R', cls: 't-r', minWins: 0, title: 'R · 初来乍到棋友', sub: '13×13 宽棋盘 · 小心阿蓝满能量开大！' },
  ];

  // 4 Real Boss Ultimates (clearly telegraphed BEFORE firing & visibly impactful!)
  const BOSS_SKILLS = [
    {
      id: 'double', name: '⚡ 需求临时加急', tag: 'BOSS ULT · 连下两子',
      short: '连拍 2 颗白子抢攻',
      desc: '阿蓝一回合连下 2 颗白子！不靠技能反打瞬间会被打穿防线！',
    },
    {
      id: 'freeze', name: '🧊 微信已读不回', tag: 'BOSS ULT · 精准冰封',
      short: '冰封你 2 颗关键黑子（2回合不计连五）',
      desc: '阿蓝冰封你最有威胁的 2 颗黑子 2 回合——冰封子暂不计入连五！可用【📡 切换基站】瞬移解冻！',
    },
    {
      id: 'cat', name: '🐾 8.7kg 蓝猫压盘', tag: 'BOSS ULT · 压子+封锁3×3',
      short: '压碎你 1 子并封锁 3×3 区域 2 回合',
      desc: '8.7kg 蓝猫精准坐到你最想连线的 3×3 区域：压掉 1 颗黑子并封锁 9 格！用【🥫 猫条诱惑】可直接赶走！',
    },
    {
      id: 'convert', name: '🔄 3GPP 提案策反', tag: 'BOSS ULT · 染白策反',
      short: '把你 1 颗关键黑子强行染成白子',
      desc: '阿蓝强行驳回提案，将你 1 颗活跃黑子染成他的白子！用【🀄 红中碰！】直接染回来反杀！',
    },
  ];

  // Player Counter-Play Cards drawn from Answering Alan Quizzes!
  const CARDS = {
    veto: { id: 'veto', rar: 'SSR', cost: 2, bg: '#ffe3a3', icon: '🛑', name: '3GPP 否决权', desc: '清空阿蓝全部蓄力 + 拆掉他 1 颗白子', mode: 'enemy', lore: '十年 RAN2 会议老兵的终极提案：一键否决 Boss 大招并拆台！' },
    hongzhong: { id: 'hongzhong', rar: 'UR', cost: 2, bg: '#ffd1dc', icon: '🀄', name: '红中碰！', desc: '把阿蓝 1 颗白子强行染黑，反杀连五', mode: 'enemy', lore: '四川麻将业余 9 级 + 立直 8 级：你的好棋，现在归我了！' },
    catnip: { id: 'catnip', rar: 'SR', cost: 1, bg: '#d9f2e6', icon: '🥫', name: '猫条诱惑', desc: '立刻赶走压盘蓝猫 + 震飞阿蓝 1 颗白子', mode: 'instant_cat', lore: '没有 8.7kg 蓝猫能拒绝一根开盖猫条！直接破除 3×3 封锁！' },
    handover: { id: 'handover', rar: 'SR', cost: 1, bg: '#d6e9ff', icon: '📡', name: '切换基站', desc: '把任意 1 颗黑子（含冰封子）解冻并瞬移到空位', mode: 'move', lore: '5G 移动性核心技术：被冰封的黑子无缝切换基站立刻复活！' },
    doubleplay: { id: 'doubleplay', rar: 'SSR', cost: 2, bg: '#e9d5ff', icon: '🎬', name: 'Pocket 4 双拍', desc: '本回合连续落子 2 次，正面打爆防线', mode: 'instant_double', lore: '双机位连拍！阿蓝能加急双落子，你也能连拍反杀！' },
    coffee: { id: 'coffee', rar: 'R', cost: 0, bg: '#fef3c7', icon: '☕', name: '手冲续命', desc: '立刻 +2 自身能量 & 立刻刷新【闭麦护盾】', mode: 'instant_coffee', lore: '周一早晨唯一真神：满血回蓝 + 立刻拿回防充能护盾！' },
  };

  const QUIZZES = [
    { q: '阿蓝做 5G/6G 通信标准十年，大致攒了多少件全球授权专利？', opts: [{ t: '150+ 件全球授权专利', ok: true }, { t: '不到 15 件', ok: false }, { t: '只有 2 件外观专利', ok: false }], fact: '200+ 篇 3GPP 技术文稿 + 150+ 全球授权专利！' },
    { q: '给阿蓝发微信，最真实的日常体感是？', opts: [{ t: '脑内秒回但手上慢半拍，见面超真诚', ok: true }, { t: '3 秒必回人肉机器人', ok: false }, { t: '永远只发 60 秒语音', ok: false }], fact: '70% INFP 的经典症状：真不是高冷，是忘了按发送！' },
    { q: '阿蓝买过 4 台大疆无人机，最真实的名场面战绩是？', opts: [{ t: '进过广州湖、挂过雅典与老家树、泉州飞丢过 1 台', ok: true }, { t: '零炸机完美飞手', ok: false }, { t: '从来没带出过深圳', ok: false }], fact: '4 次史诗事故，但新疆草原航拍依然美哭！' },
    { q: '阿蓝毕业后的第一份画风最反差的兼职是？', opts: [{ t: '在传奇扑克当裁判和发牌荷官', ok: true }, { t: '健身房私教', ok: false }, { t: '酒吧驻唱吉他手', ok: false }], fact: '外加四川麻将业余 9 级 + 立直麻将业余 8 级！' },
    { q: '阿蓝家里真正的话事人，压盘让 3GPP 休会的是？', opts: [{ t: '一只 8.7kg 的蓝猫主子', ok: true }, { t: '一只每天 5 点叫醒他的柴犬', ok: false }, { t: '一缸安静的锦鲤', ok: false }], fact: '8.7kg 实打实的压迫感！' },
    { q: '阿蓝在卡尔加里出差，拿着原本拍风景的相机去干了啥？', opts: [{ t: '给一群通信工程师组的摇滚乐队做多机位全场直播', ok: true }, { t: '拍了一晚上雪地延时的星空', ok: false }, { t: '借给了酒店前台', ok: false }], fact: '工程师们在异国舞台上发光的滚烫夜晚！' },
    { q: '阿蓝抖音播放最高（25.66 万）的视频主题是？', opts: [{ t: '把中国无人机交给荷兰小镇小孩拍摄', ok: true }, { t: '工位极简桌面改造', ok: false }, { t: '十小时写 PPT 实录', ok: false }], fact: '荷兰小镇奇遇记，温暖又出圈！' },
    { q: '30 多岁后，阿蓝对“玩智力竞技与游戏”的新感悟是？', opts: [{ t: '朋友大过输赢，创造游戏比赢更有价值', ok: true }, { t: '必须每盘都算到胜率 100%', ok: false }, { t: '彻底卸载所有游戏', ok: false }], fact: '这也是这个游乐场诞生的原因！' },
  ];

  // Synthesized Web Audio SFX
  let sfxOn = true, actx = null;
  function getCtx() {
    if (!sfxOn) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch { return null; }
  }
  function tone(freq, dur, type = 'triangle', vol = 0.12, delay = 0, endFreq = null) {
    const c = getCtx(); if (!c) return;
    const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const SFX = {
    place(me) { tone(me ? 280 : 210, 0.08, 'triangle', 0.15, 0, me ? 130 : 100); },
    shield() { [523, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.11, i * 0.05)); },
    bossUlt() { tone(160, 0.35, 'sawtooth', 0.13, 0, 72); tone(220, 0.28, 'square', 0.08, 0.08, 110); },
    gacha() { [440, 554, 659, 880, 1108].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.065)); },
    skill() { [392, 587, 784].forEach((f, i) => tone(f, 0.18, 'triangle', 0.12, i * 0.04)); },
    oops() { tone(240, 0.26, 'sawtooth', 0.12, 0, 95); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.38, 'triangle', 0.14, i * 0.07)); },
  };

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } }
  function saveWin(wins) {
    const r = loadRec();
    r.wins = Math.max(r.wins || 0, wins);
    r.games = (r.games || 0) + 1;
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
  }

  host.innerHTML = `
    <div id="g2-root" class="g2-root">
      <div class="ng-board-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot"></span>
            <strong>段位排行榜 · 正常五子棋 V2（13×13 双向大招博弈）</strong>
            <small id="g2-my-stats">13×13 宽棋盘 · 阿蓝满 3 格必放大招 · 答题抽卡+护盾反制！</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="g2-sfx-btn" class="ng-mini-btn is-on">🔊 音效开</button>
            <button type="button" id="g2-rule-btn" class="ng-mini-btn">📖 新机制说明</button>
            <button type="button" id="g2-restart-btn" class="ng-mini-btn">↻ 重开对局</button>
          </div>
        </div>
        <div id="g2-ladder" class="ng-ladder"></div>
      </div>

      <div id="g2-stage" class="g2-stage">
        <!-- LEFT: 13x13 Board + Live Event Explainer -->
        <div class="g2-left">
          <div class="g2-top-hud">
            <span id="g2-round-pill" class="ng-round-pill">第 1 关 · 回合 1</span>
            <strong id="g2-turn-pill" class="ng-turn-pill">● 轮到你落子</strong>
          </div>

          <!-- Clear, impossible-to-miss Active Event / Threat Bar -->
          <div id="g2-event-bar" class="g2-event-bar">
            <span class="g2-ev-badge">⚠️ 战局情报</span>
            <span id="g2-event-txt">阿蓝蓄力满 3 格将释放【⚡ 需求临时加急：连下两子】！答错题会直接给他 +2 能量！</span>
          </div>

          <div class="g2-board-wrap">
            <div id="g2-board" class="g2-board" role="grid" aria-label="13路五子棋盘"></div>
            <div id="g2-cat-box" class="g2-cat-box" hidden>
              <div class="g2-cat-inner">
                <span class="g2-cat-emoji">🐱</span>
                <strong>8.7kg 蓝猫压盘中</strong>
                <small id="g2-cat-turns">9 格禁落 · 剩 2 回合</small>
              </div>
            </div>
          </div>

          <div class="ng-hud-bot">
            <span><b>● 你（黑）</b> <b>○ 阿蓝（白）</b> <b>🧊=冰封2回合不计连五</b></span>
            <span id="g2-board-hint">13×13 宽棋盘 · 横竖斜连五即胜</span>
          </div>
        </div>

        <!-- RIGHT: Boss Charge Bar + Player Shield + Skill Hand + Quiz Draw -->
        <div class="g2-right">
          <!-- Boss Energy & Telegraphed Ultimate Card -->
          <div class="g2-boss-panel" id="g2-boss-panel">
            <div class="g2-boss-top">
              <div>
                <span class="g2-boss-kicker">BOSS 技能预警</span>
                <strong id="g2-boss-name">认真模式 · 阿蓝</strong>
              </div>
              <div class="g2-boss-charge" id="g2-boss-charge"></div>
            </div>
            <div class="g2-boss-intent" id="g2-boss-intent">
              <span>下个大招：</span><strong id="g2-intent-name">⚡ 需求临时加急</strong>
              <small id="g2-intent-desc">满 3 格时连下两子抢攻！</small>
            </div>
            <p class="g2-boss-talk" id="g2-boss-talk">「13×13 棋盘够宽了吧？小心我的大招条，答错题直接给我加能量哦！」</p>
          </div>

          <!-- Player Hero Passive/Active Shield + Energy + Hand -->
          <div class="ng-panel-box g2-ctrl-box">
            <div class="g2-hero-row">
              <div class="g2-energy-wrap">
                <small>你的能量</small>
                <div id="g2-my-energy" class="ng-energy"></div>
              </div>
              <button type="button" id="g2-shield-btn" class="g2-shield-btn">
                🛡️ 闭麦防充能 <small id="g2-shield-sub">就绪（2回合防Boss充能+挡大招）</small>
              </button>
            </div>

            <div class="g2-hand-title">
              <strong>你的反击技能手牌</strong>
              <span id="g2-status-pill" class="g2-status-pill" hidden>🛡️ 护盾生效中</span>
            </div>
            <div id="g2-hand" class="g2-hand"></div>
            <div id="g2-note" class="ng-note">点空位落子；或先点【答题抽卡】拿反制卡再出牌！</div>

            <button type="button" id="g2-quiz-btn" class="ng-gacha-cta">
              <span>⚡ 答题抽 SSR 反击卡（答对+1能量 / 答错阿蓝+2能量！）</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Diagonal Cut-In Banner (for BOTH Boss Ultimates & Player Counter Skills!) -->
      <div id="g2-cutin" class="ng-cutin" aria-hidden="true">
        <div class="ng-cutin-inner">
          <span id="g2-cutin-tag" class="ng-cutin-tag">BOSS ULT</span>
          <strong id="g2-cutin-name">需求临时加急！</strong>
          <small id="g2-cutin-sub">阿蓝连拍两颗白子！</small>
        </div>
      </div>

      <!-- Full-Screen SSR/UR Gacha Reveal -->
      <div id="g2-gacha" class="ng-gacha-overlay" hidden>
        <div class="ng-gacha-rays"></div>
        <div class="ng-gacha-center">
          <div id="g2-gacha-banner" class="ng-gacha-banner">✨ SSR 反击卡出货！</div>
          <div id="g2-gacha-card" class="ng-gacha-card">
            <div class="ng-gc-top"><span id="g2-gc-rar" class="ng-gc-rarity">SSR</span><span id="g2-gc-cost" class="ng-gc-cost">⚡2</span></div>
            <div id="g2-gc-icon" class="ng-gc-icon" style="font-size:40px">🀄</div>
            <h3 id="g2-gc-name">红中碰！</h3>
            <p id="g2-gc-desc"></p>
            <div id="g2-gc-lore" class="ng-gc-lore"></div>
          </div>
          <button type="button" id="g2-gacha-ok" class="ng-gacha-ok">收进手牌 · 立刻反击 →</button>
        </div>
      </div>

      <dialog id="g2-dlg" class="ng-dlg"></dialog>
    </div>
  `;

  const $ = id => document.getElementById(id);

  let board = new Int8Array(CELLS); // 0 empty, 1 player black, 2 boss white
  let frozen = new Map(); // cellIdx -> remaining turns (frozen black stones don't count for 5-in-a-row!)
  let catCenter = -1; // center cell of 3x3 cat-locked area
  let catTurns = 0;

  let stageWins = 0;
  let round = 1;
  let myTurn = true;
  let gameOver = false;
  let extraMoves = 0; // from Pocket 4 Double Play
  let myEnergy = 2;
  let bossEnergy = 1; // 0..3 -> fires telegraphed ultimate at 3!
  let bossSkillIdx = 0;
  let shieldTurns = 0; // Active anti-charge + ult block shield!
  let shieldCd = 0; // cooldown turns
  let hand = [];
  let activeCardIdx = -1;
  let moveFromIdx = -1;
  let lastMove = -1;
  let quizUsedThisTurn = false;
  let quizCursor = 0;
  let winLine = [];

  function catCells() {
    if (catCenter < 0 || catTurns <= 0) return new Set();
    const s = new Set(), cx = gx(catCenter), cy = gy(catCenter);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const idx = at(cx + dx, cy + dy);
      if (idx >= 0) s.add(idx);
    }
    return s;
  }

  function showCutIn(tag, name, sub, accent = '#ffce19') {
    const el = $('g2-cutin');
    el.style.setProperty('--cut-accent', accent);
    $('g2-cutin-tag').textContent = tag;
    $('g2-cutin-name').textContent = name;
    $('g2-cutin-sub').textContent = sub;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1400);
  }

  function shake(hard = false) {
    const st = $('g2-stage');
    st.classList.remove('ng-shake', 'ng-shake-hard');
    void st.offsetWidth;
    st.classList.add(hard ? 'ng-shake-hard' : 'ng-shake');
  }

  function checkWin(who) {
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== who) continue;
      if (who === 1 && frozen.has(i)) continue; // Frozen player stones don't count!
      const x0 = gx(i), y0 = gy(i);
      for (const [dx, dy] of dirs) {
        const line = [i];
        for (let k = 1; k < 5; k++) {
          const ni = at(x0 + dx * k, y0 + dy * k);
          if (ni < 0 || board[ni] !== who || (who === 1 && frozen.has(ni))) break;
          line.push(ni);
        }
        if (line.length >= 5) return line;
      }
    }
    return null;
  }

  // Smart 13x13 Gomoku Heuristic AI (evaluates open-3, closed-4, open-4, win-5!)
  function scoreCell(idx, who) {
    if (board[idx] !== 0) return -1;
    const x0 = gx(idx), y0 = gy(idx);
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    let total = 0;
    for (const [dx, dy] of dirs) {
      let cnt = 1, open = 0;
      for (const s of [-1, 1]) {
        for (let k = 1; k <= 4; k++) {
          const ni = at(x0 + dx * k * s, y0 + dy * k * s);
          if (ni < 0) break;
          if (board[ni] === who && !(who === 1 && frozen.has(ni))) cnt++;
          else { if (board[ni] === 0) open++; break; }
        }
      }
      if (cnt >= 5) total += 100000;
      else if (cnt === 4 && open === 2) total += 15000;
      else if (cnt === 4 && open === 1) total += 3200;
      else if (cnt === 3 && open === 2) total += 2400;
      else if (cnt === 3 && open === 1) total += 380;
      else if (cnt === 2 && open === 2) total += 140;
      else if (cnt === 2 && open === 1) total += 30;
    }
    // Slight preference toward center
    const centerDist = Math.abs(x0 - 6) + Math.abs(y0 - 6);
    return total + Math.max(0, 12 - centerDist);
  }

  function pickAiMove() {
    const blocked = catCells();
    let best = -1, bestScore = -1;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== 0 || blocked.has(i)) continue;
      const atk = scoreCell(i, 2);
      const def = scoreCell(i, 1);
      const s = Math.max(atk * 1.12, def * 1.04) + atk * 0.25 + def * 0.2 + Math.random() * 6;
      if (s > bestScore) { bestScore = s; best = i; }
    }
    return best;
  }

  // Find player's most threatening stone (for Boss freeze / convert / cat!)
  function findMostDangerousPlayerStone() {
    let best = -1, bestS = -1;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== 1 || frozen.has(i)) continue;
      board[i] = 0;
      const s = scoreCell(i, 1);
      board[i] = 1;
      if (s > bestS) { bestS = s; best = i; }
    }
    return best;
  }

  function renderLadder() {
    const r = loadRec();
    const w = r.wins || 0;
    const bestTier = r.games ? TIERS.find(t => w >= t.minWins)?.id : null;
    $('g2-my-stats').textContent = r.games ? `本机累计胜场：${w} · 已战 ${r.games} 局` : '13×13 宽棋盘 · 双向技能蓄力 · 答题抽卡破 Boss 大招！';
    $('g2-ladder').innerHTML = TIERS.map(t => `
      <div class="ng-tier ${t.cls} ${bestTier === t.id ? 'is-me' : ''}">
        <div class="ng-tier-top"><span class="ng-tier-code">${t.id}</span>${bestTier === t.id ? '<span class="ng-me-pin">★ 当前</span>' : ''}</div>
        <strong>${t.title}</strong>
        <small>${t.sub}</small>
      </div>
    `).join('');
  }

  function updateEventBanner() {
    const sk = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
    const parts = [];
    if (catTurns > 0) parts.push(`🐾 蓝猫压盘中（剩 ${catTurns} 回合，红框 9 格禁落，用【🥫 猫条诱惑】可驱走）`);
    if (frozen.size > 0) parts.push(`🧊 冰封生效中（${frozen.size} 颗蓝色黑子暂不计连五，用【📡 切换基站】可解冻）`);
    if (shieldTurns > 0) parts.push(`🛡️ 闭麦护盾开启（剩 ${shieldTurns} 回合：答错不给阿蓝充能 + 免疫大招！）`);
    if (parts.length === 0) {
      parts.push(`⚠️ 阿蓝蓄力 ${bossEnergy}/3 格，满格将放【${sk.name}：${sk.short}】！`);
    }
    $('g2-event-txt').textContent = parts.join(' ｜ ');
  }

  function renderAll() {
    const blocked = catCells();
    const activeCard = activeCardIdx >= 0 ? hand[activeCardIdx] : null;
    const boardEl = $('g2-board');
    boardEl.innerHTML = '';

    for (let i = 0; i < CELLS; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'g2-cell';
      if (STARS.has(i)) btn.classList.add('star');
      if (blocked.has(i)) btn.classList.add('cat-locked');
      if (frozen.has(i)) btn.classList.add('iced');
      if (winLine.includes(i)) btn.classList.add('won');
      if (moveFromIdx === i) btn.classList.add('selected-src');

      if (activeCard) {
        if (activeCard.mode === 'enemy' && board[i] === 2) btn.classList.add('targetable');
        if (activeCard.mode === 'move' && moveFromIdx < 0 && board[i] === 1) btn.classList.add('targetable');
        if (activeCard.mode === 'move' && moveFromIdx >= 0 && board[i] === 0 && !blocked.has(i)) btn.classList.add('targetable');
      }

      if (board[i] !== 0) {
        const st = document.createElement('span');
        st.className = 'g2-stone' + (board[i] === 2 ? ' white' : '') + (i === lastMove ? ' last' : '');
        btn.appendChild(st);
      }
      btn.onclick = () => onCellClick(i);
      boardEl.appendChild(btn);
    }

    // Position 8.7kg Blue Cat overlay over the 3x3 locked cells!
    const catBox = $('g2-cat-box');
    if (catCenter >= 0 && catTurns > 0) {
      const cx = gx(catCenter), cy = gy(catCenter);
      catBox.hidden = false;
      catBox.style.left = `${((cx - 1) / N) * 100}%`;
      catBox.style.top = `${((cy - 1) / N) * 100}%`;
      catBox.style.width = `${(3 / N) * 100}%`;
      catBox.style.height = `${(3 / N) * 100}%`;
      $('g2-cat-turns').textContent = `禁落 · 剩 ${catTurns} 回合`;
    } else {
      catBox.hidden = true;
    }

    // Boss Charge Bar & Telegraphed Intent
    const sk = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
    $('g2-boss-charge').innerHTML = `<small>大招蓄力 ${bossEnergy}/3</small>` +
      [0, 1, 2].map(k => `<i class="${k < bossEnergy ? 'on' : ''} ${bossEnergy >= 3 ? 'full' : ''}"></i>`).join('');
    $('g2-boss-panel').classList.toggle('danger', bossEnergy >= 2);
    $('g2-intent-name').textContent = sk.name;
    $('g2-intent-desc').textContent = sk.desc;

    // Player Energy + Shield Button
    $('g2-my-energy').innerHTML = `<small>${myEnergy}/5</small>` +
      [0, 1, 2, 3, 4].map(k => `<i class="${k < myEnergy ? 'on' : ''}"></i>`).join('');
    const shBtn = $('g2-shield-btn');
    shBtn.disabled = !myTurn || gameOver || shieldTurns > 0 || shieldCd > 0;
    shBtn.classList.toggle('active', shieldTurns > 0);
    $('g2-shield-sub').textContent = shieldTurns > 0
      ? `生效中（剩 ${shieldTurns} 回合 · 防充能+挡大招）`
      : (shieldCd > 0 ? `冷却中（还差 ${shieldCd} 回合）` : '点我开启（2回合答错不充能+挡Boss大招）');
    $('g2-status-pill').hidden = shieldTurns <= 0;

    // Hand cards
    $('g2-hand').innerHTML = hand.length === 0
      ? '<div class="g2-empty-hand">手牌空啦！快点下方【⚡ 答题抽卡】补充强力反制卡！</div>'
      : hand.map((c, idx) => `
        <button type="button" class="g2-card ${activeCardIdx === idx ? 'active' : ''} ${c.cost > myEnergy ? 'low-e' : ''}" style="--bg:${c.bg}" data-ci="${idx}">
          <div class="ng-c-top"><span class="ng-c-rar">${c.rar}</span><span class="ng-c-cost">⚡${c.cost}</span></div>
          <div class="g2-c-ico">${c.icon}</div>
          <b>${c.name}</b>
          <span>${c.desc}</span>
        </button>
      `).join('');
    $('g2-hand').querySelectorAll('button[data-ci]').forEach(b => {
      b.onclick = () => onCardClick(Number(b.dataset.ci));
    });

    $('g2-round-pill').textContent = `13×13 对局 · 第 ${round} 回合`;
    $('g2-turn-pill').textContent = gameOver ? '对局结束' : (myTurn ? (extraMoves > 0 ? '● 你的连拍回合（还能落 1 子！）' : '● 轮到你落子') : '○ 阿蓝思考中…');
    $('g2-quiz-btn').disabled = !myTurn || gameOver || quizUsedThisTurn;
    $('g2-quiz-btn').querySelector('span').textContent = quizUsedThisTurn
      ? '✓ 本回合已抽过卡（落子后下回合可再抽）'
      : '⚡ 答题抽 SSR 反击卡（答对+1能量 / 答错阿蓝+2能量！）';

    updateEventBanner();
  }

  function onCardClick(idx) {
    if (!myTurn || gameOver) return;
    const c = hand[idx];
    if (c.cost > myEnergy) {
      $('g2-note').textContent = `能量不足（需要 ⚡${c.cost}）！答对一题立刻 +1 能量，或先落子积累能量！`;
      return;
    }
    if (activeCardIdx === idx) {
      activeCardIdx = -1; moveFromIdx = -1;
      $('g2-note').textContent = '已取消选牌，点空位正常落子。';
      renderAll(); return;
    }

    // Instant cards execute immediately!
    if (c.mode === 'instant_cat') {
      myEnergy -= c.cost;
      hand.splice(idx, 1);
      catCenter = -1; catTurns = 0;
      const whiteIdx = [...Array(CELLS).keys()].find(i => board[i] === 2);
      if (whiteIdx !== undefined) board[whiteIdx] = 0;
      SFX.skill(); shake(true);
      showCutIn('SR COUNTER', '🥫 猫条诱惑！', '8.7kg 蓝猫屁颠跑去吃罐头，顺手震飞 1 颗白子！', '#10b981');
      $('g2-boss-talk').textContent = '「喂！不许用猫条贿赂我家主子！」';
      $('g2-note').textContent = '3×3 封锁已解除！现在继续落子！';
      renderAll(); return;
    }
    if (c.mode === 'instant_double') {
      myEnergy -= c.cost;
      hand.splice(idx, 1);
      extraMoves += 1;
      SFX.skill();
      showCutIn('SSR SKILL', '🎬 Pocket 4 双拍！', '本回合可以连续落 2 颗黑子！', '#a855f7');
      $('g2-note').textContent = '连拍生效！接下来你可以连续下 2 颗黑子！';
      renderAll(); return;
    }
    if (c.mode === 'instant_coffee') {
      myEnergy = Math.min(5, myEnergy - c.cost + 2);
      shieldCd = 0;
      hand.splice(idx, 1);
      SFX.shield();
      showCutIn('R BOOST', '☕ 手冲续命！', '能量 +2，且【🛡️ 闭麦护盾】立刻冷却完毕！', '#f59e0b');
      renderAll(); return;
    }

    // Targeted cards (enemy or move)
    activeCardIdx = idx; moveFromIdx = -1;
    $('g2-note').textContent = c.mode === 'enemy'
      ? `已选【${c.name}】：请直接点击棋盘上高亮的任意一颗白色棋子！`
      : `已选【${c.name}】：先点一颗你的黑子（含冰封子），再点想瞬移去的空位！`;
    renderAll();
  }

  function onCellClick(i) {
    if (!myTurn || gameOver) return;
    const blocked = catCells();

    // Handle targeted skill card first
    if (activeCardIdx >= 0) {
      const c = hand[activeCardIdx];
      if (c.mode === 'enemy') {
        if (board[i] !== 2) { $('g2-note').textContent = '请点击一颗阿蓝的白子！'; return; }
        myEnergy -= c.cost;
        hand.splice(activeCardIdx, 1); activeCardIdx = -1;
        if (c.id === 'veto') {
          board[i] = 0;
          bossEnergy = 0;
          SFX.skill(); shake(true);
          showCutIn('SSR COUNTER', '🛑 3GPP 否决权！', '清空阿蓝全部蓄力条，并拆掉他 1 颗关键白子！', '#ffce19');
          $('g2-boss-talk').textContent = '「提案被当场否决了……我的 3 格蓄力啊！！」';
        } else if (c.id === 'hongzhong') {
          board[i] = 1; lastMove = i;
          SFX.gacha(); shake(true);
          showCutIn('UR COUNTER', '🀄 红中碰！', '强行把阿蓝的白子染黑！绝地反杀！', '#ec4899');
          $('g2-boss-talk').textContent = '「不是，下五子棋你怎么还碰牌啊？！」';
          const w = checkWin(1);
          if (w) { endMatch(true, w); return; }
        }
        renderAll(); return;
      }
      if (c.mode === 'move') {
        if (moveFromIdx < 0) {
          if (board[i] !== 1) { $('g2-note').textContent = '先点一颗你的黑子！'; return; }
          moveFromIdx = i;
          $('g2-note').textContent = '已选中黑子！现在点任意高亮空位完成基站切换并解冻！';
          renderAll(); return;
        } else {
          if (board[i] !== 0 || blocked.has(i)) { $('g2-note').textContent = '目标必须是没有被猫压住的空位！'; return; }
          myEnergy -= c.cost;
          board[moveFromIdx] = 0;
          frozen.delete(moveFromIdx);
          board[i] = 1; lastMove = i;
          hand.splice(activeCardIdx, 1); activeCardIdx = -1; moveFromIdx = -1;
          SFX.skill();
          showCutIn('SR SKILL', '📡 切换基站！', '无缝切换 + 解冻完成！', '#38bdf8');
          const w = checkWin(1);
          if (w) { endMatch(true, w); return; }
          renderAll(); return;
        }
      }
    }

    // Normal stone placement
    if (board[i] !== 0 || blocked.has(i)) {
      if (blocked.has(i)) $('g2-note').textContent = '这 9 格被 8.7kg 蓝猫压住了！用【🥫 猫条诱惑】可立刻赶走！';
      return;
    }
    board[i] = 1;
    lastMove = i;
    SFX.place(true);
    const w = checkWin(1);
    if (w) { endMatch(true, w); return; }

    if (extraMoves > 0) {
      extraMoves--;
      $('g2-note').textContent = '🎬 双拍连击！请立刻落下第二颗黑子！';
      renderAll();
      return;
    }

    // End player turn -> Boss turn!
    myTurn = false;
    renderAll();
    setTimeout(runBossTurn, 480);
  }

  function runBossTurn() {
    if (gameOver) return;
    // Tick down cat & frozen & shield
    if (catTurns > 0) { catTurns--; if (catTurns === 0) catCenter = -1; }
    for (const [k, v] of frozen.entries()) {
      if (v <= 1) frozen.delete(k); else frozen.set(k, v - 1);
    }

    // Boss naturally gains +1 charge every 2 rounds (relentless pressure!)
    if (round % 2 === 0) bossEnergy = Math.min(3, bossEnergy + 1);

    // Check if Boss fires his TELEGRAPHED ULTIMATE!
    if (bossEnergy >= 3) {
      bossEnergy = 0;
      const sk = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
      bossSkillIdx++;

      if (shieldTurns > 0) {
        // Player's Anti-Charge Shield BLOCKS Boss Ult!!
        shieldTurns = 0;
        SFX.shield(); shake(false);
        showCutIn('🛡️ 护盾弹反！', `挡住了【${sk.name}】！`, '你的闭麦护盾完美化解了阿蓝的大招！', '#10b981');
        $('g2-boss-talk').textContent = '「切，居然提前开了闭麦护盾挡我大招！」';
      } else {
        executeBossUltimate(sk);
        const bw = checkWin(2);
        if (bw) { endMatch(false, bw); return; }
      }
    }

    // Normal Boss Stone Move
    const mv = pickAiMove();
    if (mv >= 0) {
      board[mv] = 2; lastMove = mv;
      SFX.place(false);
    }
    const bw = checkWin(2);
    if (bw) { endMatch(false, bw); return; }

    // Start next Player turn
    round++;
    myTurn = true;
    quizUsedThisTurn = false;
    if (shieldTurns > 0) shieldTurns--;
    if (shieldCd > 0) shieldCd--;
    if (round % 2 === 1) myEnergy = Math.min(5, myEnergy + 1);
    renderAll();
  }

  function executeBossUltimate(sk) {
    SFX.bossUlt(); shake(true);
    showCutIn(sk.tag, sk.name + '！', sk.short, '#ef4444');

    if (sk.id === 'double') {
      const m1 = pickAiMove();
      if (m1 >= 0) { board[m1] = 2; lastMove = m1; }
      $('g2-boss-talk').textContent = '「需求临时加急！这回合我直接连下两颗白子！」';
    } else if (sk.id === 'freeze') {
      let iced = 0;
      for (let k = 0; k < 2; k++) {
        const tgt = findMostDangerousPlayerStone();
        if (tgt >= 0) { frozen.set(tgt, 2); iced++; }
      }
      $('g2-boss-talk').textContent = `「微信已读不回！冰封你 ${iced} 颗主力黑子 2 回合，不计入连五哦～」`;
    } else if (sk.id === 'cat') {
      const tgt = findMostDangerousPlayerStone();
      const cx = tgt >= 0 ? Math.max(1, Math.min(N - 2, gx(tgt))) : 6;
      const cy = tgt >= 0 ? Math.max(1, Math.min(N - 2, gy(tgt))) : 6;
      catCenter = at(cx, cy);
      catTurns = 2;
      if (tgt >= 0 && Math.abs(gx(tgt) - cx) <= 1 && Math.abs(gy(tgt) - cy) <= 1) {
        board[tgt] = 0; // 8.7kg cat literally squishes 1 player stone!
      }
      $('g2-boss-talk').textContent = '「8.7kg 蓝猫上桌压盘！压碎你 1 颗黑子并封锁红框 9 格 2 回合！」';
    } else if (sk.id === 'convert') {
      const tgt = findMostDangerousPlayerStone();
      if (tgt >= 0) { board[tgt] = 2; lastMove = tgt; }
      $('g2-boss-talk').textContent = '「3GPP 提案强行策反！把你最关键的一颗黑子染成我的白子！」';
    }
  }

  function openQuizDraw() {
    if (!myTurn || gameOver || quizUsedThisTurn) return;
    const dlg = $('g2-dlg');
    const q = QUIZZES[quizCursor % QUIZZES.length];
    quizCursor++;
    const opts = [...q.opts].sort(() => Math.random() - 0.5);
    const shieldTip = shieldTurns > 0
      ? '🛡️ 闭麦护盾生效中：这题就算答错也不会给阿蓝加能量！'
      : '⚠️ 风险提示：答对抽 SSR/UR 反击卡 +1 能量；答错直接给阿蓝 +2 格大招蓄力！';

    dlg.innerHTML = `
      <div class="ng-dlg-kicker">⚡ 答题抽卡博弈</div>
      <h3>了解阿蓝 · 抽取强力反制卡</h3>
      <p style="font-size:12.5px;color:${shieldTurns > 0 ? '#047857' : '#b91c1c'};font-weight:700">${shieldTip}</p>
      <p class="ng-q-text">${q.q}</p>
      <div>${opts.map((o, i) => `<button type="button" class="ng-dlg-opt" data-ok="${o.ok ? '1' : '0'}">${String.fromCharCode(65 + i)}. ${o.t}</button>`).join('')}</div>
      <button type="button" class="ng-dlg-opt ghost" id="g2-q-cancel">先不抽，回去看棋盘</button>
    `;
    dlg.showModal();
    $('g2-q-cancel').onclick = () => dlg.close();
    dlg.querySelectorAll('button[data-ok]').forEach(btn => {
      btn.onclick = () => {
        dlg.close();
        quizUsedThisTurn = true;
        if (btn.dataset.ok === '1') {
          myEnergy = Math.min(5, myEnergy + 1);
          // Smart weighted draw: if cat is on board, high chance of Catnip; if Boss near full, high chance of Veto / Hongzhong!
          const pool = catTurns > 0
            ? [CARDS.catnip, CARDS.catnip, CARDS.hongzhong, CARDS.veto]
            : (bossEnergy >= 2 ? [CARDS.veto, CARDS.hongzhong, CARDS.doubleplay, CARDS.handover] : Object.values(CARDS));
          const card = pool[Math.floor(Math.random() * pool.length)];
          if (hand.length >= 4) hand.shift();
          hand.push(card);
          showGachaReveal(card, q.fact);
        } else {
          if (shieldTurns > 0) {
            SFX.shield();
            showCutIn('🛡️ 护盾弹反！', '答错免充能！', '闭麦护盾替你挡住了给阿蓝 +2 能量！真相：' + q.fact, '#10b981');
            $('g2-note').textContent = `🛡️ 护盾生效！没给阿蓝充能！真相：${q.fact}`;
          } else {
            bossEnergy = Math.min(3, bossEnergy + 2);
            SFX.oops(); shake(true);
            showCutIn('⚠️ 答错送能量！', '阿蓝蓄力 +2！', bossEnergy >= 3 ? '糟了！阿蓝大招已满格，下回合立刻放大招！' : '阿蓝气势暴涨！快开【🛡️ 闭麦护盾】防守！', '#ef4444');
            $('g2-boss-talk').textContent = `「哈哈答错啦！白嫖 +2 能量！真相其实是：${q.fact}」`;
            $('g2-note').textContent = `⚠️ 答错给阿蓝 +2 能量！真相：${q.fact}`;
          }
          renderAll();
        }
      };
    });
  }

  function showGachaReveal(card, fact) {
    SFX.gacha();
    const ov = $('g2-gacha');
    ov.dataset.rarity = card.rar;
    $('g2-gacha-banner').textContent = `✨ 答对啦！${card.rar} 级反击卡出货！`;
    $('g2-gacha-card').style.setProperty('--gc-bg', card.bg);
    $('g2-gc-rar').textContent = card.rar;
    $('g2-gc-cost').textContent = `⚡ ${card.cost}`;
    $('g2-gc-icon').textContent = card.icon;
    $('g2-gc-name').textContent = card.name;
    $('g2-gc-desc').textContent = card.desc;
    $('g2-gc-lore').textContent = `阿蓝档案：${fact} —— ${card.lore}`;
    ov.hidden = false;
    $('g2-gacha-ok').onclick = () => {
      ov.hidden = true;
      $('g2-note').textContent = `抽到【${card.name}】且能量 +1！点手牌即可打出反击！`;
      renderAll();
    };
  }

  function endMatch(playerWon, line) {
    gameOver = true;
    winLine = line;
    renderAll();
    if (playerWon) { stageWins++; saveWin(stageWins); SFX.win(); } else { SFX.oops(); }
    renderLadder();

    const dlg = $('g2-dlg');
    dlg.innerHTML = `
      <div class="ng-dlg-kicker">${playerWon ? '🏆 胜 利 · 反杀成功！' : '💥 翻 车 · 被阿蓝大招带走！'}</div>
      <h3>${playerWon ? '太强了！你正面击破了认真模式阿蓝！' : '阿蓝靠大招赢下这盘！'}</h3>
      <p>${playerWon
        ? '在 13×13 宽棋盘上用答题抽卡 + 护盾硬生生破解了所有 Boss 大招，真·阿蓝克星！'
        : '是不是被双落子 / 冰封 / 8.7kg 蓝猫打乱了阵脚？善用【🛡️ 闭麦护盾】防充能，再抽【🛑 否决权】或【🀄 红中碰】直接翻盘！'}</p>
      <button type="button" class="ng-dlg-opt primary" id="g2-rematch">↻ 再战一局 13×13！</button>
    `;
    dlg.showModal();
    $('g2-rematch').onclick = () => { dlg.close(); startGame(); };
  }

  function startGame() {
    board.fill(0);
    frozen.clear();
    catCenter = -1; catTurns = 0;
    round = 1; myTurn = true; gameOver = false; extraMoves = 0;
    myEnergy = 2; bossEnergy = 1;
    shieldTurns = 0; shieldCd = 0;
    activeCardIdx = -1; moveFromIdx = -1; lastMove = -1; winLine = [];
    quizUsedThisTurn = false;
    hand = [CARDS.handover, CARDS.veto];
    $('g2-boss-talk').textContent = '「13×13 棋盘够宽了吧？小心我的大招条，答错题直接给我 +2 能量哦！」';
    $('g2-note').textContent = '点空位落子；担心答错送能量？先开【🛡️ 闭麦防充能】再答题抽卡！';
    renderAll();
  }

  $('g2-shield-btn').onclick = () => {
    if (!myTurn || gameOver || shieldTurns > 0 || shieldCd > 0) return;
    shieldTurns = 2;
    shieldCd = 4;
    SFX.shield();
    showCutIn('🛡️ 人物主动技', '闭麦防充能！', '2 回合内答错题不给阿蓝充能，且免疫一次 Boss 大招！', '#10b981');
    $('g2-note').textContent = '🛡️ 闭麦护盾已开启！现在可以安心去答题抽卡，不怕送能量！';
    renderAll();
  };

  $('g2-quiz-btn').onclick = openQuizDraw;
  $('g2-restart-btn').onclick = startGame;
  $('g2-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    $('g2-sfx-btn').classList.toggle('is-on', sfxOn);
    $('g2-sfx-btn').textContent = sfxOn ? '🔊 音效开' : '🔇 静音';
  };
  $('g2-rule-btn').onclick = () => {
    const dlg = $('g2-dlg');
    dlg.innerHTML = `
      <div class="ng-dlg-kicker">📖 13×13 正常五子棋 V2 · 核心博弈规则</div>
      <h3>为什么不能只靠“正常下棋”赢？</h3>
      <p>1️⃣ <strong>Boss 蓄力大招</strong>：阿蓝每 2 回合自动 +1 能量，<strong>你答错题直接给他 +2 能量</strong>！满 3 格必放狠招（连下两子 / 冰封你 2 颗主力黑子 / 8.7kg 蓝猫压碎黑子并封 3×3 / 策反染白）。</p>
      <p>2️⃣ <strong>答题抽反制卡</strong>：每回合可点【⚡ 答题抽卡】，答对拿 SSR/UR 强力解牌（否决权清零蓄力、猫条赶猫、切换基站解冻、红中碰染黑反杀）并 +1 能量！</p>
      <p>3️⃣ <strong>🛡️ 人物护盾技【闭麦防充能】</strong>：开启后 2 回合内<strong>答错不给阿蓝充能</strong>，还能直接弹反挡掉一次 Boss 大招！</p>
      <button type="button" class="ng-dlg-opt primary" id="g2-rule-ok">明白了，开干！</button>
    `;
    dlg.showModal();
    $('g2-rule-ok').onclick = () => dlg.close();
  };

  renderLadder();
  startGame();
})();
