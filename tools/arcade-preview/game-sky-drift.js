(() => {
  'use strict';

  const host = document.getElementById('panel-sky-drift');
  if (!host) return;

  const LS_KEY = 'lj_arcade_sky_drift_evo_v1';
  const EXPLORE_DURATION = 90;

  // =========================================================================
  // 1. DATA TABLES: 5 Real Cities (4-Level Growth), 5 Evolution Forms,
  //    2 Separated Question Banks, and 6 Boss Endings + Pure-Numeric Ladder
  // =========================================================================

  const CITY_LEVEL_META = [
    { lv: 0, name: '暮色沉睡', power: 0, badge: '☁ Lv.0 暮色沉睡' },
    { lv: 1, name: '暖光初醒', power: 12, badge: '✨ Lv.1 暖光初醒' },
    { lv: 2, name: '繁景盛放', power: 26, badge: '🌟 Lv.2 繁景盛放' },
    { lv: 3, name: '秘境神迹', power: 45, badge: '👑 Lv.3 秘境神迹' },
  ];

  const EVO_FORMS = [
    {
      lv: 1,
      name: '萤火小光虫',
      short: '光虫',
      icon: '🪲',
      power: 15,
      tailLen: 3,
      scale: 0.92,
      needOrbs: 6,
      magBonus: 0,
      accent: '#fde047',
      glowCol: 'rgba(250, 232, 130, 0.92)',
      desc: '圆润发光萌虫 + 细触角 + 3 节微光小尾',
    },
    {
      lv: 2,
      name: '灵狐星灯灵',
      short: '灵狐',
      icon: '🦊',
      power: 30,
      tailLen: 6,
      scale: 1.04,
      needOrbs: 6,
      magBonus: 18,
      accent: '#67e8f9',
      glowCol: 'rgba(126, 238, 224, 0.92)',
      desc: '流线灵体 + 发光双耳 + 6 节飘逸星带',
    },
    {
      lv: 3,
      name: '白袍光之子',
      short: '光之子',
      icon: '🕊️',
      power: 50,
      tailLen: 9,
      scale: 1.14,
      needOrbs: 7,
      magBonus: 36,
      accent: '#fbbf24',
      glowCol: 'rgba(255, 224, 132, 0.95)',
      desc: '经典《光·遇》白袍斗篷 + 金色双翼 + 9 节鎏金尾链',
    },
    {
      lv: 4,
      name: '极光苍穹天马',
      short: '苍穹天马',
      icon: '🦄',
      power: 75,
      tailLen: 12,
      scale: 1.24,
      needOrbs: 7,
      magBonus: 56,
      accent: '#a78bfa',
      glowCol: 'rgba(167, 139, 250, 0.95)',
      desc: '华丽四翼羽光 + 旋转星轨环 + 12 节彩虹星流',
    },
    {
      lv: 5,
      name: '鎏金六翼究极体',
      fullName: '✦ 鎏金六翼究极体（附 8.7kg 蓝猫守护星灵！）',
      short: '六翼究极',
      icon: '👑',
      power: 105,
      tailLen: 16,
      scale: 1.34,
      needOrbs: 0,
      magBonus: 82,
      accent: '#fef08a',
      glowCol: 'rgba(255, 240, 150, 0.98)',
      desc: '通体璀璨圣辉 + 六翼神环 + 8.7kg 蓝猫守护神 + 16 节星河拖尾',
    },
  ];

  // Type A: Evolution Trial Questions (阿蓝性格、习惯、兴趣、反差萌)
  const EVO_QUIZZES = [
    {
      id: 'evo_infp',
      tag: '性格反差',
      q: '自称「70% INFP」的阿蓝专门在主页写了《微信慢回坦白卡》，他平时微信慢回最真实的理由其实是？',
      opts: [
        { t: '早就点开看过、甚至在脑内打完五百字回复了，但忘了按发送；对朋友永远真诚！', ok: true },
        { t: '刻意装高冷立人设，规定每条消息必须晾够整整 72 小时才回复', ok: false, roast: '哈哈他哪会端着装高冷！纯属脑内已经和你聊完三回合，手却忘了点发送～' },
        { t: '手机常年开飞行模式，全靠写手写信和飞鸽传书联系朋友', ok: false, roast: '5G/6G 标准工程师怎么可能靠飞鸽传书呀！其实是「脑内秒回但手忘发送」体质～' },
      ],
    },
    {
      id: 'evo_bluecat',
      tag: '反差萌日常',
      q: '跨洲出差飞完 92 座城回到深圳的家，什么声音最能让低电量的阿蓝瞬间满血复活？',
      opts: [
        { t: '家里 8.7kg 沉甸甸大蓝猫哒哒跑来的脚步声，顺便安静窝回书桌充电', ok: true },
        { t: '一落地立刻拉二十个陌生人通宵组局蹦迪开社交派对', ok: false, roast: '70% INFP 落地约二十个陌生人？怕是刚进门电量就原地归零啦！回家最治愈的是家里那位 8.7kg 大毛球～' },
        { t: '凌晨三点突然响起 99 条工作群艾特和紧急会议铃声', ok: false, roast: '那是周一暗影巨兽的招式！阿蓝回家只想听见 8.7kg 蓝猫沉甸甸的脚步声呀～' },
      ],
    },
    {
      id: 'evo_camera30',
      tag: '兴趣初心',
      q: '20 多岁相册里几乎没有自己的阿蓝，为什么在 30 岁之后突然开始认真拿相机记录每一程？',
      opts: [
        { t: '不再相信自己的记忆会永远清晰，想留住带风声原声的鲜活影像，老了回看会开心', ok: true },
        { t: '打算立刻辞职当全职打卡博主，每天凌晨五点抢网红机位做攻略', ok: false, roast: '他连朋友圈都懒得营业，才不卷网红机位呢！他拍片是为了把现场的风声寄给未来的自己～' },
        { t: '单纯因为买相机送了一张终身免费景区门票，不拍觉得亏了', ok: false, roast: '哈哈哪有这种门票！其实是想替自己和爱的人留住会褪色的温柔记忆呀～' },
      ],
    },
    {
      id: 'evo_drone',
      tag: '旅途损友',
      q: '跟着阿蓝闯荡雪山草原、被他戏称为「兢兢业业小宠物」的贴身拍档，居然保持着什么搞笑战绩？',
      opts: [
        { t: '大疆无人机——全球累计挂树进湖 4 次，依然被他修好继续带去看辽阔山河！', ok: true },
        { t: '一台能自己识别红绿灯、替他跑遍欧洲买咖啡的智能行李箱', ok: false, roast: '要真有能买咖啡的行李箱他早发论文了！其实是会飞在天上、还拿过「全球挂树 4 次」战绩的大疆小宠物～' },
        { t: '一只被偷偷塞进双肩包、陪他登顶落基山脉的 8.7kg 蓝猫', ok: false, roast: '8.7kg 蓝猫跳上桌子都要助跑，才不肯陪他爬山涉水呢！' },
      ],
    },
    {
      id: 'evo_debate',
      tag: '意外技能点',
      q: '看起来温润安静的通信标准工程师阿蓝，大学时期其实混迹过哪个超反差的社团？',
      opts: [
        { t: '大学辩论队！难怪后来在 3GPP 国际会场用英文写提案与反驳游刃有余', ok: true },
        { t: '校园重金属甩头摔跤协会，每周末负责徒手劈砖', ok: false, roast: '劈砖也太硬核了！虽然他爱给摇滚乐队直播，但大学主修的隐藏技能其实是「辩论队」嘴炮逻辑力～' },
        { t: '极速早睡协会，坚持每晚八点半准时熄灯绝不熬夜', ok: false, roast: '剪片子和倒时差开国际会时哪能八点半睡呀！答案藏在他写技术提案和国际辩论的功底里～' },
      ],
    },
    {
      id: 'evo_travel_pace',
      tag: '旅行习惯',
      q: '面对一座向往已久的远方城市，阿蓝最钟爱的打开方式是哪一种？',
      opts: [
        { t: '拒绝特种兵清单打卡，宁愿在岩石或河畔安静坐一会儿、听风声让镜头慢慢呼吸', ok: true },
        { t: '精确制表早 6 晚 11 暴走 15 个景点，每个机位只停 90 秒拍照就跑', ok: false, roast: '特种兵一天 15 个机位，阿蓝的 INFP 电量撑不到午饭就关机啦！他更爱慢下来感受风～' },
        { t: '全程待在酒店泳池边背诵通信协议标准文档，一步不出大门', ok: false, roast: '再敬业到了班夫和伊犁也要冲进雪山草原里撒欢呀！' },
      ],
    },
    {
      id: 'evo_rock',
      tag: '隐藏热爱',
      q: '理性写通信标准之外，阿蓝在加拿大卡尔加里的那个夜晚干了一件让全场沸腾的事，是？',
      opts: [
        { t: '替一群平时超严肃的标准工程师组成的摇滚乐队，做了全场多机位直播！', ok: true },
        { t: '一个人躲在零下雪地里架起望远镜背了整晚高等数学公式', ok: false, roast: '哈哈零下背高数也太凄凉了！那晚他在热闹的摇滚现场给工程师乐队扛多机位直播呢～' },
        { t: '在酒店大堂举办了 50 人参与的安静冥想发呆大赛', ok: false, roast: '那晚可一点都不安静，到处都是电吉他和鼓点声！再想想反差感拉满的现场～' },
      ],
    },
    {
      id: 'evo_motto',
      tag: '灵魂底色',
      q: '走过 92 座城、见过风雪与星河之后，阿蓝最想送给偶遇的访客的一句话是？',
      opts: [
        { t: '「哪怕只是一期一会，也愿我们曾彼此照亮；世界好辽阔，慢一点也没关系」', ok: true },
        { t: '「立刻卷起来！每天 5 点起床，把人生排成一张 0 空隙甘特图」', ok: false, roast: '阿蓝可是坚定的反周一焦虑派，才不会逼你凌晨五点做甘特图呢！' },
        { t: '「人类不需要浪漫和风声，只需要冰冷的二进制和无限加班」', ok: false, roast: '听起来像周一暗影巨兽附体说的话！阿蓝骨子里超珍惜「一期一会」的温柔～' },
      ],
    },
  ];

  // 5 Real Cities with 4-level progressive visuals + 3 dedicated City Sanctum Questions each (Type B)
  const CITIES = [
    {
      id: 'banff',
      icon: '🏔️',
      short: '班夫雪峰',
      name: '班夫 · 落基极光瀑布',
      visited: '2026.11',
      postcard: '/assets/travel/banff.webp',
      objPos: '50% 45%',
      cropX: 0.5,
      cropY: 0.45,
      caption: '2026.11 加拿大班夫 · 标准会议间隙驶入落基雪峰',
      essay: '白天在会场辩论 5G/6G 通信标准，傍晚一路开进落基雪峰，晚上替工程师摇滚乐队掌镜多机位直播——理性的另一面，永远跳动着炽热的鼓点。',
      ultName: '落基极光斩',
      ultDesc: '翡翠与星紫交织的极光巨刃劈裂长夜！',
      ultColors: ['#5eead4', '#38bdf8', '#c084fc'],
      skyLevels: [
        ['#141c2c', '#222f45', '#34445c', '#506178'], // Lv.0 暮色沉睡
        ['#0c1a30', '#163554', '#265c73', '#498691'], // Lv.1 暖光初醒
        ['#061124', '#0b2947', '#165872', '#349492'], // Lv.2 繁景盛放
        ['#03091a', '#092344', '#175e78', '#52b8a8'], // Lv.3 秘境神迹
      ],
      waterLevels: [
        ['#233042', '#121926'],
        ['#184257', '#0b1e30'],
        ['#105466', '#06192b'],
        ['#166d78', '#071b30'],
      ],
      cloudTint: [[128, 142, 164], [148, 206, 212], [146, 238, 224], [250, 236, 182]],
      quizzes: [
        {
          lvLabel: 'Lv.0 → Lv.1 唤醒冰川瀑布',
          q: '2026 年 11 月，阿蓝是怎么阴差阳错把方向盘一路开进加拿大班夫落基雪峰的？',
          opts: [
            { t: '趁着在邻城卡尔加里参加 3GPP 国际标准会议的宝贵间隙，自驾冲进落基山脉看雪！', ok: true },
            { t: '误把飞往深圳的登机口走错了，结果意外飞到了加拿大落基山机场', ok: false, roast: '登机口能走错跨半个地球也太离谱啦！其实是因为去卡尔加里开 3GPP 国际标准会顺路冲进班夫～' },
            { t: '报名了国际职业滑雪速降锦标赛，专门去班夫争夺世界冠军', ok: false, roast: '阿蓝是去开通信标准会的，顺便给雪峰拍大片，不是专业速降选手啦！' },
          ],
          toast: '🏔️ Lv.1 暖光初醒！淡极光染亮雪峰，冰川瀑布开始奔流！',
        },
        {
          lvLabel: 'Lv.1 → Lv.2 绽放双层极光与松林',
          q: '离开班夫雪峰当晚回到卡尔加里，阿蓝把原本用来拍壮丽风光的专业相机对准了谁？',
          opts: [
            { t: '一群白天辩论通信标准的工程师组成的摇滚乐队，阿蓝替他们做了全场多机位直播！', ok: true },
            { t: '一只在酒店门口排队等外卖的加拿大野生大灰熊', ok: false, roast: '遇到大灰熊得先撒腿跑呀！当晚他把镜头架在 Livehouse，替工程师摇滚乐队拍全场多机位直播～' },
            { t: '自己在房间对着白墙录了 6 小时通信协议朗读视频', ok: false, roast: '难得逃出会议室，哪会回房间读协议！那晚藏着超燃的摇滚鼓点～' },
          ],
          toast: '🌌 Lv.2 繁景盛放！双层翡翠北极光与翠绿落基松林星河绽放！',
        },
        {
          lvLabel: 'Lv.2 → Lv.3 登顶班夫秘境神迹',
          q: '在班夫雪峰与卡尔加里会场之间来回切换，最打动阿蓝的「双重人生」体验是？',
          opts: [
            { t: '白天冷静辩论 5G/6G 全球技术标准，夜晚依然为雪山星河与滚烫摇滚心动', ok: true },
            { t: '发现雪山里手机完全没信号，终于可以永久退网隐居当山神', ok: false, roast: '要是真退网隐居，谁来写这么好玩的游乐场和 6G 提案呀！他超爱这种理性与炽热并存的反差～' },
            { t: '决定把以后所有国际会议全部搬到海拔四千米的冰川顶上举办', ok: false, roast: '哈哈参会代表会集体抗议冻成冰雕的！答案在于理性和热爱的奇妙碰撞～' },
          ],
          toast: '👑 Lv.3 班夫秘境神迹达成！极光穹顶与流星雨齐放 · 天佑战力 +45！',
        },
      ],
    },
    {
      id: 'kyoto',
      icon: '⛩️',
      short: '京都红枫',
      name: '京都 · 千本鸟居红枫',
      visited: '2016.09 · 2026.12',
      postcard: '/assets/travel/kyoto.webp',
      objPos: '50% 55%',
      cropX: 0.5,
      cropY: 0.55,
      caption: '2016.09 · 2026.12 日本京都 · 深秋枫叶小径与石阶光影',
      essay: '相隔十年两度漫步京都石阶：20 多岁时相册里几乎没有自己；30 岁后再回来，终于学会用带风声和脚步声的影像，把那一刻的温柔寄给未来的自己。',
      ultName: '千本红枫剑阵',
      ultDesc: '万千绯红枫叶化作流金剑雨贯穿暗影！',
      ultColors: ['#fb7185', '#f97316', '#fde047'],
      skyLevels: [
        ['#201b29', '#342c3e', '#504659', '#6d6274'],
        ['#281838', '#5c2a4d', '#b8544b', '#f2a466'],
        ['#221036', '#6b224d', '#d44b42', '#ffbe6b'],
        ['#1b0b30', '#701f4c', '#e04f44', '#ffd87a'],
      ],
      waterLevels: [
        ['#322c38', '#1a1622'],
        ['#54273e', '#1f1022'],
        ['#732944', '#220f24'],
        ['#8c3849', '#291026'],
      ],
      cloudTint: [[148, 138, 158], [232, 168, 146], [255, 194, 150], [255, 232, 174]],
      quizzes: [
        {
          lvLabel: 'Lv.0 → Lv.1 点亮首批鸟居与石灯笼',
          q: '京都之于阿蓝有一段跨越十年的奇妙缘分，明信片上标注的两次造访年份是？',
          opts: [
            { t: '2016 年初次相遇，十年后的 2026 年深秋重返红枫石阶，拍下全新的记忆！', ok: true },
            { t: '1998 年和 1999 年连续两年参加京都小学生夏令营', ok: false, roast: '哈哈年份猜太早啦！是从 2016 到 2026 整整十年的深秋重逢哦～' },
            { t: '每周五下班固定坐新干线去京都吃碗拉面再回深圳', ok: false, roast: '深圳到京都可没通直达新干线呀！这是横跨 2016 与 2026 的十年约定～' },
          ],
          toast: '⛩️ Lv.1 暖光初醒！首批朱红鸟居与暖黄石灯笼在枫阶点亮！',
        },
        {
          lvLabel: 'Lv.1 → Lv.2 升起五重塔与满屏红枫雨',
          q: '拍摄京都红枫与游记 Vlog 时，阿蓝特别执着于在视频里完整保留哪种珍贵细节？',
          opts: [
            { t: '现场真实的风声、脚步声与环境原声——而不是全部盖掉只放洗脑神曲', ok: true },
            { t: '每秒弹出 10 个大红字幕特效和「家人们点个关注」的喊麦配音', ok: false, roast: '哈哈那画风太震撼了！阿蓝偏爱克制治愈的电影感，最珍视现场的风声和脚步声～' },
            { t: '必须把所有红叶调色成荧光绿，以显示独一无二的赛博朋克品味', ok: false, roast: '把京都红枫调成荧光绿也太暴殄天物了！他想原封不动留住现场的风声与温度～' },
          ],
          toast: '🍁 Lv.2 繁景盛放！五重塔、千本鸟居与满屏绯红枫叶雨降临！',
        },
        {
          lvLabel: 'Lv.2 → Lv.3 登顶京都秘境神迹',
          q: '看着镜头里十年后的京都与自己，阿蓝对「记录生活」这件事领悟了什么？',
          opts: [
            { t: '记忆终究会褪色，唯有把当下的风与人认真存进影像，老了回看才会笑着感谢自己', ok: true },
            { t: '只有买到最贵的那台限量版相机，旅行才算真正发生过', ok: false, roast: '设备只是画笔，真正珍贵的是替未来的自己存下那些会褪色的温柔瞬间呀～' },
            { t: '照片拍完必须立刻彻底删除，才能体会禅意的空无', ok: false, roast: '全删了今天就没实拍明信片可以看了！认真留存、将来回看才是他的初心～' },
          ],
          toast: '👑 Lv.3 京都秘境神迹达成！流金枫海、极光霞光与光灵飞鸟齐放 · 天佑战力 +45！',
        },
      ],
    },
    {
      id: 'paris',
      icon: '🗼',
      short: '巴黎塞纳',
      name: '巴黎 · 塞纳云端晚霞',
      visited: '2016 · 2019 · 2022',
      postcard: '/assets/travel/paris.webp',
      objPos: '50% 45%',
      cropX: 0.5,
      cropY: 0.45,
      caption: '2016 · 2019 · 2022 法国巴黎 · 整点闪灯的埃菲尔铁塔',
      essay: '十年 5G/6G 标准化，200+ 篇 3GPP 独立文稿与 53 次跨洲会议。三度造访巴黎的倒时差黄昏里，工作与远方悄悄在塞纳河晚霞中叠成了风景。',
      ultName: '5G 轨道光炮',
      ultDesc: '埃菲尔塔尖汇聚 5G/6G 黄金频谱光束横扫苍穹！',
      ultColors: ['#fbbf24', '#f472b6', '#fef08a'],
      skyLevels: [
        ['#1c2033', '#30364c', '#4c526b', '#6e748b'],
        ['#231c42', '#523468', '#b86878', '#f2b88f'],
        ['#1c1740', '#5b3670', '#d8767e', '#ffd49b'],
        ['#16123a', '#633778', '#e88284', '#ffe3a8'],
      ],
      waterLevels: [
        ['#2e3346', '#161a28'],
        ['#4b3454', '#1a162e'],
        ['#623a60', '#1b1532'],
        ['#7a4966', '#1e1636'],
      ],
      cloudTint: [[144, 150, 172], [230, 186, 174], [255, 212, 186], [255, 238, 194]],
      quizzes: [
        {
          lvLabel: 'Lv.0 → Lv.1 点亮埃菲尔铁塔暖灯',
          q: '三度飞赴巴黎、累计参与 53 次跨洲 3GPP 国际标准会议的阿蓝，手里握着怎样的硬核工作履历？',
          opts: [
            { t: '十年深耕 5G/6G 通信标准化，亲手署名提交 200+ 篇 3GPP 独立技术文稿！', ok: true },
            { t: '从来只在深圳发邮件，一次都没去过欧洲开会', ok: false, roast: '光巴黎就去了 2016、2019、2022 三回，累计 53 次国际会议啦！塞纳河的晚霞都是真实吹过的风～' },
            { t: '专门在巴黎负责给埃菲尔铁塔每天手动换灯泡', ok: false, roast: '哈哈铁塔换灯泡可轮不到通信工程师！他深耕十年写下了 200+ 篇 5G/6G 独立提案～' },
          ],
          toast: '🗼 Lv.1 暖光初醒！粉金晚霞渐染天际，埃菲尔铁塔暖金灯网亮起！',
        },
        {
          lvLabel: 'Lv.1 → Lv.2 唤醒探照灯、游船与纸飞机',
          q: '回看在国际会场用英文写提案、与各国专家来回辩论的十年，阿蓝心里对这份工作的感受是？',
          opts: [
            { t: '「就像大学辩论队的延续；总觉得自己普通，但也认真致敬认真交付的这十年」', ok: true },
            { t: '「纯属为了攒满航空金卡里程，顺便把巴黎米其林三星全吃一遍」', ok: false, roast: '倒一周时差开高强度标准会差点把灵魂倒丢，可不只是为了里程呀！答案和他大学辩论队有关～' },
            { t: '「开会时全靠盲猜选项蒙混过关，全凭运气通过提案」', ok: false, roast: '全球通信标准哪能靠蒙混过关！背后是实打实的辩论底气和十年交付～' },
          ],
          toast: '🚢 Lv.2 繁景盛放！铁塔探照灯划破云海，塞纳游船金波与纸飞机齐飞！',
        },
        {
          lvLabel: 'Lv.2 → Lv.3 登顶巴黎秘境神迹',
          q: '三次在巴黎的倒时差黄昏抬头看整点闪灯的铁塔，最让阿蓝着迷的瞬间是？',
          opts: [
            { t: '严肃的工作会议与浪漫的远方夕阳奇妙重叠，那一刻连疲惫都被塞纳河晚霞镀上了金边', ok: true },
            { t: '铁塔闪灯的频率刚好等于他手写代码的报错警告频率', ok: false, roast: '程序员职业病发作啦！铁塔整点香槟闪灯是巴黎送给奔波旅人的温柔彩蛋～' },
            { t: '发现塞纳河其实是用深圳奶茶灌满的', ok: false, roast: '哈哈要是塞纳河装满奶茶全巴黎都要沸腾了！是工作与远方交叠出的金色浪漫～' },
          ],
          toast: '👑 Lv.3 巴黎秘境神迹达成！金霞穹顶、星河流星与塞纳流金倒影齐放 · 天佑战力 +45！',
        },
      ],
    },
    {
      id: 'xin',
      icon: '🌌',
      short: '新疆星野',
      name: '新疆 · 伊犁星野雪山',
      visited: '2025.06',
      postcard: '/assets/travel/xin.webp',
      objPos: '50% 45%',
      cropX: 0.5,
      cropY: 0.45,
      caption: '2025.06 中国新疆伊犁 · 岩石远眺雪岭云杉与草原',
      essay: '爬上伊犁高处的岩石坐一会儿，风把云杉吹出浪声。镜头拉远，人就变小了，所有焦虑也跟着变小了——世界真的好辽阔。',
      ultName: '天山银河陨星',
      ultDesc: '召唤伊犁垂落星河与万千流星轰击暗影！',
      ultColors: ['#38bdf8', '#818cf8', '#5eead4'],
      skyLevels: [
        ['#161f2f', '#27354a', '#3f5169', '#5e7188'],
        ['#0d1832', '#173056', '#255275', '#467d87'],
        ['#060d22', '#0e254c', '#1b4e73', '#438c84'],
        ['#03081a', '#0c214a', '#1b557c', '#53a896'],
      ],
      waterLevels: [
        ['#243345', '#131d29'],
        ['#183c54', '#0b192c'],
        ['#124a62', '#06162a'],
        ['#196275', '#071930'],
      ],
      cloudTint: [[130, 144, 166], [156, 200, 214], [164, 228, 214], [244, 236, 188]],
      quizzes: [
        {
          lvLabel: 'Lv.0 → Lv.1 点亮天山雪线与星光',
          q: '2025 年 6 月走进新疆伊犁的雪岭云杉与辽阔草原时，阿蓝在岩石高处坐了一会儿，忽然感到？',
          opts: [
            { t: '「镜头拉远，人就变小了，心里所有焦虑也跟着一起变小了——世界真的好辽阔」', ok: true },
            { t: '「糟糕，忘了带 Excel 表格上山，不知道怎么统计这片草原有几棵树」', ok: false, roast: '在伊犁草原数树做表格也太卷了！面对辽阔山河，所有的焦虑都会悄悄融化～' },
            { t: '「我要立刻把整座雪山打包寄回深圳放阳台」', ok: false, roast: '顺丰也运不回一整座天山呀！是天地辽阔带来的深深松弛感～' },
          ],
          toast: '🏔️ Lv.1 暖光初醒！天山雪线映出银星微光，草原毡房亮起暖火！',
        },
        {
          lvLabel: 'Lv.1 → Lv.2 唤醒荧光草坡与萤火虫群',
          q: '在伊犁奔跑取景时，始终在天上自动跟着阿蓝拍下辽阔视角的「兢兢业业小宠物」是？',
          opts: [
            { t: '他的大疆无人机——即使全球挂树进湖过 4 次，依然被他修好带在身边看山河！', ok: true },
            { t: '一只学会了手持稳定器帮他跟拍的草原雄鹰', ok: false, roast: '雄鹰拿稳定器可太科幻了！其实是挂树进湖 4 次依旧坚强的大疆无人机～' },
            { t: '一架能把人直接拉到大气层的热气球', ok: false, roast: '那是童话飞屋环游记！阿蓝的小跟班是他珍爱的无人机拍档～' },
          ],
          toast: '✨ Lv.2 繁景盛放！璀璨银河垂落，荧光草原与漫天萤火虫群起舞！',
        },
        {
          lvLabel: 'Lv.2 → Lv.3 登顶新疆秘境神迹',
          q: '拍完 92 座城里的辽阔伊犁，阿蓝把这份山河风声和作品做进了哪里？',
          opts: [
            { t: '亲手一砖一瓦打造的个人主页与记忆手账，让偶遇的朋友也能顺着风声去看看世界', ok: true },
            { t: '刻成加密石碑深埋在草原地下，规定一千年后才允许人类挖掘', ok: false, roast: '埋一千年咱们就都看不见啦！他把这些实拍风景做进了自己的主页和明信片游乐场～' },
            { t: '全部打印成 A4 黑白草稿纸用来折纸飞机', ok: false, roast: '这么绝美的伊犁雪山印成黑白草稿太可惜啦！他用心做成了可收藏的明信片手账～' },
          ],
          toast: '👑 Lv.3 新疆秘境神迹达成！星云银河、流星雨与荧光星河倒影齐放 · 天佑战力 +45！',
        },
      ],
    },
    {
      id: 'gothenburg',
      icon: '❄️',
      short: '哥德堡雪夜',
      name: '哥德堡 · 雪夜北欧木屋',
      visited: '2026.02',
      postcard: '/assets/travel/gothenburg.webp',
      objPos: '50% 42%',
      cropX: 0.5,
      cropY: 0.42,
      caption: '2026.02 瑞典哥德堡 · 雪后清冽如冰水的北欧码头',
      essay: '二月的哥德堡刚下完雪，空气清冽得像冰水。走过越多风雪与远方，越懂得一盏暖黄木屋灯火的珍贵——哪怕一期一会，也愿我们曾彼此照亮。',
      ultName: '极昼暖阳圣辉',
      ultDesc: '北欧满村炉火与破晓暖阳融化一切周一寒霜！',
      ultColors: ['#fde047', '#fb923c', '#93c5fd'],
      skyLevels: [
        ['#141c2b', '#202c40', '#35455d', '#4e6078'],
        ['#0c1830', '#172e52', '#284a73', '#496b90'],
        ['#060f24', '#102446', '#1e3e66', '#3d6387'],
        ['#040c20', '#0f274c', '#204974', '#4e7ea0'],
      ],
      waterLevels: [
        ['#1f2a3b', '#101722'],
        ['#152842', '#0a1424'],
        ['#0e2644', '#061124'],
        ['#183658', '#081529'],
      ],
      cloudTint: [[134, 148, 168], [174, 200, 232], [192, 218, 244], [255, 224, 168]],
      quizzes: [
        {
          lvLabel: 'Lv.0 → Lv.1 点亮北欧木屋暖橘窗火',
          q: '2026 年 2 月抵达刚下完雪的瑞典哥德堡码头，阿蓝怎么形容那里清透的空气？',
          opts: [
            { t: '「空气清冽得像冰水」，衬得码头边亮起的那几盏暖黄北欧灯火格外治愈', ok: true },
            { t: '「热得像桑拿房，大家全在雪地里光膀子吃西瓜」', ok: false, roast: '二月的瑞典雪夜穿短袖吃西瓜会直接变成冰雕啦！那里的空气清冽如冰水～' },
            { t: '「飘满麻辣火锅味，让人误以为瞬间瞬移回了成都」', ok: false, roast: '哈哈虽然雪夜配火锅很香，但二月哥德堡码头其实是清冽如冰水的北欧寒夜～' },
          ],
          toast: '🏡 Lv.1 暖光初醒！北欧满月洒银辉，首批尖顶木屋亮起暖橘窗火！',
        },
        {
          lvLabel: 'Lv.1 → Lv.2 唤醒雪夜码头与满村暖雪',
          q: '从冰雪哥德堡跨越万里飞回温暖的深圳小家，阿蓝最享受的「充电仪式」是？',
          opts: [
            { t: '摸一摸 8.7kg 蓝猫软乎乎的大肚子，安静窝回书桌折腾代码和影像剪辑', ok: true },
            { t: '连续 72 小时不睡觉打通十场国际语音辩论赛', ok: false, roast: '那也太消耗电量了！回家的核心回血开关永远是 8.7kg 蓝猫和安静独处～' },
            { t: '把家里的暖气全关掉、打开冰箱门假装自己还在北欧', ok: false, roast: '哈哈大蓝猫第一个跳出来抗议太冷！回家当然要享受暖融融的充电时光～' },
          ],
          toast: '❄️ Lv.2 繁景盛放！哥德堡雪夜码头亮灯、全村木屋炊烟袅袅、漫天暖雪纷飞！',
        },
        {
          lvLabel: 'Lv.2 → Lv.3 登顶哥德堡秘境神迹',
          q: '在哥德堡雪夜木屋前写下的随笔里，阿蓝把人与人之间的相遇比作什么？',
          opts: [
            { t: '风雪远方里的一盏暖黄窗灯——哪怕一期一会，也愿我们曾彼此照亮', ok: true },
            { t: '两条互不打扰、永不相交的 6G 毫米波孤立射线', ok: false, roast: '通信比喻很酷，但阿蓝的随笔更温柔：就像寒夜里彼此照亮的一盏暖灯～' },
            { t: '在机场行李转盘上互相撞了一下就各自散开的登机箱', ok: false, roast: '哈哈也太写实了！他把这份珍贵缘分比作风雪里的暖黄灯火哦～' },
          ],
          toast: '👑 Lv.3 哥德堡秘境神迹达成！北欧极光穹顶、金色峡湾浮灯与流星雨齐放 · 天佑战力 +45！',
        },
      ],
    },
  ];

  // 6 Boss Outcomes + Compliance-Safe Pure Numeric Percentile Ladder
  const BOSS_ENDINGS = [
    {
      id: 'UR',
      minPower: 145,
      cls: 't-ur',
      beatPct: 98,
      ladderLabel: '👑 UR ≥145',
      ladderShare: 5,
      badge: '👑 UR 传说 · 击败 98% 访客',
      title: '光翼贯天 · 把周一巨兽直接轰回老家！',
      shortCallout: '👑 光翼贯天！周一暗影巨兽化作天边一颗星！',
      story: '究极进化形态与满级秘境圣域完美共振！你释放的城市必杀光束瞬间蒸发了 99+ 未读弹幕，把周一暗影巨兽一炮轰飞出太阳系——周末时长成功续费至无限！',
      stampBg: '#ca8a04',
    },
    {
      id: 'SSR',
      minPower: 115,
      cls: 't-ssr',
      beatPct: 88,
      ladderLabel: '✨ SSR 115+',
      ladderShare: 14,
      badge: '✨ SSR 王牌 · 击败 88% 访客',
      title: '极光净世 · 完美守护周末！',
      shortCallout: '✨ 极光净世！周一阴霾全数化作金色星尘！',
      story: '璀璨极光横扫天际，所有「在吗」「8:30 早会」的暗影红点都在温柔光辉中彻底净化！周一巨兽缩成一团打呼噜的小云朵，阿蓝和 8.7kg 蓝猫为你起立鼓掌！',
      stampBg: '#0d9488',
    },
    {
      id: 'SR',
      minPower: 85,
      cls: 't-sr',
      beatPct: 69,
      ladderLabel: '⚔️ SR 85+',
      ladderShare: 24,
      badge: '⚔️ SR 热血 · 击败 69% 访客',
      title: '蓝猫压顶 · 惊险惨胜！',
      shortCallout: '🐱 8.7kg 蓝猫从天而降！一屁股坐晕周一巨兽！',
      story: '对波正僵持到最胶着的千钧一发之际——天空突然撕开一道金光！阿蓝家 8.7kg 蓝猫带着沉甸甸的爱从天而降，精准一屁股坐晕周一巨兽，惊险拿下绝杀惨胜！',
      stampBg: '#db2777',
    },
    {
      id: 'R',
      minPower: 60,
      cls: 't-r',
      beatPct: 45,
      ladderLabel: '💥 R 60+',
      ladderShare: 25,
      badge: '💥 R 惜败 · 击败 45% 访客',
      title: '打掉门牙 · 却被周一反杀！',
      shortCallout: '💥 漂亮！打飞巨兽两颗大门牙……但被 99+ 淹没了！',
      story: '你拼尽全力打出一记超帅必杀，当场轰飞了周一巨兽两颗大门牙！可惜后劲差了最后一口星光，还是被铺天盖地的 99+ 未读浪潮拍回了工位——下次再进化一阶必能报仇！',
      stampBg: '#ea580c',
    },
    {
      id: 'N',
      minPower: 35,
      cls: 't-n',
      beatPct: 24,
      ladderLabel: '💨 N 35+',
      ladderShare: 20,
      badge: '💨 N 搞笑 · 击败 24% 访客',
      title: '灵狐开溜 · 战略性逃回被窝！',
      shortCallout: '💨 溜了溜了！丝滑掉头战略性逃回被窝！',
      story: '对波刚过一秒，你精准评估了双方战力差距，果断额头流汗、原地一个丝滑神龙摆尾——嗖的一声战略性撤退钻回温暖被窝！留得青山在，睡醒再战周一！',
      stampBg: '#2563eb',
    },
    {
      id: 'EGG',
      minPower: 0,
      cls: 't-egg',
      beatPct: 9,
      ladderLabel: '😵 彩蛋 <35',
      ladderShare: 12,
      badge: '😵 彩蛋 · 击败 9% 访客',
      title: '光虫白给 · 当场被抓进 8:30 周一早会！',
      shortCallout: '📅 完了！小光虫被直接抓进 8:30 周一早会！',
      story: '小小萤火光虫对着百米巨兽「咻」地吐出一颗迷你小火星……三秒后被周一巨兽像抓萤火虫一样精准装进「8:30 周一全员早会」会议室！恭喜解锁最欢乐隐藏彩蛋～',
      stampBg: '#7c3aed',
    },
  ];

  // =========================================================================
  // 2. SAFE MATH, COLOR & CANVAS HELPERS
  // =========================================================================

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
  function sampleLevelHex(levels, envVis, idx) {
    const lv = clamp(envVis, 0, 3);
    const lo = Math.floor(lv);
    const hi = Math.min(3, lo + 1);
    return mixHex(levels[lo][idx], levels[hi][idx], lv - lo);
  }
  function sampleLevelRgbArr(levels, envVis, alpha) {
    const lv = clamp(envVis, 0, 3);
    const lo = Math.floor(lv);
    const hi = Math.min(3, lo + 1);
    const a = levels[lo];
    const b = levels[hi];
    const u = lv - lo;
    return `rgba(${Math.round(lerp(a[0], b[0], u))},${Math.round(lerp(a[1], b[1], u))},${Math.round(lerp(a[2], b[2], u))},${clamp(alpha, 0, 1)})`;
  }
  function roundRectPath(g, x, y, w, h, r) {
    const rad = Math.min(Math.max(0, r), w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.lineTo(x + w - rad, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rad);
    g.lineTo(x + w, y + h - rad);
    g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    g.lineTo(x + rad, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rad);
    g.lineTo(x, y + rad);
    g.quadraticCurveTo(x, y, x + rad, y);
    g.closePath();
  }

  // =========================================================================
  // 3. SKY CELESTA / DIGIMON EVOLUTION / BOSS CLASH WEB AUDIO ENGINE
  // =========================================================================

  let sfxOn = true;
  let actx = null;
  let reverbBus = null;
  const SCALE = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51];

  function getAudio() {
    if (!sfxOn) return null;
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
        const d1 = actx.createDelay(1.0);
        const fb = actx.createGain();
        const wet = actx.createGain();
        const lpf = actx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 3400;
        d1.delayTime.value = 0.25;
        fb.gain.value = 0.3;
        wet.gain.value = 0.28;
        d1.connect(lpf);
        lpf.connect(wet);
        d1.connect(fb);
        fb.connect(d1);
        wet.connect(actx.destination);
        reverbBus = d1;
      }
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      return { ctx: actx, bus: reverbBus };
    } catch {
      return null;
    }
  }

  function playBell(freq, vol = 0.065, dur = 1.2, delay = 0, wave = 'sine') {
    const a = getAudio();
    if (!a) return;
    try {
      const { ctx: c, bus } = a;
      const t = c.currentTime + delay;
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      const g = c.createGain();
      const g2 = c.createGain();
      o1.type = wave;
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq, t);
      o2.frequency.setValueAtTime(freq * 2, t);
      g2.gain.value = 0.16;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
      o1.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(c.destination);
      if (bus) g.connect(bus);
      o1.start(t);
      o2.start(t);
      o1.stop(t + dur + 0.04);
      o2.stop(t + dur + 0.04);
    } catch {}
  }

  function playEatChime(comboIdx) {
    const note = SCALE[comboIdx % SCALE.length];
    playBell(note, 0.055, 0.85, 0);
  }

  function playResonanceChord(cIdx) {
    const root = SCALE[2 + (cIdx % 4)];
    playBell(root, 0.075, 1.5, 0);
    playBell(root * 1.5, 0.05, 1.7, 0.055);
    playBell(root * 2, 0.036, 1.9, 0.12);
  }

  function playEvoFanfare() {
    const notes = [369.99, 440.0, 587.33, 659.25, 739.99, 880.0, 1174.66, 1479.98];
    notes.forEach((f, i) => playBell(f, 0.08, 1.9, i * 0.085, i > 4 ? 'triangle' : 'sine'));
  }

  function playEvoFizzle() {
    const a = getAudio();
    if (!a) return;
    try {
      const { ctx: c } = a;
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(145, t + 0.42);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      o.connect(g);
      g.connect(c.destination);
      o.start(t);
      o.stop(t + 0.48);
    } catch {}
  }

  function playCityUpgradeFanfare(newLv) {
    const base = newLv >= 3 ? [293.66, 440, 587.33, 739.99, 880, 1174.66, 1479.98] : [329.63, 440, 587.33, 739.99, 987.77];
    base.forEach((f, i) => playBell(f, 0.078, 2.0, i * 0.08));
  }

  function playBossClashSfx(endingId) {
    // Opening impact rumble + charge
    playBell(146.83, 0.09, 1.1, 0, 'sawtooth');
    playBell(220.0, 0.07, 1.2, 0.25, 'triangle');
    playBell(329.63, 0.075, 1.3, 0.65, 'triangle');
    playBell(440.0, 0.07, 1.2, 1.15, 'sine');
    // Climax cue at ~2.25s
    if (endingId === 'UR' || endingId === 'SSR') {
      [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((f, i) => playBell(f, 0.085, 2.2, 2.2 + i * 0.08));
    } else if (endingId === 'SR') {
      playBell(196.0, 0.09, 0.5, 2.25, 'sawtooth'); // Cat bonk thud!
      [440, 587.33, 739.99, 880].forEach((f, i) => playBell(f, 0.075, 1.6, 2.45 + i * 0.09));
    } else {
      playBell(329.63, 0.06, 0.5, 2.25, 'triangle');
      playBell(246.94, 0.06, 0.6, 2.45, 'triangle');
      playBell(196.0, 0.065, 0.8, 2.65, 'triangle');
    }
  }

  // =========================================================================
  // 4. LOCAL RECORD (Pure Numeric Only — 100% Compliant!)
  // =========================================================================

  function loadRecord() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
  }
  function saveRecord(totalPower, endingId) {
    const r = loadRecord();
    r.plays = (r.plays || 0) + 1;
    r.bestPower = Math.max(r.bestPower || 0, totalPower);
    if (!r.bestTier || BOSS_ENDINGS.findIndex(e => e.id === endingId) < BOSS_ENDINGS.findIndex(e => e.id === r.bestTier)) {
      r.bestTier = endingId;
    }
    try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch {}
  }

  // =========================================================================
  // 5. MOUNT MOBILE-FIRST DOM (.sd-*)
  // =========================================================================

  host.innerHTML = `
    <div class="sd-root">
      <header class="sd-topbar">
        <div class="sd-top-left">
          <div class="sd-brand">
            <span class="sd-orb-dot" aria-hidden="true"></span>
            <span class="sd-brand-title">云海漫游 · 极光进化</span>
          </div>
          <div class="sd-city-picker">
            <select id="sd-city-select" class="sd-city-select" aria-label="选择本局舞台城市">
              ${CITIES.map((c, i) => `<option value="${i}">${c.icon} ${c.short}</option>`).join('')}
            </select>
            <span class="sd-city-caret" aria-hidden="true">▾</span>
          </div>
        </div>
        <div class="sd-top-badges">
          <span class="sd-stat-pill is-evo" id="sd-pill-evo" title="当前进化形态与形态战力">
            <strong>Lv.1</strong><span>光虫</span>
          </span>
          <span class="sd-stat-pill is-city" id="sd-pill-city" title="当前城市觉醒档位">
            <strong>城Lv.0</strong>
          </span>
          <span class="sd-stat-pill is-power" id="sd-pill-power" title="总战力 = 形态 + 城建 + 倔强经验">
            <span>战力</span><strong>15</strong>
          </span>
          <button type="button" id="sd-sfx-btn" class="sd-tool-btn is-on" aria-label="音效开关">🎵<span class="sd-hide-sm"> 钟琴</span></button>
          <button type="button" id="sd-restart-btn" class="sd-tool-btn" aria-label="重新开局">↺<span class="sd-hide-sm"> 重开</span></button>
        </div>
      </header>

      <div class="sd-stage-shell">
        <div class="sd-canvas-wrap" id="sd-canvas-wrap">
          <canvas id="sd-canvas" class="sd-canvas"></canvas>

          <div class="sd-hud-top" id="sd-hud-top">
            <div class="sd-evo-meter" id="sd-evo-meter">
              <span class="sd-evo-label" id="sd-evo-label">✨进化</span>
              <div class="sd-evo-track"><div class="sd-evo-fill" id="sd-evo-fill"></div></div>
              <span class="sd-evo-num" id="sd-evo-num">0/6</span>
            </div>
            <div class="sd-hud-right">
              <span class="sd-timer-pill" id="sd-timer-pill">⏱ 90s</span>
              <button type="button" id="sd-view-card-btn" class="sd-hud-mini-btn" hidden>🖼️<span class="sd-hide-sm"> 明信片</span></button>
            </div>
          </div>

          <div class="sd-hud-bottom" id="sd-hud-bottom">
            <button type="button" id="sd-call-btn" class="sd-call-btn">✨ 鸣叫吸星</button>
            <div class="sd-control-hint" id="sd-control-hint">单指滑动吃小金光触发进化 · 触碰青金「秘境星灯」升级城市！</div>
            <button type="button" id="sd-boss-btn" class="sd-boss-btn">⚔️ 迎接终局 Boss</button>
          </div>

          <div id="sd-toast" class="sd-toast" hidden></div>

          <div id="sd-cover" class="sd-cover">
            <div class="sd-cover-card">
              <div class="sd-cover-kicker">SKY DRIFT · 极光进化 × 终局 Boss 版</div>
              <h2>选一座心仪远方 · 吸星五阶进化<br/>携满级秘境迎战「周一暗影巨兽」</h2>
              <p class="sd-cover-desc">单指滑翔吃小金光拖出长长星光尾链，满能量触发【进化试炼】从萤火光虫一路蜕变为六翼究极体（附 8.7kg 蓝猫守护神！）；追逐青金「秘境星灯」把本城从 Lv.0 升级至 Lv.3 神迹圣域，决战周一 Boss！</p>
              <div class="sd-cover-cities" id="sd-cover-cities">
                ${CITIES.map((c, i) => `
                  <button type="button" class="sd-cover-city-btn${i === 0 ? ' is-picked' : ''}" data-city="${i}">
                    <span class="sd-cover-city-thumb"><img src="${c.postcard}" alt="${c.short}" style="object-position:${c.objPos}" loading="lazy" /></span>
                    <strong>${c.icon} ${c.short}</strong>
                    <small>${c.ultName}</small>
                  </button>
                `).join('')}
              </div>
              <button type="button" id="sd-start-btn" class="sd-primary-btn">✨ 选定「班夫雪峰」· 启程进化</button>
            </div>
          </div>

          <div id="sd-quiz-modal" class="sd-modal" hidden role="dialog" aria-modal="true"></div>
          <div id="sd-postcard-modal" class="sd-modal sd-postcard-modal" hidden role="dialog" aria-modal="true"></div>
          <div id="sd-ending-modal" class="sd-modal sd-ending-modal" hidden role="dialog" aria-modal="true"></div>
        </div>

        <nav class="sd-city-strip" id="sd-city-strip" aria-label="5 座阿蓝实景城快捷切换"></nav>
      </div>
    </div>
  `;

  // =========================================================================
  // 6. DOM REFS & CORE STATE
  // =========================================================================

  const wrap = document.getElementById('sd-canvas-wrap');
  const canvas = document.getElementById('sd-canvas');
  const ctx = canvas.getContext('2d');
  const coverEl = document.getElementById('sd-cover');
  const quizModal = document.getElementById('sd-quiz-modal');
  const postcardModal = document.getElementById('sd-postcard-modal');
  const endingModal = document.getElementById('sd-ending-modal');
  const toastEl = document.getElementById('sd-toast');
  const citySelect = document.getElementById('sd-city-select');
  const cityStripEl = document.getElementById('sd-city-strip');
  const hudTopEl = document.getElementById('sd-hud-top');
  const hudBottomEl = document.getElementById('sd-hud-bottom');

  let W = 800;
  let H = 450;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  // Modes: 'cover' | 'gliding' | 'quiz' | 'evolving' | 'postcard' | 'boss' | 'ending'
  let mode = 'cover';
  let cityIdx = 0;
  let time = 0;
  let scrollX = 0;
  let lastTs = 0;
  let rafId = null;
  let toastTimer = null;

  // Exploration & Progression State
  let timeLeft = EXPLORE_DURATION;
  let evoStage = 0; // 0..4 => Lv.1..Lv.5
  let evoEnergy = 0; // orbs eaten toward next evolution
  let totalOrbsEaten = 0;
  let chimeCombo = 0;
  let gritPower = 0; // +4 per missed evolution quiz (never downgrades!)
  let evoQuizDeck = [];
  let activeQuiz = null; // { type: 'evo'|'city', data, opts }
  let pendingBossAuto = false;

  // Per-city state (Lv.0..Lv.3)
  let cityState = CITIES.map(() => ({ level: 0, envVis: 0, mistakes: 0, quizTried: [false, false, false] }));

  // Digimon 1.25s Flash Evolution Animation State
  let evoAnim = null;

  // 3.5s Cinematic Boss Battle State
  let bossAnim = null;

  // Player & Snake-Style Starlight Tail
  const MAX_TAIL_NODES = 28;
  const player = {
    x: 160,
    y: 200,
    vx: 0,
    vy: 0,
    tx: 160,
    ty: 200,
    flap: 0,
    glow: 1,
    eatPulse: 0,
    ahogeTimer: 0, // comical crooked ahoge + '?' after wrong evo quiz
    autoToLantern: false,
  };
  const tail = Array.from({ length: MAX_TAIL_NODES }, () => ({ x: 160, y: 200 }));

  // Large Floating City Sanctum Star-Lantern (Type B Quiz trigger)
  const cityLantern = {
    x: 620,
    y: 165,
    targetX: 600,
    targetY: 165,
    pulse: 0,
    cooldown: 0,
    guideBeam: 0,
    fleeTimer: 0,
  };

  // World Entities
  let stars = [];
  let clouds = [];
  let starOrbs = [];
  let weather = [];
  let ripples = [];
  let sparks = [];
  let fireworks = [];
  let shootingStars = [];
  let spiritFlock = [];
  let seineBoats = [];
  let skyWave = null;
  let stormCloud = null;

  const pointer = { down: false, lastTapTs: 0, lastTapX: 0, lastTapY: 0 };
  const keys = new Set();

  // =========================================================================
  // 7. COMPUTED POWER, TIER & DECK HELPERS
  // =========================================================================

  const getCurrentForm = () => EVO_FORMS[clamp(evoStage, 0, EVO_FORMS.length - 1)];
  const getCurrentCity = () => CITIES[clamp(cityIdx, 0, CITIES.length - 1)];
  const getCurrentCityState = () => cityState[clamp(cityIdx, 0, CITIES.length - 1)];
  const getEvoPower = () => getCurrentForm().power;
  const getCityPower = () => CITY_LEVEL_META[clamp(getCurrentCityState().level, 0, 3)].power;
  const getTotalPower = () => getEvoPower() + getCityPower() + gritPower;
  const getActiveTailLen = () => {
    const base = getCurrentForm().tailLen;
    const extra = Math.min(8, Math.floor(totalOrbsEaten / 3));
    return clamp(base + extra, 3, MAX_TAIL_NODES - 1);
  };
  const getEndingForPower = power => BOSS_ENDINGS.find(e => power >= e.minPower) || BOSS_ENDINGS[BOSS_ENDINGS.length - 1];

  function nextEvoQuiz() {
    if (evoQuizDeck.length === 0) {
      evoQuizDeck = [...EVO_QUIZZES].sort(() => Math.random() - 0.5);
    }
    return evoQuizDeck.pop();
  }

  function shuffleOpts(opts) {
    return [...opts].sort(() => Math.random() - 0.5);
  }

  // =========================================================================
  // 8. PROCEDURAL WORLD SEEDING & PARTICLES
  // =========================================================================

  function initStaticBackdrop() {
    stars = Array.from({ length: 130 }, (_, i) => ({
      nx: ((i * 73.137 + 11.3) % 100) / 100,
      ny: ((i * 41.791 + 5.7) % 66) / 100,
      r: i % 9 === 0 ? 2.1 : (i % 3 === 0 ? 1.35 : 0.85),
      phase: i * 1.17,
      speed: 1.4 + (i % 5) * 0.45,
      warm: i % 7 === 0,
    }));
    clouds = Array.from({ length: 10 }, (_, i) => ({
      x: (i / 10) * 1100,
      yFrac: 0.48 + (i % 3) * 0.075,
      rx: 66 + (i % 4) * 28,
      ry: 19 + (i % 3) * 8,
      puffs: 3 + (i % 3),
    }));
    seineBoats = Array.from({ length: 3 }, (_, i) => ({
      x: 120 + i * 280,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 22 + i * 8,
      yOff: 18 + i * 15,
    }));
  }

  function spawnOneOrb(xOverride) {
    const waterY = H * 0.76;
    return {
      x: xOverride !== undefined ? xOverride : W + 24 + Math.random() * 140,
      y: clamp(H * (0.14 + Math.random() * 0.52), 42, waterY - 34),
      vx: -34 - Math.random() * 28,
      ph: Math.random() * Math.PI * 2,
      mag: false,
      r: 5 + Math.random() * 2.2,
    };
  }

  function resetSkyEntities() {
    starOrbs = Array.from({ length: 10 }, (_, i) => spawnOneOrb(W * (0.38 + (i / 10) * 0.88)));
    weather = Array.from({ length: 54 }, (_, i) => ({
      x: Math.random() * Math.max(W, 600),
      y: Math.random() * Math.max(H * 0.78, 320),
      r: 1.6 + Math.random() * 3.4,
      vx: -20 - Math.random() * 34,
      vy: 15 + Math.random() * 32,
      ph: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.8,
      depth: i % 3,
      hueIdx: i % 4,
    }));
    spiritFlock = Array.from({ length: 7 }, (_, i) => ({
      x: -40 - i * 58,
      y: H * (0.16 + (i % 3) * 0.11),
      ph: i * 1.15,
      speed: 62 + i * 8,
    }));
    shootingStars = [];
    fireworks = [];
    sparks = [];
    ripples = [];
    stormCloud = null;
  }

  function relocateCityLantern(immediate = false) {
    const waterY = H * 0.76;
    const tx = clamp(W * (0.56 + Math.random() * 0.30), W * 0.48, W - 56);
    const ty = clamp(H * (0.20 + Math.random() * 0.36), 58, waterY - 62);
    cityLantern.targetX = tx;
    cityLantern.targetY = ty;
    if (immediate) {
      cityLantern.x = W + 64;
      cityLantern.y = ty;
    }
  }

  function spawnSparkBurst(x, y, count, colorList, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.38;
      const spd = (36 + Math.random() * 120) * speedScale;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.65 + Math.random() * 0.7,
        maxLife: 1.35,
        r: 1.5 + Math.random() * 2.7,
        color: colorList[i % colorList.length],
      });
    }
  }

  function showToast(msg, variant = 'normal', duration = 3800) {
    toastEl.textContent = msg;
    toastEl.classList.remove('is-soft-wrong', 'is-evo');
    if (variant === 'wrong') toastEl.classList.add('is-soft-wrong');
    else if (variant === 'evo') toastEl.classList.add('is-evo');
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, duration);
  }

  // =========================================================================
  // 9. UI / HUD SYNC
  // =========================================================================

  function renderCityStrip() {
    cityStripEl.innerHTML = CITIES.map((c, i) => {
      const st = cityState[i];
      const meta = CITY_LEVEL_META[st.level];
      const cls = [
        'sd-city-cap',
        i === cityIdx ? 'is-active' : '',
        st.level >= 3 ? 'is-max' : '',
      ].filter(Boolean).join(' ');
      const thumb = st.level >= 1
        ? `<img src="${c.postcard}" alt="${c.short}" style="object-position:${c.objPos}" loading="lazy" />`
        : `<span>${c.icon}</span>`;
      return `
        <button type="button" class="${cls}" data-cidx="${i}" title="切换到 ${c.name}">
          <span class="sd-cap-thumb">${thumb}</span>
          <span class="sd-cap-meta">
            <strong>${c.short}</strong>
            <small>Lv.${st.level} ${meta.name}${st.level >= 3 ? ' 👑' : ''}</small>
          </span>
        </button>
      `;
    }).join('');

    cityStripEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cidx);
        selectCity(idx, true);
      });
    });
  }

  function updateHud() {
    const form = getCurrentForm();
    const city = getCurrentCity();
    const cst = getCurrentCityState();
    const totalPower = getTotalPower();

    // Top bar pills
    citySelect.value = String(cityIdx);
    document.getElementById('sd-pill-evo').innerHTML = `<strong>Lv.${form.lv}</strong><span>${form.short}</span>`;
    document.getElementById('sd-pill-city').innerHTML = `<strong>城Lv.${cst.level}</strong>`;
    document.getElementById('sd-pill-power').innerHTML = `<span>战力</span><strong>${totalPower}</strong>`;

    // Cover selected city sync
    document.querySelectorAll('.sd-cover-city-btn').forEach(b => {
      b.classList.toggle('is-picked', Number(b.dataset.city) === cityIdx);
    });
    const startBtn = document.getElementById('sd-start-btn');
    if (startBtn) startBtn.textContent = `✨ 选定「${city.short}」· 启程进化`;

    // In-stage Evolution Energy Meter
    const evoLabel = document.getElementById('sd-evo-label');
    const evoFill = document.getElementById('sd-evo-fill');
    const evoNum = document.getElementById('sd-evo-num');
    if (evoStage >= EVO_FORMS.length - 1) {
      evoLabel.textContent = '👑究极体';
      evoFill.style.width = '100%';
      evoNum.textContent = `战力${totalPower}`;
    } else {
      const need = form.needOrbs;
      const pct = clamp((evoEnergy / need) * 100, 0, 100);
      evoLabel.textContent = '✨进化';
      evoFill.style.width = `${pct.toFixed(1)}%`;
      evoNum.textContent = `${Math.round(pct)}%`;
    }

    // Countdown Timer Pill
    const timerPill = document.getElementById('sd-timer-pill');
    const sec = Math.max(0, Math.ceil(timeLeft));
    timerPill.textContent = `⏱ ${sec}s`;
    timerPill.classList.toggle('is-urgent', sec <= 15);

    // Postcard quick preview button (available once city reaches Lv.1+)
    const cardBtn = document.getElementById('sd-view-card-btn');
    cardBtn.hidden = cst.level < 1 || mode === 'boss' || mode === 'cover';

    // Boss button pulse readiness
    const bossBtn = document.getElementById('sd-boss-btn');
    const readyForBoss = totalPower >= 115 || timeLeft <= 12 || (evoStage >= 3 && cst.level >= 2);
    bossBtn.classList.toggle('is-ready', readyForBoss);
    bossBtn.textContent = readyForBoss ? '⚔️ 决战终局 Boss!' : '⚔️ 迎接终局 Boss';

    // Hide standard HUD controls during Boss cinema so battle takes center stage
    const hideHud = mode === 'boss' || mode === 'evolving';
    hudTopEl.style.opacity = hideHud ? '0' : '1';
    hudBottomEl.style.opacity = hideHud ? '0' : '1';
    hudBottomEl.style.pointerEvents = hideHud ? 'none' : '';

    // Desktop hint text
    const hintEl = document.getElementById('sd-control-hint');
    if (evoStage >= 4 && cst.level >= 3) {
      hintEl.textContent = `👑 六翼究极体 + ${city.short} Lv.3 满级圣域（战力 ${totalPower}）！立即迎战终局 Boss！`;
    } else if (cst.level >= 3) {
      hintEl.textContent = `🏛️ ${city.short}已达 Lv.3 秘境神迹 (+45)！继续吃小金光冲刺下一阶进化！`;
    } else {
      hintEl.textContent = `吃小金光充能进化 · 追逐青金「秘境星灯」将${city.short}升至 Lv.${cst.level + 1}！`;
    }

    renderCityStrip();
  }

  // =========================================================================
  // 10. CORE GAMEPLAY FLOW: CITY SELECT, RESONANCE, QUIZZES, EVOLVE, BOSS
  // =========================================================================

  function closeAllModals() {
    quizModal.hidden = true;
    postcardModal.hidden = true;
    endingModal.hidden = true;
    quizModal.classList.remove('is-evo-quiz', 'is-city-quiz');
    activeQuiz = null;
  }

  function selectCity(idx, switchLive = false) {
    const nextIdx = clamp(idx, 0, CITIES.length - 1);
    cityIdx = nextIdx;
    if (mode === 'cover') {
      updateHud();
      return;
    }
    if (mode === 'boss' || mode === 'ending' || mode === 'evolving') return;
    if (switchLive) {
      closeAllModals();
      mode = 'gliding';
      relocateCityLantern(true);
      cityLantern.cooldown = 0.6;
      const c = getCurrentCity();
      const st = getCurrentCityState();
      showToast(`${c.icon} 已切换舞台：${c.name}（当前 Lv.${st.level} ${CITY_LEVEL_META[st.level].name}）`, 'normal', 2600);
      playResonanceChord(cityIdx);
      updateHud();
    }
  }

  function startRun() {
    closeAllModals();
    resize();
    coverEl.hidden = true;
    mode = 'gliding';
    timeLeft = EXPLORE_DURATION;
    pendingBossAuto = false;

    player.x = clamp(W * 0.24, 56, 175);
    player.y = H * 0.44;
    player.tx = player.x;
    player.ty = player.y;
    player.vx = 0;
    player.vy = 0;
    player.ahogeTimer = 0;
    player.autoToLantern = false;
    tail.forEach((n, i) => { n.x = player.x - i * 6; n.y = player.y; });

    // Start fresh at Lv.0 dusk mist when launching run so Lv.0->Lv.3 growth feels magical!
    cityState.forEach(s => { s.envVis = s.level; });
    resetSkyEntities();
    relocateCityLantern(true);
    cityLantern.cooldown = 0.8;
    triggerResonance(true);
    updateHud();
    const c = getCurrentCity();
    showToast(`${c.icon} 欢迎来到${c.short}！单指滑动吸小金光进化，碰青金星灯升级城市！`, 'normal', 3600);
    ensureLoop();
  }

  function resetAll() {
    closeAllModals();
    evoStage = 0;
    evoEnergy = 0;
    totalOrbsEaten = 0;
    chimeCombo = 0;
    gritPower = 0;
    evoQuizDeck = [];
    evoAnim = null;
    bossAnim = null;
    skyWave = null;
    stormCloud = null;
    cityState = CITIES.map(() => ({ level: 0, envVis: 0, mistakes: 0, quizTried: [false, false, false] }));
    timeLeft = EXPLORE_DURATION;
    pendingBossAuto = false;
    coverEl.hidden = false;
    mode = 'cover';
    // Start fresh at Lv.0 dusk mist when launching run so Lv.0->Lv.3 growth feels magical!
    cityState.forEach(s => { s.envVis = s.level; });
    resetSkyEntities();
    updateHud();
    ensureLoop();
  }

  function triggerResonance(quiet = false) {
    if (mode === 'cover') {
      startRun();
      return;
    }
    if (mode !== 'gliding') return;

    const form = getCurrentForm();
    player.flap = 1.0;
    player.glow = 2.0;
    player.vy -= 36;

    const cols = ['rgba(255, 240, 178, 0.95)', 'rgba(250, 204, 108, 0.72)', 'rgba(94, 234, 212, 0.65)'];
    cols.forEach((col, i) => {
      ripples.push({
        x: player.x,
        y: player.y,
        r: 8,
        maxR: Math.max(W * 0.36, 170) + i * 36,
        delay: i * 0.075,
        alpha: 0.94 - i * 0.14,
        color: col,
        width: 2.8 - i * 0.5,
      });
    });

    spawnSparkBurst(player.x, player.y, 12, ['#fff8dc', '#fde08d', '#5eead4'], 0.85);
    if (!quiet) playResonanceChord(cityIdx);
    else playBell(SCALE[3 + (cityIdx % 4)], 0.065, 1.3, 0);

    // Magnetize nearby small starlight dews only on intentional call (not silent start flourish)
    if (!quiet) {
      const pullR = Math.max(W * 0.48, 210) + form.magBonus + Math.min(totalOrbsEaten * 2.5, 65);
      starOrbs.forEach(o => {
        if (Math.hypot(o.x - player.x, o.y - player.y) < pullR) o.mag = true;
      });
    }

    // City Sanctum Lantern sends back a guiding teal pulse if city < Lv.3
    if (getCurrentCityState().level < 3) {
      cityLantern.pulse = 1.0;
      cityLantern.guideBeam = 1.0;
      ripples.push({
        x: cityLantern.x,
        y: cityLantern.y,
        r: 8,
        maxR: 110,
        delay: 0.14,
        alpha: 0.85,
        color: 'rgba(94, 234, 212, 0.88)',
        width: 2.1,
      });
    }
  }

  // ---- Type A: Evolution Trial Modal ----
  function openEvoQuizModal() {
    if (evoStage >= EVO_FORMS.length - 1 || mode !== 'gliding') return;
    mode = 'quiz';
    keys.clear();
    pointer.down = false;
    player.autoToLantern = false;

    const curForm = getCurrentForm();
    const nextForm = EVO_FORMS[evoStage + 1];
    const qData = nextEvoQuiz();
    const opts = shuffleOpts(qData.opts);
    activeQuiz = { type: 'evo', data: qData, opts };

    playBell(587.33, 0.07, 1.2, 0);
    playBell(880.0, 0.06, 1.3, 0.08);

    quizModal.classList.remove('is-city-quiz');
    quizModal.classList.add('is-evo-quiz');
    quizModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">✨ 进化试炼 · ${qData.tag}</span>
        <button type="button" class="sd-m-close" id="sd-q-close" aria-label="暂缓进化">×</button>
      </div>
      <h3>星光充能 100%！准备形态进化！</h3>
      <div class="sd-upgrade-banner">
        <span>${curForm.icon} Lv.${curForm.lv} ${curForm.name} (${curForm.power})</span>
        <strong>➔ ${nextForm.icon} Lv.${nextForm.lv} ${nextForm.name} (${nextForm.power})</strong>
      </div>
      <p class="sd-m-q">${qData.q}</p>
      <div class="sd-opts" id="sd-q-opts">
        ${opts.map((o, i) => `<button type="button" class="sd-opt-btn" data-oi="${i}">${o.t}</button>`).join('')}
      </div>
    `;
    quizModal.hidden = false;

    document.getElementById('sd-q-close')?.addEventListener('click', () => {
      // Gently refund to need-1 so player can keep flying and trigger again anytime
      evoEnergy = Math.max(0, curForm.needOrbs - 1);
      closeAllModals();
      mode = 'gliding';
      updateHud();
    });

    quizModal.querySelectorAll('.sd-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = opts[Number(btn.dataset.oi)];
        if (chosen.ok) {
          startDigimonEvolution();
        } else {
          handleEvoQuizWrong(chosen.roast);
        }
      });
    });
  }

  function startDigimonEvolution() {
    closeAllModals();
    const fromStage = evoStage;
    const toStage = Math.min(EVO_FORMS.length - 1, evoStage + 1);
    mode = 'evolving';
    evoAnim = {
      t: 0,
      dur: 1.25,
      fromStage,
      toStage,
      switched: false,
      oldPower: EVO_FORMS[fromStage].power,
    };
    playEvoFanfare();
    updateHud();
  }

  function handleEvoQuizWrong(roast) {
    // NEVER downgrade! Refund 55% energy + grant +4 grit power + comical ahoge & '?'!
    const curForm = getCurrentForm();
    const need = curForm.needOrbs || 6;
    const refund = Number((need * 0.55).toFixed(2));
    const remain = Math.max(1, Math.ceil(need - refund));
    evoEnergy = refund;
    gritPower += 4;
    player.ahogeTimer = 5.0;

    playEvoFizzle();
    spawnSparkBurst(player.x, player.y, 16, ['#93c5fd', '#cbd5e1', '#fde68a'], 0.9);

    quizModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">💨 进化闪光「噗嗤」泄气啦！</span>
        <button type="button" class="sd-m-close" id="sd-q-ok-close" aria-label="返回云海">×</button>
      </div>
      <h3>放心！形态绝不降级～</h3>
      <div class="sd-roast-box is-evo-keep">
        <strong>🛡️ 保留 Lv.${curForm.lv} ${curForm.name} · 能量返还 55% · 倔强经验 +4 战力！</strong>
        ${roast}
      </div>
      <p class="sd-m-q" style="font-size:12.5px;color:#cbd5e1">再吃 <strong>${remain}</strong> 颗小金光就能立刻二次冲刺进化！</p>
      <div class="sd-modal-acts">
        <button type="button" class="sd-primary-btn" id="sd-q-resume">✨ 收下 +4 倔强战力 · 返回吸星！</button>
      </div>
    `;

    const back = () => {
      closeAllModals();
      mode = 'gliding';
      updateHud();
      showToast(`💨 噗嗤！保留 Lv.${curForm.lv} 不降级，返还 55% 能量 +4 倔强战力！`, 'wrong', 3400);
      if (pendingBossAuto) startBossCinematic();
    };
    document.getElementById('sd-q-ok-close')?.addEventListener('click', back);
    document.getElementById('sd-q-resume')?.addEventListener('click', back);
  }

  // ---- Type B: City Sanctum Upgrade Modal ----
  function openCityQuizModal() {
    const city = getCurrentCity();
    const cst = getCurrentCityState();
    if (cst.level >= 3 || mode !== 'gliding') return;

    mode = 'quiz';
    keys.clear();
    pointer.down = false;
    player.autoToLantern = false;

    const qData = city.quizzes[cst.level];
    const opts = shuffleOpts(qData.opts);
    const curMeta = CITY_LEVEL_META[cst.level];
    const nextMeta = CITY_LEVEL_META[cst.level + 1];
    activeQuiz = { type: 'city', data: qData, opts };

    playBell(493.88, 0.07, 1.1, 0);
    playBell(739.99, 0.06, 1.3, 0.09);

    quizModal.classList.remove('is-evo-quiz');
    quizModal.classList.add('is-city-quiz');
    quizModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">🏛️ 城建秘境试炼 · ${city.icon} ${city.short}</span>
        <button type="button" class="sd-m-close" id="sd-cq-close" aria-label="稍后再试">×</button>
      </div>
      <h3>${qData.lvLabel}</h3>
      <div class="sd-upgrade-banner">
        <span>Lv.${curMeta.lv} ${curMeta.name} (+${curMeta.power})</span>
        <strong>➔ Lv.${nextMeta.lv} ${nextMeta.name} (+${nextMeta.power} 战力)</strong>
      </div>
      <p class="sd-m-q">${qData.q}</p>
      <div class="sd-opts" id="sd-cq-opts">
        ${opts.map((o, i) => `<button type="button" class="sd-opt-btn" data-oi="${i}">${o.t}</button>`).join('')}
      </div>
    `;
    quizModal.hidden = false;

    document.getElementById('sd-cq-close')?.addEventListener('click', () => {
      closeAllModals();
      mode = 'gliding';
      cityLantern.cooldown = 1.8;
      player.tx = clamp(cityLantern.x - 110, 60, W * 0.55);
    });

    quizModal.querySelectorAll('.sd-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = opts[Number(btn.dataset.oi)];
        if (chosen.ok) {
          handleCityUpgradeSuccess(qData);
        } else {
          handleCityQuizWrong(chosen.roast);
        }
      });
    });
  }

  function handleCityUpgradeSuccess(qData) {
    const city = getCurrentCity();
    const cst = getCurrentCityState();
    cst.level = Math.min(3, cst.level + 1);

    closeAllModals();
    mode = 'gliding';

    // Full-sky teal-gold awakening wave!
    skyWave = {
      x: cityLantern.x,
      y: cityLantern.y,
      r: 14,
      maxR: Math.hypot(W, H) * 1.15,
      lv: cst.level,
    };
    player.flap = 1.2;
    player.glow = 2.3;
    playCityUpgradeFanfare(cst.level);
    showToast(qData.toast, 'evo', 4200);

    // Celebratory fireworks & sparks
    const fwCols = ['#5eead4', '#fde047', '#fb7185', '#93c5fd', '#ffffff'];
    for (let k = 0; k < (cst.level >= 3 ? 7 : 4); k++) {
      fireworks.push({
        x: W * (0.14 + k * (0.72 / Math.max(1, cst.level >= 3 ? 6 : 3))),
        y: H * (0.14 + (k % 2) * 0.14),
        maxR: 42 + Math.random() * 34,
        life: 1.5 + k * 0.12,
        maxLife: 1.6,
        color: fwCols[k % fwCols.length],
      });
    }
    spawnSparkBurst(cityLantern.x, cityLantern.y, 26, ['#5eead4', '#fde047', '#fff8dc'], 1.4);

    // Move City Sanctum Lantern to a new scenic spot for next level
    if (cst.level < 3) {
      relocateCityLantern(false);
      cityLantern.cooldown = 1.6;
    }
    updateHud();
    if (pendingBossAuto) {
      setTimeout(() => { if (mode === 'gliding') startBossCinematic(); }, 950);
    }
  }

  function handleCityQuizWrong(roast) {
    const cst = getCurrentCityState();
    cst.mistakes += 1;
    playEvoFizzle();

    // Playful mischievous raincloud drifts across the sky!
    stormCloud = {
      x: W + 90,
      y: H * 0.22,
      vx: -235,
      life: 3.4,
    };

    quizModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">🌦️ 调皮乌云掠过天空</span>
        <button type="button" class="sd-m-close" id="sd-cq-back" aria-label="继续追星灯">×</button>
      </div>
      <h3>差点就猜中啦！星灯飞去别处等你～</h3>
      <div class="sd-roast-box">
        <strong>☁️ 阿蓝的幕后提示：</strong>
        ${roast}
      </div>
      <div class="sd-modal-acts">
        <button type="button" class="sd-primary-btn" id="sd-cq-chase">🏃 稍后再追秘境星灯</button>
      </div>
    `;

    const back = () => {
      closeAllModals();
      mode = 'gliding';
      relocateCityLantern(false);
      cityLantern.cooldown = 2.8;
      cityLantern.fleeTimer = 1.5;
      updateHud();
      showToast('🌦️ 调皮乌云掠过！秘境星灯飞去别处啦，稍后可以继续追逐升级～', 'wrong', 3200);
      if (pendingBossAuto) startBossCinematic();
    };
    document.getElementById('sd-cq-back')?.addEventListener('click', back);
    document.getElementById('sd-cq-chase')?.addEventListener('click', back);
  }

  // ---- City Real Postcard Preview Modal ----
  function openPostcardModal() {
    const city = getCurrentCity();
    const cst = getCurrentCityState();
    if (cst.level < 1) return;
    mode = 'postcard';
    keys.clear();
    pointer.down = false;

    const meta = CITY_LEVEL_META[cst.level];
    postcardModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">${city.icon} 阿蓝实拍明信片 · ${city.visited}</span>
        <button type="button" class="sd-m-close" id="sd-pc-close" aria-label="关闭">×</button>
      </div>
      <h3>${city.name}</h3>
      <div class="sd-pc-frame">
        <img src="${city.postcard}" alt="${city.caption}" style="object-position:${city.objPos}" />
        <div class="sd-pc-meta">
          <span>${city.caption}</span>
          <span class="sd-pc-stamp">${meta.badge} (+${meta.power})</span>
        </div>
      </div>
      <div class="sd-pc-essay">
        <strong>阿蓝随笔：</strong>${city.essay}
      </div>
      <div class="sd-modal-acts">
        <button type="button" class="sd-primary-btn" id="sd-pc-ok">✨ 回到云海继续进化</button>
      </div>
    `;
    postcardModal.hidden = false;
    const closePc = () => {
      postcardModal.hidden = true;
      mode = 'gliding';
      updateHud();
    };
    document.getElementById('sd-pc-close')?.addEventListener('click', closePc);
    document.getElementById('sd-pc-ok')?.addEventListener('click', closePc);
  }

  // ---- 3.5-Second Cinematic Boss Beam Clash! ----
  function startBossCinematic() {
    if (mode === 'boss' || mode === 'ending') return;
    closeAllModals();
    coverEl.hidden = true;
    keys.clear();
    pointer.down = false;
    pendingBossAuto = false;

    const totalPower = getTotalPower();
    const ending = getEndingForPower(totalPower);
    const city = getCurrentCity();
    const form = getCurrentForm();

    mode = 'boss';
    bossAnim = {
      t: 0,
      dur: 3.5,
      totalPower,
      evoPower: getEvoPower(),
      cityPower: getCityPower(),
      gritPower,
      ending,
      city,
      form,
      cityLevel: getCurrentCityState().level,
      catDropY: -80,
      teeth: [
        { x: 0, y: 0, vx: -120, vy: -190, rot: 0 },
        { x: 0, y: 0, vx: -85, vy: -220, rot: 0 },
      ],
      bullets: Array.from({ length: 14 }, (_, i) => ({
        txt: ['99+', '早会', '@所有人', '在吗', '周报', '99+', '急!'][i % 7],
        phase: i * 0.48,
        yOff: ((i % 5) - 2) * 18,
      })),
    };

    playBossClashSfx(ending.id);
    toastEl.hidden = true;
    updateHud();
    ensureLoop();
  }

  function openEndingModal() {
    const ba = bossAnim;
    if (!ba) return;
    mode = 'ending';
    saveRecord(ba.totalPower, ba.ending.id);

    const end = ba.ending;
    const city = ba.city;
    const form = ba.form;
    const cityMeta = CITY_LEVEL_META[ba.cityLevel];

    endingModal.innerHTML = `
      <div class="sd-m-head">
        <span class="sd-m-kicker">⚔️ 终局 Boss 战报 · ${city.icon} ${city.short} Lv.${ba.cityLevel}</span>
        <button type="button" class="sd-m-close" id="sd-end-close" aria-label="再玩一局">×</button>
      </div>
      <div class="sd-tier-badge ${end.cls}">${end.badge}</div>
      <h3>${end.title}</h3>
      <p class="sd-end-story">${end.story}</p>

      <div class="sd-power-row">
        <div class="sd-power-card">
          <b>${ba.evoPower}</b>
          <span>${form.icon} Lv.${form.lv} ${form.short}</span>
        </div>
        <div class="sd-power-card">
          <b>+${ba.cityPower}</b>
          <span>${city.icon} 城Lv.${ba.cityLevel} ${cityMeta.name}</span>
        </div>
        <div class="sd-power-card">
          <b>+${ba.gritPower}</b>
          <span>💪 倔强经验</span>
        </div>
        <div class="sd-power-card is-total">
          <b>${ba.totalPower}</b>
          <span>⚔️ 总战力</span>
        </div>
      </div>

      <div class="sd-rank-board">
        <div class="sd-rank-headline">
          <span>🏆 你的本次战力 ${ba.totalPower} · 击败了 ${end.beatPct}% 的访客！</span>
          <small>纯数字阶梯分布 · 零昵称本地结算</small>
        </div>
        <div class="sd-ladder">
          ${BOSS_ENDINGS.map(t => `
            <div class="sd-ladder-row${t.id === end.id ? ' is-me' : ''}">
              <span>${t.ladderLabel}</span>
              <div class="sd-ladder-bar"><div class="sd-ladder-fill" style="width:${clamp(t.ladderShare * 3.6, 12, 100)}%"></div></div>
              <span class="sd-ladder-pct">${t.id === end.id ? '◄ 你' : `${t.ladderShare}%`}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div id="sd-poster-preview-wrap" class="sd-poster-preview" hidden>
        <img id="sd-poster-img" alt="1080x1350 终局战报海报预览" />
        <div class="sd-poster-tip">✨ 1080×1350 高清海报已生成（手机可长按保存分享）</div>
      </div>

      <div class="sd-modal-acts">
        <button type="button" class="sd-primary-btn" id="sd-gen-poster">📥 生成 1080×1350 竖版分享海报 PNG</button>
        <button type="button" class="sd-ghost-btn" id="sd-end-replay">↺ 换座城再战一局</button>
      </div>
    `;
    endingModal.hidden = false;
    updateHud();

    document.getElementById('sd-end-close')?.addEventListener('click', resetAll);
    document.getElementById('sd-end-replay')?.addEventListener('click', resetAll);
    document.getElementById('sd-gen-poster')?.addEventListener('click', () => generateVerticalPosterPng(ba));
  }

  // =========================================================================
  // 11. SHARED VECTOR HERO RENDERER (5 DIGIMON EVOLUTION STAGES!)
  //     Used in Live Canvas, Boss Clash, AND 1080x1350 Vertical Poster PNG!
  // =========================================================================

  function drawBlueCatGuardian(g, cx, cy, sc, tSec) {
    g.save();
    g.translate(cx, cy + Math.sin(tSec * 3.6) * 4 * sc);
    g.scale(sc, sc);

    // Guardian aura
    const ag = g.createRadialGradient(0, 0, 2, 0, 0, safeR(26));
    ag.addColorStop(0, 'rgba(255, 248, 200, 0.72)');
    ag.addColorStop(0.55, 'rgba(147, 197, 253, 0.34)');
    ag.addColorStop(1, 'rgba(147, 197, 253, 0)');
    g.fillStyle = ag;
    g.beginPath();
    g.arc(0, 0, safeR(26), 0, Math.PI * 2);
    g.fill();

    // Floating tiny golden halo above chubby blue cat
    g.strokeStyle = '#fde047';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, -17, safeR(9), safeR(3), 0, 0, Math.PI * 2);
    g.stroke();

    // Mini starry golden cape behind cat
    g.fillStyle = 'rgba(253, 224, 71, 0.78)';
    g.beginPath();
    g.moveTo(-4, 2);
    g.quadraticCurveTo(-18, 8, -22, 13);
    g.quadraticCurveTo(-10, 15, 2, 9);
    g.closePath();
    g.fill();

    // Swishing plush tail
    g.strokeStyle = '#7c93b5';
    g.lineWidth = 4.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-9, 7);
    g.quadraticCurveTo(-18, 2 + Math.sin(tSec * 5) * 4, -15, -6);
    g.stroke();

    // Chubby round 8.7kg British Shorthair body
    g.fillStyle = '#8aa1c4';
    g.beginPath();
    g.ellipse(-1, 6, safeR(12.5), safeR(9.5), 0, 0, Math.PI * 2);
    g.fill();

    // Chubby head
    g.fillStyle = '#97aecf';
    g.beginPath();
    g.arc(3, -3, safeR(9.2), 0, Math.PI * 2);
    g.fill();

    // Cute cat ears
    g.fillStyle = '#8198ba';
    g.beginPath();
    g.moveTo(-4, -9); g.lineTo(-2, -16); g.lineTo(2, -11); g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(4, -11); g.lineTo(9, -16); g.lineTo(10, -8); g.closePath(); g.fill();

    // Round amber eyes + tiny smile
    g.fillStyle = '#fde047';
    g.beginPath(); g.arc(0.5, -3.5, safeR(2.2), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(6.8, -3.5, safeR(2.2), 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1e293b';
    g.beginPath(); g.arc(1.0, -3.5, safeR(1.1), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(7.3, -3.5, safeR(1.1), 0, Math.PI * 2); g.fill();
    // Rosy chubby cheeks
    g.fillStyle = 'rgba(251, 113, 133, 0.45)';
    g.beginPath(); g.arc(-2.5, -0.5, safeR(2.2), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(9.5, -0.5, safeR(2.2), 0, Math.PI * 2); g.fill();

    g.restore();
  }

  function drawHeroForm(g, stage, opts) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      tilt = 0,
      flap = 0,
      glow = 1,
      tSec = 0,
      ahoge = false,
      drawStandaloneTail = false,
    } = opts || {};

    const form = EVO_FORMS[clamp(stage, 0, EVO_FORMS.length - 1)];
    const sc = scale * form.scale;

    // Optional decorative static tail (for Poster PNG or Boss preview)
    if (drawStandaloneTail) {
      const segs = form.tailLen;
      for (let i = segs; i >= 1; i--) {
        const frac = i / segs;
        const tx = x - i * (9.5 * scale);
        const ty = y + Math.sin(tSec * 3.5 + i * 0.6) * (7 * scale) + frac * 6 * scale;
        const r = safeR((1 - frac * 0.65) * (6.5 + stage * 1.4) * scale);
        const col = stage === 4
          ? (i % 3 === 0 ? '#5eead4' : (i % 3 === 1 ? '#fde047' : '#c084fc'))
          : (stage === 3 ? (i % 2 === 0 ? '#67e8f9' : '#f472b6') : form.accent);
        const og = g.createRadialGradient(tx, ty, 0.5, tx, ty, safeR(r * 2.1));
        og.addColorStop(0, '#fffdf2');
        og.addColorStop(0.45, col);
        og.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = og;
        g.beginPath();
        g.arc(tx, ty, safeR(r * 2.1), 0, Math.PI * 2);
        g.fill();
      }
    }

    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(sc, sc);

    // Common Radiant Halo behind hero
    const auraR = safeR((28 + stage * 7) * glow);
    const hg = g.createRadialGradient(0, 0, 2, 0, 0, auraR);
    hg.addColorStop(0, 'rgba(255, 254, 240, 0.92)');
    hg.addColorStop(0.42, stage >= 4 ? 'rgba(254, 240, 138, 0.56)' : (stage === 3 ? 'rgba(167, 139, 250, 0.45)' : 'rgba(255, 218, 120, 0.42)'));
    hg.addColorStop(1, 'rgba(255, 218, 120, 0)');
    g.fillStyle = hg;
    g.beginPath();
    g.arc(0, 0, auraR, 0, Math.PI * 2);
    g.fill();

    const wingBeat = Math.sin(tSec * (5.2 + stage * 0.5)) * 0.22 + flap * 0.65;

    if (stage === 0) {
      // ---- Lv.1 萤火小光虫 ----
      // Cute fluttering tiny translucent wings
      g.fillStyle = 'rgba(240, 253, 250, 0.68)';
      g.save();
      g.rotate(-0.45 - wingBeat * 0.9);
      g.beginPath();
      g.ellipse(-5, -10, safeR(9.5), safeR(4.2), -0.35, 0, Math.PI * 2);
      g.fill();
      g.restore();

      g.save();
      g.rotate(-0.2 + wingBeat * 0.7);
      g.beginPath();
      g.ellipse(-8, -7, safeR(7.5), safeR(3.4), -0.25, 0, Math.PI * 2);
      g.fill();
      g.restore();

      // Plump luminous firefly body
      const bg = g.createRadialGradient(-4, 0, 2, 0, 0, safeR(15));
      bg.addColorStop(0, '#fffef0');
      bg.addColorStop(0.55, '#fde047');
      bg.addColorStop(1, '#a3e635');
      g.fillStyle = bg;
      g.beginPath();
      g.ellipse(0, 1, safeR(13.5), safeR(10.5), 0, 0, Math.PI * 2);
      g.fill();

      // Cute bouncing antennae with glowing star tips
      g.strokeStyle = '#fef08a';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(8, -6);
      g.quadraticCurveTo(15, -15, 19, -12 + Math.sin(tSec * 7) * 2);
      g.moveTo(5, -8);
      g.quadraticCurveTo(10, -18, 14, -17 + Math.cos(tSec * 7) * 2);
      g.stroke();
      g.fillStyle = '#fffef0';
      g.beginPath(); g.arc(19, -12 + Math.sin(tSec * 7) * 2, safeR(2.2), 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(14, -17 + Math.cos(tSec * 7) * 2, safeR(2.0), 0, Math.PI * 2); g.fill();

      // Big cute shiny eyes & blush
      g.fillStyle = '#1e293b';
      g.beginPath(); g.arc(7.5, -1.5, safeR(2.4), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(8.3, -2.3, safeR(0.9), 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(251, 113, 133, 0.55)';
      g.beginPath(); g.arc(5.5, 2.5, safeR(2.3), 0, Math.PI * 2); g.fill();

    } else if (stage === 1) {
      // ---- Lv.2 灵狐星灯灵 ----
      // Ethereal sleek cyan-white fox body
      g.fillStyle = '#f8fafc';
      g.beginPath();
      g.moveTo(15, -2);
      g.quadraticCurveTo(6, -9, -10, -5);
      g.quadraticCurveTo(-18, 2, -13, 9);
      g.quadraticCurveTo(2, 10, 14, 4);
      g.closePath();
      g.fill();

      // Starlight turquoise shoulder mantle
      g.fillStyle = 'rgba(94, 234, 212, 0.55)';
      g.beginPath();
      g.ellipse(-2, 1, safeR(11), safeR(5.5), -0.15, 0, Math.PI * 2);
      g.fill();

      // Graceful fox head + luminous twin ears!
      g.fillStyle = '#fffdf7';
      g.beginPath();
      g.ellipse(11, -4, safeR(9), safeR(7.2), -0.1, 0, Math.PI * 2);
      g.fill();

      // Twin tall glowing ears
      g.fillStyle = '#fffdf7';
      g.beginPath(); g.moveTo(4, -9); g.lineTo(1, -23); g.lineTo(10, -11); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(9, -10); g.lineTo(11, -24); g.lineTo(16, -9); g.closePath(); g.fill();
      g.fillStyle = '#67e8f9';
      g.beginPath(); g.moveTo(5, -11); g.lineTo(3, -19); g.lineTo(8.5, -11.5); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(10, -11); g.lineTo(11.3, -20); g.lineTo(14.5, -10.5); g.closePath(); g.fill();

      // Floating mini golden lantern charm beneath neck
      g.fillStyle = '#fde047';
      g.beginPath(); g.arc(10, 9 + Math.sin(tSec * 5) * 1.5, safeR(3.6), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fffdf2';
      g.beginPath(); g.arc(10, 9 + Math.sin(tSec * 5) * 1.5, safeR(1.7), 0, Math.PI * 2); g.fill();

      // Bright amber fox eye
      g.fillStyle = '#f59e0b';
      g.beginPath(); g.ellipse(14.5, -4.5, safeR(2.3), safeR(1.8), -0.15, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1e293b';
      g.beginPath(); g.arc(15.2, -4.5, safeR(1.0), 0, Math.PI * 2); g.fill();

    } else if (stage === 2) {
      // ---- Lv.3 白袍光之子 (Classic Sky: Children of the Light!) ----
      // Radiant golden twin light-wings
      const wSpr = 1.15 + flap * 0.4;
      g.fillStyle = `rgba(255, 240, 178, ${0.72 + flap * 0.22})`;
      g.beginPath();
      g.moveTo(-2, -1);
      g.quadraticCurveTo(-18 * wSpr, (-26 - wingBeat * 18) * wSpr, -36 * wSpr, (-8 - wingBeat * 16) * wSpr);
      g.quadraticCurveTo(-16 * wSpr, 4, -2, 5);
      g.closePath();
      g.fill();

      g.fillStyle = 'rgba(251, 191, 36, 0.48)';
      g.beginPath();
      g.moveTo(-3, 2);
      g.quadraticCurveTo(-16 * wSpr, (14 + wingBeat * 8) * wSpr, -28 * wSpr, (16 + wingBeat * 6) * wSpr);
      g.quadraticCurveTo(-12, 7, -3, 5);
      g.closePath();
      g.fill();

      // Iconic White Sky-Child Cloak + Gold Trim
      g.fillStyle = '#fffdf7';
      g.beginPath();
      g.moveTo(10, -2);
      g.lineTo(-15, -8);
      g.lineTo(-21, 10);
      g.lineTo(8, 7);
      g.closePath();
      g.fill();

      g.strokeStyle = '#f59e0b';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(-15, -8);
      g.lineTo(-21, 10);
      g.stroke();

      // Diamond star emblem on cloak
      g.fillStyle = '#fde047';
      g.beginPath();
      g.moveTo(-4, -3); g.lineTo(0, 1); g.lineTo(-4, 5); g.lineTo(-8, 1); g.closePath(); g.fill();

      // Hood & glowing Sky mask
      g.fillStyle = '#f7ca59';
      g.beginPath(); g.arc(11.5, -4, safeR(6.8), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(13, -4.5, safeR(4.4), 0, Math.PI * 2); g.fill();

    } else if (stage === 3) {
      // ---- Lv.4 极光苍穹天马 (4 Feathered Wings + Rotating Star-Orbit Ring!) ----
      // Rotating Celestial Star-Orbit Ring behind & around
      g.save();
      g.rotate(tSec * 0.85);
      g.strokeStyle = 'rgba(125, 211, 252, 0.72)';
      g.lineWidth = 1.8;
      g.beginPath();
      g.ellipse(0, 0, safeR(32), safeR(11), 0.35, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 3; k++) {
        const ang = tSec * 1.8 + (k * Math.PI * 2) / 3;
        const ox = Math.cos(ang) * 32;
        const oy = Math.sin(ang) * 11;
        g.fillStyle = k === 0 ? '#fde047' : (k === 1 ? '#5eead4' : '#f472b6');
        g.beginPath(); g.arc(ox, oy, safeR(2.8), 0, Math.PI * 2); g.fill();
      }
      g.restore();

      // 4 Magnificent Feathered Aurora Wings (2 upper gold-cyan + 2 lower violet-gold)
      const wSpr = 1.2 + flap * 0.35;
      // Back upper wing
      g.fillStyle = 'rgba(125, 211, 252, 0.56)';
      g.beginPath();
      g.moveTo(0, -3);
      g.quadraticCurveTo(-14 * wSpr, (-34 - wingBeat * 18), -38 * wSpr, (-20 - wingBeat * 16));
      g.quadraticCurveTo(-18 * wSpr, -4, 0, 2);
      g.closePath();
      g.fill();
      // Front upper primary aurora-gold wing
      g.fillStyle = 'rgba(254, 240, 138, 0.84)';
      g.beginPath();
      g.moveTo(-2, -1);
      g.quadraticCurveTo(-22 * wSpr, (-30 - wingBeat * 22), -44 * wSpr, (-8 - wingBeat * 18));
      g.quadraticCurveTo(-20 * wSpr, 4, -2, 5);
      g.closePath();
      g.fill();
      // Lower pair of feathered wings
      g.fillStyle = 'rgba(192, 132, 252, 0.62)';
      g.beginPath();
      g.moveTo(-4, 2);
      g.quadraticCurveTo(-20 * wSpr, (15 + wingBeat * 10), -36 * wSpr, (18 + wingBeat * 9));
      g.quadraticCurveTo(-16, 9, -4, 6);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(94, 234, 212, 0.55)';
      g.beginPath();
      g.moveTo(-6, 4);
      g.quadraticCurveTo(-15 * wSpr, (22 + wingBeat * 8), -28 * wSpr, (25 + wingBeat * 7));
      g.quadraticCurveTo(-12, 12, -5, 7);
      g.closePath();
      g.fill();

      // Noble Sky-Steed Pegasus body & arched neck
      g.fillStyle = '#fffdf9';
      g.beginPath();
      g.moveTo(-16, 4);
      g.quadraticCurveTo(-6, -7, 8, -4);
      g.quadraticCurveTo(15, -13, 19, -15);
      g.lineTo(25, -10);
      g.quadraticCurveTo(19, -5, 13, 4);
      g.quadraticCurveTo(2, 10, -16, 8);
      g.closePath();
      g.fill();

      // Glowing Unicorn/Pegasus horn + flowing aurora mane
      g.fillStyle = '#fde047';
      g.beginPath(); g.moveTo(19, -15); g.lineTo(29, -23); g.lineTo(22, -12); g.closePath(); g.fill();
      g.strokeStyle = '#5eead4';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(16, -13);
      g.quadraticCurveTo(8, -11, 2, -4);
      g.stroke();

      // Sparkling eye
      g.fillStyle = '#38bdf8';
      g.beginPath(); g.arc(20, -11, safeR(1.6), 0, Math.PI * 2); g.fill();

    } else {
      // ---- Lv.5 ✦ 鎏金六翼究极体（附 8.7kg 蓝猫守护星灵！） ----
      // Rotating Sacred Geometry Golden Hex-Mandala Halo
      g.save();
      g.rotate(tSec * 0.7);
      g.strokeStyle = 'rgba(254, 240, 138, 0.72)';
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, 0, safeR(29), 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(94, 234, 212, 0.55)';
      g.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * 26;
        const py = Math.sin(a) * 26;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
      g.restore();

      // SIX Majestic Sweeping Gilded-Aurora Wings (3 pairs!)
      const wSpr = 1.28 + flap * 0.34;
      const wingSpecs = [
        { ang: -0.45 - wingBeat * 0.48, len: 48 * wSpr, w: 15, col: 'rgba(254, 240, 138, 0.90)' },
        { ang: -0.10 - wingBeat * 0.32, len: 44 * wSpr, w: 13, col: 'rgba(94, 234, 212, 0.72)' },
        { ang: 0.28 + wingBeat * 0.26, len: 39 * wSpr, w: 11, col: 'rgba(251, 191, 36, 0.80)' },
      ];
      wingSpecs.forEach(ws => {
        g.save();
        g.rotate(ws.ang);
        g.fillStyle = ws.col;
        g.beginPath();
        g.moveTo(-2, 0);
        g.quadraticCurveTo(-ws.len * 0.55, -ws.w, -ws.len, -ws.w * 0.25);
        g.quadraticCurveTo(-ws.len * 0.5, ws.w * 0.55, -2, 3);
        g.closePath();
        g.fill();
        // Gilded feather tip shimmer
        g.strokeStyle = 'rgba(255, 253, 240, 0.85)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(-4, 0);
        g.lineTo(-ws.len * 0.86, -ws.w * 0.16);
        g.stroke();
        g.restore();
      });

      // Seraphic Gilded-Ivory Ultimate Mantle & Body
      const bg = g.createLinearGradient(-16, -12, 16, 12);
      bg.addColorStop(0, '#fffef4');
      bg.addColorStop(0.55, '#fef08a');
      bg.addColorStop(1, '#f59e0b');
      g.fillStyle = bg;
      g.beginPath();
      g.moveTo(13, -3);
      g.lineTo(-16, -11);
      g.lineTo(-24, 12);
      g.lineTo(10, 9);
      g.closePath();
      g.fill();

      // Radiant Star Core Chest Emblem
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(2, -6); g.lineTo(6, 0); g.lineTo(2, 6); g.lineTo(-2, 0); g.closePath(); g.fill();

      // Sovereign Golden Crown Halo & Luminous Face
      g.fillStyle = '#fbbf24';
      g.beginPath(); g.arc(13, -5, safeR(7.6), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(14.5, -5.4, safeR(5.0), 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fef08a';
      g.lineWidth = 2;
      g.beginPath(); g.ellipse(13, -15, safeR(8.5), safeR(2.8), -0.1, 0, Math.PI * 2); g.stroke();

      // Orbiting 8.7kg Blue Cat Guardian Star-Spirit hovering faithfully right above-behind!
      drawBlueCatGuardian(g, -6 + Math.cos(tSec * 2.1) * 5, -31 + Math.sin(tSec * 2.5) * 3, 0.78, tSec);
    }

    // Comical crooked ahoge (歪歪呆毛) + bouncing '?' after missed Evolution Quiz!
    if (ahoge) {
      g.save();
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(7, -11);
      g.bezierCurveTo(10, -25, 2, -26, 13, -29 + Math.sin(tSec * 12) * 3);
      g.stroke();

      const qy = -32 + Math.sin(tSec * 8) * 3.5;
      g.fillStyle = 'rgba(15, 23, 42, 0.84)';
      g.beginPath(); g.arc(20, qy, safeR(9), 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#93c5fd';
      g.lineWidth = 1.4;
      g.stroke();
      g.fillStyle = '#fde047';
      g.font = '800 12px "PingFang SC", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('?', 20, qy + 0.5);
      g.restore();
    }

    g.restore();
  }

  // =========================================================================
  // 12. 5 CITIES × 4 PROGRESSIVE ENVIRONMENT RENDERER (Lv.0 → Lv.1 → Lv.2 → Lv.3)
  // =========================================================================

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

  function drawCloudSea(city, envVis, waterY) {
    const tNorm = clamp(envVis / 3, 0, 1);
    const g3 = clamp(envVis - 2, 0, 1);
    ctx.save();
    clouds.forEach((cl, idx) => {
      const cx = ((cl.x - scrollX * (0.14 + (idx % 3) * 0.04)) % (W + 260) + (W + 260)) % (W + 260) - 130;
      const cy = waterY * cl.yFrac + Math.sin(time * 0.45 + idx) * 6;
      const alpha = 0.13 + 0.21 * tNorm;
      ctx.fillStyle = sampleLevelRgbArr(city.cloudTint, envVis, alpha);
      for (let p = 0; p < cl.puffs; p++) {
        const ox = (p - (cl.puffs - 1) / 2) * (cl.rx * 0.56);
        const oy = -Math.abs(p - (cl.puffs - 1) / 2) * 3 + (p % 2 === 0 ? -5 : 3);
        const prx = safeR(cl.rx * (0.58 - Math.abs(p - 1.2) * 0.08));
        const pry = safeR(cl.ry * (0.95 - (p % 2) * 0.15));
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, prx, pry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Lv.3 Golden Cloud Sea Sunlit Rim!
      ctx.fillStyle = g3 > 0.05
        ? `rgba(255, 240, 178, ${0.14 + 0.36 * g3})`
        : `rgba(255, 248, 228, ${alpha * 0.52})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy - cl.ry * 0.34, safeR(cl.rx * 0.56), safeR(cl.ry * 0.32), 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawAuroraCurtains(intensity, waterY, style = 'banff') {
    if (intensity <= 0.02) return;
    ctx.save();
    const layers = style === 'banff'
      ? [
        { yOff: 0.08, amp: 24, freq: 0.0068, spd: 0.85, cTop: [46, 245, 192], cMid: [56, 189, 248], h: 0.36, a: 0.54 },
        { yOff: 0.15, amp: 20, freq: 0.0095, spd: -0.62, cTop: [168, 108, 255], cMid: [52, 211, 153], h: 0.30, a: 0.42 },
      ]
      : [
        { yOff: 0.07, amp: 18, freq: 0.0072, spd: 0.72, cTop: [255, 230, 136], cMid: [94, 234, 212], h: 0.28, a: 0.36 },
        { yOff: 0.14, amp: 15, freq: 0.009, spd: -0.5, cTop: [192, 132, 252], cMid: [251, 191, 36], h: 0.24, a: 0.26 },
      ];

    layers.forEach((ly, li) => {
      const topY = H * ly.yOff;
      const botY = Math.min(waterY, H * (ly.yOff + ly.h));
      const ag = ctx.createLinearGradient(0, topY - 22, 0, botY);
      ag.addColorStop(0, `rgba(${ly.cTop[0]},${ly.cTop[1]},${ly.cTop[2]},0)`);
      ag.addColorStop(0.35, `rgba(${ly.cTop[0]},${ly.cTop[1]},${ly.cTop[2]},${ly.a * intensity})`);
      ag.addColorStop(0.72, `rgba(${ly.cMid[0]},${ly.cMid[1]},${ly.cMid[2]},${ly.a * 0.55 * intensity})`);
      ag.addColorStop(1, `rgba(${ly.cMid[0]},${ly.cMid[1]},${ly.cMid[2]},0)`);

      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, botY);
      for (let x = 0; x <= W + 24; x += 18) {
        const wave = Math.sin(x * ly.freq + time * ly.spd + li * 2.1) * ly.amp
          + Math.cos(x * ly.freq * 2.1 - time * 0.48) * (ly.amp * 0.42);
        ctx.lineTo(x, topY + wave);
      }
      ctx.lineTo(W + 24, botY);
      ctx.closePath();
      ctx.fill();

      const step = Math.max(28, Math.floor(W / 20));
      for (let x = 0; x <= W; x += step) {
        const sx = x + Math.sin(time * 0.6 + x * 0.02 + li) * 7;
        const yCrest = topY + Math.sin(sx * ly.freq + time * ly.spd + li * 2.1) * ly.amp;
        const streakA = (0.06 + 0.12 * (0.5 + 0.5 * Math.sin(time * 2.2 + x * 0.05 + li))) * intensity;
        const sg = ctx.createLinearGradient(sx, yCrest - 10, sx, yCrest + H * 0.22);
        sg.addColorStop(0, `rgba(${ly.cTop[0]},${ly.cTop[1]},${ly.cTop[2]},0)`);
        sg.addColorStop(0.4, `rgba(${ly.cTop[0]},${ly.cTop[1]},${ly.cTop[2]},${streakA})`);
        sg.addColorStop(1, `rgba(${ly.cMid[0]},${ly.cMid[1]},${ly.cMid[2]},0)`);
        ctx.fillStyle = sg;
        ctx.fillRect(sx - 5, yCrest - 10, 10, H * 0.23);
      }
    });
    ctx.restore();
  }

  // ---- City 1: Banff (Lv.0..Lv.3 progressive growth) ----
  function drawBanffLandscape(envVis, waterY) {
    const g1 = easeOutCubic(clamp(envVis, 0, 1));
    const g2 = easeOutCubic(clamp(envVis - 1, 0, 1));
    const g3 = easeOutCubic(clamp(envVis - 2, 0, 1));

    drawStarfield(0.22 + 0.32 * g1 + 0.44 * g2, envVis >= 1);
    // Faint aurora at Lv.1, full double aurora at Lv.2, blazing dome at Lv.3!
    drawAuroraCurtains(0.28 * g1 + 0.52 * g2 + 0.35 * g3, waterY, 'banff');

    // Lv.0+: Far jagged Rocky mountain outline (snowcaps glow brightly from Lv.1+)
    const farOff = (scrollX * 0.14) % 420;
    ctx.fillStyle = mixHex('#273346', '#102d47', clamp(envVis / 2, 0, 1));
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = -420; x <= W + 420; x += 105) {
      const px = x - farOff;
      const peakY = H * (0.26 + Math.abs(Math.sin(x * 0.015)) * 0.16);
      ctx.lineTo(px, peakY);
      ctx.lineTo(px + 52, peakY + 56);
    }
    ctx.lineTo(W + 420, waterY);
    ctx.closePath();
    ctx.fill();

    if (g1 > 0.02) {
      ctx.fillStyle = mixHex('#8fa0b5', '#dffbf6', g1);
      for (let x = -420; x <= W + 420; x += 105) {
        const px = x - farOff;
        const peakY = H * (0.26 + Math.abs(Math.sin(x * 0.015)) * 0.16);
        ctx.beginPath();
        ctx.moveTo(px, peakY);
        ctx.lineTo(px - 24, peakY + 32);
        ctx.lineTo(px - 3, peakY + 24);
        ctx.lineTo(px + 12, peakY + 34);
        ctx.lineTo(px + 26, peakY + 27);
        ctx.closePath();
        ctx.fill();
      }
    }

    drawCloudSea(CITIES[0], envVis, waterY);

    // Lv.1+: Rocky cliffs & glowing cascading glacial waterfall grow up!
    if (g1 > 0.02) {
      const midSpan = 460;
      const midOff = (scrollX * 0.34) % midSpan;
      const rise = (1 - g1) * 70;
      for (let k = -1; k <= Math.ceil(W / midSpan) + 1; k++) {
        const bx = k * midSpan - midOff;
        ctx.fillStyle = mixHex('#273547', '#0f2b3f', g2);
        ctx.beginPath();
        ctx.moveTo(bx - 20, waterY);
        ctx.lineTo(bx + 68, waterY - 98 + rise);
        ctx.lineTo(bx + 185, waterY - 90 + rise);
        ctx.lineTo(bx + 265, waterY - 56 + rise);
        ctx.lineTo(bx + 340, waterY);
        ctx.closePath();
        ctx.fill();

        // Main glacial waterfall (wider & brighter at Lv.2/3!)
        const wx = bx + 132;
        const topY = waterY - 92 + rise;
        const wfW = 9 + g2 * 5 + g3 * 4;
        const wfGrad = ctx.createLinearGradient(wx, topY, wx, waterY);
        wfGrad.addColorStop(0, `rgba(232, 254, 255, ${0.75 * g1})`);
        wfGrad.addColorStop(0.5, `rgba(94, 234, 212, ${0.65 * g1 + 0.25 * g2})`);
        wfGrad.addColorStop(1, `rgba(214, 252, 255, ${0.7 * g1})`);
        ctx.fillStyle = wfGrad;
        ctx.beginPath();
        ctx.moveTo(wx - wfW * 0.7, topY);
        ctx.quadraticCurveTo(wx + 2, topY + 40, wx + wfW * 1.4, waterY);
        ctx.lineTo(wx - wfW * 1.3, waterY);
        ctx.quadraticCurveTo(wx - wfW, topY + 40, wx - wfW * 0.7, topY);
        ctx.closePath();
        ctx.fill();

        // Animated shimmer water streaks
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * g1 + 0.35 * g2})`;
        ctx.lineWidth = 1.6;
        for (let s = 0; s < 4; s++) {
          const prog = (time * 1.5 + s * 0.25 + k * 0.13) % 1;
          const sy = lerp(topY + 4, waterY - 12, prog);
          const sx = wx - 5 + s * 4.2 + prog * 3;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 1, Math.min(waterY, sy + 18)); ctx.stroke();
        }

        // Splash mist plume
        const mistR = safeR((38 + g2 * 16 + Math.sin(time * 2.4 + k) * 5) * g1);
        const mg = ctx.createRadialGradient(wx + 2, waterY - 4, Math.min(2, mistR * 0.4), wx + 2, waterY - 4, mistR);
        mg.addColorStop(0, `rgba(220, 255, 250, ${0.75 * g1})`);
        mg.addColorStop(0.55, `rgba(94, 234, 212, ${0.34 * g1})`);
        mg.addColorStop(1, 'rgba(94, 234, 212, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(wx + 2, waterY - 3, mistR, safeR(15 * g1), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Lv.2+: Lush foreground evergreen pine forest silhouette grows up!
    if (g2 > 0.02) {
      const pineSpan = 160;
      const pineOff = (scrollX * 0.52) % pineSpan;
      ctx.fillStyle = mixHex('#182a34', '#082c30', g2);
      for (let x = -pineSpan; x <= W + pineSpan; x += 24) {
        const px = x - pineOff;
        const h = (26 + Math.abs(Math.sin(x * 0.17)) * 36) * g2;
        ctx.beginPath();
        ctx.moveTo(px, waterY - h);
        ctx.lineTo(px - 12, waterY + 2);
        ctx.lineTo(px + 12, waterY + 2);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // ---- City 2: Kyoto (Lv.0..Lv.3 progressive growth) ----
  function drawKyotoLandscape(envVis, waterY) {
    const g1 = easeOutCubic(clamp(envVis, 0, 1));
    const g2 = easeOutCubic(clamp(envVis - 1, 0, 1));
    const g3 = easeOutCubic(clamp(envVis - 2, 0, 1));

    drawStarfield(0.18 + 0.35 * g2 + 0.25 * g3, g2 > 0.5);

    // Warm sunset orb blooms from Lv.1+
    if (g1 > 0.02) {
      const sunX = W * 0.72;
      const sunY = H * (0.48 - 0.08 * g1);
      const sunR = safeR(95 + 48 * g1 + 25 * g3);
      const sg = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, sunR);
      sg.addColorStop(0, `rgba(255, 242, 198, ${0.82 * g1})`);
      sg.addColorStop(0.38, `rgba(255, 156, 98, ${0.52 * g1})`);
      sg.addColorStop(1, 'rgba(255, 110, 88, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
    }

    // Lv.0+: Arashiyama rolling hills silhouette
    const farOff = (scrollX * 0.14) % 360;
    ctx.fillStyle = mixHex('#362e40', '#4d1f47', clamp(envVis / 2, 0, 1));
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = -360; x <= W + 360; x += 28) {
      const y = waterY - 88 - Math.sin((x + farOff) * 0.011) * 36 - Math.cos((x + farOff) * 0.023) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 360, waterY);
    ctx.closePath();
    ctx.fill();

    drawCloudSea(CITIES[1], envVis, waterY);

    // Lv.2+: Majestic Five-Story Pagoda (五重塔) rises on the hillside!
    if (g2 > 0.02) {
      const pagSpan = 540;
      const pagOff = (scrollX * 0.28) % pagSpan;
      const rise = (1 - g2) * 130;
      for (let k = -1; k <= Math.ceil(W / pagSpan) + 1; k++) {
        const px = k * pagSpan - pagOff + 240;
        const baseY = waterY - 18 + rise;
        ctx.fillStyle = '#2d112b';
        ctx.fillRect(px - 1.5, baseY - 148, 3, 28);
        for (let tier = 0; tier < 5; tier++) {
          const ty = baseY - 24 - tier * 20;
          const rw = 36 - tier * 4.5;
          ctx.fillStyle = '#331330';
          ctx.fillRect(px - rw * 0.45, ty - 11, rw * 0.9, 13);
          ctx.beginPath();
          ctx.moveTo(px - rw, ty - 8);
          ctx.quadraticCurveTo(px, ty - 19, px + rw, ty - 8);
          ctx.lineTo(px + rw * 0.78, ty - 2);
          ctx.lineTo(px - rw * 0.78, ty - 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = `rgba(255, 214, 118, ${0.72 * g2})`;
          ctx.fillRect(px - 4, ty - 6, 8, 5);
        }
      }
    }

    // Lv.1+: Vermilion Torii Gates + Glowing Stone Lanterns (dense Senbon Torii corridor at Lv.2+!)
    ctx.fillStyle = mixHex('#342d3a', '#421528', g1);
    ctx.fillRect(0, waterY - 15, W, 17);

    if (g1 > 0.02) {
      const toriiSpan = 168;
      const toriiOff = (scrollX * 0.48) % toriiSpan;
      const rise = (1 - g1) * 65;
      const vermilion = mixHex('#7d3444', '#dc2638', g1);
      const darkCap = '#1d111a';

      for (let k = -1; k <= Math.ceil(W / toriiSpan) + 1; k++) {
        const tx = k * toriiSpan - toriiOff;
        // Lv.1 spawns 1 gate per span; Lv.2 adds receding Senbon corridor depth!
        const depthCount = g2 > 0.15 ? 2 : 1;
        for (let d = depthCount - 1; d >= 0; d--) {
          const sc = d === 0 ? 1 : 0.78;
          const gx = tx + d * 24;
          const gy = waterY - 14 - d * 6 + rise;
          const gw = 64 * sc;
          const gh = 66 * sc;

          ctx.fillStyle = d === 0 ? vermilion : '#9f1b2c';
          ctx.fillRect(gx + 10 * sc, gy - gh, 7.5 * sc, gh);
          ctx.fillRect(gx + gw - 17.5 * sc, gy - gh, 7.5 * sc, gh);
          ctx.fillRect(gx + 4 * sc, gy - gh + 12 * sc, gw - 8 * sc, 6 * sc);

          ctx.fillStyle = darkCap;
          ctx.beginPath();
          ctx.moveTo(gx - 4 * sc, gy - gh - 2 * sc);
          ctx.quadraticCurveTo(gx + gw * 0.5, gy - gh - 12 * sc, gx + gw + 4 * sc, gy - gh - 2 * sc);
          ctx.lineTo(gx + gw, gy - gh + 5 * sc);
          ctx.lineTo(gx, gy - gh + 5 * sc);
          ctx.closePath();
          ctx.fill();
        }

        // Glowing Stone Lanterns!
        const lx = tx + 116;
        const ly = waterY - 14 + rise;
        ctx.fillStyle = '#8b776b';
        ctx.fillRect(lx + 2, ly - 15, 7, 15);
        ctx.fillRect(lx - 1, ly - 26, 13, 11);
        ctx.beginPath();
        ctx.moveTo(lx - 6, ly - 25);
        ctx.lineTo(lx + 5.5, ly - 35);
        ctx.lineTo(lx + 17, ly - 25);
        ctx.closePath();
        ctx.fill();

        const lgR = safeR((24 + 10 * g3) * g1);
        const lg = ctx.createRadialGradient(lx + 5.5, ly - 21, Math.min(1, lgR * 0.4), lx + 5.5, ly - 21, lgR);
        lg.addColorStop(0, `rgba(255, 244, 180, ${0.95 * g1})`);
        lg.addColorStop(0.45, `rgba(255, 178, 66, ${0.46 * g1})`);
        lg.addColorStop(1, 'rgba(255, 178, 66, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx + 5.5, ly - 21, lgR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255, 238, 150, ${g1})`;
        ctx.fillRect(lx + 2, ly - 24, 7, 7);
      }
    }
  }

  // ---- City 3: Paris (Lv.0..Lv.3 progressive growth) ----
  function drawParisLandscape(envVis, waterY) {
    const g1 = easeOutCubic(clamp(envVis, 0, 1));
    const g2 = easeOutCubic(clamp(envVis - 1, 0, 1));
    const g3 = easeOutCubic(clamp(envVis - 2, 0, 1));

    drawStarfield(0.16 + 0.35 * g1 + 0.35 * g3, g2 > 0.5);

    // Rose-gold twilight sun from Lv.1+
    if (g1 > 0.02) {
      const sunX = W * 0.28;
      const sunY = H * 0.46;
      const sunR = safeR(115 + 42 * g1);
      const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, sunR);
      sg.addColorStop(0, `rgba(255, 245, 214, ${0.85 * g1})`);
      sg.addColorStop(0.42, `rgba(255, 174, 146, ${0.52 * g1})`);
      sg.addColorStop(1, 'rgba(214, 120, 126, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
    }

    drawCloudSea(CITIES[2], envVis, waterY);

    // Eiffel Tower: Dim distant outline at Lv.0, warm illuminated lattice at Lv.1+, twin searchlights + champagne glitter at Lv.2+!
    const towerSpan = Math.max(W + 140, 620);
    const towerOff = (scrollX * 0.22) % towerSpan;
    for (let k = -1; k <= 1; k++) {
      const ex = k * towerSpan - towerOff + W * 0.64;
      if (ex < -140 || ex > W + 140) continue;
      const baseY = waterY - 12;
      const th = Math.min(H * 0.56, 224) * (0.68 + 0.32 * g1);
      const topY = baseY - th;

      // Lv.2+: Twin rotating volumetric Eiffel summit searchlights!
      if (g2 > 0.05) {
        const sweepAngle = Math.sin(time * 0.85) * 0.55 - 0.15;
        ctx.save();
        ctx.translate(ex, topY + 6);
        [-1, 1].forEach(dir => {
          ctx.save();
          ctx.rotate(dir === 1 ? sweepAngle : Math.PI - sweepAngle);
          const beamLen = W * 0.52;
          const bg = ctx.createLinearGradient(0, 0, beamLen, 0);
          bg.addColorStop(0, `rgba(255, 246, 200, ${0.46 * g2})`);
          bg.addColorStop(0.45, `rgba(255, 224, 148, ${0.18 * g2})`);
          bg.addColorStop(1, 'rgba(255, 224, 148, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(0, -2); ctx.lineTo(beamLen, -32); ctx.lineTo(beamLen, 32); ctx.lineTo(0, 2); ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      }

      const ironCol = mixHex('#383d52', '#2c1b38', g1);
      ctx.fillStyle = ironCol;
      ctx.beginPath();
      ctx.moveTo(ex - 46, baseY);
      ctx.quadraticCurveTo(ex - 16, baseY - th * 0.45, ex - 5, topY + 18);
      ctx.lineTo(ex + 5, topY + 18);
      ctx.quadraticCurveTo(ex + 16, baseY - th * 0.45, ex + 46, baseY);
      ctx.lineTo(ex + 27, baseY);
      ctx.quadraticCurveTo(ex + 16, baseY - 34, ex, baseY - 36);
      ctx.quadraticCurveTo(ex - 16, baseY - 34, ex - 27, baseY);
      ctx.closePath();
      ctx.fill();

      ctx.fillRect(ex - 1.5, topY - 12, 3, 30);
      ctx.fillRect(ex - 29, baseY - th * 0.27, 58, 6);
      ctx.fillRect(ex - 18, baseY - th * 0.52, 36, 5);

      // Lv.1+: Warm golden iron lattice illumination!
      if (g1 > 0.05) {
        ctx.strokeStyle = `rgba(255, 214, 146, ${0.5 * g1})`;
        ctx.lineWidth = 1.1;
        for (let lv = 0; lv < 7; lv++) {
          const ly = baseY - 38 - lv * ((th - 56) / 7);
          const halfW = lerp(23, 5, lv / 7);
          ctx.beginPath();
          ctx.moveTo(ex - halfW, ly); ctx.lineTo(ex + halfW, ly - 11);
          ctx.moveTo(ex + halfW, ly); ctx.lineTo(ex - halfW, ly - 11);
          ctx.stroke();
        }
      }
      // Lv.2+: Hourly champagne sparkle glitter bulbs!
      if (g2 > 0.08) {
        for (let sp = 0; sp < 14; sp++) {
          const frac = (sp + 0.5) / 14;
          const sy = lerp(baseY - 22, topY + 20, frac);
          const halfW = lerp(25, 4, frac);
          const sx = ex + Math.sin(sp * 3.7) * halfW;
          const blink = 0.5 + 0.5 * Math.sin(time * 7.8 + sp * 2.3);
          if (blink > 0.56) {
            ctx.fillStyle = `rgba(255, 250, 224, ${(blink - 0.5) * 2 * g2})`;
            ctx.beginPath(); ctx.arc(sx, sy, safeR(2.2 + g3 * 0.8), 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // Haussmann riverbank & Pont stone bridges
    const bridgeSpan = 260;
    const bridgeOff = (scrollX * 0.44) % bridgeSpan;
    ctx.fillStyle = mixHex('#2d3244', '#241835', g1);
    for (let k = -1; k <= Math.ceil(W / bridgeSpan) + 1; k++) {
      const bx = k * bridgeSpan - bridgeOff;
      ctx.fillRect(bx + 8, waterY - 42, 54, 32);
      ctx.fillRect(bx + 70, waterY - 52, 46, 42);
      ctx.fillRect(bx + 178, waterY - 38, 62, 28);
      if (g1 > 0.1) {
        ctx.fillStyle = `rgba(255, 218, 138, ${0.72 * g1})`;
        for (let w = 0; w < 4; w++) {
          ctx.fillRect(bx + 16 + w * 11, waterY - 34, 4, 6);
          ctx.fillRect(bx + 78 + w * 9, waterY - 42, 4, 6);
        }
        ctx.fillStyle = mixHex('#2d3244', '#241835', g1);
      }
      if (g2 > 0.05) {
        ctx.fillRect(bx, waterY - 14, bridgeSpan, 8);
        ctx.beginPath();
        ctx.arc(bx + 65, waterY + 2, safeR(26), Math.PI, 0);
        ctx.arc(bx + 195, waterY + 2, safeR(26), Math.PI, 0);
        ctx.fillStyle = mixHex('#4a5068', '#965672', g2);
        ctx.fill();
        ctx.fillStyle = mixHex('#2d3244', '#241835', g1);

        [bx + 32, bx + 130, bx + 228].forEach(lx => {
          const lgR = safeR(15 * g2);
          const lg = ctx.createRadialGradient(lx, waterY - 18, Math.min(1, lgR * 0.4), lx, waterY - 18, lgR);
          lg.addColorStop(0, `rgba(255, 240, 178, ${0.92 * g2})`);
          lg.addColorStop(1, 'rgba(255, 200, 120, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(lx, waterY - 18, lgR, 0, Math.PI * 2); ctx.fill();
        });
      }
    }
  }

  // ---- City 4: Xinjiang (Lv.0..Lv.3 progressive growth) ----
  function drawXinjiangLandscape(envVis, waterY) {
    const g1 = easeOutCubic(clamp(envVis, 0, 1));
    const g2 = easeOutCubic(clamp(envVis - 1, 0, 1));
    const g3 = easeOutCubic(clamp(envVis - 2, 0, 1));

    // Sweeping Diagonal Milky Way Galaxy intensifies from Lv.1 → Lv.2 → Lv.3!
    if (g1 > 0.02) {
      ctx.save();
      ctx.translate(W * 0.52, H * 0.28);
      ctx.rotate(-0.34);
      const mw = ctx.createLinearGradient(0, -82, 0, 82);
      const strength = 0.35 * g1 + 0.5 * g2 + 0.3 * g3;
      mw.addColorStop(0, 'rgba(56, 189, 248, 0)');
      mw.addColorStop(0.32, `rgba(116, 185, 255, ${0.22 * strength})`);
      mw.addColorStop(0.5, `rgba(224, 242, 254, ${0.32 * strength})`);
      mw.addColorStop(0.68, `rgba(167, 139, 250, ${0.2 * strength})`);
      mw.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = mw;
      ctx.fillRect(-W * 0.8, -82, W * 1.6, 164);
      ctx.restore();
    }

    drawStarfield(0.24 + 0.35 * g1 + 0.41 * g2, envVis >= 1);

    // Far Tianshan peaks (snowlines catch silver starlight from Lv.1+)
    const farOff = (scrollX * 0.14) % 440;
    ctx.fillStyle = mixHex('#2b394c', '#133357', clamp(envVis / 2, 0, 1));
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

    if (g1 > 0.02) {
      ctx.fillStyle = mixHex('#93a2b4', '#e8f6ff', g1);
      for (let x = -440; x <= W + 440; x += 110) {
        const px = x - farOff;
        const py = H * (0.30 + Math.abs(Math.sin(x * 0.011)) * 0.15);
        ctx.beginPath();
        ctx.moveTo(px, py); ctx.lineTo(px - 22, py + 24); ctx.lineTo(px + 4, py + 18); ctx.lineTo(px + 24, py + 25);
        ctx.closePath(); ctx.fill();
      }
    }

    drawCloudSea(CITIES[3], envVis, waterY);

    // Undulating Ili grassland hills (bright emerald + warm yurts from Lv.1+)
    const hillCols = [
      mixHex('#354354', '#124a48', clamp(envVis / 2, 0, 1)),
      mixHex('#3f4d5d', '#1c6b58', clamp(envVis / 2, 0, 1)),
    ];
    hillCols.forEach((col, hi) => {
      const spd = hi === 0 ? 0.30 : 0.48;
      const baseOff = hi === 0 ? 50 : 24;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      for (let x = 0; x <= W + 20; x += 18) {
        const y = waterY - baseOff
          - Math.sin((x + scrollX * spd) * (0.008 + hi * 0.004) + hi * 2) * (23 - hi * 6)
          - Math.cos((x + scrollX * spd) * 0.018) * 7;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 20, waterY);
      ctx.closePath();
      ctx.fill();
    });

    // Lv.1+: Warm Kazakh yurts; Lv.2+: Slender Tianshan spruces + swaying glowing fluorescent grass!
    if (g1 > 0.02) {
      const spSpan = 240;
      const spOff = (scrollX * 0.48) % spSpan;
      for (let k = -1; k <= Math.ceil(W / spSpan) + 1; k++) {
        const bx = k * spSpan - spOff;
        if (g2 > 0.04) {
          [18, 34, 48, 178, 194].forEach((ox, si) => {
            const tx = bx + ox;
            const groundY = waterY - 22 - Math.sin((tx + scrollX * 0.48) * 0.012 + 2) * 16;
            const sh = (24 + (si % 3) * 11) * g2;
            ctx.fillStyle = '#0d3830';
            ctx.beginPath();
            ctx.moveTo(tx, groundY - sh); ctx.lineTo(tx - 6.5, groundY + 4); ctx.lineTo(tx + 6.5, groundY + 4);
            ctx.closePath(); ctx.fill();
          });
        }
        // Warm nomad yurt
        const yx = bx + 114;
        const yy = waterY - 22 - Math.sin((yx + scrollX * 0.48) * 0.012 + 2) * 16;
        ctx.fillStyle = mixHex('#7c8794', '#eef2ec', g1);
        ctx.beginPath(); ctx.arc(yx, yy, safeR(11 * g1), Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(255, 214, 118, ${0.88 * g1})`;
        ctx.fillRect(yx - 2.5, yy - 6, 5, 6);
      }
    }

    // Lv.2+: Fluorescent swaying meadow grass blades!
    if (g2 > 0.05) {
      ctx.strokeStyle = `rgba(134, 239, 172, ${0.65 * g2})`;
      ctx.lineWidth = 1.4;
      const gOff = (scrollX * 0.54) % 28;
      for (let x = -28; x <= W + 28; x += 14) {
        const gx = x - gOff;
        const sway = Math.sin(time * 2.8 + x * 0.08) * 5;
        const gh = (10 + (x % 3) * 4) * g2;
        ctx.beginPath();
        ctx.moveTo(gx, waterY);
        ctx.quadraticCurveTo(gx + sway * 0.5, waterY - gh * 0.6, gx + sway, waterY - gh);
        ctx.stroke();
      }
    }
  }

  // ---- City 5: Gothenburg (Lv.0..Lv.3 progressive growth) ----
  function drawGothenburgLandscape(envVis, waterY) {
    const g1 = easeOutCubic(clamp(envVis, 0, 1));
    const g2 = easeOutCubic(clamp(envVis - 1, 0, 1));
    const g3 = easeOutCubic(clamp(envVis - 2, 0, 1));

    drawStarfield(0.22 + 0.35 * g1 + 0.38 * g2, envVis >= 1);

    // Nordic Moon illuminates brightly from Lv.1+
    const mx = W * 0.76;
    const my = H * 0.22;
    const haloR = safeR(62 + 42 * g1 + 26 * g3);
    const hg = ctx.createRadialGradient(mx, my, 10, mx, my, haloR);
    hg.addColorStop(0, `rgba(248, 252, 255, ${0.38 + 0.6 * g1})`);
    hg.addColorStop(0.35, `rgba(182, 218, 252, ${0.15 + 0.36 * g1})`);
    hg.addColorStop(1, 'rgba(130, 180, 235, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(mx, my, haloR, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = `rgba(252, 254, 255, ${0.55 + 0.45 * g1})`;
    ctx.beginPath(); ctx.arc(mx, my, safeR(17), 0, Math.PI * 2); ctx.fill();

    // Distant fjord headlands
    const farOff = (scrollX * 0.15) % 400;
    ctx.fillStyle = mixHex('#222d3f', '#152c4c', clamp(envVis / 2, 0, 1));
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let x = -400; x <= W + 400; x += 40) {
      const y = waterY - 70 - Math.sin((x + farOff) * 0.01) * 30 - Math.cos((x + farOff) * 0.025) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 400, waterY);
    ctx.closePath();
    ctx.fill();

    drawCloudSea(CITIES[4], envVis, waterY);

    // Snowy shoreline
    ctx.fillStyle = mixHex('#6d7d92', '#dcebf9', clamp(envVis / 2, 0, 1));
    ctx.fillRect(0, waterY - 14, W, 16);

    // Lv.1+: First cozy timber cabins with warm orange window fires; Lv.2+: Full village + snowy pier + ship masts + chimney smoke!
    if (g1 > 0.02) {
      const vilSpan = 300;
      const vilOff = (scrollX * 0.44) % vilSpan;
      const rise = (1 - g1) * 58;
      for (let k = -1; k <= Math.ceil(W / vilSpan) + 1; k++) {
        const bx = k * vilSpan - vilOff;

        // Lv.2+: Snowy pier & vintage moored ship mast + warm string harbor lights!
        if (g2 > 0.05) {
          const sx = bx + 266;
          ctx.strokeStyle = '#365275';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(sx, waterY - 10); ctx.lineTo(sx, waterY - 66 * g2);
          ctx.moveTo(sx - 11, waterY - 46 * g2); ctx.lineTo(sx + 11, waterY - 46 * g2);
          ctx.stroke();
          // Glowing pier string bulb
          ctx.fillStyle = `rgba(255, 224, 130, ${0.85 * g2})`;
          ctx.beginPath(); ctx.arc(sx, waterY - 66 * g2, safeR(2.8), 0, Math.PI * 2); ctx.fill();
        }

        // Snow pines
        [14, 152, 232].forEach((ox, pi) => {
          if (pi === 2 && g2 < 0.1) return;
          const px = bx + ox;
          const ph = 40 + (pi % 2) * 14;
          ctx.fillStyle = '#123542';
          ctx.beginPath();
          ctx.moveTo(px, waterY - 12 - ph + rise); ctx.lineTo(px - 13, waterY - 12 + rise); ctx.lineTo(px + 13, waterY - 12 + rise);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#f2f8ff';
          ctx.beginPath();
          ctx.moveTo(px, waterY - 12 - ph + rise); ctx.lineTo(px - 6.5, waterY - 12 - ph + 14 + rise); ctx.lineTo(px + 6.5, waterY - 12 - ph + 14 + rise);
          ctx.closePath(); ctx.fill();
        });

        const cabins = [
          { ox: 36, w: 48, h: 32, roofH: 30, col: '#783830', minLv: 1 },
          { ox: 92, w: 54, h: 38, roofH: 36, col: '#8a4432', minLv: 1 },
          { ox: 170, w: 46, h: 30, roofH: 28, col: '#633f38', minLv: 2 },
        ];
        cabins.forEach((cb, ci) => {
          const vis = cb.minLv === 1 ? g1 : g2;
          if (vis < 0.04) return;
          const cx = bx + cb.ox;
          const cy = waterY - 13 + (1 - vis) * 55;

          // Curling cozy chimney smoke at Lv.2+
          if (g2 > 0.15) {
            for (let sm = 0; sm < 3; sm++) {
              const p = (time * 0.45 + sm * 0.33 + ci * 0.2) % 1;
              const smX = cx + cb.w * 0.76 + Math.sin(time * 1.4 + sm) * 6 + p * 12;
              const smY = cy - cb.h - cb.roofH * 0.65 - p * 34;
              ctx.fillStyle = `rgba(225, 238, 255, ${(1 - p) * 0.24 * g2})`;
              ctx.beginPath(); ctx.arc(smX, smY, safeR(3 + p * 7), 0, Math.PI * 2); ctx.fill();
            }
          }

          ctx.fillStyle = cb.col;
          ctx.fillRect(cx, cy - cb.h, cb.w, cb.h);

          ctx.fillStyle = '#eef6ff';
          ctx.beginPath();
          ctx.moveTo(cx - 7, cy - cb.h + 2);
          ctx.lineTo(cx + cb.w / 2, cy - cb.h - cb.roofH);
          ctx.lineTo(cx + cb.w + 7, cy - cb.h + 2);
          ctx.closePath();
          ctx.fill();

          // Warm orange glowing windows!
          const winY = cy - cb.h + 11;
          [cx + 9, cx + cb.w - 20].forEach(wx => {
            const wgR = safeR(26 * vis);
            const wg = ctx.createRadialGradient(wx + 5, winY + 6, Math.min(1, wgR * 0.4), wx + 5, winY + 6, wgR);
            wg.addColorStop(0, `rgba(255, 212, 108, ${0.88 * vis})`);
            wg.addColorStop(0.5, `rgba(255, 158, 62, ${0.34 * vis})`);
            wg.addColorStop(1, 'rgba(255, 158, 62, 0)');
            ctx.fillStyle = wg;
            ctx.beginPath(); ctx.arc(wx + 5, winY + 6, wgR, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = `rgba(255, 224, 130, ${vis})`;
            ctx.fillRect(wx, winY, 11, 12);
          });
          ctx.fillStyle = `rgba(255, 214, 112, ${0.8 * vis})`;
          ctx.fillRect(cx + cb.w / 2 - 3.5, cy - cb.h - cb.roofH * 0.45, 7, 7);
        });
      }
    }
  }

  // ---- Water Plane with Dynamic Reflections + Paris Golden Cruise Boats + Lv.3 Liquid Gold ----
  function drawWaterPlane(city, envVis, waterY, dt) {
    const g1 = clamp(envVis, 0, 1);
    const g2 = clamp(envVis - 1, 0, 1);
    const g3 = clamp(envVis - 2, 0, 1);

    const wg = ctx.createLinearGradient(0, waterY, 0, H);
    wg.addColorStop(0, sampleLevelHex(city.waterLevels, envVis, 0));
    wg.addColorStop(1, sampleLevelHex(city.waterLevels, envVis, 1));
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterY, W, H - waterY);

    // Horizon line glow
    ctx.fillStyle = g3 > 0.1
      ? `rgba(254, 240, 138, ${0.32 + 0.3 * g3})`
      : `rgba(186, 230, 253, ${0.14 + 0.16 * g1})`;
    ctx.fillRect(0, waterY - 1, W, 3);

    // Paris Lv.2+: Illuminated Golden Seine Cruise Boats (塞纳游船金波)!
    if (city.id === 'paris' && g2 > 0.08) {
      seineBoats.forEach(bt => {
        bt.x += bt.dir * bt.speed * dt;
        if (bt.x > W + 65) bt.x = -65;
        if (bt.x < -65) bt.x = W + 65;
        const by = clamp(waterY + bt.yOff, waterY + 12, H - 16);
        // Golden wake waves
        const wakeG = ctx.createLinearGradient(bt.x - bt.dir * 52, by, bt.x, by);
        wakeG.addColorStop(0, 'rgba(255, 214, 112, 0)');
        wakeG.addColorStop(1, `rgba(255, 224, 132, ${0.55 * g2})`);
        ctx.fillStyle = wakeG;
        ctx.fillRect(bt.dir > 0 ? bt.x - 52 : bt.x, by + 3, 52, 4);
        // Illuminated boat hull & cabin windows
        ctx.fillStyle = '#2d1c3d';
        ctx.beginPath();
        ctx.moveTo(bt.x - 18, by); ctx.lineTo(bt.x + 18, by);
        ctx.lineTo(bt.x + 13, by + 6); ctx.lineTo(bt.x - 13, by + 6);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(255, 238, 170, ${0.9 * g2})`;
        ctx.fillRect(bt.x - 11, by - 4, 22, 4);
      });
    }

    // Liquid-gold & city-tinted shimmering wavelets
    const waveCount = 24 + Math.round(g3 * 16);
    for (let i = 0; i < waveCount; i++) {
      const rx = ((i * 73 - scrollX * 0.65) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const ry = waterY + 5 + (i % 7) * ((H - waterY - 10) / 7);
      const rw = 16 + (i % 4) * 14 + g3 * 8;
      const al = (0.06 + 0.14 * g1 + 0.16 * g2 + 0.24 * g3) * (0.45 + 0.55 * Math.sin(time * 2.9 + i * 1.1));
      ctx.fillStyle = g3 > 0.2
        ? `rgba(254, 234, 148, ${al})`
        : (city.id === 'banff' ? `rgba(148, 250, 232, ${al})` : `rgba(255, 240, 198, ${al})`);
      ctx.fillRect(rx, ry, rw, 1.9);
    }

    // Hero reflection on water
    if (mode !== 'boss') {
      const reflY = clamp(waterY + 10 + (waterY - player.y) * 0.2, waterY + 6, H - 6);
      const pRefR = safeR(26 + evoStage * 6);
      const rg = ctx.createRadialGradient(player.x, reflY, 2, player.x, reflY, pRefR);
      rg.addColorStop(0, 'rgba(255, 234, 158, 0.36)');
      rg.addColorStop(1, 'rgba(255, 234, 158, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(player.x, reflY, pRefR, safeR(9), 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---- Lv.3 Epic Sanctum Wonders (Aurora Dome + Meteor Shower + Spirit Birds!) ----
  function drawSanctumLv3Wonders(city, envVis, waterY, dt) {
    const g3 = easeOutCubic(clamp(envVis - 2, 0, 1));
    if (g3 <= 0.02) return;

    // 1. Radiant Aurora Dome across any Lv.3 city
    if (city.id !== 'banff') {
      drawAuroraCurtains(0.75 * g3, waterY, 'sanctum');
    }

    // 2. Frequent Meteor Shower!
    if (shootingStars.length < 4 && Math.random() < 0.055 * g3) {
      shootingStars.push({
        x: W * (0.28 + Math.random() * 0.72),
        y: H * (0.04 + Math.random() * 0.24),
        vx: -280 - Math.random() * 150,
        vy: 95 + Math.random() * 60,
        life: 0.72,
        maxLife: 0.72,
      });
    }
    shootingStars.forEach(ss => {
      const a = clamp(ss.life / ss.maxLife, 0, 1) * g3;
      const sg = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 0.16, ss.y - ss.vy * 0.16);
      sg.addColorStop(0, `rgba(255, 252, 224, ${a})`);
      sg.addColorStop(0.5, `rgba(125, 211, 252, ${a * 0.65})`);
      sg.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 0.16, ss.y - ss.vy * 0.16);
      ctx.stroke();
    });

    // 3. Soaring Light-Spirit Birds Flock!
    spiritFlock.forEach((b, i) => {
      b.x += b.speed * dt;
      b.y = H * (0.16 + (i % 3) * 0.11) + Math.sin(time * 2.4 + b.ph) * 16;
      if (b.x > W + 45) b.x = -45;

      ctx.save();
      ctx.globalAlpha = g3;
      ctx.translate(b.x, b.y);
      const wingY = Math.sin(time * 7.8 + b.ph) * 7.5;
      const bg = ctx.createRadialGradient(0, 0, 1, 0, 0, safeR(15));
      bg.addColorStop(0, 'rgba(255, 250, 216, 0.88)');
      bg.addColorStop(1, 'rgba(94, 234, 212, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(0, 0, safeR(15), 0, Math.PI * 2); ctx.fill();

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

  // ---- Biome Weather Particles (scales density with Lv.0..Lv.3!) ----
  function drawWeather(city, envVis, waterY, dt) {
    const g1 = clamp(envVis, 0, 1);
    const g2 = clamp(envVis - 1, 0, 1);
    const activeCount = Math.round(14 + g1 * 14 + g2 * 26);

    for (let idx = 0; idx < Math.min(activeCount, weather.length); idx++) {
      const p = weather[idx];
      const spdMul = 0.65 + 0.45 * g2;

      if (city.id === 'paris') {
        if (idx >= (g2 > 0.1 ? 14 : 5)) continue;
        p.x += (44 + p.depth * 14) * dt * spdMul;
        p.y += Math.sin(time * 1.6 + p.ph) * 18 * dt;
        if (p.x > W + 32) { p.x = -32; p.y = H * (0.14 + Math.random() * 0.44); }
        const ang = Math.atan2(Math.cos(time * 1.6 + p.ph) * 0.35, 1);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(255, 248, 236, ${0.32 + 0.62 * g2})`;
        ctx.beginPath();
        ctx.moveTo(11, 0); ctx.lineTo(-9, -6); ctx.lineTo(-5, 0); ctx.lineTo(-9, 5);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        continue;
      }

      if (city.id === 'xin') {
        p.x += Math.sin(time * 1.3 + p.ph) * 22 * dt - 10 * dt;
        p.y -= (10 + p.depth * 8) * dt * spdMul;
        if (p.x < -12) p.x = W + 12;
        if (p.y < 14) { p.y = waterY - 8; p.x = Math.random() * W; }
        const glow = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 4.2 + p.ph))) * (0.25 + 0.75 * g2);
        const rad = safeR(5 + p.depth * 2.5);
        const fg = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, rad);
        fg.addColorStop(0, `rgba(232, 255, 168, ${glow})`);
        fg.addColorStop(0.5, `rgba(116, 240, 178, ${glow * 0.45})`);
        fg.addColorStop(1, 'rgba(116, 240, 178, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
        continue;
      }

      if (city.id === 'kyoto') {
        p.x += (p.vx * 0.95 + Math.sin(time * 2 + p.ph) * 18) * dt * spdMul;
        p.y += p.vy * 0.85 * dt * spdMul;
        p.rot += p.vrot * dt;
        if (p.x < -16) p.x = W + 16;
        if (p.y > waterY) { p.y = -12; p.x = Math.random() * (W + 60); }
        const leafPalette = ['#e11d48', '#f43f5e', '#ea580c', '#f59e0b'];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const sc = 0.68 + p.depth * 0.28;
        ctx.scale(sc, sc * (0.65 + 0.35 * Math.cos(time * 3 + p.ph)));
        ctx.fillStyle = g1 > 0.1 ? leafPalette[p.hueIdx] : 'rgba(182, 170, 185, 0.38)';
        ctx.globalAlpha = 0.3 + 0.65 * g2;
        ctx.beginPath();
        ctx.moveTo(0, -7); ctx.lineTo(2.2, -2.5); ctx.lineTo(6.5, -3.5); ctx.lineTo(3.5, 0.5);
        ctx.lineTo(5.5, 4.5); ctx.lineTo(0, 2.5); ctx.lineTo(-5.5, 4.5); ctx.lineTo(-3.5, 0.5);
        ctx.lineTo(-6.5, -3.5); ctx.lineTo(-2.2, -2.5);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        continue;
      }

      if (city.id === 'gothenburg') {
        p.x += (-12 + Math.sin(time * 1.1 + p.ph) * 16) * dt;
        p.y += (18 + p.depth * 14) * dt;
        if (p.x < -10) p.x = W + 10;
        if (p.y > waterY + 20) { p.y = -8; p.x = Math.random() * W; }
        const sr = safeR(1.2 + p.depth * 1.1);
        ctx.fillStyle = g2 > 0.3
          ? `rgba(255, 246, 224, ${0.42 + p.depth * 0.18})`
          : `rgba(244, 250, 255, ${0.32 + p.depth * 0.16})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, sr, 0, Math.PI * 2); ctx.fill();
        continue;
      }

      // Banff: crisp drifting ice-glint & waterfall mist stardust
      p.x += p.vx * 0.65 * dt;
      p.y += Math.sin(time * 1.8 + p.ph) * 14 * dt + 6 * dt;
      if (p.x < -10) p.x = W + 10;
      if (p.y > waterY) p.y = 10;
      ctx.fillStyle = `rgba(210, 252, 245, ${0.24 + 0.56 * g2})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, safeR(1.2 + p.depth * 0.7), 0, Math.PI * 2); ctx.fill();
    }
  }

  // =========================================================================
  // 13. SNAKE STARLIGHT ORBS, CITY SANCTUM LANTERN & LIVE HERO
  // =========================================================================

  function drawStarlightOrbs(dt, waterY) {
    const form = getCurrentForm();
    const collectR = 30 + evoStage * 4;
    const autoMagR = 54 + evoStage * 10 + Math.min(totalOrbsEaten * 1.4, 30);

    for (let i = 0; i < starOrbs.length; i++) {
      const o = starOrbs[i];
      if (mode === 'gliding' || mode === 'cover') {
        const dx = player.x - o.x;
        const dy = player.y - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (mode === 'gliding' && (o.mag || dist < autoMagR)) {
          const pullSpd = o.mag ? 390 : 215;
          o.x += (dx / dist) * pullSpd * dt;
          o.y += (dy / dist) * pullSpd * dt;
        } else {
          o.x += o.vx * dt;
          o.y += Math.sin(time * 2.4 + o.ph) * 18 * dt;
        }

        if (o.x < -24) {
          starOrbs[i] = spawnOneOrb();
          continue;
        }

        if (mode === 'gliding' && dist < collectR) {
          totalOrbsEaten += 1;
          chimeCombo += 1;
          player.glow = Math.min(2.2, player.glow + 0.32);
          player.eatPulse = 1.0;
          playEatChime(chimeCombo);
          spawnSparkBurst(o.x, o.y, 8, ['#fff9db', '#fde047', '#5eead4'], 0.75);
          starOrbs[i] = spawnOneOrb();

          if (evoStage < EVO_FORMS.length - 1) {
            evoEnergy += 1;
            updateHud();
            if (evoEnergy >= form.needOrbs) {
              openEvoQuizModal();
              return;
            }
          } else {
            updateHud();
          }
          continue;
        }
      }

      // Render glowing golden Starlight Dew (小金光)
      const gr = safeR(13 + (o.mag ? 5 : 0) + Math.sin(time * 5 + o.ph) * 1.8);
      const og = ctx.createRadialGradient(o.x, o.y, 0.5, o.x, o.y, gr);
      og.addColorStop(0, 'rgba(255, 254, 240, 0.98)');
      og.addColorStop(0.42, 'rgba(250, 204, 21, 0.55)');
      og.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(o.x, o.y, gr, 0, Math.PI * 2); ctx.fill();

      // Tiny crisp 4-point star core
      ctx.fillStyle = '#fffef2';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - 5.2); ctx.lineTo(o.x + 1.8, o.y - 1.8);
      ctx.lineTo(o.x + 5.2, o.y); ctx.lineTo(o.x + 1.8, o.y + 1.8);
      ctx.lineTo(o.x, o.y + 5.2); ctx.lineTo(o.x - 1.8, o.y + 1.8);
      ctx.lineTo(o.x - 5.2, o.y); ctx.lineTo(o.x - 1.8, o.y - 1.8);
      ctx.closePath(); ctx.fill();
    }
  }

  function drawCitySanctumLantern(dt, waterY) {
    const cst = getCurrentCityState();
    if (cst.level >= 3 || mode === 'boss' || mode === 'evolving') return;

    const city = getCurrentCity();
    cityLantern.x = lerp(cityLantern.x, cityLantern.targetX + Math.sin(time * 0.8) * 16, Math.min(1, dt * 2.2));
    cityLantern.y = lerp(cityLantern.y, cityLantern.targetY + Math.sin(time * 1.7) * 14, Math.min(1, dt * 2.2));
    cityLantern.pulse = Math.max(0, cityLantern.pulse - dt * 1.2);
    cityLantern.cooldown = Math.max(0, cityLantern.cooldown - dt);
    cityLantern.guideBeam = Math.max(0, cityLantern.guideBeam - dt * 0.75);
    cityLantern.fleeTimer = Math.max(0, cityLantern.fleeTimer - dt);

    // Teal harmonic guiding thread when resonance called
    if (cityLantern.guideBeam > 0.02) {
      ctx.save();
      const lg = ctx.createLinearGradient(player.x, player.y, cityLantern.x, cityLantern.y);
      lg.addColorStop(0, `rgba(94, 234, 212, ${0.42 * cityLantern.guideBeam})`);
      lg.addColorStop(1, `rgba(254, 240, 138, ${0.78 * cityLantern.guideBeam})`);
      ctx.strokeStyle = lg;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(cityLantern.x, cityLantern.y); ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    const boost = 1 + cityLantern.pulse * 0.35;

    // Teal-Gold Sky Pillar
    const pil = ctx.createLinearGradient(cityLantern.x, 0, cityLantern.x, waterY);
    pil.addColorStop(0, 'rgba(94, 234, 212, 0)');
    pil.addColorStop(0.5, `rgba(94, 234, 212, ${0.2 + 0.16 * cityLantern.pulse})`);
    pil.addColorStop(1, 'rgba(94, 234, 212, 0.04)');
    ctx.fillStyle = pil;
    ctx.fillRect(cityLantern.x - 16, 0, 32, waterY);

    // Luminous Teal-Gold Halo
    const haloR = safeR(54 * boost);
    const hg = ctx.createRadialGradient(cityLantern.x, cityLantern.y, 4, cityLantern.x, cityLantern.y, haloR);
    hg.addColorStop(0, 'rgba(236, 254, 255, 0.96)');
    hg.addColorStop(0.42, 'rgba(45, 212, 191, 0.52)');
    hg.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(cityLantern.x, cityLantern.y, haloR, 0, Math.PI * 2); ctx.fill();

    // Rotating Architectural Rune Ring
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cityLantern.x, cityLantern.y, safeR(28 * boost), safeR(11 * boost), time * 0.75, 0, Math.PI * 2);
    ctx.stroke();

    // Ornate Sanctum Diamond-Lantern Core
    ctx.translate(cityLantern.x, cityLantern.y);
    ctx.fillStyle = '#ecfeff';
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -21); ctx.lineTo(12, -5); ctx.lineTo(18, 0); ctx.lineTo(12, 5);
    ctx.lineTo(0, 21); ctx.lineTo(-12, 5); ctx.lineTo(-18, 0); ctx.lineTo(-12, -5);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(0, 0, safeR(5.5), 0, Math.PI * 2); ctx.fill();

    // Floating crisp city upgrade caption
    ctx.font = '700 11.5px "PingFang SC", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ccfbf1';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 6;
    ctx.fillText(`🏛️ 秘境星灯 · 升「${city.short}」Lv.${cst.level + 1}`, 0, -30);
    ctx.restore();

    // Collision check while gliding
    if (mode === 'gliding' && cityLantern.cooldown <= 0) {
      if (Math.hypot(player.x - cityLantern.x, player.y - cityLantern.y) < 42) {
        openCityQuizModal();
      }
    }
  }

  function updateAndDrawLiveHero(dt, waterY) {
    if (mode === 'cover') {
      player.tx = W * 0.24 + Math.sin(time * 0.7) * 32;
      player.ty = H * 0.42 + Math.cos(time * 1.1) * 22;
    } else if (mode === 'gliding') {
      const kSpeed = 300;
      let kx = 0, ky = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) kx -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) kx += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) ky -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) ky += 1;
      if (kx !== 0 || ky !== 0) {
        player.autoToLantern = false;
        const mag = Math.hypot(kx, ky) || 1;
        player.tx = clamp(player.x + (kx / mag) * kSpeed * 0.22, 42, W - 42);
        player.ty = clamp(player.y + (ky / mag) * kSpeed * 0.22, 44, waterY - 22);
      } else if (player.autoToLantern && getCurrentCityState().level < 3) {
        player.tx = cityLantern.x;
        player.ty = cityLantern.y;
      }
    }

    const boundedTx = clamp(player.tx, 42, W - 42);
    const boundedTy = clamp(player.ty, 44, waterY - 22);

    if (mode === 'gliding' || mode === 'cover') {
      const spring = 5.4;
      const damp = Math.min(1, dt * 7.5);
      player.vx = lerp(player.vx, (boundedTx - player.x) * spring, damp);
      player.vy = lerp(player.vy, (boundedTy - player.y) * spring + Math.sin(time * 2.5) * 9, damp);
      player.x = clamp(player.x + player.vx * dt, 34, W - 34);
      player.y = clamp(player.y + player.vy * dt, 36, waterY - 18);
      player.flap = Math.max(0, player.flap - dt * 1.9);
      player.eatPulse = Math.max(0, player.eatPulse - dt * 3.2);
      player.glow = lerp(player.glow, 1.0 + evoStage * 0.08, Math.min(1, dt * 3.0));
      player.ahogeTimer = Math.max(0, player.ahogeTimer - dt);
    }

    // Snake-Style Verlet Glowing Starlight Tail Chain!
    const activeLen = getActiveTailLen();
    const segDist = 8.2 + evoStage * 0.9;
    tail[0].x = player.x - 6;
    tail[0].y = player.y + 1;
    for (let i = 1; i <= activeLen; i++) {
      const prev = tail[i - 1];
      const cur = tail[i];
      cur.x -= (96 + evoStage * 12) * dt;
      cur.y += Math.sin(time * 6.2 - i * 0.55) * (16 + i * 0.8) * dt;
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > segDist) {
        cur.x = prev.x + (dx / d) * segDist;
        cur.y = prev.y + (dy / d) * segDist;
      }
    }

    // Draw Snake-Style Glowing Starlight Tail Ribbon + Shimmering Star Beads!
    ctx.save();
    for (let i = activeLen; i >= 1; i--) {
      const ratio = 1 - i / (activeLen + 1);
      const p1 = tail[i - 1];
      const p2 = tail[i];

      let segCol = `rgba(253, 224, 71, ${0.52 * ratio})`;
      if (evoStage === 1) segCol = `rgba(103, 232, 249, ${0.56 * ratio})`;
      else if (evoStage === 2) segCol = `rgba(251, 191, 36, ${0.6 * ratio})`;
      else if (evoStage === 3) {
        const rainbow = ['rgba(94,234,212,', 'rgba(167,139,250,', 'rgba(244,114,182,', 'rgba(253,224,71,'];
        segCol = `${rainbow[i % 4]}${(0.62 * ratio).toFixed(2)})`;
      } else if (evoStage >= 4) {
        const gal = ['rgba(254,240,138,', 'rgba(94,234,212,', 'rgba(192,132,252,'];
        segCol = `${gal[i % 3]}${(0.72 * ratio).toFixed(2)})`;
      }

      ctx.strokeStyle = segCol;
      ctx.lineWidth = Math.max(2, (8 + evoStage * 2.4) * ratio);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();

      // Glowing Snake Star-Bead on each node!
      const br = safeR((3.2 + evoStage * 0.75 + player.eatPulse * 1.4) * ratio);
      ctx.fillStyle = `rgba(255, 253, 238, ${0.88 * ratio})`;
      ctx.beginPath(); ctx.arc(p2.x, p2.y, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    const tilt = clamp(player.vy * 0.0024, -0.36, 0.36);
    drawHeroForm(ctx, evoStage, {
      x: player.x,
      y: player.y,
      scale: 1 + player.eatPulse * 0.09,
      tilt,
      flap: player.flap,
      glow: player.glow,
      tSec: time,
      ahoge: player.ahogeTimer > 0,
      drawStandaloneTail: false,
    });
  }

  // =========================================================================
  // 14. DIGIMON 1.25s FULL-SCREEN FLASH EVOLUTION ANIMATION
  // =========================================================================

  function renderEvolutionAnimation(dt) {
    if (!evoAnim) return;
    evoAnim.t += dt;
    const p = clamp(evoAnim.t / evoAnim.dur, 0, 1);

    // Switch stage at flash peak!
    if (p >= 0.48 && !evoAnim.switched) {
      evoAnim.switched = true;
      evoStage = evoAnim.toStage;
      evoEnergy = 0;
      player.ahogeTimer = 0;
      spawnSparkBurst(player.x, player.y, 42, ['#fffef0', '#fde047', '#5eead4', '#c084fc'], 1.65);
      ripples.push({ x: player.x, y: player.y, r: 10, maxR: Math.max(W, H) * 0.8, delay: 0, alpha: 0.95, color: '#fef08a', width: 7 });
      ripples.push({ x: player.x, y: player.y, r: 10, maxR: Math.max(W, H) * 0.6, delay: 0.08, alpha: 0.85, color: '#5eead4', width: 4 });
    }

    // Cosmic vignette during contraction
    ctx.save();
    ctx.fillStyle = `rgba(6, 12, 28, ${p < 0.5 ? 0.52 * (p / 0.5) : 0.42 * (1 - (p - 0.5) / 0.5)})`;
    ctx.fillRect(0, 0, W, H);

    // Contracting golden-cyan DNA/starlight energy spirals (0..0.52)
    if (p < 0.55) {
      const k = 1 - p / 0.55;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + time * 8;
        const rad = 26 + k * Math.min(W, H) * 0.45;
        const sx = player.x + Math.cos(ang) * rad;
        const sy = player.y + Math.sin(ang) * rad;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(94, 234, 212, 0.8)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(player.x + Math.cos(ang + 0.4) * Math.max(10, rad - 36), player.y + Math.sin(ang + 0.4) * Math.max(10, rad - 36));
        ctx.stroke();
      }
      // Rotating evolution rings
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(player.x, player.y, safeR(45 + k * 90), safeR(16 + k * 32), time * 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw Hero morphing at peak!
    const showStage = evoAnim.switched ? evoAnim.toStage : evoAnim.fromStage;
    drawHeroForm(ctx, showStage, {
      x: player.x,
      y: player.y,
      scale: 1.15 + Math.sin(p * Math.PI) * 0.28,
      flap: 1.0,
      glow: 2.2,
      tSec: time,
      drawStandaloneTail: true,
    });

    // Radiant Full-Screen White-Gold Flash Peak (0.38..0.78)
    if (p > 0.35 && p < 0.82) {
      const flash = Math.sin(((p - 0.35) / 0.47) * Math.PI);
      ctx.fillStyle = `rgba(255, 250, 220, ${clamp(flash * 0.92, 0, 0.95)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Bold Digimon Broadcast Banner (0.52..1.25)
    if (p >= 0.50) {
      const bp = easeOutCubic((p - 0.50) / 0.25);
      const nf = EVO_FORMS[evoAnim.toStage];
      ctx.save();
      ctx.globalAlpha = bp;
      const bw = Math.min(W - 28, 430);
      const bh = 74;
      const bx = (W - bw) / 2;
      const by = clamp(H * 0.12, 18, 66);
      roundRectPath(ctx, bx, by, bw, bh, 16);
      ctx.fillStyle = 'rgba(13, 21, 44, 0.88)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.font = '800 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('✦ EVOLUTION! 形态究极蜕变 ✦', W / 2, by + 23);
      ctx.fillStyle = '#fffdf2';
      ctx.font = '700 18px "Songti SC", "PingFang SC", sans-serif';
      ctx.fillText(`进化为 Lv.${nf.lv} ${nf.name}！`, W / 2, by + 47);
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 12px "PingFang SC", sans-serif';
      ctx.fillText(`形态战力 ${evoAnim.oldPower} ➔ ${nf.power}`, W / 2, by + 65);
      ctx.restore();
    }
    ctx.restore();

    if (evoAnim.t >= evoAnim.dur) {
      const nf = EVO_FORMS[evoStage];
      evoAnim = null;
      mode = 'gliding';
      updateHud();
      showToast(`✦ EVOLUTION! 进化为 Lv.${nf.lv} ${nf.fullName || nf.name}（战力 ${nf.power}）！`, 'evo', 4200);
      if (pendingBossAuto) startBossCinematic();
    }
  }

  // =========================================================================
  // 15. 3.5-SECOND CINEMATIC BOSS BEAM CLASH RENDERER (6 TAILORED ENDINGS!)
  // =========================================================================

  function drawMondayBoss(g, bx, by, sc, tSec, damageShake, shrunk) {
    g.save();
    const s = sc * (shrunk ? 0.36 : 1);
    g.translate(bx + (damageShake ? (Math.random() - 0.5) * 14 : 0), by + Math.sin(tSec * 2.6) * 7);
    g.scale(s, s);

    // Dark crimson-violet shadow aura
    const ag = g.createRadialGradient(0, 0, 8, 0, 0, safeR(78));
    ag.addColorStop(0, 'rgba(159, 18, 57, 0.72)');
    ag.addColorStop(0.55, 'rgba(59, 7, 100, 0.48)');
    ag.addColorStop(1, 'rgba(15, 23, 42, 0)');
    g.fillStyle = ag;
    g.beginPath(); g.arc(0, 0, safeR(78), 0, Math.PI * 2); g.fill();

    // Looming Shadow Kaiju Body (made of jagged dark Monday clouds + clockwork)
    g.fillStyle = '#1e1033';
    g.strokeStyle = '#f43f5e';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-42, 26);
    g.quadraticCurveTo(-56, -8, -32, -38);
    g.lineTo(-20, -56);
    g.lineTo(-6, -42);
    g.lineTo(14, -58);
    g.lineTo(28, -36);
    g.quadraticCurveTo(54, -8, 44, 28);
    g.quadraticCurveTo(18, 48, 0, 42);
    g.quadraticCurveTo(-22, 48, -42, 26);
    g.closePath();
    g.fill();
    g.stroke();

    // Glowing angry eyes
    g.fillStyle = '#fb7185';
    g.beginPath(); g.ellipse(-16, -12, safeR(8), safeR(5), 0.25, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(12, -12, safeR(8), safeR(5), -0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff1f2';
    g.beginPath(); g.arc(-17, -12, safeR(2.5), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(11, -12, safeR(2.5), 0, Math.PI * 2); g.fill();

    // Roaring jagged mouth + buck teeth
    g.fillStyle = '#4c0519';
    g.beginPath();
    g.ellipse(-2, 12, safeR(22), safeR(11), 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.fillRect(-10, 2, 7, 8);
    g.fillRect(1, 2, 7, 8);

    // Crown of pulsing Red "99+" Unread Notification Badge!
    const badgeW = 46;
    const badgeH = 22;
    roundRectPath(g, -badgeW / 2, -68, badgeW, badgeH, 11);
    g.fillStyle = '#e11d48';
    g.fill();
    g.strokeStyle = '#fecdd3';
    g.lineWidth = 1.6;
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = '800 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('99+', 0, -56.5);

    g.restore();
  }

  function renderBossCinematic(dt, waterY) {
    if (!bossAnim) return;
    bossAnim.t += dt;
    const t = bossAnim.t;
    const end = bossAnim.ending;
    const city = bossAnim.city;
    const isWin = end.id === 'UR' || end.id === 'SSR' || end.id === 'SR';

    // Screen shake intensity during beam clash & climax
    const shakeMag = (t > 0.6 && t < 2.65) ? (t > 2.2 ? 6.5 : 3.2) : 0;
    const sx = shakeMag ? (Math.random() - 0.5) * shakeMag : 0;
    const sy = shakeMag ? (Math.random() - 0.5) * shakeMag : 0;

    ctx.save();
    ctx.translate(sx, sy);

    // Dramatic dark shadow wash from right side
    const dimG = ctx.createLinearGradient(0, 0, W, 0);
    dimG.addColorStop(0, 'rgba(6, 14, 30, 0.16)');
    dimG.addColorStop(0.55, 'rgba(24, 10, 38, 0.42)');
    dimG.addColorStop(1, 'rgba(46, 6, 32, 0.68)');
    ctx.fillStyle = dimG;
    ctx.fillRect(0, 0, W, H);

    let heroX = W * 0.21;
    let heroY = H * 0.47;
    let bossX = W * 0.79;
    let bossY = H * 0.46;
    const heroScale = W < 500 ? 0.88 : 1.08;
    const bossScale = W < 500 ? 0.76 : 1.04;

    // Climax position choreography (2.25s..3.5s)
    const cp = clamp((t - 2.25) / 1.15, 0, 1);
    let hideBoss = false;
    let bossShrunk = false;
    let heroRetreat = false;

    if (t >= 2.25) {
      if (end.id === 'UR') {
        bossX = lerp(W * 0.79, W + 160, easeOutCubic(cp));
        bossY = lerp(H * 0.46, -60, easeOutCubic(cp));
        if (cp > 0.75) hideBoss = true;
      } else if (end.id === 'SSR') {
        bossShrunk = cp > 0.3;
      } else if (end.id === 'N') {
        heroRetreat = true;
        heroX = lerp(W * 0.21, -90, easeOutCubic(cp));
      }
    }

    // Draw Hero (left)
    if (!heroRetreat || heroX > -70) {
      ctx.save();
      if (heroRetreat) {
        ctx.translate(heroX, heroY);
        ctx.scale(-1, 1);
        drawHeroForm(ctx, evoStage, { x: 0, y: 0, scale: heroScale, flap: 1, glow: 1.4, tSec: time, drawStandaloneTail: true });
      } else {
        drawHeroForm(ctx, evoStage, {
          x: heroX,
          y: heroY,
          scale: heroScale,
          flap: t > 0.5 ? 0.9 : 0.3,
          glow: 1.8,
          tSec: time,
          drawStandaloneTail: true,
        });
      }
      ctx.restore();
    }

    // Draw Monday Shadow Beast (right)
    if (!hideBoss) {
      drawMondayBoss(ctx, bossX, bossY, bossScale, time, t > 2.2 && isWin, bossShrunk);
    } else {
      // Twinkling Team-Rocket star where Boss blasted off!
      ctx.fillStyle = '#fef08a';
      const stX = W * 0.88;
      const stY = H * 0.16;
      const sr = safeR(10 * Math.sin(cp * Math.PI));
      ctx.beginPath();
      ctx.moveTo(stX, stY - sr); ctx.lineTo(stX + sr * 0.3, stY - sr * 0.3);
      ctx.lineTo(stX + sr, stY); ctx.lineTo(stX + sr * 0.3, stY + sr * 0.3);
      ctx.lineTo(stX, stY + sr); ctx.lineTo(stX - sr * 0.3, stY + sr * 0.3);
      ctx.lineTo(stX - sr, stY); ctx.lineTo(stX - sr * 0.3, stY - sr * 0.3);
      ctx.closePath(); ctx.fill();
    }

    // ---- PHASE 2: Epic Beam Clash (0.62s .. 2.75s) ----
    if (t >= 0.62 && !(end.id === 'N' && t > 2.28) && !(end.id === 'EGG' && t > 2.28)) {
      const clashProg = clamp((t - 0.62) / 1.63, 0, 1);
      // Determine clash meeting point X based on outcome
      let clashFrac = 0.50 + Math.sin(time * 16) * 0.03;
      if (t >= 2.25) {
        if (end.id === 'UR') clashFrac = lerp(0.56, 0.98, easeOutCubic(cp));
        else if (end.id === 'SSR') clashFrac = lerp(0.54, 0.88, easeOutCubic(cp));
        else if (end.id === 'SR') clashFrac = 0.52;
        else if (end.id === 'R') clashFrac = lerp(0.52, 0.18, easeOutCubic(cp));
      } else {
        const bias = clamp((bossAnim.totalPower - 85) / 120, -0.14, 0.14);
        clashFrac = 0.50 + bias * clashProg + Math.sin(time * 18) * 0.028;
      }
      const meetX = W * clashFrac;
      const beamY = H * 0.46;

      // Left City Ultimate Beam!
      const heroBeamH = (end.id === 'EGG' ? 6 : (16 + evoStage * 4 + bossAnim.cityLevel * 4)) * (end.id === 'UR' && t > 2.25 ? 2.1 : 1);
      const lGrad = ctx.createLinearGradient(heroX + 18, beamY - heroBeamH, heroX + 18, beamY + heroBeamH);
      lGrad.addColorStop(0, 'rgba(255,255,255,0)');
      lGrad.addColorStop(0.25, city.ultColors[0]);
      lGrad.addColorStop(0.5, '#fffef4');
      lGrad.addColorStop(0.75, city.ultColors[1]);
      lGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lGrad;
      ctx.fillRect(heroX + 16, beamY - heroBeamH, Math.max(4, meetX - (heroX + 16)), heroBeamH * 2);

      // Right Boss 99+ Corruption Beam!
      if (meetX < bossX - 18) {
        const bossBeamH = 22 * (end.id === 'R' && t > 2.25 ? 1.8 : 1);
        const rGrad = ctx.createLinearGradient(meetX, beamY - bossBeamH, meetX, beamY + bossBeamH);
        rGrad.addColorStop(0, 'rgba(159, 18, 57, 0)');
        rGrad.addColorStop(0.28, '#e11d48');
        rGrad.addColorStop(0.5, '#fecdd3');
        rGrad.addColorStop(0.72, '#7e22ce');
        rGrad.addColorStop(1, 'rgba(126, 34, 206, 0)');
        ctx.fillStyle = rGrad;
        ctx.fillRect(meetX, beamY - bossBeamH, Math.max(4, (bossX - 16) - meetX), bossBeamH * 2);

        // Flying 99+ unread red barrage pills!
        ctx.font = '800 11px ui-monospace, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        bossAnim.bullets.forEach(bl => {
          const bp = ((t * 1.45 + bl.phase) % 1);
          const bx = lerp(bossX - 24, meetX + 8, bp);
          const by = beamY + bl.yOff + Math.sin(time * 9 + bl.phase) * 7;
          ctx.fillStyle = '#e11d48';
          roundRectPath(ctx, bx - 18, by - 9, 36, 17, 8);
          ctx.fill();
          ctx.fillStyle = '#fff1f2';
          ctx.fillText(bl.txt, bx, by + 3.5);
        });
      }

      // Blazing Central Clash Core Orb!
      const coreR = safeR(26 + Math.sin(time * 28) * 7 + (t > 2.25 && end.id === 'UR' ? 28 * cp : 0));
      const cg = ctx.createRadialGradient(meetX, beamY, 2, meetX, beamY, coreR);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.45, '#fde047');
      cg.addColorStop(0.8, city.ultColors[0]);
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(meetX, beamY, coreR, 0, Math.PI * 2); ctx.fill();
    }

    // ---- PHASE 3: Outcome-Specific Signature Climax Visuals (2.25s..3.5s) ----
    if (t >= 2.20) {
      if (end.id === 'SR') {
        // 8.7kg Giant Blue Cat drops from the sky to sit on Boss!
        const dropP = easeOutCubic(clamp((t - 2.20) / 0.45, 0, 1));
        const catY = lerp(-55, bossY - 22, dropP);
        drawBlueCatGuardian(ctx, bossX, catY, W < 500 ? 1.85 : 2.4, time);
        if (dropP > 0.85) {
          // Dizzy stars orbiting Boss!
          for (let s = 0; s < 4; s++) {
            const a = time * 6 + (s * Math.PI) / 2;
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(bossX + Math.cos(a) * 34, bossY - 42 + Math.sin(a) * 10, safeR(3.5), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (end.id === 'R') {
        // Knock out 2 comical white buck teeth flying off the Boss!
        const tp = clamp((t - 2.20) / 1.0, 0, 1);
        [0, 1].forEach(ti => {
          const tx = bossX - 18 - tp * (95 + ti * 35);
          const ty = bossY + 6 - Math.sin(tp * Math.PI) * 95 + ti * 14;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(tp * 8 * (ti === 0 ? -1 : 1));
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          roundRectPath(ctx, -6, -8, 12, 16, 3);
          ctx.fill(); ctx.stroke();
          ctx.restore();
        });
      } else if (end.id === 'EGG') {
        // Monday Beast traps tiny firefly inside an 8:30 Monday Meeting Calendar Cage!
        const cageP = easeOutCubic(clamp((t - 2.25) / 0.5, 0, 1));
        const cw = 112;
        const ch = 84;
        const cx = heroX - cw / 2;
        const cy = lerp(-90, heroY - ch / 2, cageP);
        roundRectPath(ctx, cx, cy, cw, ch, 12);
        ctx.fillStyle = 'rgba(225, 29, 72, 0.25)';
        ctx.fill();
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(cx, cy, cw, 24);
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 11.5px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📅 8:30 周一早会', heroX, cy + 16);
      } else if (end.id === 'N') {
        // Cozy retreat dust puffs + pillow icon!
        ctx.font = '700 14px "PingFang SC", sans-serif';
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.fillText('💨 战略撤退 ➔ 被窝!', W * 0.28, heroY - 26);
      } else if ((end.id === 'UR' || end.id === 'SSR') && Math.random() < 0.2) {
        // Victory sky fireworks!
        fireworks.push({
          x: W * (0.2 + Math.random() * 0.6),
          y: H * (0.14 + Math.random() * 0.35),
          maxR: 38 + Math.random() * 32,
          life: 0.9,
          maxLife: 0.9,
          color: city.ultColors[Math.floor(Math.random() * city.ultColors.length)],
        });
      }
    }

    // ---- Top VS Power Banner + Bottom Cinematic Subtitle ----
    ctx.restore(); // undo screen shake for crisp HUD overlay

    const topW = Math.min(W - 20, 460);
    const topX = (W - topW) / 2;
    roundRectPath(ctx, topX, 10, topW, 38, 19);
    ctx.fillStyle = 'rgba(10, 17, 36, 0.86)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${W < 420 ? 11 : 12.5}px "PingFang SC", -apple-system, sans-serif`;
    ctx.fillStyle = '#fde047';
    ctx.fillText(
      `Lv.${bossAnim.form.lv}${bossAnim.form.short} · 战力 ${bossAnim.totalPower}  ⚔️ VS ⚔️  周一暗影巨兽`,
      W / 2,
      29
    );

    const botW = Math.min(W - 20, 480);
    const botX = (W - botW) / 2;
    const botY = H - 46;
    roundRectPath(ctx, botX, botY, botW, 34, 17);
    ctx.fillStyle = 'rgba(10, 17, 36, 0.88)';
    ctx.fill();
    ctx.strokeStyle = t >= 2.25 ? '#fde047' : 'rgba(94, 234, 212, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    let subTxt = `${city.icon} ${city.short}圣域共鸣 · 必杀「${city.ultName}」蓄力！`;
    if (t >= 2.25) subTxt = end.shortCallout;
    else if (t >= 0.62) subTxt = `⚡ 全力对波！「${city.ultName}」VS「99+ 未读洪流」！`;
    ctx.fillStyle = '#fffdf2';
    ctx.font = `700 ${W < 420 ? 11.5 : 13}px "PingFang SC", sans-serif`;
    ctx.fillText(subTxt, W / 2, botY + 17);

    if (bossAnim.t >= bossAnim.dur) {
      openEndingModal();
    }
  }

  // =========================================================================
  // 16. PERSONALIZED 1080×1350 VERTICAL SHAREABLE POSTER PNG GENERATOR
  // =========================================================================

  function renderPosterToCanvas(ba, postcardImg) {
    const Wp = 1080;
    const Hp = 1350;
    const off = document.createElement('canvas');
    off.width = Wp;
    off.height = Hp;
    const g = off.getContext('2d');

    const city = ba.city;
    const form = ba.form;
    const end = ba.ending;
    const cityMeta = CITY_LEVEL_META[ba.cityLevel];

    // 1. Deep Starry Aurora Night Background
    const bg = g.createLinearGradient(0, 0, Wp, Hp);
    bg.addColorStop(0, '#071024');
    bg.addColorStop(0.45, '#112244');
    bg.addColorStop(1, '#1d183b');
    g.fillStyle = bg;
    g.fillRect(0, 0, Wp, Hp);

    // Shimmering Aurora Ribbons
    const drawRibbon = (yBase, c1, c2) => {
      const ag = g.createLinearGradient(0, yBase - 85, 0, yBase + 95);
      ag.addColorStop(0, 'rgba(0,0,0,0)');
      ag.addColorStop(0.45, c1);
      ag.addColorStop(0.75, c2);
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = ag;
      g.beginPath();
      g.moveTo(0, yBase + 95);
      for (let x = 0; x <= Wp; x += 24) {
        g.lineTo(x, yBase + Math.sin(x * 0.006) * 28 + Math.cos(x * 0.011) * 14);
      }
      g.lineTo(Wp, yBase + 95);
      g.closePath();
      g.fill();
    };
    drawRibbon(150, 'rgba(56, 224, 186, 0.28)', 'rgba(56, 189, 248, 0.14)');
    drawRibbon(220, 'rgba(192, 132, 252, 0.22)', 'rgba(250, 204, 21, 0.12)');

    // Delicate Starfield
    for (let i = 0; i < 140; i++) {
      const sx = (i * 173.7) % Wp;
      const sy = (i * 129.3) % Hp;
      g.fillStyle = `rgba(255, 248, 224, ${0.22 + (i % 5) * 0.14})`;
      g.beginPath(); g.arc(sx, sy, safeR(0.9 + (i % 4) * 0.55), 0, Math.PI * 2); g.fill();
    }

    // Museum Double-Gold Border
    g.strokeStyle = 'rgba(246, 211, 139, 0.62)';
    g.lineWidth = 3;
    g.strokeRect(34, 34, Wp - 68, Hp - 68);
    g.strokeStyle = 'rgba(246, 211, 139, 0.25)';
    g.lineWidth = 1.5;
    g.strokeRect(46, 46, Wp - 92, Hp - 92);

    // 2. Top Kicker + Tier Badge + Exclusive Ending Headline
    g.textAlign = 'center';
    g.fillStyle = '#fde6a2';
    g.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    g.fillText('SKY DRIFT · AURORA EVOLUTION · 终局战报海报', Wp / 2, 102);

    // Tier Pill Badge
    roundRectPath(g, Wp / 2 - 210, 124, 420, 48, 24);
    g.fillStyle = end.stampBg;
    g.fill();
    g.strokeStyle = '#fff5cc';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#fffdf2';
    g.font = '800 24px "PingFang SC", -apple-system, sans-serif';
    g.fillText(end.badge, Wp / 2, 156);

    g.fillStyle = '#fff9ec';
    g.font = '700 42px "Songti SC", "Noto Serif CJK SC", Georgia, serif';
    g.fillText(end.title, Wp / 2, 232);

    // 3. Real HD Travel Postcard Polaroid Frame (16:9 focal-cropped!)
    const pcX = 90;
    const pcY = 266;
    const pcW = 900;
    const pcH = 478;
    const imgH = 382;

    g.save();
    g.shadowColor = 'rgba(0, 0, 0, 0.45)';
    g.shadowBlur = 28;
    g.shadowOffsetY = 12;
    g.fillStyle = '#fcf8ef';
    roundRectPath(g, pcX, pcY, pcW, pcH, 20);
    g.fill();
    g.restore();

    g.strokeStyle = '#dca43d';
    g.lineWidth = 3;
    roundRectPath(g, pcX, pcY, pcW, pcH, 20);
    g.stroke();

    const ix = pcX + 20;
    const iy = pcY + 20;
    const iw = pcW - 40;
    const ih = imgH;

    g.save();
    roundRectPath(g, ix, iy, iw, ih, 12);
    g.clip();
    if (postcardImg && postcardImg.naturalWidth > 0 && postcardImg.naturalHeight > 0) {
      const ir = postcardImg.naturalWidth / postcardImg.naturalHeight;
      const tr = iw / ih;
      let sx = 0, sy = 0, sw = postcardImg.naturalWidth, sh = postcardImg.naturalHeight;
      if (ir > tr) {
        sw = sh * tr;
        sx = (postcardImg.naturalWidth - sw) * city.cropX;
      } else {
        sh = sw / tr;
        sy = (postcardImg.naturalHeight - sh) * city.cropY;
      }
      g.drawImage(postcardImg, sx, sy, sw, sh, ix, iy, iw, ih);
    } else {
      const fb = g.createLinearGradient(ix, iy, ix, iy + ih);
      fb.addColorStop(0, city.skyLevels[ba.cityLevel][0]);
      fb.addColorStop(0.55, city.skyLevels[ba.cityLevel][2]);
      fb.addColorStop(1, city.skyLevels[ba.cityLevel][3]);
      g.fillStyle = fb;
      g.fillRect(ix, iy, iw, ih);
    }
    g.restore();

    // Postcard bottom caption row
    g.textAlign = 'left';
    g.fillStyle = '#241b12';
    g.font = '700 28px "Songti SC", "Noto Serif CJK SC", Georgia, serif';
    g.fillText(`${city.icon} ${city.name}`, ix + 6, iy + ih + 46);

    g.textAlign = 'right';
    g.fillStyle = '#9a6210';
    g.font = '800 22px "PingFang SC", sans-serif';
    g.fillText(`${cityMeta.badge} (+${cityMeta.power})`, pcX + pcW - 24, iy + ih + 44);

    // 4. Mid Showcase: Live Vector Final Evolution Form + Dual Power & Percentile Badge
    const boxY = 776;
    const boxH = 266;
    roundRectPath(g, 90, boxY, 900, boxH, 22);
    g.fillStyle = 'rgba(255, 255, 255, 0.06)';
    g.fill();
    g.strokeStyle = 'rgba(248, 214, 134, 0.45)';
    g.lineWidth = 2;
    g.stroke();

    // Left: Celestial Emblem with Final Evolution Hero Form!
    const avCx = 278;
    const avCy = boxY + 136;
    const avBg = g.createRadialGradient(avCx, avCy, 12, avCx, avCy, safeR(118));
    avBg.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
    avBg.addColorStop(0.6, 'rgba(94, 234, 212, 0.14)');
    avBg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    g.fillStyle = avBg;
    g.beginPath(); g.arc(avCx, avCy, safeR(118), 0, Math.PI * 2); g.fill();

    drawHeroForm(g, form.lv - 1, {
      x: avCx + 18,
      y: avCy + 6,
      scale: 2.05,
      flap: 0.45,
      glow: 1.4,
      tSec: 1.2,
      drawStandaloneTail: true,
    });

    // Right: Form Name, Dual Power Breakdown & Giant Beat-Percentile Badge!
    const rx = 474;
    g.textAlign = 'left';
    g.fillStyle = '#fde68a';
    g.font = '700 20px "PingFang SC", sans-serif';
    g.fillText('最终进化形态', rx, boxY + 48);

    g.fillStyle = '#ffffff';
    g.font = '700 32px "Songti SC", "PingFang SC", sans-serif';
    g.fillText(`${form.icon} Lv.${form.lv} ${form.name}`, rx, boxY + 88);

    g.fillStyle = '#cbd5e1';
    g.font = '500 21px "PingFang SC", sans-serif';
    g.fillText(`形态战力 ${ba.evoPower}  +  城建圣域 ${ba.cityPower}  +  倔强经验 ${ba.gritPower}`, rx, boxY + 132);

    // Total Power & Beat Percentile Pill
    roundRectPath(g, rx, boxY + 156, 480, 76, 16);
    const pGrad = g.createLinearGradient(rx, boxY + 156, rx + 480, boxY + 232);
    pGrad.addColorStop(0, 'rgba(250, 204, 21, 0.28)');
    pGrad.addColorStop(1, 'rgba(94, 234, 212, 0.22)');
    g.fillStyle = pGrad;
    g.fill();
    g.strokeStyle = '#fde047';
    g.lineWidth = 2;
    g.stroke();

    g.fillStyle = '#fef08a';
    g.font = '800 34px ui-monospace, "PingFang SC", sans-serif';
    g.fillText(`总战力 ${ba.totalPower}`, rx + 24, boxY + 206);

    g.textAlign = 'right';
    g.fillStyle = '#5eead4';
    g.font = '800 28px "PingFang SC", sans-serif';
    g.fillText(`击败了 ${end.beatPct}% 访客`, rx + 458, boxY + 204);

    // 5. Bottom Story Quote & Colophon
    g.textAlign = 'center';
    g.fillStyle = 'rgba(235, 242, 252, 0.88)';
    g.font = '400 22px "PingFang SC", sans-serif';
    const maxChars = 34;
    const rawStory = end.story;
    const lines = [];
    for (let i = 0; i < rawStory.length; i += maxChars) {
      lines.push(rawStory.slice(i, i + maxChars));
    }
    lines.slice(0, 3).forEach((ln, li) => {
      g.fillText(ln, Wp / 2, 1106 + li * 38);
    });

    g.fillStyle = 'rgba(246, 211, 139, 0.78)';
    g.font = '600 19px ui-monospace, SFMono-Regular, Menlo, monospace';
    g.fillText(
      `ALAN'S ARCADE · LIANGJING.ME · ${new Date().toISOString().slice(0, 10)}`,
      Wp / 2,
      Hp - 74
    );

    return off;
  }

  function generateVerticalPosterPng(ba) {
    const btn = document.getElementById('sd-gen-poster');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '✨ 正在绘制 1080×1350 高清海报…';
    }

    const loadImg = src => new Promise(resolve => {
      if (typeof Image === 'undefined') { resolve(null); return; }
      const im = new Image();
      im.crossOrigin = 'anonymous';
      let done = false;
      const finish = ok => { if (!done) { done = true; resolve(ok ? im : null); } };
      im.onload = () => finish(true);
      im.onerror = () => finish(false);
      setTimeout(() => finish(false), 5000);
      im.src = src;
    });

    return loadImg(ba.city.postcard).then(im => {
      const off = renderPosterToCanvas(ba, im);
      let dataUrl = '';
      try {
        dataUrl = off.toDataURL('image/png');
      } catch {
        // Fallback redraw without cross-origin image if tainted
        dataUrl = renderPosterToCanvas(ba, null).toDataURL('image/png');
      }

      const prevWrap = document.getElementById('sd-poster-preview-wrap');
      const prevImg = document.getElementById('sd-poster-img');
      if (prevWrap && prevImg && dataUrl) {
        prevImg.src = dataUrl;
        prevWrap.hidden = false;
      }

      try {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `sky-drift-${ba.city.id}-${ba.ending.id.toLowerCase()}-${ba.totalPower}.png`;
        a.click();
        showToast('📥 1080×1350 竖版战报海报已开始下载！', 'evo', 3600);
      } catch {
        showToast('✨ 海报已生成，可长按预览图保存分享！', 'normal', 3200);
      }

      if (btn) {
        btn.disabled = false;
        btn.textContent = '📥 重新下载 1080×1350 竖版海报 PNG';
      }
      return dataUrl;
    });
  }

  // =========================================================================
  // 17. MASTER RENDER PIPELINE
  // =========================================================================

  function renderFrame(dt) {
    if (W <= 0 || H <= 0) return;

    const city = getCurrentCity();
    const cst = getCurrentCityState();

    // Smoothly animate environment level (0 → 1 → 2 → 3) so landmarks grow gracefully!
    if (mode === 'cover') {
      // Rich scenic preview behind opening city picker
      cst.envVis = 1.85;
    } else if (cst.envVis < cst.level) {
      cst.envVis = Math.min(cst.level, cst.envVis + dt * 0.95);
    } else if (cst.envVis > cst.level) {
      cst.envVis = Math.max(cst.level, cst.envVis - dt * 1.4);
    }
    const envVis = cst.envVis;
    const waterY = H * 0.76;

    // 1. Multi-stop Progressive Sky Gradient (Lv.0..Lv.3)
    const sky = ctx.createLinearGradient(0, 0, 0, waterY);
    sky.addColorStop(0, sampleLevelHex(city.skyLevels, envVis, 0));
    sky.addColorStop(0.38, sampleLevelHex(city.skyLevels, envVis, 1));
    sky.addColorStop(0.74, sampleLevelHex(city.skyLevels, envVis, 2));
    sky.addColorStop(1, sampleLevelHex(city.skyLevels, envVis, 3));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, waterY + 2);

    // 2. Bespoke Single-City 4-Level Progressive Architecture & Nature
    if (city.id === 'banff') drawBanffLandscape(envVis, waterY);
    else if (city.id === 'kyoto') drawKyotoLandscape(envVis, waterY);
    else if (city.id === 'paris') drawParisLandscape(envVis, waterY);
    else if (city.id === 'xin') drawXinjiangLandscape(envVis, waterY);
    else drawGothenburgLandscape(envVis, waterY);

    // 3. Water / Fjord / Seine Reflections & Paris Cruise Boats
    drawWaterPlane(city, envVis, waterY, dt);

    // 4. Lv.3 Sanctum Wonders (Aurora Dome + Meteor Shower + Light-Spirit Birds)
    drawSanctumLv3Wonders(city, envVis, waterY, dt);

    // 5. Biome Weather Particles
    drawWeather(city, envVis, waterY, dt);

    // 6. Playful Storm Cloud (briefly sweeps sky after a wrong City Quiz)
    if (stormCloud) {
      stormCloud.x += stormCloud.vx * dt;
      stormCloud.life -= dt;
      ctx.save();
      ctx.fillStyle = 'rgba(51, 65, 85, 0.85)';
      ctx.beginPath();
      ctx.arc(stormCloud.x, stormCloud.y, safeR(26), 0, Math.PI * 2);
      ctx.arc(stormCloud.x - 24, stormCloud.y + 6, safeR(20), 0, Math.PI * 2);
      ctx.arc(stormCloud.x + 24, stormCloud.y + 6, safeR(20), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.72)';
      ctx.lineWidth = 1.6;
      for (let r = -16; r <= 16; r += 8) {
        ctx.beginPath();
        ctx.moveTo(stormCloud.x + r, stormCloud.y + 22);
        ctx.lineTo(stormCloud.x + r - 4, stormCloud.y + 34);
        ctx.stroke();
      }
      ctx.restore();
      if (stormCloud.life <= 0 || stormCloud.x < -120) stormCloud = null;
    }

    // 7. Gameplay Layer OR Boss Cinema Layer OR Evolution Layer
    if (mode === 'boss') {
      renderBossCinematic(dt, waterY);
    } else if (mode === 'evolving') {
      renderEvolutionAnimation(dt);
    } else {
      drawStarlightOrbs(dt, waterY);
      drawCitySanctumLantern(dt, waterY);
      updateAndDrawLiveHero(dt, waterY);
    }

    // 8. Resonance Ripples
    ripples.forEach(rp => {
      if (rp.delay > 0) { rp.delay -= dt; return; }
      rp.r += 215 * dt;
      rp.alpha -= 0.85 * dt;
      if (rp.alpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = clamp(rp.alpha, 0, 1);
        ctx.lineWidth = Math.max(0.8, rp.width);
        ctx.beginPath(); ctx.arc(rp.x, rp.y, safeR(rp.r), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
    ripples = ripples.filter(rp => rp.alpha > 0.01 && rp.r < rp.maxR);

    // 9. Stardust Sparks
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
        ctx.beginPath(); ctx.arc(sp.x, sp.y, safeR(sp.r * a), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    });
    sparks = sparks.filter(sp => sp.life > 0);

    // 10. Sky Fireworks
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

    // 11. Full-Sky City Upgrade Shockwave
    if (skyWave) {
      skyWave.r += 880 * dt;
      const a = clamp(1 - skyWave.r / skyWave.maxR, 0, 1);
      if (a > 0.01) {
        ctx.save();
        if (a > 0.56) {
          ctx.fillStyle = `rgba(255, 244, 196, ${(a - 0.56) * 0.44})`;
          ctx.fillRect(0, 0, W, H);
        }
        ctx.strokeStyle = skyWave.lv >= 3 ? `rgba(254, 240, 138, ${a})` : `rgba(94, 234, 212, ${a})`;
        ctx.lineWidth = Math.max(1.5, 11 * a);
        ctx.beginPath(); ctx.arc(skyWave.x, skyWave.y, safeR(skyWave.r), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else {
        skyWave = null;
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

  // =========================================================================
  // 18. LOOP, TIMERS, RESIZE & ONE-HAND POINTER / KEYBOARD CONTROLS
  // =========================================================================

  let lastHudSec = EXPLORE_DURATION;

  function loop(ts) {
    if (host.hidden || document.hidden) {
      rafId = null;
      return;
    }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastTs) / 1000 || 0.016));
    lastTs = ts;
    time += dt;

    if (mode === 'gliding' || mode === 'cover') {
      const cst = getCurrentCityState();
      scrollX += (68 + cst.level * 16) * dt;
    }

    if (mode === 'gliding') {
      timeLeft = Math.max(0, timeLeft - dt);
      const secNow = Math.ceil(timeLeft);
      if (secNow !== lastHudSec) {
        lastHudSec = secNow;
        updateHud();
      }
      if (timeLeft <= 0) {
        // Auto-pulse and announce Boss arrival when timer finishes!
        showToast('⏰ 探索倒计时结束！周一暗影巨兽降临，准备迎战！', 'evo', 2400);
        startBossCinematic();
      }
    } else if (mode === 'quiz' || mode === 'evolving') {
      // Gently pause timer inside quiz/evolution so player never feels rushed reading!
      if (timeLeft <= 0) pendingBossAuto = true;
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
    player.x = clamp(player.x, 36, W - 36);
    player.y = clamp(player.y, 38, H * 0.72);
    player.tx = clamp(player.tx, 36, W - 36);
    player.ty = clamp(player.ty, 38, H * 0.72);
    cityLantern.targetX = clamp(cityLantern.targetX, W * 0.45, W - 52);
    cityLantern.targetY = clamp(cityLantern.targetY, 54, H * 0.64);
  }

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

    if (getCurrentCityState().level < 3 && Math.hypot(pt.x - cityLantern.x, pt.y - cityLantern.y) < 62) {
      player.autoToLantern = true;
    }

    ripples.push({
      x: pt.x, y: pt.y, r: 4, maxR: 32, delay: 0, alpha: 0.52,
      color: 'rgba(255, 240, 186, 0.7)', width: 1.4,
    });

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

  window.addEventListener('keyup', e => { keys.delete(e.code); });

  // =========================================================================
  // 19. BUTTON & TAB BINDINGS
  // =========================================================================

  document.querySelectorAll('.sd-cover-city-btn').forEach(btn => {
    btn.addEventListener('click', () => selectCity(Number(btn.dataset.city), false));
  });
  citySelect.addEventListener('change', () => selectCity(Number(citySelect.value), true));

  document.getElementById('sd-start-btn').addEventListener('click', startRun);
  document.getElementById('sd-call-btn').addEventListener('click', () => triggerResonance());
  document.getElementById('sd-boss-btn').addEventListener('click', startBossCinematic);
  document.getElementById('sd-view-card-btn').addEventListener('click', openPostcardModal);
  document.getElementById('sd-restart-btn').addEventListener('click', resetAll);

  document.getElementById('sd-sfx-btn').addEventListener('click', () => {
    sfxOn = !sfxOn;
    const btn = document.getElementById('sd-sfx-btn');
    btn.classList.toggle('is-on', sfxOn);
    btn.innerHTML = sfxOn ? '🎵<span class="sd-hide-sm"> 钟琴</span>' : '🔇<span class="sd-hide-sm"> 静音</span>';
    if (sfxOn) playBell(587.33, 0.06, 1.0, 0);
  });

  window.addEventListener('resize', () => { if (!host.hidden) resize(); });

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

  // =========================================================================
  // 20. BOOTSTRAP
  // =========================================================================

  initStaticBackdrop();
  resize();
  relocateCityLantern(true);
  resetSkyEntities();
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
