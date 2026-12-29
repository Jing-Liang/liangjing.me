(() => {
  'use strict';

  const host = document.getElementById('panel-sky-drift');
  if (!host) return;

  const LS_KEY = 'lj_arcade_sky_drift_v4';

  const TIERS = [
    {
      id: 'UR', cls: 't-ur', minPerfect: 5,
      badge: '👑 UR · 极光先祖之翼',
      title: '5/5 一次共鸣全唤醒 · 满翼极光旅人',
      poem: '五座沉睡的远方，竟被你零失误一次全部点亮！极光、红枫、塞纳晚霞、伊犁银河与哥德堡暖灯此刻齐放——你与阿蓝的灵魂频率完全同频。',
      stampBg: '#d99e32', stampText: 'UR · 极光之翼',
    },
    {
      id: 'SSR', cls: 't-ssr', minPerfect: 4,
      badge: '💠 SSR · 星穹同行者',
      title: '4/5 一次共鸣 · 璀璨星光披风',
      poem: '绝大多数心事都被你一眼读懂，光翼披风已燃起漫天星火！距离满翼 UR 只差一步，随时欢迎重游冲一次 5/5 完美共鸣。',
      stampBg: '#2e8f80', stampText: 'SSR · 星穹同行',
    },
    {
      id: 'SR', cls: 't-sr', minPerfect: 2,
      badge: '🌸 SR · 追云拾光客',
      title: '2–3/5 一次共鸣 · 暖光披风旅人',
      poem: '虽然在几盏星灯前稍作停顿，但你依然陪伴光之子点亮了全部五片天地。愿这册实拍明信片手账，替你收好沿途每一阵风。',
      stampBg: '#b25673', stampText: 'SR · 追云旅人',
    },
    {
      id: 'R', cls: 't-r', minPerfect: 0,
      badge: '☁️ R · 一期一会客',
      title: '初入云海 · 与阿蓝初次相遇',
      poem: '一期一会，初次相逢便已一起飞越五座远方！看完这些反差满满的幕后故事，下次再来挑战 5/5 满翼极光吧。',
      stampBg: '#64748b', stampText: 'R · 初遇微光',
    },
  ];

  const REALMS = [
    {
      id: 'banff',
      icon: '🏔️',
      short: '班夫',
      name: '班夫 · 落基极光瀑布',
      tag: '第 1 秘境 · 加拿大班夫国家公园与卡尔加里',
      visited: '2026.11',
      postcard: '/assets/travel/banff.webp',
      objPos: '50% 45%',
      cropX: 0.5,
      cropY: 0.45,
      caption: '2026.11 加拿大班夫 · 标准会议间隙驶入落基雪峰',
      dormantSky: ['#141c2c', '#233046', '#37475e', '#56677d'],
      awakeSky: ['#040d1e', '#09233d', '#144c63', '#2d8287'],
      mistDormant: 'rgba(130, 148, 174, 0.28)',
      mistAwake: 'rgba(98, 232, 206, 0.22)',
      waterDormant: ['#263345', '#151d2b'],
      waterAwake: ['#0e4b5c', '#051526'],
      cloudTintDormant: [130, 144, 165],
      cloudTintAwake: [148, 238, 224],
      quiz: {
        q: '趁着 3GPP 国际标准会议间隙一路开进班夫雪峰，当晚回到卡尔加里，阿蓝把拍风景的相机对准了谁？',
        opts: [
          {
            t: '一群平时严肃写通信标准的工程师，在台上组起摇滚乐队，阿蓝替他们做了全场多机位直播！',
            ok: true,
          },
          {
            t: '在零下雪地里支起三脚架，独自拍了四小时高冷星轨延时大片',
            ok: false,
            roast: '哈哈那晚其实超级热闹！比起一个人吹冷风，他去给一群写通信标准的工程师摇滚乐队掌镜多机位直播啦～',
          },
          {
            t: '回到酒店房间对着雪景连开了三场通宵工作复盘会',
            ok: false,
            roast: '好不容易逃进落基山脉，谁要在酒店通宵复盘呀！再想想，那晚其实藏着超反差的摇滚鼓点～',
          },
        ],
      },
      essay: '白天在会场辩论 5G/6G 通信标准，傍晚一路开进落基雪峰，晚上替工程师摇滚乐队掌镜多机位直播——理性的另一面，永远跳动着炽热的鼓点。',
      awakeToast: '✦ 落基极光爆发！双层北极光与发光冰川瀑布点亮整片班夫雪峰！',
    },
    {
      id: 'kyoto',
      icon: '⛩️',
      short: '京都',
      name: '京都 · 千本鸟居红枫',
      tag: '第 2 秘境 · 深秋京都红枫与鸟居参道',
      visited: '2016.09 · 2026.12',
      postcard: '/assets/travel/kyoto.webp',
      objPos: '50% 55%',
      cropX: 0.5,
      cropY: 0.55,
      caption: '2016.09 · 2026.12 日本京都 · 深秋枫叶小径与石阶光影',
      dormantSky: ['#221d2b', '#383042', '#574c5f', '#786b7d'],
      awakeSky: ['#241136', '#69244d', '#cf5246', '#ffbc6b'],
      mistDormant: 'rgba(150, 138, 158, 0.26)',
      mistAwake: 'rgba(255, 178, 114, 0.25)',
      waterDormant: ['#36303d', '#1c1824'],
      waterAwake: ['#6e2845', '#210f24'],
      cloudTintDormant: [152, 142, 160],
      cloudTintAwake: [255, 198, 156],
      quiz: {
        q: '走过深秋京都的枫叶石阶，阿蓝 30 岁之后突然开始认真用镜头记录 92 座城，最戳心的原因是？',
        opts: [
          {
            t: '「不再相信自己的记忆了，想替自己和爱的人留住带风声原声的鲜活影像，老了回看会开心」',
            ok: true,
          },
          {
            t: '「准备转行当全职旅行摄影博主，专门研究爆款打卡机位」',
            ok: false,
            roast: '70% INFP 连朋友圈都很少发，哪有博主营业的劲头呀！其实和「记忆」有关～',
          },
          {
            t: '「早 6 晚 11 精确打卡 15 个网红机位，把每座城像清单一样刷完」',
            ok: false,
            roast: '特种兵一天 15 个机位，阿蓝的电量撑不到中午就关机啦！他偏爱慢下来留住当下～',
          },
        ],
      },
      essay: '20 多岁时相册里几乎没有自己；30 岁后突然想明白，记忆会褪色，而保留现场风声和脚步声的视频，能把那一刻的温柔原封不动寄给未来的自己。',
      awakeToast: '✦ 京都绯枫满天！千本鸟居、五重塔与石灯笼在晚霞中逐盏亮起！',
    },
    {
      id: 'paris',
      icon: '🗼',
      short: '巴黎',
      name: '巴黎 · 塞纳云端晚霞',
      tag: '第 3 秘境 · 巴黎埃菲尔铁塔与塞纳河',
      visited: '2016 · 2019 · 2022',
      postcard: '/assets/travel/paris.webp',
      objPos: '50% 45%',
      cropX: 0.5,
      cropY: 0.45,
      caption: '2016 · 2019 · 2022 法国巴黎 · 整点闪灯的埃菲尔铁塔',
      dormantSky: ['#1c2033', '#31374d', '#4f556e', '#747a91'],
      awakeSky: ['#1c1840', '#58376e', '#d6787e', '#ffd49b'],
      mistDormant: 'rgba(148, 154, 178, 0.25)',
      mistAwake: 'rgba(255, 204, 168, 0.28)',
      waterDormant: ['#32374a', '#191d2b'],
      waterAwake: ['#5c395e', '#1a1530'],
      cloudTintDormant: [148, 152, 174],
      cloudTintAwake: [255, 212, 186],
      quiz: {
        q: '三度造访巴黎、一年常飞约 6 次国际标准会议，大学辩论队出身的阿蓝怎么看待这份十年的工作？',
        opts: [
          {
            t: '「在国际会场用英文写提案与反驳，就像大学辩论的延续；总觉得普通，却也认真致敬交付的十年」',
            ok: true,
          },
          {
            t: '「从不出国，全靠在深圳线上发邮件开完所有国际会议」',
            ok: false,
            roast: '光欧洲就一年飞三次、累计 53 次国际会议啦！时差清晨里的塞纳河，都是真实走过的路～',
          },
          {
            t: '「只是为了攒满航空金卡里程，顺便把巴黎米其林吃个遍」',
            ok: false,
            roast: '哈哈倒时差开一周标准会差点把灵魂倒丢，可不只是为了里程！答案藏在他大学辩论队的经历里～',
          },
        ],
      },
      essay: '十年 5G/6G 标准化，200+ 篇 3GPP 独立文稿与 53 次跨洲会议。无数个倒时差的巴黎黄昏里，工作与远方悄悄在塞纳河晚霞中叠成了风景。',
      awakeToast: '✦ 巴黎粉金晚霞盛放！铁塔探照灯划破云海，纸飞机掠过金色塞纳河！',
    },
    {
      id: 'xin',
      icon: '🌌',
      short: '新疆',
      name: '新疆 · 伊犁星野雪山',
      tag: '第 4 秘境 · 新疆伊犁草原与雪岭云杉',
      visited: '2025.06',
      postcard: '/assets/travel/xin.webp',
      objPos: '50% 45%',
      cropX: 0.5,
      cropY: 0.45,
      caption: '2025.06 中国新疆伊犁 · 岩石远眺雪岭云杉与草原',
      dormantSky: ['#172030', '#29374c', '#43556d', '#66788f'],
      awakeSky: ['#050a1c', '#0d2247', '#1a4a6e', '#468a84'],
      mistDormant: 'rgba(130, 148, 170, 0.24)',
      mistAwake: 'rgba(128, 224, 198, 0.2)',
      waterDormant: ['#263547', '#141e2b'],
      waterAwake: ['#11455c', '#061529'],
      cloudTintDormant: [132, 146, 166],
      cloudTintAwake: [164, 228, 214],
      quiz: {
        q: '在新疆伊犁的草原与雪岭云杉间奔跑时，总有一位“兢兢业业的小宠物朋友”寸步不离跟着阿蓝，它是？',
        opts: [
          {
            t: '一路自动跟拍他的大疆无人机——尽管全球挂树进湖过 4 次，依然带它看辽阔山河！',
            ok: true,
          },
          {
            t: '一只跟着越野车一口气狂奔了十公里的草原牧羊犬',
            ok: false,
            roast: '哈哈要是牧羊犬追十公里可太硬核了！其实是会飞在天上、还拿过“全球挂树 4 次战绩”的小伙伴～',
          },
          {
            t: '他偷偷装进登山包带去草原兜风的 8.7kg 家里蓝猫',
            ok: false,
            roast: '8.7kg 的蓝猫连跳上桌子都要助跑，才不肯陪他爬伊犁岩石山坡呢！',
          },
        ],
      },
      essay: '爬上伊犁高处的岩石坐一会儿，风把云杉吹出浪声。镜头拉远，人就变小了，所有焦虑也跟着变小了——世界真的好辽阔。',
      awakeToast: '✦ 伊犁银河垂落！天山雪线泛起星辉，万千荧光萤火虫飞舞草原！',
    },
    {
      id: 'gothenburg',
      icon: '❄️',
      short: '哥德堡',
      name: '哥德堡 · 雪夜北欧木屋',
      tag: '第 5 秘境 · 瑞典哥德堡冬日雪夜峡湾',
      visited: '2026.02',
      postcard: '/assets/travel/gothenburg.webp',
      objPos: '50% 42%',
      cropX: 0.5,
      cropY: 0.42,
      caption: '2026.02 瑞典哥德堡 · 雪后清冽如冰水的北欧码头',
      dormantSky: ['#141c2b', '#222e42', '#394961', '#54667e'],
      awakeSky: ['#060f24', '#102446', '#1e3e66', '#3c6185'],
      mistDormant: 'rgba(136, 152, 175, 0.24)',
      mistAwake: 'rgba(176, 212, 245, 0.22)',
      waterDormant: ['#212c3d', '#111824'],
      waterAwake: ['#0e2542', '#061124'],
      cloudTintDormant: [138, 150, 170],
      cloudTintAwake: [192, 218, 244],
      quiz: {
        q: '二月飞完冷冽清透的瑞典哥德堡、跨越 92 座城回到深圳的家，什么最能让“70% INFP”的阿蓝瞬间满血复活？',
        opts: [
          {
            t: '听见家里 8.7kg 蓝猫沉甸甸的脚步声，窝回桌前安静充电；微信偶尔慢回，但对朋友永远真诚',
            ok: true,
          },
          {
            t: '一落地就约二十个陌生人通宵组局开社交大派对',
            ok: false,
            roast: '70% INFP 一落地约二十个陌生人？怕是刚进门电量就原地归零啦！回家最想听见的是 8.7kg 的脚步声～',
          },
          {
            t: '立刻开启 24 小时秒回所有工作群消息的卷王模式',
            ok: false,
            roast: '哈哈猜反啦！他在主页专门写了《微信慢回坦白卡》——脑内回完五百字忘了按发送才是日常！',
          },
        ],
      },
      essay: '二月的哥德堡刚下完雪，空气清冽得像冰水。走过越多风雪与远方，越懂得一盏暖黄木屋灯火的珍贵——哪怕一期一会，也愿我们曾彼此照亮。',
      awakeToast: '✦ 哥德堡雪夜苏醒！峡湾明月洒银辉，满村北欧木屋亮起暖橘灯火！',
    },
  ];

  // ---------- Safe Math & Color Helpers ----------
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
  function mixRgbArr(a, b, t, alpha) {
    const u = clamp(t, 0, 1);
    return `rgba(${Math.round(lerp(a[0], b[0], u))},${Math.round(lerp(a[1], b[1], u))},${Math.round(lerp(a[2], b[2], u))},${clamp(alpha, 0, 1)})`;
  }

  // ---------- Sky: Children of the Light Ethereal Celesta / Bell-Harp Audio ----------
  let sfxOn = true;
  let actx = null;
  let reverbBus = null;
  const SCALE = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];

  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
        const d1 = actx.createDelay(1.0);
        const d2 = actx.createDelay(1.0);
        const fb1 = actx.createGain();
        const fb2 = actx.createGain();
        const wet = actx.createGain();
        const lpf = actx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 3400;
        d1.delayTime.value = 0.26;
        d2.delayTime.value = 0.41;
        fb1.gain.value = 0.34;
        fb2.gain.value = 0.28;
        wet.gain.value = 0.32;
        d1.connect(lpf);
        d2.connect(lpf);
        lpf.connect(wet);
        d1.connect(fb1); fb1.connect(d2);
        d2.connect(fb2); fb2.connect(d1);
        wet.connect(actx.destination);
        reverbBus = d1;
      }
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      return { ctx: actx, bus: reverbBus };
    } catch {
      return null;
    }
  }

  function playBell(freq, vol = 0.075, dur = 1.6, delay = 0) {
    const a = getAudio();
    if (!a) return;
    try {
      const { ctx: c, bus } = a;
      const t = c.currentTime + delay;
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      const o3 = c.createOscillator();
      const g = c.createGain();
      const g2 = c.createGain();
      const g3 = c.createGain();
      o1.type = 'sine';
      o2.type = 'triangle';
      o3.type = 'sine';
      o1.frequency.setValueAtTime(freq, t);
      o2.frequency.setValueAtTime(freq * 2, t);
      o3.frequency.setValueAtTime(freq * 3, t);
      g2.gain.value = 0.18;
      g3.gain.value = 0.05;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0007, t + dur);
      o1.connect(g);
      o2.connect(g2); g2.connect(g);
      o3.connect(g3); g3.connect(g);
      g.connect(c.destination);
      if (bus) g.connect(bus);
      o1.start(t); o2.start(t); o3.start(t);
      o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05); o3.stop(t + dur + 0.05);
    } catch {}
  }

  function playResonanceChord(realmIdx) {
    const root = SCALE[2 + (realmIdx % 4)];
    playBell(root, 0.085, 1.8, 0);
    playBell(root * 1.5, 0.055, 2.0, 0.06);
    playBell(root * 2, 0.038, 2.2, 0.13);
  }

  function playAwakenFanfare() {
    const notes = [293.66, 369.99, 440.0, 587.33, 659.25, 739.99, 880.0, 1174.66];
    notes.forEach((f, i) => playBell(f, 0.08, 2.4, i * 0.075));
  }

  function playSoftWrong() {
    playBell(369.99, 0.055, 0.9, 0);
    playBell(329.63, 0.05, 1.15, 0.11);
  }

  function playFinaleSymphony() {
    const notes = [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66, 1318.5, 1479.98];
    notes.forEach((f, i) => playBell(f, 0.085, 3.0, i * 0.095));
  }

  // ---------- Storage ----------
  function loadRecord() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
  }
  function saveRecord(perfectCnt, starCnt) {
    const r = loadRecord();
    r.completed = (r.completed || 0) + 1;
    r.bestPerfect = Math.max(r.bestPerfect || 0, perfectCnt);
    r.bestStars = Math.max(r.bestStars || 0, starCnt);
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
  }

  // ---------- Mount DOM ----------
  host.innerHTML = `
    <div class="sd-root">
      <header class="sd-topbar">
        <div class="sd-brand">
          <span class="sd-orb-dot" aria-hidden="true"></span>
          <div class="sd-brand-text">
            <strong>云海漫游 · 极光巡礼</strong>
            <small id="sd-subtitle">滑翔触碰记忆星灯，点亮 5 座阿蓝亲历的 2.5D 唯美秘境</small>
          </div>
        </div>
        <div class="sd-stats-tools">
          <div class="sd-stat-pill" title="首次答对的秘境数，决定 UR/SSR/SR/R 评级">
            <span>一次共鸣光翼</span>
            <strong id="sd-perfect-cnt">0 / 5</strong>
          </div>
          <div class="sd-stat-pill">
            <span>已唤醒</span>
            <strong id="sd-lit-cnt">0 / 5</strong>
          </div>
          <div class="sd-stat-pill is-rank" id="sd-rank-pill" hidden>UR</div>
          <button type="button" id="sd-sfx-btn" class="sd-tool-btn is-on" aria-label="钟琴音效开关">🎵 钟琴开</button>
          <button type="button" id="sd-finale-open-btn" class="sd-tool-btn is-gold-btn" hidden>📖 5城手账</button>
          <button type="button" id="sd-restart-btn" class="sd-tool-btn">↺ 重游</button>
        </div>
      </header>

      <div class="sd-stage-shell">
        <div class="sd-canvas-wrap" id="sd-canvas-wrap">
          <canvas id="sd-canvas" class="sd-canvas"></canvas>

          <div class="sd-hud-top">
            <div class="sd-realm-pill">
              <span id="sd-realm-icon">🏔️</span>
              <strong id="sd-realm-name">班夫 · 落基极光瀑布</strong>
              <em id="sd-realm-state" class="sd-state-badge">☁ 暮色沉睡</em>
            </div>
            <div class="sd-hud-right">
              <span class="sd-wing-pill" id="sd-wing-pill">✦ 光翼 Lv.1 · 0 星光</span>
              <button type="button" id="sd-view-card-btn" class="sd-hud-mini-btn" hidden>🖼️ 明信片</button>
              <button type="button" id="sd-next-btn" class="sd-hud-mini-btn is-next" hidden>下一秘境 →</button>
            </div>
          </div>

          <div class="sd-hud-bottom">
            <div class="sd-control-hint" id="sd-control-hint">按住拖动 / 方向键滑翔 · 双击或空格鸣叫吸引星光</div>
            <button type="button" id="sd-call-btn" class="sd-call-btn">
              <span class="sd-call-ico">✨</span>
              <span>鸣叫共鸣</span>
            </button>
          </div>

          <div id="sd-toast" class="sd-toast" hidden></div>

          <div id="sd-cover" class="sd-cover">
            <div class="sd-cover-card">
              <div class="sd-cover-kicker">SKY DRIFT · 2.5D 光遇风极光巡礼</div>
              <h2>飞越 5 座沉睡的远方<br/>以一次共鸣，点亮整片天地</h2>
              <p class="sd-cover-desc">化作白袍光之子，在云海间轻柔滑翔、释放钟琴共鸣吸引浮灯与星光，触碰「记忆星灯」唤醒班夫极光瀑布、京都千本鸟居、巴黎晚霞、伊犁星野与哥德堡雪夜木屋，集齐 5 张实拍明信片手账。</p>
              <button type="button" id="sd-start-btn" class="sd-primary-btn">✨ 展开光翼 · 从班夫起飞</button>
            </div>
          </div>

          <div id="sd-quiz-modal" class="sd-modal" hidden role="dialog" aria-modal="true"></div>
          <div id="sd-postcard-modal" class="sd-modal sd-postcard-modal" hidden role="dialog" aria-modal="true"></div>
          <div id="sd-finale-modal" class="sd-modal sd-finale-modal" hidden role="dialog" aria-modal="true"></div>
        </div>

        <nav class="sd-city-strip" id="sd-city-strip" aria-label="5 座秘境切换与明信片收集带"></nav>
      </div>
    </div>
  `;

  // ---------- DOM Refs ----------
  const wrap = document.getElementById('sd-canvas-wrap');
  const canvas = document.getElementById('sd-canvas');
  const ctx = canvas.getContext('2d');
  const coverEl = document.getElementById('sd-cover');
  const quizModal = document.getElementById('sd-quiz-modal');
  const postcardModal = document.getElementById('sd-postcard-modal');
  const finaleModal = document.getElementById('sd-finale-modal');
  const toastEl = document.getElementById('sd-toast');
  const cityStripEl = document.getElementById('sd-city-strip');

  // ---------- Game State ----------
  let W = 800;
  let H = 450;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  let mode = 'cover'; // cover | gliding | quiz | postcard | finale
  let realmIdx = 0;
  let time = 0;
  let scrollX = 0;
  let lastTs = 0;
  let rafId = null;
  let pendingPostcardTimer = null;
  let toastTimer = null;

  // Per-realm progress
  let realmState = REALMS.map(() => ({ awake: false, perfect: false, mistakes: 0, bloom: 0 }));
  let starlightCount = 0;
  let finaleParade = false;
  let finaleRecorded = false;

  // Child of Light physics & billowing cape
  const player = {
    x: 160,
    y: 200,
    vx: 0,
    vy: 0,
    tx: 160,
    ty: 200,
    flap: 0,
    glow: 1,
    capeDim: 0,
    facing: 1,
    autoToLantern: false,
  };
  const CAPE_NODES = 18;
  const cape = Array.from({ length: CAPE_NODES }, () => ({ x: 160, y: 200 }));

  // Floating Memory Star-Lantern in current realm
  const lantern = {
    x: 680,
    y: 170,
    targetX: 600,
    dim: 0,
    pulse: 0,
    cooldown: 0,
    guideBeam: 0,
  };

  // World entities
  let stars = [];
  let clouds = [];
  let orbs = [];
  let wishLanterns = [];
  let weather = [];
  let ripples = [];
  let sparks = [];
  let fireworks = [];
  let shootingStars = [];
  let spiritFlock = [];
  let bloomWave = null;

  // Input state
  const pointer = { down: false, lastTapTs: 0, lastTapX: 0, lastTapY: 0 };
  const keys = new Set();

  // Helper counts
  const getAwakeCount = () => realmState.filter(s => s.awake).length;
  const getPerfectCount = () => realmState.filter(s => s.perfect).length;
  const getWingLevel = () => 1 + getAwakeCount() + (getPerfectCount() === 5 ? 1 : 0);
  const getTier = () => {
    const p = getPerfectCount();
    return TIERS.find(t => p >= t.minPerfect) || TIERS[TIERS.length - 1];
  };

  // ---------- Procedural Seeding ----------
  function initStaticStars() {
    stars = Array.from({ length: 120 }, (_, i) => ({
      nx: ((i * 73.137 + 11.3) % 100) / 100,
      ny: ((i * 41.791 + 5.7) % 64) / 100,
      r: i % 9 === 0 ? 2.0 : (i % 3 === 0 ? 1.35 : 0.85),
      phase: i * 1.17,
      speed: 1.4 + (i % 5) * 0.45,
      warm: i % 7 === 0,
    }));
    clouds = Array.from({ length: 11 }, (_, i) => ({
      x: (i / 11) * 1100,
      yFrac: 0.50 + (i % 3) * 0.065,
      rx: 68 + (i % 4) * 30,
      ry: 20 + (i % 3) * 9,
      speed: 10 + (i % 4) * 5.5,
      puffs: 3 + (i % 3),
    }));
  }

  function resetRealmEntities() {
    orbs = Array.from({ length: 7 }, (_, i) => ({
      x: W * (0.28 + i * 0.14) + Math.random() * 60,
      y: H * (0.16 + ((i * 37) % 45) / 100),
      vx: -28 - Math.random() * 24,
      vy: 0,
      ph: Math.random() * Math.PI * 2,
      mag: false,
      r: 4.5 + (i % 3) * 1.2,
    }));
    wishLanterns = Array.from({ length: 4 }, (_, i) => ({
      x: W * (0.2 + i * 0.24) + Math.random() * 40,
      y: H * (0.22 + (i % 3) * 0.16),
      vx: -16 - Math.random() * 12,
      ph: Math.random() * Math.PI * 2,
      mag: false,
    }));
    weather = Array.from({ length: 48 }, (_, i) => ({
      x: Math.random() * Math.max(W, 600),
      y: Math.random() * Math.max(H * 0.78, 320),
      r: 1.6 + Math.random() * 3.4,
      vx: -18 - Math.random() * 36,
      vy: 14 + Math.random() * 34,
      ph: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.8,
      depth: i % 3,
      hueIdx: i % 4,
    }));
    spiritFlock = Array.from({ length: 6 }, (_, i) => ({
      x: -40 - i * 48,
      y: H * (0.18 + (i % 3) * 0.12),
      ph: i * 1.1,
      speed: 55 + i * 7,
    }));
    shootingStars = [];
    fireworks = [];
    sparks = [];
  }

  function spawnSparkBurst(x, y, count, colorList, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.35;
      const spd = (35 + Math.random() * 115) * speedScale;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.7 + Math.random() * 0.75,
        maxLife: 1.45,
        r: 1.4 + Math.random() * 2.6,
        color: colorList[i % colorList.length],
      });
    }
  }

  function showToast(msg, isSoftWrong = false, duration = 4200) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('is-soft-wrong', isSoftWrong);
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, duration);
  }

  // ---------- UI Sync ----------
  function renderCityStrip() {
    cityStripEl.innerHTML = REALMS.map((r, i) => {
      const st = realmState[i];
      const cls = [
        'sd-city-cap',
        i === realmIdx ? 'is-active' : '',
        st.awake ? 'is-awake' : '',
        st.perfect ? 'is-perfect' : '',
      ].filter(Boolean).join(' ');
      const statusTxt = st.perfect ? '👑 一次共鸣' : (st.awake ? '✦ 已唤醒' : '☁ 待唤醒');
      const thumb = st.awake
        ? `<img src="${r.postcard}" alt="${r.short}" style="object-position:${r.objPos}" loading="lazy" />`
        : `<span>${r.icon}</span>`;
      return `
        <button type="button" class="${cls}" data-idx="${i}" title="${r.name}${st.awake ? '（再点可看实拍明信片）' : ''}">
          <span class="sd-cap-thumb">${thumb}</span>
          <span class="sd-cap-meta">
            <strong>${r.short}</strong>
            <small>${statusTxt}</small>
          </span>
        </button>
      `;
    }).join('');

    cityStripEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        if (idx === realmIdx && realmState[idx].awake && mode === 'gliding') {
          openPostcardModal(idx);
        } else {
          enterRealm(idx, true);
        }
      });
    });
  }

  function updateHud() {
    const r = REALMS[realmIdx];
    const st = realmState[realmIdx];
    const awakeCnt = getAwakeCount();
    const perfectCnt = getPerfectCount();
    const wingLv = getWingLevel();

    document.getElementById('sd-perfect-cnt').textContent = `${perfectCnt} / 5`;
    document.getElementById('sd-lit-cnt').textContent = `${awakeCnt} / 5`;

    const rankPill = document.getElementById('sd-rank-pill');
    const finaleBtn = document.getElementById('sd-finale-open-btn');
    if (awakeCnt >= 5) {
      const tier = getTier();
      rankPill.textContent = `${tier.id} 评级`;
      rankPill.hidden = false;
      finaleBtn.hidden = false;
    } else {
      rankPill.hidden = true;
      finaleBtn.hidden = true;
    }

    document.getElementById('sd-realm-icon').textContent = r.icon;
    document.getElementById('sd-realm-name').textContent = r.name;

    const badge = document.getElementById('sd-realm-state');
    badge.classList.remove('is-gold', 'is-lit');
    if (st.perfect) {
      badge.textContent = '👑 满辉唤醒';
      badge.classList.add('is-gold');
    } else if (st.awake) {
      badge.textContent = '✦ 秘境已醒';
      badge.classList.add('is-lit');
    } else {
      badge.textContent = '☁ 暮色沉睡';
    }

    document.getElementById('sd-wing-pill').textContent = `✦ 光翼 Lv.${wingLv} · ${starlightCount} 星光`;
    document.getElementById('sd-view-card-btn').hidden = !st.awake;

    const nextBtn = document.getElementById('sd-next-btn');
    if (st.awake && mode !== 'cover') {
      nextBtn.hidden = false;
      if (awakeCnt >= 5) {
        nextBtn.textContent = '✨ 终章手账 →';
      } else {
        const nextIdx = findNextUnawakened(realmIdx);
        nextBtn.textContent = `下一城 ${REALMS[nextIdx].icon} →`;
      }
    } else {
      nextBtn.hidden = true;
    }

    const hintEl = document.getElementById('sd-control-hint');
    if (finaleParade) {
      hintEl.textContent = '✨ 五城全部苏醒！自由巡游极光云海，随时导出 5 城明信片手账';
    } else if (st.awake) {
      hintEl.textContent = '✨ 秘境已绽放！滑翔赏景、鸣叫吸星光，或切换下一座秘境';
    } else {
      hintEl.textContent = '拖动/方向键飞向右侧「记忆星灯」 · 双击或空格鸣叫吸星光';
    }

    renderCityStrip();
  }

  function findNextUnawakened(fromIdx) {
    for (let step = 1; step <= REALMS.length; step++) {
      const i = (fromIdx + step) % REALMS.length;
      if (!realmState[i].awake) return i;
    }
    return (fromIdx + 1) % REALMS.length;
  }

  // ---------- Realm Navigation & Actions ----------
  function closeAllModals() {
    clearTimeout(pendingPostcardTimer);
    quizModal.hidden = true;
    postcardModal.hidden = true;
    finaleModal.hidden = true;
    quizModal.classList.remove('is-wrong-state');
  }

  function enterRealm(idx, fromUser = false) {
    closeAllModals();
    resize();
    realmIdx = clamp(idx, 0, REALMS.length - 1);
    coverEl.hidden = true;
    mode = 'gliding';

    const st = realmState[realmIdx];
    if (st.awake && st.bloom < 1) st.bloom = 1;

    player.x = Math.min(W * 0.22, 165);
    player.y = H * 0.42;
    player.tx = player.x;
    player.ty = player.y;
    player.vx = 0;
    player.vy = 0;
    player.autoToLantern = false;
    cape.forEach((n, i) => { n.x = player.x - i * 6; n.y = player.y; });

    lantern.targetX = W * 0.74;
    lantern.x = W + 64;
    lantern.y = H * 0.36;
    lantern.dim = 0;
    lantern.pulse = 0;
    lantern.cooldown = 0.5;
    lantern.guideBeam = 0;

    bloomWave = null;
    resetRealmEntities();
    updateHud();

    if (fromUser) {
      triggerResonance(true);
    }
    ensureLoop();
  }

  function triggerResonance(silentStart = false) {
    if (mode === 'cover') {
      enterRealm(0, true);
      return;
    }
    if (mode !== 'gliding') return;

    player.flap = 1.0;
    player.glow = 2.0;
    player.vy -= 42;

    // 3 staggered Sky-style concentric golden resonance rings
    const colors = ['rgba(255, 240, 178, 0.95)', 'rgba(250, 204, 108, 0.75)', 'rgba(134, 239, 224, 0.65)'];
    colors.forEach((col, i) => {
      ripples.push({
        x: player.x,
        y: player.y,
        r: 8,
        maxR: Math.max(W * 0.34, 175) + i * 38,
        delay: i * 0.08,
        alpha: 0.95 - i * 0.14,
        color: col,
        width: 2.8 - i * 0.5,
      });
    });

    spawnSparkBurst(player.x, player.y, 12, ['#fff8dc', '#fde08d', '#7ee8d4'], 0.85);
    if (!silentStart) playResonanceChord(realmIdx);
    else playBell(SCALE[3 + (realmIdx % 4)], 0.07, 1.6, 0);

    // Magnetize nearby wing-orbs & floating wish lanterns!
    const pullRad = Math.max(W * 0.6, 360);
    orbs.forEach(o => {
      if (Math.hypot(o.x - player.x, o.y - player.y) < pullRad) o.mag = true;
    });
    wishLanterns.forEach(wl => {
      if (Math.hypot(wl.x - player.x, wl.y - player.y) < pullRad) wl.mag = true;
    });

    // Memory Star-Lantern answers back with a guiding harmonic pulse!
    if (!realmState[realmIdx].awake) {
      lantern.pulse = 1.0;
      lantern.guideBeam = 1.0;
      ripples.push({
        x: lantern.x,
        y: lantern.y,
        r: 8,
        maxR: 115,
        delay: 0.16,
        alpha: 0.8,
        color: 'rgba(255, 228, 138, 0.85)',
        width: 2,
      });
    }
  }

  // ---------- Quiz / Postcard / Finale Modals ----------
  function openQuizModal(wrongRoast = null) {
    if (realmState[realmIdx].awake) return;
    mode = 'quiz';
    keys.clear();
    pointer.down = false;
    player.autoToLantern = false;

    const r = REALMS[realmIdx];
    const st = realmState[realmIdx];

    // Preserve option shuffle order within a quiz session
    if (!r._shuffledOpts) {
      r._shuffledOpts = [...r.quiz.opts].sort(() => Math.random() - 0.5);
    }

    if (!wrongRoast) {
      playBell(587.33, 0.075, 1.4, 0);
      playBell(880.0, 0.055, 1.6, 0.09);
    }

    quizModal.classList.toggle('is-wrong-state', Boolean(wrongRoast));
    quizModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">${r.icon} ${r.tag}</span>
        <button type="button" class="sd-m-close" id="sd-q-close" aria-label="稍后再试">×</button>
      </div>
      <h3>点亮「${r.short}」记忆星灯</h3>
      <p class="sd-m-q">${r.quiz.q}</p>
      ${wrongRoast ? `
        <div class="sd-roast-box">
          <strong>☁️ 星灯微微黯淡 · 阿蓝温柔吐槽：</strong>
          ${wrongRoast}
        </div>
      ` : ''}
      <div class="sd-opts" id="sd-q-opts">
        ${r._shuffledOpts.map((o, idx) => `<button type="button" class="sd-opt-btn" data-oi="${idx}">${o.t}</button>`).join('')}
      </div>
      ${wrongRoast ? `
        <div class="sd-modal-acts" style="margin-top:11px">
          <button type="button" class="sd-ghost-btn" id="sd-q-flyback">先回云海滑翔一圈</button>
        </div>
      ` : ''}
    `;
    quizModal.hidden = false;

    const backToGlide = () => {
      quizModal.hidden = true;
      quizModal.classList.remove('is-wrong-state');
      mode = 'gliding';
      lantern.cooldown = 1.6;
      // Nudge traveler gently back so lantern doesn't immediately re-trigger
      player.tx = clamp(lantern.x - 120, 75, W * 0.55);
      player.ty = clamp(player.y, 64, H * 0.62);
    };

    document.getElementById('sd-q-close')?.addEventListener('click', backToGlide);
    document.getElementById('sd-q-flyback')?.addEventListener('click', backToGlide);

    quizModal.querySelectorAll('.sd-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = r._shuffledOpts[Number(btn.dataset.oi)];
        if (chosen.ok) {
          handleCorrectAwaken(realmIdx);
        } else {
          st.mistakes += 1;
          lantern.dim = 1.0;
          player.capeDim = 1.0;
          playSoftWrong();
          showToast('☁️ 星灯轻轻黯淡了一下，再试一次吧～', true, 2600);
          openQuizModal(chosen.roast);
        }
      });
    });
  }

  function handleCorrectAwaken(idx) {
    const r = REALMS[idx];
    const st = realmState[idx];
    st.awake = true;
    st.perfect = st.mistakes === 0;
    st.bloom = 0.02;

    quizModal.hidden = true;
    quizModal.classList.remove('is-wrong-state');
    mode = 'gliding';

    // Grand full-screen Golden Halo Burst & Sky Awakening!
    bloomWave = {
      x: lantern.x,
      y: lantern.y,
      r: 12,
      maxR: Math.hypot(W, H) * 1.15,
      perfect: st.perfect,
    };
    player.flap = 1.25;
    player.glow = 2.4;
    player.capeDim = 0;

    playAwakenFanfare();
    showToast(r.awakeToast, false, 4500);

    // Celebratory star-fireworks across the awakened sky
    const fwColors = ['#fde08d', '#63e2c6', '#ff9ebb', '#93c5fd', '#ffbe6b', '#ffffff'];
    for (let k = 0; k < 6; k++) {
      fireworks.push({
        x: W * (0.14 + k * 0.145),
        y: H * (0.14 + (k % 2) * 0.14),
        maxR: 44 + Math.random() * 32,
        life: 1.55 + k * 0.15,
        maxLife: 1.65,
        color: fwColors[k % fwColors.length],
      });
    }
    spawnSparkBurst(lantern.x, lantern.y, 28, ['#fff9e0', '#fde08d', '#7ee8d4', '#ff9ebb'], 1.4);

    if (getAwakeCount() >= REALMS.length) {
      finaleParade = true;
      if (!finaleRecorded) {
        finaleRecorded = true;
        saveRecord(getPerfectCount(), starlightCount);
      }
    }

    updateHud();

    // Let the player witness the dramatic full-sky awakening for 1.05s, then present the Real Postcard!
    clearTimeout(pendingPostcardTimer);
    pendingPostcardTimer = setTimeout(() => {
      if (realmIdx === idx && mode === 'gliding' && !host.hidden) {
        openPostcardModal(idx);
      }
    }, 1050);
  }

  function openPostcardModal(idx) {
    const r = REALMS[idx];
    const st = realmState[idx];
    mode = 'postcard';
    keys.clear();
    pointer.down = false;

    const allAwake = getAwakeCount() >= REALMS.length;
    const nextIdx = findNextUnawakened(idx);

    postcardModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">${r.icon} 实拍明信片已收录 · ${r.visited}</span>
        <button type="button" class="sd-m-close" id="sd-pc-close" aria-label="关闭">×</button>
      </div>
      <h3>${r.name}</h3>
      <div class="sd-pc-frame">
        <img src="${r.postcard}" alt="${r.caption}" style="object-position:${r.objPos}" />
        <div class="sd-pc-meta">
          <span>${r.caption}</span>
          <span class="sd-pc-stamp">${st.perfect ? '👑 一次共鸣光翼 +1' : '✦ 共鸣已唤醒'}</span>
        </div>
      </div>
      <div class="sd-pc-essay">
        <strong>阿蓝幕后随笔：</strong>${r.essay}
      </div>
      <div class="sd-modal-acts">
        <button type="button" class="sd-ghost-btn" id="sd-pc-stay">留在云海赏景</button>
        ${allAwake
          ? `<button type="button" class="sd-primary-btn" id="sd-pc-finale">✨ 开启终章极光巡游与 5 城手账 →</button>`
          : `<button type="button" class="sd-primary-btn" id="sd-pc-next">飞往下一秘境：${REALMS[nextIdx].icon} ${REALMS[nextIdx].short} →</button>`
        }
      </div>
    `;
    postcardModal.hidden = false;

    const closePc = () => {
      postcardModal.hidden = true;
      mode = 'gliding';
      updateHud();
    };
    document.getElementById('sd-pc-close')?.addEventListener('click', closePc);
    document.getElementById('sd-pc-stay')?.addEventListener('click', closePc);
    document.getElementById('sd-pc-next')?.addEventListener('click', () => enterRealm(nextIdx, true));
    document.getElementById('sd-pc-finale')?.addEventListener('click', () => {
      postcardModal.hidden = true;
      openFinaleModal();
    });
  }

  function openFinaleModal() {
    mode = 'finale';
    keys.clear();
    pointer.down = false;
    finaleParade = true;
    playFinaleSymphony();

    const tier = getTier();
    const perfectCnt = getPerfectCount();
    const wingLv = getWingLevel();

    finaleModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">✨ 极光光翼巡游终章 · 5 城全唤醒</span>
        <button type="button" class="sd-m-close" id="sd-fin-close" aria-label="关闭">×</button>
      </div>
      <div class="sd-tier-badge ${tier.cls}">${tier.badge}</div>
      <h3>${tier.title}</h3>
      <p class="sd-fin-poem">${tier.poem}</p>
      <div class="sd-fin-grid">
        ${REALMS.map(r => `
          <div class="sd-fin-thumb">
            <img src="${r.postcard}" alt="${r.short}" style="object-position:${r.objPos}" />
            <span>${r.icon} ${r.short}</span>
          </div>
        `).join('')}
      </div>
      <div class="sd-fin-stats">
        <div class="sd-fin-stat"><b>${perfectCnt} / 5</b><span>一次共鸣光翼</span></div>
        <div class="sd-fin-stat"><b>Lv.${wingLv}</b><span>披风光翼等级</span></div>
        <div class="sd-fin-stat"><b>${starlightCount}</b><span>收集云海星光</span></div>
      </div>
      <div class="sd-modal-acts">
        <button type="button" class="sd-primary-btn" id="sd-export-png">📥 导出 5 城实拍明信片光之手账 PNG</button>
        <button type="button" class="sd-ghost-btn" id="sd-fin-fly">继续在极光云海滑翔</button>
        <button type="button" class="sd-ghost-btn" id="sd-fin-again">↺ 开启新巡礼</button>
      </div>
    `;
    finaleModal.hidden = false;

    const closeFin = () => {
      finaleModal.hidden = true;
      mode = 'gliding';
      updateHud();
    };
    document.getElementById('sd-fin-close')?.addEventListener('click', closeFin);
    document.getElementById('sd-fin-fly')?.addEventListener('click', closeFin);
    document.getElementById('sd-fin-again')?.addEventListener('click', resetJourney);
    document.getElementById('sd-export-png')?.addEventListener('click', exportJournalPng);
  }

  function resetJourney() {
    closeAllModals();
    realmState = REALMS.map(() => ({ awake: false, perfect: false, mistakes: 0, bloom: 0 }));
    REALMS.forEach(r => { delete r._shuffledOpts; });
    starlightCount = 0;
    finaleParade = false;
    finaleRecorded = false;
    enterRealm(0, true);
  }

  // ---------- Export 5-City Real Postcard Journal PNG (1920 x 1200) ----------
  function exportJournalPng() {
    const btn = document.getElementById('sd-export-png');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '✨ 正在绘制 5 城光之手账…';
    }

    const loadImg = src => new Promise(resolve => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      let done = false;
      const finish = ok => { if (!done) { done = true; resolve(ok ? im : null); } };
      im.onload = () => finish(true);
      im.onerror = () => finish(false);
      setTimeout(() => finish(false), 6000);
      im.src = src;
    });

    Promise.all(REALMS.map(r => loadImg(r.postcard))).then(imgs => {
      const Wp = 1920;
      const Hp = 1200;
      const off = document.createElement('canvas');
      off.width = Wp;
      off.height = Hp;
      const g = off.getContext('2d');

      // 1. Deep starry aurora parchment background
      const bg = g.createLinearGradient(0, 0, Wp, Hp);
      bg.addColorStop(0, '#071126');
      bg.addColorStop(0.45, '#102242');
      bg.addColorStop(1, '#1a1a3a');
      g.fillStyle = bg;
      g.fillRect(0, 0, Wp, Hp);

      // Soft Aurora ribbons across header
      const drawRibbon = (yBase, c1, c2) => {
        const ag = g.createLinearGradient(0, yBase - 90, 0, yBase + 110);
        ag.addColorStop(0, 'rgba(0,0,0,0)');
        ag.addColorStop(0.5, c1);
        ag.addColorStop(0.75, c2);
        ag.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = ag;
        g.beginPath();
        g.moveTo(0, yBase + 110);
        for (let x = 0; x <= Wp; x += 32) {
          g.lineTo(x, yBase + Math.sin(x * 0.0045) * 34 + Math.cos(x * 0.009) * 16);
        }
        g.lineTo(Wp, yBase + 110);
        g.closePath();
        g.fill();
      };
      drawRibbon(140, 'rgba(56, 224, 186, 0.28)', 'rgba(56, 189, 248, 0.14)');
      drawRibbon(195, 'rgba(168, 120, 250, 0.22)', 'rgba(250, 204, 118, 0.12)');

      // Delicate starfield
      for (let i = 0; i < 160; i++) {
        const sx = ((i * 197.3) % Wp);
        const sy = ((i * 113.7) % Hp);
        g.fillStyle = `rgba(255, 248, 224, ${0.22 + (i % 5) * 0.14})`;
        g.beginPath();
        g.arc(sx, sy, safeR(0.8 + (i % 4) * 0.55), 0, Math.PI * 2);
        g.fill();
      }

      // Double museum gold frame
      g.strokeStyle = 'rgba(246, 211, 139, 0.58)';
      g.lineWidth = 3;
      g.strokeRect(36, 36, Wp - 72, Hp - 72);
      g.strokeStyle = 'rgba(246, 211, 139, 0.24)';
      g.lineWidth = 1.5;
      g.strokeRect(48, 48, Wp - 96, Hp - 96);

      // Header typography
      const tier = getTier();
      const perfectCnt = getPerfectCount();
      g.textAlign = 'center';
      g.fillStyle = '#fde6a2';
      g.font = '700 19px ui-monospace, SFMono-Regular, Menlo, monospace';
      g.fillText('SKY DRIFT · AURORA PILGRIMAGE  ·  5-CITY POSTCARD JOURNAL', Wp / 2, 102);

      g.fillStyle = '#fff9ec';
      g.font = '700 46px "Songti SC", "Noto Serif CJK SC", Georgia, serif';
      g.fillText('《云海漫游 · 极光巡礼》五城实拍明信片光之手账', Wp / 2, 162);

      g.fillStyle = 'rgba(226, 236, 250, 0.85)';
      g.font = '500 21px "PingFang SC", -apple-system, sans-serif';
      g.fillText(
        `${tier.badge}   ·   一次共鸣光翼 ${perfectCnt}/5   ·   光翼 Lv.${getWingLevel()}   ·   星光 ${starlightCount} 枚`,
        Wp / 2,
        208
      );

      // Draw 5 polaroid postcard cards (3 top row + 2 bottom row with editorial note card)
      const cardW = 540;
      const cardH = 382;
      const photoH = 264;
      const positions = [
        { x: 110, y: 258 },
        { x: 690, y: 258 },
        { x: 1270, y: 258 },
        { x: 250, y: 688 },
        { x: 830, y: 688 },
      ];

      REALMS.forEach((r, i) => {
        const pos = positions[i];
        const im = imgs[i];
        const st = realmState[i];

        // Polaroid shadow & ivory paper card
        g.save();
        g.shadowColor = 'rgba(0, 0, 0, 0.42)';
        g.shadowBlur = 26;
        g.shadowOffsetY = 12;
        g.fillStyle = '#fcf8ef';
        g.fillRect(pos.x, pos.y, cardW, cardH);
        g.restore();

        g.strokeStyle = st.perfect ? '#dca43d' : '#c9bca6';
        g.lineWidth = st.perfect ? 3 : 2;
        g.strokeRect(pos.x, pos.y, cardW, cardH);

        // Smart cover-crop using travel.json focal coordinates
        const px = pos.x + 18;
        const py = pos.y + 18;
        const pw = cardW - 36;
        const ph = photoH;
        g.fillStyle = '#18263f';
        g.fillRect(px, py, pw, ph);

        if (im && im.naturalWidth > 0 && im.naturalHeight > 0) {
          const ir = im.naturalWidth / im.naturalHeight;
          const tr = pw / ph;
          let sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight;
          if (ir > tr) {
            sw = sh * tr;
            sx = (im.naturalWidth - sw) * r.cropX;
          } else {
            sh = sw / tr;
            sy = (im.naturalHeight - sh) * r.cropY;
          }
          g.drawImage(im, sx, sy, sw, sh, px, py, pw, ph);
        }

        // Card captions
        g.textAlign = 'left';
        g.fillStyle = '#251d14';
        g.font = '700 24px "Songti SC", "Noto Serif CJK SC", Georgia, serif';
        g.fillText(`${r.icon} ${r.name}`, px + 2, py + ph + 38);

        g.textAlign = 'right';
        g.fillStyle = st.perfect ? '#a46c12' : '#4a6e67';
        g.font = '700 16px "PingFang SC", sans-serif';
        g.fillText(st.perfect ? '👑 一次共鸣' : '✦ 已唤醒', pos.x + cardW - 20, py + ph + 36);

        g.textAlign = 'left';
        g.fillStyle = '#6b5c4c';
        g.font = '500 16px "PingFang SC", sans-serif';
        g.fillText(r.caption, px + 2, py + ph + 70);
      });

      // Right-bottom poetic wax-seal colophon card (fills 6th slot harmoniously!)
      const cx = 1410;
      const cy = 688;
      const cw = 400;
      const ch = 382;
      g.fillStyle = 'rgba(255, 248, 232, 0.08)';
      g.fillRect(cx, cy, cw, ch);
      g.strokeStyle = 'rgba(246, 211, 139, 0.5)';
      g.lineWidth = 2;
      g.strokeRect(cx, cy, cw, ch);

      // Rank wax seal circle
      g.fillStyle = tier.stampBg;
      g.beginPath();
      g.arc(cx + cw / 2, cy + 92, safeR(48), 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#fff3cf';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(cx + cw / 2, cy + 92, safeR(41), 0, Math.PI * 2);
      g.stroke();

      g.textAlign = 'center';
      g.fillStyle = '#fff9ec';
      g.font = '800 28px ui-monospace, monospace';
      g.fillText(tier.id, cx + cw / 2, cy + 96);
      g.font = '600 13px "PingFang SC", sans-serif';
      g.fillText(tier.stampText, cx + cw / 2, cy + 116);

      g.fillStyle = '#fde8a8';
      g.font = '700 24px "Songti SC", Georgia, serif';
      g.fillText('一期一会 · 彼此照亮', cx + cw / 2, cy + 196);

      g.fillStyle = 'rgba(235, 241, 252, 0.85)';
      g.font = '400 17px "PingFang SC", sans-serif';
      const lines = [
        '从落基雪峰的北极光到京都红枫，',
        '从巴黎塞纳晚霞、伊犁漫天银河，',
        '到哥德堡雪夜里亮起的暖黄木屋。',
        '谢谢你陪阿蓝重新飞过这片山河。',
      ];
      lines.forEach((ln, li) => g.fillText(ln, cx + cw / 2, cy + 238 + li * 28));

      // Footer
      g.fillStyle = 'rgba(246, 211, 139, 0.72)';
      g.font = '600 16px ui-monospace, SFMono-Regular, Menlo, monospace';
      g.fillText(
        `ALAN'S ARCADE · LIANGJING.ME · ${new Date().toISOString().slice(0, 10)}`,
        Wp / 2,
        Hp - 64
      );

      try {
        const a = document.createElement('a');
        a.href = off.toDataURL('image/png');
        a.download = `alan-sky-drift-journal-${tier.id.toLowerCase()}.png`;
        a.click();
        showToast('📥 5 城实拍明信片光之手账 PNG 已开始下载！', false, 3600);
      } catch {
        showToast('手账绘制完成，请稍后重试导出。', true, 3000);
      }

      if (btn) {
        btn.disabled = false;
        btn.textContent = '📥 导出 5 城实拍明信片光之手账 PNG';
      }
    });
  }

  // ---------- 2.5D Atmospheric Canvas Renderer ----------
  function drawCloudSea(r, t, waterY) {
    ctx.save();
    clouds.forEach((cl, idx) => {
      const cx = ((cl.x - scrollX * (0.14 + (idx % 3) * 0.04)) % (W + 260) + (W + 260)) % (W + 260) - 130;
      const cy = waterY * cl.yFrac + Math.sin(time * 0.45 + idx) * 6;
      const alpha = 0.14 + 0.18 * t;
      const col = mixRgbArr(r.cloudTintDormant, r.cloudTintAwake, t, alpha);
      const rim = mixRgbArr(r.cloudTintDormant, [255, 248, 228], t, alpha * 0.65);

      ctx.fillStyle = col;
      for (let p = 0; p < cl.puffs; p++) {
        const ox = (p - (cl.puffs - 1) / 2) * (cl.rx * 0.56);
        const oy = -Math.abs(p - (cl.puffs - 1) / 2) * 3 + (p % 2 === 0 ? -5 : 3);
        const prx = safeR(cl.rx * (0.58 - Math.abs(p - 1.2) * 0.08));
        const pry = safeR(cl.ry * (0.95 - (p % 2) * 0.15));
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, prx, pry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Top sunlit/aurora rim highlight
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.ellipse(cx, cy - cl.ry * 0.32, safeR(cl.rx * 0.52), safeR(cl.ry * 0.32), 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawAuroraCurtains(intensity, waterY, baseYFrac = 0.14, style = 'banff') {
    if (intensity <= 0.02) return;
    ctx.save();
    const layers = style === 'banff'
      ? [
        { yOff: 0.08, amp: 24, freq: 0.0068, spd: 0.85, cTop: [46, 245, 192], cMid: [56, 189, 248], h: 0.36, a: 0.52 },
        { yOff: 0.15, amp: 20, freq: 0.0095, spd: -0.62, cTop: [168, 108, 255], cMid: [52, 211, 153], h: 0.30, a: 0.38 },
      ]
      : [
        { yOff: baseYFrac, amp: 16, freq: 0.0075, spd: 0.7, cTop: [255, 224, 130], cMid: [88, 228, 200], h: 0.24, a: 0.25 },
      ];

    layers.forEach((ly, li) => {
      const topY = H * ly.yOff;
      const botY = Math.min(waterY, H * (ly.yOff + ly.h));
      const ag = ctx.createLinearGradient(0, topY - 24, 0, botY);
      ag.addColorStop(0, `rgba(${ly.cTop[0]},${ly.cTop[1]},${ly.cTop[2]},0)`);
      ag.addColorStop(0.35, `rgba(${ly.cTop[0]},${ly.cTop[1]},${ly.cTop[2]},${ly.a * intensity})`);
      ag.addColorStop(0.7, `rgba(${ly.cMid[0]},${ly.cMid[1]},${ly.cMid[2]},${ly.a * 0.55 * intensity})`);
      ag.addColorStop(1, `rgba(${ly.cMid[0]},${ly.cMid[1]},${ly.cMid[2]},0)`);

      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, botY);
      for (let x = 0; x <= W + 24; x += 18) {
        const wave = Math.sin(x * ly.freq + time * ly.spd + li * 2.1) * ly.amp
          + Math.cos(x * ly.freq * 2.1 - time * 0.48) * (ly.amp * 0.45);
        ctx.lineTo(x, topY + wave);
      }
      ctx.lineTo(W + 24, botY);
      ctx.closePath();
      ctx.fill();

      // Vertical shimmering light curtains
      const step = Math.max(26, Math.floor(W / 24));
      for (let x = 0; x <= W; x += step) {
        const sx = x + Math.sin(time * 0.6 + x * 0.02 + li) * 8;
        const yCrest = topY + Math.sin(sx * ly.freq + time * ly.spd + li * 2.1) * ly.amp;
        const streakA = (0.06 + 0.12 * (0.5 + 0.5 * Math.sin(time * 2.2 + x * 0.05 + li))) * intensity;
        const sg = ctx.createLinearGradient(sx, yCrest - 12, sx, yCrest + H * 0.22);
        sg.addColorStop(0, `rgba(${ly.cTop[0]},${ly.cTop[1]},${ly.cTop[2]},0)`);
        sg.addColorStop(0.4, `rgba(${ly.cTop[0]},${ly.cTop[1]},${ly.cTop[2]},${streakA})`);
        sg.addColorStop(1, `rgba(${ly.cMid[0]},${ly.cMid[1]},${ly.cMid[2]},0)`);
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 5, yCrest - 12, 10, H * 0.24);
      }
    });
    ctx.restore();
  }

  function drawStarfield(alphaScale, dense = false) {
    const count = dense ? stars.length : 72;
    for (let i = 0; i < count; i++) {
      const s = stars[i];
      const sx = s.nx * W;
      const sy = s.ny * H;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      const a = clamp(tw * alphaScale, 0, 1);
      ctx.fillStyle = s.warm ? `rgba(255, 232, 178, ${a})` : `rgba(235, 246, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(sx, sy, safeR(s.r), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- Biome 1: Banff · Rocky Aurora Waterfall ----
  function drawBanffLandscape(t, waterY) {
    drawStarfield(0.28 + 0.72 * t, true);
    drawAuroraCurtains(0.1 + 0.9 * t, waterY, 0.08, 'banff');

    // Far jagged Rocky peaks (0.14x)
    const farOff = (scrollX * 0.14) % 420;
    ctx.save();
    ctx.fillStyle = mixHex('#283447', '#132e48', t);
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = -420; x <= W + 420; x += 105) {
      const px = x - farOff;
      const peakY = H * (0.25 + (Math.abs(Math.sin(x * 0.015)) * 0.16));
      ctx.lineTo(px, peakY);
      ctx.lineTo(px + 52, peakY + 56);
    }
    ctx.lineTo(W + 420, waterY);
    ctx.closePath();
    ctx.fill();

    // Snow caps with aurora-cyan rim light
    for (let x = -420; x <= W + 420; x += 105) {
      const px = x - farOff;
      const peakY = H * (0.25 + (Math.abs(Math.sin(x * 0.015)) * 0.16));
      ctx.fillStyle = mixHex('#9aa7b8', '#dff8f5', t);
      ctx.beginPath();
      ctx.moveTo(px, peakY);
      ctx.lineTo(px - 26, peakY + 34);
      ctx.lineTo(px - 4, peakY + 26);
      ctx.lineTo(px + 12, peakY + 36);
      ctx.lineTo(px + 28, peakY + 29);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    drawCloudSea(REALMS[0], t, waterY);

    // Mid rocky cliff & luminous cascading glacial waterfall (0.34x)
    const midSpan = 480;
    const midOff = (scrollX * 0.34) % midSpan;
    for (let k = -1; k <= Math.ceil(W / midSpan) + 1; k++) {
      const bx = k * midSpan - midOff;
      // Dark rocky cliff mass
      ctx.fillStyle = mixHex('#2b3646', '#112a3d', t);
      ctx.beginPath();
      ctx.moveTo(bx - 20, waterY);
      ctx.lineTo(bx + 70, waterY - 102);
      ctx.lineTo(bx + 185, waterY - 94);
      ctx.lineTo(bx + 265, waterY - 58);
      ctx.lineTo(bx + 340, waterY);
      ctx.closePath();
      ctx.fill();

      // Cascading Glowing Glacial Waterfall
      const wx = bx + 132;
      const topY = waterY - 96;
      const wfGrad = ctx.createLinearGradient(wx, topY, wx, waterY);
      wfGrad.addColorStop(0, `rgba(232, 252, 255, ${0.32 + 0.65 * t})`);
      wfGrad.addColorStop(0.5, `rgba(116, 238, 224, ${0.26 + 0.62 * t})`);
      wfGrad.addColorStop(1, `rgba(214, 248, 255, ${0.22 + 0.55 * t})`);
      ctx.fillStyle = wfGrad;
      ctx.beginPath();
      ctx.moveTo(wx - 9, topY);
      ctx.quadraticCurveTo(wx + 2, topY + 42, wx + 18, waterY);
      ctx.lineTo(wx - 16, waterY);
      ctx.quadraticCurveTo(wx - 12, topY + 45, wx - 9, topY);
      ctx.closePath();
      ctx.fill();

      // Animated falling water sheen streaks
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.18 + 0.55 * t})`;
      ctx.lineWidth = 1.6;
      for (let s = 0; s < 4; s++) {
        const prog = ((time * 1.45 + s * 0.25 + k * 0.13) % 1);
        const sy = lerp(topY + 4, waterY - 12, prog);
        const sx = wx - 5 + s * 4.5 + prog * 4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 1, Math.min(waterY, sy + 18));
        ctx.stroke();
      }

      // Glowing splash mist plume at lake level
      const mistR = safeR(46 + Math.sin(time * 2.4 + k) * 5);
      const mg = ctx.createRadialGradient(wx + 2, waterY - 4, 2, wx + 2, waterY - 4, mistR);
      mg.addColorStop(0, `rgba(220, 255, 250, ${0.28 + 0.55 * t})`);
      mg.addColorStop(0.55, `rgba(98, 230, 212, ${0.12 + 0.28 * t})`);
      mg.addColorStop(1, 'rgba(98, 230, 212, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(wx + 2, waterY - 3, mistR, safeR(15), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Foreground layered evergreen pine forest silhouette (0.52x)
    const pineSpan = 160;
    const pineOff = (scrollX * 0.52) % pineSpan;
    ctx.fillStyle = mixHex('#1e2836', '#0b292e', t);
    for (let x = -pineSpan; x <= W + pineSpan; x += 26) {
      const px = x - pineOff;
      const h = 28 + (Math.abs(Math.sin(x * 0.17)) * 34);
      ctx.beginPath();
      ctx.moveTo(px, waterY - h);
      ctx.lineTo(px - 12, waterY + 2);
      ctx.lineTo(px + 12, waterY + 2);
      ctx.closePath();
      ctx.fill();
    }
  }

  // ---- Biome 2: Kyoto · Senbon Torii & Crimson Maples ----
  function drawKyotoLandscape(t, waterY) {
    // Twilight stars in upper sky
    drawStarfield(0.18 + 0.35 * t, false);

    // Warm Sunset Orb & Dusk Glow
    const sunX = W * 0.72;
    const sunY = H * 0.42;
    const sunR = safeR(115 + 35 * t);
    const sg = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, sunR);
    sg.addColorStop(0, `rgba(255, 240, 198, ${0.28 + 0.72 * t})`);
    sg.addColorStop(0.34, `rgba(255, 166, 102, ${0.16 + 0.48 * t})`);
    sg.addColorStop(1, 'rgba(255, 120, 88, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Distant Arashiyama rolling hills (0.14x)
    const farOff = (scrollX * 0.14) % 360;
    ctx.fillStyle = mixHex('#383042', '#4a1f45', t);
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = -360; x <= W + 360; x += 28) {
      const y = waterY - 90 - Math.sin((x + farOff) * 0.011) * 38 - Math.cos((x + farOff) * 0.023) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 360, waterY);
    ctx.closePath();
    ctx.fill();

    drawCloudSea(REALMS[1], t, waterY);

    // Five-Story Pagoda (五重塔) silhouette on hillside (0.28x)
    const pagSpan = 560;
    const pagOff = (scrollX * 0.28) % pagSpan;
    for (let k = -1; k <= Math.ceil(W / pagSpan) + 1; k++) {
      const px = k * pagSpan - pagOff + 250;
      const baseY = waterY - 22;
      ctx.fillStyle = mixHex('#2f2736', '#2b1229', t);
      // Spire finial
      ctx.fillRect(px - 1.5, baseY - 148, 3, 28);
      // 5 tiered curved pagoda roofs
      for (let tier = 0; tier < 5; tier++) {
        const ty = baseY - 24 - tier * 20;
        const rw = 36 - tier * 4.5;
        ctx.fillStyle = mixHex('#312938', '#2f132c', t);
        ctx.fillRect(px - rw * 0.45, ty - 11, rw * 0.9, 13);
        // Curved upturned eaves
        ctx.beginPath();
        ctx.moveTo(px - rw, ty - 8);
        ctx.quadraticCurveTo(px, ty - 19, px + rw, ty - 8);
        ctx.lineTo(px + rw * 0.78, ty - 2);
        ctx.lineTo(px - rw * 0.78, ty - 2);
        ctx.closePath();
        ctx.fill();
        // Warm glowing paper windows under eaves when awakened
        if (t > 0.15) {
          ctx.fillStyle = `rgba(255, 210, 118, ${0.55 * t})`;
          ctx.fillRect(px - 4, ty - 6, 8, 5);
        }
      }
    }

    // Rhythmic Senbon Torii Corridor + Progressive Glowing Stone Lanterns (0.48x)
    ctx.fillStyle = mixHex('#38313d', '#421629', t);
    ctx.fillRect(0, waterY - 16, W, 18);

    const toriiSpan = 168;
    const toriiOff = (scrollX * 0.48) % toriiSpan;
    const vermilion = mixHex('#665c6b', '#dc2638', t);
    const darkCap = mixHex('#2e2833', '#1c1219', t);

    for (let k = -1; k <= Math.ceil(W / toriiSpan) + 1; k++) {
      const tx = k * toriiSpan - toriiOff;
      // Draw a nested receding pair of vermilion Torii gates for depth!
      for (let d = 1; d >= 0; d--) {
        const sc = d === 0 ? 1 : 0.78;
        const gx = tx + d * 24;
        const gy = waterY - 14 - d * 6;
        const gw = 66 * sc;
        const gh = 68 * sc;

        ctx.fillStyle = d === 0 ? vermilion : mixHex('#514957', '#a31b2c', t);
        ctx.fillRect(gx + 10 * sc, gy - gh, 7.5 * sc, gh);
        ctx.fillRect(gx + gw - 17.5 * sc, gy - gh, 7.5 * sc, gh);
        ctx.fillRect(gx + 4 * sc, gy - gh + 12 * sc, gw - 8 * sc, 6 * sc);

        // Curved kasagi top lintel
        ctx.fillStyle = darkCap;
        ctx.beginPath();
        ctx.moveTo(gx - 4 * sc, gy - gh - 2 * sc);
        ctx.quadraticCurveTo(gx + gw * 0.5, gy - gh - 12 * sc, gx + gw + 4 * sc, gy - gh - 2 * sc);
        ctx.lineTo(gx + gw, gy - gh + 5 * sc);
        ctx.lineTo(gx, gy - gh + 5 * sc);
        ctx.closePath();
        ctx.fill();
      }

      // Stone Lantern lighting up progressively across the screen!
      const lx = tx + 118;
      const ly = waterY - 14;
      const lanternLit = clamp((t - (Math.abs(k % 3) * 0.14)) * 1.4, 0, 1);
      ctx.fillStyle = mixHex('#6b6470', '#8c7a6e', t);
      ctx.fillRect(lx + 2, ly - 15, 7, 15);
      ctx.fillRect(lx - 1, ly - 26, 13, 11);
      ctx.beginPath();
      ctx.moveTo(lx - 6, ly - 25);
      ctx.lineTo(lx + 5.5, ly - 35);
      ctx.lineTo(lx + 17, ly - 25);
      ctx.closePath();
      ctx.fill();

      if (lanternLit > 0.05) {
        const lg = ctx.createRadialGradient(lx + 5.5, ly - 21, 1, lx + 5.5, ly - 21, safeR(26 * lanternLit));
        lg.addColorStop(0, `rgba(255, 244, 180, ${0.95 * lanternLit})`);
        lg.addColorStop(0.45, `rgba(255, 178, 66, ${0.42 * lanternLit})`);
        lg.addColorStop(1, 'rgba(255, 178, 66, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx + 5.5, ly - 21, safeR(26 * lanternLit), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 236, 148, ${lanternLit})`;
        ctx.fillRect(lx + 2, ly - 24, 7, 7);
      }
    }
  }

  // ---- Biome 3: Paris · Seine Twilight & Eiffel Searchlight ----
  function drawParisLandscape(t, waterY) {
    drawStarfield(0.15 + 0.42 * t, false);

    // Rose-gold setting sun behind clouds
    const sunX = W * 0.30;
    const sunY = H * 0.46;
    const sunR = safeR(128 + 30 * t);
    const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, sunR);
    sg.addColorStop(0, `rgba(255, 245, 214, ${0.32 + 0.68 * t})`);
    sg.addColorStop(0.42, `rgba(255, 174, 146, ${0.15 + 0.48 * t})`);
    sg.addColorStop(1, 'rgba(214, 120, 126, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    drawCloudSea(REALMS[2], t, waterY);

    // Hero Detailed Eiffel Tower (gentle parallax 0.22x so always prominent in view)
    const towerSpan = Math.max(W + 140, 620);
    const towerOff = (scrollX * 0.22) % towerSpan;
    for (let k = -1; k <= 1; k++) {
      const ex = k * towerSpan - towerOff + W * 0.64;
      if (ex < -140 || ex > W + 140) continue;
      const baseY = waterY - 12;
      const th = Math.min(H * 0.56, 228);
      const topY = baseY - th;

      // Rotating volumetric summit searchlight cone when awakened!
      if (t > 0.08) {
        const sweepAngle = Math.sin(time * 0.85) * 0.55 - 0.15;
        ctx.save();
        ctx.translate(ex, topY + 6);
        [-1, 1].forEach(dir => {
          ctx.save();
          ctx.rotate(dir === 1 ? sweepAngle : Math.PI - sweepAngle);
          const beamLen = W * 0.52;
          const bg = ctx.createLinearGradient(0, 0, beamLen, 0);
          bg.addColorStop(0, `rgba(255, 244, 196, ${0.42 * t})`);
          bg.addColorStop(0.45, `rgba(255, 224, 148, ${0.14 * t})`);
          bg.addColorStop(1, 'rgba(255, 224, 148, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(0, -2);
          ctx.lineTo(beamLen, -32);
          ctx.lineTo(beamLen, 32);
          ctx.lineTo(0, 2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      }

      // Parabolic Eiffel silhouette + lattice trusses
      const ironCol = mixHex('#3c4154', '#2e1d38', t);
      ctx.fillStyle = ironCol;
      ctx.strokeStyle = ironCol;

      // Left & right sweeping curved legs
      ctx.beginPath();
      ctx.moveTo(ex - 48, baseY);
      ctx.quadraticCurveTo(ex - 16, baseY - th * 0.45, ex - 5, topY + 18);
      ctx.lineTo(ex + 5, topY + 18);
      ctx.quadraticCurveTo(ex + 16, baseY - th * 0.45, ex + 48, baseY);
      ctx.lineTo(ex + 28, baseY);
      ctx.quadraticCurveTo(ex + 16, baseY - 36, ex, baseY - 38);
      ctx.quadraticCurveTo(ex - 16, baseY - 36, ex - 28, baseY);
      ctx.closePath();
      ctx.fill();

      // Spire + summit lantern
      ctx.fillRect(ex - 1.5, topY - 12, 3, 30);

      // 1st & 2nd Observation decks
      ctx.fillRect(ex - 30, baseY - th * 0.27, 60, 6);
      ctx.fillRect(ex - 19, baseY - th * 0.52, 38, 5);
      ctx.fillRect(ex - 9, topY + 16, 18, 4);

      // Delicate warm lattice lines & hourly champagne sparkles when awakened
      if (t > 0.1) {
        ctx.strokeStyle = `rgba(255, 214, 146, ${0.42 * t})`;
        ctx.lineWidth = 1;
        for (let lv = 0; lv < 7; lv++) {
          const ly = baseY - 40 - lv * ((th - 60) / 7);
          const halfW = lerp(24, 5, lv / 7);
          ctx.beginPath();
          ctx.moveTo(ex - halfW, ly);
          ctx.lineTo(ex + halfW, ly - 12);
          ctx.moveTo(ex + halfW, ly);
          ctx.lineTo(ex - halfW, ly - 12);
          ctx.stroke();
        }
        // Twinkling Eiffel glitter bulbs
        for (let sp = 0; sp < 14; sp++) {
          const frac = (sp + 0.5) / 14;
          const sy = lerp(baseY - 24, topY + 22, frac);
          const halfW = lerp(26, 4, frac);
          const sx = ex + Math.sin(sp * 3.7) * halfW;
          const blink = 0.5 + 0.5 * Math.sin(time * 7.5 + sp * 2.3);
          if (blink > 0.6) {
            ctx.fillStyle = `rgba(255, 250, 220, ${(blink - 0.5) * 1.9 * t})`;
            ctx.beginPath();
            ctx.arc(sx, sy, safeR(2.0), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // Haussmann rooftops & arched Pont stone bridge silhouette (0.44x)
    const bridgeSpan = 260;
    const bridgeOff = (scrollX * 0.44) % bridgeSpan;
    ctx.fillStyle = mixHex('#303547', '#261a36', t);
    for (let k = -1; k <= Math.ceil(W / bridgeSpan) + 1; k++) {
      const bx = k * bridgeSpan - bridgeOff;
      // Haussmann block silhouettes
      ctx.fillRect(bx + 8, waterY - 44, 54, 34);
      ctx.fillRect(bx + 70, waterY - 54, 46, 44);
      ctx.fillRect(bx + 178, waterY - 40, 62, 30);
      // Warm apartment window specks
      if (t > 0.15) {
        ctx.fillStyle = `rgba(255, 218, 138, ${0.65 * t})`;
        for (let w = 0; w < 4; w++) {
          ctx.fillRect(bx + 16 + w * 11, waterY - 36, 4, 6);
          ctx.fillRect(bx + 78 + w * 9, waterY - 44, 4, 6);
        }
        ctx.fillStyle = mixHex('#303547', '#261a36', t);
      }
      // Arched Seine stone bridge & glowing bridge lamps
      ctx.fillRect(bx, waterY - 14, bridgeSpan, 8);
      ctx.beginPath();
      ctx.arc(bx + 65, waterY + 2, safeR(28), Math.PI, 0);
      ctx.arc(bx + 195, waterY + 2, safeR(28), Math.PI, 0);
      ctx.fillStyle = mixHex('#4a5068', '#8a526e', t);
      ctx.fill();
      ctx.fillStyle = mixHex('#303547', '#261a36', t);

      if (t > 0.12) {
        [bx + 32, bx + 130, bx + 228].forEach(lx => {
          const lg = ctx.createRadialGradient(lx, waterY - 18, 1, lx, waterY - 18, safeR(14 * t));
          lg.addColorStop(0, `rgba(255, 238, 172, ${0.9 * t})`);
          lg.addColorStop(1, 'rgba(255, 200, 120, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(lx, waterY - 18, safeR(14 * t), 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }
  }

  // ---- Biome 4: Xinjiang · Ili Starry Steppe & Tianshan ----
  function drawXinjiangLandscape(t, waterY) {
    // Sweeping Diagonal Milky Way Galaxy!
    if (t > 0.04) {
      ctx.save();
      ctx.translate(W * 0.52, H * 0.28);
      ctx.rotate(-0.34);
      const mw = ctx.createLinearGradient(0, -76, 0, 76);
      mw.addColorStop(0, 'rgba(56, 189, 248, 0)');
      mw.addColorStop(0.32, `rgba(116, 185, 255, ${0.18 * t})`);
      mw.addColorStop(0.5, `rgba(224, 242, 254, ${0.26 * t})`);
      mw.addColorStop(0.68, `rgba(167, 139, 250, ${0.16 * t})`);
      mw.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = mw;
      ctx.fillRect(-W * 0.8, -76, W * 1.6, 152);
      ctx.restore();
    }

    drawStarfield(0.3 + 0.7 * t, true);

    // Occasional shooting stars in the Ili galaxy!
    if (t > 0.25 && shootingStars.length < 2 && Math.random() < 0.012) {
      shootingStars.push({
        x: W * (0.3 + Math.random() * 0.65),
        y: H * (0.04 + Math.random() * 0.22),
        vx: -260 - Math.random() * 140,
        vy: 90 + Math.random() * 55,
        life: 0.75,
        maxLife: 0.75,
      });
    }
    shootingStars.forEach(ss => {
      const a = clamp(ss.life / ss.maxLife, 0, 1) * t;
      ctx.save();
      const sg = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 0.16, ss.y - ss.vy * 0.16);
      sg.addColorStop(0, `rgba(255, 252, 232, ${a})`);
      sg.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 0.16, ss.y - ss.vy * 0.16);
      ctx.stroke();
      ctx.restore();
    });

    // Far Tianshan Snowline Peaks (0.14x)
    const farOff = (scrollX * 0.14) % 440;
    ctx.fillStyle = mixHex('#2e3c4f', '#153457', t);
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = -440; x <= W + 440; x += 110) {
      const px = x - farOff;
      const py = H * (0.30 + Math.abs(Math.sin(x * 0.011)) * 0.15);
      ctx.lineTo(px, py);
      ctx.lineTo(px + 55, py + 44);
    }
    ctx.lineTo(W + 440, waterY);
    ctx.closePath();
    ctx.fill();

    // Glowing silver-gold snowline caps
    ctx.fillStyle = mixHex('#9eabb9', '#e8f4fc', t);
    for (let x = -440; x <= W + 440; x += 110) {
      const px = x - farOff;
      const py = H * (0.30 + Math.abs(Math.sin(x * 0.011)) * 0.15);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 22, py + 24);
      ctx.lineTo(px + 4, py + 18);
      ctx.lineTo(px + 24, py + 25);
      ctx.closePath();
      ctx.fill();
    }

    drawCloudSea(REALMS[3], t, waterY);

    // 2 Undulating Ili Grassland Hills + Slender Tianshan Spruces (0.32x & 0.50x)
    const hillColors = [
      mixHex('#3a4857', '#134a47', t),
      mixHex('#455360', '#1d6856', t),
    ];
    hillColors.forEach((col, hi) => {
      const spd = hi === 0 ? 0.30 : 0.48;
      const baseOff = hi === 0 ? 52 : 24;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      for (let x = 0; x <= W + 20; x += 18) {
        const y = waterY - baseOff
          - Math.sin((x + scrollX * spd) * (0.008 + hi * 0.004) + hi * 2) * (24 - hi * 6)
          - Math.cos((x + scrollX * spd) * 0.018) * 7;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 20, waterY);
      ctx.closePath();
      ctx.fill();
    });

    // Slender Tianshan Spruce clusters & cozy tiny distant nomad yurt glow
    const spSpan = 240;
    const spOff = (scrollX * 0.48) % spSpan;
    for (let k = -1; k <= Math.ceil(W / spSpan) + 1; k++) {
      const bx = k * spSpan - spOff;
      [18, 34, 48, 178, 194].forEach((ox, si) => {
        const tx = bx + ox;
        const groundY = waterY - 22 - Math.sin((tx + scrollX * 0.48) * 0.012 + 2) * 16;
        const sh = 24 + (si % 3) * 11;
        ctx.fillStyle = mixHex('#232e3b', '#0d362f', t);
        ctx.beginPath();
        ctx.moveTo(tx, groundY - sh);
        ctx.lineTo(tx - 6.5, groundY + 4);
        ctx.lineTo(tx + 6.5, groundY + 4);
        ctx.closePath();
        ctx.fill();
      });

      // Tiny warm Kazakh yurt silhouette on meadow
      const yx = bx + 114;
      const yy = waterY - 22 - Math.sin((yx + scrollX * 0.48) * 0.012 + 2) * 16;
      ctx.fillStyle = mixHex('#7c8794', '#e8ece6', t);
      ctx.beginPath();
      ctx.arc(yx, yy, safeR(11), Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      if (t > 0.15) {
        ctx.fillStyle = `rgba(255, 212, 118, ${0.85 * t})`;
        ctx.fillRect(yx - 2.5, yy - 6, 5, 6);
      }
    }
  }

  // ---- Biome 5: Gothenburg · Snowy Nordic Fjord Cabins ----
  function drawGothenburgLandscape(t, waterY) {
    drawStarfield(0.22 + 0.65 * t, true);

    // Serene Nordic Full Moon + Double Ice Halo
    const mx = W * 0.76;
    const my = H * 0.22;
    const haloR = safeR(88 + 26 * t);
    const hg = ctx.createRadialGradient(mx, my, 12, mx, my, haloR);
    hg.addColorStop(0, `rgba(248, 252, 255, ${0.42 + 0.58 * t})`);
    hg.addColorStop(0.32, `rgba(182, 218, 252, ${0.18 + 0.32 * t})`);
    hg.addColorStop(1, 'rgba(130, 180, 235, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(mx, my, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(252, 254, 255, ${0.65 + 0.35 * t})`;
    ctx.beginPath();
    ctx.arc(mx, my, safeR(18), 0, Math.PI * 2);
    ctx.fill();

    // Distant snowy Nordic fjord headlands (0.15x)
    const farOff = (scrollX * 0.15) % 400;
    ctx.fillStyle = mixHex('#232e40', '#162b4a', t);
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = -400; x <= W + 400; x += 40) {
      const y = waterY - 72 - Math.sin((x + farOff) * 0.01) * 32 - Math.cos((x + farOff) * 0.025) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 400, waterY);
    ctx.closePath();
    ctx.fill();

    drawCloudSea(REALMS[4], t, waterY);

    // Snowy Fjord Shoreline + Steep-Gabled Nordic Wooden Cabins (0.44x)
    ctx.fillStyle = mixHex('#7c8b9e', '#d6e7f7', t);
    ctx.fillRect(0, waterY - 15, W, 17);

    const vilSpan = 300;
    const vilOff = (scrollX * 0.44) % vilSpan;
    for (let k = -1; k <= Math.ceil(W / vilSpan) + 1; k++) {
      const bx = k * vilSpan - vilOff;

      // Subtle moored vintage ship mast silhouette at the Gothenburg pier!
      const sx = bx + 266;
      ctx.strokeStyle = mixHex('#3e4c5e', '#334d6e', t);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, waterY - 10);
      ctx.lineTo(sx, waterY - 64);
      ctx.moveTo(sx - 10, waterY - 46);
      ctx.lineTo(sx + 10, waterY - 46);
      ctx.stroke();

      // Snow-covered pines flanking the cabins
      [14, 152, 232].forEach((ox, pi) => {
        const px = bx + ox;
        const ph = 42 + (pi % 2) * 14;
        ctx.fillStyle = mixHex('#293647', '#133542', t);
        ctx.beginPath();
        ctx.moveTo(px, waterY - 12 - ph);
        ctx.lineTo(px - 13, waterY - 12);
        ctx.lineTo(px + 13, waterY - 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = mixHex('#b8c6d6', '#f2f8ff', t);
        ctx.beginPath();
        ctx.moveTo(px, waterY - 12 - ph);
        ctx.lineTo(px - 6.5, waterY - 12 - ph + 15);
        ctx.lineTo(px + 6.5, waterY - 12 - ph + 15);
        ctx.closePath();
        ctx.fill();
      });

      // Cluster of 3 Steep-Gabled Nordic Wooden Cabins!
      const cabins = [
        { ox: 36, w: 48, h: 32, roofH: 30, col: '#6e342d' },
        { ox: 92, w: 54, h: 38, roofH: 36, col: '#804130' },
        { ox: 170, w: 46, h: 30, roofH: 28, col: '#5c3c36' },
      ];
      cabins.forEach((cb, ci) => {
        const cx = bx + cb.ox;
        const cy = waterY - 13;

        // Gentle chimney smoke curling up when awakened
        if (t > 0.2) {
          for (let sm = 0; sm < 3; sm++) {
            const p = ((time * 0.45 + sm * 0.33 + ci * 0.2) % 1);
            const smX = cx + cb.w * 0.76 + Math.sin(time * 1.4 + sm) * 6 + p * 12;
            const smY = cy - cb.h - cb.roofH * 0.65 - p * 34;
            ctx.fillStyle = `rgba(225, 238, 255, ${(1 - p) * 0.22 * t})`;
            ctx.beginPath();
            ctx.arc(smX, smY, safeR(3 + p * 7), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Timber cabin walls (deep Nordic Falu red / warm cedar)
        ctx.fillStyle = mixHex('#384354', cb.col, t);
        ctx.fillRect(cx, cy - cb.h, cb.w, cb.h);

        // Steep snow-blanketed Nordic gable roof
        ctx.fillStyle = mixHex('#8a99ad', '#eef6ff', t);
        ctx.beginPath();
        ctx.moveTo(cx - 7, cy - cb.h + 2);
        ctx.lineTo(cx + cb.w / 2, cy - cb.h - cb.roofH);
        ctx.lineTo(cx + cb.w + 7, cy - cb.h + 2);
        ctx.closePath();
        ctx.fill();

        // Warm amber-orange hearthlight windows burst ON when awakened!
        const winY = cy - cb.h + 11;
        const winPos = [cx + 9, cx + cb.w - 20];
        winPos.forEach(wx => {
          if (t > 0.08) {
            const wg = ctx.createRadialGradient(wx + 5, winY + 6, 1, wx + 5, winY + 6, safeR(26 * t));
            wg.addColorStop(0, `rgba(255, 212, 108, ${0.82 * t})`);
            wg.addColorStop(0.5, `rgba(255, 158, 62, ${0.3 * t})`);
            wg.addColorStop(1, 'rgba(255, 158, 62, 0)');
            ctx.fillStyle = wg;
            ctx.beginPath();
            ctx.arc(wx + 5, winY + 6, safeR(26 * t), 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(255, 224, 130, ${0.35 + 0.65 * t})`;
          } else {
            ctx.fillStyle = '#1f2938';
          }
          ctx.fillRect(wx, winY, 11, 12);
        });
        // Tiny dormer attic window
        if (t > 0.12) {
          ctx.fillStyle = `rgba(255, 214, 112, ${0.75 * t})`;
          ctx.fillRect(cx + cb.w / 2 - 3.5, cy - cb.h - cb.roofH * 0.45, 7, 7);
        }
      });
    }
  }

  // ---- Water Plane with Real-Time Landmark & Celestial Reflections ----
  function drawWaterPlane(r, t, waterY) {
    const wg = ctx.createLinearGradient(0, waterY, 0, H);
    wg.addColorStop(0, mixHex(r.waterDormant[0], r.waterAwake[0], t));
    wg.addColorStop(1, mixHex(r.waterDormant[1], r.waterAwake[1], t));
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterY, W, H - waterY);

    // Subtle horizon sheen
    ctx.fillStyle = t > 0.1 ? r.mistAwake : r.mistDormant;
    ctx.fillRect(0, waterY - 1, W, 3);

    // Biome-specific mirrored celestial & landmark reflections on water
    ctx.save();
    if (r.id === 'banff' && t > 0.06) {
      const ag = ctx.createLinearGradient(0, waterY, W, waterY);
      ag.addColorStop(0, 'rgba(46, 242, 184, 0)');
      ag.addColorStop(0.35, `rgba(46, 242, 184, ${0.24 * t})`);
      ag.addColorStop(0.7, `rgba(168, 108, 255, ${0.18 * t})`);
      ag.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = ag;
      ctx.fillRect(0, waterY, W, H - waterY);

      // Glacial waterfall shimmer columns reflected in lake
      const midSpan = 480;
      const midOff = (scrollX * 0.34) % midSpan;
      for (let k = -1; k <= Math.ceil(W / midSpan) + 1; k++) {
        const wx = k * midSpan - midOff + 134;
        const wRef = ctx.createLinearGradient(wx, waterY, wx, H);
        wRef.addColorStop(0, `rgba(186, 252, 246, ${0.34 * t})`);
        wRef.addColorStop(0.75, `rgba(98, 232, 212, ${0.08 * t})`);
        wRef.addColorStop(1, 'rgba(98, 232, 212, 0)');
        ctx.fillStyle = wRef;
        ctx.fillRect(wx - 16, waterY, 32, H - waterY);
      }
    } else if (r.id === 'kyoto') {
      const gx = W * 0.72;
      const sg = ctx.createRadialGradient(gx, waterY + 12, 4, gx, waterY + 26, safeR(135));
      sg.addColorStop(0, `rgba(255, 224, 156, ${0.12 + 0.38 * t})`);
      sg.addColorStop(1, 'rgba(255, 166, 102, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(gx, waterY + 20, safeR(135), safeR(38), 0, 0, Math.PI * 2);
      ctx.fill();

      // Stone lantern golden reflections in temple pond
      if (t > 0.1) {
        const toriiSpan = 168;
        const toriiOff = (scrollX * 0.48) % toriiSpan;
        for (let k = -1; k <= Math.ceil(W / toriiSpan) + 1; k++) {
          const lx = k * toriiSpan - toriiOff + 123;
          const lr = ctx.createLinearGradient(lx, waterY, lx, H);
          lr.addColorStop(0, `rgba(255, 210, 108, ${0.32 * t})`);
          lr.addColorStop(0.65, `rgba(235, 92, 68, ${0.1 * t})`);
          lr.addColorStop(1, 'rgba(235, 92, 68, 0)');
          ctx.fillStyle = lr;
          ctx.fillRect(lx - 7, waterY, 14, H - waterY);
        }
      }
    } else if (r.id === 'paris') {
      const gx = W * 0.30;
      const sg = ctx.createRadialGradient(gx, waterY + 12, 4, gx, waterY + 26, safeR(145));
      sg.addColorStop(0, `rgba(255, 228, 164, ${0.14 + 0.42 * t})`);
      sg.addColorStop(1, 'rgba(255, 166, 122, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(gx, waterY + 20, safeR(145), safeR(38), 0, 0, Math.PI * 2);
      ctx.fill();

      // Eiffel Tower inverted golden shimmer on the Seine!
      if (t > 0.08) {
        const towerSpan = Math.max(W + 140, 620);
        const towerOff = (scrollX * 0.22) % towerSpan;
        for (let k = -1; k <= 1; k++) {
          const ex = k * towerSpan - towerOff + W * 0.64;
          if (ex < -100 || ex > W + 100) continue;
          const eg = ctx.createLinearGradient(ex, waterY, ex, H);
          eg.addColorStop(0, `rgba(255, 224, 148, ${0.38 * t})`);
          eg.addColorStop(0.6, `rgba(255, 184, 112, ${0.16 * t})`);
          eg.addColorStop(1, 'rgba(255, 184, 112, 0)');
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.moveTo(ex - 26, waterY);
          ctx.lineTo(ex + 26, waterY);
          ctx.lineTo(ex + 5, H);
          ctx.lineTo(ex - 5, H);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (r.id === 'xin' && t > 0.08) {
      // Shimmering Milky Way reflection in alpine river
      const xg = ctx.createLinearGradient(W * 0.2, waterY, W * 0.85, H);
      xg.addColorStop(0, 'rgba(116, 185, 255, 0)');
      xg.addColorStop(0.5, `rgba(186, 230, 253, ${0.22 * t})`);
      xg.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.fillStyle = xg;
      ctx.fillRect(0, waterY, W, H - waterY);
    } else if (r.id === 'gothenburg') {
      const gx = W * 0.76;
      const mg = ctx.createRadialGradient(gx, waterY + 14, 3, gx, waterY + 22, safeR(92));
      mg.addColorStop(0, `rgba(220, 240, 255, ${0.16 + 0.34 * t})`);
      mg.addColorStop(1, 'rgba(180, 214, 248, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(gx, waterY + 18, safeR(92), safeR(26), 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm amber Nordic cabin window reflections dancing on the dark fjord!
      if (t > 0.1) {
        const vilSpan = 300;
        const vilOff = (scrollX * 0.44) % vilSpan;
        for (let k = -1; k <= Math.ceil(W / vilSpan) + 1; k++) {
          const bx = k * vilSpan - vilOff;
          [60, 119, 193].forEach((ox, ci) => {
            const rx = bx + ox;
            const sway = Math.sin(time * 2.4 + k + ci) * 2.5;
            const rg = ctx.createLinearGradient(rx, waterY + 2, rx, H);
            rg.addColorStop(0, `rgba(255, 198, 92, ${0.42 * t})`);
            rg.addColorStop(0.65, `rgba(255, 152, 62, ${0.14 * t})`);
            rg.addColorStop(1, 'rgba(255, 152, 62, 0)');
            ctx.fillStyle = rg;
            ctx.fillRect(rx - 13 + sway, waterY + 2, 26, H - waterY);
          });
        }
      }
    }

    // Animated horizontal shimmer wavelets
    for (let i = 0; i < 26; i++) {
      const rx = ((i * 79 - scrollX * 0.65) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const ry = waterY + 5 + (i % 7) * ((H - waterY - 10) / 7);
      const rw = 16 + (i % 4) * 15;
      const al = (0.07 + 0.28 * t) * (0.45 + 0.55 * Math.sin(time * 2.8 + i * 1.1));
      ctx.fillStyle = r.id === 'banff'
        ? `rgba(170, 252, 238, ${al})`
        : (r.id === 'paris' ? `rgba(255, 228, 162, ${al * 1.15})` : `rgba(255, 244, 214, ${al})`);
      ctx.fillRect(rx, ry, rw, 1.8);
    }

    // Child of Light golden water reflection!
    const reflY = clamp(waterY + 10 + (waterY - player.y) * 0.22, waterY + 6, H - 6);
    const pRefR = safeR(34 + getWingLevel() * 4);
    const rg = ctx.createRadialGradient(player.x, reflY, 2, player.x, reflY, pRefR);
    rg.addColorStop(0, `rgba(255, 232, 158, ${0.34 * (1 - player.capeDim * 0.5)})`);
    rg.addColorStop(1, 'rgba(255, 232, 158, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(player.x, reflY, pRefR, safeR(9), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- Biome Weather Particles (Maple Leaves / Paper Airplanes / Fireflies / Snow / Mist) ----
  function drawWeather(r, t, waterY, dt) {
    weather.forEach((p, idx) => {
      const spdMul = 0.65 + 0.55 * t;
      if (r.id === 'paris') {
        // Origami Paper Airplanes banking gracefully!
        if (idx >= 12) return;
        p.x += (44 + p.depth * 14) * dt * spdMul;
        p.y += Math.sin(time * 1.6 + p.ph) * 20 * dt;
        if (p.x > W + 32) { p.x = -32; p.y = H * (0.14 + Math.random() * 0.44); }
        const ang = Math.atan2(Math.cos(time * 1.6 + p.ph) * 0.35, 1);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(255, 248, 236, ${0.36 + 0.56 * t})`;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-9, -6);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-9, 5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(246, 198, 138, ${0.4 + 0.45 * t})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-5, 0);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (r.id === 'xin') {
        // Rising glowing steppe fireflies!
        p.x += Math.sin(time * 1.3 + p.ph) * 22 * dt - 10 * dt;
        p.y -= (10 + p.depth * 8) * dt * spdMul;
        if (p.x < -12) p.x = W + 12;
        if (p.y < 14) { p.y = waterY - 8; p.x = Math.random() * W; }
        const glow = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 4.2 + p.ph))) * (0.2 + 0.8 * t);
        const rad = safeR(5 + p.depth * 2.5);
        const fg = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, rad);
        fg.addColorStop(0, `rgba(232, 255, 168, ${glow})`);
        fg.addColorStop(0.5, `rgba(116, 240, 178, ${glow * 0.45})`);
        fg.addColorStop(1, 'rgba(116, 240, 178, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (r.id === 'kyoto') {
        // Tumbling crimson & gold autumn maple leaves!
        p.x += (p.vx * 0.95 + Math.sin(time * 2 + p.ph) * 18) * dt * spdMul;
        p.y += (p.vy * 0.85) * dt * spdMul;
        p.rot += p.vrot * dt;
        if (p.x < -16) p.x = W + 16;
        if (p.y > waterY) { p.y = -12; p.x = Math.random() * (W + 60); }
        const leafPalette = ['#e11d48', '#f43f5e', '#ea580c', '#f59e0b'];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const sc = 0.7 + p.depth * 0.28;
        ctx.scale(sc, sc * (0.65 + 0.35 * Math.cos(time * 3 + p.ph)));
        ctx.fillStyle = t > 0.08 ? leafPalette[p.hueIdx] : 'rgba(182, 170, 185, 0.38)';
        ctx.globalAlpha = t > 0.08 ? (0.45 + 0.5 * t) : 0.32;
        // 5-lobed maple leaf silhouette
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(2.2, -2.5);
        ctx.lineTo(6.5, -3.5);
        ctx.lineTo(3.5, 0.5);
        ctx.lineTo(5.5, 4.5);
        ctx.lineTo(0, 2.5);
        ctx.lineTo(-5.5, 4.5);
        ctx.lineTo(-3.5, 0.5);
        ctx.lineTo(-6.5, -3.5);
        ctx.lineTo(-2.2, -2.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        return;
      }

      if (r.id === 'gothenburg') {
        // Soft multi-depth Nordic snow!
        p.x += (-12 + Math.sin(time * 1.1 + p.ph) * 16) * dt;
        p.y += (18 + p.depth * 14) * dt;
        if (p.x < -10) p.x = W + 10;
        if (p.y > waterY + 20) { p.y = -8; p.x = Math.random() * W; }
        const sr = safeR(1.1 + p.depth * 1.1);
        ctx.fillStyle = `rgba(244, 250, 255, ${(0.32 + p.depth * 0.18) * (0.65 + 0.35 * t)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, sr, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      // Banff: crisp drifting ice-glint & waterfall mist stardust
      p.x += p.vx * 0.65 * dt;
      p.y += Math.sin(time * 1.8 + p.ph) * 14 * dt + 6 * dt;
      if (p.x < -10) p.x = W + 10;
      if (p.y > waterY) p.y = 10;
      const br = safeR(1.2 + p.depth * 0.7);
      ctx.fillStyle = `rgba(210, 252, 245, ${0.22 + 0.58 * t})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, br, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ---- Memory Star-Lantern (1 per unawakened realm) ----
  function drawMemoryStarLantern(dt, waterY) {
    if (realmState[realmIdx].awake) return;

    lantern.targetX = W * 0.74;
    lantern.x = lerp(lantern.x, lantern.targetX + Math.sin(time * 0.75) * 18, Math.min(1, dt * 1.8));
    lantern.y = H * 0.36 + Math.sin(time * 1.65) * 16;
    lantern.dim = Math.max(0, lantern.dim - dt * 0.42);
    lantern.pulse = Math.max(0, lantern.pulse - dt * 1.2);
    lantern.cooldown = Math.max(0, lantern.cooldown - dt);
    lantern.guideBeam = Math.max(0, lantern.guideBeam - dt * 0.7);

    // Subtle guiding golden thread when resonance call is emitted
    if (lantern.guideBeam > 0.02) {
      ctx.save();
      const lg = ctx.createLinearGradient(player.x, player.y, lantern.x, lantern.y);
      lg.addColorStop(0, `rgba(255, 232, 152, ${0.42 * lantern.guideBeam})`);
      lg.addColorStop(1, `rgba(255, 246, 200, ${0.78 * lantern.guideBeam})`);
      ctx.strokeStyle = lg;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(lantern.x, lantern.y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    const dimMix = lantern.dim;
    const pulseBoost = 1 + lantern.pulse * 0.35;

    // Ethereal sky beacon column
    const pillar = ctx.createLinearGradient(lantern.x, 0, lantern.x, waterY);
    pillar.addColorStop(0, 'rgba(255, 238, 178, 0)');
    pillar.addColorStop(0.45, dimMix > 0.1
      ? `rgba(147, 197, 253, ${0.2 * (1 - dimMix * 0.4)})`
      : `rgba(255, 230, 148, ${0.22 + 0.18 * lantern.pulse})`);
    pillar.addColorStop(1, 'rgba(255, 230, 148, 0.04)');
    ctx.fillStyle = pillar;
    ctx.fillRect(lantern.x - 16, 0, 32, waterY);

    // Outer luminous star-lantern halo
    const haloR = safeR(58 * pulseBoost);
    const hg = ctx.createRadialGradient(lantern.x, lantern.y, 4, lantern.x, lantern.y, haloR);
    if (dimMix > 0.1) {
      hg.addColorStop(0, 'rgba(219, 234, 254, 0.85)');
      hg.addColorStop(0.45, 'rgba(147, 197, 253, 0.32)');
      hg.addColorStop(1, 'rgba(147, 197, 253, 0)');
    } else {
      hg.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
      hg.addColorStop(0.42, 'rgba(255, 212, 102, 0.48)');
      hg.addColorStop(1, 'rgba(255, 212, 102, 0)');
    }
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting constellation ring
    ctx.strokeStyle = dimMix > 0.1 ? 'rgba(191, 219, 254, 0.55)' : 'rgba(255, 235, 168, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(lantern.x, lantern.y, safeR(28 * pulseBoost), safeR(11 * pulseBoost), time * 0.6, 0, Math.PI * 2);
    ctx.stroke();

    // Ornate floating 4-point Star-Lantern body
    ctx.translate(lantern.x, lantern.y);
    ctx.fillStyle = dimMix > 0.1 ? '#e0f2fe' : '#fffdf2';
    ctx.strokeStyle = dimMix > 0.1 ? '#93c5fd' : '#f5be4f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(9, -6);
    ctx.lineTo(18, 0);
    ctx.lineTo(9, 6);
    ctx.lineTo(0, 20);
    ctx.lineTo(-9, 6);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-9, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Floating poetic caption
    ctx.font = '700 11.5px "PingFang SC", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = dimMix > 0.1 ? '#dbeafe' : '#fef3c7';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 6;
    const lbl = realmState[realmIdx].mistakes > 0 ? '✧ 记忆星灯 · 再次飞近共鸣' : '✦ 记忆星灯 · 飞近唤醒';
    ctx.fillText(lbl, 0, -30);
    ctx.restore();

    // Check touch/collision while gliding
    if (mode === 'gliding' && lantern.cooldown <= 0) {
      if (Math.hypot(player.x - lantern.x, player.y - lantern.y) < 44) {
        openQuizModal(null);
      }
    }
  }

  // ---- Collectible Wing-Orbs & Floating Wish Lanterns ----
  function drawOrbsAndWishLanterns(dt, waterY) {
    orbs.forEach(o => {
      if (mode === 'gliding' || mode === 'cover') {
        if (o.mag && mode === 'gliding') {
          const dx = player.x - o.x;
          const dy = player.y - o.y;
          const d = Math.hypot(dx, dy) || 1;
          o.x += (dx / d) * 340 * dt;
          o.y += (dy / d) * 340 * dt;
        } else {
          o.x += o.vx * dt;
          o.y += Math.sin(time * 2.2 + o.ph) * 20 * dt;
        }
        if (o.x < -24) {
          o.x = W + 28 + Math.random() * 110;
          o.y = H * (0.14 + Math.random() * 0.46);
          o.mag = false;
        }
        if (mode === 'gliding' && Math.hypot(o.x - player.x, o.y - player.y) < 30) {
          starlightCount += 1;
          player.glow = Math.min(2.2, player.glow + 0.35);
          playBell(SCALE[4 + (starlightCount % 6)], 0.052, 0.9, 0);
          spawnSparkBurst(o.x, o.y, 7, ['#fff9db', '#fde08d', '#7ee8d4'], 0.65);
          o.x = W + 45 + Math.random() * 140;
          o.y = H * (0.14 + Math.random() * 0.48);
          o.mag = false;
          updateHud();
        }
      }

      const gr = safeR(15 + (o.mag ? 5 : 0));
      const og = ctx.createRadialGradient(o.x, o.y, 0.5, o.x, o.y, gr);
      og.addColorStop(0, 'rgba(255, 253, 236, 0.96)');
      og.addColorStop(0.45, 'rgba(255, 214, 108, 0.48)');
      og.addColorStop(1, 'rgba(255, 214, 108, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(o.x, o.y, gr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gentle Floating Wish Lanterns (attracted on Resonance Call too!)
    wishLanterns.forEach(wl => {
      if (mode === 'gliding' || mode === 'cover') {
        if (wl.mag && mode === 'gliding') {
          const dx = player.x - wl.x;
          const dy = player.y - wl.y;
          const d = Math.hypot(dx, dy) || 1;
          wl.x += (dx / d) * 260 * dt;
          wl.y += (dy / d) * 260 * dt;
          if (d < 34) {
            starlightCount += 2;
            player.glow = 2.1;
            playBell(SCALE[6 + (starlightCount % 4)], 0.06, 1.15, 0);
            spawnSparkBurst(wl.x, wl.y, 10, ['#ffdf8e', '#ff9f68', '#fff8e0'], 0.8);
            wl.x = W + 60 + Math.random() * 140;
            wl.y = H * (0.18 + Math.random() * 0.42);
            wl.mag = false;
            updateHud();
          }
        } else {
          wl.x += wl.vx * dt;
          wl.y += Math.sin(time * 1.5 + wl.ph) * 14 * dt;
          if (wl.x < -28) {
            wl.x = W + 40 + Math.random() * 120;
            wl.y = clamp(H * (0.16 + Math.random() * 0.44), 36, waterY - 40);
          }
        }
      }

      ctx.save();
      const lg = ctx.createRadialGradient(wl.x, wl.y, 1, wl.x, wl.y, safeR(20));
      lg.addColorStop(0, 'rgba(255, 232, 165, 0.85)');
      lg.addColorStop(0.55, 'rgba(255, 168, 88, 0.28)');
      lg.addColorStop(1, 'rgba(255, 168, 88, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(wl.x, wl.y, safeR(20), 0, Math.PI * 2);
      ctx.fill();

      // Tiny warm Sky paper lantern silhouette
      ctx.fillStyle = '#ffdf94';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(wl.x - 4.5, wl.y - 6, 9, 12, 3) : ctx.rect(wl.x - 4.5, wl.y - 6, 9, 12);
      ctx.fill();
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(wl.x - 2, wl.y - 2, 4, 5);
      ctx.restore();
    });
  }

  // ---- White-Cloaked Child of Light with Physics Flowing Golden Star-Cape ----
  function drawChildOfLight(dt, waterY) {
    const wingLv = getWingLevel();
    const awakeCnt = getAwakeCount();

    if (mode === 'cover') {
      // Gentle scenic figure-8 hover behind cover
      player.tx = W * 0.24 + Math.sin(time * 0.7) * 32;
      player.ty = H * 0.40 + Math.cos(time * 1.1) * 24;
    } else if (mode === 'gliding') {
      // Keyboard steering overrides target smoothly
      const kSpeed = 290;
      let kx = 0, ky = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) kx -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) kx += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) ky -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) ky += 1;
      if (kx !== 0 || ky !== 0) {
        player.autoToLantern = false;
        const mag = Math.hypot(kx, ky) || 1;
        player.tx = clamp(player.x + (kx / mag) * kSpeed * 0.22, 46, W - 46);
        player.ty = clamp(player.y + (ky / mag) * kSpeed * 0.22, 44, waterY - 22);
      } else if (player.autoToLantern && !realmState[realmIdx].awake) {
        player.tx = lantern.x;
        player.ty = lantern.y;
      }
    }

    const boundedTx = clamp(player.tx, 46, W - 46);
    const boundedTy = clamp(player.ty, 44, waterY - 22);

    if (mode === 'gliding' || mode === 'cover') {
      const spring = 4.6;
      const damp = Math.min(1, dt * 6.8);
      player.vx = lerp(player.vx, (boundedTx - player.x) * spring, damp);
      player.vy = lerp(player.vy, (boundedTy - player.y) * spring + Math.sin(time * 2.4) * 10, damp);
      player.x = clamp(player.x + player.vx * dt, 38, W - 38);
      player.y = clamp(player.y + player.vy * dt, 38, waterY - 18);
      player.flap = Math.max(0, player.flap - dt * 1.9);
      player.glow = lerp(player.glow, 1.0 + awakeCnt * 0.08, Math.min(1, dt * 2.6));
      player.capeDim = Math.max(0, player.capeDim - dt * 0.38);
    }

    // Physics Verlet-style trailing golden starlight cape (grows longer & brighter with wingLv!)
    const segLen = 5.4 + wingLv * 1.05;
    cape[0].x = player.x - 5;
    cape[0].y = player.y + 1;
    for (let i = 1; i < CAPE_NODES; i++) {
      const prev = cape[i - 1];
      const cur = cape[i];
      const windX = 118 + wingLv * 14 + Math.max(0, player.vx * 0.25);
      cur.x -= windX * dt;
      cur.y += (Math.sin(time * 6.4 - i * 0.52) * (18 + i * 1.1) + 10) * dt;
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > segLen) {
        cur.x = prev.x + (dx / dist) * segLen;
        cur.y = prev.y + (dy / dist) * segLen;
      }
    }

    // Emit delicate stardust trail from cape tip
    if ((mode === 'gliding' || mode === 'cover') && Math.random() < (0.25 + wingLv * 0.1)) {
      const tip = cape[Math.min(CAPE_NODES - 1, 8 + wingLv)];
      sparks.push({
        x: tip.x + (Math.random() - 0.5) * 6,
        y: tip.y + (Math.random() - 0.5) * 6,
        vx: -28 - Math.random() * 24,
        vy: (Math.random() - 0.5) * 16,
        life: 0.65 + Math.random() * 0.45,
        maxLife: 1.1,
        r: 1.0 + Math.random() * (1.2 + wingLv * 0.2),
        color: player.capeDim > 0.2 ? '#bfdbfe' : (wingLv >= 5 ? '#7ee8d4' : '#fde69c'),
      });
    }

    ctx.save();
    const dim = player.capeDim;

    // 1. Wide translucent Golden Aurora Light-Wing Trail Ribbon
    for (let i = 1; i < CAPE_NODES; i++) {
      const ratio = 1 - i / CAPE_NODES;
      const wAura = (12 + wingLv * 2.2) * ratio;
      ctx.strokeStyle = dim > 0.1
        ? `rgba(165, 200, 238, ${0.34 * ratio})`
        : (wingLv >= 5 && i % 2 === 0
          ? `rgba(126, 238, 214, ${0.42 * ratio})`
          : `rgba(255, 214, 112, ${0.46 * ratio})`);
      ctx.lineWidth = Math.max(1.5, wAura);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cape[i - 1].x, cape[i - 1].y);
      ctx.lineTo(cape[i].x, cape[i].y);
      ctx.stroke();
    }

    // 2. Sculpted Ivory-Gold Silk Cape Core
    for (let i = 1; i < CAPE_NODES - 2; i++) {
      const ratio = 1 - i / (CAPE_NODES - 1);
      ctx.strokeStyle = dim > 0.1
        ? `rgba(218, 232, 248, ${0.82 * ratio})`
        : `rgba(255, ${Math.round(230 + 22 * ratio)}, ${Math.round(165 + 75 * ratio)}, ${0.92 * ratio})`;
      ctx.lineWidth = Math.max(1.2, (8.5 + wingLv * 0.9) * ratio);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cape[i - 1].x, cape[i - 1].y);
      ctx.lineTo(cape[i].x, cape[i].y);
      ctx.stroke();
    }

    // 3. Sky-Style Glowing Winged-Light Star Diamonds along the cape spine!
    const starCount = Math.min(wingLv, 6);
    for (let s = 0; s < starCount; s++) {
      const node = cape[Math.min(CAPE_NODES - 3, 2 + s * 2)];
      ctx.fillStyle = dim > 0.1 ? 'rgba(219, 234, 254, 0.7)' : '#fffdf0';
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - 3.6);
      ctx.lineTo(node.x + 2.8, node.y);
      ctx.lineTo(node.x, node.y + 3.6);
      ctx.lineTo(node.x - 2.8, node.y);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Child of Light Character Body
    ctx.translate(player.x, player.y);
    const tilt = clamp(player.vy * 0.0024, -0.38, 0.38);
    ctx.rotate(tilt);

    // Radiant Aura Halo
    const auraR = safeR((32 + wingLv * 3.2) * player.glow);
    const pg = ctx.createRadialGradient(0, 0, 2, 0, 0, auraR);
    if (dim > 0.1) {
      pg.addColorStop(0, 'rgba(226, 240, 255, 0.78)');
      pg.addColorStop(0.45, 'rgba(147, 197, 253, 0.28)');
      pg.addColorStop(1, 'rgba(147, 197, 253, 0)');
    } else {
      pg.addColorStop(0, 'rgba(255, 254, 240, 0.95)');
      pg.addColorStop(0.42, 'rgba(255, 218, 120, 0.45)');
      pg.addColorStop(1, 'rgba(255, 218, 120, 0)');
    }
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Articulated Glowing Angelic Light-Wings!
    const wingSpread = 1 + wingLv * 0.12 + player.flap * 0.42;
    const flapWave = -0.3 - Math.sin(time * 4.8) * 0.14 - player.flap * 0.58;
    ctx.fillStyle = dim > 0.1
      ? 'rgba(204, 224, 248, 0.48)'
      : `rgba(255, 244, 196, ${0.58 + player.flap * 0.36})`;
    // Upper light wing
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.quadraticCurveTo(-18 * wingSpread, (-22 + flapWave * 16) * wingSpread, -34 * wingSpread, (-7 + flapWave * 15) * wingSpread);
    ctx.quadraticCurveTo(-16 * wingSpread, 3, -2, 4);
    ctx.closePath();
    ctx.fill();
    // Subtle lower shimmer feather
    ctx.fillStyle = dim > 0.1 ? 'rgba(186, 212, 242, 0.3)' : 'rgba(255, 224, 138, 0.42)';
    ctx.beginPath();
    ctx.moveTo(-3, 2);
    ctx.quadraticCurveTo(-16 * wingSpread, (12 - flapWave * 6) * wingSpread, -26 * wingSpread, (14 - flapWave * 5) * wingSpread);
    ctx.quadraticCurveTo(-12, 6, -3, 5);
    ctx.closePath();
    ctx.fill();

    // White Sky-Child Cloak + Flowing Scarf Trim
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.moveTo(9, -2);
    ctx.lineTo(-14, -7.5);
    ctx.lineTo(-19, 9.5);
    ctx.lineTo(7, 6.5);
    ctx.closePath();
    ctx.fill();

    // Golden Hem Trim
    ctx.strokeStyle = dim > 0.1 ? '#93c5fd' : '#f4bd4f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, -7.5);
    ctx.lineTo(-19, 9.5);
    ctx.stroke();

    // Hood & Luminous Mask
    ctx.fillStyle = dim > 0.1 ? '#cbd5e1' : '#f7ca59';
    ctx.beginPath();
    ctx.arc(10.5, -4, safeR(6.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(12, -4.4, safeR(4.2), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ---- Finale Spirit Flock Parade ----
  function drawFinaleParade(dt, waterY) {
    if (!finaleParade) return;
    // Extra shimmering aurora celebration veil across any city
    if (REALMS[realmIdx].id !== 'banff') {
      drawAuroraCurtains(0.55, waterY, 0.09, 'parade');
    }

    spiritFlock.forEach((b, i) => {
      b.x += b.speed * dt;
      b.y = H * (0.17 + (i % 3) * 0.11) + Math.sin(time * 2.2 + b.ph) * 18;
      if (b.x > W + 40) b.x = -40;

      ctx.save();
      ctx.translate(b.x, b.y);
      const wingY = Math.sin(time * 7.5 + b.ph) * 8;
      const bg = ctx.createRadialGradient(0, 0, 1, 0, 0, safeR(16));
      bg.addColorStop(0, 'rgba(255, 250, 224, 0.85)');
      bg.addColorStop(1, 'rgba(130, 238, 214, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, safeR(16), 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fff9df';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9, wingY);
      ctx.quadraticCurveTo(-3, -4, 0, 0);
      ctx.quadraticCurveTo(3, -4, 9, wingY);
      ctx.stroke();
      ctx.restore();
    });
  }

  // ---- Main Render Pipeline ----
  function renderFrame(dt) {
    if (W <= 0 || H <= 0) return;

    const r = REALMS[realmIdx];
    const st = realmState[realmIdx];
    if (st.awake && st.bloom < 1) {
      st.bloom = Math.min(1, st.bloom + dt * 0.82);
    }
    const t = st.awake ? easeOutCubic(st.bloom) : 0;
    const waterY = H * 0.76;

    // 1. Multi-stop Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, waterY);
    sky.addColorStop(0, mixHex(r.dormantSky[0], r.awakeSky[0], t));
    sky.addColorStop(0.38, mixHex(r.dormantSky[1], r.awakeSky[1], t));
    sky.addColorStop(0.74, mixHex(r.dormantSky[2], r.awakeSky[2], t));
    sky.addColorStop(1, mixHex(r.dormantSky[3], r.awakeSky[3], t));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, waterY + 2);

    // 2. Bespoke 2.5D Multi-Layer Realm World
    if (r.id === 'banff') drawBanffLandscape(t, waterY);
    else if (r.id === 'kyoto') drawKyotoLandscape(t, waterY);
    else if (r.id === 'paris') drawParisLandscape(t, waterY);
    else if (r.id === 'xin') drawXinjiangLandscape(t, waterY);
    else drawGothenburgLandscape(t, waterY);

    // 3. Water / Fjord / Seine Reflection Plane
    drawWaterPlane(r, t, waterY);

    // 4. Finale Spirit Parade (when all 5 realms awakened)
    drawFinaleParade(dt, waterY);

    // 5. Biome Weather Particles
    drawWeather(r, t, waterY, dt);

    // 6. Collectible Orbs & Floating Wish Lanterns
    drawOrbsAndWishLanterns(dt, waterY);

    // 7. Memory Star-Lantern (if unawakened)
    drawMemoryStarLantern(dt, waterY);

    // 8. Child of Light & Flowing Physics Star-Cape
    drawChildOfLight(dt, waterY);

    // 9. Resonance Ripples
    ripples.forEach(rp => {
      if (rp.delay > 0) { rp.delay -= dt; return; }
      rp.r += 205 * dt;
      rp.alpha -= 0.82 * dt;
      if (rp.alpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = clamp(rp.alpha, 0, 1);
        ctx.lineWidth = Math.max(0.8, rp.width);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, safeR(rp.r), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });
    ripples = ripples.filter(rp => rp.alpha > 0.01 && rp.r < rp.maxR);

    // 10. Stardust Sparks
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
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, safeR(sp.r * a), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
    sparks = sparks.filter(sp => sp.life > 0);

    // 11. Celebratory Sky Fireworks
    fireworks.forEach(fw => {
      fw.life -= dt;
      const p = 1 - clamp(fw.life / fw.maxLife, 0, 1);
      const a = clamp(1 - p, 0, 1);
      if (a > 0.01) {
        ctx.save();
        ctx.globalAlpha = a;
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2;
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

    // 12. Full-Screen Golden Halo Awakening Shockwave!
    if (bloomWave) {
      bloomWave.r += 860 * dt;
      const a = clamp(1 - bloomWave.r / bloomWave.maxR, 0, 1);
      if (a > 0.01) {
        ctx.save();
        // Soft full-screen warm flash veil on initial burst
        if (a > 0.55) {
          ctx.fillStyle = `rgba(255, 240, 185, ${(a - 0.55) * 0.45})`;
          ctx.fillRect(0, 0, W, H);
        }
        ctx.strokeStyle = bloomWave.perfect
          ? `rgba(255, 232, 138, ${a})`
          : `rgba(148, 242, 224, ${a})`;
        ctx.lineWidth = Math.max(1.5, 12 * a);
        ctx.beginPath();
        ctx.arc(bloomWave.x, bloomWave.y, safeR(bloomWave.r), 0, Math.PI * 2);
        ctx.stroke();

        // Inner trailing ring
        if (bloomWave.r > 42) {
          ctx.strokeStyle = `rgba(255, 250, 224, ${a * 0.65})`;
          ctx.lineWidth = Math.max(1, 5 * a);
          ctx.beginPath();
          ctx.arc(bloomWave.x, bloomWave.y, safeR(bloomWave.r - 36), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        bloomWave = null;
      }
    }

    // Update shooting stars
    shootingStars.forEach(ss => {
      ss.x += ss.vx * dt;
      ss.y += ss.vy * dt;
      ss.life -= dt;
    });
    shootingStars = shootingStars.filter(ss => ss.life > 0);
  }

  // ---------- Loop & Lifecycle ----------
  function loop(ts) {
    if (host.hidden || document.hidden) {
      rafId = null;
      return;
    }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    time += dt;
    if (mode === 'gliding' || mode === 'cover') {
      const awakeBoost = realmState[realmIdx].awake ? 105 : 74;
      scrollX += awakeBoost * dt;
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
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    keys.clear();
    pointer.down = false;
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(280, Math.round(rect.height));
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    player.x = clamp(player.x, 42, W - 42);
    player.y = clamp(player.y, 42, H * 0.72);
    player.tx = clamp(player.tx, 42, W - 42);
    player.ty = clamp(player.ty, 42, H * 0.72);
  }

  // ---------- Pointer & Keyboard Controls ----------
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp(e.clientX - rect.left, 0, W),
      y: clamp(e.clientY - rect.top, 0, H),
    };
  }

  canvas.addEventListener('pointerdown', e => {
    if (mode !== 'gliding') return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    pointer.down = true;
    const pt = getCanvasPos(e);
    player.tx = pt.x;
    player.ty = pt.y;
    player.autoToLantern = false;

    // Tap/click close to the Memory Star-Lantern -> smoothly glide straight to it!
    if (!realmState[realmIdx].awake && Math.hypot(pt.x - lantern.x, pt.y - lantern.y) < 64) {
      player.autoToLantern = true;
    }

    // Subtle tactile touch ripple on canvas tap
    ripples.push({
      x: pt.x,
      y: pt.y,
      r: 4,
      maxR: 34,
      delay: 0,
      alpha: 0.55,
      color: 'rgba(255, 240, 186, 0.7)',
      width: 1.4,
    });

    // Double-tap / double-click triggers Resonance Call!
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
    player.autoToLantern = false;
  });

  const endPointer = () => { pointer.down = false; };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', e => {
    if (host.hidden) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      if (mode === 'gliding') {
        e.preventDefault();
        keys.add(e.code);
      }
    } else if (e.code === 'Space') {
      if (mode === 'gliding' || mode === 'cover') {
        e.preventDefault();
        triggerResonance();
      }
    }
  });

  window.addEventListener('keyup', e => {
    keys.delete(e.code);
  });

  // ---------- Button Bindings ----------
  document.getElementById('sd-start-btn').addEventListener('click', () => enterRealm(0, true));
  document.getElementById('sd-call-btn').addEventListener('click', () => triggerResonance());
  document.getElementById('sd-view-card-btn').addEventListener('click', () => {
    if (realmState[realmIdx].awake) openPostcardModal(realmIdx);
  });
  document.getElementById('sd-next-btn').addEventListener('click', () => {
    if (getAwakeCount() >= REALMS.length) openFinaleModal();
    else enterRealm(findNextUnawakened(realmIdx), true);
  });
  document.getElementById('sd-finale-open-btn').addEventListener('click', () => openFinaleModal());
  document.getElementById('sd-restart-btn').addEventListener('click', resetJourney);

  document.getElementById('sd-sfx-btn').addEventListener('click', () => {
    sfxOn = !sfxOn;
    const btn = document.getElementById('sd-sfx-btn');
    btn.classList.toggle('is-on', sfxOn);
    btn.textContent = sfxOn ? '🎵 钟琴开' : '🔇 静音';
    if (sfxOn) playBell(587.33, 0.06, 1.0, 0);
  });

  // ---------- Tab & Resize Listeners ----------
  window.addEventListener('resize', () => {
    if (!host.hidden) resize();
  });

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

  // ---------- Bootstrap ----------
  initStaticStars();
  resize();
  lantern.x = W * 0.74;
  lantern.targetX = W * 0.74;
  lantern.y = H * 0.36;
  resetRealmEntities();
  updateHud();
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (!host.hidden) {
        resize();
        ensureLoop();
      }
    });
    ro.observe(wrap);
  }
  if (!host.hidden) ensureLoop();
})();
