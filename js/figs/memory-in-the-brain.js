/* ==========================================================================
   RNLearn — Memory in the Brain (Memory, from Synapse to Silicon, Part 2)
   ========================================================================== */
(function () {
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
  function onTheme(fn) {
    if (!window.MutationObserver) return;
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    new MutationObserver(fn).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  function keyClick(node, fn) {
    node.addEventListener('click', fn);
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function onResize(fn) {
    var last = 0;
    window.addEventListener('resize', function () { var w = window.innerWidth; if (Math.abs(w - last) > 20) { last = w; fn(); } });
  }
  function scaler(svgWrap, base) { var k = Math.min(1.8, Math.max(1, base / (svgWrap.clientWidth || base))); return function (n) { return Math.round(n * k * 10) / 10; }; }
  function newSVG(svgWrap, container, H, label) { svgWrap.innerHTML = ''; var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)); return { W: W, svg: FIG.createSVG(svgWrap, W, H, label), fs: scaler(svgWrap, 360) }; }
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
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';

  /* Physics helpers */
  var KB = 1.380649e-23, EV = 1.602176634e-19, YEAR = 365.25 * 86400;
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function Qf(z) { return 0.5 * erfc(z / Math.SQRT2); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sci(v, d) {
    if (v === 0) return '0';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (Math.abs(e) < 3) return sig2(v);
    return m.toFixed(d === undefined ? 1 : d - 1) + ' × 10' + sup(e);
  }
  function oneIn(p) {
    if (p >= 0.5) return 'about 1 in 2 or worse';
    if (p < 1e-15) return 'less than 1 in 10' + sup(15);
    var n = 1 / p;
    if (n < 1e4) return '1 in ' + Math.round(n).toLocaleString('en-GB');
    return '1 in ' + sci(n, 2);
  }
  function sig2(v) { return Number(Number(v).toPrecision(2)).toLocaleString('en-GB', { maximumFractionDigits: 3 }); }
  function duration(s) {
    if (!isFinite(s) || s > 1e30) return 'longer than the age of the universe';
    var a = Math.abs(s);
    if (a < 1e-6) return sci(s * 1e9, 2) + ' ns';
    if (a < 1e-3) return sig2(s * 1e6) + ' µs';
    if (a < 1) return sig2(s * 1e3) + ' ms';
    if (a < 120) return sig2(s) + ' s';
    if (a < 7200) return sig2(s / 60) + ' minutes';
    if (a < 2 * 86400) return sig2(s / 3600) + ' hours';
    if (a < YEAR) return sig2(s / 86400) + ' days';
    if (a < 1e3 * YEAR) return sig2(s / YEAR) + ' years';
    if (a > 4.35e17) return sci(s / YEAR, 2) + ' years (longer than the age of the universe)';
    return sci(s / YEAR, 2) + ' years';
  }

  /* -----------------------------------------------------------------------
     Figure: series map
     ----------------------------------------------------------------------- */

  /* Series map */
  var MEM_PART = 2;
  var MEM_PARTS = [
    ['What Is Memory?', 'Distinguishable states, energy barriers against heat, writing and reading, bits, and the minimum energy to erase a bit.'],
    ['Memory in the Brain', 'Kinds of memory, the patient H.M., the hippocampus, consolidation and sleep, and the search for the engram.'],
    ['Neurons and Synapses', 'Membrane potentials, the action potential, synaptic transmission, Hebb’s rule, LTP and LTD, and molecular switches.'],
    ['Materials That Remember', 'Magnets, ferroelectrics, trapped charge and hysteresis: the physics that memory chips are built on.'],
    ['DRAM and SRAM, Inside the Cell', 'Capacitors, latches, sense amplifiers, refresh, leakage, row hammer and high-bandwidth memory.'],
    ['Flash and Storage', 'Floating gates and charge traps, tunnelling, multi-level cells, 3D NAND, wear, error correction and hard disks.'],
    ['Building a Memory Chip', 'Arrays, decoders and sense amplifiers, deep-trench and stacked capacitors, 3D stacks and the memory hierarchy.'],
    ['Emerging and Brain-Inspired Memory', 'MRAM, phase-change memory, memristors, ferroelectric transistors and computing inside memory.']
  ];
  FIG['fig-mem-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = MEM_PART, sel = CUR, N = MEM_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var SHORT = ['Basics', 'Brain', 'Synapse', 'Materials', 'DRAM', 'Flash', 'Chips', 'Future'];
    var cols = ['#7c3aed', '#16a34a', '#d97706', '#0e7490'];
    function colOf(i) { return cols[i === 0 ? 0 : i < 3 ? 1 : i < 4 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 520, per = narrow ? 4 : 8, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the eight parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + MEM_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + MEM_PARTS[sel - 1][0] + '.</strong> ' + MEM_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Purple: foundations (Part 1). Green: memory in living things (2–3). Amber: the physics of materials (4). Teal: memory chips (5–8).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };


  /* Timeline */
  var ERAS = [
    { name: 'Measuring memory', color: '#16a34a' },
    { name: 'Finding it in the brain', color: '#d97706' },
    { name: 'Maps, networks and engrams', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1881', icon: '📖', era: 0, sec: 5, title: 'Ribot’s law', text: 'Théodule Ribot notes that brain damage destroys recent memories more than old ones: an early hint that memories change after they are formed.' },
    { year: '1885', icon: '📉', era: 0, sec: 6, title: 'Forgetting and spacing', text: 'Hermann Ebbinghaus measures his own forgetting and finds that practice spread over days beats practice crammed into one session.' },
    { year: '1904', icon: '✍️', era: 1, sec: 8, title: 'The word “engram”', text: 'Richard Semon names the physical trace that an experience leaves in the brain.' },
    { year: '1950', icon: '🐀', era: 1, sec: 8, title: 'In search of the engram', text: 'Karl Lashley sums up thirty years of lesion experiments: no single spot of cortex holds a maze memory.' },
    { year: '1953', icon: '🏥', era: 1, sec: 5, title: 'H.M.’s operation', text: 'William Scoville removes much of both hippocampi from Henry Molaison to control his epilepsy. He can no longer form new lasting memories of facts and events.' },
    { year: '1956', icon: '7️⃣', era: 0, sec: 4, title: 'The magical number seven', text: 'George Miller describes the narrow limit on how many items the mind can hold at once.' },
    { year: '1960', icon: '🔤', era: 0, sec: 3, title: 'Sensory memory measured', text: 'George Sperling shows that a brief visual image holds most of a twelve-letter display for a fraction of a second.' },
    { year: '1962', icon: '⭐', era: 1, sec: 5, title: 'Mirror drawing', text: 'Brenda Milner finds that H.M. learns a mirror-drawing skill over three days without remembering any of the sessions.' },
    { year: '1971', icon: '📍', era: 2, sec: 7, title: 'Place cells', text: 'John O’Keefe and Jonathan Dostrovsky find hippocampal neurons that fire only when a rat is in a particular place.' },
    { year: '1972', icon: '🗂️', era: 0, sec: 3, title: 'Episodic and semantic', text: 'Endel Tulving separates memory for personal events from memory for facts.' },
    { year: '1974', icon: '🧮', era: 0, sec: 4, title: 'Working memory', text: 'Alan Baddeley and Graham Hitch replace the single short-term store with a working memory of cooperating parts.' },
    { year: '1982', icon: '🕸️', era: 2, sec: 8, title: 'Hopfield network', text: 'John Hopfield shows how a network can store patterns as energy valleys and recall a whole pattern from a fragment.' },
    { year: '1994', icon: '😴', era: 2, sec: 6, title: 'Replay in sleep', text: 'Matthew Wilson and Bruce McNaughton find that hippocampal cells active together during running fire together again during sleep.' },
    { year: '2005', icon: '🔷', era: 2, sec: 7, title: 'Grid cells', text: 'The Mosers’ group finds entorhinal neurons that fire in a triangular lattice across the floor of an enclosure.' },
    { year: '2012', icon: '💡', era: 2, sec: 8, title: 'An engram switched on', text: 'Tonegawa’s group reactivates a fear memory in mice by shining light on the tagged neurons that stored it; in 2013 they create a false one.' }
  ];
  FIG['fig-mem2-timeline'] = function (figEl) {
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
    var selected = 0;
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
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 40;
      var svg = FIG.createSVG(svgWrap, W, H, 'Timeline of key events');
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
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: kinds of memory
     ----------------------------------------------------------------------- */
  var KINDS = [
    { id: 'sens', level: 0, name: 'Sensory memory', col: '#0e7490', ex: 'The brief afterimage of a flash, or the echo that lets you “replay” a sentence you were not quite listening to.', last: 'A fraction of a second (vision) to a few seconds (hearing).', test: 'Sperling’s partial-report method (section 3).', brain: 'Sensory areas of the cortex.' },
    { id: 'work', level: 0, name: 'Short-term and working memory', col: '#0e7490', ex: 'Holding a phone number while you dial it, or doing mental arithmetic.', last: 'Seconds, while attended or rehearsed.', test: 'Digit span; the recency part of the serial position curve.', brain: 'Prefrontal cortex, with parietal and sensory areas.' },
    { id: 'long', level: 0, name: 'Long-term memory', col: '#7c3aed', ex: 'Everything you know and can do that was not learned in the last minute.', last: 'Minutes to a lifetime.', test: 'Recall or recognition after a delay; skills tested by performance.', brain: 'Many systems, below.' },
    { id: 'decl', level: 1, parent: 'long', name: 'Declarative (explicit)', col: '#16a34a', ex: 'Anything you can consciously recall and describe.', last: 'Minutes to a lifetime; recent memories are more fragile.', test: 'Free recall, cued recall, recognition.', brain: 'Hippocampus and medial temporal lobe to form; neocortex to store long-term.' },
    { id: 'nond', level: 1, parent: 'long', name: 'Nondeclarative (implicit)', col: '#d97706', ex: 'Knowledge shown only by changes in behaviour.', last: 'Often very long; skills are durable.', test: 'Improvement with practice, faster responses, conditioned reactions.', brain: 'Several systems: striatum, cerebellum, amygdala, sensory cortex.' },
    { id: 'epi', level: 2, parent: 'decl', name: 'Episodic', col: '#16a34a', ex: 'Your tenth birthday party: who was there, where, what happened.', last: 'Details fade and are reconstructed; vivid ones can last decades.', test: 'Recall of events with time and place.', brain: 'Hippocampus is essential, with prefrontal and parietal cortex.' },
    { id: 'sem', level: 2, parent: 'decl', name: 'Semantic', col: '#16a34a', ex: 'Lima is the capital of Peru; a dog is an animal.', last: 'Very long; strengthened by repeated use.', test: 'General knowledge, vocabulary, naming.', brain: 'Neocortex, especially the temporal lobes; hippocampus helps to learn new facts.' },
    { id: 'proc', level: 2, parent: 'nond', name: 'Procedural (skills and habits)', col: '#d97706', ex: 'Riding a bicycle, typing, H.M.’s mirror drawing.', last: 'Years, even without practice.', test: 'Speed and accuracy improve with practice.', brain: 'Striatum (basal ganglia), cerebellum, motor cortex.' },
    { id: 'prim', level: 2, parent: 'nond', name: 'Priming', col: '#d97706', ex: 'Seeing the word “table” makes “tab__” more likely to be completed as “table”, even unnoticed.', last: 'Minutes to days or longer.', test: 'Faster or biased responses to items seen before.', brain: 'Sensory and association cortex.' },
    { id: 'cond', level: 2, parent: 'nond', name: 'Conditioning', col: '#d97706', ex: 'Flinching at the sound of a dentist’s drill; Pavlov’s dogs salivating at a bell.', last: 'Long; fear memories are especially persistent.', test: 'A learned response to a cue.', brain: 'Amygdala (emotional responses), cerebellum (timed reflexes such as blinking).' }
  ];
  FIG['fig-mem2-kinds'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sel = 5, rows = [], out;
    var LABELS = ['By how long it lasts', 'Long-term memory splits into', 'And again into'];
    for (var lv = 0; lv < 3; lv++) {
      var cap = div('', container, LABELS[lv]);
      cap.style.cssText = 'font-family:var(--font-sans);font-size:0.78rem;color:var(--ink-muted);margin:' + (lv ? '0.5rem' : '0') + ' 0 0.25rem;';
      rows.push(div('', container));
      rows[lv].style.cssText = ROW_CSS;
    }
    var btns = KINDS.map(function (k, i) {
      var b = btn(k.name, rows[k.level]);
      b.style.borderLeft = '4px solid ' + k.col;
      b.addEventListener('click', function () { sel = i; show(); });
      return b;
    });
    out = div('', container); out.style.cssText = READ_CSS;
    function show() {
      var k = KINDS[sel], path = [k.name], p = k.parent;
      while (p) { var q = KINDS.filter(function (x) { return x.id === p; })[0]; path.unshift(q.name); p = q.parent; }
      btns.forEach(function (b, i) {
        var on = i === sel, anc = path.indexOf(KINDS[i].name) >= 0;
        b.classList.toggle('active', on);
        b.style.fontWeight = anc ? '700' : '';
      });
      out.innerHTML = '<strong>' + path.join(' › ') + '</strong><br><strong>Example:</strong> ' + k.ex + '<br><strong>How long:</strong> ' + k.last +
        '<br><strong>How it is tested:</strong> ' + k.test + '<br><strong>Brain regions:</strong> ' + k.brain;
    }
    show();
  };

  /* -----------------------------------------------------------------------
     Figure: serial position curve (two-store model)
     ----------------------------------------------------------------------- */
  FIG['fig-mem2-serial'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 20, delay = false, fast = false;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem2-s-l', label: 'List length', min: 10, max: 40, step: 5, value: L, unit: 'words', onChange: function (v) { L = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bD = btn('30 s distraction before recall: off', row), bF = btn('Presentation: slow (2 s per word)', row);
    bD.addEventListener('click', function () { delay = !delay; draw(); });
    bF.addEventListener('click', function () { fast = !fast; draw(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    function parts(i) {
      var base = 0.08 + 1.6 / L - (fast ? 0.04 : 0);
      var prim = (fast ? 0.2 : 0.45) * Math.exp(-(i - 1) / 1.6);
      var rec = delay ? 0 : 0.62 * Math.exp(-(L - i) / 1.9);
      return { ltm: Math.min(0.97, base + prim), p: Math.min(0.97, 1 - (1 - base - prim) * (1 - rec)) };
    }
    function draw() {
      bD.textContent = '30 s distraction before recall: ' + (delay ? 'on' : 'off');
      bF.textContent = 'Presentation: ' + (fast ? 'fast (1 s per word)' : 'slow (2 s per word)');
      bD.classList.toggle('active', delay); bF.classList.toggle('active', fast);
      var c = C(), A = newSVG(svgWrap, container, 250, 'Probability of recall against position in the list'), W = A.W, svg = A.svg, fs = A.fs;
      var Lx = 46, R = W - 12, T = 12, B = 206;
      function X(i) { return Lx + (i - 1) / (L - 1) * (R - Lx); }
      function Y(p) { return B - p * (B - T); }
      [0, 0.25, 0.5, 0.75, 1].forEach(function (p) {
        el('line', { x1: Lx, y1: Y(p), x2: R, y2: Y(p), stroke: c.border, 'stroke-dasharray': p ? '3 3' : '' }, svg);
        txt(svg, Lx - 6, Y(p) + 4, Math.round(p * 100) + '%', { anchor: 'end', size: fs(9.5), fill: c.muted });
      });
      var step = L <= 20 ? 1 : 5;
      for (var i = 1; i <= L; i++) if (i === 1 || i % step === 0) txt(svg, X(i), B + 15, String(i), { size: fs(9.5), fill: c.muted });
      txt(svg, (Lx + R) / 2, B + 34, 'position of the word in the list', { size: fs(10), fill: c.ink2 });
      var ptsL = [], ptsP = [];
      for (i = 1; i <= L; i++) { var q = parts(i); ptsL.push(X(i).toFixed(1) + ',' + Y(q.ltm).toFixed(1)); ptsP.push(X(i).toFixed(1) + ',' + Y(q.p).toFixed(1)); }
      el('polyline', { points: ptsL.join(' '), fill: 'none', stroke: c.faint, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
      el('polyline', { points: ptsP.join(' '), fill: 'none', stroke: c.accent, 'stroke-width': 2.4 }, svg);
      for (i = 1; i <= L; i++) el('circle', { cx: X(i), cy: Y(parts(i).p), r: L > 25 ? 2.5 : 3.5, fill: c.accent }, svg);
      var first = parts(1).p, mid = parts(Math.round(L / 2)).p, last = parts(L).p;
      out.innerHTML = 'First word: <strong>' + Math.round(first * 100) + '%</strong>. Middle: <strong>' + Math.round(mid * 100) + '%</strong>. Last word: <strong>' + Math.round(last * 100) + '%</strong>. ' +
        (delay ? 'The distraction has emptied short-term memory, so the recency bump is gone; primacy, which lives in long-term memory, is untouched.' :
          'The last few words are still in short-term memory at recall, giving the recency bump.') +
        (fast ? ' Fast presentation leaves less time to rehearse, so the primacy bump shrinks.' : '') +
        NOTE + 'Solid: total recall. Dashed: the long-term part (rehearsal and a baseline that falls with list length). A simple model, not real data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: brain regions (schematic)
     ----------------------------------------------------------------------- */
  var REGIONS = [
    { name: 'Hippocampus', col: '#16a34a', x: 300, y: 222, role: 'Forms new episodic and semantic memories, binds the parts of an experience together, maps places (place cells) and replays experiences during sleep.', harm: 'Damage on both sides causes anterograde amnesia for facts and events, as in H.M. and Clive Wearing, while skills and short-term memory survive.' },
    { name: 'Entorhinal cortex', col: '#0e7490', x: 238, y: 252, role: 'The main gateway between the hippocampus and the rest of the cortex; contains grid cells that track position.', harm: 'One of the first regions affected in Alzheimer’s disease, which is why getting lost and forgetting recent events are early signs.' },
    { name: 'Amygdala', col: '#dc2626', x: 226, y: 222, role: 'Attaches emotional significance to experiences; essential for learned fear; strengthens the storage of emotional events.', harm: 'Damage blunts fear conditioning; people may know a cue predicts a shock but show no bodily fear response.' },
    { name: 'Prefrontal cortex', col: '#7c3aed', x: 178, y: 140, role: 'Holds and manipulates information in working memory; organises encoding and searching; judges where and when a memory came from.', harm: 'Damage does not cause amnesia, but makes recall disorganised, increases false memories and confuses the source of memories.' },
    { name: 'Striatum (basal ganglia)', col: '#d97706', x: 292, y: 160, role: 'Learns habits and skills from repetition and reward: procedural memory.', harm: 'In Parkinson’s and Huntington’s diseases, learning new skills and habits is impaired, even when facts can still be learned.' },
    { name: 'Cerebellum', col: '#be185d', x: 458, y: 274, role: 'Fine-tunes and times movements; stores motor skills and timed reflexes such as a conditioned eyeblink.', harm: 'Damage makes movements clumsy and prevents learning of timed reflexes.' },
    { name: 'Neocortex (association areas)', col: '#475569', x: 400, y: 120, role: 'The long-term store of knowledge: facts, word meanings, faces and the details of consolidated memories.', harm: 'Damage to the front of the temporal lobes (semantic dementia) gradually erases the meanings of words and objects.' }
  ];
  FIG['fig-mem2-brain'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sel = 0;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var btns = REGIONS.map(function (r, i) { var b = btn((i + 1) + '. ' + r.name, row); b.addEventListener('click', function () { sel = i; draw(); }); return b; });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C();
      svgWrap.innerHTML = '';
      var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 600));
      var k = Math.min(1.25, W / 600), H = Math.round(360 * k);
      var svg = FIG.createSVG(svgWrap, W, H, 'Schematic side view of the brain with memory regions');
      var g = el('g', { transform: 'translate(' + ((W - 600 * k) / 2).toFixed(1) + ',0) scale(' + k.toFixed(4) + ')' }, svg);
      var dim = function (i) { return i === sel ? 0.85 : 0.28; };
      el('ellipse', { cx: 458, cy: 274, rx: 64, ry: 37, fill: REGIONS[5].col, 'fill-opacity': sel === 5 ? 0.55 : 0.12, stroke: c.muted, 'stroke-width': 1.2 }, g);
      el('path', { d: 'M 360,268 L 402,260 L 394,352 L 368,352 Z', fill: c.raised, stroke: c.muted, 'stroke-width': 1.2 }, g);
      el('path', { d: 'M 110,215 C 70,150 120,70 230,52 C 330,35 450,55 505,120 C 540,165 530,215 495,240 L 430,250 C 400,262 380,268 350,282 C 300,300 230,295 190,272 C 160,258 130,240 110,215 Z',
        fill: REGIONS[6].col, 'fill-opacity': sel === 6 ? 0.3 : 0.07, stroke: sel === 6 ? REGIONS[6].col : c.muted, 'stroke-width': sel === 6 ? 3 : 1.4 }, g);
      el('path', { d: 'M 140,230 C 170,200 230,190 260,205', fill: 'none', stroke: c.faint, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, g);
      txt(g, 120, 300, 'front', { size: 12, fill: c.muted });
      txt(g, 520, 330, 'back', { size: 12, fill: c.muted });
      el('ellipse', { cx: 178, cy: 140, rx: 50, ry: 44, fill: REGIONS[3].col, 'fill-opacity': dim(3) * 0.7, stroke: REGIONS[3].col, 'stroke-width': 1.2 }, g);
      el('ellipse', { cx: 292, cy: 160, rx: 42, ry: 22, fill: REGIONS[4].col, 'fill-opacity': dim(4) * 0.8, stroke: REGIONS[4].col, 'stroke-width': 1.2 }, g);
      el('path', { d: 'M 250,236 C 280,226 320,222 352,206 C 362,200 370,196 372,186', fill: 'none', stroke: REGIONS[0].col, 'stroke-opacity': sel === 0 ? 1 : 0.5, 'stroke-width': 15, 'stroke-linecap': 'round' }, g);
      el('ellipse', { cx: 238, cy: 252, rx: 20, ry: 10, fill: REGIONS[1].col, 'fill-opacity': dim(1), stroke: REGIONS[1].col }, g);
      el('circle', { cx: 226, cy: 222, r: 11, fill: REGIONS[2].col, 'fill-opacity': dim(2), stroke: REGIONS[2].col }, g);
      REGIONS.forEach(function (r, i) {
        var lx = r.x + (i === 2 ? -26 : i === 1 ? -30 : i === 0 ? 30 : 0), ly = r.y + (i === 0 ? 22 : i === 1 ? 16 : i === 2 ? -10 : 0);
        var hit = el('g', { tabindex: 0, role: 'button', 'aria-label': r.name, style: 'cursor:pointer' }, g);
        el('circle', { cx: lx, cy: ly, r: i === sel ? 13 : 11, fill: i === sel ? r.col : c.surface, stroke: r.col, 'stroke-width': 2 }, hit);
        txt(hit, lx, ly + 4.5, String(i + 1), { size: 12, weight: 700, fill: i === sel ? '#fff' : r.col });
        keyClick(hit, function () { sel = i; draw(); });
      });
      btns.forEach(function (b, i) { b.classList.toggle('active', i === sel); });
      var r = REGIONS[sel];
      out.innerHTML = '<strong>' + (sel + 1) + '. ' + r.name + '.</strong> ' + r.role + '<br><strong>When damaged:</strong> ' + r.harm +
        NOTE + 'Every region in the picture exists on both sides of the brain; the deep structures (1–5) are drawn as if seen through the surface.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spacing (toy model)
     ----------------------------------------------------------------------- */
  var SCHED = [
    { name: 'Cram (three reviews in the first hour)', t: [0.01, 0.02, 0.04], col: '#dc2626' },
    { name: 'Spaced (days 1, 3 and 7)', t: [1, 3, 7], col: '#d97706' },
    { name: 'Expanding (days 1, 4 and 14)', t: [1, 4, 14], col: '#16a34a' },
    { name: 'No reviews', t: [], col: '#64748b' }
  ];
  function spacingCurve(times, tEnd, n) {
    var S = 1, last = 0, k = 0, pts = [];
    function ret(dt) { return 1 / (1 + dt / (9 * S)); }
    for (var i = 0; i <= n; i++) {
      var t = i * tEnd / n;
      while (k < times.length && times[k] <= t) {
        var R = ret(times[k] - last);
        S = S * (1.3 + 6 * (1 - R)); last = times[k]; k++;
      }
      pts.push([t, ret(t - last)]);
    }
    return pts;
  }
  FIG['fig-mem2-spacing'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sel = 2, tEnd = 30;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var btns = SCHED.map(function (s, i) { var b = btn(s.name, row); b.style.borderLeft = '4px solid ' + s.col; b.addEventListener('click', function () { sel = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem2-sp-t', label: 'Test after', min: 7, max: 60, step: 1, value: tEnd, unit: 'days', onChange: function (v) { tEnd = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Chance of recall over time for four study schedules'), W = A.W, svg = A.svg, fs = A.fs;
      var Lx = 46, R = W - 12, T = 12, B = 198, tMax = 60;
      function X(t) { return Lx + t / tMax * (R - Lx); }
      function Y(p) { return B - p * (B - T); }
      [0, 0.5, 1].forEach(function (p) {
        el('line', { x1: Lx, y1: Y(p), x2: R, y2: Y(p), stroke: c.border, 'stroke-dasharray': p ? '3 3' : '' }, svg);
        txt(svg, Lx - 6, Y(p) + 4, Math.round(p * 100) + '%', { anchor: 'end', size: fs(9.5), fill: c.muted });
      });
      for (var d = 0; d <= 60; d += 10) txt(svg, X(d), B + 15, String(d), { size: fs(9.5), fill: c.muted });
      txt(svg, (Lx + R) / 2, B + 33, 'days since first study', { size: fs(10), fill: c.ink2 });
      el('line', { x1: X(tEnd), y1: T, x2: X(tEnd), y2: B, stroke: c.ink2, 'stroke-dasharray': '2 3' }, svg);
      var res = SCHED.map(function (s, i) {
        var pts = spacingCurve(s.t, tMax, 600);
        el('polyline', { points: pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '), fill: 'none', stroke: s.col, 'stroke-width': i === sel ? 2.8 : 1.3, opacity: i === sel ? 1 : 0.45 }, svg);
        if (i === sel) s.t.forEach(function (t) { el('circle', { cx: X(t), cy: Y(1), r: 4, fill: s.col }, svg); });
        return spacingCurve(s.t, tEnd, 1)[1][1];
      });
      btns.forEach(function (b, i) { b.classList.toggle('active', i === sel); });
      out.innerHTML = '<strong>' + SCHED[sel].name + ':</strong> about <strong>' + Math.round(res[sel] * 100) + '%</strong> chance of recall on day ' + tEnd + '. ' +
        'Others on the same day: ' + SCHED.map(function (s, i) { return i === sel ? null : s.name.split(' (')[0] + ' ' + Math.round(res[i] * 100) + '%'; }).filter(Boolean).join(', ') + '.' +
        NOTE + 'Toy model: recall fades as 1/(1 + t/9S), where S is the time (in days) to fall to 90%. Each review resets it and multiplies S by 1.3 + 6 × (amount forgotten). Dots mark the reviews.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: place cells and grid cells
     ----------------------------------------------------------------------- */
  FIG['fig-mem2-place'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 'place', running = false, steps = 0, MAX = 9000, raf = null;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bP = btn('Three place cells', row), bG = btn('One grid cell', row), bR = btn('Pause', row), bC = btn('Start again', row);
    var cwrap = div('', container); cwrap.style.cssText = 'display:flex;justify-content:center;';
    var cv = document.createElement('canvas'); cwrap.appendChild(cv);
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Path of a simulated rat in a square box, with spikes from place or grid cells');
    var out = div('', container); out.style.cssText = READ_CSS;
    var PC = [{ x: 0.27, y: 0.3, col: '#dc2626' }, { x: 0.72, y: 0.38, col: '#2563eb' }, { x: 0.48, y: 0.76, col: '#16a34a' }];
    var lam = 0.3, kk = 4 * Math.PI / (Math.sqrt(3) * lam), U = [0, 1, 2].map(function (j) { var a = j * Math.PI / 3 + 0.2; return [Math.cos(a), Math.sin(a)]; });
    var seed = 12345;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var pos, ang, path, spikes;
    function reset() { seed = 12345; pos = { x: 0.5, y: 0.5 }; ang = 0.3; path = [[0.5, 0.5]]; spikes = []; steps = 0; }
    function rate(x, y) {
      if (mode === 'place') return PC.map(function (p) { var d2 = (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y); return 0.22 * Math.exp(-d2 / (2 * 0.075 * 0.075)); });
      var g = 0; U.forEach(function (u) { g += Math.cos(kk * (u[0] * (x - 0.13) + u[1] * (y - 0.21))); });
      g = (g + 1.5) / 4.5; return [0.3 * Math.pow(Math.max(0, g), 4)];
    }
    function step() {
      ang += (rnd() - 0.5) * 0.7;
      var sp = 0.009, nx = pos.x + sp * Math.cos(ang), ny = pos.y + sp * Math.sin(ang);
      if (nx < 0.02 || nx > 0.98) { ang = Math.PI - ang; nx = pos.x; }
      if (ny < 0.02 || ny > 0.98) { ang = -ang; ny = pos.y; }
      pos = { x: nx, y: ny }; path.push([nx, ny]); steps++;
      rate(nx, ny).forEach(function (r, i) { if (rnd() < r) spikes.push([nx, ny, i]); });
    }
    var S = 300, dpr = 1;
    function size() {
      var w = Math.max(260, Math.min(420, (cwrap.clientWidth || container.clientWidth || 400) - 4));
      dpr = window.devicePixelRatio || 1; S = w;
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr); cv.style.width = w + 'px'; cv.style.height = w + 'px';
    }
    function render() {
      var c = C(), ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = c.surface; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = c.ink2; ctx.lineWidth = 2; ctx.strokeRect(1, 1, S - 2, S - 2);
      ctx.strokeStyle = c.faint; ctx.globalAlpha = 0.55; ctx.lineWidth = 1; ctx.beginPath();
      path.forEach(function (p, i) { var x = p[0] * S, y = p[1] * S; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke(); ctx.globalAlpha = 1;
      spikes.forEach(function (s) { ctx.fillStyle = mode === 'place' ? PC[s[2]].col : '#7c3aed'; ctx.beginPath(); ctx.arc(s[0] * S, s[1] * S, 2.6, 0, 2 * Math.PI); ctx.fill(); });
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(pos.x * S, pos.y * S, 5, 0, 2 * Math.PI); ctx.fill();
      bP.classList.toggle('active', mode === 'place'); bG.classList.toggle('active', mode === 'grid');
      bR.textContent = running ? 'Pause' : (steps >= MAX ? 'Finished' : 'Run');
      out.innerHTML = (mode === 'place' ? '<strong>Place cells:</strong> each neuron (red, blue, green) fires only in its own patch of the box, so which cells are active tells where the rat is.' :
        '<strong>Grid cell:</strong> one neuron fires at many places that form a triangular lattice, spaced about 30% of the box width apart here. Many grid cells with different spacings and offsets act as coordinates.') +
        ' ' + spikes.length + ' spikes in ' + Math.round(steps / 30) + ' simulated seconds.' + NOTE + 'Firing rate peaks at each field centre; each spike is drawn at the rat’s position at the time.</span>';
    }
    function loop() {
      if (!running) return;
      for (var i = 0; i < 12 && steps < MAX; i++) step();
      if (steps >= MAX) running = false;
      render();
      if (running) raf = requestAnimationFrame(loop);
    }
    function start() { if (!running && steps < MAX) { running = true; raf = requestAnimationFrame(loop); } }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); render(); }
    bP.addEventListener('click', function () { mode = 'place'; reset(); stop(); start(); });
    bG.addEventListener('click', function () { mode = 'grid'; reset(); stop(); start(); });
    bR.addEventListener('click', function () { if (running) stop(); else start(); });
    bC.addEventListener('click', function () { reset(); stop(); start(); });
    reset(); size(); render();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && steps === 0) start(); }); }, { threshold: 0.2 });
      io.observe(cv);
    } else start();
    onResize(function () { size(); render(); });
    onTheme(render);
  };

  /* -----------------------------------------------------------------------
     Figure: Hopfield network
     ----------------------------------------------------------------------- */
  var HOP_PICS = {
    'Cross': ['##......##', '###....###', '.###..###.', '..######..', '...####...', '...####...', '..######..', '.###..###.', '###....###', '##......##'],
    'Diamond': ['....##....', '...####...', '..######..', '.########.', '##########', '##########', '.########.', '..######..', '...####...', '....##....'],
    'Letter T': ['##########', '##########', '##########', '...####...', '...####...', '...####...', '...####...', '...####...', '...####...', '...####...'],
    'Letter E': ['##########', '##########', '###.......', '###.......', '##########', '##########', '###.......', '###.......', '##########', '##########']
  };
  var HOP_NAMES = Object.keys(HOP_PICS);
  function hopPattern(rows) { var p = []; rows.forEach(function (r) { for (var i = 0; i < 10; i++) p.push(r.charAt(i) === '#' ? 1 : -1); }); return p; }
  function hopWeights(pats) {
    var N = 100, w = new Float64Array(N * N);
    pats.forEach(function (p) { for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) if (i !== j) w[i * N + j] += p[i] * p[j] / N; });
    return w;
  }
  FIG['fig-mem2-hopfield'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var target = 0, noise = 25, extra = 0, timer = null, state = [], order = [], pos = 0, sweeps = 0;
    var seed = 777;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var row = div('', container); row.style.cssText = ROW_CSS;
    var pbtns = HOP_NAMES.map(function (n, i) { var b = btn(n, row); b.addEventListener('click', function () { target = i; damage(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem2-h-n', label: 'Units flipped', min: 0, max: 70, step: 5, value: noise, unit: '%', onChange: function (v) { noise = v; damage(); } });
    FIG.slider(ctr, { id: 'mem2-h-x', label: 'Extra random memories stored', min: 0, max: 20, step: 1, value: extra, onChange: function (v) { extra = v; build(); damage(); } });
    var row2 = div('', container); row2.style.cssText = ROW_CSS;
    var bGo = btn('Recall', row2), bDm = btn('Damage again', row2);
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    var pats, w;
    function build() {
      seed = 777;
      pats = HOP_NAMES.map(function (n) { return hopPattern(HOP_PICS[n]); });
      for (var k = 0; k < extra; k++) { var p = []; for (var i = 0; i < 100; i++) p.push(rnd() < 0.5 ? 1 : -1); pats.push(p); }
      w = hopWeights(pats);
    }
    function overlap(a, b) { var s = 0; for (var i = 0; i < 100; i++) s += a[i] * b[i]; return s / 100; }
    function damage() {
      if (timer) { clearInterval(timer); timer = null; }
      state = pats[target].slice();
      var idx = []; for (var i = 0; i < 100; i++) idx.push(i);
      for (i = 99; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
      for (i = 0; i < Math.round(noise); i++) state[idx[i]] *= -1;
      sweeps = 0; pos = 100; draw(-1);
    }
    function update1() {
      if (pos >= 100) { order = []; for (var i = 0; i < 100; i++) order.push(i); for (i = 99; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; } pos = 0; sweeps++; }
      var u = order[pos++], h = 0;
      for (var k = 0; k < 100; k++) h += w[u * 100 + k] * state[k];
      var nv = h >= 0 ? 1 : -1, changed = nv !== state[u];
      state[u] = nv;
      return { u: u, changed: changed };
    }
    function stable() {
      for (var i = 0; i < 100; i++) { var h = 0; for (var k = 0; k < 100; k++) h += w[i * 100 + k] * state[k]; if ((h >= 0 ? 1 : -1) !== state[i]) return false; }
      return true;
    }
    function recall() {
      if (timer) return;
      timer = setInterval(function () {
        var last = -1;
        for (var r = 0; r < 4; r++) last = update1().u;
        var done = stable() || sweeps > 12;
        draw(last);
        if (done) { clearInterval(timer); timer = null; draw(-1, true); }
      }, 30);
    }
    bGo.addEventListener('click', recall);
    bDm.addEventListener('click', damage);
    function draw(hi, done) {
      var c = C(), A = newSVG(svgWrap, container, 10, 'Hopfield network state');
      var W = A.W, cell = Math.max(14, Math.min(26, Math.floor((W - 30) / 21))), gap = 26, total = cell * 20 + gap;
      svgWrap.innerHTML = '';
      var H = cell * 10 + 26, svg = FIG.createSVG(svgWrap, W, H, 'Left: the stored pattern. Right: the network state'), x0 = (W - total) / 2;
      function grid(p, ox, label, mark) {
        txt(svg, ox + cell * 5, 13, label, { size: 11, fill: c.ink2 });
        for (var i = 0; i < 100; i++) {
          var r = Math.floor(i / 10), q = i % 10;
          el('rect', { x: ox + q * cell + 0.5, y: 20 + r * cell + 0.5, width: cell - 1, height: cell - 1, rx: 2, fill: p[i] > 0 ? c.accent : c.raised, stroke: i === mark ? c.warn : 'none', 'stroke-width': 2 }, svg);
        }
      }
      grid(pats[target], x0, 'stored', -1);
      grid(state, x0 + cell * 10 + gap, done ? 'recalled' : (sweeps ? 'recalling…' : 'cue'), hi);
      pbtns.forEach(function (b, i) { b.classList.toggle('active', i === target); });
      var m = overlap(state, pats[target]), best = 0, bm = -2;
      pats.forEach(function (p, i) { var o = Math.abs(overlap(state, p)); if (o > bm) { bm = o; best = i; } });
      var wrong = Math.round((1 - m) * 50);
      var msg = 'Units that match the stored ' + HOP_NAMES[target].toLowerCase() + ': <strong>' + (100 - wrong) + ' of 100</strong>.';
      if (done) {
        if (m === 1) msg += ' <strong>Perfect recall.</strong> The cue rolled downhill into the right valley.';
        else if (m === -1) msg += ' <strong>The network fell into the inverted picture</strong>, which has exactly the same energy: too much damage put the cue on the wrong side of the hill.';
        else if (best !== target && bm > 0.9) msg += ' <strong>It recalled a different memory</strong>: the cue was closer to another valley.';
        else if (m > 0.9) msg += ' <strong>Nearly right</strong>, with a few units stuck: the valleys of different memories are starting to interfere.';
        else msg += ' <strong>Recall failed</strong>: the network settled in a false valley that mixes several memories.';
      }
      out.innerHTML = msg + NOTE + pats.length + ' memories stored in a network of 100 units (the four pictures' + (extra ? ' plus ' + extra + ' random patterns' : '') + '). Random patterns can be stored reliably up to about 14; similar pictures interfere sooner.</span>';
    }
    build(); damage();
    onResize(function () { draw(-1); });
    onTheme(function () { draw(-1); });
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-mem2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'After his 1953 operation, H.M. could no longer…', options: ['Speak', 'Form new lasting memories of facts and events', 'Learn any new motor skill', 'Hold a few digits in mind'], answer: 1, explanation: 'His anterograde amnesia was for declarative memory. His digit span and his ability to learn skills such as mirror drawing were normal.' },
      { question: 'Which kind of memory is “I know Lima is the capital of Peru”?', options: ['Episodic', 'Semantic', 'Procedural', 'Priming'], answer: 1, explanation: 'A fact without a memory of when or where it was learned is semantic.' },
      { question: 'About how many meaningful chunks can working memory hold when rehearsal is prevented?', options: ['1', '3 to 5', '12 to 15', 'Unlimited'], answer: 1, explanation: 'Miller’s “seven plus or minus two” is generous; Cowan’s review put the core limit near four.' },
      { question: 'Counting backwards for 30 seconds before recalling a list removes…', options: ['The primacy effect', 'The recency effect', 'Both', 'Neither'], answer: 1, explanation: 'The distraction empties short-term memory, which held the last items (Glanzer and Cunitz, 1966).' },
      { question: 'Ribot’s law says that brain damage usually…', options: ['Spares recent memories more than old ones', 'Spares old memories more than recent ones', 'Affects all memories equally', 'Only affects skills'], answer: 1, explanation: 'Recent memories still depend on the hippocampus; older ones have been consolidated into the cortex.' },
      { question: 'Why might the brain have both a fast learner (hippocampus) and a slow one (cortex)?', options: ['To save energy', 'So new learning does not overwrite old knowledge stored in overlapping connections', 'Because the cortex cannot store anything', 'For no reason; it is an accident'], answer: 1, explanation: 'Complementary learning systems avoid catastrophic interference: the hippocampus replays new episodes to teach the cortex gradually.' },
      { question: 'A place cell fires when…', options: ['A rat sees a particular object', 'A rat is in a particular location', 'A rat is asleep', 'A rat hears a tone'], answer: 1, explanation: 'O’Keefe and Dostrovsky found hippocampal cells with place fields in 1971.' },
      { question: 'Grid cells fire at locations that form…', options: ['A single blob', 'A triangular (hexagonal) lattice', 'Random points', 'A spiral'], answer: 1, explanation: 'Found in the entorhinal cortex by the Mosers’ group in 2005.' },
      { question: 'In a Hopfield network, a stored memory is…', options: ['A single unit', 'A valley (minimum) in an energy landscape', 'A file at an address', 'An image stored in one connection'], answer: 1, explanation: 'Updates only lower the energy, so a partial cue rolls down into the nearest stored pattern.' },
      { question: 'Roughly how many random patterns can a Hopfield network of N units store?', options: ['N²', 'N', '0.14 N', 'log N'], answer: 2, explanation: 'Recall breaks down above about 0.138 N (Amit, Gutfreund and Sompolinsky, 1985).' }
    ]);
  };
})();
