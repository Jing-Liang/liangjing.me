/* ============================================================================
 * 《阿蓝的秘密花园》 V7 — Semantic Scenic Palette-Choice Studio
 * (景物调色搭配台 · 75–80% Storybook Gouache Modeling · Pure Matte ZERO Gold ·
 *  300% Golden Radiance + Signature Easter Eggs · Printed on Torn-Paper Card!)
 * - 4 Full 1600×900 Surprise Artworks (Blue Cat, Calgary, Kyoto, Panoramic)
 * - 8 Seamless Organic Landmark Zones per Artwork (100% Canvas Coverage)
 * - High-Precision 1000×562 Real-Object Maps Grouped into 3–4 Named Scenic Items
 *   per Zone (100.0% Pixel Coverage, ZERO Orphan Gaps!)
 * - Subtle Botanical Shading Lift ([0.82, 1.14] normalized around per-region +
 *   per-slot luminance) under Crisp 1600×900 Transparent-BG `*-lineart.png`
 *   -> 75–80% Studio Illustration Quality, Strictly MATTE with ZERO Gold Glow!
 * - Unified 72-Question Bank (window.LJQuizCore) + Signature Easter Eggs +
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
  const REGIONS_META_URL = '/arcade/art/sg-regions-meta.json';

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
   * Per-Zone Semantic Scenic Slot Recipes (32 Zones × 3–4 Named Scenic Items)
   * Every one of the 12 `classifyRegionGroup` buckets maps cleanly into 1 slot
   * => 100.0% pixel coverage with ZERO orphaned gaps across all 4 artworks!
   * -------------------------------------------------------------------------- */
  const ZONE_SLOT_RECIPES = {
    // 1. 8.7kg 蓝猫的植物书房
    'bluecat:window': [
      { id: 'frame',    label: '🪟 拱窗木框与暖墙', groups: ['warm_wood'], preset: 'wood_warm' },
      { id: 'light',    label: '☀️ 窗外晨光玻璃',   groups: ['gold_light', 'cream'], preset: 'warm_wall' },
      { id: 'sill',     label: '🪵 窗台梁木与花盆', groups: ['dark_wood', 'charcoal', 'cool_stone', 'terracotta', 'rose'], preset: 'wood_dark' },
      { id: 'plants',   label: '🌿 吊篮盆栽绿叶',   groups: ['foliage', 'teal', 'blue', 'violet'], preset: 'foliage' },
    ],
    'bluecat:skylight': [
      { id: 'sky',      label: '🌌 星空穹顶夜幕',   groups: ['blue', 'teal', 'violet'], preset: 'sky_night' },
      { id: 'beams',    label: '🪵 穹顶深木梁架',   groups: ['dark_wood', 'charcoal', 'cool_stone'], preset: 'wood_dark' },
      { id: 'blooms',   label: '🍁 垂花秋叶与灯影', groups: ['warm_wood', 'gold_light', 'cream', 'rose', 'terracotta'], preset: 'autumn_bloom' },
      { id: 'vines',    label: '🌿 穹顶攀爬绿藤',   groups: ['foliage'], preset: 'foliage' },
    ],
    'bluecat:postcards': [
      { id: 'wall',     label: '☀️ 暖光书房墙面',   groups: ['gold_light'], preset: 'warm_wall' },
      { id: 'cards',    label: '🖼️ 明信片画纸',     groups: ['cream', 'cool_stone', 'blue', 'violet'], preset: 'paper_card' },
      { id: 'frames',   label: '🪵 墙角与画框插画', groups: ['warm_wood', 'dark_wood', 'terracotta', 'rose', 'charcoal'], preset: 'wood_warm' },
      { id: 'ivy',      label: '🌿 墙面垂挂常春藤', groups: ['foliage', 'teal'], preset: 'foliage' },
    ],
    'bluecat:coffee_cam': [
      { id: 'plants',   label: '🌿 盆栽植物绿叶',   groups: ['foliage', 'teal'], preset: 'foliage' },
      { id: 'desk',     label: '🪵 木桌与复古精装书', groups: ['warm_wood', 'terracotta', 'rose'], preset: 'wood_warm' },
      { id: 'camera',   label: '📷 复古相机与手冲壶', groups: ['dark_wood', 'charcoal', 'cool_stone', 'blue', 'violet'], preset: 'vintage_gear' },
      { id: 'cup',      label: '☕ 咖啡杯与暖墙',   groups: ['gold_light', 'cream'], preset: 'warm_wall' },
    ],
    'bluecat:bluecat_hero': [
      { id: 'cat',      label: '🐱 8.7kg 蓝猫毛色', groups: ['cool_stone', 'charcoal', 'blue'], preset: 'cat_fur' },
      { id: 'wall',     label: '☀️ 暖光背景墙面',   groups: ['gold_light', 'cream'], preset: 'warm_wall' },
      { id: 'fern',     label: '🌿 身旁蕨叶与花枝', groups: ['warm_wood', 'dark_wood', 'foliage', 'teal'], preset: 'fern_branch' },
      { id: 'petals',   label: '🌺 山茶花瓣点缀',   groups: ['rose', 'terracotta', 'violet'], preset: 'flower' },
    ],
    'bluecat:desk_camellia': [
      { id: 'desk',     label: '🪵 雕花大木书桌',   groups: ['dark_wood', 'charcoal', 'cool_stone', 'blue'], preset: 'wood_dark' },
      { id: 'trim',     label: '🌺 桌边茶花与木纹', groups: ['warm_wood', 'gold_light', 'cream'], preset: 'wood_warm' },
      { id: 'vines',    label: '🌿 垂坠藤蔓绿叶',   groups: ['foliage', 'teal'], preset: 'foliage' },
      { id: 'pot',      label: '🏺 陶土花盆与抽屉', groups: ['terracotta', 'rose', 'violet'], preset: 'torii_red' },
    ],
    'bluecat:bookshelf_kirby': [
      { id: 'shelf',    label: '🪵 复古木书架主体', groups: ['dark_wood', 'charcoal', 'cool_stone'], preset: 'wood_dark' },
      { id: 'books',    label: '📚 精装书脊与黑胶', groups: ['warm_wood', 'terracotta', 'foliage', 'teal', 'blue'], preset: 'wood_warm' },
      { id: 'lights',   label: '💡 书架暖灯与壁光', groups: ['gold_light', 'cream'], preset: 'warm_wall' },
      { id: 'kirby',    label: '⭐ 星之卡比与粉饰', groups: ['rose', 'violet'], preset: 'kirby_pink' },
    ],
    'bluecat:guitar_lights': [
      { id: 'guitar',   label: '🎸 民谣木吉他琴身', groups: ['warm_wood', 'terracotta', 'rose'], preset: 'wood_warm' },
      { id: 'trunk',    label: '🪵 树干与墙角木框', groups: ['dark_wood', 'charcoal', 'cool_stone', 'blue', 'violet'], preset: 'wood_dark' },
      { id: 'vines',    label: '🌿 墙角蕨草与绿藤', groups: ['foliage', 'teal'], preset: 'foliage' },
      { id: 'bulbs',    label: '💡 玻璃暖光灯串',   groups: ['gold_light', 'cream'], preset: 'warm_wall' },
    ],

    // 2. 卡尔加里与班夫极光秘境
    'calgary:aurora': [
      { id: 'sky',      label: '🌌 繁星极光夜空',   groups: ['blue', 'charcoal', 'cool_stone'], preset: 'sky_night' },
      { id: 'ribbon',   label: '✨ 翠绿极光丝带',   groups: ['foliage', 'teal'], preset: 'aurora_green' },
      { id: 'violet',   label: '🪻 紫霞玫瑰光带',   groups: ['violet', 'rose', 'terracotta'], preset: 'violet_aurora' },
      { id: 'glow',     label: '⭐ 暖金星尘云光',   groups: ['gold_light', 'warm_wood', 'dark_wood', 'cream'], preset: 'warm_wall' },
    ],
    'calgary:rockies': [
      { id: 'rock',     label: '🏔️ 落基山脉岩壁',   groups: ['cool_stone', 'charcoal', 'warm_wood', 'dark_wood', 'gold_light'], preset: 'stone_snow' },
      { id: 'snow',     label: '❄️ 皑皑雪顶积雪',   groups: ['cream', 'rose', 'terracotta'], preset: 'snow_white' },
      { id: 'pines',    label: '🌲 山麓针叶松林',   groups: ['foliage', 'teal'], preset: 'foliage' },
      { id: 'mist',     label: '🌌 远山蓝雾阴影',   groups: ['blue', 'violet'], preset: 'sky_night' },
    ],
    'calgary:cabin': [
      { id: 'cabin',    label: '🏡 原木小屋主体',   groups: ['dark_wood', 'warm_wood', 'terracotta', 'rose'], preset: 'wood_warm' },
      { id: 'pines',    label: '🌲 苍翠冷杉松林',   groups: ['foliage', 'teal'], preset: 'foliage' },
      { id: 'roof',     label: '🪨 屋顶炊烟与山岩', groups: ['cool_stone', 'charcoal', 'blue', 'violet'], preset: 'stone_snow' },
      { id: 'window',   label: '💡 温暖木屋窗光',   groups: ['gold_light', 'cream'], preset: 'warm_wall' },
    ],
    'calgary:boardwalk': [
      { id: 'wood',     label: '🪵 曲折原木栈道',   groups: ['warm_wood', 'dark_wood', 'gold_light', 'cream', 'terracotta', 'rose'], preset: 'wood_warm' },
      { id: 'flowers',  label: '🪻 路畔野花与碎石', groups: ['cool_stone', 'blue', 'violet'], preset: 'meadow_stone' },
      { id: 'grass',    label: '🌿 栈道青草与灌木', groups: ['foliage', 'teal'], preset: 'foliage' },
      { id: 'shadow',   label: '🌑 栈道深木与暗石', groups: ['charcoal'], preset: 'charcoal_gear' },
    ],
    'calgary:lake': [
      { id: 'water',    label: '💎 冰川翡翠湖面',   groups: ['teal', 'blue', 'violet'], preset: 'water_teal' },
      { id: 'reflect',  label: '🏔️ 湖中雪山倒影',   groups: ['cool_stone', 'cream', 'gold_light'], preset: 'stone_snow' },
      { id: 'shore',    label: '🌲 湖岸远林深影',   groups: ['charcoal', 'foliage'], preset: 'pine_shadow' },
      { id: 'reeds',    label: '🪷 岸边野花与木纹', groups: ['warm_wood', 'dark_wood', 'terracotta', 'rose'], preset: 'wood_warm' },
    ],
    'calgary:canoe': [
      { id: 'boat',     label: '🛶 湖心木舟与码头', groups: ['warm_wood', 'dark_wood', 'terracotta', 'rose'], preset: 'wood_warm' },
      { id: 'water',    label: '💎 码头碧蓝湖水',   groups: ['teal', 'blue', 'violet'], preset: 'water_teal' },
      { id: 'moss',     label: '🌿 岸边青草与苔藓', groups: ['foliage'], preset: 'foliage' },
      { id: 'stones',   label: '🪨 鹅卵石岸与波光', groups: ['cool_stone', 'charcoal', 'gold_light', 'cream'], preset: 'stone_snow' },
    ],
    'calgary:skyline': [
      { id: 'forest',   label: '🌲 湖岸松林剪影',   groups: ['charcoal', 'foliage', 'teal'], preset: 'pine_shadow' },
      { id: 'towers',   label: '🏙️ 远景摩天楼群',   groups: ['cool_stone', 'blue', 'violet', 'cream'], preset: 'stone_snow' },
      { id: 'tower',    label: '🗼 卡尔加里塔霞光', groups: ['rose', 'terracotta'], preset: 'torii_red' },
      { id: 'citylit',  label: '🌆 城市暖金灯火',   groups: ['warm_wood', 'dark_wood', 'gold_light'], preset: 'warm_wall' },
    ],
    'calgary:stage': [
      { id: 'stage',    label: '🎸 木亭舞台与吉他', groups: ['warm_wood', 'dark_wood', 'terracotta'], preset: 'wood_warm' },
      { id: 'bulbs',    label: '💡 舞台暖光灯笼串', groups: ['gold_light', 'cream'], preset: 'warm_wall' },
      { id: 'vines',    label: '🌿 绕亭藤蔓与青松', groups: ['foliage', 'teal', 'cool_stone', 'charcoal', 'blue'], preset: 'foliage' },
      { id: 'roses',    label: '🌺 亭角玫瑰与鲜花', groups: ['rose', 'violet'], preset: 'flower' },
    ],

    // 3. 京都与福冈夏夜鸟居花火
    'kyoto:fireworks': [
      { id: 'sky',      label: '🌌 夏夜苍穹星雾',   groups: ['cool_stone', 'charcoal', 'violet', 'cream'], preset: 'sky_night' },
      { id: 'indigo',   label: '🌃 靛蓝深空夜幕',   groups: ['blue', 'teal', 'foliage'], preset: 'deep_night' },
      { id: 'goldfw',   label: '🎆 金菊花火光辉',   groups: ['gold_light', 'warm_wood', 'dark_wood'], preset: 'firework_gold' },
      { id: 'rosefw',   label: '🌸 绯红烟火星芒',   groups: ['rose', 'terracotta'], preset: 'flower' },
    ],
    'kyoto:lanterns': [
      { id: 'wisteria', label: '🪻 紫藤花瀑与暮檐', groups: ['cool_stone', 'violet', 'rose', 'terracotta', 'cream', 'charcoal'], preset: 'violet_aurora' },
      { id: 'sky',      label: '🌌 夜空与深叶背景', groups: ['blue'], preset: 'sky_night' },
      { id: 'lantern',  label: '🏮 暖光纸灯笼',     groups: ['gold_light', 'warm_wood', 'dark_wood'], preset: 'warm_wall' },
      { id: 'bamboo',   label: '🌿 竹叶与翠绿枝桠', groups: ['teal', 'foliage'], preset: 'foliage' },
    ],
    'kyoto:pagoda': [
      { id: 'houses',   label: '🏯 町屋木墙与五重塔', groups: ['warm_wood', 'dark_wood', 'terracotta'], preset: 'wood_warm' },
      { id: 'tiles',    label: '🪨 瓦顶石阶与暮雾', groups: ['cool_stone', 'charcoal', 'blue', 'violet', 'cream'], preset: 'stone_snow' },
      { id: 'lantern',  label: '🏮 檐下暖黄灯笼',   groups: ['gold_light'], preset: 'warm_wall' },
      { id: 'sakura',   label: '🌸 樱花与古松绿植', groups: ['rose', 'foliage', 'teal'], preset: 'flower' },
    ],
    'kyoto:koipond': [
      { id: 'bridge',   label: '🌉 拱形石桥与岸石', groups: ['cool_stone', 'charcoal', 'cream', 'blue', 'violet'], preset: 'stone_snow' },
      { id: 'lotus',    label: '🌿 荷叶苔藓与绿岸', groups: ['foliage'], preset: 'foliage' },
      { id: 'pond',     label: '🌊 碧绿锦鲤池水',   groups: ['teal'], preset: 'water_teal' },
      { id: 'koi',      label: '🎏 锦鲤红花与荷瓣', groups: ['warm_wood', 'dark_wood', 'gold_light', 'rose', 'terracotta'], preset: 'torii_red' },
    ],
    'kyoto:torii': [
      { id: 'torii',    label: '⛩️ 海上朱红鸟居',   groups: ['terracotta', 'rose', 'warm_wood', 'dark_wood'], preset: 'torii_red' },
      { id: 'sea',      label: '🌊 碧蓝海面与波纹', groups: ['teal', 'cream', 'gold_light'], preset: 'water_teal' },
      { id: 'horizon',  label: '🌌 海天暮色晚霞',   groups: ['blue', 'violet'], preset: 'sky_night' },
      { id: 'pine',     label: '🌲 礁岸海松与远礁', groups: ['cool_stone', 'foliage', 'charcoal'], preset: 'foliage' },
    ],
    'kyoto:waves': [
      { id: 'wave',     label: '🌊 浮世绘青蓝海浪', groups: ['teal', 'blue', 'violet'], preset: 'water_teal' },
      { id: 'foam',     label: '☁️ 翻涌雪白浪沫',   groups: ['cream', 'gold_light', 'cool_stone', 'charcoal'], preset: 'wave_foam' },
      { id: 'sand',     label: '🏖️ 细砂海岸与莲花', groups: ['warm_wood', 'dark_wood', 'rose', 'terracotta'], preset: 'wood_warm' },
      { id: 'pine',     label: '🌲 岸畔海松绿植',   groups: ['foliage'], preset: 'foliage' },
    ],
    'kyoto:eaves': [
      { id: 'roof',     label: '🏯 青灰瓦顶与檐影', groups: ['cool_stone', 'charcoal', 'blue', 'teal'], preset: 'stone_snow' },
      { id: 'timber',   label: '🪵 茶室木梁与窗棂', groups: ['dark_wood', 'warm_wood'], preset: 'wood_dark' },
      { id: 'wisteria', label: '🪻 垂挂紫藤与红枫', groups: ['violet', 'terracotta', 'rose', 'foliage'], preset: 'violet_aurora' },
      { id: 'shoji',    label: '🎐 和纸拉门与暖灯', groups: ['gold_light', 'cream'], preset: 'warm_wall' },
    ],
    'kyoto:teahouse': [
      { id: 'deck',     label: '🍵 茶席木栏与榻榻米', groups: ['warm_wood', 'dark_wood'], preset: 'wood_warm' },
      { id: 'hydra',    label: '💠 蓝紫绣球紫阳花', groups: ['blue', 'teal', 'violet'], preset: 'hydrangea' },
      { id: 'leaves',   label: '🌿 花丛翠绿叶片',   groups: ['foliage', 'cool_stone', 'charcoal'], preset: 'foliage' },
      { id: 'fan',      label: '🪭 折扇障子纸暖光', groups: ['gold_light', 'cream', 'rose', 'terracotta'], preset: 'warm_wall' },
    ],

    // 4. 巴黎×冰岛世界秘境画卷
    'panoramic:alpine': [
      { id: 'snow',     label: '❄️ 冰岛雪峰与白雾', groups: ['cream', 'gold_light'], preset: 'snow_white' },
      { id: 'rock',     label: '🏔️ 冰川灰岩与山体', groups: ['cool_stone', 'charcoal', 'warm_wood', 'dark_wood', 'rose', 'terracotta'], preset: 'stone_snow' },
      { id: 'pines',    label: '🌲 极光与冷杉针叶', groups: ['foliage'], preset: 'foliage' },
      { id: 'falls',    label: '🌊 冰河瀑布与极光蓝', groups: ['blue', 'teal', 'violet'], preset: 'water_teal' },
    ],
    'panoramic:paris': [
      { id: 'sky',      label: '☀️ 巴黎晨曦暖空',   groups: ['gold_light'], preset: 'warm_wall' },
      { id: 'sunset',   label: '🌸 粉橘霞云浪漫天', groups: ['rose', 'terracotta', 'violet'], preset: 'paris_rose' },
      { id: 'clouds',   label: '✈️ 蓬松白云与纸飞机', groups: ['cream', 'cool_stone', 'blue', 'teal'], preset: 'paper_card' },
      { id: 'tower',    label: '🗼 埃菲尔铁塔古铜', groups: ['warm_wood', 'dark_wood', 'charcoal', 'foliage'], preset: 'wood_warm' },
    ],
    'panoramic:kyoto_arch': [
      { id: 'paper',    label: '☀️ 和风暖纸背景',   groups: ['gold_light', 'cream'], preset: 'warm_wall' },
      { id: 'maple',    label: '🍁 金秋红枫树冠',   groups: ['warm_wood', 'dark_wood', 'foliage', 'teal'], preset: 'maple_amber' },
      { id: 'torii',    label: '⛩️ 朱红鸟居与石灯', groups: ['terracotta', 'rose', 'violet'], preset: 'torii_red' },
      { id: 'path',     label: '🪨 石阶参道与阴影', groups: ['cool_stone', 'charcoal', 'blue'], preset: 'stone_snow' },
    ],
    'panoramic:cat_pillow': [
      { id: 'cat',      label: '🐱 8.7kg 蓝猫毛色', groups: ['cool_stone', 'charcoal', 'blue'], preset: 'cat_fur' },
      { id: 'pillow',   label: '🛏️ 刺绣花枕与书卷', groups: ['gold_light', 'cream'], preset: 'warm_wall' },
      { id: 'vines',    label: '🌿 绕枕花枝与叶蔓', groups: ['warm_wood', 'dark_wood', 'foliage', 'teal'], preset: 'fern_branch' },
      { id: 'petals',   label: '🌺 锦簇小红花瓣',   groups: ['rose', 'terracotta', 'violet'], preset: 'flower' },
    ],
    'panoramic:drone': [
      { id: 'bg',       label: '☀️ 暖光花卷底纸',   groups: ['gold_light'], preset: 'warm_wall' },
      { id: 'river',    label: '🌿 小河岸草与树影', groups: ['foliage', 'teal', 'blue'], preset: 'foliage' },
      { id: 'mill',     label: '🏡 木质风车与树干', groups: ['warm_wood', 'dark_wood', 'terracotta', 'rose'], preset: 'wood_warm' },
      { id: 'drone',    label: '🛸 无人机与樱花云', groups: ['cream', 'cool_stone', 'charcoal', 'violet'], preset: 'drone_cloud' },
    ],
    'panoramic:cards': [
      { id: 'bg',       label: '🃏 扑克牌花纹底纸', groups: ['gold_light', 'foliage', 'teal'], preset: 'warm_wall' },
      { id: 'mahjong',  label: '🀄 红中麻将玉白面', groups: ['cream', 'cool_stone', 'blue', 'violet'], preset: 'mahjong_ivory' },
      { id: 'frames',   label: '🌺 花环装饰与牌框', groups: ['warm_wood', 'dark_wood', 'terracotta', 'rose', 'charcoal'], preset: 'wood_warm' },
    ],
    'panoramic:music_cam': [
      { id: 'bg',       label: '☀️ 绘本暖纸与花瓣', groups: ['gold_light', 'cream', 'rose', 'terracotta'], preset: 'warm_wall' },
      { id: 'phones',   label: '🎧 复古皮质耳机',   groups: ['warm_wood', 'dark_wood', 'foliage', 'teal'], preset: 'wood_warm' },
      { id: 'camera',   label: '📷 胶片相机机身',   groups: ['cool_stone', 'charcoal', 'blue', 'violet'], preset: 'charcoal_gear' },
    ],
    'panoramic:lighthouse': [
      { id: 'sky',      label: '☁️ 晴朗海空与白塔', groups: ['cream', 'blue', 'violet'], preset: 'sea_sky' },
      { id: 'sand',     label: '🏖️ 金色沙滩与暖光', groups: ['gold_light', 'warm_wood', 'dark_wood', 'rose', 'terracotta'], preset: 'beach_sand' },
      { id: 'sea',      label: '🌊 湛蓝海岸与纸船', groups: ['teal', 'foliage'], preset: 'water_teal' },
      { id: 'cliff',    label: '🪨 海岸礁石与灯顶', groups: ['cool_stone', 'charcoal'], preset: 'stone_snow' },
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
   * Color Math, Material Classification & Fast 42-Level Shaded Gouache LUT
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
   * Computational Geometry: Shared Organic Edges + Fallback Voronoi Cells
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

      // Fallback Voronoi cells (ONLY used if 1000×562 region map PNG fails to fetch)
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
   * Gallery Persistent Summary & Artwork Image + Shading Map Cache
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
  let regionsMeta = null;
  let regionsMetaFailed = false;
  let regionsMetaPromise = null;
  const regionMapCache = new Map();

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
      if (entry.colorReady) ensureShadingMap(art);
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
   * V7 Semantic Scenic Slot Builder (3–4 Named Scenic Items per Zone, 100% Coverage)
   * -------------------------------------------------------------------------- */
  function buildZoneScenicSlots(art, zi, zRegions) {
    const z = art.zones[zi];
    const key = `${art.id}:${z.id}`;
    const recipe = ZONE_SLOT_RECIPES[key];

    if (recipe && recipe.length) {
      const g2s = new Map();
      recipe.forEach((s, si) => s.groups.forEach((g) => g2s.set(g, si)));
      const buckets = recipe.map((s) => ({
        id: s.id,
        label: s.label,
        preset: s.preset,
        options: SCENIC_PALETTES[s.preset] || SCENIC_PALETTES.wood_warm,
        regions: [],
        rids: [],
        area: 0,
      }));
      for (let i = 0; i < zRegions.length; i++) {
        const reg = zRegions[i];
        const si = g2s.has(reg.groupKey) ? g2s.get(reg.groupKey) : 0;
        buckets[si].regions.push(reg);
        buckets[si].rids.push(reg.id);
        buckets[si].area += reg.area;
      }
      const nonEmpty = buckets.filter((b) => b.regions.length > 0);
      if (nonEmpty.length >= 3 && nonEmpty.length <= 4) {
        return nonEmpty;
      }
      // Edge-case safeguard if data ever shifts: ensure 3–4 slots covering 100%
      if (nonEmpty.length > 4) {
        nonEmpty.sort((a, b) => b.area - a.area);
        const kept = nonEmpty.slice(0, 4);
        for (let k = 4; k < nonEmpty.length; k++) {
          kept[3].regions.push(...nonEmpty[k].regions);
          kept[3].rids.push(...nonEmpty[k].rids);
          kept[3].area += nonEmpty[k].area;
        }
        return kept;
      }
      if (nonEmpty.length > 0) return nonEmpty;
    }

    // Generic fallback grouping into 3–4 clusters if recipe ever missing
    const byGroup = new Map();
    for (let i = 0; i < zRegions.length; i++) {
      const reg = zRegions[i];
      if (!byGroup.has(reg.groupKey)) byGroup.set(reg.groupKey, []);
      byGroup.get(reg.groupKey).push(reg);
    }
    const sorted = Array.from(byGroup.entries()).sort(
      (a, b) => b[1].reduce((s, r) => s + r.area, 0) - a[1].reduce((s, r) => s + r.area, 0)
    );
    const presetsByGroup = {
      foliage: ['🌿 植物绿叶', 'foliage'],
      teal: ['🌊 碧水波纹', 'water_teal'],
      blue: ['🌌 晴空夜幕', 'sky_night'],
      violet: ['🪻 紫藤暮色', 'violet_aurora'],
      rose: ['🌺 花瓣粉红', 'flower'],
      terracotta: ['🧱 陶土砖红', 'torii_red'],
      gold_light: ['☀️ 暖光墙面', 'warm_wall'],
      warm_wood: ['🪵 暖木器物', 'wood_warm'],
      dark_wood: ['🪵 深木结构', 'wood_dark'],
      cream: ['☁️ 亮纸云白', 'snow_white'],
      cool_stone: ['🪨 青灰石纹', 'stone_snow'],
      charcoal: ['📷 暗影轮廓', 'charcoal_gear'],
    };
    const slots = sorted.slice(0, 4).map(([gk, regs]) => {
      const [lbl, pr] = presetsByGroup[gk] || ['🎨 主景配色', 'wood_warm'];
      return {
        id: gk,
        label: lbl,
        preset: pr,
        options: SCENIC_PALETTES[pr] || SCENIC_PALETTES.wood_warm,
        regions: regs.slice(),
        rids: regs.map((r) => r.id),
        area: regs.reduce((s, r) => s + r.area, 0),
      };
    });
    for (let k = 4; k < sorted.length; k++) {
      const extraRegs = sorted[k][1];
      const tgt = slots[slots.length - 1];
      tgt.regions.push(...extraRegs);
      tgt.rids.push(...extraRegs.map((r) => r.id));
      tgt.area += extraRegs.reduce((s, r) => s + r.area, 0);
    }
    return slots;
  }

  function getFallbackVoronoiSlots(art, zone) {
    const key = `${art.id}:${zone.id}`;
    const recipe = (ZONE_SLOT_RECIPES[key] || []).slice(0, 3);
    const k = Math.max(3, recipe.length);
    const slots = [];
    for (let i = 0; i < k; i++) {
      const rec = recipe[i] || { id: `part_${i}`, label: `🎨 景物色块 ${i + 1}`, preset: 'wood_warm' };
      slots.push({
        id: rec.id,
        label: rec.label,
        preset: rec.preset,
        options: SCENIC_PALETTES[rec.preset] || SCENIC_PALETTES.wood_warm,
        cellIndices: [],
        rids: [],
        regions: [],
        isFallback: true,
      });
    }
    zone.cells.forEach((_, ci) => {
      slots[ci % slots.length].cellIndices.push(ci);
    });
    return slots;
  }

  function getZoneScenicSlots(art, zone) {
    const regMap = getReadyRegionMap(art.id);
    const zIdx = getZoneIndex(art, zone.id);
    if (regMap && zIdx >= 0 && regMap.zoneSlots && regMap.zoneSlots[zIdx]) {
      return regMap.zoneSlots[zIdx];
    }
    return getFallbackVoronoiSlots(art, zone);
  }

  /* --------------------------------------------------------------------------
   * Pre-Compute Subtle Botanical Shading Map (Normalized Per-Region + Per-Slot)
   * Strictly clamped to [0.82, 1.14] around 1.0 => 75–80% Storybook Depth!
   * -------------------------------------------------------------------------- */
  function ensureShadingMap(art) {
    const imgs = imageCache.get(art.id);
    const regMap = regionMapCache.get(art.id);
    if (!imgs || !imgs.colorReady || !regMap || !regMap.ready || regMap.shadeLut) return;

    try {
      const rw = regMap.w;
      const rh = regMap.h;
      const total = rw * rh;

      const shCanvas = document.createElement('canvas');
      shCanvas.width = rw;
      shCanvas.height = rh;
      const shCtx = shCanvas.getContext('2d', { willReadFrequently: true });
      shCtx.drawImage(imgs.color, 0, 0, rw, rh);
      const imgData = shCtx.getImageData(0, 0, rw, rh);
      const data = imgData.data;

      const lum = new Float32Array(total);
      const regLumSum = new Float64Array(regMap.maxId + 1);
      const regLumCnt = new Int32Array(regMap.maxId + 1);
      const regIds = regMap.regIds;

      for (let p = 0, i = 0; p < total; p++, i += 4) {
        const yv = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        lum[p] = yv;
        const rid = regIds[p];
        if (rid > 0 && rid <= regMap.maxId) {
          regLumSum[rid] += yv;
          regLumCnt[rid]++;
        }
      }

      const regMean = new Float32Array(regMap.maxId + 1);
      for (let rid = 1; rid <= regMap.maxId; rid++) {
        regMean[rid] = regLumCnt[rid] > 0 ? (regLumSum[rid] / regLumCnt[rid]) : 160;
      }

      // Compute area-weighted slot mean luminance so sibling objects (e.g. cat ear vs paws,
      // sunlit leaf vs back leaf) naturally preserve soft depth while sharing ONE chosen hue!
      const slotMeanByRid = new Float32Array(regMap.maxId + 1);
      for (let zi = 0; zi < regMap.zoneSlots.length; zi++) {
        const slots = regMap.zoneSlots[zi];
        for (let si = 0; si < slots.length; si++) {
          const sl = slots[si];
          let sSum = 0, sCnt = 0;
          for (let k = 0; k < sl.rids.length; k++) {
            const rid = sl.rids[k];
            sSum += regLumSum[rid];
            sCnt += regLumCnt[rid];
          }
          const sMean = sCnt > 0 ? (sSum / sCnt) : 160;
          for (let k = 0; k < sl.rids.length; k++) {
            slotMeanByRid[sl.rids[k]] = sMean;
          }
        }
      }

      const shadeLut = new Uint8Array(total);
      for (let p = 0, i = 0; p < total; p++, i += 4) {
        const rid = regIds[p];
        const rM = (rid > 0 && rid <= regMap.maxId) ? regMean[rid] : 160;
        const sM = (rid > 0 && rid <= regMap.maxId && slotMeanByRid[rid] > 0) ? slotMeanByRid[rid] : rM;
        const refMean = rM * 0.58 + sM * 0.42;
        const delta = (lum[p] - refMean) / 140;
        const cDelta = Math.max(-0.42, Math.min(0.35, delta));
        const rawFactor = cDelta >= 0 ? (1.0 + cDelta * 0.40) : (1.0 + cDelta * 0.43);
        const factor = Math.max(0.82, Math.min(1.14, rawFactor));
        shadeLut[p] = Math.round(factor * 128);

        // Keep lightweight monochrome neutral shading canvas ready for inspection / fallback
        const gVal = Math.max(0, Math.min(255, Math.round(factor * 224)));
        data[i] = gVal;
        data[i + 1] = gVal;
        data[i + 2] = gVal;
        data[i + 3] = 255;
      }

      shCtx.putImageData(imgData, 0, 0);
      regMap.shadeLut = shadeLut;
      regMap.shadingCanvas = shCanvas;

      if (currentArtId === art.id) {
        matteCacheDirty = true;
      }
    } catch {
      // Graceful fallback to crisp flat gouache if pixel reading is ever unavailable
      regMap.shadeLut = null;
      regMap.shadingCanvas = null;
    }
  }

  /* --------------------------------------------------------------------------
   * High-Precision 1000×562 Region Map Loader & O(1) Pixel Indexer
   * -------------------------------------------------------------------------- */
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
        const curArt = ARTWORKS.find((a) => a.id === currentArtId);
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

      const offsets = new Int32Array(maxId + 2);
      for (let id = 1; id <= maxId; id++) {
        offsets[id + 1] = offsets[id] + counts[id];
      }
      const pixelList = new Int32Array(offsets[maxId + 1]);
      const writeCur = offsets.slice();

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

      const regionsById = new Array(maxId + 1);
      const zones = art.zones.map(() => []);
      const zoneSlots = art.zones.map(() => []);
      const ridToSlotIdx = new Int8Array(maxId + 1).fill(-1);
      const metaZones = Array.isArray(meta.zones) ? meta.zones : [];

      for (let zi = 0; zi < art.zones.length; zi++) {
        const list = Array.isArray(metaZones[zi]) ? metaZones[zi] : [];
        for (let k = 0; k < list.length; k++) {
          const item = list[k];
          const rid = item.id;
          if (!rid || rid > maxId || !counts[rid]) continue;
          const area = counts[rid];
          const dotX = Math.max(0.01, Math.min(0.99, (sumX[rid] / area + 0.5) / rw));
          const dotY = Math.max(0.01, Math.min(0.99, (sumY[rid] / area + 0.5) / rh));
          const hintHex = item.hint || '#7c96ad';
          const regObj = {
            id: rid,
            zoneIdx: zi,
            area,
            hint: hintHex,
            groupKey: classifyRegionGroup(hintHex),
            bbox: [minX[rid], minY[rid], maxX[rid], maxY[rid]],
            dotX,
            dotY,
          };
          regionsById[rid] = regObj;
          zones[zi].push(regObj);
        }
        zones[zi].sort((a, b) => b.area - a.area);
        const slots = buildZoneScenicSlots(art, zi, zones[zi]);
        zoneSlots[zi] = slots;
        slots.forEach((sl, si) => {
          for (let k = 0; k < sl.rids.length; k++) {
            ridToSlotIdx[sl.rids[k]] = si;
          }
        });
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
      entry.zoneSlots = zoneSlots;
      entry.ridToSlotIdx = ridToSlotIdx;
      entry.shadeLut = null;
      entry.shadingCanvas = null;
      entry.ready = true;
      entry.loading = false;
      entry.failed = false;

      // Immediately pre-compute botanical shading map if color.webp is ready
      ensureShadingMap(art);

      // Re-sync any already-selected scenic slots to real region IDs
      const st = artStates.get(art.id);
      if (st) syncSlotSelectionsToRegions(st, entry);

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
    return art.zones.findIndex((z) => z.id === zoneId);
  }

  function syncSlotSelectionsToRegions(st, regMap) {
    st.art.zones.forEach((z, zi) => {
      const selMap = st.slotSelections.get(z.id);
      if (!selMap || !selMap.size) return;
      const slots = regMap.zoneSlots[zi] || [];
      slots.forEach((sl) => {
        const picked = selMap.get(sl.id);
        if (!picked) return;
        for (let k = 0; k < sl.rids.length; k++) {
          st.regionColors.set(sl.rids[k], picked.hex);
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
      // V7 Semantic Scenic Palette selections: zoneId -> Map<slotId, swatch>
      slotSelections: new Map(art.zones.map((z) => [z.id, new Map()])),
      // Real-object region colors (regionId -> hex) & fallback Voronoi colors
      regionColors: new Map(),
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
  let flashSlot = null; // { artId, zoneId, slotIdx, colorHex, until }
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

  function computeZoneFocusTransform(z, forceDetail = false) {
    const padFrac = 0.065;
    const x0 = Math.max(0, z.bbox.minX - (z.bbox.minX > 0.01 ? padFrac : 0));
    const x1 = Math.min(1, z.bbox.maxX + (z.bbox.maxX < 0.99 ? padFrac : 0));
    const y0 = Math.max(0, z.bbox.minY - (z.bbox.minY > 0.01 ? padFrac : 0));
    const y1 = Math.min(1, z.bbox.maxY + (z.bbox.maxY < 0.99 ? padFrac : 0));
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
      return { scale: 1.28, cx: Math.max(MW * 0.39, Math.min(MW * 0.61, z.anchor[0] * MW)), cy: Math.max(MH * 0.39, Math.min(MH * 0.61, z.anchor[1] * MH)) };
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

  function focusCameraOnZone(z, forceDetail = false) {
    const tf = computeZoneFocusTransform(z, forceDetail);
    manualZoomed = tf.scale > 1.02;
    cam.tScale = tf.scale;
    cam.tCx = tf.cx;
    cam.tCy = tf.cy;
  }

  // Live animation pools
  let regionRipples = [];
  let cellRipples = [];
  let sunbursts = [];
  let goldWaves = [];
  let goldFlash = null;
  let grandSweepX = -1;
  let sparkles = [];

  /* --------------------------------------------------------------------------
   * Build Clean, Lean DOM Structure (~35% Less Permanent UI Text!)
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
            <button type="button" id="sg-dl-btn" class="sg-btn" title="下载 1600×900 原画">📸 原画</button>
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

  // Offscreen high-res (1600×900) V7 Pure Matte Storybook Compositor
  const matteCompCanvas = document.createElement('canvas');
  matteCompCanvas.width = MW; matteCompCanvas.height = MH;
  const mcCtx = matteCompCanvas.getContext('2d');

  // Dynamic offscreen region pigment buffer & slot silhouette hover preview (1000×562)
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
    const fillC32 = hexToPacked32(colorHex, isFlash ? 116 : 78);
    const innerRimC32 = packRgba(255, 253, 245, 245);
    const outerRimC32 = packRgba(34, 48, 60, 232);
    const ridSet = rids.length > 1 ? new Set(rids) : null;

    for (let idx = 0; idx < rids.length; idx++) {
      const rid = rids[idx];
      if (!rid || rid > regMap.maxId) continue;
      const pStart = regMap.offsets[rid], pEnd = regMap.offsets[rid + 1];
      for (let k = pStart; k < pEnd; k++) {
        hmBuf32[pList[k]] = fillC32;
      }
    }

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
   * V7 75–80% Storybook Matte Compositor (CLEAN MATTE, ZERO MUD, ZERO GOLD!)
   * 1. Pure #fdfaf3 paper fill inside active/done matte zone clip
   * 2. Player's chosen gouache colors modulated pixel-by-pixel with normalized
   *    [0.82, 1.14] botanical shading lift (fur depth, leaf folds, wood bevels!)
   * 3. Crisp 1600×900 transparent-BG `*-lineart.png` via normal `source-over`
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
    if (regMap && !regMap.shadeLut && imgs.colorReady) {
      ensureShadingMap(st.art);
    }
    const shadeLut = regMap && regMap.shadeLut ? regMap.shadeLut : null;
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
            const cx = rp.cx, cy = rp.cy, r2 = rp.r * rp.r;
            if (shadeLut) {
              const newTbl = getShadedColorTable(rp.color);
              const prevTbl = rp.prevColor ? getShadedColorTable(rp.prevColor) : null;
              for (let k = start; k < end; k++) {
                const p = pList[k];
                const dx = (p % rw) - cx;
                const dy = ((p / rw) | 0) - cy;
                const q = shadeLut[p];
                rpBuf32[p] = (dx * dx + dy * dy <= r2) ? newTbl[q] : (prevTbl ? prevTbl[q] : 0);
              }
            } else {
              const newC32 = hexToPacked32(rp.color, 255);
              const prevC32 = rp.prevColor ? hexToPacked32(rp.prevColor, 255) : 0;
              for (let k = start; k < end; k++) {
                const p = pList[k];
                const dx = (p % rw) - cx;
                const dy = ((p / rw) | 0) - cy;
                rpBuf32[p] = (dx * dx + dy * dy <= r2) ? newC32 : prevC32;
              }
            }
          } else if (shadeLut) {
            const tbl = getShadedColorTable(hex);
            for (let k = start; k < end; k++) {
              const p = pList[k];
              rpBuf32[p] = tbl[shadeLut[p]];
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

    // Step 1: Clean bright warm coloring-book paper
    mcCtx.globalCompositeOperation = 'source-over';
    mcCtx.fillStyle = PAPER_BG;
    mcCtx.fillRect(0, 0, MW, MH);

    // Step 2: 100% Opaque Solid Gouache + Subtle Botanical Shading Lift ([0.82, 1.14])
    if (regMap) {
      if (anyRegPixels) {
        rpCtx.putImageData(rpImageData, 0, 0);
        mcCtx.save();
        mcCtx.imageSmoothingEnabled = true;
        mcCtx.imageSmoothingQuality = 'high';
        mcCtx.drawImage(regionPaintCanvas, 0, 0, MW, MH);
        mcCtx.restore();
      }
    } else {
      for (let m = 0; m < manualZones.length; m++) {
        drawZoneMattePigmentFallback(mcCtx, st, manualZones[m].z);
      }
    }

    // Step 3: Pure Transparent-BG 1600×900 Ink Lineart on Top (`source-over`, ZERO gold glow!)
    if (imgs.lineartReady) {
      mcCtx.globalCompositeOperation = 'source-over';
      mcCtx.drawImage(imgs.lineart, 0, 0, MW, MH);
    } else if (imgs.inkReady) {
      mcCtx.globalCompositeOperation = 'multiply';
      mcCtx.drawImage(imgs.ink, 0, 0, MW, MH);
      mcCtx.globalCompositeOperation = 'source-over';
    }

    mcCtx.restore();
    hasAnyMatteContent = true;
    matteCacheDirty = false;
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

    // Left & right glowing gilded wings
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

  function triggerGoldenBloomFX(zone, isExtraRadiant = false, isFullSweep = false, withButterflies = false) {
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

    // Celebratory Golden Butterfly Flourish for Signature Easter Eggs & Grand Completion!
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
   * Pure 1600×900 Composite Artwork Export (Golden + Shaded Matte Combined!)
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

    // 1. Matte zones (Clean #fdfaf3 paper + 75–80% shaded solid gouache + crisp transparent lineart — ZERO gold!)
    rebuildMatteComposite(st, imgs, { instant: true });
    if (hasAnyMatteContent) {
      g.drawImage(matteCompCanvas, 0, 0, MW, MH);
    }
    matteCacheDirty = true;

    // 2. Gold zones (original luminous studio watercolor + golden rim-glow + star glints!)
    if (imgs.colorReady) {
      st.art.zones.forEach((z) => {
        if (st.zoneStates.get(z.id) !== 'gold') return;
        const tier = st.zoneGoldTier.get(z.id) || 'normal';
        const isExtra = tier === 'hard' || tier === 'buff' || tier === 'egg';

        g.save();
        g.clip(z.path2d);
        g.drawImage(imgs.color, 0, 0, MW, MH);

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

        const starCnt = isExtra ? z.glints.length : 4;
        for (let i = 0; i < starCnt; i++) {
          const gl = z.glints[i];
          drawFourPointStar(g, gl.nx * MW, gl.ny * MH, gl.size * (isExtra ? 1.85 : 1.4), gl.phase * 0.2, '#ffe47a', isExtra ? 0.94 : 0.78, isExtra ? 14 : 9);
        }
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
    showToast(`📸 已导出 1600×900 原画《${st.art.title}》PNG！`);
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
        triggerGoldenBloomFX({ centroid: [0.5, 0.5] }, true, true, true);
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
    const isHard = q && q.difficulty === 'hard';
    const viaBuff = !!opts.viaBuff;
    const egg = !viaBuff ? getSignatureEggForQ(q) : null;
    const isExtra = isHard || viaBuff || Boolean(egg);

    st.zoneStates.set(zone.id, 'gold');
    st.zoneGoldTier.set(zone.id, egg ? 'egg' : (viaBuff ? 'buff' : (isHard ? 'hard' : 'normal')));
    st.zoneBloom.set(zone.id, { progress: 0, cx: zone.centroid[0] * MW, cy: zone.centroid[1] * MH });
    matteCacheDirty = true;

    playGoldBloomChord(zone.motif, isExtra);
    triggerGoldenBloomFX(zone, isExtra, false, Boolean(egg));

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
    ensureRegionMap(st.art);
    matteCacheDirty = true;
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
    const z = st.art.zones.find((x) => x.id === zoneId);
    if (!z) return;
    ensureArtImages(st.art);
    ensureRegionMap(st.art);
    activeZoneId = z.id;
    dockMode = 'manual';
    hoverSlotIdx = -1;
    flashSlot = null;
    spotlightSlotId = null;
    clearHoverMaskCache();
    if (st.zoneStates.get(z.id) !== 'matte_done') {
      st.zoneStates.set(z.id, 'manual');
    }
    focusCameraOnZone(z, false);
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

    const regMap = getReadyRegionMap(st.art.id);
    if (regMap && !slot.isFallback && slot.rids && slot.rids.length) {
      const ridSet = new Set(slot.rids);
      regionRipples = regionRipples.filter((r) => !(r.artId === st.art.id && ridSet.has(r.rid)));

      for (let i = 0; i < slot.regions.length; i++) {
        const reg = slot.regions[i];
        const prevHex = st.regionColors.get(reg.id) || (prevSwatch ? prevSwatch.hex : null);
        st.regionColors.set(reg.id, swatch.hex);
        const cx = Math.max(0, Math.min(regMap.w - 1, reg.dotX * regMap.w));
        const cy = Math.max(0, Math.min(regMap.h - 1, reg.dotY * regMap.h));
        const [bx0, by0, bx1, by1] = reg.bbox;
        const maxR = Math.max(
          26,
          Math.hypot(Math.max(cx - bx0, bx1 - cx), Math.max(cy - by0, by1 - cy)) + 6
        );
        regionRipples.push({
          artId: st.art.id,
          zoneId: zone.id,
          rid: reg.id,
          prevColor: prevHex,
          color: swatch.hex,
          cx,
          cy,
          r: 6,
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

    flashSlot = null;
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
    const z = st.art.zones.find((x) => x.id === zoneId);
    if (!z) return;
    const zst = st.zoneStates.get(z.id);

    if (zst === 'gold') {
      const q = st.zoneQ.get(z.id);
      const tier = st.zoneGoldTier.get(z.id) || 'normal';
      const isExtra = tier !== 'normal';
      playGoldBloomChord(z.motif, isExtra);
      triggerGoldenBloomFX(z, isExtra, false, tier === 'egg');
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
        ? (tier === 'egg' ? '🦋' : (tier === 'hard' ? '🔥' : '✨'))
        : s === 'matte_done' ? '🎨'
        : s === 'manual' ? '🎨'
        : s === 'retry' ? '💧'
        : z.icon;

      const lbl = s === 'gold'
        ? `✨ ${z.title}`
        : s === 'matte_done' ? `🎨 ${z.title}`
        : s === 'manual' ? `🎨 待配色 · ${z.title}`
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

  function renderDock() {
    const st = getCurState();
    const counts = countZoneStats(st);
    dockEl.className = 'sg-dock';

    // 1. V7 Semantic Scenic Palette-Choice Studio (「🎨 景物调色搭配台」)
    if (dockMode === 'manual' && activeZoneId) {
      const z = st.art.zones.find((x) => x.id === activeZoneId);
      if (!z) { dockMode = 'idle'; setCameraFullView(false); renderDock(); return; }
      dockEl.classList.add('is-manual');

      const isRefining = st.zoneStates.get(z.id) === 'matte_done';
      const regEntry = ensureRegionMap(st.art);
      const isLoading = !!(regEntry && regEntry.loading && !regEntry.ready && !regEntry.failed);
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
            <span class="sg-matte-counter">${isLoading ? '正在识别景物…' : `已配 ${prog.chosen}/${prog.total}`}</span>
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
                        data-slot-idx="${si}" data-opt-id="${opt.id}" aria-pressed="${active}">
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
              : '点击下方色块即可实时上色（点景物名可定位预览）'
          }</span>
          <button type="button" class="sg-matte-done-btn ${canFinish ? 'is-ready' : ''}" id="sg-matte-finish" ${canFinish ? '' : 'disabled'}>
            ${finishBtnTxt}
          </button>
        </div>
      `;

      // Bind scenic row hover (desktop silhouette preview) & label click (mobile peek flash)
      dockEl.querySelectorAll('.sg-scenic-row').forEach((row) => {
        const si = Number(row.dataset.slotIdx);
        row.addEventListener('mouseenter', () => {
          hoverSlotIdx = si;
          clearHoverMaskCache();
        });
        row.addEventListener('mouseleave', () => {
          if (hoverSlotIdx === si) {
            hoverSlotIdx = -1;
            clearHoverMaskCache();
          }
        });
      });

      dockEl.querySelectorAll('[data-peek-slot]').forEach((btn) => {
        btn.onclick = () => {
          const si = Number(btn.dataset.peekSlot);
          const sl = prog.slots[si];
          if (!sl) return;
          const picked = selMap.get(sl.id);
          flashSlot = {
            artId: st.art.id,
            zoneId: z.id,
            slotIdx: si,
            colorHex: (picked && picked.hex) || (sl.options[0] && sl.options[0].hex) || '#769e6d',
            until: time + 0.95,
          };
          clearHoverMaskCache();
          playMatteFillPop(si);
        };
      });

      // Bind color option chips -> Instant live gouache wash + shading!
      dockEl.querySelectorAll('.sg-color-pill').forEach((btn) => {
        btn.onclick = () => {
          const si = Number(btn.dataset.slotIdx);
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
          else focusCameraOnZone(z, true);
          renderDock();
        };
      }
      document.getElementById('sg-matte-finish').onclick = () => lockZoneMatteDone(st, z);
      document.getElementById('sg-matte-pause').onclick = () => {
        dockMode = 'idle';
        activeZoneId = null;
        hoverSlotIdx = -1;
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

    // 3. Completed Artwork Celebration Dock
    if (counts.done >= counts.total) {
      dockEl.classList.add('is-complete');
      dockEl.innerHTML = `
        <div class="sg-complete-bar">
          <div class="sg-complete-copy">
            <strong>🎉 《${escapeHtml(st.art.title)}》完稿！（鎏金 ${counts.gold} · 哑光 ${counts.matte}）</strong>
            <span>画作已印入撕纸分享卡，也可直接下载 1600×900 原画</span>
          </div>
          <div class="sg-complete-actions">
            <button type="button" class="sg-act-btn is-gold" id="sg-comp-card">🏆 印到撕纸分享卡</button>
            <button type="button" class="sg-act-btn" id="sg-comp-dl">📸 下载 1600×900 原画</button>
            <button type="button" class="sg-act-btn is-ghost" id="sg-comp-next">🖼️ 下一张</button>
          </div>
        </div>
      `;
      document.getElementById('sg-comp-card').onclick = () => openCompletionModal(st);
      document.getElementById('sg-comp-dl').onclick = downloadFullArtworkPng;
      document.getElementById('sg-comp-next').onclick = switchToNextArtwork;
      return;
    }

    // 4. Default Idle Dock: Clean 8-Zone Interactive Index
    dockEl.innerHTML = `
      <div class="sg-idle-head">
        <strong>🎨 《${escapeHtml(st.art.title)}》</strong>
        <span>答对 = 300% 鎏金 · 2次错 = 景物搭配台</span>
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
   * Canvas Pointer Interactions (Zone Click + Optional Canvas-to-Row Spotlight)
   * -------------------------------------------------------------------------- */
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

  function findSlotIndexAtNorm(regMap, zIdx, nx, ny) {
    if (!regMap || zIdx < 0) return -1;
    const rx = Math.max(0, Math.min(regMap.w - 1, Math.floor(nx * regMap.w)));
    const ry = Math.max(0, Math.min(regMap.h - 1, Math.floor(ny * regMap.h)));
    const p = ry * regMap.w + rx;
    if (regMap.zoneIds[p] !== zIdx) return -1;
    const rid = regMap.regIds[p];
    if (!rid || rid > regMap.maxId) return -1;
    return regMap.ridToSlotIdx[rid];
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
      const regMap = getReadyRegionMap(st.art.id);
      const si = findSlotIndexAtNorm(regMap, zIdx, pt.nx, pt.ny);
      if (si !== hoverSlotIdx) {
        hoverSlotIdx = si;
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
      const regMap = getReadyRegionMap(st.art.id);
      const si = findSlotIndexAtNorm(regMap, zIdx, pt.nx, pt.ny);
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
          const selMap = st.slotSelections.get(z.id);
          const picked = selMap.get(sl.id);
          flashSlot = {
            artId: st.art.id,
            zoneId: z.id,
            slotIdx: si,
            colorHex: (picked && picked.hex) || (sl.options[0] && sl.options[0].hex) || '#769e6d',
            until: time + 0.85,
          };
          clearHoverMaskCache();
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
    flashSlot = null;
    spotlightSlotId = null;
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
      flashSlot = null;
      spotlightSlotId = null;
      clearHoverMaskCache();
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

    if (regionRipples.length) {
      for (let i = regionRipples.length - 1; i >= 0; i--) {
        const rp = regionRipples[i];
        rp.r += Math.max(220, rp.maxR * 5.6) * dt;
        if (rp.r >= rp.maxR) regionRipples.splice(i, 1);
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

    st.zoneBloom.forEach((bl) => {
      if (bl.progress < 1) {
        bl.progress = Math.min(1, bl.progress + dt * 1.45);
      }
    });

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

    const vp = getCameraViewport();
    const wSx = W / vp.vw;
    const wSy = H / vp.vh;

    ctx.save();
    ctx.scale(wSx, wSy);
    ctx.translate(-vp.vx, -vp.vy);

    // 1. Base Ink Lineart across full 1600×900 canvas
    ctx.drawImage(imgs.ink, 0, 0, MW, MH);

    // 2. Manual Pure Matte Layer (75–80% botanical-shaded gouache + crisp transparent-BG lineart, ZERO gold!)
    if (hasAnyMatteContent) {
      ctx.drawImage(matteCompCanvas, 0, 0, MW, MH);
    }

    // 3. Gold Zones: 300% Radiant Original Watercolor + Gilded Rim + Twinkling Diamond Stars
    const worldStarScale = MW / 960;
    st.art.zones.forEach((z, zi) => {
      if (st.zoneStates.get(z.id) !== 'gold') return;
      const tier = st.zoneGoldTier.get(z.id) || 'normal';
      const isExtra = tier === 'hard' || tier === 'buff' || tier === 'egg';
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

      const pulse = 0.5 + 0.5 * Math.sin(time * 2.1 + zi * 1.15);
      const gx = z.centroid[0] * MW, gy = z.centroid[1] * MH;
      const haloR = Math.max((z.bbox.maxX - z.bbox.minX) * MW, (z.bbox.maxY - z.bbox.minY) * MH) * (isExtra ? 0.72 : 0.58);
      const hg = ctx.createRadialGradient(gx, gy, haloR * 0.04, gx, gy, haloR);
      hg.addColorStop(0, `rgba(255, 224, 96, ${(isExtra ? 0.22 : 0.14) + pulse * 0.08})`);
      hg.addColorStop(0.55, `rgba(242, 182, 36, ${(isExtra ? 0.10 : 0.05) + pulse * 0.04})`);
      hg.addColorStop(1, 'rgba(242, 182, 36, 0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, MW, MH);

      ctx.strokeStyle = `rgba(255, 212, 74, ${(isExtra ? 0.54 : 0.32) + pulse * 0.16})`;
      ctx.lineWidth = (isExtra ? 6.5 : 4.5) / vp.scale;
      ctx.shadowColor = '#f2b824';
      ctx.shadowBlur = isExtra ? 24 : 15;
      ctx.stroke(z.path2d);
      ctx.restore();

      const starCnt = isExtra ? z.glints.length : 4;
      for (let i = 0; i < starCnt; i++) {
        const gl = z.glints[i];
        const tw = Math.pow(Math.max(0, Math.sin(time * gl.speed + gl.phase)), 4);
        if (tw > 0.08) {
          const sr = gl.size * (isExtra ? 1.15 : 0.85) * (0.45 + tw * 0.85) * worldStarScale;
          drawFourPointStar(ctx, gl.nx * MW, gl.ny * MH, sr, time * 0.25 + i, '#ffe680', tw * (isExtra ? 0.96 : 0.78), isExtra ? 14 : 9);
        }
      }

      if (isExtra) {
        const cx = z.centroid[0] * MW, cy = z.centroid[1] * MH;
        const crestTw = 0.72 + 0.28 * Math.sin(time * 2.8 + zi);
        drawFourPointStar(ctx, cx, cy, (9.5 * worldStarScale) * crestTw, time * 0.18, '#fff4b0', 0.9, 15);
      }
    });

    // 4. Subtle Hover / Selected Zone Highlight (Outside Manual Studio Mode)
    if (dockMode !== 'manual') {
      const targetId = (dockMode === 'quiz' && activeZoneId) ? activeZoneId : hoverZoneId;
      if (targetId) {
        const z = st.art.zones.find((x) => x.id === targetId);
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

    // 5. V7 Semantic Scenic Studio Focus Dimming & Scenic-Slot Silhouette Preview (ZERO gold!)
    if (dockMode === 'manual' && activeZoneId) {
      const zIdx = getZoneIndex(st.art, activeZoneId);
      const z = st.art.zones[zIdx];
      if (z) {
        // Gently dim outside the active zone so eyes lock cleanly onto the focused scene
        ctx.save();
        const dimPath = new Path2D();
        dimPath.rect(0, 0, MW, MH);
        dimPath.addPath(z.path2d);
        ctx.fillStyle = 'rgba(32, 28, 24, 0.26)';
        ctx.fill(dimPath, 'evenodd');
        ctx.restore();

        const regMap = getReadyRegionMap(st.art.id);
        if (flashSlot && time > flashSlot.until) flashSlot = null;
        const activeFlash = (flashSlot && flashSlot.artId === st.art.id && flashSlot.zoneId === z.id) ? flashSlot : null;
        const showSlotIdx = hoverSlotIdx >= 0 ? hoverSlotIdx : (activeFlash ? activeFlash.slotIdx : -1);

        if (regMap && showSlotIdx >= 0) {
          const slots = regMap.zoneSlots[zIdx] || [];
          const sl = slots[showSlotIdx];
          if (sl && sl.rids && sl.rids.length) {
            const isFl = hoverSlotIdx < 0 && Boolean(activeFlash);
            const selMap = st.slotSelections.get(z.id);
            const picked = selMap.get(sl.id);
            const tintHex = isFl
              ? activeFlash.colorHex
              : ((picked && picked.hex) || (sl.options[0] && sl.options[0].hex) || '#769e6d');
            const cacheKey = `${st.art.id}:sl:${zIdx}:${showSlotIdx}:${tintHex}:${isFl ? 1 : 0}`;
            if (updateHoverMask(regMap, cacheKey, sl.rids, tintHex, isFl)) {
              ctx.save();
              ctx.imageSmoothingEnabled = true;
              ctx.globalAlpha = isFl
                ? Math.min(1, Math.max(0.18, (activeFlash.until - time) / 0.95) * (0.72 + 0.28 * Math.sin(time * 12)))
                : (0.82 + 0.14 * Math.sin(time * 4.8));
              ctx.drawImage(hoverMaskCanvas, 0, 0, MW, MH);
              ctx.restore();
            }
          }
        }

        // Crisp matte studio drafting contour around active zone
        ctx.save();
        ctx.strokeStyle = '#3b4a54';
        ctx.lineWidth = 4.2 / vp.scale;
        ctx.setLineDash([12 / vp.scale, 8 / vp.scale]);
        ctx.stroke(z.path2d);
        ctx.restore();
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
    const goldZones = st.art.zones.filter((z) => st.zoneStates.get(z.id) === 'gold');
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
