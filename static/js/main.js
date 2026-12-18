/* =========================================================
   PEVA-Bench project page — interactions
   Each feature is a self-contained IIFE and checks for its DOM.
   Language: <html lang="zh-CN"> switches the strings below.
   ========================================================= */
document.documentElement.classList.remove('no-js');
const ZH = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
const T = (en, zh) => (ZH ? zh : en);
const BASE = document.body.dataset.base || '';   // '' on /, '../' on /zh/

/* ===== Data (from the paper) ===== */
const DOMAINS = [
  { key: 'print', name: T('Print Environment', '文字环境'), short: T('Print', '文字'), id: 'C003', form: T('Threshold', '数量阈值'),
    text: T('Children can see at least two pictures paired with corresponding print labels.', '幼儿能看到至少两幅配有对应文字标签的图片。'),
    ev: ['008', '018'], facts: [['008', T('plant pictures with word labels', '植物图片，配有文字标签')], ['018', T('captioned book-repair steps', '带文字说明的图书修补步骤')]], label: true },
  { key: 'books', name: T('Books and Reading', '图书与阅读'), short: T('Books', '图书'), id: 'C011', form: T('Threshold', '数量阈值'),
    text: T('Children can access all four book categories in the book area, with at least three books in each: picture books, science books, rhymes, and mathematics books.', '图书区内幼儿能取到全部四类图书（图画书、科学书、儿歌、数学书），每类至少三本。'),
    ev: ['017', '013'], facts: [['017', T('picture books, spines out', '图画书，书脊朝外')], ['013', T('picture books only', '只有图画书')]], label: false },
  { key: 'writing', name: T('Emergent Writing', '早期书写'), short: T('Writing', '书写'), id: 'C020', form: T('Conjunction', '多条件'),
    text: T('The classroom includes a designated emergent-writing area equipped with multiple writing materials.', '班级设有专门的书写区，并配有多种书写材料。'),
    ev: ['026a', '026b'], evLabel: ['026'], facts: [['026', T('a dedicated writing table', '一张专用书写桌')], ['026', T('markers, tape, tracing sheets', '马克笔、胶带、描红纸')]], label: true },
  { key: 'math', name: T('Mathematics', '数学'), short: T('Math', '数学'), id: 'C029', form: T('Presence', '是否存在'),
    text: T('Numerals are displayed alongside their corresponding quantities, such as the numeral 1 beside one object and 2 beside two objects.', '数字与对应数量一起呈现，例如数字 1 旁边放一个物品，数字 2 旁边放两个物品。'),
    ev: ['034a', '034b'], evLabel: ['034'], facts: [['034', T('numerals 1–10, dots beneath each', '数字 1–10，每个数字下方有对应圆点')], ['034', T('on a low, open shelf', '放在低矮的开放式柜子上')]], label: true },
  { key: 'natmat', name: T('Natural Materials', '自然材料'), short: T('Nat. mat.', '自然材料'), id: 'C035', form: T('Threshold', '数量阈值'),
    text: T('At least five categories of natural materials are visibly accessible to children indoors.', '室内至少有五类自然材料，幼儿看得到、拿得到。'),
    ev: ['007', '006'], facts: [['007', T('corn, beans, potatoes, shells', '玉米、豆子、土豆、贝壳')], ['006', T('sweet potato, roots, succulents', '红薯、根茎、多肉植物')]], label: true },
  { key: 'natsci', name: T('Natural Science', '自然科学'), short: T('Nat. sci.', '自然科学'), id: 'C040', form: T('Threshold', '数量阈值'),
    text: T('At least two science items, such as magnets or handheld magnifiers, are visibly accessible to children.', '至少有两件科学用品（如磁铁、手持放大镜），幼儿看得到、拿得到。'),
    ev: ['022', '023'], facts: [['022', T('magnifier, handheld microscopes', '放大镜、手持显微镜')], ['023', T('globe on an open shelf', '开放式柜子上的地球仪')]], label: true },
];

