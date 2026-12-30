(() => {
  'use strict';

  const host = document.getElementById('panel-bridge-rush');
  if (!host) return;

  // ==========================================================================
  // 1. Constants, 3 Branching Firepower Routes, 10-Tier Arsenal & Archetypes (V9)
  // ==========================================================================
  const LANE_CENTERS = [-0.66, 0, 0.66];
  const LANE_BOUNDS = [-1.0, -1 / 3, 1 / 3, 1.0];
  const SQUAD_Z = 0.805;
  const LEAK_Z = 1.02; // Past the defense line: leaks now cost hearts instead of vanishing
  const TRIVIA_SPAWN_Z = 0.04;
  const TRIVIA_RESOLVE_Z = 0.84;
  const BULLET_TIME_DURATION = 1.35;
  const BULLET_TIME_SCALE = 0.42;
  const BULLET_TIME_RAMP_RATE = 3.5; // Smooth ~0.17s recovery from 0.42 -> 1.00
  const GATE_SPRINT_MULT = 2.2; // Read-and-rush: activeGate vz × 2.2
  const FUNNEL_Z = 0.54;
  const MAX_HP = 5;
  const MAX_SHIELD = 100;
  const MIN_SQUAD = 2;
  const MAX_SQUAD = 18;
  const MAX_ENEMIES = 60;
  const MAX_BULLETS = 160;
  const MAX_PARTICLES = 230;
  const CAMPAIGN_WAVES = 6;
  const CAMPAIGN_DURATION = 86;

  // 3 Distinct Opening Firepower Routes (Selected on Start Overlay)
  const ROUTES = {
    swarm: {
      id: 'swarm',
      icon: '👥',
      name: '人海速射流',
      short: '人海速射',
      tag: '5人开局·高射速',
      desc: '👥 开局 5 人小队 · 射速 +22% · 宽幅弹幕 · 射穿 +队友门额外 +1 人，清屏「未读消息 99+」超爽！',
      startSquad: 5,
      rateMult: 1.22,
      spreadMult: 1.48,
      squadGateBonus: 1,
    },
    tank: {
      id: 'tank',
      icon: '🛡️',
      name: '重装坦克流',
      short: '重装坦克',
      tag: '破PPT盾·早出坦克',
      desc: '🛡️ 开局配发穿甲爆破弹（溅射 +45% · 专克「改了八版的 PPT」护盾）· 提前 1 阶解锁 120mm 主战坦克！',
      startSquad: 3,
      rateMult: 1.0,
      spreadMult: 1.0,
      splashMult: 1.45,
      shieldBonusMult: 1.45,
      earlyTank: true,
    },
    air6g: {
      id: 'air6g',
      icon: '✈️',
      name: '空军 6G 科技流',
      short: '空军6G',
      tag: '僚机追踪·早出空军',
      desc: '✈️ 开局自带 6G 巡航僚机跨道追踪 · 提前解锁阿帕奇直升机 / 隐身战机编队 / 6G 天基轨道激光！',
      startSquad: 3,
      rateMult: 1.03,
      spreadMult: 1.0,
      hasWingman: true,
      earlyAir: true,
    },
  };
  let selectedRoute = 'swarm';

  function getRouteCfg() {
    return ROUTES[selectedRoute] || ROUTES.swarm;
  }

  function getStartSquadForRoute() {
    return getRouteCfg().startSquad || 3;
  }

  // 10-Tier Combined-Arms Escalation:
  // Infantry Squad -> Rockets -> Armored Gatling -> 120mm MBT -> Twin Apaches -> Stealth Jets -> MLRS -> 6G Orbital Laser
  const WEAPONS = [
    null, // 1-indexed (Lv.1 .. Lv.10)
    {
      lv: 1,
      icon: '☕',
      name: '键盘点射手',
      shortName: '键盘点射',
      tierCls: 'is-tier-low',
      trooperDmg: 9.0,
      trooperRate: 2.65,
      trooperShots: 1,
      spread: 0.04,
      speed: 2.05,
      color: '#38bdf8',
      glow: '#fde047',
      style: 'pulse',
    },
    {
      lv: 2,
      icon: '🔫',
      name: '双持机械步枪',
      shortName: '机械步枪',
      tierCls: 'is-tier-low',
      trooperDmg: 12.2,
      trooperRate: 3.1,
      trooperShots: 1,
      spread: 0.06,
      speed: 2.25,
      color: '#fbbf24',
      glow: '#fef9c3',
      style: 'dual',
    },
    {
      lv: 3,
      icon: '🔥',
      name: '冲锋霰弹连射',
      shortName: '冲锋霰弹',
      tierCls: 'is-tier-low',
      trooperDmg: 9.2,
      trooperRate: 2.8,
      trooperShots: 2,
      spread: 0.14,
      speed: 2.12,
      color: '#fb923c',
      glow: '#fef08a',
      style: 'shotgun',
    },
    {
      lv: 4,
      icon: '💥',
      name: '重型肩扛火箭筒',
      shortName: '火箭筒',
      tierCls: 'is-tier-mid',
      trooperDmg: 14.5,
      trooperRate: 2.85,
      trooperShots: 1,
      spread: 0.06,
      speed: 2.2,
      heavyDmg: 66,
      heavyRate: 1.95,
      heavySplash: 0.30,
      heavyStyle: 'rocket',
      color: '#f97316',
      glow: '#fed7aa',
      style: 'dual',
    },
    {
      lv: 5,
      icon: '⚙️',
      name: '双联重机枪装甲车',
      shortName: '机枪装甲车',
      tierCls: 'is-tier-mid',
      trooperDmg: 14.8,
      trooperRate: 3.15,
      trooperShots: 1,
      spread: 0.075,
      speed: 2.38,
      heavyDmg: 21,
      heavyRate: 4.8,
      heavyShots: 2,
      heavyStyle: 'gatling',
      hasVehicle: 'truck',
      color: '#fde047',
      glow: '#fffbeb',
      style: 'gatling',
    },
    {
      lv: 6,
      icon: '🛡️',
      name: '120mm 重装主战坦克',
      shortName: '主战坦克',
      tierCls: 'is-tier-heavy',
      trooperDmg: 16.0,
      trooperRate: 3.25,
      trooperShots: 1,
      spread: 0.075,
      speed: 2.32,
      heavyDmg: 122,
      heavyRate: 1.95,
      heavySplash: 0.38,
      heavyStyle: 'tank_shell',
      hasVehicle: 'tank',
      color: '#f59e0b',
      glow: '#fef08a',
      style: 'dual',
    },
    {
      lv: 7,
      icon: '🚁',
      name: '双阿帕奇武装直升机',
      shortName: '双阿帕奇',
      tierCls: 'is-tier-heavy',
      trooperDmg: 17.5,
      trooperRate: 3.35,
      trooperShots: 1,
      spread: 0.08,
      speed: 2.35,
      heavyDmg: 136,
      heavyRate: 2.05,
      heavySplash: 0.40,
      heavyStyle: 'tank_shell',
      hasVehicle: 'tank',
      hasApache: 2,
      color: '#f59e0b',
      glow: '#fef08a',
      style: 'dual',
    },
    {
      lv: 8,
      icon: '✈️',
      name: '隐身战机编队空袭',
      shortName: '隐身战机',
      tierCls: 'is-tier-heavy',
      trooperDmg: 19.0,
      trooperRate: 3.45,
      trooperShots: 1,
      spread: 0.085,
      speed: 2.4,
      heavyDmg: 148,
      heavyRate: 2.15,
      heavySplash: 0.42,
      heavyStyle: 'tank_shell',
      hasVehicle: 'tank',
      hasApache: 2,
      hasJets: 2,
      color: '#38bdf8',
      glow: '#e0f2fe',
      style: 'pulse',
    },
    {
      lv: 9,
      icon: '🚀',
      name: '自行多管火箭炮阵地',
      shortName: '多管火箭炮',
      tierCls: 'is-tier-apex',
      trooperDmg: 21.0,
      trooperRate: 3.55,
      trooperShots: 1,
      spread: 0.09,
      speed: 2.42,
      heavyDmg: 56,
      heavyRate: 2.15,
      heavyShots: 5,
      heavySplash: 0.30,
      heavyHoming: true,
      heavyStyle: 'mlrs',
      hasVehicle: 'mlrs',
      hasApache: 2,
      hasJets: 2,
      hasPlasmaShield: true,
      color: '#fb7185',
      glow: '#ffe4e6',
      style: 'pulse',
    },
    {
      lv: 10,
      icon: '🛰️',
      name: '6G 轨道天基激光炮',
      shortName: '6G轨道炮',
      tierCls: 'is-tier-apex',
      trooperDmg: 24.0,
      trooperRate: 3.7,
      trooperShots: 1,
      spread: 0.09,
      speed: 2.5,
      heavyDmg: 72,
      heavyRate: 2.35,
      heavyShots: 5,
      heavySplash: 0.34,
      heavyPierce: 4,
      heavyHoming: true,
      heavyStyle: 'orbital_shell',
      hasVehicle: 'orbital',
      hasApache: 2,
      hasJets: 3,
      hasPlasmaShield: true,
      hasOrbital: true,
      color: '#38bdf8',
      glow: '#fef08a',
      style: 'orbital_shell',
    },
  ];

  // Route-Tailored Weapon Spec Helper (Applies Swarm / Tank / Air-6G Branch Perks!)
  function getWeaponSpec(lv, routeId = selectedRoute) {
    const base = WEAPONS[clamp(lv, 1, 10)] || WEAPONS[1];
    const spec = Object.assign({}, base);

    if (routeId === 'swarm') {
      spec.trooperRate = base.trooperRate * 1.22;
      spec.spread = base.spread * 1.48;
      return spec;
    }

    if (routeId === 'tank') {
      if (lv <= 3) {
        spec.heavyDmg = lv === 1 ? 42 : lv === 2 ? 56 : 74;
        spec.heavyRate = lv === 1 ? 1.15 : lv === 2 ? 1.35 : 1.55;
        spec.heavySplash = (lv === 1 ? 0.24 : lv === 2 ? 0.26 : 0.29) * 1.45;
        spec.heavyStyle = 'ap_shell';
        spec.heavyShots = 1;
      } else if (lv === 4) {
        spec.heavyDmg = Math.round(base.heavyDmg * 1.14);
        spec.heavySplash = (base.heavySplash || 0.30) * 1.45;
      } else if (lv === 5) {
        // Upgrades into 120mm Main Battle Tank 1 tier earlier!
        spec.icon = '🛡️';
        spec.name = '120mm 先锋主战坦克';
        spec.shortName = '先锋坦克';
        spec.tierCls = 'is-tier-heavy';
        spec.hasVehicle = 'tank';
        spec.heavyDmg = 114;
        spec.heavyRate = 1.92;
        spec.heavyShots = 1;
        spec.heavySplash = 0.37 * 1.45;
        spec.heavyStyle = 'tank_shell';
        spec.color = '#f59e0b';
        spec.glow = '#fef08a';
      } else {
        spec.heavyDmg = Math.round((base.heavyDmg || 120) * 1.10);
        spec.heavySplash = (base.heavySplash || 0.36) * 1.45;
      }
      return spec;
    }

    if (routeId === 'air6g') {
      spec.hasWingman = lv >= 6 ? 2 : 1;
      if (lv === 5) {
        spec.hasApache = 1;
      } else if (lv === 6) {
        spec.hasApache = 2;
      } else if (lv === 7) {
        spec.hasApache = 2;
        spec.hasJets = 2;
        spec.icon = '✈️';
        spec.name = '阿帕奇×隐身战机联队';
        spec.shortName = '战机联队';
      } else if (lv === 8) {
        spec.hasApache = 2;
        spec.hasJets = 3;
        spec.hasOrbital = true;
        spec.orbitalCd = 3.8;
        spec.icon = '🛰️';
        spec.name = '空军 6G 先锋轨道炮';
        spec.shortName = '6G先锋炮';
        spec.tierCls = 'is-tier-apex';
      } else if (lv === 9) {
        spec.hasApache = 2;
        spec.hasJets = 3;
        spec.hasOrbital = true;
        spec.orbitalCd = 3.0;
      } else if (lv >= 10) {
        spec.hasApache = 2;
        spec.hasJets = 3;
        spec.hasOrbital = true;
        spec.orbitalCd = 2.35;
      }
      return spec;
    }

    return spec;
  }

  // 6 Distinct Work-Life Monday Enemy Archetypes (Tuned for 0% Idle Win & Juicy Active Play!)
  const ENEMY_TYPES = {
    zombie: {
      name: '未读消息 99+',
      hp: 21,
      speed: 0.122,
      radius: 0.088,
      shieldDmg: 31,
      score: 10,
    },
    runner: {
      name: '今晚下班前给我',
      hp: 16,
      speed: 0.184,
      radius: 0.082,
      shieldDmg: 29,
      score: 12,
    },
    shield: {
      name: '改了八版的 PPT',
      hp: 112,
      speed: 0.096,
      radius: 0.114,
      shieldDmg: 56,
      score: 24,
    },
    drone: {
      name: '需求临时变更',
      hp: 38,
      speed: 0.132,
      radius: 0.098,
      shieldDmg: 34,
      score: 18,
      aerial: true,
    },
    brute: {
      name: '跨部门拉齐巨像',
      hp: 275,
      speed: 0.086,
      radius: 0.134,
      shieldDmg: 80,
      score: 38,
    },
    apc: {
      name: '周报汇总战车',
      hp: 385,
      speed: 0.075,
      radius: 0.144,
      shieldDmg: 96,
      score: 54,
      firesBolts: true,
    },
  };

  const BOSS_QUIPS = [
    '全员拉会：先对齐一下颗粒度！',
    '未读消息 99+ 怎么还没回？',
    '改了八版的 PPT 再换回第一版！',
    '今晚下班前给我没问题吧？',
    '周一上午九点准时进会议室！',
  ];

  // Staggered Wedge / Phalanx Formation Offsets for up to 18 Allied Troopers
  const INFANTRY_SLOTS = [
    { dx: 0, dz: -0.022 },
    { dx: -0.105, dz: 0.004 },
    { dx: 0.105, dz: 0.004 },
    { dx: -0.205, dz: 0.028 },
    { dx: 0, dz: 0.028 },
    { dx: 0.205, dz: 0.028 },
    { dx: -0.295, dz: 0.052 },
    { dx: -0.10, dz: 0.052 },
    { dx: 0.10, dz: 0.052 },
    { dx: 0.295, dz: 0.052 },
    { dx: -0.365, dz: 0.075 },
    { dx: -0.185, dz: 0.075 },
    { dx: 0, dz: 0.075 },
    { dx: 0.185, dz: 0.075 },
    { dx: 0.365, dz: 0.075 },
    { dx: -0.26, dz: 0.098 },
    { dx: 0, dz: 0.098 },
    { dx: 0.26, dz: 0.098 },
  ];

  // Flanking Infantry Escort Slots around Central Armored Vehicle / 120mm Tank
  const ESCORT_SLOTS = [
    { dx: -0.22, dz: -0.012 },
    { dx: 0.22, dz: -0.012 },
    { dx: -0.31, dz: 0.018 },
    { dx: 0.31, dz: 0.018 },
    { dx: -0.21, dz: 0.044 },
    { dx: 0.21, dz: 0.044 },
    { dx: -0.39, dz: 0.044 },
    { dx: 0.39, dz: 0.044 },
    { dx: -0.11, dz: 0.068 },
    { dx: 0.11, dz: 0.068 },
    { dx: -0.30, dz: 0.068 },
    { dx: 0.30, dz: 0.068 },
    { dx: 0, dz: 0.088 },
    { dx: -0.20, dz: 0.088 },
    { dx: 0.20, dz: 0.088 },
    { dx: -0.38, dz: 0.088 },
    { dx: 0.38, dz: 0.088 },
    { dx: 0, dz: 0.106 },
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
  // 2. Procedural WebAudio SFX Engine (Rising Gate Pips, Heavy Weapons, Pops)
  // ==========================================================================
  let audioCtx = null;
  let sfxOn = true;
  let lastShootSfx = 0;
  let lastPopSfx = 0;
  let lastHitSfx = 0;
  let lastTickSfx = 0;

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
    if (now - lastShootSfx < 68) return;
    lastShootSfx = now;
    if (lv <= 1) {
      tone(580, 320, 0.042, 'triangle', 0.034);
    } else if (lv === 2) {
      tone(470, 165, 0.04, 'sawtooth', 0.03);
      noiseBurst(0.024, 0.024, 1650);
    } else if (lv === 3) {
      tone(235, 80, 0.068, 'sawtooth', 0.042);
      noiseBurst(0.052, 0.038, 760);
    } else if (lv === 4) {
      tone(195, 65, 0.1, 'sawtooth', 0.048);
      noiseBurst(0.075, 0.038, 520, 'lowpass');
    } else if (lv === 5) {
      tone(540, 195, 0.034, 'square', 0.03);
      noiseBurst(0.022, 0.03, 1900);
    } else if (lv <= 8) {
      tone(142, 44, 0.13, 'sawtooth', 0.058);
      noiseBurst(0.1, 0.048, 620, 'lowpass');
    } else if (lv === 9) {
      tone(265, 92, 0.085, 'sawtooth', 0.042);
      noiseBurst(0.072, 0.038, 950, 'bandpass');
    } else {
      tone(980, 300, 0.08, 'sawtooth', 0.04);
      tone(660, 1320, 0.055, 'sine', 0.028);
    }
  }

  function sfxGateTick(val, flippedBlue) {
    const now = performance.now();
    if (!flippedBlue && now - lastTickSfx < 55) return;
    lastTickSfx = now;
    const clamped = clamp(val, -4, 8);
    const freq = 420 + (clamped + 4) * 58;
    tone(freq, freq * 1.18, 0.06, 'triangle', 0.055);
    if (flippedBlue) {
      tone(784, 1175, 0.12, 'sine', 0.072, 0.03);
    }
  }

  function sfxGateCollect(isGood) {
    if (isGood) {
      tone(523.25, 783.99, 0.11, 'triangle', 0.068, 0);
      tone(783.99, 1046.5, 0.15, 'sine', 0.072, 0.055);
    } else {
      tone(310, 220, 0.12, 'triangle', 0.055);
    }
  }

  function sfxShieldPing() {
    const now = performance.now();
    if (now - lastHitSfx < 65) return;
    lastHitSfx = now;
    tone(1120, 1640, 0.038, 'triangle', 0.025);
  }

  function sfxShieldImpact() {
    const now = performance.now();
    if (now - lastHitSfx < 80) return;
    lastHitSfx = now;
    tone(290, 150, 0.08, 'triangle', 0.052);
    noiseBurst(0.05, 0.035, 900, 'bandpass');
  }

  function sfxEnemyPop(isHeavy) {
    const now = performance.now();
    if (now - lastPopSfx < 38) return;
    lastPopSfx = now;
    if (isHeavy) {
      tone(150, 46, 0.19, 'sawtooth', 0.072);
      noiseBurst(0.15, 0.065, 520, 'lowpass');
    } else {
      tone(340, 720, 0.045, 'sine', 0.036);
      tone(920, 1360, 0.035, 'triangle', 0.022, 0.012);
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
    notes.forEach((f, idx) => tone(f, f * 1.015, 0.16, 'triangle', 0.072, idx * 0.046));
    noiseBurst(0.085, 0.034, 2200, 'highpass', 0.04);
  }

  function sfxGateGentleMiss() {
    // Soft, friendly "oops, no worries" chime — zero harsh penalty feel!
    tone(420, 350, 0.11, 'sine', 0.048, 0);
    tone(350, 392, 0.14, 'triangle', 0.042, 0.09);
  }

  function sfxBulletTimeStart() {
    // Sleek tactical slow-mo engagement: crystalline cue + soft sub-sweep
    tone(587.33, 880, 0.11, 'sine', 0.052, 0);
    tone(310, 138, 0.28, 'sine', 0.054, 0.025);
    noiseBurst(0.18, 0.02, 680, 'lowpass', 0.02);
  }

  function sfxBulletTimeResume() {
    // Crisp upward speed-resume cue when full tempo snaps back
    tone(220, 560, 0.14, 'triangle', 0.046);
  }

  function sfxGateSprint() {
    // Light, snappy whoosh when the player commits to a full-speed gate rush
    tone(280, 920, 0.11, 'triangle', 0.058);
    tone(640, 1280, 0.09, 'sine', 0.042, 0.04);
    noiseBurst(0.12, 0.032, 1800, 'highpass', 0.01);
  }

  function sfxPlayerHurt() {
    tone(165, 64, 0.22, 'sawtooth', 0.09);
    noiseBurst(0.16, 0.075, 440, 'lowpass');
  }

  function sfxBarrelBreak() {
    tone(155, 46, 0.22, 'sawtooth', 0.082);
    noiseBurst(0.16, 0.072, 460, 'lowpass');
    tone(587.33, 880, 0.13, 'triangle', 0.062, 0.055);
    tone(880, 1174.66, 0.15, 'sine', 0.062, 0.11);
  }

  function sfxBossSiren() {
    tone(150, 220, 0.28, 'sawtooth', 0.082, 0);
    tone(220, 145, 0.28, 'sawtooth', 0.082, 0.28);
    tone(150, 220, 0.28, 'sawtooth', 0.082, 0.56);
    tone(220, 145, 0.34, 'sawtooth', 0.082, 0.84);
  }

  function sfxBossLaserCharge() {
    tone(240, 740, 0.35, 'sine', 0.045);
  }

  function sfxBossLaserFire() {
    tone(560, 95, 0.34, 'sawtooth', 0.078);
    noiseBurst(0.28, 0.068, 900, 'bandpass');
  }

  function sfxBossShieldUp() {
    tone(260, 620, 0.24, 'sine', 0.07, 0);
    tone(520, 940, 0.28, 'triangle', 0.065, 0.12);
    noiseBurst(0.22, 0.045, 1600, 'bandpass', 0.08);
  }

  function sfxBossShieldBreak() {
    tone(880, 220, 0.28, 'sawtooth', 0.085, 0);
    tone(523.25, 1046.5, 0.24, 'triangle', 0.075, 0.08);
    noiseBurst(0.32, 0.085, 1200, 'highpass', 0.02);
  }

  function sfxCatPawSlam() {
    tone(140, 38, 0.36, 'sawtooth', 0.11, 0);
    noiseBurst(0.28, 0.095, 360, 'lowpass', 0);
    tone(580, 740, 0.11, 'sine', 0.05, 0.12);
  }

  function sfxVictory() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    fanfare.forEach((f, i) => tone(f, f, i === fanfare.length - 1 ? 0.42 : 0.14, 'triangle', 0.08, i * 0.085));
    noiseBurst(0.2, 0.055, 1400, 'highpass', 0.1);
  }

  function sfxDefeat() {
    const notes = [392, 369.99, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => tone(f, f * 0.94, i === notes.length - 1 ? 0.46 : 0.18, 'sawtooth', 0.066, i * 0.16));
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
            <span class="br-squad-chip" id="br-squad-chip">👥3</span>
            <span class="br-wep-lv" id="br-wep-lv">Lv.1</span>
            <span class="br-wep-name" id="br-wep-name">☕ 键盘点射</span>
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

      <div class="br-cabinet br-stage" id="br-cabinet">
        <canvas class="br-canvas" id="br-canvas"></canvas>

        <div class="br-mid-quiz" id="br-mid-quiz" aria-live="polite" hidden></div>
        <div class="br-leak-warn" id="br-leak-warn" hidden aria-live="assertive"></div>

        <div class="br-overlay" id="br-start-overlay">
          <div class="br-card">
            <span class="br-kicker">BRIDGE RUSH V9 · 防线漏兵 × 读完秒冲</span>
            <h2>🚀 打完这波就下班</h2>
            <p class="br-sub">答对真相门升阶武器，漏兵会扣心；<strong>答错仍零扣分</strong>！选一条开局火力路线：</p>
            <div class="br-route-grid" id="br-route-grid" role="radiogroup" aria-label="选择开局火力路线">
              <button type="button" class="br-route-card is-selected" data-route="swarm" aria-pressed="true">
                <span class="br-route-ico">👥</span>
                <span class="br-route-name">人海速射流</span>
                <span class="br-route-tag">5人·射速+22%</span>
              </button>
              <button type="button" class="br-route-card" data-route="tank" aria-pressed="false">
                <span class="br-route-ico">🛡️</span>
                <span class="br-route-name">重装坦克流</span>
                <span class="br-route-tag">破PPT·早坦克</span>
              </button>
              <button type="button" class="br-route-card" data-route="air6g" aria-pressed="false">
                <span class="br-route-ico">✈️</span>
                <span class="br-route-name">空军6G流</span>
                <span class="br-route-tag">僚机·早出空军</span>
              </button>
            </div>
            <div class="br-route-desc" id="br-route-desc">${ROUTES.swarm.desc}</div>
            <button type="button" class="br-fire-btn" id="br-start-btn">🚀 准点开火</button>
            <div class="br-key-hint">滑屏 / 点切道键 · 再点当前道或空格秒冲 · 4 命运轮盘</div>
          </div>
        </div>

        <div class="br-overlay" id="br-pause-overlay" hidden>
          <div class="br-card">
            <span class="br-kicker">TACTICAL PAUSE</span>
            <h2>⏸ 战斗已暂停</h2>
            <p class="br-sub">喘口气，小队随时待命打完这波就下班！</p>
            <button type="button" class="br-fire-btn" id="br-resume-btn">▶ 继续冲锋</button>
            <button type="button" class="br-ghost-btn" id="br-pause-restart-btn">↺ 重开 / 换路线</button>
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
            <span class="br-lane-dir">◀ 左道</span>
            <small class="br-lane-ans" id="br-lane-ans-0"></small>
          </button>
          <button type="button" class="br-lane-btn is-active" data-lane="1" id="br-lane-1">
            <span class="br-lane-dir">● 中道</span>
            <small class="br-lane-ans" id="br-lane-ans-1"></small>
          </button>
          <button type="button" class="br-lane-btn" data-lane="2" id="br-lane-2">
            <span class="br-lane-dir">右道 ▶</span>
            <small class="br-lane-ans" id="br-lane-ans-2"></small>
          </button>
        </div>
      </div>
    </div>
  `;

  // DOM References
  const heartsEl = host.querySelector('#br-hearts');
  const squadChipEl = host.querySelector('#br-squad-chip');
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
  const midQuizEl = host.querySelector('#br-mid-quiz');
  const leakWarnEl = host.querySelector('#br-leak-warn');
  const controlsEl = host.querySelector('.br-controls');
  const startOverlay = host.querySelector('#br-start-overlay');
  const pauseOverlay = host.querySelector('#br-pause-overlay');
  const postOverlay = host.querySelector('#br-post-overlay');
  const postCard = host.querySelector('#br-post-card');
  const startBtn = host.querySelector('#br-start-btn');
  const routeGridEl = host.querySelector('#br-route-grid');
  const routeDescEl = host.querySelector('#br-route-desc');
  const routeCardBtns = Array.from(host.querySelectorAll('.br-route-card'));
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
    if (activeGate && !activeGate.resolved) syncMidQuizBanner(false);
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
    return 0.56 + 0.48 * cz;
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
  for (let i = 0; i < 24; i++) {
    embers.push({
      side: i % 2 === 0 ? -1 : 1,
      edgeJitter: rand(0.015, 0.11),
      y: rand(0, 1),
      vy: rand(0.07, 0.2),
      size: rand(1.6, 4.0),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.32, 0.8),
    });
  }

  // ==========================================================================
  // 5. Quiz Session & Game State (V8)
  // ==========================================================================
  let quizSession = null;
  function ensureSession() {
    if (!quizSession && window.LJQuizCore && typeof window.LJQuizCore.createSession === 'function') {
      quizSession = window.LJQuizCore.createSession({
        gameId: 'bridge-rush',
        gameName: '🚀 打完这波就下班',
      });
    }
    return quizSession;
  }

  function getSignatureEggSafe(q) {
    if (!q) return null;
    if (window.LJQuizCore && typeof window.LJQuizCore.getSignatureEgg === 'function') {
      return window.LJQuizCore.getSignatureEgg(q);
    }
    return q.egg || null;
  }

  let state = 'idle'; // 'idle' | 'playing' | 'victory' | 'defeat'
  let userPaused = false;
  let roulettePaused = false;
  let time = 0;
  let uiTime = 0;
  let scrollOffset = 0;
  let bulletTimeTimer = 0; // Tactical slow-mo remaining seconds (0 .. 1.35)
  let timeScale = 1.0;     // World simulation scale (0.42 .. 1.0)
  let gateSprintMode = false; // Read-and-rush: 2.2x gate approach until resolve
  let prevCabinetBt = false;
  let midQuizMode = '';
  let lastBtLabel = '';
  let lastMidQuizBottomY = 0;
  let rafId = null;
  let lastTs = 0;

  let playerX = 0;
  let targetX = 0;
  let playerVelX = 0;
  let lastHighlightedLane = 1;
  let movedOnce = false;

  // Squad, Frontline Shield & Firepower State
  let hp = MAX_HP;
  let squadShield = MAX_SHIELD;
  let shieldRegenDelay = 0;
  let frontShieldFlash = 0;
  let invulnTimer = 0;
  let regularLeakCount = 0; // 2 regular leaks = 1 heart
  let pendingLeakHearts = 0;
  let leakWarnTimer = null;
  let leakShakeTimer = null;
  let leakBreachTimer = null;
  let leakWarnQueue = [];
  let leakWarnBusy = false;
  let shieldTimer = 0; // optical shield from Roulette neutral
  let squadCount = getStartSquadForRoute();
  let maxSquadReached = getStartSquadForRoute();
  let fireRateBonus = 0; // 0 .. 0.60 from shootable rate gates
  let weaponLv = 1;
  let maxWeaponReached = 1;
  let overdriveTimer = 0;
  let colaFrenzyTimer = 0; // 5.5s 冰阔落 2x fire rate + golden foam
  let neonCritTimer = 0;   // 5.0s 荧光舞 100% crit rainbow lasers
  let wechatSlowTimer = 0; // 3.2s 已读不回 enemy slow
  let slowReloadTimer = 0; // mild goofy slow reload from Blue-Cat smoke only
  let catSmokeTimer = 0;
  let recoilAmt = 0;
  let heavyRecoilAmt = 0;
  let trooperFireCd = 0;
  let heavyFireCd = 0;
  let wingmanFireCd = 0.5;
  let trooperSalvoToggle = 0;
  let apacheCooldown = 0;
  let jetAutoCooldown = 0;
  let orbitalCooldown = 0;

  // Signature Easter Egg Active Spectacles
  let catPawSlam = null;      // { timer, maxTimer, impacted }
  let djiDroneStrike = null;  // { wx, wz, dir, passesLeft, bombCd, timer, maxTimer }

  // Progression, Horde & Combo State
  let bossProgress = 0; // 0 .. 100
  let wave = 1; // 1..6 then 7 = BOSS
  let inBoss = false;
  let dividerFade = 1;
  let nextEnemySpawn = 0.7;
  let nextBarrelSpawn = 3.2;
  let nextShootGateSpawn = 1.1;
  let nextGateTimer = 6.2;
  let gatesSpawned = 0;
  let lastRightLane = -1;
  let sameRightLaneStreak = 0;
  let kills = 0;
  let comboKills = 0;
  let comboTimer = 0;
  let lastComboMilestone = 0;
  let lastEndOutcome = null;

  let vignetteAlpha = 0;
  let heartsDamageTimer = null;
  let squadPopTimer = null;
  let prevRenderedHp = MAX_HP;
  let prevRenderedSquad = getStartSquadForRoute();

  // Active World Entities
  let bullets = [];
  let enemyBolts = [];
  let enemies = [];
  let barrels = [];
  let shootGates = []; // Classic Last-War shootable blue/red number gates!
  let grenadeStrikes = []; // Delayed arcing grenade blasts from grenade crate!
  let activeGate = null; // Alan's 3-lane Trivia Mega-Upgrade Gate
  let boss = null;
  let bossBeams = [];
  let airstrikes = [];
  let orbitalBeams = [];
  let shockwaves = [];
  let particles = [];
  let floatTexts = [];
  let fireworks = [];

  // Visual Juice
  let shakeMag = 0;
  let flashColor = null;
  let flashAlpha = 0;
  let upgradeBadge = null; // { title, sub, tone, life, maxLife }
  let victoryDelay = 0;
  let bannerMode = '';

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
      void heartsEl.offsetWidth;
      heartsEl.classList.add('is-damaged');
      if (heartsDamageTimer) clearTimeout(heartsDamageTimer);
      heartsDamageTimer = setTimeout(() => {
        heartsEl.classList.remove('is-damaged');
        heartsDamageTimer = null;
      }, 540);
    }
  }

  function syncHud(pulseSquad = false) {
    const w = getWeaponSpec(weaponLv);
    squadChipEl.textContent = `👥${squadCount}`;
    if (pulseSquad || squadCount !== prevRenderedSquad) {
      prevRenderedSquad = squadCount;
      squadChipEl.classList.remove('is-pop');
      void squadChipEl.offsetWidth;
      squadChipEl.classList.add('is-pop');
      if (squadPopTimer) clearTimeout(squadPopTimer);
      squadPopTimer = setTimeout(() => {
        squadChipEl.classList.remove('is-pop');
        squadPopTimer = null;
      }, 360);
    }

    const boostTag = neonCritTimer > 0 ? ' 🪩' : colaFrenzyTimer > 0 ? ' 🥤' : (overdriveTimer > 0 || (boss && !boss.dead && boss.phase === 3)) ? ' ⚡' : '';
    wepLvEl.textContent = `Lv.${w.lv}`;
    wepNameEl.textContent = `${w.icon} ${w.shortName}${boostTag}`;
    wepPillEl.className = `br-wep-pill ${w.tierCls}${slowReloadTimer > 0 ? ' is-overheat' : ''}`;

    waveTagEl.textContent = inBoss ? (boss && boss.phase === 2 && boss.shieldHp > 0 ? 'P2盾' : boss && boss.phase === 3 ? 'P3冲刺' : 'BOSS') : `W${wave}/${CAMPAIGN_WAVES}`;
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

  function getGateVisualZ(g) {
    if (!g) return 0.43;
    const progress = clamp((g.z - TRIVIA_SPAWN_Z) / (TRIVIA_RESOLVE_Z - TRIVIA_SPAWN_Z), 0, 1);
    const visStartZ = H < 460 ? 0.45 : 0.42;
    const visEndZ = SQUAD_Z - 0.02; // 0.785 — touches squad frontline cleanly at resolution
    return visStartZ + progress * (visEndZ - visStartZ);
  }

  function setCabinetBulletTimeClass(on) {
    const flag = !!on;
    if (flag !== prevCabinetBt) {
      prevCabinetBt = flag;
      cabinetEl.classList.toggle('is-bullet-time', flag);
    }
  }

  function syncMidQuizBanner(force = false) {
    const show = state === 'playing' && !userPaused && !roulettePaused && activeGate && !activeGate.resolved;
    if (!show) {
      if (!midQuizEl.hidden) {
        midQuizEl.hidden = true;
        midQuizEl.classList.remove('is-bullet-time', 'is-hard', 'is-shield-break', 'is-sprint');
      }
      midQuizMode = '';
      lastBtLabel = '';
      lastMidQuizBottomY = 0;
      return;
    }

    const q = activeGate.q;
    const isShieldBreakGate = !!(activeGate.bossGate && boss && !boss.dead && boss.phase === 2 && boss.shieldHp > 0);
    const egg = getSignatureEggSafe(q);
    const key = `mq_${q.id}_${activeGate.bossGate ? 1 : 0}_${isShieldBreakGate ? 1 : 0}`;
    const isBt = bulletTimeTimer > 0.01 && !gateSprintMode;
    const isSprint = !!gateSprintMode;

    if (midQuizMode !== key || force) {
      midQuizMode = key;
      lastBtLabel = '';
      const diffPill = window.LJQuizCore
        ? window.LJQuizCore.renderDiffPill(q.difficulty)
        : `<span class="ljq-diff-pill ljq-diff-medium">${escapeHtml(q.difficulty || '中级')}</span>`;
      const bonusChip = isShieldBreakGate
        ? `<span class="br-q-bonus">🛡️ 特攻破盾</span>`
        : (q.difficulty === 'hard'
          ? `<span class="br-q-bonus">${activeGate.bossGate ? '🔥 2×重炮+4人' : '🔥 跳+2阶+4人'}</span>`
          : (activeGate.bossGate ? `<span class="br-q-bonus">✈️ 空袭+3人</span>` : `<span class="br-q-bonus">⬆️ 大升阶+3人</span>`));
      const eggChip = egg ? `<span class="br-q-egg">${egg.icon} 彩蛋</span>` : '';

      midQuizEl.innerHTML = `
        <div class="br-mq-head">
          <div class="br-mq-pills">${diffPill}${bonusChip}${eggChip}</div>
          <span class="br-mq-bt-pill" id="br-mq-bt-pill">⏱ 慢放读题</span>
        </div>
        <div class="br-mq-text">${escapeHtml(q.shortQ || q.q)}</div>
        <button type="button" class="br-mq-sprint-btn" id="br-mq-sprint-btn">⚡ 立即冲门</button>
        <div class="br-mq-timer-bar"><div class="br-mq-timer-fill" id="br-mq-timer-fill"></div></div>
        <span class="br-mq-chevron" aria-hidden="true"></span>
      `;
      midQuizEl.classList.toggle('is-hard', q.difficulty === 'hard');
      midQuizEl.classList.toggle('is-shield-break', isShieldBreakGate);
      midQuizEl.hidden = false;
    }

    midQuizEl.classList.toggle('is-bullet-time', isBt);
    midQuizEl.classList.toggle('is-sprint', isSprint);

    // Dynamically track the approaching 3 option doors directly above them, clamped in golden band (~14% -> 24%..38%)
    const visZ = getGateVisualZ(activeGate);
    const doorP = worldToScreen(0, visZ);
    const gh = 66 * doorP.s;
    const doorTopY = doorP.y - gh * 0.88;
    const cardH = midQuizEl.offsetHeight || (W < 400 ? 60 : 66);
    const gap = W < 400 ? 12 : 14;
    const idealTop = doorTopY - cardH - gap;
    const maxTop = H * 0.38;
    const minTop = Math.min(H * 0.14, Math.max(6, idealTop));
    const cardTop = clamp(idealTop, minTop, maxTop);
    midQuizEl.style.top = `${Math.round(cardTop)}px`;
    lastMidQuizBottomY = cardTop + cardH;

    // Update live bullet-time / sprint badge & bottom approach timer bar
    const btPill = midQuizEl.querySelector('#br-mq-bt-pill');
    if (btPill) {
      btPill.classList.toggle('is-live', isBt || isSprint);
      btPill.classList.toggle('is-sprint', isSprint);
      if (isSprint) {
        const lbl = '⚡ 全速冲门！';
        if (lbl !== lastBtLabel) {
          lastBtLabel = lbl;
          btPill.textContent = lbl;
        }
      } else if (isBt) {
        const lbl = `⏱ 慢放读题 ${bulletTimeTimer.toFixed(1)}s`;
        if (lbl !== lastBtLabel) {
          lastBtLabel = lbl;
          btPill.textContent = lbl;
        }
      }
    }

    const sprintBtn = midQuizEl.querySelector('#br-mq-sprint-btn');
    if (sprintBtn) {
      sprintBtn.disabled = isSprint;
      sprintBtn.classList.toggle('is-sprinting', isSprint);
      sprintBtn.textContent = isSprint ? '⚡ 全速冲门！' : '⚡ 立即冲门';
    }

    const prog = clamp((TRIVIA_RESOLVE_Z - activeGate.z) / (TRIVIA_RESOLVE_Z - TRIVIA_SPAWN_Z), 0, 1);
    const fill = midQuizEl.querySelector('#br-mq-timer-fill');
    if (fill) {
      fill.style.width = `${(prog * 100).toFixed(1)}%`;
      fill.classList.toggle('is-bt', isBt);
      fill.classList.toggle('is-sprint', isSprint);
      fill.classList.toggle('is-urgent', prog < 0.22 && !isSprint);
    }
  }

  function renderTopBanner(force = false) {
    // V7: Top HUD banner stays cleanly dedicated to Boss / Wave progress (zero duplicate question text!).
    // Mode 1: 3-Phase Boss Active Compact Status
    if (state === 'playing' && inBoss && boss && !boss.dead) {
      const pct = Math.max(0, Math.ceil((boss.hp / boss.maxHp) * 100));
      const inShieldP2 = boss.phase === 2 && boss.shieldHp > 0;
      const inP3 = boss.phase === 3;
      const shieldPct = inShieldP2 ? Math.max(1, Math.ceil((boss.shieldHp / boss.shieldMaxHp) * 100)) : 0;
      const modeKey = inShieldP2 ? 'boss_shield' : (inP3 ? 'boss_p3' : 'boss_live');

      const metaTxt = inShieldP2
        ? '🛡️ 晨会航母 · 全员拉会护盾（答对门一键破盾！）'
        : inP3
          ? '🔥 18:00 最后冲刺 · 全军过载火力！'
          : '⏰ 周一上午九点 · 终极晨会航母';
      const rightTxt = inShieldP2 ? `盾${shieldPct}% · 锁70%` : `${pct}%`;
      const fillPct = inShieldP2 ? shieldPct : pct;

      if (bannerMode !== modeKey || force) {
        bannerMode = modeKey;
        topBannerEl.className = `br-top-banner ${inShieldP2 ? 'is-boss-shield' : inP3 ? 'is-boss-p3' : 'is-boss-live'}`;
        topBannerEl.innerHTML = `
          <div class="br-banner-row">
            <span class="br-boss-meta" id="br-boss-meta-txt">${metaTxt}</span>
            <span class="br-boss-pct" id="br-boss-pct-txt">${rightTxt}</span>
          </div>
          <div class="br-prog-track"><div class="br-prog-fill ${inShieldP2 ? 'is-boss-shield' : inP3 ? 'is-boss-p3' : 'is-boss-hp'}" id="br-boss-prog-fill" style="width:${fillPct}%"></div></div>
        `;
      } else {
        const metaEl = topBannerEl.querySelector('#br-boss-meta-txt');
        const pctEl = topBannerEl.querySelector('#br-boss-pct-txt');
        const barEl = topBannerEl.querySelector('#br-boss-prog-fill');
        if (metaEl) metaEl.textContent = metaTxt;
        if (pctEl) pctEl.textContent = rightTxt;
        if (barEl) barEl.style.width = `${fillPct}%`;
      }
      return;
    }

    // Mode 3: Boss Approach Progress Bar + Live Squad & Kills
    const pct = Math.min(100, Math.floor(bossProgress));
    const rateTxt = fireRateBonus > 0.01 ? ` · ⚡+${Math.round(fireRateBonus * 100)}%` : '';
    const leftText = `⏰ 第 ${wave}/${CAMPAIGN_WAVES} 波 · 距晨会航母 ${pct}%${rateTxt}`;
    const rightText = `👥${squadCount}人 · 💥${kills}`;
    if (bannerMode !== 'approach' || force) {
      bannerMode = 'approach';
      topBannerEl.className = 'br-top-banner';
      topBannerEl.innerHTML = `
        <div class="br-banner-row">
          <span class="br-boss-meta" id="br-approach-lbl">${leftText}</span>
          <span class="br-boss-pct" id="br-approach-kills">${rightText}</span>
        </div>
        <div class="br-prog-track"><div class="br-prog-fill" id="br-approach-fill" style="width:${pct}%"></div></div>
      `;
    } else {
      const lbl = topBannerEl.querySelector('#br-approach-lbl');
      const kEl = topBannerEl.querySelector('#br-approach-kills');
      const bar = topBannerEl.querySelector('#br-approach-fill');
      if (lbl) lbl.textContent = leftText;
      if (kEl) kEl.textContent = rightText;
      if (bar) bar.style.width = `${pct}%`;
    }
  }

  // ==========================================================================
  // 7. Visual Effects, Horde Spawners, Shootable Number Gates & Barrels
  // ==========================================================================
  function triggerFlash(color, alpha) {
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, alpha);
  }

  function addShake(mag) {
    shakeMag = Math.min(16, Math.max(shakeMag, mag));
  }

  function showUpgradeBadge(title, sub, tone = 'good', duration = 2.15) {
    upgradeBadge = { title, sub, tone, life: duration, maxLife: duration };
  }

  function spawnShockwave(wx, wz, maxR, color, lw = 3.0) {
    if (shockwaves.length > 26) shockwaves.shift();
    const p = worldToScreen(wx, wz);
    shockwaves.push({
      x: p.x,
      y: p.y,
      r: 4,
      maxR: Math.max(18, maxR * p.s),
      color,
      lw,
      life: 0.34,
      maxLife: 0.34,
    });
  }

  function spawnParticles(wx, wz, color, count, speedScale = 1, shape = null) {
    const p = worldToScreen(wx, wz);
    const budget = Math.max(0, MAX_PARTICLES - particles.length);
    const n = Math.min(count, budget);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = rand(36, 175) * speedScale;
      particles.push({
        x: p.x + rand(-8, 8),
        y: p.y + rand(-8, 8),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(18, 66),
        r: rand(2.2, 5.8),
        color,
        life: rand(0.24, 0.56),
        maxLife: 0.56,
        gravity: rand(150, 290),
        shape: shape || (Math.random() < 0.32 ? 'square' : 'circle'),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-8, 8),
      });
    }
  }

  function spawnSkullPop(wx, wz, isHeavy = false) {
    if (particles.length >= MAX_PARTICLES) return;
    const p = worldToScreen(wx, wz);
    particles.push({
      x: p.x + rand(-6, 6),
      y: p.y - 10 * p.s,
      vx: rand(-26, 26),
      vy: rand(-82, -52),
      r: (isHeavy ? 11.5 : 8.5) * Math.max(0.75, p.s),
      color: isHeavy ? '#fde047' : '#f8fafc',
      life: 0.48,
      maxLife: 0.48,
      gravity: 95,
      shape: 'skull',
      rot: rand(-0.22, 0.22),
      vrot: rand(-1.8, 1.8),
    });
  }

  function spawnSmokePuff(wx, wz, count = 2) {
    const p = worldToScreen(wx, wz);
    const budget = Math.max(0, MAX_PARTICLES - particles.length);
    const n = Math.min(count, budget);
    for (let i = 0; i < n; i++) {
      particles.push({
        x: p.x + rand(-5, 5),
        y: p.y + rand(-4, 4),
        vx: rand(-16, 16),
        vy: rand(-24, -6),
        r: rand(4.2, 8.5) * p.s,
        color: 'rgba(203, 213, 225, 0.5)',
        life: rand(0.2, 0.38),
        maxLife: 0.38,
        gravity: -18,
        shape: 'smoke',
      });
    }
  }

  function spawnFloatText(wx, wz, text, color = '#fde047', size = 14, duration = 0.9) {
    if (floatTexts.length > 26) floatTexts.shift();
    const p = worldToScreen(wx, wz);
    floatTexts.push({
      x: clamp(p.x + rand(-10, 10), 46, W - 46),
      y: p.y - 12,
      vy: -56,
      text,
      color,
      size,
      life: duration,
      maxLife: duration,
    });
  }

  function addSquadMembers(delta, sourceLabel = null, wx = playerX, wz = SQUAD_Z) {
    const prev = squadCount;
    squadCount = clamp(squadCount + delta, MIN_SQUAD, MAX_SQUAD);
    maxSquadReached = Math.max(maxSquadReached, squadCount);
    const actual = squadCount - prev;

    if (delta > 0) {
      if (actual > 0) {
        spawnShockwave(wx, wz, 76, '#34d399', 3.2);
        spawnParticles(wx, wz, '#34d399', 14, 1.15);
        spawnFloatText(wx, wz - 0.06, `👥 +${actual} 队友 (共${squadCount}人)`, '#6ee7b7', 15.5, 1.1);
      } else {
        // Already at 18 max squad: convert overflow into Overdrive + Shield Top-up!
        overdriveTimer = Math.max(overdriveTimer, 4.0);
        squadShield = MAX_SHIELD;
        spawnFloatText(wx, wz - 0.06, '👥 满编18人 · 狂暴+满盾!', '#fde047', 15, 1.1);
      }
      if (sourceLabel) {
        showUpgradeBadge(sourceLabel, `当前小队 ${squadCount} 人 · 火力全开！`, 'good', 1.85);
      }
      syncHud(true);
    } else if (delta < 0) {
      if (actual < 0) {
        spawnParticles(wx, wz, '#f87171', 8, 0.8);
        spawnFloatText(wx, wz - 0.06, `👥 ${actual} 队友 (剩余${squadCount}人)`, '#fca5a5', 14, 1.0);
      } else {
        spawnFloatText(wx, wz - 0.06, `👥 保底 ${MIN_SQUAD} 人小队`, '#cbd5e1', 13.5, 0.9);
      }
      syncHud(true);
    }
  }

  const WAVE_HP_SCALES = [1.0, 1.05, 1.48, 2.05, 2.75, 3.55, 4.45];
  const HEAVY_LEAK_TYPES = { shield: true, brute: true, apc: true };

  function spawnEnemy(typeKey, laneIdx, opts = {}) {
    if (enemies.length >= MAX_ENEMIES && !opts.force) return;
    const def = ENEMY_TYPES[typeKey] || ENEMY_TYPES.zombie;
    const wScale = inBoss ? 2.25 : (WAVE_HP_SCALES[clamp(wave, 1, CAMPAIGN_WAVES)] || 1.0);
    const hpVal = (opts.hpOverride || def.hp * wScale) * rand(0.92, 1.08);
    const center = LANE_CENTERS[laneIdx];
    const wx = clamp(
      center + (opts.offsetX != null ? opts.offsetX : rand(-0.22, 0.22)),
      LANE_BOUNDS[laneIdx] + 0.05,
      LANE_BOUNDS[laneIdx + 1] - 0.05
    );

    enemies.push({
      type: typeKey,
      lane: laneIdx,
      wx,
      baseWx: center,
      wz: opts.startZ != null ? opts.startZ : rand(0.01, 0.05),
      hp: hpVal,
      maxHp: hpVal,
      speed: def.speed * (opts.speedMult || rand(0.94, 1.08)),
      radius: def.radius,
      shieldDmg: def.shieldDmg,
      score: def.score,
      aerial: !!def.aerial,
      firesBolts: !!def.firesBolts,
      boltTimer: rand(1.8, 2.9),
      phase: rand(0, Math.PI * 2),
      hitFlash: 0,
      shieldFlash: 0,
      frontHit: false,
    });
  }

  function spawnSwarmCluster(laneIdx, count, startZ, primaryType = 'zombie', speedMult = 1.0) {
    // Organic tight staggered phalanx cluster of enemies in a lane
    const cols = count >= 6 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const spreadX = cols === 3 ? (col - 1) * 0.165 : (col === 0 ? -0.115 : 0.115);
      const ox = spreadX + rand(-0.04, 0.04);
      const sz = startZ + row * 0.034 + rand(-0.008, 0.01);
      spawnEnemy(primaryType, laneIdx, {
        offsetX: ox,
        startZ: clamp(sz, 0.0, 0.24),
        speedMult: speedMult * rand(0.95, 1.06),
      });
    }
  }

  function spawnWaveHorde() {
    // Dense, juicy 6–16 enemy packs per burst across 6 escalating Monday waves!
    // Waves 3–6 ramp flank PPT shields + Cross-Dept Brutes so stationary Lv.1 idle reliably loses by W3–W4,
    // while active lane-swiping + upgrading feels gloriously cathartic!
    const l1 = Math.floor(Math.random() * 3);
    const l2 = (l1 + 1 + Math.floor(Math.random() * 2)) % 3;
    const l3 = 3 - l1 - l2;

    if (wave === 1) {
      // Wave 1: 7–8 juicy opener pack (未读消息 99+ & 今晚下班前给我)
      spawnSwarmCluster(l1, 5, 0.015, 'zombie', 0.94);
      spawnSwarmCluster(l2, 3, 0.03, Math.random() < 0.5 ? 'runner' : 'zombie', 0.93);
    } else if (wave === 2) {
      // Wave 2: 10–12 swarm + 改了八版的 PPT & 需求临时变更 across all 3 lanes!
      spawnEnemy('shield', l1, { startZ: 0.04, offsetX: 0 });
      spawnSwarmCluster(l1, 5, 0.005, 'zombie', 0.99);
      spawnSwarmCluster(l2, 4, 0.025, Math.random() < 0.55 ? 'runner' : 'zombie', 0.98);
      spawnEnemy('shield', l3, { startZ: 0.05, offsetX: 0 });
      spawnEnemy('drone', l3, { startZ: 0.02 });
      spawnEnemy('drone', l2, { startZ: 0.08 });
    } else if (wave === 3) {
      // Wave 3: tighter 3-lane press — Lv.1 keyboard fire starts leaking if quiz upgrades stall
      spawnEnemy('brute', l1, { startZ: 0.02, offsetX: 0 });
      spawnSwarmCluster(l1, 6, 0.0, 'zombie', 1.06);
      spawnEnemy('shield', l2, { startZ: 0.025, offsetX: 0 });
      spawnSwarmCluster(l2, 5, 0.008, 'runner', 1.04);
      spawnEnemy('shield', l3, { startZ: 0.03, offsetX: 0 });
      spawnSwarmCluster(l3, 4, 0.004, 'zombie', 1.05);
      spawnEnemy('drone', l3, { startZ: 0.01 });
      spawnEnemy('drone', l2, { startZ: 0.06 });
      spawnEnemy('drone', l1, { startZ: 0.08 });
    } else if (wave === 4) {
      // Wave 4: denser combined-arms wall with APC + brute on concurrent lanes
      spawnEnemy('apc', l1, { startZ: 0.02, offsetX: 0 });
      spawnSwarmCluster(l1, 6, 0.0, 'zombie', 1.08);
      spawnEnemy('brute', l2, { startZ: 0.02, offsetX: 0 });
      spawnEnemy('shield', l2, { startZ: 0.05, offsetX: 0.1 });
      spawnSwarmCluster(l2, 5, 0.006, 'zombie', 1.07);
      spawnEnemy('shield', l3, { startZ: 0.03, offsetX: -0.05 });
      spawnSwarmCluster(l3, 5, 0.01, 'runner', 1.06);
      spawnEnemy('drone', l3, { startZ: 0.05 });
      spawnEnemy('drone', l1, { startZ: 0.07 });
    } else if (wave === 5) {
      // Wave 5: heavy armored crush — only upgraded rockets / tanks / air keep the line
      spawnEnemy('apc', l1, { startZ: 0.018, offsetX: 0 });
      spawnSwarmCluster(l1, 6, 0.0, 'zombie', 1.1);
      spawnEnemy('brute', l2, { startZ: 0.02, offsetX: 0 });
      spawnSwarmCluster(l2, 5, 0.0, 'runner', 1.08);
      spawnEnemy('shield', l3, { startZ: 0.028 });
      spawnEnemy('brute', l3, { startZ: 0.008, offsetX: 0.08 });
      spawnSwarmCluster(l3, 5, 0.006, 'zombie', 1.08);
      spawnEnemy('drone', l1, { startZ: 0.06 });
      spawnEnemy('drone', l3, { startZ: 0.055 });
      spawnEnemy('shield', l2, { startZ: 0.07, offsetX: 0.12 });
    } else {
      // Wave 6: Final Pre-Boss Mega-Tsunami across all 3 lanes!
      spawnEnemy('apc', l1, { startZ: 0.018, offsetX: 0 });
      spawnSwarmCluster(l1, 6, 0.0, 'zombie', 1.12);
      spawnEnemy('brute', l2, { startZ: 0.02, offsetX: 0 });
      spawnEnemy('shield', l2, { startZ: 0.055, offsetX: -0.12 });
      spawnSwarmCluster(l2, 5, 0.0, 'runner', 1.1);
      spawnEnemy('apc', l3, { startZ: 0.022, offsetX: 0 });
      spawnEnemy('shield', l3, { startZ: 0.048, offsetX: 0.1 });
      spawnSwarmCluster(l3, 5, 0.0, 'zombie', 1.12);
      spawnEnemy('drone', l2, { startZ: 0.06 });
      spawnEnemy('drone', l3, { startZ: 0.05 });
      spawnEnemy('brute', l1, { startZ: 0.07, offsetX: 0.1 });
    }
  }

  // ===== Classic Last-War Shootable Number Gates (Blue / Red) =====
  function createShootGateObj(lane, kind, startVal, maxVal, stepSize) {
    // Hits required per +1 tick scales naturally with squad size so shooting ALWAYS feels snappy!
    const hitsPerTick = Math.max(2.8, squadCount * 0.44 + (weaponLv >= 5 ? 2.4 : 0) + (weaponLv >= 8 ? 1.8 : 0));
    return {
      lane,
      wx: LANE_CENTERS[lane],
      wz: 0.04,
      vz: 0.108,
      kind, // 'squad' | 'rate' | 'tier' | 'frenzy'
      val: startVal,
      maxVal,
      stepSize,
      hitAccum: 0,
      hitsPerTick,
      hitFlash: 0,
      jiggle: 0,
      collected: false,
    };
  }

  function spawnShootableGateSet(isOpener = false) {
    if (shootGates.length >= 2) return;
    if (isOpener) {
      // Friendly, immediate opener gates on Left & Right lanes!
      shootGates.push(createShootGateObj(0, 'squad', 1, 3, 1));
      shootGates.push(createShootGateObj(2, 'rate', 5, 15, 5));
      return;
    }

    const dual = Math.random() < 0.68;
    const lanes = movedOnce ? [0, 1, 2] : [0, 2];
    const l1 = lanes[Math.floor(Math.random() * lanes.length)];
    const otherLanes = lanes.filter(l => l !== l1);
    const l2 = otherLanes[Math.floor(Math.random() * otherLanes.length)];

    function pickGateForLane(lane, avoidKind = null) {
      const candidates = [];
      if (avoidKind !== 'squad') candidates.push('squad', 'squad');
      if (avoidKind !== 'rate' && fireRateBonus < 0.32) candidates.push('rate');
      if (avoidKind !== 'tier' && squadCount < 12) candidates.push('tier');
      if (avoidKind !== 'frenzy') candidates.push('frenzy');
      const kind = candidates[Math.floor(Math.random() * candidates.length)] || 'squad';

      if (kind === 'squad') {
        const start = Math.random() < 0.62 ? -Math.floor(rand(1, 3)) : Math.floor(rand(0, 1));
        return createShootGateObj(lane, 'squad', start, 3, 1);
      }
      if (kind === 'rate') {
        const start = Math.random() < 0.5 ? -5 : 5;
        return createShootGateObj(lane, 'rate', start, 15, 5);
      }
      if (kind === 'tier') {
        // Blue "tier" gates now only drip a little squad help — real weapon jumps come from quiz gates.
        const start = Math.random() < 0.55 ? -1 : 0;
        return createShootGateObj(lane, 'tier', start, 2, 1);
      }
      const start = Math.random() < 0.5 ? -1 : 1;
      return createShootGateObj(lane, 'frenzy', start, 3, 1);
    }

    const g1 = pickGateForLane(l1, null);
    shootGates.push(g1);
    if (dual) {
      shootGates.push(pickGateForLane(l2, g1.kind));
    }
  }

  function hitShootGate(sg, gateDmg) {
    if (sg.collected) return;
    sg.hitFlash = 1;
    sg.jiggle = 1;
    sg.hitAccum += gateDmg;

    while (sg.hitAccum >= sg.hitsPerTick && sg.val < sg.maxVal) {
      sg.hitAccum -= sg.hitsPerTick;
      const prevVal = sg.val;
      sg.val = Math.min(sg.maxVal, sg.val + sg.stepSize);
      const flippedBlue = prevVal <= 0 && sg.val > 0;
      sfxGateTick(sg.val / Math.max(1, sg.stepSize), flippedBlue);

      if (flippedBlue) {
        spawnShockwave(sg.wx, sg.wz, 56, '#38bdf8', 3.0);
        spawnParticles(sg.wx, sg.wz, '#38bdf8', 10, 1.0);
        spawnFloatText(sg.wx, sg.wz - 0.06, '✨ 翻蓝成功！', '#7dd3fc', 14, 0.85);
      } else {
        const stepTxt = sg.kind === 'rate' ? `+${sg.stepSize}%` : sg.kind === 'frenzy' ? `+${sg.stepSize}s` : `+${sg.stepSize}`;
        spawnParticles(sg.wx, sg.wz, sg.val > 0 ? '#38bdf8' : '#fb923c', 3, 0.65);
        spawnFloatText(sg.wx, sg.wz - 0.05, stepTxt, sg.val > 0 ? '#6ee7b7' : '#fde047', 12.5, 0.55);
      }
    }
  }

  function resolveShootGate(sg) {
    if (sg.collected) return;
    sg.collected = true;

    if (sg.val > 0) {
      sfxGateCollect(true);
      spawnShockwave(sg.wx, sg.wz, 74, '#38bdf8', 3.4);
      spawnParticles(sg.wx, sg.wz, '#38bdf8', 16, 1.15);

      if (sg.kind === 'squad') {
        const routeBonus = selectedRoute === 'swarm' && sg.val >= 2 ? 1 : 0;
        const totalAdd = Math.min(3, sg.val) + routeBonus;
        addSquadMembers(totalAdd, null, sg.wx, sg.wz);
        if (routeBonus > 0) {
          spawnFloatText(sg.wx, sg.wz - 0.11, '👥 人海流额外 +1人！', '#fde047', 13, 0.9);
        }
      } else if (sg.kind === 'rate') {
        const inc = Math.min(0.12, sg.val / 100);
        fireRateBonus = Math.min(0.36, fireRateBonus + inc);
        overdriveTimer = Math.max(overdriveTimer, 1.6);
        spawnFloatText(sg.wx, sg.wz - 0.06, `⚡ 射速 +${Math.round(inc * 100)}%！`, '#fde047', 15.5, 1.1);
        syncHud();
      } else if (sg.kind === 'tier') {
        addSquadMembers(1, null, sg.wx, sg.wz);
        fireRateBonus = Math.min(0.36, fireRateBonus + 0.04);
        spawnFloatText(sg.wx, sg.wz - 0.06, '🟦 数值门 +1 队友 · 武器仍靠答题升阶！', '#7dd3fc', 13.5, 1.05);
        syncHud();
      } else if (sg.kind === 'frenzy') {
        overdriveTimer = Math.max(overdriveTimer, Math.min(2.4, sg.val));
        spawnFloatText(sg.wx, sg.wz - 0.06, `💥 短促狂暴 ${Math.min(2.4, sg.val)}秒！`, '#fde047', 15.5, 1.1);
        syncHud();
      }
    } else if (sg.val === 0) {
      spawnFloatText(sg.wx, sg.wz - 0.05, '🌀 刚好归零', '#cbd5e1', 13, 0.8);
    } else {
      // Mild, non-frustrating tap when clipping a still-red gate: at most -1 trooper (min 2)!
      sfxGateCollect(false);
      spawnParticles(sg.wx, sg.wz, '#f87171', 8, 0.85);
      addSquadMembers(-1, null, sg.wx, sg.wz);
    }
  }

  // ===== Shootable Red Weapon Barrels / Supply Crates =====
  function spawnSupplyBarrel(laneIdx = null, forceReward = null) {
    if (barrels.length >= 2) return;
    const lane = laneIdx != null ? laneIdx : (movedOnce ? Math.floor(Math.random() * 3) : (Math.random() < 0.5 ? 0 : 2));
    let reward = forceReward;
    if (!reward) {
      const pool = [
        { type: 'squad', amount: 2, label: '👥 +2 队友', icon: '👥' },
        { type: 'squad', amount: 2, label: '👥 +2 队友', icon: '👥' },
        { type: 'grenade', label: '💥 榴弹齐射', icon: '💥' },
        { type: 'airstrike', label: '✈️ 空投轰炸', icon: '✈️' },
      ];
      if (hp < MAX_HP || squadShield < 70) {
        pool.push({ type: 'heal', label: '❤️ 回血+1', icon: '❤️' });
      }
      reward = pool[Math.floor(Math.random() * pool.length)];
    }

    // Crisp 18–55 HP range scaled fairly!
    const barrelHp = clamp(Math.round(18 + (wave - 1) * 6 + weaponLv * 1.4), 18, 55);
    barrels.push({
      lane,
      wx: LANE_CENTERS[lane],
      wz: 0.03,
      hp: barrelHp,
      maxHp: barrelHp,
      vz: 0.114,
      reward,
      hitFlash: 0,
      jiggle: 0,
    });
  }

  function triggerGrenadeBarrage(originWx, originWz) {
    // 5 explosive grenades booming across enemy clusters over 0.55s!
    for (let i = 0; i < 5; i++) {
      const targetEnemy = enemies.length > 0 ? enemies[Math.floor(Math.random() * enemies.length)] : null;
      const gx = targetEnemy ? clamp(targetEnemy.wx + rand(-0.08, 0.08), -0.85, 0.85) : clamp(originWx + rand(-0.55, 0.55), -0.82, 0.82);
      const gz = targetEnemy ? clamp(targetEnemy.wz, 0.14, 0.68) : clamp(originWz + rand(-0.18, 0.12), 0.15, 0.65);
      grenadeStrikes.push({
        wx: gx,
        wz: gz,
        delay: i * 0.10,
        dmg: 95 + weaponLv * 22,
      });
    }
    spawnFloatText(originWx, originWz - 0.06, '💥 榴弹齐射清屏！', '#fb923c', 16, 1.15);
  }

  // ==========================================================================
  // 8. Allied Air Support & 6G Orbital Strikes
  // ==========================================================================
  function triggerJetAirstrike(jetCount = 2, dmgPerBomb = 145, isMega = false) {
    sfxJetFlyby();
    const jets = [];
    const xs = jetCount === 3 ? [-0.62, 0, 0.62] : jetCount === 2 ? [-0.46, 0.46] : [0];
    xs.forEach((wx, idx) => {
      jets.push({
        wx,
        wz: 1.14 + idx * 0.08,
        vz: -1.42,
        bombCooldown: 0.07 + idx * 0.05,
      });
    });
    airstrikes.push({ jets, dmg: dmgPerBomb, isMega });
  }

  function triggerOrbitalLaser(wx, isMega = false) {
    sfxOrbitalBeam();
    addShake(isMega ? 10 : 6);
    orbitalBeams.push({
      wx: clamp(wx, -0.75, 0.75),
      life: isMega ? 1.05 : 0.74,
      maxLife: isMega ? 1.05 : 0.74,
      tickTimer: 0,
      isMega,
    });
  }

  function applySplashDamage(wx, wz, radius, dmg, color = '#fde047', isMega = false) {
    spawnShockwave(wx, wz, isMega ? 98 : 66, color, isMega ? 4.2 : 3.0);
    spawnParticles(wx, wz, '#fb923c', isMega ? 18 : 10, 1.25);
    spawnParticles(wx, wz, '#fde047', isMega ? 10 : 6, 0.95);
    addShake(isMega ? 7.5 : 4.2);

    const targets = [];
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (Math.hypot(e.wx - wx, (e.wz - wz) * 1.35) < radius) {
        targets.push(e);
      }
    }
    for (let t = 0; t < targets.length; t++) {
      const idx = enemies.indexOf(targets[t]);
      if (idx !== -1) damageEnemy(targets[t], idx, dmg, color);
    }
    if (boss && !boss.dead && Math.abs(boss.wz - wz) < 0.28) {
      damageBoss(dmg * 1.15, wx, wz);
    }
  }

  // ==========================================================================
  // 9. Alan's 72-Question Trivia MEGA-UPGRADE Gates (Zero Penalty on Wrong!)
  // ==========================================================================
  function pickDifficultyForMoment() {
    if (inBoss) {
      return Math.random() < 0.56 ? 'hard' : 'medium';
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

    const rawShort = Array.isArray(q.shortOpts) && q.shortOpts.length
      ? q.shortOpts
      : q.options.slice(0, q.idkIndex);

    const lanes = [null, null, null];
    let rightLane = 1;

    if (rawShort.length <= 2) {
      const order = Math.random() < 0.5 ? [0, 1] : [1, 0];
      lanes[0] = { label: rawShort[order[0]], origIdx: order[0], isIdk: false };
      lanes[1] = { label: rawShort[order[1]], origIdx: order[1], isIdk: false };
      lanes[2] = { label: '🎲 谁在乎', origIdx: q.idkIndex, isIdk: true };
      rightLane = lanes[0].origIdx === q.answer ? 0 : 1;
    } else {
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
      for (let i = 0; i < rawShort.length; i++) {
        if (i !== q.answer) wrongIndices.push(i);
      }
      for (let i = wrongIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
      }

      let wi = 0;
      for (let l = 0; l < 3; l++) {
        const oi = l === rightLane ? q.answer : wrongIndices[wi++];
        lanes[l] = { label: rawShort[oi] || q.options[oi], origIdx: oi, isIdk: false };
      }
    }

    // Keep Trivia Gate lanes clean: clear high-up shootable gates & gently nudge point-blank enemies back
    shootGates = shootGates.filter(sg => sg.wz > 0.44);
    for (let i = 0; i < enemies.length; i++) {
      if (enemies[i].wz > 0.52) {
        enemies[i].wz = Math.max(0.34, enemies[i].wz - 0.18);
      }
    }
    enemyBolts = [];
    if (boss && !boss.dead) {
      boss.beamTimer = Math.max(boss.beamTimer, 2.2);
      bossBeams = bossBeams.filter(bm => bm.state === 'fire');
    }
    if (upgradeBadge) {
      upgradeBadge.life = Math.min(upgradeBadge.life, 0.22);
    }

    activeGate = {
      z: TRIVIA_SPAWN_Z,
      vz: isBossGate ? 0.158 : 0.155,
      age: 0,
      q,
      lanes,
      rightLane,
      resolved: false,
      bossGate: isBossGate,
    };

    // V8: Crisp 1.35s Tactical Bullet-Time (0.42x) + faster gate vz → ~5.6–6.0s read window
    gateSprintMode = false;
    bulletTimeTimer = BULLET_TIME_DURATION;
    timeScale = BULLET_TIME_SCALE;
    setCabinetBulletTimeClass(true);

    syncGateControls(activeGate);
    syncMidQuizBanner(true);
    renderTopBanner(true);
    sfxBulletTimeStart();
  }

  function upgradeWeaponBy(steps, reasonLabel, bonusTroopers = 0) {
    const prevLv = weaponLv;
    const prevSpec = getWeaponSpec(prevLv);
    const targetLv = Math.min(10, weaponLv + steps);
    const overflow = (weaponLv + steps) - 10;
    weaponLv = targetLv;
    maxWeaponReached = Math.max(maxWeaponReached, weaponLv);
    const w = getWeaponSpec(weaponLv);

    if (bonusTroopers > 0) {
      const prevSq = squadCount;
      squadCount = Math.min(MAX_SQUAD, squadCount + bonusTroopers);
      maxSquadReached = Math.max(maxSquadReached, squadCount);
      if (squadCount > prevSq) {
        spawnFloatText(playerX, SQUAD_Z - 0.08, `👥 +${squadCount - prevSq} 增援队友!`, '#6ee7b7', 15, 1.1);
      }
    }

    triggerFlash(steps >= 2 ? 'rgba(250, 204, 21, 1)' : 'rgba(56, 189, 248, 1)', 0.38);
    addShake(steps >= 2 ? 9.5 : 6.5);
    spawnShockwave(playerX, SQUAD_Z, 110, '#fde047', 4.4);
    spawnParticles(playerX, SQUAD_Z, '#fde047', 20, 1.3);
    sfxUpgrade(steps >= 2);

    if (overflow > 0 || prevLv === 10) {
      if (hp < MAX_HP) hp = Math.min(MAX_HP, hp + 1);
      squadShield = MAX_SHIELD;
      overdriveTimer = Math.max(overdriveTimer, 6.0);
      triggerJetAirstrike(3, 210, true);
      triggerOrbitalLaser(playerX, true);
      showUpgradeBadge(
        `🛰️ 满阶超载 · 战机轨道总攻！`,
        `${reasonLabel || '火力溢出'} · 护盾回满 + 全屏总攻！`,
        'good',
        2.3
      );
    } else {
      const squadTxt = bonusTroopers > 0 ? ` · 👥+${bonusTroopers}队友` : '';
      const jumpTxt = steps >= 2 ? `🔥 高难跳升 +${targetLv - prevLv} 阶` : `⬆️ 进化 Lv.${w.lv}`;
      showUpgradeBadge(
        `${jumpTxt}：${w.icon} ${w.name}！`,
        `${reasonLabel || '火力全面升级'}${squadTxt}`,
        'good',
        2.2
      );
      if (w.hasJets && !prevSpec.hasJets) {
        triggerJetAirstrike(w.hasJets, 165, false);
      } else if (w.hasOrbital && !prevSpec.hasOrbital) {
        triggerOrbitalLaser(playerX, true);
      }
    }
    syncHud(bonusTroopers > 0);
  }

  // ===== Signature Question Easter Eggs (8 Iconic Verified Questions!) =====
  function triggerSignatureEgg(q) {
    const egg = getSignatureEggSafe(q);
    if (!egg || !egg.key) return false;

    const k = egg.key;
    if (k === 'bluecat') {
      // 8.7kg Giant Blue Cat Paw slams down from the sky, flattening all enemies!
      catPawSlam = { timer: 1.45, maxTimer: 1.45, impacted: false };
      showUpgradeBadge(
        '🐱 名场面彩蛋 · 8.7kg 蓝猫天降清屏！',
        '巨型蓝猫掌泰山压顶，全屏周一敌军瞬间压扁！',
        'good',
        2.5
      );
      return true;
    }

    if (k === 'drone') {
      // Runaway DJI Mini 5 Pro swoops across all 3 lanes carpet-bombing enemies!
      djiDroneStrike = {
        wx: -1.12,
        wz: 0.44,
        dir: 1,
        passesLeft: 2,
        bombCd: 0.06,
        timer: 2.35,
        maxTimer: 2.35,
      };
      sfxJetFlyby();
      showUpgradeBadge(
        '🛸 名场面彩蛋 · 泉州失联无人机前来轰炸！',
        '失联 DJI Mini 5 Pro 跨三道地毯式狂轰滥炸！',
        'good',
        2.5
      );
      return true;
    }

    if (k === 'cola') {
      // 5.5s 冰阔落无限狂暴连射 (2x fire rate + golden foam sparks!)
      colaFrenzyTimer = Math.max(colaFrenzyTimer, 5.5);
      overdriveTimer = Math.max(overdriveTimer, 5.5);
      triggerFlash('rgba(251, 191, 36, 1)', 0.34);
      spawnParticles(playerX, SQUAD_Z, '#fde047', 24, 1.35);
      showUpgradeBadge(
        '🥤 名场面彩蛋 · 冰阔落狂暴注入！',
        '5.5 秒 2× 无限连射狂暴 + 冒泡金色火舌！',
        'good',
        2.5
      );
      syncHud();
      return true;
    }

    if (k === 'neon') {
      // 5s 荧光舞霓虹暴击模式 (100% crit rainbow lasers!)
      neonCritTimer = Math.max(neonCritTimer, 5.0);
      triggerFlash('rgba(232, 121, 249, 1)', 0.32);
      spawnShockwave(playerX, SQUAD_Z, 120, '#e879f9', 4.0);
      showUpgradeBadge(
        '🪩 名场面彩蛋 · 大学荧光舞黑历史觉醒！',
        '5 秒全弹幕彩虹霓虹激光 · 100% 暴击输出！',
        'good',
        2.5
      );
      syncHud();
      return true;
    }

    if (k === 'yam') {
      // +1 ❤️ instant heal + full Frontline Shield!
      hp = Math.min(MAX_HP, hp + 1);
      squadShield = MAX_SHIELD;
      triggerFlash('rgba(251, 146, 60, 1)', 0.3);
      spawnShockwave(playerX, SQUAD_Z, 105, '#fb923c', 3.6);
      spawnParticles(playerX, SQUAD_Z, '#fb923c', 20, 1.2);
      spawnFloatText(playerX, SQUAD_Z - 0.1, '🍠 +1 ❤️ 满盾暖心回血！', '#fde047', 16, 1.3);
      showUpgradeBadge(
        '🍠 名场面彩蛋 · 热乎烤红薯满血回盾！',
        '+1 生命值 + 前线能量护盾瞬间回满！',
        'good',
        2.4
      );
      syncHud();
      return true;
    }

    // referee / wechat / linalg: heavy bonus artillery salvo + +2 bonus troopers!
    addSquadMembers(2, null, playerX, SQUAD_Z);
    for (let i = 0; i < 7; i++) {
      grenadeStrikes.push({
        wx: clamp(-0.75 + (i % 3) * 0.75 + rand(-0.1, 0.1), -0.84, 0.84),
        wz: clamp(0.18 + Math.floor(i / 3) * 0.17 + rand(-0.04, 0.04), 0.14, 0.64),
        delay: i * 0.08,
        dmg: 120 + weaponLv * 26,
      });
    }
    triggerJetAirstrike(2, 175, true);
    if (k === 'wechat') {
      wechatSlowTimer = Math.max(wechatSlowTimer, 3.4);
      showUpgradeBadge(
        '💬 名场面彩蛋 · 已读不回减速炮击 +2队友！',
        '重炮齐射覆盖全桥 + 敌军集体进入已读慢回！',
        'good',
        2.5
      );
    } else if (k === 'referee') {
      showUpgradeBadge(
        '🃏 名场面彩蛋 · 扑克裁判红牌炮击 +2队友！',
        '7 发重型炮弹洗地 + 增援 2 名小队成员！',
        'good',
        2.5
      );
    } else {
      showUpgradeBadge(
        '📐 名场面彩蛋 · 线代满分降维炮击 +2队友！',
        '矩阵级重炮齐射轰平全桥 + 增援 2 名队友！',
        'good',
        2.5
      );
    }
    return true;
  }

  function triggerOptionDRoulette(g) {
    if (!g || g.resolved) return;
    g.resolved = true;
    bulletTimeTimer = 0;
    gateSprintMode = false;
    setCabinetBulletTimeClass(false);
    syncGateControls(null);
    syncMidQuizBanner(true);

    roulettePaused = true;
    pointerActive = false;
    activePointerId = null;
    keys.left = false;
    keys.right = false;

    const sess = ensureSession();
    const isPhase2ShieldGate = !!(g.bossGate && boss && !boss.dead && boss.phase === 2 && boss.shieldHp > 0);
    const finishRoulette = (res) => {
      if (sess) sess.record(g.q, g.q.idkIndex, res);

      const kind = res && res.kind ? res.kind : 'neutral';
      if (kind === 'buff') {
        upgradeWeaponBy(1, '🎲 欧皇命运轮盘 · 战机清屏轰炸！', 3);
        if (isPhase2ShieldGate) {
          shatterBossShieldBySpecial(0.45, '🎲 欧皇空袭特攻一键破盾！');
        } else {
          triggerJetAirstrike(3, 200, true);
          if (inBoss && boss && !boss.dead) {
            const chunk = Math.round(boss.maxHp * 0.12);
            damageBoss(chunk, boss.wx, boss.wz);
            spawnFloatText(boss.wx, boss.wz - 0.05, `✈️ 空袭重创 -${chunk}!`, '#fde047', 16);
          }
        }
      } else if (kind === 'neutral') {
        shieldTimer = Math.max(shieldTimer, 4.0);
        squadShield = MAX_SHIELD;
        enemyBolts = [];
        if (isPhase2ShieldGate && boss) {
          boss.phase2GateResolved = true;
        }
        triggerFlash('rgba(56, 189, 248, 1)', 0.24);
        spawnShockwave(playerX, SQUAD_Z, 92, '#38bdf8', 3.5);
        showUpgradeBadge(
          '🛡️ 光学护盾满能穿门！',
          isPhase2ShieldGate ? '护盾回满 + Boss 拉会护盾已可手动集火强拆！' : '护盾回满 + 4秒无伤迷彩，继续爽刷！',
          'neutral',
          2.1
        );
        tone(520, 740, 0.18, 'sine', 0.06);
      } else {
        // Gentle, comedic Blue-Cat smoke screen ONLY — ZERO score, weapon, squad, or HP loss!
        if (isPhase2ShieldGate && boss) {
          boss.phase2GateResolved = true;
        }
        catSmokeTimer = 3.2;
        slowReloadTimer = 2.5;
        sfxGateGentleMiss();
        showUpgradeBadge(
          '🐱 8.7kg 蓝猫丢了颗烟雾弹！',
          isPhase2ShieldGate
            ? '不扣分不降级 · Boss 护盾已松动，集火手动拆盾！'
            : '视线微糊 + 装弹略慢 2.5 秒（不扣分、不降级、不掉兵！）',
          'soft',
          2.3
        );
      }

      activeGate = null;
      bulletTimeTimer = 0;
      gateSprintMode = false;
      timeScale = Math.max(timeScale, 0.48); // Snappy smooth ramp back to 1.0x (~0.15s)
      nextGateTimer = inBoss ? 7.5 : 5.6;
      roulettePaused = false;
      lastTs = performance.now();
      sfxBulletTimeResume();
      syncHud();
      syncMidQuizBanner(true);
      renderTopBanner(true);
    };

    if (window.LJQuizCore && typeof window.LJQuizCore.rollRoulette === 'function') {
      window.LJQuizCore.rollRoulette({
        gameEffects: {
          buff: {
            title: '空投满配 · 战机清屏 + 3名队友！',
            desc: '武器跳升 +1 阶、扩编 +3 队友，并召唤隐身战机编队清屏轰炸！',
          },
          neutral: {
            title: '光学护盾 · 满盾安全穿门！',
            desc: '小队前线护盾瞬间回满，并获得 4 秒光学防伤护盾！',
          },
          penalty: {
            title: '蓝猫烟雾弹 · 逗趣小插曲！',
            desc: '8.7kg 蓝猫路过放了 3 秒搞笑烟雾弹+装弹略慢（不扣分不降级！）',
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

    if (laneOpt && laneOpt.isIdk) {
      triggerOptionDRoulette(g);
      return;
    }

    g.resolved = true;
    const wasSlowMo = bulletTimeTimer > 0 || timeScale < 0.92;
    bulletTimeTimer = 0; // End bullet-time immediately; timeScale smoothly ramps to 1.0 over ~0.17s!
    gateSprintMode = false;
    syncGateControls(null);
    syncMidQuizBanner(true);
    if (wasSlowMo) sfxBulletTimeResume();

    const chosenWx = LANE_CENTERS[pickedLane];
    const isCorrect = laneOpt && laneOpt.origIdx === g.q.answer;
    const sess = ensureSession();
    if (sess) sess.record(g.q, laneOpt ? laneOpt.origIdx : -1);

    spawnParticles(chosenWx, getGateVisualZ(g), isCorrect ? '#4ade80' : '#93c5fd', 20, 1.25, 'shard');

    const isPhase2ShieldGate = !!(g.bossGate && boss && !boss.dead && boss.phase === 2 && boss.shieldHp > 0);

    if (isCorrect) {
      const isHard = g.q.difficulty === 'hard';
      const isMed = g.q.difficulty === 'medium';
      const lvGain = isHard ? 2 : 1;
      const squadBonus = isHard ? 4 : 3;

      squadShield = MAX_SHIELD; // Mega-gate recharges frontline shield!
      if (isHard && weaponLv >= 9 && hp < MAX_HP) {
        hp = Math.min(MAX_HP, hp + 1);
      }
      upgradeWeaponBy(
        lvGain,
        g.q.roast || `答对「${g.q.shortQ}」！`,
        squadBonus
      );

      // Phase 2 Boss Shield-Breaker Special Strike!
      if (isPhase2ShieldGate) {
        shatterBossShieldBySpecial(0.42, '✈️ 准点下班空袭 + 6G轨道炮一键破盾！');
      } else if (g.bossGate && boss && !boss.dead) {
        const pctDmg = isHard ? 0.16 : isMed ? 0.11 : 0.08;
        const strikeDmg = Math.round(boss.maxHp * pctDmg);
        damageBoss(strikeDmg, boss.wx, boss.wz);
        if (isHard) {
          triggerJetAirstrike(3, 190, true);
          triggerOrbitalLaser(boss.wx, true);
          spawnFloatText(boss.wx, boss.wz - 0.06, `🛰️ 轨道重炮齐射 -${strikeDmg}!`, '#fde047', 17);
        } else {
          triggerJetAirstrike(2, 160, isMed);
          spawnFloatText(boss.wx, boss.wz - 0.06, `✈️ 战机俯冲轰炸 -${strikeDmg}!`, '#38bdf8', 16);
        }
      } else if (isHard) {
        triggerJetAirstrike(2, 150, false);
      }

      // Trigger Signature Question Easter Egg (if one of the 8 iconic questions!)
      triggerSignatureEgg(g.q);
    } else {
      // STRICT ZERO PENALTY ON WRONG QUIZ ANSWER!
      // Zero score deduction · Zero weapon downgrade · Zero squad/HP loss · Zero punishment wave!
      sfxGateGentleMiss();
      if (isPhase2ShieldGate && boss) {
        boss.phase2GateResolved = true;
      }
      const rightLabel = (g.lanes[g.rightLane] && g.lanes[g.rightLane].label) || g.q.options[g.q.answer];
      showUpgradeBadge(
        `😅 差一点！正解：${rightLabel}`,
        isPhase2ShieldGate
          ? '零惩罚 · Boss 拉会护盾已开放强拆，全军集火躲激光！'
          : '不扣分不降级 · 武器仍停在当前阶，漏兵会压垮防线！',
        'soft',
        2.4
      );
      syncHud();
    }

    activeGate = null;
    nextGateTimer = inBoss ? 7.6 : 5.6;
    syncMidQuizBanner(true);
    renderTopBanner(true);
  }

  // ==========================================================================
  // 10. 3-Phase Mega Boss (Guaranteed Phase 2 Shield + Quiz Gate!) & End Modal
  // ==========================================================================
  function spawnBoss() {
    inBoss = true;
    wave = CAMPAIGN_WAVES + 1;
    shootGates = [];
    enemyBolts = [];
    for (let i = enemies.length - 1; i >= 0; i--) {
      spawnParticles(enemies[i].wx, enemies[i].wz, '#ef4444', 4, 0.75);
    }
    enemies = [];

    const maxHp = 24000;
    boss = {
      wx: 0,
      wz: -0.08,
      targetZ: 0.19,
      hp: maxHp,
      maxHp,
      phase: 1, // 1: 100->70%, 2: 70% Lock + 3800 Shield + Guaranteed Boss Quiz Gate, 3: <35% Final Sprint
      shieldHp: 0,
      shieldMaxHp: 3800,
      phase2GateTimer: 0,
      phase2GateSpawned: false,
      phase2GateResolved: false,
      phase3Announced: false,
      shieldPingCd: 0,
      hitFlash: 0,
      shieldFlash: 0,
      hoverPhase: 0,
      beamTimer: 3.4,
      summonTimer: 4.2,
      quipIndex: 0,
      quipTimer: 3.4,
      dead: false,
    };
    bossBeams = [];
    nextGateTimer = 8.4; // Phase 2 overrides with immediate 1.0s guaranteed Boss Quiz Gate!
    nextBarrelSpawn = 3.2;

    sfxBossSiren();
    addShake(12);
    triggerFlash('rgba(239, 68, 68, 1)', 0.36);
    showUpgradeBadge(
      '⏰ 周一上午九点 · 终极晨会航母 降临！',
      '躲避「全员拉会邀请」激光 · 集火冲破三阶段！',
      'boss',
      2.7
    );
    syncHud();
    renderTopBanner(true);
  }

  function enterBossPhase2() {
    if (!boss || boss.dead || boss.phase >= 2) return;
    boss.phase = 2;
    boss.hp = Math.ceil(boss.maxHp * 0.70);
    boss.shieldHp = boss.shieldMaxHp;
    boss.shieldFlash = 1;
    boss.phase2GateSpawned = false;
    boss.phase2GateResolved = false;
    boss.phase2GateTimer = 1.0; // Guaranteed Boss Trivia Gate within 1.0s (strictly < 1.2s)!

    // If an unresolved gate is ALREADY descending high up, promote it immediately!
    if (activeGate && !activeGate.resolved && activeGate.z < 0.56) {
      activeGate.bossGate = true;
      boss.phase2GateSpawned = true;
      syncMidQuizBanner(true);
    }

    sfxBossShieldUp();
    addShake(11);
    triggerFlash('rgba(192, 132, 252, 1)', 0.42);
    spawnShockwave(boss.wx, boss.wz, 145, '#c084fc', 4.6);
    spawnShockwave(boss.wx, boss.wz, 105, '#fde047', 3.4);
    spawnParticles(boss.wx, boss.wz, '#c084fc', 22, 1.3);

    showUpgradeBadge(
      '🛡️ Boss 发动【全员拉会护盾】！',
      '答对真相门呼叫特攻一键破盾！',
      'boss',
      2.8
    );
    syncHud();
    renderTopBanner(true);
  }

  function shatterBossShieldBySpecial(targetHpRatio = 0.42, bannerTitle = null) {
    if (!boss || boss.dead) return;
    boss.shieldHp = 0;
    boss.phase2GateResolved = true;
    boss.hitFlash = 1;
    squadShield = MAX_SHIELD;

    const targetHp = Math.round(boss.maxHp * targetHpRatio);
    const chunkDealt = Math.max(0, boss.hp - targetHp);
    boss.hp = Math.min(boss.hp, targetHp);

    sfxBossShieldBreak();
    addShake(14);
    triggerFlash('rgba(250, 204, 21, 1)', 0.52);
    spawnShockwave(boss.wx, boss.wz, 155, '#fde047', 5.0);
    spawnShockwave(boss.wx, boss.wz, 125, '#c084fc', 4.0);
    spawnParticles(boss.wx, boss.wz, '#c084fc', 28, 1.5, 'shard');
    spawnParticles(boss.wx, boss.wz, '#fde047', 24, 1.4);

    triggerJetAirstrike(3, 210, true);
    triggerOrbitalLaser(boss.wx, true);

    spawnFloatText(boss.wx, boss.wz - 0.06, `💥 特攻破盾 -${chunkDealt}！`, '#fde047', 17.5, 1.35);
    showUpgradeBadge(
      bannerTitle || '✈️ 准点下班特攻一键破盾！',
      '拉会护盾粉碎 · 航母重创至 42% · 前线护盾回满！',
      'good',
      2.5
    );
    syncHud();
    renderTopBanner(true);
  }

  function enterBossPhase3() {
    if (!boss || boss.dead || boss.phase >= 3) return;
    boss.phase = 3;
    boss.phase3Announced = true;
    boss.beamTimer = Math.min(boss.beamTimer, 1.8);

    sfxBossSiren();
    addShake(10);
    triggerFlash('rgba(250, 204, 21, 1)', 0.42);
    spawnShockwave(playerX, SQUAD_Z, 125, '#fde047', 4.2);
    spawnParticles(playerX, SQUAD_Z, '#fde047', 22, 1.35);

    showUpgradeBadge(
      '🔥 最后冲刺 · 距 18:00 打卡还剩最后一口气！',
      '小队启动【准点下班过载火力】(+25%射速 + 金色火舌)！',
      'good',
      2.8
    );
    syncHud();
    renderTopBanner(true);
  }

  function applyFrontlinePressure(amount, label = null, directHeart = false) {
    if (state !== 'playing') return;
    if (shieldTimer > 0) {
      shieldTimer = Math.max(0, shieldTimer - 0.8);
      frontShieldFlash = 1;
      spawnShockwave(playerX, SQUAD_Z, 72, '#38bdf8', 3.0);
      spawnFloatText(playerX, SQUAD_Z - 0.07, '🛡️ 光学护盾格挡！', '#7dd3fc', 14.5, 0.9);
      tone(760, 1180, 0.08, 'sine', 0.05);
      return;
    }

    if (directHeart) {
      if (invulnTimer > 0) return;
      invulnTimer = 0.75;
      hp = Math.max(0, hp - 1);
      sfxPlayerHurt();
      addShake(11);
      triggerFlash('rgba(239, 68, 68, 1)', 0.32);
      vignetteAlpha = Math.max(vignetteAlpha, 0.75);
      spawnParticles(playerX, SQUAD_Z, '#ef4444', 16, 1.15);
      spawnFloatText(playerX, SQUAD_Z - 0.07, label || '💥 母舰激光灼伤！-1 ❤️', '#fca5a5', 15.5, 1.15);
      syncHearts(true);
      if (hp <= 0) finishGame(false);
      return;
    }

    // Natural Horde-Swarm Frontline Shield Pressure:
    // Single enemy chips shield rather than unfairly nuking a full heart!
    shieldRegenDelay = 3.0;
    frontShieldFlash = 1.0;
    squadShield -= amount;
    sfxShieldImpact();
    addShake(3.2);

    if (squadShield > 0) {
      if (squadShield < 48) {
        spawnFloatText(playerX, SQUAD_Z - 0.07, `🛡️ 护盾 ${Math.ceil(squadShield)}%`, '#fbbf24', 13, 0.75);
      }
      return;
    }

    // Frontline Shield Cracked -> Lose 1 Heart + Repulse Pulse so wave pressure feels fair & clear!
    if (invulnTimer > 0) {
      squadShield = 18;
      return;
    }
    invulnTimer = 0.65;
    hp = Math.max(0, hp - 1);
    squadShield = hp > 0 ? MAX_SHIELD : 0;

    sfxPlayerHurt();
    addShake(11);
    triggerFlash('rgba(239, 68, 68, 1)', 0.34);
    vignetteAlpha = Math.max(vignetteAlpha, 0.8);
    spawnShockwave(playerX, SQUAD_Z, 118, '#ef4444', 4.0);
    spawnParticles(playerX, SQUAD_Z, '#ef4444', 18, 1.2);
    spawnParticles(playerX, SQUAD_Z, '#38bdf8', 10, 1.1, 'shard');
    spawnFloatText(playerX, SQUAD_Z - 0.08, label || '💥 敌潮冲破护盾！-1 ❤️', '#fca5a5', 16, 1.25);

    // Protective frontline shockwave shoves point-blank enemies slightly back
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.wz > SQUAD_Z - 0.16 && e.wz <= SQUAD_Z + 0.05) {
        e.wz = Math.max(0.46, e.wz - 0.12);
        damageEnemy(e, i, 24, '#fb923c');
      }
    }

    syncHearts(true);
    if (hp <= 0) finishGame(false);
  }

  function pulseLeakWarn(text, kind) {
    if (!leakWarnEl) return;
    leakWarnEl.hidden = false;
    leakWarnEl.textContent = text;
    leakWarnEl.classList.toggle('is-breach', kind === 'breach');
    leakWarnEl.classList.toggle('is-alert', kind !== 'breach');
    leakWarnEl.classList.remove('is-flash');
    void leakWarnEl.offsetWidth;
    leakWarnEl.classList.add('is-flash');
    if (leakWarnTimer) clearTimeout(leakWarnTimer);
    leakWarnTimer = setTimeout(() => {
      if (leakWarnEl) {
        leakWarnEl.hidden = true;
        leakWarnEl.classList.remove('is-flash', 'is-alert', 'is-breach');
      }
      leakWarnTimer = null;
      leakWarnBusy = false;
      pumpLeakWarnQueue();
    }, kind === 'breach' ? 1200 : 1500);
  }

  function pumpLeakWarnQueue() {
    if (leakWarnBusy || leakWarnQueue.length === 0) return;
    const next = leakWarnQueue.shift();
    leakWarnBusy = true;
    pulseLeakWarn(next.text, next.kind);
  }

  function enqueueLeakWarn(text, kind) {
    leakWarnQueue.push({ text, kind });
    if (leakWarnQueue.length > 4) leakWarnQueue.splice(0, leakWarnQueue.length - 4);
    pumpLeakWarnQueue();
  }

  function shakeBottomBar() {
    if (!controlsEl) return;
    controlsEl.classList.remove('is-leak-shake');
    void controlsEl.offsetWidth;
    controlsEl.classList.add('is-leak-shake');
    if (leakShakeTimer) clearTimeout(leakShakeTimer);
    leakShakeTimer = setTimeout(() => {
      controlsEl.classList.remove('is-leak-shake');
      leakShakeTimer = null;
    }, 540);
  }

  function flashLeakBreach() {
    if (!cabinetEl) return;
    cabinetEl.classList.remove('is-leak-breach');
    void cabinetEl.offsetWidth;
    cabinetEl.classList.add('is-leak-breach');
    if (leakBreachTimer) clearTimeout(leakBreachTimer);
    leakBreachTimer = setTimeout(() => {
      cabinetEl.classList.remove('is-leak-breach');
      leakBreachTimer = null;
    }, 420);
  }

  function applyLeakHeartLoss(label) {
    if (state !== 'playing') return;
    if (invulnTimer > 0) {
      pendingLeakHearts = Math.min(2, pendingLeakHearts + 1);
      return;
    }
    invulnTimer = 0.78;
    hp = Math.max(0, hp - 1);
    sfxPlayerHurt();
    addShake(12);
    triggerFlash('rgba(239, 68, 68, 1)', 0.38);
    vignetteAlpha = Math.max(vignetteAlpha, 0.84);
    flashLeakBreach();
    spawnParticles(playerX, SQUAD_Z, '#ef4444', 16, 1.2);
    spawnFloatText(playerX, SQUAD_Z - 0.08, label, '#fca5a5', 16, 1.2);
    syncHearts(true);
    if (hp <= 0) finishGame(false);
  }

  function flushPendingLeakHearts() {
    if (pendingLeakHearts <= 0 || invulnTimer > 0 || state !== 'playing') return;
    pendingLeakHearts -= 1;
    applyLeakHeartLoss('💥 防线突破 -1 ❤️！');
  }

  function handleEnemyLeak(e) {
    const leakZ = Math.min(e.wz, 1.06);
    spawnParticles(e.wx, leakZ, '#f97316', 10, 1.05);
    spawnParticles(e.wx, leakZ, '#ef4444', 8, 0.95);
    if (HEAVY_LEAK_TYPES[e.type]) {
      enqueueLeakWarn('💥 防线突破 -1 ❤️！', 'breach');
      shakeBottomBar();
      spawnFloatText(e.wx, 0.92, '💥 防线突破 -1 ❤️！', '#fecaca', 15.5, 1.15);
      applyLeakHeartLoss('💥 防线突破 -1 ❤️！');
      return;
    }
    regularLeakCount += 1;
    if (regularLeakCount < 2) {
      enqueueLeakWarn('⚠️ 防线告急 1/2！火力不足请清兵！', 'alert');
      shakeBottomBar();
      spawnFloatText(e.wx, 0.92, '⚠️ 防线告急 1/2！', '#fde047', 14.5, 1.05);
      tone(240, 180, 0.12, 'square', 0.04);
      syncHearts(true);
      return;
    }
    regularLeakCount = 0;
    enqueueLeakWarn('💥 防线突破 -1 ❤️！', 'breach');
    shakeBottomBar();
    spawnFloatText(e.wx, 0.92, '💥 漏兵扣血 -1 ❤️！', '#fecaca', 15.5, 1.15);
    applyLeakHeartLoss('💥 漏兵扣血 -1 ❤️！');
  }

  function damageEnemy(e, idx, dmg, color, showNum = false) {
    if (!e) return;
    // Once an enemy has broken past the squad line, it is a leak — finish it at wz >= 1.02.
    if (e.wz > SQUAD_Z + 0.05) return;
    let realDmg = dmg;
    const isNeonCrit = neonCritTimer > 0;
    if (isNeonCrit) {
      realDmg *= 1.75;
    }
    if (e.type === 'shield') {
      e.shieldFlash = 1;
      sfxShieldPing();
      if (selectedRoute === 'tank') {
        realDmg *= 1.45; // Tank route AP bonus melts 改了八版的 PPT!
      } else if (weaponLv <= 3) {
        realDmg *= 0.72;
      }
    } else if (selectedRoute === 'tank' && (e.type === 'brute' || e.type === 'apc')) {
      realDmg *= 1.15;
    }
    e.hp -= realDmg;
    e.hitFlash = 1;
    if (showNum || isNeonCrit || (Math.random() < 0.16 && floatTexts.length < 18)) {
      const txt = isNeonCrit && Math.random() < 0.35
        ? `暴击-${Math.max(1, Math.round(realDmg))}`
        : `-${Math.max(1, Math.round(realDmg))}`;
      spawnFloatText(e.wx, e.wz - 0.03, txt, isNeonCrit ? '#f0abfc' : (color || '#fde047'), showNum || isNeonCrit ? 13 : 11.5, 0.6);
    }
    if (e.hp <= 0) {
      killEnemy(e, idx);
    }
  }

  function killEnemy(e, idx) {
    kills++;
    comboKills++;
    comboTimer = 1.65;

    const heavy = e.type === 'brute' || e.type === 'apc' || e.type === 'shield';
    sfxEnemyPop(heavy);
    spawnParticles(e.wx, e.wz, heavy ? '#f97316' : '#38bdf8', heavy ? 14 : 6, heavy ? 1.25 : 0.95);
    if (heavy || Math.random() < 0.52) {
      spawnSkullPop(e.wx, e.wz, heavy);
    }
    if (heavy) {
      spawnShockwave(e.wx, e.wz, 54, '#fb923c', 2.8);
      spawnFloatText(e.wx, e.wz - 0.04, `${ENEMY_TYPES[e.type].name} 击毁!`, '#4ade80', 13, 0.85);
    }

    // Gratifying Multi-Kill Mow-Down Milestones!
    const milestones = [12, 25, 45, 70, 100, 140, 200];
    for (let m = 0; m < milestones.length; m++) {
      if (comboKills === milestones[m] && lastComboMilestone < milestones[m]) {
        lastComboMilestone = milestones[m];
        spawnFloatText(0, 0.44, `🔥 ${comboKills}连割草清屏！`, '#fde047', 16.5, 1.1);
        break;
      }
    }

    enemies.splice(idx, 1);
  }

  function damageBoss(dmg, hitWx, hitWz) {
    if (!boss || boss.dead) return;
    let realDmg = dmg * (neonCritTimer > 0 ? 1.55 : 1);
    if (boss.wz < boss.targetZ - 0.02) {
      realDmg *= 0.35; // Brief entry armor while carrier descends into view
    }

    // Phase 2 Invincible Meeting Shield (HP strictly locked at 70% while shield holds!)
    if (boss.phase === 2 && boss.shieldHp > 0) {
      boss.shieldFlash = 1;
      if (Math.random() < 0.25) {
        spawnParticles(hitWx, hitWz, '#e879f9', 3, 0.9);
      }
      if (!boss.phase2GateResolved) {
        // Shield is locked invincible until the guaranteed Boss Trivia Gate arrives & resolves!
        if (boss.shieldPingCd <= 0) {
          boss.shieldPingCd = 0.75;
          sfxShieldPing();
          spawnFloatText(boss.wx, boss.wz - 0.04, '🛡️ 全员拉会护盾·待真相门破盾', '#e879f9', 12, 0.75);
        }
        return;
      }
      // Player missed the gate (zero penalty!) -> chew through 3800 shield HP manually!
      boss.shieldHp = Math.max(0, boss.shieldHp - realDmg);
      if (boss.shieldHp <= 0) {
        sfxBossShieldBreak();
        addShake(11);
        triggerFlash('rgba(192, 132, 252, 1)', 0.4);
        spawnShockwave(boss.wx, boss.wz, 140, '#c084fc', 4.4);
        spawnParticles(boss.wx, boss.wz, '#c084fc', 24, 1.4, 'shard');
        showUpgradeBadge(
          '💥 全军火力硬核破盾！',
          '【全员拉会护盾】已被击碎，继续集火航母本体！',
          'good',
          2.2
        );
        syncHud();
        renderTopBanner(true);
      }
      return;
    }

    boss.hp -= realDmg;
    boss.hitFlash = 1;
    if (Math.random() < 0.22) {
      spawnParticles(hitWx, hitWz, '#fde047', 3, 0.85);
    }

    // Phase 1 -> Phase 2 Hard 70% Lock (Eliminates boss-melting bug!)
    if (boss.phase === 1 && boss.hp <= boss.maxHp * 0.70) {
      enterBossPhase2();
      return;
    }

    // Phase 2 -> Phase 3 Final Sprint (< 35% HP)
    if (boss.phase < 3 && boss.shieldHp <= 0 && boss.hp <= boss.maxHp * 0.35 && boss.hp > 0) {
      enterBossPhase3();
    }

    if (boss.hp <= 0 && !boss.dead) {
      killBoss();
    }
  }

  function killBoss() {
    boss.dead = true;
    boss.hp = 0;
    boss.shieldHp = 0;
    victoryDelay = 1.55;
    kills += 35;
    enemies = [];
    enemyBolts = [];
    bossBeams = [];
    shootGates = [];
    activeGate = null;
    bulletTimeTimer = 0;
    gateSprintMode = false;
    setCabinetBulletTimeClass(false);
    syncGateControls(null);
    syncMidQuizBanner(true);

    sfxBarrelBreak();
    addShake(16);
    triggerFlash('rgba(254, 240, 138, 1)', 0.68);
    spawnShockwave(boss.wx, boss.wz, 160, '#fde047', 5);
    spawnShockwave(boss.wx - 0.25, boss.wz + 0.04, 110, '#f97316', 4);
    spawnShockwave(boss.wx + 0.25, boss.wz + 0.04, 110, '#38bdf8', 4);
    spawnParticles(boss.wx, boss.wz, '#fde047', 36, 1.75);
    spawnParticles(boss.wx, boss.wz, '#fb7185', 26, 1.55);

    showUpgradeBadge(
      '🎆 终极晨会航母 彻底解体 · 18:00 准点打卡！',
      '全军欢呼！打完这波就下班，周一早会炸回周末！',
      'good',
      2.6
    );
    renderTopBanner(true);
  }

  function showQuickReplayOverlay(isWin) {
    const wPeak = getWeaponSpec(maxWeaponReached);
    const route = getRouteCfg();
    postCard.innerHTML = `
      <span class="br-kicker">${isWin ? 'VICTORY · 18:00 准点下班' : 'DEFEAT · 被周一淹没'}</span>
      <h2>${isWin ? '🎆 晨会航母炸碎 · 准点下班！' : '💥 被周一淹没！防线失守'}</h2>
      <p class="br-sub">${route.icon} ${escapeHtml(route.short)} · 巅峰 <strong>👥 ${maxSquadReached}人</strong> · <strong>Lv.${maxWeaponReached} ${escapeHtml(wPeak.icon + ' ' + wPeak.shortName)}</strong> · 击溃 <strong>${kills}</strong> 敌军</p>
      <button type="button" class="br-fire-btn" id="br-post-retry">🚀 再来一局</button>
      <button type="button" class="br-ghost-btn" id="br-post-route-btn">🧭 切换开局路线</button>
      <button type="button" class="br-ghost-btn" id="br-post-card-btn">📄 重看撕纸战绩卡</button>
    `;
    postOverlay.hidden = false;
    postCard.querySelector('#br-post-retry')?.addEventListener('click', resetToPlaying);
    postCard.querySelector('#br-post-route-btn')?.addEventListener('click', () => {
      postOverlay.hidden = true;
      startOverlay.hidden = false;
      state = 'idle';
      seedIdleBackdrop();
      syncHud();
    });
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
    const wPeak = getWeaponSpec(maxWeaponReached);
    const route = getRouteCfg();

    const outcomeLine = isWin
      ? (maxWeaponReached >= 8
        ? `你以【${route.name}】率领 ${maxSquadReached} 人王牌小队开着 ${wPeak.icon} ${wPeak.name} 击溃终极晨会航母，18:00 准点下班！`
        : `你以【${route.name}】率领 ${maxSquadReached} 人小队凭借 Lv.${maxWeaponReached} ${wPeak.name} 硬刚炸穿晨会航母，成功下班！`)
      : (inBoss
        ? `倒在「周一上午九点 · 终极晨会航母」炮火前——下局试试换路线扩编到 15+ 人，答对破盾真相门一键拆盾复仇！`
        : `「未读消息 99+」冲破防线把你淹没——下局认真答对真相门升阶武器，扩编小队清掉漏兵！`);

    // Score strictly additive — wrong quiz answers NEVER deduct score!
    const totalScore = kills * 10 + maxWeaponReached * 120 + maxSquadReached * 30 + (isWin ? 600 : 0);

    if (window.LJQuizCore && typeof window.LJQuizCore.showResultModal === 'function') {
      window.LJQuizCore.showResultModal({
        gameId: 'bridge-rush',
        stampKey: 'bridge-rush',
        gameName: '🚀 打完这波就下班',
        session: sess,
        score: totalScore,
        recordBucket: saveToRecords ? 'bridge-rush' : null,
        recordBucketLabel: '打完这波就下班',
        recordTag: isWin ? `准点下班 ${route.icon}Lv.${maxWeaponReached}` : `惜败 ${route.icon}Lv.${maxWeaponReached}`,
        outcomeLine,
        extraMetrics: [
          { label: '流派/巅峰', value: `${route.icon}👥${maxSquadReached}·Lv.${maxWeaponReached}` },
          { label: '清剿待办', value: `${kills} 个` },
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
    activeGate = null;
    bulletTimeTimer = 0;
    gateSprintMode = false;
    timeScale = 1.0;
    pendingLeakHearts = 0;
    setCabinetBulletTimeClass(false);
    syncGateControls(null);
    syncMidQuizBanner(true);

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
    movedOnce = false;
    hp = MAX_HP;
    squadShield = MAX_SHIELD;
    shieldRegenDelay = 0;
    frontShieldFlash = 0;
    invulnTimer = 0;
    regularLeakCount = 0;
    pendingLeakHearts = 0;
    leakWarnQueue = [];
    leakWarnBusy = false;
    if (leakWarnTimer) {
      clearTimeout(leakWarnTimer);
      leakWarnTimer = null;
    }
    if (leakWarnEl) {
      leakWarnEl.hidden = true;
      leakWarnEl.classList.remove('is-flash', 'is-alert', 'is-breach');
    }
    if (controlsEl) controlsEl.classList.remove('is-leak-shake');
    if (cabinetEl) cabinetEl.classList.remove('is-leak-breach');
    shieldTimer = 0;
    const initSquad = getStartSquadForRoute();
    squadCount = initSquad;
    maxSquadReached = initSquad;
    fireRateBonus = 0;
    weaponLv = 1;
    maxWeaponReached = 1;
    overdriveTimer = 0;
    colaFrenzyTimer = 0;
    neonCritTimer = 0;
    wechatSlowTimer = 0;
    slowReloadTimer = 0;
    catSmokeTimer = 0;
    catPawSlam = null;
    djiDroneStrike = null;
    recoilAmt = 0;
    heavyRecoilAmt = 0;
    trooperFireCd = 0.06;
    heavyFireCd = 0.18;
    wingmanFireCd = 0.45;
    trooperSalvoToggle = 0;
    apacheCooldown = 0.8;
    jetAutoCooldown = 2.4;
    orbitalCooldown = 3.0;

    bossProgress = 0;
    wave = 1;
    inBoss = false;
    dividerFade = 1;
    nextEnemySpawn = 1.15;
    nextBarrelSpawn = 3.4;
    nextShootGateSpawn = 5.2;
    nextGateTimer = 6.2;
    gatesSpawned = 0;
    lastRightLane = -1;
    sameRightLaneStreak = 0;
    kills = 0;
    comboKills = 0;
    comboTimer = 0;
    lastComboMilestone = 0;
    lastEndOutcome = null;

    vignetteAlpha = 0;
    prevRenderedHp = MAX_HP;
    prevRenderedSquad = initSquad;

    bullets = [];
    enemyBolts = [];
    enemies = [];
    barrels = [];
    shootGates = [];
    grenadeStrikes = [];
    activeGate = null;
    bulletTimeTimer = 0;
    gateSprintMode = false;
    timeScale = 1.0;
    midQuizMode = '';
    lastBtLabel = '';
    lastMidQuizBottomY = 0;
    setCabinetBulletTimeClass(false);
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

    // Instant Last-War Dopamine Opener: 6-zombie center pack + immediate shootable blue gates on Left/Right!
    spawnSwarmCluster(1, 6, 0.07, 'zombie', 0.88);
    spawnShootableGateSet(true);

    syncGateControls(null);
    syncMidQuizBanner(true);
    syncLaneButtons(true);
    syncHud(true);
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
    setCabinetBulletTimeClass(!userPaused && timeScale < 0.96);
    syncMidQuizBanner(true);
    syncHud();
  }

  // ==========================================================================
  // 12. Combined-Arms Squad Firing & Simulation Update
  // ==========================================================================
  function getActiveSquadSlots() {
    const w = getWeaponSpec(weaponLv);
    const base = w.hasVehicle ? ESCORT_SLOTS : INFANTRY_SLOTS;
    const count = clamp(squadCount, 1, MAX_SQUAD);
    return base.slice(0, count);
  }

  function fireTrooperVolley() {
    const w = getWeaponSpec(weaponLv);
    const isP3Overload = !!(boss && !boss.dead && boss.phase === 3);
    const odMult = (overdriveTimer > 0 ? 1.25 : 1) * (isP3Overload ? 1.12 : 1);
    const slots = getActiveSquadSlots();
    const total = slots.length;

    // Cap spawned bullets per salvo while preserving 100% linear DPS scaling with squadCount!
    const maxFiring = Math.min(total, w.trooperShots > 1 ? 7 : 11);
    const dmgScale = (total / maxFiring) * odMult;
    const bulletDmg = w.trooperDmg * dmgScale;
    const gateDmg = (total / maxFiring) * 1.05;
    const barrelDmg = Math.max(1.2, (total / maxFiring) * 1.65 * (1 + weaponLv * 0.14));

    recoilAmt = 1;
    trooperSalvoToggle = (trooperSalvoToggle + 1) % 2;

    for (let k = 0; k < maxFiring; k++) {
      if (bullets.length >= MAX_BULLETS) break;
      const slotIdx = maxFiring === total
        ? k
        : Math.min(total - 1, Math.floor((k * total) / maxFiring + trooperSalvoToggle * 0.5) % total);
      const sl = slots[slotIdx];
      const wx = clamp(playerX + sl.dx, -0.90, 0.90);
      const wz = SQUAD_Z + sl.dz - 0.042;

      const shots = w.trooperShots || 1;
      for (let s = 0; s < shots; s++) {
        if (bullets.length >= MAX_BULLETS) break;
        const spreadFrac = shots === 1 ? rand(-0.55, 0.55) : (s === 0 ? -0.65 : 0.65);
        const isNeon = neonCritTimer > 0;
        const isCola = colaFrenzyTimer > 0;
        bullets.push({
          wx,
          wz,
          vx: spreadFrac * w.spread,
          vz: -w.speed,
          dmg: bulletDmg,
          barrelDmg,
          gateDmg,
          style: isNeon ? 'neon_laser' : w.style,
          color: isNeon ? `hsl(${Math.round((time * 360 + k * 42) % 360)}, 95%, 64%)` : (isCola || isP3Overload || overdriveTimer > 0) ? '#fde047' : w.color,
          glow: w.glow,
          splash: 0,
          homing: false,
          pierce: 1,
          hitSet: null,
        });
      }
    }

    sfxShoot(weaponLv <= 3 ? weaponLv : 2);
  }

  function fireHeavyPlatformWeapon() {
    const w = getWeaponSpec(weaponLv);
    if (!w.heavyDmg) return;

    const isP3Overload = !!(boss && !boss.dead && boss.phase === 3);
    const odMult = (overdriveTimer > 0 ? 1.28 : 1) * (isP3Overload ? 1.12 : 1);
    const shots = w.heavyShots || 1;
    heavyRecoilAmt = 1;

    for (let k = 0; k < shots; k++) {
      if (bullets.length >= MAX_BULLETS) break;
      const frac = shots === 1 ? 0 : (k / (shots - 1) - 0.5) * 2;
      const ox = shots === 2 ? frac * 0.055 : frac * 0.04;
      const isNeon = neonCritTimer > 0;
      bullets.push({
        wx: clamp(playerX + ox, -0.90, 0.90),
        wz: SQUAD_Z - 0.062,
        vx: frac * (shots >= 5 ? 0.24 : 0.045),
        vz: -(w.heavyStyle === 'rocket' ? 1.85 : w.heavyStyle === 'mlrs' ? 2.0 : 2.3),
        dmg: w.heavyDmg * odMult,
        barrelDmg: Math.max(4, w.heavyDmg * 0.12),
        gateDmg: shots >= 5 ? 1.1 : 2.5,
        style: isNeon ? 'neon_laser' : (w.heavyStyle || 'tank_shell'),
        color: isNeon ? `hsl(${Math.round((time * 420 + k * 60) % 360)}, 95%, 64%)` : (colaFrenzyTimer > 0 || isP3Overload || overdriveTimer > 0) ? '#fde047' : w.color,
        glow: w.glow,
        splash: w.heavySplash || 0,
        homing: !!w.heavyHoming,
        pierce: w.heavyPierce || 1,
        hitSet: null,
      });
    }

    sfxShoot(weaponLv);
  }

  function fireWingmanDroneVolley(count = 1) {
    const isNeon = neonCritTimer > 0;
    for (let d = 0; d < count; d++) {
      if (bullets.length >= MAX_BULLETS) break;
      const ang = time * 3.1 + d * Math.PI;
      const wx = clamp(playerX + Math.cos(ang) * 0.29, -0.88, 0.88);
      const wz = SQUAD_Z - 0.11 + Math.sin(ang) * 0.032;
      bullets.push({
        wx,
        wz: wz - 0.02,
        vx: rand(-0.08, 0.08),
        vz: -2.18,
        dmg: (18 + weaponLv * 5.2) * (overdriveTimer > 0 ? 1.2 : 1),
        barrelDmg: 3.2,
        gateDmg: 1.0,
        style: isNeon ? 'neon_laser' : 'wingman_bolt',
        color: isNeon ? `hsl(${Math.round((time * 360 + d * 140) % 360)}, 95%, 65%)` : '#38bdf8',
        glow: '#e0f2fe',
        splash: 0.14,
        homing: true,
        crossLaneHoming: true,
        pierce: 1,
        hitSet: null,
      });
    }
    tone(740, 1180, 0.042, 'sine', 0.022);
  }

  function fireTwinApacheMissiles(apacheCount = 2) {
    const positions = [];
    const leftX = clamp(playerX - 0.30 + Math.sin(time * 2.1) * 0.09, -0.88, 0.88);
    const rightX = clamp(playerX + 0.30 + Math.cos(time * 2.1) * 0.09, -0.88, 0.88);
    if (apacheCount >= 2) {
      positions.push(leftX, rightX);
    } else {
      positions.push(clamp(playerX + Math.sin(time * 2.1) * 0.24, -0.86, 0.86));
    }
    const heliZ = SQUAD_Z - 0.145;
    positions.forEach(hx => {
      if (bullets.length >= MAX_BULLETS) return;
      bullets.push({
        wx: hx,
        wz: heliZ - 0.02,
        vx: rand(-0.08, 0.08),
        vz: -2.05,
        dmg: 56 * (overdriveTimer > 0 ? 1.25 : 1),
        barrelDmg: 6.5,
        gateDmg: 1.5,
        style: neonCritTimer > 0 ? 'neon_laser' : 'heli_missile',
        color: neonCritTimer > 0 ? '#f0abfc' : '#38bdf8',
        glow: '#e0f2fe',
        splash: 0.25,
        homing: true,
        pierce: 1,
        hitSet: null,
      });
    });
    tone(420, 145, 0.075, 'sawtooth', 0.03);
  }

  function update(dt) {
    if (userPaused || roulettePaused) return;
    uiTime += dt;

    // V8: Tactical Bullet-Time clock (runs on real dt, smoothly ramps back to 1.0x over ~0.17s)
    if (state === 'playing' && activeGate && !activeGate.resolved && bulletTimeTimer > 0 && !gateSprintMode) {
      bulletTimeTimer = Math.max(0, bulletTimeTimer - dt);
      timeScale = BULLET_TIME_SCALE;
      if (bulletTimeTimer === 0) {
        sfxBulletTimeResume();
      }
    } else {
      if (bulletTimeTimer > 0) bulletTimeTimer = 0;
      if (timeScale < 1.0) {
        timeScale = Math.min(1.0, timeScale + dt * BULLET_TIME_RAMP_RATE);
      }
    }

    const simDt = state === 'playing' ? dt * timeScale : dt;
    setCabinetBulletTimeClass(state === 'playing' && timeScale < 0.96);

    time += simDt;
    scrollOffset = (scrollOffset + simDt * (state === 'defeat' ? 0.06 : 0.96)) % 1;

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      e.y -= e.vy * simDt;
      if (e.y < -0.05) {
        e.y = 1.06;
        e.edgeJitter = rand(0.015, 0.11);
      }
    }

    if (shakeMag > 0.1) shakeMag *= Math.pow(0.0015, dt);
    else shakeMag = 0;

    if (flashAlpha > 0.005) flashAlpha = Math.max(0, flashAlpha - dt * 1.45);
    if (vignetteAlpha > 0.005) vignetteAlpha = Math.max(0, vignetteAlpha - dt * 1.15);
    if (frontShieldFlash > 0) frontShieldFlash = Math.max(0, frontShieldFlash - dt * 4.5);

    if (upgradeBadge) {
      upgradeBadge.life -= dt;
      if (upgradeBadge.life <= 0) upgradeBadge = null;
    }

    // Idle scenic attract showcase
    if (state === 'idle') {
      playerX = Math.sin(time * 0.78) * 0.52;
      recoilAmt = Math.max(0, recoilAmt - dt * 7);
      syncLaneButtons();
      trooperFireCd -= dt;
      if (trooperFireCd <= 0) {
        trooperFireCd = 0.26;
        recoilAmt = 1;
        const previewSlots = INFANTRY_SLOTS.slice(0, 6);
        for (let k = 0; k < previewSlots.length; k++) {
          bullets.push({
            wx: clamp(playerX + previewSlots[k].dx, -0.9, 0.9),
            wz: SQUAD_Z + previewSlots[k].dz - 0.04,
            vx: 0,
            vz: -1.95,
            dmg: 1,
            barrelDmg: 0,
            gateDmg: 0,
            style: 'pulse',
            color: '#38bdf8',
            glow: '#fde047',
            splash: 0,
            homing: false,
            pierce: 1,
            hitSet: null,
          });
        }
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
      targetX = clamp(targetX + keyDir * 2.2 * dt, -0.76, 0.76);
      movedOnce = true;
    }
    const prevX = playerX;
    playerX += (targetX - playerX) * Math.min(1, dt * 20);
    playerX = clamp(playerX, -0.76, 0.76);
    playerVelX = (playerX - prevX) / dt;
    recoilAmt = Math.max(0, recoilAmt - dt * 8.5);
    heavyRecoilAmt = Math.max(0, heavyRecoilAmt - dt * 7.5);
    syncLaneButtons();

    // Timers & Frontline Shield Regen (paused/slowed proportionally during Bullet-Time!)
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - simDt);
    flushPendingLeakHearts();
    if (state !== 'playing') return;
    if (shieldTimer > 0) shieldTimer = Math.max(0, shieldTimer - simDt);
    if (catSmokeTimer > 0) catSmokeTimer = Math.max(0, catSmokeTimer - simDt);
    if (wechatSlowTimer > 0) wechatSlowTimer = Math.max(0, wechatSlowTimer - simDt);
    if (colaFrenzyTimer > 0) {
      colaFrenzyTimer = Math.max(0, colaFrenzyTimer - simDt);
      if (Math.random() < 0.48 * timeScale) {
        spawnParticles(playerX + rand(-0.26, 0.26), SQUAD_Z + rand(-0.04, 0.04), '#fde047', 1, 0.55);
      }
      if (colaFrenzyTimer === 0) syncHud();
    }
    if (neonCritTimer > 0) {
      neonCritTimer = Math.max(0, neonCritTimer - simDt);
      if (neonCritTimer === 0) syncHud();
    }
    if (overdriveTimer > 0) {
      overdriveTimer = Math.max(0, overdriveTimer - simDt);
      if (overdriveTimer === 0) syncHud();
    }
    if (slowReloadTimer > 0) {
      slowReloadTimer = Math.max(0, slowReloadTimer - simDt);
      if (slowReloadTimer === 0) syncHud();
    }
    if (comboTimer > 0) {
      comboTimer -= simDt;
      if (comboTimer <= 0) {
        comboKills = 0;
        lastComboMilestone = 0;
      }
    }
    if (shieldRegenDelay > 0) {
      shieldRegenDelay = Math.max(0, shieldRegenDelay - simDt);
    } else if (squadShield < MAX_SHIELD && hp > 0) {
      squadShield = Math.min(MAX_SHIELD, squadShield + 12 * simDt);
    }

    // Update Signature Easter Egg Spectacles (8.7kg Cat Paw Slam & Runaway DJI Drone)
    if (catPawSlam) {
      catPawSlam.timer -= simDt;
      const elapsed = catPawSlam.maxTimer - catPawSlam.timer;
      if (!catPawSlam.impacted && elapsed >= 0.26) {
        catPawSlam.impacted = true;
        sfxCatPawSlam();
        addShake(15);
        triggerFlash('rgba(148, 163, 184, 0.9)', 0.46);
        spawnShockwave(0, 0.46, 175, '#f9a8d4', 5.0);
        spawnShockwave(0, 0.46, 130, '#94a3b8', 3.8);
        spawnParticles(0, 0.46, '#f9a8d4', 22, 1.5);
        spawnParticles(0, 0.46, '#cbd5e1', 20, 1.4);
        // Flatten ALL enemies on screen!
        for (let k = enemies.length - 1; k >= 0; k--) {
          damageEnemy(enemies[k], k, 9999, '#f9a8d4');
        }
        enemyBolts = [];
        if (boss && !boss.dead) {
          damageBoss(1450, boss.wx, boss.wz);
        }
        spawnFloatText(0, 0.42, '🐾 8.7kg 泰山压顶清屏！', '#fbcfe8', 18, 1.3);
      }
      if (catPawSlam.timer <= 0) catPawSlam = null;
    }

    if (djiDroneStrike) {
      djiDroneStrike.timer -= simDt;
      djiDroneStrike.wx += djiDroneStrike.dir * 2.45 * simDt;
      djiDroneStrike.wz = 0.40 + Math.sin(time * 7.5) * 0.14;
      djiDroneStrike.bombCd -= simDt;
      if (djiDroneStrike.bombCd <= 0 && djiDroneStrike.wx > -0.92 && djiDroneStrike.wx < 0.92) {
        djiDroneStrike.bombCd = 0.14;
        applySplashDamage(djiDroneStrike.wx, djiDroneStrike.wz, 0.36, 140 + weaponLv * 24, '#38bdf8', false);
      }
      if (djiDroneStrike.dir > 0 && djiDroneStrike.wx > 1.12) {
        djiDroneStrike.passesLeft--;
        djiDroneStrike.dir = -1;
        djiDroneStrike.wz = 0.28;
      } else if (djiDroneStrike.dir < 0 && djiDroneStrike.wx < -1.12) {
        djiDroneStrike.passesLeft--;
        djiDroneStrike.dir = 1;
        djiDroneStrike.wz = 0.50;
      }
      if (djiDroneStrike.timer <= 0 || djiDroneStrike.passesLeft <= 0) {
        djiDroneStrike = null;
      }
    }

    // 2. Allied Squad Firing (~0.45x cadence during Bullet-Time for cool slow-mo tracer feel!)
    const curWep = getWeaponSpec(weaponLv);
    const isBossP3Overload = !!(boss && !boss.dead && boss.phase === 3);
    const rateMult = (1 + fireRateBonus)
      * (colaFrenzyTimer > 0 ? 2.0 : (overdriveTimer > 0 ? 1.38 : 1))
      * (isBossP3Overload ? 1.25 : 1)
      * (slowReloadTimer > 0 ? 0.86 : 1);
    const fireScale = timeScale < 0.999
      ? 0.45 + ((timeScale - BULLET_TIME_SCALE) / (1 - BULLET_TIME_SCALE)) * 0.55
      : 1.0;
    const fireDt = dt * fireScale;

    trooperFireCd -= fireDt;
    if (trooperFireCd <= 0) {
      fireTrooperVolley();
      trooperFireCd = 1 / (curWep.trooperRate * rateMult);
    }

    if (curWep.heavyDmg) {
      heavyFireCd -= fireDt;
      if (heavyFireCd <= 0) {
        fireHeavyPlatformWeapon();
        heavyFireCd = 1 / (curWep.heavyRate * rateMult);
      }
    }

    if (curWep.hasWingman) {
      wingmanFireCd -= fireDt;
      if (wingmanFireCd <= 0) {
        wingmanFireCd = Math.max(0.28, 0.68 / rateMult);
        fireWingmanDroneVolley(curWep.hasWingman);
      }
    }

    if (curWep.hasApache) {
      apacheCooldown -= fireDt;
      if (apacheCooldown <= 0) {
        apacheCooldown = (overdriveTimer > 0 || isBossP3Overload) ? 0.66 : 0.86;
        fireTwinApacheMissiles(curWep.hasApache);
      }
    }

    if (curWep.hasJets) {
      jetAutoCooldown -= fireDt;
      if (jetAutoCooldown <= 0) {
        jetAutoCooldown = curWep.hasJets >= 3 ? 2.45 : 2.9;
        triggerJetAirstrike(curWep.hasJets, weaponLv >= 10 ? 185 : 142, weaponLv >= 10);
      }
    }

    if (curWep.hasOrbital) {
      orbitalCooldown -= fireDt;
      if (orbitalCooldown <= 0) {
        orbitalCooldown = curWep.orbitalCd || 3.0;
        triggerOrbitalLaser(playerX, false);
      }
    }

    // 3. Steady 6-Wave Horde Campaign -> 3-Phase Mega Boss
    if (!inBoss) {
      bossProgress = Math.min(100, bossProgress + (100 / CAMPAIGN_DURATION) * simDt);

      const newWave = Math.min(CAMPAIGN_WAVES, Math.floor((bossProgress / 100) * CAMPAIGN_WAVES) + 1);
      if (newWave !== wave) {
        wave = newWave;
        syncHud();
        const waveMsg = wave === CAMPAIGN_WAVES
          ? `🔥 第 ${wave}/${CAMPAIGN_WAVES} 波 · 下班前最后一波总攻！`
          : `🌊 第 ${wave}/${CAMPAIGN_WAVES} 波周一待办潮来袭！`;
        spawnFloatText(0, 0.34, waveMsg, wave === CAMPAIGN_WAVES ? '#fde047' : '#7dd3fc', 16, 1.2);
      }

      if (bossProgress >= 100 && !activeGate) {
        spawnBoss();
      } else {
        // Massive Enemy Horde Spawner
        nextEnemySpawn -= simDt;
        if (nextEnemySpawn <= 0) {
          if (!activeGate || activeGate.z > 0.45) {
            spawnWaveHorde();
            nextEnemySpawn = wave <= 2
              ? Math.max(1.92, 2.42 - (wave - 1) * 0.16)
              : Math.max(1.22, 1.78 - (wave - 3) * 0.16);
          } else {
            nextEnemySpawn = 1.05;
          }
        }

        // Shootable Blue/Red Number Gates (between Trivia Gates!)
        nextShootGateSpawn -= simDt;
        if (nextShootGateSpawn <= 0 && !activeGate && bossProgress < 94) {
          spawnShootableGateSet(false);
          nextShootGateSpawn = rand(5.2, 6.8);
        }

        // Shootable Red Supply Barrels / Crates
        nextBarrelSpawn -= simDt;
        if (nextBarrelSpawn <= 0 && !activeGate) {
          spawnSupplyBarrel();
          nextBarrelSpawn = rand(4.6, 6.4);
        }

        // Alan's Trivia Mega-Upgrade Gates
        if (!activeGate && bossProgress < 92) {
          nextGateTimer -= simDt;
          if (nextGateTimer <= 0) {
            spawnQuizGate(false);
          }
        }
      }
    } else {
      dividerFade = Math.max(0, dividerFade - simDt * 1.35);
      updateBoss(simDt);
      // Mid-Boss Tactical Quiz Supply Gates + Shootable Barrels!
      if (!activeGate && boss && !boss.dead && boss.wz >= boss.targetZ - 0.02) {
        // Phase 2 Guaranteed Boss Trivia Gate within 1.0s!
        if (boss.phase === 2 && !boss.phase2GateSpawned) {
          boss.phase2GateTimer -= simDt;
          if (boss.phase2GateTimer <= 0) {
            boss.phase2GateSpawned = true;
            spawnQuizGate(true);
          }
        } else {
          nextGateTimer -= simDt;
          if (nextGateTimer <= 0) {
            spawnQuizGate(true);
          }
        }
        nextBarrelSpawn -= simDt;
        if (nextBarrelSpawn <= 0) {
          spawnSupplyBarrel();
          nextBarrelSpawn = rand(5.8, 7.6);
        }
      }
    }

    // 4. Active Trivia Gate Movement (V8: 1.35s BT + vz 0.155/0.158 → ~5.6–6.0s; sprint = 2.2x)
    if (activeGate && !activeGate.resolved) {
      activeGate.age = (activeGate.age || 0) + dt;
      const sprintMult = gateSprintMode ? GATE_SPRINT_MULT : 1;
      activeGate.z += activeGate.vz * sprintMult * simDt;
      if (activeGate.z >= TRIVIA_RESOLVE_Z) {
        resolveQuizGate(activeGate);
        if (roulettePaused) return;
      }
    }

    // 5. Shootable Number Gates Movement & Collection
    const squadReach = 0.24 + Math.min(squadCount, 18) * 0.008;
    for (let i = shootGates.length - 1; i >= 0; i--) {
      const sg = shootGates[i];
      sg.wz += sg.vz * simDt;
      sg.hitFlash = Math.max(0, sg.hitFlash - dt * 9);
      sg.jiggle = Math.max(0, sg.jiggle - dt * 10);

      if (!sg.collected && sg.wz >= SQUAD_Z - 0.035) {
        if (Math.abs(sg.wx - playerX) < squadReach + 0.14) {
          resolveShootGate(sg);
        }
        shootGates.splice(i, 1);
      }
    }

    // 6. Delayed Grenade Barrages from Crates
    for (let i = grenadeStrikes.length - 1; i >= 0; i--) {
      const gr = grenadeStrikes[i];
      gr.delay -= simDt;
      if (gr.delay <= 0) {
        sfxBarrelBreak();
        applySplashDamage(gr.wx, gr.wz, 0.34, gr.dmg, '#fb923c', false);
        grenadeStrikes.splice(i, 1);
      }
    }

    // 7. Allied Airstrikes Update
    for (let i = airstrikes.length - 1; i >= 0; i--) {
      const as = airstrikes[i];
      let aliveJets = 0;
      for (let j = 0; j < as.jets.length; j++) {
        const jet = as.jets[j];
        jet.wz += jet.vz * simDt;
        if (jet.wz > -0.25) {
          aliveJets++;
          if (Math.random() < 0.55 * timeScale) {
            spawnSmokePuff(jet.wx - 0.04, jet.wz + 0.05, 1);
            spawnSmokePuff(jet.wx + 0.04, jet.wz + 0.05, 1);
          }
          jet.bombCooldown -= simDt;
          if (jet.bombCooldown <= 0 && jet.wz < 0.78 && jet.wz > 0.04) {
            jet.bombCooldown = 0.16;
            applySplashDamage(jet.wx + rand(-0.1, 0.1), jet.wz + 0.05, as.isMega ? 0.44 : 0.34, as.dmg, as.isMega ? '#fde047' : '#fb923c', as.isMega);
          }
        }
      }
      if (aliveJets === 0) airstrikes.splice(i, 1);
    }

    // 8. 6G Orbital Beams Update
    for (let i = orbitalBeams.length - 1; i >= 0; i--) {
      const ob = orbitalBeams[i];
      ob.life -= simDt;
      ob.tickTimer -= simDt;
      if (ob.tickTimer <= 0) {
        ob.tickTimer = 0.11;
        const beamHalf = ob.isMega ? 0.36 : 0.25;
        const tickDmg = ob.isMega ? 110 : 68;
        const targets = [];
        for (let k = 0; k < enemies.length; k++) {
          if (Math.abs(enemies[k].wx - ob.wx) < beamHalf) targets.push(enemies[k]);
        }
        for (let t = 0; t < targets.length; t++) {
          const idx = enemies.indexOf(targets[t]);
          if (idx !== -1) damageEnemy(targets[t], idx, tickDmg, '#38bdf8');
        }
        if (boss && !boss.dead && Math.abs(boss.wx - ob.wx) < beamHalf + 0.36) {
          damageBoss(tickDmg * 1.4, ob.wx, boss.wz);
          spawnShockwave(ob.wx, boss.wz + 0.04, 60, '#38bdf8', 2.4);
        }
      }
      if (ob.life <= 0) orbitalBeams.splice(i, 1);
    }

    // 9. Player Projectiles Update & Collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];

      if (b.style === 'rocket' || b.style === 'mlrs' || b.style === 'heli_missile') {
        if (Math.random() < 0.45 * timeScale) spawnSmokePuff(b.wx, b.wz + 0.02, 1);
      }

      if (b.homing) {
        let bestWx = null;
        let bestDist = b.crossLaneHoming ? 1.85 : 0.78;
        for (let k = 0; k < enemies.length; k++) {
          const e = enemies[k];
          if (e.wz < b.wz && b.wz - e.wz < (b.crossLaneHoming ? 0.85 : 0.68)) {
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
          const trackStr = b.crossLaneHoming ? 11.2 : 7.4;
          b.vx += clamp(bestWx - b.wx, -0.78, 0.78) * trackStr * simDt;
          b.vx = clamp(b.vx, -1.25, 1.25);
        }
      }

      b.wx += b.vx * simDt;
      b.wz += b.vz * simDt;

      if (b.wz < -0.06 || b.wx < -1.12 || b.wx > 1.12) {
        bullets.splice(i, 1);
        continue;
      }

      let consumed = false;

      // 9a. Shootable Blue/Red Number Gates (bullets tick numbers UP!)
      for (let gIdx = 0; gIdx < shootGates.length; gIdx++) {
        const sg = shootGates[gIdx];
        if (!sg.collected && Math.abs(b.wx - sg.wx) < 0.30 && Math.abs(b.wz - sg.wz) < 0.065) {
          hitShootGate(sg, b.gateDmg || 1);
          consumed = true;
          break;
        }
      }
      if (consumed) {
        bullets.splice(i, 1);
        continue;
      }

      // 9b. Shootable Red Barrels / Crates
      for (let j = barrels.length - 1; j >= 0; j--) {
        const br = barrels[j];
        if (Math.abs(b.wx - br.wx) < 0.24 && Math.abs(b.wz - br.wz) < 0.085) {
          br.hp -= b.barrelDmg;
          br.hitFlash = 1;
          br.jiggle = 1;
          if (Math.random() < 0.35) spawnParticles(b.wx, b.wz, '#fb923c', 2, 0.55);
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

      // 9c. Enemies (mutation-safe with splash + piercing!)
      for (let j = enemies.length - 1; j >= 0; j--) {
        if (j >= enemies.length) { j = enemies.length; continue; }
        const e = enemies[j];
        if (!e || (b.hitSet && b.hitSet.has(e))) continue;
        if (e.wz > SQUAD_Z + 0.05) continue;
        if (Math.abs(b.wx - e.wx) < e.radius + 0.065 && Math.abs(b.wz - e.wz) < 0.072) {
          if (b.splash > 0) {
            spawnShockwave(b.wx, b.wz, b.splash * 185, b.color, 2.8);
            spawnParticles(b.wx, b.wz, b.color, 7, 1.0);
            const splashTargets = [];
            for (let k = 0; k < enemies.length; k++) {
              const other = enemies[k];
              if (other && other !== e && Math.hypot(other.wx - e.wx, (other.wz - e.wz) * 1.35) < b.splash) {
                splashTargets.push(other);
              }
            }
            for (let s = 0; s < splashTargets.length; s++) {
              const sIdx = enemies.indexOf(splashTargets[s]);
              if (sIdx !== -1) damageEnemy(splashTargets[s], sIdx, b.dmg * 0.68, b.color);
            }
          }
          const actualIdx = enemies.indexOf(e);
          if (actualIdx !== -1) damageEnemy(e, actualIdx, b.dmg, b.color, b.splash > 0);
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

      // 9d. Mega Boss
      if (boss && !boss.dead && boss.wz > -0.02) {
        if (Math.abs(b.wx - boss.wx) < 0.64 && Math.abs(b.wz - boss.wz) < 0.14) {
          damageBoss(b.dmg, b.wx, b.wz);
          if (b.splash > 0) spawnShockwave(b.wx, b.wz, 42, b.color, 2.2);
          bullets.splice(i, 1);
        }
      }
    }

    // 10. Barrels Update
    for (let i = barrels.length - 1; i >= 0; i--) {
      const br = barrels[i];
      br.wz += br.vz * simDt;
      br.hitFlash = Math.max(0, br.hitFlash - dt * 8);
      br.jiggle = Math.max(0, br.jiggle - dt * 9);
      if (br.wz >= SQUAD_Z - 0.03) {
        if (Math.abs(br.wx - playerX) < 0.28) {
          spawnParticles(br.wx, br.wz, '#f97316', 8, 0.85);
        }
        barrels.splice(i, 1);
      }
    }

    // 11. Enemies Update: Smooth Frontline Funneling & Natural Swarm Overwhelm Pressure!
    const gateEnemySlow = activeGate && !activeGate.resolved ? 0.34 : 1.0;
    const wechatMult = wechatSlowTimer > 0 ? 0.42 : 1.0;
    const enemyMoveMult = gateEnemySlow * wechatMult;
    const squadHalfW = 0.16 + Math.min(squadCount, 18) * 0.012 + (getWeaponSpec(weaponLv).hasVehicle ? 0.05 : 0);

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.wz += e.speed * enemyMoveMult * simDt;
      e.hitFlash = Math.max(0, e.hitFlash - dt * 9);
      e.shieldFlash = Math.max(0, e.shieldFlash - dt * 9);

      if (e.wz < FUNNEL_Z) {
        // Upper/Mid Bridge: march down lane (drones sway gracefully)
        if (e.aerial) {
          e.wx = clamp(
            e.baseWx + Math.sin(time * 3.0 + e.phase) * 0.19,
            LANE_BOUNDS[e.lane] + 0.07,
            LANE_BOUNDS[e.lane + 1] - 0.07
          );
        }
      } else {
        // Frontline Funneling: converge toward the squad; later waves keep more flank pressure so leaks are real.
        const dx = playerX - e.wx;
        const funnelMul = wave >= 3 ? 0.78 : 1.0;
        const steer = (1.15 + (e.wz - FUNNEL_Z) * 4.2) * funnelMul * simDt * enemyMoveMult;
        e.wx = clamp(e.wx + clamp(dx, -0.95, 0.95) * steer, -0.92, 0.92);
      }

      // Enemy APC fires slow telegraphed red bolt
      if (e.firesBolts && e.wz > 0.14 && e.wz < 0.56 && !(activeGate && !activeGate.resolved)) {
        e.boltTimer -= simDt;
        if (e.boltTimer <= 0) {
          e.boltTimer = 2.75;
          enemyBolts.push({ wx: e.wx, wz: e.wz + 0.06, vz: 0.33 });
          tone(210, 120, 0.065, 'sawtooth', 0.028);
        }
      }

      // Frontline Barrier Contact: colliding with living enemies still chips shield / costs hearts.
      if (!e.frontHit && e.wz >= SQUAD_Z - 0.062 && e.wz <= SQUAD_Z + 0.088 && Math.abs(e.wx - playerX) < squadHalfW + e.radius * 0.85) {
        e.frontHit = true;
        spawnParticles(e.wx, SQUAD_Z - 0.02, '#38bdf8', 7, 0.95);
        spawnParticles(e.wx, SQUAD_Z - 0.02, '#ef4444', 6, 0.85);
        const sDmg = e.shieldDmg || 26;
        applyFrontlinePressure(sDmg);
        if (state !== 'playing') return;
        // Waves 1–2 stay forgiving: body-block clears the opener pack.
        // Wave 3+: uncleared enemies keep marching and leak at the defense line.
        if (wave <= 2) {
          enemies.splice(i, 1);
          continue;
        }
        e.speed = Math.max(e.speed, 0.22);
      }

      // V9: enemies that cross the defense line (wz >= 1.02) leak and cost hearts — no free despawn.
      if (e.wz >= LEAK_Z) {
        handleEnemyLeak(e);
        enemies.splice(i, 1);
        if (state !== 'playing') return;
      }
    }

    // 12. Enemy Bolts Update (chips frontline shield rather than unfair 1-tap!)
    for (let i = enemyBolts.length - 1; i >= 0; i--) {
      const eb = enemyBolts[i];
      eb.wz += eb.vz * simDt;
      if (eb.wz >= SQUAD_Z - 0.05 && eb.wz <= SQUAD_Z + 0.05 && Math.abs(eb.wx - playerX) < squadHalfW) {
        spawnParticles(eb.wx, SQUAD_Z - 0.02, '#f97316', 8, 0.9);
        enemyBolts.splice(i, 1);
        applyFrontlinePressure(34, '💥 敌车炮击冲破护盾！-1 ❤️');
        if (state !== 'playing') return;
        continue;
      }
      if (eb.wz > 0.98) enemyBolts.splice(i, 1);
    }

    // 13. Victory Delay after Boss Destruction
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

    updateVfx(simDt);
    syncMidQuizBanner(false);
    renderTopBanner(false);
  }

  function updateBoss(dt) {
    if (!boss || boss.dead) return;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt * 10);
    boss.shieldFlash = Math.max(0, (boss.shieldFlash || 0) - dt * 8);
    boss.shieldPingCd = Math.max(0, (boss.shieldPingCd || 0) - dt);
    boss.hoverPhase += dt * (boss.phase === 3 ? 4.2 : 2.8);

    if (boss.wz < boss.targetZ) {
      boss.wz += 0.14 * dt;
    } else {
      boss.wx = Math.sin(time * (boss.phase === 3 ? 0.85 : 0.55)) * 0.15;
    }

    boss.quipTimer -= dt;
    if (boss.quipTimer <= 0) {
      boss.quipTimer = 3.5;
      boss.quipIndex = (boss.quipIndex + 1) % BOSS_QUIPS.length;
    }

    // Telegraphed "全员拉会邀请" Alarm Beams (Phase 3 fires dramatic sweeping 2-lane waves!)
    const gateNear = !!(activeGate && !activeGate.resolved && (bulletTimeTimer > 0 || activeGate.z > 0.24));
    boss.beamTimer -= dt;
    if (boss.beamTimer <= 0 && boss.wz >= boss.targetZ - 0.02 && !gateNear) {
      const isP3 = boss.phase === 3;
      const isP2 = boss.phase === 2;
      boss.beamTimer = isP3 ? 2.95 : (isP2 ? 3.8 : 4.4);
      const targetLane = getLaneIndex(playerX);
      const chosenLanes = [targetLane];
      if (isP3 || (isP2 && boss.phase2GateResolved)) {
        const others = [0, 1, 2].filter(l => l !== targetLane);
        chosenLanes.push(others[Math.floor(Math.random() * others.length)]);
      }
      chosenLanes.forEach((l, bIdx) => {
        bossBeams.push({
          lane: l,
          state: 'telegraph',
          timer: isP3 ? (1.22 + bIdx * 0.24) : 1.38,
          maxTimer: isP3 ? (1.22 + bIdx * 0.24) : 1.38,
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
        bm.timer = 0.50;
        bm.maxTimer = 0.50;
        sfxBossLaserFire();
        addShake(7);
      } else if (bm.state === 'fire') {
        if (!bm.hitDone && getLaneIndex(playerX) === bm.lane) {
          bm.hitDone = true;
          applyFrontlinePressure(85, '⏰ 被「全员拉会邀请」激光击中！-1 ❤️', true);
          if (state !== 'playing') return;
        }
        if (bm.timer <= 0) bossBeams.splice(i, 1);
      }
    }

    // Boss Hangar Summons Juicy Minion Packs!
    boss.summonTimer -= dt;
    if (boss.summonTimer <= 0 && boss.wz >= boss.targetZ - 0.02 && !activeGate) {
      boss.summonTimer = boss.phase === 3 ? 3.8 : 4.5;
      const l1 = Math.floor(Math.random() * 3);
      const l2 = (l1 + 1 + Math.floor(Math.random() * 2)) % 3;
      spawnSwarmCluster(l1, 5, boss.wz + 0.05, 'zombie', 1.02);
      spawnSwarmCluster(l2, 3, boss.wz + 0.06, Math.random() < 0.5 ? 'runner' : 'drone', 1.02);
    }
  }

  function collectBarrel(br) {
    sfxBarrelBreak();
    addShake(7.5);
    triggerFlash('rgba(251, 191, 36, 1)', 0.22);

    // Every exploding red barrel blasts surrounding enemies!
    applySplashDamage(br.wx, br.wz, 0.34, 90 + weaponLv * 18, '#fb923c', false);

    const rw = br.reward;
    if (rw.type === 'squad') {
      addSquadMembers(rw.amount || 3, null, br.wx, br.wz);
    } else if (rw.type === 'heal') {
      hp = Math.min(MAX_HP, hp + 1);
      squadShield = MAX_SHIELD;
      spawnFloatText(br.wx, br.wz - 0.05, '❤️ 回血 +1 & 护盾回满!', '#4ade80', 15.5, 1.15);
      syncHud();
    } else if (rw.type === 'weapon') {
      upgradeWeaponBy(1, '🛢️ 轰碎武器箱 · 火力小升阶！', 0);
    } else if (rw.type === 'grenade') {
      triggerGrenadeBarrage(br.wx, br.wz);
    } else if (rw.type === 'airstrike') {
      triggerJetAirstrike(2, 165, false);
      spawnFloatText(br.wx, br.wz - 0.05, '✈️ 空投战机轰炸!', '#38bdf8', 16, 1.1);
    } else {
      overdriveTimer = Math.max(overdriveTimer, 4.5);
      spawnFloatText(br.wx, br.wz - 0.05, '🔥 火力狂暴连射!', '#fde047', 16, 1.1);
      syncHud();
    }
  }

  function updateVfx(dt) {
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
  // 13. High-Craft Canvas 2D Renderer (V5 Hordes, 18-Unit Army, Shootable Gates)
  // ==========================================================================
  function render() {
    if (W < 10 || H < 10) return;

    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate(rand(-shakeMag, shakeMag), rand(-shakeMag * 0.72, shakeMag * 0.72));
    }

    drawBackdropAndBridge();
    drawLaneDividers();
    drawBossBeams();

    // Depth-sorted world actors (barrels, shootable gates, enemies, enemy bolts, boss)
    const actors = [];
    barrels.forEach(br => actors.push({ z: br.wz, kind: 'barrel', obj: br }));
    shootGates.forEach(sg => actors.push({ z: sg.wz, kind: 'sgate', obj: sg }));
    enemies.forEach(e => actors.push({ z: e.wz, kind: 'enemy', obj: e }));
    enemyBolts.forEach(eb => actors.push({ z: eb.wz, kind: 'ebolt', obj: eb }));
    if (boss && !boss.dead) actors.push({ z: boss.wz, kind: 'boss', obj: boss });
    actors.sort((a, b) => a.z - b.z);

    if (activeGate && !activeGate.resolved) {
      drawQuizGates3(activeGate);
    }

    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.kind === 'barrel') drawRedBarrel(a.obj);
      else if (a.kind === 'sgate') drawShootableGate(a.obj);
      else if (a.kind === 'enemy') drawEnemy(a.obj);
      else if (a.kind === 'ebolt') drawEnemyBolt(a.obj);
      else if (a.kind === 'boss') drawMegaBoss(a.obj);
    }

    drawBullets();
    drawPlayerArmy();
    drawFrontlineSquadHud();
    drawOrbitalBeams();
    drawAlliedAircraft();
    drawEasterEggFx();

    if (activeGate && !activeGate.resolved) {
      drawQuizGateLabels3(activeGate);
    }

    drawShockwavesAndParticles();
    drawEdgeEmbers();
    drawBlueCatSmoke();
    drawCrimsonVignette();
    drawBulletTimeVignette();
    drawInCanvasOverlays();

    if (flashAlpha > 0.01 && flashColor) {
      ctx.save();
      ctx.globalAlpha = clamp(flashAlpha, 0, 0.68);
      ctx.fillStyle = flashColor;
      ctx.fillRect(-24, -24, W + 48, H + 48);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBackdropAndBridge() {
    // 1. Cyber-Dusk Sky
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0a1222');
    bgGrad.addColorStop(0.28, '#171f33');
    bgGrad.addColorStop(0.55, '#251a24');
    bgGrad.addColorStop(1, '#0d131c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const sunGrad = ctx.createRadialGradient(W * 0.5, H * 0.04, 10, W * 0.5, H * 0.04, W * 0.62);
    sunGrad.addColorStop(0, 'rgba(249, 115, 22, 0.24)');
    sunGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.08)');
    sunGrad.addColorStop(1, 'rgba(10, 18, 34, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, W, H * 0.45);

    // 2. Suspension Bridge Towers & Parallax Cables
    [-1, 1].forEach(side => {
      const towerCount = 3;
      for (let i = 0; i < towerCount; i++) {
        const tz = ((i + scrollOffset * 0.65) % towerCount) / towerCount;
        const base = worldToScreen(side * 1.15, tz);
        const th = 78 * base.s;
        const tw = 9 * base.s;
        const tx = base.x;
        const ty = base.y;

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = Math.max(1, 1.3 * base.s);
        for (let c = -2; c <= 2; c++) {
          const anchor = worldToScreen(side * 1.04, clamp(tz + c * 0.14, 0, 1.08));
          ctx.beginPath();
          ctx.moveTo(tx, ty - th);
          ctx.lineTo(anchor.x, anchor.y);
          ctx.stroke();
        }

        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.rect(tx - tw * 0.5, ty - th, tw, th + 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = Math.sin(time * 5 + i) > 0 ? '#ef4444' : '#7f1d1d';
        ctx.beginPath();
        ctx.arc(tx, ty - th - 2, safeR(2.2 * base.s), 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 3. Main Metallic Girder Bridge Deck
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

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topL.x, 0);
    ctx.lineTo(topR.x, 0);
    ctx.lineTo(botR.x, H + 10);
    ctx.lineTo(botL.x, H + 10);
    ctx.closePath();
    ctx.clip();

    // Active Lane Luminous Corridor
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
      hlGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.10)');
      hlGrad.addColorStop(1, 'rgba(52, 211, 153, 0.12)');
    }
    ctx.fillStyle = hlGrad;
    ctx.beginPath();
    ctx.moveTo(lt0.x, 0);
    ctx.lineTo(lt1.x, 0);
    ctx.lineTo(lb1.x, H + 10);
    ctx.lineTo(lb0.x, H + 10);
    ctx.closePath();
    ctx.fill();

    // Bridge Steel Deck Expansion Seams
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

    // Hazard Stripes along Bridge Shoulders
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

    // Forward glowing lane chevrons during Quiz Gate approach
    if (gateLive && state === 'playing') {
      const gVisZ = getGateVisualZ(activeGate);
      ctx.strokeStyle = 'rgba(255, 206, 25, 0.42)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let c = 0; c < 3; c++) {
        const cz = clamp(SQUAD_Z - 0.06 - ((c * 0.10 + (uiTime * 0.36) % 0.10)), gVisZ + 0.03, SQUAD_Z - 0.05);
        if (cz <= gVisZ + 0.035) continue;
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

    // 4. Steel Guardrails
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
    const endZ = 0.72;
    const segs = 12;

    divXs.forEach(dx => {
      for (let i = 0; i < segs; i++) {
        const z0 = ((i + scrollOffset) / segs) * endZ;
        const z1 = Math.min(endZ, z0 + (endZ / segs) * 0.56);
        if (z1 <= z0 + 0.005) continue;
        const p0 = worldToScreen(dx, z0);
        const p1 = worldToScreen(dx, z1);
        const bw0 = 2.4 * p0.s;
        const bw1 = 2.4 * p1.s;

        ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.beginPath();
        ctx.moveTo(p0.x - bw0, p0.y);
        ctx.lineTo(p0.x + bw0, p0.y);
        ctx.lineTo(p1.x + bw1, p1.y);
        ctx.lineTo(p1.x - bw1, p1.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = activeGate ? '#38bdf8' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(p0.x, p0.y, safeR(1.8 * p0.s), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  // ===== Classic Shootable Blue/Red Number Gate Renderer =====
  function drawShootableGate(sg) {
    const p = worldToScreen(sg.wx, sg.wz);
    const bounce = 1 + sg.jiggle * 0.08;
    const sc = p.s * bounce;
    const gw = (p.hw * 2 / 3) * 0.88 * (1 + sg.jiggle * 0.04);
    const gh = 54 * sc;
    const x = p.x - gw * 0.5;
    const y = p.y - gh * 0.88;

    const isPos = sg.val > 0;
    const isZero = sg.val === 0;
    const flash = sg.hitFlash > 0.3;

    ctx.save();

    // Floor energy glow
    const glowCol = isPos ? 'rgba(14, 165, 233, 0.42)' : isZero ? 'rgba(250, 204, 21, 0.38)' : 'rgba(239, 68, 68, 0.42)';
    const refG = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, safeR(gw * 0.55));
    refG.addColorStop(0, glowCol);
    refG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = refG;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 2 * sc, safeR(gw * 0.52), safeR(10 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    // Glass Gate Panel
    const g = ctx.createLinearGradient(x, y, x, y + gh);
    if (flash) {
      g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      g.addColorStop(1, isPos ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 146, 60, 0.85)');
    } else if (isPos) {
      g.addColorStop(0, 'rgba(14, 165, 233, 0.86)');
      g.addColorStop(0.6, 'rgba(2, 132, 199, 0.78)');
      g.addColorStop(1, 'rgba(6, 78, 59, 0.68)');
    } else if (isZero) {
      g.addColorStop(0, 'rgba(234, 179, 8, 0.84)');
      g.addColorStop(1, 'rgba(133, 77, 14, 0.7)');
    } else {
      g.addColorStop(0, 'rgba(239, 68, 68, 0.86)');
      g.addColorStop(0.65, 'rgba(185, 28, 28, 0.78)');
      g.addColorStop(1, 'rgba(69, 10, 10, 0.7)');
    }

    ctx.fillStyle = g;
    ctx.strokeStyle = isPos ? '#7dd3fc' : isZero ? '#fef08a' : '#fca5a5';
    ctx.lineWidth = Math.max(2, 2.5 * sc);
    ctx.beginPath();
    safeRoundRect(ctx, x, y, gw, gh, Math.max(6, 10 * sc));
    ctx.fill();
    ctx.stroke();

    // Side metallic rails
    ctx.fillStyle = isPos ? '#e0f2fe' : '#fef2f2';
    ctx.fillRect(x + 2, y + 4 * sc, 2.8 * sc, gh - 8 * sc);
    ctx.fillRect(x + gw - 2 - 2.8 * sc, y + 4 * sc, 2.8 * sc, gh - 8 * sc);

    // Subtle charge progress strip along bottom of gate
    if (sg.val < sg.maxVal) {
      const pct = clamp(sg.hitAccum / Math.max(1, sg.hitsPerTick), 0, 1);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(x + 6, y + gh - 5.5 * sc, gw - 12, 3 * sc);
      ctx.fillStyle = isPos ? '#6ee7b7' : '#fde047';
      ctx.fillRect(x + 6, y + gh - 5.5 * sc, (gw - 12) * pct, 3 * sc);
    }

    // Format bold Value & Subtitle
    let valStr = '';
    let subStr = '';
    const sign = sg.val > 0 ? '+' : '';
    if (sg.kind === 'squad') {
      valStr = `${sign}${sg.val}`;
      subStr = '👥 队友';
    } else if (sg.kind === 'rate') {
      valStr = `${sign}${sg.val}%`;
      subStr = '⚡ 射速';
    } else if (sg.kind === 'tier') {
      if (sg.val > 0) {
        valStr = sg.val === 1 ? '🔥 +1阶' : `🔥 +1阶+${sg.val - 1}人`;
        subStr = '武器升阶';
      } else {
        valStr = `${sg.val}`;
        subStr = '🔥 武器充能';
      }
    } else {
      valStr = `${sign}${sg.val}s`;
      subStr = '💥 狂暴连射';
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#070b14';

    const numSize = Math.max(12, Math.round((valStr.length > 5 ? 14 : 18.5) * Math.max(0.8, sc)));
    ctx.font = `900 ${numSize}px ui-monospace, -apple-system, "PingFang SC", sans-serif`;
    ctx.lineWidth = 3.6;
    ctx.strokeText(valStr, p.x, y + gh * 0.38, gw - 10);
    ctx.fillStyle = isPos ? '#ffffff' : isZero ? '#fef08a' : '#fff1f2';
    ctx.fillText(valStr, p.x, y + gh * 0.38, gw - 10);

    const subSize = Math.max(9.5, Math.round(10.8 * Math.max(0.82, sc)));
    ctx.font = `900 ${subSize}px -apple-system, "PingFang SC", sans-serif`;
    ctx.lineWidth = 2.8;
    ctx.strokeText(subStr, p.x, y + gh * 0.72, gw - 10);
    ctx.fillStyle = isPos ? '#fef08a' : '#fecaca';
    ctx.fillText(subStr, p.x, y + gh * 0.72, gw - 10);

    // "射击翻蓝" mini-tag above negative red gates
    if (sg.val <= 0) {
      const hintSz = Math.max(8, Math.round(9 * sc));
      ctx.font = `900 ${hintSz}px -apple-system, "PingFang SC", sans-serif`;
      ctx.lineWidth = 2.5;
      ctx.strokeText('🔫 射击翻蓝', p.x, y - 7 * sc);
      ctx.fillStyle = '#fde047';
      ctx.fillText('🔫 射击翻蓝', p.x, y - 7 * sc);
    }

    ctx.restore();
  }

  // ===== Frontline Squad Energy Barrier + Live Squad Banner & Shield Bar =====
  function drawFrontlineSquadHud() {
    if (state === 'defeat') return;
    const p = worldToScreen(playerX, SQUAD_Z);
    const w = getWeaponSpec(weaponLv);
    const route = getRouteCfg();
    const ratio = clamp(squadShield / MAX_SHIELD, 0, 1);
    const isLow = ratio < 0.35;
    const isOptical = shieldTimer > 0;

    // 1. Sleek Curved Frontline Energy Barrier right in front of the marching army!
    const barrierHalfPx = clamp((0.17 + Math.min(squadCount, 18) * 0.012 + (w.hasVehicle ? 0.05 : 0)) * p.hw, 42, W * 0.44);
    const arcY = p.y - 16 * p.s;

    ctx.save();
    const arcColor = isOptical
      ? '#7dd3fc'
      : frontShieldFlash > 0.1
        ? '#fde047'
        : isLow
          ? '#ef4444'
          : '#38bdf8';
    const arcAlpha = isOptical
      ? 0.78 + 0.18 * Math.sin(time * 12)
      : frontShieldFlash > 0.1
        ? 0.92
        : 0.42 + 0.12 * Math.sin(time * 5);

    ctx.strokeStyle = arcColor;
    ctx.globalAlpha = arcAlpha;
    ctx.lineWidth = isOptical || frontShieldFlash > 0.1 ? 3.4 : 2.2;
    ctx.beginPath();
    ctx.ellipse(p.x, arcY + 12 * p.s, safeR(barrierHalfPx), safeR(22 * p.s), 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();

    // 2. Clean Compact Squad Banner & Frontline Shield Bar at Bottom of Bridge!
    const barW = Math.min(W - 24, 248);
    const barH = 26;
    const bx = (W - barW) * 0.5;
    const by = H - barH - 7;

    ctx.save();
    ctx.fillStyle = 'rgba(9, 15, 29, 0.86)';
    ctx.strokeStyle = frontShieldFlash > 0.15
      ? '#fde047'
      : isLow
        ? 'rgba(239, 68, 68, 0.85)'
        : 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    safeRoundRect(ctx, bx, by, barW, barH, 11);
    ctx.fill();
    ctx.stroke();

    // Top text row: 👥 小队 8人 · Lv.4 火箭筒
    const rateTxt = fireRateBonus > 0.01 ? ` · ⚡+${Math.round(fireRateBonus * 100)}%` : '';
    const bannerTxt = `${route.icon}👥${squadCount}人 · Lv.${w.lv} ${w.shortName}${rateTxt}`;
    ctx.font = `900 ${W < 360 ? 10 : 11}px -apple-system, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(bannerTxt, W * 0.5, by + 9.5, barW - 14);

    // Bottom Shield Bar Track
    const tx = bx + 9;
    const ty = by + 17.5;
    const tw = barW - 18;
    const th = 5;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.beginPath();
    safeRoundRect(ctx, tx, ty, tw, th, 999);
    ctx.fill();

    const fillW = Math.max(0, tw * ratio);
    if (fillW > 1) {
      const sg = ctx.createLinearGradient(tx, 0, tx + tw, 0);
      if (isOptical) {
        sg.addColorStop(0, '#38bdf8');
        sg.addColorStop(1, '#e0f2fe');
      } else if (isLow) {
        sg.addColorStop(0, '#dc2626');
        sg.addColorStop(1, '#fb923c');
      } else {
        sg.addColorStop(0, '#0284c7');
        sg.addColorStop(0.55, '#38bdf8');
        sg.addColorStop(1, '#34d399');
      }
      ctx.fillStyle = sg;
      ctx.beginPath();
      safeRoundRect(ctx, tx, ty, fillW, th, 999);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawCrimsonVignette() {
    if (vignetteAlpha <= 0.01) return;
    const a = clamp(vignetteAlpha, 0, 1);
    const maxR = Math.hypot(W, H) * 0.62;
    ctx.save();
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.24, W * 0.5, H * 0.5, safeR(maxR));
    vg.addColorStop(0, 'rgba(220, 38, 38, 0)');
    vg.addColorStop(0.62, `rgba(220, 38, 38, ${0.24 * a})`);
    vg.addColorStop(1, `rgba(185, 28, 28, ${0.72 * a})`);
    ctx.fillStyle = vg;
    ctx.fillRect(-16, -16, W + 32, H + 32);
    ctx.restore();
  }

  // ===== Tactical Bullet-Time Translucent Cyan-Gold Perimeter Vignette =====
  function drawBulletTimeVignette() {
    if (state !== 'playing') return;
    const rawIntensity = clamp((1 - timeScale) / (1 - BULLET_TIME_SCALE), 0, 1);
    if (rawIntensity <= 0.01) return;

    const pulse = 0.88 + 0.12 * Math.sin(uiTime * 6.5);
    const a = rawIntensity * pulse;
    const maxR = Math.hypot(W, H) * 0.64;

    ctx.save();
    // 1. Translucent cool-cyan & champagne-gold perimeter aura (leaves center crystal clear!)
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.52, Math.min(W, H) * 0.28, W * 0.5, H * 0.52, safeR(maxR));
    vg.addColorStop(0, 'rgba(56, 189, 248, 0)');
    vg.addColorStop(0.66, `rgba(14, 165, 233, ${0.14 * a})`);
    vg.addColorStop(0.88, `rgba(56, 189, 248, ${0.26 * a})`);
    vg.addColorStop(1, `rgba(255, 206, 25, ${0.22 * a})`);
    ctx.fillStyle = vg;
    ctx.fillRect(-16, -16, W + 32, H + 32);

    // 2. Subtle glowing inner perimeter hairline + 4 tactical corner reticles
    const pad = 7;
    const arm = Math.min(22, W * 0.06);
    ctx.strokeStyle = `rgba(125, 211, 252, ${0.62 * rawIntensity})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    // Top-left
    ctx.moveTo(pad, pad + arm); ctx.lineTo(pad, pad); ctx.lineTo(pad + arm, pad);
    // Top-right
    ctx.moveTo(W - pad - arm, pad); ctx.lineTo(W - pad, pad); ctx.lineTo(W - pad, pad + arm);
    // Bottom-left
    ctx.moveTo(pad, H - pad - arm); ctx.lineTo(pad, H - pad); ctx.lineTo(pad + arm, H - pad);
    // Bottom-right
    ctx.moveTo(W - pad - arm, H - pad); ctx.lineTo(W - pad, H - pad); ctx.lineTo(W - pad, H - pad - arm);
    ctx.stroke();

    // Champagne-gold micro corner ticks
    ctx.strokeStyle = `rgba(255, 206, 25, ${0.58 * a})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad + 5, pad + 5); ctx.lineTo(pad + 12, pad + 5);
    ctx.moveTo(W - pad - 12, pad + 5); ctx.lineTo(W - pad - 5, pad + 5);
    ctx.moveTo(pad + 5, H - pad - 5); ctx.lineTo(pad + 12, H - pad - 5);
    ctx.moveTo(W - pad - 12, H - pad - 5); ctx.lineTo(W - pad - 5, H - pad - 5);
    ctx.stroke();

    ctx.restore();
  }

  function drawBlueCatSmoke() {
    if (catSmokeTimer <= 0.02) return;
    const a = clamp(Math.min(catSmokeTimer * 1.4, (3.4 - catSmokeTimer) * 4 + 0.2), 0, 1);
    ctx.save();
    ctx.globalAlpha = a * 0.52;
    const puffs = [
      [0.28, 0.36, 56],
      [0.52, 0.32, 68],
      [0.74, 0.38, 54],
      [0.40, 0.44, 62],
      [0.62, 0.45, 58],
    ];
    puffs.forEach(([fx, fy, rad], idx) => {
      const cx = W * fx + Math.sin(time * 2.1 + idx) * 14;
      const cy = H * fy + Math.cos(time * 1.7 + idx) * 8;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, safeR(rad));
      g.addColorStop(0, 'rgba(148, 163, 184, 0.92)');
      g.addColorStop(0.55, 'rgba(100, 116, 139, 0.65)');
      g.addColorStop(1, 'rgba(71, 85, 105, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, safeR(rad), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = a * 0.92;
    ctx.font = '900 13px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    const msg = '🐱 8.7kg 蓝猫烟雾弹！(不扣分不降级)';
    ctx.strokeText(msg, W * 0.5, H * 0.39);
    ctx.fillText(msg, W * 0.5, H * 0.39);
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
        ctx.font = '900 12.5px -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#070b14';
        ctx.lineWidth = 3;
        ctx.strokeText('⏰ 全员拉会邀请', warnP.x, warnP.y);
        ctx.fillStyle = '#fef08a';
        ctx.fillText('⏰ 全员拉会邀请', warnP.x, warnP.y);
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

  // ===== 3-Lane Alan Trivia MEGA-UPGRADE Gates (Zero Color Spoiler + Hologram Tether!) =====
  function drawQuizGates3(g) {
    const curLane = getLaneIndex(playerX);
    const visZ = getGateVisualZ(g);
    const spawnAlpha = clamp((g.age || 0) / 0.22, 0, 1);
    const isBt = bulletTimeTimer > 0.01;

    // Visual hologram tether rays connecting the floating question card down to the 3 option doors!
    if (lastMidQuizBottomY > 0 && spawnAlpha > 0.1) {
      const topAnchorY = lastMidQuizBottomY + 2;
      for (let l = 0; l < 3; l++) {
        const p = worldToScreen(LANE_CENTERS[l], visZ);
        const gh = 66 * p.s;
        const doorTopY = p.y - gh * 0.88;
        if (doorTopY - topAnchorY < 4) continue;
        const isSel = l === curLane;
        const laneTopX = W * 0.5 + (p.x - W * 0.5) * 0.64;

        ctx.save();
        ctx.globalAlpha = spawnAlpha;
        const rayG = ctx.createLinearGradient(0, topAnchorY, 0, doorTopY);
        if (isSel) {
          rayG.addColorStop(0, 'rgba(255, 206, 25, 0.72)');
          rayG.addColorStop(1, 'rgba(255, 206, 25, 0.92)');
        } else {
          rayG.addColorStop(0, 'rgba(125, 211, 252, 0.22)');
          rayG.addColorStop(1, 'rgba(196, 181, 253, 0.34)');
        }
        ctx.strokeStyle = rayG;
        ctx.lineWidth = isSel ? 2.4 : 1.25;
        ctx.setLineDash(isSel ? [] : [4, 4]);
        ctx.beginPath();
        ctx.moveTo(laneTopX, topAnchorY);
        ctx.lineTo(p.x, doorTopY - 3);
        ctx.stroke();
        ctx.setLineDash([]);

        // Glowing downward pointer chevron right above the selected option door (when clearance allows)
        if (isSel && doorTopY - topAnchorY >= 14) {
          const chevY = doorTopY - 5 - Math.sin(uiTime * 8) * 2.0;
          ctx.fillStyle = '#ffce19';
          ctx.beginPath();
          ctx.moveTo(p.x, chevY + 4.5);
          ctx.lineTo(p.x - 6, chevY - 3.5);
          ctx.lineTo(p.x + 6, chevY - 3.5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }

    for (let l = 0; l < 3; l++) {
      const opt = g.lanes[l];
      const p = worldToScreen(LANE_CENTERS[l], visZ);
      const gw = (p.hw * 2 / 3) * 0.92;
      const gh = 66 * p.s;
      const x = p.x - gw * 0.5;
      const y = p.y - gh * 0.88;
      const isSelected = l === curLane;
      const isIdk = !!(opt && opt.isIdk);

      ctx.save();
      ctx.globalAlpha = spawnAlpha;

      // Ground reflection halo
      const refG = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, safeR(gw * 0.58));
      refG.addColorStop(0, isSelected ? 'rgba(255, 206, 25, 0.52)' : isIdk ? 'rgba(234, 179, 8, 0.36)' : 'rgba(99, 102, 241, 0.42)');
      refG.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.fillStyle = refG;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 3 * p.s, safeR(gw * 0.54), safeR(11 * p.s), 0, 0, Math.PI * 2);
      ctx.fill();

      // Synchronized outer gold glow on the aimed door
      if (isSelected) {
        ctx.shadowColor = 'rgba(255, 206, 25, 0.58)';
        ctx.shadowBlur = 14;
      }

      const fieldG = ctx.createLinearGradient(x, y, x, y + gh);
      if (isIdk) {
        fieldG.addColorStop(0, 'rgba(180, 83, 9, 0.88)');
        fieldG.addColorStop(1, 'rgba(69, 26, 3, 0.72)');
      } else {
        fieldG.addColorStop(0, isSelected ? 'rgba(67, 56, 202, 0.92)' : 'rgba(55, 48, 163, 0.86)');
        fieldG.addColorStop(0.55, isSelected ? 'rgba(109, 40, 217, 0.86)' : 'rgba(91, 33, 182, 0.78)');
        fieldG.addColorStop(1, 'rgba(17, 24, 58, 0.76)');
      }
      ctx.fillStyle = fieldG;
      ctx.strokeStyle = isSelected ? '#ffce19' : isIdk ? '#fbbf24' : (isBt ? '#a5b4fc' : '#c4b5fd');
      ctx.lineWidth = isSelected ? Math.max(2.8, 3.5 * p.s) : Math.max(1.7, 2.2 * p.s);
      if (isIdk) ctx.setLineDash([5, 3]);
      ctx.beginPath();
      safeRoundRect(ctx, x, y, gw, gh, Math.max(7, 11 * p.s));
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      // Top luminous lip highlight
      ctx.fillStyle = isSelected ? 'rgba(255, 206, 25, 0.88)' : 'rgba(199, 210, 254, 0.45)';
      ctx.fillRect(x + 6, y + 1.5, Math.max(0, gw - 12), 2.2);

      // Side metallic hologram posts
      ctx.fillStyle = isSelected ? '#fef08a' : '#ddd6fe';
      ctx.fillRect(x + 2, y + 5 * p.s, 3 * p.s, gh - 10 * p.s);
      ctx.fillRect(x + gw - 2 - 3 * p.s, y + 5 * p.s, 3 * p.s, gh - 10 * p.s);
      ctx.restore();
    }
  }

  function drawQuizGateLabels3(g) {
    const curLane = getLaneIndex(playerX);
    const visZ = getGateVisualZ(g);
    const spawnAlpha = clamp((g.age || 0) / 0.22, 0, 1);
    const LANE_MINI_TAGS = ['◀ 左道', '● 中道', '右道 ▶'];

    for (let l = 0; l < 3; l++) {
      const opt = g.lanes[l];
      if (!opt) continue;
      const p = worldToScreen(LANE_CENTERS[l], visZ);
      const gw = (p.hw * 2 / 3) * 0.92;
      const gh = 66 * p.s;
      const x = p.x - gw * 0.5;
      const y = p.y - gh * 0.88;
      const isSelected = l === curLane;

      ctx.save();
      ctx.globalAlpha = spawnAlpha;

      // Subtle high-contrast dark pill behind option text for razor-sharp readability
      ctx.fillStyle = isSelected ? 'rgba(8, 14, 30, 0.48)' : 'rgba(8, 14, 30, 0.34)';
      ctx.beginPath();
      safeRoundRect(ctx, x + 5, y + gh * 0.28, Math.max(0, gw - 10), gh * 0.62, 6);
      ctx.fill();

      // Tiny crisp lane tag at top of each door
      const tagSz = Math.max(8.5, Math.round(9.5 * Math.max(0.84, p.s)));
      ctx.font = `900 ${tagSz}px -apple-system, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isSelected ? '#ffce19' : 'rgba(226, 232, 240, 0.82)';
      ctx.fillText(LANE_MINI_TAGS[l], p.x, y + gh * 0.16, gw - 10);

      // Crisp, large, high-contrast option label
      const txt = opt.label;
      const baseSz = txt.length > 6 ? 13.4 : txt.length > 4 ? 15.0 : 16.8;
      const fontSize = Math.max(11.5, Math.round(baseSz * Math.max(0.86, p.s)));
      ctx.font = `900 ${fontSize}px -apple-system, "PingFang SC", sans-serif`;
      ctx.lineWidth = 4.0;
      ctx.strokeStyle = '#050a18';
      ctx.lineJoin = 'round';

      const centerY = y + gh * 0.59;
      if (txt.length > 5 && gw < 116) {
        const mid = Math.ceil(txt.length / 2);
        const l1 = txt.slice(0, mid);
        const l2 = txt.slice(mid);
        ctx.strokeText(l1, p.x, centerY - fontSize * 0.54, gw - 12);
        ctx.fillStyle = isSelected ? '#fef08a' : '#ffffff';
        ctx.fillText(l1, p.x, centerY - fontSize * 0.54, gw - 12);
        ctx.strokeText(l2, p.x, centerY + fontSize * 0.54, gw - 12);
        ctx.fillStyle = isSelected ? '#fef08a' : '#ffffff';
        ctx.fillText(l2, p.x, centerY + fontSize * 0.54, gw - 12);
      } else {
        ctx.strokeText(txt, p.x, centerY, gw - 12);
        ctx.fillStyle = isSelected ? '#fef08a' : '#ffffff';
        ctx.fillText(txt, p.x, centerY, gw - 12);
      }
      ctx.restore();
    }
  }

  // ===== Shootable Red Supply Barrel / Weapon Crate =====
  function drawRedBarrel(br) {
    const p = worldToScreen(br.wx, br.wz);
    const sc = p.s * (1 + br.jiggle * 0.09);
    const bw = 30 * sc;
    const bh = 36 * sc;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(3 * sc, 3 * sc, safeR(bw * 0.62), safeR(6 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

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

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-bw * 0.5, -bh * 0.72, bw, 3 * sc);
    ctx.fillRect(-bw * 0.5, -bh * 0.28, bw, 3 * sc);

    ctx.font = `900 ${Math.max(10, Math.round(12 * sc))}px ui-monospace, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    const hpTxt = `${Math.max(1, Math.ceil(br.hp))}`;
    ctx.strokeText(hpTxt, 0, -bh * 0.5);
    ctx.fillText(hpTxt, 0, -bh * 0.5);

    ctx.font = `900 ${Math.max(9.5, Math.round(11 * sc))}px -apple-system, "PingFang SC", sans-serif`;
    ctx.strokeText(br.reward.label, 0, -bh - 9.5 * sc);
    ctx.fillStyle = '#fde047';
    ctx.fillText(br.reward.label, 0, -bh - 9.5 * sc);
    ctx.restore();
  }

  // ===== 6 Distinct Enemy Models (Optimized for 40+ Simultaneous Hordes!) =====
  function drawEnemy(e) {
    const p = worldToScreen(e.wx, e.wz);
    const sc = p.s;
    const flash = e.hitFlash > 0.25;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Compact cast shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    if (e.aerial) {
      ctx.ellipse(3 * sc, 4 * sc, safeR(11 * sc), safeR(4 * sc), 0, 0, Math.PI * 2);
    } else {
      const sw = e.type === 'apc' ? 23 : e.type === 'brute' ? 19 : e.type === 'shield' ? 15 : 9.5;
      ctx.ellipse(2.5 * sc, 2.5 * sc, safeR(sw * sc), safeR(4.5 * sc), 0, 0, Math.PI * 2);
    }
    ctx.fill();

    if (e.type === 'zombie') {
      const bob = Math.abs(Math.sin(time * 9 + e.phase)) * 3.2 * sc;
      ctx.translate(0, -bob);
      ctx.fillStyle = flash ? '#ffffff' : '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -7 * sc, -17 * sc, 14 * sc, 14.5 * sc, 3.5 * sc);
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-1.4 * sc, -15 * sc, 2.8 * sc, 8 * sc);
      }
      ctx.fillStyle = flash ? '#ffffff' : '#2dd4bf';
      ctx.beginPath();
      ctx.arc(0, -22.5 * sc, safeR(7.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-3.5 * sc, -23.5 * sc, 2.2 * sc, 2.2 * sc);
        ctx.fillRect(1.3 * sc, -23.5 * sc, 2.2 * sc, 2.2 * sc);
        // Tiny red unread badge dot (未读消息 99+)
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(6.2 * sc, -28 * sc, safeR(3.6 * sc), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(5.2 * sc, -28.7 * sc, 2.0 * sc, 1.4 * sc);
      }
    } else if (e.type === 'runner') {
      const leap = Math.abs(Math.sin(time * 16 + e.phase)) * 5.2 * sc;
      ctx.translate(0, -leap);
      ctx.fillStyle = flash ? '#ffffff' : '#ea580c';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -8 * sc, -13 * sc, 16 * sc, 10 * sc, 4.5 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : '#f97316';
      ctx.beginPath();
      ctx.moveTo(-7 * sc, -12 * sc);
      ctx.lineTo(-10 * sc, -20 * sc);
      ctx.lineTo(-2.5 * sc, -15 * sc);
      ctx.lineTo(2.5 * sc, -15 * sc);
      ctx.lineTo(10 * sc, -20 * sc);
      ctx.lineTo(7 * sc, -12 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-4.5 * sc, -10 * sc, 9 * sc, 2.6 * sc);
      }
    } else if (e.type === 'shield') {
      // 改了八版的 PPT — renders 8 stacked PPT revision shield pips!
      const bob = Math.abs(Math.sin(time * 6 + e.phase)) * 2 * sc;
      ctx.translate(0, -bob);
      ctx.fillStyle = flash ? '#ffffff' : '#475569';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      ctx.arc(0, -28 * sc, safeR(7.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Stacked PPT Layer Rim (visual 3D deck of 8 revisions behind main shield)
      const pptVer = Math.max(1, Math.min(8, Math.ceil((e.hp / Math.max(1, e.maxHp)) * 8)));
      const stackDepth = Math.min(4, Math.ceil(pptVer / 2));
      for (let st = stackDepth; st >= 1; st--) {
        ctx.fillStyle = st % 2 === 0 ? '#1e3a8a' : '#0369a1';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.1 * sc;
        ctx.beginPath();
        safeRoundRect(ctx, (-14 - st * 0.6) * sc, (-24 - st * 2.0) * sc, (28 + st * 1.2) * sc, 22 * sc, 5 * sc);
        ctx.fill();
        ctx.stroke();
      }

      const shCol = e.shieldFlash > 0.2 ? '#e0f2fe' : (flash ? '#ffffff' : '#0284c7');
      ctx.fillStyle = shCol;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.0 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -15 * sc, -23 * sc, 30 * sc, 22 * sc, 5 * sc);
      ctx.fill();
      ctx.stroke();

      // 8 Crisp Stacked Shield Pips across top edge of PPT shield
      const pipW = 2.6 * sc;
      const pipGap = 0.7 * sc;
      const totalPipW = 8 * pipW + 7 * pipGap;
      const startPipX = -totalPipW * 0.5;
      for (let pIdx = 0; pIdx < 8; pIdx++) {
        ctx.fillStyle = pIdx < pptVer ? '#fde047' : 'rgba(15, 23, 42, 0.7)';
        ctx.fillRect(startPipX + pIdx * (pipW + pipGap), -21 * sc, pipW, 3.2 * sc);
      }

      ctx.fillStyle = '#0f172a';
      ctx.font = `900 ${Math.max(7.5, Math.round(8.4 * sc))}px ui-monospace, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`PPT V${pptVer}`, 0, -10.5 * sc);
      drawEnemyHpBar(e, -42 * sc, 28 * sc, sc);
    } else if (e.type === 'drone') {
      const hoverY = -28 * sc + Math.sin(time * 7 + e.phase) * 3.8 * sc;
      ctx.translate(0, hoverY);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.0 * sc;
      ctx.beginPath();
      ctx.moveTo(-12 * sc, -5.5 * sc);
      ctx.lineTo(12 * sc, 5.5 * sc);
      ctx.moveTo(12 * sc, -5.5 * sc);
      ctx.lineTo(-12 * sc, 5.5 * sc);
      ctx.stroke();
      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
      [[-12, -5.5], [12, -5.5], [-12, 5.5], [12, 5.5]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.ellipse(rx * sc, ry * sc, safeR(5.5 * sc), safeR(2.4 * sc), 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = flash ? '#ffffff' : '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5 * sc;
      ctx.beginPath();
      ctx.arc(0, 0, safeR(7 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = Math.sin(time * 12) > 0 ? '#ef4444' : '#fca5a5';
      ctx.beginPath();
      ctx.arc(0, 1 * sc, safeR(2.5 * sc), 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type === 'brute') {
      const stomp = Math.abs(Math.sin(time * 5.2 + e.phase)) * 3.8 * sc;
      ctx.translate(0, -stomp);
      ctx.fillStyle = flash ? '#ffffff' : '#1e293b';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2.2 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -17 * sc, -34 * sc, 34 * sc, 31 * sc, 7 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : '#b91c1c';
      ctx.beginPath();
      safeRoundRect(ctx, -22 * sc, -33 * sc, 10 * sc, 13 * sc, 4 * sc);
      safeRoundRect(ctx, 12 * sc, -33 * sc, 10 * sc, 13 * sc, 4 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : '#475569';
      ctx.beginPath();
      ctx.arc(0, -41 * sc, safeR(10.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-6.5 * sc, -43 * sc, 13 * sc, 3.4 * sc);
      }
      drawEnemyTag('跨部门拉齐', 0, -55 * sc, '#dc2626', '#ffffff', sc);
      drawEnemyHpBar(e, -64 * sc, 34 * sc, sc);
    } else if (e.type === 'apc') {
      const rumble = Math.sin(time * 18 + e.phase) * 1.1 * sc;
      ctx.translate(0, rumble);
      ctx.fillStyle = '#0f172a';
      [-19, 14].forEach(wx => {
        for (let w = 0; w < 3; w++) {
          ctx.fillRect(wx * sc, (-27 + w * 9) * sc, 5 * sc, 7 * sc);
        }
      });
      ctx.fillStyle = flash ? '#ffffff' : '#3f1d28';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -17 * sc, -33 * sc, 34 * sc, 31 * sc, 6 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-6.5 * sc, -4 * sc, 3.8 * sc, 10 * sc);
      ctx.fillRect(2.7 * sc, -4 * sc, 3.8 * sc, 10 * sc);
      ctx.fillStyle = flash ? '#ffffff' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(0, -18 * sc, safeR(8.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawEnemyTag('周报汇总', 0, -40 * sc, '#991b1b', '#fef08a', sc);
      drawEnemyHpBar(e, -50 * sc, 38 * sc, sc);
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
    const bh = Math.max(3, 4.0 * sc);
    ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
    ctx.fillRect(-bw * 0.5, y, bw, bh);
    ctx.fillStyle = ratio > 0.45 ? '#fb7185' : '#fde047';
    ctx.fillRect(-bw * 0.5, y, bw * ratio, bh);
  }

  function drawEnemyBolt(eb) {
    const p = worldToScreen(eb.wx, eb.wz);
    const r = safeR(7.5 * p.s);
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

  // ===== Mega Boss: 「周一终极航母」 =====
  function drawMegaBoss(b) {
    const p = worldToScreen(b.wx, b.wz);
    const sc = p.s * 1.38;
    const hover = Math.sin(b.hoverPhase) * 4.5 * sc;
    const flash = b.hitFlash > 0.25;

    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 14 * sc, safeR(86 * sc), safeR(22 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, hover);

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

    ctx.fillStyle = flash ? '#fef08a' : '#334155';
    ctx.beginPath();
    ctx.moveTo(0, 10 * sc);
    ctx.lineTo(54 * sc, -12 * sc);
    ctx.lineTo(44 * sc, -38 * sc);
    ctx.lineTo(-44 * sc, -38 * sc);
    ctx.lineTo(-54 * sc, -12 * sc);
    ctx.closePath();
    ctx.fill();

    [-52, 52].forEach(tx => {
      ctx.fillStyle = flash ? '#ffffff' : '#7f1d1d';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      safeRoundRect(ctx, (tx - 11) * sc, -26 * sc, 22 * sc, 20 * sc, 5 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect((tx - 5) * sc, -8 * sc, 3.5 * sc, 15 * sc);
      ctx.fillRect((tx + 1.5) * sc, -8 * sc, 3.5 * sc, 15 * sc);
    });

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

    const quip = BOSS_QUIPS[b.quipIndex] || BOSS_QUIPS[0];
    ctx.font = `800 ${Math.max(9.5, Math.round(10 * sc))}px -apple-system, "PingFang SC", sans-serif`;
    const qw = ctx.measureText(quip).width + 14;
    const qy = (b.phase === 2 && b.shieldHp > 0) ? -78 * sc : -64 * sc;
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

    // Phase 2 Glowing Violet-Gold Invincible Meeting Shield Dome!
    if (b.phase === 2 && b.shieldHp > 0) {
      const pulse = 1 + 0.04 * Math.sin(time * 9);
      const sFlash = b.shieldFlash > 0.2;
      const domeRx = safeR(96 * sc * pulse);
      const domeRy = safeR(50 * sc * pulse);
      const sg = ctx.createRadialGradient(0, -18 * sc, domeRx * 0.25, 0, -18 * sc, domeRx);
      sg.addColorStop(0, sFlash ? 'rgba(254, 240, 138, 0.32)' : 'rgba(192, 132, 252, 0.14)');
      sg.addColorStop(0.7, 'rgba(168, 85, 247, 0.34)');
      sg.addColorStop(1, 'rgba(250, 204, 21, 0.62)');
      ctx.fillStyle = sg;
      ctx.strokeStyle = sFlash ? '#ffffff' : '#fde047';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(0, -18 * sc, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(232, 121, 249, 0.85)';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(0, -18 * sc, safeR(domeRx * 0.9), safeR(domeRy * 0.88), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Floating shield tag
      const shLabel = b.phase2GateResolved ? '🛡️ 全员拉会护盾 · 集火破盾' : '🛡️ 全员拉会护盾 · 答对门一键破盾';
      ctx.font = `900 ${Math.max(8.5, Math.round(9.2 * sc))}px -apple-system, "PingFang SC", sans-serif`;
      const slw = ctx.measureText(shLabel).width + 14;
      ctx.fillStyle = 'rgba(59, 7, 100, 0.92)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      safeRoundRect(ctx, -slw * 0.5, 20 * sc, slw, 17, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillText(shLabel, 0, 20 * sc + 9);
    }

    ctx.restore();
  }

  // ===== Growing 3->18 Allied Multi-Trooper Army + Combined-Arms Heavy Vehicles =====
  function drawPlayerArmy() {
    if (state === 'defeat') return;
    if (invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) return;

    const w = getWeaponSpec(weaponLv);
    const lean = clamp(playerVelX * 0.045, -0.15, 0.15);
    const displayCount = state === 'idle' ? getStartSquadForRoute() : squadCount;
    const slots = (w.hasVehicle ? ESCORT_SLOTS : INFANTRY_SLOTS).slice(0, clamp(displayCount, 1, MAX_SQUAD));

    // Depth-sort all troopers + central heavy vehicle cleanly back-to-front!
    const units = [];
    for (let i = 0; i < slots.length; i++) {
      units.push({
        kind: 'trooper',
        idx: i,
        wx: clamp(playerX + slots[i].dx, -0.90, 0.90),
        wz: SQUAD_Z + slots[i].dz,
      });
    }
    if (w.hasVehicle) {
      units.push({
        kind: 'vehicle',
        wx: clamp(playerX, -0.78, 0.78),
        wz: SQUAD_Z + 0.012,
      });
    }
    units.sort((a, b) => a.wz - b.wz);

    // Overdrive / Phase 3 Overload / Cola / Neon aura under the squad
    const isP3Overload = !!(boss && !boss.dead && boss.phase === 3);
    if (neonCritTimer > 0) {
      const cp = worldToScreen(playerX, SQUAD_Z + 0.02);
      ctx.save();
      ctx.strokeStyle = `hsl(${Math.round((time * 360) % 360)}, 95%, 65%)`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(cp.x, cp.y, safeR(58 * cp.s), safeR(20 * cp.s), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (overdriveTimer > 0 || colaFrenzyTimer > 0 || isP3Overload) {
      const cp = worldToScreen(playerX, SQUAD_Z + 0.02);
      ctx.save();
      ctx.strokeStyle = isP3Overload ? 'rgba(254, 240, 138, 0.92)' : 'rgba(250, 204, 21, 0.78)';
      ctx.lineWidth = isP3Overload ? 3.4 : 2.6;
      ctx.beginPath();
      ctx.ellipse(cp.x, cp.y, safeR(56 * cp.s), safeR(19 * cp.s), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.kind === 'vehicle') {
        drawCenterHeavyVehicle(u.wx, u.wz, lean, w);
      } else {
        drawAlliedTrooper(u.wx, u.wz, u.idx, lean, w);
      }
    }
  }

  function drawAlliedTrooper(wx, wz, idx, lean, w) {
    const p = worldToScreen(wx, wz);
    const sc = p.s * 0.76; // crisp compact scale so 18 soldiers form a tight badass army!
    const kickY = recoilAmt * 3.0 * sc;
    const stride = Math.sin(time * 14 + idx * 1.3) * 2.2 * sc;
    const isLeader = !w.hasVehicle && idx === 0;

    ctx.save();
    ctx.translate(p.x, p.y + kickY);
    ctx.rotate(lean);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(2 * sc, 5 * sc, safeR(10 * sc), safeR(4.5 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5.5 * sc, -1 * sc + stride, 4.2 * sc, 6.5 * sc);
    ctx.fillRect(1.3 * sc, -1 * sc - stride, 4.2 * sc, 6.5 * sc);

    // Armored Tactical Vest
    ctx.fillStyle = weaponLv >= 8 ? '#0c4a6e' : weaponLv >= 4 ? '#3f2e21' : '#1e3a5f';
    ctx.strokeStyle = '#070b14';
    ctx.lineWidth = 1.5 * sc;
    ctx.beginPath();
    safeRoundRect(ctx, -7.8 * sc, -17 * sc, 15.6 * sc, 16 * sc, 4 * sc);
    ctx.fill();
    ctx.stroke();

    // Shoulder pads colored by weapon tier
    ctx.fillStyle = w.color;
    ctx.fillRect(-7.8 * sc, -16 * sc, 3.2 * sc, 4.5 * sc);
    ctx.fillRect(4.6 * sc, -16 * sc, 3.2 * sc, 4.5 * sc);

    // Weapon Barrel(s) + Synchronized Muzzle Flash
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#070b14';
    ctx.lineWidth = 1.2 * sc;
    if (weaponLv === 2) {
      ctx.fillRect(-8.5 * sc, -25 * sc, 3.4 * sc, 14 * sc);
      ctx.fillRect(5.1 * sc, -25 * sc, 3.4 * sc, 14 * sc);
      drawMuzzleStar(-6.8 * sc, -27 * sc, sc * 0.85, w.color, recoilAmt);
      drawMuzzleStar(6.8 * sc, -27 * sc, sc * 0.85, w.color, recoilAmt);
    } else if (weaponLv === 4 && isLeader) {
      // Leader carries big red-tip Shoulder Rocket Launcher!
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      safeRoundRect(ctx, 4.5 * sc, -32 * sc, 9 * sc, 24 * sc, 2.5 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(5.5 * sc, -31 * sc, 7 * sc, 3.5 * sc);
      drawMuzzleStar(9 * sc, -34 * sc, sc * 1.4, '#f97316', Math.max(recoilAmt, heavyRecoilAmt));
    } else {
      ctx.beginPath();
      safeRoundRect(ctx, 4.2 * sc, -25 * sc, (weaponLv === 3 ? 5.8 : 4.2) * sc, 15 * sc, 1.5 * sc);
      ctx.fill();
      ctx.stroke();
      drawMuzzleStar(6.5 * sc, -27 * sc, sc * 0.95, w.color, recoilAmt);
    }

    // Tactical Helmet + Luminous Cyan Visor (gold helmet for squad leader!)
    ctx.fillStyle = isLeader ? '#facc15' : (weaponLv >= 6 ? '#38bdf8' : '#f59e0b');
    ctx.strokeStyle = '#070b14';
    ctx.lineWidth = 1.4 * sc;
    ctx.beginPath();
    ctx.arc(0, -21.5 * sc, safeR(7.2 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    safeRoundRect(ctx, -4.8 * sc, -24.5 * sc, 9.6 * sc, 3.2 * sc, 1.5 * sc);
    ctx.fill();

    ctx.restore();
  }

  function drawCenterHeavyVehicle(wx, wz, lean, w) {
    const p = worldToScreen(wx, wz);
    const sc = p.s * 0.94;
    const kickY = heavyRecoilAmt * 4.5 * sc;

    ctx.save();
    ctx.translate(p.x, p.y + kickY);
    ctx.rotate(lean);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(4 * sc, 7 * sc, safeR(30 * sc), safeR(10 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    if (w.hasVehicle === 'truck') {
      // Lv.5 Armored Dual-Gatling Vehicle
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-19 * sc, -24 * sc, 5 * sc, 10 * sc);
      ctx.fillRect(14 * sc, -24 * sc, 5 * sc, 10 * sc);
      ctx.fillRect(-19 * sc, -7 * sc, 5 * sc, 10 * sc);
      ctx.fillRect(14 * sc, -7 * sc, 5 * sc, 10 * sc);

      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -15 * sc, -28 * sc, 30 * sc, 34 * sc, 5 * sc);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-12 * sc, -29 * sc, 4.5 * sc, 2.8 * sc);
      ctx.fillRect(7.5 * sc, -29 * sc, 4.5 * sc, 2.8 * sc);

      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(0, -13 * sc, safeR(9.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-8 * sc, -39 * sc, 4.2 * sc, 22 * sc);
      ctx.fillRect(3.8 * sc, -39 * sc, 4.2 * sc, 22 * sc);
      drawMuzzleStar(-6 * sc, -41 * sc, sc * 1.1, '#fde047', heavyRecoilAmt);
      drawMuzzleStar(6 * sc, -41 * sc, sc * 1.1, '#fde047', heavyRecoilAmt);
    } else if (w.hasVehicle === 'mlrs') {
      drawMainBattleTank(sc, '#e11d48', '#fb7185', true, false);
    } else if (w.hasVehicle === 'orbital') {
      drawMainBattleTank(sc, '#38bdf8', '#fde047', false, true);
    } else {
      drawMainBattleTank(sc, weaponLv >= 8 ? '#0284c7' : '#d97706', w.color, false, false);
    }

    // Plasma Shield Dome on Lv.9+
    if (w.hasPlasmaShield) {
      const shA = 0.34 + 0.1 * Math.sin(time * 5);
      ctx.strokeStyle = `rgba(56, 189, 248, ${shA})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -14 * sc, safeR(38 * sc), Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawMainBattleTank(sc, accentColor, muzzleColor, isMlrs = false, isOrbital = false) {
    const cleatOff = (scrollOffset * 18) % 6;
    [-24, 15].forEach(tx => {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, tx * sc, -32 * sc, 9 * sc, 40 * sc, 3 * sc);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#475569';
      for (let cy = -30 + cleatOff; cy < 6; cy += 6) {
        ctx.fillRect((tx + 1) * sc, cy * sc, 7 * sc, 2.2 * sc);
      }
    });

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.2 * sc;
    ctx.beginPath();
    safeRoundRect(ctx, -17 * sc, -30 * sc, 34 * sc, 36 * sc, 5 * sc);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.fillRect(-15 * sc, -28 * sc, 30 * sc, 4 * sc);
    ctx.fillRect(-13 * sc, 1 * sc, 26 * sc, 3 * sc);

    if (isMlrs) {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -14 * sc, -34 * sc, 28 * sc, 22 * sc, 4 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.beginPath();
          ctx.arc((-9.5 + c * 6.4) * sc, (-29 + r * 6.5) * sc, safeR(2.1 * sc), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawMuzzleStar(0, -37 * sc, sc * 1.5, muzzleColor, heavyRecoilAmt);
    } else {
      const barrelKick = heavyRecoilAmt * 5 * sc;
      ctx.fillStyle = isOrbital ? '#0c4a6e' : '#475569';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -3.5 * sc, -54 * sc + barrelKick, 7 * sc, 33 * sc, 2 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.fillRect(-5.4 * sc, -56 * sc + barrelKick, 10.8 * sc, 4.8 * sc);

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-11 * sc, -22 * sc);
      ctx.lineTo(11 * sc, -22 * sc);
      ctx.lineTo(14 * sc, -7 * sc);
      ctx.lineTo(-14 * sc, -7 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (isOrbital) {
        const g = ctx.createRadialGradient(0, -15 * sc, 1, 0, -15 * sc, safeR(10 * sc));
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.5, '#38bdf8');
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -15 * sc, safeR(10 * sc), 0, Math.PI * 2);
        ctx.fill();
      }

      drawMuzzleStar(0, -58 * sc + barrelKick, sc * 1.7, muzzleColor, heavyRecoilAmt);
    }
  }

  function drawMuzzleStar(x, y, sc, color, recoil = recoilAmt) {
    if (recoil < 0.45) return;
    const isGoldenOverload = colaFrenzyTimer > 0 || (boss && !boss.dead && boss.phase === 3);
    const useColor = isGoldenOverload ? '#fde047' : color;
    const r = safeR(((isGoldenOverload ? 8 : 6) + recoil * 6) * sc);
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, useColor);
    g.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // ===== Allied Air Support: Twin Hovering Apaches (Lv.7+) + Stealth Jet Squadron (Lv.8+) =====
  function drawSingleApache(hx, hz, tilt) {
    const hpPos = worldToScreen(hx, hz);
    const sc = hpPos.s * 0.88;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(hpPos.x + 15 * sc, hpPos.y + 30 * sc, safeR(16 * sc), safeR(6 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(hpPos.x, hpPos.y);
    ctx.rotate(tilt);

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.5 * sc;
    ctx.fillRect(-2.4 * sc, 5 * sc, 4.8 * sc, 22 * sc);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-6.5 * sc, 22 * sc, 13 * sc, 2.8 * sc);

    ctx.fillStyle = '#475569';
    ctx.beginPath();
    safeRoundRect(ctx, -18 * sc, -4 * sc, 36 * sc, 6.5 * sc, 2 * sc);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-14.5 * sc, -6.5 * sc, 3.8 * sc, 8.5 * sc);
    ctx.fillRect(10.7 * sc, -6.5 * sc, 3.8 * sc, 8.5 * sc);

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(0, -2 * sc, safeR(7 * sc), safeR(15 * sc), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, -8 * sc, safeR(3.8 * sc), safeR(6.5 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(226, 232, 240, 0.2)';
    ctx.beginPath();
    ctx.arc(0, -2 * sc, safeR(22 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(0, -2 * sc);
    ctx.rotate(time * 25);
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.78)';
    ctx.lineWidth = 2.0 * sc;
    ctx.beginPath();
    ctx.moveTo(-22 * sc, 0);
    ctx.lineTo(22 * sc, 0);
    ctx.moveTo(0, -22 * sc);
    ctx.lineTo(0, 22 * sc);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawWingmanDrone(wx, wz) {
    const dp = worldToScreen(wx, wz);
    const sc = dp.s * 0.92;
    ctx.save();
    ctx.translate(dp.x, dp.y);

    // Subtle glowing shadow
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 14 * sc, safeR(10 * sc), safeR(3.5 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    // Swept futuristic 6G wingman arms + rotors
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.0 * sc;
    ctx.beginPath();
    ctx.moveTo(-11 * sc, -4 * sc);
    ctx.lineTo(11 * sc, 4 * sc);
    ctx.moveTo(11 * sc, -4 * sc);
    ctx.lineTo(-11 * sc, 4 * sc);
    ctx.stroke();

    ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
    [[-11, -4], [11, -4], [-11, 4], [11, 4]].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(rx * sc, ry * sc, safeR(4.6 * sc), safeR(2.0 * sc), 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sleek white-cyan fuselage
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.6 * sc;
    ctx.beginPath();
    ctx.moveTo(0, -10 * sc);
    ctx.lineTo(7 * sc, 2 * sc);
    ctx.lineTo(0, 7 * sc);
    ctx.lineTo(-7 * sc, 2 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing 6G core
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -1 * sc, safeR(2.6 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAlliedAircraft() {
    const w = getWeaponSpec(weaponLv);

    // 0. Autonomous Orbiting 6G Wingman Drone(s) for Air-6G Route!
    if ((state === 'playing' || state === 'idle') && w.hasWingman) {
      for (let d = 0; d < w.hasWingman; d++) {
        const ang = time * 3.1 + d * Math.PI;
        const dx = clamp(playerX + Math.cos(ang) * 0.29, -0.88, 0.88);
        const dz = SQUAD_Z - 0.11 + Math.sin(ang) * 0.032;
        drawWingmanDrone(dx, dz);
      }
    }

    // 1. Escort Apache Attack Helicopter(s) hovering overhead (supports 1 or 2!)
    if (state === 'playing' && w.hasApache) {
      if (w.hasApache >= 2) {
        const lx = clamp(playerX - 0.30 + Math.sin(time * 2.1) * 0.09, -0.88, 0.88);
        const rx = clamp(playerX + 0.30 + Math.cos(time * 2.1) * 0.09, -0.88, 0.88);
        const lz = SQUAD_Z - 0.145 + Math.cos(time * 1.8) * 0.025;
        const rz = SQUAD_Z - 0.145 + Math.sin(time * 1.8) * 0.025;
        drawSingleApache(lx, lz, Math.cos(time * 2.1) * 0.12);
        drawSingleApache(rx, rz, -Math.sin(time * 2.1) * 0.12);
      } else {
        const cx = clamp(playerX + Math.sin(time * 2.1) * 0.24, -0.86, 0.86);
        const cz = SQUAD_Z - 0.145 + Math.cos(time * 1.8) * 0.025;
        drawSingleApache(cx, cz, Math.cos(time * 2.1) * 0.14);
      }
    }

    // 1b. Runaway DJI Mini 5 Pro Easter Egg Carpet-Bomber!
    if (djiDroneStrike) {
      const dp = worldToScreen(clamp(djiDroneStrike.wx, -1.05, 1.05), djiDroneStrike.wz);
      const sc = dp.s * 1.32;
      ctx.save();
      ctx.translate(dp.x, dp.y);
      ctx.rotate(djiDroneStrike.dir * 0.18);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.6 * sc;
      ctx.beginPath();
      ctx.moveTo(-16 * sc, -9 * sc);
      ctx.lineTo(16 * sc, 9 * sc);
      ctx.moveTo(16 * sc, -9 * sc);
      ctx.lineTo(-16 * sc, 9 * sc);
      ctx.stroke();
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      [[-16, -9], [16, -9], [-16, 9], [16, 9]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.ellipse(rx * sc, ry * sc, safeR(7.5 * sc), safeR(3.0 * sc), 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.8 * sc;
      ctx.beginPath();
      safeRoundRect(ctx, -8 * sc, -12 * sc, 16 * sc, 24 * sc, 5 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(-5 * sc, -8 * sc, safeR(2.2 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(5 * sc, -8 * sc, safeR(2.2 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `900 ${Math.max(9, Math.round(9.5 * sc))}px ui-monospace, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2.8;
      ctx.strokeText('🛸 失联 Mini 5 Pro', 0, -20 * sc);
      ctx.fillStyle = '#fef08a';
      ctx.fillText('🛸 失联 Mini 5 Pro', 0, -20 * sc);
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
        ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
        ctx.beginPath();
        ctx.moveTo(jp.x + 22 * sc, jp.y + 38 * sc);
        ctx.lineTo(jp.x + 42 * sc, jp.y + 62 * sc);
        ctx.lineTo(jp.x + 2 * sc, jp.y + 62 * sc);
        ctx.closePath();
        ctx.fill();

        ctx.translate(jp.x, jp.y);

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

        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.7 * sc;
        ctx.beginPath();
        ctx.moveTo(0, -32 * sc);
        ctx.lineTo(9 * sc, -10 * sc);
        ctx.lineTo(30 * sc, 10 * sc);
        ctx.lineTo(27 * sc, 18 * sc);
        ctx.lineTo(10 * sc, 14 * sc);
        ctx.lineTo(13 * sc, 22 * sc);
        ctx.lineTo(4 * sc, 20 * sc);
        ctx.lineTo(0, 16 * sc);
        ctx.lineTo(-4 * sc, 20 * sc);
        ctx.lineTo(-13 * sc, 22 * sc);
        ctx.lineTo(-10 * sc, 14 * sc);
        ctx.lineTo(-27 * sc, 18 * sc);
        ctx.lineTo(-30 * sc, 10 * sc);
        ctx.lineTo(-9 * sc, -10 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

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
      const botP = worldToScreen(ob.wx, 0.86);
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

      ctx.strokeStyle = `rgba(254, 240, 138, ${a})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(botP.x, botP.y, safeR(halfW * 1.3), safeR(14), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ===== Signature Question Easter Egg Visual Spectacles =====
  function drawEasterEggFx() {
    // 1. Neon Dance Crit Floor Disco Pulse
    if (neonCritTimer > 0) {
      ctx.save();
      const hue = Math.round((time * 280) % 360);
      ctx.globalAlpha = 0.14 + 0.06 * Math.sin(time * 14);
      const ng = ctx.createLinearGradient(0, 0, W, H);
      ng.addColorStop(0, `hsl(${hue}, 95%, 60%)`);
      ng.addColorStop(0.5, `hsl(${(hue + 120) % 360}, 95%, 60%)`);
      ng.addColorStop(1, `hsl(${(hue + 240) % 360}, 95%, 60%)`);
      ctx.fillStyle = ng;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 2. 8.7kg Giant Blue Cat Paw Sky-Slam!
    if (catPawSlam) {
      const elapsed = catPawSlam.maxTimer - catPawSlam.timer;
      let yPos = -140;
      let alpha = 1;
      if (elapsed < 0.26) {
        const t = elapsed / 0.26;
        yPos = -140 + (H * 0.48 + 140) * (t * t);
      } else if (elapsed < 0.88) {
        yPos = H * 0.48;
      } else {
        const t = (elapsed - 0.88) / Math.max(0.1, catPawSlam.maxTimer - 0.88);
        yPos = H * 0.48 - t * (H * 0.65);
        alpha = clamp(1 - t * 1.15, 0, 1);
      }

      const cx = W * 0.5;
      const pawR = Math.min(W * 0.30, 108);
      ctx.save();
      ctx.globalAlpha = alpha;

      // Shadow under falling paw
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.ellipse(cx, H * 0.50, safeR(pawR * 1.05), safeR(pawR * 0.44), 0, 0, Math.PI * 2);
      ctx.fill();

      // Thick British Shorthair Blue-Grey Arm
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      safeRoundRect(ctx, cx - pawR * 0.56, yPos - H * 0.6, pawR * 1.12, H * 0.62, pawR * 0.42);
      ctx.fill();
      ctx.stroke();

      // Chubby Round Cat Paw Base
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(cx, yPos, safeR(pawR * 0.92), safeR(pawR * 0.72), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute Pink Main Pad
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.ellipse(cx, yPos - pawR * 0.04, safeR(pawR * 0.38), safeR(pawR * 0.28), 0, 0, Math.PI * 2);
      ctx.fill();

      // 4 Chubby Pink Toe Beans!
      [[-0.48, 0.22], [-0.17, 0.38], [0.17, 0.38], [0.48, 0.22]].forEach(([ox, oy]) => {
        ctx.beginPath();
        ctx.ellipse(cx + pawR * ox, yPos + pawR * oy, safeR(pawR * 0.16), safeR(pawR * 0.18), 0, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.font = '900 18px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 4;
      ctx.strokeText('🐱 8.7kg 蓝猫天降！', cx, yPos - pawR * 0.95);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillText('🐱 8.7kg 蓝猫天降！', cx, yPos - pawR * 0.95);

      ctx.restore();
    }
  }

  // ===== Projectiles Renderer (Fast & Crisp for Big Salvos + Bullet-Time Cyan-Gold Tracers!) =====
  function drawBullets() {
    const btTraceAlpha = state === 'playing' ? clamp((1 - timeScale) / (1 - BULLET_TIME_SCALE), 0, 1) : 0;
    for (let i = 0; i < bullets.length; i++) {
      const b = bullets[i];
      const p = worldToScreen(b.wx, b.wz);
      const sc = p.s;

      ctx.save();
      if (btTraceAlpha > 0.08) {
        const tailLen = (20 + 10 * btTraceAlpha) * sc;
        const tg = ctx.createLinearGradient(p.x, p.y, p.x, p.y + tailLen);
        tg.addColorStop(0, `rgba(255, 206, 25, ${0.58 * btTraceAlpha})`);
        tg.addColorStop(0.45, `rgba(56, 189, 248, ${0.42 * btTraceAlpha})`);
        tg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = tg;
        ctx.lineWidth = Math.max(1.8, 3.0 * sc);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - b.vx * 12 * sc, p.y + tailLen);
        ctx.stroke();
      }
      if (b.style === 'neon_laser') {
        const len = 24 * sc;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        safeRoundRect(ctx, p.x - 3.6 * sc, p.y - len * 0.55, 7.2 * sc, len, 3.6 * sc);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        safeRoundRect(ctx, p.x - 1.5 * sc, p.y - len * 0.45, 3.0 * sc, len * 0.8, 1.5 * sc);
        ctx.fill();
      } else if (b.style === 'wingman_bolt') {
        const len = 18 * sc;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - len * 0.6);
        ctx.lineTo(p.x + 4.2 * sc, p.y + len * 0.4);
        ctx.lineTo(p.x, p.y + len * 0.15);
        ctx.lineTo(p.x - 4.2 * sc, p.y + len * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y - len * 0.15, safeR(2.0 * sc), 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'ap_shell') {
        const len = 22 * sc;
        const g = ctx.createLinearGradient(p.x, p.y - len * 0.5, p.x, p.y + len * 0.8);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, '#fbbf24');
        g.addColorStop(0.75, '#ef4444');
        g.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, safeR(4.6 * sc), safeR(len * 0.58), 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'pulse' || b.style === 'dual' || b.style === 'gatling') {
        const len = (b.style === 'gatling' ? 22 : 15) * sc;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, safeR(2.8 * sc), safeR(len * 0.56), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - len * 0.16, safeR(1.5 * sc), safeR(len * 0.28), 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'shotgun') {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, safeR(3.6 * sc), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (b.style === 'rocket' || b.style === 'mlrs' || b.style === 'heli_missile') {
        const rw = (b.style === 'rocket' ? 5.2 : 4.2) * sc;
        const rh = (b.style === 'rocket' ? 16 : 13) * sc;
        ctx.fillStyle = b.color;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        safeRoundRect(ctx, p.x - rw * 0.5, p.y - rh * 0.5, rw, rh, 2.5 * sc);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(p.x, p.y + rh * 0.62, safeR(3.0 * sc), 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'tank_shell') {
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
        const len = 30 * sc;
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
      ctx.globalAlpha = p.shape === 'smoke' ? a * 0.45 : a;

      if (p.shape === 'skull') {
        // Crisp cartoon pop-skull icon on kills!
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        const r = safeR(p.r * (0.7 + 0.35 * a));
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, -r * 0.15, safeR(r * 0.72), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(-r * 0.36, r * 0.25, r * 0.72, r * 0.38);
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(-r * 0.26, -r * 0.18, safeR(r * 0.18), 0, Math.PI * 2);
        ctx.arc(r * 0.26, -r * 0.18, safeR(r * 0.18), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'shard') {
        ctx.fillStyle = p.color;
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
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, p.r, p.r);
      } else if (p.shape === 'smoke') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, safeR(p.r * (1.35 - a * 0.4)), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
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
      ctx.lineWidth = 3.2;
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
    // 1. 3-Phase Boss Segmented Armor HP Bar (+ Phase 2 Violet-Gold Shield Bar!)
    if (state === 'playing' && boss && !boss.dead) {
      const bw = Math.min(W - 18, 360);
      const bh = 18;
      const bx = (W - bw) * 0.5;
      const by = 10;
      const ratio = clamp(boss.hp / boss.maxHp, 0, 1);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = boss.phase === 2 && boss.shieldHp > 0 ? '#c084fc' : boss.phase === 3 ? '#facc15' : '#ef4444';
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

      // Phase Threshold Markers at 35% (P3) and 70% (P2 Shield Lock)
      [0.35, 0.70].forEach(mark => {
        const mx = bx + bw * mark;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(mx, by + 1);
        ctx.lineTo(mx, by + bh - 1);
        ctx.stroke();
      });

      // Phase 2 Violet-Gold Shield Bar underneath HP bar!
      if (boss.phase === 2 && boss.shieldHp > 0) {
        const sRatio = clamp(boss.shieldHp / boss.shieldMaxHp, 0, 1);
        const sby = by + bh + 4;
        const sbh = 10;
        ctx.fillStyle = 'rgba(30, 16, 56, 0.9)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, bx + 10, sby, bw - 20, sbh, 999);
        ctx.fill();
        ctx.stroke();

        const sFill = Math.max(0, (bw - 24) * sRatio);
        if (sFill > 1) {
          const sg = ctx.createLinearGradient(bx + 12, 0, bx + bw - 12, 0);
          sg.addColorStop(0, '#a855f7');
          sg.addColorStop(0.55, '#e879f9');
          sg.addColorStop(1, '#fde047');
          ctx.fillStyle = sg;
          ctx.beginPath();
          safeRoundRect(ctx, bx + 12, sby + 1.5, sFill, sbh - 3, 999);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 1b. Active Easter Egg / Phase 3 Overload Mini Pill (Top-Left inside Canvas)
    const activeBuffPill = neonCritTimer > 0
      ? { txt: `🪩 霓虹100%暴击 ${neonCritTimer.toFixed(1)}s`, col: '#f0abfc' }
      : colaFrenzyTimer > 0
        ? { txt: `🥤 冰阔落2×连射 ${colaFrenzyTimer.toFixed(1)}s`, col: '#fde047' }
        : (state === 'playing' && boss && !boss.dead && boss.phase === 3)
          ? { txt: '🔥 18:00 过载火力 +25%', col: '#fde047' }
          : null;
    if (activeBuffPill) {
      ctx.save();
      ctx.font = '900 11px -apple-system, "PingFang SC", sans-serif';
      const pw = ctx.measureText(activeBuffPill.txt).width + 14;
      const py = boss && !boss.dead ? (boss.phase === 2 && boss.shieldHp > 0 ? 48 : 36) : 10;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = activeBuffPill.col;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      safeRoundRect(ctx, 9, py, pw, 22, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = activeBuffPill.col;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeBuffPill.txt, 16, py + 11.5);
      ctx.restore();
    }

    // 2. Live Multi-Kill Combo Pill (Top-Right inside Canvas)
    if (state === 'playing' && comboKills >= 5 && comboTimer > 0) {
      const a = clamp(comboTimer * 1.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      const txt = `🔥 ${comboKills}连杀`;
      ctx.font = '900 12px ui-monospace, "PingFang SC", sans-serif';
      const cw = ctx.measureText(txt).width + 16;
      const cx = W - cw - 9;
      const cy = boss && !boss.dead ? 36 : 10;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = comboKills >= 25 ? '#fde047' : '#fb923c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      safeRoundRect(ctx, cx, cy, cw, 22, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, cx + cw * 0.5, cy + 11.5);
      ctx.restore();
    }

    // 3. Dramatic Floating Evolution / Friendly Toast Badge
    if (upgradeBadge) {
      const a = clamp(Math.min(upgradeBadge.life * 2.6, (upgradeBadge.maxLife - upgradeBadge.life) * 9 + 0.15), 0, 1);
      const tw = Math.min(W - 18, 344);
      const th = 50;
      const tx = (W - tw) * 0.5;
      const ty = H * 0.27;
      const border = upgradeBadge.tone === 'good'
        ? '#fde047'
        : upgradeBadge.tone === 'neutral'
          ? '#38bdf8'
          : upgradeBadge.tone === 'soft'
            ? '#a5b4fc'
            : upgradeBadge.tone === 'boss'
              ? '#f97316'
              : '#f87171';
      const bg = upgradeBadge.tone === 'soft'
        ? 'rgba(22, 27, 56, 0.94)'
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
      ctx.font = `900 ${W < 360 ? 12.2 : 13.8}px -apple-system, "PingFang SC", sans-serif`;
      ctx.fillText(upgradeBadge.title, W * 0.5, ty + 18, tw - 18);
      ctx.fillStyle = border;
      ctx.font = '700 11px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(upgradeBadge.sub, W * 0.5, ty + 35, tw - 18);
      ctx.restore();
    }

    // 4. First-move cue (hidden while Trivia Gate is active so sightline stays 100% clean)
    if (state === 'playing' && !movedOnce && !(activeGate && !activeGate.resolved)) {
      const cueY = Math.round(H * 0.55);
      ctx.save();
      ctx.globalAlpha = 0.78 + 0.2 * Math.sin(time * 5);
      ctx.fillStyle = 'rgba(11, 18, 34, 0.86)';
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      safeRoundRect(ctx, W * 0.5 - 122, cueY - 11, 244, 22, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 11px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀ 滑屏拖动 或 点下方切道键打门发育 ▶', W * 0.5, cueY + 0.5);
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

  function tryGateSprint() {
    if (state !== 'playing' || userPaused || roulettePaused) return false;
    if (!activeGate || activeGate.resolved || gateSprintMode) return false;
    ensureAudio();
    bulletTimeTimer = 0;
    gateSprintMode = true;
    timeScale = 1.0;
    setCabinetBulletTimeClass(false);
    sfxGateSprint();
    addShake(4.2);
    triggerFlash('rgba(56, 189, 248, 1)', 0.16);
    syncMidQuizBanner(true);
    return true;
  }

  function selectLaneQuick(laneIdx) {
    if (state !== 'playing' || userPaused || roulettePaused) return;
    ensureAudio();
    movedOnce = true;
    const idx = clamp(laneIdx, 0, 2);
    const curLane = getLaneIndex(playerX);
    if (idx === curLane && activeGate && !activeGate.resolved) {
      tryGateSprint();
      return;
    }
    targetX = LANE_CENTERS[idx];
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
    } else if (e.code === 'Digit4' && activeGate && !activeGate.resolved) {
      e.preventDefault();
      triggerOptionDRoulette(activeGate);
    } else if (
      (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'ArrowUp')
      && activeGate && !activeGate.resolved
    ) {
      e.preventDefault();
      tryGateSprint();
    }
  });

  midQuizEl.addEventListener('pointerdown', e => {
    const btn = e.target.closest('#br-mq-sprint-btn');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    tryGateSprint();
  });
  midQuizEl.addEventListener('click', e => {
    const btn = e.target.closest('#br-mq-sprint-btn');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.detail === 0) tryGateSprint();
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  });

  // Route Selection Cards on Start Overlay
  function selectOpeningRoute(routeId) {
    if (!ROUTES[routeId]) return;
    selectedRoute = routeId;
    const cfg = ROUTES[routeId];
    routeCardBtns.forEach(btn => {
      const active = btn.getAttribute('data-route') === routeId;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (routeDescEl) routeDescEl.textContent = cfg.desc;
    if (state === 'idle') {
      squadCount = cfg.startSquad;
      maxSquadReached = cfg.startSquad;
      syncHud(true);
    }
    sfxLaneClick();
  }

  routeCardBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      ensureAudio();
      selectOpeningRoute(btn.getAttribute('data-route'));
    });
  });

  // UI Buttons
  startBtn.addEventListener('click', resetToPlaying);
  restartBtn.addEventListener('click', resetToPlaying);
  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', togglePause);
  pauseRestartBtn.addEventListener('click', () => {
    userPaused = false;
    pauseOverlay.hidden = true;
    startOverlay.hidden = false;
    state = 'idle';
    activeGate = null;
    bulletTimeTimer = 0;
    gateSprintMode = false;
    timeScale = 1.0;
    setCabinetBulletTimeClass(false);
    squadCount = getStartSquadForRoute();
    seedIdleBackdrop();
    syncGateControls(null);
    syncMidQuizBanner(true);
    syncHud();
    renderTopBanner(true);
  });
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

  // Scenic V5 Idle Preview behind Start Card: dense horde + shootable gates + 6-trooper squad!
  function seedIdleBackdrop() {
    enemies = [];
    for (let r = 0; r < 3; r++) {
      for (let c = -1; c <= 1; c++) {
        enemies.push({
          type: (r === 0 && c === 0) ? 'brute' : (r === 1 && c === -1) ? 'shield' : 'zombie',
          lane: c + 1,
          wx: clamp(c * 0.62 + (r - 1) * 0.14, -0.88, 0.88),
          baseWx: LANE_CENTERS[c + 1],
          wz: 0.16 + r * 0.075,
          hp: 40,
          maxHp: 40,
          speed: 0,
          radius: 0.09,
          shieldDmg: 25,
          score: 10,
          phase: r + c,
          hitFlash: 0,
          shieldFlash: 0,
        });
      }
    }
    shootGates = [
      { lane: 0, wx: LANE_CENTERS[0], wz: 0.44, vz: 0, kind: 'squad', val: 3, maxVal: 6, stepSize: 1, hitAccum: 0, hitsPerTick: 4, hitFlash: 0, jiggle: 0, collected: false },
      { lane: 2, wx: LANE_CENTERS[2], wz: 0.44, vz: 0, kind: 'tier', val: -1, maxVal: 3, stepSize: 1, hitAccum: 1.5, hitsPerTick: 4, hitFlash: 0, jiggle: 0, collected: false },
    ];
    barrels = [
      { lane: 1, wx: LANE_CENTERS[1], wz: 0.36, hp: 24, maxHp: 24, vz: 0, reward: { type: 'squad', amount: 3, label: '👥 +3 队友', icon: '👥' }, hitFlash: 0, jiggle: 0 },
    ];
  }

  seedIdleBackdrop();
  syncHud();
  syncLaneButtons(true);
  syncGateControls(null);
  renderTopBanner(true);
  if (!host.hidden) startLoop();
})();
