(() => {
  const host = document.getElementById('panel-neon-slice');
  if (!host) return;

  const LS_KEY = 'lj_arcade_neon_slice_v2';
  const tr = (zh, en) => (window.__lj && window.__lj.english ? en : zh);

  const TIERS = [
    { id: 'UR', cls: 't-ur', minHits: 6, titleZh: 'UR · 霓虹壁画大师·阿蓝知己', titleEn: 'UR · Mural Master', subZh: '6/6 全切对 · 整面涂鸦墙完美解锁', subEn: '6/6 Correct · Complete Mural' },
    { id: 'SSR', cls: 't-ssr', minHits: 4, titleZh: 'SSR · 街头真相快刀手', titleEn: 'SSR · Truth Slicer', subZh: '4–5 题切对 · 精准避开刻板印象', subEn: '4–5 Correct' },
    { id: 'SR', cls: 't-sr', minHits: 2, titleZh: 'SR · 半熟街坊朋友', titleEn: 'SR · Alley Friend', subZh: '2–3 题切对 · 再切一轮全记住！', subEn: '2–3 Correct' },
    { id: 'R', cls: 't-r', minHits: 0, titleZh: 'R · 刻板印象受害者', titleEn: 'R · Rookie Slicer', subZh: '参与即得 · 看清大灯牌再挥刀', subEn: 'Read the neon signs and slice!' },
  ];

  // 6 Clear, Slow, Readable Question Rounds — slicing the RIGHT giant neon poster paints 1/6 of the street-art mural!
  const ROUNDS = [
    {
      q: '第 1 / 6 题：阿蓝在 3GPP 工程师之外，曾经干过最反差的兼职是？',
      muralTitle: '🃏 扑克荷官 & 麻将 9 级',
      muralColor: '#ff2a85',
      roast: '真事！毕业第一份兼职就在传奇扑克当裁判和发牌荷官，还是四川麻将业余 9 级！',
      opts: [
        { txt: '🃏 扑克荷官 & 裁判', ok: true, col: '#ff2a85' },
        { txt: '🎸 酒吧驻唱吉他手', ok: false, col: '#38bdf8' },
        { txt: '🧸 穿卡比服发传单', ok: false, col: '#a855f7' },
      ],
    },
    {
      q: '第 2 / 6 题：给阿蓝发微信，最符合现实的“朋友生存指南”是？',
      muralTitle: '💬 意念慢回 · 见面超真诚',
      muralColor: '#00f5d4',
      roast: '70% INFP 的老毛病：脑内已经回完 500 字，手上忘记按发送，但真有事绝不掉链子！',
      opts: [
        { txt: '⏳ 慢半拍靠意念回', ok: true, col: '#00f5d4' },
        { txt: '⚡ 3 秒必回秒读机', ok: false, col: '#f59e0b' },
        { txt: '🎙️ 每次发 60 秒语音', ok: false, col: '#ec4899' },
      ],
    },
    {
      q: '第 3 / 6 题：阿蓝买过 4 台大疆无人机，战绩最贴切的说法是？',
      muralTitle: '🚁 雅典挂树 · 广州落湖',
      muralColor: '#ffce19',
      roast: '广州进湖、泉州飞丢、雅典挂树、老家挂树——4 次名场面，但新疆航拍真的绝美！',
      opts: [
        { txt: '🌳 挂树进湖 4 连击', ok: true, col: '#ffce19' },
        { txt: '🏆 零炸机航拍教官', ok: false, col: '#22d3ee' },
        { txt: '📦 买来至今没拆封', ok: false, col: '#c084fc' },
      ],
    },
    {
      q: '第 4 / 6 题：阿蓝家里真正的话事人，压在棋盘上让人动弹不得的是？',
      muralTitle: '🐱 8.7kg 蓝猫大王',
      muralColor: '#a3e635',
      roast: '一只足足 8.7kg 的蓝猫主子！走路自带低音炮，一屁股能盖住 9 个格子！',
      opts: [
        { txt: '🐱 8.7kg 蓝猫主子', ok: true, col: '#a3e635' },
        { txt: '🐶 早上 5 点拆家柴犬', ok: false, col: '#fb923c' },
        { txt: '🦜 会背 3GPP 的鹦鹉', ok: false, col: '#f472b6' },
      ],
    },
    {
      q: '第 5 / 6 题：阿蓝抖音播放最高（25.66 万）的爆款视频拍了什么？',
      muralTitle: '🇳🇱 荷兰小孩拍中国无人机',
      muralColor: '#c084fc',
      roast: '把中国无人机交给荷兰小镇小孩操控，拍出了超治愈的奇遇短片！',
      opts: [
        { txt: '🇳🇱 荷兰小孩玩无人机', ok: true, col: '#c084fc' },
        { txt: '☕ 工位手冲咖啡教程', ok: false, col: '#34d399' },
        { txt: '💻 10 小时敲代码直播', ok: false, col: '#f43f5e' },
      ],
    },
    {
      q: '第 6 / 6 题：三十多岁后，阿蓝对“玩游戏与人生”最新的感悟是？',
      muralTitle: '✨ 创造快乐 · 一期一会',
      muralColor: '#ff6b00',
      roast: '朋友大过输赢，创造游戏比玩游戏更有价值——希望哪怕一期一会，我们也曾彼此照亮！',
      opts: [
        { txt: '✨ 创造快乐比赢重要', ok: true, col: '#ff6b00' },
        { txt: '🧮 每局必算赢率夺冠', ok: false, col: '#60a5fa' },
        { txt: '🚫 彻底戒掉所有游戏', ok: false, col: '#e879f9' },
      ],
    },
  ];

  let sfxOn = true, actx = null;
  function getCtx() {
    if (!sfxOn) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch { return null; }
  }
  const PENT = [330, 392, 440, 523.25, 587.33, 659.25, 783.99, 1046.5];
  function playGoodSlice(combo) {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    const f = PENT[Math.min(combo, PENT.length - 1)];
    [f, f * 1.25, f * 1.5].forEach((freq, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(freq, now + i * 0.04);
      g.gain.setValueAtTime(0.14, now + i * 0.04); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.28);
      o.connect(g).connect(c.destination); o.start(now + i * 0.04); o.stop(now + i * 0.04 + 0.3);
    });
  }
  function playWrongSlice() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(175, now); o.frequency.linearRampToValueAtTime(85, now + 0.28);
    g.gain.setValueAtTime(0.13, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    o.connect(g).connect(c.destination); o.start(now); o.stop(now + 0.32);
  }

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } }
  function saveRec(hits, score) {
    const r = loadRec();
    r.plays = (r.plays || 0) + 1;
    r.bestHits = Math.max(r.bestHits || 0, hits);
    r.bestScore = Math.max(r.bestScore || 0, score);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
    return r;
  }

  host.innerHTML = `
    <div class="ns-root">
      <div class="ng-board-ribbon ns-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot" style="background:#00f5d4;box-shadow:0 0 0 4px rgba(0,245,212,.22)"></span>
            <strong>段位排行榜 · 霓虹涂鸦快切 V2（慢速超大灯牌 · 一刀答题画壁画）</strong>
            <small id="ns-my-stats">每关先看题，再一刀劈开正确的超大灯牌，亲手画出 6 块霓虹涂鸦墙！</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="ns-sfx-btn" class="ng-mini-btn is-on">🔊 音效开</button>
            <button type="button" id="ns-restart-btn" class="ng-mini-btn">↻ 重画一面墙</button>
          </div>
        </div>
        <div id="ns-ladder" class="ng-ladder"></div>
      </div>

      <div id="ns-shell" class="ns-stage-shell">
        <div class="ns-question-bar" id="ns-question-bar">
          <span class="ns-q-pill" id="ns-q-pill">READY</span>
          <strong id="ns-q-text">点击下方按钮开始：看清上方题目，一刀劈开正确答案的超大霓虹灯牌！</strong>
        </div>

        <div class="ns-hud">
          <div class="ns-score-box">
            <small>壁画解锁</small>
            <strong id="ns-mural-lbl">0 / 6</strong>
            <span id="ns-combo-pill" class="ns-combo-pill" hidden>连对 ×2</span>
          </div>
          <div class="ns-score-box">
            <small>SCORE</small>
            <strong id="ns-score-lbl" style="color:#ffce19">0</strong>
          </div>
        </div>

        <div class="ns-canvas-wrap" id="ns-canvas-wrap">
          <canvas id="ns-canvas" class="ns-canvas"></canvas>

          <div id="ns-start-cover" class="ns-cover">
            <div class="st-cover-badge" style="background:#00f5d4;color:#08121f">方案 2 V2 · 超清晰慢速灯牌 · 必答涂鸦壁画</div>
            <h2>看清题目 · 一刀劈出真相！<br/>亲手炸出一整面霓虹涂鸦墙</h2>
            <p>👀 <strong>绝不再眼花</strong>：每关只有 3 块<strong>超大、慢速悬浮的霓虹灯牌</strong>，清清楚楚看懂每个字！<br/>⚡ <strong>滑屏（或轻点）劈开正确答案</strong>，当场炸裂喷满 1/6 块暗巷壁画；连对 2 题还送<strong>彩虹气球狂切奖励关</strong>！</p>
            <button type="button" id="ns-start-btn" class="ns-big-go">⚡ 拔出霓虹喷刀 · 挑战第 1 题！</button>
          </div>

          <div id="ns-roast-banner" class="ns-roast-banner" hidden></div>

          <div id="ns-result-modal" class="ns-overlay-card" hidden>
            <div class="st-q-kicker" id="ns-res-tier" style="color:#00f5d4">UR</div>
            <h3 id="ns-res-head">整面霓虹涂鸦墙完工！</h3>
            <p id="ns-res-desc"></p>
            <div class="st-res-stats ns-dark-stats">
              <div><b id="ns-rs-hits">0/6</b><span>真相壁画</span></div>
              <div><b id="ns-rs-score">0</b><span>涂鸦总分</span></div>
              <div><b id="ns-rs-combo">×0</b><span>最高连对</span></div>
            </div>
            <button type="button" id="ns-again-btn" class="ns-big-go">⚡ 再劈一面满分涂鸦墙！</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('ns-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('ns-canvas-wrap');
  const shell = document.getElementById('ns-shell');

  let W = 800, H = 480, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let state = 'idle'; // idle | question | feedback | bonus | done
  let roundIdx = 0;
  let score = 0;
  let hits = 0;
  let combo = 0;
  let maxCombo = 0;
  let muralPanels = []; // 6 permanent painted mural blocks!
  let signs = []; // Large slow-hovering neon answer signs
  let bonusBalloons = [];
  let bonusTime = 0;
  let halves = [];
  let sparks = [];
  let trail = [];
  let time = 0;
  let lastTs = 0;
  let rafId = null;
  let pointerDown = false;
  let pendingNextTimer = null;

  function renderLadder() {
    const rec = loadRec();
    const best = rec.bestHits ?? -1;
    const bestTier = rec.plays ? TIERS.find(t => best >= t.minHits)?.id : null;
    document.getElementById('ns-my-stats').textContent = rec.plays
      ? `本机最高 ${rec.bestHits}/6 真相壁画 · ${rec.bestScore} 分`
      : '每关先看题，再一刀劈开超大正确灯牌画满整墙！';
    document.getElementById('ns-ladder').innerHTML = TIERS.map(t => `
      <div class="ng-tier ${t.cls} ${bestTier === t.id ? 'is-me' : ''}">
        <div class="ng-tier-top"><span class="ng-tier-code">${t.id}</span>${bestTier === t.id ? '<span class="ng-me-pin">★ 你的最高</span>' : ''}</div>
        <strong>${tr(t.titleZh, t.titleEn)}</strong>
        <small>${tr(t.subZh, t.subEn)}</small>
      </div>
    `).join('');
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(400, Math.round(window.innerWidth < 600 ? Math.min(rect.width * 1.24, 490) : Math.min(rect.width * 0.56, 470)));
    canvas.style.width = '100%';
    canvas.style.height = H + 'px';
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function updateHud() {
    document.getElementById('ns-mural-lbl').textContent = `${hits} / 6`;
    document.getElementById('ns-score-lbl').textContent = String(score);
    const cp = document.getElementById('ns-combo-pill');
    cp.hidden = combo < 2;
    cp.textContent = `🔥 连对 ×${combo}`;
  }

  function triggerShake(hard = false) {
    shell.classList.remove('ng-shake', 'ng-shake-hard');
    void shell.offsetWidth;
    shell.classList.add(hard ? 'ng-shake-hard' : 'ng-shake');
  }

  function showRoast(html, isGood) {
    const b = document.getElementById('ns-roast-banner');
    b.innerHTML = html;
    b.classList.toggle('good', isGood);
    b.hidden = false;
  }
  function hideRoast() { document.getElementById('ns-roast-banner').hidden = true; }

  function spawnRound(idx) {
    clearTimeout(pendingNextTimer);
    hideRoast();
    if (idx >= ROUNDS.length) { finishMatch(); return; }
    roundIdx = idx;
    state = 'question';
    const r = ROUNDS[idx];
    document.getElementById('ns-q-pill').textContent = `Q${idx + 1} / 6`;
    document.getElementById('ns-q-text').textContent = r.q;

    // 3 LARGE, super-legible neon posters arranged cleanly with gentle slow hover!
    const opts = [...r.opts].sort(() => Math.random() - 0.5);
    const isNarrow = W < 520;
    const cardW = isNarrow ? Math.min(W - 36, 260) : Math.min(230, Math.floor((W - 60) / 3));
    const cardH = isNarrow ? 64 : 78;

    signs = opts.map((o, i) => {
      const tx = isNarrow ? W / 2 : (W / 6) * (1 + i * 2);
      const ty = isNarrow ? (H * 0.24 + i * (cardH + 26)) : (H * (0.44 + (i % 2 === 1 ? -0.10 : 0.08)));
      return {
        ...o,
        x: tx, y: H + 70 + i * 40,
        tx, ty, w: cardW, h: cardH,
        ph: i * 1.7,
        rot: (i - 1) * 0.04,
        sliced: false,
      };
    });
  }

  function startBonusRush() {
    state = 'bonus';
    bonusTime = 4.2;
    signs = [];
    hideRoast();
    document.getElementById('ns-q-pill').textContent = '🌈 BONUS';
    document.getElementById('ns-q-text').textContent = '连对奖励！4 秒疯狂滑屏切爆所有荧光彩漆气球！';
    const cols = ['#ff2a85', '#00f5d4', '#ffce19', '#a3e635', '#c084fc', '#ff6b00'];
    bonusBalloons = cols.map((c, i) => ({
      x: W * (0.14 + (i % 3) * 0.36) + (Math.random() - 0.5) * 30,
      y: H * (0.32 + Math.floor(i / 3) * 0.34),
      r: 34, color: c, ph: i, popped: false,
    }));
  }

  function sliceSign(sg) {
    if (state !== 'question' || sg.sliced) return;
    sg.sliced = true;
    state = 'feedback';
    const r = ROUNDS[roundIdx];

    // Split visual animation
    [-1, 1].forEach(side => {
      halves.push({
        x: sg.x + side * 14, y: sg.y, vx: side * 140, vy: -120, rot: sg.rot, vrot: side * 4.5,
        w: sg.w * 0.52, h: sg.h, color: sg.col, txt: sg.txt, life: 0.75, maxLife: 0.75,
      });
    });

    if (sg.ok) {
      hits++; combo++; maxCombo = Math.max(maxCombo, combo);
      const pts = 200 + combo * 50;
      score += pts;
      playGoodSlice(combo);
      triggerShake(true);
      muralPanels[roundIdx] = { title: r.muralTitle, color: r.muralColor, ok: true };
      for (let i = 0; i < 34; i++) {
        const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 260;
        sparks.push({ x: sg.x, y: sg.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, r: 4 + Math.random() * 6, color: r.muralColor, life: 0.65, maxLife: 0.65 });
      }
      showRoast(`💥 <strong>一刀命中！+${pts} 分 · 解锁壁画【${r.muralTitle}】</strong><br/>${r.roast}`, true);
    } else {
      combo = 0;
      playWrongSlice();
      triggerShake(true);
      muralPanels[roundIdx] = { title: '✗ ' + r.muralTitle, color: '#64748b', ok: false };
      for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 180;
        sparks.push({ x: sg.x, y: sg.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4, color: '#ef4444', life: 0.5, maxLife: 0.5 });
      }
      showRoast(`😂 <strong>切错啦！那是刻板印象！</strong><br/>真相：${r.roast}`, false);
    }
    updateHud();

    pendingNextTimer = setTimeout(() => {
      if (sg.ok && combo > 0 && combo % 2 === 0 && roundIdx < ROUNDS.length - 1) {
        startBonusRush();
      } else {
        spawnRound(roundIdx + 1);
      }
    }, 1900);
  }

  function sliceAt(x, y) {
    if (state === 'question') {
      signs.forEach(sg => {
        if (!sg.sliced && Math.abs(x - sg.x) <= sg.w * 0.54 && Math.abs(y - sg.y) <= sg.h * 0.56) {
          sliceSign(sg);
        }
      });
    } else if (state === 'bonus') {
      bonusBalloons.forEach(b => {
        if (!b.popped && Math.hypot(x - b.x, y - b.y) <= b.r + 16) {
          b.popped = true;
          score += 80;
          playGoodSlice(6);
          updateHud();
          for (let i = 0; i < 20; i++) {
            const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 220;
            sparks.push({ x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 5, color: b.color, life: 0.55, maxLife: 0.55 });
          }
        }
      });
      if (bonusBalloons.every(b => b.popped)) {
        bonusTime = 0.25;
      }
    }
  }

  function startMatch() {
    resize();
    score = 0; hits = 0; combo = 0; maxCombo = 0;
    muralPanels = Array(6).fill(null);
    signs = []; halves = []; sparks = []; trail = []; bonusBalloons = [];
    document.getElementById('ns-start-cover').hidden = true;
    document.getElementById('ns-result-modal').hidden = true;
    updateHud();
    spawnRound(0);
    lastTs = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function finishMatch() {
    state = 'done';
    hideRoast();
    playGoodSlice(7);
    saveRec(hits, score);
    renderLadder();
    const tier = TIERS.find(t => hits >= t.minHits) || TIERS[TIERS.length - 1];
    document.getElementById('ns-res-tier').textContent = tr(tier.titleZh, tier.titleEn);
    document.getElementById('ns-res-head').textContent = `6 块涂鸦墙完工 · 解锁 ${hits}/6 真相！`;
    document.getElementById('ns-res-desc').textContent =
      hits === 6
        ? '神级快刀！整面 6 宫格暗巷墙已经被你的满分真相涂鸦点亮，你简直是阿蓝肚子里的蛔虫！'
        : `你成功劈开了 ${hits} 块阿蓝真相涂鸦！现在所有梗都记清了，再来一把轻松 6/6 拿 UR！`;
    document.getElementById('ns-rs-hits').textContent = `${hits}/6`;
    document.getElementById('ns-rs-score').textContent = String(score);
    document.getElementById('ns-rs-combo').textContent = '×' + maxCombo;
    document.getElementById('ns-result-modal').hidden = false;
  }

  function drawScene(dt) {
    time += dt;
    // 1. Alley Brick Wall + 6-Grid Mural Slots (so player SEES the wall transform panel by panel!)
    ctx.fillStyle = state === 'bonus' ? '#191030' : '#0f1320';
    ctx.fillRect(0, 0, W, H);
    const cols = W < 500 ? 2 : 3, rows = W < 500 ? 3 : 2;
    const cw = W / cols, ch = H / rows;
    for (let i = 0; i < 6; i++) {
      const gx = (i % cols) * cw, gy = Math.floor(i / cols) * ch;
      const mp = muralPanels[i];
      ctx.save();
      ctx.strokeStyle = 'rgba(148,163,184,0.12)';
      ctx.strokeRect(gx + 4, gy + 4, cw - 8, ch - 8);
      if (mp) {
        const gr = ctx.createRadialGradient(gx + cw / 2, gy + ch / 2, 10, gx + cw / 2, gy + ch / 2, Math.max(cw, ch) * 0.65);
        gr.addColorStop(0, mp.color + (mp.ok ? '55' : '22'));
        gr.addColorStop(1, mp.color + '08');
        ctx.fillStyle = gr;
        ctx.fillRect(gx + 4, gy + 4, cw - 8, ch - 8);
        ctx.font = '900 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = mp.ok ? mp.color : 'rgba(148,163,184,0.5)';
        ctx.fillText(mp.title, gx + cw / 2, gy + ch / 2);
      } else {
        ctx.font = '700 12px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(148,163,184,0.16)';
        ctx.fillText(`WALL #0${i + 1}`, gx + cw / 2, gy + ch / 2);
      }
      ctx.restore();
    }

    // 2. Large Readable Floating Neon Answer Signs!
    signs.forEach(sg => {
      if (sg.sliced) return;
      sg.y += (sg.ty - sg.y) * Math.min(1, dt * 6.5);
      const bobY = sg.y + Math.sin(time * 2.6 + sg.ph) * 8;
      ctx.save();
      ctx.translate(sg.x, bobY);
      ctx.rotate(sg.rot + Math.sin(time * 1.8 + sg.ph) * 0.025);
      ctx.shadowColor = sg.col; ctx.shadowBlur = 18;
      ctx.fillStyle = '#141c2f';
      ctx.strokeStyle = sg.col;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-sg.w / 2, -sg.h / 2, sg.w, sg.h, 16); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;

      // Top neon tag strip
      ctx.fillStyle = sg.col;
      ctx.fillRect(-sg.w / 2 + 16, -sg.h / 2, sg.w - 32, 4);

      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${W < 500 ? 16 : 18}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(sg.txt, 0, -3);
      ctx.font = '700 11px sans-serif';
      ctx.fillStyle = sg.col;
      ctx.fillText('⚡ 滑过或轻点一刀劈开', 0, 20);
      ctx.restore();
    });

    // 3. Bonus Paint Balloons
    if (state === 'bonus') {
      bonusTime -= dt;
      bonusBalloons.forEach(b => {
        if (b.popped) return;
        const by = b.y + Math.sin(time * 4 + b.ph) * 12;
        ctx.save();
        ctx.shadowColor = b.color; ctx.shadowBlur = 22;
        ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(b.x, by, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(b.x - 10, by - 10, 10, 6, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('切我!', b.x, by);
        ctx.restore();
      });
      if (bonusTime <= 0) spawnRound(roundIdx + 1);
    }

    // 4. Sliced Tumbling Halves + Sparks + Blazing Blade Trail
    halves.forEach(h => {
      h.life -= dt; h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 650 * dt; h.rot += h.vrot * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, h.life / h.maxLife);
      ctx.translate(h.x, h.y); ctx.rotate(h.rot);
      ctx.fillStyle = h.color; ctx.beginPath(); ctx.roundRect(-h.w / 2, -h.h / 2, h.w, h.h, 10); ctx.fill();
      ctx.restore();
    });
    halves = halves.filter(h => h.life > 0);

    sparks.forEach(s => {
      s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 380 * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, s.life / s.maxLife); ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(1, s.r), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    sparks = sparks.filter(s => s.life > 0);

    trail.forEach(t => { t.life -= dt; });
    trail = trail.filter(t => t.life > 0);
    if (trail.length > 1) {
      ctx.save(); ctx.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i], r = b.life / 0.22;
        ctx.strokeStyle = '#00f5d4'; ctx.shadowColor = '#ff2a85'; ctx.shadowBlur = 14;
        ctx.lineWidth = Math.max(2, 13 * r);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.shadowBlur = 0; ctx.lineWidth = Math.max(1, 4 * r);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    drawScene(dt);
    rafId = requestAnimationFrame(loop);
  }

  function getPt(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', e => {
    if (state !== 'question' && state !== 'bonus') return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    const pt = getPt(e);
    trail.push({ ...pt, life: 0.22 });
    sliceAt(pt.x, pt.y);
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerDown || (state !== 'question' && state !== 'bonus')) return;
    const pt = getPt(e);
    trail.push({ ...pt, life: 0.22 });
    sliceAt(pt.x, pt.y);
  });
  const endP = () => { pointerDown = false; };
  canvas.addEventListener('pointerup', endP); canvas.addEventListener('pointercancel', endP);

  document.getElementById('ns-start-btn').onclick = startMatch;
  document.getElementById('ns-again-btn').onclick = startMatch;
  document.getElementById('ns-restart-btn').onclick = startMatch;
  document.getElementById('ns-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('ns-sfx-btn');
    b.classList.toggle('is-on', sfxOn); b.textContent = sfxOn ? '🔊 音效开' : '🔇 静音';
  };

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'neon-slice') {
      resize(); renderLadder(); lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderLadder();
  resize();
})();