// Table 2 of the paper: accuracy (%) by domain + overall accuracy and Cohen's kappa
const LEADERBOARD = [
  ['GPT-5.5', 'c', 99.10, 91.67, 89.15, 93.45, 87.91, 78.94, 89.12, 0.777],
  ['GPT-5.6 Sol', 'c', 98.84, 90.99, 86.34, 92.18, 85.89, 76.94, 87.57, 0.745],
  ['Gemini 3.1 Pro', 'c', 98.97, 83.82, 86.53, 87.81, 81.86, 78.04, 85.36, 0.705],
  ['Claude Sonnet 5', 'c', 98.44, 86.59, 83.85, 88.54, 79.79, 76.22, 84.83, 0.694],
  ['Qwen3.8-Max', 'c', 98.44, 82.03, 88.80, 91.10, 85.62, 73.61, 85.42, 0.703],
  ['Qwen3.5-4B', 'o', 88.63, 70.64, 75.87, 81.61, 82.33, 73.45, 77.89, 0.547],
  ['Qwen3.5-9B', 'o', 92.38, 47.48, 74.71, 72.87, 74.57, 75.32, 72.20, 0.423],
  ['Qwen3.5-27B', 'o', 98.97, 51.84, 74.22, 87.60, 84.96, 76.61, 78.20, 0.548],
  ['Qwen3.5-35B', 'o', 98.71, 45.16, 74.03, 86.19, 83.57, 76.03, 76.48, 0.515],
  ['Qwen3.8-27B', 'o', 98.97, 77.13, 84.01, 86.47, 84.03, 77.84, 83.77, 0.668],
  ['Gemma4-E4B', 'o', 88.24, 69.09, 71.80, 77.94, 69.30, 61.18, 71.89, 0.455],
  ['Gemma4-12B', 'o', 98.58, 67.73, 76.65, 79.28, 77.67, 74.42, 78.00, 0.553],
  ['Gemma4-26B', 'o', 97.42, 65.31, 81.49, 85.62, 84.96, 73.58, 80.17, 0.599],
  ['Gemma4-31B', 'o', 95.87, 75.87, 83.43, 86.33, 86.36, 74.55, 82.51, 0.648],
  ['GLM-4.6V-Flash', 'o', 74.42, 64.83, 54.94, 52.43, 52.87, 60.08, 59.33, 0.201],
];

// Figure 3: Macro-F1 under input conditions (447 diagnostic instances)
// [model, family, full record, expert images, expert images+facts, expert facts, random images]
const ORACLE = [
  ['GPT-5.5', 'Commercial', 90.76, 94.24, 97.33, 90.46, 42.69],
  ['Gemini 3.1 Pro', 'Commercial', 88.21, 92.12, 94.17, 92.88, 37.69],
  ['Qwen3.8-Max', 'Commercial', 90.70, 92.15, 96.88, 92.28, 45.95],
  ['Qwen3.5-4B', 'Qwen', 65.68, 73.02, 90.21, 91.42, 44.42],
  ['Qwen3.5-9B', 'Qwen', 66.96, 68.34, 92.99, 91.10, 41.76],
  ['Qwen3.5-27B', 'Qwen', 87.01, 88.25, 95.23, 93.87, 40.14],
  ['Qwen3.5-35B', 'Qwen', 72.84, 83.22, 93.54, 89.34, 43.80],
  ['Qwen3.8-27B', 'Qwen', 86.97, 87.54, 95.46, 92.26, 41.06],
  ['Gemma4-E4B', 'Gemma', 66.90, 69.66, 89.53, 88.44, 49.01],
  ['Gemma4-12B', 'Gemma', 78.73, 88.25, 94.18, 93.82, 55.88],
  ['Gemma4-26B', 'Gemma', 84.47, 86.48, 94.52, 92.18, 42.17],
  ['Gemma4-31B', 'Gemma', 81.74, 90.87, 95.01, 94.06, 38.26],
  ['GLM-4.6V-Flash', 'GLM', 53.38, 73.40, 88.80, 85.83, 29.21],
];
const FAMILY_COLOR = { Commercial: '#257de0', Qwen: '#f47230', Gemma: '#00b894', GLM: '#c58a00' };
const FAMILY_NAME = { Commercial: T('Commercial', '商用模型'), Qwen: 'Qwen', Gemma: 'Gemma', GLM: 'GLM' };

