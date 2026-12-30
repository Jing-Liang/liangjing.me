/* ============================================================================
 * 《阿蓝的秘密花园》 V8 — Pixel-Accurate Semantic Slot Engine & 6-Artwork Gallery
 * (6 幅 1600×900 惊喜画卷 · 像素级景物调色搭配台 · 鎏金↔哑光水彩柔边无痕融合 ·
 *  完区自动隐藏画布印记 · 300% 鎏金光辉 + 名场面彩蛋 · 撕纸分享卡直印原画!)
 * - 6 Full 1600×900 Surprise Artworks (Blue Cat, Calgary, Kyoto, World Atlas,
 *   Banff Moraine Lake, Chongqing Hongyadong)
 * - 8 Pixel-Accurate Landmark Zones per Artwork (100.0% of 562,000 Pixels, ZERO Gaps!)
 * - Pre-Computed 1000×562 `*-slots.png` (R = slotIdx 0..3, B = zoneIdx 0..7)
 *   for Instant <2ms Matte Shading, Ripple Fills & Crisp Silhouette Preview!
 * - Seamless Gold ↔ Matte Watercolor Blending via Soft Feathered `blur(3.5px)`
 *   Alpha Mask (ZERO Harsh Cut-Lines, ZERO Polygon Gaps!) + Interior 300% Golden Radiance!
 * - Subtle Per-Slot Botanical Shading Lift ([0.82, 1.14]) under Crisp Transparent-BG
 *   `*-lineart.png` -> 75–80% Studio Illustration Beauty, Pure Matte ZERO Gold!
 * - Unified 72-Question Bank (window.LJQuizCore) + 8 Signature Easter Eggs +
 *   Option D Roulette + Finished Painting Printed onto Torn-Paper Share Card!
 * ============================================================================ */
