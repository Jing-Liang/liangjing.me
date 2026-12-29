(() => {
  const host = document.getElementById('panel-secret-garden');
  if (!host) return;

  const LS_KEY = 'lj_secret_garden_v1';
  const INK_SRC = '/arcade/art/secret-garden-ink.webp';
  const COLOR_SRC = '/arcade/art/secret-garden-color.webp';

  const TIERS = [
    { id: 'UR', cls: 't-ur', minRes: 7, tag: '✦ 秘境知音', title: '花园知音 · 7/7 心灵同频', sub: '唤醒整幅水彩卷轴并全部同频' },
    { id: 'SSR', cls: 't-ssr', minRes: 5, tag: '✧ 执笔画友', title: '水彩同行人 · 5–6 处共鸣', sub: '让大半花园绽放温柔色彩' },
    { id: 'SR', cls: 't-sr', minRes: 3, tag: '⋆ 拾光旅人', title: '纸间偶遇者 · 3–4 处共鸣', sub: '在黑白线稿里点染星光' },
    { id: 'R', cls: 't-r', minRes: 0, tag: '· 初入画卷', title: '一期一会客 · 执笔初见', sub: '轻点画中金色印记或滑动润色' },
  ];

  // Exact coordinates aligned pixel-for-pixel to our bespoke panoramic artwork!
  const VIGNETTES = [
    {
      id: 'alpine', icon: '❄️', title: '落基雪峰与极光瀑布', nx: 0.165, ny: 0.28, rad: 0.25,
      color: '#52b7a8', motif: [293.66, 369.99, 440, 587.33], particle: 'aurora',
      q: '在班夫落基山和新疆伊犁的雪峰与极光下，阿蓝心里最真实的一个念头是？',
      opts: [
        { t: '「镜头拉远时世界真辽阔——以前从不爱拍照，30 岁后只想替自己和爱的人留住此刻」', res: true },
        { t: '「得赶紧拍完交差，回酒店继续赶工作汇报」', res: false },
      ],
      story: '从不纠结构图到攒下 92 座城市明信片与 56 段原声影像，因为他不再相信记忆，更相信留下的光影。',
    },
    {
      id: 'paris', icon: '🗼', title: '云端铁塔与纸飞机', nx: 0.50, ny: 0.22, rad: 0.23,
      color: '#e6a57e', motif: [329.63, 440, 493.88, 659.25], particle: 'star',
      q: '一年飞 6 次 3GPP 国际标准会议（3 欧 1 北美 1 亚 1 中），大学辩论队出身的他怎么看这份十年工作？',
      opts: [
        { t: '「用英文写论据与反驳像是辩论的延续；总觉得工程师普通，却必须正视交付给它的十年青春」', res: true },
        { t: '「只是为了攒航空公司里程换免费机票」', res: false },
      ],
      story: '十年 vivo 5G/6G 标准化，200+ 篇 3GPP 文稿与 150+ 全球授权专利，都是默默写进时代底层的注脚。',
    },
    {
      id: 'kyoto', icon: '⛩️', title: '京都红枫与石灯笼', nx: 0.825, ny: 0.28, rad: 0.25,
      color: '#d96459', motif: [369.99, 440, 587.33, 739.99], particle: 'maple',
      q: '走过深秋的京都红枫石阶，也吹过福冈糸岛的傍晚海风，阿蓝最偏爱哪种旅行节奏？',
      opts: [
        { t: '「比起特种兵打卡，更喜欢坐在树影和小木屋前发呆，听一段属于现场的原声」', res: true },
        { t: '「一天必须精确打卡 15 个网红机位」', res: false },
      ],
      story: '这也是为什么他把个人网站旅行页的 56 段影像都重新换回了带现场原声的高清片段。',
    },
    {
      id: 'cat', icon: '🐱', title: '8.7kg 蓝猫与手冲咖啡', nx: 0.50, ny: 0.535, rad: 0.26,
      color: '#88a0b8', motif: [440, 554.37, 659.25, 880], particle: 'gold',
      q: '画卷正中央这只沉甸甸的 8.7kg 蓝猫，和 70% INFP 的阿蓝，平时相处最真实的画面是？',
      opts: [
        { t: '「出差飞遍五大洲，回家瘫在电脑前撸猫充电——微信回得慢半拍，但见了老友超级真诚」', res: true },
        { t: '「每天早上 5 点起床和猫一起去跑半马」', res: false },
      ],
      story: '70% INFP 与 30% ENFJ：脑内常常已经回完微信 500 字却忘了按发送，但心意一直都在。',
    },
    {
      id: 'drone', icon: '🚁', title: '花树上的无人机与风车', nx: 0.165, ny: 0.74, rad: 0.25,
      color: '#e5989b', motif: [392, 493.88, 587.33, 783.99], particle: 'petal',
      q: '为什么这幅画里，小无人机偏偏挂在盛开的花树枝头，旁边还有一座荷兰风车？',
      opts: [
        { t: '「真事！挂过雅典和老家的树、进过广州湖，但在荷兰把无人机交给当地小孩拍出了 25.66 万爆款！」', res: true },
        { t: '「只是画家随便画上去的抽象装饰」', res: false },
      ],
      story: '4 次无人机名场面事故丝毫没浇灭热情——因为从天空俯瞰人间，总能收获意想不到的温暖奇遇。',
    },
    {
      id: 'cards', icon: '🀄', title: '牌桌、红中与黑胶耳机', nx: 0.50, ny: 0.84, rad: 0.22,
      color: '#c9963b', motif: [329.63, 392, 493.88, 659.25], particle: 'note',
      q: '当过传奇扑克荷官与裁判、考到四川麻将业余 9 级，三十多岁后他对“游戏与音乐”的新感悟是？',
      opts: [
        { t: '「音乐是灵魂的出口；朋友大过输赢，亲手创造一点让人微笑的快乐，比赢下牌局更珍贵」', res: true },
        { t: '「必须每局把胜率算到小数点后四位」', res: false },
      ],
      story: '也爱五月天与泽野弘之，还在加拿大卡尔加里替一群工程师摇滚乐队做过全场多机位直播！',
    },
    {
      id: 'lighthouse', icon: '🏮', title: '海岸灯塔与折纸船', nx: 0.835, ny: 0.74, rad: 0.25,
      color: '#5fa8b8', motif: [293.66, 440, 587.33, 880, 1174.66], particle: 'firefly',
      q: '最后一片海湾亮起灯塔与萤火，对于翻开这卷《秘密花园》的你，阿蓝写下的一句话是？',
      opts: [
        { t: '「希望我们成为朋友；更希望哪怕是一期一会，我们也曾彼此照亮。」', res: true },
        { t: '「真诚、有趣、乐于助人——欢迎随时写信或来深圳喝杯咖啡！」', res: true },
      ],
      story: '这最后一题没有标准答案——谢谢你在黑白与水彩之间停留片刻，愿这束微光陪你走过今晚。',
    },
  ];

  // Studio Grand Piano / Celesta Web Audio Synth with Lush Hall Reverb!
  let sfxOn = true, actx = null, echo = null;
  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const d = actx.createDelay(1.0), fb = actx.createGain(), wet = actx.createGain();
        d.delayTime.value = 0.31; fb.gain.value = 0.38; wet.gain.value = 0.36;
        d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(actx.destination);
        echo = d;
      }
      if (actx.state === 'suspended') actx.resume();
      return { c: actx, e: echo };
    } catch { return null; }
  }
  function playCelesta(freq, vol = 0.08, dur = 1.9, delay = 0) {
    const a = getAudio(); if (!a) return;
    const t = a.c.currentTime + delay;
    const o1 = a.c.createOscillator(), o2 = a.c.createOscillator(), g = a.c.createGain(), g2 = a.c.createGain();
    o1.type = 'sine'; o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t); o2.frequency.setValueAtTime(freq * 2, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    g2.gain.value = 0.16;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(a.c.destination); if (a.e) g.connect(a.e);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  const BRUSH_SCALE = [440, 493.88, 587.33, 659.25, 739.99, 880, 987.77, 1174.66];
  function playBrushSparkle() {
    playCelesta(BRUSH_SCALE[Math.floor(Math.random() * BRUSH_SCALE.length)], 0.032, 0.85, 0);
  }
  function playBloomChord(notes) {
    notes.forEach((f, i) => playCelesta(f, 0.085, 2.4, i * 0.11));
  }

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } }
  function saveRec(resCnt) {
    const r = loadRec();
    r.completed = (r.completed || 0) + 1;
    r.bestRes = Math.max(r.bestRes || 0, resCnt);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
  }

  host.innerHTML = `
    <div class="sg-root">
      <div class="sg-ribbon">
        <div class="sg-ribbon-head">
          <div class="sg-ribbon-title">
            <span class="sg-dot"></span>
            <strong>《阿蓝的秘密花园》· 钢笔线稿 × GRIS 水彩晕染</strong>
            <small id="sg-my-stats">轻点 7 处金色秘境印记，或在画纸上自由滑动执笔润色</small>
          </div>
          <div class="sg-tools">
            <button type="button" id="sg-sfx-btn" class="sg-btn is-on">🎹 钢琴音效开</button>
            <button type="button" id="sg-pins-btn" class="sg-btn">👁️ 隐藏印记赏画</button>
            <button type="button" id="sg-save-btn" class="sg-btn">📥 保存当前画作</button>
            <button type="button" id="sg-reset-btn" class="sg-btn">↺ 重置线稿</button>
          </div>
        </div>
        <div id="sg-tiers" class="sg-tiers"></div>
      </div>

      <div class="sg-folio">
        <div class="sg-hud">
          <div class="sg-progress">
            <span>已绽放秘境</span>
            <strong id="sg-lit-lbl">0 / 7</strong>
            <div class="sg-meter"><div id="sg-meter-fill" class="sg-meter-fill" style="width:0%"></div></div>
            <span>心灵同频</span>
            <strong id="sg-res-lbl">0</strong>
          </div>
          <div class="sg-hud-actions">
            <button type="button" id="sg-brush-btn" class="sg-btn is-on">🖌️ 自由水彩画笔：开（可直接在画纸拖动上色）</button>
          </div>
        </div>

        <div class="sg-stage-wrap" id="sg-stage-wrap">
          <canvas id="sg-canvas" class="sg-canvas"></canvas>
          <div id="sg-pins" class="sg-pins"></div>

          <!-- Serene Opening Veil -->
          <div id="sg-intro" class="sg-intro">
            <div class="sg-intro-tag">SECRET GARDEN × GRIS · 定制手绘水彩卷轴</div>
            <h2>阿蓝的秘密花园</h2>
            <p>这是一幅藏着 7 段真实记忆的黑白钢笔画卷——落基雪峰、云端铁塔、京都红枫、8.7kg 蓝猫、挂树无人机、牌桌与灯塔。<br/>轻触金色印记回答一则小故事，或直接<strong>用指尖当水彩笔在纸上滑动</strong>，看液态水彩与鎏金微光在线稿间慢慢绽放。</p>
            <button type="button" id="sg-enter-btn" class="sg-go-btn">🖌️ 展开黑白画卷 · 开始点染</button>
          </div>

          <!-- Whisper Story Card -->
          <div id="sg-whisper" class="sg-whisper" hidden>
            <div class="sg-w-kicker"><span id="sg-w-kicker-txt">✦ 秘境手记</span><button type="button" class="sg-w-close" id="sg-w-close" aria-label="关闭">✕</button></div>
            <h3 id="sg-w-title"></h3>
            <p class="sg-w-q" id="sg-w-q"></p>
            <div class="sg-w-opts" id="sg-w-opts"></div>
          </div>

          <!-- Poetic Story Footnote -->
          <div id="sg-toast" class="sg-toast" hidden></div>

          <!-- Finale Museum Print Card -->
          <div id="sg-finale" class="sg-whisper sg-finale" hidden>
            <div class="sg-w-kicker" style="justify-content:center"><span id="sg-fin-tier">✦ 花园知音 · 全卷绽放</span></div>
            <h3>整幅《阿蓝的秘密花园》已点染完成</h3>
            <p class="sg-w-q" id="sg-fin-poem" style="margin-bottom:8px"></p>
            <img id="sg-fin-img" class="sg-finale-preview" src="" alt="阿蓝的秘密花园珍藏画作" />
            <div class="sg-finale-acts">
              <a id="sg-fin-dl" class="sg-go-btn" href="#" download="alan-secret-garden.png" style="text-decoration:none">📥 保存高清装裱壁纸 (PNG)</a>
              <button type="button" id="sg-fin-admire" class="sg-btn" style="padding:10px 18px">👁️ 留在画卷中静赏</button>
            </div>
          </div>
        </div>

        <div id="sg-legend" class="sg-legend-row" aria-label="7 处秘境目录"></div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('sg-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('sg-stage-wrap');

  // Offscreen high-res mask & compositing layers for true GRIS feathered liquid watercolor bleed!
  const MW = 1280, MH = 720;
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = MW; maskCanvas.height = MH;
  const mctx = maskCanvas.getContext('2d');

  const compCanvas = document.createElement('canvas');
  compCanvas.width = MW; compCanvas.height = MH;
  const cctx = compCanvas.getContext('2d');

  const inkImg = new Image();
  const colorImg = new Image();
  let imgsReady = 0;
  const onImgLoad = () => { imgsReady++; if (imgsReady >= 2) renderFrame(0.016); };
  inkImg.onload = onImgLoad; colorImg.onload = onImgLoad;
  inkImg.src = INK_SRC; colorImg.src = COLOR_SRC;

  let W = 960, H = 540, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null, lastTs = 0, time = 0;
  let brushEnabled = true;
  let pinsHidden = false;
  let pointerDown = false;
  let lastBrushPt = null;
  let brushNoteCd = 0;
  let finaleShown = false;

  const unlocked = new Set();
  const resonated = new Set();
  let activeBlooms = []; // Animated organic expanding watercolor blooms!
  let sparkles = [];     // Living petals, fireflies, gold-leaf motes!

  function renderTiers() {
    const rec = loadRec();
    const best = rec.bestRes ?? -1;
    const bestId = rec.completed ? TIERS.find(t => best >= t.minRes)?.id : null;
    document.getElementById('sg-my-stats').textContent = rec.completed
      ? `已完成 ${rec.completed} 次全卷点染 · 最高同频 ${rec.bestRes}/7`
      : '轻点画中 7 处金色印记，或直接按住画纸用指尖晕染水彩';
    document.getElementById('sg-tiers').innerHTML = TIERS.map(t => `
      <div class="sg-tier ${t.cls} ${bestId === t.id ? 'is-me' : ''}">
        <div class="sg-tier-top"><span class="sg-tier-tag">${t.tag}</span>${bestId === t.id ? '<span class="sg-me-pin">✦ 你的印记</span>' : ''}</div>
        <strong>${t.title}</strong>
        <small>${t.sub}</small>
      </div>
    `).join('');
  }

  function renderPinsAndLegend() {
    const pinsEl = document.getElementById('sg-pins');
    pinsEl.innerHTML = VIGNETTES.map((v, i) => {
      const done = unlocked.has(v.id);
      return `<button type="button" class="sg-pin ${done ? 'bloomed' : ''}" data-vid="${v.id}" style="left:${v.nx * 100}%;top:${v.ny * 100}%" aria-label="${v.title}">
        <span class="sg-pin-orb">${done ? '✦' : v.icon}</span>
        <span class="sg-pin-lbl">${done ? '✓ ' : ''}${v.title}</span>
      </button>`;
    }).join('');
    pinsEl.querySelectorAll('button').forEach(b => {
      b.onclick = e => { e.stopPropagation(); openVignette(b.dataset.vid); };
    });

    const legEl = document.getElementById('sg-legend');
    legEl.innerHTML = VIGNETTES.map(v => `
      <button type="button" class="sg-chip ${unlocked.has(v.id) ? 'lit' : ''}" data-vid="${v.id}">
        <span>${v.icon}</span><span>${v.title}</span>${unlocked.has(v.id) ? '<em>✦</em>' : ''}
      </button>
    `).join('');
    legEl.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        document.getElementById('sg-intro').hidden = true;
        openVignette(b.dataset.vid);
      };
    });

    const cnt = unlocked.size;
    document.getElementById('sg-lit-lbl').textContent = `${cnt} / ${VIGNETTES.length}`;
    document.getElementById('sg-res-lbl').textContent = String(resonated.size);
    document.getElementById('sg-meter-fill').style.width = `${Math.round((cnt / VIGNETTES.length) * 100)}%`;
  }

  // Paint an organic multi-lobe feathered watercolor drop onto maskCanvas (GRIS paper-soak look!)
  function stampWatercolorMask(mx, my, r, alpha = 0.85, lobes = 7) {
    mctx.save();
    for (let i = 0; i < lobes; i++) {
      const ang = (i / lobes) * Math.PI * 2 + Math.random() * 0.5;
      const dist = i === 0 ? 0 : r * (0.22 + Math.random() * 0.34);
      const cx = mx + Math.cos(ang) * dist;
      const cy = my + Math.sin(ang) * dist;
      const lr = r * (i === 0 ? 0.92 : (0.58 + Math.random() * 0.38));
      const grad = mctx.createRadialGradient(cx, cy, lr * 0.12, cx, cy, lr);
      grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
      grad.addColorStop(0.68, `rgba(255,255,255,${alpha * 0.82})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      mctx.fillStyle = grad;
      mctx.beginPath();
      mctx.arc(cx, cy, lr, 0, Math.PI * 2);
      mctx.fill();
    }
    mctx.restore();
  }

  function triggerLiquidBloom(v, isFull = false) {
    const cx = v.nx * MW, cy = v.ny * MH;
    const maxR = (isFull ? 1.05 : v.rad) * MW;
    activeBlooms.push({
      cx, cy, r: 16, maxR, color: v.color,
      phase: Math.random() * Math.PI * 2,
      done: false,
    });
    // Spawn delicate floating petals / gold leaf sparkles
    for (let i = 0; i < (isFull ? 48 : 26); i++) {
      const a = Math.random() * Math.PI * 2, sp = 14 + Math.random() * 58;
      sparkles.push({
        x: v.nx * W, y: v.ny * H,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14,
        r: 1.8 + Math.random() * 3.4,
        color: i % 3 === 0 ? '#f4d37c' : v.color,
        kind: v.particle,
        life: 2.0 + Math.random() * 1.8,
        maxLife: 3.8,
        rot: Math.random() * Math.PI * 2,
      });
    }
  }

  function showToast(text) {
    const el = document.getElementById('sg-toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, 4800);
  }

  function openVignette(vid) {
    const v = VIGNETTES.find(x => x.id === vid);
    if (!v) return;
    const card = document.getElementById('sg-whisper');
    document.getElementById('sg-w-kicker-txt').textContent = unlocked.has(v.id)
      ? `✦ 已点染秘境 · ${v.icon} ${v.title}`
      : `✦ 秘境封印 · ${v.icon} 唤醒这一角色彩`;
    document.getElementById('sg-w-title').textContent = v.title;
    const box = document.getElementById('sg-w-opts');

    if (unlocked.has(v.id)) {
      document.getElementById('sg-w-q').textContent = v.story;
      box.innerHTML = `<button type="button" class="sg-opt" id="sg-rebloom">🖌️ 再洒一缕水彩与金粉，继续静赏画卷</button>`;
      card.hidden = false;
      document.getElementById('sg-rebloom').onclick = () => {
        card.hidden = true;
        playBloomChord(v.motif);
        triggerLiquidBloom(v, false);
      };
      return;
    }

    document.getElementById('sg-w-q').textContent = v.q;
    const opts = [...v.opts].sort(() => Math.random() - 0.5);
    box.innerHTML = opts.map((o, i) => `<button type="button" class="sg-opt" data-res="${o.res ? '1' : '0'}">${o.t}</button>`).join('');
    card.hidden = false;

    box.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        card.hidden = true;
        const isRes = btn.dataset.res === '1';
        unlocked.add(v.id);
        if (isRes) resonated.add(v.id);
        playBloomChord(v.motif);
        triggerLiquidBloom(v, false);
        renderPinsAndLegend();
        showToast(`${isRes ? '✦ 心灵同频 · 水彩绽放：' : '✧ 温柔点染：'}${v.story}`);

        if (unlocked.size >= VIGNETTES.length && !finaleShown) {
          finaleShown = true;
          saveRec(resonated.size);
          renderTiers();
          setTimeout(triggerGrandFinale, 1500);
        }
      };
    });
  }

  // Generate High-Res Museum Gallery Framed Art Print PNG!
  function buildMuseumPrintPng(forceFullColor = false) {
    const pc = document.createElement('canvas');
    pc.width = 1800; pc.height = 1140;
    const g = pc.getContext('2d');
    // Warm archival linen gallery mat
    g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, 1800, 1140);
    g.strokeStyle = '#c8b698'; g.lineWidth = 3; g.strokeRect(36, 36, 1728, 1068);
    g.strokeStyle = 'rgba(184,134,53,0.45)'; g.lineWidth = 1.5; g.strokeRect(48, 48, 1704, 1044);

    // Inner framed artwork (1600x900)
    const ax = 100, ay = 82, aw = 1600, ah = 900;
    if (forceFullColor && imgsReady >= 2) {
      g.drawImage(colorImg, ax, ay, aw, ah);
    } else if (imgsReady >= 2) {
      g.drawImage(inkImg, ax, ay, aw, ah);
      cctx.clearRect(0, 0, MW, MH);
      cctx.globalCompositeOperation = 'source-over';
      cctx.drawImage(maskCanvas, 0, 0);
      cctx.globalCompositeOperation = 'source-in';
      cctx.drawImage(colorImg, 0, 0, MW, MH);
      cctx.globalCompositeOperation = 'source-over';
      g.drawImage(compCanvas, ax, ay, aw, ah);
    }
    g.strokeStyle = '#b9a688'; g.lineWidth = 2; g.strokeRect(ax, ay, aw, ah);

    // Subtle museum gallery typography plaque
    g.fillStyle = '#2c241b'; g.font = '600 28px Georgia, serif';
    g.fillText("Alan's Secret Garden  ·  阿蓝的秘密花园", ax, 1042);
    g.fillStyle = '#8b775a'; g.font = '500 18px ui-monospace, monospace';
    g.textAlign = 'right';
    g.fillText(`一期一会 · 彼此照亮  |  LIANGJING.ME  ·  ${new Date().toISOString().slice(0, 10)}`, ax + aw, 1042);
    return pc.toDataURL('image/png');
  }

  function triggerGrandFinale() {
    // Sweeping final watercolor wave fills every last delicate corner of the panorama!
    triggerLiquidBloom({ nx: 0.5, ny: 0.5, color: '#d4a359', particle: 'gold' }, true);
    [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((f, i) => playCelesta(f, 0.085, 3.0, i * 0.12));

    setTimeout(() => {
      const tier = TIERS.find(t => resonated.size >= t.minRes) || TIERS[TIERS.length - 1];
      const url = buildMuseumPrintPng(true);
      document.getElementById('sg-fin-tier').textContent = `${tier.tag} · ${tier.title}`;
      document.getElementById('sg-fin-poem').textContent =
        `你已唤醒整幅画卷里的全部 7 段记忆（心灵同频 ${resonated.size}/7）。这幅定制水彩插画现在完全属于你，可一键保存为高清装裱壁纸：`;
      document.getElementById('sg-fin-img').src = url;
      document.getElementById('sg-fin-dl').href = url;
      document.getElementById('sg-finale').hidden = false;
    }, 1250);
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(180, Math.round(rect.height));
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function renderFrame(dt) {
    time += dt;
    if (brushNoteCd > 0) brushNoteCd -= dt;

    // 1. Advance organic liquid watercolor blooms onto maskCanvas!
    activeBlooms.forEach(bl => {
      if (bl.done) return;
      bl.r += (bl.maxR - bl.r) * Math.min(1, dt * 2.4) + 52 * dt;
      // Paint organic bleeding front along the expanding radius
      stampWatercolorMask(bl.cx, bl.cy, bl.r, 0.42, 6);
      // Organic satellite ink-bleed tendrils around rim!
      for (let k = 0; k < 3; k++) {
        const a = bl.phase + time * 2.2 + (k * Math.PI * 2) / 3;
        const sx = bl.cx + Math.cos(a) * bl.r * 0.68;
        const sy = bl.cy + Math.sin(a) * bl.r * 0.68;
        stampWatercolorMask(sx, sy, bl.r * 0.34, 0.35, 4);
      }
      if (bl.r >= bl.maxR) {
        stampWatercolorMask(bl.cx, bl.cy, bl.maxR * 1.05, 1.0, 8);
        bl.done = true;
      }
    });
    activeBlooms = activeBlooms.filter(b => !b.done);

    // 2. Draw 0.0px-aligned Monochrome Fine-Ink Engraving Base!
    ctx.fillStyle = '#f7f3e9';
    ctx.fillRect(0, 0, W, H);
    if (imgsReady >= 2) {
      ctx.drawImage(inkImg, 0, 0, W, H);

      // 3. Composite Masked Full-Color Watercolor Masterpiece directly over Ink!
      cctx.clearRect(0, 0, MW, MH);
      cctx.globalCompositeOperation = 'source-over';
      cctx.drawImage(maskCanvas, 0, 0);
      cctx.globalCompositeOperation = 'source-in';
      cctx.drawImage(colorImg, 0, 0, MW, MH);
      cctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(compCanvas, 0, 0, W, H);
    }

    // 4. Subtle Living Ambient Petals / Fireflies / Gold-Leaf Shimmer in Bloomed Zones!
    if (unlocked.size > 0 && Math.random() < 0.06 * unlocked.size) {
      const litArr = VIGNETTES.filter(v => unlocked.has(v.id));
      const v = litArr[Math.floor(Math.random() * litArr.length)];
      sparkles.push({
        x: (v.nx + (Math.random() - 0.5) * 0.16) * W,
        y: (v.ny + (Math.random() - 0.5) * 0.14) * H,
        vx: (Math.random() - 0.5) * 14,
        vy: v.particle === 'maple' || v.particle === 'petal' ? (10 + Math.random() * 14) : (-8 - Math.random() * 12),
        r: 1.5 + Math.random() * 2.5,
        color: Math.random() < 0.5 ? '#f5d782' : v.color,
        kind: v.particle,
        life: 2.2 + Math.random() * 1.6,
        maxLife: 3.8,
        rot: Math.random() * Math.PI * 2,
      });
    }

    sparkles.forEach(sp => {
      sp.life -= dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.rot += dt * 1.4;
      const al = Math.sin(Math.max(0, sp.life / sp.maxLife) * Math.PI);
      ctx.save();
      ctx.globalAlpha = Math.max(0, al * 0.85);
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.rot);
      ctx.fillStyle = sp.color;
      if (sp.kind === 'maple' || sp.kind === 'petal') {
        ctx.beginPath(); ctx.ellipse(0, 0, sp.r * 1.6, sp.r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.shadowColor = '#f5d782'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(0, 0, Math.max(0.8, sp.r), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
    sparkles = sparkles.filter(s => s.life > 0);
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    renderFrame(dt);
    rafId = requestAnimationFrame(loop);
  }

  // Free Tactile Watercolor Brush Painting on Paper!
  function paintBrushAt(clientX, clientY) {
    if (!brushEnabled) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    stampWatercolorMask(nx * MW, ny * MH, 56, 0.55, 5);
    sparkles.push({
      x: nx * W, y: ny * H,
      vx: (Math.random() - 0.5) * 26, vy: -12 - Math.random() * 18,
      r: 1.8 + Math.random() * 2.2, color: '#f4d37c', kind: 'gold',
      life: 0.9, maxLife: 0.9, rot: 0,
    });
    if (brushNoteCd <= 0) {
      brushNoteCd = 0.14;
      playBrushSparkle();
    }
  }

  canvas.addEventListener('pointerdown', e => {
    if (!document.getElementById('sg-intro').hidden) return;
    canvas.setPointerCapture(e.pointerId);
    pointerDown = true;
    lastBrushPt = { x: e.clientX, y: e.clientY };
    paintBrushAt(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerDown) return;
    if (!lastBrushPt || Math.hypot(e.clientX - lastBrushPt.x, e.clientY - lastBrushPt.y) >= 10) {
      paintBrushAt(e.clientX, e.clientY);
      lastBrushPt = { x: e.clientX, y: e.clientY };
    }
  });
  const endBrush = () => { pointerDown = false; lastBrushPt = null; };
  canvas.addEventListener('pointerup', endBrush);
  canvas.addEventListener('pointercancel', endBrush);

  // Controls
  document.getElementById('sg-enter-btn').onclick = () => {
    document.getElementById('sg-intro').hidden = true;
    playBloomChord([293.66, 440, 587.33, 739.99]);
    // Gentle welcoming tiny watercolor kiss on the center floral cushion rim
    stampWatercolorMask(0.5 * MW, 0.535 * MH, 44, 0.45, 5);
  };
  document.getElementById('sg-w-close').onclick = () => { document.getElementById('sg-whisper').hidden = true; };
  document.getElementById('sg-fin-admire').onclick = () => {
    document.getElementById('sg-finale').hidden = true;
    pinsHidden = true;
    document.getElementById('sg-pins').classList.add('is-hidden');
    document.getElementById('sg-pins-btn').classList.add('is-on');
    document.getElementById('sg-pins-btn').textContent = '👁️ 显示印记';
  };
  document.getElementById('sg-pins-btn').onclick = () => {
    pinsHidden = !pinsHidden;
    document.getElementById('sg-pins').classList.toggle('is-hidden', pinsHidden);
    const b = document.getElementById('sg-pins-btn');
    b.classList.toggle('is-on', pinsHidden);
    b.textContent = pinsHidden ? '👁️ 显示印记' : '👁️ 隐藏印记赏画';
  };
  document.getElementById('sg-brush-btn').onclick = () => {
    brushEnabled = !brushEnabled;
    const b = document.getElementById('sg-brush-btn');
    b.classList.toggle('is-on', brushEnabled);
    b.textContent = brushEnabled ? '🖌️ 自由水彩画笔：开（可直接在画纸拖动上色）' : '🖌️ 自由水彩画笔：关（仅点印记）';
  };
  document.getElementById('sg-save-btn').onclick = () => {
    const a = document.createElement('a');
    a.href = buildMuseumPrintPng(unlocked.size >= VIGNETTES.length);
    a.download = 'alan-secret-garden.png';
    a.click();
    showToast('📥 已为你装裱并导出高清《阿蓝的秘密花园》画作 PNG！');
  };
  document.getElementById('sg-reset-btn').onclick = () => {
    mctx.clearRect(0, 0, MW, MH);
    unlocked.clear(); resonated.clear(); activeBlooms = []; sparkles = []; finaleShown = false;
    document.getElementById('sg-whisper').hidden = true;
    document.getElementById('sg-finale').hidden = true;
    renderPinsAndLegend();
    showToast('↺ 已恢复洁净的黑白钢笔线稿画纸，可重新点染！');
  };
  document.getElementById('sg-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('sg-sfx-btn');
    b.classList.toggle('is-on', sfxOn);
    b.textContent = sfxOn ? '🎹 钢琴音效开' : '🔇 静音';
  };

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'secret-garden') {
      resize(); renderTiers(); renderPinsAndLegend();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderTiers();
  renderPinsAndLegend();
  resize();
  lastTs = performance.now();
  if (!host.hidden) rafId = requestAnimationFrame(loop);
})();