// Figure 6: accuracy, direct full-image assessment vs PAJ (447 diagnostic instances)
const PAJ = [
  ['Qwen3.5-4B', 70.47, 72.26], ['Qwen3.5-9B', 72.93, 88.37], ['Qwen3.5-27B', 88.14, 93.51],
  ['Qwen3.5-35B', 76.96, 91.05], ['Qwen3.8-27B', 88.14, 90.38], ['Gemma4-E4B', 67.11, 65.55],
  ['Gemma4-12B', 81.88, 84.56], ['Gemma4-26B', 85.68, 85.91], ['Gemma4-31B', 82.10, 88.14],
  ['GLM-4.6V-Flash', 59.73, 68.46],
];

/* ===== Helpers ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const SVGNS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVGNS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}
const tooltip = (() => {
  const t = document.createElement('div');
  t.className = 'tooltip'; t.setAttribute('role', 'status');
  document.body.appendChild(t);
  return {
    show(html, x, y) {
      t.innerHTML = html; t.style.opacity = 1;
      const r = t.getBoundingClientRect();
      let left = x + 14, top = y + 14;
      if (left + r.width > innerWidth - 8) left = x - r.width - 14;
      if (top + r.height > innerHeight - 8) top = y - r.height - 14;
      t.style.left = left + 'px'; t.style.top = top + 'px';
    },
    hide() { t.style.opacity = 0; },
  };
})();

/* ===== Nav shadow & More Works ===== */
(function initNav() {
  const nav = $('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', scrollY > 10);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  const btn = $('#moreWorksBtn'), dd = $('#moreWorksDropdown');
  if (!btn || !dd) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = dd.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', (e) => {
    if (!dd.contains(e.target)) { dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
})();

/* ===== Reveal, counters, bars ===== */
(function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((n) => io.observe(n));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const n = en.target; cio.unobserve(n);
      const target = parseFloat(n.dataset.count), dec = +(n.dataset.dec || 0);
      const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (n.dataset.suffix || '');
      if (reduce) { n.textContent = fmt(target); return; }
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        n.textContent = fmt(target * e);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((n) => cio.observe(n));

  const bio = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      bio.unobserve(en.target);
      en.target.style.width = en.target.dataset.pct + '%';
    });
  }, { threshold: 0.3 });
  $$('.fill[data-pct]').forEach((n) => bio.observe(n));
})();

/* ===== Hero mosaic: classroom photos drift behind the title; a few "light up" as evidence ===== */
(function initHeroMosaic() {
  const box = $('#heroMosaic'); if (!box) return;
  const names = ['ev_006', 'ev_007', 'ev_008', 'ev_013', 'ev_017', 'ev_018', 'ev_022', 'ev_023', 'ev_026a', 'ev_026b', 'ev_034a', 'ev_034b',
    ...[1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53].map((i) => 'r' + String(i).padStart(2, '0'))];
  const colors = ['#3b82c4', '#e8a33c', '#e06a4e', '#4caf7a', '#9b6fc8', '#d4a843'];
  const build = () => {
    const N = 14 * 8;
    // deterministic shuffle so the layout is stable between visits
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const pool = names.slice().sort(() => rnd() - .5);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < N; i++) {
      const d = document.createElement('div'); d.className = 'mt';
      const img = document.createElement('img'); img.alt = ''; img.decoding = 'async';
      img.src = `${BASE}static/images/thumbs/${pool[i % pool.length]}.webp`;
      d.appendChild(img); frag.appendChild(d);
    }
    box.appendChild(frag);
    requestAnimationFrame(() => box.classList.add('ready'));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tiles = $$('.mt', box);
    // only light tiles that are roughly behind the visible hero
    const visible = () => {
      const hr = box.parentElement.getBoundingClientRect();
      return tiles.filter((t) => { const r = t.getBoundingClientRect(); return r.top > hr.top + 40 && r.bottom < hr.bottom - 60 && r.left > 20 && r.right < innerWidth - 20; });
    };
    let k = 0;
    setInterval(() => {
      if (document.hidden || box.getBoundingClientRect().bottom < 0) return;
      const v = visible(); if (!v.length) return;
      for (let j = 0; j < 2; j++) {
        const t = v[Math.floor(Math.random() * v.length)];
        t.style.setProperty('--lc', colors[k++ % colors.length]);
        t.classList.add('lit');
        setTimeout(() => t.classList.remove('lit'), 2600);
      }
    }, 1500);
  };
  // load after the page itself so the background never delays first paint
  if (document.readyState === 'complete') build(); else addEventListener('load', build);
})();