(() => {
  const host = document.getElementById('panel-secret-garden');
  if (!host) return;

  const MW = 1600;
  const MH = 900;
  const ASPECT = MW / MH;
  const PAPER_BG = '#fdfaf3';
  const GALLERY_LS_KEY = 'lj_secret_garden_v4_gallery';
  const SLOTS_META_URL = '/arcade/art/sg-slots-meta.json';
  const MASK_PAD = 12;

  /* --------------------------------------------------------------------------
   * Curated Storybook Matte Gouache Palette Presets (4 Tasteful Choices Each)
   * Every 1st option harmonizes naturally with the original artwork; options 2–4
   * offer tasteful storybook variations (never muddy, never neon eye-bleed!).
   * -------------------------------------------------------------------------- */
  const SCENIC_PALETTES = {
    cat_fur: [
      { id: 'cat_blue',     icon: '🐱', name: '英短蓝灰', hex: '#7a8ea3' },
      { id: 'cat_silver',   icon: '☁️', name: '雾霭银蓝', hex: '#9fb1bf' },
      { id: 'cat_ginger',   icon: '🍊', name: '暖橘大猫', hex: '#d99352' },
      { id: 'cat_cream',    icon: '🌸', name: '樱花奶猫', hex: '#e5cfc7' },
    ],
    foliage: [
      { id: 'leaf_sage',    icon: '🌿', name: '鼠尾草绿', hex: '#769e6d' },
      { id: 'leaf_pine',    icon: '🌲', name: '墨松深绿', hex: '#4c755b' },
      { id: 'leaf_autumn',  icon: '🍁', name: '金秋枫橙', hex: '#cf7d4a' },
      { id: 'leaf_mint',    icon: '💎', name: '极光青绿', hex: '#5da69a' },
    ],
    fern_branch: [
      { id: 'fern_moss',    icon: '🌿', name: '苔藓蕨绿', hex: '#7fa16a' },
      { id: 'fern_wheat',   icon: '🌾', name: '暖杏花枝', hex: '#c9a775' },
      { id: 'fern_pine',    icon: '🌲', name: '墨松深绿', hex: '#52785d' },
      { id: 'fern_amber',   icon: '🍁', name: '金秋琥珀', hex: '#cf874e' },
    ],
    pine_shadow: [
      { id: 'pine_deep',    icon: '🌲', name: '墨松深绿', hex: '#4e735c' },
      { id: 'pine_sage',    icon: '🌿', name: '鼠尾草绿', hex: '#75996c' },
      { id: 'pine_mist',    icon: '🌊', name: '湖影青灰', hex: '#5c7882' },
      { id: 'pine_autumn',  icon: '🍁', name: '琥珀秋林', hex: '#c47e49' },
    ],
    wood_warm: [
      { id: 'wood_honey',   icon: '🪵', name: '暖蜜木棕', hex: '#c28d58' },
      { id: 'wood_oak',     icon: '🌾', name: '浅杏橡木', hex: '#d8b584' },
      { id: 'wood_terra',   icon: '🧱', name: '陶土砖红', hex: '#c26c52' },
      { id: 'wood_walnut',  icon: '☕', name: '焦糖胡桃', hex: '#8f6344' },
    ],
    wood_dark: [
      { id: 'dwood_walnut', icon: '🪵', name: '深焙胡桃', hex: '#8b6345' },
      { id: 'dwood_chest',  icon: '🌰', name: '暖栗棕红', hex: '#a8674a' },
      { id: 'dwood_olive',  icon: '🫒', name: '复古橄榄', hex: '#757d55' },
      { id: 'dwood_slate',  icon: '📷', name: '雾铁深灰', hex: '#646f7a' },
    ],
    vintage_gear: [
      { id: 'gear_bronze',  icon: '🥉', name: '复古古铜', hex: '#967656' },
      { id: 'gear_slate',   icon: '📷', name: '相机炭灰', hex: '#636d78' },
      { id: 'gear_walnut',  icon: '☕', name: '胡桃棕褐', hex: '#8a6042' },
      { id: 'gear_pine',    icon: '🌲', name: '墨绿机身', hex: '#577363' },
    ],
    charcoal_gear: [
      { id: 'chr_slate',    icon: '📷', name: '墨影炭灰', hex: '#656f78' },
      { id: 'chr_bronze',   icon: '🥉', name: '复古古铜', hex: '#8e7257' },
      { id: 'chr_navy',     icon: '🌌', name: '藏青铁蓝', hex: '#526882' },
      { id: 'chr_pine',     icon: '🌲', name: '深林松墨', hex: '#547062' },
    ],
    warm_wall: [
      { id: 'wall_cream',   icon: '☀️', name: '暖阳米杏', hex: '#ebd5a9' },
      { id: 'wall_ivory',   icon: '☁️', name: '奶油纸白', hex: '#f4ebd6' },
      { id: 'wall_peach',   icon: '🍑', name: '蜜桃晨光', hex: '#efc7b4' },
      { id: 'wall_gold',    icon: '💡', name: '琥珀暖灯', hex: '#e8bd6a' },
    ],
    paper_card: [
      { id: 'card_ivory',   icon: '🖼️', name: '奶油画纸', hex: '#f3ebd8' },
      { id: 'card_sakura',  icon: '🌸', name: '樱粉画卡', hex: '#f0d5d6' },
      { id: 'card_sky',     icon: '🌊', name: '晴空画卡', hex: '#cde1ec' },
      { id: 'card_sage',    icon: '🌿', name: '嫩绿画卡', hex: '#d7e7d0' },
    ],
    flower: [
      { id: 'flw_camellia', icon: '🌺', name: '山茶粉红', hex: '#df7f84' },
      { id: 'flw_sakura',   icon: '🌸', name: '樱花柔粉', hex: '#eba9b0' },
      { id: 'flw_vermil',   icon: '⛩️', name: '绯红朱砂', hex: '#d45c4b' },
      { id: 'flw_butter',   icon: '🌼', name: '暖杏鹅黄', hex: '#e8bf68' },
    ],
    kirby_pink: [
      { id: 'kby_pink',     icon: '⭐', name: '卡比樱粉', hex: '#f09ba4' },
      { id: 'kby_peach',    icon: '🍑', name: '蜜桃珊瑚', hex: '#e88b78' },
      { id: 'kby_butter',   icon: '🌼', name: '奶油鹅黄', hex: '#f0cd75' },
      { id: 'kby_lilac',    icon: '🪻', name: '梦幻丁香', hex: '#b695cf' },
    ],
    autumn_bloom: [
      { id: 'aut_maple',    icon: '🍁', name: '金秋枫叶', hex: '#d1934a' },
      { id: 'aut_rose',     icon: '🌺', name: '暖粉花簇', hex: '#df8585' },
      { id: 'aut_honey',    icon: '🪵', name: '暖蜜木框', hex: '#c28f5b' },
      { id: 'aut_gold',     icon: '🌼', name: '暖杏金黄', hex: '#e6c068' },
    ],
    torii_red: [
      { id: 'red_torii',    icon: '⛩️', name: '鸟居朱红', hex: '#cf5b49' },
      { id: 'red_terra',    icon: '🧱', name: '陶土砖红', hex: '#c87355' },
      { id: 'red_amber',    icon: '🍁', name: '琥珀枫橘', hex: '#db8c48' },
      { id: 'red_plum',     icon: '🍒', name: '暮莓绛红', hex: '#b55e6d' },
    ],
    maple_amber: [
      { id: 'mpl_amber',    icon: '🍁', name: '琥珀秋枫', hex: '#db8e55' },
      { id: 'mpl_red',      icon: '⛩️', name: '炽热红枫', hex: '#cf5d4a' },
      { id: 'mpl_ginkgo',   icon: '🌼', name: '金秋银杏', hex: '#e3ba59' },
      { id: 'mpl_green',    icon: '🌿', name: '初秋青枫', hex: '#7ea36b' },
    ],
    sky_night: [
      { id: 'sky_indigo',   icon: '🌌', name: '静谧暮蓝', hex: '#4f7099' },
      { id: 'sky_mist',     icon: '☁️', name: '晴空雾蓝', hex: '#72a0c4' },
      { id: 'sky_violet',   icon: '🪻', name: '紫藤夜幕', hex: '#8074a8' },
      { id: 'sky_teal',     icon: '💎', name: '极光深碧', hex: '#4a858d' },
    ],
    deep_night: [
      { id: 'dnt_indigo',   icon: '🌌', name: '深夜靛蓝', hex: '#43618f' },
      { id: 'dnt_star',     icon: '💠', name: '晴海星蓝', hex: '#5f8bb5' },
      { id: 'dnt_violet',   icon: '🪻', name: '幻紫夜空', hex: '#706499' },
      { id: 'dnt_teal',     icon: '💎', name: '碧海青空', hex: '#477e8a' },
    ],
    water_teal: [
      { id: 'wat_jade',     icon: '💎', name: '翡翠冰湖', hex: '#5da1a3' },
      { id: 'wat_sky',      icon: '🌊', name: '晴海浅蓝', hex: '#7eb4cf' },
      { id: 'wat_mint',     icon: '🍃', name: '清泉薄荷', hex: '#7dbfab' },
      { id: 'wat_dusk',     icon: '🪻', name: '暮色紫波', hex: '#8894b8' },
    ],
    aurora_green: [
      { id: 'aur_jade',     icon: '✨', name: '极光翡绿', hex: '#6ec49f' },
      { id: 'aur_teal',     icon: '💎', name: '冰湖松石', hex: '#59a7ac' },
      { id: 'aur_sky',      icon: '🌊', name: '梦幻天蓝', hex: '#6da6d4' },
      { id: 'aur_lime',     icon: '🌼', name: '极光金绿', hex: '#b8cf75' },
    ],
    violet_aurora: [
      { id: 'vio_wist',     icon: '🪻', name: '紫藤暮紫', hex: '#9c83b8' },
      { id: 'vio_aurora',   icon: '✨', name: '极光翡绿', hex: '#76c2a5' },
      { id: 'vio_rose',     icon: '🌸', name: '晚霞藕粉', hex: '#d991a0' },
      { id: 'vio_blue',     icon: '💠', name: '绣球浅蓝', hex: '#7ba6cc' },
    ],
    hydrangea: [
      { id: 'hyd_blue',     icon: '💠', name: '绣球晴蓝', hex: '#749ec4' },
      { id: 'hyd_purple',   icon: '🪻', name: '紫阳暮紫', hex: '#9b84ba' },
      { id: 'hyd_pink',     icon: '🌸', name: '粉红绣球', hex: '#de8fa3' },
      { id: 'hyd_mint',     icon: '💎', name: '薄荷花青', hex: '#6eb3ad' },
    ],
    stone_snow: [
      { id: 'stn_mist',     icon: '🏔️', name: '雾石青灰', hex: '#949ea6' },
      { id: 'stn_snow',     icon: '❄️', name: '晴雪云白', hex: '#e5e2d8' },
      { id: 'stn_warm',     icon: '🪨', name: '暖砂灰岩', hex: '#b5a795' },
      { id: 'stn_blue',     icon: '🌊', name: '冰川蓝岩', hex: '#7b97ad' },
    ],
    snow_white: [
      { id: 'snw_pure',     icon: '❄️', name: '晴雪云白', hex: '#ece9e0' },
      { id: 'snw_ice',      icon: '🌊', name: '晨曦微蓝', hex: '#d1e0ea' },
      { id: 'snw_blush',    icon: '🌸', name: '晚霞雪粉', hex: '#edd6d4' },
      { id: 'snw_warm',     icon: '☀️', name: '暖阳金雪', hex: '#f2e4c9' },
    ],
    wave_foam: [
      { id: 'wav_foam',     icon: '☁️', name: '浪花云白', hex: '#e8efe9' },
      { id: 'wav_ice',      icon: '🌊', name: '浅冰浪蓝', hex: '#c5dfe8' },
      { id: 'wav_sakura',   icon: '🌸', name: '樱花浪粉', hex: '#ebd5d8' },
      { id: 'wav_gold',     icon: '☀️', name: '暖金波光', hex: '#f0e3c4' },
    ],
    meadow_stone: [
      { id: 'mdw_violet',   icon: '🪻', name: '鲁冰花紫', hex: '#9687b5' },
      { id: 'mdw_stone',    icon: '🪨', name: '暖砂碎石', hex: '#b0a28f' },
      { id: 'mdw_bloom',    icon: '🌺', name: '野生山花', hex: '#d67c72' },
      { id: 'mdw_mist',     icon: '🌊', name: '雾灰蓝石', hex: '#889aa8' },
    ],
    firework_gold: [
      { id: 'fw_gold',      icon: '🎆', name: '烟火鎏金', hex: '#efc96e' },
      { id: 'fw_orange',    icon: '🍊', name: '暖橘花火', hex: '#e89b5a' },
      { id: 'fw_pink',      icon: '🌸', name: '桃粉烟火', hex: '#ed9ea6' },
      { id: 'fw_mint',      icon: '💎', name: '翠碧花火', hex: '#73c7b8' },
    ],
    paris_rose: [
      { id: 'par_rose',     icon: '🌸', name: '晚霞藕粉', hex: '#e6b4b8' },
      { id: 'par_peach',    icon: '🍑', name: '蜜桃甜橘', hex: '#ebb49b' },
      { id: 'par_lilac',    icon: '🪻', name: '丁香晚霞', hex: '#be9ec7' },
      { id: 'par_sky',      icon: '☁️', name: '晴空浅蓝', hex: '#9cc0db' },
    ],
    drone_cloud: [
      { id: 'drn_sakura',   icon: '🌸', name: '樱花云白', hex: '#f2e5e0' },
      { id: 'drn_silver',   icon: '🛸', name: '科技银灰', hex: '#a5b0ba' },
      { id: 'drn_sky',      icon: '🌊', name: '晴空浅蓝', hex: '#9fc2d9' },
      { id: 'drn_butter',   icon: '🌼', name: '奶油鹅黄', hex: '#f0dfb5' },
    ],
    mahjong_ivory: [
      { id: 'mhj_ivory',    icon: '🀄', name: '象牙玉白', hex: '#f2ece0' },
      { id: 'mhj_jade',     icon: '💚', name: '翡翠玉牌', hex: '#b2d4c2' },
      { id: 'mhj_sakura',   icon: '🌸', name: '樱粉牌面', hex: '#f0d3d6' },
      { id: 'mhj_warm',     icon: '☀️', name: '复古米白', hex: '#ebdcb8' },
    ],
    sea_sky: [
      { id: 'sea_cloud',    icon: '☁️', name: '海天云白', hex: '#eef0e6' },
      { id: 'sea_mist',     icon: '🌊', name: '晴空淡蓝', hex: '#c9dfec' },
      { id: 'sea_dawn',     icon: '☀️', name: '晨曦米杏', hex: '#f2e4c4' },
      { id: 'sea_blush',    icon: '🌸', name: '晚霞浅粉', hex: '#f0d8d8' },
    ],
    beach_sand: [
      { id: 'bch_gold',     icon: '🏖️', name: '暖金沙滩', hex: '#e0c892' },
      { id: 'bch_wood',     icon: '🪵', name: '暖蜜木屋', hex: '#c4925e' },
      { id: 'bch_coral',    icon: '🌺', name: '海滨粉砂', hex: '#df9a8f' },
      { id: 'bch_oat',      icon: '🌾', name: '浅杏沙丘', hex: '#ead8ae' },
    ],
  };

  /* --------------------------------------------------------------------------
   * V8 Pixel-Accurate Per-Zone Slot Recipes (6 Artworks × 8 Zones = 48 Zones)
   * Array index 0, 1, 2, 3 matches `R = 0, 1, 2, 3` in `*-slots.png` 1-to-1!
   * -------------------------------------------------------------------------- */
  const ZONE_SLOT_RECIPES = {
    // 1. 8.7kg 蓝猫的植物书房
    'bluecat:window': [
      { id: 's0', label: '☀️ 拱窗晨光玻璃',     preset: 'warm_wall' },
      { id: 's1', label: '🌿 吊篮盆栽与绿藤',   preset: 'foliage' },
      { id: 's2', label: '🍂 拱顶秋叶与暖墙',   preset: 'autumn_bloom' },
      { id: 's3', label: '🪵 窗框枝干与陶盆',   preset: 'wood_dark' },
    ],
    'bluecat:skylight': [
      { id: 's0', label: '🌌 星空玻璃穹顶',     preset: 'sky_night' },
      { id: 's1', label: '🌹 穹顶玫瑰花朵',     preset: 'flower' },
      { id: 's2', label: '🌿 攀爬绿藤与叶片',   preset: 'foliage' },
      { id: 's3', label: '🪵 木梁天花与暖墙',   preset: 'wood_warm' },
    ],
    'bluecat:postcards': [
      { id: 's0', label: '🖼️ 四张明信片画纸',   preset: 'paper_card' },
      { id: 's1', label: '🌿 墙面常春藤绿叶',   preset: 'foliage' },
      { id: 's2', label: '☀️ 暖光书房壁纸',     preset: 'warm_wall' },
      { id: 's3', label: '🌸 框边插画与花枝',   preset: 'wood_warm' },
    ],
    'bluecat:coffee_cam': [
      { id: 's0', label: '📷 复古相机与手冲壶', preset: 'vintage_gear' },
      { id: 's1', label: '🌿 宽叶盆栽与桌边垂藤', preset: 'foliage' },
      { id: 's2', label: '🪵 左侧书桌抽屉与精装书', preset: 'wood_warm' },
      { id: 's3', label: '☀️ 窗台暖光与陶土小盆', preset: 'warm_wall' },
    ],
    'bluecat:bluecat_hero': [
      { id: 's0', label: '🐱 8.7kg 蓝猫毛色',   preset: 'cat_fur' },
      { id: 's1', label: '🌺 环绕山茶花与蝴蝶', preset: 'flower' },
      { id: 's2', label: '🌿 背后蕨叶与绿植',   preset: 'fern_branch' },
      { id: 's3', label: '☀️ 暖光背景墙与画笔', preset: 'warm_wall' },
    ],
    'bluecat:desk_camellia': [
      { id: 's0', label: '🪵 雕花深木书桌主体', preset: 'wood_dark' },
      { id: 's1', label: '☀️ 桌面暖木与雕花高光', preset: 'wood_warm' },
      { id: 's2', label: '🌿 落地大蕨与桌边常春藤', preset: 'foliage' },
      { id: 's3', label: '🏺 桌边多肉陶土花盆', preset: 'torii_red' },
    ],
    'bluecat:bookshelf_kirby': [
      { id: 's0', label: '⭐ 星之卡比与暖光串灯', preset: 'kirby_pink' },
      { id: 's1', label: '📚 彩色书脊与黑胶唱片', preset: 'wood_warm' },
      { id: 's2', label: '🪵 复古高木书架柜体', preset: 'wood_dark' },
      { id: 's3', label: '🌿 书架顶绿萝与暖墙', preset: 'foliage' },
    ],
    'bluecat:guitar_lights': [
      { id: 's0', label: '🎸 民谣木吉他琴身',   preset: 'wood_warm' },
      { id: 's1', label: '🌸 枝头樱粉花簇与暖灯', preset: 'flower' },
      { id: 's2', label: '🌿 墙角攀爬绿藤',     preset: 'foliage' },
      { id: 's3', label: '🪵 古木树枝与书房暖墙', preset: 'wood_dark' },
    ],

    // 2. 卡尔加里与班夫极光秘境
    'calgary:aurora': [
      { id: 's0', label: '✨ 翠绿极光丝带',     preset: 'aurora_green' },
      { id: 's1', label: '🪻 玫瑰紫霞极光带',   preset: 'violet_aurora' },
      { id: 's2', label: '🌌 深蓝繁星夜幕',     preset: 'sky_night' },
      { id: 's3', label: '🏔️ 左上雪峰与冷杉梢', preset: 'stone_snow' },
    ],
    'calgary:rockies': [
      { id: 's0', label: '❄️ 皑皑雪顶积雪',     preset: 'snow_white' },
      { id: 's1', label: '🏔️ 落基山脉灰岩壁',   preset: 'stone_snow' },
      { id: 's2', label: '🌲 湖畔绵延冷杉林',   preset: 'foliage' },
      { id: 's3', label: '🌌 山脊暮蓝远空',     preset: 'sky_night' },
    ],
    'calgary:cabin': [
      { id: 's0', label: '🏡 原木小屋墙体屋顶', preset: 'wood_warm' },
      { id: 's1', label: '💡 暖光木窗与炊烟',   preset: 'warm_wall' },
      { id: 's2', label: '🌲 苍翠冷杉与金黄松', preset: 'foliage' },
      { id: 's3', label: '🪨 屋旁苔石与林地',   preset: 'stone_snow' },
    ],
    'calgary:boardwalk': [
      { id: 's0', label: '🪵 曲折原木栈道与栏杆', preset: 'wood_warm' },
      { id: 's1', label: '🪻 紫色鲁冰花与红野花', preset: 'meadow_stone' },
      { id: 's2', label: '🌿 栈道青草与灌木丛', preset: 'foliage' },
      { id: 's3', label: '🪨 苔藓巨石与山土',   preset: 'stone_snow' },
    ],
    'calgary:lake': [
      { id: 's0', label: '💎 冰川松石翡翠湖水', preset: 'water_teal' },
      { id: 's1', label: '🏔️ 湖中雪山极光倒影', preset: 'stone_snow' },
      { id: 's2', label: '🪷 睡莲与涟漪水花',   preset: 'flower' },
      { id: 's3', label: '🌿 湖岸深林与暖石滩', preset: 'pine_shadow' },
    ],
    'calgary:canoe': [
      { id: 's0', label: '🛶 湖心木舟与木栈桥', preset: 'wood_warm' },
      { id: 's1', label: '💎 码头碧蓝湖水',     preset: 'water_teal' },
      { id: 's2', label: '🌿 岸边青草与苔藓',   preset: 'foliage' },
      { id: 's3', label: '🌼 鹅卵石岸与野花丛', preset: 'meadow_stone' },
    ],
    'calgary:skyline': [
      { id: 's0', label: '🗼 卡尔加里塔与楼群', preset: 'wood_warm' },
      { id: 's1', label: '🌆 暖金霞光与天际云', preset: 'warm_wall' },
      { id: 's2', label: '🌲 右侧冷杉与坡林',   preset: 'foliage' },
      { id: 's3', label: '🌌 暮蓝远山与暗影',   preset: 'sky_night' },
    ],
    'calgary:stage': [
      { id: 's0', label: '🎸 木亭舞台与电吉他', preset: 'wood_warm' },
      { id: 's1', label: '💡 舞台暖光灯笼串',   preset: 'warm_wall' },
      { id: 's2', label: '🌺 亭前玫瑰与蓝野花', preset: 'flower' },
      { id: 's3', label: '🌿 绕柱藤蔓与青草地', preset: 'foliage' },
    ],

    // 3. 京都与福冈夏夜鸟居花火
    'kyoto:fireworks': [
      { id: 's0', label: '🎆 鎏金菊花大烟火',   preset: 'firework_gold' },
      { id: 's1', label: '🌸 绯红桃粉花火簇',   preset: 'flower' },
      { id: 's2', label: '💎 翠碧流星烟火与枫叶', preset: 'aurora_green' },
      { id: 's3', label: '🌌 深蓝繁星夏夜空',   preset: 'deep_night' },
    ],
    'kyoto:lanterns': [
      { id: 's0', label: '🏮 暖黄和风纸灯笼',   preset: 'warm_wall' },
      { id: 's1', label: '🪻 垂瀑紫藤花串',     preset: 'violet_aurora' },
      { id: 's2', label: '🌿 竹梢与翠绿枝叶',   preset: 'foliage' },
      { id: 's3', label: '🌌 深靛星夜天空',     preset: 'sky_night' },
    ],
    'kyoto:pagoda': [
      { id: 's0', label: '🏯 町屋木墙与五重塔', preset: 'wood_warm' },
      { id: 's1', label: '🏮 檐下暖黄街灯障子光', preset: 'warm_wall' },
      { id: 's2', label: '🌿 翠竹古松与樱花树', preset: 'foliage' },
      { id: 's3', label: '🪨 青瓦石桥与暮空',   preset: 'stone_snow' },
    ],
    'kyoto:koipond': [
      { id: 's0', label: '🎏 锦鲤与绯红彼岸花', preset: 'torii_red' },
      { id: 's1', label: '🌊 碧绿澄澈锦鲤池水', preset: 'water_teal' },
      { id: 's2', label: '🌿 荷叶古松与青岸',   preset: 'foliage' },
      { id: 's3', label: '🪨 溪畔石岸与粉绣球', preset: 'stone_snow' },
    ],
    'kyoto:torii': [
      { id: 's0', label: '⛩️ 海上朱红大鸟居',   preset: 'torii_red' },
      { id: 's1', label: '🌊 碧蓝海面与白浪',   preset: 'water_teal' },
      { id: 's2', label: '🌌 绯紫海天晚霞',     preset: 'violet_aurora' },
      { id: 's3', label: '🌲 礁岸海松与暗礁',   preset: 'pine_shadow' },
    ],
    'kyoto:waves': [
      { id: 's0', label: '🌊 浮世绘青蓝卷浪',   preset: 'water_teal' },
      { id: 's1', label: '☁️ 翻涌雪白浪沫',     preset: 'wave_foam' },
      { id: 's2', label: '🏖️ 细砂海岸与粉莲',   preset: 'beach_sand' },
      { id: 's3', label: '🌲 岸畔海松与绿草',   preset: 'foliage' },
    ],
    'kyoto:eaves': [
      { id: 's0', label: '🍁 秋红枫叶与紫藤瀑', preset: 'maple_amber' },
      { id: 's1', label: '🏯 青灰瓦顶与深檐',   preset: 'stone_snow' },
      { id: 's2', label: '🪵 茶室暖木梁柱风铃', preset: 'wood_dark' },
      { id: 's3', label: '🎐 暖光障子纸与暮空', preset: 'warm_wall' },
    ],
    'kyoto:teahouse': [
      { id: 's0', label: '💠 蓝紫绣球紫阳花',   preset: 'hydrangea' },
      { id: 's1', label: '🪵 缘侧木栏与茶具折扇', preset: 'wood_warm' },
      { id: 's2', label: '🌿 花丛翠绿大叶片',   preset: 'foliage' },
      { id: 's3', label: '🌊 廊外海光与暖障子', preset: 'warm_wall' },
    ],

    // 4. 阿蓝的环游世界图鉴
    'panoramic:alpine': [
      { id: 's0', label: '✨ 极光夜空与彩带',   preset: 'aurora_green' },
      { id: 's1', label: '🏔️ 冰雪山峰与瀑布',   preset: 'stone_snow' },
      { id: 's2', label: '🌲 山谷冷杉针叶林',   preset: 'foliage' },
      { id: 's3', label: '📜 暖纸画卷底色',     preset: 'warm_wall' },
    ],
    'panoramic:paris': [
      { id: 's0', label: '🗼 埃菲尔铁塔古铜塔身', preset: 'wood_dark' },
      { id: 's1', label: '🌸 玫瑰蜜桃晚霞云团', preset: 'paris_rose' },
      { id: 's2', label: '☁️ 晴空纸飞机与流云', preset: 'drone_cloud' },
      { id: 's3', label: '📜 卷草边框与暖纸底', preset: 'warm_wall' },
    ],
    'panoramic:kyoto_arch': [
      { id: 's0', label: '⛩️ 朱红鸟居与红枫叶', preset: 'torii_red' },
      { id: 's1', label: '🌿 绿树草坪与苔藓',   preset: 'foliage' },
      { id: 's2', label: '🪨 复古石灯笼与石道', preset: 'stone_snow' },
      { id: 's3', label: '📜 和风暖纸背景',     preset: 'warm_wall' },
    ],
    'panoramic:cat_pillow': [
      { id: 's0', label: '🐱 8.7kg 蓝猫毛色',   preset: 'cat_fur' },
      { id: 's1', label: '🛏️ 碎花靠枕与翻开书卷', preset: 'warm_wall' },
      { id: 's2', label: '🌺 环绕粉花与绿叶藤', preset: 'flower' },
      { id: 's3', label: '☀️ 暖光金晕纸底',     preset: 'paper_card' },
    ],
    'panoramic:drone': [
      { id: 's0', label: '🌸 樱花枝头与粉花瓣', preset: 'flower' },
      { id: 's1', label: '🏡 荷兰风车与樱树干', preset: 'wood_warm' },
      { id: 's2', label: '🛸 无人机河水与青草岸', preset: 'water_teal' },
      { id: 's3', label: '📜 浅紫晴空与纸底',   preset: 'warm_wall' },
    ],
    'panoramic:cards': [
      { id: 's0', label: '🃏 扑克牌与红中麻将', preset: 'mahjong_ivory' },
      { id: 's1', label: '🌿 蕨叶绿枝与藤蔓',   preset: 'foliage' },
      { id: 's2', label: '🌺 珊瑚花朵与茶花瓣', preset: 'flower' },
      { id: 's3', label: '📜 暖纸画卷底色',     preset: 'warm_wall' },
    ],
    'panoramic:music_cam': [
      { id: 's0', label: '🎧 复古皮质耳机与花枝', preset: 'wood_warm' },
      { id: 's1', label: '📷 复古相机与热咖啡杯', preset: 'vintage_gear' },
      { id: 's2', label: '🌿 蕨草绿叶点缀',     preset: 'foliage' },
      { id: 's3', label: '📜 暖光纸底与蒸汽',   preset: 'warm_wall' },
    ],
    'panoramic:lighthouse': [
      { id: 's0', label: '🌊 碧蓝海浪与折纸船', preset: 'water_teal' },
      { id: 's1', label: '🗼 海岸白灯塔与红顶屋', preset: 'sea_sky' },
      { id: 's2', label: '🌿 悬崖青草与海滨野花', preset: 'foliage' },
      { id: 's3', label: '☁️ 晴空云朵与暖纸底', preset: 'warm_wall' },
    ],

    // 5. 班夫梦莲湖与雪峰露营
    'banff:aurora_sky': [
      { id: 's0', label: '✨ 翠绿极光丝带',     preset: 'aurora_green' },
      { id: 's1', label: '🌸 粉橘晨霞天空',     preset: 'paris_rose' },
      { id: 's2', label: '☀️ 暖金晨云高光',     preset: 'warm_wall' },
      { id: 's3', label: '🌲 右上松梢山影',     preset: 'pine_shadow' },
    ],
    'banff:left_cliff': [
      { id: 's0', label: '🏔️ 落基峭壁冷灰岩',   preset: 'stone_snow' },
      { id: 's1', label: '🪨 暖砂碎石山坡',     preset: 'beach_sand' },
      { id: 's2', label: '🌲 岸边冷杉松林',     preset: 'foliage' },
      { id: 's3', label: '❄️ 山巅残雪高光',     preset: 'snow_white' },
    ],
    'banff:ten_peaks': [
      { id: 's0', label: '❄️ 皑皑雪顶冰川',     preset: 'snow_white' },
      { id: 's1', label: '🏔️ 十峰陡峭岩壁',     preset: 'stone_snow' },
      { id: 's2', label: '🌲 山麓绵延冷杉林',   preset: 'foliage' },
      { id: 's3', label: '☀️ 谷底暖金晨雾',     preset: 'warm_wall' },
    ],
    'banff:chalet_pines': [
      { id: 's0', label: '🏡 坡上原木山屋',     preset: 'wood_warm' },
      { id: 's1', label: '💡 暖光木窗檐影',     preset: 'warm_wall' },
      { id: 's2', label: '🌲 苍翠冷杉密林',     preset: 'foliage' },
      { id: 's3', label: '🪨 屋前青灰山岩',     preset: 'stone_snow' },
    ],
    'banff:moraine_lake': [
      { id: 's0', label: '💎 梦莲松石湖水',     preset: 'water_teal' },
      { id: 's1', label: '🏔️ 雪山晴空倒影',     preset: 'snow_white' },
      { id: 's2', label: '🌲 岸边深松波影',     preset: 'pine_shadow' },
      { id: 's3', label: '☀️ 湖心金霞反光',     preset: 'warm_wall' },
    ],
    'banff:red_canoes': [
      { id: 's0', label: '🛶 朱红与暖橘独木舟', preset: 'torii_red' },
      { id: 's1', label: '🪵 原木码头栈桥',     preset: 'wood_warm' },
      { id: 's2', label: '🪻 紫粉鲁冰花丛',     preset: 'violet_aurora' },
      { id: 's3', label: '🌿 绿蕨与岸边湖水',   preset: 'foliage' },
    ],
    'banff:camp_tent': [
      { id: 's0', label: '⛺ 暖黄露营帐篷',     preset: 'firework_gold' },
      { id: 's1', label: '🔥 篝火暖焰与野花',   preset: 'torii_red' },
      { id: 's2', label: '🌿 草坡青草与松树',   preset: 'foliage' },
      { id: 's3', label: '🪨 山径碎石与湖边',   preset: 'stone_snow' },
    ],
    'banff:bench_camera': [
      { id: 's0', label: '🪵 湖畔原木长椅',     preset: 'wood_warm' },
      { id: 's1', label: '📷 复古相机与咖啡杯', preset: 'vintage_gear' },
      { id: 's2', label: '🌿 前景翠绿蕨叶',     preset: 'foliage' },
      { id: 's3', label: '🪻 紫花与碎石泥径',   preset: 'meadow_stone' },
    ],

    // 6. 重庆洪崖洞与星夜轻轨
    'chongqing:night_sky': [
      { id: 's0', label: '🌌 深靛繁星夜幕',     preset: 'deep_night' },
      { id: 's1', label: '🌙 新月与紫霞彩云',   preset: 'violet_aurora' },
      { id: 's2', label: '🏙️ 远山摩天楼群',     preset: 'stone_snow' },
      { id: 's3', label: '🏮 吊脚楼顶灯影',     preset: 'warm_wall' },
    ],
    'chongqing:hongyadong': [
      { id: 's0', label: '✨ 璀璨暖金吊脚楼灯火', preset: 'firework_gold' },
      { id: 's1', label: '🏮 朱红灯笼与飞檐暗瓦', preset: 'torii_red' },
      { id: 's2', label: '🪵 吊脚木柱与栈道',   preset: 'wood_dark' },
      { id: 's3', label: '🌊 江边倒影与青崖',   preset: 'water_teal' },
    ],
    'chongqing:monorail': [
      { id: 's0', label: '🚝 银金穿楼轻轨列车', preset: 'drone_cloud' },
      { id: 's1', label: '🏢 暖灯山城居民楼',   preset: 'wood_warm' },
      { id: 's2', label: '🌿 青翠山崖绿植',     preset: 'foliage' },
      { id: 's3', label: '🌌 暮蓝远空与高架柱', preset: 'sky_night' },
    ],
    'chongqing:qiansimen_bridge': [
      { id: 's0', label: '🌉 朱红千厮门斜拉桥', preset: 'torii_red' },
      { id: 's1', label: '🌌 青灰远山与雾空',   preset: 'stone_snow' },
      { id: 's2', label: '🌿 山崖绿树葱郁',     preset: 'foliage' },
      { id: 's3', label: '💡 桥塔暖金灯光',     preset: 'warm_wall' },
    ],
    'chongqing:stone_stairs': [
      { id: 's0', label: '🌳 古榕树干与浓荫',   preset: 'wood_dark' },
      { id: 's1', label: '🪨 山城青灰石阶栏杆', preset: 'stone_snow' },
      { id: 's2', label: '🌺 粉红山茶花丛',     preset: 'flower' },
      { id: 's3', label: '🌿 苔藓绿叶与垂藤',   preset: 'foliage' },
    ],
    'chongqing:river_boat': [
      { id: 's0', label: '🚢 灯火辉煌夜航画舫', preset: 'firework_gold' },
      { id: 's1', label: '🌊 碧蓝嘉陵江水波',   preset: 'water_teal' },
      { id: 's2', label: '✨ 水面金红霓虹倒影', preset: 'paris_rose' },
      { id: 's3', label: '☁️ 远岸雾影微光',     preset: 'sea_sky' },
    ],
    'chongqing:tea_balcony': [
      { id: 's0', label: '🪵 江景木栏与茶桌',   preset: 'wood_warm' },
      { id: 's1', label: '🏮 暖光提灯与热茶壶', preset: 'firework_gold' },
      { id: 's2', label: '📷 复古相机与青瓷杯', preset: 'vintage_gear' },
      { id: 's3', label: '🌊 桌下江面波光',     preset: 'water_teal' },
    ],
    'chongqing:firefly_flora': [
      { id: 's0', label: '✨ 夜光串灯与萤火虫', preset: 'firework_gold' },
      { id: 's1', label: '🌿 翠绿热带蕨叶灌木', preset: 'foliage' },
      { id: 's2', label: '🌼 素白小花与陶土盆', preset: 'beach_sand' },
      { id: 's3', label: '🌊 栏外夜江波影',     preset: 'water_teal' },
    ],
  };

  /* Signature Question Easter Egg Golden Copy (Matches LJQuizCore.SIGNATURE_EGGS) */
  const SIGNATURE_EGG_COPY = {
    bluecat: {
      toast: '✨ 名场面彩蛋！8.7kg 蓝猫亲自帮你镀金！',
      banner: '🐱 名场面彩蛋 · 8.7kg 蓝猫亲自帮你镀金！',
    },
    cola: {
      toast: '✨ 名场面彩蛋！冰阔落加满状态，整区拉满鎏金！',
      banner: '🥤 名场面彩蛋 · 冰阔落续命镀金！',
    },
    yam: {
      toast: '✨ 名场面彩蛋！热乎烤红薯暖光加持，全区镀金！',
      banner: '🍠 名场面彩蛋 · 烤红薯暖光镀金！',
    },
    neon: {
      toast: '✨ 名场面彩蛋！荧光舞黑历史觉醒，全区炫彩镀金！',
      banner: '🪩 名场面彩蛋 · 荧光舞黑历史鎏金觉醒！',
    },
    referee: {
      toast: '✨ 名场面彩蛋！前扑克裁判认证，全场发金光牌！',
      banner: '🃏 名场面彩蛋 · 扑克裁判亲自盖金章！',
    },
    drone: {
      toast: '✨ 名场面彩蛋！失联无人机飞回来撒满金粉！',
      banner: '🛸 名场面彩蛋 · 失联无人机飞回撒金粉！',
    },
    wechat: {
      toast: '✨ 名场面彩蛋！微信慢回神功破防，秒回镀金！',
      banner: '💬 名场面彩蛋 · 微信破例秒回鎏金！',
    },
    linalg: {
      toast: '✨ 名场面彩蛋！线代 100 分降维镀金打击！',
      banner: '📐 名场面彩蛋 · 线性代数满分降维镀金！',
    },
  };

  /* --------------------------------------------------------------------------
   * Color Math & Fast 256-Level Botanical Shaded Gouache LUT ([0.82, 1.14])
   * -------------------------------------------------------------------------- */
  const IS_LITTLE_ENDIAN = new Uint8Array(new Uint32Array([0x01020304]).buffer)[0] === 0x04;
  const rgbCache = new Map();
  const packedColorCache = new Map();
  const shadedTableCache = new Map();

  function hexToRgb(hex) {
    if (rgbCache.has(hex)) return rgbCache.get(hex);
    const clean = String(hex || '#769e6d').replace('#', '');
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

  const PAPER_PACKED32 = hexToPacked32(PAPER_BG, 255);
  const WHITE_MASK32 = packRgba(255, 255, 255, 255);

  // Subtle Botanical Shading LUT: factor strictly clamped in [0.82, 1.14]
  // Bright highlights lift gently (+14% + soft warm paper highlight), form shadows model cleanly (-18%)
  // => 75–80% studio book illustration quality, pure player-chosen matte color, ZERO mud, ZERO gold!
  function getShadedColorTable(hex) {
    if (shadedTableCache.has(hex)) return shadedTableCache.get(hex);
    const [br, bg, bb] = hexToRgb(hex);
    const tbl = new Uint32Array(256);
    for (let q = 0; q < 256; q++) {
      const factor = Math.max(0.82, Math.min(1.14, q / 128));
      const lift = factor > 1.0 ? (factor - 1.0) * 68 : 0;
      const r = Math.min(255, Math.max(0, Math.round(br * factor + lift)));
      const g = Math.min(255, Math.max(0, Math.round(bg * factor + lift)));
      const b = Math.min(255, Math.max(0, Math.round(bb * factor + lift)));
      tbl[q] = packRgba(r, g, b, 255);
    }
    shadedTableCache.set(hex, tbl);
    return tbl;
  }

  /* --------------------------------------------------------------------------
   * 6 Full Surprise Artworks with Shared-Vertex 8-Zone Seamless Topologies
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
      slotMap: '/arcade/art/sg-cat-slots.png',
      verts: {
        TL: [0, 0],     T1: [0.22, 0],    T2: [0.73, 0],    TR: [1, 0],
        L1: [0, 0.63],  BL: [0, 1],       B1: [0.35, 1],    B2: [0.82, 1], BR: [1, 1],
        A1: [0.22, 0.25], A2: [0.38, 0.26], A3: [0.64, 0.25], A4: [0.73, 0.24], A5: [0.90, 0.25],
        A6: [0.89, 0.55],
        C1: [0.22, 0.62], C2: [0.37, 0.61], C3: [0.37, 0.82], C3M: [0.50, 0.84],
        C4: [0.64, 0.77], C5: [0.83, 0.76],
      },
      zones: [
        { id: 'window',          icon: '🪟', title: '拱形阳光花窗',     subCount: 6, anchor: [0.11, 0.34], particle: 'petal',   motif: [329.63, 440, 554.37, 659.25], loop: ['TL', 'T1', 'A1', 'C1', 'L1'] },
        { id: 'skylight',        icon: '🌌', title: '星空穹顶花藤',     subCount: 6, anchor: [0.49, 0.12], particle: 'star',    motif: [392.00, 493.88, 587.33, 783.99], loop: ['T1', 'T2', 'A4', 'A3', 'A2', 'A1'] },
        { id: 'postcards',       icon: '🖼️', title: '水彩明信片墙',     subCount: 5, anchor: [0.30, 0.43], particle: 'gold',    motif: [293.66, 369.99, 440, 587.33], loop: ['A1', 'A2', 'C2', 'C1'] },
        { id: 'coffee_cam',      icon: '☕', title: '复古相机与手冲壶', subCount: 6, anchor: [0.20, 0.78], particle: 'gold',    motif: [349.23, 440, 523.25, 698.46], loop: ['L1', 'C1', 'C2', 'C3', 'B1', 'BL'] },
        { id: 'bluecat_hero',    icon: '🐱', title: '8.7kg 蓝猫本尊',   subCount: 7, anchor: [0.50, 0.54], particle: 'gold',    motif: [440, 554.37, 659.25, 880], loop: ['A2', 'A3', 'C4', 'C3M', 'C3', 'C2'] },
        { id: 'desk_camellia',   icon: '🌿', title: '雕花木桌与落地蕨', subCount: 6, anchor: [0.60, 0.90], particle: 'petal',   motif: [329.63, 392, 493.88, 659.25], loop: ['C3', 'C3M', 'C4', 'C5', 'B2', 'B1'] },
        { id: 'bookshelf_kirby', icon: '⭐', title: '书架与星之卡比',   subCount: 6, anchor: [0.77, 0.51], particle: 'star',    motif: [369.99, 440, 587.33, 739.99], loop: ['A3', 'A4', 'A5', 'A6', 'C5', 'C4'] },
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
      slotMap: '/arcade/art/sg-calgary-slots.png',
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
        { id: 'aurora',    icon: '🌌', title: '翠金极光夜空',       subCount: 7, anchor: [0.50, 0.14], particle: 'aurora',  motif: [329.63, 440, 587.33, 783.99], loop: ['TL', 'TR', 'R1', 'M3', 'M2', 'M1', 'L1'] },
        { id: 'rockies',   icon: '🏔️', title: '雪顶落基山脉',       subCount: 6, anchor: [0.44, 0.39], particle: 'star',    motif: [293.66, 369.99, 440, 587.33], loop: ['L1', 'M1', 'M2', 'M3', 'N3', 'N2', 'N1', 'L2'] },
        { id: 'cabin',     icon: '🏡', title: '林间发光木屋',       subCount: 5, anchor: [0.15, 0.54], particle: 'firefly', motif: [349.23, 440, 523.25, 659.25], loop: ['L2', 'N1', 'N2', 'K1', 'L3'] },
        { id: 'boardwalk', icon: '🌿', title: '野花木栈道',         subCount: 6, anchor: [0.17, 0.83], particle: 'petal',   motif: [392.00, 493.88, 587.33, 783.99], loop: ['L3', 'K1', 'B1', 'BL'] },
        { id: 'lake',      icon: '💎', title: '冰川翡翠镜湖',       subCount: 7, anchor: [0.47, 0.63], particle: 'aurora',  motif: [440, 554.37, 659.25, 880], loop: ['N2', 'N3', 'N4', 'K3', 'K2', 'B2', 'B1', 'K1'] },
        { id: 'canoe',     icon: '🛶', title: '湖心木舟与码头',     subCount: 6, anchor: [0.61, 0.84], particle: 'gold',    motif: [329.63, 392, 493.88, 659.25], loop: ['K2', 'K3', 'B3', 'B2'] },
        { id: 'skyline',   icon: '🗼', title: '卡尔加里远景天际线', subCount: 5, anchor: [0.85, 0.38], particle: 'star',    motif: [369.99, 440, 587.33, 739.99], loop: ['M3', 'R1', 'R2', 'N4', 'N3'] },
        { id: 'stage',     icon: '🎸', title: '湖畔吉他灯串舞台',   subCount: 6, anchor: [0.89, 0.74], particle: 'firefly', motif: [293.66, 440, 587.33, 880], loop: ['N4', 'R2', 'BR', 'B3', 'K3'] },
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
      slotMap: '/arcade/art/sg-kyoto-slots.png',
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
      icon: '🗺️',
      shortTitle: '世界漫游图鉴',
      title: '阿蓝的环游世界图鉴',
      ink: '/arcade/art/secret-garden-ink.webp',
      color: '/arcade/art/secret-garden-color.webp',
      lineart: '/arcade/art/secret-garden-lineart.png',
      slotMap: '/arcade/art/secret-garden-slots.png',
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
    {
      id: 'banff',
      icon: '🏞️',
      shortTitle: '班夫梦莲湖',
      title: '班夫梦莲湖与雪峰露营',
      ink: '/arcade/art/sg-banff-ink.webp',
      color: '/arcade/art/sg-banff-color.webp',
      lineart: '/arcade/art/sg-banff-lineart.png',
      slotMap: '/arcade/art/sg-banff-slots.png',
      verts: {
        TL: [0, 0],     T1: [0.16, 0],   TR: [1, 0],
        L1: [0, 0.56],  L2: [0, 0.72],   BL: [0, 1],
        R1: [1, 0.14],  R2: [1, 0.54],   R3: [1, 0.73], BR: [1, 1],
        B1: [0.43, 1],  B2: [0.71, 1],
        P1: [0.16, 0.18], P2: [0.34, 0.23], P3: [0.74, 0.26],
        Q1: [0.28, 0.50], Q2: [0.45, 0.49], Q3: [0.68, 0.52],
        K1: [0.43, 0.66], K2: [0.71, 0.73],
      },
      zones: [
        { id: 'aurora_sky',   icon: '✨', title: '极光晨霞天幕',     subCount: 6, anchor: [0.52, 0.12], particle: 'aurora',  motif: [329.63, 440, 587.33, 783.99], loop: ['T1', 'TR', 'R1', 'P3', 'P2', 'P1'] },
        { id: 'left_cliff',   icon: '🏔️', title: '落基峭壁松坡',     subCount: 6, anchor: [0.11, 0.31], particle: 'star',    motif: [293.66, 369.99, 440, 587.33], loop: ['TL', 'T1', 'P1', 'Q1', 'L1'] },
        { id: 'ten_peaks',    icon: '❄️', title: '十峰雪山冰川',     subCount: 6, anchor: [0.47, 0.35], particle: 'star',    motif: [349.23, 440, 523.25, 698.46], loop: ['P1', 'P2', 'P3', 'Q3', 'Q2', 'Q1'] },
        { id: 'chalet_pines', icon: '🏡', title: '山坡发光木屋',     subCount: 6, anchor: [0.86, 0.38], particle: 'firefly', motif: [329.63, 392, 493.88, 659.25], loop: ['P3', 'R1', 'R2', 'Q3'] },
        { id: 'moraine_lake', icon: '💎', title: '梦莲翡翠镜湖',     subCount: 7, anchor: [0.35, 0.59], particle: 'aurora',  motif: [440, 554.37, 659.25, 880], loop: ['L1', 'Q1', 'Q2', 'Q3', 'K2', 'K1', 'L2'] },
        { id: 'red_canoes',   icon: '🛶', title: '红木独木舟码头',   subCount: 6, anchor: [0.24, 0.79], particle: 'petal',   motif: [392.00, 493.88, 587.33, 783.99], loop: ['L2', 'K1', 'B1', 'BL'] },
        { id: 'camp_tent',    icon: '⛺', title: '暖灯黄帐篷与篝火', subCount: 6, anchor: [0.73, 0.67], particle: 'firefly', motif: [369.99, 440, 587.33, 739.99], loop: ['Q3', 'R2', 'R3', 'K2', 'B2', 'B1', 'K1'] },
        { id: 'bench_camera', icon: '📷', title: '湖畔长椅与胶片机', subCount: 5, anchor: [0.84, 0.85], particle: 'gold',    motif: [293.66, 440, 587.33, 880], loop: ['K2', 'R3', 'BR', 'B2'] },
      ],
    },
    {
      id: 'chongqing',
      icon: '🏮',
      shortTitle: '重庆洪崖洞',
      title: '重庆洪崖洞与星夜轻轨',
      ink: '/arcade/art/sg-chongqing-ink.webp',
      color: '/arcade/art/sg-chongqing-color.webp',
      lineart: '/arcade/art/sg-chongqing-lineart.png',
      slotMap: '/arcade/art/sg-chongqing-slots.png',
      verts: {
        TL: [0, 0],     T1: [0.22, 0],   T2: [0.65, 0],   TR: [1, 0],
        BL: [0, 1],     B1: [0.40, 1],   B2: [0.74, 1],   BR: [1, 1],
        R1: [1, 0.36],  R2: [1, 0.62],
        A1: [0.15, 0.24], A2: [0.26, 0.50], A3: [0.40, 0.80],
        C1: [0.54, 0.43], C2: [0.64, 0.36], C3: [0.85, 0.40],
        D1: [0.56, 0.62], D2: [0.86, 0.62], D3: [0.74, 0.80],
      },
      zones: [
        { id: 'night_sky',        icon: '🌙', title: '新月星夜天际线',   subCount: 6, anchor: [0.44, 0.18], particle: 'star',    motif: [329.63, 440, 587.33, 783.99], loop: ['T1', 'T2', 'C2', 'C1', 'A1'] },
        { id: 'hongyadong',       icon: '🏮', title: '洪崖洞暖灯吊脚楼', subCount: 7, anchor: [0.35, 0.49], particle: 'firefly', motif: [440, 554.37, 659.25, 880], loop: ['A1', 'C1', 'D1', 'A3', 'A2'] },
        { id: 'monorail',         icon: '🚝', title: '穿楼轻轨与山城崖', subCount: 6, anchor: [0.83, 0.22], particle: 'gold',    motif: [369.99, 440, 587.33, 739.99], loop: ['T2', 'TR', 'R1', 'C3', 'C2'] },
        { id: 'qiansimen_bridge', icon: '🌉', title: '千厮门朱红斜拉桥', subCount: 6, anchor: [0.69, 0.50], particle: 'gold',    motif: [293.66, 369.99, 440, 587.33], loop: ['C1', 'C2', 'C3', 'D2', 'D1'] },
        { id: 'stone_stairs',     icon: '🌳', title: '古榕石阶与山茶花', subCount: 6, anchor: [0.15, 0.66], particle: 'petal',   motif: [349.23, 440, 523.25, 698.46], loop: ['TL', 'T1', 'A1', 'A2', 'A3', 'B1', 'BL'] },
        { id: 'river_boat',       icon: '🚢', title: '嘉陵江夜航画舫',   subCount: 6, anchor: [0.66, 0.72], particle: 'aurora',  motif: [392.00, 493.88, 587.33, 783.99], loop: ['D1', 'D2', 'D3', 'A3'] },
        { id: 'tea_balcony',      icon: '🍵', title: '江景茶席与复古机', subCount: 5, anchor: [0.56, 0.90], particle: 'gold',    motif: [329.63, 392, 493.88, 659.25], loop: ['A3', 'D3', 'B2', 'B1'] },
        { id: 'firefly_flora',    icon: '✨', title: '夜灯蕨叶与萤火虫', subCount: 6, anchor: [0.90, 0.70], particle: 'firefly', motif: [293.66, 440, 587.33, 880], loop: ['C3', 'R1', 'R2', 'BR', 'B2', 'D3', 'D2'] },
      ],
    },
  ];

  /* --------------------------------------------------------------------------
   * Computational Geometry: Shared Organic Edges + Fallback Voronoi Cells
   * (Used ONLY before `*-slots.png` finishes decoding or if fetch fails)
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

      let minX = 1, maxX = 0, minY = 1, maxY = 0;
      poly.forEach(([x, y]) => {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      });
      z.bbox = { minX, maxX, minY, maxY };

      const samples = [];
      const gx = 24, gy = 18;
      for (let iy = 0; iy < gy; iy++) {
        const sy = minY + ((iy + 0.5) / gy) * (maxY - minY);
        for (let ix = 0; ix < gx; ix++) {
          const sx = minX + ((ix + 0.5) / gx) * (maxX - minX);
          if (pointInPoly(sx, sy, poly)) samples.push([sx, sy]);
        }
      }
      if (!samples.length) samples.push(z.anchor);

      let sumX = 0, sumY = 0;
      samples.forEach(([x, y]) => { sumX += x; sumY += y; });
      const meanX = sumX / samples.length;
      const meanY = sumY / samples.length;
      z.centroid = pointInPoly(meanX, meanY, poly) ? [meanX, meanY] : z.anchor;

      // Fallback Voronoi cells (ONLY used if 1000×562 slot map PNG fails to fetch)
      const K = z.subCount || 6;
      const seeds = [];
      const firstIdx = Math.floor(hashStr(`${art.id}:${z.id}:seed0`) * samples.length);
      seeds.push(samples[firstIdx].slice());
      while (seeds.length < K) {
        let bestPt = samples[0], bestDist = -1;
        for (let i = 0; i < samples.length; i++) {
          const pt = samples[i];
          let minD = Infinity;
          for (let j = 0; j < seeds.length; j++) {
            const d = Math.hypot((pt[0] - seeds[j][0]) * ASPECT, pt[1] - seeds[j][1]);
            if (d < minD) minD = d;
          }
          if (minD > bestDist) { bestDist = minD; bestPt = pt; }
        }
        seeds.push(bestPt.slice());
      }
      for (let iter = 0; iter < 3; iter++) {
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
          const nx = b.sx / b.pts.length, ny = b.sy / b.pts.length;
          if (pointInPoly(nx, ny, poly)) seeds[j] = [nx, ny];
        }
      }
      z.cells = seeds.map((s, si) => {
        let vPoly = [
          [-0.08 * ASPECT, -0.08], [1.08 * ASPECT, -0.08],
          [1.08 * ASPECT, 1.08],   [-0.08 * ASPECT, 1.08],
        ];
        const sx = s[0] * ASPECT, sy = s[1];
        for (let j = 0; j < seeds.length; j++) {
          if (j === si) continue;
          const ox = seeds[j][0] * ASPECT, oy = seeds[j][1];
          vPoly = clipPolygonHalfPlane(vPoly, (sx + ox) * 0.5, (sy + oy) * 0.5, ox - sx, oy - sy);
        }
        const normPoly = vPoly.map(([ax, ay]) => [ax / ASPECT, ay]);
        return { idx: si, seed: s, center: s, poly: normPoly, path2d: polyToPath2D(normPoly, MW, MH) };
      });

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
   * Audio Engine: Celestial Golden Shimmer vs. Dry Matte Ceramic Chime
   * -------------------------------------------------------------------------- */
  let sfxOn = true, actx = null, echo = null;
  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const d = actx.createDelay(1.0), fb = actx.createGain(), wet = actx.createGain();
        d.delayTime.value = 0.28; fb.gain.value = 0.36; wet.gain.value = 0.35;
        d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(actx.destination);
        echo = d;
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
    if (isGrand) playTone(notes[notes.length - 1] * 2.5, 0.04, 2.5, 0.36, 'sine', true);
  }

  function playWrongNudge() {
    playTone(235, 0.075, 0.28, 0, 'triangle', false);
    playTone(196, 0.07, 0.36, 0.09, 'triangle', false);
  }

  function playEnterManualSfx() {
    playTone(293.66, 0.068, 0.2, 0, 'triangle', false);
    playTone(246.94, 0.068, 0.22, 0.1, 'triangle', false);
    playTone(220.0, 0.075, 0.36, 0.2, 'triangle', false);
  }

  const FILL_NOTES = [329.63, 392.0, 440.0, 523.25, 587.33];
  function playMatteFillPop(stepIdx) {
    const f = FILL_NOTES[stepIdx % FILL_NOTES.length];
    playTone(f, 0.068, 0.17, 0, 'triangle', false);
  }

  function playMatteLockStamp() {
    playTone(349.23, 0.075, 0.14, 0, 'triangle', false);
    playTone(440.0, 0.078, 0.24, 0.09, 'triangle', false);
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

  function getSignatureEggForQ(q) {
    if (!q) return null;
    if (window.LJQuizCore && typeof window.LJQuizCore.getSignatureEgg === 'function') {
      return window.LJQuizCore.getSignatureEgg(q);
    }
    return q.egg || null;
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
   * Gallery Persistent Summary & Artwork Image + Slot Map Cache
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
  let slotsMeta = null;
  let slotsMetaFailed = false;
  let slotsMetaPromise = null;
  const slotMapCache = new Map();

  function ensureArtImages(art) {
    const metaLineartUrl = slotsMeta && slotsMeta[art.id] && slotsMeta[art.id].lineartUrl;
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
      if (entry.colorReady) ensureShadingMap(art);
      if (currentArtId === art.id) {
        matteCacheDirty = true;
        goldCacheDirty = true;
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
   * V8 Fallback Slots (ONLY if `*-slots.png` hasn't loaded or failed to fetch)
   * -------------------------------------------------------------------------- */
  function getFallbackVoronoiSlots(art, zone) {
    const key = `${art.id}:${zone.id}`;
    const recipe = ZONE_SLOT_RECIPES[key] || [];
    const zi = getZoneIndex(art, zone.id);
    const k = Math.max(3, Math.min(4, recipe.length || 3));
    const slots = [];
    for (let i = 0; i < k; i++) {
      const rec = recipe[i] || { id: `s${i}`, label: `🎨 景物色块 ${i + 1}`, preset: 'wood_warm' };
      const sk = zi >= 0 ? (zi * 4 + i) : i;
      slots.push({
        slotIdx: i,
        slotKey: sk,
        slotKeys: [sk],
        id: rec.id,
        label: rec.label,
        preset: rec.preset,
        options: SCENIC_PALETTES[rec.preset] || SCENIC_PALETTES.wood_warm,
        cellIndices: [],
        area: 0,
        cx: zone.anchor[0],
        cy: zone.anchor[1],
        bbox: [0, 0, 999, 561],
        isFallback: true,
      });
    }
    zone.cells.forEach((_, ci) => {
      slots[ci % slots.length].cellIndices.push(ci);
    });
    return slots;
  }

  function getZoneScenicSlots(art, zone) {
    const slotMap = getReadySlotMap(art.id);
    const zIdx = getZoneIndex(art, zone.id);
    if (slotMap && zIdx >= 0 && slotMap.zoneSlots && slotMap.zoneSlots[zIdx]) {
      return slotMap.zoneSlots[zIdx];
    }
    return getFallbackVoronoiSlots(art, zone);
  }

  function getZoneAnchorCentroid(art, zone, zi) {
    const slotMap = getReadySlotMap(art.id);
    if (slotMap && slotMap.zoneCentroids && slotMap.zoneCentroids[zi]) {
      return slotMap.zoneCentroids[zi];
    }
    return zone.centroid;
  }

  function getZoneBboxNorm(art, zone, zi) {
    const slotMap = getReadySlotMap(art.id);
    if (slotMap && slotMap.zoneBboxes && slotMap.zoneBboxes[zi]) {
      return slotMap.zoneBboxes[zi];
    }
    return zone.bbox;
  }

  function getZoneGlints(art, zone, zi) {
    const slotMap = getReadySlotMap(art.id);
    if (slotMap && slotMap.zoneGlints && slotMap.zoneGlints[zi] && slotMap.zoneGlints[zi].length) {
      return slotMap.zoneGlints[zi];
    }
    return zone.glints;
  }

  /* --------------------------------------------------------------------------
   * Pre-Compute Per-Slot Botanical Shading Map ([0.82, 1.14] around Slot Mean)
   * Every matte-colored semantic object retains realistic fur/leaf/wood/wave
   * modeling -> 75–80% studio watercolor beauty, 100% pure matte, ZERO gold!
   * -------------------------------------------------------------------------- */
  function ensureShadingMap(art) {
    const imgs = imageCache.get(art.id);
    const slotMap = slotMapCache.get(art.id);
    if (!imgs || !imgs.colorReady || !slotMap || !slotMap.ready || slotMap.shadeLut) return;

    try {
      const rw = slotMap.w;
      const rh = slotMap.h;
      const total = rw * rh;

      const shCanvas = document.createElement('canvas');
      shCanvas.width = rw;
      shCanvas.height = rh;
      const shCtx = shCanvas.getContext('2d', { willReadFrequently: true });
      shCtx.drawImage(imgs.color, 0, 0, rw, rh);
      const data = shCtx.getImageData(0, 0, rw, rh).data;

      const lum = new Float32Array(total);
      const slotLumSum = new Float64Array(32);
      const slotLumCnt = new Int32Array(32);
      const slotKeys = slotMap.slotKeys;

      for (let p = 0, i = 0; p < total; p++, i += 4) {
        const yv = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        lum[p] = yv;
        const sk = slotKeys[p];
        slotLumSum[sk] += yv;
        slotLumCnt[sk]++;
      }

      const slotMean = new Float32Array(32);
      for (let sk = 0; sk < 32; sk++) {
        slotMean[sk] = slotLumCnt[sk] > 0 ? (slotLumSum[sk] / slotLumCnt[sk]) : 160;
      }

      const shadeLut = new Uint8Array(total);
      for (let p = 0; p < total; p++) {
        const sk = slotKeys[p];
        const delta = (lum[p] - slotMean[sk]) / 140;
        const cDelta = Math.max(-0.42, Math.min(0.35, delta));
        const rawFactor = cDelta >= 0 ? (1.0 + cDelta * 0.40) : (1.0 + cDelta * 0.43);
        const factor = Math.max(0.82, Math.min(1.14, rawFactor));
        shadeLut[p] = Math.round(factor * 128);
      }

      slotMap.shadeLut = shadeLut;

      if (currentArtId === art.id) {
        matteCacheDirty = true;
      }
    } catch {
      slotMap.shadeLut = null;
    }
  }

  /* --------------------------------------------------------------------------
   * V8 Pixel-Accurate 1000×562 `*-slots.png` Loader & Flat Typed-Array Indexer
   * R channel = slotIdx (0..3), B channel = zoneIdx (0..7)
   * slotKey = zi * 4 + si (0..31) — 100.0% pixel coverage, ZERO leaky flood-fill!
   * -------------------------------------------------------------------------- */
  function loadSlotsMeta() {
    if (slotsMetaPromise) return slotsMetaPromise;
    slotsMetaPromise = fetch(SLOTS_META_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!json || typeof json !== 'object') throw new Error('Invalid slots metadata');
        slotsMeta = json;
        const curArt = ARTWORKS.find((a) => a.id === currentArtId);
        if (curArt) {
          ensureArtImages(curArt);
          ensureSlotMap(curArt);
        }
        return json;
      })
      .catch(() => {
        slotsMetaFailed = true;
        // Still allow direct art.slotMap fallback if metadata fetch ever fails
        const curArt = ARTWORKS.find((a) => a.id === currentArtId);
        if (curArt) ensureSlotMap(curArt);
        return null;
      });
    return slotsMetaPromise;
  }

  function decodeSlotMapImage(art, meta, img, entry) {
    try {
      const rw = (meta && meta.w) || img.naturalWidth || 1000;
      const rh = (meta && meta.h) || img.naturalHeight || 562;
      const total = rw * rh;

      const decCanvas = document.createElement('canvas');
      decCanvas.width = rw;
      decCanvas.height = rh;
      const decCtx = decCanvas.getContext('2d', { willReadFrequently: true });
      decCtx.imageSmoothingEnabled = false;
      decCtx.drawImage(img, 0, 0, rw, rh);
      const data = decCtx.getImageData(0, 0, rw, rh).data;

      const zoneIds = new Uint8Array(total);
      const slotKeys = new Uint8Array(total);
      const slotCounts = new Int32Array(32);
      const zoneCounts = new Int32Array(8);
      const slotSumX = new Float64Array(32);
      const slotSumY = new Float64Array(32);
      const slotMinX = new Int32Array(32).fill(rw);
      const slotMaxX = new Int32Array(32).fill(0);
      const slotMinY = new Int32Array(32).fill(rh);
      const slotMaxY = new Int32Array(32).fill(0);
      const zoneSumX = new Float64Array(8);
      const zoneSumY = new Float64Array(8);
      const zoneMinX = new Int32Array(8).fill(rw);
      const zoneMaxX = new Int32Array(8).fill(0);
      const zoneMinY = new Int32Array(8).fill(rh);
      const zoneMaxY = new Int32Array(8).fill(0);

      for (let y = 0; y < rh; y++) {
        const rowOff = y * rw;
        for (let x = 0; x < rw; x++) {
          const p = rowOff + x;
          const i = p << 2;
          const si = data[i] > 3 ? 3 : data[i];
          const zi = data[i + 2] > 7 ? 7 : data[i + 2];
          const sk = (zi << 2) | si;

          zoneIds[p] = zi;
          slotKeys[p] = sk;

          slotCounts[sk]++;
          slotSumX[sk] += x;
          slotSumY[sk] += y;
          if (x < slotMinX[sk]) slotMinX[sk] = x;
          if (x > slotMaxX[sk]) slotMaxX[sk] = x;
          if (y < slotMinY[sk]) slotMinY[sk] = y;
          if (y > slotMaxY[sk]) slotMaxY[sk] = y;

          zoneCounts[zi]++;
          zoneSumX[zi] += x;
          zoneSumY[zi] += y;
          if (x < zoneMinX[zi]) zoneMinX[zi] = x;
          if (x > zoneMaxX[zi]) zoneMaxX[zi] = x;
          if (y < zoneMinY[zi]) zoneMinY[zi] = y;
          if (y > zoneMaxY[zi]) zoneMaxY[zi] = y;
        }
      }

      // Flat prefix-sum arrays for O(1) per-slot & per-zone pixel access
      const slotOffsets = new Int32Array(33);
      for (let sk = 0; sk < 32; sk++) slotOffsets[sk + 1] = slotOffsets[sk] + slotCounts[sk];
      const slotPixels = new Int32Array(total);
      const slotWrite = slotOffsets.slice();

      const zoneOffsets = new Int32Array(9);
      for (let zi = 0; zi < 8; zi++) zoneOffsets[zi + 1] = zoneOffsets[zi] + zoneCounts[zi];
      const zonePixels = new Int32Array(total);
      const zoneWrite = zoneOffsets.slice();

      const slotBorderCounts = new Int32Array(32);
      const zoneBorderCounts = new Int32Array(8);

      for (let y = 0; y < rh; y++) {
        const rowOff = y * rw;
        const onTop = y === 0;
        const onBot = y === rh - 1;
        for (let x = 0; x < rw; x++) {
          const p = rowOff + x;
          const sk = slotKeys[p];
          const zi = zoneIds[p];
          slotPixels[slotWrite[sk]++] = p;
          zonePixels[zoneWrite[zi]++] = p;

          const onLeft = x === 0;
          const onRight = x === rw - 1;

          if (
            onLeft || onRight || onTop || onBot ||
            slotKeys[p - 1] !== sk || slotKeys[p + 1] !== sk ||
            slotKeys[p - rw] !== sk || slotKeys[p + rw] !== sk
          ) {
            slotBorderCounts[sk]++;
          }

          if (
            onLeft || onRight || onTop || onBot ||
            zoneIds[p - 1] !== zi || zoneIds[p + 1] !== zi ||
            zoneIds[p - rw] !== zi || zoneIds[p + rw] !== zi
          ) {
            zoneBorderCounts[zi]++;
          }
        }
      }

      const slotBorderOffsets = new Int32Array(33);
      for (let sk = 0; sk < 32; sk++) slotBorderOffsets[sk + 1] = slotBorderOffsets[sk] + slotBorderCounts[sk];
      const slotBorderPixels = new Int32Array(slotBorderOffsets[32]);
      const sbWrite = slotBorderOffsets.slice();

      const zoneBorderOffsets = new Int32Array(9);
      for (let zi = 0; zi < 8; zi++) zoneBorderOffsets[zi + 1] = zoneBorderOffsets[zi] + zoneBorderCounts[zi];
      const zoneBorderPixels = new Int32Array(zoneBorderOffsets[8]);
      const zbWrite = zoneBorderOffsets.slice();

      for (let y = 0; y < rh; y++) {
        const rowOff = y * rw;
        const onTop = y === 0;
        const onBot = y === rh - 1;
        for (let x = 0; x < rw; x++) {
          const p = rowOff + x;
          const sk = slotKeys[p];
          const zi = zoneIds[p];
          const onLeft = x === 0;
          const onRight = x === rw - 1;

          if (
            onLeft || onRight || onTop || onBot ||
            slotKeys[p - 1] !== sk || slotKeys[p + 1] !== sk ||
            slotKeys[p - rw] !== sk || slotKeys[p + rw] !== sk
          ) {
            slotBorderPixels[sbWrite[sk]++] = p;
          }

          if (
            onLeft || onRight || onTop || onBot ||
            zoneIds[p - 1] !== zi || zoneIds[p + 1] !== zi ||
            zoneIds[p - rw] !== zi || zoneIds[p + rw] !== zi
          ) {
            zoneBorderPixels[zbWrite[zi]++] = p;
          }
        }
      }

      // Build 1-to-1 semantic slots for each of the 8 zones (dropping virtually empty <200px fallback slots)
      const zoneSlots = art.zones.map(() => []);
      const slotKeyToUiIdx = new Int8Array(32).fill(-1);
      const zoneCentroids = new Array(8);
      const zoneBboxes = new Array(8);
      const zoneGlints = new Array(8);
      const metaZones = (meta && Array.isArray(meta.zones)) ? meta.zones : [];

      for (let zi = 0; zi < art.zones.length; zi++) {
        const z = art.zones[zi];
        const zMeta = metaZones[zi];
        const recipe = ZONE_SLOT_RECIPES[`${art.id}:${z.id}`] || [];
        const kept = [];
        const tinyKeys = [];

        for (let si = 0; si < 4; si++) {
          const sk = (zi << 2) | si;
          const area = slotCounts[sk];
          if (area <= 0) continue;
          const rec = recipe[si] || { id: `s${si}`, label: `🎨 景物 ${si + 1}`, preset: 'wood_warm' };
          const metaSlot = zMeta && Array.isArray(zMeta.slots) ? zMeta.slots[si] : null;
          const cx = metaSlot && typeof metaSlot.cx === 'number'
            ? metaSlot.cx
            : Math.max(0.01, Math.min(0.99, (slotSumX[sk] / area + 0.5) / rw));
          const cy = metaSlot && typeof metaSlot.cy === 'number'
            ? metaSlot.cy
            : Math.max(0.01, Math.min(0.99, (slotSumY[sk] / area + 0.5) / rh));
          const bbox = [slotMinX[sk], slotMinY[sk], slotMaxX[sk], slotMaxY[sk]];

          if (area < 200) {
            tinyKeys.push(sk);
            continue;
          }

          kept.push({
            slotIdx: si,
            slotKey: sk,
            slotKeys: [sk],
            id: rec.id,
            label: rec.label,
            preset: rec.preset,
            options: SCENIC_PALETTES[rec.preset] || SCENIC_PALETTES.wood_warm,
            area,
            cx,
            cy,
            bbox,
          });
        }

        // If any tiny <200px slot existed, fold its slotKey into the largest slot so 100.0% of pixels stay covered
        if (tinyKeys.length && kept.length) {
          let largest = kept[0];
          for (let k = 1; k < kept.length; k++) {
            if (kept[k].area > largest.area) largest = kept[k];
          }
          tinyKeys.forEach((tsk) => {
            largest.slotKeys.push(tsk);
            largest.area += slotCounts[tsk];
          });
        }

        zoneSlots[zi] = kept;
        kept.forEach((sl, uiIdx) => {
          for (let k = 0; k < sl.slotKeys.length; k++) {
            slotKeyToUiIdx[sl.slotKeys[k]] = uiIdx;
          }
        });

        // Pixel-exact zone bbox, centroid, and interior glint stars (safely away from zone seams)
        const zCnt = zoneCounts[zi];
        if (zCnt > 0) {
          zoneBboxes[zi] = {
            minX: zoneMinX[zi] / rw,
            maxX: (zoneMaxX[zi] + 1) / rw,
            minY: zoneMinY[zi] / rh,
            maxY: (zoneMaxY[zi] + 1) / rh,
          };
          const mx = Math.round(zoneSumX[zi] / zCnt);
          const my = Math.round(zoneSumY[zi] / zCnt);
          if (mx >= 0 && mx < rw && my >= 0 && my < rh && zoneIds[my * rw + mx] === zi) {
            zoneCentroids[zi] = [(mx + 0.5) / rw, (my + 0.5) / rh];
          } else {
            const midP = zonePixels[zoneOffsets[zi] + (zCnt >> 1)];
            zoneCentroids[zi] = [((midP % rw) + 0.5) / rw, (((midP / rw) | 0) + 0.5) / rh];
          }

          // Sample 6 well-spaced interior star glint coordinates strictly inside zone `zi`
          const glints = [];
          const zStart = zoneOffsets[zi];
          const isDeepInterior = (p) => {
            const x = p % rw;
            const y = (p / rw) | 0;
            if (x < 10 || x >= rw - 10 || y < 10 || y >= rh - 10) return false;
            return (
              zoneIds[p - 8] === zi && zoneIds[p + 8] === zi &&
              zoneIds[p - 8 * rw] === zi && zoneIds[p + 8 * rw] === zi
            );
          };
          for (let g = 0; g < 6; g++) {
            let chosenP = -1;
            for (let attempt = 0; attempt < 18; attempt++) {
              const h = hashStr(`${art.id}:${z.id}:v8glint:${g}:${attempt}`);
              const candP = zonePixels[zStart + Math.floor(h * zCnt)];
              if (isDeepInterior(candP)) {
                chosenP = candP;
                break;
              }
            }
            if (chosenP < 0) {
              chosenP = zonePixels[zStart + Math.floor(((g + 0.5) / 6) * zCnt)];
            }
            glints.push({
              nx: ((chosenP % rw) + 0.5) / rw,
              ny: (((chosenP / rw) | 0) + 0.5) / rh,
              size: 5.5 + ((g * 13 + zi * 7) % 6),
              speed: 1.5 + ((g * 11 + zi * 5) % 9) * 0.14,
              phase: zi * 1.3 + g * 1.09,
            });
          }
          zoneGlints[zi] = glints;
        } else {
          zoneBboxes[zi] = z.bbox;
          zoneCentroids[zi] = z.centroid;
          zoneGlints[zi] = z.glints;
        }
      }

      entry.w = rw;
      entry.h = rh;
      entry.zoneIds = zoneIds;
      entry.slotKeys = slotKeys;
      entry.slotOffsets = slotOffsets;
      entry.slotPixels = slotPixels;
      entry.slotBorderOffsets = slotBorderOffsets;
      entry.slotBorderPixels = slotBorderPixels;
      entry.zoneOffsets = zoneOffsets;
      entry.zonePixels = zonePixels;
      entry.zoneBorderOffsets = zoneBorderOffsets;
      entry.zoneBorderPixels = zoneBorderPixels;
      entry.zoneSlots = zoneSlots;
      entry.slotKeyToUiIdx = slotKeyToUiIdx;
      entry.zoneCentroids = zoneCentroids;
      entry.zoneBboxes = zoneBboxes;
      entry.zoneGlints = zoneGlints;
      entry.shadeLut = null;
      entry.ready = true;
      entry.loading = false;
      entry.failed = false;

      ensureShadingMap(art);

      const st = artStates.get(art.id);
      if (st) syncSlotSelectionsToSlotColors(st, entry);

      if (currentArtId === art.id) {
        matteCacheDirty = true;
        goldCacheDirty = true;
        dimCacheKey = '';
        zoneHoverCacheKey = '';
        clearHoverMaskCache();
        if (typeof renderDock === 'function') renderDock();
        if (typeof ctx !== 'undefined' && ctx) renderFrame(0.016);
      }
    } catch {
      entry.loading = false;
      entry.failed = true;
      if (currentArtId === art.id && typeof renderDock === 'function') renderDock();
    }
  }

  function ensureSlotMap(art) {
    let entry = slotMapCache.get(art.id);
    if (entry && (entry.ready || entry.loading || entry.failed)) {
      return entry;
    }
    if (!entry) {
      entry = { ready: false, loading: false, failed: false, started: false };
      slotMapCache.set(art.id, entry);
    }
    entry.loading = true;

    const startDecode = (metaRoot) => {
      if (entry.started || entry.ready || entry.failed) return;
      const meta = metaRoot && metaRoot[art.id];
      const mapUrl = (meta && meta.slotMapUrl) || art.slotMap;
      if (!mapUrl) {
        entry.loading = false;
        entry.failed = true;
        if (currentArtId === art.id && typeof renderDock === 'function') renderDock();
        return;
      }
      entry.started = true;
      const img = new Image();
      img.onload = () => decodeSlotMapImage(art, meta, img, entry);
      img.onerror = () => {
        entry.loading = false;
        entry.failed = true;
        if (currentArtId === art.id && typeof renderDock === 'function') renderDock();
      };
      img.src = mapUrl;
    };

    if (slotsMeta || slotsMetaFailed) {
      startDecode(slotsMeta);
    } else {
      loadSlotsMeta().then((m) => startDecode(m));
    }
    return entry;
  }

  function getReadySlotMap(artId) {
    const entry = slotMapCache.get(artId);
    return entry && entry.ready ? entry : null;
  }

  function getZoneIndex(art, zoneId) {
    return art.zones.findIndex((z) => z.id === zoneId);
  }

  function syncSlotSelectionsToSlotColors(st, slotMap) {
    st.art.zones.forEach((z, zi) => {
      const selMap = st.slotSelections.get(z.id);
      if (!selMap || !selMap.size) return;
      const slots = slotMap.zoneSlots[zi] || [];
      slots.forEach((sl) => {
        const picked = selMap.get(sl.id);
        if (!picked) return;
        for (let k = 0; k < sl.slotKeys.length; k++) {
          st.slotColors[sl.slotKeys[k]] = picked.hex;
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
   * Per-Artwork Live State & Interactive Context
   * -------------------------------------------------------------------------- */
  const artStates = new Map();
  function initArtState(art) {
    const st = {
      art,
      session: createQuizSession(),
      // 'locked' | 'retry' | 'manual' | 'gold' | 'matte_done'
      zoneStates: new Map(art.zones.map((z) => [z.id, 'locked'])),
      // 'normal' | 'hard' | 'buff' | 'egg'
      zoneGoldTier: new Map(),
      zoneQ: new Map(),
      zoneOptOrder: new Map(),
      wrongCounts: new Map(art.zones.map((z) => [z.id, 0])),
      eliminatedOpts: new Map(art.zones.map((z) => [z.id, new Set()])),
      // V8 Semantic Scenic Palette selections: zoneId -> Map<slotId, swatch>
      slotSelections: new Map(art.zones.map((z) => [z.id, new Map()])),
      // Direct O(1) slot colors indexed by slotKey (0..31) & fallback Voronoi colors
      slotColors: new Array(32).fill(null),
      subColors: new Map(art.zones.map((z) => [z.id, new Array(z.cells.length).fill(null)])),
      zoneBloom: new Map(),
      completed: false,
      modalShown: false,
    };
    artStates.set(art.id, st);
    return st;
  }
  ARTWORKS.forEach(initArtState);

  let currentArtId = ARTWORKS[0].id;
  function getCurState() { return artStates.get(currentArtId); }
  function getCurArt() { return getCurState().art; }

  // UI Contextual Interaction State
  let dockMode = 'idle'; // 'idle' | 'quiz' | 'quiz_right' | 'quiz_fail' | 'manual'
  let activeZoneId = null;
  let lastQuizResult = null; // { q, viaBuff, isHard, egg }
  let lastQuizNudge = '';
  let manualZoomed = false;
  let hoverZoneId = null;
  let hoverSlotIdx = -1;
  let hoverSlotColorHex = null;
  let flashSlot = null; // { artId, zoneId, slotIdx, colorHex, contourOnly, until }
  let spotlightSlotId = null;
  let spotlightTimer = null;
  let pinsHidden = false;

  // Smooth Camera Zoom State (1600×900 world space)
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

  function computeZoneFocusTransform(art, z, zi, forceDetail = false) {
    const bb = getZoneBboxNorm(art, z, zi);
    const padFrac = 0.065;
    const x0 = Math.max(0, bb.minX - (bb.minX > 0.01 ? padFrac : 0));
    const x1 = Math.min(1, bb.maxX + (bb.maxX < 0.99 ? padFrac : 0));
    const y0 = Math.max(0, bb.minY - (bb.minY > 0.01 ? padFrac : 0));
    const y1 = Math.min(1, bb.maxY + (bb.maxY < 0.99 ? padFrac : 0));
    const fitScale = Math.min(1 / Math.max(0.18, x1 - x0), 1 / Math.max(0.18, y1 - y0));

    if (fitScale >= 1.15) {
      const scale = Math.max(1.18, Math.min(2.3, fitScale));
      const halfW = (MW / scale) * 0.5;
      const halfH = (MH / scale) * 0.5;
      const cx = Math.max(halfW, Math.min(MW - halfW, ((x0 + x1) * 0.5) * MW));
      const cy = Math.max(halfH, Math.min(MH - halfH, ((y0 + y1) * 0.5) * MH));
      return { scale, cx, cy };
    }

    if (!forceDetail) {
      return {
        scale: 1.28,
        cx: Math.max(MW * 0.39, Math.min(MW * 0.61, z.anchor[0] * MW)),
        cy: Math.max(MH * 0.39, Math.min(MH * 0.61, z.anchor[1] * MH)),
      };
    }
    const scale = 1.65;
    const halfW = (MW / scale) * 0.5;
    const halfH = (MH / scale) * 0.5;
    return {
      scale,
      cx: Math.max(halfW, Math.min(MW - halfW, z.anchor[0] * MW)),
      cy: Math.max(halfH, Math.min(MH - halfH, z.anchor[1] * MH)),
    };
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

  function focusCameraOnZone(art, z, zi, forceDetail = false) {
    const tf = computeZoneFocusTransform(art, z, zi, forceDetail);
    manualZoomed = tf.scale > 1.02;
    cam.tScale = tf.scale;
    cam.tCx = tf.cx;
    cam.tCy = tf.cy;
  }

  // Live animation pools
  let slotRipples = [];
  let cellRipples = [];
  let sunbursts = [];
  let goldWaves = [];
  let goldFlash = null;
  let grandSweepX = -1;
  let sparkles = [];

  /* --------------------------------------------------------------------------
   * Build Clean, Lean DOM Structure
   * -------------------------------------------------------------------------- */
  host.innerHTML = `
    <div class="sg-root">
      <div id="sg-gallery-strip" class="sg-gallery-strip" role="tablist" aria-label="选择画卷"></div>

      <div class="sg-folio">
        <div class="sg-hud">
          <div class="sg-hud-left">
            <div id="sg-progress-pill" class="sg-progress-pill">0/8 区 · 鎏金 0 · 哑光 0</div>
            <div id="sg-zone-dots" class="sg-zone-dots" aria-label="8 区域进度"></div>
          </div>
          <div class="sg-tools">
            <button type="button" id="sg-sfx-btn" class="sg-btn is-on" title="开关音效">🎹 音效</button>
            <button type="button" id="sg-pins-btn" class="sg-btn" title="隐藏或显示印记">👁️ 印记</button>
            <button type="button" id="sg-dl-btn" class="sg-btn" title="打开撕纸纪念卡">🏆 纪念卡</button>
            <button type="button" id="sg-reset-btn" class="sg-btn" title="重新挑战当前画卷">↺ 重画</button>
          </div>
        </div>

        <div id="sg-stage-wrap" class="sg-stage-wrap">
          <canvas id="sg-canvas" class="sg-canvas"></canvas>
          <div id="sg-pins" class="sg-pins"></div>
          <div id="sg-toast" class="sg-toast" hidden></div>
        </div>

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

  /* --------------------------------------------------------------------------
   * Offscreen Compositors (Pixel-Exact 1000×562 Masks + 1600×900 Layers)
   * -------------------------------------------------------------------------- */
  // 1. High-res 1600×900 Pure Matte Storybook Layer
  const matteCompCanvas = document.createElement('canvas');
  matteCompCanvas.width = MW; matteCompCanvas.height = MH;
  const mcCtx = matteCompCanvas.getContext('2d');

  // 2. High-res 1600×900 Seamless Feathered Gold Watercolor Layer
  const goldCompCanvas = document.createElement('canvas');
  goldCompCanvas.width = MW; goldCompCanvas.height = MH;
  const gcCtx = goldCompCanvas.getContext('2d');

  // 3. Soft Feathered Gold Alpha Mask (`1000×562` inner + 12px border-replicated pad so outer borders never fade!)
  const goldMaskCanvas = document.createElement('canvas');
  goldMaskCanvas.width = 1000; goldMaskCanvas.height = 562;
  const gmCtx = goldMaskCanvas.getContext('2d', { willReadFrequently: true });
  let gmImageData = gmCtx.createImageData(1000, 562);
  let gmBuf32 = new Uint32Array(gmImageData.data.buffer);

  const goldMaskPadCanvas = document.createElement('canvas');
  goldMaskPadCanvas.width = 1000 + MASK_PAD * 2;
  goldMaskPadCanvas.height = 562 + MASK_PAD * 2;
  const gmpCtx = goldMaskPadCanvas.getContext('2d');

  const goldBlurMaskCanvas = document.createElement('canvas');
  goldBlurMaskCanvas.width = 1000 + MASK_PAD * 2;
  goldBlurMaskCanvas.height = 562 + MASK_PAD * 2;
  const gbmCtx = goldBlurMaskCanvas.getContext('2d');

  // 4. Dedicated Single-Zone Feathered Gold Layer for Smooth 0.7s Radial Bloom Animation
  const goldBloomCanvas = document.createElement('canvas');
  goldBloomCanvas.width = MW; goldBloomCanvas.height = MH;
  const gblCtx = goldBloomCanvas.getContext('2d');
  let goldBloomCacheKey = '';

  // 5. Half-res 800×450 Interior Golden Radiance Layer (Masked strictly to Gold zones!)
  const FX_W = 800, FX_H = 450;
  const goldFxCanvas = document.createElement('canvas');
  goldFxCanvas.width = FX_W; goldFxCanvas.height = FX_H;
  const gfxCtx = goldFxCanvas.getContext('2d');

  // 6. Dynamic 1000×562 Matte Pigment Buffer, Slot Silhouette Preview, Focus Dim & Hover Masks
  const slotPaintCanvas = document.createElement('canvas');
  slotPaintCanvas.width = 1000; slotPaintCanvas.height = 562;
  const spCtx = slotPaintCanvas.getContext('2d', { willReadFrequently: true });
  let spImageData = spCtx.createImageData(1000, 562);
  let spBuf32 = new Uint32Array(spImageData.data.buffer);

  const hoverMaskCanvas = document.createElement('canvas');
  hoverMaskCanvas.width = 1000; hoverMaskCanvas.height = 562;
  const hmCtx = hoverMaskCanvas.getContext('2d', { willReadFrequently: true });
  let hmImageData = hmCtx.createImageData(1000, 562);
  let hmBuf32 = new Uint32Array(hmImageData.data.buffer);
  let hmCacheKey = '';

  const dimMaskCanvas = document.createElement('canvas');
  dimMaskCanvas.width = 1000; dimMaskCanvas.height = 562;
  const dmCtx = dimMaskCanvas.getContext('2d', { willReadFrequently: true });
  let dmImageData = dmCtx.createImageData(1000, 562);
  let dmBuf32 = new Uint32Array(dmImageData.data.buffer);
  let dimCacheKey = '';

  const zoneHoverCanvas = document.createElement('canvas');
  zoneHoverCanvas.width = 1000; zoneHoverCanvas.height = 562;
  const zhCtx = zoneHoverCanvas.getContext('2d', { willReadFrequently: true });
  let zhImageData = zhCtx.createImageData(1000, 562);
  let zhBuf32 = new Uint32Array(zhImageData.data.buffer);
  let zoneHoverCacheKey = '';

  function ensureOffscreenSlotSize(w, h) {
    if (slotPaintCanvas.width !== w || slotPaintCanvas.height !== h) {
      slotPaintCanvas.width = w; slotPaintCanvas.height = h;
      spImageData = spCtx.createImageData(w, h);
      spBuf32 = new Uint32Array(spImageData.data.buffer);
    }
    if (hoverMaskCanvas.width !== w || hoverMaskCanvas.height !== h) {
      hoverMaskCanvas.width = w; hoverMaskCanvas.height = h;
      hmImageData = hmCtx.createImageData(w, h);
      hmBuf32 = new Uint32Array(hmImageData.data.buffer);
      hmCacheKey = '';
    }
    if (dimMaskCanvas.width !== w || dimMaskCanvas.height !== h) {
      dimMaskCanvas.width = w; dimMaskCanvas.height = h;
      dmImageData = dmCtx.createImageData(w, h);
      dmBuf32 = new Uint32Array(dmImageData.data.buffer);
      dimCacheKey = '';
    }
    if (zoneHoverCanvas.width !== w || zoneHoverCanvas.height !== h) {
      zoneHoverCanvas.width = w; zoneHoverCanvas.height = h;
      zhImageData = zhCtx.createImageData(w, h);
      zhBuf32 = new Uint32Array(zhImageData.data.buffer);
      zoneHoverCacheKey = '';
    }
    if (goldMaskCanvas.width !== w || goldMaskCanvas.height !== h) {
      goldMaskCanvas.width = w; goldMaskCanvas.height = h;
      gmImageData = gmCtx.createImageData(w, h);
      gmBuf32 = new Uint32Array(gmImageData.data.buffer);
      goldMaskPadCanvas.width = w + MASK_PAD * 2;
      goldMaskPadCanvas.height = h + MASK_PAD * 2;
      goldBlurMaskCanvas.width = w + MASK_PAD * 2;
      goldBlurMaskCanvas.height = h + MASK_PAD * 2;
    }
  }

  function clearHoverMaskCache() {
    if (hmCacheKey) {
      hmBuf32.fill(0);
      hmCtx.putImageData(hmImageData, 0, 0);
      hmCacheKey = '';
    }
  }

  /* --------------------------------------------------------------------------
   * Instant <1ms Exact Pixel Silhouette Preview (`slotPixels` + `slotBorderPixels`)
   * -------------------------------------------------------------------------- */
  function updateSlotHoverMask(slotMap, cacheKey, slotKeysList, colorHex, opts = {}) {
    if (!slotMap || !slotKeysList || !slotKeysList.length) {
      clearHoverMaskCache();
      return false;
    }
    if (hmCacheKey === cacheKey) return true;

    ensureOffscreenSlotSize(slotMap.w, slotMap.h);
    hmBuf32.fill(0);

    const rw = slotMap.w, rh = slotMap.h;
    const pList = slotMap.slotPixels;
    const pOff = slotMap.slotOffsets;
    const bList = slotMap.slotBorderPixels;
    const bOff = slotMap.slotBorderOffsets;
    const sKeys = slotMap.slotKeys;
    const isFlash = !!opts.isFlash;
    const contourOnly = !!opts.contourOnly;

    const fillC32 = hexToPacked32(colorHex, isFlash ? 114 : 84);
    const innerRimC32 = packRgba(255, 253, 245, 250);
    const outerRimC32 = packRgba(34, 48, 60, 238);
    const glowRimC32 = hexToPacked32(colorHex, 215);
    const keySet = slotKeysList.length > 1 ? new Set(slotKeysList) : null;
    const singleSk = slotKeysList[0];

    if (!contourOnly) {
      for (let idx = 0; idx < slotKeysList.length; idx++) {
        const sk = slotKeysList[idx];
        const pStart = pOff[sk], pEnd = pOff[sk + 1];
        for (let k = pStart; k < pEnd; k++) {
          hmBuf32[pList[k]] = fillC32;
        }
      }
    }

    for (let idx = 0; idx < slotKeysList.length; idx++) {
      const sk = slotKeysList[idx];
      const bStart = bOff[sk], bEnd = bOff[sk + 1];
      for (let k = bStart; k < bEnd; k++) {
        const p = bList[k];
        hmBuf32[p] = innerRimC32;
        const x = p % rw;
        const y = (p / rw) | 0;

        if (x > 0) {
          const nb = sKeys[p - 1];
          if (keySet ? !keySet.has(nb) : nb !== singleSk) {
            hmBuf32[p - 1] = outerRimC32;
            if (x > 1 && hmBuf32[p - 2] === 0) hmBuf32[p - 2] = glowRimC32;
          }
        }
        if (x < rw - 1) {
          const nb = sKeys[p + 1];
          if (keySet ? !keySet.has(nb) : nb !== singleSk) {
            hmBuf32[p + 1] = outerRimC32;
            if (x < rw - 2 && hmBuf32[p + 2] === 0) hmBuf32[p + 2] = glowRimC32;
          }
        }
        if (y > 0) {
          const nb = sKeys[p - rw];
          if (keySet ? !keySet.has(nb) : nb !== singleSk) {
            hmBuf32[p - rw] = outerRimC32;
            if (y > 1 && hmBuf32[p - rw * 2] === 0) hmBuf32[p - rw * 2] = glowRimC32;
          }
        }
        if (y < rh - 1) {
          const nb = sKeys[p + rw];
          if (keySet ? !keySet.has(nb) : nb !== singleSk) {
            hmBuf32[p + rw] = outerRimC32;
            if (y < rh - 2 && hmBuf32[p + rw * 2] === 0) hmBuf32[p + rw * 2] = glowRimC32;
          }
        }
      }
    }

    hmCtx.putImageData(hmImageData, 0, 0);
    hmCacheKey = cacheKey;
    return true;
  }

  function updateFocusDimMask(slotMap, artId, zi) {
    const key = `${artId}:${zi}`;
    if (dimCacheKey === key) return;
    ensureOffscreenSlotSize(slotMap.w, slotMap.h);

    const rw = slotMap.w, rh = slotMap.h;
    dmBuf32.fill(packRgba(30, 26, 22, 68));

    const zStart = slotMap.zoneOffsets[zi], zEnd = slotMap.zoneOffsets[zi + 1];
    const zPixels = slotMap.zonePixels;
    for (let k = zStart; k < zEnd; k++) {
      dmBuf32[zPixels[k]] = 0;
    }

    // Crisp dashed drafting contour on pixel-exact zone boundary
    const bStart = slotMap.zoneBorderOffsets[zi], bEnd = slotMap.zoneBorderOffsets[zi + 1];
    const bPixels = slotMap.zoneBorderPixels;
    const dashC32 = packRgba(59, 74, 84, 240);
    const whiteC32 = packRgba(255, 253, 246, 210);
    for (let k = bStart; k < bEnd; k++) {
      const p = bPixels[k];
      const x = p % rw;
      const y = (p / rw) | 0;
      const c32 = ((x + y) & 15) < 9 ? dashC32 : whiteC32;
      dmBuf32[p] = c32;
      if (x + 1 < rw && slotMap.zoneIds[p + 1] !== zi) dmBuf32[p + 1] = c32;
      if (y + 1 < rh && slotMap.zoneIds[p + rw] !== zi) dmBuf32[p + rw] = c32;
    }

    dmCtx.putImageData(dmImageData, 0, 0);
    dimCacheKey = key;
  }

  function updateZoneHoverMask(slotMap, artId, zi, zst, isQuizMode) {
    const key = `${artId}:${zi}:${zst}:${isQuizMode ? 1 : 0}`;
    if (zoneHoverCacheKey === key) return;
    ensureOffscreenSlotSize(slotMap.w, slotMap.h);
    zhBuf32.fill(0);

    const rw = slotMap.w, rh = slotMap.h;
    if (zst !== 'gold' && zst !== 'matte_done') {
      const tint = isQuizMode ? packRgba(246, 200, 74, 34) : packRgba(218, 174, 72, 26);
      const zStart = slotMap.zoneOffsets[zi], zEnd = slotMap.zoneOffsets[zi + 1];
      const zPixels = slotMap.zonePixels;
      for (let k = zStart; k < zEnd; k++) zhBuf32[zPixels[k]] = tint;
    }

    const isManual = zst === 'manual';
    const strokeC32 = isManual ? packRgba(196, 116, 93, 232) : packRgba(216, 156, 36, 232);
    const bStart = slotMap.zoneBorderOffsets[zi], bEnd = slotMap.zoneBorderOffsets[zi + 1];
    const bPixels = slotMap.zoneBorderPixels;
    for (let k = bStart; k < bEnd; k++) {
      const p = bPixels[k];
      const x = p % rw;
      const y = (p / rw) | 0;
      if (isManual && ((x + y) & 15) >= 9) continue;
      zhBuf32[p] = strokeC32;
      if (x + 1 < rw) zhBuf32[p + 1] = strokeC32;
      if (y + 1 < rh) zhBuf32[p + rw] = strokeC32;
    }

    zhCtx.putImageData(zhImageData, 0, 0);
    zoneHoverCacheKey = key;
  }

  let matteCacheDirty = true;
  let goldCacheDirty = true;
  let hasAnyMatteContent = false;
  let hasAnySteadyGold = false;
  let W = 960, H = 540, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null, lastTs = 0, time = 0;

  /* --------------------------------------------------------------------------
   * V8 Pixel-Accurate Pure Matte Compositor (75–80% Storybook Depth, ZERO Gold!)
   * Uses `slotPixels` + `zonePixels` from `*-slots.png` so Matte & Gold share
   * the exact same pixel mask, with a subtle 5px bleed ONLY under adjacent Gold
   * zones so the feathered Gold watercolor wash crossfades with ZERO white halo!
   * -------------------------------------------------------------------------- */
  function drawZoneMattePigmentFallback(targetCtx, st, z) {
    const colors = st.subColors.get(z.id);
    if (!colors || !colors.some(Boolean)) return false;

    targetCtx.save();
    targetCtx.clip(z.path2d);

    const activeRipplesByCell = new Map();
    for (let r = 0; r < cellRipples.length; r++) {
      const rp = cellRipples[r];
      if (rp.zoneId === z.id) activeRipplesByCell.set(rp.cellIdx, rp);
    }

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
    return true;
  }

  function rebuildMatteComposite(st, imgs, opts = {}) {
    const instant = !!opts.instant;
    const manualZones = [];
    const isGoldZone = new Uint8Array(8);
    let anyGold = false;

    for (let zi = 0; zi < st.art.zones.length; zi++) {
      const z = st.art.zones[zi];
      const zst = st.zoneStates.get(z.id);
      if (zst === 'manual' || zst === 'matte_done') {
        manualZones.push({ z, zi });
      } else if (zst === 'gold') {
        isGoldZone[zi] = 1;
        anyGold = true;
      }
    }

    mcCtx.clearRect(0, 0, MW, MH);
    if (!manualZones.length) {
      hasAnyMatteContent = false;
      matteCacheDirty = false;
      return;
    }

    const slotMap = getReadySlotMap(st.art.id);
    if (slotMap && !slotMap.shadeLut && imgs.colorReady) {
      ensureShadingMap(st.art);
    }

    if (slotMap) {
      ensureOffscreenSlotSize(slotMap.w, slotMap.h);
      spBuf32.fill(0);

      const rw = slotMap.w, rh = slotMap.h;
      const shadeLut = slotMap.shadeLut || null;
      const sPixels = slotMap.slotPixels;
      const sOff = slotMap.slotOffsets;
      const zIds = slotMap.zoneIds;

      const activeRipplesBySk = new Map();
      if (!instant && slotRipples.length) {
        for (let r = 0; r < slotRipples.length; r++) {
          const rp = slotRipples[r];
          if (rp.artId === st.art.id) activeRipplesBySk.set(rp.slotKey, rp);
        }
      }

      for (let m = 0; m < manualZones.length; m++) {
        const zi = manualZones[m].zi;
        for (let si = 0; si < 4; si++) {
          const sk = (zi << 2) | si;
          const start = sOff[sk], end = sOff[sk + 1];
          if (start >= end) continue;
          const hex = st.slotColors[sk];
          const rp = activeRipplesBySk.get(sk);

          if (rp) {
            const cx = rp.cx, cy = rp.cy, r2 = rp.r * rp.r;
            if (shadeLut) {
              const newTbl = getShadedColorTable(rp.color);
              const prevTbl = rp.prevColor ? getShadedColorTable(rp.prevColor) : null;
              for (let k = start; k < end; k++) {
                const p = sPixels[k];
                const dx = (p % rw) - cx;
                const dy = ((p / rw) | 0) - cy;
                const q = shadeLut[p];
                spBuf32[p] = (dx * dx + dy * dy <= r2) ? newTbl[q] : (prevTbl ? prevTbl[q] : PAPER_PACKED32);
              }
            } else {
              const newC32 = hexToPacked32(rp.color, 255);
              const prevC32 = rp.prevColor ? hexToPacked32(rp.prevColor, 255) : PAPER_PACKED32;
              for (let k = start; k < end; k++) {
                const p = sPixels[k];
                const dx = (p % rw) - cx;
                const dy = ((p / rw) | 0) - cy;
                spBuf32[p] = (dx * dx + dy * dy <= r2) ? newC32 : prevC32;
              }
            }
          } else if (hex) {
            if (shadeLut) {
              const tbl = getShadedColorTable(hex);
              for (let k = start; k < end; k++) {
                const p = sPixels[k];
                spBuf32[p] = tbl[shadeLut[p]];
              }
            } else {
              const c32 = hexToPacked32(hex, 255);
              for (let k = start; k < end; k++) spBuf32[sPixels[k]] = c32;
            }
          } else {
            // Unpainted slot inside active manual zone stays clean #fdfaf3 paper
            for (let k = start; k < end; k++) spBuf32[sPixels[k]] = PAPER_PACKED32;
          }
        }
      }

      // Seamless Gold ↔ Matte Crossfade Bleed (<0.4ms):
      // Extend Matte edge pigment 5px strictly underneath adjacent Gold pixels so the
      // `blur(3.5px)` feathered Gold watercolor wash crossfades 100% smoothly with ZERO white halo!
      if (anyGold) {
        const bPixels = slotMap.zoneBorderPixels;
        const bOff = slotMap.zoneBorderOffsets;
        const BLEED = 5;
        for (let m = 0; m < manualZones.length; m++) {
          const zi = manualZones[m].zi;
          const bStart = bOff[zi], bEnd = bOff[zi + 1];
          for (let k = bStart; k < bEnd; k++) {
            const p = bPixels[k];
            const x = p % rw;
            const y = (p / rw) | 0;
            const touchesGold =
              (x > 0 && isGoldZone[zIds[p - 1]]) ||
              (x < rw - 1 && isGoldZone[zIds[p + 1]]) ||
              (y > 0 && isGoldZone[zIds[p - rw]]) ||
              (y < rh - 1 && isGoldZone[zIds[p + rw]]);
            if (!touchesGold) continue;
            const col = spBuf32[p];
            if (!col) continue;
            const y0 = Math.max(0, y - BLEED);
            const y1 = Math.min(rh - 1, y + BLEED);
            const x0 = Math.max(0, x - BLEED);
            const x1 = Math.min(rw - 1, x + BLEED);
            for (let ny = y0; ny <= y1; ny++) {
              const dy = ny - y;
              const rowOff = ny * rw;
              for (let nx = x0; nx <= x1; nx++) {
                const dx = nx - x;
                if (dx * dx + dy * dy > BLEED * BLEED) continue;
                const q = rowOff + nx;
                if (isGoldZone[zIds[q]] && spBuf32[q] === 0) {
                  spBuf32[q] = col;
                }
              }
            }
          }
        }
      }

      spCtx.putImageData(spImageData, 0, 0);

      mcCtx.save();
      mcCtx.globalCompositeOperation = 'source-over';
      mcCtx.imageSmoothingEnabled = true;
      mcCtx.imageSmoothingQuality = 'high';
      mcCtx.drawImage(slotPaintCanvas, 0, 0, MW, MH);

      // Composite crisp 1600×900 transparent-BG ink lineart strictly atop Matte pixels (ZERO gold!)
      if (imgs.lineartReady) {
        mcCtx.globalCompositeOperation = 'source-atop';
        mcCtx.drawImage(imgs.lineart, 0, 0, MW, MH);
      } else if (imgs.inkReady) {
        mcCtx.globalCompositeOperation = 'multiply';
        mcCtx.drawImage(imgs.ink, 0, 0, MW, MH);
        mcCtx.globalCompositeOperation = 'destination-in';
        mcCtx.drawImage(slotPaintCanvas, 0, 0, MW, MH);
      }
      mcCtx.restore();
    } else {
      // Fallback before `*-slots.png` finishes decoding
      const clipUnion = new Path2D();
      for (let m = 0; m < manualZones.length; m++) {
        clipUnion.addPath(manualZones[m].z.path2d);
      }
      mcCtx.save();
      mcCtx.clip(clipUnion);
      mcCtx.globalCompositeOperation = 'source-over';
      mcCtx.fillStyle = PAPER_BG;
      mcCtx.fillRect(0, 0, MW, MH);
      for (let m = 0; m < manualZones.length; m++) {
        drawZoneMattePigmentFallback(mcCtx, st, manualZones[m].z);
      }
      if (imgs.lineartReady) {
        mcCtx.globalCompositeOperation = 'source-over';
        mcCtx.drawImage(imgs.lineart, 0, 0, MW, MH);
      } else if (imgs.inkReady) {
        mcCtx.globalCompositeOperation = 'multiply';
        mcCtx.drawImage(imgs.ink, 0, 0, MW, MH);
      }
      mcCtx.restore();
    }

    hasAnyMatteContent = true;
    matteCacheDirty = false;
  }

  /* --------------------------------------------------------------------------
   * V8 Seamless Feathered Gold Watercolor Compositor (`goldMaskCanvas` + `blur(3.5px)`)
   * Eliminates harsh yellow cut-lines & polygon mismatch gaps!
   * Border-replicated 12px pad ensures outer edges remain 100% crisp with zero alpha fade.
   * -------------------------------------------------------------------------- */
  function buildFeatheredMaskFromZoneIndices(art, slotMap, zoneIndices) {
    const rw = slotMap ? slotMap.w : 1000;
    const rh = slotMap ? slotMap.h : 562;
    ensureOffscreenSlotSize(rw, rh);

    if (slotMap) {
      gmBuf32.fill(0);
      const zPixels = slotMap.zonePixels;
      const zOff = slotMap.zoneOffsets;
      for (let i = 0; i < zoneIndices.length; i++) {
        const zi = zoneIndices[i];
        const start = zOff[zi], end = zOff[zi + 1];
        for (let k = start; k < end; k++) {
          gmBuf32[zPixels[k]] = WHITE_MASK32;
        }
      }
      gmCtx.putImageData(gmImageData, 0, 0);
    } else {
      gmCtx.clearRect(0, 0, rw, rh);
      gmCtx.save();
      gmCtx.scale(rw / MW, rh / MH);
      gmCtx.fillStyle = '#ffffff';
      for (let i = 0; i < zoneIndices.length; i++) {
        const z = art.zones[zoneIndices[i]];
        if (z) gmCtx.fill(z.path2d);
      }
      gmCtx.restore();
    }

    // Replicate 1px outer borders into the 12px padding ring so `blur(3.5px)` never fades outer canvas edges!
    const pw = rw + MASK_PAD * 2;
    const ph = rh + MASK_PAD * 2;
    gmpCtx.clearRect(0, 0, pw, ph);
    gmpCtx.drawImage(goldMaskCanvas, MASK_PAD, MASK_PAD);
    // Top & bottom edge strips
    gmpCtx.drawImage(goldMaskCanvas, 0, 0, rw, 1, MASK_PAD, 0, rw, MASK_PAD);
    gmpCtx.drawImage(goldMaskCanvas, 0, rh - 1, rw, 1, MASK_PAD, MASK_PAD + rh, rw, MASK_PAD);
    // Left & right edge strips
    gmpCtx.drawImage(goldMaskCanvas, 0, 0, 1, rh, 0, MASK_PAD, MASK_PAD, rh);
    gmpCtx.drawImage(goldMaskCanvas, rw - 1, 0, 1, rh, MASK_PAD + rw, MASK_PAD, MASK_PAD, rh);
    // 4 corners
    gmpCtx.drawImage(goldMaskCanvas, 0, 0, 1, 1, 0, 0, MASK_PAD, MASK_PAD);
    gmpCtx.drawImage(goldMaskCanvas, rw - 1, 0, 1, 1, MASK_PAD + rw, 0, MASK_PAD, MASK_PAD);
    gmpCtx.drawImage(goldMaskCanvas, 0, rh - 1, 1, 1, 0, MASK_PAD + rh, MASK_PAD, MASK_PAD);
    gmpCtx.drawImage(goldMaskCanvas, rw - 1, rh - 1, 1, 1, MASK_PAD + rw, MASK_PAD + rh, MASK_PAD, MASK_PAD);

    // Apply soft hand-painted watercolor feathering (`blur(3.5px)`)
    gbmCtx.clearRect(0, 0, pw, ph);
    gbmCtx.save();
    gbmCtx.filter = 'blur(3.5px)';
    gbmCtx.drawImage(goldMaskPadCanvas, 0, 0);
    gbmCtx.restore();

    return { rw, rh };
  }

  function rebuildGoldComposite(st, imgs, opts = {}) {
    const includeBlooming = !!opts.includeBlooming;
    gcCtx.clearRect(0, 0, MW, MH);

    if (!imgs.colorReady) {
      hasAnySteadyGold = false;
      goldCacheDirty = false;
      return;
    }

    const goldIndices = [];
    for (let zi = 0; zi < st.art.zones.length; zi++) {
      const z = st.art.zones[zi];
      if (st.zoneStates.get(z.id) !== 'gold') continue;
      const bl = st.zoneBloom.get(z.id);
      if (!includeBlooming && bl && bl.progress < 1) continue;
      goldIndices.push(zi);
    }

    if (!goldIndices.length) {
      hasAnySteadyGold = false;
      goldCacheDirty = false;
      return;
    }

    const slotMap = getReadySlotMap(st.art.id);
    const { rw, rh } = buildFeatheredMaskFromZoneIndices(st.art, slotMap, goldIndices);

    gcCtx.save();
    gcCtx.globalCompositeOperation = 'source-over';
    gcCtx.imageSmoothingEnabled = true;
    gcCtx.imageSmoothingQuality = 'high';
    gcCtx.drawImage(goldBlurMaskCanvas, MASK_PAD, MASK_PAD, rw, rh, 0, 0, MW, MH);
    gcCtx.globalCompositeOperation = 'source-in';
    gcCtx.drawImage(imgs.color, 0, 0, MW, MH);
    gcCtx.restore();

    hasAnySteadyGold = true;
    goldCacheDirty = false;
  }

  function ensureGoldBloomLayer(st, imgs, zi) {
    const key = `${st.art.id}:${zi}:${getReadySlotMap(st.art.id) ? 1 : 0}`;
    if (goldBloomCacheKey === key) return;
    gblCtx.clearRect(0, 0, MW, MH);
    if (!imgs.colorReady) return;

    const slotMap = getReadySlotMap(st.art.id);
    const { rw, rh } = buildFeatheredMaskFromZoneIndices(st.art, slotMap, [zi]);

    gblCtx.save();
    gblCtx.globalCompositeOperation = 'source-over';
    gblCtx.imageSmoothingEnabled = true;
    gblCtx.imageSmoothingQuality = 'high';
    gblCtx.drawImage(goldBlurMaskCanvas, MASK_PAD, MASK_PAD, rw, rh, 0, 0, MW, MH);
    gblCtx.globalCompositeOperation = 'source-in';
    gblCtx.drawImage(imgs.color, 0, 0, MW, MH);
    gblCtx.restore();

    // Restore `goldBlurMaskCanvas` for steady gold zones so Gold Radiance FX stays accurately masked
    goldBloomCacheKey = key;
    goldCacheDirty = true;
  }

  /* --------------------------------------------------------------------------
   * Stats, Progress & Toast Helpers
   * -------------------------------------------------------------------------- */
  function countZoneStats(st) {
    let gold = 0, matte = 0, done = 0;
    st.art.zones.forEach((z) => {
      const s = st.zoneStates.get(z.id);
      if (s === 'gold') { gold++; done++; }
      else if (s === 'matte_done') { matte++; done++; }
    });
    return { gold, matte, done, total: st.art.zones.length };
  }

  function getZonePaletteProgress(st, zone) {
    const slots = getZoneScenicSlots(st.art, zone);
    const selMap = st.slotSelections.get(zone.id) || new Map();
    let chosen = 0;
    for (let i = 0; i < slots.length; i++) {
      if (selMap.has(slots[i].id)) chosen++;
    }
    return {
      slots,
      chosen,
      total: slots.length,
      allPicked: slots.length > 0 && chosen >= slots.length,
    };
  }

  function showToast(text, isMatte = false, ms = 4000) {
    const el = document.getElementById('sg-toast');
    el.textContent = text;
    el.classList.toggle('is-matte-toast', isMatte);
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, ms);
  }

  /* --------------------------------------------------------------------------
   * High-Contrast 4-Point Diamond Star, Golden Butterflies & 300% Golden Radiance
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

  function drawGoldenButterfly(c, x, y, r, rot, flap, color, alpha) {
    if (alpha <= 0.02 || r <= 1) return;
    const wingScale = 0.28 + 0.72 * Math.abs(Math.cos(flap));
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = Math.max(0, Math.min(1, alpha));
    c.shadowColor = '#f0a818';
    c.shadowBlur = 12;

    for (const dir of [-1, 1]) {
      c.save();
      c.scale(dir * wingScale, 1);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(r * 0.9, -r * 1.05, r * 1.55, -r * 0.2, r * 0.35, r * 0.12);
      c.bezierCurveTo(r * 1.15, r * 0.35, r * 0.85, r * 1.08, 0, r * 0.28);
      c.closePath();
      c.fill();
      c.fillStyle = '#fffef0';
      c.beginPath();
      c.arc(r * 0.65, -r * 0.25, r * 0.18, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.restore();
  }

  function triggerGoldenBloomFX(zone, zi, isExtraRadiant = false, isFullSweep = false, withButterflies = false) {
    const st = getCurState();
    const cen = zi >= 0 ? getZoneAnchorCentroid(st.art, zone, zi) : zone.centroid;
    const sx = cen[0] * W;
    const sy = cen[1] * H;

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

    if (withButterflies) {
      const bCount = isFullSweep ? 16 : 12;
      for (let i = 0; i < bCount; i++) {
        const a = (i / bCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const sp = 52 + Math.random() * 78;
        sparkles.push({
          x: sx + (Math.random() - 0.5) * 26,
          y: sy + (Math.random() - 0.5) * 26,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 34,
          drag: 0.985,
          gravity: -10,
          wobble: Math.random() * Math.PI * 2,
          r: 7.5 + Math.random() * 5.2,
          color: i % 2 === 0 ? '#ffe57a' : '#fff5bf',
          kind: 'butterfly',
          life: 2.4 + Math.random() * 1.4,
          maxLife: 3.8,
          rot: a * 0.25,
          rotSpeed: (Math.random() - 0.5) * 0.9,
          flip: Math.random() * Math.PI * 2,
          flipSpeed: 11 + Math.random() * 5,
        });
      }
    }
  }

  /* --------------------------------------------------------------------------
   * Render Interior Golden Radiance (Warm Radial Sunlight + Animated Diagonal
   * Gilded Shimmer Wave) Strictly Masked to Gold Zones — ZERO Cut-Line Strokes!
   * -------------------------------------------------------------------------- */
  function renderInteriorGoldRadiance(targetCtx, st, tVal, isStaticExport = false) {
    if (!hasAnySteadyGold) return;
    const slotMap = getReadySlotMap(st.art.id);
    const rw = slotMap ? slotMap.w : 1000;
    const rh = slotMap ? slotMap.h : 562;

    gfxCtx.clearRect(0, 0, FX_W, FX_H);
    gfxCtx.globalCompositeOperation = 'source-over';

    // 1. Rich warm radial sunlight bloom inside each Gold zone
    for (let zi = 0; zi < st.art.zones.length; zi++) {
      const z = st.art.zones[zi];
      if (st.zoneStates.get(z.id) !== 'gold') continue;
      if (!isStaticExport) {
        const bl = st.zoneBloom.get(z.id);
        if (bl && bl.progress < 1) continue;
      }
      const tier = st.zoneGoldTier.get(z.id) || 'normal';
      const isExtra = tier === 'hard' || tier === 'buff' || tier === 'egg';
      const cen = getZoneAnchorCentroid(st.art, z, zi);
      const bb = getZoneBboxNorm(st.art, z, zi);
      const pulse = isStaticExport ? 0.65 : (0.5 + 0.5 * Math.sin(tVal * 2.1 + zi * 1.15));
      const gx = cen[0] * FX_W;
      const gy = cen[1] * FX_H;
      const haloR = Math.max((bb.maxX - bb.minX) * FX_W, (bb.maxY - bb.minY) * FX_H) * (isExtra ? 0.78 : 0.64);
      const hg = gfxCtx.createRadialGradient(gx, gy, haloR * 0.04, gx, gy, Math.max(48, haloR));
      hg.addColorStop(0, `rgba(255, 228, 108, ${(isExtra ? 0.30 : 0.20) + pulse * 0.09})`);
      hg.addColorStop(0.52, `rgba(244, 186, 42, ${(isExtra ? 0.14 : 0.08) + pulse * 0.05})`);
      hg.addColorStop(1, 'rgba(244, 186, 42, 0)');
      gfxCtx.fillStyle = hg;
      gfxCtx.fillRect(0, 0, FX_W, FX_H);
    }

    // 2. Soft animated diagonal gilded shimmer wave gliding subtly over Gold zones
    const sweepPos = isStaticExport ? 0.52 : ((tVal * 0.22) % 1.9 - 0.45);
    const sx0 = (sweepPos - 0.24) * FX_W;
    const sy0 = (sweepPos - 0.24) * FX_H;
    const sx1 = (sweepPos + 0.24) * FX_W;
    const sy1 = (sweepPos + 0.24) * FX_H;
    const sg = gfxCtx.createLinearGradient(sx0, sy0, sx1, sy1);
    sg.addColorStop(0, 'rgba(255, 246, 200, 0)');
    sg.addColorStop(0.32, 'rgba(255, 228, 122, 0.13)');
    sg.addColorStop(0.50, 'rgba(255, 250, 220, 0.22)');
    sg.addColorStop(0.68, 'rgba(255, 224, 110, 0.12)');
    sg.addColorStop(1, 'rgba(255, 246, 200, 0)');
    gfxCtx.fillStyle = sg;
    gfxCtx.fillRect(0, 0, FX_W, FX_H);

    // 3. Mask strictly to the exact feathered Gold zone silhouette (ZERO leak onto Matte!)
    gfxCtx.globalCompositeOperation = 'destination-in';
    gfxCtx.drawImage(goldBlurMaskCanvas, MASK_PAD, MASK_PAD, rw, rh, 0, 0, FX_W, FX_H);
    gfxCtx.globalCompositeOperation = 'source-over';

    targetCtx.save();
    targetCtx.globalCompositeOperation = 'screen';
    targetCtx.drawImage(goldFxCanvas, 0, 0, MW, MH);
    targetCtx.restore();
  }

  /* --------------------------------------------------------------------------
   * Pure 1600×900 Composite Artwork Export (Seamless Gold + Shaded Matte!)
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

    // 1. Matte zones (pixel-exact shaded gouache + 5px Gold-seam bleed + crisp lineart — ZERO gold!)
    rebuildMatteComposite(st, imgs, { instant: true });
    if (hasAnyMatteContent) {
      g.drawImage(matteCompCanvas, 0, 0, MW, MH);
    }

    // 2. Seamless Feathered Gold zones (`blur(3.5px)` alpha mask, ZERO yellow cut-line stroke!)
    rebuildGoldComposite(st, imgs, { includeBlooming: true });
    if (hasAnySteadyGold) {
      g.drawImage(goldCompCanvas, 0, 0, MW, MH);
      renderInteriorGoldRadiance(g, st, 0, true);

      st.art.zones.forEach((z, zi) => {
        if (st.zoneStates.get(z.id) !== 'gold') return;
        const tier = st.zoneGoldTier.get(z.id) || 'normal';
        const isExtra = tier === 'hard' || tier === 'buff' || tier === 'egg';
        const glints = getZoneGlints(st.art, z, zi);
        const starCnt = isExtra ? glints.length : 4;
        for (let i = 0; i < starCnt; i++) {
          const gl = glints[i];
          drawFourPointStar(g, gl.nx * MW, gl.ny * MH, gl.size * (isExtra ? 1.85 : 1.4), gl.phase * 0.2, '#ffe47a', isExtra ? 0.94 : 0.78, isExtra ? 14 : 9);
        }
        if (isExtra) {
          const cen = getZoneAnchorCentroid(st.art, z, zi);
          const gx = cen[0] * MW, gy = cen[1] * MH;
          drawFourPointStar(g, gx, gy, 18, 0, '#fff5b8', 0.95, 18);
          drawFourPointStar(g, gx - 22, gy - 14, 9, 0.4, '#ffe070', 0.88, 10);
          drawFourPointStar(g, gx + 20, gy + 12, 10, -0.3, '#ffe070', 0.88, 10);
        }
      });
    }

    matteCacheDirty = true;
    goldCacheDirty = true;
    return out;
  }

  function previewFullArtworkPng() {
    const st = getCurState();
    const out = buildCompositeArtworkCanvas(st);
    const dataUrl = out.toDataURL('image/png');
    const filename = `liangjing-secret-garden-${st.art.id}.png`;
    if (window.LJQuizCore && typeof window.LJQuizCore.showPngPreviewModal === 'function') {
      window.LJQuizCore.showPngPreviewModal({
        dataUrl,
        filename,
        title: '🖼️ 原画大图预览',
        alt: `《${st.art.title}》1600×900 原画`,
      });
    }
    showToast(`🖼️ 已生成《${st.art.title}》原画预览，手机可长按存图`);
  }

  function openCurrentMemorialCard() {
    openCompletionModal(getCurState());
  }

  /* --------------------------------------------------------------------------
   * Completion & Torn-Paper Share Card Modal (Painting Printed Directly on Card!)
   * -------------------------------------------------------------------------- */
  function openCompletionModal(st) {
    const stats = st.session.getStats();
    const counts = countZoneStats(st);
    const snapCanvas = buildCompositeArtworkCanvas(st);
    const outcomeLine = counts.gold === counts.total
      ? `👑 8/8 区全部鎏金全彩绽放！《${st.art.title}》零哑光补丁！`
      : counts.matte === counts.total
        ? `🎨 8/8 区全由你亲手景物配色完稿！专属哑光绘本画卷！`
        : `🌿 《${st.art.title}》完稿：${counts.gold} 区鎏金全彩 + ${counts.matte} 区景物哑光手配！`;

    if (window.LJQuizCore && typeof window.LJQuizCore.showResultModal === 'function') {
      window.LJQuizCore.showResultModal({
        session: st.session,
        gameId: 'secret-garden',
        stampKey: 'secret-garden',
        gameName: '🌿 秘密花园 · ' + st.art.title,
        outcomeLine,
        customSnapshotCanvas: snapCanvas,
        recordBucket: 'secret-garden-' + st.art.id,
        recordBucketLabel: '秘密花园 · ' + st.art.shortTitle,
        extraMetrics: [
          { label: '鎏金绽放', value: `${counts.gold}/8区` },
          { label: '景物手配', value: `${counts.matte}/8区` },
          { label: '答对率', value: `${stats.accuracy}%` },
        ],
        onReplay: () => resetArtwork(st.art.id),
        extraAction: {
          label: '🖼️ 下一张惊喜画卷',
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
        triggerGoldenBloomFX({ centroid: [0.5, 0.5] }, -1, true, true, true);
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
   * Zone Unlock Flows: 300% Gold Bloom (+ Easter Eggs) vs. Semantic Palette Studio
   * -------------------------------------------------------------------------- */
  function unlockZoneGold(st, zone, q, opts = {}) {
    const zi = getZoneIndex(st.art, zone.id);
    const cen = getZoneAnchorCentroid(st.art, zone, zi);
    const isHard = q && q.difficulty === 'hard';
    const viaBuff = !!opts.viaBuff;
    const egg = !viaBuff ? getSignatureEggForQ(q) : null;
    const isExtra = isHard || viaBuff || Boolean(egg);

    st.zoneBloom.forEach((b) => { b.progress = 1; });
    st.zoneStates.set(zone.id, 'gold');
    st.zoneGoldTier.set(zone.id, egg ? 'egg' : (viaBuff ? 'buff' : (isHard ? 'hard' : 'normal')));
    st.zoneBloom.set(zone.id, { progress: 0, cx: cen[0] * MW, cy: cen[1] * MH, zi });
    matteCacheDirty = true;
    goldCacheDirty = true;
    goldBloomCacheKey = '';

    playGoldBloomChord(zone.motif, isExtra);
    triggerGoldenBloomFX(zone, zi, isExtra, false, Boolean(egg));

    stageWrap.classList.remove('is-gold-glow');
    void stageWrap.offsetWidth;
    stageWrap.classList.add('is-gold-glow');
    setTimeout(() => stageWrap.classList.remove('is-gold-glow'), isExtra ? 1600 : 1100);

    lastQuizResult = { q, viaBuff, isHard, egg };
    dockMode = 'quiz_right';
    activeZoneId = zone.id;

    renderAllUI();

    if (egg) {
      const eggCopy = SIGNATURE_EGG_COPY[egg.key];
      showToast(eggCopy ? eggCopy.toast : `✨ 名场面彩蛋！${egg.short}`, false, 5200);
    } else if (viaBuff) {
      showToast(`✨ 灵感神笔！「${zone.title}」300% 鎏金全彩绽放！`, false, 4400);
    } else if (isHard) {
      showToast(`🔥 高难题命中！「${zone.title}」解锁星芒与加倍鎏金！`, false, 4400);
    } else {
      showToast(`✨ 答对了！「${zone.title}」300% 鎏金全彩绽放！`, false, 4000);
    }
    checkArtworkCompletion(st);
  }

  function enterZoneManual(st, zone, q, opts = {}) {
    st.zoneStates.set(zone.id, 'manual');
    ensureArtImages(st.art);
    ensureSlotMap(st.art);
    matteCacheDirty = true;
    goldCacheDirty = true;
    playEnterManualSfx();
    activeZoneId = zone.id;

    if (opts.viaRoulettePenalty) {
      startManualPaletteStudio(zone.id, true);
      showToast(`🎨 蓝猫藏起了金粉！请为「${zone.title}」选好各组景物配色！`, true, 4600);
      return;
    }

    lastQuizResult = { q, viaRoulettePenalty: false };
    dockMode = 'quiz_fail';
    renderAllUI();
  }

  function startManualPaletteStudio(zoneId, silentToast = false) {
    const st = getCurState();
    const zi = getZoneIndex(st.art, zoneId);
    const z = st.art.zones[zi];
    if (!z) return;
    ensureArtImages(st.art);
    ensureSlotMap(st.art);
    activeZoneId = z.id;
    dockMode = 'manual';
    hoverSlotIdx = -1;
    hoverSlotColorHex = null;
    flashSlot = null;
    spotlightSlotId = null;
    dimCacheKey = '';
    clearHoverMaskCache();
    if (st.zoneStates.get(z.id) !== 'matte_done') {
      st.zoneStates.set(z.id, 'manual');
    }
    focusCameraOnZone(st.art, z, zi, false);
    matteCacheDirty = true;
    renderAllUI();
    if (!silentToast) {
      showToast(`🎨 已聚焦「${z.title}」· 选好每组景物色彩即可落笔定色！`, true, 4200);
    }
  }

  function applyScenicSlotChoice(st, zone, slot, slotIdx, swatch) {
    const selMap = st.slotSelections.get(zone.id);
    const prevSwatch = selMap.get(slot.id) || null;
    selMap.set(slot.id, swatch);

    const slotMap = getReadySlotMap(st.art.id);
    if (slotMap && !slot.isFallback && slot.slotKeys && slot.slotKeys.length) {
      const skSet = new Set(slot.slotKeys);
      slotRipples = slotRipples.filter((r) => !(r.artId === st.art.id && skSet.has(r.slotKey)));

      const cx = Math.max(0, Math.min(slotMap.w - 1, slot.cx * slotMap.w));
      const cy = Math.max(0, Math.min(slotMap.h - 1, slot.cy * slotMap.h));
      const [bx0, by0, bx1, by1] = slot.bbox;
      const maxR = Math.max(
        34,
        Math.hypot(Math.max(cx - bx0, bx1 - cx), Math.max(cy - by0, by1 - cy)) + 10
      );

      for (let i = 0; i < slot.slotKeys.length; i++) {
        const sk = slot.slotKeys[i];
        const prevHex = st.slotColors[sk] || (prevSwatch ? prevSwatch.hex : null);
        st.slotColors[sk] = swatch.hex;
        slotRipples.push({
          artId: st.art.id,
          zoneId: zone.id,
          slotKey: sk,
          prevColor: prevHex,
          color: swatch.hex,
          cx,
          cy,
          r: 8,
          maxR,
        });
      }
    } else if (slot.cellIndices && slot.cellIndices.length) {
      const colors = st.subColors.get(zone.id);
      const maxR = Math.hypot((zone.bbox.maxX - zone.bbox.minX) * MW, (zone.bbox.maxY - zone.bbox.minY) * MH) * 0.55;
      slot.cellIndices.forEach((ci) => {
        const prevHex = colors[ci];
        colors[ci] = swatch.hex;
        const c = zone.cells[ci].center;
        cellRipples = cellRipples.filter((r) => !(r.zoneId === zone.id && r.cellIdx === ci));
        cellRipples.push({
          zoneId: zone.id,
          cellIdx: ci,
          prevColor: prevHex || null,
          color: swatch.hex,
          cx: c[0] * MW,
          cy: c[1] * MH,
          r: 8,
          maxR: Math.max(96, maxR),
        });
      });
    }

    // Brief crisp contour flash so the player immediately sees the exact silhouette just painted
    flashSlot = {
      artId: st.art.id,
      zoneId: zone.id,
      slotIdx,
      colorHex: swatch.hex,
      contourOnly: true,
      until: time + 0.68,
    };
    clearHoverMaskCache();

    const prog = getZonePaletteProgress(st, zone);
    playMatteFillPop(prog.chosen - 1);
    matteCacheDirty = true;
    renderDock();
  }

  function lockZoneMatteDone(st, zone) {
    st.zoneStates.set(zone.id, 'matte_done');
    matteCacheDirty = true;
    dockMode = 'idle';
    activeZoneId = null;
    hoverSlotIdx = -1;
    hoverSlotColorHex = null;
    flashSlot = null;
    spotlightSlotId = null;
    clearHoverMaskCache();
    setCameraFullView(false);
    playMatteLockStamp();
    renderAllUI();
    showToast(`✓ 「${zone.title}」纯哑光景物配色已落笔定格！`, true, 3800);
    checkArtworkCompletion(st);
  }

  /* --------------------------------------------------------------------------
   * Open Zone Handler (From Canvas Click, Pin Click, or Zone Chip)
   * -------------------------------------------------------------------------- */
  function openZone(zoneId) {
    const st = getCurState();
    const zi = getZoneIndex(st.art, zoneId);
    const z = st.art.zones[zi];
    if (!z) return;
    const zst = st.zoneStates.get(z.id);

    if (zst === 'gold') {
      const q = st.zoneQ.get(z.id);
      const tier = st.zoneGoldTier.get(z.id) || 'normal';
      const isExtra = tier !== 'normal';
      playGoldBloomChord(z.motif, isExtra);
      triggerGoldenBloomFX(z, zi, isExtra, false, tier === 'egg');
      showToast(
        q ? `✨ 「${z.title}」已鎏金绽放 · 原来他${q.fact}` : `✨ 「${z.title}」已鎏金绽放！`,
        false,
        3800
      );
      return;
    }

    if (zst === 'manual') {
      startManualPaletteStudio(z.id);
      return;
    }

    if (zst === 'matte_done') {
      startManualPaletteStudio(z.id, true);
      showToast(`🎨 正在微调「${z.title}」哑光景物配色`, true, 3000);
      return;
    }

    // 'locked' or 'retry' -> Open Quiz in Contextual Dock
    let q = st.zoneQ.get(z.id);
    if (!q) {
      q = st.session.next();
      st.zoneQ.set(z.id, q);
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
   * UI Renderers (6-Artwork Gallery Strip, HUD, Pins, Contextual Dock)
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
        ? `完稿 · 金${liveCounts.done ? liveCounts.gold : (mem.gold || 0)}`
        : (done > 0 ? `进行中 ${done}/8` : '8 区待绘');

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
    progressPillEl.innerHTML = `<strong>${counts.done}/${counts.total}</strong> 区 · <span class="sg-stat-gold">鎏金 ${counts.gold}</span> · <span class="sg-stat-matte">哑光 ${counts.matte}</span>`;

    zoneDotsEl.innerHTML = st.art.zones.map((z) => {
      const s = st.zoneStates.get(z.id);
      const tier = st.zoneGoldTier.get(z.id);
      const cls = s === 'gold'
        ? (tier && tier !== 'normal' ? 'is-gold-hard' : 'is-gold')
        : s === 'matte_done' ? 'is-matte'
        : s === 'manual' ? 'is-manual'
        : s === 'retry' ? 'is-retry'
        : '';
      return `<span class="sg-zdot ${cls}" title="${escapeHtml(z.title)}"></span>`;
    }).join('');

    dlBtn.classList.toggle('is-gold-cta', counts.done >= counts.total);
    stageWrap.classList.toggle('is-manual-stage', dockMode === 'manual');
    canvas.classList.toggle('is-studio-mode', dockMode === 'manual');
  }

  /* V8 Upgrade 3: Auto-hide canvas pins once a zone is completed (`gold` or `matte_done`)! */
  function renderPins() {
    const st = getCurState();
    pinsEl.classList.toggle('is-hidden', pinsHidden);
    pinsEl.classList.toggle('is-manual-painting', dockMode === 'manual');

    pinsEl.innerHTML = st.art.zones.map((z) => {
      const s = st.zoneStates.get(z.id);
      if (s === 'gold' || s === 'matte_done') return '';

      const isSel = activeZoneId === z.id && dockMode !== 'idle';
      const cls = [
        s === 'retry' ? 'is-retry' : '',
        s === 'manual' ? 'is-manual' : '',
        isSel ? 'is-selected' : '',
      ].filter(Boolean).join(' ');

      const orb = s === 'manual' ? '🎨'
        : s === 'retry' ? '💧'
        : z.icon;

      const lbl = s === 'manual' ? `🎨 待配色 · ${z.title}`
        : s === 'retry' ? `剩 1 次 · ${z.title}`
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

  function renderZoneChipsHtml(st) {
    return `
      <div class="sg-zone-chips">
        ${st.art.zones.map((z) => {
          const s = st.zoneStates.get(z.id);
          const tier = st.zoneGoldTier.get(z.id);
          const cls = s === 'gold' ? 'is-gold'
            : s === 'matte_done' ? 'is-matte-done'
            : s === 'manual' ? 'is-manual'
            : s === 'retry' ? 'is-retry'
            : '';
          const tag = s === 'gold' ? (tier === 'egg' ? '🦋' : (tier === 'hard' ? '🔥' : '✨'))
            : s === 'matte_done' ? '🎨'
            : s === 'manual' ? '配色'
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
  }

  function triggerSlotFlash(st, zone, slot, slotIdx, customHex = null) {
    const selMap = st.slotSelections.get(zone.id);
    const picked = selMap.get(slot.id);
    flashSlot = {
      artId: st.art.id,
      zoneId: zone.id,
      slotIdx,
      colorHex: customHex || (picked && picked.hex) || (slot.options[0] && slot.options[0].hex) || '#769e6d',
      contourOnly: false,
      until: time + 0.95,
    };
    clearHoverMaskCache();
  }

  function renderDock() {
    const st = getCurState();
    const counts = countZoneStats(st);
    dockEl.className = 'sg-dock';

    // 1. V8 Pixel-Accurate Semantic Scenic Palette-Choice Studio (「🎨 景物调色搭配台」)
    if (dockMode === 'manual' && activeZoneId) {
      const zi = getZoneIndex(st.art, activeZoneId);
      const z = st.art.zones[zi];
      if (!z) { dockMode = 'idle'; setCameraFullView(false); renderDock(); return; }
      dockEl.classList.add('is-manual');

      const isRefining = st.zoneStates.get(z.id) === 'matte_done';
      const slotEntry = ensureSlotMap(st.art);
      const isLoading = !!(slotEntry && slotEntry.loading && !slotEntry.ready && !slotEntry.failed);
      const prog = getZonePaletteProgress(st, z);
      const selMap = st.slotSelections.get(z.id);
      const canFinish = isRefining || prog.allPicked;
      const zoomBtnTxt = manualZoomed ? '🖼️ 全图' : '🔍 焦点预览';
      const remain = Math.max(0, prog.total - prog.chosen);

      const finishBtnTxt = isRefining
        ? '✓ 保存哑光配色'
        : (canFinish ? '✓ 落笔定色（纯哑光）' : `再配 ${remain} 组景物可落笔`);

      dockEl.innerHTML = `
        <div class="sg-studio-head">
          <div class="sg-studio-title-wrap">
            <span class="sg-matte-zone-tag">🎨 景物调色搭配台 · ${escapeHtml(z.title)}</span>
            <span class="sg-matte-counter">${isLoading ? '正在载入景物蒙版…' : `已配 ${prog.chosen}/${prog.total}`}</span>
            <span class="sg-matte-nogold-pill">纯哑光 · 零金光</span>
          </div>
          <div class="sg-studio-controls">
            <button type="button" id="sg-zoom-toggle" class="sg-zoom-btn ${manualZoomed ? 'is-zoomed' : ''}">${zoomBtnTxt}</button>
            <button type="button" class="sg-dock-close" id="sg-matte-pause">暂收</button>
          </div>
        </div>

        <div class="sg-scenic-rows" role="list">
          ${prog.slots.map((sl, si) => {
            const picked = selMap.get(sl.id);
            const isSpot = spotlightSlotId === sl.id;
            return `
              <div class="sg-scenic-row ${picked ? 'is-picked' : ''} ${isSpot ? 'is-spotlight' : ''}" data-slot-idx="${si}" data-slot-id="${sl.id}" role="listitem">
                <button type="button" class="sg-scenic-label-btn" data-peek-slot="${si}" title="点此高亮该景物位置">
                  <span class="sg-scenic-name">${escapeHtml(sl.label)}</span>
                  <span class="sg-scenic-status">
                    ${picked
                      ? `<span class="sg-scenic-dot" style="background:${picked.hex}"></span><span>${escapeHtml(picked.name)}</span>`
                      : '<span class="sg-scenic-pending">待选</span>'}
                  </span>
                </button>
                <div class="sg-scenic-chips" role="radiogroup" aria-label="${escapeHtml(sl.label)}配色">
                  ${sl.options.map((opt) => {
                    const active = picked && picked.id === opt.id;
                    return `
                      <button type="button" class="sg-color-pill ${active ? 'is-active' : ''}"
                        data-slot-idx="${si}" data-opt-id="${opt.id}" data-opt-hex="${opt.hex}" aria-pressed="${active}">
                        <span class="sg-color-dot" style="background:${opt.hex}"></span>
                        <span class="sg-color-txt">${escapeHtml(opt.name)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="sg-matte-footer">
          <span class="sg-matte-tip">${
            canFinish
              ? '✨ 景物已全配好！可继续换色微调，满意后点击落笔定色'
              : '悬停或点击任意景物行可实时高亮对应轮廓，点色块即时上色'
          }</span>
          <button type="button" class="sg-matte-done-btn ${canFinish ? 'is-ready' : ''}" id="sg-matte-finish" ${canFinish ? '' : 'disabled'}>
            ${finishBtnTxt}
          </button>
        </div>
      `;

      // V8 Upgrade 4: Instant pixel-silhouette preview on hover OR click of any scenic row / label / swatch
      dockEl.querySelectorAll('.sg-scenic-row').forEach((row) => {
        const si = Number(row.dataset.slotIdx);
        const sl = prog.slots[si];
        row.addEventListener('mouseenter', () => {
          hoverSlotIdx = si;
          hoverSlotColorHex = null;
          clearHoverMaskCache();
        });
        row.addEventListener('mouseleave', () => {
          if (hoverSlotIdx === si) {
            hoverSlotIdx = -1;
            hoverSlotColorHex = null;
            clearHoverMaskCache();
          }
        });
        row.addEventListener('click', (e) => {
          if (e.target.closest('.sg-color-pill')) return;
          if (!sl) return;
          triggerSlotFlash(st, z, sl, si);
          playMatteFillPop(si);
        });
      });

      dockEl.querySelectorAll('.sg-color-pill').forEach((btn) => {
        const si = Number(btn.dataset.slotIdx);
        const hex = btn.dataset.optHex;
        btn.addEventListener('mouseenter', () => {
          hoverSlotIdx = si;
          hoverSlotColorHex = hex || null;
          clearHoverMaskCache();
        });
        btn.addEventListener('mouseleave', () => {
          if (hoverSlotColorHex === hex) {
            hoverSlotColorHex = null;
            clearHoverMaskCache();
          }
        });
        btn.onclick = () => {
          const optId = btn.dataset.optId;
          const sl = prog.slots[si];
          if (!sl) return;
          const sw = sl.options.find((o) => o.id === optId) || sl.options[0];
          applyScenicSlotChoice(st, z, sl, si, sw);
        };
      });

      const zoomBtn = document.getElementById('sg-zoom-toggle');
      if (zoomBtn) {
        zoomBtn.onclick = () => {
          if (manualZoomed) setCameraFullView(false);
          else focusCameraOnZone(st.art, z, zi, true);
          renderDock();
        };
      }
      document.getElementById('sg-matte-finish').onclick = () => lockZoneMatteDone(st, z);
      document.getElementById('sg-matte-pause').onclick = () => {
        dockMode = 'idle';
        activeZoneId = null;
        hoverSlotIdx = -1;
        hoverSlotColorHex = null;
        flashSlot = null;
        clearHoverMaskCache();
        setCameraFullView(false);
        renderAllUI();
      };
      return;
    }

    // 2. Quiz Mode (Active Question / Right Celebration / 2nd-Wrong Transition)
    if ((dockMode === 'quiz' || dockMode === 'quiz_right' || dockMode === 'quiz_fail') && activeZoneId) {
      const z = st.art.zones.find((x) => x.id === activeZoneId);
      const q = st.zoneQ.get(activeZoneId);
      if (!z || !q) { dockMode = 'idle'; renderDock(); return; }
      dockEl.classList.add('is-quiz');

      if (dockMode === 'quiz_right') {
        const res = lastQuizResult || { q };
        const eggCopy = res.egg ? SIGNATURE_EGG_COPY[res.egg.key] : null;
        const bannerTitle = res.egg
          ? (eggCopy ? eggCopy.banner : `✨ 名场面彩蛋 · ${res.egg.short}`)
          : (res.viaBuff
            ? '✨ 灵感神笔 · 300% 鎏金直通！'
            : (res.isHard ? '🔥 高难题命中 · 解锁星芒与加倍鎏金！' : '✨ 答对了！300% 鎏金全彩绽放！'));

        dockEl.innerHTML = `
          <div class="sg-quiz-head">
            <div class="sg-quiz-badges">
              <span class="sg-quiz-zone-pill">${z.icon} ${escapeHtml(z.title)}</span>
              ${renderDiffPill(q.difficulty)}
              ${res.egg ? `<span class="sg-egg-pill">${escapeHtml(res.egg.icon)} ${escapeHtml(res.egg.label)}</span>` : ''}
            </div>
            <button type="button" class="sg-dock-close" id="sg-q-close">收起</button>
          </div>
          <div class="sg-quiz-banner ${res.egg ? 'is-egg' : 'is-right'}">
            <strong>${escapeHtml(bannerTitle)}</strong>
            <span>${escapeHtml(q.roast || `原来他${q.fact}！`)}</span>
          </div>
          <div class="sg-quiz-cta-row">
            <button type="button" class="sg-act-btn is-gold" id="sg-q-next">✨ 继续点亮下一区 →</button>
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
            <button type="button" class="sg-dock-close" id="sg-q-close">稍后再配</button>
          </div>
          <div class="sg-quiz-banner is-fail">
            <strong>🎨 正确答案：${escapeHtml(trueAns)}</strong>
            <span>${escapeHtml(q.roast || `原来他${q.fact}。`)} 本区金粉已收起，请用景物搭配台手配纯哑光色彩！</span>
          </div>
          <div class="sg-quiz-cta-row">
            <button type="button" class="sg-act-btn" id="sg-go-manual">🎨 打开景物调色搭配台 →</button>
          </div>
        `;
        document.getElementById('sg-q-close').onclick = () => { dockMode = 'idle'; activeZoneId = null; renderAllUI(); };
        document.getElementById('sg-go-manual').onclick = () => startManualPaletteStudio(z.id);
        return;
      }

      // Active Question
      const wrongCnt = st.wrongCounts.get(z.id) || 0;
      const elimSet = st.eliminatedOpts.get(z.id) || new Set();
      const order = st.zoneOptOrder.get(z.id) || q.options.map((_, i) => i);
      const isLastChance = wrongCnt >= 1;

      dockEl.innerHTML = `
        <div class="sg-quiz-head">
          <div class="sg-quiz-badges">
            <span class="sg-quiz-zone-pill">${z.icon} ${escapeHtml(z.title)}</span>
            ${renderDiffPill(q.difficulty)}
            <span class="sg-quiz-chance ${isLastChance ? 'is-last' : ''}">${isLastChance ? '⚠️ 最后 1 次' : '2 次机会'}</span>
          </div>
          <button type="button" class="sg-dock-close" id="sg-q-close">✕ 换区</button>
        </div>
        ${q.difficulty === 'hard' && !isLastChance ? '<div class="sg-quiz-hard-hint">🔥 高难题答对解锁星芒徽章与加倍鎏金！</div>' : ''}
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
                ${isIdk ? '<span class="ljq-idk-tag">🎲 轮盘</span>' : (isElim ? '<span style="font-size:10px;opacity:.8">已排错</span>' : '')}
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

    // 3. Completed Artwork Celebration Dock (ALWAYS retains the 8-zone chip strip below!)
    if (counts.done >= counts.total) {
      dockEl.classList.add('is-complete');
      dockEl.innerHTML = `
        <div class="sg-complete-bar">
          <div class="sg-complete-copy">
            <strong>🎉 《${escapeHtml(st.art.title)}》完稿！（鎏金 ${counts.gold} · 哑光 ${counts.matte}）</strong>
            <span>画作已印入撕纸分享卡，点下方 🎨 区可随时微调哑光配色</span>
          </div>
          <div class="sg-complete-actions">
            <button type="button" class="sg-act-btn is-gold" id="sg-comp-card">🏆 查看撕纸分享卡</button>
            <button type="button" class="sg-act-btn" id="sg-comp-dl">🖼️ 预览原画大图（长按存图）</button>
            <button type="button" class="sg-act-btn is-ghost" id="sg-comp-next">🖼️ 下一张</button>
          </div>
        </div>
        ${renderZoneChipsHtml(st)}
      `;
      document.getElementById('sg-comp-card').onclick = () => openCompletionModal(st);
      document.getElementById('sg-comp-dl').onclick = previewFullArtworkPng;
      document.getElementById('sg-comp-next').onclick = switchToNextArtwork;
      dockEl.querySelectorAll('[data-zid]').forEach((btn) => {
        btn.onclick = () => openZone(btn.dataset.zid);
      });
      return;
    }

    // 4. Default Idle Dock: Clean 8-Zone Interactive Index
    dockEl.innerHTML = `
      <div class="sg-idle-head">
        <strong>🎨 《${escapeHtml(st.art.title)}》</strong>
        <span>答对 = 300% 鎏金 · 2次错 = 景物搭配台</span>
      </div>
      ${renderZoneChipsHtml(st)}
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
    if (chosenIdx === q.idkIndex) {
      const rouletteEffects = {
        buff: {
          title: '灵感神笔 · 鎏金直通！',
          desc: '阿蓝帮你落下一笔圣光，本区直接 300% 金光全彩绽放！',
        },
        neutral: {
          title: '换一幅草图 · 免费换题',
          desc: '跳过这道题，马上为你换一道新题继续挑战！',
        },
        penalty: {
          title: '蓝猫藏起金粉 · 景物调色搭配台！',
          desc: '8.7kg 蓝猫收走了金粉，请用景物搭配台为本区挑选纯哑光色彩！',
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
          lastQuizNudge = '🌀 免费换题生效！已换新草图，继续挑战～';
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

    if (chosenIdx === q.answer) {
      st.session.record(q, chosenIdx);
      lastQuizNudge = '';
      unlockZoneGold(st, zone, q, { viaBuff: false });
      return;
    }

    const nextWrong = (st.wrongCounts.get(zone.id) || 0) + 1;
    st.wrongCounts.set(zone.id, nextWrong);
    st.eliminatedOpts.get(zone.id).add(chosenIdx);

    stageWrap.classList.remove('is-shake');
    void stageWrap.offsetWidth;
    stageWrap.classList.add('is-shake');

    if (nextWrong === 1) {
      st.zoneStates.set(zone.id, 'retry');
      playWrongNudge();
      lastQuizNudge = `❌ 差一点！已排错，剩最后 1 次机会（线索：${q.category || '关于阿蓝'}；再错将进入景物配色台）`;
      renderAllUI();
    } else {
      st.session.record(q, chosenIdx);
      lastQuizNudge = '';
      enterZoneManual(st, zone, q, { viaRoulettePenalty: false });
    }
  }

  /* --------------------------------------------------------------------------
   * Canvas Pointer Interactions (Pixel-Exact Zone Hit-Test + Slot Spotlight)
   * -------------------------------------------------------------------------- */
  function findZoneAtNorm(st, nx, ny) {
    const slotMap = getReadySlotMap(st.art.id);
    if (slotMap) {
      const rx = Math.max(0, Math.min(slotMap.w - 1, Math.floor(nx * slotMap.w)));
      const ry = Math.max(0, Math.min(slotMap.h - 1, Math.floor(ny * slotMap.h)));
      const zi = slotMap.zoneIds[ry * slotMap.w + rx];
      if (zi >= 0 && zi < st.art.zones.length) return st.art.zones[zi];
    }
    for (let i = 0; i < st.art.zones.length; i++) {
      const z = st.art.zones[i];
      if (pointInPoly(nx, ny, z.poly)) return z;
    }
    return null;
  }

  function findSlotIndexAtNorm(slotMap, zIdx, nx, ny) {
    if (!slotMap || zIdx < 0) return -1;
    const rx = Math.max(0, Math.min(slotMap.w - 1, Math.floor(nx * slotMap.w)));
    const ry = Math.max(0, Math.min(slotMap.h - 1, Math.floor(ny * slotMap.h)));
    const p = ry * slotMap.w + rx;
    if (slotMap.zoneIds[p] !== zIdx) return -1;
    const sk = slotMap.slotKeys[p];
    return slotMap.slotKeyToUiIdx[sk];
  }

  let pointerDown = false;
  let downClient = null;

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
    pointerDown = true;
    downClient = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const st = getCurState();
    const pt = clientToCanvasCoords(e.clientX, e.clientY);

    if (dockMode === 'manual' && activeZoneId) {
      const zIdx = getZoneIndex(st.art, activeZoneId);
      const slotMap = getReadySlotMap(st.art.id);
      const si = findSlotIndexAtNorm(slotMap, zIdx, pt.nx, pt.ny);
      if (si !== hoverSlotIdx) {
        hoverSlotIdx = si;
        hoverSlotColorHex = null;
        clearHoverMaskCache();
      }
      hoverZoneId = null;
      return;
    }

    const z = findZoneAtNorm(st, pt.nx, pt.ny);
    hoverZoneId = z ? z.id : null;
  });

  canvas.addEventListener('pointerup', (e) => {
    const wasDown = pointerDown;
    pointerDown = false;
    if (!wasDown || !downClient) { downClient = null; return; }
    const moveDist = Math.hypot(e.clientX - downClient.x, e.clientY - downClient.y);
    downClient = null;
    if (moveDist > 14) return;

    const st = getCurState();
    const pt = clientToCanvasCoords(e.clientX, e.clientY);

    // In palette-studio mode, tapping a scenic item on canvas spotlights its row below!
    if (dockMode === 'manual' && activeZoneId) {
      const zIdx = getZoneIndex(st.art, activeZoneId);
      const z = st.art.zones[zIdx];
      const slotMap = getReadySlotMap(st.art.id);
      const si = findSlotIndexAtNorm(slotMap, zIdx, pt.nx, pt.ny);
      if (si >= 0 && z) {
        const slots = getZoneScenicSlots(st.art, z);
        const sl = slots[si];
        if (sl) {
          spotlightSlotId = sl.id;
          clearTimeout(spotlightTimer);
          spotlightTimer = setTimeout(() => {
            spotlightSlotId = null;
            dockEl.querySelectorAll('.sg-scenic-row.is-spotlight').forEach((el) => el.classList.remove('is-spotlight'));
          }, 1200);
          triggerSlotFlash(st, z, sl, si);
          playMatteFillPop(si);
          dockEl.querySelectorAll('.sg-scenic-row').forEach((el) => {
            el.classList.toggle('is-spotlight', el.dataset.slotId === sl.id);
          });
          showToast(`👆 这是「${sl.label}」· 在下方选个颜色试试吧！`, true, 2400);
        }
      }
      return;
    }

    const hitZone = findZoneAtNorm(st, pt.nx, pt.ny);
    if (hitZone) openZone(hitZone.id);
  });

  canvas.addEventListener('pointercancel', () => { pointerDown = false; downClient = null; });
  canvas.addEventListener('pointerleave', () => {
    hoverZoneId = null;
    if (hoverSlotIdx !== -1) {
      hoverSlotIdx = -1;
      hoverSlotColorHex = null;
      clearHoverMaskCache();
    }
  });

  /* --------------------------------------------------------------------------
   * Switch & Reset Artworks
   * -------------------------------------------------------------------------- */
  function switchArtwork(artId) {
    if (!artStates.has(artId)) return;
    currentArtId = artId;
    dockMode = 'idle';
    activeZoneId = null;
    lastQuizNudge = '';
    hoverZoneId = null;
    hoverSlotIdx = -1;
    hoverSlotColorHex = null;
    flashSlot = null;
    spotlightSlotId = null;
    dimCacheKey = '';
    zoneHoverCacheKey = '';
    goldBloomCacheKey = '';
    clearHoverMaskCache();
    setCameraFullView(true);
    slotRipples = [];
    cellRipples = [];
    sunbursts = [];
    goldWaves = [];
    goldFlash = null;
    sparkles = [];
    grandSweepX = -1;

    ensureArtImages(getCurArt());
    ensureSlotMap(getCurArt());
    matteCacheDirty = true;
    goldCacheDirty = true;
    renderAllUI();
    renderFrame(0.016);
  }

  function switchToNextArtwork() {
    const idx = ARTWORKS.findIndex((a) => a.id === currentArtId);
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
    const art = ARTWORKS.find((a) => a.id === artId) || getCurArt();
    initArtState(art);
    saveGallerySummary(art.id, { done: 0, gold: 0, matte: 0, completed: false });
    if (currentArtId === art.id) {
      dockMode = 'idle';
      activeZoneId = null;
      lastQuizNudge = '';
      hoverZoneId = null;
      hoverSlotIdx = -1;
      hoverSlotColorHex = null;
      flashSlot = null;
      spotlightSlotId = null;
      dimCacheKey = '';
      zoneHoverCacheKey = '';
      goldBloomCacheKey = '';
      clearHoverMaskCache();
      setCameraFullView(true);
      slotRipples = [];
      cellRipples = [];
      sunbursts = [];
      goldWaves = [];
      goldFlash = null;
      sparkles = [];
      grandSweepX = -1;
      matteCacheDirty = true;
      goldCacheDirty = true;
      renderAllUI();
      showToast(`↺ 已铺好全新线稿《${art.title}》，重新开始吧！`);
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

    // Smooth camera focus animation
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

    if (slotRipples.length) {
      for (let i = slotRipples.length - 1; i >= 0; i--) {
        const rp = slotRipples[i];
        rp.r += Math.max(240, rp.maxR * 5.8) * dt;
        if (rp.r >= rp.maxR) slotRipples.splice(i, 1);
      }
      matteCacheDirty = true;
    }

    if (cellRipples.length) {
      for (let i = cellRipples.length - 1; i >= 0; i--) {
        const rp = cellRipples[i];
        rp.r += Math.max(240, rp.maxR * 4.5) * dt;
        if (rp.r >= rp.maxR) cellRipples.splice(i, 1);
      }
      matteCacheDirty = true;
    }

    let anyBloomFinished = false;
    const activeBlooms = [];
    st.zoneBloom.forEach((bl, zid) => {
      if (bl.progress < 1) {
        bl.progress = Math.min(1, bl.progress + dt * 1.45);
        if (bl.progress >= 1) {
          anyBloomFinished = true;
        } else {
          activeBlooms.push({ zid, bl });
        }
      }
    });
    if (anyBloomFinished) {
      goldCacheDirty = true;
    }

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

    if (matteCacheDirty) rebuildMatteComposite(st, imgs);

    // Prepare single blooming Gold layer BEFORE rebuilding steady Gold cache so `goldBlurMaskCanvas` stays synced
    if (activeBlooms.length) {
      for (let i = 0; i < activeBlooms.length; i++) {
        ensureGoldBloomLayer(st, imgs, activeBlooms[i].bl.zi);
      }
    }
    if (goldCacheDirty) rebuildGoldComposite(st, imgs, { includeBlooming: false });

    const vp = getCameraViewport();
    const wSx = W / vp.vw;
    const wSy = H / vp.vh;

    ctx.save();
    ctx.scale(wSx, wSy);
    ctx.translate(-vp.vx, -vp.vy);

    // 1. Base Ink Lineart across full 1600×900 canvas
    ctx.drawImage(imgs.ink, 0, 0, MW, MH);

    // 2. Manual Pure Matte Layer (75–80% per-slot shaded gouache + crisp transparent-BG lineart, ZERO gold!)
    if (hasAnyMatteContent) {
      ctx.drawImage(matteCompCanvas, 0, 0, MW, MH);
    }

    // 3. Seamless Feathered Gold Watercolor Layer (`blur(3.5px)` alpha mask, ZERO yellow cut-line!)
    if (hasAnySteadyGold) {
      ctx.drawImage(goldCompCanvas, 0, 0, MW, MH);
      renderInteriorGoldRadiance(ctx, st, time, false);
    }

    // 3b. Active 0.7s Expanding Radial Bloom for Newly Unlocked Gold Zone(s)
    if (activeBlooms.length) {
      for (let i = 0; i < activeBlooms.length; i++) {
        const { zid, bl } = activeBlooms[i];
        const z = st.art.zones[bl.zi];
        if (!z || st.zoneStates.get(zid) !== 'gold') continue;
        const bb = getZoneBboxNorm(st.art, z, bl.zi);
        const ease = 1 - Math.pow(1 - bl.progress, 3);
        const maxR = Math.hypot((bb.maxX - bb.minX) * MW, (bb.maxY - bb.minY) * MH) * 1.1;
        ctx.save();
        ctx.beginPath();
        ctx.arc(bl.cx, bl.cy, Math.max(14, ease * maxR), 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(goldBloomCanvas, 0, 0, MW, MH);
        ctx.restore();
      }
    }

    // 3c. Crisp 4-Point Twinkling Diamond Stars & Golden Crest Sparkles STRICTLY inside Gold Zones
    const worldStarScale = MW / 960;
    st.art.zones.forEach((z, zi) => {
      if (st.zoneStates.get(z.id) !== 'gold') return;
      const tier = st.zoneGoldTier.get(z.id) || 'normal';
      const isExtra = tier === 'hard' || tier === 'buff' || tier === 'egg';
      const glints = getZoneGlints(st.art, z, zi);
      const starCnt = isExtra ? glints.length : 4;
      for (let i = 0; i < starCnt; i++) {
        const gl = glints[i];
        const tw = Math.pow(Math.max(0, Math.sin(time * gl.speed + gl.phase)), 4);
        if (tw > 0.08) {
          const sr = gl.size * (isExtra ? 1.15 : 0.85) * (0.45 + tw * 0.85) * worldStarScale;
          drawFourPointStar(ctx, gl.nx * MW, gl.ny * MH, sr, time * 0.25 + i, '#ffe680', tw * (isExtra ? 0.96 : 0.78), isExtra ? 14 : 9);
        }
      }

      if (isExtra) {
        const cen = getZoneAnchorCentroid(st.art, z, zi);
        const cx = cen[0] * MW, cy = cen[1] * MH;
        const crestTw = 0.72 + 0.28 * Math.sin(time * 2.8 + zi);
        drawFourPointStar(ctx, cx, cy, (9.5 * worldStarScale) * crestTw, time * 0.18, '#fff4b0', 0.9, 15);
      }
    });

    // 4. Subtle Hover / Selected Zone Highlight (Outside Manual Studio Mode, Pixel-Exact!)
    const slotMap = getReadySlotMap(st.art.id);
    if (dockMode !== 'manual') {
      const targetId = (dockMode === 'quiz' && activeZoneId) ? activeZoneId : hoverZoneId;
      if (targetId) {
        const zi = getZoneIndex(st.art, targetId);
        const z = st.art.zones[zi];
        if (z) {
          const zst = st.zoneStates.get(z.id);
          if (slotMap) {
            updateZoneHoverMask(slotMap, st.art.id, zi, zst, dockMode === 'quiz');
            ctx.save();
            ctx.imageSmoothingEnabled = true;
            ctx.drawImage(zoneHoverCanvas, 0, 0, MW, MH);
            ctx.restore();
          } else {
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
    }

    // 5. V8 Pixel-Accurate Studio Focus Dimming & Exact Slot Silhouette Preview (ZERO gold!)
    if (dockMode === 'manual' && activeZoneId) {
      const zIdx = getZoneIndex(st.art, activeZoneId);
      const z = st.art.zones[zIdx];
      if (z) {
        if (slotMap) {
          updateFocusDimMask(slotMap, st.art.id, zIdx);
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(dimMaskCanvas, 0, 0, MW, MH);
          ctx.restore();
        } else {
          ctx.save();
          const dimPath = new Path2D();
          dimPath.rect(0, 0, MW, MH);
          dimPath.addPath(z.path2d);
          ctx.fillStyle = 'rgba(32, 28, 24, 0.26)';
          ctx.fill(dimPath, 'evenodd');
          ctx.strokeStyle = '#3b4a54';
          ctx.lineWidth = 4.2 / vp.scale;
          ctx.setLineDash([12 / vp.scale, 8 / vp.scale]);
          ctx.stroke(z.path2d);
          ctx.restore();
        }

        if (flashSlot && time > flashSlot.until) flashSlot = null;
        const activeFlash = (flashSlot && flashSlot.artId === st.art.id && flashSlot.zoneId === z.id) ? flashSlot : null;
        const showSlotIdx = hoverSlotIdx >= 0 ? hoverSlotIdx : (activeFlash ? activeFlash.slotIdx : -1);

        if (slotMap && showSlotIdx >= 0) {
          const slots = slotMap.zoneSlots[zIdx] || [];
          const sl = slots[showSlotIdx];
          if (sl && sl.slotKeys && sl.slotKeys.length) {
            const isFl = hoverSlotIdx < 0 && Boolean(activeFlash);
            const contourOnly = isFl && Boolean(activeFlash.contourOnly);
            const selMap = st.slotSelections.get(z.id);
            const picked = selMap.get(sl.id);
            const tintHex = isFl
              ? activeFlash.colorHex
              : (hoverSlotColorHex || (picked && picked.hex) || (sl.options[0] && sl.options[0].hex) || '#769e6d');
            const cacheKey = `${st.art.id}:sl:${zIdx}:${showSlotIdx}:${tintHex}:${isFl ? 1 : 0}:${contourOnly ? 1 : 0}`;
            if (updateSlotHoverMask(slotMap, cacheKey, sl.slotKeys, tintHex, { isFlash: isFl, contourOnly })) {
              ctx.save();
              ctx.imageSmoothingEnabled = true;
              ctx.globalAlpha = isFl
                ? Math.min(1, Math.max(0.22, (activeFlash.until - time) / (contourOnly ? 0.68 : 0.95)) * (0.76 + 0.24 * Math.sin(time * 13)))
                : (0.86 + 0.12 * Math.sin(time * 4.8));
              ctx.drawImage(hoverMaskCanvas, 0, 0, MW, MH);
              ctx.restore();
            }
          }
        }
      }
    }

    ctx.restore();

    // 6. 300% Animated Golden Sunburst God-Rays (Strictly on Right-Answered / Gold Blooms!)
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
    sunbursts = sunbursts.filter((sb) => sb.life > 0);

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
    goldWaves = goldWaves.filter((gw) => gw.life > 0);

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

    // 10. Ambient Shimmering Gold Dust STRICTLY on Gold Zones (ZERO on Matte Zones!)
    const goldZones = [];
    for (let zi = 0; zi < st.art.zones.length; zi++) {
      const z = st.art.zones[zi];
      if (st.zoneStates.get(z.id) === 'gold') goldZones.push({ z, zi });
    }
    if (goldZones.length > 0 && Math.random() < 0.14 * goldZones.length) {
      const pickZ = goldZones[Math.floor(Math.random() * goldZones.length)];
      const isExtra = st.zoneGoldTier.get(pickZ.z.id) !== 'normal';
      const glints = getZoneGlints(st.art, pickZ.z, pickZ.zi);
      const pick = glints[Math.floor(Math.random() * glints.length)];
      const wx = (pick.nx + (Math.random() - 0.5) * 0.04) * MW;
      const wy = (pick.ny + (Math.random() - 0.5) * 0.04) * MH;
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

    // 11. Render Sparkles, Gold Leaf & Celebratory Butterflies
    sparkles.forEach((sp) => {
      sp.life -= dt;
      if (sp.life <= 0) return;
      const dragPow = Math.pow(sp.drag ?? 0.98, dt * 60);
      sp.vx *= dragPow;
      sp.vy = sp.vy * dragPow + (sp.gravity || 0) * dt;
      if (sp.kind === 'butterfly') {
        sp.wobble = (sp.wobble || 0) + dt * 5.2;
        sp.x += (sp.vx + Math.sin(sp.wobble) * 26) * dt;
        sp.y += (sp.vy + Math.cos(sp.wobble * 0.8) * 14) * dt;
      } else {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
      }
      sp.rot += (sp.rotSpeed ?? 1.4) * dt;
      sp.flip = (sp.flip || 0) + (sp.flipSpeed || 3.2) * dt;
      const al = Math.sin(Math.max(0, Math.min(1, sp.life / sp.maxLife)) * Math.PI);

      if (sp.kind === 'butterfly') {
        drawGoldenButterfly(ctx, sp.x, sp.y, sp.r, sp.rot, sp.flip, sp.color, al * 0.96);
      } else if (sp.kind === 'star4') {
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
    sparkles = sparkles.filter((sp) => sp.life > 0);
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
    b.textContent = pinsHidden ? '👁️ 显印记' : '👁️ 印记';
    renderPins();
  };

  dlBtn.onclick = openCurrentMemorialCard;
  document.getElementById('sg-reset-btn').onclick = () => resetArtwork(currentArtId);

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => { if (!host.hidden) resize(); });
    ro.observe(stageWrap);
  }
  window.addEventListener('resize', () => { if (!host.hidden) resize(); });
  window.addEventListener('arcade-tab-change', (e) => {
    if (e.detail === 'secret-garden') {
      ensureArtImages(getCurArt());
      ensureSlotMap(getCurArt());
      resize();
      renderAllUI();
      lastTs = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  // Initial Boot
  loadSlotsMeta();
  ensureArtImages(getCurArt());
  ensureSlotMap(getCurArt());
  renderAllUI();
  resize();
  lastTs = performance.now();
  if (!host.hidden) rafId = requestAnimationFrame(loop);
})();
