(() => {
  'use strict';

  const host = document.getElementById('panel-sky-drift');
  if (!host) return;

  const EXPLORE_DURATION = 120;

  // =========================================================================
  // 1. DATA TABLES: Transparent Starlight Milestones, 6 City Tiers,
  //    6 Exquisite Luminous Evolution Forms (Lv.1 -> Lv.6),
  //    4 Iconic Cities, and 6 Honest Boss Endings vs「褪色周一暗影鲸」
  // =========================================================================

  const STARLIGHT_REGULAR = 100;
  const STARLIGHT_RARE = 200;
  const EVO_MILESTONES = [1000, 2200, 3600, 5200, 7000];
  const CITY_MILESTONES = [1800, 3100, 4500, 6000, 7600, 9200];
  const EVO_PREVIEW_LEAD = 300;
  const CITY_PREVIEW_LEAD = 400;
  const RETRY_STARLIGHT_DELTA = 400;
  const BOSS_UNLOCK_STARLIGHT = 3500;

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
      name: '微光萤火精灵',
      short: '萤火精灵',
      icon: '✨',
      tailLen: 7,
      magBonus: 0,
      accent: '#fef08a',
      desc: '珠光流金水滴灵核 · 细脉薄翼与暖金花粉微光',
    },
    {
      lv: 2,
      name: '琉璃星尾锦鲤',
      short: '星尾锦鲤',
      icon: '🐟',
      tailLen: 12,
      magBonus: 24,
      accent: '#5eead4',
      desc: '翠玉香槟琉璃游鲤 · 层叠轻纱星鳍与水光涟漪',
    },
    {
      lv: 3,
      name: '极光幻彩星蝶',
      short: '幻彩星蝶',
      icon: '🦋',
      tailLen: 15,
      magBonus: 46,
      accent: '#e879f9',
      desc: '青紫玫金彩绘双翼 · 精致金丝翅脉与钻石星尘',
    },
    {
      lv: 4,
      name: '星穹玉鹿 · 天羽白驹',
      short: '星穹玉鹿',
      icon: '🦌',
      tailLen: 18,
      magBonus: 68,
      accent: '#a5f3fc',
      desc: '白瓷极光天羽神鹿 · 晶金星樱鹿角与层羽极光鬃',
    },
    {
      lv: 5,
      name: '苍穹星河应龙',
      short: '星河应龙',
      icon: '🐉',
      tailLen: 22,
      magBonus: 92,
      accent: '#fde047',
      desc: '翠金鳞光云翼应龙 · 五颗星宿星珠随身环游',
    },
    {
      lv: 6,
      name: '鎏金六翼光使 · 星冠蓝猫御光者',
      short: '蓝猫御光使',
      icon: '👑',
      tailLen: 26,
      magBonus: 120,
      accent: '#fef08a',
      desc: '六翼彩绘金丝圣轮 · 戴星冠与极光围巾的胖蓝猫护航！',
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

  const PENTATONIC = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51, 1479.98, 1760.0];

  function playEatChime(comboIdx, isRare = false) {
    const f = PENTATONIC[Math.min(comboIdx, PENTATONIC.length - 1)];
    if (isRare) {
      playBell(f, 0.072, 1.05, 0, 'sine');
      playBell(f * 1.25, 0.056, 1.15, 0.045, 'triangle');
      playBell(f * 1.5, 0.048, 1.25, 0.09, 'sine');
    } else {
      playBell(f, 0.062, 0.9, 0, 'sine');
      playBell(f * 1.5, 0.025, 0.55, 0.03, 'triangle');
    }
  }
  function playPreviewChime(isCity = false) {
    if (isCity) {
      playBell(587.33, 0.048, 0.95, 0);
      playBell(880.0, 0.05, 1.1, 0.08);
    } else {
      playBell(659.25, 0.048, 0.95, 0);
      playBell(987.77, 0.052, 1.1, 0.08);
    }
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
              <span class="sd-starlight-pill" id="sd-starlight-pill" title="当前累计吸收星光值">✨ 0 星光</span>
              <button type="button" class="sd-evo-meter" id="sd-evo-meter" title="点击飞向进化星环或发动吸星共鸣">
                <span class="sd-evo-label" id="sd-evo-label">🧬 进化</span>
                <div class="sd-evo-track"><div class="sd-evo-fill" id="sd-evo-fill"></div></div>
                <span class="sd-evo-num" id="sd-evo-num">0/1000</span>
              </button>
              <button type="button" class="sd-city-meter" id="sd-city-meter" title="点击飞向城市升级光环或查看下档预告">
                <span class="sd-city-meter-label" id="sd-city-meter-label">🏙️ 城市升档</span>
                <div class="sd-city-track"><div class="sd-city-fill" id="sd-city-fill"></div></div>
                <span class="sd-city-num" id="sd-city-num">0/1800</span>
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
            <div class="sd-control-hint" id="sd-control-hint">单指滑动或摇杆追逐星光弧 · 1000 迎进化星环 · 1800 迎城市升级光环！</div>
            <button type="button" id="sd-boss-btn" class="sd-boss-btn is-locked">🔒 Boss (0/3500✨)</button>
          </div>

          <div id="sd-toast" class="sd-toast" hidden></div>

          <div id="sd-cover" class="sd-cover">
            <div class="sd-cover-card">
              <div class="sd-cover-kicker">SKY DRIFT V7 · 极光绘本进化 × 透明星光里程碑</div>
              <h2>吸收星光触发 6 阶华丽进化 · 唤醒 6 档瑰丽城市<br/>迎战「褪色周一暗影鲸」</h2>
              <div class="sd-orb-legend">
                <div class="sd-legend-chip is-cyan">
                  <span>🧬</span>
                  <div>
                    <strong>进化星环（1000 星光起）</strong>
                    <span>萤火精灵→锦鲤→星蝶→玉鹿→应龙→六翼蓝猫</span>
                  </div>
                </div>
                <div class="sd-legend-chip is-gold">
                  <span>🏙️</span>
                  <div>
                    <strong>城市升级光环（1800 星光起）</strong>
                    <span>提前 400 星光倒计时预告 · 城市 0→6 档蜕变</span>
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

  // Progression State (V7 Transparent Starlight Milestone Pacing)
  let timeLeft = EXPLORE_DURATION;
  let starlight = 0;
  let evoStage = 0;      // 0..5 => Lv.1..Lv.6
  let nextEvoTarget = EVO_MILESTONES[0]; // 1000 -> 2200 -> 3600 -> 5200 -> 7000 -> null
  let totalOrbsEaten = 0;
  let chimeCombo = 0;
  let comboResetTimer = 0;
  let shieldCount = 0;   // granted by Hard Evolution quizzes!
  let pendingBossAuto = false;
  let peakPrompted = false;
  let hudFlashTimer = null;

  // Per-city tier state (0..6) & independent City Upgrade milestone pointer
  let cityState = CITIES.map(() => ({ tier: 0, envVis: 0, nextCityTarget: CITY_MILESTONES[0] }));

  // Cinematics
  let evoAnim = null;          // 1.55s Digimon Evolution Cinematic
  let cityUpgradeAnim = null;  // 1.38s Sweeping Golden City Tier-Up Shockwave + Poetic Callout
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
    eatPulse: 0,       // 0..1 decays over 220ms -> +18% scale + radiant white-gold core bloom!
    eatRareFlash: 0,   // extra gold flash intensity on +200 rare starlight
    ahogeTimer: 0,
    autoTarget: null,  // 'city' | 'evo' | null
  };
  const tail = Array.from({ length: MAX_TAIL_NODES }, () => ({ x: 160, y: 200 }));

  // Trigger Orb 1: Warm Gold City Upgrade Halo (城市升级光环 — spawns at 1800, 3100, 4500, 6000, 7600, 9200!)
  const cityOrb = {
    active: false,
    x: 620,
    y: 165,
    targetX: 600,
    targetY: 165,
    pulse: 0,
    cooldown: 0,
    guideBeam: 0,
    spawnFlash: 0,
    announceTimer: 0,
  };

  // Trigger Orb 2: Electric Cyan/Violet Evolution Halo (进化星环 — spawns FIRST at 1000, 2200, 3600, 5200, 7000!)
  const evoOrb = {
    active: false,
    x: 420,
    y: 190,
    targetX: 420,
    targetY: 190,
    cooldown: 0,
    spawnFlash: 0,
    announceTimer: 0,
  };

  // World Entities & Absorption VFX
  let stars = [];
  let clouds = [];
  let starOrbs = [];
  let orbWaveTimer = 0;
  let orbArcCount = 0;
  let weather = [];
  let ripples = [];
  let sparks = [];
  let sparkNeedles = [];
  let floatingTexts = [];
  let fireworks = [];
  let shootingStars = [];
  let spiritFlock = [];
  let skyWhales = [];
  let movingVehicles = [];
  let balloons = [];
  let stormCloud = null;
  const previewBanner = { vis: 0, lastKey: '', kind: 'city', text: '', urgent: false, progress: 0 };

  // Controls
  const pointer = { down: false, lastTapTs: 0, lastTapX: 0, lastTapY: 0 };
  const joy = { active: false, pid: null, dx: 0, dy: 0 };
  const keys = new Set();

  const getCurrentForm = () => EVO_FORMS[clamp(evoStage, 0, EVO_FORMS.length - 1)];
  const getCurrentCity = () => CITIES[clamp(cityIdx, 0, CITIES.length - 1)];
  const getCurrentCityState = () => cityState[clamp(cityIdx, 0, CITIES.length - 1)];
  const isBossUnlocked = () => {
    const cst = getCurrentCityState();
    return starlight >= BOSS_UNLOCK_STARLIGHT || (evoStage + 1) >= 3 || cst.tier >= 2 || timeLeft <= 15;
  };
  const getEndingForProgress = () => {
    const cst = getCurrentCityState();
    const score = cst.tier + (evoStage + 1) + (shieldCount > 0 ? 1 : 0);
    return BOSS_ENDINGS.find(e => score >= e.minScore) || BOSS_ENDINGS[BOSS_ENDINGS.length - 1];
  };

  // =========================================================================
  // 7. WORLD SEEDING, INVITING STARLIGHT ARCS, MILESTONES & ABSORPTION VFX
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

  function createStarlightOrb(x, y, rare = false, vxOverride) {
    const waterY = H * 0.76;
    return {
      x,
      y: clamp(y, 52, waterY - 36),
      vx: vxOverride !== undefined ? vxOverride : -(54 + Math.random() * 24),
      ph: Math.random() * Math.PI * 2,
      mag: false,
      magT: 0,
      rare,
      value: rare ? STARLIGHT_RARE : STARLIGHT_REGULAR,
    };
  }

  // Spawn an inviting flowing arc of 3-4 starlights (~1.4-1.6 starlights/sec -> ~120-150 starlight/sec!)
  function spawnStarlightArc(startX) {
    const waterY = H * 0.76;
    orbArcCount += 1;
    const count = orbArcCount % 2 === 0 ? 4 : 3;
    const baseY = clamp(H * (0.20 + Math.random() * 0.40), 66, waterY - 58);
    const amp = (Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 26);
    const spacing = 54 + Math.random() * 14;
    const vx = -(58 + Math.random() * 20);
    // Guarantee frequent exciting +200 rare golden starlights (~25% overall)
    const rareIdx = orbArcCount % 2 === 1 ? count - 1 : (Math.random() < 0.45 ? Math.floor(count / 2) : -1);

    for (let k = 0; k < count; k++) {
      const frac = count > 1 ? k / (count - 1) : 0.5;
      const ox = startX + k * spacing;
      const oy = baseY + Math.sin(frac * Math.PI) * amp;
      const isRare = k === rareIdx;
      starOrbs.push(createStarlightOrb(ox, oy, isRare, vx));
    }
  }

  function resetSkyEntities() {
    starOrbs = [];
    orbWaveTimer = 1.6;
    orbArcCount = 0;
    // Seed 2 inviting curved arcs right away so starlight collection begins smoothly in ~1s!
    spawnStarlightArc(Math.max(W * 0.46, 260));
    spawnStarlightArc(Math.max(W * 0.84, 520));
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
    sparkNeedles = [];
    floatingTexts = [];
    ripples = [];
    stormCloud = null;
    previewBanner.vis = 0;
    previewBanner.lastKey = '';
  }

  function syncEvoMilestoneAfterUpgrade() {
    if (evoStage >= EVO_FORMS.length - 1) {
      nextEvoTarget = null;
      evoOrb.active = false;
      return;
    }
    const canonical = EVO_MILESTONES[evoStage];
    const minNext = Math.ceil((starlight + 300) / 100) * 100;
    nextEvoTarget = Math.max(canonical, minNext);
  }

  function syncCityMilestoneAfterUpgrade(cst) {
    if (cst.tier >= 6) {
      cst.nextCityTarget = null;
      cityOrb.active = false;
      return;
    }
    const canonical = CITY_MILESTONES[cst.tier];
    const minNext = Math.ceil((starlight + 400) / 100) * 100;
    cst.nextCityTarget = Math.max(canonical, minNext);
  }

  function spawnCityUpgradeHalo() {
    const cst = getCurrentCityState();
    if (cst.tier >= 6 || cityOrb.active) return;
    const waterY = H * 0.76;
    // Place clearly ahead of player (and separated from Evo Ring if both exist!)
    let tx = clamp(W * (0.64 + Math.random() * 0.22), W * 0.54, W - 64);
    let ty = clamp(H * (0.24 + Math.random() * 0.30), 76, waterY - 64);
    if (evoOrb.active && Math.hypot(tx - evoOrb.targetX, ty - evoOrb.targetY) < 120) {
      ty = evoOrb.targetY > waterY * 0.45 ? 82 : waterY - 72;
    }
    cityOrb.active = true;
    cityOrb.targetX = tx;
    cityOrb.targetY = ty;
    cityOrb.x = W + 46;
    cityOrb.y = ty;
    cityOrb.cooldown = 0.4;
    cityOrb.pulse = 1.0;
    cityOrb.guideBeam = 1.0;
    cityOrb.spawnFlash = 1.0;
    cityOrb.announceTimer = 3.8;

    playBell(587.33, 0.075, 1.15, 0);
    playBell(880.0, 0.072, 1.35, 0.09);
    playBell(1174.66, 0.055, 1.4, 0.17);
    spawnSparkBurst(tx, ty, 28, ['#fde047', '#fff8dc', '#fb923c'], 1.35);
    ripples.push({ x: tx, y: ty, r: 10, maxR: 150, delay: 0, alpha: 0.94, color: '#fde047', width: 3.4 });
    updateHud();
  }

  function spawnEvolutionRing() {
    if (evoStage >= EVO_FORMS.length - 1 || evoOrb.active) return;
    const waterY = H * 0.76;
    const offset = player.x > W * 0.62 ? -155 : 165;
    let tx = clamp(player.x + offset, 76, W - 76);
    let ty = clamp(player.y + (player.y > waterY * 0.55 ? -56 : 52), 76, waterY - 64);
    if (cityOrb.active && Math.hypot(tx - cityOrb.targetX, ty - cityOrb.targetY) < 120) {
      tx = clamp(player.x > W * 0.5 ? W * 0.28 : W * 0.72, 76, W - 76);
    }
    evoOrb.active = true;
    evoOrb.targetX = tx;
    evoOrb.targetY = ty;
    evoOrb.x = tx;
    evoOrb.y = ty;
    evoOrb.cooldown = 0.35;
    evoOrb.spawnFlash = 1.0;
    evoOrb.announceTimer = 3.8;

    playBell(659.25, 0.072, 1.05, 0);
    playBell(987.77, 0.076, 1.35, 0.085);
    playBell(1318.51, 0.06, 1.45, 0.16);
    spawnSparkBurst(tx, ty, 28, ['#67e8f9', '#c084fc', '#fef08a'], 1.3);
    ripples.push({ x: tx, y: ty, r: 10, maxR: 145, delay: 0, alpha: 0.94, color: '#67e8f9', width: 3.4 });
    updateHud();
  }

  function checkMilestoneSpawns() {
    if (mode !== 'gliding') return;
    const cst = getCurrentCityState();
    if (evoStage < EVO_FORMS.length - 1 && !evoOrb.active && nextEvoTarget !== null && starlight >= nextEvoTarget) {
      spawnEvolutionRing();
    }
    if (cst.tier < 6 && !cityOrb.active && cst.nextCityTarget !== null && starlight >= cst.nextCityTarget) {
      spawnCityUpgradeHalo();
    }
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

  function spawnAbsorptionNeedles(x, y, isRare) {
    const count = isRare ? 12 : 9;
    const pal = isRare
      ? ['#fffef4', '#fde047', '#fbbf24', '#fb7185']
      : ['#fffef4', '#fef08a', '#67e8f9', '#fde68a'];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      sparkNeedles.push({
        x,
        y,
        ang,
        dist: 10 + Math.random() * 5,
        spd: (isRare ? 195 : 155) + Math.random() * 85,
        len: (isRare ? 22 : 16) + Math.random() * 10,
        width: isRare ? 2.4 : 1.9,
        color: pal[i % pal.length],
        life: isRare ? 0.44 : 0.36,
        maxLife: isRare ? 0.44 : 0.36,
      });
    }
  }

  function spawnFloatingText(x, y, text, isRare = false) {
    floatingTexts.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y - 16,
      vy: isRare ? -58 : -48,
      text,
      color: isRare ? '#fde047' : '#e0f2fe',
      glow: isRare ? '#f59e0b' : '#38bdf8',
      size: isRare ? 16 : 13.5,
      life: 0.92,
      maxLife: 0.92,
    });
  }

  function flashStarlightHud(isRare = false) {
    const sp = document.getElementById('sd-starlight-pill');
    const em = document.getElementById('sd-evo-meter');
    const cm = document.getElementById('sd-city-meter');
    if (sp) {
      sp.classList.remove('is-absorbing', 'is-rare-absorb');
      void sp.offsetWidth;
      sp.classList.add(isRare ? 'is-rare-absorb' : 'is-absorbing');
    }
    if (em) {
      em.classList.remove('is-absorbing');
      void em.offsetWidth;
      em.classList.add('is-absorbing');
    }
    if (cm) {
      cm.classList.remove('is-absorbing');
      void cm.offsetWidth;
      cm.classList.add('is-absorbing');
    }
    clearTimeout(hudFlashTimer);
    hudFlashTimer = setTimeout(() => {
      sp?.classList.remove('is-absorbing', 'is-rare-absorb');
      em?.classList.remove('is-absorbing');
      cm?.classList.remove('is-absorbing');
    }, 260);
  }

  function grantStarlight(amount, sx, sy, isRare = false, customLabel = null) {
    starlight += amount;
    totalOrbsEaten += 1;
    chimeCombo = Math.min(chimeCombo + 1, PENTATONIC.length - 1);
    comboResetTimer = 2.4;

    // (a) Bright expanding sonic-light chime rings around creature
    ripples.push({
      x: player.x,
      y: player.y,
      r: 8,
      maxR: isRare ? 96 : 74,
      delay: 0,
      alpha: 0.94,
      color: isRare ? '#fde047' : '#67e8f9',
      width: isRare ? 3.2 : 2.5,
    });
    ripples.push({
      x: player.x,
      y: player.y,
      r: 5,
      maxR: isRare ? 62 : 46,
      delay: 0.05,
      alpha: 0.85,
      color: '#fffef4',
      width: 1.8,
    });

    // (b) 8-12 fine golden radial spark needles + soft stardust
    spawnAbsorptionNeedles(player.x, player.y, isRare);
    spawnSparkBurst(
      sx,
      sy,
      isRare ? 12 : 7,
      isRare ? ['#fffef4', '#fde047', '#fbbf24'] : ['#fffef4', '#fef08a', '#67e8f9'],
      isRare ? 1.05 : 0.75
    );

    // (c) Creature core bloom pulse (+18% scale & radiant white-gold flash for 220ms!)
    player.eatPulse = 1.0;
    player.eatRareFlash = isRare ? 1.0 : 0.78;
    player.glow = Math.min(2.35, player.glow + (isRare ? 0.55 : 0.34));

    // (d) Crisp floating numeric pop-up (+100 ✨ / +200 ⭐)
    spawnFloatingText(player.x, player.y - 10, customLabel || (isRare ? `+${amount} ⭐` : `+${amount} ✨`), isRare);

    // (e) Ascending musical pentatonic celesta chime
    playEatChime(chimeCombo, isRare);

    // (f) Brief luminous flash along the top Starlight & Milestone Progress Bars
    flashStarlightHud(isRare);

    checkMilestoneSpawns();
    updateHud();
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
  // 8. UI / HUD SYNC (TRANSPARENT MILESTONE BARS!)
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

    // Live Total Starlight pill
    const starPill = document.getElementById('sd-starlight-pill');
    if (starPill) starPill.textContent = `✨ ${starlight} 星光`;

    // Evolution Milestone Bar (🧬 进化：600 / 1000)
    const evoMeter = document.getElementById('sd-evo-meter');
    const evoLabel = document.getElementById('sd-evo-label');
    const evoFill = document.getElementById('sd-evo-fill');
    const evoNum = document.getElementById('sd-evo-num');
    if (evoStage >= EVO_FORMS.length - 1 || nextEvoTarget === null) {
      evoMeter.classList.remove('is-ring-ready');
      evoLabel.textContent = '👑 进化';
      evoFill.style.width = '100%';
      evoNum.textContent = 'MAX';
    } else if (evoOrb.active) {
      evoMeter.classList.add('is-ring-ready');
      evoLabel.textContent = '🧬 星环已现!';
      evoFill.style.width = '100%';
      evoNum.textContent = '点击飞入';
    } else {
      evoMeter.classList.remove('is-ring-ready');
      const pct = clamp((starlight / Math.max(1, nextEvoTarget)) * 100, 0, 100);
      evoLabel.textContent = '🧬 进化';
      evoFill.style.width = `${pct.toFixed(1)}%`;
      evoNum.textContent = `${starlight}/${nextEvoTarget}`;
    }

    // City Upgrade Milestone Bar (🏙️ 城市升档：600 / 1800)
    const cityMeter = document.getElementById('sd-city-meter');
    const cityLabel = document.getElementById('sd-city-meter-label');
    const cityFill = document.getElementById('sd-city-fill');
    const cityNum = document.getElementById('sd-city-num');
    if (cst.tier >= 6 || cst.nextCityTarget === null) {
      cityMeter.classList.remove('is-ring-ready');
      cityLabel.textContent = `🏙️ Lv.6 ${tierInfo.name}`;
      cityFill.style.width = '100%';
      cityNum.textContent = 'MAX';
    } else if (cityOrb.active) {
      cityMeter.classList.add('is-ring-ready');
      cityLabel.textContent = '🏙️ 升档光环!';
      cityFill.style.width = '100%';
      cityNum.textContent = '点击飞入';
    } else {
      cityMeter.classList.remove('is-ring-ready');
      const pct = clamp((starlight / Math.max(1, cst.nextCityTarget)) * 100, 0, 100);
      cityLabel.textContent = '🏙️ 城市升档';
      cityFill.style.width = `${pct.toFixed(1)}%`;
      cityNum.textContent = `${starlight}/${cst.nextCityTarget}`;
    }

    // Shield pill
    const shieldPill = document.getElementById('sd-shield-pill');
    shieldPill.hidden = shieldCount <= 0;
    if (shieldCount > 0) shieldPill.textContent = `🛡️×${shieldCount}`;

    // Timer
    const timerPill = document.getElementById('sd-timer-pill');
    const sec = Math.max(0, Math.ceil(timeLeft));
    timerPill.textContent = `⏱ ${sec}s`;
    timerPill.classList.toggle('is-urgent', sec <= 15);

    // Boss readiness button (unlocks smoothly at starlight >= 3500 OR evo Lv.3+ OR city Lv.2+)
    const bossBtn = document.getElementById('sd-boss-btn');
    const isPeak = cst.tier >= 6 && evoStage >= 5;
    const unlocked = isBossUnlocked();
    bossBtn.classList.toggle('is-locked', !unlocked);
    bossBtn.classList.toggle('is-ready', unlocked && !isPeak);
    bossBtn.classList.toggle('is-maxed', isPeak);
    if (isPeak) {
      bossBtn.textContent = '⚔️ 终极迎战';
    } else if (unlocked) {
      bossBtn.textContent = '⚔️ 迎战 Boss';
    } else {
      bossBtn.textContent = `🔒 Boss (${Math.min(starlight, BOSS_UNLOCK_STARLIGHT)}/${BOSS_UNLOCK_STARLIGHT}✨)`;
    }

    // Desktop hint
    const hintEl = document.getElementById('sd-control-hint');
    if (isPeak) {
      hintEl.textContent = `👑 城市 Lv.6 极境神域 + 六翼星冠蓝猫满配达成！随时点击「⚔️ 终极迎战」决战 Boss！`;
    } else if (cityOrb.active) {
      hintEl.textContent = `🏙️ 暖金【城市升级光环】已降临前方！飞入点亮 Lv.${cst.tier + 1}【${CITY_TIERS[cst.tier + 1].name}】！`;
    } else if (evoOrb.active) {
      hintEl.textContent = `🧬 冰蓝【进化星环】已降临前方！飞入进化为【${EVO_FORMS[evoStage + 1].name}】！`;
    } else {
      const evoPart = nextEvoTarget !== null
        ? `距进化【${EVO_FORMS[evoStage + 1].short}】差 ${Math.max(0, nextEvoTarget - starlight)}✨`
        : '进化已满阶';
      const cityPart = cst.nextCityTarget !== null
        ? `距城市 Lv.${cst.tier + 1} 差 ${Math.max(0, cst.nextCityTarget - starlight)}✨`
        : '城市已满档';
      hintEl.textContent = `✨ 追逐星光弧（普通+100 / 金星+200）· ${evoPart} · ${cityPart}`;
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
      cityOrb.active = false;
      const c = getCurrentCity();
      const cst = getCurrentCityState();
      showToast(`${c.icon} 已切换舞台：${c.name}（Lv.${cst.tier}/6 ${CITY_TIERS[cst.tier].name}）`, 'normal', 2600);
      playResonanceChord(cityIdx);
      checkMilestoneSpawns();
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
    player.eatPulse = 0;
    player.eatRareFlash = 0;
    player.ahogeTimer = 0;
    player.autoTarget = null;
    tail.forEach((n, i) => { n.x = player.x - i * 6; n.y = player.y; });

    // Start genuinely at Lv.0 沉睡灰雾 with NO premature City Pillar!
    // Evolution arrives FIRST at 1000 starlight, City Upgrade arrives at 1800 starlight!
    cityState.forEach(s => { s.envVis = s.tier; });
    evoOrb.active = false;
    cityOrb.active = false;
    resetSkyEntities();
    triggerResonance(true);
    updateHud();
    const c = getCurrentCity();
    showToast(`${c.icon} 启程「${c.short}」Lv.0！吸满 1000 星光迎首次进化，1800 星光迎城市升级光环！`, 'normal', 4000);
    ensureLoop();
  }

  function resetAll(autoStart = false) {
    closeQuizModal();
    starlight = 0;
    evoStage = 0;
    nextEvoTarget = EVO_MILESTONES[0];
    totalOrbsEaten = 0;
    chimeCombo = 0;
    comboResetTimer = 0;
    shieldCount = 0;
    evoAnim = null;
    cityUpgradeAnim = null;
    bossAnim = null;
    bossSnapshotCanvas = null;
    stormCloud = null;
    evoOrb.active = false;
    evoOrb.announceTimer = 0;
    cityOrb.active = false;
    cityOrb.announceTimer = 0;
    cityState = CITIES.map(() => ({ tier: 0, envVis: 0, nextCityTarget: CITY_MILESTONES[0] }));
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
      const pullR = Math.max(W * 0.56, 245) + form.magBonus + Math.min(totalOrbsEaten * 2.5, 70);
      starOrbs.forEach(o => {
        if (Math.hypot(o.x - player.x, o.y - player.y) < pullR) o.mag = true;
      });
    }

    if (cityOrb.active && getCurrentCityState().tier < 6) {
      cityOrb.pulse = 1.0;
      cityOrb.guideBeam = 1.0;
      ripples.push({
        x: cityOrb.x, y: cityOrb.y, r: 8, maxR: 108, delay: 0.14, alpha: 0.85,
        color: 'rgba(251, 191, 36, 0.88)', width: 2.1,
      });
    }
  }

  // ---- Apply City Tier-Up (+1 or +2) with Unmistakable 1.38s Golden Shockwave! ----
  function applyCityTierUpgrade(delta, fromHard, extraNote) {
    const cst = getCurrentCityState();
    const oldTier = cst.tier;
    const newTier = Math.min(6, oldTier + delta);
    if (newTier <= oldTier) return;

    const burstX = cityOrb.active ? cityOrb.x : player.x;
    const burstY = cityOrb.active ? cityOrb.y : player.y;

    cst.tier = newTier;
    cityOrb.active = false;
    cityOrb.announceTimer = 0;
    syncCityMilestoneAfterUpgrade(cst);

    const tierMeta = CITY_TIERS[newTier];
    cityUpgradeAnim = {
      t: 0,
      dur: 1.38,
      x: burstX,
      y: burstY,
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
    spawnSparkBurst(burstX, burstY, 34, ['#fde047', '#fff8dc', '#38bdf8'], 1.5);

    const prefix = `✨ 城市蜕变 Lv.${newTier}/6：【${tierMeta.name}】已点亮！`;
    showToast(extraNote ? `${prefix} ${extraNote}` : prefix, 'city', 4400);
    updateHud();
    checkPeakAutoReady();
  }

  // ---- Start Unmistakable 1.55s Digimon Evolution Cinematic! ----
  function startDigimonEvolution(deltaStages, grantShield, fromHard) {
    closeQuizModal();
    evoOrb.active = false;
    evoOrb.announceTimer = 0;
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
      showToast('👑 满配神域达成！城市 Lv.6 + 六翼星冠蓝猫齐聚，随时点击「⚔️ 终极迎战」！', 'evo', 5200);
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
      kicker = `🏙️ 城市升级光环 · ${getCurrentCity().short}`;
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
      kicker = `🧬 进化星环试炼 · ${q.category || '阿蓝档案'}`;
      title = isHard
        ? `🔥 高难超级进化！答对形态跃迁 + 送极光护盾！`
        : `星光共鸣完成！准备进化为【${nextForm.name}】`;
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
      if (kind === 'city') cityOrb.cooldown = 2.0;
      else evoOrb.cooldown = 2.0;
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
    const cst = getCurrentCityState();

    // Option D: "我不知道 / 谁在乎" -> Visible Random Roulette via LJQuizCore!
    if (chosenIdx === q.idkIndex) {
      closeQuizModal();
      window.LJQuizCore.rollRoulette({
        gameEffects: {
          buff: {
            title: '极光暴走 · +400 星光 & 免费进阶！',
            desc: '云海涌来璀璨星流，额外赠送 +400 星光并免费推进 1 档进化/城市！',
          },
          neutral: {
            title: '云海静漂 · 保持原样',
            desc: '温柔的晚风吹过，星光与光环完好保留，继续自在飞翔。',
          },
          penalty: {
            title: '灰雾回潮 · 光环暂退',
            desc: '一片周一雾气挡路，星光绝不倒扣！再吸 400 星光光环便再次降临！',
          },
        },
        onComplete(res) {
          if (sess) sess.record(q, chosenIdx, res);
          if (res.kind === 'buff') {
            mode = 'gliding';
            starlight += 400;
            spawnFloatingText(player.x, player.y - 16, '+400 ⭐ 极光赠礼', true);
            flashStarlightHud(true);
            if (kind === 'city') {
              applyCityTierUpgrade(1, false, '（🎲 极光暴走 +400✨ 并免费升档！）');
              checkMilestoneSpawns();
            } else {
              startDigimonEvolution(1, false, false);
            }
          } else if (res.kind === 'neutral') {
            mode = 'gliding';
            if (kind === 'city') cityOrb.cooldown = 2.0;
            else evoOrb.cooldown = 2.0;
            showToast('🌀 云海静漂 · 星光与光环完好保留，继续自在飞翔～', 'normal', 3000);
            updateHud();
          } else {
            // Penalty: gentle mist dissipates current halo, respectful +400 starlight retry threshold!
            mode = 'gliding';
            stormCloud = { x: W + 90, y: H * 0.24, vx: -245, life: 3.0 };
            if (kind === 'evo') {
              evoOrb.active = false;
              evoOrb.announceTimer = 0;
              nextEvoTarget = starlight + RETRY_STARLIGHT_DELTA;
            } else {
              cityOrb.active = false;
              cityOrb.announceTimer = 0;
              cst.nextCityTarget = starlight + RETRY_STARLIGHT_DELTA;
            }
            playSoftMiss();
            showToast(`🌫️ 灰雾回潮 · 星光完好保留！再吸 ${RETRY_STARLIGHT_DELTA} 星光，光环即再次降临！`, 'wrong', 3600);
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
        checkMilestoneSpawns();
        if (pendingBossAuto) setTimeout(() => { if (mode === 'gliding') startBossCinematic(); }, 1100);
      } else {
        const deltaStages = isHard ? 2 : 1;
        startDigimonEvolution(deltaStages, isHard, isHard);
      }
      return;
    }

    // Wrong Answer: warm respectful feedback — NEVER lose starlight or downgrade, gentle +400 starlight retry!
    playSoftMiss();
    const rightText = q.options[q.answer];
    const roast = q.roast || `其实阿蓝${q.fact}～`;

    if (kind === 'evo') {
      evoOrb.active = false;
      evoOrb.announceTimer = 0;
      nextEvoTarget = starlight + RETRY_STARLIGHT_DELTA;
      player.ahogeTimer = 4.8;
      spawnSparkBurst(player.x, player.y, 16, ['#93c5fd', '#cbd5e1', '#fde68a'], 0.9);

      quizModal.innerHTML = `
        <div class="sd-m-head">
          <span class="sd-m-kicker">💨 进化闪光「噗嗤」了一下</span>
          <button type="button" class="sd-m-close" id="sd-w-close" aria-label="返回云海">×</button>
        </div>
        <h3>正确答案：${escHtml(rightText)}</h3>
        <div class="sd-roast-box is-evo-keep">
          <strong>🛡️ 形态与 ${starlight} 星光完好保留！</strong>
          ${escHtml(roast)}
        </div>
        <p class="sd-m-q" style="font-size:12.5px;color:#cbd5e1;font-weight:500">只需再吸 <strong>${RETRY_STARLIGHT_DELTA}</strong> 星光（达 <strong>${nextEvoTarget}</strong>），进化星环就会再次降临！</p>
        <div class="sd-modal-acts">
          <button type="button" class="sd-primary-btn" id="sd-w-ok">✨ 记住这条冷知识 · 继续吸星</button>
        </div>
      `;
    } else {
      cityOrb.active = false;
      cityOrb.announceTimer = 0;
      cst.nextCityTarget = starlight + RETRY_STARLIGHT_DELTA;
      stormCloud = { x: W + 90, y: H * 0.22, vx: -235, life: 3.0 };
      quizModal.innerHTML = `
        <div class="sd-m-head">
          <span class="sd-m-kicker">🌦️ 差一点猜中 · 解锁阿蓝冷知识</span>
          <button type="button" class="sd-m-close" id="sd-w-close" aria-label="继续漫游">×</button>
        </div>
        <h3>正确答案：${escHtml(rightText)}</h3>
        <div class="sd-roast-box">
          <strong>☁️ 城市档位与 ${starlight} 星光完好保留！</strong>
          ${escHtml(roast)}
        </div>
        <p class="sd-m-q" style="font-size:12.5px;color:#cbd5e1;font-weight:500">只需再吸 <strong>${RETRY_STARLIGHT_DELTA}</strong> 星光（达 <strong>${cst.nextCityTarget}</strong>），城市升级光环就会再次降临！</p>
        <div class="sd-modal-acts">
          <button type="button" class="sd-primary-btn" id="sd-w-ok">🏃 继续追逐星光弧</button>
        </div>
      `;
    }

    const back = () => {
      closeQuizModal();
      mode = 'gliding';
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
        score: ba.cityTier * 20 + form.lv * 20 + stats.right * 10 + Math.floor(starlight / 100),
        extraMetrics: [
          { label: '城市蜕变', value: `Lv.${ba.cityTier}/6` },
          { label: '进化形态', value: form.short },
          { label: '累计星光', value: `${starlight}✨` },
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
  // 12. 6 EXQUISITE LUMINOUS EVOLUTION ART RENDERERS (Lv.1 -> Lv.6)
  //     Sky: Children of the Light / Ori / Studio Ghibli Storybook Aesthetic
  // =========================================================================

  function drawStarSparkle(g, x, y, r, col, alpha = 1, rot = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha = clamp(alpha, 0, 1);
    g.fillStyle = col;
    const ir = r * 0.28;
    g.beginPath();
    g.moveTo(0, -r); g.lineTo(ir, -ir);
    g.lineTo(r, 0); g.lineTo(ir, ir);
    g.lineTo(0, r); g.lineTo(-ir, ir);
    g.lineTo(-r, 0); g.lineTo(-ir, -ir);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawLightPetal(g, x, y, rx, ry, rot, col, alpha = 0.8) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha = clamp(alpha, 0, 1);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(rx, 0);
    g.quadraticCurveTo(0, -ry, -rx, 0);
    g.quadraticCurveTo(0, ry, rx, 0);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawBlueCatSidekick(g, cx, cy, sc, tSec) {
    g.save();
    g.translate(cx, cy + Math.sin(tSec * 3.4) * 4.2 * sc);
    g.scale(sc, sc);

    // 1. Soft Luminous Pearlescent Guardian Halo
    const ag = g.createRadialGradient(2, 0, 3, 2, 0, safeR(38));
    ag.addColorStop(0, 'rgba(255, 253, 232, 0.86)');
    ag.addColorStop(0.45, 'rgba(165, 243, 252, 0.36)');
    ag.addColorStop(0.75, 'rgba(244, 114, 182, 0.16)');
    ag.addColorStop(1, 'rgba(147, 197, 253, 0)');
    g.fillStyle = ag;
    g.beginPath(); g.arc(2, 0, safeR(38), 0, Math.PI * 2); g.fill();

    // 2. Fluttering Iridescent Aurora Silk Scarf (back billowing tail!)
    const sw1 = Math.sin(tSec * 5.6) * 5;
    const sw2 = Math.cos(tSec * 4.8) * 4.5;
    const scGrad1 = g.createLinearGradient(-34, 4, 8, 6);
    scGrad1.addColorStop(0, 'rgba(192, 132, 252, 0.18)');
    scGrad1.addColorStop(0.35, 'rgba(103, 232, 249, 0.82)');
    scGrad1.addColorStop(0.72, 'rgba(244, 114, 182, 0.85)');
    scGrad1.addColorStop(1, 'rgba(254, 240, 138, 0.94)');
    g.fillStyle = scGrad1;
    g.beginPath();
    g.moveTo(-2, 1);
    g.bezierCurveTo(-15, -2 + sw1 * 0.5, -26, 6 + sw1, -38, 2 - sw2 * 0.6);
    g.quadraticCurveTo(-30, 12 + sw1 * 0.6, -14, 9 + sw2 * 0.3);
    g.lineTo(0, 6);
    g.closePath();
    g.fill();

    // Secondary gossamer aurora scarf streamer with fine gold edge
    const scGrad2 = g.createLinearGradient(-32, 10, 4, 6);
    scGrad2.addColorStop(0, 'rgba(254, 240, 138, 0.12)');
    scGrad2.addColorStop(0.5, 'rgba(94, 234, 212, 0.72)');
    scGrad2.addColorStop(1, 'rgba(253, 224, 71, 0.9)');
    g.fillStyle = scGrad2;
    g.beginPath();
    g.moveTo(-1, 4);
    g.bezierCurveTo(-14, 10 + sw2 * 0.5, -23, 18 - sw1 * 0.6, -34, 14 + sw2 * 0.5);
    g.quadraticCurveTo(-22, 14, -10, 11);
    g.lineTo(2, 7);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255, 250, 220, 0.65)';
    g.lineWidth = 0.8;
    g.stroke();

    // 3. Plush Swishing British Shorthair Tail (soft blue-grey velvet gradient)
    const tailTipY = -7 + Math.sin(tSec * 4.5) * 4.5;
    g.strokeStyle = '#62799b';
    g.lineWidth = 6.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-11, 9);
    g.quadraticCurveTo(-24, 4 + Math.sin(tSec * 4.5) * 3, -20, tailTipY);
    g.stroke();
    g.strokeStyle = '#9db5d8';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(-11, 8.2);
    g.quadraticCurveTo(-22.5, 3 + Math.sin(tSec * 4.5) * 3, -19.5, tailTipY);
    g.stroke();

    // 4. Chunky 8.7kg Plush Blue Cat Body (multi-tone velvety shading!)
    const bodyGrad = g.createRadialGradient(2, 4, 2, -2, 8, safeR(18));
    bodyGrad.addColorStop(0, '#adc4e4');
    bodyGrad.addColorStop(0.55, '#829bc0');
    bodyGrad.addColorStop(1, '#5d7496');
    g.fillStyle = bodyGrad;
    g.beginPath(); g.ellipse(-1, 8, safeR(15.5), safeR(11.6), -0.05, 0, Math.PI * 2); g.fill();
    // Soft pale-silver chest fluff highlight
    g.fillStyle = 'rgba(226, 236, 252, 0.58)';
    g.beginPath(); g.ellipse(6.5, 8.5, safeR(6.8), safeR(6.2), 0.15, 0, Math.PI * 2); g.fill();
    // Subtle luminous rim highlight
    g.strokeStyle = 'rgba(241, 247, 255, 0.72)';
    g.lineWidth = 1.1;
    g.beginPath(); g.ellipse(-1, 8, safeR(15.5), safeR(11.6), -0.05, 0, Math.PI * 2); g.stroke();

    // 5. Rounded British Shorthair Ears (plush outer + peach inner fluff)
    g.fillStyle = '#7189ad';
    g.beginPath(); g.moveTo(-4.5, -9.5); g.quadraticCurveTo(-4, -20, 3.2, -13); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(5.8, -13); g.quadraticCurveTo(13.2, -20, 13.5, -9); g.closePath(); g.fill();
    g.fillStyle = '#fecdd3';
    g.beginPath(); g.moveTo(-2.6, -10.8); g.quadraticCurveTo(-2.2, -16.2, 1.8, -12.6); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(7.2, -12.6); g.quadraticCurveTo(11.2, -16.2, 11.4, -10.5); g.closePath(); g.fill();

    // 6. Chubby Round British Shorthair Head & Plush Cheeks
    const headGrad = g.createRadialGradient(6, -6, 1.5, 4.5, -3, safeR(13));
    headGrad.addColorStop(0, '#c0d5f0');
    headGrad.addColorStop(0.55, '#8fa8cc');
    headGrad.addColorStop(1, '#667ea1');
    g.fillStyle = headGrad;
    g.beginPath(); g.ellipse(4.5, -3.5, safeR(12.2), safeR(10.6), 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(241, 247, 255, 0.72)';
    g.lineWidth = 1.0;
    g.stroke();

    // Cute soft muzzle pillow
    g.fillStyle = 'rgba(226, 238, 252, 0.72)';
    g.beginPath(); g.ellipse(5.3, 0.2, safeR(4.8), safeR(3.0), 0, 0, Math.PI * 2); g.fill();

    // 7. Snug Wrapped Aurora Scarf Collar around neck!
    const colGrad = g.createLinearGradient(-5, 3, 14, 5);
    colGrad.addColorStop(0, '#67e8f9');
    colGrad.addColorStop(0.5, '#f472b6');
    colGrad.addColorStop(1, '#fde047');
    g.strokeStyle = colGrad;
    g.lineWidth = 4.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-4, 2.5);
    g.quadraticCurveTo(5, 7.2, 13.5, 3);
    g.stroke();
    g.strokeStyle = 'rgba(255, 254, 240, 0.75)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-3, 2.2);
    g.quadraticCurveTo(5, 6.2, 12.5, 2.6);
    g.stroke();

    // 8. Luminous Warm Honey-Amber Glass Eyes + Adorable ':3' Mouth + Fine Whiskers!
    [0.8, 9.2].forEach(ex => {
      const eg = g.createRadialGradient(ex, -4.5, 0.4, ex, -4, safeR(3.1));
      eg.addColorStop(0, '#fef08a');
      eg.addColorStop(0.65, '#f59e0b');
      eg.addColorStop(1, '#b45309');
      g.fillStyle = eg;
      g.beginPath(); g.arc(ex, -4, safeR(3.0), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1e1b2e';
      g.beginPath(); g.arc(ex + 0.35, -4, safeR(1.55), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(ex - 0.7, -5.0, safeR(0.9), 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(ex + 1.1, -3.1, safeR(0.45), 0, Math.PI * 2); g.fill();
    });
    // Tiny rosy nose & ':3' mouth
    g.fillStyle = '#fda4af';
    g.beginPath(); g.arc(5.1, -1.2, safeR(1.1), 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#334155';
    g.lineWidth = 1.0;
    g.beginPath();
    g.arc(3.8, 0.1, safeR(1.3), 0, Math.PI * 0.9);
    g.stroke();
    g.beginPath();
    g.arc(6.4, 0.1, safeR(1.3), Math.PI * 0.1, Math.PI);
    g.stroke();
    // Rosy cheek blushes
    g.fillStyle = 'rgba(251, 113, 133, 0.42)';
    g.beginPath(); g.ellipse(-2.8, -0.4, safeR(2.7), safeR(1.7), 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(12.2, -0.4, safeR(2.7), safeR(1.7), 0, 0, Math.PI * 2); g.fill();
    // Delicate silver-white cat whiskers
    g.strokeStyle = 'rgba(241, 245, 249, 0.75)';
    g.lineWidth = 0.75;
    g.beginPath();
    g.moveTo(-4, -1.2); g.lineTo(-9.5, -2.5);
    g.moveTo(-4, 0.6); g.lineTo(-9.8, 1.2);
    g.moveTo(13, -1.2); g.lineTo(18.5, -2.4);
    g.moveTo(13, 0.6); g.lineTo(18.5, 1.3);
    g.stroke();

    // 9. Plump Plush Paws tucked sweetly in flight
    g.fillStyle = '#b8cde8';
    g.beginPath(); g.ellipse(10.2, 11.4, safeR(3.6), safeR(2.7), 0.2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(3.4, 13.2, safeR(3.5), safeR(2.6), -0.1, 0, Math.PI * 2); g.fill();

    // 10. TINY GLOWING GOLDEN STAR CROWN perched jauntily between the ears!
    g.save();
    g.translate(4.6, -13.6);
    g.rotate(0.06 + Math.sin(tSec * 3.4) * 0.04);
    const crGlow = g.createRadialGradient(0, -4, 1, 0, -4, safeR(13));
    crGlow.addColorStop(0, 'rgba(255, 252, 220, 0.92)');
    crGlow.addColorStop(0.55, 'rgba(253, 224, 71, 0.35)');
    crGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    g.fillStyle = crGlow;
    g.beginPath(); g.arc(0, -4, safeR(13), 0, Math.PI * 2); g.fill();

    const crGrad = g.createLinearGradient(-6, -8, 6, 1);
    crGrad.addColorStop(0, '#fffbeb');
    crGrad.addColorStop(0.45, '#fde047');
    crGrad.addColorStop(1, '#d97706');
    g.fillStyle = crGrad;
    g.strokeStyle = '#fffef4';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-6.2, 0);
    g.lineTo(-7.2, -6.5);
    g.lineTo(-2.6, -3.4);
    g.lineTo(0, -9.2);
    g.lineTo(2.6, -3.4);
    g.lineTo(7.2, -6.5);
    g.lineTo(6.2, 0);
    g.closePath();
    g.fill();
    g.stroke();

    // Sparkling pearl star-gem crowning the top peak!
    drawStarSparkle(g, 0, -9.5, 4.4, '#fffef4', 0.96, tSec * 1.4);
    g.restore();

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
      eatFlash = 0,
      eatRare = 0,
    } = opts || {};

    g.save();

    // ---- Stage 4 (Lv.5 苍穹星河应龙): Graceful Undulating Luminous Ribbon Body + Scales + Cloud-Fins + 5 Constellation Star-Pearls! ----
    if (stage === 4) {
      const segCount = 19;
      const pts = [];
      for (let i = 0; i < segCount; i++) {
        if (tailNodes && tailNodes[i]) {
          pts.push({ x: tailNodes[i].x, y: tailNodes[i].y });
        } else {
          pts.push({
            x: x - i * 8.4 * scale,
            y: y + Math.sin(tSec * 4.2 - i * 0.48) * (10 + i * 0.55) * scale,
          });
        }
      }

      // Compute smooth tangents & normals along spline
      const norms = pts.map((p, i) => {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(segCount - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        return { nx: -dy / len, ny: dx / len, ang: Math.atan2(dy, dx) };
      });

      // 1. Soft Outer Celestial Aurora Glow Ribbon wrapping the sinuous spline
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(94, 234, 212, 0.22)';
      g.lineWidth = 28 * scale;
      g.beginPath();
      pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.stroke();

      g.strokeStyle = 'rgba(254, 240, 138, 0.26)';
      g.lineWidth = 17 * scale;
      g.stroke();

      // 2. Delicate Celestial Cloud-Fins (应龙 Gossamer Wing-Fins along spine at indices 4 & 10!)
      [4, 10].forEach((idx, fIdx) => {
        const p = pts[idx];
        const n = norms[idx];
        const finScale = (fIdx === 0 ? 1.15 : 0.85) * scale;
        const finBeat = Math.sin(tSec * 5.2 - fIdx * 1.4) * 0.26 + flap * 0.3;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(n.ang + Math.PI + finBeat);
        const fg = g.createLinearGradient(0, 0, -28 * finScale, -34 * finScale);
        fg.addColorStop(0, 'rgba(254, 240, 138, 0.86)');
        fg.addColorStop(0.45, 'rgba(94, 234, 212, 0.62)');
        fg.addColorStop(1, 'rgba(192, 132, 252, 0.14)');
        g.fillStyle = fg;
        g.strokeStyle = 'rgba(255, 252, 224, 0.78)';
        g.lineWidth = 1.1 * scale;
        g.beginPath();
        g.moveTo(4 * finScale, -2 * finScale);
        g.bezierCurveTo(-6 * finScale, -26 * finScale, -26 * finScale, -36 * finScale, -38 * finScale, -22 * finScale);
        g.quadraticCurveTo(-24 * finScale, -16 * finScale, -30 * finScale, -8 * finScale);
        g.quadraticCurveTo(-14 * finScale, -6 * finScale, -6 * finScale, 1 * finScale);
        g.closePath();
        g.fill();
        g.stroke();
        // Fine golden filigree fin-veins
        g.strokeStyle = 'rgba(254, 240, 138, 0.72)';
        g.lineWidth = 0.8 * scale;
        g.beginPath();
        g.moveTo(0, -2 * finScale); g.quadraticCurveTo(-14 * finScale, -18 * finScale, -33 * finScale, -21 * finScale);
        g.moveTo(-2 * finScale, -2 * finScale); g.quadraticCurveTo(-14 * finScale, -12 * finScale, -26 * finScale, -10 * finScale);
        g.stroke();
        g.restore();
      });

      // 3. Smooth Tapered Translucent Jade-Gold Luminous Ribbon Body
      const leftEdge = [];
      const rightEdge = [];
      for (let i = 0; i < segCount; i++) {
        const frac = 1 - i / (segCount - 1);
        const halfW = (2.2 + Math.pow(frac, 0.78) * 8.8) * scale;
        leftEdge.push({ x: pts[i].x + norms[i].nx * halfW, y: pts[i].y + norms[i].ny * halfW });
        rightEdge.push({ x: pts[i].x - norms[i].nx * halfW, y: pts[i].y - norms[i].ny * halfW });
      }
      const bGrad = g.createLinearGradient(pts[segCount - 1].x, pts[segCount - 1].y, pts[0].x, pts[0].y);
      bGrad.addColorStop(0, 'rgba(45, 212, 191, 0.78)');
      bGrad.addColorStop(0.42, 'rgba(153, 246, 228, 0.9)');
      bGrad.addColorStop(0.76, 'rgba(254, 243, 199, 0.95)');
      bGrad.addColorStop(1, '#fffef4');
      g.fillStyle = bGrad;
      g.beginPath();
      leftEdge.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      for (let i = segCount - 1; i >= 0; i--) g.lineTo(rightEdge[i].x, rightEdge[i].y);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(253, 224, 71, 0.82)';
      g.lineWidth = 1.2 * scale;
      g.stroke();

      // 4. Layered Luminous Jade-Gold Dragon Scales + Gossamer Dorsal Silk Spine
      for (let i = segCount - 2; i >= 1; i--) {
        const p = pts[i];
        const frac = 1 - i / segCount;
        const sr = safeR((2.8 + frac * 6.4) * scale);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(norms[i].ang + Math.PI);
        // Overlapping iridescent scale crescent
        g.strokeStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(255, 255, 255, 0.75)';
        g.lineWidth = 1.15 * scale;
        g.beginPath();
        g.arc(0, 0, sr * 0.75, -1.1, 1.1);
        g.stroke();
        // Delicate jade-gold dorsal spine crest
        if (i % 2 === 1) {
          g.fillStyle = 'rgba(254, 240, 138, 0.78)';
          g.beginPath();
          g.moveTo(-sr * 0.35, -sr * 0.85);
          g.quadraticCurveTo(0, -sr * 1.9, sr * 0.45, -sr * 0.85);
          g.closePath();
          g.fill();
        }
        g.restore();
      }

      // Gossamer Lotus-Silk Tail Plume Fan
      const tailP = pts[segCount - 1];
      const tailAng = norms[segCount - 1].ang;
      g.save();
      g.translate(tailP.x, tailP.y);
      g.rotate(tailAng);
      const tfG = g.createLinearGradient(0, 0, 26 * scale, 0);
      tfG.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
      tfG.addColorStop(0.55, 'rgba(94, 234, 212, 0.65)');
      tfG.addColorStop(1, 'rgba(192, 132, 252, 0.1)');
      g.fillStyle = tfG;
      [-0.45, 0, 0.45].forEach(oa => {
        g.save();
        g.rotate(oa + Math.sin(tSec * 5 + oa) * 0.12);
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(14 * scale, -7 * scale, 26 * scale, 0);
        g.quadraticCurveTo(14 * scale, 7 * scale, 0, 0);
        g.closePath();
        g.fill();
        g.restore();
      });
      g.restore();

      // 5. FIVE GLOWING CONSTELLATION STAR-PEARLS orbiting harmoniously along its curves!
      const pearlPts = [];
      for (let k = 0; k < 5; k++) {
        const anchorIdx = Math.min(segCount - 2, 1 + k * 3);
        const ap = pts[anchorIdx];
        const orbAng = tSec * 2.5 + k * ((Math.PI * 2) / 5);
        const px = ap.x + Math.cos(orbAng) * (16 + (k % 2) * 5) * scale;
        const py = ap.y + Math.sin(orbAng) * (18 + (k % 2) * 4) * scale;
        pearlPts.push({ x: px, y: py });
      }
      // Subtle gossamer star-constellation thread connecting the 5 pearls
      g.strokeStyle = 'rgba(254, 240, 138, 0.34)';
      g.lineWidth = 0.9 * scale;
      g.setLineDash([3, 4]);
      g.beginPath();
      pearlPts.forEach((pp, i) => (i === 0 ? g.moveTo(pp.x, pp.y) : g.lineTo(pp.x, pp.y)));
      g.stroke();
      g.setLineDash([]);

      const pearlCols = ['#fef08a', '#67e8f9', '#f9a8d4', '#a7f3d0', '#fde047'];
      pearlPts.forEach((pp, k) => {
        const pr = safeR(9.2 * scale);
        const pg = g.createRadialGradient(pp.x, pp.y, 0.8, pp.x, pp.y, pr);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.4, pearlCols[k]);
        pg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        g.fillStyle = pg;
        g.beginPath(); g.arc(pp.x, pp.y, pr, 0, Math.PI * 2); g.fill();
        drawStarSparkle(g, pp.x, pp.y, 4.8 * scale, '#fffef4', 0.95, tSec * 1.6 + k);
      });
      g.restore();
    }

    g.translate(x, y);
    g.rotate(tilt);
    g.scale(scale, scale);

    const beat = Math.sin(tSec * (5.2 + stage * 0.42)) * 0.26 + flap * 0.62;

    // Optional Rotating Hexagonal Filigree Aurora Shield (from Hard Evolution Quiz!)
    if (shield) {
      g.save();
      g.rotate(tSec * 0.9);
      const sr = 26 + stage * 7.5;
      g.strokeStyle = 'rgba(103, 232, 249, 0.82)';
      g.lineWidth = 1.8;
      g.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        if (k === 0) g.moveTo(Math.cos(a) * sr, Math.sin(a) * sr);
        else g.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
      }
      g.stroke();
      g.fillStyle = 'rgba(103, 232, 249, 0.09)';
      g.fill();
      g.restore();
    }

    if (stage === 0) {
      // ================================================================
      // Lv.1 微光萤火精灵 (~14px) — Pearlescent Liquid-Gold Teardrop Core,
      // Twin Translucent Gossamer Wings with Fine Vein Lines & Warm Pollen!
      // ================================================================
      // Soft multi-layer storybook warm-pearl bloom
      const auraR = safeR(26 * glow);
      const hg = g.createRadialGradient(0, 0, 1.5, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(255, 253, 235, 0.95)');
      hg.addColorStop(0.38, 'rgba(254, 240, 138, 0.52)');
      hg.addColorStop(0.7, 'rgba(165, 243, 252, 0.22)');
      hg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      // Tiny orbiting warm golden pollen motes
      for (let p = 0; p < 3; p++) {
        const pa = tSec * 2.8 + p * 2.1;
        const px = -4 + Math.cos(pa) * 14;
        const py = Math.sin(pa) * 9;
        drawStarSparkle(g, px, py, 2.6, '#fef08a', 0.72 + 0.25 * Math.sin(tSec * 6 + p), pa);
      }

      // Twin Translucent Fluttering Gossamer Wings (Back + Front paired!)
      const wingFlap = Math.sin(tSec * 11) * 0.42 + beat * 0.7;
      // Back gossamer hindwing
      g.save();
      g.translate(-2, -1);
      g.rotate(-0.18 - wingFlap * 0.75);
      const wgBack = g.createLinearGradient(0, 0, -14, -9);
      wgBack.addColorStop(0, 'rgba(255, 253, 240, 0.72)');
      wgBack.addColorStop(0.55, 'rgba(186, 230, 253, 0.45)');
      wgBack.addColorStop(1, 'rgba(254, 240, 138, 0.14)');
      g.fillStyle = wgBack;
      g.strokeStyle = 'rgba(254, 243, 199, 0.78)';
      g.lineWidth = 0.85;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(-4, -10, -13, -11, -15, -4);
      g.bezierCurveTo(-13, 1, -5, 2, 0, 0);
      g.closePath(); g.fill(); g.stroke();
      g.restore();

      // Front translucent gossamer forewing with fine glowing filigree veins!
      g.save();
      g.translate(0, -2);
      g.rotate(-0.48 - wingFlap);
      const wgFront = g.createLinearGradient(0, 0, -16, -13);
      wgFront.addColorStop(0, 'rgba(255, 254, 246, 0.9)');
      wgFront.addColorStop(0.5, 'rgba(254, 240, 138, 0.56)');
      wgFront.addColorStop(1, 'rgba(165, 243, 252, 0.22)');
      g.fillStyle = wgFront;
      g.strokeStyle = 'rgba(255, 250, 224, 0.9)';
      g.lineWidth = 0.95;
      g.beginPath();
      g.moveTo(1, 0);
      g.bezierCurveTo(-1, -12, -13, -16, -17, -7);
      g.bezierCurveTo(-16, -1, -6, 2, 1, 0);
      g.closePath(); g.fill(); g.stroke();
      // Fine delicate glowing wing veins!
      g.strokeStyle = 'rgba(255, 254, 242, 0.82)';
      g.lineWidth = 0.65;
      g.beginPath();
      g.moveTo(0, -0.5); g.quadraticCurveTo(-7, -7, -14.5, -6.5);
      g.moveTo(-2, -1.5); g.quadraticCurveTo(-6, -8.5, -10.5, -11);
      g.moveTo(-4, -1); g.quadraticCurveTo(-9, -4, -13.5, -3);
      g.stroke();
      g.restore();

      // Pearlescent Liquid-Gold Teardrop Core (~14px)
      const coreGrad = g.createRadialGradient(3, -1.5, 1, 0, 0, safeR(11.5));
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.38, '#fef9c3');
      coreGrad.addColorStop(0.75, '#fbbf24');
      coreGrad.addColorStop(1, '#d97706');
      g.fillStyle = coreGrad;
      g.beginPath();
      g.moveTo(10.5, 0);
      g.bezierCurveTo(10.5, -6.8, 1.5, -7.8, -5.5, -4.2);
      g.quadraticCurveTo(-11.5, -1.2, -12.5, 0.5);
      g.quadraticCurveTo(-10.5, 3.6, -4.5, 5.2);
      g.bezierCurveTo(2.5, 7.2, 10.5, 6.2, 10.5, 0);
      g.closePath();
      g.fill();
      // Pearlescent inner opal highlight
      g.fillStyle = 'rgba(255, 255, 255, 0.82)';
      g.beginPath(); g.ellipse(2.8, -2.5, safeR(4.2), safeR(1.8), -0.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255, 253, 232, 0.88)';
      g.lineWidth = 0.9;
      g.stroke();

      // Delicate curved glowing golden antennae with tiny dew-star tips
      const antSway = Math.sin(tSec * 7.5) * 1.4;
      g.strokeStyle = '#fef08a';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(7.5, -4); g.quadraticCurveTo(12, -11, 15.5, -9.5 + antSway);
      g.moveTo(8.2, -2.5); g.quadraticCurveTo(13, -7.5, 16.5, -5.2 - antSway * 0.7);
      g.stroke();
      g.fillStyle = '#fffef4';
      g.beginPath(); g.arc(15.6, -9.5 + antSway, safeR(1.3), 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(16.6, -5.2 - antSway * 0.7, safeR(1.1), 0, Math.PI * 2); g.fill();

      // Sweet luminous jewel eye
      g.fillStyle = '#1e1b2e';
      g.beginPath(); g.arc(6.4, -0.6, safeR(1.7), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(6.9, -1.2, safeR(0.68), 0, Math.PI * 2); g.fill();

    } else if (stage === 1) {
      // ================================================================
      // Lv.2 琉璃星尾锦鲤 (~22px) — Graceful S-Curving Translucent Jade-and-Champagne
      // Celestial Koi, Multi-Layered Silk Chiffon Fins, Iridescent Scales & Wave Rings!
      // ================================================================
      const auraR = safeR(35 * glow);
      const hg = g.createRadialGradient(0, 0, 2, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(236, 254, 255, 0.88)');
      hg.addColorStop(0.42, 'rgba(94, 234, 212, 0.42)');
      hg.addColorStop(0.76, 'rgba(254, 240, 138, 0.2)');
      hg.addColorStop(1, 'rgba(45, 212, 191, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      const sway = Math.sin(tSec * 5.6) * 5.5;
      const sway2 = Math.cos(tSec * 5.6) * 4.2;

      // Gentle trailing liquid-starlight wave rings shimmering behind the koi!
      for (let r = 0; r < 2; r++) {
        const rp = (tSec * 0.9 + r * 0.5) % 1;
        g.strokeStyle = r === 0
          ? `rgba(153, 246, 228, ${(0.55 * (1 - rp)).toFixed(2)})`
          : `rgba(254, 240, 138, ${(0.48 * (1 - rp)).toFixed(2)})`;
        g.lineWidth = 1.1;
        g.beginPath();
        g.ellipse(-18 - rp * 22, sway * 0.35, safeR(4 + rp * 8), safeR(8 + rp * 13), 0, 0, Math.PI * 2);
        g.stroke();
      }

      // Multi-Layered Flowing Silk Chiffon Caudal (Tail) Fins (3 overlapping translucent veils!)
      const tailVeils = [
        { c0: 'rgba(254, 243, 199, 0.82)', c1: 'rgba(253, 224, 71, 0.14)', y1: -18 + sway, y2: -11 - sway2 * 0.6, len: -46 },
        { c0: 'rgba(94, 234, 212, 0.78)', c1: 'rgba(56, 189, 248, 0.12)', y1: 18 + sway * 0.9, y2: 12 - sway2 * 0.5, len: -45 },
        { c0: 'rgba(255, 241, 242, 0.72)', c1: 'rgba(244, 114, 182, 0.12)', y1: sway * 0.6, y2: -sway * 0.5, len: -40 },
      ];
      tailVeils.forEach((tv, vi) => {
        const tg = g.createLinearGradient(-13, 0, tv.len, tv.y2);
        tg.addColorStop(0, tv.c0);
        tg.addColorStop(1, tv.c1);
        g.fillStyle = tg;
        g.beginPath();
        g.moveTo(-13, sway * 0.2);
        g.bezierCurveTo(-24, tv.y1 * 0.75, -35, tv.y1, tv.len, tv.y2);
        g.quadraticCurveTo(-30, tv.y2 * 0.35, -13, sway * 0.2 + (vi === 0 ? -1.5 : 1.5));
        g.closePath();
        g.fill();
        // Delicate golden chiffon fin-ray vein
        g.strokeStyle = 'rgba(255, 251, 228, 0.62)';
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(-14, sway * 0.2);
        g.quadraticCurveTo(-28, tv.y1 * 0.55, tv.len * 0.88, tv.y2 * 0.85);
        g.stroke();
      });

      // Multi-Layered Flowing Silk Chiffon Pectoral Fins (upper + lower pairs with golden veins!)
      const finWave = Math.sin(tSec * 4.8) * 4.5 + flap * 7;
      [-1, 1].forEach(side => {
        const fy = side * (25 + finWave * 0.85);
        const fg = g.createLinearGradient(5, side * 4, -18, fy);
        fg.addColorStop(0, 'rgba(255, 254, 245, 0.86)');
        fg.addColorStop(0.45, 'rgba(94, 234, 212, 0.56)');
        fg.addColorStop(1, 'rgba(254, 240, 138, 0.14)');
        g.fillStyle = fg;
        g.strokeStyle = 'rgba(254, 240, 138, 0.75)';
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(6, side * 4.5);
        g.bezierCurveTo(0, side * (20 + finWave * 0.6), -12, fy, -23, side * (13 + finWave * 0.35));
        g.quadraticCurveTo(-11, side * 8, -4, side * 3.5);
        g.closePath();
        g.fill();
        g.stroke();
        // Delicate translucent inner silk overlay & veins
        g.strokeStyle = 'rgba(255, 253, 238, 0.65)';
        g.lineWidth = 0.65;
        g.beginPath();
        g.moveTo(4, side * 4.5); g.quadraticCurveTo(-4, side * (14 + finWave * 0.4), -17, side * (14 + finWave * 0.35));
        g.moveTo(1, side * 4.5); g.quadraticCurveTo(-6, side * (11 + finWave * 0.3), -14, side * (10 + finWave * 0.2));
        g.stroke();
      });

      // Graceful S-Curving Translucent Jade-and-Champagne Koi Body (~22px half-length)
      const bodyGrad = g.createLinearGradient(-16, 0, 22, 0);
      bodyGrad.addColorStop(0, '#0f766e');
      bodyGrad.addColorStop(0.32, '#2dd4bf');
      bodyGrad.addColorStop(0.65, '#fef3c7');
      bodyGrad.addColorStop(0.9, '#fffef6');
      bodyGrad.addColorStop(1, '#ffffff');
      g.fillStyle = bodyGrad;
      g.beginPath();
      g.moveTo(22, 0);
      g.bezierCurveTo(15, -9.5, 2, -9.5 + sway * 0.25, -14, -2.2 + sway * 0.3);
      g.lineTo(-17, sway * 0.25);
      g.lineTo(-14, 2.8 + sway * 0.3);
      g.bezierCurveTo(2, 9.8 + sway * 0.25, 15, 9.2, 22, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(255, 254, 240, 0.85)';
      g.lineWidth = 1.05;
      g.stroke();

      // Iridescent Scale Shimmer Highlights glistening along the back!
      for (let s = 0; s < 5; s++) {
        const sx = 9 - s * 4.5;
        const sy = -2.2 + sway * (s * 0.05);
        const sa = 0.45 + 0.45 * Math.sin(tSec * 5 + s * 1.1);
        g.strokeStyle = s % 2 === 0 ? `rgba(254, 240, 138, ${sa})` : `rgba(165, 243, 252, ${sa})`;
        g.lineWidth = 1.05;
        g.beginPath();
        g.arc(sx, sy, safeR(2.8 - s * 0.18), -1.1, 1.1);
        g.stroke();
      }

      // Luminous champagne-coral koi crown mark & delicate golden whiskers
      g.fillStyle = 'rgba(251, 113, 133, 0.85)';
      g.beginPath(); g.ellipse(10.5, -2.2, safeR(3.6), safeR(2.2), -0.1, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fef08a';
      g.lineWidth = 1.0;
      g.beginPath();
      g.moveTo(20, 1.5); g.quadraticCurveTo(25, 5.5 + sway * 0.2, 22, 9.5);
      g.moveTo(20, -1.5); g.quadraticCurveTo(26, -5 - sway * 0.2, 23, -8.5);
      g.stroke();

      // Crystal koi eye
      g.fillStyle = '#0f172a';
      g.beginPath(); g.arc(15.2, -1.6, safeR(1.95), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(15.8, -2.3, safeR(0.8), 0, Math.PI * 2); g.fill();

    } else if (stage === 2) {
      // ================================================================
      // Lv.3 极光幻彩星蝶 (~31px) — Exquisite Double-Paired Stained-Glass Morpho Wings,
      // Intricate Golden Filigree Veins, Cyan->Amethyst->Rose Gradients & Diamond Stardust!
      // ================================================================
      const auraR = safeR(46 * glow);
      const hg = g.createRadialGradient(0, 0, 3, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(255, 248, 255, 0.92)');
      hg.addColorStop(0.38, 'rgba(168, 85, 247, 0.42)');
      hg.addColorStop(0.7, 'rgba(56, 189, 248, 0.26)');
      hg.addColorStop(1, 'rgba(244, 114, 182, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      const wingFold = 0.56 + 0.48 * Math.abs(Math.cos(tSec * 4.8)) + flap * 0.3;

      g.save();
      g.scale(1, wingFold);

      // 1. Far-side translucent depth wing silhouette (gives 3D double-paired morpho grace!)
      g.save();
      g.translate(4, -3);
      g.scale(0.88, 0.9);
      const backWG = g.createLinearGradient(-34, -32, 6, 4);
      backWG.addColorStop(0, 'rgba(103, 232, 249, 0.52)');
      backWG.addColorStop(0.5, 'rgba(192, 132, 252, 0.48)');
      backWG.addColorStop(1, 'rgba(244, 114, 182, 0.35)');
      g.fillStyle = backWG;
      g.beginPath();
      g.moveTo(2, 0);
      g.bezierCurveTo(10, -24, -14, -40, -34, -24);
      g.bezierCurveTo(-38, -12, -20, 4, -2, 2);
      g.closePath();
      g.fill();
      g.restore();

      // 2. Lower Scalloped Swallowtail Hindwing (Amethyst -> Cyan -> Rose Stained-Glass!)
      const hwg = g.createLinearGradient(-30, 32, 4, 2);
      hwg.addColorStop(0, 'rgba(244, 114, 182, 0.88)');
      hwg.addColorStop(0.45, 'rgba(168, 85, 247, 0.86)');
      hwg.addColorStop(0.82, 'rgba(56, 189, 248, 0.84)');
      hwg.addColorStop(1, 'rgba(224, 242, 254, 0.92)');
      g.fillStyle = hwg;
      g.strokeStyle = '#fef08a';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-2, 2);
      g.bezierCurveTo(-18, 8, -32, 20, -24, 32);
      g.lineTo(-27, 38); // delicate swallowtail point!
      g.quadraticCurveTo(-16, 33, -10, 30);
      g.bezierCurveTo(-2, 28, 5, 16, 2, 3);
      g.closePath();
      g.fill();
      g.stroke();

      // Hindwing intricate golden filigree veins + pearl crystal eye-spot
      g.strokeStyle = 'rgba(254, 240, 138, 0.82)';
      g.lineWidth = 0.85;
      g.beginPath();
      g.moveTo(-2, 4); g.quadraticCurveTo(-14, 14, -23, 30);
      g.moveTo(-1, 4); g.quadraticCurveTo(-8, 16, -12, 28);
      g.moveTo(-3, 4); g.quadraticCurveTo(-16, 11, -24, 19);
      g.stroke();
      g.fillStyle = 'rgba(165, 243, 252, 0.92)';
      g.beginPath(); g.ellipse(-14, 19, safeR(4.6), safeR(3.0), -0.45, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fffef4';
      g.beginPath(); g.arc(-14, 19, safeR(1.6), 0, Math.PI * 2); g.fill();

      // 3. GRAND Sculpted Stained-Glass Morpho Forewing (Luminous Cyan -> Amethyst -> Rose -> Gold!)
      const fwg = g.createLinearGradient(-38, -38, 8, 4);
      fwg.addColorStop(0, 'rgba(244, 114, 182, 0.94)');
      fwg.addColorStop(0.32, 'rgba(168, 85, 247, 0.9)');
      fwg.addColorStop(0.68, 'rgba(56, 189, 248, 0.9)');
      fwg.addColorStop(1, 'rgba(254, 249, 195, 0.96)');
      g.fillStyle = fwg;
      g.strokeStyle = '#fff9db';
      g.lineWidth = 1.9;
      g.beginPath();
      g.moveTo(3, -1);
      g.bezierCurveTo(13, -24, -14, -46, -36, -28);
      g.bezierCurveTo(-43, -15, -24, 4, -2, 3);
      g.closePath();
      g.fill();
      g.stroke();

      // Translucent stained-glass iridescent sheen window inside forewing
      const sheenG = g.createRadialGradient(-16, -20, 2, -16, -20, safeR(20));
      sheenG.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
      sheenG.addColorStop(0.55, 'rgba(103, 232, 249, 0.22)');
      sheenG.addColorStop(1, 'rgba(244, 114, 182, 0)');
      g.fillStyle = sheenG;
      g.beginPath(); g.arc(-16, -20, safeR(20), 0, Math.PI * 2); g.fill();

      // Intricate Golden Filigree Venation + Stained-Glass Cell Arcs!
      g.strokeStyle = 'rgba(254, 240, 138, 0.88)';
      g.lineWidth = 1.05;
      g.beginPath();
      g.moveTo(1, -1); g.quadraticCurveTo(-12, -18, -32, -26);
      g.moveTo(1, -1); g.quadraticCurveTo(-6, -22, -18, -35);
      g.moveTo(0, 0); g.quadraticCurveTo(-15, -10, -34, -14);
      g.moveTo(-1, 1); g.quadraticCurveTo(-14, -2, -26, -2);
      // Delicate arched filigree cross-bars
      g.moveTo(-10, -24); g.quadraticCurveTo(-18, -22, -22, -13);
      g.moveTo(-16, -30); g.quadraticCurveTo(-24, -24, -28, -14);
      g.stroke();

      // Luminous Pearl & Diamond Margin Jewels along wing tip
      drawStarSparkle(g, -26, -24, 4.5, '#fffef4', 0.96, 0.4);
      drawStarSparkle(g, -15, -28, 3.4, '#fef08a', 0.92, 0);
      drawStarSparkle(g, -29, -12, 3.2, '#a5f3fc', 0.9, 0.2);
      g.restore();

      // Slender Opalescent Butterfly Body + Delicate Curled Glowing Antennae!
      const bdG = g.createLinearGradient(-10, 0, 15, 0);
      bdG.addColorStop(0, '#c084fc');
      bdG.addColorStop(0.55, '#fffef6');
      bdG.addColorStop(1, '#fef08a');
      g.fillStyle = bdG;
      g.beginPath(); g.ellipse(3, 0, safeR(12), safeR(3.3), -0.05, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fffef4';
      g.beginPath(); g.arc(13, -1, safeR(3.2), 0, Math.PI * 2); g.fill();

      // Delicate curled glowing antennae with star-dew tips
      const ac = Math.sin(tSec * 5.2) * 1.6;
      g.strokeStyle = '#fef08a';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(15, -2.5); g.bezierCurveTo(22, -13, 28, -14 + ac, 25, -8 + ac);
      g.moveTo(15, -1); g.bezierCurveTo(23, -7, 30, -5 - ac, 28, -1 - ac);
      g.stroke();
      drawStarSparkle(g, 25, -8 + ac, 2.8, '#fffef4', 0.92, tSec);
      drawStarSparkle(g, 28, -1 - ac, 2.5, '#67e8f9', 0.9, -tSec);

    } else if (stage === 3) {
      // ================================================================
      // Lv.4 星穹玉鹿 · 天羽白驹 (~40px) — Ethereal Porcelain-White & Aurora-Cyan
      // Sky Spirit, Crystalline Golden Antlers Blossoming with Cherry/Star Buds,
      // Layered Multi-Feathered Radiant Wings & Flowing Iridescent Aurora Silk Mane!
      // ================================================================
      const auraR = safeR(56 * glow);
      const hg = g.createRadialGradient(0, -2, 4, 0, -2, auraR);
      hg.addColorStop(0, 'rgba(255, 254, 248, 0.95)');
      hg.addColorStop(0.38, 'rgba(165, 243, 252, 0.45)');
      hg.addColorStop(0.7, 'rgba(254, 240, 138, 0.24)');
      hg.addColorStop(1, 'rgba(168, 85, 247, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, -2, auraR, 0, Math.PI * 2); g.fill();

      // 1. Flowing Iridescent Aurora Silk Mane (3 overlapping gossamer silk ribbons!)
      const maneSpecs = [
        { c0: '#5eead4', c1: 'rgba(94, 234, 212, 0.08)', y0: -17, y1: -8, amp: 4.5, w: 4.2, ph: 0 },
        { c0: '#c084fc', c1: 'rgba(192, 132, 252, 0.08)', y0: -14, y1: -2, amp: 5.2, w: 3.2, ph: 1.4 },
        { c0: '#fda4af', c1: 'rgba(254, 240, 138, 0.1)', y0: -11, y1: 4, amp: 4.0, w: 2.4, ph: 2.6 },
      ];
      maneSpecs.forEach(ms => {
        const mg = g.createLinearGradient(16, ms.y0, -26, ms.y1);
        mg.addColorStop(0, ms.c0);
        mg.addColorStop(1, ms.c1);
        g.strokeStyle = mg;
        g.lineWidth = ms.w;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(16, ms.y0);
        g.bezierCurveTo(
          4, ms.y0 + Math.sin(tSec * 6 + ms.ph) * ms.amp,
          -10, ms.y1 - Math.cos(tSec * 5.2 + ms.ph) * ms.amp,
          -26, ms.y1 + Math.sin(tSec * 4.8 + ms.ph) * 3.5
        );
        g.stroke();
      });

      // 2. Layered Multi-Feathered Radiant Wings Beating Gracefully!
      const wSpr = 1.18 + flap * 0.32;
      // Far aurora-cyan feather wing
      g.save();
      g.rotate(-0.18 - beat * 0.32);
      const backWingG = g.createLinearGradient(-46, -34, 2, 0);
      backWingG.addColorStop(0, 'rgba(103, 232, 249, 0.85)');
      backWingG.addColorStop(0.55, 'rgba(196, 181, 253, 0.65)');
      backWingG.addColorStop(1, 'rgba(255, 255, 255, 0.88)');
      g.fillStyle = backWingG;
      g.beginPath();
      g.moveTo(0, -3);
      g.quadraticCurveTo(-20 * wSpr, -42, -46 * wSpr, -24);
      g.quadraticCurveTo(-28 * wSpr, -12, -38 * wSpr, -9);
      g.quadraticCurveTo(-18 * wSpr, -2, 0, 2);
      g.closePath();
      g.fill();
      g.restore();

      // Near grand layered porcelain-white & champagne-gold multi-feathered wing!
      g.save();
      g.rotate(-0.08 - beat * 0.44);
      // 5 distinct sculpted primary flight plumes fanning out
      for (let f = 0; f < 5; f++) {
        const fAng = -0.58 + f * 0.17;
        const fLen = (48 - f * 4.2) * wSpr;
        g.save();
        g.rotate(fAng);
        const fGrad = g.createLinearGradient(0, 0, -fLen, 0);
        fGrad.addColorStop(0, '#fffef9');
        fGrad.addColorStop(0.55, f % 2 === 0 ? '#fef9c3' : '#e0f2fe');
        fGrad.addColorStop(1, f % 2 === 0 ? '#fde047' : '#67e8f9');
        g.fillStyle = fGrad;
        g.strokeStyle = 'rgba(245, 158, 11, 0.55)';
        g.lineWidth = 0.85;
        g.beginPath();
        g.moveTo(-2, 0);
        g.quadraticCurveTo(-fLen * 0.52, -7.2, -fLen, -1.2);
        g.quadraticCurveTo(-fLen * 0.55, 5.2, -2, 2.2);
        g.closePath();
        g.fill();
        g.stroke();
        // Fine golden feather shaft filigree
        g.strokeStyle = 'rgba(254, 240, 138, 0.82)';
        g.lineWidth = 0.65;
        g.beginPath(); g.moveTo(-3, 0.4); g.lineTo(-fLen * 0.88, -0.5); g.stroke();
        g.restore();
      }
      // Upper gilded pearl covert feathers
      g.fillStyle = 'rgba(255, 253, 240, 0.94)';
      g.strokeStyle = '#fde047';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(0, -2);
      g.quadraticCurveTo(-16 * wSpr, -22, -28 * wSpr, -12);
      g.quadraticCurveTo(-14 * wSpr, 2, -2, 4);
      g.closePath();
      g.fill(); g.stroke();
      g.restore();

      // 3. Ethereal Glowing Porcelain-White & Aurora-Cyan Sky Spirit Body
      const bodyG = g.createLinearGradient(-20, 8, 28, -18);
      bodyG.addColorStop(0, '#bae6fd');
      bodyG.addColorStop(0.42, '#f0f9ff');
      bodyG.addColorStop(0.8, '#ffffff');
      bodyG.addColorStop(1, '#fef9c3');
      g.fillStyle = bodyG;
      g.strokeStyle = 'rgba(103, 232, 249, 0.82)';
      g.lineWidth = 1.25;
      g.beginPath();
      g.moveTo(-20, 4);
      g.bezierCurveTo(-10, -7, 4, -7, 11, -5);
      g.bezierCurveTo(16, -13, 19, -19, 23, -20);
      g.lineTo(33, -14.5);
      g.lineTo(31, -10.5);
      g.quadraticCurveTo(23, -8.5, 17, 3);
      g.bezierCurveTo(6, 11.5, -10, 11.5, -20, 8);
      g.closePath();
      g.fill();
      g.stroke();

      // Graceful prancing porcelain legs with luminous golden stardust hooves!
      const stride = Math.sin(tSec * 5.5) * 5.2;
      g.strokeStyle = '#fffef8';
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(11, 5); g.quadraticCurveTo(16, 11, 20 + stride, 17);
      g.moveTo(7, 6); g.quadraticCurveTo(11, 13, 13 - stride * 0.6, 18);
      g.moveTo(-12, 6); g.quadraticCurveTo(-16, 12, -21 - stride, 17);
      g.stroke();
      g.fillStyle = '#fde047';
      g.beginPath(); g.arc(20 + stride, 17.5, safeR(1.8), 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(-21 - stride, 17.5, safeR(1.8), 0, Math.PI * 2); g.fill();

      // 4. Branching Crystalline Golden Antlers Blossoming with Luminous Cherry/Star Buds!
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.1;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(21, -19); g.quadraticCurveTo(18, -29, 23, -38);
      g.moveTo(19.5, -27); g.lineTo(12, -32);
      g.moveTo(23.5, -18.5); g.quadraticCurveTo(29, -29, 37, -36);
      g.moveTo(28, -26); g.lineTo(35.5, -24.5);
      g.moveTo(31, -31); g.lineTo(29, -39);
      g.stroke();
      // Tiny luminous cherry-pink & pearl star blossoms perched on the antler tips!
      const buds = [
        { bx: 23, by: -38.5, col: '#fda4af' },
        { bx: 12, by: -32.2, col: '#fffef4' },
        { bx: 37, by: -36.2, col: '#fda4af' },
        { bx: 35.8, by: -24.5, col: '#fef08a' },
        { bx: 29, by: -39.2, col: '#f9a8d4' },
      ];
      buds.forEach((b, bi) => {
        const bg = g.createRadialGradient(b.bx, b.by, 0.5, b.bx, b.by, safeR(6.2));
        bg.addColorStop(0, '#ffffff');
        bg.addColorStop(0.5, b.col);
        bg.addColorStop(1, 'rgba(253, 164, 175, 0)');
        g.fillStyle = bg;
        g.beginPath(); g.arc(b.bx, b.by, safeR(6.2), 0, Math.PI * 2); g.fill();
        drawStarSparkle(g, b.bx, b.by, 3.6, '#fffef4', 0.95, tSec * 1.2 + bi);
      });

      // Serene glowing aurora-sapphire eye
      g.fillStyle = '#38bdf8';
      g.beginPath(); g.arc(25.2, -14.8, safeR(1.8), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(25.7, -15.3, safeR(0.75), 0, Math.PI * 2); g.fill();

    } else if (stage === 4) {
      // ================================================================
      // Lv.5 苍穹星河应龙 — Noble Eastern Celestial Dragon Head, Translucent
      // Jade-Gold Silk Mane, Crystalline Antlers & Long Flowing Golden Whiskers!
      // ================================================================
      const auraR = safeR(56 * glow);
      const hg = g.createRadialGradient(4, 0, 4, 4, 0, auraR);
      hg.addColorStop(0, 'rgba(255, 253, 232, 0.95)');
      hg.addColorStop(0.4, 'rgba(94, 234, 212, 0.42)');
      hg.addColorStop(0.72, 'rgba(253, 224, 71, 0.25)');
      hg.addColorStop(1, 'rgba(45, 212, 191, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(4, 0, auraR, 0, Math.PI * 2); g.fill();

      // Flowing Translucent Jade-Gold Silk Mane fanning like celestial clouds!
      for (let m = 0; m < 6; m++) {
        const a = -2.0 + m * 0.44;
        const mLen = 25 + (m % 2) * 7;
        const mWave = Math.sin(tSec * 5.8 + m) * 0.14;
        g.save();
        g.rotate(a + mWave);
        const mg = g.createLinearGradient(0, 0, mLen, 0);
        mg.addColorStop(0, m % 2 === 0 ? 'rgba(254, 240, 138, 0.9)' : 'rgba(94, 234, 212, 0.85)');
        mg.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
        g.fillStyle = mg;
        g.beginPath();
        g.moveTo(-2, 0);
        g.quadraticCurveTo(mLen * 0.5, -5.5, mLen, 0);
        g.quadraticCurveTo(mLen * 0.5, 5.5, -2, 0);
        g.closePath();
        g.fill();
        g.restore();
      }

      // Majestic Sculpted Jade-Gold Celestial Dragon Head
      const dg = g.createLinearGradient(-10, -11, 31, 10);
      dg.addColorStop(0, '#5eead4');
      dg.addColorStop(0.45, '#fef3c7');
      dg.addColorStop(0.82, '#fde047');
      dg.addColorStop(1, '#fffef8');
      g.fillStyle = dg;
      g.strokeStyle = '#d97706';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(-8, -9.5);
      g.quadraticCurveTo(5, -14.5, 16, -11.5);
      g.lineTo(31, -4.5);
      g.quadraticCurveTo(32, 1.5, 27, 4.5);
      g.lineTo(14, 8.8);
      g.quadraticCurveTo(1, 11, -8, 8.5);
      g.closePath();
      g.fill();
      g.stroke();
      // Pearlescent brow ridge filigree
      g.strokeStyle = '#fffef4';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(4, -10.5); g.quadraticCurveTo(16, -11, 27, -4.5);
      g.stroke();

      // Sweeping Crystalline Jade-Gold Dragon Antlers with Starlight Tips!
      g.strokeStyle = '#fffbeb';
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(4, -11.5); g.quadraticCurveTo(-8, -28, -23, -24);
      g.moveTo(-4, -21); g.lineTo(-10, -32);
      g.moveTo(11, -11.5); g.quadraticCurveTo(2, -26, -10, -30);
      g.stroke();
      drawStarSparkle(g, -23, -24, 4.2, '#67e8f9', 0.95, tSec);
      drawStarSparkle(g, -10, -32, 3.8, '#fef08a', 0.95, -tSec);

      // Long Graceful Undulating Golden Silk Whiskers!
      const wh = Math.sin(tSec * 6.5) * 6;
      g.strokeStyle = '#fef08a';
      g.lineWidth = 1.65;
      g.beginPath();
      g.moveTo(28, -2); g.bezierCurveTo(39, -11 + wh, 20, -23 - wh, 3, -18 + wh * 0.7);
      g.moveTo(27, 3); g.bezierCurveTo(38, 12 - wh, 19, 23 + wh, 1, 18 - wh * 0.7);
      g.stroke();

      // Luminous jade-turquoise dragon eye with golden rim
      g.fillStyle = '#06b6d4';
      g.beginPath(); g.ellipse(15.5, -4, safeR(3.6), safeR(2.4), -0.15, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(16.6, -4.4, safeR(1.2), 0, Math.PI * 2); g.fill();

    } else {
      // ================================================================
      // Lv.6 鎏金六翼光使 · 星冠蓝猫御光者 — ULTIMATE SHOWSTOPPER!
      // Slow-Rotating Golden Sacred-Geometry Filigree Halo,
      // 6-Layered Iridescent Stained-Glass & Feathered Seraphic Wings,
      // Cascading Rainbow Stardust Ribbon Veil & Plush Crowned Blue Cat!
      // ================================================================
      const auraR = safeR(76 * glow);
      const hg = g.createRadialGradient(0, 0, 6, 0, 0, auraR);
      hg.addColorStop(0, 'rgba(255, 254, 245, 0.96)');
      hg.addColorStop(0.32, 'rgba(254, 240, 138, 0.54)');
      hg.addColorStop(0.62, 'rgba(103, 232, 249, 0.28)');
      hg.addColorStop(0.84, 'rgba(244, 114, 182, 0.14)');
      hg.addColorStop(1, 'rgba(192, 132, 252, 0)');
      g.fillStyle = hg;
      g.beginPath(); g.arc(0, 0, auraR, 0, Math.PI * 2); g.fill();

      // 1. Slow-Rotating Golden Sacred-Geometry Filigree Halo behind Crown!
      g.save();
      g.rotate(tSec * 0.42);
      // Outer delicate etched filigree circle
      g.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, 0, safeR(43), 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(103, 232, 249, 0.55)';
      g.lineWidth = 0.95;
      g.beginPath(); g.arc(0, 0, safeR(38.5), 0, Math.PI * 2); g.stroke();
      // 12-point sacred-geometry twin overlapping hexagrams!
      [0, Math.PI / 6].forEach((off, hi) => {
        g.strokeStyle = hi === 0 ? 'rgba(253, 224, 71, 0.72)' : 'rgba(244, 114, 182, 0.52)';
        g.lineWidth = 1.05;
        g.beginPath();
        for (let k = 0; k <= 6; k++) {
          const a = off + (k / 6) * Math.PI * 2;
          const rx = Math.cos(a) * 38;
          const ry = Math.sin(a) * 38;
          if (k === 0) g.moveTo(rx, ry);
          else g.lineTo(rx, ry);
        }
        g.stroke();
      });
      // 12 subtle radial sun-filigree ticks & 6 glowing pearl stars on rim
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        g.strokeStyle = 'rgba(255, 252, 230, 0.65)';
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(Math.cos(a) * 39, Math.sin(a) * 39);
        g.lineTo(Math.cos(a) * 45.5, Math.sin(a) * 45.5);
        g.stroke();
        if (k % 2 === 0) {
          drawStarSparkle(g, Math.cos(a) * 43, Math.sin(a) * 43, 3.8, k % 4 === 0 ? '#fffef4' : '#67e8f9', 0.92, a);
        }
      }
      g.restore();

      // 2. Cascading Rainbow Stardust Ribbon Veil billowing gracefully behind!
      const veilBands = [
        { c0: 'rgba(254, 240, 138, 0.72)', c1: 'rgba(254, 240, 138, 0.04)', yOff: -8, ph: 0 },
        { c0: 'rgba(103, 232, 249, 0.68)', c1: 'rgba(103, 232, 249, 0.04)', yOff: 2, ph: 1.3 },
        { c0: 'rgba(244, 114, 182, 0.62)', c1: 'rgba(192, 132, 252, 0.04)', yOff: 12, ph: 2.5 },
      ];
      veilBands.forEach(vb => {
        const vg = g.createLinearGradient(-4, vb.yOff, -62, vb.yOff + 10);
        vg.addColorStop(0, vb.c0);
        vg.addColorStop(1, vb.c1);
        g.strokeStyle = vg;
        g.lineWidth = 6.5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-4, vb.yOff);
        g.bezierCurveTo(
          -22, vb.yOff + Math.sin(tSec * 4.5 + vb.ph) * 7,
          -40, vb.yOff - Math.cos(tSec * 4.0 + vb.ph) * 8,
          -62, vb.yOff + 6 + Math.sin(tSec * 3.8 + vb.ph) * 6
        );
        g.stroke();
      });

      // 3. SIX-LAYERED SYMMETRICAL IRIDESCENT STAINED-GLASS & FEATHERED SERAPHIC WINGS!
      // Draw subtle far-side symmetrical wing tips + grand near 3-tier feathered stained-glass wings!
      const wSpr = 1.2 + flap * 0.28;
      const wingTiers = [
        // Upper Grand Champagne-Gold & Pearl Feathered Seraphic Wing
        { ang: -0.68 - beat * 0.42, len: 64 * wSpr, w: 19, c0: '#fffef6', c1: '#fef08a', c2: 'rgba(251, 191, 36, 0.85)', edge: '#fffbeb', vein: 'rgba(255, 254, 240, 0.9)' },
        // Mid Iridescent Cyan -> Amethyst Stained-Glass Feathered Wing
        { ang: -0.16 - beat * 0.28, len: 59 * wSpr, w: 16, c0: '#ecfeff', c1: '#67e8f9', c2: 'rgba(168, 85, 247, 0.82)', edge: '#fef08a', vein: 'rgba(254, 240, 138, 0.88)' },
        // Lower Blossom-Rose -> Champagne Gossamer Seraphic Wing
        { ang: 0.36 + beat * 0.24, len: 52 * wSpr, w: 14, c0: '#fff1f2', c1: '#f9a8d4', c2: 'rgba(244, 114, 182, 0.78)', edge: '#fff9db', vein: 'rgba(255, 250, 235, 0.86)' },
      ];

      // Symmetrical Far-Side Upper/Mid/Lower Wing Hints (depth pair => full 6-wing silhouette!)
      wingTiers.forEach((wt, idx) => {
        g.save();
        g.translate(6, -3);
        g.rotate(wt.ang * 0.85 - 0.14);
        g.globalAlpha = 0.46;
        const fg = g.createLinearGradient(0, 0, -wt.len * 0.76, 0);
        fg.addColorStop(0, wt.c0);
        fg.addColorStop(0.55, wt.c1);
        fg.addColorStop(1, wt.c2);
        g.fillStyle = fg;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(-wt.len * 0.42, -wt.w * 0.78, -wt.len * 0.76, -wt.w * 0.18);
        g.quadraticCurveTo(-wt.len * 0.38, wt.w * 0.42, 0, 2);
        g.closePath();
        g.fill();
        g.restore();

        // Grand Near Stained-Glass & Feathered Wing with Golden Filigree Veins!
        g.save();
        g.rotate(wt.ang);
        const ng = g.createLinearGradient(0, 0, -wt.len, 0);
        ng.addColorStop(0, wt.c0);
        ng.addColorStop(0.45, wt.c1);
        ng.addColorStop(1, wt.c2);
        g.fillStyle = ng;
        g.strokeStyle = wt.edge;
        g.lineWidth = 1.4;
        // Scalloped feathered wing contour
        g.beginPath();
        g.moveTo(-1, 0);
        g.bezierCurveTo(-wt.len * 0.35, -wt.w * 1.15, -wt.len * 0.75, -wt.w * 0.92, -wt.len, -wt.w * 0.22);
        g.quadraticCurveTo(-wt.len * 0.78, wt.w * 0.12, -wt.len * 0.86, wt.w * 0.28);
        g.quadraticCurveTo(-wt.len * 0.58, wt.w * 0.45, -wt.len * 0.64, wt.w * 0.52);
        g.quadraticCurveTo(-wt.len * 0.34, wt.w * 0.62, -1, 3.2);
        g.closePath();
        g.fill();
        g.stroke();

        // Fine Golden Filigree Feather Veins & Stained-Glass Ribs!
        g.strokeStyle = wt.vein;
        g.lineWidth = 0.85;
        g.beginPath();
        g.moveTo(-2, 0.5); g.quadraticCurveTo(-wt.len * 0.5, -wt.w * 0.42, -wt.len * 0.92, -wt.w * 0.18);
        g.moveTo(-2, 1.2); g.quadraticCurveTo(-wt.len * 0.45, -wt.w * 0.08, -wt.len * 0.78, wt.w * 0.22);
        g.moveTo(-2, 2.0); g.quadraticCurveTo(-wt.len * 0.32, wt.w * 0.24, -wt.len * 0.58, wt.w * 0.42);
        g.stroke();

        // Tiny glowing diamond gem on wingtip
        drawStarSparkle(g, -wt.len * 0.94, -wt.w * 0.2, 3.2, '#fffef4', 0.9, tSec + idx);
        g.restore();
      });

      // Harmonic Floating Light-Petals dancing gently around the Seraph!
      for (let p = 0; p < 5; p++) {
        const pa = tSec * 1.8 + p * ((Math.PI * 2) / 5);
        const px = Math.cos(pa) * (32 + (p % 2) * 8);
        const py = Math.sin(pa) * 24;
        const pCols = ['#fef08a', '#a5f3fc', '#fbcfe8', '#fffef4', '#c4b5fd'];
        drawLightPetal(g, px, py, 4.2, 2.0, pa + 0.6, pCols[p], 0.82);
      }

      // 4. Radiant Draped Celestial Seraphic Mantle & Sovereign Star-Crown!
      const mantleG = g.createLinearGradient(-22, -10, 18, 12);
      mantleG.addColorStop(0, 'rgba(255, 254, 248, 0.95)');
      mantleG.addColorStop(0.5, '#fef08a');
      mantleG.addColorStop(1, '#f59e0b');
      g.fillStyle = mantleG;
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(15, -3.5);
      g.quadraticCurveTo(-2, -11, -20, -10);
      g.quadraticCurveTo(-30, 3, -24, 15);
      g.quadraticCurveTo(-4, 14, 13, 10.5);
      g.closePath();
      g.fill();
      g.stroke();
      // Gold filigree cloak trim
      g.strokeStyle = 'rgba(255, 252, 224, 0.9)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(-22, 12); g.quadraticCurveTo(-4, 10, 12, 7.5);
      g.stroke();

      // Luminous Seraphic Head & Sovereign Halo Crown
      const hdG = g.createRadialGradient(16, -6, 1, 15, -5, safeR(9));
      hdG.addColorStop(0, '#ffffff');
      hdG.addColorStop(0.6, '#fef9c3');
      hdG.addColorStop(1, '#fbbf24');
      g.fillStyle = hdG;
      g.beginPath(); g.arc(15, -5, safeR(8.2), 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fef08a';
      g.lineWidth = 1.9;
      g.beginPath(); g.ellipse(15, -16.5, safeR(10.5), safeR(3.2), -0.08, 0, Math.PI * 2); g.stroke();
      drawStarSparkle(g, 15, -19.5, 4.5, '#fffef4', 0.96, tSec * 0.8);

      // 5. EXQUISITE PLUSH BRITISH SHORTHAIR BLUE CAT with Star Crown & Aurora Scarf gliding right beside you!
      drawBlueCatSidekick(g, 20 + Math.cos(tSec * 2.1) * 4, -38 + Math.sin(tSec * 2.5) * 3.5, 0.96, tSec);
    }

    // Radiant White-Gold Core Bloom Flash during Starlight Absorption (220ms!)
    if (eatFlash > 0.01) {
      const fR = safeR((28 + stage * 6.5) * (1 + (1 - eatFlash) * 0.45));
      const fg = g.createRadialGradient(0, 0, 1, 0, 0, fR);
      fg.addColorStop(0, `rgba(255, 255, 255, ${(0.92 * eatFlash).toFixed(2)})`);
      fg.addColorStop(0.4, eatRare > 0.85
        ? `rgba(253, 224, 71, ${(0.72 * eatFlash).toFixed(2)})`
        : `rgba(165, 243, 252, ${(0.58 * eatFlash).toFixed(2)})`);
      fg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      g.fillStyle = fg;
      g.beginPath(); g.arc(0, 0, fR, 0, Math.PI * 2); g.fill();
      drawStarSparkle(g, 0, 0, (16 + stage * 2.5) * eatFlash, '#ffffff', eatFlash * 0.95, tSec * 3.5);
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
  // 14. COLLECTIBLE STARLIGHTS (MAGNETIC LIGHT-STREAMS) + MILESTONE HALOS
  //     + ADVANCE COUNTDOWN PREVIEW BANNER + EXQUISITE HERO TRAILS
  // =========================================================================

  function drawStarlightOrbs(dt, waterY) {
    const form = getCurrentForm();
    const collectR = 32 + evoStage * 4.5;
    const autoMagR = 88 + evoStage * 12 + Math.min(totalOrbsEaten * 1.4, 34);

    // Rhythmic inviting arc spawner (~1.4-1.6 starlights/sec -> ~120-150 starlight/sec!)
    if (mode === 'gliding' || mode === 'cover') {
      orbWaveTimer -= dt;
      if ((orbWaveTimer <= 0 && starOrbs.length < 14) || starOrbs.length < 5) {
        spawnStarlightArc(W + 28 + Math.random() * 44);
        orbWaveTimer = 2.15 + Math.random() * 0.35;
      }
      if (comboResetTimer > 0) {
        comboResetTimer -= dt;
        if (comboResetTimer <= 0) chimeCombo = 0;
      }
    }

    for (let i = starOrbs.length - 1; i >= 0; i--) {
      const o = starOrbs[i];
      let beingPulled = false;

      if (mode === 'gliding' || mode === 'cover') {
        const dx = player.x - o.x;
        const dy = player.y - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (mode === 'gliding' && (o.mag || dist < autoMagR)) {
          beingPulled = true;
          o.mag = true;
          o.magT = Math.min(1, (o.magT || 0) + dt * 5.2);
          // Smoothly whip orb along a gentle curved magnetic spiral right into creature's core!
          const pullSpd = 275 + o.magT * 310;
          const curveBias = (1 - o.magT) * Math.sin(o.ph) * 0.38;
          const nx = dx / dist;
          const ny = dy / dist;
          o.x += (nx - ny * curveBias) * pullSpd * dt;
          o.y += (ny + nx * curveBias) * pullSpd * dt;
        } else {
          o.x += o.vx * dt;
          o.y += Math.sin(time * 2.4 + o.ph) * 16 * dt;
        }

        if (o.x < -36) {
          starOrbs.splice(i, 1);
          continue;
        }

        if (mode === 'gliding' && dist < collectR) {
          const sx = o.x;
          const sy = o.y;
          const val = o.value || STARLIGHT_REGULAR;
          const isRare = !!o.rare;
          starOrbs.splice(i, 1);
          grantStarlight(val, sx, sy, isRare);
          continue;
        }
      }

      // ---- CURVED MAGNETIC LIGHT-STREAM RIBBON when within attraction radius! ----
      if (beingPulled) {
        const dx = player.x - o.x;
        const dy = player.y - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        const mx = (o.x + player.x) * 0.5;
        const my = (o.y + player.y) * 0.5;
        const bend = clamp(dist * 0.24, 10, 44) * (Math.sin(o.ph) >= 0 ? 1 : -1);
        const cpx = mx - (dy / dist) * bend;
        const cpy = my + (dx / dist) * bend;

        ctx.save();
        ctx.lineCap = 'round';
        // Soft luminous outer golden-cyan arc
        const ribG = ctx.createLinearGradient(o.x, o.y, player.x, player.y);
        if (o.rare) {
          ribG.addColorStop(0, 'rgba(253, 224, 71, 0.92)');
          ribG.addColorStop(0.55, 'rgba(251, 191, 36, 0.72)');
          ribG.addColorStop(1, 'rgba(255, 254, 240, 0.95)');
        } else {
          ribG.addColorStop(0, 'rgba(103, 232, 249, 0.88)');
          ribG.addColorStop(0.55, 'rgba(254, 240, 138, 0.76)');
          ribG.addColorStop(1, 'rgba(255, 254, 245, 0.95)');
        }
        ctx.strokeStyle = ribG;
        ctx.lineWidth = o.rare ? 5.8 : 4.4;
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.quadraticCurveTo(cpx, cpy, player.x, player.y);
        ctx.stroke();

        // Crisp bright inner silk core filament
        ctx.strokeStyle = 'rgba(255, 254, 244, 0.92)';
        ctx.lineWidth = o.rare ? 2.1 : 1.5;
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.quadraticCurveTo(cpx, cpy, player.x, player.y);
        ctx.stroke();

        // 2 energy beads racing smoothly along the magnetic curve toward the creature!
        for (let b = 0; b < 2; b++) {
          const u = (time * 3.8 + o.ph + b * 0.5) % 1;
          const iu = 1 - u;
          const bx = iu * iu * o.x + 2 * iu * u * cpx + u * u * player.x;
          const by = iu * iu * o.y + 2 * iu * u * cpy + u * u * player.y;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(bx, by, safeR(o.rare ? 2.9 : 2.2), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // ---- Render Starlight Orb: Rare Golden (+200 ⭐) vs Regular Pearlescent (+100 ✨) ----
      const pulse = Math.sin(time * 5.2 + o.ph) * 2.0;
      if (o.rare) {
        const gr = safeR(19 + (beingPulled ? 6 : 0) + pulse);
        const og = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, gr);
        og.addColorStop(0, 'rgba(255, 254, 238, 1)');
        og.addColorStop(0.42, 'rgba(253, 224, 71, 0.8)');
        og.addColorStop(0.75, 'rgba(245, 158, 11, 0.34)');
        og.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.arc(o.x, o.y, gr, 0, Math.PI * 2); ctx.fill();

        // Rotating delicate golden ring around rare starlight
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.82)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(o.x, o.y, safeR(11), safeR(5.5), time * 2.2 + o.ph, 0, Math.PI * 2);
        ctx.stroke();

        // 8-point radiant golden star gem
        drawStarSparkle(ctx, o.x, o.y, 9.2, '#fffef4', 0.98, time * 1.1 + o.ph);
        drawStarSparkle(ctx, o.x, o.y, 6.2, '#fde047', 0.95, time * 1.1 + o.ph + Math.PI / 4);
      } else {
        const gr = safeR(14 + (beingPulled ? 5 : 0) + pulse * 0.8);
        const og = ctx.createRadialGradient(o.x, o.y, 0.8, o.x, o.y, gr);
        og.addColorStop(0, 'rgba(255, 254, 242, 0.98)');
        og.addColorStop(0.45, 'rgba(103, 232, 249, 0.62)');
        og.addColorStop(0.8, 'rgba(254, 240, 138, 0.22)');
        og.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.arc(o.x, o.y, gr, 0, Math.PI * 2); ctx.fill();

        drawStarSparkle(ctx, o.x, o.y, 6.4, '#fffef4', 0.98, Math.sin(time * 2 + o.ph) * 0.2);
      }
    }
  }

  // ---- Orb 1: WARM GOLD City Upgrade Halo (🏙️ 城市升级光环 — milestone-driven!) ----
  function drawCityMemoryOrb(dt, waterY) {
    const cst = getCurrentCityState();
    if (!cityOrb.active || cst.tier >= 6 || mode === 'boss' || mode === 'evolving') return;

    cityOrb.x = lerp(cityOrb.x, cityOrb.targetX + Math.sin(time * 0.8) * 14, Math.min(1, dt * 2.6));
    cityOrb.y = lerp(cityOrb.y, cityOrb.targetY + Math.sin(time * 1.65) * 13, Math.min(1, dt * 2.6));
    cityOrb.pulse = Math.max(0, cityOrb.pulse - dt * 1.2);
    cityOrb.cooldown = Math.max(0, cityOrb.cooldown - dt);
    cityOrb.guideBeam = Math.max(0, cityOrb.guideBeam - dt * 0.65);
    cityOrb.spawnFlash = Math.max(0, cityOrb.spawnFlash - dt * 1.3);
    cityOrb.announceTimer = Math.max(0, cityOrb.announceTimer - dt);

    // Subtle warm-gold guide tether from player to City Upgrade Halo
    ctx.save();
    const tg = ctx.createLinearGradient(player.x, player.y, cityOrb.x, cityOrb.y);
    tg.addColorStop(0, 'rgba(254, 240, 138, 0.14)');
    tg.addColorStop(1, `rgba(251, 191, 36, ${0.46 + 0.36 * cityOrb.guideBeam})`);
    ctx.strokeStyle = tg;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(cityOrb.x, cityOrb.y); ctx.stroke();
    ctx.restore();

    ctx.save();
    const boost = 1 + cityOrb.pulse * 0.32 + cityOrb.spawnFlash * 0.3 + Math.sin(time * 5.2) * 0.06;

    // Warm Golden Vertical Sky Pillar!
    const pil = ctx.createLinearGradient(cityOrb.x, 0, cityOrb.x, waterY);
    pil.addColorStop(0, 'rgba(251, 191, 36, 0)');
    pil.addColorStop(0.5, `rgba(251, 191, 36, ${0.26 + 0.18 * cityOrb.pulse})`);
    pil.addColorStop(1, 'rgba(251, 191, 36, 0.06)');
    ctx.fillStyle = pil;
    ctx.fillRect(cityOrb.x - 19, 0, 38, waterY);

    // Warm Gold Halo
    const haloR = safeR(54 * boost);
    const hg = ctx.createRadialGradient(cityOrb.x, cityOrb.y, 4, cityOrb.x, cityOrb.y, haloR);
    hg.addColorStop(0, 'rgba(255, 251, 235, 0.96)');
    hg.addColorStop(0.42, 'rgba(251, 191, 36, 0.58)');
    hg.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(cityOrb.x, cityOrb.y, haloR, 0, Math.PI * 2); ctx.fill();

    // Counter-Rotating Warm-Gold Filigree Compass Rings
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(cityOrb.x, cityOrb.y, safeR(29 * boost), safeR(11 * boost), time * 0.9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cityOrb.x, cityOrb.y, safeR(26 * boost), safeR(10 * boost), -time * 1.1 + 0.8, 0, Math.PI * 2);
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
    const lbl = `🏙️ 城市升级光环 · 升Lv.${cst.tier + 1} ${nextTier.name}`;
    ctx.font = '800 11px "PingFang SC", -apple-system, sans-serif';
    const lw = ctx.measureText(lbl).width + 18;
    roundRectPath(ctx, -lw / 2, -46, lw, 22, 11);
    ctx.fillStyle = 'rgba(30, 18, 6, 0.88)';
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, 0, -35);
    ctx.restore();

    if (mode === 'gliding' && cityOrb.cooldown <= 0) {
      if (Math.hypot(player.x - cityOrb.x, player.y - cityOrb.y) < 44) {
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
    evoOrb.announceTimer = Math.max(0, evoOrb.announceTimer - dt);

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
      if (Math.hypot(player.x - evoOrb.x, player.y - evoOrb.y) < 44) {
        openUnifiedQuiz('evo');
      }
    }
  }

  // ---- Advance Countdown Preview Sky Banner (提前预告 City Upgrade & Evolution!) ----
  function computeActivePreview() {
    if (mode !== 'gliding' || cityUpgradeAnim || evoAnim) return null;
    const cst = getCurrentCityState();

    // 1. Freshly arrived City Upgrade Halo callout
    if (cityOrb.active && cityOrb.announceTimer > 0 && cst.tier < 6) {
      return {
        key: `city-ready-${cst.tier + 1}`,
        kind: 'city',
        urgent: true,
        progress: 1,
        text: '✨ 【城市升级光环】已降临前方！飞入答题点亮城市！',
      };
    }

    // 2. Freshly arrived Evolution Halo callout
    if (evoOrb.active && evoOrb.announceTimer > 0 && evoStage < EVO_FORMS.length - 1) {
      const nf = EVO_FORMS[evoStage + 1];
      return {
        key: `evo-ready-${nf.lv}`,
        kind: 'evo',
        urgent: true,
        progress: 1,
        text: `✨ 【进化星环】已降临前方！飞入答题进化【${nf.name}】！`,
      };
    }

    // 3. Countdown advance warnings: City within 400 starlight, Evo within 300 starlight
    let cityWarn = null;
    if (cst.tier < 6 && !cityOrb.active && cst.nextCityTarget !== null) {
      const rem = cst.nextCityTarget - starlight;
      if (rem > 0 && rem <= CITY_PREVIEW_LEAD) {
        const nt = CITY_TIERS[cst.tier + 1];
        cityWarn = {
          key: `city-warn-${cst.tier + 1}-${cst.nextCityTarget}`,
          kind: 'city',
          urgent: false,
          rem,
          progress: clamp(1 - rem / CITY_PREVIEW_LEAD, 0, 1),
          text: `🏙️ 预告：再吸 ${rem} 星光，【城市 Lv.${cst.tier + 1} · ${nt.name}】光环即将降临！`,
        };
      }
    }

    let evoWarn = null;
    if (evoStage < EVO_FORMS.length - 1 && !evoOrb.active && nextEvoTarget !== null) {
      const rem = nextEvoTarget - starlight;
      if (rem > 0 && rem <= EVO_PREVIEW_LEAD) {
        const nf = EVO_FORMS[evoStage + 1];
        evoWarn = {
          key: `evo-warn-${nf.lv}-${nextEvoTarget}`,
          kind: 'evo',
          urgent: false,
          rem,
          progress: clamp(1 - rem / EVO_PREVIEW_LEAD, 0, 1),
          text: `🧬 预告：再吸 ${rem} 星光，【${nf.name}】进化星环即将降临！`,
        };
      }
    }

    if (cityWarn && evoWarn) {
      return cityWarn.rem <= evoWarn.rem ? cityWarn : evoWarn;
    }
    return cityWarn || evoWarn;
  }

  function drawMilestonePreviewBanner(dt) {
    const active = computeActivePreview();
    if (active) {
      if (previewBanner.lastKey !== active.key) {
        previewBanner.lastKey = active.key;
        if (!active.urgent) playPreviewChime(active.kind === 'city');
      }
      previewBanner.kind = active.kind;
      previewBanner.text = active.text;
      previewBanner.urgent = active.urgent;
      previewBanner.progress = active.progress;
      previewBanner.vis = Math.min(1, previewBanner.vis + dt * 5.2);
    } else {
      previewBanner.vis = Math.max(0, previewBanner.vis - dt * 4.5);
    }

    if (previewBanner.vis <= 0.01 || !previewBanner.text) return;

    const v = easeOutCubic(previewBanner.vis);
    const isCity = previewBanner.kind === 'city';
    const fontSize = W < 440 ? 11 : 12.5;
    ctx.save();
    ctx.globalAlpha = v;
    ctx.font = `800 ${fontSize}px "PingFang SC", -apple-system, sans-serif`;

    const maxW = W - 24;
    const textW = ctx.measureText(previewBanner.text).width;
    const bw = Math.min(maxW, Math.max(220, textW + 30));
    const bh = W < 440 ? 30 : 33;
    const bx = (W - bw) / 2;
    const baseY = W < 560 ? 74 : 50;
    const by = lerp(baseY - 14, baseY, v);

    // Sleek glowing translucent glass sky-banner
    roundRectPath(ctx, bx, by, bw, bh, bh / 2);
    const bgG = ctx.createLinearGradient(bx, by, bx + bw, by);
    if (isCity) {
      bgG.addColorStop(0, 'rgba(66, 32, 6, 0.90)');
      bgG.addColorStop(0.5, 'rgba(30, 22, 46, 0.92)');
      bgG.addColorStop(1, 'rgba(66, 32, 6, 0.90)');
    } else {
      bgG.addColorStop(0, 'rgba(12, 44, 68, 0.90)');
      bgG.addColorStop(0.5, 'rgba(38, 18, 72, 0.92)');
      bgG.addColorStop(1, 'rgba(12, 44, 68, 0.90)');
    }
    ctx.fillStyle = bgG;
    ctx.fill();

    const pulseA = previewBanner.urgent ? (0.75 + 0.25 * Math.sin(time * 9)) : 0.85;
    ctx.strokeStyle = isCity
      ? `rgba(253, 224, 71, ${pulseA})`
      : `rgba(103, 232, 249, ${pulseA})`;
    ctx.lineWidth = previewBanner.urgent ? 2.0 : 1.4;
    ctx.stroke();

    // Sleek inner countdown fill shimmer bar at bottom of pill
    const barPad = 14;
    const barW = (bw - barPad * 2) * clamp(previewBanner.progress, 0.08, 1);
    ctx.fillStyle = isCity ? 'rgba(253, 224, 71, 0.85)' : 'rgba(103, 232, 249, 0.85)';
    roundRectPath(ctx, bx + barPad, by + bh - 3.5, Math.max(8, barW), 2.2, 1.1);
    ctx.fill();

    ctx.fillStyle = isCity ? '#fef9c3' : '#e0f2fe';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(previewBanner.text, W / 2, by + bh * 0.47, bw - 18);
    ctx.restore();
  }

  // ---- Update & Draw Live Hero + Exquisite Luminous Per-Form Trails ----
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
      } else if (player.autoTarget === 'city' && cityOrb.active && getCurrentCityState().tier < 6) {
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
      // 220ms Creature Core Bloom Pulse decay!
      player.eatPulse = Math.max(0, player.eatPulse - dt / 0.22);
      player.eatRareFlash = Math.max(0, player.eatRareFlash - dt / 0.24);
      player.glow = lerp(player.glow, 1.0 + evoStage * 0.08, Math.min(1, dt * 3.0));
      player.ahogeTimer = Math.max(0, player.ahogeTimer - dt);
    }

    // Verlet Tail Chain
    const form = getCurrentForm();
    const activeLen = clamp(form.tailLen, 7, MAX_TAIL_NODES - 1);
    const segDist = evoStage === 4 ? 9.0 : (7.8 + evoStage * 0.8);
    tail[0].x = player.x - (evoStage === 4 ? 10 : 6);
    tail[0].y = player.y + 1;
    for (let i = 1; i <= activeLen; i++) {
      const prev = tail[i - 1];
      const cur = tail[i];
      cur.x -= (94 + evoStage * 12) * dt;
      cur.y += Math.sin(time * 5.8 - i * 0.52) * (14 + i * 0.85) * dt;
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > segDist) {
        cur.x = prev.x + (dx / d) * segDist;
        cur.y = prev.y + (dy / d) * segDist;
      }
    }

    // Exquisite Per-Stage Luminous Trail Rendering!
    ctx.save();
    if (evoStage === 0) {
      // Lv.1 Firefly Spirit: warm liquid-gold pollen sparkles
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        const px = tail[i].x + Math.sin(time * 6 + i * 1.4) * 3;
        const py = tail[i].y + Math.cos(time * 5 + i) * 2.5;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(0.72 * ratio).toFixed(2)})`
          : `rgba(255, 254, 240, ${(0.64 * ratio).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(px, py, safeR(2.5 * ratio), 0, Math.PI * 2); ctx.fill();
      }
    } else if (evoStage === 1) {
      // Lv.2 Celestial Koi: jade-champagne chiffon ribbon + gentle trailing liquid-starlight wave rings!
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(94, 234, 212, ${(0.62 * ratio).toFixed(2)})`
          : `rgba(254, 243, 199, ${(0.56 * ratio).toFixed(2)})`;
        ctx.lineWidth = Math.max(1.8, 7.2 * ratio);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tail[i - 1].x, tail[i - 1].y); ctx.lineTo(tail[i].x, tail[i].y); ctx.stroke();
        if (i % 4 === 0) {
          ctx.strokeStyle = `rgba(165, 243, 252, ${(0.42 * ratio).toFixed(2)})`;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.ellipse(tail[i].x, tail[i].y, safeR(3.5 + (1 - ratio) * 7), safeR(6 + (1 - ratio) * 11), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else if (evoStage === 2) {
      // Lv.3 Aurora Morpho Butterfly: fluttering luminous diamond stardust crystals!
      const dCols = ['#67e8f9', '#c084fc', '#f472b6', '#fef08a'];
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        const px = tail[i].x + Math.sin(time * 4.5 + i * 1.3) * 6;
        const py = tail[i].y + Math.cos(time * 3.8 + i * 1.1) * 5;
        drawStarSparkle(ctx, px, py, 4.8 * ratio + 1.2, dCols[i % 4], 0.85 * ratio, time * 2.2 + i);
      }
    } else if (evoStage === 3) {
      // Lv.4 Celestial Sky Stag: iridescent aurora silk mane ribbon + floating sakura-star petals!
      const cols = ['rgba(94,234,212,', 'rgba(165,243,252,', 'rgba(192,132,252,', 'rgba(253,164,175,'];
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        ctx.strokeStyle = `${cols[i % 4]}${(0.68 * ratio).toFixed(2)})`;
        ctx.lineWidth = Math.max(2.2, 10.5 * ratio);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tail[i - 1].x, tail[i - 1].y); ctx.lineTo(tail[i].x, tail[i].y); ctx.stroke();
        if (i % 3 === 0) {
          drawLightPetal(
            ctx,
            tail[i].x,
            tail[i].y + Math.sin(time * 4 + i) * 7,
            4.2 * ratio + 1,
            2.1 * ratio + 0.6,
            time * 2 + i,
            i % 2 === 0 ? '#fecdd3' : '#fef08a',
            0.82 * ratio
          );
        }
      }
    } else if (evoStage >= 5) {
      // Lv.6 Gilded Six-Winged Seraph & Crowned Blue Cat: cascading rainbow stardust ribbon veil + light-petals!
      const rainbow = ['#fef08a', '#67e8f9', '#c084fc', '#f472b6', '#5eead4', '#fde047'];
      for (let i = activeLen; i >= 1; i--) {
        const ratio = 1 - i / (activeLen + 1);
        ctx.strokeStyle = rainbow[i % rainbow.length];
        ctx.globalAlpha = 0.66 * ratio;
        ctx.lineWidth = Math.max(2.6, 14.5 * ratio);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tail[i - 1].x, tail[i - 1].y); ctx.lineTo(tail[i].x, tail[i].y); ctx.stroke();
        if (i % 2 === 0) {
          drawStarSparkle(
            ctx,
            tail[i].x + Math.sin(time * 5 + i) * 6,
            tail[i].y + Math.cos(time * 4 + i) * 6,
            4.6 * ratio + 1.2,
            '#fffef4',
            0.88 * ratio,
            time * 2 + i
          );
        }
      }
    }
    ctx.restore();

    const tilt = clamp(player.vy * 0.0022, -0.34, 0.34);
    const pulseScale = 1 + easeOutCubic(player.eatPulse) * 0.18;
    drawHeroCreature(ctx, evoStage, {
      x: player.x,
      y: player.y,
      scale: pulseScale,
      tilt,
      flap: player.flap,
      glow: player.glow,
      tSec: time,
      ahoge: player.ahogeTimer > 0,
      shield: shieldCount > 0,
      tailNodes: tail,
      eatFlash: player.eatPulse,
      eatRare: player.eatRareFlash,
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
      syncEvoMilestoneAfterUpgrade();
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
      syncEvoMilestoneAfterUpgrade();
      checkMilestoneSpawns();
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

    // 12. Resonance Ripples, Fine Golden Radial Spark Needles, Stardust & Floating Pop-ups!
    ripples.forEach(rp => {
      if (rp.delay > 0) { rp.delay -= dt; return; }
      rp.r += 235 * dt;
      rp.alpha -= 1.05 * dt;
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

    sparkNeedles.forEach(sn => {
      sn.life -= dt;
      sn.dist += sn.spd * dt;
      sn.spd *= 0.93;
      const a = clamp(sn.life / sn.maxLife, 0, 1);
      if (a > 0.01) {
        const x1 = sn.x + Math.cos(sn.ang) * sn.dist;
        const y1 = sn.y + Math.sin(sn.ang) * sn.dist;
        const x2 = sn.x + Math.cos(sn.ang) * (sn.dist + sn.len * a);
        const y2 = sn.y + Math.sin(sn.ang) * (sn.dist + sn.len * a);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = sn.color;
        ctx.lineWidth = Math.max(0.7, sn.width * a);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      }
    });
    sparkNeedles = sparkNeedles.filter(sn => sn.life > 0);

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

    // Crisp Floating Numeric Pop-ups (+100 ✨ / +200 ⭐)
    floatingTexts.forEach(ft => {
      ft.life -= dt;
      ft.y += ft.vy * dt;
      ft.vy *= 0.95;
      const p = 1 - clamp(ft.life / ft.maxLife, 0, 1);
      const a = p < 0.18 ? p / 0.18 : clamp(1 - (p - 0.55) / 0.45, 0, 1);
      const popSc = p < 0.2 ? lerp(0.65, 1.15, p / 0.2) : lerp(1.15, 0.96, clamp((p - 0.2) / 0.8, 0, 1));
      if (a > 0.01) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(ft.x, ft.y);
        ctx.scale(popSc, popSc);
        ctx.font = `800 ${ft.size}px ui-monospace, "PingFang SC", -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3.4;
        ctx.strokeStyle = 'rgba(10, 16, 36, 0.86)';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }
    });
    floatingTexts = floatingTexts.filter(ft => ft.life > 0);

    // 13. Advance Countdown Preview Banner & Full-Canvas Sweeping Golden City Tier-Up Shockwave!
    drawMilestonePreviewBanner(dt);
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
    } else if (cityOrb.active && getCurrentCityState().tier < 6 && Math.hypot(pt.x - cityOrb.x, pt.y - cityOrb.y) < 58) {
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
  document.getElementById('sd-boss-btn').addEventListener('click', () => {
    if (mode !== 'gliding') return;
    if (!isBossUnlocked()) {
      const need = Math.max(0, BOSS_UNLOCK_STARLIGHT - starlight);
      showToast(`🔒 再吸 ${need} 星光（或进化至 Lv.3 / 城市升至 Lv.2）即可解锁迎战 Boss！`, 'normal', 2800);
      triggerResonance();
      return;
    }
    startBossCinematic();
  });
  document.getElementById('sd-restart-btn').addEventListener('click', () => resetAll(false));

  // Tapping top HUD pills auto-glides straight to the matching orb (or pulses resonance to help gather starlight!)
  document.getElementById('sd-evo-meter').addEventListener('click', () => {
    if (mode !== 'gliding') return;
    if (evoOrb.active) {
      player.autoTarget = 'evo';
      showToast('🧬 正在全速飞向冰蓝进化星环！', 'evo', 1800);
    } else if (nextEvoTarget !== null) {
      const rem = Math.max(0, nextEvoTarget - starlight);
      showToast(`✨ 还差 ${rem} 星光召唤【${EVO_FORMS[evoStage + 1].name}】进化星环，已发动吸星共鸣！`, 'evo', 2400);
      triggerResonance();
    } else {
      triggerResonance();
    }
  });
  document.getElementById('sd-city-meter').addEventListener('click', () => {
    if (mode !== 'gliding') return;
    const cst = getCurrentCityState();
    if (cityOrb.active && cst.tier < 6) {
      player.autoTarget = 'city';
      cityOrb.guideBeam = 1.0;
      showToast('🏙️ 正在全速飞向暖金城市升级光环！', 'city', 1800);
    } else if (cst.tier < 6 && cst.nextCityTarget !== null) {
      const rem = Math.max(0, cst.nextCityTarget - starlight);
      showToast(`🏙️ 还差 ${rem} 星光降临【城市 Lv.${cst.tier + 1} · ${CITY_TIERS[cst.tier + 1].name}】光环，已发动吸星！`, 'city', 2400);
      triggerResonance();
    } else {
      triggerResonance();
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