/* ===== Interactive classroom record ===== */
(function initExplore() {
  const wall = $('#wall'), tabs = $('#domainTabs'), card = $('#critCard'), hint = $('#liveHint');
  if (!wall || !tabs || !card) return;
  const DUR = 4200;
  const ev = ['008', '018', '017', '013', '026a', '026b', '034a', '034b', '007', '006', '022', '023'];
  const rest = [1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53]
    .map((i) => 'r' + String(i).padStart(2, '0'));
  const slots = [3, 9, 14, 20, 26, 29, 35, 40, 44, 50, 55, 59];
  const order = []; let ri = 0;
  for (let i = 0; i < 63; i++) {
    const sIdx = slots.indexOf(i);
    order.push(sIdx >= 0 ? 'ev_' + ev[sIdx] : rest[ri++]);
  }
  const frag = document.createDocumentFragment();
  order.forEach((name) => {
    const d = document.createElement('div');
    d.className = 'tile'; d.dataset.name = name;
    const img = document.createElement('img');
    img.src = `${BASE}static/images/thumbs/${name}.webp`;
    img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    d.appendChild(img);
    if (name.startsWith('ev_')) {
      const tid = document.createElement('span');
      tid.className = 'tid'; tid.textContent = '#' + name.slice(3, 6);
      d.appendChild(tid);
    }
    frag.appendChild(d);
  });
  const more = document.createElement('div');
  more.className = 'tile more'; more.textContent = '+33';
  frag.appendChild(more);
  wall.appendChild(frag);

  let cur = 0, timer = null, playing = false;
  function show(i, fromAuto) {
    cur = i;
    const d = DOMAINS[i];
    $$('.domain-tab', tabs).forEach((b, j) => {
      b.classList.toggle('active', i === j); b.setAttribute('aria-selected', i === j);
      b.classList.remove('playing');
    });
    const tab = $$('.domain-tab', tabs)[i];
    if (playing) { void tab.offsetWidth; tab.classList.add('playing'); }
    const dc = `var(--d-${d.key})`, dt = `var(--d-${d.key}-t)`;
    card.style.setProperty('--dc', dc); card.style.setProperty('--dt', dt);
    wall.style.setProperty('--dc', dc);
    const ids = d.evLabel || d.ev;
    card.innerHTML = `
      <div class="crit-head"><h4>${d.name}</h4><span class="crit-id">${d.id} · ${d.form}</span></div>
      <div class="crit-body">
        <p class="crit-text">${d.text}</p>
        <div class="ev-photos">${d.ev.map((x) => `<div class="ev-photo"><img src="${BASE}static/images/photos/ev_${x}.webp" data-full="${BASE}static/images/photos/ev_${x}.webp" alt="${T('Evidence photo', '证据照片')} #${x.slice(0, 3)}"><span>#${x.slice(0, 3)}</span></div>`).join('')}</div>
        <div class="crit-row"><span>${T('Evidence', '证据')}</span><div>${ids.map((x) => `<span class="ev-chip">#${x}</span>`).join('')}</div></div>
        <div class="crit-row"><span>${T('Facts', '事实')}</span><div>${d.facts.map(([id, f]) => `<span class="fact"><b>#${id}</b>${f}</span>`).join('')}</div></div>
        <div class="crit-row"><span>${T('Label', '标签')}</span><div>${d.label
          ? `<span class="pill ok">✓ ${T('Satisfied', '满足')}</span>`
          : `<span class="pill bad">✕ ${T('Unsatisfied', '不满足')}</span>`}</div></div>
      </div>`;
    wall.classList.add('focus');
    wall.classList.remove('scan'); void wall.offsetWidth; wall.classList.add('scan');
    $$('.tile', wall).forEach((t) => t.classList.remove('ev'));
    setTimeout(() => {
      if (cur !== i) return;
      $$('.tile', wall).forEach((t) => t.classList.toggle('ev', d.ev.some((x) => t.dataset.name === 'ev_' + x)));
    }, fromAuto === 'init' ? 0 : 520);
  }
  DOMAINS.forEach((d, i) => {
    const b = document.createElement('button');
    b.className = 'domain-tab'; b.type = 'button'; b.setAttribute('role', 'tab');
    b.style.setProperty('--dc', `var(--d-${d.key})`); b.style.setProperty('--dur', DUR + 'ms');
    b.innerHTML = `${d.name}<span class="prog"></span>`;
    b.addEventListener('click', () => { stopAuto(); show(i); });
    tabs.appendChild(b);
  });

  const setHint = () => {
    if (!hint) return;
    hint.classList.toggle('paused', !playing);
    hint.querySelector('.txt').textContent = playing
      ? T('Auto-playing · click any domain to explore', '自动播放中 · 点击任一领域查看')
      : T('Paused · click a domain to switch', '已暂停 · 点击领域切换');
  };
  function startAuto() {
    if (timer) return;
    playing = true; setHint();
    show(cur, 'auto');
    timer = setInterval(() => show((cur + 1) % DOMAINS.length, 'auto'), DUR);
  }
  function stopAuto() {
    if (timer) clearInterval(timer);
    timer = null; playing = false; wall.dataset.touched = 1;
    $$('.domain-tab', tabs).forEach((b) => b.classList.remove('playing'));
    setHint();
  }
  show(0, 'init'); setHint();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting && !wall.dataset.touched) startAuto();
      else if (!en[0].isIntersecting && timer) { clearInterval(timer); timer = null; playing = false; }
    }, { threshold: 0.35 });
    io.observe(wall);
    wall.addEventListener('pointerdown', stopAuto);
  }
})();

/* ===== Leaderboard ===== */
(function initLeaderboard() {
  const table = $('#lbTable'); if (!table) return;
  const cols = [
    { key: 2, label: T('Print', '文字'), dom: 'print' }, { key: 3, label: T('Books', '图书'), dom: 'books' },
    { key: 4, label: T('Writing', '书写'), dom: 'writing' }, { key: 5, label: T('Math', '数学'), dom: 'math' },
    { key: 6, label: T('Nat. mat.', '自然材料'), dom: 'natmat' }, { key: 7, label: T('Nat. sci.', '自然科学'), dom: 'natsci' },
    { key: 8, label: T('Overall Acc.', '总体准确率') }, { key: 9, label: 'κ' },
  ];
  let sortKey = 8, asc = false, filter = 'all';
  const best = {};
  cols.forEach((c) => { best[c.key] = Math.max(...LEADERBOARD.map((r) => r[c.key])); });

  const thead = table.createTHead(), tbody = table.createTBody();
  const hr = thead.insertRow();
  hr.innerHTML = `<th data-k="r">#</th><th data-k="0">${T('Model', '模型')}</th>` +
    cols.map((c) => `<th data-k="${c.key}" class="${c.dom ? 'dom' : ''}" style="${c.dom ? `--dc:var(--d-${c.dom})` : ''}">${c.label}</th>`).join('');

  function heat(v, key) {
    if (key === 9) return '';
    const t = Math.max(0, Math.min(1, (v - 50) / 50));        // 50%..100%
    return `<i class="heat" style="background:rgba(59,130,196,${(0.04 + t * t * 0.26).toFixed(3)})"></i>`;
  }
  function render() {
    let rows = LEADERBOARD.filter((r) => filter === 'all' || r[1] === filter);
    rows.sort((a, b) => {
      const k = sortKey === 'r' ? 8 : sortKey;
      if (k === 0) return asc ? a[0].localeCompare(b[0]) : b[0].localeCompare(a[0]);
      return asc ? a[k] - b[k] : b[k] - a[k];
    });
    const byOverall = [...LEADERBOARD].sort((a, b) => b[8] - a[8]).map((r) => r[0]);
    tbody.innerHTML = rows.map((r) => `
      <tr>
        <td class="rank">${byOverall.indexOf(r[0]) + 1}</td>
        <td class="model">${r[0]}<span class="mtype ${r[1]}">${r[1] === 'c' ? T('API', '商用') : T('Open', '开源')}</span></td>
        ${cols.map((c) => {
          const v = r[c.key];
          const txt = c.key === 9 ? v.toFixed(3) : v.toFixed(2);
          return `<td class="cell ${c.key === 8 ? 'overall' : ''} ${v === best[c.key] ? 'best' : ''}">${heat(v, c.key)}<span>${txt}</span></td>`;
        }).join('')}
      </tr>`).join('');
    $$('th', thead).forEach((th) => {
      const on = String(th.dataset.k) === String(sortKey);
      th.classList.toggle('sorted', on); th.classList.toggle('asc', on && asc);
    });
  }
  thead.addEventListener('click', (e) => {
    const th = e.target.closest('th'); if (!th) return;
    const k = th.dataset.k === 'r' ? 'r' : +th.dataset.k;
    if (k === sortKey) asc = !asc; else { sortKey = k; asc = k === 0 || k === 'r'; }
    if (k === 'r') { sortKey = 8; asc = false; }
    render();
  });
  $$('#lbFilter button').forEach((b) => b.addEventListener('click', () => {
    $$('#lbFilter button').forEach((x) => x.classList.toggle('active', x === b));
    filter = b.dataset.f; render();
  }));
  render();
})();

/* ===== Oracle slope chart: Full record → Expert images → Expert facts ===== */
(function initOracleChart() {
  const host = $('#oracleChart'); if (!host) return;
  const W = 600, H = 380, m = { l: 104, r: 92, t: 12, b: 66 };
  const xs = [T('Full record', '完整记录'), T('Expert images', '专家证据图'), T('Expert facts', '专家事实')];
  const idx = [2, 3, 5];
  const y0 = 50, y1 = 100;
  const X = (i) => m.l + i * ((W - m.l - m.r) / (xs.length - 1));
  const Y = (v) => m.t + (1 - (v - y0) / (y1 - y0)) * (H - m.t - m.b);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img',
    'aria-label': T('Macro-F1 of 13 models as expert evidence replaces their own seeing', '13 个模型在逐步提供专家证据时的 Macro-F1') });
  for (let v = 50; v <= 100; v += 10) {
    el('line', { x1: m.l, x2: W - m.r + 10, y1: Y(v), y2: Y(v), class: 'grid' }, svg);
    el('text', { x: m.l - 10, y: Y(v) + 4, 'text-anchor': 'end' }, svg).textContent = v;
  }
  xs.forEach((s, i) => {
    el('line', { x1: X(i), x2: X(i), y1: m.t, y2: H - m.b, stroke: '#dfe4ec', 'stroke-dasharray': '3 4' }, svg);
    el('text', { x: X(i), y: H - m.b + 24, 'text-anchor': 'middle', class: 'axis-label' }, svg).textContent = s;
  });
  el('text', { x: 62, y: m.t + (H - m.t - m.b) / 2, transform: `rotate(-90 62 ${m.t + (H - m.t - m.b) / 2})`, 'text-anchor': 'middle' }, svg).textContent = 'Macro-F1 (%)';

  const groups = [];
  ORACLE.forEach((r) => {
    const c = FAMILY_COLOR[r[1]];
    const g = el('g', { class: 'series', 'data-name': r[0] }, svg);
    const pts = idx.map((k, i) => [X(i), Y(r[k])]);
    el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
    pts.forEach((p) => el('circle', { cx: p[0], cy: p[1], r: 4, fill: c, stroke: '#fff', 'stroke-width': 2 }, g));
    // invisible fat hit path
    el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: 'transparent', 'stroke-width': 14, 'pointer-events': 'stroke' }, g);
    groups.push({ g, r });
  });
  // direct labels at the left end for the two extremes worth naming
  const lab = (name, i, dy, anchor = 'start', dx = 8) => {
    const r = ORACLE.find((x) => x[0] === name);
    const t = el('text', { x: X(i) + dx, y: Y(r[idx[i]]) + dy, 'text-anchor': anchor, fill: '#334155', 'font-weight': 600, 'font-size': 11 }, svg);
    t.textContent = name; t.style.fill = '#334155';
  };
  lab('Qwen3.5-4B', 2, -6, 'start', 10);
  lab('GPT-5.5', 2, 14, 'start', 10);
  lab('Qwen3.5-4B', 0, 4, 'end', -10);
  lab('GLM-4.6V-Flash', 0, 4, 'end', -10);
  // spread annotations
  const spread = (i) => {
    const open = ORACLE.filter((r) => r[1] !== 'Commercial').map((r) => r[idx[i]]);
    return (Math.max(...open) - Math.min(...open)).toFixed(1);
  };
  const ann = el('g', {}, svg);
  [0, 1, 2].forEach((i) => {
    const t = el('text', { x: X(i), y: H - m.b + 42, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600 }, ann);
    t.style.fill = i === 0 ? '#b45309' : i === 2 ? '#15803d' : '#64748b';
    t.textContent = T(`open-weight spread ${spread(i)}`, `开源模型差距 ${spread(i)}`);
  });
  host.appendChild(svg);

  const vals = (r) => xs.map((s, i) => `<div class="tt-row"><span>${s}</span><span>${r[idx[i]].toFixed(2)}</span></div>`).join('');
  groups.forEach(({ g, r }) => {
    g.addEventListener('pointerenter', () => { svg.classList.add('hovering'); g.classList.add('hl'); g.parentNode.appendChild(g); });
    g.addEventListener('pointermove', (e) => tooltip.show(`<b>${r[0]}</b> · ${FAMILY_NAME[r[1]]}${vals(r)}`, e.clientX, e.clientY));
    g.addEventListener('pointerleave', () => { svg.classList.remove('hovering'); g.classList.remove('hl'); tooltip.hide(); });
  });
  const legend = $('#oracleLegend');
  if (legend) legend.innerHTML = Object.keys(FAMILY_COLOR).map((k) => `<span><i style="background:${FAMILY_COLOR[k]}"></i>${FAMILY_NAME[k]}</span>`).join('');
})();

