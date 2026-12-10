/* ==========================================================================
   RNLearn — Beyond Newton (The Clockwork and the Field, Part 10)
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
    if (o.rotate) t.setAttribute('transform', 'rotate(' + o.rotate + ' ' + x + ' ' + y + ')');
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
  function choices(parent, labels, initial, onPick) {
    var row = div('', parent); row.style.cssText = ROW_CSS;
    var bs = labels.map(function (l, i) {
      var b = btn(l, row);
      b.addEventListener('click', function () { set(i); onPick(i); });
      return b;
    });
    function set(i) { bs.forEach(function (b, j) { b.classList.toggle('active', i === j); b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); }); }
    set(initial);
    return { set: set };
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
    var last = window.innerWidth;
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
  var BLUE = '#2563eb', AMBER = '#d97706', GREEN = '#16a34a', PURPLE = '#7c3aed', TEAL = '#0e7490', RED = '#dc2626';

  /* Physics constants and maths helpers */
  var KB = 1.380649e-23, NA = 6.02214076e23, R_GAS = 8.314462618, H_PL = 6.62607015e-34, AMU = 1.66053907e-27, EV = 1.602176634e-19;
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function lnChoose(n, k) { if (k < 0 || k > n) return -Infinity; return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '.': '·' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sig(v, d) { d = d || 3; if (!isFinite(v)) return '∞'; return Number(Number(v).toPrecision(d)).toLocaleString('en-GB', { maximumFractionDigits: 6 }); }
  function sci(v, d) {
    if (v === 0) return '0';
    if (!isFinite(v)) return '∞';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (e >= -2 && e < 4) return sig(v, d || 3);
    var ms = m.toFixed((d || 3) - 1);
    if (ms.indexOf('10') === 0) { e += 1; ms = (m / 10).toFixed((d || 3) - 1); }
    return ms + ' × 10' + sup(e);
  }
  function pow10(e) { return '10' + sup(e); }

  /* A simple axis frame: linear or log10 on each axis. Returns mapping functions. */
  function frame(svg, c, fs, o) {
    var L = o.L, R = o.R, T = o.T, B = o.B;
    function mapX(v) { var a = o.logX ? Math.log10(v) : v, a0 = o.logX ? Math.log10(o.x0) : o.x0, a1 = o.logX ? Math.log10(o.x1) : o.x1; return L + (a - a0) / (a1 - a0) * (R - L); }
    function mapY(v) { var a = o.logY ? Math.log10(v) : v, a0 = o.logY ? Math.log10(o.y0) : o.y0, a1 = o.logY ? Math.log10(o.y1) : o.y1; return B - (a - a0) / (a1 - a0) * (B - T); }
    (o.xt || []).forEach(function (t) {
      var v = t[0], x = mapX(v);
      if (o.grid !== false) el('line', { x1: x, y1: T, x2: x, y2: B, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: x, y1: B, x2: x, y2: B + 4, stroke: c.muted }, svg);
      txt(svg, x, B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    (o.yt || []).forEach(function (t) {
      var v = t[0], y = mapY(v);
      if (o.grid !== false) el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, L - 5, y + 3.5, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: L, y1: B, x2: R, y2: B, stroke: c.muted }, svg);
    el('line', { x1: L, y1: T, x2: L, y2: B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (L + R) / 2, B + 31, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) txt(svg, 12, (T + B) / 2, o.yl, { size: fs(10), fill: c.ink2, rotate: -90 });
    return { X: mapX, Y: mapY };
  }
  function line(svg, pts, col, w, extra) {
    if (pts.length < 2) return null;
    var a = { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-linejoin': 'round' };
    for (var k in (extra || {})) a[k] = extra[k];
    return el('polyline', a, svg);
  }
  function ticks(a, b, step, fmt) { var out = []; for (var v = a; v <= b + 1e-9; v += step) out.push([v, fmt ? fmt(v) : sig(v, 3)]); return out; }
  function logTicks(e0, e1, every) { var out = []; for (var e = e0; e <= e1; e += (every || 1)) out.push([Math.pow(10, e), pow10(e)]); return out; }

  /* Series map */
  var CP_PARTS = [
    ['Motion and Its Description', 'Galileo’s experiments, position, velocity and acceleration, vectors, free fall and projectiles.', 'Motion'],
    ['Newton’s Laws', 'Inertia, force and mass, action and reaction, friction, momentum and collisions.', 'Newton'],
    ['Energy and Work', 'Kinetic and potential energy, work, conservation of energy, power and machines.', 'Energy'],
    ['Rotation', 'Torque, moment of inertia, angular momentum, rolling, spinning tops and gyroscopes.', 'Rotation'],
    ['Gravity and Orbits', 'Kepler’s laws, universal gravitation, orbits and escape, tides and slingshots.', 'Gravity'],
    ['Oscillations and Chaos', 'Simple harmonic motion, damping, resonance, pendulums and the double pendulum’s chaos.', 'Chaos'],
    ['Waves and Sound', 'Travelling and standing waves, superposition, harmonics, beats, the Doppler effect and shock waves.', 'Waves'],
    ['Electricity and Magnetism', 'Charge and Coulomb’s law, fields and potential, circuits, magnetism and Faraday’s induction.', 'E & M'],
    ['Maxwell and Light', 'Maxwell’s equations, electromagnetic waves, the speed of light, refraction, lenses and interference.', 'Light'],
    ['Beyond Newton', 'Least action, Lagrange and Hamilton, Noether’s theorem, special relativity and the limits of classical physics.', 'Beyond']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = CP_PART, sel = CUR, N = CP_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, TEAL];
    function colOf(i) { return cols[i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 5 : 10, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the ten parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + CP_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, CP_PARTS[i][2], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + CP_PARTS[sel - 1][0] + '.</strong> ' + CP_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: mechanics (Parts 1–4). Green: gravity, oscillations and waves (5–7). Amber: electricity, magnetism and light (8–9). Teal: beyond Newton (10).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  }

  /* Approximate visible colour of a wavelength in nm (grey outside 380–750 nm) */
  function wlRGB(nm) {
    var r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return 'rgb(150,150,160)';
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }

  /* Colour string to RGB triple */
  function rgbOf(col) { var t = document.createElement('canvas').getContext('2d'); t.fillStyle = '#000'; t.fillStyle = col; var h = t.fillStyle; if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [230, 230, 230]; }

  /* Timeline */
  function timeline(figEl, ERAS, EVENTS) {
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
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 34;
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
  }

  /* Canvas that fills its container width */
  function canvasIn(wrap, container, H, label) {
    wrap.innerHTML = '';
    var W = Math.max(300, Math.round(wrap.clientWidth || container.clientWidth || 680));
    var cc = FIG.createCanvas(wrap, W, H);
    cc.canvas.style.width = '100%';
    cc.canvas.setAttribute('role', 'img');
    cc.canvas.setAttribute('aria-label', label);
    return { ctx: cc.ctx, W: W, H: H };
  }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  var CP_PART = 10;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-cp10-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Principles of least action', color: AMBER },
      { name: 'The crisis of light', color: BLUE },
      { name: 'Relativity', color: TEAL }
    ], [
      { year: '1662', icon: '💡', era: 0, sec: 3, title: 'Fermat’s least time', text: 'Pierre de Fermat derives the law of refraction by assuming light takes the quickest path.' },
      { year: '1744', icon: '📏', era: 0, sec: 3, title: 'Least action', text: 'Pierre-Louis Moreau de Maupertuis proposes that nature always minimises a quantity he calls action; Leonhard Euler puts the idea on a mathematical footing the same year.' },
      { year: '1788', icon: '📘', era: 0, sec: 4, title: 'Mécanique analytique', text: 'Joseph-Louis Lagrange rewrites all of mechanics without a single diagram, using energies instead of forces.' },
      { year: '1834', icon: '🇮🇪', era: 0, sec: 4, title: 'Hamilton', text: 'William Rowan Hamilton recasts mechanics in a form that later becomes the language of quantum theory.' },
      { year: '1887', icon: '🪞', era: 1, sec: 5, title: 'Michelson and Morley', text: 'The most sensitive experiment of its day fails to detect Earth’s motion through the ether.' },
      { year: '1905', icon: '⏱️', era: 2, sec: 6, title: 'Special relativity', text: 'Albert Einstein, a patent examiner in Bern, takes the speed of light to be the same for all observers; time and space adjust. Months later: E = mc².' },
      { year: '1908', icon: '🧊', era: 2, sec: 7, title: 'Spacetime', text: 'Hermann Minkowski: “Henceforth space by itself, and time by itself, are doomed to fade away into mere shadows.”' },
      { year: '1918', icon: '🔁', era: 0, sec: 4, title: 'Noether’s theorem', text: 'Emmy Noether proves that every continuous symmetry of the action gives a conservation law.' },
      { year: '1971', icon: '✈️', era: 2, sec: 6, title: 'Clocks round the world', text: 'Joseph Hafele and Richard Keating fly atomic clocks around the world and find the time differences relativity predicts.' }
    ]);
  };

  /* Least action */
  FIG['fig-cp-action'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 3, nW = 1, T = 2;
    choices(container, ['One hump', 'Two humps', 'Three humps'], 0, function (i) { nW = i + 1; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-ac-a', label: 'Size of the change to the true path (m)', min: -4, max: 4, step: 0.5, value: a, onChange: function (x) { a = x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function y(t, aa) { return G * t * (T - t) / 2 + aa * Math.sin(nW * Math.PI * t / T); }
    function S(aa) { var s = 0, N = 400, h = T / N; for (var i = 0; i < N; i++) { var t = (i + 0.5) * h, v = (y(t + 1e-4, aa) - y(t - 1e-4, aa)) / 2e-4; s += (0.5 * v * v - G * y(t, aa)) * h; } return s; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'The true path of a thrown ball compared with a changed path, and the action of each'), svg = A.svg, fs = A.fs, W = A.W, wide = W > 560;
      var F = frame(svg, c, fs, { L: 50, R: wide ? W * 0.55 : W - 14, T: 12, B: 220, x0: 0, x1: 2, y0: -4, y1: 10, xt: ticks(0, 2, 0.5), yt: ticks(-4, 10, 2), xl: 'time (s)', yl: 'height (m)' });
      function path(aa, col, wdt, dash) { var pts = []; for (var i = 0; i <= 100; i++) { var t = i / 100 * T; pts.push(F.X(t).toFixed(1) + ',' + F.Y(y(t, aa)).toFixed(1)); } el('polyline', { points: pts.join(' '), fill: 'none', stroke: col, 'stroke-width': wdt, 'stroke-dasharray': dash || '' }, svg); }
      path(0, BLUE, 2.5, '5 4'); if (a !== 0) path(a, AMBER, 2.5);
      el('circle', { cx: F.X(0), cy: F.Y(0), r: 5, fill: c.ink }, svg); el('circle', { cx: F.X(2), cy: F.Y(0), r: 5, fill: c.ink }, svg);
      if (wide) {
        var g = el('g', { transform: 'translate(' + (W * 0.55 + 20).toFixed(1) + ',0)' }, svg), F2 = frame(g, c, fs, { L: 44, R: W * 0.45 - 34, T: 12, B: 220, x0: -4, x1: 4, y0: -35, y1: 30, xt: ticks(-4, 4, 2), yt: ticks(-30, 30, 15), xl: 'size of change (m)', yl: 'action (J s per kg)' });
        var pts = []; for (var k = -40; k <= 40; k++) { var aa = k / 10; pts.push(F2.X(aa).toFixed(1) + ',' + F2.Y(Math.min(30, S(aa))).toFixed(1)); }
        el('polyline', { points: pts.join(' '), fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, g);
        el('circle', { cx: F2.X(a), cy: F2.Y(Math.min(30, S(a))), r: 6, fill: AMBER, stroke: c.ink }, g);
        el('circle', { cx: F2.X(0), cy: F2.Y(S(0)), r: 4, fill: BLUE }, g);
      }
      var s0 = S(0), s1 = S(a);
      out.innerHTML = 'Action of the true path (blue, dashed): <strong>' + s0.toFixed(1) + '</strong> J s per kg. Action of the changed path (amber): <strong>' + s1.toFixed(1) + '</strong>' + (a === 0 ? ' (the same path).' : ', larger by ' + (s1 - s0).toFixed(1) + '.') +
        NOTE + 'A ball thrown up and caught 2 seconds later at the same spot. Of all the paths between those two moments, the one it actually follows is the one that makes the action, the total of kinetic minus potential energy over time, as small as possible. Every other path, however you change it, has more.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Light clock */
  FIG['fig-cp-lightclock'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var b = 0.6, tS = 0, last = null, lw = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-lc-v', label: 'Speed of the moving clock (fraction of c)', min: 0, max: 0.95, step: 0.05, value: b, onChange: function (x) { b = x; tS = 0; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function gam() { return 1 / Math.sqrt(1 - b * b); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Two light clocks, one at rest and one moving; the moving clock’s light travels a longer diagonal path and ticks more slowly'), svg = A.svg, fs = A.fs, W = A.W;
      var Hc = 160;
      function clock(x0, y0, label, tLocal, xs, trail) {
        var ph = tLocal % 2, yy = ph < 1 ? y0 + Hc - ph * Hc : y0 + (ph - 1) * Hc;
        el('rect', { x: x0 + xs - 26, y: y0 - 6, width: 52, height: 6, fill: c.ink2 }, svg); el('rect', { x: x0 + xs - 26, y: y0 + Hc, width: 52, height: 6, fill: c.ink2 }, svg);
        if (trail) el('polyline', { points: trail, fill: 'none', stroke: AMBER, 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, svg);
        el('circle', { cx: x0 + xs, cy: yy, r: 5, fill: AMBER }, svg);
        txt(svg, x0 + xs, y0 + Hc + (label.indexOf('moving') === 0 ? 38 : 22), label, { size: fs(10), fill: c.ink2 });
        txt(svg, x0 + xs, y0 - 14, 'ticks: ' + Math.floor(tLocal / 2), { size: fs(10), weight: 700, fill: c.ink });
      }
      var g = gam(), tM = tS / g, xRest = W > 520 ? 70 : 36, xBase = W > 520 ? 160 : 100, span = W - xBase - 10, speed = b * Hc;
      clock(xRest, 30, 'clock at rest', tS, 0, null);
      var xs = (speed * tS) % Math.max(1, span - 30);
      var tr = [], tStart = Math.max(0, tS - 2 * g);
      for (var k = 0; k <= 40; k++) { var tt = tStart + (tS - tStart) * k / 40, pp = (tt / g) % 2, yy = pp < 1 ? 30 + Hc - pp * Hc : 30 + (pp - 1) * Hc, xx = xBase + ((speed * tt) % Math.max(1, span - 30)); tr.push(xx.toFixed(1) + ',' + yy.toFixed(1)); }
      var trS = []; for (var j = 1; j < tr.length; j++) { if (Math.abs(parseFloat(tr[j]) - parseFloat(tr[j - 1])) > 50) trS = []; trS.push(tr[j]); }
      clock(xBase, 30, 'moving clock (' + b + 'c)', tM, xs, trS.join(' '));
    }
    function write() {
      var g = gam();
      out.innerHTML = 'At <strong>' + b + 'c</strong>, the time-dilation factor γ = 1/√(1 − v²/c²) is <strong>' + g.toFixed(3) + '</strong>: while the clock at rest ticks ' + g.toFixed(2) + ' times, the moving one ticks once.' +
        NOTE + 'Each clock is a pulse of light bouncing between two mirrors. Seen from the ground, the moving clock’s light must travel a longer, diagonal path, and since light’s speed is the same for everyone, each tick takes longer. Every process in the moving frame, from atomic vibrations to heartbeats, slows by the same factor. The animation is slowed so the light is visible.</span>';
    }
    write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      tS += dt * 1.2; draw();
      if (ts - lw > 300) { write(); lw = ts; }
    });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Spacetime diagram */
  FIG['fig-cp-spacetime'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var b = 0.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-st-v', label: 'Speed of the moving observer (fraction of c)', min: -0.6, max: 0.6, step: 0.1, value: b, onChange: function (x) { b = Math.round(x * 10) / 10; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var EV = [{ n: 'A', x: -1.5, t: 1, col: RED }, { n: 'B', x: 1.5, t: 1, col: GREEN }, { n: 'C', x: 0.5, t: 2.4, col: PURPLE }];
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 320, 'A spacetime diagram with light cones, the axes of a moving observer, and three events'), svg = A.svg, fs = A.fs, W = A.W;
      svg.style.overflow = 'hidden';
      var cx = W / 2, cy = 300, sc = Math.min(90, (W - 30) / 6.2);
      function X(x) { return cx + x * sc; } function Y(t) { return cy - t * sc; }
      for (var k = -3; k <= 3; k++) el('line', { x1: X(k), y1: Y(0), x2: X(k), y2: Y(2.7), stroke: c.border }, svg);
      for (var m = 0; m <= 2; m++) el('line', { x1: X(-3), y1: Y(m), x2: X(3), y2: Y(m), stroke: c.border }, svg);
      el('polygon', { points: X(0) + ',' + Y(0) + ' ' + X(2.7) + ',' + Y(2.7) + ' ' + X(-2.7) + ',' + Y(2.7), fill: AMBER, 'fill-opacity': 0.1 }, svg);
      el('line', { x1: X(0), y1: Y(0), x2: X(2.7), y2: Y(2.7), stroke: AMBER, 'stroke-width': 1.5 }, svg); el('line', { x1: X(0), y1: Y(0), x2: X(-2.7), y2: Y(2.7), stroke: AMBER, 'stroke-width': 1.5 }, svg);
      el('line', { x1: X(-3), y1: Y(0), x2: X(3), y2: Y(0), stroke: c.ink2, 'stroke-width': 1.5 }, svg); el('line', { x1: X(0), y1: Y(0), x2: X(0), y2: Y(2.8), stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      txt(svg, X(3) - 4, Y(0) - 10, 'x', { anchor: 'end', size: fs(11), fill: c.ink2 }); txt(svg, X(0) + 6, Y(2.8) + 4, 't', { anchor: 'start', size: fs(11), fill: c.ink2 });
      txt(svg, X(2.7) - 4, Y(2.7) + 14, 'light', { anchor: 'end', size: fs(10), fill: AMBER });
      var tl = 2.6 / Math.sqrt(1 + b * b);
      el('line', { x1: X(0), y1: Y(0), x2: X(b * tl), y2: Y(tl), stroke: BLUE, 'stroke-width': 2.5 }, svg);
      txt(svg, X(b * tl) + 6, Y(tl) + 2, 't′', { anchor: 'start', size: fs(11), weight: 700, fill: BLUE });
      var xl = 2.9 / Math.sqrt(1 + b * b);
      el('line', { x1: X(-xl), y1: Y(-b * xl), x2: X(xl), y2: Y(b * xl), stroke: BLUE, 'stroke-width': 2.5 }, svg);
      txt(svg, X(xl), Y(b * xl) - 8, 'x′', { anchor: 'end', size: fs(11), weight: 700, fill: BLUE });
      var g = 1 / Math.sqrt(1 - b * b);
      EV.forEach(function (e) {
        var ts = (e.t - b * e.x) / (1 - b * b), xs = b * ts;
        el('line', { x1: X(e.x), y1: Y(e.t), x2: X(xs), y2: Y(ts), stroke: e.col, 'stroke-dasharray': '3 3', 'stroke-opacity': b === 0 ? 0 : 0.7 }, svg);
        el('circle', { cx: X(e.x), cy: Y(e.t), r: 7, fill: e.col }, svg);
        txt(svg, X(e.x) + 10, Y(e.t) - 8, e.n, { anchor: 'start', size: fs(11), weight: 700, fill: e.col });
      });
      var tA = g * (EV[0].t - b * EV[0].x), tB = g * (EV[1].t - b * EV[1].x), tC = g * (EV[2].t - b * EV[2].x);
      var order = EV.map(function (e) { return [e.n, g * (e.t - b * e.x)]; }).sort(function (p, q) { return p[1] - q[1]; });
      out.innerHTML = 'Times measured by the moving observer (blue axes, ' + b + 'c): A at <strong>' + tA.toFixed(2) + '</strong>, B at <strong>' + tB.toFixed(2) + '</strong>, C at <strong>' + tC.toFixed(2) + '</strong>. Order: ' + order.map(function (p) { return p[0]; }).join(', ') + '.' +
        NOTE + 'Events A and B happen at the same time for the observer at rest (black axes), but not for a moving one: simultaneity is relative. Lines parallel to the tilted x′ axis join events the moving observer calls simultaneous (dashed). Units: years and light years, so light travels at 45°. C lies inside A’s light cone, so every observer agrees A comes before C, and A could have caused it.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-cp10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Fermat’s principle says light travels between two points along the path that…', options: ['Is shortest in distance', 'Takes the least time', 'Is straightest', 'Is longest'], answer: 1, explanation: 'Least time gives Snell’s law.' },
      { question: 'The action in Lagrangian mechanics is the total over time of…', options: ['Kinetic plus potential energy', 'Kinetic minus potential energy', 'Momentum', 'Force times distance'], answer: 1, explanation: 'L = T − V.' },
      { question: 'Noether’s theorem links conservation of energy to…', options: ['Symmetry under shifts in time', 'Friction', 'The speed of light', 'Gravity'], answer: 0, explanation: 'Laws that do not change with time conserve energy.' },
      { question: 'The Michelson–Morley experiment found…', options: ['The ether wind', 'No sign of Earth’s motion through an ether', 'The speed of sound', 'Gravitational waves'], answer: 1, explanation: 'Light’s speed did not depend on direction.' },
      { question: 'Einstein’s two postulates are the principle of relativity and…', options: ['Conservation of mass', 'The constancy of the speed of light for all observers', 'Absolute time', 'The ether'], answer: 1, explanation: 'Everything else follows.' },
      { question: 'A clock moving at 0.6c, seen from the ground, runs…', options: ['Fast', 'Slow, by a factor of 1.25', 'At the same rate', 'Backwards'], answer: 1, explanation: 'γ = 1/√(1 − 0.36) = 1.25.' },
      { question: 'Muons made high in the atmosphere reach the ground because…', options: ['They are slow', 'Their clocks run slow at nearly light speed, so they live longer in our frame', 'They are pushed by wind', 'They are created at ground level'], answer: 1, explanation: 'Time dilation, observed every day.' },
      { question: 'Two events simultaneous for one observer are…', options: ['Simultaneous for all', 'Not necessarily simultaneous for an observer moving relative to the first', 'Impossible', 'Always in the same place'], answer: 1, explanation: 'The relativity of simultaneity.' },
      { question: 'E = mc² means…', options: ['Mass and energy are equivalent; a little mass is a lot of energy', 'Energy is mass times speed', 'Light has mass', 'Only bombs have energy'], answer: 0, explanation: 'One gram is equivalent to about 9 × 10¹³ joules.' },
      { question: 'GPS satellites must correct for relativity because…', options: ['They are in a vacuum', 'Their clocks run at different rates from ground clocks, by about 38 microseconds a day', 'The Sun disturbs them', 'They are made in different countries'], answer: 1, explanation: 'Uncorrected, positions would drift by kilometres a day.' }
    ]);
  };

})();
