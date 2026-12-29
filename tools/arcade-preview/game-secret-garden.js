(() => {
  const host = document.getElementById('panel-secret-garden');
  if (!host) return;

  const LS_KEY = 'lj_secret_garden_v2';
  const INK_SRC = '/arcade/art/secret-garden-ink.webp';
  const COLOR_SRC = '/arcade/art/secret-garden-color.webp';

  const TIERS = [
    {
      id: 'UR', cls: 't-ur', finCls: 'fin-ur', minPerfect: 7,
      tag: '👑 UR 灵魂画师', title: '鎏金博物馆典藏框 · 7/7 一次全对',
      sub: '0 失误解锁鎏金双框 + 隐藏咖啡暗号',
      frameBg: '#271a0d', matBg: '#fbf4e1', borderOuter: '#d9a438', borderInner: '#8a5d14',
      stampBg: '#a62c2b', stampText: 'UR · 灵魂画师',
      endingPoem: '7 处秘境 0 失误一次全亮！整幅原画水彩缀满鎏金星芒、零哑光补丁——已解锁限定【鎏金典藏画框】与隐藏暗号：「来深圳找我喝手冲，报暗号 8.7kg 蓝猫直接免单！」',
    },
    {
      id: 'SSR', cls: 't-ssr', finCls: 'fin-ssr', minPerfect: 5,
      tag: '💠 SSR 水彩同行人', title: '松石青美术馆框 · 5–6 处一次猜中',
      sub: '解锁松石青典雅框与幕后手记',
      frameBg: '#1c3b36', matBg: '#f2f7f5', borderOuter: '#4c8c7e', borderInner: '#2a5a50',
      stampBg: '#2e6b5e', stampText: 'SSR · 同行人',
      endingPoem: '大半秘密都被你一眼看穿！已解锁【松石青美术馆画框】——距 7/7 无瑕鎏金典藏只差一步，要不要冲一次零失误？',
    },
    {
      id: 'SR', cls: 't-sr', finCls: 'fin-sr', minPerfect: 3,
      tag: '🌸 SR 纸间偶遇者', title: '暖麻棉纸画框 · 3–4 处一次猜中',
      sub: '解锁暖麻手工棉纸框',
      frameBg: '#4c323c', matBg: '#faf3f5', borderOuter: '#b87d91', borderInner: '#7d4d5e',
      stampBg: '#8c5368', stampText: 'SR · 拾光旅人',
      endingPoem: '虽然有几处被冷墨小小绊住，但你依然亲手把整幅花园补完！已解锁【暖麻棉纸画框】。',
    },
    {
      id: 'R', cls: 't-r', finCls: 'fin-r', minPerfect: 0,
      tag: '✏️ R 初见执笔客', title: '复古速写手账框 · 刚认识阿蓝',
      sub: '解锁速写手账框 + 破冰邀请',
      frameBg: '#3b3732', matBg: '#f5f1ea', borderOuter: '#9a8f80', borderInner: '#6b6257',
      stampBg: '#645c52', stampText: 'R · 初见执笔',
      endingPoem: '哈哈哈看来我们刚刚认识！收好这份【复古速写手账框】纪念画，看完这些反差故事，下次再来冲 7/7 鎏金全对吧！',
    },
  ];

  // 6 Dry, Dusty, Low-Saturation Matte Chalk / Crayon Penalty Colors
  const MATTE_PALETTE = [
    { id: 'mud', name: '土灰褐', hex: '#8f7f70' },
    { id: 'driedpink', name: '干枯粉', hex: '#b88c8c' },
    { id: 'cement', name: '水泥雾蓝', hex: '#7d8e99' },
    { id: 'moss', name: '干苔绿', hex: '#7f8f76' },
    { id: 'mustard', name: '暗芥黄', hex: '#a89968' },
    { id: 'taro', name: '哑光藕紫', hex: '#8f7d94' },
  ];

  const MATTE_SIZES = [
    { id: 'sm', label: '细', r: 22 },
    { id: 'md', label: '中', r: 38 },
    { id: 'lg', label: '粗', r: 58 },
  ];

  // Per-vignette non-overlapping (rx, ry) bounds in 1280x720 space ensure matte patches stay crisp & faithful
  const VIGNETTES = [
    {
      id: 'alpine', icon: '❄️', title: '落基雪峰与极光瀑布', nx: 0.165, ny: 0.28, rad: 0.26, rx: 210, ry: 158,
      color: '#52b7a8', motif: [293.66, 369.99, 440, 587.33], particle: 'aurora',
      q: '在班夫落基山和新疆伊犁的雪峰下，阿蓝心里最真实的一个念头是？',
      opts: [
        { t: '「以前从不爱拍照，30 岁后不再相信记忆，只想替自己和爱的人留住此刻光影」', ok: true },
        { t: '「得赶紧拍完交差，回酒店继续赶工作汇报」', ok: false, roast: '哈哈哈出差赶完会好不容易逃进雪山，谁要回酒店写汇报呀！墨水先冷场一下～' },
        { t: '「发朋友圈一定要配九宫格长文案求点赞」', ok: false, roast: '70% INFP 哪有这股发朋友圈的社牛劲儿！' },
      ],
      secret: '其实 20 多岁时他相册里几乎没有自己；直到 30 岁后突然想明白，才攒下 92 座城市明信片与 56 段原声影像。',
      penaltyRoast: '雪山极光两次都猜偏了哈哈！这片通透水彩没收啦，自己拿干巴巴的哑光彩笔给雪峰涂上水泥灰吧！',
    },
    {
      id: 'paris', icon: '🗼', title: '云端铁塔与纸飞机', nx: 0.50, ny: 0.22, rad: 0.24, rx: 195, ry: 122,
      color: '#e6a57e', motif: [329.63, 440, 493.88, 659.25], particle: 'star',
      q: '一年飞 6 次 3GPP 国际标准会议，大学辩论队出身的阿蓝怎么看这份十年工作？',
      opts: [
        { t: '「用英文写提案与反驳就像辩论的延续；总觉得工程师普通，却必须正视交付给它的十年」', ok: true },
        { t: '「纯为了攒航空里程换头等舱机票」', ok: false, roast: '倒时差开一周标准会差点把灵魂倒丢，可不只是为了里程！' },
        { t: '「因为从小梦想写满一柜子英文技术说明书」', ok: false, roast: '那也太硬核了点！其实这里藏着大学辩论队留下的影子～' },
      ],
      secret: '10 年 vivo 5G/6G 标准化，200+ 篇 3GPP 独立文稿、53 次国际会议、150+ 全球授权专利，都是默默写进通信底层的注脚。',
      penaltyRoast: '两次都猜偏了哈哈！铁塔云霞的原画水彩没收啦，自己拿干涩的哑光蜡笔手动涂满才能过关！',
    },
    {
      id: 'kyoto', icon: '⛩️', title: '京都红枫与石灯笼', nx: 0.825, ny: 0.28, rad: 0.26, rx: 210, ry: 158,
      color: '#d96459', motif: [369.99, 440, 587.33, 739.99], particle: 'maple',
      q: '走过深秋京都红枫，也吹过福冈白鸟居傍晚海风，阿蓝最偏爱哪种旅行节奏？',
      opts: [
        { t: '「比起特种兵打卡，更喜欢坐在树影和小木屋前发呆，留住一段带现场原声的视频」', ok: true },
        { t: '「早 6 晚 11 精确打卡 15 个网红机位」', ok: false, roast: '特种兵一天跑 15 个点？INFP 电量撑不到中午就关机了！' },
        { t: '「全程只逛免税店和奥特莱斯」', ok: false, roast: '冷墨警告！他连挑旅行视频都坚持把 56 段全换回带现场原声的高清版呢～' },
      ],
      secret: '这也是为什么他把小站旅行页的 56 段影像全部重新精剪、恢复现场风声水声——声音比画面更勾起回忆。',
      penaltyRoast: '京都红枫两次全猜错哈哈！鲜艳水彩没收，只能挑支干枯粉或土灰褐的哑光蜡笔自己涂完啦！',
    },
    {
      id: 'cat', icon: '🐱', title: '8.7kg 蓝猫与手冲咖啡', nx: 0.50, ny: 0.535, rad: 0.27, rx: 215, ry: 126,
      color: '#88a0b8', motif: [440, 554.37, 659.25, 880], particle: 'gold',
      q: '画卷中央这只 8.7kg 的蓝猫，和 70% INFP 的阿蓝，平时在家最真实的画面是？',
      opts: [
        { t: '「出差飞遍五大洲，回家瘫着撸猫充电——微信常回得慢半拍，但见了老友超级真诚」', ok: true },
        { t: '「每天早上 5 点起床拉着蓝猫去跑半马」', ok: false, roast: '8.7kg 的蓝猫连跳上桌子都要助跑，凌晨 5 点跑半马它第一个拒绝！' },
        { t: '「手机 24 小时秒回每一条群消息」', ok: false, roast: '哈哈猜反啦！他在「关于我」里专门写了一张《微信慢回坦白卡》！' },
      ],
      secret: '70% INFP + 30% ENFJ：脑子里常常已经写完 500 字暖心回复，结果忘了按发送——下次他慢回，记得戳一下！',
      penaltyRoast: '连 8.7kg 蓝猫都两次猜偏啦哈哈！C 位水彩没收，罚你拿哑光干粉笔亲手把肥猫涂满！',
    },
    {
      id: 'drone', icon: '🚁', title: '花树上的无人机与风车', nx: 0.165, ny: 0.74, rad: 0.26, rx: 210, ry: 160,
      color: '#e5989b', motif: [392, 493.88, 587.33, 783.99], particle: 'petal',
      q: '画里这架小无人机为什么偏偏挂在花树枝头，旁边还画着一座荷兰风车？',
      opts: [
        { t: '「真事！无人机挂树进湖 4 次，却在荷兰交给当地小孩拍出了 25.66 万播爆款！」', ok: true },
        { t: '「只是插画师随手加的赛博装饰元素」', ok: false, roast: '才不是随便画的！雅典的树、老家的树、广州的湖……全是血泪真实战绩！' },
        { t: '「因为他在荷兰风车下考了民航机长证」', ok: false, roast: '哈哈无人机证确实考了多国，但这里致敬的是《荷兰小镇奇遇记》25.66 万播放！' },
      ],
      secret: '4 次挂树进湖丝毫没浇灭他的航拍热情——把无人机遥控器交给荷兰陌生小孩那次，成了他最温暖的一条爆款视频。',
      penaltyRoast: '两次都猜偏了哈哈！这片花树风车原画水彩没收啦，自己拿干巴巴的哑光彩笔手动涂满才能过关！',
    },
    {
      id: 'cards', icon: '🀄', title: '牌桌、红中与黑胶耳机', nx: 0.50, ny: 0.84, rad: 0.24, rx: 195, ry: 112,
      color: '#c9963b', motif: [329.63, 392, 493.88, 659.25], particle: 'note',
      q: '当过传奇扑克荷官与裁判、考到四川麻将 9 级，如今他对「游戏与音乐」的新感悟是？',
      opts: [
        { t: '「音乐是灵魂的出口；朋友大过输赢，亲手创造让人微笑的快乐比赢牌更珍贵」', ok: true },
        { t: '「必须每把牌把胜率精确算到小数点后四位」', ok: false, roast: '年轻时确实爱硬核拆数值，但三十多岁后他最看重的其实是「创造快乐」本身！' },
        { t: '「已经彻底退坑游戏，只听交响乐」', ok: false, roast: '怎么可能退坑！你看他现在连个人网站都在亲自打磨《终末地》巫术斗牌和秘密花园呢～' },
      ],
      secret: '爱五月天（武汉追星笔记 3.17 万阅读）与泽野弘之，还在卡尔加里给一群工程师摇滚乐队做过全场多机位直播！',
      penaltyRoast: '牌桌黑胶两次都没押中哈哈！水彩金光没收，老老实实用干涩哑光蜡笔手动涂完这局吧！',
    },
    {
      id: 'lighthouse', icon: '🏮', title: '海岸灯塔与折纸船', nx: 0.835, ny: 0.74, rad: 0.26, rx: 210, ry: 160,
      color: '#5fa8b8', motif: [293.66, 440, 587.33, 880, 1174.66], particle: 'firefly',
      q: '最后一片珠海海岸亮起灯塔与折纸船：阿蓝建起这座个人小站，最想留给来访者的感受是？',
      opts: [
        { t: '「希望我们成为朋友；哪怕只是一期一会，也曾在这束微光里彼此照亮」', ok: true },
        { t: '「单纯想做一个冷冰冰的电子版简历 PDF」', ok: false, roast: '简历怎么会放 8.7kg 蓝猫、挂树无人机和手绘秘密花园呀！' },
        { t: '「准备做成一个满屏弹窗广告的流量门户」', ok: false, roast: '绝对不行！零广告、零推销，这就是一间随时欢迎推门喝茶的小客厅。' },
      ],
      secret: '《为什么想搭一个小站》里他写道：一期一会，真诚、有趣、乐于助人——欢迎随时写信或来深圳喝杯咖啡。',
      penaltyRoast: '海岸灯塔两次猜偏啦哈哈！这片海风原画水彩没收，自己拿干巴巴的哑光彩笔把灯塔涂满才能过关！',
    },
  ];

  // Deterministic twinkling diamond-glint anchors per vignette for persistent gilded shimmer
  const GLINT_ANCHORS = new Map(VIGNETTES.map((v, vi) => {
    const arr = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + vi * 0.73;
      const dist = 0.26 + ((i * 37 + vi * 19) % 45) / 100;
      arr.push({
        ox: Math.cos(a) * v.rx * dist / 1280,
        oy: Math.sin(a) * v.ry * dist / 720,
        size: 5.5 + ((i * 13 + vi * 7) % 6),
        speed: 1.55 + ((i * 11 + vi * 5) % 10) * 0.14,
        phase: (vi * 1.3 + i * 1.07),
      });
    }
    return [v.id, arr];
  }));

  // ===== Audio Engine: Celestial SSR Golden Shimmer vs. Dry Papery Chalk Scratch =====
  let sfxOn = true, actx = null, echo = null, noiseBuf = null;
  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const d = actx.createDelay(1.0), fb = actx.createGain(), wet = actx.createGain();
        d.delayTime.value = 0.29; fb.gain.value = 0.38; wet.gain.value = 0.38;
        d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(actx.destination);
        echo = d;
        // Prebuild short white-noise buffer for dry matte chalk scratching
        const len = Math.floor(actx.sampleRate * 0.25);
        noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1);
      }
      if (actx.state === 'suspended') actx.resume();
      return { c: actx, e: echo };
    } catch { return null; }
  }
  function playCelesta(freq, vol = 0.085, dur = 1.9, delay = 0, type = 'sine', useEcho = true) {
    const a = getAudio(); if (!a) return;
    const t = a.c.currentTime + delay;
    const o1 = a.c.createOscillator(), o2 = a.c.createOscillator(), g = a.c.createGain(), g2 = a.c.createGain();
    o1.type = type; o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t); o2.frequency.setValueAtTime(freq * 2, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    g2.gain.value = 0.18;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(a.c.destination);
    if (useEcho && a.e) g.connect(a.e);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  function playGoldBloomChord(notes, isPerfect) {
    notes.forEach((f, i) => playCelesta(f, isPerfect ? 0.095 : 0.075, isPerfect ? 2.6 : 1.9, i * 0.08));
    if (isPerfect) {
      // Shimmering SSR high-octave golden bell sparkle cascade!
      notes.forEach((f, i) => playCelesta(f * 2, 0.048, 2.2, 0.12 + i * 0.075, 'sine'));
      playCelesta(notes[notes.length - 1] * 2.5, 0.036, 2.4, 0.42, 'sine');
    }
  }
  function playWrongInk() {
    playCelesta(210, 0.095, 0.42, 0, 'sawtooth', false);
    playCelesta(164.81, 0.09, 0.58, 0.1, 'triangle', false);
  }
  function playPenaltyLock() {
    // Comical dry descending 3-note lock sound (zero reverb!)
    playCelesta(246.94, 0.09, 0.28, 0, 'triangle', false);
    playCelesta(207.65, 0.09, 0.28, 0.14, 'triangle', false);
    playCelesta(155.56, 0.10, 0.62, 0.28, 'sawtooth', false);
  }
  function playChalkScratch() {
    const a = getAudio(); if (!a || !noiseBuf) return;
    const t = a.c.currentTime;
    const src = a.c.createBufferSource();
    src.buffer = noiseBuf;
    const bp = a.c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900 + Math.random() * 900, t);
    bp.Q.value = 2.6;
    const g = a.c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.068);
    src.connect(bp); bp.connect(g); g.connect(a.c.destination);
    src.start(t, Math.random() * 0.12, 0.075);
  }
  function playMatteComplete() {
    // Dry woodblock double-bonk — deliberately matte & funny vs golden celesta!
    playCelesta(310, 0.08, 0.12, 0, 'triangle', false);
    playCelesta(375, 0.08, 0.16, 0.11, 'triangle', false);
  }
  const BRUSH_SCALE = [440, 493.88, 587.33, 659.25, 739.99, 880, 987.77];
  function playBrushSparkle() {
    playCelesta(BRUSH_SCALE[Math.floor(Math.random() * BRUSH_SCALE.length)], 0.032, 0.75, 0);
  }

  function loadRec() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; } }
  function saveRec(perfectCnt) {
    const r = loadRec();
    r.completed = (r.completed || 0) + 1;
    r.bestPerfect = Math.max(r.bestPerfect ?? -1, perfectCnt);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
  }

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }

  host.innerHTML = `
    <div class="sg-root">
      <div class="sg-ribbon">
        <div class="sg-ribbon-head">
          <div class="sg-ribbon-title">
            <span class="sg-dot"></span>
            <strong>《阿蓝的秘密花园》· 鎏金水彩 × 哑光蜡笔反差版</strong>
            <small id="sg-my-stats">猜中 7 处故事一次全对，冲 UR 鎏金博物馆典藏框！</small>
          </div>
          <div class="sg-tools">
            <button type="button" id="sg-sfx-btn" class="sg-btn is-on">🎹 音效开</button>
            <button type="button" id="sg-pins-btn" class="sg-btn">👁️ 隐藏印记</button>
            <button type="button" id="sg-save-btn" class="sg-btn">📥 装裱下载</button>
            <button type="button" id="sg-reset-btn" class="sg-btn">↺ 重开冲 UR</button>
          </div>
        </div>
        <div id="sg-tiers" class="sg-tiers"></div>
      </div>

      <div class="sg-folio">
        <div class="sg-hud">
          <div class="sg-progress">
            <span>已补完</span>
            <strong id="sg-lit-lbl">0 / 7</strong>
            <span>一次猜中金冠</span>
            <span id="sg-crowns" class="sg-crowns" aria-label="7 枚秘境印记状态"></span>
          </div>
          <div class="sg-hud-hint" id="sg-hud-hint">🎯 每区最多答 2 次：<b>一次答对触发 SSR 鎏金全彩</b> · 2 次全错罚涂哑光蜡笔</div>
        </div>

        <!-- Dry Matte Crayon Penalty Palette Bar (Docked cleanly right above canvas) -->
        <div id="sg-matte-bar" class="sg-matte-bar" hidden>
          <div class="sg-matte-head">
            <span class="sg-matte-badge">🖍️ 哑光惩罚调色盘</span>
            <span id="sg-matte-target" class="sg-matte-target"></span>
            <span class="sg-matte-sub">零水彩 · 零金光 · 干涩手涂</span>
          </div>
          <div class="sg-matte-controls">
            <div id="sg-matte-swatches" class="sg-matte-swatches"></div>
            <span id="sg-swatch-name" class="sg-swatch-name">${MATTE_PALETTE[0].name}</span>
            <div id="sg-size-group" class="sg-size-group" aria-label="蜡笔粗细"></div>
            <div class="sg-matte-prog">
              <span id="sg-matte-pct">0%</span>
              <span class="sg-matte-track"><i id="sg-matte-fill" class="sg-matte-fill" style="width:0%"></i></span>
            </div>
            <button type="button" id="sg-matte-close" class="sg-matte-close" title="暂收调色盘，稍后再涂">暂收</button>
          </div>
        </div>

        <div class="sg-stage-wrap" id="sg-stage-wrap">
          <canvas id="sg-canvas" class="sg-canvas"></canvas>
          <div id="sg-pins" class="sg-pins"></div>

          <!-- Clear 3-Step Opening Veil -->
          <div id="sg-intro" class="sg-intro">
            <div class="sg-intro-tag">SECRET GARDEN × GRIS · 鎏金水彩与哑光罚涂互动卷轴</div>
            <h2>阿蓝的秘密花园</h2>
            <div class="sg-intro-rules">
              <div class="sg-rule-box"><strong>① 一次猜中 · 鎏金全彩</strong>点 7 枚金印猜阿蓝故事，一次答对触发<b>鎏金圣光全彩 + 金冠</b>！</div>
              <div class="sg-rule-box"><strong>② 最多重答 1 次 · 再错罚涂</strong>答错 1 次仅剩最后机会；<b>2 次全错锁题没收水彩</b>，须用<b>哑光蜡笔</b>手涂！</div>
              <div class="sg-rule-box"><strong>③ 真迹对比 · 装裱收藏</strong>通关导出装裱画会<b>忠实保留你的哑光补丁</b>，7/7 全对冲 <b>UR 鎏金框</b>！</div>
            </div>
            <button type="button" id="sg-enter-btn" class="sg-go-btn">🖌️ 展开黑白画卷 · 开始挑战</button>
          </div>

          <!-- Whisper Story / Feedback Card -->
          <div id="sg-whisper" class="sg-whisper" hidden>
            <div class="sg-w-kicker"><span id="sg-w-kicker-txt">✦ 秘境封印</span><button type="button" class="sg-w-close" id="sg-w-close" aria-label="关闭">✕</button></div>
            <h3 id="sg-w-title"></h3>
            <div id="sg-w-extra"></div>
            <p class="sg-w-q" id="sg-w-q"></p>
            <div class="sg-w-opts" id="sg-w-opts"></div>
          </div>

          <!-- Poetic Story Footnote -->
          <div id="sg-toast" class="sg-toast" hidden></div>

          <!-- Finale 4-Tier Framed Art Print Card -->
          <div id="sg-finale" class="sg-whisper sg-finale" hidden>
            <div id="sg-fin-badge" class="sg-fin-badge">👑 UR 灵魂画师</div>
            <h3 id="sg-fin-title">整幅《阿蓝的秘密花园》全卷补完！</h3>
            <p class="sg-w-q" id="sg-fin-poem" style="margin-bottom:8px"></p>
            <img id="sg-fin-img" class="sg-finale-preview" src="" alt="阿蓝的秘密花园限定装裱画作" />
            <div class="sg-finale-acts">
              <a id="sg-fin-dl" class="sg-go-btn" href="#" download="alan-secret-garden.png" style="text-decoration:none">📥 下载限定装裱 PNG</a>
              <button type="button" id="sg-fin-admire" class="sg-btn" style="padding:9px 16px">👁️ 留在画卷中静赏</button>
              <button type="button" id="sg-fin-retry" class="sg-btn" style="padding:9px 16px">↺ 再冲 7/7 鎏金框</button>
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

  const MW = 1280, MH = 720;

  // Offscreen watercolor reveal mask
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = MW; maskCanvas.height = MH;
  const mctx = maskCanvas.getContext('2d');

  // Offscreen composited watercolor layer (colorImg masked by maskCanvas minus penalized zones)
  const compCanvas = document.createElement('canvas');
  compCanvas.width = MW; compCanvas.height = MH;
  const cctx = compCanvas.getContext('2d');

  // Independent offscreen dry matte crayon layer (ZERO watercolor, ZERO gold!)
  const matteCanvas = document.createElement('canvas');
  matteCanvas.width = MW; matteCanvas.height = MH;
  const matteCtx = matteCanvas.getContext('2d');

  const inkImg = new Image();
  const colorImg = new Image();
  let imgsReady = 0;
  let compDirty = true;
  let hasMatteStrokes = false;
  const onImgLoad = () => { imgsReady++; compDirty = true; if (imgsReady >= 2) renderFrame(0.016); };
  inkImg.onload = onImgLoad; colorImg.onload = onImgLoad;
  inkImg.src = INK_SRC; colorImg.src = COLOR_SRC;

  let W = 960, H = 540, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null, lastTs = 0, time = 0;
  let pinsHidden = false;
  let pointerDown = false;
  let lastBrushPt = null; // In MW x MH space
  let brushNoteCd = 0;
  let chalkSfxCd = 0;
  let finaleShown = false;

  // Per-vignette state: 'locked' | 'retry' | 'penalized' | 'perfect' | 'rescued' | 'matte_done'
  const states = new Map(VIGNETTES.map(v => [v.id, 'locked']));
  const wrongCounts = new Map(VIGNETTES.map(v => [v.id, 0]));
  const eliminatedOpts = new Map(VIGNETTES.map(v => [v.id, new Set()]));
  const shuffledOrders = new Map();

  function initShuffledOrders() {
    shuffledOrders.clear();
    VIGNETTES.forEach(v => {
      const order = v.opts.map((_, idx) => idx).sort(() => Math.random() - 0.5);
      shuffledOrders.set(v.id, order);
    });
  }
  initShuffledOrders();

  // Matte penalty coloring state & real spatial coverage grid per vignette
  let activeMatteColor = MATTE_PALETTE[0];
  let activeMatteSize = MATTE_SIZES[1];
  let penaltyTargetId = null; // Currently active penalized/matte_done zone being colored
  const matteCoverageGrids = new Map();
  const matteProgressMap = new Map(VIGNETTES.map(v => [v.id, 0]));

  function buildCoverageGrid(v) {
    const cx = v.nx * MW, cy = v.ny * MH;
    const rx = v.rx * 0.86, ry = v.ry * 0.86;
    const cells = [];
    const step = 36;
    for (let y = cy - ry; y <= cy + ry; y += step) {
      for (let x = cx - rx; x <= cx + rx; x += step) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 0.96) {
          cells.push({ x, y, hit: 0 });
        }
      }
    }
    return cells;
  }
  function resetCoverageGrids() {
    matteCoverageGrids.clear();
    VIGNETTES.forEach(v => {
      matteCoverageGrids.set(v.id, buildCoverageGrid(v));
      matteProgressMap.set(v.id, 0);
    });
  }
  resetCoverageGrids();

  // Active SSR golden radiance effects
  let activeBlooms = [];
  let sunbursts = [];   // Rotating golden god-rays!
  let goldWaves = [];   // Double/Triple high-luminance champagne + pure-white shockwaves!
  let goldFlash = null; // Screen-wide warm champagne golden flash { x, y, alpha, maxAlpha, decay }
  let grandSweepX = -1;
  let sparkles = [];    // 4-point star flares + spinning gold-leaf flakes + themed petals

  function countBy(predicate) {
    return VIGNETTES.filter(v => predicate(states.get(v.id))).length;
  }
  function resolvedCount() {
    return countBy(s => s === 'perfect' || s === 'rescued' || s === 'matte_done');
  }
  function perfectCount() { return countBy(s => s === 'perfect'); }
  function matteDoneCount() { return countBy(s => s === 'matte_done'); }
  function isMatteZoneState(st) { return st === 'penalized' || st === 'matte_done'; }
  function currentTier(perf) { return TIERS.find(t => perf >= t.minPerfect) || TIERS[TIERS.length - 1]; }

  function renderMattePaletteControls() {
    const swEl = document.getElementById('sg-matte-swatches');
    swEl.innerHTML = MATTE_PALETTE.map(c => `
      <button type="button" class="sg-swatch ${activeMatteColor.id === c.id ? 'is-active' : ''}"
        data-cid="${c.id}" title="${c.name} (${c.hex})" aria-label="${c.name}"
        style="background-color:${c.hex}"></button>
    `).join('');
    swEl.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        activeMatteColor = MATTE_PALETTE.find(c => c.id === b.dataset.cid) || MATTE_PALETTE[0];
        document.getElementById('sg-swatch-name').textContent = activeMatteColor.name;
        renderMattePaletteControls();
      };
    });

    const szEl = document.getElementById('sg-size-group');
    szEl.innerHTML = MATTE_SIZES.map(s => `
      <button type="button" class="sg-size-btn ${activeMatteSize.id === s.id ? 'is-active' : ''}" data-sid="${s.id}">${s.label}</button>
    `).join('');
    szEl.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        activeMatteSize = MATTE_SIZES.find(s => s.id === b.dataset.sid) || MATTE_SIZES[1];
        renderMattePaletteControls();
      };
    });
  }
  renderMattePaletteControls();

  function updateMatteBarUI() {
    const bar = document.getElementById('sg-matte-bar');
    if (!penaltyTargetId) {
      bar.hidden = true;
      wrap.classList.remove('is-matte-stage');
      return;
    }
    const v = VIGNETTES.find(x => x.id === penaltyTargetId);
    if (!v) { bar.hidden = true; return; }
    const st = states.get(v.id);
    const pct = Math.min(100, Math.round(matteProgressMap.get(v.id) || 0));
    bar.hidden = false;
    wrap.classList.add('is-matte-stage');
    document.getElementById('sg-matte-target').textContent = st === 'matte_done'
      ? `补涂「${v.title}」`
      : `请涂满「${v.title}」`;
    document.getElementById('sg-matte-pct').textContent = `${pct}%`;
    document.getElementById('sg-matte-fill').style.width = `${pct}%`;
  }

  function enterMattePenalty(vid) {
    penaltyTargetId = vid;
    document.getElementById('sg-whisper').hidden = true;
    updateMatteBarUI();
    renderUI();
    const v = VIGNETTES.find(x => x.id === vid);
    if (v && states.get(vid) === 'penalized') {
      showToast(`🖍️ 哑光惩罚启动：选好 6 色干粉蜡笔，在虚线框内把「${v.title}」涂满 100%！`, true);
    }
  }

  function renderTiers() {
    const rec = loadRec();
    const best = rec.bestPerfect ?? -1;
    const bestId = rec.completed ? currentTier(best).id : null;
    document.getElementById('sg-my-stats').textContent = rec.completed
      ? `已通关 ${rec.completed} 次 · 最高一次猜中 ${rec.bestPerfect}/7（${currentTier(rec.bestPerfect).tag}）`
      : '猜中 7 处故事一次全对，解锁 UR 鎏金博物馆典藏框 + 隐藏咖啡暗号！';
    document.getElementById('sg-tiers').innerHTML = TIERS.map(t => `
      <div class="sg-tier ${t.cls} ${bestId === t.id ? 'is-me' : ''}">
        <div class="sg-tier-top"><span class="sg-tier-tag">${t.tag}</span>${bestId === t.id ? '<span class="sg-me-pin">✦ 你的最高档</span>' : ''}</div>
        <strong>${t.title}</strong>
        <small>${t.sub}</small>
      </div>
    `).join('');
  }

  function renderUI() {
    const pinsEl = document.getElementById('sg-pins');
    pinsEl.classList.toggle('is-matte-painting', Boolean(penaltyTargetId));
    pinsEl.innerHTML = VIGNETTES.map(v => {
      const st = states.get(v.id);
      const cls = [
        st === 'perfect' ? 'is-perfect' : '',
        st === 'rescued' ? 'is-rescued' : '',
        st === 'retry' ? 'is-retry' : '',
        st === 'penalized' ? 'is-penalized' : '',
        st === 'matte_done' ? 'is-matte-done' : '',
        penaltyTargetId === v.id ? 'is-active-target' : '',
      ].filter(Boolean).join(' ');
      const orb = st === 'perfect' ? '👑'
        : st === 'rescued' ? '✨'
        : st === 'retry' ? '💧'
        : st === 'penalized' ? '🖍️'
        : st === 'matte_done' ? '🖍️'
        : v.icon;
      const lbl = st === 'perfect' ? `👑 鎏金全彩 · ${v.title}`
        : st === 'rescued' ? `✨ 柔和水彩 · ${v.title}`
        : st === 'retry' ? `⚠️ 剩 1 次机会 · ${v.title}`
        : st === 'penalized' ? `🖍️ 罚涂哑光蜡笔 · ${v.title}`
        : st === 'matte_done' ? `🖍️ 哑光罚涂补丁 · ${v.title}`
        : v.title;
      return `<button type="button" class="sg-pin ${cls}" data-vid="${v.id}" style="left:${v.nx * 100}%;top:${v.ny * 100}%" aria-label="${v.title}">
        <span class="sg-pin-orb">${orb}</span>
        <span class="sg-pin-lbl">${lbl}</span>
      </button>`;
    }).join('');
    pinsEl.querySelectorAll('button').forEach(b => {
      b.onclick = e => { e.stopPropagation(); openVignette(b.dataset.vid); };
    });

    const legEl = document.getElementById('sg-legend');
    legEl.innerHTML = VIGNETTES.map(v => {
      const st = states.get(v.id);
      const cls = st === 'perfect' ? 'is-perfect'
        : st === 'rescued' ? 'is-rescued'
        : st === 'retry' ? 'is-retry'
        : st === 'penalized' ? 'is-penalized'
        : st === 'matte_done' ? 'is-matte-done'
        : '';
      const mark = st === 'perfect' ? '👑'
        : st === 'rescued' ? '✨'
        : st === 'retry' ? '💧'
        : st === 'penalized' ? '🖍️!'
        : st === 'matte_done' ? '🖍️'
        : '';
      return `<button type="button" class="sg-chip ${cls}" data-vid="${v.id}">
        <span>${v.icon}</span><span>${v.title}</span>${mark ? `<em>${mark}</em>` : ''}
      </button>`;
    }).join('');
    legEl.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        document.getElementById('sg-intro').hidden = true;
        openVignette(b.dataset.vid);
      };
    });

    const res = resolvedCount();
    const perf = perfectCount();
    const mattes = matteDoneCount();
    document.getElementById('sg-lit-lbl').textContent = `${res} / ${VIGNETTES.length}`;
    document.getElementById('sg-crowns').innerHTML = VIGNETTES.map(v => {
      const st = states.get(v.id);
      if (st === 'perfect') return `<span class="sg-crown-dot is-perfect" title="${v.title}：一次猜中 · SSR 鎏金全彩">👑</span>`;
      if (st === 'rescued') return `<span class="sg-crown-dot is-rescued" title="${v.title}：重答成功 · 柔和水彩">✨</span>`;
      if (st === 'retry') return `<span class="sg-crown-dot is-retry" title="${v.title}：猜错 1 次 · 剩最后 1 次机会">💧</span>`;
      if (st === 'penalized') return `<span class="sg-crown-dot is-penalized" title="${v.title}：2 次全错 · 等待哑光手涂">🖍️</span>`;
      if (st === 'matte_done') return `<span class="sg-crown-dot is-matte-done" title="${v.title}：哑光蜡笔罚涂补丁">🖍️</span>`;
      return `<span class="sg-crown-dot is-empty" title="${v.title}：未开启">👑</span>`;
    }).join('');

    const hintEl = document.getElementById('sg-hud-hint');
    hintEl.classList.toggle('is-matte-mode', Boolean(penaltyTargetId));
    if (penaltyTargetId) {
      const rv = VIGNETTES.find(x => x.id === penaltyTargetId);
      hintEl.innerHTML = `🖍️ 哑光罚涂中：在虚线区拖动涂抹<b>「${rv.title}」</b>（零水彩、零金光）`;
    } else if (res >= VIGNETTES.length) {
      hintEl.innerHTML = mattes > 0
        ? `✨ 全卷补完（金冠 <b>${perf}/7</b> · 含 <b>${mattes}</b> 处哑光罚涂补丁 · ${currentTier(perf).tag}）`
        : `👑 完美全卷苏醒（金冠 <b>${perf}/7</b> · ${currentTier(perf).tag}），全图鎏金赏画中！`;
    } else {
      hintEl.innerHTML = `🎯 金冠 <b>${perf}/7</b>：每区仅 2 次机会，<b>答对鎏金全彩</b> · 2 次全错罚涂哑光蜡笔`;
    }

    canvas.classList.toggle('is-painting', Boolean(penaltyTargetId || res >= VIGNETTES.length));
  }

  // ===== Watercolor Mask & Organic Matte Cutout Compositor =====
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
    compDirty = true;
  }

  // Guarantees ZERO original watercolor ever leaks into penalized or matte_done zones!
  function rebuildWatercolorComp() {
    if (imgsReady < 2) return;
    cctx.clearRect(0, 0, MW, MH);
    cctx.globalCompositeOperation = 'source-over';
    cctx.drawImage(maskCanvas, 0, 0);

    // Punch soft organic cutouts wherever a zone is penalized or matte_done
    VIGNETTES.forEach(v => {
      if (isMatteZoneState(states.get(v.id))) {
        const cx = v.nx * MW, cy = v.ny * MH;
        cctx.save();
        cctx.globalCompositeOperation = 'destination-out';
        cctx.translate(cx, cy);
        cctx.scale(v.rx * 1.08, v.ry * 1.08);
        const g = cctx.createRadialGradient(0, 0, 0.72, 0, 0, 1.04);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(0.76, 'rgba(0,0,0,0.96)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        cctx.fillStyle = g;
        cctx.beginPath();
        cctx.arc(0, 0, 1.04, 0, Math.PI * 2);
        cctx.fill();
        cctx.restore();
      }
    });

    cctx.globalCompositeOperation = 'source-in';
    cctx.drawImage(colorImg, 0, 0, MW, MH);
    cctx.globalCompositeOperation = 'source-over';
    compDirty = false;
  }

  // ===== Dry, Powdery, Fibrous Matte Crayon / Chalk Renderer (ZERO Sheen, ZERO Watercolor) =====
  function stampMatteCrayonSegment(x0, y0, x1, y1, hexColor, radius, v) {
    const cx = v.nx * MW, cy = v.ny * MH;
    const dx = x1 - x0, dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const step = Math.max(4, radius * 0.24);
    const steps = Math.max(1, Math.ceil(dist / step));
    const ang = dist > 1 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const perpX = -sinA, perpY = cosA;
    const base = hexToRgb(hexColor);

    matteCtx.save();
    // Clip strokes organically to the penalized zone ellipse so adjacent golden watercolors remain pristine
    matteCtx.beginPath();
    matteCtx.ellipse(cx, cy, v.rx * 1.01, v.ry * 1.01, 0, 0, Math.PI * 2);
    matteCtx.clip();

    for (let s = 0; s <= steps; s++) {
      const t = steps === 0 ? 0 : s / steps;
      const px = x0 + dx * t;
      const py = y0 + dy * t;

      // 1. Irregular flat chalk under-smudge (deliberately uneven polygon, never smooth airbrush)
      const jitterR = radius * (0.72 + Math.random() * 0.22);
      const dv0 = Math.round((Math.random() - 0.5) * 14);
      matteCtx.fillStyle = `rgba(${Math.max(0, Math.min(255, base.r + dv0))},${Math.max(0, Math.min(255, base.g + dv0))},${Math.max(0, Math.min(255, base.b + dv0))},0.13)`;
      matteCtx.beginPath();
      for (let k = 0; k < 7; k++) {
        const ka = (k / 7) * Math.PI * 2 + Math.random() * 0.4;
        const kr = jitterR * (0.65 + Math.random() * 0.42);
        const kx = px + Math.cos(ka) * kr;
        const ky = py + Math.sin(ka) * kr;
        if (k === 0) matteCtx.moveTo(kx, ky);
        else matteCtx.lineTo(kx, ky);
      }
      matteCtx.closePath();
      matteCtx.fill();

      // 2. Dry fibrous crayon bristles parallel to drag direction (visible paper-tooth skipping!)
      const fibers = Math.round(7 + radius * 0.14);
      for (let f = 0; f < fibers; f++) {
        const offset = (Math.random() * 2 - 1) * radius * 0.92;
        const along = (Math.random() - 0.5) * radius * 0.55;
        const flen = radius * (0.38 + Math.random() * 0.62);
        const fx = px + perpX * offset + cosA * along;
        const fy = py + perpY * offset + sinA * along;
        const dv = Math.round((Math.random() - 0.5) * 26);
        const rr = Math.max(0, Math.min(255, base.r + dv));
        const gg = Math.max(0, Math.min(255, base.g + dv));
        const bb = Math.max(0, Math.min(255, base.b + dv));
        matteCtx.strokeStyle = `rgba(${rr},${gg},${bb},${0.16 + Math.random() * 0.24})`;
        matteCtx.lineWidth = 1.2 + Math.random() * 2.4;
        matteCtx.lineCap = 'butt';
        matteCtx.beginPath();
        matteCtx.moveTo(fx - cosA * flen * 0.5, fy - sinA * flen * 0.5);
        matteCtx.lineTo(fx + cosA * flen * 0.5, fy + sinA * flen * 0.5);
        matteCtx.stroke();
      }

      // 3. Powdery dry chalk stipple grain & paper-tooth micro-crumbs
      const grains = Math.round(18 + radius * 0.45);
      for (let i = 0; i < grains; i++) {
        const gr = Math.sqrt(Math.random()) * radius * 1.12;
        const ga = Math.random() * Math.PI * 2;
        // Skip outer edge grains probabilistically for authentic rough dry-crayon border
        if (gr > radius * 0.78 && Math.random() < 0.48) continue;
        const gx = px + Math.cos(ga) * gr;
        const gy = py + Math.sin(ga) * gr;
        const dv = Math.round((Math.random() - 0.5) * 34);
        const rr = Math.max(0, Math.min(255, base.r + dv));
        const gg = Math.max(0, Math.min(255, base.g + dv));
        const bb = Math.max(0, Math.min(255, base.b + dv));
        const gs = 1.1 + Math.random() * 2.8;
        matteCtx.fillStyle = `rgba(${rr},${gg},${bb},${0.22 + Math.random() * 0.34})`;
        matteCtx.fillRect(gx, gy, gs, gs * (0.7 + Math.random() * 0.7));
      }
    }

    matteCtx.restore();
    hasMatteStrokes = true;
  }

  function recordMatteCoverageSegment(x0, y0, x1, y1, radius, v) {
    const cells = matteCoverageGrids.get(v.id);
    if (!cells || !cells.length) return 100;
    const dx = x1 - x0, dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / Math.max(10, radius * 0.55)));
    const hitR = radius * 1.3;
    for (let s = 0; s <= steps; s++) {
      const t = steps === 0 ? 0 : s / steps;
      const sx = x0 + dx * t;
      const sy = y0 + dy * t;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if (c.hit >= 1) continue;
        const d = Math.hypot(sx - c.x, sy - c.y);
        if (d <= hitR) {
          c.hit = Math.min(1, c.hit + (d <= radius * 0.78 ? 0.65 : 0.4));
        }
      }
    }
    let paintedWeight = 0;
    for (let i = 0; i < cells.length; i++) paintedWeight += cells[i].hit;
    const pct = Math.min(100, (paintedWeight / (cells.length * 0.66)) * 100);
    const prev = matteProgressMap.get(v.id) || 0;
    const next = Math.max(prev, pct);
    matteProgressMap.set(v.id, next);
    return next;
  }

  // ===== 300% SSR Golden Radiance Burst System =====
  function triggerGoldenBloom(v, isPerfect = true, isFull = false) {
    const cx = v.nx * MW, cy = v.ny * MH;
    const maxR = (isFull ? 1.15 : v.rad) * MW;
    activeBlooms.push({ cx, cy, r: 16, maxR, phase: Math.random() * Math.PI * 2, done: false });

    const sx = v.nx * W, sy = v.ny * H;

    // 1. Radiant Warm Champagne-Gold Screen Flash
    goldFlash = {
      x: sx, y: sy,
      alpha: isFull ? 0.58 : (isPerfect ? 0.50 : 0.24),
      maxAlpha: isFull ? 0.58 : (isPerfect ? 0.50 : 0.24),
      decay: isPerfect ? 0.68 : 0.85,
    };

    // 2. Rotating Golden Sunburst God-Rays
    sunbursts.push({
      x: sx, y: sy,
      maxLen: isFull ? Math.max(W, H) * 0.88 : Math.max(W, H) * (isPerfect ? 0.56 : 0.34),
      rays: isFull ? 24 : (isPerfect ? 20 : 12),
      rot: Math.random() * Math.PI,
      rotSpeed: isPerfect ? 0.26 : 0.16,
      life: isFull ? 2.5 : (isPerfect ? 2.15 : 1.35),
      maxLife: isFull ? 2.5 : (isPerfect ? 2.15 : 1.35),
      isPerfect: isPerfect || isFull,
    });

    // 3. Double/Triple High-Luminance Champagne-Gold + Pure-White Shockwave Rings
    const baseMaxR = isFull ? W * 0.92 : Math.max(W, H) * (isPerfect ? 0.44 : 0.28);
    goldWaves.push({
      x: sx, y: sy, r: 8, maxR: baseMaxR,
      color: '#fffef2', halo: '#ffd452', width: isPerfect ? 7.5 : 4.5,
      delay: 0, life: 1.15, maxLife: 1.15, speed: 4.4,
    });
    goldWaves.push({
      x: sx, y: sy, r: 6, maxR: baseMaxR * 0.86,
      color: '#f8cc4e', halo: '#e89b1c', width: isPerfect ? 5.5 : 3.2,
      delay: 0.11, life: 1.25, maxLife: 1.25, speed: 3.4,
    });
    if (isPerfect || isFull) {
      goldWaves.push({
        x: sx, y: sy, r: 10, maxR: baseMaxR * 1.14,
        color: '#ffe89c', halo: '#f5bc38', width: 3.2,
        delay: 0.24, life: 1.35, maxLife: 1.35, speed: 2.8, dashed: true,
      });
    }

    // 4. 70+ Sparkling 4-Point Star Flares + Spinning Metallic Gold-Leaf Flakes!
    const count = isFull ? 120 : (isPerfect ? 86 : 46);
    const goldPalette = ['#fffbe0', '#ffe47a', '#f7c542', '#eab026', '#fff2b2'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const tierSp = i % 3 === 0 ? (95 + Math.random() * 145) : (26 + Math.random() * (isPerfect ? 96 : 56));
      const roll = Math.random();
      let kind = 'star4';
      if (roll < 0.46) kind = 'star4';
      else if (roll < 0.82) kind = 'goldleaf';
      else kind = v.particle;

      sparkles.push({
        x: sx + (Math.random() - 0.5) * 14,
        y: sy + (Math.random() - 0.5) * 14,
        vx: Math.cos(a) * tierSp,
        vy: Math.sin(a) * tierSp - (kind === 'goldleaf' ? 32 : 20),
        drag: kind === 'goldleaf' ? 0.94 : 0.96,
        gravity: kind === 'goldleaf' ? 36 : (kind === 'maple' || kind === 'petal' ? 18 : -4),
        r: kind === 'star4'
          ? (3.8 + Math.random() * (isPerfect ? 7.8 : 4.8))
          : (2.6 + Math.random() * (isPerfect ? 4.8 : 3.0)),
        color: kind === 'star4' || kind === 'goldleaf'
          ? goldPalette[i % goldPalette.length]
          : v.color,
        kind,
        life: 1.7 + Math.random() * (isPerfect ? 2.4 : 1.5),
        maxLife: 4.1,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4.2,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 3.5 + Math.random() * 5.0,
      });
    }
  }

  function showToast(text, isMatte = false) {
    const el = document.getElementById('sg-toast');
    el.textContent = text;
    el.classList.toggle('is-matte-toast', isMatte);
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, 5200);
  }

  function checkAndTriggerFinale() {
    if (resolvedCount() >= VIGNETTES.length && !finaleShown) {
      finaleShown = true;
      const perf = perfectCount();
      saveRec(perf);
      renderTiers();
      setTimeout(triggerGrandFinale, 1300);
    }
  }

  function finishRightVignette(v, isFirstTry) {
    states.set(v.id, isFirstTry ? 'perfect' : 'rescued');
    compDirty = true;
    playGoldBloomChord(v.motif, isFirstTry);
    triggerGoldenBloom(v, isFirstTry, false);
    wrap.classList.remove('is-gold-glow', 'is-soft-glow');
    void wrap.offsetWidth;
    wrap.classList.add(isFirstTry ? 'is-gold-glow' : 'is-soft-glow');
    setTimeout(() => wrap.classList.remove('is-gold-glow', 'is-soft-glow'), isFirstTry ? 1350 : 850);
    renderUI();
    showToast(isFirstTry
      ? `👑 一次猜中！SSR 鎏金圣光全彩绽放 · 摘得「${v.title}」金冠与私藏批注！`
      : `✨ 最后一次机会重答成功！「${v.title}」柔和水彩已唤醒！`);
    checkAndTriggerFinale();
  }

  function finishMattePenaltyVignette(v) {
    states.set(v.id, 'matte_done');
    compDirty = true;
    penaltyTargetId = null;
    playMatteComplete();
    updateMatteBarUI();
    renderUI();
    showToast(`🖍️ 「${v.title}」干涩哑光罚涂勉强过关！零水彩零金光，已永久留在你的画里哈哈～`, true);
    checkAndTriggerFinale();
  }

  function openVignette(vid) {
    const v = VIGNETTES.find(x => x.id === vid);
    if (!v) return;
    const card = document.getElementById('sg-whisper');
    const extraEl = document.getElementById('sg-w-extra');
    const qEl = document.getElementById('sg-w-q');
    const box = document.getElementById('sg-w-opts');
    const st = states.get(v.id);

    // Pause active matte palette if switching to inspect another zone
    if (penaltyTargetId && penaltyTargetId !== v.id) {
      penaltyTargetId = null;
      updateMatteBarUI();
      renderUI();
    }

    card.classList.remove('is-right', 'is-wrong', 'is-penalized');
    extraEl.innerHTML = '';
    document.getElementById('sg-w-title').textContent = `${v.icon} ${v.title}`;

    // 1. Already answered RIGHT ('perfect' or 'rescued')
    if (st === 'perfect' || st === 'rescued') {
      card.classList.add('is-right');
      document.getElementById('sg-w-kicker-txt').textContent = st === 'perfect'
        ? '👑 一次猜中 · SSR 鎏金全彩与私藏幕后批注'
        : '✨ 重答成功 · 柔和水彩与秘境手记';
      extraEl.innerHTML = `<div class="sg-secret-note"><strong>${st === 'perfect' ? '✦ 阿蓝私藏幕后批注' : '✧ 记忆手记'}</strong>${v.secret}</div>`;
      qEl.textContent = st === 'perfect'
        ? '你一次就猜中了这段故事！这一角已被永久点亮为通透原画水彩，并常驻鎏金星芒。'
        : '你在最后一次机会中救回了柔和水彩；若想冲 7/7 UR 鎏金典藏框，可随时重开挑战零失误。';
      box.innerHTML = `<button type="button" class="sg-opt ${st === 'perfect' ? 'is-gold-btn' : 'is-primary'}" id="sg-rebloom">✨ 再放一次鎏金圣光，继续赏画</button>`;
      card.hidden = false;
      document.getElementById('sg-rebloom').onclick = () => {
        card.hidden = true;
        playGoldBloomChord(v.motif, st === 'perfect');
        triggerGoldenBloom(v, st === 'perfect', false);
      };
      return;
    }

      // 2. Permanently locked after 2 wrong tries ('penalized') -> NO RE-ANSWER! Jump straight into matte penalty!
    if (st === 'penalized') {
      enterMattePenalty(v.id);
      return;
    }

    // 3. Completed matte crayon penalty ('matte_done') -> Permanent matte patch, zero watercolor/gold!
    if (st === 'matte_done') {
      card.classList.add('is-penalized');
      document.getElementById('sg-w-kicker-txt').textContent = '🖍️ 哑光蜡笔罚涂补丁 · 原画水彩已永久没收';
      extraEl.innerHTML = `<div class="sg-matte-roast"><strong>阿蓝补刀：</strong>哈哈这片是你亲手拿干粉蜡笔涂完的「限定哑光补丁」，和旁边答对区的鎏金水彩是不是反差拉满？<br><span style="opacity:.82">（小剧透：${v.secret}）</span></div>`;
      qEl.textContent = '本题已永久锁死，无法再刷出原画水彩或金光；不过你还可以换不同哑光颜色再给这块补丁添几笔！';
      box.innerHTML = `
        <button type="button" class="sg-opt is-matte-btn" id="sg-touchup-matte">🖍️ 换支哑光蜡笔再给这块补涂几笔</button>
        <button type="button" class="sg-opt" id="sg-close-matte-card">收起卡片，继续探索花园</button>
      `;
      card.hidden = false;
      document.getElementById('sg-touchup-matte').onclick = () => enterMattePenalty(v.id);
      document.getElementById('sg-close-matte-card').onclick = () => { card.hidden = true; };
      return;
    }

    // 4. Active Question Mode: 'locked' (Try #1 of 2) OR 'retry' (Final Try #2 of 2)
    const isRetry = st === 'retry';
    const elimSet = eliminatedOpts.get(v.id);
    const order = shuffledOrders.get(v.id) || [0, 1, 2];

    document.getElementById('sg-w-kicker-txt').textContent = isRetry
      ? '⚠️ 最后 1 次重答机会 · 再错将永久锁题罚涂！'
      : '✦ 秘境封印（最多答 2 次）· 一次答对触发 SSR 鎏金全彩';
    if (isRetry) {
      extraEl.innerHTML = `<div class="sg-retry-banner">⚠️ 只剩最后 1 次重答机会！刚才选错的项已置灰划掉——答对可唤醒柔和水彩，再答错将彻底没收水彩并强制进入「哑光蜡笔手涂惩罚」！</div>`;
    }
    qEl.textContent = v.q;

    box.innerHTML = order.map(origIdx => {
      const o = v.opts[origIdx];
      const isElim = elimSet.has(origIdx);
      return `<button type="button" class="sg-opt ${isElim ? 'is-eliminated' : ''}" data-oidx="${origIdx}" ${isElim ? 'disabled' : ''}>${o.t}${isElim ? '<span class="sg-opt-elim-tag">❌ 上次已排错</span>' : ''}</button>`;
    }).join('');
    card.hidden = false;

    box.querySelectorAll('button:not(:disabled)').forEach(btn => {
      const origIdx = Number(btn.dataset.oidx);
      const picked = v.opts[origIdx];
      btn.onclick = () => {
        if (picked.ok) {
          const isFirstTry = wrongCounts.get(v.id) === 0;
          card.classList.add('is-right');
          document.getElementById('sg-w-kicker-txt').textContent = isFirstTry
            ? '👑 一次猜中！SSR 鎏金全彩绽放 · 摘得本格金冠'
            : '✨ 最后一次机会答对了！冷墨退散 · 柔和水彩唤醒';
          extraEl.innerHTML = `<div class="sg-secret-note"><strong>${isFirstTry ? '✦ 解锁阿蓝私藏幕后批注' : '✧ 记忆还原'}</strong>${v.secret}</div>`;
          qEl.textContent = '';
          box.innerHTML = `<button type="button" class="sg-opt ${isFirstTry ? 'is-gold-btn' : 'is-primary'}" id="sg-bloom-now">${isFirstTry ? '✨ 收下金冠批注 · 欣赏鎏金圣光！' : '🎨 收下手记 · 继续探索花园'}</button>`;
          finishRightVignette(v, isFirstTry);
          document.getElementById('sg-bloom-now').onclick = () => { card.hidden = true; };
          return;
        }

        // WRONG ANSWER HANDLING (Strictly 2-Chance System!)
        const nextWrong = (wrongCounts.get(v.id) || 0) + 1;
        wrongCounts.set(v.id, nextWrong);
        elimSet.add(origIdx);

        if (nextWrong === 1) {
          // 1st Wrong -> Cold ink + screen shake + ONLY 1 final retry chance allowed!
          states.set(v.id, 'retry');
          playWrongInk();
          wrap.classList.remove('is-shake', 'is-shake-hard');
          void wrap.offsetWidth;
          wrap.classList.add('is-shake');
          renderUI();

          card.classList.add('is-wrong');
          document.getElementById('sg-w-kicker-txt').textContent = '❌ 猜错了！仅剩最后 1 次重答机会';
          extraEl.innerHTML = `
            <div class="sg-wrong-warn">❌ 猜错了！只剩最后 1 次重答机会（已失去本区完美金冠，但重答成功仍可唤醒柔和水彩）</div>
            <div class="sg-wrong-roast"><strong>阿蓝吐槽：</strong>${picked.roast}</div>
          `;
          qEl.textContent = '如果最后 1 次机会依然答错，本区原画水彩将被永久没收，必须拿干涩哑光蜡笔亲手涂满才能过关！';
          box.innerHTML = `<button type="button" class="sg-opt is-primary" id="sg-retry-last">🔄 使用最后 1 次机会重答</button>`;
          document.getElementById('sg-retry-last').onclick = () => openVignette(v.id);
        } else {
          // 2nd Wrong -> PERMANENT LOCK! NO MORE RETRIES! FORCED MATTE CRAYON PENALTY!
          states.set(v.id, 'penalized');
          compDirty = true;
          penaltyTargetId = v.id;
          playPenaltyLock();
          wrap.classList.remove('is-shake', 'is-shake-hard');
          void wrap.offsetWidth;
          wrap.classList.add('is-shake-hard');
          updateMatteBarUI();
          renderUI();

          card.classList.remove('is-wrong');
          card.classList.add('is-penalized');
          document.getElementById('sg-w-kicker-txt').textContent = '🖍️ 2 次全错 · 永久锁题！进入哑光蜡笔惩罚模式';
          extraEl.innerHTML = `
            <div class="sg-matte-roast"><strong>阿蓝笑喷吐槽：</strong>${v.penaltyRoast}<br><span style="font-size:12px;opacity:.82">（${picked.roast}）</span></div>
          `;
          qEl.textContent = '题目已彻底关闭，不能再重答啦！画布上方已自动亮出「6 色干涩哑光蜡笔调色盘」——请把虚线区涂满 100%（零水彩、零金光，而且会原样保留进最终通关装裱画里）！';
          box.innerHTML = `<button type="button" class="sg-opt is-matte-btn" id="sg-start-matte">🖍️ 认罚！拿起干涩哑光蜡笔手动涂色</button>`;
          document.getElementById('sg-start-matte').onclick = () => enterMattePenalty(v.id);
        }
      };
    });
  }

  // ===== Helper: High-Contrast Razor-Sharp 4-Point SSR Star Flare (Pops vividly on bright watercolor paper!) =====
  function drawFourPointStar(c, x, y, r, rot, color, alpha, glowBlur = 12) {
    if (alpha <= 0.01 || r <= 0.5) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = Math.max(0, Math.min(1, alpha));

    const traceStar = (rad) => {
      const ry = rad * 1.32;
      const rx = rad * 0.96;
      const inner = rad * 0.22;
      c.beginPath();
      c.moveTo(0, -ry);
      c.quadraticCurveTo(inner * 0.5, -inner * 0.5, rx, 0);
      c.quadraticCurveTo(inner * 0.5, inner * 0.5, 0, ry);
      c.quadraticCurveTo(-inner * 0.5, inner * 0.5, -rx, 0);
      c.quadraticCurveTo(-inner * 0.5, -inner * 0.5, 0, -ry);
      c.closePath();
    };

    // Rich amber-gold gilded backing so stars pop cleanly even over white snow/clouds
    if (glowBlur > 0) {
      c.shadowColor = '#d98a0c';
      c.shadowBlur = glowBlur;
    }
    c.fillStyle = '#e8a216';
    traceStar(r * 1.12);
    c.fill();

    // Luminous champagne-gold star body
    c.shadowColor = '#ffd859';
    c.shadowBlur = glowBlur * 0.7;
    c.fillStyle = color;
    traceStar(r * 0.96);
    c.fill();

    // Incandescent pure white specular heart
    c.shadowBlur = 0;
    c.fillStyle = '#ffffff';
    traceStar(r * 0.46);
    c.fill();
    c.restore();
  }

  // ===== High-Res 4-Tier Framed Art Print PNG (Faithfully Preserves Matte Crayon Patches vs Golden Watercolor!) =====
  function buildMuseumPrintPng() {
    const perf = perfectCount();
    const mattes = matteDoneCount();
    const tier = currentTier(perf);
    const pc = document.createElement('canvas');
    pc.width = 1800; pc.height = 1160;
    const g = pc.getContext('2d');

    // Outer gallery frame distinct per tier
    g.fillStyle = tier.frameBg;
    g.fillRect(0, 0, 1800, 1160);
    g.fillStyle = tier.matBg;
    g.fillRect(36, 36, 1728, 1088);
    g.strokeStyle = tier.borderOuter; g.lineWidth = perf >= 7 ? 5 : 3;
    g.strokeRect(52, 52, 1696, 1056);
    g.strokeStyle = tier.borderInner; g.lineWidth = 1.5;
    g.strokeRect(64, 64, 1672, 1032);

    const ax = 100, ay = 86, aw = 1600, ah = 900;
    g.fillStyle = '#f7f3e9';
    g.fillRect(ax, ay, aw, ah);

    if (imgsReady >= 2) {
      // 1. Base monochrome pen lineart
      g.drawImage(inkImg, ax, ay, aw, ah);

      // 2. Faithfully render user's dry matte crayon penalty patches (dusty multiply + flat chalk veil!)
      if (hasMatteStrokes) {
        g.save();
        g.globalCompositeOperation = 'multiply';
        g.globalAlpha = 0.88;
        g.drawImage(matteCanvas, ax, ay, aw, ah);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 0.38;
        g.drawImage(matteCanvas, ax, ay, aw, ah);
        g.restore();
      }

      // 3. Translucent original watercolor ONLY on answered-right zones (penalized/matte zones strictly punched out!)
      rebuildWatercolorComp();
      g.drawImage(compCanvas, ax, ay, aw, ah);

      // 4. Permanent gilded gold-foil radiance & 4-point star sparkles ONLY on answered-right zones!
      VIGNETTES.forEach(v => {
        const st = states.get(v.id);
        if (st !== 'perfect' && st !== 'rescued') return;
        const isPerf = st === 'perfect';
        const gx = ax + v.nx * aw, gy = ay + v.ny * ah;
        const gr = (isPerf ? 245 : 165);

        g.save();
        const rad = g.createRadialGradient(gx, gy, 8, gx, gy, gr);
        rad.addColorStop(0, isPerf ? 'rgba(255, 214, 82, 0.24)' : 'rgba(248, 206, 94, 0.12)');
        rad.addColorStop(0.55, isPerf ? 'rgba(240, 178, 36, 0.11)' : 'rgba(235, 180, 56, 0.04)');
        rad.addColorStop(1, 'rgba(240, 178, 36, 0)');
        g.fillStyle = rad;
        g.beginPath();
        g.arc(gx, gy, gr, 0, Math.PI * 2);
        g.fill();
        g.restore();

        const anchors = GLINT_ANCHORS.get(v.id) || [];
        const starCnt = isPerf ? anchors.length : 2;
        for (let i = 0; i < starCnt; i++) {
          const an = anchors[i];
          const sx = ax + (v.nx + an.ox) * aw;
          const sy = ay + (v.ny + an.oy) * ah;
          drawFourPointStar(g, sx, sy, an.size * (isPerf ? 1.85 : 1.1), an.phase * 0.2, '#ffe37a', isPerf ? 0.94 : 0.62, isPerf ? 14 : 6);
        }
      });
    }

    g.strokeStyle = tier.borderOuter; g.lineWidth = 2.5; g.strokeRect(ax, ay, aw, ah);

    // Tier Wax Seal Badge on Plaque
    g.fillStyle = tier.stampBg;
    g.beginPath();
    g.roundRect(ax, 1008, 224, 46, 23);
    g.fill();
    g.fillStyle = '#fff9eb';
    g.font = '700 20px "PingFang SC", sans-serif';
    g.textAlign = 'center';
    g.fillText(tier.stampText, ax + 112, 1038);

    g.textAlign = 'left';
    g.fillStyle = '#2b2218'; g.font = '600 28px Georgia, "Songti SC", serif';
    g.fillText("Alan's Secret Garden · 阿蓝的秘密花园", ax + 244, 1041);

    g.textAlign = 'right';
    g.fillStyle = '#6f614d'; g.font = '600 18px ui-monospace, monospace';
    const subRight = perf >= 7
      ? '7/7 零失误鎏金无瑕版 · 咖啡暗号：8.7kg 蓝猫'
      : mattes > 0
        ? `一次猜中 ${perf}/7 · 含 ${mattes} 处手涂哑光蜡笔补丁 · LIANGJING.ME`
        : `一次猜中 ${perf}/7  ·  LIANGJING.ME  ·  ${new Date().toISOString().slice(0, 10)}`;
    g.fillText(subRight, ax + aw, 1040);
    return pc.toDataURL('image/png');
  }

  function triggerGrandFinale() {
    pinsHidden = true;
    penaltyTargetId = null;
    updateMatteBarUI();
    document.getElementById('sg-pins').classList.add('is-hidden');
    document.getElementById('sg-whisper').hidden = true;
    renderUI();

    const mattes = matteDoneCount();
    // Fill background watercolor margins for answered-right areas; matte_done zones stay strictly protected by cutout!
    mctx.save();
    mctx.fillStyle = '#ffffff';
    mctx.fillRect(0, 0, MW, MH);
    mctx.restore();
    compDirty = true;

    grandSweepX = 0;
    // Launch golden celebration ONLY if at least 1 vignette was answered right
    if (mattes < VIGNETTES.length) {
      triggerGoldenBloom({ nx: 0.5, ny: 0.5, rad: 0.6, color: '#f5c84c', particle: 'gold' }, true, true);
      [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((f, i) => playCelesta(f, 0.09, 3.2, i * 0.1));
    } else {
      playMatteComplete();
    }

    setTimeout(() => {
      const perf = perfectCount();
      const tier = currentTier(perf);
      const url = buildMuseumPrintPng();
      const fin = document.getElementById('sg-finale');
      fin.classList.remove('fin-ur', 'fin-ssr', 'fin-sr', 'fin-r');
      fin.classList.add(tier.finCls);
      document.getElementById('sg-fin-badge').textContent = mattes > 0
        ? `${tier.tag} · 金冠 ${perf}/7 · 哑光补丁 ${mattes} 处`
        : `${tier.tag} · 一次猜中 ${perf} / 7`;
      document.getElementById('sg-fin-title').textContent = `已解锁「${tier.title.split('·')[0].trim()}」！`;
      const patchNote = mattes > 0
        ? `（画里忠实保留了你亲手涂的 ${mattes} 块干涩哑光蜡笔补丁，与旁边的鎏金原画水彩同框反差拉满哈哈！）`
        : '';
      document.getElementById('sg-fin-poem').textContent = tier.endingPoem + patchNote;
      document.getElementById('sg-fin-img').src = url;
      document.getElementById('sg-fin-dl').href = url;
      document.getElementById('sg-fin-dl').download = `alan-secret-garden-${tier.id}.png`;
      fin.hidden = false;
    }, 1750);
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
    if (chalkSfxCd > 0) chalkSfxCd -= dt;

    // Advance active watercolor blooms
    activeBlooms.forEach(bl => {
      if (bl.done) return;
      bl.r += (bl.maxR - bl.r) * Math.min(1, dt * 2.6) + 60 * dt;
      stampWatercolorMask(bl.cx, bl.cy, bl.r, 0.44, 6);
      for (let k = 0; k < 3; k++) {
        const a = bl.phase + time * 2.2 + (k * Math.PI * 2) / 3;
        stampWatercolorMask(bl.cx + Math.cos(a) * bl.r * 0.68, bl.cy + Math.sin(a) * bl.r * 0.68, bl.r * 0.34, 0.36, 4);
      }
      if (bl.r >= bl.maxR) {
        stampWatercolorMask(bl.cx, bl.cy, bl.maxR * 1.05, 1.0, 8);
        bl.done = true;
      }
    });
    activeBlooms = activeBlooms.filter(b => !b.done);

    // 1. Base Paper & Monochrome Pen Lineart
    ctx.fillStyle = '#f7f3e9';
    ctx.fillRect(0, 0, W, H);
    if (imgsReady >= 2) {
      ctx.drawImage(inkImg, 0, 0, W, H);

      // 2. Dry Matte Crayon Penalty Layer (Powdery multiply + chalky surface dust veil — ZERO sheen!)
      if (hasMatteStrokes) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.88;
        ctx.drawImage(matteCanvas, 0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.38;
        ctx.drawImage(matteCanvas, 0, 0, W, H);
        ctx.restore();
      }

      // 3. Translucent Original Watercolor Layer (Strictly excludes penalized & matte_done zones!)
      if (compDirty) rebuildWatercolorComp();
      ctx.drawImage(compCanvas, 0, 0, W, H);
    }

    // 4. Cold Indigo Ink Smudge on 1st-Wrong ('retry') Zones & Dashed Chalk Guide on Penalized Zones
    const sxScale = W / MW, syScale = H / MH;
    VIGNETTES.forEach(v => {
      const st = states.get(v.id);
      const vx = v.nx * W, vy = v.ny * H;
      if (st === 'retry') {
        const sr = W * 0.135;
        const g = ctx.createRadialGradient(vx, vy, sr * 0.12, vx, vy, sr);
        g.addColorStop(0, 'rgba(54, 78, 108, 0.36)');
        g.addColorStop(0.62, 'rgba(72, 98, 128, 0.18)');
        g.addColorStop(1, 'rgba(72, 98, 128, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(vx, vy, sr, 0, Math.PI * 2);
        ctx.fill();
      } else if (st === 'penalized' || penaltyTargetId === v.id) {
        // Subtle flat chalk-dust wash if not yet painted much + dashed dry chalk boundary
        const erx = v.rx * sxScale, ery = v.ry * syScale;
        if (st === 'penalized') {
          ctx.save();
          ctx.fillStyle = 'rgba(130, 120, 110, 0.12)';
          ctx.beginPath();
          ctx.ellipse(vx, vy, erx, ery, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.strokeStyle = penaltyTargetId === v.id ? 'rgba(84, 74, 65, 0.88)' : 'rgba(115, 104, 94, 0.65)';
        ctx.lineWidth = penaltyTargetId === v.id ? 2.4 : 1.6;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.ellipse(vx, vy, erx, ery, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Compact matte progress tag floating near edge of active penalty target
        if (penaltyTargetId === v.id && st === 'penalized') {
          const pct = Math.round(matteProgressMap.get(v.id) || 0);
          const tagY = vy - ery > 26 ? vy - ery - 10 : Math.min(H - 16, vy + ery + 16);
          const txt = `🖍️ 哑光手涂 ${pct}%`;
          ctx.save();
          ctx.font = '700 11.5px "PingFang SC", sans-serif';
          const tw = ctx.measureText(txt).width + 16;
          ctx.fillStyle = 'rgba(58, 53, 49, 0.9)';
          ctx.beginPath();
          ctx.roundRect(vx - tw / 2, tagY - 12, tw, 22, 6);
          ctx.fill();
          ctx.fillStyle = '#ebe4db';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, vx, tagY - 1);
          ctx.restore();
        }
      }
    });

    // 5. Persistent "Gilded Shimmering Aura" on ALL Answered-Right Zones (ZERO on matte/penalized!)
    VIGNETTES.forEach((v, vi) => {
      const st = states.get(v.id);
      if (st !== 'perfect' && st !== 'rescued') return;
      const isPerf = st === 'perfect';
      const vx = v.nx * W, vy = v.ny * H;
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.1 + vi * 1.15);

      // Warm breathing golden halo (rich source-over gold sheen + subtle specular center so it glows vividly on light paper!)
      ctx.save();
      const haloR = Math.max(v.rx * sxScale, v.ry * syScale) * (isPerf ? (1.08 + pulse * 0.12) : 0.85);
      const hg = ctx.createRadialGradient(vx, vy, haloR * 0.04, vx, vy, haloR);
      if (isPerf) {
        hg.addColorStop(0, `rgba(255, 218, 92, ${0.20 + pulse * 0.10})`);
        hg.addColorStop(0.48, `rgba(242, 182, 36, ${0.11 + pulse * 0.05})`);
        hg.addColorStop(1, 'rgba(242, 182, 36, 0)');
      } else {
        hg.addColorStop(0, `rgba(252, 214, 102, ${0.09 + pulse * 0.04})`);
        hg.addColorStop(0.55, `rgba(232, 180, 62, ${0.04 + pulse * 0.02})`);
        hg.addColorStop(1, 'rgba(232, 180, 62, 0)');
      }
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(vx, vy, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Continuous twinkling 4-point diamond star glints inlaid on answered-right artwork
      const anchors = GLINT_ANCHORS.get(v.id) || [];
      const count = isPerf ? anchors.length : 2;
      for (let i = 0; i < count; i++) {
        const an = anchors[i];
        const tw = Math.pow(Math.max(0, Math.sin(time * an.speed + an.phase)), 4);
        if (tw > 0.08) {
          const gx = (v.nx + an.ox) * W;
          const gy = (v.ny + an.oy) * H;
          const sr = an.size * (isPerf ? 1.15 : 0.72) * (0.45 + tw * 0.85) * (W / 960);
          drawFourPointStar(ctx, gx, gy, sr, time * 0.25 + i, '#ffe680', tw * (isPerf ? 0.95 : 0.65), isPerf ? 14 : 6);
        }
      }
    });

    // 6. SSR Golden Sunburst God-Rays (Rich Amber-Gold Body + Incandescent White-Gold Cores for maximum impact on bright paper!)
    sunbursts.forEach(sb => {
      sb.life -= dt;
      sb.rot += sb.rotSpeed * dt;
      if (sb.life <= 0) return;
      const p = 1 - sb.life / sb.maxLife;
      const exp = Math.min(1, p * 4.2);
      const fadeIn = Math.min(1, p * 9.0);
      const fadeOut = Math.pow(Math.max(0, sb.life / sb.maxLife), 1.25);
      const alpha = fadeIn * fadeOut;

      ctx.save();
      ctx.translate(sb.x, sb.y);

      // Blazing rich champagne-gold central flare
      const coreR = sb.maxLen * (0.28 + exp * 0.24);
      const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, coreR);
      cg.addColorStop(0, `rgba(255, 254, 240, ${0.95 * alpha})`);
      cg.addColorStop(0.24, `rgba(255, 214, 74, ${0.72 * alpha})`);
      cg.addColorStop(0.58, `rgba(235, 166, 24, ${0.34 * alpha})`);
      cg.addColorStop(1, 'rgba(235, 166, 24, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Primary rotating golden rays (vivid liquid gold outer wedge + luminous cream-gold core)
      ctx.rotate(sb.rot);
      for (let i = 0; i < sb.rays; i++) {
        const a = (i / sb.rays) * Math.PI * 2;
        const isLong = i % 2 === 0;
        const len = sb.maxLen * exp * (isLong ? 1.0 : 0.7);
        const halfW = (isLong ? 0.072 : 0.045);
        ctx.save();
        ctx.rotate(a);
        const rg = ctx.createLinearGradient(0, 0, len, 0);
        rg.addColorStop(0, `rgba(255, 248, 206, ${(isLong ? 0.85 : 0.58) * alpha})`);
        rg.addColorStop(0.32, `rgba(246, 190, 42, ${(isLong ? 0.56 : 0.36) * alpha})`);
        rg.addColorStop(0.75, `rgba(230, 158, 22, ${(isLong ? 0.22 : 0.12) * alpha})`);
        rg.addColorStop(1, 'rgba(230, 158, 22, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(len, -len * halfW);
        ctx.lineTo(len, len * halfW);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Counter-rotating fine filigree prism rays for 1st-try SSR perfection
      if (sb.isPerfect) {
        ctx.rotate(-sb.rot * 1.9);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const len = sb.maxLen * exp * 0.88;
          ctx.save();
          ctx.rotate(a);
          const rg = ctx.createLinearGradient(0, 0, len, 0);
          rg.addColorStop(0, `rgba(255, 255, 244, ${0.72 * alpha})`);
          rg.addColorStop(0.42, `rgba(255, 214, 82, ${0.38 * alpha})`);
          rg.addColorStop(1, 'rgba(242, 178, 32, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(len, -len * 0.024);
          ctx.lineTo(len, len * 0.024);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    });
    sunbursts = sunbursts.filter(sb => sb.life > 0);

    // 7. Double/Triple Champagne-Gold + Pure-White Shockwave Rings (Molten gold outer ring + blinding white-gold core!)
    goldWaves.forEach(gw => {
      if (gw.delay > 0) { gw.delay -= dt; return; }
      gw.life -= dt;
      gw.r += (gw.maxR - gw.r) * Math.min(1, dt * gw.speed);
      if (gw.life <= 0) return;
      const ratio = Math.max(0, gw.life / gw.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.pow(ratio, 0.8) * 0.96;
      if (gw.dashed) ctx.setLineDash([10, 8]);
      // Rich gilded amber outer halo so ring cuts clearly across light paper
      ctx.strokeStyle = gw.halo;
      ctx.shadowColor = '#e69b0e';
      ctx.shadowBlur = 24 * ratio;
      ctx.lineWidth = Math.max(1.5, gw.width * 1.75 * ratio);
      ctx.beginPath();
      ctx.arc(gw.x, gw.y, Math.max(1, gw.r), 0, Math.PI * 2);
      ctx.stroke();

      // Pure incandescent white-gold inner core ring
      ctx.strokeStyle = gw.color;
      ctx.shadowColor = '#ffe484';
      ctx.shadowBlur = 10 * ratio;
      ctx.lineWidth = Math.max(1, gw.width * 0.72 * ratio);
      ctx.beginPath();
      ctx.arc(gw.x, gw.y, Math.max(1, gw.r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
    goldWaves = goldWaves.filter(gw => gw.life > 0);

    // 8. Warm Champagne-Gold Screen Flash Wash
    if (goldFlash) {
      goldFlash.alpha -= dt * goldFlash.decay;
      if (goldFlash.alpha <= 0.005) {
        goldFlash = null;
      } else {
        ctx.save();
        const fg = ctx.createRadialGradient(goldFlash.x, goldFlash.y, 10, goldFlash.x, goldFlash.y, Math.max(W, H) * 0.98);
        fg.addColorStop(0, `rgba(255, 252, 232, ${Math.min(0.85, goldFlash.alpha * 1.45)})`);
        fg.addColorStop(0.28, `rgba(255, 214, 78, ${goldFlash.alpha * 0.82})`);
        fg.addColorStop(0.68, `rgba(240, 178, 34, ${goldFlash.alpha * 0.34})`);
        fg.addColorStop(1, `rgba(235, 168, 24, ${goldFlash.alpha * 0.08})`);
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }

    // 9. Grand Finale Full-Painting Golden Awakening Sweep
    if (grandSweepX >= 0) {
      grandSweepX += W * dt * 0.78;
      const gx = grandSweepX;
      ctx.save();
      const sg = ctx.createLinearGradient(gx - 165, 0, gx + 55, 0);
      sg.addColorStop(0, 'rgba(248, 198, 62, 0)');
      sg.addColorStop(0.62, 'rgba(248, 198, 62, 0.52)');
      sg.addColorStop(0.84, 'rgba(255, 250, 224, 0.72)');
      sg.addColorStop(1, 'rgba(255, 250, 224, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      if (grandSweepX > W + 190) grandSweepX = -1;
    }

    // 10. Continuous Ambient Gold Dust & 4-Point Micro-Stars ONLY on Answered-Right Zones
    const rightArr = VIGNETTES.filter(v => states.get(v.id) === 'perfect' || states.get(v.id) === 'rescued');
    if (rightArr.length > 0 && Math.random() < 0.13 * rightArr.length) {
      const v = rightArr[Math.floor(Math.random() * rightArr.length)];
      const isPerf = states.get(v.id) === 'perfect';
      if (isPerf || Math.random() < 0.45) {
        const isLeaf = isPerf && Math.random() < 0.42;
        sparkles.push({
          x: (v.nx + (Math.random() - 0.5) * (v.rx * 1.4 / MW)) * W,
          y: (v.ny + (Math.random() - 0.5) * (v.ry * 1.4 / MH)) * H,
          vx: (Math.random() - 0.5) * 16,
          vy: isLeaf ? (8 + Math.random() * 14) : (-10 - Math.random() * 14),
          drag: 0.99,
          gravity: isLeaf ? 6 : -2,
          r: isPerf ? (2.6 + Math.random() * 3.8) : (1.8 + Math.random() * 2.2),
          color: isPerf ? (Math.random() < 0.78 ? '#ffe278' : '#fff8d4') : '#f2d88f',
          kind: isLeaf ? 'goldleaf' : 'star4',
          life: 1.8 + Math.random() * 1.7, maxLife: 3.5,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 2.4,
          flip: Math.random() * Math.PI * 2,
          flipSpeed: 2.8 + Math.random() * 3.6,
        });
      }
    }

    // 11. Render All Sparkles (4-Point Stars, Spinning Gold Leaf Flakes, Themed Petals)
    sparkles.forEach(sp => {
      sp.life -= dt;
      if (sp.life <= 0) return;
      const dragPow = Math.pow(sp.drag ?? 0.98, dt * 60);
      sp.vx *= dragPow;
      sp.vy = sp.vy * dragPow + (sp.gravity || 0) * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.rot += (sp.rotSpeed ?? 1.4) * dt;
      sp.flip = (sp.flip || 0) + (sp.flipSpeed || 3.2) * dt;
      const al = Math.sin(Math.max(0, Math.min(1, sp.life / sp.maxLife)) * Math.PI);

      if (sp.kind === 'star4') {
        const twinkle = 0.72 + 0.28 * Math.sin(time * 9 + sp.flip);
        drawFourPointStar(ctx, sp.x, sp.y, sp.r * twinkle, sp.rot * 0.3, sp.color, al * 0.96, 12);
      } else if (sp.kind === 'goldleaf') {
        const fl = Math.cos(sp.flip);
        const glint = Math.abs(fl) > 0.84;
        ctx.save();
        ctx.globalAlpha = Math.max(0, al * 0.94);
        ctx.translate(sp.x, sp.y);
        ctx.rotate(sp.rot);
        ctx.scale(Math.max(0.18, Math.abs(fl)), 1);
        ctx.shadowColor = '#d98a0c';
        ctx.shadowBlur = glint ? 14 : 6;
        ctx.fillStyle = glint ? '#fffef0' : sp.color;
        ctx.strokeStyle = 'rgba(168, 108, 14, 0.58)';
        ctx.lineWidth = 0.9;
        const w = sp.r * 1.55, h = sp.r * 1.0;
        ctx.beginPath();
        ctx.moveTo(-w * 0.5, -h * 0.4);
        ctx.lineTo(w * 0.6, -h * 0.55);
        ctx.lineTo(w * 0.45, h * 0.5);
        ctx.lineTo(-w * 0.55, h * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, al * 0.86);
        ctx.translate(sp.x, sp.y);
        ctx.rotate(sp.rot);
        ctx.fillStyle = sp.color;
        if (sp.kind === 'maple' || sp.kind === 'petal') {
          ctx.beginPath(); ctx.ellipse(0, 0, sp.r * 1.5, sp.r * 0.75, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.shadowColor = '#f5d782'; ctx.shadowBlur = 8;
          ctx.beginPath(); ctx.arc(0, 0, Math.max(0.8, sp.r), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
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

  // ===== Pointer Interaction: Dry Matte Crayon Penalty Painting OR Post-Clear Golden Trail =====
  function clientToMaskPt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      nx: (clientX - rect.left) / rect.width,
      ny: (clientY - rect.top) / rect.height,
      mx: ((clientX - rect.left) / rect.width) * MW,
      my: ((clientY - rect.top) / rect.height) * MH,
    };
  }

  function paintAt(clientX, clientY, prevPt) {
    const pt = clientToMaskPt(clientX, clientY);

    // Mode A: Dry Matte Crayon Penalty Coloring!
    if (penaltyTargetId) {
      const rv = VIGNETTES.find(x => x.id === penaltyTargetId);
      if (!rv) return pt;
      const cx = rv.nx * MW, cy = rv.ny * MH;
      const normDist = Math.hypot((pt.mx - cx) / (rv.rx * 1.05), (pt.my - cy) / (rv.ry * 1.05));
      if (normDist <= 1.08) {
        const fromX = prevPt ? prevPt.mx : pt.mx;
        const fromY = prevPt ? prevPt.my : pt.my;
        stampMatteCrayonSegment(fromX, fromY, pt.mx, pt.my, activeMatteColor.hex, activeMatteSize.r, rv);
        if (chalkSfxCd <= 0) { chalkSfxCd = 0.075; playChalkScratch(); }

        if (states.get(rv.id) === 'penalized') {
          const pct = recordMatteCoverageSegment(fromX, fromY, pt.mx, pt.my, activeMatteSize.r, rv);
          document.getElementById('sg-matte-pct').textContent = `${Math.round(pct)}%`;
          document.getElementById('sg-matte-fill').style.width = `${pct}%`;
          if (pct >= 100) finishMattePenaltyVignette(rv);
        }
      }
      return pt;
    }

    // Mode B: After all 7 zones are resolved, gentle golden star trails on answered-right areas only!
    if (resolvedCount() >= VIGNETTES.length) {
      const insideMatte = VIGNETTES.some(v => {
        if (!isMatteZoneState(states.get(v.id))) return false;
        const d = Math.hypot((pt.mx - v.nx * MW) / v.rx, (pt.my - v.ny * MH) / v.ry);
        return d <= 1.0;
      });
      if (!insideMatte) {
        sparkles.push({
          x: pt.nx * W, y: pt.ny * H,
          vx: (Math.random() - 0.5) * 24, vy: -14 - Math.random() * 18,
          drag: 0.96, gravity: -4,
          r: 2.8 + Math.random() * 3.4, color: '#ffe278', kind: 'star4',
          life: 1.0, maxLife: 1.0, rot: Math.random() * Math.PI, rotSpeed: 1.5, flip: 0, flipSpeed: 3,
        });
        if (brushNoteCd <= 0) { brushNoteCd = 0.14; playBrushSparkle(); }
      }
      return pt;
    }

    // Mode C: Gentle guidance if user drags on locked canvas
    if (brushNoteCd <= 0) {
      brushNoteCd = 1.8;
      showToast('💡 先点金色印记答题解锁鎏金水彩；每区最多答 2 次，2 次全错才会触发干涩哑光蜡笔罚涂！');
    }
    return pt;
  }

  canvas.addEventListener('pointerdown', e => {
    if (!document.getElementById('sg-intro').hidden) return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    pointerDown = true;
    lastBrushPt = paintAt(e.clientX, e.clientY, null);
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerDown) return;
    const pt = clientToMaskPt(e.clientX, e.clientY);
    if (!lastBrushPt || Math.hypot(pt.mx - lastBrushPt.mx, pt.my - lastBrushPt.my) >= 8) {
      lastBrushPt = paintAt(e.clientX, e.clientY, lastBrushPt);
    }
  });
  const endBrush = () => { pointerDown = false; lastBrushPt = null; };
  canvas.addEventListener('pointerup', endBrush);
  canvas.addEventListener('pointercancel', endBrush);

  function resetGarden() {
    mctx.clearRect(0, 0, MW, MH);
    matteCtx.clearRect(0, 0, MW, MH);
    hasMatteStrokes = false;
    compDirty = true;
    VIGNETTES.forEach(v => {
      states.set(v.id, 'locked');
      wrongCounts.set(v.id, 0);
      eliminatedOpts.set(v.id, new Set());
    });
    initShuffledOrders();
    resetCoverageGrids();
    penaltyTargetId = null;
    activeBlooms = []; sunbursts = []; goldWaves = []; goldFlash = null; sparkles = []; grandSweepX = -1; finaleShown = false;
    pinsHidden = false;
    document.getElementById('sg-pins').classList.remove('is-hidden');
    document.getElementById('sg-pins-btn').classList.remove('is-on');
    document.getElementById('sg-pins-btn').textContent = '👁️ 隐藏印记';
    document.getElementById('sg-whisper').hidden = true;
    document.getElementById('sg-finale').hidden = true;
    updateMatteBarUI();
    renderUI();
    showToast('↺ 已铺好全新黑白钢笔线稿，每区仅 2 次机会，冲 7/7 无瑕 UR 鎏金典藏框！');
  }

  document.getElementById('sg-enter-btn').onclick = () => {
    document.getElementById('sg-intro').hidden = true;
    playGoldBloomChord([293.66, 440, 587.33, 739.99], false);
  };
  document.getElementById('sg-w-close').onclick = () => {
    document.getElementById('sg-whisper').hidden = true;
  };
  document.getElementById('sg-matte-close').onclick = () => {
    penaltyTargetId = null;
    updateMatteBarUI();
    renderUI();
  };
  document.getElementById('sg-fin-admire').onclick = () => {
    document.getElementById('sg-finale').hidden = true;
    pinsHidden = true;
    document.getElementById('sg-pins').classList.add('is-hidden');
    document.getElementById('sg-pins-btn').classList.add('is-on');
    document.getElementById('sg-pins-btn').textContent = '👁️ 显示印记';
  };
  document.getElementById('sg-fin-retry').onclick = resetGarden;
  document.getElementById('sg-pins-btn').onclick = () => {
    pinsHidden = !pinsHidden;
    document.getElementById('sg-pins').classList.toggle('is-hidden', pinsHidden);
    const b = document.getElementById('sg-pins-btn');
    b.classList.toggle('is-on', pinsHidden);
    b.textContent = pinsHidden ? '👁️ 显示印记' : '👁️ 隐藏印记';
  };
  document.getElementById('sg-save-btn').onclick = () => {
    const a = document.createElement('a');
    a.href = buildMuseumPrintPng();
    a.download = `alan-secret-garden-${currentTier(perfectCount()).id}.png`;
    a.click();
    showToast('📥 已按当前状态（含鎏金水彩与哑光罚涂补丁）装裱导出高清 PNG！');
  };
  document.getElementById('sg-reset-btn').onclick = resetGarden;
  document.getElementById('sg-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('sg-sfx-btn');
    b.classList.toggle('is-on', sfxOn);
    b.textContent = sfxOn ? '🎹 音效开' : '🔇 静音';
  };

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'secret-garden') {
      resize(); renderTiers(); renderUI(); updateMatteBarUI();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  renderTiers();
  renderUI();
  resize();
  lastTs = performance.now();
  if (!host.hidden) rafId = requestAnimationFrame(loop);
})();