/* ===== PAJ dumbbell chart ===== */
(function initPajChart() {
  const host = $('#pajChart'); if (!host) return;
  const rows = [...PAJ].sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]));
  const rowH = 30, m = { l: 112, r: 54, t: 10, b: 38 };
  const W = 480, H = m.t + m.b + rows.length * rowH;
  const x0 = 55, x1 = 100;
  const X = (v) => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': T('Accuracy with direct assessment and with PAJ', '直接评估与 PAJ 的准确率对比') });
  for (let v = 60; v <= 100; v += 10) {
    el('line', { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, class: 'grid' }, svg);
    el('text', { x: X(v), y: H - m.b + 18, 'text-anchor': 'middle' }, svg).textContent = v;
  }
  el('text', { x: m.l + (W - m.l - m.r) / 2, y: H - 2, 'text-anchor': 'middle' }, svg).textContent = T('Accuracy (%) on 447 diagnostic instances', '447 个诊断实例上的准确率（%）');
  const C_DIRECT = '#9aa6b8', C_PAJ = '#257de0';
  rows.forEach((r, i) => {
    const y = m.t + i * rowH + rowH / 2;
    const g = el('g', { class: 'series' }, svg);
    el('text', { x: m.l - 12, y: y + 4, 'text-anchor': 'end', 'font-weight': 600 }, g).textContent = r[0];
    const up = r[2] >= r[1];
    el('line', { x1: X(r[1]), x2: X(r[2]), y1: y, y2: y, stroke: up ? '#9cc4f0' : '#f3b3a5', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    el('circle', { cx: X(r[1]), cy: y, r: 5, fill: C_DIRECT, stroke: '#fff', 'stroke-width': 2 }, g);
    el('circle', { cx: X(r[2]), cy: y, r: 6, fill: up ? C_PAJ : '#e06a4e', stroke: '#fff', 'stroke-width': 2 }, g);
    const d = r[2] - r[1];
    const t = el('text', { x: X(Math.max(r[1], r[2])) + 12, y: y + 4, 'font-weight': 700, 'font-size': 11 }, g);
    t.textContent = (d >= 0 ? '+' : '') + d.toFixed(2); t.style.fill = d >= 0 ? '#1d5fae' : '#b4442c';
    el('rect', { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: 'transparent' }, g);
    g.addEventListener('pointermove', (e) => tooltip.show(`<b>${r[0]}</b><div class="tt-row"><span>${T('Direct', '直接评估')}</span><span>${r[1].toFixed(2)}</span></div><div class="tt-row"><span>PAJ</span><span>${r[2].toFixed(2)}</span></div>`, e.clientX, e.clientY));
    g.addEventListener('pointerenter', () => { svg.classList.add('hovering'); g.classList.add('hl'); });
    g.addEventListener('pointerleave', () => { svg.classList.remove('hovering'); g.classList.remove('hl'); tooltip.hide(); });
  });
  host.appendChild(svg);
  const legend = $('#pajLegend');
  if (legend) legend.innerHTML = `<span><i class="dot" style="background:${C_DIRECT}"></i>${T('Direct full-image assessment', '直接看全部照片评估')}</span><span><i class="dot" style="background:${C_PAJ}"></i>PAJ</span>`;
})();

