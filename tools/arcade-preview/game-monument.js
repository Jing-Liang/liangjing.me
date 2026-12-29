(() => {
  'use strict';

  const host = document.getElementById('panel-monument');
  if (!host) return;

  const LS_KEY = 'lj_light_architect_v2';

  // Safe positive radius guard so canvas arcs / radial gradients never throw
  const safeR = r => Math.max(0.5, Number.isFinite(r) ? r : 1);
  const keyOf = (x, y, z) => `${x},${y},${z}`;
  const easeOutBack = t => {
    const c1 = 1.70158, c3 = c1 + 1;
    const x = Math.max(0, Math.min(1, t));
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  // =========================================================================
  // THREE ORIGINAL 2.5D ARCHITECTURAL TOWERS (Blueprint Quiz -> Live Morphing)
  // Every tower has 3 on-route Blueprint Steles.
  //   - Correct ('gold'): materializes glowing shortcut bridge/stair/5G illusion beam
  //   - Wrong ('detour'): spawns visibly distinct slate-iron manual detour branch
  //   - Summit: synthesizes 3 collected shards into Liang Jing's real travel postcard!
  // =========================================================================
  const TOWERS = [
    // ---------- TOWER I · 伊犁云上栈道 ----------
    {
      id: 'xin',
      idx: 0,
      city: '新疆 · 伊犁',
      name: '塔 I · 伊犁云上栈道',
      shortName: '伊犁云上栈道',
      subtitle: '断崖光桥 · 风车转桥 · 雪峰观景梯',
      theme: 'xin',
      postcard: '/assets/travel/xin.webp',
      visited: '2025.06',
      caption: '2025.06 新疆伊犁 · 爬上高处岩石坐一会儿，眼前是连绵的雪岭云杉与草坡',
      summitLabel: '雪峰观景台',
      summitStory: '把相机支在伊犁高处的岩石上，云杉、雪峰与广袤自由的风一起落进取景框——3 枚沿途显影碎片已合成为高清实拍明信片。',
      palette: {
        skyTop: '#1f3154', skyMid: '#5c7298', skyBot: '#f0c4a3',
        top: '#fbf5ea', left: '#dfc6ae', right: '#a88d7a',
        accent: '#4d9c8e', wood: '#b97b4b', water: 'rgba(122, 174, 194, 0.28)',
        goldTop: '#fff3c4', goldLeft: '#e9ba54', goldRight: '#b38024',
        detourTop: '#cad7e3', detourLeft: '#879cb3', detourRight: '#56687d',
      },
      start: [0, 4, 0],
      goal: [1, 0, 2],
      fixedTiles: [
        [0, 4, 0],
        [1, 4, 0], // BP1 stele
        [4, 4, 0], // BP2 stele
        [4, 0, 0], // BP3 stele
        [1, 0, 2], // Summit Observatory
      ],
      sprucePillars: [[0, 4, -1], [4, 4, -1], [4, 0, -1], [1, 0, 1], [1, 0, 0], [1, 0, -1]],
      trees: [[0, 3, 0], [5, 0, 0], [0, 0, 2]], // purely scenic isometric spruce trees
      blueprints: [
        {
          id: 'bp1',
          num: 1,
          stele: [1, 4, 0],
          shortTitle: '断崖光桥',
          tag: '🌉 蓝图① · 断崖木栈道',
          canvasHint: '🌉 答对造「鎏金光桥」直通',
          winPromise: '凝结 2 格「鎏金云杉光桥」，大步直通草原台！',
          missCost: '光桥散架，切出南侧「残破应急木桥」，需手动摇起木板绕路。',
          ghostTiles: [[2, 4, 0], [3, 4, 0]],
          q: '站在伊犁雪峰与草原面前，阿蓝为什么从 30 岁起突然认真拍下 92 座城市的光影？',
          opts: [
            { t: '「因为不再相信记忆，想替自己和爱的人留住那一刻的风与声音」', ok: true },
            { t: '「准备辞职转行当全职旅行摄影博主接商单」', ok: false },
            { t: '「只是为了凑满朋友圈九宫格发定位」', ok: false },
          ],
          goldStory: '✨ 鎏金云杉光桥凝结！20 多岁他相册里几乎没有自己，30 岁后攒下 92 城光影与 56 段原声影像。',
          detourRoast: '🪵 哈哈才不是为了凑九宫格！光桥没凝结，快点击「手动摇起应急木桥」从南侧绕路过去吧～',
        },
        {
          id: 'bp2',
          num: 2,
          stele: [4, 4, 0],
          shortTitle: '风车转桥',
          tag: '🎡 蓝图② · 草原风车转桥',
          canvasHint: '🎡 答对激活「自动顺风风车桥」',
          winPromise: '「鎏金顺风风车桥」自动南北对齐，免手摇直达北坡！',
          missCost: '风车卡壳横停！需先踩东侧刹车踏板，再手动摇转风车桥。',
          ghostTiles: [[4, 3, 0], [4, 2, 0], [4, 1, 0]],
          q: '阿蓝带着无人机合规飞过多个国家，但其实藏着一段超真实的「无人机黑历史」，是？',
          opts: [
            { t: '「真事！无人机挂树进湖 4 次，却在荷兰让当地小孩试飞拍出 25.66 万播爆款」', ok: true },
            { t: '「十年保持 0 失误完美纪录，从未炸过一次机」', ok: false },
            { t: '「嫌无人机太重已经全卖掉改用拍立得」', ok: false },
          ],
          goldStory: '✨ 顺风风车桥自动对齐！雅典的树、广州的湖……4 次挂树进湖反倒飞出了最温暖的 25.66 万爆款奇遇。',
          detourRoast: '⚙️ 炸机黑历史可赖不掉！风车桥横向卡壳啦，先去东侧踩亮刹车踏板，再手动摇转它吧～',
        },
        {
          id: 'bp3',
          num: 3,
          stele: [4, 0, 0],
          shortTitle: '雪峰观景梯',
          tag: '🏔️ 蓝图③ · 雪峰直达观景梯',
          canvasHint: '🏔️ 答对升起「雪峰直达云梯」',
          winPromise: '「鎏金观景阶梯」从崖边凌空升起，2 步直登伊犁雪峰！',
          missCost: '云梯消散，切出山崖北侧「手摇雪山升降梯」绕行登顶。',
          ghostTiles: [[3, 0, 1], [2, 0, 2]],
          q: '爬上伊犁岩石远眺雪岭云杉时，70% INFP 的阿蓝最偏爱哪种旅行节奏？',
          opts: [
            { t: '「拒绝特种兵打卡，更爱在树影草坡前发呆，录一段带现场原声的画面」', ok: true },
            { t: '「早 6 晚 11 精确打卡 15 个网红机位」', ok: false },
            { t: '「全程躲在酒店里点外卖看剧」', ok: false },
          ],
          goldStory: '✨ 雪峰鎏金云梯升起！他把小站 56 段影片全都重新精剪、恢复现场风声水声——声音最先唤醒记忆。',
          detourRoast: '🏗️ 特种兵行程会把 INFP 电量直接耗干的！绕到崖北坐「手摇雪山升降梯」摇上观景台吧～',
        },
      ],
      // Build dynamic walkable tiles, edges, rotators, lifts, cranks from state
      buildTopology(st) {
        const tiles = []; // { x, y, z, kind, bpId, style, meta }
        const edges = [];
        const rotators = [];
        const lifts = [];
        const switches = [];
        const cranks = [];

        // BP1: gold shortcut vs detour crank planks
        if (st.bp.bp1 === 'gold') {
          tiles.push({ x: 2, y: 4, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'wood-gold' });
          tiles.push({ x: 3, y: 4, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'wood-gold' });
        } else if (st.bp.bp1 === 'detour') {
          const raised = !!st.cranks.c1;
          tiles.push({ x: 1, y: 5, z: 0, kind: 'detour', bpId: 'bp1' });
          tiles.push({ x: 4, y: 5, z: 0, kind: 'detour', bpId: 'bp1' });
          tiles.push({ x: 2, y: 5, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } });
          tiles.push({ x: 3, y: 5, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } });
          cranks.push({ id: 'c1', bpId: 'bp1', label: raised ? '✓ 应急木桥已升起' : '🪵 手动摇起应急木桥', done: raised, tiles: [[2, 5], [3, 5]] });
        }

        // BP2: gold aligned windmill bridge vs detour jammed windmill rotator + brake pedal
        if (st.bp.bp2 === 'gold') {
          tiles.push({ x: 4, y: 3, z: 0, kind: 'bp-gold', bpId: 'bp2', style: 'windmill-arm' });
          tiles.push({ x: 4, y: 2, z: 0, kind: 'bp-gold', bpId: 'bp2', style: 'windmill-hub' });
          tiles.push({ x: 4, y: 1, z: 0, kind: 'bp-gold', bpId: 'bp2', style: 'windmill-arm' });
        } else if (st.bp.bp2 === 'detour') {
          switches.push({ id: 'sw2', x: 5, y: 4, z: 0, bpId: 'bp2', label: '踩亮风车刹车踏板' });
          tiles.push({ x: 5, y: 4, z: 0, kind: 'detour-switch', bpId: 'bp2', meta: { swId: 'sw2' } });
          rotators.push({
            id: 'r2', bpId: 'bp2', px: 4, py: 2, pz: 0, initRot: 0,
            needsSwitch: 'sw2',
            label: '⚙️ 手动摇转风车桥',
            lockedLabel: '🔒 先踩东侧刹车踏板',
            arms: [[-1, 0], [0, 0], [1, 0]],
            isWindmill: true,
          });
        }

        // BP3: gold ascending stair vs detour north winch elevator
        if (st.bp.bp3 === 'gold') {
          tiles.push({ x: 3, y: 0, z: 1, kind: 'bp-gold', bpId: 'bp3', style: 'stair' });
          tiles.push({ x: 2, y: 0, z: 2, kind: 'bp-gold', bpId: 'bp3', style: 'stair' });
          edges.push(['4,0,0', '3,0,1'], ['3,0,1', '2,0,2']);
        } else if (st.bp.bp3 === 'detour') {
          tiles.push({ x: 4, y: -1, z: 0, kind: 'detour', bpId: 'bp3' });
          tiles.push({ x: 3, y: -1, z: 0, kind: 'detour', bpId: 'bp3' });
          tiles.push({ x: 1, y: -1, z: 2, kind: 'detour', bpId: 'bp3' });
          lifts.push({ id: 'l3', bpId: 'bp3', x: 2, y: -1, zLow: 0, zHigh: 2, labelUp: '⬆️ 手摇升起雪山电梯', labelDown: '⬇️ 降下雪山电梯' });
        }

        return { tiles, edges, rotators, lifts, switches, cranks, illusionSeam: null };
      },
      guideText(st) {
        if (!st.bp.bp1) return '① 点击前方发光石碑（或虚线光桥）答第 1 题，造桥跨过断崖！';
        if (st.bp.bp1 === 'detour' && !st.cranks.c1) return '🪵 蓝图①走绕行线：点击下方「手动摇起应急木桥」，再绕道过崖！';
        if (!st.bp.bp2) return '② 走到草原台石碑答第 2 题，激活草原风车转桥！';
        if (st.bp.bp2 === 'detour') {
          if (!st.switches.sw2) return '🔧 风车卡壳了：先让阿蓝踩亮东侧橙色刹车踏板解锁转桥！';
          if ((st.rot.r2 || 0) % 2 === 0) return '⚙️ 刹车已松！点击「手动摇转风车桥」将木桥转成南北连通！';
        }
        if (!st.bp.bp3) return '③ 来到雪坡前石碑答第 3 题，建造通往伊犁雪峰的观景梯！';
        if (st.bp.bp3 === 'detour' && st.pos.z < 2) {
          if (st.lifts.l3) return '⬇️ 雪山电梯在峰顶层！点击「降下雪山电梯」召回底层再乘梯登顶！';
          if (st.pos.x === 2 && st.pos.y === -1) return '⬆️ 阿蓝已站上雪山电梯！点击「手摇升起雪山电梯」直达峰顶层！';
          return '🏗️ 绕到崖北走上蓝色「手摇雪山电梯」，再点击升起登顶！';
        }
        return '🏔️ 通路已全线贯通！点击最高处「雪峰观景台」合成伊犁实拍明信片！';
      },
    },

    // ---------- TOWER II · 巴黎星穹信号塔 ----------
    {
      id: 'paris',
      idx: 1,
      city: '法国 · 巴黎',
      name: '塔 II · 巴黎星穹信号塔',
      shortName: '巴黎星穹信号塔',
      subtitle: '塞纳快梯 · 3GPP电波廊 · 5G错觉桥',
      theme: 'paris',
      postcard: '/assets/travel/paris.webp',
      visited: '2016 · 2019 · 2022',
      caption: '法国巴黎 · 入夜后的埃菲尔铁塔亮起整点闪灯，抬头就是巴黎最经典的轮廓',
      summitLabel: '星穹信号灯塔',
      summitStory: '在巴黎、维也纳与欧洲标准会的无数个时差黄昏里，5G 光束跨过天际——3 枚碎片已合成为铁塔夜色实拍明信片。',
      palette: {
        skyTop: '#191a38', skyMid: '#514476', skyBot: '#e3a19b',
        top: '#fff7f0', left: '#e0c2c4', right: '#8d75a1',
        accent: '#54dce8', wood: '#e6b25e', water: 'rgba(176, 134, 178, 0.25)',
        goldTop: '#fff3c9', goldLeft: '#ecc060', goldRight: '#b07f2b',
        detourTop: '#c9d4e6', detourLeft: '#8394b3', detourRight: '#52617e',
      },
      start: [0, 4, 0],
      goal: [7, 2, 3],
      fixedTiles: [
        [0, 4, 0],
        [1, 4, 0], // BP1 stele
        [1, 2, 2], // BP2 stele
        [5, 2, 2], // BP3 stele
        [7, 3, 3], // Sky Island optical illusion landing (exact +2,+1,+1 visual +x of 5,2,2!)
        [7, 2, 3], // Summit 5G Signal Lighthouse
      ],
      sprucePillars: [[0, 4, -1], [1, 4, -1], [1, 2, 1], [1, 2, 0], [5, 2, 1], [5, 2, 0], [7, 3, 2], [7, 2, 2]],
      trees: [],
      blueprints: [
        {
          id: 'bp1',
          num: 1,
          stele: [1, 4, 0],
          shortTitle: '塞纳快梯',
          tag: '🏗️ 蓝图① · 塞纳云端快梯',
          canvasHint: '🏗️ 答对升起「塞纳鎏金快梯」',
          winPromise: '直接在正前方升起「鎏金信号快梯」，2 步登上二层发射台！',
          missCost: '快梯断电！需退回起点左转，搭乘老式「手动塞纳升降柱」爬升。',
          ghostTiles: [[1, 3, 1]],
          q: '阿蓝深耕 5G/6G 国际通信标准化 10 年，去欧洲等地开 3GPP 标准会一年大约跨洲出差几次？',
          opts: [
            { t: '「一年约 6 次国际会议（欧洲 3 次 + 北美 1 次 + 亚洲 1 次 + 国内 1 次）」', ok: true },
            { t: '「十年来全程线上连线，从未出国开过会」', ok: false },
            { t: '「每月飞 4 次巴黎，几乎住进埃菲尔铁塔」', ok: false },
          ],
          goldStory: '✨ 塞纳鎏金快梯升起！10 年 53 次国际会议、200+ 篇 3GPP 独立文稿、150+ 全球专利，巴黎去过三回！',
          detourRoast: '🔌 信号丢包啦！快梯没通电，只能退回左侧坐老式「手动塞纳升降柱」慢慢摇上去咯～',
        },
        {
          id: 'bp2',
          num: 2,
          stele: [1, 2, 2],
          shortTitle: '3GPP电波廊',
          tag: '📡 蓝图② · 3GPP 旋转电波廊',
          canvasHint: '📡 答对自动对准「3GPP 电波廊」',
          winPromise: '「鎏金 3GPP 电波廊」自动东西接通，一路畅行至东端发射台！',
          missCost: '电波廊转偏 90° 卡死！需先踩北侧重置踏板，再手动旋转廊桥。',
          ghostTiles: [[2, 2, 2], [3, 2, 2], [4, 2, 2]],
          q: '在国际标准会场上用英文写技术提案与各方代表交锋，阿蓝觉得它像大学哪段经历的延续？',
          opts: [
            { t: '「像电子科大辩论队（会长 / 全国三等奖）的延续——用英文立论与反驳」', ok: true },
            { t: '「像在校园话剧社背诵莎士比亚长独白」', ok: false },
            { t: '「像在食堂窗口帮室友抢最后一份回锅肉」', ok: false },
          ],
          goldStory: '✨ 3GPP 电波廊自动校准！成电杯冠军、川渝亚军、全国三等奖的辩论功底，一路延续进了通信标准会场。',
          detourRoast: '📡 提案被反驳啦！电波廊转偏了 90°，先踩亮北侧重置踏板，再手动把廊桥转平吧～',
        },
        {
          id: 'bp3',
          num: 3,
          stele: [5, 2, 2],
          shortTitle: '5G错觉光桥',
          tag: '✨ 蓝图③ · 5G 光束视觉错觉桥',
          canvasHint: '✨ 答对激活「5G 光束错觉桥」跨渊',
          winPromise: '立刻锁相激活「5G 光束错觉桥」，在 2.5D 透视中直接踏空跨进巴黎星穹岛！',
          missCost: '5G 波束失锁！需绕到南侧应急阳台踩亮备用天线，再手动校准错觉光束。',
          ghostTiles: [[5.5, 2.25, 2.5]], // seam midpoint between (5,2,2) and (7,3,3)
          isIllusionBp: true,
          q: '关于和朋友相处，阿蓝在「关于我」特意放了一张提前坦白卡，他坦白的小毛病是？',
          opts: [
            { t: '「真心在意每一段关系，但回微信经常有点拖延——急事直接连戳两下或打语音！」', ok: true },
            { t: '「手机 24 小时秒回所有群消息，从不超 3 秒」', ok: false },
            { t: '「只用摩尔斯电码和朋友发短信」', ok: false },
          ],
          goldStory: '✨ 5G 光束视觉错觉桥锁相成功！脑子里早就写完 500 字回复却忘了按发送——下次他慢回记得戳两下！',
          detourRoast: '📶 5G 波束失锁啦！先绕到南侧应急阳台踩亮备用天线，再手动校准错觉光束跨过深渊吧～',
        },
      ],
      buildTopology(st) {
        const tiles = [];
        const edges = [];
        const rotators = [];
        const lifts = [];
        const switches = [];
        const cranks = [];
        let illusionSeam = null;

        // BP1: gold express stair vs detour left hydraulic lift
        if (st.bp.bp1 === 'gold') {
          tiles.push({ x: 1, y: 3, z: 1, kind: 'bp-gold', bpId: 'bp1', style: 'stair' });
          edges.push(['1,4,0', '1,3,1'], ['1,3,1', '1,2,2']);
        } else if (st.bp.bp1 === 'detour') {
          tiles.push({ x: 0, y: 2, z: 2, kind: 'detour', bpId: 'bp1' });
          lifts.push({ id: 'l1', bpId: 'bp1', x: 0, y: 3, zLow: 0, zHigh: 2, labelUp: '⬆️ 手动升起塞纳液压柱', labelDown: '⬇️ 降下塞纳液压柱' });
        }

        // BP2: gold 3GPP corridor vs detour jammed rotator + north reset pedal
        if (st.bp.bp2 === 'gold') {
          tiles.push({ x: 2, y: 2, z: 2, kind: 'bp-gold', bpId: 'bp2', style: 'radio' });
          tiles.push({ x: 3, y: 2, z: 2, kind: 'bp-gold', bpId: 'bp2', style: 'radio-hub' });
          tiles.push({ x: 4, y: 2, z: 2, kind: 'bp-gold', bpId: 'bp2', style: 'radio' });
        } else if (st.bp.bp2 === 'detour') {
          switches.push({ id: 'sw2', x: 1, y: 1, z: 2, bpId: 'bp2', label: '踩亮信号重置踏板' });
          tiles.push({ x: 1, y: 1, z: 2, kind: 'detour-switch', bpId: 'bp2', meta: { swId: 'sw2' } });
          rotators.push({
            id: 'r2', bpId: 'bp2', px: 3, py: 2, pz: 2, initRot: 1,
            needsSwitch: 'sw2',
            label: '⚙️ 手动旋转电波廊',
            lockedLabel: '🔒 先踩北侧重置踏板',
            arms: [[-1, 0], [0, 0], [1, 0]],
            isRadio: true,
          });
        }

        // BP3: TRUE 2.5D Isometric Optical Illusion 5G Beam Bridge (5,2,2) <-> (7,3,3)!
        if (st.bp.bp3 === 'gold') {
          edges.push(['5,2,2', '7,3,3']);
          illusionSeam = { from: [5, 2, 2], to: [7, 3, 3], mode: 'gold', label: '✨ 5G 鎏金错觉光桥已锁相！' };
        } else if (st.bp.bp3 === 'detour') {
          tiles.push({ x: 5, y: 3, z: 2, kind: 'detour', bpId: 'bp3' });
          switches.push({ id: 'sw3', x: 5, y: 4, z: 2, bpId: 'bp3', label: '踩亮备用天线踏板' });
          tiles.push({ x: 5, y: 4, z: 2, kind: 'detour-switch', bpId: 'bp3', meta: { swId: 'sw3' } });
          const aligned = !!st.cranks.prism3;
          cranks.push({
            id: 'prism3', bpId: 'bp3',
            needsSwitch: 'sw3',
            label: aligned ? '✓ 备用 5G 错觉光束已对齐' : '📡 手动对准 5G 错觉光束',
            lockedLabel: '🔒 先踩南侧备用天线踏板',
            done: aligned,
            tiles: [[5.5, 2.25]],
          });
          if (aligned) {
            edges.push(['5,2,2', '7,3,3']);
            illusionSeam = { from: [5, 2, 2], to: [7, 3, 3], mode: 'detour', label: '📡 备用 5G 错觉光束已手动校准！' };
          }
        }

        return { tiles, edges, rotators, lifts, switches, cranks, illusionSeam };
      },
      guideText(st) {
        if (!st.bp.bp1) return '① 点击前方蓝图石碑答第 1 题，升起塞纳云端快梯！';
        if (st.bp.bp1 === 'detour' && !st.bp.bp2 && st.pos.z < 2) {
          if (st.lifts.l1) return '⬇️ 塞纳液压柱在二层！点击「降下塞纳液压柱」召回底层再站上去！';
          if (st.pos.x === 0 && st.pos.y === 3) return '⬆️ 已站上塞纳液压柱！点击「手动升起塞纳液压柱」登上二层！';
          return '🏗️ 快梯未通电：退回左侧走上蓝色「塞纳液压柱」手动升到二层！';
        }
        if (!st.bp.bp2) return '② 走到二层石碑答第 2 题，自动校准 3GPP 旋转电波廊！';
        if (st.bp.bp2 === 'detour') {
          if (!st.switches.sw2) return '🔧 电波廊卡住了：先踩亮北侧重置踏板解锁转盘！';
          if ((st.rot.r2 || 0) % 2 !== 0) return '⚙️ 点击「手动旋转电波廊」把它转成东西接通！';
        }
        if (!st.bp.bp3) return '③ 来到东端发射台答第 3 题，激活 5G 光束视觉错觉桥！';
        if (st.bp.bp3 === 'detour') {
          if (!st.switches.sw3) return '📡 波束失锁：先走到南侧应急阳台踩亮备用天线踏板！';
          if (!st.cranks.prism3) return '📡 天线已通电！点击「手动对准 5G 错觉光束」接通空中铁塔岛！';
        }
        return '🗼 5G 视觉错觉已接通！点击右上方悬浮的「巴黎星穹信号灯塔」踏空登顶！';
      },
    },

    // ---------- TOWER III · 班夫极光琴键殿 ----------
    {
      id: 'banff',
      idx: 2,
      city: '加拿大 · 班夫',
      name: '塔 III · 班夫极光琴键殿',
      shortName: '班夫极光琴键殿',
      subtitle: '冰川琴键桥 · 五音阶梯 · 极光苍穹桥',
      theme: 'banff',
      postcard: '/assets/travel/banff.webp',
      visited: '2026.11',
      caption: '2026.11 加拿大班夫 · 标准会议间隙一路开进国家公园，公路尽头是连绵落基雪峰',
      summitLabel: '星穹音乐亭',
      summitStory: '极光在落基雪峰上空轻轻翻涌，音阶琴键一路亮至星穹音乐亭——3 城建筑师旅程圆满收官，支持导出三城明信片长卷！',
      palette: {
        skyTop: '#0b182e', skyMid: '#1a3c5c', skyBot: '#4c8e96',
        top: '#f3fbfc', left: '#bcd5e0', right: '#658fa8',
        accent: '#63e2c6', wood: '#f0c665', water: 'rgba(99, 226, 198, 0.22)',
        goldTop: '#fff6d1', goldLeft: '#8ee6cf', goldRight: '#469c92',
        detourTop: '#c4d4e2', detourLeft: '#7f98b0', detourRight: '#4d657d',
      },
      start: [0, 4, 0],
      goal: [0, 1, 3],
      fixedTiles: [
        [0, 4, 0],
        [1, 4, 0], // BP1 stele
        [4, 4, 0], // BP2 stele
        [4, 1, 2], // BP3 stele
        [1, 1, 3], // Summit Music Pavilion Entry
        [0, 1, 3], // Summit Star-Dome Music Pavilion
      ],
      sprucePillars: [[0, 4, -1], [1, 4, -1], [4, 4, -1], [4, 1, 1], [4, 1, 0], [1, 1, 2], [0, 1, 2]],
      trees: [[0, 3, 0], [5, 0, 2]],
      blueprints: [
        {
          id: 'bp1',
          num: 1,
          stele: [1, 4, 0],
          shortTitle: '冰川琴键桥',
          tag: '🎹 蓝图① · 冰川彩虹琴键桥',
          canvasHint: '🎹 答对奏响「极光琴键桥」',
          winPromise: '奏响 C-D 音阶，升起 2 格「极光彩虹琴键桥」直通冰湖舞台！',
          missCost: '琴键结冰！切出南侧「冻结冰板绕行道」，需手动除霜升桥。',
          ghostTiles: [[2, 4, 0], [3, 4, 0]],
          q: '去完加拿大班夫落基山，阿蓝顺路在卡尔加里做了一件工程师圈超酷的事，是？',
          opts: [
            { t: '「给一群 3GPP 标准工程师组成的摇滚乐队做全场多机位直播！」', ok: true },
            { t: '「报名参加了卡尔加里冰球职业队当守门员」', ok: false },
            { t: '「在雪山顶开了一家 24 小时奶茶快闪店」', ok: false },
          ],
          goldStory: '✨ 极光彩虹琴键升起！白天写通信标准、晚上用 OBS 给工程师摇滚乐队掌镜多机位直播！',
          detourRoast: '🧊 哈哈奶茶快闪店还没开张！琴键冻住啦，先点击「手动除霜升起冰桥」从南侧绕路过去吧～',
        },
        {
          id: 'bp2',
          num: 2,
          stele: [4, 4, 0],
          shortTitle: '五音升降阶',
          tag: '🎸 蓝图② · 摇滚五音极光阶',
          canvasHint: '🎸 答对升起「五音极光琴阶」',
          winPromise: 'E-G 五声音阶琴键阶凌空绽放，伴随和弦直登二层极光廊！',
          missCost: '音响断电！需走东侧应急通道，搭乘「手动五音升降柱」摇上二层。',
          ghostTiles: [[4, 3, 1], [4, 2, 2]],
          q: '当过传奇扑克荷官与裁判、也爱五月天和泽野弘之，如今阿蓝对「游戏与音乐」的新感悟是？',
          opts: [
            { t: '「音乐是灵魂出口；朋友大过输赢，亲手创造让人微笑的快乐比赢牌更珍贵」', ok: true },
            { t: '「每局牌必须把胜率精确算到小数点后四位」', ok: false },
            { t: '「早已彻底退坑游戏，只听古典交响乐」', ok: false },
          ],
          goldStory: '✨ 五音极光琴阶奏响！从初中《梦幻西游》到武汉五月天现场，他始终把热爱和快乐分享给朋友。',
          detourRoast: '🎸 音响断电啦！走东侧应急通道站上蓝色「五音升降柱」，手动摇到二层吧～',
        },
        {
          id: 'bp3',
          num: 3,
          stele: [4, 1, 2],
          shortTitle: '极光苍穹桥',
          tag: '🌌 蓝图③ · 极光七彩苍穹桥',
          canvasHint: '🌌 答对架起「极光苍穹拱桥」',
          winPromise: 'A-B 高音彩虹拱桥横跨极光夜空，直接奏响尾声登顶星穹音乐亭！',
          missCost: '极光拱桥消散！需先踩北侧调音踏板，再手动旋转冰晶桥接通音乐亭。',
          ghostTiles: [[3, 1, 2], [2, 1, 3]],
          q: '建起这座零广告、放满 92 城光影与 8.7kg 蓝猫的个人小站，阿蓝最想留给来访者的话是？',
          opts: [
            { t: '「希望我们成为朋友；哪怕只是一期一会，也曾在这束微光里彼此照亮」', ok: true },
            { t: '「单纯当成一份冷冰冰的电子版简历 PDF」', ok: false },
            { t: '「做成满屏弹窗广告的流量门户网站」', ok: false },
          ],
          goldStory: '✨ 极光苍穹拱桥全音阶贯通！一期一会，真诚高于精致——踏上彩虹琴键迎接三城终章吧！',
          detourRoast: '🌌 才不是冷冰冰的简历！极光拱桥消散了，快踩亮北侧调音踏板再手动旋转冰晶桥登顶吧～',
        },
      ],
      buildTopology(st) {
        const tiles = [];
        const edges = [];
        const rotators = [];
        const lifts = [];
        const switches = [];
        const cranks = [];

        // BP1: Rainbow piano keys C, D vs detour frosted planks
        if (st.bp.bp1 === 'gold') {
          tiles.push({ x: 2, y: 4, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'piano', noteIdx: 0 });
          tiles.push({ x: 3, y: 4, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'piano', noteIdx: 1 });
        } else if (st.bp.bp1 === 'detour') {
          const raised = !!st.cranks.c1;
          tiles.push({ x: 1, y: 5, z: 0, kind: 'detour', bpId: 'bp1' });
          tiles.push({ x: 4, y: 5, z: 0, kind: 'detour', bpId: 'bp1' });
          tiles.push({ x: 2, y: 5, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } });
          tiles.push({ x: 3, y: 5, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } });
          cranks.push({ id: 'c1', bpId: 'bp1', label: raised ? '✓ 除霜冰桥已升起' : '🔧 手动除霜升起冰桥', done: raised, tiles: [[2, 5], [3, 5]] });
        }

        // BP2: Ascending E, G piano keys vs detour east manual column lift
        if (st.bp.bp2 === 'gold') {
          tiles.push({ x: 4, y: 3, z: 1, kind: 'bp-gold', bpId: 'bp2', style: 'piano', noteIdx: 2 });
          tiles.push({ x: 4, y: 2, z: 2, kind: 'bp-gold', bpId: 'bp2', style: 'piano', noteIdx: 3 });
          edges.push(['4,4,0', '4,3,1'], ['4,3,1', '4,2,2']);
        } else if (st.bp.bp2 === 'detour') {
          tiles.push({ x: 5, y: 4, z: 0, kind: 'detour', bpId: 'bp2' });
          tiles.push({ x: 5, y: 2, z: 2, kind: 'detour', bpId: 'bp2' });
          tiles.push({ x: 5, y: 1, z: 2, kind: 'detour', bpId: 'bp2' });
          lifts.push({ id: 'l2', bpId: 'bp2', x: 5, y: 3, zLow: 0, zHigh: 2, labelUp: '⬆️ 手动升起五音柱', labelDown: '⬇️ 降下五音柱' });
        }

        // BP3: Rainbow A, B aurora arch vs detour north switch + crystal rotator
        if (st.bp.bp3 === 'gold') {
          tiles.push({ x: 3, y: 1, z: 2, kind: 'bp-gold', bpId: 'bp3', style: 'piano', noteIdx: 4 });
          tiles.push({ x: 2, y: 1, z: 3, kind: 'bp-gold', bpId: 'bp3', style: 'piano', noteIdx: 5 });
          edges.push(['3,1,2', '2,1,3']);
        } else if (st.bp.bp3 === 'detour') {
          switches.push({ id: 'sw3', x: 4, y: 0, z: 2, bpId: 'bp3', label: '踩亮北侧调音踏板' });
          tiles.push({ x: 4, y: 0, z: 2, kind: 'detour-switch', bpId: 'bp3', meta: { swId: 'sw3' } });
          rotators.push({
            id: 'r3', bpId: 'bp3', px: 2, py: 0, pz: 2, initRot: 1,
            needsSwitch: 'sw3',
            label: '⚙️ 手动旋转冰晶桥',
            lockedLabel: '🔒 先踩北侧调音踏板',
            arms: [[-1, 0], [0, 0], [1, 0]],
            isCrystal: true,
          });
          // When rotator aligns E-W, (1,0,2) connects up-left to Summit Entry (1,1,3)
          if ((st.rot.r3 ?? 1) % 2 === 0) {
            edges.push(['1,0,2', '1,1,3']);
          }
        }

        return { tiles, edges, rotators, lifts, switches, cranks, illusionSeam: null };
      },
      guideText(st) {
        if (!st.bp.bp1) return '① 点击前方蓝图石碑答第 1 题，奏响冰川彩虹琴键桥！';
        if (st.bp.bp1 === 'detour' && !st.cranks.c1) return '🔧 琴键结冰了：点击下方「手动除霜升起冰桥」，绕南侧过湖！';
        if (!st.bp.bp2) return '② 来到冰湖乐台石碑答第 2 题，升起摇滚五音极光阶！';
        if (st.bp.bp2 === 'detour' && !st.bp.bp3 && st.pos.z < 2) {
          if (st.lifts.l2) return '⬇️ 五音柱在二层！点击「降下五音柱」召回底层再乘梯上二层！';
          if (st.pos.x === 5 && st.pos.y === 3) return '⬆️ 阿蓝已站上五音升降柱！点击「手动升起五音柱」登上二层！';
          return '🏗️ 音响断电：走东侧绕道站上蓝色「五音升降柱」再点击升起！';
        }
        if (!st.bp.bp3) return '③ 走到极光廊石碑答第 3 题，架起极光七彩苍穹桥！';
        if (st.bp.bp3 === 'detour') {
          if (!st.switches.sw3) return '🔧 拱桥消散：先踩亮北侧调音踏板解锁旋转冰晶桥！';
          if ((st.rot.r3 ?? 1) % 2 !== 0) return '⚙️ 点击「手动旋转冰晶桥」把它转平接通星穹音乐亭！';
        }
        return '🌌 极光圣殿已贯通！点击最高处「星穹音乐亭」合成班夫明信片与三城纪念长卷！';
      },
    },
  ];

  // =========================================================================
  // AMBIENT CELESTA / PENTATONIC HARP & ARCHITECTURAL CONSTRUCTION SYNTH
  // =========================================================================
  let sfxOn = true, actx = null, echo = null;
  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        const c = new AC();
        const d = c.createDelay(1.0), fb = c.createGain(), wet = c.createGain();
        d.delayTime.value = 0.30; fb.gain.value = 0.36; wet.gain.value = 0.34;
        d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(c.destination);
        actx = c;
        echo = d;
      }
      if (actx.state === 'suspended') actx.resume();
      return { c: actx, e: echo };
    } catch { actx = null; echo = null; return null; }
  }
  function tone(freq, vol = 0.06, dur = 1.4, delay = 0, type = 'sine') {
    const a = getAudio(); if (!a) return;
    try {
      const t = a.c.currentTime + delay;
      const o = a.c.createOscillator(), g = a.c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      o.connect(g); g.connect(a.c.destination); if (a.e) g.connect(a.e);
      o.start(t); o.stop(t + dur + 0.06);
    } catch {}
  }
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99];
  const PIANO_COLORS = [
    { top: '#ffe4ea', left: '#f29eb3', right: '#be647c' }, // C rose
    { top: '#ffeed9', left: '#f4b572', right: '#bd7c3b' }, // D apricot
    { top: '#fff8d4', left: '#ebd265', right: '#b3982e' }, // E gold
    { top: '#dffbf2', left: '#6fd8bc', right: '#3a9b82' }, // G mint
    { top: '#dff2ff', left: '#75bff5', right: '#3d82b8' }, // A azure
    { top: '#eee6ff', left: '#a890f0', right: '#6b55b5' }, // B violet
  ];
  function sfxStep(i, noteIdx) {
    const f = noteIdx != null ? SCALE[noteIdx % SCALE.length] * 1.5 : SCALE[(i % 6) + 2];
    tone(f, 0.042, 0.65, 0, 'sine');
  }
  function sfxGoldBuild() {
    [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => tone(f, 0.072, 1.85, i * 0.075, 'sine'));
  }
  function sfxDetourBuild() {
    tone(220, 0.065, 0.35, 0, 'triangle');
    tone(185, 0.065, 0.48, 0.11, 'sawtooth');
    tone(155.56, 0.055, 0.52, 0.22, 'triangle');
  }
  function sfxGear() {
    tone(164.81, 0.075, 0.32, 0, 'triangle');
    tone(246.94, 0.055, 0.42, 0.08, 'sine');
  }
  function sfxSwitch() {
    tone(440, 0.065, 0.55, 0, 'sine');
    tone(659.25, 0.065, 0.85, 0.08, 'sine');
  }
  function sfxSummit() {
    [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((f, i) => tone(f, 0.078, 2.4, i * 0.09, 'sine'));
  }

  // =========================================================================
  // PERSISTENCE (Per-Tower Clear + Best Gold Blueprint Count 0..3)
  // =========================================================================
  function loadSave() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
  }
  function recordTowerClear(towerId, goldCount) {
    const db = loadSave();
    const prev = db[towerId];
    db[towerId] = {
      cleared: true,
      bestGold: Math.max(prev?.bestGold ?? -1, goldCount),
    };
    try { localStorage.setItem(LS_KEY, JSON.stringify(db)); } catch {}
    return db;
  }

  // =========================================================================
  // BUILD DOM SHELL
  // =========================================================================
  host.innerHTML = `
    <div class="mv-root">
      <div class="mv-ribbon">
        <div class="mv-title-group">
          <span class="mv-dot"></span>
          <strong>《光影建筑师 · 记忆之塔》</strong>
          <small>沿途答蓝图造光桥 · 答对鎏金直通 · 答错手动绕行 · 登顶直出实拍明信片</small>
        </div>
        <div class="mv-tools">
          <button type="button" id="mv-collage-top-btn" class="mv-btn is-gold" hidden>📥 三城明信片长卷</button>
          <button type="button" id="mv-sfx-btn" class="mv-btn is-on">🔔 音效开</button>
          <button type="button" id="mv-hint-btn" class="mv-btn">💡 提示</button>
          <button type="button" id="mv-reset-btn" class="mv-btn">↺ 重玩本塔</button>
        </div>
      </div>

      <div id="mv-chapters" class="mv-chapters"></div>

      <div class="mv-stage-card">
        <div class="mv-stage-wrap" id="mv-stage-wrap">
          <canvas id="mv-canvas" class="mv-canvas"></canvas>
          <div class="mv-hud-bar">
            <span id="mv-goal-pill" class="mv-goal-pill">点击蓝图石碑答题造桥</span>
            <div class="mv-hud-right">
              <span class="mv-shard-pill" id="mv-shard-pill">🖼️ 显影 <span class="mv-seal-dots" id="mv-shard-dots"></span></span>
              <span class="mv-seal-pill" id="mv-seal-pill">👑 金印 <span class="mv-seal-dots" id="mv-seal-dots"></span></span>
            </div>
          </div>
          <div id="mv-toast" class="mv-toast" hidden></div>
          <div id="mv-modal" class="mv-modal" hidden></div>
        </div>
        <div class="mv-dock">
          <div id="mv-mech-btns" class="mv-mech-btns"></div>
          <div id="mv-bp-strip" class="mv-bp-strip"></div>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('mv-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('mv-stage-wrap');
  const modalEl = document.getElementById('mv-modal');
  const toastEl = document.getElementById('mv-toast');

  let saveDb = loadSave();
  let towerIdx = 0;
  let state = null;
  let W = 900, H = 506, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null, lastTs = 0, time = 0;
  let hintGlow = false;
  let toastTimer = null;

  // Ambient clouds & stars
  const CLOUDS = Array.from({ length: 7 }, (_, i) => ({
    x: (i * 0.16) % 1, y: 0.13 + (i % 4) * 0.14,
    w: 68 + (i % 3) * 44, sp: 0.0055 + (i % 3) * 0.0028,
  }));
  const STARS = Array.from({ length: 46 }, (_, i) => ({
    x: ((i * 37 + 11) % 100) / 100, y: ((i * 23 + 7) % 54) / 100,
    r: 0.85 + (i % 3) * 0.6, ph: i * 0.73,
  }));

  function showToast(msg, isDetour = false, ms = 4800) {
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.toggle('is-detour', !!isDetour);
    toastEl.hidden = false;
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, ms);
  }

  // =========================================================================
  // GRAPH / WALKABLE TOPOLOGY ENGINE (Pure & Deterministic)
  // =========================================================================
  function getWalkableNodes(t, st) {
    const map = new Map();
    const topo = t.buildTopology(st);
    const add = (x, y, z, kind = 'stone', meta = null) => {
      map.set(keyOf(x, y, z), { x, y, z, kind, meta });
    };

    t.fixedTiles.forEach(([x, y, z]) => {
      const isGoal = x === t.goal[0] && y === t.goal[1] && z === t.goal[2];
      const bp = t.blueprints.find(b => b.stele[0] === x && b.stele[1] === y && b.stele[2] === z);
      add(x, y, z, isGoal ? 'goal' : bp ? 'stele' : 'stone', bp || null);
    });

    topo.tiles.forEach(tile => {
      if (tile.walkable === false) return;
      add(tile.x, tile.y, tile.z, tile.kind, { bpId: tile.bpId, style: tile.style, noteIdx: tile.noteIdx, ...(tile.meta || {}) });
    });

    topo.rotators.forEach(r => {
      const deg90 = (((st.rot[r.id] ?? r.initRot) % 4) + 4) % 4;
      r.arms.forEach(([dx, dy]) => {
        let rx = dx, ry = dy;
        for (let k = 0; k < deg90; k++) { const nx = -ry; ry = rx; rx = nx; }
        add(r.px + rx, r.py + ry, r.pz, dx === 0 && dy === 0 ? 'pivot' : 'rot-arm', r);
      });
    });

    topo.lifts.forEach(l => {
      const z = st.lifts[l.id] ? l.zHigh : l.zLow;
      add(l.x, l.y, z, 'lift', l);
    });

    return { map, topo };
  }

  function buildAdjacency(nodes, extraEdges) {
    const adj = new Map();
    const link = (a, b) => {
      if (!nodes.has(a) || !nodes.has(b)) return;
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      if (!adj.get(a).includes(b)) adj.get(a).push(b);
      if (!adj.get(b).includes(a)) adj.get(b).push(a);
    };
    nodes.forEach((n, k) => {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nk = keyOf(n.x + dx, n.y + dy, n.z);
        if (nodes.has(nk)) link(k, nk);
      });
    });
    extraEdges.forEach(([a, b]) => link(a, b));
    return adj;
  }

  function findPath(t, st, targetKey) {
    const { map: nodes, topo } = getWalkableNodes(t, st);
    const startKey = keyOf(st.pos.x, st.pos.y, st.pos.z);
    if (!nodes.has(targetKey) || startKey === targetKey) return null;
    const adj = buildAdjacency(nodes, topo.edges);
    const q = [startKey];
    const prev = new Map([[startKey, null]]);
    while (q.length) {
      const cur = q.shift();
      if (cur === targetKey) break;
      for (const nb of (adj.get(cur) || [])) {
        if (!prev.has(nb)) { prev.set(nb, cur); q.push(nb); }
      }
    }
    if (!prev.has(targetKey)) return null;
    const out = [];
    let cur = targetKey;
    while (cur && cur !== startKey) {
      out.push(nodes.get(cur));
      cur = prev.get(cur);
    }
    return out.reverse();
  }

  function reachableKeys(t, st) {
    const { map: nodes, topo } = getWalkableNodes(t, st);
    const startKey = keyOf(st.pos.x, st.pos.y, st.pos.z);
    const adj = buildAdjacency(nodes, topo.edges);
    const vis = new Set([startKey]);
    const q = [startKey];
    while (q.length) {
      const c = q.shift();
      for (const nb of (adj.get(c) || [])) {
        if (!vis.has(nb)) { vis.add(nb); q.push(nb); }
      }
    }
    return vis;
  }

  // =========================================================================
  // AUTO-FIT ISOMETRIC CAMERA (Zero Clipping on 1440px & 390px!)
  // =========================================================================
  function computeTowerBounds(t) {
    // Include fixed tiles + all possible gold & detour coordinates so camera stays calm & steady
    const pts = [
      ...t.fixedTiles,
      ...t.sprucePillars,
      ...t.blueprints.flatMap(b => b.ghostTiles),
    ];
    // Sample both all-gold and all-detour topologies to guarantee zero edge clipping!
    ['gold', 'detour'].forEach(mode => {
      const mock = {
        bp: { bp1: mode, bp2: mode, bp3: mode },
        cranks: { c1: true, prism3: true },
        rot: { r2: 0, r3: 0 },
        lifts: { l1: true, l2: true, l3: true },
        switches: { sw2: true, sw3: true },
      };
      const topo = t.buildTopology(mock);
      topo.tiles.forEach(p => pts.push([p.x, p.y, p.z]));
      topo.lifts.forEach(l => { pts.push([l.x, l.y, l.zLow]); pts.push([l.x, l.y, l.zHigh]); });
      topo.rotators.forEach(r => {
        for (let k = 0; k < 2; k++) {
          r.arms.forEach(([dx, dy]) => {
            const rx = k === 0 ? dx : -dy, ry = k === 0 ? dy : dx;
            pts.push([r.px + rx, r.py + ry, r.pz]);
          });
        }
      });
    });

    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    pts.forEach(([x, y, z]) => {
      const u = x - y;
      const v = (x + y) * 0.5 - z;
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    });
    // Add architectural headroom above summit & base pillar margin below
    return { minU: minU - 1.35, maxU: maxU + 1.35, minV: minV - 1.85, maxV: maxV + 1.45 };
  }
  const TOWER_BOUNDS = TOWERS.map(computeTowerBounds);

  function isoMetrics() {
    const b = TOWER_BOUNDS[towerIdx];
    const spanU = Math.max(4, b.maxU - b.minU);
    const spanV = Math.max(4, b.maxV - b.minV);
    const padX = W * 0.055;
    const padTop = H * 0.135; // leaves clean room for top HUD pill
    const padBot = H * 0.07;
    const availW = Math.max(180, W - padX * 2);
    const availH = Math.max(140, H - padTop - padBot);
    const unit = Math.min(availW / spanU, availH / spanV);
    const midU = (b.minU + b.maxU) * 0.5;
    const midV = (b.minV + b.maxV) * 0.5;
    return {
      tw: unit,
      th: unit * 0.5,
      zh: unit, // Exact 2 * th so (+1,+1,+1) projects to identical screen pixel!
      cx: W * 0.5 - midU * unit,
      cy: padTop + availH * 0.5 - midV * unit,
    };
  }

  function project(x, y, z) {
    const m = isoMetrics();
    return {
      sx: m.cx + (x - y) * m.tw,
      sy: m.cy + (x + y) * m.th - z * m.zh,
      tw: m.tw, th: m.th, zh: m.zh,
    };
  }

  // =========================================================================
  // LOAD TOWER & STATE MANAGEMENT
  // =========================================================================
  function loadTower(idx) {
    towerIdx = idx;
    const t = TOWERS[idx];
    state = {
      bp: { bp1: null, bp2: null, bp3: null }, // null | 'gold' | 'detour'
      buildAnim: { bp1: 0, bp2: 0, bp3: 0 },
      rot: { r2: t.id === 'paris' ? 1 : 0, r3: 1 },
      rotVisual: { r2: (t.id === 'paris' ? 1 : 0) * (Math.PI / 2), r3: Math.PI / 2 },
      lifts: { l1: false, l2: false, l3: false },
      liftVisual: { l1: 0, l2: 0, l3: 0 },
      switches: { sw2: false, sw3: false },
      cranks: { c1: false, prism3: false },
      crankVisual: { c1: -1 },
      pos: { x: t.start[0], y: t.start[1], z: t.start[2] },
      drawPos: { x: t.start[0], y: t.start[1], z: t.start[2] },
      catPos: { x: t.start[0] - 0.32, y: t.start[1] + 0.25, z: t.start[2] + 0.35 },
      stepFrom: null,
      stepTo: null,
      stepT: 0,
      pathQueue: [],
      pendingBpId: null,
      stepCount: 0,
      summitTriggered: false,
      beamAlpha: 0,
      catCelebrate: 0,
      catSweat: 0,
      shutterFlash: 0,
      particles: [],
      ripples: [],
    };
    hintGlow = false;
    modalEl.hidden = true;
    toastEl.hidden = true;
    renderChapters();
    renderHudAndDock();
  }

  function spawnParticles(x, y, z, color, count = 22, speed = 75) {
    const p = project(x, y, z);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const sp = speed * (0.45 + Math.random() * 0.85);
      state.particles.push({
        x: p.sx, y: p.sy - 6,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp * 0.65 - 35 - Math.random() * 45,
        r: 2 + Math.random() * 2.8,
        color,
        life: 0.75 + Math.random() * 0.55,
        maxLife: 1.3,
      });
    }
  }

  function getActiveNextBlueprint(t, st) {
    return t.blueprints.find(b => !st.bp[b.id]) || null;
  }

  // =========================================================================
  // MECHANISM CONTROLS (Manual Detour Cranks / Rotators / Lifts)
  // =========================================================================
  function triggerCrank(crankId) {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered) return;
    const t = TOWERS[towerIdx];
    const topo = t.buildTopology(state);
    const cr = topo.cranks.find(c => c.id === crankId);
    if (!cr || cr.done) return;
    if (cr.needsSwitch && !state.switches[cr.needsSwitch]) {
      showToast('🔒 请先走上去踩亮旁边的应急踏板，再手动操作机关！', true, 3000);
      tone(190, 0.05, 0.25, 0, 'triangle');
      return;
    }
    state.cranks[crankId] = true;
    sfxGear();
    if (crankId === 'prism3') {
      sfxGoldBuild();
      spawnParticles(5, 2, 2, '#69e8f5', 28, 90);
      spawnParticles(7, 3, 3, '#f7d87c', 24, 80);
      showToast('📡 备用 5G 错觉光束校准完成！快走过发射台踏空登顶！', false, 3600);
    } else {
      cr.tiles.forEach(([tx, ty]) => spawnParticles(tx, ty, 0, '#9db9d6', 14, 60));
      showToast('🔧 应急绕行桥已手动摇平！可以绕路通过啦～', true, 3200);
    }
    hintGlow = false;
    renderHudAndDock();
  }

  function triggerRotate(rid) {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered) return;
    const t = TOWERS[towerIdx];
    const topo = t.buildTopology(state);
    const r = topo.rotators.find(x => x.id === rid);
    if (!r) return;
    if (r.needsSwitch && !state.switches[r.needsSwitch]) {
      showToast('🔒 齿轮卡死啦！请先走去踩亮旁边的橙色应急踏板解锁！', true, 3200);
      tone(190, 0.05, 0.28, 0, 'triangle');
      return;
    }
    // Check if standing on a moving arm (not pivot)
    const deg90 = (((state.rot[rid] ?? r.initRot) % 4) + 4) % 4;
    const onArm = r.arms.some(([dx, dy]) => {
      if (dx === 0 && dy === 0) return false;
      let rx = dx, ry = dy;
      for (let k = 0; k < deg90; k++) { const nx = -ry; ry = rx; rx = nx; }
      return state.pos.x === r.px + rx && state.pos.y === r.py + ry && state.pos.z === r.pz;
    });
    if (onArm) {
      showToast('⚠️ 请先让阿蓝离开旋转桥臂，再手动转动桥梁！', true, 2800);
      return;
    }
    state.rot[rid] = ((state.rot[rid] ?? r.initRot) + 1) % 4;
    sfxGear();
    spawnParticles(r.px, r.py, r.pz, '#a9c6e0', 14, 55);
    hintGlow = false;
    renderHudAndDock();
  }

  function triggerLift(lid) {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered) return;
    const t = TOWERS[towerIdx];
    const topo = t.buildTopology(state);
    const l = topo.lifts.find(x => x.id === lid);
    if (!l) return;
    const riding = state.pos.x === l.x && state.pos.y === l.y;
    state.lifts[lid] = !state.lifts[lid];
    const newZ = state.lifts[lid] ? l.zHigh : l.zLow;
    if (riding) state.pos.z = newZ;
    sfxGear();
    spawnParticles(l.x, l.y, newZ, '#8cd6e6', 16, 65);
    hintGlow = false;
    renderHudAndDock();
  }

  // =========================================================================
  // BLUEPRINT QUIZ MODAL (Immediate Architectural Morphing Upon Answer!)
  // =========================================================================
  function openBlueprintModal(bp) {
    if (state.bp[bp.id] || state.summitTriggered) return;
    const t = TOWERS[towerIdx];
    const opts = [...bp.opts].sort(() => Math.random() - 0.5);
    modalEl.innerHTML = `
      <div class="mv-modal-head">
        <span class="mv-m-kicker">📐 ${bp.tag} · 答题驱动建筑变形</span>
        <button type="button" class="mv-m-close" id="mv-m-close" aria-label="暂缓关闭">✕</button>
      </div>
      <h3>激活蓝图 ${bp.num}/3：${bp.shortTitle}</h3>
      <div class="mv-bp-promise">
        <div class="mv-bp-box is-win"><strong>✅ 答对立刻建造</strong>${bp.winPromise}</div>
        <div class="mv-bp-box is-miss"><strong>❌ 答错切换绕行</strong>${bp.missCost}</div>
      </div>
      <p>${bp.q}</p>
      <div class="mv-opts">
        ${opts.map((o, idx) => `<button type="button" class="mv-opt" data-ok="${o.ok ? '1' : '0'}" data-idx="${idx}">${o.t}</button>`).join('')}
      </div>
    `;
    modalEl.hidden = false;
    document.getElementById('mv-m-close')?.addEventListener('click', () => { modalEl.hidden = true; });

    let answered = false;
    modalEl.querySelectorAll('.mv-opt').forEach(btn => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const ok = btn.dataset.ok === '1';
        modalEl.querySelectorAll('.mv-opt').forEach(b => {
          b.disabled = true;
          if (b.dataset.ok === '1') b.classList.add('is-right');
          else if (b === btn && !ok) b.classList.add('is-wrong');
        });
        if (ok) sfxGoldBuild(); else sfxDetourBuild();
        // Close after brief highlight so player watches the 2.5D architecture transform LIVE!
        setTimeout(() => {
          modalEl.hidden = true;
          resolveBlueprint(t, bp, ok);
        }, 420);
      };
    });
  }

  function resolveBlueprint(t, bp, ok) {
    state.bp[bp.id] = ok ? 'gold' : 'detour';
    state.buildAnim[bp.id] = 0.001;
    hintGlow = false;

    if (ok) {
      state.catCelebrate = 1.65;
      state.shutterFlash = 1.0;
      bp.ghostTiles.forEach(([gx, gy, gz]) => spawnParticles(gx, gy, gz, '#f7d568', 22, 95));
      if (bp.isIllusionBp) {
        spawnParticles(5, 2, 2, '#5ceeff', 26, 95);
        spawnParticles(7, 3, 3, '#ffe27a', 26, 95);
      }
      showToast(bp.goldStory, false, 5600);
    } else {
      state.catSweat = 1.8;
      spawnParticles(bp.stele[0], bp.stele[1], bp.stele[2], '#89a5c4', 20, 75);
      showToast(bp.detourRoast, true, 5600);
    }
    renderHudAndDock();
  }

  // =========================================================================
  // SUMMIT INSTANT POSTCARD SYNTHESIS (Zero Redundant Summit Quiz!)
  // =========================================================================
  function triggerSummitSynthesis() {
    const t = TOWERS[towerIdx];
    state.summitTriggered = true;
    state.beamAlpha = 1;
    state.catCelebrate = 2.6;
    state.shutterFlash = 1.0;
    sfxSummit();
    spawnParticles(t.goal[0], t.goal[1], t.goal[2], '#ffe585', 40, 120);
    spawnParticles(t.goal[0], t.goal[1], t.goal[2], t.palette.accent, 28, 100);

    const goldCount = ['bp1', 'bp2', 'bp3'].filter(k => state.bp[k] === 'gold').length;
    saveDb = recordTowerClear(t.id, goldCount);
    renderChapters();
    renderHudAndDock();

    const isPerfect = goldCount === 3;
    const sealText = isPerfect
      ? '👑 完美建筑师 · 3/3 鎏金光桥全直通'
      : goldCount > 0
        ? `✧ 光影修复师 · ${goldCount}/3 金桥 + ${3 - goldCount} 处手摇绕行`
        : '🔧 倔强绕路工 · 0/3 全程手动机械登顶';

    const allCleared = TOWERS.every(tw => saveDb[tw.id]?.cleared);
    const hasNext = towerIdx < TOWERS.length - 1;

    setTimeout(() => {
      modalEl.innerHTML = `
        <div class="mv-modal-head">
          <span class="mv-m-kicker">✦ 3/3 光影碎片合成 · 阿蓝亲拍明信片显影</span>
          <button type="button" class="mv-m-close" id="mv-m-close" aria-label="关闭">✕</button>
        </div>
        <div class="mv-stamp-banner ${isPerfect ? 'is-perfect' : 'is-repair'}">${sealText}</div>
        <h3>🏛️ ${t.city} · ${t.summitLabel}登顶！</h3>
        <div class="mv-postcard-frame">
          <img src="${t.postcard}" alt="${t.city}" />
          <div class="mv-postcard-cap">${t.caption}</div>
        </div>
        <p style="font-weight:500">${t.summitStory}</p>
        <div class="mv-modal-acts">
          ${hasNext ? `<button type="button" id="mv-next-tower" class="mv-primary-btn">下一座塔：${TOWERS[towerIdx + 1].shortName} →</button>` : ''}
          ${allCleared ? `<button type="button" id="mv-dl-collage" class="mv-primary-btn is-gold">📥 导出三城建筑师明信片长卷 PNG</button>` : ''}
          ${!isPerfect ? `<button type="button" id="mv-retry-gold" class="mv-btn">↺ 重玩冲 3/3 完美金印</button>` : ''}
          <button type="button" id="mv-stay-btn" class="mv-btn">留在塔顶静赏</button>
        </div>
      `;
      modalEl.hidden = false;
      document.getElementById('mv-m-close')?.addEventListener('click', () => { modalEl.hidden = true; });
      document.getElementById('mv-stay-btn')?.addEventListener('click', () => { modalEl.hidden = true; });
      document.getElementById('mv-next-tower')?.addEventListener('click', () => loadTower(towerIdx + 1));
      document.getElementById('mv-retry-gold')?.addEventListener('click', () => loadTower(towerIdx));
      document.getElementById('mv-dl-collage')?.addEventListener('click', downloadTriCollage);
    }, 520);
  }

  // Export 3-City Light Architect Keepsake Scroll PNG
  function downloadTriCollage() {
    const imgs = TOWERS.map(t => {
      const im = new Image(); im.crossOrigin = 'anonymous'; im.src = t.postcard; return im;
    });
    let loaded = 0;
    const finish = () => {
      const c = document.createElement('canvas');
      c.width = 1800; c.height = 980;
      const g = c.getContext('2d');
      const bg = g.createLinearGradient(0, 0, 1800, 980);
      bg.addColorStop(0, '#fdf6ec'); bg.addColorStop(0.5, '#f2eaf6'); bg.addColorStop(1, '#e6f2f6');
      g.fillStyle = bg; g.fillRect(0, 0, 1800, 980);
      g.strokeStyle = '#c9b296'; g.lineWidth = 3; g.strokeRect(34, 34, 1732, 912);
      g.strokeStyle = 'rgba(201,178,150,0.45)'; g.lineWidth = 1.5; g.strokeRect(46, 46, 1708, 888);

      g.fillStyle = '#29203a'; g.textAlign = 'center';
      g.font = '600 40px "Songti SC", Georgia, serif';
      g.fillText('《光影建筑师 · 记忆之塔》三城建筑师纪念明信片长卷', 900, 114);
      g.fillStyle = '#6f6186'; g.font = '500 20px "PingFang SC", sans-serif';
      g.fillText('新疆伊犁  ·  法国巴黎  ·  加拿大班夫  |  阿蓝 & 8.7kg 蓝猫光灵  |  LIANGJING.ME', 900, 154);

      let totalGold = 0;
      TOWERS.forEach((t, i) => {
        const rec = saveDb[t.id] || {};
        const bgold = Math.max(0, rec.bestGold ?? 0);
        totalGold += bgold;
        const x = 84 + i * 556, y = 204, w = 520, h = 556;
        g.fillStyle = '#fff'; g.fillRect(x, y, w, h);
        g.strokeStyle = bgold === 3 ? '#d4a13c' : '#d6c6b4'; g.lineWidth = bgold === 3 ? 3 : 2;
        g.strokeRect(x, y, w, h);
        if (imgs[i].naturalWidth) {
          const ir = imgs[i].naturalWidth / imgs[i].naturalHeight;
          const tr = (w - 32) / 356;
          let sx = 0, sy = 0, sw = imgs[i].naturalWidth, sh = imgs[i].naturalHeight;
          if (ir > tr) { sw = sh * tr; sx = (imgs[i].naturalWidth - sw) / 2; }
          else { sh = sw / tr; sy = (imgs[i].naturalHeight - sh) / 2; }
          g.drawImage(imgs[i], sx, sy, sw, sh, x + 16, y + 16, w - 32, 356);
        }
        g.fillStyle = '#29203a'; g.textAlign = 'center';
        g.font = '600 25px "Songti SC", serif';
        g.fillText(`${t.city} · ${t.visited}`, x + w / 2, y + 422);
        g.fillStyle = '#6f6186'; g.font = '500 16px "PingFang SC", sans-serif';
        g.fillText(t.name, x + w / 2, y + 456);
        // Architect seal stamp
        const stamp = bgold === 3 ? '👑 完美建筑师 · 3/3 金桥直通' : `✧ 光影修复师 · ${bgold}/3 金桥直通`;
        g.fillStyle = bgold === 3 ? '#b57b1b' : '#357478';
        g.font = '700 17px "PingFang SC", sans-serif';
        g.fillText(stamp, x + w / 2, y + 506);
      });

      g.fillStyle = '#7e6e94'; g.font = '600 18px ui-monospace, monospace';
      g.fillText(`LIGHT ARCHITECT  ·  ${totalGold}/9 GOLDEN BLUEPRINTS  ·  ALL 3 TOWERS COMPLETED  ·  ${new Date().toISOString().slice(0, 10)}`, 900, 868);

      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = 'alan-light-architect-memories.png';
      a.click();
    };
    imgs.forEach(im => {
      if (im.complete) { if (++loaded === imgs.length) finish(); }
      else { im.onload = im.onerror = () => { if (++loaded === imgs.length) finish(); }; }
    });
  }

  // =========================================================================
  // UI RENDERING (Chapters, Top HUD Shards/Seals, Dock Controls)
  // =========================================================================
  function renderChapters() {
    const allCleared = TOWERS.every(tw => saveDb[tw.id]?.cleared);
    document.getElementById('mv-collage-top-btn').hidden = !allCleared;

    document.getElementById('mv-chapters').innerHTML = TOWERS.map((t, i) => {
      const rec = saveDb[t.id];
      const isPerfect = rec?.cleared && rec.bestGold === 3;
      const isDone = !!rec?.cleared;
      const badge = isPerfect ? '👑 3/3' : isDone ? `✧ ${rec.bestGold}/3` : `0${i + 1}`;
      return `
        <button type="button" class="mv-chap ${i === towerIdx ? 'is-active' : ''} ${isPerfect ? 'is-perfect' : isDone ? 'is-done' : ''}" data-tidx="${i}">
          <div class="mv-chap-meta">
            <strong>${t.name}</strong>
            <small>${t.city} · ${t.subtitle}</small>
          </div>
          <span class="mv-chap-badge">${badge}</span>
        </button>
      `;
    }).join('');
    document.querySelectorAll('.mv-chap').forEach(b => {
      b.onclick = () => loadTower(Number(b.dataset.tidx));
    });
  }

  function renderHudAndDock() {
    const t = TOWERS[towerIdx];
    const topo = t.buildTopology(state);
    const reach = reachableKeys(t, state);

    // 1-line clear goal guidance
    document.getElementById('mv-goal-pill').textContent = t.guideText(state);

    // 3 Postcard Shards & 3 Gold Architect Seal dots
    document.getElementById('mv-shard-dots').innerHTML = t.blueprints.map(b => {
      const v = state.bp[b.id];
      const cls = v === 'gold' ? 'is-gold' : v === 'detour' ? 'is-shard-lit' : '';
      return `<i class="mv-sdot ${cls}" title="${b.shortTitle}"></i>`;
    }).join('');
    document.getElementById('mv-seal-dots').innerHTML = t.blueprints.map(b => {
      const v = state.bp[b.id];
      const cls = v === 'gold' ? 'is-gold' : v === 'detour' ? 'is-detour' : '';
      return `<i class="mv-sdot ${cls}" title="${b.shortTitle}"></i>`;
    }).join('');

    // Contextual action buttons in Dock (Blueprint quick trigger + active detour mechanisms)
    const btns = [];
    const nextBp = getActiveNextBlueprint(t, state);
    if (nextBp && !state.summitTriggered) {
      const steleKey = keyOf(...nextBp.stele);
      const onStele = state.pos.x === nextBp.stele[0] && state.pos.y === nextBp.stele[1] && state.pos.z === nextBp.stele[2];
      const canReachStele = onStele || reach.has(steleKey);
      if (canReachStele) {
        btns.push(`<button type="button" class="mv-mech-btn is-blueprint${hintGlow ? ' is-hint-glow' : ''}" data-open-bp="${nextBp.id}">📐 ${onStele ? `答蓝图${nextBp.num} · 造${nextBp.shortTitle}` : `前往蓝图${nextBp.num} · ${nextBp.shortTitle}`}</button>`);
      }
    }

    // Active detour cranks
    topo.cranks.forEach(cr => {
      if (cr.done) return;
      const locked = cr.needsSwitch && !state.switches[cr.needsSwitch];
      btns.push(`<button type="button" class="mv-mech-btn is-detour-ctrl${hintGlow && !locked ? ' is-hint-glow' : ''}" data-crank="${cr.id}"${locked ? ' disabled' : ''}>${locked ? cr.lockedLabel : cr.label}</button>`);
    });

    // Active detour rotators
    topo.rotators.forEach(r => {
      const locked = r.needsSwitch && !state.switches[r.needsSwitch];
      btns.push(`<button type="button" class="mv-mech-btn is-detour-ctrl${hintGlow && !locked ? ' is-hint-glow' : ''}" data-rot="${r.id}"${locked ? ' disabled' : ''}>${locked ? r.lockedLabel : r.label}</button>`);
    });

    // Active detour lifts
    topo.lifts.forEach(l => {
      const up = !!state.lifts[l.id];
      btns.push(`<button type="button" class="mv-mech-btn is-detour-ctrl${hintGlow ? ' is-hint-glow' : ''}" data-lift="${l.id}">${up ? l.labelDown : l.labelUp}</button>`);
    });

    // If summit is reachable & all 3 blueprints solved, offer 1-click summit walk button too!
    const goalKey = keyOf(...t.goal);
    if (!nextBp && !state.summitTriggered && reach.has(goalKey)) {
      btns.push(`<button type="button" class="mv-mech-btn${hintGlow ? ' is-hint-glow' : ''}" data-go-summit="1">🏛️ 登顶「${t.summitLabel}」合成明信片</button>`);
    }

    const dockEl = document.getElementById('mv-mech-btns');
    dockEl.innerHTML = btns.join('') || `<span style="font-size:12px;color:#62557a;font-weight:600">👆 点击画中高亮石砖引导阿蓝前行</span>`;

    dockEl.querySelectorAll('[data-open-bp]').forEach(b => {
      b.onclick = () => walkToAndOpenBp(b.dataset.openBp);
    });
    dockEl.querySelectorAll('[data-crank]').forEach(b => {
      b.onclick = () => triggerCrank(b.dataset.crank);
    });
    dockEl.querySelectorAll('[data-rot]').forEach(b => {
      b.onclick = () => triggerRotate(b.dataset.rot);
    });
    dockEl.querySelectorAll('[data-lift]').forEach(b => {
      b.onclick = () => triggerLift(b.dataset.lift);
    });
    dockEl.querySelectorAll('[data-go-summit]').forEach(b => {
      b.onclick = () => {
        const p = findPath(t, state, goalKey);
        if (p && p.length) { state.pathQueue = p; state.pendingBpId = null; }
      };
    });

    // 3-Blueprint Status Chips
    document.getElementById('mv-bp-strip').innerHTML = t.blueprints.map(b => {
      const stv = state.bp[b.id];
      const isNext = nextBp && nextBp.id === b.id;
      const cls = stv === 'gold' ? 'is-gold' : stv === 'detour' ? 'is-detour' : isNext ? 'is-next' : '';
      const icon = stv === 'gold' ? '👑' : stv === 'detour' ? '🔧' : '📐';
      return `<span class="mv-bp-chip ${cls}">${icon} ${b.num}.${b.shortTitle}</span>`;
    }).join('');
  }

  function walkToAndOpenBp(bpId) {
    if (state.summitTriggered) return;
    const t = TOWERS[towerIdx];
    const bp = t.blueprints.find(b => b.id === bpId);
    if (!bp || state.bp[bp.id]) return;
    if (state.pos.x === bp.stele[0] && state.pos.y === bp.stele[1] && state.pos.z === bp.stele[2]) {
      openBlueprintModal(bp);
      return;
    }
    const p = findPath(t, state, keyOf(...bp.stele));
    if (p && p.length) {
      state.pathQueue = p;
      state.pendingBpId = bp.id;
      hintGlow = false;
      renderHudAndDock();
    } else {
      showToast('🔒 先完成当前机关或通路，再前往这座蓝图石碑！', true, 2800);
    }
  }

  // =========================================================================
  // SCENIC BACKDROPS (Xinjiang Snow Peaks / Paris Eiffel / Banff Aurora)
  // =========================================================================
  function drawBackdrop(t) {
    const pal = t.palette;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(0.54, pal.skyMid);
    sky.addColorStop(1, pal.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Twinkling stars
    STARS.forEach(s => {
      const a = 0.22 + 0.56 * Math.sin(time * 1.7 + s.ph);
      ctx.fillStyle = `rgba(255, 250, 236, ${Math.max(0.05, a)})`;
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, safeR(s.r), 0, Math.PI * 2);
      ctx.fill();
    });

    // Tower-specific iconic distant horizon!
    if (t.theme === 'xin') {
      // Layered Tianshan Snow Peaks
      ctx.save();
      ctx.fillStyle = 'rgba(255, 245, 238, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.78);
      ctx.lineTo(W * 0.14, H * 0.44); ctx.lineTo(W * 0.28, H * 0.62);
      ctx.lineTo(W * 0.46, H * 0.36); ctx.lineTo(W * 0.62, H * 0.59);
      ctx.lineTo(W * 0.81, H * 0.41); ctx.lineTo(W, H * 0.64);
      ctx.lineTo(W, H * 0.78); ctx.closePath(); ctx.fill();
      // Subtle snow caps
      ctx.fillStyle = 'rgba(255, 252, 246, 0.22)';
      [[0.14, 0.44, 0.055], [0.46, 0.36, 0.068], [0.81, 0.41, 0.06]].forEach(([px, py, rw]) => {
        ctx.beginPath();
        ctx.moveTo(W * px, H * py);
        ctx.lineTo(W * (px + rw), H * (py + 0.11));
        ctx.lineTo(W * px, H * (py + 0.08));
        ctx.lineTo(W * (px - rw), H * (py + 0.11));
        ctx.closePath(); ctx.fill();
      });
      ctx.restore();
    } else if (t.theme === 'paris') {
      // Distant Eiffel Tower Silhouette + Hourly Glitter Sparkles!
      ctx.save();
      const ex = W * 0.82, baseY = H * 0.78, th = H * 0.48;
      ctx.fillStyle = 'rgba(32, 24, 58, 0.30)';
      ctx.beginPath();
      ctx.moveTo(ex, baseY - th);
      ctx.lineTo(ex + th * 0.04, baseY - th * 0.55);
      ctx.quadraticCurveTo(ex + th * 0.11, baseY - th * 0.18, ex + th * 0.21, baseY);
      ctx.lineTo(ex + th * 0.11, baseY);
      ctx.quadraticCurveTo(ex, baseY - th * 0.14, ex - th * 0.11, baseY);
      ctx.lineTo(ex - th * 0.21, baseY);
      ctx.quadraticCurveTo(ex - th * 0.11, baseY - th * 0.18, ex - th * 0.04, baseY - th * 0.55);
      ctx.closePath();
      ctx.fill();
      // Hourly glitter sparkles on Eiffel silhouette
      for (let i = 0; i < 8; i++) {
        const pulse = Math.sin(time * 4.5 + i * 1.9);
        if (pulse > 0.35) {
          const gy = baseY - th * (0.14 + (i * 0.1));
          const spread = (1 - (baseY - gy) / th) * th * 0.11;
          const gx = ex + Math.sin(i * 3.1) * spread;
          ctx.fillStyle = `rgba(255, 244, 194, ${pulse * 0.85})`;
          ctx.beginPath(); ctx.arc(gx, gy, safeR(1.8), 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    } else if (t.theme === 'banff') {
      // Shimmering Multi-Curtain Northern Lights Aurora + Rocky Peaks
      ctx.save();
      const colors = ['rgba(94, 234, 198, 0.24)', 'rgba(130, 194, 255, 0.20)', 'rgba(178, 134, 245, 0.18)'];
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 24) {
          const y = H * (0.14 + b * 0.075) + Math.sin(x * 0.0075 + time * (0.55 + b * 0.18) + b * 1.3) * 24;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = colors[b];
        ctx.lineWidth = 30 - b * 5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      // Jagged Banff Rockies
      ctx.fillStyle = 'rgba(14, 34, 56, 0.36)';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.78);
      ctx.lineTo(W * 0.11, H * 0.48); ctx.lineTo(W * 0.22, H * 0.61);
      ctx.lineTo(W * 0.37, H * 0.42); ctx.lineTo(W * 0.51, H * 0.63);
      ctx.lineTo(W * 0.74, H * 0.45); ctx.lineTo(W * 0.90, H * 0.56);
      ctx.lineTo(W, H * 0.49); ctx.lineTo(W, H * 0.78);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Soft drifting clouds
    CLOUDS.forEach(c => {
      c.x = (c.x + c.sp * 0.016) % 1.26;
      const cx = (c.x - 0.13) * W, cy = c.y * H;
      ctx.fillStyle = 'rgba(255, 249, 243, 0.12)';
      ctx.beginPath();
      ctx.roundRect(cx, cy, c.w, 16, 8);
      ctx.fill();
    });

    // Reflective water/cloud-sea mirror band at bottom
    const waterY = H * 0.78;
    ctx.fillStyle = pal.water;
    ctx.fillRect(0, waterY, W, H - waterY);
    // Gentle shimmering water lines
    ctx.strokeStyle = 'rgba(255, 250, 236, 0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const wy = waterY + 10 + i * ((H - waterY) / 6.5);
      const shift = Math.sin(time * 0.9 + i * 1.4) * 18;
      ctx.beginPath();
      ctx.moveTo(W * 0.12 + shift, wy);
      ctx.lineTo(W * 0.42 + shift, wy);
      ctx.moveTo(W * 0.56 - shift, wy + 2);
      ctx.lineTo(W * 0.86 - shift, wy + 2);
      ctx.stroke();
    }
  }

  // =========================================================================
  // ISOMETRIC BLOCK, HOLOGRAM & ARCHITECTURAL ORNAMENT RENDERING
  // =========================================================================
  function drawIsoBlock(x, y, z, colors, opts = {}) {
    const p = project(x, y, z);
    const { sx, sy, tw, th, zh } = p;
    const h = (opts.heightScale || 1) * zh;

    ctx.save();
    if (opts.alpha != null) ctx.globalAlpha = Math.max(0, Math.min(1, opts.alpha));

    // Top face
    ctx.beginPath();
    ctx.moveTo(sx, sy - th);
    ctx.lineTo(sx + tw, sy);
    ctx.lineTo(sx, sy + th);
    ctx.lineTo(sx - tw, sy);
    ctx.closePath();
    ctx.fillStyle = colors.top;
    ctx.fill();
    ctx.strokeStyle = opts.goldRim ? 'rgba(255, 236, 155, 0.85)' : 'rgba(255,255,255,0.44)';
    ctx.lineWidth = opts.goldRim ? 1.5 : 1;
    ctx.stroke();

    // Left sunlit face
    ctx.beginPath();
    ctx.moveTo(sx - tw, sy);
    ctx.lineTo(sx, sy + th);
    ctx.lineTo(sx, sy + th + h);
    ctx.lineTo(sx - tw, sy + h);
    ctx.closePath();
    ctx.fillStyle = colors.left;
    ctx.fill();

    // Right shaded face
    ctx.beginPath();
    ctx.moveTo(sx + tw, sy);
    ctx.lineTo(sx, sy + th);
    ctx.lineTo(sx, sy + th + h);
    ctx.lineTo(sx + tw, sy + h);
    ctx.closePath();
    ctx.fillStyle = colors.right;
    ctx.fill();

    // Detour weathered iron hazard stripe so wrong-answer detour looks visually distinct!
    if (opts.detourStripe) {
      ctx.strokeStyle = 'rgba(242, 184, 75, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.72, sy);
      ctx.lineTo(sx, sy + th * 0.72);
      ctx.lineTo(sx + tw * 0.72, sy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Xinjiang boardwalk wood plank lines
    if (opts.woodPlanks) {
      ctx.strokeStyle = 'rgba(130, 82, 42, 0.28)';
      ctx.lineWidth = 1;
      for (let i = -2; i <= 2; i++) {
        const f = i * 0.22;
        ctx.beginPath();
        ctx.moveTo(sx - tw * (0.72 - Math.abs(f)), sy + th * f);
        ctx.lineTo(sx + tw * (0.72 - Math.abs(f)), sy + th * f);
        ctx.stroke();
      }
    }

    // Piano key divider bar for Tower III Banff golden keys!
    if (opts.pianoKey) {
      ctx.fillStyle = 'rgba(38, 46, 68, 0.55)';
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.25, sy - th * 0.45);
      ctx.lineTo(sx + tw * 0.15, sy - th * 0.05);
      ctx.lineTo(sx - tw * 0.05, sy + th * 0.15);
      ctx.lineTo(sx - tw * 0.45, sy - th * 0.25);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle archway cutout on supporting columns
    if (opts.arch) {
      ctx.fillStyle = 'rgba(24, 20, 44, 0.20)';
      ctx.beginPath();
      ctx.ellipse(sx - tw * 0.48, sy + th * 0.6 + h * 0.42, safeR(tw * 0.19), safeR(h * 0.26), 0, Math.PI, 0);
      ctx.lineTo(sx - tw * 0.29, sy + th * 0.6 + h * 0.85);
      ctx.lineTo(sx - tw * 0.67, sy + th * 0.6 + h * 0.85);
      ctx.closePath();
      ctx.fill();
    }

    // Reachable subtle rim highlight
    if (opts.reachable) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - th * 0.84);
      ctx.lineTo(sx + tw * 0.84, sy);
      ctx.lineTo(sx, sy + th * 0.84);
      ctx.lineTo(sx - tw * 0.84, sy);
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Special tile ornaments
    if (opts.kind === 'stele') {
      const solved = opts.bpStatus;
      const bob = Math.sin(time * 2.8 + x) * 3.5;
      // Glowing base ring
      ctx.strokeStyle = solved === 'gold' ? '#f7cf60' : solved === 'detour' ? '#8ea8c7' : '#73c7ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(sx, sy, safeR(tw * 0.46), safeR(th * 0.46), 0, 0, Math.PI * 2); ctx.stroke();
      // Floating Architectural Blueprint Prism
      const py = sy - zh * 0.56 + bob;
      ctx.save();
      ctx.shadowColor = solved === 'gold' ? '#ffda6b' : solved === 'detour' ? '#95b2d4' : '#70d2ff';
      ctx.shadowBlur = solved ? 8 : 16;
      ctx.fillStyle = solved === 'gold' ? '#ffe89c' : solved === 'detour' ? '#b8cde0' : '#d6f2ff';
      ctx.beginPath();
      ctx.moveTo(sx, py - 11); ctx.lineTo(sx + 8, py);
      ctx.lineTo(sx, py + 11); ctx.lineTo(sx - 8, py);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    } else if (opts.kind === 'detour-switch') {
      const pulse = 0.68 + Math.sin(time * 4.5) * 0.32;
      ctx.fillStyle = opts.active ? '#58cfa8' : `rgba(245, 166, 66, ${pulse})`;
      ctx.beginPath(); ctx.ellipse(sx, sy, safeR(tw * 0.42), safeR(th * 0.42), 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff9e6'; ctx.lineWidth = 1.5; ctx.stroke();
    } else if (opts.kind === 'pivot' || opts.style === 'windmill-hub' || opts.style === 'radio-hub') {
      // Brass wheel / windmill sails / 3GPP dish!
      ctx.strokeStyle = opts.isGold ? '#e0a22e' : '#c99742';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(sx, sy, safeR(tw * 0.42), safeR(th * 0.42), 0, 0, Math.PI * 2); ctx.stroke();
      for (let a = 0; a < 4; a++) {
        const ang = (opts.rotAng || time * 0.9) + (a * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang) * tw * 0.42, sy + Math.sin(ang) * th * 0.42);
        ctx.stroke();
      }
      // Mini spinning windmill mast on Xinjiang windmill bridge!
      if (opts.isWindmill || opts.style === 'windmill-hub') {
        const my = sy - zh * 0.72;
        ctx.strokeStyle = '#fff5e0'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(sx, sy - 2); ctx.lineTo(sx, my); ctx.stroke();
        for (let a = 0; a < 4; a++) {
          const wa = time * (opts.isGold ? 2.4 : 0.4) + a * Math.PI * 0.5;
          ctx.beginPath();
          ctx.moveTo(sx, my);
          ctx.lineTo(sx + Math.cos(wa) * tw * 0.45, my + Math.sin(wa) * tw * 0.36);
          ctx.stroke();
        }
      }
      // 3GPP Radio pulse rings on Paris bridge!
      if (opts.isRadio || opts.style === 'radio-hub') {
        const rr = ((time * 0.9) % 1);
        ctx.strokeStyle = `rgba(92, 232, 245, ${(1 - rr) * 0.7})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(sx, sy - zh * 0.45, safeR(tw * (0.2 + rr * 0.6)), safeR(th * (0.2 + rr * 0.6)), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (opts.kind === 'goal') {
      drawSummitLandmark(TOWERS[towerIdx], sx, sy, tw, th, zh);
    }

    ctx.restore();
  }

  // Original Summit Landmark per City (NO Monument Valley shrine clone!)
  function drawSummitLandmark(t, sx, sy, tw, th, zh) {
    ctx.save();
    if (t.theme === 'xin') {
      // Xinjiang Snow-Peak Wooden Viewing Deck + Mini Camera Tripod!
      ctx.strokeStyle = '#f5dfb8'; ctx.lineWidth = 2.2;
      // Timber railing back corner
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.62, sy - th * 0.18);
      ctx.lineTo(sx - tw * 0.62, sy - zh * 0.42);
      ctx.lineTo(sx, sy - th * 0.85 - zh * 0.42);
      ctx.lineTo(sx + tw * 0.62, sy - th * 0.18 - zh * 0.42);
      ctx.lineTo(sx + tw * 0.62, sy - th * 0.18);
      ctx.stroke();
      // Glowing viewfinder camera icon hovering above
      const cy = sy - zh * 0.72 + Math.sin(time * 2.5) * 4;
      ctx.shadowColor = '#ffe494'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath(); ctx.roundRect(sx - 11, cy - 7, 22, 14, 3); ctx.fill();
      ctx.fillStyle = '#4d9c8e';
      ctx.beginPath(); ctx.arc(sx, cy, safeR(4.2), 0, Math.PI * 2); ctx.fill();
    } else if (t.theme === 'paris') {
      // Paris 5G Signal Lighthouse Spire with Pulsing RF Waves!
      ctx.strokeStyle = '#fff3d4'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.28, sy); ctx.lineTo(sx, sy - zh * 1.15);
      ctx.lineTo(sx + tw * 0.28, sy);
      ctx.moveTo(sx - tw * 0.16, sy - zh * 0.45); ctx.lineTo(sx + tw * 0.16, sy - zh * 0.45);
      ctx.stroke();
      const tipY = sy - zh * 1.18;
      for (let i = 0; i < 2; i++) {
        const r = ((time * 0.8 + i * 0.5) % 1);
        ctx.strokeStyle = `rgba(92, 238, 255, ${(1 - r) * 0.85})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(sx, tipY, safeR(4 + r * tw * 0.55), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#fff6cc';
      ctx.beginPath(); ctx.arc(sx, tipY, safeR(4.5), 0, Math.PI * 2); ctx.fill();
    } else {
      // Banff Star-Dome Music Pavilion with Floating Aurora Notes!
      ctx.strokeStyle = '#e8fff9'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.42, sy - 2); ctx.lineTo(sx - tw * 0.42, sy - zh * 0.72);
      ctx.quadraticCurveTo(sx, sy - zh * 1.32, sx + tw * 0.42, sy - zh * 0.72);
      ctx.lineTo(sx + tw * 0.42, sy - 2);
      ctx.stroke();
      // Floating musical note ♪
      const ny = sy - zh * 0.78 + Math.sin(time * 2.8) * 4.5;
      ctx.shadowColor = '#7cf7dc'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#fff9d6';
      ctx.font = `700 ${Math.round(Math.max(14, tw * 0.42))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('♪', sx, ny);
    }
    ctx.restore();
  }

  // Scenic Isometric Spruce Tree (for Xinjiang & Banff flanking decor)
  function drawSpruceTree(x, y, z) {
    const p = project(x, y, z);
    const s = Math.max(0.55, p.tw / 46);
    ctx.save();
    ctx.fillStyle = '#316b63';
    for (let layer = 0; layer < 3; layer++) {
      const ly = p.sy - 6 * s - layer * 10 * s;
      const rw = (12 - layer * 2.6) * s;
      ctx.beginPath();
      ctx.moveTo(p.sx, ly - 15 * s);
      ctx.lineTo(p.sx + rw, ly);
      ctx.lineTo(p.sx - rw, ly);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Holographic Wireframe Ghost Blueprint Tile (Shows EXACT future bridge before answering!)
  function drawBlueprintGhost(x, y, z, pulse) {
    const p = project(x, y, z);
    const { sx, sy, tw, th, zh } = p;
    ctx.save();
    ctx.globalAlpha = 0.45 + 0.25 * pulse;
    ctx.fillStyle = 'rgba(130, 215, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(sx, sy - th); ctx.lineTo(sx + tw, sy);
    ctx.lineTo(sx, sy + th); ctx.lineTo(sx - tw, sy);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = '#9be8ff';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.stroke();

    // Vertical wireframe hints
    ctx.beginPath();
    ctx.moveTo(sx - tw, sy); ctx.lineTo(sx - tw, sy + zh * 0.55);
    ctx.moveTo(sx, sy + th); ctx.lineTo(sx, sy + th + zh * 0.55);
    ctx.moveTo(sx + tw, sy); ctx.lineTo(sx + tw, sy + zh * 0.55);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // =========================================================================
  // ORIGINAL PROTAGONIST: 「光影旅人阿蓝」 + FLOATING 8.7kg 迷你蓝猫光灵
  // (Bucket hat + modern traveler coat + mini gimbal camera + floating blue cat!)
  // =========================================================================
  function drawAlanAndBlueCat(x, y, z) {
    const p = project(x, y, z);
    const walking = !!(state.stepTo || state.pathQueue.length);
    const bob = walking ? Math.abs(Math.sin(time * 14)) * 4.5 : Math.sin(time * 2.5) * 1.4;
    const px = p.sx, py = p.sy - 3 - bob;
    const s = Math.max(0.68, p.tw / 46);
    const pal = TOWERS[towerIdx].palette;

    ctx.save();
    // 1. Soft shadow on tile
    ctx.fillStyle = 'rgba(20, 18, 38, 0.28)';
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy, safeR(11.5 * s), safeR(5.5 * s), 0, 0, Math.PI * 2); ctx.fill();

    // 2. Boots / legs (subtle modern traveler silhouette)
    ctx.fillStyle = '#252b3d';
    ctx.beginPath();
    ctx.roundRect(px - 5 * s, py - 5 * s, 3.6 * s, 6 * s, 1.5 * s);
    ctx.roundRect(px + 1.4 * s, py - 5 * s, 3.6 * s, 6 * s, 1.5 * s);
    ctx.fill();

    // 3. Rounded modern traveler windbreaker cloak (deep slate-blue with warm lining)
    ctx.fillStyle = '#334d73';
    ctx.beginPath();
    ctx.moveTo(px - 6.5 * s, py - 21 * s);
    ctx.quadraticCurveTo(px, py - 24 * s, px + 6.5 * s, py - 21 * s);
    ctx.lineTo(px + 10.5 * s, py - 4 * s);
    ctx.quadraticCurveTo(px, py - 1 * s, px - 10.5 * s, py - 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.45)'; ctx.lineWidth = 1; ctx.stroke();

    // Warm traveler scarf / collar
    ctx.fillStyle = '#f8ebd2';
    ctx.beginPath(); ctx.ellipse(px, py - 21 * s, safeR(6.2 * s), safeR(2.6 * s), 0, 0, Math.PI * 2); ctx.fill();

    // 4. Crossbody strap + Mini Gimbal Camera!
    ctx.strokeStyle = '#d9a452'; ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(px - 5 * s, py - 20 * s);
    ctx.lineTo(px + 5.5 * s, py - 11 * s);
    ctx.stroke();
    // Gimbal camera body
    ctx.fillStyle = '#1f2636';
    ctx.beginPath(); ctx.roundRect(px + 3.5 * s, py - 14 * s, 7.5 * s, 5.8 * s, 1.8 * s); ctx.fill();
    ctx.fillStyle = '#7de6ff';
    ctx.beginPath(); ctx.arc(px + 7.4 * s, py - 11.1 * s, safeR(2.0 * s), 0, Math.PI * 2); ctx.fill();
    // Tiny shutter flash when blueprint succeeds!
    if (state.shutterFlash > 0.05) {
      ctx.save();
      ctx.globalAlpha = state.shutterFlash;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px + 7.4 * s, py - 11.1 * s, safeR(11 * s * state.shutterFlash), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 5. Head & Cozy Wide-Brim Bucket Hat (渔夫帽 — 100% original, NOT a cone!)
    ctx.fillStyle = '#fde6cf';
    ctx.beginPath(); ctx.arc(px, py - 26.5 * s, safeR(5.3 * s), 0, Math.PI * 2); ctx.fill();
    // Soft dark hair peek
    ctx.fillStyle = '#242333';
    ctx.beginPath(); ctx.arc(px, py - 27.6 * s, safeR(5.2 * s), Math.PI, Math.PI * 2); ctx.fill();
    // Bucket hat wide brim
    ctx.fillStyle = '#f4e3c6';
    ctx.beginPath(); ctx.ellipse(px, py - 29.8 * s, safeR(10.2 * s), safeR(3.6 * s), 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9ab80'; ctx.lineWidth = 1; ctx.stroke();
    // Bucket hat flat-rounded crown
    ctx.fillStyle = '#f8ecd7';
    ctx.beginPath();
    ctx.moveTo(px - 6.2 * s, py - 30.2 * s);
    ctx.lineTo(px - 5.2 * s, py - 35.8 * s);
    ctx.quadraticCurveTo(px, py - 37.2 * s, px + 5.2 * s, py - 35.8 * s);
    ctx.lineTo(px + 6.2 * s, py - 30.2 * s);
    ctx.closePath(); ctx.fill();
    // Accent hatband matching current city!
    ctx.fillStyle = pal.accent;
    ctx.fillRect(px - 5.6 * s, py - 31.6 * s, 11.2 * s, 2.0 * s);
    ctx.restore();

    // 6. Floating Luminous 8.7kg Mini Blue Cat Spirit!
    const cp = project(state.catPos.x, state.catPos.y, state.catPos.z);
    let orbitX = 0, orbitY = 0;
    if (state.catCelebrate > 0) {
      const ang = (1.65 - state.catCelebrate) * 10;
      orbitX = Math.cos(ang) * 15 * s;
      orbitY = Math.sin(ang) * 8 * s - 8 * s;
    } else if (state.catSweat > 0) {
      orbitX = Math.sin(time * 24) * 3.5 * s;
    }
    const catBob = Math.sin(time * 3.4) * 4.2 * s;
    const cx = cp.sx - 8 * s + orbitX;
    const cy = cp.sy - 14 * s + catBob + orbitY;

    ctx.save();
    // Luminous spirit aura halo
    const auraR = safeR(15 * s);
    const aura = ctx.createRadialGradient(cx, cy, safeR(2 * s), cx, cy, auraR);
    aura.addColorStop(0, state.catCelebrate > 0 ? 'rgba(255, 232, 138, 0.72)' : 'rgba(162, 214, 255, 0.52)');
    aura.addColorStop(1, 'rgba(162, 214, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(cx, cy, auraR, 0, Math.PI * 2); ctx.fill();

    // Swishing spirit tail
    ctx.strokeStyle = '#9ac0e0'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 5.5 * s, cy + 2.5 * s);
    ctx.quadraticCurveTo(cx - 12 * s, cy + Math.sin(time * 5) * 4 * s, cx - 10 * s, cy - 4 * s);
    ctx.stroke();

    // Chubby 8.7kg British Shorthair blue-grey round body!
    ctx.fillStyle = '#8cb1d4';
    ctx.beginPath(); ctx.ellipse(cx, cy + 1.5 * s, safeR(7.6 * s), safeR(6.4 * s), 0, 0, Math.PI * 2); ctx.fill();
    // Soft cream chest crescent
    ctx.fillStyle = 'rgba(240, 248, 255, 0.78)';
    ctx.beginPath(); ctx.ellipse(cx + 1 * s, cy + 3.5 * s, safeR(4.2 * s), safeR(3.0 * s), 0, 0, Math.PI * 2); ctx.fill();

    // Cute triangular cat ears
    ctx.fillStyle = '#7ea4c9';
    ctx.beginPath();
    ctx.moveTo(cx - 5.5 * s, cy - 3.2 * s); ctx.lineTo(cx - 6.6 * s, cy - 9.2 * s); ctx.lineTo(cx - 1.6 * s, cy - 4.8 * s);
    ctx.moveTo(cx + 5.5 * s, cy - 3.2 * s); ctx.lineTo(cx + 6.6 * s, cy - 9.2 * s); ctx.lineTo(cx + 1.6 * s, cy - 4.8 * s);
    ctx.fill();

    // Glowing golden eyes!
    ctx.fillStyle = '#fff3b8';
    ctx.beginPath();
    ctx.arc(cx - 2.3 * s, cy - 0.8 * s, safeR(1.35 * s), 0, Math.PI * 2);
    ctx.arc(cx + 2.3 * s, cy - 0.8 * s, safeR(1.35 * s), 0, Math.PI * 2);
    ctx.fill();

    // Comic blue sweat-drop if wrong answer
    if (state.catSweat > 0.05) {
      ctx.fillStyle = '#8ad8ff';
      ctx.beginPath();
      ctx.arc(cx + 9 * s, cy - 5 * s, safeR(2.5 * s), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Floating In-World Blueprint Hint Pill (Right over the next unsolved blueprint chasm!)
  function drawActiveBlueprintBadge(t) {
    if (state.summitTriggered) return;
    const nextBp = getActiveNextBlueprint(t, state);
    if (!nextBp) return;

    // Position badge smoothly above the ghost bridge midpoint!
    const gts = nextBp.ghostTiles;
    const mx = gts.reduce((a, p) => a + p[0], 0) / gts.length;
    const my = gts.reduce((a, p) => a + p[1], 0) / gts.length;
    const mz = gts.reduce((a, p) => a + p[2], 0) / gts.length;
    const pt = project(mx, my, mz);
    const bob = Math.sin(time * 2.8) * 3.5;

    const text = nextBp.canvasHint;
    ctx.save();
    const fontSize = W < 500 ? 11 : 12.5;
    ctx.font = `700 ${fontSize}px -apple-system, "PingFang SC", sans-serif`;
    const padX = 11;
    const tw = ctx.measureText(text).width + padX * 2;
    const th = fontSize + 12;
    const bx = Math.max(10, Math.min(W - tw - 10, pt.sx - tw * 0.5));
    const by = Math.max(52, Math.min(H - th - 14, pt.sy - pt.zh * 0.95 - th + bob));

    ctx.fillStyle = 'rgba(18, 28, 52, 0.84)';
    ctx.strokeStyle = 'rgba(130, 218, 255, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(bx, by, tw, th, 999); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#eaf8ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + tw * 0.5, by + th * 0.5 + 0.5);
    ctx.restore();
  }

  // =========================================================================
  // MAIN ANIMATION & RENDERING FRAME
  // =========================================================================
  function resize() {
    const r = wrap.getBoundingClientRect();
    if (!r.width) return;
    W = Math.max(280, Math.round(r.width));
    H = Math.max(210, Math.round(r.height));
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function renderFrame(dt) {
    time += dt;
    const t = TOWERS[towerIdx];
    const pal = t.palette;
    const topo = t.buildTopology(state);

    // 1. Animate construction pop-in, cranks, rotators, lifts & effects
    ['bp1', 'bp2', 'bp3'].forEach(k => {
      if (state.bp[k] && state.buildAnim[k] < 1) {
        state.buildAnim[k] = Math.min(1, state.buildAnim[k] + dt * 1.45);
      }
    });
    state.catCelebrate = Math.max(0, state.catCelebrate - dt);
    state.catSweat = Math.max(0, state.catSweat - dt);
    state.shutterFlash = Math.max(0, state.shutterFlash - dt * 2.8);

    const targetCrankZ = state.cranks.c1 ? 0 : -1;
    state.crankVisual.c1 += (targetCrankZ - state.crankVisual.c1) * Math.min(1, dt * 8);

    topo.rotators.forEach(r => {
      const target = (state.rot[r.id] ?? r.initRot) * (Math.PI / 2);
      let diff = target - (state.rotVisual[r.id] ?? target);
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.rotVisual[r.id] = (state.rotVisual[r.id] ?? target) + diff * Math.min(1, dt * 9.5);
    });

    topo.lifts.forEach(l => {
      const targetZ = state.lifts[l.id] ? l.zHigh : l.zLow;
      state.liftVisual[l.id] = (state.liftVisual[l.id] ?? l.zLow) + (targetZ - (state.liftVisual[l.id] ?? l.zLow)) * Math.min(1, dt * 7.5);
    });

    // 2. Silky constant-time edge stepping (handles stairs & optical illusion seams seamlessly!)
    if (!state.stepTo && state.pathQueue.length) {
      state.stepFrom = { ...state.drawPos };
      state.stepTo = state.pathQueue.shift();
      state.stepT = 0;
    }
    if (state.stepTo) {
      state.stepT += dt * 4.2; // ~0.24s per tile step
      if (state.stepT >= 1) {
        state.drawPos = { x: state.stepTo.x, y: state.stepTo.y, z: state.stepTo.z };
        state.pos = { x: state.stepTo.x, y: state.stepTo.y, z: state.stepTo.z };
        const arrived = state.stepTo;
        state.stepFrom = null;
        state.stepTo = null;
        sfxStep(state.stepCount++, arrived.meta?.noteIdx);

        // Check detour switch activation
        const sw = topo.switches.find(s => s.x === state.pos.x && s.y === state.pos.y && s.z === state.pos.z);
        if (sw && !state.switches[sw.id]) {
          state.switches[sw.id] = true;
          sfxSwitch();
          spawnParticles(sw.x, sw.y, sw.z, '#5fe3b6', 20, 75);
          showToast('🔓 应急踏板已踩亮！现在可以手动操作旁边的机械机关了～', false, 3400);
          renderHudAndDock();
        }

        // Check arrival on an unsolved Blueprint Stele!
        if (!state.pathQueue.length) {
          const bpHere = t.blueprints.find(b => b.stele[0] === state.pos.x && b.stele[1] === state.pos.y && b.stele[2] === state.pos.z);
          if (bpHere && !state.bp[bpHere.id]) {
            state.pendingBpId = null;
            openBlueprintModal(bpHere);
          }
          renderHudAndDock();
        }

        // Check Summit Arrival -> Instant Postcard Synthesis (NO redundant quiz!)
        if (state.pos.x === t.goal[0] && state.pos.y === t.goal[1] && state.pos.z === t.goal[2] && !state.summitTriggered) {
          triggerSummitSynthesis();
        }
      } else {
        const u = state.stepT;
        state.drawPos.x = state.stepFrom.x + (state.stepTo.x - state.stepFrom.x) * u;
        state.drawPos.y = state.stepFrom.y + (state.stepTo.y - state.stepFrom.y) * u;
        state.drawPos.z = state.stepFrom.z + (state.stepTo.z - state.stepFrom.z) * u;
      }
    } else {
      // Ride smoothly with elevator platform when standing on it
      const onLift = topo.lifts.find(l => l.x === state.pos.x && l.y === state.pos.y);
      if (onLift) state.drawPos.z = state.liftVisual[onLift.id] ?? state.pos.z;
    }

    // Spring-follow 8.7kg Blue Cat Spirit gently behind Alan
    const targetCatX = state.drawPos.x - 0.34;
    const targetCatY = state.drawPos.y + 0.24;
    const targetCatZ = state.drawPos.z + 0.32;
    const lag = Math.min(1, dt * 5.2);
    state.catPos.x += (targetCatX - state.catPos.x) * lag;
    state.catPos.y += (targetCatY - state.catPos.y) * lag;
    state.catPos.z += (targetCatZ - state.catPos.z) * lag;

    // 3. Draw Scenic Backdrop
    drawBackdrop(t);

    // 4. Collect isometric draw calls & Painter's Depth Sort (Back-to-Front)
    const reach = reachableKeys(t, state);
    const drawList = [];

    // Supporting architectural pillars
    t.sprucePillars.forEach(([x, y, z]) => {
      drawList.push({
        depth: (x + y) * 100 + z,
        draw: () => drawIsoBlock(x, y, z, { top: pal.left, left: pal.left, right: pal.right }, { arch: z === -1 || z === 0 }),
      });
    });

    // Scenic spruce trees
    t.trees.forEach(([x, y, z]) => {
      drawList.push({
        depth: (x + y) * 100 + z + 0.35,
        draw: () => drawSpruceTree(x, y, z),
      });
    });

    // Fixed walkable tiles
    t.fixedTiles.forEach(([x, y, z]) => {
      const k = keyOf(x, y, z);
      const isGoal = x === t.goal[0] && y === t.goal[1] && z === t.goal[2];
      const bp = t.blueprints.find(b => b.stele[0] === x && b.stele[1] === y && b.stele[2] === z);
      drawList.push({
        depth: (x + y) * 100 + z + 0.2,
        draw: () => drawIsoBlock(x, y, z, pal, {
          kind: isGoal ? 'goal' : bp ? 'stele' : 'stone',
          bpStatus: bp ? state.bp[bp.id] : null,
          reachable: reach.has(k) && !isGoal,
          woodPlanks: t.theme === 'xin' && !isGoal,
        }),
      });
    });

    // Unsolved Blueprint Hologram Ghost Bridges!
    const nextBp = getActiveNextBlueprint(t, state);
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.4);
    t.blueprints.forEach(bp => {
      if (state.bp[bp.id] || bp.isIllusionBp) return;
      const isFocused = nextBp && nextBp.id === bp.id;
      bp.ghostTiles.forEach(([gx, gy, gz]) => {
        drawList.push({
          depth: (gx + gy) * 100 + gz + 0.12,
          draw: () => drawBlueprintGhost(gx, gy, gz, isFocused ? pulse : pulse * 0.35),
        });
      });
    });

    // Dynamic Blueprint Tiles (Gold Shortcut vs Rusty Manual Detour!)
    topo.tiles.forEach((tile, idx) => {
      const prog = easeOutBack(Math.max(0, Math.min(1, (state.buildAnim[tile.bpId] || 1) * 1.15 - idx * 0.04)));
      const animDrop = (1 - prog) * 1.35;
      let drawZ = tile.z - animDrop;
      if (tile.meta?.crankId === 'c1') {
        drawZ = state.crankVisual.c1 - animDrop;
      }
      const k = keyOf(tile.x, tile.y, tile.z);
      const isGold = tile.kind === 'bp-gold';
      const isSw = tile.kind === 'detour-switch';
      let cols = isGold
        ? { top: pal.goldTop, left: pal.goldLeft, right: pal.goldRight }
        : { top: pal.detourTop, left: pal.detourLeft, right: pal.detourRight };
      if (tile.style === 'piano' && tile.noteIdx != null) {
        cols = PIANO_COLORS[tile.noteIdx % PIANO_COLORS.length];
      }

      drawList.push({
        depth: (tile.x + tile.y) * 100 + drawZ + 0.22,
        draw: () => drawIsoBlock(tile.x, tile.y, drawZ, cols, {
          kind: isSw ? 'detour-switch' : tile.kind,
          style: tile.style,
          isGold,
          goldRim: isGold,
          detourStripe: !isGold,
          woodPlanks: t.theme === 'xin' && isGold && tile.style === 'wood-gold',
          pianoKey: tile.style === 'piano',
          active: isSw ? !!state.switches[tile.meta.swId] : false,
          reachable: tile.walkable !== false && reach.has(k),
          alpha: Math.max(0.15, Math.min(1, prog)),
        }),
      });
    });

    // Manual Detour Lifts (with smooth vertical animation & stem)
    topo.lifts.forEach(l => {
      const vz = state.liftVisual[l.id] ?? l.zLow;
      const k = keyOf(l.x, l.y, state.lifts[l.id] ? l.zHigh : l.zLow);
      for (let sz = Math.floor(vz) - 1; sz >= -2; sz--) {
        drawList.push({
          depth: (l.x + l.y) * 100 + sz,
          draw: () => drawIsoBlock(l.x, l.y, sz, { top: '#9ab6c9', left: '#7191a8', right: '#486378' }),
        });
      }
      drawList.push({
        depth: (l.x + l.y) * 100 + vz + 0.24,
        draw: () => drawIsoBlock(l.x, l.y, vz, { top: '#e2f7ff', left: '#85c4db', right: '#4a839c' }, {
          reachable: reach.has(k),
          detourStripe: true,
        }),
      });
    });

    // Manual Detour Rotators (smooth rotation!)
    topo.rotators.forEach(r => {
      const ang = state.rotVisual[r.id] ?? (r.initRot * Math.PI / 2);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const locked = r.needsSwitch && !state.switches[r.needsSwitch];
      r.arms.forEach(([dx, dy]) => {
        const rx = r.px + dx * ca - dy * sa;
        const ry = r.py + dx * sa + dy * ca;
        const gx = Math.round(rx), gy = Math.round(ry);
        const k = keyOf(gx, gy, r.pz);
        const isPivot = dx === 0 && dy === 0;
        drawList.push({
          depth: (rx + ry) * 100 + r.pz + 0.28,
          draw: () => drawIsoBlock(rx, ry, r.pz, locked
            ? { top: '#b8c0cf', left: '#858fa3', right: '#596378' }
            : { top: isPivot ? '#eef4fa' : '#d2dfed', left: '#8ea5bd', right: '#5a718a' },
          {
            kind: isPivot ? 'pivot' : 'rot-arm',
            rotAng: ang,
            isWindmill: r.isWindmill,
            isRadio: r.isRadio,
            detourStripe: true,
            reachable: reach.has(k),
          }),
        });
      });
    });

    // Insert Alan + 8.7kg Blue Cat Spirit at exact painter depth!
    drawList.push({
      depth: (state.drawPos.x + state.drawPos.y) * 100 + state.drawPos.z + 0.68,
      draw: () => drawAlanAndBlueCat(state.drawPos.x, state.drawPos.y, state.drawPos.z),
    });

    drawList.sort((a, b) => a.depth - b.depth);
    drawList.forEach(item => item.draw());

    // 5. Paris 5G Optical Illusion Beam Effect!
    if (topo.illusionSeam) {
      const p1 = project(...topo.illusionSeam.from);
      const p2 = project(...topo.illusionSeam.to);
      const isGoldBeam = topo.illusionSeam.mode === 'gold';
      ctx.save();
      ctx.strokeStyle = isGoldBeam
        ? `rgba(255, 228, 128, ${0.65 + 0.3 * Math.sin(time * 5)})`
        : `rgba(110, 224, 245, ${0.65 + 0.3 * Math.sin(time * 5)})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 28;
      ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();
      ctx.setLineDash([]);
      // Glowing phase nodes
      [p1, p2].forEach(pt => {
        ctx.fillStyle = isGoldBeam ? '#ffe896' : '#8ef2ff';
        ctx.beginPath(); ctx.arc(pt.sx, pt.sy, safeR(4.2), 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    } else if (t.id === 'paris' && !state.bp.bp3) {
      // Unsolved faint dashed 5G signal arc hinting the optical illusion bridge!
      const p1 = project(5, 2, 2), p2 = project(7, 3, 3);
      ctx.save();
      ctx.strokeStyle = `rgba(125, 222, 255, ${0.28 + 0.25 * pulse})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 6. Floating In-World Blueprint Hint Badge
    drawActiveBlueprintBadge(t);

    // 7. Particles & Click Ripples & Summit Sky Beam
    state.particles.forEach(pt => {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 120 * dt;
      if (pt.life > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, safeR(pt.r), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    });
    state.particles = state.particles.filter(p => p.life > 0);

    state.ripples.forEach(rp => {
      rp.life -= dt * 2.1;
      rp.r += dt * 42;
      if (rp.life > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 238, 175, ${Math.max(0, rp.life)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y, safeR(rp.r), safeR(rp.r * 0.5), 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
    state.ripples = state.ripples.filter(r => r.life > 0);

    if (state.beamAlpha > 0) {
      const gp = project(...t.goal);
      const bg = ctx.createLinearGradient(gp.sx - 30, 0, gp.sx + 30, 0);
      bg.addColorStop(0, 'rgba(255,244,198,0)');
      bg.addColorStop(0.5, `rgba(255,244,198,${0.48 * state.beamAlpha})`);
      bg.addColorStop(1, 'rgba(255,244,198,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(gp.sx - 30, 0, 60, gp.sy);
    }
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    renderFrame(dt);
    rafId = requestAnimationFrame(loop);
  }

  // =========================================================================
  // POINTER / TAP INTERACTION (Walk Tiles + Direct Tap Blueprint/Ghost/Mechanisms!)
  // =========================================================================
  canvas.addEventListener('pointerdown', e => {
    if (!modalEl.hidden || state.summitTriggered) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const t = TOWERS[towerIdx];
    const { map: nodes, topo } = getWalkableNodes(t, state);

    // 1. Check if player directly tapped an unsolved Blueprint's ghost hologram!
    for (const bp of t.blueprints) {
      if (state.bp[bp.id]) continue;
      for (const [gx, gy, gz] of bp.ghostTiles) {
        const p = project(gx, gy, gz);
        if (Math.abs((mx - p.sx) / p.tw) + Math.abs((my - p.sy) / p.th) <= 1.2) {
          state.ripples.push({ x: p.sx, y: p.sy, r: 6, life: 1 });
          walkToAndOpenBp(bp.id);
          return;
        }
      }
    }

    // 2. Check if player directly tapped a sunken detour crank plank or 5G prism seam!
    for (const cr of topo.cranks) {
      if (cr.done) continue;
      if (cr.needsSwitch && !state.switches[cr.needsSwitch]) continue;
      for (const [cx, cy] of cr.tiles) {
        const p = project(cx, cy, cr.id === 'c1' ? -1 : 2.5);
        if (Math.abs((mx - p.sx) / p.tw) + Math.abs((my - p.sy) / p.th) <= 1.25) {
          state.ripples.push({ x: p.sx, y: p.sy, r: 6, life: 1 });
          triggerCrank(cr.id);
          return;
        }
      }
    }

    // 3. Pick closest walkable isometric diamond top
    let bestKey = null, bestNode = null, bestDist = Infinity;
    nodes.forEach((n, k) => {
      const p = project(n.x, n.y, n.z);
      const dx = (mx - p.sx) / p.tw;
      const dy = (my - p.sy) / p.th;
      const manhattan = Math.abs(dx) + Math.abs(dy);
      if (manhattan <= 1.25 && manhattan < bestDist) {
        bestDist = manhattan; bestKey = k; bestNode = n;
      }
    });
    if (!bestNode) return;

    const p = project(bestNode.x, bestNode.y, bestNode.z);
    state.ripples.push({ x: p.sx, y: p.sy, r: 6, life: 1 });

    // Already standing on an unsolved stele -> open blueprint modal right away!
    if (bestNode.kind === 'stele' && bestNode.meta && !state.bp[bestNode.meta.id]
      && state.pos.x === bestNode.x && state.pos.y === bestNode.y && state.pos.z === bestNode.z) {
      openBlueprintModal(bestNode.meta);
      return;
    }

    // Already standing on a lift -> toggle lift!
    if (bestNode.kind === 'lift' && bestNode.meta
      && state.pos.x === bestNode.x && state.pos.y === bestNode.y) {
      triggerLift(bestNode.meta.id);
      return;
    }

    // Try walking there via BFS!
    const path = findPath(t, state, bestKey);
    if (path && path.length > 0) {
      state.pathQueue = path;
      state.pendingBpId = (bestNode.kind === 'stele' && bestNode.meta && !state.bp[bestNode.meta.id]) ? bestNode.meta.id : null;
      hintGlow = false;
      renderHudAndDock();
    } else if ((bestNode.kind === 'pivot' || bestNode.kind === 'rot-arm') && bestNode.meta) {
      triggerRotate(bestNode.meta.id);
    } else if (bestNode.kind === 'lift' && bestNode.meta) {
      // Lift is at the other height -> call lift!
      triggerLift(bestNode.meta.id);
    } else {
      showToast('🔒 这段路还没接通！先激活前方蓝图石碑或操作手摇绕行机关～', true, 2600);
      tone(196, 0.045, 0.3, 0, 'triangle');
    }
  });

  // Top Controls
  document.getElementById('mv-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('mv-sfx-btn');
    b.classList.toggle('is-on', sfxOn);
    b.textContent = sfxOn ? '🔔 音效开' : '🔇 静音';
  };
  document.getElementById('mv-hint-btn').onclick = () => {
    hintGlow = true;
    renderHudAndDock();
    showToast(`💡 ${TOWERS[towerIdx].guideText(state)}`, false, 4500);
    tone(587.33, 0.05, 0.75);
  };
  document.getElementById('mv-reset-btn').onclick = () => loadTower(towerIdx);
  document.getElementById('mv-collage-top-btn').onclick = downloadTriCollage;

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', e => {
    if (e.detail === 'monument') {
      resize();
      renderChapters();
      renderHudAndDock();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  // Init
  loadTower(0);
  resize();
  lastTs = performance.now();
  if (!host.hidden) rafId = requestAnimationFrame(loop);
})();
