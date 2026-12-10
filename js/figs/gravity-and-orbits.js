/* ==========================================================================
   RNLearn — Gravity and Orbits (The Clockwork and the Field, Part 5)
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

  var CP_PART = 5;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-cp5-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Laws of the planets', color: AMBER },
      { name: 'Universal gravitation', color: BLUE },
      { name: 'Into orbit', color: GREEN }
    ], [
      { year: '1609–19', icon: '🪐', era: 0, sec: 3, title: 'Kepler’s three laws', text: 'From Tycho Brahe’s observations, Johannes Kepler finds that planets move on ellipses, sweep equal areas in equal times, and have periods whose squares go as the cubes of their distances.' },
      { year: '1687', icon: '🍎', era: 1, sec: 4, title: 'The Principia', text: 'Isaac Newton shows that one inverse-square force explains falling apples, the Moon’s orbit and all three of Kepler’s laws.' },
      { year: '1687', icon: '💣', era: 1, sec: 5, title: 'Newton’s cannon', text: 'In A Treatise of the System of the World Newton imagines a cannon on a high mountain firing ever faster until the ball falls all the way round the Earth.' },
      { year: '1758', icon: '☄️', era: 1, sec: 6, title: 'Halley’s comet returns', text: 'The comet returns as Edmond Halley predicted. Alexis Clairaut had calculated that Jupiter and Saturn would hold it back by about 600 days, and it arrived within a month of his date.' },
      { year: '1798', icon: '⚖️', era: 1, sec: 4, title: 'Weighing the Earth', text: 'Henry Cavendish measures the tiny attraction between lead spheres in a torsion balance, and from it the density of the Earth.' },
      { year: '1846', icon: '🔭', era: 1, sec: 6, title: 'Neptune found on paper', text: 'Urbain Le Verrier predicts where an unseen planet must be to explain Uranus’s wandering; Johann Galle finds Neptune within a degree of the spot.' },
      { year: '1957', icon: '🛰️', era: 2, sec: 5, title: 'Sputnik', text: 'The first artificial satellite reaches orbital speed, about 8 km/s, and circles the Earth every 96 minutes.' },
      { year: '2015', icon: '🌊', era: 2, sec: 9, title: 'Gravitational waves', text: 'LIGO detects ripples in spacetime from two black holes merging over a billion light years away, beyond anything Newton’s theory describes.' }
    ]);
  };

  /* Kepler's third law */
  FIG['fig-cp-kepler3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = [
      ['Mercury', 0.387, 0.241, AMBER], ['Venus', 0.723, 0.615, AMBER], ['Earth', 1, 1, BLUE], ['Mars', 1.524, 1.881, RED], ['Ceres', 2.77, 4.60, TEAL],
      ['Jupiter', 5.203, 11.86, AMBER], ['Saturn', 9.537, 29.46, AMBER], ['Halley’s comet', 17.8, 75.3, PURPLE], ['Uranus', 19.19, 84.01, TEAL], ['Neptune', 30.07, 164.8, BLUE]
    ], sel = 5;
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Orbital period against average distance from the Sun for the planets, on logarithmic axes, all lying on one straight line'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 58, R: W - 14, T: 12, B: 254, x0: 0.2, x1: 50, y0: 0.1, y1: 400, logX: true, logY: true, xt: [[0.2, '0.2'], [0.5, '0.5'], [1, '1'], [2, '2'], [5, '5'], [10, '10'], [20, '20'], [50, '50']], yt: [[0.1, '0.1'], [1, '1'], [10, '10'], [100, '100']], xl: 'average distance from the Sun (AU)', yl: 'period (years)' });
      var pts = []; for (var a = 0.2; a <= 50; a *= 1.1) pts.push(F.X(a).toFixed(1) + ',' + F.Y(Math.pow(a, 1.5)).toFixed(1));
      el('polyline', { points: pts.join(' '), fill: 'none', stroke: c.muted, 'stroke-dasharray': '5 4' }, svg);
      txt(svg, F.X(2.2), F.Y(Math.pow(2.2, 1.5)) + 26, 'T² = a³', { anchor: 'start', size: fs(11), fill: c.muted });
      P.forEach(function (p, i) {
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': p[0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: F.X(p[1]), cy: F.Y(p[2]), r: i === sel ? 8 : 6, fill: p[3], stroke: i === sel ? c.ink : 'none', 'stroke-width': 2 }, g);
        if (W > 480 || i === sel) txt(g, F.X(p[1]) + (i % 2 ? 10 : -10), F.Y(p[2]) + (i % 2 ? 12 : -12), p[0], { anchor: i % 2 ? 'start' : 'end', size: fs(10), fill: c.ink2, weight: i === sel ? 700 : 400 });
        keyClick(g, function () { sel = i; draw(); });
      });
      var p = P[sel];
      out.innerHTML = '<strong>' + p[0] + ':</strong> average distance ' + p[1] + ' AU, period ' + p[2] + ' years. a³ = ' + Math.pow(p[1], 3).toFixed(p[1] < 2 ? 3 : 0) + ', T² = ' + (p[2] * p[2]).toFixed(p[1] < 2 ? 3 : 0) + '.' +
        NOTE + 'Tap a point. Kepler found that the square of the period, in years, equals the cube of the average distance, in astronomical units (Earth’s distance from the Sun), for every planet. Newton showed that the law follows from an inverse-square force, and that the constant depends only on the Sun’s mass.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Newton's cannon */
  FIG['fig-cp-cannon'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var GM = 398600, R = 6371, h0 = 600, v0 = 7.5, shots = [], cur = null, last = null, cv;
    var wrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-nc-v', label: 'Launch speed (km/s)', min: 1, max: 12, step: 0.5, value: v0, onChange: function (x) { v0 = x; } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Fire', onClick: fire });
    FIG.button(row, { label: 'Clear', onClick: function () { shots = []; cur = null; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function fire() { cur = { x: 0, y: R + h0, vx: v0, vy: 0, pts: [[0, R + h0]], v: v0, fate: '', ang: 0, t: 0 }; shots.push(cur); if (shots.length > 5) shots.shift(); }
    function mk() { cv = canvasIn(wrap, container, 320, 'Newton’s cannon: a cannonball fired horizontally from a mountain top at increasing speeds, falling back, orbiting, or escaping'); }
    function step(s, dt) {
      var n = 40, h = dt / n;
      for (var k = 0; k < n; k++) {
        var r = Math.hypot(s.x, s.y), a = -GM / (r * r * r);
        s.vx += a * s.x * h; s.vy += a * s.y * h; s.x += s.vx * h; s.y += s.vy * h; s.t += h;
        r = Math.hypot(s.x, s.y);
        var th = Math.atan2(s.x, s.y); if (th < 0) th += 2 * Math.PI; if (s.t > 100 && th < s.ang - 3) { s.fate = 'orbit'; s.pts.push([0, R + h0]); return; } s.ang = th;
        if (r < R) { s.fate = 'land'; return; }
        if (r > 4.2 * R) { s.fate = (s.vx * s.vx + s.vy * s.vy) / 2 - GM / r >= 0 ? 'escape' : 'far'; return; }
      }
      s.pts.push([s.x, s.y]);
    }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, sc = Math.min(W, H) / 2 / (R * 1.9), cx = W / 2, cy = H / 2 + R * sc * 0.55;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = BLUE; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(cx, cy, R * sc, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = BLUE; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = GREEN; ctx.beginPath(); ctx.moveTo(cx - 16, cy - R * sc + 2); ctx.lineTo(cx, cy - (R + h0) * sc); ctx.lineTo(cx + 16, cy - R * sc + 2); ctx.fill();
      shots.forEach(function (s, i) {
        ctx.strokeStyle = s.fate === 'escape' ? RED : (s.fate === 'land' ? AMBER : (s === cur ? AMBER : PURPLE)); if (s.fate === 'orbit') ctx.strokeStyle = PURPLE;
        ctx.lineWidth = 2; ctx.globalAlpha = s === cur ? 1 : 0.6; ctx.beginPath();
        s.pts.forEach(function (p, j) { var X = cx + p[0] * sc, Y = cy - p[1] * sc; if (j) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke(); ctx.globalAlpha = 1;
        var lp = s.pts[s.pts.length - 1];
        ctx.fillStyle = c.ink2; ctx.font = '10px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'left';
        if (s.fate) ctx.fillText(s.v + ' km/s', cx + lp[0] * sc + 4, cy - lp[1] * sc - 4);
      });
      if (cur && !cur.fate) { ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(cx + cur.x * sc, cy - cur.y * sc, 4, 0, 7); ctx.fill(); }
    }
    function write() {
      var s = cur, msg;
      if (!s) msg = 'Choose a launch speed and press <strong>Fire</strong>. The mountain is drawn far taller than any real one (600 km) so that the ball clears the air.';
      else if (!s.fate) msg = 'In flight at ' + s.v + ' km/s…';
      else if (s.fate === 'land') msg = 'At <strong>' + s.v + ' km/s</strong> the ball falls back to Earth, but further round the curve the faster it goes.';
      else if (s.fate === 'orbit') msg = 'At <strong>' + s.v + ' km/s</strong> the ball falls all the way round and returns to the mountain: it is <strong>in orbit</strong>' + (s.v > 8 ? ', on an ellipse that swings far out before falling back.' : ', falling continuously while the Earth curves away beneath it.');
      else if (s.fate === 'far') msg = 'At <strong>' + s.v + ' km/s</strong> the ball swings out beyond the picture on a long, thin ellipse. It is still in orbit and will fall back to the mountain, but only after a long trip.';
      else msg = 'At <strong>' + s.v + ' km/s</strong> the ball <strong>escapes</strong>: it is moving faster than escape velocity (about 10.7 km/s at this height) and never comes back.';
      out.innerHTML = msg + NOTE + 'Newton’s thought experiment of 1687. An orbit is just falling while moving sideways fast enough that the ground curves away as quickly as you fall. Near Earth’s surface that takes about 7.9 km/s.</span>';
    }
    mk(); draw(); write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (cur && !cur.fate) { step(cur, dt * 700); draw(); if (cur.fate) write(); }
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Elliptical orbit with equal areas */
  FIG['fig-cp-orbit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 1.2, path = [], samp = [], T = 0, a = 1, e = 0, idx = 0, NS = 12;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-ob-f', label: 'Launch speed (× circular speed)', min: 0.7, max: 1.3, step: 0.05, value: f, onChange: function (x) { f = x; compute(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function compute() {
      a = 1 / (2 - f * f); e = Math.abs(f * f - 1); T = 2 * Math.PI * Math.pow(a, 1.5);
      var x = 1, y = 0, vx = 0, vy = f, n = 2400, h = T / n; path = [[x, y]];
      for (var k = 0; k < n; k++) {
        var sub = 20, hh = h / sub;
        for (var j = 0; j < sub; j++) { var r = Math.hypot(x, y), ac = -1 / (r * r * r); vx += ac * x * hh; vy += ac * y * hh; x += vx * hh; y += vy * hh; }
        path.push([x, y]);
      }
      samp = []; for (var i = 0; i <= NS; i++) samp.push(Math.round(i * n / NS));
      idx = 0; write();
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'A planet on an elliptical orbit around a star, with equal areas swept in equal times shaded'), svg = A.svg, fs = A.fs, W = A.W;
      var xmin = 1e9, xmax = -1e9, ymax = 0; path.forEach(function (p) { xmin = Math.min(xmin, p[0]); xmax = Math.max(xmax, p[0]); ymax = Math.max(ymax, Math.abs(p[1])); });
      var sc = Math.min((W - 40) / (xmax - xmin), 260 / (2 * ymax)), ox = W / 2 - (xmin + xmax) / 2 * sc, oy = 150;
      function X(x) { return ox + x * sc; } function Y(y) { return oy - y * sc; }
      for (var i = 0; i < NS; i++) {
        var pts = [X(0) + ',' + Y(0)]; for (var k = samp[i]; k <= samp[i + 1]; k += 4) pts.push(X(path[k][0]).toFixed(1) + ',' + Y(path[k][1]).toFixed(1));
        el('polygon', { points: pts.join(' '), fill: i % 2 ? GREEN : BLUE, 'fill-opacity': 0.22, stroke: 'none' }, svg);
      }
      el('polyline', { points: path.filter(function (p, k) { return k % 6 === 0; }).map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '), fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      el('circle', { cx: X(0), cy: Y(0), r: 10, fill: AMBER }, svg);
      var p = path[idx]; el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 6, fill: BLUE, stroke: c.ink, 'stroke-width': 1 }, svg);
      txt(svg, 12, 20, 'Each shaded slice: 1/12 of an orbit', { anchor: 'start', size: fs(10), fill: c.muted });
    }
    function write() {
      var rp = a * (1 - e), ra = a * (1 + e);
      out.innerHTML = (Math.abs(f - 1) < 0.01 ? 'At exactly the circular speed the orbit is a <strong>circle</strong>.' : 'The orbit is an <strong>ellipse</strong> with eccentricity <strong>' + e.toFixed(2) + '</strong>, the star at one focus. Its far point is ' + (ra / rp).toFixed(1) + ' times as distant as its near point, and the planet moves ' + (ra / rp).toFixed(1) + ' times faster at the near point.') +
        ' Period: ' + Math.pow(a, 1.5).toFixed(2) + ' times that of the circular orbit.' +
        NOTE + 'All the shaded slices take the same time and have the same area: Kepler’s second law. The planet races through the narrow slices near the star and crawls through the wide ones far away. At √2 ≈ 1.41 times the circular speed it would escape for ever.</span>';
    }
    compute();
    var last = null;
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      idx = (idx + Math.max(1, Math.round(dt * path.length / (5 * Math.pow(a, 1.5))))) % path.length;
      draw();
    });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-cp5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Kepler’s first law says planets move on…', options: ['Circles centred on the Sun', 'Ellipses with the Sun at one focus', 'Straight lines', 'Spirals'], answer: 1, explanation: 'Found from Tycho Brahe’s observations of Mars.' },
      { question: 'If you double the distance between two masses, the gravitational force becomes…', options: ['Half', 'A quarter', 'Twice as big', 'Unchanged'], answer: 1, explanation: 'Inverse square: F ∝ 1/r².' },
      { question: 'Newton’s “Moon test” compared the Moon’s acceleration with…', options: ['The Sun’s', 'The acceleration of a falling apple, 3600 times larger', 'Jupiter’s moons', 'Light'], answer: 1, explanation: 'The Moon is 60 Earth radii away, and 60² = 3600.' },
      { question: 'Cavendish’s 1798 experiment measured…', options: ['The speed of light', 'The gravitational attraction between lead spheres, and so the Earth’s density', 'The length of the year', 'The Moon’s distance'], answer: 1, explanation: 'It made it possible to “weigh the Earth”.' },
      { question: 'Speed needed to orbit just above Earth’s surface (ignoring air):', options: ['About 300 m/s', 'About 7.9 km/s', 'About 30 km/s', 'The speed of light'], answer: 1, explanation: 'v = √(gR).' },
      { question: 'Astronauts on the ISS float because…', options: ['There is no gravity in space', 'They and the station are falling together around the Earth', 'The station is very far away', 'They are lighter than air'], answer: 1, explanation: 'Gravity there is still about 90% of its strength on the ground.' },
      { question: 'A planet moves fastest when…', options: ['Farthest from the Sun', 'Closest to the Sun', 'Its speed is constant', 'It is at the equinox'], answer: 1, explanation: 'Equal areas in equal times.' },
      { question: 'Neptune was discovered in 1846 by…', options: ['Chance', 'Predicting its position from irregularities in Uranus’s orbit', 'Radio telescopes', 'Space probes'], answer: 1, explanation: 'Le Verrier calculated; Galle looked.' },
      { question: 'Tides happen because…', options: ['The Moon pulls harder on the near side of Earth than on the far side', 'Wind', 'The Earth is round', 'Only the Sun pulls'], answer: 0, explanation: 'Differences in pull stretch the oceans into two bulges.' },
      { question: 'A geostationary satellite sits about 36 000 km up because…', options: ['That is where air ends', 'There its orbital period equals one day', 'Gravity is zero there', 'It is closer to the Sun'], answer: 1, explanation: 'Kepler’s third law fixes the radius for a 24-hour orbit.' }
    ]);
  };

})();
