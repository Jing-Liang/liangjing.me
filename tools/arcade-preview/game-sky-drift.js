(() => {
  'use strict';

  const host = document.getElementById('panel-sky-drift');
  if (!host) return;

  const EXPLORE_DURATION = 120;

  // =========================================================================
  // 1. DATA TABLES: 6 City Transformation Tiers (Lv.0 -> Lv.6),
  //    6 Distinct Creature Evolution Forms (Lv.1 -> Lv.6),
  //    4 Iconic Cities, and 6 Honest Boss Endings vs「褪色周一暗影鲸」
  // =========================================================================

  const CITY_TIERS = [
    { lv: 0, name: '沉睡灰雾', sub: '暮色薄雾笼罩远山，等待第一缕记忆微光…' },
    { lv: 1, name: '微光初醒', sub: '琥珀晨光划破天际，沿途暖黄路灯逐一点亮！' },
    { lv: 2, name: '地标拔地', sub: '标志性城市天际线拔地而起，万家暖窗与林荫绽放！' },
    { lv: 3, name: '繁花灯火', sub: '绚丽晚霞漫天，灯笼桥、繁花与游船/缆车鲜活穿梭！' },
    { lv: 4, name: '极光倾泻', sub: '恢弘多色北极光幕帘倾泻天穹，云端浮空神龛显现！' },
    { lv: 5, name: '星火满城', sub: '金灿烟花绽放天际，流星雨、水晶塔与光鲸翱翔云海！' },
    { lv: 6, name: '极境神域 MAX', sub: '圣殿级金色穹顶光环、双层彩虹极光与流金圣域圆满！' },
  ];

  const EVO_FORMS = [
    {
      lv: 1,
      name: '微光萤火虫',
      short: '萤火虫',
      icon: '🪲',
      needOrbs: 4,
      tailLen: 6,
      magBonus: 0,
      accent: '#a5f3fc',
      desc: '清透冰蓝小萤火 · 点状微光尾迹',
    },
    {
      lv: 2,
      name: '星尾光鱼',
      short: '星尾鱼',
      icon: '🐟',
      needOrbs: 4,
      tailLen: 10,
      magBonus: 22,
      accent: '#2dd4bf',
      desc: '青金流光天鱼 · 轻盈透翼与丝带双尾',
    },
    {
      lv: 3,
      name: '琉璃星蝶',
      short: '琉璃蝶',
      icon: '🦋',
      needOrbs: 4,
      tailLen: 13,
      magBonus: 42,
      accent: '#f472b6',
      desc: '绚丽彩绘琉璃巨翼 · 撒落洋红金星尘',
    },
    {
      lv: 4,
      name: '极光天马',
      short: '极光天马',
      icon: '🦄',
      needOrbs: 5,
      tailLen: 16,
      magBonus: 62,
      accent: '#fef08a',
      desc: '白金圣角飞马 · 羽翼展开与极光长鬃',
    },
    {
      lv: 5,
      name: '炽金星龙',
      short: '炽金星龙',
      icon: '🐉',
      needOrbs: 5,
      tailLen: 20,
      magBonus: 84,
      accent: '#fbbf24',
      desc: '蜿蜒多节东方神龙 · 双颗环绕金龙珠',
    },
    {
      lv: 6,
      name: '六翼究极体 · 蓝猫御光使',
      short: '蓝猫御光使',
      icon: '👑',
      needOrbs: 0,
      tailLen: 24,
      magBonus: 110,
      accent: '#fef08a',
      desc: '六翼圣辉棱镜光环 · 8.7kg 胖蓝猫并肩护航！',
    },
  ];

  // 4 Iconic Cities with distinct 7-state palettes (Lv.0..Lv.6) & bespoke landmarks
  const CITIES = [
    {
      id: 'banff',
      icon: '🏔️',
      short: '班夫雪峰',
      name: '班夫 · 卡尔加里雪峰',
      postcard: '/assets/travel/banff.webp',
      objPos: '50% 45%',
      ultName: '落基极光贯天斩',
      ultColors: ['#2dd4bf', '#38bdf8', '#c084fc'],
      skyTiers: [
        ['#1b212e', '#2a3242', '#3e4759', '#5a6375'], // Lv.0 沉睡灰雾
        ['#182542', '#2f3d63', '#7d5758', '#f0b676'], // Lv.1 微光初醒
        ['#0f1f40', '#1c4068', '#336c8a', '#74b0b0'], // Lv.2 地标拔地
        ['#19173e', '#442c66', '#9b4f78', '#f7a97c'], // Lv.3 繁花灯火
        ['#061126', '#0c2a4d', '#165875', '#3da69a'], // Lv.4 极光倾泻
        ['#050d24', '#132454', '#264b80', '#5eb8b0'], // Lv.5 星火满城
        ['#080d28', '#1d2761', '#4c4f94', '#f2cf7e'], // Lv.6 极境神域 MAX
      ],
      waterTiers: [
        ['#2a3240', '#161b24'],
        ['#3a3a4c', '#181f33'],
        ['#1d4963', '#0b1e32'],
        ['#4b345c', '#161430'],
        ['#115c6e', '#071a2e'],
        ['#165378', '#081833'],
        ['#2a6282', '#12183b'],
      ],
    },
    {
      id: 'kyoto',
      icon: '⛩️',
      short: '京都红枫',
      name: '京都 · 千本鸟居古都',
      postcard: '/assets/travel/kyoto.webp',
      objPos: '50% 55%',
      ultName: '千本红枫剑阵',
      ultColors: ['#fb7185', '#f97316', '#fde047'],
      skyTiers: [
        ['#22202b', '#33303d', '#494554', '#635e6e'],
        ['#271e3a', '#4d314d', '#a65e54', '#f2b879'],
        ['#24163d', '#63284f', '#c9524c', '#fbb26e'],
        ['#1f103b', '#752357', '#de4e64', '#ffd07d'],
        ['#0d1233', '#2d245c', '#733769', '#d47c80'],
        ['#0a0e2c', '#291c52', '#82325e', '#f59e6c'],
        ['#110c30', '#441f5e', '#b8426b', '#ffe18c'],
      ],
      waterTiers: [
        ['#2e2c36', '#18161f'],
        ['#473242', '#1e1624'],
        ['#612b40', '#211124'],
        ['#7a2f4b', '#261029'],
        ['#254863', '#0f1630'],
        ['#4c2d5c', '#18112e'],
        ['#6e3b63', '#1d1233'],
      ],
    },
    {
      id: 'paris',
      icon: '🗼',
      short: '巴黎塞纳',
      name: '巴黎 · 塞纳晚霞之城',
      postcard: '/assets/travel/paris.webp',
      objPos: '50% 45%',
      ultName: '塞纳流金光束',
      ultColors: ['#fbbf24', '#f472b6', '#fef08a'],
      skyTiers: [
        ['#1f2330', '#2f3444', '#464b5e', '#62687c'],
        ['#222344', '#493c66', '#a86b6c', '#f5c284'],
        ['#1d1c47', '#54356e', '#c96f7d', '#ffd096'],
        ['#1b1445', '#69347a', '#e06c88', '#ffdf9e'],
        ['#0b1336', '#213566', '#4a558c', '#c98da6'],
        ['#091030', '#242961', '#694485', '#f2aa91'],
        ['#101138', '#3a2d73', '#8f4f8e', '#ffe49e'],
      ],
      waterTiers: [
        ['#2d3140', '#161924'],
        ['#443a54', '#1a192e'],
        ['#59385d', '#1c1633'],
        ['#723f68', '#201638'],
        ['#204b6e', '#0d1936'],
        ['#433569', '#161536'],
        ['#624678', '#1c183d'],
      ],
    },
    {
      id: 'shenzhen',
      icon: '🌃',
      short: '深圳湾区',
      name: '深圳 · 湾区海天之城',
      postcard: '/assets/travel/shenzhen.webp',
      objPos: '50% 48%',
      ultName: '湾区星轨超新星',
      ultColors: ['#38bdf8', '#facc15', '#f472b6'],
      skyTiers: [
        ['#19202d', '#283140', '#3d4759', '#576275'],
        ['#162442', '#2d4169', '#8a615c', '#f2bd7c'],
        ['#0c1e42', '#184275', '#2b709c', '#69b5c4'],
        ['#161642', '#4a2c70', '#b84c82', '#ffb87d'],
        ['#051129', '#0c2c57', '#145c85', '#34b5b0'],
        ['#060d29', '#14265c', '#2b4d91', '#69c2c9'],
        ['#090e2e', '#232b6e', '#594fa3', '#fce08b'],
      ],
      waterTiers: [
        ['#252e3d', '#121824'],
        ['#343c54', '#141c30'],
        ['#15496e', '#091d33'],
        ['#463263', '#141533'],
        ['#0f5d78', '#061a30'],
        ['#164d7d', '#081836'],
        ['#285d8a', '#10193d'],
      ],
    },
  ];

  // 6 Choreographed Boss Endings vs「褪色周一暗影鲸」— ZERO fake percentiles!
  // Ranked strictly & honestly by (cityTier [0..6] + evoLevel [1..6] + shieldBonus [0..1])
  const BOSS_ENDINGS = [
    {
      id: 'E6',
      minScore: 11,
      icon: '👑',
      title: '光翼贯天 · 暗影鲸化作星辰！',
      shortCallout: '👑 究极神域共振！褪色周一暗影鲸化作漫天星辰！',
      shortDesc: '六翼极境与满级圣域共鸣，将周一暗影鲸轰成了璀璨星海！',
    },
    {
      id: 'E5',
      minScore: 9,
      icon: '✨',
      title: '极光净世 · 暗影鲸乖乖入眠！',
      shortCallout: '✨ 极光净化成功！暗影鲸变成打呼噜的云朵鲸！',
      shortDesc: '绚丽极光抚平了所有 99+ 焦虑，暗影鲸缩成软绵绵的云朵入睡！',
    },
    {
      id: 'E4',
      minScore: 7,
      icon: '🐱',
      title: '蓝猫压顶 · 惊险绝杀周一！',
      shortCallout: '🐱 8.7kg 胖蓝猫天降正义！一屁股坐晕暗影鲸！',
      shortDesc: '千钧一发之际，8.7kg 胖蓝猫从天而降一屁股坐晕周一暗影鲸！',
    },
    {
      id: 'E3',
      minScore: 5,
      icon: '💥',
      title: '崩掉鲸牙 · 惜败 99+ 巨浪！',
      shortCallout: '💥 漂亮！打飞暗影鲸两颗大门牙，惜败于 99+ 浪潮！',
      shortDesc: '拼尽全力崩飞暗影鲸两颗大门牙，再多进化一阶就能彻底翻盘！',
    },
    {
      id: 'E2',
      minScore: 3,
      icon: '💨',
      title: '星尾滑溜 · 战略撤回被窝！',
      shortCallout: '💨 战术评估完毕！丝滑掉头战略性逃回暖和被窝！',
      shortDesc: '果断识别战力差距，一个华丽摆尾撤回温暖被窝，睡醒再战！',
    },
    {
      id: 'E1',
      minScore: 0,
      icon: '📅',
      title: '萤火勇闯 · 喜提 8:30 早会彩蛋！',
      shortCallout: '📅 小萤火虫勇敢喷出 3px 火星，被装进 8:30 周一早会！',
      shortDesc: '勇气满分但体型迷你，喜提隐藏彩蛋「8:30 周一全员早会」泡泡！',
    },
  ];

  // =========================================================================
  // 2. SAFE MATH, COLOR & CANVAS HELPERS
  // =========================================================================

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const safeR = r => Math.max(0.5, Number.isFinite(r) ? r : 0.5);

  const hexCache = new Map();
  function hexToRgb(hex) {
    let c = hexCache.get(hex);
    if (!c) {
      const v = parseInt(hex.slice(1), 16);
      c = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
      hexCache.set(hex, c);
    }
    return c;
  }
  function mixHex(h1, h2, t) {
    const a = hexToRgb(h1);
    const b = hexToRgb(h2);
    const u = clamp(t, 0, 1);
    return `rgb(${Math.round(lerp(a[0], b[0], u))},${Math.round(lerp(a[1], b[1], u))},${Math.round(lerp(a[2], b[2], u))})`;
  }
  function sampleTierHex(tiers, envVis, idx) {
    const lv = clamp(envVis, 0, 6);
    const lo = Math.floor(lv);
    const hi = Math.min(6, lo + 1);
    return mixHex(tiers[lo][idx], tiers[hi][idx], lv - lo);
  }
  function roundRectPath(g, x, y, w, h, r) {
    const rad = Math.min(Math.max(0, r), w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.lineTo(x + w - rad, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rad);
    g.lineTo(x + w, y + h - rad);
    g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    g.lineTo(x + rad, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rad);
    g.lineTo(x, y + rad);
    g.quadraticCurveTo(x, y, x + rad, y);
    g.closePath();
  }
  function escHtml(s) {
    return window.LJQuizCore ? window.LJQuizCore.escapeHtml(s) : String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // =========================================================================
  // 3. UNIFIED 72-QUESTION SESSION (window.LJQuizCore)
  // =========================================================================

  let quizSession = null;
  function getQuizSession() {
    if (!quizSession && window.LJQuizCore) {
      quizSession = window.LJQuizCore.createSession({
        gameId: 'sky-drift',
        gameName: '🕊️ 云海漫游 · 极光进化版',
      });
    }
    return quizSession;
  }

  // =========================================================================
  // 4. WEB AUDIO ENGINE (Celesta Chimes, Digimon Fanfare, City Shockwave, Boss)
  // =========================================================================

  let sfxOn = true;
  let actx = null;
  let reverbBus = null;
  const SCALE = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51];

  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
        const d1 = actx.createDelay(1.0);
        const fb = actx.createGain();
        const wet = actx.createGain();
        const lpf = actx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 3400;
        d1.delayTime.value = 0.24;
        fb.gain.value = 0.28;
        wet.gain.value = 0.26;
        d1.connect(lpf);
        lpf.connect(wet);
        d1.connect(fb);
        fb.connect(d1);
        wet.connect(actx.destination);
        reverbBus = d1;
      }
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      return { ctx: actx, bus: reverbBus };
    } catch {
      return null;
    }
  }

  function playBell(freq, vol = 0.06, dur = 1.1, delay = 0, wave = 'sine') {
    const a = getAudio();
    if (!a) return;
    try {
      const { ctx: c, bus } = a;
      const t = c.currentTime + delay;
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      const g = c.createGain();
      const g2 = c.createGain();
      o1.type = wave;
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq, t);
      o2.frequency.setValueAtTime(freq * 2, t);
      g2.gain.value = 0.15;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
      o1.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(c.destination);
      if (bus) g.connect(bus);
      o1.start(t);
      o2.start(t);
      o1.stop(t + dur + 0.04);
      o2.stop(t + dur + 0.04);
    } catch {}
  }

  function playEatChime(comboIdx) {
    playBell(SCALE[comboIdx % SCALE.length], 0.055, 0.85, 0);
  }
  function playResonanceChord(cIdx) {
    const root = SCALE[2 + (cIdx % 4)];
    playBell(root, 0.072, 1.4, 0);
    playBell(root * 1.5, 0.048, 1.6, 0.055);
    playBell(root * 2, 0.036, 1.8, 0.11);
  }
  function playEvoFanfare() {
    const notes = [369.99, 440.0, 587.33, 659.25, 739.99, 880.0, 1174.66, 1479.98];
    notes.forEach((f, i) => playBell(f, 0.08, 1.85, i * 0.095, i > 4 ? 'triangle' : 'sine'));
  }
  function playCityUpgradeFanfare(newTier) {
    const notes = newTier >= 4
      ? [293.66, 440, 587.33, 739.99, 880, 1174.66, 1479.98]
      : [329.63, 440, 587.33, 739.99, 987.77];
    notes.forEach((f, i) => playBell(f, 0.075, 1.8, i * 0.075));
  }
  function playSoftMiss() {
    playBell(340, 0.06, 0.35, 0, 'triangle');
    playBell(255, 0.055, 0.45, 0.12, 'triangle');
  }
  function playBossClashSfx(endingId) {
    playBell(146.83, 0.09, 1.0, 0, 'sawtooth');
    playBell(220.0, 0.07, 1.1, 0.25, 'triangle');
    playBell(329.63, 0.075, 1.2, 0.65, 'triangle');
    playBell(440.0, 0.07, 1.2, 1.2, 'sine');
    if (endingId === 'E6' || endingId === 'E5') {
      [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((f, i) => playBell(f, 0.085, 2.0, 2.2 + i * 0.08));
    } else if (endingId === 'E4') {
      playBell(196.0, 0.095, 0.45, 2.25, 'sawtooth');
      [440, 587.33, 739.99, 880].forEach((f, i) => playBell(f, 0.075, 1.5, 2.45 + i * 0.09));
    } else {
      playBell(329.63, 0.06, 0.45, 2.25, 'triangle');
      playBell(246.94, 0.06, 0.55, 2.45, 'triangle');
      playBell(196.0, 0.065, 0.7, 2.65, 'triangle');
    }
  }

  // =========================================================================
  // 5. MOUNT DECLUTTERED MOBILE-FIRST DOM (.sd-*)
  // =========================================================================

  host.innerHTML = `
    <div class="sd-root">
      <header class="sd-topbar">
        <div class="sd-top-left">
          <div class="sd-brand">
            <span class="sd-orb-dot" aria-hidden="true"></span>
            <span class="sd-brand-title">云海漫游 · 极光进化</span>
          </div>
          <div class="sd-city-picker">
            <select id="sd-city-select" class="sd-city-select" aria-label="选择本局舞台城市">
              ${CITIES.map((c, i) => `<option value="${i}">${c.icon} ${c.short}</option>`).join('')}
            </select>
            <span class="sd-city-caret" aria-hidden="true">▾</span>
          </div>
        </div>
        <div class="sd-top-badges">
          <span class="sd-stat-pill is-city" id="sd-pill-city" title="城市6档视觉蜕变进度">
            <span>城市</span><strong>Lv.0/6</strong>
          </span>
          <span class="sd-stat-pill is-evo" id="sd-pill-evo" title="当前数码进化形态">
            <strong>Lv.1/6</strong><span class="sd-hide-sm">萤火虫</span>
          </span>
          <button type="button" id="sd-sfx-btn" class="sd-tool-btn is-on" aria-label="音效开关">🎵<span class="sd-hide-sm"> 钟琴</span></button>
          <button type="button" id="sd-restart-btn" class="sd-tool-btn" aria-label="重新开局">↺<span class="sd-hide-sm"> 重开</span></button>
        </div>
      </header>

      <div class="sd-stage-shell">
        <div class="sd-canvas-wrap" id="sd-canvas-wrap">
          <canvas id="sd-canvas" class="sd-canvas"></canvas>

          <div class="sd-hud-top" id="sd-hud-top">
            <div class="sd-hud-left-group">
              <button type="button" class="sd-evo-meter" id="sd-evo-meter" title="点击飞向进化星环或吸星">
                <span class="sd-evo-label" id="sd-evo-label">✨星光</span>
                <div class="sd-evo-track"><div class="sd-evo-fill" id="sd-evo-fill"></div></div>
                <span class="sd-evo-num" id="sd-evo-num">0/4</span>
              </button>
              <button type="button" class="sd-city-meter" id="sd-city-meter" title="点击飞向暖金风景记忆光柱">
                <span class="sd-city-meter-label" id="sd-city-meter-label">🏙️ 沉睡灰雾</span>
                <span class="sd-tier-ticks" id="sd-tier-ticks">
                  ${[1, 2, 3, 4, 5, 6].map(n => `<i class="sd-tier-tick" data-tick="${n}"></i>`).join('')}
                </span>
              </button>
            </div>
            <div class="sd-hud-right">
              <span class="sd-shield-pill" id="sd-shield-pill" hidden>🛡️×1</span>
              <span class="sd-timer-pill" id="sd-timer-pill">⏱ 120s</span>
            </div>
          </div>

          <div class="sd-hud-bottom" id="sd-hud-bottom">
            <div class="sd-bottom-left">
              <div class="sd-joystick" id="sd-joystick" aria-label="虚拟摇杆">
                <div class="sd-joystick-ring"></div>
                <div class="sd-joystick-knob" id="sd-joystick-knob"></div>
              </div>
              <button type="button" id="sd-call-btn" class="sd-call-btn">✨ 吸星</button>
            </div>
            <div class="sd-control-hint" id="sd-control-hint">单指滑动或摇杆飞翔 · 碰暖金光柱升城市6档 · 吸星满格出冰蓝进化星环！</div>
            <button type="button" id="sd-boss-btn" class="sd-boss-btn">⚔️ 迎战云海 Boss</button>
          </div>

          <div id="sd-toast" class="sd-toast" hidden></div>

          <div id="sd-cover" class="sd-cover">
            <div class="sd-cover-card">
              <div class="sd-cover-kicker">SKY DRIFT V6 · 6 档世界蜕变 × 6 阶数码进化</div>
              <h2>唤醒 6 档瑰丽城市 · 进化 6 大奇幻形态<br/>迎战「褪色周一暗影鲸」</h2>
              <div class="sd-orb-legend">
                <div class="sd-legend-chip is-gold">
                  <span>🏙️</span>
                  <div>
                    <strong>暖金风景记忆光柱</strong>
                    <span>城市 0→6 档剧变 · 高难题直连 +2 档</span>
                  </div>
                </div>
                <div class="sd-legend-chip is-cyan">
                  <span>🧬</span>
                  <div>
                    <strong>冰蓝进化星环</strong>
                    <span>吸 4 颗星光现身 · 萤火虫→星龙→六翼蓝猫</span>
                  </div>
                </div>
              </div>
              <div class="sd-cover-cities" id="sd-cover-cities">
                ${CITIES.map((c, i) => `
                  <button type="button" class="sd-cover-city-btn${i === 0 ? ' is-picked' : ''}" data-city="${i}">
                    <span class="sd-cover-city-thumb"><img src="${c.postcard}" alt="${c.short}" style="object-position:${c.objPos}" loading="lazy" /></span>
                    <strong>${c.icon} ${c.short}</strong>
                    <small>${c.ultName}</small>
                  </button>
                `).join('')}
              </div>
              <button type="button" id="sd-start-btn" class="sd-primary-btn">✨ 选定「班夫雪峰」· 启程漫游</button>
            </div>
          </div>

          <div id="sd-quiz-modal" class="sd-modal ljq-dark" hidden role="dialog" aria-modal="true"></div>
        </div>
      </div>
    </div>
  `;

  // =========================================================================
  // 6. DOM REFS & CORE STATE
  // =========================================================================

  const wrap = document.getElementById('sd-canvas-wrap');
  const canvas = document.getElementById('sd-canvas');
  const ctx = canvas.getContext('2d');
  const coverEl = document.getElementById('sd-cover');
  const quizModal = document.getElementById('sd-quiz-modal');
  const toastEl = document.getElementById('sd-toast');
  const citySelect = document.getElementById('sd-city-select');
  const hudTopEl = document.getElementById('sd-hud-top');
  const hudBottomEl = document.getElementById('sd-hud-bottom');
  const joyEl = document.getElementById('sd-joystick');
  const joyKnob = document.getElementById('sd-joystick-knob');

  let W = 800;
  let H = 450;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  // Modes: 'cover' | 'gliding' | 'quiz' | 'evolving' | 'boss' | 'result'
  let mode = 'cover';
  let cityIdx = 0;
  let time = 0;
  let scrollX = 0;
  let lastTs = 0;
  let rafId = null;
  let toastTimer = null;

  // Progression State
  let timeLeft = EXPLORE_DURATION;
  let evoStage = 0;      // 0..5 => Lv.1..Lv.6
  let evoEnergy = 0;     // orbs collected toward spawning Evolution Ring
  let totalOrbsEaten = 0;
  let chimeCombo = 0;
  let shieldCount = 0;   // granted by Hard Evolution quizzes!
  let pendingBossAuto = false;
  let peakPrompted = false;

  // Per-city tier state (0..6)
  let cityState = CITIES.map(() => ({ tier: 0, envVis: 0 }));

  // Cinematics
  let evoAnim = null;          // 1.55s Digimon Evolution Cinematic
  let cityUpgradeAnim = null;  // 1.35s Sweeping Golden City Tier-Up Shockwave + Poetic Callout
  let bossAnim = null;         // 3.6s Boss Battle vs 褪色周一暗影鲸
  let bossSnapshotCanvas = null;

  // Player & Multi-Segment Trail / Dragon Spine
  const MAX_TAIL_NODES = 30;
  const player = {
    x: 160,
    y: 200,
    vx: 0,
    vy: 0,
    tx: 160,
    ty: 200,
    flap: 0,
    glow: 1,
    eatPulse: 0,
    ahogeTimer: 0,
    autoTarget: null, // 'city' | 'evo' | null
  };
  const tail = Array.from({ length: MAX_TAIL_NODES }, () => ({ x: 160, y: 200 }));

  // Trigger Orb 1: Warm Gold City Memory Pillar (城市唤醒题)
  const cityOrb = {
    x: 620,
    y: 165,
    targetX: 600,
    targetY: 165,
    pulse: 0,
    cooldown: 0,
    guideBeam: 0,
  };

  // Trigger Orb 2: Electric Cyan/Violet Evolution Ring (进化试炼题)
  const evoOrb = {
    active: false,
    x: 420,
    y: 190,
    targetX: 420,
    targetY: 190,
    cooldown: 0,
    spawnFlash: 0,
  };

  // World Entities
  let stars = [];
  let clouds = [];
  let starOrbs = [];
  let weather = [];
  let ripples = [];
  let sparks = [];
  let fireworks = [];
  let shootingStars = [];
  let spiritFlock = [];
  let skyWhales = [];
  let movingVehicles = [];
  let balloons = [];
  let stormCloud = null;

  // Controls
  const pointer = { down: false, lastTapTs: 0, lastTapX: 0, lastTapY: 0 };
  const joy = { active: false, pid: null, dx: 0, dy: 0 };
  const keys = new Set();

  const getCurrentForm = () => EVO_FORMS[clamp(evoStage, 0, EVO_FORMS.length - 1)];
  const getCurrentCity = () => CITIES[clamp(cityIdx, 0, CITIES.length - 1)];
  const getCurrentCityState = () => cityState[clamp(cityIdx, 0, CITIES.length - 1)];
  const getEndingForProgress = () => {
    const cst = getCurrentCityState();
    const score = cst.tier + (evoStage + 1) + (shieldCount > 0 ? 1 : 0);
    return BOSS_ENDINGS.find(e => score >= e.minScore) || BOSS_ENDINGS[BOSS_ENDINGS.length - 1];
  };

  // =========================================================================
  // 7. WORLD SEEDING & PARTICLES
  // =========================================================================

  function initStaticBackdrop() {
    stars = Array.from({ length: 145 }, (_, i) => ({
      nx: ((i * 73.137 + 11.3) % 100) / 100,
      ny: ((i * 41.791 + 5.7) % 66) / 100,
      r: i % 9 === 0 ? 2.2 : (i % 3 === 0 ? 1.4 : 0.85),
      phase: i * 1.17,
      speed: 1.4 + (i % 5) * 0.48,
      warm: i % 6 === 0,
    }));
    clouds = Array.from({ length: 10 }, (_, i) => ({
      x: (i / 10) * 1100,
      yFrac: 0.48 + (i % 3) * 0.075,
      rx: 66 + (i % 4) * 28,
      ry: 19 + (i % 3) * 8,
      puffs: 3 + (i % 3),
    }));
    movingVehicles = Array.from({ length: 3 }, (_, i) => ({
      x: 110 + i * 280,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 24 + i * 9,
      yOff: 16 + i * 15,
    }));
    balloons = Array.from({ length: 4 }, (_, i) => ({
      x: 120 + i * 210,
      yFrac: 0.22 + (i % 3) * 0.11,
      ph: i * 1.7,
      col1: ['#fb7185', '#facc15', '#38bdf8', '#c084fc'][i],
      col2: ['#fff1f2', '#fef9c3', '#e0f2fe', '#f3e8ff'][i],
    }));
    skyWhales = Array.from({ length: 2 }, (_, i) => ({
      x: i * 480 + 120,
      yFrac: 0.22 + i * 0.14,
      speed: 26 + i * 10,
      ph: i * 2.5,
      scale: 0.72 + i * 0.25,
    }));
  }

  function spawnOneOrb(xOverride) {
    const waterY = H * 0.76;
    return {
      x: xOverride !== undefined ? xOverride : W + 24 + Math.random() * 140,
      y: clamp(H * (0.16 + Math.random() * 0.50), 46, waterY - 34),
      vx: -38 - Math.random() * 26,
      ph: Math.random() * Math.PI * 2,
      mag: false,
    };
  }

  function resetSkyEntities() {
    starOrbs = Array.from({ length: 11 }, (_, i) => spawnOneOrb(W * (0.30 + (i / 11) * 0.92)));
    weather = Array.from({ length: 58 }, (_, i) => ({
      x: Math.random() * Math.max(W, 600),
      y: Math.random() * Math.max(H * 0.78, 320),
      r: 1.5 + Math.random() * 3.2,
      vx: -18 - Math.random() * 32,
      vy: 14 + Math.random() * 30,
      ph: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.8,
      depth: i % 3,
      hueIdx: i % 4,
    }));
    spiritFlock = Array.from({ length: 8 }, (_, i) => ({
      x: -40 - i * 56,
      y: H * (0.15 + (i % 3) * 0.11),
      ph: i * 1.12,
      speed: 64 + i * 8,
    }));
    shootingStars = [];
    fireworks = [];
    sparks = [];
    ripples = [];
    stormCloud = null;
  }

  function relocateCityOrb(immediate = false) {
    const waterY = H * 0.76;
    const tx = clamp(W * (0.58 + Math.random() * 0.28), W * 0.50, W - 56);
    const ty = clamp(H * (0.22 + Math.random() * 0.34), 60, waterY - 62);
    cityOrb.targetX = tx;
    cityOrb.targetY = ty;
    if (immediate) {
      cityOrb.x = W + 64;
      cityOrb.y = ty;
    }
  }

  function spawnEvolutionRing() {
    if (evoStage >= EVO_FORMS.length - 1 || evoOrb.active) return;
    const waterY = H * 0.76;
    // Place noticeably ahead/near player so player spots it immediately!
    const offset = player.x > W * 0.62 ? -155 : 160;
    const tx = clamp(player.x + offset, 72, W - 72);
    const ty = clamp(player.y + (player.y > waterY * 0.55 ? -58 : 52), 68, waterY - 64);
    evoOrb.active = true;
    evoOrb.targetX = tx;
    evoOrb.targetY = ty;
    evoOrb.x = tx;
    evoOrb.y = ty;
    evoOrb.cooldown = 0.35;
    evoOrb.spawnFlash = 1.0;

    playBell(659.25, 0.07, 1.0, 0);
    playBell(987.77, 0.075, 1.3, 0.09);
    spawnSparkBurst(tx, ty, 24, ['#67e8f9', '#a855f7', '#fef08a'], 1.25);
    ripples.push({ x: tx, y: ty, r: 10, maxR: 130, delay: 0, alpha: 0.9, color: '#67e8f9', width: 3.2 });
    showToast(`🧬 进化星环已降临！飞入冰蓝星环开启 Lv.${evoStage + 2}【${EVO_FORMS[evoStage + 1].name}】试炼！`, 'evo', 4200);
    updateHud();
  }

  function spawnSparkBurst(x, y, count, colorList, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.38;
      const spd = (36 + Math.random() * 130) * speedScale;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.65 + Math.random() * 0.7,
        maxLife: 1.35,
        r: 1.6 + Math.random() * 2.9,
        color: colorList[i % colorList.length],
      });
    }
  }

  function showToast(msg, variant = 'normal', duration = 3600) {
    toastEl.textContent = msg;
    toastEl.classList.remove('is-soft-wrong', 'is-evo', 'is-city');
    if (variant === 'wrong') toastEl.classList.add('is-soft-wrong');
    else if (variant === 'evo') toastEl.classList.add('is-evo');
    else if (variant === 'city') toastEl.classList.add('is-city');
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, duration);
  }

  // =========================================================================
  // 8. UI / HUD SYNC
  // =========================================================================

  function updateHud() {
    const form = getCurrentForm();
    const city = getCurrentCity();
    const cst = getCurrentCityState();
    const tierInfo = CITY_TIERS[clamp(cst.tier, 0, 6)];

    citySelect.value = String(cityIdx);
    document.getElementById('sd-pill-city').innerHTML = `<span>城市</span><strong>Lv.${cst.tier}/6</strong>`;
    document.getElementById('sd-pill-evo').innerHTML = `<strong>Lv.${form.lv}/6</strong><span class="sd-hide-sm">${form.short}</span>`;

    document.querySelectorAll('.sd-cover-city-btn').forEach(b => {
      b.classList.toggle('is-picked', Number(b.dataset.city) === cityIdx);
    });
    const startBtn = document.getElementById('sd-start-btn');
    if (startBtn) startBtn.textContent = `✨ 选定「${city.short}」· 启程漫游`;

    // Starlight -> Evolution Ring meter
    const evoMeter = document.getElementById('sd-evo-meter');
    const evoLabel = document.getElementById('sd-evo-label');
    const evoFill = document.getElementById('sd-evo-fill');
    const evoNum = document.getElementById('sd-evo-num');
    if (evoStage >= EVO_FORMS.length - 1) {
      evoMeter.classList.remove('is-ring-ready');
      evoLabel.textContent = '👑究极体';
      evoFill.style.width = '100%';
      evoNum.textContent = 'MAX';
    } else if (evoOrb.active) {
      evoMeter.classList.add('is-ring-ready');
      evoLabel.textContent = '🧬星环已现!';
      evoFill.style.width = '100%';
      evoNum.textContent = '点击飞入';
    } else {
      evoMeter.classList.remove('is-ring-ready');
      const need = form.needOrbs;
      const pct = clamp((evoEnergy / need) * 100, 0, 100);
      evoLabel.textContent = '✨星光';
      evoFill.style.width = `${pct.toFixed(1)}%`;
      evoNum.textContent = `${Math.floor(evoEnergy)}/${need}`;
    }

    // City 6-tier live tick meter
    document.getElementById('sd-city-meter-label').textContent = `🏙️ Lv.${cst.tier}/6 ${tierInfo.name}`;
    document.querySelectorAll('#sd-tier-ticks .sd-tier-tick').forEach(el => {
      const n = Number(el.dataset.tick);
      el.classList.toggle('is-lit', n <= cst.tier);
      el.classList.toggle('is-aurora', n >= 4 && n <= cst.tier);
    });

    // Shield pill
    const shieldPill = document.getElementById('sd-shield-pill');
    shieldPill.hidden = shieldCount <= 0;
    if (shieldCount > 0) shieldPill.textContent = `🛡️×${shieldCount}`;

    // Timer
    const timerPill = document.getElementById('sd-timer-pill');
    const sec = Math.max(0, Math.ceil(timeLeft));
    timerPill.textContent = `⏱ ${sec}s`;
    timerPill.classList.toggle('is-urgent', sec <= 15);

    // Boss readiness button
    const bossBtn = document.getElementById('sd-boss-btn');
    const isPeak = cst.tier >= 6 && evoStage >= 5;
    const isReady = cst.tier >= 2 || evoStage >= 1 || timeLeft <= 15;
    bossBtn.classList.toggle('is-ready', isReady);
    bossBtn.textContent = isPeak ? '👑 巅峰迎战 Boss!' : (isReady ? '⚔️ 迎战云海 Boss' : '⚔️ 提前迎战 Boss');

    // Desktop hint
    const hintEl = document.getElementById('sd-control-hint');
    if (isPeak) {
      hintEl.textContent = `👑 城市 Lv.6 极境神域 + 六翼究极蓝猫满配达成！随时点击右下角决战 Boss！`;
    } else if (evoOrb.active) {
      hintEl.textContent = `🧬 冰蓝进化星环已降临！飞入星环开启【进化试炼】，或追逐暖金光柱升城市！`;
    } else if (cst.tier < 6) {
      hintEl.textContent = `🏙️ 碰暖金光柱升「${CITY_TIERS[cst.tier + 1].name}」 · 吃 ${Math.max(1, form.needOrbs - Math.floor(evoEnergy))} 颗星光出冰蓝进化星环！`;
    } else {
      hintEl.textContent = `✨ 城市已达 Lv.6 极境神域！继续吸星冲刺满阶【六翼蓝猫御光使】！`;
    }

    const hideHud = mode === 'boss' || mode === 'evolving';
    hudTopEl.style.opacity = hideHud ? '0' : '1';
    hudBottomEl.style.opacity = hideHud ? '0' : '1';
    hudBottomEl.style.pointerEvents = hideHud ? 'none' : '';
  }

  // =========================================================================
  // 9. CORE GAMEPLAY FLOW: RUN START, QUIZZES (LJQuizCore), ROULETTE, EVOLVE
  // =========================================================================

  function closeQuizModal() {
    quizModal.hidden = true;
    quizModal.classList.remove('is-evo-quiz', 'is-city-quiz');
  }

  function selectCity(idx, switchLive = false) {
    cityIdx = clamp(idx, 0, CITIES.length - 1);
    if (mode === 'cover') {
      updateHud();
      return;
    }
    if (mode === 'boss' || mode === 'evolving' || mode === 'result') return;
    if (switchLive) {
      closeQuizModal();
      mode = 'gliding';
      relocateCityOrb(true);
      cityOrb.cooldown = 0.5;
      const c = getCurrentCity();
      const cst = getCurrentCityState();
      showToast(`${c.icon} 已切换舞台：${c.name}（Lv.${cst.tier}/6 ${CITY_TIERS[cst.tier].name}）`, 'normal', 2600);
      playResonanceChord(cityIdx);
      updateHud();
    }
  }

  function startRun() {
    closeQuizModal();
    resize();
    coverEl.hidden = true;
    mode = 'gliding';
    timeLeft = EXPLORE_DURATION;
    pendingBossAuto = false;
    peakPrompted = false;

    const sess = getQuizSession();
    if (sess) sess.reset();

    player.x = clamp(W * 0.24, 56, 175);
    player.y = H * 0.45;
    player.tx = player.x;
    player.ty = player.y;
    player.vx = 0;
    player.vy = 0;
    player.ahogeTimer = 0;
    player.autoTarget = null;
    tail.forEach((n, i) => { n.x = player.x - i * 6; n.y = player.y; });

    // Start genuinely at Lv.0 沉睡灰雾 so every single tier 0->6 transformation hits hard!
    cityState.forEach(s => { s.envVis = s.tier; });
    evoOrb.active = false;
    resetSkyEntities();
    relocateCityOrb(true);
    cityOrb.cooldown = 0.6;
    triggerResonance(true);
    updateHud();
    const c = getCurrentCity();
    showToast(`${c.icon} 进入「${c.short}」Lv.0 沉睡灰雾！碰暖金光柱唤醒城市，吸 4 颗星光出进化星环！`, 'normal', 3800);
    ensureLoop();
  }

  function resetAll(autoStart = false) {
    closeQuizModal();
    evoStage = 0;
    evoEnergy = 0;
    totalOrbsEaten = 0;
    chimeCombo = 0;
    shieldCount = 0;
    evoAnim = null;
    cityUpgradeAnim = null;
    bossAnim = null;
    bossSnapshotCanvas = null;
    stormCloud = null;
    evoOrb.active = false;
    cityState = CITIES.map(() => ({ tier: 0, envVis: 0 }));
    timeLeft = EXPLORE_DURATION;
    pendingBossAuto = false;
    peakPrompted = false;
    const sess = getQuizSession();
    if (sess) sess.reset();

    if (autoStart) {
      startRun();
    } else {
      coverEl.hidden = false;
      mode = 'cover';
      resetSkyEntities();
      updateHud();
      ensureLoop();
    }
  }

  function triggerResonance(quiet = false) {
    if (mode === 'cover') { startRun(); return; }
    if (mode !== 'gliding') return;

    const form = getCurrentForm();
    player.flap = 1.0;
    player.glow = 2.0;
    player.vy -= 30;

    const cols = ['rgba(255, 240, 178, 0.94)', 'rgba(103, 232, 249, 0.72)', 'rgba(192, 132, 252, 0.62)'];
    cols.forEach((col, i) => {
      ripples.push({
        x: player.x, y: player.y, r: 8,
        maxR: Math.max(W * 0.36, 175) + i * 36,
        delay: i * 0.075, alpha: 0.92 - i * 0.14, color: col, width: 2.8 - i * 0.5,
      });
    });

    spawnSparkBurst(player.x, player.y, 12, ['#fff8dc', '#fde08d', '#67e8f9'], 0.88);
    if (!quiet) playResonanceChord(cityIdx);
    else playBell(SCALE[3 + (cityIdx % 4)], 0.065, 1.2, 0);

    if (!quiet) {
      const pullR = Math.max(W * 0.50, 220) + form.magBonus + Math.min(totalOrbsEaten * 2.5, 65);
      starOrbs.forEach(o => {
        if (Math.hypot(o.x - player.x, o.y - player.y) < pullR) o.mag = true;
      });
    }

    if (getCurrentCityState().tier < 6) {
      cityOrb.pulse = 1.0;
      cityOrb.guideBeam = 1.0;
      ripples.push({
        x: cityOrb.x, y: cityOrb.y, r: 8, maxR: 108, delay: 0.14, alpha: 0.85,
        color: 'rgba(251, 191, 36, 0.88)', width: 2.1,
      });
    }
  }

  // ---- Apply City Tier-Up (+1 or +2) with Unmistakable 1.35s Golden Shockwave! ----
  function applyCityTierUpgrade(delta, fromHard, extraNote) {
    const cst = getCurrentCityState();
    const oldTier = cst.tier;
    const newTier = Math.min(6, oldTier + delta);
    if (newTier <= oldTier) return;

    cst.tier = newTier;
    const tierMeta = CITY_TIERS[newTier];

    cityUpgradeAnim = {
      t: 0,
      dur: 1.38,
      x: cityOrb.x,
      y: cityOrb.y,
      oldTier,
      newTier,
      tierName: tierMeta.name,
      tierSub: fromHard && (newTier - oldTier) >= 2
        ? `🔥 高难双倍暴击连升 +${newTier - oldTier} 档 · ${tierMeta.sub}`
        : tierMeta.sub,
    };

    player.flap = 1.25;
    player.glow = 2.4;
    playCityUpgradeFanfare(newTier);

    const fwCols = ['#fde047', '#38bdf8', '#fb7185', '#2dd4bf', '#c084fc'];
    const burstCnt = newTier >= 5 ? 8 : 5;
    for (let k = 0; k < burstCnt; k++) {
      fireworks.push({
        x: W * (0.12 + k * (0.76 / Math.max(1, burstCnt - 1))),
        y: H * (0.14 + (k % 2) * 0.14),
        maxR: 46 + Math.random() * 34,
        life: 1.4 + k * 0.1,
        maxLife: 1.5,
        color: fwCols[k % fwCols.length],
      });
    }
    spawnSparkBurst(cityOrb.x, cityOrb.y, 32, ['#fde047', '#fff8dc', '#38bdf8'], 1.5);

    if (newTier < 6) {
      relocateCityOrb(false);
      cityOrb.cooldown = 1.6;
    }

    const prefix = `✨ 城市蜕变 Lv.${newTier}/6：【${tierMeta.name}】已点亮！`;
    showToast(extraNote ? `${prefix} ${extraNote}` : prefix, 'city', 4400);
    updateHud();
    checkPeakAutoReady();
  }

  // ---- Start Unmistakable 1.55s Digimon Evolution Cinematic! ----
  function startDigimonEvolution(deltaStages, grantShield, fromHard) {
    closeQuizModal();
    evoOrb.active = false;
    evoEnergy = 0;
    const fromStage = evoStage;
    const toStage = Math.min(EVO_FORMS.length - 1, evoStage + deltaStages);
    if (grantShield) shieldCount += 1;

    mode = 'evolving';
    evoAnim = {
      t: 0,
      dur: 1.55,
      fromStage,
      toStage,
      switched: false,
      grantShield,
      fromHard,
      rays: Array.from({ length: 18 }, (_, i) => ({
        ang: (i / 18) * Math.PI * 2,
        len: 0.75 + (i % 3) * 0.2,
      })),
    };
    playEvoFanfare();
    updateHud();
  }

  function checkPeakAutoReady() {
    if (peakPrompted) return;
    if (getCurrentCityState().tier >= 6 && evoStage >= EVO_FORMS.length - 1) {
      peakPrompted = true;
      showToast('👑 满配神域达成！城市 Lv.6 + 六翼究极蓝猫齐聚，可立即点击「巅峰迎战 Boss」！', 'evo', 5200);
    }
  }

  // ---- Unified Quiz Modal (City Awakening OR Evolution Trial) using LJQuizCore ----
  function openUnifiedQuiz(kind) {
    const sess = getQuizSession();
    if (!sess) return;
    if (mode !== 'gliding') return;
    if (kind === 'city' && getCurrentCityState().tier >= 6) return;
    if (kind === 'evo' && evoStage >= EVO_FORMS.length - 1) return;

    const q = sess.next();
    if (!q) return;

    mode = 'quiz';
    keys.clear();
    pointer.down = false;
    joy.active = false;
    joy.dx = 0;
    joy.dy = 0;
    joyKnob.style.transform = 'translate(0,0)';
    player.autoTarget = null;

    const isHard = q.difficulty === 'hard';
    const diffPill = window.LJQuizCore.renderDiffPill(q.difficulty);
    const cst = getCurrentCityState();
    const curForm = getCurrentForm();

    let kicker = '';
    let title = '';
    let bannerLeft = '';
    let bannerRight = '';

    if (kind === 'city') {
      const jump = isHard ? 2 : 1;
      const targetTier = Math.min(6, cst.tier + jump);
      kicker = `🏙️ 城市唤醒题 · ${getCurrentCity().short}`;
      title = isHard
        ? `🔥 高难题暴击！答对直接连升 +${targetTier - cst.tier} 档！`
        : `点亮下一档风景：【${CITY_TIERS[targetTier].name}】`;
      bannerLeft = `当前 Lv.${cst.tier}/6 ${CITY_TIERS[cst.tier].name}`;
      bannerRight = `➔ Lv.${targetTier}/6 ${CITY_TIERS[targetTier].name}`;
      playBell(493.88, 0.07, 1.0, 0);
      playBell(739.99, 0.06, 1.2, 0.09);
    } else {
      const jump = isHard ? 2 : 1;
      const targetStage = Math.min(EVO_FORMS.length - 1, evoStage + jump);
      const nextForm = EVO_FORMS[targetStage];
      kicker = `🧬 进化试炼题 · ${q.category || '阿蓝档案'}`;
      title = isHard
        ? `🔥 高难超级进化！答对形态跃迁 + 送极光护盾！`
        : `星环充能完毕！准备进化为【${nextForm.name}】`;
      bannerLeft = `${curForm.icon} Lv.${curForm.lv} ${curForm.name}`;
      bannerRight = `➔ ${nextForm.icon} Lv.${nextForm.lv} ${nextForm.name}${isHard ? ' + 🛡️' : ''}`;
      playBell(587.33, 0.07, 1.1, 0);
      playBell(880.0, 0.065, 1.3, 0.08);
    }

    quizModal.classList.remove('is-city-quiz', 'is-evo-quiz');
    quizModal.classList.add(kind === 'city' ? 'is-city-quiz' : 'is-evo-quiz');

    quizModal.innerHTML = `
      <div class="sd-m-head">
        <div class="sd-m-badges">
          <span class="sd-m-kicker">${escHtml(kicker)}</span>
          ${diffPill}
        </div>
        <button type="button" class="sd-m-close" id="sd-q-close" aria-label="稍后再答">×</button>
      </div>
      <h3>${escHtml(title)}</h3>
      <div class="sd-upgrade-banner${isHard ? ' is-hard-bonus' : ''}">
        <span>${escHtml(bannerLeft)}</span>
        <strong>${escHtml(bannerRight)}</strong>
      </div>
      <p class="sd-m-q">${escHtml(q.q)}</p>
      <div class="sd-opts" id="sd-q-opts">
        ${q.options.map((optText, i) => {
          const isIdk = i === q.idkIndex;
          const letter = ['A', 'B', 'C', 'D'][i] || '';
          return `
            <button type="button" class="sd-opt-btn${isIdk ? ' ljq-idk-btn' : ''}" data-oi="${i}">
              <span>${letter}. ${escHtml(optText)}</span>
              ${isIdk ? '<span class="ljq-idk-tag">🎲 命运轮盘</span>' : ''}
            </button>
          `;
        }).join('')}
      </div>
    `;
    quizModal.hidden = false;

    document.getElementById('sd-q-close')?.addEventListener('click', () => {
      closeQuizModal();
      mode = 'gliding';
      if (kind === 'city') cityOrb.cooldown = 1.6;
      else evoOrb.cooldown = 1.8;
      updateHud();
    });

    quizModal.querySelectorAll('.sd-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosenIdx = Number(btn.dataset.oi);
        handleQuizChoice(kind, q, chosenIdx);
      });
    });
  }

  function handleQuizChoice(kind, q, chosenIdx) {
    const sess = getQuizSession();
    const isHard = q.difficulty === 'hard';

    // Option D: "我不知道 / 谁在乎" -> Visible Random Roulette via LJQuizCore!
    if (chosenIdx === q.idkIndex) {
      closeQuizModal();
      window.LJQuizCore.rollRoulette({
        gameEffects: {
          buff: {
            title: '极光暴走 · 直接进阶！',
            desc: '云海涌来神秘星流，直接免费推进 1 档进化/风景！',
          },
          neutral: {
            title: '云海静漂 · 保持原样',
            desc: '温柔的晚风吹过，无事发生，继续自在飞翔。',
          },
          penalty: {
            title: '灰雾回潮 · 能量微减',
            desc: '一片周一雾气挡路，星光能量回落少许，加油收集！',
          },
        },
        onComplete(res) {
          if (sess) sess.record(q, chosenIdx, res);
          if (res.kind === 'buff') {
            if (kind === 'city') {
              mode = 'gliding';
              applyCityTierUpgrade(1, false, '（🎲 极光暴走免费进阶！）');
            } else {
              startDigimonEvolution(1, false, false);
            }
          } else if (res.kind === 'neutral') {
            mode = 'gliding';
            if (kind === 'city') { relocateCityOrb(false); cityOrb.cooldown = 1.8; }
            else { evoOrb.cooldown = 2.0; }
            showToast('🌀 云海静漂 · 保持原样，继续自在飞翔～', 'normal', 3000);
            updateHud();
          } else {
            // Penalty: gentle mist sweeps sky, starlight dips slightly (never drops tier or form!)
            mode = 'gliding';
            stormCloud = { x: W + 90, y: H * 0.24, vx: -245, life: 3.0 };
            if (kind === 'evo') {
              evoOrb.active = false;
              const need = getCurrentForm().needOrbs || 4;
              evoEnergy = Math.max(0, Math.floor(need * 0.35));
            } else {
              evoEnergy = Math.max(0, evoEnergy - 1);
              relocateCityOrb(false);
              cityOrb.cooldown = 2.0;
            }
            playSoftMiss();
            showToast('🌫️ 灰雾回潮 · 星光能量微减，再收集几颗就能重新充能！', 'wrong', 3400);
            updateHud();
          }
          if (pendingBossAuto && mode === 'gliding') startBossCinematic();
        },
      });
      return;
    }

    // Standard Answer Check
    if (sess) sess.record(q, chosenIdx);
    const isRight = chosenIdx === q.answer;

    if (isRight) {
      closeQuizModal();
      if (kind === 'city') {
        mode = 'gliding';
        const delta = isHard ? 2 : 1;
        applyCityTierUpgrade(delta, isHard, q.roast ? `💡 ${q.roast}` : '');
        if (pendingBossAuto) setTimeout(() => { if (mode === 'gliding') startBossCinematic(); }, 1100);
      } else {
        const deltaStages = isHard ? 2 : 1;
        startDigimonEvolution(deltaStages, isHard, isHard);
      }
      return;
    }

    // Wrong Answer: warm non-punishing feedback + partial starlight refund!
    playSoftMiss();
    const rightText = q.options[q.answer];
    const roast = q.roast || `其实阿蓝${q.fact}～`;

    if (kind === 'evo') {
      const curForm = getCurrentForm();
      const need = curForm.needOrbs || 4;
      const refund = Math.max(1, Math.ceil(need * 0.5));
      const remain = Math.max(1, need - refund);
      evoOrb.active = false;
      evoEnergy = refund;
      player.ahogeTimer = 4.8;
      spawnSparkBurst(player.x, player.y, 16, ['#93c5fd', '#cbd5e1', '#fde68a'], 0.9);

      quizModal.innerHTML = `
        <div class="sd-m-head">
          <span class="sd-m-kicker">💨 进化闪光「噗嗤」了一下</span>
          <button type="button" class="sd-m-close" id="sd-w-close" aria-label="返回云海">×</button>
        </div>
        <h3>正确答案：${escHtml(rightText)}</h3>
        <div class="sd-roast-box is-evo-keep">
          <strong>🛡️ 形态绝不降级 · 返还 ${refund}/${need} 颗星光能量！</strong>
          ${escHtml(roast)}
        </div>
        <p class="sd-m-q" style="font-size:12.5px;color:#cbd5e1;font-weight:500">只需再吃 <strong>${remain}</strong> 颗星光，进化星环就会再次降临！</p>
        <div class="sd-modal-acts">
          <button type="button" class="sd-primary-btn" id="sd-w-ok">✨ 记住这条冷知识 · 继续飞翔</button>
        </div>
      `;
    } else {
      stormCloud = { x: W + 90, y: H * 0.22, vx: -235, life: 3.0 };
      quizModal.innerHTML = `
        <div class="sd-m-head">
          <span class="sd-m-kicker">🌦️ 差一点猜中 · 解锁阿蓝冷知识</span>
          <button type="button" class="sd-m-close" id="sd-w-close" aria-label="继续漫游">×</button>
        </div>
        <h3>正确答案：${escHtml(rightText)}</h3>
        <div class="sd-roast-box">
          <strong>☁️ 阿蓝档案揭秘：</strong>
          ${escHtml(roast)}
        </div>
        <p class="sd-m-q" style="font-size:12.5px;color:#cbd5e1;font-weight:500">城市档位稳稳保留，暖金风景光柱已飞到前方等你再战！</p>
        <div class="sd-modal-acts">
          <button type="button" class="sd-primary-btn" id="sd-w-ok">🏃 继续追逐风景光柱</button>
        </div>
      `;
    }

    const back = () => {
      closeQuizModal();
      mode = 'gliding';
      if (kind === 'city') {
        relocateCityOrb(false);
        cityOrb.cooldown = 2.0;
      }
      updateHud();
      if (pendingBossAuto) startBossCinematic();
    };
    document.getElementById('sd-w-close')?.addEventListener('click', back);
    document.getElementById('sd-w-ok')?.addEventListener('click', back);
  }

  // =========================================================================
  // 10. CLEAN SCENE SNAPSHOT FOR SHARED TORN-PAPER SHARE CARD
  // =========================================================================

  function captureSceneSnapshot() {
    try {
      const snap = document.createElement('canvas');
      const sw = 800;
      const sh = 420;
      snap.width = sw;
      snap.height = sh;
      const sg = snap.getContext('2d');

      // Copy live canvas frame (beautiful transformed city + evolved creature!)
      sg.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, sw, sh);

      // Subtle crisp corner badge showing City Tier & Creature Form
      const city = getCurrentCity();
      const cst = getCurrentCityState();
      const form = getCurrentForm();
      const badgeText = `${city.icon} ${city.short} Lv.${cst.tier}/6【${CITY_TIERS[cst.tier].name}】 · ${form.icon} Lv.${form.lv} ${form.short}`;
      sg.font = '700 18px "PingFang SC", -apple-system, sans-serif';
      const tw = sg.measureText(badgeText).width + 32;
      roundRectPath(sg, 18, sh - 52, Math.min(sw - 36, tw), 36, 18);
      sg.fillStyle = 'rgba(9, 18, 36, 0.78)';
      sg.fill();
      sg.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      sg.lineWidth = 1.6;
      sg.stroke();
      sg.fillStyle = '#fef9c3';
      sg.textBaseline = 'middle';
      sg.fillText(badgeText, 34, sh - 34);
      return snap;
    } catch {
      return null;
    }
  }

  // =========================================================================
  // 11. BOSS BATTLE (3.6s CHOREOGRAPHY vs「褪色周一暗影鲸」) + TORN-PAPER MODAL
  // =========================================================================

  function startBossCinematic() {
    if (mode === 'boss' || mode === 'result') return;
    closeQuizModal();
    coverEl.hidden = true;
    keys.clear();
    pointer.down = false;
    joy.active = false;
    joy.dx = 0;
    joy.dy = 0;
    joyKnob.style.transform = 'translate(0,0)';
    pendingBossAuto = false;

    // Capture a clean snapshot of the transformed city & evolved creature BEFORE Boss dark wash!
    bossSnapshotCanvas = captureSceneSnapshot();

    const ending = getEndingForProgress();
    const city = getCurrentCity();
    const form = getCurrentForm();
    const cst = getCurrentCityState();

    mode = 'boss';
    bossAnim = {
      t: 0,
      dur: 3.6,
      ending,
      city,
      form,
      cityTier: cst.tier,
      bullets: Array.from({ length: 14 }, (_, i) => ({
        txt: ['99+', '8:30早会', '@所有人', '在吗', '周报', '99+', '急!'][i % 7],
        phase: i * 0.46,
        yOff: ((i % 5) - 2) * 18,
      })),
    };

    playBossClashSfx(ending.id);
    toastEl.hidden = true;
    updateHud();
    ensureLoop();
  }

  function finishBossAndShowResult() {
    const ba = bossAnim;
    if (!ba) return;
    mode = 'result';
    bossAnim = null;
    updateHud();

    const sess = getQuizSession();
    const stats = sess ? sess.getStats() : { right: 0, total: 0, idk: 0, accuracy: 0, maxStreak: 0 };
    const end = ba.ending;
    const city = ba.city;
    const form = ba.form;

    if (window.LJQuizCore && typeof window.LJQuizCore.showResultModal === 'function') {
      window.LJQuizCore.showResultModal({
        session: sess,
        gameId: 'sky-drift',
        gameName: `🕊️ 云海漫游 · ${city.short}`,
        outcomeLine: `${end.icon} ${end.title} — ${end.shortDesc}`,
        customSnapshotCanvas: bossSnapshotCanvas,
        recordBucket: 'sky-drift',
        recordBucketLabel: '云海漫游',
        recordTag: `${city.short}·城Lv.${ba.cityTier}`,
        score: ba.cityTier * 20 + form.lv * 20 + stats.right * 10,
        extraMetrics: [
          { label: '城市蜕变', value: `Lv.${ba.cityTier}/6` },
          { label: '进化形态', value: form.short },
          { label: '答对题数', value: `${stats.right}/${stats.total}` },
        ],
        onReplay: () => { resetAll(true); },
        onClose: () => {
          if (mode === 'result') {
            mode = 'gliding';
            timeLeft = Math.max(timeLeft, 45);
            updateHud();
            ensureLoop();
          }
        },
      });
    } else {
      showToast(`${end.icon} ${end.title}`, 'evo', 5000);
      mode = 'gliding';
      updateHud();
    }
  }

  // =========================================================================
  // 12. 6 RADICALLY DISTINCT CREATURE RENDERERS (Lv.1 -> Lv.6)
  // =========================================================================

  function drawBlueCatSidekick(g, cx, cy, sc, tSec) {
    g.save();
    g.translate(cx, cy + Math.sin(tSec * 3.8) * 4.5 * sc);
    g.scale(sc, sc);

    // Radiant golden-blue guardian aura
    const ag = g.createRadialGradient(0, 0, 3, 0, 0, safeR(32));
    ag.addColorStop(0, 'rgba(255, 250, 205, 0.85)');
    ag.addColorStop(0.55, 'rgba(147, 197, 253, 0.42)');
    ag.addColorStop(1, 'rgba(147, 197, 253, 0)');
    g.fillStyle = ag;
    g.beginPath(); g.arc(0, 0, safeR(32), 0, Math.PI * 2); g.fill();

    // Floating golden halo above chubby 8.7kg cat!
    g.strokeStyle = '#fde047';
    g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(2, -20, safeR(11), safeR(3.5), 0, 0, Math.PI * 2); g.stroke();

    // Flowing starry golden mini-cape
    g.fillStyle = 'rgba(253, 224, 71, 0.88)';
    g.beginPath();
    g.moveTo(-4, 2);
    g.quadraticCurveTo(-22, 7, -27, 15);
    g.quadraticCurveTo(-12, 18, 2, 11);
    g.closePath(); g.fill();

    // Swishing plush slate-blue tail
    g.strokeStyle = '#6f87ab';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-11, 8);
    g.quadraticCurveTo(-23, 2 + Math.sin(tSec * 5.2) * 5, -18, -7);
    g.stroke();

    // Chunky 8.7kg British Shorthair round body (with crisp rim)
    g.fillStyle = '#849cc2';
    g.strokeStyle = '#e2ecff';
    g.lineWidth = 1.4;
    g.beginPath(); g.ellipse(-1, 7, safeR(15.5), safeR(11.8), 0, 0, Math.PI * 2); g.fill(); g.stroke();

    // Big chubby round cheeks head
    g.fillStyle = '#97b0d6';
    g.beginPath(); g.ellipse(4, -3.5, safeR(11.8), safeR(10.5), 0, 0, Math.PI * 2); g.fill(); g.stroke();

    // Cute British Shorthair rounded triangular ears
    g.fillStyle = '#7e96bc';
    g.beginPath(); g.moveTo(-4, -10); g.lineTo(-2, -19); g.lineTo(3, -13); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(5, -13); g.lineTo(11, -19); g.lineTo(13, -9); g.closePath(); g.fill();
    g.fillStyle = '#fda4af';
    g.beginPath(); g.moveTo(-2.5, -11); g.lineTo(-1.5, -16); g.lineTo(1.5, -12.5); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(6.5, -12.5); g.lineTo(10, -16); g.lineTo(11.2, -10.5); g.closePath(); g.fill();

    // Big bright copper-amber eyes + happy ':3' mouth + rosy cheeks
    g.fillStyle = '#facc15';
    g.beginPath(); g.arc(0.5, -4, safeR(2.8), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(8.5, -4, safeR(2.8), 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0f172a';
    g.beginPath(); g.arc(1.1, -4, safeR(1.4), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(9.1, -4, safeR(1.4), 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(0.4, -4.8, safeR(0.7), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(8.4, -4.8, safeR(0.7), 0, Math.PI * 2); g.fill();

    g.fillStyle = 'rgba(251, 113, 133, 0.55)';
    g.beginPath(); g.arc(-3, -0.5, safeR(2.6), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(11.5, -0.5, safeR(2.6), 0, Math.PI * 2); g.fill();

    // Tiny paws sticking out
    g.fillStyle = '#b4c9e8';
    g.beginPath(); g.arc(10, 11, safeR(3.3), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(3, 13, safeR(3.3), 0, Math.PI * 2); g.fill();

    g.restore();
  }

  function drawHeroCreature(g, stage, opts) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      tilt = 0,
      flap = 0,
      glow = 1,
      tSec = 0,
      ahoge = false,
      shield = false,
      tailNodes = null,
    } = opts || {};

    g.save();

    // ---- Stage 4 (Lv.5 炽金星龙): Multi-segment serpentine celestial body drawn in world space BEFORE head! ----
    if (stage === 4) {
      const segCount = 14;
      const pts = [];
      for (let i = 0; i < segCount; i++) {
        if (tailNodes && tailNodes[i]) {
          pts.push({ x: tailNodes[i].x, y: tailNodes[i].y });
        } else {
          pts.push({
            x: x - i * 9.5 * scale,
            y: y + Math.sin(tSec * 4.5 - i * 0.55) * (9 + i * 0.45) * scale,
          });
        }
      }

      // Draw blazing serpentine dragon spine back-to-front
      for (let i = segCount - 1; i >= 1; i--) {
        const p = pts[i];
        const frac = 1 - i / segCount;
        const segR = safeR((3.5 + frac * 9.5) * scale);

        // Glowing golden aura behind segment
        const sg = g.createRadialGradient(p.x, p.y, 1, p.x, p.y, safeR(segR * 2.1));
        sg.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
        sg.addColorStop(0.5, 'rgba(249, 115, 22, 0.34)');
        sg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        g.fillStyle = sg;
        g.beginPath(); g.arc(p.x, p.y, safeR(segR * 2.1), 0, Math.PI * 2); g.fill();

        // Dorsal golden-crimson flame ridge spike
        g.fillStyle = i % 2 === 0 ? '#fb7185' : '#fde047';
        g.beginPath();
        g.moveTo(p.x - segR * 0.6, p.y - segR * 0.5);
        g.lineTo(p.x, p.y - segR * 1.85);
        g.lineTo(p.x + segR * 0.6, p.y - segR * 0.5);
        g.closePath(); g.fill();

        // Scaled golden dragon segment
        const bodyGrad = g.createRadialGradient(p.x, p.y - segR * 0.3, 1, p.x, p.y, segR);
        bodyGrad.addColorStop(0, '#fffef0');
        bodyGrad.addColorStop(0.55, '#fbbf24');
        bodyGrad.addColorStop(1, '#d97706');
        g.fillStyle = bodyGrad;
        g.beginPath(); g.arc(p.x, p.y, segR, 0, Math.PI * 2); g.fill();

        // Tiny dragon claws on segments 3 & 8
        if (i === 3 || i === 8) {
          g.strokeStyle = '#fef08a';
          g.lineWidth = 2.2 * scale;
          g.beginPath();
          g.moveTo(p.x, p.y + segR * 0.7);
          g.lineTo(p.x + 5 * scale, p.y + segR * 1.7);
          g.lineTo(p.x + 10 * scale, p.y + segR * 1.4);
          g.stroke();
        }
      }

      // Fiery tassel tail tip
      const last = pts[segCount - 1];
      g.fillStyle = '#fb7185';
      g.beginPath();
      g.moveTo(last.x, last.y);
      g.lineTo(last.x - 16 * scale, last.y - 7 * scale);
      g.lineTo(last.x - 12 * scale, last.y);
      g.lineTo(last.x - 16 * scale, last.y + 7 * scale);
      g.closePath(); g.fill();
    }

    g.translate(x, y);
    g.rotate(tilt);
    g.scale(scale, scale);

    const beat = Math.sin(tSec * (5.6 + stage * 0.45)) * 0.28 + flap * 0.65;

    // Optional Rotating Hexagonal Aurora Shield (from Hard Evolution Quiz!)
    if (shield) {
      g.save();
      g.rotate(tSec * 1.1);
      const sr = 24 + stage * 7;
      g.strokeStyle = 'rgba(103, 232, 249, 0.85)';
      g.lineWidth = 2.2;
      g.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        if (k === 0) g.moveTo(Math.cos(a) * sr, Math.sin(a) * sr);
        else g.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
      }
      g.stroke();
      g.fillStyle = 'rgba(56, 189, 248, 0.12)';
      g.fill();
      g.restore();
    }

    if (stage === 0) {
      // ================================================================
      // Lv.1 微光萤火虫 — tiny pulsing pale-cyan firefly (~12px)
      // ================================================================
      const auraR = safeR(20 * glow);
      const hg = g.createRadialGradient(0, 0, 1, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
      hg.addColorStop(0.45, 'rgba(103, 232, 249, 0.45)');
      hg.addColorStop(1, 'rgba(103, 232, 249, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      // Delicate fluttering tiny pale-cyan wings
      g.fillStyle = 'rgba(224, 242, 254, 0.78)';
      g.save();
      g.rotate(-0.4 - beat * 1.1);
      g.beginPath(); g.ellipse(-3, -7, safeR(7.5), safeR(3.2), -0.3, 0, Math.PI * 2); g.fill();
      g.restore();

      // Tiny glowing cyan firefly orb (10px x 8px)
      const bg = g.createRadialGradient(-2, 0, 1, 0, 0, safeR(11));
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.55, '#a5f3fc');
      bg.addColorStop(1, '#38bdf8');
      g.fillStyle = bg;
      g.beginPath(); g.ellipse(0, 1, safeR(10), safeR(7.6), 0, 0, Math.PI * 2); g.fill();

      // Tiny bouncing antennae
      g.strokeStyle = '#bae6fd';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(6, -4); g.quadraticCurveTo(11, -11, 14, -9 + Math.sin(tSec * 8) * 1.6);
      g.stroke();

      // Cute bright eye
      g.fillStyle = '#0f172a';
      g.beginPath(); g.arc(5.5, -1, safeR(1.9), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(6.1, -1.6, safeR(0.75), 0, Math.PI * 2); g.fill();

    } else if (stage === 1) {
      // ================================================================
      // Lv.2 星尾光鱼 — sleek glowing turquoise-gold sky koi / manta (~22px)
      // ================================================================
      const auraR = safeR(30 * glow);
      const hg = g.createRadialGradient(0, 0, 2, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(204, 251, 241, 0.85)');
      hg.addColorStop(0.45, 'rgba(45, 212, 191, 0.42)');
      hg.addColorStop(1, 'rgba(45, 212, 191, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      // Undulating twin silk-gold ribbon tails
      const sway = Math.sin(tSec * 6.4) * 7;
      g.fillStyle = 'rgba(253, 224, 71, 0.78)';
      g.beginPath();
      g.moveTo(-14, 0);
      g.quadraticCurveTo(-28, -14 + sway, -38, -9 - sway * 0.5);
      g.quadraticCurveTo(-26, -2, -14, 2);
      g.closePath(); g.fill();

      g.fillStyle = 'rgba(45, 212, 191, 0.72)';
      g.beginPath();
      g.moveTo(-14, 1);
      g.quadraticCurveTo(-28, 14 + sway, -37, 11 - sway * 0.4);
      g.quadraticCurveTo(-24, 5, -14, 3);
      g.closePath(); g.fill();

      // Translucent sweeping manta/koi pectoral fins
      const finWave = Math.sin(tSec * 5.2) * 5 + flap * 8;
      g.fillStyle = 'rgba(103, 232, 249, 0.62)';
      g.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(4, -5);
      g.quadraticCurveTo(-5, -24 - finWave, -18, -12 - finWave * 0.4);
      g.quadraticCurveTo(-8, -6, -4, -3);
      g.closePath(); g.fill(); g.stroke();

      g.beginPath();
      g.moveTo(3, 5);
      g.quadraticCurveTo(-5, 22 + finWave * 0.7, -16, 13 + finWave * 0.3);
      g.quadraticCurveTo(-6, 7, -4, 4);
      g.closePath(); g.fill(); g.stroke();

      // Sleek curved turquoise-gold sky koi body
      const fg = g.createLinearGradient(-16, 0, 18, 0);
      fg.addColorStop(0, '#0d9488');
      fg.addColorStop(0.5, '#2dd4bf');
      fg.addColorStop(0.82, '#fef08a');
      fg.addColorStop(1, '#ffffff');
      g.fillStyle = fg;
      g.beginPath();
      g.moveTo(19, 0);
      g.quadraticCurveTo(9, -10, -14, -3);
      g.lineTo(-17, 0);
      g.lineTo(-14, 4);
      g.quadraticCurveTo(9, 10, 19, 0);
      g.closePath(); g.fill();

      // Gold koi crown mark & sparkling eye
      g.fillStyle = '#f59e0b';
      g.beginPath(); g.arc(8, -2.5, safeR(2.8), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0f172a';
      g.beginPath(); g.arc(13, -1.5, safeR(2.0), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(13.7, -2.2, safeR(0.8), 0, Math.PI * 2); g.fill();

    } else if (stage === 2) {
      // ================================================================
      // Lv.3 琉璃星蝶 — LARGE flapping iridescent stained-glass butterfly wings (~30px span)
      // ================================================================
      const auraR = safeR(40 * glow);
      const hg = g.createRadialGradient(0, 0, 3, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(255, 240, 245, 0.9)');
      hg.addColorStop(0.45, 'rgba(244, 114, 182, 0.44)');
      hg.addColorStop(1, 'rgba(168, 85, 247, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      const wingScaleY = 0.55 + 0.55 * Math.abs(Math.cos(tSec * 5.4)) + flap * 0.35;

      // Back lower wing (electric violet + cyan stained glass)
      g.save();
      g.scale(1, wingScaleY);
      g.fillStyle = 'rgba(168, 85, 247, 0.84)';
      g.strokeStyle = '#fef08a';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-2, 2);
      g.bezierCurveTo(-18, 8, -32, 24, -18, 30);
      g.bezierCurveTo(-6, 32, 4, 18, 2, 4);
      g.closePath(); g.fill(); g.stroke();

      // Inner stained glass teal crystal pane
      g.fillStyle = 'rgba(45, 212, 191, 0.85)';
      g.beginPath();
      g.ellipse(-14, 19, safeR(6.5), safeR(4.2), -0.4, 0, Math.PI * 2);
      g.fill();

      // HUGE Upper Stained-Glass Butterfly Forewing (vivid magenta -> gold!)
      const wg = g.createLinearGradient(-34, -34, 8, 2);
      wg.addColorStop(0, '#fde047');
      wg.addColorStop(0.42, '#f472b6');
      wg.addColorStop(0.85, '#c026d3');
      wg.addColorStop(1, '#7e22ce');
      g.fillStyle = wg;
      g.strokeStyle = '#fff9db';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(2, -1);
      g.bezierCurveTo(10, -24, -16, -42, -34, -26);
      g.bezierCurveTo(-40, -14, -22, 4, -2, 3);
      g.closePath(); g.fill(); g.stroke();

      // Bold stained-glass leaded mosaic ribs & luminous diamond panes
      g.strokeStyle = 'rgba(30, 14, 48, 0.72)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-2, -1); g.lineTo(-27, -23);
      g.moveTo(-2, -1); g.lineTo(-15, -31);
      g.moveTo(-2, -1); g.lineTo(-28, -9);
      g.stroke();

      g.fillStyle = '#fef08a';
      g.beginPath(); g.arc(-22, -22, safeR(4.2), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#67e8f9';
      g.beginPath(); g.arc(-11, -18, safeR(3.4), 0, Math.PI * 2); g.fill();
      g.restore();

      // Slender glowing butterfly body + curled golden antennae
      g.fillStyle = '#fffdf5';
      g.beginPath(); g.ellipse(4, 0, safeR(11), safeR(3.6), -0.05, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fde047';
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(13, -2); g.quadraticCurveTo(22, -12, 25, -7);
      g.moveTo(13, -1); g.quadraticCurveTo(21, -6, 26, -2);
      g.stroke();

    } else if (stage === 3) {
      // ================================================================
      // Lv.4 极光天马 — luminous white-gold winged sky-stag / pegasus (~38px span)
      // ================================================================
      const auraR = safeR(50 * glow);
      const hg = g.createRadialGradient(0, 0, 4, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(255, 254, 240, 0.94)');
      hg.addColorStop(0.45, 'rgba(253, 224, 71, 0.45)');
      hg.addColorStop(0.75, 'rgba(103, 232, 249, 0.25)');
      hg.addColorStop(1, 'rgba(103, 232, 249, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      // Flowing Iridescent Aurora Mane & Ribbon behind neck
      g.strokeStyle = '#5eead4';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(15, -15);
      g.quadraticCurveTo(2, -14 + Math.sin(tSec * 7) * 4, -14, -5);
      g.stroke();
      g.strokeStyle = '#f472b6';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(12, -11);
      g.quadraticCurveTo(-2, -9 + Math.cos(tSec * 7) * 4, -18, 2);
      g.stroke();

      // HUGE Sweeping Feathered White-Gold Pegasus Wings!
      const wSpr = 1.2 + flap * 0.35;
      // Back wing
      g.fillStyle = 'rgba(125, 211, 252, 0.72)';
      g.beginPath();
      g.moveTo(-2, -3);
      g.quadraticCurveTo(-18 * wSpr, -40 - beat * 20, -44 * wSpr, -24 - beat * 18);
      g.quadraticCurveTo(-20 * wSpr, -4, -2, 3);
      g.closePath(); g.fill();
      // Main luminous white-gold feathered wing
      const pwg = g.createLinearGradient(-46, -28, 4, 4);
      pwg.addColorStop(0, '#fef08a');
      pwg.addColorStop(0.55, '#fffef7');
      pwg.addColorStop(1, '#fde68a');
      g.fillStyle = pwg;
      g.strokeStyle = '#f59e0b';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(-3, -1);
      g.quadraticCurveTo(-24 * wSpr, -35 - beat * 24, -48 * wSpr, -10 - beat * 20);
      g.quadraticCurveTo(-24 * wSpr, 8, -3, 6);
      g.closePath(); g.fill(); g.stroke();

      // Noble Sky-Stag / Pegasus Body & Prancing Legs
      g.fillStyle = '#fffef9';
      g.strokeStyle = '#fde047';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(-18, 5);
      g.quadraticCurveTo(-6, -7, 10, -4);
      g.quadraticCurveTo(17, -16, 22, -18);
      g.lineTo(31, -13);
      g.lineTo(29, -9);
      g.quadraticCurveTo(21, -7, 16, 4);
      g.quadraticCurveTo(4, 11, -18, 9);
      g.closePath(); g.fill(); g.stroke();

      // Prancing luminous legs
      const stride = Math.sin(tSec * 6) * 5;
      g.strokeStyle = '#fffef2';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(11, 6); g.lineTo(18 + stride, 17);
      g.moveTo(-12, 7); g.lineTo(-19 - stride, 17);
      g.stroke();

      // UNMISTAKABLE Branching Glowing Golden Antlers Crown!
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(21, -18); g.lineTo(18, -33); g.lineTo(25, -39);
      g.moveTo(19, -26); g.lineTo(11, -31);
      g.moveTo(23, -17); g.lineTo(29, -31); g.lineTo(36, -35);
      g.moveTo(27, -25); g.lineTo(34, -24);
      g.stroke();

      g.fillStyle = '#38bdf8';
      g.beginPath(); g.arc(24.5, -13.5, safeR(1.8), 0, Math.PI * 2); g.fill();

    } else if (stage === 4) {
      // ================================================================
      // Lv.5 炽金星龙 — Eastern Celestial Dragon Head + Horns + Whiskers + Orbiting Pearls!
      // ================================================================
      const auraR = safeR(54 * glow);
      const hg = g.createRadialGradient(0, 0, 4, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(255, 250, 210, 0.96)');
      hg.addColorStop(0.45, 'rgba(251, 191, 36, 0.5)');
      hg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      // 2 Orbiting Glowing Golden Dragon Pearls!
      for (let p = 0; p < 2; p++) {
        const ang = tSec * 3.4 + p * Math.PI;
        const px = Math.cos(ang) * 34;
        const py = Math.sin(ang) * 19;
        const pg = g.createRadialGradient(px, py, 1, px, py, safeR(10));
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.45, '#fde047');
        pg.addColorStop(1, 'rgba(251, 191, 36, 0)');
        g.fillStyle = pg;
        g.beginPath(); g.arc(px, py, safeR(10), 0, Math.PI * 2); g.fill();
      }

      // Blazing Crimson-Gold Dragon Mane
      g.fillStyle = '#f43f5e';
      for (let m = 0; m < 5; m++) {
        const a = -1.7 + m * 0.48;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.cos(a) * 23 - 6, Math.sin(a) * 21);
        g.lineTo(Math.cos(a + 0.28) * 14 - 4, Math.sin(a + 0.28) * 14);
        g.closePath(); g.fill();
      }

      // Majestic Sculpted Eastern Dragon Head
      const dg = g.createLinearGradient(-10, -12, 28, 12);
      dg.addColorStop(0, '#f59e0b');
      dg.addColorStop(0.55, '#fde047');
      dg.addColorStop(1, '#fffef2');
      g.fillStyle = dg;
      g.strokeStyle = '#b45309';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-8, -10);
      g.lineTo(12, -13);
      g.lineTo(29, -5);
      g.lineTo(27, 4);
      g.lineTo(14, 9);
      g.lineTo(-8, 10);
      g.closePath(); g.fill(); g.stroke();

      // Sweeping Celestial Dragon Antler Horns
      g.strokeStyle = '#fff8dc';
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(4, -12); g.quadraticCurveTo(-8, -28, -22, -24);
      g.moveTo(-4, -21); g.lineTo(-10, -31);
      g.moveTo(10, -12); g.quadraticCurveTo(2, -26, -10, -29);
      g.stroke();

      // Long Flowing Golden Dragon Whiskers!
      g.strokeStyle = '#fef08a';
      g.lineWidth = 2;
      const wh = Math.sin(tSec * 7.5) * 6;
      g.beginPath();
      g.moveTo(26, -2); g.bezierCurveTo(36, -10 + wh, 18, -22 - wh, 4, -18 + wh);
      g.moveTo(25, 3); g.bezierCurveTo(36, 12 - wh, 18, 22 + wh, 2, 18 - wh);
      g.stroke();

      // Fierce glowing turquoise-amber eye
      g.fillStyle = '#06b6d4';
      g.beginPath(); g.ellipse(14, -4, safeR(3.6), safeR(2.5), -0.15, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(15, -4.3, safeR(1.2), 0, Math.PI * 2); g.fill();

    } else {
      // ================================================================
      // Lv.6 六翼究极体 · 蓝猫御光使 — 6 Radiant Wings + Prism Halo + 8.7kg Chunky Blue Cat!
      // ================================================================
      const auraR = safeR(68 * glow);
      const hg = g.createRadialGradient(0, 0, 6, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(255, 254, 240, 0.98)');
      hg.addColorStop(0.38, 'rgba(254, 240, 138, 0.62)');
      hg.addColorStop(0.7, 'rgba(103, 232, 249, 0.34)');
      hg.addColorStop(1, 'rgba(192, 132, 252, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      // Rotating Prismatic Sacred Geometry Halo Ring
      g.save();
      g.rotate(tSec * 0.9);
      const hGrad = g.createLinearGradient(-38, -38, 38, 38);
      hGrad.addColorStop(0, '#fde047');
      hGrad.addColorStop(0.35, '#2dd4bf');
      hGrad.addColorStop(0.7, '#c084fc');
      hGrad.addColorStop(1, '#fb7185');
      g.strokeStyle = hGrad;
      g.lineWidth = 2.6;
      g.beginPath(); g.arc(0, 0, safeR(36), 0, Math.PI * 2); g.stroke();
      g.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        if (k === 0) g.moveTo(Math.cos(a) * 32, Math.sin(a) * 32);
        else g.lineTo(Math.cos(a) * 32, Math.sin(a) * 32);
      }
      g.stroke();
      g.restore();

      // SIX MAJESTIC SERAPHIC WINGS (3 bold pairs fanning high, mid, low!)
      const wSpr = 1.24 + flap * 0.32;
      const wingSpecs = [
        { ang: -0.62 - beat * 0.45, len: 58 * wSpr, w: 18, col: 'rgba(254, 240, 138, 0.95)', edge: '#fffef4' },
        { ang: -0.14 - beat * 0.30, len: 54 * wSpr, w: 15, col: 'rgba(103, 232, 249, 0.82)', edge: '#fef08a' },
        { ang: 0.34 + beat * 0.25, len: 48 * wSpr, w: 13, col: 'rgba(244, 114, 182, 0.80)', edge: '#fff1f2' },
      ];
      wingSpecs.forEach(ws => {
        g.save();
        g.rotate(ws.ang);
        g.fillStyle = ws.col;
        g.strokeStyle = ws.edge;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(-2, 0);
        g.quadraticCurveTo(-ws.len * 0.55, -ws.w, -ws.len, -ws.w * 0.22);
        g.quadraticCurveTo(-ws.len * 0.5, ws.w * 0.55, -2, 3);
        g.closePath(); g.fill(); g.stroke();
        g.restore();
      });

      // Radiant Golden Seraphic Cloak & Sovereign Crown
      const bg = g.createLinearGradient(-20, -14, 18, 14);
      bg.addColorStop(0, '#fffef4');
      bg.addColorStop(0.5, '#fef08a');
      bg.addColorStop(1, '#f59e0b');
      g.fillStyle = bg;
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(15, -3);
      g.lineTo(-18, -12);
      g.lineTo(-27, 14);
      g.lineTo(12, 11);
      g.closePath(); g.fill(); g.stroke();

      g.fillStyle = '#fbbf24';
      g.beginPath(); g.arc(15, -5, safeR(8.4), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(16.6, -5.5, safeR(5.5), 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fef08a';
      g.lineWidth = 2.2;
      g.beginPath(); g.ellipse(15, -16, safeR(10), safeR(3.2), -0.1, 0, Math.PI * 2); g.stroke();

      // 8.7kg CHUNKY GLOWING BRITISH SHORTHAIR BLUE CAT floating proudly right beside you!
      drawBlueCatSidekick(g, 18 + Math.cos(tSec * 2.2) * 4, -36 + Math.sin(tSec * 2.6) * 3, 0.94, tSec);
    }

    // Comical crooked ahoge + '?' briefly after missed Evolution Quiz
    if (ahoge) {
      g.save();
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(7, -11);
      g.bezierCurveTo(10, -25, 2, -26, 13, -29 + Math.sin(tSec * 12) * 3);
      g.stroke();
      const qy = -32 + Math.sin(tSec * 8) * 3.5;
      g.fillStyle = 'rgba(15, 23, 42, 0.86)';
      g.beginPath(); g.arc(20, qy, safeR(9), 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#93c5fd';
      g.lineWidth = 1.4;
      g.stroke();
      g.fillStyle = '#fde047';
      g.font = '800 12px "PingFang SC", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('?', 20, qy + 0.5);
      g.restore();
    }

    g.restore();
  }

  // =========================================================================
  // 13. 6-TIER PROGRESSIVE WORLD / CITY LANDSCAPE RENDERER (Lv.0 -> Lv.6!)
  // =========================================================================

  function drawStarfield(alphaScale, dense = false) {
    const count = dense ? stars.length : 75;
    for (let i = 0; i < count; i++) {
      const s = stars[i];
      const sx = s.nx * W;
      const sy = s.ny * H;
      const tw = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      const a = clamp(tw * alphaScale, 0, 1);
      ctx.fillStyle = s.warm ? `rgba(255, 234, 178, ${a})` : `rgba(232, 245, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(sx, sy, safeR(s.r), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCloudSea(envVis, waterY) {
    const t1 = clamp(envVis, 0, 1);
    const t3 = clamp(envVis - 2, 0, 1);
    const t6 = clamp(envVis - 5, 0, 1);

    ctx.save();
    clouds.forEach((cl, idx) => {
      const cx = ((cl.x - scrollX * (0.14 + (idx % 3) * 0.04)) % (W + 260) + (W + 260)) % (W + 260) - 130;
      const cy = waterY * cl.yFrac + Math.sin(time * 0.45 + idx) * 5;
      const rCol = Math.round(lerp(130, 250, t1 * 0.55 + t3 * 0.35 + t6 * 0.1));
      const gCol = Math.round(lerp(138, 224, t1 * 0.5 + t3 * 0.3 + t6 * 0.2));
      const bCol = Math.round(lerp(156, 204, t1 * 0.4 + t6 * 0.2));
      const alpha = 0.18 + 0.14 * t1 + 0.08 * t6;
      ctx.fillStyle = `rgba(${rCol},${gCol},${bCol},${alpha})`;
      for (let p = 0; p < cl.puffs; p++) {
        const ox = (p - (cl.puffs - 1) / 2) * (cl.rx * 0.56);
        const oy = -Math.abs(p - (cl.puffs - 1) / 2) * 3 + (p % 2 === 0 ? -5 : 3);
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, safeR(cl.rx * 0.55), safeR(cl.ry * 0.9), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (t1 > 0.1) {
        ctx.fillStyle = `rgba(255, 240, 186, ${(0.12 + 0.28 * t6) * t1})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy - cl.ry * 0.34, safeR(cl.rx * 0.56), safeR(cl.ry * 0.3), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  // ---- Tier 1: Warm Amber Horizon Dawn + Roadside Warm Streetlamps Switching On! ----
  function drawTier1DawnAndLamps(g1, waterY) {
    if (g1 <= 0.02) return;

    // Warm Amber Dawn Horizon Glow breaking through!
    const hg = ctx.createRadialGradient(W * 0.5, waterY, 10, W * 0.5, waterY, W * 0.62);
    hg.addColorStop(0, `rgba(255, 214, 134, ${0.46 * g1})`);
    hg.addColorStop(0.45, `rgba(245, 158, 92, ${0.22 * g1})`);
    hg.addColorStop(1, 'rgba(245, 158, 92, 0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, waterY - H * 0.45, W, H * 0.45);

    // Warm Riverside Streetlamps switching on one-by-one along the promenade!
    const lampSpan = 132;
    const lampOff = (scrollX * 0.5) % lampSpan;
    const rise = (1 - g1) * 38;
    for (let k = -1; k <= Math.ceil(W / lampSpan) + 1; k++) {
      const lx = k * lampSpan - lampOff + 48;
      // Staggered switch-on threshold as g1 ramps 0->1
      const onProg = clamp((g1 - ((Math.abs(k) % 4) * 0.14)) / 0.45, 0, 1);
      const baseY = waterY - 2 + rise;

      // Lamp post
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(lx - 1.5, baseY - 30, 3, 30);
      ctx.beginPath();
      ctx.arc(lx, baseY - 31, safeR(4.2), 0, Math.PI * 2);
      ctx.fillStyle = onProg > 0.1 ? `rgba(255, 245, 194, ${onProg})` : '#475569';
      ctx.fill();

      if (onProg > 0.05) {
        // Warm glowing amber cone halo!
        const coneR = safeR(32 * onProg);
        const lg = ctx.createRadialGradient(lx, baseY - 30, 1, lx, baseY - 30, coneR);
        lg.addColorStop(0, `rgba(255, 242, 178, ${0.9 * onProg})`);
        lg.addColorStop(0.45, `rgba(251, 191, 36, ${0.38 * onProg})`);
        lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx, baseY - 30, coneR, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // ---- Tier 2: City-Specific Dramatic Architectural Landmarks + Glowing Windows + Trees! ----
  function drawTier2CityLandmarks(city, g2, g3, g5, waterY) {
    if (g2 <= 0.01) return;
    const rise = (1 - g2) * 145;

    if (city.id === 'banff') {
      // Tall Jagged Snow-Capped Rocky Peaks + Calgary Tower + Glacial Waterfall + Pine Forest!
      const span = 520;
      const off = (scrollX * 0.28) % span;
      for (let k = -1; k <= Math.ceil(W / span) + 1; k++) {
        const bx = k * span - off;
        const baseY = waterY - 4 + rise;

        // Dramatic Glacial Cliff & Cascading Waterfall
        ctx.fillStyle = '#102d44';
        ctx.beginPath();
        ctx.moveTo(bx + 20, baseY);
        ctx.lineTo(bx + 105, baseY - 126);
        ctx.lineTo(bx + 195, baseY - 114);
        ctx.lineTo(bx + 275, baseY);
        ctx.closePath(); ctx.fill();
        // Snow crest
        ctx.fillStyle = '#e0f7fa';
        ctx.beginPath();
        ctx.moveTo(bx + 105, baseY - 126);
        ctx.lineTo(bx + 82, baseY - 92);
        ctx.lineTo(bx + 108, baseY - 102);
        ctx.lineTo(bx + 132, baseY - 88);
        ctx.closePath(); ctx.fill();
        // Glowing cascading glacial waterfall
        const wx = bx + 150;
        const wf = ctx.createLinearGradient(wx, baseY - 112, wx, baseY);
        wf.addColorStop(0, 'rgba(236, 254, 255, 0.92)');
        wf.addColorStop(0.5, 'rgba(45, 212, 191, 0.8)');
        wf.addColorStop(1, 'rgba(204, 251, 241, 0.85)');
        ctx.fillStyle = wf;
        ctx.fillRect(wx - 7, baseY - 110, 14, 110);

        // ICONIC CALGARY TOWER (Slender shaft + observation saucer + glowing red-gold torch!)
        const tx = bx + 365;
        const th = Math.min(H * 0.48, 185);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(tx - 6, baseY - th + 32, 12, th - 32);
        // Saucer observation deck
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.ellipse(tx, baseY - th + 28, safeR(26), safeR(9), 0, 0, Math.PI * 2);
        ctx.fill();
        // Warm glowing observation ring windows
        ctx.fillStyle = '#fde047';
        ctx.fillRect(tx - 21, baseY - th + 25, 42, 4.5);
        // Iconic Calgary red-orange summit torch crown + spire
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(tx - 15, baseY - th + 17, 30, 5);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(tx - 1.8, baseY - th - 14, 3.6, 32);
        // Glowing summit flame beacon
        const fg = ctx.createRadialGradient(tx, baseY - th - 14, 1, tx, baseY - th - 14, safeR(16));
        fg.addColorStop(0, '#fff7ed');
        fg.addColorStop(0.5, 'rgba(251, 146, 60, 0.8)');
        fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(tx, baseY - th - 14, safeR(16), 0, Math.PI * 2); ctx.fill();

        // Cozy Alpine Chalets with warm glowing windows
        [bx + 290, bx + 420].forEach(cx => {
          ctx.fillStyle = '#3b242c';
          ctx.fillRect(cx, baseY - 34, 42, 34);
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.moveTo(cx - 6, baseY - 33); ctx.lineTo(cx + 21, baseY - 56); ctx.lineTo(cx + 48, baseY - 33);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.fillRect(cx + 8, baseY - 24, 9, 10);
          ctx.fillRect(cx + 25, baseY - 24, 9, 10);
        });
      }

      // Evergreen pine forest silhouette along shore (+ fairy lights at Lv.3!)
      const pSpan = 140;
      const pOff = (scrollX * 0.48) % pSpan;
      for (let x = -pSpan; x <= W + pSpan; x += 26) {
        const px = x - pOff;
        const ph = (30 + Math.abs(Math.sin(x * 0.17)) * 34) * g2;
        ctx.fillStyle = '#092c30';
        ctx.beginPath();
        ctx.moveTo(px, waterY - ph); ctx.lineTo(px - 12, waterY + 2); ctx.lineTo(px + 12, waterY + 2);
        ctx.closePath(); ctx.fill();
        if (g3 > 0.1) {
          ctx.fillStyle = (Math.floor(x / 26) % 2 === 0) ? `rgba(253, 224, 71, ${0.9 * g3})` : `rgba(103, 232, 249, ${0.85 * g3})`;
          ctx.beginPath(); ctx.arc(px, waterY - ph * 0.55, safeR(2.5), 0, Math.PI * 2); ctx.fill();
        }
      }

    } else if (city.id === 'kyoto') {
      // Five-Story Pagoda (五重塔) + Vermilion Torii Corridor + Stone Lanterns + Roadside Maple/Sakura Trees!
      const pagSpan = 460;
      const pagOff = (scrollX * 0.28) % pagSpan;
      for (let k = -1; k <= Math.ceil(W / pagSpan) + 1; k++) {
        const px = k * pagSpan - pagOff + 230;
        const baseY = waterY - 8 + rise;
        ctx.fillStyle = '#260d26';
        ctx.fillRect(px - 2, baseY - 162, 4, 34);
        for (let tier = 0; tier < 5; tier++) {
          const ty = baseY - 22 - tier * 24;
          const rw = 40 - tier * 5;
          ctx.fillStyle = '#331130';
          ctx.fillRect(px - rw * 0.46, ty - 13, rw * 0.92, 15);
          ctx.beginPath();
          ctx.moveTo(px - rw, ty - 9);
          ctx.quadraticCurveTo(px, ty - 22, px + rw, ty - 9);
          ctx.lineTo(px + rw * 0.78, ty - 1);
          ctx.lineTo(px - rw * 0.78, ty - 1);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.fillRect(px - 5, ty - 7, 10, 6);
        }
      }

      // Vermilion Torii Gates + Roadside Maple/Sakura Canopies
      const tSpan = 175;
      const tOff = (scrollX * 0.46) % tSpan;
      for (let k = -1; k <= Math.ceil(W / tSpan) + 1; k++) {
        const tx = k * tSpan - tOff;
        const gy = waterY - 6 + rise * 0.65;
        ctx.fillStyle = '#dc2638';
        ctx.fillRect(tx + 12, gy - 68, 8, 68);
        ctx.fillRect(tx + 54, gy - 68, 8, 68);
        ctx.fillRect(tx + 4, gy - 54, 66, 6.5);
        ctx.fillStyle = '#1b0e19';
        ctx.beginPath();
        ctx.moveTo(tx - 6, gy - 70);
        ctx.quadraticCurveTo(tx + 37, gy - 82, tx + 80, gy - 70);
        ctx.lineTo(tx + 74, gy - 62);
        ctx.lineTo(tx, gy - 62);
        ctx.closePath(); ctx.fill();

        // Lush roadside maple / blooming sakura tree beside torii!
        const mx = tx + 126;
        ctx.fillStyle = '#3b1f2b';
        ctx.fillRect(mx - 3, gy - 34, 6, 34);
        ctx.fillStyle = g3 > 0.2 ? '#fb7185' : '#9f1239';
        ctx.beginPath();
        ctx.arc(mx, gy - 42, safeR(20), 0, Math.PI * 2);
        ctx.arc(mx - 14, gy - 34, safeR(14), 0, Math.PI * 2);
        ctx.arc(mx + 14, gy - 35, safeR(15), 0, Math.PI * 2);
        ctx.fill();
        if (g3 > 0.15) {
          ctx.fillStyle = `rgba(255, 228, 230, ${0.72 * g3})`;
          ctx.beginPath(); ctx.arc(mx - 6, gy - 46, safeR(8), 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(mx + 9, gy - 39, safeR(7), 0, Math.PI * 2); ctx.fill();
        }
      }

    } else if (city.id === 'paris') {
      // Eiffel Tower + Haussmann Arches with Glowing Windows + Boulevard Trees!
      const towerSpan = Math.max(W + 120, 620);
      const towerOff = (scrollX * 0.24) % towerSpan;
      for (let k = -1; k <= 1; k++) {
        const ex = k * towerSpan - towerOff + W * 0.62;
        if (ex < -140 || ex > W + 140) continue;
        const baseY = waterY - 6 + rise;
        const th = Math.min(H * 0.56, 226);
        const topY = baseY - th;

        // Rotating searchlight from Lv.3+
        if (g3 > 0.1) {
          const sweep = Math.sin(time * 0.9) * 0.52 - 0.12;
          ctx.save();
          ctx.translate(ex, topY + 6);
          [-1, 1].forEach(dir => {
            ctx.save();
            ctx.rotate(dir === 1 ? sweep : Math.PI - sweep);
            const bg = ctx.createLinearGradient(0, 0, W * 0.48, 0);
            bg.addColorStop(0, `rgba(255, 246, 200, ${0.42 * g3})`);
            bg.addColorStop(1, 'rgba(255, 224, 148, 0)');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(W * 0.48, -28); ctx.lineTo(W * 0.48, 28); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
            ctx.restore();
          });
          ctx.restore();
        }

        ctx.fillStyle = '#291a38';
        ctx.beginPath();
        ctx.moveTo(ex - 48, baseY);
        ctx.quadraticCurveTo(ex - 16, baseY - th * 0.45, ex - 5, topY + 18);
        ctx.lineTo(ex + 5, topY + 18);
        ctx.quadraticCurveTo(ex + 16, baseY - th * 0.45, ex + 48, baseY);
        ctx.lineTo(ex + 28, baseY);
        ctx.quadraticCurveTo(ex + 16, baseY - 36, ex, baseY - 38);
        ctx.quadraticCurveTo(ex - 16, baseY - 36, ex - 28, baseY);
        ctx.closePath(); ctx.fill();
        ctx.fillRect(ex - 1.6, topY - 12, 3.2, 30);
        ctx.fillRect(ex - 30, baseY - th * 0.27, 60, 6);
        ctx.fillRect(ex - 19, baseY - th * 0.52, 38, 5);

        // Warm golden lattice glow
        ctx.strokeStyle = 'rgba(254, 215, 130, 0.72)';
        ctx.lineWidth = 1.2;
        for (let lv = 0; lv < 7; lv++) {
          const ly = baseY - 40 - lv * ((th - 58) / 7);
          const hw = lerp(24, 5, lv / 7);
          ctx.beginPath();
          ctx.moveTo(ex - hw, ly); ctx.lineTo(ex + hw, ly - 11);
          ctx.moveTo(ex + hw, ly); ctx.lineTo(ex - hw, ly - 11);
          ctx.stroke();
        }
      }

      // Haussmann Mansard-Roof Facades with Glowing Arched Windows + Boulevard Trees
      const hSpan = 260;
      const hOff = (scrollX * 0.44) % hSpan;
      for (let k = -1; k <= Math.ceil(W / hSpan) + 1; k++) {
        const bx = k * hSpan - hOff;
        const gy = waterY - 4 + rise * 0.6;
        // Haussmann block 1
        ctx.fillStyle = '#2b2042';
        ctx.fillRect(bx + 10, gy - 58, 66, 58);
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.moveTo(bx + 8, gy - 58); ctx.lineTo(bx + 16, gy - 70); ctx.lineTo(bx + 70, gy - 70); ctx.lineTo(bx + 78, gy - 58); ctx.closePath(); ctx.fill();
        // Haussmann block 2 with arch
        ctx.fillStyle = '#241a3a';
        ctx.fillRect(bx + 144, gy - 48, 72, 48);
        // Glowing arched warm windows
        ctx.fillStyle = '#fde08d';
        for (let w = 0; w < 4; w++) {
          ctx.fillRect(bx + 18 + w * 14, gy - 46, 6, 10);
          ctx.fillRect(bx + 18 + w * 14, gy - 28, 6, 10);
          ctx.fillRect(bx + 153 + w * 15, gy - 38, 7, 11);
        }
        // Boulevard tree
        const tx = bx + 110;
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(tx - 2.5, gy - 26, 5, 26);
        ctx.fillStyle = g3 > 0.2 ? '#4d7c0f' : '#1e3a34';
        ctx.beginPath(); ctx.arc(tx, gy - 32, safeR(16), 0, Math.PI * 2); ctx.fill();
        if (g3 > 0.2) {
          ctx.fillStyle = `rgba(253, 224, 71, ${0.85 * g3})`;
          ctx.beginPath(); ctx.arc(tx - 6, gy - 34, safeR(2.3), 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(tx + 5, gy - 28, safeR(2.3), 0, Math.PI * 2); ctx.fill();
        }
      }

    } else {
      // SHENZHEN: Futuristic Skyline (Ping An Spire + Spring Bamboo Tower) + Shenzhen Bay Cable-Stayed Bridge + Palms!
      const sSpan = 560;
      const sOff = (scrollX * 0.28) % sSpan;
      for (let k = -1; k <= Math.ceil(W / sSpan) + 1; k++) {
        const bx = k * sSpan - sOff;
        const baseY = waterY - 6 + rise;

        // Ping An Finance Center tapered futuristic spire
        const px = bx + 145;
        const ph = Math.min(H * 0.56, 224);
        ctx.fillStyle = '#13274a';
        ctx.beginPath();
        ctx.moveTo(px - 22, baseY);
        ctx.lineTo(px - 10, baseY - ph + 28);
        ctx.lineTo(px, baseY - ph);
        ctx.lineTo(px + 10, baseY - ph + 28);
        ctx.lineTo(px + 22, baseY);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Spring Bamboo Tower (春笋) curved bullet silhouette
        const sx = bx + 225;
        const sh = Math.min(H * 0.42, 168);
        ctx.fillStyle = '#172c54';
        ctx.beginPath();
        ctx.moveTo(sx - 18, baseY);
        ctx.quadraticCurveTo(sx - 20, baseY - sh * 0.72, sx, baseY - sh);
        ctx.quadraticCurveTo(sx + 20, baseY - sh * 0.72, sx + 18, baseY);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Tech towers + dense glowing cyan & warm gold window grids
        const towers = [
          { ox: 60, w: 36, h: 108 },
          { ox: 102, w: 28, h: 132 },
          { ox: 256, w: 38, h: 118 },
        ];
        towers.forEach(tw => {
          ctx.fillStyle = '#112242';
          ctx.fillRect(bx + tw.ox, baseY - tw.h, tw.w, tw.h);
          for (let r = 10; r < tw.h - 10; r += 12) {
            ctx.fillStyle = (r % 24 === 10) ? '#fde047' : '#67e8f9';
            ctx.fillRect(bx + tw.ox + 5, baseY - r, tw.w - 10, 3);
          }
        });
        // Ping An diagonal facade lights
        for (let r = 18; r < ph - 34; r += 16) {
          const hw = lerp(16, 6, r / ph);
          ctx.fillStyle = r % 32 === 18 ? '#fde047' : '#7dd3fc';
          ctx.fillRect(px - hw, baseY - r, hw * 2, 2.6);
        }

        // Shenzhen Bay Cable-Stayed Coastal Bridge!
        const brX = bx + 420;
        const brH = 122;
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(brX - 10, baseY); ctx.lineTo(brX, baseY - brH); ctx.lineTo(brX + 10, baseY);
        ctx.stroke();
        // Glowing fan of bridge cables
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.75)';
        ctx.lineWidth = 1.1;
        for (let c = 1; c <= 6; c++) {
          ctx.beginPath();
          ctx.moveTo(brX, baseY - brH + c * 9);
          ctx.lineTo(brX - c * 18, baseY - 14);
          ctx.moveTo(brX, baseY - brH + c * 9);
          ctx.lineTo(brX + c * 18, baseY - 14);
          ctx.stroke();
        }
        ctx.fillStyle = '#334155';
        ctx.fillRect(brX - 120, baseY - 16, 240, 5);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(brX - 118, baseY - 18, 236, 2);
      }

      // Coastal Palm Trees (+ bougainvillea blooms at Lv.3!)
      const palmSpan = 165;
      const palmOff = (scrollX * 0.5) % palmSpan;
      for (let k = -1; k <= Math.ceil(W / palmSpan) + 1; k++) {
        const px = k * palmSpan - palmOff + 40;
        const gy = waterY - 2;
        ctx.strokeStyle = '#2d3a4b';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(px, gy); ctx.quadraticCurveTo(px + 6, gy - 22, px + 10, gy - 40); ctx.stroke();
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 2.4;
        for (let f = -2; f <= 2; f++) {
          ctx.beginPath();
          ctx.moveTo(px + 10, gy - 40);
          ctx.quadraticCurveTo(px + 10 + f * 9, gy - 48, px + 10 + f * 15, gy - 36 + Math.abs(f) * 3);
          ctx.stroke();
        }
        if (g3 > 0.15) {
          // Magenta Shenzhen Bougainvillea (勒杜鹃) clusters!
          ctx.fillStyle = `rgba(236, 72, 153, ${0.88 * g3})`;
          ctx.beginPath();
          ctx.arc(px - 8, gy - 10, safeR(8 * g3), 0, Math.PI * 2);
          ctx.arc(px + 6, gy - 8, safeR(7 * g3), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Tier 5 Bonus: Radiant Glowing Crystal Spires shimmering beside skyline!
    if (g5 > 0.05) {
      const cSpan = 340;
      const cOff = (scrollX * 0.32) % cSpan;
      for (let k = -1; k <= Math.ceil(W / cSpan) + 1; k++) {
        const cx = k * cSpan - cOff + 85;
        const ch = (72 + (Math.abs(k) % 2) * 32) * g5;
        const cg = ctx.createLinearGradient(cx, waterY - ch, cx, waterY);
        cg.addColorStop(0, `rgba(255, 255, 255, ${0.9 * g5})`);
        cg.addColorStop(0.45, `rgba(103, 232, 249, ${0.62 * g5})`);
        cg.addColorStop(1, `rgba(168, 85, 247, ${0.22 * g5})`);
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(cx, waterY - ch);
        ctx.lineTo(cx + 12, waterY - ch * 0.25);
        ctx.lineTo(cx + 8, waterY);
        ctx.lineTo(cx - 8, waterY);
        ctx.lineTo(cx - 12, waterY - ch * 0.25);
        ctx.closePath(); ctx.fill();
      }
    }
  }

  // ---- Tier 3: Glowing Lantern Bridges + Drifting Boats / Hot-Air Balloons / Trams! ----
  function drawTier3FestiveLife(city, g3, waterY, dt) {
    if (g3 <= 0.02) return;

    // 1. Glowing Arched Lantern Bridge / String Lights along the waterfront
    const bSpan = 220;
    const bOff = (scrollX * 0.45) % bSpan;
    ctx.save();
    ctx.globalAlpha = g3;
    for (let k = -1; k <= Math.ceil(W / bSpan) + 1; k++) {
      const bx = k * bSpan - bOff;
      // Arched bridge span
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx, waterY - 22);
      ctx.quadraticCurveTo(bx + bSpan * 0.5, waterY - 40, bx + bSpan, waterY - 22);
      ctx.stroke();
      // Hanging glowing festive lanterns!
      for (let i = 1; i <= 5; i++) {
        const u = i / 6;
        const lx = bx + u * bSpan;
        const ly = waterY - 22 - Math.sin(u * Math.PI) * 16 + 4;
        const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, safeR(11));
        lg.addColorStop(0, '#fffdf2');
        lg.addColorStop(0.5, city.id === 'kyoto' ? 'rgba(251, 113, 133, 0.85)' : 'rgba(251, 191, 36, 0.85)');
        lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx, ly, safeR(11), 0, Math.PI * 2); ctx.fill();
      }
    }

    // 2. Gently Drifting Pastel Hot-Air Balloons (Paris / Banff) OR Luminous Sky Lanterns (Kyoto / Shenzhen)!
    balloons.forEach((bl, i) => {
      bl.x -= (14 + (i % 2) * 8) * dt;
      if (bl.x < -40) bl.x = W + 40;
      const by = H * bl.yFrac + Math.sin(time * 1.1 + bl.ph) * 10;
      if (city.id === 'paris' || city.id === 'banff') {
        // Colorful glowing hot-air balloon!
        ctx.fillStyle = bl.col1;
        ctx.beginPath(); ctx.ellipse(bl.x, by, safeR(12), safeR(14), 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = bl.col2;
        ctx.beginPath(); ctx.ellipse(bl.x, by, safeR(5), safeR(13.5), 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(bl.x - 3, by + 16, 6, 5);
      } else {
        // Floating warm sky-lantern (孔明灯 / 灯笼)
        const lg = ctx.createRadialGradient(bl.x, by, 1, bl.x, by, safeR(18));
        lg.addColorStop(0, '#fff9db');
        lg.addColorStop(0.5, 'rgba(251, 146, 60, 0.65)');
        lg.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(bl.x, by, safeR(18), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fb923c';
        roundRectPath(ctx, bl.x - 6, by - 8, 12, 14, 4);
        ctx.fill();
      }
    });

    // 3. Gliding Illuminated Sky-Tram / Gondola across horizon!
    const tramX = ((time * 58) % (W + 180)) - 90;
    const tramY = waterY - (city.id === 'banff' ? 68 : 22);
    if (city.id === 'banff') {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, tramY - 12); ctx.lineTo(W, tramY - 12); ctx.stroke();
    }
    ctx.fillStyle = city.id === 'banff' ? '#e11d48' : '#38bdf8';
    roundRectPath(ctx, tramX - 18, tramY - 10, 36, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tramX - 13, tramY - 7, 8, 5);
    ctx.fillRect(tramX - 2, tramY - 7, 8, 5);
    ctx.fillRect(tramX + 9, tramY - 7, 5, 5);
    ctx.restore();
  }

  // ---- Tier 4: MASSIVE Undulating Multi-Color Aurora Borealis + Floating Cloud-Shrines! ----
  function drawTier4AuroraAndShrines(g4, g6, waterY) {
    if (g4 <= 0.02) return;
    ctx.save();

    const bands = [
      { yOff: 0.05, amp: 28, freq: 0.0065, spd: 0.9, c1: [46, 245, 192], c2: [56, 189, 248], h: 0.42, a: 0.62 },
      { yOff: 0.13, amp: 24, freq: 0.009, spd: -0.68, c1: [168, 85, 247], c2: [244, 114, 182], h: 0.34, a: 0.48 },
    ];
    if (g6 > 0.05) {
      // Tier 6 Double-Layered Full Rainbow Aurora Crown!
      bands.push({ yOff: 0.02, amp: 22, freq: 0.0078, spd: 1.1, c1: [254, 240, 138], c2: [45, 212, 191], h: 0.32, a: 0.55 * g6 });
    }

    bands.forEach((ly, li) => {
      const topY = H * ly.yOff;
      const botY = Math.min(waterY, H * (ly.yOff + ly.h));
      const ag = ctx.createLinearGradient(0, topY - 24, 0, botY);
      ag.addColorStop(0, `rgba(${ly.c1[0]},${ly.c1[1]},${ly.c1[2]},0)`);
      ag.addColorStop(0.32, `rgba(${ly.c1[0]},${ly.c1[1]},${ly.c1[2]},${ly.a * g4})`);
      ag.addColorStop(0.7, `rgba(${ly.c2[0]},${ly.c2[1]},${ly.c2[2]},${ly.a * 0.58 * g4})`);
      ag.addColorStop(1, `rgba(${ly.c2[0]},${ly.c2[1]},${ly.c2[2]},0)`);

      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, botY);
      for (let x = 0; x <= W + 24; x += 16) {
        const wave = Math.sin(x * ly.freq + time * ly.spd + li * 2.1) * ly.amp
          + Math.cos(x * ly.freq * 2.0 - time * 0.52) * (ly.amp * 0.42);
        ctx.lineTo(x, topY + wave);
      }
      ctx.lineTo(W + 24, botY);
      ctx.closePath();
      ctx.fill();

      // Shimmering vertical aurora curtain rays
      const step = Math.max(24, Math.floor(W / 24));
      for (let x = 0; x <= W; x += step) {
        const sx = x + Math.sin(time * 0.7 + x * 0.02 + li) * 8;
        const yCrest = topY + Math.sin(sx * ly.freq + time * ly.spd + li * 2.1) * ly.amp;
        const streakA = (0.08 + 0.16 * (0.5 + 0.5 * Math.sin(time * 2.5 + x * 0.05 + li))) * g4;
        const sg = ctx.createLinearGradient(sx, yCrest - 10, sx, yCrest + H * 0.28);
        sg.addColorStop(0, `rgba(${ly.c1[0]},${ly.c1[1]},${ly.c1[2]},0)`);
        sg.addColorStop(0.4, `rgba(${ly.c1[0]},${ly.c1[1]},${ly.c1[2]},${streakA})`);
        sg.addColorStop(1, `rgba(${ly.c2[0]},${ly.c2[1]},${ly.c2[2]},0)`);
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 6, yCrest - 10, 12, H * 0.28);
      }
    });

    // Glowing Floating Cloud-Shrines drifting peacefully across the upper cloud sea!
    const shSpan = 420;
    const shOff = (scrollX * 0.18) % shSpan;
    ctx.globalAlpha = g4;
    for (let k = -1; k <= Math.ceil(W / shSpan) + 1; k++) {
      const sx = k * shSpan - shOff + 180;
      const sy = H * 0.30 + Math.sin(time * 1.2 + k) * 9;
      // Glowing halo
      const sg = ctx.createRadialGradient(sx, sy - 8, 2, sx, sy - 8, safeR(38));
      sg.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      sg.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy - 8, safeR(38), 0, Math.PI * 2); ctx.fill();
      // Cloud island cushion
      ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.beginPath();
      ctx.ellipse(sx, sy + 6, safeR(28), safeR(8), 0, 0, Math.PI * 2);
      ctx.fill();
      // Mini gilded floating shrine pavilion
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(sx - 11, sy - 12, 3, 16);
      ctx.fillRect(sx + 8, sy - 12, 3, 16);
      ctx.beginPath();
      ctx.moveTo(sx - 20, sy - 12);
      ctx.quadraticCurveTo(sx, sy - 25, sx + 20, sy - 12);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // ---- Tier 5: Rhythmic Festival Fireworks + Starlight Rain + Soaring Luminous Sky-Whales & Birds! ----
  function drawTier5StarlightAndWhales(g5, waterY, dt) {
    if (g5 <= 0.02) return;

    // 1. Rhythmic Golden Festival Fireworks bursting behind landmarks!
    if (fireworks.length < 5 && Math.random() < 0.042 * g5) {
      const pal = ['#fde047', '#38bdf8', '#fb7185', '#2dd4bf', '#c084fc'];
      fireworks.push({
        x: W * (0.12 + Math.random() * 0.76),
        y: H * (0.10 + Math.random() * 0.28),
        maxR: 38 + Math.random() * 34,
        life: 1.25,
        maxLife: 1.25,
        color: pal[Math.floor(Math.random() * pal.length)],
      });
    }

    // 2. Cascading Starlight Rain / Meteors!
    if (shootingStars.length < 5 && Math.random() < 0.075 * g5) {
      shootingStars.push({
        x: W * (0.20 + Math.random() * 0.82),
        y: H * (0.02 + Math.random() * 0.24),
        vx: -270 - Math.random() * 140,
        vy: 95 + Math.random() * 65,
        life: 0.72,
        maxLife: 0.72,
      });
    }
    shootingStars.forEach(ss => {
      const a = clamp(ss.life / ss.maxLife, 0, 1) * g5;
      const sg = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 0.16, ss.y - ss.vy * 0.16);
      sg.addColorStop(0, `rgba(255, 252, 224, ${a})`);
      sg.addColorStop(0.5, `rgba(103, 232, 249, ${a * 0.65})`);
      sg.addColorStop(1, 'rgba(103, 232, 249, 0)');
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 0.16, ss.y - ss.vy * 0.16);
      ctx.stroke();
    });

    // 3. Soaring Luminous Sky-Whales in the background!
    skyWhales.forEach(wh => {
      wh.x += wh.speed * dt;
      if (wh.x > W + 110) wh.x = -110;
      const wy = H * wh.yFrac + Math.sin(time * 1.1 + wh.ph) * 14;
      ctx.save();
      ctx.globalAlpha = 0.72 * g5;
      ctx.translate(wh.x, wy);
      ctx.scale(wh.scale, wh.scale);
      const wg = ctx.createLinearGradient(-44, 0, 44, 0);
      wg.addColorStop(0, 'rgba(103, 232, 249, 0.18)');
      wg.addColorStop(0.55, 'rgba(167, 139, 250, 0.52)');
      wg.addColorStop(1, 'rgba(254, 240, 138, 0.85)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(42, -2);
      ctx.quadraticCurveTo(22, -20, -14, -10);
      ctx.quadraticCurveTo(-34, -4, -46, -16);
      ctx.lineTo(-38, 0);
      ctx.lineTo(-48, 13);
      ctx.quadraticCurveTo(-24, 4, -8, 12);
      ctx.quadraticCurveTo(22, 16, 42, -2);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });

    // 4. Soaring Light-Bird Flock!
    spiritFlock.forEach((b, i) => {
      b.x += b.speed * dt;
      b.y = H * (0.14 + (i % 3) * 0.11) + Math.sin(time * 2.5 + b.ph) * 15;
      if (b.x > W + 45) b.x = -45;
      ctx.save();
      ctx.globalAlpha = g5;
      ctx.translate(b.x, b.y);
      const wingY = Math.sin(time * 8 + b.ph) * 7.5;
      ctx.strokeStyle = '#fff9df';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, wingY); ctx.quadraticCurveTo(-3, -4, 0, 0); ctx.quadraticCurveTo(3, -4, 8, wingY);
      ctx.stroke();
      ctx.restore();
    });
  }

  // ---- Tier 6 MAX: Cathedral Celestial Golden Halo + God-Rays + Rotating Gilded Temple Rings! ----
  function drawTier6SanctumCrown(g6, waterY) {
    if (g6 <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = g6;

    const cx = W * 0.5;
    const cy = H * 0.34;

    // 1. Cathedral-like Celestial Golden Halo & Rotating Sunburst God-Rays!
    const hg = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(W, H) * 0.52);
    hg.addColorStop(0, 'rgba(255, 252, 224, 0.55)');
    hg.addColorStop(0.32, 'rgba(253, 224, 71, 0.25)');
    hg.addColorStop(0.65, 'rgba(192, 132, 252, 0.1)');
    hg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, W, waterY);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.14);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.11)' : 'rgba(103, 232, 249, 0.08)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.07) * W * 0.7, Math.sin(a - 0.07) * W * 0.7);
      ctx.lineTo(Math.cos(a + 0.07) * W * 0.7, Math.sin(a + 0.07) * W * 0.7);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // 2. Floating Gilded Temple Astrolabe Rings crowning the sky!
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, safeR(Math.min(W * 0.28, 175)), safeR(44), Math.sin(time * 0.4) * 0.14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(103, 232, 249, 0.62)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, safeR(Math.min(W * 0.22, 135)), safeR(30), -Math.sin(time * 0.5) * 0.18 + 0.2, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing temple gems orbiting the gilded ring
    for (let j = 0; j < 6; j++) {
      const a = time * 0.55 + (j / 6) * Math.PI * 2;
      const gx = Math.cos(a) * Math.min(W * 0.28, 175);
      const gy = Math.sin(a) * 44;
      ctx.fillStyle = j % 2 === 0 ? '#fffef0' : '#67e8f9';
      ctx.beginPath(); ctx.arc(gx, gy, safeR(3.5), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  // ---- Water Plane with Dynamic Tier 0..6 Reflections & Boats ----
  function drawWaterPlane(city, envVis, waterY, dt) {
    const g1 = clamp(envVis, 0, 1);
    const g3 = clamp(envVis - 2, 0, 1);
    const g4 = clamp(envVis - 3, 0, 1);
    const g6 = clamp(envVis - 5, 0, 1);

    const wg = ctx.createLinearGradient(0, waterY, 0, H);
    wg.addColorStop(0, sampleTierHex(city.waterTiers, envVis, 0));
    wg.addColorStop(1, sampleTierHex(city.waterTiers, envVis, 1));
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterY, W, H - waterY);

    // Tier 4+: Shimmering Turquoise/Violet Aurora Reflections across the water!
    if (g4 > 0.05) {
      const ar = ctx.createLinearGradient(0, waterY, W, H);
      ar.addColorStop(0, `rgba(45, 212, 191, ${0.24 * g4})`);
      ar.addColorStop(0.5, `rgba(168, 85, 247, ${0.2 * g4})`);
      ar.addColorStop(1, `rgba(254, 240, 138, ${0.26 * (g4 * 0.4 + g6 * 0.8)})`);
      ctx.fillStyle = ar;
      ctx.fillRect(0, waterY, W, H - waterY);
    }

    // Horizon sheen line
    ctx.fillStyle = g6 > 0.1
      ? `rgba(254, 240, 138, ${0.55 * g6 + 0.2})`
      : `rgba(255, 232, 178, ${0.12 + 0.25 * g1})`;
    ctx.fillRect(0, waterY - 1, W, 3);

    // Tier 3+: Illuminated Drifting Boats / River Lanterns!
    if (g3 > 0.08) {
      movingVehicles.forEach(bt => {
        bt.x += bt.dir * bt.speed * dt;
        if (bt.x > W + 65) bt.x = -65;
        if (bt.x < -65) bt.x = W + 65;
        const by = clamp(waterY + bt.yOff, waterY + 12, H - 16);
        const wakeG = ctx.createLinearGradient(bt.x - bt.dir * 52, by, bt.x, by);
        wakeG.addColorStop(0, 'rgba(255, 214, 112, 0)');
        wakeG.addColorStop(1, `rgba(255, 224, 132, ${0.55 * g3})`);
        ctx.fillStyle = wakeG;
        ctx.fillRect(bt.dir > 0 ? bt.x - 52 : bt.x, by + 3, 52, 4);
        ctx.fillStyle = '#241a38';
        ctx.beginPath();
        ctx.moveTo(bt.x - 16, by); ctx.lineTo(bt.x + 16, by);
        ctx.lineTo(bt.x + 11, by + 6); ctx.lineTo(bt.x - 11, by + 6);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(255, 240, 178, ${0.92 * g3})`;
        ctx.fillRect(bt.x - 10, by - 4, 20, 4);
      });
    }

    // Shimmering wavelets (dramatically more luminous & bioluminescent by Tier 6!)
    const waveCount = 20 + Math.round(envVis * 5);
    for (let i = 0; i < waveCount; i++) {
      const rx = ((i * 73 - scrollX * 0.65) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const ry = waterY + 5 + (i % 7) * ((H - waterY - 10) / 7);
      const rw = 16 + (i % 4) * 14 + g6 * 12;
      const al = (0.05 + 0.06 * envVis) * (0.45 + 0.55 * Math.sin(time * 3 + i * 1.1));
      if (g6 > 0.2) {
        const cols = [`rgba(254,240,138,${al})`, `rgba(103,232,249,${al})`, `rgba(244,114,182,${al})`];
        ctx.fillStyle = cols[i % 3];
      } else if (g4 > 0.2) {
        ctx.fillStyle = i % 2 === 0 ? `rgba(94,234,212,${al})` : `rgba(192,132,252,${al})`;
      } else {
        ctx.fillStyle = `rgba(255, 236, 186, ${al})`;
      }
      ctx.fillRect(rx, ry, rw, 2);
    }

    // Hero reflection
    if (mode !== 'boss') {
      const reflY = clamp(waterY + 10 + (waterY - player.y) * 0.2, waterY + 6, H - 6);
      const pRefR = safeR(22 + evoStage * 7);
      const rg = ctx.createRadialGradient(player.x, reflY, 2, player.x, reflY, pRefR);
      rg.addColorStop(0, 'rgba(255, 238, 168, 0.42)');
      rg.addColorStop(1, 'rgba(255, 238, 168, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(player.x, reflY, pRefR, safeR(9), 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---- Weather / Ambient Motes (quiet dust at Lv.0 -> blooming petals/stardust Lv.3+) ----
  function drawWeather(city, envVis, waterY, dt) {
    const g3 = clamp(envVis - 2, 0, 1);
    const activeCount = Math.round(16 + envVis * 6.5);

    for (let idx = 0; idx < Math.min(activeCount, weather.length); idx++) {
      const p = weather[idx];
      if (g3 > 0.15 && city.id === 'kyoto') {
        // Swirling Kyoto sakura & crimson maple petals!
        p.x += (p.vx * 0.9 + Math.sin(time * 2 + p.ph) * 18) * dt;
        p.y += p.vy * 0.85 * dt;
        p.rot += p.vrot * dt;
        if (p.x < -16) p.x = W + 16;
        if (p.y > waterY) { p.y = -10; p.x = Math.random() * (W + 40); }
        const pal = ['#fb7185', '#f43f5e', '#f9a8d4', '#f59e0b'];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = pal[p.hueIdx];
        ctx.globalAlpha = 0.72 * g3;
        ctx.beginPath(); ctx.ellipse(0, 0, safeR(5.5), safeR(3.2), 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        continue;
      }

      // Quiet snow/dust at Lv.0 -> luminous floating starlight fireflies at Lv.3+
      p.x += (-12 + Math.sin(time * 1.4 + p.ph) * 16) * dt;
      p.y += (envVis >= 3 ? -8 : 14) * dt;
      if (p.x < -10) p.x = W + 10;
      if (p.y > waterY) p.y = 8;
      if (p.y < 8) p.y = waterY - 6;
      const rad = safeR(1.3 + p.depth * 0.85);
      ctx.fillStyle = envVis >= 3
        ? `rgba(254, 240, 138, ${0.35 + 0.45 * (0.5 + 0.5 * Math.sin(time * 4 + p.ph))})`
        : `rgba(220, 232, 248, ${0.26 + p.depth * 0.12})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
    }
  }

  // =========================================================================
  // 14. COLLECTIBLE STARLIGHTS + DUAL COLOR-CODED TRIGGER ORBS + LIVE HERO
  // =========================================================================

  function drawStarlightOrbs(dt, waterY) {
    const form = getCurrentForm();
    const collectR = 30 + evoStage * 4.5;
    const autoMagR = 56 + evoStage * 11 + Math.min(totalOrbsEaten * 1.5, 32);

    for (let i = 0; i < starOrbs.length; i++) {
      const o = starOrbs[i];
      if (mode === 'gliding' || mode === 'cover') {
        const dx = player.x - o.x;
        const dy = player.y - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (mode === 'gliding' && (o.mag || dist < autoMagR)) {
          const pullSpd = o.mag ? 410 : 225;
          o.x += (dx / dist) * pullSpd * dt;
          o.y += (dy / dist) * pullSpd * dt;
        } else {
          o.x += o.vx * dt;
          o.y += Math.sin(time * 2.5 + o.ph) * 18 * dt;
        }
        if (o.x < -24) { starOrbs[i] = spawnOneOrb(); continue; }

        if (mode === 'gliding' && dist < collectR) {
          totalOrbsEaten += 1;
          chimeCombo += 1;
          player.glow = Math.min(2.2, player.glow + 0.3);
          player.eatPulse = 1.0;
          playEatChime(chimeCombo);
          spawnSparkBurst(o.x, o.y, 8, ['#fff9db', '#fde047', '#67e8f9'], 0.78);
          starOrbs[i] = spawnOneOrb();

          if (evoStage < EVO_FORMS.length - 1 && !evoOrb.active) {
            evoEnergy += 1;
            updateHud();
            if (evoEnergy >= form.needOrbs) {
              spawnEvolutionRing();
            }
          } else {
            updateHud();
          }
          continue;
        }
      }

      // Small glowing starlight mote
      const gr = safeR(12.5 + (o.mag ? 5 : 0) + Math.sin(time * 5 + o.ph) * 1.8);
      const og = ctx.createRadialGradient(o.x, o.y, 0.5, o.x, o.y, gr);
      og.addColorStop(0, 'rgba(255, 254, 240, 0.98)');
      og.addColorStop(0.45, 'rgba(103, 232, 249, 0.55)');
      og.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(o.x, o.y, gr, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#fffef2';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - 5); ctx.lineTo(o.x + 1.8, o.y - 1.8);
      ctx.lineTo(o.x + 5, o.y); ctx.lineTo(o.x + 1.8, o.y + 1.8);
      ctx.lineTo(o.x, o.y + 5); ctx.lineTo(o.x - 1.8, o.y + 1.8);
      ctx.lineTo(o.x - 5, o.y); ctx.lineTo(o.x - 1.8, o.y - 1.8);
      ctx.closePath(); ctx.fill();
    }
  }

  // ---- Orb 1: WARM GOLD City Memory Pillar (🏙️ 风景记忆光柱) ----
  function drawCityMemoryOrb(dt, waterY) {
    const cst = getCurrentCityState();
    if (cst.tier >= 6 || mode === 'boss' || mode === 'evolving') return;

    cityOrb.x = lerp(cityOrb.x, cityOrb.targetX + Math.sin(time * 0.8) * 14, Math.min(1, dt * 2.2));
    cityOrb.y = lerp(cityOrb.y, cityOrb.targetY + Math.sin(time * 1.65) * 13, Math.min(1, dt * 2.2));
    cityOrb.pulse = Math.max(0, cityOrb.pulse - dt * 1.2);
    cityOrb.cooldown = Math.max(0, cityOrb.cooldown - dt);
    cityOrb.guideBeam = Math.max(0, cityOrb.guideBeam - dt * 0.75);

    if (cityOrb.guideBeam > 0.02) {
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${0.72 * cityOrb.guideBeam})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(cityOrb.x, cityOrb.y); ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    const boost = 1 + cityOrb.pulse * 0.32;

    // Warm Golden Vertical Sky Pillar!
    const pil = ctx.createLinearGradient(cityOrb.x, 0, cityOrb.x, waterY);
    pil.addColorStop(0, 'rgba(251, 191, 36, 0)');
    pil.addColorStop(0.5, `rgba(251, 191, 36, ${0.24 + 0.16 * cityOrb.pulse})`);
    pil.addColorStop(1, 'rgba(251, 191, 36, 0.05)');
    ctx.fillStyle = pil;
    ctx.fillRect(cityOrb.x - 18, 0, 36, waterY);

    // Warm Gold Halo
    const haloR = safeR(52 * boost);
    const hg = ctx.createRadialGradient(cityOrb.x, cityOrb.y, 4, cityOrb.x, cityOrb.y, haloR);
    hg.addColorStop(0, 'rgba(255, 251, 235, 0.96)');
    hg.addColorStop(0.42, 'rgba(251, 191, 36, 0.56)');
    hg.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(cityOrb.x, cityOrb.y, haloR, 0, Math.PI * 2); ctx.fill();

    // Spinning Warm-Gold Compass Ring
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.88)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cityOrb.x, cityOrb.y, safeR(28 * boost), safeR(11 * boost), time * 0.8, 0, Math.PI * 2);
    ctx.stroke();

    // Golden Sun-Lantern Diamond Core
    ctx.translate(cityOrb.x, cityOrb.y);
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(14, -4); ctx.lineTo(18, 0); ctx.lineTo(14, 4);
    ctx.lineTo(0, 20); ctx.lineTo(-14, 4); ctx.lineTo(-18, 0); ctx.lineTo(-14, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(0, 0, safeR(5.5), 0, Math.PI * 2); ctx.fill();

    // Crisp Color-Coded Pill Label!
    const nextTier = CITY_TIERS[cst.tier + 1];
    const lbl = `🏙️ 风景光柱 · 升Lv.${cst.tier + 1} ${nextTier.name}`;
    ctx.font = '800 11px "PingFang SC", -apple-system, sans-serif';
    const lw = ctx.measureText(lbl).width + 18;
    roundRectPath(ctx, -lw / 2, -46, lw, 22, 11);
    ctx.fillStyle = 'rgba(30, 18, 6, 0.84)';
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, 0, -35);
    ctx.restore();

    if (mode === 'gliding' && cityOrb.cooldown <= 0) {
      if (Math.hypot(player.x - cityOrb.x, player.y - cityOrb.y) < 42) {
        openUnifiedQuiz('city');
      }
    }
  }

  // ---- Orb 2: ELECTRIC CYAN/VIOLET Evolution Ring (🧬 进化星环) ----
  function drawEvolutionRingOrb(dt) {
    if (!evoOrb.active || evoStage >= EVO_FORMS.length - 1 || mode === 'boss' || mode === 'evolving') return;

    evoOrb.x = lerp(evoOrb.x, evoOrb.targetX + Math.cos(time * 1.4) * 10, Math.min(1, dt * 3.0));
    evoOrb.y = lerp(evoOrb.y, evoOrb.targetY + Math.sin(time * 2.1) * 12, Math.min(1, dt * 3.0));
    evoOrb.cooldown = Math.max(0, evoOrb.cooldown - dt);
    evoOrb.spawnFlash = Math.max(0, evoOrb.spawnFlash - dt * 1.4);

    // Subtle electric guide tether from player to Evolution Ring!
    ctx.save();
    const tg = ctx.createLinearGradient(player.x, player.y, evoOrb.x, evoOrb.y);
    tg.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    tg.addColorStop(1, 'rgba(168, 85, 247, 0.65)');
    ctx.strokeStyle = tg;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(evoOrb.x, evoOrb.y); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(evoOrb.x, evoOrb.y);
    const pulse = 1 + Math.sin(time * 6.5) * 0.08 + evoOrb.spawnFlash * 0.35;

    // Electric Cyan-Violet Aura
    const hg = ctx.createRadialGradient(0, 0, 4, 0, 0, safeR(54 * pulse));
    hg.addColorStop(0, 'rgba(236, 254, 255, 0.96)');
    hg.addColorStop(0.38, 'rgba(56, 189, 248, 0.62)');
    hg.addColorStop(0.72, 'rgba(168, 85, 247, 0.42)');
    hg.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(0, 0, safeR(54 * pulse), 0, Math.PI * 2); ctx.fill();

    // Counter-Rotating Electric DNA / Rune Rings!
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, safeR(26 * pulse), safeR(12 * pulse), time * 2.4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, safeR(26 * pulse), safeR(12 * pulse), -time * 2.1 + 1.0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright core ring
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, safeR(11 * pulse), 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(0, 0, safeR(6.5), 0, Math.PI * 2); ctx.fill();

    // Crisp Electric Cyan/Violet Label!
    const nf = EVO_FORMS[evoStage + 1];
    const lbl = `🧬 进化星环 · 升Lv.${nf.lv} ${nf.short}`;
    ctx.font = '800 11px "PingFang SC", -apple-system, sans-serif';
    const lw = ctx.measureText(lbl).width + 18;
    roundRectPath(ctx, -lw / 2, -46, lw, 22, 11);
    ctx.fillStyle = 'rgba(16, 14, 48, 0.88)';
    ctx.fill();
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#a5f3fc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, 0, -35);
    ctx.restore();

    if (mode === 'gliding' && evoOrb.cooldown <= 0) {
      if (Math.hypot(player.x - evoOrb.x, player.y - evoOrb.y) < 42) {
        openUnifiedQuiz('evo');
      }
    }
  }

  // ---- Update & Draw Live Hero + Distinct Per-Form Trails ----
  function updateAndDrawLiveHero(dt, waterY) {
    if (mode === 'cover') {
      player.tx = W * 0.24 + Math.sin(time * 0.7) * 32;
      player.ty = H * 0.44 + Math.cos(time * 1.1) * 22;
    } else if (mode === 'gliding') {
      let kx = 0, ky = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) kx -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) kx += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) ky -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) ky += 1;
      if (joy.active && (Math.abs(joy.dx) > 0.05 || Math.abs(joy.dy) > 0.05)) {
        kx = joy.dx;
        ky = joy.dy;
      }
      if (kx !== 0 || ky !== 0) {
        player.autoTarget = null;
        const mag = Math.hypot(kx, ky) || 1;
        const spd = joy.active ? 320 * Math.min(1, mag) : 310;
        player.tx = clamp(player.x + (kx / mag) * spd * 0.22, 42, W - 42);
        player.ty = clamp(player.y + (ky / mag) * spd * 0.22, 46, waterY - 22);
      } else if (player.autoTarget === 'evo' && evoOrb.active) {
        player.tx = evoOrb.x;
        player.ty = evoOrb.y;
      } else if (player.autoTarget === 'city' && getCurrentCityState().tier < 6) {
        player.tx = cityOrb.x;
        player.ty = cityOrb.y;
      }
    }

    const boundedTx = clamp(player.tx, 42, W - 42);
    const boundedTy = clamp(player.ty, 46, waterY - 22);

    if (mode === 'gliding' || mode === 'cover') {
      const spring = 5.8;
      const damp = Math.min(1, dt * 8.0);
      player.vx = lerp(player.vx, (boundedTx - player.x) * spring, damp);
      player.vy = lerp(player.vy, (boundedTy - player.y) * spring + Math.sin(time * 2.5) * 8, damp);
      player.x = clamp(player.x + player.vx * dt, 34, W - 34);
      player.y = clamp(player.y + player.vy * dt, 38, waterY - 18);
      player.flap = Math.max(0, player.flap - dt * 1.9);
      player.eatPulse = Math.max(0, player.eatPulse - dt * 3.2);
      player.glow = lerp(player.glow, 1.0 + evoStage * 0.08, Math.min(1, dt * 3.0));
      player.ahogeTimer = Math.max(0, player.ahogeTimer - dt);
    }

    // Verlet Tail Chain
    const form = getCurrentForm();
    const activeLen = clamp(form.tailLen, 6, MAX_TAIL_NODES - 1);
    const segDist = evoStage === 4 ? 10.2 : (7.8 + evoStage * 0.8);
    tail[0].x = player.x - (evoStage === 4 ? 10 : 6);
    tail[0].y = player.y + 1;
    for (let i = 1; i <= activeLen; i++) {
      const prev = tail[i - 1];
      const cur = tail[i];
      cur.x -= (94 + evoStage * 12) * dt;
      cur.y += Math.sin(time * 6.0 - i * 0.55) * (15 + i * 0.9) * dt;
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > segDist) {
        cur.x = prev.x + (dx / d) * segDist;
        cur.y = prev.y + (dy / d) * segDist;
      }
    }

    // Per-Stage Distinct Trail Rendering!
    ctx.save();
    if (evoStage === 0) {
      // Lv.1 Firefly: faint pale-cyan dot trail
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        ctx.fillStyle = `rgba(165, 243, 252, ${(0.55 * ratio).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(tail[i].x, tail[i].y, safeR(2.6 * ratio), 0, Math.PI * 2); ctx.fill();
      }
    } else if (evoStage === 1) {
      // Lv.2 Sky Koi: turquoise-gold silk ribbon
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        ctx.strokeStyle = i % 2 === 0 ? `rgba(45, 212, 191, ${0.62 * ratio})` : `rgba(253, 224, 71, ${0.52 * ratio})`;
        ctx.lineWidth = Math.max(2, 7.5 * ratio);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tail[i - 1].x, tail[i - 1].y); ctx.lineTo(tail[i].x, tail[i].y); ctx.stroke();
      }
    } else if (evoStage === 2) {
      // Lv.3 Stained-Glass Butterfly: shedding bright magenta-gold stardust!
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        const p = tail[i];
        ctx.fillStyle = i % 2 === 0 ? `rgba(244, 114, 182, ${0.82 * ratio})` : `rgba(253, 224, 71, ${0.85 * ratio})`;
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(time * 5 + i) * 5, p.y + Math.cos(time * 4 + i) * 5, safeR(4.2 * ratio), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (evoStage === 3) {
      // Lv.4 Aurora Pegasus: shimmering aurora mane ribbon
      const cols = ['rgba(94,234,212,', 'rgba(125,211,252,', 'rgba(192,132,252,', 'rgba(254,240,138,'];
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        ctx.strokeStyle = `${cols[i % 4]}${(0.72 * ratio).toFixed(2)})`;
        ctx.lineWidth = Math.max(2.5, 11 * ratio);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tail[i - 1].x, tail[i - 1].y); ctx.lineTo(tail[i].x, tail[i].y); ctx.stroke();
      }
    } else if (evoStage >= 5) {
      // Lv.6 Six-Winged Seraph + Blue Cat: dazzling rainbow stardust wake!
      const rainbow = ['#fb7185', '#fbbf24', '#fde047', '#2dd4bf', '#38bdf8', '#c084fc'];
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        ctx.strokeStyle = rainbow[i % rainbow.length];
        ctx.globalAlpha = 0.72 * ratio;
        ctx.lineWidth = Math.max(3, 15 * ratio);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tail[i - 1].x, tail[i - 1].y); ctx.lineTo(tail[i].x, tail[i].y); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(tail[i].x, tail[i].y, safeR(4.4 * ratio), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    const tilt = clamp(player.vy * 0.0022, -0.34, 0.34);
    drawHeroCreature(ctx, evoStage, {
      x: player.x,
      y: player.y,
      scale: 1 + player.eatPulse * 0.09,
      tilt,
      flap: player.flap,
      glow: player.glow,
      tSec: time,
      ahoge: player.ahogeTimer > 0,
      shield: shieldCount > 0,
      tailNodes: tail,
    });
  }

  // =========================================================================
  // 15. FULL-CANVAS 1.55s DIGIMON EVOLUTION CINEMATIC + 1.38s CITY SHOCKWAVE
  // =========================================================================

  function renderEvolutionCinematic(dt) {
    if (!evoAnim) return;
    evoAnim.t += dt;
    const p = clamp(evoAnim.t / evoAnim.dur, 0, 1);

    // Morph at peak starburst flash!
    if (p >= 0.46 && !evoAnim.switched) {
      evoAnim.switched = true;
      evoStage = evoAnim.toStage;
      player.ahogeTimer = 0;
      spawnSparkBurst(player.x, player.y, 58, ['#ffffff', '#fde047', '#67e8f9', '#f472b6', '#c084fc'], 1.85);
      ripples.push({ x: player.x, y: player.y, r: 10, maxR: Math.max(W, H) * 0.9, delay: 0, alpha: 0.98, color: '#fef08a', width: 9 });
      ripples.push({ x: player.x, y: player.y, r: 10, maxR: Math.max(W, H) * 0.72, delay: 0.08, alpha: 0.9, color: '#67e8f9', width: 5 });
    }

    const cx = W * 0.5;
    const cy = H * 0.54;
    const heroX = lerp(player.x, cx, Math.sin(p * Math.PI));
    const heroY = lerp(player.y, cy, Math.sin(p * Math.PI));

    ctx.save();
    // 1. Dramatic Aurora-Spotlight Dimming!
    const dimA = p < 0.46 ? 0.74 * (p / 0.46) : 0.72 * (1 - (p - 0.46) / 0.54);
    ctx.fillStyle = `rgba(5, 10, 26, ${clamp(dimA, 0, 0.76)})`;
    ctx.fillRect(0, 0, W, H);

    const spot = ctx.createRadialGradient(heroX, heroY, 10, heroX, heroY, Math.min(W, H) * 0.48);
    spot.addColorStop(0, 'rgba(103, 232, 249, 0.34)');
    spot.addColorStop(0.45, 'rgba(168, 85, 247, 0.18)');
    spot.addColorStop(1, 'rgba(5, 10, 26, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // 2. Contracting Golden Rune & Double-Helix DNA Rings (0 .. 0.52)
    if (p < 0.52) {
      const k = 1 - p / 0.52;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + time * 9.5;
        const rad = 24 + k * Math.min(W, H) * 0.46;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.92)' : 'rgba(103, 232, 249, 0.88)';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(heroX + Math.cos(ang) * rad, heroY + Math.sin(ang) * rad);
        ctx.lineTo(heroX + Math.cos(ang + 0.45) * Math.max(8, rad - 44), heroY + Math.sin(ang + 0.45) * Math.max(8, rad - 44));
        ctx.stroke();
      }
      // Contracting tilted rune rings
      [0, 1, 2].forEach(ri => {
        ctx.strokeStyle = ri === 0 ? '#fde047' : (ri === 1 ? '#67e8f9' : '#c084fc');
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(heroX, heroY, safeR(38 + k * (96 + ri * 24)), safeR(15 + k * 34), time * (5 + ri * 2) * (ri % 2 === 0 ? 1 : -1), 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    // 3. Radial Starburst Rays at Peak! (0.36 .. 0.80)
    if (p > 0.36 && p < 0.84) {
      const rp = Math.sin(((p - 0.36) / 0.48) * Math.PI);
      ctx.save();
      ctx.translate(heroX, heroY);
      ctx.rotate(time * 2.2);
      evoAnim.rays.forEach((ray, i) => {
        const rayLen = Math.max(W, H) * 0.65 * ray.len * rp;
        ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${0.46 * rp})` : `rgba(103, 232, 249, ${0.38 * rp})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ray.ang - 0.05) * rayLen, Math.sin(ray.ang - 0.05) * rayLen);
        ctx.lineTo(Math.cos(ray.ang + 0.05) * rayLen, Math.sin(ray.ang + 0.05) * rayLen);
        ctx.closePath(); ctx.fill();
      });
      ctx.restore();
    }

    // 4. Showcase the Creature Morphing & Growing Dramatically LARGER!
    const showStage = evoAnim.switched ? evoAnim.toStage : evoAnim.fromStage;
    const zoom = evoAnim.switched ? (1.42 - 0.14 * clamp((p - 0.46) / 0.54, 0, 1)) : (1.1 + p * 0.45);
    drawHeroCreature(ctx, showStage, {
      x: heroX,
      y: heroY,
      scale: zoom,
      flap: 1.0,
      glow: 2.3,
      tSec: time,
      shield: shieldCount > 0,
      tailNodes: null,
    });

    // 5. Blinding White-Gold Starburst Flash Peak (0.38 .. 0.62)
    if (p > 0.38 && p < 0.64) {
      const flash = Math.sin(((p - 0.38) / 0.26) * Math.PI);
      ctx.fillStyle = `rgba(255, 252, 228, ${clamp(flash * 0.94, 0, 0.96)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 6. HUGE Glowing Digimon Evolution Banner! (0.48 .. 1.0)
    if (p >= 0.48) {
      const bp = easeOutCubic((p - 0.48) / 0.2);
      const ofm = EVO_FORMS[evoAnim.fromStage];
      const nfm = EVO_FORMS[evoAnim.toStage];
      ctx.save();
      ctx.globalAlpha = bp;
      const bw = Math.min(W - 22, 480);
      const bh = 78;
      const bx = (W - bw) / 2;
      const by = clamp(H * 0.08, 14, 48);

      roundRectPath(ctx, bx, by, bw, bh, 16);
      ctx.fillStyle = 'rgba(11, 18, 42, 0.92)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#67e8f9';
      ctx.font = '800 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(evoAnim.fromHard ? '⚡ SUPER EVOLUTION · 高难超级进化 ⚡' : '⚡ DIGIMON EVOLUTION · 形态究极蜕变 ⚡', W / 2, by + 22);

      ctx.fillStyle = '#fef08a';
      ctx.font = `800 ${W < 420 ? 14.5 : 17.5}px "PingFang SC", "Songti SC", sans-serif`;
      ctx.fillText(`⚡ 进化成功！【${ofm.short}】➜【${nfm.name}】！`, W / 2, by + 47);

      ctx.fillStyle = '#e0f2fe';
      ctx.font = '700 11.5px "PingFang SC", sans-serif';
      ctx.fillText(
        `${nfm.desc}${evoAnim.grantShield ? ' · 🛡️ 极光护盾 +1!' : ''}`,
        W / 2,
        by + 66
      );
      ctx.restore();
    }
    ctx.restore();

    if (evoAnim.t >= evoAnim.dur) {
      const nfm = EVO_FORMS[evoStage];
      evoAnim = null;
      mode = 'gliding';
      updateHud();
      showToast(`⚡ 进化成功！当前形态 Lv.${nfm.lv}/6【${nfm.name}】！`, 'evo', 4200);
      checkPeakAutoReady();
      if (pendingBossAuto) startBossCinematic();
    }
  }

  function renderCityUpgradeShockwave(dt) {
    if (!cityUpgradeAnim) return;
    cityUpgradeAnim.t += dt;
    const p = clamp(cityUpgradeAnim.t / cityUpgradeAnim.dur, 0, 1);

    ctx.save();
    // 1. Sweeping Full-Canvas Golden Wave Band left-to-right!
    const sweepX = lerp(-W * 0.25, W * 1.25, easeOutCubic(clamp(p / 0.72, 0, 1)));
    const bandW = W * 0.34;
    const swG = ctx.createLinearGradient(sweepX - bandW, 0, sweepX + bandW, 0);
    swG.addColorStop(0, 'rgba(254, 240, 138, 0)');
    swG.addColorStop(0.5, `rgba(254, 240, 138, ${0.46 * (1 - p)})`);
    swG.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = swG;
    ctx.fillRect(0, 0, W, H);

    // 2. Expanding Golden Radial Shockwave Ring!
    const rad = easeOutCubic(p) * Math.hypot(W, H) * 1.1;
    ctx.strokeStyle = `rgba(253, 224, 71, ${clamp((1 - p) * 1.15, 0, 1)})`;
    ctx.lineWidth = Math.max(2, 13 * (1 - p));
    ctx.beginPath(); ctx.arc(cityUpgradeAnim.x, cityUpgradeAnim.y, safeR(rad), 0, Math.PI * 2); ctx.stroke();

    // 3. Bold Poetic Callout Banner centered on screen!
    const alpha = p < 0.14 ? p / 0.14 : (p > 0.82 ? (1 - p) / 0.18 : 1);
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const bw = Math.min(W - 22, 470);
    const bh = 68;
    const bx = (W - bw) / 2;
    const by = clamp(H * 0.16, 48, 92);

    roundRectPath(ctx, bx, by, bw, bh, 16);
    ctx.fillStyle = 'rgba(18, 16, 36, 0.90)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.font = `800 ${W < 420 ? 14 : 17}px "Songti SC", "PingFang SC", sans-serif`;
    ctx.fillText(`✨ 城市蜕变 Lv.${cityUpgradeAnim.newTier}/6：【${cityUpgradeAnim.tierName}】已点亮！`, W / 2, by + 27);

    ctx.fillStyle = '#bae6fd';
    ctx.font = `600 ${W < 420 ? 11 : 12.5}px "PingFang SC", sans-serif`;
    ctx.fillText(cityUpgradeAnim.tierSub, W / 2, by + 51);
    ctx.restore();

    if (cityUpgradeAnim.t >= cityUpgradeAnim.dur) {
      cityUpgradeAnim = null;
    }
  }

  // =========================================================================
  // 16. BOSS CINEMATIC RENDERER: 「褪色周一暗影鲸」 (6 HONEST ENDINGS)
  // =========================================================================

  function drawMondayShadowWhale(g, bx, by, sc, tSec, damageShake, sleepyCloud) {
    g.save();
    g.translate(bx + (damageShake ? (Math.random() - 0.5) * 14 : 0), by + Math.sin(tSec * 2.5) * 8);
    g.scale(sc, sc);

    if (sleepyCloud) {
      // Ending E5: Purified into a happy sleepy pastel cloud-whale!
      g.fillStyle = '#e0f2fe';
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(0, 0, safeR(46), safeR(28), 0, 0, Math.PI * 2);
      g.fill(); g.stroke();
      g.strokeStyle = '#334155';
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(-14, -4, safeR(6), 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
      g.fillStyle = '#fde047';
      g.font = '800 16px sans-serif';
      g.fillText('Zzz…', 20, -24);
      g.restore();
      return;
    }

    // Dark crimson-indigo Monday shadow aura
    const ag = g.createRadialGradient(0, 0, 10, 0, 0, safeR(88));
    ag.addColorStop(0, 'rgba(159, 18, 57, 0.72)');
    ag.addColorStop(0.55, 'rgba(49, 12, 82, 0.52)');
    ag.addColorStop(1, 'rgba(15, 23, 42, 0)');
    g.fillStyle = ag;
    g.beginPath(); g.arc(0, 0, safeR(88), 0, Math.PI * 2); g.fill();

    // Colossal Spectral Sky-Whale Silhouette facing LEFT!
    g.fillStyle = '#1b1133';
    g.strokeStyle = '#f43f5e';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(-64, 4);
    g.quadraticCurveTo(-56, -42, 2, -38);
    g.quadraticCurveTo(44, -34, 62, -6);
    g.lineTo(84, -28);
    g.lineTo(74, 0);
    g.lineTo(86, 24);
    g.quadraticCurveTo(48, 12, 24, 28);
    g.quadraticCurveTo(-28, 42, -64, 4);
    g.closePath();
    g.fill();
    g.stroke();

    // Glowing angry eye
    g.fillStyle = '#fb7185';
    g.beginPath(); g.ellipse(-34, -10, safeR(9), safeR(5.5), 0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff1f2';
    g.beginPath(); g.arc(-36, -10, safeR(2.8), 0, Math.PI * 2); g.fill();

    // Roaring Whale Jaw + 2 Comical Buck Teeth
    g.fillStyle = '#4c0519';
    g.beginPath();
    g.moveTo(-58, 6); g.quadraticCurveTo(-30, 26, -6, 12); g.lineTo(-42, 4); g.closePath(); g.fill();
    g.fillStyle = '#ffffff';
    g.fillRect(-46, 7, 7, 9);
    g.fillRect(-35, 9, 7, 9);

    // Pulsing Red "99+" Spout Crown on top of Whale!
    roundRectPath(g, -22, -68, 48, 22, 11);
    g.fillStyle = '#e11d48';
    g.fill();
    g.strokeStyle = '#fecdd3';
    g.lineWidth = 1.6;
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = '800 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('99+', 2, -57);

    g.restore();
  }

  function renderBossCinematic(dt) {
    if (!bossAnim) return;
    bossAnim.t += dt;
    const t = bossAnim.t;
    const end = bossAnim.ending;
    const city = bossAnim.city;
    const isWin = end.id === 'E6' || end.id === 'E5' || end.id === 'E4';

    const shakeMag = (t > 0.62 && t < 2.7) ? (t > 2.25 ? 6.5 : 3.2) : 0;
    ctx.save();
    ctx.translate(shakeMag ? (Math.random() - 0.5) * shakeMag : 0, shakeMag ? (Math.random() - 0.5) * shakeMag : 0);

    // Right-side dramatic Monday wash
    const dimG = ctx.createLinearGradient(0, 0, W, 0);
    dimG.addColorStop(0, 'rgba(6, 14, 30, 0.14)');
    dimG.addColorStop(0.55, 'rgba(24, 10, 38, 0.42)');
    dimG.addColorStop(1, 'rgba(46, 6, 32, 0.68)');
    ctx.fillStyle = dimG;
    ctx.fillRect(0, 0, W, H);

    let heroX = W * 0.22;
    let heroY = H * 0.48;
    let bossX = W * 0.78;
    let bossY = H * 0.47;
    const heroScale = W < 500 ? 0.92 : 1.12;
    const bossScale = W < 500 ? 0.74 : 1.02;
    const cp = clamp((t - 2.25) / 1.15, 0, 1);

    let hideBoss = false;
    let sleepyWhale = false;
    let heroRetreat = false;

    if (t >= 2.25) {
      if (end.id === 'E6') {
        bossX = lerp(W * 0.78, W + 170, easeOutCubic(cp));
        bossY = lerp(H * 0.47, -60, easeOutCubic(cp));
        if (cp > 0.72) hideBoss = true;
      } else if (end.id === 'E5') {
        sleepyWhale = cp > 0.28;
      } else if (end.id === 'E2') {
        heroRetreat = true;
        heroX = lerp(W * 0.22, -95, easeOutCubic(cp));
      }
    }

    // Draw Evolved Hero (left)
    if (!heroRetreat || heroX > -70) {
      ctx.save();
      if (heroRetreat) {
        ctx.translate(heroX, heroY);
        ctx.scale(-1, 1);
        drawHeroCreature(ctx, evoStage, { x: 0, y: 0, scale: heroScale, flap: 1, glow: 1.5, tSec: time, shield: shieldCount > 0 });
      } else {
        drawHeroCreature(ctx, evoStage, { x: heroX, y: heroY, scale: heroScale, flap: 0.9, glow: 1.8, tSec: time, shield: shieldCount > 0 });
      }
      ctx.restore();
    }

    // Draw 「褪色周一暗影鲸」 (right)
    if (!hideBoss) {
      drawMondayShadowWhale(ctx, bossX, bossY, bossScale, time, t > 2.2 && isWin, sleepyWhale);
    } else {
      // Twinkling constellation flash where Boss blasted off!
      ctx.fillStyle = '#fef08a';
      const stX = W * 0.87, stY = H * 0.17, sr = safeR(12 * Math.sin(cp * Math.PI));
      ctx.beginPath();
      ctx.moveTo(stX, stY - sr); ctx.lineTo(stX + sr * 0.3, stY - sr * 0.3);
      ctx.lineTo(stX + sr, stY); ctx.lineTo(stX + sr * 0.3, stY + sr * 0.3);
      ctx.lineTo(stX, stY + sr); ctx.lineTo(stX - sr * 0.3, stY + sr * 0.3);
      ctx.lineTo(stX - sr, stY); ctx.lineTo(stX - sr * 0.3, stY - sr * 0.3);
      ctx.closePath(); ctx.fill();
    }

    // Beam Clash (0.62s .. 2.75s)
    if (t >= 0.62 && !(end.id === 'E2' && t > 2.28) && !(end.id === 'E1' && t > 2.28)) {
      const clashProg = clamp((t - 0.62) / 1.63, 0, 1);
      let clashFrac = 0.50 + Math.sin(time * 16) * 0.03;
      if (t >= 2.25) {
        if (end.id === 'E6') clashFrac = lerp(0.56, 0.98, easeOutCubic(cp));
        else if (end.id === 'E5') clashFrac = lerp(0.54, 0.88, easeOutCubic(cp));
        else if (end.id === 'E4') clashFrac = 0.52;
        else if (end.id === 'E3') clashFrac = lerp(0.52, 0.18, easeOutCubic(cp));
      } else {
        const bias = clamp(((bossAnim.cityTier + evoStage + 1) - 6.5) / 16, -0.14, 0.14);
        clashFrac = 0.50 + bias * clashProg + Math.sin(time * 18) * 0.028;
      }
      const meetX = W * clashFrac;
      const beamY = H * 0.47;

      const heroBeamH = (end.id === 'E1' ? 6 : (14 + evoStage * 3.8 + bossAnim.cityTier * 2.5)) * (end.id === 'E6' && t > 2.25 ? 2.1 : 1);
      const lGrad = ctx.createLinearGradient(heroX + 18, beamY - heroBeamH, heroX + 18, beamY + heroBeamH);
      lGrad.addColorStop(0, 'rgba(255,255,255,0)');
      lGrad.addColorStop(0.25, city.ultColors[0]);
      lGrad.addColorStop(0.5, '#fffef4');
      lGrad.addColorStop(0.75, city.ultColors[1]);
      lGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lGrad;
      ctx.fillRect(heroX + 16, beamY - heroBeamH, Math.max(4, meetX - (heroX + 16)), heroBeamH * 2);

      if (meetX < bossX - 24) {
        const bossBeamH = 22 * (end.id === 'E3' && t > 2.25 ? 1.8 : 1);
        const rGrad = ctx.createLinearGradient(meetX, beamY - bossBeamH, meetX, beamY + bossBeamH);
        rGrad.addColorStop(0, 'rgba(159, 18, 57, 0)');
        rGrad.addColorStop(0.28, '#e11d48');
        rGrad.addColorStop(0.5, '#fecdd3');
        rGrad.addColorStop(0.72, '#7e22ce');
        rGrad.addColorStop(1, 'rgba(126, 34, 206, 0)');
        ctx.fillStyle = rGrad;
        ctx.fillRect(meetX, beamY - bossBeamH, Math.max(4, (bossX - 24) - meetX), bossBeamH * 2);

        ctx.font = '800 11px ui-monospace, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        bossAnim.bullets.forEach(bl => {
          const bp = (t * 1.45 + bl.phase) % 1;
          const bx = lerp(bossX - 28, meetX + 8, bp);
          const by = beamY + bl.yOff + Math.sin(time * 9 + bl.phase) * 7;
          ctx.fillStyle = '#e11d48';
          roundRectPath(ctx, bx - 22, by - 9, 44, 17, 8);
          ctx.fill();
          ctx.fillStyle = '#fff1f2';
          ctx.fillText(bl.txt, bx, by + 3.5);
        });
      }

      const coreR = safeR(26 + Math.sin(time * 28) * 7 + (t > 2.25 && end.id === 'E6' ? 28 * cp : 0));
      const cg = ctx.createRadialGradient(meetX, beamY, 2, meetX, beamY, coreR);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.45, '#fde047');
      cg.addColorStop(0.8, city.ultColors[0]);
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(meetX, beamY, coreR, 0, Math.PI * 2); ctx.fill();
    }

    // Outcome-specific climax choreography (2.2s .. 3.6s)
    if (t >= 2.20) {
      if (end.id === 'E4') {
        const dropP = easeOutCubic(clamp((t - 2.20) / 0.45, 0, 1));
        drawBlueCatSidekick(ctx, bossX, lerp(-60, bossY - 24, dropP), W < 500 ? 1.75 : 2.25, time);
      } else if (end.id === 'E3') {
        const tp = clamp((t - 2.20) / 1.0, 0, 1);
        [0, 1].forEach(ti => {
          const tx = bossX - 26 - tp * (95 + ti * 35);
          const ty = bossY + 6 - Math.sin(tp * Math.PI) * 95 + ti * 14;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(tp * 8 * (ti === 0 ? -1 : 1));
          ctx.fillStyle = '#ffffff';
          roundRectPath(ctx, -6, -8, 12, 16, 3);
          ctx.fill();
          ctx.restore();
        });
      } else if (end.id === 'E1') {
        const cageP = easeOutCubic(clamp((t - 2.25) / 0.5, 0, 1));
        const cw = 116, ch = 84;
        const cx = heroX - cw / 2, cy = lerp(-90, heroY - ch / 2, cageP);
        roundRectPath(ctx, cx, cy, cw, ch, 12);
        ctx.fillStyle = 'rgba(225, 29, 72, 0.28)';
        ctx.fill();
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(cx, cy, cw, 24);
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 11.5px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📅 8:30 周一早会', heroX, cy + 16);
      } else if (end.id === 'E2') {
        ctx.font = '700 14px "PingFang SC", sans-serif';
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.fillText('💨 战略撤退 ➔ 温暖被窝!', W * 0.28, heroY - 26);
      } else if ((end.id === 'E6' || end.id === 'E5') && Math.random() < 0.22) {
        fireworks.push({
          x: W * (0.18 + Math.random() * 0.64),
          y: H * (0.12 + Math.random() * 0.34),
          maxR: 40 + Math.random() * 34,
          life: 0.9,
          maxLife: 0.9,
          color: city.ultColors[Math.floor(Math.random() * city.ultColors.length)],
        });
      }
    }

    ctx.restore();

    // Top VS Banner + Bottom Subtitle
    const topW = Math.min(W - 20, 470);
    roundRectPath(ctx, (W - topW) / 2, 10, topW, 38, 19);
    ctx.fillStyle = 'rgba(10, 17, 36, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${W < 420 ? 11 : 12.5}px "PingFang SC", -apple-system, sans-serif`;
    ctx.fillStyle = '#fde047';
    ctx.fillText(
      `城Lv.${bossAnim.cityTier}/6 · Lv.${bossAnim.form.lv}${bossAnim.form.short}  ⚔️ VS ⚔️  褪色周一暗影鲸`,
      W / 2,
      29
    );

    const botW = Math.min(W - 20, 490);
    const botY = H - 46;
    roundRectPath(ctx, (W - botW) / 2, botY, botW, 34, 17);
    ctx.fillStyle = 'rgba(10, 17, 36, 0.9)';
    ctx.fill();
    ctx.strokeStyle = t >= 2.25 ? '#fde047' : 'rgba(103, 232, 249, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    let subTxt = `${city.icon} ${city.short}圣域共鸣 · 必杀「${city.ultName}」蓄力！`;
    if (t >= 2.25) subTxt = end.shortCallout;
    else if (t >= 0.62) subTxt = `⚡ 全力对波！「${city.ultName}」VS「99+ 暗影鲸潮」！`;
    ctx.fillStyle = '#fffdf2';
    ctx.font = `700 ${W < 420 ? 11.5 : 13}px "PingFang SC", sans-serif`;
    ctx.fillText(subTxt, W / 2, botY + 17);

    if (bossAnim.t >= bossAnim.dur) {
      finishBossAndShowResult();
    }
  }

  // =========================================================================
  // 17. MASTER RENDER PIPELINE
  // =========================================================================

  function renderFrame(dt) {
    if (W <= 0 || H <= 0) return;

    const city = getCurrentCity();
    const cst = getCurrentCityState();

    // Cover shows an inviting Lv.4 aurora teaser; live run smoothly animates 0 -> 6!
    if (mode === 'cover') {
      cst.envVis = 4.2;
    } else if (cst.envVis < cst.tier) {
      cst.envVis = Math.min(cst.tier, cst.envVis + dt * 1.15);
    } else if (cst.envVis > cst.tier) {
      cst.envVis = Math.max(cst.tier, cst.envVis - dt * 1.5);
    }

    const envVis = cst.envVis;
    const g1 = easeOutCubic(clamp(envVis, 0, 1));
    const g2 = easeOutCubic(clamp(envVis - 1, 0, 1));
    const g3 = easeOutCubic(clamp(envVis - 2, 0, 1));
    const g4 = easeOutCubic(clamp(envVis - 3, 0, 1));
    const g5 = easeOutCubic(clamp(envVis - 4, 0, 1));
    const g6 = easeOutCubic(clamp(envVis - 5, 0, 1));

    const waterY = H * 0.76;

    // 1. Progressive 7-State Sky Gradient (Lv.0..Lv.6)
    const sky = ctx.createLinearGradient(0, 0, 0, waterY);
    sky.addColorStop(0, sampleTierHex(city.skyTiers, envVis, 0));
    sky.addColorStop(0.36, sampleTierHex(city.skyTiers, envVis, 1));
    sky.addColorStop(0.72, sampleTierHex(city.skyTiers, envVis, 2));
    sky.addColorStop(1, sampleTierHex(city.skyTiers, envVis, 3));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, waterY + 2);

    // 2. Starfield + Tier 6 Celestial Halo + Tier 4 Multi-Color Aurora Borealis + Tier 5 Fireworks/Sky-Whales
    drawStarfield(0.14 + 0.35 * g1 + 0.25 * g3 + 0.26 * g5, envVis >= 2);
    drawTier6SanctumCrown(g6, waterY);
    drawTier4AuroraAndShrines(g4, g6, waterY);
    drawTier5StarlightAndWhales(g5, waterY, dt);

    // 3. Distant Hills / Layered Mountains (monochrome bare mist at Lv.0 -> layered gradients Lv.1+)
    const farOff = (scrollX * 0.14) % 420;
    const hillGrad = ctx.createLinearGradient(0, H * 0.28, 0, waterY);
    hillGrad.addColorStop(0, mixHex('#394152', city.id === 'kyoto' ? '#5c2653' : '#1b476e', g1));
    hillGrad.addColorStop(1, mixHex('#2b3240', '#10243d', g1));
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = -420; x <= W + 420; x += 90) {
      const px = x - farOff;
      const py = H * (city.id === 'banff' ? 0.30 : 0.44) + Math.abs(Math.sin(x * 0.014)) * (city.id === 'banff' ? 68 : 42);
      ctx.lineTo(px, py);
      ctx.lineTo(px + 45, py + 34);
    }
    ctx.lineTo(W + 420, waterY);
    ctx.closePath();
    ctx.fill();

    // Tier 0 low misty fog bank (fades cleanly as city wakes at Tier 1+)
    if (g1 < 0.95) {
      const fogA = (1 - g1) * 0.42;
      const fg = ctx.createLinearGradient(0, waterY - 88, 0, waterY);
      fg.addColorStop(0, 'rgba(148, 163, 184, 0)');
      fg.addColorStop(1, `rgba(148, 163, 184, ${fogA})`);
      ctx.fillStyle = fg;
      ctx.fillRect(0, waterY - 88, W, 90);
    }

    drawCloudSea(envVis, waterY);

    // 4. Tier 1 Warm Horizon Dawn + Roadside Warm Streetlamps
    drawTier1DawnAndLamps(g1, waterY);

    // 5. Tier 2 City-Specific Crisp Architectural Landmarks + Glowing Windows + Trees (+ Tier 5 Crystal Spires)
    drawTier2CityLandmarks(city, g2, g3, g5, waterY);

    // 6. Tier 3 Glowing Lantern Bridges + Balloons / Sky-Lanterns / Trams
    drawTier3FestiveLife(city, g3, waterY, dt);

    // 7. Water Plane + Dynamic Aurora / Bioluminescent Reflections + Boats
    drawWaterPlane(city, envVis, waterY, dt);

    // 8. Ambient Weather Motes
    drawWeather(city, envVis, waterY, dt);

    // 9. Sky Fireworks (behind player!)
    fireworks.forEach(fw => {
      fw.life -= dt;
      const p = 1 - clamp(fw.life / fw.maxLife, 0, 1);
      const a = clamp(1 - p, 0, 1);
      if (a > 0.01) {
        ctx.save();
        ctx.globalAlpha = a;
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const dist = fw.maxR * easeOutCubic(p);
          ctx.fillStyle = fw.color;
          ctx.beginPath();
          ctx.arc(fw.x + Math.cos(ang) * dist, fw.y + Math.sin(ang) * dist, safeR(3.6 * a), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    });
    fireworks = fireworks.filter(fw => fw.life > 0);

    // 10. Playful Storm Cloud (on penalty / miss)
    if (stormCloud) {
      stormCloud.x += stormCloud.vx * dt;
      stormCloud.life -= dt;
      ctx.save();
      ctx.fillStyle = 'rgba(51, 65, 85, 0.86)';
      ctx.beginPath();
      ctx.arc(stormCloud.x, stormCloud.y, safeR(26), 0, Math.PI * 2);
      ctx.arc(stormCloud.x - 24, stormCloud.y + 6, safeR(20), 0, Math.PI * 2);
      ctx.arc(stormCloud.x + 24, stormCloud.y + 6, safeR(20), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.72)';
      ctx.lineWidth = 1.6;
      for (let r = -16; r <= 16; r += 8) {
        ctx.beginPath();
        ctx.moveTo(stormCloud.x + r, stormCloud.y + 22);
        ctx.lineTo(stormCloud.x + r - 4, stormCloud.y + 34);
        ctx.stroke();
      }
      ctx.restore();
      if (stormCloud.life <= 0 || stormCloud.x < -120) stormCloud = null;
    }

    // 11. Active Gameplay Layer OR Digimon Evolution Cinematic OR Boss Cinema
    if (mode === 'boss') {
      renderBossCinematic(dt);
    } else if (mode === 'evolving') {
      renderEvolutionCinematic(dt);
    } else {
      drawStarlightOrbs(dt, waterY);
      drawCityMemoryOrb(dt, waterY);
      drawEvolutionRingOrb(dt);
      updateAndDrawLiveHero(dt, waterY);
    }

    // 12. Resonance Ripples & Stardust Sparks
    ripples.forEach(rp => {
      if (rp.delay > 0) { rp.delay -= dt; return; }
      rp.r += 225 * dt;
      rp.alpha -= 0.85 * dt;
      if (rp.alpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = clamp(rp.alpha, 0, 1);
        ctx.lineWidth = Math.max(0.8, rp.width);
        ctx.beginPath(); ctx.arc(rp.x, rp.y, safeR(rp.r), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
    ripples = ripples.filter(rp => rp.alpha > 0.01 && rp.r < rp.maxR);

    sparks.forEach(sp => {
      sp.life -= dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      const a = clamp(sp.life / sp.maxLife, 0, 1);
      if (a > 0.01) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = sp.color;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, safeR(sp.r * a), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    });
    sparks = sparks.filter(sp => sp.life > 0);

    // 13. Full-Canvas Sweeping Golden City Tier-Up Shockwave + Poetic Callout!
    renderCityUpgradeShockwave(dt);

    shootingStars.forEach(ss => {
      ss.x += ss.vx * dt;
      ss.y += ss.vy * dt;
      ss.life -= dt;
    });
    shootingStars = shootingStars.filter(ss => ss.life > 0);
  }

  // =========================================================================
  // 18. LOOP, RESIZE, DIRECT FINGER-DRAG, TOUCH JOYSTICK & KEYBOARD
  // =========================================================================

  let lastHudSec = EXPLORE_DURATION;

  function loop(ts) {
    if (host.hidden || document.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    time += dt;

    if (mode === 'gliding' || mode === 'cover') {
      scrollX += (66 + getCurrentCityState().tier * 11) * dt;
    }

    if (mode === 'gliding') {
      timeLeft = Math.max(0, timeLeft - dt);
      const secNow = Math.ceil(timeLeft);
      if (secNow !== lastHudSec) {
        lastHudSec = secNow;
        updateHud();
      }
      if (timeLeft <= 0) {
        showToast('⏰ 探索时间到！褪色周一暗影鲸现身，迎战 Boss！', 'evo', 2400);
        startBossCinematic();
      }
    } else if (mode === 'quiz' || mode === 'evolving') {
      if (timeLeft <= 0) pendingBossAuto = true;
    }

    renderFrame(dt);
    rafId = requestAnimationFrame(loop);
  }

  function ensureLoop() {
    if (host.hidden || document.hidden) return;
    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function pauseLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    keys.clear();
    pointer.down = false;
    joy.active = false;
    joy.dx = 0;
    joy.dy = 0;
    joyKnob.style.transform = 'translate(0,0)';
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(280, Math.round(rect.height));
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    player.x = clamp(player.x, 36, W - 36);
    player.y = clamp(player.y, 40, H * 0.72);
    player.tx = clamp(player.tx, 36, W - 36);
    player.ty = clamp(player.ty, 40, H * 0.72);
    cityOrb.targetX = clamp(cityOrb.targetX, W * 0.45, W - 52);
    cityOrb.targetY = clamp(cityOrb.targetY, 56, H * 0.62);
    evoOrb.targetX = clamp(evoOrb.targetX, 64, W - 64);
    evoOrb.targetY = clamp(evoOrb.targetY, 64, H * 0.62);
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp(e.clientX - rect.left, 0, W),
      y: clamp(e.clientY - rect.top, 0, H),
    };
  }

  // Direct finger-drag / click on Canvas
  canvas.addEventListener('pointerdown', e => {
    if (mode !== 'gliding') return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    pointer.down = true;
    const pt = getCanvasPos(e);
    player.tx = pt.x;
    player.ty = pt.y;
    player.autoTarget = null;

    if (evoOrb.active && Math.hypot(pt.x - evoOrb.x, pt.y - evoOrb.y) < 58) {
      player.autoTarget = 'evo';
    } else if (getCurrentCityState().tier < 6 && Math.hypot(pt.x - cityOrb.x, pt.y - cityOrb.y) < 58) {
      player.autoTarget = 'city';
    }

    ripples.push({
      x: pt.x, y: pt.y, r: 4, maxR: 32, delay: 0, alpha: 0.55,
      color: 'rgba(255, 240, 186, 0.72)', width: 1.4,
    });

    const now = performance.now();
    if (now - pointer.lastTapTs < 340 && Math.hypot(pt.x - pointer.lastTapX, pt.y - pointer.lastTapY) < 52) {
      triggerResonance();
      pointer.lastTapTs = 0;
    } else {
      pointer.lastTapTs = now;
      pointer.lastTapX = pt.x;
      pointer.lastTapY = pt.y;
      player.flap = Math.max(player.flap, 0.45);
    }
  });

  canvas.addEventListener('pointermove', e => {
    if (!pointer.down || mode !== 'gliding') return;
    const pt = getCanvasPos(e);
    player.tx = pt.x;
    player.ty = pt.y;
    player.autoTarget = null;
  });

  const endPointer = () => { pointer.down = false; };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  // Bottom-left Touch Virtual Joystick
  function updateJoyFromEvent(e) {
    const rect = joyEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const rawX = e.clientX - cx;
    const rawY = e.clientY - cy;
    const dist = Math.hypot(rawX, rawY) || 1;
    const clamped = Math.min(maxR, dist);
    const nx = (rawX / dist) * (clamped / maxR);
    const ny = (rawY / dist) * (clamped / maxR);
    joy.dx = nx;
    joy.dy = ny;
    joyKnob.style.transform = `translate(${(nx * maxR).toFixed(1)}px, ${(ny * maxR).toFixed(1)}px)`;
  }

  joyEl.addEventListener('pointerdown', e => {
    if (mode !== 'gliding') return;
    e.stopPropagation();
    try { joyEl.setPointerCapture(e.pointerId); } catch {}
    joy.active = true;
    joy.pid = e.pointerId;
    player.autoTarget = null;
    updateJoyFromEvent(e);
  });

  joyEl.addEventListener('pointermove', e => {
    if (!joy.active || e.pointerId !== joy.pid) return;
    e.stopPropagation();
    updateJoyFromEvent(e);
  });

  const endJoy = e => {
    if (joy.pid !== null && e.pointerId !== joy.pid) return;
    joy.active = false;
    joy.pid = null;
    joy.dx = 0;
    joy.dy = 0;
    joyKnob.style.transform = 'translate(0, 0)';
  };
  joyEl.addEventListener('pointerup', endJoy);
  joyEl.addEventListener('pointercancel', endJoy);

  window.addEventListener('keydown', e => {
    if (host.hidden) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      if (mode === 'gliding') { e.preventDefault(); keys.add(e.code); }
    } else if (e.code === 'Space') {
      if (mode === 'gliding' || mode === 'cover') { e.preventDefault(); triggerResonance(); }
    }
  });
  window.addEventListener('keyup', e => { keys.delete(e.code); });

  // =========================================================================
  // 19. BUTTON & TAB BINDINGS
  // =========================================================================

  document.querySelectorAll('.sd-cover-city-btn').forEach(btn => {
    btn.addEventListener('click', () => selectCity(Number(btn.dataset.city), false));
  });
  citySelect.addEventListener('change', () => selectCity(Number(citySelect.value), true));

  document.getElementById('sd-start-btn').addEventListener('click', startRun);
  document.getElementById('sd-call-btn').addEventListener('click', () => triggerResonance());
  document.getElementById('sd-boss-btn').addEventListener('click', startBossCinematic);
  document.getElementById('sd-restart-btn').addEventListener('click', () => resetAll(false));

  // Tapping top HUD pills auto-glides straight to the matching orb (great mobile shortcut!)
  document.getElementById('sd-evo-meter').addEventListener('click', () => {
    if (mode !== 'gliding') return;
    if (evoOrb.active) {
      player.autoTarget = 'evo';
      showToast('🧬 正在全速飞向冰蓝进化星环！', 'evo', 1800);
    } else {
      triggerResonance();
    }
  });
  document.getElementById('sd-city-meter').addEventListener('click', () => {
    if (mode !== 'gliding') return;
    if (getCurrentCityState().tier < 6) {
      player.autoTarget = 'city';
      cityOrb.guideBeam = 1.0;
      showToast('🏙️ 正在飞向暖金风景记忆光柱！', 'city', 1800);
    }
  });

  document.getElementById('sd-sfx-btn').addEventListener('click', () => {
    sfxOn = !sfxOn;
    const btn = document.getElementById('sd-sfx-btn');
    btn.classList.toggle('is-on', sfxOn);
    btn.innerHTML = sfxOn ? '🎵<span class="sd-hide-sm"> 钟琴</span>' : '🔇<span class="sd-hide-sm"> 静音</span>';
    if (sfxOn) playBell(587.33, 0.06, 1.0, 0);
  });

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });

  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'sky-drift') {
      requestAnimationFrame(() => {
        resize();
        updateHud();
        ensureLoop();
      });
    } else {
      pauseLoop();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseLoop();
    else if (!host.hidden) ensureLoop();
  });

  // =========================================================================
  // 20. BOOTSTRAP
  // =========================================================================

  initStaticBackdrop();
  resize();
  relocateCityOrb(true);
  resetSkyEntities();
  updateHud();
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (!host.hidden) { resize(); ensureLoop(); }
    });
    ro.observe(wrap);
  }
  if (!host.hidden) ensureLoop();
})();
