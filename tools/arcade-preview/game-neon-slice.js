(() => {
  const host = document.getElementById('panel-neon-slice');
  if (!host) return;

  const LS_KEY = 'lj_arcade_neon_slice_v1';
  const tr = (zh, en) => (window.__lj && window.__lj.english ? en : zh);

  const TIERS = [
    { id: 'UR', cls: 't-ur', minScore: 1500, titleZh: 'UR · 灵魂切手·真·阿蓝知己', titleEn: 'UR · Soul Slicer', subZh: '≥1500 分 · 一眼看穿全部刻板印象', subEn: '≥1500 pts · Zero stereotypes left' },
    { id: 'SSR', cls: 't-ssr', minScore: 950, titleZh: 'SSR · 霓虹街头读心术', titleEn: 'SSR · Street Mind-Reader', subZh: '≥950 分 · 涂鸦墙已炸满全场', subEn: '≥950 pts · Wall painted neon' },
    { id: 'SR', cls: 't-sr', minScore: 500, titleZh: 'SR · 避坑大师（不信秒回）', titleEn: 'SR · Stereotype Dodger', subZh: '≥500 分 · 成功躲过格子衫陷阱', subEn: '≥500 pts · Dodged the traps' },
    { id: 'R', cls: 't-r', minScore: 0, titleZh: 'R · 刻板印象受害者', titleEn: 'R · Stereotype Rookie', subZh: '参与即得 · 再划一刀认识阿蓝', subEn: 'Rookie · Slice again!' },
  ];

  // True Alan tags (SLICE for colorful graffiti splatter + points!)
  const TRUE_TAGS = [
    { txt: '70% INFP', color: '#00f5d4', sub: '内心戏超足' },
    { txt: '四川麻将 9 级', color: '#ff2a85', sub: '牌桌狠人' },
    { txt: '92 城足迹', color: '#ffce19', sub: '护照盖满' },
    { txt: '8.7kg 蓝猫奴', color: '#a3e635', sub: '猫压棋盘' },
    { txt: '当过扑克荷官', color: '#c084fc', sub: '反差兼职' },
    { txt: '无人机挂树 4 次', color: '#ff6b00', sub: '雅典/泉州名场面' },
    { txt: '3GPP 200+ 文稿', color: '#38bdf8', sub: '十年 5G/6G' },
    { txt: '45km 公益走完', color: '#f43f5e', sub: '铁脚板' },
    { txt: 'Pocket3/4 狂魔', color: '#facc15', sub: '30岁开始记生活' },
    { txt: '辩论队出身', color: '#34d399', sub: '英文开会继续辩' },
    { txt: '一期一会', color: '#fb7185', sub: '彼此照亮' },
    { txt: '爱乐之城粉', color: '#818cf8', sub: '格里菲斯天文台' },
  ];

  // Fake stereotypes (DON'T SLICE — funny Alan rebuttal + screen shake!)
  const TRAP_TAGS = [
    { txt: '微信 3 秒必回', roast: '哈哈醒醒！我上周的消息今天还在草稿箱里！' },
    { txt: '天天穿格子衫', roast: '刻板印象警告！出差拍大片怎么能穿格子衫！' },
    { txt: '无人机零炸机', roast: '广州湖底和雅典树梢表示强烈抗议！' },
    { txt: '纯 E 人社交悍匪', roast: '70% INFP！聚会两小时需要回家充三天电！' },
    { txt: '纯写代码不出门', roast: '一年飞 6 次国际会+92 座城，行李箱焊手里了！' },
  ];

  const FEVER_QUIZ = [
    {
      q: '⚡ 黄金喷漆狂热二选一：阿蓝 30 岁之后最大的变化是？',
      a: { txt: 'A. 从不爱拍照 → 疯狂留存亲友视频记忆', ok: true },
      b: { txt: 'B. 彻底戒掉所有游戏和旅行', ok: false },
    },
    {
      q: '⚡ 黄金喷漆狂热二选一：阿蓝对“智力竞技”最新的感悟是？',
      a: { txt: 'A. 朋友大过游戏，创造游戏比赢更有价值', ok: true },
      b: { txt: 'B. 必须每把牌都算到小数点后四位', ok: false },
    },
    {
      q: '⚡ 黄金喷漆狂热二选一：阿蓝抖音播放最高（25.66 万）的视频拍了啥？',
      a: { txt: 'A. 把中国无人机交给荷兰小孩拍小镇', ok: true },
      b: { txt: 'B. 如何在工位泡出完美速溶咖啡', ok: false },
    },
  ];

  // Web Audio Synth (Blade swoosh + Neon Spray Pop + Pitch-up Combo + Buzzer!)
  let sfxOn = true;
  let actx = null;
  function getCtx() {
    if (!sfxOn) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch { return null; }
  }
  const PENT = [330, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  function playSliceHit(combo) {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    const freq = PENT[Math.min(combo, PENT.length - 1)];
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, now);
    o.frequency.exponentialRampToValueAtTime(freq * 1.4, now + 0.09);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    o.connect(g).connect(c.destination);
    o.start(now); o.stop(now + 0.17);
  }
  function playTrapBuzz() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(160, now);
    o.frequency.linearRampToValueAtTime(85, now + 0.25);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    o.connect(g).connect(c.destination);
    o.start(now); o.stop(now + 0.28);
  }
  function playFeverFanfare() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(f, now + i * 0.05);
      g.gain.setValueAtTime(0.07, now + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.28);
      o.connect(g).connect(c.destination);
      o.start(now + i * 0.05); o.stop(now + i * 0.05 + 0.3);
    });
  }

  function loadRec() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
  }
  function saveRec(score, maxCombo) {
    const r = loadRec();
    r.plays = (r.plays || 0) + 1;
    r.bestScore = Math.max(r.bestScore || 0, score);
    r.maxCombo = Math.max(r.maxCombo || 0, maxCombo);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
    return r;
  }

  host.innerHTML = `
    <div class="ns-root">
      <div class="ng-board-ribbon ns-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot" style="background:#00f5d4;box-shadow:0 0 0 4px rgba(0,245,212,.22)"></span>
            <strong data-zh="段位排行榜 · 霓虹街头切手榜" data-en="Neon Street Leaderboard">段位排行榜 · 霓虹街头切手榜</strong>
            <small id="ns-my-stats">本机最高：尚未开切</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="ns-sfx-btn" class="ng-mini-btn is-on">🔊 音效开</button>
            <button type="button" id="ns-restart-btn" class="ng-mini-btn">↻ 重开一局</button>
          </div>
        </div>
        <div id="ns-ladder" class="ng-ladder"></div>
      </div>

      <div id="ns-shell" class="ns-stage-shell">
        <div class="ns-hud">
          <div class="ns-score-box">
            <small>SCORE</small>
            <strong id="ns-score-lbl">0</strong>
            <span id="ns-combo-pill" class="ns-combo-pill" hidden>COMBO ×2</span>
          </div>
          <div class="ns-hearts" id="ns-hearts">❤️❤️❤️</div>
          <div class="ns-timer" id="ns-timer-lbl">40.0s</div>
        </div>

        <div class="ns-canvas-wrap" id="ns-canvas-wrap">
          <canvas id="ns-canvas" class="ns-canvas"></canvas>

          <div id="ns-start-cover" class="ns-cover">
            <div class="st-cover-badge" style="background:#00f5d4;color:#08121f">方案 2 · JET SET RADIO × 水果忍者</div>
            <h2>一刀切碎刻板印象！<br/>把暗巷喷成霓虹涂鸦墙</h2>
            <p>📱 <strong>手指滑动（或轻点）</strong>劈开飞来的<strong>霓虹真实标签</strong>，每一刀都会在暗巷墙面留下永久彩色涂鸦！<br/>🚫 <strong>别切红底误解标签</strong>（如「微信秒回」） · 🌟 切爆<strong>黄金喷漆罐</strong>触发 5 秒狂热彩弹雨！</p>
            <button type="button" id="ns-start-btn" class="ns-big-go">⚡ 拔出霓虹喷刀 · 开始快切！</button>
          </div>

          <div id="ns-fever-quiz" class="ns-overlay-card" hidden>
            <div class="st-q-kicker" style="color:#ffce19">🌟 黄金喷漆触发！答对开启 5 秒 FEVER 狂欢雨！</div>
            <h3 id="ns-fq-title"></h3>
            <div id="ns-fq-opts" class="st-q-opts"></div>
          </div>

          <div id="ns-roast-banner" class="ns-roast-banner" hidden></div>

          <div id="ns-result-modal" class="ns-overlay-card" hidden>
            <div class="st-q-kicker" id="ns-res-tier" style="color:#00f5d4">SSR · 霓虹街头读心术</div>
            <h3 id="ns-res-head">最终得分 1280！</h3>
            <p id="ns-res-desc"></p>
            <div class="st-res-stats ns-dark-stats">
              <div><b id="ns-rs-score">0</b><span>总得分</span></div>
              <div><b id="ns-rs-combo">0</b><span>最高连击</span></div>
              <div><b id="ns-rs-sliced">0</b><span>真实标签</span></div>
            </div>
            <button type="button" id="ns-again-btn" class="ns-big-go">⚡ 再划一墙霓虹涂鸦！</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('ns-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('ns-canvas-wrap');
  const shell = document.getElementById('ns-shell');

  // Persistent graffiti mural baked onto alley brick wall
  const wallCanvas = document.createElement('canvas');
  const wctx = wallCanvas.getContext('2d');

  let W = 800, H = 480, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let state = 'idle'; // idle | playing | feverQuiz | done
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let slicedTrue = 0;
  let hearts = 3;
  let timeLeft = 40.0;
  let feverTimer = 0;
  let spawnCd = 0.4;
  let goldCd = 9.5;
  let quizCursor = 0;
  let hitStop = 0;
  let lastTs = 0;
  let rafId = null;

  let items = [];
  let halves = [];
  let sparks = [];
  let pops = [];
  let trail = [];
  let pointerDown = false;

  function renderLadder() {
    const rec = loadRec();
    const best = rec.bestScore || 0;
    const bestTier = rec.plays ? TIERS.find(t => best >= t.minScore)?.id : null;
    document.getElementById('ns-my-stats').textContent = rec.plays
      ? `本机最高 ${best} 分 · 最高连击 ×${rec.maxCombo || 0}`
      : '本机最高：尚未开切（冲 1500 分拿 UR！）';
    document.getElementById('ns-ladder').innerHTML = TIERS.map(t => `
      <div class="ng-tier ${t.cls} ${bestTier === t.id ? 'is-me' : ''}">
        <div class="ng-tier-top">
          <span class="ng-tier-code">${t.id}</span>
          ${bestTier === t.id ? '<span class="ng-me-pin">★ 你的最高</span>' : ''}
        </div>
        <strong>${tr(t.titleZh, t.titleEn)}</strong>
        <small>${tr(t.subZh, t.subEn)}</small>
      </div>
    `).join('');
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(400, Math.round(window.innerWidth < 600 ? Math.min(rect.width * 1.18, 490) : Math.min(rect.width * 0.56, 480)));
    canvas.style.width = '100%';
    canvas.style.height = H + 'px';
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const prev = document.createElement('canvas');
    prev.width = wallCanvas.width || W;
    prev.height = wallCanvas.height || H;
    if (wallCanvas.width > 0) prev.getContext('2d').drawImage(wallCanvas, 0, 0);
    wallCanvas.width = Math.round(W * DPR);
    wallCanvas.height = Math.round(H * DPR);
    wctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (state !== 'idle' && prev.width > 0) wctx.drawImage(prev, 0, 0, W, H);
  }

  function paintWallGraffiti(x, y, color, label) {
    wctx.save();
    // Translucent neon glow splat on the brick wall
    const grad = wctx.createRadialGradient(x, y, 4, x, y, 56);
    grad.addColorStop(0, color + 'bb');
    grad.addColorStop(0.55, color + '55');
    grad.addColorStop(1, color + '00');
    wctx.fillStyle = grad;
    wctx.beginPath();
    wctx.arc(x, y, 56, 0, Math.PI * 2);
    wctx.fill();

    // Organic splatters
    wctx.fillStyle = color + '99';
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = 14 + Math.random() * 38;
      wctx.beginPath();
      wctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 3 + Math.random() * 8, 0, Math.PI * 2);
      wctx.fill();
    }
    // Tilted street tag stamp
    wctx.translate(x, y);
    wctx.rotate((Math.random() - 0.5) * 0.45);
    wctx.font = '900 13px sans-serif';
    wctx.textAlign = 'center';
    wctx.fillStyle = 'rgba(255,255,255,0.42)';
    wctx.fillText(label, 0, 4);
    wctx.restore();
  }

  function showRoast(html, isGood = false) {
    const b = document.getElementById('ns-roast-banner');
    b.innerHTML = html;
    b.classList.toggle('good', isGood);
    b.hidden = false;
    clearTimeout(b._t);
    b._t = setTimeout(() => { b.hidden = true; }, 2200);
  }

  function triggerShake(hard = false) {
    shell.classList.remove('ng-shake', 'ng-shake-hard');
    void shell.offsetWidth;
    shell.classList.add(hard ? 'ng-shake-hard' : 'ng-shake');
  }

  function updateHud() {
    document.getElementById('ns-score-lbl').textContent = String(score);
    document.getElementById('ns-hearts').textContent = '❤️'.repeat(Math.max(0, hearts)) + '🖤'.repeat(Math.max(0, 3 - hearts));
    const cp = document.getElementById('ns-combo-pill');
    if (combo >= 2) {
      cp.hidden = false;
      cp.textContent = feverTimer > 0 ? `🔥 FEVER ×${combo}` : `COMBO ×${combo}`;
    } else {
      cp.hidden = true;
    }
  }

  function spawnItem(kindOverride = null) {
    const isFever = feverTimer > 0;
    const kind = kindOverride || (isFever ? 'true' : (Math.random() < 0.27 ? 'trap' : 'true'));
    const padX = 72;
    const x = padX + Math.random() * Math.max(40, W - padX * 2);
    const y = H + 34;
    const targetX = W * (0.2 + Math.random() * 0.6);
    const vx = (targetX - x) * (0.55 + Math.random() * 0.35);
    const peak = H * (0.58 + Math.random() * 0.28);
    const g = 560;
    const vy = -Math.sqrt(2 * g * peak);

    if (kind === 'gold') {
      items.push({
        kind: 'gold', x, y, vx: vx * 0.75, vy: vy * 0.95, g: g * 0.85,
        rot: 0, vrot: 1.4, w: 126, h: 48, color: '#ffce19',
        txt: '🌟 黄金喷漆罐', sub: '切爆触发狂热!', sliced: false,
      });
    } else if (kind === 'trap') {
      const t = TRAP_TAGS[Math.floor(Math.random() * TRAP_TAGS.length)];
      items.push({
        kind: 'trap', x, y, vx, vy, g, rot: (Math.random() - 0.5) * 0.25, vrot: (Math.random() - 0.5) * 1.1,
        w: 138, h: 46, color: '#ef4444', txt: '🚫 ' + t.txt, roast: t.roast, sliced: false,
      });
    } else {
      const t = TRUE_TAGS[Math.floor(Math.random() * TRUE_TAGS.length)];
      items.push({
        kind: 'true', x, y, vx, vy, g, rot: (Math.random() - 0.5) * 0.28, vrot: (Math.random() - 0.5) * 1.2,
        w: 134, h: 46, color: t.color, txt: t.txt, sub: t.sub, sliced: false,
      });
    }
  }

  function sliceItem(it) {
    if (it.sliced) return;
    it.sliced = true;

    if (it.kind === 'gold') {
      playFeverFanfare();
      triggerShake(true);
      openFeverQuiz();
      return;
    }

    if (it.kind === 'trap') {
      playTrapBuzz();
      triggerShake(true);
      combo = 0;
      hearts--;
      updateHud();
      showRoast(`💥 <strong>别切刻板印象！</strong> ${it.roast}`, false);
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 190;
        sparks.push({ x: it.x, y: it.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 4, color: '#ef4444', life: 0.45, maxLife: 0.45 });
      }
      pops.push({ x: it.x, y: it.y, text: '社死 -1❤️', color: '#ff5c5c', life: 0.9, maxLife: 0.9 });
      if (hearts <= 0) finishMatch();
      return;
    }

    // TRUE TAG SLICED!!
    combo++;
    maxCombo = Math.max(maxCombo, combo);
    slicedTrue++;
    const mult = feverTimer > 0 ? 2 : 1;
    const pts = (50 + Math.min(combo, 10) * 15) * mult;
    score += pts;
    hitStop = 0.028;
    playSliceHit(combo);
    paintWallGraffiti(it.x, it.y, it.color, it.txt);
    updateHud();

    // Split into 2 tumbling halves
    [-1, 1].forEach(side => {
      halves.push({
        x: it.x + side * 12, y: it.y,
        vx: it.vx + side * (95 + Math.random() * 60),
        vy: it.vy * 0.4 - 90,
        rot: it.rot, vrot: side * 5.2,
        w: it.w * 0.55, h: it.h, color: it.color, txt: side < 0 ? it.txt.slice(0, Math.ceil(it.txt.length / 2)) : it.txt.slice(Math.ceil(it.txt.length / 2)),
        life: 0.72, maxLife: 0.72,
      });
    });

    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 240;
      sparks.push({ x: it.x, y: it.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, r: 3 + Math.random() * 5, color: it.color, life: 0.5, maxLife: 0.5 });
    }
    pops.push({
      x: it.x, y: it.y - 12,
      text: `+${pts}${combo >= 3 ? ` 🔥×${combo}` : ''}`,
      color: it.color, life: 0.85, maxLife: 0.85,
    });
  }

  function openFeverQuiz() {
    state = 'feverQuiz';
    const q = FEVER_QUIZ[quizCursor % FEVER_QUIZ.length];
    quizCursor++;
    document.getElementById('ns-fq-title').textContent = q.q;
    const box = document.getElementById('ns-fq-opts');
    const opts = Math.random() > 0.5 ? [q.a, q.b] : [q.b, q.a];
    box.innerHTML = opts.map(o => `<button type="button" class="st-q-btn ns-q-btn" data-ok="${o.ok ? '1' : '0'}">${o.txt}</button>`).join('');
    document.getElementById('ns-fever-quiz').hidden = false;

    box.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        document.getElementById('ns-fever-quiz').hidden = true;
        state = 'playing';
        lastTs = performance.now();
        if (btn.dataset.ok === '1') {
          feverTimer = 5.5;
          score += 220;
          playFeverFanfare();
          triggerShake(true);
          showRoast('🌈 <strong>答对了！5.5 秒 FEVER 霓虹狂欢雨开启 · 得分翻倍！</strong>', true);
          for (let k = 0; k < 4; k++) spawnItem('true');
        } else {
          showRoast('😂 <strong>差一点！没触发狂欢，但送你一罐荧光喷漆继续切！</strong>', false);
          score += 60;
        }
        updateHud();
      };
    });
  }

  function checkHitPoint(x, y, radius = 26) {
    items.forEach(it => {
      if (it.sliced) return;
      if (Math.abs(x - it.x) < it.w * 0.52 + radius && Math.abs(y - it.y) < it.h * 0.55 + radius) {
        sliceItem(it);
      }
    });
  }

  function startMatch() {
    resize();
    wctx.clearRect(0, 0, W, H);
    items = []; halves = []; sparks = []; pops = []; trail = [];
    score = 0; combo = 0; maxCombo = 0; slicedTrue = 0; hearts = 3;
    timeLeft = 40.0; feverTimer = 0; spawnCd = 0.25; goldCd = 9.0;
    state = 'playing';
    document.getElementById('ns-start-cover').hidden = true;
    document.getElementById('ns-fever-quiz').hidden = true;
    document.getElementById('ns-result-modal').hidden = true;
    updateHud();
    spawnItem('true');
    setTimeout(() => { if (state === 'playing') spawnItem('true'); }, 220);
    lastTs = performance.now();
    if (!rafId) loop(lastTs);
  }

  function finishMatch() {
    state = 'done';
    playFeverFanfare();
    saveRec(score, maxCombo);
    renderLadder();
    const tier = TIERS.find(t => score >= t.minScore) || TIERS[TIERS.length - 1];
    document.getElementById('ns-res-tier').textContent = tr(tier.titleZh, tier.titleEn);
    document.getElementById('ns-res-head').textContent = `霓虹涂鸦完工 · ${score} 分！`;
    document.getElementById('ns-res-desc').textContent =
      hearts <= 0
        ? '哈哈哈你切中了太多刻板印象！阿蓝发来抗议：我真不天天穿格子衫，微信也是真回得慢！'
        : score >= 1500
          ? '太丝滑了！整面暗巷涂鸦墙全是你的神级连击杰作，你已经把阿蓝看穿了！'
          : '暗巷已经被你的霓虹刀光点亮！下次盯紧黄金喷漆罐，答对开启双倍 FEVER 雨轻松破 1500！';
    document.getElementById('ns-rs-score').textContent = String(score);
    document.getElementById('ns-rs-combo').textContent = '×' + maxCombo;
    document.getElementById('ns-rs-sliced').textContent = String(slicedTrue);
    document.getElementById('ns-result-modal').hidden = false;
  }

  function drawRoundedCard(x, y, w, h, r, bg, border, txt, sub, rot, isGold = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    if (isGold) {
      ctx.shadowColor = '#ffce19';
      ctx.shadowBlur = 22;
    } else {
      ctx.shadowColor = bg;
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, r);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = isGold || bg === '#ffce19' || bg === '#00f5d4' || bg === '#a3e635' || bg === '#facc15' ? '#0f172a' : '#fff';
    ctx.font = '900 14.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, sub ? -5 : 1);
    if (sub) {
      ctx.font = '700 10.5px sans-serif';
      ctx.globalAlpha = 0.82;
      ctx.fillText(sub, 0, 12);
    }
    ctx.restore();
  }

  function drawScene(dt) {
    // 1. Midnight Alley Brick Wall
    ctx.fillStyle = feverTimer > 0 ? '#18102c' : '#0f1320';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = feverTimer > 0 ? 'rgba(255,42,133,0.16)' : 'rgba(148,163,184,0.08)';
    ctx.lineWidth = 1;
    const bh = 26, bw = 54;
    ctx.beginPath();
    for (let row = 0; row * bh < H; row++) {
      const y = row * bh;
      ctx.moveTo(0, y); ctx.lineTo(W, y);
      const offset = (row % 2) * (bw / 2);
      for (let x = offset; x < W; x += bw) { ctx.moveTo(x, y); ctx.lineTo(x, y + bh); }
    }
    ctx.stroke();
    ctx.save();
    ctx.font = '900 32px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillText('ALAN ALLEY // SLICE THE TRUTH', W / 2, H * 0.52);
    ctx.restore();

    // 2. Permanent Wall Graffiti built up by player's slices!
    ctx.drawImage(wallCanvas, 0, 0, W, H);

    // 3. Fever Rim Pulse
    if (feverTimer > 0) {
      ctx.save();
      ctx.strokeStyle = `hsla(${(performance.now() * 0.4) % 360}, 95%, 60%, 0.75)`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, W - 8, H - 8);
      ctx.restore();
    }

    // 4. Flying Tags
    items.forEach(it => {
      if (state === 'playing') {
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.vy += it.g * dt;
        it.rot += it.vrot * dt;
      }
      if (!it.sliced) {
        drawRoundedCard(it.x, it.y, it.w, it.h, 12, it.color, it.kind === 'trap' ? '#fff' : '#0b0f19', it.txt, it.sub, it.rot, it.kind === 'gold');
      }
    });
    items = items.filter(it => !it.sliced && it.y < H + 90);

    // 5. Tumbling Sliced Halves
    halves.forEach(h => {
      h.life -= dt;
      h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 680 * dt; h.rot += h.vrot * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, h.life / h.maxLife);
      drawRoundedCard(h.x, h.y, h.w, h.h, 10, h.color, '#fff', h.txt, '', h.rot, false);
      ctx.restore();
    });
    halves = halves.filter(h => h.life > 0);

    // 6. Neon Sparks
    sparks.forEach(s => {
      s.life -= dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 380 * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    sparks = sparks.filter(s => s.life > 0);

    // 7. Blazing Neon Blade Ribbon Trail!
    trail.forEach(t => { t.life -= dt; });
    trail = trail.filter(t => t.life > 0);
    if (trail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        const ratio = b.life / 0.2;
        ctx.strokeStyle = feverTimer > 0 ? '#ffce19' : '#00f5d4';
        ctx.shadowColor = '#ff2a85';
        ctx.shadowBlur = 14;
        ctx.lineWidth = Math.max(2, 13 * ratio);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.shadowBlur = 0;
        ctx.lineWidth = Math.max(1, 5 * ratio);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 8. Pop Score Floats
    pops.forEach(p => {
      p.life -= dt;
      p.y -= 48 * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.font = '900 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });
    pops = pops.filter(p => p.life > 0);
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    let dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;

    if (hitStop > 0) {
      hitStop -= dt;
      dt *= 0.15;
    }

    if (state === 'playing') {
      timeLeft = Math.max(0, timeLeft - dt);
      document.getElementById('ns-timer-lbl').textContent = timeLeft.toFixed(1) + 's';
      if (feverTimer > 0) {
        feverTimer = Math.max(0, feverTimer - dt);
        if (feverTimer === 0) updateHud();
      }
      spawnCd -= dt;
      if (spawnCd <= 0) {
        spawnCd = feverTimer > 0 ? 0.34 : Math.max(0.52, 0.95 - (40 - timeLeft) * 0.01);
        spawnItem();
        if (feverTimer > 0 || Math.random() < 0.32) spawnItem();
      }
      goldCd -= dt;
      if (goldCd <= 0) {
        goldCd = 11.5;
        spawnItem('gold');
      }
      if (timeLeft <= 0) finishMatch();
    }

    drawScene(dt);
    rafId = requestAnimationFrame(loop);
  }

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  canvas.addEventListener('pointerdown', e => {
    if (state !== 'playing') return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    const pt = getPt(e);
    trail.push({ ...pt, life: 0.2 });
    checkHitPoint(pt.x, pt.y, 28);
  });
  canvas.addEventListener('pointermove', e => {
    if (state !== 'playing') return;
    if (!pointerDown && e.pointerType !== 'mouse') return;
    const pt = getPt(e);
    if (pointerDown) {
      trail.push({ ...pt, life: 0.2 });
      checkHitPoint(pt.x, pt.y, 22);
    }
  });
  const endPtr = () => { pointerDown = false; };
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);

  document.getElementById('ns-start-btn').onclick = startMatch;
  document.getElementById('ns-again-btn').onclick = startMatch;
  document.getElementById('ns-restart-btn').onclick = startMatch;
  document.getElementById('ns-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('ns-sfx-btn');
    b.classList.toggle('is-on', sfxOn);
    b.textContent = sfxOn ? '🔊 音效开' : '🔇 静音';
  };

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'neon-slice') {
      resize();
      renderLadder();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderLadder();
  resize();
})();
