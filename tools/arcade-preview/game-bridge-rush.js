(() => {
  'use strict';

  const host = document.getElementById('panel-bridge-rush');
  if (!host) return;

  const LS_KEY = 'lj_bridge_rush_v1';

  // ===== 3-Lane World Coordinates =====
  const LANE_CENTERS = [-0.66, 0, 0.66];
  const LANE_BOUNDS = [-1.0, -1 / 3, 1 / 3, 1.0];
  const LANE_NAMES = ['左道', '中道', '右道'];
  const SQUAD_Z = 0.84;
  const MAX_TROOPS = 28;

  function getLaneIndex(wx) {
    if (wx < -1 / 3) return 0;
    if (wx > 1 / 3) return 2;
    return 1;
  }

  // ===== 10 Authentic Alan (Jing Liang) 3-Choice Quick-Quiz Questions (<=12 chars Q, 2~5 chars A) =====
  const QUESTION_BANK = [
    {
      q: '阿蓝的蓝猫多重？',
      right: '8.7kg',
      wrongs: ['3.5kg', '15kg'],
      hitToast: '8.7kg 巨猫认证！火力进化！',
      missRoast: '8.7kg 肥美蓝猫都忘？扣兵降枪！',
      fact: '阿蓝家有一只 8.7 kg 沉甸甸的肥美蓝猫',
    },
    {
      q: '无人机挂树进湖几次？',
      right: '4 次',
      wrongs: ['0 次', '12 次'],
      hitToast: '4次炸机老飞手！蜂群就位！',
      missRoast: '无人机早挂树进湖 4 次啦！',
      fact: '大疆无人机战绩辉煌：挂树进湖共 4 次',
    },
    {
      q: '阿蓝哪种麻将9级？',
      right: '四川麻将',
      wrongs: ['广东麻将', '东北麻将'],
      hitToast: '川麻9级牌神！红中开火！',
      missRoast: '血战到底四川麻将 9 级！扣兵！',
      fact: '阿蓝是四川麻将业余 9 级（立直麻将 8 级）',
    },
    {
      q: '阿蓝十年工作做啥？',
      right: '5G/6G',
      wrongs: ['手机调色', '游戏策划'],
      hitToast: '5G/6G 标准老炮！全频扫射！',
      missRoast: '十年 3GPP 5G/6G 标准人！降级！',
      fact: '在 3GPP 做了十年 5G/6G 通信国际标准',
    },
    {
      q: 'INFP阿蓝回微信？',
      right: '慢半拍',
      wrongs: ['1秒秒回', '从不回'],
      hitToast: '懂行！脑内秒回现实慢半拍！',
      missRoast: '脑内已回但忘了发，慢半拍才对！',
      fact: 'INFP 日常：脑海里秒回完，现实慢半拍',
    },
    {
      q: '荷兰爆款把啥给小孩？',
      right: '无人机',
      wrongs: ['小跑车', '游戏机'],
      hitToast: '荷兰名场面！空投增援！',
      missRoast: '是把无人机手柄交给了小朋友！',
      fact: '荷兰爆款视频里把无人机遥控交给了小朋友',
    },
    {
      q: '武汉追星看哪支乐队？',
      right: '五月天',
      wrongs: ['披头士', '新裤子'],
      hitToast: '倔强开火！五月天战歌起！',
      missRoast: '青春 DNA 呢？当然是五月天！',
      fact: '武汉追星看的是青春回忆五月天演唱会',
    },
    {
      q: '旅行页整理了多少城？',
      right: '92座城',
      wrongs: ['18座城', '300城'],
      hitToast: '92城全球行者！兵力暴涨！',
      missRoast: '足足整理了 92 座城市！',
      fact: '阿蓝旅行足迹页一共整理了 92 座城市',
    },
    {
      q: '阿蓝受过哪种培训？',
      right: '扑克荷官',
      wrongs: ['法餐主厨', '跳伞教练'],
      hitToast: '发牌手精准点射！暴击拉满！',
      missRoast: '是传奇扑克荷官/裁判培训！',
      fact: '毕业后参加过传奇扑克裁判/荷官培训',
    },
    {
      q: '卡尔加里给谁做直播？',
      right: '工程师乐队',
      wrongs: ['冰球决赛', '牛仔大赛'],
      hitToast: '工程师乐队全场热燃！',
      missRoast: '是给通信工程师摇滚乐队做直播！',
      fact: '在卡尔加里为通信工程师摇滚乐队做多机位直播',
    },
  ];

  // ===== 6 Weapon Tiers (Lv0 Water Gun Penalty + Lv1..Lv5 Evolution) =====
  const WEAPONS = [
    {
      lv: 0,
      badge: 'Lv0',
      icon: '💦',
      name: '滋水手枪',
      short: '连错惩罚 · 勉强湿身',
      dmg: 2.6,
      barrelDmg: 0.55,
      rate: 3.0,
      shots: 1,
      spread: 0.03,
      speed: 1.5,
      color: '#60a5fa',
      glow: '#93c5fd',
      style: 'water',
    },
    {
      lv: 1,
      badge: 'Lv1',
      icon: '🔫',
      name: '战术步枪',
      short: '开局标配 · 稳健点射',
      dmg: 6.8,
      barrelDmg: 1.5,
      rate: 4.8,
      shots: 1,
      spread: 0.035,
      speed: 1.85,
      color: '#fbbf24',
      glow: '#fef08a',
      style: 'pistol',
    },
    {
      lv: 2,
      badge: 'Lv2',
      icon: '📷',
      name: '4K 双发步枪',
      short: '双发连射 · 高清弹幕',
      dmg: 6.0,
      barrelDmg: 2.2,
      rate: 5.2,
      shots: 2,
      spread: 0.065,
      speed: 2.0,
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
      dmg: 20.5,
      barrelDmg: 3.1,
      rate: 4.9,
      shots: 1,
      spread: 0.055,
      speed: 1.72,
      splash: 0.24,
      color: '#fb923c',
      glow: '#fed7aa',
      style: 'drone',
    },
    {
      lv: 4,
      badge: 'Lv4',
      icon: '🀄',
      name: '红中跟踪麻将',
      short: '川麻9级 · 三联微跟踪',
      dmg: 8.2,
      barrelDmg: 3.65,
      rate: 5.3,
      shots: 3,
      spread: 0.11,
      speed: 1.92,
      homing: true,
      color: '#fb7185',
      glow: '#ffe4e6',
      style: 'mahjong',
    },
    {
      lv: 5,
      badge: 'Lv5',
      icon: '⚡',
      name: '6G 轨道三联激光炮',
      short: '三联穿透 · 满配清屏',
      dmg: 10.8,
      barrelDmg: 4.5,
      rate: 5.8,
      shots: 3,
      spread: 0.095,
      speed: 2.35,
      pierce: 5,
      color: '#38bdf8',
      glow: '#e0f2fe',
      style: 'laser',
    },
  ];

  const RANK_ORDER = { R: 1, SR: 2, SSR: 3, UR: 4 };
  const RANKS = {
    UR: { code: 'UR', cls: 'br-rank-ur', title: 'UR · 6/6 全对秒杀战神', sub: '6G 轨道炮直接蒸发周一早会，全宇宙最懂阿蓝！' },
    SSR: { code: 'SSR', cls: 'br-rank-ssr', title: 'SSR · 5/6 满配火力王', sub: '红中麻将+激光齐发，周一巨尸王灰飞烟灭！' },
    SR: { code: 'SR', cls: 'br-rank-sr', title: 'SR · 险胜破局者', sub: '顶住 99+ 未读高压，在撞线前极限翻盘！' },
    R: { code: 'R', cls: 'br-rank-r', title: 'R · 被周一淹没', sub: '快记住阿蓝真相，换神枪三车道杀回来！' },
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

  function sfxLaneClick() {
    tone(520, 740, 0.038, 'triangle', 0.032);
  }

  function sfxShoot(lv) {
    const t = performance.now();
    if (t - lastShootSfx < 68) return;
    lastShootSfx = t;
    if (lv === 0) {
      tone(270, 440, 0.05, 'sine', 0.042);
    } else if (lv === 1) {
      tone(350, 120, 0.048, 'triangle', 0.046);
      noiseBurst(0.03, 0.032, 1300);
    } else if (lv === 2) {
      tone(490, 155, 0.042, 'sawtooth', 0.036);
      noiseBurst(0.028, 0.036, 1750);
    } else if (lv === 3) {
      tone(195, 72, 0.09, 'sawtooth', 0.048);
      noiseBurst(0.058, 0.034, 720);
    } else if (lv === 4) {
      tone(1320, 680, 0.036, 'square', 0.032);
      noiseBurst(0.024, 0.036, 2400);
    } else {
      tone(1180, 320, 0.062, 'sawtooth', 0.04);
      tone(740, 1480, 0.044, 'sine', 0.028);
    }
  }

  function sfxZombiePop() {
    const t = performance.now();
    if (t - lastPopSfx < 55) return;
    lastPopSfx = t;
    tone(280, 600, 0.052, 'sine', 0.044);
    tone(900, 1320, 0.042, 'triangle', 0.024, 0.016);
  }

  function sfxBarrelHit() {
    const t = performance.now();
    if (t - lastBarrelSfx < 52) return;
    lastBarrelSfx = t;
    tone(520, 320, 0.036, 'square', 0.032);
  }

  function sfxBarrelBreak() {
    tone(160, 48, 0.24, 'sawtooth', 0.1);
    noiseBurst(0.18, 0.09, 420);
    tone(523.25, 783.99, 0.14, 'triangle', 0.075, 0.06);
    tone(783.99, 1046.5, 0.18, 'sine', 0.075, 0.13);
  }

  function sfxBlueBoost() {
    tone(587.33, 880, 0.12, 'triangle', 0.07, 0);
    tone(880, 1174.66, 0.16, 'sine', 0.075, 0.06);
  }

  function sfxGateRight() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => tone(f, f * 1.02, 0.19, 'triangle', 0.08, idx * 0.052));
    noiseBurst(0.11, 0.042, 2200, 0.04);
  }

  function sfxGateWrong() {
    tone(215, 145, 0.24, 'sawtooth', 0.1, 0);
    tone(175, 110, 0.28, 'sawtooth', 0.1, 0.12);
    noiseBurst(0.22, 0.1, 1800, 0.02);
  }

  function sfxTroopHit() {
    tone(180, 88, 0.11, 'sawtooth', 0.072);
  }

  function sfxBossWarn() {
    tone(145, 110, 0.34, 'sawtooth', 0.095, 0);
    tone(145, 110, 0.34, 'sawtooth', 0.095, 0.38);
    tone(220, 165, 0.42, 'square', 0.058, 0.76);
  }

  function sfxVictory() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    fanfare.forEach((f, i) => tone(f, f, i === fanfare.length - 1 ? 0.42 : 0.15, 'triangle', 0.085, i * 0.09));
    noiseBurst(0.22, 0.068, 1400, 0.1);
    noiseBurst(0.25, 0.058, 1800, 0.42);
  }

  function sfxDefeat() {
    const sad = [392, 369.99, 349.23, 311.13, 261.63];
    sad.forEach((f, i) => tone(f, f * 0.94, i === sad.length - 1 ? 0.5 : 0.19, 'sawtooth', 0.072, i * 0.17));
  }

  // ===== Build Scoped DOM inside #panel-bridge-rush =====
  host.innerHTML = `
    <div class="br-root">
      <div class="br-ribbon">
        <div class="br-brand">
          <span class="br-rank-badge ${RANKS[record.bestRank].cls}" id="br-rank-badge">${record.bestRank}</span>
          <div class="br-title-txt">
            <strong>🔫 向「周一」开炮 · 答案突围桥</strong>
            <small>3 车道单手爽游 · 滑屏或按切道键选对阿蓝真相换神枪</small>
          </div>
        </div>
        <div class="br-hud-pills">
          <span class="br-stat-pill is-weapon" id="br-wep-pill">🔫 Lv1 战术步枪</span>
          <span class="br-stat-pill is-squad" id="br-squad-pill">🪖 <em>×6</em></span>
          <span class="br-stat-pill is-wave" id="br-wave-pill">🌊 <em>1/6</em></span>
          <button type="button" class="br-ctrl-btn" id="br-sfx-btn" aria-label="切换音效">🔊<span class="br-ctrl-lbl"> 音效</span></button>
          <button type="button" class="br-ctrl-btn" id="br-restart-btn" aria-label="重新开始">↺<span class="br-ctrl-lbl"> 重开</span></button>
        </div>
      </div>

      <div class="br-arena">
        <div class="br-stage-col">
          <div class="br-cabinet" id="br-cabinet">
            <canvas class="br-canvas" id="br-canvas"></canvas>

            <div class="br-overlay" id="br-start-overlay">
              <div class="br-card">
                <span class="br-kicker">3-LANE BRIDGE RUSH · 6波3选1 + BOSS</span>
                <h2>向「周一」开炮！</h2>
                <p class="br-sub">3 车道公平爽游！答对阿蓝真相满编神装，答错扣兵降枪迎战周一潮！</p>
                <div class="br-rules">
                  <div class="br-rule-row">
                    <span class="br-rule-ico">👆</span>
                    <div><strong>滑屏拖动</strong>或点下方<strong>左/中/右道大键</strong>，小队全自动扫射</div>
                  </div>
                  <div class="br-rule-row">
                    <span class="br-rule-ico">💎</span>
                    <div>大门前清场护航 <strong>4.8秒从容读题</strong>：选对 +5 兵升神枪，选错降枪刷惩罚潮！</div>
                  </div>
                  <div class="br-rule-row">
                    <span class="br-rule-ico">🛢️</span>
                    <div>轰碎<strong>红色空投桶</strong>抢增援、穿<strong>蓝光门</strong>加速，关底轰爆周一巨尸王！</div>
                  </div>
                </div>
                <button type="button" class="br-fire-btn" id="br-start-btn">🔫 立刻开火（6兵起飞）</button>
                <div class="br-key-hint">单手拇指点键 / 滑屏拖动 · 键盘 ←/→、A/D 或 1/2/3</div>
              </div>
            </div>

            <div class="br-overlay" id="br-end-overlay" hidden>
              <div class="br-card" id="br-end-card"></div>
            </div>
          </div>

          <div class="br-lane-pad" id="br-lane-pad" role="group" aria-label="3车道单手快捷切道">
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

          <div class="br-mobile-strip" id="br-mobile-strip">
            <div class="br-mob-pips" id="br-mob-pips"></div>
            <div class="br-mob-log" id="br-mob-log">3 车道单手开火 · 选对阿蓝真相换神枪！</div>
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
              <div class="br-log-item">6 名特战小兵已就位！轰碎红桶抢增援，迎战 3 选 1 真相大门！</div>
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
  const mobPipsEl = host.querySelector('#br-mob-pips');
  const mobLogEl = host.querySelector('#br-mob-log');

  // ===== Canvas Sizing & Safe Math Helpers =====
  let W = 374;
  let H = 480;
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

  // ===== 2.5D 3-Lane Bridge Projection (Wide & Mobile-Readable) =====
  function roadHalfW(z) {
    const cz = clamp(z, -0.1, 1.15);
    return W * (0.36 + 0.115 * cz);
  }

  function screenY(z) {
    const cz = clamp(z, -0.1, 1.18);
    return H * (0.055 + 0.945 * (0.74 * cz + 0.26 * cz * cz));
  }

  function perspScale(z) {
    const cz = clamp(z, 0, 1.15);
    return 0.62 + 0.44 * cz;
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

  // ===== Tight Single-Lane Squad Formation Offsets (Up to 28 Troopers) =====
  const TROOP_SLOTS = (() => {
    const slots = [{ ox: 0, oz: 0, captain: true }];
    const rows = [
      [[-0.068, 0.015], [0.068, 0.015]],
      [[-0.125, 0.031], [0, 0.033], [0.125, 0.031]],
      [[-0.165, 0.048], [-0.055, 0.05], [0.055, 0.05], [0.165, 0.048]],
      [[-0.19, 0.065], [-0.095, 0.067], [0, 0.068], [0.095, 0.067], [0.19, 0.065]],
      [[-0.15, -0.018], [-0.075, -0.016], [0.075, -0.016], [0.15, -0.018]],
      [[-0.20, 0.016], [0.20, 0.016], [-0.205, 0.038], [0.205, 0.038]],
      [[-0.13, 0.08], [-0.045, 0.082], [0.045, 0.082], [0.13, 0.08], [0, -0.024]],
    ];
    rows.forEach(row => {
      row.forEach(([ox, oz]) => slots.push({ ox, oz, captain: false }));
    });
    return slots.slice(0, MAX_TROOPS);
  })();

  // ===== Ambient Floating Fire Embers along Guardrails =====
  const embers = [];
  for (let i = 0; i < 24; i++) {
    embers.push({
      side: i % 2 === 0 ? -1 : 1,
      edgeJitter: rand(0.015, 0.095),
      y: rand(0, 1),
      vy: rand(0.08, 0.22),
      size: rand(2.0, 5.8),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.45, 0.9),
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
  let lastHighlightedLane = 1;
  let movedOnce = false;
  let troops = 6;
  let maxTroopsReached = 6;
  let weaponLv = 1;
  let maxWeaponReached = 1;
  let overdriveTimer = 0;
  let fireCooldown = 0;
  let muzzleCycle = 0;
  let troopRecoils = new Float32Array(MAX_TROOPS);
  let troopLagX = new Float32Array(MAX_TROOPS);

  let runQuestions = [];
  let wave = 1; // 1..6 quiz waves, 7 = boss
  let wavePhase = 'skirmish'; // 'skirmish' | 'gate' | 'postgate' | 'boss_fight'
  let waveTimer = 0;
  let waveSubSpawns = 0;
  let postGateDuration = 1.15;
  let dividerFade = 1;

  let kills = 0;
  let coins = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let answeredCount = 0;
  let history = [];
  let battleLog = [];

  // Entities
  let bullets = [];
  let zombies = [];
  let barrels = [];
  let bonusGates = []; // single-lane cyan boost archways (+2 兵 / 射速+)
  let gates = null; // { z, vz, qObj, options: [str,str,str], rightLane: 0|1|2, resolved, waveNum }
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
  let bannerToast = null;
  let victoryDelay = 0;

  // Input State
  const keys = { left: false, right: false };
  let pointerActive = false;
  let activePointerId = null;

  // ===== Build 6-Question 3-Choice Run Deck =====
  function buildRunQuestions() {
    const pool = QUESTION_BANK.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, 6);
    let lastLane = -1;
    let sameCount = 0;
    return chosen.map(item => {
      let rightLane = Math.floor(Math.random() * 3);
      if (rightLane === lastLane && sameCount >= 1) {
        rightLane = (rightLane + 1 + Math.floor(Math.random() * 2)) % 3;
      }
      if (rightLane === lastLane) sameCount++;
      else {
        lastLane = rightLane;
        sameCount = 1;
      }
      const wrongs = item.wrongs.slice();
      if (Math.random() < 0.5) [wrongs[0], wrongs[1]] = [wrongs[1], wrongs[0]];
      const options = ['', '', ''];
      options[rightLane] = item.right;
      let wi = 0;
      for (let l = 0; l < 3; l++) {
        if (l !== rightLane) options[l] = wrongs[wi++];
      }
      return { ...item, rightLane, options };
    });
  }

  // ===== HUD, Mobile Strip & Lane Button Sync =====
  function syncLaneButtons(force = false) {
    const curLane = getLaneIndex(playerX);
    if (!force && curLane === lastHighlightedLane) return;
    lastHighlightedLane = curLane;
    for (let i = 0; i < 3; i++) {
      if (laneBtns[i]) laneBtns[i].classList.toggle('is-active', i === curLane);
    }
  }

  function syncGateButtonHints(activeGate) {
    const show = !!(activeGate && !activeGate.resolved && state === 'playing');
    for (let i = 0; i < 3; i++) {
      if (laneBtns[i]) laneBtns[i].classList.toggle('has-ans', show);
      if (laneAnsEls[i]) laneAnsEls[i].textContent = show ? activeGate.options[i] : '';
    }
  }

  function pushLog(text, tone = '') {
    battleLog.unshift({ text, tone });
    if (battleLog.length > 6) battleLog.pop();
    renderBattleLog();
  }

  function renderBattleLog() {
    if (logListEl) {
      logListEl.innerHTML = battleLog
        .map(item => `<div class="br-log-item ${item.tone ? 'is-' + item.tone : ''}">${item.text}</div>`)
        .join('');
    }
    if (accTxtEl) accTxtEl.textContent = `答对 ${correctCount}/${answeredCount}`;
    if (mobLogEl && battleLog.length > 0) {
      const top = battleLog[0];
      mobLogEl.textContent = top.text;
      mobLogEl.className = `br-mob-log${top.tone ? ' is-' + top.tone : ''}`;
    }
  }

  function renderWeaponList() {
    if (weaponsListEl) {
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

    if (mobPipsEl) {
      if (weaponLv === 0) {
        mobPipsEl.innerHTML =
          `<span class="br-mob-pip is-water" title="滋水手枪">💦</span>` +
          WEAPONS.slice(1)
            .map(w => `<span class="br-mob-pip" title="${w.name}">${w.icon}</span>`)
            .join('');
      } else {
        mobPipsEl.innerHTML = WEAPONS.slice(1)
          .map(w => {
            const cls = w.lv === weaponLv ? 'is-now' : w.lv < weaponLv ? 'is-done' : '';
            return `<span class="br-mob-pip ${cls}" title="${w.name}">${w.icon}</span>`;
          })
          .join('');
      }
    }
  }

  function syncHud() {
    const w = WEAPONS[weaponLv] || WEAPONS[1];
    if (wepPillEl) {
      wepPillEl.textContent = `${w.icon} ${w.badge} ${w.name}${overdriveTimer > 0 ? ' 🔥' : ''}`;
      wepPillEl.classList.toggle('is-water', weaponLv === 0);
    }
    if (squadPillEl) {
      squadPillEl.innerHTML = `🪖 <em>×${troops}</em>`;
    }
    if (wavePillEl) {
      wavePillEl.innerHTML = wave <= 6 ? `🌊 <em>${wave}/6</em>` : `👹 <em>BOSS</em>`;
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

  function showToast(text, sub, tone = 'good', duration = 2.0) {
    bannerToast = { text, sub, tone, life: duration, maxLife: duration };
  }

  function triggerFlash(color, alpha) {
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, alpha);
  }

  function addShake(mag) {
    shakeMag = Math.min(18, Math.max(shakeMag, mag));
  }

  // ===== VFX & Spawners =====
  function spawnParticles(wx, wz, color, count, speedScale = 1) {
    const p = worldToScreen(wx, wz);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = rand(32, 160) * speedScale;
      particles.push({
        x: p.x + rand(-8, 8),
        y: p.y + rand(-8, 8),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(15, 62),
        r: rand(2.2, 5.8),
        color,
        life: rand(0.28, 0.65),
        maxLife: 0.65,
        gravity: rand(160, 310),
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
      const spd = rand(60, 250);
      particles.push({
        x: p.x + rand(-36, 36),
        y: p.y + rand(-22, 22),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(30, 105),
        r: rand(3.5, 8.2),
        color: palette[i % palette.length],
        life: rand(0.45, 0.9),
        maxLife: 0.9,
        gravity: 330,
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
      vx: rand(-52, 52),
      vy: rand(-130, -72),
      rot: rand(-0.4, 0.4),
      vrot: rand(-4.5, 4.5),
      life: 0.82,
      maxLife: 0.82,
      kind: 'skull',
      scale: clamp(p.s, 0.72, 1.08),
    });
    if (isCoin) {
      skulls.push({
        x: p.x + rand(-10, 10),
        y: p.y - 4,
        vx: rand(-68, 68),
        vy: rand(-145, -82),
        rot: 0,
        vrot: rand(-7, 7),
        life: 0.74,
        maxLife: 0.74,
        kind: 'coin',
        scale: clamp(p.s, 0.72, 1.02),
      });
    }
  }

  function spawnFloatText(wx, wz, text, color = '#fde047', size = 15) {
    const p = worldToScreen(wx, wz);
    floatTexts.push({
      x: p.x + rand(-8, 8),
      y: p.y - 14,
      vy: -56,
      text,
      color,
      size,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  function spawnLaneZombies(laneIdx, count, wNum, opts = {}) {
    // Strictly stays inside laneIdx (0 = left, 1 = mid, 2 = right)
    const center = LANE_CENTERS[laneIdx];
    const baseHp = opts.hpOverride || (14 + wNum * 8);
    const startZ = opts.startZ !== undefined ? opts.startZ : 0.03;
    const spreadZ = opts.spreadZ !== undefined ? opts.spreadZ : 0.14;
    const speedMult = opts.speedMult || 1;
    const allowSpecial = opts.allowSpecial !== false;

    for (let i = 0; i < count; i++) {
      const wx = clamp(center + rand(-0.17, 0.17), LANE_BOUNDS[laneIdx] + 0.08, LANE_BOUNDS[laneIdx + 1] - 0.08);
      const wz = startZ + (count > 1 ? (i / (count - 1)) * spreadZ : 0) + rand(-0.015, 0.015);
      const roll = Math.random();
      let kind = 'monday';
      let hp = baseHp * rand(0.9, 1.12);
      let speed = (0.128 + wNum * 0.007) * speedMult;
      let radius = 0.095;

      if (opts.forceUnreadCount && i < opts.forceUnreadCount) {
        kind = 'unread';
        hp = baseHp * 1.9;
        speed = (0.12 + wNum * 0.006) * speedMult;
        radius = 0.115;
      } else if (allowSpecial && wNum >= 3 && roll < 0.2) {
        kind = 'unread';
        hp = baseHp * 1.85;
        speed = (0.115 + wNum * 0.006) * speedMult;
        radius = 0.115;
      } else if (allowSpecial && wNum >= 3 && roll > 0.8) {
        kind = 'ddl';
        hp = baseHp * 0.78;
        speed = (0.165 + wNum * 0.008) * speedMult;
        radius = 0.088;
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
        lane: laneIdx,
        isPunish: !!opts.isPunish,
      });
    }
  }

  function spawnPunishmentHorde(wNum, wrongIdx) {
    // High-pressure Monday horde spanning ALL 3 lanes!
    // 1st-2nd mistake: high sweat (2-troop comeback floor); 3rd+ mistake: massive overwhelm tide!
    const perLane = wrongIdx === 1 ? 3 : wrongIdx === 2 ? 4 : 5;
    const hp = wrongIdx === 1 ? 16 + wNum * 5 : wrongIdx === 2 ? 24 + wNum * 7 : 38 + wNum * 11;
    const spd = wrongIdx === 1 ? 1.18 : wrongIdx === 2 ? 1.3 : 1.5;
    const unreads = wrongIdx >= 3 ? 2 : wrongIdx === 2 ? 1 : 0;

    for (let l = 0; l < 3; l++) {
      spawnLaneZombies(l, perLane, wNum, {
        startZ: 0.05,
        spreadZ: 0.22,
        hpOverride: hp,
        speedMult: spd,
        allowSpecial: false,
        forceUnreadCount: unreads,
        isPunish: true,
      });
    }
  }

  function spawnSupplyBarrel(laneIdx, wNum, forceReward = null) {
    const lane = laneIdx !== undefined ? laneIdx : Math.floor(Math.random() * 3);
    let reward = forceReward;
    if (!reward) {
      const pool = [
        { type: 'troops', amount: 3, label: '+3 兵', icon: '🪖' },
        { type: 'overdrive', dur: 4.5, label: '狂暴', icon: '🔥' },
      ];
      if (wNum >= 3 && weaponLv < 5 && Math.random() < 0.35) {
        pool.push({ type: 'weapon', label: '武器+1', icon: '🔫' });
      }
      reward = pool[Math.floor(Math.random() * pool.length)];
    }

    // Calibrated so Wave 1 Lv1+6 troops cracks HP=14 in ~1.5s including bullet flight!
    const hpTable = [14, 14, 22, 30, 40, 50, 58, 24];
    const hpCounter = hpTable[clamp(wNum, 1, 7)] || 32;
    barrels.push({
      lane,
      wx: LANE_CENTERS[lane],
      wz: 0.04,
      hp: hpCounter,
      maxHp: hpCounter,
      vz: 0.125,
      reward,
      hitFlash: 0,
      jiggle: 0,
      warmupSafe: wNum === 1,
    });
  }

  function spawnBonusGate(laneIdx, kind = null) {
    const lane = laneIdx !== undefined ? laneIdx : Math.floor(Math.random() * 3);
    const chosenKind = kind || (Math.random() < 0.58 ? 'troops' : 'rapid');
    bonusGates.push({
      lane,
      wx: LANE_CENTERS[lane],
      wz: 0.03,
      vz: 0.155,
      kind: chosenKind,
      label: chosenKind === 'troops' ? '+2 兵' : '⚡ 射速+',
      triggered: false,
    });
  }

  function escortClearForGate() {
    // Clear close / lingering threats cleanly right before the 3 Truth Gates arrive!
    zombies.forEach(z => spawnParticles(z.wx, z.wz, '#38bdf8', 5, 0.7));
    zombies = [];
    barrels = [];
    bonusGates = [];
  }

  function spawnTruthGates(wNum) {
    const qObj = runQuestions[wNum - 1];
    if (!qObj) return;
    escortClearForGate();

    // Travel from z=0.05 to SQUAD_Z - 0.03 (=0.81), dz = 0.76 -> vz = 0.158 => ~4.81 seconds!
    gates = {
      z: 0.05,
      vz: 0.158,
      qObj,
      rightLane: qObj.rightLane,
      options: qObj.options,
      resolved: false,
      waveNum: wNum,
    };
    syncGateButtonHints(gates);
    tone(587.33, 880, 0.13, 'sine', 0.055);
  }

  function spawnBoss() {
    escortClearForGate();
    const maxHp = 4900;
    boss = {
      wx: 0,
      wz: -0.04,
      hp: maxHp,
      maxHp,
      hitFlash: 0,
      stompPhase: 0,
      summonTimer: 3.8,
      orbTimer: 3.4,
      barrelTimer: 4.2,
      barrelDropped: false,
      quipIndex: 0,
      quipTimer: 2.8,
      dead: false,
    };
    bossOrbs = [];
    sfxBossWarn();
    addShake(10);
    showToast('⚠️ 关底巨尸王压境！', '「周一早会 · 99+ 未读巨尸王」全员集火！', 'boss', 2.5);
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
    troops = 6;
    maxTroopsReached = 6;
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
    postGateDuration = 1.15;
    dividerFade = 1;

    kills = 0;
    coins = 0;
    correctCount = 0;
    wrongCount = 0;
    answeredCount = 0;
    history = [];
    battleLog = [];

    bullets = [];
    zombies = [];
    barrels = [];
    bonusGates = [];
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
    victoryDelay = 0;

    // ===== 4-Second Warmup Protection Opener (0% Death Rate Before Gate 1!) =====
    // 3 super-squishy zombies right ahead in center lane (2-shot pop!) + 1 red +3 barrel in a side lane!
    const barrelLane = Math.random() < 0.5 ? 0 : 2;
    spawnLaneZombies(1, 3, 1, {
      startZ: 0.06,
      spreadZ: 0.14,
      hpOverride: 11,
      speedMult: 0.78,
      allowSpecial: false,
    });
    spawnSupplyBarrel(barrelLane, 1, { type: 'troops', amount: 3, label: '+3 兵', icon: '🪖' });

    syncGateButtonHints(null);
    syncLaneButtons(true);
    pushLog('🚀 6名特战小兵开局！先爽扫热身怪与红桶，准备迎接第 1 道 3选1 真相门！', 'good');
    syncHud();
    tone(440, 880, 0.12, 'triangle', 0.07);
  }

  // ===== Squad Firing System =====
  function fireSquadVolley() {
    const w = WEAPONS[weaponLv] || WEAPONS[1];
    const visualShooters = Math.min(troops, 7);
    const effSquad = 1 + (troops - 1) * 0.28;
    const overdriveMult = overdriveTimer > 0 ? 1.28 : 1;
    const perBulletDmg = (w.dmg * effSquad * overdriveMult) / visualShooters;
    const shots = w.shots || 1;
    const perBarrelDmg = (w.barrelDmg * (1 + (troops - 1) * 0.14) * overdriveMult) / (visualShooters * shots);

    const renderedCount = Math.min(troops, MAX_TROOPS);
    for (let s = 0; s < visualShooters; s++) {
      const idx = (muzzleCycle + s) % renderedCount;
      troopRecoils[idx] = 1;
      const slot = TROOP_SLOTS[idx];
      const originX = clamp(troopLagX[idx] + slot.ox, -0.88, 0.88);
      const originZ = SQUAD_Z + slot.oz - 0.042;

      for (let k = 0; k < shots; k++) {
        const frac = shots === 1 ? 0 : (k / (shots - 1) - 0.5) * 2;
        const spreadVx = frac * w.spread + rand(-0.012, 0.012);
        bullets.push({
          wx: originX + frac * 0.018,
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

  // ===== 3-Choice Truth Gate Resolution =====
  function resolveTruthGate(g) {
    g.resolved = true;
    syncGateButtonHints(null);

    const pickedLane = getLaneIndex(playerX);
    const isCorrect = pickedLane === g.rightLane;
    const chosenWx = LANE_CENTERS[pickedLane];
    const pickedText = g.options[pickedLane];

    answeredCount++;
    history.push({
      q: g.qObj.q,
      right: g.qObj.right,
      picked: pickedText,
      ok: isCorrect,
      fact: g.qObj.fact,
    });

    spawnCrystalShards(chosenWx, g.z, isCorrect);

    if (isCorrect) {
      correctCount++;
      postGateDuration = 1.05;
      sfxGateRight();
      triggerFlash('rgba(250, 204, 21, 1)', 0.44);
      addShake(8);

      const before = troops;
      troops = Math.min(MAX_TROOPS, troops + 5);
      const gained = troops - before;
      maxTroopsReached = Math.max(maxTroopsReached, troops);

      let wepMsg = '';
      if (weaponLv < 5) {
        weaponLv++;
        wepMsg = `升级 ${WEAPONS[weaponLv].icon} ${WEAPONS[weaponLv].name}！`;
      } else {
        overdriveTimer = Math.max(overdriveTimer, 6.0);
        wepMsg = '⚡ 6G 满配超载狂暴 6s！';
      }
      maxWeaponReached = Math.max(maxWeaponReached, weaponLv);

      const troopLabel = gained > 0 ? `+${gained} 兵` : `满编 ×${MAX_TROOPS}`;
      spawnFloatText(chosenWx, g.z - 0.04, `${troopLabel} · 火力进化！`, '#4ade80', 17);
      showToast(`✨ ${g.qObj.hitToast}`, `${troopLabel} · ${wepMsg}`, 'good', 2.0);
      pushLog(`✅ Q${g.waveNum}「${g.qObj.q}」答对（${g.qObj.right}）→ ${troopLabel}，${wepMsg}`, 'good');
    } else {
      wrongCount++;
      // Give the punishment horde enough runway (~3.4s) to genuinely pressure the squad!
      postGateDuration = 3.45;
      sfxGateWrong();
      triggerFlash('rgba(239, 68, 68, 1)', 0.56);
      addShake(14);

      const before = troops;
      const minFloor = wrongCount <= 2 ? 2 : 1;
      troops = Math.max(minFloor, Math.floor(troops * 0.6));
      const lost = Math.max(0, before - troops);

      weaponLv = Math.max(0, weaponLv - 1);
      overdriveTimer = 0;

      spawnPunishmentHorde(g.waveNum, wrongCount);

      const wNow = WEAPONS[weaponLv];
      const floorHint = wrongCount <= 2 && troops === 2 ? '（保底2兵继续拼!）' : '';
      spawnFloatText(chosenWx, g.z - 0.04, `-${lost}兵 · 降级${wNow.badge}!`, '#f87171', 17);
      showToast(`💥 ${g.qObj.missRoast}`, `扣40%兵${floorHint} + 降级${wNow.icon}${wNow.name}！周一惩罚潮来袭！`, 'bad', 2.5);
      pushLog(`❌ Q${g.waveNum} 错选「${pickedText}」（正解：${g.qObj.right}）→ 降为 ${wNow.icon}${wNow.name}！`, 'bad');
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
    syncGateButtonHints(null);

    let rankKey = 'R';
    if (isWin) {
      if (correctCount >= 6) rankKey = 'UR';
      else if (correctCount === 5) rankKey = 'SSR';
      else rankKey = 'SR';
      sfxVictory();
      for (let i = 0; i < 7; i++) {
        fireworks.push({
          x: rand(W * 0.14, W * 0.86),
          y: rand(H * 0.12, H * 0.44),
          delay: i * 0.2,
          burst: false,
          color: ['#fde047', '#38bdf8', '#fb7185', '#4ade80', '#c084fc', '#fb923c'][i % 6],
        });
      }
    } else {
      rankKey = 'R';
      sfxDefeat();
      const p = worldToScreen(playerX, SQUAD_Z);
      defeatCrowd = [];
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        defeatCrowd.push({
          x: clamp(p.x + Math.cos(ang) * rand(24, 68), 24, W - 24),
          y: clamp(p.y + Math.sin(ang) * rand(14, 42), H * 0.55, H - 18),
          phase: rand(0, Math.PI * 2),
          kind: i % 3 === 0 ? 'unread' : 'monday',
        });
      }
    }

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
          🎯 6 题全对零失误！你是全宇宙最懂阿蓝的突围战神！
        </div>
      `;
    } else if (missed.length > 0) {
      reviewHtml = `
        <div class="br-review-box">
          <div class="br-review-title">📋 阿蓝真相错题复盘（记住下次满配 6G 炮！）</div>
          ${missed
            .map(m => `<div class="br-review-item">• ${m.q} <s>${m.picked}</s> → <b>${m.right}</b>（${m.fact}）</div>`)
            .join('')}
        </div>
      `;
    } else {
      reviewHtml = `
        <div class="br-review-box">
          <div class="br-review-title">💡 突围小贴士</div>
          <div class="br-review-item">• 轰碎红色空投桶补兵，穿蓝光增援门提速，3选1稳进正确答案大门！</div>
        </div>
      `;
    }

    endCard.className = `br-card ${isWin ? 'is-victory' : 'is-defeat'}`;
    endCard.innerHTML = `
      <span class="br-end-rank ${rankObj.cls}">${rankObj.title}</span>
      <h2>${isWin ? '🎆 轰爆周一巨尸王！' : '🧟 惨遭周一潮淹没！'}</h2>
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

  // ===== Spawn Skirmish Staggered Across 3 Lanes =====
  function spawnWaveSkirmishStart(wNum) {
    // Shuffle the 3 lanes: 1 lane gets Red Barrel, 1 lane gets Blue Boost Gate (on waves 2,4,6) or Zombies, 1 lane gets Zombies!
    const lanes = [0, 1, 2];
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }
    const barrelLane = lanes[0];
    const boostLane = lanes[1];
    const zombieLane = lanes[2];

    spawnSupplyBarrel(barrelLane, wNum);
    if (wNum % 2 === 0 || (wNum >= 3 && troops < 12)) {
      spawnBonusGate(boostLane, wNum === 4 ? 'rapid' : 'troops');
    } else {
      spawnLaneZombies(boostLane, 3 + Math.floor(wNum / 2), wNum, { startZ: 0.08, spreadZ: 0.14 });
    }
    spawnLaneZombies(zombieLane, 4 + Math.floor(wNum * 0.7), wNum, { startZ: 0.03, spreadZ: 0.15 });
  }

  // ===== Simulation Update =====
  function update(dt) {
    time += dt;
    scrollOffset = (scrollOffset + dt * (state === 'defeat' ? 0.08 : 0.92)) % 1;

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      e.y -= e.vy * dt;
      if (e.y < -0.05) {
        e.y = 1.06;
        e.edgeJitter = rand(0.015, 0.095);
      }
    }

    if (shakeMag > 0.1) shakeMag *= Math.pow(0.0018, dt);
    else shakeMag = 0;

    if (flashAlpha > 0.005) flashAlpha = Math.max(0, flashAlpha - dt * 1.35);
    if (bannerToast) {
      bannerToast.life -= dt;
      if (bannerToast.life <= 0) bannerToast = null;
    }

    // Idle scenic attract animation behind Start Card
    if (state === 'idle') {
      playerX = Math.sin(time * 0.85) * 0.62;
      syncLaneButtons();
      for (let i = 0; i < 6; i++) {
        troopLagX[i] += (playerX - troopLagX[i]) * Math.min(1, dt * 15);
        troopRecoils[i] = Math.max(0, troopRecoils[i] - dt * 7);
      }
      fireCooldown -= dt;
      if (fireCooldown <= 0) {
        fireCooldown = 0.25;
        troopRecoils[0] = 1;
        bullets.push({
          wx: playerX,
          wz: SQUAD_Z - 0.045,
          vx: 0,
          vz: -1.75,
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
        if (bullets[i].wz < 0.15) bullets.splice(i, 1);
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
    // 1. Smooth Dual-Mode Movement (Drag + Thumb Lane Buttons + Keyboard)
    const keyDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (keyDir !== 0) {
      targetX = clamp(targetX + keyDir * 2.1 * dt, -0.76, 0.76);
      movedOnce = true;
    }
    const prevX = playerX;
    playerX += (targetX - playerX) * Math.min(1, dt * 20);
    playerX = clamp(playerX, -0.76, 0.76);
    playerVelX = (playerX - prevX) / dt;
    syncLaneButtons();

    for (let i = 0; i < MAX_TROOPS; i++) {
      const followSpeed = i === 0 ? 24 : Math.max(9, 19 - i * 0.34);
      troopLagX[i] += (playerX - troopLagX[i]) * Math.min(1, dt * followSpeed);
      troopRecoils[i] = Math.max(0, troopRecoils[i] - dt * 9.5);
    }

    if (overdriveTimer > 0) {
      overdriveTimer = Math.max(0, overdriveTimer - dt);
      if (overdriveTimer === 0) syncHud();
    }

    // 2. Auto-Fire Weapon System
    const curWep = WEAPONS[weaponLv] || WEAPONS[1];
    const rateMult = overdriveTimer > 0 ? 1.48 : 1;
    fireCooldown -= dt;
    if (fireCooldown <= 0) {
      fireSquadVolley();
      fireCooldown = 1 / (curWep.rate * rateMult);
    }

    // 3. Wave Director (Wave 1 Warmup + Waves 2..6 Skirmishes + 4.8s Truth Gates -> Boss)
    if (wave <= 6) {
      waveTimer += dt;
      if (wavePhase === 'skirmish') {
        if (wave === 1) {
          // 4-second warmup protection: only 2 more ultra-squishy zombies at 1.6s (total 5!)
          if (waveTimer > 1.6 && waveSubSpawns === 0) {
            waveSubSpawns = 1;
            const sideLane = barrels[0] && barrels[0].lane === 0 ? 2 : 0;
            spawnLaneZombies(sideLane, 2, 1, {
              startZ: 0.04,
              spreadZ: 0.1,
              hpOverride: 12,
              speedMult: 0.78,
              allowSpecial: false,
            });
          }
          if (waveTimer > 4.0) {
            wavePhase = 'gate';
            waveTimer = 0;
            spawnTruthGates(1);
          }
        } else {
          if (waveTimer > 1.9 && waveSubSpawns === 0) {
            waveSubSpawns = 1;
            const l1 = Math.floor(Math.random() * 3);
            const l2 = (l1 + 1 + Math.floor(Math.random() * 2)) % 3;
            spawnLaneZombies(l1, 3 + Math.floor(wave * 0.5), wave, { startZ: 0.03, spreadZ: 0.12 });
            spawnLaneZombies(l2, 2 + Math.floor(wave * 0.4), wave, { startZ: 0.07, spreadZ: 0.12 });
          }
          if (waveTimer > 4.35) {
            wavePhase = 'gate';
            waveTimer = 0;
            spawnTruthGates(wave);
          }
        }
      } else if (wavePhase === 'gate') {
        if (gates && !gates.resolved) {
          gates.z += gates.vz * dt;
          if (gates.z >= SQUAD_Z - 0.03) {
            resolveTruthGate(gates);
            wavePhase = 'postgate';
            waveTimer = 0;
          }
        }
      } else if (wavePhase === 'postgate') {
        if (waveTimer >= postGateDuration) {
          gates = null;
          wave++;
          waveTimer = 0;
          waveSubSpawns = 0;
          if (wave <= 6) {
            wavePhase = 'skirmish';
            spawnWaveSkirmishStart(wave);
            syncHud();
          } else {
            wavePhase = 'boss_fight';
            spawnBoss();
            syncHud();
          }
        }
      }
    } else {
      dividerFade = Math.max(0, dividerFade - dt * 1.4);
      updateBoss(dt);
    }

    // 4. Bullets Update & Collision
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.age += dt;

      // Lv4 Red Dragon Mahjong light homing!
      if (b.homing) {
        let bestWx = null;
        let bestDist = 0.62;
        for (let zIdx = 0; zIdx < zombies.length; zIdx++) {
          const z = zombies[zIdx];
          if (z.wz < b.wz && b.wz - z.wz < 0.5) {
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
          b.vx += clamp(bestWx - b.wx, -0.45, 0.45) * 6.5 * dt;
          b.vx = clamp(b.vx, -0.82, 0.82);
        }
      }

      b.wx += b.vx * dt;
      b.wz += b.vz * dt;

      if (b.wz < -0.06 || b.wx < -1.12 || b.wx > 1.12) {
        bullets.splice(i, 1);
        continue;
      }

      let consumed = false;

      // 4a. Hit Red Numbered Supply Barrels
      for (let j = barrels.length - 1; j >= 0; j--) {
        const br = barrels[j];
        if (Math.abs(b.wx - br.wx) < 0.25 && Math.abs(b.wz - br.wz) < 0.085) {
          br.hp -= b.barrelDmg;
          br.hitFlash = 1;
          br.jiggle = 1;
          sfxBarrelHit();
          if (Math.random() < 0.45) spawnParticles(b.wx, b.wz, '#fb923c', 2, 0.55);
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
        if (Math.abs(b.wx - z.wx) < z.radius + 0.055 && Math.abs(b.wz - z.wz) < 0.068) {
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
        if (Math.abs(b.wx - boss.wx) < 0.46 && Math.abs(b.wz - boss.wz) < 0.14) {
          boss.hp -= b.dmg;
          boss.hitFlash = 1;
          if (Math.random() < 0.26) spawnParticles(b.wx, b.wz, b.color, 3, 0.75);
          if (Math.random() < 0.14) {
            spawnFloatText(b.wx, b.wz - 0.04, `-${Math.max(1, Math.round(b.dmg))}`, '#fde047', 13);
          }
          if (boss.hp <= 0 && !boss.dead) killBoss();
          bullets.splice(i, 1);
        }
      }
    }

    // 5. Blue Reinforcement Gates Update & Pickup
    for (let i = bonusGates.length - 1; i >= 0; i--) {
      const bg = bonusGates[i];
      bg.wz += bg.vz * dt;
      if (!bg.triggered && bg.wz >= SQUAD_Z - 0.045) {
        bg.triggered = true;
        if (getLaneIndex(playerX) === bg.lane || Math.abs(bg.wx - playerX) < 0.28) {
          sfxBlueBoost();
          triggerFlash('rgba(56, 189, 248, 1)', 0.2);
          spawnParticles(bg.wx, bg.wz, '#38bdf8', 16, 1.1);
          if (bg.kind === 'troops') {
            const before = troops;
            troops = Math.min(MAX_TROOPS, troops + 2);
            const got = troops - before;
            maxTroopsReached = Math.max(maxTroopsReached, troops);
            spawnFloatText(bg.wx, bg.wz - 0.05, got > 0 ? `🪖 +${got} 兵!` : '🪖 满编!', '#4ade80', 17);
            pushLog(`🔵 穿过蓝光增援门 → 兵力 +${got || 2}！`, 'good');
          } else {
            overdriveTimer = Math.max(overdriveTimer, 3.8);
            spawnFloatText(bg.wx, bg.wz - 0.05, '⚡ 射速狂飙!', '#38bdf8', 17);
            pushLog('🔵 穿过蓝光增援门 → 全队射速狂飙 3.8s！', 'good');
          }
          syncHud();
        }
        bonusGates.splice(i, 1);
      } else if (bg.wz > 1.05) {
        bonusGates.splice(i, 1);
      }
    }

    // 6. Barrels Movement & Squad Collision
    for (let i = barrels.length - 1; i >= 0; i--) {
      const br = barrels[i];
      br.wz += br.vz * dt;
      br.hitFlash = Math.max(0, br.hitFlash - dt * 8);
      br.jiggle = Math.max(0, br.jiggle - dt * 9);

      if (br.wz >= SQUAD_Z - 0.04) {
        if (Math.abs(br.wx - playerX) < 0.26) {
          spawnParticles(br.wx, br.wz, '#ef4444', 12, 1.0);
          if (!br.warmupSafe && troops > 2) {
            troops = Math.max(2, troops - 1);
            addShake(6);
            sfxTroopHit();
            spawnFloatText(br.wx, br.wz - 0.05, '空投擦碰 -1兵', '#fca5a5', 14);
            syncHud();
          }
        }
        barrels.splice(i, 1);
      }
    }

    // 7. Zombies Movement & Squad Collision (Lane-Respecting Fair 3-Lane Physics!)
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      z.wz += z.speed * dt;
      z.hitFlash = Math.max(0, z.hitFlash - dt * 9);

      // Gentle wobble strictly within own lane (never unfairly teleports across lanes!)
      const lMin = LANE_BOUNDS[z.lane] + 0.08;
      const lMax = LANE_BOUNDS[z.lane + 1] - 0.08;
      if (z.wz > 0.62 && getLaneIndex(playerX) === z.lane) {
        z.wx += clamp(playerX - z.wx, -0.35, 0.35) * 1.4 * dt;
      }
      z.wx = clamp(z.wx, lMin, lMax);

      if (z.hp <= 0) {
        killZombie(z, i);
        continue;
      }

      const sameLane = getLaneIndex(playerX) === z.lane;
      const hitDist = 0.16 + Math.min(troops, 16) * 0.006;
      if (z.wz >= SQUAD_Z - 0.045 && (sameLane || Math.abs(z.wx - playerX) < hitDist)) {
        const troopLoss = z.kind === 'unread' ? 2 : 1;
        // First 2 mistakes guarantee at least 2 troops survive to fight back (zero sudden unfair instant-kill!)
        if (wrongCount <= 2 && wave <= 6 && troops - troopLoss < 2) {
          troops = Math.max(2, troops - 1);
        } else {
          troops = Math.max(0, troops - troopLoss);
        }
        sfxTroopHit();
        addShake(7);
        triggerFlash('rgba(239, 68, 68, 1)', 0.24);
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

      if (z.wz > 1.08) zombies.splice(i, 1);
    }

    // 8. Boss Danger Orbs ("突发加会")
    for (let i = bossOrbs.length - 1; i >= 0; i--) {
      const orb = bossOrbs[i];
      orb.wz += orb.vz * dt;
      if (orb.wz >= SQUAD_Z - 0.04 && Math.abs(orb.wx - playerX) < 0.25) {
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

    // 9. Victory delay after Boss explosion
    if (boss && boss.dead) {
      victoryDelay -= dt;
      if (Math.random() < 0.38) {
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
          other.hp -= dmg * 0.68;
          other.hitFlash = 1;
        }
      }
    }
    if (z.hp <= 0) killZombie(z, idx);
  }

  function killZombie(z, idx) {
    kills++;
    coins += z.kind === 'unread' ? 5 : 2;
    sfxZombiePop();
    spawnParticles(z.wx, z.wz, z.kind === 'unread' ? '#f43f5e' : '#fb923c', z.kind === 'unread' ? 13 : 8, 0.95);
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
        weaponLv++;
        maxWeaponReached = Math.max(maxWeaponReached, weaponLv);
        const nw = WEAPONS[weaponLv];
        spawnFloatText(br.wx, br.wz - 0.05, `${nw.icon} ${nw.name}!`, '#fde047', 17);
        pushLog(`🛢️ 轰碎红桶！空投升级 → ${nw.icon} ${nw.name}`, 'good');
      } else {
        overdriveTimer = Math.max(overdriveTimer, 5.2);
        spawnFloatText(br.wx, br.wz - 0.05, '🔥 6G 狂暴 5.2s!', '#fde047', 17);
        pushLog('🛢️ 轰碎红桶！6G 轨道炮狂暴射速！', 'good');
      }
    } else if (rw.type === 'troops') {
      const add = rw.amount || 3;
      const before = troops;
      troops = Math.min(MAX_TROOPS, troops + add);
      const got = troops - before;
      maxTroopsReached = Math.max(maxTroopsReached, troops);
      spawnFloatText(br.wx, br.wz - 0.05, got > 0 ? `🪖 增援 +${got} 兵!` : '🪖 满编火力!', '#4ade80', 17);
      pushLog(`🛢️ 轰碎红桶！特种兵增援 +${got || add} 兵`, 'good');
    } else {
      const dur = rw.dur || 4.8;
      overdriveTimer = Math.max(overdriveTimer, dur);
      spawnFloatText(br.wx, br.wz - 0.05, `🔥 狂暴 ${dur.toFixed(0)}秒!`, '#fb923c', 17);
      pushLog(`🛢️ 轰碎红桶！全队狂暴火力 ${dur.toFixed(0)} 秒！`, 'good');
    }
    syncHud();
  }

  function updateBoss(dt) {
    if (!boss || boss.dead) return;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt * 10);
    boss.stompPhase += dt * 4.2;

    if (boss.wz < 0.2) {
      boss.wz += 0.14 * dt;
    } else {
      boss.wz += 0.0235 * dt;
      boss.wx = Math.sin(time * 0.68) * 0.22;
    }

    boss.quipTimer -= dt;
    if (boss.quipTimer <= 0) {
      boss.quipTimer = 3.2;
      boss.quipIndex = (boss.quipIndex + 1) % BOSS_QUIPS.length;
    }

    // Light Monday minions (squishy & fun to pop!)
    boss.summonTimer -= dt;
    if (boss.summonTimer <= 0 && boss.wz >= 0.18) {
      boss.summonTimer = 4.5;
      for (let l = 0; l < 3; l++) {
        spawnLaneZombies(l, 1, 3, {
          startZ: boss.wz + 0.05,
          spreadZ: 0.04,
          hpOverride: 34,
          speedMult: 0.98,
          allowSpecial: false,
        });
      }
    }

    // Dodgeable red "突发加会" orb aimed at player's current lane
    boss.orbTimer -= dt;
    if (boss.orbTimer <= 0 && boss.wz >= 0.21) {
      boss.orbTimer = 3.6;
      const laneIdx = getLaneIndex(playerX);
      bossOrbs.push({ wx: LANE_CENTERS[laneIdx], wz: boss.wz + 0.08, vz: 0.31, label: '加会!' });
    }

    // Mid-Boss clutch barrel for exciting comebacks!
    if (!boss.barrelDropped) {
      boss.barrelTimer -= dt;
      if (boss.barrelTimer <= 0) {
        boss.barrelDropped = true;
        const curL = getLaneIndex(playerX);
        const bLane = curL === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1;
        spawnSupplyBarrel(
          bLane,
          7,
          weaponLv < 5 ? { type: 'weapon', label: '武器+1', icon: '⚡' } : { type: 'overdrive', dur: 5, label: '狂暴5s', icon: '🔥' }
        );
      }
    }

    if (boss.wz >= SQUAD_Z - 0.095) {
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

  // ===== Canvas 2D High-Craft 3-Lane Renderer =====
  function render() {
    if (W < 10 || H < 10) return;

    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate(rand(-shakeMag, shakeMag), rand(-shakeMag * 0.75, shakeMag * 0.75));
    }

    drawBackdropAndBridge();
    drawLaneDividers();

    if (gates && !gates.resolved) {
      drawTruthGates3(gates);
    }

    // Depth-sorted world actors
    const actors = [];
    bonusGates.forEach(bg => actors.push({ z: bg.wz, kind: 'bonusGate', obj: bg }));
    barrels.forEach(br => actors.push({ z: br.wz, kind: 'barrel', obj: br }));
    zombies.forEach(z => actors.push({ z: z.wz, kind: 'zombie', obj: z }));
    bossOrbs.forEach(o => actors.push({ z: o.wz, kind: 'orb', obj: o }));
    if (boss && !boss.dead) actors.push({ z: boss.wz, kind: 'boss', obj: boss });
    actors.sort((a, b) => a.z - b.z);

    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.kind === 'bonusGate') drawBonusGate(a.obj);
      else if (a.kind === 'barrel') drawRedBarrel(a.obj);
      else if (a.kind === 'zombie') drawZombie(a.obj);
      else if (a.kind === 'orb') drawBossOrb(a.obj);
      else if (a.kind === 'boss') drawBoss(a.obj);
    }

    drawBullets();

    if (state === 'defeat') drawDefeatSwarm();
    else drawSquad();

    if (gates && !gates.resolved) {
      drawTruthGateLabels3(gates);
    }

    drawParticlesAndSkulls();
    drawEdgeEmbers();
    drawInCanvasOverlays();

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
    bgGrad.addColorStop(0, '#161d1b');
    bgGrad.addColorStop(0.5, '#1e2623');
    bgGrad.addColorStop(1, '#121614');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Main 3-Lane Steel & Stone Bridge Trapezoid
    const topL = worldToScreen(-1.0, 0);
    const topR = worldToScreen(1.0, 0);
    const botL = worldToScreen(-1.0, 1.06);
    const botR = worldToScreen(1.0, 1.06);

    const roadGrad = ctx.createLinearGradient(0, topL.y, 0, botL.y);
    roadGrad.addColorStop(0, '#555043');
    roadGrad.addColorStop(0.35, '#726350');
    roadGrad.addColorStop(0.75, '#856955');
    roadGrad.addColorStop(1, '#6a5445');
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(topL.x, 0);
    ctx.lineTo(topR.x, 0);
    ctx.lineTo(botR.x, H + 10);
    ctx.lineTo(botL.x, H + 10);
    ctx.closePath();
    ctx.fill();

    // 3. Clipped Road Details: Slabs + Moss + Active Lane Highlight Band!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topL.x, 0);
    ctx.lineTo(topR.x, 0);
    ctx.lineTo(botR.x, H + 10);
    ctx.lineTo(botL.x, H + 10);
    ctx.closePath();
    ctx.clip();

    // Active Lane Luminous Highlight Corridor
    const curLane = getLaneIndex(playerX);
    const l0 = LANE_BOUNDS[curLane];
    const l1 = LANE_BOUNDS[curLane + 1];
    const lt0 = worldToScreen(l0, 0);
    const lt1 = worldToScreen(l1, 0);
    const lb0 = worldToScreen(l0, 1.06);
    const lb1 = worldToScreen(l1, 1.06);
    const gateLive = !!(gates && !gates.resolved);
    const hlGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (gateLive) {
      hlGrad.addColorStop(0, 'rgba(250, 204, 21, 0.09)');
      hlGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.16)');
      hlGrad.addColorStop(1, 'rgba(250, 204, 21, 0.24)');
    } else {
      hlGrad.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
      hlGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.11)');
      hlGrad.addColorStop(1, 'rgba(251, 191, 36, 0.15)');
    }
    ctx.fillStyle = hlGrad;
    ctx.beginPath();
    ctx.moveTo(lt0.x, 0);
    ctx.lineTo(lt1.x, 0);
    ctx.lineTo(lb1.x, H + 10);
    ctx.lineTo(lb0.x, H + 10);
    ctx.closePath();
    ctx.fill();

    // Scrolling Stone Slabs & Moss Patches
    const rows = 11;
    for (let i = -1; i < rows; i++) {
      const z0 = (i + scrollOffset) / rows;
      const z1 = (i + 1 + scrollOffset) / rows;
      if (z1 < 0 || z0 > 1.08) continue;
      const p0L = worldToScreen(-1, z0);
      const p0R = worldToScreen(1, z0);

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

      ctx.strokeStyle = 'rgba(34, 24, 18, 0.26)';
      ctx.lineWidth = Math.max(1, 1.5 * p0L.s);
      ctx.beginPath();
      ctx.moveTo(p0L.x, p0L.y);
      ctx.lineTo(p0R.x, p0R.y);
      ctx.stroke();

      const mossX = ((i * 37) % 14 - 7) * 0.12;
      const mp = worldToScreen(mossX, (z0 + z1) * 0.5);
      ctx.fillStyle = 'rgba(104, 118, 62, 0.25)';
      ctx.beginPath();
      ctx.ellipse(mp.x, mp.y, safeR(26 * mp.s), safeR(10 * mp.s), (i % 3) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle glowing forward chevrons in active lane during Truth Gate approach
    if (gateLive && state === 'playing') {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.28)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let c = 0; c < 3; c++) {
        const cz = clamp(SQUAD_Z - 0.07 - ((c * 0.12 + (time * 0.35) % 0.12)), gates.z + 0.03, SQUAD_Z - 0.05);
        if (cz <= gates.z + 0.04) continue;
        const cp = worldToScreen(LANE_CENTERS[curLane], cz);
        const cw = 13 * cp.s;
        ctx.beginPath();
        ctx.moveTo(cp.x - cw, cp.y + 5 * cp.s);
        ctx.lineTo(cp.x, cp.y - 4 * cp.s);
        ctx.lineTo(cp.x + cw, cp.y + 5 * cp.s);
        ctx.stroke();
      }
    }

    ctx.restore();

    // 4. Heavy Riveted Steel Guardrails (Left & Right)
    [-1, 1].forEach(side => {
      const innerT = worldToScreen(side * 1.0, 0);
      const outerT = worldToScreen(side * 1.09, 0);
      const innerB = worldToScreen(side * 1.0, 1.06);
      const outerB = worldToScreen(side * 1.09, 1.06);

      ctx.fillStyle = '#2a3440';
      ctx.beginPath();
      ctx.moveTo(innerT.x, 0);
      ctx.lineTo(outerT.x, 0);
      ctx.lineTo(outerB.x, H + 10);
      ctx.lineTo(innerB.x, H + 10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(innerT.x, 0);
      ctx.lineTo(innerB.x, H + 10);
      ctx.stroke();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(outerT.x, 0);
      ctx.lineTo(outerB.x, H + 10);
      ctx.stroke();

      const postCount = 13;
      for (let i = 0; i < postCount; i++) {
        const z = (i + scrollOffset) / postCount;
        const pIn = worldToScreen(side * 1.0, z);
        const pOut = worldToScreen(side * 1.09, z);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = Math.max(1.4, 2.2 * pIn.s);
        ctx.beginPath();
        ctx.moveTo(pIn.x, pIn.y);
        ctx.lineTo(pOut.x, pOut.y);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc((pIn.x + pOut.x) * 0.5, pIn.y, safeR(1.8 * pIn.s), 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function drawLaneDividers() {
    if (dividerFade <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = dividerFade;

    // 2 low-profile dividers at wx = -1/3 and wx = +1/3 clearly framing Left / Mid / Right lanes!
    const divXs = [-1 / 3, 1 / 3];
    const endZ = 0.72;
    const blocks = 12;

    divXs.forEach(dx => {
      for (let i = 0; i < blocks; i++) {
        const z0 = ((i + scrollOffset) / blocks) * endZ;
        const z1 = Math.min(endZ, z0 + (endZ / blocks) * 0.84);
        if (z1 <= z0 + 0.005) continue;

        const p0 = worldToScreen(dx, z0);
        const p1 = worldToScreen(dx, z1);
        const bw0 = 4.2 * p0.s;
        const bw1 = 4.2 * p1.s;

        // Subtle cast shadow
        ctx.fillStyle = 'rgba(10, 14, 20, 0.3)';
        ctx.beginPath();
        ctx.moveTo(p0.x + bw0 * 0.3, p0.y);
        ctx.lineTo(p0.x + bw0 * 1.6, p0.y + 2);
        ctx.lineTo(p1.x + bw1 * 1.6, p1.y + 2);
        ctx.lineTo(p1.x + bw1 * 0.3, p1.y);
        ctx.closePath();
        ctx.fill();

        // Low concrete-steel curb body
        ctx.fillStyle = '#4e5d6c';
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p0.x - bw0, p0.y);
        ctx.lineTo(p0.x + bw0, p0.y);
        ctx.lineTo(p1.x + bw1, p1.y);
        ctx.lineTo(p1.x - bw1, p1.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp top specular ridge
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(p0.x - bw0 * 0.42, p0.y);
        ctx.lineTo(p0.x + bw0 * 0.42, p0.y);
        ctx.lineTo(p1.x + bw1 * 0.42, p1.y);
        ctx.lineTo(p1.x - bw1 * 0.42, p1.y);
        ctx.closePath();
        ctx.fill();
      }

      // Amber bumper end cap at z = endZ
      const pe = worldToScreen(dx, endZ);
      const ew = 5.4 * pe.s;
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      safeRoundRect(ctx, pe.x - ew, pe.y - 3 * pe.s, ew * 2, 7.5 * pe.s, 3);
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawBonusGate(bg) {
    // Distinct single-lane glowing cyan-emerald booster arch (+2 兵 / ⚡ 射速+)
    const p = worldToScreen(bg.wx, bg.wz);
    const gw = (p.hw * 2 / 3) * 0.84;
    const gh = 48 * p.s;
    const x = p.x - gw * 0.5;
    const y = p.y - gh * 0.86;
    const isTroop = bg.kind === 'troops';

    ctx.save();
    // Floor shimmer
    const refGrad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, safeR(gw * 0.52));
    refGrad.addColorStop(0, isTroop ? 'rgba(52, 211, 153, 0.45)' : 'rgba(56, 189, 248, 0.48)');
    refGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = refGrad;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 3 * p.s, safeR(gw * 0.48), safeR(10 * p.s), 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing holographic arch
    const archGrad = ctx.createLinearGradient(x, y, x, y + gh);
    if (isTroop) {
      archGrad.addColorStop(0, 'rgba(16, 185, 129, 0.88)');
      archGrad.addColorStop(1, 'rgba(6, 95, 70, 0.55)');
    } else {
      archGrad.addColorStop(0, 'rgba(14, 165, 233, 0.9)');
      archGrad.addColorStop(1, 'rgba(29, 78, 216, 0.55)');
    }
    ctx.fillStyle = archGrad;
    ctx.strokeStyle = isTroop ? '#6ee7b7' : '#7dd3fc';
    ctx.lineWidth = Math.max(1.8, 2.4 * p.s);
    ctx.beginPath();
    safeRoundRect(ctx, x, y, gw, gh, Math.max(6, 12 * p.s));
    ctx.fill();
    ctx.stroke();

    // Side glowing energy pillars
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(x + 2, y + 4 * p.s, 3.2 * p.s, gh - 8 * p.s);
    ctx.fillRect(x + gw - 2 - 3.2 * p.s, y + 4 * p.s, 3.2 * p.s, gh - 8 * p.s);

    // Bold reward text
    const fontSize = Math.max(12, Math.round(16.5 * p.s));
    ctx.font = `900 ${fontSize}px -apple-system, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#090d16';
    ctx.lineJoin = 'round';
    ctx.strokeText(bg.label, p.x, y + gh * 0.54, gw * 0.85);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(bg.label, p.x, y + gh * 0.54, gw * 0.85);

    ctx.restore();
  }

  function drawTruthGates3(g) {
    // ALL 3 crystal doors share the EXACT same mysterious blue-purple prism finish (ZERO color spoiler!)
    const curLane = getLaneIndex(playerX);
    for (let l = 0; l < 3; l++) {
      const p = worldToScreen(LANE_CENTERS[l], g.z);
      const gw = (p.hw * 2 / 3) * 0.91;
      const gh = 66 * p.s;
      const x = p.x - gw * 0.5;
      const y = p.y - gh * 0.86;
      const r = Math.max(6, 10 * p.s);
      const chosen = l === curLane;

      ctx.save();
      // Floor crystal glow
      const refGrad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, safeR(gw * 0.54));
      refGrad.addColorStop(0, chosen ? 'rgba(250, 204, 21, 0.42)' : 'rgba(129, 140, 248, 0.28)');
      refGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.fillStyle = refGrad;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4 * p.s, safeR(gw * 0.5), safeR(11 * p.s), 0, 0, Math.PI * 2);
      ctx.fill();

      // Thick glossy blue-purple crystal bevel frame (identical across all 3 doors!)
      const frameGrad = ctx.createLinearGradient(x, y, x + gw, y + gh);
      frameGrad.addColorStop(0, '#e0f2fe');
      frameGrad.addColorStop(0.32, '#38bdf8');
      frameGrad.addColorStop(0.68, '#7c3aed');
      frameGrad.addColorStop(1, '#c4b5fd');
      ctx.fillStyle = frameGrad;
      ctx.strokeStyle = '#0c1526';
      ctx.lineWidth = Math.max(1.8, 2.8 * p.s);
      ctx.beginPath();
      safeRoundRect(ctx, x, y, gw, gh, r);
      ctx.fill();
      ctx.stroke();

      // Neutral golden target-lock halo ONLY on player's current lane
      if (chosen) {
        ctx.strokeStyle = `rgba(254, 240, 138, ${0.68 + 0.3 * Math.sin(time * 10)})`;
        ctx.lineWidth = Math.max(2, 3.2 * p.s);
        ctx.beginPath();
        safeRoundRect(ctx, x - 3, y - 3, gw + 6, gh + 6, r + 2);
        ctx.stroke();
      }

      // Inner translucent mystical blue-purple glass pane
      const pad = 6 * p.s;
      const ix = x + pad;
      const iy = y + pad;
      const iw = Math.max(4, gw - pad * 2);
      const ih = Math.max(4, gh - pad * 2);
      const paneGrad = ctx.createLinearGradient(ix, iy, ix, iy + ih);
      paneGrad.addColorStop(0, 'rgba(37, 99, 235, 0.88)');
      paneGrad.addColorStop(0.52, 'rgba(88, 28, 135, 0.9)');
      paneGrad.addColorStop(1, 'rgba(30, 58, 138, 0.92)');
      ctx.fillStyle = paneGrad;
      ctx.beginPath();
      safeRoundRect(ctx, ix, iy, iw, ih, Math.max(3, r - 4));
      ctx.fill();

      // Diagonal glass specular gleam
      ctx.save();
      ctx.beginPath();
      safeRoundRect(ctx, ix, iy, iw, ih, Math.max(3, r - 4));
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
    }
  }

  function drawTruthGateLabels3(g) {
    const curLane = getLaneIndex(playerX);
    for (let l = 0; l < 3; l++) {
      const p = worldToScreen(LANE_CENTERS[l], g.z);
      const gw = (p.hw * 2 / 3) * 0.91;
      const gh = 66 * p.s;
      const cy = p.y - gh * 0.36;
      const text = g.options[l] || '';
      const chosen = l === curLane;

      ctx.save();
      // Extra-bold readable text sized to fill the 3-lane door cleanly on 390px screens!
      const len = text.length;
      const baseSize = len <= 3 ? 23 : len <= 4 ? 19 : 16.5;
      const fitByW = (gw * 0.84) / Math.max(2.2, len * 0.88);
      const fontSize = Math.max(12.5, Math.round(Math.min(baseSize * p.s, fitByW)));
      ctx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';

      const maxTxtW = Math.max(36, gw * 0.86);
      ctx.lineWidth = Math.max(3.6, 5 * p.s);
      ctx.strokeStyle = '#090d1a';
      ctx.strokeText(text, p.x, cy, maxTxtW);

      ctx.fillStyle = chosen ? '#fef08a' : '#ffffff';
      ctx.fillText(text, p.x, cy, maxTxtW);

      // Tiny lane cue tag at top of door
      const tagSize = Math.max(9, Math.round(10 * p.s));
      ctx.font = `800 ${tagSize}px -apple-system, "PingFang SC", sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#090d1a';
      const tagTxt = chosen ? `▼ ${LANE_NAMES[l]}` : LANE_NAMES[l];
      ctx.strokeText(tagTxt, p.x, p.y - gh * 0.77);
      ctx.fillStyle = chosen ? '#fde047' : '#bae6fd';
      ctx.fillText(tagTxt, p.x, p.y - gh * 0.77);
      ctx.restore();
    }
  }

  function drawRedBarrel(br) {
    const p = worldToScreen(br.wx, br.wz);
    const jScaleX = 1 + br.jiggle * 0.14;
    const jScaleY = 1 - br.jiggle * 0.11;
    const bw = 54 * p.s * jScaleX;
    const bh = 44 * p.s * jScaleY;
    const x = p.x - bw * 0.5;
    const y = p.y - bh * 0.85;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4 * p.s, safeR(bw * 0.54), safeR(10 * p.s), 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyGrad = ctx.createLinearGradient(x, y, x + bw, y);
    bodyGrad.addColorStop(0, '#991b1b');
    bodyGrad.addColorStop(0.28, '#ef4444');
    bodyGrad.addColorStop(0.55, '#dc2626');
    bodyGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = br.hitFlash > 0.25 ? '#ffffff' : bodyGrad;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = Math.max(1.8, 2.6 * p.s);

    ctx.beginPath();
    safeRoundRect(ctx, x, y, bw, bh, 7 * p.s);
    ctx.fill();
    ctx.stroke();

    // Glowing fiery top rim
    const topGrad = ctx.createRadialGradient(p.x, y + 3 * p.s, 1, p.x, y + 3 * p.s, safeR(bw * 0.48));
    topGrad.addColorStop(0, '#fef9c3');
    topGrad.addColorStop(0.55, '#fb923c');
    topGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.ellipse(p.x, y + 3 * p.s, safeR(bw * 0.48), safeR(9 * p.s), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Real-time countdown HP number on front
    const num = Math.max(1, Math.ceil(br.hp));
    const numSize = Math.max(14, Math.round(23 * p.s));
    ctx.font = `900 ${numSize}px ui-monospace, SFMono-Regular, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3.2, 4.6 * p.s);
    ctx.strokeStyle = '#090d16';
    ctx.lineJoin = 'round';
    ctx.strokeText(String(num), p.x, y + bh * 0.58);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(num), p.x, y + bh * 0.58);

    // Floating hovering reward badge above barrel
    const bob = Math.sin(time * 7) * 4 * p.s;
    const rewardY = y - 15 * p.s + bob;
    const aura = ctx.createRadialGradient(p.x, rewardY, 1, p.x, rewardY, safeR(22 * p.s));
    aura.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    aura.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(p.x, rewardY, safeR(22 * p.s), 0, Math.PI * 2);
    ctx.fill();

    const pillW = 62 * p.s;
    const pillH = 19 * p.s;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    safeRoundRect(ctx, p.x - pillW * 0.5, rewardY - pillH * 0.5, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    ctx.font = `800 ${Math.max(9.5, Math.round(11 * p.s))}px -apple-system, "PingFang SC", sans-serif`;
    ctx.fillStyle = '#fef08a';
    ctx.fillText(`${br.reward.icon} ${br.reward.label}`, p.x, rewardY + 0.5);

    ctx.restore();
  }

  function drawZombie(z) {
    const p = worldToScreen(z.wx, z.wz);
    const sc = p.s * (z.kind === 'unread' ? 1.2 : z.kind === 'ddl' ? 0.92 : 0.98);
    const bob = Math.abs(Math.sin(time * 9.5 + z.phase)) * 4.2 * sc;
    const sway = Math.sin(time * 9.5 + z.phase) * 0.12;

    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 2 * sc, safeR(10.5 * sc), safeR(4.2 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);
    ctx.rotate(sway);

    const flash = z.hitFlash > 0.25;
    const skin = flash ? '#ffffff' : z.kind === 'ddl' ? '#a78bfa' : z.kind === 'unread' ? '#14b8a6' : '#2dd4bf';
    const shirt = flash ? '#ffffff' : z.kind === 'unread' ? '#1e293b' : z.kind === 'ddl' ? '#4c1d95' : '#334155';

    // Legs
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.8, 3 * sc);
    ctx.lineCap = 'round';
    const legSwing = Math.sin(time * 10 + z.phase) * 3.2 * sc;
    ctx.beginPath();
    ctx.moveTo(-4 * sc, -4 * sc);
    ctx.lineTo(-4 * sc, 2 * sc + legSwing);
    ctx.moveTo(4 * sc, -4 * sc);
    ctx.lineTo(4 * sc, 2 * sc - legSwing);
    ctx.stroke();

    // Torso
    ctx.fillStyle = shirt;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.4, 2.1 * sc);
    ctx.beginPath();
    safeRoundRect(ctx, -8 * sc, -18 * sc, 16 * sc, 15 * sc, 4 * sc);
    ctx.fill();
    ctx.stroke();

    // Red Monday necktie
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

    // Outstretched arms
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.8, 3.6 * sc);
    ctx.beginPath();
    ctx.moveTo(-8 * sc, -14 * sc);
    ctx.lineTo(-12.5 * sc, -8 * sc);
    ctx.moveTo(8 * sc, -14 * sc);
    ctx.lineTo(12.5 * sc, -8 * sc);
    ctx.stroke();
    ctx.strokeStyle = skin;
    ctx.lineWidth = Math.max(1.1, 2.1 * sc);
    ctx.beginPath();
    ctx.moveTo(-8 * sc, -14 * sc);
    ctx.lineTo(-12 * sc, -8.5 * sc);
    ctx.moveTo(8 * sc, -14 * sc);
    ctx.lineTo(12 * sc, -8.5 * sc);
    ctx.stroke();

    // Head
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.4, 2.1 * sc);
    ctx.beginPath();
    ctx.arc(0, -24 * sc, safeR(9 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(-3.1 * sc, -24.5 * sc, safeR(2.4 * sc), 0, Math.PI * 2);
      ctx.arc(3.1 * sc, -24.5 * sc, safeR(2.4 * sc), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-3.1 * sc, -24.2 * sc, safeR(1.05 * sc), 0, Math.PI * 2);
      ctx.arc(3.1 * sc, -24.2 * sc, safeR(1.05 * sc), 0, Math.PI * 2);
      ctx.fill();
    }

    if (z.kind === 'unread') {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      safeRoundRect(ctx, -12 * sc, -41 * sc, 24 * sc, 11.2 * sc, 6 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.max(8, Math.round(8.2 * sc))}px ui-monospace, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('99+', 0, -35.4 * sc);
    } else if (z.kind === 'ddl') {
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      safeRoundRect(ctx, -11 * sc, -40 * sc, 22 * sc, 10.2 * sc, 4 * sc);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.font = `900 ${Math.max(7, Math.round(7.6 * sc))}px ui-monospace, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DDL', 0, -35 * sc);
    }

    if (z.hp < z.maxHp && z.kind === 'unread') {
      const bw = 24 * sc;
      const ratio = clamp(z.hp / z.maxHp, 0, 1);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(-bw * 0.5, -46 * sc, bw, 3.5 * sc);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-bw * 0.5, -46 * sc, bw * ratio, 3.5 * sc);
    }

    ctx.restore();
  }

  function drawBoss(b) {
    const p = worldToScreen(b.wx, b.wz);
    const sc = p.s * 1.42;
    const stomp = Math.abs(Math.sin(b.stompPhase)) * 7 * sc;
    const flash = b.hitFlash > 0.25;

    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 8 * sc, safeR(54 * sc), safeR(17 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + 0.3 * Math.sin(time * 8)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 8 * sc, safeR(62 * sc), safeR(20 * sc), 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.translate(0, -stomp);

    ctx.fillStyle = flash ? '#ffffff' : '#1e293b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    safeRoundRect(ctx, -42 * sc, -74 * sc, 84 * sc, 64 * sc, 14 * sc);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = flash ? '#ffffff' : '#991b1b';
    ctx.beginPath();
    safeRoundRect(ctx, -52 * sc, -72 * sc, 20 * sc, 24 * sc, 8 * sc);
    safeRoundRect(ctx, 32 * sc, -72 * sc, 20 * sc, 24 * sc, 8 * sc);
    ctx.fill();
    ctx.stroke();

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

    const fistY = -20 * sc + Math.sin(b.stompPhase * 2) * 5 * sc;
    ctx.fillStyle = flash ? '#ffffff' : '#0f766e';
    ctx.beginPath();
    ctx.arc(-48 * sc, fistY, safeR(14 * sc), 0, Math.PI * 2);
    ctx.arc(48 * sc, fistY, safeR(14 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = flash ? '#ffffff' : '#14b8a6';
    ctx.beginPath();
    ctx.arc(0, -90 * sc, safeR(27 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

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

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      safeRoundRect(ctx, -13 * sc, -80 * sc, 26 * sc, 8 * sc, 3 * sc);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      for (let t = -9; t <= 9; t += 6) {
        ctx.fillRect((t - 1.5) * sc, -80 * sc, 3.2 * sc, 4 * sc);
      }
    }

    const hpRatio = clamp(b.hp / b.maxHp, 0, 1);
    const badgeTxt = hpRatio < 0.35 ? '999+!!' : '99+';
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    safeRoundRect(ctx, -24 * sc, -128 * sc, 48 * sc, 19 * sc, 10 * sc);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.max(11, Math.round(12.5 * sc))}px ui-monospace, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, 0, -118.5 * sc);

    const quip = BOSS_QUIPS[b.quipIndex] || BOSS_QUIPS[0];
    ctx.font = `800 ${Math.max(10, Math.round(10.5 * sc))}px -apple-system, "PingFang SC", sans-serif`;
    const qw = ctx.measureText(quip).width + 16;
    const qy = -144 * sc;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    safeRoundRect(ctx, -qw * 0.5, qy - 10, qw, 20, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillText(quip, 0, qy);

    ctx.restore();
  }

  function drawBossOrb(orb) {
    const p = worldToScreen(orb.wx, orb.wz);
    const r = safeR(17 * p.s);
    ctx.save();
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, safeR(r * 1.3));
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
        ctx.fillStyle = '#60a5fa';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, safeR(3.4 * sc), safeR(6 * sc), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (b.style === 'pistol' || b.style === 'rifle') {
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
        ctx.fillStyle = '#fb923c';
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        safeRoundRect(ctx, p.x - 4.5 * sc, p.y - 8 * sc, 9 * sc, 15 * sc, 4 * sc);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x - 9 * sc, p.y - 3 * sc);
        ctx.lineTo(p.x + 9 * sc, p.y - 3 * sc);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(p.x, p.y + 9 * sc, safeR(3.4 * sc), 0, Math.PI * 2);
        ctx.fill();
      } else if (b.style === 'mahjong') {
        const mw = 11 * sc;
        const mh = 14 * sc;
        ctx.fillStyle = '#fffbeb';
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        safeRoundRect(ctx, p.x - mw * 0.5, p.y - mh * 0.5, mw, mh, 2.5 * sc);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.font = `900 ${Math.max(8, Math.round(9.5 * sc))}px "PingFang SC", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('中', p.x, p.y + 0.5);
      } else {
        const len = 32 * sc;
        const lg = ctx.createLinearGradient(p.x, p.y - len * 0.6, p.x, p.y + len * 0.7);
        lg.addColorStop(0, '#ffffff');
        lg.addColorStop(0.3, '#38bdf8');
        lg.addColorStop(0.7, '#818cf8');
        lg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        safeRoundRect(ctx, p.x - 3.6 * sc, p.y - len * 0.6, 7.2 * sc, len * 1.2, 4 * sc);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x - 1.3 * sc, p.y - len * 0.5, 2.6 * sc, len * 0.75);
      }
      ctx.restore();
    }
  }

  function drawSquad() {
    const renderedCount = Math.min(troops, MAX_TROOPS);
    const baseP = worldToScreen(playerX, SQUAD_Z);

    if (overdriveTimer > 0 || troops >= 18) {
      ctx.save();
      const ringColor = overdriveTimer > 0 ? 'rgba(250, 204, 21, 0.58)' : 'rgba(56, 189, 248, 0.32)';
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(baseP.x, baseP.y + 10, safeR(34 + renderedCount * 1.35), safeR(13 + renderedCount * 0.32), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const drawOrder = [];
    for (let i = 0; i < renderedCount; i++) {
      const slot = TROOP_SLOTS[i];
      drawOrder.push({ idx: i, wz: SQUAD_Z + slot.oz, wx: clamp(troopLagX[i] + slot.ox, -0.88, 0.88), captain: slot.captain });
    }
    drawOrder.sort((a, b) => a.wz - b.wz);

    const lean = clamp(playerVelX * 0.055, -0.2, 0.2);
    for (let k = 0; k < drawOrder.length; k++) {
      const tr = drawOrder[k];
      const p = worldToScreen(tr.wx, tr.wz);
      const recoil = troopRecoils[tr.idx] || 0;
      const sc = p.s * (tr.captain ? 0.98 : 0.76);
      drawSpecOpsTrooper(p.x, p.y + recoil * 4 * sc, sc, lean, recoil, tr.captain);
    }

    // Crisp Squad Counter Pill cleanly under formation
    const pillY = Math.min(H - 16, baseP.y + 28 + (renderedCount > 8 ? 14 : 0));
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = weaponLv === 0 ? '#f87171' : '#38bdf8';
    ctx.lineWidth = 1.6;
    const pillText = `🪖 ×${troops} ${WEAPONS[weaponLv].icon}`;
    ctx.font = '900 11.5px ui-monospace, "PingFang SC", sans-serif';
    const pw = ctx.measureText(pillText).width + 16;
    ctx.beginPath();
    safeRoundRect(ctx, clamp(baseP.x - pw * 0.5, 8, W - pw - 8), pillY - 10, pw, 20, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = weaponLv === 0 ? '#fecaca' : '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, clamp(baseP.x, pw * 0.5 + 8, W - pw * 0.5 - 8), pillY + 0.5);
    ctx.restore();
  }

  function drawSpecOpsTrooper(x, y, sc, lean, recoil, isCaptain) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 5 * sc, safeR(10.5 * sc), safeR(4.2 * sc), 0, 0, Math.PI * 2);
    ctx.fill();

    const stride = Math.sin(time * 13 + (isCaptain ? 0 : x)) * 2.4 * sc;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.7 * sc;
    ctx.beginPath();
    safeRoundRect(ctx, -7 * sc, -2 * sc + stride, 5.5 * sc, 9 * sc, 2.4 * sc);
    safeRoundRect(ctx, 1.5 * sc, -2 * sc - stride, 5.5 * sc, 9 * sc, 2.4 * sc);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCaptain ? '#1e293b' : '#27364a';
    ctx.beginPath();
    safeRoundRect(ctx, -9.5 * sc, -19 * sc, 19 * sc, 18 * sc, 5 * sc);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCaptain ? '#3b2f2f' : '#334155';
    ctx.beginPath();
    safeRoundRect(ctx, -6.5 * sc, -17 * sc, 13 * sc, 13 * sc, 3 * sc);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCaptain ? '#f97316' : '#38bdf8';
    ctx.fillRect(-9.5 * sc, -18 * sc, 3.2 * sc, 5 * sc);
    ctx.fillRect(6.3 * sc, -18 * sc, 3.2 * sc, 5 * sc);

    const w = WEAPONS[weaponLv] || WEAPONS[1];
    ctx.fillStyle = weaponLv === 0 ? '#38bdf8' : weaponLv === 5 ? '#0284c7' : '#475569';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.4 * sc;
    const gunLen = (weaponLv >= 4 ? 22 : weaponLv >= 2 ? 18 : 13) * sc;
    ctx.beginPath();
    safeRoundRect(ctx, 4.5 * sc, -15 * sc - gunLen, 5 * sc, gunLen + 4 * sc, 2 * sc);
    ctx.fill();
    ctx.stroke();

    if (recoil > 0.45) {
      const fx = 7 * sc;
      const fy = -16 * sc - gunLen;
      const mr = safeR((6.5 + recoil * 5.5) * sc);
      const fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, mr);
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(0.45, w.color);
      fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isCaptain ? '#f59e0b' : '#475569';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.8 * sc;
    ctx.beginPath();
    ctx.arc(0, -24.5 * sc, safeR(8 * sc), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCaptain ? '#fef08a' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(-2.5 * sc, -26.5 * sc, safeR(2.6 * sc), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawDefeatSwarm() {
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
      safeRoundRect(ctx, -8, -6, 16, 13, 4);
      ctx.fill();
      ctx.stroke();
      if (c.kind === 'unread') {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        safeRoundRect(ctx, -11, -30, 22, 11, 5);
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
        ctx.arc(0, 0, safeR(7.4 * sc), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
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

    for (let i = 0; i < floatTexts.length; i++) {
      const ft = floatTexts[i];
      const a = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${ft.size}px -apple-system, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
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
      const sway = Math.sin(time * 4.5 + e.phase) * 8;
      ctx.save();
      ctx.globalAlpha = e.alpha * (0.55 + 0.45 * Math.sin(time * 6 + e.phase));
      const rad = safeR(e.size * 2.1);
      const g = ctx.createRadialGradient(ex + sway, ey, 0.5, ex + sway, ey, rad);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.45, '#f97316');
      g.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ex + sway, ey, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawInCanvasOverlays() {
    // 1. Bold High-Visibility Top Question Banner + Countdown Progress Bar during 4.8s Truth Gate!
    if (state === 'playing' && gates && !gates.resolved) {
      const bw = Math.min(W - 14, 376);
      const bh = 56;
      const bx = (W - bw) * 0.5;
      const by = 8;

      ctx.save();
      ctx.fillStyle = 'rgba(11, 17, 34, 0.94)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      safeRoundRect(ctx, bx, by, bw, bh, 13);
      ctx.fill();
      ctx.stroke();

      // Wave badge
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      safeRoundRect(ctx, bx + 9, by + 9, 46, 21, 999);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 11px ui-monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Q${gates.waveNum}/6`, bx + 32, by + 19.5);

      // Large <=12 char question
      ctx.fillStyle = '#fef08a';
      ctx.font = `900 ${W < 360 ? 15.5 : 17.5}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(gates.qObj.q, bx + 62, by + 20, bw - 72);

      // Smooth 4.8s approach progress bar
      const prog = clamp((SQUAD_Z - 0.03 - gates.z) / (SQUAD_Z - 0.08), 0, 1);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.beginPath();
      safeRoundRect(ctx, bx + 10, by + bh - 12, bw - 20, 6.5, 999);
      ctx.fill();
      const fillW = Math.max(4, (bw - 20) * prog);
      ctx.fillStyle = prog < 0.26 ? '#f97316' : '#38bdf8';
      ctx.beginPath();
      safeRoundRect(ctx, bx + 10, by + bh - 12, fillW, 6.5, 999);
      ctx.fill();
      ctx.restore();
    }

    // 2. Boss Top HP Bar
    if (state === 'playing' && boss && !boss.dead) {
      const bw = Math.min(W - 18, 372);
      const bh = 46;
      const bx = (W - bw) * 0.5;
      const by = 8;
      const ratio = clamp(boss.hp / boss.maxHp, 0, 1);

      ctx.save();
      ctx.fillStyle = 'rgba(24, 12, 18, 0.93)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      safeRoundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = '900 12.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('👹 周一早会 · 99+ 未读巨尸王', bx + 11, by + 15);

      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 11px ui-monospace, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.ceil(ratio * 100)}%`, bx + bw - 11, by + 15);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      safeRoundRect(ctx, bx + 10, by + 27, bw - 20, 11, 999);
      ctx.fill();

      const hpFillW = (bw - 20) * ratio;
      if (hpFillW > 1) {
        const hpGrad = ctx.createLinearGradient(bx + 10, 0, bx + bw - 10, 0);
        hpGrad.addColorStop(0, '#ef4444');
        hpGrad.addColorStop(0.55, '#f97316');
        hpGrad.addColorStop(1, '#facc15');
        ctx.fillStyle = hpGrad;
        ctx.beginPath();
        safeRoundRect(ctx, bx + 10, by + 27, hpFillW, 11, 999);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Feedback / Roast Toast Banner
    if (bannerToast) {
      const a = clamp(Math.min(bannerToast.life * 2.5, (bannerToast.maxLife - bannerToast.life) * 8 + 0.2), 0, 1);
      const tw = Math.min(W - 18, 348);
      const th = 52;
      const tx = (W - tw) * 0.5;
      const ty = H * 0.31;
      const border = bannerToast.tone === 'good' ? '#4ade80' : bannerToast.tone === 'boss' ? '#fbbf24' : '#f87171';
      const bg =
        bannerToast.tone === 'good'
          ? 'rgba(10, 36, 26, 0.93)'
          : bannerToast.tone === 'boss'
            ? 'rgba(46, 22, 10, 0.94)'
            : 'rgba(54, 12, 18, 0.94)';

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
      ctx.font = `900 ${W < 360 ? 13 : 14.5}px -apple-system, "PingFang SC", sans-serif`;
      ctx.fillText(bannerToast.text, W * 0.5, ty + 19, tw - 18);
      ctx.fillStyle = border;
      ctx.font = '700 11px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(bannerToast.sub, W * 0.5, ty + 37, tw - 18);
      ctx.restore();
    }

    // 4. First-Move Drag/Tap Cue
    if (state === 'playing' && !movedOnce) {
      ctx.save();
      ctx.globalAlpha = 0.72 + 0.22 * Math.sin(time * 5);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.76)';
      ctx.beginPath();
      safeRoundRect(ctx, W * 0.5 - 110, H - 30, 220, 22, 999);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 11px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀ 滑屏拖动 或 点下方切道键 ▶', W * 0.5, H - 19);
      ctx.restore();
    }
  }

  // ===== Main RAF Loop =====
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

  // ===== Dual-Mode One-Hand Controls (Smooth Touch Drag + 3 Thumb Lane Buttons + Keyboard) =====
  function mapClientXToWorld(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect || rect.width < 10) return 0;
    const lx = clientX - rect.left;
    const hw = roadHalfW(SQUAD_Z);
    const norm = (lx - rect.width * 0.5) / Math.max(40, hw);
    return clamp(norm, -0.76, 0.76);
  }

  function selectLaneQuick(laneIdx) {
    if (state !== 'playing') return;
    ensureAudio();
    movedOnce = true;
    targetX = LANE_CENTERS[clamp(laneIdx, 0, 2)];
    sfxLaneClick();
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

  // Instant 0ms-feel thumb lane buttons
  laneBtns.forEach((btn, idx) => {
    if (!btn) return;
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      selectLaneQuick(idx);
    });
    btn.addEventListener('click', e => {
      if (e.detail === 0) selectLaneQuick(idx); // keyboard activation
    });
  });

  window.addEventListener('keydown', e => {
    if (host.hidden || state !== 'playing') return;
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
    sfxBtn.innerHTML = sfxOn ? '🔊<span class="br-ctrl-lbl"> 音效</span>' : '🔇<span class="br-ctrl-lbl"> 静音</span>';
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

  // ===== Initial Scenic 3-Lane Idle Preview behind Start Card =====
  function seedIdleBackdrop() {
    barrels = [
      {
        lane: 2,
        wx: LANE_CENTERS[2],
        wz: 0.16,
        hp: 14,
        maxHp: 14,
        vz: 0,
        reward: { type: 'troops', amount: 3, label: '+3 兵', icon: '🪖' },
        hitFlash: 0,
        jiggle: 0,
        warmupSafe: true,
      },
    ];
    bonusGates = [
      {
        lane: 0,
        wx: LANE_CENTERS[0],
        wz: 0.22,
        vz: 0,
        kind: 'troops',
        label: '+2 兵',
        triggered: false,
      },
    ];
    zombies = [];
    for (let i = 0; i < 4; i++) {
      zombies.push({
        wx: LANE_CENTERS[1] + (i % 2 === 0 ? -0.1 : 0.1),
        wz: 0.2 + Math.floor(i / 2) * 0.08,
        hp: 20,
        maxHp: 20,
        speed: 0,
        radius: 0.09,
        kind: i === 1 ? 'unread' : 'monday',
        phase: i * 1.1,
        hitFlash: 0,
        lane: 1,
        isPunish: false,
      });
    }
    gates = {
      z: 0.45,
      vz: 0,
      qObj: QUESTION_BANK[0],
      rightLane: 1,
      options: ['3.5kg', '8.7kg', '15kg'],
      resolved: false,
      waveNum: 1,
    };
  }

  seedIdleBackdrop();
  syncHud();
  syncLaneButtons(true);
  renderBattleLog();
  if (!host.hidden) {
    startLoop();
  }
})();
