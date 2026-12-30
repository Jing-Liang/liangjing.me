(() => {
  'use strict';

  const HAS_DOM = typeof document !== 'undefined';
  const host = HAS_DOM ? document.getElementById('panel-monument') : null;

  const LS_KEY = 'lj_light_architect_v4';
  const MAX_HP = 3;
  const BP_IDS = ['bp1', 'bp2', 'bp3', 'bp4', 'bp5', 'bp6'];
  const ITEM_DEFS = {
    wing: { id: 'wing', icon: '🪽', name: '飞跃羽翼', short: '飞过下个障碍', hint: '飞过下个障碍，落到下一座蓝图石碑或塔顶' },
    shield: { id: 'shield', icon: '🛡️', name: '蓝猫护身符', short: '挡下1次扣血', hint: '挡下1次扣血（答错、命运惩罚或强行跳崖）' },
    hammer: { id: 'hammer', icon: '🔨', name: '破障重锤', short: '砸碎前方路障', hint: '砸碎前方周一加急路障，道路立刻贯通' },
    dice: { id: 'dice', icon: '🎲', name: '命运遥控骰', short: '命运必出欧皇', hint: '下一命运格或「我不知道」轮盘锁定欧皇正面' },
  };
  const BARRICADE_HOLD_TOAST = '🚧 路障仍挡在前方！需答题破障，或使用「🔨 破障重锤」/「🪽 飞跃羽翼」通过';
  const MISS_COST_TEXT = '答错将扣 1 心并绕行长路';

  const safeR = r => Math.max(0.5, Number.isFinite(r) ? r : 1);
  const keyOf = (x, y, z) => `${x},${y},${z}`;
  const easeOutBack = t => {
    const c1 = 1.70158, c3 = c1 + 1;
    const x = Math.max(0, Math.min(1, t));
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const escHtml = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // =========================================================================
  // THREE ARCHITECTURAL TOWERS (V4 · 6 Blueprint Nodes + 2 Chance Tiles + Barricades)
  // Every tower has 6 Blueprint Nodes progressing: easy -> easy -> medium -> medium -> medium -> hard
  //   - 'gold'    (Right / Roulette Buff): short safe glowing bridge (+1 HP & Cat Shield on hard!)
  //   - 'neutral' (Roulette Neutral):      calm short cloud-stone bypass (0 HP lost)
  //   - 'detour'  (Wrong / Roulette Penalty): -1 HP + treacherous outer-cliff detour
  //                                           with dusty cracked tiles & brass crank/rotator/lift!
  // Plus 2 chance tiles and Monday barricades. All gold/neutral/detour modes stay connected.
  // =========================================================================
  function emitBridge(st, bpId, modes, bag) {
    let mode = st.bp[bpId];
    if (!mode) return;
    if (st.reinforced && st.reinforced[bpId] && mode === 'detour') mode = 'gold';
    const pack = typeof modes[mode] === 'function' ? modes[mode](st) : modes[mode];
    if (!pack) return;
    (pack.tiles || []).forEach(tile => bag.tiles.push(tile));
    (pack.edges || []).forEach(edge => bag.edges.push(edge));
    (pack.rotators || []).forEach(r => bag.rotators.push(r));
    (pack.lifts || []).forEach(l => bag.lifts.push(l));
    (pack.cranks || []).forEach(c => bag.cranks.push(c));
    (pack.hazardGaps || []).forEach(g => bag.hazardGaps.push(g));
    if (pack.illusionSeam) bag.illusionSeam = pack.illusionSeam;
  }

  function emptyBag() {
    return { tiles: [], edges: [], rotators: [], lifts: [], cranks: [], hazardGaps: [], illusionSeam: null };
  }

  const TOWERS = [
    // ---------- TOWER I · 巴黎圣心塔 ----------
    {
      id: 'paris',
      idx: 0,
      city: '法国 · 巴黎',
      shortName: '巴黎圣心塔',
      subtitle: '塞纳光桥 · 圣心云梯 · 5G错觉桥',
      theme: 'paris',
      postcard: '/assets/travel/paris.webp',
      visited: '2016 · 2019 · 2022',
      caption: '法国巴黎 · 入夜后的埃菲尔铁塔亮起整点闪灯，抬头就是巴黎最经典的轮廓',
      summitLabel: '圣心星穹信号灯',
      palette: {
        skyTop: '#191a38', skyMid: '#514476', skyBot: '#e3a19b',
        top: '#fff7f0', left: '#dfc0c3', right: '#8d75a1',
        accent: '#54dce8', wood: '#e6b25e', water: 'rgba(176, 134, 178, 0.24)',
        goldTop: '#fff3c9', goldLeft: '#ecc060', goldRight: '#b07f2b',
        neutralTop: '#e7f4ff', neutralLeft: '#a6c6e0', neutralRight: '#6d8fb0',
        detourTop: '#c4b9c2', detourLeft: '#87798c', detourRight: '#52475c',
        crumbleTop: '#e8c2b4', crumbleLeft: '#a86764', crumbleRight: '#6e383b',
      },
      start: [0, 6, 0],
      goal: [4, -2, 3],
      fixedTiles: [
        [0, 6, 0], [1, 6, 0],
        [2, 6, 0], // BP1
        [5, 6, 0], // CH1
        [6, 6, 0], // BP2
        [6, 3, 1], // BP3
        [3, 3, 1], // BAR1
        [2, 3, 1], // BP4
        [2, 0, 2], // BP5
        [4, 0, 2], // BAR2
        [5, 0, 2], // CH2
        [6, 0, 2], // BP6
        [6, -2, 3], [5, -2, 3], [4, -2, 3],
      ],
      pillars: [
        [0, 6, -1], [2, 6, -1], [6, 6, -1],
        [6, 3, 0], [2, 3, 0],
        [2, 0, 1], [6, 0, 1],
        [6, -2, 2], [4, -2, 2],
      ],
      trees: [],
      chances: [
        { id: 'ch1', tile: [5, 6, 0] },
        { id: 'ch2', tile: [5, 0, 2] },
      ],
      barricades: [
        { id: 'bar1', tile: [3, 3, 1], label: '周一加急路障' },
        { id: 'bar2', tile: [4, 0, 2], label: '周一加急路障' },
      ],
      blueprints: [
        { id: 'bp1', num: 1, difficulty: 'easy', stele: [2, 6, 0], shortTitle: '塞纳光桥', canvasHint: '🌉 蓝图1/6 · 塞纳光桥', winPromise: '造 2 格鎏金直通桥，安全跨过断崖', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[3, 6, 0], [4, 6, 0]] },
        { id: 'bp2', num: 2, difficulty: 'easy', stele: [6, 6, 0], shortTitle: '3GPP电波廊', canvasHint: '📡 蓝图2/6 · 3GPP电波廊', winPromise: '自动对齐鎏金电波阶，直登东崖', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[6, 5, 0], [6, 4, 1]] },
        { id: 'bp3', num: 3, difficulty: 'medium', stele: [6, 3, 1], shortTitle: '蒙马特石阶', canvasHint: '⛪ 蓝图3/6 · 蒙马特石阶', winPromise: '铺开鎏金石阶，直抵加急路障前', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[5, 3, 1], [4, 3, 1]] },
        { id: 'bp4', num: 4, difficulty: 'medium', stele: [2, 3, 1], shortTitle: '凯旋升云梯', canvasHint: '🏗️ 蓝图4/6 · 凯旋云梯', winPromise: '升起鎏金凯旋直梯，跨上高台', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[2, 2, 1], [2, 1, 2]] },
        { id: 'bp5', num: 5, difficulty: 'medium', stele: [2, 0, 2], shortTitle: '塞纳回廊', canvasHint: '🌙 蓝图5/6 · 塞纳回廊', winPromise: '凝结鎏金回廊，捷径口仍有加急路障', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[3, 0, 2]] },
        { id: 'bp6', num: 6, difficulty: 'hard', stele: [6, 0, 2], shortTitle: '5G错觉光桥', canvasHint: '✨ 高难6/6 · 5G错觉桥 🔥', winPromise: '锁相 5G 视错觉直通桥，回 +1 ❤️ 并赐蓝猫护盾！', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[6, -1, 2], [6, -2, 3]], isIllusionBp: true },
      ],
      buildTopology(st) {
        const bag = emptyBag();
        emitBridge(st, 'bp1', {
          gold: { tiles: [
            { x: 3, y: 6, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'radio' },
            { x: 4, y: 6, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'radio' },
          ] },
          neutral: { tiles: [[2, 7], [3, 7], [4, 7], [5, 7]].map(([x, y]) => ({ x, y, z: 0, kind: 'bp-neutral', bpId: 'bp1' })) },
          detour: (s) => {
            const raised = !!s.cranks.c1;
            return {
              tiles: [
                { x: 2, y: 7, z: 0, kind: 'detour', bpId: 'bp1' },
                { x: 2, y: 8, z: 0, kind: 'detour', bpId: 'bp1' },
                { x: 3, y: 8, z: 0, kind: 'crumble', bpId: 'bp1', phaseOffset: 0.12 },
                { x: 4, y: 8, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } },
                { x: 5, y: 8, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } },
                { x: 5, y: 7, z: 0, kind: 'crumble', bpId: 'bp1', phaseOffset: 0.56 },
              ],
              cranks: [{ id: 'c1', bpId: 'bp1', label: raised ? '✓ 吊桥已升起' : '🪵 摇起危岩吊桥', done: raised, tiles: [[4, 8], [5, 8]] }],
              hazardGaps: raised ? [] : [{ id: 'gap_c1', bpId: 'bp1', x: 4, y: 8, z: 0, near: '3,8,0', actionLabel: '摇起危岩吊桥' }],
            };
          },
        }, bag);
        emitBridge(st, 'bp2', {
          gold: {
            tiles: [
              { x: 6, y: 5, z: 0, kind: 'bp-gold', bpId: 'bp2', style: 'radio' },
              { x: 6, y: 4, z: 1, kind: 'bp-gold', bpId: 'bp2', style: 'stair' },
            ],
            edges: [['6,5,0', '6,4,1'], ['6,4,1', '6,3,1']],
          },
          neutral: {
            tiles: [
              { x: 7, y: 6, z: 0, kind: 'bp-neutral', bpId: 'bp2' },
              { x: 7, y: 5, z: 0, kind: 'bp-neutral', bpId: 'bp2' },
              { x: 7, y: 4, z: 1, kind: 'bp-neutral', bpId: 'bp2' },
              { x: 7, y: 3, z: 1, kind: 'bp-neutral', bpId: 'bp2' },
            ],
            edges: [['7,5,0', '7,4,1']],
          },
          detour: (s) => {
            const aligned = ((s.rot.r2 ?? 0) % 2) === 1;
            return {
              tiles: [
                { x: 7, y: 6, z: 0, kind: 'detour', bpId: 'bp2' },
                { x: 8, y: 6, z: 0, kind: 'detour', bpId: 'bp2' },
                { x: 8, y: 5, z: 0, kind: 'crumble', bpId: 'bp2', phaseOffset: 0.28 },
                { x: 8, y: 3, z: 1, kind: 'crumble', bpId: 'bp2', phaseOffset: 0.72 },
                { x: 7, y: 3, z: 1, kind: 'detour', bpId: 'bp2' },
              ],
              edges: aligned ? [['8,3,0', '8,3,1']] : [],
              rotators: [{ id: 'r2', bpId: 'bp2', px: 8, py: 4, pz: 0, initRot: 0, alignedMod: 1, label: '⚙️ 旋转黄铜风口桥', arms: [[-1, 0], [0, 0], [1, 0]], isRadio: true }],
              hazardGaps: aligned ? [] : [{ id: 'gap_r2', bpId: 'bp2', x: 8, y: 4, z: 0, near: '8,5,0', actionLabel: '旋转黄铜风口桥' }],
            };
          },
        }, bag);
        emitBridge(st, 'bp3', {
          gold: { tiles: [
            { x: 5, y: 3, z: 1, kind: 'bp-gold', bpId: 'bp3', style: 'stair' },
            { x: 4, y: 3, z: 1, kind: 'bp-gold', bpId: 'bp3', style: 'radio' },
          ] },
          neutral: { tiles: [[6, 2], [5, 2], [4, 2], [3, 2], [3, 3]].map(([x, y]) => ({ x, y, z: 1, kind: 'bp-neutral', bpId: 'bp3' })) },
          detour: { tiles: [
            { x: 6, y: 2, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 6, y: 1, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 5, y: 1, z: 1, kind: 'crumble', bpId: 'bp3', phaseOffset: 0.4 },
            { x: 4, y: 1, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 3, y: 1, z: 1, kind: 'crumble', bpId: 'bp3', phaseOffset: 0.85 },
            { x: 3, y: 2, z: 1, kind: 'detour', bpId: 'bp3' },
          ] },
        }, bag);
        emitBridge(st, 'bp4', {
          gold: {
            tiles: [
              { x: 2, y: 2, z: 1, kind: 'bp-gold', bpId: 'bp4', style: 'stair' },
              { x: 2, y: 1, z: 2, kind: 'bp-gold', bpId: 'bp4', style: 'stair' },
            ],
            edges: [['2,2,1', '2,1,2'], ['2,1,2', '2,0,2']],
          },
          neutral: {
            tiles: [
              { x: 1, y: 3, z: 1, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 1, y: 2, z: 1, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 1, y: 1, z: 2, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 1, y: 0, z: 2, kind: 'bp-neutral', bpId: 'bp4' },
            ],
            edges: [['1,2,1', '1,1,2']],
          },
          detour: (s) => ({
            tiles: [
              { x: 1, y: 3, z: 1, kind: 'detour', bpId: 'bp4' },
              { x: 0, y: 3, z: 1, kind: 'detour', bpId: 'bp4' },
              { x: 0, y: 2, z: 1, kind: 'crumble', bpId: 'bp4', phaseOffset: 0.22 },
              { x: 0, y: 0, z: 2, kind: 'crumble', bpId: 'bp4', phaseOffset: 0.66 },
              { x: 1, y: 0, z: 2, kind: 'detour', bpId: 'bp4' },
            ],
            lifts: [{ id: 'l4', bpId: 'bp4', x: 0, y: 1, zLow: 1, zHigh: 2, labelUp: '⬆️ 摇升西崖电梯', labelDown: '⬇️ 召回西崖电梯' }],
            edges: [['0,2,1', `0,1,${s.lifts.l4 ? 2 : 1}`], [`0,1,${s.lifts.l4 ? 2 : 1}`, '0,0,2']],
            hazardGaps: (s.lifts.l4 && s.pos.z < 2) ? [{ id: 'gap_l4', bpId: 'bp4', x: 0, y: 1, z: 1, near: '0,2,1', actionLabel: '召回西崖电梯' }] : [],
          }),
        }, bag);
        emitBridge(st, 'bp5', {
          gold: { tiles: [{ x: 3, y: 0, z: 2, kind: 'bp-gold', bpId: 'bp5', style: 'radio' }] },
          neutral: { tiles: [[2, 1], [3, 1], [4, 1], [5, 1], [5, 0]].map(([x, y]) => ({ x, y, z: 2, kind: 'bp-neutral', bpId: 'bp5' })) },
          detour: { tiles: [
            { x: 2, y: -1, z: 2, kind: 'detour', bpId: 'bp5' },
            { x: 3, y: -1, z: 2, kind: 'crumble', bpId: 'bp5', phaseOffset: 0.18 },
            { x: 4, y: -1, z: 2, kind: 'detour', bpId: 'bp5' },
            { x: 5, y: -1, z: 2, kind: 'crumble', bpId: 'bp5', phaseOffset: 0.61 },
          ] },
        }, bag);
        emitBridge(st, 'bp6', {
          gold: {
            tiles: [
              { x: 6, y: -1, z: 2, kind: 'bp-gold', bpId: 'bp6', style: 'radio' },
              { x: 6, y: -2, z: 3, kind: 'bp-gold', bpId: 'bp6', style: 'radio-hub' },
            ],
            edges: [['6,-1,2', '6,-2,3']],
            illusionSeam: { from: [6, 0, 2], to: [4, -2, 3], mode: 'gold' },
          },
          neutral: {
            tiles: [
              { x: 7, y: 0, z: 2, kind: 'bp-neutral', bpId: 'bp6' },
              { x: 7, y: -1, z: 2, kind: 'bp-neutral', bpId: 'bp6' },
              { x: 7, y: -2, z: 3, kind: 'bp-neutral', bpId: 'bp6' },
              { x: 6, y: -2, z: 3, kind: 'bp-neutral', bpId: 'bp6' },
            ],
            edges: [['7,-1,2', '7,-2,3']],
          },
          detour: (s) => {
            const aligned = ((s.rot.r6 ?? 0) % 2) === 0;
            return {
              tiles: [
                { x: 7, y: 0, z: 2, kind: 'detour', bpId: 'bp6' },
                { x: 8, y: 0, z: 2, kind: 'crumble', bpId: 'bp6', phaseOffset: 0.15 },
                { x: 8, y: -2, z: 3, kind: 'crumble', bpId: 'bp6', phaseOffset: 0.7 },
                { x: 7, y: -2, z: 3, kind: 'detour', bpId: 'bp6' },
              ],
              edges: aligned ? [['8,-2,2', '8,-2,3']] : [],
              rotators: [{ id: 'r6', bpId: 'bp6', px: 8, py: -1, pz: 2, initRot: 1, alignedMod: 0, label: '⚙️ 旋转绝壁黄铜桥', arms: [[0, -1], [0, 0], [0, 1]], isRadio: true }],
              hazardGaps: aligned ? [] : [{ id: 'gap_r6', bpId: 'bp6', x: 8, y: -1, z: 2, near: '8,0,2', actionLabel: '旋转绝壁黄铜桥' }],
            };
          },
        }, bag);
        return bag;
      },
    },

    // ---------- TOWER II · 京都鸟居塔 ----------
    {
      id: 'kyoto',
      idx: 1,
      city: '日本 · 京都',
      shortName: '京都鸟居塔',
      subtitle: '渡月枫桥 · 千鸟居廊 · 金阁云桥',
      theme: 'kyoto',
      postcard: '/assets/travel/kyoto.webp',
      visited: '2016.09 · 2026.12',
      caption: '日本京都 · 深秋走进京都的枫叶小径，光影透过树梢落满石阶',
      summitLabel: '红枫鸟居塔顶',
      palette: {
        skyTop: '#241526', skyMid: '#763e4b', skyBot: '#ebb082',
        top: '#fdf5ea', left: '#e0bfa5', right: '#9d726c',
        accent: '#e05a47', wood: '#ba6c3c', water: 'rgba(196, 128, 114, 0.24)',
        goldTop: '#fff3c4', goldLeft: '#ebba52', goldRight: '#b57b24',
        neutralTop: '#eef6fa', neutralLeft: '#b3cad9', neutralRight: '#7894a8',
        detourTop: '#c9bec2', detourLeft: '#8f7d86', detourRight: '#5a4c57',
        crumbleTop: '#ebc4b2', crumbleLeft: '#b0645c', crumbleRight: '#723434',
      },
      start: [6, 6, 0],
      goal: [1, -2, 3],
      fixedTiles: [
        [6, 6, 0], [5, 6, 0],
        [4, 6, 0],
        [1, 6, 0],
        [0, 6, 0],
        [0, 3, 1],
        [3, 3, 1],
        [4, 3, 1],
        [4, 0, 2],
        [2, 0, 2],
        [1, 0, 2],
        [0, 0, 2],
        [0, -2, 3], [1, -2, 3],
      ],
      pillars: [
        [6, 6, -1], [4, 6, -1], [0, 6, -1],
        [0, 3, 0], [4, 3, 0],
        [4, 0, 1], [0, 0, 1],
        [0, -2, 2], [1, -2, 2],
      ],
      trees: [[6, 5, 0], [5, 3, 1], [2, -2, 3]],
      chances: [
        { id: 'ch1', tile: [1, 6, 0] },
        { id: 'ch2', tile: [1, 0, 2] },
      ],
      barricades: [
        { id: 'bar1', tile: [3, 3, 1], label: '周一加急路障' },
        { id: 'bar2', tile: [2, 0, 2], label: '周一加急路障' },
      ],
      blueprints: [
        { id: 'bp1', num: 1, difficulty: 'easy', stele: [4, 6, 0], shortTitle: '渡月枫桥', canvasHint: '🍁 蓝图1/6 · 渡月枫桥', winPromise: '铺展鎏金枫木栈桥，直渡溪谷', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[3, 6, 0], [2, 6, 0]] },
        { id: 'bp2', num: 2, difficulty: 'easy', stele: [0, 6, 0], shortTitle: '千鸟居廊', canvasHint: '⛩️ 蓝图2/6 · 千鸟居廊', winPromise: '升起朱红鎏金鸟居阶，直上西台', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[0, 5, 0], [0, 4, 1]] },
        { id: 'bp3', num: 3, difficulty: 'medium', stele: [0, 3, 1], shortTitle: '哲学之道', canvasHint: '🍂 蓝图3/6 · 哲学之道', winPromise: '铺开枫叶石阶，直抵加急路障前', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[1, 3, 1], [2, 3, 1]] },
        { id: 'bp4', num: 4, difficulty: 'medium', stele: [4, 3, 1], shortTitle: '清水悬梯', canvasHint: '🏮 蓝图4/6 · 清水悬梯', winPromise: '架设鎏金清水悬阶，直达东阁', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[4, 2, 1], [4, 1, 2]] },
        { id: 'bp5', num: 5, difficulty: 'medium', stele: [4, 0, 2], shortTitle: '祇园回廊', canvasHint: '🎐 蓝图5/6 · 祇园回廊', winPromise: '凝结鎏金回廊，捷径口仍有加急路障', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[3, 0, 2]] },
        { id: 'bp6', num: 6, difficulty: 'hard', stele: [0, 0, 2], shortTitle: '金阁云桥', canvasHint: '🔥 高难6/6 · 金阁云桥', winPromise: '凝结金阁飞檐桥直抵塔顶，回 +1 ❤️ + 蓝猫护盾！', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[0, -1, 2], [0, -2, 3]] },
      ],
      buildTopology(st) {
        const bag = emptyBag();
        emitBridge(st, 'bp1', {
          gold: { tiles: [
            { x: 3, y: 6, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'wood-gold' },
            { x: 2, y: 6, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'wood-gold' },
          ] },
          neutral: { tiles: [[4, 7], [3, 7], [2, 7], [1, 7]].map(([x, y]) => ({ x, y, z: 0, kind: 'bp-neutral', bpId: 'bp1' })) },
          detour: (s) => {
            const raised = !!s.cranks.c1;
            return {
              tiles: [
                { x: 4, y: 7, z: 0, kind: 'detour', bpId: 'bp1' },
                { x: 4, y: 8, z: 0, kind: 'detour', bpId: 'bp1' },
                { x: 3, y: 8, z: 0, kind: 'crumble', bpId: 'bp1', phaseOffset: 0.2 },
                { x: 2, y: 8, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } },
                { x: 1, y: 8, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } },
                { x: 1, y: 7, z: 0, kind: 'crumble', bpId: 'bp1', phaseOffset: 0.68 },
              ],
              cranks: [{ id: 'c1', bpId: 'bp1', label: raised ? '✓ 枫木吊桥已升起' : '🪵 摇起危岩木桥', done: raised, tiles: [[2, 8], [1, 8]] }],
              hazardGaps: raised ? [] : [{ id: 'gap_c1', bpId: 'bp1', x: 2, y: 8, z: 0, near: '3,8,0', actionLabel: '摇起危岩木桥' }],
            };
          },
        }, bag);
        emitBridge(st, 'bp2', {
          gold: {
            tiles: [
              { x: 0, y: 5, z: 0, kind: 'bp-gold', bpId: 'bp2', style: 'wood-gold' },
              { x: 0, y: 4, z: 1, kind: 'bp-gold', bpId: 'bp2', style: 'stair' },
            ],
            edges: [['0,5,0', '0,4,1'], ['0,4,1', '0,3,1']],
          },
          neutral: {
            tiles: [
              { x: -1, y: 6, z: 0, kind: 'bp-neutral', bpId: 'bp2' },
              { x: -1, y: 5, z: 0, kind: 'bp-neutral', bpId: 'bp2' },
              { x: -1, y: 4, z: 1, kind: 'bp-neutral', bpId: 'bp2' },
              { x: -1, y: 3, z: 1, kind: 'bp-neutral', bpId: 'bp2' },
            ],
            edges: [['-1,5,0', '-1,4,1']],
          },
          detour: (s) => {
            const aligned = ((s.rot.r2 ?? 0) % 2) === 1;
            return {
              tiles: [
                { x: -1, y: 6, z: 0, kind: 'detour', bpId: 'bp2' },
                { x: -2, y: 6, z: 0, kind: 'detour', bpId: 'bp2' },
                { x: -2, y: 5, z: 0, kind: 'crumble', bpId: 'bp2', phaseOffset: 0.35 },
                { x: -2, y: 3, z: 1, kind: 'crumble', bpId: 'bp2', phaseOffset: 0.78 },
                { x: -1, y: 3, z: 1, kind: 'detour', bpId: 'bp2' },
              ],
              edges: aligned ? [['-2,3,0', '-2,3,1']] : [],
              rotators: [{ id: 'r2', bpId: 'bp2', px: -2, py: 4, pz: 0, initRot: 0, alignedMod: 1, label: '⚙️ 旋转鸟居黄铜桥', arms: [[-1, 0], [0, 0], [1, 0]], isWindmill: true }],
              hazardGaps: aligned ? [] : [{ id: 'gap_r2', bpId: 'bp2', x: -2, y: 4, z: 0, near: '-2,5,0', actionLabel: '旋转鸟居黄铜桥' }],
            };
          },
        }, bag);
        emitBridge(st, 'bp3', {
          gold: { tiles: [
            { x: 1, y: 3, z: 1, kind: 'bp-gold', bpId: 'bp3', style: 'wood-gold' },
            { x: 2, y: 3, z: 1, kind: 'bp-gold', bpId: 'bp3', style: 'wood-gold' },
          ] },
          neutral: { tiles: [[0, 2], [1, 2], [2, 2], [3, 2], [3, 3]].map(([x, y]) => ({ x, y, z: 1, kind: 'bp-neutral', bpId: 'bp3' })) },
          detour: { tiles: [
            { x: 0, y: 2, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 0, y: 1, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 1, y: 1, z: 1, kind: 'crumble', bpId: 'bp3', phaseOffset: 0.1 },
            { x: 2, y: 1, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 3, y: 1, z: 1, kind: 'crumble', bpId: 'bp3', phaseOffset: 0.84 },
            { x: 3, y: 2, z: 1, kind: 'detour', bpId: 'bp3' },
          ] },
        }, bag);
        emitBridge(st, 'bp4', {
          gold: {
            tiles: [
              { x: 4, y: 2, z: 1, kind: 'bp-gold', bpId: 'bp4', style: 'wood-gold' },
              { x: 4, y: 1, z: 2, kind: 'bp-gold', bpId: 'bp4', style: 'stair' },
            ],
            edges: [['4,2,1', '4,1,2'], ['4,1,2', '4,0,2']],
          },
          neutral: {
            tiles: [
              { x: 5, y: 3, z: 1, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 5, y: 2, z: 1, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 5, y: 1, z: 2, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 5, y: 0, z: 2, kind: 'bp-neutral', bpId: 'bp4' },
            ],
            edges: [['5,2,1', '5,1,2']],
          },
          detour: (s) => ({
            tiles: [
              { x: 5, y: 3, z: 1, kind: 'detour', bpId: 'bp4' },
              { x: 6, y: 3, z: 1, kind: 'crumble', bpId: 'bp4', phaseOffset: 0.25 },
              { x: 6, y: 2, z: 1, kind: 'detour', bpId: 'bp4' },
              { x: 6, y: 0, z: 2, kind: 'crumble', bpId: 'bp4', phaseOffset: 0.65 },
              { x: 5, y: 0, z: 2, kind: 'detour', bpId: 'bp4' },
            ],
            lifts: [{ id: 'l4', bpId: 'bp4', x: 6, y: 1, zLow: 1, zHigh: 2, labelUp: '⬆️ 摇升红枫升降梯', labelDown: '⬇️ 召回红枫升降梯' }],
            edges: [['6,2,1', `6,1,${s.lifts.l4 ? 2 : 1}`], [`6,1,${s.lifts.l4 ? 2 : 1}`, '6,0,2']],
            hazardGaps: (s.lifts.l4 && s.pos.z < 2) ? [{ id: 'gap_l4', bpId: 'bp4', x: 6, y: 1, z: 1, near: '6,2,1', actionLabel: '召回红枫升降梯' }] : [],
          }),
        }, bag);
        emitBridge(st, 'bp5', {
          gold: { tiles: [{ x: 3, y: 0, z: 2, kind: 'bp-gold', bpId: 'bp5', style: 'wood-gold' }] },
          neutral: { tiles: [[4, 1], [3, 1], [2, 1], [1, 1], [1, 0]].map(([x, y]) => ({ x, y, z: 2, kind: 'bp-neutral', bpId: 'bp5' })) },
          detour: { tiles: [
            { x: 4, y: -1, z: 2, kind: 'detour', bpId: 'bp5' },
            { x: 3, y: -1, z: 2, kind: 'crumble', bpId: 'bp5', phaseOffset: 0.18 },
            { x: 2, y: -1, z: 2, kind: 'detour', bpId: 'bp5' },
            { x: 1, y: -1, z: 2, kind: 'crumble', bpId: 'bp5', phaseOffset: 0.61 },
          ] },
        }, bag);
        emitBridge(st, 'bp6', {
          gold: {
            tiles: [
              { x: 0, y: -1, z: 2, kind: 'bp-gold', bpId: 'bp6', style: 'wood-gold' },
              { x: 0, y: -2, z: 3, kind: 'bp-gold', bpId: 'bp6', style: 'stair' },
            ],
            edges: [['0,-1,2', '0,-2,3']],
          },
          neutral: {
            tiles: [
              { x: -1, y: 0, z: 2, kind: 'bp-neutral', bpId: 'bp6' },
              { x: -1, y: -1, z: 2, kind: 'bp-neutral', bpId: 'bp6' },
              { x: -1, y: -2, z: 3, kind: 'bp-neutral', bpId: 'bp6' },
              { x: 0, y: -2, z: 3, kind: 'bp-neutral', bpId: 'bp6' },
            ],
            edges: [['-1,-1,2', '-1,-2,3']],
          },
          detour: (s) => {
            const aligned = ((s.rot.r6 ?? 0) % 2) === 0;
            return {
              tiles: [
                { x: -1, y: 0, z: 2, kind: 'detour', bpId: 'bp6' },
                { x: -2, y: 0, z: 2, kind: 'crumble', bpId: 'bp6', phaseOffset: 0.16 },
                { x: -2, y: -2, z: 3, kind: 'crumble', bpId: 'bp6', phaseOffset: 0.7 },
                { x: -1, y: -2, z: 3, kind: 'detour', bpId: 'bp6' },
              ],
              edges: aligned ? [['-2,-2,2', '-2,-2,3']] : [],
              rotators: [{ id: 'r6', bpId: 'bp6', px: -2, py: -1, pz: 2, initRot: 1, alignedMod: 0, label: '⚙️ 旋转金阁绝壁桥', arms: [[0, -1], [0, 0], [0, 1]], isWindmill: true }],
              hazardGaps: aligned ? [] : [{ id: 'gap_r6', bpId: 'bp6', x: -2, y: -1, z: 2, near: '-2,0,2', actionLabel: '旋转金阁绝壁桥' }],
            };
          },
        }, bag);
        return bag;
      },
    },

    // ---------- TOWER III · 卡尔加里极光塔 ----------
    {
      id: 'calgary',
      idx: 2,
      city: '加拿大 · 卡尔加里',
      shortName: '卡尔加里极光塔',
      subtitle: '冰川琴桥 · 摇滚五音 · 极光苍穹',
      theme: 'calgary',
      postcard: '/assets/travel/banff.webp',
      visited: '2026.11',
      caption: '2026.11 加拿大卡尔加里 & 班夫 · 给 3GPP 工程师摇滚乐队掌镜直播后，一路驶进落基雪峰',
      summitLabel: '极光星穹乐亭',
      palette: {
        skyTop: '#0b182e', skyMid: '#1a3c5c', skyBot: '#4c8e96',
        top: '#f3fbfc', left: '#bcd5e0', right: '#658fa8',
        accent: '#63e2c6', wood: '#f0c665', water: 'rgba(99, 226, 198, 0.22)',
        goldTop: '#fff6d1', goldLeft: '#8ee6cf', goldRight: '#469c92',
        neutralTop: '#e3f4fc', neutralLeft: '#97c2d9', neutralRight: '#5a87a3',
        detourTop: '#b9cad9', detourLeft: '#768ea6', detourRight: '#465d75',
        crumbleTop: '#e6c5bc', crumbleLeft: '#a6686c', crumbleRight: '#693a42',
      },
      start: [0, 5, 0],
      goal: [4, -3, 3],
      fixedTiles: [
        [0, 5, 0], [1, 5, 0],
        [2, 5, 0],
        [5, 5, 0],
        [6, 5, 0],
        [6, 2, 1],
        [3, 2, 1],
        [2, 2, 1],
        [2, -1, 2],
        [4, -1, 2],
        [5, -1, 2],
        [6, -1, 2],
        [6, -3, 3], [5, -3, 3], [4, -3, 3],
      ],
      pillars: [
        [0, 5, -1], [2, 5, -1], [6, 5, -1],
        [6, 2, 0], [2, 2, 0],
        [2, -1, 1], [6, -1, 1],
        [6, -3, 2], [4, -3, 2],
      ],
      trees: [[0, 4, 0], [7, 2, 1], [3, -3, 3]],
      chances: [
        { id: 'ch1', tile: [5, 5, 0] },
        { id: 'ch2', tile: [5, -1, 2] },
      ],
      barricades: [
        { id: 'bar1', tile: [3, 2, 1], label: '周一加急路障' },
        { id: 'bar2', tile: [4, -1, 2], label: '周一加急路障' },
      ],
      blueprints: [
        { id: 'bp1', num: 1, difficulty: 'easy', stele: [2, 5, 0], shortTitle: '冰川琴桥', canvasHint: '🎹 蓝图1/6 · 冰川琴键桥', winPromise: '奏响 C-D 彩虹琴键，直通冰湖舞台', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[3, 5, 0], [4, 5, 0]] },
        { id: 'bp2', num: 2, difficulty: 'easy', stele: [6, 5, 0], shortTitle: '摇滚五音阶', canvasHint: '🎸 蓝图2/6 · 五音琴阶', winPromise: 'E-G 五声音阶直登东侧极光看台', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[6, 4, 0], [6, 3, 1]] },
        { id: 'bp3', num: 3, difficulty: 'medium', stele: [6, 2, 1], shortTitle: '班夫雪阶', canvasHint: '❄️ 蓝图3/6 · 班夫雪阶', winPromise: '铺开冰晶石阶，直抵加急路障前', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[5, 2, 1], [4, 2, 1]] },
        { id: 'bp4', num: 4, difficulty: 'medium', stele: [2, 2, 1], shortTitle: '落基极光拱', canvasHint: '🌌 蓝图4/6 · 极光拱桥', winPromise: 'A-B 极光彩虹阶直跨冰渊', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[2, 1, 1], [2, 0, 2]] },
        { id: 'bp5', num: 5, difficulty: 'medium', stele: [2, -1, 2], shortTitle: '弓河谷回廊', canvasHint: '🏔️ 蓝图5/6 · 弓河谷回廊', winPromise: '凝结鎏金回廊，捷径口仍有加急路障', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[3, -1, 2]] },
        { id: 'bp6', num: 6, difficulty: 'hard', stele: [6, -1, 2], shortTitle: '星穹终章桥', canvasHint: '🔥 高难6/6 · 星穹终章桥', winPromise: '全音阶极光虹桥直登塔顶，回 +1 ❤️ + 蓝猫护盾！', missCost: '答错将扣 1 心并绕行长路', ghostTiles: [[6, -2, 2], [6, -3, 3]] },
      ],
      buildTopology(st) {
        const bag = emptyBag();
        emitBridge(st, 'bp1', {
          gold: { tiles: [
            { x: 3, y: 5, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'piano', noteIdx: 0 },
            { x: 4, y: 5, z: 0, kind: 'bp-gold', bpId: 'bp1', style: 'piano', noteIdx: 1 },
          ] },
          neutral: { tiles: [[2, 6], [3, 6], [4, 6], [5, 6]].map(([x, y]) => ({ x, y, z: 0, kind: 'bp-neutral', bpId: 'bp1' })) },
          detour: (s) => {
            const raised = !!s.cranks.c1;
            return {
              tiles: [
                { x: 2, y: 6, z: 0, kind: 'detour', bpId: 'bp1' },
                { x: 2, y: 7, z: 0, kind: 'detour', bpId: 'bp1' },
                { x: 3, y: 7, z: 0, kind: 'crumble', bpId: 'bp1', phaseOffset: 0.14 },
                { x: 4, y: 7, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } },
                { x: 5, y: 7, z: raised ? 0 : -1, kind: raised ? 'detour' : 'crank-low', bpId: 'bp1', walkable: raised, meta: { crankId: 'c1' } },
                { x: 5, y: 6, z: 0, kind: 'crumble', bpId: 'bp1', phaseOffset: 0.62 },
              ],
              cranks: [{ id: 'c1', bpId: 'bp1', label: raised ? '✓ 除霜冰桥已升起' : '🔧 摇起除霜冰桥', done: raised, tiles: [[4, 7], [5, 7]] }],
              hazardGaps: raised ? [] : [{ id: 'gap_c1', bpId: 'bp1', x: 4, y: 7, z: 0, near: '3,7,0', actionLabel: '摇起除霜冰桥' }],
            };
          },
        }, bag);
        emitBridge(st, 'bp2', {
          gold: {
            tiles: [
              { x: 6, y: 4, z: 0, kind: 'bp-gold', bpId: 'bp2', style: 'piano', noteIdx: 2 },
              { x: 6, y: 3, z: 1, kind: 'bp-gold', bpId: 'bp2', style: 'piano', noteIdx: 3 },
            ],
            edges: [['6,4,0', '6,3,1'], ['6,3,1', '6,2,1']],
          },
          neutral: {
            tiles: [
              { x: 7, y: 5, z: 0, kind: 'bp-neutral', bpId: 'bp2' },
              { x: 7, y: 4, z: 0, kind: 'bp-neutral', bpId: 'bp2' },
              { x: 7, y: 3, z: 1, kind: 'bp-neutral', bpId: 'bp2' },
              { x: 7, y: 2, z: 1, kind: 'bp-neutral', bpId: 'bp2' },
            ],
            edges: [['7,4,0', '7,3,1']],
          },
          detour: (s) => {
            const aligned = ((s.rot.r2 ?? 0) % 2) === 1;
            return {
              tiles: [
                { x: 7, y: 5, z: 0, kind: 'detour', bpId: 'bp2' },
                { x: 8, y: 5, z: 0, kind: 'detour', bpId: 'bp2' },
                { x: 8, y: 4, z: 0, kind: 'crumble', bpId: 'bp2', phaseOffset: 0.2 },
                { x: 8, y: 2, z: 1, kind: 'crumble', bpId: 'bp2', phaseOffset: 0.65 },
                { x: 7, y: 2, z: 1, kind: 'detour', bpId: 'bp2' },
              ],
              edges: aligned ? [['8,2,0', '8,2,1']] : [],
              rotators: [{ id: 'r2', bpId: 'bp2', px: 8, py: 3, pz: 0, initRot: 0, alignedMod: 1, label: '⚙️ 旋转冰晶黄铜桥', arms: [[-1, 0], [0, 0], [1, 0]], isCrystal: true }],
              hazardGaps: aligned ? [] : [{ id: 'gap_r2', bpId: 'bp2', x: 8, y: 3, z: 0, near: '8,4,0', actionLabel: '旋转冰晶黄铜桥' }],
            };
          },
        }, bag);
        emitBridge(st, 'bp3', {
          gold: { tiles: [
            { x: 5, y: 2, z: 1, kind: 'bp-gold', bpId: 'bp3', style: 'piano', noteIdx: 4 },
            { x: 4, y: 2, z: 1, kind: 'bp-gold', bpId: 'bp3', style: 'piano', noteIdx: 5 },
          ] },
          neutral: { tiles: [[6, 1], [5, 1], [4, 1], [3, 1], [3, 2]].map(([x, y]) => ({ x, y, z: 1, kind: 'bp-neutral', bpId: 'bp3' })) },
          detour: { tiles: [
            { x: 6, y: 1, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 6, y: 0, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 5, y: 0, z: 1, kind: 'crumble', bpId: 'bp3', phaseOffset: 0.3 },
            { x: 4, y: 0, z: 1, kind: 'detour', bpId: 'bp3' },
            { x: 3, y: 0, z: 1, kind: 'crumble', bpId: 'bp3', phaseOffset: 0.78 },
            { x: 3, y: 1, z: 1, kind: 'detour', bpId: 'bp3' },
          ] },
        }, bag);
        emitBridge(st, 'bp4', {
          gold: {
            tiles: [
              { x: 2, y: 1, z: 1, kind: 'bp-gold', bpId: 'bp4', style: 'piano', noteIdx: 0 },
              { x: 2, y: 0, z: 2, kind: 'bp-gold', bpId: 'bp4', style: 'piano', noteIdx: 2 },
            ],
            edges: [['2,1,1', '2,0,2'], ['2,0,2', '2,-1,2']],
          },
          neutral: {
            tiles: [
              { x: 1, y: 2, z: 1, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 1, y: 1, z: 1, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 1, y: 0, z: 2, kind: 'bp-neutral', bpId: 'bp4' },
              { x: 1, y: -1, z: 2, kind: 'bp-neutral', bpId: 'bp4' },
            ],
            edges: [['1,1,1', '1,0,2']],
          },
          detour: (s) => ({
            tiles: [
              { x: 1, y: 2, z: 1, kind: 'detour', bpId: 'bp4' },
              { x: 0, y: 2, z: 1, kind: 'detour', bpId: 'bp4' },
              { x: 0, y: 1, z: 1, kind: 'crumble', bpId: 'bp4', phaseOffset: 0.22 },
              { x: 0, y: -1, z: 2, kind: 'crumble', bpId: 'bp4', phaseOffset: 0.66 },
              { x: 1, y: -1, z: 2, kind: 'detour', bpId: 'bp4' },
            ],
            lifts: [{ id: 'l4', bpId: 'bp4', x: 0, y: 0, zLow: 1, zHigh: 2, labelUp: '⬆️ 摇升五音冰柱', labelDown: '⬇️ 召回五音冰柱' }],
            edges: [['0,1,1', `0,0,${s.lifts.l4 ? 2 : 1}`], [`0,0,${s.lifts.l4 ? 2 : 1}`, '0,-1,2']],
            hazardGaps: (s.lifts.l4 && s.pos.z < 2) ? [{ id: 'gap_l4', bpId: 'bp4', x: 0, y: 0, z: 1, near: '0,1,1', actionLabel: '召回五音冰柱' }] : [],
          }),
        }, bag);
        emitBridge(st, 'bp5', {
          gold: { tiles: [{ x: 3, y: -1, z: 2, kind: 'bp-gold', bpId: 'bp5', style: 'piano', noteIdx: 4 }] },
          neutral: { tiles: [[2, 0], [3, 0], [4, 0], [5, 0], [5, -1]].map(([x, y]) => ({ x, y, z: 2, kind: 'bp-neutral', bpId: 'bp5' })) },
          detour: { tiles: [
            { x: 2, y: -2, z: 2, kind: 'detour', bpId: 'bp5' },
            { x: 3, y: -2, z: 2, kind: 'crumble', bpId: 'bp5', phaseOffset: 0.18 },
            { x: 4, y: -2, z: 2, kind: 'detour', bpId: 'bp5' },
            { x: 5, y: -2, z: 2, kind: 'crumble', bpId: 'bp5', phaseOffset: 0.61 },
          ] },
        }, bag);
        emitBridge(st, 'bp6', {
          gold: {
            tiles: [
              { x: 6, y: -2, z: 2, kind: 'bp-gold', bpId: 'bp6', style: 'piano', noteIdx: 0 },
              { x: 6, y: -3, z: 3, kind: 'bp-gold', bpId: 'bp6', style: 'piano', noteIdx: 4 },
            ],
            edges: [['6,-2,2', '6,-3,3']],
          },
          neutral: {
            tiles: [
              { x: 7, y: -1, z: 2, kind: 'bp-neutral', bpId: 'bp6' },
              { x: 7, y: -2, z: 2, kind: 'bp-neutral', bpId: 'bp6' },
              { x: 7, y: -3, z: 3, kind: 'bp-neutral', bpId: 'bp6' },
              { x: 6, y: -3, z: 3, kind: 'bp-neutral', bpId: 'bp6' },
            ],
            edges: [['7,-2,2', '7,-3,3']],
          },
          detour: (s) => {
            const aligned = ((s.rot.r6 ?? 0) % 2) === 0;
            return {
              tiles: [
                { x: 7, y: -1, z: 2, kind: 'detour', bpId: 'bp6' },
                { x: 8, y: -1, z: 2, kind: 'crumble', bpId: 'bp6', phaseOffset: 0.16 },
                { x: 8, y: -3, z: 3, kind: 'crumble', bpId: 'bp6', phaseOffset: 0.7 },
                { x: 7, y: -3, z: 3, kind: 'detour', bpId: 'bp6' },
              ],
              edges: aligned ? [['8,-3,2', '8,-3,3']] : [],
              rotators: [{ id: 'r6', bpId: 'bp6', px: 8, py: -2, pz: 2, initRot: 1, alignedMod: 0, label: '⚙️ 旋转绝壁极光桥', arms: [[0, -1], [0, 0], [0, 1]], isCrystal: true }],
              hazardGaps: aligned ? [] : [{ id: 'gap_r6', bpId: 'bp6', x: 8, y: -2, z: 2, near: '8,-1,2', actionLabel: '旋转绝壁极光桥' }],
            };
          },
        }, bag);
        return bag;
      },
    },
  ];

  if (!host) {
    if (typeof globalThis !== 'undefined') globalThis.__MV_TOWERS__ = TOWERS;
    return;
  }


  // Preload real city postcards so Victory Torn-Paper Card renders crisp photos instantly!
  const POSTCARD_IMGS = {};
  TOWERS.forEach(t => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.src = t.postcard;
    POSTCARD_IMGS[t.id] = im;
  });

  // =========================================================================
  // AMBIENT CELESTA / PENTATONIC HARP & CLIFF HAZARD AUDIO SYNTH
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
        d.delayTime.value = 0.28; fb.gain.value = 0.34; wet.gain.value = 0.3;
        d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(c.destination);
        actx = c; echo = d;
      }
      if (actx.state === 'suspended') actx.resume();
      return { c: actx, e: echo };
    } catch { actx = null; echo = null; return null; }
  }
  function tone(freq, vol = 0.06, dur = 1.2, delay = 0, type = 'sine') {
    const a = getAudio(); if (!a) return;
    try {
      const t = a.c.currentTime + delay;
      const o = a.c.createOscillator(), g = a.c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      o.connect(g); g.connect(a.c.destination); if (a.e) g.connect(a.e);
      o.start(t); o.stop(t + dur + 0.05);
    } catch {}
  }
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99];
  const PIANO_COLORS = [
    { top: '#ffe4ea', left: '#f29eb3', right: '#be647c' },
    { top: '#ffeed9', left: '#f4b572', right: '#bd7c3b' },
    { top: '#fff8d4', left: '#ebd265', right: '#b3982e' },
    { top: '#dffbf2', left: '#6fd8bc', right: '#3a9b82' },
    { top: '#dff2ff', left: '#75bff5', right: '#3d82b8' },
    { top: '#eee6ff', left: '#a890f0', right: '#6b55b5' },
  ];
  function sfxStep(i, noteIdx) {
    const f = noteIdx != null ? SCALE[noteIdx % SCALE.length] * 1.5 : SCALE[(i % 6) + 2];
    tone(f, 0.04, 0.55, 0, 'sine');
  }
  function sfxCrack() {
    tone(145, 0.075, 0.16, 0, 'sawtooth');
    tone(110, 0.06, 0.22, 0.05, 'triangle');
  }
  function sfxDamage() {
    tone(190, 0.11, 0.22, 0, 'sawtooth');
    tone(132, 0.10, 0.34, 0.07, 'sawtooth');
    tone(92, 0.09, 0.46, 0.16, 'triangle');
  }
  function sfxShieldSave() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.065, 0.7, i * 0.05, 'sine'));
  }
  function sfxCliffFall() {
    tone(260, 0.11, 0.25, 0, 'sawtooth');
    tone(195, 0.10, 0.35, 0.14, 'sawtooth');
    tone(140, 0.10, 0.55, 0.30, 'triangle');
    tone(88, 0.12, 0.95, 0.48, 'sawtooth');
  }
  function sfxGoldBuild() {
    [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => tone(f, 0.068, 1.55, i * 0.07, 'sine'));
  }
  function sfxNeutralBuild() {
    [329.63, 392, 493.88].forEach((f, i) => tone(f, 0.055, 0.85, i * 0.07, 'sine'));
  }
  function sfxGear() {
    tone(164.81, 0.075, 0.28, 0, 'triangle');
    tone(246.94, 0.055, 0.36, 0.07, 'sine');
  }
  function sfxSummit() {
    [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((f, i) => tone(f, 0.075, 2.2, i * 0.085, 'sine'));
  }

  // =========================================================================
  // PERSISTENCE & SHARED LJQuizCore SESSION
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

  // Fallback question bank only if window.LJQuizCore isn't loaded
  const FALLBACK_QS = [
    { id: 901, q: '阿蓝的本科是在哪座城市读的？', options: ['广州', '成都', '伦敦', '我不知道 / 谁在乎'], answer: 1, idkIndex: 3, difficulty: 'easy', fact: '本科是在成都读的', roast: '电子科大四年，成都胃就是这么练出来的。' },
    { id: 902, q: '阿蓝家那只出镜率极高的猫是什么品种、大概多重？', options: ['8.7kg 胖蓝猫', '3kg 橘猫', '5kg 无毛猫', '我不知道 / 谁在乎'], answer: 0, idkIndex: 3, difficulty: 'medium', fact: '养了一只 8.7kg 的胖蓝猫', roast: '8.7kg 实心蓝猫，抱起来堪比举哑铃！' },
    { id: 903, q: '阿蓝深耕哪个通信技术领域的国际标准化超过 10 年？', options: ['5G/6G 3GPP 标准', '海底光缆施工', '卫星发射点火', '我不知道 / 谁在乎'], answer: 0, idkIndex: 3, difficulty: 'medium', fact: '深耕 5G/6G 国际通信标准十年', roast: '53 次国际标准会、150+ 专利可不是白飞的。' },
    { id: 904, q: '阿蓝大学迎新晚会上做过什么高能黑历史？', options: ['合唱', '客串主持', '跳荧光舞', '我不知道 / 谁在乎'], answer: 2, idkIndex: 3, difficulty: 'hard', fact: '大学迎新晚会跳过荧光舞', roast: '黑灯瞎火穿荧光服跳舞，黑历史 +1！' },
  ];

  let quizSession = null;
  function resetQuizSession() {
    if (window.LJQuizCore && typeof window.LJQuizCore.createSession === 'function') {
      quizSession = window.LJQuizCore.createSession({
        gameId: 'monument',
        gameName: '🏛️ 光影建筑师 · 记忆之塔',
      });
    } else {
      let idx = 0, right = 0, wrong = 0, idk = 0, total = 0;
      quizSession = {
        next() { const q = FALLBACK_QS[idx % FALLBACK_QS.length]; idx++; return q; },
        record(q, chosen, res) {
          total++;
          const isIdk = chosen === q.idkIndex;
          const isRight = !isIdk && chosen === q.answer;
          if (isIdk) idk++; else if (isRight) right++; else wrong++;
          return { q, chosenIndex: chosen, isRight, isWrong: !isIdk && !isRight, isIdk, roulette: res || null };
        },
        getStats() {
          const acc = total ? Math.round((right / total) * 100) : 0;
          return { total, right, wrong, idk, accuracy: acc, allIdk: total > 0 && idk === total, maxStreak: right };
        },
        reset() { idx = 0; right = 0; wrong = 0; idk = 0; total = 0; },
      };
    }
  }

  // =========================================================================
  // BUILD DECLUTTERED MOBILE-FIRST DOM SHELL
  // =========================================================================
  host.innerHTML = `
    <div class="mv-root">
      <div class="mv-topbar">
        <div id="mv-chapters" class="mv-chapters"></div>
        <div class="mv-tools">
          <button type="button" id="mv-sfx-btn" class="mv-icon-btn is-on" title="音效开关">🔔</button>
          <button type="button" id="mv-hint-btn" class="mv-icon-btn" title="路线提示">💡 提示</button>
          <button type="button" id="mv-reset-btn" class="mv-icon-btn" title="重新攀登">↺ 重攀</button>
        </div>
      </div>

      <div class="mv-stage-card">
        <div class="mv-stage-wrap" id="mv-stage-wrap">
          <canvas id="mv-canvas" class="mv-canvas"></canvas>
          <div class="mv-hud-bar">
            <div class="mv-hud-left">
              <span id="mv-hp-pill" class="mv-hud-pill mv-hp-pill" aria-label="生命值"></span>
              <span id="mv-shield-pill" class="mv-hud-pill mv-shield-pill" hidden>🐱 护身光环</span>
            </div>
            <div class="mv-hud-right">
              <span id="mv-bp-pill" class="mv-hud-pill">📐 蓝图 0/6</span>
              <span id="mv-step-pill" class="mv-hud-pill">👣 0步</span>
            </div>
          </div>
          <div id="mv-toast" class="mv-toast" hidden></div>
          <div id="mv-modal" class="mv-modal" hidden></div>
        </div>
        <div class="mv-dock">
          <div class="mv-dock-row">
            <div id="mv-guide-line" class="mv-guide-line">6 座蓝图石碑答题造桥 · 答错将扣 1 心并绕行长路 · 路障需答题、重锤或羽翼通过</div>
            <div id="mv-bp-strip" class="mv-bp-strip"></div>
          </div>
          <div id="mv-item-bar" class="mv-item-bar" aria-label="大富翁道具栏"></div>
          <div id="mv-mech-btns" class="mv-mech-btns"></div>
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
  let W = 900, H = 520, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null, lastTs = 0, time = 0;
  let hintGlow = false;
  let toastTimer = null;

  const CLOUDS = Array.from({ length: 7 }, (_, i) => ({
    x: (i * 0.16) % 1, y: 0.13 + (i % 4) * 0.14,
    w: 68 + (i % 3) * 44, sp: 0.0055 + (i % 3) * 0.0028,
  }));
  const STARS = Array.from({ length: 44 }, (_, i) => ({
    x: ((i * 37 + 11) % 100) / 100, y: ((i * 23 + 7) % 52) / 100,
    r: 0.85 + (i % 3) * 0.6, ph: i * 0.73,
  }));
  const MAPLE_LEAVES = Array.from({ length: 14 }, (_, i) => ({
    x: ((i * 29 + 7) % 100) / 100, y: ((i * 41 + 13) % 100) / 100,
    sp: 0.03 + (i % 4) * 0.014, ph: i * 1.1, sz: 3.5 + (i % 3) * 1.4,
  }));

  function showToast(msg, mode = 'gold', ms = 4400) {
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.toggle('is-detour', mode === 'detour');
    toastEl.classList.toggle('is-calm', mode === 'calm');
    toastEl.hidden = false;
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, ms);
  }

  // =========================================================================
  // CRUMBLING HAZARD TIMING HELPERS
  // =========================================================================
  function getCrumblePulse(phaseOffset) {
    // 3.3s clear cycle: 0..0.64 calm amber-slate, 0.64..1.00 crimson wind-gust tremor!
    const cycle = ((time * 0.30 + (phaseOffset || 0)) % 1 + 1) % 1;
    const isDanger = cycle >= 0.64;
    const surgeAmt = isDanger ? Math.sin(((cycle - 0.64) / 0.36) * Math.PI) : 0;
    return { cycle, isDanger, surgeAmt };
  }

  // =========================================================================
  // GRAPH / WALKABLE TOPOLOGY ENGINE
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
      const chance = (t.chances || []).find(c => c.tile[0] === x && c.tile[1] === y && c.tile[2] === z);
      const bar = (t.barricades || []).find(b => b.tile[0] === x && b.tile[1] === y && b.tile[2] === z);
      const kind = isGoal ? 'goal' : bp ? 'stele' : chance ? 'chance' : bar ? (st.barriers && st.barriers[bar.id] ? 'stone' : 'barricade') : 'stone';
      add(x, y, z, kind, bp || chance || bar || null);
    });

    topo.tiles.forEach(tile => {
      if (tile.walkable === false) return;
      add(tile.x, tile.y, tile.z, tile.kind, {
        bpId: tile.bpId,
        style: tile.style,
        noteIdx: tile.noteIdx,
        phaseOffset: tile.phaseOffset,
        ...(tile.meta || {}),
      });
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
      const curNode = nodes.get(cur);
      // Uncleared barricade is a hard stop: path may end on it, but never expand past it.
      if (curNode && curNode.kind === 'barricade') continue;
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
      const curNode = nodes.get(c);
      if (curNode && curNode.kind === 'barricade') continue;
      for (const nb of (adj.get(c) || [])) {
        if (!vis.has(nb)) { vis.add(nb); q.push(nb); }
      }
    }
    return vis;
  }

  function getUnclearedBarricadeAt(t, st, x, y, z) {
    return (t.barricades || []).find(b => !(st.barriers && st.barriers[b.id]) && b.tile[0] === x && b.tile[1] === y && b.tile[2] === z) || null;
  }

  function isStandingOnBarricade(st, bar) {
    return !!(bar && st.pos.x === bar.tile[0] && st.pos.y === bar.tile[1] && st.pos.z === bar.tile[2]);
  }

  function approachTilesForBarricade(t, st, bar) {
    const mock = {
      ...st,
      pos: { x: t.start[0], y: t.start[1], z: t.start[2] },
    };
    const reach = reachableKeys(t, mock);
    const { map: nodes, topo } = getWalkableNodes(t, st);
    const adj = buildAdjacency(nodes, topo.edges);
    return (adj.get(keyOf(...bar.tile)) || [])
      .filter(k => reach.has(k))
      .map(k => nodes.get(k))
      .filter(Boolean);
  }

  function retreatInFrontOfBarricade(t, bar) {
    if (!isStandingOnBarricade(state, bar)) return;
    const sides = approachTilesForBarricade(t, state, bar);
    const dest = sides[0];
    if (!dest) return;
    state.pos = { x: dest.x, y: dest.y, z: dest.z };
    state.drawPos = { ...state.pos };
    state.pathQueue = [];
    state.stepTo = null;
    state.stepFrom = null;
    state.pendingBarricadeId = null;
  }

  function facingBarricade(t, st) {
    const here = keyOf(st.pos.x, st.pos.y, st.pos.z);
    const reach = reachableKeys(t, st);
    const { map: nodes, topo } = getWalkableNodes(t, st);
    const adj = buildAdjacency(nodes, topo.edges);
    return (t.barricades || []).find(b => {
      if (st.barriers && st.barriers[b.id]) return false;
      const barKey = keyOf(...b.tile);
      if (here === barKey || reach.has(barKey)) return true;
      return (adj.get(barKey) || []).some(k => k === here || reach.has(k));
    }) || null;
  }

  function planWalkStoppingAtBarricade(t, st, targetKey) {
    const path = findPath(t, st, targetKey);
    if (path && path.length) {
      const barIdx = path.findIndex(n => n.kind === 'barricade');
      if (barIdx >= 0) {
        return { path: path.slice(0, barIdx), barricade: path[barIdx].meta };
      }
      return { path, barricade: null };
    }
    const bars = (t.barricades || []).filter(b => !(st.barriers && st.barriers[b.id]));
    for (const bar of bars) {
      const barKey = keyOf(...bar.tile);
      const here = keyOf(st.pos.x, st.pos.y, st.pos.z);
      if (here === barKey) return { path: [], barricade: bar };
      const toBar = findPath(t, st, barKey);
      if (toBar && toBar.length) {
        return { path: toBar.slice(0, -1), barricade: bar };
      }
      const { map: nodes, topo } = getWalkableNodes(t, st);
      const adj = buildAdjacency(nodes, topo.edges);
      if ((adj.get(barKey) || []).includes(here)) {
        return { path: [], barricade: bar };
      }
    }
    return { path: null, barricade: null };
  }

  function startWalkPlan(plan, pendingBpId) {
    if (!plan) return false;
    if (plan.path && plan.path.length) {
      state.pathQueue = plan.path;
      state.pendingBpId = pendingBpId || null;
      state.pendingBarricadeId = plan.barricade ? plan.barricade.id : null;
      hintGlow = false;
      renderHudAndDock();
      return true;
    }
    if (plan.barricade) {
      const t = TOWERS[towerIdx];
      retreatInFrontOfBarricade(t, plan.barricade);
      openBarricadeModal(plan.barricade);
      return true;
    }
    return false;
  }

  // =========================================================================
  // AUTO-FIT ISOMETRIC CAMERA (Zero Clipping on 1440px & 390px)
  // =========================================================================
  function computeTowerBounds(t) {
    const pts = [
      ...t.fixedTiles,
      ...t.pillars,
      ...t.blueprints.flatMap(b => b.ghostTiles),
    ];
    ['gold', 'neutral', 'detour'].forEach(mode => {
      const mock = {
        bp: { bp1: mode, bp2: mode, bp3: mode, bp4: mode, bp5: mode, bp6: mode },
        reinforced: {},
        barriers: { bar1: true, bar2: true },
        cranks: { c1: true },
        rot: { r2: 1, r6: 0 },
        lifts: { l4: true },
        pos: { x: 0, y: 0, z: 0 },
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
    return { minU: minU - 1.25, maxU: maxU + 1.25, minV: minV - 1.65, maxV: maxV + 1.35 };
  }
  const TOWER_BOUNDS = TOWERS.map(computeTowerBounds);

  function isoMetrics() {
    const b = TOWER_BOUNDS[towerIdx];
    const spanU = Math.max(4, b.maxU - b.minU);
    const spanV = Math.max(4, b.maxV - b.minV);
    const padX = W * 0.045;
    const padTop = H * 0.135;
    const padBot = H * 0.065;
    const availW = Math.max(180, W - padX * 2);
    const availH = Math.max(140, H - padTop - padBot);
    const unit = Math.min(availW / spanU, availH / spanV);
    const midU = (b.minU + b.maxU) * 0.5;
    const midV = (b.minV + b.maxV) * 0.5;
    return {
      tw: unit,
      th: unit * 0.5,
      zh: unit,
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
  // LOAD TOWER & INITIALIZE SURVIVAL STATE
  // =========================================================================
  function loadTower(idx) {
    towerIdx = ((idx % TOWERS.length) + TOWERS.length) % TOWERS.length;
    const t = TOWERS[towerIdx];
    resetQuizSession();
    state = {
      hp: MAX_HP,
      maxHp: MAX_HP,
      catShield: 0,
      bp: { bp1: null, bp2: null, bp3: null, bp4: null, bp5: null, bp6: null },
      buildAnim: { bp1: 0, bp2: 0, bp3: 0, bp4: 0, bp5: 0, bp6: 0 },
      reinforced: {},
      barriers: { bar1: false, bar2: false },
      chanceUsed: { ch1: false, ch2: false },
      items: { wing: 0, shield: 0, hammer: 0, dice: 0 },
      luckLock: false,
      crackedTiles: {},
      crumbleStandT: 0,
      damageGrace: 0,
      edgeWarned: {},
      edgeShimmer: {},
      rot: { r2: 0, r6: 1 },
      rotVisual: { r2: 0, r6: Math.PI / 2 },
      lifts: { l4: false },
      liftVisual: { l4: 1 },
      cranks: { c1: false },
      crankVisual: { c1: -1 },
      pos: { x: t.start[0], y: t.start[1], z: t.start[2] },
      drawPos: { x: t.start[0], y: t.start[1], z: t.start[2] },
      catPos: { x: t.start[0] - 0.34, y: t.start[1] + 0.25, z: t.start[2] + 0.35 },
      stepFrom: null,
      stepTo: null,
      stepT: 0,
      pathQueue: [],
      pendingBpId: null,
      pendingBarricadeId: null,
      stepCount: 0,
      summitTriggered: false,
      defeat: null, // { t, duration, origin, reason, shards[], modalShown }
      beamAlpha: 0,
      catCelebrate: 0,
      catSweat: 0,
      shutterFlash: 0,
      shake: 0,
      damageFlash: 0,
      shockwaves: [],
      shatterRocks: [],
      particles: [],
      ripples: [],
      floatTexts: [],
    };
    hintGlow = false;
    modalEl.hidden = true;
    toastEl.hidden = true;
    renderChapters();
    renderHudAndDock();
  }

  function spawnParticles(x, y, z, color, count = 20, speed = 75) {
    const p = project(x, y, z);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const sp = speed * (0.45 + Math.random() * 0.85);
      state.particles.push({
        x: p.sx, y: p.sy - 6,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp * 0.65 - 32 - Math.random() * 44,
        r: 2 + Math.random() * 2.8,
        color,
        life: 0.7 + Math.random() * 0.5,
        maxLife: 1.2,
      });
    }
  }

  function spawnStoneShatter(x, y, z, count = 18) {
    const p = project(x, y, z);
    const cols = ['#d9b8ae', '#9c6e72', '#644854', '#f28b7d', '#3e2d3b'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 95;
      state.shatterRocks.push({
        x: p.sx + (Math.random() - 0.5) * p.tw * 0.9,
        y: p.sy + (Math.random() - 0.5) * p.th * 0.7,
        vx: Math.cos(ang) * sp,
        vy: -30 - Math.random() * 75,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 9,
        sz: 3.5 + Math.random() * 5.2,
        color: cols[i % cols.length],
        life: 0.85 + Math.random() * 0.5,
        maxLife: 1.35,
      });
    }
  }

  function spawnShockwave(x, y, z, color) {
    const p = project(x, y, z);
    state.shockwaves.push({ x: p.sx, y: p.sy, r: 8, maxR: Math.max(70, p.tw * 2.8), color, life: 1 });
  }

  function spawnFloatText(x, y, z, text, color) {
    const p = project(x, y, z);
    state.floatTexts.push({ x: p.sx, y: p.sy - 26, text, color, life: 1.25, maxLife: 1.25 });
  }

  function getActiveNextBlueprint(t, st) {
    return t.blueprints.find(b => !st.bp[b.id]) || null;
  }

  function getSolvedBpCount(t, st) {
    return t.blueprints.filter(b => !!st.bp[b.id]).length;
  }

  // =========================================================================
  // DAMAGE, BLUE CAT SHIELD & DRAMATIC 1.45s CLIFF-FALL DEFEAT CINEMATIC
  // =========================================================================
  function takeDamage(amount, source, toastMsg, fxCoord, allowShield = true) {
    if (state.defeat || state.summitTriggered) return false;
    const fx = fxCoord || [state.drawPos.x, state.drawPos.y, state.drawPos.z];

    // Blue Cat Shield absorbs the next HP loss (wrong quiz / chance penalty / cliff slip)!
    if (allowShield && state.catShield > 0) {
      state.catShield -= 1;
      state.catCelebrate = 1.4;
      state.damageGrace = 1.4;
      sfxShieldSave();
      spawnShockwave(fx[0], fx[1], fx[2], '#6be8ff');
      spawnParticles(fx[0], fx[1], fx[2], '#94f2ff', 24, 95);
      spawnFloatText(fx[0], fx[1], fx[2], '🐱 蓝猫护盾免伤！', '#9ef5ff');
      showToast('🐱 蓝猫护身光环发动！8.7kg 蓝猫一把叼住衣领救场，免伤化险为夷！', 'calm', 4200);
      renderHudAndDock();
      return false;
    }

    state.hp = Math.max(0, state.hp - amount);
    state.shake = 0.68;
    state.damageFlash = 1.0;
    state.catSweat = 1.9;
    state.damageGrace = 1.55;
    state.pathQueue = [];
    state.pendingBarricadeId = null;
    state.stepTo = null;
    state.stepFrom = null;
    state.drawPos = { ...state.pos };

    sfxDamage();
    spawnShockwave(fx[0], fx[1], fx[2], '#ff4d5e');
    spawnStoneShatter(fx[0], fx[1], fx[2], 22);
    spawnFloatText(fx[0], fx[1], fx[2], `-${amount} ❤️`, '#ff6b78');
    if (toastMsg) showToast(toastMsg, 'detour', 4600);
    renderHudAndDock();

    if (state.hp <= 0) {
      triggerCliffFallDefeat(source);
      return true;
    }
    return false;
  }

  function triggerCliffFallDefeat(reason) {
    if (state.defeat) return;
    modalEl.hidden = true;
    state.pathQueue = [];
    state.stepTo = null;
    state.stepFrom = null;
    state.shake = 0.92;
    state.damageFlash = 1.0;
    sfxCliffFall();

    const p = project(state.pos.x, state.pos.y, state.pos.z);
    // Shatter stone chunks directly beneath Alan's feet
    const shards = Array.from({ length: 10 }, (_, i) => ({
      x: p.sx + (Math.random() - 0.5) * p.tw * 1.1,
      y: p.sy + (Math.random() - 0.5) * p.th * 0.6,
      vx: (Math.random() - 0.5) * 90,
      vy: -25 - Math.random() * 55,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 7,
      w: 8 + Math.random() * 11,
      h: 6 + Math.random() * 8,
      color: i % 2 === 0 ? '#d8c0b4' : '#7b6476',
    }));

    state.defeat = {
      t: 0,
      duration: 1.45,
      origin: { ...state.pos },
      reason: reason || 'cliff',
      shards,
      modalShown: false,
    };
    showToast('💔 脚下青石彻底崩裂！阿蓝与相机失足坠入记忆云海…', 'detour', 2600);
    renderHudAndDock();
  }

  function buildSnapshotCanvas(mode, t) {
    const c = document.createElement('canvas');
    c.width = 840;
    c.height = 420;
    const g = c.getContext('2d');

    if (mode === 'victory') {
      const im = POSTCARD_IMGS[t.id];
      const bg = g.createLinearGradient(0, 0, 840, 420);
      bg.addColorStop(0, '#fdf6ec'); bg.addColorStop(1, '#eee4f2');
      g.fillStyle = bg; g.fillRect(0, 0, 840, 420);
      if (im && im.complete && im.naturalWidth > 0) {
        const ir = im.naturalWidth / im.naturalHeight;
        const tw = 808, th = 336, tr = tw / th;
        let sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight;
        if (ir > tr) { sw = sh * tr; sx = (im.naturalWidth - sw) / 2; }
        else { sh = sw / tr; sy = (im.naturalHeight - sh) / 2; }
        g.drawImage(im, sx, sy, sw, sh, 16, 14, tw, th);
      } else {
        g.drawImage(canvas, 0, 0, canvas.width, canvas.height, 16, 14, 808, 336);
      }
      g.strokeStyle = '#d8c5ae'; g.lineWidth = 3; g.strokeRect(16, 14, 808, 336);
      g.fillStyle = '#251d36';
      g.font = '800 22px "Songti SC", Georgia, serif';
      g.fillText(`${t.city} · ${t.shortName}登顶明信片`, 22, 384);
      g.fillStyle = '#6f6185';
      g.font = '600 16px -apple-system, "PingFang SC", sans-serif';
      g.textAlign = 'right';
      g.fillText(`${t.visited} · 实拍显影`, 818, 384);
      g.textAlign = 'left';
      return c;
    }

    // Defeat dramatic cliff snapshot from live canvas + sunset vignette caption
    g.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, 840, 420);
    const vg = g.createLinearGradient(0, 260, 0, 420);
    vg.addColorStop(0, 'rgba(34, 12, 24, 0)');
    vg.addColorStop(1, 'rgba(28, 10, 20, 0.88)');
    g.fillStyle = vg; g.fillRect(0, 260, 840, 160);
    g.fillStyle = '#ffd5c8';
    g.font = '900 24px -apple-system, "PingFang SC", sans-serif';
    g.fillText(`💔 ${t.shortName} · 失足坠落记忆悬崖`, 26, 378);
    g.fillStyle = 'rgba(255, 240, 232, 0.82)';
    g.font = '600 16px -apple-system, "PingFang SC", sans-serif';
    g.fillText('相机掉进了云海，8.7kg 蓝猫正顺着背带俯冲救援…', 26, 404);
    return c;
  }

  function showTornResult(isVictory) {
    const t = TOWERS[towerIdx];
    const goldCount = t.blueprints.filter(b => state.bp[b.id] === 'gold').length;
    const solvedCount = getSolvedBpCount(t, state);
    const nextIdx = (towerIdx + 1) % TOWERS.length;
    const nextTower = TOWERS[nextIdx];
    const snap = buildSnapshotCanvas(isVictory ? 'victory' : 'defeat', t);

    if (window.LJQuizCore && typeof window.LJQuizCore.showResultModal === 'function') {
      const opts = isVictory ? {
        gameId: 'monument',
        gameName: '🏛️ 光影建筑师 · 记忆之塔',
        session: quizSession,
        stampKey: 'monument',
        recordBucket: 'monument',
        recordBucketLabel: '光影记忆塔',
        recordTag: `${t.shortName}·登顶`,
        score: goldCount * 100 + state.hp * 40 - state.stepCount,
        outcomeLine: `成功登顶「${t.shortName}」解锁实拍明信片！剩余 ${state.hp}/${MAX_HP} 颗心 · 共走 ${state.stepCount} 步 · ${goldCount}/6 鎏金直通。`,
        extraMetrics: [
          { label: '剩余生命', value: `${'❤️'.repeat(state.hp)}${'🖤'.repeat(MAX_HP - state.hp)}` },
          { label: '鎏金直通', value: `${goldCount} / 6 座` },
          { label: '攀登步数', value: `${state.stepCount} 步` },
        ],
        customSnapshotCanvas: snap,
        onReplay: () => loadTower(towerIdx),
        extraAction: {
          label: `🏛️ 挑战${nextTower.shortName} →`,
          onClick: () => loadTower(nextIdx),
        },
      } : {
        gameId: 'monument',
        gameName: '🏛️ 光影建筑师 · 记忆之塔',
        session: quizSession,
        stampKey: 'monument',
        recordBucket: 'monument',
        recordBucketLabel: '光影记忆塔',
        recordTag: `${t.shortName}·坠崖`,
        score: solvedCount * 20,
        outcomeLine: '失足跌落记忆悬崖！虽然相机摔进了云海，但你记住了几条阿蓝的冷知识。',
        extraMetrics: [
          { label: '坠崖章节', value: t.shortName },
          { label: '解锁蓝图', value: `${solvedCount} / 6` },
          { label: '攀登步数', value: `${state.stepCount} 步` },
        ],
        customSnapshotCanvas: snap,
        onReplay: () => loadTower(towerIdx),
        extraAction: {
          label: `🏛️ 换爬${nextTower.shortName}`,
          onClick: () => loadTower(nextIdx),
        },
      };

      const resModal = window.LJQuizCore.showResultModal(opts);
      const replayBtn = resModal && resModal.el && resModal.el.querySelector('[data-replay]');
      if (replayBtn) {
        replayBtn.textContent = isVictory ? '🔄 再爬一座塔' : '🔄 重新攀登';
      }
    } else {
      // Minimal fallback if LJQuizCore is missing
      modalEl.innerHTML = `
        <div class="mv-modal-head">
          <span class="mv-m-kicker">${isVictory ? '✦ 登顶成功' : '💔 失足坠崖'}</span>
          <button type="button" class="mv-m-close" id="mv-m-close">✕</button>
        </div>
        <h3>${isVictory ? `🏛️ ${t.shortName}登顶！` : '失足跌落记忆悬崖！'}</h3>
        <p class="mv-q-text">${isVictory ? `剩余 ${state.hp}/${MAX_HP} 颗心 · 共 ${state.stepCount} 步` : '失足跌落记忆悬崖！虽然相机摔进了云海，但你记住了几条阿蓝的冷知识。'}</p>
        <div class="mv-mech-btns">
          <button type="button" id="mv-fb-replay" class="mv-mech-btn">${isVictory ? '🔄 再爬一座塔' : '🔄 重新攀登'}</button>
        </div>
      `;
      modalEl.hidden = false;
      document.getElementById('mv-m-close')?.addEventListener('click', () => { modalEl.hidden = true; });
      document.getElementById('mv-fb-replay')?.addEventListener('click', () => loadTower(towerIdx));
    }
  }

  // =========================================================================
  // MONOPOLY ITEMS, CHANCE TILES & MONDAY BARRICADES
  // =========================================================================
  function grantRandomItem() {
    const ids = Object.keys(ITEM_DEFS);
    const id = ids[Math.floor(Math.random() * ids.length)];
    state.items[id] = (state.items[id] || 0) + 1;
    const def = ITEM_DEFS[id];
    spawnFloatText(state.pos.x, state.pos.y, state.pos.z, `${def.icon} ${def.name}`, '#ffe08a');
    return def;
  }

  function consumeItem(id) {
    if (!state.items[id]) return false;
    state.items[id] -= 1;
    return true;
  }

  function nextLandmark(t, st) {
    const nextBp = getActiveNextBlueprint(t, st);
    if (nextBp) return { key: keyOf(...nextBp.stele), tile: nextBp.stele, kind: 'stele', bp: nextBp };
    return { key: keyOf(...t.goal), tile: t.goal, kind: 'goal' };
  }

  function toastMissingItem(id) {
    const def = ITEM_DEFS[id];
    showToast(`${def.icon} ${def.name}：${def.short}。答对蓝图题随机掉落！用法：${def.hint}`, 'calm', 3800);
  }

  function itemIsUseful(id, t, st) {
    const nextBp = getActiveNextBlueprint(t, st);
    const onStele = !!(nextBp && st.pos.x === nextBp.stele[0] && st.pos.y === nextBp.stele[1] && st.pos.z === nextBp.stele[2]);
    const bar = facingBarricade(t, st);
    const { topo } = getWalkableNodes(t, st);
    const onDetour = topo.tiles.some(tl => (tl.kind === 'crumble' || tl.kind === 'detour') && tl.x === st.pos.x && tl.y === st.pos.y && tl.z === st.pos.z);
    const nextChance = (t.chances || []).find(c => !st.chanceUsed[c.id]);
    const nearChance = !!(nextChance && st.pos.z === nextChance.tile[2]
      && Math.abs(st.pos.x - nextChance.tile[0]) + Math.abs(st.pos.y - nextChance.tile[1]) <= 2);
    if (id === 'hammer') return !!bar;
    if (id === 'wing') return !!bar || onDetour;
    if (id === 'shield') return st.catShield <= 0 && (onStele || !!bar || onDetour);
    if (id === 'dice') return !st.luckLock && (nearChance || onStele);
    return false;
  }

  function useWing() {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered || state.defeat) return;
    if (!consumeItem('wing')) { toastMissingItem('wing'); return; }
    const t = TOWERS[towerIdx];
    const mark = nextLandmark(t, state);
    state.pos = { x: mark.tile[0], y: mark.tile[1], z: mark.tile[2] };
    state.drawPos = { ...state.pos };
    state.catCelebrate = 1.4;
    sfxGoldBuild();
    spawnShockwave(state.pos.x, state.pos.y, state.pos.z, '#ffe9a0');
    spawnParticles(state.pos.x, state.pos.y, state.pos.z, '#fff3c4', 22, 90);
    showToast(mark.kind === 'goal' ? '🪽 飞跃羽翼展开！安全落到塔顶平台。' : `🪽 飞跃羽翼展开！越过障碍落到蓝图 ${mark.bp.num}/6。`, 'gold', 3200);
    if (mark.kind === 'stele' && mark.bp && !state.bp[mark.bp.id]) openBlueprintModal(mark.bp);
    else if (mark.kind === 'goal') triggerSummitVictory();
    renderHudAndDock();
  }

  function useShield() {
    if (state.summitTriggered || state.defeat) return;
    if (!consumeItem('shield')) { toastMissingItem('shield'); return; }
    state.catShield += 1;
    sfxShieldSave();
    spawnShockwave(state.pos.x, state.pos.y, state.pos.z, '#6be8ff');
    showToast('🛡️ 蓝猫护身符已发动！下一次答错、命运惩罚或强行跳崖都会被叼住衣领救下。', 'calm', 3600);
    renderHudAndDock();
  }

  function useHammer() {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered || state.defeat) return;
    if (!(state.items.hammer > 0)) { toastMissingItem('hammer'); return; }
    const t = TOWERS[towerIdx];
    const here = (t.barricades || []).find(b => !state.barriers[b.id] && b.tile[0] === state.pos.x && b.tile[1] === state.pos.y && b.tile[2] === state.pos.z);
    const nearby = here || facingBarricade(t, state) || (t.barricades || []).find(b => !state.barriers[b.id]);
    if (!nearby) {
      showToast('🔨 前方没有可砸碎的周一加急路障。', 'calm', 2400);
      return;
    }
    if (!consumeItem('hammer')) { toastMissingItem('hammer'); return; }
    state.barriers[nearby.id] = true;
    sfxGear();
    spawnStoneShatter(nearby.tile[0], nearby.tile[1], nearby.tile[2], 18);
    showToast('🔨 破障重锤砸碎周一加急路障！道路重新贯通。', 'gold', 3200);
    renderHudAndDock();
  }

  function useDice() {
    if (state.summitTriggered || state.defeat) return;
    if (!consumeItem('dice')) { toastMissingItem('dice'); return; }
    state.luckLock = true;
    tone(659.25, 0.06, 0.5);
    showToast('🎲 命运遥控骰已激活！下一命运格或「我不知道」轮盘锁定欧皇正面。', 'gold', 3400);
    renderHudAndDock();
  }

  function useItem(id) {
    if (id === 'wing') useWing();
    else if (id === 'shield') useShield();
    else if (id === 'hammer') useHammer();
    else if (id === 'dice') useDice();
  }

  function openBarricadeModal(bar) {
    if (!bar || state.barriers[bar.id] || state.summitTriggered || state.defeat) return;
    const t = TOWERS[towerIdx];
    const q = quizSession.next({ preferDifficulty: 'medium' });
    if (!q) return;
    const diffPillHtml = (window.LJQuizCore && window.LJQuizCore.renderDiffPill)
      ? window.LJQuizCore.renderDiffPill(q.difficulty)
      : `<span class="ljq-diff-pill">${escHtml(q.difficulty)}</span>`;
    const realIndices = [];
    for (let i = 0; i < q.options.length; i++) if (i !== q.idkIndex) realIndices.push(i);
    for (let i = realIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [realIndices[i], realIndices[j]] = [realIndices[j], realIndices[i]];
    }
    const letters = ['A', 'B', 'C'];
    modalEl.innerHTML = `
      <div class="mv-modal-head">
        <div class="mv-m-kicker-group">
          <span class="mv-m-kicker">🚧 周一加急路障</span>
          ${diffPillHtml}
        </div>
        <button type="button" class="mv-m-close" id="mv-m-close" aria-label="暂缓关闭">✕</button>
      </div>
      <h3>路障挡住去路，答题破障、重锤砸碎或羽翼飞过</h3>
      <p class="mv-q-text">${escHtml(q.q)}</p>
      <div class="mv-opts">
        ${realIndices.map((origIdx, i) => `
          <button type="button" class="mv-opt" data-orig="${origIdx}">
            <strong>${letters[i] || ''}.</strong> ${escHtml(q.options[origIdx])}
          </button>
        `).join('')}
        <button type="button" class="mv-opt ljq-idk-btn" data-orig="${q.idkIndex}">
          <span><strong>D.</strong> ${escHtml(q.options[q.idkIndex] || '我不知道 / 谁在乎')}</span>
          <span class="ljq-idk-tag">🎲 命运轮盘</span>
        </button>
      </div>
    `;
    modalEl.hidden = false;
    document.getElementById('mv-m-close')?.addEventListener('click', () => {
      modalEl.hidden = true;
      retreatInFrontOfBarricade(t, bar);
      showToast(BARRICADE_HOLD_TOAST, 'detour', 4200);
      renderHudAndDock();
    });
    let answered = false;
    modalEl.querySelectorAll('.mv-opt').forEach(btn => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const origIdx = Number(btn.dataset.orig);
        const finish = (ok) => {
          modalEl.hidden = true;
          if (ok) {
            state.barriers[bar.id] = true;
            sfxGoldBuild();
            showToast(`🚧 路障拆除！${q.roast || `原来他${q.fact}`}`, 'gold', 3600);
          } else {
            takeDamage(1, 'barricade-wrong', `🚧 破障失败 -1 ❤️！${q.roast || `其实他${q.fact}。`}`, bar.tile, true);
            retreatInFrontOfBarricade(t, bar);
          }
          renderHudAndDock();
        };
        if (origIdx === q.idkIndex) {
          modalEl.hidden = true;
          const locked = !!state.luckLock;
          if (locked) state.luckLock = false;
          if (window.LJQuizCore && typeof window.LJQuizCore.rollRoulette === 'function') {
            window.LJQuizCore.rollRoulette({
              forceKind: locked ? 'buff' : undefined,
              onComplete(res) {
                quizSession.record(q, q.idkIndex, res);
                finish(res.kind === 'buff' || res.kind === 'neutral');
              },
            });
          } else {
            quizSession.record(q, q.idkIndex, { kind: 'neutral' });
            finish(true);
          }
          return;
        }
        const rec = quizSession.record(q, origIdx);
        finish(!!(rec && rec.isRight));
      };
    });
  }

  function applyChanceEvent(t) {
    const lucky = [
      {
        title: '🐱 蓝猫开道',
        desc: '免费前移，直达下一蓝图石碑。',
        run() {
          const mark = nextLandmark(t, state);
          state.pos = { x: mark.tile[0], y: mark.tile[1], z: mark.tile[2] };
          state.drawPos = { ...state.pos };
          if (mark.kind === 'stele' && mark.bp && !state.bp[mark.bp.id]) openBlueprintModal(mark.bp);
        },
      },
      {
        title: '🎁 捡到随机道具卡',
        desc: '道具栏多了一张大富翁战术卡。',
        run() { grantRandomItem(); },
      },
      {
        title: '❤️ 烤红薯回血 +1',
        desc: '街头烤红薯暖心回血。',
        run() {
          if (state.hp < MAX_HP) state.hp += 1;
          spawnFloatText(state.pos.x, state.pos.y, state.pos.z, '+1 ❤️', '#6ef5b8');
        },
      },
    ];
    const spicy = [
      {
        title: '🚧 堵车绕 1 格',
        desc: '前方临时封路，只好退回 1 格。',
        run() {
          const tNow = TOWERS[towerIdx];
          const { map: nodes, topo } = getWalkableNodes(tNow, state);
          const adj = buildAdjacency(nodes, topo.edges);
          const here = keyOf(state.pos.x, state.pos.y, state.pos.z);
          const nbs = adj.get(here) || [];
          if (nbs.length) {
            const back = nodes.get(nbs[0]);
            state.pos = { x: back.x, y: back.y, z: back.z };
            state.drawPos = { ...state.pos };
          }
        },
      },
      {
        title: '💬 微信慢回',
        desc: '若无护盾，小震 1 下并可能掉血。',
        run() {
          state.shake = 0.7;
          takeDamage(1, 'chance-wechat', '💬 微信慢回小震一下！', [state.pos.x, state.pos.y, state.pos.z], true);
        },
      },
    ];
    const forceLucky = !!state.luckLock;
    if (forceLucky) state.luckLock = false;
    const pool = forceLucky || Math.random() < 0.58 ? lucky : spicy;
    return { event: pool[Math.floor(Math.random() * pool.length)], forceLucky };
  }

  function openChanceModal(chance) {
    if (!chance || state.chanceUsed[chance.id] || state.summitTriggered || state.defeat) return;
    state.chanceUsed[chance.id] = true;
    state.pathQueue = [];
    const t = TOWERS[towerIdx];
    const rolled = applyChanceEvent(t);
    modalEl.innerHTML = `
      <div class="mv-chance-card">
        <div class="mv-m-kicker">🎲 命运机会格 ${rolled.forceLucky ? '· 遥控骰锁定欧皇' : ''}</div>
        <h3>${escHtml(rolled.event.title)}</h3>
        <p class="mv-q-text">${escHtml(rolled.event.desc)}</p>
        <button type="button" class="mv-mech-btn" id="mv-chance-ok">收下这张机会卡</button>
      </div>
    `;
    modalEl.hidden = false;
    document.getElementById('mv-chance-ok')?.addEventListener('click', () => {
      modalEl.hidden = true;
      rolled.event.run();
      renderHudAndDock();
    });
  }

  function handleLandingExtras(t) {
    const bar = getUnclearedBarricadeAt(t, state, state.pos.x, state.pos.y, state.pos.z);
    if (bar) {
      state.pathQueue = [];
      retreatInFrontOfBarricade(t, bar);
      openBarricadeModal(bar);
      return true;
    }
    if (state.pendingBarricadeId && !state.pathQueue.length) {
      const pending = (t.barricades || []).find(b => b.id === state.pendingBarricadeId);
      state.pendingBarricadeId = null;
      if (pending && !state.barriers[pending.id]) {
        openBarricadeModal(pending);
        return true;
      }
    }
    const chance = (t.chances || []).find(c => c.tile[0] === state.pos.x && c.tile[1] === state.pos.y && c.tile[2] === state.pos.z);
    if (chance && !state.chanceUsed[chance.id]) {
      openChanceModal(chance);
      return true;
    }
    return false;
  }

  // =========================================================================
  // MECHANISM CONTROLS (Brass Cranks / Rotators / Lifts)
  // =========================================================================
  function triggerCrank(crankId) {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered || state.defeat) return;
    const t = TOWERS[towerIdx];
    const topo = t.buildTopology(state);
    const cr = topo.cranks.find(c => c.id === crankId);
    if (!cr || cr.done) return;
    state.cranks[crankId] = true;
    sfxGear();
    cr.tiles.forEach(([tx, ty]) => spawnParticles(tx, ty, 0, '#f0c482', 16, 65));
    showToast('🔧 黄铜绞盘已摇紧！危岩吊桥升平，沿绕行长路继续前进。', 'calm', 3400);
    hintGlow = false;
    renderHudAndDock();
  }

  function triggerRotate(rid) {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered || state.defeat) return;
    const t = TOWERS[towerIdx];
    const topo = t.buildTopology(state);
    const r = topo.rotators.find(x => x.id === rid);
    if (!r) return;
    const deg90 = (((state.rot[rid] ?? r.initRot) % 4) + 4) % 4;
    const onArm = r.arms.some(([dx, dy]) => {
      if (dx === 0 && dy === 0) return false;
      let rx = dx, ry = dy;
      for (let k = 0; k < deg90; k++) { const nx = -ry; ry = rx; rx = nx; }
      return state.pos.x === r.px + rx && state.pos.y === r.py + ry && state.pos.z === r.pz;
    });
    if (onArm) {
      showToast('⚠️ 先让阿蓝离开旋转桥臂，再转动黄铜旋钮！', 'detour', 2600);
      return;
    }
    state.rot[rid] = ((state.rot[rid] ?? r.initRot) + 1) % 4;
    const aligned = (state.rot[rid] % 2) === r.alignedMod;
    sfxGear();
    spawnParticles(r.px, r.py, r.pz, aligned ? '#ffe082' : '#9eb8d4', 18, 65);
    showToast(aligned ? '⚙️ 黄铜悬崖桥已对齐接通！沿绕行长路继续前进。' : '⚙️ 黄铜桥已转动 90°，再点一次对齐悬崖！', 'calm', 2800);
    hintGlow = false;
    renderHudAndDock();
  }

  function triggerLift(lid) {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered || state.defeat) return;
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
  // BLUEPRINT QUIZ MODAL (Unified 72-Q Bank + Option D Roulette!)
  // =========================================================================
  function openBlueprintModal(bp) {
    if (state.bp[bp.id] || state.summitTriggered || state.defeat) return;
    const t = TOWERS[towerIdx];
    const q = quizSession.next({ preferDifficulty: bp.difficulty });
    if (!q) return;

    const diffPillHtml = (window.LJQuizCore && window.LJQuizCore.renderDiffPill)
      ? window.LJQuizCore.renderDiffPill(q.difficulty)
      : `<span class="ljq-diff-pill">${escHtml(q.difficulty)}</span>`;

    // Shuffle real options (0..idkIndex-1) while keeping Option D ("我不知道 / 谁在乎") at bottom!
    const realIndices = [];
    for (let i = 0; i < q.options.length; i++) {
      if (i !== q.idkIndex) realIndices.push(i);
    }
    for (let i = realIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [realIndices[i], realIndices[j]] = [realIndices[j], realIndices[i]];
    }
    const letters = ['A', 'B', 'C'];
    const idkText = q.options[q.idkIndex] || '我不知道 / 谁在乎';

    modalEl.innerHTML = `
      <div class="mv-modal-head">
        <div class="mv-m-kicker-group">
          <span class="mv-m-kicker">📐 蓝图 ${bp.num}/6 · ${escHtml(bp.shortTitle)}</span>
          ${diffPillHtml}
        </div>
        <button type="button" class="mv-m-close" id="mv-m-close" aria-label="暂缓关闭">✕</button>
      </div>
      <h3>${q.difficulty === 'hard' ? '🔥 高难蓝图：答对直通 + 回血 + 蓝猫护盾' : `激活蓝图：${escHtml(bp.shortTitle)}`}</h3>
      <div class="mv-bp-stakes">
        <div class="mv-bp-box is-win"><strong>✅ 答对建造捷径</strong>${escHtml(bp.winPromise)}</div>
        <div class="mv-bp-box is-miss"><strong>💥 答错代价</strong>${escHtml(bp.missCost || MISS_COST_TEXT)}</div>
      </div>
      <p class="mv-q-text">${escHtml(q.q)}</p>
      <div class="mv-opts">
        ${realIndices.map((origIdx, i) => `
          <button type="button" class="mv-opt" data-orig="${origIdx}">
            <strong>${letters[i] || ''}.</strong> ${escHtml(q.options[origIdx])}
          </button>
        `).join('')}
        <button type="button" class="mv-opt ljq-idk-btn" data-orig="${q.idkIndex}">
          <span><strong>D.</strong> ${escHtml(idkText)}</span>
          <span class="ljq-idk-tag">🎲 命运轮盘</span>
        </button>
      </div>
    `;
    modalEl.hidden = false;
    document.getElementById('mv-m-close')?.addEventListener('click', () => { modalEl.hidden = true; });

    let answered = false;
    modalEl.querySelectorAll('.mv-opt').forEach(btn => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const origIdx = Number(btn.dataset.orig);

        // Option D -> Visible Random Roulette!
        if (origIdx === q.idkIndex) {
          modalEl.hidden = true;
          if (window.LJQuizCore && typeof window.LJQuizCore.rollRoulette === 'function') {
            const locked = !!state.luckLock;
            if (locked) state.luckLock = false;
            window.LJQuizCore.rollRoulette({
              forceKind: locked ? 'buff' : undefined,
              gameEffects: {
                buff: {
                  title: locked ? '命运遥控骰 · 欧皇锁定！' : '蓝猫借道 · 天降光桥！',
                  desc: '8.7kg 蓝猫用肚皮架起彩桥，无损直通捷径并回复 1 格精力！',
                },
                neutral: {
                  title: '云雾绕行 · 无伤过关',
                  desc: '不扣血，只需多走一段平稳的短石阶绕路。',
                },
                penalty: {
                  title: '山风吹垮石桥 · 掉血绕远路！',
                  desc: '狂风掀翻脚下青石，直接扣除 1 颗心并被迫踏上漫长危岩绕行道！',
                },
              },
              onComplete(res) {
                quizSession.record(q, q.idkIndex, res);
                resolveBlueprintRoulette(t, bp, q, res);
              },
            });
          } else {
            const res = { kind: 'neutral', title: '云雾绕行', desc: '无伤通过' };
            quizSession.record(q, q.idkIndex, res);
            resolveBlueprintRoulette(t, bp, q, res);
          }
          return;
        }

        // Real answer A/B/C
        const rec = quizSession.record(q, origIdx);
        const ok = !!(rec && rec.isRight);
        modalEl.querySelectorAll('.mv-opt').forEach(b => {
          b.disabled = true;
          const oi = Number(b.dataset.orig);
          if (oi === q.answer) b.classList.add('is-right');
          else if (b === btn && !ok) b.classList.add('is-wrong');
        });
        if (ok) sfxGoldBuild(); else sfxDamage();
        setTimeout(() => {
          modalEl.hidden = true;
          resolveBlueprintAnswer(t, bp, q, ok);
        }, 420);
      };
    });
  }

  function resolveBlueprintAnswer(t, bp, q, ok) {
    state.bp[bp.id] = ok ? 'gold' : 'detour';
    state.buildAnim[bp.id] = 0.001;
    hintGlow = false;

    if (ok) {
      state.catCelebrate = 1.65;
      state.shutterFlash = 1.0;
      bp.ghostTiles.forEach(([gx, gy, gz]) => spawnParticles(gx, gy, gz, '#f7d568', 22, 95));
      if (bp.isIllusionBp) {
        spawnParticles(bp.stele[0], bp.stele[1], bp.stele[2], '#5ceeff', 24, 95);
        spawnParticles(t.goal[0], t.goal[1], t.goal[2], '#ffe27a', 24, 95);
      }
      const dropped = grantRandomItem();
      // Hard blueprint bonus: Restore +1 Heart (up to MAX_HP) & Grant Blue Cat Shield!
      let bonusText = ` · 掉落道具 ${dropped.icon}${dropped.name}`;
      if (q.difficulty === 'hard') {
        if (state.hp < MAX_HP) {
          state.hp = Math.min(MAX_HP, state.hp + 1);
          spawnFloatText(state.pos.x, state.pos.y, state.pos.z, '+1 ❤️ 回血！', '#6ef5b8');
        }
        state.catShield += 1;
        spawnShockwave(state.pos.x, state.pos.y, state.pos.z, '#70ebff');
        bonusText += ' · 🔥高难奖励：+1 ❤️ & 蓝猫护身光环！';
      }
      showToast(`✨ 鎏金光桥凝结！${q.roast || `原来他${q.fact}`}${bonusText}`, 'gold', 5200);
      renderHudAndDock();
    } else {
      // WRONG ANSWER -> Shatter direct bridge, LOSE 1 HEART, force treacherous outer-cliff detour!
      bp.ghostTiles.forEach(([gx, gy, gz]) => spawnStoneShatter(gx, gy, gz, 14));
      const died = takeDamage(
        1,
        'quiz-wrong',
        `💥 答错 -1 ❤️！${q.roast || `其实他${q.fact}。`} 直通桥崩塌，被迫踏上危岩绕行道！`,
        bp.stele,
        true
      );
      if (!died) renderHudAndDock();
    }
  }

  function resolveBlueprintRoulette(t, bp, q, res) {
    state.buildAnim[bp.id] = 0.001;
    hintGlow = false;

    if (res.kind === 'buff') {
      state.bp[bp.id] = 'gold';
      state.catCelebrate = 2.0;
      state.shutterFlash = 1.0;
      sfxGoldBuild();
      if (state.hp < MAX_HP) {
        state.hp = Math.min(MAX_HP, state.hp + 1);
        spawnFloatText(state.pos.x, state.pos.y, state.pos.z, '+1 ❤️ 蓝猫加持', '#70f5bc');
      } else {
        state.catShield += 1;
      }
      bp.ghostTiles.forEach(([gx, gy, gz]) => spawnParticles(gx, gy, gz, '#ffe57f', 24, 95));
      showToast(`✨ 蓝猫借道！天降鎏金光桥并回复 1 格精力（顺带冷知识：他${q.fact}）`, 'gold', 5200);
      renderHudAndDock();
    } else if (res.kind === 'neutral') {
      state.bp[bp.id] = 'neutral';
      sfxNeutralBuild();
      spawnParticles(bp.stele[0], bp.stele[1], bp.stele[2], '#9ad4f5', 18, 70);
      showToast(`☁️ 云雾绕行 · 无伤过关！沿平稳短石阶通过即可（他${q.fact}）`, 'calm', 4800);
      renderHudAndDock();
    } else {
      state.bp[bp.id] = 'detour';
      bp.ghostTiles.forEach(([gx, gy, gz]) => spawnStoneShatter(gx, gy, gz, 16));
      const died = takeDamage(
        1,
        'roulette-penalty',
        `🌪️ 山风吹垮石桥 -1 ❤️！被迫踏上漫长危岩绕行道（冷知识：他${q.fact}）`,
        bp.stele,
        true
      );
      if (!died) renderHudAndDock();
    }
  }

  // =========================================================================
  // SUMMIT VICTORY -> REAL POSTCARD + TORN-PAPER SHARE CARD
  // =========================================================================
  function triggerSummitVictory() {
    const t = TOWERS[towerIdx];
    if (getSolvedBpCount(t, state) < 6) {
      showToast('📐 还没答完 6 座蓝图石碑，塔顶明信片尚未显影！', 'calm', 2800);
      return;
    }
    state.summitTriggered = true;
    state.beamAlpha = 1;
    state.catCelebrate = 2.6;
    state.shutterFlash = 1.0;
    sfxSummit();
    spawnParticles(t.goal[0], t.goal[1], t.goal[2], '#ffe585', 42, 125);
    spawnParticles(t.goal[0], t.goal[1], t.goal[2], t.palette.accent, 28, 100);

    const goldCount = t.blueprints.filter(b => state.bp[b.id] === 'gold').length;
    saveDb = recordTowerClear(t.id, goldCount);
    renderChapters();
    renderHudAndDock();

    showToast(`🏛️ 成功登顶「${t.shortName}」！实拍明信片与战绩卡显影中…`, 'gold', 3000);
    setTimeout(() => showTornResult(true), 680);
  }

  // =========================================================================
  // GUIDE TEXT & SMART NEXT-STEP HELPER (Mobile-Friendly 1-Step Button!)
  // =========================================================================
  function getGuideInfo(t, st) {
    if (st.defeat) return { text: '💔 失足坠入记忆云海！', warn: true };
    if (st.summitTriggered) return { text: `🏛️ 已登顶「${t.shortName}」！`, warn: false };

    const topo = t.buildTopology(st);
    const reach = reachableKeys(t, st);
    const nextBp = getActiveNextBlueprint(t, st);

    // Check if an unaligned crank/rotator is blocking forward progress right now
    const activeCrank = topo.cranks.find(c => !c.done);
    if (activeCrank) {
      return { text: `⚠️ 答错将扣 1 心并绕行长路：点「${activeCrank.label}」升平吊桥后继续前进。`, warn: true };
    }
    const misalignedRot = topo.rotators.find(r => (((st.rot[r.id] ?? r.initRot) % 2) !== r.alignedMod));
    if (misalignedRot) {
      return { text: `⚠️ 悬崖桥未对齐：请点「${misalignedRot.label}」接通悬崖，切勿强行踏空！`, warn: true };
    }
    const standingBar = facingBarricade(t, st);
    if (standingBar) {
      return { text: '🚧 周一加急路障挡路！答题破障，或使用「破障重锤」/「飞跃羽翼」。', warn: true };
    }
    if (nextBp) {
      const sk = keyOf(...nextBp.stele);
      if (st.pos.x === nextBp.stele[0] && st.pos.y === nextBp.stele[1] && st.pos.z === nextBp.stele[2]) {
        return { text: `📐 已抵达蓝图 ${nextBp.num}/6，点击「答蓝图」造桥！（答错将扣 1 心并绕行长路）`, warn: false };
      }
      if (!reach.has(sk) && topo.lifts.length) {
        return { text: '🏗️ 走上悬崖升降梯并点击升降按钮，跨过断崖继续前进！', warn: true };
      }
      return { text: `👆 引导阿蓝前往蓝图 ${nextBp.num}/6「${nextBp.shortTitle}」`, warn: false };
    }
    return { text: `🏛️ 6 座蓝图已全线贯通！快登顶「${t.summitLabel}」解锁实拍明信片！`, warn: false };
  }

  function stepOneTileTowardGoal() {
    if (state.pathQueue.length || state.stepTo || state.summitTriggered || state.defeat) return;
    const t = TOWERS[towerIdx];
    const nextBp = getActiveNextBlueprint(t, state);
    const targetKey = nextBp ? keyOf(...nextBp.stele) : keyOf(...t.goal);
    if (keyOf(state.pos.x, state.pos.y, state.pos.z) === targetKey) {
      if (nextBp) openBlueprintModal(nextBp);
      return;
    }
    const plan = planWalkStoppingAtBarricade(t, state, targetKey);
    if (plan.path && plan.path.length) {
      state.pathQueue = [plan.path[0]];
      state.pendingBpId = (plan.path.length === 1 && nextBp && !plan.barricade) ? nextBp.id : null;
      state.pendingBarricadeId = (plan.path.length === 1 && plan.barricade) ? plan.barricade.id : null;
      return;
    }
    if (plan.barricade) {
      retreatInFrontOfBarricade(t, plan.barricade);
      openBarricadeModal(plan.barricade);
      return;
    }
    // Check if there is an active lift we can step toward
    const topo = t.buildTopology(state);
    for (const l of topo.lifts) {
      const lKey = keyOf(l.x, l.y, state.lifts[l.id] ? l.zHigh : l.zLow);
      if (keyOf(state.pos.x, state.pos.y, state.pos.z) === lKey) {
        triggerLift(l.id);
        return;
      }
      const lp = findPath(t, state, lKey);
      if (lp && lp.length) {
        state.pathQueue = [lp[0]];
        return;
      }
    }
    showToast('⚙️ 请先操作下方的黄铜旋钮 / 悬崖电梯对齐通路！', 'detour', 2600);
  }

  // =========================================================================
  // UI RENDERING (Chapters, Minimal Corner HUD, Touch Dock)
  // =========================================================================
  function renderChapters() {
    document.getElementById('mv-chapters').innerHTML = TOWERS.map((t, i) => {
      const rec = saveDb[t.id];
      const isPerfect = rec?.cleared && rec.bestGold === 6;
      const isDone = !!rec?.cleared;
      const badge = isPerfect ? '👑 6/6' : isDone ? `✓ ${rec.bestGold}/6` : `0${i + 1}`;
      return `
        <button type="button" class="mv-chap ${i === towerIdx ? 'is-active' : ''} ${isPerfect ? 'is-perfect' : isDone ? 'is-done' : ''}" data-tidx="${i}">
          <div class="mv-chap-meta">
            <strong>${t.shortName}</strong>
            <small>${t.city}</small>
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
    const solvedCount = getSolvedBpCount(t, state);

    // 1. Minimal Corner HUD: Hearts + Shield | Blueprints + Steps
    const hpPill = document.getElementById('mv-hp-pill');
    hpPill.classList.toggle('is-danger', state.hp <= 1);
    hpPill.innerHTML = Array.from({ length: MAX_HP }, (_, i) => {
      const full = i < state.hp;
      return `<span class="mv-heart ${full ? '' : 'is-empty'}">${full ? '❤️' : '🖤'}</span>`;
    }).join('');

    const shieldPill = document.getElementById('mv-shield-pill');
    shieldPill.hidden = state.catShield <= 0;
    if (state.catShield > 0) shieldPill.textContent = `🐱 护盾×${state.catShield}`;

    document.getElementById('mv-bp-pill').textContent = `📐 蓝图 ${solvedCount}/6`;
    document.getElementById('mv-step-pill').textContent = `👣 ${state.stepCount}步`;

    // 2. Concise 1-line guide + 4-Blueprint mini chips
    const guide = getGuideInfo(t, state);
    const guideEl = document.getElementById('mv-guide-line');
    guideEl.textContent = guide.text;
    guideEl.classList.toggle('is-warn', guide.warn);

    const nextBp = getActiveNextBlueprint(t, state);
    document.getElementById('mv-bp-strip').innerHTML = t.blueprints.map(b => {
      const stv = state.bp[b.id];
      const isNext = nextBp && nextBp.id === b.id;
      const cls = stv === 'gold' ? 'is-gold' : stv === 'neutral' ? 'is-neutral' : stv === 'detour' ? 'is-detour' : isNext ? 'is-next' : '';
      const icon = stv === 'gold' ? '👑' : stv === 'neutral' ? '☁️' : stv === 'detour' ? '⚠️' : (b.difficulty === 'hard' ? '🔥' : '📐');
      return `<span class="mv-bp-chip ${cls}">${icon} ${b.num}</span>`;
    }).join('');

    const itemBar = document.getElementById('mv-item-bar');
    if (itemBar) {
      itemBar.innerHTML = Object.values(ITEM_DEFS).map(def => {
        const n = state.items[def.id] || 0;
        const useful = n >= 1 && itemIsUseful(def.id, t, state);
        const ready = useful || (def.id === 'dice' && state.luckLock) ? ' is-ready' : '';
        return `<button type="button" class="mv-item-btn${n ? '' : ' is-empty'}${ready}" data-item="${def.id}" title="${escHtml(def.hint)}">
          <span class="mv-item-ico">${def.icon}</span>
          <span class="mv-item-name">${def.name}</span>
          <span class="mv-item-effect">${def.short}</span>
          <span class="mv-item-count">${def.id === 'dice' && state.luckLock ? '锁定' : `×${n}`}</span>
        </button>`;
      }).join('');
      itemBar.querySelectorAll('[data-item]').forEach(b => { b.onclick = () => useItem(b.dataset.item); });
    }

    // 3. Touch-Friendly Action Buttons
    const btns = [];
    if (!state.summitTriggered && !state.defeat) {
      if (nextBp) {
        const steleKey = keyOf(...nextBp.stele);
        const onStele = state.pos.x === nextBp.stele[0] && state.pos.y === nextBp.stele[1] && state.pos.z === nextBp.stele[2];
        if (onStele || reach.has(steleKey) || facingBarricade(t, state)) {
          btns.push(`<button type="button" class="mv-mech-btn is-blueprint${hintGlow ? ' is-hint-glow' : ''}" data-open-bp="${nextBp.id}">📐 ${onStele ? `答蓝图${nextBp.num}/6 · ${nextBp.shortTitle}` : `前往蓝图${nextBp.num}/6`}</button>`);
        }
      }

      topo.cranks.forEach(cr => {
        if (cr.done) return;
        btns.push(`<button type="button" class="mv-mech-btn is-crank${hintGlow ? ' is-hint-glow' : ''}" data-crank="${cr.id}">${cr.label}</button>`);
      });

      topo.rotators.forEach(r => {
        const aligned = ((state.rot[r.id] ?? r.initRot) % 2) === r.alignedMod;
        btns.push(`<button type="button" class="mv-mech-btn is-crank${!aligned && hintGlow ? ' is-hint-glow' : ''}" data-rot="${r.id}">${aligned ? `✓ ${r.label} (已对齐)` : r.label}</button>`);
      });

      topo.lifts.forEach(l => {
        const up = !!state.lifts[l.id];
        btns.push(`<button type="button" class="mv-mech-btn is-crank${hintGlow ? ' is-hint-glow' : ''}" data-lift="${l.id}">${up ? l.labelDown : l.labelUp}</button>`);
      });

      const goalKey = keyOf(...t.goal);
      if (!nextBp && reach.has(goalKey)) {
        btns.push(`<button type="button" class="mv-mech-btn${hintGlow ? ' is-hint-glow' : ''}" data-go-summit="1">🏛️ 登顶「${t.summitLabel}」</button>`);
      }

      btns.push(`<button type="button" class="mv-mech-btn is-step" data-step-one="1">👣 稳步前进一步</button>`);
    } else if (state.defeat) {
      btns.push(`<button type="button" class="mv-mech-btn is-crank" data-retry-now="1">🔄 重新攀登${t.shortName}</button>`);
    }

    const dockEl = document.getElementById('mv-mech-btns');
    dockEl.innerHTML = btns.join('');

    dockEl.querySelectorAll('[data-open-bp]').forEach(b => { b.onclick = () => walkToAndOpenBp(b.dataset.openBp); });
    dockEl.querySelectorAll('[data-crank]').forEach(b => { b.onclick = () => triggerCrank(b.dataset.crank); });
    dockEl.querySelectorAll('[data-rot]').forEach(b => { b.onclick = () => triggerRotate(b.dataset.rot); });
    dockEl.querySelectorAll('[data-lift]').forEach(b => { b.onclick = () => triggerLift(b.dataset.lift); });
    dockEl.querySelectorAll('[data-step-one]').forEach(b => { b.onclick = stepOneTileTowardGoal; });
    dockEl.querySelectorAll('[data-retry-now]').forEach(b => { b.onclick = () => loadTower(towerIdx); });
    dockEl.querySelectorAll('[data-go-summit]').forEach(b => {
      b.onclick = () => {
        startWalkPlan(planWalkStoppingAtBarricade(t, state, keyOf(...t.goal)), null);
      };
    });
  }

  function walkToAndOpenBp(bpId) {
    if (state.summitTriggered || state.defeat) return;
    const t = TOWERS[towerIdx];
    const bp = t.blueprints.find(b => b.id === bpId);
    if (!bp || state.bp[bp.id]) return;
    if (state.pos.x === bp.stele[0] && state.pos.y === bp.stele[1] && state.pos.z === bp.stele[2]) {
      openBlueprintModal(bp);
      return;
    }
    if (startWalkPlan(planWalkStoppingAtBarricade(t, state, keyOf(...bp.stele)), bp.id)) return;
    showToast('⚙️ 请先旋转黄铜悬崖桥或操作升降梯接通道路！', 'detour', 2800);
  }

  // =========================================================================
  // SCENIC MORANDI BACKDROPS (Paris Eiffel / Kyoto Pagoda+Maples / Calgary Aurora)
  // =========================================================================
  function drawBackdrop(t) {
    const pal = t.palette;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(0.55, pal.skyMid);
    sky.addColorStop(1, pal.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars
    STARS.forEach(s => {
      const a = 0.22 + 0.54 * Math.sin(time * 1.7 + s.ph);
      ctx.fillStyle = `rgba(255, 250, 236, ${Math.max(0.05, a)})`;
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, safeR(s.r), 0, Math.PI * 2);
      ctx.fill();
    });

    if (t.theme === 'paris') {
      // Distant Eiffel Tower Silhouette + Glitter Sparkles
      ctx.save();
      const ex = W * 0.84, baseY = H * 0.78, th = H * 0.48;
      ctx.fillStyle = 'rgba(32, 24, 58, 0.30)';
      ctx.beginPath();
      ctx.moveTo(ex, baseY - th);
      ctx.lineTo(ex + th * 0.04, baseY - th * 0.55);
      ctx.quadraticCurveTo(ex + th * 0.11, baseY - th * 0.18, ex + th * 0.21, baseY);
      ctx.lineTo(ex + th * 0.11, baseY);
      ctx.quadraticCurveTo(ex, baseY - th * 0.14, ex - th * 0.11, baseY);
      ctx.lineTo(ex - th * 0.21, baseY);
      ctx.quadraticCurveTo(ex - th * 0.11, baseY - th * 0.18, ex - th * 0.04, baseY - th * 0.55);
      ctx.closePath(); ctx.fill();
      for (let i = 0; i < 8; i++) {
        const pulse = Math.sin(time * 4.5 + i * 1.9);
        if (pulse > 0.35) {
          const gy = baseY - th * (0.14 + i * 0.1);
          const spread = (1 - (baseY - gy) / th) * th * 0.11;
          ctx.fillStyle = `rgba(255, 244, 194, ${pulse * 0.85})`;
          ctx.beginPath(); ctx.arc(ex + Math.sin(i * 3.1) * spread, gy, safeR(1.8), 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    } else if (t.theme === 'kyoto') {
      // Distant Kyoto Hills, Five-Story Pagoda Silhouette & Falling Autumn Maple Leaves
      ctx.save();
      ctx.fillStyle = 'rgba(60, 26, 40, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.78);
      ctx.quadraticCurveTo(W * 0.22, H * 0.56, W * 0.48, H * 0.68);
      ctx.quadraticCurveTo(W * 0.78, H * 0.52, W, H * 0.66);
      ctx.lineTo(W, H * 0.78); ctx.closePath(); ctx.fill();

      // Pagoda silhouette on distant left ridge
      const px = W * 0.14, py = H * 0.68, ph = H * 0.22;
      ctx.fillStyle = 'rgba(42, 18, 28, 0.34)';
      ctx.fillRect(px - 2, py - ph * 1.12, 4, ph * 1.12);
      for (let tier = 0; tier < 4; tier++) {
        const ty = py - tier * (ph * 0.24);
        const rw = (22 - tier * 3.5);
        ctx.beginPath();
        ctx.moveTo(px - rw, ty);
        ctx.quadraticCurveTo(px, ty - 7, px + rw, ty);
        ctx.lineTo(px + rw * 0.7, ty + 5);
        ctx.lineTo(px - rw * 0.7, ty + 5);
        ctx.closePath(); ctx.fill();
      }
      // Drifting crimson-gold maple petals
      MAPLE_LEAVES.forEach(lf => {
        const lx = ((lf.x + time * lf.sp * 0.45 + Math.sin(time * 1.4 + lf.ph) * 0.03) % 1.1) * W;
        const ly = ((lf.y + time * lf.sp) % 0.85) * H;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(time * 1.6 + lf.ph);
        ctx.fillStyle = 'rgba(244, 128, 92, 0.55)';
        ctx.beginPath();
        ctx.ellipse(0, 0, safeR(lf.sz), safeR(lf.sz * 0.55), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    } else {
      // Calgary / Banff Northern Lights Aurora + Rockies + Calgary Tower Silhouette!
      ctx.save();
      const colors = ['rgba(94, 234, 198, 0.24)', 'rgba(130, 194, 255, 0.20)', 'rgba(178, 134, 245, 0.18)'];
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 24) {
          const y = H * (0.13 + b * 0.07) + Math.sin(x * 0.0075 + time * (0.55 + b * 0.18) + b * 1.3) * 22;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = colors[b];
        ctx.lineWidth = 28 - b * 5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(14, 34, 56, 0.36)';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.78);
      ctx.lineTo(W * 0.12, H * 0.48); ctx.lineTo(W * 0.24, H * 0.62);
      ctx.lineTo(W * 0.39, H * 0.43); ctx.lineTo(W * 0.54, H * 0.63);
      ctx.lineTo(W * 0.74, H * 0.46); ctx.lineTo(W * 0.90, H * 0.56);
      ctx.lineTo(W, H * 0.49); ctx.lineTo(W, H * 0.78);
      ctx.closePath(); ctx.fill();
      // Distant Calgary Tower needle on right
      const cx = W * 0.87, cy = H * 0.78, ch = H * 0.34;
      ctx.fillStyle = 'rgba(20, 44, 68, 0.44)';
      ctx.fillRect(cx - 3.5, cy - ch, 7, ch);
      ctx.beginPath(); ctx.ellipse(cx, cy - ch * 0.82, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 198, 120, 0.72)';
      ctx.beginPath(); ctx.arc(cx, cy - ch - 4, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Soft drifting clouds
    CLOUDS.forEach(c => {
      c.x = (c.x + c.sp * 0.016) % 1.26;
      const cx = (c.x - 0.13) * W, cy = c.y * H;
      ctx.fillStyle = 'rgba(255, 249, 243, 0.12)';
      ctx.beginPath(); ctx.roundRect(cx, cy, c.w, 16, 8); ctx.fill();
    });

    // Cloud-sea abyss band at bottom
    const waterY = H * 0.78;
    ctx.fillStyle = pal.water;
    ctx.fillRect(0, waterY, W, H - waterY);
    ctx.strokeStyle = 'rgba(255, 250, 236, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const wy = waterY + 10 + i * ((H - waterY) / 6.5);
      const shift = Math.sin(time * 0.9 + i * 1.4) * 18;
      ctx.beginPath();
      ctx.moveTo(W * 0.12 + shift, wy); ctx.lineTo(W * 0.42 + shift, wy);
      ctx.moveTo(W * 0.56 - shift, wy + 2); ctx.lineTo(W * 0.86 - shift, wy + 2);
      ctx.stroke();
    }
  }

  // =========================================================================
  // ISOMETRIC BLOCK, CRUMBLING CLIFF STONE, HOLOGRAM & SUMMIT LANDMARKS
  // =========================================================================
  function drawIsoBlock(x, y, z, colors, opts = {}) {
    const p = project(x, y, z);
    let { sx, sy, tw, th, zh } = p;
    const h = (opts.heightScale || 1) * zh;

    // Crumbling tile wind-tremor jitter!
    if (opts.crumbleSurge > 0.05) {
      sx += Math.sin(time * 48 + x * 5) * 2.8 * opts.crumbleSurge;
      sy += Math.cos(time * 42 + y * 5) * 1.8 * opts.crumbleSurge;
    }

    ctx.save();
    if (opts.alpha != null) ctx.globalAlpha = Math.max(0, Math.min(1, opts.alpha));

    // Top diamond
    ctx.beginPath();
    ctx.moveTo(sx, sy - th);
    ctx.lineTo(sx + tw, sy);
    ctx.lineTo(sx, sy + th);
    ctx.lineTo(sx - tw, sy);
    ctx.closePath();
    ctx.fillStyle = colors.top;
    ctx.fill();

    if (opts.crumbleSurge > 0.08) {
      ctx.fillStyle = `rgba(235, 58, 68, ${0.28 + 0.34 * opts.crumbleSurge})`;
      ctx.fill();
    }

    ctx.strokeStyle = opts.crumbleSurge > 0.1
      ? 'rgba(255, 118, 118, 0.95)'
      : opts.goldRim ? 'rgba(255, 236, 155, 0.88)' : 'rgba(255,255,255,0.44)';
    ctx.lineWidth = opts.crumbleSurge > 0.1 ? 2.0 : opts.goldRim ? 1.5 : 1;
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

    // Jagged fissure cracks on CRUMBLING hazard tiles!
    if (opts.isCrumble) {
      ctx.strokeStyle = opts.crumbleSurge > 0.08
        ? '#ff3344'
        : opts.cracked ? '#52151c' : 'rgba(82, 32, 38, 0.72)';
      ctx.lineWidth = opts.cracked || opts.crumbleSurge > 0.08 ? 2.0 : 1.4;
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.45, sy - th * 0.15);
      ctx.lineTo(sx - tw * 0.1, sy + th * 0.05);
      ctx.lineTo(sx + tw * 0.16, sy - th * 0.25);
      ctx.moveTo(sx - tw * 0.1, sy + th * 0.05);
      ctx.lineTo(sx + tw * 0.38, sy + th * 0.28);
      if (opts.cracked) {
        ctx.moveTo(sx + tw * 0.02, sy + th * 0.15);
        ctx.lineTo(sx - tw * 0.22, sy + th * 0.55);
      }
      ctx.stroke();

      // Rising wind-gust danger streaks & pulsing warning mark during surge!
      if (opts.crumbleSurge > 0.08) {
        ctx.strokeStyle = `rgba(255, 198, 178, ${0.75 * opts.crumbleSurge})`;
        ctx.lineWidth = 1.4;
        for (let w = -1; w <= 1; w++) {
          const wy = sy - th * 0.5 - ((time * 36 + w * 11) % 18);
          ctx.beginPath();
          ctx.moveTo(sx + w * tw * 0.32, wy + 7);
          ctx.lineTo(sx + w * tw * 0.32 + 4, wy);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffe566';
        ctx.font = `900 ${Math.round(Math.max(10, tw * 0.38))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('⚠', sx, sy - th * 0.9 - opts.crumbleSurge * 4);
      } else if (opts.cracked) {
        ctx.fillStyle = 'rgba(255, 175, 165, 0.9)';
        ctx.font = `800 ${Math.round(Math.max(9, tw * 0.32))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('裂', sx, sy - th * 0.35);
      }
    }

    // Weathered detour hazard rim
    if (opts.detourStripe && !opts.isCrumble) {
      ctx.strokeStyle = 'rgba(242, 184, 75, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.72, sy);
      ctx.lineTo(sx, sy + th * 0.72);
      ctx.lineTo(sx + tw * 0.72, sy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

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

    if (opts.pianoKey) {
      ctx.fillStyle = 'rgba(38, 46, 68, 0.52)';
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.25, sy - th * 0.45);
      ctx.lineTo(sx + tw * 0.15, sy - th * 0.05);
      ctx.lineTo(sx - tw * 0.05, sy + th * 0.15);
      ctx.lineTo(sx - tw * 0.45, sy - th * 0.25);
      ctx.closePath(); ctx.fill();
    }

    if (opts.arch) {
      ctx.fillStyle = 'rgba(24, 20, 44, 0.20)';
      ctx.beginPath();
      ctx.ellipse(sx - tw * 0.48, sy + th * 0.6 + h * 0.42, safeR(tw * 0.19), safeR(h * 0.26), 0, Math.PI, 0);
      ctx.lineTo(sx - tw * 0.29, sy + th * 0.6 + h * 0.85);
      ctx.lineTo(sx - tw * 0.67, sy + th * 0.6 + h * 0.85);
      ctx.closePath(); ctx.fill();
    }

    if (opts.reachable && !opts.isCrumble) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - th * 0.84);
      ctx.lineTo(sx + tw * 0.84, sy);
      ctx.lineTo(sx, sy + th * 0.84);
      ctx.lineTo(sx - tw * 0.84, sy);
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Tile ornaments: Blueprint Stele / Brass Wheel Pivot / Summit Landmark
    if (opts.kind === 'stele') {
      const solved = opts.bpStatus;
      const isHard = opts.isHardBp;
      const bob = Math.sin(time * 2.8 + x) * 3.5;
      const ringCol = solved === 'gold' ? '#f7cf60'
        : solved === 'neutral' ? '#8ed4ff'
          : solved === 'detour' ? '#e87a7a'
            : isHard ? '#ff7d66' : '#73c7ff';
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(sx, sy, safeR(tw * 0.46), safeR(th * 0.46), 0, 0, Math.PI * 2); ctx.stroke();

      const py = sy - zh * 0.56 + bob;
      ctx.save();
      ctx.shadowColor = ringCol;
      ctx.shadowBlur = solved ? 7 : 15;
      ctx.fillStyle = solved === 'gold' ? '#ffe89c'
        : solved === 'neutral' ? '#d4f2ff'
          : solved === 'detour' ? '#f5b8b8'
            : isHard ? '#ffcfc2' : '#d6f2ff';
      ctx.beginPath();
      ctx.moveTo(sx, py - 10); ctx.lineTo(sx + 7.5, py);
      ctx.lineTo(sx, py + 10); ctx.lineTo(sx - 7.5, py);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    } else if (opts.kind === 'pivot' || opts.style === 'radio-hub') {
      // Interactive Brass Wheel Crank!
      ctx.strokeStyle = opts.isGold ? '#e0a22e' : '#eab654';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(sx, sy, safeR(tw * 0.44), safeR(th * 0.44), 0, 0, Math.PI * 2); ctx.stroke();
      for (let a = 0; a < 4; a++) {
        const ang = (opts.rotAng || time * 0.9) + (a * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang) * tw * 0.44, sy + Math.sin(ang) * th * 0.44);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(sx, sy, safeR(3.5), 0, Math.PI * 2); ctx.fill();
      if (opts.isRadio || opts.style === 'radio-hub') {
        const rr = (time * 0.9) % 1;
        ctx.strokeStyle = `rgba(92, 232, 245, ${(1 - rr) * 0.7})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(sx, sy - zh * 0.4, safeR(tw * (0.2 + rr * 0.6)), safeR(th * (0.2 + rr * 0.6)), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (opts.kind === 'goal') {
      drawSummitLandmark(TOWERS[towerIdx], sx, sy, tw, th, zh);
    } else if (opts.kind === 'chance' || opts.kind === 'barricade') {
      ctx.font = `800 ${Math.round(Math.max(12, tw * 0.42))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(opts.kind === 'chance' ? '🎲' : '🚧', sx, sy - zh * 0.18);
    }

    ctx.restore();
  }

  function drawSummitLandmark(t, sx, sy, tw, th, zh) {
    ctx.save();
    if (t.theme === 'paris') {
      ctx.strokeStyle = '#fff3d4'; ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.28, sy); ctx.lineTo(sx, sy - zh * 1.15);
      ctx.lineTo(sx + tw * 0.28, sy);
      ctx.moveTo(sx - tw * 0.16, sy - zh * 0.45); ctx.lineTo(sx + tw * 0.16, sy - zh * 0.45);
      ctx.stroke();
      const tipY = sy - zh * 1.18;
      for (let i = 0; i < 2; i++) {
        const r = (time * 0.8 + i * 0.5) % 1;
        ctx.strokeStyle = `rgba(92, 238, 255, ${(1 - r) * 0.85})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(sx, tipY, safeR(4 + r * tw * 0.55), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#fff6cc';
      ctx.beginPath(); ctx.arc(sx, tipY, safeR(4.2), 0, Math.PI * 2); ctx.fill();
    } else if (t.theme === 'kyoto') {
      // Kyoto Vermilion Torii + Glowing Shrine Lantern
      ctx.strokeStyle = '#e85a47'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.34, sy); ctx.lineTo(sx - tw * 0.3, sy - zh * 0.9);
      ctx.moveTo(sx + tw * 0.34, sy); ctx.lineTo(sx + tw * 0.3, sy - zh * 0.9);
      ctx.moveTo(sx - tw * 0.48, sy - zh * 0.88);
      ctx.quadraticCurveTo(sx, sy - zh * 0.78, sx + tw * 0.48, sy - zh * 0.88);
      ctx.moveTo(sx - tw * 0.36, sy - zh * 0.68); ctx.lineTo(sx + tw * 0.36, sy - zh * 0.68);
      ctx.stroke();
      const ly = sy - zh * 0.48 + Math.sin(time * 2.6) * 3;
      ctx.shadowColor = '#ffcf70'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#fff0b8';
      ctx.beginPath(); ctx.arc(sx, ly, safeR(4.6), 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = '#e8fff9'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx - tw * 0.42, sy - 2); ctx.lineTo(sx - tw * 0.42, sy - zh * 0.72);
      ctx.quadraticCurveTo(sx, sy - zh * 1.32, sx + tw * 0.42, sy - zh * 0.72);
      ctx.lineTo(sx + tw * 0.42, sy - 2);
      ctx.stroke();
      const ny = sy - zh * 0.78 + Math.sin(time * 2.8) * 4;
      ctx.shadowColor = '#7cf7dc'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#fff9d6';
      ctx.font = `700 ${Math.round(Math.max(13, tw * 0.42))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('♪', sx, ny);
    }
    ctx.restore();
  }

  function drawScenicTree(x, y, z, theme) {
    const p = project(x, y, z);
    const s = Math.max(0.55, p.tw / 46);
    ctx.save();
    if (theme === 'kyoto') {
      ctx.strokeStyle = '#5c3b36'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(p.sx, p.sy); ctx.lineTo(p.sx, p.sy - 14 * s); ctx.stroke();
      ctx.fillStyle = '#d95342';
      ctx.beginPath(); ctx.arc(p.sx, p.sy - 19 * s, safeR(10 * s), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f28b50';
      ctx.beginPath(); ctx.arc(p.sx + 5 * s, p.sy - 16 * s, safeR(6.5 * s), 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#316b63';
      for (let layer = 0; layer < 3; layer++) {
        const ly = p.sy - 6 * s - layer * 10 * s;
        const rw = (12 - layer * 2.6) * s;
        ctx.beginPath();
        ctx.moveTo(p.sx, ly - 15 * s);
        ctx.lineTo(p.sx + rw, ly);
        ctx.lineTo(p.sx - rw, ly);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBlueprintGhost(x, y, z, pulse, isHard) {
    const p = project(x, y, z);
    const { sx, sy, tw, th, zh } = p;
    ctx.save();
    ctx.globalAlpha = 0.42 + 0.28 * pulse;
    ctx.fillStyle = isHard ? 'rgba(255, 162, 118, 0.24)' : 'rgba(130, 215, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(sx, sy - th); ctx.lineTo(sx + tw, sy);
    ctx.lineTo(sx, sy + th); ctx.lineTo(sx - tw, sy);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = isHard ? '#ffb38a' : '#9be8ff';
    ctx.lineWidth = 1.7;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx - tw, sy); ctx.lineTo(sx - tw, sy + zh * 0.5);
    ctx.moveTo(sx, sy + th); ctx.lineTo(sx, sy + th + zh * 0.5);
    ctx.moveTo(sx + tw, sy); ctx.lineTo(sx + tw, sy + zh * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Risky unaligned cliff-edge warning shimmer!
  function drawHazardGapMarker(gap) {
    const p = project(gap.x, gap.y, gap.z);
    const warned = !!state.edgeWarned[gap.id];
    const shim = state.edgeShimmer[gap.id] || 0;
    const pulse = 0.45 + 0.55 * Math.sin(time * (warned ? 9 : 4.2));
    ctx.save();
    ctx.strokeStyle = warned
      ? `rgba(255, 72, 86, ${0.65 + 0.35 * pulse})`
      : `rgba(255, 178, 92, ${0.4 + 0.35 * pulse})`;
    ctx.lineWidth = warned ? 2.4 : 1.7;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(p.sx, p.sy - p.th * 0.8);
    ctx.lineTo(p.sx + p.tw * 0.8, p.sy);
    ctx.lineTo(p.sx, p.sy + p.th * 0.8);
    ctx.lineTo(p.sx - p.tw * 0.8, p.sy);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    if (warned || shim > 0.05) {
      ctx.fillStyle = `rgba(255, 64, 78, ${0.18 + shim * 0.25})`;
      ctx.fill();
    }
    ctx.fillStyle = warned ? '#ff99a1' : '#ffd89e';
    ctx.font = `800 ${Math.round(Math.max(9.5, p.tw * 0.32))}px -apple-system, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(warned ? '⚠️ 再踩失足' : '⚙️ 未对齐', p.sx, p.sy + 3);
    ctx.restore();
  }

  // =========================================================================
  // PHOTOGRAPHER ALAN + FLOATING 8.7kg BLUE CAT (+ SHIELD + CLIFF-FALL POSE!)
  // =========================================================================
  function drawAlanAndBlueCat(x, y, z) {
    const p = project(x, y, z);
    const walking = !!(state.stepTo || state.pathQueue.length);
    const bob = walking ? Math.abs(Math.sin(time * 14)) * 4.5 : Math.sin(time * 2.5) * 1.4;
    const px = p.sx, py = p.sy - 3 - bob;
    const s = Math.max(0.65, p.tw / 46);
    const pal = TOWERS[towerIdx].palette;

    ctx.save();
    // Blink briefly during post-damage grace window
    if (state.damageGrace > 0 && Math.floor(time * 14) % 2 === 0) {
      ctx.globalAlpha = 0.62;
    }

    // Blue Cat Protective Aura Ring around Alan when shield > 0!
    if (state.catShield > 0) {
      ctx.save();
      const sr = safeR(19 * s + Math.sin(time * 4.2) * 2.2 * s);
      ctx.strokeStyle = 'rgba(116, 236, 255, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(p.sx, p.sy - 12 * s, sr, sr * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
      const sg = ctx.createRadialGradient(p.sx, p.sy - 12 * s, 2, p.sx, p.sy - 12 * s, sr);
      sg.addColorStop(0, 'rgba(116, 236, 255, 0.04)');
      sg.addColorStop(1, 'rgba(116, 236, 255, 0.24)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(p.sx, p.sy - 12 * s, sr, sr * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Soft shadow
    ctx.fillStyle = 'rgba(20, 18, 38, 0.28)';
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy, safeR(11.5 * s), safeR(5.5 * s), 0, 0, Math.PI * 2); ctx.fill();

    // Boots
    ctx.fillStyle = '#252b3d';
    ctx.beginPath();
    ctx.roundRect(px - 5 * s, py - 5 * s, 3.6 * s, 6 * s, 1.5 * s);
    ctx.roundRect(px + 1.4 * s, py - 5 * s, 3.6 * s, 6 * s, 1.5 * s);
    ctx.fill();

    // Traveler windbreaker cloak
    ctx.fillStyle = '#334d73';
    ctx.beginPath();
    ctx.moveTo(px - 6.5 * s, py - 21 * s);
    ctx.quadraticCurveTo(px, py - 24 * s, px + 6.5 * s, py - 21 * s);
    ctx.lineTo(px + 10.5 * s, py - 4 * s);
    ctx.quadraticCurveTo(px, py - 1 * s, px - 10.5 * s, py - 4 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.45)'; ctx.lineWidth = 1; ctx.stroke();

    // Scarf collar
    ctx.fillStyle = '#f8ebd2';
    ctx.beginPath(); ctx.ellipse(px, py - 21 * s, safeR(6.2 * s), safeR(2.6 * s), 0, 0, Math.PI * 2); ctx.fill();

    // Crossbody strap + Mini Gimbal Camera
    ctx.strokeStyle = '#d9a452'; ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(px - 5 * s, py - 20 * s);
    ctx.lineTo(px + 5.5 * s, py - 11 * s);
    ctx.stroke();
    ctx.fillStyle = '#1f2636';
    ctx.beginPath(); ctx.roundRect(px + 3.5 * s, py - 14 * s, 7.5 * s, 5.8 * s, 1.8 * s); ctx.fill();
    ctx.fillStyle = '#7de6ff';
    ctx.beginPath(); ctx.arc(px + 7.4 * s, py - 11.1 * s, safeR(2.0 * s), 0, Math.PI * 2); ctx.fill();

    if (state.shutterFlash > 0.05) {
      ctx.save();
      ctx.globalAlpha = state.shutterFlash;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px + 7.4 * s, py - 11.1 * s, safeR(11 * s * state.shutterFlash), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Head + Wide-brim Bucket Hat
    ctx.fillStyle = '#fde6cf';
    ctx.beginPath(); ctx.arc(px, py - 26.5 * s, safeR(5.3 * s), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#242333';
    ctx.beginPath(); ctx.arc(px, py - 27.6 * s, safeR(5.2 * s), Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4e3c6';
    ctx.beginPath(); ctx.ellipse(px, py - 29.8 * s, safeR(10.2 * s), safeR(3.6 * s), 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9ab80'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#f8ecd7';
    ctx.beginPath();
    ctx.moveTo(px - 6.2 * s, py - 30.2 * s);
    ctx.lineTo(px - 5.2 * s, py - 35.8 * s);
    ctx.quadraticCurveTo(px, py - 37.2 * s, px + 5.2 * s, py - 35.8 * s);
    ctx.lineTo(px + 6.2 * s, py - 30.2 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.fillRect(px - 5.6 * s, py - 31.6 * s, 11.2 * s, 2.0 * s);
    ctx.restore();

    // Floating Luminous 8.7kg Blue Cat Spirit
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
    drawBlueCatSprite(cx, cy, s, state.catCelebrate > 0, state.catSweat > 0.05, false);
  }

  function drawBlueCatSprite(cx, cy, s, celebrating, sweating, franticDive) {
    ctx.save();
    const auraR = safeR(15 * s);
    const aura = ctx.createRadialGradient(cx, cy, safeR(2 * s), cx, cy, auraR);
    aura.addColorStop(0, celebrating ? 'rgba(255, 232, 138, 0.72)' : 'rgba(162, 214, 255, 0.52)');
    aura.addColorStop(1, 'rgba(162, 214, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(cx, cy, auraR, 0, Math.PI * 2); ctx.fill();

    if (franticDive) {
      ctx.translate(cx, cy);
      ctx.rotate(0.55);
      ctx.translate(-cx, -cy);
    }

    // Swishing tail
    ctx.strokeStyle = '#9ac0e0'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 5.5 * s, cy + 2.5 * s);
    ctx.quadraticCurveTo(cx - 12 * s, cy + Math.sin(time * (franticDive ? 18 : 5)) * 4 * s, cx - 10 * s, cy - 4 * s);
    ctx.stroke();

    // Chubby 8.7kg round body
    ctx.fillStyle = '#8cb1d4';
    ctx.beginPath(); ctx.ellipse(cx, cy + 1.5 * s, safeR(7.6 * s), safeR(6.4 * s), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(240, 248, 255, 0.78)';
    ctx.beginPath(); ctx.ellipse(cx + 1 * s, cy + 3.5 * s, safeR(4.2 * s), safeR(3.0 * s), 0, 0, Math.PI * 2); ctx.fill();

    // Stretched frantic paws trying to grab camera strap!
    if (franticDive) {
      ctx.strokeStyle = '#8cb1d4'; ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(cx + 4 * s, cy + 5 * s); ctx.lineTo(cx + 11 * s, cy + 13 * s);
      ctx.moveTo(cx + 1 * s, cy + 6 * s); ctx.lineTo(cx + 6 * s, cy + 14 * s);
      ctx.stroke();
    }

    // Ears
    ctx.fillStyle = '#7ea4c9';
    ctx.beginPath();
    ctx.moveTo(cx - 5.5 * s, cy - 3.2 * s); ctx.lineTo(cx - 6.6 * s, cy - 9.2 * s); ctx.lineTo(cx - 1.6 * s, cy - 4.8 * s);
    ctx.moveTo(cx + 5.5 * s, cy - 3.2 * s); ctx.lineTo(cx + 6.6 * s, cy - 9.2 * s); ctx.lineTo(cx + 1.6 * s, cy - 4.8 * s);
    ctx.fill();

    // Wide golden eyes
    ctx.fillStyle = '#fff3b8';
    const er = franticDive ? 2.1 * s : 1.35 * s;
    ctx.beginPath();
    ctx.arc(cx - 2.3 * s, cy - 0.8 * s, safeR(er), 0, Math.PI * 2);
    ctx.arc(cx + 2.3 * s, cy - 0.8 * s, safeR(er), 0, Math.PI * 2);
    ctx.fill();
    if (franticDive) {
      ctx.fillStyle = '#1b1b2b';
      ctx.beginPath();
      ctx.arc(cx - 2.1 * s, cy - 0.4 * s, safeR(0.8 * s), 0, Math.PI * 2);
      ctx.arc(cx + 2.5 * s, cy - 0.4 * s, safeR(0.8 * s), 0, Math.PI * 2);
      ctx.fill();
    }

    if (sweating) {
      ctx.fillStyle = '#8ad8ff';
      ctx.beginPath(); ctx.arc(cx + 9 * s, cy - 5 * s, safeR(2.5 * s), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 1.45s Dramatic Cliff-Fall Defeat Cinematic!
  function drawCliffFallCinematic() {
    const df = state.defeat;
    if (!df) return;
    const prog = Math.min(1, df.t / df.duration);
    const p = project(df.origin.x, df.origin.y, df.origin.z);
    const s = Math.max(0.75, p.tw / 44);
    const pal = TOWERS[towerIdx].palette;

    // 1. Tumbling fractured stone blocks falling away
    df.shards.forEach(sh => {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.fillStyle = sh.color;
      ctx.fillRect(-sh.w * 0.5, -sh.h * 0.5, sh.w, sh.h);
      ctx.strokeStyle = 'rgba(255, 140, 125, 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-sh.w * 0.5, -sh.h * 0.5, sh.w, sh.h);
      ctx.restore();
    });

    // 2. Plunging Photographer Alan waving his gimbal camera overhead!
    const fallT = Math.max(0, df.t - 0.14);
    const dropY = 390 * fallT * fallT;
    const driftX = 34 * fallT;
    const ax = p.sx + driftX;
    const ay = p.sy - 8 + dropY;

    ctx.save();
    // Vertical wind speed lines
    ctx.strokeStyle = 'rgba(255, 240, 224, 0.42)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const lx = ax + (i - 2.5) * 18 * s;
      const ly = ay - 46 * s - ((time * 260 + i * 31) % 60);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 22); ctx.stroke();
    }

    ctx.translate(ax, ay);
    ctx.rotate(Math.sin(fallT * 8) * 0.35 + fallT * 0.75);

    // Flailing boots
    ctx.fillStyle = '#252b3d';
    ctx.beginPath();
    ctx.roundRect(-7 * s, 2 * s, 4 * s, 7 * s, 1.5 * s);
    ctx.roundRect(3 * s, 4 * s, 4 * s, 7 * s, 1.5 * s);
    ctx.fill();

    // Billowing cloak
    ctx.fillStyle = '#334d73';
    ctx.beginPath();
    ctx.moveTo(-8 * s, -18 * s); ctx.lineTo(8 * s, -18 * s);
    ctx.lineTo(12 * s, 4 * s); ctx.lineTo(-12 * s, 4 * s);
    ctx.closePath(); ctx.fill();

    // Raised waving arm holding camera strap high!
    const wave = Math.sin(df.t * 24) * 5 * s;
    ctx.strokeStyle = '#334d73'; ctx.lineWidth = 3.2 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6 * s, -14 * s); ctx.lineTo(-15 * s, -24 * s + wave);
    ctx.moveTo(6 * s, -14 * s); ctx.lineTo(15 * s, -28 * s - wave);
    ctx.stroke();

    // Dangling camera strap + gimbal camera waving overhead!
    const camX = 18 * s + wave * 0.5;
    const camY = -42 * s - wave;
    ctx.strokeStyle = '#f2be63'; ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(15 * s, -28 * s - wave);
    ctx.quadraticCurveTo(19 * s, -35 * s, camX, camY);
    ctx.stroke();
    ctx.fillStyle = '#1f2636';
    ctx.beginPath(); ctx.roundRect(camX - 5 * s, camY - 4 * s, 10 * s, 7 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#7de6ff';
    ctx.beginPath(); ctx.arc(camX, camY - 0.5 * s, safeR(2.3 * s), 0, Math.PI * 2); ctx.fill();

    // Panicked head + Bucket hat lifting off in wind!
    ctx.fillStyle = '#fde6cf';
    ctx.beginPath(); ctx.arc(0, -23 * s, safeR(5.4 * s), 0, Math.PI * 2); ctx.fill();
    const hatLift = Math.min(26, fallT * 30) * s;
    ctx.fillStyle = '#f4e3c6';
    ctx.beginPath(); ctx.ellipse(-3 * s, -30 * s - hatLift, safeR(10 * s), safeR(3.5 * s), -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.fillRect(-8 * s, -32 * s - hatLift, 10 * s, 2 * s);
    ctx.restore();

    // 3. Frantic 8.7kg Blue Cat leaping off the cliff after Alan's camera strap!
    const catDelay = Math.max(0, df.t - 0.22);
    const catX = p.sx - 18 * s + catDelay * 48;
    const catY = p.sy - 26 * s + 320 * catDelay * catDelay;
    drawBlueCatSprite(catX, catY, s * 1.08, false, true, true);

    // 4. Shattering Broken Heart at the cliff rim
    if (prog < 0.72) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - prog / 0.72);
      ctx.font = `900 ${Math.round(24 + prog * 18)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('💔', p.sx, p.sy - 32 - prog * 36);
      ctx.restore();
    }

    // 5. Sunset Clouds surging upward to swallow the screen (0.75s -> 1.45s)
    if (prog > 0.48) {
      const cloudP = Math.min(1, (prog - 0.48) / 0.52);
      const easeC = cloudP * cloudP * (3 - 2 * cloudP);
      ctx.save();
      const cg = ctx.createLinearGradient(0, H * (1 - easeC * 1.15), 0, H);
      cg.addColorStop(0, `rgba(240, 168, 134, ${0.18 * easeC})`);
      cg.addColorStop(0.45, `rgba(222, 130, 118, ${0.72 * easeC})`);
      cg.addColorStop(1, `rgba(68, 34, 58, ${0.95 * easeC})`);
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, W, H);

      // Billowing cloud puffs rising from bottom
      const baseCloudY = H * (1.08 - easeC * 0.72);
      for (let i = 0; i < 8; i++) {
        const cx = (i / 7) * W + Math.sin(time * 2 + i) * 18;
        const cy = baseCloudY + Math.sin(i * 1.7) * 28;
        const cr = (58 + (i % 3) * 28) * (0.6 + 0.65 * easeC);
        ctx.fillStyle = i % 2 === 0
          ? `rgba(255, 214, 186, ${0.46 * easeC})`
          : `rgba(235, 162, 144, ${0.42 * easeC})`;
        ctx.beginPath(); ctx.arc(cx, cy, safeR(cr), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawActiveBlueprintBadge(t) {
    if (state.summitTriggered || state.defeat) return;
    const nextBp = getActiveNextBlueprint(t, state);
    if (!nextBp) return;

    const gts = nextBp.ghostTiles;
    const mx = gts.reduce((a, p) => a + p[0], 0) / gts.length;
    const my = gts.reduce((a, p) => a + p[1], 0) / gts.length;
    const mz = gts.reduce((a, p) => a + p[2], 0) / gts.length;
    const pt = project(mx, my, mz);
    const bob = Math.sin(time * 2.8) * 3.5;

    const text = nextBp.canvasHint;
    ctx.save();
    const fontSize = W < 500 ? 10.5 : 12;
    ctx.font = `700 ${fontSize}px -apple-system, "PingFang SC", sans-serif`;
    const padX = 10;
    const tw = ctx.measureText(text).width + padX * 2;
    const th = fontSize + 11;
    const bx = Math.max(10, Math.min(W - tw - 10, pt.sx - tw * 0.5));
    const by = Math.max(48, Math.min(H - th - 14, pt.sy - pt.zh * 0.9 - th + bob));

    const isHard = nextBp.difficulty === 'hard';
    ctx.fillStyle = isHard ? 'rgba(66, 18, 28, 0.88)' : 'rgba(18, 28, 52, 0.84)';
    ctx.strokeStyle = isHard ? 'rgba(255, 148, 120, 0.92)' : 'rgba(130, 218, 255, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(bx, by, tw, th, 999); ctx.fill(); ctx.stroke();

    ctx.fillStyle = isHard ? '#ffece4' : '#eaf8ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + tw * 0.5, by + th * 0.5 + 0.5);
    ctx.restore();
  }

  // =========================================================================
  // MAIN LOOP & STEP / CRUMBLING HAZARD LOGIC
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

    // 1. Decay timers & smooth mechanism visuals
    BP_IDS.forEach(k => {
      if (state.bp[k] && state.buildAnim[k] < 1) {
        state.buildAnim[k] = Math.min(1, state.buildAnim[k] + dt * 1.5);
      }
    });
    state.catCelebrate = Math.max(0, state.catCelebrate - dt);
    state.catSweat = Math.max(0, state.catSweat - dt);
    state.shutterFlash = Math.max(0, state.shutterFlash - dt * 2.8);
    state.shake = Math.max(0, state.shake - dt * 1.65);
    state.damageFlash = Math.max(0, state.damageFlash - dt * 2.2);
    state.damageGrace = Math.max(0, state.damageGrace - dt);
    Object.keys(state.edgeShimmer).forEach(k => {
      state.edgeShimmer[k] = Math.max(0, state.edgeShimmer[k] - dt * 1.4);
    });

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

    // 2. Defeat Cinematic Timeline Update
    if (state.defeat) {
      state.defeat.t += dt;
      state.defeat.shards.forEach(sh => {
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.vy += 420 * dt;
        sh.rot += sh.vrot * dt;
      });
      if (state.defeat.t >= state.defeat.duration && !state.defeat.modalShown) {
        state.defeat.modalShown = true;
        showTornResult(false);
      }
    }

    // 3. Stepping & Crumbling Hazard Evaluation (only while alive)
    if (!state.defeat && !state.summitTriggered) {
      if (!state.stepTo && state.pathQueue.length) {
        state.stepFrom = { ...state.drawPos };
        state.stepTo = state.pathQueue.shift();
        state.stepT = 0;
        state.crumbleStandT = 0;
      }
      if (state.stepTo) {
        state.stepT += dt * 3.9;
        if (state.stepT >= 1) {
          state.drawPos = { x: state.stepTo.x, y: state.stepTo.y, z: state.stepTo.z };
          state.pos = { x: state.stepTo.x, y: state.stepTo.y, z: state.stepTo.z };
          const arrived = state.stepTo;
          state.stepFrom = null;
          state.stepTo = null;
          state.stepCount += 1;
          sfxStep(state.stepCount, arrived.meta?.noteIdx);

          // Detour rubble: dust / crack atmosphere only — never a second HP loss.
          if (arrived.kind === 'crumble') {
            const ck = keyOf(arrived.x, arrived.y, arrived.z);
            state.crackedTiles[ck] = true;
            spawnStoneShatter(arrived.x, arrived.y, arrived.z, 6);
            spawnParticles(arrived.x, arrived.y, arrived.z, '#d7c2b4', 10, 42);
            sfxCrack();
            spawnFloatText(arrived.x, arrived.y, arrived.z, '💨 碎石扬尘', '#e8d3c4');
          }

          if (!state.defeat) {
            const blocked = handleLandingExtras(t);
            if (!blocked && !state.pathQueue.length) {
              const bpHere = t.blueprints.find(b => b.stele[0] === state.pos.x && b.stele[1] === state.pos.y && b.stele[2] === state.pos.z);
              if (bpHere && !state.bp[bpHere.id]) {
                state.pendingBpId = null;
                openBlueprintModal(bpHere);
              }
            }
            if (!blocked && state.pos.x === t.goal[0] && state.pos.y === t.goal[1] && state.pos.z === t.goal[2]) {
              triggerSummitVictory();
            }
            renderHudAndDock();
          }
        } else {
          const u = state.stepT;
          state.drawPos.x = state.stepFrom.x + (state.stepTo.x - state.stepFrom.x) * u;
          state.drawPos.y = state.stepFrom.y + (state.stepTo.y - state.stepFrom.y) * u;
          state.drawPos.z = state.stepFrom.z + (state.stepTo.z - state.stepFrom.z) * u;
        }
      } else {
        // Check lift height riding
        const onLift = topo.lifts.find(l => l.x === state.pos.x && l.y === state.pos.y);
        if (onLift) state.drawPos.z = state.liftVisual[onLift.id] ?? state.pos.z;

        // Lingering on detour rubble: light dust only, no HP loss.
        const standCrumble = topo.tiles.find(tl => tl.kind === 'crumble' && tl.x === state.pos.x && tl.y === state.pos.y && tl.z === state.pos.z);
        if (standCrumble) {
          const pulse = getCrumblePulse(standCrumble.phaseOffset);
          if (pulse.isDanger) {
            state.crumbleStandT += dt;
            if (state.crumbleStandT >= 0.7) {
              state.crumbleStandT = 0;
              spawnParticles(state.pos.x, state.pos.y, state.pos.z, '#d7c2b4', 6, 28);
            }
          } else {
            state.crumbleStandT = 0;
          }
        } else {
          state.crumbleStandT = 0;
        }
      }

      // Blue Cat spring follow
      const lag = Math.min(1, dt * 5.2);
      state.catPos.x += (state.drawPos.x - 0.34 - state.catPos.x) * lag;
      state.catPos.y += (state.drawPos.y + 0.24 - state.catPos.y) * lag;
      state.catPos.z += (state.drawPos.z + 0.32 - state.catPos.z) * lag;
    }

    // 4. Camera Shake Transform + Render Scene
    ctx.save();
    if (state.shake > 0.01) {
      const mag = state.shake * 9;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawBackdrop(t);

    // 5. Isometric Painter Depth Sort
    const reach = reachableKeys(t, state);
    const drawList = [];

    t.pillars.forEach(([x, y, z]) => {
      drawList.push({
        depth: (x + y) * 100 + z,
        draw: () => drawIsoBlock(x, y, z, { top: pal.left, left: pal.left, right: pal.right }, { arch: z === -1 || z === 0 }),
      });
    });

    t.trees.forEach(([x, y, z]) => {
      drawList.push({
        depth: (x + y) * 100 + z + 0.35,
        draw: () => drawScenicTree(x, y, z, t.theme),
      });
    });

    t.fixedTiles.forEach(([x, y, z]) => {
      const k = keyOf(x, y, z);
      const isGoal = x === t.goal[0] && y === t.goal[1] && z === t.goal[2];
      const bp = t.blueprints.find(b => b.stele[0] === x && b.stele[1] === y && b.stele[2] === z);
      const chance = (t.chances || []).find(c => c.tile[0] === x && c.tile[1] === y && c.tile[2] === z);
      const bar = (t.barricades || []).find(b => b.tile[0] === x && b.tile[1] === y && b.tile[2] === z);
      const barOpen = bar && state.barriers[bar.id];
      // Hide stone under Alan during Cliff-Fall Defeat so it visibly snapped away!
      if (state.defeat && state.defeat.origin.x === x && state.defeat.origin.y === y && state.defeat.origin.z === z && state.defeat.t > 0.06) {
        return;
      }
      drawList.push({
        depth: (x + y) * 100 + z + 0.2,
        draw: () => drawIsoBlock(x, y, z, pal, {
          kind: isGoal ? 'goal' : bp ? 'stele' : chance ? 'chance' : (bar && !barOpen) ? 'barricade' : 'stone',
          bpStatus: bp ? state.bp[bp.id] : null,
          isHardBp: bp ? bp.difficulty === 'hard' : false,
          reachable: !state.defeat && reach.has(k) && !isGoal,
          woodPlanks: t.theme === 'kyoto' && !isGoal,
        }),
      });
    });

    // Ghost blueprints
    const nextBp = getActiveNextBlueprint(t, state);
    const ghostPulse = 0.5 + 0.5 * Math.sin(time * 3.4);
    t.blueprints.forEach(bp => {
      if (state.bp[bp.id]) return;
      const isFocused = nextBp && nextBp.id === bp.id;
      bp.ghostTiles.forEach(([gx, gy, gz]) => {
        drawList.push({
          depth: (gx + gy) * 100 + gz + 0.12,
          draw: () => drawBlueprintGhost(gx, gy, gz, isFocused ? ghostPulse : ghostPulse * 0.35, bp.difficulty === 'hard'),
        });
      });
    });

    // Dynamic tiles (gold / neutral / detour / crumble!)
    topo.tiles.forEach((tile, idx) => {
      if (state.defeat && state.defeat.origin.x === tile.x && state.defeat.origin.y === tile.y && state.defeat.origin.z === tile.z && state.defeat.t > 0.06) {
        return;
      }
      const prog = easeOutBack(Math.max(0, Math.min(1, (state.buildAnim[tile.bpId] || 1) * 1.15 - idx * 0.03)));
      const animDrop = (1 - prog) * 1.3;
      let drawZ = tile.z - animDrop;
      if (tile.meta?.crankId === 'c1') {
        drawZ = state.crankVisual.c1 - animDrop;
      }
      const k = keyOf(tile.x, tile.y, tile.z);
      const isGold = tile.kind === 'bp-gold';
      const isNeutral = tile.kind === 'bp-neutral';
      const isCrumble = tile.kind === 'crumble';
      let cols = isGold
        ? { top: pal.goldTop, left: pal.goldLeft, right: pal.goldRight }
        : isNeutral
          ? { top: pal.neutralTop, left: pal.neutralLeft, right: pal.neutralRight }
          : isCrumble
            ? { top: pal.crumbleTop, left: pal.crumbleLeft, right: pal.crumbleRight }
            : { top: pal.detourTop, left: pal.detourLeft, right: pal.detourRight };
      if (tile.style === 'piano' && tile.noteIdx != null) {
        cols = PIANO_COLORS[tile.noteIdx % PIANO_COLORS.length];
      }
      const cp = isCrumble ? getCrumblePulse(tile.phaseOffset) : { surgeAmt: 0 };

      drawList.push({
        depth: (tile.x + tile.y) * 100 + drawZ + 0.22,
        draw: () => drawIsoBlock(tile.x, tile.y, drawZ, cols, {
          kind: tile.kind,
          style: tile.style,
          isGold,
          isCrumble,
          cracked: !!state.crackedTiles[k],
          crumbleSurge: cp.surgeAmt,
          goldRim: isGold,
          detourStripe: tile.kind === 'detour' || tile.kind === 'crank-low',
          woodPlanks: isGold && tile.style === 'wood-gold',
          pianoKey: tile.style === 'piano',
          reachable: !state.defeat && tile.walkable !== false && reach.has(k),
          alpha: Math.max(0.18, Math.min(1, prog)),
        }),
      });
    });

    // Detour Lifts
    topo.lifts.forEach(l => {
      const vz = state.liftVisual[l.id] ?? l.zLow;
      const k = keyOf(l.x, l.y, state.lifts[l.id] ? l.zHigh : l.zLow);
      for (let sz = Math.floor(vz) - 1; sz >= -1; sz--) {
        drawList.push({
          depth: (l.x + l.y) * 100 + sz,
          draw: () => drawIsoBlock(l.x, l.y, sz, { top: '#9ab6c9', left: '#7191a8', right: '#486378' }),
        });
      }
      drawList.push({
        depth: (l.x + l.y) * 100 + vz + 0.24,
        draw: () => drawIsoBlock(l.x, l.y, vz, { top: '#e2f7ff', left: '#85c4db', right: '#4a839c' }, {
          reachable: !state.defeat && reach.has(k),
          detourStripe: true,
        }),
      });
    });

    // Detour Brass Rotators
    topo.rotators.forEach(r => {
      const ang = state.rotVisual[r.id] ?? (r.initRot * Math.PI / 2);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      r.arms.forEach(([dx, dy]) => {
        const rx = r.px + dx * ca - dy * sa;
        const ry = r.py + dx * sa + dy * ca;
        const gx = Math.round(rx), gy = Math.round(ry);
        const k = keyOf(gx, gy, r.pz);
        const isPivot = dx === 0 && dy === 0;
        drawList.push({
          depth: (rx + ry) * 100 + r.pz + 0.28,
          draw: () => drawIsoBlock(rx, ry, r.pz,
            { top: isPivot ? '#f7e9cd' : '#d8c9d2', left: '#9c8396', right: '#635066' },
            {
              kind: isPivot ? 'pivot' : 'rot-arm',
              rotAng: ang,
              isRadio: r.isRadio,
              detourStripe: true,
              reachable: !state.defeat && reach.has(k),
            }
          ),
        });
      });
    });

    // Unaligned cliff-edge hazard markers
    if (!state.defeat) {
      topo.hazardGaps.forEach(gap => {
        drawList.push({
          depth: (gap.x + gap.y) * 100 + gap.z + 0.3,
          draw: () => drawHazardGapMarker(gap),
        });
      });
    }

    // Alive Alan + Blue Cat
    if (!state.defeat) {
      drawList.push({
        depth: (state.drawPos.x + state.drawPos.y) * 100 + state.drawPos.z + 0.68,
        draw: () => drawAlanAndBlueCat(state.drawPos.x, state.drawPos.y, state.drawPos.z),
      });
    }

    drawList.sort((a, b) => a.depth - b.depth);
    drawList.forEach(item => item.draw());

    // Paris 5G Optical Illusion Beam
    if (topo.illusionSeam) {
      const p1 = project(...topo.illusionSeam.from);
      const p2 = project(...topo.illusionSeam.to);
      ctx.save();
      ctx.strokeStyle = `rgba(110, 238, 255, ${0.62 + 0.32 * Math.sin(time * 5)})`;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 32;
      ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy - 8); ctx.lineTo(p2.sx, p2.sy - 8); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawActiveBlueprintBadge(t);

    // 6. Shockwaves, Shattered Stones, Sparkles, Ripples & Floating Damage/Bonus Text
    state.shockwaves.forEach(sw => {
      sw.life -= dt * 2.1;
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 8);
      if (sw.life > 0) {
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, sw.life);
        ctx.lineWidth = 3.2 * sw.life + 1;
        ctx.beginPath(); ctx.ellipse(sw.x, sw.y, safeR(sw.r), safeR(sw.r * 0.52), 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
    state.shockwaves = state.shockwaves.filter(s => s.life > 0);

    state.shatterRocks.forEach(rk => {
      rk.life -= dt;
      rk.x += rk.vx * dt;
      rk.y += rk.vy * dt;
      rk.vy += 320 * dt;
      rk.rot += rk.vrot * dt;
      if (rk.life > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, rk.life / rk.maxLife));
        ctx.translate(rk.x, rk.y);
        ctx.rotate(rk.rot);
        ctx.fillStyle = rk.color;
        ctx.fillRect(-rk.sz * 0.5, -rk.sz * 0.5, rk.sz, rk.sz * 0.78);
        ctx.restore();
      }
    });
    state.shatterRocks = state.shatterRocks.filter(r => r.life > 0);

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
      rp.life -= dt * 2.2;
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

    state.floatTexts.forEach(ft => {
      ft.life -= dt;
      ft.y -= dt * 34;
      if (ft.life > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
        ctx.font = '900 14px -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15, 12, 28, 0.85)';
        ctx.lineWidth = 3.5;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    });
    state.floatTexts = state.floatTexts.filter(f => f.life > 0);

    if (state.beamAlpha > 0) {
      const gp = project(...t.goal);
      const bg = ctx.createLinearGradient(gp.sx - 30, 0, gp.sx + 30, 0);
      bg.addColorStop(0, 'rgba(255,244,198,0)');
      bg.addColorStop(0.5, `rgba(255,244,198,${0.48 * state.beamAlpha})`);
      bg.addColorStop(1, 'rgba(255,244,198,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(gp.sx - 30, 0, 60, gp.sy);
    }

    // 7. Dramatic Cliff-Fall Defeat Overlay
    if (state.defeat) {
      drawCliffFallCinematic();
    }

    // 8. Crimson Damage Vignette Flash
    if (state.damageFlash > 0.02) {
      const dg = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.22, W * 0.5, H * 0.5, W * 0.72);
      dg.addColorStop(0, 'rgba(220, 32, 48, 0)');
      dg.addColorStop(1, `rgba(220, 32, 48, ${0.46 * state.damageFlash})`);
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    renderFrame(dt);
    rafId = requestAnimationFrame(loop);
  }

  // =========================================================================
  // POINTER / TAP INTERACTION (+ RISKY UNALIGNED CLIFF-EDGE SLIP!)
  // =========================================================================
  canvas.addEventListener('pointerdown', e => {
    if (!modalEl.hidden || state.summitTriggered || state.defeat) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const t = TOWERS[towerIdx];
    const { map: nodes, topo } = getWalkableNodes(t, state);

    // 1. Direct tap on unsolved blueprint ghost bridge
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

    // 2. Direct tap on unaligned cliff hazard gap -> First warning shimmer, 2nd tap = RISKY CLIFF SLIP (-1 HP)!
    for (const gap of topo.hazardGaps) {
      const p = project(gap.x, gap.y, gap.z);
      if (Math.abs((mx - p.sx) / p.tw) + Math.abs((my - p.sy) / p.th) <= 1.25) {
        state.ripples.push({ x: p.sx, y: p.sy, r: 6, life: 1 });
        if (!state.edgeWarned[gap.id]) {
          state.edgeWarned[gap.id] = true;
          state.edgeShimmer[gap.id] = 1.2;
          hintGlow = true;
          tone(210, 0.06, 0.25, 0, 'triangle');
          showToast(`⚠️ 悬崖断口未对齐！再强行踩踏将失足掉血 — 请先点「${gap.actionLabel}」！`, 'detour', 3600);
          renderHudAndDock();
        } else {
          state.edgeWarned[gap.id] = false;
          takeDamage(
            1,
            'cliff-slip',
            `💥 悬崖失足！未「${gap.actionLabel}」强行踏空，摔落擦伤 -1 ❤️！`,
            [gap.x, gap.y, gap.z],
            true
          );
        }
        return;
      }
    }

    // 3. Pick closest walkable isometric tile
    let bestKey = null, bestNode = null, bestDist = Infinity;
    nodes.forEach((n, k) => {
      const p = project(n.x, n.y, n.z);
      const manhattan = Math.abs((mx - p.sx) / p.tw) + Math.abs((my - p.sy) / p.th);
      if (manhattan <= 1.25 && manhattan < bestDist) {
        bestDist = manhattan; bestKey = k; bestNode = n;
      }
    });
    if (!bestNode) return;

    const p = project(bestNode.x, bestNode.y, bestNode.z);
    state.ripples.push({ x: p.sx, y: p.sy, r: 6, life: 1 });

    // Standing on unsolved stele -> open quiz immediately
    if (bestNode.kind === 'stele' && bestNode.meta && !state.bp[bestNode.meta.id]
      && state.pos.x === bestNode.x && state.pos.y === bestNode.y && state.pos.z === bestNode.z) {
      openBlueprintModal(bestNode.meta);
      return;
    }

    if (bestNode.kind === 'barricade' && bestNode.meta) {
      startWalkPlan(planWalkStoppingAtBarricade(t, state, bestKey), null);
      return;
    }

    // Standing on lift -> toggle lift
    if (bestNode.kind === 'lift' && bestNode.meta
      && state.pos.x === bestNode.x && state.pos.y === bestNode.y) {
      triggerLift(bestNode.meta.id);
      return;
    }

    if (bestKey === keyOf(state.pos.x, state.pos.y, state.pos.z)) return;

    // Direct tap on brass pivot wheel when not standing on its arm -> rotate immediately!
    if (bestNode.kind === 'pivot' && bestNode.meta) {
      const pathToPivot = findPath(t, state, bestKey);
      if (!pathToPivot) {
        triggerRotate(bestNode.meta.id);
        return;
      }
    }

    // BFS Walk — never cross an uncleared barricade.
    const pendingBp = (bestNode.kind === 'stele' && bestNode.meta && !state.bp[bestNode.meta.id]) ? bestNode.meta.id : null;
    if (startWalkPlan(planWalkStoppingAtBarricade(t, state, bestKey), pendingBp)) {
      return;
    } else if ((bestNode.kind === 'pivot' || bestNode.kind === 'rot-arm') && bestNode.meta) {
      triggerRotate(bestNode.meta.id);
    } else if (bestNode.kind === 'lift' && bestNode.meta) {
      triggerLift(bestNode.meta.id);
    } else {
      // If tapping across an unaligned detour chasm, warn & allow risky cliff slip!
      const activeGap = topo.hazardGaps[0];
      if (activeGap) {
        if (!state.edgeWarned[activeGap.id]) {
          state.edgeWarned[activeGap.id] = true;
          state.edgeShimmer[activeGap.id] = 1.2;
          hintGlow = true;
          tone(210, 0.06, 0.25, 0, 'triangle');
          showToast(`⚠️ 前方悬崖机关未对齐！再强行硬闯会失足掉血，先点「${activeGap.actionLabel}」！`, 'detour', 3400);
          renderHudAndDock();
        } else {
          state.edgeWarned[activeGap.id] = false;
          takeDamage(1, 'cliff-slip', `💥 忽视悬崖机关强行跨步，碎石崩落 -1 ❤️！`, [state.pos.x, state.pos.y, state.pos.z], true);
        }
      } else {
        showToast('🔒 先激活前方蓝图石碑造桥，再继续攀登！', 'calm', 2600);
        tone(196, 0.045, 0.28, 0, 'triangle');
      }
    }
  });

  // Top utility controls
  document.getElementById('mv-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('mv-sfx-btn');
    b.classList.toggle('is-on', sfxOn);
    b.textContent = sfxOn ? '🔔' : '🔇';
  };
  document.getElementById('mv-hint-btn').onclick = () => {
    hintGlow = true;
    renderHudAndDock();
    const g = getGuideInfo(TOWERS[towerIdx], state);
    showToast(`💡 ${g.text}`, g.warn ? 'detour' : 'calm', 4200);
    tone(587.33, 0.05, 0.65);
  };
  document.getElementById('mv-reset-btn').onclick = () => loadTower(towerIdx);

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
