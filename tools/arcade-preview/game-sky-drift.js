(() => {
  const host = document.getElementById('panel-sky-drift');
  if (!host) return;

  const LS_KEY = 'lj_arcade_sky_drift_v1';
  const tr = (zh, en) => (window.__lj && window.__lj.english ? en : zh);

  const TIERS = [
    { id: 'AURORA', code: '✦ 极光', cls: 't-ur', minRes: 7, titleZh: '极光同频者 · 顶翼光之友', titleEn: 'Aurora Kindred · Full Wings', subZh: '7/7 全星同频 · 极光下的灵魂挚友', subEn: '7/7 Resonance · Kindred under Aurora' },
    { id: 'STAR', code: '✧ 星海', cls: 't-ssr', minRes: 5, titleZh: '星海同行人 · 暖光披风', titleEn: 'Starlight Companion', subZh: '5–6/7 同频 · 曾并肩走过云海', subEn: '5–6/7 Resonance · Walked the clouds' },
    { id: 'CLOUD', code: '⋆ 云端', cls: 't-sr', minRes: 3, titleZh: '云端偶遇者 · 萤火旅人', titleEn: 'Cloud Wanderer', subZh: '3–4/7 同频 · 交换过一束微光', subEn: '3–4/7 Resonance · Shared a spark' },
    { id: 'MIST', code: '· 拾光', cls: 't-r', minRes: 0, titleZh: '一期一会客 · 初遇星火', titleEn: 'First-Light Visitor', subZh: '点亮即得 · 愿这束光温暖今晚', subEn: 'Lit 7 lanterns · Warmth for tonight' },
  ];

  // 7 Poetic Memory Lanterns anchored in sky coordinates (normalized 0..1)
  const MEMORIES = [
    {
      id: 1, nx: 0.16, ny: 0.56,
      city: '01 · 成都 · 辩论场与十年',
      prompt: '从大学辩论队一路走到 3GPP 国际标准会议的第十年，在夜深收起电脑时，阿蓝最真实的一闪念其实是？',
      opts: [
        { txt: '「以前总怕工程师太无聊，如今却要诚实面对——我把整段青春都认真交给了它」', res: true, reply: '✦ 心灵同频 · 在 30 岁之后，他终于不再急着逃离这个身份，而是温柔地接纳了这十年。' },
        { txt: '「只要英文写得够快，所有分歧都能在会议桌上辩赢」', res: false, reply: '✧ 银星轻语 · 年轻时确实很享受辩赢的快感，只是后来更在意那些并肩把事情做成的时刻。' },
      ],
    },
    {
      id: 2, nx: 0.30, ny: 0.30,
      city: '02 · 新疆与雅典 · 天空之眼',
      prompt: '无人机进过广州的湖、挂过雅典的树，却依然带着它奔跑在新疆草原上——为什么还要一次次升空？',
      opts: [
        { txt: '「因为我不再相信记忆了；镜头拉远时，世界很大，而那只小飞机像忠实的朋友替我留住此刻」', res: true, reply: '✦ 心灵同频 · 30 岁之后他买遍了 Pocket 3/4 与无人机，只想替自己和爱的人留住鲜活的时光。' },
        { txt: '「为了把每一帧都拍成商业级航拍样片拿奖」', res: false, reply: '✧ 银星轻语 · 其实他从前连构图都不纠结，如今迷上影像，只是舍不得眼前的风和人被遗忘。' },
      ],
    },
    {
      id: 3, nx: 0.44, ny: 0.62,
      city: '03 · 卡尔加里 · 乐队之夜',
      prompt: '在加拿大异国礼堂里，台上一群平时严肃写通信标准的工程师突然组了支乐队唱起歌，那天阿蓝在台下做了什么？',
      opts: [
        { txt: '「架起几台随身相机做起了全场多机位直播，把工程师们最滚烫的另一面留了下来」', res: true, reply: '✦ 心灵同频 · 带着拍风景的相机，却拍下了一群老伙计在异国发光的夜晚。' },
        { txt: '「默默坐在最后一排改完了一份 3GPP 提案」', res: false, reply: '✧ 银星轻语 · 提案可以明天写，但一群老朋友在台上摇滚的夜晚，错过就没啦。' },
      ],
    },
    {
      id: 4, nx: 0.56, ny: 0.28,
      city: '04 · 深夜微信 · 慢半拍的真诚',
      prompt: '70% INFP 的阿蓝经常回复微信很慢，有时甚至隔了好几天。关于这件事，他最想让朋友知道的是？',
      opts: [
        { txt: '「不是冷淡，是每次想认真回却总在脑海里回完了；只要你喊一声，我的心意一直在线」', res: true, reply: '✦ 心灵同频 · 慢回星人的笨拙告白——文字或许迟到，但真诚从未缺席。' },
        { txt: '「单纯把手机调成了永久飞行模式」', res: false, reply: '✧ 银星轻语 · 哈哈倒也没关机，只是社恐小电池偶尔需要缩回壳里静静充会儿电。' },
      ],
    },
    {
      id: 5, nx: 0.69, ny: 0.58,
      city: '05 · 8.7kg 蓝猫 · 温柔的引力',
      prompt: '一年飞 6 次国际会、去过 92 座城市、坐惯十几个小时的洲际航班，落地回家后哪一刻最像“真正回来了”？',
      opts: [
        { txt: '「瘫在书桌前，听见家里 8.7kg 蓝猫沉甸甸的脚步声，瞬间变回暑假打游戏的那个少年」', res: true, reply: '✦ 心灵同频 · 行李箱走遍五大洲，心底最柔软的锚点还是家里那团沉甸甸的毛茸茸。' },
        { txt: '「立刻拆箱把 92 座城市的明信片按字母排好」', res: false, reply: '✧ 银星轻语 · 明信片可以慢慢整理，先把猫主子伺候舒服、窝回电脑前才最治愈！' },
      ],
    },
    {
      id: 6, nx: 0.80, ny: 0.32,
      city: '06 · 牌桌之外 · 创造微光',
      prompt: '考过四川麻将 9 级、当过扑克荷官、也曾痴迷各种硬核规则。三十多岁后，他对“游戏”新长出的心境是？',
      opts: [
        { txt: '「朋友大过输赢，休闲好过动脑；而且亲手创造一点让人微笑的快乐，比赢下牌局更有价值」', res: true, reply: '✦ 心灵同频 · 这也是为什么，他想在这个小站里亲手做几束好玩的小光给你。' },
        { txt: '「要继续冲击更高段位，把概率算到极致」', res: false, reply: '✧ 银星轻语 · 以前总觉得聪明人该玩智力竞技，现在慢慢懂得：一起笑出声更珍贵。' },
      ],
    },
    {
      id: 7, nx: 0.89, ny: 0.56,
      city: '07 · 一期一会 · 彼此照亮',
      prompt: '最后一座灯塔亮起，极光漫过天际。对于此刻屏幕前点亮这片星空的你，阿蓝写下的一句话是？',
      opts: [
        { txt: '「希望我们成为朋友；更希望哪怕是一期一会，我们也曾彼此照亮。」', res: true, reply: '✦ 终章同频 · 全部 7 座记忆星灯已连成星座，谢谢你在云海里停留片刻。' },
        { txt: '「欢迎随时来深圳找我喝一杯咖啡，聊旅行、电影或任何奇思妙想。」', res: true, reply: '✦ 终章同频 · 这一题没有错误答案——无论线上相遇还是线下碰杯，都愿你常有光！' },
      ],
    },
  ];

  // Lush Sky-like Web Audio Pentatonic Harp + Ethereal Echo Delay!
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
        d.delayTime.value = 0.28;
        fb.gain.value = 0.36;
        wet.gain.value = 0.34;
        d.connect(fb); fb.connect(d);
        d.connect(wet); wet.connect(actx.destination);
        delayNode = d;
      }
      if (actx.state === 'suspended') actx.resume();
      return { ctx: actx, echo: delayNode };
    } catch { return null; }
  }

  // F# major / D major lush dreamy pentatonic scale
  const HARP_NOTES = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99, 880.00, 987.77, 1174.66];
  function playHarpNote(freq, vol = 0.085, dur = 1.35, delaySec = 0) {
    const a = getAudio(); if (!a) return;
    const { ctx: c, echo } = a;
    const t = c.currentTime + delaySec;
    const o = c.createOscillator();
    const o2 = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    const g2 = c.createGain();
    g2.gain.value = 0.22;
    o.connect(g);
    o2.connect(g2); g2.connect(g);
    g.connect(c.destination);
    if (echo) g.connect(echo);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }

  function playCallChime(litCount) {
    const base = HARP_NOTES[Math.min(litCount + 2, HARP_NOTES.length - 3)];
    playHarpNote(base, 0.095, 1.4, 0);
    playHarpNote(base * 1.5, 0.055, 1.6, 0.07);
  }
  function playLanternBloom(isGold) {
    const chord = isGold ? [440, 554.37, 659.25, 880, 1108.73] : [369.99, 440, 587.33, 739.99];
    chord.forEach((f, i) => playHarpNote(f, 0.08, 1.85, i * 0.09));
  }
  function playOrbTinkle() {
    const f = HARP_NOTES[4 + Math.floor(Math.random() * 6)];
    playHarpNote(f, 0.055, 0.85, 0);
  }

  function loadRec() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
  }
  function saveRec(resCount, orbs) {
    const r = loadRec();
    r.journeys = (r.journeys || 0) + 1;
    r.bestRes = Math.max(r.bestRes || 0, resCount);
    r.bestOrbs = Math.max(r.bestOrbs || 0, orbs);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
    return r;
  }

  host.innerHTML = `
    <div class="sky-root">
      <div class="ng-board-ribbon sky-ribbon">
        <div class="ng-ribbon-head">
          <div class="ng-ribbon-title">
            <span class="ng-live-dot" style="background:#f6d38b;box-shadow:0 0 0 4px rgba(246,211,139,.28)"></span>
            <strong data-zh="星海共鸣谱 · 光遇文艺风试玩" data-en="Constellation Resonance · Sky-Inspired">星海共鸣谱 · 光遇文艺风试玩</strong>
            <small id="sky-my-stats">尚未启程 · 点亮 7 座记忆星灯连成极光星座</small>
          </div>
          <div class="ng-ribbon-tools">
            <button type="button" id="sky-sfx-btn" class="ng-mini-btn is-on">🎵 竖琴音效开</button>
            <button type="button" id="sky-restart-btn" class="ng-mini-btn">✦ 重新启程</button>
          </div>
        </div>
        <div id="sky-ladder" class="ng-ladder sky-ladder"></div>
      </div>

      <div class="sky-stage-shell">
        <div class="sky-hud">
          <div class="sky-progress">
            <span class="sky-hud-k">✦ 已点亮星灯</span>
            <strong id="sky-lit-lbl">0 / 7</strong>
            <span class="sky-dot-sep">·</span>
            <span class="sky-hud-k">金星同频</span>
            <strong id="sky-res-lbl">0</strong>
            <span class="sky-dot-sep">·</span>
            <span class="sky-hud-k">翼光</span>
            <strong id="sky-orb-lbl">0</strong>
          </div>
          <button type="button" id="sky-call-btn" class="sky-call-btn">✦ 轻鸣唤光</button>
        </div>

        <div class="sky-canvas-wrap" id="sky-canvas-wrap">
          <canvas id="sky-canvas" class="sky-canvas"></canvas>

          <div id="sky-start-cover" class="sky-cover">
            <div class="sky-cover-tag">光·遇 文艺治愈风 · SKY-INSPIRED DEMO</div>
            <h2>星海一期一会<br/>点亮阿蓝的 7 座微光灯塔</h2>
            <p>🕊️ <strong>轻触或滑动天空</strong>，带着金色流光披风在云海间自由滑翔<br/>✦ 靠近微暗的<strong>记忆星灯</strong>时轻点鸣叫，绽放竖琴回响与光羽星火，在极光下连成你的专属星座</p>
            <button type="button" id="sky-start-btn" class="sky-go-btn">✦ 展开光翼 · 飞入云海</button>
          </div>

          <div id="sky-whisper-card" class="sky-whisper-card" hidden>
            <div class="sky-w-city" id="sky-w-city"></div>
            <p class="sky-w-q" id="sky-w-q"></p>
            <div class="sky-w-opts" id="sky-w-opts"></div>
          </div>

          <div id="sky-toast" class="sky-toast" hidden></div>

          <div id="sky-finale-card" class="sky-whisper-card sky-finale-card" hidden>
            <div class="sky-w-city" id="sky-fin-tier">✦ 极光同频者</div>
            <h3 id="sky-fin-title">极光已满天际 · 7 星相连</h3>
            <p id="sky-fin-poem"></p>
            <div class="sky-fin-meta">
              <div><b id="sky-fm-res">7/7</b><span>心灵金星同频</span></div>
              <div><b id="sky-fm-orbs">18</b><span>收集云海微光</span></div>
              <div><b id="sky-fm-wings">7 翼</b><span>披风羽翼</span></div>
            </div>
            <div class="sky-fin-actions">
              <button type="button" id="sky-keep-flying-btn" class="sky-ghost-btn">在极光下再飞一会儿</button>
              <button type="button" id="sky-again-btn" class="sky-go-btn">✦ 再游一次星海</button>
            </div>
          </div>
        </div>

        <div class="sky-foot-hint" id="sky-foot-hint">
          ✨ 提示：单指轻点或拖动即可引导光之小旅人飞向任意星灯；靠近闪烁的灯塔时自动亮起「轻鸣」唤醒记忆
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('sky-canvas-wrap');

  let W = 800, H = 500, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let state = 'idle'; // idle | flying | whisper | finale | freefly
  let lastTs = 0;
  let rafId = null;
  let time = 0;

  let litCount = 0;
  let resCount = 0;
  let orbCount = 0;
  let activeLantern = null;

  // Player Light-Traveler + 14-segment flowing golden cape ribbon
  const player = { x: 90, y: 260, vx: 0, vy: 0, tx: 180, ty: 240, glow: 1 };
  const cape = Array.from({ length: 14 }, () => ({ x: 90, y: 260 }));

  let lanterns = [];
  let stars = [];
  let clouds = [];
  let orbs = [];
  let ripples = [];
  let embers = [];
  let pointerDown = false;

  // Color chapters for painterly Sky twilight -> aurora transitions
  const CHAPTERS = [
    [[34, 24, 68], [108, 57, 108], [224, 128, 102], [255, 211, 148]], // 0: Golden Sunset
    [[24, 27, 66], [76, 46, 114], [164, 84, 128], [244, 168, 144]],   // 1: Rose Dusk
    [[11, 19, 46], [26, 43, 92], [54, 82, 134], [116, 144, 184]],     // 2: Deep Indigo Starlight
    [[8, 22, 42], [18, 59, 82], [44, 122, 123], [244, 211, 138]],     // 3: Aurora Dawn
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpRgb(c1, c2, t) {
    return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
  }

  function renderLadder() {
    const rec = loadRec();
    const best = rec.bestRes ?? -1;
    const bestTier = rec.journeys ? TIERS.find(t => best >= t.minRes)?.id : null;
    document.getElementById('sky-my-stats').textContent = rec.journeys
      ? `已完成 ${rec.journeys} 次云海旅途 · 最高同频 ${rec.bestRes}/7 金星`
      : '尚未启程 · 轻触云海点亮 7 座记忆星灯';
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

  function initWorld() {
    stars = Array.from({ length: 85 }, () => ({
      x: Math.random(), y: Math.random() * 0.72,
      r: 0.7 + Math.random() * 1.8,
      tw: Math.random() * Math.PI * 2,
      sp: 1 + Math.random() * 2,
    }));
    clouds = Array.from({ length: 9 }, (_, i) => ({
      x: (i / 9) * W * 1.3,
      y: H * (0.66 + (i % 3) * 0.11),
      rx: 95 + Math.random() * 110,
      ry: 28 + Math.random() * 24,
      sp: 8 + Math.random() * 12,
      alpha: 0.14 + Math.random() * 0.12,
    }));
    orbs = Array.from({ length: 7 }, () => ({
      x: Math.random() * W,
      y: H * (0.18 + Math.random() * 0.62),
      r: 5 + Math.random() * 3,
      ph: Math.random() * Math.PI * 2,
    }));
    lanterns = MEMORIES.map(m => ({
      ...m,
      lit: false,
      gold: false,
      bloom: 0,
    }));
    player.x = W * 0.07;
    player.y = H * 0.24;
    player.tx = W * 0.15;
    player.ty = H * 0.28;
    player.vx = 0; player.vy = 0;
    cape.forEach(c => { c.x = player.x; c.y = player.y; });
    litCount = 0; resCount = 0; orbCount = 0;
    ripples = []; embers = [];
    updateHud();
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(420, Math.round(window.innerWidth < 600 ? Math.min(rect.width * 1.25, 520) : Math.min(rect.width * 0.58, 500)));
    canvas.style.width = '100%';
    canvas.style.height = H + 'px';
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function updateHud() {
    document.getElementById('sky-lit-lbl').textContent = `${litCount} / 7`;
    document.getElementById('sky-res-lbl').textContent = String(resCount);
    document.getElementById('sky-orb-lbl').textContent = String(orbCount);
  }

  function showToast(text) {
    const el = document.getElementById('sky-toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, 3400);
  }

  function spawnEmbers(x, y, count = 24, color = '#ffe599') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 22 + Math.random() * 95;
      embers.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 28,
        r: 1.5 + Math.random() * 3.2,
        color,
        life: 0.9 + Math.random() * 0.9,
        maxLife: 1.8,
      });
    }
  }

  function emitCall(x = player.x, y = player.y, checkLantern = true) {
    ripples.push({ x, y, r: 8, maxR: 135, alpha: 0.9, color: '#ffe8a3' });
    ripples.push({ x, y, r: 4, maxR: 92, alpha: 0.65, color: '#ffffff' });
    spawnEmbers(x, y, 10, '#fff3c4');
    playCallChime(litCount);
    player.glow = 1.8;

    if (checkLantern && state === 'flying') {
      const next = lanterns.find(l => !l.lit && Math.hypot(l.nx * W - player.x, l.ny * H - player.y) < 125);
      if (next) openWhisper(next);
    }
  }

  function openWhisper(lantern) {
    if (state !== 'flying' || lantern.lit) return;
    state = 'whisper';
    activeLantern = lantern;
    const lx = lantern.nx * W, ly = lantern.ny * H;
    ripples.push({ x: lx, y: ly, r: 10, maxR: 170, alpha: 0.95, color: '#ffd97d' });
    spawnEmbers(lx, ly, 26, '#ffe599');
    playHarpNote(587.33, 0.08, 1.5, 0);
    playHarpNote(880, 0.06, 1.8, 0.1);

    document.getElementById('sky-w-city').textContent = lantern.city;
    document.getElementById('sky-w-q').textContent = lantern.prompt;
    const opts = Math.random() > 0.5 ? lantern.opts : [...lantern.opts].reverse();
    const box = document.getElementById('sky-w-opts');
    box.innerHTML = opts.map((o, i) => `<button type="button" class="sky-opt-btn" data-i="${i}">${o.txt}</button>`).join('');
    document.getElementById('sky-whisper-card').hidden = false;

    box.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        const chosen = opts[Number(btn.dataset.i)];
        document.getElementById('sky-whisper-card').hidden = true;
        lantern.lit = true;
        lantern.gold = Boolean(chosen.res);
        lantern.bloom = 1.0;
        litCount++;
        if (chosen.res) resCount++;
        updateHud();

        playLanternBloom(lantern.gold);
        const col = lantern.gold ? '#ffd97d' : '#dbeafe';
        ripples.push({ x: lx, y: ly, r: 14, maxR: 240, alpha: 1.0, color: col });
        spawnEmbers(lx, ly, lantern.gold ? 42 : 24, col);
        showToast(chosen.reply);

        if (litCount >= lanterns.length) {
          state = 'finale';
          saveRec(resCount, orbCount);
          renderLadder();
          setTimeout(openFinale, 1150);
        } else {
          state = 'flying';
          // Guide softly toward the next unlit lantern if player doesn't touch immediately
          const nxt = lanterns.find(l => !l.lit);
          if (nxt) {
            document.getElementById('sky-foot-hint').textContent = `✨ 下一座待点亮星灯：${nxt.city}（飞过去轻触即可鸣叫唤醒）`;
          }
        }
      };
    });
  }

  function openFinale() {
    const tier = TIERS.find(t => resCount >= t.minRes) || TIERS[TIERS.length - 1];
    [440, 554.37, 659.25, 880, 987.77, 1318.5].forEach((f, i) => playHarpNote(f, 0.08, 2.3, i * 0.11));
    document.getElementById('sky-fin-tier').textContent = `${tier.code} · ${tier.titleZh}`;
    document.getElementById('sky-fin-title').textContent =
      resCount === 7 ? '极光漫天 · 7 颗金星灵魂同频' : `极光亮起 · 你点亮了全部 7 座记忆星灯`;
    document.getElementById('sky-fin-poem').textContent =
      resCount >= 5
        ? '「穿过 92 座城的云与风，竟能与你同频这么多微小的瞬间。谢谢你停在我的星空里——一期一会，彼此照亮。」'
        : '「云海辽阔，每一次偶遇都值得珍藏。7 座记忆星灯已经为你相连成星座，愿今晚的风也温柔地吹向你。」';
    document.getElementById('sky-fm-res').textContent = `${resCount} / 7`;
    document.getElementById('sky-fm-orbs').textContent = String(orbCount);
    document.getElementById('sky-fm-wings').textContent = `${litCount} 翼`;
    document.getElementById('sky-finale-card').hidden = false;
  }

  function startJourney() {
    resize();
    initWorld();
    state = 'flying';
    document.getElementById('sky-start-cover').hidden = true;
    document.getElementById('sky-whisper-card').hidden = true;
    document.getElementById('sky-finale-card').hidden = true;
    document.getElementById('sky-foot-hint').textContent = '✨ 飞近发光涟漪的「01 · 成都 · 辩论场与十年」星灯，轻点即可鸣叫唤醒记忆';
    emitCall(player.x, player.y, false);
    lastTs = performance.now();
    if (!rafId) loop(lastTs);
  }

  function drawSkyBackground(dt) {
    // Interpolate smooth atmospheric chapter based on litCount (0..7)
    const prog = (litCount / 7) * (CHAPTERS.length - 1);
    const cIdx = Math.min(CHAPTERS.length - 2, Math.floor(prog));
    const frac = prog - cIdx;
    const cA = CHAPTERS[cIdx], cB = CHAPTERS[cIdx + 1];

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, lerpRgb(cA[0], cB[0], frac));
    grad.addColorStop(0.42, lerpRgb(cA[1], cB[1], frac));
    grad.addColorStop(0.78, lerpRgb(cA[2], cB[2], frac));
    grad.addColorStop(1, lerpRgb(cA[3], cB[3], frac));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Aurora curtains appear smoothly as you light 3+ lanterns!
    const auroraAlpha = Math.max(0, Math.min(0.48, (litCount - 2) * 0.1));
    if (auroraAlpha > 0.01) {
      ctx.save();
      for (let band = 0; band < 2; band++) {
        const aGrad = ctx.createLinearGradient(0, H * 0.04, 0, H * 0.45);
        aGrad.addColorStop(0, 'rgba(94, 234, 212, 0)');
        aGrad.addColorStop(0.5, band === 0 ? `rgba(94, 234, 212, ${auroraAlpha})` : `rgba(253, 224, 138, ${auroraAlpha * 0.85})`);
        aGrad.addColorStop(1, 'rgba(94, 234, 212, 0)');
        ctx.fillStyle = aGrad;
        ctx.beginPath();
        ctx.moveTo(0, H * 0.45);
        for (let x = 0; x <= W; x += 24) {
          const y = H * (0.14 + band * 0.07) + Math.sin(x * 0.008 + time * (0.6 + band * 0.3)) * 28 + Math.cos(x * 0.015 - time * 0.4) * 14;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H * 0.45);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Twinkling starfield
    stars.forEach(s => {
      const a = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.sp + s.tw));
      ctx.fillStyle = `rgba(255, 250, 235, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant serene mountain ridge silhouette
    ctx.save();
    ctx.fillStyle = 'rgba(13, 21, 44, 0.34)';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const my = H * 0.82 - Math.sin(x * 0.007 + 0.8) * 34 - Math.sin(x * 0.019) * 14;
      ctx.lineTo(x, my);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Soft drifting cloud sea billows
    clouds.forEach(cl => {
      cl.x -= cl.sp * dt;
      if (cl.x + cl.rx < -40) cl.x = W + cl.rx + 40;
      const cg = ctx.createRadialGradient(cl.x, cl.y, 4, cl.x, cl.y, cl.rx);
      cg.addColorStop(0, `rgba(255, 245, 232, ${cl.alpha})`);
      cg.addColorStop(1, 'rgba(255, 245, 232, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cl.x, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawScene(dt) {
    time += dt;
    drawSkyBackground(dt);

    // 1. Constellation connecting lines between lit lanterns!
    const litList = lanterns.filter(l => l.lit);
    if (litList.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 232, 163, 0.58)';
      ctx.lineWidth = 1.6;
      ctx.shadowColor = '#ffd97d';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      litList.forEach((l, i) => {
        const lx = l.nx * W, ly = l.ny * H;
        if (i === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
      });
      ctx.stroke();
      ctx.restore();
    }

    // 2. Collectible Floating Light Orbs
    orbs.forEach(o => {
      o.x -= 16 * dt;
      o.y += Math.sin(time * 1.8 + o.ph) * 14 * dt;
      if (o.x < -12) { o.x = W + 16; o.y = H * (0.18 + Math.random() * 0.62); }

      if ((state === 'flying' || state === 'freefly') && Math.hypot(o.x - player.x, o.y - player.y) < 28) {
        orbCount++;
        updateHud();
        playOrbTinkle();
        spawnEmbers(o.x, o.y, 8, '#fff7cc');
        o.x = W + 24 + Math.random() * 80;
        o.y = H * (0.16 + Math.random() * 0.64);
      }

      const og = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, o.r * 3.4);
      og.addColorStop(0, 'rgba(255, 250, 215, 0.95)');
      og.addColorStop(0.4, 'rgba(255, 217, 125, 0.4)');
      og.addColorStop(1, 'rgba(255, 217, 125, 0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 3.4, 0, Math.PI * 2); ctx.fill();
    });

    // 3. 7 Memory Lanterns
    const nextUnlit = lanterns.find(l => !l.lit);
    lanterns.forEach(l => {
      const lx = l.nx * W;
      const ly = l.ny * H + Math.sin(time * 1.6 + l.id) * 6;
      const isNext = nextUnlit && nextUnlit.id === l.id;

      ctx.save();
      if (l.lit) {
        const glowCol = l.gold ? '255, 217, 125' : '214, 234, 255';
        const rad = 34 + Math.sin(time * 2.4 + l.id) * 4;
        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
        g.addColorStop(0, `rgba(255,255,255,0.95)`);
        g.addColorStop(0.35, `rgba(${glowCol}, 0.65)`);
        g.addColorStop(1, `rgba(${glowCol}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lx, ly, rad, 0, Math.PI * 2); ctx.fill();

        // 4-point star flare
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(lx, ly - 13); ctx.lineTo(lx + 3, ly - 3); ctx.lineTo(lx + 13, ly);
        ctx.lineTo(lx + 3, ly + 3); ctx.lineTo(lx, ly + 13); ctx.lineTo(lx - 3, ly + 3);
        ctx.lineTo(lx - 13, ly); ctx.lineTo(lx - 3, ly - 3);
        ctx.closePath(); ctx.fill();
      } else {
        // Gentle beckoning ring on the next recommended lantern
        if (isNext && state === 'flying') {
          const pulse = (time * 0.7) % 1;
          ctx.strokeStyle = `rgba(255, 229, 153, ${0.65 * (1 - pulse)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(lx, ly, Math.max(1, 14 + pulse * 28), 0, Math.PI * 2); ctx.stroke();
        }
        // Dormant diamond lantern silhouette
        ctx.fillStyle = isNext ? 'rgba(255, 232, 163, 0.38)' : 'rgba(255, 255, 255, 0.22)';
        ctx.strokeStyle = isNext ? 'rgba(255, 232, 163, 0.92)' : 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(lx, ly - 11); ctx.lineTo(lx + 8, ly); ctx.lineTo(lx, ly + 11); ctx.lineTo(lx - 8, ly);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }

      // Subtle poetic label
      ctx.font = l.lit || isNext ? '600 11px sans-serif' : '500 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = l.lit ? 'rgba(255, 248, 220, 0.92)' : (isNext ? 'rgba(255, 238, 185, 0.92)' : 'rgba(255,255,255,0.45)');
      const shortLbl = l.city.split(' · ').slice(1, 2)[0] || l.city;
      ctx.fillText(shortLbl, lx, ly + 25);
      ctx.restore();
    });

    // 4. Player Movement & Flowing Cape Physics
    if (state === 'flying' || state === 'freefly') {
      const dx = player.tx - player.x;
      const dy = player.ty - player.y;
      player.vx = lerp(player.vx, dx * 3.1, Math.min(1, dt * 6));
      player.vy = lerp(player.vy, dy * 3.1, Math.min(1, dt * 6));
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      player.glow = lerp(player.glow, 1, dt * 2.5);

      // Auto-trigger gentle whisper when gliding right onto an unlit lantern!
      if (state === 'flying') {
        const hit = lanterns.find(l => !l.lit && Math.hypot(l.nx * W - player.x, l.ny * H - player.y) < 34);
        if (hit) openWhisper(hit);
      }
    }

    // Update trailing golden cape ribbon (Verlet-like smooth follow + breeze)
    const segLen = 5.5 + litCount * 0.55;
    cape[0].x = player.x; cape[0].y = player.y + 3;
    for (let i = 1; i < cape.length; i++) {
      const prev = cape[i - 1], cur = cape[i];
      cur.x -= 26 * dt; // soft wind drift behind
      cur.y += Math.sin(time * 5.2 - i * 0.55) * 14 * dt;
      const ddx = cur.x - prev.x, ddy = cur.y - prev.y;
      const dist = Math.hypot(ddx, ddy) || 1;
      if (dist > segLen) {
        cur.x = prev.x + (ddx / dist) * segLen;
        cur.y = prev.y + (ddy / dist) * segLen;
      }
    }

    // Draw flowing Sky cape!
    ctx.save();
    for (let i = 1; i < cape.length; i++) {
      const ratio = 1 - i / cape.length;
      ctx.strokeStyle = `rgba(255, ${Math.round(188 + ratio * 56)}, ${Math.round(92 + ratio * 110)}, ${0.88 * ratio})`;
      ctx.lineWidth = Math.max(1.5, 11 * ratio);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cape[i - 1].x, cape[i - 1].y);
      ctx.lineTo(cape[i].x, cape[i].y);
      ctx.stroke();
    }
    // Traveler luminous aura + silhouette
    const haloR = (28 + litCount * 2.4) * player.glow;
    const pg = ctx.createRadialGradient(player.x, player.y, 2, player.x, player.y, haloR);
    pg.addColorStop(0, 'rgba(255, 255, 245, 0.98)');
    pg.addColorStop(0.38, 'rgba(255, 224, 140, 0.55)');
    pg.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(player.x, player.y, haloR, 0, Math.PI * 2); ctx.fill();

    // Tiny caped child silhouette
    ctx.fillStyle = '#fffdf5';
    ctx.beginPath(); ctx.arc(player.x, player.y - 4, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(player.x - 6, player.y + 11);
    ctx.lineTo(player.x + 6, player.y + 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Call Ripples (Sky's iconic translucent expanding circle)
    ripples.forEach(rp => {
      rp.r += 165 * dt;
      rp.alpha -= 0.95 * dt;
      if (rp.alpha > 0) {
        ctx.save();
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = Math.max(0, rp.alpha);
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, Math.max(1, rp.r), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
    ripples = ripples.filter(rp => rp.alpha > 0 && rp.r < rp.maxR);

    // 6. Rising Light Embers
    embers.forEach(em => {
      em.life -= dt;
      em.x += em.vx * dt;
      em.y += em.vy * dt;
      em.vx *= 0.97;
      em.vy -= 14 * dt; // gently floats upward like fireflies!
      ctx.save();
      ctx.globalAlpha = Math.max(0, em.life / em.maxLife);
      ctx.fillStyle = em.color;
      ctx.beginPath(); ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    embers = embers.filter(em => em.life > 0);
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    drawScene(dt);
    rafId = requestAnimationFrame(loop);
  }

  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  canvas.addEventListener('pointerdown', e => {
    if (state !== 'flying' && state !== 'freefly') return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    const pt = getPt(e);
    player.tx = pt.x; player.ty = pt.y;
    const tappedLantern = state === 'flying' && lanterns.find(l => !l.lit && Math.hypot(l.nx * W - pt.x, l.ny * H - pt.y) < 42);
    if (tappedLantern && Math.hypot(tappedLantern.nx * W - player.x, tappedLantern.ny * H - player.y) < 150) {
      player.tx = tappedLantern.nx * W; player.ty = tappedLantern.ny * H;
      emitCall(player.x, player.y, false);
      openWhisper(tappedLantern);
    } else {
      emitCall(player.x, player.y, true);
    }
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerDown || (state !== 'flying' && state !== 'freefly')) return;
    const pt = getPt(e);
    player.tx = pt.x; player.ty = pt.y;
  });
  const endPtr = () => { pointerDown = false; };
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);

  document.getElementById('sky-start-btn').onclick = startJourney;
  document.getElementById('sky-again-btn').onclick = startJourney;
  document.getElementById('sky-restart-btn').onclick = startJourney;
  document.getElementById('sky-call-btn').onclick = () => {
    if (state === 'idle') startJourney();
    else if (state === 'flying' || state === 'freefly') emitCall(player.x, player.y, true);
  };
  document.getElementById('sky-keep-flying-btn').onclick = () => {
    document.getElementById('sky-finale-card').hidden = true;
    state = 'freefly';
    emitCall(player.x, player.y, false);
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
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderLadder();
  resize();
  initWorld();
})();
