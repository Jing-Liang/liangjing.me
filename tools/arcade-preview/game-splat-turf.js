(() => {
  const host = document.getElementById('panel-splat-turf');
  if (!host) return;

  const LS_KEY = 'lj_splat_tug_v3';

  const TIERS = [
    { id: 'UR', cls: 't-ur', minPct: 72, title: 'UR · 斯普拉遁·阿蓝本尊', sub: '≥72% 绝对碾压 · 解锁限量海报印章' },
    { id: 'SSR', cls: 't-ssr', minPct: 58, title: 'SSR · 荧光反差涂鸦王', sub: '≥58% 完胜周一焦虑怪' },
    { id: 'SR', cls: 't-sr', minPct: 50, title: 'SR · 绝杀守线侠（≥50% 胜）', sub: '险胜过 50% 胜负线！' },
    { id: 'R', cls: 't-r', minPct: 0, title: 'R · 被周一反推了（<50% 败）', sub: '记得抢【📦 空投问答】放大招反超！' },
  ];

  const AIRDROP_QUIZZES = [
    {
      q: '空投问答：阿蓝的无人机至今一共经历过几次“名场面事故”（进湖/挂树/飞丢）？',
      opts: [
        { txt: '足足 4 次！广州进湖、泉州飞丢、雅典与老家各挂树一次', ok: true },
        { txt: '0 次，从没失手过的王牌飞手', ok: false },
        { txt: '只炸过 1 次，就在阳台', ok: false },
      ],
      fact: '4 次史诗名场面，但新疆航拍真的绝美！',
    },
    {
      q: '空投问答：朋友给阿蓝发微信，最真实的日常体验是？',
      opts: [
        { txt: '脑内已回 500 字但手上慢半拍，真见面超真诚', ok: true },
        { txt: '3 秒必回人肉微信机器人', ok: false },
        { txt: '只发 60 秒语音从不打字', ok: false },
      ],
      fact: '70% INFP 的日常：绝对不是高冷，是社恐电池慢充！',
    },
    {
      q: '空投问答：阿蓝家里真正的话事人，以及毕业第一份最反差兼职是？',
      opts: [
        { txt: '8.7kg 蓝猫主子 + 传奇扑克裁判与发牌荷官', ok: true },
        { txt: '早上 5 点拆家的柴犬 + 健身房私教', ok: false },
        { txt: '一缸锦鲤 + 酒吧驻唱吉他手', ok: false },
      ],
      fact: '外加四川麻将业余 9 级 + 立直麻将业余 8 级！',
    },
    {
      q: '空投问答：阿蓝抖音播放最高（25.66 万）的爆款视频拍了什么？',
      opts: [
        { txt: '把中国无人机交给荷兰小镇小孩操控拍摄', ok: true },
        { txt: '工位 10 小时敲代码延时摄影', ok: false },
        { txt: '深圳湾晨跑 Vlog', ok: false },
      ],
      fact: '荷兰小镇奇遇记，温暖又出圈！',
    },
  ];

  const PALETTE = ['#ff2a85', '#00e5ff', '#ffce19', '#a3e635', '#ff6b00', '#c084fc'];

  let sfxOn = true, actx = null;
  function getCtx() {
    if (!sfxOn) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch { return null; }
  }
  function playSplat(shift = 0) {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    const b = 220 + Math.random() * 130 + shift;
    o.frequency.setValueAtTime(b, now); o.frequency.exponentialRampToValueAtTime(b * 2.1, now + 0.04); o.frequency.exponentialRampToValueAtTime(95, now + 0.1);
    g.gain.setValueAtTime(0.11, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    o.connect(g).connect(c.destination); o.start(now); o.stop(now + 0.12);
  }
  function playTsunami() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f, now + i * 0.05);
      g.gain.setValueAtTime(0.13, now + i * 0.05); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.35);
      o.connect(g).connect(c.destination); o.start(now + i * 0.05); o.stop(now + i * 0.05 + 0.38);
    });
  }
  function playOops() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(280, now); o.frequency.exponentialRampToValueAtTime(105, now + 0.28);
    g.gain.setValueAtTime(0.1, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    o.connect(g).connect(c.destination); o.start(now); o.stop(now + 0.32);
  }

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } }
  function saveRec(pct, won) {
    const r = loadRec();
    r.plays = (r.plays || 0) + 1;
    if (won) r.wins = (r.wins || 0) + 1;
    r.bestPct = Math.max(r.bestPct || 0, pct);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
    return r;
  }

  host.innerHTML = `
    <div class="st-root">
      <div class="ng-board-ribbon st-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot" style="background:#ff2a85;box-shadow:0 0 0 4px rgba(255,42,133,.2)"></span>
            <strong>1v1 地盘拔河涂色 V3 · 胜负过 50% 线 + 送可下载涂鸦海报</strong>
            <small id="st-my-stats">30 秒实时对抗周一灰墨怪 · 结束 >50% 即胜并生成你的专属 PNG 涂鸦海报！</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="st-sfx-btn" class="ng-mini-btn is-on">🔊 音效开</button>
            <button type="button" id="st-restart-btn" class="ng-mini-btn">↻ 再来 30 秒</button>
          </div>
        </div>
        <div id="st-ladder" class="ng-ladder"></div>
      </div>

      <div id="st-shell" class="st-stage-shell">
        <!-- Crystal-Clear Splatoon 1v1 Tug-of-War Bar with 50% Victory Line! -->
        <div class="tug-header">
          <div class="tug-bar-wrap">
            <div class="tug-labels">
              <strong style="color:#ff2a85">🎨 你（荧光彩）<span id="st-my-pct">50%</span></strong>
              <span class="tug-mid-tag">▲ 50% 胜负线 ▲</span>
              <strong style="color:#475569"><span id="st-ai-pct">50%</span> 周一焦虑灰 🏢</strong>
            </div>
            <div class="tug-track">
              <div id="st-tug-color" class="tug-color" style="width:50%"></div>
              <div class="tug-center-line"></div>
            </div>
          </div>
          <div class="st-timer-pill" id="st-timer-lbl">30.0s</div>
          <button type="button" id="st-crate-btn" class="st-ult-btn" disabled>
            <span id="st-crate-txt">📦 等待空投补给箱…</span>
          </button>
        </div>

        <div class="st-canvas-wrap" id="st-canvas-wrap">
          <canvas id="st-canvas" class="st-canvas"></canvas>

          <div id="st-start-cover" class="st-cover">
            <div class="st-cover-badge">SPLATOON 1v1 拔河涂色 V3 · 胜负分明 + 可下载作品</div>
            <h2>30 秒 1v1 地盘争夺战！<br/>涂过 50% 线击败周一灰墨怪</h2>
            <p>⚔️ <strong>明确规则</strong>：3 只灰色周一怪会不断把画布重新涂灰！倒计时结束时<strong>彩色占领 ≥50% 即胜，<50% 即败</strong>！<br/>📦 <strong>抢空投问答</strong>：点中掉落的【彩虹空投箱】答对问题，召唤<strong>全屏彩虹海啸</strong>一口气推过 50% 线！<br/>🖼️ <strong>终局战利品</strong>：打完把你亲手喷出来的整幅涂鸦加盖印章，<strong>生成可下载保存的 PNG 艺术海报</strong>！</p>
            <button type="button" id="st-start-btn" class="st-big-go">🎨 30 秒 1v1 开战！</button>
          </div>

          <div id="st-quiz-modal" class="st-overlay-card" hidden>
            <div class="st-q-kicker">📦 抢到彩虹空投！答对立刻引爆全屏彩虹海啸！</div>
            <h3 id="st-q-title"></h3>
            <div id="st-q-opts" class="st-q-opts"></div>
          </div>

          <div id="st-banner-toast" class="st-banner-toast" hidden></div>

          <div id="st-result-modal" class="st-overlay-card st-result-card" hidden>
            <div class="st-q-kicker" id="st-res-tier">🏆 VICTORY · UR</div>
            <h3 id="st-res-head">68% vs 32% · 战胜周一！</h3>
            <p id="st-res-desc" style="font-size:13px;margin:0 0 10px;color:#475569"></p>
            <img id="st-poster-img" class="st-poster-preview" src="" alt="你的专属涂鸦海报" />
            <div class="st-res-actions" style="display:grid;gap:8px;margin-top:10px">
              <a id="st-poster-dl" class="st-big-go" href="#" download="alan-graffiti-poster.png" style="text-decoration:none;text-align:center">📥 一键保存我的专属涂鸦海报 (PNG)</a>
              <button type="button" id="st-again-btn" class="ng-dlg-opt ghost" style="margin:0">↻ 再战 30 秒冲更高比分！</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('st-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('st-canvas-wrap');
  const shell = document.getElementById('st-shell');

  const GW = 64, GH = 40;
  const grid = new Uint8Array(GW * GH); // 0 = Monday gray, 1 = Player color
  const paintCanvas = document.createElement('canvas');
  const pctx = paintCanvas.getContext('2d');

  let W = 800, H = 460, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let state = 'idle'; // idle | playing | quiz | done
  let timeLeft = 30.0;
  let colorIdx = 0;
  let myPct = 50;
  let crate = null;
  let nextCrateCd = 5.5;
  let quizCursor = 0;
  let quizRight = 0;
  let nozzleBoost = 0;
  let pointerDown = false;
  let lastPt = null;
  let lastTs = 0;
  let rafId = null;

  let bots = [];
  let particles = [];
  let shockwaves = [];
  let floats = [];

  function renderLadder() {
    const rec = loadRec();
    const best = rec.bestPct || 0;
    const bestTier = rec.plays ? TIERS.find(t => best >= t.minPct)?.id : null;
    document.getElementById('st-my-stats').textContent = rec.plays
      ? `战绩：胜 ${rec.wins || 0} / ${rec.plays} 局 · 最高占领 ${best}%`
      : '30 秒实时对抗周一灰墨怪 · 结束 ≥50% 胜并送可下载 PNG 涂鸦海报！';
    document.getElementById('st-ladder').innerHTML = TIERS.map(t => `
      <div class="ng-tier ${t.cls} ${bestTier === t.id ? 'is-me' : ''}">
        <div class="ng-tier-top"><span class="ng-tier-code">${t.id}</span>${bestTier === t.id ? '<span class="ng-me-pin">★ 最高</span>' : ''}</div>
        <strong>${t.title}</strong>
        <small>${t.sub}</small>
      </div>
    `).join('');
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(380, Math.round(window.innerWidth < 600 ? Math.min(rect.width * 1.12, 460) : Math.min(rect.width * 0.54, 460)));
    canvas.style.width = '100%';
    canvas.style.height = H + 'px';
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const prev = document.createElement('canvas');
    prev.width = paintCanvas.width || W; prev.height = paintCanvas.height || H;
    if (paintCanvas.width > 0) prev.getContext('2d').drawImage(paintCanvas, 0, 0);
    paintCanvas.width = Math.round(W * DPR); paintCanvas.height = Math.round(H * DPR);
    pctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (state !== 'idle' && prev.width > 0) pctx.drawImage(prev, 0, 0, W, H);
  }

  function markCircle(cx, cy, r, val) {
    const gx0 = Math.max(0, Math.floor(((cx - r) / W) * GW));
    const gx1 = Math.min(GW - 1, Math.ceil(((cx + r) / W) * GW));
    const gy0 = Math.max(0, Math.floor(((cy - r) / H) * GH));
    const gy1 = Math.min(GH - 1, Math.ceil(((cy + r) / H) * GH));
    const r2 = r * r;
    for (let y = gy0; y <= gy1; y++) {
      const py = ((y + 0.5) / GH) * H;
      for (let x = gx0; x <= gx1; x++) {
        const px = ((x + 0.5) / GW) * W;
        if ((px - cx) ** 2 + (py - cy) ** 2 <= r2) grid[y * GW + x] = val;
      }
    }
  }

  function updateTugBar() {
    let c = 0;
    for (let i = 0; i < grid.length; i++) if (grid[i] === 1) c++;
    myPct = Math.round((c / grid.length) * 100);
    const aiPct = 100 - myPct;
    document.getElementById('st-my-pct').textContent = myPct + '%';
    document.getElementById('st-ai-pct').textContent = aiPct + '%';
    document.getElementById('st-tug-color').style.width = myPct + '%';
  }

  function drawSplat(cx, cy, baseR, color, isEnemy = false) {
    pctx.save();
    pctx.fillStyle = color;
    pctx.beginPath();
    const lobes = isEnemy ? 7 : 10;
    for (let i = 0; i <= lobes * 2; i++) {
      const a = (i / (lobes * 2)) * Math.PI * 2;
      const rad = baseR * (i % 2 === 0 ? (0.86 + Math.random() * 0.3) : (0.64 + Math.random() * 0.22));
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      if (i === 0) pctx.moveTo(x, y); else pctx.lineTo(x, y);
    }
    pctx.closePath(); pctx.fill();
    for (let d = 0; d < (isEnemy ? 3 : 7); d++) {
      const a = Math.random() * Math.PI * 2, dist = baseR * (1.05 + Math.random() * 0.78);
      pctx.beginPath(); pctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, baseR * (0.12 + Math.random() * 0.18), 0, Math.PI * 2); pctx.fill();
    }
    if (!isEnemy) {
      pctx.fillStyle = 'rgba(255,255,255,0.4)';
      pctx.beginPath(); pctx.ellipse(cx - baseR * 0.24, cy - baseR * 0.24, baseR * 0.22, baseR * 0.12, -0.5, 0, Math.PI * 2); pctx.fill();
    }
    pctx.restore();
    markCircle(cx, cy, baseR * 1.02, isEnemy ? 0 : 1);
    updateTugBar();
  }

  function spawnParticles(x, y, col, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 190;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, r: 3 + Math.random() * 5, col, life: 0.5, maxLife: 0.5 });
    }
  }
  function triggerShake(hard = false) {
    shell.classList.remove('ng-shake', 'ng-shake-hard');
    void shell.offsetWidth;
    shell.classList.add(hard ? 'ng-shake-hard' : 'ng-shake');
  }
  function showToast(html, dur = 2800) {
    const t = document.getElementById('st-banner-toast');
    t.innerHTML = html; t.hidden = false;
    clearTimeout(t._tm); t._tm = setTimeout(() => { t.hidden = true; }, dur);
  }

  function setCrateUi() {
    const b = document.getElementById('st-crate-btn');
    b.disabled = !crate || state !== 'playing';
    b.classList.toggle('ready', Boolean(crate) && state === 'playing');
    document.getElementById('st-crate-txt').textContent = crate
      ? '📦 点我抢彩虹空投问答！（反超神器）'
      : `📦 下个空投 ${Math.max(1, Math.ceil(nextCrateCd))}s`;
  }

  function openAirdropQuiz() {
    if (!crate || state !== 'playing') return;
    crate = null;
    nextCrateCd = 7.5;
    setCrateUi();
    state = 'quiz';
    const q = AIRDROP_QUIZZES[quizCursor % AIRDROP_QUIZZES.length];
    quizCursor++;
    document.getElementById('st-q-title').textContent = q.q;
    const opts = [...q.opts].sort(() => Math.random() - 0.5);
    const box = document.getElementById('st-q-opts');
    box.innerHTML = opts.map((o, i) => `<button type="button" class="st-q-btn" data-ok="${o.ok ? '1' : '0'}">${String.fromCharCode(65 + i)}. ${o.txt}</button>`).join('');
    document.getElementById('st-quiz-modal').hidden = false;

    box.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        document.getElementById('st-quiz-modal').hidden = true;
        state = 'playing';
        lastTs = performance.now();
        if (btn.dataset.ok === '1') {
          quizRight++;
          nozzleBoost = 5.0;
          playTsunami(); triggerShake(true);
          for (let i = 0; i < 14; i++) {
            const rx = W * (0.08 + Math.random() * 0.84), ry = H * (0.12 + Math.random() * 0.76);
            const col = PALETTE[i % PALETTE.length];
            drawSplat(rx, ry, 54 + Math.random() * 18, col, false);
            shockwaves.push({ x: rx, y: ry, r: 12, maxR: 130, col, life: 0.5, maxLife: 0.5 });
          }
          bots.forEach(bt => { bt.stunned = 4.0; });
          showToast(`🌈 <strong>答对了！彩虹海啸横扫全场 + 灰怪眩晕 4 秒！</strong><br/><small>${q.fact}</small>`, 3200);
        } else {
          playOops(); triggerShake(true);
          // 8.7kg cat splashes 3 gray smudges back!
          for (let i = 0; i < 3; i++) drawSplat(W * (0.25 + i * 0.25), H * 0.5, 42, '#475569', true);
          showToast(`🐱 <strong>答错啦！8.7kg 蓝猫滚过画布泼了灰墨！</strong><br/><small>真相：${q.fact}</small>`, 3200);
        }
      };
    });
  }

  function playerTapOrDrag(x, y, isTap) {
    if (state !== 'playing') return;
    // Direct tap on airdrop crate opens quiz immediately!
    if (crate && Math.hypot(x - crate.x, y - crate.y) < 42) {
      openAirdropQuiz(); return;
    }
    colorIdx = (colorIdx + 1) % PALETTE.length;
    const col = PALETTE[colorIdx];
    const r = (isTap ? 36 : 22) * (nozzleBoost > 0 ? 1.4 : 1);
    drawSplat(x, y, r, col, false);
    spawnParticles(x, y, col, isTap ? 10 : 4);
    if (isTap || Math.random() < 0.3) playSplat(nozzleBoost > 0 ? 90 : 0);

    // Clicking rival bots stuns them and splashes color!
    bots.forEach(bt => {
      if (bt.stunned <= 0 && Math.hypot(bt.x - x, bt.y - y) < bt.r + 22) {
        bt.stunned = 2.6;
        drawSplat(bt.x, bt.y, 44, col, false);
        floats.push({ x: bt.x, y: bt.y - 18, text: `💥 击晕 ${bt.name}！`, col: '#ff2a85', life: 0.9, maxLife: 0.9 });
      }
    });
  }

  // ===== COMPOSITE REAL DOWNLOADABLE GALLERY GRAFFITI POSTER PNG! =====
  function generatePosterPng(won, tierTitle) {
    const pc = document.createElement('canvas');
    pc.width = 960; pc.height = 640;
    const g = pc.getContext('2d');
    // Gallery dark navy frame
    g.fillStyle = '#0a2138'; g.fillRect(0, 0, 960, 640);
    g.strokeStyle = '#ffce19'; g.lineWidth = 4; g.strokeRect(22, 22, 916, 596);

    // Draw the user's ACTUAL painted mural inside the gallery frame!
    g.fillStyle = '#cbd5e1'; g.fillRect(46, 46, 868, 438);
    g.drawImage(paintCanvas, 0, 0, paintCanvas.width, paintCanvas.height, 46, 46, 868, 438);
    g.strokeStyle = '#0f172a'; g.lineWidth = 3; g.strokeRect(46, 46, 868, 438);

    // Stamp & Gallery Plaque footer
    g.fillStyle = '#ffffff'; g.font = '900 28px sans-serif';
    g.fillText(`${won ? '🏆 VICTORY' : '💀 DEFEAT'} · ${myPct}% vs ${100 - myPct}%  |  ${tierTitle}`, 48, 534);
    g.fillStyle = '#fde68a'; g.font = '600 17px ui-monospace, monospace';
    g.fillText(`PAINTED BY YOU AT ALAN’S ARCADE  ·  LIANGJING.ME  ·  ${new Date().toISOString().slice(0, 10)}`, 48, 574);

    // Tilted Pop Stamp on top-right of artwork
    g.save();
    g.translate(825, 110); g.rotate(0.18);
    g.fillStyle = won ? '#ff2a85' : '#475569';
    g.strokeStyle = '#ffffff'; g.lineWidth = 4;
    g.beginPath(); g.roundRect(-84, -30, 168, 60, 12); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '900 24px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(won ? '周一击溃!' : '再战周一', 0, 1);
    g.restore();
    return pc.toDataURL('image/png');
  }

  function startMatch() {
    resize();
    // Start cleanly at 50/50 split (left half gray, right half gray? Better: checkerboard / clean 20% center splash vs 80% gray -> fair start at 35% vs 65% so player charges forward!)
    grid.fill(0);
    pctx.fillStyle = '#cbd5e1'; pctx.fillRect(0, 0, W, H);
    // Give player a starter colorful splash in center!
    drawSplat(W * 0.5, H * 0.5, 68, '#ff2a85', false);
    drawSplat(W * 0.36, H * 0.45, 52, '#00e5ff', false);
    drawSplat(W * 0.64, H * 0.55, 52, '#ffce19', false);

    bots = [
      { name: '晨会推土机', emoji: '📊', x: W * 0.16, y: H * 0.25, vx: 95, vy: 75, r: 24, stunned: 0, cd: 0.45 },
      { name: '微信99+怪', emoji: '💬', x: W * 0.84, y: H * 0.72, vx: -105, vy: -82, r: 24, stunned: 0, cd: 0.35 },
      { name: '8.7kg蓝猫', emoji: '🐱', x: W * 0.82, y: H * 0.26, vx: -78, vy: 88, r: 28, stunned: 0, cd: 0.55 },
    ];
    particles = []; shockwaves = []; floats = [];
    timeLeft = 30.0; crate = null; nextCrateCd = 4.5; nozzleBoost = 0; quizRight = 0;
    state = 'playing';

    document.getElementById('st-start-cover').hidden = true;
    document.getElementById('st-quiz-modal').hidden = true;
    document.getElementById('st-result-modal').hidden = true;
    updateTugBar();
    setCrateUi();
    lastTs = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function finishMatch() {
    state = 'done';
    const won = myPct >= 50;
    if (won) playTsunami(); else playOops();
    saveRec(myPct, won);
    renderLadder();

    const tier = TIERS.find(t => myPct >= t.minPct) || TIERS[TIERS.length - 1];
    const posterUrl = generatePosterPng(won, tier.title);
    document.getElementById('st-res-tier').textContent = won ? `🏆 VICTORY · ${tier.title}` : `💀 DEFEAT · ${tier.title}`;
    document.getElementById('st-res-head').textContent = `${myPct}% vs ${100 - myPct}% · ${won ? '你战胜了灰暗周一！' : '差一点过 50% 胜负线！'}`;
    document.getElementById('st-res-desc').textContent = won
      ? '你的荧光涂鸦把 3 只周一焦虑怪彻底压在 50% 线以下！下面这张是你刚刚亲手创作的限量签章海报：'
      : '3 只灰墨怪反推太猛了！下一局记得抢【📦 彩虹空投问答】引爆海啸，顺手击晕灰怪就能稳稳反超 50%！';
    document.getElementById('st-poster-img').src = posterUrl;
    document.getElementById('st-poster-dl').href = posterUrl;
    document.getElementById('st-result-modal').hidden = false;
  }

  function drawScene(dt) {
    ctx.drawImage(paintCanvas, 0, 0, W, H);

    // Subtle blueprint grid overlay
    ctx.strokeStyle = 'rgba(15,23,42,0.08)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < W; x += 32) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 0; y < H; y += 32) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    // Glowing Airdrop Quiz Crate on Canvas!
    if (crate) {
      const pulse = 1 + Math.sin(performance.now() * 0.01) * 0.1;
      ctx.save();
      ctx.translate(crate.x, crate.y); ctx.scale(pulse, pulse);
      ctx.shadowColor = '#ffce19'; ctx.shadowBlur = 22;
      ctx.fillStyle = '#111827'; ctx.strokeStyle = '#ffce19'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-34, -28, 68, 56, 12); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('📦', 0, -5);
      ctx.fillStyle = '#ffce19'; ctx.font = '900 10.5px sans-serif';
      ctx.fillText('点我答题!', 0, 17);
      ctx.restore();
    }

    // 3 Aggressive Rival Gray Bots actively painting gray back over your turf!
    bots.forEach(bt => {
      if (state === 'playing') {
        if (bt.stunned > 0) bt.stunned -= dt;
        else {
          bt.x += bt.vx * dt; bt.y += bt.vy * dt;
          if (bt.x < bt.r + 6 || bt.x > W - bt.r - 6) bt.vx *= -1;
          if (bt.y < bt.r + 6 || bt.y > H - bt.r - 6) bt.vy *= -1;
          bt.x = Math.max(bt.r + 6, Math.min(W - bt.r - 6, bt.x));
          bt.y = Math.max(bt.r + 6, Math.min(H - bt.r - 6, bt.y));
          bt.cd -= dt;
          if (bt.cd <= 0) {
            bt.cd = 0.42 + Math.random() * 0.25;
            drawSplat(bt.x, bt.y, 26, '#64748b', true); // Actively paints gray!
          }
        }
      }
      ctx.save(); ctx.translate(bt.x, bt.y);
      ctx.fillStyle = bt.stunned > 0 ? '#fde047' : '#334155';
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, bt.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bt.stunned > 0 ? '💫' : bt.emoji, 0, 1);
      ctx.fillStyle = '#0f172a'; ctx.font = '800 10px sans-serif';
      ctx.fillText(bt.stunned > 0 ? '晕!' : bt.name, 0, bt.r + 11);
      ctx.restore();
    });

    shockwaves.forEach(s => {
      s.life -= dt; const p = 1 - Math.max(0, s.life / s.maxLife);
      ctx.save(); ctx.strokeStyle = s.col; ctx.globalAlpha = 1 - p; ctx.lineWidth = 6 * (1 - p);
      ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(2, s.r + (s.maxR - s.r) * p), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    });
    shockwaves = shockwaves.filter(s => s.life > 0);

    particles.forEach(p => {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, p.r), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    particles = particles.filter(p => p.life > 0);

    floats.forEach(f => {
      f.life -= dt; f.y -= 36 * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y); ctx.restore();
    });
    floats = floats.filter(f => f.life > 0);
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;

    if (state === 'playing') {
      timeLeft = Math.max(0, timeLeft - dt);
      if (nozzleBoost > 0) nozzleBoost = Math.max(0, nozzleBoost - dt);
      document.getElementById('st-timer-lbl').textContent = timeLeft.toFixed(1) + 's';
      document.getElementById('st-timer-lbl').classList.toggle('urgent', timeLeft <= 7);

      if (!crate) {
        nextCrateCd -= dt;
        if (nextCrateCd <= 0) {
          crate = { x: W * (0.22 + Math.random() * 0.56), y: H * (0.24 + Math.random() * 0.52) };
          floats.push({ x: crate.x, y: crate.y - 30, text: '📦 彩虹空投降落！快点我答题！', col: '#ff2a85', life: 1.5, maxLife: 1.5 });
        }
        setCrateUi();
      }
      if (timeLeft <= 0) finishMatch();
    }
    drawScene(dt);
    rafId = requestAnimationFrame(loop);
  }

  function getPt(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', e => {
    if (state !== 'playing') return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    const pt = getPt(e); lastPt = pt;
    playerTapOrDrag(pt.x, pt.y, true);
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerDown || state !== 'playing') return;
    const pt = getPt(e);
    if (!lastPt || Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y) >= 18) {
      playerTapOrDrag(pt.x, pt.y, false);
      lastPt = pt;
    }
  });
  const endP = () => { pointerDown = false; lastPt = null; };
  canvas.addEventListener('pointerup', endP); canvas.addEventListener('pointercancel', endP);

  document.getElementById('st-start-btn').onclick = startMatch;
  document.getElementById('st-again-btn').onclick = startMatch;
  document.getElementById('st-restart-btn').onclick = startMatch;
  document.getElementById('st-crate-btn').onclick = openAirdropQuiz;
  document.getElementById('st-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('st-sfx-btn');
    b.classList.toggle('is-on', sfxOn); b.textContent = sfxOn ? '🔊 音效开' : '🔇 静音';
  };

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'splat-turf') {
      resize(); renderLadder(); lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderLadder();
  resize();
})();
