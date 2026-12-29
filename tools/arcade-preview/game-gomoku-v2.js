(() => {
  const host = document.getElementById('panel-gomoku');
  if (!host) return;

  const N = 13; // 13x13 spacious tactical board
  const CELLS = N * N;
  const STARS = new Set([3 * N + 3, 3 * N + 9, 6 * N + 6, 9 * N + 3, 9 * N + 9]);
  const LS_KEY = 'lj_gomoku_v3_rec';
  const gx = i => i % N;
  const gy = i => Math.floor(i / N);
  const at = (x, y) => (x < 0 || x >= N || y < 0 || y >= N ? -1 : y * N + x);

  const TIERS = [
    { id: 'UR', cls: 't-ur', minWins: 3, title: 'UR · 3GPP 主席·阿蓝克星', sub: '3 胜达成 · 破局神抽王' },
    { id: 'SSR', cls: 't-ssr', minWins: 2, title: 'SSR · 蓝猫谈判专家', sub: '2 胜达成 · 熟练用卡反杀强 AI' },
    { id: 'SR', cls: 't-sr', minWins: 1, title: 'SR · 逆风翻盘老友', sub: '1 胜达成 · 懂阿蓝才能赢' },
    { id: 'R', cls: 't-r', minWins: 0, title: 'R · 初入棋局挑战者', sub: '老实下赢不了强 AI · 快答题抽卡！' },
  ];

  // Boss Face-Up Skill Deck (telegraphed right in the Boss's right-hand panel!)
  const BOSS_SKILLS = [
    { id: 'double', rar: 'BOSS', icon: '⚡', name: '需求临时加急', tag: '连下两子', desc: '阿蓝本回合连续落下 2 颗白子强行造四三杀招！' },
    { id: 'freeze', rar: 'BOSS', icon: '🧊', name: '微信已读不回', tag: '冰封主力', desc: '冰封你最核心的 2 颗黑子 2 回合（冰封子暂不计连五）！' },
    { id: 'cat', rar: 'BOSS', icon: '🐾', name: '8.7kg 蓝猫压盘', tag: '压子封9格', desc: '蓝猫精准坐到你的连线上：压碎 1 颗黑子并封锁 3×3 区域 2 回合！' },
    { id: 'convert', rar: 'BOSS', icon: '🔄', name: '3GPP 提案策反', tag: '强行染白', desc: '驳回你的进攻！直接将你 1 颗主力黑子强行染成阿蓝的白子！' },
  ];

  // Player Counter Cards (including brand-new UNDO / 悔棋卡!)
  const CARDS = {
    undo: { id: 'undo', rar: 'SR', cost: 1, bg: '#e0f2fe', icon: '⏪', name: '时光悔棋', desc: '撤回阿蓝和你刚下的那一步（顺带解除本回合惨案）', mode: 'instant_undo', lore: 'Pocket 4 倒带回放：刚刚那步不算，重新走！' },
    hongzhong: { id: 'hongzhong', rar: 'UR', cost: 2, bg: '#ffd1dc', icon: '🀄', name: '红中碰！', desc: '把阿蓝任意 1 颗白子强行染黑，绝地反杀连五', mode: 'enemy', lore: '四川麻将业余 9 级 + 立直 8 级：你的好棋现在归我了！' },
    veto: { id: 'veto', rar: 'SSR', cost: 2, bg: '#ffe3a3', icon: '🛑', name: '3GPP 否决权', desc: '清空阿蓝全部蓄力条 + 拆掉他 1 颗最危险的白子', mode: 'enemy', lore: '十年 RAN2 主席位压制：提案直接驳回，蓄力归零！' },
    catnip: { id: 'catnip', rar: 'SR', cost: 1, bg: '#d9f2e6', icon: '🥫', name: '猫条诱惑', desc: '立刻引走压盘 8.7kg 蓝猫 + 震飞阿蓝 1 颗白子', mode: 'instant_cat', lore: '一根开盖猫条，8.7kg 蓝猫瞬间屁颠下桌！' },
    handover: { id: 'handover', rar: 'SR', cost: 1, bg: '#dbeafe', icon: '📡', name: '切换基站', desc: '将任意 1 颗黑子（含冰封子）解冻并瞬移到任意空位', mode: 'move', lore: '5G 移动性核心绝学：被冰封的黑子无缝切换复活！' },
    doubleplay: { id: 'doubleplay', rar: 'SSR', cost: 2, bg: '#ede9fe', icon: '🎬', name: '双机位连拍', desc: '本回合连续落子 2 次，正面反打阿蓝防线', mode: 'instant_double', lore: '阿蓝能加急双落子，你也能连拍两步逆风翻盘！' },
  };

  const QUIZZES = [
    { q: '阿蓝做 5G/6G 通信标准十年，大致攒了多少件全球授权专利？', opts: [{ t: '150+ 件全球授权专利', ok: true }, { t: '不到 15 件', ok: false }, { t: '只有 2 件外观专利', ok: false }], fact: '200+ 篇 3GPP 技术文稿 + 150+ 全球授权专利！' },
    { q: '给阿蓝发微信，最符合现实的朋友体验是？', opts: [{ t: '脑内秒回但手上慢半拍，真见面超真诚', ok: true }, { t: '3 秒必回人肉回复机', ok: false }, { t: '只发 60 秒长语音', ok: false }], fact: '70% INFP 的经典毛病：脑海里回完了忘了点发送！' },
    { q: '阿蓝买过 4 台大疆无人机，最真实的名场面战绩是？', opts: [{ t: '进过广州湖、挂过雅典与老家树、泉州飞丢过 1 台', ok: true }, { t: '零炸机完美老飞手', ok: false }, { t: '买来至今没拆封', ok: false }], fact: '4 次史诗名场面，但新疆航拍真的美哭！' },
    { q: '大学毕业后，阿蓝干过的第一份最反差兼职是？', opts: [{ t: '在传奇扑克当裁判和发牌荷官', ok: true }, { t: '健身房私教', ok: false }, { t: '酒吧驻唱吉他手', ok: false }], fact: '外加四川麻将业余 9 级 + 立直麻将业余 8 级！' },
    { q: '阿蓝家里真正的话事人，一屁股能坐住 9 格棋盘的是？', opts: [{ t: '一只 8.7kg 的蓝猫主子', ok: true }, { t: '一只每天 5 点拆家的柴犬', ok: false }, { t: '一缸安静的锦鲤', ok: false }], fact: '8.7kg 蓝猫，走路自带低音炮！' },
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
    place(me) { tone(me ? 290 : 215, 0.08, 'triangle', 0.15, 0, me ? 135 : 98); },
    shield() { [523, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.11, i * 0.05)); },
    bossUlt() { tone(165, 0.36, 'sawtooth', 0.13, 0, 68); tone(230, 0.28, 'square', 0.08, 0.08, 108); },
    gacha() { [440, 554, 659, 880, 1108].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.065)); },
    skill() { [392, 587, 784].forEach((f, i) => tone(f, 0.18, 'triangle', 0.12, i * 0.04)); },
    undo() { [587, 440, 330].forEach((f, i) => tone(f, 0.14, 'sine', 0.11, i * 0.05)); },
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
    <div id="g3-root" class="g3-root">
      <div class="ng-board-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot"></span>
            <strong>段位排行榜 · 13×13 正常五子棋 V3（强 AI 三栏对战）</strong>
            <small id="g3-my-stats">阿蓝棋力全面增强 · 光靠老实下很容易翻车，快答题抽神卡反杀！</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="g3-sfx-btn" class="ng-mini-btn is-on">🔊 音效开</button>
            <button type="button" id="g3-rule-btn" class="ng-mini-btn">📖 对战规则</button>
            <button type="button" id="g3-restart-btn" class="ng-mini-btn">↻ 重开棋局</button>
          </div>
        </div>
        <div id="g3-ladder" class="ng-ladder"></div>
      </div>

      <!-- Slay-the-Spire 3-Column Arena: LEFT=Player | CENTER=13x13 Board | RIGHT=Alan Boss -->
      <div id="g3-arena" class="g3-arena">
        <!-- LEFT SIDE: PLAYER DECK & CONTROLS -->
        <aside class="g3-side g3-side-player">
          <div class="g3-side-head player">
            <div class="g3-avatar-chip">● 你</div>
            <div>
              <strong>挑战者战区</strong>
              <small id="g3-energy-lbl">能量 ⚡ 2 / 5</small>
            </div>
          </div>
          <div id="g3-my-energy" class="ng-energy g3-energy-bar"></div>

          <button type="button" id="g3-quiz-btn" class="g3-quiz-cta">
            <strong>⚡ 答题抽 SSR 神卡</strong>
            <small>答对拿卡+1能量 · 内置免责盾锦囊</small>
          </button>

          <div class="g3-deck-label">你的手牌（点击出牌）</div>
          <div id="g3-hand" class="g3-hand-col"></div>
        </aside>

        <!-- CENTER STAGE: 13x13 CARVED WOOD BOARD -->
        <div class="g3-center">
          <div class="g2-top-hud">
            <span id="g3-round-pill" class="ng-round-pill">第 1 回合 · 强 AI</span>
            <strong id="g3-turn-pill" class="ng-turn-pill">● 轮到你落子</strong>
          </div>

          <div id="g3-event-bar" class="g2-event-bar">
            <span class="g2-ev-badge">⚔️ 战局提示</span>
            <span id="g3-event-txt">阿蓝开局已蓄力 2/3！小心他造活三/双三 + 开大招，快用左侧【⚡ 答题抽卡】破局！</span>
          </div>

          <div class="g2-board-wrap">
            <div id="g3-board" class="g2-board" role="grid" aria-label="13路五子棋盘"></div>
            <div id="g3-cat-box" class="g2-cat-box" hidden>
              <div class="g2-cat-inner">
                <span class="g2-cat-emoji">🐱</span>
                <strong>8.7kg 蓝猫压盘中</strong>
                <small id="g3-cat-turns">9 格禁落 · 剩 2 回合</small>
              </div>
            </div>
          </div>

          <div id="g3-note" class="ng-note g3-note-bar">点空位落子；感觉要打不过阿蓝了？点左侧【⚡ 答题抽卡】拿悔棋或红中碰逆转！</div>
        </div>

        <!-- RIGHT SIDE: ALAN BOSS + TELEGRAPHED BOSS CARD -->
        <aside class="g3-side g3-side-boss" id="g3-boss-panel">
          <div class="g3-side-head boss">
            <div class="g3-avatar-chip boss">○ 阿蓝</div>
            <div>
              <strong>认真模式 · Boss</strong>
              <small id="g3-boss-e-lbl">大招蓄力 2 / 3</small>
            </div>
          </div>
          <div id="g3-boss-charge" class="g2-boss-charge g3-boss-bar"></div>

          <div class="g3-deck-label">阿蓝明牌 · 满格即放</div>
          <div id="g3-boss-card" class="g3-boss-card">
            <div class="g3-bc-top"><span id="g3-bc-tag">BOSS ULT</span><span id="g3-bc-sub">连下两子</span></div>
            <div class="g3-bc-ico" id="g3-bc-ico">⚡</div>
            <strong id="g3-bc-name">需求临时加急</strong>
            <p id="g3-bc-desc">阿蓝连续落下 2 颗白子强行造杀招！</p>
          </div>

          <div class="g3-boss-bubble" id="g3-boss-talk">「这次我可是双层算杀强 AI，走几步你就知道为什么需要答题抽卡了～」</div>
          <div class="g3-lifeline-box">
            <strong>答题锦囊剩余</strong>
            <div id="g3-lifelines-stat">🛡️ 免责盾 ×2 ｜ ✂️ 删错项 ×1</div>
          </div>
        </aside>
      </div>

      <!-- Diagonal Cut-In Banner -->
      <div id="g3-cutin" class="ng-cutin" aria-hidden="true">
        <div class="ng-cutin-inner">
          <span id="g3-cutin-tag" class="ng-cutin-tag">BOSS ULT</span>
          <strong id="g3-cutin-name">需求临时加急！</strong>
          <small id="g3-cutin-sub">阿蓝连拍两颗白子！</small>
        </div>
      </div>

      <!-- Full-Screen SSR/UR Gacha Reveal -->
      <div id="g3-gacha" class="ng-gacha-overlay" hidden>
        <div class="ng-gacha-rays"></div>
        <div class="ng-gacha-center">
          <div id="g3-gacha-banner" class="ng-gacha-banner">✨ SSR 逆转神卡出货！</div>
          <div id="g3-gacha-card" class="ng-gacha-card">
            <div class="ng-gc-top"><span id="g3-gc-rar" class="ng-gc-rarity">SSR</span><span id="g3-gc-cost" class="ng-gc-cost">⚡2</span></div>
            <div id="g3-gc-icon" class="ng-gc-icon" style="font-size:40px">🀄</div>
            <h3 id="g3-gc-name">红中碰！</h3>
            <p id="g3-gc-desc"></p>
            <div id="g3-gc-lore" class="ng-gc-lore"></div>
          </div>
          <button type="button" id="g3-gacha-ok" class="ng-gacha-ok">收进左侧手牌 · 准备反击 →</button>
        </div>
      </div>

      <dialog id="g3-dlg" class="ng-dlg"></dialog>
    </div>
  `;

  const $ = id => document.getElementById(id);

  let board = new Int8Array(CELLS);
  let frozen = new Map();
  let catCenter = -1, catTurns = 0;
  let history = []; // snapshots for Undo / 悔棋卡!

  let stageWins = 0;
  let round = 1;
  let myTurn = true;
  let gameOver = false;
  let extraMoves = 0;
  let myEnergy = 2;
  let bossEnergy = 2; // Starts at 2/3 for immediate pressure!
  let bossSkillIdx = 0;
  let shieldsLeft = 2; // Quiz-embedded Anti-Charge Shield lifeline!
  let fiftyLeft = 1;   // Quiz-embedded 50/50 lifeline!
  let hand = [];
  let activeCardIdx = -1;
  let moveFromIdx = -1;
  let lastMove = -1;
  let quizUsedThisTurn = false;
  let quizCursor = 0;
  let cardsPlayed = 0;
  let winLine = [];

  function snapshot() {
    history.push({
      board: new Int8Array(board),
      frozen: new Map(frozen),
      catCenter, catTurns, bossEnergy, bossSkillIdx, lastMove, round,
    });
    if (history.length > 16) history.shift();
  }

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
    const el = $('g3-cutin');
    el.style.setProperty('--cut-accent', accent);
    $('g3-cutin-tag').textContent = tag;
    $('g3-cutin-name').textContent = name;
    $('g3-cutin-sub').textContent = sub;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1450);
  }

  function shake(hard = false) {
    const st = $('g3-arena');
    st.classList.remove('ng-shake', 'ng-shake-hard');
    void st.offsetWidth;
    st.classList.add(hard ? 'ng-shake-hard' : 'ng-shake');
  }

  function checkWin(who) {
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== who) continue;
      if (who === 1 && frozen.has(i)) continue;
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

  // ===== STRONG 2-PLY THREAT-SPACE + FORK EVALUATION AI =====
  function evalLinePattern(idx, who, bArr) {
    const x0 = gx(idx), y0 = gy(idx);
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    let score = 0, open3 = 0, half4 = 0, open4 = 0;

    for (const [dx, dy] of dirs) {
      let cnt = 1, openEnds = 0, jumpCnt = 0;
      for (const s of [-1, 1]) {
        let gapUsed = false;
        for (let k = 1; k <= 5; k++) {
          const ni = at(x0 + dx * k * s, y0 + dy * k * s);
          if (ni < 0) break;
          const v = bArr[ni];
          const isValid = v === who && !(who === 1 && frozen.has(ni));
          if (isValid) {
            if (!gapUsed) cnt++; else jumpCnt++;
          } else if (v === 0) {
            if (!gapUsed && k <= 3) {
              const nextI = at(x0 + dx * (k + 1) * s, y0 + dy * (k + 1) * s);
              if (nextI >= 0 && bArr[nextI] === who && !(who === 1 && frozen.has(nextI))) {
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
      else if (cnt === 4 && openEnds === 2) { open4++; score += 160000; }
      else if ((cnt === 4 && openEnds === 1) || (eff >= 4 && jumpCnt > 0 && openEnds >= 1)) { half4++; score += 14000; }
      else if (cnt === 3 && openEnds === 2) { open3++; score += 11000; }
      else if (eff === 3 && openEnds === 2) { open3++; score += 6200; }
      else if (cnt === 3 && openEnds === 1) score += 1100;
      else if (cnt === 2 && openEnds === 2) score += 950;
      else if (cnt === 2 && openEnds === 1) score += 140;
    }
    // Fork bonuses (Double-Three & Four-Three lethal setups!)
    if (half4 >= 2 || (half4 >= 1 && open3 >= 1)) score += 95000;
    else if (open3 >= 2) score += 65000;
    const centerDist = Math.abs(x0 - 6) + Math.abs(y0 - 6);
    return score + Math.max(0, 18 - centerDist);
  }

  function getCandidates(blocked) {
    const cands = new Set();
    let hasAny = false;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] === 0) continue;
      hasAny = true;
      const x0 = gx(i), y0 = gy(i);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const ni = at(x0 + dx, y0 + dy);
        if (ni >= 0 && board[ni] === 0 && !blocked.has(ni)) cands.add(ni);
      }
    }
    if (!hasAny) cands.add(6 * N + 6);
    return [...cands];
  }

  function pickStrongAiMove() {
    const blocked = catCells();
    const cands = getCandidates(blocked);
    if (!cands.length) return -1;

    // 1. Immediate win check or must-block-5 check
    let mustBlock = -1, maxDef = -1;
    const scored = [];
    for (const i of cands) {
      const atk = evalLinePattern(i, 2, board);
      if (atk >= 2000000) return i; // Instant AI win!
      const def = evalLinePattern(i, 1, board);
      if (def >= 2000000) return i; // Must block player 5!
      if (def > maxDef) { maxDef = def; mustBlock = i; }
      scored.push({ i, base: atk * 1.18 + def * 1.05, atk, def });
    }
    scored.sort((a, b) => b.base - a.base);
    if (scored[0].atk >= 150000) return scored[0].i; // AI creates unstoppable open-4!
    if (maxDef >= 150000) return mustBlock; // Block player's open-4!

    // 2. 2-Ply Lookahead on Top 10 Candidates (builds real forks & avoids falling into player traps!)
    const top = scored.slice(0, 10);
    let bestMove = top[0].i, bestNet = -Infinity;
    for (const cand of top) {
      board[cand.i] = 2;
      // Find player's strongest reply
      let worstReply = 0;
      const replies = getCandidates(blocked);
      for (const r of replies) {
        const pAtk = evalLinePattern(r, 1, board);
        if (pAtk > worstReply) worstReply = pAtk;
        if (worstReply >= 150000) break;
      }
      board[cand.i] = 0;
      const net = cand.atk * 1.25 + cand.def * 0.92 - worstReply * 0.85 + Math.random() * 12;
      if (net > bestNet) { bestNet = net; bestMove = cand.i; }
    }
    return bestMove;
  }

  function findBestPlayerStone() {
    let best = -1, bestS = -1;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] !== 1 || frozen.has(i)) continue;
      board[i] = 0;
      const s = evalLinePattern(i, 1, board);
      board[i] = 1;
      if (s > bestS) { bestS = s; best = i; }
    }
    return best;
  }

  function renderLadder() {
    const r = loadRec();
    const w = r.wins || 0;
    const bestTier = r.games ? TIERS.find(t => w >= t.minWins)?.id : null;
    $('g3-my-stats').textContent = r.games
      ? `本机战绩：胜 ${w} 局 / 共 ${r.games} 局`
      : '阿蓝已升级为双层算杀强 AI · 老实下极易翻车，快答题抽卡反杀！';
    $('g3-ladder').innerHTML = TIERS.map(t => `
      <div class="ng-tier ${t.cls} ${bestTier === t.id ? 'is-me' : ''}">
        <div class="ng-tier-top"><span class="ng-tier-code">${t.id}</span>${bestTier === t.id ? '<span class="ng-me-pin">★ 当前</span>' : ''}</div>
        <strong>${t.title}</strong>
        <small>${t.sub}</small>
      </div>
    `).join('');
  }

  function renderAll() {
    const blocked = catCells();
    const activeCard = activeCardIdx >= 0 ? hand[activeCardIdx] : null;
    const boardEl = $('g3-board');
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

    // 8.7kg Blue Cat overlay
    const catBox = $('g3-cat-box');
    if (catCenter >= 0 && catTurns > 0) {
      catBox.hidden = false;
      catBox.style.left = `${((gx(catCenter) - 1) / N) * 100}%`;
      catBox.style.top = `${((gy(catCenter) - 1) / N) * 100}%`;
      catBox.style.width = `${(3 / N) * 100}%`;
      catBox.style.height = `${(3 / N) * 100}%`;
      $('g3-cat-turns').textContent = `禁落 · 剩 ${catTurns} 回合`;
    } else catBox.hidden = true;

    // LEFT: Player Energy + Hand
    $('g3-energy-lbl').textContent = `能量 ⚡ ${myEnergy} / 5`;
    $('g3-my-energy').innerHTML = [0, 1, 2, 3, 4].map(k => `<i class="${k < myEnergy ? 'on' : ''}"></i>`).join('');
    $('g3-quiz-btn').disabled = !myTurn || gameOver || quizUsedThisTurn;
    $('g3-quiz-btn').querySelector('strong').textContent = quizUsedThisTurn ? '✓ 本回合已抽过卡' : '⚡ 答题抽 SSR 神卡';

    $('g3-hand').innerHTML = hand.length === 0
      ? '<div class="g2-empty-hand">手牌已用完！快点上方【⚡ 答题抽卡】拿神卡翻盘！</div>'
      : hand.map((c, idx) => `
        <button type="button" class="g3-pcard ${activeCardIdx === idx ? 'active' : ''} ${c.cost > myEnergy ? 'low-e' : ''}" style="--bg:${c.bg}" data-ci="${idx}">
          <div class="g3-pc-ico">${c.icon}</div>
          <div class="g3-pc-body">
            <div class="g3-pc-top"><b>${c.name}</b><span class="ng-c-cost">⚡${c.cost}</span></div>
            <small>${c.desc}</small>
          </div>
        </button>
      `).join('');
    $('g3-hand').querySelectorAll('button[data-ci]').forEach(b => {
      b.onclick = () => onCardClick(Number(b.dataset.ci));
    });

    // RIGHT: Boss Charge + Face-Up Skill Card + Lifelines Status
    const sk = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
    $('g3-boss-e-lbl').textContent = `大招蓄力 ${bossEnergy} / 3`;
    $('g3-boss-charge').innerHTML = [0, 1, 2].map(k => `<i class="${k < bossEnergy ? 'on' : ''} ${bossEnergy >= 3 ? 'full' : ''}"></i>`).join('');
    $('g3-boss-panel').classList.toggle('danger', bossEnergy >= 2);
    $('g3-bc-tag').textContent = bossEnergy >= 2 ? '⚠️ 即将释放！' : 'BOSS 明牌';
    $('g3-bc-sub').textContent = sk.tag;
    $('g3-bc-ico').textContent = sk.icon;
    $('g3-bc-name').textContent = sk.name;
    $('g3-bc-desc').textContent = sk.desc;
    $('g3-lifelines-stat').textContent = `🛡️ 免责盾 ×${shieldsLeft} ｜ ✂️ 删错项 ×${fiftyLeft}`;

    // CENTER HUD & Event Strip
    $('g3-round-pill').textContent = `第 ${round} 回合 · 13×13 强 AI`;
    $('g3-turn-pill').textContent = gameOver ? '对局结束' : (myTurn ? (extraMoves > 0 ? '● 连拍回合（再落 1 子！）' : '● 轮到你落子') : '○ 阿蓝算杀中…');

    const evs = [];
    if (catTurns > 0) evs.push(`🐾 蓝猫压盘（剩 ${catTurns} 回合，用【🥫 猫条】可赶走）`);
    if (frozen.size > 0) evs.push(`🧊 ${frozen.size} 颗黑子被冰封（暂不计连五，用【📡 基站】可解冻）`);
    if (!evs.length) evs.push(`阿蓝蓄力 ${bossEnergy}/3，满格将放右侧明牌【${sk.icon} ${sk.name}】！`);
    $('g3-event-txt').textContent = evs.join(' ｜ ');
  }

  function onCardClick(idx) {
    if (!myTurn || gameOver) return;
    const c = hand[idx];
    if (c.cost > myEnergy) {
      $('g3-note').textContent = `能量不足（需要 ⚡${c.cost}）！答对一题立刻 +1 能量并抽新卡！`;
      return;
    }
    if (activeCardIdx === idx) {
      activeCardIdx = -1; moveFromIdx = -1;
      $('g3-note').textContent = '已取消出牌，点空位正常落子。';
      renderAll(); return;
    }

    if (c.mode === 'instant_undo') {
      if (history.length === 0) {
        $('g3-note').textContent = '还没下过棋呢，先落子再用【⏪ 时光悔棋】！';
        return;
      }
      myEnergy -= c.cost;
      hand.splice(idx, 1);
      cardsPlayed++;
      const prev = history.pop();
      board = prev.board;
      frozen = prev.frozen;
      catCenter = prev.catCenter;
      catTurns = prev.catTurns;
      bossEnergy = prev.bossEnergy;
      bossSkillIdx = prev.bossSkillIdx;
      lastMove = prev.lastMove;
      round = prev.round;
      SFX.undo(); shake(false);
      showCutIn('SR TIME REWIND', '⏪ 时光悔棋！', 'Pocket 4 倒带回放！撤回了刚刚一整轮！', '#0ea5e9');
      $('g3-boss-talk').textContent = '「喂！我刚算好的绝杀怎么倒带没了？！」';
      $('g3-note').textContent = '悔棋成功！趁现在重新走一手好棋！';
      renderAll(); return;
    }
    if (c.mode === 'instant_cat') {
      myEnergy -= c.cost; hand.splice(idx, 1); cardsPlayed++;
      catCenter = -1; catTurns = 0;
      const wIdx = [...Array(CELLS).keys()].find(i => board[i] === 2);
      if (wIdx !== undefined) board[wIdx] = 0;
      SFX.skill(); shake(true);
      showCutIn('SR COUNTER', '🥫 猫条诱惑！', '8.7kg 蓝猫跑去干饭，顺手震飞阿蓝 1 颗白子！', '#10b981');
      $('g3-boss-talk').textContent = '「猫主子叛变了！居然为一根猫条卖了我！」';
      renderAll(); return;
    }
    if (c.mode === 'instant_double') {
      myEnergy -= c.cost; hand.splice(idx, 1); cardsPlayed++;
      extraMoves += 1;
      SFX.skill();
      showCutIn('SSR SKILL', '🎬 双机位连拍！', '本回合可以连续落下 2 颗黑子！', '#a855f7');
      $('g3-note').textContent = '双机位生效！连续下两颗黑子打穿阿蓝！';
      renderAll(); return;
    }

    activeCardIdx = idx; moveFromIdx = -1;
    $('g3-note').textContent = c.mode === 'enemy'
      ? `已选【${c.name}】：点棋盘上高亮的任意一颗白色棋子！`
      : `已选【${c.name}】：先点一颗黑子（含冰封子），再点空位瞬移！`;
    renderAll();
  }

  function onCellClick(i) {
    if (!myTurn || gameOver) return;
    const blocked = catCells();

    if (activeCardIdx >= 0) {
      const c = hand[activeCardIdx];
      if (c.mode === 'enemy') {
        if (board[i] !== 2) return;
        myEnergy -= c.cost; hand.splice(activeCardIdx, 1); activeCardIdx = -1; cardsPlayed++;
        if (c.id === 'veto') {
          board[i] = 0; bossEnergy = 0;
          SFX.skill(); shake(true);
          showCutIn('SSR COUNTER', '🛑 3GPP 否决权！', '清空阿蓝全部蓄力条 + 拆掉他的关键白子！', '#ffce19');
          $('g3-boss-talk').textContent = '「蓄力条被你一键清零了……算你狠！」';
        } else if (c.id === 'hongzhong') {
          board[i] = 1; lastMove = i;
          SFX.gacha(); shake(true);
          showCutIn('UR COUNTER', '🀄 红中碰！', '强行把阿蓝的白子染黑，反客为主！', '#ec4899');
          $('g3-boss-talk').textContent = '「下五子棋你怎么还杠上开花啊？！」';
          const w = checkWin(1);
          if (w) { endMatch(true, w); return; }
        }
        renderAll(); return;
      }
      if (c.mode === 'move') {
        if (moveFromIdx < 0) {
          if (board[i] !== 1) return;
          moveFromIdx = i;
          $('g3-note').textContent = '已选黑子！现在点高亮空位完成基站切换并解冻！';
          renderAll(); return;
        } else {
          if (board[i] !== 0 || blocked.has(i)) return;
          myEnergy -= c.cost;
          board[moveFromIdx] = 0; frozen.delete(moveFromIdx);
          board[i] = 1; lastMove = i;
          hand.splice(activeCardIdx, 1); activeCardIdx = -1; moveFromIdx = -1; cardsPlayed++;
          SFX.skill();
          showCutIn('SR SKILL', '📡 切换基站！', '无缝切换 + 解除冰封！', '#38bdf8');
          const w = checkWin(1);
          if (w) { endMatch(true, w); return; }
          renderAll(); return;
        }
      }
    }

    if (board[i] !== 0 || blocked.has(i)) {
      if (blocked.has(i)) $('g3-note').textContent = '这 9 格被 8.7kg 蓝猫坐住了！抽一张【🥫 猫条诱惑】立刻驱走！';
      return;
    }

    if (extraMoves === 0) snapshot(); // Save state right before player commits turn so Undo reverts full turn!
    board[i] = 1; lastMove = i;
    SFX.place(true);
    const w = checkWin(1);
    if (w) { endMatch(true, w); return; }

    if (extraMoves > 0) {
      extraMoves--;
      $('g3-note').textContent = '🎬 双机位第二拍！再落 1 颗黑子！';
      renderAll(); return;
    }

    myTurn = false;
    renderAll();
    setTimeout(runBossTurn, 420);
  }

  function runBossTurn() {
    if (gameOver) return;
    if (catTurns > 0) { catTurns--; if (catTurns === 0) catCenter = -1; }
    for (const [k, v] of frozen.entries()) {
      if (v <= 1) frozen.delete(k); else frozen.set(k, v - 1);
    }

    // Relentless pressure: Boss charges +1 every 2 rounds!
    if (round % 2 === 0) bossEnergy = Math.min(3, bossEnergy + 1);

    if (bossEnergy >= 3) {
      bossEnergy = 0;
      const sk = BOSS_SKILLS[bossSkillIdx % BOSS_SKILLS.length];
      bossSkillIdx++;
      executeBossUltimate(sk);
      const bw = checkWin(2);
      if (bw) { endMatch(false, bw); return; }
    }

    const mv = pickStrongAiMove();
    if (mv >= 0) {
      board[mv] = 2; lastMove = mv;
      SFX.place(false);
    }
    const bw = checkWin(2);
    if (bw) { endMatch(false, bw); return; }

    round++;
    myTurn = true;
    quizUsedThisTurn = false;
    if (round % 2 === 1) myEnergy = Math.min(5, myEnergy + 1);
    renderAll();
  }

  function executeBossUltimate(sk) {
    SFX.bossUlt(); shake(true);
    showCutIn('BOSS ULTIMATE', `${sk.icon} ${sk.name}！`, sk.desc, '#ef4444');
    if (sk.id === 'double') {
      const m1 = pickStrongAiMove();
      if (m1 >= 0) { board[m1] = 2; lastMove = m1; }
      $('g3-boss-talk').textContent = '「需求加急！连下两颗白子，看你拿什么堵！」';
    } else if (sk.id === 'freeze') {
      for (let k = 0; k < 2; k++) {
        const tgt = findBestPlayerStone();
        if (tgt >= 0) frozen.set(tgt, 2);
      }
      $('g3-boss-talk').textContent = '「微信已读不回！冰封你 2 颗主力黑子，连五失效 2 回合！」';
    } else if (sk.id === 'cat') {
      const tgt = findBestPlayerStone();
      const cx = tgt >= 0 ? Math.max(1, Math.min(N - 2, gx(tgt))) : 6;
      const cy = tgt >= 0 ? Math.max(1, Math.min(N - 2, gy(tgt))) : 6;
      catCenter = at(cx, cy); catTurns = 2;
      if (tgt >= 0 && Math.abs(gx(tgt) - cx) <= 1 && Math.abs(gy(tgt) - cy) <= 1) board[tgt] = 0;
      $('g3-boss-talk').textContent = '「8.7kg 蓝猫压盘！压碎你 1 颗主力子并封锁红框 9 格！」';
    } else if (sk.id === 'convert') {
      const tgt = findBestPlayerStone();
      if (tgt >= 0) { board[tgt] = 2; lastMove = tgt; }
      $('g3-boss-talk').textContent = '「3GPP 提案策反！你的主力黑子现在归我了！」';
    }
  }

  // ===== QUIZ MODAL WITH EMBEDDED ANTI-PENALTY SHIELD & 50/50 LIFELINES! =====
  function openQuizDraw() {
    if (!myTurn || gameOver || quizUsedThisTurn) return;
    const dlg = $('g3-dlg');
    const q = QUIZZES[quizCursor % QUIZZES.length];
    quizCursor++;
    const opts = [...q.opts].sort(() => Math.random() - 0.5);
    let shieldArmed = false;
    let fiftyUsedHere = false;

    function renderModal() {
      dlg.innerHTML = `
        <div class="ng-dlg-kicker">⚡ 答题抽逆转神卡</div>
        <h3>答对抽 SSR/UR 神卡 +1 能量！</h3>
        <div class="g3-lifeline-bar">
          <button type="button" id="g3-ll-shield" class="g3-ll-btn ${shieldArmed ? 'armed' : ''}" ${shieldsLeft <= 0 && !shieldArmed ? 'disabled' : ''}>
            🛡️ ${shieldArmed ? '已开启免责盾（答错绝不给阿蓝充能！）' : `启用免责盾（剩 ${shieldsLeft} 次 · 答错不送能量）`}
          </button>
          <button type="button" id="g3-ll-50" class="g3-ll-btn" ${fiftyLeft <= 0 || fiftyUsedHere ? 'disabled' : ''}>
            ✂️ 删 1 个错项（剩 ${fiftyLeft}）
          </button>
        </div>
        <p style="font-size:12px;color:${shieldArmed ? '#047857' : '#b91c1c'};font-weight:700;margin:6px 0 8px">
          ${shieldArmed ? '✅ 已受【免责盾】保护：本题就算猜错，阿蓝也不会获得任何能量！' : '⚠️ 未开盾提醒：答错会直接给阿蓝 +2 格蓄力让他放大招！'}
        </p>
        <p class="ng-q-text">${q.q}</p>
        <div id="g3-q-opts">
          ${opts.map((o, i) => `<button type="button" class="ng-dlg-opt ${o._eliminated ? 'elim' : ''}" ${o._eliminated ? 'disabled' : ''} data-ok="${o.ok ? '1' : '0'}">${String.fromCharCode(65 + i)}. ${o.t}</button>`).join('')}
        </div>
        <button type="button" class="ng-dlg-opt ghost" id="g3-q-cancel">暂不抽卡，返回棋盘</button>
      `;

      $('g3-ll-shield').onclick = () => {
        if (shieldArmed || shieldsLeft <= 0) return;
        shieldsLeft--; shieldArmed = true;
        SFX.shield();
        renderModal();
      };
      $('g3-ll-50').onclick = () => {
        if (fiftyUsedHere || fiftyLeft <= 0) return;
        const wrong = opts.find(o => !o.ok && !o._eliminated);
        if (wrong) { wrong._eliminated = true; fiftyLeft--; fiftyUsedHere = true; SFX.skill(); renderModal(); }
      };
      $('g3-q-cancel').onclick = () => dlg.close();
      dlg.querySelectorAll('button[data-ok]').forEach(btn => {
        btn.onclick = () => {
          dlg.close();
          quizUsedThisTurn = true;
          if (btn.dataset.ok === '1') {
            myEnergy = Math.min(5, myEnergy + 1);
            const pool = catTurns > 0
              ? [CARDS.catnip, CARDS.catnip, CARDS.undo, CARDS.hongzhong]
              : (bossEnergy >= 2 ? [CARDS.veto, CARDS.undo, CARDS.hongzhong, CARDS.doubleplay] : Object.values(CARDS));
            const card = pool[Math.floor(Math.random() * pool.length)];
            if (hand.length >= 4) hand.shift();
            hand.push(card);
            showGachaReveal(card, q.fact);
          } else {
            if (shieldArmed) {
              SFX.shield();
              showCutIn('🛡️ 免责盾生效！', '答错免充能！', '成功挡住阿蓝充能！真相：' + q.fact, '#10b981');
              $('g3-note').textContent = `🛡️ 免责盾立功！没给阿蓝加能量！真相：${q.fact}`;
            } else {
              bossEnergy = Math.min(3, bossEnergy + 2);
              SFX.oops(); shake(true);
              showCutIn('⚠️ 答错送能量！', '阿蓝蓄力 +2！', '下次犹豫记得先点题目里的【🛡️ 免责盾】！', '#ef4444');
              $('g3-boss-talk').textContent = `「哈哈没开免责盾还答错啦！白嫖 +2 蓄力！真相：${q.fact}」`;
              $('g3-note').textContent = `⚠️ 答错给阿蓝 +2 能量！真相：${q.fact}`;
            }
            renderAll();
          }
        };
      });
    }

    renderModal();
    dlg.showModal();
  }

  function showGachaReveal(card, fact) {
    SFX.gacha();
    const ov = $('g3-gacha');
    ov.dataset.rarity = card.rar;
    $('g3-gacha-banner').textContent = `✨ 答对啦！${card.rar} 级逆转神卡出货！`;
    $('g3-gacha-card').style.setProperty('--gc-bg', card.bg);
    $('g3-gc-rar').textContent = card.rar;
    $('g3-gc-cost').textContent = `⚡ ${card.cost}`;
    $('g3-gc-icon').textContent = card.icon;
    $('g3-gc-name').textContent = card.name;
    $('g3-gc-desc').textContent = card.desc;
    $('g3-gc-lore').textContent = `阿蓝档案：${fact} —— ${card.lore}`;
    ov.hidden = false;
    $('g3-gacha-ok').onclick = () => {
      ov.hidden = true;
      $('g3-note').textContent = `抽到【${card.name}】且能量 +1！已在左侧手牌就位！`;
      renderAll();
    };
  }

  // Generate a downloadable PNG Victory Voucher!
  function buildVoucherPng() {
    const c = document.createElement('canvas');
    c.width = 960; c.height = 540;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 960, 540);
    bg.addColorStop(0, '#1e1309'); bg.addColorStop(0.5, '#3b2410'); bg.addColorStop(1, '#140c05');
    g.fillStyle = bg; g.fillRect(0, 0, 960, 540);
    g.strokeStyle = '#ffce19'; g.lineWidth = 6; g.strokeRect(24, 24, 912, 492);
    g.strokeStyle = 'rgba(255,206,25,0.35)'; g.lineWidth = 2; g.strokeRect(38, 38, 884, 464);

    g.fillStyle = '#ffce19'; g.font = '800 18px ui-monospace, monospace';
    g.fillText('ALAN’S ARCADE · OFFICIAL VICTORY VOUCHER', 64, 92);
    g.fillStyle = '#ffffff'; g.font = '900 44px sans-serif';
    g.fillText('🏆 击败认真模式阿蓝 · 认证凭证', 64, 162);
    g.fillStyle = '#fde68a'; g.font = '700 24px sans-serif';
    g.fillText('凭此卡找梁敬（阿蓝）线下兑换：手冲咖啡免排队一杯 ☕', 64, 224);

    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(64, 268, 832, 130);
    g.fillStyle = '#e5e7eb'; g.font = '600 22px sans-serif';
    g.fillText(`• 棋局规模：13×13 强 AI 双向大招对战`, 92, 314);
    g.fillText(`• 决胜战报：第 ${round} 回合逆转胜 ｜ 累计打出 ${cardsPlayed} 张逆转神卡`, 92, 356);
    g.fillStyle = '#94a3b8'; g.font = '600 17px ui-monospace, monospace';
    g.fillText(`ISSUED BY LIANGJING.ME  ·  ${new Date().toISOString().slice(0, 10)}`, 64, 468);
    return c.toDataURL('image/png');
  }

  function endMatch(playerWon, line) {
    gameOver = true; winLine = line;
    renderAll();
    if (playerWon) { stageWins++; saveWin(stageWins); SFX.win(); } else { SFX.oops(); }
    renderLadder();

    const dlg = $('g3-dlg');
    const voucherUrl = playerWon ? buildVoucherPng() : '';
    dlg.innerHTML = `
      <div class="ng-dlg-kicker">${playerWon ? '🏆 胜 利 · 逆风反杀强 AI！' : '💥 翻 车 · 被阿蓝算杀带走！'}</div>
      <h3>${playerWon ? '太强了！你赢下了认真模式阿蓝！' : '阿蓝靠双层算杀 + 大招赢下这盘！'}</h3>
      <p>${playerWon
        ? '在强 AI + 满格大招双重夹击下靠神卡反杀！已为你生成专属可保存纪念凭证：'
        : '是不是走几步就被阿蓝造出活三/双三逼死了？别老实下，早点点左侧【⚡ 答题抽卡】拿【⏪ 悔棋】【🛑 否决权】【🀄 红中碰】逆转！'}</p>
      ${playerWon ? `<img src="${voucherUrl}" alt="胜利凭证" style="width:100%;border-radius:12px;border:2px solid #ffce19;margin-bottom:12px"/>` : ''}
      ${playerWon ? `<a class="ng-dlg-opt primary" href="${voucherUrl}" download="alan-gomoku-voucher.png" style="text-decoration:none;display:block;text-align:center">📥 保存纪念凭证 (PNG)</a>` : ''}
      <button type="button" class="ng-dlg-opt ${playerWon ? 'ghost' : 'primary'}" id="g3-rematch">↻ 再战一局 13×13！</button>
    `;
    dlg.showModal();
    $('g3-rematch').onclick = () => { dlg.close(); startGame(); };
  }

  function startGame() {
    board.fill(0); frozen.clear(); history = [];
    catCenter = -1; catTurns = 0;
    round = 1; myTurn = true; gameOver = false; extraMoves = 0;
    myEnergy = 2; bossEnergy = 2; // High opening tension!
    shieldsLeft = 2; fiftyLeft = 1;
    activeCardIdx = -1; moveFromIdx = -1; lastMove = -1; winLine = [];
    quizUsedThisTurn = false; cardsPlayed = 0;
    hand = [CARDS.undo, CARDS.handover]; // Start with Undo + Handover so player immediately feels the card power!
    $('g3-boss-talk').textContent = '「这次我可是双层算杀强 AI，而且开局已蓄力 2/3——走几步你就会忍不住点左侧答题抽卡的！」';
    $('g3-note').textContent = '点空位落子；手牌已备好【⏪ 时光悔棋】和【📡 切换基站】，随时点左侧答题抽更猛神卡！';
    renderAll();
  }

  $('g3-quiz-btn').onclick = openQuizDraw;
  $('g3-restart-btn').onclick = startGame;
  $('g3-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    $('g3-sfx-btn').classList.toggle('is-on', sfxOn);
    $('g3-sfx-btn').textContent = sfxOn ? '🔊 音效开' : '🔇 静音';
  };
  $('g3-rule-btn').onclick = () => {
    const dlg = $('g3-dlg');
    dlg.innerHTML = `
      <div class="ng-dlg-kicker">📖 13×13 正常五子棋 V3 · 玩法说明</div>
      <h3>为什么一定要用「答题抽卡」？</h3>
      <p>1️⃣ <strong>左你 · 中盘 · 右阿蓝</strong>：左侧是你的能量与手牌（含 ⏪ 时光悔棋）；右侧明牌展示阿蓝即将释放的 Boss 大招。</p>
      <p>2️⃣ <strong>强 AI 压迫感</strong>：阿蓝升级为双层算杀 AI，会主动造活三/双三，且满 3 格必放狠招（连下两子/冰封主力/8.7kg 蓝猫压碎黑子/策反染白）。</p>
      <p>3️⃣ <strong>答题自带锦囊</strong>：点左侧【⚡ 答题抽卡】时，弹窗内直接自带 <strong>🛡️ 免责盾（每局 2 次，答错不给阿蓝充能）</strong> 与 <strong>✂️ 删错项（1 次）</strong>！</p>
      <button type="button" class="ng-dlg-opt primary" id="g3-r-ok">懂了，开战！</button>
    `;
    dlg.showModal();
    $('g3-r-ok').onclick = () => dlg.close();
  };

  renderLadder();
  startGame();
})();