/* ===== Case studies tabs ===== */
(function initCases() {
  const tabs = $('#caseTabs'), img = $('#caseImg'); if (!tabs || !img) return;
  DOMAINS.forEach((d, i) => {
    const b = document.createElement('button');
    b.className = 'domain-tab' + (i === 0 ? ' active' : ''); b.type = 'button';
    b.style.setProperty('--dc', `var(--d-${d.key})`); b.textContent = d.name;
    b.addEventListener('click', () => {
      $$('.domain-tab', tabs).forEach((x) => x.classList.toggle('active', x === b));
      img.src = `${BASE}static/images/figs/case_${i + 1}-1200.webp`;
      img.dataset.full = `${BASE}static/images/figs/case_${i + 1}.webp`;
      img.alt = T(`Case study: ${d.name}`, `案例：${d.name}`);
    });
    tabs.appendChild(b);
  });
  // warm the cache for the other cases once the section is near
  const io = new IntersectionObserver((en) => {
    if (!en[0].isIntersecting) return; io.disconnect();
    for (let i = 2; i <= 6; i++) { const p = new Image(); p.src = `${BASE}static/images/figs/case_${i}-1200.webp`; }
  }, { rootMargin: '400px' });
  io.observe(img);
})();

/* ===== Lightbox for figures (opens the full-resolution file) ===== */
(function initLightbox() {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = '<button class="lightbox-close" aria-label="Close">×</button><img alt="">';
  document.body.appendChild(box);
  const big = $('img', box);
  document.addEventListener('click', (e) => {
    const img = e.target.closest('img[data-full]');
    if (!img) return;
    big.src = img.dataset.full; big.alt = img.alt; box.classList.add('open');
  });
  const close = () => { box.classList.remove('open'); big.removeAttribute('src'); };
  box.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();

/* ===== BibTeX copy ===== */
(function initCopy() {
  const btn = $('#copyBibtex'), pre = $('#bibtex'); if (!btn || !pre) return;
  btn.addEventListener('click', async () => {
    const text = pre.innerText;
    try { await navigator.clipboard.writeText(text); }
    catch { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); s.removeAllRanges(); }
    const label = $('span', btn); const old = label.textContent;
    btn.classList.add('copied'); label.textContent = T('Copied', '已复制');
    setTimeout(() => { btn.classList.remove('copied'); label.textContent = old; }, 1800);
  });
})();

/* ===== Author photos =====
   Looks in static/images/bio/ for, in order: <first-last>.webp/.jpg/.png, <firstlast>.jpg/.png, <First Last>.jpg/.png.
   Falls back to initials. */
(function initAvatars() {
  $$('.avatar[data-name]').forEach((box) => {
    const name = box.dataset.name;
    const kebab = name.toLowerCase().replace(/\s+/g, '-');
    const flat = name.toLowerCase().replace(/\s+/g, '');
    const cands = [`${kebab}.webp`, `${kebab}.jpg`, `${kebab}.png`, `${flat}.jpg`, `${flat}.png`, `${name}.jpg`, `${name}.png`]
      .map((f) => `${BASE}static/images/bio/${encodeURIComponent(f)}`);
    const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    box.innerHTML = `<div class="initials" style="background:${box.dataset.grad}">${initials}</div>`;
    let i = 0;
    const img = new Image();
    img.alt = name; img.decoding = 'async';
    img.onload = () => { box.innerHTML = ''; box.appendChild(img); };
    img.onerror = () => { if (++i < cands.length) img.src = cands[i]; };
    img.src = cands[0];
  });
})();
