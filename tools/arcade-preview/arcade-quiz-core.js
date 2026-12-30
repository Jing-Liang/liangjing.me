/* ============================================================================
 * 梁敬 Jing Liang — 共享题库引擎 + 「我不知道/谁在乎」命运轮盘 + 撕纸结果分享卡
 * Window API: window.LJQuizCore
 * ============================================================================ */
(function () {
  const STORAGE_KEY = 'lj_arcade_records_v3';
  const CUMUL_KEY = 'lj_arcade_seen_v3';
  const MIN_SAMPLE_FOR_RATING = 6;

  /* 8 Iconic "名场面" Verified Questions with Custom Cross-Game Easter Eggs */
  const SIGNATURE_EGGS = {
    148: { key: 'bluecat', icon: '🐱', label: '8.7kg 蓝猫驾到',   short: '8.7kg 蓝猫镇场彩蛋！' },
    3:   { key: 'referee', icon: '🃏', label: '扑克裁判认证',     short: '前扑克比赛裁判附体！' },
    15:  { key: 'drone',   icon: '🛸', label: '失联无人机呼应',   short: '泉州失联无人机前来助阵！' },
    39:  { key: 'cola',    icon: '🥤', label: '冰阔落狂暴续命',   short: '续命可乐一口满状态！' },
    67:  { key: 'wechat',  icon: '💬', label: '已读不回迟缓术',   short: '微信慢回神功触发！' },
    5:   { key: 'neon',    icon: '🪩', label: '荧光舞黑历史觉醒', short: '大学迎新荧光舞全开！' },
    36:  { key: 'yam',     icon: '🍠', label: '热乎烤红薯回血',   short: '街头烤红薯暖心回血！' },
    155: { key: 'linalg',  icon: '📐', label: '线代满分降维打击', short: '线性代数 100 分暴击！' },
  };

  /* Minimalist Hand-Drawn SVG Stamps for Each Game (Cute accent, never overshadows score) */
  const GAME_STAMPS = {
    blackjack21: {
      label: '21 CLUB',
      glyph: '♠21',
      svg: '<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="4" width="18" height="24" rx="3" fill="#fffdf7" stroke="#092541" stroke-width="2.2"/><rect x="13" y="8" width="17" height="24" rx="3" fill="#ffce19" stroke="#092541" stroke-width="2.2"/><path d="M21.5 14c-1.8 2.4-4 4.2-4 6.2a2.5 2.5 0 0 0 4 2 2.5 2.5 0 0 0 4-2c0-2-2.2-3.8-4-6.2Z" fill="#092541"/></svg>',
    },
    'bridge-rush': {
      label: '准点下班',
      glyph: '18:00',
      svg: '<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="12" fill="#ffce19" stroke="#092541" stroke-width="2.2"/><path d="M18 11v7l5 3" stroke="#092541" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 7l3-3M10 7L7 4" stroke="#092541" stroke-width="2.2" stroke-linecap="round"/></svg>',
    },
    'secret-garden': {
      label: '蓝猫画室',
      glyph: '🐾',
      svg: '<svg viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="22" rx="7.5" ry="6" fill="#ffce19" stroke="#092541" stroke-width="2.2"/><circle cx="10.5" cy="14" r="2.8" fill="#092541"/><circle cx="15.5" cy="10.5" r="2.8" fill="#092541"/><circle cx="21.5" cy="10.5" r="2.8" fill="#092541"/><circle cx="26.5" cy="14" r="2.8" fill="#092541"/></svg>',
    },
    'sky-drift': {
      label: '极光邮戳',
      glyph: '✦',
      svg: '<svg viewBox="0 0 36 36" fill="none"><path d="M18 5l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z" fill="#ffce19" stroke="#092541" stroke-width="2.1" stroke-linejoin="round"/><path d="M7 27c4-2 7 2 11 0s7 2 11 0" stroke="#092541" stroke-width="2" stroke-linecap="round"/></svg>',
    },
    gomoku: {
      label: '技能棋局',
      glyph: '●○',
      svg: '<svg viewBox="0 0 36 36" fill="none"><path d="M8 12h20M8 24h20M12 8v20M24 8v20" stroke="#092541" stroke-width="1.6" stroke-linecap="round"/><circle cx="13" cy="13" r="4.5" fill="#092541"/><circle cx="23" cy="23" r="4.5" fill="#ffce19" stroke="#092541" stroke-width="2"/></svg>',
    },
    monument: {
      label: '记忆胶片',
      glyph: '📷',
      svg: '<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="11" width="24" height="17" rx="3.5" fill="#ffce19" stroke="#092541" stroke-width="2.2"/><path d="M13 11l2-3h6l2 3" stroke="#092541" stroke-width="2.2" stroke-linejoin="round"/><circle cx="18" cy="19.5" r="4.5" fill="#fffdf7" stroke="#092541" stroke-width="2.2"/></svg>',
    },
    'pure-quiz': {
      label: '真题档案',
      glyph: '72Q',
      svg: '<svg viewBox="0 0 36 36" fill="none"><rect x="8" y="6" width="20" height="24" rx="3" fill="#fffdf7" stroke="#092541" stroke-width="2.2"/><path d="M13 13h10M13 18h10M13 23h6" stroke="#092541" stroke-width="2.2" stroke-linecap="round"/><circle cx="25" cy="25" r="5" fill="#ffce19" stroke="#092541" stroke-width="2"/></svg>',
    },
  };

  function getSignatureEgg(q) {
    if (!q || !q.id) return null;
    return SIGNATURE_EGGS[q.id] || null;
  }

  function getGameStamp(gameId) {
    return GAME_STAMPS[gameId] || GAME_STAMPS['pure-quiz'];
  }

  /* Shuffle real options (0..idkIndex-1) while keeping Option D ("我不知道 / 谁在乎") pinned last! */
  function shuffleQuestionOptions(q) {
    if (!q || !Array.isArray(q.options) || q.options.length < 3) return q;
    const idkIdx = typeof q.idkIndex === 'number' ? q.idkIndex : (q.options.length - 1);
    const realIndices = [];
    for (let i = 0; i < q.options.length; i++) {
      if (i !== idkIdx) realIndices.push(i);
    }
    const perm = shuffle(realIndices);
    const newOptions = perm.map((oldIdx) => q.options[oldIdx]);
    const newIdkIdx = newOptions.length;
    newOptions.push(q.options[idkIdx]);
    const newAnswer = perm.indexOf(q.answer);
    let newShortOpts = q.shortOpts;
    if (Array.isArray(q.shortOpts) && q.shortOpts.length === realIndices.length) {
      // Map each old index in realIndices to its position in q.shortOpts
      newShortOpts = perm.map((oldIdx) => {
        const pos = realIndices.indexOf(oldIdx);
        return q.shortOpts[pos];
      });
    }
    return Object.assign({}, q, {
      options: newOptions,
      answer: newAnswer >= 0 ? newAnswer : 0,
      idkIndex: newIdkIdx,
      shortOpts: newShortOpts,
      egg: getSignatureEgg(q),
    });
  }

  const DIFFICULTY_META = {
    easy:   { key: 'easy',   label: '初级 · 破冰', short: '初级',   mult: 1.0, cls: 'ljq-diff-easy',   rewardHint: '标准奖励' },
    medium: { key: 'medium', label: '中级 · 熟人', short: '中级',   mult: 1.4, cls: 'ljq-diff-medium', rewardHint: '1.4× 进阶奖励' },
    hard:   { key: 'hard',   label: '高难 · 铁粉', short: '高难🔥', mult: 2.0, cls: 'ljq-diff-hard',   rewardHint: '2× 高难大奖' },
  };

  const AUDIENCE_META = {
    all:    { key: 'all',    label: '全题库混战', desc: '覆盖全部 72 道已核验题目' },
    casual: { key: 'casual', label: '初识 / 同事友好', desc: '从主页和日常就能猜出的轻量题' },
    close:  { key: 'close',  label: '熟人 / 铁粉硬核', desc: '真朋友或深度考古才答得出的高难题' },
  };

  const DEFAULT_ROULETTE_EFFECTS = {
    buff:    { title: '欧皇显灵 · 意外变强！', desc: '坦诚说不知道反而触发阿蓝顺风祝福，获得随机正向加成！' },
    neutral: { title: '风平浪静 · 无事发生',   desc: '「不知道就不装懂」，双方握手言和，本轮无增无减。' },
    penalty: { title: '蓝猫拍桌 · 整活惩罚！', desc: '8.7kg 蓝猫觉得你太敷衍，顺手给你加了点小麻烦！' },
  };

  function getBank() {
    return Array.isArray(window.LJ_TRIVIA_BANK) ? window.LJ_TRIVIA_BANK : [];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Subtle WebAudio ticks for roulette
  let _audioCtx = null;
  function beep(freq, dur, type, vol) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!_audioCtx) _audioCtx = new AC();
      if (_audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
      const osc = _audioCtx.createOscillator();
      const gain = _audioCtx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol || 0.06, _audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, _audioCtx.currentTime + (dur || 0.08));
      osc.connect(gain);
      gain.connect(_audioCtx.destination);
      osc.start();
      osc.stop(_audioCtx.currentTime + (dur || 0.08));
    } catch {}
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getDifficultyMeta(diff) {
    return DIFFICULTY_META[diff] || DIFFICULTY_META.medium;
  }

  function renderDiffPill(diff) {
    const m = getDifficultyMeta(diff);
    return `<span class="ljq-diff-pill ${m.cls}">${escapeHtml(m.label)}</span>`;
  }

  function computeTier(stats) {
    const total = stats.total || 0;
    const right = stats.right || 0;
    const idk = stats.idk || 0;
    const acc = stats.accuracy || 0;
    if (total > 0 && idk === total) {
      return {
        code: 'ALL_IDK',
        title: '纯粹来玩游戏的',
        copy: '你真的只是来玩游戏的。respect.',
        tag: 'PURE GAMER',
        lowSample: false,
      };
    }
    if (total === 0) {
      return {
        code: 'ZERO_Q',
        title: '纯享游戏局',
        copy: '本局还没来得及答题就分出胜负了——点击下方顺手补答 6 题，即可解锁正式了解度 %！',
        tag: 'NO QUIZ YET',
        lowSample: true,
      };
    }
    if (total < MIN_SAMPLE_FOR_RATING) {
      return {
        code: 'LOW_SAMPLE',
        title: `样本不足（仅 ${total} 题）`,
        copy: `答对了 ${right}/${total} 题，但样本量还不够下「了解度 %」的结论——满 ${MIN_SAMPLE_FOR_RATING} 题才颁发正式称号！`,
        tag: `WARMUP · ${total}/${MIN_SAMPLE_FOR_RATING}`,
        lowSample: true,
      };
    }
    if (acc === 0) {
      return {
        code: 'T0',
        title: '初次见面',
        copy: '很高兴认识你。现在你已经比五分钟前更了解我了。',
        tag: 'FIRST MEET',
        lowSample: false,
      };
    }
    if (acc <= 20) {
      return {
        code: 'T1',
        title: '点头之交',
        copy: '我们之间还有很多故事可以聊。',
        tag: 'NODDING PAL',
        lowSample: false,
      };
    }
    if (acc <= 40) {
      return {
        code: 'T2',
        title: '朋友圈观察员',
        copy: '看来你偶尔真的有认真看我的朋友圈。',
        tag: 'MOMENTS WATCHER',
        lowSample: false,
      };
    }
    if (acc <= 60) {
      return {
        code: 'T3',
        title: '可以约饭了',
        copy: '下次见面，我负责点菜。',
        tag: 'DINNER READY',
        lowSample: false,
      };
    }
    if (acc <= 80) {
      return {
        code: 'T4',
        title: '梁敬研究员',
        copy: '你知道的事情已经有点多了。',
        tag: 'JING RESEARCHER',
        lowSample: false,
      };
    }
    if (acc < 100) {
      return {
        code: 'T5',
        title: '非官方传记作者',
        copy: '我的个人网站应该请你来写。',
        tag: 'BIOGRAPHER',
        lowSample: false,
      };
    }
    return {
      code: 'T6',
      title: '你是不是梁敬本人？',
      copy: '先别走，我有几个问题想问你。',
      tag: 'REAL JING?!',
      lowSample: false,
    };
  }

  function recordCumulative(qId, outcome) {
    if (!qId) return;
    try {
      const raw = localStorage.getItem(CUMUL_KEY);
      const map = raw ? JSON.parse(raw) : {};
      // Track archive discovery (unique questions encountered) — never used as an inflated % score!
      if (!map[qId]) map[qId] = outcome || 'seen';
      localStorage.setItem(CUMUL_KEY, JSON.stringify(map));
    } catch {}
  }

  function getCumulativeStats() {
    try {
      const raw = localStorage.getItem(CUMUL_KEY);
      const map = raw ? JSON.parse(raw) : {};
      const seen = Object.keys(map).length;
      const totalBank = getBank().length || 72;
      const explorePct = totalBank > 0 ? Math.min(100, Math.round((seen / totalBank) * 100)) : 0;
      return { seen, totalBank, explorePct };
    } catch {
      return { seen: 0, totalBank: getBank().length || 72, explorePct: 0 };
    }
  }

  function pickMostInteresting(list) {
    if (!list || !list.length) return [];
    // Prefer hard > medium > easy so the share card quotes juicy facts first!
    const weight = { hard: 3, medium: 2, easy: 1 };
    return list.slice().sort((a, b) => (weight[b.difficulty] || 1) - (weight[a.difficulty] || 1));
  }

  function buildStoryLines(stats) {
    const rightSorted = pickMostInteresting(stats.rightList || []);
    const wrongSorted = pickMostInteresting(stats.wrongList || []);
    const idkSorted = pickMostInteresting(stats.idkList || []);
    const lines = [];

    if (stats.total > 0 && stats.idk === stats.total) {
      lines.push(`全场 ${stats.total} 题坚定全选「我不知道 / 谁在乎」，触发了 ${stats.buffCount || 0} 次意外顺风、${stats.neutralCount || 0} 次风平浪静与 ${stats.penaltyCount || 0} 次蓝猫整活。`);
      if (idkSorted[0]) {
        lines.push(`顺便免费送你一条冷知识：其实他${idkSorted[0].fact}。`);
      }
      return lines;
    }

    if (rightSorted.length > 0 && wrongSorted.length > 0) {
      lines.push(`你知道他${rightSorted[0].fact}，但不知道他${wrongSorted[0].fact}。`);
      if (rightSorted.length > 1 && wrongSorted.length > 1) {
        lines.push(`另外，你猜中了他${rightSorted[1].fact}，却在「${wrongSorted[1].shortQ || wrongSorted[1].q}」上翻了车。`);
      } else if (idkSorted.length > 0) {
        lines.push(`至于他${idkSorted[0].fact}，你坦率地按下了「谁在乎」。`);
      }
      return lines;
    }

    if (rightSorted.length > 0 && wrongSorted.length === 0) {
      if (rightSorted.length >= 2) {
        lines.push(`你不仅知道他${rightSorted[0].fact}，连他${rightSorted[1].fact}都一清二楚。`);
      } else {
        lines.push(`你精准拿捏了他${rightSorted[0].fact}。`);
      }
      if (idkSorted.length > 0) {
        lines.push(`有 ${idkSorted.length} 题交给了命运轮盘，比如他${idkSorted[0].fact}。`);
      }
      return lines;
    }

    if (wrongSorted.length > 0) {
      if (wrongSorted.length >= 2) {
        lines.push(`今天解锁两条阿蓝冷知识：他${wrongSorted[0].fact}，而且${wrongSorted[1].fact}。`);
      } else {
        lines.push(`今天新解锁一条阿蓝冷知识：原来他${wrongSorted[0].fact}。`);
      }
      return lines;
    }

    lines.push('这一局还没来得及答题就分出胜负，下局多踩几个答题触发点解锁阿蓝故事吧。');
    return lines;
  }

  function createSession(opts) {
    const cfg = Object.assign({
      gameId: 'arcade',
      gameName: '阿蓝的游乐场',
      audience: 'all',
      difficulty: 'all',
    }, opts || {});

    let usedIds = new Set();
    let history = [];
    let rightList = [];
    let wrongList = [];
    let idkList = [];
    let streak = 0;
    let maxStreak = 0;
    let buffCount = 0;
    let neutralCount = 0;
    let penaltyCount = 0;

    function getFilteredPool(extra) {
      const bank = getBank();
      const aud = (extra && extra.audience) || cfg.audience;
      const diff = (extra && extra.difficulty) || cfg.difficulty;
      const req3 = !!(extra && extra.requireThreeRealOptions);
      return bank.filter((q) => {
        if (aud && aud !== 'all' && q.audience !== aud) return false;
        if (diff && diff !== 'all' && q.difficulty !== diff) return false;
        if (req3 && q.options.length < 4) return false;
        return true;
      });
    }

    function next(extra) {
      const optsN = extra || {};
      let pool = getFilteredPool({ requireThreeRealOptions: optsN.requireThreeRealOptions });
      if (!pool.length) pool = getBank().slice();

      let unused = pool.filter((q) => !usedIds.has(q.id));
      if (!unused.length) {
        usedIds.clear();
        unused = pool.slice();
      }

      let candidates = unused;
      if (optsN.preferDifficulty && optsN.preferDifficulty !== 'all') {
        const pref = unused.filter((q) => q.difficulty === optsN.preferDifficulty);
        if (pref.length) candidates = pref;
      }

      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      if (picked) usedIds.add(picked.id);
      return picked ? shuffleQuestionOptions(picked) : picked;
    }

    function record(q, chosenIndex, rouletteRes) {
      if (!q) return null;
      const isIdk = chosenIndex === q.idkIndex;
      const isRight = !isIdk && chosenIndex === q.answer;
      const isWrong = !isIdk && !isRight;
      const outcome = isIdk ? 'idk' : (isRight ? 'right' : 'wrong');

      if (isRight) {
        rightList.push(q);
        streak += 1;
        if (streak > maxStreak) maxStreak = streak;
      } else if (isWrong) {
        wrongList.push(q);
        streak = 0;
      } else {
        idkList.push(q);
        if (rouletteRes && rouletteRes.kind === 'buff') buffCount += 1;
        else if (rouletteRes && rouletteRes.kind === 'penalty') penaltyCount += 1;
        else if (rouletteRes && rouletteRes.kind === 'neutral') neutralCount += 1;
      }

      const rec = { q, chosenIndex, outcome, isRight, isWrong, isIdk, roulette: rouletteRes || null };
      history.push(rec);
      recordCumulative(q.id, outcome);
      return Object.assign(rec, { difficultyMeta: getDifficultyMeta(q.difficulty) });
    }

    function recordRouletteOutcome(kind) {
      if (kind === 'buff') buffCount += 1;
      else if (kind === 'penalty') penaltyCount += 1;
      else neutralCount += 1;
    }

    function getStats() {
      const total = history.length;
      const right = rightList.length;
      const wrong = wrongList.length;
      const idk = idkList.length;
      const accuracy = total > 0 ? Math.round((right / total) * 100) : 0;
      const allIdk = total > 0 && idk === total;
      const base = {
        total, right, wrong, idk, accuracy, allIdk,
        lowSample: total < MIN_SAMPLE_FOR_RATING && !allIdk,
        minSample: MIN_SAMPLE_FOR_RATING,
        streak, maxStreak, buffCount, neutralCount, penaltyCount,
        rightList: rightList.slice(),
        wrongList: wrongList.slice(),
        idkList: idkList.slice(),
        history: history.slice(),
      };
      base.tier = computeTier(base);
      base.storyLines = buildStoryLines(base);
      return base;
    }

    function reset(newCfg) {
      if (newCfg) Object.assign(cfg, newCfg);
      usedIds = new Set();
      history = [];
      rightList = [];
      wrongList = [];
      idkList = [];
      streak = 0;
      maxStreak = 0;
      buffCount = 0;
      neutralCount = 0;
      penaltyCount = 0;
    }

    return {
      cfg,
      next,
      record,
      recordRouletteOutcome,
      getStats,
      reset,
      getPoolSize: (extra) => getFilteredPool(extra).length,
    };
  }

  /* --------------------------------------------------------------------------
   * Visible Random Roulette for Option D ("我不知道 / 谁在乎")
   * -------------------------------------------------------------------------- */
  function pickRouletteKind() {
    const r = Math.random();
    if (r < 0.38) return 'buff';
    if (r < 0.68) return 'neutral';
    return 'penalty';
  }

  function rollRoulette(opts) {
    const cfg = opts || {};
    const effects = {
      buff:    Object.assign({}, DEFAULT_ROULETTE_EFFECTS.buff,    cfg.gameEffects && cfg.gameEffects.buff),
      neutral: Object.assign({}, DEFAULT_ROULETTE_EFFECTS.neutral, cfg.gameEffects && cfg.gameEffects.neutral),
      penalty: Object.assign({}, DEFAULT_ROULETTE_EFFECTS.penalty, cfg.gameEffects && cfg.gameEffects.penalty),
    };
    const kind = cfg.forceKind || pickRouletteKind();
    const chosen = effects[kind];
    const result = { kind, title: chosen.title, desc: chosen.desc };

    // Remove any lingering roulette overlay
    document.querySelectorAll('.ljq-roulette-backdrop').forEach((el) => el.remove());

    const backdrop = document.createElement('div');
    backdrop.className = 'ljq-roulette-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.innerHTML = `
      <div class="ljq-roulette-card">
        <div class="ljq-roulette-kicker">WHO CARES ROULETTE · 随机命运轮盘</div>
        <h3 class="ljq-roulette-title">🎲 你选了「我不知道 / 谁在乎」…</h3>
        <div class="ljq-roulette-slots">
          <div class="ljq-roulette-slot" data-slot="buff">
            <span class="slot-ico">✨</span>
            <span class="slot-name">意外变强</span>
          </div>
          <div class="ljq-roulette-slot" data-slot="neutral">
            <span class="slot-ico">🌀</span>
            <span class="slot-name">无事发生</span>
          </div>
          <div class="ljq-roulette-slot" data-slot="penalty">
            <span class="slot-ico">💥</span>
            <span class="slot-name">整活惩罚</span>
          </div>
        </div>
        <div class="ljq-roulette-result" data-res-box>
          <strong>命运齿轮转动中…</strong>
          <span>可能顺风变强、可能风平浪静、也可能被蓝猫拍一巴掌！</span>
        </div>
        <button type="button" class="ljq-roulette-btn" data-ok-btn disabled>命运判定中…</button>
      </div>
    `;
    document.body.appendChild(backdrop);

    const slots = ['buff', 'neutral', 'penalty'].map((k) => backdrop.querySelector(`[data-slot="${k}"]`));
    const resBox = backdrop.querySelector('[data-res-box]');
    const okBtn = backdrop.querySelector('[data-ok-btn]');

    const targetIdx = kind === 'buff' ? 0 : (kind === 'neutral' ? 1 : 2);
    const totalTicks = 9 + targetIdx; // lands squarely on targetIdx!
    let step = 0;
    let finished = false;
    let autoTimer = null;

    function closeNow() {
      if (autoTimer) clearTimeout(autoTimer);
      backdrop.remove();
      if (typeof cfg.onComplete === 'function') cfg.onComplete(result);
    }

    const tick = () => {
      slots.forEach((s) => s.classList.remove('is-active'));
      const curIdx = step % 3;
      slots[curIdx].classList.add('is-active');
      beep(380 + curIdx * 95 + step * 18, 0.055, 'triangle', 0.05);
      step += 1;
      if (step <= totalTicks) {
        const delay = 55 + Math.floor(step * 10);
        setTimeout(tick, delay);
      } else {
        finished = true;
        slots.forEach((s) => s.classList.remove('is-active'));
        slots[targetIdx].classList.add(`is-winner-${kind}`);
        resBox.classList.add(`res-${kind}`);
        const badge = kind === 'buff' ? '✨ 随机增益触发' : (kind === 'neutral' ? '🌀 随机平局触发' : '💥 随机惩罚触发');
        resBox.innerHTML = `<strong>${badge} · ${escapeHtml(result.title)}</strong><span>${escapeHtml(result.desc)}</span>`;
        if (kind === 'buff') { beep(660, 0.12, 'sine', 0.08); setTimeout(() => beep(880, 0.18, 'sine', 0.08), 90); }
        else if (kind === 'neutral') { beep(440, 0.14, 'triangle', 0.06); }
        else { beep(240, 0.16, 'sawtooth', 0.07); setTimeout(() => beep(175, 0.22, 'sawtooth', 0.06), 110); }
        okBtn.disabled = false;
        okBtn.textContent = '收下命运结果 · 继续 →';
        okBtn.focus();
        if (cfg.autoCloseMs && cfg.autoCloseMs > 0) {
          autoTimer = setTimeout(closeNow, cfg.autoCloseMs);
        }
      }
    };

    okBtn.addEventListener('click', () => { if (finished) closeNow(); });
    backdrop.addEventListener('click', (e) => { if (finished && e.target === backdrop) closeNow(); });
    setTimeout(tick, 70);
    return result;
  }

  function rollRouletteAsync(opts) {
    return new Promise((resolve) => {
      rollRoulette(Object.assign({}, opts, { onComplete: (res) => resolve(res) }));
    });
  }

  /* --------------------------------------------------------------------------
   * Real Local Records (localStorage ONLY — ZERO fabricated global percentiles!)
   * -------------------------------------------------------------------------- */
  function readAllRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveRecord(bucketKey, entry) {
    if (!bucketKey) return { list: [], rank: 1, totalRuns: 1 };
    const all = readAllRecords();
    const bucket = all[bucketKey] || { runsCount: 0, list: [] };
    bucket.runsCount = (bucket.runsCount || 0) + 1;
    const rec = Object.assign({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ts: Date.now(),
      accuracy: 0,
      right: 0,
      total: 0,
      score: 0,
      title: '',
      tag: '',
    }, entry || {});
    bucket.list = (bucket.list || []).concat([rec]);
    bucket.list.sort((a, b) => {
      if ((b.accuracy || 0) !== (a.accuracy || 0)) return (b.accuracy || 0) - (a.accuracy || 0);
      if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      return (b.ts || 0) - (a.ts || 0);
    });
    const rank = bucket.list.findIndex((x) => x.id === rec.id) + 1;
    bucket.list = bucket.list.slice(0, 8);
    all[bucketKey] = bucket;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(all)); } catch {}
    return { list: bucket.list, rank: rank || 1, totalRuns: bucket.runsCount, currentId: rec.id };
  }

  function getRecords(bucketKey) {
    const all = readAllRecords();
    const bucket = all[bucketKey] || { runsCount: 0, list: [] };
    return { list: bucket.list || [], totalRuns: bucket.runsCount || 0 };
  }

  /* --------------------------------------------------------------------------
   * High-DPI Torn-Paper White & Yellow Share Card PNG Generator (1080 x 1440)
   * -------------------------------------------------------------------------- */
  function wrapCanvasText(ctx, text, maxWidth) {
    const chars = Array.from(String(text || ''));
    const lines = [];
    let cur = '';
    for (const ch of chars) {
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      const test = cur + ch;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = ch;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawTornPaperShape(ctx, x, y, w, h) {
    ctx.beginPath();
    // Top serrated edge
    const teeth = 36;
    const step = w / teeth;
    ctx.moveTo(x, y + 18);
    for (let i = 0; i < teeth; i++) {
      const tx = x + i * step + step * 0.5;
      const ty = y + (i % 2 === 0 ? 4 : 18) + Math.sin(i * 2.3) * 4;
      ctx.lineTo(tx, ty);
      ctx.lineTo(x + (i + 1) * step, y + 16 + Math.cos(i * 1.9) * 3);
    }
    ctx.lineTo(x + w, y + h - 18);
    // Bottom serrated edge
    for (let i = teeth; i > 0; i--) {
      const tx = x + (i - 0.5) * step;
      const ty = y + h - (i % 2 === 0 ? 4 : 18) - Math.sin(i * 2.7) * 4;
      ctx.lineTo(tx, ty);
      ctx.lineTo(x + (i - 1) * step, y + h - 16 - Math.cos(i * 1.7) * 3);
    }
    ctx.closePath();
  }

  function exportTornPaperPng(opts) {
    const stats = opts.stats || (opts.session ? opts.session.getStats() : { total: 0, right: 0, wrong: 0, idk: 0, accuracy: 0, allIdk: false, tier: computeTier({ total: 0 }), storyLines: [] });
    const tier = stats.tier || computeTier(stats);
    const W = 1080, H = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Warm desk backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0b2239');
    bgGrad.addColorStop(1, '#163554');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle paper tape & drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 22;
    drawTornPaperShape(ctx, 72, 74, W - 144, H - 148);
    ctx.fillStyle = '#fffdf7';
    ctx.fill();
    ctx.restore();

    // Subtle dot grid on paper
    ctx.save();
    drawTornPaperShape(ctx, 72, 74, W - 144, H - 148);
    ctx.clip();
    ctx.fillStyle = 'rgba(9, 37, 65, 0.045)';
    for (let gx = 96; gx < W - 80; gx += 32) {
      for (let gy = 104; gy < H - 90; gy += 32) {
        ctx.fillRect(gx, gy, 2.5, 2.5);
      }
    }

    // Yellow masking tape accent top center
    ctx.save();
    ctx.translate(W / 2, 102);
    ctx.rotate(-0.03);
    ctx.fillStyle = 'rgba(255, 206, 25, 0.72)';
    ctx.fillRect(-110, -22, 220, 44);
    ctx.restore();

    const left = 132;
    const contentW = W - 264;
    let cy = 186;

    // Game badge pill
    const gameLabel = opts.gameName || '阿蓝的游乐场';
    ctx.font = '800 26px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    const pillW = ctx.measureText(gameLabel).width + 48;
    ctx.fillStyle = '#092541';
    ctx.beginPath();
    ctx.roundRect(left, cy - 30, pillW, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#ffce19';
    ctx.fillText(gameLabel, left + 24, cy + 2);

    ctx.fillStyle = '#64748b';
    ctx.font = '800 22px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(tier.tag || 'JING TRIVIA', W - left, cy);
    ctx.textAlign = 'left';
    cy += 78;

    // Editorial headline
    ctx.fillStyle = '#092541';
    ctx.font = '900 40px Georgia, "Times New Roman", serif';
    ctx.fillText('HOW WELL DO', left, cy);
    cy += 48;
    ctx.fillText('YOU KNOW JING?', left, cy);
    cy += 126;

    // Giant Accuracy Number (honest raw ratio when sample < MIN_SAMPLE_FOR_RATING!)
    const isLow = Boolean(tier.lowSample);
    const bigText = stats.allIdk
      ? '🎲 100% 随缘'
      : (isLow ? `答对 ${stats.right} / ${stats.total} 题` : `${stats.accuracy}%`);
    ctx.fillStyle = '#092541';
    ctx.font = (stats.allIdk || isLow)
      ? '900 84px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
      : '900 132px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(bigText, left, cy);
    cy += 78;

    // Yellow Highlighter Marker Title
    ctx.font = '900 54px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    const titleW = Math.min(contentW, ctx.measureText(tier.title).width + 36);
    ctx.save();
    ctx.translate(left, cy - 12);
    ctx.rotate(-0.012);
    ctx.fillStyle = '#ffce19';
    ctx.fillRect(-8, -28, titleW, 44);
    ctx.restore();
    ctx.fillStyle = '#092541';
    ctx.fillText(tier.title, left + 6, cy);
    cy += 58;

    // Tier Copy
    ctx.fillStyle = '#334155';
    ctx.font = '600 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    const copyLines = wrapCanvasText(ctx, tier.copy, contentW);
    for (const l of copyLines) {
      ctx.fillText(l, left, cy);
      cy += 44;
    }

    // Dashed divider
    cy += 18;
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = 'rgba(9, 37, 65, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(left, cy);
    ctx.lineTo(W - left, cy);
    ctx.stroke();
    ctx.restore();
    cy += 44;

    // Optional snapshot image (Secret Garden painting / Sky Drift scene)
    if (opts.customSnapshotCanvas) {
      try {
        const snapH = 220;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(left, cy, contentW, snapH, 16);
        ctx.clip();
        ctx.drawImage(opts.customSnapshotCanvas, left, cy, contentW, snapH);
        ctx.restore();
        ctx.strokeStyle = '#092541';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(left, cy, contentW, snapH, 16);
        ctx.stroke();
        cy += snapH + 34;
      } catch {}
    }

    // Personalized Story Box
    const storyLines = (stats.storyLines && stats.storyLines.length) ? stats.storyLines : buildStoryLines(stats);
    ctx.font = '700 31px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    const wrappedStory = [];
    storyLines.slice(0, 2).forEach((p) => {
      wrapCanvasText(ctx, p, contentW - 44).forEach((l) => wrappedStory.push(l));
    });
    const boxH = Math.max(106, wrappedStory.length * 46 + 44);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(left, cy, contentW, boxH);
    ctx.fillStyle = '#ffce19';
    ctx.fillRect(left, cy, 10, boxH);
    ctx.fillStyle = '#0f172a';
    let sy = cy + 48;
    for (const l of wrappedStory) {
      ctx.fillText(l, left + 28, sy);
      sy += 46;
    }
    cy += boxH + 32;

    // Game Outcome Banner
    if (opts.outcomeLine) {
      ctx.font = '800 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      const outLines = wrapCanvasText(ctx, opts.outcomeLine, contentW - 48);
      const outH = outLines.length * 44 + 40;
      ctx.fillStyle = '#092541';
      ctx.beginPath();
      ctx.roundRect(left, cy, contentW, outH, 16);
      ctx.fill();
      ctx.fillStyle = '#fffdf7';
      let oy = cy + 46;
      for (const l of outLines) {
        ctx.fillText(l, left + 24, oy);
        oy += 44;
      }
      cy += outH + 30;
    }

    // Cute circular ink+yellow game stamp in upper-right corner (never overshadows score!)
    const stamp = getGameStamp(opts.stampKey || opts.gameId);
    ctx.save();
    ctx.translate(W - left - 62, 272);
    ctx.rotate(0.14);
    ctx.fillStyle = '#fff5c4';
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#092541';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255, 206, 25, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 47, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#092541';
    ctx.textAlign = 'center';
    ctx.font = '900 28px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(stamp.glyph || '★', 0, 4);
    ctx.font = '900 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(stamp.label || 'ARCHIVE', 0, 29);
    ctx.textAlign = 'left';
    ctx.restore();

    // Real Session Metrics Strip + Archive Exploration Progress
    const cumulPng = getCumulativeStats();
    const metricText = `本局答对 ${stats.right}/${stats.total} 题 · 不知道 ${stats.idk} 次 · 档案探索 ${cumulPng.seen}/${cumulPng.totalBank}`;
    ctx.fillStyle = '#475569';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(metricText, left, Math.min(cy + 16, H - 180));

    // Footer Signature
    ctx.fillStyle = '#092541';
    ctx.font = '900 34px Georgia, serif';
    ctx.fillText('liangjing.me', left, H - 122);
    ctx.fillStyle = '#64748b';
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.textAlign = 'right';
    const dStr = new Date().toISOString().slice(0, 10);
    ctx.fillText(`真实战绩纪念卡 · ${dStr}`, W - left, H - 122);
    ctx.textAlign = 'left';

    ctx.restore();

    const dataUrl = canvas.toDataURL('image/png');
    const filename = `liangjing-${opts.gameId || 'quiz'}-card.png`;
    canvas.__ljPngDataUrl = dataUrl;
    canvas.__ljPngFilename = filename;
    return canvas;
  }

  function downloadPngFile(dataUrl, filename) {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.download = filename || 'liangjing-card.png';
    a.href = dataUrl;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function showPngPreviewModal(opts) {
    const cfg = opts || {};
    const dataUrl = cfg.dataUrl || '';
    if (!dataUrl) return null;

    document.querySelectorAll('.ljq-png-preview-backdrop').forEach((el) => el.remove());

    const backdrop = document.createElement('div');
    backdrop.className = 'ljq-png-preview-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', cfg.title || '纪念卡成图预览');

    const hint = '📱 手机长按上方图片即可保存到相册 / 转发给朋友';
    backdrop.innerHTML = `
      <div class="ljq-png-preview-card">
        <div class="ljq-png-preview-kicker">${escapeHtml(cfg.title || '🖼️ 纪念卡成图预览')}</div>
        <p class="ljq-png-preview-hint">${hint}</p>
        <div class="ljq-png-preview-frame">
          <img class="ljq-png-preview-img" alt="${escapeHtml(cfg.alt || '纪念卡成图')}" />
        </div>
        <p class="ljq-png-preview-hint">${hint}</p>
        <div class="ljq-png-preview-actions">
          <button type="button" class="ljq-torn-btn ljq-torn-btn-ghost" data-png-dl>⬇️ 电脑保存 PNG 文件</button>
          <button type="button" class="ljq-torn-btn ljq-torn-btn-dark" data-png-back>✕ 返回</button>
        </div>
      </div>
    `;

    const img = backdrop.querySelector('.ljq-png-preview-img');
    img.src = dataUrl;

    const close = () => {
      backdrop.remove();
      if (typeof cfg.onClose === 'function') cfg.onClose();
    };

    backdrop.querySelector('[data-png-back]')?.addEventListener('click', close);
    backdrop.querySelector('[data-png-dl]')?.addEventListener('click', () => {
      downloadPngFile(dataUrl, cfg.filename || 'liangjing-card.png');
    });
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    document.body.appendChild(backdrop);
    return { close, el: backdrop, img };
  }

  function previewTornPaperPng(opts) {
    const canvas = exportTornPaperPng(opts || {});
    const dataUrl = canvas.__ljPngDataUrl || canvas.toDataURL('image/png');
    const filename = canvas.__ljPngFilename || `liangjing-${(opts && opts.gameId) || 'quiz'}-card.png`;
    showPngPreviewModal({
      dataUrl,
      filename,
      title: '🖼️ 纪念卡成图预览',
      alt: '撕纸纪念卡成图',
    });
    return { canvas, dataUrl, filename };
  }

  /* --------------------------------------------------------------------------
   * Torn-Paper Result Card HTML Builder + Modal Display
   * -------------------------------------------------------------------------- */
  const TORN_SVG_PATH = 'M0,16 L0,6 L14,12 L28,4 L44,11 L60,3 L76,12 L94,5 L110,11 L128,4 L144,12 L162,3 L178,10 L196,4 L214,12 L232,5 L248,11 L266,3 L284,12 L302,4 L320,11 L338,3 L356,12 L374,5 L392,11 L410,4 L428,12 L444,5 L460,11 L460,16 Z';

  function buildTornCardElement(opts, onClose) {
    // Ensure a live session exists so inline quick top-up can smoothly append remaining questions!
    let liveSession = opts.session || null;
    if (!liveSession && opts.stats) {
      liveSession = createSession({ gameId: opts.gameId, gameName: opts.gameName });
    }
    const wrap = document.createElement('div');
    wrap.className = 'ljq-torn-wrap';

    let savedOnce = false;
    let savedRecordInfo = null;
    let topUpActive = false;
    let currentTopUpQ = null;
    let topUpFeedback = null;

    const snapUrl = opts.customSnapshotCanvas
      ? (() => { try { return opts.customSnapshotCanvas.toDataURL('image/png'); } catch { return ''; } })()
      : '';

    function getCurrentStats() {
      if (opts.session) return opts.session.getStats();
      if (liveSession && liveSession.getStats().total > 0) return liveSession.getStats();
      return opts.stats || createSession().getStats();
    }

    function renderCard() {
      const stats = getCurrentStats();
      const tier = stats.tier || computeTier(stats);
      const isLow = Boolean(tier.lowSample);
      const needMore = Math.max(0, MIN_SAMPLE_FOR_RATING - (stats.total || 0));
      const storyLines = (stats.storyLines && stats.storyLines.length) ? stats.storyLines : buildStoryLines(stats);
      const cumul = getCumulativeStats();

      // Only record into official accuracy leaderboard once sample >= MIN_SAMPLE_FOR_RATING (or allIdk)
      if (opts.recordBucket && !savedOnce && (!isLow || opts.allowLowSampleRecord)) {
        savedOnce = true;
        savedRecordInfo = saveRecord(opts.recordBucket, {
          accuracy: stats.accuracy,
          right: stats.right,
          total: stats.total,
          score: opts.score != null ? opts.score : stats.right,
          title: tier.title,
          tag: opts.recordTag || '',
        });
      }

      const metrics = opts.extraMetrics && opts.extraMetrics.length && !topUpActive
        ? opts.extraMetrics.map((m) => (m.label === '答对题数' || m.label === '答题正确') ? { label: m.label, value: `${stats.right}/${stats.total}` } : m)
        : [
            { label: '答对题数', value: `${stats.right} / ${stats.total}` },
            { label: '不知道触发', value: `${stats.idk} 次` },
            { label: '最高连击', value: `${stats.maxStreak || 0} 连` },
          ];

      const samplePillHtml = stats.allIdk
        ? `<div class="ljq-sample-pill is-ok">🎲 本局 ${stats.total} 题全选随缘 · 态度坚定</div>`
        : (isLow
          ? `<div class="ljq-sample-pill is-low">⚠️ 样本偏小（${stats.total}/${MIN_SAMPLE_FOR_RATING} 题）· 暂不颁发百分比称号</div>`
          : `<div class="ljq-sample-pill is-ok">✓ ${stats.total >= 10 ? '正式认证样本' : '有效画像样本'} · 基于本局 ${stats.total} 题</div>`);

      const heroValueHtml = stats.allIdk
        ? `<span class="ljq-torn-pct is-idk">🎲 随缘</span>`
        : (isLow
          ? `<span class="ljq-torn-pct is-raw">${stats.right}/${stats.total} 题</span>`
          : `<span class="ljq-torn-pct">${stats.accuracy}%</span>`);

      let topUpHtml = '';
      if (isLow && liveSession && !topUpActive) {
        topUpHtml = `
          <div class="ljq-topup-banner">
            <p>本局只遇到了 <strong>${stats.total} 道题</strong>，直接算百分比太草率啦！顺手快答 <strong>${needMore} 道题</strong>，马上升级成带正式 % 与称号的完整撕纸卡：</p>
            <button type="button" class="ljq-topup-cta" data-start-topup>📝 顺手再补 ${needMore} 题，立即解锁正式了解度 % →</button>
          </div>
        `;
      } else if (topUpActive && currentTopUpQ) {
        const letters = ['A', 'B', 'C', 'D', 'E'];
        topUpHtml = `
          <div class="ljq-topup-panel">
            <div class="ljq-topup-head">
              <span>⚡ 快速补题（还差 ${needMore} 题解锁正式 %）</span>
              ${renderDiffPill(currentTopUpQ.difficulty)}
            </div>
            <p class="ljq-topup-q">${escapeHtml(currentTopUpQ.q)}</p>
            <div class="ljq-topup-opts">
              ${currentTopUpQ.options.map((opt, idx) => {
                const isIdkOpt = idx === currentTopUpQ.idkIndex;
                let cls = 'ljq-topup-opt';
                if (isIdkOpt) cls += ' ljq-idk-btn';
                if (topUpFeedback) {
                  if (idx === currentTopUpQ.answer) cls += ' is-right';
                  else if (idx === topUpFeedback.chosenIdx && !topUpFeedback.isRight && !topUpFeedback.isIdk) cls += ' is-wrong';
                }
                return `<button type="button" class="${cls}" data-topup-idx="${idx}" ${topUpFeedback ? 'disabled' : ''}>${letters[idx] || (idx + 1)}. ${escapeHtml(opt)}${isIdkOpt ? '<span class="ljq-idk-tag">🎲 随机命运</span>' : ''}</button>`;
              }).join('')}
            </div>
            ${topUpFeedback ? `
              <div class="ljq-topup-roast">
                <strong>${topUpFeedback.isRight ? '✅ 答对了！' : (topUpFeedback.isIdk ? '🎲 命运已判定！' : '❌ 答错啦！')}</strong>
                ${escapeHtml(currentTopUpQ.roast || `正确答案：${currentTopUpQ.options[currentTopUpQ.answer]}`)}
              </div>
              <button type="button" class="ljq-topup-cta" style="margin-top:9px" data-topup-next>${needMore <= 0 ? '✨ 样本凑齐！立刻揭晓正式了解度 % →' : `下一补题（还差 ${needMore} 题）→`}</button>
            ` : ''}
          </div>
        `;
      }

      const cumulHtml = cumul.seen > 0 ? `
        <div class="ljq-cumul-strip">
          <span>📚 阿蓝档案探索度：<strong>${cumul.seen} / ${cumul.totalBank} 条</strong></span>
          <span>已点亮 <strong>${cumul.explorePct}%</strong> 个人彩蛋</span>
        </div>
      ` : '';

      const stamp = getGameStamp(opts.stampKey || opts.gameId);
      const stampHtml = `
        <div class="ljq-game-stamp" title="${escapeHtml(stamp.label)}" aria-hidden="true">
          ${stamp.svg}
          <span>${escapeHtml(stamp.label)}</span>
        </div>
      `;

      const recordsHtml = savedRecordInfo ? `
        <div class="ljq-torn-records">
          <div class="ljq-torn-records-head">
            <span>📋 本机真实战绩榜（${escapeHtml(opts.recordBucketLabel || opts.gameName || '本模式')}）</span>
            <span>共录 ${savedRecordInfo.totalRuns} 局 · 本局第 ${savedRecordInfo.rank} 名</span>
          </div>
          <ol class="ljq-torn-records-list">
            ${savedRecordInfo.list.slice(0, 5).map((r, idx) => `
              <li class="${r.id === savedRecordInfo.currentId ? 'is-current' : ''}">
                <span>#${idx + 1} · ${escapeHtml(r.title || '挑战者')}${r.tag ? ` (${escapeHtml(r.tag)})` : ''}</span>
                <span>${r.accuracy}% · ${r.right}/${r.total}题</span>
              </li>
            `).join('')}
          </ol>
        </div>
      ` : '';

      wrap.innerHTML = `
        <svg class="ljq-torn-edge" viewBox="0 0 460 16" preserveAspectRatio="none" aria-hidden="true"><path d="${TORN_SVG_PATH}"/></svg>
        <div class="ljq-torn-paper">
          ${onClose ? '<button type="button" class="ljq-torn-close" data-close aria-label="关闭">✕</button>' : ''}
          <div class="ljq-torn-top-meta">
            <span class="ljq-torn-game-pill">${escapeHtml(opts.gameName || '阿蓝的游乐场')}</span>
            <span class="ljq-torn-tag">${escapeHtml(tier.tag)}</span>
          </div>
          <div class="ljq-torn-head-row">
            <div class="ljq-torn-head-left">
              <div class="ljq-torn-kicker">HOW WELL DO YOU KNOW JING?</div>
              ${samplePillHtml}
              <div class="ljq-torn-hero">
                ${heroValueHtml}
                <span class="ljq-torn-title-mark">${escapeHtml(tier.title)}</span>
              </div>
            </div>
            ${stampHtml}
          </div>
          <p class="ljq-torn-copy">${escapeHtml(tier.copy)}</p>

          ${topUpHtml}

          <hr class="ljq-torn-divider" />

          ${snapUrl && !topUpActive ? `<img class="ljq-torn-snap" src="${snapUrl}" alt="本局纪念画面" />` : ''}

          <div class="ljq-torn-story">
            ${storyLines.map((l) => `<p>${escapeHtml(l)}</p>`).join('')}
          </div>

          ${opts.outcomeLine ? `<div class="ljq-torn-outcome">${escapeHtml(opts.outcomeLine)}</div>` : ''}

          <div class="ljq-torn-metrics">
            ${metrics.slice(0, 3).map((m) => `
              <div class="ljq-torn-metric">
                <strong>${escapeHtml(m.value)}</strong>
                <span>${escapeHtml(m.label)}</span>
              </div>
            `).join('')}
          </div>

          ${cumulHtml}
          ${recordsHtml}

          <div class="ljq-torn-actions">
            <button type="button" class="ljq-torn-btn ljq-torn-btn-primary" data-download>📸 保存撕纸分享卡</button>
            ${typeof opts.onReplay === 'function' ? '<button type="button" class="ljq-torn-btn ljq-torn-btn-dark" data-replay>🔄 再来一局</button>' : ''}
            ${opts.extraAction ? `<button type="button" class="ljq-torn-btn ljq-torn-btn-ghost" data-extra>${escapeHtml(opts.extraAction.label)}</button>` : ''}
          </div>

          <div class="ljq-torn-foot">
            <strong>liangjing.me</strong>
            <span>满 ${MIN_SAMPLE_FOR_RATING} 题评定正式 % · 零虚构排行</span>
          </div>
        </div>
        <svg class="ljq-torn-edge ljq-torn-edge-bot" viewBox="0 0 460 16" preserveAspectRatio="none" aria-hidden="true"><path d="${TORN_SVG_PATH}"/></svg>
      `;

      wrap.querySelector('[data-start-topup]')?.addEventListener('click', () => {
        topUpActive = true;
        topUpFeedback = null;
        currentTopUpQ = liveSession.next();
        renderCard();
      });

      wrap.querySelectorAll('[data-topup-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (topUpFeedback || !currentTopUpQ) return;
          const idx = Number(btn.getAttribute('data-topup-idx'));
          if (idx === currentTopUpQ.idkIndex) {
            rollRoulette({
              gameEffects: {
                buff:    { title: '彩蛋幸运签！', desc: '坦诚相待，记入本局随缘签继续下一题！' },
                neutral: { title: '平和跳过',     desc: '风平浪静，记入样本继续补题！' },
                penalty: { title: '蓝猫记小本本', desc: '8.7kg 蓝猫记下了你这题没猜中，继续！' },
              },
              onComplete(res) {
                const rec = liveSession.record(currentTopUpQ, idx, res);
                topUpFeedback = { chosenIdx: idx, isRight: false, isIdk: true, rec };
                renderCard();
              },
            });
          } else {
            const rec = liveSession.record(currentTopUpQ, idx);
            topUpFeedback = { chosenIdx: idx, isRight: rec.isRight, isIdk: false, rec };
            renderCard();
          }
        });
      });

      wrap.querySelector('[data-topup-next]')?.addEventListener('click', () => {
        const curStats = getCurrentStats();
        if (curStats.total >= MIN_SAMPLE_FOR_RATING) {
          topUpActive = false;
          currentTopUpQ = null;
          topUpFeedback = null;
          renderCard();
        } else {
          topUpFeedback = null;
          currentTopUpQ = liveSession.next();
          renderCard();
        }
      });

      wrap.querySelector('[data-download]')?.addEventListener('click', (ev) => {
        const btn = ev.currentTarget;
        if (btn) {
          btn.disabled = true;
          btn.textContent = '正在生成纪念卡…';
        }
        requestAnimationFrame(() => {
          try {
            previewTornPaperPng(Object.assign({}, opts, { stats: getCurrentStats() }));
          } finally {
            if (btn) {
              btn.disabled = false;
              btn.textContent = '📸 保存撕纸分享卡';
            }
          }
        });
      });
      wrap.querySelector('[data-replay]')?.addEventListener('click', () => {
        if (onClose) onClose();
        opts.onReplay();
      });
      wrap.querySelector('[data-extra]')?.addEventListener('click', () => {
        if (onClose) onClose();
        if (opts.extraAction && typeof opts.extraAction.onClick === 'function') opts.extraAction.onClick();
      });
      wrap.querySelector('[data-close]')?.addEventListener('click', () => {
        if (onClose) onClose();
      });
    }

    renderCard();
    return wrap;
  }

  function showResultModal(opts) {
    document.querySelectorAll('.ljq-result-backdrop').forEach((el) => el.remove());
    const backdrop = document.createElement('div');
    backdrop.className = 'ljq-result-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    const close = () => {
      backdrop.remove();
      if (opts && typeof opts.onClose === 'function') opts.onClose();
    };
    const card = buildTornCardElement(opts || {}, close);
    backdrop.appendChild(card);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    document.body.appendChild(backdrop);
    return { close, el: backdrop };
  }

  function renderResultInline(container, opts) {
    if (!container) return null;
    container.innerHTML = '';
    container.classList.add('ljq-torn-inline');
    const card = buildTornCardElement(opts || {}, null);
    container.appendChild(card);
    return card;
  }

  window.LJQuizCore = {
    get BANK() { return getBank(); },
    MIN_SAMPLE_FOR_RATING,
    DIFFICULTY_META,
    AUDIENCE_META,
    SIGNATURE_EGGS,
    GAME_STAMPS,
    getSignatureEgg,
    getGameStamp,
    shuffleQuestionOptions,
    getDifficultyMeta,
    renderDiffPill,
    createSession,
    computeTier,
    buildStoryLines,
    getCumulativeStats,
    rollRoulette,
    rollRouletteAsync,
    saveRecord,
    getRecords,
    exportTornPaperPng,
    previewTornPaperPng,
    showPngPreviewModal,
    downloadPngFile,
    showResultModal,
    renderResultInline,
    escapeHtml,
    shuffle,
  };
})();
