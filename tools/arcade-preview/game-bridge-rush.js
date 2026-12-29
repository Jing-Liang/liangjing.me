(() => {
  'use strict';

  const host = document.getElementById('panel-bridge-rush');
  if (!host) return;

  const LS_KEY = 'lj_bridge_rush_v1';

  // ===== 10 Authentic Alan (Jing Liang) Quick-Quiz Questions (<=12 chars Q, 2~6 chars A) =====
  const QUESTION_BANK = [
    {
      q: '阿蓝的蓝猫多重？',
      right: '8.7 kg',
      wrong: '3.5 kg',
      hitToast: '8.7kg 巨猫认证！火力进化！',
      missRoast: '8.7kg 蓝猫都记不住？扣兵！',
      fact: '阿蓝家有一只 8.7 kg 沉甸甸的肥美蓝猫',
    },
    {
      q: '无人机挂树进湖几次？',
      right: '4 次',
      wrong: '0 次',
      hitToast: '4次炸机老飞手！蜂群就位！',
      missRoast: '0次？无人机早挂树进湖4次啦！',
      fact: '大疆无人机战绩辉煌：挂树进湖共 4 次',
    },
    {
      q: '阿蓝哪种麻将 9 级？',
      right: '四川麻将',
      wrong: '广东麻将',
      hitToast: '川麻9级牌神！红中开火！',
      missRoast: '血战到底四川麻将9级！扣兵！',
      fact: '阿蓝是四川麻将业余 9 级（立直麻将 8 级）',
    },
    {
      q: '阿蓝工作十年做啥？',
      right: '5G/6G 标准',
      wrong: '手机调色',
      hitToast: '5G/6G 协议老炮！全频扫射！',
      missRoast: '十年3GPP 5G/6G标准人！降级！',
      fact: '在 3GPP 做了十年 5G/6G 通信国际标准',
    },
    {
      q: 'INFP 阿蓝回微信？',
      right: '慢半拍',
      wrong: '1秒秒回',
      hitToast: '懂行！脑内秒回现实慢半拍！',
      missRoast: '脑内已回但忘了发，慢半拍才对！',
      fact: 'INFP 日常：脑海里秒回完，现实慢半拍',
    },
    {
      q: '荷兰爆款把啥给小孩？',
      right: '无人机',
      wrong: '跑车',
      hitToast: '荷兰名场面！空投增援！',
      missRoast: '是把无人机遥控交给了当地小孩！',
      fact: '荷兰爆款视频里把无人机手柄交给了小朋友',
    },
    {
      q: '武汉追星看哪支乐队？',
      right: '五月天',
      wrong: '披头士',
      hitToast: '倔强开火！五月天战歌起！',
      missRoast: '青春DNA动了没？当然是五月天！',
      fact: '武汉追星看的是青春回忆五月天演唱会',
    },
    {
      q: '旅行页整理了多少城？',
      right: '92 座城',
      wrong: '18 座城',
      hitToast: '92城全球行者！兵力暴涨！',
      missRoast: '足足92座城！小看环球打工人？',
      fact: '阿蓝旅行足迹页一共整理了 92 座城市',
    },
    {
      q: '阿蓝曾受过哪种培训？',
      right: '扑克荷官',
      wrong: '米其林主厨',
      hitToast: '发牌手精准点射！暴击拉满！',
      missRoast: '是传奇扑克荷官/裁判培训！',
      fact: '毕业后参加过传奇扑克裁判/荷官培训',
    },
    {
      q: '卡尔加里给谁做直播？',
      right: '工程师乐队',
      wrong: '冰球赛',
      hitToast: '工程师乐队全场热燃！',
      missRoast: '是给通信工程师摇滚乐队做直播！',
      fact: '在卡尔加里为通信工程师摇滚乐队做多机位直播',
    },
  ];

  // ===== 6 Weapon Tiers (Lv0 Penalty Water Gun + Lv1..Lv5 Evolution) =====
  const WEAPONS = [
    {
      lv: 0,
      badge: 'Lv0',
      icon: '💦',
      name: '滋水手枪',
      short: '答错罚降 · 勉强湿身',
      dmg: 4.8,
      barrelDmg: 0.75,
      rate: 3.1,
      shots: 1,
      spread: 0.04,
      speed: 1.45,
      color: '#60a5fa',
      glow: '#93c5fd',
      style: 'water',
    },
    {
      lv: 1,
      badge: 'Lv1',
      icon: '🔫',
      name: '战术手枪',
      short: '稳健点射 · 开局标配',
      dmg: 8.5,
      barrelDmg: 1.0,
      rate: 4.3,
      shots: 1,
      spread: 0.045,
      speed: 1.72,
      color: '#fbbf24',
      glow: '#fef08a',
      style: 'pistol',
    },
    {
      lv: 2,
      badge: 'Lv2',
      icon: '📷',
      name: '4K 突击步枪',
      short: '双发连射 · 高清弹幕',
      dmg: 8.2,
      barrelDmg: 0.9,
      rate: 5.5,
      shots: 2,
      spread: 0.09,
      speed: 1.9,
      color: '#fde047',
      glow: '#fffbeb',
      style: 'rifle',
    },
    {
      lv: 3,
      badge: 'Lv3',
      icon: '🚁',
      name: '无人机火箭',
      short: '蜂群轰炸 · 范围炸飞',
      dmg: 19.5,
      barrelDmg: 1.55,
      rate: 4.9,
      shots: 1,
      spread: 0.07,
      speed: 1.58,
      splash: 0.2,
      color: '#fb923c',
      glow: '#fed7aa',
      style: 'drone',
    },
    {
      lv: 4,
      badge: 'Lv4',
      icon: '🀄',
      name: '红中麻将散弹',
      short: '川麻9级 · 跟踪散射',
      dmg: 11.2,
      barrelDmg: 0.85,
      rate: 5.4,
      shots: 3,
      spread: 0.16,
      speed: 1.82,
      homing: true,
      color: '#fb7185',
      glow: '#ffe4e6',
      style: 'mahjong',
    },
    {
      lv: 5,
      badge: 'Lv5',
      icon: '⚡',
      name: '6G 轨道激光炮',
      short: '三联穿透 · 满配清屏',
      dmg: 15.2,
      barrelDmg: 1.15,
      rate: 6.1,
      shots: 3,
      spread: 0.13,
      speed: 2.25,
      pierce: 4,
      color: '#38bdf8',
      glow: '#e0f2fe',
      style: 'laser',
    },
  ];

  const RANK_ORDER = { R: 1, SR: 2, SSR: 3, UR: 4 };
  const RANKS = {
    UR: { code: 'UR', cls: 'br-rank-ur', title: 'UR · 突围战神', sub: '横扫周一大军，全宇宙最懂阿蓝！' },
    SSR: { code: 'SSR', cls: 'br-rank-ssr', title: 'SSR · 满配火力王', sub: '一顿 6G 炮火把周一早会轰上天！' },
    SR: { code: 'SR', cls: 'br-rank-sr', title: 'SR · 险胜破局者', sub: '顶住 99+ 未读压力极限翻盘！' },
    R: { code: 'R', cls: 'br-rank-r', title: 'R · 被周一大军淹没', sub: '快记住阿蓝档案，换神枪杀回来！' },
  };

  const BOSS_QUIPS = [
    '周一早会 9:00 准时开始！',
    '99+ 未读先同步下进度！',
    '这个需求今晚能上线吧？',
    '临时加个 2 小时复盘会！',
    'PPT 再改第 18 版！',
  ];

  // ===== Persistence =====
  function loadRecord() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return { bestRank: 'R', wins: 0, bestKills: 0, bestCorrect: 0 };
      const p = JSON.parse(raw);
      return {
        bestRank: RANKS[p.bestRank] ? p.bestRank : 'R',
        wins: Number(p.wins) || 0,
        bestKills: Number(p.bestKills) || 0,
        bestCorrect: Number(p.bestCorrect) || 0,
      };
    } catch {
      return { bestRank: 'R', wins: 0, bestKills: 0, bestCorrect: 0 };
    }
  }

  function saveRecord(rec) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(rec));
    } catch {}
  }

  let record = loadRecord();

  // ===== Procedural Web Audio SFX Engine (Zero External Audio) =====
  let audioCtx = null;
  let sfxOn = true;
  let lastShootSfx = 0;
  let lastPopSfx = 0;
  let lastBarrelSfx = 0;

  function ensureAudio() {
    if (!sfxOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try {
        audioCtx = new Ctx();
      } catch {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freqStart, freqEnd, dur, type, vol, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.008, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.015);
  }

  function noiseBurst(dur, vol, hpFreq = 900, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const len = Math.max(256, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(hpFreq, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  function sfxShoot(lv) {
    const t = performance.now();
    if (t - lastShootSfx < 68) return;
    lastShootSfx = t;
    if (lv === 0) {
      tone(270, 440, 0.05, 'sine', 0.045);
    } else if (lv === 1) {
      tone(340, 115, 0.05, 'triangle', 0.05);
      noiseBurst(0.032, 0.035, 1300);
    } else if (lv === 2) {
      tone(480, 150, 0.042, 'sawtooth', 0.038);
      noiseBurst(0.03, 0.038, 1700);
    } else if (lv === 3) {
      tone(195, 72, 0.09, 'sawtooth', 0.05);
      noiseBurst(0.06, 0.035, 700);
    } else if (lv === 4) {
      // Crisp mahjong tile clack!
      tone(1320, 680, 0.036, 'square', 0.034);
      noiseBurst(0.025, 0.04, 2400);
    } else {
      // 6G piercing orbital laser
      tone(1180, 320, 0.065, 'sawtooth', 0.042);
      tone(740, 1480, 0.045, 'sine', 0.03);
    }
  }

  function sfxZombiePop() {
    const t = performance.now();
    if (t - lastPopSfx < 58) return;
    lastPopSfx = t;
    tone(260, 560, 0.055, 'sine', 0.045);
    tone(880, 1280, 0.045, 'triangle', 0.025, 0.018);
  }

  function sfxBarrelHit() {
    const t = performance.now();
    if (t - lastBarrelSfx < 55) return;
    lastBarrelSfx = t;
    tone(520, 320, 0.038, 'square', 0.035);
  }

  function sfxBarrelBreak() {
    tone(160, 48, 0.24, 'sawtooth', 0.11);
    noiseBurst(0.18, 0.095, 420);
    tone(523.25, 783.99, 0.14, 'triangle', 0.08, 0.06);
    tone(783.99, 1046.5, 0.18, 'sine', 0.08, 0.13);
  }

  function sfxGateRight() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => tone(f, f * 1.02, 0.19, 'triangle', 0.085, idx * 0.055));
    noiseBurst(0.12, 0.045, 2200, 0.04);
  }

  function sfxGateWrong() {
    tone(215, 145, 0.24, 'sawtooth', 0.11, 0);
    tone(175, 110, 0.28, 'sawtooth', 0.11, 0.12);
    noiseBurst(0.22, 0.11, 1800, 0.02);
  }

  function sfxTroopHit() {
    tone(180, 88, 0.11, 'sawtooth', 0.075);
  }

  function sfxBossWarn() {
    tone(145, 110, 0.34, 'sawtooth', 0.1, 0);
    tone(145, 110, 0.34, 'sawtooth', 0.1, 0.38);
    tone(220, 165, 0.42, 'square', 0.06, 0.76);
  }

  function sfxVictory() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    fanfare.forEach((f, i) => tone(f, f, i === fanfare.length - 1 ? 0.42 : 0.15, 'triangle', 0.09, i * 0.09));
    noiseBurst(0.22, 0.07, 1400, 0.1);
    noiseBurst(0.25, 0.06, 1800, 0.42);
  }

  function sfxDefeat() {
    const sad = [392, 369.99, 349.23, 311.13, 261.63];
    sad.forEach((f, i) => tone(f, f * 0.94, i === sad.length - 1 ? 0.5 : 0.19, 'sawtooth', 0.075, i * 0.17));
  }

  // ===== Build Scoped DOM inside #panel-bridge-rush =====
  host.innerHTML = `
    <div class="br-root">
      <div class="br-ribbon">
        <div class="br-brand">
          <span class="br-rank-badge ${RANKS[record.bestRank].cls}" id="br-rank-badge">${record.bestRank}</span>
          <div class="br-title-txt">
            <strong>🔫 向「周一」开炮 · 答案突围桥</strong>
            <small>左右滑动自动扫射 · 选对阿蓝真相大门换神枪加小兵</small>
          </div>
        </div>
        <div class="br-hud-pills">
          <span class="br-stat-pill is-weapon" id="br-wep-pill">🔫 Lv1 战术手枪</span>
          <span class="br-stat-pill is-squad" id="br-squad-pill">🪖 小队 <em>×4</em></span>
          <span class="br-stat-pill is-wave" id="br-wave-pill">🌊 波次 <em>1/6</em></span>
          <button type="button" class="br-ctrl-btn" id="br-sfx-btn" aria-label="切换音效">🔊 音效</button>
          <button type="button" class="br-ctrl-btn" id="br-restart-btn" aria-label="重新开始">↺ 重开</button>
        </div>
      </div>

      <div class="br-arena">
        <div class="br-cabinet" id="br-cabinet">
          <canvas class="br-canvas" id="br-canvas"></canvas>

          <div class="br-overlay" id="br-start-overlay">
            <div class="br-card">
              <span class="br-kicker">ALAN'S BRIDGE RUSH · 6波快问 + 关底BOSS</span>
              <h2>向「周一」开炮！</h2>
              <p class="br-sub">答对阿蓝真相瞬间神装满编，答错降级滋水枪被周一僵尸淹没！</p>
              <div class="br-rules">
                <div class="br-rule-row">
                  <span class="br-rule-ico">👆</span>
                  <div><strong>单指左右滑动</strong>（或 A/D、←/→），小队全自动向上猛烈扫射</div>
                </div>
                <div class="br-rule-row">
                  <span class="br-rule-ico">💎</span>
                  <div>看顶部超短题选<strong>左/右水晶能量门</strong>：答对爆兵升级，答错扣兵变水枪！</div>
                </div>
                <div class="br-rule-row">
                  <span class="br-rule-ico">🛢️</span>
                  <div>打爆带数字的<strong>红色空投桶</strong>抢武器增援，关底轰爆<strong>周一巨尸王</strong>！</div>
                </div>
              </div>
              <button type="button" class="br-fire-btn" id="br-start-btn">🔫 立刻开火！</button>
              <div class="br-key-hint">支持触屏单指滑动 · 鼠标按住拖动 · 键盘 ← / → 或 A / D</div>
            </div>
          </div>

          <div class="br-overlay" id="br-end-overlay" hidden>
            <div class="br-card" id="br-end-card"></div>
          </div>
        </div>

        <aside class="br-side">
          <div class="br-panel">
            <div class="br-panel-head">
              <span>⚡ 武器进化树</span>
              <small>选对大门 +1 级</small>
            </div>
            <div class="br-weapons-list" id="br-weapons-list"></div>
          </div>

          <div class="br-panel">
            <div class="br-panel-head">
              <span>📡 桥面实时战报</span>
              <small id="br-acc-txt">答对 0/0</small>
            </div>
            <div class="br-log-list" id="br-log-list">
              <div class="br-log-item">准备突围！左右走位集中火力打爆红色武器空投桶。</div>
            </div>
          </div>

          <div class="br-best-strip" id="br-best-strip">
            <span>🏆 历史最佳段位</span>
            <strong>${record.bestRank} · 击杀 ${record.bestKills} · 通关 ${record.wins} 次</strong>
          </div>
        </aside>
      </div>
    </div>
  `;

  // DOM references
  const cabinetEl = host.querySelector('#br-cabinet');
  const canvas = host.querySelector('#br-canvas');
  const ctx = canvas.getContext('2d');
  if (ctx && typeof ctx.roundRect !== 'function') {
    ctx.roundRect = function (x, y, w, h, r) {
      safeRoundRect(this, x, y, w, h, Array.isArray(r) ? r[0] : r);
    };
  }
  const startOverlay = host.querySelector('#br-start-overlay');
  const endOverlay = host.querySelector('#br-end-overlay');
  const endCard = host.querySelector('#br-end-card');
  const startBtn = host.querySelector('#br-start-btn');
  const sfxBtn = host.querySelector('#br-sfx-btn');
  const restartBtn = host.querySelector('#br-restart-btn');
  const rankBadgeEl = host.querySelector('#br-rank-badge');
  const wepPillEl = host.querySelector('#br-wep-pill');
  const squadPillEl = host.querySelector('#br-squad-pill');
  const wavePillEl = host.querySelector('#br-wave-pill');
  const weaponsListEl = host.querySelector('#br-weapons-list');
  const logListEl = host.querySelector('#br-log-list');
  const accTxtEl = host.querySelector('#br-acc-txt');
  const bestStripEl = host.querySelector('#br-best-strip');

  // ===== Canvas Sizing & Safe Math Helpers =====
  let W = 390;
  let H = 615;
  let DPR = 1;

  function safeR(r) {
    return Math.max(0.5, Number.isFinite(r) ? r : 0.5);
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function rand(lo, hi) {
    return lo + Math.random() * (hi - lo);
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

  // ===== 2.5D Gentle Bridge Projection (Directly inspired by reference screenshot) =====
  const SQUAD_Z = 0.835;

  function roadHalfW(z) {
    const cz = clamp(z, -0.1, 1.15);
    return W * (0.295 + 0.165 * cz);
  }

  function screenY(z) {
    const cz = clamp(z, -0.1, 1.18);
    return H * (0.045 + 0.955 * (0.74 * cz + 0.26 * cz * cz));
  }

  function perspScale(z) {
    const cz = clamp(z, 0, 1.15);
    return 0.62 + 0.46 * cz;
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

  // ===== Pre-computed Squad Formation Offsets (up to 24 crisp cartoon troopers) =====
  const TROOP_SLOTS = (() => {
    const slots = [{ ox: 0, oz: 0, captain: true }];
    const rings = [
      [[-0.085, 0.018], [0.085, 0.018]],
      [[-0.16, 0.036], [0, 0.038], [0.16, 0.036]],
      [[-0.22, 0.056], [-0.08, 0.058], [0.08, 0.058], [0.22, 0.056]],
      [[-0.27, 0.074], [-0.145, 0.076], [0, 0.078], [0.145, 0.076], [0.27, 0.074]],
      [[-0.24, -0.02], [-0.125, -0.018], [0.125, -0.018], [0.24, -0.02]],
      [[-0.31, 0.028], [0.31, 0.028], [-0.32, 0.064], [0.32, 0.064], [0, -0.028]],
    ];
    rings.forEach(row => {
      row.forEach(([ox, oz]) => slots.push({ ox, oz, captain: false }));
    });
    return slots.slice(0, 24);
  })();

  function safeRoundRect(c, x, y, w, h, r) {
    const sw = Math.max(0, w);
    const sh = Math.max(0, h);
    const sr = Math.max(0, Math.min(r || 0, sw * 0.5, sh * 0.5));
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

  // ===== Ambient Stone Cracks & Floating Fire Embers =====
  const embers = [];
  for (let i = 0; i < 28; i++) {
    embers.push({
      side: i % 2 === 0 ? -1 : 1,
      edgeJitter: rand(0.02, 0.14),
      y: rand(0, 1),
      vy: rand(0.08, 0.24),
      size: rand(2.2, 6.8),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.45, 0.95),
    });
  }

  // ===== Core Game State =====
  let state = 'idle'; // 'idle' | 'playing' | 'victory' | 'defeat'
  let time = 0;
  let scrollOffset = 0;
  let rafId = null;
  let lastTs = 0;

  let playerX = 0;
  let targetX = 0;
  let playerVelX = 0;
  let movedOnce = false;
  let troops = 4;
  let maxTroopsReached = 4;
  let weaponLv = 1;
  let maxWeaponReached = 1;
  let overdriveTimer = 0;
  let fireCooldown = 0;
  let muzzleCycle = 0;
  let troopRecoils = new Float32Array(24);
  let troopLagX = new Float32Array(24);

  let runQuestions = [];
  let wave = 1; // 1..6 quiz waves, 7 = boss
  let wavePhase = 'skirmish'; // 'skirmish' | 'gate' | 'postgate' | 'boss_intro' | 'boss_fight'
  let waveTimer = 0;
  let waveSubSpawns = 0;
  let dividerFade = 1; // 1 on bridge waves, fades to 0 during Boss arena

  let kills = 0;
  let coins = 0;
  let correctCount = 0;
  let answeredCount = 0;
  let history = [];
  let battleLog = [];

  // Entities
  let bullets = [];
  let zombies = [];
  let barrels = [];
  let gates = null; // { z, qObj, leftOk, leftText, rightText, resolved, vz }
  let boss = null;
  let bossOrbs = [];
  let particles = [];
  let skulls = [];
  let floatTexts = [];
  let fireworks = [];
  let defeatCrowd = [];

  // Juice / Camera Feedback
  let shakeMag = 0;
  let flashColor = null;
  let flashAlpha = 0;
  let bannerToast = null; // { text, sub, tone: 'good'|'bad'|'boss', life, maxLife }
  let bossWarnTimer = 0;
  let victoryDelay = 0;

  // Input State
  const keys = { left: false, right: false };
  let pointerActive = false;
  let activePointerId = null;

  // ===== Utility: Shuffle & Build 6-Question Run Deck =====
  function buildRunQuestions() {
    const pool = QUESTION_BANK.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, 6);
    let streakSide = null;
    let streakCount = 0;
    return chosen.map(item => {
      let leftOk = Math.random() < 0.5;
      const side = leftOk ? 'L' : 'R';
      if (side === streakSide && streakCount >= 2) {
        leftOk = !leftOk;
      }
      const finalSide = leftOk ? 'L' : 'R';
      if (finalSide === streakSide) streakCount++;
      else {
        streakSide = finalSide;
        streakCount = 1;
      }
      return { ...item, leftOk };
    });
  }

  // ===== HUD & Side Panel Sync =====
  function pushLog(text, tone = '') {
    battleLog.unshift({ text, tone });
    if (battleLog.length > 6) battleLog.pop();
    renderBattleLog();
  }

  function renderBattleLog() {
    if (!logListEl) return;
    logListEl.innerHTML = battleLog
      .map(item => `<div class="br-log-item ${item.tone ? 'is-' + item.tone : ''}">${item.text}</div>`)
      .join('');
    if (accTxtEl) accTxtEl.textContent = `答对 ${correctCount}/${answeredCount}`;
  }

  function renderWeaponList() {
    if (!weaponsListEl) return;
    weaponsListEl.innerHTML = WEAPONS.map(w => {
      const active = w.lv === weaponLv;
      const unlocked = w.lv <= maxWeaponReached && w.lv > 0;
      const cls = [
        'br-wep-row',
        active ? 'is-active' : '',
        active && w.lv === 0 ? 'is-water' : '',
        unlocked ? 'is-unlocked' : '',
      ].filter(Boolean).join(' ');
      return `
        <div class="${cls}">
          <span class="br-wep-lv">${w.badge}</span>
          <div class="br-wep-meta">
            <strong>${w.icon} ${w.name}</strong>
            <small>${w.short}</small>
          </div>
        </div>
      `;
    }).join('');
  }

  function syncHud() {
    const w = WEAPONS[weaponLv] || WEAPONS[1];
    if (wepPillEl) {
      wepPillEl.textContent = `${w.icon} ${w.badge} ${w.name}${overdriveTimer > 0 ? ' 🔥' : ''}`;
      wepPillEl.classList.toggle('is-water', weaponLv === 0);
    }
    if (squadPillEl) {
      squadPillEl.innerHTML = `🪖 小队 <em>×${troops}</em>`;
    }
    if (wavePillEl) {
      wavePillEl.innerHTML = wave <= 6 ? `🌊 波次 <em>${wave}/6</em>` : `👹 <em>BOSS 决战</em>`;
    }
    if (rankBadgeEl) {
      rankBadgeEl.className = `br-rank-badge ${RANKS[record.bestRank].cls}`;
      rankBadgeEl.textContent = record.bestRank;
    }
    if (bestStripEl) {
      bestStripEl.innerHTML = `<span>🏆 历史最佳段位</span><strong>${record.bestRank} · 击杀 ${record.bestKills} · 通关 ${record.wins} 次</strong>`;
    }
    renderWeaponList();
  }

  function showToast(text, sub, tone = 'good', duration = 2.15) {
    bannerToast = { text, sub, tone, life: duration, maxLife: duration };
  }

  function triggerFlash(color, alpha) {
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, alpha);
  }

  function addShake(mag) {
    shakeMag = Math.min(18, Math.max(shakeMag, mag));
  }

  // ===== Spawners =====
  function spawnParticles(wx, wz, color, count, speedScale = 1) {
    const p = worldToScreen(wx, wz);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = rand(32, 165) * speedScale;
      particles.push({
        x: p.x + rand(-8, 8),
        y: p.y + rand(-8, 8),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(15, 65),
        r: rand(2.2, 6.2),
        color,
        life: rand(0.28, 0.68),
        maxLife: 0.68,
        gravity: rand(160, 320),
        shape: Math.random() < 0.35 ? 'square' : 'circle',
      });
    }
  }

  function spawnCrystalShards(wx, wz, isGood) {
    const p = worldToScreen(wx, wz);
    const palette = isGood
      ? ['#fde047', '#4ade80', '#38bdf8', '#ffffff']
      : ['#f87171', '#ef4444', '#fca5a5', '#ffedd5'];
    for (let i = 0; i < 28; i++) {
      const ang = rand(-Math.PI, Math.PI);
      const spd = rand(60, 260);
      particles.push({
        x: p.x + rand(-42, 42),
        y: p.y + rand(-24, 24),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(30, 110),
        r: rand(3.5, 8.5),
        color: palette[i % palette.length],
        life: rand(0.45, 0.92),
        maxLife: 0.92,
        gravity: 340,
        shape: 'shard',
        rot: rand(0, Math.PI * 2),
        vrot: rand(-9, 9),
      });
    }
  }

  function spawnDeathSkull(wx, wz, isCoin = true) {
    const p = worldToScreen(wx, wz);
    skulls.push({
      x: p.x,
      y: p.y - 6,
      vx: rand(-55, 55),
      vy: rand(-135, -75),
      rot: rand(-0.4, 0.4),
      vrot: rand(-4.5, 4.5),
      life: 0.85,
      maxLife: 0.85,
      kind: 'skull',
      scale: clamp(p.s, 0.72, 1.1),
    });
    if (isCoin) {
      skulls.push({
        x: p.x + rand(-10, 10),
        y: p.y - 4,
        vx: rand(-70, 70),
        vy: rand(-150, -85),
        rot: 0,
        vrot: rand(-7, 7),
        life: 0.75,
        maxLife: 0.75,
        kind: 'coin',
        scale: clamp(p.s, 0.72, 1.05),
      });
    }
  }

  function spawnFloatText(wx, wz, text, color = '#fde047', size = 15) {
    const p = worldToScreen(wx, wz);
    floatTexts.push({
      x: p.x + rand(-10, 10),
      y: p.y - 14,
      vy: -56,
      text,
      color,
      size,
      life: 0.88,
      maxLife: 0.88,
    });
  }

  function spawnZombiePack(lane, count, wNum, opts = {}) {
    // lane: -1 (left), 1 (right), 0 (both)
    const baseHp = 18 + wNum * 16 + (wNum >= 4 ? (wNum - 3) * 18 : 0);
    const startZ = opts.startZ !== undefined ? opts.startZ : 0.01;
    const speedMult = opts.speedMult || 1;
    for (let i = 0; i < count; i++) {
      const side = lane === 0 ? (i % 2 === 0 ? -1 : 1) : lane;
      const wx = side * rand(0.18, 0.82);
      const wz = startZ - rand(0, opts.spreadZ || 0.14);
      const roll = Math.random();
      let kind = 'monday';
      let hp = baseHp * rand(0.88, 1.15);
      let speed = (0.145 + wNum * 0.008) * speedMult;
      let radius = 0.092;
      if (wNum >= 2 && roll < 0.24) {
        kind = 'unread'; // 99+ 未读微信怪
        hp = baseHp * 2.55;
        speed = (0.125 + wNum * 0.006) * speedMult;
        radius = 0.12;
      } else if (wNum >= 3 && roll > 0.76) {
        kind = 'ddl'; // DDL 疾走怪
        hp = baseHp * 0.85;
        speed = (0.195 + wNum * 0.01) * speedMult;
        radius = 0.086;
      }
      zombies.push({
        wx,
        wz,
        hp,
        maxHp: hp,
        speed,
        radius,
        kind,
        phase: rand(0, Math.PI * 2),
        hitFlash: 0,
        lane: side,
      });
    }
  }

  function spawnSupplyBarrel(lane, wNum, forceReward = null) {
    const side = lane || (Math.random() < 0.5 ? -1 : 1);
    const rewards = [];
    if (weaponLv < 5) rewards.push({ type: 'weapon', label: '武器+1', icon: '🔫' });
    rewards.push({ type: 'troops', amount: wNum <= 2 ? 4 : 5, label: `+${wNum <= 2 ? 4 : 5} 兵`, icon: '🪖' });
    rewards.push({ type: 'overdrive', label: '狂暴5秒', icon: '🔥' });
    const reward = forceReward || rewards[Math.floor(Math.random() * rewards.length)];

    // Counter visible on the red drum (authentic to screenshot's "39" barrel!)
    const hpCounter = Math.round(20 + wNum * 7 + (reward.type === 'weapon' ? 6 : 0));
    barrels.push({
      wx: side * 0.52,
      wz: 0.02,
      hp: hpCounter,
      maxHp: hpCounter,
      vz: 0.155,
      reward,
      hitFlash: 0,
      jiggle: 0,
      lane: side,
    });
  }

  function spawnTruthGates(wNum) {
    const qObj = runQuestions[wNum - 1];
    if (!qObj) return;
    gates = {
      z: 0.01,
      vz: 0.205, // ~3.9s from horizon to squad line for crisp 1s read + lane choice!
      qObj,
      leftOk: qObj.leftOk,
      leftText: qObj.leftOk ? qObj.right : qObj.wrong,
      rightText: qObj.leftOk ? qObj.wrong : qObj.right,
      resolved: false,
      waveNum: wNum,
    };
    tone(587.33, 880, 0.14, 'sine', 0.055);
  }

  function spawnBoss() {
    const maxHp = 15200;
    boss = {
      wx: 0,
      wz: -0.05,
      targetWx: 0,
      hp: maxHp,
      maxHp,
      hitFlash: 0,
      stompPhase: 0,
      summonTimer: 2.3,
      orbTimer: 3.1,
      barrelTimer: 6.4,
      barrelDropped: false,
      quipIndex: 0,
      quipTimer: 2.8,
      dead: false,
    };
    bossOrbs = [];
    bossWarnTimer = 2.1;
    sfxBossWarn();
    addShake(10);
    showToast('⚠️ 关底巨尸王压境！', '「周一早会 · 99+ 未读巨尸王」全员集火！', 'boss', 2.6);
    pushLog('👹 关底 Boss「周一早会 · 99+ 未读巨尸王」登场！', 'boss');
  }

  // ===== Reset / Start Run =====
  function resetToPlaying() {
    ensureAudio();
    state = 'playing';
    startOverlay.hidden = true;
    endOverlay.hidden = true;

    playerX = 0;
    targetX = 0;
    playerVelX = 0;
    troops = 4;
    maxTroopsReached = 4;
    weaponLv = 1;
    maxWeaponReached = 1;
    overdriveTimer = 0;
    fireCooldown = 0;
    troopRecoils.fill(0);
    troopLagX.fill(0);

    runQuestions = buildRunQuestions();
    wave = 1;
    wavePhase = 'skirmish';
    waveTimer = 0;
    waveSubSpawns = 0;
    dividerFade = 1;

    kills = 0;
    coins = 0;
    correctCount = 0;
    answeredCount = 0;
    history = [];
    battleLog = [];

    bullets = [];
    zombies = [];
    barrels = [];
    gates = null;
    boss = null;
    bossOrbs = [];
    particles = [];
    skulls = [];
    floatTexts = [];
    fireworks = [];
    defeatCrowd = [];
    shakeMag = 0;
    flashAlpha = 0;
    bannerToast = null;
    bossWarnTimer = 0;
    victoryDelay = 0;

    // Immediate exciting opener!
    const openBarrelLane = Math.random() < 0.5 ? -1 : 1;
    spawnSupplyBarrel(openBarrelLane, 1, { type: 'troops', amount: 4, label: '+4 兵', icon: '🪖' });
    spawnZombiePack(-openBarrelLane, 5, 1, { startZ: 0.05 });
    spawnZombiePack(openBarrelLane, 3, 1, { startZ: 0.14 });

    pushLog('🚀 突围开始！打爆前方红桶抢增援，迎战 6 道阿蓝真相门！', 'good');
    syncHud();
    tone(440, 880, 0.12, 'triangle', 0.07);
  }

  // ===== Squad Firing System =====
  function fireSquadVolley() {
    const w = WEAPONS[weaponLv] || WEAPONS[1];
    const visualShooters = Math.min(troops, 7);
    const effSquad = 1 + (troops - 1) * 0.42;
    const overdriveMult = overdriveTimer > 0 ? 1.28 : 1;
    const perBulletDmg = (w.dmg * effSquad * overdriveMult) / visualShooters;
    const perBarrelDmg = (w.barrelDmg * (1 + (troops - 1) * 0.11) * overdriveMult) / Math.max(1, visualShooters * 0.6);

    const renderedCount = Math.min(troops, 24);
    for (let s = 0; s < visualShooters; s++) {
      const idx = (muzzleCycle + s) % renderedCount;
      troopRecoils[idx] = 1;
      const slot = TROOP_SLOTS[idx];
      const originX = clamp(troopLagX[idx] + slot.ox, -0.88, 0.88);
      const originZ = SQUAD_Z + slot.oz - 0.045;

      const shots = w.shots || 1;
      for (let k = 0; k < shots; k++) {
        const frac = shots === 1 ? 0 : (k / (shots - 1) - 0.5) * 2;
        const spreadVx = frac * w.spread + rand(-0.018, 0.018);
        bullets.push({
          wx: originX + frac * 0.022,
          wz: originZ,
          vx: spreadVx,
          vz: -w.speed,
          dmg: perBulletDmg,
          barrelDmg: perBarrelDmg,
          style: w.style,
          color: overdriveTimer > 0 && w.lv >= 1 ? '#fde047' : w.color,
          glow: w.glow,
          splash: w.splash || 0,
          homing: !!w.homing,
          pierce: w.pierce || 1,
          hitIds: null,
          age: 0,
        });
      }
    }
    muzzleCycle = (muzzleCycle + visualShooters) % Math.max(1, renderedCount);
    sfxShoot(weaponLv);
  }

  // ===== Gate Resolution =====
  function resolveTruthGate(g) {
    g.resolved = true;
    const pickedLeft = playerX < 0;
    const isCorrect = pickedLeft === g.leftOk;
    const chosenWx = pickedLeft ? -0.5 : 0.5;
    const pickedText = pickedLeft ? g.leftText : g.rightText;

    answeredCount++;
    history.push({
      q: g.qObj.q,
      right: g.qObj.right,
      wrong: g.qObj.wrong,
      picked: pickedText,
      ok: isCorrect,
      fact: g.qObj.fact,
    });

    spawnCrystalShards(chosenWx, g.z, isCorrect);

    if (isCorrect) {
      correctCount++;
      sfxGateRight();
      triggerFlash('rgba(250, 204, 21, 1)', 0.44);
      addShake(8);

      // Troop boost!
      const isMultiply = (g.waveNum === 4 || g.waveNum === 6) && troops >= 6;
      const before = troops;
      if (isMultiply) {
        troops = Math.min(30, Math.round(troops * 1.5) + 1);
      } else {
        troops = Math.min(30, troops + (g.waveNum <= 2 ? 4 : 5));
      }
      const gained = troops - before;
      maxTroopsReached = Math.max(maxTroopsReached, troops);

      // Weapon evolution! (If recovered from water pistol Lv0, jump straight to Lv2!)
      let wepMsg = '';
      if (weaponLv === 0) {
        weaponLv = 2;
        wepMsg = `重获 ${WEAPONS[2].icon} ${WEAPONS[2].name}！`;
      } else if (weaponLv < 5) {
        weaponLv++;
        wepMsg = `进化 ${WEAPONS[weaponLv].icon} ${WEAPONS[weaponLv].name}！`;
      } else {
        overdriveTimer = Math.max(overdriveTimer, 5.5);
        wepMsg = '⚡ 6G 满配超载狂暴 5.5s！';
      }
      maxWeaponReached = Math.max(maxWeaponReached, weaponLv);

      // Shockwave pushes & damages zombies near gate!
      zombies.forEach(z => {
        if (Math.abs(z.wz - g.z) < 0.25) {
          z.wz -= 0.12;
          z.hp -= 28;
          z.hitFlash = 1;
        }
      });

      const boostTxt = isMultiply ? `×1.5 (+${gained}兵)` : `+${gained} 兵`;
      spawnFloatText(chosenWx, g.z - 0.04, `${boostTxt} · 武器进化！`, '#4ade80', 18);
      showToast(`✨ ${g.qObj.hitToast}`, `${boostTxt} · ${wepMsg}`, 'good', 2.25);
      pushLog(`✅ Q${g.waveNum}「${g.qObj.q}」答对（${g.qObj.right}）→ ${boostTxt}，${wepMsg}`, 'good');
    } else {
      sfxGateWrong();
      triggerFlash('rgba(239, 68, 68, 1)', 0.56);
      addShake(14);

      // Heavy penalty: -5 or half troops (leaving min 1 so the oncoming Monday horde creates hilarious panic!)
      const drop = Math.max(5, Math.floor(troops * 0.5));
      const before = troops;
      troops = Math.max(1, troops - drop);
      const lost = before - troops;

      // Downgrade straight back to Water Pistol!
      weaponLv = 0;
      overdriveTimer = 0;

      // Unleash angry Monday Punishment Horde immediately!
      spawnZombiePack(0, 7 + g.waveNum * 2, g.waveNum, { startZ: 0.08, spreadZ: 0.18, speedMult: 1.12 });

      spawnFloatText(chosenWx, g.z - 0.04, `-${lost || drop}兵 · 降级水枪！`, '#f87171', 18);
      showToast(`💥 ${g.qObj.missRoast}`, `扣 ${lost || drop} 兵 + 降级💦滋水枪！周一僵尸杀来了！`, 'bad', 2.75);
      pushLog(`❌ Q${g.waveNum}「${g.qObj.q}」错选「${pickedText}」（正解：${g.qObj.right}）→ 降级水枪！`, 'bad');
    }

    syncHud();
    renderBattleLog();
  }

  // ===== End Game (Victory / Defeat) =====
  function finishGame(isWin) {
    if (state === 'victory' || state === 'defeat') return;
    state = isWin ? 'victory' : 'defeat';
    pointerActive = false;
    keys.left = false;
    keys.right = false;

    let rankKey = 'R';
    if (isWin) {
      if (correctCount === 6 || (correctCount >= 5 && troops >= 16)) rankKey = 'UR';
      else if (correctCount >= 4 || maxWeaponReached >= 5) rankKey = 'SSR';
      else rankKey = 'SR';
      sfxVictory();
      // Launch celebration fireworks!
      for (let i = 0; i < 6; i++) {
        fireworks.push({
          x: rand(W * 0.16, W * 0.84),
          y: rand(H * 0.12, H * 0.45),
          delay: i * 0.22,
          burst: false,
          color: ['#fde047', '#38bdf8', '#fb7185', '#4ade80', '#c084fc', '#fb923c'][i % 6],
        });
      }
    } else {
      rankKey = 'R';
      sfxDefeat();
      // Spawn hilarious victory-dancing Monday zombie crowd around the fallen squad!
      const p = worldToScreen(playerX, SQUAD_Z);
      defeatCrowd = [];
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        defeatCrowd.push({
          x: p.x + Math.cos(ang) * rand(28, 76),
          y: p.y + Math.sin(ang) * rand(18, 52),
          phase: rand(0, Math.PI * 2),
          kind: i % 3 === 0 ? 'unread' : 'monday',
        });
      }
    }

    // Update persistent record
    if (RANK_ORDER[rankKey] > RANK_ORDER[record.bestRank]) record.bestRank = rankKey;
    if (isWin) record.wins++;
    if (kills > record.bestKills) record.bestKills = kills;
    if (correctCount > record.bestCorrect) record.bestCorrect = correctCount;
    saveRecord(record);
    syncHud();

    const rankObj = RANKS[rankKey];
    const missed = history.filter(h => !h.ok);
    let reviewHtml = '';
    if (missed.length === 0 && answeredCount > 0) {
      reviewHtml = `
        <div class="br-review-box is-perfect">
          🎯 全题零失误（${correctCount}/${answeredCount}）！你是真正读懂阿蓝的头号铁粉！
        </div>
      `;
    } else if (missed.length > 0) {
      reviewHtml = `
        <div class="br-review-box">
          <div class="br-review-title">📋 阿蓝真相错题复盘（记住下次换 6G 炮！）</div>
          ${missed
            .map(
              m => `<div class="br-review-item">• ${m.q} <s>${m.picked}</s> → <b>${m.right}</b>（${m.fact}）</div>`
            )
            .join('')}
        </div>
      `;
    } else {
      reviewHtml = `
        <div class="br-review-box">
          <div class="br-review-title">💡 战术小贴士</div>
          <div class="br-review-item">• 开局先左右滑动对准红桶狂射抢增援，再选对阿蓝真相大门瞬间起飞！</div>
        </div>
      `;
    }

    endCard.className = `br-card ${isWin ? 'is-victory' : 'is-defeat'}`;
    endCard.innerHTML = `
      <span class="br-end-rank ${rankObj.cls}">${rankObj.title}</span>
      <h2>${isWin ? '🎆 轰爆周一巨尸王！' : '🧟 惨遭周一大军淹没！'}</h2>
      <p class="br-sub">${rankObj.sub}</p>
      <div class="br-end-stats">
        <div class="br-end-stat"><span>答对真相</span><strong>${correctCount}/${answeredCount || 6}</strong></div>
        <div class="br-end-stat"><span>击碎僵尸</span><strong>${kills}</strong></div>
        <div class="br-end-stat"><span>最高兵力</span><strong>×${maxTroopsReached}</strong></div>
      </div>
      ${reviewHtml}
      <button type="button" class="br-fire-btn" id="br-retry-btn">🔫 不服再来一把！</button>
    `;
    endOverlay.hidden = false;
    const retryBtn = endCard.querySelector('#br-retry-btn');
    if (retryBtn) retryBtn.addEventListener('click', resetToPlaying);
  }

  // ===== Simulation Update =====
  function update(dt) {
    time += dt;
    scrollOffset = (scrollOffset + dt * (state === 'defeat' ? 0.08 : 0.92)) % 1;

    // Ambient embers always drift
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      e.y -= e.vy * dt;
      if (e.y < -0.05) {
        e.y = 1.06;
        e.edgeJitter = rand(0.02, 0.14);
      }
    }

    if (shakeMag > 0.1) shakeMag *= Math.pow(0.0018, dt);
    else shakeMag = 0;

    if (flashAlpha > 0.005) flashAlpha = Math.max(0, flashAlpha - dt * 1.35);
    if (bossWarnTimer > 0) bossWarnTimer = Math.max(0, bossWarnTimer - dt);
    if (bannerToast) {
      bannerToast.life -= dt;
      if (bannerToast.life <= 0) bannerToast = null;
    }

    // Idle attract animation on bridge behind Start Card (recreates classic bridge shooter scene live!)
    if (state === 'idle') {
      playerX = Math.sin(time * 0.9) * 0.44;
      for (let i = 0; i < 4; i++) {
        troopLagX[i] += (playerX - troopLagX[i]) * Math.min(1, dt * 14);
        troopRecoils[i] = Math.max(0, troopRecoils[i] - dt * 7);
      }
      fireCooldown -= dt;
      if (fireCooldown <= 0) {
        fireCooldown = 0.28;
        troopRecoils[0] = 1;
        bullets.push({
          wx: playerX,
          wz: SQUAD_Z - 0.045,
          vx: 0,
          vz: -1.65,
          dmg: 1,
          barrelDmg: 0,
          style: 'pistol',
          color: '#fbbf24',
          glow: '#fef08a',
          splash: 0,
          homing: false,
          pierce: 1,
          hitIds: null,
          age: 0,
        });
      }
      for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].wz += bullets[i].vz * dt;
        if (bullets[i].wz < 0.14) bullets.splice(i, 1);
      }
      return;
    }

    // Victory fireworks update
    if (state === 'victory') {
      updateVfx(dt);
      fireworks.forEach(fw => {
        if (!fw.burst) {
          fw.delay -= dt;
          if (fw.delay <= 0) {
            fw.burst = true;
            for (let i = 0; i < 24; i++) {
              const ang = (i / 24) * Math.PI * 2 + rand(-0.1, 0.1);
              const spd = rand(55, 195);
              particles.push({
                x: fw.x,
                y: fw.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                r: rand(2.5, 5.2),
                color: fw.color,
                life: rand(0.6, 1.15),
                maxLife: 1.15,
                gravity: 120,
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
    // 1. Player Movement (Smooth Touch/Pointer + Keyboard)
    const keyDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (keyDir !== 0) {
      targetX = clamp(targetX + keyDir * 1.85 * dt, -0.82, 0.82);
      movedOnce = true;
    }
    const prevX = playerX;
    playerX += (targetX - playerX) * Math.min(1, dt * 18);
    playerX = clamp(playerX, -0.82, 0.82);
    playerVelX = (playerX - prevX) / dt;

    for (let i = 0; i < 24; i++) {
      const followSpeed = i === 0 ? 22 : Math.max(8, 18 - i * 0.42);
      troopLagX[i] += (playerX - troopLagX[i]) * Math.min(1, dt * followSpeed);
      troopRecoils[i] = Math.max(0, troopRecoils[i] - dt * 9.5);
    }

    if (overdriveTimer > 0) {
      overdriveTimer = Math.max(0, overdriveTimer - dt);
      if (overdriveTimer === 0) syncHud();
    }

    // 2. Auto-Fire Weapon System
    const curWep = WEAPONS[weaponLv] || WEAPONS[1];
    const rateMult = overdriveTimer > 0 ? 1.55 : 1;
    fireCooldown -= dt;
    if (fireCooldown <= 0) {
      fireSquadVolley();
      fireCooldown = 1 / (curWep.rate * rateMult);
    }

    // 3. Wave Director (6 Truth Waves -> Boss Arena)
    if (wave <= 6) {
      waveTimer += dt;
      if (wavePhase === 'skirmish') {
        if (waveTimer > 1.75 && waveSubSpawns === 0) {
          waveSubSpawns = 1;
          spawnZombiePack(0, 4 + wave, wave, { startZ: 0.02 });
        }
        if (waveTimer > 3.25) {
          wavePhase = 'gate';
          waveTimer = 0;
          spawnTruthGates(wave);
          // Light flank ahead of gate so gunplay stays spicy without covering answers
          spawnZombiePack(0, 2 + Math.min(3, Math.floor(wave / 2)), wave, { startZ: 0.22, spreadZ: 0.06 });
        }
      } else if (wavePhase === 'gate') {
        if (gates && !gates.resolved) {
          gates.z += gates.vz * dt;
          if (gates.z >= SQUAD_Z - 0.025) {
            resolveTruthGate(gates);
            wavePhase = 'postgate';
            waveTimer = 0;
          }
        }
      } else if (wavePhase === 'postgate') {
        if (waveTimer > 1.25) {
          gates = null;
          wave++;
          waveTimer = 0;
          waveSubSpawns = 0;
          if (wave <= 6) {
            wavePhase = 'skirmish';
            const bLane = Math.random() < 0.5 ? -1 : 1;
            spawnSupplyBarrel(bLane, wave);
            spawnZombiePack(-bLane, 5 + wave, wave, { startZ: 0.03 });
            spawnZombiePack(bLane, 3 + Math.floor(wave / 2), wave, { startZ: 0.14 });
            syncHud();
          } else {
            wavePhase = 'boss_intro';
            spawnBoss();
            syncHud();
          }
        }
      }
    } else {
      // Boss Arena: smoothly retract center concrete barrier!
      dividerFade = Math.max(0, dividerFade - dt * 1.4);
      updateBoss(dt);
    }

    // 4. Bullets Update & Collision
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.age += dt;

      // Lv4 Red Mahjong light homing toward nearest target ahead!
      if (b.homing) {
        let bestWx = null;
        let bestDist = 0.55;
        for (let zIdx = 0; zIdx < zombies.length; zIdx++) {
          const z = zombies[zIdx];
          if (z.wz < b.wz && b.wz - z.wz < 0.45) {
            const d = Math.hypot(z.wx - b.wx, z.wz - b.wz);
            if (d < bestDist) {
              bestDist = d;
              bestWx = z.wx;
            }
          }
        }
        if (bestWx === null && boss && !boss.dead && boss.wz < b.wz) {
          bestWx = boss.wx;
        }
        if (bestWx !== null) {
          b.vx += clamp(bestWx - b.wx, -0.4, 0.4) * 5.8 * dt;
          b.vx = clamp(b.vx, -0.75, 0.75);
        }
      }

      b.wx += b.vx * dt;
      b.wz += b.vz * dt;

      if (b.wz < -0.06 || b.wx < -1.15 || b.wx > 1.15) {
        bullets.splice(i, 1);
        continue;
      }

      let consumed = false;

      // 4a. Hit Red Numbered Weapon Barrels
      for (let j = barrels.length - 1; j >= 0; j--) {
        const br = barrels[j];
        if (Math.abs(b.wx - br.wx) < 0.24 && Math.abs(b.wz - br.wz) < 0.085) {
          br.hp -= b.barrelDmg;
          br.hitFlash = 1;
          br.jiggle = 1;
          sfxBarrelHit();
          spawnParticles(b.wx, b.wz, '#fb923c', 3, 0.6);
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

      // 4b. Hit Zombies
      for (let j = zombies.length - 1; j >= 0; j--) {
        const z = zombies[j];
        if (b.hitIds && b.hitIds.has(z)) continue;
        if (Math.abs(b.wx - z.wx) < z.radius + 0.045 && Math.abs(b.wz - z.wz) < 0.065) {
          applyDamageToZombie(z, j, b.dmg, b.splash, b.color);
          if (b.pierce > 1) {
            b.pierce--;
            if (!b.hitIds) b.hitIds = new Set();
            b.hitIds.add(z);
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

      // 4c. Hit Giant Boss
      if (boss && !boss.dead && boss.wz > -0.02) {
        if (Math.abs(b.wx - boss.wx) < 0.44 && Math.abs(b.wz - boss.wz) < 0.13) {
          boss.hp -= b.dmg;
          boss.hitFlash = 1;
          if (Math.random() < 0.28) {
            spawnParticles(b.wx, b.wz, b.color, 3, 0.75);
          }
          if (Math.random() < 0.14) {
            spawnFloatText(b.wx, b.wz - 0.04, `-${Math.max(1, Math.round(b.dmg))}`, '#fde047', 13);
          }
          if (boss.hp <= 0 && !boss.dead) {
            killBoss();
          }
          bullets.splice(i, 1);
        }
      }
    }

    // 5. Barrels Movement & Squad Collision
    for (let i = barrels.length - 1; i >= 0; i--) {
      const br = barrels[i];
      br.wz += br.vz * dt;
      br.hitFlash = Math.max(0, br.hitFlash - dt * 8);
      br.jiggle = Math.max(0, br.jiggle - dt * 9);

      if (br.wz >= SQUAD_Z - 0.04) {
        // Did squad stand right in front of an uncracked barrel?
        if (Math.abs(br.wx - playerX) < 0.29) {
          const loss = Math.min(2, troops);
          troops = Math.max(0, troops - loss);
          addShake(8);
          sfxTroopHit();
          spawnParticles(br.wx, br.wz, '#ef4444', 14, 1.1);
          spawnFloatText(br.wx, br.wz - 0.05, `空投砸脸 -${loss}兵!`, '#f87171', 15);
          syncHud();
          if (troops <= 0) {
            finishGame(false);
            return;
          }
        }
        barrels.splice(i, 1);
      }
    }

    // 6. Zombies Movement & Squad Breach
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      z.wz += z.speed * dt;
      z.hitFlash = Math.max(0, z.hitFlash - dt * 9);

      // Once zombies pass center divider end (wz > 0.66), they home slightly toward squad!
      if (z.wz > 0.64) {
        z.wx += clamp(playerX - z.wx, -0.45, 0.45) * 1.15 * dt;
      }

      if (z.hp <= 0) {
        killZombie(z, i);
        continue;
      }

      // Check collision with squad!
      const hitWidth = 0.14 + Math.min(troops, 16) * 0.011;
      if (z.wz >= SQUAD_Z - 0.045 && Math.abs(z.wx - playerX) < hitWidth + z.radius) {
        const troopLoss = z.kind === 'unread' ? 2 : 1;
        troops = Math.max(0, troops - troopLoss);
        sfxTroopHit();
        addShake(7);
        triggerFlash('rgba(239, 68, 68, 1)', 0.25);
        spawnParticles(z.wx, z.wz, '#2dd4bf', 10, 0.9);
        spawnFloatText(playerX, SQUAD_Z - 0.07, `-${troopLoss}兵!`, '#f87171', 16);
        zombies.splice(i, 1);
        syncHud();
        if (troops <= 0) {
          finishGame(false);
          return;
        }
        continue;
      }

      if (z.wz > 1.08) {
        zombies.splice(i, 1);
      }
    }

    // 7. Boss Danger Orbs ("突发加会")
    for (let i = bossOrbs.length - 1; i >= 0; i--) {
      const orb = bossOrbs[i];
      orb.wz += orb.vz * dt;
      if (orb.wz >= SQUAD_Z - 0.04 && Math.abs(orb.wx - playerX) < 0.24) {
        const loss = Math.min(2, troops);
        troops = Math.max(0, troops - loss);
        sfxTroopHit();
        addShake(9);
        triggerFlash('rgba(239, 68, 68, 1)', 0.34);
        spawnParticles(orb.wx, orb.wz, '#f43f5e', 16, 1.1);
        spawnFloatText(orb.wx, orb.wz - 0.05, `突发加会 -${loss}兵!`, '#fca5a5', 15);
        bossOrbs.splice(i, 1);
        syncHud();
        if (troops <= 0) {
          finishGame(false);
          return;
        }
        continue;
      }
      if (orb.wz > 1.08) bossOrbs.splice(i, 1);
    }

    // 8. Victory delay after Boss dramatic explosion
    if (boss && boss.dead) {
      victoryDelay -= dt;
      if (Math.random() < 0.35) {
        spawnParticles(boss.wx + rand(-0.35, 0.35), boss.wz + rand(-0.08, 0.08), '#fde047', 8, 1.4);
      }
      if (victoryDelay <= 0) {
        finishGame(true);
        return;
      }
    }

    updateVfx(dt);
  }

  function applyDamageToZombie(z, idx, dmg, splash, color) {
    z.hp -= dmg;
    z.hitFlash = 1;
    if (Math.random() < 0.24) {
      spawnFloatText(z.wx, z.wz - 0.03, `-${Math.max(1, Math.round(dmg))}`, color, 12);
    }
    if (splash && splash > 0) {
      spawnParticles(z.wx, z.wz, '#fb923c', 7, 1.0);
      for (let k = zombies.length - 1; k >= 0; k--) {
        if (k === idx) continue;
        const other = zombies[k];
        if (Math.hypot(other.wx - z.wx, (other.wz - z.wz) * 1.4) < splash) {
          other.hp -= dmg * 0.65;
          other.hitFlash = 1;
        }
      }
    }
    if (z.hp <= 0) {
      killZombie(z, idx);
    }
  }

  function killZombie(z, idx) {
    kills++;
    coins += z.kind === 'unread' ? 5 : 2;
    sfxZombiePop();
    spawnParticles(z.wx, z.wz, z.kind === 'unread' ? '#f43f5e' : '#fb923c', z.kind === 'unread' ? 14 : 8, 0.95);
    spawnDeathSkull(z.wx, z.wz, true);
    if (z.kind === 'unread') {
      spawnFloatText(z.wx, z.wz - 0.04, '99+ 清零!', '#4ade80', 14);
    }
    zombies.splice(idx, 1);
  }

  function collectBarrel(br) {
    sfxBarrelBreak();
    addShake(7);
    triggerFlash('rgba(251, 191, 36, 1)', 0.22);
    spawnParticles(br.wx, br.wz, '#f97316', 18, 1.25);
    spawnParticles(br.wx, br.wz, '#fde047', 12, 1.0);

    const rw = br.reward;
    if (rw.type === 'weapon') {
      if (weaponLv < 5) {
        weaponLv = weaponLv === 0 ? 2 : weaponLv + 1;
        maxWeaponReached = Math.max(maxWeaponReached, weaponLv);
        const nw = WEAPONS[weaponLv];
        spawnFloatText(br.wx, br.wz - 0.05, `${nw.icon} ${nw.name}!`, '#fde047', 17);
        pushLog(`🛢️ 打爆红桶！空投升级 → ${nw.icon} ${nw.name}`, 'good');
      } else {
        overdriveTimer = Math.max(overdriveTimer, 5.5);
        spawnFloatText(br.wx, br.wz - 0.05, '🔥 6G 狂暴 5.5s!', '#fde047', 17);
        pushLog('🛢️ 打爆红桶！6G 轨道炮狂暴射速！', 'good');
      }
    } else if (rw.type === 'troops') {
      const add = rw.amount || 4;
      troops = Math.min(30, troops + add);
      maxTroopsReached = Math.max(maxTroopsReached, troops);
      spawnFloatText(br.wx, br.wz - 0.05, `🪖 增援 +${add} 兵!`, '#4ade80', 17);
      pushLog(`🛢️ 打爆红桶！空投特种兵增援 +${add} 兵`, 'good');
    } else {
      overdriveTimer = Math.max(overdriveTimer, 5.2);
      spawnFloatText(br.wx, br.wz - 0.05, '🔥 狂暴双倍射速!', '#fb923c', 17);
      pushLog('🛢️ 打爆红桶！全队狂暴火力 5 秒！', 'good');
    }
    syncHud();
  }

  function updateBoss(dt) {
    if (!boss || boss.dead) return;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt * 10);
    boss.stompPhase += dt * 4.2;

    // Dramatic entry down to z=0.22, then relentless advance toward squad!
    if (boss.wz < 0.22) {
      boss.wz += 0.14 * dt;
    } else {
      boss.wz += 0.0285 * dt;
      boss.wx = Math.sin(time * 0.72) * 0.24;
    }

    // Periodic funny Boss speech bubbles
    boss.quipTimer -= dt;
    if (boss.quipTimer <= 0) {
      boss.quipTimer = 3.2;
      boss.quipIndex = (boss.quipIndex + 1) % BOSS_QUIPS.length;
    }

    // Summon Monday zombie minions
    boss.summonTimer -= dt;
    if (boss.summonTimer <= 0 && boss.wz >= 0.18) {
      boss.summonTimer = 3.4;
      spawnZombiePack(0, 4, 4, { startZ: boss.wz + 0.05, spreadZ: 0.06, speedMult: 1.05 });
    }

    // Toss dodgeable red "突发加会" shock orb down one lane
    boss.orbTimer -= dt;
    if (boss.orbTimer <= 0 && boss.wz >= 0.22) {
      boss.orbTimer = 3.5;
      const lane = playerX < 0 ? -0.52 : 0.52;
      bossOrbs.push({ wx: lane, wz: boss.wz + 0.08, vz: 0.34, label: '加会!' });
    }

    // Clutch mid-Boss Supply Barrel for dramatic comebacks!
    if (!boss.barrelDropped) {
      boss.barrelTimer -= dt;
      if (boss.barrelTimer <= 0) {
        boss.barrelDropped = true;
        const bLane = playerX < 0 ? 1 : -1;
        spawnSupplyBarrel(bLane, 4, weaponLv < 5 ? { type: 'weapon', label: '武器+1', icon: '⚡' } : { type: 'overdrive', label: '狂暴5s', icon: '🔥' });
      }
    }

    // Boss crushes squad line!
    if (boss.wz >= SQUAD_Z - 0.09) {
      troops = 0;
      addShake(18);
      triggerFlash('rgba(239, 68, 68, 1)', 0.6);
      syncHud();
      finishGame(false);
    }
  }

  function killBoss() {
    boss.dead = true;
    boss.hp = 0;
    victoryDelay = 1.25;
    kills += 25;
    addShake(16);
    triggerFlash('rgba(254, 240, 138, 1)', 0.65);
    sfxBarrelBreak();
    spawnParticles(boss.wx, boss.wz, '#fde047', 38, 1.7);
    spawnParticles(boss.wx, boss.wz, '#fb7185', 28, 1.5);
    for (let i = 0; i < 6; i++) {
      spawnDeathSkull(boss.wx + rand(-0.3, 0.3), boss.wz + rand(-0.08, 0.08), true);
    }
    zombies = [];
    bossOrbs = [];
    showToast('🎆 巨尸王灰飞烟灭！', '「周一早会」已被你的神装火力彻底轰碎！', 'good', 2.4);
    pushLog('🏆 击破关底 Boss「周一早会 · 99+ 未读巨尸王」！', 'boss');
  }

  function updateVfx(dt) {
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

    for (let i = skulls.length - 1; i >= 0; i--) {
      const s = skulls[i];
      s.life -= dt;
      if (s.life <= 0) {
        skulls.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 310 * dt;
      s.rot += s.vrot * dt;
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

  // ===== Canvas 2D High-Craft Renderer =====
  function render() {
    if (W < 10 || H < 10) return;

    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate(rand(-shakeMag, shakeMag), rand(-shakeMag * 0.75, shakeMag * 0.75));
    }

    drawBackdropAndBridge();
    drawCenterDivider();

    // Draw approaching Truth Gates (behind front zombies/bullets? Actually draw gates, then barrels/zombies sorted by depth!)
    if (gates && !gates.resolved) {
      drawTruthGatePair(gates);
    }

    // Depth-sorted world actors (Barrels, Zombies, Boss, Boss Orbs)
    const actors = [];
    barrels.forEach(br => actors.push({ z: br.wz, kind: 'barrel', obj: br }));
    zombies.forEach(z => actors.push({ z: z.wz, kind: 'zombie', obj: z }));
    bossOrbs.forEach(o => actors.push({ z: o.wz, kind: 'orb', obj: o }));
    if (boss && !boss.dead) actors.push({ z: boss.wz, kind: 'boss', obj: boss });
    actors.sort((a, b) => a.z - b.z);

    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.kind === 'barrel') drawRedBarrel(a.obj);
      else if (a.kind === 'zombie') drawZombie(a.obj);
      else if (a.kind === 'orb') drawBossOrb(a.obj);
      else if (a.kind === 'boss') drawBoss(a.obj);
    }

    // Draw bullets & tracer streaks
    drawBullets();

    // Draw Spec-Ops Squad (or funny zombie overwhelm pile on defeat!)
    if (state === 'defeat') {
      drawDefeatSwarm();
    } else {
      drawSquad();
    }

    // Re-draw crisp Gate answer text overlay on top of zombies if gate is approaching so text is ALWAYS 1-second readable!
    if (gates && !gates.resolved) {
      drawTruthGateLabels(gates);
    }

    // Draw particles, cartoon death skulls, floating numbers
    drawParticlesAndSkulls();

    // Edge fiery embers & atmospheric flames (matching the fiery border vibe of the screenshot!)
    drawEdgeEmbers();

    // Top In-Canvas HUD: Question Banner OR Boss HP Bar + Toasts + Bottom Drag Cue
    drawInCanvasOverlays();

    // Screen Hit/Upgrade Flash
    if (flashAlpha > 0.01 && flashColor) {
      ctx.save();
      ctx.globalAlpha = clamp(flashAlpha, 0, 0.75);
      ctx.fillStyle = flashColor;
      ctx.fillRect(-20, -20, W + 40, H + 40);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBackdropAndBridge() {
    // 1. Apocalyptic Dusk Canyon Sides
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#181e1c');
    bgGrad.addColorStop(0.45, '#1f2622');
    bgGrad.addColorStop(1, '#141715');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Parallax ruin girders / foliage silhouettes outside the guardrails
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const z = ((i + scrollOffset) % segs) / segs;
      const p = worldToScreen(0, z);
      const railOutL = p.x - p.hw - 12 * p.s;
      const railOutR = p.x + p.hw + 12 * p.s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(54, 72, 48, 0.42)' : 'rgba(28, 36, 30, 0.52)';
      ctx.beginPath();
      ctx.arc(railOutL - 18 * p.s, p.y, safeR(22 * p.s), 0, Math.PI * 2);
      ctx.arc(railOutR + 18 * p.s, p.y, safeR(22 * p.s), 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Main Bridge Road Trapezoid (Warm weathered stone + terracotta + olive moss like screenshot!)
    const topL = worldToScreen(-1.02, 0);
    const topR = worldToScreen(1.02, 0);
    const botL = worldToScreen(-1.02, 1.06);
    const botR = worldToScreen(1.02, 1.06);

    const roadGrad = ctx.createLinearGradient(0, topL.y, 0, botL.y);
    roadGrad.addColorStop(0, '#5a5343');
    roadGrad.addColorStop(0.35, '#76654f');
    roadGrad.addColorStop(0.75, '#8a6c56');
    roadGrad.addColorStop(1, '#705847');
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(topL.x, 0);
    ctx.lineTo(topR.x, 0);
    ctx.lineTo(botR.x, H + 10);
    ctx.lineTo(botL.x, H + 10);
    ctx.closePath();
    ctx.fill();

    // 3. Scrolling Stone Paving Slabs, Moss Patches & Road Cracks
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topL.x, 0);
    ctx.lineTo(topR.x, 0);
    ctx.lineTo(botR.x, H + 10);
    ctx.lineTo(botL.x, H + 10);
    ctx.closePath();
    ctx.clip();

    const rows = 11;
    for (let i = -1; i < rows; i++) {
      const z0 = (i + scrollOffset) / rows;
      const z1 = (i + 1 + scrollOffset) / rows;
      if (z1 < 0 || z0 > 1.08) continue;
      const p0L = worldToScreen(-1, z0);
      const p0R = worldToScreen(1, z0);

      // Subtle alternating stone slab tint
      if ((i + 100) % 2 === 0) {
        const p1L = worldToScreen(-1, z1);
        const p1R = worldToScreen(1, z1);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.055)';
        ctx.beginPath();
        ctx.moveTo(p0L.x, p0L.y);
        ctx.lineTo(p0R.x, p0R.y);
        ctx.lineTo(p1R.x, p1R.y);
        ctx.lineTo(p1L.x, p1L.y);
        ctx.closePath();
        ctx.fill();
      }

      // Stone slab seam line
      ctx.strokeStyle = 'rgba(34, 24, 18, 0.28)';
      ctx.lineWidth = Math.max(1, 1.6 * p0L.s);
      ctx.beginPath();
      ctx.moveTo(p0L.x, p0L.y);
      ctx.lineTo(p0R.x, p0R.y);
      ctx.stroke();

      // Olive moss patch (direct homage to screenshot's mossy stone bridge!)
      const mossX = ((i * 37) % 14 - 7) * 0.11;
      const mp = worldToScreen(mossX, (z0 + z1) * 0.5);
      ctx.fillStyle = 'rgba(104, 118, 62, 0.28)';
      ctx.beginPath();
      ctx.ellipse(mp.x, mp.y, safeR(32 * mp.s), safeR(13 * mp.s), (i % 3) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle warm sunlit / ember center road glow near bottom
    const glowGrad = ctx.createRadialGradient(W * 0.5, H * 0.85, 4, W * 0.5, H * 0.85, Math.max(12, W * 0.55));
    glowGrad.addColorStop(0, 'rgba(255, 178, 96, 0.14)');
    glowGrad.addColorStop(1, 'rgba(255, 178, 96, 0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 4. Heavy Riveted Steel Guardrails (Left & Right)
    [-1, 1].forEach(side => {
      const innerT = worldToScreen(side * 1.0, 0);
      const outerT = worldToScreen(side * 1.13, 0);
      const innerB = worldToScreen(side * 1.0, 1.06);
      const outerB = worldToScreen(side * 1.13, 1.06);

      ctx.fillStyle = '#2d3741';
      ctx.beginPath();
      ctx.moveTo(innerT.x, 0);
      ctx.lineTo(outerT.x, 0);
      ctx.lineTo(outerB.x, H + 10);
      ctx.lineTo(innerB.x, H + 10);
      ctx.closePath();
      ctx.fill();

      // Inner bright metal rim
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(innerT.x, 0);
      ctx.lineTo(innerB.x, H + 10);
      ctx.stroke();

      // Dark outer ink outline
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(outerT.x, 0);
      ctx.lineTo(outerB.x, H + 10);
      ctx.stroke();

      // Scrolling steel rail cross-brackets
      const postCount = 14;
      for (let i = 0; i < postCount; i++) {
        const z = (i + scrollOffset) / postCount;
        const pIn = worldToScreen(side * 1.0, z);
        const pOut = worldToScreen(side * 1.13, z);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = Math.max(1.5, 2.5 * pIn.s);
        ctx.beginPath();
        ctx.moveTo(pIn.x, pIn.y);
        ctx.lineTo(pOut.x, pOut.y);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc((pIn.x + pOut.x) * 0.5, pIn.y, safeR(2 * pIn.s), 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function drawCenterDivider() {
    if (dividerFade <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = dividerFade;

    // Ends at z = 0.70 right above the squad zone (matching the screenshot!)
    const endZ = 0.7;
    const blocks = 12;
    for (let i = 0; i < blocks; i++) {
      const z0 = ((i + scrollOffset) / blocks) * endZ;
      const z1 = Math.min(endZ, z0 + (endZ / blocks) * 0.86);
      if (z1 <= z0 + 0.005) continue;

      const p0 = worldToScreen(0, z0);
      const p1 = worldToScreen(0, z1);
      const bw0 = 8.5 * p0.s;
      const bw1 = 8.5 * p1.s;

      // Cast shadow
      ctx.fillStyle = 'rgba(10, 14, 20, 0.34)';
      ctx.beginPath();
      ctx.moveTo(p0.x + bw0 * 0.3, p0.y);
      ctx.lineTo(p0.x + bw0 * 1.5, p0.y + 3);
      ctx.lineTo(p1.x + bw1 * 1.5, p1.y + 3);
      ctx.lineTo(p1.x + bw1 * 0.3, p1.y);
      ctx.closePath();
      ctx.fill();

      // Concrete jersey barrier body
      ctx.fillStyle = '#536270';
      ctx.strokeStyle = '#141c24';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(p0.x - bw0, p0.y);
      ctx.lineTo(p0.x + bw0, p0.y);
      ctx.lineTo(p1.x + bw1, p1.y);
      ctx.lineTo(p1.x - bw1, p1.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top ridge bevel highlight
      ctx.fillStyle = '#8fa0b0';
      ctx.beginPath();
      ctx.moveTo(p0.x - bw0 * 0.42, p0.y);
      ctx.lineTo(p0.x + bw0 * 0.42, p0.y);
      ctx.lineTo(p1.x + bw1 * 0.42, p1.y);
      ctx.lineTo(p1.x - bw1 * 0.42, p1.y);
      ctx.closePath();
      ctx.fill();
    }

    // Hazard end bumper at z = endZ
    const pe = worldToScreen(0, endZ);
    const ew = 10 * pe.s;
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pe.x - ew, pe.y - 4 * pe.s, ew * 2, 10 * pe.s, 4);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawTruthGatePair(g) {
    // BOTH gates share the exact same mysterious glowing cyan-indigo crystal style BEFORE crossing (ZERO color spoiler!)
    const sides = [
      { wx: -0.52, text: g.leftText, chosen: playerX < 0 },
      { wx: 0.52, text: g.rightText, chosen: playerX >= 0 },
    ];

    sides.forEach(item => {
      const p = worldToScreen(item.wx, g.z);
      const gw = p.hw * 0.88;
      const gh = 68 * p.s;
      const x = p.x - gw * 0.5;
      const y = p.y - gh * 0.86;
      const r = Math.max(6, 11 * p.s);

      ctx.save();
      // Floor energy reflection
      const refGrad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, Math.max(6, gw * 0.55));
      refGrad.addColorStop(0, item.chosen ? 'rgba(103, 232, 249, 0.45)' : 'rgba(99, 102, 241, 0.25)');
      refGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = refGrad;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4 * p.s, safeR(gw * 0.52), safeR(13 * p.s), 0, 0, Math.PI * 2);
      ctx.fill();

      // Thick glossy icy-crystal outer bevel frame (matching the screenshot's thick crystal portal!)
      const frameGrad = ctx.createLinearGradient(x, y, x + gw, y + gh);
      frameGrad.addColorStop(0, '#cffafe');
      frameGrad.addColorStop(0.35, '#38bdf8');
      frameGrad.addColorStop(0.7, '#0284c7');
      frameGrad.addColorStop(1, '#a5f3fc');
      ctx.fillStyle = frameGrad;
      ctx.strokeStyle = '#0c1b2a';
      ctx.lineWidth = Math.max(2, 3 * p.s);
      ctx.beginPath();
      ctx.roundRect(x, y, gw, gh, r);
      ctx.fill();
      ctx.stroke();

      // Subtle selection halo on the lane the player is currently lined up with!
      if (item.chosen) {
        ctx.strokeStyle = `rgba(254, 240, 138, ${0.65 + 0.3 * Math.sin(time * 10)})`;
        ctx.lineWidth = Math.max(2, 3.2 * p.s);
        ctx.beginPath();
        ctx.roundRect(x - 3, y - 3, gw + 6, gh + 6, r + 2);
        ctx.stroke();
      }

      // Inner translucent mystical indigo-cyan glass pane (identical left & right)
      const pad = 7.5 * p.s;
      const ix = x + pad;
      const iy = y + pad;
      const iw = gw - pad * 2;
      const ih = gh - pad * 2;
      const paneGrad = ctx.createLinearGradient(ix, iy, ix, iy + ih);
      paneGrad.addColorStop(0, 'rgba(37, 99, 235, 0.84)');
      paneGrad.addColorStop(0.5, 'rgba(79, 70, 229, 0.88)');
      paneGrad.addColorStop(1, 'rgba(14, 116, 144, 0.9)');
      ctx.fillStyle = paneGrad;
      ctx.beginPath();
      ctx.roundRect(ix, iy, iw, ih, Math.max(4, r - 4));
      ctx.fill();

      // Diagonal glass specular gleam
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(ix, iy, iw, ih, Math.max(4, r - 4));
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(ix + iw * 0.08, iy);
      ctx.lineTo(ix + iw * 0.34, iy);
      ctx.lineTo(ix + iw * 0.12, iy + ih);
      ctx.lineTo(ix - iw * 0.14, iy + ih);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore();
    });
  }

  function drawTruthGateLabels(g) {
    const sides = [
      { wx: -0.52, text: g.leftText, tag: '左道', chosen: playerX < 0 },
      { wx: 0.52, text: g.rightText, tag: '右道', chosen: playerX >= 0 },
    ];
    sides.forEach(item => {
      const p = worldToScreen(item.wx, g.z);
      const gw = p.hw * 0.88;
      const gh = 68 * p.s;
      const cy = p.y - gh * 0.36;

      ctx.save();
      // Dynamic font size so 2~6 Chinese/English chars ALWAYS fit boldly inside the crystal pane!
      const len = item.text.length;
      const baseSize = len <= 3 ? 25 : len <= 4 ? 21 : len <= 5 ? 18 : 16;
      const fontSize = Math.max(12, Math.round(Math.min(baseSize * p.s, (gw * 0.8) / Math.max(2.6, len * 0.78))));
      ctx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.lineWidth = Math.max(3.5, 5 * p.s);
      ctx.strokeStyle = '#090d1a';
      ctx.lineJoin = 'round';
      const maxTxtW = Math.max(40, gw * 0.82);
      ctx.strokeText(item.text, p.x, cy, maxTxtW);

      ctx.fillStyle = item.chosen ? '#fef08a' : '#ffffff';
      ctx.fillText(item.text, p.x, cy, maxTxtW);

      // Tiny lane cue tag at top of frame
      const tagSize = Math.max(9, Math.round(10 * p.s));
      ctx.font = `800 ${tagSize}px -apple-system, "PingFang SC", sans-serif`;
      ctx.fillStyle = item.chosen ? '#fde047' : '#bae6fd';
      ctx.strokeStyle = '#090d1a';
      ctx.lineWidth = 3;
      ctx.strokeText(item.chosen ? `▼ ${item.tag}` : item.tag, p.x, p.y - gh * 0.78);
      ctx.fillText(item.chosen ? `▼ ${item.tag}` : item.tag, p.x, p.y - gh * 0.78);
      ctx.restore();
    });
  }

  function drawRedBarrel(br) {
    const p = worldToScreen(br.wx, br.wz);
    const jScaleX = 1 + br.jiggle * 0.14;
    const jScaleY = 1 - br.jiggle * 0.11;
    const bw = 62 * p.s * jScaleX;
    const bh = 48 * p.s * jScaleY;
    const x = p.x - bw * 0.5;
    const y = p.y - bh * 0.85;

    ctx.save();
    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4 * p.s, safeR(bw * 0.54), safeR(11 * p.s), 0, 0, Math.PI * 2);
    ctx.fill();

    // Red cylindrical drum body (matching screenshot's iconic red barrel!)
    const bodyGrad = ctx.createLinearGradient(x, y, x + bw, y);
    bodyGrad.addColorStop(0, '#991b1b');
    bodyGrad.addColorStop(0.28, '#ef4444');
    bodyGrad.addColorStop(0.55, '#dc2626');
    bodyGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = br.hitFlash > 0.25 ? '#ffffff' : bodyGrad;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = Math.max(2, 2.8 * p.s);

    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, 8 * p.s);
    ctx.fill();
    ctx.stroke();

    // Glowing fiery top rim
    const topGrad = ctx.createRadialGradient(p.x, y + 3 * p.s, 1, p.x, y + 3 * p.s, Math.max(6, bw * 0.48));
    topGrad.addColorStop(0, '#fef9c3');
    topGrad.addColorStop(0.55, '#fb923c');
    topGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.ellipse(p.x, y + 3 * p.s, safeR(bw * 0.48), safeR(10 * p.s), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Giant bold HP counter number right on barrel front ("39" style!)
    const num = Math.max(1, Math.ceil(br.hp));
    const numSize = Math.max(15, Math.round(25 * p.s));
    ctx.font = `900 ${numSize}px ui-monospace, SFMono-Regular, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3.5, 5 * p.s);
    ctx.strokeStyle = '#090d16';
    ctx.lineJoin = 'round';
    ctx.strokeText(String(num), p.x, y + bh * 0.58);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(num), p.x, y + bh * 0.58);

    // Floating hovering weapon / reinforcement reward badge above barrel top!
    const bob = Math.sin(time * 7) * 4.5 * p.s;
    const rewardY = y - 16 * p.s + bob;

    // Golden aura halo behind floating reward
    const aura = ctx.createRadialGradient(p.x, rewardY, 1, p.x, rewardY, Math.max(6, 24 * p.s));
    aura.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    aura.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(p.x, rewardY, safeR(24 * p.s), 0, Math.PI * 2);
    ctx.fill();

    // Crisp pill showing floating reward (e.g. "🔫 武器+1" or "🪖 +4 兵")
    const pillW = 68 * p.s;
    const pillH = 20 * p.s;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(p.x - pillW * 0.5, rewardY - pillH * 0.5, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 ${Math.max(10, Math.round(11.5 * p.s))}px -apple-system, "PingFang SC", sans-serif`;
    ctx.fillStyle = '#fef08a';
    ctx.fillText(`${br.reward.icon} ${br.reward.label}`, p.x, rewardY + 0.5);

    ctx.restore();
  }

  function drawZombie(z) {
    const p = worldToScreen(z.wx, z.wz);
    const sc = p.s * (z.kind === 'unread' ? 1.24 : z.kind === 'ddl' ? 0.94 : 1.0);
    const bob = Math.abs(Math.sin(time * 9.5 + z.phase)) * 4.5 * sc;
    const sway = Math.sin(time * 9.5 + z.phase) * 0.12;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 2 * sc, safeR(11 * sc), safeR(4.5 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);
    ctx.rotate(sway);

    const flash = z.hitFlash > 0.25;
    const skin = flash ? '#ffffff' : z.kind === 'ddl' ? '#a78bfa' : z.kind === 'unread' ? '#14b8a6' : '#2dd4bf';
    const shirt = flash ? '#ffffff' : z.kind === 'unread' ? '#1e293b' : z.kind === 'ddl' ? '#4c1d95' : '#334155';

    // Legs
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(2, 3.2 * sc);
    ctx.lineCap = 'round';
    const legSwing = Math.sin(time * 10 + z.phase) * 3.5 * sc;
    ctx.beginPath();
    ctx.moveTo(-4 * sc, -4 * sc);
    ctx.lineTo(-4 * sc, 2 * sc + legSwing);
    ctx.moveTo(4 * sc, -4 * sc);
    ctx.lineTo(4 * sc, 2 * sc - legSwing);
    ctx.stroke();

    // Torso
    ctx.fillStyle = shirt;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.5, 2.2 * sc);
    ctx.beginPath();
    ctx.roundRect(-8 * sc, -18 * sc, 16 * sc, 15 * sc, 4 * sc);
    ctx.fill();
    ctx.stroke();

    // Crooked corporate Monday red tie!
    if (!flash) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(0, -16 * sc);
      ctx.lineTo(2.4 * sc, -9 * sc);
      ctx.lineTo(0, -6.5 * sc);
      ctx.lineTo(-2.4 * sc, -9 * sc);
      ctx.closePath();
      ctx.fill();
    }

    // Outstretched zombie arms
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(2, 3.8 * sc);
    ctx.beginPath();
    ctx.moveTo(-8 * sc, -14 * sc);
    ctx.lineTo(-13 * sc, -8 * sc);
    ctx.moveTo(8 * sc, -14 * sc);
    ctx.lineTo(13 * sc, -8 * sc);
    ctx.stroke();
    ctx.strokeStyle = skin;
    ctx.lineWidth = Math.max(1.2, 2.2 * sc);
    ctx.beginPath();
    ctx.moveTo(-8 * sc, -14 * sc);
    ctx.lineTo(-12.5 * sc, -8.5 * sc);
    ctx.moveTo(8 * sc, -14 * sc);
    ctx.lineTo(12.5 * sc, -8.5 * sc);
    ctx.stroke();

    // Round cartoon zombie head
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.5, 2.2 * sc);
    ctx.beginPath();
    ctx.arc(0, -24 * sc, safeR(9.2 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Goofy tired Monday eyes
    if (!flash) {
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(-3.2 * sc, -24.5 * sc, safeR(2.5 * sc), 0, Math.PI * 2);
      ctx.arc(3.2 * sc, -24.5 * sc, safeR(2.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-3.2 * sc, -24.2 * sc, safeR(1.1 * sc), 0, Math.PI * 2);
      ctx.arc(3.2 * sc, -24.2 * sc, safeR(1.1 * sc), 0, Math.PI * 2);
      ctx.fill();
    }

    // Special floating tag: "99+" red unread badge or "DDL" badge!
    if (z.kind === 'unread') {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-12 * sc, -42 * sc, 24 * sc, 11.5 * sc, 6 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.max(8, Math.round(8.5 * sc))}px ui-monospace, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('99+', 0, -36 * sc);
    } else if (z.kind === 'ddl') {
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-11 * sc, -41 * sc, 22 * sc, 10.5 * sc, 4 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.font = `900 ${Math.max(7, Math.round(7.8 * sc))}px ui-monospace, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DDL', 0, -35.6 * sc);
    }

    // Mini HP bar for damaged chunky zombies
    if (z.hp < z.maxHp && z.kind === 'unread') {
      const bw = 24 * sc;
      const ratio = clamp(z.hp / z.maxHp, 0, 1);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(-bw * 0.5, -47 * sc, bw, 3.5 * sc);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-bw * 0.5, -47 * sc, bw * ratio, 3.5 * sc);
    }

    ctx.restore();
  }

  function drawBoss(b) {
    const p = worldToScreen(b.wx, b.wz);
    const sc = p.s * 1.45;
    const stomp = Math.abs(Math.sin(b.stompPhase)) * 7 * sc;
    const flash = b.hitFlash > 0.25;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Massive dark aura shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 8 * sc, safeR(54 * sc), safeR(17 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    // Red danger ring under Boss
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + 0.3 * Math.sin(time * 8)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 8 * sc, safeR(62 * sc), safeR(20 * sc), 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.translate(0, -stomp);

    // Giant armored corporate suit torso
    ctx.fillStyle = flash ? '#ffffff' : '#1e293b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-42 * sc, -74 * sc, 84 * sc, 64 * sc, 14 * sc);
    ctx.fill();
    ctx.stroke();

    // Crimson shoulder pads
    ctx.fillStyle = flash ? '#ffffff' : '#991b1b';
    ctx.beginPath();
    ctx.roundRect(-52 * sc, -72 * sc, 20 * sc, 24 * sc, 8 * sc);
    ctx.roundRect(32 * sc, -72 * sc, 20 * sc, 24 * sc, 8 * sc);
    ctx.fill();
    ctx.stroke();

    // Giant crooked Monday Boss necktie
    if (!flash) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(0, -68 * sc);
      ctx.lineTo(10 * sc, -30 * sc);
      ctx.lineTo(0, -16 * sc);
      ctx.lineTo(-10 * sc, -30 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Slammed giant zombie fists
    const fistY = -20 * sc + Math.sin(b.stompPhase * 2) * 5 * sc;
    ctx.fillStyle = flash ? '#ffffff' : '#0f766e';
    ctx.beginPath();
    ctx.arc(-48 * sc, fistY, safeR(14 * sc), 0, Math.PI * 2);
    ctx.arc(48 * sc, fistY, safeR(14 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Giant Boss Zombie Head
    ctx.fillStyle = flash ? '#ffffff' : '#14b8a6';
    ctx.beginPath();
    ctx.arc(0, -90 * sc, safeR(27 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing angry crimson eyes
    if (!flash) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-10 * sc, -92 * sc, safeR(5.5 * sc), 0, Math.PI * 2);
      ctx.arc(10 * sc, -92 * sc, safeR(5.5 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-10 * sc, -92 * sc, safeR(2.2 * sc), 0, Math.PI * 2);
      ctx.arc(10 * sc, -92 * sc, safeR(2.2 * sc), 0, Math.PI * 2);
      ctx.fill();

      // Angry toothy grin
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.roundRect(-13 * sc, -80 * sc, 26 * sc, 8 * sc, 3 * sc);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      for (let t = -9; t <= 9; t += 6) {
        ctx.fillRect((t - 1.5) * sc, -80 * sc, 3.2 * sc, 4 * sc);
      }
    }

    // Glowing "99+" Neon Crown Badge on Head!
    const hpRatio = clamp(b.hp / b.maxHp, 0, 1);
    const badgeTxt = hpRatio < 0.35 ? '999+!!' : '99+';
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-24 * sc, -130 * sc, 48 * sc, 20 * sc, 10 * sc);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.max(11, Math.round(13 * sc))}px ui-monospace, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, 0, -120 * sc);

    // Speech Bubble Quip
    const quip = BOSS_QUIPS[b.quipIndex] || BOSS_QUIPS[0];
    ctx.font = `800 ${Math.max(10, Math.round(10.5 * sc))}px -apple-system, "PingFang SC", sans-serif`;
    const qw = ctx.measureText(quip).width + 16;
    const qy = -146 * sc;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-qw * 0.5, qy - 10, qw, 20, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillText(quip, 0, qy);

    ctx.restore();
  }

  function drawBossOrb(orb) {
    const p = worldToScreen(orb.wx, orb.wz);
    const r = Math.max(4, 18 * p.s);
    ctx.save();
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, Math.max(4, r * 1.3));
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.5, '#ef4444');
    g.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, safeR(r * 1.3), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, safeR(r * 0.72), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.max(9, Math.round(10 * p.s))}px -apple-system, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(orb.label, p.x, p.y);
    ctx.restore();
  }

  function drawBullets() {
    for (let i = 0; i < bullets.length; i++) {
      const b = bullets[i];
      const p = worldToScreen(b.wx, b.wz);
      const sc = p.s;

      ctx.save();
      if (b.style === 'water') {
        // Comical pale-blue water droplet
        ctx.fillStyle = '#60a5fa';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, safeR(3.5 * sc), safeR(6.2 * sc), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (b.style === 'pistol' || b.style === 'rifle') {
        // Glowing fiery bullet streak (direct match to screenshot's vertical fiery bullets!)
        const len = (b.style === 'rifle' ? 22 : 16) * sc;
        const grad = ctx.createLinearGradient(p.x, p.y - len * 0.5, p.x, p.y + len);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, b.color);
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, safeR((b.style === 'rifle' ? 3.8 : 3.2) * sc), safeR(len * 0.65), 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'drone') {
        // Mini quadcopter / rocket warhead
        ctx.fillStyle = '#fb923c';
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(p.x - 4.5 * sc, p.y - 8 * sc, 9 * sc, 15 * sc, 4 * sc);
        ctx.fill();
        ctx.stroke();
        // Spinning tiny drone rotors
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.x - 9 * sc, p.y - 3 * sc);
        ctx.lineTo(p.x + 9 * sc, p.y - 3 * sc);
        ctx.stroke();
        // Rocket flame tail
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(p.x, p.y + 9 * sc, safeR(3.5 * sc), 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'mahjong') {
        // Glowing white-jade Red Dragon ("中") Mahjong Tile!
        const mw = 11 * sc;
        const mh = 14 * sc;
        ctx.fillStyle = '#fffbeb';
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(p.x - mw * 0.5, p.y - mh * 0.5, mw, mh, 2.5 * sc);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.font = `900 ${Math.max(8, Math.round(9.5 * sc))}px "PingFang SC", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('中', p.x, p.y + 0.5);
      } else {
        // Lv5 6G Piercing Orbital Laser Bolt!
        const len = 32 * sc;
        const lg = ctx.createLinearGradient(p.x, p.y - len * 0.6, p.x, p.y + len * 0.7);
        lg.addColorStop(0, '#ffffff');
        lg.addColorStop(0.3, '#38bdf8');
        lg.addColorStop(0.7, '#818cf8');
        lg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.roundRect(p.x - 3.6 * sc, p.y - len * 0.6, 7.2 * sc, len * 1.2, 4 * sc);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x - 1.3 * sc, p.y - len * 0.5, 2.6 * sc, len * 0.75);
      }
      ctx.restore();
    }
  }

  function drawSquad() {
    const renderedCount = Math.min(troops, 24);
    const baseP = worldToScreen(playerX, SQUAD_Z);

    // Overdrive golden command ring under squad
    if (overdriveTimer > 0 || troops >= 18) {
      ctx.save();
      const ringColor = overdriveTimer > 0 ? 'rgba(250, 204, 21, 0.55)' : 'rgba(56, 189, 248, 0.32)';
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(baseP.x, baseP.y + 12, safeR(44 + renderedCount * 2.1), safeR(15 + renderedCount * 0.45), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw back-to-front so closer troopers overlap cleanly
    const drawOrder = [];
    for (let i = 0; i < renderedCount; i++) {
      const slot = TROOP_SLOTS[i];
      drawOrder.push({ idx: i, wz: SQUAD_Z + slot.oz, wx: clamp(troopLagX[i] + slot.ox, -0.88, 0.88), captain: slot.captain });
    }
    drawOrder.sort((a, b) => a.wz - b.wz);

    const lean = clamp(playerVelX * 0.06, -0.22, 0.22);
    for (let k = 0; k < drawOrder.length; k++) {
      const tr = drawOrder[k];
      const p = worldToScreen(tr.wx, tr.wz);
      const recoil = troopRecoils[tr.idx] || 0;
      const sc = p.s * (tr.captain ? 1.06 : 0.84);
      drawSpecOpsTrooper(p.x, p.y + recoil * 4.5 * sc, sc, lean, recoil, tr.captain);
    }

    // Squad Counter Pill cleanly below formation
    const pillY = Math.min(H - 22, baseP.y + 34 + (renderedCount > 6 ? 16 : 0));
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = weaponLv === 0 ? '#f87171' : '#38bdf8';
    ctx.lineWidth = 1.8;
    const pillText = `🪖 ×${troops}  ${WEAPONS[weaponLv].icon}`;
    ctx.font = '900 12px ui-monospace, "PingFang SC", sans-serif';
    const pw = ctx.measureText(pillText).width + 18;
    ctx.beginPath();
    ctx.roundRect(baseP.x - pw * 0.5, pillY - 11, pw, 22, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = weaponLv === 0 ? '#fecaca' : '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, baseP.x, pillY + 0.5);
    ctx.restore();
  }

  function drawSpecOpsTrooper(x, y, sc, lean, recoil, isCaptain) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 5 * sc, safeR(11 * sc), safeR(4.5 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots / tactical legs (over-the-shoulder rear shooter stance like screenshot!)
    const stride = Math.sin(time * 13 + (isCaptain ? 0 : x)) * 2.5 * sc;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.8 * sc;
    ctx.beginPath();
    ctx.roundRect(-7 * sc, -2 * sc + stride, 5.5 * sc, 9 * sc, 2.5 * sc);
    ctx.roundRect(1.5 * sc, -2 * sc - stride, 5.5 * sc, 9 * sc, 2.5 * sc);
    ctx.fill();
    ctx.stroke();

    // Tactical Torso & Orange Shoulder Trim (tribute to screenshot's commando!)
    ctx.fillStyle = isCaptain ? '#1e293b' : '#27364a';
    ctx.beginPath();
    ctx.roundRect(-9.5 * sc, -19 * sc, 19 * sc, 18 * sc, 5 * sc);
    ctx.fill();
    ctx.stroke();

    // Backpack
    ctx.fillStyle = isCaptain ? '#3b2f2f' : '#334155';
    ctx.beginPath();
    ctx.roundRect(-6.5 * sc, -17 * sc, 13 * sc, 13 * sc, 3 * sc);
    ctx.fill();
    ctx.stroke();

    // Orange tactical shoulder accent
    ctx.fillStyle = isCaptain ? '#f97316' : '#38bdf8';
    ctx.fillRect(-9.5 * sc, -18 * sc, 3.2 * sc, 5 * sc);
    ctx.fillRect(6.3 * sc, -18 * sc, 3.2 * sc, 5 * sc);

    // Weapon Barrel pointing UP on right shoulder
    const w = WEAPONS[weaponLv] || WEAPONS[1];
    ctx.fillStyle = weaponLv === 0 ? '#38bdf8' : weaponLv === 5 ? '#0284c7' : '#475569';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.5 * sc;
    const gunLen = (weaponLv >= 4 ? 22 : weaponLv >= 2 ? 18 : 13) * sc;
    ctx.beginPath();
    ctx.roundRect(4.5 * sc, -15 * sc - gunLen, 5 * sc, gunLen + 4 * sc, 2 * sc);
    ctx.fill();
    ctx.stroke();

    // Muzzle Flash Star when firing!
    if (recoil > 0.45) {
      const fx = 7 * sc;
      const fy = -16 * sc - gunLen;
      const mr = Math.max(4, (7 + recoil * 6) * sc);
      const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, mr);
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(0.45, w.color);
      fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, safeR(mr), 0, Math.PI * 2);
      ctx.fill();
    }

    // Head (Captain Alan with golden hair/cap highlight; squad with tactical helmets)
    ctx.fillStyle = isCaptain ? '#f59e0b' : '#475569';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.9 * sc;
    ctx.beginPath();
    ctx.arc(0, -24.5 * sc, safeR(8.2 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Specular cap/helmet shine
    ctx.fillStyle = isCaptain ? '#fef08a' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(-2.5 * sc, -26.5 * sc, safeR(2.8 * sc), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawDefeatSwarm() {
    // Draw hilarious zombie crowd jumping & surrounding fallen squad!
    defeatCrowd.forEach(c => {
      const bob = Math.abs(Math.sin(time * 9 + c.phase)) * 8;
      ctx.save();
      ctx.translate(c.x, c.y - bob);
      ctx.fillStyle = c.kind === 'unread' ? '#14b8a6' : '#2dd4bf';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -14, safeR(9), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(-8, -6, 16, 13, 4);
      ctx.fill();
      ctx.stroke();
      if (c.kind === 'unread') {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.roundRect(-11, -30, 22, 11, 5);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '900 8px ui-monospace, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('99+', 0, -24.5);
      }
      ctx.restore();
    });
  }

  function drawParticlesAndSkulls() {
    // Particles & crystal shards
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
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
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, safeR(p.r * a), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Cartoon death skulls (with × × eyes!) & flying coins (direct homage to screenshot!)
    for (let i = 0; i < skulls.length; i++) {
      const s = skulls[i];
      const a = clamp(s.life / s.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      const sc = s.scale;
      if (s.kind === 'skull') {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, safeR(7.5 * sc), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // × × eyes
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        [-2.7, 2.7].forEach(ex => {
          ctx.beginPath();
          ctx.moveTo((ex - 1.5) * sc, -2 * sc);
          ctx.lineTo((ex + 1.5) * sc, 1 * sc);
          ctx.moveTo((ex + 1.5) * sc, -2 * sc);
          ctx.lineTo((ex - 1.5) * sc, 1 * sc);
          ctx.stroke();
        });
      } else {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, safeR(5 * sc), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Floating Damage / Boost Numbers
    for (let i = 0; i < floatTexts.length; i++) {
      const ft = floatTexts[i];
      const a = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${ft.size}px -apple-system, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = '#090d16';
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
      const sway = Math.sin(time * 4.5 + e.phase) * 9;
      ctx.save();
      ctx.globalAlpha = e.alpha * (0.55 + 0.45 * Math.sin(time * 6 + e.phase));
      const g = ctx.createRadialGradient(ex + sway, ey, 0.5, ex + sway, ey, Math.max(2, e.size * 2.2));
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.45, '#f97316');
      g.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ex + sway, ey, safeR(e.size * 2.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawInCanvasOverlays() {
    // 1. Permanent Top Super-Short Question Banner during Truth Gate Wave!
    if (state === 'playing' && gates && !gates.resolved) {
      const bw = Math.min(W - 18, 370);
      const bh = 54;
      const bx = (W - bw) * 0.5;
      const by = 10;

      ctx.save();
      ctx.fillStyle = 'rgba(11, 17, 32, 0.9)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 14);
      ctx.fill();
      ctx.stroke();

      // Wave badge pill
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(bx + 10, by + 9, 48, 20, 999);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '900 11px ui-monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Q${gates.waveNum}/6`, bx + 34, by + 19);

      // Ultra-crisp <=12-char Question Text
      ctx.fillStyle = '#fef08a';
      ctx.font = `900 ${W < 360 ? 15 : 17}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(gates.qObj.q, bx + 66, by + 20);

      // Approach progress bar
      const prog = clamp((SQUAD_Z - gates.z) / SQUAD_Z, 0, 1);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.beginPath();
      ctx.roundRect(bx + 10, by + bh - 12, bw - 20, 6, 999);
      ctx.fill();
      ctx.fillStyle = prog < 0.28 ? '#f97316' : '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(bx + 10, by + bh - 12, Math.max(4, (bw - 20) * prog), 6, 999);
      ctx.fill();
      ctx.restore();
    }

    // 2. Boss Top HP Bar
    if (state === 'playing' && boss && !boss.dead) {
      const bw = Math.min(W - 22, 368);
      const bh = 46;
      const bx = (W - bw) * 0.5;
      const by = 10;
      const ratio = clamp(boss.hp / boss.maxHp, 0, 1);

      ctx.save();
      ctx.fillStyle = 'rgba(24, 12, 18, 0.92)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = '900 12.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('👹 周一早会 · 99+ 未读巨尸王', bx + 12, by + 15);

      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 11px ui-monospace, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.ceil(ratio * 100)}%`, bx + bw - 12, by + 15);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.roundRect(bx + 10, by + 27, bw - 20, 11, 999);
      ctx.fill();

      const hpGrad = ctx.createLinearGradient(bx + 10, 0, bx + bw - 10, 0);
      hpGrad.addColorStop(0, '#ef4444');
      hpGrad.addColorStop(0.55, '#f97316');
      hpGrad.addColorStop(1, '#facc15');
      const hpFillW = (bw - 20) * ratio;
      if (hpFillW > 1) {
        ctx.fillStyle = hpGrad;
        ctx.beginPath();
        safeRoundRect(ctx, bx + 10, by + 27, hpFillW, 11, 999);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Dramatic Feedback / Roast Toast Banner
    if (bannerToast) {
      const a = clamp(Math.min(bannerToast.life * 2.5, (bannerToast.maxLife - bannerToast.life) * 8 + 0.2), 0, 1);
      const tw = Math.min(W - 22, 344);
      const th = 54;
      const tx = (W - tw) * 0.5;
      const ty = H * 0.34;
      const border = bannerToast.tone === 'good' ? '#4ade80' : bannerToast.tone === 'boss' ? '#fbbf24' : '#f87171';
      const bg =
        bannerToast.tone === 'good'
          ? 'rgba(10, 36, 26, 0.92)'
          : bannerToast.tone === 'boss'
            ? 'rgba(46, 22, 10, 0.94)'
            : 'rgba(54, 12, 18, 0.94)';

      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, th, 13);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${W < 360 ? 13.5 : 15}px -apple-system, "PingFang SC", sans-serif`;
      ctx.fillText(bannerToast.text, W * 0.5, ty + 20);
      ctx.fillStyle = border;
      ctx.font = '700 11.5px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(bannerToast.sub, W * 0.5, ty + 39);
      ctx.restore();
    }

    // 4. Subtle Bottom Thumb Drag Cue before first move
    if (state === 'playing' && !movedOnce) {
      ctx.save();
      ctx.globalAlpha = 0.72 + 0.22 * Math.sin(time * 5);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(W * 0.5 - 102, H - 32, 204, 22, 999);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 11.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀ 左右滑动瞄准 · 选门突围 ▶', W * 0.5, H - 21);
      ctx.restore();
    }
  }

  // ===== Main RAF Loop (Cleanly pauses when tab hidden!) =====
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

  // ===== Pointer & Keyboard Controls =====
  function mapClientXToWorld(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect || rect.width < 10) return 0;
    const lx = clientX - rect.left;
    const hw = roadHalfW(SQUAD_Z);
    const norm = (lx - rect.width * 0.5) / Math.max(40, hw);
    return clamp(norm, -0.82, 0.82);
  }

  canvas.addEventListener('pointerdown', e => {
    if (state !== 'playing') return;
    ensureAudio();
    pointerActive = true;
    activePointerId = e.pointerId;
    movedOnce = true;
    targetX = mapClientXToWorld(e.clientX);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
  });

  canvas.addEventListener('pointermove', e => {
    if (state !== 'playing') return;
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

  window.addEventListener('keydown', e => {
    if (host.hidden || state !== 'playing') return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = true;
      e.preventDefault();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = true;
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  });

  // ===== UI Buttons =====
  startBtn.addEventListener('click', resetToPlaying);
  restartBtn.addEventListener('click', resetToPlaying);
  sfxBtn.addEventListener('click', () => {
    sfxOn = !sfxOn;
    sfxBtn.classList.toggle('is-off', !sfxOn);
    sfxBtn.textContent = sfxOn ? '🔊 音效' : '🔇 静音';
    if (sfxOn) tone(660, 880, 0.08, 'sine', 0.06);
  });

  // ===== Resize & Tab Visibility Lifecycle =====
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
    if (e.detail === 'bridge-rush') {
      startLoop();
    } else {
      stopLoop();
    }
  });

  // Initial scenic idle preview (shows the iconic crystal gates, red 39 barrel & zombie cluster behind start card!)
  function seedIdleBackdrop() {
    barrels = [
      {
        wx: 0.52,
        wz: 0.16,
        hp: 39,
        maxHp: 39,
        vz: 0,
        reward: { type: 'weapon', label: '武器+1', icon: '🔫' },
        hitFlash: 0,
        jiggle: 0,
        lane: 1,
      },
    ];
    zombies = [];
    for (let i = 0; i < 6; i++) {
      zombies.push({
        wx: 0.25 + (i % 3) * 0.24,
        wz: 0.28 + Math.floor(i / 3) * 0.075,
        hp: 30,
        maxHp: 30,
        speed: 0,
        radius: 0.09,
        kind: i === 1 ? 'unread' : 'monday',
        phase: i * 1.1,
        hitFlash: 0,
        lane: 1,
      });
    }
    gates = {
      z: 0.44,
      vz: 0,
      qObj: QUESTION_BANK[0],
      leftOk: true,
      leftText: '8.7 kg',
      rightText: '3.5 kg',
      resolved: false,
      waveNum: 1,
    };
  }

  // Initial render
  seedIdleBackdrop();
  syncHud();
  renderBattleLog();
  if (!host.hidden) {
    startLoop();
  }
})();
