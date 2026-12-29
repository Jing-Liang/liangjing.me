(() => {
  const host = document.getElementById('panel-sky-drift');
  if (!host) return;

  const LS_KEY = 'lj_city_adventure_v3';

  const TIERS = [
    { id: 'UR', code: '✦ 传奇旅人', cls: 't-ur', minCards: 9, title: 'UR · 9 城明信片全收藏家', sub: '跑通 3 条路线 · 集齐 9 张实拍明信片' },
    { id: 'SSR', code: '✧ 逐风行者', cls: 't-ssr', minCards: 6, title: 'SSR · 跨洲冒险摄影师', sub: '解锁 ≥6 张梁敬亲拍高清明信片' },
    { id: 'SR', code: '⋆ 城市漫游', cls: 't-sr', minCards: 3, title: 'SR · 一城奇遇通关者', sub: '通关任意 1 条完整城市冒险路线' },
    { id: 'R', code: '· 启程旅人', cls: 't-r', minCards: 0, title: 'R · 刚出发的文艺旅人', sub: '选一条路线：荡跃 / 滑雪 / 骑行！' },
  ];

  // 3 Distinct Action Routes × 3 Escalating Real Cities (with Jing's REAL /assets/travel/*.webp photos!)
  const ROUTES = {
    swing: {
      id: 'swing', icon: '🕸️', title: '屋顶光索荡跃 · 霓虹夜色',
      short: '蜘蛛侠式流光摆荡 · 深圳→香港→巴黎',
      ctrlHint: '📱 轻点屋顶跳跃 · 空中【按住屏幕】射出金色光索优雅荡跃，松手高速飞跃！',
      stages: [
        {
          id: 'shenzhen', city: '深圳', visited: '常居地', img: '/assets/travel/shenzhen.webp',
          caption: '日常扎根的城市也有松弛的海岸线——在西涌的礁石与小渔船之间吹一整天海风。',
          sky: ['#162142', '#393e6f', '#c46b68', '#f6b888'], accent: '#ffce19', landmark: 'bay',
          q: '在深圳扎根十年、飞遍全球 92 座城后，回到家最让阿蓝瞬间卸下防备的是？',
          opts: [
            { t: '听见家里 8.7kg 蓝猫沉甸甸的脚步声，窝回电脑前安静充电', ok: true },
            { t: '立刻约 20 个人通宵唱 KTV 到天亮', ok: false },
          ],
          note: '70% INFP 的日常：出差再远，最柔软的锚点都在深圳的家里。',
        },
        {
          id: 'hongkong', city: '香港', visited: '2017–2026 多次', img: '/assets/travel/hongkong.webp',
          caption: '维多利亚港的傍晚，一轮通红的落日贴着海面慢慢沉下去，把整片海染成暖金色。',
          sky: ['#101836', '#2a2d66', '#9e4770', '#f59f5b'], accent: '#38bdf8', landmark: 'harbour',
          q: '阿蓝 30 岁后突然买齐 Pocket 3/4、无人机等一堆拍摄设备，最真实的原因是？',
          opts: [
            { t: '不再相信自己的记忆，想替自己和亲友留住鲜活的人生视频', ok: true },
            { t: '准备辞职去开一家摄影器材评测工作室', ok: false },
          ],
          note: '以前从不爱拍照，30 岁后开始认真把旅途和亲友的每一帧都留下来。',
        },
        {
          id: 'paris', city: '巴黎', visited: '2016.04 · 2019.02 · 2022.11', img: '/assets/travel/paris.webp',
          caption: '入夜后的埃菲尔铁塔亮起整点闪灯，抬头就是巴黎最经典的轮廓。',
          sky: ['#070b1e', '#141e46', '#2c366b', '#d99b52'], accent: '#fde68a', landmark: 'eiffel',
          q: '一年飞 6 次 3GPP 国际会议（3 欧 1 美 1 亚 1 中），阿蓝在巴黎铁塔下最像哪种状态？',
          opts: [
            { t: '白天在标准会用英文逻辑辩论，晚上举着相机追整点闪灯', ok: true },
            { t: '全程在酒店房间里写代码，一次门都没出', ok: false },
          ],
          note: '大学辩论队的口才，最后都延续到了欧洲 3GPP 标准会场与塞纳河夜风里！',
        },
      ],
    },
    ski: {
      id: 'ski', icon: '⛷️', title: '雪山速降滑雪 · 阿尔托空翻',
      short: '阿尔托式雪坡后空翻 · 新疆→瑞士→班夫',
      ctrlHint: '📱 轻点雪坡腾空跳跃 · 空中【按住屏幕】做 360° 后空翻，转满一圈落地触发流光加速！',
      stages: [
        {
          id: 'xin', city: '新疆', visited: '2025.06', img: '/assets/travel/xin.webp',
          caption: '爬上伊犁高处的岩石坐一会儿，眼前是连绵的雪岭云杉与草坡。',
          sky: ['#102d5c', '#2b679e', '#e59560', '#ffdc96'], accent: '#ffce19', landmark: 'waterfall',
          q: '在新疆伊犁草原自由奔跑时，总是跟在阿蓝身后的“兢兢业业小宠物”其实是？',
          opts: [
            { t: '自动跟拍他的大疆无人机（虽挂过 4 次树，但草原航拍绝美）', ok: true },
            { t: '一只跟着越野车狂奔的草原牧羊犬', ok: false },
          ],
          note: '镜头拉远，人就小了；那台小飞机记录下了新疆最自由的脚步。',
        },
        {
          id: 'interlaken', city: '因特拉肯', visited: '2016.04', img: '/assets/travel/interlaken.webp',
          caption: '乘齿轮火车上到少女峰观景台，刺眼的雪光和阿尔卑斯山风扑面而来。',
          sky: ['#0f2547', '#274d80', '#7ea6cc', '#e2eef8'], accent: '#7dd3fc', landmark: 'alps',
          q: '除了飞雪山与拍风景，阿蓝在 3GPP 工作十年总共攒了多少全球授权专利？',
          opts: [
            { t: '150+ 件全球授权专利与 200+ 篇 3GPP 技术文稿', ok: true },
            { t: '不到 10 件实验室内部专利', ok: false },
          ],
          note: '嘴上总调侃怕工程师身份太无聊，一回头却已经认真交付了整整十年青春。',
        },
        {
          id: 'banff', city: '班夫', visited: '2026.11', img: '/assets/travel/banff.webp',
          caption: '标准会议间隙一路开进班夫国家公园，公路尽头是连绵的落基雪峰。',
          sky: ['#061326', '#0d2b45', '#1d5b66', '#52d1a8'], accent: '#34d399', landmark: 'aurora',
          q: '在加拿大卡尔加里与班夫出差期间，阿蓝还用相机留下了一场什么宝藏演出？',
          opts: [
            { t: '一群通信标准工程师组成的摇滚乐队，他做多机位全场直播！', ok: true },
            { t: '一场冰球世锦赛的专业解说', ok: false },
          ],
          note: '落基山极光下，这群工程师把冰冷协议之外最滚烫的一面唱给了全场！',
        },
      ],
    },
    bike: {
      id: 'bike', icon: '🚲', title: '古街海风单车 · 霓虹骑行',
      short: '再见狂野之心式节奏冲刺 · 京都→福冈→阿姆斯特丹',
      ctrlHint: '📱 轻点单车飞跃坡道 · 空中【再点一次】触发顺风二段跳，冲过金环连击加速！',
      stages: [
        {
          id: 'kyoto', city: '京都', visited: '2016.09 · 2026.12', img: '/assets/travel/kyoto.webp',
          caption: '深秋走进京都的枫叶小径，光影透过树梢落满石阶。',
          sky: ['#2a1336', '#7b284b', '#d95d43', '#ffbe6b'], accent: '#fb7185', landmark: 'torii',
          q: '熟悉阿蓝的朋友都知道，在微信上给他发消息最真实的体验是？',
          opts: [
            { t: '经常在脑海里回完了忘记点发送——慢半拍但真见面超真诚', ok: true },
            { t: '3 秒必回，全年无休的秒回机器', ok: false },
          ],
          note: '京都枫叶慢慢落，阿蓝微信慢慢回——但每一份友谊都放在心上。',
        },
        {
          id: 'fu', city: '福冈', visited: '2024.05', img: '/assets/travel/fu.webp',
          caption: '3GPP 会议后抽空溜到糸岛海边，在 Sunset 小木屋前吹了一整个傍晚的海风。',
          sky: ['#1b2c59', '#5e4b7d', '#e57c6c', '#ffd68a'], accent: '#ffce19', landmark: 'seaside',
          q: '毕业后的第一份画风最反差的兼职，以及阿蓝的国际麻将认证等级分别是？',
          opts: [
            { t: '传奇扑克裁判/荷官 + 四川麻将业余 9 级 & 立直麻将 8 级', ok: true },
            { t: '海边冲浪教练 + 国际象棋业余 3 级', ok: false },
          ],
          note: '后来才慢慢懂得：朋友大过牌局，亲手创造一点快乐比赢更有意思。',
        },
        {
          id: 'amsterdam', city: '阿姆斯特丹', visited: '2015.12 · 2024.08', img: '/assets/travel/amsterdam.webp',
          caption: '冬日的运河、砖墙老屋和锁在桥栏上的单车，构成了阿姆斯特丹的日常。',
          sky: ['#0c1938', '#223a6d', '#4c6d9c', '#f0b875'], accent: '#38bdf8', landmark: 'windmill',
          q: '阿蓝抖音播放最高（25.66 万）的爆款奇遇视频，正是在荷兰拍了什么？',
          opts: [
            { t: '把中国无人机交给荷兰小镇小孩操控，拍下温暖奇遇！', ok: true },
            { t: '在阿姆斯特丹运河边直播组装自行车', ok: false },
          ],
          note: '希望我们成为朋友，更希望哪怕是一期一会，我们也曾彼此照亮！',
        },
      ],
    },
  };

  // Web Audio Synth: Poetic Pentatonic Harp + Wind Whoosh + Trick Boost Chimes!
  let sfxOn = true, actx = null, echoNode = null;
  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const d = actx.createDelay(1.0), fb = actx.createGain(), wet = actx.createGain();
        d.delayTime.value = 0.24; fb.gain.value = 0.32; wet.gain.value = 0.28;
        d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(actx.destination);
        echoNode = d;
      }
      if (actx.state === 'suspended') actx.resume();
      return { c: actx, e: echoNode };
    } catch { return null; }
  }
  const NOTES = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880, 1174.66];
  function playNote(f, vol = 0.08, dur = 0.9, delay = 0, type = 'sine') {
    const a = getAudio(); if (!a) return;
    const t = a.c.currentTime + delay, o = a.c.createOscillator(), g = a.c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(a.c.destination); if (a.e) g.connect(a.e);
    o.start(t); o.stop(t + dur + 0.04);
  }
  function playAction(kind) {
    if (kind === 'jump') playNote(440, 0.08, 0.35, 0, 'triangle');
    if (kind === 'swing') { playNote(587.33, 0.09, 0.7, 0); playNote(880, 0.05, 0.8, 0.05); }
    if (kind === 'boost') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playNote(f, 0.09, 0.85, i * 0.055, 'triangle'));
    if (kind === 'postcard') [369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((f, i) => playNote(f, 0.085, 1.8, i * 0.08));
  }

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{"unlocked":[]}'); } catch { return { unlocked: [] }; } }
  function unlockPostcardId(id, tricks) {
    const r = loadRec();
    if (!Array.isArray(r.unlocked)) r.unlocked = [];
    if (!r.unlocked.includes(id)) r.unlocked.push(id);
    r.bestTricks = Math.max(r.bestTricks || 0, tricks);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
    return r;
  }

  host.innerHTML = `
    <div class="sky-root">
      <div class="ng-board-ribbon sky-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot" style="background:#f6d38b;box-shadow:0 0 0 4px rgba(246,211,139,.28)"></span>
            <strong>文艺 2.5D 城市冒险 V3 · 3 大动感玩法 + 9 张亲拍真明信片</strong>
            <small id="adv-my-stats">已收藏 0 / 9 张实拍明信片 · 荡跃 / 滑雪空翻 / 骑行冲刺！</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="adv-sfx-btn" class="ng-mini-btn is-on">🎵 音乐音效开</button>
            <button type="button" id="adv-menu-btn" class="ng-mini-btn">🧭 切换模式/路线</button>
          </div>
        </div>
        <div id="adv-ladder" class="ng-ladder sky-ladder"></div>
      </div>

      <div class="sky-stage-shell">
        <!-- 3 Action Mode Switcher Pills -->
        <div class="sky-city-strip" id="adv-mode-strip"></div>

        <div class="sky-hud">
          <div class="sky-progress">
            <strong id="adv-city-lbl">🕸️ 深圳（第 1/3 幕）</strong>
            <span class="sky-dot-sep">·</span>
            <span class="sky-hud-k">特技连击</span>
            <strong id="adv-trick-lbl">0</strong>
            <span class="sky-dot-sep">·</span>
            <span class="sky-hud-k">距地标门</span>
            <strong id="adv-dist-lbl">500m</strong>
          </div>
          <button type="button" id="adv-act-btn" class="sky-call-btn">✦ 按住/轻点触发动作</button>
        </div>

        <div class="sky-canvas-wrap" id="adv-canvas-wrap">
          <canvas id="adv-canvas" class="sky-canvas"></canvas>

          <!-- Opening Route Selector Cover -->
          <div id="adv-start-cover" class="sky-cover">
            <div class="sky-cover-tag">ALTO × SPIDER-MAN × SKY · 文艺城市冒险 V3</div>
            <h2>选一种方式穿梭阿蓝的城市<br/>每冲过一城，解锁亲拍真实明信片！</h2>
            <p>不再只是静止看图——真正动起来的 2.5D 城市冒险：<br/><strong>🕸️ 屋顶光索荡跃</strong> · <strong>⛷️ 雪山速降后空翻</strong> · <strong>🚲 古街海风单车冲刺</strong></p>
            <div class="adv-route-cards" id="adv-route-cards"></div>
          </div>

          <!-- Landmark Quiz Overlay -->
          <div id="adv-quiz-card" class="sky-whisper-card" hidden>
            <div class="sky-w-city" id="adv-q-city"></div>
            <p class="sky-w-q" id="adv-q-text"></p>
            <div class="sky-w-opts" id="adv-q-opts"></div>
          </div>

          <!-- REAL HIGH-RES POSTCARD UNLOCK REWARD MODAL! -->
          <div id="adv-postcard-modal" class="adv-postcard-modal" hidden>
            <div class="adv-pc-kicker" id="adv-pc-kicker">✨ 解锁实拍高清明信片 · 新风景幕布已展开！</div>
            <div class="adv-pc-frame">
              <img id="adv-pc-img" src="" alt="城市实拍明信片" />
              <div class="adv-pc-meta">
                <strong id="adv-pc-title">班夫</strong>
                <span id="adv-pc-date">2026.11</span>
              </div>
              <p id="adv-pc-cap"></p>
              <small id="adv-pc-note"></small>
            </div>
            <button type="button" id="adv-pc-next" class="sky-go-btn">⚡ 带着加速流光 · 冲向下一座城！</button>
          </div>

          <!-- Final 3-Postcard Gallery Finale -->
          <div id="adv-finale-modal" class="sky-whisper-card adv-finale-modal" hidden>
            <div class="sky-w-city" id="adv-fin-kicker">🏆 路线通关 · 实拍明信片集已收入行囊</div>
            <h3 id="adv-fin-title">你完成了这场城市冒险！</h3>
            <div id="adv-fin-gallery" class="adv-fin-gallery"></div>
            <p id="adv-fin-summary" style="font-size:13px;color:#cbd5e1;margin:8px 0 14px"></p>
            <div class="sky-fin-actions">
              <button type="button" id="adv-try-other" class="sky-go-btn">🧭 换一种玩法（滑雪/荡跃/骑行）</button>
              <button type="button" id="adv-replay" class="sky-ghost-btn">↻ 再刷一遍特技连击</button>
            </div>
          </div>
        </div>

        <div class="sky-foot-hint" id="adv-foot-hint">
          📱 单指即可畅玩：屋顶荡跃（空中按住甩金索） · 滑雪（空中按住 360° 后空翻） · 单车（连点二段顺风跳）
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('adv-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('adv-canvas-wrap');

  let W = 800, H = 460, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let routeId = 'swing';
  let stageIdx = 0; // 0..2 within route
  let state = 'idle'; // idle | running | quiz | postcard | finale
  let time = 0, lastTs = 0, rafId = null;

  let worldX = 0;
  let stageStartX = 0;
  const STAGE_LEN = 1850; // ~6-8 seconds of thrilling action per scenic city!
  let speed = 260;
  let boostTimer = 0;
  let trickCount = 0;
  let pointerHeld = false;

  // Player Physics State (adapts cleanly to Swing / Ski / Bike!)
  const pl = { x: 150, y: 240, vy: 0, rot: 0, flipAccum: 0, grounded: true, jumpsLeft: 2, swinging: false, anchorX: 0, anchorY: 0, ropeLen: 120 };
  const scarf = Array.from({ length: 12 }, () => ({ x: 150, y: 240 }));

  let roofs = [];   // Rooftop buildings for Spider-Man Swing mode
  let rings = [];   // Golden floating speed rings
  let bursts = [];  // Particle explosions
  let floats = [];  // Trick pop text ("✦ 360° 后空翻！", "✦ 金索摆荡加速！")

  const lerp = (a, b, t) => a + (b - a) * t;

  function renderLadder() {
    const r = loadRec();
    const cnt = (r.unlocked || []).length;
    const bestTier = cnt > 0 ? TIERS.find(t => cnt >= t.minCards)?.id : null;
    document.getElementById('adv-my-stats').textContent = `已收藏 ${cnt} / 9 张梁敬亲拍明信片 · 最高单局特技 ${r.bestTricks || 0} 次`;
    document.getElementById('adv-ladder').innerHTML = TIERS.map(t => `
      <div class="ng-tier ${t.cls} sky-tier ${bestTier === t.id ? 'is-me' : ''}">
        <div class="ng-tier-top"><span class="ng-tier-code">${t.code}</span>${bestTier === t.id ? '<span class="ng-me-pin">✦ 当前</span>' : ''}</div>
        <strong>${t.title}</strong>
        <small>${t.sub}</small>
      </div>
    `).join('');
  }

  function renderModeStrip() {
    document.getElementById('adv-mode-strip').innerHTML = Object.values(ROUTES).map(rt => `
      <button type="button" class="sky-city-chip ${rt.id === routeId ? 'active' : ''}" data-rid="${rt.id}">
        <span>${rt.icon} ${rt.title.split(' · ')[0]}</span>
        <em>${rt.stages.map(s => s.city).join('→')}</em>
      </button>
    `).join('');
    document.getElementById('adv-mode-strip').querySelectorAll('button').forEach(b => {
      b.onclick = () => startRoute(b.dataset.rid);
    });

    document.getElementById('adv-route-cards').innerHTML = Object.values(ROUTES).map(rt => `
      <button type="button" class="adv-rc" data-rid="${rt.id}">
        <div class="adv-rc-ico">${rt.icon}</div>
        <strong>${rt.title}</strong>
        <small>${rt.short}</small>
      </button>
    `).join('');
    document.getElementById('adv-route-cards').querySelectorAll('button').forEach(b => {
      b.onclick = () => startRoute(b.dataset.rid);
    });
  }

  // Procedural smooth rolling slope for Alto-style Ski Mode!
  function skiGroundY(wx) {
    return H * 0.68 + Math.sin(wx * 0.0052) * 58 + Math.sin(wx * 0.0115) * 24;
  }
  function skiSlopeAngle(wx) {
    const dy = (skiGroundY(wx + 6) - skiGroundY(wx - 6)) / 12;
    return Math.atan(dy);
  }

  // Generate rooftops for Spider-Man Swing Mode
  function ensureRoofs() {
    while (roofs.length === 0 || roofs[roofs.length - 1].x + roofs[roofs.length - 1].w < worldX + W + 600) {
      const last = roofs[roofs.length - 1];
      const startX = last ? last.x + last.w + (95 + Math.random() * 85) : worldX - 100;
      const w = 170 + Math.random() * 140;
      const y = H * (0.58 + Math.random() * 0.16);
      roofs.push({ x: startX, w, y, hasSpire: Math.random() < 0.4 });
    }
    roofs = roofs.filter(r => r.x + r.w > worldX - 300);
  }

  function ensureRings() {
    while (rings.length < 5) {
      const lastX = rings.length ? rings[rings.length - 1].wx : worldX + 360;
      const wx = lastX + 260 + Math.random() * 140;
      const baseY = routeId === 'ski' ? skiGroundY(wx) - 85 : H * (0.34 + Math.random() * 0.24);
      rings.push({ wx, y: Math.max(70, Math.min(H * 0.62, baseY)), got: false });
    }
    rings = rings.filter(r => r.wx > worldX - 80 && !r.got);
  }

  function spawnBurst(x, y, col, count = 16) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = 55 + Math.random() * 170;
      bursts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, r: 2 + Math.random() * 3.5, col, life: 0.65, maxLife: 0.65 });
    }
  }
  function popTrick(text, col = '#ffce19') {
    trickCount++;
    boostTimer = Math.max(boostTimer, 1.8);
    playAction('boost');
    floats.push({ x: pl.x + 20, y: pl.y - 34, text, col, life: 1.15, maxLife: 1.15 });
    spawnBurst(pl.x, pl.y, col, 20);
    document.getElementById('adv-trick-lbl').textContent = String(trickCount);
  }

  function startRoute(rid) {
    resize();
    routeId = rid;
    stageIdx = 0;
    worldX = 0; stageStartX = 0;
    speed = 270; boostTimer = 0; trickCount = 0;
    roofs = []; rings = []; bursts = []; floats = [];
    pl.x = Math.min(W * 0.24, 175);
    pl.y = routeId === 'ski' ? skiGroundY(worldX + pl.x) - 18 : H * 0.56;
    pl.vy = 0; pl.rot = 0; pl.flipAccum = 0; pl.grounded = true; pl.jumpsLeft = 2; pl.swinging = false;
    scarf.forEach((s, i) => { s.x = pl.x - i * 6; s.y = pl.y; });
    if (routeId === 'swing') {
      roofs.push({ x: -120, w: 460, y: H * 0.64, hasSpire: false });
      ensureRoofs();
    }
    ensureRings();

    state = 'running';
    document.getElementById('adv-start-cover').hidden = true;
    document.getElementById('adv-quiz-card').hidden = true;
    document.getElementById('adv-postcard-modal').hidden = true;
    document.getElementById('adv-finale-modal').hidden = true;
    document.getElementById('adv-trick-lbl').textContent = '0';
    document.getElementById('adv-foot-hint').textContent = ROUTES[rid].ctrlHint;
    updateStageHud();
    renderModeStrip();
    playAction('jump');
    lastTs = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function updateStageHud() {
    const rt = ROUTES[routeId];
    const st = rt.stages[stageIdx];
    document.getElementById('adv-city-lbl').textContent = `${rt.icon} ${st.city}（第 ${stageIdx + 1}/3 幕）`;
    const rem = Math.max(0, Math.round((stageStartX + STAGE_LEN - worldX) * 0.28));
    document.getElementById('adv-dist-lbl').textContent = rem + 'm';
  }

  function openLandmarkQuiz() {
    state = 'quiz';
    pointerHeld = false;
    pl.swinging = false;
    const st = ROUTES[routeId].stages[stageIdx];
    playNote(587.33, 0.08, 1.2, 0); playNote(880, 0.06, 1.4, 0.09);
    document.getElementById('adv-q-city').textContent = `✦ 抵达【${st.city}】秘境地标 · 答对解锁实拍明信片！`;
    document.getElementById('adv-q-text').textContent = st.q;
    const opts = [...st.opts].sort(() => Math.random() - 0.5);
    const box = document.getElementById('adv-q-opts');
    box.innerHTML = opts.map((o, i) => `<button type="button" class="sky-opt-btn" data-ok="${o.ok ? '1' : '0'}">${String.fromCharCode(65 + i)}. ${o.t}</button>`).join('');
    document.getElementById('adv-quiz-card').hidden = false;

    box.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        document.getElementById('adv-quiz-card').hidden = true;
        const ok = btn.dataset.ok === '1';
        unlockPostcardId(st.id, trickCount);
        renderLadder();
        showPostcardReward(st, ok);
      };
    });
  }

  function showPostcardReward(st, ok) {
    state = 'postcard';
    playAction('postcard');
    document.getElementById('adv-pc-kicker').textContent = ok
      ? `✨ 答对同频！解锁梁敬亲拍【${st.city}】高清明信片！`
      : `✧ 已抵达【${st.city}】！仍赠你这张梁敬亲拍明信片与真实故事：`;
    document.getElementById('adv-pc-img').src = st.img;
    document.getElementById('adv-pc-title').textContent = `${st.city} · ${ROUTES[routeId].icon}`;
    document.getElementById('adv-pc-date').textContent = st.visited;
    document.getElementById('adv-pc-cap').textContent = st.caption;
    document.getElementById('adv-pc-note').textContent = `💬 阿蓝小记：${st.note}`;
    const isLast = stageIdx >= ROUTES[routeId].stages.length - 1;
    document.getElementById('adv-pc-next').textContent = isLast
      ? '🏆 查看本路线 3 城实拍明信片收藏册 →'
      : `⚡ 流光加速 · 冲向下一城【${ROUTES[routeId].stages[stageIdx + 1].city}】→`;
    document.getElementById('adv-postcard-modal').hidden = false;
  }

  document.getElementById('adv-pc-next').onclick = () => {
    document.getElementById('adv-postcard-modal').hidden = true;
    if (stageIdx < ROUTES[routeId].stages.length - 1) {
      stageIdx++;
      stageStartX = worldX;
      boostTimer = 2.6;
      state = 'running';
      updateStageHud();
      popTrick(`✨ 进入【${ROUTES[routeId].stages[stageIdx].city}】！`, ROUTES[routeId].stages[stageIdx].accent);
      lastTs = performance.now();
    } else {
      openRouteFinale();
    }
  };

  function openRouteFinale() {
    state = 'finale';
    const rt = ROUTES[routeId];
    document.getElementById('adv-fin-kicker').textContent = `🏆 ${rt.title} · 完整通关！`;
    document.getElementById('adv-fin-title').textContent = `已集齐本路线 3 张梁敬亲拍高清明信片`;
    document.getElementById('adv-fin-gallery').innerHTML = rt.stages.map(s => `
      <figure class="adv-fg-item">
        <img src="${s.img}" alt="${s.city}" />
        <figcaption><b>${s.city}</b><span>${s.visited}</span></figcaption>
      </figure>
    `).join('');
    document.getElementById('adv-fin-summary').textContent = `本趟冒险完成 ${trickCount} 次华丽特技加速！还有另外 2 种截然不同的城市动作模式与 6 张实拍明信片等你解锁！`;
    document.getElementById('adv-finale-modal').hidden = false;
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(390, Math.round(window.innerWidth < 600 ? Math.min(rect.width * 1.15, 470) : Math.min(rect.width * 0.54, 460)));
    canvas.style.width = '100%';
    canvas.style.height = H + 'px';
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  // ===== ACTION INPUT (One-Finger Tap & Hold!) =====
  function onPressStart() {
    if (state !== 'running') return;
    pointerHeld = true;
    if (routeId === 'swing') {
      if (pl.grounded) {
        pl.vy = -440; pl.grounded = false; playAction('jump');
      } else if (!pl.swinging) {
        // Shoot Golden Silk Grapple Anchor up-forward!
        pl.swinging = true;
        pl.anchorX = pl.x + 115;
        pl.anchorY = Math.max(36, pl.y - 135);
        pl.ropeLen = Math.hypot(pl.anchorX - pl.x, pl.anchorY - pl.y);
        playAction('swing');
        spawnBurst(pl.anchorX, pl.anchorY, '#ffce19', 10);
      }
    } else if (routeId === 'ski') {
      if (pl.grounded) {
        pl.vy = -430; pl.grounded = false; pl.flipAccum = 0; playAction('jump');
      }
    } else if (routeId === 'bike') {
      if (pl.jumpsLeft > 0) {
        const isSecond = !pl.grounded;
        pl.vy = isSecond ? -390 : -430;
        pl.grounded = false;
        pl.jumpsLeft--;
        if (isSecond) popTrick('✦ 顺风二段飞跃！', '#38bdf8');
        else playAction('jump');
      }
    }
  }
  function onPressEnd() {
    pointerHeld = false;
    if (routeId === 'swing' && pl.swinging) {
      pl.swinging = false;
      pl.vy = Math.min(pl.vy, -260); // Launch upward out of swing!
      popTrick('✦ 金索摆荡加速！', '#ffce19');
    }
  }

  // ===== PHYSICS STEP =====
  function stepPhysics(dt) {
    if (state !== 'running') return;
    if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
    const targetSp = (boostTimer > 0 ? 410 : 275);
    speed = lerp(speed, targetSp, Math.min(1, dt * 4));
    worldX += speed * dt;

    // 1. Spider-Man Roof Swing Physics
    if (routeId === 'swing') {
      ensureRoofs();
      if (pl.swinging) {
        pl.anchorX -= speed * dt * 0.72;
        const dx = pl.x - pl.anchorX, dy = pl.y - pl.anchorY;
        const dist = Math.hypot(dx, dy) || 1;
        // Pull smoothly along pendulum arc toward upward lift
        pl.vy += 420 * dt;
        pl.y += pl.vy * dt;
        const ndx = pl.x - pl.anchorX, ndy = pl.y - pl.anchorY;
        const ndist = Math.hypot(ndx, ndy) || 1;
        if (ndist > pl.ropeLen) {
          pl.y = pl.anchorY + (ndy / ndist) * pl.ropeLen;
          pl.vy = Math.min(pl.vy, -120);
        }
        pl.rot = Math.max(-0.45, Math.min(0.45, pl.vy * 0.0014));
        if (pl.anchorX < pl.x - 95) onPressEnd();
      } else {
        pl.vy += 1050 * dt;
        pl.y += pl.vy * dt;
        pl.grounded = false;
        const pxWorld = worldX + pl.x;
        for (const r of roofs) {
          if (pxWorld >= r.x - 10 && pxWorld <= r.x + r.w + 10) {
            if (pl.y >= r.y - 16 && pl.y <= r.y + 24 && pl.vy >= 0) {
              pl.y = r.y - 16; pl.vy = 0; pl.grounded = true; pl.rot = 0;
              break;
            }
          }
        }
        // Soft safety wind-updraft if player drops between skyscrapers (zero frustrating death!)
        if (pl.y > H - 24) {
          pl.y = H - 30; pl.vy = -480;
          floats.push({ x: pl.x, y: pl.y - 24, text: '🌬️ 气流托举回归！', col: '#7dd3fc', life: 0.9, maxLife: 0.9 });
        }
      }
    }

    // 2. Alto's Odyssey Ski Slope + Backflip Physics
    if (routeId === 'ski') {
      const gy = skiGroundY(worldX + pl.x) - 16;
      if (pl.grounded) {
        pl.y = gy;
        const slope = skiSlopeAngle(worldX + pl.x);
        pl.rot = slope;
        if (slope > 0.08) speed = Math.min(430, speed + slope * 180 * dt);
        // Launch smoothly off crests if going fast
        if (slope < -0.18 && speed > 310) {
          pl.grounded = false; pl.vy = -210; pl.flipAccum = 0;
        }
      } else {
        pl.vy += 980 * dt;
        pl.y += pl.vy * dt;
        if (pointerHeld) {
          const spin = -6.8 * dt;
          pl.rot += spin;
          pl.flipAccum += Math.abs(spin);
        } else {
          pl.rot = lerp(pl.rot, skiSlopeAngle(worldX + pl.x), Math.min(1, dt * 6));
        }
        if (pl.y >= gy) {
          pl.y = gy; pl.vy = 0; pl.grounded = true;
          if (pl.flipAccum >= Math.PI * 1.65) {
            popTrick('✦ 360° 后空翻完美落地！', '#ffce19');
          }
          pl.flipAccum = 0;
          pl.rot = skiSlopeAngle(worldX + pl.x);
        }
      }
    }

    // 3. Poetic Street Bike Double-Jump Physics
    if (routeId === 'bike') {
      const roadY = H * 0.72 - 18;
      if (!pl.grounded) {
        pl.vy += 1080 * dt;
        pl.y += pl.vy * dt;
        pl.rot = Math.max(-0.35, Math.min(0.28, pl.vy * 0.001));
        if (pl.y >= roadY) {
          pl.y = roadY; pl.vy = 0; pl.grounded = true; pl.jumpsLeft = 2; pl.rot = 0;
        }
      } else {
        pl.y = roadY; pl.rot = 0;
      }
    }

    // Check Floating Golden Speed Rings
    ensureRings();
    rings.forEach(rg => {
      const sx = rg.wx - worldX;
      if (!rg.got && Math.hypot(sx - pl.x, rg.y - pl.y) < 38) {
        rg.got = true;
        popTrick('✦ 穿越流光环 +加速！', ROUTES[routeId].stages[stageIdx].accent);
      }
    });

    // Update trailing flowing scarf
    scarf[0].x = pl.x - 6; scarf[0].y = pl.y - 4;
    for (let i = 1; i < scarf.length; i++) {
      const p = scarf[i - 1], c = scarf[i];
      c.x -= speed * 0.58 * dt;
      c.y += Math.sin(time * 9 - i * 0.6) * 18 * dt;
      const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (d > 6) { c.x = p.x + (dx / d) * 6; c.y = p.y + (dy / d) * 6; }
    }

    updateStageHud();
    if (worldX >= stageStartX + STAGE_LEN) {
      openLandmarkQuiz();
    }
  }

  // ===== RICH 2.5D CITY SCENERY RENDERER =====
  function drawWorld(dt) {
    const st = ROUTES[routeId].stages[stageIdx];
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, st.sky[0]); g.addColorStop(0.42, st.sky[1]);
    g.addColorStop(0.75, st.sky[2]); g.addColorStop(1, st.sky[3]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Stars / Aurora / Glowing Moon-Sun
    if (st.landmark === 'aurora') {
      for (let b = 0; b < 3; b++) {
        const ag = ctx.createLinearGradient(0, H * 0.04, 0, H * 0.45);
        ag.addColorStop(0, 'rgba(52,211,153,0)');
        ag.addColorStop(0.5, b === 0 ? 'rgba(52,211,153,0.45)' : (b === 1 ? 'rgba(56,189,248,0.34)' : 'rgba(192,132,252,0.28)'));
        ag.addColorStop(1, 'rgba(52,211,153,0)');
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.moveTo(0, H * 0.45);
        for (let x = 0; x <= W; x += 22) ctx.lineTo(x, H * (0.1 + b * 0.06) + Math.sin(x * 0.008 + time + b) * 26);
        ctx.lineTo(W, H * 0.45); ctx.closePath(); ctx.fill();
      }
    } else {
      const sx = W * 0.76, sy = H * 0.28;
      const sg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 92);
      sg.addColorStop(0, 'rgba(255,250,224,0.92)');
      sg.addColorStop(0.4, 'rgba(255,206,120,0.34)');
      sg.addColorStop(1, 'rgba(255,206,120,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 92, 0, Math.PI * 2); ctx.fill();
    }

    // Landmark Iconic Far Silhouettes!
    if (st.landmark === 'eiffel') {
      // Sparkling Eiffel Tower rising on the Paris skyline!
      const ex = W * 0.72 - ((worldX * 0.05) % 180);
      const ey = H * 0.78;
      ctx.save(); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex, ey - 210); ctx.quadraticCurveTo(ex - 12, ey - 90, ex - 52, ey);
      ctx.moveTo(ex, ey - 210); ctx.quadraticCurveTo(ex + 12, ey - 90, ex + 52, ey);
      ctx.moveTo(ex - 28, ey - 70); ctx.lineTo(ex + 28, ey - 70);
      ctx.moveTo(ex - 16, ey - 130); ctx.lineTo(ex + 16, ey - 130);
      ctx.stroke();
      for (let s = 0; s < 14; s++) {
        if ((Math.floor(time * 8) + s) % 3 === 0) {
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(ex + ((s * 17) % 36 - 18), ey - 30 - s * 12, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    } else if (st.landmark === 'windmill') {
      // Turning Dutch Windmills along Amsterdam canal!
      const off = (worldX * 0.25) % 340;
      for (let k = -1; k <= Math.ceil(W / 340) + 1; k++) {
        const mx = k * 340 - off + 160, my = H * 0.72;
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.moveTo(mx - 22, my); ctx.lineTo(mx - 12, my - 72); ctx.lineTo(mx + 12, my - 72); ctx.lineTo(mx + 22, my); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.translate(mx, my - 64); ctx.rotate(time * 1.1);
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
        for (let b = 0; b < 4; b++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -48); ctx.stroke(); }
        ctx.restore();
      }
    } else if (st.landmark === 'torii') {
      // Rhythmic Vermilion Kyoto Torii Gates!
      const off = (worldX * 0.45) % 190;
      for (let k = -1; k <= Math.ceil(W / 190) + 1; k++) {
        const tx = k * 190 - off, ty = H * 0.72;
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(tx + 18, ty - 90, 10, 90); ctx.fillRect(tx + 72, ty - 90, 10, 90);
        ctx.fillRect(tx + 8, ty - 74, 84, 8);
        ctx.fillStyle = '#1f1722';
        ctx.fillRect(tx + 2, ty - 92, 96, 8);
      }
    }

    // Playable Terrain Layer per Mode!
    if (routeId === 'swing') {
      // 2.5D Lit Skyscraper Rooftops!
      roofs.forEach(r => {
        const sx = r.x - worldX;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(sx, r.y, r.w, H - r.y);
        ctx.fillStyle = st.accent;
        ctx.fillRect(sx, r.y, r.w, 4); // Neon roof ledge!
        for (let wy = r.y + 14; wy < H - 12; wy += 16) {
          for (let wx = sx + 12; wx < sx + r.w - 14; wx += 18) {
            if ((Math.round(r.x) + wx + wy) % 3 !== 0) {
              ctx.fillStyle = (wx + wy) % 2 === 0 ? 'rgba(253,224,138,0.65)' : 'rgba(56,189,248,0.5)';
              ctx.fillRect(wx, wy, 7, 9);
            }
          }
        }
      });
    } else if (routeId === 'ski') {
      // Far snow peaks + rolling Alto alpine slope!
      const farOff = (worldX * 0.16) % 320;
      ctx.fillStyle = 'rgba(15, 30, 58, 0.55)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = -320; x <= W + 320; x += 80) {
        const px = x - farOff;
        ctx.lineTo(px, H * 0.34 - Math.abs(Math.sin(x * 0.01)) * 60);
      }
      ctx.lineTo(W + 320, H); ctx.closePath(); ctx.fill();

      // Main playable snow slope with pine silhouettes
      ctx.fillStyle = st.landmark === 'waterfall' ? '#d9f2e6' : '#f1f5f9';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 12) ctx.lineTo(x, skiGroundY(worldX + x));
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = st.accent; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 12) { const y = skiGroundY(worldX + x); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
    } else {
      // Scenic Bike Boardwalk / Canal Road + Water Reflections!
      const roadY = H * 0.72;
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, roadY, W, 22);
      ctx.fillStyle = st.accent;
      const dashOff = worldX % 60;
      for (let x = -60; x < W + 60; x += 60) ctx.fillRect(x - dashOff, roadY + 9, 28, 3);
      ctx.fillStyle = 'rgba(10, 22, 46, 0.82)'; ctx.fillRect(0, roadY + 22, W, H - roadY - 22);
    }

    // Approaching Luminous Landmark Archway!
    const archX = stageStartX + STAGE_LEN - worldX + pl.x;
    if (archX < W + 120) {
      ctx.save();
      const ag = ctx.createLinearGradient(archX, 0, archX, H);
      ag.addColorStop(0, 'rgba(255,230,138,0)'); ag.addColorStop(0.5, 'rgba(255,230,138,0.65)'); ag.addColorStop(1, 'rgba(255,230,138,0.15)');
      ctx.fillStyle = ag; ctx.fillRect(archX - 18, 0, 36, H);
      ctx.fillStyle = '#fef3c7'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`✦ ${st.city}明信片星门`, archX, H * 0.24);
      ctx.restore();
    }

    // Golden Floating Speed Rings
    rings.forEach(rg => {
      const sx = rg.wx - worldX;
      ctx.save();
      ctx.strokeStyle = st.accent; ctx.lineWidth = 3.5; ctx.shadowColor = st.accent; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.ellipse(sx, rg.y, 13, 24, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });

    // Golden Silk Grapple Line when swinging!
    if (routeId === 'swing' && pl.swinging) {
      ctx.save();
      ctx.strokeStyle = '#ffce19'; ctx.lineWidth = 3; ctx.shadowColor = '#ffce19'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(pl.x, pl.y - 6); ctx.lineTo(pl.anchorX, pl.anchorY); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(pl.anchorX, pl.anchorY, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Flowing Poetic Scarf Ribbon
    ctx.save();
    for (let i = 1; i < scarf.length; i++) {
      const r = 1 - i / scarf.length;
      ctx.strokeStyle = boostTimer > 0 ? `rgba(255,206,25,${0.95 * r})` : `rgba(255,115,150,${0.9 * r})`;
      ctx.lineWidth = Math.max(2, 11 * r); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(scarf[i - 1].x, scarf[i - 1].y); ctx.lineTo(scarf[i].x, scarf[i].y); ctx.stroke();
    }
    ctx.restore();

    // Expressive Character Silhouette per Mode!
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.rotate(pl.rot);
    if (boostTimer > 0) { ctx.shadowColor = '#ffce19'; ctx.shadowBlur = 20; }
    if (routeId === 'bike') {
      // Stylized Glowing Bicycle + Rider!
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(-13, 10, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(13, 10, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-13, 10); ctx.lineTo(0, -3); ctx.lineTo(13, 10); ctx.moveTo(0, -3); ctx.lineTo(-4, -14); ctx.stroke();
      ctx.fillStyle = '#ffce19'; ctx.beginPath(); ctx.arc(-2, -19, 5.5, 0, Math.PI * 2); ctx.fill();
    } else if (routeId === 'ski') {
      // Alto-style Caped Skier + Ski Board!
      ctx.strokeStyle = '#ffce19'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(18, 14); ctx.lineTo(23, 9); ctx.stroke();
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-10, 12); ctx.lineTo(10, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffce19'; ctx.beginPath(); ctx.arc(2, -18, 5.8, 0, Math.PI * 2); ctx.fill();
    } else {
      // Agile Spider-Journey Rooftop Runner!
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath(); ctx.moveTo(6, -12); ctx.lineTo(-10, 10); ctx.lineTo(10, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffce19'; ctx.beginPath(); ctx.arc(6, -17, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Bursts & Trick Floats
    bursts.forEach(p => {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, p.r), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    bursts = bursts.filter(p => p.life > 0);

    floats.forEach(f => {
      f.life -= dt; f.y -= 36 * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = '900 16px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y); ctx.restore();
    });
    floats = floats.filter(f => f.life > 0);
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    time += dt;
    stepPhysics(dt);
    drawWorld(dt);
    rafId = requestAnimationFrame(loop);
  }

  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    onPressStart();
  });
  canvas.addEventListener('pointerup', onPressEnd);
  canvas.addEventListener('pointercancel', onPressEnd);
  document.getElementById('adv-act-btn').onpointerdown = onPressStart;
  document.getElementById('adv-act-btn').onpointerup = onPressEnd;

  document.getElementById('adv-menu-btn').onclick = () => {
    state = 'idle';
    document.getElementById('adv-start-cover').hidden = false;
    document.getElementById('adv-quiz-card').hidden = true;
    document.getElementById('adv-postcard-modal').hidden = true;
    document.getElementById('adv-finale-modal').hidden = true;
  };
  document.getElementById('adv-try-other').onclick = () => {
    const order = ['swing', 'ski', 'bike'];
    startRoute(order[(order.indexOf(routeId) + 1) % order.length]);
  };
  document.getElementById('adv-replay').onclick = () => startRoute(routeId);
  document.getElementById('adv-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('adv-sfx-btn');
    b.classList.toggle('is-on', sfxOn); b.textContent = sfxOn ? '🎵 音乐音效开' : '🔇 静音';
  };

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'sky-drift') {
      resize(); renderLadder(); renderModeStrip();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderLadder();
  renderModeStrip();
  resize();
})();
