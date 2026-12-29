/* ============================================================================
 * 梁敬 Jing Liang — 纯答题挑战 (Pure Quiz Mode)
 * Mounts automatically into #panel-pure-quiz using window.LJQuizCore
 * ============================================================================ */
(() => {
  'use strict';

  const PANEL_ID = 'panel-pure-quiz';
  const MUTE_KEY = 'lj_pure_quiz_mute_v1';
  const AUTO_KEY = 'lj_pure_quiz_auto_v1';

  const FILTERS = [
    {
      key: 'all',
      label: '全题库混战',
      tag: '全题库',
      desc: '覆盖全部已核验冷知识',
      audience: 'all',
      difficulty: 'all',
    },
    {
      key: 'casual',
      label: '初识 / 同事友好',
      tag: '初识友好',
      desc: '主页与日常就能猜出',
      audience: 'casual',
      difficulty: 'all',
    },
    {
      key: 'close',
      label: '熟人 / 铁粉硬核',
      tag: '熟人硬核',
      desc: '真朋友与深度考古专属',
      audience: 'close',
      difficulty: 'all',
    },
    {
      key: 'hard',
      label: '高难地狱挑战',
      tag: '高难地狱',
      desc: '全员 2× 高难硬骨头',
      audience: 'all',
      difficulty: 'hard',
    },
  ];

  const RECORD_BUCKETS = [
    { key: '10',  tabLabel: '10题',   bucketLabel: '10 题速测' },
    { key: '20',  tabLabel: '20题',   bucketLabel: '20 题进阶' },
    { key: '30',  tabLabel: '30题',   bucketLabel: '30 题硬核' },
    { key: 'all', tabLabel: '全题库', bucketLabel: '全题库大通关' },
  ];

  const LETTERS = ['A', 'B', 'C', 'D'];
  const BASE_POINTS = { easy: 100, medium: 140, hard: 200 };
  const ROULETTE_BUFF_POINTS = 120;
  const ROULETTE_PENALTY_POINTS = 60;

  let _audioCtx = null;

  function readBoolStorage(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      if (v === null) return fallback;
      return v === '1';
    } catch {
      return fallback;
    }
  }

  function writeBoolStorage(key, val) {
    try { localStorage.setItem(key, val ? '1' : '0'); } catch {}
  }

  function playTone(muted, freq, dur, type, vol, delayMs) {
    if (muted) return;
    const go = () => {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!_audioCtx) _audioCtx = new AC();
        if (_audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
        const osc = _audioCtx.createOscillator();
        const gain = _audioCtx.createGain();
        osc.type = type || 'sine';
        osc.frequency.value = freq;
        const now = _audioCtx.currentTime;
        gain.gain.setValueAtTime(vol || 0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + (dur || 0.11));
        osc.connect(gain);
        gain.connect(_audioCtx.destination);
        osc.start(now);
        osc.stop(now + (dur || 0.11));
      } catch {}
    };
    if (delayMs) setTimeout(go, delayMs);
    else go();
  }

  function mountPureQuiz() {
    const panel = document.getElementById(PANEL_ID);
    if (!panel || panel.dataset.pqMounted === '1') return;

    const Core = window.LJQuizCore;
    if (!Core) {
      panel.innerHTML = `
        <div class="pq-root">
          <div class="pq-sheet">
            <p style="margin:0;font-size:14px;color:#475569;">题库引擎 <code>LJQuizCore</code> 尚未就绪，请刷新页面重试。</p>
          </div>
        </div>
      `;
      return;
    }

    panel.dataset.pqMounted = '1';
    const esc = Core.escapeHtml;

    const state = {
      view: 'lobby', // 'lobby' | 'quiz' | 'end'
      filterKey: 'all',
      batchKey: '10', // '10' | '20' | '30' | 'all'
      recordsOpen: false,
      recordsTab: '10',
      muted: readBoolStorage(MUTE_KEY, false),
      autoAdvance: readBoolStorage(AUTO_KEY, false),

      // Active run state
      session: null,
      queue: [],
      qIndex: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      answered: false,
      roulettePending: false,
      backConfirmTimer: null,
      backConfirmArmed: false,
      autoTimer: null,
      lastDelta: null, // { text, pos }
      runBatchKey: '10',
      runBatchLabel: '10 题速测',
      runBucketLabel: '10 题速测',
      runFilter: FILTERS[0],

      // End screen review state
      reviewOpen: false,
      reviewFilter: 'all', // 'all' | 'wrong' | 'idk'
      lastStats: null,
    };

    const root = document.createElement('div');
    root.className = 'pq-root';
    panel.innerHTML = '';
    panel.appendChild(root);

    function getFilterObj(key) {
      return FILTERS.find((f) => f.key === key) || FILTERS[0];
    }

    function getPoolForFilter(filterObj) {
      const bank = Array.isArray(Core.BANK) ? Core.BANK : [];
      return bank.filter((q) => {
        if (filterObj.audience !== 'all' && q.audience !== filterObj.audience) return false;
        if (filterObj.difficulty !== 'all' && q.difficulty !== filterObj.difficulty) return false;
        return true;
      });
    }

    function getBatchOptions(poolSize) {
      const opts = [];
      if (poolSize > 10) {
        opts.push({ key: '10', count: 10, label: '10 题速测', bucketLabel: '10 题速测', sub: '约 1 分钟' });
      }
      if (poolSize > 20) {
        opts.push({ key: '20', count: 20, label: '20 题进阶', bucketLabel: '20 题进阶', sub: '约 2 分钟' });
      }
      if (poolSize > 30) {
        opts.push({ key: '30', count: 30, label: '30 题硬核', bucketLabel: '30 题硬核', sub: '深度摸底' });
      }
      opts.push({
        key: 'all',
        count: poolSize,
        label: `全部 ${poolSize} 题大通关`,
        bucketLabel: '全题库大通关',
        sub: poolSize >= 70 ? '满血全题库' : '刷完本池全部',
      });
      return opts;
    }

    function ensureValidBatch() {
      const poolSize = getPoolForFilter(getFilterObj(state.filterKey)).length;
      const opts = getBatchOptions(poolSize);
      if (!opts.some((o) => o.key === state.batchKey)) {
        state.batchKey = 'all';
      }
      return { poolSize, opts, current: opts.find((o) => o.key === state.batchKey) || opts[opts.length - 1] };
    }

    function clearTimers() {
      if (state.autoTimer) {
        clearTimeout(state.autoTimer);
        state.autoTimer = null;
      }
      if (state.backConfirmTimer) {
        clearTimeout(state.backConfirmTimer);
        state.backConfirmTimer = null;
      }
      state.backConfirmArmed = false;
    }

    function getAggregateRecordsMeta() {
      let totalRuns = 0;
      let bestAcc = null;
      const byBucket = {};
      for (const b of RECORD_BUCKETS) {
        const rec = Core.getRecords(`pure-quiz-${b.key}`);
        byBucket[b.key] = rec;
        totalRuns += rec.totalRuns || 0;
        if (rec.list && rec.list.length) {
          const topAcc = rec.list[0].accuracy;
          if (bestAcc === null || topAcc > bestAcc) bestAcc = topAcc;
        }
      }
      return { totalRuns, bestAcc, byBucket };
    }

    function formatRecTime(ts) {
      if (!ts) return '';
      try {
        const d = new Date(ts);
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${mm}/${dd}`;
      } catch {
        return '';
      }
    }

    /* ------------------------------------------------------------------------
     * VIEW 1: LOBBY / SETUP
     * ------------------------------------------------------------------------ */
    function renderLobby() {
      clearTimers();
      state.view = 'lobby';
      const curFilter = getFilterObj(state.filterKey);
      const { poolSize, opts: batchOpts, current: curBatch } = ensureValidBatch();
      const recMeta = getAggregateRecordsMeta();
      const activeRec = recMeta.byBucket[state.recordsTab] || { list: [], totalRuns: 0 };

      const filterHtml = FILTERS.map((f) => {
        const count = getPoolForFilter(f).length;
        const active = f.key === state.filterKey;
        return `
          <button type="button" class="pq-filter-pill ${active ? 'is-active' : ''}" data-pq-filter="${esc(f.key)}" aria-pressed="${active}">
            <span class="pq-fp-main">${esc(f.label)} (${count}题)</span>
            <span class="pq-fp-desc">${esc(f.desc)}</span>
          </button>
        `;
      }).join('');

      const batchHtml = batchOpts.map((b) => {
        const active = b.key === curBatch.key;
        return `
          <button type="button" class="pq-batch-btn ${active ? 'is-active' : ''}" data-pq-batch="${esc(b.key)}" aria-pressed="${active}">
            <strong>${esc(b.label)}</strong>
            <small>${esc(b.sub)}</small>
          </button>
        `;
      }).join('');

      const recSummaryText = recMeta.totalRuns > 0
        ? `共 ${recMeta.totalRuns} 局 · 最高 ${recMeta.bestAcc}%`
        : '暂无本机记录';

      const recTabsHtml = RECORD_BUCKETS.map((b) => {
        const runs = (recMeta.byBucket[b.key] && recMeta.byBucket[b.key].totalRuns) || 0;
        const active = b.key === state.recordsTab;
        return `
          <button type="button" class="pq-rec-tab ${active ? 'is-active' : ''}" data-pq-rectab="${esc(b.key)}">
            ${esc(b.tabLabel)}${runs > 0 ? ` (${runs})` : ''}
          </button>
        `;
      }).join('');

      const recListHtml = activeRec.list && activeRec.list.length
        ? `<ol class="pq-rec-list">
            ${activeRec.list.slice(0, 5).map((r, i) => `
              <li class="pq-rec-item">
                <div class="pq-rec-item-l">
                  <span class="pq-rec-rank">${i + 1}</span>
                  <span class="pq-rec-title">${esc(r.title || '挑战者')}</span>
                  ${r.tag ? `<span class="pq-rec-tag">${esc(r.tag)}</span>` : ''}
                </div>
                <div class="pq-rec-item-r">
                  <span class="pq-rec-acc">${r.accuracy}%</span>
                  <span class="pq-rec-sub">${r.right}/${r.total}题 · ${r.score}分${r.ts ? ` · ${formatRecTime(r.ts)}` : ''}</span>
                </div>
              </li>
            `).join('')}
          </ol>`
        : `<div class="pq-rec-empty">本机还没有「${esc((RECORD_BUCKETS.find((b) => b.key === state.recordsTab) || RECORD_BUCKETS[0]).bucketLabel)}」的完赛记录，来开第一局吧。</div>`;

      root.innerHTML = `
        <div class="pq-sheet">
          <div class="pq-lobby-head">
            <div>
              <span class="pq-kicker">PURE QUIZ · 无干扰纯答题挑战</span>
              <h2 class="pq-lobby-title"><span class="pq-title-mark">纯答题挑战</span></h2>
              <p class="pq-lobby-sub">直接开刷梁敬已核验个人题库，遇上不会的可以坦然选「我不知道 / 谁在乎」转随机命运轮盘。</p>
            </div>
          </div>

          <div class="pq-section-block">
            <div class="pq-section-label">
              <span>1. 选择题库范围</span>
              <span class="pq-section-hint">当前题池 ${poolSize} 题</span>
            </div>
            <div class="pq-filter-grid">${filterHtml}</div>
          </div>

          <div class="pq-section-block">
            <div class="pq-section-label">
              <span>2. 选择本局题量</span>
              <span class="pq-section-hint">随机不重复抽题</span>
            </div>
            <div class="pq-batch-grid">${batchHtml}</div>
          </div>

          <div class="pq-start-wrap">
            <button type="button" class="pq-start-btn" data-pq-start ${poolSize === 0 ? 'disabled' : ''}>
              📝 开始答题挑战 →
            </button>
            <div class="pq-start-meta">
              已选：<b>${esc(curFilter.label)}</b> · <b>${esc(curBatch.label)}</b>（初级 1× / 中级 1.4× / 高难 2×）
            </div>
          </div>

          <div class="pq-records-drawer ${state.recordsOpen ? 'is-open' : ''}" data-pq-rec-drawer>
            <button type="button" class="pq-records-toggle" data-pq-rec-toggle aria-expanded="${state.recordsOpen}">
              <span class="pq-rt-left">📋 本机分批真实战绩</span>
              <span class="pq-rt-right">
                <span>${esc(recSummaryText)}</span>
                <span class="pq-chevron" aria-hidden="true">▾</span>
              </span>
            </button>
            <div class="pq-records-body" ${state.recordsOpen ? '' : 'hidden'}>
              <div class="pq-rec-tabs" role="tablist" aria-label="按题量查看本机战绩">${recTabsHtml}</div>
              <div class="pq-rec-summary">
                <span>仅统计本机浏览器真实完赛记录</span>
                <span>该档已完赛 ${activeRec.totalRuns || 0} 局</span>
              </div>
              ${recListHtml}
            </div>
          </div>
        </div>
      `;

      root.querySelectorAll('[data-pq-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.filterKey = btn.dataset.pqFilter;
          ensureValidBatch();
          state.recordsTab = state.batchKey;
          renderLobby();
        });
      });

      root.querySelectorAll('[data-pq-batch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.batchKey = btn.dataset.pqBatch;
          state.recordsTab = state.batchKey;
          renderLobby();
        });
      });

      root.querySelector('[data-pq-start]')?.addEventListener('click', () => {
        startRun();
      });

      root.querySelector('[data-pq-rec-toggle]')?.addEventListener('click', () => {
        state.recordsOpen = !state.recordsOpen;
        renderLobby();
      });

      root.querySelectorAll('[data-pq-rectab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.recordsTab = btn.dataset.pqRectab;
          renderLobby();
        });
      });
    }

    /* ------------------------------------------------------------------------
     * VIEW 2: ACTIVE QUIZ
     * ------------------------------------------------------------------------ */
    function startRun() {
      clearTimers();
      const curFilter = getFilterObj(state.filterKey);
      const { poolSize, current: curBatch } = ensureValidBatch();
      if (poolSize === 0) return;

      const session = Core.createSession({
        gameId: 'pure-quiz',
        gameName: `📝 纯答题挑战 · ${curBatch.label}`,
        audience: curFilter.audience,
        difficulty: curFilter.difficulty,
      });

      const targetCount = Math.min(curBatch.count, poolSize);
      const queue = [];
      for (let i = 0; i < targetCount; i++) {
        const q = session.next();
        if (q) queue.push(q);
      }
      if (!queue.length) return;

      state.view = 'quiz';
      state.session = session;
      state.queue = queue;
      state.qIndex = 0;
      state.score = 0;
      state.streak = 0;
      state.bestStreak = 0;
      state.answered = false;
      state.roulettePending = false;
      state.lastDelta = null;
      state.runBatchKey = curBatch.key;
      state.runBatchLabel = curBatch.label;
      state.runBucketLabel = curBatch.bucketLabel;
      state.runFilter = curFilter;
      state.reviewOpen = false;
      state.reviewFilter = 'all';
      state.lastStats = null;

      renderQuestion();
    }

    function getDiffStakeLabel(diff) {
      const m = Core.getDifficultyMeta(diff);
      const pts = BASE_POINTS[diff] || BASE_POINTS.medium;
      const multStr = Number.isInteger(m.mult) ? `${m.mult}×` : `${m.mult}×`;
      return `${multStr} · +${pts}分`;
    }

    function renderQuestion() {
      clearTimers();
      const q = state.queue[state.qIndex];
      if (!q) {
        renderEndScreen();
        return;
      }

      const total = state.queue.length;
      const displayNo = state.qIndex + 1;
      const progressPct = Math.round(((state.qIndex + (state.answered ? 1 : 0)) / total) * 100);
      const streakHot = state.streak >= 2;
      const diffPill = Core.renderDiffPill(q.difficulty);
      const stakeLabel = getDiffStakeLabel(q.difficulty);

      const optsHtml = q.options.map((optText, idx) => {
        const isIdk = idx === q.idkIndex;
        const letter = LETTERS[idx] || String(idx + 1);
        return `
          <button
            type="button"
            class="pq-opt-btn ${isIdk ? 'ljq-idk-btn' : ''}"
            data-pq-opt="${idx}"
          >
            <span class="pq-opt-key">${isIdk ? '🎲' : letter}</span>
            <span class="pq-opt-label">
              ${esc(optText)}${isIdk ? '<span class="ljq-idk-tag">🎲 随机命运</span>' : ''}
            </span>
            <span class="pq-opt-trail" data-pq-trail="${idx}"></span>
          </button>
        `;
      }).join('');

      root.innerHTML = `
        <div class="pq-sheet">
          <div class="pq-quiz-top">
            <div class="pq-top-left">
              <span class="pq-progress-text">第 ${displayNo} / ${total} 题</span>
              <span class="pq-hud-pill" data-pq-score-pill>
                ⭐ <span data-pq-score-val>${state.score}</span> 分
              </span>
              <span class="pq-hud-pill pq-streak-pill ${streakHot ? 'is-hot' : (state.streak === 0 ? 'is-cold' : '')}" data-pq-streak-pill>
                🔥 <span data-pq-streak-val>${state.streak}</span> 连击
              </span>
            </div>
            <div class="pq-top-right">
              <button type="button" class="pq-icon-btn" data-pq-mute title="${state.muted ? '开启提示音' : '静音提示音'}" aria-label="${state.muted ? '开启提示音' : '静音提示音'}">
                ${state.muted ? '🔇' : '🔊'}
              </button>
              <button type="button" class="pq-back-btn" data-pq-back>↩ 换题量</button>
            </div>
          </div>

          <div class="pq-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${displayNo}">
            <div class="pq-progress-fill" data-pq-bar style="width:${progressPct}%"></div>
          </div>

          <div class="pq-q-card">
            <div class="pq-q-meta">
              ${q.category ? `<span class="pq-cat-chip">${esc(q.category)}</span>` : ''}
              ${diffPill}
              <span class="pq-mult-chip">${esc(stakeLabel)}</span>
            </div>
            <h3 class="pq-q-text">${esc(q.q)}</h3>
            <div class="pq-options" role="group" aria-label="题目选项">${optsHtml}</div>

            <div class="pq-feedback" data-pq-feedback hidden></div>
          </div>

          <div class="pq-kbd-hint">快捷键：按 1-${q.options.length} 或 A-${LETTERS[q.options.length - 1] || 'D'} 作答 · 回车键下一题</div>
        </div>
      `;

      root.querySelectorAll('[data-pq-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.pqOpt);
          handleAnswer(idx);
        });
      });

      root.querySelector('[data-pq-mute]')?.addEventListener('click', (e) => {
        state.muted = !state.muted;
        writeBoolStorage(MUTE_KEY, state.muted);
        e.currentTarget.textContent = state.muted ? '🔇' : '🔊';
        e.currentTarget.title = state.muted ? '开启提示音' : '静音提示音';
        e.currentTarget.setAttribute('aria-label', e.currentTarget.title);
      });

      root.querySelector('[data-pq-back]')?.addEventListener('click', (e) => {
        if (state.roulettePending) return;
        const hasProgress = state.qIndex > 0 || state.answered;
        if (!hasProgress || state.backConfirmArmed) {
          renderLobby();
          return;
        }
        state.backConfirmArmed = true;
        const btn = e.currentTarget;
        btn.textContent = '再点确认返回';
        btn.classList.add('is-confirm');
        state.backConfirmTimer = setTimeout(() => {
          state.backConfirmArmed = false;
          if (btn.isConnected) {
            btn.textContent = '↩ 换题量';
            btn.classList.remove('is-confirm');
          }
        }, 3000);
      });
    }

    function updateHudAfterAnswer(deltaNum) {
      const scoreVal = root.querySelector('[data-pq-score-val]');
      const scorePill = root.querySelector('[data-pq-score-pill]');
      const streakVal = root.querySelector('[data-pq-streak-val]');
      const streakPill = root.querySelector('[data-pq-streak-pill]');
      const bar = root.querySelector('[data-pq-bar]');

      if (scoreVal) scoreVal.textContent = String(state.score);
      if (streakVal) streakVal.textContent = String(state.streak);
      if (streakPill) {
        streakPill.classList.toggle('is-hot', state.streak >= 2);
        streakPill.classList.toggle('is-cold', state.streak === 0);
        if (state.streak >= 2) {
          streakPill.classList.remove('is-pop');
          void streakPill.offsetWidth;
          streakPill.classList.add('is-pop');
        }
      }
      if (scorePill && deltaNum !== 0) {
        scorePill.classList.remove('is-pop');
        void scorePill.offsetWidth;
        scorePill.classList.add('is-pop');
        scorePill.querySelectorAll('.pq-score-delta').forEach((el) => el.remove());
        const badge = document.createElement('span');
        badge.className = `pq-score-delta ${deltaNum > 0 ? 'is-pos' : 'is-neg'}`;
        badge.textContent = deltaNum > 0 ? `+${deltaNum}` : `${deltaNum}`;
        scorePill.appendChild(badge);
        setTimeout(() => badge.remove(), 950);
      }
      if (bar) {
        const pct = Math.round(((state.qIndex + 1) / state.queue.length) * 100);
        bar.style.width = `${pct}%`;
      }
    }

    function revealFeedbackCard(cfg) {
      const fb = root.querySelector('[data-pq-feedback]');
      if (!fb) return;

      const isLast = state.qIndex >= state.queue.length - 1;
      const nextLabel = isLast ? '查看最终战绩与撕纸卡 →' : '下一题 →';

      fb.className = `pq-feedback ${cfg.cls}`;
      fb.hidden = false;
      fb.innerHTML = `
        <div class="pq-fb-head">
          <span class="pq-fb-verdict">${esc(cfg.verdict)}</span>
          <span class="pq-fb-points">${esc(cfg.pointsText)}</span>
        </div>
        ${cfg.answerLineHtml || ''}
        <p class="pq-fb-roast">💬 ${esc(cfg.roast)}</p>
        <div class="pq-fb-actions">
          <button type="button" class="pq-next-btn" data-pq-next>
            ${esc(nextLabel)}
            <span class="pq-next-auto-bar ${state.autoAdvance ? 'is-running' : ''}" data-pq-autobar></span>
          </button>
          <button type="button" class="pq-auto-toggle ${state.autoAdvance ? 'is-on' : ''}" data-pq-auto aria-pressed="${state.autoAdvance}">
            ${state.autoAdvance ? '⚡ 自动跳题：开' : '⚡ 自动跳题：关'}
          </button>
        </div>
      `;

      const nextBtn = fb.querySelector('[data-pq-next]');
      const autoBtn = fb.querySelector('[data-pq-auto]');
      const autoBar = fb.querySelector('[data-pq-autobar]');

      const scheduleAuto = () => {
        if (state.autoTimer) {
          clearTimeout(state.autoTimer);
          state.autoTimer = null;
        }
        if (state.autoAdvance) {
          if (autoBar) {
            autoBar.classList.remove('is-running');
            void autoBar.offsetWidth;
            autoBar.classList.add('is-running');
          }
          state.autoTimer = setTimeout(() => {
            goNextQuestion();
          }, 2200);
        } else if (autoBar) {
          autoBar.classList.remove('is-running');
        }
      };

      nextBtn?.addEventListener('click', () => goNextQuestion());
      autoBtn?.addEventListener('click', () => {
        state.autoAdvance = !state.autoAdvance;
        writeBoolStorage(AUTO_KEY, state.autoAdvance);
        autoBtn.classList.toggle('is-on', state.autoAdvance);
        autoBtn.setAttribute('aria-pressed', String(state.autoAdvance));
        autoBtn.textContent = state.autoAdvance ? '⚡ 自动跳题：开' : '⚡ 自动跳题：关';
        scheduleAuto();
      });

      scheduleAuto();
    }

    function handleAnswer(chosenIdx) {
      if (state.answered || state.roulettePending) return;
      const q = state.queue[state.qIndex];
      if (!q || chosenIdx < 0 || chosenIdx >= q.options.length) return;

      const optBtns = [...root.querySelectorAll('[data-pq-opt]')];
      optBtns.forEach((b) => { b.disabled = true; });

      // Option D ("我不知道 / 谁在乎") -> Visible Random Roulette!
      if (chosenIdx === q.idkIndex) {
        state.roulettePending = true;
        Core.rollRoulette({
          gameEffects: {
            buff: {
              title: '欧皇附体 · 白捡加分！',
              desc: '阿蓝觉得你很坦诚，赠送 +120 分并保住当前连击！',
            },
            neutral: {
              title: '风平浪静 · 优雅跳过',
              desc: '不加分也不扣分，坦然进入下一题。',
            },
            penalty: {
              title: '蓝猫拍桌 · 扣分警告！',
              desc: '8.7kg 蓝猫略表不满，扣除 60 分并打断连击！',
            },
          },
          onComplete(res) {
            state.roulettePending = false;
            if (state.view !== 'quiz') return;
            state.answered = true;

            state.session.record(q, chosenIdx, res);

            let delta = 0;
            let cls = 'fb-neutral';
            let verdict = '🌀 风平浪静 · 优雅跳过';
            let pointsText = '±0 分 · 保住连击';

            if (res && res.kind === 'buff') {
              delta = ROULETTE_BUFF_POINTS;
              state.score += delta;
              cls = 'fb-buff';
              verdict = `✨ ${res.title}`;
              pointsText = `+${delta} 分 · 连击保住`;
            } else if (res && res.kind === 'penalty') {
              const prevScore = state.score;
              state.score = Math.max(0, state.score - ROULETTE_PENALTY_POINTS);
              delta = state.score - prevScore;
              state.streak = 0;
              cls = 'fb-penalty';
              verdict = `💥 ${res.title}`;
              pointsText = prevScore < ROULETTE_PENALTY_POINTS
                ? `-${ROULETTE_PENALTY_POINTS} 分（保底 0 分）· 连击中断`
                : `-${ROULETTE_PENALTY_POINTS} 分 · 连击中断`;
            } else {
              cls = 'fb-neutral';
              verdict = `🌀 ${(res && res.title) || '风平浪静 · 优雅跳过'}`;
              pointsText = '±0 分 · 坦然过关';
            }

            // Style options calmly: highlight IDK choice + true answer
            optBtns.forEach((b, idx) => {
              const trail = b.querySelector(`[data-pq-trail="${idx}"]`);
              if (idx === q.answer) {
                b.classList.add('is-right');
                if (trail) trail.textContent = '✓ 正解';
              } else if (idx === chosenIdx) {
                b.classList.add(
                  res && res.kind === 'buff' ? 'is-idk-buff' :
                  res && res.kind === 'penalty' ? 'is-idk-penalty' : 'is-idk-neutral'
                );
                if (trail) trail.textContent = res && res.kind === 'buff' ? '✨ +120' : (res && res.kind === 'penalty' ? '💥 -60' : '🌀 跳过');
              } else {
                b.classList.add('is-dimmed');
              }
            });

            updateHudAfterAnswer(delta);
            revealFeedbackCard({
              cls,
              verdict,
              pointsText,
              answerLineHtml: `<div class="pq-fb-answer">顺手揭晓正解：<strong>${esc(q.options[q.answer])}</strong></div>`,
              roast: q.roast || q.fact || '又解锁一条关于阿蓝的新冷知识。',
            });
          },
        });
        return;
      }

      // Regular Option A/B/C
      state.answered = true;
      const rec = state.session.record(q, chosenIdx);
      const isRight = rec && rec.isRight;

      let delta = 0;
      if (isRight) {
        state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        const base = BASE_POINTS[q.difficulty] || BASE_POINTS.medium;
        const streakBonus = state.streak >= 2 ? Math.min((state.streak - 1) * 20, 100) : 0;
        delta = base + streakBonus;
        state.score += delta;

        playTone(state.muted, 587.3, 0.09, 'sine', 0.045, 0);
        playTone(state.muted, 880, 0.14, 'sine', 0.045, 75);

        optBtns.forEach((b, idx) => {
          const trail = b.querySelector(`[data-pq-trail="${idx}"]`);
          if (idx === chosenIdx) {
            b.classList.add('is-right');
            if (trail) trail.textContent = '✓ 答对';
          } else {
            b.classList.add('is-dimmed');
          }
        });

        updateHudAfterAnswer(delta);
        revealFeedbackCard({
          cls: 'fb-right',
          verdict: state.streak >= 3 ? `✓ 漂亮！已达 ${state.streak} 连击` : '✓ 回答正确！',
          pointsText: streakBonus > 0 ? `+${base} 基础 +${streakBonus} 连击` : `+${base} 分`,
          answerLineHtml: '',
          roast: q.roast || q.fact || '你对阿蓝确实有点了解。',
        });
      } else {
        state.streak = 0;
        playTone(state.muted, 260, 0.12, 'triangle', 0.045, 0);
        playTone(state.muted, 200, 0.16, 'triangle', 0.04, 90);

        optBtns.forEach((b, idx) => {
          const trail = b.querySelector(`[data-pq-trail="${idx}"]`);
          if (idx === q.answer) {
            b.classList.add('is-right');
            if (trail) trail.textContent = '✓ 正确答案';
          } else if (idx === chosenIdx) {
            b.classList.add('is-wrong');
            if (trail) trail.textContent = '✕ 猜偏了';
          } else {
            b.classList.add('is-dimmed');
          }
        });

        updateHudAfterAnswer(0);
        revealFeedbackCard({
          cls: 'fb-wrong',
          verdict: '✕ 差了一点点',
          pointsText: '+0 分 · 连击清零',
          answerLineHtml: `<div class="pq-fb-answer">正确答案：<strong>${esc(q.options[q.answer])}</strong></div>`,
          roast: q.roast || q.fact || '没关系，这条冷知识现在归你了。',
        });
      }
    }

    function ensureVisibleTop() {
      try {
        const rect = root.getBoundingClientRect();
        if (rect.top < 0) {
          root.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } catch {}
    }

    function goNextQuestion() {
      if (!state.answered || state.roulettePending) return;
      clearTimers();
      if (state.qIndex + 1 < state.queue.length) {
        state.qIndex += 1;
        state.answered = false;
        renderQuestion();
        ensureVisibleTop();
      } else {
        renderEndScreen();
        ensureVisibleTop();
      }
    }

    /* ------------------------------------------------------------------------
     * VIEW 3: END SCREEN (Torn-Paper Card + Collapsible Full Review)
     * ------------------------------------------------------------------------ */
    function renderEndScreen() {
      clearTimers();
      state.view = 'end';
      const stats = state.session ? Object.assign({}, state.session.getStats(), { maxStreak: state.bestStreak }) : null;
      state.lastStats = stats;

      if (!stats) {
        renderLobby();
        return;
      }

      const fLabel = state.runFilter.label;
      const bLabel = state.runBatchLabel;
      let outcomeLine = '';
      if (stats.allIdk) {
        outcomeLine = `已完成【${fLabel} · ${bLabel}】${stats.total} 题，全程交给命运轮盘，最终斩获 ${state.score} 分！`;
      } else if (stats.idk > 0) {
        outcomeLine = `【${fLabel}】${stats.total} 题挑战收官：总分 ${state.score} 分 · 答对 ${stats.right} 题 · 命运轮盘 ${stats.idk} 次（最高 ${state.bestStreak} 连击）`;
      } else {
        outcomeLine = `【${fLabel}】${stats.total} 题纯实力通关：总分 ${state.score} 分 · 命中 ${stats.right}/${stats.total} 题（最高 ${state.bestStreak} 连击）`;
      }

      const extraMetrics = stats.allIdk
        ? [
            { label: '最终得分', value: `${state.score} 分` },
            { label: '欧皇加分', value: `${stats.buffCount} 次` },
            { label: '蓝猫拍桌', value: `${stats.penaltyCount} 次` },
          ]
        : [
            { label: '最终得分', value: `${state.score} 分` },
            { label: '答对 / 总题', value: `${stats.right} / ${stats.total}` },
            { label: '最高连击', value: `${state.bestStreak} 连` },
          ];

      root.innerHTML = `
        <div class="pq-end-wrap">
          <div class="pq-result-slot" data-pq-result-slot></div>
          <div class="pq-review-box ${state.reviewOpen ? 'is-open' : ''}" data-pq-review-slot></div>
        </div>
      `;

      // Render Torn-Paper Card ONCE (so localStorage record is saved exactly once!)
      const resultSlot = root.querySelector('[data-pq-result-slot]');
      Core.renderResultInline(resultSlot, {
        session: state.session,
        stats,
        gameId: 'pure-quiz',
        gameName: `📝 纯答题挑战 · ${bLabel}`,
        outcomeLine,
        recordBucket: `pure-quiz-${state.runBatchKey}`,
        recordBucketLabel: state.runBucketLabel,
        recordTag: state.runFilter.tag,
        score: state.score,
        extraMetrics,
        onReplay: () => startRun(),
        extraAction: {
          label: '🔀 切换题量/难度',
          onClick: () => renderLobby(),
        },
      });

      renderReviewDrawer();
    }

    function renderReviewDrawer() {
      const box = root.querySelector('[data-pq-review-slot]');
      const stats = state.lastStats;
      if (!box || !stats) return;

      const history = stats.history || [];
      const wrongCount = stats.wrong || 0;
      const idkCount = stats.idk || 0;
      const rightCount = stats.right || 0;

      const filtered = history
        .map((item, idx) => ({ item, idx }))
        .filter(({ item }) => {
          if (state.reviewFilter === 'wrong') return item.isWrong;
          if (state.reviewFilter === 'idk') return item.isIdk;
          return true;
        });

      const listHtml = filtered.length
        ? filtered.map(({ item, idx }) => {
            const q = item.q;
            const trueOpt = q.options[q.answer];
            const pickedOpt = q.options[item.chosenIndex];
            let statusCls = 'st-right';
            let itemCls = 'rev-right';
            let statusText = '✓ 答对';
            let ansHtml = `<span class="ans-true">正解：${esc(trueOpt)}</span>`;

            if (item.isWrong) {
              statusCls = 'st-wrong';
              itemCls = 'rev-wrong';
              statusText = '✕ 猜错';
              ansHtml = `
                <span class="ans-picked-wrong">你选了：${esc(pickedOpt)}</span>
                <span class="ans-true">正解：${esc(trueOpt)}</span>
              `;
            } else if (item.isIdk) {
              statusCls = 'st-idk';
              itemCls = 'rev-idk';
              const rk = item.roulette && item.roulette.kind;
              statusText = rk === 'buff' ? '🎲 随缘 · 欧皇 +120' : (rk === 'penalty' ? '🎲 随缘 · 蓝猫 -60' : '🎲 随缘 · 跳过');
              ansHtml = `<span>交由命运轮盘</span><span class="ans-true">正解：${esc(trueOpt)}</span>`;
            }

            return `
              <article class="pq-rev-item ${itemCls}">
                <div class="pq-rev-top">
                  <div class="pq-rev-badges">
                    <span class="pq-rev-num">#${idx + 1}</span>
                    <span class="pq-rev-status ${statusCls}">${esc(statusText)}</span>
                    ${q.category ? `<span class="pq-rec-tag">${esc(q.category)}</span>` : ''}
                  </div>
                  ${Core.renderDiffPill(q.difficulty)}
                </div>
                <p class="pq-rev-q">${esc(q.q)}</p>
                <div class="pq-rev-ans">${ansHtml}</div>
                <p class="pq-rev-roast">💡 ${esc(q.roast || q.fact || '')}</p>
              </article>
            `;
          }).join('')
        : `<div class="pq-rec-empty">当前筛选分类下没有题目。</div>`;

      box.className = `pq-review-box ${state.reviewOpen ? 'is-open' : ''}`;
      box.innerHTML = `
        <button type="button" class="pq-review-toggle" data-pq-rev-toggle aria-expanded="${state.reviewOpen}">
          <span class="pq-rev-head-title">🔍 本局全题复盘 & 冷知识清单</span>
          <span class="pq-rev-head-right">
            <span>对 ${rightCount} · 错 ${wrongCount}${idkCount > 0 ? ` · 随缘 ${idkCount}` : ''}</span>
            <span class="pq-chevron" aria-hidden="true">▾</span>
          </span>
        </button>
        <div class="pq-review-body" ${state.reviewOpen ? '' : 'hidden'}>
          <div class="pq-rev-filters">
            <button type="button" class="pq-rev-filter-btn ${state.reviewFilter === 'all' ? 'is-active' : ''}" data-pq-rev-f="all">全部 (${history.length})</button>
            ${wrongCount > 0 ? `<button type="button" class="pq-rev-filter-btn ${state.reviewFilter === 'wrong' ? 'is-active' : ''}" data-pq-rev-f="wrong">只看错题 (${wrongCount})</button>` : ''}
            ${idkCount > 0 ? `<button type="button" class="pq-rev-filter-btn ${state.reviewFilter === 'idk' ? 'is-active' : ''}" data-pq-rev-f="idk">只看随缘 (${idkCount})</button>` : ''}
          </div>
          <div class="pq-rev-list">${listHtml}</div>
        </div>
      `;

      box.querySelector('[data-pq-rev-toggle]')?.addEventListener('click', () => {
        state.reviewOpen = !state.reviewOpen;
        renderReviewDrawer();
      });

      box.querySelectorAll('[data-pq-rev-f]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.reviewFilter = btn.dataset.pqRevF;
          renderReviewDrawer();
        });
      });
    }

    /* ------------------------------------------------------------------------
     * KEYBOARD SHORTCUTS & TAB-CHANGE LISTENER
     * ------------------------------------------------------------------------ */
    document.addEventListener('keydown', (e) => {
      if (panel.hidden || state.view !== 'quiz' || state.roulettePending) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('.ljq-roulette-backdrop')) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const q = state.queue[state.qIndex];
      if (!q) return;

      if (!state.answered) {
        let idx = -1;
        if (e.key >= '1' && e.key <= '4') {
          idx = Number(e.key) - 1;
        } else {
          const upper = String(e.key || '').toUpperCase();
          idx = LETTERS.indexOf(upper);
        }
        if (idx >= 0 && idx < q.options.length) {
          e.preventDefault();
          handleAnswer(idx);
        }
      } else if (e.key === 'Enter') {
        if (e.target && e.target.closest && e.target.closest('[data-pq-back], [data-pq-mute], [data-pq-auto]')) {
          return;
        }
        e.preventDefault();
        goNextQuestion();
      }
    });

    window.addEventListener('arcade-tab-change', (e) => {
      const tab = typeof e.detail === 'string' ? e.detail : (e.detail && e.detail.tab);
      if (tab === 'pure-quiz') {
        if (state.view === 'lobby') {
          renderLobby();
        }
      } else {
        // Pause auto-advance timer if user switches away mid-feedback
        if (state.autoTimer) {
          clearTimeout(state.autoTimer);
          state.autoTimer = null;
        }
      }
    });

    // Initial render
    renderLobby();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPureQuiz);
  } else {
    mountPureQuiz();
  }
})();
