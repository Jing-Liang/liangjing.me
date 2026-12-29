(() => {
  'use strict';

  const panel = document.getElementById('panel-blackjack21');
  if (!panel) return;
  if (panel.querySelector('.bj-game')) panel.innerHTML = '';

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
      shortTag: '伤害 ×2',
      desc: '本轮胜负筹码伤害直接翻倍（×2），一把定乾坤！',
    },
    {
      id: 'flush_shield',
      icon: '🛡️',
      name: '同色免伤',
      shortTag: '全红/全黑免伤',
      desc: '手牌全红(♥♦)或全黑(♠♣)且 ≥2 张时，落败免扣 1 筹码',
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
    { id: 'cat', tier: 'UR', icon: '🐾', name: '8.7kg 蓝猫压秤', desc: '本轮你的爆牌上限 +4（爆牌时也可抢救）。' },
    { id: 'swap', tier: 'UR', icon: '🀄', name: '红中碰！换牌', desc: '用你最后一张牌交换阿蓝的最后一张牌。' },
    { id: 'precision', tier: 'SSR', icon: '🎯', name: '3GPP 精准指定', desc: '从牌堆抽出一张使你总分最高且不爆牌的牌。' },
    { id: 'raise', tier: 'SSR', icon: '🔥', name: '传奇荷官加注', desc: '本轮双方受到的筹码伤害翻倍（可叠加）。' },
    { id: 'shield', tier: 'SSR', icon: '🛡️', name: '防风衣护盾', desc: '本轮获得 1 层护盾，若落败免扣 1 颗筹码。' },
    { id: 'drone', tier: 'SR', icon: '👁️', name: '无人机高空侦察', desc: '透视牌堆顶部接下来的 2 张牌。' },
    { id: 'rewind', tier: 'SR', icon: '⏪', name: 'Pocket 4 倒带', desc: '把你刚抽到的最后一张牌退回牌堆顶（可抢救）。' },
    { id: 'freeze', tier: 'SR', icon: '🚫', name: '微信已读不回', desc: '本轮封锁阿蓝，禁止他继续要牌。' },
  ];

  const blessings = [
    { id: 'seven_lib', icon: '🌟', name: '7 的解放', desc: '刚好凑满上限或手中有 7 时，结算额外 +8 分（不爆牌）。' },
    { id: 'crimson_form', icon: '♦️', name: '绯色之形', desc: '每抽到 1 张红牌（♥/♦），上限 +1 且额外 +2 分。' },
    { id: 'black_humor', icon: '♠️', name: '黑色幽默', desc: '每抽到 1 张黑牌（♠/♣），上限 +1 且额外 +2 分。' },
    { id: 'cat_cap', icon: '🐾', name: '蓝猫压秤·永久', desc: '你的基础爆牌上限永久 +3。' },
    { id: 'rose_reef', icon: '🪨', name: '玫瑰暗礁', desc: '每轮往阿蓝牌堆顶藏 1 张 10 点牌（提高他爆牌概率）。' },
    { id: 'ace', icon: '🛡️', name: '王牌护甲', desc: '手中有 A 时，落败自动抵挡 1 颗筹码伤害。' },
  ];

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
        <div>
          <p class="bj-kicker">ALAN'S BLACKJACK · 全员明牌巫术局</p>
          <h2>🃏 阿蓝的 21 点牌局</h2>
        </div>
        <div class="bj-tools">
          <button class="bj-control" data-bj-action="sound" type="button"></button>
          <button class="bj-control" data-bj-action="rules" type="button">📖 规则</button>
          <button class="bj-control" data-bj-action="restart" type="button">🔄 重开</button>
        </div>
      </div>
      <div class="bj-frame">
        <div class="bj-stage-wrap">
          <div class="bj-table"></div>
          <div class="bj-vfx-layer" aria-hidden="true"></div>
        </div>
      </div>
      <dialog class="bj-dialog ljq-dark"></dialog>
      <p class="bj-sr" aria-live="polite"></p>
    </div>`;

  const root = panel.querySelector('.bj-game');
  const table = root.querySelector('.bj-table');
  const vfxLayer = root.querySelector('.bj-vfx-layer');
  const dialog = root.querySelector('.bj-dialog');
  const soundButton = root.querySelector('[data-bj-action="sound"]');
  const live = root.querySelector('.bj-sr');

  let match;
  let round;
  let quizSession;
  let modal = '';
  let quiz = null;
  let rewardList = [];
  let dealerTimer = null;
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

  function tone(cue, step = 0) {
    if (!soundEnabled) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const map = {
      deal: [240 + step * 35, 350 + step * 45],
      skill: [392, 523, 659, 784],
      law: [440, 554, 659, 880],
      gold: [392, 523, 659, 784, 1046],
      shield: [523, 392, 659],
      win: [330, 440, 523, 659],
      lose: [311, 247, 185],
      tick: [360],
    };
    const notes = map[cue] || map.tick;
    try {
      audioContext ||= new Audio();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      notes.forEach((frequency, index) => {
        const start = audioContext.currentTime + index * 0.068;
        const oscillator = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        oscillator.type = cue === 'deal' ? 'triangle' : (cue === 'lose' ? 'sawtooth' : 'sine');
        oscillator.frequency.value = frequency;
        envelope.gain.setValueAtTime(0.001, start);
        envelope.gain.exponentialRampToValueAtTime(cue === 'lose' ? 0.065 : 0.085, start + 0.018);
        envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.17);
        oscillator.connect(envelope).connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.18);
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

    let cap = ruleId === 'cap24' ? 24 : 21;
    if (ruleId === 'crimson') cap += redCount * 2;

    if (isPlayer) {
      if (match.blessings.has('cat_cap')) cap += 3;
      if (match.blessings.has('crimson_form')) cap += redCount;
      if (match.blessings.has('black_humor')) cap += blackCount;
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

    let bonus = 0;
    const cardTags = new Map();
    let lawTriggered = false;
    let lawBadgeText = '';

    const allSameColor = cards.length >= 2 && (redCount === cards.length || blackCount === cards.length);
    const flushShield = ruleId === 'flush_shield' && allSameColor;

    if (!busted) {
      if (ruleId === 'seven' && sevenCount > 0) {
        bonus += sevenCount * 5;
        lawTriggered = true;
        lawBadgeText = `7 点暴击 +${sevenCount * 5}分`;
        cards.forEach((c, idx) => {
          if (c.rank === '7') cardTags.set(idx, { text: '🍀+5', kind: 'law' });
        });
      }
      if (isPlayer) {
        if (match.blessings.has('seven_lib') && (base === cap || sevenCount > 0)) bonus += 8;
        if (match.blessings.has('crimson_form') && redCount > 0) bonus += redCount * 2;
        if (match.blessings.has('black_humor') && blackCount > 0) bonus += blackCount * 2;
      }
    }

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
      lawBadgeText = redCount === cards.length ? '全红免伤就绪' : '全黑免伤就绪';
      cards.forEach((_, idx) => {
        cardTags.set(idx, { text: '🛡️免伤', kind: 'law' });
      });
    } else if (ruleId === 'dealer_stop16' && !isPlayer && base >= 16 && !busted) {
      lawTriggered = true;
      lawBadgeText = '阿蓝 ≥16 必停';
    } else if (ruleId === 'allin') {
      lawTriggered = true;
      lawBadgeText = '筹码伤害 ×2';
    }

    return {
      base, soft, aces, cap, bonus,
      score: base + bonus,
      busted,
      redCount, blackCount, sevenCount,
      flushShield,
      minAceIdx,
      lawTriggered,
      lawBadgeText,
      cardTags,
    };
  }

  function currentRaise() {
    return (round.rule.id === 'allin' ? 2 : 1) * (round.raised ? 2 : 1);
  }

  /* ----- Persistent VFX Overlay (never disrupted by table re-renders) ----- */
  function triggerVfx(kind, title, detail = '') {
    if (!vfxLayer) return;
    while (vfxLayer.children.length >= 2) {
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
    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 280);
    }, 1750);
  }

  function triggerLawVfx(detail) {
    tone('law');
    triggerVfx('law', `⚡ 巫术法则触发：【${round.rule.name}】！`, detail);
  }

  function draw(hand, index = 0) {
    const [card] = round.deck.splice(index, 1);
    if (!card) return null;
    if (index < round.peek) round.peek--;
    hand.push(card);
    return card;
  }

  function drawDealer() {
    if (round.dealerReef) {
      const card = round.dealerReef;
      round.dealerReef = null;
      round.dealer.push(card);
      round.reefTriggered = card;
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
    ensureQuizSession(true);
    match = {
      player: 3,
      dealer: 3,
      roundNo: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      blessings: new Set(),
      ruleQueue: shuffle(witchRules),
      inventory: [],
      rescued: false,
      over: false,
      won: false,
    };
    startRound();
  }

  function startRound() {
    clearTimeout(dealerTimer);
    quiz = null;
    rewardList = [];
    match.roundNo += 1;
    const boss = shuffle(['pressure', 'ice', null])[0];
    const rule = nextRule();
    round = {
      phase: 'player',
      rule,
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
      raised: false,
      playerShields: 0,
      dealerShields: 0,
      rewindCard: null,
      rescueUsed: false,
      dealerAdvantage: 0,
      shields: 2,
      cuts: 1,
      attempts: 0,
      dealerReef: null,
      reefTriggered: null,
      blessingChoices: [],
      speech: '全员明牌，看清我的每一张牌再决定！',
      status: '你的回合：要牌、停牌，或答题抽王牌卡',
      outcome: '',
      dealerActionNote: '',
      dealerDelta: null,
      dealerDrawCount: 0,
      freshDealerIdx: -1,
      skillHighlight: { player: new Set(), dealer: new Set(), stat: '' },
      settlement: null,
      lawFlashSeq: 0,
      lawFlashUntil: 0,
    };

    draw(round.player);
    draw(round.dealer);
    draw(round.player);
    draw(round.dealer);

    if (match.blessings.has('rose_reef')) {
      const reefIdx = round.deck.findIndex(card => card.value === 10);
      if (reefIdx >= 0) [round.dealerReef] = round.deck.splice(reefIdx, 1);
    }

    show('');
    tone('deal');

    // Highlight immediate opening Wushu Law trigger!
    const pEval = evaluateHand('player');
    const dEval = evaluateHand('dealer');
    if (rule.id === 'allin') {
      triggerLawVfx('本轮胜负筹码伤害直接 ×2！');
    } else if (rule.id === 'cap24') {
      triggerLawVfx('本轮双方爆牌上限提升至 24 点！');
    } else if (rule.id === 'dealer_stop16') {
      triggerLawVfx('本轮阿蓝达到 ≥16 点必须停牌！');
    } else if (pEval.lawTriggered || dEval.lawTriggered) {
      const msg = pEval.lawTriggered ? `你开局触发：${pEval.lawBadgeText}！` : `阿蓝开局触发：${dEval.lawBadgeText}！`;
      triggerLawVfx(msg);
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
      triggerLawVfx(`${who}手牌达成同色，落败免扣 1 筹码！`);
    }
  }

  function activateBossOnHit() {
    if (!round.boss || round.bossUsed || round.frozen) return;
    round.bossUsed = true;
    if (round.boss === 'pressure') {
      const prevDealer = evaluateHand('dealer');
      const blockedBy16 = round.rule.id === 'dealer_stop16' && prevDealer.base >= 16;
      if (!blockedBy16 && prevDealer.base <= prevDealer.cap - 5 && (round.dealerReef || round.deck.length)) {
        const card = drawDealer();
        const after = evaluateHand('dealer');
        round.freshDealerIdx = round.dealer.length - 1;
        round.dealerDelta = {
          from: prevDealer.score,
          to: after.busted ? after.base : after.score,
          card,
          busted: after.busted,
        };
        if (after.busted) {
          round.speech = round.reefTriggered
            ? `遭了！撞上玫瑰暗礁摸了 ${card.suit}${card.rank}，直接爆牌（${after.base} 点）！`
            : `荷官加压玩脱了，摸到 ${card.suit}${card.rank} 爆牌！你停牌就能稳赢！`;
        } else if (round.reefTriggered) {
          round.speech = `啧，撞上玫瑰暗礁摸了张 ${card.suit}${card.rank}（${prevDealer.score} → ${after.score}）…`;
        } else {
          round.speech = `全员明牌还敢硬刚？我也补一张 ${card.suit}${card.rank}（${prevDealer.score} → ${after.score}）！`;
        }
        round.reefTriggered = null;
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
    if (!afterPlayer.busted) activateBossOnHit();
    checkBust(`你抽到 ${drawn.suit}${drawn.rank}，当前 ${afterPlayer.busted ? `${afterPlayer.base} 点（爆牌！）` : `${afterPlayer.score} 分`}`);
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
        return !round.raised;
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
        round.raised = true;
        round.skillHighlight.stat = 'stake';
        vfxDetail = `本轮胜负筹码伤害升至 ×${currentRaise()}！`;
        break;
      }
      case 'shield': {
        round.playerShields += 1;
        round.skillHighlight.stat = 'playerBuff';
        vfxDetail = `获得 1 层本轮护盾，落败时免扣 1 颗筹码！`;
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
    scheduleDealer(440);
  }

  function scheduleDealer(delay = 440) {
    clearTimeout(dealerTimer);
    if (!active || round.phase !== 'dealer') return;
    dealerTimer = window.setTimeout(dealerStep, delay);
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

    const blockedByFreeze = round.frozen;
    const blockedByLaw16 = round.rule.id === 'dealer_stop16' && dealer.base >= 16;
    const canDraw = !blockedByFreeze && !blockedByLaw16 && Boolean(round.dealerReef || round.deck.length);
    const shouldDraw = dealer.base < dealer.cap && (
      dealer.score < player.score ||
      (dealer.score === player.score && dealer.base < 17)
    );

    if (canDraw && shouldDraw) {
      const prevScore = dealer.score;
      const card = drawDealer();
      const after = evaluateHand('dealer');
      round.dealerDrawCount += 1;
      round.freshDealerIdx = round.dealer.length - 1;
      round.dealerDelta = {
        from: prevScore,
        to: after.busted ? after.base : after.score,
        card,
        busted: after.busted,
      };
      const reefPrefix = round.reefTriggered ? '🪨 玫瑰暗礁触发！' : '';
      round.dealerActionNote = after.busted
        ? `${reefPrefix}阿蓝补牌 ${card.suit}${card.rank}：${prevScore} → ${after.base} 点（爆牌！）`
        : `${reefPrefix}阿蓝补牌 ${card.suit}${card.rank}：${prevScore} → ${after.score} 点！`;
      round.speech = after.busted
        ? `哎呀！${card.suit}${card.rank} 直接抽爆了（${after.base} 点）！`
        : `再来一张 ${card.suit}${card.rank}——现在 ${after.score} 点！`;
      round.reefTriggered = null;
      announce(round.dealerActionNote);
      tone('deal', round.dealerDrawCount);
      checkLawTriggerOnDraw('dealer', dealer, after, card);
      render();

      if (after.busted) {
        // Let the user clearly see the busting card & delta badge before settling!
        dealerTimer = window.setTimeout(() => settle('win', '阿蓝爆牌'), 620);
      } else {
        scheduleDealer(460);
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

  function settle(outcome, reason) {
    clearTimeout(dealerTimer);
    round.phase = 'settled';
    round.outcome = outcome;
    round.speech = reactions[outcome];

    const player = evaluateHand('player');
    const dealer = evaluateHand('dealer');
    const stake = currentRaise();
    const notes = [];
    let damage = 0;
    let verdictText = '';

    if (outcome === 'win') {
      match.wins += 1;
      let blocks = 0;
      if (round.dealerShields > 0) {
        blocks += round.dealerShields;
        notes.push(`🛡️ 阿蓝蓝猫护盾抵消 ${round.dealerShields} 颗伤害`);
      }
      if (dealer.flushShield) {
        blocks += 1;
        notes.push('🛡️ 阿蓝触发【同色免伤】抵消 1 颗伤害');
      }
      damage = Math.max(0, Math.min(match.dealer, stake - blocks));
      match.dealer -= damage;
      if (damage > 0) {
        verdictText = `你本轮胜出，阿蓝 -${damage} 筹码！`;
      } else {
        verdictText = '你本轮胜出，但伤害被阿蓝护盾完全抵消！';
        tone('shield');
      }
    } else if (outcome === 'lose') {
      match.losses += 1;
      let blocks = 0;
      if (round.playerShields > 0) {
        blocks += round.playerShields;
        notes.push(`🛡️ 你的防风衣护盾抵消 ${round.playerShields} 颗伤害`);
      }
      if (player.flushShield) {
        blocks += 1;
        notes.push('🛡️ 你触发【同色免伤】抵消 1 颗伤害');
      }
      if (match.blessings.has('ace') && (round.player.some(c => c.rank === 'A') || player.minAceIdx >= 0)) {
        blocks += 1;
        notes.push('🛡️ 【王牌护甲】抵消 1 颗伤害');
      }
      damage = Math.max(0, Math.min(match.player, stake - blocks));
      match.player -= damage;
      if (damage > 0) {
        verdictText = `阿蓝本轮胜出，你 -${damage} 筹码！`;
      } else {
        verdictText = '阿蓝本轮点数更高，但你的护盾完美免伤！';
        tone('shield');
      }
    } else {
      match.ties += 1;
      verdictText = '平局退回，双方筹码不变！';
    }

    if (stake > 1 && outcome !== 'tie') {
      notes.unshift(`⚔️ 本轮筹码倍率 ×${stake} 生效`);
    }

    const matchOver = match.dealer <= 0 || match.player <= 0;
    if (matchOver) {
      match.over = true;
      match.won = match.dealer <= 0;
    } else if (outcome === 'win') {
      round.blessingChoices = shuffle(blessings.filter(b => !match.blessings.has(b.id))).slice(0, 3);
    }

    round.settlement = {
      outcome,
      reason,
      verdictText,
      notes,
      damage,
      stake,
      player,
      dealer,
      matchOver,
      won: match.won,
    };

    announce(`${reason} · ${verdictText}`);
    tone(outcome === 'tie' ? 'tick' : outcome);

    // CRITICAL: NEVER auto-open any blocking modal on round end OR match end!
    // Keep the full tabletop and BOTH hands 100% visible with the Showdown Banner / Final Showdown Bar!
    show('');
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
        gameName: '🃏 阿蓝的 21 点牌局',
        session,
        recordBucket: 'blackjack21',
        recordBucketLabel: '🃏 阿蓝的 21 点牌局',
        recordTag: won ? '击败荷官' : '遗憾惜败',
        score: match.wins * 100 + match.player * 35 + (won ? 120 : 0),
        outcomeLine,
        extraMetrics: [
          { label: '牌局战绩', value: `${match.wins} 胜 ${match.losses} 负` },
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
    return !round.iced && round.attempts < 3 && Boolean(quizSession);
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
          triggerVfx('penalty', '🐾 蓝猫掀桌 · 阿蓝获 1 层护盾！', '本轮阿蓝若落败，将自动抵挡 1 颗筹码伤害！');
          announce('命运轮盘：蓝猫掀桌，阿蓝本轮获得 1 层筹码护盾！');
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
              desc: '8.7kg 蓝猫站在阿蓝那边，阿蓝本轮获得 1 层筹码护盾！',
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
      tone('gold');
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

  function chips(count) {
    return `<span class="bj-chips" role="img" aria-label="${count} / 3 颗筹码">${[0, 1, 2].map(index =>
      `<span class="bj-chip${index >= count ? ' bj-chip-spent' : ''}" aria-hidden="true"></span>`
    ).join('')}</span>`;
  }

  function cardMarkup(card, animate, index, opts = {}) {
    const color = isRed(card) ? ' bj-red' : '';
    const rotation = index % 2 === 0 ? -3.5 : 3.5;
    const classes = ['bj-card'];
    if (animate) classes.push('bj-card-deal');
    if (opts.lawTag) classes.push('bj-card-law-hit');
    if (opts.skillHit) classes.push('bj-card-skill-hit');
    if (opts.freshDealer) classes.push('bj-card-fresh');
    const tagHtml = opts.lawTag
      ? `<span class="bj-card-tag bj-tag-law">${escapeHtml(opts.lawTag)}</span>`
      : opts.skillHit
        ? `<span class="bj-card-tag bj-tag-skill">✨技能</span>`
        : '';

    return `<li class="${classes.join(' ')}"
      style="--bj-index:${Math.min(index, 6)};--bj-turn:${rotation}deg" aria-label="${card.rank + card.suit}">
      ${tagHtml}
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
      return cardMarkup(card, animate, index, {
        lawTag: tag ? tag.text : '',
        skillHit: skillSet.has(index),
        freshDealer: isDealer && index === round.freshDealerIdx && (round.phase === 'dealer' || (round.phase === 'settled' && round.dealerDrawCount > 0)),
      });
    }).join('');
  }

  function cardsDensityClass(cards) {
    if (cards.length >= 7) return ' bj-cards-packed';
    if (cards.length >= 5) return ' bj-cards-dense';
    return '';
  }

  function skillMarkup(skill, action, disabled = false) {
    const content = `<span class="bj-skill-tier">${skill.tier}</span><span class="bj-skill-icon" aria-hidden="true">${skill.icon}</span>
      <strong>${skill.name}</strong><small>${skill.desc}</small>`;
    const className = `bj-skill bj-tier-${skill.tier.toLowerCase()}`;
    return action
      ? `<button class="${className}" type="button" data-bj-action="${action}"${disabled ? ' disabled' : ''}>${content}</button>`
      : `<div class="${className}">${content}</div>`;
  }

  function buildPlayerBuffPills(player, stake) {
    const pills = [];
    const hasAceArmor = match.blessings.has('ace') && (round.player.some(c => c.rank === 'A') || player.minAceIdx >= 0);
    const totalPlayerShields = round.playerShields
      + (player.flushShield ? 1 : 0)
      + (hasAceArmor ? 1 : 0);

    if (totalPlayerShields > 0) {
      const parts = [];
      if (round.playerShields > 0) parts.push('防风衣');
      if (player.flushShield) parts.push('同色免伤');
      if (hasAceArmor) parts.push('王牌护甲');
      pills.push(`<span class="bj-buff-pill bj-buff-shield">🛡️ 本轮护盾免伤 ×${totalPlayerShields}（${parts.join('+')}）</span>`);
    }
    if (stake > 1) {
      pills.push(`<span class="bj-buff-pill bj-buff-fire">⚔️ 伤害 ×${stake}</span>`);
    }
    if (round.cat) {
      pills.push(`<span class="bj-buff-pill bj-buff-gold">🐾 蓝猫压秤 · 上限 +4</span>`);
    }
    if (round.peek > 0) {
      const nextCards = round.deck.slice(0, round.peek).map(c => `${c.suit}${c.rank}`).join(' · ');
      pills.push(`<span class="bj-buff-pill bj-buff-cyan">👁️ 下一张牌：${nextCards}</span>`);
    }
    if (round.phase === 'dealer') {
      pills.push(`<span class="bj-buff-pill bj-buff-lock">🔒 停牌锁定</span>`);
    }
    if (round.iced) {
      pills.push(`<span class="bj-buff-pill bj-buff-warn">🧊 微信冻结中 · 摸1张或停牌解冻</span>`);
    }
    if (player.bonus > 0 && !player.busted) {
      pills.push(`<span class="bj-buff-pill bj-buff-violet">⚡ 巫术加分 +${player.bonus}</span>`);
    }
    return pills;
  }

  function buildDealerBuffPills(dealer, stake) {
    const pills = [];
    if (round.frozen) {
      pills.push(`<span class="bj-buff-pill bj-buff-cyan">🚫 阿蓝被封锁（本轮禁要牌）</span>`);
    }
    const totalDealerShields = round.dealerShields + (dealer.flushShield ? 1 : 0);
    if (totalDealerShields > 0) {
      const src = round.dealerShields > 0 && dealer.flushShield ? '蓝猫+同色' : (round.dealerShields > 0 ? '蓝猫掀桌' : '同色免伤');
      pills.push(`<span class="bj-buff-pill bj-buff-shield">🛡️ 阿蓝护盾 ×${totalDealerShields}（${src}）</span>`);
    }
    if (round.rule.id === 'dealer_stop16') {
      pills.push(`<span class="bj-buff-pill ${dealer.base >= 16 ? 'bj-buff-gold' : 'bj-buff-violet'}">🛑 16 点必停${dealer.base >= 16 ? '（已触发）' : '生效中'}</span>`);
    }
    if (round.dealerReef) {
      pills.push(`<span class="bj-buff-pill bj-buff-amber">🪨 玫瑰暗礁：下张必摸 10 点</span>`);
    }
    if (round.dealerAdvantage > 0) {
      pills.push(`<span class="bj-buff-pill bj-buff-warn">📈 答错增益：阿蓝上限 +${round.dealerAdvantage}</span>`);
    }
    if (!round.frozen && round.boss && !round.bossUsed && round.phase === 'player') {
      pills.push(`<span class="bj-buff-pill bj-buff-amber">⚠️ 荷官蓄力：${bossMoves[round.boss].name}</span>`);
    }
    if (stake > 1 && round.phase !== 'settled') {
      pills.push(`<span class="bj-buff-pill bj-buff-fire">⚔️ 本轮筹码 ×${stake}</span>`);
    }
    return pills;
  }

  function formatHandSummaryText(evalObj) {
    if (evalObj.busted) {
      return `<strong class="bj-vs-bust">${evalObj.base} 点（爆牌 · 上限${evalObj.cap}）</strong>`;
    }
    if (evalObj.bonus > 0) {
      return `<strong>${evalObj.score} 分</strong> <small>(${evalObj.base}底 + ${evalObj.bonus}巫术)</small>`;
    }
    return `<strong>${evalObj.score} 点</strong>`;
  }

  function showdownMarkup() {
    const s = round.settlement;
    if (!s) return '';
    const isFinal = s.matchOver;
    const cls = isFinal
      ? `bj-showdown is-final ${s.won ? 'is-win' : 'is-lose'}`
      : `bj-showdown is-${s.outcome}`;

    const badgeText = isFinal
      ? (s.won ? '🏆 终局定格 · 你击败了前扑克裁判阿蓝！' : '💀 终局定格 · 阿蓝守住了丝绒牌桌')
      : (s.outcome === 'win' ? '🏆 本轮摊牌 · 你胜出！' : s.outcome === 'lose' ? '💥 本轮摊牌 · 阿蓝胜出' : '🤝 本轮摊牌 · 双方平局');

    const pWin = s.outcome === 'win';
    const dWin = s.outcome === 'lose';

    const notesHtml = s.notes.length
      ? `<div class="bj-showdown-notes">${s.notes.map(n => `<span>${escapeHtml(n)}</span>`).join('')}</div>`
      : '';

    let buttonsHtml = '';
    if (isFinal) {
      buttonsHtml = `
        ${control('open-result', '📄 揭晓我的撕纸战绩卡 →', 'bj-gold bj-cta-pulse')}
        ${control('confirm-restart', '🔄 直接再来一局', 'bj-ghost')}
      `;
    } else if (s.outcome === 'win' && round.blessingChoices.length > 0) {
      buttonsHtml = control('open-blessing', '🌟 挑选赢局祝福 · 下一轮 →', 'bj-gold bj-cta-pulse');
    } else {
      buttonsHtml = control('next', s.outcome === 'tie' ? '重新发牌 →' : '下一轮 →', 'bj-gold bj-cta-pulse');
    }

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
        ${notesHtml}
        <div class="bj-showdown-actions">${buttonsHtml}</div>
      </div>
    `;
  }

  function render() {
    const playing = round.phase === 'player';
    const settling = round.phase === 'dealer';
    const settled = round.phase === 'settled';
    const player = evaluateHand('player');
    const dealer = evaluateHand('dealer');
    const playerCards = cardsMarkup(round.player, 'player', player);
    const dealerCards = cardsMarkup(round.dealer, 'dealer', dealer);
    const next = round.deck.slice(0, round.peek);
    const stake = currentRaise();

    soundButton.textContent = soundEnabled ? '🔊 音效开' : '🔇 音效关';
    soundButton.setAttribute('aria-pressed', String(soundEnabled));

    const lawActiveOnBoard = player.lawTriggered || dealer.lawTriggered || round.rule.id === 'allin' || round.rule.id === 'cap24' || round.rule.id === 'dealer_stop16';
    const lawStatusText = player.lawTriggered
      ? `⚡ 已触发 · 你：${player.lawBadgeText}`
      : dealer.lawTriggered
        ? `⚡ 已触发 · 阿蓝：${dealer.lawBadgeText}`
        : `● 生效中 · ${round.rule.shortTag}`;
    const lawFlashing = Date.now() < (round.lawFlashUntil || 0);

    const dealerBuffs = buildDealerBuffPills(dealer, stake);
    const playerBuffs = buildPlayerBuffPills(player, stake);

    const dealerPill = dealer.busted
      ? `<small class="bj-score-pill bj-pill-bust">已爆牌 · 上限 ${dealer.cap}</small>`
      : dealer.bonus > 0
        ? `<small class="bj-score-pill bj-pill-bonus">${dealer.base}底 + ${dealer.bonus}巫术 = ${dealer.score}分</small>`
        : dealer.aces
          ? `<small class="bj-score-pill">${dealer.soft ? '软点 · A=11' : '硬点 · A=1'}</small>`
          : `<small class="bj-score-pill">上限 ${dealer.cap}</small>`;

    const playerPill = player.busted
      ? `<small class="bj-pill-bust">已爆牌 · 上限 ${player.cap}</small>`
      : player.bonus > 0
        ? `<small class="bj-pill-bonus">${player.base}底 + ${player.bonus}巫术 = ${player.score}分</small>`
        : player.aces
          ? `<small>${player.soft ? '软点 · A 计 11' : '硬点 · A 计 1'}</small>`
          : `<small>上限 ${player.cap}</small>`;

    const dealerDeltaHtml = round.dealerDelta
      ? `<div class="bj-delta-badge${round.dealerDelta.busted ? ' is-bust' : ''}">
          阿蓝：${round.dealerDelta.from} → ${round.dealerDelta.to} 点${round.dealerDelta.busted ? ' 爆牌！' : '！'}
        </div>`
      : '';

    const dealerWinHalo = settled && round.outcome === 'lose' ? ' is-round-winner' : '';
    const playerWinHalo = settled && round.outcome === 'win' ? ' is-round-winner' : '';
    const dealerActingCls = settling ? ' is-acting' : '';
    const dealerFrozenCls = round.frozen ? ' is-frozen' : '';

    const centerRailOrShowdown = settled
      ? showdownMarkup()
      : `
        <div class="bj-mid">
          <div class="bj-meter${round.skillHighlight.stat === 'cap' ? ' bj-stat-flash' : ''}">
            <span>你的爆牌上限</span>
            <strong>${player.cap}</strong>
          </div>
          <div class="bj-meter">
            <span>牌堆剩余</span>
            <strong>${round.deck.length}<small> 张</small></strong>
          </div>
          <div class="bj-meter${stake > 1 ? ' is-hot' : ''}${round.skillHighlight.stat === 'stake' ? ' bj-stat-flash' : ''}">
            <span>本轮筹码伤害</span>
            <strong>×${stake}</strong>
          </div>
          <div class="bj-meter bj-peek${round.skillHighlight.stat === 'peek' ? ' bj-stat-flash' : ''}">
            <span>无人机透视窗</span>
            <div class="bj-peek-cards">${next.length ? next.map(card => `<b class="${isRed(card) ? 'bj-red' : ''}">${card.rank}${card.suit}</b>`).join('') : '未侦察'}</div>
          </div>
        </div>
      `;

    table.innerHTML = `
      <div class="bj-law-banner${lawActiveOnBoard ? ' is-active' : ''}${lawFlashing ? ' is-flashing' : ''}" aria-label="本轮巫术法则">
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

      <div role="region" class="bj-side bj-dealer${dealerActingCls}${dealerFrozenCls}${dealerWinHalo}" aria-label="前荷官阿蓝">
        <div class="bj-side-title">
          <div>
            <div class="bj-eyebrow">前荷官 · 全员明牌${settling ? ' · 补牌中…' : ''}</div>
            <h3>阿蓝</h3>
          </div>
          ${chips(match.dealer)}
        </div>
        ${dealerBuffs.length ? `<div class="bj-buff-strip bj-buff-dealer" aria-label="阿蓝当前生效效果">${dealerBuffs.join('')}</div>` : ''}
        <div class="bj-dealer-hand">
          <ul class="bj-cards${cardsDensityClass(round.dealer)}" aria-label="阿蓝的手牌">${dealerCards}</ul>
          <div class="bj-dealer-score${dealer.busted ? ' bj-busted' : ''}${!dealer.busted && dealer.bonus > 0 ? ' bj-has-bonus' : ''}${settling ? ' bj-score-live' : ''}">
            <div class="bj-score-label">${dealer.bonus > 0 && !dealer.busted ? '阿蓝总分' : '阿蓝点数'}</div>
            <div class="bj-score-small">${dealer.busted ? dealer.base : dealer.score}</div>
            ${dealerDeltaHtml}
            ${dealerPill}
          </div>
        </div>
        <div class="bj-dealer-speech">
          ${settling && round.dealerActionNote
            ? `<p class="bj-live-step">🃏 ${escapeHtml(round.dealerActionNote)}</p>`
            : `<p class="bj-quote">“${escapeHtml(round.speech)}”</p>`}
        </div>
      </div>

      ${centerRailOrShowdown}

      <div role="region" class="bj-side bj-player${playerWinHalo}" aria-label="挑战者">
        <div class="bj-side-title">
          <div>
            <div class="bj-eyebrow">第 ${match.roundNo} 轮 · 胜 ${match.wins} / 负 ${match.losses}${match.ties ? ` / 平 ${match.ties}` : ''}</div>
            <h3>挑战者（你）</h3>
          </div>
          ${chips(match.player)}
        </div>
        ${playerBuffs.length ? `<div class="bj-buff-strip bj-buff-player${round.skillHighlight.stat === 'playerBuff' ? ' bj-stat-flash' : ''}" aria-label="你当前生效效果">${playerBuffs.join('')}</div>` : ''}
        <div class="bj-player-hand">
          <ul class="bj-cards${cardsDensityClass(round.player)}" aria-label="你的手牌">${playerCards}</ul>
          <div class="bj-total${player.busted ? ' bj-busted' : ''}${!player.busted && player.bonus > 0 ? ' bj-has-bonus' : ''}${round.skillHighlight.stat === 'playerScore' ? ' bj-stat-flash' : ''}">
            <div class="bj-score-label">${player.bonus > 0 && !player.busted ? '你的总分' : '你的点数'}</div>
            <strong>${player.busted ? player.base : player.score}</strong>
            ${playerPill}
          </div>
        </div>

        ${!settled ? `
          <div class="bj-action-row">
            ${control('hit', '🃏 要牌', '', !playing || !round.deck.length)}
            ${control('stand', '✋ 停牌摊牌', '', !playing)}
            ${control('quiz', `⚡ 答题抽王牌（本轮剩 ${Math.max(0, 3 - round.attempts)} 次）`, 'bj-gold', !playing || !canQuiz())}
          </div>
          <p class="bj-status">${escapeHtml(round.status)}</p>
        ` : ''}

        <div class="bj-inventory">
          <div class="bj-inventory-head">
            <h4>✨ 王牌技能手牌</h4>
            <span>${match.inventory.length} 张${playing && match.inventory.length ? ' · 点击发动' : ''}</span>
          </div>
          ${match.inventory.length
            ? `<div class="bj-skill-grid">${match.inventory.map((id, index) =>
                skillMarkup(skills.find(skill => skill.id === id), 'skill-' + index, !playing || !canUse(id))
              ).join('')}</div>`
            : '<p class="bj-empty">点击上方「⚡ 答题抽王牌」，答对高难题一次直接拿 2 张神卡！</p>'}
        </div>

        <div class="bj-blessings">
          <b>🌟 常驻巫术祝福</b>
          ${match.blessings.size
            ? blessings.filter(b => match.blessings.has(b.id)).map(b => {
                const hot = (b.id === 'ace' && (round.player.some(c => c.rank === 'A') || player.minAceIdx >= 0))
                  || (b.id === 'crimson_form' && player.redCount > 0)
                  || (b.id === 'black_humor' && player.blackCount > 0)
                  || (b.id === 'seven_lib' && (player.sevenCount > 0 || player.base === player.cap))
                  || b.id === 'cat_cap'
                  || (b.id === 'rose_reef' && Boolean(round.dealerReef));
                return `<span class="bj-badge${hot ? ' is-lit' : ''}" title="${escapeHtml(b.desc)}">${b.icon} ${escapeHtml(b.name)}</span>`;
              }).join('')
            : '<span class="bj-bless-hint">赢一小局后 3 选 1 永久携带</span>'}
        </div>
      </div>
    `;
  }

  function dialogMarkup() {
    const close = control('close', '返回牌桌');
    switch (modal) {
      case 'rules':
        return `
          <div class="bj-eyebrow">3 秒速懂 · 全员明牌巫术局</div>
          <h3 id="bj-dialog-title">🃏 阿蓝的 21 点 · 玩法速览</h3>
          <ol class="bj-rule-list">
            <li><span class="bj-rule-num">1</span><div><strong>全员明牌 + 逐张摊牌</strong><p>你与阿蓝的牌<b>全程明牌可见</b>！停牌后阿蓝会逐张补牌并在牌桌中央定格对比双方牌面，胜负清清楚楚。</p></div></li>
            <li><span class="bj-rule-num">2</span><div><strong>每轮「巫术法则」+ 赢局祝福</strong><p>每轮顶部亮起 1 条巫术法则（如 <b>24 点上限 / 7 点暴击 / 最小牌化 A / 阿蓝 16 点必停 / 同色免伤</b>），赢一小局再 3 选 1 拿永久祝福！</p></div></li>
            <li><span class="bj-rule-num">3</span><div><strong>⚡ 72 题库抽王牌（含命运轮盘）</strong><p>答对<b>高难题 🔥</b>直接连拿 <b>2 张王牌卡（必出 UR/SSR）</b>！不会答也能选「我不知道 / 谁在乎」转动随机命运轮盘！</p></div></li>
          </ol>
          <p class="bj-rule-foot">双方各 3 颗筹码 · 打光对方筹码获胜 · A 自动计 1/11 · 巫术加分绝不爆牌</p>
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
        return `
          <div class="bj-eyebrow">${isDouble ? '🔥 高难通关 · 双王牌大奖入手！' : '✨ 答对了 · 王牌技能入手！'}</div>
          <h3 id="bj-dialog-title">${isDouble ? `连获 ${rewardList.length} 张王牌卡！` : rewardList[0].name}</h3>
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

      case 'blessing':
        return `
          <div class="bj-eyebrow">🌟 小局获胜 · 巫术祝福三选一</div>
          <h3 id="bj-dialog-title">挑选 1 项常驻巫术祝福</h3>
          <p>祝福将持续生效至本场 21 点牌局结束，与后续每轮巫术法则叠加！</p>
          <div class="bj-blessing-grid">${round.blessingChoices.map(blessing => control('bless-' + blessing.id,
            `<span aria-hidden="true">${blessing.icon}</span><strong>${blessing.name}</strong><small>${blessing.desc}</small>`,
            'bj-blessing-choice')).join('')}</div>`;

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
      if (modal === 'reward' || modal === 'wrong') quiz = null;
      show('');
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
    if (modal === 'blessing' && action.startsWith('bless-')) {
      const blessId = action.slice(6);
      const b = blessings.find(item => item.id === blessId);
      match.blessings.add(blessId);
      tone('gold');
      startRound();
      if (b) {
        triggerVfx('skill', `🌟 携带祝福：【${b.icon} ${b.name}】`, b.desc);
      }
      return;
    }

    switch (action) {
      case 'sound':
        soundEnabled = !soundEnabled;
        store('bj21-sound', soundEnabled ? 'on' : 'off');
        soundButton.textContent = soundEnabled ? '🔊 音效开' : '🔇 音效关';
        soundButton.setAttribute('aria-pressed', String(soundEnabled));
        tone('tick');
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
        if (match.over) openResultCard();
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
    } else {
      clearTimeout(dealerTimer);
      if (dialog.open) dialog.close();
    }
  });

  startMatch();
  maybeShowIntro();
})();
