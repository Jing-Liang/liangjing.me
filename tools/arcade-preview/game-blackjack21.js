(() => {
  'use strict';

  const panel = document.getElementById('panel-blackjack21');
  if (!panel) return;
  if (panel.querySelector('.bj-game')) panel.innerHTML = '';

  const START_CHIPS = 10;
  const MAX_CHIPS_CAP = 12;
  const BASE_STAKE = 2;
  const MAX_RAISE_STEPS = 2;
  const SHIELD_ABSORB = 2;
  const BASE_QUIZ_ATTEMPTS = 3;
  const BASE_BUST_CAP = 21;
  const MAX_BLESSING_LEVEL = 2;

  const suits = ['♠', '♥', '♦', '♣'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  const witchRules = [
    {
      id: 'cap24',
      icon: '🐾',
      name: '蓝猫压秤 · 24 点场',
      shortTag: '爆牌上限 24',
      desc: '本轮双方爆牌上限提升至 24 点，大胆博高点！',
    },
    {
      id: 'seven',
      icon: '🍀',
      name: '7 点暴击',
      shortTag: '每张 7 +5 分',
      desc: '双方手牌每有 1 张 7，结算额外 +5 分（绝不爆牌）',
    },
    {
      id: 'allin',
      icon: '⚡',
      name: '双倍筹码局',
      shortTag: '本轮赌注 ×2',
      desc: '本轮赌注直接翻倍（2→4 筹，加注同翻倍），一把定乾坤！',
    },
    {
      id: 'flush_shield',
      icon: '🛡️',
      name: '同色免伤',
      shortTag: '同色抵伤 2 筹',
      desc: '手牌全红(♥♦)或全黑(♠♣)且 ≥2 张时，落败免扣 2 枚筹码（标准局 0 伤）',
    },
    {
      id: 'min_ace',
      icon: '✨',
      name: '最小牌化 A',
      shortTag: '最小牌变 A',
      desc: '手牌中最小的非 A 牌自动视作 A（计 1 或 11 点，取最优）',
    },
    {
      id: 'dealer_stop16',
      icon: '🛑',
      name: '阿蓝 16 点必停',
      shortTag: '阿蓝 ≥16 必停',
      desc: '本轮阿蓝基础点数达到 ≥16 点时强制停牌，不得补牌！',
    },
    {
      id: 'crimson',
      icon: '♦️',
      name: '绯红加护',
      shortTag: '红牌上限 +2',
      desc: '双方每抽到 1 张红牌（♥/♦），本轮爆牌上限 +2',
    },
  ];

  const skills = [
    { id: 'cat', tier: 'UR', icon: '🐾', name: '8.7kg 蓝猫压秤', shortDesc: '本轮爆牌上限 +4（爆牌可救）', desc: '本轮你的爆牌上限 +4（爆牌时也可抢救）。' },
    { id: 'swap', tier: 'UR', icon: '🀄', name: '红中碰！换牌', shortDesc: '与阿蓝互换最后一张牌', desc: '用你最后一张牌交换阿蓝的最后一张牌。' },
    { id: 'precision', tier: 'SSR', icon: '🎯', name: '3GPP 精准指定', shortDesc: '直抽牌堆最高不爆牌', desc: '从牌堆抽出一张使你总分最高且不爆牌的牌。' },
    { id: 'raise', tier: 'SSR', icon: '🔥', name: '传奇荷官加注', shortDesc: '胜出额外 +2 筹（输不亏）', desc: '本轮若你胜出，额外追加 +2 筹码伤害（输牌不受影响，可叠加）。' },
    { id: 'shield', tier: 'SSR', icon: '🛡️', name: '防风衣护盾', shortDesc: '本轮落败免扣 2 枚筹码', desc: '本轮获得 1 层护盾，落败抵挡 2 枚筹码伤害（标准局免伤归 0）。' },
    { id: 'drone', tier: 'SR', icon: '🔍', name: '无人机透视', shortDesc: '看牌堆顶接下来 2 张牌', desc: '透视牌堆顶部接下来的 2 张牌。' },
    { id: 'rewind', tier: 'SR', icon: '⏪', name: 'Pocket 4 倒带', shortDesc: '退回刚抽的最后一张牌', desc: '把你刚抽到的最后一张牌退回牌堆顶（可抢救）。' },
    { id: 'freeze', tier: 'SR', icon: '🚫', name: '微信已读不回', shortDesc: '封锁阿蓝，本轮禁补牌', desc: '本轮封锁阿蓝，禁止他继续要牌。' },
  ];

  const blessings = [
    { id: 'seven_lib', icon: '🍀', tag: '爆发加分', name: '7 的解放', desc: '刚好凑满上限或手中有 7 时，结算额外 +8 分（绝不爆牌）。' },
    { id: 'crimson_form', icon: '❤️', tag: '红牌增益', name: '绯色之形', desc: '每抽到 1 张红牌（♥/♦），上限 +1 且额外 +2 分。' },
    { id: 'black_humor', icon: '♠️', tag: '黑牌增益', name: '黑色幽默', desc: '每抽到 1 张黑牌（♠/♣），上限 +1 且额外 +2 分。' },
    { id: 'cat_cap', icon: '🐾', tag: '上限强化', name: '蓝猫压秤·永久', desc: '你的基础爆牌上限永久 +3。' },
    { id: 'rose_reef', icon: '🪨', tag: '干扰阿蓝', name: '玫瑰暗礁', desc: '每轮往阿蓝牌堆顶藏 1 张 10 点废牌（提高他爆牌概率）。' },
    { id: 'ace', icon: '🃏', tag: '护盾免伤', name: '王牌护甲', desc: '手中有 A 时，落败自动抵挡 2 枚筹码伤害。' },
    { id: 'chip_vault', icon: '🪙', tag: '赢局回筹', name: '暗袋返筹', desc: '每赢下一小局自动额外回复 +1 枚筹码（最高叠至 12 枚）。' },
    { id: 'blackjack_crit', icon: '👑', tag: '21点暴击', name: '21 点宗师', desc: '基础点数恰好凑出 21 点并胜出时，额外暴击 +1 筹码。' },
  ];

  const blessingLv2Desc = {
    seven_lib: '强效：刚好凑满上限或手中有 7 时，结算额外 +12 分（绝不爆牌）。',
    crimson_form: '强效：每抽到 1 张红牌（♥/♦），上限 +2 且额外 +3 分。',
    black_humor: '强效：每抽到 1 张黑牌（♠/♣），上限 +2 且额外 +3 分。',
    cat_cap: '强效：你的基础爆牌上限永久 +5。',
    rose_reef: '强效：每轮往阿蓝牌堆顶藏 2 张 10 点废牌。',
    ace: '强效：手中有 A 时，落败自动抵挡 3 枚筹码伤害。',
    chip_vault: '强效：每赢下一小局自动额外回复 +2 枚筹码（最高叠至 12 枚）。',
    blackjack_crit: '强效：基础点数恰好凑出 21 点并胜出时，额外暴击 +2 筹码。',
  };

  const fallbackQuestions = [
    {
      id: 901,
      category: '履历与工作',
      q: '我毕业后的第一份兼职是什么？',
      options: ['英语家教', '扑克比赛裁判', '桌游设计', '我不知道 / 谁在乎'],
      answer: 1,
      idkIndex: 3,
      difficulty: 'medium',
      fact: '毕业后第一份兼职是扑克比赛裁判',
      roast: '真当过扑克比赛裁判，别想在我面前偷鸡！',
    },
    {
      id: 902,
      category: '生活冷知识',
      q: '阿蓝家的蓝猫上秤有多重？',
      options: ['5.2 kg', '6.8 kg', '8.7 kg', '我不知道 / 谁在乎'],
      answer: 2,
      idkIndex: 3,
      difficulty: 'easy',
      fact: '家的蓝猫重达 8.7 kg',
      roast: '8.7kg 压秤名不虚传！',
    },
    {
      id: 903,
      category: '履历与工作',
      q: '我在哪里工作的时间最长？',
      options: ['vivo', 'OPPO', 'Huawei', '我不知道 / 谁在乎'],
      answer: 0,
      idkIndex: 3,
      difficulty: 'easy',
      fact: '在 vivo 工作的时间最长',
      roast: '在 vivo 做 5G/6G 通信标准十年，攒下 150+ 项专利授权。',
    },
  ];

  const bossMoves = {
    pressure: { name: '荷官补牌加压', hint: '你要牌后若阿蓝点数偏低，会立刻补一张明牌。' },
    ice: { name: '微信冻结', hint: '你下次要牌后，答题与王牌暂时冻结（再要一张或停牌解冻）。' },
  };

  const reactions = {
    win: '这一手够狠！牌面清清楚楚，筹码归你。',
    lose: '看看我的牌面——这张丝绒桌还认得老荷官！',
    tie: '点数打平，原筹码退回。洗副新牌接着打！',
  };

  panel.innerHTML = `
    <div class="bj-game">
      <div class="bj-header">
        <div class="bj-title-wrap">
          <p class="bj-kicker">ALAN'S BLACKJACK · 全员明牌巫术局</p>
          <h2>🃏 阿蓝的 21 点牌局</h2>
        </div>
        <div class="bj-tools">
          <button class="bj-control bj-sound-btn" data-bj-action="sound" type="button" aria-label="音效开关"></button>
          <button class="bj-control" data-bj-action="rules" type="button">📖 规则</button>
          <button class="bj-control" data-bj-action="restart" type="button">↺ 重开</button>
        </div>
      </div>
      <div class="bj-frame">
        <div class="bj-stage-wrap">
          <div class="bj-table"></div>
          <div class="bj-vfx-layer" aria-hidden="true"></div>
          <div class="bj-finale-layer" hidden></div>
        </div>
      </div>
      <dialog class="bj-dialog ljq-dark"></dialog>
      <p class="bj-sr" aria-live="polite"></p>
    </div>`;

  const root = panel.querySelector('.bj-game');
  const table = root.querySelector('.bj-table');
  const vfxLayer = root.querySelector('.bj-vfx-layer');
  const finaleLayer = root.querySelector('.bj-finale-layer');
  const dialog = root.querySelector('.bj-dialog');
  const soundButton = root.querySelector('[data-bj-action="sound"]');
  const live = root.querySelector('.bj-sr');

  let match;
  let round;
  let quizSession;
  let modal = '';
  let quiz = null;
  let rewardList = [];
  let pendingEggToast = null;
  let dealerTimer = null;
  let finaleTimer = null;
  let finalePhase = '';
  const FINALE_HOLD_MS = 1300;
  let audioContext = null;
  let active = !panel.hidden;
  let modalTrigger = '';
  let soundEnabled = readStorage('bj21-sound') !== 'off';
  let hideIntro = readStorage('bj21-hide-intro') === '1';
  let introShown = false;

  function escapeHtml(str) {
    if (window.LJQuizCore && typeof window.LJQuizCore.escapeHtml === 'function') {
      return window.LJQuizCore.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  }

  function store(key, value) {
    try { window.localStorage.setItem(key, value); } catch { /* optional */ }
  }

  function syncSoundButton() {
    soundButton.innerHTML = soundEnabled
      ? '<span aria-hidden="true">🔊</span><span class="bj-btn-label"> 音效开</span>'
      : '<span aria-hidden="true">🔇</span><span class="bj-btn-label"> 音效关</span>';
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    soundButton.setAttribute('aria-label', soundEnabled ? '音效已开启，点击关闭' : '音效已关闭，点击开启');
    soundButton.title = soundEnabled ? '音效开' : '音效关';
  }

  function tone(cue, step = 0) {
    if (!soundEnabled) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const map = {
      deal: [240 + step * 35, 350 + step * 45],
      raise: [349, 440, 587],
      skill: [392, 523, 659, 784],
      law: [440, 554, 659, 880],
      blessing: [523.25, 659.25, 783.99, 1046.5, 1318.5],
      gold: [392, 523, 659, 784, 1046],
      shield: [523, 392, 659],
      win: [330, 440, 523, 659],
      lose: [311, 247, 185],
      tick: [360],
    };
    const notes = map[cue] || map.tick;
    const isHarp = cue === 'blessing';
    try {
      audioContext ||= new Audio();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      notes.forEach((frequency, index) => {
        const start = audioContext.currentTime + index * (isHarp ? 0.052 : 0.068);
        const oscillator = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        oscillator.type = (cue === 'deal' || isHarp) ? 'triangle' : (cue === 'lose' ? 'sawtooth' : 'sine');
        oscillator.frequency.value = frequency;
        envelope.gain.setValueAtTime(0.001, start);
        envelope.gain.exponentialRampToValueAtTime(
          cue === 'lose' ? 0.065 : (isHarp ? 0.072 : 0.085),
          start + 0.016,
        );
        envelope.gain.exponentialRampToValueAtTime(0.001, start + (isHarp ? 0.24 : 0.17));
        oscillator.connect(envelope).connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + (isHarp ? 0.25 : 0.18));
      });
    } catch { /* audio optional */ }
  }

  function shuffle(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
    return shuffled;
  }

  function isRed(card) {
    return card.suit === '♥' || card.suit === '♦';
  }

  function formatCardChip(card) {
    return `<span class="bj-inline-card${isRed(card) ? ' bj-red' : ''}">${card.suit}${card.rank}</span>`;
  }

  function formatCardsFormula(cards) {
    return cards.map(formatCardChip).join('<span class="bj-inline-plus">+</span>');
  }

  function formatCardsPlain(cards) {
    return cards.map(c => `${c.suit}${c.rank}`).join(' + ');
  }

  function blessingLv(id) {
    return match && match.blessing && match.blessing.id === id ? match.blessing.level : 0;
  }

  function hasBlessing(id) {
    return blessingLv(id) > 0;
  }

  function blessingPower(id, lv1, lv2) {
    const lv = blessingLv(id);
    if (lv >= 2) return lv2;
    if (lv === 1) return lv1;
    return 0;
  }

  function equippedBlessing() {
    if (!match || !match.blessing) return null;
    return blessings.find(item => item.id === match.blessing.id) || null;
  }

  function capBoostAmount(evalObj) {
    return Math.max(0, (evalObj && evalObj.cap ? evalObj.cap : BASE_BUST_CAP) - BASE_BUST_CAP);
  }

  function isDealerSerious() {
    if (!match) return false;
    return match.dealer <= 6 || (match.player - match.dealer) >= 2;
  }

  function peekDealerReef() {
    return round && round.dealerReefs && round.dealerReefs.length ? round.dealerReefs[0] : null;
  }

  function handValue(cards, limit) {
    let total = 0;
    let aces = 0;
    for (const card of cards) {
      total += card.value;
      if (card.rank === 'A') aces++;
    }
    const soft = aces > 0 && total + 10 <= limit;
    return { total: total + (soft ? 10 : 0), soft, aces };
  }

  function evaluateHand(side, cards = side === 'player' ? round.player : round.dealer, opts = {}) {
    const isPlayer = side === 'player';
    let redCount = 0;
    let sevenCount = 0;
    for (const card of cards) {
      if (isRed(card)) redCount++;
      if (card.rank === '7') sevenCount++;
    }
    const blackCount = cards.length - redCount;
    const ruleId = round.rule.id;

    let cap = ruleId === 'cap24' ? 24 : BASE_BUST_CAP;
    if (ruleId === 'crimson') cap += redCount * 2;

    let blessingCapBonus = 0;
    const blessingCapParts = [];
    let eggCapBonus = 0;

    if (isPlayer) {
      const catCap = blessingPower('cat_cap', 3, 5);
      if (catCap) {
        cap += catCap;
        blessingCapBonus += catCap;
        blessingCapParts.push(`蓝猫+${catCap}`);
      }
      const crimsonCapEach = blessingPower('crimson_form', 1, 2);
      if (crimsonCapEach && redCount > 0) {
        const add = redCount * crimsonCapEach;
        cap += add;
        blessingCapBonus += add;
        blessingCapParts.push(`绯色限+${add}`);
      }
      const humorCapEach = blessingPower('black_humor', 1, 2);
      if (humorCapEach && blackCount > 0) {
        const add = blackCount * humorCapEach;
        cap += add;
        blessingCapBonus += add;
        blessingCapParts.push(`幽默限+${add}`);
      }
      if (round.eggCapBonus > 0) {
        cap += round.eggCapBonus;
        eggCapBonus = round.eggCapBonus;
      }
      if (opts.cat ?? round.cat) cap += 4;
    } else {
      cap += round.dealerAdvantage;
    }

    let hv = handValue(cards, cap);
    let minAceIdx = -1;
    if (ruleId === 'min_ace' && cards.length > 0) {
      let candidateIdx = -1;
      let minVal = Infinity;
      cards.forEach((c, idx) => {
        if (c.rank !== 'A' && c.value < minVal) {
          minVal = c.value;
          candidateIdx = idx;
        }
      });
      if (candidateIdx >= 0) {
        const altCards = cards.map((c, idx) => (idx === candidateIdx ? { ...c, rank: 'A', value: 1 } : c));
        const altHv = handValue(altCards, cap);
        const curBusted = hv.total > cap;
        const altBusted = altHv.total > cap;
        if ((curBusted && !altBusted) || (!altBusted && altHv.total > hv.total)) {
          hv = altHv;
          minAceIdx = candidateIdx;
        }
      }
    }

    const base = hv.total;
    const soft = hv.soft;
    const aces = hv.aces;
    const busted = base > cap;
    const natural21 = !busted && cards.length === 2 && base === 21;
    const hasAce = cards.some(c => c.rank === 'A') || minAceIdx >= 0;

    let lawBonus = 0;
    const lawBonusParts = [];
    let blessingBonus = 0;
    const blessingBonusParts = [];
    let sevenLibActive = false;

    const cardTags = new Map();
    const cardBlessingTags = new Map();
    const addBlessingCardTag = (idx, text) => {
      const list = cardBlessingTags.get(idx) || [];
      list.push(text);
      cardBlessingTags.set(idx, list);
    };

    let lawTriggered = false;
    let lawBadgeText = '';

    const allSameColor = cards.length >= 2 && (redCount === cards.length || blackCount === cards.length);
    const flushShield = ruleId === 'flush_shield' && allSameColor;

    if (!busted) {
      if (ruleId === 'seven' && sevenCount > 0) {
        lawBonus += sevenCount * 5;
        lawBonusParts.push(`7点法则+${sevenCount * 5}`);
        lawTriggered = true;
        lawBadgeText = `7 点暴击 +${sevenCount * 5}分`;
        cards.forEach((c, idx) => {
          if (c.rank === '7') cardTags.set(idx, { text: '🍀+5', kind: 'law' });
        });
      }
      if (isPlayer) {
        const crimsonScoreEach = blessingPower('crimson_form', 2, 3);
        if (crimsonScoreEach && redCount > 0) {
          blessingBonus += redCount * crimsonScoreEach;
          blessingBonusParts.push(`绯色+${redCount * crimsonScoreEach}`);
        }
        const humorScoreEach = blessingPower('black_humor', 2, 3);
        if (humorScoreEach && blackCount > 0) {
          blessingBonus += blackCount * humorScoreEach;
          blessingBonusParts.push(`幽默+${blackCount * humorScoreEach}`);
        }
        const sevenLibBonus = blessingPower('seven_lib', 8, 12);
        if (sevenLibBonus && (base === cap || sevenCount > 0)) {
          sevenLibActive = true;
          blessingBonus += sevenLibBonus;
          blessingBonusParts.push(`7解放+${sevenLibBonus}`);
        }
      }
    }

    if (isPlayer) {
      const crimsonCapEach = blessingPower('crimson_form', 1, 2);
      const crimsonScoreEach = blessingPower('crimson_form', 2, 3);
      if (crimsonCapEach && redCount > 0) {
        cards.forEach((c, idx) => {
          if (isRed(c)) addBlessingCardTag(idx, busted ? `❤️限+${crimsonCapEach}` : `❤️绯色+${crimsonScoreEach}`);
        });
      }
      const humorCapEach = blessingPower('black_humor', 1, 2);
      const humorScoreEach = blessingPower('black_humor', 2, 3);
      if (humorCapEach && blackCount > 0) {
        cards.forEach((c, idx) => {
          if (!isRed(c)) addBlessingCardTag(idx, busted ? `♠️限+${humorCapEach}` : `♠️幽默+${humorScoreEach}`);
        });
      }
      if (sevenLibActive) {
        const sevenLibBonus = blessingPower('seven_lib', 8, 12);
        if (sevenCount > 0) {
          cards.forEach((c, idx) => {
            if (c.rank === '7') addBlessingCardTag(idx, `🍀7解放+${sevenLibBonus}`);
          });
        } else if (cards.length > 0) {
          addBlessingCardTag(cards.length - 1, `🍀满限+${sevenLibBonus}`);
        }
      }
      if (hasBlessing('ace') && hasAce) {
        cards.forEach((c, idx) => {
          if (c.rank === 'A' || idx === minAceIdx) addBlessingCardTag(idx, '🃏王牌护甲');
        });
      }
    }

    if (isPlayer && round.suppressPlayerBonus) {
      if (blessingBonus > 0) {
        blessingBonus = 0;
        blessingBonusParts.length = 0;
        sevenLibActive = false;
      } else if (lawBonus > 0) {
        lawBonus = 0;
        lawBonusParts.length = 0;
      }
    }

    const bonus = lawBonus + blessingBonus;

    if (ruleId === 'cap24') {
      if (!busted && base > 21) {
        lawTriggered = true;
        lawBadgeText = `24 点上限护体`;
      }
    } else if (ruleId === 'crimson' && redCount > 0) {
      lawTriggered = true;
      lawBadgeText = `红牌上限 +${redCount * 2}`;
      cards.forEach((c, idx) => {
        if (isRed(c)) cardTags.set(idx, { text: '♦+2限', kind: 'law' });
      });
    } else if (ruleId === 'min_ace' && minAceIdx >= 0) {
      lawTriggered = true;
      lawBadgeText = `最小牌已化 A`;
      cardTags.set(minAceIdx, { text: '✨变A', kind: 'law' });
    } else if (flushShield) {
      lawTriggered = true;
      lawBadgeText = redCount === cards.length ? '全红抵伤 2 筹' : '全黑抵伤 2 筹';
      cards.forEach((_, idx) => {
        cardTags.set(idx, { text: '🛡️免伤', kind: 'law' });
      });
    } else if (ruleId === 'dealer_stop16' && !isPlayer && base >= 16 && !busted) {
      lawTriggered = true;
      lawBadgeText = '阿蓝 ≥16 必停';
    } else if (ruleId === 'allin') {
      lawTriggered = true;
      lawBadgeText = '本轮赌注 ×2';
    }

    return {
      base, soft, aces, cap, bonus,
      lawBonus, lawBonusParts,
      blessingBonus, blessingBonusParts,
      blessingCapBonus, blessingCapParts,
      eggCapBonus,
      sevenLibActive,
      hasAce,
      score: base + bonus,
      busted,
      natural21,
      redCount, blackCount, sevenCount,
      flushShield,
      minAceIdx,
      lawTriggered,
      lawBadgeText,
      cardTags,
      cardBlessingTags,
    };
  }

  function calcStake(extraRaise = round.manualRaise) {
    const raw = BASE_STAKE + extraRaise;
    return round.rule.id === 'allin' ? raw * 2 : raw;
  }

  function currentStake() {
    return calcStake(round.manualRaise);
  }

  /* ----- Persistent VFX Overlay (never disrupted by table re-renders) ----- */
  function triggerVfx(kind, title, detail = '') {
    if (!vfxLayer) return;
    const maxToasts = window.innerWidth <= 520 ? 2 : 3;
    while (vfxLayer.children.length >= maxToasts) {
      vfxLayer.firstElementChild.remove();
    }
    const toast = document.createElement('div');
    toast.className = `bj-vfx-toast bj-vfx-${kind}`;
    toast.innerHTML = `
      <div class="bj-vfx-glow"></div>
      <div class="bj-vfx-title">${escapeHtml(title)}</div>
      ${detail ? `<div class="bj-vfx-detail">${escapeHtml(detail)}</div>` : ''}
    `;
    vfxLayer.appendChild(toast);
    if (kind === 'law') {
      round.lawFlashSeq = (round.lawFlashSeq || 0) + 1;
      round.lawFlashUntil = Date.now() + 1450;
      const banner = table.querySelector('.bj-law-banner');
      if (banner) {
        banner.classList.remove('is-flashing');
        void banner.offsetWidth;
        banner.classList.add('is-flashing');
      }
    }
    const duration = kind === 'blessing' ? 2050 : 1750;
    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 280);
    }, duration);
  }

  function triggerLawVfx(detail) {
    tone('law');
    triggerVfx('law', `⚡ 巫术法则触发：【${round.rule.name}】！`, detail);
  }

  function markBlessingsFlashing(ids) {
    const list = Array.isArray(ids) ? ids : [ids];
    round.blessingFlashUntil ||= {};
    const targetRound = round;
    const until = Date.now() + 1450;
    list.forEach(id => {
      if (!id) return;
      round.blessingFlashUntil[id] = until;
      const card = table.querySelector(`.bj-relic-card[data-blessing-id="${id}"]`);
      if (card) {
        card.classList.remove('is-just-triggered');
        void card.offsetWidth;
        card.classList.add('is-just-triggered');
      }
      window.setTimeout(() => {
        if (round !== targetRound) return;
        if (Date.now() >= ((round.blessingFlashUntil && round.blessingFlashUntil[id]) || 0)) {
          const el = table.querySelector(`.bj-relic-card[data-blessing-id="${id}"]`);
          if (el) el.classList.remove('is-just-triggered');
        }
      }, 1480);
    });
  }

  function triggerBlessingVfx(ids, title, detail = '', opts = {}) {
    markBlessingsFlashing(ids);
    if (!opts.silent) tone('blessing');
    triggerVfx('blessing', title, detail);
  }

  function draw(hand, index = 0) {
    const [card] = round.deck.splice(index, 1);
    if (!card) return null;
    if (index < round.peek) round.peek--;
    hand.push(card);
    return card;
  }

  function drawDealer() {
    if (round.dealerReefs && round.dealerReefs.length) {
      const card = round.dealerReefs.shift();
      card.reefSabotage = true;
      round.dealer.push(card);
      round.reefTriggered = card;
      round.reefDeliveredCard = card;
      round.reefDeliveredCards = [...(round.reefDeliveredCards || []), card];
      return card;
    }
    return draw(round.dealer);
  }

  function nextRule() {
    if (!match.ruleQueue.length) match.ruleQueue = shuffle(witchRules);
    return match.ruleQueue.shift();
  }

  function createFallbackSession() {
    let idx = 0;
    const history = [];
    const rightList = [];
    const wrongList = [];
    const idkList = [];
    return {
      next() {
        const q = fallbackQuestions[idx % fallbackQuestions.length];
        idx++;
        return q;
      },
      record(q, chosenIndex, rouletteRes) {
        const isIdk = chosenIndex === q.idkIndex;
        const isRight = !isIdk && chosenIndex === q.answer;
        if (isRight) rightList.push(q);
        else if (isIdk) idkList.push(q);
        else wrongList.push(q);
        history.push({ q, chosenIndex, isRight, isIdk, roulette: rouletteRes || null });
      },
      getStats() {
        const total = history.length;
        const right = rightList.length;
        return {
          total,
          right,
          wrong: wrongList.length,
          idk: idkList.length,
          accuracy: total ? Math.round((right / total) * 100) : 0,
          allIdk: total > 0 && idkList.length === total,
          maxStreak: right,
          rightList, wrongList, idkList, history,
        };
      },
      reset() {
        idx = 0;
        history.length = 0;
        rightList.length = 0;
        wrongList.length = 0;
        idkList.length = 0;
      },
    };
  }

  function ensureQuizSession(forceReset = false) {
    if (window.LJQuizCore && typeof window.LJQuizCore.createSession === 'function') {
      if (!quizSession || quizSession._isFallback) {
        quizSession = window.LJQuizCore.createSession({
          gameId: 'blackjack21',
          gameName: '🃏 阿蓝的 21 点牌局',
        });
      } else if (forceReset) {
        quizSession.reset();
      }
      return quizSession;
    }
    if (!quizSession) {
      quizSession = createFallbackSession();
      quizSession._isFallback = true;
    } else if (forceReset) {
      quizSession.reset();
    }
    return quizSession;
  }

  function startMatch() {
    clearTimeout(dealerTimer);
    clearFinaleSequence();
    ensureQuizSession(true);
    match = {
      player: START_CHIPS,
      dealer: START_CHIPS,
      roundNo: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      blessing: null,
      dealerSkillsUsed: 0,
      dealerSkillBudget: 2,
      ruleQueue: shuffle(witchRules),
      inventory: [],
      comebackNext: false,
      rescued: false,
      over: false,
      won: false,
    };
    startRound();
  }

  function startRound(opts = {}) {
    clearTimeout(dealerTimer);
    quiz = null;
    rewardList = [];
    pendingEggToast = null;
    match.roundNo += 1;
    const seriousNow = isDealerSerious();
    const boss = seriousNow ? shuffle(['pressure', 'ice'])[0] : shuffle(['pressure', 'ice', null])[0];
    const rule = nextRule();
    const comebackActive = Boolean(match.comebackNext);
    match.comebackNext = false;
    const trailingHard = comebackActive && (match.dealer - match.player >= 4);
    round = {
      phase: 'player',
      rule,
      lawExpanded: false,
      deck: shuffle(suits.flatMap(suit => ranks.map((rank, index) => ({
        id: rank + suit, rank, suit, value: Math.min(index + 1, 10),
      })))),
      player: [],
      dealer: [],
      seenCards: new Set(),
      peek: 0,
      boss,
      bossUsed: false,
      iced: false,
      frozen: false,
      cat: false,
      eggCapBonus: 0,
      dealerSkipDraws: 0,
      manualRaise: 0,
      skillBonusDamage: 0,
      playerShields: 0,
      dealerShields: 0,
      rewindCard: null,
      rescueUsed: false,
      dealerAdvantage: 0,
      shields: trailingHard ? 3 : 2,
      cuts: 1,
      attempts: 0,
      maxAttempts: BASE_QUIZ_ATTEMPTS + (comebackActive ? 1 : 0),
      comebackActive,
      dealerReefs: [],
      reefTriggered: null,
      reefDeliveredCard: null,
      reefDeliveredCards: [],
      suppressPlayerBonus: false,
      dealerSkillUsedThisRound: '',
      dealerSkillBanner: '',
      dealerRiskRoll: Math.random(),
      seriousMode: seriousNow,
      blessingChoices: [],
      blessingFlashUntil: {},
      blessingEvents: { aceBlocked: 0, chipVaultGained: 0, bjCritBonus: 0 },
      speech: comebackActive
        ? '逆风反击局来了！本轮送你额外 1 次答题机会，看清牌面反杀！'
        : (seriousNow
          ? '筹码见紧，我认真了。全员明牌，看你怎么拆我的追分！'
          : '全员明牌，看清我的每一张牌再决定——敢加注吗？'),
      status: comebackActive
        ? '逆风反击局：本轮可答 4 题抽王牌，也可随时加注抢分！'
        : '你的回合：要牌、停牌、随时加注，或答题抽王牌卡',
      outcome: '',
      dealerActionNote: '',
      dealerDelta: null,
      dealerDrawCount: 0,
      freshDealerIdx: -1,
      skillHighlight: { player: new Set(), dealer: new Set(), stat: '' },
      prevChips: { player: match.player, dealer: match.dealer },
      chipDelta: { player: 0, dealer: 0 },
      chipShielded: { player: false, dealer: false },
      settlement: null,
      lawFlashSeq: 0,
      lawFlashUntil: 0,
    };

    draw(round.player);
    draw(round.dealer);
    draw(round.player);
    draw(round.dealer);

    if (hasBlessing('rose_reef')) {
      const plantCount = blessingLv('rose_reef') >= 2 ? 2 : 1;
      for (let n = 0; n < plantCount; n++) {
        const reefIdx = round.deck.findIndex(card => card.value === 10);
        if (reefIdx < 0) break;
        round.dealerReefs.push(round.deck.splice(reefIdx, 1)[0]);
      }
    }

    const pEval = evaluateHand('player');
    const dEval = evaluateHand('dealer');

    // Collect permanent blessings actively firing on opening deal
    const openingBlessingIds = [];
    const openingNotesById = new Map();
    const recordOpening = (id, note) => {
      openingBlessingIds.push(id);
      openingNotesById.set(id, note);
    };
    if (hasBlessing('cat_cap')) {
      const catCap = blessingPower('cat_cap', 3, 5);
      recordOpening('cat_cap', `爆牌上限 ${pEval.cap - catCap}→${pEval.cap} (+${catCap})`);
    }
    if (hasBlessing('crimson_form') && pEval.redCount > 0) {
      const capEach = blessingPower('crimson_form', 1, 2);
      const scoreEach = blessingPower('crimson_form', 2, 3);
      recordOpening('crimson_form', `红牌×${pEval.redCount}（上限+${pEval.redCount * capEach}·总分+${pEval.redCount * scoreEach}）`);
    }
    if (hasBlessing('black_humor') && pEval.blackCount > 0) {
      const capEach = blessingPower('black_humor', 1, 2);
      const scoreEach = blessingPower('black_humor', 2, 3);
      recordOpening('black_humor', `黑牌×${pEval.blackCount}（上限+${pEval.blackCount * capEach}·总分+${pEval.blackCount * scoreEach}）`);
    }
    if (hasBlessing('seven_lib') && pEval.sevenLibActive) {
      recordOpening('seven_lib', `7 的解放触发（+${blessingPower('seven_lib', 8, 12)} 分）`);
    }
    if (hasBlessing('ace') && pEval.hasAce) {
      recordOpening('ace', `王牌护甲就绪（免伤 -${blessingPower('ace', 2, 3)} 筹）`);
    }
    if (hasBlessing('rose_reef') && peekDealerReef()) {
      const planted = round.dealerReefs.map(card => `${card.suit}${card.rank}`).join('、');
      recordOpening('rose_reef', `已埋伏 ${planted}（10 点废牌）给阿蓝`);
    }
    if (hasBlessing('blackjack_crit') && !pEval.busted && pEval.base === 21) {
      recordOpening('blackjack_crit', '起手恰好 21 点（胜出暴击 +1 筹）');
    }

    const newlyPickedId = opts.newlyPickedBlessingId || '';
    const preFlashIds = newlyPickedId
      ? Array.from(new Set([newlyPickedId, ...openingBlessingIds]))
      : openingBlessingIds;
    if (preFlashIds.length) {
      const until = Date.now() + 1650;
      preFlashIds.forEach(id => { round.blessingFlashUntil[id] = until; });
    }

    show('');
    tone('deal');

    // Highlight immediate opening Wushu Law trigger or Natural 21!
    let lawFiredOnOpen = false;
    if (rule.id === 'allin') {
      lawFiredOnOpen = true;
      triggerLawVfx(`本轮赌注直接翻倍（${BASE_STAKE} → ${currentStake()} 筹码）！`);
    } else if (rule.id === 'cap24') {
      lawFiredOnOpen = true;
      triggerLawVfx('本轮双方爆牌上限提升至 24 点！');
    } else if (rule.id === 'dealer_stop16') {
      lawFiredOnOpen = true;
      triggerLawVfx('本轮阿蓝达到 ≥16 点必须停牌！');
    } else if (pEval.lawTriggered || dEval.lawTriggered) {
      lawFiredOnOpen = true;
      const msg = pEval.lawTriggered ? `你开局触发：${pEval.lawBadgeText}！` : `阿蓝开局触发：${dEval.lawBadgeText}！`;
      triggerLawVfx(msg);
    }

    if (pEval.natural21) {
      triggerVfx('skill', '👑 起手天然 21 点！', '停牌胜出自动追加 +1 暴击筹码！');
    } else if (dEval.natural21) {
      triggerVfx('penalty', '👑 阿蓝起手天然 21 点！', '阿蓝胜出将追加 +1 暴击筹码，快用王牌或法则逆转！');
    }

    const targetRound = round;
    const fireOpeningBlessingToast = () => {
      if (round !== targetRound) return;
      if (newlyPickedId) {
        const picked = blessings.find(item => item.id === newlyPickedId);
        if (picked) {
          const ownNote = openingNotesById.get(newlyPickedId);
          const otherNotes = openingBlessingIds
            .filter(id => id !== newlyPickedId)
            .map(id => openingNotesById.get(id));
          const detail = ownNote
            ? `立刻生效：${ownNote}${otherNotes.length ? ` ｜ 同时：${otherNotes.join(' · ')}` : ''}`
            : picked.desc;
          const lv = blessingLv(picked.id);
          const carryTitle = opts.upgradedBlessing
            ? `🌟 核心祝福升阶：【${picked.icon} ${picked.name} · Lv.${lv}】`
            : `🌟 常驻祝福携带：【${picked.icon} ${picked.name} · Lv.${lv}】`;
          triggerBlessingVfx(preFlashIds, carryTitle, detail);
        }
      } else if (openingBlessingIds.length) {
        const names = openingBlessingIds
          .map(id => blessings.find(b => b.id === id))
          .filter(Boolean)
          .map(b => `${b.icon}${b.name}`);
        const notesList = openingBlessingIds.map(id => openingNotesById.get(id));
        const title = names.length === 1
          ? `🌟 常驻祝福触发：【${names[0]}】`
          : `🌟 常驻祝福生效：【${names.join(' · ')}】`;
        triggerBlessingVfx(openingBlessingIds, title, notesList.join(' ｜ '));
      }
    };

    if (newlyPickedId || openingBlessingIds.length) {
      if (lawFiredOnOpen) {
        window.setTimeout(fireOpeningBlessingToast, 220);
      } else {
        fireOpeningBlessingToast();
      }
    }
  }

  function maybeShowIntro() {
    if (active && !introShown && !hideIntro && !modal) {
      introShown = true;
      show('rules');
    }
  }

  function announce(text) {
    round.status = text;
    live.textContent = text;
  }

  function checkLawTriggerOnDraw(side, prevEval, nextEval, card) {
    const who = side === 'player' ? '你' : '阿蓝';
    const ruleId = round.rule.id;
    if (ruleId === 'seven' && card.rank === '7' && !nextEval.busted) {
      triggerLawVfx(`${who}摸到 ${card.suit}7，额外 +5 分（现为 ${nextEval.score} 分）！`);
    } else if (ruleId === 'crimson' && isRed(card)) {
      triggerLawVfx(`${who}摸到红牌 ${card.suit}${card.rank}，爆牌上限升至 ${nextEval.cap}！`);
    } else if (ruleId === 'cap24' && !nextEval.busted && nextEval.base > 21 && prevEval.base <= 21) {
      triggerLawVfx(`${who}拿到 ${nextEval.base} 点仍未爆牌（24 点上限护体）！`);
    } else if (ruleId === 'min_ace' && nextEval.minAceIdx >= 0 && nextEval.minAceIdx !== prevEval.minAceIdx) {
      const c = (side === 'player' ? round.player : round.dealer)[nextEval.minAceIdx];
      triggerLawVfx(`${who}的 ${c.suit}${c.rank} 自动化作 A，点数优化为 ${nextEval.base}！`);
    } else if (ruleId === 'flush_shield' && nextEval.flushShield && !prevEval.flushShield) {
      triggerLawVfx(`${who}手牌达成同色，落败抵挡 ${SHIELD_ABSORB} 枚筹码伤害！`);
    }
  }

  function checkBlessingTriggerOnDraw(prevEval, nextEval, card) {
    if (!match.blessing || !card) return;
    const ids = [];
    const details = [];

    if (hasBlessing('crimson_form') && nextEval.redCount > prevEval.redCount) {
      const capEach = blessingPower('crimson_form', 1, 2);
      const scoreEach = blessingPower('crimson_form', 2, 3);
      ids.push('crimson_form');
      details.push(nextEval.busted
        ? `红牌 ${card.suit}${card.rank} 上限 +${capEach}（→${nextEval.cap}）`
        : `红牌 ${card.suit}${card.rank} → 上限 +${capEach}（→${nextEval.cap}）· 总分 +${scoreEach}`);
    }
    if (hasBlessing('black_humor') && nextEval.blackCount > prevEval.blackCount) {
      const capEach = blessingPower('black_humor', 1, 2);
      const scoreEach = blessingPower('black_humor', 2, 3);
      ids.push('black_humor');
      details.push(nextEval.busted
        ? `黑牌 ${card.suit}${card.rank} 上限 +${capEach}（→${nextEval.cap}）`
        : `黑牌 ${card.suit}${card.rank} → 上限 +${capEach}（→${nextEval.cap}）· 总分 +${scoreEach}`);
    }
    if (hasBlessing('seven_lib') && nextEval.sevenLibActive && !prevEval.sevenLibActive) {
      const sevenLibBonus = blessingPower('seven_lib', 8, 12);
      ids.push('seven_lib');
      details.push(card.rank === '7'
        ? `摸到 ${card.suit}7 解放 → 总分 +${sevenLibBonus} 分！`
        : `刚好凑满上限 ${nextEval.cap} 解放 → 总分 +${sevenLibBonus} 分！`);
    }
    if (hasBlessing('ace') && nextEval.hasAce && !prevEval.hasAce) {
      ids.push('ace');
      details.push(`摸到王牌 ${card.suit}${card.rank} → 落败免伤 -${blessingPower('ace', 2, 3)} 筹护盾就绪！`);
    }
    if (hasBlessing('blackjack_crit') && !nextEval.busted && nextEval.base === 21 && prevEval.base !== 21) {
      ids.push('blackjack_crit');
      details.push(`基础点数恰好 21 点 → 停牌胜出额外暴击 +${blessingPower('blackjack_crit', 1, 2)} 筹！`);
    }

    if (!ids.length) return;
    const matched = ids.map(id => blessings.find(b => b.id === id)).filter(Boolean);
    const title = matched.length === 1
      ? `🌟 常驻祝福触发：【${matched[0].icon} ${matched[0].name}】`
      : `🌟 常驻祝福连携：【${matched.map(b => `${b.icon}${b.name}`).join(' × ')}】`;
    const scoreTail = !nextEval.busted && nextEval.blessingBonus > 0
      ? `（牌面 ${nextEval.base} + 祝福 +${nextEval.blessingBonus} = ${nextEval.score} 分）`
      : '';
    triggerBlessingVfx(ids, title, `${details.join(' ｜ ')}${scoreTail}`);
  }

  function activateBossOnHit() {
    if (!round.boss || round.bossUsed || round.frozen) return;
    round.bossUsed = true;
    if (round.boss === 'pressure') {
      const prevDealer = evaluateHand('dealer');
      const blockedBy16 = round.rule.id === 'dealer_stop16' && prevDealer.base >= 16;
      if (!blockedBy16 && prevDealer.base <= prevDealer.cap - 5 && round.dealerSkipDraws > 0) {
        round.dealerSkipDraws -= 1;
        round.speech = '刚想补牌加压，回微信走了神……手滑少补一张！';
        triggerVfx('blessing', '💬 名场面彩蛋 · 已读不回生效！', '阿蓝补牌加压时手滑，少补了一张牌！');
      } else if (!blockedBy16 && prevDealer.base <= prevDealer.cap - 5 && (peekDealerReef() || round.deck.length)) {
        const card = drawDealer();
        const after = evaluateHand('dealer');
        const reefCard = round.reefTriggered;
        round.freshDealerIdx = round.dealer.length - 1;
        round.dealerDelta = {
          from: prevDealer.score,
          to: after.busted ? after.base : after.score,
          card,
          busted: after.busted,
        };
        if (after.busted) {
          round.speech = reefCard
            ? `遭了！撞上玫瑰暗礁摸了 ${card.suit}${card.rank}，直接爆牌（${after.base} 点）！`
            : `荷官加压玩脱了，摸到 ${card.suit}${card.rank} 爆牌！你停牌就能稳赢！`;
        } else if (reefCard) {
          round.speech = `啧，撞上玫瑰暗礁摸了张 ${card.suit}${card.rank}（${prevDealer.score} → ${after.score}）…`;
        } else {
          round.speech = `全员明牌还敢硬刚？我也补一张 ${card.suit}${card.rank}（${prevDealer.score} → ${after.score}）！`;
        }
        round.reefTriggered = null;
        if (reefCard) {
          triggerBlessingVfx(
            'rose_reef',
            '🌟 常驻祝福触发：【🪨 玫瑰暗礁】',
            `强塞阿蓝 ${reefCard.suit}${reefCard.rank}（10 点废牌）${after.busted ? `，直接塞爆（${after.base} 点）！` : `（阿蓝 ${prevDealer.score} → ${after.score}）！`}`,
          );
        }
        checkLawTriggerOnDraw('dealer', prevDealer, after, card);
      } else {
        round.speech = blockedBy16
          ? '受【阿蓝 16 点必停】限制，我收回补牌加压。'
          : '这手牌够稳了，我收回补牌加压。';
      }
    } else if (round.boss === 'ice') {
      round.iced = true;
      round.speech = '微信先放一放（冻结答题与王牌）——再摸一张或停牌解冻。';
      triggerVfx('penalty', '🧊 阿蓝发动【微信冻结】', '答题与王牌暂时冻结，再摸 1 张牌或停牌即可解冻！');
    }
  }

  function hit() {
    if (!round.deck.length || round.phase !== 'player') return;
    round.skillHighlight = { player: new Set(), dealer: new Set(), stat: '' };
    if (round.iced) {
      round.iced = false;
      round.speech = '好了，微信解冻了。';
    }
    const prevPlayer = evaluateHand('player');
    const drawn = draw(round.player);
    round.rewindCard = drawn;
    const afterPlayer = evaluateHand('player');
    tone('deal');
    checkLawTriggerOnDraw('player', prevPlayer, afterPlayer, drawn);
    checkBlessingTriggerOnDraw(prevPlayer, afterPlayer, drawn);
    if (!afterPlayer.busted) activateBossOnHit();
    checkBust(`你抽到 ${drawn.suit}${drawn.rank}，当前 ${afterPlayer.busted ? `${afterPlayer.base} 点（爆牌！）` : `${afterPlayer.score} 分`}`);
  }

  function raiseStake() {
    if (round.phase !== 'player' || round.manualRaise >= MAX_RAISE_STEPS) return;
    round.manualRaise += 1;
    round.skillHighlight = { player: new Set(), dealer: new Set(), stat: 'stake' };
    const newStake = currentStake();
    round.speech = round.manualRaise === 1
      ? `哟，加注到 ${newStake} 筹码了？牌面这么自信，那我奉陪到底！`
      : `直接加满到 ${newStake} 筹码！这手胜负够刺激，放马过来！`;
    tone('raise');
    triggerVfx(
      'skill',
      `🔥 本轮加注！赌注升至 ${newStake} 筹码！`,
      round.rule.id === 'allin'
        ? `双倍筹码局生效中：底注 ${BASE_STAKE} + 加注 ${round.manualRaise} × 2 = ${newStake} 筹！`
        : `还可再加 ${MAX_RAISE_STEPS - round.manualRaise} 次（本轮最多加至 ${calcStake(MAX_RAISE_STEPS)} 筹）`,
    );
    announce(`你加注成功！当前本轮赌注已升至 ${newStake} 筹码！`);
    render();
  }

  function canUse(id, rescue = false) {
    if ((!rescue && round.iced) || (rescue && !['cat', 'rewind'].includes(id))) return false;
    switch (id) {
      case 'cat':
        return !round.cat && (!rescue || !evaluateHand('player', round.player, { cat: true }).busted);
      case 'drone':
        return round.peek < Math.min(2, round.deck.length);
      case 'rewind':
        return Boolean(round.rewindCard && round.player.at(-1) === round.rewindCard);
      case 'swap':
        return Boolean(round.dealer.length && round.player.length);
      case 'precision':
        return bestDrawIndex() >= 0;
      case 'freeze':
        return !round.frozen;
      case 'raise':
        return round.skillBonusDamage < 6;
      case 'shield':
        return round.playerShields < 2;
      default:
        return false;
    }
  }

  function bestDrawIndex() {
    let bestIndex = -1;
    let bestScore = -1;
    let bestBase = -1;
    round.deck.forEach((card, index) => {
      const next = evaluateHand('player', [...round.player, card]);
      if (!next.busted && (next.score > bestScore || (next.score === bestScore && next.base > bestBase))) {
        bestIndex = index;
        bestScore = next.score;
        bestBase = next.base;
      }
    });
    return bestIndex;
  }

  function checkBust(status) {
    if (!evaluateHand('player').busted) {
      announce(status);
      show('');
      return;
    }
    const canRescue = match.inventory.some(id => canUse(id, true));
    if (!round.rescueUsed && canRescue) {
      round.rescueUsed = true;
      round.phase = 'rescue';
      announce('爆牌！你手上有抢救王牌，可以立刻翻盘！');
      show('rescue');
      return;
    }
    settle('lose', '你爆牌了');
  }

  function useSkill(index) {
    const id = match.inventory[index];
    const rescue = round.phase === 'rescue';
    if (!canUse(id, rescue)) return;
    const skill = skills.find(s => s.id === id);
    match.inventory.splice(index, 1);

    round.skillHighlight = { player: new Set(), dealer: new Set(), stat: '' };
    let vfxDetail = '';

    switch (id) {
      case 'cat': {
        const beforeCap = evaluateHand('player').cap;
        round.cat = true;
        const afterCap = evaluateHand('player').cap;
        round.skillHighlight.stat = 'cap';
        vfxDetail = `你的爆牌上限 ${beforeCap} → ${afterCap} 点！`;
        break;
      }
      case 'drone': {
        round.peek = Math.min(2, round.deck.length);
        round.skillHighlight.stat = 'peek';
        const seen = round.deck.slice(0, round.peek).map(c => `${c.suit}${c.rank}`).join('、');
        vfxDetail = `牌堆顶接下来的牌：${seen}！`;
        break;
      }
      case 'rewind': {
        const back = round.player.pop();
        round.deck.unshift(back);
        round.rewindCard = null;
        if (round.peek) round.peek = Math.min(2, round.peek + 1);
        round.skillHighlight.stat = 'playerScore';
        vfxDetail = `已将 ${back.suit}${back.rank} 退回牌堆顶！`;
        break;
      }
      case 'swap': {
        const prevP = evaluateHand('player');
        const prevD = evaluateHand('dealer');
        const pIdx = round.player.length - 1;
        const dIdx = round.dealer.length - 1;
        const pCard = round.player[pIdx];
        const dCard = round.dealer[dIdx];
        [round.player[pIdx], round.dealer[dIdx]] = [dCard, pCard];
        round.rewindCard = null;
        round.skillHighlight.player.add(pIdx);
        round.skillHighlight.dealer.add(dIdx);
        const afterPlayer = evaluateHand('player');
        const afterDealer = evaluateHand('dealer');
        vfxDetail = `你的 ${pCard.suit}${pCard.rank} ↔ 阿蓝的 ${dCard.suit}${dCard.rank}${afterDealer.busted ? '（阿蓝已爆牌！）' : '！'}`;
        if (afterDealer.busted) {
          round.speech = '喂！红中碰直接把我换爆牌了？！你现在停牌直接赢！';
        }
        checkLawTriggerOnDraw('player', prevP, afterPlayer, dCard);
        checkBlessingTriggerOnDraw(prevP, afterPlayer, dCard);
        checkLawTriggerOnDraw('dealer', prevD, afterDealer, pCard);
        break;
      }
      case 'precision': {
        const prevP = evaluateHand('player');
        const idx = bestDrawIndex();
        const drawn = draw(round.player, idx);
        round.rewindCard = drawn;
        round.skillHighlight.player.add(round.player.length - 1);
        const afterP = evaluateHand('player');
        vfxDetail = `精准指定抽出 ${drawn.suit}${drawn.rank}，分数 ${prevP.score} → ${afterP.score}！`;
        checkLawTriggerOnDraw('player', prevP, afterP, drawn);
        checkBlessingTriggerOnDraw(prevP, afterP, drawn);
        break;
      }
      case 'freeze': {
        round.frozen = true;
        round.skillHighlight.stat = 'dealer';
        round.speech = '微信已读不回……行，这轮我不补牌了。';
        vfxDetail = '阿蓝已被封锁，本轮禁止继续要牌！';
        break;
      }
      case 'raise': {
        round.skillBonusDamage += 2;
        round.skillHighlight.stat = 'stake';
        vfxDetail = `本轮你若胜出，额外追加 +${round.skillBonusDamage} 筹码伤害（输牌不受影响）！`;
        break;
      }
      case 'shield': {
        round.playerShields += 1;
        round.skillHighlight.stat = 'playerBuff';
        vfxDetail = `获得 1 层防风衣护盾，落败时抵挡 ${SHIELD_ABSORB} 枚筹码伤害！`;
        break;
      }
    }

    if (rescue) {
      round.phase = 'player';
      match.rescued = true;
    }

    tone(id === 'shield' ? 'shield' : 'skill');
    triggerVfx('skill', `✨ 发动 ${skill.tier} 王牌：【${skill.icon} ${skill.name}】`, vfxDetail);
    checkBust(`已发动「${skill.name}」· ${vfxDetail}`);
  }

  function stand() {
    if (round.phase !== 'player') return;
    round.iced = false;
    round.skillHighlight = { player: new Set(), dealer: new Set(), stat: '' };
    round.phase = 'dealer';
    round.dealerDrawCount = 0;
    round.dealerDelta = null;
    round.freshDealerIdx = -1;
    const dealer = evaluateHand('dealer');
    round.dealerActionNote = `你已停牌！阿蓝当前 ${formatCardsPlain(round.dealer)} = ${dealer.score} 点，开始结算…`;
    announce('你已停牌，轮到阿蓝逐张明牌结算…');
    tone('tick');
    render();
    scheduleDealer(dealerPace());
  }

  function dealerPace() {
    return (round.seriousMode || isDealerSerious()) ? 280 : 440;
  }

  function scheduleDealer(delay = dealerPace()) {
    clearTimeout(dealerTimer);
    if (!active || round.phase !== 'dealer') return;
    dealerTimer = window.setTimeout(dealerStep, delay);
  }

  function dealerShouldDraw(dealer, player) {
    if (dealer.busted || dealer.base >= dealer.cap) return false;
    const room = dealer.cap - dealer.base;
    const serious = round.seriousMode || isDealerSerious();
    const playerScore = player.busted ? -1 : player.score;
    const behind = playerScore > dealer.score;
    const tied = playerScore === dealer.score;

    if (behind) {
      if (room >= 4) return true;
      if (room >= 2) return serious || round.dealerRiskRoll < 0.55;
      return room >= 1 && round.dealerRiskRoll < (serious ? 0.36 : 0.18);
    }
    if (tied) {
      const standLine = dealer.cap > BASE_BUST_CAP ? Math.max(17, dealer.cap - 4) : (serious ? 18 : 17);
      return dealer.base < standLine && room >= 3;
    }
    return dealer.base < 16 && room >= 6;
  }

  function maybeCastDealerSkill(dealer, player) {
    if (round.dealerSkillUsedThisRound) return false;
    if (match.dealerSkillsUsed >= match.dealerSkillBudget) return false;
    if (!(round.seriousMode || isDealerSerious())) return false;
    if (player.busted || dealer.busted) return false;
    if (dealer.score >= player.score) return false;

    const last = round.dealer[round.dealer.length - 1];
    const canRedraw = Boolean(last && last.value <= 6 && (peekDealerReef() || round.deck.length) && !round.frozen);
    const canSuppress = player.bonus > 0 && !round.suppressPlayerBonus;
    let skill = '';
    if (canRedraw && (match.dealerSkillsUsed === 0 || !canSuppress)) skill = 'redraw';
    else if (canSuppress) skill = 'suppress';
    else if (canRedraw) skill = 'redraw';
    if (!skill) return false;

    match.dealerSkillsUsed += 1;
    round.dealerSkillUsedThisRound = skill;
    round.seriousMode = true;

    if (skill === 'redraw') {
      const old = round.dealer.pop();
      round.deck.push(old);
      const card = drawDealer();
      if (!card) {
        round.dealer.push(round.deck.pop());
        match.dealerSkillsUsed -= 1;
        round.dealerSkillUsedThisRound = '';
        return false;
      }
      const after = evaluateHand('dealer');
      round.freshDealerIdx = round.dealer.length - 1;
      round.dealerDelta = {
        from: dealer.score,
        to: after.busted ? after.base : after.score,
        card,
        busted: after.busted,
      };
      round.dealerSkillBanner = '🔄 裁判换底';
      round.dealerActionNote = `🔄 裁判换底！阿蓝重抽最后一张小牌 ${old.suit}${old.rank} → ${card.suit}${card.rank}（${dealer.score} → ${after.busted ? after.base : after.score}${after.busted ? ' 爆牌' : ''}）`;
      round.speech = '前裁判换底！这张小牌我不要了！';
      announce(round.dealerActionNote);
      triggerVfx('penalty', '🔄 荷官技 · 裁判换底！', `阿蓝重抽最后一张小牌 ${old.suit}${old.rank}，换成 ${card.suit}${card.rank}！`);
      tone('skill');
      render();
      if (after.busted) {
        dealerTimer = window.setTimeout(() => settle('win', '阿蓝爆牌'), 640);
      } else {
        scheduleDealer(dealerPace());
      }
      return true;
    }

    round.suppressPlayerBonus = true;
    const afterPlayer = evaluateHand('player');
    round.dealerSkillBanner = '🧊 微信已读不回';
    round.dealerActionNote = `🧊 微信已读不回！本轮压制你 1 次额外点加成（${player.score} → ${afterPlayer.score}）`;
    round.speech = '已读不回。你那点额外加分，这轮先压住。';
    announce(round.dealerActionNote);
    triggerVfx('penalty', '🧊 荷官技 · 微信已读不回！', `本轮压制你 1 次额外点加成（${player.score} → ${afterPlayer.score}）！`);
    tone('lose');
    render();
    scheduleDealer(dealerPace());
    return true;
  }

  function dealerStep() {
    if (round.phase !== 'dealer') return;
    const dealer = evaluateHand('dealer');
    const player = evaluateHand('player');

    if (dealer.busted) {
      round.dealerActionNote = `阿蓝 ${dealer.base} 点爆牌（上限 ${dealer.cap}）！`;
      render();
      dealerTimer = window.setTimeout(() => settle('win', '阿蓝爆牌'), 380);
      return;
    }

    if (maybeCastDealerSkill(dealer, player)) return;

    const blockedByFreeze = round.frozen;
    const blockedByLaw16 = round.rule.id === 'dealer_stop16' && dealer.base >= 16;
    const canDraw = !blockedByFreeze && !blockedByLaw16 && Boolean(peekDealerReef() || round.deck.length);
    const shouldDraw = dealerShouldDraw(dealer, player);

    if (canDraw && shouldDraw && round.dealerSkipDraws > 0) {
      round.dealerSkipDraws -= 1;
      round.dealerActionNote = `💬 已读不回彩蛋触发！阿蓝手滑少补一张，停在 ${dealer.score} 点！`;
      round.speech = '不好意思刚回微信走了神……这轮少补一张，直接摊牌！';
      announce(round.dealerActionNote);
      triggerVfx('blessing', '💬 名场面彩蛋 · 已读不回生效！', `阿蓝手滑少补一张牌，定格在 ${dealer.score} 点！`);
      render();
      dealerTimer = window.setTimeout(() => compareHands(), 560);
      return;
    }

    if (canDraw && shouldDraw) {
      const prevScore = dealer.score;
      const card = drawDealer();
      const after = evaluateHand('dealer');
      const reefCard = round.reefTriggered;
      round.dealerDrawCount += 1;
      round.freshDealerIdx = round.dealer.length - 1;
      round.dealerDelta = {
        from: prevScore,
        to: after.busted ? after.base : after.score,
        card,
        busted: after.busted,
      };
      const reefPrefix = reefCard ? '🪨 玫瑰暗礁触发！' : '';
      round.dealerActionNote = after.busted
        ? `${reefPrefix}阿蓝补牌 ${card.suit}${card.rank}：${prevScore} → ${after.base} 点（爆牌！）`
        : `${reefPrefix}阿蓝补牌 ${card.suit}${card.rank}：${prevScore} → ${after.score} 点！`;
      round.speech = after.busted
        ? `哎呀！${card.suit}${card.rank} 直接抽爆了（${after.base} 点）！`
        : `再来一张 ${card.suit}${card.rank}——现在 ${after.score} 点！`;
      round.reefTriggered = null;
      announce(round.dealerActionNote);
      tone('deal', round.dealerDrawCount);
      if (reefCard) {
        triggerBlessingVfx(
          'rose_reef',
          '🌟 常驻祝福触发：【🪨 玫瑰暗礁】',
          `强塞阿蓝 ${reefCard.suit}${reefCard.rank}（10 点废牌）${after.busted ? `，直接把阿蓝塞爆牌（${after.base} 点）！` : `（阿蓝 ${prevScore} → ${after.score} 点）！`}`,
        );
      }
      checkLawTriggerOnDraw('dealer', dealer, after, card);
      render();

      if (after.busted) {
        // Let the user clearly see the busting card & delta badge before settling!
        dealerTimer = window.setTimeout(() => settle('win', '阿蓝爆牌'), 620);
      } else {
        scheduleDealer(dealerPace());
      }
      return;
    }

    // Dealer stops drawing — give dramatic visibility if blocked by law or freeze
    if (blockedByLaw16 && shouldDraw) {
      round.dealerActionNote = `🛑 巫术法则生效！阿蓝已达 ${dealer.base} 点被迫停牌！`;
      round.speech = `受【阿蓝 16 点必停】限制，我只能停在 ${dealer.score} 点…`;
      triggerLawVfx(`阿蓝达到 ${dealer.base} 点被迫停牌！`);
      render();
      dealerTimer = window.setTimeout(() => compareHands(), 560);
      return;
    }

    if (blockedByFreeze && shouldDraw) {
      round.dealerActionNote = `🚫 微信已读不回生效！阿蓝被封锁无法补牌，停在 ${dealer.score} 点！`;
      triggerVfx('skill', '🚫 封锁生效 · 阿蓝无法补牌！', `阿蓝停牌定格在 ${dealer.score} 点！`);
      render();
      dealerTimer = window.setTimeout(() => compareHands(), 520);
      return;
    }

    round.dealerActionNote = `阿蓝停牌定格：${formatCardsPlain(round.dealer)} = ${dealer.score} 点！`;
    render();
    dealerTimer = window.setTimeout(() => compareHands(), 420);
  }

  function compareHands() {
    if (round.phase !== 'dealer') return;
    const dealer = evaluateHand('dealer');
    const player = evaluateHand('player');
    if (dealer.busted) return settle('win', '阿蓝爆牌');
    if (player.score > dealer.score) {
      return settle('win', player.bonus > 0 ? `你的总分 ${player.score} 压制阿蓝` : `你 ${player.score} 点胜出`);
    }
    if (player.score < dealer.score) {
      return settle('lose', dealer.bonus > 0 ? `阿蓝总分 ${dealer.score} 更高` : `阿蓝 ${dealer.score} 点胜出`);
    }
    settle('tie', '双方点数打平');
  }

  function isFinale() {
    return Boolean(match && match.over && round && round.phase === 'settled' && round.settlement && round.settlement.matchOver);
  }

  function finaleShownScore(evalObj) {
    return evalObj.busted ? evalObj.base : evalObj.score;
  }

  function finaleScoreText(evalObj) {
    const shown = finaleShownScore(evalObj);
    return evalObj.busted ? `${shown} / ${evalObj.cap} 💥 爆牌` : `${shown} / ${evalObj.cap}`;
  }

  function buildFinaleCopy() {
    const s = round.settlement;
    const player = s.player;
    const dealer = s.dealer;
    const pShown = finaleShownScore(player);
    const dShown = finaleShownScore(dealer);
    if (s.won) {
      if (dealer.busted) {
        return {
          title: '🏆 击败前扑克裁判',
          cause: `终局阿蓝 ${dealer.base} / ${dealer.cap} 点爆牌，清空阿蓝筹码！`,
        };
      }
      if (player.base === 21 || player.score === 21) {
        return {
          title: '🏆 击败前扑克裁判',
          cause: '终局 21 点绝杀清空阿蓝筹码！',
        };
      }
      return {
        title: '🏆 击败前扑克裁判',
        cause: `终局 ${pShown} 点压过阿蓝 ${dShown} 点，清空阿蓝筹码！`,
      };
    }
    if (player.busted) {
      return {
        title: '💥 爆牌出局',
        cause: `终局 ${player.base} / ${player.cap} 点爆牌，筹码归零`,
      };
    }
    return {
      title: '💔 惜败阿蓝',
      cause: `终局 ${pShown} 点不敌阿蓝 ${dShown} 点，筹码耗尽`,
    };
  }

  function clearFinaleSequence() {
    clearTimeout(finaleTimer);
    finaleTimer = null;
    finalePhase = '';
    if (table) {
      table.classList.remove('is-finale', 'is-finale-lose', 'is-finale-win');
    }
    syncFinaleLayer();
  }

  function beginFinaleSequence() {
    clearTimeout(finaleTimer);
    finalePhase = 'freeze';
    if (vfxLayer) vfxLayer.innerHTML = '';
    const settledRound = round;
    finaleTimer = window.setTimeout(() => {
      if (round !== settledRound || !match || !match.over) return;
      finalePhase = 'card';
      render();
    }, FINALE_HOLD_MS);
  }

  function finaleFreezeMarkup() {
    const s = round.settlement;
    if (!s) return '';
    const recall = finalePhase === 'peek'
      ? control('finale-recall', '👀 呼出终局浮卡', 'bj-finale-recall')
      : '';
    return `
      <div class="bj-finale-freeze ${s.won ? 'is-win' : 'is-lose'}" role="status" aria-live="polite">
        <span class="bj-ff-kicker">${s.won ? '🏆 终局定格' : '💀 终局定格'}</span>
        <div class="bj-ff-scores">
          <span class="bj-ff-side${s.player.busted ? ' is-bust' : ''}${s.won ? ' is-champ' : ''}">你 ${escapeHtml(finaleScoreText(s.player))}</span>
          <span class="bj-ff-vs" aria-hidden="true">VS</span>
          <span class="bj-ff-side${s.dealer.busted ? ' is-bust' : ''}${s.won ? '' : ' is-champ'}">阿蓝 ${escapeHtml(finaleScoreText(s.dealer))}</span>
        </div>
        ${recall}
      </div>
    `;
  }

  function finaleConfettiMarkup() {
    if (!isFinale() || !match.won) return '';
    return `<div class="bj-finale-confetti" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`;
  }

  function syncFinaleLayer() {
    if (!finaleLayer) return;
    if (!isFinale() || finalePhase === '' || finalePhase === 'freeze') {
      finaleLayer.hidden = true;
      finaleLayer.className = 'bj-finale-layer';
      finaleLayer.innerHTML = '';
      return;
    }
    if (finalePhase === 'peek') {
      finaleLayer.hidden = true;
      finaleLayer.className = 'bj-finale-layer';
      finaleLayer.innerHTML = '';
      return;
    }

    const s = round.settlement;
    const copy = buildFinaleCopy();
    const won = Boolean(s.won);
    finaleLayer.hidden = false;
    finaleLayer.className = `bj-finale-layer is-open ${won ? 'is-win' : 'is-lose'}`;
    finaleLayer.innerHTML = `
      <div class="bj-finale-scrim" aria-hidden="true"></div>
      <div class="bj-finale-card ${won ? 'is-win' : 'is-lose'}" role="dialog" aria-modal="false" aria-labelledby="bj-finale-title">
        <h3 id="bj-finale-title">${escapeHtml(copy.title)}</h3>
        <p class="bj-finale-cause">${escapeHtml(copy.cause)}</p>
        <div class="bj-finale-compare" aria-label="终局点数对比">
          <div class="bj-finale-compare-side${s.player.busted ? ' is-bust' : ''}${won ? ' is-champ' : ''}">
            <span>你</span>
            <strong>${escapeHtml(finaleScoreText(s.player))}</strong>
          </div>
          <div class="bj-finale-compare-vs" aria-hidden="true">VS</div>
          <div class="bj-finale-compare-side${s.dealer.busted ? ' is-bust' : ''}${won ? '' : ' is-champ'}">
            <span>阿蓝</span>
            <strong>${escapeHtml(finaleScoreText(s.dealer))}</strong>
          </div>
        </div>
        <div class="bj-finale-actions">
          ${control('finale-replay', '🔄 再来一局', 'bj-finale-btn bj-finale-replay')}
          ${control('finale-card', '🎫 查看撕纸纪念卡', 'bj-finale-btn bj-finale-stamp')}
        </div>
        ${control('finale-peek', '👀 看清牌面', 'bj-finale-peek')}
      </div>
    `;
  }

  function settle(outcome, reason) {
    clearTimeout(dealerTimer);
    round.phase = 'settled';
    round.outcome = outcome;
    round.speech = reactions[outcome];

    const player = evaluateHand('player');
    const dealer = evaluateHand('dealer');
    const basePot = currentStake();
    const prevPlayerChips = match.player;
    const prevDealerChips = match.dealer;
    round.prevChips = { player: prevPlayerChips, dealer: prevDealerChips };

    const notes = [];
    const settledBlessingIds = [];
    const settledBlessingDetails = [];
    round.blessingEvents = { aceBlocked: 0, chipVaultGained: 0, bjCritBonus: 0 };

    let rawDamage = basePot;
    let damage = 0;
    let verdictText = '';
    let playerShielded = false;
    let dealerShielded = false;

    if (round.manualRaise > 0) {
      notes.push(`🔥 本轮手动加注 +${round.manualRaise} 筹`);
    }
    if (round.rule.id === 'allin') {
      notes.push(`⚡ 双倍筹码局生效（本轮底池 ${basePot} 筹）`);
    }

    if (outcome === 'win') {
      match.wins += 1;
      if (round.skillBonusDamage > 0) {
        rawDamage += round.skillBonusDamage;
        notes.push(`🔥 传奇荷官加注：胜出额外 +${round.skillBonusDamage} 筹`);
      }
      if (player.natural21) {
        rawDamage += 1;
        notes.push('👑 天然 21 点暴击：额外 +1 筹码');
      }
      if (hasBlessing('blackjack_crit') && player.base === 21) {
        const crit = blessingPower('blackjack_crit', 1, 2);
        rawDamage += crit;
        round.blessingEvents.bjCritBonus = crit;
        settledBlessingIds.push('blackjack_crit');
        settledBlessingDetails.push(`恰好 21 点胜出 → 暴击 +${crit} 筹码`);
        notes.push(`👑 【21 点宗师】祝福：额外 +${crit} 筹码`);
      }

      let blocks = 0;
      if (round.dealerShields > 0) {
        const amt = round.dealerShields * SHIELD_ABSORB;
        blocks += amt;
        notes.push(`🛡️ 阿蓝蓝猫护盾抵消 ${amt} 筹伤害`);
      }
      if (dealer.flushShield) {
        blocks += SHIELD_ABSORB;
        notes.push(`🛡️ 阿蓝触发【同色免伤】抵消 ${SHIELD_ABSORB} 筹伤害`);
      }

      const blockedAmt = Math.min(rawDamage, blocks);
      damage = Math.max(0, Math.min(match.dealer, rawDamage - blocks));
      match.dealer -= damage;
      dealerShielded = blocks > 0 && damage === 0;

      if (hasBlessing('chip_vault') && match.player < MAX_CHIPS_CAP) {
        const vault = blessingPower('chip_vault', 1, 2);
        const beforeVault = match.player;
        match.player = Math.min(MAX_CHIPS_CAP, match.player + vault);
        round.blessingEvents.chipVaultGained = match.player - beforeVault;
        if (round.blessingEvents.chipVaultGained > 0) {
          settledBlessingIds.push('chip_vault');
          settledBlessingDetails.push(`赢局自动返筹 +${round.blessingEvents.chipVaultGained}（${beforeVault} → ${match.player} 筹）`);
          notes.push(`🪙 【暗袋返筹】赢局回复 +${round.blessingEvents.chipVaultGained} 筹码`);
        }
      }

      if (damage > 0) {
        verdictText = blockedAmt > 0
          ? `你本轮胜出！护盾抵消 ${blockedAmt} 筹后，阿蓝 -${damage} 筹码！`
          : `你本轮胜出，阿蓝 -${damage} 筹码！`;
      } else {
        verdictText = `你本轮胜出，但 ${rawDamage} 筹伤害被阿蓝护盾完美抵消！`;
        tone('shield');
      }
    } else if (outcome === 'lose') {
      match.losses += 1;
      if (dealer.natural21) {
        rawDamage += 1;
        notes.push('👑 阿蓝天然 21 点暴击：额外 +1 筹码');
      }

      let blocks = 0;
      if (round.playerShields > 0) {
        const amt = round.playerShields * SHIELD_ABSORB;
        blocks += amt;
        notes.push(`🛡️ 你的防风衣护盾抵消 ${amt} 筹伤害`);
      }
      if (player.flushShield) {
        blocks += SHIELD_ABSORB;
        notes.push(`🛡️ 你触发【同色免伤】抵消 ${SHIELD_ABSORB} 筹伤害`);
      }
      if (hasBlessing('ace') && player.hasAce) {
        const aceAbsorb = blessingPower('ace', 2, 3);
        blocks += aceAbsorb;
        round.blessingEvents.aceBlocked = Math.min(aceAbsorb, rawDamage);
        settledBlessingIds.push('ace');
        settledBlessingDetails.push(`手中有 A 免伤挡下 -${round.blessingEvents.aceBlocked} 筹码伤害！`);
        notes.push(`🃏 【王牌护甲】抵消 ${aceAbsorb} 筹伤害`);
      }

      const blockedAmt = Math.min(rawDamage, blocks);
      damage = Math.max(0, Math.min(match.player, rawDamage - blocks));
      match.player -= damage;
      playerShielded = blocks > 0 && damage === 0;

      if (damage > 0) {
        verdictText = blockedAmt > 0
          ? `阿蓝本轮胜出！护盾抵消 ${blockedAmt} 筹后，你 -${damage} 筹码！`
          : `阿蓝本轮胜出，你 -${damage} 筹码！`;
      } else {
        verdictText = `阿蓝本轮点数更高，但你的护盾完美抵消全部 ${rawDamage} 筹伤害（0 伤）！`;
        tone('shield');
      }
    } else {
      match.ties += 1;
      verdictText = `平局退回，${basePot} 筹码底池原路退还！`;
    }

    // Summarize every permanent blessing that actively contributed this round
    const blessingContributions = [];
    if (hasBlessing('crimson_form') && player.redCount > 0) {
      const capEach = blessingPower('crimson_form', 1, 2);
      const scoreEach = blessingPower('crimson_form', 2, 3);
      blessingContributions.push(player.busted
        ? `❤️ 绯色之形 (上限+${player.redCount * capEach})`
        : `❤️ 绯色之形 (+${player.redCount * scoreEach} 分 · 上限+${player.redCount * capEach})`);
    }
    if (hasBlessing('black_humor') && player.blackCount > 0) {
      const capEach = blessingPower('black_humor', 1, 2);
      const scoreEach = blessingPower('black_humor', 2, 3);
      blessingContributions.push(player.busted
        ? `♠️ 黑色幽默 (上限+${player.blackCount * capEach})`
        : `♠️ 黑色幽默 (+${player.blackCount * scoreEach} 分 · 上限+${player.blackCount * capEach})`);
    }
    if (hasBlessing('seven_lib') && player.sevenLibActive) {
      blessingContributions.push(`🍀 7 的解放 (+${blessingPower('seven_lib', 8, 12)} 分)`);
    }
    if (hasBlessing('cat_cap')) {
      const catCap = blessingPower('cat_cap', 3, 5);
      blessingContributions.push(`🐾 蓝猫压秤 (上限 ${player.cap - catCap}→${player.cap})`);
    }
    if (round.reefDeliveredCards && round.reefDeliveredCards.length) {
      const names = round.reefDeliveredCards.map(card => `${card.suit}${card.rank}`).join('、');
      blessingContributions.push(
        `🪨 玫瑰暗礁 (塞给阿蓝 ${names}${dealer.busted ? '·爆牌' : ''})`,
      );
    } else if (round.reefDeliveredCard) {
      blessingContributions.push(
        `🪨 玫瑰暗礁 (塞给阿蓝 ${round.reefDeliveredCard.suit}${round.reefDeliveredCard.rank}${dealer.busted ? '·爆牌' : ''})`,
      );
    } else if (hasBlessing('rose_reef') && peekDealerReef()) {
      blessingContributions.push('🪨 玫瑰暗礁 (已埋伏 10 点废牌)');
    }
    if (round.blessingEvents.aceBlocked > 0) {
      blessingContributions.push(`🃏 王牌护甲 (抵伤 -${round.blessingEvents.aceBlocked} 筹)`);
    }
    if (round.blessingEvents.bjCritBonus > 0) {
      blessingContributions.push(`👑 21 点宗师 (暴击 +${round.blessingEvents.bjCritBonus} 筹)`);
    }
    if (round.blessingEvents.chipVaultGained > 0) {
      blessingContributions.push(`🪙 暗袋返筹 (+${round.blessingEvents.chipVaultGained} 筹)`);
    }

    round.chipDelta = {
      player: match.player - prevPlayerChips,
      dealer: match.dealer - prevDealerChips,
    };
    round.chipShielded = {
      player: playerShielded,
      dealer: dealerShielded,
    };

    const matchOver = match.dealer <= 0 || match.player <= 0;
    if (matchOver) {
      match.over = true;
      match.won = match.dealer <= 0;
    } else if (outcome === 'win') {
      round.blessingChoices = buildBlessingChoices();
    } else if (outcome === 'lose') {
      match.comebackNext = true;
      notes.push('🔥 逆风反击激励：下轮答题次数 +1（可答 4 题抽王牌反杀！）');
    }

    round.settlement = {
      outcome,
      reason,
      verdictText,
      notes,
      blessingContributions,
      damage,
      rawDamage,
      stake: basePot,
      player,
      dealer,
      matchOver,
      won: match.won,
    };

    if (settledBlessingIds.length) {
      const until = Date.now() + 1750;
      settledBlessingIds.forEach(id => { round.blessingFlashUntil[id] = until; });
    }

    announce(`${reason} · ${verdictText}`);
    tone(outcome === 'tie' ? 'tick' : outcome);

    // CRITICAL: NEVER auto-open the tear-paper result card.
    // On match end, freeze the full table first so both hands and scores stay readable.
    if (matchOver) {
      finalePhase = 'freeze';
      if (vfxLayer) vfxLayer.innerHTML = '';
    }
    show('');
    if (matchOver) beginFinaleSequence();

    if (!matchOver && settledBlessingIds.length) {
      const matched = settledBlessingIds.map(id => blessings.find(b => b.id === id)).filter(Boolean);
      const title = matched.length === 1
        ? `🌟 常驻祝福触发：【${matched[0].icon} ${matched[0].name}】`
        : `🌟 常驻祝福结算触发：【${matched.map(b => `${b.icon}${b.name}`).join(' × ')}】`;
      triggerBlessingVfx(settledBlessingIds, title, settledBlessingDetails.join(' ｜ '));
    }
  }

  function openResultCard() {
    // Ensure native top-layer <dialog> is closed before showing LJQuizCore fixed modal
    modal = '';
    if (dialog.open) dialog.close();
    const session = ensureQuizSession(false);
    const stats = session ? session.getStats() : { total: 0, right: 0, wrong: 0, idk: 0, accuracy: 0 };
    const won = match.won;
    const outcomeLine = won
      ? '你在 21 点丝绒桌上击败了前扑克裁判梁敬。但他不一定服气。'
      : '前扑克裁判阿蓝笑纳了你的最后一枚筹码，下局答题抽 SSR 技能反杀！';

    if (window.LJQuizCore && typeof window.LJQuizCore.showResultModal === 'function') {
      window.LJQuizCore.showResultModal({
        gameId: 'blackjack21',
        stampKey: 'blackjack21',
        gameName: '🃏 阿蓝的 21 点牌局',
        session,
        recordBucket: 'blackjack21',
        recordBucketLabel: '🃏 阿蓝的 21 点牌局',
        recordTag: won ? '击败荷官' : '遗憾惜败',
        score: match.wins * 100 + match.player * 25 + (match.blessing ? match.blessing.level * 30 : 0) + (won ? 150 : 0),
        outcomeLine,
        extraMetrics: [
          { label: '牌局战绩', value: `${match.wins} 胜 ${match.losses} 负${match.ties ? ` ${match.ties} 平` : ''}` },
          { label: '终局筹码', value: `你 ${match.player} : ${match.dealer} 阿蓝` },
          { label: '答题命中', value: `${stats.right} / ${stats.total} 题` },
        ],
        onReplay: () => startMatch(),
      });
    } else {
      show('fallback-end');
    }
  }

  function canQuiz() {
    return !round.iced && round.attempts < round.maxAttempts && Boolean(quizSession);
  }

  function startQuiz() {
    if (!canQuiz() || round.phase !== 'player') return;
    const session = ensureQuizSession(false);
    const q = session.next();
    if (!q) return;
    quiz = { q, shield: false, removed: -1 };
    show('quiz');
  }

  function pickSkillByPool(tiersAllowed) {
    const pool = skills.filter(s => tiersAllowed.includes(s.tier));
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function rollRewardSkills(difficulty) {
    if (difficulty === 'hard') {
      // High-difficulty reward: 2 trump cards including guaranteed UR/SSR!
      const elite = pickSkillByPool(['UR', 'SSR']);
      const secondPool = skills.filter(s => s.id !== elite.id);
      const bonusCard = secondPool[Math.floor(Math.random() * secondPool.length)];
      return [elite, bonusCard];
    }
    const r = Math.random();
    if (difficulty === 'medium') {
      const tier = r < 0.34 ? ['UR'] : r < 0.80 ? ['SSR'] : ['SR'];
      return [pickSkillByPool(tier)];
    }
    const tier = r < 0.20 ? ['UR'] : r < 0.62 ? ['SSR'] : ['SR'];
    return [pickSkillByPool(tier)];
  }

  function pickExtraEggSkill(existing, eggKey) {
    const ownedIds = new Set((existing || []).map(s => s.id));
    const preferId = eggKey === 'drone' ? 'drone' : (eggKey === 'linalg' ? 'precision' : '');
    if (preferId && !ownedIds.has(preferId)) {
      const pref = skills.find(s => s.id === preferId);
      if (pref) return pref;
    }
    const elitePool = skills.filter(s => ['UR', 'SSR'].includes(s.tier) && !ownedIds.has(s.id));
    if (elitePool.length) return elitePool[Math.floor(Math.random() * elitePool.length)];
    const fallbackPool = skills.filter(s => !ownedIds.has(s.id));
    const finalPool = fallbackPool.length ? fallbackPool : skills;
    return finalPool[Math.floor(Math.random() * finalPool.length)];
  }

  function applySignatureEgg(q) {
    const egg = (window.LJQuizCore && typeof window.LJQuizCore.getSignatureEgg === 'function')
      ? window.LJQuizCore.getSignatureEgg(q)
      : (q && q.egg ? q.egg : null);
    if (!egg) return null;

    switch (egg.key) {
      case 'referee': {
        if (round.deck.length > 0) {
          round.peek = Math.min(round.deck.length, Math.max(1, round.peek + 1));
          const topCards = round.deck.slice(0, round.peek).map(c => `${c.suit}${c.rank}`).join(' · ');
          round.skillHighlight.stat = 'peek';
          return {
            key: egg.key,
            icon: '🃏',
            title: '🃏 名场面彩蛋 · 前扑克裁判附体：已免费透视牌堆顶牌！',
            detail: `顶牌已揭晓：${topCards}（返回牌桌直接可见）`,
          };
        }
        return {
          key: egg.key,
          icon: '🃏',
          title: '🃏 名场面彩蛋 · 前扑克裁判附体：已免费透视牌堆顶牌！',
          detail: '牌堆已空，老裁判气场全开！',
        };
      }
      case 'bluecat': {
        const beforeCap = evaluateHand('player').cap;
        round.eggCapBonus = (round.eggCapBonus || 0) + 2;
        const afterCap = evaluateHand('player').cap;
        round.skillHighlight.stat = 'cap';
        return {
          key: egg.key,
          icon: '🐱',
          title: '🐱 名场面彩蛋 · 8.7kg 蓝猫压秤：本轮上限临时 +2！',
          detail: `你的爆牌上限 ${beforeCap} → ${afterCap} 点！`,
        };
      }
      case 'wechat': {
        round.dealerSkipDraws = (round.dealerSkipDraws || 0) + 1;
        round.skillHighlight.stat = 'dealer';
        return {
          key: egg.key,
          icon: '💬',
          title: '💬 名场面彩蛋 · 已读不回：阿蓝本轮手滑少补一张！',
          detail: '阿蓝下次补牌将因回微信走神而跳过！',
        };
      }
      case 'cola':
      case 'yam': {
        const icon = egg.key === 'cola' ? '🥤' : '🍠';
        const food = egg.key === 'cola' ? '冰阔落' : '热乎烤红薯';
        if (match.player < MAX_CHIPS_CAP) {
          const before = match.player;
          round.prevChips = { player: before, dealer: match.dealer };
          match.player = Math.min(MAX_CHIPS_CAP, match.player + 1);
          round.chipDelta = { player: match.player - before, dealer: 0 };
          return {
            key: egg.key,
            icon,
            title: `${icon} 名场面彩蛋 · 续命补给：筹码 +1！`,
            detail: `${food}续命生效，你的筹码 ${before} → ${match.player} 枚！`,
          };
        }
        const bonus = pickExtraEggSkill(rewardList, egg.key);
        rewardList.push(bonus);
        match.inventory.push(bonus.id);
        return {
          key: egg.key,
          icon,
          title: `${icon} 名场面彩蛋 · 续命补给：满筹加赠王牌！`,
          detail: `筹码已满 ${MAX_CHIPS_CAP} 枚上限，额外加赠 ${bonus.tier}【${bonus.icon} ${bonus.name}】！`,
        };
      }
      case 'drone':
      case 'neon':
      case 'linalg': {
        const bonus = pickExtraEggSkill(rewardList, egg.key);
        rewardList.push(bonus);
        match.inventory.push(bonus.id);
        const titleMap = {
          drone: '🛸 名场面彩蛋 · 失联无人机空投：额外加赠 1 张王牌！',
          neon: '🪩 名场面彩蛋 · 荧光舞黑历史觉醒：额外加赠 1 张王牌！',
          linalg: '📐 名场面彩蛋 · 线代满分降维打击：额外加赠 1 张王牌！',
        };
        return {
          key: egg.key,
          icon: egg.icon || '✨',
          title: titleMap[egg.key],
          detail: `额外抽中 ${bonus.tier}【${bonus.icon} ${bonus.name}】已直接加入手牌！`,
        };
      }
      default:
        return null;
    }
  }

  function answer(index) {
    if (!quiz) return;
    const q = quiz.q;
    if (index < 0 || index >= q.options.length || index === quiz.removed) return;

    // Option D ("我不知道 / 谁在乎") -> Visible Random Fate Roulette!
    if (index === q.idkIndex) {
      const savedQ = q;
      quiz = null;
      // Close native <dialog> FIRST so LJQuizCore fixed roulette sits cleanly on top!
      modal = '';
      if (dialog.open) dialog.close();
      render();

      const applyRouletteResult = (res) => {
        if (quizSession) quizSession.record(savedQ, savedQ.idkIndex, res);
        round.attempts += 1;
        if (res.kind === 'buff') {
          const card = pickSkillByPool(['UR', 'SSR']);
          match.inventory.push(card.id);
          tone('gold');
          triggerVfx('skill', `🎲 荷官发错牌 · 白嫖 ${card.tier}【${card.icon} ${card.name}】！`, '高阶王牌已直接放入你的手牌！');
          announce(`命运轮盘：白嫖 ${card.tier} 王牌「${card.name}」！`);
        } else if (res.kind === 'neutral') {
          tone('tick');
          triggerVfx('info', '🌀 盖牌过关 · 相安无事', '本轮不抽技能也不扣血，继续打牌！');
          announce('命运轮盘：盖牌过关，继续打牌。');
        } else {
          round.dealerShields += 1;
          round.skillHighlight.stat = 'dealer';
          tone('lose');
          triggerVfx('penalty', '🐾 蓝猫掀桌 · 阿蓝获 1 层护盾！', `本轮阿蓝若落败，将自动抵挡 ${SHIELD_ABSORB} 枚筹码伤害！`);
          announce(`命运轮盘：蓝猫掀桌，阿蓝本轮获得 1 层护盾（抵伤 ${SHIELD_ABSORB} 筹）！`);
        }
        render();
      };

      if (window.LJQuizCore && typeof window.LJQuizCore.rollRoulette === 'function') {
        window.LJQuizCore.rollRoulette({
          gameEffects: {
            buff: {
              title: '荷官发错牌 · 白嫖 SSR 神卡！',
              desc: '阿蓝手一滑，直接送你一张高阶王牌技能卡！',
            },
            neutral: {
              title: '盖牌过关 · 相安无事',
              desc: '本轮不抽技能也不扣血，继续打牌！',
            },
            penalty: {
              title: '蓝猫掀桌 · 阿蓝获护盾！',
              desc: `8.7kg 蓝猫站在阿蓝那边，阿蓝本轮获得 1 层护盾（抵挡 ${SHIELD_ABSORB} 筹伤害）！`,
            },
          },
          onComplete: applyRouletteResult,
        });
      } else {
        applyRouletteResult({ kind: 'neutral' });
      }
      return;
    }

    // Standard factual option
    round.attempts += 1;
    if (quiz.shield) round.shields -= 1;
    if (quizSession) quizSession.record(q, index);

    if (index === q.answer) {
      rewardList = rollRewardSkills(q.difficulty);
      rewardList.forEach(s => match.inventory.push(s.id));
      const eggBanner = applySignatureEgg(q);
      quiz.eggBanner = eggBanner;
      pendingEggToast = eggBanner;
      tone(eggBanner ? 'blessing' : 'gold');
      show('reward');
    } else {
      if (!quiz.shield) round.dealerAdvantage = Math.min(4, round.dealerAdvantage + 2);
      tone('lose');
      show('wrong');
    }
  }

  function control(action, label, extra = '', disabled = false) {
    return `<button type="button" class="bj-control ${extra}" data-bj-action="${action}"${disabled ? ' disabled' : ''}>${label}</button>`;
  }

  function chips(side, count) {
    const prev = round.prevChips ? round.prevChips[side] : count;
    const delta = round.chipDelta ? round.chipDelta[side] : 0;
    const shielded = round.chipShielded ? round.chipShielded[side] : false;
    const cap = Math.min(MAX_CHIPS_CAP, Math.max(START_CHIPS, count, prev));
    const isLow = count <= 3;

    let deltaHtml = '';
    if (delta < 0) {
      deltaHtml = `<span class="bj-chip-delta is-loss">${delta} 筹</span>`;
    } else if (delta > 0) {
      deltaHtml = `<span class="bj-chip-delta is-gain">+${delta} 筹</span>`;
    } else if (shielded) {
      deltaHtml = `<span class="bj-chip-delta is-shield">🛡️ 0 伤</span>`;
    }

    const segments = Array.from({ length: cap }, (_, i) => {
      let cls = 'bj-chip-seg';
      if (i < count) {
        cls += ' is-filled';
        if (delta > 0 && i >= prev) cls += ' is-gained';
      } else if (delta < 0 && i < prev) {
        cls += ' is-draining';
      } else {
        cls += ' is-spent';
      }
      return `<span class="${cls}"></span>`;
    }).join('');

    const shattered = Boolean(match && match.over && count <= 0 && (
      (side === 'player' && !match.won) || (side === 'dealer' && match.won)
    ));
    const meterCls = [
      'bj-chip-meter',
      isLow ? 'is-low' : '',
      delta < 0 ? 'is-loss-flash' : '',
      delta > 0 ? 'is-gain-flash' : '',
      shattered ? 'is-shattered' : '',
    ].filter(Boolean).join(' ');
    const shatterHtml = shattered
      ? `<span class="bj-chip-shatter" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>`
      : '';

    return `
      <div class="${meterCls}" role="img" aria-label="${count} / ${cap} 枚筹码">
        <div class="bj-chip-head">
          <span class="bj-chip-counter">
            <span class="bj-chip-icon" aria-hidden="true">🪙</span>
            <strong>${count}</strong><small>/${cap} 筹码</small>
          </span>
          ${deltaHtml}
        </div>
        <div class="bj-chip-bar" aria-hidden="true">${segments}</div>
        ${shatterHtml}
      </div>
    `;
  }

  function cardMarkup(card, animate, index, opts = {}) {
    const color = isRed(card) ? ' bj-red' : '';
    const rotation = index % 2 === 0 ? -3.5 : 3.5;
    const classes = ['bj-card'];
    const blessingTags = opts.blessingTags || [];
    if (animate) classes.push('bj-card-deal');
    if (opts.reefSabotage) classes.push('bj-card-reef-hit');
    else if (blessingTags.length) classes.push('bj-card-blessing-hit');
    if (opts.lawTag) classes.push('bj-card-law-hit');
    if (opts.skillHit) classes.push('bj-card-skill-hit');
    if (opts.freshDealer) classes.push('bj-card-fresh');
    if (opts.finaleBust) classes.push('bj-card-finale-bust');
    if (opts.finaleWin) classes.push('bj-card-finale-win');

    const stackedTags = [];
    if (opts.reefSabotage) stackedTags.push({ text: '🪨暗礁废牌', cls: 'bj-tag-reef' });
    blessingTags.forEach(t => stackedTags.push({ text: t, cls: 'bj-tag-blessing' }));
    if (opts.lawTag) stackedTags.push({ text: opts.lawTag, cls: 'bj-tag-law' });
    if (opts.skillHit) stackedTags.push({ text: '✨技能', cls: 'bj-tag-skill' });

    const topTag = stackedTags[0]
      ? `<span class="bj-card-tag ${stackedTags[0].cls}">${escapeHtml(stackedTags[0].text)}</span>`
      : '';
    const bottomTag = stackedTags[1]
      ? `<span class="bj-card-tag bj-card-tag-bottom ${stackedTags[1].cls}">${escapeHtml(stackedTags[1].text)}</span>`
      : '';

    return `<li class="${classes.join(' ')}"
      style="--bj-index:${Math.min(index, 6)};--bj-turn:${rotation}deg" aria-label="${card.rank + card.suit}">
      ${topTag}
      ${bottomTag}
      <span class="bj-card-body" aria-hidden="true">
        <span class="bj-card-face${color}">
          <span class="bj-card-corner">${card.rank}<small>${card.suit}</small></span>
          <span class="bj-pip">${card.suit}</span>
          <span class="bj-card-corner bj-card-invert">${card.rank}<small>${card.suit}</small></span>
        </span>
      </span>
    </li>`;
  }

  function cardsMarkup(cards, side, evaluation) {
    const isDealer = side === 'dealer';
    const skillSet = isDealer ? round.skillHighlight.dealer : round.skillHighlight.player;
    return cards.map((card, index) => {
      const key = `${isDealer ? 'd' : 'p'}:${index}:${card.id}`;
      const animate = !round.seenCards.has(key);
      round.seenCards.add(key);
      const tag = evaluation.cardTags.get(index);
      const blessingTags = !isDealer && evaluation.cardBlessingTags
        ? (evaluation.cardBlessingTags.get(index) || [])
        : [];
      return cardMarkup(card, animate, index, {
        lawTag: tag ? tag.text : '',
        blessingTags,
        reefSabotage: isDealer && Boolean(card.reefSabotage),
        skillHit: skillSet.has(index),
        freshDealer: isDealer && index === round.freshDealerIdx && (round.phase === 'dealer' || (round.phase === 'settled' && round.dealerDrawCount > 0)),
        finaleBust: Boolean(match.over && evaluation.busted),
        finaleWin: Boolean(match.over && !evaluation.busted && ((isDealer && !match.won) || (!isDealer && match.won))),
      });
    }).join('');
  }

  function cardsDensityClass(cards) {
    if (cards.length >= 7) return ' bj-cards-packed';
    if (cards.length >= 5) return ' bj-cards-dense';
    return '';
  }

  function skillMarkup(skill, action, disabled = false) {
    const shortLine = skill.shortDesc || skill.desc;
    const content = `<span class="bj-skill-tier">${skill.tier}</span>
      <span class="bj-skill-top">
        <span class="bj-skill-icon" aria-hidden="true">${skill.icon}</span>
        <strong>${skill.name}</strong>
      </span>
      <small class="bj-skill-desc-full">${skill.desc}</small>
      <small class="bj-skill-desc-short">${shortLine}</small>`;
    const className = `bj-skill bj-tier-${skill.tier.toLowerCase()}`;
    return action
      ? `<button class="${className}" type="button" data-bj-action="${action}"${disabled ? ' disabled' : ''}>${content}</button>`
      : `<div class="${className}">${content}</div>`;
  }

  function buildPlayerBuffPills(player, stake) {
    const pills = [];
    const hasAceArmor = hasBlessing('ace') && (round.player.some(c => c.rank === 'A') || player.minAceIdx >= 0);
    const totalPlayerShields = round.playerShields
      + (player.flushShield ? 1 : 0)
      + (hasAceArmor ? 1 : 0);

    if (totalPlayerShields > 0) {
      const parts = [];
      if (round.playerShields > 0) parts.push('防风衣');
      if (player.flushShield) parts.push('同色免伤');
      if (hasAceArmor) parts.push('王牌护甲');
      const aceAbsorb = hasAceArmor ? blessingPower('ace', 2, 3) : 0;
      const absorb = (round.playerShields + (player.flushShield ? 1 : 0)) * SHIELD_ABSORB + aceAbsorb;
      pills.push(`<span class="bj-buff-pill bj-buff-shield">🛡️ 护盾抵伤 -${absorb} 筹（${parts.join('+')}）</span>`);
    }
    if (player.natural21) {
      pills.push(`<span class="bj-buff-pill bj-buff-gold">👑 天然 21 点 · 胜出暴击 +1 筹</span>`);
    }
    if (round.skillBonusDamage > 0) {
      pills.push(`<span class="bj-buff-pill bj-buff-fire">🔥 荷官加注：胜出额外 +${round.skillBonusDamage} 筹</span>`);
    }
    if (round.comebackActive && round.phase === 'player') {
      pills.push(`<span class="bj-buff-pill bj-buff-violet">⚡ 逆风反击 · 本轮可答 ${round.maxAttempts} 题</span>`);
    }
    if (round.cat) {
      pills.push(`<span class="bj-buff-pill bj-buff-gold">🐾 蓝猫压秤 · 上限 +4</span>`);
    }
    if (round.eggCapBonus > 0) {
      pills.push(`<span class="bj-buff-pill bj-buff-blessing">🐱 蓝猫彩蛋 · 上限 +${round.eggCapBonus}</span>`);
    }
    if (round.peek > 0) {
      const nextCards = round.deck.slice(0, round.peek).map(c => `${c.suit}${c.rank}`).join(' · ');
      pills.push(`<span class="bj-buff-pill bj-buff-cyan">🔍 顶牌透视：${nextCards}</span>`);
    }
    if (round.phase === 'dealer') {
      pills.push(`<span class="bj-buff-pill bj-buff-lock">🔒 停牌锁定</span>`);
    }
    if (round.iced) {
      pills.push(`<span class="bj-buff-pill bj-buff-warn">🧊 微信冻结中 · 摸1张或停牌解冻</span>`);
    }
    if (player.blessingBonus > 0 && !player.busted) {
      pills.push(`<span class="bj-buff-pill bj-buff-blessing">🌟 祝福加分 +${player.blessingBonus}（${escapeHtml(player.blessingBonusParts.join(' · '))}）</span>`);
    }
    if (player.lawBonus > 0 && !player.busted) {
      pills.push(`<span class="bj-buff-pill bj-buff-violet">⚡ 法则加分 +${player.lawBonus}</span>`);
    }
    return pills;
  }

  function buildDealerBuffPills(dealer, stake) {
    const pills = [];
    if (round.frozen) {
      pills.push(`<span class="bj-buff-pill bj-buff-cyan">🚫 阿蓝被封锁（本轮禁要牌）</span>`);
    }
    if (round.dealerSkipDraws > 0) {
      pills.push(`<span class="bj-buff-pill bj-buff-blessing">💬 已读不回彩蛋：阿蓝少补 ${round.dealerSkipDraws} 张</span>`);
    }
    if (dealer.natural21) {
      pills.push(`<span class="bj-buff-pill bj-buff-warn">👑 阿蓝天然 21 点 · 胜出 +1 筹</span>`);
    }
    const totalDealerShields = round.dealerShields + (dealer.flushShield ? 1 : 0);
    if (totalDealerShields > 0) {
      const src = round.dealerShields > 0 && dealer.flushShield ? '蓝猫+同色' : (round.dealerShields > 0 ? '蓝猫掀桌' : '同色免伤');
      const absorb = totalDealerShields * SHIELD_ABSORB;
      pills.push(`<span class="bj-buff-pill bj-buff-shield">🛡️ 阿蓝护盾抵伤 -${absorb} 筹（${src}）</span>`);
    }
    if (round.rule.id === 'dealer_stop16') {
      pills.push(`<span class="bj-buff-pill ${dealer.base >= 16 ? 'bj-buff-gold' : 'bj-buff-violet'}">🛑 16 点必停${dealer.base >= 16 ? '（已触发）' : '生效中'}</span>`);
    }
    if (round.reefDeliveredCard) {
      pills.push(`<span class="bj-buff-pill bj-buff-reef">🪨 玫瑰暗礁已触发：已塞废牌 ${round.reefDeliveredCard.suit}${round.reefDeliveredCard.rank}</span>`);
    } else if (peekDealerReef()) {
      const reef = peekDealerReef();
      pills.push(`<span class="bj-buff-pill bj-buff-reef">🪨 玫瑰暗礁埋伏中：下张必摸 10 点 (${reef.suit}${reef.rank}${round.dealerReefs.length > 1 ? ` · 余${round.dealerReefs.length}` : ''})</span>`);
    }
    if (round.dealerAdvantage > 0) {
      pills.push(`<span class="bj-buff-pill bj-buff-warn">📈 答错增益：阿蓝上限 +${round.dealerAdvantage}</span>`);
    }
    if (round.seriousMode || isDealerSerious()) {
      pills.push(`<span class="bj-buff-pill bj-buff-fire">🔥 荷官认真模式 · 蓄力加快</span>`);
    }
    if (round.dealerSkillBanner) {
      pills.push(`<span class="bj-buff-pill bj-buff-warn">${escapeHtml(round.dealerSkillBanner)} 已发动</span>`);
    }
    if (round.suppressPlayerBonus) {
      pills.push(`<span class="bj-buff-pill bj-buff-cyan">🧊 已压制玩家额外点加成</span>`);
    }
    if (!round.frozen && round.boss && !round.bossUsed && round.phase === 'player') {
      pills.push(`<span class="bj-buff-pill bj-buff-amber">⚠️ 荷官蓄力：${bossMoves[round.boss].name}</span>`);
    }
    if (stake > BASE_STAKE && round.phase !== 'settled') {
      pills.push(`<span class="bj-buff-pill bj-buff-fire bj-buff-desktop-only">💰 高额赌注：${stake} 筹码</span>`);
    }
    return pills;
  }

  function getBlessingLiveState(blessing, player, dealer, settled) {
    const events = round.blessingEvents || { aceBlocked: 0, chipVaultGained: 0, bjCritBonus: 0 };
    switch (blessing.id) {
      case 'cat_cap':
        return {
          isHot: true,
          stateBadge: '⚡ 生效中',
          shortBadge: '⚡生效',
          shortLive: `上限 ${player.cap}（永久+${blessingPower('cat_cap', 3, 5)}）`,
          liveText: `爆牌上限 ${player.cap - blessingPower('cat_cap', 3, 5)} → ${player.cap}（永久 +${blessingPower('cat_cap', 3, 5)}）`,
        };
      case 'crimson_form':
        if (player.redCount > 0) {
          return {
            isHot: true,
            stateBadge: '⚡ 生效中',
            shortBadge: `+${player.redCount * 2}分`,
            shortLive: player.busted
              ? `红×${player.redCount} 限+${player.redCount}`
              : `红×${player.redCount} · +${player.redCount * 2}分 限+${player.redCount}`,
            liveText: player.busted
              ? `红牌 ×${player.redCount} → 上限已 +${player.redCount}（已爆牌）`
              : `红牌 ×${player.redCount} → 上限 +${player.redCount} · 总分 +${player.redCount * 2}`,
          };
        }
        return {
          isHot: false,
          stateBadge: '✨ 待触发',
          shortBadge: '待红牌',
          shortLive: '每张红牌 限+1 +2分',
          liveText: '等待红牌 ♥/♦（每张上限 +1 且 +2 分）',
        };
      case 'black_humor':
        if (player.blackCount > 0) {
          return {
            isHot: true,
            stateBadge: '⚡ 生效中',
            shortBadge: `+${player.blackCount * 2}分`,
            shortLive: player.busted
              ? `黑×${player.blackCount} 限+${player.blackCount}`
              : `黑×${player.blackCount} · +${player.blackCount * 2}分 限+${player.blackCount}`,
            liveText: player.busted
              ? `黑牌 ×${player.blackCount} → 上限已 +${player.blackCount}（已爆牌）`
              : `黑牌 ×${player.blackCount} → 上限 +${player.blackCount} · 总分 +${player.blackCount * 2}`,
          };
        }
        return {
          isHot: false,
          stateBadge: '✨ 待触发',
          shortBadge: '待黑牌',
          shortLive: '每张黑牌 限+1 +2分',
          liveText: '等待黑牌 ♠/♣（每张上限 +1 且 +2 分）',
        };
      case 'seven_lib':
        if (player.sevenLibActive) {
          return {
            isHot: true,
            stateBadge: '⚡ 生效中',
            shortBadge: '+8分!',
            shortLive: player.sevenCount > 0 ? `手中有 7 · +8分` : `满上限 ${player.cap} · +8分`,
            liveText: player.sevenCount > 0
              ? `摸到 7 (×${player.sevenCount}) → 总分 +8 分！`
              : `凑满上限 ${player.cap} → 总分 +8 分！`,
          };
        }
        if (player.busted) {
          return {
            isHot: false,
            stateBadge: '💤 未生效',
            shortBadge: '已爆牌',
            shortLive: '本轮已爆牌',
            liveText: '本轮已爆牌，无法触发 +8 分解放',
          };
        }
        return {
          isHot: false,
          stateBadge: '✨ 待触发',
          shortBadge: '待触发',
          shortLive: `摸7或满${player.cap} → +8分`,
          liveText: `摸到 7 或凑满 ${player.cap} 点 → 直接 +8 分`,
        };
      case 'ace':
        if (settled && events.aceBlocked > 0) {
          return {
            isHot: true,
            stateBadge: '⚡ 已挡伤!',
            shortBadge: `挡-${events.aceBlocked}筹`,
            shortLive: `落败挡伤 -${events.aceBlocked} 筹`,
            liveText: `落败成功抵消 -${events.aceBlocked} 枚筹码伤害！`,
          };
        }
        if (player.hasAce) {
          return {
            isHot: true,
            stateBadge: '⚡ 生效中',
            shortBadge: '免伤就绪',
            shortLive: '有 A · 落败免扣 2 筹',
            liveText: '手中有 A · 落败免伤 -2 筹护盾就绪！',
          };
        }
        return {
          isHot: false,
          stateBadge: '✨ 待触发',
          shortBadge: '待摸A',
          shortLive: '有 A 落败免扣 2 筹',
          liveText: '摸到 A 即激活 · 落败自动抵挡 2 筹',
        };
      case 'rose_reef':
        if (round.reefDeliveredCard) {
          return {
            isHot: true,
            stateBadge: '⚡ 已触发',
            shortBadge: '已塞废牌',
            shortLive: `已塞 ${round.reefDeliveredCard.suit}${round.reefDeliveredCard.rank}${dealer.busted ? ' 爆牌' : ''}`,
            liveText: `已塞给阿蓝 ${round.reefDeliveredCard.suit}${round.reefDeliveredCard.rank}（10 点废牌）${dealer.busted ? ' → 塞爆！' : ''}`,
          };
        }
        if (peekDealerReef()) {
          const reef = peekDealerReef();
          return {
            isHot: true,
            stateBadge: '⚡ 已埋伏',
            shortBadge: '已埋伏',
            shortLive: `下张塞 ${reef.suit}${reef.rank}(10点)`,
            liveText: `阿蓝下张补牌必摸 ${reef.suit}${reef.rank}（10 点废牌${round.dealerReefs.length > 1 ? ` · 余 ${round.dealerReefs.length} 张` : ''}）`,
          };
        }
        return {
          isHot: false,
          stateBadge: '✨ 待触发',
          shortBadge: '待触发',
          shortLive: '每轮塞阿蓝10点牌',
          liveText: '每轮往阿蓝牌堆顶藏 1 张 10 点废牌',
        };
      case 'chip_vault':
        if (settled && events.chipVaultGained > 0) {
          return {
            isHot: true,
            stateBadge: '⚡ 已返 +1 筹!',
            shortBadge: '+1筹!',
            shortLive: `赢局已返 +${events.chipVaultGained} 筹`,
            liveText: `赢局自动回复 +${events.chipVaultGained} 筹码（现 ${match.player} 筹）！`,
          };
        }
        if (settled && round.outcome === 'win' && match.player >= MAX_CHIPS_CAP) {
          return {
            isHot: true,
            stateBadge: '✨ 满仓上限',
            shortBadge: '满12筹',
            shortLive: `筹码已满 ${MAX_CHIPS_CAP} 上限`,
            liveText: `本轮胜出 · 筹码已满 ${MAX_CHIPS_CAP} 枚上限`,
          };
        }
        return {
          isHot: false,
          stateBadge: '✨ 待触发',
          shortBadge: '赢+1筹',
          shortLive: `赢小局自动回 +1 筹`,
          liveText: `赢下本轮自动 +1 筹码（最高 ${MAX_CHIPS_CAP} 筹）`,
        };
      case 'blackjack_crit':
        if (settled && events.bjCritBonus > 0) {
          return {
            isHot: true,
            stateBadge: '⚡ 暴击 +1 筹!',
            shortBadge: '暴击+1',
            shortLive: '21 点胜出暴击 +1 筹',
            liveText: '恰好 21 点胜出，额外重创阿蓝 +1 筹码！',
          };
        }
        if (!player.busted && player.base === 21) {
          return {
            isHot: true,
            stateBadge: '⚡ 生效中',
            shortBadge: '21就绪',
            shortLive: '21 点胜出暴击 +1 筹',
            liveText: '恰好 21 点！停牌胜出暴击 +1 筹！',
          };
        }
        return {
          isHot: false,
          stateBadge: '✨ 待触发',
          shortBadge: '21暴击',
          shortLive: '恰好21点胜 +1 筹',
          liveText: '恰好 21 点赢下本轮 → 额外暴击 +1 筹',
        };
      default:
        return { isHot: false, stateBadge: '✨ 常驻', shortBadge: '常驻', shortLive: blessing.desc, liveText: blessing.desc };
    }
  }

  function buildBlessingChoices() {
    const current = match.blessing;
    if (!current) {
      return shuffle(blessings).slice(0, 3).map(item => ({ ...item, choiceKind: 'equip' }));
    }
    const others = shuffle(blessings.filter(item => item.id !== current.id));
    if (current.level < MAX_BLESSING_LEVEL) {
      const cur = blessings.find(item => item.id === current.id);
      return [
        {
          ...cur,
          choiceKind: 'upgrade',
          tag: '升阶',
          name: `${cur.name} · Lv.2`,
          desc: blessingLv2Desc[cur.id] || cur.desc,
        },
        ...others.slice(0, 2).map(item => ({ ...item, choiceKind: 'replace' })),
      ];
    }
    return others.slice(0, 3).map(item => ({ ...item, choiceKind: 'replace' }));
  }

  function scoreFracMarkup(evalObj) {
    const shown = evalObj.busted ? evalObj.base : evalObj.score;
    const boost = capBoostAmount(evalObj);
    return `<div class="bj-score-frac" aria-label="${shown} 点，上限 ${evalObj.cap}">
      <span class="bj-score-num">${shown}</span>
      <span class="bj-score-div">/</span>
      <span class="bj-score-cap${boost > 0 ? ' is-boosted' : ''}">${evalObj.cap}</span>
    </div>`;
  }

  function capBoostPillMarkup(evalObj) {
    const boost = capBoostAmount(evalObj);
    if (boost <= 0) return '';
    return `<span class="bj-cap-boost-pill">+${boost} 上限</span>`;
  }

  function blessingsRelicMarkup(player, dealer, settled) {
    const owned = blessings.filter(b => hasBlessing(b.id));
    if (!owned.length) {
      return `
        <div class="bj-blessings is-empty" aria-label="常驻巫术祝福">
          <b>🌟 常驻祝福槽（0/1）</b>
          <span class="bj-bless-hint-full">赢一小局后 3 选 1，最多装备 1 枚核心祝福（可换装或升阶）</span>
          <span class="bj-bless-hint-short">赢小局 3 选 1 · 单槽装备</span>
        </div>
      `;
    }

    const now = Date.now();
    const cardsData = owned.map(b => ({
      b,
      state: getBlessingLiveState(b, player, dealer, settled),
      justTriggered: now < ((round.blessingFlashUntil && round.blessingFlashUntil[b.id]) || 0),
    }));
    const hotCount = cardsData.filter(item => item.state.isHot).length;

    const relicCardsHtml = cardsData.map(({ b, state, justTriggered }) => {
      const cls = [
        'bj-relic-card',
        state.isHot ? 'is-hot' : 'is-standby',
        justTriggered ? 'is-just-triggered' : '',
      ].filter(Boolean).join(' ');
      const lv = blessingLv(b.id);
      const liveDesc = lv >= 2 ? (blessingLv2Desc[b.id] || b.desc) : b.desc;
      return `
        <div class="${cls}" data-blessing-id="${b.id}" title="${escapeHtml(liveDesc)}">
          <div class="bj-relic-head">
            <span class="bj-relic-ident">
              <span class="bj-relic-icon" aria-hidden="true">${b.icon}</span>
              <strong class="bj-relic-name">${escapeHtml(b.name)} · Lv.${lv}</strong>
            </span>
            <span class="bj-relic-state${state.isHot ? ' is-hot' : ''}">
              ${state.isHot ? '<i class="bj-pulse-dot" aria-hidden="true"></i>' : ''}<span class="bj-relic-badge-full">${escapeHtml(state.stateBadge)}</span><span class="bj-relic-badge-short">${escapeHtml(state.shortBadge || state.stateBadge)}</span>
            </span>
          </div>
          <div class="bj-relic-live bj-relic-live-full">${escapeHtml(state.liveText)}</div>
          <div class="bj-relic-live bj-relic-live-short">${escapeHtml(state.shortLive || state.liveText)}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="bj-blessings has-relics" aria-label="常驻巫术祝福圣物栏">
        <div class="bj-blessings-head">
          <div class="bj-blessings-title">
            <b>🌟 常驻祝福槽（1/1 · 可替换或升阶）</b>
            <span class="bj-bless-counter${hotCount > 0 ? ' is-hot' : ''}">${hotCount > 0 ? `⚡ Lv.${match.blessing.level} 生效中` : `Lv.${match.blessing.level} 已装备`}</span>
          </div>
          <span class="bj-bless-sub">单槽核心祝福</span>
        </div>
        <div class="bj-relic-grid">${relicCardsHtml}</div>
      </div>
    `;
  }

  function formatHandSummaryText(evalObj) {
    if (evalObj.busted) {
      return `<strong class="bj-vs-bust">${evalObj.base} 点（爆牌 · 上限${evalObj.cap}）</strong>`;
    }
    if (evalObj.blessingBonus > 0 && evalObj.lawBonus > 0) {
      return `<strong>${evalObj.score} 分</strong> <small>(牌面 ${evalObj.base} + 祝福 +${evalObj.blessingBonus} + 法则 +${evalObj.lawBonus})</small>`;
    }
    if (evalObj.blessingBonus > 0) {
      return `<strong>${evalObj.score} 分</strong> <small>(牌面 ${evalObj.base} + 祝福 +${evalObj.blessingBonus})</small>`;
    }
    if (evalObj.lawBonus > 0 || evalObj.bonus > 0) {
      return `<strong>${evalObj.score} 分</strong> <small>(牌面 ${evalObj.base} + 法则 +${evalObj.bonus})</small>`;
    }
    return `<strong>${evalObj.score} / ${evalObj.cap}</strong>`;
  }

  function showdownMarkup() {
    const s = round.settlement;
    if (!s) return '';
    const isFinal = s.matchOver;
    if (isFinal) return finaleFreezeMarkup();
    const cls = `bj-showdown is-${s.outcome}`;

    const badgeText = s.outcome === 'win' ? '🏆 本轮摊牌 · 你胜出！' : s.outcome === 'lose' ? '💥 本轮摊牌 · 阿蓝胜出' : '🤝 本轮摊牌 · 双方平局';

    const pWin = s.outcome === 'win';
    const dWin = s.outcome === 'lose';

    const blessingStripHtml = s.blessingContributions && s.blessingContributions.length
      ? `<div class="bj-showdown-blessings">
          <span class="bj-sb-label">🌟 常驻祝福贡献：</span>
          <span class="bj-sb-list">${s.blessingContributions.map(c => `<span class="bj-sb-item">${escapeHtml(c)}</span>`).join('<span class="bj-sb-dot" aria-hidden="true">·</span>')}</span>
        </div>`
      : '';

    const notesHtml = s.notes.length
      ? `<div class="bj-showdown-notes">${s.notes.map(n => `<span>${escapeHtml(n)}</span>`).join('')}</div>`
      : '';

    const buttonsHtml = (s.outcome === 'win' && round.blessingChoices.length > 0)
      ? control('open-blessing', '🌟 挑选赢局祝福 · 下一轮 →', 'bj-gold bj-cta-pulse')
      : control('next', s.outcome === 'tie' ? '重新发牌 →' : '下一轮 →', 'bj-gold bj-cta-pulse');

    return `
      <div class="${cls}" role="status" aria-live="polite">
        <div class="bj-showdown-head">
          <span class="bj-showdown-badge">${badgeText}</span>
          <span class="bj-showdown-chips">当前筹码：你 <b>${match.player}</b> : <b>${match.dealer}</b> 阿蓝</span>
        </div>
        <div class="bj-showdown-vs">
          <div class="bj-vs-side${pWin ? ' is-winner' : ''}${s.player.busted ? ' is-busted' : ''}">
            <div class="bj-vs-label">你的牌面${pWin ? ' 👑' : ''}</div>
            <div class="bj-vs-cards">${formatCardsFormula(round.player)}</div>
            <div class="bj-vs-total">= ${formatHandSummaryText(s.player)}</div>
          </div>
          <div class="bj-vs-divider" aria-hidden="true">VS</div>
          <div class="bj-vs-side${dWin ? ' is-winner' : ''}${s.dealer.busted ? ' is-busted' : ''}">
            <div class="bj-vs-label">阿蓝牌面${dWin ? ' 👑' : ''}</div>
            <div class="bj-vs-cards">${formatCardsFormula(round.dealer)}</div>
            <div class="bj-vs-total">= ${formatHandSummaryText(s.dealer)}</div>
          </div>
        </div>
        <div class="bj-showdown-verdict">
          <strong>→ ${escapeHtml(s.verdictText)}</strong>
          <span>（${escapeHtml(s.reason)}）</span>
        </div>
        ${blessingStripHtml}
        ${notesHtml}
        <div class="bj-showdown-actions">${buttonsHtml}</div>
      </div>
    `;
  }

  function render() {
    const playing = round.phase === 'player';
    const settling = round.phase === 'dealer';
    const settled = round.phase === 'settled';
    const finale = isFinale();
    const player = evaluateHand('player');
    const dealer = evaluateHand('dealer');
    const playerCards = cardsMarkup(round.player, 'player', player);
    const dealerCards = cardsMarkup(round.dealer, 'dealer', dealer);
    const next = round.deck.slice(0, round.peek);
    const stake = currentStake();
    const stakeHot = stake > BASE_STAKE || round.skillBonusDamage > 0;
    const quizLeft = Math.max(0, round.maxAttempts - round.attempts);

    syncSoundButton();

    const lawActiveOnBoard = player.lawTriggered || dealer.lawTriggered || round.rule.id === 'allin' || round.rule.id === 'cap24' || round.rule.id === 'dealer_stop16';
    const lawStatusText = player.lawTriggered
      ? `⚡ 已触发 · 你：${player.lawBadgeText}`
      : dealer.lawTriggered
        ? `⚡ 已触发 · 阿蓝：${dealer.lawBadgeText}`
        : `● 生效中 · ${round.rule.shortTag}`;
    const mobileLawShort = player.lawTriggered
      ? player.lawBadgeText
      : dealer.lawTriggered
        ? `阿蓝:${dealer.lawBadgeText}`
        : round.rule.shortTag;
    const lawFlashing = Date.now() < (round.lawFlashUntil || 0);

    const dealerBuffs = buildDealerBuffPills(dealer, stake);
    const playerBuffs = buildPlayerBuffPills(player, stake);

    const dealerPill = dealer.busted
      ? `<small class="bj-score-pill bj-pill-bust">已爆牌</small>`
      : dealer.bonus > 0
        ? `<small class="bj-score-pill bj-pill-bonus">牌面 ${dealer.base} + 法则 +${dealer.bonus} = ${dealer.score}</small>`
        : dealer.natural21
          ? `<small class="bj-score-pill bj-pill-bonus">👑 天然 21 · 暴击 +1 筹</small>`
          : dealer.aces
            ? `<small class="bj-score-pill">${dealer.soft ? '软点 · A=11' : '硬点 · A=1'}</small>`
            : '';

    let playerScoreMetaHtml = '';
    if (player.busted) {
      playerScoreMetaHtml = `<small class="bj-pill-bust">已爆牌${player.blessingCapBonus > 0 ? ` · 含祝福上限+${player.blessingCapBonus}` : ''}</small>`;
    } else if (player.bonus > 0) {
      const formulaText = player.blessingBonus > 0 && player.lawBonus > 0
        ? `牌面 ${player.base} + 祝福 +${player.blessingBonus} + 法则 +${player.lawBonus} = ${player.score}`
        : player.blessingBonus > 0
          ? `牌面 ${player.base} + 祝福 +${player.blessingBonus} = ${player.score}`
          : `牌面 ${player.base} + 法则 +${player.lawBonus} = ${player.score}`;
      const subParts = [...player.blessingBonusParts, ...player.lawBonusParts];
      const critNote = player.natural21
        ? '<small class="bj-pill-bonus">👑 天然 21 · 暴击 +1 筹</small>'
        : (hasBlessing('blackjack_crit') && player.base === 21
          ? '<small class="bj-pill-bonus">👑 21点宗师 · 暴击 +1 筹</small>'
          : '');
      playerScoreMetaHtml = `
        <div class="bj-formula-pill${player.blessingBonus > 0 ? ' is-blessing' : ' is-law'}">${escapeHtml(formulaText)}</div>
        ${subParts.length ? `<div class="bj-formula-sub">${escapeHtml(subParts.join(' · '))}</div>` : ''}
        ${critNote}
      `;
    } else if (player.natural21) {
      playerScoreMetaHtml = `<small class="bj-pill-bonus">👑 天然 21 · 暴击 +1 筹</small>`;
    } else if (hasBlessing('blackjack_crit') && player.base === 21) {
      playerScoreMetaHtml = `<small class="bj-pill-bonus">👑 21点宗师 · 暴击 +1 筹</small>`;
    } else if (player.aces) {
      playerScoreMetaHtml = `<small>${player.soft ? '软点 · A 计 11' : '硬点 · A 计 1'}</small>`;
    }

    const dealerDeltaHtml = round.dealerDelta
      ? `<div class="bj-delta-badge${round.dealerDelta.busted ? ' is-bust' : ''}">
          阿蓝：${round.dealerDelta.from} → ${round.dealerDelta.to} 点${round.dealerDelta.busted ? ' 爆牌！' : '！'}
        </div>`
      : '';

    const dealerWinHalo = settled && round.outcome === 'lose' ? ` is-round-winner${finale ? ' is-finale-halo' : ''}` : '';
    const playerWinHalo = settled && round.outcome === 'win' ? ` is-round-winner${finale ? ' is-finale-halo' : ''}` : '';
    const dealerScoreFinale = finale
      ? `${dealer.busted ? ' is-finale-bust' : ''}${!match.won ? ' is-finale-halo' : ''}`
      : '';
    const playerScoreFinale = finale
      ? `${player.busted || !match.won ? ' is-finale-hurt' : ''}${!match.won ? ' is-finale-shake' : ' is-finale-pulse'}`
      : '';
    const dealerActingCls = settling ? ' is-acting' : '';
    const dealerFrozenCls = round.frozen ? ' is-frozen' : '';

    const stakeBreakdownParts = [];
    if (round.manualRaise > 0) stakeBreakdownParts.push(`加注 +${round.manualRaise}`);
    if (round.rule.id === 'allin') stakeBreakdownParts.push('双倍 ×2');
    const stakeBreakdown = stakeBreakdownParts.length ? `（${stakeBreakdownParts.join(' · ')}）` : '';

    const potExtras = [];
    if (round.skillBonusDamage > 0) {
      potExtras.push(`<span class="bj-pot-tag is-fire">🔥 胜出追加 +${round.skillBonusDamage} 筹</span>`);
    }
    if (player.natural21) {
      potExtras.push(`<span class="bj-pot-tag is-crit">👑 天然21暴击 +1 筹</span>`);
    } else if (dealer.natural21) {
      potExtras.push(`<span class="bj-pot-tag is-warn">👑 阿蓝天然21 +1 筹</span>`);
    }
    if (!potExtras.length) {
      potExtras.push(playing
        ? `<span class="bj-pot-hint">${round.manualRaise < MAX_RAISE_STEPS ? `第 ${match.roundNo} 轮 · 可加注至 ${calcStake(MAX_RAISE_STEPS)} 筹` : `第 ${match.roundNo} 轮 · 已拉满加注`}</span>`
        : `<span class="bj-pot-hint">第 ${match.roundNo} 轮 · ${settled ? '本轮已结算' : '阿蓝补牌结算中'}</span>`);
    }

    const raisesLeft = Math.max(0, MAX_RAISE_STEPS - round.manualRaise);
    const raiseLabel = raisesLeft <= 0
      ? '🔥 加注已满'
      : `🔥 加注 +1 (剩${raisesLeft})`;

    const railCapBoosted = player.blessingCapBonus > 0 || player.eggCapBonus > 0;
    const railPeekInline = next.length
      ? `<span class="bj-rail-sep" aria-hidden="true">·</span><span class="bj-rail-item is-peek">🔍 ${next.map(card => `<b class="${isRed(card) ? 'bj-red' : ''}">${card.suit}${card.rank}</b>`).join('')}</span>`
      : '';

    const centerRailOrShowdown = settled
      ? showdownMarkup()
      : `
        <div class="bj-mid">
          <div class="bj-mid-desktop">
            <div class="bj-meter${(capBoostAmount(player) > 0 || capBoostAmount(dealer) > 0) ? ' is-blessing-cap' : ''}${round.skillHighlight.stat === 'cap' ? ' bj-stat-flash' : ''}">
              <span>爆牌上限 你 / 阿蓝</span>
              <strong>${player.cap}<small> / ${dealer.cap}</small></strong>
            </div>
            <div class="bj-meter">
              <span>牌堆剩余</span>
              <strong>${round.deck.length}<small> 张</small></strong>
            </div>
            <div class="bj-meter${stakeHot ? ' is-hot' : ''}${round.skillHighlight.stat === 'stake' ? ' bj-stat-flash' : ''}">
              <span>本轮赌注</span>
              <strong>${stake}<small> 筹${round.skillBonusDamage ? ` (+${round.skillBonusDamage})` : ''}</small></strong>
            </div>
            <div class="bj-meter bj-peek${round.skillHighlight.stat === 'peek' ? ' bj-stat-flash' : ''}">
              <span>无人机透视窗</span>
              <div class="bj-peek-cards">${next.length ? next.map(card => `<b class="${isRed(card) ? 'bj-red' : ''}">${card.rank}${card.suit}</b>`).join('') : '未侦察'}</div>
            </div>
          </div>
          <div class="bj-mid-mobile${stakeHot ? ' is-hot' : ''}${round.skillHighlight.stat === 'stake' || round.skillHighlight.stat === 'cap' || round.skillHighlight.stat === 'peek' ? ' bj-stat-flash' : ''}" aria-label="牌局核心参数">
            <span class="bj-rail-item is-stake${stakeHot ? ' is-boosted' : ''}">💰 赌注 <b>${stake}筹</b>${round.skillBonusDamage ? `<em class="bj-rail-extra">+${round.skillBonusDamage}</em>` : ''}</span>
            <span class="bj-rail-sep" aria-hidden="true">|</span>
            <span class="bj-rail-item${(capBoostAmount(player) > 0 || capBoostAmount(dealer) > 0) ? ' is-cap-boost' : ''}">上限 <b>${player.cap}</b>/<b>${dealer.cap}</b></span>
            <span class="bj-rail-sep" aria-hidden="true">|</span>
            <span class="bj-rail-item">余牌 <b>${round.deck.length}</b></span>
            ${railPeekInline}
          </div>
        </div>
      `;

    table.classList.toggle('is-finale', finale);
    table.classList.toggle('is-finale-lose', finale && !match.won);
    table.classList.toggle('is-finale-win', finale && match.won);

    table.innerHTML = `
      ${finaleConfettiMarkup()}
      <div class="bj-law-banner${lawActiveOnBoard ? ' is-active' : ''}${lawFlashing ? ' is-flashing' : ''}${round.lawExpanded ? ' is-expanded' : ''}" aria-label="本轮巫术法则">
        <div class="bj-law-desktop">
          <div class="bj-law-emblem" aria-hidden="true">${round.rule.icon}</div>
          <div class="bj-law-body">
            <div class="bj-law-top">
              <span class="bj-law-kicker">⚡ 本轮巫术法则</span>
              <span class="bj-law-live${(player.lawTriggered || dealer.lawTriggered) ? ' is-hot' : ''}">
                <i class="bj-pulse-dot" aria-hidden="true"></i>${escapeHtml(lawStatusText)}
              </span>
            </div>
            <div class="bj-law-headline">
              <strong>${escapeHtml(round.rule.name)}</strong>
              <span class="bj-law-desc">${escapeHtml(round.rule.desc)}</span>
            </div>
          </div>
        </div>
        <button type="button" class="bj-law-mobile-bar" data-bj-action="toggle-law" aria-expanded="${round.lawExpanded ? 'true' : 'false'}">
          <span class="bj-law-m-main">
            <span class="bj-law-m-tag">⚡ 法则</span>
            <strong class="bj-law-m-name">【${escapeHtml(round.rule.name)}】</strong>
            <span class="bj-law-m-short${(player.lawTriggered || dealer.lawTriggered) ? ' is-hot' : ''}">· ${escapeHtml(mobileLawShort)}</span>
          </span>
          <span class="bj-law-m-toggle">${round.lawExpanded ? '收起 ▲' : '详情 ▾'}</span>
        </button>
        ${round.lawExpanded ? `
          <div class="bj-law-mobile-detail">
            <span class="bj-law-live${(player.lawTriggered || dealer.lawTriggered) ? ' is-hot' : ''}">
              <i class="bj-pulse-dot" aria-hidden="true"></i>${escapeHtml(lawStatusText)}
            </span>
            <p>${escapeHtml(round.rule.desc)}</p>
          </div>
        ` : ''}
      </div>

      ${round.dealerSkillBanner ? `<div class="bj-dealer-skill-banner" role="status">${escapeHtml(round.dealerSkillBanner)} · 阿蓝翻盘荷官技发动！</div>` : ''}

      <div class="bj-pot-bar${stakeHot ? ' is-boosted' : ''}${round.skillHighlight.stat === 'stake' ? ' bj-stat-flash' : ''}" aria-label="本轮赌注">
        <span class="bj-pot-pill${stakeHot ? ' is-boosted' : ''}">
          💰 本轮赌注：<strong>${stake} 筹码${stake > BASE_STAKE ? '！' : ''}</strong>${stakeBreakdown ? `<small>${stakeBreakdown}</small>` : ''}
        </span>
        <div class="bj-pot-extras">${potExtras.join('')}</div>
      </div>

      <div role="region" class="bj-side bj-dealer${dealerActingCls}${dealerFrozenCls}${dealerWinHalo}" aria-label="前荷官阿蓝">
        <div class="bj-side-title">
          <div class="bj-side-ident">
            <div class="bj-eyebrow">前荷官 · 全员明牌${settling ? ' · 补牌中…' : ''}</div>
            <h3>阿蓝 <span class="bj-mobile-role">${settling ? '补牌中…' : '明牌荷官'}</span></h3>
          </div>
          ${chips('dealer', match.dealer)}
        </div>
        ${dealerBuffs.length ? `<div class="bj-buff-strip bj-buff-dealer" aria-label="阿蓝当前生效效果">${dealerBuffs.join('')}</div>` : ''}
          <div class="bj-dealer-hand">
          <ul class="bj-cards${cardsDensityClass(round.dealer)}" aria-label="阿蓝的手牌">${dealerCards}</ul>
          <div class="bj-score-cluster">
            <div class="bj-dealer-score${dealer.busted ? ' bj-busted' : ''}${!dealer.busted && (dealer.bonus > 0 || dealer.natural21) ? ' bj-has-bonus' : ''}${settling ? ' bj-score-live' : ''}${capBoostAmount(dealer) > 0 ? ' is-cap-boosted' : ''}${dealerScoreFinale}">
              <div class="bj-score-label">${finale ? '阿蓝终局' : (dealer.bonus > 0 && !dealer.busted ? '阿蓝总分' : '阿蓝点数')}</div>
              ${scoreFracMarkup(dealer)}
              ${finale ? `<small class="bj-finale-scoreline">阿蓝 ${escapeHtml(finaleScoreText(dealer))}</small>` : ''}
              ${dealerDeltaHtml}
              ${dealerPill}
            </div>
            ${capBoostPillMarkup(dealer)}
          </div>
        </div>
        <div class="bj-dealer-speech${settling && round.dealerActionNote ? ' is-live' : ' is-idle-quote'}">
          ${settling && round.dealerActionNote
            ? `<p class="bj-live-step">🃏 ${escapeHtml(round.dealerActionNote)}</p>`
            : `<p class="bj-quote">“${escapeHtml(round.speech)}”</p>`}
        </div>
      </div>

      ${centerRailOrShowdown}

      <div role="region" class="bj-side bj-player${playerWinHalo}" aria-label="挑战者">
        <div class="bj-side-title">
          <div class="bj-side-ident">
            <div class="bj-eyebrow">第 ${match.roundNo} 轮 · 胜 ${match.wins} / 负 ${match.losses}${match.ties ? ` / 平 ${match.ties}` : ''}</div>
            <h3>挑战者（你）<span class="bj-mobile-role">第${match.roundNo}轮 ${match.wins}胜${match.losses}负</span></h3>
          </div>
          ${chips('player', match.player)}
        </div>
        ${playerBuffs.length ? `<div class="bj-buff-strip bj-buff-player${round.skillHighlight.stat === 'playerBuff' ? ' bj-stat-flash' : ''}" aria-label="你当前生效效果">${playerBuffs.join('')}</div>` : ''}
        <div class="bj-player-hand">
          <ul class="bj-cards${cardsDensityClass(round.player)}" aria-label="你的手牌">${playerCards}</ul>
          <div class="bj-score-cluster">
            <div class="bj-total${player.busted ? ' bj-busted' : ''}${!player.busted && (player.bonus > 0 || player.natural21 || player.blessingCapBonus > 0 || player.eggCapBonus > 0) ? ' bj-has-bonus' : ''}${!player.busted && player.blessingBonus > 0 ? ' bj-has-blessing-bonus' : ''}${round.skillHighlight.stat === 'playerScore' ? ' bj-stat-flash' : ''}${capBoostAmount(player) > 0 ? ' is-cap-boosted' : ''}${playerScoreFinale}">
              <div class="bj-score-label">${finale ? '你的终局' : (player.bonus > 0 && !player.busted ? '你的总分' : '你的点数')}</div>
              ${scoreFracMarkup(player)}
              ${finale ? `<small class="bj-finale-scoreline">你 ${escapeHtml(finaleScoreText(player))}</small>` : ''}
              ${playerScoreMetaHtml}
            </div>
            ${capBoostPillMarkup(player)}
          </div>
        </div>

        ${!settled ? `
          <div class="bj-action-row">
            ${control('hit', '🃏 要牌', '', !playing || !round.deck.length)}
            ${control('stand', '✋ 停牌摊牌', '', !playing)}
            ${control('raise-stake', raiseLabel, `bj-raise-btn${round.manualRaise > 0 ? ' is-raised' : ''}`, !playing || raisesLeft <= 0)}
            ${control('quiz', `⚡ 答题抽技能 (${quizLeft})`, 'bj-gold', !playing || !canQuiz())}
          </div>
          <p class="bj-status">${escapeHtml(round.status)}</p>
        ` : ''}

        ${finale ? '' : blessingsRelicMarkup(player, dealer, settled)}

        ${finale ? '' : `<div class="bj-inventory">
          <div class="bj-inventory-head">
            <h4>✨ 王牌技能手牌</h4>
            <span>${match.inventory.length} 张${playing && match.inventory.length ? ' · 点击发动' : ''}</span>
          </div>
          ${match.inventory.length
            ? `<div class="bj-skill-grid">${match.inventory.map((id, index) =>
                skillMarkup(skills.find(skill => skill.id === id), 'skill-' + index, !playing || !canUse(id))
              ).join('')}</div>`
            : '<p class="bj-empty">点「⚡ 答题抽技能」赢王牌，答对高难题直拿 2 张神卡！</p>'}
        </div>`}
      </div>
    `;
    syncFinaleLayer();
  }

  function dialogMarkup() {
    const close = control('close', '返回牌桌');
    switch (modal) {
      case 'rules':
        return `
          <div class="bj-eyebrow">3 秒速懂 · 全员明牌巫术局</div>
          <h3 id="bj-dialog-title">🃏 阿蓝的 21 点 · 玩法速览</h3>
          <ol class="bj-rule-list">
            <li><span class="bj-rule-num">1</span><div><strong>10 枚大筹码 · 自由加注 & 天然 21 暴击</strong><p>双方各持 <b>10 枚筹码</b>，基础每轮 <b>2 筹</b>，出牌阶段可随时点击「<b>🔥 加注 +1</b>」（最多 +2）；起手<b>天然 21 点</b>胜出自动追加 <b>+1 暴击筹码</b>！</p></div></li>
            <li><span class="bj-rule-num">2</span><div><strong>全员明牌 + 巫术法则 & 单槽核心祝福</strong><p>双方全程明牌、点数框直接显示「点数 / 上限」；每轮亮起 1 条巫术法则。赢一小局 3 选 1，常驻祝福槽最多装备 1 枚，可替换或升到 Lv.2。阿蓝会按明牌追分，落后时进入认真模式。输小局下轮送额外答题反杀！</p></div></li>
            <li><span class="bj-rule-num">3</span><div><strong>⚡ 72 题库抽王牌（含命运轮盘）</strong><p>答对<b>高难题 🔥</b>直接连拿 <b>2 张王牌卡（必出 UR/SSR）</b>！不会答也能选「我不知道 / 谁在乎」转动随机命运轮盘！</p></div></li>
          </ol>
          <p class="bj-rule-foot">双方各持 10 枚筹码 · 基础每轮 2 筹，可随时加注 · A 自动计 1/11 · 巫术加分绝不爆牌</p>
          <div class="bj-rule-actions">
            <label class="bj-rule-opt"><input type="checkbox" data-bj-hide-intro${hideIntro ? ' checked' : ''}> 下次进入不再自动弹出</label>
            ${control('close', '发牌开局 →', 'bj-gold')}
          </div>`;

      case 'restart':
        return `
          <h3 id="bj-dialog-title">重开牌局？</h3>
          <p>本场的筹码、王牌技能、巫术祝福与本局答题统计都将重置。</p>
          <div class="bj-dialog-actions">${close}${control('confirm-restart', '重新发牌', 'bj-gold')}</div>`;

      case 'quiz': {
        const q = quiz.q;
        const diffPill = window.LJQuizCore && typeof window.LJQuizCore.renderDiffPill === 'function'
          ? window.LJQuizCore.renderDiffPill(q.difficulty)
          : `<span class="ljq-diff-pill">${escapeHtml(q.difficulty || 'medium')}</span>`;
        const rewardHint = q.difficulty === 'hard'
          ? '🔥 高难大奖：答对直拿 2 张王牌（必出 UR/SSR）！'
          : q.difficulty === 'medium'
            ? '✨ 进阶奖励：答对抽 1 张高阶王牌（SSR/UR 高概率）'
            : '🎴 标准奖励：答对抽 1 张王牌技能卡';

        return `
          <div class="bj-quiz-meta">
            ${diffPill}
            <span class="bj-quiz-cat">${escapeHtml(q.category || '阿蓝档案')}</span>
            <span class="bj-quiz-reward-hint${q.difficulty === 'hard' ? ' is-hard' : ''}">${rewardHint}</span>
          </div>
          <h3 id="bj-dialog-title">${escapeHtml(q.q)}</h3>
          <div class="bj-hints">
            <label><input type="checkbox" data-bj-shield ${quiz.shield ? 'checked' : ''}${round.shields ? '' : ' disabled'}> 🛡️ 免责盾（答错阿蓝不加压 · 剩 ${round.shields} 次）</label>
            ${control('cut', quiz.removed >= 0 ? '✂️ 已删掉 1 个错项' : `✂️ 删 1 个错项（剩 ${round.cuts} 次）`, '', !round.cuts || quiz.removed >= 0)}
          </div>
          <div class="bj-options">
            ${q.options.map((choice, index) => {
              const isIdk = index === q.idkIndex;
              if (isIdk) {
                return `<button type="button" class="bj-control ljq-idk-btn" data-bj-action="answer-${index}">
                  <span>${escapeHtml(choice)}</span><span class="ljq-idk-tag">🎲 随机命运</span>
                </button>`;
              }
              return control('answer-' + index, escapeHtml(choice), '', quiz.removed === index);
            }).join('')}
          </div>
          <div class="bj-dialog-actions">${close}</div>`;
      }

      case 'reward': {
        const q = quiz.q;
        const isDouble = rewardList.length >= 2;
        const eggBanner = quiz.eggBanner;
        const eggHtml = eggBanner
          ? `<div class="bj-egg-banner" role="status">
              <div class="bj-egg-title">${escapeHtml(eggBanner.title)}</div>
              ${eggBanner.detail ? `<div class="bj-egg-detail">${escapeHtml(eggBanner.detail)}</div>` : ''}
            </div>`
          : '';
        return `
          <div class="bj-eyebrow">${eggBanner ? '🌟 名场面彩蛋触发 · 答对了！' : (isDouble ? '🔥 高难通关 · 双王牌大奖入手！' : '✨ 答对了 · 王牌技能入手！')}</div>
          <h3 id="bj-dialog-title">${isDouble ? `连获 ${rewardList.length} 张王牌卡！` : rewardList[0].name}</h3>
          ${eggHtml}
          <div class="bj-reward${isDouble ? ' bj-reward-double' : ''}">
            ${rewardList.map(s => skillMarkup(s)).join('')}
          </div>
          <p class="bj-fact-box">💡 ${escapeHtml(q.roast || `原来他${q.fact}。`)}</p>
          <div class="bj-dialog-actions">${control('close', '收下王牌 · 返回牌桌', 'bj-gold')}</div>`;
      }

      case 'wrong': {
        const q = quiz.q;
        return `
          <div class="bj-eyebrow">${quiz.shield ? '🛡️ 免责盾触发' : '💥 答错了 · 阿蓝顺势加压'}</div>
          <h3 id="bj-dialog-title">${quiz.shield ? '免责盾生效，阿蓝没占到便宜' : '答错了，阿蓝上限提升'}</h3>
          <p>正确答案是「<b>${escapeHtml(q.options[q.answer])}</b>」。${escapeHtml(q.roast || `他${q.fact}。`)}</p>
          <p class="bj-fact-box">${quiz.shield
            ? '🛡️ 你提前开了免责盾，阿蓝本轮没有获得增益！'
            : `📈 阿蓝本轮爆牌上限 +2（当前阿蓝上限已升至 ${evaluateHand('dealer').cap} 点）。`}</p>
          <div class="bj-dialog-actions">${close}</div>`;
      }

      case 'rescue':
        return `
          <div class="bj-eyebrow">⚡ 本轮唯一的抢救机会</div>
          <h3 id="bj-dialog-title">爆牌了！但你还有抢救王牌</h3>
          <p>现在立刻打出「蓝猫压秤」或「Pocket 4 倒带」，救回这一手牌！</p>
          <div class="bj-skill-grid">${match.inventory.map((id, index) => canUse(id, true)
            ? skillMarkup(skills.find(skill => skill.id === id), 'skill-' + index) : '').join('')}</div>
          <div class="bj-dialog-actions">${control('give-up', '不抢救 · 接受爆牌')}</div>`;

      case 'blessing': {
        const slotLabel = match.blessing
          ? '常驻祝福槽（1/1 · 可替换或升阶）'
          : '常驻祝福槽（0/1 · 装备 1 枚核心祝福）';
        return `
          <div class="bj-eyebrow">🌟 小局获胜 · ${slotLabel}</div>
          <h3 id="bj-dialog-title">${match.blessing ? '替换或升阶当前核心祝福' : '挑选 1 枚核心巫术祝福'}</h3>
          <p>${match.blessing
            ? (match.blessing.level < MAX_BLESSING_LEVEL
              ? '当前已装备 1 枚。可选「升级当前祝福」到 Lv.2，或点另外 2 枚全新祝福直接替换。'
              : '当前祝福已是 Lv.2。点任意全新祝福即可替换当前装备。')
            : '祝福槽最多装备 1 枚，避免无限叠加。选中后立即生效。'}</p>
          <div class="bj-blessing-grid">${round.blessingChoices.map(blessing => {
            const action = blessing.choiceKind === 'upgrade' ? `bless-upgrade-${blessing.id}` : `bless-${blessing.id}`;
            const tag = blessing.choiceKind === 'upgrade' ? '升阶 Lv.2' : (blessing.choiceKind === 'replace' ? '替换装备' : (blessing.tag || '常驻'));
            const extra = blessing.choiceKind === 'upgrade' ? ' is-upgrade' : (blessing.choiceKind === 'replace' ? ' is-replace' : '');
            return control(action,
              `<div class="bj-bchoice-top"><span aria-hidden="true">${blessing.icon}</span><em class="bj-bchoice-tag">${escapeHtml(tag)}</em></div><strong>${blessing.name}</strong><small>${blessing.desc}</small>`,
              `bj-blessing-choice${extra}`);
          }).join('')}</div>`;
      }

      case 'fallback-end':
        return `
          <div class="bj-eyebrow">终局战绩</div>
          <h3 id="bj-dialog-title">${match.won ? '你击败了前扑克裁判阿蓝！' : '阿蓝守住了牌桌'}</h3>
          <p>${match.won ? '你在 21 点丝绒桌上击败了前扑克裁判梁敬。但他不一定服气。' : '前扑克裁判阿蓝笑纳了你的最后一枚筹码，下局答题抽 SSR 技能反杀！'}</p>
          <div class="bj-dialog-actions">${close}${control('confirm-restart', '再来一局', 'bj-gold')}</div>`;

      default:
        return '';
    }
  }

  function syncDialog() {
    if (!active || !modal) {
      if (dialog.open) dialog.close();
      dialog.classList.remove('bj-dialog-gold');
      return;
    }
    dialog.classList.toggle('bj-dialog-gold', modal === 'reward' || modal === 'blessing');
    dialog.innerHTML = dialogMarkup();
    dialog.setAttribute('aria-labelledby', 'bj-dialog-title');
    if (!dialog.open) dialog.showModal();
    const title = dialog.querySelector('h3');
    if (title) {
      title.tabIndex = -1;
      title.focus();
    }
  }

  function show(next) {
    const restore = Boolean(modal && !next && modalTrigger);
    if (!modal && next) modalTrigger = document.activeElement?.dataset?.bjAction || '';
    modal = next;
    render();
    syncDialog();
    if (restore) {
      const trigger = root.querySelector(`[data-bj-action="${modalTrigger}"]:not(:disabled)`);
      (trigger || root.querySelector('[data-bj-action="hit"]:not(:disabled)'))?.focus();
    }
    if (!next) modalTrigger = '';
  }

  function closeOptionalModal() {
    if (['rules', 'restart', 'reward', 'wrong', 'fallback-end', 'blessing'].includes(modal)) {
      const fireEgg = modal === 'reward' ? pendingEggToast : null;
      if (modal === 'reward' || modal === 'wrong') {
        quiz = null;
        pendingEggToast = null;
      }
      show('');
      if (fireEgg) {
        triggerVfx('blessing', fireEgg.title, fireEgg.detail);
        announce(`${fireEgg.title} ${fireEgg.detail || ''}`.trim());
      }
    } else if (modal === 'quiz') {
      quiz = null;
      show('');
    }
  }

  root.addEventListener('change', event => {
    if (modal === 'quiz' && event.target.matches('[data-bj-shield]')) quiz.shield = event.target.checked;
    if (modal === 'rules' && event.target.matches('[data-bj-hide-intro]')) {
      hideIntro = event.target.checked;
      store('bj21-hide-intro', hideIntro ? '1' : '0');
    }
  });

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeOptionalModal();
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeOptionalModal();
  });

  root.addEventListener('click', event => {
    const button = event.target.closest('[data-bj-action]');
    if (!button || button.disabled || !active || (modal && !dialog.contains(button))) return;
    const action = button.dataset.bjAction;

    if (action.startsWith('skill-')) {
      if (round.phase === 'player' || round.phase === 'rescue') useSkill(Number(action.slice(6)));
      return;
    }
    if (modal === 'quiz' && action.startsWith('answer-')) {
      answer(Number(action.slice(7)));
      return;
    }
    if (modal === 'blessing' && action.startsWith('bless-upgrade-')) {
      const blessId = action.slice('bless-upgrade-'.length);
      if (match.blessing && match.blessing.id === blessId && match.blessing.level < MAX_BLESSING_LEVEL) {
        match.blessing.level = MAX_BLESSING_LEVEL;
        startRound({ newlyPickedBlessingId: blessId, upgradedBlessing: true });
      }
      return;
    }
    if (modal === 'blessing' && action.startsWith('bless-')) {
      const blessId = action.slice(6);
      match.blessing = { id: blessId, level: 1 };
      startRound({ newlyPickedBlessingId: blessId });
      return;
    }

    switch (action) {
      case 'sound':
        soundEnabled = !soundEnabled;
        store('bj21-sound', soundEnabled ? 'on' : 'off');
        syncSoundButton();
        tone('tick');
        break;
      case 'toggle-law':
        round.lawExpanded = !round.lawExpanded;
        tone('tick');
        render();
        break;
      case 'rules':
        introShown = true;
        show('rules');
        break;
      case 'restart':
        show('restart');
        break;
      case 'confirm-restart':
        startMatch();
        break;
      case 'close':
        closeOptionalModal();
        break;
      case 'hit':
        if (round.phase === 'player') hit();
        break;
      case 'stand':
        if (round.phase === 'player') stand();
        break;
      case 'raise-stake':
        if (round.phase === 'player') raiseStake();
        break;
      case 'quiz':
        startQuiz();
        break;
      case 'cut':
        if (modal === 'quiz' && round.cuts > 0 && quiz && quiz.removed < 0) {
          const wrongIndices = quiz.q.options
            .map((_, idx) => idx)
            .filter(idx => idx !== quiz.q.answer && idx !== quiz.q.idkIndex);
          if (wrongIndices.length) {
            round.cuts -= 1;
            quiz.removed = shuffle(wrongIndices)[0];
            tone('tick');
            syncDialog();
          }
        }
        break;
      case 'give-up':
        settle('lose', '你爆牌了');
        break;
      case 'open-blessing':
        if (round.phase === 'settled' && round.blessingChoices.length) show('blessing');
        else startRound();
        break;
      case 'next':
        if (round.phase === 'settled' && !match.over) startRound();
        break;
      case 'open-result':
      case 'finale-card':
        if (match.over) openResultCard();
        break;
      case 'finale-replay':
        startMatch();
        break;
      case 'finale-peek':
        if (match.over) {
          finalePhase = 'peek';
          render();
        }
        break;
      case 'finale-recall':
        if (match.over) {
          finalePhase = 'card';
          render();
        }
        break;
    }
  });

  window.addEventListener('arcade-tab-change', event => {
    active = event.detail === 'blackjack21';
    if (active) {
      if (!introShown && !hideIntro && !modal) {
        introShown = true;
        show('rules');
      } else {
        syncDialog();
      }
      if (round && round.phase === 'dealer') scheduleDealer(420);
      if (match && match.over) syncFinaleLayer();
    } else {
      clearTimeout(dealerTimer);
      if (dialog.open) dialog.close();
    }
  });

  startMatch();
  maybeShowIntro();
})();
