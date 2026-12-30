/* ============================================================================
 * 《阿蓝的秘密花园》 V6 — Clean White-Paper Coloring Book Rendering
 * (`*-lineart.png` Transparent Overlay), Fine 220–246 Object Granularity,
 * Auto-Zoom Zone Focus & Smart Group-Fill Tool!
 * - 4 Full Selectable 1600x900 Surprise Artworks (Blue Cat, Calgary, Kyoto, Panoramic)
 * - 8 Seamless Organic Landmark Zones per Artwork (100% Canvas Coverage, Zero Dead Gaps)
 * - High-Precision 1000x562 Indexed Region Maps (220–246 Fine Scenic Objects per Painting)
 * - True Clean White-Paper Compositing (#fdfaf3 Paper -> 100% Opaque Solid Gouache ->
 *   Transparent-BG 1600x900 `*-lineart.png` source-over on Top; ZERO Grey Wash / ZERO Gold Glow)
 * - 3 Coloring Tools: Single Object (`🍃 精细单体`), Same-Category Group Fill (`🌿 同类连涂`),
 *   Clipped Precision Brush (`🖌️ 精细画笔`) + Auto-Zoom (`🔍 局部放大 / 🖼️ 切回全图`)
 * - Unified 72-Question Bank (window.LJQuizCore) + Option D Roulette + 300% Golden Radiance!
 * ============================================================================ */
