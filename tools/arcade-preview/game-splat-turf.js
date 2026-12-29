(() => {
  const host = document.getElementById('panel-splat-turf');
  if (!host) return;

  const LS_KEY = 'lj_arcade_splat_turf_v2';
  const tr = (zh, en) => (window.__lj && window.__lj.english ? en : zh);

  const TIERS = [
    { id: 'UR', cls: 't-ur', minPct: 80, titleZh: 'UR · 斯普拉遁·阿蓝本尊', titleEn: 'UR · Splatoon Alan', subZh: '占色 ≥80% · 3 大据点全改造', subEn: '≥80% · All 3 Zones Reborn' },
    { id: 'SSR', cls: 't-ssr', minPct: 62, titleZh: 'SSR · 荧光反差涂鸦王', titleEn: 'SSR · Neon Rebel King', subZh: '占色 ≥62% · 周一彻底彩色化', subEn: '≥62% · Monday Vaporized' },
    { id: 'SR', cls: 't-sr', minPct: 42, titleZh: 'SR · 深圳下班放飞侠', titleEn: 'SR · Off-Work Artist', subZh: '占色 ≥42% · 工位初具彩魂', subEn: '≥42% · Colorful Desk' },
    { id: 'R', cls: 't-r', minPct: 0, titleZh: 'R · 还没醒的周一打工人', titleEn: 'R · Sleepy Starter', subZh: '答对补给题升级大炮冲 80%！', subEn: 'Ace quizzes to upgrade cannon!' },
  ];

  // 3 Mandatory Weapon-Upgrade Quizzes triggered automatically whenever Ink Tank runs dry!
  const SUPPLY_QUIZZES = [
    {
      roundTitle: '第 1 次颜料补给 · 答对解锁【🌀 彩虹巨型滚筒】',
      weaponName: '🌀 彩虹巨型滚筒',
      q: '阿蓝的无人机至今一共经历过几次“社死名场面”（进湖 / 飞丢 / 挂树）？',
      opts: [
        { txt: '足足 4 次！进过广州湖、挂过雅典与老家树，泉州还飞丢过一只', ok: true },
        { txt: '0 次，专业老飞手从不失手', ok: false },
        { txt: '只炸过 1 次，就在小区楼下', ok: false },
      ],
      fact: '真事！买过 4 台大疆，遥控手柄买了但穿越机至今一次没练 😂',
    },
    {
      roundTitle: '第 2 次颜料补给 · 答对解锁【💣 三连爆浆颜料炮】',
      weaponName: '💣 三连爆浆颜料炮',
      q: '朋友在微信上给阿蓝发消息，最真实的体验其实是？',
      opts: [
        { txt: '经常在脑海里回完了忘了点发送——慢半拍但真见面超真诚', ok: true },
        { txt: '3 秒必回，人肉微信自动回复机', ok: false },
        { txt: '只发语音从不打字', ok: false },
      ],
      fact: '70% INFP 的典型症状：不是冷淡，是社恐小电池在缓慢充电！',
    },
    {
      roundTitle: '终极补给 · 答对引爆【🌈 全屏彩虹核弹大招】！',
      weaponName: '🌈 全屏彩虹核弹',
      q: '阿蓝家真正的话事人，以及他干过最反差的兼职分别是？',
      opts: [
        { txt: '一只 8.7kg 蓝猫 + 在传奇扑克当过发牌荷官与裁判', ok: true },
        { txt: '一只柴犬 + 在咖啡馆当过拉花师', ok: false },
        { txt: '一缸锦鲤 + 在健身房当过私教', ok: false },
      ],
      fact: '还是四川麻将业余 9 级 + 立直麻将业余 8 级，反差感拉满！',
    },
  ];

  // 3 Concrete Monday Zones on the canvas that visibly TRANSFORM when painted!
  const ZONES_DEF = [
    { id: 'z1', nx: 0.20, ny: 0.34, r: 62, grayTitle: '📊 9:00 晨会区', colorTitle: '☕ 手冲咖啡吧', col: '#ff2a85' },
    { id: 'z2', nx: 0.52, ny: 0.64, r: 64, grayTitle: '💬 微信 99+ 焦虑区', colorTitle: '✈️ 92 城登机口', col: '#00d9ff' },
    { id: 'z3', nx: 0.80, ny: 0.36, r: 62, grayTitle: '📋 3GPP 提案堆积区', colorTitle: '🐱 8.7kg 蓝猫窝', col: '#ff9f1c' },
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
    const b = 230 + Math.random() * 120 + shift;
    o.frequency.setValueAtTime(b, now);
    o.frequency.exponentialRampToValueAtTime(b * 2.1, now + 0.04);
    o.frequency.exponentialRampToValueAtTime(95, now + 0.11);
    g.gain.setValueAtTime(0.11, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    o.connect(g).connect(c.destination); o.start(now); o.stop(now + 0.13);
  }
  function playZoneReborn() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f, now + i * 0.055);
      g.gain.setValueAtTime(0.14, now + i * 0.055); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.34);
      o.connect(g).connect(c.destination); o.start(now + i * 0.055); o.stop(now + i * 0.055 + 0.36);
    });
  }
  function playOops() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(300, now); o.frequency.exponentialRampToValueAtTime(110, now + 0.3);
    g.gain.setValueAtTime(0.1, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    o.connect(g).connect(c.destination); o.start(now); o.stop(now + 0.34);
  }

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } }
  function saveRec(pct, qHits) {
    const r = loadRec();
    r.plays = (r.plays || 0) + 1;
    r.bestPct = Math.max(r.bestPct || 0, pct);
    r.bestQuiz = Math.max(r.bestQuiz || 0, qHits);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
    return r;
  }

  host.innerHTML = `
    <div class="st-root">
      <div class="ng-board-ribbon st-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot" style="background:#ff2a85;box-shadow:0 0 0 4px rgba(255,42,133,.2)"></span>
            <strong>段位排行榜 · 周一改造涂色 V2（必答题武器升级）</strong>
            <small id="st-my-stats">颜料耗尽必触发问答补给 · 答对解锁超级大炮改造 3 大周一据点！</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="st-sfx-btn" class="ng-mini-btn is-on">🔊 音效开</button>
            <button type="button" id="st-restart-btn" class="ng-mini-btn">↻ 重新改造</button>
          </div>
        </div>
        <div id="st-ladder" class="ng-ladder"></div>
      </div>

      <div id="st-shell" class="st-stage-shell">
        <div class="st-hud st-hud-v2">
          <div class="st-meter-box">
            <span class="st-hud-lbl">🎨 改造进度</span>
            <div class="st-meter-track"><div id="st-meter-fill" class="st-meter-fill" style="width:0%"></div></div>
            <strong id="st-pct-lbl" class="st-pct-big">0%</strong>
          </div>
          <div class="st-tank-box">
            <span class="st-hud-lbl">⛽ 颜料桶</span>
            <div class="st-tank-track"><div id="st-tank-fill" class="st-tank-fill" style="width:100%"></div></div>
            <strong id="st-weapon-lbl" class="st-weapon-tag">🔫 基础喷漆</strong>
          </div>
          <div class="st-round-chip" id="st-round-lbl">第 1 / 4 桶</div>
        </div>

        <div class="st-canvas-wrap" id="st-canvas-wrap">
          <canvas id="st-canvas" class="st-canvas"></canvas>

          <div id="st-start-cover" class="st-cover">
            <div class="st-cover-badge">方案 1 V2 · 必答题升级武器 · 改造 3 大周一据点</div>
            <h2>把 3 个灰色周一据点<br/>改造成阿蓝的彩色快乐窝！</h2>
            <p>🎯 <strong>清晰目标</strong>：涂满画布上的【晨会区】【微信99+区】【提案堆】，它们会砰地变身成咖啡吧、登机口与蓝猫窝！<br/>⛽ <strong>必答补给机制</strong>：每桶颜料用光后，必须答对关于阿蓝的问题，把喷漆升级成<strong>彩虹滚筒 → 三连水球炮 → 全屏核弹</strong>！</p>
            <button type="button" id="st-start-btn" class="st-big-go">🎨 拿起第 1 桶漆 · 开涂！</button>
          </div>

          <div id="st-quiz-modal" class="st-overlay-card" hidden>
            <div class="st-q-kicker" id="st-q-kicker">⛽ 颜料见底！答对直接升级武器！</div>
            <h3 id="st-q-title"></h3>
            <div id="st-q-opts" class="st-q-opts"></div>
          </div>

          <div id="st-banner-toast" class="st-banner-toast" hidden></div>

          <div id="st-result-modal" class="st-overlay-card st-result-card" hidden>
            <div class="st-q-kicker" id="st-res-tier">SSR</div>
            <h3 id="st-res-head">改造完成！</h3>
            <p id="st-res-desc"></p>
            <div class="st-res-stats">
              <div><b id="st-rs-pct">0%</b><span>彩色占领</span></div>
              <div><b id="st-rs-zones">0/3</b><span>据点改造</span></div>
              <div><b id="st-rs-quiz">0/3</b><span>补给答对</span></div>
            </div>
            <button type="button" id="st-again-btn" class="st-big-go">🎨 再改造一次冲 UR！</button>
          </div>
        </div>

        <div class="st-color-bar">
          <span>当前目标：</span>
          <strong id="st-goal-txt" style="color:#ff2a85">涂色占领 3 个灰色圆圈据点，颜料空了会自动弹出问答升级武器！</strong>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('st-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('st-canvas-wrap');
  const shell = document.getElementById('st-shell');

  const GW = 64, GH = 40;
  const grid = new Uint8Array(GW * GH);
  const paintCanvas = document.createElement('canvas');
  const pctx = paintCanvas.getContext('2d');

  let W = 800, H = 480, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let state = 'idle'; // idle | playing | quiz | done
  let tank = 100; // Drains as you spray! Hits 0 -> mandatory quiz!
  let tankRound = 1; // 1..4 (3 mandatory quizzes between tanks!)
  let weaponLevel = 0; // 0: basic, 1: rainbow roller, 2: triple bomb, 3: mega cannon
  let quizRight = 0;
  let currentPct = 0;
  let colorIdx = 0;
  let pointerDown = false;
  let lastPt = null;
  let lastTs = 0;
  let rafId = null;

  let zones = [];
  let particles = [];
  let shockwaves = [];
  let floats = [];

  const WEAPONS = ['🔫 基础小喷罐', '🌀 彩虹巨型滚筒', '💣 三连爆浆炮', '🌈 终极核弹喷射'];

  function renderLadder() {
    const rec = loadRec();
    const best = rec.bestPct || 0;
    const bestTier = rec.plays ? TIERS.find(t => best >= t.minPct)?.id : null;
    document.getElementById('st-my-stats').textContent = rec.plays
      ? `本机最高 ${best}% · 补给最高答对 ${rec.bestQuiz || 0}/3`
      : '颜料耗尽必触发问答补给 · 答对升级大炮改造 3 大据点！';
    document.getElementById('st-ladder').innerHTML = TIERS.map(t => `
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
    H = Math.max(380, Math.round(window.innerWidth < 600 ? Math.min(rect.width * 1.15, 470) : Math.min(rect.width * 0.56, 470)));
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

  function checkZonesAndPct() {
    let total = 0;
    for (let i = 0; i < grid.length; i++) if (grid[i] === 1) total++;
    currentPct = Math.round((total / grid.length) * 100);
    document.getElementById('st-pct-lbl').textContent = currentPct + '%';
    document.getElementById('st-meter-fill').style.width = currentPct + '%';

    zones.forEach(z => {
      if (z.reborn) return;
      const zx = z.nx * W, zy = z.ny * H;
      let hit = 0, sample = 0;
      for (let dy = -z.r * 0.7; dy <= z.r * 0.7; dy += 16) {
        for (let dx = -z.r * 0.7; dx <= z.r * 0.7; dx += 16) {
          const gx = Math.min(GW - 1, Math.max(0, Math.floor(((zx + dx) / W) * GW)));
          const gy = Math.min(GH - 1, Math.max(0, Math.floor(((zy + dy) / H) * GH)));
          sample++;
          if (grid[gy * GW + gx] === 1) hit++;
        }
      }
      z.progress = sample ? hit / sample : 0;
      if (z.progress >= 0.58) {
        z.reborn = true;
        playZoneReborn();
        triggerShake(true);
        drawSplat(zx, zy, z.r * 1.15, z.col);
        shockwaves.push({ x: zx, y: zy, r: 16, maxR: 150, color: z.col, life: 0.55, maxLife: 0.55 });
        spawnParticles(zx, zy, z.col, 26);
        floats.push({ x: zx, y: zy - 26, text: `✨ 改造成功！${z.colorTitle}！`, color: z.col, life: 1.4, maxLife: 1.4 });
      }
    });
  }

  function updateTankUi() {
    document.getElementById('st-tank-fill').style.width = Math.max(0, tank) + '%';
    document.getElementById('st-weapon-lbl').textContent = WEAPONS[weaponLevel];
    document.getElementById('st-round-lbl').textContent = `第 ${tankRound} / 4 桶`;
  }

  function drawSplat(cx, cy, baseR, color) {
    pctx.save();
    pctx.fillStyle = color;
    pctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const rad = baseR * (i % 2 === 0 ? (0.88 + Math.random() * 0.3) : (0.65 + Math.random() * 0.22));
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      if (i === 0) pctx.moveTo(x, y); else pctx.lineTo(x, y);
    }
    pctx.closePath(); pctx.fill();
    for (let d = 0; d < 7; d++) {
      const a = Math.random() * Math.PI * 2, dist = baseR * (1.05 + Math.random() * 0.8);
      pctx.beginPath(); pctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, baseR * (0.12 + Math.random() * 0.18), 0, Math.PI * 2); pctx.fill();
    }
    pctx.fillStyle = 'rgba(255,255,255,0.38)';
    pctx.beginPath(); pctx.ellipse(cx - baseR * 0.25, cy - baseR * 0.25, baseR * 0.22, baseR * 0.12, -0.5, 0, Math.PI * 2); pctx.fill();
    pctx.restore();
    markCircle(cx, cy, baseR * 1.02, 1);
  }

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 200;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, r: 3 + Math.random() * 5, color, life: 0.45 + Math.random() * 0.25, maxLife: 0.7 });
    }
  }

  function triggerShake(hard = false) {
    shell.classList.remove('ng-shake', 'ng-shake-hard');
    void shell.offsetWidth;
    shell.classList.add(hard ? 'ng-shake-hard' : 'ng-shake');
  }

  function showToast(html, dur = 3000) {
    const t = document.getElementById('st-banner-toast');
    t.innerHTML = html; t.hidden = false;
    clearTimeout(t._tm); t._tm = setTimeout(() => { t.hidden = true; }, dur);
  }

  function fireSpray(x, y, isTap = false) {
    if (state !== 'playing' || tank <= 0) return;
    colorIdx = (colorIdx + 1) % PALETTE.length;
    const col = PALETTE[colorIdx];
    const cost = isTap ? 5.2 : 2.1;

    if (weaponLevel === 0) {
      drawSplat(x, y, isTap ? 42 : 26, col);
      spawnParticles(x, y, col, isTap ? 10 : 4);
    } else if (weaponLevel === 1) {
      // Rainbow Wide Roller!
      drawSplat(x, y, isTap ? 58 : 42, col);
      drawSplat(x + 28, y - 14, 30, PALETTE[(colorIdx + 2) % PALETTE.length]);
      spawnParticles(x, y, col, isTap ? 14 : 6);
    } else {
      // Triple Splash Bomb Cannon!
      drawSplat(x, y, isTap ? 66 : 46, col);
      [-1, 1].forEach(s => {
        const ox = x + s * (44 + Math.random() * 28), oy = y + (Math.random() - 0.5) * 48;
        const c2 = PALETTE[(colorIdx + (s > 0 ? 1 : 3)) % PALETTE.length];
        drawSplat(ox, oy, 38, c2);
        spawnParticles(ox, oy, c2, 8);
      });
    }
    if (isTap || Math.random() < 0.35) playSplat(weaponLevel * 50);
    tank = Math.max(0, tank - cost);
    updateTankUi();
    checkZonesAndPct();

    if (tank <= 0) {
      pointerDown = false;
      if (tankRound <= 3) {
        setTimeout(openSupplyQuiz, 260);
      } else {
        setTimeout(finishMatch, 350);
      }
    }
  }

  function openSupplyQuiz() {
    if (state !== 'playing') return;
    state = 'quiz';
    const q = SUPPLY_QUIZZES[tankRound - 1];
    document.getElementById('st-q-kicker').textContent = `⛽ 第 ${tankRound} 桶颜料耗尽 · ${q.roundTitle}`;
    document.getElementById('st-q-title').textContent = q.q;
    const opts = [...q.opts].sort(() => Math.random() - 0.5);
    const box = document.getElementById('st-q-opts');
    box.innerHTML = opts.map((o, i) => `<button type="button" class="st-q-btn" data-ok="${o.ok ? '1' : '0'}">${String.fromCharCode(65 + i)}. ${o.txt}</button>`).join('');
    document.getElementById('st-quiz-modal').hidden = false;

    box.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        document.getElementById('st-quiz-modal').hidden = true;
        const ok = btn.dataset.ok === '1';
        tankRound++;
        tank = 100;
        state = 'playing';

        if (ok) {
          quizRight++;
          weaponLevel = Math.min(3, weaponLevel + 1);
          playZoneReborn();
          triggerShake(true);
          if (tankRound === 4) {
            // Instant Rainbow Nuke bonus blast!
            for (let i = 0; i < 12; i++) {
              const rx = W * (0.1 + Math.random() * 0.8), ry = H * (0.14 + Math.random() * 0.72);
              const c = PALETTE[i % PALETTE.length];
              drawSplat(rx, ry, 54, c);
              shockwaves.push({ x: rx, y: ry, r: 14, maxR: 130, color: c, life: 0.55, maxLife: 0.55 });
            }
            checkZonesAndPct();
          }
          showToast(`🔥 <strong>答对啦！武器升级为【${q.weaponName}】！</strong><br/><small>${q.fact}</small>`, 3600);
          document.getElementById('st-goal-txt').textContent = `武器已升级为【${q.weaponName}】，快去改造剩下的灰色周一据点！`;
        } else {
          playOops();
          triggerShake(true);
          showToast(`🐱 <strong>答错啦！8.7kg 蓝猫把升级炮压扁了，只补满普通颜料！</strong><br/><small>真相：${q.fact}</small>`, 3800);
          document.getElementById('st-goal-txt').textContent = `真相记住啦！继续喷涂，下一桶还有升级机会！`;
        }
        updateTankUi();
        lastTs = performance.now();
      };
    });
  }

  function startMatch() {
    resize();
    grid.fill(0);
    pctx.clearRect(0, 0, W, H);
    zones = ZONES_DEF.map(z => ({ ...z, progress: 0, reborn: false }));
    particles = []; shockwaves = []; floats = [];
    tank = 100; tankRound = 1; weaponLevel = 0; quizRight = 0; currentPct = 0;
    state = 'playing';
    document.getElementById('st-start-cover').hidden = true;
    document.getElementById('st-quiz-modal').hidden = true;
    document.getElementById('st-result-modal').hidden = true;
    document.getElementById('st-goal-txt').textContent = '先用第 1 桶漆涂向 3 个灰色周一据点，颜料空了必出补给问答升级武器！';
    updateTankUi();
    checkZonesAndPct();
    lastTs = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function finishMatch() {
    state = 'done';
    playZoneReborn();
    saveRec(currentPct, quizRight);
    renderLadder();
    const rebornCnt = zones.filter(z => z.reborn).length;
    const tier = TIERS.find(t => currentPct >= t.minPct) || TIERS[TIERS.length - 1];
    document.getElementById('st-res-tier').textContent = tr(tier.titleZh, tier.titleEn);
    document.getElementById('st-res-head').textContent = `最终彩色改造 ${currentPct}% · 重生 ${rebornCnt}/3 据点！`;
    document.getElementById('st-res-desc').textContent =
      rebornCnt === 3 && currentPct >= 80
        ? '完美！晨会变咖啡吧、微信变登机口、提案堆变蓝猫窝——你已经彻底摸透阿蓝的反差人生！'
        : '4 桶颜料全部喷完！答对更多补给问答升级成「巨型滚筒+三连水球炮」，轻松冲破 85% 拿下 UR！';
    document.getElementById('st-rs-pct').textContent = currentPct + '%';
    document.getElementById('st-rs-zones').textContent = `${rebornCnt}/3`;
    document.getElementById('st-rs-quiz').textContent = `${quizRight}/3`;
    document.getElementById('st-result-modal').hidden = false;
  }

  function drawScene(dt) {
    // 1. Dreary Monday Grid
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(100,116,139,0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < W; x += 28) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 0; y < H; y += 28) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    // 2. Persistent Paint Layer
    ctx.drawImage(paintCanvas, 0, 0, W, H);

    // 3. 3 Clear Transformable Monday -> Happy Alan Zones!
    zones.forEach(z => {
      const zx = z.nx * W, zy = z.ny * H;
      ctx.save();
      ctx.beginPath(); ctx.arc(zx, zy, z.r, 0, Math.PI * 2);
      ctx.fillStyle = z.reborn ? 'rgba(255,255,255,0.88)' : 'rgba(51,65,85,0.72)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = z.reborn ? z.col : '#1e293b';
      if (!z.reborn) ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Progress ring if not yet reborn
      if (!z.reborn && z.progress > 0.02) {
        ctx.beginPath();
        ctx.arc(zx, zy, z.r + 5, -Math.PI / 2, -Math.PI / 2 + Math.min(1, z.progress / 0.58) * Math.PI * 2);
        ctx.strokeStyle = z.col; ctx.lineWidth = 5; ctx.stroke();
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 13.5px sans-serif';
      ctx.fillStyle = z.reborn ? '#0f172a' : '#fff';
      ctx.fillText(z.reborn ? z.colorTitle : z.grayTitle, zx, zy - 6);
      ctx.font = '700 11px sans-serif';
      ctx.fillStyle = z.reborn ? z.col : '#fde047';
      ctx.fillText(z.reborn ? '✓ 已彩色改造！' : `涂满进度 ${Math.min(99, Math.round((z.progress / 0.58) * 100))}%`, zx, zy + 14);
      ctx.restore();
    });

    // 4. Shockwaves & Particles & Floats
    shockwaves.forEach(s => {
      s.life -= dt;
      const p = 1 - Math.max(0, s.life / s.maxLife);
      ctx.save(); ctx.strokeStyle = s.color; ctx.globalAlpha = 1 - p; ctx.lineWidth = 6 * (1 - p);
      ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(2, s.r + (s.maxR - s.r) * p), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    });
    shockwaves = shockwaves.filter(s => s.life > 0);

    particles.forEach(p => {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, p.r), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    particles = particles.filter(p => p.life > 0);

    floats.forEach(f => {
      f.life -= dt; f.y -= 34 * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = '900 16px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); ctx.restore();
    });
    floats = floats.filter(f => f.life > 0);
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
    if (state !== 'playing') return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    const pt = getPt(e); lastPt = pt;
    fireSpray(pt.x, pt.y, true);
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerDown || state !== 'playing') return;
    const pt = getPt(e);
    if (!lastPt || Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y) >= 20) {
      fireSpray(pt.x, pt.y, false);
      lastPt = pt;
    }
  });
  const endP = () => { pointerDown = false; lastPt = null; };
  canvas.addEventListener('pointerup', endP); canvas.addEventListener('pointercancel', endP);

  document.getElementById('st-start-btn').onclick = startMatch;
  document.getElementById('st-again-btn').onclick = startMatch;
  document.getElementById('st-restart-btn').onclick = startMatch;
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
