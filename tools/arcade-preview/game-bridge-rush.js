(() => {
  'use strict';

  const host = document.getElementById('panel-bridge-rush');
  if (!host) return;

  // ==========================================================================
  // 1. Constants & 10-Tier Escalating Firepower Arsenal (Infantry -> Jets & 6G)
  // ==========================================================================
  const LANE_CENTERS = [-0.66, 0, 0.66];
  const LANE_BOUNDS = [-1.0, -1 / 3, 1 / 3, 1.0];
  const SQUAD_Z = 0.795;
  const BARRICADE_Z = 0.935;
  const DANGER_Z = 0.60;
  const MAX_HP = 6;
  const CAMPAIGN_WAVES = 6;
  const CAMPAIGN_DURATION = 90;

  const WEAPONS = [
    null, // 1-indexed (Lv.1 .. Lv.10)
    {
      lv: 1,
      icon: '☕',
      name: '键盘点射手',
      tierCls: 'is-tier-low',
      dmg: 14,
      barrelDmg: 5.5,
      rate: 2.35,
      shots: 1,
      spread: 0.02,
      speed: 1.95,
      color: '#38bdf8',
      glow: '#fde047',
      style: 'pulse',
    },
    {
      lv: 2,
      icon: '🔫',
      name: '双持机械步枪',
      tierCls: 'is-tier-low',
      dmg: 11.5,
      barrelDmg: 4.5,
      rate: 2.65,
      shots: 2,
      spread: 0.035,
      speed: 2.15,
      color: '#fbbf24',
      glow: '#fef9c3',
      style: 'dual',
    },
    {
      lv: 3,
      icon: '🔥',
      name: '散弹冲锋霰弹枪',
      tierCls: 'is-tier-low',
      dmg: 11.2,
      barrelDmg: 4.2,
      rate: 2.35,
      shots: 3,
      spread: 0.13,
      speed: 2.05,
      color: '#fb923c',
      glow: '#fef08a',
      style: 'shotgun',
    },
    {
      lv: 4,
      icon: '💥',
      name: '重型肩扛火箭筒',
      tierCls: 'is-tier-mid',
      dmg: 48,
      barrelDmg: 15,
      rate: 2.1,
      shots: 1,
      spread: 0.025,
      speed: 1.75,
      splash: 0.27,
      color: '#f97316',
      glow: '#fed7aa',
      style: 'rocket',
    },
    {
      lv: 5,
      icon: '⚙️',
      name: '双联装重机枪炮塔',
      tierCls: 'is-tier-mid',
      dmg: 15.5,
      barrelDmg: 5.2,
      rate: 4.5,
      shots: 2,
      spread: 0.055,
      speed: 2.35,
      color: '#fde047',
      glow: '#fffbeb',
      style: 'gatling',
    },
    {
      lv: 6,
      icon: '🛡️',
      name: '120mm 重装主战坦克',
      tierCls: 'is-tier-heavy',
      dmg: 96,
      barrelDmg: 24,
      rate: 1.85,
      shots: 1,
      spread: 0.015,
      speed: 2.15,
      splash: 0.34,
      coax: true,
      color: '#f59e0b',
      glow: '#fef08a',
      style: 'tank_shell',
    },
    {
      lv: 7,
      icon: '🚁',
      name: '阿帕奇武装直升机伴飞',
      tierCls: 'is-tier-heavy',
      dmg: 108,
      barrelDmg: 26,
      rate: 1.95,
      shots: 1,
      spread: 0.015,
      speed: 2.2,
      splash: 0.35,
      coax: true,
      hasApache: true,
      color: '#f59e0b',
      glow: '#fef08a',
      style: 'tank_shell',
    },
    {
      lv: 8,
      icon: '✈️',
      name: '隐身战机编队空袭',
      tierCls: 'is-tier-heavy',
      dmg: 118,
      barrelDmg: 28,
      rate: 2.05,
      shots: 1,
      spread: 0.02,
      speed: 2.28,
      splash: 0.36,
      coax: true,
      hasApache: true,
      hasJets: 2,
      color: '#38bdf8',
      glow: '#e0f2fe',
      style: 'tank_shell',
    },
    {
      lv: 9,
      icon: '🚀',
      name: '自行多管火箭炮阵地',
      tierCls: 'is-tier-apex',
      dmg: 44,
      barrelDmg: 12,
      rate: 2.25,
      shots: 5,
      spread: 0.24,
      speed: 1.95,
      splash: 0.28,
      homing: true,
      hasApache: true,
      hasJets: 2,
      hasPlasmaShield: true,
      color: '#fb7185',
      glow: '#ffe4e6',
      style: 'mlrs',
    },
    {
      lv: 10,
      icon: '🛰️',
      name: '6G 轨道天基激光炮 × 战机总攻',
      tierCls: 'is-tier-apex',
      dmg: 54,
      barrelDmg: 16,
      rate: 2.45,
      shots: 5,
      spread: 0.22,
      speed: 2.3,
      splash: 0.32,
      pierce: 4,
      homing: true,
      hasApache: true,
      hasJets: 3,
      hasPlasmaShield: true,
      hasOrbital: true,
      color: '#38bdf8',
      glow: '#fef08a',
      style: 'orbital_shell',
    },
  ];

  // 6 Distinct Enemy Troop Archetypes
  const ENEMY_TYPES = {
    zombie: {
      name: '早会僵尸',
      hp: 24,
      speed: 0.125,
      radius: 0.095,
      dmg: 1,
      score: 10,
    },
    runner: {
      name: '加急 DDL 冲刺狗',
      hp: 17,
      speed: 0.195,
      radius: 0.088,
      dmg: 1,
      score: 12,
    },
    shield: {
      name: 'PPT 铁盾兵',
      hp: 96,
      speed: 0.095,
      radius: 0.118,
      dmg: 1,
      score: 22,
    },
    drone: {
      name: '需求变更无人机',
      hp: 40,
      speed: 0.135,
      radius: 0.105,
      dmg: 1,
      score: 18,
      aerial: true,
    },
    brute: {
      name: '跨部门巨像',
      hp: 220,
      speed: 0.084,
      radius: 0.135,
      dmg: 2,
      score: 35,
    },
    apc: {
      name: '周报重装战车',
      hp: 310,
      speed: 0.072,
      radius: 0.148,
      dmg: 2,
      score: 50,
      firesBolts: true,
    },
  };

  const BOSS_QUIPS = [
    '跨季度需求先排进今晚！',
    '99+ 未读全体拉齐一下！',
    '这个改动很简单顺手做了吧！',
    '周日晚上先开个预对齐会！',
    'PPT 风格再换回第一版！',
  ];

  function getLaneIndex(wx) {
    if (wx < -1 / 3) return 0;
    if (wx > 1 / 3) return 2;
    return 1;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function rand(lo, hi) {
    return lo + Math.random() * (hi - lo);
  }

  function safeR(r) {
    return Math.max(0.5, Number.isFinite(r) ? r : 0.5);
  }

  function escapeHtml(s) {
    if (window.LJQuizCore && typeof window.LJQuizCore.escapeHtml === 'function') {
      return window.LJQuizCore.escapeHtml(s);
    }
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==========================================================================
  // 2. Procedural WebAudio SFX Engine (Toggleable · 10 Distinct Weapon Profiles)
  // ==========================================================================
  let audioCtx = null;
  let sfxOn = true;
  let lastShootSfx = 0;
  let lastPopSfx = 0;
  let lastHitSfx = 0;

  function ensureAudio() {
    if (!sfxOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try { audioCtx = new Ctx(); } catch { return null; }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(fStart, fEnd, dur, type, vol, delay = 0) {
    const c = ensureAudio();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(Math.max(35, fStart), now);
    if (fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(35, fEnd), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + Math.min(0.008, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(dur, vol, freq = 800, filterType = 'highpass', delay = 0) {
    const c = ensureAudio();
    if (!c) return;
    const now = c.currentTime + delay;
    const len = Math.max(256, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, now);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.015);
  }

  function sfxLaneClick() {
    tone(520, 760, 0.036, 'triangle', 0.032);
  }

  function sfxShoot(lv) {
    const now = performance.now();
    if (now - lastShootSfx < 66) return;
    lastShootSfx = now;
    if (lv <= 1) {
      tone(580, 320, 0.045, 'triangle', 0.038);
    } else if (lv === 2) {
      tone(460, 160, 0.042, 'sawtooth', 0.034);
      noiseBurst(0.026, 0.026, 1600);
    } else if (lv === 3) {
      tone(220, 75, 0.075, 'sawtooth', 0.048);
      noiseBurst(0.06, 0.045, 700);
    } else if (lv === 4) {
      tone(190, 62, 0.11, 'sawtooth', 0.055);
      noiseBurst(0.085, 0.042, 500, 'lowpass');
    } else if (lv === 5) {
      tone(540, 190, 0.035, 'square', 0.032);
      noiseBurst(0.024, 0.035, 1900);
    } else if (lv <= 8) {
      // 120mm heavy tank cannon thump
      tone(140, 42, 0.14, 'sawtooth', 0.065);
      noiseBurst(0.11, 0.055, 620, 'lowpass');
    } else if (lv === 9) {
      // MLRS rocket salvo
      tone(260, 88, 0.09, 'sawtooth', 0.046);
      noiseBurst(0.08, 0.042, 950, 'bandpass');
    } else {
      // 6G orbital cannon + pulse
      tone(980, 290, 0.085, 'sawtooth', 0.044);
      tone(660, 1320, 0.06, 'sine', 0.03);
    }
  }

  function sfxShieldPing() {
    const now = performance.now();
    if (now - lastHitSfx < 65) return;
    lastHitSfx = now;
    tone(1120, 1640, 0.042, 'triangle', 0.028);
  }

  function sfxEnemyPop(isHeavy) {
    const now = performance.now();
    if (now - lastPopSfx < 52) return;
    lastPopSfx = now;
    if (isHeavy) {
      tone(150, 45, 0.2, 'sawtooth', 0.075);
      noiseBurst(0.16, 0.07, 520, 'lowpass');
    } else {
      tone(300, 640, 0.05, 'sine', 0.04);
      tone(860, 1280, 0.04, 'triangle', 0.024, 0.015);
    }
  }

  function sfxJetFlyby() {
    noiseBurst(0.42, 0.065, 1100, 'bandpass');
    tone(420, 140, 0.36, 'sawtooth', 0.042);
  }

  function sfxOrbitalBeam() {
    tone(180, 880, 0.14, 'sine', 0.07);
    tone(720, 160, 0.42, 'sawtooth', 0.06, 0.08);
    noiseBurst(0.32, 0.06, 1500, 'bandpass', 0.06);
  }

  function sfxUpgrade(isDouble) {
    const notes = isDouble
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => tone(f, f * 1.015, 0.17, 'triangle', 0.075, idx * 0.048));
    noiseBurst(0.09, 0.036, 2200, 'highpass', 0.04);
  }

  function sfxGateWrong() {
    tone(220, 145, 0.22, 'sawtooth', 0.085, 0);
    tone(175, 105, 0.26, 'sawtooth', 0.085, 0.11);
    noiseBurst(0.18, 0.07, 1600, 'highpass', 0.02);
  }

  function sfxPlayerHurt() {
    tone(175, 72, 0.16, 'sawtooth', 0.085);
    noiseBurst(0.12, 0.07, 460, 'lowpass');
  }

  function sfxBarricadeBreach(isHeavy = false) {
    // Deep sub-bass wall detonation boom + urgent metallic breach alarm!
    tone(isHeavy ? 115 : 132, 30, isHeavy ? 0.42 : 0.32, 'sawtooth', isHeavy ? 0.12 : 0.095, 0);
    tone(88, 26, isHeavy ? 0.45 : 0.34, 'sine', isHeavy ? 0.11 : 0.09, 0.015);
    noiseBurst(isHeavy ? 0.36 : 0.26, isHeavy ? 0.11 : 0.09, 420, 'lowpass', 0);
    noiseBurst(0.18, 0.06, 1800, 'bandpass', 0.03);
    // Unmistakable two-pulse breach warning siren
    tone(640, 460, 0.11, 'square', 0.055, 0.06);
    tone(640, 420, 0.14, 'square', 0.055, 0.19);
  }

  function sfxBarrelBreak() {
    tone(160, 48, 0.22, 'sawtooth', 0.085);
    noiseBurst(0.16, 0.075, 450, 'lowpass');
    tone(587.33, 880, 0.14, 'triangle', 0.065, 0.06);
    tone(880, 1174.66, 0.16, 'sine', 0.065, 0.12);
  }

  function sfxBossSiren() {
    tone(150, 220, 0.28, 'sawtooth', 0.085, 0);
    tone(220, 145, 0.28, 'sawtooth', 0.085, 0.28);
    tone(150, 220, 0.28, 'sawtooth', 0.085, 0.56);
    tone(220, 145, 0.34, 'sawtooth', 0.085, 0.84);
  }

  function sfxBossLaserCharge() {
    tone(240, 740, 0.35, 'sine', 0.045);
  }

  function sfxBossLaserFire() {
    tone(560, 95, 0.34, 'sawtooth', 0.08);
    noiseBurst(0.28, 0.07, 900, 'bandpass');
  }

  function sfxVictory() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    fanfare.forEach((f, i) => tone(f, f, i === fanfare.length - 1 ? 0.42 : 0.14, 'triangle', 0.08, i * 0.085));
    noiseBurst(0.2, 0.055, 1400, 'highpass', 0.1);
  }

  function sfxDefeat() {
    const notes = [392, 369.99, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => tone(f, f * 0.94, i === notes.length - 1 ? 0.46 : 0.18, 'sawtooth', 0.068, i * 0.16));
  }

  // ==========================================================================
  // 3. Decluttered Mobile-First DOM inside #panel-bridge-rush
  // ==========================================================================
  host.innerHTML = `
    <div class="br-root ljq-dark">
      <div class="br-hud">
        <div class="br-hud-left">
          <div class="br-hearts" id="br-hearts" aria-label="生命值"></div>
          <div class="br-wep-pill is-tier-low" id="br-wep-pill">
            <span class="br-wep-lv" id="br-wep-lv">Lv.1</span>
            <span class="br-wep-name" id="br-wep-name">☕ 键盘点射手</span>
          </div>
        </div>
        <div class="br-hud-right">
          <span class="br-wave-tag" id="br-wave-tag">W1/6</span>
          <button type="button" class="br-icon-btn" id="br-pause-btn" aria-label="暂停或继续" title="暂停 / 继续">⏸</button>
          <button type="button" class="br-icon-btn" id="br-sfx-btn" aria-label="开关音效" title="音效开关">🔊</button>
          <button type="button" class="br-icon-btn" id="br-restart-btn" aria-label="重新开始" title="重新开始">↺</button>
        </div>
      </div>

      <div class="br-top-banner" id="br-top-banner" aria-live="polite"></div>

      <div class="br-cabinet" id="br-cabinet">
        <canvas class="br-canvas" id="br-canvas"></canvas>

        <div class="br-overlay" id="br-start-overlay">
          <div class="br-card">
            <span class="br-kicker">BRIDGE RUSH V4 · 3道防线 × 10阶进化</span>
            <h2>🔫 向「周一」开炮！</h2>
            <p class="br-sub">🛡️ 守住 3 道后方防线：漏掉的敌兵会直接炸掉血量！左右切道清兵、答对真相门一路进化到坦克与战机，撑过 6 波迎战周一航母 Boss！</p>
            <div class="br-tier-preview">
              <span>☕ 键盘点射</span>
              <span>🛡️ 120mm 坦克</span>
              <span>✈️ 隐身战机</span>
              <span>🛰️ 6G 轨道炮</span>
            </div>
            <button type="button" class="br-fire-btn" id="br-start-btn">🔫 立刻开火</button>
            <div class="br-key-hint">滑屏拖动 / 点下方切道键 · 键盘 ←/→、1/2/3、4 触发命运轮盘</div>
          </div>
        </div>

        <div class="br-overlay" id="br-pause-overlay" hidden>
          <div class="br-card">
            <span class="br-kicker">TACTICAL PAUSE</span>
            <h2>⏸ 战斗已暂停</h2>
            <p class="br-sub">喘口气，马上重回大桥继续轰炸周一！</p>
            <button type="button" class="br-fire-btn" id="br-resume-btn">▶ 继续战斗</button>
            <button type="button" class="br-ghost-btn" id="br-pause-restart-btn">↺ 重新开一局</button>
          </div>
        </div>

        <div class="br-overlay" id="br-post-overlay" hidden>
          <div class="br-card" id="br-post-card"></div>
        </div>
      </div>

      <div class="br-controls">
        <button type="button" class="br-idk-btn" id="br-idk-btn" disabled>
          <span>🎲 我不知道 / 谁在乎</span>
          <span class="br-idk-chip" id="br-idk-chip">答题门出现时可用</span>
        </button>

        <div class="br-lane-pad" role="group" aria-label="3车道单手切道">
          <button type="button" class="br-lane-btn" data-lane="0" id="br-lane-0">
            <span class="br-lane-warn" aria-hidden="true">⚠️ 漏兵</span>
            <span class="br-lane-dir">◀ 左道</span>
            <small class="br-lane-ans" id="br-lane-ans-0"></small>
          </button>
          <button type="button" class="br-lane-btn is-active" data-lane="1" id="br-lane-1">
            <span class="br-lane-warn" aria-hidden="true">⚠️ 漏兵</span>
            <span class="br-lane-dir">● 中道</span>
            <small class="br-lane-ans" id="br-lane-ans-1"></small>
          </button>
          <button type="button" class="br-lane-btn" data-lane="2" id="br-lane-2">
            <span class="br-lane-warn" aria-hidden="true">⚠️ 漏兵</span>
            <span class="br-lane-dir">右道 ▶</span>
            <small class="br-lane-ans" id="br-lane-ans-2"></small>
          </button>
        </div>
      </div>
    </div>
  `;

  // DOM References
  const heartsEl = host.querySelector('#br-hearts');
  const wepPillEl = host.querySelector('#br-wep-pill');
  const wepLvEl = host.querySelector('#br-wep-lv');
  const wepNameEl = host.querySelector('#br-wep-name');
  const waveTagEl = host.querySelector('#br-wave-tag');
  const pauseBtn = host.querySelector('#br-pause-btn');
  const sfxBtn = host.querySelector('#br-sfx-btn');
  const restartBtn = host.querySelector('#br-restart-btn');
  const topBannerEl = host.querySelector('#br-top-banner');
  const cabinetEl = host.querySelector('#br-cabinet');
  const canvas = host.querySelector('#br-canvas');
  const ctx = canvas.getContext('2d');
  const startOverlay = host.querySelector('#br-start-overlay');
  const pauseOverlay = host.querySelector('#br-pause-overlay');
  const postOverlay = host.querySelector('#br-post-overlay');
  const postCard = host.querySelector('#br-post-card');
  const startBtn = host.querySelector('#br-start-btn');
  const resumeBtn = host.querySelector('#br-resume-btn');
  const pauseRestartBtn = host.querySelector('#br-pause-restart-btn');
  const idkBtn = host.querySelector('#br-idk-btn');
  const idkChipEl = host.querySelector('#br-idk-chip');
  const laneBtns = [
    host.querySelector('#br-lane-0'),
    host.querySelector('#br-lane-1'),
    host.querySelector('#br-lane-2'),
  ];
  const laneAnsEls = [
    host.querySelector('#br-lane-ans-0'),
    host.querySelector('#br-lane-ans-1'),
    host.querySelector('#br-lane-ans-2'),
  ];

  // ==========================================================================
  // 4. Canvas Projection & Helpers
  // ==========================================================================
  let W = 374;
  let H = 460;
  let DPR = 1;

  function safeRoundRect(c, x, y, w, h, r) {
    const sw = Math.max(0, w);
    const sh = Math.max(0, h);
    const sr = Math.max(0, Math.min(Array.isArray(r) ? r[0] : (r || 0), sw * 0.5, sh * 0.5));
    if (typeof c.roundRect === 'function') {
      c.roundRect(x, y, sw, sh, sr);
      return;
    }
    c.moveTo(x + sr, y);
    c.arcTo(x + sw, y, x + sw, y + sh, sr);
    c.arcTo(x + sw, y + sh, x, y + sh, sr);
    c.arcTo(x, y + sh, x, y, sr);
    c.arcTo(x, y, x + sw, y, sr);
    c.closePath();
  }

  function resizeCanvas() {
    const rect = cabinetEl.getBoundingClientRect();
    if (!rect || rect.width < 10 || rect.height < 10) return;
    W = Math.round(rect.width);
    H = Math.round(rect.height);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(W * DPR));
    canvas.height = Math.max(1, Math.round(H * DPR));
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function roadHalfW(z) {
    const cz = clamp(z, -0.1, 1.15);
    return W * (0.34 + 0.125 * cz);
  }

  function screenY(z) {
    const cz = clamp(z, -0.1, 1.18);
    return H * (0.05 + 0.95 * (0.72 * cz + 0.28 * cz * cz));
  }

  function perspScale(z) {
    const cz = clamp(z, 0, 1.15);
    return 0.58 + 0.48 * cz;
  }

  function worldToScreen(wx, wz) {
    const hw = roadHalfW(wz);
    return {
      x: W * 0.5 + wx * hw,
      y: screenY(wz),
      s: perspScale(wz),
      hw,
    };
  }

  // Ambient sparks rising near bridge rails
  const embers = [];
  for (let i = 0; i < 28; i++) {
    embers.push({
      side: i % 2 === 0 ? -1 : 1,
      edgeJitter: rand(0.015, 0.11),
      y: rand(0, 1),
      vy: rand(0.07, 0.2),
      size: rand(1.6, 4.4),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.35, 0.85),
    });
  }

  // ==========================================================================
  // 5. Quiz Session & Game State
  // ==========================================================================
  let quizSession = null;
  function ensureSession() {
    if (!quizSession && window.LJQuizCore && typeof window.LJQuizCore.createSession === 'function') {
      quizSession = window.LJQuizCore.createSession({
        gameId: 'bridge-rush',
        gameName: '🔫 向周一开炮',
      });
    }
    return quizSession;
  }

  let state = 'idle'; // 'idle' | 'playing' | 'victory' | 'defeat'
  let userPaused = false;
  let roulettePaused = false;
  let time = 0;
  let scrollOffset = 0;
  let rafId = null;
  let lastTs = 0;

  let playerX = 0;
  let targetX = 0;
  let playerVelX = 0;
  let lastHighlightedLane = 1;
  let movedOnce = false;

  let hp = MAX_HP;
  let invulnTimer = 0;
  let shieldTimer = 0;
  let weaponLv = 1;
  let maxWeaponReached = 1;
  let overdriveTimer = 0;
  let overheatTimer = 0;
  let enemyFrenzyTimer = 0;
  let recoilAmt = 0;
  let fireCooldown = 0;
  let apacheCooldown = 0;
  let jetAutoCooldown = 0;
  let orbitalCooldown = 0;

  // Progression & Boss Approach
  let bossProgress = 0; // 0 .. 100
  let wave = 1; // 1..6 then 7 = BOSS
  let inBoss = false;
  let dividerFade = 1;
  let nextEnemySpawn = 0.85;
  let nextBarrelSpawn = 4.2;
  let nextGateTimer = 5.4;
  let gatesSpawned = 0;
  let lastRightLane = -1;
  let sameRightLaneStreak = 0;
  let wrongStreak = 0;
  let kills = 0;
  let leaksCount = 0;
  let lastDamageCause = 'collision';
  let lastEndOutcome = null;

  // Defense Barricade & Danger-Lane State
  let barricadeImpact = [0, 0, 0];
  let laneDanger = [0, 0, 0];
  let lastLaneDanger = [false, false, false];
  let barricadeBlasts = []; // { wx, wz, lane, isHeavy, life, maxLife }
  let vignetteAlpha = 0;
  let breachInvulnTimer = 0;
  let heartsDamageTimer = null;
  let prevRenderedHp = MAX_HP;

  // Active World Entities
  let bullets = [];
  let enemyBolts = [];
  let enemies = [];
  let barrels = [];
  let activeGate = null; // { z, vz, q, lanes: [{label, origIdx, isIdk}], rightLane, resolved, bossGate }
  let boss = null;
  let bossBeams = []; // { lane, state: 'telegraph'|'fire', timer, maxTimer, hitDone }
  let airstrikes = []; // { jets: [{wx, wz, vz, targetBoss}], bombTimer, dmg, isMega }
  let orbitalBeams = []; // { wx, life, maxLife, dmgTick, isMega }
  let shockwaves = []; // { x, y, r, maxR, color, life, maxLife, lw }
  let particles = [];
  let floatTexts = [];
  let fireworks = [];

  // Visual Juice
  let shakeMag = 0;
  let flashColor = null;
  let flashAlpha = 0;
  let upgradeBadge = null; // { title, sub, tone, life, maxLife }
  let victoryDelay = 0;
  let bannerMode = ''; // track last rendered top banner mode to avoid DOM thrash

  // Input State
  const keys = { left: false, right: false };
  let pointerActive = false;
  let activePointerId = null;

  // ==========================================================================
  // 6. HUD, Top Banner & Control Deck Sync
  // ==========================================================================
  function syncHearts(pulseHit = false) {
    let html = '';
    for (let i = 0; i < MAX_HP; i++) {
      const lost = i >= hp;
      const newlyLost = pulseHit && i >= hp && i < prevRenderedHp;
      const cls = `br-heart${lost ? ' is-lost' : ''}${newlyLost ? ' is-hit' : ''}`;
      html += `<span class="${cls}">❤️</span>`;
    }
    prevRenderedHp = hp;
    heartsEl.innerHTML = html;
    heartsEl.classList.toggle('is-low-hp', state === 'playing' && hp > 0 && hp <= 2);
    if (pulseHit) {
      heartsEl.classList.remove('is-damaged');
      void heartsEl.offsetWidth; // restart CSS shake + crimson flash animation
      heartsEl.classList.add('is-damaged');
      if (heartsDamageTimer) clearTimeout(heartsDamageTimer);
      heartsDamageTimer = setTimeout(() => {
        heartsEl.classList.remove('is-damaged');
        heartsDamageTimer = null;
      }, 540);
    }
  }

  function syncHud() {
    const w = WEAPONS[weaponLv] || WEAPONS[1];
    wepLvEl.textContent = `Lv.${w.lv}`;
    wepNameEl.textContent = `${w.icon} ${w.name}${overdriveTimer > 0 ? ' ⚡' : ''}`;
    wepPillEl.className = `br-wep-pill ${w.tierCls}${overheatTimer > 0 ? ' is-overheat' : ''}`;

    waveTagEl.textContent = inBoss ? 'BOSS' : `W${wave}/${CAMPAIGN_WAVES}`;
    waveTagEl.classList.toggle('is-boss', inBoss);

    pauseBtn.textContent = userPaused ? '▶' : '⏸';
    pauseBtn.classList.toggle('is-paused', userPaused);
    syncHearts();
  }

  function syncLaneButtons(force = false) {
    const curLane = getLaneIndex(playerX);
    if (!force && curLane === lastHighlightedLane) return;
    lastHighlightedLane = curLane;
    for (let i = 0; i < 3; i++) {
      laneBtns[i].classList.toggle('is-active', i === curLane);
    }
  }

  function syncLaneDangerButtons(forceClear = false) {
    for (let i = 0; i < 3; i++) {
      const isDang = !forceClear && state === 'playing' && laneDanger[i] > 0;
      if (forceClear || isDang !== lastLaneDanger[i]) {
        lastLaneDanger[i] = isDang;
        laneBtns[i].classList.toggle('is-danger', isDang);
      }
    }
  }

  function syncGateControls(g) {
    const live = !!(g && !g.resolved && state === 'playing');
    for (let i = 0; i < 3; i++) {
      const laneOpt = live ? g.lanes[i] : null;
      laneBtns[i].classList.toggle('has-ans', live);
      laneBtns[i].classList.toggle('is-idk-lane', !!(laneOpt && laneOpt.isIdk));
      laneAnsEls[i].textContent = laneOpt ? laneOpt.label : '';
    }
    idkBtn.disabled = !live;
    idkBtn.classList.toggle('is-ready', live);
    idkChipEl.textContent = live ? '命运轮盘 · 按 4' : '答题门出现时可用';
  }

  function renderTopBanner(force = false) {
    // Mode 1: Active Quiz Gate Question Banner (ABOVE bridge, never covers Canvas!)
    if (state === 'playing' && activeGate && !activeGate.resolved) {
      const q = activeGate.q;
      const key = `q_${q.id}_${activeGate.bossGate ? 1 : 0}`;
      const prog = clamp((SQUAD_Z - 0.03 - activeGate.z) / (SQUAD_Z - 0.07), 0, 1);

      if (bannerMode !== key || force) {
        bannerMode = key;
        topBannerEl.className = `br-top-banner is-question${q.difficulty === 'hard' ? ' is-hard' : ''}`;
        const diffPill = window.LJQuizCore
          ? window.LJQuizCore.renderDiffPill(q.difficulty)
          : `<span class="ljq-diff-pill ljq-diff-medium">${escapeHtml(q.difficulty || '中级')}</span>`;
        const bonusChip = q.difficulty === 'hard'
          ? `<span class="br-q-bonus">${activeGate.bossGate ? '🔥 2×重炮轰炸' : '🔥 答对+2阶'}</span>`
          : (activeGate.bossGate ? `<span class="br-q-bonus">✈️ 战机空袭补给</span>` : '');
        topBannerEl.innerHTML = `
          <div class="br-q-top">
            <div class="br-q-pills">${diffPill}${bonusChip}</div>
            <div class="br-q-text">${escapeHtml(q.shortQ || q.q)}</div>
          </div>
          <div class="br-q-timer-bar"><div class="br-q-timer-fill" id="br-q-timer-fill"></div></div>
        `;
      }
      const fill = topBannerEl.querySelector('#br-q-timer-fill');
      if (fill) {
        fill.style.width = `${Math.round(prog * 100)}%`;
        fill.classList.toggle('is-urgent', prog < 0.25);
      }
      return;
    }

    // Mode 2: Boss Active Compact Status (Boss segmented HP bar is also on Canvas!)
    if (state === 'playing' && inBoss && boss && !boss.dead) {
      const pct = Math.max(0, Math.ceil((boss.hp / boss.maxHp) * 100));
      if (bannerMode !== 'boss_live' || force) {
        bannerMode = 'boss_live';
        topBannerEl.className = 'br-top-banner is-boss-live';
        topBannerEl.innerHTML = `
          <div class="br-banner-row">
            <span class="br-boss-meta">🛸 周一终极航母 · 跨季度超巨型需求母舰</span>
            <span class="br-boss-pct" id="br-boss-pct-txt">${pct}%</span>
          </div>
          <div class="br-prog-track"><div class="br-prog-fill is-boss-hp" id="br-boss-prog-fill" style="width:${pct}%"></div></div>
        `;
      } else {
        const pctEl = topBannerEl.querySelector('#br-boss-pct-txt');
        const barEl = topBannerEl.querySelector('#br-boss-prog-fill');
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
      }
      return;
    }

    // Mode 3: Boss Approach Progress Bar (Smooth, honest, steady across 6 waves!)
    const pct = Math.min(100, Math.floor(bossProgress));
    if (bannerMode !== 'approach' || force) {
      bannerMode = 'approach';
      topBannerEl.className = 'br-top-banner';
      topBannerEl.innerHTML = `
        <div class="br-banner-row">
          <span class="br-boss-meta" id="br-approach-lbl">🛸 第 ${wave}/${CAMPAIGN_WAVES} 波 · 距离周一航母 Boss：${pct}%</span>
          <span class="br-boss-pct" id="br-approach-kills">💥 击溃 ${kills}</span>
        </div>
        <div class="br-prog-track"><div class="br-prog-fill" id="br-approach-fill" style="width:${pct}%"></div></div>
      `;
    } else {
      const lbl = topBannerEl.querySelector('#br-approach-lbl');
      const kEl = topBannerEl.querySelector('#br-approach-kills');
      const bar = topBannerEl.querySelector('#br-approach-fill');
      if (lbl) lbl.textContent = `🛸 第 ${wave}/${CAMPAIGN_WAVES} 波 · 距离周一航母 Boss：${pct}%`;
      if (kEl) kEl.textContent = `💥 击溃 ${kills}`;
      if (bar) bar.style.width = `${pct}%`;
    }
  }

  // ==========================================================================
  // 7. Visual Effects & Spawners
  // ==========================================================================
  function triggerFlash(color, alpha) {
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, alpha);
  }

  function addShake(mag) {
    shakeMag = Math.min(18, Math.max(shakeMag, mag));
  }

  function showUpgradeBadge(title, sub, tone = 'good', duration = 2.15) {
    upgradeBadge = { title, sub, tone, life: duration, maxLife: duration };
  }

  function spawnShockwave(wx, wz, maxR, color, lw = 3.2) {
    const p = worldToScreen(wx, wz);
    shockwaves.push({
      x: p.x,
      y: p.y,
      r: 4,
      maxR: Math.max(18, maxR * p.s),
      color,
      lw,
      life: 0.36,
      maxLife: 0.36,
    });
  }

  function spawnParticles(wx, wz, color, count, speedScale = 1, shape = null) {
    const p = worldToScreen(wx, wz);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = rand(36, 175) * speedScale;
      particles.push({
        x: p.x + rand(-8, 8),
        y: p.y + rand(-8, 8),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(18, 66),
        r: rand(2.2, 6.2),
        color,
        life: rand(0.26, 0.62),
        maxLife: 0.62,
        gravity: rand(150, 300),
        shape: shape || (Math.random() < 0.32 ? 'square' : 'circle'),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-8, 8),
      });
    }
  }

  function spawnSmokePuff(wx, wz, count = 2) {
    const p = worldToScreen(wx, wz);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: p.x + rand(-5, 5),
        y: p.y + rand(-4, 4),
        vx: rand(-18, 18),
        vy: rand(-26, -6),
        r: rand(4.5, 9.5) * p.s,
        color: 'rgba(203, 213, 225, 0.55)',
        life: rand(0.22, 0.42),
        maxLife: 0.42,
        gravity: -20,
        shape: 'smoke',
      });
    }
  }

  function spawnFloatText(wx, wz, text, color = '#fde047', size = 14, duration = 0.95) {
    const p = worldToScreen(wx, wz);
    floatTexts.push({
      x: clamp(p.x + rand(-8, 8), 54, W - 54),
      y: p.y - 14,
      vy: -56,
      text,
      color,
      size,
      life: duration,
      maxLife: duration,
    });
  }

  function spawnEnemy(typeKey, laneIdx, opts = {}) {
    const def = ENEMY_TYPES[typeKey] || ENEMY_TYPES.zombie;
    const wScale = inBoss ? 2.15 : (1 + (wave - 1) * 0.22);
    const hpVal = (opts.hpOverride || def.hp * wScale) * rand(0.92, 1.08);
    const center = LANE_CENTERS[laneIdx];
    const wx = clamp(
      center + (opts.offsetX != null ? opts.offsetX : rand(-0.14, 0.14)),
      LANE_BOUNDS[laneIdx] + 0.08,
      LANE_BOUNDS[laneIdx + 1] - 0.08
    );

    enemies.push({
      type: typeKey,
      lane: laneIdx,
      wx,
      baseWx: center,
      wz: opts.startZ != null ? opts.startZ : 0.02,
      hp: hpVal,
      maxHp: hpVal,
      speed: def.speed * (opts.speedMult || 1),
      radius: def.radius,
      dmg: def.dmg,
      score: def.score,
      aerial: !!def.aerial,
      firesBolts: !!def.firesBolts,
      boltTimer: rand(1.6, 2.7),
      phase: rand(0, Math.PI * 2),
      hitFlash: 0,
      shieldFlash: 0,
    });
  }

  function spawnWaveGroup() {
    // Rich 6-Wave Escalating Bridge Campaign (W1 -> W6)
    const lanes = [0, 1, 2];
    const l1 = lanes[Math.floor(Math.random() * 3)];
    const l2 = (l1 + 1 + Math.floor(Math.random() * 2)) % 3;
    const l3 = 3 - l1 - l2;

    if (wave === 1) {
      // Wave 1: Fair opener — learn 3-lane defense & lane clearing!
      spawnEnemy('zombie', l1, { startZ: 0.02, speedMult: 0.90 });
      spawnEnemy('zombie', l1, { startZ: 0.09, speedMult: 0.90 });
      if (Math.random() < 0.5) {
        spawnEnemy('runner', l2, { startZ: 0.03, speedMult: 0.85 });
      }
    } else if (wave === 2) {
      // Wave 2: Introduces PPT Shield & Demand-Change Quadcopter Drone!
      spawnEnemy('shield', l1, { startZ: 0.03, speedMult: 0.95 });
      spawnEnemy('zombie', l1, { startZ: 0.10, speedMult: 0.95 });
      spawnEnemy(Math.random() < 0.62 ? 'drone' : 'runner', l2, { startZ: 0.04 });
      if (Math.random() < 0.45) spawnEnemy('zombie', l2, { startZ: 0.11 });
    } else if (wave === 3) {
      // Wave 3: Introduces Cross-Department Brute (-2 HP heavy threat)!
      const roll = Math.random();
      if (roll < 0.55) {
        spawnEnemy('brute', l1, { startZ: 0.02 });
        spawnEnemy('drone', l2, { startZ: 0.05 });
        spawnEnemy('runner', l3, { startZ: 0.07, speedMult: 0.94 });
      } else {
        spawnEnemy('shield', l1, { startZ: 0.02 });
        spawnEnemy('shield', l2, { startZ: 0.05 });
        spawnEnemy('drone', l1, { startZ: 0.10 });
        spawnEnemy('runner', l2, { startZ: 0.12 });
      }
    } else if (wave === 4) {
      // Wave 4: Introduces Weekly-Report Armored APC!
      const roll = Math.random();
      if (roll < 0.52) {
        spawnEnemy('apc', l1, { startZ: 0.02 });
        spawnEnemy('drone', l2, { startZ: 0.05 });
        spawnEnemy('runner', l3, { startZ: 0.06 });
      } else {
        spawnEnemy('brute', l1, { startZ: 0.02 });
        spawnEnemy('shield', l2, { startZ: 0.04 });
        spawnEnemy('drone', l3, { startZ: 0.06 });
        spawnEnemy('zombie', l1, { startZ: 0.10 });
      }
    } else if (wave === 5) {
      // Wave 5: Heavy Armored Combined-Arms (Prime Tank / Apache / Jet playground!)
      const roll = Math.random();
      if (roll < 0.5) {
        spawnEnemy('apc', l1, { startZ: 0.02 });
        spawnEnemy('brute', l2, { startZ: 0.04 });
        spawnEnemy('drone', l3, { startZ: 0.06 });
        spawnEnemy('runner', l3, { startZ: 0.12 });
      } else {
        spawnEnemy('shield', l1, { startZ: 0.02 });
        spawnEnemy('apc', l2, { startZ: 0.03 });
        spawnEnemy('drone', l1, { startZ: 0.09 });
        spawnEnemy('drone', l3, { startZ: 0.06 });
      }
    } else {
      // Wave 6: Final Pre-Boss Blitz ("总攻前夜") — full 3-lane armored surge!
      const roll = Math.random();
      if (roll < 0.5) {
        spawnEnemy('apc', l1, { startZ: 0.02 });
        spawnEnemy('brute', l2, { startZ: 0.03 });
        spawnEnemy('shield', l3, { startZ: 0.04 });
        spawnEnemy('drone', l2, { startZ: 0.10 });
        spawnEnemy('runner', l3, { startZ: 0.11 });
      } else {
        spawnEnemy('brute', l1, { startZ: 0.02 });
        spawnEnemy('apc', l2, { startZ: 0.02 });
        spawnEnemy('drone', l3, { startZ: 0.04 });
        spawnEnemy('runner', l1, { startZ: 0.09 });
        spawnEnemy('shield', l3, { startZ: 0.11 });
      }
    }
  }

  function spawnPunishmentSquad(extraHeavy = false) {
    for (let l = 0; l < 3; l++) {
      spawnEnemy(l === 1 && (wave >= 3 || extraHeavy) ? 'brute' : 'runner', l, {
        startZ: 0.03 + l * 0.02,
        speedMult: 1.24,
      });
      if (extraHeavy || wrongStreak >= 2) {
        spawnEnemy(l === 0 ? 'shield' : 'drone', l, {
          startZ: 0.11,
          speedMult: 1.18,
        });
      }
    }
  }

  function spawnSupplyBarrel(laneIdx, forceReward = null) {
    const lane = laneIdx != null ? laneIdx : Math.floor(Math.random() * 3);
    let reward = forceReward;
    if (!reward) {
      const pool = [];
      if (hp < MAX_HP) {
        pool.push({ type: 'heal', label: '❤️ 维修+1', icon: '❤️' });
      }
      pool.push({ type: 'overdrive', dur: 4.5, label: '🔥 狂暴', icon: '🔥' });
      pool.push({ type: 'airstrike', label: '✈️ 空袭', icon: '✈️' });
      if (weaponLv < 8 && Math.random() < 0.5) {
        pool.push({ type: 'weapon', label: '⬆️ 火力+1', icon: '⬆️' });
      }
      reward = pool[Math.floor(Math.random() * pool.length)];
    }
    const barrelHp = Math.round(15 + wave * 11 + weaponLv * 4);
    barrels.push({
      lane,
      wx: LANE_CENTERS[lane],
      wz: 0.03,
      hp: barrelHp,
      maxHp: barrelHp,
      vz: 0.125,
      reward,
      hitFlash: 0,
      jiggle: 0,
    });
  }

  // ==========================================================================
  // 8. Allied Air Support & 6G Orbital Strikes
  // ==========================================================================
  function triggerJetAirstrike(jetCount = 2, dmgPerBomb = 135, isMega = false) {
    sfxJetFlyby();
    const jets = [];
    const xs = jetCount === 3 ? [-0.62, 0, 0.62] : jetCount === 2 ? [-0.46, 0.46] : [0];
    xs.forEach((wx, idx) => {
      jets.push({
        wx,
        wz: 1.14 + idx * 0.08,
        vz: -1.42,
        bombCooldown: 0.08 + idx * 0.06,
      });
    });
    airstrikes.push({ jets, dmg: dmgPerBomb, isMega, bossHitDone: false });
  }

  function triggerOrbitalLaser(wx, isMega = false) {
    sfxOrbitalBeam();
    addShake(isMega ? 11 : 6);
    orbitalBeams.push({
      wx: clamp(wx, -0.75, 0.75),
      life: isMega ? 1.05 : 0.72,
      maxLife: isMega ? 1.05 : 0.72,
      tickTimer: 0,
      isMega,
    });
  }

  function applyAirstrikeBlast(wx, wz, radius, dmg, isMega) {
    spawnShockwave(wx, wz, isMega ? 95 : 64, isMega ? '#fde047' : '#fb923c', isMega ? 4.2 : 3);
    spawnParticles(wx, wz, '#fb923c', isMega ? 18 : 11, 1.3);
    spawnParticles(wx, wz, '#fde047', isMega ? 12 : 7, 1.0);
    addShake(isMega ? 8 : 4.5);

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot(e.wx - wx, (e.wz - wz) * 1.35) < radius) {
        damageEnemy(e, i, dmg, '#fde047');
      }
    }
    if (boss && !boss.dead && Math.abs(boss.wz - wz) < 0.28) {
      damageBoss(dmg * 1.15, wx, wz);
    }
  }

  // ==========================================================================
  // 9. Unified 72-Question Quiz Gate Builder + Option D Roulette Pause/Resume
  // ==========================================================================
  function pickDifficultyForMoment() {
    if (inBoss) {
      return Math.random() < 0.58 ? 'hard' : 'medium';
    }
    if (gatesSpawned === 0) return 'easy';
    if (gatesSpawned === 1) return Math.random() < 0.6 ? 'easy' : 'medium';
    if (gatesSpawned <= 3) return Math.random() < 0.7 ? 'medium' : 'easy';
    if (gatesSpawned === 4) return Math.random() < 0.65 ? 'medium' : 'hard';
    return Math.random() < 0.55 ? 'hard' : 'medium';
  }

  function spawnQuizGate(isBossGate = false) {
    const sess = ensureSession();
    if (!sess) return;
    const pref = pickDifficultyForMoment();
    const q = sess.next({ preferDifficulty: pref });
    if (!q) return;

    gatesSpawned++;

    // Build 3-lane mapping cleanly!
    const rawShort = Array.isArray(q.shortOpts) && q.shortOpts.length
      ? q.shortOpts
      : q.options.slice(0, q.idkIndex);

    const lanes = [null, null, null];
    let rightLane = 1;

    if (rawShort.length <= 2) {
      // 2-option questions (e.g., id=63, id=76): put 🎲 谁在乎 directly on Lane 3 (index 2)!
      const order = Math.random() < 0.5 ? [0, 1] : [1, 0];
      lanes[0] = { label: rawShort[order[0]], origIdx: order[0], isIdk: false };
      lanes[1] = { label: rawShort[order[1]], origIdx: order[1], isIdk: false };
      lanes[2] = { label: '🎲 谁在乎', origIdx: q.idkIndex, isIdk: true };
      rightLane = lanes[0].origIdx === q.answer ? 0 : 1;
    } else {
      // 3-option questions: shuffle across 3 lanes without repeating rightLane 3x
      let candidateRight = Math.floor(Math.random() * 3);
      if (candidateRight === lastRightLane && sameRightLaneStreak >= 1) {
        candidateRight = (candidateRight + 1 + Math.floor(Math.random() * 2)) % 3;
      }
      if (candidateRight === lastRightLane) sameRightLaneStreak++;
      else {
        lastRightLane = candidateRight;
        sameRightLaneStreak = 1;
      }
      rightLane = candidateRight;

      const wrongIndices = [];
      for (let i = 0; i < 3; i++) {
        if (i !== q.answer) wrongIndices.push(i);
      }
      if (Math.random() < 0.5) [wrongIndices[0], wrongIndices[1]] = [wrongIndices[1], wrongIndices[0]];

      let wi = 0;
      for (let l = 0; l < 3; l++) {
        const oi = l === rightLane ? q.answer : wrongIndices[wi++];
        lanes[l] = { label: rawShort[oi] || q.options[oi], origIdx: oi, isIdk: false };
      }
    }

    // Tactical EMP sweep clears close threats so player can read & choose cleanly!
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (enemies[i].wz > 0.36) {
        spawnParticles(enemies[i].wx, enemies[i].wz, '#38bdf8', 5, 0.7);
        enemies.splice(i, 1);
      }
    }
    enemyBolts = [];

    activeGate = {
      z: 0.04,
      vz: isBossGate ? 0.14 : 0.136, // ~5.3s smooth approach!
      q,
      lanes,
      rightLane,
      resolved: false,
      bossGate: isBossGate,
    };
    syncGateControls(activeGate);
    renderTopBanner(true);
    tone(587.33, 880, 0.12, 'sine', 0.055);
  }

  function upgradeWeaponBy(steps, reasonLabel) {
    const prevLv = weaponLv;
    const targetLv = Math.min(10, weaponLv + steps);
    const overflow = (weaponLv + steps) - 10;
    weaponLv = targetLv;
    maxWeaponReached = Math.max(maxWeaponReached, weaponLv);
    const w = WEAPONS[weaponLv];

    triggerFlash(steps >= 2 ? 'rgba(250, 204, 21, 1)' : 'rgba(56, 189, 248, 1)', 0.42);
    addShake(steps >= 2 ? 10 : 7);
    spawnShockwave(playerX, SQUAD_Z, 110, '#fde047', 4.5);
    spawnParticles(playerX, SQUAD_Z, '#fde047', 22, 1.35);
    sfxUpgrade(steps >= 2);

    if (overflow > 0 || prevLv === 10) {
      // Maxed out reward: Massive Airstrike + HP heal + Overdrive!
      if (hp < MAX_HP) {
        hp = Math.min(MAX_HP, hp + 1);
      }
      overdriveTimer = Math.max(overdriveTimer, 6.0);
      triggerJetAirstrike(3, 210, true);
      triggerOrbitalLaser(playerX, true);
      showUpgradeBadge(
        `🛰️ 满阶超载 · 战机轨道总攻！`,
        `${reasonLabel || '火力溢出'} · 生命修复 + 全屏总攻轰炸！`,
        'good',
        2.35
      );
    } else {
      const jumpTxt = steps >= 2 ? `🔥 高难跳升 +${targetLv - prevLv} 阶` : `⬆️ 进化 Lv.${w.lv}`;
      showUpgradeBadge(
        `${jumpTxt}：${w.icon} ${w.name}！`,
        reasonLabel || '火力全面升级！',
        'good',
        2.25
      );
      if (weaponLv >= 8 && prevLv < 8) {
        triggerJetAirstrike(2, 160, false);
      } else if (weaponLv === 10 && prevLv < 10) {
        triggerOrbitalLaser(playerX, true);
      }
    }
    syncHud();
  }

  function triggerOptionDRoulette(g) {
    if (!g || g.resolved) return;
    g.resolved = true;
    syncGateControls(null);

    // Pause Canvas loop cleanly & release controls
    roulettePaused = true;
    pointerActive = false;
    activePointerId = null;
    keys.left = false;
    keys.right = false;

    const sess = ensureSession();
    const finishRoulette = (res) => {
      if (sess) sess.record(g.q, g.q.idkIndex, res);

      const kind = res && res.kind ? res.kind : 'neutral';
      if (kind === 'buff') {
        upgradeWeaponBy(1, '🎲 欧皇命运轮盘：空投战机清屏轰炸！');
        triggerJetAirstrike(3, 200, true);
        if (inBoss && boss && !boss.dead) {
          const chunk = Math.round(boss.maxHp * 0.12);
          damageBoss(chunk, boss.wx, boss.wz);
          spawnFloatText(boss.wx, boss.wz - 0.05, `✈️ 空袭重创 -${chunk}!`, '#fde047', 16);
        }
      } else if (kind === 'neutral') {
        shieldTimer = Math.max(shieldTimer, 3.8);
        enemyBolts = [];
        triggerFlash('rgba(56, 189, 248, 1)', 0.25);
        spawnShockwave(playerX, SQUAD_Z, 92, '#38bdf8', 3.5);
        showUpgradeBadge('🛡️ 烟雾护盾安全穿门！', '光学迷彩护盾 3.8s · 风平浪静继续前进', 'neutral', 2.0);
        tone(520, 740, 0.18, 'sine', 0.06);
      } else {
        // Penalty: weapon overheat -1 tier + enemy rush frenzy!
        weaponLv = Math.max(1, weaponLv - 1);
        overheatTimer = 3.6;
        enemyFrenzyTimer = 5.8;
        wrongStreak++;
        sfxGateWrong();
        triggerFlash('rgba(239, 68, 68, 1)', 0.5);
        addShake(11);
        spawnPunishmentSquad(true);
        showUpgradeBadge(
          `💥 武器过热降级 Lv.${weaponLv}！`,
          '蓝猫拍桌 · 周一敌军全线开启冲锋加速！',
          'bad',
          2.3
        );
      }

      activeGate = null;
      nextGateTimer = inBoss ? 7.2 : 3.7;
      roulettePaused = false;
      lastTs = performance.now();
      syncHud();
      renderTopBanner(true);
    };

    if (window.LJQuizCore && typeof window.LJQuizCore.rollRoulette === 'function') {
      window.LJQuizCore.rollRoulette({
        gameEffects: {
          buff: {
            title: '空投满配 · 战机清屏轰炸！',
            desc: '武器跳升 +1 阶 + 紧急召唤隐身战机编队清屏轰炸！',
          },
          neutral: {
            title: '烟雾护盾 · 安全穿门！',
            desc: '释放光学烟雾护盾安全穿门，并获得 3.8 秒防伤护盾！',
          },
          penalty: {
            title: '武器过热 · 敌军冲锋加速！',
            desc: '主炮过热降 1 阶，周一需求大军开启红温冲锋加速！',
          },
        },
        onComplete: finishRoulette,
      });
    } else {
      finishRoulette({ kind: 'neutral', title: '风平浪静', desc: '安全穿门！' });
    }
  }

  function resolveQuizGate(g) {
    if (!g || g.resolved) return;
    const pickedLane = getLaneIndex(playerX);
    const laneOpt = g.lanes[pickedLane];

    // Driving directly into Lane 3's "🎲 谁在乎" on 2-option questions triggers Roulette!
    if (laneOpt && laneOpt.isIdk) {
      triggerOptionDRoulette(g);
      return;
    }

    g.resolved = true;
    syncGateControls(null);

    const chosenWx = LANE_CENTERS[pickedLane];
    const isCorrect = laneOpt && laneOpt.origIdx === g.q.answer;
    const sess = ensureSession();
    if (sess) sess.record(g.q, laneOpt ? laneOpt.origIdx : -1);

    spawnParticles(chosenWx, g.z, isCorrect ? '#4ade80' : '#f87171', 24, 1.35, 'shard');

    if (isCorrect) {
      wrongStreak = 0;
      const isHard = g.q.difficulty === 'hard';
      const isMed = g.q.difficulty === 'medium';
      const lvGain = isHard ? 2 : 1;

      if (isHard && weaponLv >= 9 && hp < MAX_HP) {
        hp = Math.min(MAX_HP, hp + 1);
      }
      upgradeWeaponBy(
        lvGain,
        g.q.roast || `答对「${g.q.shortQ}」！`
      );

      // Mid-Boss special tactical strike!
      if (g.bossGate && boss && !boss.dead) {
        const pctDmg = isHard ? 0.18 : isMed ? 0.12 : 0.08;
        const strikeDmg = Math.round(boss.maxHp * pctDmg);
        damageBoss(strikeDmg, boss.wx, boss.wz);
        if (isHard) {
          triggerJetAirstrike(3, 180, true);
          triggerOrbitalLaser(boss.wx, true);
          spawnFloatText(boss.wx, boss.wz - 0.06, `🛰️ 轨道重炮齐射 -${strikeDmg}!`, '#fde047', 17);
        } else {
          triggerJetAirstrike(2, 150, isMed);
          spawnFloatText(boss.wx, boss.wz - 0.06, `✈️ 战机俯冲轰炸 -${strikeDmg}!`, '#38bdf8', 16);
        }
      } else if (isHard) {
        // Hard non-boss bonus airstrike flare!
        triggerJetAirstrike(2, 140, false);
      }
    } else {
      wrongStreak++;
      weaponLv = Math.max(1, weaponLv - 1);
      overheatTimer = 2.6;
      sfxGateWrong();
      triggerFlash('rgba(239, 68, 68, 1)', 0.5);
      addShake(12);
      spawnPunishmentSquad(g.bossGate || wrongStreak >= 2);
      const rightLabel = (g.lanes[g.rightLane] && g.lanes[g.rightLane].label) || g.q.options[g.q.answer];
      showUpgradeBadge(
        `❌ 错选！武器降级 Lv.${weaponLv}`,
        `正解：${rightLabel} · 周一援军正在加速冲锋！`,
        'bad',
        2.4
      );
      syncHud();
    }

    activeGate = null;
    nextGateTimer = inBoss ? 7.2 : 3.7;
    renderTopBanner(true);
  }

  // ==========================================================================
  // 10. Boss Spawn, Combat & End-Game Torn-Paper Card
  // ==========================================================================
  function spawnBoss() {
    inBoss = true;
    wave = CAMPAIGN_WAVES + 1;
    barrels = [];
    enemyBolts = [];
    for (let i = enemies.length - 1; i >= 0; i--) {
      spawnParticles(enemies[i].wx, enemies[i].wz, '#ef4444', 5, 0.8);
    }
    enemies = [];
    laneDanger = [0, 0, 0];
    syncLaneDangerButtons(true);

    const maxHp = 11500;
    boss = {
      wx: 0,
      wz: -0.08,
      targetZ: 0.19,
      hp: maxHp,
      maxHp,
      hitFlash: 0,
      hoverPhase: 0,
      beamTimer: 3.4,
      summonTimer: 4.8,
      quipIndex: 0,
      quipTimer: 3.4,
      dead: false,
    };
    bossBeams = [];
    nextGateTimer = 6.0; // First mid-Boss Quiz Supply Gate arrives promptly!

    sfxBossSiren();
    addShake(12);
    triggerFlash('rgba(239, 68, 68, 1)', 0.38);
    showUpgradeBadge(
      '⚠️ 周一终极航母 降临！',
      '守住后方防线 · 躲避激光 · 答对空投门呼叫战机轰炸！',
      'boss',
      2.8
    );
    syncHud();
    renderTopBanner(true);
  }

  function damagePlayer(amount, label, cause = 'collision') {
    if (invulnTimer > 0 || state !== 'playing') return;
    if (shieldTimer > 0) {
      shieldTimer = Math.max(0, shieldTimer - 1.2);
      spawnShockwave(playerX, SQUAD_Z, 68, '#38bdf8', 3);
      spawnFloatText(playerX, SQUAD_Z - 0.06, '🛡️ 护盾格挡！', '#38bdf8', 15, 1.05);
      tone(760, 1180, 0.09, 'sine', 0.055);
      invulnTimer = 0.45;
      return;
    }

    lastDamageCause = cause;
    hp = Math.max(0, hp - amount);
    invulnTimer = 0.72;
    sfxPlayerHurt();
    addShake(10);
    triggerFlash('rgba(239, 68, 68, 1)', 0.32);
    vignetteAlpha = Math.max(vignetteAlpha, 0.65);
    spawnParticles(playerX, SQUAD_Z, '#ef4444', 15, 1.15);
    spawnShockwave(playerX, SQUAD_Z, 64, '#ef4444', 3.2);
    spawnFloatText(playerX, SQUAD_Z - 0.07, label || `💥 正面撞击！-${amount} ❤️`, '#fca5a5', 15.5, 1.15);
    syncHearts(true);

    if (hp <= 0) {
      finishGame(false);
    }
  }

  function triggerBarricadeLeakExplosion(e) {
    if (state !== 'playing') return;
    const isHeavy = e.type === 'brute' || e.type === 'apc';
    const dmg = isHeavy ? 2 : 1;
    const blastX = clamp(e.wx, -0.9, 0.9);
    const laneIdx = clamp(e.lane, 0, 2);

    // Always detonate dramatically right on the bottom fortified barricade wall!
    barricadeImpact[laneIdx] = 1.0;
    barricadeBlasts.push({
      wx: blastX,
      wz: BARRICADE_Z,
      lane: laneIdx,
      isHeavy,
      life: isHeavy ? 0.82 : 0.68,
      maxLife: isHeavy ? 0.82 : 0.68,
    });

    spawnShockwave(blastX, BARRICADE_Z, isHeavy ? 132 : 96, '#ef4444', isHeavy ? 4.8 : 3.8);
    spawnShockwave(blastX, BARRICADE_Z, isHeavy ? 88 : 62, '#fb923c', 3.2);
    spawnParticles(blastX, BARRICADE_Z, '#ef4444', isHeavy ? 28 : 18, isHeavy ? 1.55 : 1.3, 'circle');
    spawnParticles(blastX, BARRICADE_Z, '#fb923c', isHeavy ? 20 : 14, 1.35, 'circle');
    spawnParticles(blastX, BARRICADE_Z, '#fde047', isHeavy ? 16 : 11, 1.25, 'shard');
    spawnParticles(blastX, BARRICADE_Z, '#38bdf8', isHeavy ? 14 : 9, 1.4, 'shard'); // shattered barrier energy shards!
    spawnSmokePuff(blastX, BARRICADE_Z - 0.02, isHeavy ? 6 : 4);

    if (shieldTimer > 0) {
      shieldTimer = Math.max(0, shieldTimer - 1.3);
      addShake(7);
      spawnShockwave(blastX, BARRICADE_Z, 84, '#38bdf8', 3.5);
      spawnFloatText(blastX, BARRICADE_Z - 0.09, '🛡️ 护盾拦截漏兵！', '#7dd3fc', 15.5, 1.2);
      tone(740, 1120, 0.1, 'sine', 0.06);
      return;
    }

    sfxBarricadeBreach(isHeavy);
    addShake(isHeavy ? 17 : 13);
    triggerFlash('rgba(220, 38, 38, 1)', isHeavy ? 0.44 : 0.34);
    vignetteAlpha = Math.max(vignetteAlpha, isHeavy ? 1.0 : 0.88);

    if (breachInvulnTimer > 0) {
      // Visual detonation still plays, brief anti-stacking grace prevents same-frame double-tap
      spawnFloatText(blastX, BARRICADE_Z - 0.09, '💥 防线受震！', '#fdba74', 14, 1.0);
      return;
    }

    leaksCount++;
    lastDamageCause = 'breach';
    breachInvulnTimer = 0.42;
    hp = Math.max(0, hp - dmg);
    const popText = isHeavy ? `💥 重装冲破防线！-${dmg} ❤️` : `💥 漏兵炸防线！-${dmg} ❤️`;
    spawnFloatText(blastX, BARRICADE_Z - 0.095, popText, isHeavy ? '#fde047' : '#ff6b81', isHeavy ? 16.5 : 15.5, 1.4);
    syncHearts(true);

    if (hp <= 0) {
      finishGame(false);
    }
  }

  function damageEnemy(e, idx, dmg, color) {
    let realDmg = dmg;
    if (e.type === 'shield') {
      e.shieldFlash = 1;
      sfxShieldPing();
      // Heavy explosives / orbital laser punch right through PPT shield; light bullets absorb more!
      if (weaponLv <= 3) realDmg *= 0.72;
    }
    e.hp -= realDmg;
    e.hitFlash = 1;
    if (Math.random() < 0.22) {
      spawnFloatText(e.wx, e.wz - 0.03, `-${Math.max(1, Math.round(realDmg))}`, color || '#fde047', 12);
    }
    if (e.hp <= 0) {
      killEnemy(e, idx);
    }
  }

  function killEnemy(e, idx) {
    kills++;
    const heavy = e.type === 'brute' || e.type === 'apc' || e.type === 'shield';
    sfxEnemyPop(heavy);
    spawnParticles(e.wx, e.wz, heavy ? '#f97316' : '#38bdf8', heavy ? 16 : 9, heavy ? 1.25 : 0.95);
    if (heavy) {
      spawnShockwave(e.wx, e.wz, 54, '#fb923c', 2.8);
      spawnFloatText(e.wx, e.wz - 0.04, `${ENEMY_TYPES[e.type].name} 击毁!`, '#4ade80', 13);
    }
    enemies.splice(idx, 1);
  }

  function damageBoss(dmg, hitWx, hitWz) {
    if (!boss || boss.dead) return;
    boss.hp -= dmg;
    boss.hitFlash = 1;
    if (Math.random() < 0.26) {
      spawnParticles(hitWx, hitWz, '#fde047', 4, 0.85);
    }
    if (boss.hp <= 0 && !boss.dead) {
      killBoss();
    }
  }

  function killBoss() {
    boss.dead = true;
    boss.hp = 0;
    victoryDelay = 1.55;
    kills += 30;
    enemies = [];
    enemyBolts = [];
    bossBeams = [];
    activeGate = null;
    syncGateControls(null);

    sfxBarrelBreak();
    addShake(18);
    triggerFlash('rgba(254, 240, 138, 1)', 0.7);
    spawnShockwave(boss.wx, boss.wz, 160, '#fde047', 5);
    spawnShockwave(boss.wx - 0.25, boss.wz + 0.04, 110, '#f97316', 4);
    spawnShockwave(boss.wx + 0.25, boss.wz + 0.04, 110, '#38bdf8', 4);
    spawnParticles(boss.wx, boss.wz, '#fde047', 42, 1.8);
    spawnParticles(boss.wx, boss.wz, '#fb7185', 32, 1.6);

    showUpgradeBadge(
      '🎆 周一终极航母 彻底解体！',
      '全军欢呼！你把周一早会炸回了周末！',
      'good',
      2.6
    );
    renderTopBanner(true);
  }

  function showQuickReplayOverlay(isWin) {
    const wPeak = WEAPONS[maxWeaponReached] || WEAPONS[1];
    postCard.innerHTML = `
      <span class="br-kicker">${isWin ? 'VICTORY · 突围成功' : 'DEFEAT · 防线失守'}</span>
      <h2>${isWin ? '🎆 周一母舰已炸碎！' : '💥 被周一需求淹没！'}</h2>
      <p class="br-sub">最高解锁 <strong>Lv.${maxWeaponReached} ${escapeHtml(wPeak.icon + ' ' + wPeak.name)}</strong> · 击溃 <strong>${kills}</strong> 名敌军</p>
      <button type="button" class="br-fire-btn" id="br-post-retry">🔫 再来一局</button>
      <button type="button" class="br-ghost-btn" id="br-post-card-btn">📄 重看撕纸战绩卡</button>
    `;
    postOverlay.hidden = false;
    postCard.querySelector('#br-post-retry')?.addEventListener('click', resetToPlaying);
    postCard.querySelector('#br-post-card-btn')?.addEventListener('click', () => {
      postOverlay.hidden = true;
      if (lastEndOutcome !== null) presentTornPaperModal(lastEndOutcome, false);
    });
  }

  function presentTornPaperModal(isWin, saveToRecords = true) {
    const sess = ensureSession();
    const stats = sess
      ? sess.getStats()
      : { total: 0, right: 0, wrong: 0, idk: 0, accuracy: 0, maxStreak: 0 };
    const wPeak = WEAPONS[maxWeaponReached] || WEAPONS[1];

    const outcomeLine = isWin
      ? (maxWeaponReached >= 8
        ? `你开着 ${wPeak.icon} ${wPeak.name} 死守 3 道防线并把周一终极航母炸回周末了！阿蓝佩服得五体投地。`
        : `你凭借 Lv.${maxWeaponReached} ${wPeak.name} 死守防线、硬刚炸穿周一终极航母，成功夺回双休日！`)
      : (lastDamageCause === 'breach'
        ? `后方防线被漏兵炸穿了！下局记得盯紧红闪漏兵警告、左右切道清兵，同时答对真相门解锁战机清屏！`
        : inBoss
          ? `在周一终极航母炮火下倒在终点前——下局守住 3 道防线、多答对高难题解锁战机与 6G 轨道炮复仇！`
          : `被周一需求大军冲破阵地——下局左右切道清兵守好后方防线，答对真相解锁坦克战机复仇！`);

    if (window.LJQuizCore && typeof window.LJQuizCore.showResultModal === 'function') {
      window.LJQuizCore.showResultModal({
        gameId: 'bridge-rush',
        gameName: '🔫 向周一开炮',
        session: sess,
        score: kills * 10 + maxWeaponReached * 120 + (isWin ? 600 : 0),
        recordBucket: saveToRecords ? 'bridge-rush' : null,
        recordBucketLabel: '向周一开炮',
        recordTag: isWin ? `通关 Lv.${maxWeaponReached}` : `惜败 Lv.${maxWeaponReached}`,
        outcomeLine,
        extraMetrics: [
          { label: '最高武器阶位', value: `Lv.${maxWeaponReached} ${wPeak.icon}` },
          { label: '击败敌军', value: `${kills}` },
          { label: '答对题数', value: `${stats.right} / ${stats.total}` },
        ],
        onReplay: () => resetToPlaying(),
        onClose: () => showQuickReplayOverlay(isWin),
      });
    } else {
      showQuickReplayOverlay(isWin);
    }
  }

  function finishGame(isWin) {
    if (state === 'victory' || state === 'defeat') return;
    state = isWin ? 'victory' : 'defeat';
    lastEndOutcome = isWin;
    userPaused = false;
    roulettePaused = false;
    pointerActive = false;
    activePointerId = null;
    keys.left = false;
    keys.right = false;
    laneDanger = [0, 0, 0];
    syncLaneDangerButtons(true);
    syncGateControls(null);

    if (isWin) {
      sfxVictory();
      for (let i = 0; i < 8; i++) {
        fireworks.push({
          x: rand(W * 0.14, W * 0.86),
          y: rand(H * 0.12, H * 0.45),
          delay: i * 0.18,
          burst: false,
          color: ['#fde047', '#38bdf8', '#fb7185', '#4ade80', '#c084fc', '#fb923c'][i % 6],
        });
      }
    } else {
      sfxDefeat();
    }

    syncHud();
    presentTornPaperModal(isWin);
  }

  // ==========================================================================
  // 11. Reset & Start Run
  // ==========================================================================
  function resetToPlaying() {
    ensureAudio();
    const sess = ensureSession();
    if (sess) sess.reset();

    state = 'playing';
    userPaused = false;
    roulettePaused = false;
    startOverlay.hidden = true;
    pauseOverlay.hidden = true;
    postOverlay.hidden = true;
    document.querySelectorAll('.ljq-result-backdrop, .ljq-roulette-backdrop').forEach(el => el.remove());

    playerX = 0;
    targetX = 0;
    playerVelX = 0;
    hp = MAX_HP;
    invulnTimer = 0;
    shieldTimer = 0;
    weaponLv = 1;
    maxWeaponReached = 1;
    overdriveTimer = 0;
    overheatTimer = 0;
    enemyFrenzyTimer = 0;
    recoilAmt = 0;
    fireCooldown = 0.08;
    apacheCooldown = 0.9;
    jetAutoCooldown = 2.4;
    orbitalCooldown = 3.0;

    bossProgress = 0;
    wave = 1;
    inBoss = false;
    dividerFade = 1;
    nextEnemySpawn = 0.85;
    nextBarrelSpawn = 3.6;
    nextGateTimer = 5.4;
    gatesSpawned = 0;
    lastRightLane = -1;
    sameRightLaneStreak = 0;
    wrongStreak = 0;
    kills = 0;
    leaksCount = 0;
    lastDamageCause = 'collision';
    lastEndOutcome = null;

    barricadeImpact = [0, 0, 0];
    laneDanger = [0, 0, 0];
    barricadeBlasts = [];
    vignetteAlpha = 0;
    breachInvulnTimer = 0;
    prevRenderedHp = MAX_HP;

    bullets = [];
    enemyBolts = [];
    enemies = [];
    barrels = [];
    activeGate = null;
    boss = null;
    bossBeams = [];
    airstrikes = [];
    orbitalBeams = [];
    shockwaves = [];
    particles = [];
    floatTexts = [];
    fireworks = [];

    shakeMag = 0;
    flashAlpha = 0;
    upgradeBadge = null;
    victoryDelay = 0;

    // Friendly opener: 2 easy zombies in center + 1 weapon-upgrade supply barrel on side!
    spawnEnemy('zombie', 1, { startZ: 0.08, hpOverride: 20, speedMult: 0.84 });
    spawnEnemy('zombie', 1, { startZ: 0.16, hpOverride: 20, speedMult: 0.84 });
    spawnSupplyBarrel(Math.random() < 0.5 ? 0 : 2, { type: 'weapon', label: '⬆️ 火力+1', icon: '⬆️' });

    syncLaneDangerButtons(true);
    syncGateControls(null);
    syncLaneButtons(true);
    syncHud();
    renderTopBanner(true);
    tone(440, 880, 0.12, 'triangle', 0.068);
  }

  function togglePause() {
    if (state !== 'playing' || roulettePaused) return;
    userPaused = !userPaused;
    pauseOverlay.hidden = !userPaused;
    pointerActive = false;
    activePointerId = null;
    keys.left = false;
    keys.right = false;
    if (!userPaused) lastTs = performance.now();
    syncHud();
  }

  // ==========================================================================
  // 12. Primary Weapons, Allied Air & Simulation Update
  // ==========================================================================
  function firePrimaryWeapon() {
    const w = WEAPONS[weaponLv] || WEAPONS[1];
    const odMult = overdriveTimer > 0 ? 1.32 : 1;
    const ohMult = overheatTimer > 0 ? 0.76 : 1;
    const dmg = w.dmg * odMult * ohMult;
    const bDmg = w.barrelDmg * odMult;
    const shots = w.shots || 1;

    recoilAmt = 1;
    for (let k = 0; k < shots; k++) {
      const frac = shots === 1 ? 0 : (k / (shots - 1) - 0.5) * 2;
      const ox = shots === 2 ? frac * 0.048 : frac * 0.036;
      bullets.push({
        wx: clamp(playerX + ox, -0.92, 0.92),
        wz: SQUAD_Z - 0.055,
        vx: frac * w.spread + rand(-0.008, 0.008),
        vz: -w.speed,
        dmg,
        barrelDmg: bDmg,
        style: w.style,
        color: overdriveTimer > 0 ? '#fde047' : w.color,
        glow: w.glow,
        splash: w.splash || 0,
        homing: !!w.homing,
        pierce: w.pierce || 1,
        hitSet: null,
        age: 0,
      });
    }

    // Coaxial rapid tracer for Tank tiers (Lv.6-8)
    if (w.coax) {
      bullets.push({
        wx: clamp(playerX + 0.065, -0.92, 0.92),
        wz: SQUAD_Z - 0.048,
        vx: rand(-0.02, 0.02),
        vz: -2.4,
        dmg: 14 * odMult,
        barrelDmg: 4.5,
        style: 'dual',
        color: '#fef08a',
        glow: '#ffffff',
        splash: 0,
        homing: false,
        pierce: 1,
        hitSet: null,
        age: 0,
      });
    }

    sfxShoot(weaponLv);
  }

  function fireApacheMissiles() {
    const heliX = clamp(playerX + Math.sin(time * 2.1) * 0.24, -0.82, 0.82);
    const heliZ = SQUAD_Z - 0.14 + Math.cos(time * 1.7) * 0.035;
    [-0.06, 0.06].forEach(ox => {
      bullets.push({
        wx: heliX + ox,
        wz: heliZ - 0.02,
        vx: ox * 2.4,
        vz: -1.95,
        dmg: 46 * (overdriveTimer > 0 ? 1.25 : 1),
        barrelDmg: 10,
        style: 'heli_missile',
        color: '#38bdf8',
        glow: '#e0f2fe',
        splash: 0.22,
        homing: true,
        pierce: 1,
        hitSet: null,
        age: 0,
      });
    });
    tone(420, 140, 0.08, 'sawtooth', 0.032);
  }

  function update(dt) {
    if (userPaused || roulettePaused) return;
    time += dt;
    scrollOffset = (scrollOffset + dt * (state === 'defeat' ? 0.06 : 0.95)) % 1;

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      e.y -= e.vy * dt;
      if (e.y < -0.05) {
        e.y = 1.06;
        e.edgeJitter = rand(0.015, 0.11);
      }
    }

    if (shakeMag > 0.1) shakeMag *= Math.pow(0.0015, dt);
    else shakeMag = 0;

    if (flashAlpha > 0.005) flashAlpha = Math.max(0, flashAlpha - dt * 1.45);
    if (vignetteAlpha > 0.005) vignetteAlpha = Math.max(0, vignetteAlpha - dt * 1.15);
    for (let l = 0; l < 3; l++) {
      if (barricadeImpact[l] > 0) barricadeImpact[l] = Math.max(0, barricadeImpact[l] - dt * 1.25);
    }
    if (state === 'playing' && hp > 0 && hp <= 2 && Math.random() < dt * 6) {
      spawnParticles(rand(-0.86, 0.86), BARRICADE_Z, Math.random() < 0.5 ? '#ef4444' : '#fde047', 1, 0.48, 'shard');
    }
    if (upgradeBadge) {
      upgradeBadge.life -= dt;
      if (upgradeBadge.life <= 0) upgradeBadge = null;
    }

    // Idle scenic attract showcase
    if (state === 'idle') {
      playerX = Math.sin(time * 0.8) * 0.58;
      recoilAmt = Math.max(0, recoilAmt - dt * 7);
      syncLaneButtons();
      fireCooldown -= dt;
      if (fireCooldown <= 0) {
        fireCooldown = 0.28;
        recoilAmt = 1;
        bullets.push({
          wx: playerX,
          wz: SQUAD_Z - 0.05,
          vx: 0,
          vz: -1.9,
          dmg: 1,
          barrelDmg: 0,
          style: 'pulse',
          color: '#38bdf8',
          glow: '#fde047',
          splash: 0,
          homing: false,
          pierce: 1,
          hitSet: null,
          age: 0,
        });
      }
      for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].wz += bullets[i].vz * dt;
        if (bullets[i].wz < 0.14) bullets.splice(i, 1);
      }
      return;
    }

    if (state === 'victory') {
      updateVfx(dt);
      fireworks.forEach(fw => {
        if (!fw.burst) {
          fw.delay -= dt;
          if (fw.delay <= 0) {
            fw.burst = true;
            for (let i = 0; i < 24; i++) {
              const ang = (i / 24) * Math.PI * 2 + rand(-0.1, 0.1);
              const spd = rand(55, 200);
              particles.push({
                x: fw.x,
                y: fw.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                r: rand(2.5, 5.2),
                color: fw.color,
                life: rand(0.55, 1.1),
                maxLife: 1.1,
                gravity: 115,
                shape: 'circle',
              });
            }
          }
        }
      });
      return;
    }

    if (state === 'defeat') {
      updateVfx(dt);
      return;
    }

    // ===== Active Gameplay Simulation =====
    // 1. Movement
    const keyDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (keyDir !== 0) {
      targetX = clamp(targetX + keyDir * 2.15 * dt, -0.76, 0.76);
      movedOnce = true;
    }
    const prevX = playerX;
    playerX += (targetX - playerX) * Math.min(1, dt * 20);
    playerX = clamp(playerX, -0.76, 0.76);
    playerVelX = (playerX - prevX) / dt;
    recoilAmt = Math.max(0, recoilAmt - dt * 8.5);
    syncLaneButtons();

    // Timers
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (breachInvulnTimer > 0) breachInvulnTimer = Math.max(0, breachInvulnTimer - dt);
    if (shieldTimer > 0) shieldTimer = Math.max(0, shieldTimer - dt);
    if (enemyFrenzyTimer > 0) enemyFrenzyTimer = Math.max(0, enemyFrenzyTimer - dt);
    if (overdriveTimer > 0) {
      overdriveTimer = Math.max(0, overdriveTimer - dt);
      if (overdriveTimer === 0) syncHud();
    }
    if (overheatTimer > 0) {
      overheatTimer = Math.max(0, overheatTimer - dt);
      if (overheatTimer === 0) syncHud();
    }

    // 2. Primary Auto-Fire + Allied Air/Orbital Support
    const curWep = WEAPONS[weaponLv] || WEAPONS[1];
    const rateMult = (overdriveTimer > 0 ? 1.42 : 1) * (overheatTimer > 0 ? 0.78 : 1);
    fireCooldown -= dt;
    if (fireCooldown <= 0) {
      firePrimaryWeapon();
      fireCooldown = 1 / (curWep.rate * rateMult);
    }

    if (curWep.hasApache) {
      apacheCooldown -= dt;
      if (apacheCooldown <= 0) {
        apacheCooldown = overdriveTimer > 0 ? 0.72 : 0.96;
        fireApacheMissiles();
      }
    }

    if (curWep.hasJets) {
      jetAutoCooldown -= dt;
      if (jetAutoCooldown <= 0) {
        jetAutoCooldown = curWep.hasJets >= 3 ? 2.55 : 3.0;
        triggerJetAirstrike(curWep.hasJets, weaponLv >= 10 ? 175 : 130, weaponLv >= 10);
      }
    }

    if (curWep.hasOrbital) {
      orbitalCooldown -= dt;
      if (orbitalCooldown <= 0) {
        orbitalCooldown = 3.1;
        triggerOrbitalLaser(playerX, false);
      }
    }

    // 3. Steady 6-Wave Progression & Boss Approach (~90s steady — NEVER accelerates early!)
    if (!inBoss) {
      bossProgress = Math.min(100, bossProgress + (100 / CAMPAIGN_DURATION) * dt);

      const newWave = Math.min(CAMPAIGN_WAVES, Math.floor((bossProgress / 100) * CAMPAIGN_WAVES) + 1);
      if (newWave !== wave) {
        wave = newWave;
        syncHud();
        const waveMsg = wave === CAMPAIGN_WAVES
          ? `🔥 第 ${wave}/${CAMPAIGN_WAVES} 波 · 终极前哨总攻！`
          : `🌊 第 ${wave}/${CAMPAIGN_WAVES} 波敌军压境！`;
        spawnFloatText(0, 0.34, waveMsg, wave === CAMPAIGN_WAVES ? '#fde047' : '#7dd3fc', 16, 1.2);
      }

      if (bossProgress >= 100 && !activeGate) {
        spawnBoss();
      } else {
        // Enemy Spawning (paused cleanly while a Quiz Gate is actively crossing)
        nextEnemySpawn -= dt;
        if (nextEnemySpawn <= 0) {
          if (!activeGate) {
            spawnWaveGroup();
            nextEnemySpawn = Math.max(1.75, 2.95 - (wave - 1) * 0.22);
          } else {
            nextEnemySpawn = 1.4;
          }
        }

        // Red Supply Barrels
        nextBarrelSpawn -= dt;
        if (nextBarrelSpawn <= 0 && !activeGate) {
          spawnSupplyBarrel();
          nextBarrelSpawn = rand(6.0, 8.2);
        }

        // Quiz Gates (~every 9.0s across 6 waves; stops at 92% so Wave 6 finishes cleanly into Boss)
        if (!activeGate && bossProgress < 92) {
          nextGateTimer -= dt;
          if (nextGateTimer <= 0) {
            spawnQuizGate(false);
          }
        }
      }
    } else {
      dividerFade = Math.max(0, dividerFade - dt * 1.35);
      updateBoss(dt);
      // Mid-Boss Tactical Quiz Supply Gates every ~7.2s!
      if (!activeGate && boss && !boss.dead && boss.wz >= boss.targetZ - 0.02) {
        nextGateTimer -= dt;
        if (nextGateTimer <= 0) {
          spawnQuizGate(true);
        }
      }
    }

    // 4. Active Quiz Gate Movement
    if (activeGate && !activeGate.resolved) {
      activeGate.z += activeGate.vz * dt;
      if (activeGate.z >= SQUAD_Z - 0.03) {
        resolveQuizGate(activeGate);
        if (roulettePaused) return; // immediately freeze frame for Roulette!
      }
    }

    // 5. Allied Airstrikes Update
    for (let i = airstrikes.length - 1; i >= 0; i--) {
      const as = airstrikes[i];
      let aliveJets = 0;
      for (let j = 0; j < as.jets.length; j++) {
        const jet = as.jets[j];
        jet.wz += jet.vz * dt;
        if (jet.wz > -0.25) {
          aliveJets++;
          if (Math.random() < 0.65) {
            spawnSmokePuff(jet.wx - 0.04, jet.wz + 0.05, 1);
            spawnSmokePuff(jet.wx + 0.04, jet.wz + 0.05, 1);
          }
          jet.bombCooldown -= dt;
          if (jet.bombCooldown <= 0 && jet.wz < 0.78 && jet.wz > 0.04) {
            jet.bombCooldown = 0.17;
            applyAirstrikeBlast(jet.wx + rand(-0.1, 0.1), jet.wz + 0.05, as.isMega ? 0.42 : 0.32, as.dmg, as.isMega);
          }
        }
      }
      if (aliveJets === 0) airstrikes.splice(i, 1);
    }

    // 6. 6G Orbital Beams Update
    for (let i = orbitalBeams.length - 1; i >= 0; i--) {
      const ob = orbitalBeams[i];
      ob.life -= dt;
      ob.tickTimer -= dt;
      if (ob.tickTimer <= 0) {
        ob.tickTimer = 0.11;
        const beamHalf = ob.isMega ? 0.34 : 0.24;
        const tickDmg = ob.isMega ? 95 : 58;
        for (let k = enemies.length - 1; k >= 0; k--) {
          const e = enemies[k];
          if (Math.abs(e.wx - ob.wx) < beamHalf) {
            damageEnemy(e, k, tickDmg, '#38bdf8');
          }
        }
        if (boss && !boss.dead && Math.abs(boss.wx - ob.wx) < beamHalf + 0.36) {
          damageBoss(tickDmg * 1.4, ob.wx, boss.wz);
          spawnShockwave(ob.wx, boss.wz + 0.04, 60, '#38bdf8', 2.4);
        }
      }
      if (ob.life <= 0) orbitalBeams.splice(i, 1);
    }

    // 7. Player Projectiles Update & Collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.age += dt;

      if (b.style === 'rocket' || b.style === 'mlrs' || b.style === 'heli_missile') {
        if (Math.random() < 0.55) spawnSmokePuff(b.wx, b.wz + 0.02, 1);
      }

      if (b.homing) {
        let bestWx = null;
        let bestDist = 0.72;
        for (let k = 0; k < enemies.length; k++) {
          const e = enemies[k];
          if (e.wz < b.wz && b.wz - e.wz < 0.65) {
            const d = Math.hypot(e.wx - b.wx, e.wz - b.wz);
            if (d < bestDist) {
              bestDist = d;
              bestWx = e.wx;
            }
          }
        }
        if (bestWx === null && boss && !boss.dead && boss.wz < b.wz) {
          bestWx = boss.wx;
        }
        if (bestWx !== null) {
          b.vx += clamp(bestWx - b.wx, -0.55, 0.55) * 7.2 * dt;
          b.vx = clamp(b.vx, -0.95, 0.95);
        }
      }

      b.wx += b.vx * dt;
      b.wz += b.vz * dt;

      if (b.wz < -0.06 || b.wx < -1.12 || b.wx > 1.12) {
        bullets.splice(i, 1);
        continue;
      }

      let consumed = false;

      // 7a. Barrels
      for (let j = barrels.length - 1; j >= 0; j--) {
        const br = barrels[j];
        if (Math.abs(b.wx - br.wx) < 0.24 && Math.abs(b.wz - br.wz) < 0.085) {
          br.hp -= b.barrelDmg;
          br.hitFlash = 1;
          br.jiggle = 1;
          if (Math.random() < 0.4) spawnParticles(b.wx, b.wz, '#fb923c', 2, 0.55);
          if (br.hp <= 0) {
            collectBarrel(br);
            barrels.splice(j, 1);
          }
          consumed = true;
          break;
        }
      }
      if (consumed) {
        bullets.splice(i, 1);
        continue;
      }

      // 7b. Enemies (mutation-safe with splash + piercing!)
      for (let j = enemies.length - 1; j >= 0; j--) {
        if (j >= enemies.length) { j = enemies.length; continue; }
        const e = enemies[j];
        if (!e || (b.hitSet && b.hitSet.has(e))) continue;
        if (Math.abs(b.wx - e.wx) < e.radius + 0.06 && Math.abs(b.wz - e.wz) < 0.072) {
          if (b.splash > 0) {
            spawnShockwave(b.wx, b.wz, b.splash * 185, b.color, 2.8);
            spawnParticles(b.wx, b.wz, b.color, 8, 1.05);
            const splashTargets = [];
            for (let k = 0; k < enemies.length; k++) {
              const other = enemies[k];
              if (other && other !== e && Math.hypot(other.wx - e.wx, (other.wz - e.wz) * 1.35) < b.splash) {
                splashTargets.push(other);
              }
            }
            for (let s = 0; s < splashTargets.length; s++) {
              const sIdx = enemies.indexOf(splashTargets[s]);
              if (sIdx !== -1) damageEnemy(splashTargets[s], sIdx, b.dmg * 0.65, b.color);
            }
          }
          const actualIdx = enemies.indexOf(e);
          if (actualIdx !== -1) damageEnemy(e, actualIdx, b.dmg, b.color);
          j = Math.min(j, enemies.length);

          if (b.pierce > 1) {
            b.pierce--;
            if (!b.hitSet) b.hitSet = new Set();
            b.hitSet.add(e);
          } else {
            consumed = true;
            break;
          }
        }
      }
      if (consumed) {
        bullets.splice(i, 1);
        continue;
      }

      // 7c. Mega Boss
      if (boss && !boss.dead && boss.wz > -0.02) {
        if (Math.abs(b.wx - boss.wx) < 0.64 && Math.abs(b.wz - boss.wz) < 0.14) {
          damageBoss(b.dmg, b.wx, b.wz);
          if (b.splash > 0) spawnShockwave(b.wx, b.wz, 42, b.color, 2.2);
          bullets.splice(i, 1);
        }
      }
    }

    // 8. Barrels Update
    for (let i = barrels.length - 1; i >= 0; i--) {
      const br = barrels[i];
      br.wz += br.vz * dt;
      br.hitFlash = Math.max(0, br.hitFlash - dt * 8);
      br.jiggle = Math.max(0, br.jiggle - dt * 9);
      if (br.wz >= SQUAD_Z - 0.04) {
        if (Math.abs(br.wx - playerX) < 0.25) {
          spawnParticles(br.wx, br.wz, '#f97316', 10, 0.9);
        }
        barrels.splice(i, 1);
      }
    }

    // 9. Enemies Update, Direct Collision & Barricade Leak-Explosion!
    const frenzyMult = enemyFrenzyTimer > 0 ? 1.38 : 1.0;
    const gateEnemySlow = activeGate && !activeGate.resolved ? 0.45 : 1.0;
    const curPlayerLane = getLaneIndex(playerX);
    laneDanger[0] = 0;
    laneDanger[1] = 0;
    laneDanger[2] = 0;

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.wz += e.speed * frenzyMult * gateEnemySlow * dt;
      e.hitFlash = Math.max(0, e.hitFlash - dt * 9);
      e.shieldFlash = Math.max(0, e.shieldFlash - dt * 9);

      // Aerial drones sway smoothly across their lane!
      if (e.aerial) {
        const swayAmp = 0.2;
        e.wx = clamp(
          e.baseWx + Math.sin(time * 3.1 + e.phase) * swayAmp,
          LANE_BOUNDS[e.lane] + 0.08,
          LANE_BOUNDS[e.lane + 1] - 0.08
        );
      }

      // Enemy APC periodically fires a slow telegraphed red bolt down its lane!
      if (e.firesBolts && e.wz > 0.14 && e.wz < 0.60 && !(activeGate && !activeGate.resolved)) {
        e.boltTimer -= dt;
        if (e.boltTimer <= 0) {
          e.boltTimer = 2.65;
          enemyBolts.push({
            wx: e.wx,
            wz: e.wz + 0.06,
            vz: 0.34,
            lane: e.lane,
          });
          tone(210, 120, 0.07, 'sawtooth', 0.032);
        }
      }

      // Direct Collision with Player (only around player's Z band!)
      const sameLane = curPlayerLane === e.lane;
      if (e.wz >= SQUAD_Z - 0.048 && e.wz <= SQUAD_Z + 0.065) {
        if (sameLane || Math.abs(e.wx - playerX) < e.radius + 0.12) {
          const hitLbl = e.dmg >= 2 ? `💥 正面重撞！-${e.dmg} ❤️` : `💥 正面撞击！-1 ❤️`;
          damagePlayer(e.dmg, hitLbl, 'collision');
          spawnParticles(e.wx, e.wz, '#ef4444', 12, 1.0);
          enemies.splice(i, 1);
          if (state !== 'playing') return;
          continue;
        }
      }

      // Barricade Leak-Explosion: ANY enemy reaching the fortified bottom defense wall detonates ON SCREEN!
      if (e.wz >= BARRICADE_Z - 0.015) {
        enemies.splice(i, 1);
        triggerBarricadeLeakExplosion(e);
        if (state !== 'playing') return;
        continue;
      }

      // Live Danger-Lane Early Warning when enemy enters bottom danger zone of an UNGUARDED lane!
      if (e.lane !== curPlayerLane && e.wz >= DANGER_Z) {
        const urgency = clamp((e.wz - DANGER_Z) / (BARRICADE_Z - DANGER_Z), 0.18, 1);
        if (urgency > laneDanger[e.lane]) laneDanger[e.lane] = urgency;
      }
    }
    syncLaneDangerButtons(false);

    // 10. Enemy Bolts Update
    for (let i = enemyBolts.length - 1; i >= 0; i--) {
      const eb = enemyBolts[i];
      eb.wz += eb.vz * dt;
      if (eb.wz >= SQUAD_Z - 0.04 && eb.wz <= SQUAD_Z + 0.05 && Math.abs(eb.wx - playerX) < 0.22) {
        damagePlayer(1, '💥 敌军炮击！-1 ❤️', 'bolt');
        enemyBolts.splice(i, 1);
        if (state !== 'playing') return;
        continue;
      }
      if (eb.wz >= BARRICADE_Z - 0.01) {
        spawnParticles(eb.wx, BARRICADE_Z, '#38bdf8', 5, 0.7);
        enemyBolts.splice(i, 1);
      }
    }

    // 11. Victory Delay after Boss Destruction
    if (boss && boss.dead) {
      victoryDelay -= dt;
      if (Math.random() < 0.42) {
        spawnParticles(boss.wx + rand(-0.45, 0.45), boss.wz + rand(-0.08, 0.08), '#fde047', 8, 1.4);
        if (Math.random() < 0.35) {
          spawnShockwave(boss.wx + rand(-0.4, 0.4), boss.wz + rand(-0.06, 0.06), 72, '#fb923c', 3);
        }
      }
      if (victoryDelay <= 0) {
        finishGame(true);
        return;
      }
    }

    updateVfx(dt);
    renderTopBanner(false);
  }

  function updateBoss(dt) {
    if (!boss || boss.dead) return;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt * 10);
    boss.hoverPhase += dt * 2.8;

    if (boss.wz < boss.targetZ) {
      boss.wz += 0.14 * dt;
    } else {
      boss.wx = Math.sin(time * 0.55) * 0.14;
    }

    boss.quipTimer -= dt;
    if (boss.quipTimer <= 0) {
      boss.quipTimer = 3.5;
      boss.quipIndex = (boss.quipIndex + 1) % BOSS_QUIPS.length;
    }

    // Telegraphed Sweeping Danger Beams (fairly paused if a Quiz Gate is close!)
    const gateNear = activeGate && activeGate.z > 0.44;
    boss.beamTimer -= dt;
    if (boss.beamTimer <= 0 && boss.wz >= boss.targetZ - 0.02 && !gateNear) {
      const hpRatio = boss.hp / boss.maxHp;
      boss.beamTimer = hpRatio < 0.5 ? 3.9 : 4.6;
      const targetLane = getLaneIndex(playerX);
      const chosenLanes = [targetLane];
      if (hpRatio < 0.55) {
        // Phase 2: 2 beams, ALWAYS leaving at least 1 safe lane!
        const others = [0, 1, 2].filter(l => l !== targetLane);
        chosenLanes.push(others[Math.floor(Math.random() * others.length)]);
      }
      chosenLanes.forEach(l => {
        bossBeams.push({
          lane: l,
          state: 'telegraph',
          timer: 1.35,
          maxTimer: 1.35,
          hitDone: false,
        });
      });
      sfxBossLaserCharge();
    }

    for (let i = bossBeams.length - 1; i >= 0; i--) {
      const bm = bossBeams[i];
      bm.timer -= dt;
      if (bm.state === 'telegraph' && bm.timer <= 0) {
        bm.state = 'fire';
        bm.timer = 0.52;
        bm.maxTimer = 0.52;
        sfxBossLaserFire();
        addShake(7);
      } else if (bm.state === 'fire') {
        if (!bm.hitDone && getLaneIndex(playerX) === bm.lane) {
          bm.hitDone = true;
          damagePlayer(1, '💥 母舰激光灼伤！-1 ❤️', 'boss');
          if (state !== 'playing') return;
        }
        if (bm.timer <= 0) {
          bossBeams.splice(i, 1);
        }
      }
    }

    // Summoned Minions from Dreadnought Hangar
    boss.summonTimer -= dt;
    if (boss.summonTimer <= 0 && boss.wz >= boss.targetZ - 0.02 && !activeGate) {
      boss.summonTimer = 5.1;
      const l1 = Math.floor(Math.random() * 3);
      const l2 = (l1 + 1 + Math.floor(Math.random() * 2)) % 3;
      spawnEnemy(Math.random() < 0.5 ? 'drone' : 'runner', l1, { startZ: boss.wz + 0.07 });
      spawnEnemy(Math.random() < 0.45 ? 'shield' : 'zombie', l2, { startZ: boss.wz + 0.09 });
    }
  }

  function collectBarrel(br) {
    sfxBarrelBreak();
    addShake(7);
    triggerFlash('rgba(251, 191, 36, 1)', 0.24);
    spawnShockwave(br.wx, br.wz, 70, '#fde047', 3);
    spawnParticles(br.wx, br.wz, '#f97316', 16, 1.25);

    const rw = br.reward;
    if (rw.type === 'heal') {
      hp = Math.min(MAX_HP, hp + 1);
      spawnFloatText(br.wx, br.wz - 0.05, '❤️ 生命修复 +1!', '#4ade80', 16);
      syncHud();
    } else if (rw.type === 'weapon') {
      upgradeWeaponBy(1, '🛢️ 轰碎补给桶 · 火力升级！');
    } else if (rw.type === 'airstrike') {
      triggerJetAirstrike(2, 160, false);
      spawnFloatText(br.wx, br.wz - 0.05, '✈️ 紧急战机支援!', '#38bdf8', 16);
    } else {
      overdriveTimer = Math.max(overdriveTimer, rw.dur || 4.5);
      spawnFloatText(br.wx, br.wz - 0.05, '🔥 火力过载狂暴!', '#fde047', 16);
      syncHud();
    }
  }

  function updateVfx(dt) {
    for (let i = barricadeBlasts.length - 1; i >= 0; i--) {
      barricadeBlasts[i].life -= dt;
      if (barricadeBlasts[i].life <= 0) barricadeBlasts.splice(i, 1);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      const prog = 1 - s.life / s.maxLife;
      s.r = 4 + (s.maxR - 4) * (1 - Math.pow(1 - prog, 2.2));
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      if (p.vrot) p.rot += p.vrot * dt;
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        floatTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
      ft.vy *= Math.pow(0.2, dt);
    }
  }

  // ==========================================================================
  // 13. High-Craft Canvas 2D Renderer (Bridge Parallax, 6 Enemies, 10 Weapons, Jets, Boss)
  // ==========================================================================
  function render() {
    if (W < 10 || H < 10) return;

    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate(rand(-shakeMag, shakeMag), rand(-shakeMag * 0.72, shakeMag * 0.72));
    }

    drawBackdropAndBridge();
    drawLaneDividers();
    drawDangerLaneWarnings();
    drawBossBeams();

    if (activeGate && !activeGate.resolved) {
      drawQuizGates3(activeGate);
    }

    // Depth-sorted ground & low-altitude actors
    const actors = [];
    barrels.forEach(br => actors.push({ z: br.wz, kind: 'barrel', obj: br }));
    enemies.forEach(e => actors.push({ z: e.wz, kind: 'enemy', obj: e }));
    enemyBolts.forEach(eb => actors.push({ z: eb.wz, kind: 'ebolt', obj: eb }));
    if (boss && !boss.dead) actors.push({ z: boss.wz, kind: 'boss', obj: boss });
    actors.sort((a, b) => a.z - b.z);

    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.kind === 'barrel') drawRedBarrel(a.obj);
      else if (a.kind === 'enemy') drawEnemy(a.obj);
      else if (a.kind === 'ebolt') drawEnemyBolt(a.obj);
      else if (a.kind === 'boss') drawMegaBoss(a.obj);
    }

    drawBullets();
    drawPlayerPlatform();
    drawDefenseBarricade();
    drawBarricadeBlasts();
    drawOrbitalBeams();
    drawAlliedAircraft();

    if (activeGate && !activeGate.resolved) {
      drawQuizGateLabels3(activeGate);
    }

    drawShockwavesAndParticles();
    drawEdgeEmbers();
    drawCrimsonVignette();
    drawInCanvasOverlays();

    if (flashAlpha > 0.01 && flashColor) {
      ctx.save();
      ctx.globalAlpha = clamp(flashAlpha, 0, 0.72);
      ctx.fillStyle = flashColor;
      ctx.fillRect(-24, -24, W + 48, H + 48);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBackdropAndBridge() {
    // 1. Cyber-Dusk Atmospheric Sky & Canyon Backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0a1222');
    bgGrad.addColorStop(0.28, '#171f33');
    bgGrad.addColorStop(0.55, '#251a24');
    bgGrad.addColorStop(1, '#0d131c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle sunset horizon glow
    const sunGrad = ctx.createRadialGradient(W * 0.5, H * 0.04, 10, W * 0.5, H * 0.04, W * 0.62);
    sunGrad.addColorStop(0, 'rgba(249, 115, 22, 0.24)');
    sunGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.08)');
    sunGrad.addColorStop(1, 'rgba(10, 18, 34, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, W, H * 0.45);

    // 2. Scrolling Suspension Bridge Towers & Parallax Steel Cables (Left & Right)
    [-1, 1].forEach(side => {
      const towerCount = 3;
      for (let i = 0; i < towerCount; i++) {
        const tz = ((i + scrollOffset * 0.65) % towerCount) / towerCount;
        const base = worldToScreen(side * 1.15, tz);
        const th = 78 * base.s;
        const tw = 9 * base.s;
        const tx = base.x;
        const ty = base.y;

        // Diagonal suspension cables radiating from tower top down onto guardrail
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = Math.max(1, 1.3 * base.s);
        for (let c = -2; c <= 2; c++) {
          const anchor = worldToScreen(side * 1.04, clamp(tz + c * 0.14, 0, 1.08));
          ctx.beginPath();
          ctx.moveTo(tx, ty - th);
          ctx.lineTo(anchor.x, anchor.y);
          ctx.stroke();
        }

        // Steel pylon leg
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.rect(tx - tw * 0.5, ty - th, tw, th + 12);
        ctx.fill();
        ctx.stroke();

        // Blinking red aviation beacon atop tower
        ctx.fillStyle = Math.sin(time * 5 + i) > 0 ? '#ef4444' : '#7f1d1d';
        ctx.beginPath();
        ctx.arc(tx, ty - th - 2, safeR(2.2 * base.s), 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 3. Main Metallic Girder Bridge Deck Trapezoid
    const topL = worldToScreen(-1.0, 0);
    const topR = worldToScreen(1.0, 0);
    const botL = worldToScreen(-1.0, 1.06);
    const botR = worldToScreen(1.0, 1.06);

    const deckGrad = ctx.createLinearGradient(0, 0, 0, H);
    deckGrad.addColorStop(0, '#273244');
    deckGrad.addColorStop(0.35, '#334155');
    deckGrad.addColorStop(0.78, '#3b4a5e');
    deckGrad.addColorStop(1, '#293548');
    ctx.fillStyle = deckGrad;
    ctx.beginPath();
    ctx.moveTo(topL.x, 0);
    ctx.lineTo(topR.x, 0);
    ctx.lineTo(botR.x, H + 10);
    ctx.lineTo(botL.x, H + 10);
    ctx.closePath();
    ctx.fill();

    // Clipped Deck Details
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topL.x, 0);
    ctx.lineTo(topR.x, 0);
    ctx.lineTo(botR.x, H + 10);
    ctx.lineTo(botL.x, H + 10);
    ctx.closePath();
    ctx.clip();

    // Active Lane Luminous Targeting Corridor
    const curLane = getLaneIndex(playerX);
    const l0 = LANE_BOUNDS[curLane];
    const l1 = LANE_BOUNDS[curLane + 1];
    const lt0 = worldToScreen(l0, 0);
    const lt1 = worldToScreen(l1, 0);
    const lb0 = worldToScreen(l0, 1.06);
    const lb1 = worldToScreen(l1, 1.06);
    const gateLive = !!(activeGate && !activeGate.resolved);
    const hlGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (gateLive) {
      hlGrad.addColorStop(0, 'rgba(250, 204, 21, 0.08)');
      hlGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.16)');
      hlGrad.addColorStop(1, 'rgba(250, 204, 21, 0.24)');
    } else {
      hlGrad.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
      hlGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.11)');
      hlGrad.addColorStop(1, 'rgba(250, 204, 21, 0.14)');
    }
    ctx.fillStyle = hlGrad;
    ctx.beginPath();
    ctx.moveTo(lt0.x, 0);
    ctx.lineTo(lt1.x, 0);
    ctx.lineTo(lb1.x, H + 10);
    ctx.lineTo(lb0.x, H + 10);
    ctx.closePath();
    ctx.fill();

    // Metallic Girder Steel Plates & Rivet Expansion Seams
    const rows = 12;
    for (let i = -1; i < rows; i++) {
      const z0 = (i + scrollOffset) / rows;
      const z1 = (i + 1 + scrollOffset) / rows;
      if (z1 < 0 || z0 > 1.08) continue;
      const p0L = worldToScreen(-1, z0);
      const p0R = worldToScreen(1, z0);

      if ((i + 100) % 2 === 0) {
        const p1L = worldToScreen(-1, z1);
        const p1R = worldToScreen(1, z1);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
        ctx.beginPath();
        ctx.moveTo(p0L.x, p0L.y);
        ctx.lineTo(p0R.x, p0R.y);
        ctx.lineTo(p1R.x, p1R.y);
        ctx.lineTo(p1L.x, p1L.y);
        ctx.closePath();
        ctx.fill();
      }

      // Expansion joint line + metallic specular edge
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = Math.max(1.2, 2.0 * p0L.s);
      ctx.beginPath();
      ctx.moveTo(p0L.x, p0L.y);
      ctx.lineTo(p0R.x, p0R.y);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p0L.x, p0L.y + 1.5);
      ctx.lineTo(p0R.x, p0R.y + 1.5);
      ctx.stroke();
    }

    // Animated Hazard Stripes along Both Inner Shoulders!
    const stripes = 18;
    [-1, 1].forEach(side => {
      const innerX = side * 0.935;
      const outerX = side * 1.0;
      for (let i = -1; i < stripes; i++) {
        const z0 = (i + scrollOffset) / stripes;
        const z1 = (i + 0.55 + scrollOffset) / stripes;
        if (z1 < 0 || z0 > 1.08) continue;
        const a = worldToScreen(innerX, z0);
        const b = worldToScreen(outerX, z0);
        const c = worldToScreen(outerX, z1);
        const d = worldToScreen(innerX, z1);
        ctx.fillStyle = (i + 100) % 2 === 0 ? 'rgba(245, 158, 11, 0.72)' : 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.fill();
      }
    });

    // Subtle floor lead-in line right before the fortified rear barricade
    const dl0 = worldToScreen(-0.95, BARRICADE_Z - 0.025);
    const dl1 = worldToScreen(0.95, BARRICADE_Z - 0.025);
    ctx.strokeStyle = hp <= 2 ? 'rgba(239, 68, 68, 0.52)' : hp <= 4 ? 'rgba(245, 158, 11, 0.45)' : 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(dl0.x, dl0.y);
    ctx.lineTo(dl1.x, dl1.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Forward glowing lane chevrons during Quiz Gate approach
    if (gateLive && state === 'playing') {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.34)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let c = 0; c < 3; c++) {
        const cz = clamp(SQUAD_Z - 0.06 - ((c * 0.12 + (time * 0.36) % 0.12)), activeGate.z + 0.04, SQUAD_Z - 0.05);
        if (cz <= activeGate.z + 0.05) continue;
        const cp = worldToScreen(LANE_CENTERS[curLane], cz);
        const cw = 14 * cp.s;
        ctx.beginPath();
        ctx.moveTo(cp.x - cw, cp.y + 5 * cp.s);
        ctx.lineTo(cp.x, cp.y - 4 * cp.s);
        ctx.lineTo(cp.x + cw, cp.y + 5 * cp.s);
        ctx.stroke();
      }
    }

    ctx.restore();

    // 4. Heavy Riveted Steel Guardrails
    [-1, 1].forEach(side => {
      const innerT = worldToScreen(side * 1.0, 0);
      const outerT = worldToScreen(side * 1.08, 0);
      const innerB = worldToScreen(side * 1.0, 1.06);
      const outerB = worldToScreen(side * 1.08, 1.06);

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(innerT.x, 0);
      ctx.lineTo(outerT.x, 0);
      ctx.lineTo(outerB.x, H + 10);
      ctx.lineTo(innerB.x, H + 10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(innerT.x, 0);
      ctx.lineTo(innerB.x, H + 10);
      ctx.stroke();

      const postCount = 12;
      for (let i = 0; i < postCount; i++) {
        const z = (i + scrollOffset) / postCount;
        const pIn = worldToScreen(side * 1.0, z);
        const pOut = worldToScreen(side * 1.08, z);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc((pIn.x + pOut.x) * 0.5, pIn.y, safeR(1.6 * pIn.s), 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function drawLaneDividers() {
    if (dividerFade <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = dividerFade;
    const divXs = [-1 / 3, 1 / 3];
    const endZ = 0.74;
    const segs = 12;

    divXs.forEach(dx => {
      for (let i = 0; i < segs; i++) {
        const z0 = ((i + scrollOffset) / segs) * endZ;
        const z1 = Math.min(endZ, z0 + (endZ / segs) * 0.56);
        if (z1 <= z0 + 0.005) continue;
        const p0 = worldToScreen(dx, z0);
        const p1 = worldToScreen(dx, z1);
        const bw0 = 2.6 * p0.s;
        const bw1 = 2.6 * p1.s;

        ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.beginPath();
        ctx.moveTo(p0.x - bw0, p0.y);
        ctx.lineTo(p0.x + bw0, p0.y);
        ctx.lineTo(p1.x + bw1, p1.y);
        ctx.lineTo(p1.x - bw1, p1.y);
        ctx.closePath();
        ctx.fill();

        // Glowing tactical road stud
        ctx.fillStyle = activeGate ? '#38bdf8' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(p0.x, p0.y, safeR(1.9 * p0.s), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function drawDangerLaneWarnings() {
    if (state !== 'playing') return;
    for (let l = 0; l < 3; l++) {
      const urg = laneDanger[l];
      if (urg <= 0) continue;

      const l0 = LANE_BOUNDS[l] + 0.025;
      const l1 = LANE_BOUNDS[l + 1] - 0.025;
      const t0 = worldToScreen(l0, DANGER_Z - 0.04);
      const t1 = worldToScreen(l1, DANGER_Z - 0.04);
      const b0 = worldToScreen(l0, BARRICADE_Z);
      const b1 = worldToScreen(l1, BARRICADE_Z);

      const pulse = 0.55 + 0.45 * Math.sin(time * (10 + urg * 8));
      const baseA = (0.16 + 0.24 * urg) * pulse;

      ctx.save();
      const grad = ctx.createLinearGradient(0, t0.y, 0, b0.y);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      grad.addColorStop(0.55, `rgba(239, 68, 68, ${baseA})`);
      grad.addColorStop(1, `rgba(220, 38, 38, ${Math.min(0.62, baseA * 1.65)})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(t0.x, t0.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(b0.x, b0.y);
      ctx.closePath();
      ctx.fill();

      // Animated crimson danger chevrons flowing toward the threatened barricade!
      ctx.strokeStyle = `rgba(254, 202, 202, ${0.55 + 0.42 * pulse})`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let c = 0; c < 3; c++) {
        const cz = DANGER_Z + ((c * 0.11 + (time * 0.38) % 0.11));
        if (cz >= BARRICADE_Z - 0.03) continue;
        const cp = worldToScreen(LANE_CENTERS[l], cz);
        const cw = 15 * cp.s;
        ctx.beginPath();
        ctx.moveTo(cp.x - cw, cp.y - 4 * cp.s);
        ctx.lineTo(cp.x, cp.y + 5 * cp.s);
        ctx.lineTo(cp.x + cw, cp.y - 4 * cp.s);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ===== Fortified 3-Lane Defense Barricade & Energy Shield Wall =====
  function drawDefenseBarricade() {
    const leftEdge = worldToScreen(-0.985, BARRICADE_Z);
    const rightEdge = worldToScreen(0.985, BARRICADE_Z);
    const totalW = rightEdge.x - leftEdge.x;
    const barY = Math.min(leftEdge.y, H - 29);
    const barH = clamp(H - barY - 2, 22, 31);

    // Health-based shield integrity palette: Cyan (6-5) -> Amber (4-3) -> Urgent Crimson Flicker (2-1)
    const isCritical = hp <= 2;
    const isDamaged = hp <= 4 && hp > 2;
    const critFlicker = isCritical ? (Math.sin(time * 24) > -0.35 ? 0.92 : 0.28) : 1;
    const shieldMain = isCritical ? '#ef4444' : isDamaged ? '#f59e0b' : '#38bdf8';
    const shieldCore = isCritical ? '#fecaca' : isDamaged ? '#fef08a' : '#e0f2fe';
    const shieldGlow = isCritical
      ? `rgba(239, 68, 68, ${0.65 * critFlicker})`
      : isDamaged
        ? 'rgba(245, 158, 11, 0.5)'
        : 'rgba(56, 189, 248, 0.48)';

    ctx.save();

    // Soft upward energy field aura behind wall
    const auraG = ctx.createLinearGradient(0, barY - 18, 0, barY + 4);
    auraG.addColorStop(0, 'rgba(56, 189, 248, 0)');
    auraG.addColorStop(1, shieldGlow);
    ctx.fillStyle = auraG;
    ctx.fillRect(leftEdge.x, barY - 18, totalW, 20);

    // Draw each of the 3 lane barricade segments individually for per-lane damage/warning feedback
    for (let l = 0; l < 3; l++) {
      const segL = worldToScreen(l === 0 ? -0.985 : LANE_BOUNDS[l], BARRICADE_Z);
      const segR = worldToScreen(l === 2 ? 0.985 : LANE_BOUNDS[l + 1], BARRICADE_Z);
      const sx = segL.x + (l === 0 ? 0 : 1.5);
      const sw = Math.max(20, segR.x - segL.x - (l === 1 ? 3 : 1.5));
      const impact = barricadeImpact[l];
      const danger = state === 'playing' ? laneDanger[l] : 0;
      const recoilY = impact * 3.2;
      const sy = barY + recoilY;

      // Armored blast-wall steel chassis
      const wallG = ctx.createLinearGradient(0, sy, 0, sy + barH);
      if (impact > 0.1) {
        wallG.addColorStop(0, '#7f1d1d');
        wallG.addColorStop(0.5, '#450a0a');
        wallG.addColorStop(1, '#1c1917');
      } else if (danger > 0) {
        wallG.addColorStop(0, '#45121d');
        wallG.addColorStop(0.55, '#1e1b2e');
        wallG.addColorStop(1, '#0f172a');
      } else {
        wallG.addColorStop(0, '#334155');
        wallG.addColorStop(0.45, '#1e293b');
        wallG.addColorStop(1, '#0b1120');
      }
      ctx.fillStyle = wallG;
      ctx.strokeStyle = impact > 0.1 ? '#fb923c' : danger > 0 ? '#ef4444' : '#475569';
      ctx.lineWidth = impact > 0.1 || danger > 0 ? 1.8 : 1.3;
      ctx.beginPath();
      safeRoundRect(ctx, sx, sy, sw, barH, 4);
      ctx.fill();
      ctx.stroke();

      // Industrial hazard chevron base strip along bottom of armor plate
      ctx.save();
      ctx.beginPath();
      safeRoundRect(ctx, sx + 1, sy + barH - 5.5, sw - 2, 4.5, 2);
      ctx.clip();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx, sy + barH - 6, sw, 6);
      ctx.fillStyle = isCritical || danger > 0 ? 'rgba(239, 68, 68, 0.85)' : 'rgba(245, 158, 11, 0.72)';
      for (let hx = sx - 8; hx < sx + sw + 8; hx += 12) {
        ctx.beginPath();
        ctx.moveTo(hx, sy + barH);
        ctx.lineTo(hx + 6, sy + barH);
        ctx.lineTo(hx + 9, sy + barH - 6);
        ctx.lineTo(hx + 3, sy + barH - 6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Top Glowing Energy Shield Strip on this lane segment
      const segShieldColor = impact > 0.15
        ? '#fde047'
        : danger > 0
          ? (Math.sin(time * 18) > 0 ? '#ef4444' : '#fde047')
          : shieldMain;
      const segAlpha = impact > 0.15 ? 1 : danger > 0 ? 0.96 : critFlicker;
      ctx.save();
      ctx.globalAlpha = segAlpha;
      ctx.fillStyle = segShieldColor;
      ctx.fillRect(sx + 2, sy - 2.5, sw - 4, 4.2);
      ctx.fillStyle = impact > 0.15 ? '#ffffff' : shieldCore;
      ctx.fillRect(sx + 4, sy - 1.5, sw - 8, 1.8);
      ctx.restore();

      // Structural Damage Cracks when HP <= 4 (more severe at HP <= 2) OR during impact!
      if (isDamaged || isCritical || impact > 0.08) {
        const crackCol = impact > 0.1 ? '#fde047' : isCritical ? '#f87171' : '#fbbf24';
        ctx.strokeStyle = crackCol;
        ctx.lineWidth = isCritical || impact > 0.1 ? 1.6 : 1.1;
        ctx.beginPath();
        const cx1 = sx + sw * 0.26;
        ctx.moveTo(cx1, sy + 1);
        ctx.lineTo(cx1 + 4, sy + barH * 0.42);
        ctx.lineTo(cx1 - 2, sy + barH * 0.72);
        if (isCritical || impact > 0.1) {
          const cx2 = sx + sw * 0.72;
          ctx.moveTo(cx2, sy + 1);
          ctx.lineTo(cx2 - 5, sy + barH * 0.38);
          ctx.lineTo(cx2 + 3, sy + barH * 0.76);
          ctx.moveTo(cx1 + 4, sy + barH * 0.42);
          ctx.lineTo(cx1 + 11, sy + barH * 0.56);
        }
        ctx.stroke();
      }

      // Live Pulsing "⚠️ 漏兵警告!" Badge right above any endangered unguarded lane!
      if (danger > 0) {
        const pulse = 0.72 + 0.28 * Math.sin(time * 16);
        const bw = Math.min(sw - 4, 86);
        const bh = 18;
        const bx = sx + (sw - bw) * 0.5;
        const by = sy - 23;
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = 'rgba(185, 28, 28, 0.94)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        safeRoundRect(ctx, bx, by, bw, bh, 999);
        ctx.fill();
        ctx.stroke();
        ctx.font = `900 ${W < 360 ? 9.5 : 10.5}px -apple-system, "PingFang SC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('⚠️ 漏兵警告!', sx + sw * 0.5, by + bh * 0.5 + 0.5, bw - 6);
        ctx.restore();
      }
    }

    // Heavy Steel Bulkhead Pylons separating the 3 lanes
    const pylonXs = [-0.985, -1 / 3, 1 / 3, 0.985];
    pylonXs.forEach(pxWorld => {
      const pp = worldToScreen(pxWorld, BARRICADE_Z);
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      safeRoundRect(ctx, pp.x - 4, barY - 4, 8, barH + 5, 2);
      ctx.fill();
      ctx.stroke();
      // Emitter LED dot
      ctx.fillStyle = shieldMain;
      ctx.beginPath();
      ctx.arc(pp.x, barY + 1, 2.1, 0, Math.PI * 2);
      ctx.fill();
    });

    // Crisp Bridge-Deck Stencil Text Centered on the Fortified Barricade Wall
    const stencilSize = W < 360 ? 10.5 : 11.5;
    ctx.font = `900 ${stencilSize}px -apple-system, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textY = barY + barH * 0.45;
    const labelTxt = '🛡️ 后方防线 · 漏兵即炸血';
    const labelW = Math.min(totalW - 20, ctx.measureText(labelTxt).width + 16);

    ctx.fillStyle = isCritical
      ? `rgba(127, 29, 29, ${0.86 * critFlicker + 0.14})`
      : 'rgba(9, 15, 29, 0.84)';
    ctx.strokeStyle = isCritical ? 'rgba(248, 113, 113, 0.85)' : isDamaged ? 'rgba(251, 191, 36, 0.72)' : 'rgba(56, 189, 248, 0.6)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    safeRoundRect(ctx, W * 0.5 - labelW * 0.5, textY - 8.5, labelW, 17, 999);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#070b14';
    ctx.strokeText(labelTxt, W * 0.5, textY + 0.5, labelW - 10);
    ctx.fillStyle = isCritical ? '#fecaca' : isDamaged ? '#fef08a' : '#e0f2fe';
    ctx.fillText(labelTxt, W * 0.5, textY + 0.5, labelW - 10);

    ctx.restore();
  }

  // ===== Dramatic On-Screen Barricade Leak Fireball Explosions =====
  function drawBarricadeBlasts() {
    for (let i = 0; i < barricadeBlasts.length; i++) {
      const bl = barricadeBlasts[i];
      const prog = 1 - bl.life / bl.maxLife;
      const fade = clamp(bl.life / (bl.maxLife * 0.72), 0, 1);
      const p = worldToScreen(bl.wx, bl.wz);
      const baseR = (bl.isHeavy ? 66 : 48) * (0.45 + 0.75 * Math.sin(Math.min(1, prog * 1.4) * Math.PI * 0.5));
      const cy = Math.min(p.y - 6, H - 20);

      ctx.save();
      ctx.globalAlpha = fade;

      // Outer crimson-orange blast fireball halo
      const outerG = ctx.createRadialGradient(p.x, cy, 2, p.x, cy, safeR(baseR * 1.35));
      outerG.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      outerG.addColorStop(0.24, 'rgba(254, 240, 138, 0.95)');
      outerG.addColorStop(0.52, 'rgba(249, 115, 22, 0.88)');
      outerG.addColorStop(0.8, 'rgba(220, 38, 38, 0.65)');
      outerG.addColorStop(1, 'rgba(153, 27, 27, 0)');
      ctx.fillStyle = outerG;
      ctx.beginPath();
      ctx.arc(p.x, cy, safeR(baseR * 1.35), 0, Math.PI * 2);
      ctx.fill();

      // Jagged fiery starburst spikes ripping upward from the barricade!
      const spikes = bl.isHeavy ? 12 : 9;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
      ctx.beginPath();
      for (let s = 0; s < spikes * 2; s++) {
        const ang = (s / (spikes * 2)) * Math.PI * 2 + prog * 1.1;
        const rad = s % 2 === 0 ? baseR * 0.98 : baseR * 0.36;
        const sx = p.x + Math.cos(ang) * rad;
        const sy = cy + Math.sin(ang) * rad * 0.85;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  // ===== Full-Canvas Crimson Vignette Breach Flash =====
  function drawCrimsonVignette() {
    if (vignetteAlpha <= 0.01) return;
    const a = clamp(vignetteAlpha, 0, 1);
    const maxR = Math.hypot(W, H) * 0.62;
    ctx.save();
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.24, W * 0.5, H * 0.5, safeR(maxR));
    vg.addColorStop(0, 'rgba(220, 38, 38, 0)');
    vg.addColorStop(0.62, `rgba(220, 38, 38, ${0.26 * a})`);
    vg.addColorStop(1, `rgba(185, 28, 28, ${0.78 * a})`);
    ctx.fillStyle = vg;
    ctx.fillRect(-16, -16, W + 32, H + 32);
    ctx.restore();
  }

  function drawBossBeams() {
    for (let i = 0; i < bossBeams.length; i++) {
      const bm = bossBeams[i];
      const l0 = LANE_BOUNDS[bm.lane] + 0.03;
      const l1 = LANE_BOUNDS[bm.lane + 1] - 0.03;
      const topZ = boss ? boss.wz + 0.05 : 0.16;
      const t0 = worldToScreen(l0, topZ);
      const t1 = worldToScreen(l1, topZ);
      const b0 = worldToScreen(l0, 1.06);
      const b1 = worldToScreen(l1, 1.06);

      ctx.save();
      if (bm.state === 'telegraph') {
        const pulse = 0.22 + 0.24 * Math.abs(Math.sin(time * 16));
        ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
        ctx.beginPath();
        ctx.moveTo(t0.x, t0.y);
        ctx.lineTo(t1.x, t1.y);
        ctx.lineTo(b1.x, b1.y);
        ctx.lineTo(b0.x, b0.y);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        ctx.stroke();

        const warnP = worldToScreen(LANE_CENTERS[bm.lane], 0.64);
        ctx.font = '900 13px -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('⚠️ 激光预警', warnP.x, warnP.y);
      } else {
        const a = clamp(bm.timer / bm.maxTimer, 0, 1);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.72 * a})`;
        ctx.beginPath();
        ctx.moveTo(t0.x, t0.y);
        ctx.lineTo(t1.x, t1.y);
        ctx.lineTo(b1.x, b1.y);
        ctx.lineTo(b0.x, b0.y);
        ctx.closePath();
        ctx.fill();

        const c0 = worldToScreen(LANE_CENTERS[bm.lane], topZ);
        const c1 = worldToScreen(LANE_CENTERS[bm.lane], 1.06);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * a})`;
        ctx.lineWidth = 10 * a;
        ctx.beginPath();
        ctx.moveTo(c0.x, c0.y);
        ctx.lineTo(c1.x, c1.y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ===== 3-Lane Quiz Prism Gates (Zero Color Spoiler!) =====
  function drawQuizGates3(g) {
    const curLane = getLaneIndex(playerX);
    for (let l = 0; l < 3; l++) {
      const opt = g.lanes[l];
      const p = worldToScreen(LANE_CENTERS[l], g.z);
      const gw = (p.hw * 2 / 3) * 0.91;
      const gh = 62 * p.s;
      const x = p.x - gw * 0.5;
      const y = p.y - gh * 0.88;
      const isSelected = l === curLane;
      const isIdk = !!(opt && opt.isIdk);

      ctx.save();
      // Floor reflection glow
      const refG = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, safeR(gw * 0.56));
      refG.addColorStop(0, isSelected ? 'rgba(250, 204, 21, 0.45)' : isIdk ? 'rgba(234, 179, 8, 0.34)' : 'rgba(99, 102, 241, 0.38)');
      refG.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.fillStyle = refG;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 3 * p.s, safeR(gw * 0.52), safeR(11 * p.s), 0, 0, Math.PI * 2);
      ctx.fill();

      // Gate Prism Field
      const fieldG = ctx.createLinearGradient(x, y, x, y + gh);
      if (isIdk) {
        fieldG.addColorStop(0, 'rgba(180, 83, 9, 0.82)');
        fieldG.addColorStop(1, 'rgba(69, 26, 3, 0.62)');
      } else {
        fieldG.addColorStop(0, 'rgba(59, 130, 246, 0.82)');
        fieldG.addColorStop(0.55, 'rgba(79, 70, 229, 0.72)');
        fieldG.addColorStop(1, 'rgba(30, 27, 75, 0.62)');
      }
      ctx.fillStyle = fieldG;
      ctx.strokeStyle = isSelected ? '#fde047' : isIdk ? '#fbbf24' : '#93c5fd';
      ctx.lineWidth = isSelected ? Math.max(2.6, 3.3 * p.s) : Math.max(1.6, 2.1 * p.s);
      if (isIdk) ctx.setLineDash([5, 3]);
      ctx.beginPath();
      safeRoundRect(ctx, x, y, gw, gh, Math.max(6, 11 * p.s));
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Side neon pillars
      ctx.fillStyle = isSelected ? '#fef08a' : '#e0f2fe';
      ctx.fillRect(x + 2, y + 4 * p.s, 3 * p.s, gh - 8 * p.s);
      ctx.fillRect(x + gw - 2 - 3 * p.s, y + 4 * p.s, 3 * p.s, gh - 8 * p.s);
      ctx.restore();
    }
  }

  function drawQuizGateLabels3(g) {
    const curLane = getLaneIndex(playerX);
    for (let l = 0; l < 3; l++) {
      const opt = g.lanes[l];
      if (!opt) continue;
      const p = worldToScreen(LANE_CENTERS[l], g.z);
      const gw = (p.hw * 2 / 3) * 0.91;
      const gh = 62 * p.s;
      const y = p.y - gh * 0.88;
      const isSelected = l === curLane;

      ctx.save();
      const txt = opt.label;
      const baseSz = txt.length > 6 ? 12.2 : txt.length > 4 ? 13.8 : 15.6;
      const fontSize = Math.max(10.5, Math.round(baseSz * Math.max(0.84, p.s)));
      ctx.font = `900 ${fontSize}px -apple-system, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#070b14';
      ctx.lineJoin = 'round';

      // Clean 2-line wrap if option has > 6 CJK chars
      if (txt.length > 6 && gw < 120) {
        const mid = Math.ceil(txt.length / 2);
        const l1 = txt.slice(0, mid);
        const l2 = txt.slice(mid);
        const cy = y + gh * 0.5;
        ctx.strokeText(l1, p.x, cy - fontSize * 0.58, gw - 10);
        ctx.fillStyle = isSelected ? '#fef08a' : '#ffffff';
        ctx.fillText(l1, p.x, cy - fontSize * 0.58, gw - 10);
        ctx.strokeText(l2, p.x, cy + fontSize * 0.58, gw - 10);
        ctx.fillText(l2, p.x, cy + fontSize * 0.58, gw - 10);
      } else {
        ctx.strokeText(txt, p.x, y + gh * 0.52, gw - 10);
        ctx.fillStyle = isSelected ? '#fef08a' : '#ffffff';
        ctx.fillText(txt, p.x, y + gh * 0.52, gw - 10);
      }
      ctx.restore();
    }
  }

  // ===== Red Supply Barrel =====
  function drawRedBarrel(br) {
    const p = worldToScreen(br.wx, br.wz);
    const sc = p.s * (1 + br.jiggle * 0.08);
    const bw = 28 * sc;
    const bh = 36 * sc;

    ctx.save();
    ctx.translate(p.x, p.y);
    // Cast shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(3 * sc, 3 * sc, safeR(bw * 0.62), safeR(6 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    // Barrel body
    const g = ctx.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
    g.addColorStop(0, br.hitFlash > 0.25 ? '#ffffff' : '#991b1b');
    g.addColorStop(0.45, br.hitFlash > 0.25 ? '#fef08a' : '#ef4444');
    g.addColorStop(1, br.hitFlash > 0.25 ? '#ffffff' : '#7f1d1d');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    safeRoundRect(ctx, -bw * 0.5, -bh, bw, bh, 5 * sc);
    ctx.fill();
    ctx.stroke();

    // Steel ribs
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-bw * 0.5, -bh * 0.72, bw, 3 * sc);
    ctx.fillRect(-bw * 0.5, -bh * 0.28, bw, 3 * sc);

    // Reward Icon & HP counter
    ctx.font = `900 ${Math.max(10, Math.round(12 * sc))}px ui-monospace, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    const hpTxt = `${Math.max(1, Math.ceil(br.hp))}`;
    ctx.strokeText(hpTxt, 0, -bh * 0.5);
    ctx.fillText(hpTxt, 0, -bh * 0.5);

    ctx.font = `900 ${Math.max(9.5, Math.round(10.5 * sc))}px -apple-system, "PingFang SC", sans-serif`;
    ctx.strokeText(br.reward.label, 0, -bh - 9 * sc);
    ctx.fillStyle = '#fde047';
    ctx.fillText(br.reward.label, 0, -bh - 9 * sc);
    ctx.restore();
  }

  // ===== 6 Distinct Enemy Models =====
  function drawEnemy(e) {
    const p = worldToScreen(e.wx, e.wz);
    const sc = p.s;
    const flash = e.hitFlash > 0.25;
    const frenzy = enemyFrenzyTimer > 0;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Directional cast shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    if (e.aerial) {
      ctx.ellipse(4 * sc, 5 * sc, safeR(13 * sc), safeR(4.5 * sc), 0, 0, Math.PI * 2);
    } else {
      const sw = e.type === 'apc' ? 24 : e.type === 'brute' ? 20 : e.type === 'shield' ? 16 : 11;
      ctx.ellipse(3 * sc, 3 * sc, safeR(sw * sc), safeR(5 * sc), 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Red frenzy speed aura OR imminent leak-danger target lock ring!
    const isLeakingDanger = state === 'playing' && e.lane !== getLaneIndex(playerX) && e.wz >= DANGER_Z;
    if (isLeakingDanger) {
      const pulse = 0.6 + 0.4 * Math.sin(time * 18);
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 2 * sc, safeR(20 * sc), safeR(8.5 * sc), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (frenzy) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 2 * sc, safeR(15 * sc), safeR(6 * sc), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (e.type === 'zombie') {
      // 1. 早会僵尸
      const bob = Math.abs(Math.sin(time * 9 + e.phase)) * 3.5 * sc;
      ctx.translate(0, -bob);
      ctx.fillStyle = flash ? '#ffffff' : '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -8 * sc, -19 * sc, 16 * sc, 16 * sc, 4 * sc);
      ctx.fill();
      ctx.stroke();

      // Red tie
      if (!flash) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(0, -17 * sc);
        ctx.lineTo(2.4 * sc, -9 * sc);
        ctx.lineTo(0, -6 * sc);
        ctx.lineTo(-2.4 * sc, -9 * sc);
        ctx.closePath();
        ctx.fill();
      }
      // Head
      ctx.fillStyle = flash ? '#ffffff' : '#2dd4bf';
      ctx.beginPath();
      ctx.arc(0, -25 * sc, safeR(8.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-4 * sc, -26 * sc, 2.5 * sc, 2.5 * sc);
        ctx.fillRect(1.5 * sc, -26 * sc, 2.5 * sc, 2.5 * sc);
      }
    } else if (e.type === 'runner') {
      // 2. 加急 DDL 冲刺狗 (Lean orange-red cyber-hound sprinter!)
      const leap = Math.abs(Math.sin(time * 16 + e.phase)) * 6 * sc;
      ctx.translate(0, -leap);
      // Speed streaks
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10 * sc, -12 * sc);
      ctx.lineTo(-10 * sc, -26 * sc);
      ctx.moveTo(10 * sc, -12 * sc);
      ctx.lineTo(10 * sc, -26 * sc);
      ctx.stroke();

      ctx.fillStyle = flash ? '#ffffff' : '#ea580c';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8 * sc;
      // Sleek hound body
      ctx.beginPath();
      safeRoundRect(ctx, -9 * sc, -14 * sc, 18 * sc, 11 * sc, 5 * sc);
      ctx.fill();
      ctx.stroke();
      // Pointed ears & glowing visor snout
      ctx.fillStyle = flash ? '#ffffff' : '#f97316';
      ctx.beginPath();
      ctx.moveTo(-8 * sc, -13 * sc);
      ctx.lineTo(-11 * sc, -22 * sc);
      ctx.lineTo(-3 * sc, -16 * sc);
      ctx.lineTo(3 * sc, -16 * sc);
      ctx.lineTo(11 * sc, -22 * sc);
      ctx.lineTo(8 * sc, -13 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-5 * sc, -11 * sc, 10 * sc, 3 * sc);
      }
      drawEnemyTag('DDL', 0, -27 * sc, '#f59e0b', '#111827', sc);
    } else if (e.type === 'shield') {
      // 3. PPT 铁盾兵 (Wide glowing riot shield!)
      const bob = Math.abs(Math.sin(time * 6 + e.phase)) * 2 * sc;
      ctx.translate(0, -bob);
      // Helmet behind shield
      ctx.fillStyle = flash ? '#ffffff' : '#475569';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      ctx.arc(0, -28 * sc, safeR(8 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wide Riot Shield in front
      const shCol = e.shieldFlash > 0.2 ? '#e0f2fe' : (flash ? '#ffffff' : '#0284c7');
      ctx.fillStyle = shCol;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -15 * sc, -24 * sc, 30 * sc, 23 * sc, 5 * sc);
      ctx.fill();
      ctx.stroke();
      // PPT emblem
      ctx.fillStyle = '#0f172a';
      ctx.font = `900 ${Math.max(8, Math.round(9.5 * sc))}px ui-monospace, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PPT', 0, -12.5 * sc);
      drawEnemyHpBar(e, -40 * sc, 28 * sc, sc);
    } else if (e.type === 'drone') {
      // 4. 需求变更无人机 (Hovering aerial quadcopter!)
      const hoverY = -30 * sc + Math.sin(time * 7 + e.phase) * 4 * sc;
      ctx.translate(0, hoverY);
      // X-frame arms
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.2 * sc;
      ctx.beginPath();
      ctx.moveTo(-13 * sc, -6 * sc);
      ctx.lineTo(13 * sc, 6 * sc);
      ctx.moveTo(13 * sc, -6 * sc);
      ctx.lineTo(-13 * sc, 6 * sc);
      ctx.stroke();
      // 4 spinning blurred rotors
      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
      [[-13, -6], [13, -6], [-13, 6], [13, 6]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.ellipse(rx * sc, ry * sc, safeR(6 * sc), safeR(2.6 * sc), 0, 0, Math.PI * 2);
        ctx.fill();
      });
      // Drone core pod
      ctx.fillStyle = flash ? '#ffffff' : '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, safeR(7.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Blinking red eye
      ctx.fillStyle = Math.sin(time * 12) > 0 ? '#ef4444' : '#fca5a5';
      ctx.beginPath();
      ctx.arc(0, 1 * sc, safeR(2.8 * sc), 0, Math.PI * 2);
      ctx.fill();
      drawEnemyTag('变更', 0, -15 * sc, '#7c3aed', '#ffffff', sc);
    } else if (e.type === 'brute') {
      // 5. 跨部门巨像 (Huge armored crimson-slate juggernaut with HP bar!)
      const stomp = Math.abs(Math.sin(time * 5.2 + e.phase)) * 4 * sc;
      ctx.translate(0, -stomp);
      ctx.fillStyle = flash ? '#ffffff' : '#1e293b';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2.4 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -18 * sc, -36 * sc, 36 * sc, 33 * sc, 7 * sc);
      ctx.fill();
      ctx.stroke();
      // Armored crimson pauldrons
      ctx.fillStyle = flash ? '#ffffff' : '#b91c1c';
      ctx.beginPath();
      safeRoundRect(ctx, -23 * sc, -35 * sc, 11 * sc, 14 * sc, 4 * sc);
      safeRoundRect(ctx, 12 * sc, -35 * sc, 11 * sc, 14 * sc, 4 * sc);
      ctx.fill();
      ctx.stroke();
      // Visored helmet
      ctx.fillStyle = flash ? '#ffffff' : '#475569';
      ctx.beginPath();
      ctx.arc(0, -43 * sc, safeR(11 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-7 * sc, -45 * sc, 14 * sc, 3.6 * sc);
      }
      drawEnemyTag('跨部门', 0, -58 * sc, '#dc2626', '#ffffff', sc);
      drawEnemyHpBar(e, -67 * sc, 36 * sc, sc);
    } else if (e.type === 'apc') {
      // 6. 周报重装战车 (Armored 6-wheel Enemy APC with twin cannons!)
      const rumble = Math.sin(time * 18 + e.phase) * 1.2 * sc;
      ctx.translate(0, rumble);
      // 6 Armored wheels
      ctx.fillStyle = '#0f172a';
      [-20, 15].forEach(wx => {
        for (let w = 0; w < 3; w++) {
          ctx.fillRect(wx * sc, (-28 + w * 9) * sc, 5 * sc, 7 * sc);
        }
      });
      // Sloped APC Hull
      ctx.fillStyle = flash ? '#ffffff' : '#3f1d28';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -18 * sc, -34 * sc, 36 * sc, 32 * sc, 6 * sc);
      ctx.fill();
      ctx.stroke();
      // Twin Forward Cannons
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-7 * sc, -4 * sc, 4 * sc, 11 * sc);
      ctx.fillRect(3 * sc, -4 * sc, 4 * sc, 11 * sc);
      // Turret cupola
      ctx.fillStyle = flash ? '#ffffff' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(0, -19 * sc, safeR(9 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawEnemyTag('周报战车', 0, -42 * sc, '#991b1b', '#fef08a', sc);
      drawEnemyHpBar(e, -52 * sc, 40 * sc, sc);
    }

    ctx.restore();
  }

  function drawEnemyTag(txt, x, y, bg, fg, sc) {
    ctx.font = `900 ${Math.max(7.5, Math.round(8.2 * sc))}px -apple-system, "PingFang SC", sans-serif`;
    const tw = ctx.measureText(txt).width + 8 * sc;
    const th = 11 * sc;
    ctx.fillStyle = bg;
    ctx.beginPath();
    safeRoundRect(ctx, x - tw * 0.5, y - th * 0.5, tw, th, 4 * sc);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, x, y + 0.5);
  }

  function drawEnemyHpBar(e, y, bw, sc) {
    const ratio = clamp(e.hp / e.maxHp, 0, 1);
    const bh = Math.max(3, 4.2 * sc);
    ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
    ctx.fillRect(-bw * 0.5, y, bw, bh);
    ctx.fillStyle = ratio > 0.45 ? '#fb7185' : '#fde047';
    ctx.fillRect(-bw * 0.5, y, bw * ratio, bh);
  }

  function drawEnemyBolt(eb) {
    const p = worldToScreen(eb.wx, eb.wz);
    const r = safeR(8 * p.s);
    ctx.save();
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, safeR(r * 1.5));
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.5, '#ef4444');
    g.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, safeR(r * 1.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===== Mega Boss: 「周一终极航母 · 跨季度超巨型需求母舰」 =====
  function drawMegaBoss(b) {
    const p = worldToScreen(b.wx, b.wz);
    const sc = p.s * 1.38;
    const hover = Math.sin(b.hoverPhase) * 4.5 * sc;
    const flash = b.hitFlash > 0.25;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Massive ground shadow over bridge
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 14 * sc, safeR(86 * sc), safeR(22 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, hover);

    // Exhaust thrusters behind carrier
    [-54, -24, 24, 54].forEach(ex => {
      const fl = (10 + Math.sin(time * 24 + ex) * 4) * sc;
      const eg = ctx.createLinearGradient(ex * sc, -48 * sc, ex * sc, -48 * sc - fl);
      eg.addColorStop(0, '#fef08a');
      eg.addColorStop(0.5, '#f97316');
      eg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(ex * sc, -48 * sc - fl * 0.4, safeR(5 * sc), safeR(fl * 0.6), 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Swept Dreadnought Wing Hull
    ctx.fillStyle = flash ? '#ffffff' : '#1e293b';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 18 * sc);
    ctx.lineTo(82 * sc, -12 * sc);
    ctx.lineTo(74 * sc, -42 * sc);
    ctx.lineTo(30 * sc, -50 * sc);
    ctx.lineTo(-30 * sc, -50 * sc);
    ctx.lineTo(-74 * sc, -42 * sc);
    ctx.lineTo(-82 * sc, -12 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner Flight Deck Armor Plates
    ctx.fillStyle = flash ? '#fef08a' : '#334155';
    ctx.beginPath();
    ctx.moveTo(0, 10 * sc);
    ctx.lineTo(54 * sc, -12 * sc);
    ctx.lineTo(44 * sc, -38 * sc);
    ctx.lineTo(-44 * sc, -38 * sc);
    ctx.lineTo(-54 * sc, -12 * sc);
    ctx.closePath();
    ctx.fill();

    // Twin Side Plasma Turrets & Missile Sponsons
    [-52, 52].forEach(tx => {
      ctx.fillStyle = flash ? '#ffffff' : '#7f1d1d';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      safeRoundRect(ctx, (tx - 11) * sc, -26 * sc, 22 * sc, 20 * sc, 5 * sc);
      ctx.fill();
      ctx.stroke();
      // Twin barrels pointing down bridge
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect((tx - 5) * sc, -8 * sc, 3.5 * sc, 15 * sc);
      ctx.fillRect((tx + 1.5) * sc, -8 * sc, 3.5 * sc, 15 * sc);
    });

    // Pulsing Central Crimson Reactor Core
    const corePulse = 1 + 0.14 * Math.sin(time * 9);
    const cg = ctx.createRadialGradient(0, -16 * sc, 2, 0, -16 * sc, safeR(20 * sc * corePulse));
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.35, '#fde047');
    cg.addColorStop(0.7, '#ef4444');
    cg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, -16 * sc, safeR(20 * sc * corePulse), 0, Math.PI * 2);
    ctx.fill();

    // Rotating Radar Dish
    ctx.save();
    ctx.translate(0, -34 * sc);
    ctx.rotate(time * 2.5);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2 * sc;
    ctx.beginPath();
    ctx.moveTo(-12 * sc, 0);
    ctx.lineTo(12 * sc, 0);
    ctx.stroke();
    ctx.restore();

    // Boss Speech Bubble Quip
    const quip = BOSS_QUIPS[b.quipIndex] || BOSS_QUIPS[0];
    ctx.font = `800 ${Math.max(9.5, Math.round(10 * sc))}px -apple-system, "PingFang SC", sans-serif`;
    const qw = ctx.measureText(quip).width + 14;
    const qy = -64 * sc;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    safeRoundRect(ctx, -qw * 0.5, qy - 9.5, qw, 19, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(quip, 0, qy);

    ctx.restore();
  }

  // ===== 10-Tier Escalating Player Platform Model on Canvas =====
  function drawPlayerPlatform() {
    if (state === 'defeat') return;
    if (invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) return;

    const p = worldToScreen(playerX, SQUAD_Z);
    const sc = p.s;
    const lean = clamp(playerVelX * 0.055, -0.18, 0.18);
    const kickY = recoilAmt * 4.5 * sc;
    const w = WEAPONS[weaponLv] || WEAPONS[1];

    ctx.save();
    ctx.translate(p.x, p.y + kickY);
    ctx.rotate(lean);

    // Directional Ground Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    const shW = weaponLv >= 6 ? 32 : weaponLv >= 5 ? 24 : 16;
    ctx.beginPath();
    ctx.ellipse(4 * sc, 8 * sc, safeR(shW * sc), safeR(10 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    // Overdrive Ring
    if (overdriveTimer > 0) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 4 * sc, safeR((shW + 8) * sc), safeR(14 * sc), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (weaponLv <= 4) {
      // ===== Lv.1 - Lv.4: Escalating Vanguard Infantry / Exo-Grenadier =====
      const stride = Math.sin(time * 13) * 2.5 * sc;
      // Boots
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#070b14';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -8 * sc, -2 * sc + stride, 6 * sc, 10 * sc, 2.5 * sc);
      safeRoundRect(ctx, 2 * sc, -2 * sc - stride, 6 * sc, 10 * sc, 2.5 * sc);
      ctx.fill();
      ctx.stroke();

      // Armored torso (wider on Lv.3-4)
      const bodyW = weaponLv >= 3 ? 24 : 20;
      ctx.fillStyle = weaponLv === 4 ? '#3f2e21' : weaponLv === 3 ? '#334155' : '#1e293b';
      ctx.beginPath();
      safeRoundRect(ctx, -bodyW * 0.5 * sc, -22 * sc, bodyW * sc, 21 * sc, 5 * sc);
      ctx.fill();
      ctx.stroke();

      // Shoulder armor plates
      ctx.fillStyle = weaponLv === 4 ? '#f97316' : weaponLv === 3 ? '#fb923c' : '#38bdf8';
      ctx.fillRect(-bodyW * 0.5 * sc, -21 * sc, 4 * sc, 6 * sc);
      ctx.fillRect((bodyW * 0.5 - 4) * sc, -21 * sc, 4 * sc, 6 * sc);

      // Weapon barrels by tier
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#070b14';
      ctx.lineWidth = 1.5 * sc;
      if (weaponLv === 1) {
        ctx.beginPath();
        safeRoundRect(ctx, 5 * sc, -30 * sc, 5 * sc, 18 * sc, 2 * sc);
        ctx.fill();
        ctx.stroke();
        drawMuzzleStar(7.5 * sc, -32 * sc, sc, w.color);
      } else if (weaponLv === 2) {
        // Dual Rifles!
        ctx.beginPath();
        safeRoundRect(ctx, -11 * sc, -32 * sc, 4.5 * sc, 20 * sc, 2 * sc);
        safeRoundRect(ctx, 6.5 * sc, -32 * sc, 4.5 * sc, 20 * sc, 2 * sc);
        ctx.fill();
        ctx.stroke();
        drawMuzzleStar(-8.7 * sc, -34 * sc, sc, w.color);
        drawMuzzleStar(8.7 * sc, -34 * sc, sc, w.color);
      } else if (weaponLv === 3) {
        // Heavy Shotgun!
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        safeRoundRect(ctx, 4 * sc, -34 * sc, 8 * sc, 22 * sc, 2.5 * sc);
        ctx.fill();
        ctx.stroke();
        drawMuzzleStar(8 * sc, -36 * sc, sc * 1.35, '#fb923c');
      } else {
        // Lv.4 Heavy Shoulder Rocket Launcher!
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        safeRoundRect(ctx, 6 * sc, -38 * sc, 11 * sc, 28 * sc, 3 * sc);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(7.5 * sc, -37 * sc, 8 * sc, 4 * sc);
        drawMuzzleStar(11.5 * sc, -40 * sc, sc * 1.5, '#f97316');
      }

      // Helmet + Glowing Tactical Visor
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, -28 * sc, safeR(9 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      safeRoundRect(ctx, -6 * sc, -32 * sc, 12 * sc, 4 * sc, 2 * sc);
      ctx.fill();
    } else if (weaponLv === 5) {
      // ===== Lv.5: Armored Dual-Gatling Turret Vehicle =====
      // 4 rugged tires
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-20 * sc, -26 * sc, 5 * sc, 11 * sc);
      ctx.fillRect(15 * sc, -26 * sc, 5 * sc, 11 * sc);
      ctx.fillRect(-20 * sc, -8 * sc, 5 * sc, 11 * sc);
      ctx.fillRect(15 * sc, -8 * sc, 5 * sc, 11 * sc);
      // Armored truck chassis
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -16 * sc, -30 * sc, 32 * sc, 36 * sc, 6 * sc);
      ctx.fill();
      ctx.stroke();
      // Headlights
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-13 * sc, -31 * sc, 5 * sc, 3 * sc);
      ctx.fillRect(8 * sc, -31 * sc, 5 * sc, 3 * sc);
      // Rotating Dual Gatling Turret
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(0, -14 * sc, safeR(10 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-9 * sc, -42 * sc, 4.5 * sc, 24 * sc);
      ctx.fillRect(4.5 * sc, -42 * sc, 4.5 * sc, 24 * sc);
      drawMuzzleStar(-6.7 * sc, -44 * sc, sc * 1.15, '#fde047');
      drawMuzzleStar(6.7 * sc, -44 * sc, sc * 1.15, '#fde047');
    } else if (weaponLv <= 8) {
      // ===== Lv.6 - Lv.8: Detailed 120mm Heavy Main Battle Tank =====
      drawMainBattleTank(sc, weaponLv >= 8 ? '#0284c7' : '#d97706', w.color);
    } else if (weaponLv === 9) {
      // ===== Lv.9: Heavy Self-Propelled MLRS Rocket Artillery Rig =====
      drawMainBattleTank(sc, '#e11d48', '#fb7185', true);
    } else {
      // ===== Lv.10: 6G Orbital Command Tank =====
      drawMainBattleTank(sc, '#38bdf8', '#fde047', false, true);
    }

    // Plasma Shield Dome (Lv.9+ passive OR Neutral Roulette shield!)
    if (w.hasPlasmaShield || shieldTimer > 0) {
      const shA = shieldTimer > 0 ? 0.58 + 0.25 * Math.sin(time * 12) : 0.34 + 0.1 * Math.sin(time * 5);
      ctx.strokeStyle = `rgba(56, 189, 248, ${shA})`;
      ctx.lineWidth = shieldTimer > 0 ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.arc(0, -14 * sc, safeR(38 * sc), Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();

      const sg = ctx.createRadialGradient(0, -14 * sc, safeR(22 * sc), 0, -14 * sc, safeR(39 * sc));
      sg.addColorStop(0, 'rgba(56, 189, 248, 0)');
      sg.addColorStop(1, `rgba(56, 189, 248, ${shA * 0.45})`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, -14 * sc, safeR(38 * sc), Math.PI * 1.08, Math.PI * 1.92);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawMainBattleTank(sc, accentColor, muzzleColor, isMlrs = false, isOrbital = false) {
    // Articulated steel treads with scrolling cleats!
    const cleatOff = (scrollOffset * 18) % 6;
    [-25, 16].forEach(tx => {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, tx * sc, -34 * sc, 9 * sc, 42 * sc, 3 * sc);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#475569';
      for (let cy = -32 + cleatOff; cy < 6; cy += 6) {
        ctx.fillRect((tx + 1) * sc, cy * sc, 7 * sc, 2.2 * sc);
      }
    });

    // Sloped Reactive Armor Hull
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.2 * sc;
    ctx.beginPath();
    safeRoundRect(ctx, -18 * sc, -32 * sc, 36 * sc, 38 * sc, 5 * sc);
    ctx.fill();
    ctx.stroke();

    // Accent armor trim stripes
    ctx.fillStyle = accentColor;
    ctx.fillRect(-16 * sc, -30 * sc, 32 * sc, 4 * sc);
    ctx.fillRect(-14 * sc, 1 * sc, 28 * sc, 3 * sc);

    if (isMlrs) {
      // Lv.9 12-Tube MLRS Rocket Pod!
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -15 * sc, -36 * sc, 30 * sc, 24 * sc, 4 * sc);
      ctx.fill();
      ctx.stroke();
      // Rocket tube grid
      ctx.fillStyle = '#fde047';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.beginPath();
          ctx.arc((-10.5 + c * 7) * sc, (-31 + r * 7) * sc, safeR(2.2 * sc), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawMuzzleStar(0, -39 * sc, sc * 1.6, muzzleColor);
    } else {
      // Heavy Turret + 120mm Rifled Barrel (with muzzle brake!)
      const barrelKick = recoilAmt * 5 * sc;
      ctx.fillStyle = isOrbital ? '#0c4a6e' : '#475569';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.8 * sc;
      // Long 120mm Barrel
      ctx.beginPath();
      safeRoundRect(ctx, -3.6 * sc, -56 * sc + barrelKick, 7.2 * sc, 34 * sc, 2 * sc);
      ctx.fill();
      ctx.stroke();
      // Muzzle brake
      ctx.fillStyle = accentColor;
      ctx.fillRect(-5.6 * sc, -58 * sc + barrelKick, 11.2 * sc, 5 * sc);

      // Angular MBT Turret
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-12 * sc, -24 * sc);
      ctx.lineTo(12 * sc, -24 * sc);
      ctx.lineTo(15 * sc, -8 * sc);
      ctx.lineTo(-15 * sc, -8 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 6G Orbital Uplink Glowing Core & Dish (Lv.10)
      if (isOrbital) {
        const g = ctx.createRadialGradient(0, -16 * sc, 1, 0, -16 * sc, safeR(11 * sc));
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.5, '#38bdf8');
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -16 * sc, safeR(11 * sc), 0, Math.PI * 2);
        ctx.fill();
      }

      drawMuzzleStar(0, -60 * sc + barrelKick, sc * 1.75, muzzleColor);
    }
  }

  function drawMuzzleStar(x, y, sc, color) {
    if (recoilAmt < 0.42) return;
    const r = safeR((7 + recoilAmt * 7) * sc);
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, color);
    g.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // ===== Allied Air Support Models (Orbiting Apache Helicopter + Stealth Fighter Jets!) =====
  function drawAlliedAircraft() {
    const w = WEAPONS[weaponLv] || WEAPONS[1];

    // 1. Persistent Orbiting Apache Attack Helicopter (Lv.7+)
    if (state === 'playing' && w.hasApache) {
      const hx = clamp(playerX + Math.sin(time * 2.1) * 0.26, -0.86, 0.86);
      const hz = SQUAD_Z - 0.14 + Math.cos(time * 1.7) * 0.035;
      const hpPos = worldToScreen(hx, hz);
      const sc = hpPos.s * 0.96;

      ctx.save();
      // Ground shadow offset below helicopter
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(hpPos.x + 18 * sc, hpPos.y + 34 * sc, safeR(18 * sc), safeR(7 * sc), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(hpPos.x, hpPos.y);
      ctx.rotate(Math.cos(time * 2.1) * 0.14);

      // Tail boom & tail rotor
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.6 * sc;
      ctx.fillRect(-2.6 * sc, 6 * sc, 5.2 * sc, 24 * sc);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-7 * sc, 24 * sc, 14 * sc, 3 * sc);

      // Stub weapons wings + twin missile pods
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      safeRoundRect(ctx, -20 * sc, -4 * sc, 40 * sc, 7 * sc, 2 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-16 * sc, -7 * sc, 4 * sc, 9 * sc);
      ctx.fillRect(12 * sc, -7 * sc, 4 * sc, 9 * sc);

      // Sleek tandem fuselage + cyan cockpit
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(0, -2 * sc, safeR(7.5 * sc), safeR(16 * sc), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(0, -9 * sc, safeR(4.2 * sc), safeR(7 * sc), 0, 0, Math.PI * 2);
      ctx.fill();

      // Spinning translucent 4-blade main rotor disc!
      ctx.fillStyle = 'rgba(226, 232, 240, 0.2)';
      ctx.beginPath();
      ctx.arc(0, -2 * sc, safeR(24 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(0, -2 * sc);
      ctx.rotate(time * 24);
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.78)';
      ctx.lineWidth = 2.2 * sc;
      ctx.beginPath();
      ctx.moveTo(-24 * sc, 0);
      ctx.lineTo(24 * sc, 0);
      ctx.moveTo(0, -24 * sc);
      ctx.lineTo(0, 24 * sc);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    // 2. Delta-Wing Stealth Fighter Jet Squadron Flybys!
    for (let i = 0; i < airstrikes.length; i++) {
      const as = airstrikes[i];
      for (let j = 0; j < as.jets.length; j++) {
        const jet = as.jets[j];
        if (jet.wz < -0.22 || jet.wz > 1.18) continue;
        const jp = worldToScreen(jet.wx, clamp(jet.wz, -0.05, 1.12));
        const sc = jp.s * 1.16;

        ctx.save();
        // Ground shadow far below jet
        ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
        ctx.beginPath();
        ctx.moveTo(jp.x + 22 * sc, jp.y + 38 * sc);
        ctx.lineTo(jp.x + 42 * sc, jp.y + 62 * sc);
        ctx.lineTo(jp.x + 2 * sc, jp.y + 62 * sc);
        ctx.closePath();
        ctx.fill();

        ctx.translate(jp.x, jp.y);

        // Twin glowing afterburner cones!
        [-6, 6].forEach(ax => {
          const ag = ctx.createLinearGradient(ax * sc, 18 * sc, ax * sc, 42 * sc);
          ag.addColorStop(0, '#ffffff');
          ag.addColorStop(0.35, '#38bdf8');
          ag.addColorStop(0.7, '#f97316');
          ag.addColorStop(1, 'rgba(249, 115, 22, 0)');
          ctx.fillStyle = ag;
          ctx.beginPath();
          ctx.ellipse(ax * sc, 28 * sc, safeR(3.5 * sc), safeR(12 * sc), 0, 0, Math.PI * 2);
          ctx.fill();
        });

        // Slept Delta-Wing Stealth Airframe (J-20 / F-22 inspired silhouette)
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.7 * sc;
        ctx.beginPath();
        ctx.moveTo(0, -32 * sc); // nose cone
        ctx.lineTo(9 * sc, -10 * sc);
        ctx.lineTo(30 * sc, 10 * sc); // right delta wingtip
        ctx.lineTo(27 * sc, 18 * sc);
        ctx.lineTo(10 * sc, 14 * sc);
        ctx.lineTo(13 * sc, 22 * sc); // right tailplane
        ctx.lineTo(4 * sc, 20 * sc);
        ctx.lineTo(0, 16 * sc);
        ctx.lineTo(-4 * sc, 20 * sc);
        ctx.lineTo(-13 * sc, 22 * sc);
        ctx.lineTo(-10 * sc, 14 * sc);
        ctx.lineTo(-27 * sc, 18 * sc);
        ctx.lineTo(-30 * sc, 10 * sc); // left delta wingtip
        ctx.lineTo(-9 * sc, -10 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Golden-tinted stealth bubble canopy
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.ellipse(0, -13 * sc, safeR(3.4 * sc), safeR(8 * sc), 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }
  }

  // ===== 6G Orbital Satellite Laser Beams =====
  function drawOrbitalBeams() {
    for (let i = 0; i < orbitalBeams.length; i++) {
      const ob = orbitalBeams[i];
      const a = clamp(ob.life / ob.maxLife, 0, 1);
      const topP = worldToScreen(ob.wx, 0);
      const botP = worldToScreen(ob.wx, 0.88);
      const halfW = (ob.isMega ? 38 : 26) * (0.65 + 0.35 * a);

      ctx.save();
      const grad = ctx.createLinearGradient(topP.x - halfW, 0, topP.x + halfW, 0);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.25, `rgba(56, 189, 248, ${0.72 * a})`);
      grad.addColorStop(0.5, `rgba(255, 255, 255, ${0.98 * a})`);
      grad.addColorStop(0.75, `rgba(250, 204, 21, ${0.75 * a})`);
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topP.x - halfW * 0.72, 0);
      ctx.lineTo(topP.x + halfW * 0.72, 0);
      ctx.lineTo(botP.x + halfW * 1.15, botP.y);
      ctx.lineTo(botP.x - halfW * 1.15, botP.y);
      ctx.closePath();
      ctx.fill();

      // Ground impact glow ring
      ctx.strokeStyle = `rgba(254, 240, 138, ${a})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(botP.x, botP.y, safeR(halfW * 1.3), safeR(14), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ===== Projectiles Renderer =====
  function drawBullets() {
    for (let i = 0; i < bullets.length; i++) {
      const b = bullets[i];
      const p = worldToScreen(b.wx, b.wz);
      const sc = p.s;

      ctx.save();
      if (b.style === 'pulse' || b.style === 'dual' || b.style === 'gatling') {
        const len = (b.style === 'gatling' ? 24 : 17) * sc;
        const g = ctx.createLinearGradient(p.x, p.y - len * 0.5, p.x, p.y + len * 0.7);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, b.color);
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, safeR(3.4 * sc), safeR(len * 0.6), 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'shotgun') {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, safeR(4.2 * sc), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (b.style === 'rocket' || b.style === 'mlrs' || b.style === 'heli_missile') {
        const rw = (b.style === 'rocket' ? 5.2 : 4.2) * sc;
        const rh = (b.style === 'rocket' ? 16 : 13) * sc;
        ctx.fillStyle = b.color;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, p.x - rw * 0.5, p.y - rh * 0.5, rw, rh, 2.5 * sc);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(p.x, p.y + rh * 0.62, safeR(3.2 * sc), 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'tank_shell') {
        // Blazing 120mm HE Artillery Shell!
        const len = 26 * sc;
        const g = ctx.createLinearGradient(p.x, p.y - len * 0.5, p.x, p.y + len);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.3, '#fde047');
        g.addColorStop(0.7, '#f97316');
        g.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, safeR(5.5 * sc), safeR(len * 0.62), 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 6G Orbital Plasma Shell
        const len = 32 * sc;
        const g = ctx.createLinearGradient(p.x, p.y - len * 0.6, p.x, p.y + len * 0.7);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, '#38bdf8');
        g.addColorStop(0.7, '#facc15');
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        safeRoundRect(ctx, p.x - 4 * sc, p.y - len * 0.6, 8 * sc, len * 1.2, 4 * sc);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawShockwavesAndParticles() {
    for (let i = 0; i < shockwaves.length; i++) {
      const s = shockwaves[i];
      const a = clamp(s.life / s.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = Math.max(1, s.lw * a);
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, safeR(s.r), safeR(s.r * 0.56), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = p.shape === 'smoke' ? a * 0.48 : a;
      ctx.fillStyle = p.color;
      if (p.shape === 'shard') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.lineTo(p.r * 0.7, 0);
        ctx.lineTo(0, p.r);
        ctx.lineTo(-p.r * 0.7, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'square') {
        ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, p.r, p.r);
      } else if (p.shape === 'smoke') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, safeR(p.r * (1.35 - a * 0.4)), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, safeR(p.r * a), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (let i = 0; i < floatTexts.length; i++) {
      const ft = floatTexts[i];
      const a = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${ft.size}px -apple-system, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#070b14';
      ctx.lineJoin = 'round';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawEdgeEmbers() {
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const ex = e.side < 0 ? W * e.edgeJitter : W * (1 - e.edgeJitter);
      const ey = H * e.y;
      const sway = Math.sin(time * 4.5 + e.phase) * 7;
      ctx.save();
      ctx.globalAlpha = e.alpha * (0.55 + 0.45 * Math.sin(time * 6 + e.phase));
      const rad = safeR(e.size * 2.0);
      const g = ctx.createRadialGradient(ex + sway, ey, 0.5, ex + sway, ey, rad);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#f97316');
      g.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ex + sway, ey, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawInCanvasOverlays() {
    // 1. Boss Segmented Armor HP Bar at very top of Canvas during Boss fight
    if (state === 'playing' && boss && !boss.dead) {
      const bw = Math.min(W - 18, 360);
      const bh = 18;
      const bx = (W - bw) * 0.5;
      const by = 10;
      const ratio = clamp(boss.hp / boss.maxHp, 0, 1);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      safeRoundRect(ctx, bx, by, bw, bh, 999);
      ctx.fill();
      ctx.stroke();

      const fillW = Math.max(0, (bw - 4) * ratio);
      if (fillW > 1) {
        const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
        g.addColorStop(0, '#dc2626');
        g.addColorStop(0.55, '#f97316');
        g.addColorStop(1, '#facc15');
        ctx.fillStyle = g;
        ctx.beginPath();
        safeRoundRect(ctx, bx + 2, by + 2, fillW, bh - 4, 999);
        ctx.fill();
      }

      // 5 Armor Segment Dividers
      ctx.strokeStyle = 'rgba(9, 13, 22, 0.72)';
      ctx.lineWidth = 1.6;
      for (let s = 1; s < 5; s++) {
        const sx = bx + (bw * s) / 5;
        ctx.beginPath();
        ctx.moveTo(sx, by + 2);
        ctx.lineTo(sx, by + bh - 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Dramatic Floating Weapon Evolution / Event Badge
    if (upgradeBadge) {
      const a = clamp(Math.min(upgradeBadge.life * 2.6, (upgradeBadge.maxLife - upgradeBadge.life) * 9 + 0.15), 0, 1);
      const tw = Math.min(W - 18, 344);
      const th = 50;
      const tx = (W - tw) * 0.5;
      const ty = H * 0.28;
      const border = upgradeBadge.tone === 'good'
        ? '#fde047'
        : upgradeBadge.tone === 'neutral'
          ? '#38bdf8'
          : upgradeBadge.tone === 'boss'
            ? '#f97316'
            : '#f87171';
      const bg = upgradeBadge.tone === 'bad'
        ? 'rgba(54, 12, 18, 0.94)'
        : upgradeBadge.tone === 'boss'
          ? 'rgba(46, 16, 14, 0.94)'
          : 'rgba(10, 26, 46, 0.94)';

      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      safeRoundRect(ctx, tx, ty, tw, th, 13);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${W < 360 ? 12.5 : 14}px -apple-system, "PingFang SC", sans-serif`;
      ctx.fillText(upgradeBadge.title, W * 0.5, ty + 18, tw - 18);
      ctx.fillStyle = border;
      ctx.font = '700 11px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(upgradeBadge.sub, W * 0.5, ty + 35, tw - 18);
      ctx.restore();
    }

    // 3. First-move cue (positioned cleanly above player & rear barricade!)
    if (state === 'playing' && !movedOnce) {
      const cueY = Math.round(H * 0.56);
      ctx.save();
      ctx.globalAlpha = 0.78 + 0.2 * Math.sin(time * 5);
      ctx.fillStyle = 'rgba(11, 18, 34, 0.86)';
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      safeRoundRect(ctx, W * 0.5 - 114, cueY - 11, 228, 22, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 11px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀ 滑屏拖动 或 点下方切道键清兵 ▶', W * 0.5, cueY + 0.5);
      ctx.restore();
    }
  }

  // ==========================================================================
  // 14. Main RAF Loop & Input Wiring
  // ==========================================================================
  function loop(ts) {
    if (host.hidden) {
      rafId = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000));
    lastTs = ts;

    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (host.hidden) return;
    resizeCanvas();
    lastTs = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    pointerActive = false;
    activePointerId = null;
    keys.left = false;
    keys.right = false;
  }

  function mapClientXToWorld(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect || rect.width < 10) return 0;
    const lx = clientX - rect.left;
    const hw = roadHalfW(SQUAD_Z);
    return clamp((lx - rect.width * 0.5) / Math.max(40, hw), -0.76, 0.76);
  }

  function selectLaneQuick(laneIdx) {
    if (state !== 'playing' || userPaused || roulettePaused) return;
    ensureAudio();
    movedOnce = true;
    targetX = LANE_CENTERS[clamp(laneIdx, 0, 2)];
    sfxLaneClick();
  }

  canvas.addEventListener('pointerdown', e => {
    if (state !== 'playing' || userPaused || roulettePaused) return;
    ensureAudio();
    pointerActive = true;
    activePointerId = e.pointerId;
    movedOnce = true;
    targetX = mapClientXToWorld(e.clientX);
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });

  canvas.addEventListener('pointermove', e => {
    if (state !== 'playing' || userPaused || roulettePaused) return;
    if (pointerActive && (activePointerId === null || e.pointerId === activePointerId)) {
      movedOnce = true;
      targetX = mapClientXToWorld(e.clientX);
    }
  });

  function endPointer(e) {
    if (activePointerId === null || e.pointerId === activePointerId) {
      pointerActive = false;
      activePointerId = null;
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  laneBtns.forEach((btn, idx) => {
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      selectLaneQuick(idx);
    });
    btn.addEventListener('click', e => {
      if (e.detail === 0) selectLaneQuick(idx);
    });
  });

  idkBtn.addEventListener('click', () => {
    if (state !== 'playing' || userPaused || roulettePaused) return;
    if (activeGate && !activeGate.resolved) {
      ensureAudio();
      triggerOptionDRoulette(activeGate);
    }
  });

  window.addEventListener('keydown', e => {
    if (host.hidden || state !== 'playing') return;
    if (e.code === 'KeyP' || e.code === 'Escape') {
      togglePause();
      return;
    }
    if (userPaused || roulettePaused) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = true;
      e.preventDefault();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = true;
      e.preventDefault();
    } else if (e.code === 'Digit1') {
      selectLaneQuick(0);
    } else if (e.code === 'Digit2') {
      selectLaneQuick(1);
    } else if (e.code === 'Digit3') {
      selectLaneQuick(2);
    } else if ((e.code === 'Digit4' || e.code === 'Space') && activeGate && !activeGate.resolved) {
      e.preventDefault();
      triggerOptionDRoulette(activeGate);
    }
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  });

  // UI Buttons
  startBtn.addEventListener('click', resetToPlaying);
  restartBtn.addEventListener('click', resetToPlaying);
  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', togglePause);
  pauseRestartBtn.addEventListener('click', resetToPlaying);
  sfxBtn.addEventListener('click', () => {
    sfxOn = !sfxOn;
    sfxBtn.classList.toggle('is-off', !sfxOn);
    sfxBtn.textContent = sfxOn ? '🔊' : '🔇';
    if (sfxOn) tone(660, 880, 0.08, 'sine', 0.06);
  });

  // Resize & Tab Lifecycle
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (!host.hidden) resizeCanvas();
    });
    ro.observe(cabinetEl);
  }
  window.addEventListener('resize', () => {
    if (!host.hidden) resizeCanvas();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) lastTs = performance.now();
  });

  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'bridge-rush') startLoop();
    else stopLoop();
  });

  // Scenic Idle Preview behind Start Card
  function seedIdleBackdrop() {
    enemies = [
      { type: 'shield', lane: 0, wx: LANE_CENTERS[0], baseWx: LANE_CENTERS[0], wz: 0.24, hp: 90, maxHp: 90, speed: 0, radius: 0.11, dmg: 1, score: 20, phase: 0.5, hitFlash: 0, shieldFlash: 0 },
      { type: 'drone', lane: 1, wx: LANE_CENTERS[1], baseWx: LANE_CENTERS[1], wz: 0.2, hp: 40, maxHp: 40, speed: 0, radius: 0.1, dmg: 1, score: 18, aerial: true, phase: 1.2, hitFlash: 0, shieldFlash: 0 },
      { type: 'apc', lane: 2, wx: LANE_CENTERS[2], baseWx: LANE_CENTERS[2], wz: 0.26, hp: 300, maxHp: 300, speed: 0, radius: 0.14, dmg: 2, score: 50, phase: 2.0, hitFlash: 0, shieldFlash: 0 },
    ];
    barrels = [
      { lane: 1, wx: LANE_CENTERS[1], wz: 0.36, hp: 18, maxHp: 18, vz: 0, reward: { type: 'airstrike', label: '✈️ 空袭', icon: '✈️' }, hitFlash: 0, jiggle: 0 },
    ];
  }

  seedIdleBackdrop();
  syncHud();
  syncLaneButtons(true);
  syncGateControls(null);
  renderTopBanner(true);
  if (!host.hidden) startLoop();
})();
