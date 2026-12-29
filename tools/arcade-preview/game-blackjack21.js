(() => {
  'use strict';

  const panel = document.getElementById('panel-blackjack21');
  if (!panel || panel.querySelector('.bj-game')) return;

  const suits = ['♠', '♥', '♦', '♣'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const tiers = [
    ['UR', '赌神知己'], ['SSR', '牌桌狠人'], ['SR', '识破荷官'], ['R', '牌桌萌新'],
  ];

  const witchRules = [
    { id: 'seven', icon: '🍀', name: '7 之共鸣', desc: '双方手牌中每有 1 张 7，结算额外 +4 分（不爆牌）' },
    { id: 'crimson', icon: '♦️', name: '绯红加护', desc: '双方每抽到 1 张红牌（♥/♦），本轮爆牌上限 +2' },
    { id: 'cat25', icon: '🐾', name: '蓝猫压秤场', desc: '本轮双方爆牌上限直接提升至 25 点' },
    { id: 'allin', icon: '⚡', name: '孤注一掷', desc: '本轮筹码伤害翻倍（赢直接扣 2 颗筹码）' },
    { id: 'multi', icon: '🃏', name: '多牌有礼', desc: '手牌达到 ≥4 张且未爆牌时，额外 +6 分（不爆牌）' },
  ];

  const skills = [
    { id: 'cat', tier: 'UR', icon: '🐾', name: '8.7kg 蓝猫压秤', desc: '本轮你的爆牌上限 +4（常规局升至 25 点）。' },
    { id: 'drone', tier: 'SR', icon: '👁', name: '无人机高空侦察', desc: '查看牌堆顶部接下来的两张牌。' },
    { id: 'rewind', tier: 'SR', icon: '⏪', name: 'Pocket 4 倒带', desc: '把你刚抽到的最后一张牌退回牌堆顶部。' },
    { id: 'swap', tier: 'UR', icon: '🀄', name: '红中碰！换牌', desc: '用你最后一张牌交换阿蓝的最后一张牌。' },
    { id: 'precision', tier: 'SSR', icon: '🎯', name: '3GPP 协议精准指定', desc: '从牌堆抽出一张使你总分最高且不爆牌的牌。' },
    { id: 'freeze', tier: 'SR', icon: '🧊', name: '微信已读不回', desc: '本轮禁止阿蓝继续要牌。' },
    { id: 'raise', tier: 'SSR', icon: '🔥', name: '传奇荷官加注', desc: '本轮双方受到的筹码伤害翻倍。' },
  ];

  const blessings = [
    { id: 'seven_lib', icon: '🌟', name: '7 的解放', desc: '你刚好凑满当前上限或手中有 7 时，结算额外 +8 分（不爆牌）。' },
    { id: 'crimson_form', icon: '♦️', name: '绯色之形', desc: '你每抽到 1 张红牌（♥/♦），上限 +1 且额外 +2 分。' },
    { id: 'black_humor', icon: '♠️', name: '黑色幽默', desc: '你每抽到 1 张黑牌（♠/♣），上限 +1 且额外 +2 分。' },
    { id: 'cat_cap', icon: '🐾', name: '蓝猫压秤', desc: '你的基础爆牌上限永久 +3。' },
    { id: 'rose_reef', icon: '🪨', name: '玫瑰暗礁', desc: '之后每轮开局往阿蓝牌堆顶藏 1 张 10 点大牌（提高他爆牌概率）。' },
    { id: 'ace', icon: '🛡️', name: '王牌护甲', desc: '手中有 A 时抵挡 1 颗筹码伤害。' },
  ];

  const questions = [
    ['阿蓝在 vivo 做了约十年什么工作，并积累了 150+ 项专利授权？', ['芯片封装供应链', '5G / 6G 通信标准', '手机影像调色'], 1, '他的本职工作与移动通信标准有关。'],
    ['阿蓝自测约 70% 是 INFP。朋友找他聊天，最可能遇到什么？', ['微信回得慢', '只会发语音', '每天群发早安'], 0, '他在个人档案里坦白了微信慢回。'],
    ['阿蓝的无人机挂树或进湖的经历一共有几次？', ['2 次', '6 次', '4 次'], 2, '合计 4 次。'],
    ['除了受过扑克荷官培训、做过裁判，阿蓝还达到了哪个段位？', ['四川麻将 9 级', '国际象棋大师', '桥牌国家队'], 0, '和扑克牌一样，他也爱研究四川麻将。'],
    ['给蓝猫称重，秤上显示的是什么数字？', ['6.7 kg', '7.8 kg', '8.7 kg'], 2, '这就是「蓝猫压秤」的来历。'],
    ['阿蓝在卡尔加里直播的现场是什么？', ['城市冰球联赛', '工程师乐队演出', '无人机竞速赛'], 1, '那是一场工程师乐队的演出。'],
    ['哪段无人机奇遇在抖音获得约 25.66 万次播放？', ['芬兰雪地追驯鹿', '冰岛海边拍鲸鱼', '荷兰小镇碰见小孩'], 2, '作品是《荷兰小镇奇遇记》。'],
    ['阿蓝觉得哪件事比赢下一款游戏更有价值？', ['创造一款游戏', '刷到最高段位', '背下所有攻略'], 0, '他更享受创造游戏的过程。'],
  ];

  const bossMoves = {
    pressure: { name: '荷官补牌加压', hint: '你要牌或停牌后，若他点数偏低会立刻补一张明牌。' },
    ice: { name: '微信冻结', hint: '你下次要牌后，答题与王牌暂时冻结。再要一张或停牌即可解冻。' },
  };

  const reactions = {
    win: '这一手够狠。筹码给你，我记住了。',
    lose: '看起来，这张桌子还认得老荷官。',
    tie: '原筹码退回。洗副新牌，接着打。',
  };

  panel.innerHTML = `
    <div class="bj-game">
      <div class="bj-header">
        <div><p class="bj-kicker">阿蓝的游乐场 · 全员明牌巫术局</p><h2>阿蓝的 21 点牌局</h2></div>
        <div class="bj-tools">
          <button class="bj-control" data-bj-action="sound" type="button"></button>
          <button class="bj-control" data-bj-action="rules" type="button">规则</button>
          <button class="bj-control" data-bj-action="restart" type="button">重开</button>
        </div>
      </div>
      <div class="bj-ranks" aria-label="段位榜"></div>
      <div class="bj-frame"><div class="bj-table"></div></div>
      <dialog class="bj-dialog"></dialog>
      <p class="bj-sr" aria-live="polite"></p>
    </div>`;

  const root = panel.querySelector('.bj-game');
  const table = root.querySelector('.bj-table');
  const dialog = root.querySelector('.bj-dialog');
  const ranksBar = root.querySelector('.bj-ranks');
  const soundButton = root.querySelector('[data-bj-action="sound"]');
  const live = root.querySelector('.bj-sr');
  let match;
  let round;
  let modal = '';
  let quiz;
  let reward;
  let dealerTimer;
  let audioContext;
  let active = !panel.hidden;
  let modalTrigger = '';
  let soundEnabled = readStorage('bj21-sound') !== 'off';
  let bestRank = readStorage('bj21-rank');
  let hideIntro = readStorage('bj21-hide-intro') === '1';
  let introShown = false;

  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  }

  function store(key, value) {
    try { window.localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
  }

  function tone(cue) {
    if (!soundEnabled) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const notes = {
      deal: [220, 330], skill: [392, 523, 659], gold: [392, 523, 659, 784],
      win: [330, 440, 523, 659], lose: [330, 262, 196], tick: [350],
    }[cue];
    try {
      audioContext ||= new Audio();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      notes.forEach((frequency, index) => {
        const start = audioContext.currentTime + index * 0.075;
        const oscillator = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        oscillator.type = cue === 'deal' ? 'triangle' : 'sine';
        oscillator.frequency.value = frequency;
        envelope.gain.setValueAtTime(0.001, start);
        envelope.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
        envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
        oscillator.connect(envelope).connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.19);
      });
    } catch { /* The game remains playable without audio. */ }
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

    let cap = round.rule.id === 'cat25' ? 25 : 21;
    if (round.rule.id === 'crimson') cap += redCount * 2;

    if (isPlayer) {
      if (match.blessings.has('cat_cap')) cap += 3;
      if (match.blessings.has('crimson_form')) cap += redCount;
      if (match.blessings.has('black_humor')) cap += blackCount;
      if (opts.cat ?? round.cat) cap = Math.max(25, cap + 4);
    } else {
      cap += round.dealerAdvantage;
    }

    const { total: base, soft, aces } = handValue(cards, cap);
    const busted = base > cap;

    let bonus = 0;
    if (!busted) {
      if (round.rule.id === 'seven' && sevenCount > 0) bonus += sevenCount * 4;
      if (round.rule.id === 'multi' && cards.length >= 4) bonus += 6;
      if (isPlayer) {
        if (match.blessings.has('seven_lib') && (base === cap || sevenCount > 0)) bonus += 8;
        if (match.blessings.has('crimson_form') && redCount > 0) bonus += redCount * 2;
        if (match.blessings.has('black_humor') && blackCount > 0) bonus += blackCount * 2;
      }
    }

    return { base, soft, aces, cap, bonus, score: base + bonus, busted };
  }

  function currentRaise() {
    return (round.rule.id === 'allin' ? 2 : 1) * (round.raised ? 2 : 1);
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

  function startMatch() {
    clearTimeout(dealerTimer);
    match = {
      player: 3, dealer: 3, wins: 0, losses: 0, ties: 0,
      blessings: new Set(), questionQueue: shuffle(questions),
      ruleQueue: shuffle(witchRules), inventory: [],
      rescued: false, rank: '',
    };
    startRound();
  }

  function startRound() {
    quiz = null;
    reward = null;
    const boss = shuffle(['pressure', 'ice', null])[0];
    const rule = nextRule();
    round = {
      phase: 'player', rule,
      deck: shuffle(suits.flatMap(suit => ranks.map((rank, index) => ({
        id: rank + suit, rank, suit, value: Math.min(index + 1, 10),
      })))),
      player: [], dealer: [], seenCards: new Set(), peek: 0, boss, bossUsed: false,
      iced: false, frozen: false, cat: false, raised: false, rewindCard: null,
      rescueUsed: false, dealerAdvantage: 0, shields: 2, cuts: 1, attempts: 0,
      dealerReef: null, reefTriggered: null, blessingChoices: [],
      speech: '全员明牌，拿稳筹码。看清楚我的牌再决定！', status: '你的回合', outcome: '',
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

  function activateBoss(hitting) {
    if (!round.boss || round.bossUsed || round.frozen) return;
    round.bossUsed = true;
    if (round.boss === 'pressure') {
      const dealer = evaluateHand('dealer');
      if (dealer.base <= dealer.cap - 5 && (round.dealerReef || round.deck.length)) {
        const card = drawDealer();
        const after = evaluateHand('dealer');
        if (after.busted) {
          round.speech = round.reefTriggered
            ? `遭了，撞上玫瑰暗礁摸了张 ${card.rank}${card.suit}，直接爆牌了！`
            : '补牌玩脱了……你现在停牌直接赢！';
        } else if (round.reefTriggered) {
          round.speech = `啧，撞上玫瑰暗礁摸了张 ${card.rank}${card.suit}…`;
        } else {
          round.speech = '全员明牌还敢硬刚？那我再补一张！';
        }
        round.reefTriggered = null;
      } else {
        round.speech = '这手牌够稳了，我收回加压。';
      }
    } else if (hitting) {
      round.iced = true;
      round.speech = '微信先放一放。再摸一张，或者直接停牌。';
    }
  }

  function hit() {
    if (!round.deck.length) return;
    if (round.iced) {
      round.iced = false;
      round.speech = '好了，回你了。';
    }
    round.rewindCard = draw(round.player);
    activateBoss(true);
    tone('deal');
    checkBust('你拿到了一张牌。');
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
      announce('爆牌！可以打出一张抢救牌。');
      show('rescue');
      return;
    }
    settle('lose', '挑战者爆牌');
  }

  function useSkill(index) {
    const id = match.inventory[index];
    const rescue = round.phase === 'rescue';
    if (!canUse(id, rescue)) return;
    match.inventory.splice(index, 1);
    switch (id) {
      case 'cat':
        round.cat = true;
        break;
      case 'drone':
        round.peek = Math.min(2, round.deck.length);
        break;
      case 'rewind':
        round.deck.unshift(round.player.pop());
        round.rewindCard = null;
        if (round.peek) round.peek = Math.min(2, round.peek + 1);
        break;
      case 'swap': {
        const playerIndex = round.player.length - 1;
        const dealerIndex = round.dealer.length - 1;
        [round.player[playerIndex], round.dealer[dealerIndex]] = [round.dealer[dealerIndex], round.player[playerIndex]];
        round.rewindCard = null;
        break;
      }
      case 'precision':
        round.rewindCard = draw(round.player, bestDrawIndex());
        break;
      case 'freeze':
        round.frozen = true;
        break;
      case 'raise':
        round.raised = true;
        break;
    }
    if (rescue) {
      round.phase = 'player';
      match.rescued = true;
    }
    tone('skill');
    checkBust(`已打出「${skills.find(skill => skill.id === id).name}」。`);
  }

  function stand() {
    round.iced = false;
    activateBoss(false);
    round.phase = 'dealer';
    announce('你已停牌，轮到阿蓝行动。');
    tone('deal');
    render();
    scheduleDealer();
  }

  function scheduleDealer() {
    clearTimeout(dealerTimer);
    if (!active || round.phase !== 'dealer') return;
    dealerTimer = window.setTimeout(dealerStep, 580);
  }

  function dealerStep() {
    const dealer = evaluateHand('dealer');
    const player = evaluateHand('player');
    if (dealer.busted) return settle('win', '阿蓝爆牌');
    const canDraw = !round.frozen && Boolean(round.dealerReef || round.deck.length);
    const shouldDraw = dealer.base < dealer.cap && (
      dealer.score < player.score ||
      (dealer.score === player.score && dealer.base < 17)
    );
    if (canDraw && shouldDraw) {
      const card = drawDealer();
      const note = round.reefTriggered
        ? `🪨 玫瑰暗礁触发！阿蓝抽中埋伏的 ${card.rank}${card.suit}。`
        : '阿蓝又要了一张牌。';
      round.reefTriggered = null;
      announce(note);
      tone('deal');
      render();
      scheduleDealer();
      return;
    }
    if (player.score > dealer.score) return settle('win', player.bonus > 0 ? `总分 ${player.score} 压制阿蓝` : '你更接近满点');
    if (player.score < dealer.score) return settle('lose', dealer.bonus > 0 ? `阿蓝总分 ${dealer.score} 更高` : '阿蓝点数更高');
    settle('tie', '双方总分相同');
  }

  function settle(outcome, reason) {
    clearTimeout(dealerTimer);
    round.phase = 'settled';
    round.outcome = outcome;
    round.speech = reactions[outcome];
    const stake = currentRaise();
    let detail = '';
    if (outcome === 'win') {
      match.wins++;
      const damage = Math.min(match.dealer, stake);
      match.dealer -= damage;
      detail = `阿蓝失去 ${damage} 颗筹码`;
    } else if (outcome === 'lose') {
      match.losses++;
      const armor = match.blessings.has('ace') && round.player.some(card => card.rank === 'A');
      const damage = Math.max(0, Math.min(match.player, stake - Number(armor)));
      match.player -= damage;
      detail = armor ? `王牌护甲抵消 1 点伤害 · 失去 ${damage} 颗筹码` : `你失去 ${damage} 颗筹码`;
    } else {
      match.ties++;
      detail = '平局重发，本轮不计分';
    }
    announce(`${reason} · ${detail}`);
    tone(outcome === 'tie' ? 'tick' : outcome);

    if (!match.dealer || !match.player || match.wins + match.losses === 3) {
      const won = match.dealer === 0 || (match.player > 0 && match.wins > match.losses);
      match.rank = won
        ? (match.losses === 0 ? 'UR' : 'SSR')
        : (match.wins > 0 || match.rescued ? 'SR' : 'R');
      if (!bestRank || tiers.findIndex(([id]) => id === match.rank) < tiers.findIndex(([id]) => id === bestRank)) {
        bestRank = match.rank;
        store('bj21-rank', bestRank);
      }
      show(won ? 'victory' : 'defeat');
      return;
    }

    if (outcome === 'win') {
      round.blessingChoices = shuffle(blessings.filter(b => !match.blessings.has(b.id))).slice(0, 3);
      show(round.blessingChoices.length ? 'blessing' : 'round');
      return;
    }
    show('round');
  }

  function canQuiz() {
    return !round.iced && round.attempts < 3 && match.questionQueue.length > 0;
  }

  function startQuiz() {
    if (!canQuiz()) return;
    const [question, answers, correct, fact] = match.questionQueue[0];
    quiz = { question, answers, correct, fact, shield: false, removed: -1 };
    show('quiz');
  }

  function answer(index) {
    if (!quiz || index < 0 || index >= quiz.answers.length || index === quiz.removed) return;
    match.questionQueue.shift();
    round.attempts++;
    if (quiz.shield) round.shields--;
    if (index === quiz.correct) {
      const roll = Math.random();
      const tier = roll < 0.24 ? 'UR' : roll < 0.58 ? 'SSR' : 'SR';
      const pool = skills.filter(skill => skill.tier === tier);
      reward = pool[Math.floor(Math.random() * pool.length)];
      match.inventory.push(reward.id);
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

  function cardMarkup(card, animate, index) {
    const color = isRed(card) ? ' bj-red' : '';
    const rotation = index % 2 === 0 ? -4 : 4;
    return `<li class="bj-card${animate ? ' bj-card-deal' : ''}"
      style="--bj-index:${Math.min(index, 5)};--bj-turn:${rotation}deg" aria-label="${card.rank + card.suit}">
      <span class="bj-card-body" aria-hidden="true">
        <span class="bj-card-face${color}"><span class="bj-card-corner">${card.rank}<small>${card.suit}</small></span><span class="bj-pip">${card.suit}</span><span class="bj-card-corner bj-card-invert">${card.rank}<small>${card.suit}</small></span></span>
      </span>
    </li>`;
  }

  function cardsMarkup(cards, dealer = false) {
    return cards.map((card, index) => {
      const key = `${dealer ? 'd' : 'p'}:${index}:${card.id}`;
      const animate = !round.seenCards.has(key);
      round.seenCards.add(key);
      return cardMarkup(card, animate, index);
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

  function render() {
    const playing = round.phase === 'player';
    const player = evaluateHand('player');
    const dealer = evaluateHand('dealer');
    const playerCards = cardsMarkup(round.player);
    const dealerCards = cardsMarkup(round.dealer, true);
    const next = round.deck.slice(0, round.peek);
    const stake = currentRaise();
    soundButton.textContent = soundEnabled ? '音效开' : '音效关';
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    ranksBar.innerHTML = tiers.map(([tier, name]) =>
      `<span class="bj-rank${tier === (match.rank || bestRank) ? ' bj-rank-current' : ''}"><b>${tier}</b> ${name}</span>`
    ).join('');

    const bossParts = [];
    if (round.frozen) bossParts.push('🧊 阿蓝本轮无法要牌');
    else if (round.boss && !round.bossUsed) bossParts.push(`<b>${bossMoves[round.boss].name}</b> · ${bossMoves[round.boss].hint}`);
    else if (round.iced) bossParts.push('🧊 答题与王牌已冻结 · 再要一张或停牌解冻');
    if (round.dealerReef) bossParts.push('🪨 玫瑰暗礁已埋伏 10 点牌');
    if (round.dealerAdvantage) bossParts.push(`阿蓝答错增益 +${round.dealerAdvantage} 上限`);
    const bossNote = bossParts.length ? bossParts.join(' · ') : '全员明牌对决 · 本轮无待发荷官技能';

    const dealerPill = dealer.busted
      ? `<small class="bj-score-pill bj-pill-bust">已爆牌 · 上限 ${dealer.cap}</small>`
      : dealer.bonus > 0
        ? `<small class="bj-score-pill bj-pill-bonus">${dealer.base}底 + ${dealer.bonus}巫术 = ${dealer.score}分</small>`
        : dealer.aces
          ? `<small class="bj-score-pill">${dealer.soft ? '软点' : '硬点'}</small>`
          : '';

    const playerPill = player.busted
      ? `<small class="bj-pill-bust">已爆牌 · 上限 ${player.cap}</small>`
      : player.bonus > 0
        ? `<small class="bj-pill-bonus">${player.base}底 + ${player.bonus}巫术 = ${player.score}分</small>`
        : player.aces
          ? `<small>${player.soft ? '软点 · A 计 11' : '硬点 · A 计 1'}</small>`
          : '';

    table.innerHTML = `
      <div class="bj-rule-bar" aria-label="本轮巫术法则">
        <span class="bj-rule-tag">🔮 本轮巫术法则</span>
        <strong>${round.rule.icon} ${round.rule.name}</strong>
        <span class="bj-rule-desc">${round.rule.desc}</span>
      </div>
      <section class="bj-side bj-dealer" aria-label="前荷官阿蓝">
        <div class="bj-side-title"><div><div class="bj-eyebrow">前荷官 · 全明牌</div><h3>阿蓝</h3></div>${chips(match.dealer)}</div>
        <div class="bj-dealer-hand"><ul class="bj-cards${cardsDensityClass(round.dealer)}" aria-label="阿蓝的手牌">${dealerCards}</ul>
          <div class="bj-dealer-score${dealer.busted ? ' bj-busted' : ''}${!dealer.busted && dealer.bonus > 0 ? ' bj-has-bonus' : ''}">
            <div class="bj-score-label">${dealer.bonus > 0 && !dealer.busted ? '阿蓝总分' : '阿蓝点数'}${dealer.cap !== 21 ? ` · 上限 ${dealer.cap}` : ''}</div>
            <div class="bj-score-small">${dealer.busted ? dealer.base : dealer.score}</div>
            ${dealerPill}
          </div>
        </div>
        <div class="bj-dealer-note"><p class="bj-quote">“${round.speech}”</p><p class="bj-boss">${bossNote}</p></div>
      </section>
      <div class="bj-mid">
        <div class="bj-meter"><span>玩家爆牌上限</span><strong>${player.cap}</strong></div>
        <div class="bj-meter"><span>牌堆剩余</span><strong>${round.deck.length}<small> 张</small></strong></div>
        <div class="bj-meter"><span>筹码伤害</span><strong>×${stake}</strong></div>
        <div class="bj-meter bj-peek"><span>无人机透视窗</span>
          <div class="bj-peek-cards">${next.length ? next.map(card => `<b class="${isRed(card) ? 'bj-red' : ''}">${card.rank}${card.suit}</b>`).join('') : '未侦察'}</div>
        </div>
      </div>
      <section class="bj-side bj-player" aria-label="挑战者">
        <div class="bj-side-title"><div><div class="bj-eyebrow">第 ${Math.min(3, match.wins + match.losses + Number(!round.outcome))} / 3 局 · 胜 ${match.wins} / 负 ${match.losses}</div><h3>挑战者</h3></div>${chips(match.player)}</div>
        <div class="bj-player-hand">
          <ul class="bj-cards${cardsDensityClass(round.player)}" aria-label="你的手牌">${playerCards}</ul>
          <div class="bj-total${player.busted ? ' bj-busted' : ''}${!player.busted && player.bonus > 0 ? ' bj-has-bonus' : ''}">
            <div class="bj-score-label">${player.bonus > 0 && !player.busted ? '你的总分' : '你的点数'}</div>
            <strong>${player.busted ? player.base : player.score}</strong>
            ${playerPill}
          </div>
        </div>
        <div class="bj-action-row">
          ${control('hit', '要牌', '', !playing || !round.deck.length)}
          ${control('stand', '停牌', '', !playing)}
          ${control('quiz', '⚡ 答题抽王牌卡', 'bj-gold', !playing || !canQuiz())}
        </div>
        <p class="bj-status">${round.status}${playing && !canQuiz() && !round.iced ? ' · 本轮暂无题目可答' : ''}</p>
        <div class="bj-inventory"><div class="bj-inventory-head"><h4>王牌手牌</h4><span>${match.inventory.length} 张</span></div>
          ${match.inventory.length ? `<div class="bj-skill-grid">${match.inventory.map((id, index) =>
            skillMarkup(skills.find(skill => skill.id === id), 'skill-' + index, !playing || !canUse(id))).join('')}</div>`
            : '<p class="bj-empty">答对阿蓝的题目，抽到的王牌会放在这里。</p>'}
        </div>
        <div class="bj-blessings"><b>巫术祝福</b>${match.blessings.size
          ? blessings.filter(blessing => match.blessings.has(blessing.id)).map(blessing =>
            `<span class="bj-badge" title="${blessing.desc}">${blessing.icon} ${blessing.name}</span>`).join('')
          : '<span>赢一小局后 3 选 1 获得</span>'}</div>
      </section>`;
  }

  function dialogMarkup() {
    const close = control('close', '返回牌桌');
    switch (modal) {
      case 'rules':
        return `<div class="bj-eyebrow">3 秒速懂 · 全员明牌巫术局</div>
          <h3 id="bj-dialog-title">阿蓝的 21 点 · 玩法速览</h3>
          <ol class="bj-rule-list">
            <li><span class="bj-rule-num">1</span><div><strong>全员明牌 21 点</strong><p>你与前荷官阿蓝的牌<b>全部明牌可见</b>，比谁总分更高且基础点数不爆上限！</p></div></li>
            <li><span class="bj-rule-num">2</span><div><strong>每轮「巫术法则」+ 赢局祝福</strong><p>每小局随机生效 1 条《终末地》风巫术法则（如 7 之共鸣、绯红加护、25 点压秤场），赢一小局从 3 张巫术祝福中选 1 张带到后续轮次！</p></div></li>
            <li><span class="bj-rule-num">3</span><div><strong>⚡ 答题抽王牌卡</strong><p>随时答题（自带免责盾与删错项锦囊）抽取 7 张阿蓝王牌卡反杀，爆牌时有压秤 / 倒带还能抢救！</p></div></li>
          </ol>
          <p class="bj-rule-foot">3 颗筹码 · 三局两胜 · 平局重发 · A 自动计 1/11 · 巫术加分绝不导致爆牌</p>
          <div class="bj-rule-actions">
            <label class="bj-rule-opt"><input type="checkbox" data-bj-hide-intro${hideIntro ? ' checked' : ''}> 下次进入不再自动弹出</label>
            ${control('close', '开牌对决', 'bj-gold')}
          </div>`;
      case 'restart':
        return `<h3 id="bj-dialog-title">重开牌局？</h3><p>本场的筹码、王牌和祝福将清空。</p>
          <div class="bj-dialog-actions">${close}${control('confirm-restart', '重新发牌', 'bj-gold')}</div>`;
      case 'quiz':
        return `<div class="bj-eyebrow">第 ${9 - match.questionQueue.length} / 8 题</div><h3 id="bj-dialog-title">${quiz.question}</h3>
          <div class="bj-hints">
            <label><input type="checkbox" data-bj-shield ${quiz.shield ? 'checked' : ''}${round.shields ? '' : ' disabled'}> 🛡️ 免责盾（剩 ${round.shields} 次）</label>
            ${control('cut', quiz.removed >= 0 ? '✂️ 已删掉一个错项' : `✂️ 删掉一个错项（剩 ${round.cuts} 次）`, '', !round.cuts || quiz.removed >= 0)}
          </div><div class="bj-options">${quiz.answers.map((choice, index) => control('answer-' + index, choice, '', quiz.removed === index)).join('')}</div>${close}`;
      case 'reward':
        return `<div class="bj-eyebrow">答对了 · 王牌入手</div><h3 id="bj-dialog-title">${reward.name}</h3>
          <div class="bj-reward">${skillMarkup(reward)}</div><p>${quiz.fact}</p>${control('close', '收下王牌', 'bj-gold')}`;
      case 'wrong':
        return `<h3 id="bj-dialog-title">${quiz.shield ? '答错了，免责盾生效' : '答错了，阿蓝加压'}</h3>
          <p>正确答案是「${quiz.answers[quiz.correct]}」。${quiz.fact}</p>
          <p>${quiz.shield ? '阿蓝没有获得增益。' : `阿蓝本轮基础上限 +${round.dealerAdvantage}（现为 ${evaluateHand('dealer').cap}）。`}</p>${close}`;
      case 'rescue':
        return `<div class="bj-eyebrow">本轮唯一的抢救机会</div><h3 id="bj-dialog-title">爆牌了，还有一手</h3>
          <p>现在打出蓝猫压秤或 Pocket 4 倒带，救回这一局。</p>
          <div class="bj-skill-grid">${match.inventory.map((id, index) => canUse(id, true)
            ? skillMarkup(skills.find(skill => skill.id === id), 'skill-' + index) : '').join('')}</div>
          ${control('give-up', '接受爆牌')}`;
      case 'blessing':
        return `<div class="bj-eyebrow">小局获胜 · 巫术祝福三选一</div><h3 id="bj-dialog-title">选择一项巫术祝福</h3>
          <p>${round.status}。祝福持续生效至本场牌局结束。</p>
          <div class="bj-blessing-grid">${round.blessingChoices.map(blessing => control('bless-' + blessing.id,
            `<span aria-hidden="true">${blessing.icon}</span><strong>${blessing.name}</strong><small>${blessing.desc}</small>`,
            'bj-blessing-choice')).join('')}</div>`;
      case 'round':
        return `<h3 id="bj-dialog-title">${round.outcome === 'tie' ? '这一局平了' : '这一局阿蓝赢了'}</h3><p>${round.status}。</p>
          ${control('next', round.outcome === 'tie' ? '重新发牌' : '下一局', 'bj-gold')}`;
      case 'victory':
      case 'defeat': {
        const won = modal === 'victory';
        const name = tiers.find(([tier]) => tier === match.rank)[1];
        return `<div class="bj-eyebrow">${match.rank} · ${name}</div><h3 id="bj-dialog-title">${won ? '你击败了传奇前荷官阿蓝' : '阿蓝守住了牌桌'}</h3>
          <p>${round.status}。战绩 ${match.wins} 胜 ${match.losses} 负${match.ties ? ` ${match.ties} 平` : ''}。</p>
          ${won ? '<canvas class="bj-certificate" width="1024" height="512" role="img" aria-label="击败传奇前荷官阿蓝 · 21 点 VIP 咖啡凭证"></canvas>' : ''}
          <div class="bj-dialog-actions">${won ? control('download', '下载咖啡凭证 PNG', 'bj-gold') : ''}${control('confirm-restart', '再来一场', won ? '' : 'bj-gold')}</div>`;
      }
      default:
        return '';
    }
  }

  function paintCertificate() {
    const canvas = dialog.querySelector('.bj-certificate');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const gradient = ctx.createLinearGradient(0, 0, 1024, 512);
    gradient.addColorStop(0, '#153f34');
    gradient.addColorStop(0.52, '#09271f');
    gradient.addColorStop(1, '#051913');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.strokeStyle = '#e8ca8430';
    for (let x = -512; x < 1024; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 512);
      ctx.lineTo(x + 512, 0);
      ctx.stroke();
    }
    const gold = ctx.createLinearGradient(28, 0, 996, 512);
    gold.addColorStop(0, '#a17a3d');
    gold.addColorStop(0.47, '#f7df9c');
    gold.addColorStop(1, '#a17a3d');
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 968, 456);
    ctx.lineWidth = 1;
    ctx.strokeRect(39, 39, 946, 434);
    ctx.textAlign = 'center';
    ctx.fillStyle = gold;
    ctx.font = '36px Georgia, serif';
    ctx.fillText('♠   ♦   ♣', 512, 112);
    ctx.font = '600 42px "Songti SC", "Noto Serif CJK SC", serif';
    ctx.fillText('击败传奇前荷官阿蓝', 512, 193);
    ctx.font = '600 50px "Songti SC", "Noto Serif CJK SC", serif';
    ctx.fillText('21 点 VIP 咖啡凭证', 512, 270);
    ctx.fillRect(352, 312, 320, 1);
    ctx.font = '25px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`${match.rank} · ${tiers.find(([id]) => id === match.rank)[1]}    /    ${match.wins} 胜 ${match.losses} 负`, 512, 369);
    ctx.font = '18px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`阿蓝的游乐场   ·   ${new Date().toLocaleDateString('zh-CN')}   ·   牌局纪念`, 512, 424);
  }

  function download() {
    const canvas = dialog.querySelector('.bj-certificate');
    if (!canvas) return;
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = '阿蓝的21点牌局-VIP咖啡凭证.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
  }

  function syncDialog() {
    if (!active || !modal) {
      if (dialog.open) dialog.close();
      dialog.classList.remove('bj-dialog-gold');
      return;
    }
    dialog.classList.toggle('bj-dialog-gold', modal === 'reward' || modal === 'victory');

    dialog.innerHTML = dialogMarkup();
    dialog.setAttribute('aria-labelledby', 'bj-dialog-title');
    if (!dialog.open) dialog.showModal();
    const title = dialog.querySelector('h3');
    if (title) {
      title.tabIndex = -1;
      title.focus();
    }
    paintCertificate();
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
    if (['rules', 'restart', 'reward', 'wrong'].includes(modal)) show('');
    else if (modal === 'quiz') {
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
      match.blessings.add(action.slice(6));
      startRound();
      return;
    }
    switch (action) {
      case 'sound':
        soundEnabled = !soundEnabled;
        store('bj21-sound', soundEnabled ? 'on' : 'off');
        soundButton.textContent = soundEnabled ? '音效开' : '音效关';
        soundButton.setAttribute('aria-pressed', String(soundEnabled));
        tone('tick');
        break;
      case 'rules':
        introShown = true;
        show('rules');
        break;
      case 'restart': show('restart'); break;
      case 'confirm-restart': startMatch(); break;
      case 'close': closeOptionalModal(); break;
      case 'hit': if (round.phase === 'player') hit(); break;
      case 'stand': if (round.phase === 'player') stand(); break;
      case 'quiz': startQuiz(); break;
      case 'cut':
        if (modal === 'quiz' && round.cuts && quiz.removed < 0) {
          round.cuts--;
          quiz.removed = shuffle(quiz.answers.map((_, index) => index).filter(index => index !== quiz.correct))[0];
          syncDialog();
        }
        break;
      case 'give-up': settle('lose', '挑战者爆牌'); break;
      case 'next': startRound(); break;
      case 'download': download(); break;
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
      scheduleDealer();
    } else {
      clearTimeout(dealerTimer);
      if (dialog.open) dialog.close();
    }
  });

  startMatch();
  maybeShowIntro();
})();
