(() => {
  const host = document.getElementById('panel-splat-turf');
  if (!host) return;

  const LS_KEY = 'lj_arcade_splat_turf_v1';
  const tr = (zh, en) => (window.__lj && window.__lj.english ? en : zh);

  const TIERS = [
    { id: 'UR', cls: 't-ur', minPct: 80, titleZh: 'UR · 斯普拉遁·阿蓝本尊', titleEn: 'UR · Splatoon Alan Himself', subZh: '占色 ≥80% · 解锁手冲咖啡免排队券', subEn: '≥80% Turf · VIP Pour-Over Voucher' },
    { id: 'SSR', cls: 't-ssr', minPct: 62, titleZh: 'SSR · 荧光反差涂鸦王', titleEn: 'SSR · Neon Contrast King', subZh: '占色 ≥62% · 周一焦虑彻底蒸发', subEn: '≥62% Turf · Monday Vaporized' },
    { id: 'SR', cls: 't-sr', minPct: 42, titleZh: 'SR · 深圳下班放飞侠', titleEn: 'SR · Off-Work Color Rebel', subZh: '占色 ≥42% · 涂鸦墙已成气候', subEn: '≥42% Turf · Vibrant Alley' },
    { id: 'R', cls: 't-r', minPct: 0, titleZh: 'R · 还没醒的周一打工人', titleEn: 'R · Sleepy Monday Starter', subZh: '参与即得 · 再来一罐荧光漆', subEn: 'Starter · Grab another spray can' },
  ];

  const QUIZZES = [
    {
      qZh: '阿蓝的无人机至今一共经历过几次“社死名场面”（进湖/飞丢/挂树）？',
      qEn: 'How many epic drone mishaps (lake, lost, tree-stuck) has Alan survived?',
      opts: [
        { zh: '0 次，专业老飞手从不失手', en: '0 times, flawless ace pilot', ok: false },
        { zh: '足足 4 次！进过广州湖、挂过雅典与老家树，泉州还飞丢过一只', en: '4 times! Lake in GZ, trees in Athens & hometown, lost in Quanzhou', ok: true },
        { zh: '只炸过 1 次，就在小区楼下', en: 'Just once near home', ok: false },
      ],
      factZh: '真事！买过 Neo/Flip/Mini3/Mini5 Pro，遥控手柄买了但穿越机至今一次没练 😂',
      factEn: 'True story! Owned 4 DJI drones—still never practiced FPV once 😂',
    },
    {
      qZh: '朋友在微信上给阿蓝发消息，最真实的等待体验是？',
      qEn: 'What is the truest experience of messaging Alan on WeChat?',
      opts: [
        { zh: '3 秒必回，人肉自动回复机', en: 'Instant 3-second replies every time', ok: false },
        { zh: '经常靠意念回复，慢半拍但真见了面超真诚', en: 'Mentally replies first; slow to text, super genuine in person', ok: true },
        { zh: '只回表情包从不打字', en: 'Only sends stickers, never types', ok: false },
      ],
      factZh: '70% INFP 的经典症状：不是不想回，是在脑内回完然后忘了按发送！',
      factEn: 'Classic 70% INFP: replied vividly in his head, forgot to hit Send!',
    },
    {
      qZh: '关于阿蓝家里那位真正的话事人，以下哪项属实？',
      qEn: 'Which fact about the real boss of Alan’s home is true?',
      opts: [
        { zh: '是一只 8.7kg 的蓝猫，走路自带低音炮震动', en: 'An 8.7kg British Blue cat with subwoofer footsteps', ok: true },
        { zh: '是一只每天早上 5 点叫醒他的柴犬', en: 'A Shiba Inu waking him at 5 AM', ok: false },
        { zh: '是一缸非常安静的锦鲤', en: 'A tranquil tank of koi fish', ok: false },
      ],
      factZh: '8.7kg 蓝猫一屁股坐棋盘上，连 3GPP 标准会议都得暂时休会！',
      factEn: 'When an 8.7kg cat sits on the board, even 3GPP standards adjourn!',
    },
    {
      qZh: '大学毕业后，阿蓝干过的第一份画风最反差的兼职是？',
      qEn: 'What was Alan’s most unexpected first part-time gig after college?',
      opts: [
        { zh: '在游乐园穿卡比玩偶服发传单', en: 'Wearing a Kirby suit at a theme park', ok: false },
        { zh: '在传奇扑克当裁判和发牌荷官', en: 'Referee & card dealer at Legend Poker', ok: true },
        { zh: '在酒吧驻唱吉他手', en: 'Acoustic guitarist at a live bar', ok: false },
      ],
      factZh: '还是国际麻将联盟认证：四川麻将业余 9 级 + 立直麻将业余 8 级！',
      factEn: 'Plus Mahjong International League Amateur Lv.9 Sichuan & Lv.8 Riichi!',
    },
    {
      qZh: '阿蓝做通信标准十年，一年大概要飞几次 3GPP 国际会议？',
      qEn: 'How many 3GPP international meetings does Alan travel to per year?',
      opts: [
        { zh: '6 次：3 欧 + 1 北美 + 1 亚洲 + 1 中国，行李箱焊在手上', en: '6 times: 3 Europe, 1 N.America, 1 Asia, 1 China', ok: true },
        { zh: '1 次，其余全靠线上开会', en: 'Just once a year', ok: false },
        { zh: '12 次，每个月都绕地球一圈', en: '12 times, every single month', ok: false },
      ],
      factZh: '结果一不小心攒了 92 座城市明信片，但内心还是想宅家打游戏的少年！',
      factEn: 'Collected 92 city postcards along the way—still a homebody gamer at heart!',
    },
  ];

  const PALETTE = ['#ff2a85', '#00e5ff', '#ffce19', '#a3e635', '#ff6b00', '#c084fc'];

  // Web Audio Synth (Juicy paint splats + comic boings + rainbow fanfare!)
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
  function playSplat(pitchShift = 0) {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    const base = 240 + Math.random() * 140 + pitchShift;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 2.2, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g).connect(c.destination);
    osc.start(now); osc.stop(now + 0.13);
  }
  function playBonk() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    [320, 520, 760].forEach((f, idx) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, now + idx * 0.03);
      g.gain.setValueAtTime(0.12, now + idx * 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.12);
      o.connect(g).connect(c.destination);
      o.start(now + idx * 0.03); o.stop(now + idx * 0.03 + 0.13);
    });
  }
  function playRainbowBoom() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    // Bass impact + joyous major chord arpeggio
    const sub = c.createOscillator(), sg = c.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.35);
    sg.gain.setValueAtTime(0.22, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    sub.connect(sg).connect(c.destination);
    sub.start(now); sub.stop(now + 0.4);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, now + i * 0.055);
      g.gain.setValueAtTime(0.13, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.36);
      o.connect(g).connect(c.destination);
      o.start(now + i * 0.055); o.stop(now + i * 0.055 + 0.38);
    });
  }
  function playCatOops() {
    const c = getCtx(); if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(340, now);
    o.frequency.exponentialRampToValueAtTime(140, now + 0.28);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    o.connect(g).connect(c.destination);
    o.start(now); o.stop(now + 0.32);
  }

  function loadRec() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
  }
  function saveRec(pct, quizHits) {
    const r = loadRec();
    r.plays = (r.plays || 0) + 1;
    r.bestPct = Math.max(r.bestPct || 0, pct);
    r.bestQuiz = Math.max(r.bestQuiz || 0, quizHits);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
    return r;
  }

  // Inject UI Shell
  host.innerHTML = `
    <div class="st-root">
      <div class="ng-board-ribbon st-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot" style="background:#ff2a85;box-shadow:0 0 0 4px rgba(255,42,133,.2)"></span>
            <strong data-zh="段位排行榜 · 周一涂鸦统治力" data-en="Turf Ladder · Graffiti Dominance">段位排行榜 · 周一涂鸦统治力</strong>
            <small id="st-my-stats">本机最高：尚未涂鸦</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="st-sfx-btn" class="ng-mini-btn is-on">🔊 音效开</button>
            <button type="button" id="st-restart-btn" class="ng-mini-btn">↻ 重新开喷</button>
          </div>
        </div>
        <div id="st-ladder" class="ng-ladder"></div>
      </div>

      <div id="st-shell" class="st-stage-shell">
        <div class="st-hud">
          <div class="st-meter-box">
            <span class="st-hud-lbl">🎨 彩色占领率</span>
            <div class="st-meter-track"><div id="st-meter-fill" class="st-meter-fill" style="width:0%"></div></div>
            <strong id="st-pct-lbl" class="st-pct-big">0%</strong>
          </div>
          <div class="st-timer-pill" id="st-timer-lbl">35.0s</div>
          <button type="button" id="st-ult-btn" class="st-ult-btn" disabled>
            <span id="st-ult-fill" class="st-ult-fill" style="width:0%"></span>
            <span id="st-ult-txt" class="st-ult-txt">⚡ 彩虹问答核弹 0%</span>
          </button>
        </div>

        <div class="st-canvas-wrap" id="st-canvas-wrap">
          <canvas id="st-canvas" class="st-canvas"></canvas>

          <div id="st-start-cover" class="st-cover">
            <div class="st-cover-badge">方案 1 · SPLATOON 喷射涂色试玩</div>
            <h2>把灰暗的周一<br/>喷成阿蓝的荧光色！</h2>
            <p>📱 <strong>单指点按</strong>爆大块油漆弹 · <strong>滑动拖曳</strong>高压喷漆连涂<br/>💥 直接戳飞捣乱的<strong>晨会怪/微信99+怪</strong> · 攒满能量触发<strong>问答彩虹核弹</strong>！</p>
            <div class="st-palette-dots">
              <span style="background:#ff2a85"></span><span style="background:#00e5ff"></span>
              <span style="background:#ffce19"></span><span style="background:#a3e635"></span>
              <span style="background:#ff6b00"></span>
            </div>
            <button type="button" id="st-start-btn" class="st-big-go">🎨 按住开喷 · 35 秒狂欢！</button>
          </div>

          <div id="st-quiz-modal" class="st-overlay-card" hidden>
            <div class="st-q-kicker">⚡ 彩虹核弹就绪 · 答对直接炸穿全屏！</div>
            <h3 id="st-q-title"></h3>
            <div id="st-q-opts" class="st-q-opts"></div>
          </div>

          <div id="st-banner-toast" class="st-banner-toast" hidden></div>

          <div id="st-result-modal" class="st-overlay-card st-result-card" hidden>
            <div class="st-q-kicker" id="st-res-tier">SSR · 荧光反差涂鸦王</div>
            <h3 id="st-res-head">占领率 78%！</h3>
            <p id="st-res-desc"></p>
            <div class="st-res-stats">
              <div><b id="st-rs-pct">0%</b><span>彩色覆盖</span></div>
              <div><b id="st-rs-bonk">0</b><span>喷飞周一怪</span></div>
              <div><b id="st-rs-quiz">0/0</b><span>核弹答对</span></div>
            </div>
            <div class="st-res-actions">
              <button type="button" id="st-again-btn" class="st-big-go">🎨 再来一罐 · 冲 UR！</button>
            </div>
          </div>
        </div>

        <div class="st-color-bar">
          <span>当前喷漆色：</span>
          <div id="st-swatches" class="st-swatches"></div>
          <small class="st-tip">提示：直接戳中灰色捣蛋鬼可额外回满 +18% 核弹能量！</small>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('st-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('st-canvas-wrap');
  const shell = document.getElementById('st-shell');

  // Offscreen turf ownership grid (64 x 40 cells for crisp instant % calc & paint rendering)
  const GW = 64, GH = 40;
  const grid = new Uint8Array(GW * GH); // 0 = gray Monday, 1 = colorful player ink
  // Persistent paint layer canvas so every splatter looks crisp and organic
  const paintCanvas = document.createElement('canvas');
  const pctx = paintCanvas.getContext('2d');

  let W = 800, H = 500, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let state = 'idle'; // idle | playing | quiz | done
  let timeLeft = 35.0;
  let lastTs = 0;
  let rafId = null;
  let colorIdx = 0;
  let autoCycle = true;
  let ultCharge = 0;
  let quizIdx = 0;
  let quizAsked = 0;
  let quizRight = 0;
  let bonkCount = 0;
  let currentPct = 0;
  let pointerDown = false;
  let lastPt = null;
  let sprayCooldown = 0;

  let particles = [];
  let floats = [];
  let shockwaves = [];
  let gremlins = [];
  let catPrints = [];

  const GREMLIN_TYPES = [
    { name: '9:00 晨会怪', emoji: '📊', speed: 78, r: 26 },
    { name: '微信 99+ 怪', emoji: '💬', speed: 95, r: 25 },
    { name: '8.7kg 蓝猫怪', emoji: '🐱', speed: 66, r: 30 },
  ];

  // Background Monday doodles on blueprint
  const BG_DOODLES = [
    { x: 0.14, y: 0.22, txt: 'R2-2612045' },
    { x: 0.82, y: 0.18, txt: 'MONDAY 09:00' },
    { x: 0.22, y: 0.78, txt: '3GPP RAN2' },
    { x: 0.78, y: 0.80, txt: 'UNREAD 99+' },
    { x: 0.50, y: 0.50, txt: 'WORKSTATION' },
  ];

  function renderSwatches() {
    const box = document.getElementById('st-swatches');
    box.innerHTML = `<button type="button" class="st-sw-auto ${autoCycle ? 'on' : ''}" data-auto="1">🌈 彩虹轮换</button>` +
      PALETTE.map((c, i) => `<button type="button" class="st-sw ${!autoCycle && colorIdx === i ? 'on' : ''}" data-idx="${i}" style="background:${c}" aria-label="color ${i}"></button>`).join('');
    box.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        if (b.dataset.auto) { autoCycle = true; }
        else { autoCycle = false; colorIdx = Number(b.dataset.idx); }
        renderSwatches();
      };
    });
  }

  function renderLadder() {
    const rec = loadRec();
    const best = rec.bestPct || 0;
    const bestTier = rec.plays ? TIERS.find(t => best >= t.minPct)?.id : null;
    document.getElementById('st-my-stats').textContent = rec.plays
      ? `本机最高 ${best}% · 已涂鸦 ${rec.plays} 局`
      : '本机最高：尚未涂鸦（冲 80% 拿 UR！）';
    document.getElementById('st-ladder').innerHTML = TIERS.map(t => `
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
    H = Math.max(380, Math.round(window.innerWidth < 600 ? Math.min(rect.width * 1.15, 480) : Math.min(rect.width * 0.56, 480)));
    canvas.style.width = '100%';
    canvas.style.height = H + 'px';
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    // Keep paint layer synced to size
    const prev = document.createElement('canvas');
    prev.width = paintCanvas.width || W;
    prev.height = paintCanvas.height || H;
    if (paintCanvas.width > 0) prev.getContext('2d').drawImage(paintCanvas, 0, 0);
    paintCanvas.width = Math.round(W * DPR);
    paintCanvas.height = Math.round(H * DPR);
    pctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (state !== 'idle' && prev.width > 0) {
      pctx.drawImage(prev, 0, 0, W, H);
    }
  }

  function markGridCircle(cx, cy, radius, val) {
    const gx0 = Math.max(0, Math.floor(((cx - radius) / W) * GW));
    const gx1 = Math.min(GW - 1, Math.ceil(((cx + radius) / W) * GW));
    const gy0 = Math.max(0, Math.floor(((cy - radius) / H) * GH));
    const gy1 = Math.min(GH - 1, Math.ceil(((cy + radius) / H) * GH));
    const r2 = radius * radius;
    let gained = 0;
    for (let y = gy0; y <= gy1; y++) {
      const py = ((y + 0.5) / GH) * H;
      for (let x = gx0; x <= gx1; x++) {
        const px = ((x + 0.5) / GW) * W;
        const dx = px - cx, dy = py - cy;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * GW + x;
          if (grid[idx] !== val) {
            if (val === 1) gained++;
            grid[idx] = val;
          }
        }
      }
    }
    return gained;
  }

  function computePct() {
    let c = 0;
    for (let i = 0; i < grid.length; i++) if (grid[i] === 1) c++;
    currentPct = Math.round((c / grid.length) * 100);
    document.getElementById('st-pct-lbl').textContent = currentPct + '%';
    document.getElementById('st-meter-fill').style.width = currentPct + '%';
  }

  function addUlt(delta) {
    ultCharge = Math.min(100, ultCharge + delta);
    const btn = document.getElementById('st-ult-btn');
    document.getElementById('st-ult-fill').style.width = ultCharge + '%';
    const ready = ultCharge >= 100;
    btn.disabled = !ready || state !== 'playing';
    btn.classList.toggle('ready', ready && state === 'playing');
    document.getElementById('st-ult-txt').textContent = ready
      ? '🌈 点我发射！彩虹问答核弹 READY！'
      : `⚡ 彩虹问答核弹 ${Math.floor(ultCharge)}%`;
  }

  function drawOrganicSplat(cx, cy, baseR, color, isEnemy = false) {
    pctx.save();
    pctx.fillStyle = color;
    // Main bumpy splat blob
    pctx.beginPath();
    const lobes = isEnemy ? 7 : 11;
    for (let i = 0; i <= lobes * 2; i++) {
      const ang = (i / (lobes * 2)) * Math.PI * 2;
      const rad = baseR * (i % 2 === 0 ? (0.85 + Math.random() * 0.36) : (0.62 + Math.random() * 0.25));
      const x = cx + Math.cos(ang) * rad;
      const y = cy + Math.sin(ang) * rad;
      if (i === 0) pctx.moveTo(x, y); else pctx.lineTo(x, y);
    }
    pctx.closePath();
    pctx.fill();

    // Flying satellite droplets baked onto paint layer
    const drops = isEnemy ? 4 : 9;
    for (let d = 0; d < drops; d++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = baseR * (1.05 + Math.random() * 0.95);
      const dr = baseR * (0.12 + Math.random() * 0.22);
      pctx.beginPath();
      pctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, dr, 0, Math.PI * 2);
      pctx.fill();
    }

    // Juicy white glossy paint highlight (makes it look wet & 3D!)
    if (!isEnemy) {
      pctx.fillStyle = 'rgba(255,255,255,0.42)';
      pctx.beginPath();
      pctx.ellipse(cx - baseR * 0.26, cy - baseR * 0.28, baseR * 0.24, baseR * 0.13, -0.5, 0, Math.PI * 2);
      pctx.fill();
    }
    pctx.restore();

    const gained = markGridCircle(cx, cy, baseR * 1.05, isEnemy ? 0 : 1);
    computePct();
    return gained;
  }

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 70 + Math.random() * 210;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 35,
        r: 3 + Math.random() * 6,
        color,
        life: 0.42 + Math.random() * 0.28,
        maxLife: 0.7,
      });
    }
  }

  function spawnFloat(x, y, text, color = '#111827') {
    floats.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function triggerShake(hard = false) {
    shell.classList.remove('ng-shake', 'ng-shake-hard');
    void shell.offsetWidth;
    shell.classList.add(hard ? 'ng-shake-hard' : 'ng-shake');
  }

  function showToast(html, dur = 2400) {
    const t = document.getElementById('st-banner-toast');
    t.innerHTML = html;
    t.hidden = false;
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.hidden = true; }, dur);
  }

  function playerSplashAt(x, y, big = false) {
    if (state !== 'playing') return;
    if (autoCycle && big) colorIdx = (colorIdx + 1) % PALETTE.length;
    const col = PALETTE[colorIdx];
    const r = big ? 38 : 23;
    const gained = drawOrganicSplat(x, y, r, col, false);
    spawnParticles(x, y, col, big ? 16 : 6);
    if (big) {
      shockwaves.push({ x, y, r: 10, maxR: 72, color: col, life: 0.32, maxLife: 0.32 });
      playSplat(gained * 8);
    } else if (Math.random() < 0.35) {
      playSplat(40);
    }
    addUlt(gained * 0.55 + (big ? 3.5 : 0.7));

    // Check hitting Monday Gremlins!
    gremlins.forEach(g => {
      if (g.stunned > 0) return;
      const d = Math.hypot(g.x - x, g.y - y);
      if (d < g.r + (big ? 28 : 16)) {
        g.stunned = 2.4;
        bonkCount++;
        playBonk();
        triggerShake(false);
        drawOrganicSplat(g.x, g.y, 46, col, false);
        spawnParticles(g.x, g.y, '#ffce19', 22);
        spawnFloat(g.x, g.y - 16, `💥 喷飞 ${g.name}！+18%`, '#ff2a85');
        addUlt(18);
      }
    });
  }

  function openQuiz() {
    if (state !== 'playing' || ultCharge < 100) return;
    state = 'quiz';
    const q = QUIZZES[quizIdx % QUIZZES.length];
    quizIdx++;
    quizAsked++;
    document.getElementById('st-q-title').textContent = tr(q.qZh, q.qEn);
    const box = document.getElementById('st-q-opts');
    box.innerHTML = q.opts.map((o, idx) => `<button type="button" class="st-q-btn" data-ok="${o.ok ? '1' : '0'}">${String.fromCharCode(65 + idx)}. ${tr(o.zh, o.en)}</button>`).join('');
    document.getElementById('st-quiz-modal').hidden = false;

    box.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        document.getElementById('st-quiz-modal').hidden = true;
        ultCharge = 0;
        state = 'playing';
        addUlt(0);
        lastTs = performance.now();
        if (btn.dataset.ok === '1') {
          quizRight++;
          fireRainbowNuke(tr(q.factZh, q.factEn));
        } else {
          fireCatOops(tr(q.factZh, q.factEn));
        }
      };
    });
  }

  function fireRainbowNuke(fact) {
    playRainbowBoom();
    triggerShake(true);
    // 14 giant rainbow blasts across canvas!
    for (let i = 0; i < 14; i++) {
      const col = PALETTE[i % PALETTE.length];
      const rx = W * (0.1 + Math.random() * 0.8);
      const ry = H * (0.12 + Math.random() * 0.76);
      drawOrganicSplat(rx, ry, 58 + Math.random() * 24, col, false);
      spawnParticles(rx, ry, col, 14);
      shockwaves.push({ x: rx, y: ry, r: 16, maxR: 150, color: col, life: 0.55, maxLife: 0.55 });
    }
    gremlins.forEach(g => { g.stunned = 4.2; });
    showToast(`🌈 <strong>答对啦！彩虹涂鸦核弹全屏引爆！</strong><br/><small>${fact}</small>`, 3200);
  }

  function fireCatOops(fact) {
    playCatOops();
    triggerShake(true);
    // 8.7kg cat stamps 2 cute paws on canvas, still grants mini consolation splash
    catPrints.push({ x: W * 0.35, y: H * 0.45, life: 3.0, maxLife: 3.0 });
    catPrints.push({ x: W * 0.65, y: H * 0.55, life: 3.0, maxLife: 3.0 });
    drawOrganicSplat(W * 0.5, H * 0.5, 48, '#ffce19', false);
    showToast(`🐱 <strong>答错彩蛋：8.7kg 蓝猫一屁股踩花了画布！</strong><br/><small>${fact}</small>`, 3200);
  }

  function startMatch() {
    resize();
    grid.fill(0);
    pctx.clearRect(0, 0, W, H);
    particles = [];
    floats = [];
    shockwaves = [];
    catPrints = [];
    timeLeft = 35.0;
    ultCharge = 25;
    quizAsked = 0;
    quizRight = 0;
    bonkCount = 0;
    state = 'playing';

    gremlins = GREMLIN_TYPES.map((g, i) => ({
      ...g,
      x: W * (0.25 + i * 0.25),
      y: H * (0.28 + (i % 2) * 0.44),
      vx: (Math.random() > 0.5 ? 1 : -1) * g.speed,
      vy: (Math.random() > 0.5 ? 1 : -1) * g.speed * 0.75,
      stunned: 0,
      smudgeCd: 0.6 + i * 0.4,
    }));

    document.getElementById('st-start-cover').hidden = true;
    document.getElementById('st-quiz-modal').hidden = true;
    document.getElementById('st-result-modal').hidden = true;
    computePct();
    addUlt(0);
    lastTs = performance.now();
    if (!rafId) loop(lastTs);
  }

  function finishMatch() {
    state = 'done';
    playRainbowBoom();
    const rec = saveRec(currentPct, quizRight);
    renderLadder();
    const tier = TIERS.find(t => currentPct >= t.minPct) || TIERS[TIERS.length - 1];
    document.getElementById('st-res-tier').textContent = tr(tier.titleZh, tier.titleEn);
    document.getElementById('st-res-head').textContent = `最终彩色统治率 ${currentPct}%！`;
    document.getElementById('st-res-desc').textContent =
      currentPct >= 80
        ? '太炸裂了！灰暗周一已经被你的荧光涂鸦彻底吞噬，阿蓝宣布颁发「手冲咖啡免排队凭证」一张！'
        : currentPct >= 62
          ? '街头美术馆级别！你不仅喷飞了晨会焦虑，还摸透了阿蓝的反差人设！'
          : '画布已经鲜亮起来啦！记得戳飞灰溜溜的捣蛋鬼，攒满彩虹问答核弹一键反杀冲 80%！';
    document.getElementById('st-rs-pct').textContent = currentPct + '%';
    document.getElementById('st-rs-bonk').textContent = String(bonkCount);
    document.getElementById('st-rs-quiz').textContent = `${quizRight}/${quizAsked}`;
    document.getElementById('st-result-modal').hidden = false;
  }

  function drawScene(dt) {
    // 1. Dreary Monday Blueprint Base
    ctx.fillStyle = '#e6e8ec';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(100,116,139,0.16)';
    ctx.lineWidth = 1;
    const step = 28;
    ctx.beginPath();
    for (let x = 0; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 0; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    ctx.save();
    ctx.font = '700 13px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = 'rgba(71,85,105,0.22)';
    ctx.textAlign = 'center';
    BG_DOODLES.forEach(d => ctx.fillText(d.txt, W * d.x, H * d.y));
    ctx.restore();

    // 2. Persistent Graffiti Paint Layer
    ctx.drawImage(paintCanvas, 0, 0, W, H);

    // 3. Cat oops prints
    catPrints.forEach(cp => {
      cp.life -= dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, cp.life / 1.2));
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.ellipse(cp.x, cp.y, 34, 26, 0, 0, Math.PI * 2); ctx.fill();
      [[-28, -28], [-9, -38], [12, -38], [30, -26]].forEach(([ox, oy]) => {
        ctx.beginPath(); ctx.arc(cp.x + ox, cp.y + oy, 12, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#fff';
      ctx.font = '800 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('8.7kg', cp.x, cp.y + 4);
      ctx.restore();
    });
    catPrints = catPrints.filter(c => c.life > 0);

    // 4. Shockwaves
    shockwaves.forEach(s => {
      s.life -= dt;
      const p = 1 - Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = 1 - p;
      ctx.lineWidth = 6 * (1 - p);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + (s.maxR - s.r) * p, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
    shockwaves = shockwaves.filter(s => s.life > 0);

    // 5. Monday Gremlins
    gremlins.forEach(g => {
      if (state === 'playing') {
        if (g.stunned > 0) {
          g.stunned -= dt;
        } else {
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          if (g.x < g.r + 8 || g.x > W - g.r - 8) g.vx *= -1;
          if (g.y < g.r + 8 || g.y > H - g.r - 8) g.vy *= -1;
          g.x = Math.max(g.r + 8, Math.min(W - g.r - 8, g.x));
          g.y = Math.max(g.r + 8, Math.min(H - g.r - 8, g.y));
          g.smudgeCd -= dt;
          if (g.smudgeCd <= 0) {
            g.smudgeCd = 0.85 + Math.random() * 0.5;
            drawOrganicSplat(g.x, g.y, 19, '#94a3b8', true);
          }
        }
      }
      ctx.save();
      ctx.translate(g.x, g.y);
      if (g.stunned > 0) {
        ctx.globalAlpha = 0.55;
        ctx.rotate(Math.sin(performance.now() * 0.025) * 0.35);
      }
      ctx.fillStyle = g.stunned > 0 ? '#fde047' : '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, g.r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.font = `${Math.round(g.r * 0.95)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(g.stunned > 0 ? '💫' : g.emoji, 0, 1);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 10.5px sans-serif';
      ctx.fillText(g.stunned > 0 ? '晕啦!' : g.name, 0, g.r + 12);
      ctx.restore();
    });

    // 6. Flying Paint Droplet Particles
    particles.forEach(p => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    particles = particles.filter(p => p.life > 0);

    // 7. Comic Float Pop Text
    floats.forEach(f => {
      f.life -= dt;
      f.y -= 42 * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = '900 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });
    floats = floats.filter(f => f.life > 0);
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;

    if (state === 'playing') {
      timeLeft = Math.max(0, timeLeft - dt);
      document.getElementById('st-timer-lbl').textContent = timeLeft.toFixed(1) + 's';
      document.getElementById('st-timer-lbl').classList.toggle('urgent', timeLeft <= 7);
      if (sprayCooldown > 0) sprayCooldown -= dt;
      if (timeLeft <= 0) finishMatch();
    }
    drawScene(dt);
    rafId = requestAnimationFrame(loop);
  }

  function getLocalPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  canvas.addEventListener('pointerdown', e => {
    if (state !== 'playing') return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    const pt = getLocalPt(e);
    lastPt = pt;
    playerSplashAt(pt.x, pt.y, true);
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerDown || state !== 'playing') return;
    const pt = getLocalPt(e);
    if (!lastPt || Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y) >= 18) {
      if (autoCycle && Math.random() < 0.14) colorIdx = (colorIdx + 1) % PALETTE.length;
      playerSplashAt(pt.x, pt.y, false);
      lastPt = pt;
    }
  });
  const endPtr = () => { pointerDown = false; lastPt = null; };
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);

  document.getElementById('st-start-btn').onclick = startMatch;
  document.getElementById('st-again-btn').onclick = startMatch;
  document.getElementById('st-restart-btn').onclick = startMatch;
  document.getElementById('st-ult-btn').onclick = openQuiz;
  document.getElementById('st-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('st-sfx-btn');
    b.classList.toggle('is-on', sfxOn);
    b.textContent = sfxOn ? '🔊 音效开' : '🔇 静音';
  };

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'splat-turf') {
      resize();
      renderLadder();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderSwatches();
  renderLadder();
  resize();
})();