(() => {
  const host = document.getElementById('panel-secret-garden');
  if (!host) return;

  const MW = 1600;
  const MH = 900;
  const ASPECT = MW / MH;
  const PAPER_BG = '#fdfaf3';
  const GALLERY_LS_KEY = 'lj_secret_garden_v4_gallery';
  const REGIONS_META_URL = '/arcade/art/sg-regions-meta.json';

  /* --------------------------------------------------------------------------
   * Curated 12-Color Clean Solid Gouache Matte Palette
   * (Pure bright storybook flat gouache rendered under razor-sharp transparent-BG lineart!)
   * -------------------------------------------------------------------------- */
  const MORANDI_PALETTE = [
    { id: 'leaf_green',      name: '植物叶绿',   hex: '#6fa36d' },
    { id: 'terracotta',      name: '陶土砖红',   hex: '#cf6c53' },
    { id: 'cat_blue',        name: '英短蓝灰',   hex: '#7c96ad' },
    { id: 'camellia_rose',   name: '山茶粉红',   hex: '#df858d' },
    { id: 'honey_wood',      name: '暖蜜木棕',   hex: '#c48e5a' },
    { id: 'sky_mist',        name: '晴空雾蓝',   hex: '#75a9cb' },
    { id: 'golden_ochre',    name: '暖杏鹅黄',   hex: '#e8be68' },
    { id: 'aurora_teal',     name: '极光松石',   hex: '#5da89f' },
    { id: 'cream_paper',     name: '奶油米白',   hex: '#f5ebd6' },
    { id: 'wisteria_purple', name: '紫藤暮紫',   hex: '#9d84b8' },
    { id: 'vermilion_red',   name: '鸟居朱红',   hex: '#d95848' },
    { id: 'slate_charcoal',  name: '墨影炭灰',   hex: '#626870' },
  ];

  const GROUP_LABELS = {
    foliage:    '绿叶植栽',
    teal:       '碧水松石',
    blue:       '晴空蓝调',
    violet:     '紫藤暮色',
    rose:       '花瓣粉红',
    terracotta: '陶土红韵',
    gold_light: '暖光金杏',
    warm_wood:  '暖木砖褐',
    dark_wood:  '深木胡桃',
    cream:      '亮纸云白',
    cool_stone: '雾灰蓝石',
    charcoal:   '深影墨炭',
  };

  const IS_LITTLE_ENDIAN = new Uint8Array(new Uint32Array([0x01020304]).buffer)[0] === 0x04;
  const rgbCache = new Map();
  const packedColorCache = new Map();

  function hexToRgb(hex) {
    if (rgbCache.has(hex)) return rgbCache.get(hex);
    const clean = String(hex || '#6fa36d').replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    const out = [r, g, b];
    rgbCache.set(hex, out);
    return out;
  }

  function packRgba(r, g, b, a = 255) {
    if (IS_LITTLE_ENDIAN) {
      return (((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
    }
    return (((r & 255) << 24) | ((g & 255) << 16) | ((b & 255) << 8) | (a & 255)) >>> 0;
  }

  function hexToPacked32(hex, a = 255) {
    const key = `${hex}:${a}`;
    if (packedColorCache.has(key)) return packedColorCache.get(key);
    const [r, g, b] = hexToRgb(hex);
    const val = packRgba(r, g, b, a);
    packedColorCache.set(key, val);
    return val;
  }

  function rgbToHsl(r, g, b) {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    let h = 0, s = 0;
    const l = (max + min) * 0.5;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h /= 6;
    }
    return [h * 360, s, l];
  }

  function rgbToLab(r, g, b) {
    let rn = r / 255, gn = g / 255, bn = b / 255;
    rn = rn > 0.04045 ? Math.pow((rn + 0.055) / 1.055, 2.4) : rn / 12.92;
    gn = gn > 0.04045 ? Math.pow((gn + 0.055) / 1.055, 2.4) : gn / 12.92;
    bn = bn > 0.04045 ? Math.pow((bn + 0.055) / 1.055, 2.4) : bn / 12.92;
    const x = (rn * 0.4124 + gn * 0.3576 + bn * 0.1805) / 0.95047;
    const y = (rn * 0.2126 + gn * 0.7152 + bn * 0.0722) / 1.00000;
    const z = (rn * 0.0193 + gn * 0.1192 + bn * 0.9505) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fx = f(x), fy = f(y), fz = f(z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }

  const PALETTE_LAB = MORANDI_PALETTE.map((p) => {
    const [r, g, b] = hexToRgb(p.hex);
    return { swatch: p, lab: rgbToLab(r, g, b), hsl: rgbToHsl(r, g, b) };
  });

  function findClosestSwatch(hintHex) {
    if (!hintHex) return MORANDI_PALETTE[0];
    const [r, g, b] = hexToRgb(hintHex);
    const [L, a, bb] = rgbToLab(r, g, b);
    const [h, s] = rgbToHsl(r, g, b);
    // Lift shaded foliage/wood/blue hints in L so dark leaves map to Lush Leaf Green instead of charcoal
    const chroma = Math.hypot(a, bb);
    const adjL = L < 48 && chroma > 8 ? 48 + (L / 48) * 14 : L;
    let best = PALETTE_LAB[0].swatch;
    let bestD = Infinity;
    for (let i = 0; i < PALETTE_LAB.length; i++) {
      const entry = PALETTE_LAB[i];
      const [pL, pa, pb] = entry.lab;
      let d = (adjL - pL) * (adjL - pL) * 0.55 + (a - pa) * (a - pa) * 1.6 + (bb - pb) * (bb - pb) * 1.6;
      if (entry.swatch.id === 'slate_charcoal' && s > 0.16) d += 180;
      if (entry.swatch.id === 'leaf_green' && s >= 0.14 && h >= 58 && h <= 162) d *= 0.68;
      if (d < bestD) { bestD = d; best = entry.swatch; }
    }
    return best;
  }

  // Per-zone semantic material/hue family classifier for `🌿 同类连涂` (Group Fill)
  function classifyRegionGroup(hintHex) {
    if (!hintHex) return 'cream';
    const [r, g, b] = hexToRgb(hintHex);
    const [h, s, l] = rgbToHsl(r, g, b);
    if (s >= 0.14 && h >= 58 && h <= 162) return 'foliage';
    if (s >= 0.14 && h > 162 && h <= 202) return 'teal';
    if (s >= 0.12 && h > 202 && h <= 252) return 'blue';
    if (s >= 0.10 && h > 252 && h <= 318) return 'violet';
    if (s >= 0.12 && (h > 318 || h <= 16)) return l > 0.62 ? 'rose' : 'terracotta';
    if (l >= 0.80 && s < 0.45) return 'cream';
    if (s >= 0.16 && h > 16 && h < 58) {
      if (l >= 0.68) return 'gold_light';
      if (l >= 0.44) return 'warm_wood';
      return 'dark_wood';
    }
    if (l < 0.44) return 'charcoal';
    if (l < 0.68) return 'cool_stone';
    return 'cream';
  }

  const BRUSH_SIZES = [
    { id: 'sm', label: '细', r: 10 },
    { id: 'md', label: '中', r: 22 },
    { id: 'lg', label: '粗', r: 38 },
  ];

  /* --------------------------------------------------------------------------
   * 4 Full Surprise Artworks with Shared-Vertex 8-Zone Seamless Topologies
   * Every interior edge is shared by exactly 2 zones => 100.0% coverage, 0 gaps!
   * -------------------------------------------------------------------------- */
  const ARTWORKS = [
    {
      id: 'bluecat',
      icon: '🐱',
      shortTitle: '8.7kg 蓝猫书房',
      title: '8.7kg 蓝猫的植物书房',
      ink: '/arcade/art/sg-cat-ink.webp',
      color: '/arcade/art/sg-cat-color.webp',
      lineart: '/arcade/art/sg-cat-lineart.png',
      verts: {
        TL: [0, 0],     T1: [0.22, 0],    T2: [0.73, 0],    TR: [1, 0],
        L1: [0, 0.63],  BL: [0, 1],       B1: [0.35, 1],    B2: [0.82, 1], BR: [1, 1],
        A1: [0.22, 0.25], A2: [0.38, 0.26], A3: [0.64, 0.25], A4: [0.73, 0.24], A5: [0.90, 0.25],
        A6: [0.89, 0.55],
        C1: [0.22, 0.62], C2: [0.37, 0.61], C3: [0.37, 0.82], C3M: [0.50, 0.84],
        C4: [0.64, 0.77], C5: [0.83, 0.76],
      },
      zones: [
        { id: 'window',          icon: '🪟', title: '拱形阳光花窗',   subCount: 6, anchor: [0.11, 0.34], particle: 'petal',   motif: [329.63, 440, 554.37, 659.25], loop: ['TL', 'T1', 'A1', 'C1', 'L1'] },
        { id: 'skylight',        icon: '🌌', title: '星空穹顶花藤',   subCount: 6, anchor: [0.49, 0.12], particle: 'star',    motif: [392.00, 493.88, 587.33, 783.99], loop: ['T1', 'T2', 'A4', 'A3', 'A2', 'A1'] },
        { id: 'postcards',       icon: '🖼️', title: '水彩明信片墙',   subCount: 5, anchor: [0.30, 0.43], particle: 'gold',    motif: [293.66, 369.99, 440, 587.33], loop: ['A1', 'A2', 'C2', 'C1'] },
        { id: 'coffee_cam',      icon: '☕', title: '复古相机与手冲壶', subCount: 6, anchor: [0.20, 0.78], particle: 'gold',    motif: [349.23, 440, 523.25, 698.46], loop: ['L1', 'C1', 'C2', 'C3', 'B1', 'BL'] },
        { id: 'bluecat_hero',    icon: '🐱', title: '8.7kg 蓝猫本尊', subCount: 7, anchor: [0.50, 0.54], particle: 'gold',    motif: [440, 554.37, 659.25, 880], loop: ['A2', 'A3', 'C4', 'C3M', 'C3', 'C2'] },
        { id: 'desk_camellia',   icon: '🌺', title: '雕花木书桌与茶花', subCount: 6, anchor: [0.60, 0.90], particle: 'petal',   motif: [329.63, 392, 493.88, 659.25], loop: ['C3', 'C3M', 'C4', 'C5', 'B2', 'B1'] },
        { id: 'bookshelf_kirby', icon: '⭐', title: '书架与星之卡比', subCount: 6, anchor: [0.77, 0.51], particle: 'star',    motif: [369.99, 440, 587.33, 739.99], loop: ['A3', 'A4', 'A5', 'A6', 'C5', 'C4'] },
        { id: 'guitar_lights',   icon: '🎸', title: '民谣吉他与暖灯串', subCount: 7, anchor: [0.91, 0.76], particle: 'firefly', motif: [293.66, 440, 587.33, 880], loop: ['T2', 'TR', 'BR', 'B2', 'C5', 'A6', 'A5', 'A4'] },
      ],
    },
    {
      id: 'calgary',
      icon: '🏔️',
      shortTitle: '卡尔加里极光',
      title: '卡尔加里与班夫极光秘境',
      ink: '/arcade/art/sg-calgary-ink.webp',
      color: '/arcade/art/sg-calgary-color.webp',
      lineart: '/arcade/art/sg-calgary-lineart.png',
      verts: {
        TL: [0, 0],     TR: [1, 0],
        L1: [0, 0.20],  L2: [0, 0.42],   L3: [0, 0.67],  BL: [0, 1],
        R1: [1, 0.28],  R2: [1, 0.47],   BR: [1, 1],
        B1: [0.33, 1],  B2: [0.47, 1],   B3: [0.78, 1],
        M1: [0.24, 0.27], M2: [0.52, 0.31], M3: [0.74, 0.30],
        N1: [0.28, 0.44], N2: [0.32, 0.54], N3: [0.72, 0.52], N4: [0.76, 0.50],
        K1: [0.25, 0.66], K2: [0.47, 0.72], K3: [0.76, 0.71],
      },
      zones: [
        { id: 'aurora',    icon: '🌌', title: '翠金极光夜空',     subCount: 7, anchor: [0.50, 0.14], particle: 'aurora',  motif: [329.63, 440, 587.33, 783.99], loop: ['TL', 'TR', 'R1', 'M3', 'M2', 'M1', 'L1'] },
        { id: 'rockies',   icon: '🏔️', title: '雪顶落基山脉',     subCount: 6, anchor: [0.44, 0.39], particle: 'star',    motif: [293.66, 369.99, 440, 587.33], loop: ['L1', 'M1', 'M2', 'M3', 'N3', 'N2', 'N1', 'L2'] },
        { id: 'cabin',     icon: '🏡', title: '林间发光木屋',     subCount: 5, anchor: [0.15, 0.54], particle: 'firefly', motif: [349.23, 440, 523.25, 659.25], loop: ['L2', 'N1', 'N2', 'K1', 'L3'] },
        { id: 'boardwalk', icon: '🌿', title: '野花木栈道',       subCount: 6, anchor: [0.17, 0.83], particle: 'petal',   motif: [392.00, 493.88, 587.33, 783.99], loop: ['L3', 'K1', 'B1', 'BL'] },
        { id: 'lake',      icon: '💎', title: '冰川翡翠镜湖',     subCount: 7, anchor: [0.47, 0.63], particle: 'aurora',  motif: [440, 554.37, 659.25, 880], loop: ['N2', 'N3', 'N4', 'K3', 'K2', 'B2', 'B1', 'K1'] },
        { id: 'canoe',     icon: '🛶', title: '湖心木舟与码头',   subCount: 6, anchor: [0.61, 0.84], particle: 'gold',    motif: [329.63, 392, 493.88, 659.25], loop: ['K2', 'K3', 'B3', 'B2'] },
        { id: 'skyline',   icon: '🗼', title: '卡尔加里远景天际线', subCount: 5, anchor: [0.85, 0.38], particle: 'star',    motif: [369.99, 440, 587.33, 739.99], loop: ['M3', 'R1', 'R2', 'N4', 'N3'] },
        { id: 'stage',     icon: '🎸', title: '湖畔吉他灯串舞台', subCount: 6, anchor: [0.89, 0.74], particle: 'firefly', motif: [293.66, 440, 587.33, 880], loop: ['N4', 'R2', 'BR', 'B3', 'K3'] },
      ],
    },
    {
      id: 'kyoto',
      icon: '🎆',
      shortTitle: '京都鸟居花火',
      title: '京都与福冈夏夜鸟居花火',
      ink: '/arcade/art/sg-kyoto-ink.webp',
      color: '/arcade/art/sg-kyoto-color.webp',
      lineart: '/arcade/art/sg-kyoto-lineart.png',
      verts: {
        TL: [0, 0],     T1: [0.29, 0],   T2: [0.69, 0],   TR: [1, 0],
        L1: [0, 0.26],  L2: [0, 0.65],   BL: [0, 1],
        R1: [1, 0.46],  BR: [1, 1],
        B1: [0.43, 1],  B2: [0.75, 1],
        P1: [0.28, 0.26], P2: [0.38, 0.36], P3: [0.68, 0.33], P4: [0.74, 0.50],
        Q1: [0.38, 0.64], Q2: [0.44, 0.72], Q3: [0.74, 0.70],
      },
      zones: [
        { id: 'fireworks', icon: '🎆', title: '璀璨菊花烟火夜空', subCount: 7, anchor: [0.48, 0.19], particle: 'star',    motif: [440, 554.37, 659.25, 880], loop: ['T1', 'T2', 'P3', 'P2', 'P1'] },
        { id: 'lanterns',  icon: '🏮', title: '紫藤与红叶灯笼',   subCount: 5, anchor: [0.14, 0.14], particle: 'maple',   motif: [369.99, 440, 587.33, 739.99], loop: ['TL', 'T1', 'P1', 'L1'] },
        { id: 'pagoda',    icon: '🏯', title: '京都木屋与五重塔', subCount: 6, anchor: [0.19, 0.46], particle: 'maple',   motif: [293.66, 369.99, 440, 587.33], loop: ['L1', 'P1', 'P2', 'Q1', 'L2'] },
        { id: 'koipond',   icon: '🎏', title: '锦鲤荷塘石桥',     subCount: 6, anchor: [0.21, 0.81], particle: 'petal',   motif: [329.63, 440, 493.88, 659.25], loop: ['L2', 'Q1', 'Q2', 'B1', 'BL'] },
        { id: 'torii',     icon: '⛩️', title: '海上朱红鸟居',     subCount: 6, anchor: [0.58, 0.52], particle: 'gold',    motif: [349.23, 440, 523.25, 698.46], loop: ['P2', 'P3', 'P4', 'Q3', 'Q2', 'Q1'] },
        { id: 'waves',     icon: '🌊', title: '涌动浪花与彼岸花', subCount: 6, anchor: [0.58, 0.86], particle: 'aurora',  motif: [392.00, 493.88, 587.33, 783.99], loop: ['Q2', 'Q3', 'B2', 'B1'] },
        { id: 'eaves',     icon: '🎐', title: '海景茶室风铃檐',   subCount: 6, anchor: [0.84, 0.25], particle: 'firefly', motif: [329.63, 392, 493.88, 659.25], loop: ['T2', 'TR', 'R1', 'P4', 'P3'] },
        { id: 'teahouse',  icon: '🍵', title: '紫阳花折扇茶席',   subCount: 6, anchor: [0.88, 0.74], particle: 'petal',   motif: [293.66, 440, 587.33, 880], loop: ['P4', 'R1', 'BR', 'B2', 'Q3'] },
      ],
    },
    {
      id: 'panoramic',
      icon: '🌿',
      shortTitle: '巴黎×冰岛画卷',
      title: '巴黎×冰岛世界秘境画卷',
      ink: '/arcade/art/secret-garden-ink.webp',
      color: '/arcade/art/secret-garden-color.webp',
      lineart: '/arcade/art/secret-garden-lineart.png',
      verts: {
        TL: [0, 0],     T1: [0.34, 0],   T2: [0.66, 0],   TR: [1, 0],
        L1: [0, 0.50],  BL: [0, 1],
        R1: [1, 0.50],  BR: [1, 1],
        B1: [0.33, 1],  B2: [0.52, 1],   B3: [0.67, 1],
        U1: [0.34, 0.36], U2: [0.66, 0.36],
        U3: [0.33, 0.50], U4: [0.67, 0.50],
        U5: [0.33, 0.67], U6: [0.52, 0.65], U7: [0.67, 0.61],
      },
      zones: [
        { id: 'alpine',     icon: '❄️', title: '冰岛雪峰与极光瀑布', subCount: 6, anchor: [0.17, 0.25], particle: 'aurora',  motif: [293.66, 369.99, 440, 587.33], loop: ['TL', 'T1', 'U1', 'U3', 'L1'] },
        { id: 'paris',      icon: '🗼', title: '云端铁塔与纸飞机',   subCount: 6, anchor: [0.50, 0.19], particle: 'star',    motif: [329.63, 440, 493.88, 659.25], loop: ['T1', 'T2', 'U2', 'U1'] },
        { id: 'kyoto_arch', icon: '⛩️', title: '京都红枫与鸟居',     subCount: 6, anchor: [0.83, 0.25], particle: 'maple',   motif: [369.99, 440, 587.33, 739.99], loop: ['T2', 'TR', 'R1', 'U4', 'U2'] },
        { id: 'cat_pillow', icon: '🐱', title: '8.7kg 蓝猫与花枕',   subCount: 7, anchor: [0.50, 0.51], particle: 'gold',    motif: [440, 554.37, 659.25, 880], loop: ['U1', 'U2', 'U4', 'U7', 'U6', 'U5', 'U3'] },
        { id: 'drone',      icon: '🚁', title: '花树无人机与风车',   subCount: 6, anchor: [0.17, 0.75], particle: 'petal',   motif: [392.00, 493.88, 587.33, 783.99], loop: ['L1', 'U3', 'U5', 'B1', 'BL'] },
        { id: 'cards',      icon: '🀄', title: '扑克牌与红中麻将',   subCount: 5, anchor: [0.43, 0.84], particle: 'gold',    motif: [329.63, 392, 493.88, 659.25], loop: ['U5', 'U6', 'B2', 'B1'] },
        { id: 'music_cam',  icon: '🎧', title: '旅途相机与音乐耳机', subCount: 5, anchor: [0.60, 0.82], particle: 'firefly', motif: [349.23, 440, 523.25, 698.46], loop: ['U6', 'U7', 'B3', 'B2'] },
        { id: 'lighthouse', icon: '🏮', title: '海岸灯塔与折纸船',   subCount: 6, anchor: [0.84, 0.75], particle: 'firefly', motif: [293.66, 440, 587.33, 880], loop: ['U4', 'R1', 'BR', 'B3', 'U7'] },
      ],
    },
  ];

  /* --------------------------------------------------------------------------
   * Computational Geometry: Shared Organic Edges + Lloyd-Relaxed Voronoi Cells
   * -------------------------------------------------------------------------- */
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  function isOuterEdge(p1, p2) {
    const eps = 1e-4;
    return (
      (Math.abs(p1[0]) < eps && Math.abs(p2[0]) < eps) ||
      (Math.abs(p1[0] - 1) < eps && Math.abs(p2[0] - 1) < eps) ||
      (Math.abs(p1[1]) < eps && Math.abs(p2[1]) < eps) ||
      (Math.abs(p1[1] - 1) < eps && Math.abs(p2[1] - 1) < eps)
    );
  }

  function buildCanonicalEdgePoints(artId, kA, kB, verts) {
    const forward = kA < kB;
    const key1 = forward ? kA : kB;
    const key2 = forward ? kB : kA;
    const p1 = verts[key1];
    const p2 = verts[key2];
    let pts;
    if (isOuterEdge(p1, p2)) {
      pts = [p1, p2];
    } else {
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const h1 = hashStr(`${artId}:${key1}:${key2}:a`);
      const h2 = hashStr(`${artId}:${key1}:${key2}:b`);
      // Gentle organic botanical curve (small enough to never self-intersect!)
      const amp = Math.min(0.011, len * 0.055) * (h1 < 0.5 ? 1 : -1);
      const wave = Math.min(0.005, len * 0.024) * (h2 < 0.5 ? 1 : -1);
      const steps = 6;
      pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const env = Math.sin(t * Math.PI);
        const off = env * amp + Math.sin(t * Math.PI * 2) * wave;
        const x = Math.max(0.002, Math.min(0.998, p1[0] + dx * t + nx * off));
        const y = Math.max(0.002, Math.min(0.998, p1[1] + dy * t + ny * off));
        pts.push(i === 0 ? p1 : (i === steps ? p2 : [x, y]));
      }
    }
    return forward ? pts : pts.slice().reverse();
  }

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function clipPolygonHalfPlane(poly, mx, my, nx, ny) {
    // Keep points where (p - m) . n <= 0
    if (!poly.length) return [];
    const out = [];
    const evalDist = (p) => (p[0] - mx) * nx + (p[1] - my) * ny;
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i];
      const prev = poly[(i + poly.length - 1) % poly.length];
      const dCur = evalDist(cur);
      const dPrev = evalDist(prev);
      const inCur = dCur <= 1e-9;
      const inPrev = dPrev <= 1e-9;
      if (inCur) {
        if (!inPrev) {
          const t = dPrev / (dPrev - dCur);
          out.push([prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t]);
        }
        out.push(cur);
      } else if (inPrev) {
        const t = dPrev / (dPrev - dCur);
        out.push([prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t]);
      }
    }
    return out;
  }

  function polyToPath2D(poly, w, h) {
    const p = new Path2D();
    if (!poly.length) return p;
    p.moveTo(poly[0][0] * w, poly[0][1] * h);
    for (let i = 1; i < poly.length; i++) {
      p.lineTo(poly[i][0] * w, poly[i][1] * h);
    }
    p.closePath();
    return p;
  }

  function buildZoneGeometry(art) {
    art.zones.forEach((z, zi) => {
      const poly = [];
      const loop = z.loop;
      for (let i = 0; i < loop.length; i++) {
        const kA = loop[i];
        const kB = loop[(i + 1) % loop.length];
        const seg = buildCanonicalEdgePoints(art.id, kA, kB, art.verts);
        for (let s = 0; s < seg.length - 1; s++) poly.push(seg[s]);
      }
      z.poly = poly;
      z.path2d = polyToPath2D(poly, MW, MH);

      // Compute bounding box
      let minX = 1, maxX = 0, minY = 1, maxY = 0;
      poly.forEach(([x, y]) => {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      });
      z.bbox = { minX, maxX, minY, maxY };

      // Dense deterministic interior samples for balanced Lloyd-relaxed Voronoi cells
      const samples = [];
      const gx = 26, gy = 20;
      for (let iy = 0; iy < gy; iy++) {
        const sy = minY + ((iy + 0.5) / gy) * (maxY - minY);
        for (let ix = 0; ix < gx; ix++) {
          const sx = minX + ((ix + 0.5) / gx) * (maxX - minX);
          if (pointInPoly(sx, sy, poly)) samples.push([sx, sy]);
        }
      }
      if (!samples.length) samples.push(z.anchor);

      // True centroid inside polygon
      let sumX = 0, sumY = 0;
      samples.forEach(([x, y]) => { sumX += x; sumY += y; });
      const meanX = sumX / samples.length;
      const meanY = sumY / samples.length;
      z.centroid = pointInPoly(meanX, meanY, poly) ? [meanX, meanY] : z.anchor;

      // Farthest-point deterministic seeding for K = 5..7 sub-regions
      const K = z.subCount || 6;
      const seeds = [];
      // Pick deterministic first seed offset slightly from centroid
      const firstIdx = Math.floor(hashStr(`${art.id}:${z.id}:seed0`) * samples.length);
      seeds.push(samples[firstIdx].slice());

      while (seeds.length < K) {
        let bestPt = samples[0];
        let bestDist = -1;
        for (let i = 0; i < samples.length; i++) {
          const pt = samples[i];
          let minD = Infinity;
          for (let j = 0; j < seeds.length; j++) {
            const d = Math.hypot((pt[0] - seeds[j][0]) * ASPECT, pt[1] - seeds[j][1]);
            if (d < minD) minD = d;
          }
          if (minD > bestDist) {
            bestDist = minD;
            bestPt = pt;
          }
        }
        seeds.push(bestPt.slice());
      }

      // 4 iterations of Lloyd relaxation inside the exact zone polygon
      for (let iter = 0; iter < 4; iter++) {
        const buckets = seeds.map(() => ({ sx: 0, sy: 0, pts: [] }));
        for (let i = 0; i < samples.length; i++) {
          const pt = samples[i];
          let bestIdx = 0, bestD = Infinity;
          for (let j = 0; j < seeds.length; j++) {
            const d = Math.hypot((pt[0] - seeds[j][0]) * ASPECT, pt[1] - seeds[j][1]);
            if (d < bestD) { bestD = d; bestIdx = j; }
          }
          buckets[bestIdx].sx += pt[0];
          buckets[bestIdx].sy += pt[1];
          buckets[bestIdx].pts.push(pt);
        }
        for (let j = 0; j < seeds.length; j++) {
          const b = buckets[j];
          if (!b.pts.length) continue;
          const nx = b.sx / b.pts.length;
          const ny = b.sy / b.pts.length;
          if (pointInPoly(nx, ny, poly)) {
            seeds[j] = [nx, ny];
          } else {
            // Snap to closest interior sample in bucket
            let closest = b.pts[0], cd = Infinity;
            for (const p of b.pts) {
              const d = Math.hypot((p[0] - nx) * ASPECT, p[1] - ny);
              if (d < cd) { cd = d; closest = p; }
            }
            seeds[j] = closest.slice();
          }
        }
      }

      // Compute exact Voronoi polygon cells in aspect-corrected space, then map back to [0,1]
      const cells = seeds.map((s, si) => {
        let vPoly = [
          [-0.08 * ASPECT, -0.08],
          [1.08 * ASPECT, -0.08],
          [1.08 * ASPECT, 1.08],
          [-0.08 * ASPECT, 1.08],
        ];
        const sx = s[0] * ASPECT, sy = s[1];
        for (let j = 0; j < seeds.length; j++) {
          if (j === si) continue;
          const ox = seeds[j][0] * ASPECT, oy = seeds[j][1];
          const mx = (sx + ox) * 0.5;
          const my = (sy + oy) * 0.5;
          vPoly = clipPolygonHalfPlane(vPoly, mx, my, ox - sx, oy - sy);
        }
        const normPoly = vPoly.map(([ax, ay]) => [ax / ASPECT, ay]);
        // Find interior samples belonging to this cell (for brush hit-coverage & visual dot placement)
        const cellSamples = samples.filter((pt) => {
          let bestIdx = 0, bestD = Infinity;
          for (let j = 0; j < seeds.length; j++) {
            const d = Math.hypot((pt[0] - seeds[j][0]) * ASPECT, pt[1] - seeds[j][1]);
            if (d < bestD) { bestD = d; bestIdx = j; }
          }
          return bestIdx === si;
        });
        let cx = s[0], cy = s[1];
        if (cellSamples.length) {
          let tx = 0, ty = 0;
          cellSamples.forEach(([x, y]) => { tx += x; ty += y; });
          tx /= cellSamples.length; ty /= cellSamples.length;
          if (pointInPoly(tx, ty, poly)) { cx = tx; cy = ty; }
        }
        return {
          idx: si,
          seed: s,
          center: [cx, cy],
          poly: normPoly,
          path2d: polyToPath2D(normPoly, MW, MH),
          samples: cellSamples,
        };
      });

      z.cells = cells;

      // Deterministic diamond star glint anchors strictly inside the zone polygon
      const glints = [];
      for (let g = 0; g < 6; g++) {
        const pick = samples[Math.floor(hashStr(`${art.id}:${z.id}:glint:${g}`) * samples.length)] || z.centroid;
        glints.push({
          nx: pick[0],
          ny: pick[1],
          size: 5.5 + ((g * 13 + zi * 7) % 6),
          speed: 1.5 + ((g * 11 + zi * 5) % 9) * 0.14,
          phase: zi * 1.3 + g * 1.09,
        });
      }
      z.glints = glints;
    });
  }

  ARTWORKS.forEach(buildZoneGeometry);

  /* --------------------------------------------------------------------------
   * Audio Engine: Celestial Golden Shimmer vs. Crisp Matte Palette Tap / Brush
   * -------------------------------------------------------------------------- */
  let sfxOn = true, actx = null, echo = null, noiseBuf = null;
  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const d = actx.createDelay(1.0), fb = actx.createGain(), wet = actx.createGain();
        d.delayTime.value = 0.28; fb.gain.value = 0.36; wet.gain.value = 0.35;
        d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(actx.destination);
        echo = d;
        const len = Math.floor(actx.sampleRate * 0.22);
        noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      }
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      return { c: actx, e: echo };
    } catch {
      return null;
    }
  }

  function playTone(freq, vol = 0.08, dur = 1.6, delay = 0, type = 'sine', useEcho = true) {
    const a = getAudio(); if (!a) return;
    const t = a.c.currentTime + delay;
    const o1 = a.c.createOscillator(), o2 = a.c.createOscillator();
    const g = a.c.createGain(), g2 = a.c.createGain();
    o1.type = type; o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    g2.gain.value = 0.16;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(a.c.destination);
    if (useEcho && a.e) g.connect(a.e);
    o1.start(t); o2.start(t);
    o1.stop(t + dur + 0.04); o2.stop(t + dur + 0.04);
  }

  function playGoldBloomChord(notes, isGrand) {
    notes.forEach((f, i) => playTone(f, isGrand ? 0.095 : 0.078, isGrand ? 2.6 : 1.9, i * 0.075, 'sine', true));
    notes.forEach((f, i) => playTone(f * 2, isGrand ? 0.05 : 0.036, 2.2, 0.11 + i * 0.07, 'sine', true));
    if (isGrand) playTone(notes[notes.length - 1] * 2.5, 0.038, 2.5, 0.4, 'sine', true);
  }

  function playWrongNudge() {
    playTone(235, 0.075, 0.28, 0, 'triangle', false);
    playTone(196, 0.07, 0.36, 0.09, 'triangle', false);
  }

  function playEnterManualSfx() {
    playTone(293.66, 0.07, 0.2, 0, 'triangle', false);
    playTone(246.94, 0.07, 0.22, 0.1, 'triangle', false);
    playTone(220.0, 0.08, 0.38, 0.2, 'triangle', false);
  }

  const FILL_NOTES = [329.63, 369.99, 440, 493.88, 554.37, 587.33];
  function playMatteFillPop(stepIdx) {
    // Warm, calm, dry ceramic-marimba tap — zero reverb shimmer!
    const f = FILL_NOTES[stepIdx % FILL_NOTES.length];
    playTone(f, 0.068, 0.16, 0, 'triangle', false);
  }

  function playBrushWhisper() {
    const a = getAudio(); if (!a || !noiseBuf) return;
    const t = a.c.currentTime;
    const src = a.c.createBufferSource();
    src.buffer = noiseBuf;
    const bp = a.c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450 + Math.random() * 650, t);
    bp.Q.value = 1.9;
    const g = a.c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.04, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    src.connect(bp); bp.connect(g); g.connect(a.c.destination);
    src.start(t, Math.random() * 0.1, 0.07);
  }

  function playMatteLockStamp() {
    playTone(349.23, 0.075, 0.14, 0, 'triangle', false);
    playTone(440.0, 0.078, 0.22, 0.09, 'triangle', false);
  }

  /* --------------------------------------------------------------------------
   * Quiz Engine Helper (Unified window.LJQuizCore 72-Question Bank)
   * -------------------------------------------------------------------------- */
  function createQuizSession() {
    if (window.LJQuizCore && typeof window.LJQuizCore.createSession === 'function') {
      return window.LJQuizCore.createSession({
        gameId: 'secret-garden',
        gameName: '🌿 阿蓝的秘密花园',
      });
    }
    // Defensive fallback if LJQuizCore hasn't been attached
    const bank = Array.isArray(window.LJ_TRIVIA_BANK) && window.LJ_TRIVIA_BANK.length
      ? window.LJ_TRIVIA_BANK
      : [{
          id: 1, category: '关于阿蓝', q: '我的本科是在哪座城市读的？',
          options: ['广州', '成都', '伦敦', '我不知道 / 谁在乎'],
          answer: 1, idkIndex: 3, difficulty: 'easy', audience: 'casual',
          fact: '本科是在成都读的', roast: '电子科大四年，成都胃就是这么练出来的。',
        }];
    let idx = 0;
    const rightList = [], wrongList = [], idkList = [], history = [];
    return {
      next() { const q = bank[idx % bank.length]; idx++; return q; },
      record(q, chosenIndex, roulette) {
        const isIdk = chosenIndex === q.idkIndex;
        const isRight = !isIdk && chosenIndex === q.answer;
        if (isRight) rightList.push(q);
        else if (isIdk) idkList.push(q);
        else wrongList.push(q);
        history.push({ q, chosenIndex, isRight, isIdk, roulette });
      },
      getStats() {
        const total = history.length, right = rightList.length, wrong = wrongList.length, idk = idkList.length;
        const accuracy = total ? Math.round((right / total) * 100) : 0;
        return { total, right, wrong, idk, accuracy, allIdk: total > 0 && idk === total, maxStreak: right, rightList, wrongList, idkList };
      },
      reset() { idx = 0; rightList.length = 0; wrongList.length = 0; idkList.length = 0; history.length = 0; },
    };
  }

  function escapeHtml(s) {
    if (window.LJQuizCore && typeof window.LJQuizCore.escapeHtml === 'function') {
      return window.LJQuizCore.escapeHtml(s);
    }
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderDiffPill(diff) {
    if (window.LJQuizCore && typeof window.LJQuizCore.renderDiffPill === 'function') {
      return window.LJQuizCore.renderDiffPill(diff);
    }
    const lbl = diff === 'hard' ? '高难🔥 · 铁粉' : (diff === 'easy' ? '初级 · 破冰' : '中级 · 熟人');
    return `<span class="ljq-diff-pill ljq-diff-${diff || 'medium'}">${lbl}</span>`;
  }

  /* --------------------------------------------------------------------------
   * Gallery Persistent Summary & Per-Artwork Live State
   * -------------------------------------------------------------------------- */
  function loadGallerySummary() {
    try { return JSON.parse(localStorage.getItem(GALLERY_LS_KEY) || '{}'); } catch { return {}; }
  }
  function saveGallerySummary(artId, data) {
    const all = loadGallerySummary();
    all[artId] = Object.assign({}, all[artId], data);
    try { localStorage.setItem(GALLERY_LS_KEY, JSON.stringify(all)); } catch {}
  }

  const imageCache = new Map();
  function ensureArtImages(art) {
    const metaLineartUrl = regionsMeta && regionsMeta[art.id] && regionsMeta[art.id].lineartUrl;
    const lineartSrc = metaLineartUrl || art.lineart;
    if (imageCache.has(art.id)) {
      const existing = imageCache.get(art.id);
      if (lineartSrc && existing.lineartSrc !== lineartSrc) {
        existing.lineartSrc = lineartSrc;
        existing.lineartReady = false;
        existing.lineartFailed = false;
        existing.lineart.src = lineartSrc;
      }
      return existing;
    }
    const entry = {
      ink: new Image(),
      color: new Image(),
      lineart: new Image(),
      lineartSrc: lineartSrc || '',
      inkReady: false,
      colorReady: false,
      lineartReady: false,
      lineartFailed: false,
    };
    imageCache.set(art.id, entry);
    const check = () => {
      if (currentArtId === art.id) {
        matteCacheDirty = true;
        if (entry.inkReady && entry.colorReady && typeof ctx !== 'undefined' && ctx) {
          renderFrame(0.016);
        }
      }
    };
    entry.ink.onload = () => { entry.inkReady = true; check(); };
    entry.color.onload = () => { entry.colorReady = true; check(); };
    entry.lineart.onload = () => { entry.lineartReady = true; check(); };
    entry.lineart.onerror = () => { entry.lineartFailed = true; check(); };
    entry.ink.src = art.ink;
    entry.color.src = art.color;
    if (lineartSrc) entry.lineart.src = lineartSrc;
    return entry;
  }

  /* --------------------------------------------------------------------------
   * V6 High-Precision 1000×562 Region Map Loader, O(1) Index & Material Grouping
   * -------------------------------------------------------------------------- */
  let regionsMeta = null;
  let regionsMetaFailed = false;
  let regionsMetaPromise = null;
  const regionMapCache = new Map(); // artId -> decoded region map entry

  function loadRegionsMeta() {
    if (regionsMetaPromise) return regionsMetaPromise;
    regionsMetaPromise = fetch(REGIONS_META_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!json || typeof json !== 'object') throw new Error('Invalid regions metadata');
        regionsMeta = json;
        // Sync any updated lineartUrl from metadata & decode active artwork immediately
        const curArt = ARTWORKS.find(a => a.id === currentArtId);
        if (curArt) {
          ensureArtImages(curArt);
          ensureRegionMap(curArt);
        }
        return json;
      })
      .catch(() => {
        regionsMetaFailed = true;
        regionMapCache.forEach((entry) => {
          if (!entry.ready) {
            entry.loading = false;
            entry.failed = true;
          }
        });
        if (typeof renderDock === 'function') renderDock();
        return null;
      });
    return regionsMetaPromise;
  }

  function decodeRegionMapImage(art, meta, img, entry) {
    try {
      const rw = meta.w || img.naturalWidth || 1000;
      const rh = meta.h || img.naturalHeight || 562;
      const total = rw * rh;

      const decCanvas = document.createElement('canvas');
      decCanvas.width = rw;
      decCanvas.height = rh;
      const decCtx = decCanvas.getContext('2d', { willReadFrequently: true });
      decCtx.imageSmoothingEnabled = false;
      decCtx.drawImage(img, 0, 0, rw, rh);
      const data = decCtx.getImageData(0, 0, rw, rh).data;

      const regIds = new Uint16Array(total);
      const zoneIds = new Uint8Array(total);
      let maxId = 0;

      for (let p = 0, i = 0; p < total; p++, i += 4) {
        const rid = data[i] + (data[i + 1] << 8);
        regIds[p] = rid;
        zoneIds[p] = data[i + 2];
        if (rid > maxId) maxId = rid;
      }

      const counts = new Int32Array(maxId + 1);
      const sumX = new Float64Array(maxId + 1);
      const sumY = new Float64Array(maxId + 1);
      const minX = new Int32Array(maxId + 1).fill(rw);
      const maxX = new Int32Array(maxId + 1).fill(0);
      const minY = new Int32Array(maxId + 1).fill(rh);
      const maxY = new Int32Array(maxId + 1).fill(0);

      for (let y = 0; y < rh; y++) {
        const rowOff = y * rw;
        for (let x = 0; x < rw; x++) {
          const rid = regIds[rowOff + x];
          if (rid === 0) continue;
          counts[rid]++;
          sumX[rid] += x;
          sumY[rid] += y;
          if (x < minX[rid]) minX[rid] = x;
          if (x > maxX[rid]) maxX[rid] = x;
          if (y < minY[rid]) minY[rid] = y;
          if (y > maxY[rid]) maxY[rid] = y;
        }
      }

      // Build contiguous pixel index lists per regionId (O(area) zero-GC painting!)
      const offsets = new Int32Array(maxId + 2);
      for (let id = 1; id <= maxId; id++) {
        offsets[id + 1] = offsets[id] + counts[id];
      }
      const pixelList = new Int32Array(offsets[maxId + 1]);
      const writeCur = offsets.slice();

      // Count boundary pixels per regionId in parallel for crisp O(perimeter) silhouette hover!
      const borderCounts = new Int32Array(maxId + 1);
      for (let y = 0; y < rh; y++) {
        const rowOff = y * rw;
        for (let x = 0; x < rw; x++) {
          const p = rowOff + x;
          const rid = regIds[p];
          if (rid === 0) continue;
          pixelList[writeCur[rid]++] = p;
          if (
            x === 0 || x === rw - 1 || y === 0 || y === rh - 1 ||
            regIds[p - 1] !== rid || regIds[p + 1] !== rid ||
            regIds[p - rw] !== rid || regIds[p + rw] !== rid
          ) {
            borderCounts[rid]++;
          }
        }
      }

      const borderOffsets = new Int32Array(maxId + 2);
      for (let id = 1; id <= maxId; id++) {
        borderOffsets[id + 1] = borderOffsets[id] + borderCounts[id];
      }
      const borderPixels = new Int32Array(borderOffsets[maxId + 1]);
      const bCur = borderOffsets.slice();
      for (let y = 0; y < rh; y++) {
        const rowOff = y * rw;
        for (let x = 0; x < rw; x++) {
          const p = rowOff + x;
          const rid = regIds[p];
          if (rid === 0) continue;
          if (
            x === 0 || x === rw - 1 || y === 0 || y === rh - 1 ||
            regIds[p - 1] !== rid || regIds[p + 1] !== rid ||
            regIds[p - rw] !== rid || regIds[p + rw] !== rid
          ) {
            borderPixels[bCur[rid]++] = p;
          }
        }
      }

      // Compute guaranteed-interior dot anchor (never stuck at (0,0) or outside C-shapes!)
      function computeInteriorDot(rid) {
        const cnt = counts[rid];
        if (!cnt) return [0.5, 0.5];
        const x0 = minX[rid], x1 = maxX[rid], y0 = minY[rid], y1 = maxY[rid];
        const mx = Math.round(sumX[rid] / cnt);
        const my = Math.round(sumY[rid] / cnt);
        const isSolidInterior = (px, py) => {
          if (px < 6 || px > rw - 7 || py < 6 || py > rh - 7) return false;
          const p = py * rw + px;
          return regIds[p] === rid &&
            regIds[p - 2] === rid && regIds[p + 2] === rid &&
            regIds[p - 2 * rw] === rid && regIds[p + 2 * rw] === rid;
        };
        if (isSolidInterior(mx, my)) {
          return [(mx + 0.5) / rw, (my + 0.5) / rh];
        }
        // Scan up to 7 evenly spaced rows across bbox for the longest contiguous interior run
        let bestLen = -1, bestX = mx, bestY = my;
        const rows = 7;
        for (let step = 1; step <= rows; step++) {
          const sy = Math.min(rh - 1, Math.max(0, Math.round(y0 + ((y1 - y0) * step) / (rows + 1))));
          const rOff = sy * rw;
          let runStart = -1;
          for (let x = x0; x <= x1 + 1; x++) {
            const inside = x <= x1 && regIds[rOff + x] === rid;
            if (inside) {
              if (runStart < 0) runStart = x;
            } else if (runStart >= 0) {
              const runEnd = x - 1;
              const runLen = runEnd - runStart + 1;
              const midX = (runStart + runEnd) >> 1;
              // Prefer runs whose center sits comfortably away from outer canvas frame
              const edgeMargin = Math.min(midX, rw - 1 - midX, sy, rh - 1 - sy);
              const score = runLen + (edgeMargin >= 10 ? 18 : edgeMargin * 1.4);
              if (score > bestLen) {
                bestLen = score;
                bestX = midX;
                bestY = sy;
              }
              runStart = -1;
            }
          }
        }
        if (bestLen > 0) {
          return [
            Math.max(0.015, Math.min(0.985, (bestX + 0.5) / rw)),
            Math.max(0.02, Math.min(0.98, (bestY + 0.5) / rh)),
          ];
        }
        const midP = pixelList[(offsets[rid] + offsets[rid + 1]) >> 1];
        return [((midP % rw) + 0.5) / rw, (((midP / rw) | 0) + 0.5) / rh];
      }

      const regionsById = new Array(maxId + 1);
      const zones = art.zones.map(() => []);
      const zoneGroups = art.zones.map(() => new Map());
      const zoneTotalAreas = new Float64Array(art.zones.length);
      const metaZones = Array.isArray(meta.zones) ? meta.zones : [];

      for (let zi = 0; zi < art.zones.length; zi++) {
        const list = Array.isArray(metaZones[zi]) ? metaZones[zi] : [];
        const gMap = zoneGroups[zi];
        for (let k = 0; k < list.length; k++) {
          const item = list[k];
          const rid = item.id;
          if (!rid || rid > maxId || !counts[rid]) continue;
          const area = counts[rid];
          const [dotX, dotY] = computeInteriorDot(rid);
          // Evenly sample up to 16 interior points in 1600x900 space for fast brush hit-testing
          const start = offsets[rid], end = offsets[rid + 1];
          const step = Math.max(1, Math.floor((end - start) / 16));
          const samples = [];
          for (let s = start; s < end && samples.length < 16; s += step) {
            const p = pixelList[s];
            samples.push([((p % rw) + 0.5) * (MW / rw), (((p / rw) | 0) + 0.5) * (MH / rh)]);
          }
          const hintHex = item.hint || '#7c96ad';
          const groupKey = classifyRegionGroup(hintHex);
          const regObj = {
            id: rid,
            zoneIdx: zi,
            area,
            hint: hintHex,
            swatch: findClosestSwatch(hintHex),
            groupKey,
            groupLabel: GROUP_LABELS[groupKey] || '同类景物',
            bbox: [minX[rid], minY[rid], maxX[rid], maxY[rid]],
            dotX,
            dotY,
            samples,
          };
          regionsById[rid] = regObj;
          zones[zi].push(regObj);
          zoneTotalAreas[zi] += area;
          if (!gMap.has(groupKey)) gMap.set(groupKey, []);
          gMap.get(groupKey).push(regObj);
        }
        // Largest scenic objects first (optimal for dot de-cluttering & default hint targeting)
        zones[zi].sort((a, b) => b.area - a.area);
      }

      entry.w = rw;
      entry.h = rh;
      entry.maxId = maxId;
      entry.regIds = regIds;
      entry.zoneIds = zoneIds;
      entry.offsets = offsets;
      entry.pixelList = pixelList;
      entry.borderOffsets = borderOffsets;
      entry.borderPixels = borderPixels;
      entry.regionsById = regionsById;
      entry.zones = zones;
      entry.zoneGroups = zoneGroups;
      entry.zoneTotalAreas = zoneTotalAreas;
      entry.ready = true;
      entry.loading = false;
      entry.failed = false;

      if (currentArtId === art.id) {
        matteCacheDirty = true;
        if (typeof renderDock === 'function') renderDock();
        if (typeof ctx !== 'undefined' && ctx) renderFrame(0.016);
      }
    } catch {
      entry.loading = false;
      entry.failed = true;
      if (currentArtId === art.id && typeof renderDock === 'function') renderDock();
    }
  }

  function ensureRegionMap(art) {
    let entry = regionMapCache.get(art.id);
    if (entry && (entry.ready || entry.loading || entry.failed)) {
      return entry;
    }
    if (!entry) {
      entry = { ready: false, loading: false, failed: false, started: false };
      regionMapCache.set(art.id, entry);
    }
    if (regionsMetaFailed) {
      entry.failed = true;
      return entry;
    }
    entry.loading = true;

    const startDecode = (metaRoot) => {
      if (entry.started || entry.ready || entry.failed) return;
      const meta = metaRoot && metaRoot[art.id];
      if (!meta || !meta.mapUrl) {
        entry.loading = false;
        entry.failed = true;
        if (currentArtId === art.id && typeof renderDock === 'function') renderDock();
        return;
      }
      entry.started = true;
      const img = new Image();
      img.onload = () => decodeRegionMapImage(art, meta, img, entry);
      img.onerror = () => {
        entry.loading = false;
        entry.failed = true;
        if (currentArtId === art.id && typeof renderDock === 'function') renderDock();
      };
      img.src = meta.mapUrl;
    };

    if (regionsMeta) {
      startDecode(regionsMeta);
    } else {
      loadRegionsMeta().then((m) => { if (m) startDecode(m); });
    }
    return entry;
  }

  function getReadyRegionMap(artId) {
    const entry = regionMapCache.get(artId);
    return entry && entry.ready ? entry : null;
  }

  function getZoneIndex(art, zoneId) {
    return art.zones.findIndex(z => z.id === zoneId);
  }

  const artStates = new Map();
  function initArtState(art) {
    const st = {
      art,
      session: createQuizSession(art.title),
      // Per-zone state: 'locked' | 'retry' | 'manual' | 'gold' | 'matte_done'
      zoneStates: new Map(art.zones.map(z => [z.id, 'locked'])),
      // 'normal' | 'hard' | 'buff'
      zoneGoldTier: new Map(),
      zoneQ: new Map(),
      zoneOptOrder: new Map(),
      wrongCounts: new Map(art.zones.map(z => [z.id, 0])),
      eliminatedOpts: new Map(art.zones.map(z => [z.id, new Set()])),
      // V5 real-object manual matte coloring data (regionId -> hex / boolean)
      regionColors: new Map(),
      regionBrushed: new Map(),
      // Fallback Voronoi sub-region coloring data (used ONLY if region map fetch fails)
      subColors: new Map(art.zones.map(z => [z.id, new Array(z.cells.length).fill(null)])),
      subBrushed: new Map(art.zones.map(z => [z.id, new Array(z.cells.length).fill(false)])),
      brushStrokes: new Map(art.zones.map(z => [z.id, []])),
      undoStacks: new Map(art.zones.map(z => [z.id, []])),
      // Active visual blooms per zone
      zoneBloom: new Map(), // zoneId -> { progress: 0..1, cx, cy }
      completed: false,
      modalShown: false,
    };
    artStates.set(art.id, st);
    return st;
  }
  ARTWORKS.forEach(initArtState);

  let currentArtId = ARTWORKS[0].id; // Default: bluecat
  function getCurState() { return artStates.get(currentArtId); }
  function getCurArt() { return getCurState().art; }

  // UI Contextual Interaction State
  let dockMode = 'idle'; // 'idle' | 'quiz' | 'quiz_right' | 'quiz_fail' | 'manual'
  let activeZoneId = null;
  let lastQuizResult = null; // { q, viaBuff, isHard }
  let lastQuizNudge = '';
  let manualTool = 'fill'; // 'fill' (single object) | 'group' (same-category group) | 'brush'
  let manualZoomed = false;
  let activeColor = MORANDI_PALETTE[0];
  let activeBrushSize = BRUSH_SIZES[1];
  let hoverZoneId = null;
  let hoverCellIdx = -1;
  let hoverRegionId = 0;
  let lastInspectedRegionId = 0;
  let hintModeOn = false;
  let flashRegion = null; // { artId, rid, colorHex, until }
  let pinsHidden = false;
  let autoLockTimer = null;

  // Smooth Camera Zoom State (world coordinates in 1600×900 space)
  const cam = {
    scale: 1,
    cx: MW * 0.5,
    cy: MH * 0.5,
    tScale: 1,
    tCx: MW * 0.5,
    tCy: MH * 0.5,
  };

  function getCameraViewport() {
    const sc = Math.max(1, cam.scale);
    const vw = MW / sc;
    const vh = MH / sc;
    const halfW = vw * 0.5;
    const halfH = vh * 0.5;
    const cx = Math.max(halfW, Math.min(MW - halfW, cam.cx));
    const cy = Math.max(halfH, Math.min(MH - halfH, cam.cy));
    return { scale: sc, vx: cx - halfW, vy: cy - halfH, vw, vh, cx, cy };
  }

  function computeZoneFocusTransform(st, z, forceDetailFocus = false) {
    const padFrac = 0.06;
    const padL = z.bbox.minX > 0.01 ? padFrac : 0;
    const padR = z.bbox.maxX < 0.99 ? padFrac : 0;
    const padT = z.bbox.minY > 0.01 ? padFrac : 0;
    const padB = z.bbox.maxY < 0.99 ? padFrac : 0;
    const x0 = Math.max(0, z.bbox.minX - padL);
    const x1 = Math.min(1, z.bbox.maxX + padR);
    const y0 = Math.max(0, z.bbox.minY - padT);
    const y1 = Math.min(1, z.bbox.maxY + padB);
    const fitScale = Math.min(1 / Math.max(0.15, x1 - x0), 1 / Math.max(0.15, y1 - y0));

    if (fitScale >= 1.15) {
      const scale = Math.max(1.15, Math.min(2.65, fitScale));
      const halfW = (MW / scale) * 0.5;
      const halfH = (MH / scale) * 0.5;
      const cx = Math.max(halfW, Math.min(MW - halfW, ((x0 + x1) * 0.5) * MW));
      const cy = Math.max(halfH, Math.min(MH - halfH, ((y0 + y1) * 0.5) * MH));
      return { scale, cx, cy, canFitFullZone: true };
    }

    if (!forceDetailFocus) {
      return { scale: 1, cx: MW * 0.5, cy: MH * 0.5, canFitFullZone: false };
    }

    // For full-span zones (e.g. wide aurora strip or full-height side panel), zoom onto uncolored objects
    let targetNx = z.anchor[0];
    let targetNy = z.anchor[1];
    const regMap = getReadyRegionMap(st.art.id);
    const zIdx = getZoneIndex(st.art, z.id);
    if (regMap && zIdx >= 0) {
      const zRegions = regMap.zones[zIdx] || [];
      let sx = 0, sy = 0, sw = 0;
      for (let i = 0; i < zRegions.length; i++) {
        const reg = zRegions[i];
        if (!st.regionColors.get(reg.id) && !st.regionBrushed.get(reg.id)) {
          sx += reg.dotX * reg.area;
          sy += reg.dotY * reg.area;
          sw += reg.area;
        }
      }
      if (sw > 0) {
        targetNx = sx / sw;
        targetNy = sy / sw;
      }
    }
    const scale = 1.65;
    const halfW = (MW / scale) * 0.5;
    const halfH = (MH / scale) * 0.5;
    const cx = Math.max(halfW, Math.min(MW - halfW, targetNx * MW));
    const cy = Math.max(halfH, Math.min(MH - halfH, targetNy * MH));
    return { scale, cx, cy, canFitFullZone: false };
  }

  function setCameraFullView(instant = false) {
    manualZoomed = false;
    cam.tScale = 1;
    cam.tCx = MW * 0.5;
    cam.tCy = MH * 0.5;
    if (instant) {
      cam.scale = 1;
      cam.cx = MW * 0.5;
      cam.cy = MH * 0.5;
    }
  }

  function focusCameraOnZone(st, z, forceDetailFocus = false) {
    const tf = computeZoneFocusTransform(st, z, forceDetailFocus);
    manualZoomed = tf.scale > 1.02;
    cam.tScale = tf.scale;
    cam.tCx = tf.cx;
    cam.tCy = tf.cy;
  }

  // Live animation pools
  let regionRipples = []; // { artId, zoneId, rid, prevColor, color, cx, cy, r, maxR }
  let cellRipples = []; // fallback Voronoi ripples
  let sunbursts = [];
  let goldWaves = [];
  let goldFlash = null;
  let grandSweepX = -1;
  let sparkles = [];

  /* --------------------------------------------------------------------------
   * Build Decluttered DOM Structure
   * -------------------------------------------------------------------------- */
  host.innerHTML = `
    <div class="sg-root">
      <!-- 1. 4-Artwork Gallery Selector Strip -->
      <div id="sg-gallery-strip" class="sg-gallery-strip" role="tablist" aria-label="选择惊喜画卷"></div>

      <!-- 2. Main Interactive Museum Paper Folio -->
      <div class="sg-folio">
        <div class="sg-hud">
          <div class="sg-hud-left">
            <div id="sg-progress-pill" class="sg-progress-pill">已完成 0/8 区 · 鎏金 0 · 哑光 0</div>
            <div id="sg-zone-dots" class="sg-zone-dots" aria-label="8 区域进度"></div>
          </div>
          <div class="sg-tools">
            <button type="button" id="sg-sfx-btn" class="sg-btn is-on" title="开关音效">🎹 音效</button>
            <button type="button" id="sg-pins-btn" class="sg-btn" title="显示或隐藏画卷印记">👁️ 隐藏印记</button>
            <button type="button" id="sg-dl-btn" class="sg-btn" title="下载 1600×900 高清画作">📸 下载完整画作</button>
            <button type="button" id="sg-reset-btn" class="sg-btn" title="重新挑战当前画卷">↺ 重画</button>
          </div>
        </div>

        <div id="sg-stage-wrap" class="sg-stage-wrap">
          <canvas id="sg-canvas" class="sg-canvas"></canvas>
          <div id="sg-pins" class="sg-pins"></div>
          <div id="sg-toast" class="sg-toast" hidden></div>
        </div>

        <!-- 3. Contextual Dock (Idle 8-Zone Bar / Quiz Card / Fine Matte Coloring Studio / Complete Bar) -->
        <div id="sg-dock" class="sg-dock"></div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('sg-canvas');
  const ctx = canvas.getContext('2d');
  const stageWrap = document.getElementById('sg-stage-wrap');
  const pinsEl = document.getElementById('sg-pins');
  const dockEl = document.getElementById('sg-dock');
  const galleryEl = document.getElementById('sg-gallery-strip');
  const progressPillEl = document.getElementById('sg-progress-pill');
  const zoneDotsEl = document.getElementById('sg-zone-dots');
  const dlBtn = document.getElementById('sg-dl-btn');

  // Offscreen high-res (1600×900) clean white-paper matte compositor:
  // Step 1: Pure #fdfaf3 paper base -> Step 2: 100% opaque solid gouache -> Step 3: transparent-BG `*-lineart.png` source-over!
  const matteCompCanvas = document.createElement('canvas');
  matteCompCanvas.width = MW; matteCompCanvas.height = MH;
  const mcCtx = matteCompCanvas.getContext('2d');

  // Dynamic offscreen region pigment painter & exact object/group silhouette hover mask (defaults to 1000×562)
  const regionPaintCanvas = document.createElement('canvas');
  regionPaintCanvas.width = 1000; regionPaintCanvas.height = 562;
  const rpCtx = regionPaintCanvas.getContext('2d', { willReadFrequently: true });
  let rpImageData = rpCtx.createImageData(1000, 562);
  let rpBuf32 = new Uint32Array(rpImageData.data.buffer);

  const hoverMaskCanvas = document.createElement('canvas');
  hoverMaskCanvas.width = 1000; hoverMaskCanvas.height = 562;
  const hmCtx = hoverMaskCanvas.getContext('2d', { willReadFrequently: true });
  let hmImageData = hmCtx.createImageData(1000, 562);
  let hmBuf32 = new Uint32Array(hmImageData.data.buffer);
  let hmCacheKey = '';

  function ensureOffscreenRegionSize(w, h) {
    if (regionPaintCanvas.width !== w || regionPaintCanvas.height !== h) {
      regionPaintCanvas.width = w; regionPaintCanvas.height = h;
      rpImageData = rpCtx.createImageData(w, h);
      rpBuf32 = new Uint32Array(rpImageData.data.buffer);
    }
    if (hoverMaskCanvas.width !== w || hoverMaskCanvas.height !== h) {
      hoverMaskCanvas.width = w; hoverMaskCanvas.height = h;
      hmImageData = hmCtx.createImageData(w, h);
      hmBuf32 = new Uint32Array(hmImageData.data.buffer);
      hmCacheKey = '';
    }
  }

  function clearHoverMaskCache() {
    if (hmCacheKey) {
      hmBuf32.fill(0);
      hmCtx.putImageData(hmImageData, 0, 0);
      hmCacheKey = '';
    }
  }

  function updateHoverMask(regMap, cacheKey, rids, colorHex, isFlash = false) {
    if (!regMap || !rids || !rids.length) {
      clearHoverMaskCache();
      return false;
    }
    if (hmCacheKey === cacheKey) return true;

    ensureOffscreenRegionSize(regMap.w, regMap.h);
    hmBuf32.fill(0);

    const rw = regMap.w, rh = regMap.h;
    const pList = regMap.pixelList;
    const bList = regMap.borderPixels;
    const regIds = regMap.regIds;
    const fillC32 = hexToPacked32(colorHex, isFlash ? 132 : 96);
    const innerRimC32 = packRgba(255, 253, 245, 246);
    const outerRimC32 = packRgba(34, 48, 60, 232);
    const ridSet = rids.length > 1 ? new Set(rids) : null;

    // Pass 1: Fill translucent pigment preview across all highlighted region(s)
    for (let idx = 0; idx < rids.length; idx++) {
      const rid = rids[idx];
      if (!rid || rid > regMap.maxId) continue;
      const pStart = regMap.offsets[rid], pEnd = regMap.offsets[rid + 1];
      for (let k = pStart; k < pEnd; k++) {
        hmBuf32[pList[k]] = fillC32;
      }
    }

    // Pass 2: Crisp 2-tone silhouette contour hugging every highlighted object/leaf (pure matte drafting look, ZERO gold!)
    for (let idx = 0; idx < rids.length; idx++) {
      const rid = rids[idx];
      if (!rid || rid > regMap.maxId) continue;
      const bStart = regMap.borderOffsets[rid], bEnd = regMap.borderOffsets[rid + 1];
      for (let k = bStart; k < bEnd; k++) {
        const p = bList[k];
        hmBuf32[p] = innerRimC32;
        const x = p % rw;
        const y = (p / rw) | 0;
        if (x > 0) {
          const nb = regIds[p - 1];
          if (nb !== rid && (!ridSet || !ridSet.has(nb))) hmBuf32[p - 1] = outerRimC32;
        }
        if (x < rw - 1) {
          const nb = regIds[p + 1];
          if (nb !== rid && (!ridSet || !ridSet.has(nb))) hmBuf32[p + 1] = outerRimC32;
        }
        if (y > 0) {
          const nb = regIds[p - rw];
          if (nb !== rid && (!ridSet || !ridSet.has(nb))) hmBuf32[p - rw] = outerRimC32;
        }
        if (y < rh - 1) {
          const nb = regIds[p + rw];
          if (nb !== rid && (!ridSet || !ridSet.has(nb))) hmBuf32[p + rw] = outerRimC32;
        }
      }
    }

    hmCtx.putImageData(hmImageData, 0, 0);
    hmCacheKey = cacheKey;
    return true;
  }

  let matteCacheDirty = true;
  let hasAnyMatteContent = false;
  let W = 960, H = 540, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null, lastTs = 0, time = 0;

  /* --------------------------------------------------------------------------
   * V6 Clean White-Paper Matte Compositor
   * Step 1: Pure #fdfaf3 Coloring-Book Paper -> Step 2: 100% Opaque Flat Gouache ->
   * Step 3: Pure Transparent-BG `*-lineart.png` via normal `source-over` ON TOP!
   * -------------------------------------------------------------------------- */
  function drawZoneBrushStrokes(targetCtx, z, strokes) {
    if (!strokes || !strokes.length) return false;
    targetCtx.save();
    targetCtx.clip(z.path2d);
    for (let s = 0; s < strokes.length; s++) {
      const stObj = strokes[s];
      const pts = stObj.pts;
      if (!pts || !pts.length) continue;
      targetCtx.save();
      targetCtx.globalAlpha = 1.0;
      targetCtx.strokeStyle = stObj.color;
      targetCtx.fillStyle = stObj.color;
      targetCtx.lineWidth = stObj.radius * 2;
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      if (pts.length === 1) {
        targetCtx.beginPath();
        targetCtx.arc(pts[0][0], pts[0][1], stObj.radius, 0, Math.PI * 2);
        targetCtx.fill();
      } else {
        targetCtx.beginPath();
        targetCtx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) {
          const prev = pts[k - 1];
          const cur = pts[k];
          const mx = (prev[0] + cur[0]) * 0.5;
          const my = (prev[1] + cur[1]) * 0.5;
          targetCtx.quadraticCurveTo(prev[0], prev[1], mx, my);
        }
        const last = pts[pts.length - 1];
        targetCtx.lineTo(last[0], last[1]);
        targetCtx.stroke();
      }
      targetCtx.restore();
    }
    targetCtx.restore();
    return true;
  }

  // Fallback Voronoi painter (ONLY used if real region map PNG fails to fetch)
  function drawZoneMattePigmentFallback(targetCtx, st, z) {
    const colors = st.subColors.get(z.id);
    const strokes = st.brushStrokes.get(z.id);
    const hasCells = colors && colors.some(Boolean);
    const hasStrokes = strokes && strokes.length > 0;
    if (!hasCells && !hasStrokes) return false;

    targetCtx.save();
    targetCtx.clip(z.path2d);

    const activeRipplesByCell = new Map();
    for (let r = 0; r < cellRipples.length; r++) {
      const rp = cellRipples[r];
      if (rp.zoneId === z.id) activeRipplesByCell.set(rp.cellIdx, rp);
    }

    if (hasCells) {
      for (let i = 0; i < z.cells.length; i++) {
        const rp = activeRipplesByCell.get(i);
        const fillHex = rp ? rp.prevColor : colors[i];
        if (!fillHex) continue;
        const cell = z.cells[i];
        targetCtx.fillStyle = fillHex;
        targetCtx.fill(cell.path2d);
        targetCtx.strokeStyle = fillHex;
        targetCtx.lineWidth = 1.2;
        targetCtx.stroke(cell.path2d);
      }
    }

    for (let r = 0; r < cellRipples.length; r++) {
      const rp = cellRipples[r];
      if (rp.zoneId !== z.id) continue;
      const cell = z.cells[rp.cellIdx];
      if (!cell) continue;
      targetCtx.save();
      targetCtx.clip(cell.path2d);
      targetCtx.fillStyle = rp.color;
      targetCtx.beginPath();
      targetCtx.arc(rp.cx, rp.cy, rp.r, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }

    targetCtx.restore();
    if (hasStrokes) drawZoneBrushStrokes(targetCtx, z, strokes);
    return true;
  }

  function rebuildMatteComposite(st, imgs, opts = {}) {
    const instant = !!opts.instant;
    const manualZones = [];
    for (let zi = 0; zi < st.art.zones.length; zi++) {
      const z = st.art.zones[zi];
      const zst = st.zoneStates.get(z.id);
      if (zst === 'manual' || zst === 'matte_done') {
        manualZones.push({ z, zi });
      }
    }

    mcCtx.clearRect(0, 0, MW, MH);
    if (!manualZones.length) {
      hasAnyMatteContent = false;
      matteCacheDirty = false;
      return;
    }

    const clipUnion = new Path2D();
    for (let m = 0; m < manualZones.length; m++) {
      clipUnion.addPath(manualZones[m].z.path2d);
    }

    const regMap = getReadyRegionMap(st.art.id);
    let anyRegPixels = false;

    if (regMap) {
      ensureOffscreenRegionSize(regMap.w, regMap.h);
      rpBuf32.fill(0);

      const activeRipplesByRid = new Map();
      if (!instant && regionRipples.length) {
        for (let r = 0; r < regionRipples.length; r++) {
          const rp = regionRipples[r];
          if (rp.artId === st.art.id) activeRipplesByRid.set(rp.rid, rp);
        }
      }

      const rw = regMap.w;
      const pList = regMap.pixelList;
      const offsets = regMap.offsets;

      for (let m = 0; m < manualZones.length; m++) {
        const zi = manualZones[m].zi;
        const zRegions = regMap.zones[zi] || [];
        for (let i = 0; i < zRegions.length; i++) {
          const reg = zRegions[i];
          const hex = st.regionColors.get(reg.id);
          const rp = activeRipplesByRid.get(reg.id);
          if (!hex && !rp) continue;
          anyRegPixels = true;
          const start = offsets[reg.id];
          const end = offsets[reg.id + 1];
          if (rp) {
            const newC32 = hexToPacked32(rp.color, 255);
            const prevC32 = rp.prevColor ? hexToPacked32(rp.prevColor, 255) : 0;
            const cx = rp.cx, cy = rp.cy, r2 = rp.r * rp.r;
            for (let k = start; k < end; k++) {
              const p = pList[k];
              const dx = (p % rw) - cx;
              const dy = ((p / rw) | 0) - cy;
              rpBuf32[p] = (dx * dx + dy * dy <= r2) ? newC32 : prevC32;
            }
          } else {
            const c32 = hexToPacked32(hex, 255);
            for (let k = start; k < end; k++) {
              rpBuf32[pList[k]] = c32;
            }
          }
        }
      }
    }

    mcCtx.save();
    mcCtx.clip(clipUnion);

    // Step 1 (Clean Paper Base): Pure bright warm coloring-book paper — ZERO muddy grey shading!
    mcCtx.globalCompositeOperation = 'source-over';
    mcCtx.fillStyle = PAPER_BG;
    mcCtx.fillRect(0, 0, MW, MH);

    // Step 2 (100% Opaque Solid Gouache Pigments): Object pixel fills + clipped precision brush strokes
    if (regMap) {
      if (anyRegPixels) {
        rpCtx.putImageData(rpImageData, 0, 0);
        mcCtx.save();
        mcCtx.imageSmoothingEnabled = true;
        mcCtx.imageSmoothingQuality = 'high';
        mcCtx.drawImage(regionPaintCanvas, 0, 0, MW, MH);
        mcCtx.restore();
      }
      for (let m = 0; m < manualZones.length; m++) {
        const z = manualZones[m].z;
        const strokes = st.brushStrokes.get(z.id);
        if (strokes && strokes.length) {
          drawZoneBrushStrokes(mcCtx, z, strokes);
        }
      }
    } else {
      // Graceful Voronoi fallback ONLY if region map fetch failed
      for (let m = 0; m < manualZones.length; m++) {
        drawZoneMattePigmentFallback(mcCtx, st, manualZones[m].z);
      }
    }

    // Step 3 (Pure Transparent-BG Ink Lineart on Top with normal `source-over`!):
    // Non-line pixels in `*-lineart.png` have alpha=0 -> pigments stay 100% clean, bright, pure opaque flat gouache!
    if (imgs.lineartReady) {
      mcCtx.globalCompositeOperation = 'source-over';
      mcCtx.drawImage(imgs.lineart, 0, 0, MW, MH);
    } else if (imgs.inkReady) {
      // Graceful fallback only if transparent lineart PNG is still loading or unavailable
      mcCtx.globalCompositeOperation = 'multiply';
      mcCtx.drawImage(imgs.ink, 0, 0, MW, MH);
      mcCtx.globalCompositeOperation = 'source-over';
    }

    mcCtx.restore();
    hasAnyMatteContent = true;
    matteCacheDirty = false;
  }

  /* --------------------------------------------------------------------------
   * Stats & Counting Helpers (Real-Object Area Coverage + Voronoi Fallback)
   * -------------------------------------------------------------------------- */
  function countZoneStats(st) {
    let gold = 0, matte = 0, done = 0;
    st.art.zones.forEach(z => {
      const s = st.zoneStates.get(z.id);
      if (s === 'gold') { gold++; done++; }
      else if (s === 'matte_done') { matte++; done++; }
    });
    return { gold, matte, done, total: st.art.zones.length };
  }

  function getZoneManualProgress(st, zoneId) {
    const regMap = getReadyRegionMap(st.art.id);
    const zIdx = getZoneIndex(st.art, zoneId);
    if (regMap && zIdx >= 0) {
      const zRegions = regMap.zones[zIdx] || [];
      const totalArea = regMap.zoneTotalAreas[zIdx] || 1;
      let coloredArea = 0;
      let coloredCount = 0;
      for (let i = 0; i < zRegions.length; i++) {
        const reg = zRegions[i];
        if (st.regionColors.get(reg.id) || st.regionBrushed.get(reg.id)) {
          coloredCount++;
          coloredArea += reg.area;
        }
      }
      const areaRatio = Math.min(1, coloredArea / totalArea);
      const areaPct = Math.round(areaRatio * 100);
      const minObjTarget = Math.min(4, zRegions.length);
      const canFinish = areaRatio >= 0.55 || coloredCount >= minObjTarget;
      const shouldAutoLock = areaRatio >= 0.92;
      return {
        isRealObject: true,
        colored: coloredCount,
        total: zRegions.length,
        areaRatio,
        areaPct,
        canFinish,
        shouldAutoLock,
        minObjTarget,
      };
    }
    // Voronoi fallback progress
    const colors = st.subColors.get(zoneId) || [];
    const brushed = st.subBrushed.get(zoneId) || [];
    let count = 0;
    for (let i = 0; i < colors.length; i++) {
      if (colors[i] || brushed[i]) count++;
    }
    const ratio = colors.length ? count / colors.length : 0;
    return {
      isRealObject: false,
      colored: count,
      total: colors.length,
      areaRatio: ratio,
      areaPct: Math.round(ratio * 100),
      canFinish: count >= 3,
      shouldAutoLock: ratio >= 0.85,
      minObjTarget: 3,
    };
  }

  function showToast(text, isMatte = false, ms = 4200) {
    const el = document.getElementById('sg-toast');
    el.textContent = text;
    el.classList.toggle('is-matte-toast', isMatte);
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, ms);
  }

  /* --------------------------------------------------------------------------
   * High-Contrast 4-Point Diamond Star Flare & 300% Golden Radiance Bursts
   * -------------------------------------------------------------------------- */
  function drawFourPointStar(c, x, y, r, rot, color, alpha, glowBlur = 11) {
    if (alpha <= 0.01 || r <= 0.5) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = Math.max(0, Math.min(1, alpha));

    const trace = (rad) => {
      const ry = rad * 1.32, rx = rad * 0.95, inner = rad * 0.22;
      c.beginPath();
      c.moveTo(0, -ry);
      c.quadraticCurveTo(inner * 0.5, -inner * 0.5, rx, 0);
      c.quadraticCurveTo(inner * 0.5, inner * 0.5, 0, ry);
      c.quadraticCurveTo(-inner * 0.5, inner * 0.5, -rx, 0);
      c.quadraticCurveTo(-inner * 0.5, -inner * 0.5, 0, -ry);
      c.closePath();
    };

    if (glowBlur > 0) { c.shadowColor = '#d98a0c'; c.shadowBlur = glowBlur; }
    c.fillStyle = '#e8a216';
    trace(r * 1.12);
    c.fill();

    c.shadowColor = '#ffd859';
    c.shadowBlur = glowBlur * 0.65;
    c.fillStyle = color;
    trace(r * 0.96);
    c.fill();

    c.shadowBlur = 0;
    c.fillStyle = '#ffffff';
    trace(r * 0.45);
    c.fill();
    c.restore();
  }

  function triggerGoldenBloomFX(zone, isExtraRadiant = false, isFullSweep = false) {
    const sx = zone.centroid[0] * W;
    const sy = zone.centroid[1] * H;

    goldFlash = {
      x: sx, y: sy,
      alpha: isFullSweep ? 0.56 : (isExtraRadiant ? 0.52 : 0.42),
      decay: isExtraRadiant ? 0.62 : 0.72,
    };

    sunbursts.push({
      x: sx, y: sy,
      maxLen: Math.max(W, H) * (isFullSweep ? 0.9 : (isExtraRadiant ? 0.64 : 0.48)),
      rays: isFullSweep ? 24 : (isExtraRadiant ? 22 : 16),
      rot: Math.random() * Math.PI,
      rotSpeed: isExtraRadiant ? 0.28 : 0.21,
      life: isFullSweep ? 2.5 : (isExtraRadiant ? 2.35 : 1.9),
      maxLife: isFullSweep ? 2.5 : (isExtraRadiant ? 2.35 : 1.9),
      isExtra: isExtraRadiant || isFullSweep,
    });

    const baseMaxR = Math.max(W, H) * (isFullSweep ? 0.88 : (isExtraRadiant ? 0.48 : 0.36));
    goldWaves.push({
      x: sx, y: sy, r: 8, maxR: baseMaxR,
      color: '#fffef2', halo: '#ffd452', width: isExtraRadiant ? 7.5 : 5.5,
      delay: 0, life: 1.15, maxLife: 1.15, speed: 4.3,
    });
    goldWaves.push({
      x: sx, y: sy, r: 6, maxR: baseMaxR * 0.85,
      color: '#f8cc4e', halo: '#e89b1c', width: isExtraRadiant ? 5.5 : 4.0,
      delay: 0.11, life: 1.25, maxLife: 1.25, speed: 3.3,
    });
    if (isExtraRadiant || isFullSweep) {
      goldWaves.push({
        x: sx, y: sy, r: 10, maxR: baseMaxR * 1.16,
        color: '#ffe99e', halo: '#f5bc38', width: 3.5,
        delay: 0.23, life: 1.4, maxLife: 1.4, speed: 2.7, dashed: true,
      });
    }

    const count = isFullSweep ? 110 : (isExtraRadiant ? 92 : 64);
    const goldPalette = ['#fffbe0', '#ffe47a', '#f7c542', '#eab026', '#fff2b2'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const tierSp = i % 3 === 0 ? (90 + Math.random() * 140) : (26 + Math.random() * (isExtraRadiant ? 100 : 72));
      const kind = Math.random() < 0.56 ? 'star4' : 'goldleaf';
      sparkles.push({
        x: sx + (Math.random() - 0.5) * 16,
        y: sy + (Math.random() - 0.5) * 16,
        vx: Math.cos(a) * tierSp,
        vy: Math.sin(a) * tierSp - (kind === 'goldleaf' ? 30 : 18),
        drag: kind === 'goldleaf' ? 0.94 : 0.96,
        gravity: kind === 'goldleaf' ? 34 : -4,
        r: kind === 'star4' ? (3.6 + Math.random() * (isExtraRadiant ? 7.6 : 5.6)) : (2.6 + Math.random() * 4.4),
        color: goldPalette[i % goldPalette.length],
        kind,
        life: 1.7 + Math.random() * (isExtraRadiant ? 2.3 : 1.7),
        maxLife: 4.0,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4.0,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 3.4 + Math.random() * 4.8,
      });
    }
  }

  /* --------------------------------------------------------------------------
   * Pure 1600×900 Composite Artwork Export (Golden + Matte Combined!)
   * -------------------------------------------------------------------------- */
  function buildCompositeArtworkCanvas(st) {
    const imgs = ensureArtImages(st.art);
    const out = document.createElement('canvas');
    out.width = MW;
    out.height = MH;
    const g = out.getContext('2d');

    g.fillStyle = PAPER_BG;
    g.fillRect(0, 0, MW, MH);

    if (imgs.inkReady) {
      g.drawImage(imgs.ink, 0, 0, MW, MH);
    }

    // 1. Matte zones (Clean #fdfaf3 paper + 100% opaque flat gouache + crisp transparent lineart ON TOP — ZERO gold!)
    rebuildMatteComposite(st, imgs, { instant: true });
    if (hasAnyMatteContent) {
      g.drawImage(matteCompCanvas, 0, 0, MW, MH);
    }
    matteCacheDirty = true;

    // 2. Gold zones (original vibrant watercolor + luminous golden rim-glow + star glints!)
    if (imgs.colorReady) {
      st.art.zones.forEach((z) => {
        if (st.zoneStates.get(z.id) !== 'gold') return;
        const tier = st.zoneGoldTier.get(z.id) || 'normal';
        const isExtra = tier === 'hard' || tier === 'buff';

        g.save();
        g.clip(z.path2d);
        g.drawImage(imgs.color, 0, 0, MW, MH);

        // Luminous warm golden rim-glow strictly on gold zones
        const gx = z.centroid[0] * MW, gy = z.centroid[1] * MH;
        const gr = isExtra ? 310 : 230;
        const rad = g.createRadialGradient(gx, gy, 10, gx, gy, gr);
        rad.addColorStop(0, isExtra ? 'rgba(255, 224, 96, 0.24)' : 'rgba(255, 214, 82, 0.16)');
        rad.addColorStop(0.55, isExtra ? 'rgba(242, 182, 36, 0.11)' : 'rgba(240, 178, 36, 0.06)');
        rad.addColorStop(1, 'rgba(240, 178, 36, 0)');
        g.fillStyle = rad;
        g.fillRect(0, 0, MW, MH);

        g.strokeStyle = isExtra ? 'rgba(255, 216, 86, 0.56)' : 'rgba(248, 200, 68, 0.34)';
        g.lineWidth = isExtra ? 6.5 : 4.5;
        g.shadowColor = '#f2b824';
        g.shadowBlur = isExtra ? 22 : 14;
        g.stroke(z.path2d);
        g.restore();

        // Crisp 4-point gold stars inlaid on gold zones
        const starCnt = isExtra ? z.glints.length : 4;
        for (let i = 0; i < starCnt; i++) {
          const gl = z.glints[i];
          drawFourPointStar(g, gl.nx * MW, gl.ny * MH, gl.size * (isExtra ? 1.85 : 1.4), gl.phase * 0.2, '#ffe47a', isExtra ? 0.94 : 0.78, isExtra ? 14 : 9);
        }
        // Extra sparkle crest for 'hard' / 'buff' golden zones
        if (isExtra) {
          drawFourPointStar(g, gx, gy, 18, 0, '#fff5b8', 0.95, 18);
          drawFourPointStar(g, gx - 22, gy - 14, 9, 0.4, '#ffe070', 0.88, 10);
          drawFourPointStar(g, gx + 20, gy + 12, 10, -0.3, '#ffe070', 0.88, 10);
        }
      });
    }

    return out;
  }

  function downloadFullArtworkPng() {
    const st = getCurState();
    const out = buildCompositeArtworkCanvas(st);
    const a = document.createElement('a');
    a.download = `liangjing-secret-garden-${st.art.id}.png`;
    a.href = out.toDataURL('image/png');
    a.click();
    showToast(`📸 已导出 1600×900 高清画作《${st.art.title}》PNG！`);
  }

  /* --------------------------------------------------------------------------
   * Completion & Torn-Paper Gallery Result Modal
   * -------------------------------------------------------------------------- */
  function openCompletionModal(st) {
    const stats = st.session.getStats();
    const counts = countZoneStats(st);
    const snapCanvas = buildCompositeArtworkCanvas(st);
    const outcomeLine = counts.gold === counts.total
      ? `👑 8/8 区域全部鎏金全彩绽放！整幅《${st.art.title}》沐浴星光，零手动哑光补丁！`
      : counts.matte === counts.total
        ? `🎨 8/8 区域全由你亲手精选莫兰迪哑光配色完稿！独一无二的专属手作画卷！`
        : `🌿 《${st.art.title}》全卷完工：${counts.gold} 区鎏金全彩 + ${counts.matte} 区精细哑光手涂！`;

    if (window.LJQuizCore && typeof window.LJQuizCore.showResultModal === 'function') {
      window.LJQuizCore.showResultModal({
        session: st.session,
        gameId: 'secret-garden',
        gameName: '🌿 秘密花园 · ' + st.art.title,
        outcomeLine,
        customSnapshotCanvas: snapCanvas,
        recordBucket: 'secret-garden-' + st.art.id,
        recordBucketLabel: '秘密花园 · ' + st.art.shortTitle,
        extraMetrics: [
          { label: '鎏金绽放', value: `${counts.gold}/8区` },
          { label: '精细手涂', value: `${counts.matte}/8区` },
          { label: '答对率', value: `${stats.accuracy}%` },
        ],
        onReplay: () => resetArtwork(st.art.id),
        extraAction: {
          label: '🖼️ 画下一张惊喜画卷',
          onClick: () => switchToNextArtwork(),
        },
      });
    } else {
      showToast(outcomeLine, false, 6000);
    }
  }

  function checkArtworkCompletion(st) {
    const counts = countZoneStats(st);
    saveGallerySummary(st.art.id, {
      done: counts.done,
      gold: counts.gold,
      matte: counts.matte,
      completed: counts.done >= counts.total,
    });
    renderGalleryStrip();
    renderHud();

    if (counts.done >= counts.total && !st.completed) {
      st.completed = true;
      dockMode = 'idle';
      activeZoneId = null;
      renderPins();
      renderDock();
      dlBtn.classList.add('is-gold-cta');

      if (counts.gold > 0) {
        grandSweepX = 0;
        triggerGoldenBloomFX({ centroid: [0.5, 0.5] }, true, true);
        playGoldBloomChord([293.66, 369.99, 440, 587.33, 739.99, 880], true);
      } else {
        playMatteLockStamp();
      }

      if (!st.modalShown) {
        st.modalShown = true;
        setTimeout(() => {
          if (currentArtId === st.art.id) openCompletionModal(st);
        }, 1250);
      }
    }
  }

  /* --------------------------------------------------------------------------
   * Zone Unlock Flows: Gold Bloom vs. Fine Matte Manual Coloring
   * -------------------------------------------------------------------------- */
  function unlockZoneGold(st, zone, q, opts = {}) {
    const isHard = q && q.difficulty === 'hard';
    const viaBuff = !!opts.viaBuff;
    const isExtra = isHard || viaBuff;
    st.zoneStates.set(zone.id, 'gold');
    st.zoneGoldTier.set(zone.id, viaBuff ? 'buff' : (isHard ? 'hard' : 'normal'));
    st.zoneBloom.set(zone.id, { progress: 0, cx: zone.centroid[0] * MW, cy: zone.centroid[1] * MH });
    matteCacheDirty = true;

    playGoldBloomChord(zone.motif, isExtra);
    triggerGoldenBloomFX(zone, isExtra, false);

    stageWrap.classList.remove('is-gold-glow');
    void stageWrap.offsetWidth;
    stageWrap.classList.add('is-gold-glow');
    setTimeout(() => stageWrap.classList.remove('is-gold-glow'), isExtra ? 1500 : 1100);

    lastQuizResult = { q, viaBuff, isHard };
    dockMode = 'quiz_right';
    activeZoneId = zone.id;

    renderAllUI();
    showToast(
      viaBuff
        ? `✨ 灵感神笔显灵！「${zone.title}」直接 300% 鎏金全彩绽放！`
        : isHard
          ? `🔥 高难铁粉题一击命中！「${zone.title}」解锁星芒徽章与加倍鎏金圣光！`
          : `✨ 答对了！「${zone.title}」300% 鎏金水彩绚丽绽放！`,
      false,
      4600
    );
    checkArtworkCompletion(st);
  }

  function enterZoneManual(st, zone, q, opts = {}) {
    st.zoneStates.set(zone.id, 'manual');
    ensureArtImages(st.art);
    ensureRegionMap(st.art);
    matteCacheDirty = true;
    playEnterManualSfx();
    activeZoneId = zone.id;

    if (opts.viaRoulettePenalty) {
      dockMode = 'manual';
      manualTool = 'fill';
      hoverRegionId = 0;
      lastInspectedRegionId = 0;
      clearHoverMaskCache();
      focusCameraOnZone(st, zone, false);
      renderAllUI();
      showToast(`🎨 蓝猫藏起了金粉！已自动局部放大「${zone.title}」，可单点「🍃 精细单体」或切「🌿 同类连涂」一起上色！`, true, 5200);
      return;
    }

    lastQuizResult = { q, viaRoulettePenalty: false };
    dockMode = 'quiz_fail';
    renderAllUI();
  }

  function startManualPainting(zoneId) {
    const st = getCurState();
    const z = st.art.zones.find(x => x.id === zoneId);
    if (!z) return;
    ensureArtImages(st.art);
    ensureRegionMap(st.art);
    activeZoneId = z.id;
    dockMode = 'manual';
    hoverRegionId = 0;
    lastInspectedRegionId = 0;
    flashRegion = null;
    clearHoverMaskCache();
    if (st.zoneStates.get(z.id) !== 'matte_done') {
      st.zoneStates.set(z.id, 'manual');
    }
    focusCameraOnZone(st, z, false);
    matteCacheDirty = true;
    renderAllUI();
    showToast(`🎨 已聚焦「${z.title}」白纸线稿！点「🍃 精细单体」涂单叶，或点「🌿 同类连涂」一键给同类叶子/花盆一起上色！`, true, 5000);
  }

  function lockZoneMatteDone(st, zone) {
    clearTimeout(autoLockTimer);
    autoLockTimer = null;
    st.zoneStates.set(zone.id, 'matte_done');
    matteCacheDirty = true;
    dockMode = 'idle';
    activeZoneId = null;
    hoverCellIdx = -1;
    hoverRegionId = 0;
    lastInspectedRegionId = 0;
    flashRegion = null;
    clearHoverMaskCache();
    setCameraFullView(false);
    playMatteLockStamp();
    renderAllUI();
    showToast(`✓ 「${zone.title}」纯哑光水粉手涂已定格进画卷！（干净白纸黑线 · 零金光）`, true, 4200);
    checkArtworkCompletion(st);
  }

  /* --------------------------------------------------------------------------
   * Open Zone Handler (From Canvas Click, Pin Click, or Legend Chip)
   * -------------------------------------------------------------------------- */
  function openZone(zoneId) {
    const st = getCurState();
    const z = st.art.zones.find(x => x.id === zoneId);
    if (!z) return;
    const zst = st.zoneStates.get(z.id);

    if (zst === 'gold') {
      const q = st.zoneQ.get(z.id);
      const tier = st.zoneGoldTier.get(z.id) || 'normal';
      playGoldBloomChord(z.motif, tier !== 'normal');
      triggerGoldenBloomFX(z, tier !== 'normal', false);
      showToast(
        q
          ? `✨ 「${z.title}」已鎏金绽放 · 冷知识：原来他${q.fact}！`
          : `✨ 「${z.title}」已沐浴鎏金圣光！`,
        false,
        4200
      );
      return;
    }

    if (zst === 'manual') {
      startManualPainting(z.id);
      return;
    }

    if (zst === 'matte_done') {
      // Allow optional matte color refinement (still strictly matte, never becomes gold!)
      startManualPainting(z.id);
      showToast(`🎨 正在精修「${z.title}」的莫兰迪哑光配色（完成后点「✓ 保存哑光配色」即可）`, true, 3800);
      return;
    }

    // 'locked' or 'retry' -> Open Unified 72-Question Quiz in Contextual Dock
    let q = st.zoneQ.get(z.id);
    if (!q) {
      q = st.session.next();
      st.zoneQ.set(z.id, q);
      // Shuffle real options, keep idkIndex strictly last!
      const realIdxs = [];
      for (let i = 0; i < q.options.length; i++) {
        if (i !== q.idkIndex) realIdxs.push(i);
      }
      const shuffled = (window.LJQuizCore && window.LJQuizCore.shuffle)
        ? window.LJQuizCore.shuffle(realIdxs)
        : realIdxs.sort(() => Math.random() - 0.5);
      shuffled.push(q.idkIndex);
      st.zoneOptOrder.set(z.id, shuffled);
    }

    activeZoneId = z.id;
    dockMode = 'quiz';
    lastQuizNudge = '';
    renderAllUI();
  }

  /* --------------------------------------------------------------------------
   * UI Renderers (Gallery Strip, HUD, Pins, Contextual Dock)
   * -------------------------------------------------------------------------- */
  function renderGalleryStrip() {
    const saved = loadGallerySummary();
    galleryEl.innerHTML = ARTWORKS.map((art) => {
      const st = artStates.get(art.id);
      const liveCounts = countZoneStats(st);
      const mem = saved[art.id] || {};
      const done = Math.max(liveCounts.done, mem.done || 0);
      const completed = st.completed || Boolean(mem.completed);
      const active = art.id === currentArtId;
      const thumbSrc = completed ? art.color : art.ink;
      const badgeTxt = completed ? '✓ 8/8' : `${done}/8`;
      const subTxt = completed
        ? `已完稿 · 鎏金${liveCounts.done ? liveCounts.gold : (mem.gold || 0)}`
        : (done > 0 ? `进行中 ${done}/8 区` : '8 处惊喜待绘');

      return `
        <button type="button" class="sg-art-card ${active ? 'is-active' : ''} ${completed ? 'is-completed' : ''}"
          role="tab" aria-selected="${active}" data-art-id="${art.id}">
          <span class="sg-art-thumb-wrap">
            <img class="sg-art-thumb" src="${thumbSrc}" alt="${escapeHtml(art.title)}" loading="lazy" />
            <span class="sg-art-thumb-badge">${badgeTxt}</span>
          </span>
          <span class="sg-art-meta">
            <span class="sg-art-name">${art.icon} ${escapeHtml(art.shortTitle)}</span>
            <span class="sg-art-sub">${escapeHtml(subTxt)}</span>
          </span>
        </button>
      `;
    }).join('');

    galleryEl.querySelectorAll('[data-art-id]').forEach((btn) => {
      btn.onclick = () => switchArtwork(btn.dataset.artId);
    });
  }

  function renderHud() {
    const st = getCurState();
    const counts = countZoneStats(st);
    progressPillEl.innerHTML = `已完成 <strong>${counts.done}/${counts.total}</strong> 区 · <span class="sg-stat-gold">鎏金 ${counts.gold}</span> · <span class="sg-stat-matte">哑光 ${counts.matte}</span>`;

    zoneDotsEl.innerHTML = st.art.zones.map((z) => {
      const s = st.zoneStates.get(z.id);
      const tier = st.zoneGoldTier.get(z.id);
      const cls = s === 'gold'
        ? (tier === 'hard' || tier === 'buff' ? 'is-gold-hard' : 'is-gold')
        : s === 'matte_done' ? 'is-matte'
        : s === 'manual' ? 'is-manual'
        : s === 'retry' ? 'is-retry'
        : '';
      return `<span class="sg-zdot ${cls}" title="${escapeHtml(z.title)}"></span>`;
    }).join('');

    dlBtn.classList.toggle('is-gold-cta', counts.done >= counts.total);
    stageWrap.classList.toggle('is-manual-stage', dockMode === 'manual');
    canvas.classList.toggle('is-fill-mode', dockMode === 'manual' && (manualTool === 'fill' || manualTool === 'group'));
    canvas.classList.toggle('is-brush-mode', dockMode === 'manual' && manualTool === 'brush');
  }

  function renderPins() {
    const st = getCurState();
    pinsEl.classList.toggle('is-hidden', pinsHidden);
    pinsEl.classList.toggle('is-manual-painting', dockMode === 'manual');

    pinsEl.innerHTML = st.art.zones.map((z) => {
      const s = st.zoneStates.get(z.id);
      const tier = st.zoneGoldTier.get(z.id);
      const isSel = activeZoneId === z.id && dockMode !== 'idle';
      const cls = [
        s === 'gold' ? 'is-gold' : '',
        s === 'retry' ? 'is-retry' : '',
        s === 'manual' ? 'is-manual' : '',
        s === 'matte_done' ? 'is-matte-done' : '',
        isSel ? 'is-selected' : '',
      ].filter(Boolean).join(' ');

      const orb = s === 'gold'
        ? (tier === 'hard' ? '🔥' : '✨')
        : s === 'matte_done' ? '🎨'
        : s === 'manual' ? '🎨'
        : s === 'retry' ? '💧'
        : z.icon;

      const lbl = s === 'gold'
        ? `${tier === 'hard' ? '🔥 铁粉鎏金' : '✨ 鎏金全彩'} · ${z.title}`
        : s === 'matte_done' ? `🎨 哑光手涂 · ${z.title}`
        : s === 'manual' ? `🎨 待精细填色 · ${z.title}`
        : s === 'retry' ? `⚠️ 剩 1 次机会 · ${z.title}`
        : z.title;

      return `
        <button type="button" class="sg-pin ${cls}" data-zid="${z.id}"
          style="left:${z.anchor[0] * 100}%;top:${z.anchor[1] * 100}%" aria-label="${escapeHtml(z.title)}">
          <span class="sg-pin-orb">${orb}</span>
          <span class="sg-pin-lbl">${escapeHtml(lbl)}</span>
        </button>
      `;
    }).join('');

    pinsEl.querySelectorAll('[data-zid]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        openZone(btn.dataset.zid);
      };
    });
  }

  function renderDock() {
    const st = getCurState();
    const counts = countZoneStats(st);
    dockEl.className = 'sg-dock';

    // 1. Manual Real-Object Matte Coloring Studio Dock (V6: Single + Group Fill + Brush + Auto-Zoom)
    if (dockMode === 'manual' && activeZoneId) {
      const z = st.art.zones.find(x => x.id === activeZoneId);
      if (!z) { dockMode = 'idle'; setCameraFullView(false); renderDock(); return; }
      dockEl.classList.add('is-manual');
      const isRefining = st.zoneStates.get(z.id) === 'matte_done';
      const regEntry = ensureRegionMap(st.art);
      const regMap = regEntry && regEntry.ready ? regEntry : null;
      const isLoadingRegions = !!(regEntry && regEntry.loading && !regEntry.ready && !regEntry.failed);
      const prog = getZoneManualProgress(st, z.id);
      const canFinish = isRefining || prog.canFinish;
      const undoLen = (st.undoStacks.get(z.id) || []).length;
      const counterTxt = prog.isRealObject
        ? `已涂 ${prog.areaPct}% · ${prog.colored}/${prog.total} 处景物`
        : (isLoadingRegions ? '正在识别精细线稿…' : `已填 ${prog.colored}/${prog.total} 块`);

      const remObj = Math.max(1, prog.minObjTarget - prog.colored);
      const finishBtnTxt = isRefining
        ? '✓ 保存哑光配色'
        : (canFinish
          ? '✓ 完成本区哑光上色'
          : (prog.isRealObject
            ? `满55%或再涂 ${remObj} 处可完成`
            : `再填 ${remObj} 块可完成`));

      const zIdx = getZoneIndex(st.art, z.id);
      const inspReg = regMap && (hoverRegionId || lastInspectedRegionId)
        ? regMap.regionsById[hoverRegionId || lastInspectedRegionId]
        : null;
      const validInsp = inspReg && inspReg.zoneIdx === zIdx ? inspReg : null;
      const recSwatch = validInsp ? validInsp.swatch : null;
      const grpMembers = (validInsp && regMap.zoneGroups[zIdx])
        ? (regMap.zoneGroups[zIdx].get(validInsp.groupKey) || [])
        : [];
      const groupBadgeTxt = validInsp
        ? `🌿 同类组：${validInsp.groupLabel}（${grpMembers.length} 处）`
        : '🌿 悬停或点击任意景物，同类一键同色';
      const zoomBtnTxt = manualZoomed ? '🖼️ 切回全图' : '🔍 局部放大';
      const isObjectTool = manualTool === 'fill' || manualTool === 'group';

      dockEl.innerHTML = `
        <div class="sg-matte-top">
          <div class="sg-matte-title-group">
            <span class="sg-matte-zone-tag">🎨 ${escapeHtml(z.title)}</span>
            <span id="sg-matte-counter" class="sg-matte-counter">${counterTxt}</span>
            <span class="sg-matte-nogold-pill">纯白纸水粉 · 零金光</span>
          </div>
          <div class="sg-matte-mode-bar">
            <div class="sg-mode-tabs" role="tablist" aria-label="上色工具">
              <button type="button" class="sg-mode-tab ${manualTool === 'fill' ? 'is-active' : ''}" data-tool="fill" title="点击单处叶子/花盆/杯子独立上色">🍃 精细单体</button>
              <button type="button" class="sg-mode-tab ${manualTool === 'group' ? 'is-active' : ''}" data-tool="group" title="一键给本区同类叶子/花盆一起上色">🌿 同类连涂</button>
              <button type="button" class="sg-mode-tab ${manualTool === 'brush' ? 'is-active' : ''}" data-tool="brush" title="严格区内裁切的精细画笔">🖌️ 精细画笔</button>
            </div>
            ${manualTool === 'brush' ? `
              <div class="sg-brush-sizes" aria-label="画笔粗细">
                ${BRUSH_SIZES.map(b => `<button type="button" class="sg-bsz-btn ${activeBrushSize.id === b.id ? 'is-active' : ''}" data-bsz="${b.id}">${b.label}</button>`).join('')}
              </div>
            ` : ''}
            <button type="button" id="sg-zoom-toggle" class="sg-zoom-btn ${manualZoomed ? 'is-zoomed' : ''}" title="切换局部放大或全图预览">${zoomBtnTxt}</button>
          </div>
        </div>

        ${isObjectTool && regMap ? `
          <div class="sg-matte-assist-row">
            <button type="button" id="sg-hint-toggle" class="sg-assist-btn ${hintModeOn ? 'is-on' : ''}">
              💡 推荐配色点亮${hintModeOn ? ' · 已开' : ''}
            </button>
            <button type="button" id="sg-pick-hint" class="sg-assist-btn">
              <span id="sg-pick-hint-dot" class="sg-assist-dot" style="background:${recSwatch ? recSwatch.hex : activeColor.hex}"></span>
              <span id="sg-pick-hint-lbl">${recSwatch ? `吸取推荐色：${recSwatch.name}` : '🎨 吸取推荐色'}</span>
            </button>
            ${manualTool === 'group'
              ? `<span id="sg-group-badge" class="sg-group-pill">${escapeHtml(groupBadgeTxt)}</span>`
              : '<span class="sg-assist-note">100% 自由创作 · 实色水粉覆纸，黑墨线稿永远清晰在最上层</span>'}
          </div>
        ` : ''}

        <div class="sg-palette-row" role="radiogroup" aria-label="12色纯哑光水粉调色盘">
          ${MORANDI_PALETTE.map(c => `
            <button type="button" class="sg-swatch-btn ${activeColor.id === c.id ? 'is-active' : ''} ${recSwatch && recSwatch.id === c.id ? 'is-recommended' : ''}" data-cid="${c.id}" aria-label="${c.name}" title="${c.name}">
              <span class="sg-swatch-chip" style="background:${c.hex}"></span>
              <span class="sg-swatch-label">${c.name}</span>
              <span class="sg-swatch-rec-dot" aria-hidden="true"></span>
            </button>
          `).join('')}
        </div>

        <div class="sg-matte-footer">
          <span class="sg-matte-tip">${
            manualTool === 'group'
              ? '💡 同类连涂模式：悬停预览本区所有同类景物，点 1 次即可把同类叶子/花盆一起填色，不碰其他物件'
              : (manualTool === 'fill'
                ? (regMap
                  ? '💡 精细单体模式：轻触任意单叶、花盆、杯子或书脊即可纯白纸实色填涂；满 55% 或 4 处可完成，满 92% 自动定格'
                  : '💡 点画布虚线内任意区域填色，可随时换色，黑墨线稿清晰在最上层')
                : '💡 精细画笔模式：在虚线区内自由叠色，100% 实色水粉严格裁切不越界，黑墨线稿永远清晰在最上层')
          }</span>
          <div class="sg-matte-actions">
            <button type="button" class="sg-btn" id="sg-matte-undo" ${undoLen ? '' : 'disabled'}>↩ 撤销</button>
            <button type="button" class="sg-matte-done-btn ${canFinish ? 'is-ready' : ''}" id="sg-matte-finish" ${canFinish ? '' : 'disabled'}>
              ${finishBtnTxt}
            </button>
            <button type="button" class="sg-dock-close" id="sg-matte-pause">暂收</button>
          </div>
        </div>
      `;

      dockEl.querySelectorAll('[data-tool]').forEach(b => {
        b.onclick = () => {
          manualTool = b.dataset.tool;
          clearHoverMaskCache();
          if (manualTool === 'brush') {
            hoverRegionId = 0;
          }
          renderHud();
          renderDock();
        };
      });
      dockEl.querySelectorAll('[data-bsz]').forEach(b => {
        b.onclick = () => {
          activeBrushSize = BRUSH_SIZES.find(x => x.id === b.dataset.bsz) || BRUSH_SIZES[1];
          renderDock();
        };
      });
      const zoomBtn = document.getElementById('sg-zoom-toggle');
      if (zoomBtn) {
        zoomBtn.onclick = () => {
          if (manualZoomed) {
            setCameraFullView(false);
          } else {
            focusCameraOnZone(st, z, true);
          }
          renderDock();
        };
      }
      dockEl.querySelectorAll('[data-cid]').forEach(b => {
        b.onclick = () => {
          activeColor = MORANDI_PALETTE.find(x => x.id === b.dataset.cid) || MORANDI_PALETTE[0];
          clearHoverMaskCache();
          renderDock();
        };
      });
      const hintBtn = document.getElementById('sg-hint-toggle');
      if (hintBtn) {
        hintBtn.onclick = () => {
          hintModeOn = !hintModeOn;
          renderDock();
          showToast(
            hintModeOn
              ? '💡 已点亮各景物参考和谐色点！依然 100% 自由选色，随心涂绘～'
              : '💡 已关闭推荐配色参考点，回归纯粹素雅白纸墨线',
            true,
            2800
          );
        };
      }
      const pickHintBtn = document.getElementById('sg-pick-hint');
      if (pickHintBtn) {
        pickHintBtn.onclick = () => pickRecommendedSwatchForActiveZone(st, z);
      }
      document.getElementById('sg-matte-undo').onclick = () => undoManualStep(st, z);
      document.getElementById('sg-matte-finish').onclick = () => lockZoneMatteDone(st, z);
      document.getElementById('sg-matte-pause').onclick = () => {
        dockMode = 'idle';
        activeZoneId = null;
        hoverRegionId = 0;
        clearHoverMaskCache();
        setCameraFullView(false);
        renderAllUI();
      };
      return;
    }

    // 2. Quiz Mode (Active Question / Right Confirmation / 2nd-Wrong Transition)
    if ((dockMode === 'quiz' || dockMode === 'quiz_right' || dockMode === 'quiz_fail') && activeZoneId) {
      const z = st.art.zones.find(x => x.id === activeZoneId);
      const q = st.zoneQ.get(activeZoneId);
      if (!z || !q) { dockMode = 'idle'; renderDock(); return; }
      dockEl.classList.add('is-quiz');

      if (dockMode === 'quiz_right') {
        const res = lastQuizResult || { q };
        dockEl.innerHTML = `
          <div class="sg-quiz-head">
            <div class="sg-quiz-badges">
              <span class="sg-quiz-zone-pill">${z.icon} ${escapeHtml(z.title)}</span>
              ${renderDiffPill(q.difficulty)}
            </div>
            <button type="button" class="sg-dock-close" id="sg-q-close">收起</button>
          </div>
          <div class="sg-quiz-banner is-right">
            <strong>${res.viaBuff ? '✨ 命运轮盘·灵感神笔直通鎏金！' : (res.isHard ? '🔥 高难题答对 · 解锁星芒徽章与加倍鎏金圣光！' : '✨ 答对了！300% 鎏金全彩绽放！')}</strong>
            <span>${escapeHtml(q.roast || `原来他${q.fact}！`)}</span>
          </div>
          <div class="sg-quiz-cta-row">
            <button type="button" class="sg-act-btn is-gold" id="sg-q-next">✨ 欣赏鎏金画卷 · 继续探索 →</button>
          </div>
        `;
        const closeQuiz = () => { dockMode = 'idle'; activeZoneId = null; renderAllUI(); };
        document.getElementById('sg-q-close').onclick = closeQuiz;
        document.getElementById('sg-q-next').onclick = closeQuiz;
        return;
      }

      if (dockMode === 'quiz_fail') {
        const trueAns = q.options[q.answer];
        dockEl.innerHTML = `
          <div class="sg-quiz-head">
            <div class="sg-quiz-badges">
              <span class="sg-quiz-zone-pill">${z.icon} ${escapeHtml(z.title)}</span>
              ${renderDiffPill(q.difficulty)}
            </div>
            <button type="button" class="sg-dock-close" id="sg-q-close">稍后再涂</button>
          </div>
          <div class="sg-quiz-banner is-fail">
            <strong>🎨 2 次机会用完 · 正确答案：${escapeHtml(trueAns)}</strong>
            <span>${escapeHtml(q.roast || `原来他${q.fact}。`)} — 本区金粉已收起，现在换你亲手挑选 12 色植物哑光颜料，按真实景物轮廓逐一填色（配好色一样惊艳，只是没有金光哦）！</span>
          </div>
          <div class="sg-quiz-cta-row">
            <button type="button" class="sg-act-btn" id="sg-go-manual">🎨 打开精细哑光调色盘 · 开始上色</button>
          </div>
        `;
        document.getElementById('sg-q-close').onclick = () => { dockMode = 'idle'; activeZoneId = null; renderAllUI(); };
        document.getElementById('sg-go-manual').onclick = () => startManualPainting(z.id);
        return;
      }

      // Active Quiz Question
      const wrongCnt = st.wrongCounts.get(z.id) || 0;
      const elimSet = st.eliminatedOpts.get(z.id) || new Set();
      const order = st.zoneOptOrder.get(z.id) || q.options.map((_, i) => i);
      const isLastChance = wrongCnt >= 1;

      dockEl.innerHTML = `
        <div class="sg-quiz-head">
          <div class="sg-quiz-badges">
            <span class="sg-quiz-zone-pill">${z.icon} ${escapeHtml(z.title)}</span>
            ${renderDiffPill(q.difficulty)}
            <span class="sg-quiz-chance ${isLastChance ? 'is-last' : ''}">${isLastChance ? '⚠️ 最后 1 次重答机会' : '最多答 2 次'}</span>
          </div>
          <button type="button" class="sg-dock-close" id="sg-q-close">✕ 换个区域</button>
        </div>
        ${q.difficulty === 'hard' && !isLastChance ? '<div class="sg-quiz-hard-hint">🔥 高难铁粉题奖励：答对额外解锁星芒徽章与加倍鎏金光晕！</div>' : ''}
        ${lastQuizNudge ? `<div class="sg-quiz-banner is-nudge">${escapeHtml(lastQuizNudge)}</div>` : ''}
        <p class="sg-quiz-q">${escapeHtml(q.q)}</p>
        <div class="sg-quiz-opts">
          ${order.map((origIdx) => {
            const isIdk = origIdx === q.idkIndex;
            const isElim = !isIdk && elimSet.has(origIdx);
            const txt = q.options[origIdx];
            return `
              <button type="button" class="sg-qopt ${isIdk ? 'ljq-idk-btn' : ''} ${isElim ? 'is-eliminated' : ''}"
                data-oidx="${origIdx}" ${isElim ? 'disabled' : ''}>
                <span>${escapeHtml(txt)}</span>
                ${isIdk ? '<span class="ljq-idk-tag">🎲 命运轮盘</span>' : (isElim ? '<span style="font-size:10px;opacity:.8">已排错</span>' : '')}
              </button>
            `;
          }).join('')}
        </div>
      `;

      document.getElementById('sg-q-close').onclick = () => {
        dockMode = 'idle';
        activeZoneId = null;
        lastQuizNudge = '';
        renderAllUI();
      };

      dockEl.querySelectorAll('.sg-qopt:not(:disabled)').forEach((btn) => {
        btn.onclick = () => handleQuizAnswer(st, z, q, Number(btn.dataset.oidx));
      });
      return;
    }

    // 3. Completed Artwork Celebration Dock
    if (counts.done >= counts.total) {
      dockEl.classList.add('is-complete');
      dockEl.innerHTML = `
        <div class="sg-complete-bar">
          <div class="sg-complete-copy">
            <strong>🎉 《${escapeHtml(st.art.title)}》全 8 区完稿！（鎏金 ${counts.gold} · 精细哑光 ${counts.matte}）</strong>
            <span>点任意哑光区可继续微调配色，点鎏金区可重放圣光——快保存你的专属作品吧！</span>
          </div>
          <div class="sg-complete-actions">
            <button type="button" class="sg-act-btn is-gold" id="sg-comp-dl">📸 下载完整画作</button>
            <button type="button" class="sg-act-btn" id="sg-comp-card">🏆 撕纸成绩卡</button>
            <button type="button" class="sg-act-btn is-ghost" id="sg-comp-next">🖼️ 下一张画卷</button>
          </div>
        </div>
      `;
      document.getElementById('sg-comp-dl').onclick = downloadFullArtworkPng;
      document.getElementById('sg-comp-card').onclick = () => openCompletionModal(st);
      document.getElementById('sg-comp-next').onclick = switchToNextArtwork;
      return;
    }

    // 4. Default Idle Dock: Clean 8-Zone Interactive Index
    dockEl.innerHTML = `
      <div class="sg-idle-head">
        <strong>🎨 《${escapeHtml(st.art.title)}》· 点画卷或下方任意区域开启上色</strong>
        <span>答对 = 300% 鎏金全彩 · 2次错 = 精细哑光手涂</span>
      </div>
      <div class="sg-zone-chips">
        ${st.art.zones.map((z) => {
          const s = st.zoneStates.get(z.id);
          const tier = st.zoneGoldTier.get(z.id);
          const cls = s === 'gold' ? 'is-gold'
            : s === 'matte_done' ? 'is-matte-done'
            : s === 'manual' ? 'is-manual'
            : s === 'retry' ? 'is-retry'
            : '';
          const tag = s === 'gold' ? (tier === 'hard' ? '🔥' : '✨')
            : s === 'matte_done' ? '🎨'
            : s === 'manual' ? '填色!'
            : s === 'retry' ? '1/2'
            : '';
          return `
            <button type="button" class="sg-zchip ${cls}" data-zid="${z.id}">
              <span class="sg-zchip-main"><span>${z.icon}</span><span class="sg-zchip-name">${escapeHtml(z.title)}</span></span>
              ${tag ? `<span class="sg-zchip-tag">${tag}</span>` : ''}
            </button>
          `;
        }).join('')}
      </div>
    `;

    dockEl.querySelectorAll('[data-zid]').forEach((btn) => {
      btn.onclick = () => openZone(btn.dataset.zid);
    });
  }

  function renderAllUI() {
    renderGalleryStrip();
    renderHud();
    renderPins();
    renderDock();
  }

  /* --------------------------------------------------------------------------
   * Quiz Answer & Option D Roulette Handler
   * -------------------------------------------------------------------------- */
  function handleQuizAnswer(st, zone, q, chosenIdx) {
    // Option D ("我不知道 / 谁在乎") -> Visible Random Roulette!
    if (chosenIdx === q.idkIndex) {
      const rouletteEffects = {
        buff: {
          title: '灵感神笔 · 鎏金直通！',
          desc: '阿蓝帮你落下一笔圣光，该区域直接 300% 金光全彩绽放！',
        },
        neutral: {
          title: '换一幅草图 · 免费换题',
          desc: '跳过这道题，马上为你换一道新题继续挑战！',
        },
        penalty: {
          title: '蓝猫打翻调色盘 · 手动哑光填色！',
          desc: '8.7kg 蓝猫把金粉藏起来了，请亲手挑选哑光色彩精细填满此区！',
        },
      };

      const finishRoulette = (res) => {
        st.session.record(q, q.idkIndex, res);
        if (res.kind === 'buff') {
          unlockZoneGold(st, zone, q, { viaBuff: true });
        } else if (res.kind === 'neutral') {
          const freshQ = st.session.next();
          st.zoneQ.set(zone.id, freshQ);
          st.wrongCounts.set(zone.id, 0);
          st.eliminatedOpts.set(zone.id, new Set());
          st.zoneStates.set(zone.id, 'locked');
          const realIdxs = [];
          for (let i = 0; i < freshQ.options.length; i++) {
            if (i !== freshQ.idkIndex) realIdxs.push(i);
          }
          const sh = (window.LJQuizCore && window.LJQuizCore.shuffle)
            ? window.LJQuizCore.shuffle(realIdxs)
            : realIdxs.sort(() => Math.random() - 0.5);
          sh.push(freshQ.idkIndex);
          st.zoneOptOrder.set(zone.id, sh);
          lastQuizNudge = '🌀 免费换题生效！已为你换了一张新草图题目，继续挑战吧～';
          dockMode = 'quiz';
          activeZoneId = zone.id;
          renderAllUI();
        } else {
          enterZoneManual(st, zone, q, { viaRoulettePenalty: true });
        }
      };

      if (window.LJQuizCore && typeof window.LJQuizCore.rollRoulette === 'function') {
        window.LJQuizCore.rollRoulette({
          gameEffects: rouletteEffects,
          onComplete: finishRoulette,
        });
      } else {
        const r = Math.random();
        const kind = r < 0.38 ? 'buff' : (r < 0.68 ? 'neutral' : 'penalty');
        finishRoulette({ kind, ...rouletteEffects[kind] });
      }
      return;
    }

    // Correct Real Option!
    if (chosenIdx === q.answer) {
      st.session.record(q, chosenIdx);
      lastQuizNudge = '';
      unlockZoneGold(st, zone, q, { viaBuff: false });
      return;
    }

    // Wrong Real Option (Strict Max 1 Retry!)
    const nextWrong = (st.wrongCounts.get(zone.id) || 0) + 1;
    st.wrongCounts.set(zone.id, nextWrong);
    st.eliminatedOpts.get(zone.id).add(chosenIdx);

    stageWrap.classList.remove('is-shake');
    void stageWrap.offsetWidth;
    stageWrap.classList.add('is-shake');

    if (nextWrong === 1) {
      st.zoneStates.set(zone.id, 'retry');
      playWrongNudge();
      lastQuizNudge = `❌ 差一点点！已划掉这个错误选项，还剩最后 1 次机会（线索分类：${q.category || '关于阿蓝'}；再错将进入精细哑光手动填色！）`;
      renderAllUI();
    } else {
      st.session.record(q, chosenIdx);
      lastQuizNudge = '';
      enterZoneManual(st, zone, q, { viaRoulettePenalty: false });
    }
  }

  /* --------------------------------------------------------------------------
   * Manual Real-Object Coloring Interactions (Single Fill + Group Fill + Inspiration + Clipped Brush)
   * -------------------------------------------------------------------------- */
  function updateSwatchHintHighlight(regMap, rid, zIdx) {
    if (dockMode !== 'manual') return;
    const reg = regMap && rid ? regMap.regionsById[rid] : null;
    const valid = (reg && reg.zoneIdx === zIdx) ? reg : null;
    const sw = valid ? valid.swatch : null;
    dockEl.querySelectorAll('.sg-swatch-btn[data-cid]').forEach((btn) => {
      btn.classList.toggle('is-recommended', !!(sw && btn.dataset.cid === sw.id));
    });
    const lbl = document.getElementById('sg-pick-hint-lbl');
    const dot = document.getElementById('sg-pick-hint-dot');
    if (lbl) lbl.textContent = sw ? `吸取推荐色：${sw.name}` : '🎨 吸取推荐色';
    if (dot) dot.style.background = sw ? sw.hex : activeColor.hex;

    const grpBadge = document.getElementById('sg-group-badge');
    if (grpBadge) {
      if (valid && regMap.zoneGroups[zIdx]) {
        const members = regMap.zoneGroups[zIdx].get(valid.groupKey) || [];
        grpBadge.textContent = `🌿 同类组：${valid.groupLabel}（${members.length} 处）`;
      } else {
        grpBadge.textContent = '🌿 悬停或点击任意景物，同类一键同色';
      }
    }
  }

  function pickRecommendedSwatchForActiveZone(st, zone) {
    const regMap = getReadyRegionMap(st.art.id);
    if (!regMap) return;
    const zIdx = getZoneIndex(st.art, zone.id);
    if (zIdx < 0) return;

    let targetReg = null;
    const candRid = hoverRegionId || lastInspectedRegionId;
    if (candRid && regMap.regionsById[candRid] && regMap.regionsById[candRid].zoneIdx === zIdx) {
      targetReg = regMap.regionsById[candRid];
    }
    if (!targetReg || st.regionColors.get(targetReg.id)) {
      const zRegions = regMap.zones[zIdx] || [];
      const nextUncolored = zRegions.find(r => !st.regionColors.get(r.id) && !st.regionBrushed.get(r.id));
      if (nextUncolored) targetReg = nextUncolored;
      else if (!targetReg && zRegions.length) targetReg = zRegions[0];
    }
    if (!targetReg) return;

    activeColor = targetReg.swatch;
    lastInspectedRegionId = targetReg.id;
    flashRegion = {
      artId: st.art.id,
      rid: targetReg.id,
      colorHex: activeColor.hex,
      until: time + 0.95,
    };
    clearHoverMaskCache();
    playMatteFillPop(0);
    renderDock();
    showToast(`🎨 已为你选中参考和谐色「${activeColor.name}」，点击高亮景物即可填色（也可随时换其他色）`, true, 3000);
  }

  function undoManualStep(st, zone) {
    const stack = st.undoStacks.get(zone.id);
    if (!stack || !stack.length) return;
    const act = stack.pop();
    if (act.type === 'region') {
      regionRipples = regionRipples.filter(r => !(r.artId === st.art.id && r.rid === act.rid));
      if (act.prevColor) st.regionColors.set(act.rid, act.prevColor);
      else st.regionColors.delete(act.rid);
    } else if (act.type === 'group') {
      const ridSet = new Set(act.items.map(it => it.rid));
      regionRipples = regionRipples.filter(r => !(r.artId === st.art.id && ridSet.has(r.rid)));
      for (let i = 0; i < act.items.length; i++) {
        const it = act.items[i];
        if (it.prevColor) st.regionColors.set(it.rid, it.prevColor);
        else st.regionColors.delete(it.rid);
      }
    } else if (act.type === 'cell') {
      st.subColors.get(zone.id)[act.idx] = act.prevColor;
    } else if (act.type === 'brush') {
      const strokes = st.brushStrokes.get(zone.id);
      strokes.pop();
      recomputeBrushedCoverage(st, zone);
    }
    matteCacheDirty = true;
    renderDock();
  }

  function recomputeBrushedCoverage(st, zone) {
    const strokes = st.brushStrokes.get(zone.id) || [];
    const regMap = getReadyRegionMap(st.art.id);
    const zIdx = getZoneIndex(st.art, zone.id);

    if (regMap && zIdx >= 0) {
      const zRegions = regMap.zones[zIdx] || [];
      for (let i = 0; i < zRegions.length; i++) {
        const reg = zRegions[i];
        const samples = reg.samples;
        if (!samples || !samples.length) continue;
        let hit = 0;
        for (let si = 0; si < samples.length; si++) {
          const sx = samples[si][0];
          const sy = samples[si][1];
          let touched = false;
          for (let k = 0; k < strokes.length && !touched; k++) {
            const stObj = strokes[k];
            const r2 = (stObj.radius * 1.15) ** 2;
            const pts = stObj.pts;
            for (let p = 0; p < pts.length; p++) {
              const dx = sx - pts[p][0], dy = sy - pts[p][1];
              if (dx * dx + dy * dy <= r2) { touched = true; break; }
            }
          }
          if (touched) hit++;
        }
        if (hit / samples.length >= 0.30) st.regionBrushed.set(reg.id, true);
        else st.regionBrushed.delete(reg.id);
      }
      return;
    }

    // Fallback Voronoi brush coverage
    const flags = new Array(zone.cells.length).fill(false);
    for (let ci = 0; ci < zone.cells.length; ci++) {
      const samples = zone.cells[ci].samples;
      if (!samples || !samples.length) continue;
      let hit = 0;
      for (let si = 0; si < samples.length; si++) {
        const sx = samples[si][0] * MW;
        const sy = samples[si][1] * MH;
        let touched = false;
        for (let k = 0; k < strokes.length && !touched; k++) {
          const stObj = strokes[k];
          const r2 = (stObj.radius * 1.15) ** 2;
          const pts = stObj.pts;
          for (let p = 0; p < pts.length; p++) {
            const dx = sx - pts[p][0], dy = sy - pts[p][1];
            if (dx * dx + dy * dy <= r2) { touched = true; break; }
          }
        }
        if (touched) hit++;
      }
      if (hit / samples.length >= 0.32) flags[ci] = true;
    }
    st.subBrushed.set(zone.id, flags);
  }

  function findZoneAtNorm(st, nx, ny) {
    const regMap = getReadyRegionMap(st.art.id);
    if (regMap) {
      const rx = Math.max(0, Math.min(regMap.w - 1, Math.floor(nx * regMap.w)));
      const ry = Math.max(0, Math.min(regMap.h - 1, Math.floor(ny * regMap.h)));
      const zi = regMap.zoneIds[ry * regMap.w + rx];
      if (zi >= 0 && zi < st.art.zones.length) return st.art.zones[zi];
    }
    for (let i = 0; i < st.art.zones.length; i++) {
      const z = st.art.zones[i];
      if (pointInPoly(nx, ny, z.poly)) return z;
    }
    return null;
  }

  function findRegionInZoneAtNorm(regMap, zIdx, nx, ny) {
    if (!regMap || zIdx < 0) return 0;
    const rx = Math.max(0, Math.min(regMap.w - 1, Math.floor(nx * regMap.w)));
    const ry = Math.max(0, Math.min(regMap.h - 1, Math.floor(ny * regMap.h)));
    const p = ry * regMap.w + rx;
    if (regMap.zoneIds[p] !== zIdx) return 0;
    return regMap.regIds[p] || 0;
  }

  function findCellAtNorm(zone, nx, ny) {
    let bestIdx = 0, bestD = Infinity;
    for (let i = 0; i < zone.cells.length; i++) {
      const s = zone.cells[i].seed;
      const d = Math.hypot((nx - s[0]) * ASPECT, ny - s[1]);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    return bestIdx;
  }

  function checkManualAutoLock(st, zone) {
    if (st.zoneStates.get(zone.id) !== 'manual') return;
    const prog = getZoneManualProgress(st, zone.id);
    if (prog.shouldAutoLock) {
      clearTimeout(autoLockTimer);
      autoLockTimer = setTimeout(() => {
        if (currentArtId === st.art.id && dockMode === 'manual' && activeZoneId === zone.id && st.zoneStates.get(zone.id) === 'manual') {
          lockZoneMatteDone(st, zone);
        }
      }, 440);
    }
  }

  function fillRealObjectRegion(st, zone, regMap, rid, nx, ny) {
    const reg = regMap.regionsById[rid];
    if (!reg) return;
    const prev = st.regionColors.get(rid) || null;
    if (prev === activeColor.hex) {
      // Same color already filled — light tactile feedback without polluting undo stack
      playMatteFillPop(0);
      lastInspectedRegionId = rid;
      return;
    }

    st.undoStacks.get(zone.id).push({ type: 'region', rid, prevColor: prev });
    st.regionColors.set(rid, activeColor.hex);
    lastInspectedRegionId = rid;
    if (flashRegion && flashRegion.rid === rid) flashRegion = null;

    const cx = Math.max(0, Math.min(regMap.w - 1, nx * regMap.w));
    const cy = Math.max(0, Math.min(regMap.h - 1, ny * regMap.h));
    const [bx0, by0, bx1, by1] = reg.bbox;
    const maxR = Math.max(
      24,
      Math.hypot(Math.max(cx - bx0, bx1 - cx), Math.max(cy - by0, by1 - cy)) + 6
    );

    regionRipples = regionRipples.filter(r => !(r.artId === st.art.id && r.rid === rid));
    regionRipples.push({
      artId: st.art.id,
      zoneId: zone.id,
      rid,
      prevColor: prev,
      color: activeColor.hex,
      cx,
      cy,
      r: 5,
      maxR,
    });

    const prog = getZoneManualProgress(st, zone.id);
    playMatteFillPop(prog.colored);
    matteCacheDirty = true;
    renderDock();
    checkManualAutoLock(st, zone);
  }

  function fillRealObjectGroup(st, zone, regMap, rid, nx, ny) {
    const baseReg = regMap.regionsById[rid];
    if (!baseReg) return;
    const zIdx = baseReg.zoneIdx;
    const members = (regMap.zoneGroups[zIdx] && regMap.zoneGroups[zIdx].get(baseReg.groupKey)) || [baseReg];
    const changed = [];
    for (let i = 0; i < members.length; i++) {
      const reg = members[i];
      const prev = st.regionColors.get(reg.id) || null;
      if (prev !== activeColor.hex) {
        changed.push({ reg, prev });
      }
    }
    if (!changed.length) {
      playMatteFillPop(0);
      lastInspectedRegionId = rid;
      return;
    }

    st.undoStacks.get(zone.id).push({
      type: 'group',
      items: changed.map(({ reg, prev }) => ({ rid: reg.id, prevColor: prev })),
    });
    lastInspectedRegionId = rid;

    const changedSet = new Set(changed.map(c => c.reg.id));
    if (flashRegion && changedSet.has(flashRegion.rid)) flashRegion = null;
    regionRipples = regionRipples.filter(r => !(r.artId === st.art.id && changedSet.has(r.rid)));

    for (let i = 0; i < changed.length; i++) {
      const { reg, prev } = changed[i];
      st.regionColors.set(reg.id, activeColor.hex);
      const isTapped = reg.id === rid;
      const cx = Math.max(0, Math.min(regMap.w - 1, (isTapped ? nx : reg.dotX) * regMap.w));
      const cy = Math.max(0, Math.min(regMap.h - 1, (isTapped ? ny : reg.dotY) * regMap.h));
      const [bx0, by0, bx1, by1] = reg.bbox;
      const maxR = Math.max(
        24,
        Math.hypot(Math.max(cx - bx0, bx1 - cx), Math.max(cy - by0, by1 - cy)) + 6
      );
      regionRipples.push({
        artId: st.art.id,
        zoneId: zone.id,
        rid: reg.id,
        prevColor: prev,
        color: activeColor.hex,
        cx,
        cy,
        r: 5,
        maxR,
      });
    }

    const prog = getZoneManualProgress(st, zone.id);
    playMatteFillPop(prog.colored);
    matteCacheDirty = true;
    renderDock();
    if (changed.length > 1) {
      showToast(`🌿 同类连涂：已用「${activeColor.name}」一次填好 ${changed.length} 处${baseReg.groupLabel}！`, true, 2400);
    }
    checkManualAutoLock(st, zone);
  }

  function fillSubRegionFallback(st, zone, cellIdx, tapMx, tapMy) {
    const colors = st.subColors.get(zone.id);
    const prev = colors[cellIdx];
    st.undoStacks.get(zone.id).push({ type: 'cell', idx: cellIdx, prevColor: prev });
    colors[cellIdx] = activeColor.hex;

    const maxR = Math.hypot((zone.bbox.maxX - zone.bbox.minX) * MW, (zone.bbox.maxY - zone.bbox.minY) * MH) * 0.58;
    cellRipples = cellRipples.filter(r => !(r.zoneId === zone.id && r.cellIdx === cellIdx));
    cellRipples.push({
      zoneId: zone.id,
      cellIdx,
      prevColor: prev || null,
      color: activeColor.hex,
      cx: tapMx,
      cy: tapMy,
      r: 8,
      maxR: Math.max(96, maxR),
    });

    const prog = getZoneManualProgress(st, zone.id);
    playMatteFillPop(prog.colored);
    matteCacheDirty = true;
    renderDock();
    checkManualAutoLock(st, zone);
  }

  /* --------------------------------------------------------------------------
   * Pointer Events on Canvas (Mobile Tap + Desktop O(1) Object Hover + Clipped Brush)
   * -------------------------------------------------------------------------- */
  let pointerDown = false;
  let downClient = null;
  let activeStroke = null;
  let brushSfxCd = 0;
  let brushRecalcCd = 0;

  function clientToCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const vp = getCameraViewport();
    const mx = Math.max(0, Math.min(MW, vp.vx + u * vp.vw));
    const my = Math.max(0, Math.min(MH, vp.vy + v * vp.vh));
    return { nx: mx / MW, ny: my / MH, mx, my };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const st = getCurState();
    const pt = clientToCanvasCoords(e.clientX, e.clientY);
    downClient = { x: e.clientX, y: e.clientY };

    if (dockMode === 'manual' && manualTool === 'brush' && activeZoneId) {
      const z = st.art.zones.find(x => x.id === activeZoneId);
      if (z && pointInPoly(pt.nx, pt.ny, z.poly)) {
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        pointerDown = true;
        activeStroke = { color: activeColor.hex, radius: activeBrushSize.r, pts: [[pt.mx, pt.my]] };
        st.brushStrokes.get(z.id).push(activeStroke);
        st.undoStacks.get(z.id).push({ type: 'brush' });
        matteCacheDirty = true;
        if (brushSfxCd <= 0) { brushSfxCd = 0.08; playBrushWhisper(); }
      }
      return;
    }

    pointerDown = true;
  });

  canvas.addEventListener('pointermove', (e) => {
    const st = getCurState();
    const pt = clientToCanvasCoords(e.clientX, e.clientY);

    // Brush dragging
    if (pointerDown && dockMode === 'manual' && manualTool === 'brush' && activeStroke && activeZoneId) {
      const pts = activeStroke.pts;
      const last = pts[pts.length - 1];
      if (Math.hypot(pt.mx - last[0], pt.my - last[1]) >= 4) {
        pts.push([pt.mx, pt.my]);
        matteCacheDirty = true;
        if (brushSfxCd <= 0) { brushSfxCd = 0.085; playBrushWhisper(); }
        if (brushRecalcCd <= 0) {
          brushRecalcCd = 0.2;
          const z = st.art.zones.find(x => x.id === activeZoneId);
          if (z) {
            recomputeBrushedCoverage(st, z);
            const cEl = document.getElementById('sg-matte-counter');
            if (cEl) {
              const p = getZoneManualProgress(st, z.id);
              cEl.textContent = p.isRealObject
                ? `已涂 ${p.areaPct}% · ${p.colored}/${p.total} 处景物`
                : `已填 ${p.colored}/${p.total} 块`;
            }
          }
        }
      }
      return;
    }

    // Real-time hover feedback (desktop mouse / stylus)
    if (e.pointerType !== 'touch') {
      if (dockMode === 'manual' && activeZoneId) {
        const zIdx = getZoneIndex(st.art, activeZoneId);
        const z = st.art.zones[zIdx];
        const regMap = getReadyRegionMap(st.art.id);
        const isObjTool = manualTool === 'fill' || manualTool === 'group';
        if (isObjTool && regMap && z) {
          const rid = findRegionInZoneAtNorm(regMap, zIdx, pt.nx, pt.ny);
          if (rid !== hoverRegionId) {
            hoverRegionId = rid;
            if (rid > 0) lastInspectedRegionId = rid;
            hoverZoneId = rid ? z.id : null;
            hoverCellIdx = -1;
            updateSwatchHintHighlight(regMap, rid || lastInspectedRegionId, zIdx);
          }
        } else if (z && pointInPoly(pt.nx, pt.ny, z.poly)) {
          hoverZoneId = z.id;
          hoverRegionId = 0;
          hoverCellIdx = isObjTool ? findCellAtNorm(z, pt.nx, pt.ny) : -1;
        } else {
          hoverZoneId = null;
          hoverRegionId = 0;
          hoverCellIdx = -1;
        }
      } else {
        const z = findZoneAtNorm(st, pt.nx, pt.ny);
        hoverZoneId = z ? z.id : null;
        hoverRegionId = 0;
        hoverCellIdx = -1;
      }
    }
  });

  function finishPointer(e) {
    const st = getCurState();
    const wasDown = pointerDown;
    pointerDown = false;

    if (activeStroke && activeZoneId) {
      const z = st.art.zones.find(x => x.id === activeZoneId);
      activeStroke = null;
      if (z) {
        recomputeBrushedCoverage(st, z);
        renderDock();
        checkManualAutoLock(st, z);
      }
      downClient = null;
      return;
    }

    if (!wasDown || !downClient || !e) {
      downClient = null;
      return;
    }

    const moveDist = Math.hypot(e.clientX - downClient.x, e.clientY - downClient.y);
    downClient = null;
    if (moveDist > 14) return; // Ignore page scroll drags!

    const pt = clientToCanvasCoords(e.clientX, e.clientY);

    // Tap inside Manual Single-Object or Group-Fill Mode
    if (dockMode === 'manual' && (manualTool === 'fill' || manualTool === 'group') && activeZoneId) {
      const zIdx = getZoneIndex(st.art, activeZoneId);
      const z = st.art.zones[zIdx];
      const regEntry = ensureRegionMap(st.art);
      const regMap = regEntry && regEntry.ready ? regEntry : null;

      if (regMap && z) {
        const rid = findRegionInZoneAtNorm(regMap, zIdx, pt.nx, pt.ny);
        if (rid > 0) {
          if (manualTool === 'group') {
            fillRealObjectGroup(st, z, regMap, rid, pt.nx, pt.ny);
          } else {
            fillRealObjectRegion(st, z, regMap, rid, pt.nx, pt.ny);
          }
          if (e.pointerType === 'touch') {
            hoverRegionId = 0;
            clearHoverMaskCache();
          }
        } else {
          showToast('💡 请点击高亮虚线区域内的景物轮廓进行填色，或点击「暂收」切换其他区域', true, 2600);
        }
        return;
      }

      if (regEntry && regEntry.loading && !regEntry.failed) {
        showToast('⏳ 正在加载精细景物轮廓，请稍候一秒再点击～', true, 1600);
        return;
      }

      // Graceful Voronoi fallback ONLY if region map fetch failed
      if (z && pointInPoly(pt.nx, pt.ny, z.poly)) {
        const ci = findCellAtNorm(z, pt.nx, pt.ny);
        fillSubRegionFallback(st, z, ci, pt.mx, pt.my);
      } else {
        showToast('💡 请点击高亮虚线区域内的色块进行填充，或点击「暂收」切换其他区域', true, 2600);
      }
      return;
    }

    // Tap directly on ANY of the 8 zones on canvas!
    const hitZone = findZoneAtNorm(st, pt.nx, pt.ny);
    if (hitZone) openZone(hitZone.id);
  }

  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', () => {
    pointerDown = false;
    activeStroke = null;
    downClient = null;
  });
  canvas.addEventListener('pointerleave', () => {
    hoverZoneId = null;
    hoverCellIdx = -1;
    hoverRegionId = 0;
    clearHoverMaskCache();
    if (dockMode === 'manual' && activeZoneId) {
      const st = getCurState();
      updateSwatchHintHighlight(getReadyRegionMap(st.art.id), lastInspectedRegionId, getZoneIndex(st.art, activeZoneId));
    }
  });

  /* --------------------------------------------------------------------------
   * Switch & Reset Artworks
   * -------------------------------------------------------------------------- */
  function switchArtwork(artId) {
    if (!artStates.has(artId)) return;
    clearTimeout(autoLockTimer);
    autoLockTimer = null;
    currentArtId = artId;
    dockMode = 'idle';
    activeZoneId = null;
    lastQuizNudge = '';
    hoverZoneId = null;
    hoverCellIdx = -1;
    hoverRegionId = 0;
    lastInspectedRegionId = 0;
    flashRegion = null;
    clearHoverMaskCache();
    setCameraFullView(true);
    regionRipples = [];
    cellRipples = [];
    sunbursts = [];
    goldWaves = [];
    goldFlash = null;
    sparkles = [];
    grandSweepX = -1;

    ensureArtImages(getCurArt());
    ensureRegionMap(getCurArt());
    matteCacheDirty = true;
    renderAllUI();
    renderFrame(0.016);
  }

  function switchToNextArtwork() {
    const idx = ARTWORKS.findIndex(a => a.id === currentArtId);
    // Prefer an unfinished artwork if one exists; otherwise cycle to next
    for (let step = 1; step <= ARTWORKS.length; step++) {
      const cand = ARTWORKS[(idx + step) % ARTWORKS.length];
      if (!artStates.get(cand.id).completed) {
        switchArtwork(cand.id);
        return;
      }
    }
    switchArtwork(ARTWORKS[(idx + 1) % ARTWORKS.length].id);
  }

  function resetArtwork(artId) {
    const art = ARTWORKS.find(a => a.id === artId) || getCurArt();
    clearTimeout(autoLockTimer);
    autoLockTimer = null;
    initArtState(art);
    saveGallerySummary(art.id, { done: 0, gold: 0, matte: 0, completed: false });
    if (currentArtId === art.id) {
      dockMode = 'idle';
      activeZoneId = null;
      lastQuizNudge = '';
      hoverZoneId = null;
      hoverCellIdx = -1;
      hoverRegionId = 0;
      lastInspectedRegionId = 0;
      flashRegion = null;
      clearHoverMaskCache();
      manualTool = 'fill';
      setCameraFullView(true);
      regionRipples = [];
      cellRipples = [];
      sunbursts = [];
      goldWaves = [];
      goldFlash = null;
      sparkles = [];
      grandSweepX = -1;
      matteCacheDirty = true;
      renderAllUI();
      showToast(`↺ 已铺好全新黑白线稿《${art.title}》，重新开始挑战吧！`);
    } else {
      renderGalleryStrip();
    }
  }

  /* --------------------------------------------------------------------------
   * Main Real-Time Easel Canvas Renderer (60fps)
   * -------------------------------------------------------------------------- */
  function resize() {
    const rect = stageWrap.getBoundingClientRect();
    if (!rect.width) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(260, Math.round(rect.width));
    H = Math.max(146, Math.round(rect.height));
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function renderFrame(dt) {
    time += dt;
    if (brushSfxCd > 0) brushSfxCd -= dt;
    if (brushRecalcCd > 0) brushRecalcCd -= dt;

    // Smoothly animate camera zoom/pan towards target viewTransform
    const lerpK = 1 - Math.exp(-8.5 * dt);
    if (
      Math.abs(cam.scale - cam.tScale) > 0.001 ||
      Math.abs(cam.cx - cam.tCx) > 0.25 ||
      Math.abs(cam.cy - cam.tCy) > 0.25
    ) {
      cam.scale += (cam.tScale - cam.scale) * lerpK;
      cam.cx += (cam.tCx - cam.cx) * lerpK;
      cam.cy += (cam.tCy - cam.cy) * lerpK;
    } else {
      cam.scale = cam.tScale;
      cam.cx = cam.tCx;
      cam.cy = cam.tCy;
    }

    const st = getCurState();
    const imgs = ensureArtImages(st.art);

    // Advance smooth real-object flood ripples
    if (regionRipples.length) {
      for (let i = regionRipples.length - 1; i >= 0; i--) {
        const rp = regionRipples[i];
        rp.r += Math.max(180, rp.maxR * 5.2) * dt;
        if (rp.r >= rp.maxR) regionRipples.splice(i, 1);
      }
      matteCacheDirty = true;
    }

    // Advance fallback Voronoi sub-region fill ripples
    if (cellRipples.length) {
      for (let i = cellRipples.length - 1; i >= 0; i--) {
        const rp = cellRipples[i];
        rp.r += Math.max(220, rp.maxR * 4.2) * dt;
        if (rp.r >= rp.maxR) cellRipples.splice(i, 1);
      }
      matteCacheDirty = true;
    }

    // Advance gold zone watercolor bloom reveals
    st.zoneBloom.forEach((bl) => {
      if (bl.progress < 1) {
        bl.progress = Math.min(1, bl.progress + dt * 1.45);
      }
    });

    // 1. Clean Bright Coloring-Book Paper Backdrop
    ctx.fillStyle = PAPER_BG;
    ctx.fillRect(0, 0, W, H);

    if (!imgs.inkReady || !imgs.colorReady) {
      ctx.fillStyle = '#6c5f4e';
      ctx.font = '700 14px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`正在铺开画卷《${st.art.title}》…`, W * 0.5, H * 0.5);
      return;
    }

    // Rebuild cached clean white-paper matte layer if dirty
    if (matteCacheDirty) rebuildMatteComposite(st, imgs);

    // Unified World-Space Camera Transform (1600×900 -> Zoomed Viewport)
    const vp = getCameraViewport();
    const wSx = W / vp.vw;
    const wSy = H / vp.vh;

    ctx.save();
    ctx.scale(wSx, wSy);
    ctx.translate(-vp.vx, -vp.vy);

    // Base Ink Lineart across entire 1600×900 canvas
    ctx.drawImage(imgs.ink, 0, 0, MW, MH);

    // 2. Manual Matte Layer (Pure #fdfaf3 paper + 100% opaque solid gouache + crisp transparent-BG `lineart` ON TOP — ZERO gold!)
    if (hasAnyMatteContent) {
      ctx.drawImage(matteCompCanvas, 0, 0, MW, MH);
    }

    // 3. Gold Zones: Luminous Original Storybook Watercolor + Warm Golden Rim-Glow + Diamond Glints
    const worldStarScale = MW / 960;
    st.art.zones.forEach((z, zi) => {
      if (st.zoneStates.get(z.id) !== 'gold') return;
      const tier = st.zoneGoldTier.get(z.id) || 'normal';
      const isExtra = tier === 'hard' || tier === 'buff';
      const bl = st.zoneBloom.get(z.id);
      const prog = bl ? bl.progress : 1;

      ctx.save();
      ctx.clip(z.path2d);

      if (prog < 1) {
        const ease = 1 - Math.pow(1 - prog, 3);
        const maxR = Math.hypot((z.bbox.maxX - z.bbox.minX) * MW, (z.bbox.maxY - z.bbox.minY) * MH) * 1.05;
        ctx.beginPath();
        ctx.arc(bl.cx, bl.cy, Math.max(12, ease * maxR), 0, Math.PI * 2);
        ctx.clip();
      }

      ctx.drawImage(imgs.color, 0, 0, MW, MH);

      // Warm breathing golden inner luminescence (STRICTLY on gold zones!)
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.1 + zi * 1.15);
      const gx = z.centroid[0] * MW, gy = z.centroid[1] * MH;
      const haloR = Math.max((z.bbox.maxX - z.bbox.minX) * MW, (z.bbox.maxY - z.bbox.minY) * MH) * (isExtra ? 0.72 : 0.58);
      const hg = ctx.createRadialGradient(gx, gy, haloR * 0.04, gx, gy, haloR);
      hg.addColorStop(0, `rgba(255, 224, 96, ${(isExtra ? 0.22 : 0.14) + pulse * 0.08})`);
      hg.addColorStop(0.55, `rgba(242, 182, 36, ${(isExtra ? 0.10 : 0.05) + pulse * 0.04})`);
      hg.addColorStop(1, 'rgba(242, 182, 36, 0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, MW, MH);

      // Warm luminous golden rim-glow hugging the organic zone contour
      ctx.strokeStyle = `rgba(255, 212, 74, ${(isExtra ? 0.54 : 0.32) + pulse * 0.16})`;
      ctx.lineWidth = (isExtra ? 6.5 : 4.5) / vp.scale;
      ctx.shadowColor = '#f2b824';
      ctx.shadowBlur = isExtra ? 24 : 15;
      ctx.stroke(z.path2d);
      ctx.restore();

      // Continuous twinkling 4-point diamond stars inlaid strictly on gold zones
      const starCnt = isExtra ? z.glints.length : 4;
      for (let i = 0; i < starCnt; i++) {
        const gl = z.glints[i];
        const tw = Math.pow(Math.max(0, Math.sin(time * gl.speed + gl.phase)), 4);
        if (tw > 0.08) {
          const sr = gl.size * (isExtra ? 1.15 : 0.85) * (0.45 + tw * 0.85) * worldStarScale;
          drawFourPointStar(ctx, gl.nx * MW, gl.ny * MH, sr, time * 0.25 + i, '#ffe680', tw * (isExtra ? 0.96 : 0.78), isExtra ? 14 : 9);
        }
      }

      // Bonus golden sparkle crest on 'hard' questions & 'buff' roulette!
      if (isExtra) {
        const cx = z.centroid[0] * MW, cy = z.centroid[1] * MH;
        const crestTw = 0.72 + 0.28 * Math.sin(time * 2.8 + zi);
        drawFourPointStar(ctx, cx, cy, (9.5 * worldStarScale) * crestTw, time * 0.18, '#fff4b0', 0.9, 15);
      }
    });

    // 4. Subtle Hover / Selected Zone Highlight (when NOT in manual mode)
    if (dockMode !== 'manual') {
      const targetId = (dockMode === 'quiz' && activeZoneId) ? activeZoneId : hoverZoneId;
      if (targetId) {
        const z = st.art.zones.find(x => x.id === targetId);
        if (z) {
          const zst = st.zoneStates.get(z.id);
          ctx.save();
          if (zst !== 'gold' && zst !== 'matte_done') {
            ctx.fillStyle = dockMode === 'quiz' ? 'rgba(246, 200, 74, 0.13)' : 'rgba(218, 174, 72, 0.10)';
            ctx.fill(z.path2d);
          }
          ctx.strokeStyle = zst === 'manual' ? 'rgba(196, 116, 93, 0.9)' : 'rgba(216, 156, 36, 0.88)';
          ctx.lineWidth = 4 / vp.scale;
          ctx.setLineDash(zst === 'manual' ? [12 / vp.scale, 8 / vp.scale] : []);
          ctx.stroke(z.path2d);
          ctx.restore();
        }
      }
    }

    // 5. V6 Fine-Object & Group-Fill Manual Coloring Guides (ZERO gold glow!)
    if (dockMode === 'manual' && activeZoneId) {
      const zIdx = getZoneIndex(st.art, activeZoneId);
      const z = st.art.zones[zIdx];
      if (z) {
        const regMap = getReadyRegionMap(st.art.id);
        const isObjTool = manualTool === 'fill' || manualTool === 'group';

        // 5A. Gently dim everything OUTSIDE the active zone so eyes lock onto the active zone
        ctx.save();
        const dimPath = new Path2D();
        dimPath.rect(0, 0, MW, MH);
        dimPath.addPath(z.path2d);
        ctx.fillStyle = 'rgba(32, 28, 24, 0.24)';
        ctx.fill(dimPath, 'evenodd');
        ctx.restore();

        if (regMap) {
          // 5B. Exact Single-Object OR Simultaneous Same-Category Group Silhouette Highlight
          if (flashRegion && time > flashRegion.until) flashRegion = null;
          const activeFlash = (flashRegion && flashRegion.artId === st.art.id) ? flashRegion : null;
          const showRid = (isObjTool && hoverRegionId > 0)
            ? hoverRegionId
            : (isObjTool && activeFlash ? activeFlash.rid : 0);

          let hoveredRidSet = null;
          if (showRid > 0) {
            const isFl = !(hoverRegionId > 0) && !!activeFlash;
            const tintHex = isFl ? activeFlash.colorHex : activeColor.hex;
            const baseReg = regMap.regionsById[showRid];
            let targetRids = [showRid];
            let cacheKey = `${st.art.id}:s:${showRid}:${tintHex}:${isFl ? 1 : 0}`;
            if (manualTool === 'group' && baseReg && regMap.zoneGroups[zIdx]) {
              const members = regMap.zoneGroups[zIdx].get(baseReg.groupKey);
              if (members && members.length) {
                targetRids = members.map(r => r.id);
                cacheKey = `${st.art.id}:g:${zIdx}:${baseReg.groupKey}:${tintHex}:${isFl ? 1 : 0}`;
              }
            }
            hoveredRidSet = new Set(targetRids);
            if (updateHoverMask(regMap, cacheKey, targetRids, tintHex, isFl)) {
              ctx.save();
              ctx.imageSmoothingEnabled = true;
              ctx.globalAlpha = isFl
                ? Math.min(1, Math.max(0.18, (activeFlash.until - time) / 0.95) * (0.7 + 0.3 * Math.sin(time * 12)))
                : (0.86 + 0.12 * Math.sin(time * 5.2));
              ctx.drawImage(hoverMaskCanvas, 0, 0, MW, MH);
              ctx.restore();
            }
          }

          // 5C. Clean, Zoom-Aware Subtle Pulsing Target Dots on Uncolored Real Objects
          if (isObjTool) {
            const zRegions = regMap.zones[zIdx] || [];
            const uncolored = [];
            for (let i = 0; i < zRegions.length; i++) {
              const reg = zRegions[i];
              if (!st.regionColors.get(reg.id) && !st.regionBrushed.get(reg.id)) {
                uncolored.push(reg);
              }
            }
            const totalMapPx = regMap.w * regMap.h;
            const isZoomedIn = vp.scale > 1.32;
            const minDotArea = totalMapPx * (isZoomedIn ? 0.00032 : 0.00085);
            let dotCands = uncolored.filter(r => r.area >= minDotArea);
            if (!dotCands.length && uncolored.length) {
              dotCands = uncolored.slice(0, 5);
            }

            const placed = [];
            const minSpacingWorld = (hintModeOn ? 26 : 34) / vp.scale;
            const maxDots = isZoomedIn ? (hintModeOn ? 18 : 14) : (hintModeOn ? 14 : 11);
            const invZoomR = 1 / Math.sqrt(vp.scale);

            ctx.save();
            for (let i = 0; i < dotCands.length && placed.length < maxDots; i++) {
              const reg = dotCands[i];
              if (hoveredRidSet && hoveredRidSet.has(reg.id)) continue;
              const px = reg.dotX * MW;
              const py = reg.dotY * MH;
              let tooClose = false;
              for (let j = 0; j < placed.length; j++) {
                if (Math.hypot(px - placed[j][0], py - placed[j][1]) < minSpacingWorld) {
                  tooClose = true;
                  break;
                }
              }
              if (tooClose) continue;
              placed.push([px, py]);

              const normArea = reg.area * (360000 / totalMapPx);
              const sz = Math.min(1.18, Math.max(0.72, Math.sqrt(normArea) / 48)) * invZoomR;
              const pulse = 0.88 + 0.12 * Math.sin(time * 3.1 + reg.id * 0.73);

              if (hintModeOn) {
                ctx.beginPath();
                ctx.arc(px, py, 9.8 * sz * pulse, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 253, 248, 0.94)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(46, 58, 68, 0.76)';
                ctx.lineWidth = 2.0 * invZoomR;
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(px, py, 5.8 * sz, 0, Math.PI * 2);
                ctx.fillStyle = reg.swatch.hex;
                ctx.fill();
              } else {
                ctx.beginPath();
                ctx.arc(px, py, 7.0 * sz * pulse, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 253, 248, 0.84)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(62, 56, 48, 0.56)';
                ctx.lineWidth = 1.6 * invZoomR;
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(px, py, 2.6 * sz, 0, Math.PI * 2);
                ctx.fillStyle = activeColor.hex;
                ctx.fill();
              }
            }
            ctx.restore();
          }
        } else {
          // Graceful Voronoi fallback overlay ONLY if region map fetch failed
          ctx.save();
          ctx.clip(z.path2d);

          if (isObjTool && hoverCellIdx >= 0 && z.cells[hoverCellIdx]) {
            ctx.save();
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = activeColor.hex;
            ctx.fill(z.cells[hoverCellIdx].path2d);
            ctx.restore();
          }

          ctx.strokeStyle = 'rgba(54, 46, 38, 0.56)';
          ctx.lineWidth = 2.2 / vp.scale;
          ctx.setLineDash([7 / vp.scale, 7 / vp.scale]);
          for (let i = 0; i < z.cells.length; i++) {
            ctx.stroke(z.cells[i].path2d);
          }
          ctx.setLineDash([]);

          if (isObjTool) {
            const colors = st.subColors.get(z.id) || [];
            const brushed = st.subBrushed.get(z.id) || [];
            const dotPulse = 0.85 + 0.15 * Math.sin(time * 3.4);
            const invZoomR = 1 / Math.sqrt(vp.scale);
            for (let i = 0; i < z.cells.length; i++) {
              if (colors[i] || brushed[i]) continue;
              const c = z.cells[i].center;
              const px = c[0] * MW, py = c[1] * MH;
              ctx.beginPath();
              ctx.arc(px, py, 9 * dotPulse * invZoomR, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(255, 253, 248, 0.84)';
              ctx.fill();
              ctx.strokeStyle = 'rgba(68, 58, 48, 0.65)';
              ctx.lineWidth = 2 * invZoomR;
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(px, py, 3.2 * invZoomR, 0, Math.PI * 2);
              ctx.fillStyle = activeColor.hex;
              ctx.fill();
            }
          }
          ctx.restore();
        }

        // 5D. Crisp outer boundary around active manual zone
        ctx.save();
        ctx.strokeStyle = '#3b4a54';
        ctx.lineWidth = 4.2 / vp.scale;
        ctx.setLineDash([12 / vp.scale, 8 / vp.scale]);
        ctx.stroke(z.path2d);
        ctx.restore();
      }
    }

    // End World-Space Camera Transform
    ctx.restore();

    // 6. 300% Animated Golden Sunburst God-Rays
    sunbursts.forEach((sb) => {
      sb.life -= dt;
      sb.rot += sb.rotSpeed * dt;
      if (sb.life <= 0) return;
      const p = 1 - sb.life / sb.maxLife;
      const exp = Math.min(1, p * 4.2);
      const alpha = Math.min(1, p * 9.0) * Math.pow(Math.max(0, sb.life / sb.maxLife), 1.25);

      ctx.save();
      ctx.translate(sb.x, sb.y);

      const coreR = sb.maxLen * (0.26 + exp * 0.24);
      const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, coreR);
      cg.addColorStop(0, `rgba(255, 254, 240, ${0.94 * alpha})`);
      cg.addColorStop(0.25, `rgba(255, 214, 74, ${0.70 * alpha})`);
      cg.addColorStop(0.58, `rgba(235, 166, 24, ${0.32 * alpha})`);
      cg.addColorStop(1, 'rgba(235, 166, 24, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(sb.rot);
      for (let i = 0; i < sb.rays; i++) {
        const a = (i / sb.rays) * Math.PI * 2;
        const isLong = i % 2 === 0;
        const len = sb.maxLen * exp * (isLong ? 1.0 : 0.7);
        const halfW = isLong ? 0.072 : 0.045;
        ctx.save();
        ctx.rotate(a);
        const rg = ctx.createLinearGradient(0, 0, len, 0);
        rg.addColorStop(0, `rgba(255, 248, 206, ${(isLong ? 0.85 : 0.56) * alpha})`);
        rg.addColorStop(0.32, `rgba(246, 190, 42, ${(isLong ? 0.54 : 0.34) * alpha})`);
        rg.addColorStop(0.76, `rgba(230, 158, 22, ${(isLong ? 0.20 : 0.11) * alpha})`);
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
      ctx.restore();
    });
    sunbursts = sunbursts.filter(sb => sb.life > 0);

    // 7. Shockwave Rings
    goldWaves.forEach((gw) => {
      if (gw.delay > 0) { gw.delay -= dt; return; }
      gw.life -= dt;
      gw.r += (gw.maxR - gw.r) * Math.min(1, dt * gw.speed);
      if (gw.life <= 0) return;
      const ratio = Math.max(0, gw.life / gw.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.pow(ratio, 0.8) * 0.94;
      if (gw.dashed) ctx.setLineDash([10, 8]);
      ctx.strokeStyle = gw.halo;
      ctx.shadowColor = '#e69b0e';
      ctx.shadowBlur = 22 * ratio;
      ctx.lineWidth = Math.max(1.5, gw.width * 1.7 * ratio);
      ctx.beginPath();
      ctx.arc(gw.x, gw.y, Math.max(1, gw.r), 0, Math.PI * 2);
      ctx.stroke();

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

    // 8. Champagne Flash Wash
    if (goldFlash) {
      goldFlash.alpha -= dt * goldFlash.decay;
      if (goldFlash.alpha <= 0.005) {
        goldFlash = null;
      } else {
        ctx.save();
        const fg = ctx.createRadialGradient(goldFlash.x, goldFlash.y, 10, goldFlash.x, goldFlash.y, Math.max(W, H) * 0.95);
        fg.addColorStop(0, `rgba(255, 252, 232, ${Math.min(0.82, goldFlash.alpha * 1.4)})`);
        fg.addColorStop(0.28, `rgba(255, 214, 78, ${goldFlash.alpha * 0.8})`);
        fg.addColorStop(0.68, `rgba(240, 178, 34, ${goldFlash.alpha * 0.32})`);
        fg.addColorStop(1, `rgba(235, 168, 24, ${goldFlash.alpha * 0.06})`);
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }

    // 9. Grand Completion Golden Sweep
    if (grandSweepX >= 0) {
      grandSweepX += W * dt * 0.78;
      ctx.save();
      const sg = ctx.createLinearGradient(grandSweepX - 160, 0, grandSweepX + 55, 0);
      sg.addColorStop(0, 'rgba(248, 198, 62, 0)');
      sg.addColorStop(0.62, 'rgba(248, 198, 62, 0.50)');
      sg.addColorStop(0.84, 'rgba(255, 250, 224, 0.70)');
      sg.addColorStop(1, 'rgba(255, 250, 224, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      if (grandSweepX > W + 180) grandSweepX = -1;
    }

    // 10. Ambient Shimmering Drifting Gold Dust STRICTLY on Gold Zones (ZERO on Matte Zones!)
    const goldZones = st.art.zones.filter(z => st.zoneStates.get(z.id) === 'gold');
    if (goldZones.length > 0 && Math.random() < 0.14 * goldZones.length) {
      const z = goldZones[Math.floor(Math.random() * goldZones.length)];
      const isExtra = st.zoneGoldTier.get(z.id) !== 'normal';
      const pick = z.glints[Math.floor(Math.random() * z.glints.length)];
      const wx = (pick.nx + (Math.random() - 0.5) * 0.06) * MW;
      const wy = (pick.ny + (Math.random() - 0.5) * 0.06) * MH;
      const spX = (wx - vp.vx) * wSx;
      const spY = (wy - vp.vy) * wSy;
      if (spX >= 0 && spX <= W && spY >= 0 && spY <= H) {
        const isLeaf = Math.random() < (isExtra ? 0.45 : 0.30);
        sparkles.push({
          x: spX,
          y: spY,
          vx: (Math.random() - 0.5) * 16,
          vy: isLeaf ? (8 + Math.random() * 14) : (-10 - Math.random() * 14),
          drag: 0.99,
          gravity: isLeaf ? 6 : -2,
          r: isExtra ? (2.6 + Math.random() * 3.8) : (2.0 + Math.random() * 2.8),
          color: Math.random() < 0.78 ? '#ffe278' : '#fff8d4',
          kind: isLeaf ? 'goldleaf' : 'star4',
          life: 1.7 + Math.random() * 1.6,
          maxLife: 3.3,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 2.4,
          flip: Math.random() * Math.PI * 2,
          flipSpeed: 2.8 + Math.random() * 3.5,
        });
      }
    }

    // 11. Render Sparkle Particles
    sparkles.forEach((sp) => {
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
        const tw = 0.72 + 0.28 * Math.sin(time * 9 + sp.flip);
        drawFourPointStar(ctx, sp.x, sp.y, sp.r * tw, sp.rot * 0.3, sp.color, al * 0.96, 11);
      } else {
        const fl = Math.cos(sp.flip);
        const glint = Math.abs(fl) > 0.84;
        ctx.save();
        ctx.globalAlpha = Math.max(0, al * 0.92);
        ctx.translate(sp.x, sp.y);
        ctx.rotate(sp.rot);
        ctx.scale(Math.max(0.18, Math.abs(fl)), 1);
        ctx.shadowColor = '#d98a0c';
        ctx.shadowBlur = glint ? 14 : 6;
        ctx.fillStyle = glint ? '#fffef0' : sp.color;
        ctx.strokeStyle = 'rgba(168, 108, 14, 0.56)';
        ctx.lineWidth = 0.9;
        const w = sp.r * 1.5, h = sp.r * 1.0;
        ctx.beginPath();
        ctx.moveTo(-w * 0.5, -h * 0.4);
        ctx.lineTo(w * 0.6, -h * 0.55);
        ctx.lineTo(w * 0.45, h * 0.5);
        ctx.lineTo(-w * 0.55, h * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    });
    sparkles = sparkles.filter(sp => sp.life > 0);
  }

  function loop(ts) {
    if (host.hidden) { rafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    renderFrame(dt);
    rafId = requestAnimationFrame(loop);
  }

  /* --------------------------------------------------------------------------
   * Top Utility Controls & Lifecycle Wiring
   * -------------------------------------------------------------------------- */
  document.getElementById('sg-sfx-btn').onclick = () => {
    sfxOn = !sfxOn;
    const b = document.getElementById('sg-sfx-btn');
    b.classList.toggle('is-on', sfxOn);
    b.textContent = sfxOn ? '🎹 音效' : '🔇 静音';
  };

  document.getElementById('sg-pins-btn').onclick = () => {
    pinsHidden = !pinsHidden;
    const b = document.getElementById('sg-pins-btn');
    b.classList.toggle('is-on', pinsHidden);
    b.textContent = pinsHidden ? '👁️ 显示印记' : '👁️ 隐藏印记';
    renderPins();
  };

  dlBtn.onclick = downloadFullArtworkPng;
  document.getElementById('sg-reset-btn').onclick = () => resetArtwork(currentArtId);

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => { if (!host.hidden) resize(); });
    ro.observe(stageWrap);
  }
  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', (e) => {
    if (e.detail === 'secret-garden') {
      ensureArtImages(getCurArt());
      ensureRegionMap(getCurArt());
      resize();
      renderAllUI();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  // Initial Boot
  loadRegionsMeta();
  ensureArtImages(getCurArt());
  ensureRegionMap(getCurArt());
  renderAllUI();
  resize();
  lastTs = performance.now();
  if (!host.hidden) rafId = requestAnimationFrame(loop);
})();
