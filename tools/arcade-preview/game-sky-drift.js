(() => {
  const host = document.getElementById('panel-sky-drift');
  if (!host) return;

  const LS_KEY = 'lj_arcade_sky_v2';
  const tr = (zh, en) => (window.__lj && window.__lj.english ? en : zh);

  const TIERS = [
    { id: 'AURORA', code: '✦ 极光旅人', cls: 't-ur', minGold: 5, titleZh: '极光同频者 · 5 城全盛绽放', titleEn: 'Aurora Kindred · All 5 Cities Bloomed', subZh: '5/5 黄金秘境全绽放 · 满翼光之友', subEn: '5/5 Golden Blooms · Full Wings' },
    { id: 'STAR', code: '✧ 云海同行', cls: 't-ssr', minGold: 3, titleZh: '星海同行人 · 暖光披风', titleEn: 'Starlight Companion', subZh: '3–4 城黄金绽放 · 山河留光', subEn: '3–4 Golden Blooms' },
    { id: 'CLOUD', code: '⋆ 巡风旅客', cls: 't-sr', minGold: 1, titleZh: '云端偶遇者 · 拾光旅人', titleEn: 'Cloud Wanderer', subZh: '点亮 1–2 城盛景 · 披风初燃', subEn: '1–2 Golden Blooms' },
    { id: 'MIST', code: '· 一期一会', cls: 't-r', minGold: 0, titleZh: '一期一会客 · 初入云海', titleEn: 'First-Light Visitor', subZh: '飞过山河 · 留下一束微光', subEn: 'Flew through the mist' },
  ];

  const BIOMES = [
    {
      id: 'xinjiang', icon: '🏔️', name: '新疆 · 雪山湖泊',
      tag: '第 1 站 · 新疆草原与赛里木湖',
      mistSky: ['#2b3140', '#485063', '#737b8c', '#9da4b0'],
      goldSky: ['#0f2857', '#255c99', '#e88b55', '#ffd88a'],
      silverSky: ['#1a2540', '#314468', '#687d9e', '#b8c8dc'],
      q: '在新疆草原奔跑时，阿蓝总觉得身后跟着一只“兢兢业业的小宠物朋友”，它其实是？',
      opts: [
        { txt: '一路自动跟拍他的大疆无人机（虽挂过 4 次树，但依然带它看辽阔草原）', gold: true, reply: '✦ 日照金山绽放！雪峰镀金、赛里木湖碧波荡漾——镜头拉远，人就小了，世界真美。' },
        { txt: '一只跟着越野车跑了十公里的草原牧羊犬', gold: false, reply: '✧ 月色微光绽放 · 其实是身后紧紧跟着的无人机啦！它替他记下了整片草原的自由。' },
      ],
    },
    {
      id: 'athens', icon: '🏛️', name: '雅典 · 卫城日出',
      tag: '第 2 站 · 雅典卫城与爱琴海',
      mistSky: ['#2e2c3a', '#4d4859', '#777180', '#9f99a6'],
      goldSky: ['#1d356b', '#4d6ea8', '#f29e74', '#ffe1a8'],
      silverSky: ['#1f2947', '#3f4c70', '#7e8ba8', '#cbd5e1'],
      q: '阿蓝去雅典追日出，除了拍下湿润石板巷与古神庙，还顺手解锁了什么“名场面”？',
      opts: [
        { txt: '无人机精准挂在了雅典山坡的树上，成就“全球挂树大师”一战', gold: true, reply: '✦ 爱琴海晨光绽放！白墙蓝顶亮起地中海金辉，海风吹过湿润的古石阶！' },
        { txt: '在卫城脚下偶遇了高中班主任一起吃早餐', gold: false, reply: '✧ 柔雾晨曦绽放 · 其实是无人机挂在了雅典山坡的树上！但雨后石板巷的日出真难忘。' },
      ],
    },
    {
      id: 'banff', icon: '❄️', name: '班夫 · 雪国极光',
      tag: '第 3 站 · 卡尔加里与落基山雪国',
      mistSky: ['#1f2733', '#364152', '#525f73', '#738094'],
      goldSky: ['#061326', '#0d2b45', '#1d5b66', '#4cc9a0'],
      silverSky: ['#0f172a', '#1e293b', '#334155', '#64748b'],
      q: '在加拿大卡尔加里出差看雪的那晚，阿蓝拿起原本拍风景的相机去拍了谁？',
      opts: [
        { txt: '一群平时严肃写 3GPP 通信标准的工程师，在台上组乐队摇滚演出！', gold: true, reply: '✦ 落基山极光大爆发！雪地木屋齐亮暖灯，绚烂绿紫极光铺满整片夜空！' },
        { txt: '在雪地里一个人拍了三小时极光延时摄影', gold: false, reply: '✧ 银雪星夜绽放 · 那晚他给一群搞通信标准的工程师乐队做了多机位全场直播！' },
      ],
    },
    {
      id: 'kyoto', icon: '⛩️', name: '京都 · 红枫鸟居',
      tag: '第 4 站 · 京都红枫与福冈海风',
      mistSky: ['#322b33', '#524752', '#7a6f7a', '#a197a1'],
      goldSky: ['#2b1438', '#7d2a4e', '#de5f47', '#ffbe6b'],
      silverSky: ['#231e36', '#443a5e', '#766b8f', '#b4abc7'],
      q: '阿蓝 30 岁之后突然买齐 Pocket 3/4、Action 与无人机疯狂记录旅行，最戳心的原因是？',
      opts: [
        { txt: '“不再相信自己的记忆了，想替自己和爱的人留住鲜活的视频，老了回看会开心”', gold: true, reply: '✦ 绯红枫叶漫天飞舞！千本鸟居与石灯笼逐盏通明，这一刻的暖风被永远存进了相册。' },
        { txt: '“想趁着出差顺便把所有航拍和相机都测一遍出测评报告”', gold: false, reply: '✧ 暮色微风绽放 · 他曾从不爱拍照，30 岁后才发现：视频比记忆更忠实地留住了珍贵的人。' },
      ],
    },
    {
      id: 'shenzhen', icon: '🌆', name: '深圳 · 维港灯海',
      tag: '第 5 站 · 深圳湾与归家灯火',
      mistSky: ['#1c212b', '#2f3747', '#4b5568', '#6b758a'],
      goldSky: ['#09122c', '#182b5c', '#3c4a8a', '#f29f67'],
      silverSky: ['#0f172a', '#1e2c4a', '#394f78', '#8aa0c4'],
      q: '飞遍 92 座城回到深圳的家，是什么让“70% INFP”的阿蓝瞬间卸下防备、满血复活？',
      opts: [
        { txt: '听见家里 8.7kg 蓝猫沉甸甸的脚步声，缩回电脑前像暑假少年一样安静充电', gold: true, reply: '✦ 维港与深圳湾万家灯火齐明！绚烂烟火绽放夜空——哪怕一期一会，愿我们也曾彼此照亮。' },
        { txt: '一落地就约二十个陌生人通宵办社交派对', gold: false, reply: '✧ 静谧港湾亮灯 · 70% INFP 落地最想回窝撸 8.7kg 蓝猫安静充电啦，但见到老友依然超真诚！' },
      ],
    },
  ];

  // Lush Sky-style Web Audio Harp + Reverb Delay
  let sfxOn = true;
  let actx = null;
  let delayNode = null;
  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const d = actx.createDelay(1.0);
        const fb = actx.createGain();
        const wet = actx.createGain();
        d.delayTime.value = 0.28; fb.gain.value = 0.36; wet.gain.value = 0.34;
        d.connect(fb); fb.connect(d);
        d.connect(wet); wet.connect(actx.destination);
        delayNode = d;
      }
      if (actx.state === 'suspended') actx.resume();
      return { ctx: actx, echo: delayNode };
    } catch { return null; }
  }
  const SCALE = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99, 880.00, 987.77, 1174.66];
  function playHarp(freq, vol = 0.08, dur = 1.4, delay = 0) {
    const a = getAudio(); if (!a) return;
    const { ctx: c, echo } = a;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    g2.gain.value = 0.2;
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(c.destination);
    if (echo) g.connect(echo);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.04); o2.stop(t + dur + 0.04);
  }
  function playCall(idx) {
    const f = SCALE[Math.min(idx + 2, SCALE.length - 3)];
    playHarp(f, 0.09, 1.3, 0);
    playHarp(f * 1.5, 0.05, 1.5, 0.07);
  }
  function playLandscapeBloom(gold) {
    const notes = gold ? [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66] : [293.66, 329.63, 440, 587.33, 659.25];
    notes.forEach((f, i) => playHarp(f, 0.085, 2.2, i * 0.085));
  }

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } }
  function saveRec(goldCnt, orbCnt) {
    const r = loadRec();
    r.journeys = (r.journeys || 0) + 1;
    r.bestGold = Math.max(r.bestGold || 0, goldCnt);
    r.bestOrbs = Math.max(r.bestOrbs || 0, orbCnt);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
    return r;
  }

  host.innerHTML = `
    <div class="sky-root">
      <div class="ng-board-ribbon sky-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot" style="background:#f6d38b;box-shadow:0 0 0 4px rgba(246,211,139,.28)"></span>
            <strong>2.5D 云海巡游 · 阿蓝的 5 大秘境（光遇文艺风 V2）</strong>
            <small id="sky-my-stats">选一座去过的城起飞 · 答对瞬间绽放整片绝美山河！</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="sky-sfx-btn" class="ng-mini-btn is-on">🎵 竖琴音效开</button>
            <button type="button" id="sky-restart-btn" class="ng-mini-btn">✦ 重新选城</button>
          </div>
        </div>
        <div id="sky-ladder" class="ng-ladder sky-ladder"></div>
      </div>

      <div class="sky-stage-shell">
        <div class="sky-city-strip" id="sky-city-strip" role="tablist" aria-label="切换秘境城市"></div>

        <div class="sky-hud">
          <div class="sky-progress">
            <span class="sky-hud-k" id="sky-biome-lbl">🏔️ 新疆 · 雪山湖泊</span>
            <span class="sky-dot-sep">·</span>
            <span class="sky-hud-k">状态</span>
            <strong id="sky-bloom-lbl">灰雾沉睡中</strong>
            <span class="sky-dot-sep">·</span>
            <span class="sky-hud-k">盛景绽放</span>
            <strong id="sky-gold-lbl">0 / 5</strong>
          </div>
          <div class="sky-hud-btns">
            <button type="button" id="sky-call-btn" class="sky-call-btn">✦ 展翼轻鸣</button>
            <button type="button" id="sky-next-btn" class="sky-next-btn" hidden>飞往下一城 →</button>
          </div>
        </div>

        <div class="sky-canvas-wrap" id="sky-canvas-wrap">
          <canvas id="sky-canvas" class="sky-canvas"></canvas>

          <div id="sky-start-cover" class="sky-cover">
            <div class="sky-cover-tag">2.5D 视差山河 · 光遇治愈系巡游 V2</div>
            <h2>飞越阿蓝去过的 5 座奇景<br/>答对一题，唤醒整片绝美山河</h2>
            <p>🏔️ <strong>高山流水 · 卫城日出 · 落基山雪国极光 · 红枫千本鸟居 · 维港灯海</strong><br/>每座城最初沉睡在灰雾中；操作光之旅人飞抵记忆星碑、答对问题，整片 2.5D 风景瞬间绽放出绚丽色彩与光影！</p>
            <div class="sky-pick-grid" id="sky-pick-grid"></div>
            <button type="button" id="sky-start-btn" class="sky-go-btn">✦ 从新疆起飞 · 环游 5 大秘境</button>
          </div>

          <div id="sky-whisper-card" class="sky-whisper-card" hidden>
            <div class="sky-w-city" id="sky-w-city"></div>
            <p class="sky-w-q" id="sky-w-q"></p>
            <div class="sky-w-opts" id="sky-w-opts"></div>
          </div>

          <div id="sky-toast" class="sky-toast" hidden></div>

          <div id="sky-finale-card" class="sky-whisper-card sky-finale-card" hidden>
            <div class="sky-w-city" id="sky-fin-tier">✦ 极光同频者</div>
            <h3 id="sky-fin-title">5 大奇景全盛绽放！</h3>
            <p id="sky-fin-poem"></p>
            <div class="sky-fin-meta">
              <div><b id="sky-fm-gold">5/5</b><span>黄金盛景绽放</span></div>
              <div><b id="sky-fm-orbs">24</b><span>收集云海光羽</span></div>
              <div><b id="sky-fm-wings">满翼</b><span>光之披风</span></div>
            </div>
            <div class="sky-fin-actions">
              <button type="button" id="sky-keep-flying-btn" class="sky-ghost-btn">留在这片风景自由飞翔</button>
              <button type="button" id="sky-again-btn" class="sky-go-btn">✦ 再游一次山河</button>
            </div>
          </div>
        </div>

        <div class="sky-foot-hint" id="sky-foot-hint">
          🕊️ 单指轻点或拖动天空控制光之旅人升降飞行；穿过前方发光的「记忆星碑」即可触发山河绽放！
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('sky-canvas-wrap');

  let W = 800, H = 480, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let state = 'idle'; // idle | flying | whisper | bloomed | finale
  let biomeIdx = 0;
  let scrollX = 0;
  let time = 0;
  let lastTs = 0;
  let rafId = null;

  // Per-biome bloom state: 0 = mist, 1 = silver, 2 = gold full bloom!
  let biomeStatus = BIOMES.map(() => 0);
  let bloomAnim = 0; // 0..1 smooth landscape color & light expansion
  let bloomWave = null; // expanding radial shockwave from traveler/shrine
  let shrineX = 1200; // approaches from right so player glides through scenery first!
  let orbCount = 0;

  // Expressive 2.5D Caped Traveler
  const player = { x: 150, y: 210, vy: 0, ty: 210, tx: 160, flap: 0, glow: 1 };
  const cape = Array.from({ length: 14 }, () => ({ x: 150, y: 210 }));

  let particles = [];
  let orbs = [];
  let ripples = [];
  let fireworks = [];
  let pointerDown = false;

  const lerp = (a, b, t) => a + (b - a) * t;
  function hexToRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  function mixHex(h1, h2, t) {
    const a = hexToRgb(h1), b = hexToRgb(h2);
    return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
  }

  function renderLadder() {
    const rec = loadRec();
    const best = rec.bestGold ?? -1;
    const bestTier = rec.journeys ? TIERS.find(t => best >= t.minGold)?.id : null;
    document.getElementById('sky-my-stats').textContent = rec.journeys
      ? `已完成 ${rec.journeys} 次山河巡游 · 最高绽放 ${rec.bestGold}/5 黄金奇景`
      : '选一座阿蓝去过的城市起飞，答对唤醒整片 2.5D 绝美风景！';
    document.getElementById('sky-ladder').innerHTML = TIERS.map(t => `
      <div class="ng-tier ${t.cls} sky-tier ${bestTier === t.id ? 'is-me' : ''}">
        <div class="ng-tier-top">
          <span class="ng-tier-code">${t.code}</span>
          ${bestTier === t.id ? '<span class="ng-me-pin">✦ 你的星印</span>' : ''}
        </div>
        <strong>${tr(t.titleZh, t.titleEn)}</strong>
        <small>${tr(t.subZh, t.subEn)}</small>
      </div>
    `).join('');
  }

  function renderCityStrip() {
    const strip = document.getElementById('sky-city-strip');
    strip.innerHTML = BIOMES.map((b, i) => {
      const st = biomeStatus[i];
      const badge = st === 2 ? '✦ 盛景' : (st === 1 ? '✧ 微光' : '☁ 灰雾');
      return `<button type="button" class="sky-city-chip ${i === biomeIdx ? 'active' : ''} ${st === 2 ? 'gold' : (st === 1 ? 'silver' : '')}" data-bi="${i}">
        <span>${b.icon} ${b.name.split(' · ')[0]}</span><em>${badge}</em>
      </button>`;
    }).join('');
    strip.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => enterBiome(Number(btn.dataset.bi), true);
    });
  }

  function renderPickGrid() {
    const g = document.getElementById('sky-pick-grid');
    g.innerHTML = BIOMES.map((b, i) => `<button type="button" class="sky-pick-pill" data-bi="${i}">${b.icon} ${b.name}</button>`).join('');
    g.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => enterBiome(Number(btn.dataset.bi), true);
    });
  }

  function spawnAmbientParticles() {
    particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.85,
      r: 1.8 + Math.random() * 3.5,
      vx: -25 - Math.random() * 45,
      vy: 14 + Math.random() * 34,
      ph: Math.random() * Math.PI * 2,
    }));
    orbs = Array.from({ length: 5 }, (_, i) => ({
      x: W * (0.45 + i * 0.22),
      y: H * (0.24 + (i % 3) * 0.17),
      ph: Math.random() * Math.PI * 2,
    }));
    fireworks = [];
  }

  function updateHud() {
    const b = BIOMES[biomeIdx];
    const st = biomeStatus[biomeIdx];
    const goldCnt = biomeStatus.filter(s => s === 2).length;
    const anyLit = biomeStatus.filter(s => s > 0).length;
    document.getElementById('sky-biome-lbl').textContent = `${b.icon} ${b.name}`;
    document.getElementById('sky-bloom-lbl').textContent = st === 2 ? '✦ 黄金奇景已绽放' : (st === 1 ? '✧ 月色微光已亮' : '☁ 灰雾沉睡（飞向星碑）');
    document.getElementById('sky-gold-lbl').textContent = `${goldCnt} / 5`;
    const nxtBtn = document.getElementById('sky-next-btn');
    nxtBtn.hidden = st === 0 || state === 'idle' || state === 'whisper';
    nxtBtn.textContent = anyLit >= 5 ? '✨ 查看 5 城巡游纪念 →' : `飞往下一城：${BIOMES[(biomeIdx + 1) % BIOMES.length].icon} →`;
    renderCityStrip();
  }

  function enterBiome(idx, fromClick = false) {
    resize();
    biomeIdx = idx;
    state = biomeStatus[idx] > 0 ? 'bloomed' : 'flying';
    bloomAnim = biomeStatus[idx] > 0 ? 1 : 0;
    bloomWave = null;
    shrineX = W + 280; // Approaches smoothly in ~3 seconds of joyful flight!
    player.x = Math.min(W * 0.24, 175);
    player.y = H * 0.42;
    player.tx = player.x;
    player.ty = H * 0.42;
    player.vy = 0;
    cape.forEach((c, k) => { c.x = player.x - k * 5; c.y = player.y; });
    spawnAmbientParticles();

    document.getElementById('sky-start-cover').hidden = true;
    document.getElementById('sky-whisper-card').hidden = true;
    document.getElementById('sky-finale-card').hidden = true;
    updateHud();
    document.getElementById('sky-foot-hint').textContent = biomeStatus[idx] > 0
      ? `✨ 正在自由巡游【${BIOMES[idx].name}】盛景！可点上方城市标签随时切换其他秘境`
      : `🕊️ 正在飞越灰雾中的【${BIOMES[idx].name}】！控制高度吃光球，前方「记忆星碑」即将抵达…`;
    if (fromClick) emitCall();
    lastTs = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function emitCall() {
    player.flap = 1.0;
    player.glow = 1.9;
    ripples.push({ x: player.x, y: player.y, r: 10, maxR: 150, alpha: 0.9, color: '#ffe599' });
    playCall(biomeIdx);
  }

  function showToast(text) {
    const el = document.getElementById('sky-toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, 4200);
  }

  function openShrineQuiz() {
    if (state !== 'flying') return;
    state = 'whisper';
    const b = BIOMES[biomeIdx];
    playHarp(587.33, 0.08, 1.4, 0);
    playHarp(880, 0.06, 1.6, 0.1);
    document.getElementById('sky-w-city').textContent = `${b.icon} ${b.tag}`;
    document.getElementById('sky-w-q').textContent = b.q;
    const opts = Math.random() > 0.5 ? b.opts : [...b.opts].reverse();
    const box = document.getElementById('sky-w-opts');
    box.innerHTML = opts.map((o, i) => `<button type="button" class="sky-opt-btn" data-i="${i}">${o.txt}</button>`).join('');
    document.getElementById('sky-whisper-card').hidden = false;

    box.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        const chosen = opts[Number(btn.dataset.i)];
        document.getElementById('sky-whisper-card').hidden = true;
        biomeStatus[biomeIdx] = chosen.gold ? 2 : 1;
        state = 'bloomed';
        bloomAnim = 0.02;
        bloomWave = { x: player.x + 20, y: player.y, r: 12, maxR: Math.hypot(W, H) * 1.1, gold: chosen.gold };
        playLandscapeBloom(chosen.gold);
        showToast(chosen.reply);
        updateHud();

        // Spawn celebratory burst of light / fireworks
        for (let k = 0; k < 5; k++) {
          fireworks.push({
            x: W * (0.2 + k * 0.15), y: H * (0.18 + (k % 2) * 0.12),
            r: 4, maxR: 52 + Math.random() * 24, life: 1.4 + k * 0.18, maxLife: 1.6,
            color: chosen.gold ? ['#ffce19', '#00f5d4', '#ff7597', '#fde68a', '#a78bfa'][k] : '#cbd5e1',
          });
        }
        document.getElementById('sky-foot-hint').textContent = `✨ 风景已盛放！自由滑翔欣赏片刻，随时点右上角「飞往下一城 →」继续环游`;
      };
    });
  }

  function openFinale() {
    state = 'finale';
    const goldCnt = biomeStatus.filter(s => s === 2).length;
    saveRec(goldCnt, orbCount);
    renderLadder();
    const tier = TIERS.find(t => goldCnt >= t.minGold) || TIERS[TIERS.length - 1];
    playLandscapeBloom(true);
    document.getElementById('sky-fin-tier').textContent = `${tier.code} · ${tier.titleZh}`;
    document.getElementById('sky-fin-title').textContent =
      goldCnt === 5 ? '5 大奇景全部黄金盛放！' : `已巡游全部 5 座城 · 绽放 ${goldCnt} 处黄金奇景`;
    document.getElementById('sky-fin-poem').textContent =
      '「从新疆赛里木湖的日照金山，到雅典卫城的晨光、落基山的满天极光、京都红枫与深圳湾万家灯火——谢谢你陪阿蓝重新飞过这片山河。一期一会，彼此照亮。」';
    document.getElementById('sky-fm-gold').textContent = `${goldCnt} / 5`;
    document.getElementById('sky-fm-orbs').textContent = String(orbCount);
    document.getElementById('sky-fm-wings').textContent = `${2 + goldCnt} 翼`;
    document.getElementById('sky-finale-card').hidden = false;
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(390, Math.round(window.innerWidth < 600 ? Math.min(rect.width * 1.15, 480) : Math.min(rect.width * 0.56, 480)));
    canvas.style.width = '100%';
    canvas.style.height = H + 'px';
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  // ---------- 2.5D MULTI-LAYER BIOME PAINTER ----------
  function drawBiomeWorld(dt) {
    const b = BIOMES[biomeIdx];
    const st = biomeStatus[biomeIdx];
    if (st > 0 && bloomAnim < 1) bloomAnim = Math.min(1, bloomAnim + dt * 0.95);
    const t = st === 0 ? 0 : bloomAnim;
    const targetSky = st === 2 ? b.goldSky : b.silverSky;

    // 1. Sky Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, mixHex(b.mistSky[0], targetSky[0], t));
    grad.addColorStop(0.42, mixHex(b.mistSky[1], targetSky[1], t));
    grad.addColorStop(0.74, mixHex(b.mistSky[2], targetSky[2], t));
    grad.addColorStop(1, mixHex(b.mistSky[3], targetSky[3], t));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 2. Celestial Layer (Sun / Moon / Stars / Aurora)
    if (b.id === 'banff' || b.id === 'shenzhen') {
      // Twinkling stars
      for (let i = 0; i < 48; i++) {
        const sx = ((i * 97 + 13) % 100) / 100 * W;
        const sy = ((i * 53 + 7) % 52) / 100 * H;
        const al = (0.2 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2 + i))) * (0.35 + 0.65 * t);
        ctx.fillStyle = `rgba(255,250,235,${al})`;
        ctx.beginPath(); ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2); ctx.fill();
      }
    }
    if (b.id === 'banff' && t > 0.05) {
      // Flowing multi-ribbon Aurora Borealis!!
      ctx.save();
      for (let band = 0; band < 3; band++) {
        const ag = ctx.createLinearGradient(0, H * 0.03, 0, H * 0.46);
        ag.addColorStop(0, 'rgba(52,211,153,0)');
        ag.addColorStop(0.45, band === 0 ? `rgba(52,211,153,${0.48 * t})` : (band === 1 ? `rgba(56,189,248,${0.36 * t})` : `rgba(192,132,252,${0.3 * t})`));
        ag.addColorStop(1, 'rgba(52,211,153,0)');
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, H * 0.48);
        for (let x = 0; x <= W; x += 20) {
          const y = H * (0.1 + band * 0.06) + Math.sin(x * 0.008 + time * (0.9 + band * 0.25)) * 28 + Math.cos(x * 0.017 - time * 0.6) * 14;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H * 0.48);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    } else if (b.id !== 'shenzhen') {
      // Glowing Sunrise / Sunset orb with rays
      const sunX = W * 0.74, sunY = H * (b.id === 'kyoto' ? 0.44 : 0.30);
      const sg = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 95);
      sg.addColorStop(0, `rgba(255,250,224,${0.35 + 0.65 * t})`);
      sg.addColorStop(0.35, `rgba(255,209,128,${0.18 + 0.42 * t})`);
      sg.addColorStop(1, 'rgba(255,209,128,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sunX, sunY, 95, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Far Parallax Mountains (Speed 0.18x)
    const farOff = (scrollX * 0.18) % 360;
    ctx.save();
    ctx.fillStyle = mixHex('#4b5362', b.id === 'xinjiang' ? '#274978' : (b.id === 'kyoto' ? '#4a2347' : (b.id === 'athens' ? '#4a6494' : '#182b47')), t);
    ctx.beginPath();
    ctx.moveTo(0, H * 0.78);
    for (let x = -360; x <= W + 360; x += 90) {
      const px = x - farOff;
      const peakH = H * (0.44 - Math.abs(Math.sin(x * 0.012)) * 0.18);
      ctx.lineTo(px, peakH);
      ctx.lineTo(px + 45, peakH + 34);
    }
    ctx.lineTo(W + 360, H * 0.78);
    ctx.closePath(); ctx.fill();

    // Snow caps & alpenglow gold rims on Xinjiang & Banff peaks!
    if (b.id === 'xinjiang' || b.id === 'banff') {
      ctx.fillStyle = mixHex('#cbd5e1', st === 2 && b.id === 'xinjiang' ? '#ffdfa0' : '#f1f5f9', t);
      for (let x = -360; x <= W + 360; x += 90) {
        const px = x - farOff;
        const peakH = H * (0.44 - Math.abs(Math.sin(x * 0.012)) * 0.18);
        ctx.beginPath();
        ctx.moveTo(px, peakH);
        ctx.lineTo(px - 22, peakH + 28);
        ctx.lineTo(px - 5, peakH + 22);
        ctx.lineTo(px + 10, peakH + 30);
        ctx.lineTo(px + 24, peakH + 24);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();

    // 4. Midground 2.5D Architecture, Waterfalls & Landmarks (Speed 0.45x)
    const waterY = H * 0.75;
    const midOff = (scrollX * 0.45) % 280;

    if (b.id === 'xinjiang') {
      // Layered sunlit alpine valley cliffs + natural curved waterfall + emerald meadows + grazing horses!
      ctx.fillStyle = mixHex('#4f5766', '#1e5b59', t);
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      for (let x = 0; x <= W; x += 24) {
        const y = waterY - 46 - Math.sin((x + scrollX * 0.3) * 0.009) * 32 - Math.cos((x + scrollX * 0.3) * 0.022) * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, waterY); ctx.closePath(); ctx.fill();

      // Cascading natural cliff waterfall (wide spaced 460px, organic tapered stream + soft mist cloud)
      const wfOff = (scrollX * 0.36) % 460;
      for (let k = -1; k <= Math.ceil(W / 460) + 1; k++) {
        const wx = k * 460 - wfOff + 210;
        const cliffTop = waterY - 68;
        const wfG = ctx.createLinearGradient(wx, cliffTop, wx, waterY);
        wfG.addColorStop(0, `rgba(255,255,255,${0.25 + 0.65 * t})`);
        wfG.addColorStop(0.6, `rgba(186,230,253,${0.32 + 0.55 * t})`);
        wfG.addColorStop(1, `rgba(224,242,254,${0.18 + 0.45 * t})`);
        ctx.fillStyle = wfG;
        ctx.beginPath();
        ctx.moveTo(wx - 5, cliffTop);
        ctx.quadraticCurveTo(wx + 6, cliffTop + 28, wx + 16, waterY);
        ctx.lineTo(wx - 10, waterY);
        ctx.quadraticCurveTo(wx - 6, cliffTop + 30, wx - 5, cliffTop);
        ctx.closePath(); ctx.fill();

        // Soft volumetric mist billows at base
        const mist = ctx.createRadialGradient(wx + 3, waterY - 2, 2, wx + 3, waterY - 2, 38);
        mist.addColorStop(0, `rgba(255,255,255,${0.25 + 0.45 * t})`);
        mist.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = mist;
        ctx.beginPath(); ctx.ellipse(wx + 3, waterY - 2, 38, 13, 0, 0, Math.PI * 2); ctx.fill();
      }

      // Foreground rolling emerald grassland + silhouette horses!
      ctx.fillStyle = mixHex('#5b646e', '#2d8a62', t);
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      for (let x = 0; x <= W; x += 20) {
        const y = waterY - 18 - Math.sin((x + scrollX * 0.5) * 0.014) * 16;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, waterY); ctx.closePath(); ctx.fill();

      // Tiny peaceful horse silhouettes on the prairie
      const hOff = (scrollX * 0.5) % 340;
      ctx.fillStyle = mixHex('#374151', '#1b4332', t);
      for (let k = -1; k <= Math.ceil(W / 340) + 1; k++) {
        const hx = k * 340 - hOff + 95;
        const hy = waterY - 20 - Math.sin((hx + scrollX * 0.5) * 0.014) * 14;
        ctx.fillRect(hx, hy - 7, 11, 5);
        ctx.fillRect(hx + 9, hy - 11, 4, 6);
        ctx.fillRect(hx + 1, hy - 2, 2, 5); ctx.fillRect(hx + 8, hy - 2, 2, 5);
      }
    } else if (b.id === 'athens') {
      // 2.5D Acropolis Parthenon Temple & Stepped Santorini White-Blue Domes!
      for (let k = -1; k <= Math.ceil(W / 280) + 1; k++) {
        const bx = k * 280 - midOff;
        // Rocky cliff shelf
        ctx.fillStyle = mixHex('#5d5866', '#9b7e6b', t);
        ctx.beginPath();
        ctx.moveTo(bx - 10, waterY); ctx.lineTo(bx + 30, waterY - 68);
        ctx.lineTo(bx + 195, waterY - 64); ctx.lineTo(bx + 240, waterY);
        ctx.closePath(); ctx.fill();

        // Parthenon Pediment + Columns
        const tx = bx + 48, ty = waterY - 68;
        ctx.fillStyle = mixHex('#9ca3af', '#fff4dc', t);
        ctx.fillRect(tx, ty - 6, 74, 6);
        for (let c = 0; c < 6; c++) ctx.fillRect(tx + 5 + c * 12, ty - 38, 6, 32);
        ctx.beginPath();
        ctx.moveTo(tx - 4, ty - 38); ctx.lineTo(tx + 37, ty - 56); ctx.lineTo(tx + 78, ty - 38);
        ctx.closePath(); ctx.fill();

        // Santorini Blue Dome + Whitewashed Houses
        const sx = bx + 140, sy = waterY - 62;
        ctx.fillStyle = mixHex('#aeb5c0', '#ffffff', t);
        ctx.fillRect(sx, sy - 30, 44, 30);
        ctx.fillRect(sx + 34, sy - 20, 28, 20);
        ctx.fillStyle = mixHex('#64748b', '#1d75d8', t);
        ctx.beginPath(); ctx.arc(sx + 22, sy - 30, 16, Math.PI, 0); ctx.fill();
        ctx.fillStyle = mixHex('#475569', '#ffce19', t);
        ctx.fillRect(sx + 10, sy - 16, 7, 10); ctx.fillRect(sx + 26, sy - 16, 7, 10);
      }
    } else if (b.id === 'banff') {
      // Snowy Pine Forest + Warm-Window Alpine Wooden Chalets!
      ctx.fillStyle = mixHex('#8592a6', '#e2eff8', t);
      ctx.fillRect(0, waterY - 18, W, 20);
      for (let k = -1; k <= Math.ceil(W / 280) + 1; k++) {
        const bx = k * 280 - midOff;
        // Layered snow pines
        [20, 56, 210, 246].forEach((ox, pi) => {
          const px = bx + ox, ph = 52 + (pi % 2) * 18;
          ctx.fillStyle = mixHex('#384452', '#134e4a', t);
          ctx.beginPath(); ctx.moveTo(px, waterY - 14 - ph); ctx.lineTo(px - 18, waterY - 14); ctx.lineTo(px + 18, waterY - 14); ctx.closePath(); ctx.fill();
          ctx.fillStyle = mixHex('#cbd5e1', '#ffffff', t);
          ctx.beginPath(); ctx.moveTo(px, waterY - 14 - ph); ctx.lineTo(px - 9, waterY - 14 - ph + 20); ctx.lineTo(px + 9, waterY - 14 - ph + 20); ctx.closePath(); ctx.fill();
        });
        // Alpine Chalet with glowing amber windows!
        const cx = bx + 106, cy = waterY - 14;
        ctx.fillStyle = mixHex('#4b5563', '#6b4226', t);
        ctx.fillRect(cx, cy - 34, 58, 34);
        ctx.fillStyle = mixHex('#94a3b8', '#f8fafc', t);
        ctx.beginPath(); ctx.moveTo(cx - 10, cy - 32); ctx.lineTo(cx + 29, cy - 62); ctx.lineTo(cx + 68, cy - 32); ctx.closePath(); ctx.fill();
        // Warm glowing windows bloom ON!
        ctx.fillStyle = t > 0.2 ? `rgba(255, 204, 85, ${0.35 + 0.65 * t})` : '#2b3440';
        ctx.shadowColor = '#ffae00'; ctx.shadowBlur = 14 * t;
        ctx.fillRect(cx + 10, cy - 22, 13, 13);
        ctx.fillRect(cx + 35, cy - 22, 13, 13);
        ctx.shadowBlur = 0;
      }
    } else if (b.id === 'kyoto') {
      // Rhythmic 2.5D Vermilion Torii Gates + Pagoda + Stone Lanterns!
      ctx.fillStyle = mixHex('#4f4952', '#4a1d32', t);
      ctx.fillRect(0, waterY - 16, W, 18);
      for (let k = -1; k <= Math.ceil(W / 180) + 1; k++) {
        const tx = k * 180 - ((scrollX * 0.5) % 180);
        const col = mixHex('#6b636e', '#e11d48', t);
        const topCol = mixHex('#3f3a42', '#1f1722', t);
        ctx.fillStyle = col;
        ctx.fillRect(tx + 18, waterY - 76, 9, 64);
        ctx.fillRect(tx + 66, waterY - 76, 9, 64);
        ctx.fillRect(tx + 10, waterY - 64, 74, 7);
        ctx.fillStyle = topCol;
        ctx.beginPath(); ctx.moveTo(tx + 2, waterY - 76); ctx.quadraticCurveTo(tx + 46, waterY - 88, tx + 92, waterY - 76);
        ctx.lineTo(tx + 86, waterY - 69); ctx.lineTo(tx + 8, waterY - 69); ctx.closePath(); ctx.fill();

        // Stone Lantern lighting up warm gold!
        const lx = tx + 124, ly = waterY - 14;
        ctx.fillStyle = mixHex('#7c7680', '#9c8c7e', t);
        ctx.fillRect(lx, ly - 24, 12, 24);
        ctx.fillRect(lx - 5, ly - 32, 22, 6);
        ctx.fillStyle = t > 0.15 ? `rgba(255, 224, 115, ${0.4 + 0.6 * t})` : '#4b4550';
        ctx.shadowColor = '#ffce19'; ctx.shadowBlur = 14 * t;
        ctx.fillRect(lx + 2, ly - 26, 8, 9);
        ctx.shadowBlur = 0;
      }
    } else if (b.id === 'shenzhen') {
      // 2.5D Victoria Harbour / Shenzhen Bay Skyscrapers + Cable Bridge!
      const bldgs = [
        { ox: 12, w: 38, h: 112 }, { ox: 58, w: 30, h: 80 }, { ox: 94, w: 46, h: 148 },
        { ox: 148, w: 34, h: 96 }, { ox: 192, w: 50, h: 132 }, { ox: 248, w: 28, h: 72 },
      ];
      for (let k = -1; k <= Math.ceil(W / 280) + 1; k++) {
        const bx = k * 280 - midOff;
        bldgs.forEach((bd, bi) => {
          const x = bx + bd.ox, y = waterY - bd.h;
          ctx.fillStyle = mixHex('#303847', '#131d3b', t);
          ctx.fillRect(x, y, bd.w, bd.h);
          if (bi === 2) { // Spire skyscraper
            ctx.beginPath(); ctx.moveTo(x + bd.w / 2, y - 24); ctx.lineTo(x + bd.w / 2 - 4, y); ctx.lineTo(x + bd.w / 2 + 4, y); ctx.fill();
          }
          // Glowing skyscraper window grids bloom on!
          if (t > 0.1) {
            for (let wy = y + 10; wy < waterY - 10; wy += 12) {
              for (let wx = x + 6; wx < x + bd.w - 8; wx += 9) {
                if ((wx * 7 + wy * 3 + bi) % 5 !== 0) {
                  ctx.fillStyle = (wx + wy) % 3 === 0 ? `rgba(56, 189, 248, ${0.75 * t})` : `rgba(253, 224, 138, ${0.82 * t})`;
                  ctx.fillRect(wx, wy, 4, 6);
                }
              }
            }
          }
        });
      }
    }

    // 5. Shimmering Water / Glacial Lake Foreground Layer with LIVE Reflections!
    const wGrad = ctx.createLinearGradient(0, waterY, 0, H);
    wGrad.addColorStop(0, mixHex('#434b5c', b.id === 'xinjiang' ? '#0e7490' : (b.id === 'athens' ? '#1d4ed8' : (b.id === 'banff' ? '#164e63' : (b.id === 'kyoto' ? '#7c2d48' : '#0f172a'))), t));
    wGrad.addColorStop(1, mixHex('#272d38', b.id === 'xinjiang' ? '#082f49' : '#090e1f', t));
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, waterY, W, H - waterY);

    // Animated horizontal water shimmer ripples + traveler glow reflection
    ctx.save();
    for (let i = 0; i < 22; i++) {
      const rx = ((i * 89 - scrollX * 0.7) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const ry = waterY + 6 + (i % 7) * ((H - waterY - 12) / 7);
      const rw = 20 + (i % 4) * 14;
      ctx.fillStyle = `rgba(255, 240, 195, ${(0.08 + 0.28 * t) * (0.5 + 0.5 * Math.sin(time * 3 + i))})`;
      ctx.fillRect(rx, ry, rw, 2);
    }
    // Traveler golden reflection on water!
    const reflY = waterY + Math.max(8, (waterY - player.y) * 0.25);
    const rg = ctx.createRadialGradient(player.x, reflY, 2, player.x, reflY, 44);
    rg.addColorStop(0, 'rgba(255, 228, 148, 0.35)');
    rg.addColorStop(1, 'rgba(255, 228, 148, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(player.x, reflY, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 6. Approaching 2.5D Memory Shrine Obelisk (when city is still misty!)
    if (st === 0) {
      if (state === 'flying') {
        shrineX -= 92 * dt;
        if (shrineX < player.x + 28) openShrineQuiz();
      }
      const sy = H * 0.52 + Math.sin(time * 2.2) * 10;
      ctx.save();
      const obG = ctx.createRadialGradient(shrineX, sy, 6, shrineX, sy, 68);
      obG.addColorStop(0, 'rgba(255, 245, 200, 0.92)');
      obG.addColorStop(0.45, 'rgba(255, 206, 85, 0.38)');
      obG.addColorStop(1, 'rgba(255, 206, 85, 0)');
      ctx.fillStyle = obG;
      ctx.beginPath(); ctx.arc(shrineX, sy, 68, 0, Math.PI * 2); ctx.fill();

      // Beacon pillar of light reaching the sky
      const pillar = ctx.createLinearGradient(shrineX, 0, shrineX, waterY);
      pillar.addColorStop(0, 'rgba(255,235,160,0)');
      pillar.addColorStop(0.5, 'rgba(255,235,160,0.32)');
      pillar.addColorStop(1, 'rgba(255,235,160,0.08)');
      ctx.fillStyle = pillar;
      ctx.fillRect(shrineX - 14, 0, 28, waterY);

      // Floating 2.5D Diamond Shrine Stone
      ctx.fillStyle = '#fff9e6';
      ctx.strokeStyle = '#ffce19';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(shrineX, sy - 24); ctx.lineTo(shrineX + 14, sy);
      ctx.lineTo(shrineX, sy + 24); ctx.lineTo(shrineX - 14, sy);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.font = '800 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef3c7';
      ctx.fillText('✦ 记忆星碑', shrineX, sy - 34);
      ctx.restore();
    }

    // 7. Collectible Light Orbs
    orbs.forEach(o => {
      if (state === 'flying' || state === 'bloomed') {
        o.x -= 82 * dt;
        o.y += Math.sin(time * 2.2 + o.ph) * 18 * dt;
        if (o.x < -20) { o.x = W + 30 + Math.random() * 140; o.y = H * (0.2 + Math.random() * 0.45); }
        if (Math.hypot(o.x - player.x, o.y - player.y) < 32) {
          orbCount++;
          playHarp(SCALE[5 + (orbCount % 5)], 0.055, 0.85, 0);
          o.x = W + 60 + Math.random() * 160;
          o.y = H * (0.2 + Math.random() * 0.45);
        }
      }
      const og = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, 18);
      og.addColorStop(0, 'rgba(255,253,230,0.95)');
      og.addColorStop(0.45, 'rgba(255,214,102,0.42)');
      og.addColorStop(1, 'rgba(255,214,102,0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(o.x, o.y, 18, 0, Math.PI * 2); ctx.fill();
    });

    // 8. Biome Weather & Depth Particles (Snowflakes / Maple Leaves / Petals / Fireflies!)
    particles.forEach(pt => {
      pt.x += pt.vx * dt * (0.6 + 0.6 * t);
      pt.y += (b.id === 'xinjiang' || b.id === 'shenzhen' ? -Math.abs(pt.vy) * 0.45 : pt.vy) * dt;
      if (pt.x < -10) pt.x = W + 10;
      if (pt.y > waterY) pt.y = -8;
      if (pt.y < -12) pt.y = waterY - 8;

      ctx.save();
      if (b.id === 'banff') {
        ctx.fillStyle = `rgba(255,255,255,${0.45 + 0.45 * t})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * 0.75, 0, Math.PI * 2); ctx.fill();
      } else if (b.id === 'kyoto') {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(time * 2 + pt.ph);
        ctx.fillStyle = t > 0.1 ? `rgba(251, 113, 133, ${0.4 + 0.55 * t})` : 'rgba(200,190,200,0.28)';
        ctx.beginPath(); ctx.ellipse(0, 0, pt.r * 1.4, pt.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 236, 170, ${0.22 + 0.65 * t})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * 0.7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    // 9. Celebratory Sky Fireworks / Light Blooms
    fireworks.forEach(fw => {
      fw.life -= dt;
      const p = 1 - Math.max(0, fw.life / fw.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const dist = fw.maxR * p;
        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x + Math.cos(a) * dist, fw.y + Math.sin(a) * dist, Math.max(1, 3.5 * (1 - p)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
    fireworks = fireworks.filter(f => f.life > 0);

    // 10. Full-Landscape Bloom Radial Shockwave!!
    if (bloomWave) {
      bloomWave.r += 780 * dt;
      const alpha = Math.max(0, 1 - bloomWave.r / bloomWave.maxR);
      if (alpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = bloomWave.gold ? `rgba(255, 224, 120, ${alpha})` : `rgba(224, 242, 254, ${alpha})`;
        ctx.lineWidth = 10 * alpha + 2;
        ctx.beginPath(); ctx.arc(bloomWave.x, bloomWave.y, Math.max(2, bloomWave.r), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else {
        bloomWave = null;
      }
    }

    // 11. Expressive 2.5D Animated Caped Sky-Traveler!
    if (state === 'flying' || state === 'bloomed') {
      const targetY = Math.max(46, Math.min(waterY - 24, player.ty));
      const targetX = Math.max(70, Math.min(W * 0.45, player.tx));
      player.vy = lerp(player.vy, (targetY - player.y) * 4.5, Math.min(1, dt * 8));
      player.y += player.vy * dt;
      player.x = lerp(player.x, targetX, Math.min(1, dt * 3.5));
      player.flap = Math.max(0, player.flap - dt * 2.2);
      player.glow = lerp(player.glow, 1, dt * 2.5);
    }

    // Trailing multi-segment silk cape in 2.5D wind
    cape[0].x = player.x - 4; cape[0].y = player.y + 2;
    for (let i = 1; i < cape.length; i++) {
      const prev = cape[i - 1], cur = cape[i];
      cur.x -= 130 * dt;
      cur.y += Math.sin(time * 7 - i * 0.55) * 20 * dt;
      const dx = cur.x - prev.x, dy = cur.y - prev.y;
      const dist = Math.hypot(dx, dy) || 1;
      const seg = 5.5 + biomeStatus.filter(s => s === 2).length * 0.55;
      if (dist > seg) { cur.x = prev.x + (dx / dist) * seg; cur.y = prev.y + (dy / dist) * seg; }
    }

    ctx.save();
    // Draw billowing silk cape with luminous golden border!
    for (let i = 1; i < cape.length; i++) {
      const ratio = 1 - i / cape.length;
      ctx.strokeStyle = `rgba(255, ${Math.round(175 + ratio * 65)}, ${Math.round(70 + ratio * 115)}, ${0.9 * ratio})`;
      ctx.lineWidth = Math.max(2, 16 * ratio);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cape[i - 1].x, cape[i - 1].y); ctx.lineTo(cape[i].x, cape[i].y); ctx.stroke();
    }
    // Character body tilted gracefully with vertical speed
    ctx.translate(player.x, player.y);
    ctx.rotate(Math.max(-0.35, Math.min(0.35, player.vy * 0.0022)));

    // Aura glow
    const pg = ctx.createRadialGradient(0, 0, 2, 0, 0, 38 * player.glow);
    pg.addColorStop(0, 'rgba(255,253,235,0.92)');
    pg.addColorStop(0.42, 'rgba(255,214,102,0.42)');
    pg.addColorStop(1, 'rgba(255,214,102,0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(0, 0, 38 * player.glow, 0, Math.PI * 2); ctx.fill();

    // Articulated glowing energy wings flapping!
    const wingAngle = -0.35 - Math.sin(time * 5) * 0.14 - player.flap * 0.55;
    ctx.fillStyle = `rgba(255, 245, 200, ${0.55 + player.flap * 0.4})`;
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.quadraticCurveTo(-18, -22 + wingAngle * 18, -32, -8 + wingAngle * 16);
    ctx.quadraticCurveTo(-14, 2, -2, 4);
    ctx.closePath(); ctx.fill();

    // Stylized Sky-Child Cloak + Hood + Glowing Mask
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath(); ctx.moveTo(8, -2); ctx.lineTo(-14, -7); ctx.lineTo(-18, 9); ctx.lineTo(6, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffce19';
    ctx.beginPath(); ctx.arc(10, -4, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(11.5, -4.5, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 12. Call Ripples
    ripples.forEach(rp => {
      rp.r += 175 * dt; rp.alpha -= 0.95 * dt;
      if (rp.alpha > 0) {
        ctx.save();
        ctx.strokeStyle = rp.color; ctx.globalAlpha = Math.max(0, rp.alpha); ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, Math.max(1, rp.r), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
    ripples = ripples.filter(rp => rp.alpha > 0 && rp.r < rp.maxR);
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    time += dt;
    if (state === 'flying' || state === 'bloomed' || state === 'idle') {
      scrollX += (state === 'bloomed' ? 115 : 85) * dt;
    }
    drawBiomeWorld(dt);
    rafId = requestAnimationFrame(loop);
  }

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  canvas.addEventListener('pointerdown', e => {
    if (state !== 'flying' && state !== 'bloomed') return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    const pt = getPt(e);
    player.tx = pt.x; player.ty = pt.y;
    emitCall();
    // If tapping close to the approaching shrine, jump straight to shrine!
    if (state === 'flying' && Math.abs(pt.x - shrineX) < 60 && shrineX < W - 10) openShrineQuiz();
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerDown || (state !== 'flying' && state !== 'bloomed')) return;
    const pt = getPt(e);
    player.tx = pt.x; player.ty = pt.y;
  });
  const endPtr = () => { pointerDown = false; };
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);

  document.getElementById('sky-start-btn').onclick = () => enterBiome(0, true);
  document.getElementById('sky-call-btn').onclick = () => {
    if (state === 'idle') enterBiome(0, true);
    else emitCall();
  };
  document.getElementById('sky-next-btn').onclick = () => {
    const allDone = biomeStatus.every(s => s > 0);
    if (allDone) openFinale();
    else {
      const nextUnlit = biomeStatus.findIndex((s, i) => i > biomeIdx && s === 0);
      enterBiome(nextUnlit !== -1 ? nextUnlit : (biomeIdx + 1) % BIOMES.length, true);
    }
  };
  document.getElementById('sky-keep-flying-btn').onclick = () => {
    document.getElementById('sky-finale-card').hidden = true;
    state = 'bloomed';
  };
  document.getElementById('sky-again-btn').onclick = () => {
    biomeStatus = BIOMES.map(() => 0);
    orbCount = 0;
    enterBiome(0, true);
  };
  document.getElementById('sky-restart-btn').onclick = () => {
    state = 'idle';
    document.getElementById('sky-start-cover').hidden = false;
    document.getElementById('sky-whisper-card').hidden = true;
    document.getElementById('sky-finale-card').hidden = true;
  };
  document.getElementById('sky-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('sky-sfx-btn');
    b.classList.toggle('is-on', sfxOn);
    b.textContent = sfxOn ? '🎵 竖琴音效开' : '🔇 静音';
  };

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'sky-drift') {
      resize();
      renderLadder();
      renderCityStrip();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderPickGrid();
  renderCityStrip();
  renderLadder();
  resize();
  spawnAmbientParticles();
})();
