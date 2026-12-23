(() => {
  const select = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];

  // --- 1. Hero paper edge & signature ink (runs immediately on first paint) ---
  const photo = select('.scene');
  function paper() {
    if (!photo || !photo.clientWidth || !photo.clientHeight) return;
    const canvas = document.createElement('canvas');
    const w = (canvas.width = 2400);
    const h = (canvas.height = Math.round((w * photo.clientHeight) / photo.clientWidth));
    const ctx = canvas.getContext('2d');
    let seed = 54;
    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647 - 0.5;
    }
    function edge(length, depth) {
      const points = new Float32Array(length).fill(depth);
      for (let step = 256; step >= 1; step /= 2) {
        let a = 0, b = random();
        for (let i = 0; i < length; i++) {
          if (i % step === 0) { a = b; b = random(); }
          points[i] += (a + ((b - a) * (i % step)) / step) * Math.pow(step, 0.54) * 1.12;
        }
      }
      for (let i = 27; i < length - 27; i++) {
        const taper = Math.min(1, (i - 27) / 25, (length - 27 - i) / 25);
        ctx.lineTo(i, Math.max(2, depth + (points[i] - depth) * taper));
      }
      ctx.translate(length, 0);
      ctx.rotate(Math.PI / 2);
    }
    edge(w, 21); edge(h, 16); edge(w, 21); edge(h, 16);
    ctx.closePath(); ctx.fill();
    photo.style.maskImage = 'url(' + canvas.toDataURL() + ')';
  }
  paper();
  let shape = photo && photo.clientHeight ? photo.clientWidth / photo.clientHeight : 0;
  if (photo) {
    new ResizeObserver(() => {
      if (!photo.clientWidth || !photo.clientHeight) return;
      const next = photo.clientWidth / photo.clientHeight;
      if (Math.abs(shape - next) > 0.02) { shape = next; paper(); }
    }).observe(photo);
  }

  function ink(selector, paths) {
    const el = select(selector);
    if (!el) return;
    const ctx = el.getContext('2d');
    ctx.fillStyle = '#ffce19';
    for (const path of paths) ctx.fill(new Path2D(path));
  }
  ink('.signature', [
    'M22 62 Q300 -5 738 25 Q1004 40 1081 74 Q854 46 628 48 Q300 44 38 94 L9 89 Z',
    'M114 88 Q324 44 640 55 Q382 64 130 104 L112 99 Z',
  ]);
  ink('.ticks', [
    'M18 97 Q22 39 52 5 Q69 0 75 14 L34 100 Q22 109 18 97Z',
    'M75 120 Q128 54 166 44 Q185 47 180 62 L86 132 Q70 138 75 120Z',
    'M111 158 Q164 138 191 147 Q203 159 189 166 L112 173Z',
  ]);

  function drawHint() {
    const canvas = select('.hint canvas');
    if (!canvas) return;
    const pen = canvas.getContext('2d');
    pen.clearRect(0, 0, 170, 110);
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    pen.lineWidth = 5;
    pen.strokeStyle = '#131821';
    pen.stroke(new Path2D('M158 12 Q135 85 18 77 M41 53 L12 77 L44 99'));
  }
  drawHint();

  const hintObserver = new IntersectionObserver(
    entries => {
      if (entries[0].isIntersecting) {
        select('.objects')?.classList.add('seen');
        hintObserver.disconnect();
      }
    },
    { threshold: 0.3 }
  );
  const objectsEl = select('.objects');
  if (objectsEl) hintObserver.observe(objectsEl);

  // --- 2. Core static metadata (lightweight; heavy JSONs are lazy-loaded) ---
  const content = {
    media: {
      hike: 'assets/10.webp',
      ath: 'assets/11.webp',
      fu: 'assets/12.webp',
      coast: 'assets/13.webp',
      la: 'assets/14.webp',
      live: 'assets/15.webp',
      hik: 'assets/16.webp',
    },
    films: {
      xin: 'assets/17.mp4',
      hz: 'assets/18.mp4',
      ath: 'assets/19.mp4',
      fu: 'assets/20.mp4',
    },
    land: null,
    places: [
      ['xin', '新疆', 'Xinjiang', 81.95, 43.05, '', 'hike', ''],
      ['ath', '雅典', 'Athens', 23.73, 37.98, '', 'ath', ''],
      ['fu', '福冈', 'Fukuoka', 130.4, 33.59, '', 'fu', ''],
      ['hz', '惠州', 'Huizhou', 114.7, 22.77, '', 'coast', ''],
      ['la', '洛杉矶', 'Los Angeles', -118.3, 34.12, '', 'la', ''],
      ['live', '卡尔加里', 'Calgary', -114.07, 51.05, '', 'live', ''],
    ],
    stories: [
      ['', '', '', '', '', '#career'],
      ['', '', '', '', '', '#now'],
      ['', '', '', '', '', 'film:xin'],
      ['', '', '', '', '', '#travel'],
      ['', '', '', '', '', '#now'],
      ['', '', '', '', '', 'city:live'],
      ['', '', '', '', '', '#about'],
    ],
  };

  for (const image of all('[data-image]')) {
    if (content.media[image.dataset.image]) image.src = content.media[image.dataset.image];
  }

  function gather() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT);
    const a = [];
    let x;
    while ((x = w.nextNode())) {
      if (x.data === 'unit') a.push({ n: x.nextSibling });
    }
    return a;
  }
  const units = gather();
  let lex = null;
  let english = new URLSearchParams(location.search).get('lang') === 'en';
  const tr = (a, b) => (english ? b : a);
  const word = k => (lex && lex[k] ? lex[k][tr('zh', 'en')] : '');

  const region = a =>
    tr(
      a,
      {
        中国内地: 'Mainland China',
        中国香港: 'Hong Kong',
        韩国: 'South Korea',
        美国: 'United States',
        日本: 'Japan',
        墨西哥: 'Mexico',
        加拿大: 'Canada',
        欧洲专利局: 'European Patent Office',
        马来西亚: 'Malaysia',
        澳大利亚: 'Australia',
        俄罗斯: 'Russia',
        乌克兰: 'Ukraine',
      }[a] || a
    );
  const roleName = r =>
    !r
      ? ''
      : tr(
          r,
          r.includes('唯一')
            ? 'Sole inventor'
            : r.replace(/第 (\d+) 位，共 (\d+) 位/, 'Inventor $1 of $2')
        );

  const pages = {
    career: ['career', '工作与专利 · 梁敬'],
    top: ['home', '梁敬 · Jing Liang'],
    now: ['home', '近况 · 梁敬'],
    works: ['archive', '作品集 · 梁敬'],
    tools: ['archive', 'AI 工具 · 梁敬'],
    travel: ['passport', '旅行足迹 · 梁敬'],
    about: ['profile', '关于梁敬 · Jing Liang'],
  };

  function localizedTitle() {
    const route = Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'top';
    document.title = tr(
      pages[route][1],
      ({
        career: 'Work and patents · ',
        top: '',
        works: 'Projects · ',
        tools: 'AI tools · ',
        travel: 'Postcards · ',
        now: 'Now · ',
        about: 'About ',
      }[route] || '') + 'Jing Liang'
    );
  }

  function richText(p, s) {
    if (!p || !s) return;
    p.replaceChildren();
    for (const part of s.split(/(\n|\||3GPP RAN2)/)) {
      if (part === '\n' || part === '|') {
        const br = document.createElement('br');
        if (part === '|') br.className = 'narrow';
        p.append(br);
      } else if (part === '3GPP RAN2') {
        const span = document.createElement('span');
        span.className = 'nowrap';
        span.textContent = part;
        p.append(span);
      } else {
        p.append(part);
      }
    }
  }

  // --- 3. Modal & Story/Work viewers ---
  const modal = select('dialog');
  const art = select('.art');
  const copy = select('.copy');
  const reader = select('.reading');
  const items = all('.item');
  let storyIndex = 0;

  function openDetail(storyMode, title, lines, visual, category, extraMeta = null) {
    modal.classList.toggle('story-mode', storyMode);
    reader.hidden = !storyMode;
    select('.category').textContent = category;
    select('#dialog-heading').textContent = title;
    const nodes = lines.filter(Boolean).map(line => {
      const paragraph = document.createElement('p');
      paragraph.textContent = line;
      return paragraph;
    });
    if (extraMeta) {
      if (extraMeta.promptText) {
        const pre = document.createElement('pre');
        pre.className = 'prompt-preview';
        pre.textContent = extraMeta.promptText;
        nodes.push(pre);
      }
      if (extraMeta.githubUrl || extraMeta.externalUrl || extraMeta.promptText) {
        const bar = document.createElement('div');
        bar.className = 'work-links';
        if (extraMeta.externalUrl) {
          const a = document.createElement('a');
          a.href = extraMeta.externalUrl;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = tr(extraMeta.externalLabelZh || '看完整版 ↗', extraMeta.externalLabelEn || 'Watch full version ↗');
          bar.append(a);
        }
        if (extraMeta.githubUrl) {
          const a = document.createElement('a');
          a.href = extraMeta.githubUrl;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = tr('去 GitHub 查看/下载 ↗', 'View on GitHub ↗');
          bar.append(a);
        }
        if (extraMeta.promptText) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'copy-prompt';
          btn.textContent = tr('复制提示词', 'Copy prompt');
          btn.onclick = async () => {
            try { await navigator.clipboard.writeText(extraMeta.promptText); } catch {}
            btn.textContent = tr('已复制', 'Copied');
            setTimeout(() => { btn.textContent = tr('复制提示词', 'Copy prompt'); }, 1800);
          };
          bar.append(btn);
        }
        nodes.push(bar);
      }
    }
    copy.replaceChildren(...nodes);
    art.replaceChildren(visual);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }

  function showStory(index) {
    if (!lex) return;
    storyIndex = index;
    const [category, title, one, two, action, target] = content.stories[index];
    const link = select('.reading a');
    link.textContent = action;
    link.href = target.startsWith('#') ? target : target.startsWith('film:') ? '#works' : '#travel';
    openDetail(true, title, [one, two], items[index].querySelector('img').cloneNode(), category);
  }
  items.forEach((button, index) => (button.onclick = () => showStory(index)));
  select('.another').onclick = () => showStory((storyIndex + 1) % items.length);
  select('.reading a').onclick = event => {
    const target = content.stories[storyIndex][5];
    if (target.startsWith('film:')) {
      event.preventDefault();
      const w = all('#archive .work').find(work => work.dataset.film === target.split(':')[1]);
      if (w) showWork(w);
      select('dialog .close').focus();
      return;
    }
    modal.close();
    if (target.startsWith('city:')) visit(target.split(':')[1]);
    if (target === '#now') select('.entries details').open = true;
  };

  function showWork(work) {
    let visual = work.querySelector('.cover').cloneNode(true);
    const key = work.dataset.film;
    if (key && content.films[key]) {
      visual = document.createElement('video');
      visual.controls = true;
      visual.muted = true;
      visual.playsInline = true;
      const img = work.querySelector('img');
      if (img) visual.poster = img.src;
      visual.src = content.films[key];
    }
    const extraMeta = work._extraMeta || null;
    const cat = extraMeta
      ? tr(extraMeta.categoryZh || '创作', extraMeta.categoryEn || 'Project')
      : key
        ? tr('旅行影像 · 无声片段', 'Travel film · Silent excerpt')
        : tr('AI 工具', 'AI tool');
    openDetail(false, work.querySelector('.name').textContent, [work.dataset.detail || ''], visual, cat, extraMeta);
    if (key && visual.play) visual.play().catch(() => {});
  }
  for (const work of all('.work')) work.onclick = () => showWork(work);

  modal.addEventListener('click', event => {
    if (event.target === modal || event.target.closest('.close')) modal.close();
  });
  modal.addEventListener('close', () => {
    if (!modal.open) {
      art.querySelector('video')?.pause();
      art.replaceChildren();
    }
  });

  // --- 4. Works filter + lazy-loaded extra works (data/works.json) ---
  let worksLoaded = false;
  let extraWorks = [];
  function getFilters() { return all('.filters button'); }
  function filter(category) {
    for (const button of getFilters()) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    }
    for (const work of all('#archive .work')) {
      work.hidden = category !== 'all' && work.dataset.type !== category;
    }
  }
  for (const button of getFilters()) button.onclick = () => filter(button.dataset.filter);

  function renderExtraWorks() {
    all('.extraWork').forEach(b => b.remove());
    let hasMaking = false;
    extraWorks.forEach((e, i) => {
      const type = e.type || 'images';
      if (type === 'making') hasMaking = true;
      const b = document.createElement('button');
      b.className = 'work extraWork';
      b.dataset.type = type;
      b.dataset.extra = '1';
      b.dataset.detail = tr(e.zh || '', e.en || e.zh || '');
      b._extraMeta = e;
      b.setAttribute('aria-haspopup', 'dialog');
      b.innerHTML = '<span class="cover"><img loading="lazy" alt=""></span><span class="caption"><span class="name"></span><small></small><span class="plus" aria-hidden="true"></span></span>';
      if (e.cover) b.querySelector('img').src = e.cover;
      b.querySelector('.name').textContent = tr(e.titleZh || e.title || '', e.titleEn || e.name || e.titleZh || '');
      b.querySelector('small').textContent = tr(e.subZh || (e.video ? '视频' : '创作'), e.subEn || (e.video ? 'Video' : 'Project'));
      if (e.video) {
        b.dataset.film = 'more' + i;
        content.films[b.dataset.film] = e.video;
        b.querySelector('.cover').insertAdjacentHTML('beforeend', '<i class="play" aria-hidden="true"></i>');
      }
      b.onclick = () => showWork(b);
      select('#archive .grid').append(b);
    });
    let makingBtn = select('[data-filter="making"]');
    if (hasMaking && !makingBtn) {
      makingBtn = document.createElement('button');
      makingBtn.setAttribute('aria-pressed', 'false');
      makingBtn.dataset.filter = 'making';
      makingBtn.onclick = () => filter('making');
      select('.filters').append(makingBtn);
    }
    if (makingBtn) makingBtn.textContent = tr('造物与随笔', 'Making & Notes');
    const active = getFilters().find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.filter || 'all';
    filter(active);
  }

  async function ensureWorks() {
    if (worksLoaded) return;
    worksLoaded = true;
    try {
      const res = await fetch('data/works.json');
      if (res.ok) {
        const data = await res.json();
        extraWorks = Array.isArray(data.items) ? data.items : [];
        if (extraWorks.length) renderExtraWorks();
      }
    } catch {}
  }

  // --- 5. Travel map (lazy-loaded data/world-land.json & data/travel.json) ---
  const narrow = matchMedia('(max-width:700px)');
  let worldLoaded = false;
  let travelData = { flights: { enabled: false }, places: [], visitedCities: [] };
  let currentPlace = 1;

  function drawWorld() {
    if (!content.land) return;
    const earth = select('#earth');
    if (!earth) return;
    const pen = earth.getContext('2d');
    const coast = new Path2D();
    for (const ring of content.land) {
      ring.forEach(([lon, lat], i) => {
        const x = ((lon + 175) / 355) * earth.width;
        const y = ((85 - lat) / 155) * earth.height;
        if (i === 0) coast.moveTo(x, y);
        else coast.lineTo(x, y);
      });
      coast.closePath();
    }
    pen.clearRect(0, 0, earth.width, earth.height);
    pen.save();
    pen.clip(coast);
    pen.fillStyle = '#a5c5de';
    const gap = narrow.matches ? 11 : 9;
    const dots = new Path2D();
    for (let y = 2; y < earth.height; y += gap) {
      for (let x = 3; x < earth.width; x += gap) {
        dots.moveTo(x + gap * 0.31, y);
        dots.arc(x, y, gap * 0.31, 0, Math.PI * 2);
      }
    }
    pen.fill(dots);
    pen.restore();
  }
  narrow.addEventListener('change', drawWorld);

  function renderFlightBar() {
    const bar = select('#flight-bar');
    if (!bar) return;
    const f = travelData.flights;
    if (!f || !f.enabled) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const km = Number(f.totalKm || 0);
    const laps = km ? (km / 40075).toFixed(1) : '0';
    const itemsHtml = [
      [km >= 10000 ? (km / 10000).toFixed(1) : String(km), km >= 10000 ? tr('万 km', '×10k km') : 'km', tr(`累计飞行里程（绕地球约 ${laps} 圈）`, `Distance flown (~${laps}× Earth)`)],
      [String(f.segments || 0), tr('次', ''), tr('航段总数', 'Flight segments')],
      [String(f.cities || 0), tr('城', ''), tr(f.countries ? `去过 ${f.countries} 个国家/地区` : '点亮城市', f.countries ? `${f.countries} countries & regions` : 'Cities visited')],
      [String(f.hours || 0), tr('小时', 'hrs'), tr('累计飞行时长', 'Hours in the air')],
    ];
    bar.innerHTML = itemsHtml
      .map(([val, unit, label]) => `<div class="flight-stat"><b>${val}${unit ? `<small>${unit}</small>` : ''}</b><span>${label}</span></div>`)
      .join('');
  }

  function renderVisitedPins() {
    all('.pin.visited').forEach(p => p.remove());
    for (const c of travelData.visitedCities || []) {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'pin visited';
      pin.style.left = ((c.lon + 175) / 355) * 100 + '%';
      pin.style.top = ((85 - c.lat) / 155) * 100 + '%';
      const label = tr(c.zh, c.en || c.zh) + (c.year ? ` · ${c.year}` : '');
      pin.dataset.tip = label;
      pin.setAttribute('aria-label', label);
      select('.world').append(pin);
    }
  }

  function visit(key, animate = true) {
    const entry = content.places.find(p => p[0] === key);
    if (!entry) return;
    currentPlace = content.places.indexOf(entry);
    const [id, name, en, , , caption, photoKey, alt] = entry;
    const picture = select('.post figure img');
    if (picture && content.media[photoKey]) {
      picture.src = content.media[photoKey];
      picture.alt = alt || name;
      picture.style.objectPosition = ['live', 'la', 'hz'].includes(id) ? '50% 0%' : '50% 42%';
    }
    select('.post figcaption b').textContent = en;
    select('.post figcaption span').textContent = tr(
      name,
      ['China', 'Greece', 'Japan', 'China', 'USA', 'Canada'][currentPlace] || name
    );
    select('.post p').textContent = caption;
    const footage = select('#archive [data-film="' + id + '"]');
    select('.watch').hidden = !footage;
    select('.watch').onclick = () => { if (footage) showWork(footage); };
    for (const button of all('[data-place]')) {
      button.setAttribute('aria-pressed', String(button.dataset.place === key));
    }
    if (animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      select('.post figure').animate(
        [{ opacity: 0.55, transform: 'translateY(9px) rotate(-2deg)' }, { opacity: 1, transform: 'translateY(0) rotate(4deg)' }],
        { duration: 320, easing: 'ease-out' }
      );
    }
  }
  for (const button of all('[data-place]')) button.onclick = () => visit(button.dataset.place);
  let touchStart = 0;
  select('.post').addEventListener('touchstart', e => (touchStart = e.touches[0].clientX), { passive: true });
  select('.post').addEventListener(
    'touchend',
    e => {
      const dx = e.changedTouches[0].clientX - touchStart;
      if (Math.abs(dx) < 40) return;
      const places = content.places;
      visit(places[(currentPlace + (dx < 0 ? 1 : -1) + places.length) % places.length][0]);
    },
    { passive: true }
  );
  select('.print')?.addEventListener('click', () => visit('xin', false));

  async function ensureWorld() {
    if (worldLoaded) return;
    worldLoaded = true;
    try {
      const [landRes, travelRes] = await Promise.all([
        fetch('data/world-land.json'),
        fetch('data/travel.json'),
      ]);
      if (landRes.ok) {
        content.land = await landRes.json();
        drawWorld();
      }
      if (travelRes.ok) {
        travelData = await travelRes.json();
        (travelData.places || []).forEach((e, i) => {
          const id = 'post' + i;
          content.media[id] = e.cover;
          content.places.push([id, e.city, e.name, e.lon, e.lat, tr(e.zh, e.en), id, tr(e.city, e.name)]);
          const pin = document.createElement('button');
          pin.className = 'pin';
          pin.dataset.place = id;
          pin.style.left = ((e.lon + 175) / 355) * 100 + '%';
          pin.style.top = ((85 - e.lat) / 155) * 100 + '%';
          pin.onclick = () => visit(id);
          select('.world').append(pin);
          const b = document.createElement('button');
          b.dataset.place = id;
          b.textContent = tr(e.city, e.name);
          b.onclick = () => visit(id);
          select('.stops').append(b);
        });
        renderFlightBar();
        renderVisitedPins();
      }
    } catch {}
  }

  // --- 6. Patents directory (lazy-loaded data/patents.json) ---
  let patentsLoaded = false;
  let db = [];
  let counts = new Map();
  let cap = 5;
  const input = select('#keyword');
  const area = select('#where');
  const rank = select('#credit');
  const out = select('#results');
  const more = select('#again');
  const panel = select('#patent-list');
  const toggle = select('#browse');
  const escapeHtml = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

  function patentLabel() {
    if (!toggle) return;
    toggle.textContent = panel.hidden
      ? tr('查阅专利目录 ＋', 'Browse patents ＋')
      : tr('收起专利目录 －', 'Close directory −');
  }

  function renderPatents() {
    if (!patentsLoaded || !out) return;
    const q = input.value.toLowerCase().trim();
    const filtered = db
      .map(f => {
        const group = [f.family, f.title, ...f.items.map(x => x.name || '')].join(' ').toLowerCase().includes(q);
        const itemsMatch = f.items.filter(
          x =>
            (!area.value || x.area === area.value) &&
            (!rank.value || (rank.value === 'first' ? /唯一|第 1 位/ : /唯一/).test(x.role || '')) &&
            (group || x.id.toLowerCase().includes(q))
        );
        return { ...f, items: itemsMatch };
      })
      .filter(f => f.items.length);
    const total = filtered.reduce((a, f) => a + f.items.length, 0);
    select('#total').textContent = english
      ? total
        ? filtered.length + (filtered.length === 1 ? ' family' : ' families') + ' · ' + total + (total === 1 ? ' grant' : ' grants')
        : 'No results. Try another search.'
      : total
        ? filtered.length + ' 个专利族 · ' + total + ' 件授权'
        : '没有匹配的专利，试试其他关键词';
    const expanded = new Set([...out.querySelectorAll('details[open]')].map(d => d.dataset.id));
    out.innerHTML = filtered
      .slice(0, cap)
      .map(f => {
        const name = english ? f.title : f.items.find(x => x.name)?.name || f.title;
        return (
          '<details data-id="' + f.family + '" ' + (filtered.length === 1 || expanded.has(f.family) ? 'open' : '') + '>' +
          '<summary><div>' + escapeHtml(name) + '<small>' + tr('专利族 ', 'Family ') + f.family + '　/　' + f.items.length + tr(' 件授权', f.items.length === 1 ? ' grant' : ' grants') + '</small></div></summary>' +
          f.items
            .map(
              x =>
                '<a target="_blank" rel="noopener noreferrer" href="' +
                escapeHtml(english ? x.url.replace(/\/zh$/, '/en') : x.url) +
                '"><span>' + escapeHtml(region(x.area)) + '</span><strong>' + escapeHtml(x.id) + ' ↗</strong><time>' + x.date + '</time><span>' + escapeHtml(roleName(x.role)) + '</span></a>'
            )
            .join('') +
          '</details>'
        );
      })
      .join('');
    more.hidden = filtered.length <= cap;
    const k = Math.min(5, Math.max(0, filtered.length - cap));
    more.textContent = tr('再看 ' + k + ' 族 ↓', 'Show ' + k + ' more ↓');
  }

  function refreshPatents() {
    if (!area) return;
    for (const opt of [...area.options].slice(1)) {
      opt.textContent = region(opt.value) + ' · ' + counts.get(opt.value);
    }
    patentLabel();
    renderPatents();
  }

  async function ensurePatents() {
    if (patentsLoaded) return;
    try {
      const res = await fetch('data/patents.json');
      if (!res.ok) return;
      db = await res.json();
      patentsLoaded = true;
      counts = new Map();
      for (const x of db.flatMap(f => f.items)) counts.set(x.area, 1 + (counts.get(x.area) || 0));
      for (const [a, n] of [...counts].sort((a, b) => b[1] - a[1])) {
        area.add(new Option(region(a) + ' · ' + n, a));
      }
      renderPatents();
    } catch {}
  }

  function updatePatents() { cap = 5; out.replaceChildren(); renderPatents(); }
  if (input) input.oninput = updatePatents;
  if (area) area.onchange = () => { if (area.value !== '中国内地') rank.value = ''; updatePatents(); };
  if (rank) rank.onchange = () => { if (rank.value) area.value = '中国内地'; updatePatents(); };
  select('#clear-patents')?.addEventListener('click', () => { rank.value = area.value = input.value = ''; updatePatents(); });
  if (more) {
    more.onclick = () => {
      const old = cap;
      cap += 5;
      renderPatents();
      out.children[old]?.querySelector('summary')?.focus({ preventScroll: true });
    };
  }
  if (toggle) {
    toggle.onclick = async () => {
      await ensurePatents();
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
      patentLabel();
      if (!panel.hidden) toggle.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
  }

  // --- 7. Language switching & copybook hydration ---
  function applyLanguage() {
    if (!lex) return;
    document.documentElement.lang = tr('zh-CN', 'en');
    const sw = select('#switch');
    sw.lang = tr('en', 'zh-CN');
    sw.textContent = tr('EN', '中文');
    sw.setAttribute('aria-label', tr('Switch to English', '切换到中文'));
    units.forEach(({ n }, i) => {
      n.data = word('t' + (i >= 19 && i <= 26 ? i + 16 : i)) + (i === 92 || i === 93 ? ' ' : '');
    });
    select('#hello').innerHTML = tr('你好，我是<span>梁敬</span>。', 'Hi, I’m <span>Jing</span>.');
    all('.story p').forEach((p, i) => richText(p, word('intro' + (i + 1))));
    richText(select('.worklead p'), word('lead'));
    all('#archive .work:not(.extraWork)').forEach((w, i) => (w.dataset.detail = word('w' + i)));
    all('#picks .work').forEach((w, i) => (w.dataset.detail = word('w' + (i + 2))));
    content.stories.forEach((s, i) => {
      for (let j = 0; j < 5; j++) s[j] = word('s' + i + j);
      items[i]?.setAttribute('aria-label', tr('读故事 · ', 'Read the story · ') + s[1]);
    });
    content.places.forEach((p, i) => {
      if (i < 6) {
        p[5] = word('p' + i);
        p[7] = word('alt' + i);
      } else {
        const extra = (travelData.places || [])[i - 6];
        if (extra) {
          p[5] = tr(extra.zh, extra.en);
          p[7] = tr(p[1], p[2]);
        }
      }
      const name = tr(p[1], p[2]);
      if (all('.stops button')[i]) all('.stops button')[i].textContent = name;
      if (all('.pin:not(.visited)')[i]) all('.pin:not(.visited)')[i].setAttribute('aria-label', name);
    });
    const labels = {
      nav: ['主导航', 'Main navigation'],
      '.objects': ['七件小物', 'Seven objects, seven stories'],
      '.filters': ['筛选作品', 'Filter projects'],
      '.world': ['世界地图，选择旅行地点', 'Choose a place on the map'],
      '.stops': ['选择旅行地点', 'Choose a destination'],
      '#keyword': ['查找专利', 'Find patents'],
      '#where': ['授权机构或地区', 'Patent office or jurisdiction'],
      '#credit': ['内地署名顺序', 'Inventor order in mainland China'],
      '.close': ['关闭', 'Close'],
      '.brand': ['梁敬 · 返回首页', 'Jing Liang · Home'],
    };
    for (const [key, v] of Object.entries(labels)) select(key)?.setAttribute('aria-label', tr(...v));
    if (input) input.placeholder = tr('搜索发明名称、授权号或专利族号', 'Title, patent number or family ID');
    if (photo) photo.alt = tr('蓝色灯光下，Jing Liang 坐在工作台前操作电脑', 'Jing Liang at a laptop in a blue-lit control room');
    const printImg = select('.print img');
    if (printImg) printImg.alt = tr('草地上的旅行者和远处的马群', 'A traveler walking toward horses on a grassy hillside');
    select('.back').textContent = select('#home').hidden ? tr('返回首页', 'Home') : tr('回到顶部', 'Back to top');
    const metaDesc = select('meta[name="description"]');
    if (metaDesc) {
      metaDesc.content = tr(
        '梁敬 Jing Liang，十年 vivo 5G/6G 通信工程师，产出 200+ 篇 3GPP 技术文稿与 155+ 全球授权专利；工作之外分享旅行影像、观点与 AI 实践。',
        'Jing Liang is a 5G/6G standards engineer at vivo with 200+ 3GPP technical contributions and 155+ global patents, sharing travel films, perspectives, and AI explorations.'
      );
    }
    const emailLabel = select('#email-label');
    const copyBtn = select('#copy-email');
    if (emailLabel) emailLabel.textContent = tr('邮箱', 'Email');
    if (copyBtn && !copyBtn.dataset.copied) {
      copyBtn.textContent = tr('复制', 'Copy');
      copyBtn.setAttribute('aria-label', tr('复制邮箱地址', 'Copy email address'));
    }
    if (extraWorks.length) renderExtraWorks();
    renderFlightBar();
    renderVisitedPins();
    localizedTitle();
    refreshPatents();
    visit(content.places[currentPlace]?.[0] || 'ath', false);
  }

  select('#switch').onclick = () => {
    english = !english;
    const url = new URL(location.href);
    url.searchParams.set('lang', tr('zh', 'en'));
    try { history.replaceState(null, '', url); } catch {}
    applyLanguage();
  };

  const copyBtn = select('#copy-email');
  if (copyBtn) {
    copyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText('hyrzlj@hotmail.com');
      } catch {
        const i = document.createElement('input');
        i.value = 'hyrzlj@hotmail.com';
        document.body.append(i);
        i.select();
        document.execCommand('copy');
        i.remove();
      }
      copyBtn.dataset.copied = '1';
      copyBtn.textContent = tr('已复制', 'Copied');
      clearTimeout(copyBtn._t);
      copyBtn._t = setTimeout(() => {
        delete copyBtn.dataset.copied;
        copyBtn.textContent = tr('复制', 'Copy');
      }, 1800);
    };
  }

  // --- 8. Hash navigation with on-demand data loading ---
  const brand = select('header .brand');
  const oldBrand = brand.innerHTML;
  function navigate() {
    if (modal.open) modal.close();
    const route = location.hash.slice(1);
    const [page] = Object.hasOwn(pages, route) ? pages[route] : pages.top;
    for (const main of all('main')) main.hidden = main.id !== page;
    for (const link of all('nav a')) {
      if (link.hash.slice(1) === (route === 'tools' ? 'works' : route)) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
    localizedTitle();
    brand.innerHTML = page === 'home' ? oldBrand : '<span class="star" aria-hidden="true">*</span><span class="brand-name">Jing Liang</span>';
    brand.setAttribute('aria-label', tr('梁敬 · 返回首页', 'Jing Liang · Home'));
    const back = select('.back');
    back.textContent = page === 'home' ? tr('回到顶部', 'Back to top') : tr('返回首页', 'Home');
    if (page === 'archive') {
      ensureWorks();
      filter(route === 'tools' ? 'tools' : 'all');
    }
    if (page === 'passport') ensureWorld();
    if (page === 'career') ensurePatents();
    if (page === 'home' && photo?.clientWidth) paper();
    if (route === 'now') select('#now').scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.hash && location.hash === link.hash && !event.defaultPrevented) {
      event.preventDefault();
      navigate();
    }
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', navigate);
  navigate();

  // Hydrate copybook JSON (preloaded in <head>)
  fetch('data/copybook.json')
    .then(r => r.json())
    .then(data => {
      lex = data;
      applyLanguage();
    })
    .catch(() => {});
})();
