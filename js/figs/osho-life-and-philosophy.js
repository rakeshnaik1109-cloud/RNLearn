/* ==========================================================================
   RNLearn — Osho: His Life, His Controversies and the Philosophy of Zorba the Buddha
   Figures:
     1. fig-osho-timeline       A life at a glance (clickable timeline)
     2. fig-dynamic-meditation  The stages of Dynamic and Kundalini Meditation
     3. fig-zorba-buddha        Osho's map of the divided human being
     4. fig-osho-influences     The traditions Osho drew on
     5. fig-quiz-osho           Test yourself
   ========================================================================== */
(function () {
  'use strict';

  'use strict';

  var FIG = window.FIG || (window.FIG = {});
  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, o) {
    o = o || {};
    var t = el('text', {
      x: x, y: y, 'text-anchor': o.anchor || 'middle',
      'font-size': o.size || 12, 'font-family': o.font || FIG.getCSSVar('--font-sans'),
      'font-weight': o.weight || 400, fill: o.fill || FIG.getCSSVar('--ink')
    }, parent);
    t.textContent = s;
    return t;
  }
  function div(cls, parent, html) {
    var d = document.createElement('div');
    if (cls) d.className = cls;
    if (html !== undefined) d.innerHTML = html;
    if (parent) parent.appendChild(d);
    return d;
  }
  function btn(label, parent, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls || 'fig-map-btn';
    b.textContent = label;
    parent.appendChild(b);
    return b;
  }
  function group(parent, label) {
    var g = div('fig-control-group', parent, '<span class="fig-control-label">' + label + '</span>');
    var row = div('', g);
    row.style.cssText = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;';
    return row;
  }
  function onTheme(fn) {
    if (!window.MutationObserver) return;
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    new MutationObserver(fn).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  function keyClick(node, fn) {
    node.addEventListener('click', fn);
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function fmt(n, d) { return Number(n).toLocaleString('en-GB', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function scaler(svgWrap, base) { var k = Math.min(1.8, Math.max(1, base / (svgWrap.clientWidth || base))); return function (n) { return Math.round(n * k * 10) / 10; }; }
  function C() {
    return {
      ink: FIG.getCSSVar('--ink', '#17181c'),
      ink2: FIG.getCSSVar('--ink-secondary', '#4a4d57'),
      muted: FIG.getCSSVar('--ink-muted', '#6b6f7b'),
      faint: FIG.getCSSVar('--ink-faint', '#a2a6b4'),
      accent: FIG.getCSSVar('--accent', '#1b4965'),
      border: FIG.getCSSVar('--border', '#e2e0da'),
      surface: FIG.getCSSVar('--surface', '#ffffff'),
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed'),
      sunken: FIG.getCSSVar('--surface-sunken', '#eceae4'),
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }

  /* -----------------------------------------------------------------------
     Figure 1. A life at a glance
     ----------------------------------------------------------------------- */
  var ERAS = [
    { name: 'Childhood and youth', color: '#b45309' },
    { name: 'Professor and speaker', color: '#15803d' },
    { name: 'Bombay and Pune', color: '#c2410c' },
    { name: 'Oregon', color: '#be123c' },
    { name: 'Final years', color: '#6d28d9' }
  ];
  var EVENTS = [
    { year: '1931', icon: '👶', era: 0, sec: 3, title: 'Born in Kuchwada', text: 'Chandra Mohan Jain is born on 11 December in a Jain family in Kuchwada, central India, and spends his first years with his grandparents.' },
    { year: 'c. 1939', icon: '🕯️', era: 0, sec: 3, title: 'Death of his grandfather', text: 'His grandfather dies on a journey by bullock cart. Osho later called this his first encounter with death, and moved to his parents’ home in Gadarwara.' },
    { year: '1953', icon: '🌳', era: 1, sec: 4, title: 'Enlightenment', text: 'On 21 March, aged 21, he says he became enlightened in the Bhanvartal garden in Jabalpur.' },
    { year: '1957', icon: '🎓', era: 1, sec: 4, title: 'MA in philosophy', text: 'He completes a master’s degree at the University of Sagar and begins teaching philosophy, later at Jabalpur University.' },
    { year: '1966', icon: '🎤', era: 1, sec: 4, title: 'Leaves the university', text: 'As Acharya Rajneesh he gives up teaching to travel and speak across India, attacking Gandhi’s ideal of poverty, socialism and organised religion.' },
    { year: '1968', icon: '🔥', era: 1, sec: 4, title: 'From Sex to Superconsciousness', text: 'Talks in Bombay on sex and meditation cause an uproar and earn him the label “sex guru”.' },
    { year: '1970', icon: '🧡', era: 2, sec: 5, title: 'Dynamic Meditation and neo-sannyas', text: 'He introduces Dynamic Meditation and begins initiating disciples, who wear orange and a mala but stay in the world.' },
    { year: '1974', icon: '🏡', era: 2, sec: 6, title: 'The Pune ashram', text: 'On 21 March he moves to Koregaon Park, Pune. Thousands of Indian and Western seekers follow, joining meditations, discourses and therapy groups.' },
    { year: '1981', icon: '🤫', era: 2, sec: 6, title: 'Silence', text: 'On 10 April he stops speaking in public; in June he leaves for the United States.' },
    { year: '1981', icon: '🏜️', era: 3, sec: 7, title: 'The Big Muddy Ranch', text: 'Followers buy 64,000 acres in central Oregon and begin building a city, incorporated in 1982 as Rajneeshpuram.' },
    { year: '1984', icon: '☣️', era: 3, sec: 7, title: 'The salmonella attack', text: 'Sheela’s inner circle contaminates salad bars in The Dalles; 751 people fall ill. The cause is proved to be deliberate only later.' },
    { year: '1985', icon: '⚖️', era: 3, sec: 7, title: 'Collapse and arrest', text: 'Sheela flees in September. Osho is arrested in October, enters an Alford plea to immigration charges in November and leaves the United States.' },
    { year: '1986', icon: '✈️', era: 4, sec: 8, title: 'World tour', text: 'Expelled from Greece and refused entry by many countries, he returns to India; from 1987 he lives again in Pune.' },
    { year: '1989', icon: '🌊', era: 4, sec: 8, title: 'The name “Osho”', text: 'He drops “Bhagwan” and takes the name Osho, linking it to William James’s “oceanic” experience.' },
    { year: '1990', icon: '🕊️', era: 4, sec: 8, title: 'Death in Pune', text: 'He dies on 19 January, aged 58. His epitaph reads: “Never Born, Never Died. Only Visited this Planet Earth…”' }
  ];
  FIG['fig-osho-timeline'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var legend = div('', container);
    legend.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.4rem 1rem;font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.5rem;';
    ERAS.forEach(function (e) {
      legend.insertAdjacentHTML('beforeend', '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + e.color + ';margin-right:5px;vertical-align:-1px;"></span>' + e.name + '</span>');
    });
    var svgWrap = div('', container);
    var panel = div('timeline-panel', container);
    panel.style.cssText = 'margin-top:0.75rem;padding:0.8rem 1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;min-height:4.5rem;';
    var selected = 2;
    function show(i) {
      selected = i;
      var ev = EVENTS[i];
      panel.innerHTML = '<div style="font-weight:700;color:var(--ink);">' + ev.icon + ' ' + ev.year + ': ' + ev.title + '</div>' +
        '<div style="color:var(--ink-secondary);margin-top:0.2rem;">' + ev.text + '</div>' +
        '<a href="#section-' + ev.sec + '" style="display:inline-block;margin-top:0.35rem;font-size:0.82rem;">Read more in section ' + ev.sec + ' →</a>';
      draw();
    }
    function draw() {
      var c = C();
      svgWrap.innerHTML = '';
      var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 720));
      var rows = W < 560 ? 3 : (W < 900 ? 2 : 1), per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 30;
      var svg = FIG.createSVG(svgWrap, W, H, 'Timeline of Osho’s life from 1931 to 1990');
      for (var r = 0; r < rows; r++) {
        var ly = r * rowH + 62, list = EVENTS.slice(r * per, (r + 1) * per);
        if (!list.length) continue;
        var step = list.length > 1 ? (W - 2 * pad) / (list.length - 1) : 0;
        el('line', { x1: pad - 18, y1: ly, x2: W - pad + 18, y2: ly, stroke: c.border, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
        if (rows > 1 && r < rows - 1) txt(svg, W - 4, ly + 4, '→', { anchor: 'end', size: 13, fill: c.faint });
        list.forEach(function (ev, k) {
          var i = r * per + k, x = pad + k * step, era = ERAS[ev.era], above = k % 2 === 0;
          var g = el('g', { tabindex: 0, role: 'button', 'aria-label': ev.year + ': ' + ev.title, style: 'cursor:pointer;outline:none;' }, svg);
          el('line', { x1: x, y1: ly, x2: x, y2: above ? ly - 24 : ly + 24, stroke: era.color, 'stroke-width': 1.2, opacity: 0.6 }, g);
          el('circle', { cx: x, cy: ly, r: i === selected ? 15 : 12.5, fill: i === selected ? era.color : c.surface, stroke: era.color, 'stroke-width': 2 }, g);
          txt(g, x, ly + 5, ev.icon, { size: 13, font: 'sans-serif' });
          txt(g, x, above ? ly - 29 : ly + 39, ev.year, { size: 10.5, weight: i === selected ? 700 : 500, fill: i === selected ? c.ink : c.ink2 });
          keyClick(g, function () { show(i); });
        });
      }
    }
    show(selected);
    var lastW = 0;
    window.addEventListener('resize', function () { var w = svgWrap.clientWidth; if (Math.abs(w - lastW) > 30) { lastW = w; draw(); } });
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 2. Dynamic (and Kundalini) Meditation
     ----------------------------------------------------------------------- */
  var METHODS = {
    dynamic: {
      name: 'Dynamic Meditation', when: 'usually at dawn, eyes closed or blindfolded',
      stages: [
        { name: 'Breathing', min: 10, color: '#dc2626', how: 'Breathe chaotically and fast through the nose, concentrating on the out-breath. Let the body move as it wants to build up energy.', why: 'Wakes up the body and stirs up energy and buried feelings.' },
        { name: 'Catharsis', min: 10, color: '#ea580c', how: 'Let everything out: scream, shout, cry, jump, shake, dance, sing, laugh. Hold nothing back, but do not hurt yourself or others.', why: 'Releases suppressed emotion, the “madness” Osho said we all carry.' },
        { name: 'Hoo!', min: 10, color: '#ca8a04', how: 'With arms raised, jump up and down shouting the sound “Hoo! Hoo! Hoo!” from deep in the belly, landing on flat feet.', why: 'Exhausts the body and drives the energy inward.' },
        { name: 'Stop!', min: 15, color: '#2563eb', how: 'Freeze exactly where you are, in whatever position. Do not arrange the body. Be still and simply witness everything happening inside.', why: 'The heart of the method: silent, total watching.' },
        { name: 'Celebration', min: 15, color: '#16a34a', how: 'Dance and celebrate gratefully, expressing whatever joy is there, carrying the awareness into the day.', why: 'Meditation should end in joy, not seriousness.' }
      ]
    },
    kundalini: {
      name: 'Kundalini Meditation', when: 'usually at sunset',
      stages: [
        { name: 'Shaking', min: 15, color: '#ea580c', how: 'Stand loose and let the whole body shake, feeling the energy rise from the feet. Become the shaking.', why: 'Loosens tension stored in the body.' },
        { name: 'Dancing', min: 15, color: '#ca8a04', how: 'Dance any way you feel like, letting the body move as it wishes.', why: 'Turns the released energy into joyful movement.' },
        { name: 'Sitting', min: 15, color: '#2563eb', how: 'Sit or stand still with eyes closed, witnessing whatever happens inside and out, while listening to the music.', why: 'Silent watching.' },
        { name: 'Lying still', min: 15, color: '#7c3aed', how: 'Lie down with eyes closed and remain completely still, just watching.', why: 'Deepens the silence.' }
      ]
    }
  };
  FIG['fig-dynamic-meditation'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var method = 'dynamic', sel = 0, t = 0, timer = null;
    var controls = div('fig-controls', container); controls.style.marginTop = '0';
    var row = group(controls, 'Method');
    var bD = btn('Dynamic (5 stages)', row), bK = btn('Kundalini (4 stages)', row);
    var row2 = group(controls, 'Timer');
    var bPlay = btn('▶ Play', row2), bReset = btn('Reset', row2);
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.75rem';
    var panel = div('', container);
    panel.style.cssText = 'margin-top:0.6rem;padding:0.8rem 1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.92rem;line-height:1.55;min-height:6.5rem;';
    function total() { return METHODS[method].stages.reduce(function (s, x) { return s + x.min; }, 0); }
    function stageAt(m) { var acc = 0, st = METHODS[method].stages; for (var i = 0; i < st.length; i++) { acc += st[i].min; if (m < acc) return i; } return st.length - 1; }
    function setMethod(m) { method = m; sel = 0; t = 0; stop(); bD.classList.toggle('active', m === 'dynamic'); bK.classList.toggle('active', m === 'kundalini'); draw(); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } bPlay.textContent = '▶ Play'; }
    bD.addEventListener('click', function () { setMethod('dynamic'); });
    bK.addEventListener('click', function () { setMethod('kundalini'); });
    bPlay.addEventListener('click', function () {
      if (timer) { stop(); return; }
      if (t >= total()) t = 0;
      bPlay.textContent = '❚❚ Pause';
      timer = setInterval(function () {
        t += 0.1;
        if (t >= total()) { t = total(); stop(); }
        sel = stageAt(Math.min(t, total() - 0.001));
        draw();
      }, 100);
    });
    bReset.addEventListener('click', function () { stop(); t = 0; sel = 0; draw(); });
    function draw() {
      var c = C(), fs = scaler(svgWrap, 640), M = METHODS[method], tot = total();
      svgWrap.innerHTML = '';
      var W = 640, H = 120, L = 10, R = W - 10, top = 30, bh = 46;
      var svg = FIG.createSVG(svgWrap, W, H, M.name + ': stages over ' + tot + ' minutes');
      var X = function (m) { return L + m / tot * (R - L); }, acc = 0;
      M.stages.forEach(function (s, i) {
        var x0 = X(acc), x1 = X(acc + s.min), active = i === sel;
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Stage ' + (i + 1) + ': ' + s.name + ', ' + s.min + ' minutes', style: 'cursor:pointer;outline:none;' }, svg);
        el('rect', { x: x0 + 1, y: top, width: Math.max(1, x1 - x0 - 2), height: bh, rx: 6, fill: s.color, opacity: active ? 1 : 0.35, stroke: active ? c.ink : 'none', 'stroke-width': active ? 2 : 0 }, g);
        txt(g, (x0 + x1) / 2, top + bh / 2 - 2, s.name, { size: fs(12.5), weight: 700, fill: active ? '#fff' : c.ink });
        txt(g, (x0 + x1) / 2, top + bh / 2 + 14, s.min + ' min', { size: fs(10.5), fill: active ? '#fff' : c.ink2 });
        txt(svg, x0 + 2, top + bh + 18, String(acc), { anchor: 'start', size: fs(10), fill: c.muted });
        (function (idx, start) { keyClick(g, function () { stop(); sel = idx; t = start; draw(); }); })(i, acc);
        acc += s.min;
      });
      txt(svg, R, top + bh + 18, tot + ' min', { anchor: 'end', size: fs(10), fill: c.muted });
      var px = X(Math.min(t, tot));
      el('line', { x1: px, y1: top - 10, x2: px, y2: top + bh + 4, stroke: c.ink, 'stroke-width': 2 }, svg);
      el('path', { d: 'M' + (px - 6) + ' ' + (top - 16) + 'L' + (px + 6) + ' ' + (top - 16) + 'L' + px + ' ' + (top - 8) + 'Z', fill: c.ink }, svg);
      var mm = Math.floor(t), ss = Math.floor((t - mm) * 60);
      txt(svg, L, 14, M.name + ' · ' + M.when, { anchor: 'start', size: fs(11), fill: c.muted });
      txt(svg, R, 14, 'elapsed ' + mm + ':' + (ss < 10 ? '0' : '') + ss, { anchor: 'end', size: fs(11), weight: 700, fill: c.ink });
      var s = M.stages[sel];
      panel.innerHTML = '<div style="font-weight:700;color:var(--ink);"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + s.color + ';margin-right:6px;"></span>Stage ' + (sel + 1) + ' of ' + M.stages.length + ': ' + s.name + ' (' + s.min + ' minutes)</div>' +
        '<div style="color:var(--ink-secondary);margin-top:0.25rem;"><strong>What you do:</strong> ' + s.how + '</div>' +
        '<div style="color:var(--ink-secondary);margin-top:0.2rem;"><strong>Why, in Osho’s account:</strong> ' + s.why + '</div>' +
        (method === 'dynamic' ? '<div style="color:var(--ink-muted);margin-top:0.35rem;font-size:0.84rem;">Notice the shape: 30 minutes of intense activity come first, so that the 15 minutes of stillness come by themselves.</div>' : '<div style="color:var(--ink-muted);margin-top:0.35rem;font-size:0.84rem;">A gentler shape: two active stages, then two still ones, of 15 minutes each.</div>');
    }
    setMethod('dynamic');
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Zorba the Buddha map
     ----------------------------------------------------------------------- */
  var TYPES = [
    { name: 'The worldly man', x: 0.82, y: 0.18, color: '#ea580c', text: 'Rich in pleasure, money and achievement but with little inner awareness. Osho said this was the typical modern Westerner: successful, anxious and empty inside.' },
    { name: 'The ascetic', x: 0.12, y: 0.62, color: '#2563eb', text: 'Has renounced the world and controls the body by force. Osho admired the search but called world-denial a kind of sickness that splits a person against themselves.' },
    { name: 'The repressed believer', x: 0.25, y: 0.2, color: '#64748b', text: 'Neither enjoys life nor knows themselves: follows rules out of fear and guilt. For Osho, the product of organised religion at its worst.' },
    { name: 'Zorba', x: 0.92, y: 0.4, color: '#ca8a04', text: 'Kazantzakis’s hero: dances, loves and laughs with total passion. Osho loved his aliveness but said it was only half a human being.' },
    { name: 'Buddha', x: 0.3, y: 0.92, color: '#7c3aed', text: 'Perfect silence and awareness. In Osho’s reading, the traditional image of the Buddha leaves the body and the world behind.' },
    { name: 'Zorba the Buddha', x: 0.9, y: 0.92, color: '#16a34a', text: 'Osho’s “new man”: totally alive in the body and the world, and totally aware within. Not a compromise halfway between, but both at full strength.' }
  ];
  FIG['fig-zorba-buddha'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sel = 5, you = { x: 0.5, y: 0.4 };
    var controls = div('fig-controls', container); controls.style.marginTop = '0';
    FIG.slider(controls, { id: 'zb-x', label: 'Your life: engagement with body and world', min: 0, max: 100, step: 1, value: 50, unit: '%', onChange: function (v) { you.x = v / 100; sel = -1; draw(); } });
    FIG.slider(controls, { id: 'zb-y', label: 'Your life: inner awareness', min: 0, max: 100, step: 1, value: 40, unit: '%', onChange: function (v) { you.y = v / 100; sel = -1; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.75rem';
    var panel = div('', container);
    panel.style.cssText = 'margin-top:0.6rem;padding:0.8rem 1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.92rem;line-height:1.55;min-height:4.5rem;';
    function nearest(p) { var best = 0, bd = 9; TYPES.forEach(function (t, i) { var d = Math.hypot(t.x - p.x, t.y - p.y); if (d < bd) { bd = d; best = i; } }); return best; }
    function draw() {
      var c = C(), fs = scaler(svgWrap, 560);
      svgWrap.innerHTML = '';
      var W = 560, H = 420, L = 46, R = W - 16, T = 14, B = H - 44;
      var svg = FIG.createSVG(svgWrap, W, H, 'Map of engagement with the world against inner awareness');
      var X = function (v) { return L + v * (R - L); }, Y = function (v) { return B - v * (B - T); };
      el('rect', { x: X(0.5), y: Y(1), width: X(1) - X(0.5), height: Y(0.5) - Y(1), fill: '#16a34a', opacity: 0.08 }, svg);
      el('rect', { x: L, y: T, width: R - L, height: B - T, fill: 'none', stroke: c.border }, svg);
      el('line', { x1: X(0.5), y1: T, x2: X(0.5), y2: B, stroke: c.border, 'stroke-dasharray': '4 4' }, svg);
      el('line', { x1: L, y1: Y(0.5), x2: R, y2: Y(0.5), stroke: c.border, 'stroke-dasharray': '4 4' }, svg);
      txt(svg, (L + R) / 2, H - 20, 'engagement with the body and the world →', { size: fs(11.5), fill: c.muted });
      txt(svg, (L + R) / 2, H - 4, '(“Zorba”)', { size: fs(10.5), fill: c.faint });
      var yl = txt(svg, 16, (T + B) / 2, 'inner awareness and silence → (“Buddha”)', { size: fs(11.5), fill: c.muted });
      yl.setAttribute('transform', 'rotate(-90 16 ' + ((T + B) / 2) + ')');
      txt(svg, X(0.75), Y(0.96) + 4, 'the whole human being', { size: fs(10.5), fill: '#16a34a', weight: 600 });
      TYPES.forEach(function (t, i) {
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': t.name, style: 'cursor:pointer;outline:none;' }, svg);
        var active = i === sel;
        el('circle', { cx: X(t.x), cy: Y(t.y), r: active ? 11 : 8, fill: t.color, stroke: active ? c.ink : '#fff', 'stroke-width': 2 }, g);
        var right = t.x < 0.7;
        txt(g, X(t.x) + (right ? 14 : -14), Y(t.y) + 4, t.name, { anchor: right ? 'start' : 'end', size: fs(11.5), weight: active ? 700 : 500, fill: c.ink });
        (function (idx) { keyClick(g, function () { sel = idx; draw(); }); })(i);
      });
      el('path', { d: 'M' + X(you.x) + ' ' + (Y(you.y) - 11) + 'L' + (X(you.x) + 10) + ' ' + Y(you.y) + 'L' + X(you.x) + ' ' + (Y(you.y) + 11) + 'L' + (X(you.x) - 10) + ' ' + Y(you.y) + 'Z', fill: c.surface, stroke: c.ink, 'stroke-width': 2 }, svg);
      txt(svg, X(you.x), Y(you.y) - 15, 'you', { size: fs(11), weight: 700, fill: c.ink });
      if (sel >= 0) {
        var t0 = TYPES[sel];
        panel.innerHTML = '<div style="font-weight:700;color:var(--ink);">' + t0.name + '</div><div style="color:var(--ink-secondary);margin-top:0.2rem;">' + t0.text + '</div>';
      } else {
        var n = TYPES[nearest(you)];
        var zone = you.x >= 0.5 && you.y >= 0.5 ? 'In Osho’s terms, this is the quadrant he hoped people would reach: rich outer life and deep inner silence together.' :
          you.x >= 0.5 ? 'Rich outer life, little inner silence: Osho would suggest meditation, not giving anything up.' :
          you.y >= 0.5 ? 'Inner silence, but cut off from the world and the body: Osho would say “come back and dance”.' :
          'Neither enjoying life nor knowing yourself: Osho would say both halves are waiting to be lived.';
        panel.innerHTML = '<div style="font-weight:700;color:var(--ink);">Your position: nearest type “' + n.name + '”</div><div style="color:var(--ink-secondary);margin-top:0.2rem;">' + zone + '</div><div style="color:var(--ink-muted);margin-top:0.3rem;font-size:0.84rem;">This is a picture of an idea, not a test: real lives do not fit on two axes.</div>';
      }
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Influences
     ----------------------------------------------------------------------- */
  var FAMILIES = [
    { name: 'Indian', color: '#c2410c' },
    { name: 'Buddhist and Taoist', color: '#7c3aed' },
    { name: 'Western religious and mystical', color: '#2563eb' },
    { name: 'Modern Western thought and therapy', color: '#16a34a' }
  ];
  var SOURCES = [
    { name: 'Tantra', fam: 0, took: 'Acceptance of the body and sexual energy as a path, and awareness in every act. Basis of his talks on sex and many meditation techniques.', ex: 'The Book of Secrets (on the Vigyan Bhairav Tantra)' },
    { name: 'Patanjali', fam: 0, took: 'The systematic stages of yoga, which he read as a science of inner experience rather than a set of beliefs.', ex: 'Yoga: The Alpha and the Omega' },
    { name: 'Jainism / Mahavira', short: 'Mahavira', fam: 0, took: 'His family religion. He admired Mahavira’s rebellion but rejected Jain asceticism and fasting as self-torture.', ex: 'Talks on Mahavira (in Hindi)' },
    { name: 'Krishna', fam: 0, took: 'A dancing, playing, loving god who is fully in the world: an Indian model for “Zorba the Buddha”.', ex: 'Krishna: The Man and His Philosophy' },
    { name: 'Kabir', fam: 0, took: 'A weaver-poet who mocked both Hindu and Muslim priests and spoke of direct experience of the divine.', ex: 'The Divine Melody' },
    { name: 'Buddha', fam: 1, took: 'Awareness, witnessing and the non-existence of a fixed self. The “Buddha” half of his new man.', ex: 'The Dhammapada: The Way of the Buddha' },
    { name: 'Zen', fam: 1, took: 'Sudden insight, no-mind, humour and shock as teaching devices, and distrust of scripture.', ex: 'Many volumes of Zen stories' },
    { name: 'Lao Tzu / Tao', fam: 1, took: 'Effortless action, flowing with nature, the strength of softness and paradox.', ex: 'Tao: The Three Treasures' },
    { name: 'Sufism', fam: 2, took: 'Love, ecstasy, dance and teaching stories. The whirling of the dervishes inspired some of his meditations.', ex: 'Until You Die; Sufis: The People of the Path' },
    { name: 'Jesus', fam: 2, took: 'Jesus as a rebel and mystic of love, whose message was later frozen by the church.', ex: 'Come Follow Me (later titled Come Follow To You)' },
    { name: 'Heraclitus', fam: 2, took: 'Everything flows; harmony through opposites. Support for his love of contradiction.', ex: 'The Hidden Harmony' },
    { name: 'Gurdjieff', fam: 2, took: 'The idea that people are asleep, “self-remembering”, and intense physical methods to wake them up.', ex: 'Frequent references in his talks' },
    { name: 'Nietzsche', fam: 3, took: 'The death of God, the overcoming of the old self, the “Superman”, and saying yes to life.', ex: 'Zarathustra: A God That Can Dance' },
    { name: 'Freud and Reich', fam: 3, took: 'Repression creates neurosis; emotions are stored in the body as muscular “armour”. Basis of catharsis in his meditations.', ex: 'Frequent references in his talks' },
    { name: 'Human potential movement', short: 'Human potential', fam: 3, took: 'Encounter, primal and body-based therapy groups, brought into the Pune ashram by Western therapists.', ex: 'The therapy programme of the 1970s' },
    { name: 'Krishnamurti', fam: 3, took: 'A fellow critic of gurus, belief and organised religion. Osho praised and teased him, saying he spoke only to the intellect.', ex: 'Frequent references in his talks' }
  ];
  FIG['fig-osho-influences'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sel = 5;
    var legend = div('', container);
    legend.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.4rem 1rem;font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.5rem;';
    FAMILIES.forEach(function (f) {
      legend.insertAdjacentHTML('beforeend', '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + f.color + ';margin-right:5px;vertical-align:-1px;"></span>' + f.name + '</span>');
    });
    var svgWrap = div('', container);
    var panel = div('', container);
    panel.style.cssText = 'margin-top:0.6rem;padding:0.8rem 1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.92rem;line-height:1.55;min-height:5rem;';
    function draw() {
      var c = C(), fs0 = scaler(svgWrap, 600), fs = function (n) { return Math.min(fs0(n), n * 1.8); };
      svgWrap.innerHTML = '';
      var W = 760, H = 470, cx = W / 2, cy = H / 2, rad = 175;
      var svg = FIG.createSVG(svgWrap, W, H, 'Network of the traditions Osho drew on');
      var n = SOURCES.length;
      var pos = SOURCES.map(function (s, i) { var a = -Math.PI / 2 + (i + 0.5) / n * 2 * Math.PI; return { x: cx + rad * Math.cos(a), y: cy + rad * 0.92 * Math.sin(a), a: a }; });
      SOURCES.forEach(function (s, i) {
        var col = FAMILIES[s.fam].color, active = i === sel;
        el('line', { x1: cx, y1: cy, x2: pos[i].x, y2: pos[i].y, stroke: col, 'stroke-width': active ? 3 : 1.2, opacity: active ? 0.9 : 0.35 }, svg);
      });
      el('circle', { cx: cx, cy: cy, r: 42, fill: c.surface, stroke: c.ink, 'stroke-width': 2 }, svg);
      txt(svg, cx, cy + 5, 'Osho', { size: fs(15), weight: 700, fill: c.ink });
      SOURCES.forEach(function (s, i) {
        var p = pos[i], col = FAMILIES[s.fam].color, active = i === sel;
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': s.name, style: 'cursor:pointer;outline:none;' }, svg);
        el('circle', { cx: p.x, cy: p.y, r: active ? 12 : 9, fill: active ? col : c.surface, stroke: col, 'stroke-width': 2.5 }, g);
        var cosA = Math.cos(p.a), anchor = Math.abs(cosA) < 0.1 ? 'middle' : (cosA > 0 ? 'start' : 'end');
        var lx = p.x + (anchor === 'middle' ? 0 : (cosA > 0 ? 16 : -16)), ly = p.y + (anchor === 'middle' ? (Math.sin(p.a) > 0 ? 28 : -18) : 4);
        txt(g, lx, ly, s.short || s.name, { anchor: anchor, size: fs(11.5), weight: active ? 700 : 500, fill: active ? c.ink : c.ink2 });
        (function (idx) { keyClick(g, function () { sel = idx; draw(); }); })(i);
      });
      var s0 = SOURCES[sel];
      panel.innerHTML = '<div style="font-weight:700;color:var(--ink);"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + FAMILIES[s0.fam].color + ';margin-right:6px;"></span>' + s0.name + ' <span style="font-weight:400;color:var(--ink-muted);font-size:0.84rem;">(' + FAMILIES[s0.fam].name + ')</span></div>' +
        '<div style="color:var(--ink-secondary);margin-top:0.25rem;"><strong>What he took:</strong> ' + s0.took + '</div>' +
        '<div style="color:var(--ink-muted);margin-top:0.2rem;font-size:0.86rem;"><strong>Example:</strong> <em>' + s0.ex + '</em></div>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Test yourself
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-osho'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What was Osho’s birth name?', options: ['Rajneesh Kumar', 'Chandra Mohan Jain', 'Mohan Das Gandhi', 'Sheela Patel'], answer: 1, explanation: 'He was born Chandra Mohan Jain in 1931; “Rajneesh” was a childhood nickname, and “Osho” came only in 1989.' },
      { question: 'What was his profession before he became a full-time spiritual teacher?', options: ['Lawyer', 'Cloth merchant', 'Professor of philosophy', 'Doctor'], answer: 2, explanation: 'He taught philosophy, mainly at Jabalpur University, until 1966.' },
      { question: 'How was Osho’s “neo-sannyas” different from traditional sannyas?', options: ['It required celibacy', 'Disciples did not have to renounce the world, work or family', 'Only monks could join', 'It forbade meditation'], answer: 1, explanation: 'The renunciation was meant to be inner; sannyasins stayed in the world.' },
      { question: 'Why does Dynamic Meditation begin with chaotic breathing and catharsis?', options: ['To tire people out for sleep', 'Because Osho believed modern people are too tense to sit silently until they release that tension', 'It is an ancient Vedic ritual unchanged for 3,000 years', 'To raise money'], answer: 1, explanation: 'Activity first, then stillness comes by itself: the 15-minute “Stop!” stage is the heart of the method.' },
      { question: 'What did Osho mean by “witnessing”?', options: ['Giving evidence in court', 'Watching thoughts, feelings and actions without judging or following them', 'Converting others', 'Studying scripture'], answer: 1, explanation: 'Witnessing (sakshi) is awareness itself; its deepest state he called no-mind.' },
      { question: '“Zorba the Buddha” combines which two ideals?', options: ['Wealth and poverty', 'Full enjoyment of life in the world, and deep inner silence and awareness', 'East and West trade', 'Science and politics'], answer: 1, explanation: 'Zorba (from Kazantzakis’s novel) stands for passionate worldly life, the Buddha for awareness. Osho wanted both at full strength.' },
      { question: 'What was Osho’s view of poverty?', options: ['A spiritual virtue, as Gandhi taught', 'A problem to be solved; a society needs wealth before it can become spiritual', 'Irrelevant', 'The goal of meditation'], answer: 1, explanation: 'This put him at odds with Gandhi and with socialism.' },
      { question: 'Who planned and carried out the 1984 salmonella attack in The Dalles, Oregon?', options: ['The US government', 'Ma Anand Sheela’s inner circle at Rajneeshpuram', 'Local ranchers', 'It was an accident'], answer: 1, explanation: 'Several members, including Sheela, were convicted. Osho was never charged with it.' },
      { question: 'What charges did Osho plead to in November 1985?', options: ['Murder', 'Immigration fraud, through an Alford plea', 'Tax evasion in India', 'None; he was acquitted'], answer: 1, explanation: 'He received a suspended sentence and a $400,000 fine and agreed to leave the United States.' },
      { question: 'Why did Osho deliberately contradict himself?', options: ['He forgot what he had said', 'He saw each statement as a device for particular listeners, and wanted to stop followers turning his words into a fixed doctrine', 'His translators made errors', 'To win debates'], answer: 1, explanation: 'Critics reply that this also made him impossible to hold to anything he said.' }
    ]);
  };
})();
