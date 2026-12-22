/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | The First Law of Thermodynamics, Part 4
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

  /* shared plotting helpers (Parts 3 onwards) */
  function axes(svg, c, fs, o) {
    // o: L,R,T,B, x0,x1,y0,y1, xt:[[v,label]], yt:[[v,label]], xl, yl
    function X(v) { return o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L); }
    function Y(v) { return o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
    (o.yt || []).forEach(function (t) {
      el('line', { x1: o.L, y1: Y(t[0]), x2: o.R, y2: Y(t[0]), stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, o.L - 6, Y(t[0]) + 4, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    (o.xt || []).forEach(function (t) {
      el('line', { x1: X(t[0]), y1: o.B, x2: X(t[0]), y2: o.B + 4, stroke: c.muted }, svg);
      txt(svg, X(t[0]), o.B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.muted }, svg);
    el('line', { x1: o.L, y1: o.T, x2: o.L, y2: o.B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (o.L + o.R) / 2, o.B + 32, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) {
      var yx = Math.max(11, o.L - 38);
      var t = el('text', { x: yx, y: (o.T + o.B) / 2, 'text-anchor': 'middle', 'font-size': fs(10), fill: c.ink2, 'font-family': FIG.getCSSVar('--font-sans'), transform: 'rotate(-90 ' + yx + ' ' + ((o.T + o.B) / 2) + ')' }, svg);
      t.textContent = o.yl;
    }
    return { X: X, Y: Y };
  }
  function poly(svg, pts, X, Y, attrs) {
    var a = { points: pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }

  function arrow(svg, x1, y1, x2, y2, col, w, head) {
    w = w || 1.6; head = head || 7;
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w }, svg);
    var a = Math.atan2(y2 - y1, x2 - x1), h = head;
    el('polygon', { points: [x2, y2, x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4), x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)].map(function (v) { return v.toFixed(1); }).join(','), fill: col }, svg);
  }
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }
  function fmt(v, d) { return Number(v).toFixed(d === undefined ? 2 : d); }
  var RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', AMBER = '#d97706', TEAL = '#0e7490', PURPLE = '#7c3aed';
  function pts(svg, P, attrs) {
    var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }
  function setVal(container, id, text) { var i = container.querySelector('#' + id); if (i) i.parentNode.querySelector('.fig-control-value').textContent = text; }
  function setR(container, id, v) { var i = container.querySelector('#' + id); if (i) i.value = v; }
  function clipG(svg, x, y, w, h) {
    var cid = 'mc' + Math.round(Math.random() * 1e9);
    el('rect', { x: x, y: y, width: w, height: h }, el('clipPath', { id: cid }, el('defs', {}, svg)));
    return el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
  }
  function p2(x) { return Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(2))); }
  function p3(x) { return Math.abs(x) >= 1000 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(3))); }
  function num(x, d) { var s = Number(x).toFixed(d === undefined ? 2 : d); return s.replace('-', '−'); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function buttons(container, names, onPick) {
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bs = names.map(function (q, i) { var b = btn(q, row); b.addEventListener('click', function () { onPick(i); }); return b; });
    return function (k) { bs.forEach(function (b, i) { b.classList.toggle('active', i === k); }); };
  }
  function readout(container) { var o = div('', container); o.style.cssText = READ_CSS; return o; }
  function niceTicks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var t = [], v = Math.ceil(a / step - 1e-9) * step;
    for (; v <= b + 1e-9 * span; v += step) { var vv = Math.abs(v) < step * 1e-6 ? 0 : v; t.push([vv, String(Number(vv.toPrecision(6))).replace('-', '−')]); }
    return t;
  }
  // a standard x–y plot of functions; o: {L,R,T,B,x0,x1,y0,y1,xl,yl} → axes with nice ticks and a zero line
  function plotAxes(svg, c, fs, o) {
    o.xt = o.xt || niceTicks(o.x0, o.x1, o.nx || 6); o.yt = o.yt || niceTicks(o.y0, o.y1, o.ny || 5);
    var ax = axes(svg, c, fs, o);
    if (o.y0 < 0 && o.y1 > 0) el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted, 'stroke-width': 1 }, svg);
    if (o.x0 < 0 && o.x1 > 0) el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.muted, 'stroke-width': 1 }, svg);
    return ax;
  }
  function fplot(svg, ax, o, f, attrs, n) {
    var P = [], N = n || 400, seg = [];
    for (var k = 0; k <= N; k++) {
      var x = o.x0 + (o.x1 - o.x0) * k / N, y = f(x);
      if (!isFinite(y) || y > o.y1 + 10 * (o.y1 - o.y0) || y < o.y0 - 10 * (o.y1 - o.y0)) { if (P.length > 1) seg.push(P); P = []; continue; }
      P.push([x, Math.max(o.y0 - (o.y1 - o.y0), Math.min(o.y1 + (o.y1 - o.y0), y))]);
    }
    if (P.length > 1) seg.push(P);
    var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
    seg.forEach(function (S) { poly(g, S, ax.X, ax.Y, attrs); });
    return g;
  }
  function legend(svg, items, x, y, fs, c) {
    var lx = x, tw = 0;
    items.forEach(function (q) { tw += 30 + q[1].length * fs(9) * 0.52; });
    el('rect', { x: x - 4, y: y - fs(9) - 3, width: tw - 6, height: fs(9) + 8, rx: 3, fill: c.surface, 'fill-opacity': 0.85 }, svg);
    items.forEach(function (q) { el('line', { x1: lx, y1: y - 4, x2: lx + 16, y2: y - 4, stroke: q[0], 'stroke-width': 2.5, 'stroke-dasharray': q[2] || '' }, svg); txt(svg, lx + 20, y, q[1], { anchor: 'start', size: fs(9), fill: c.ink2 }); lx += 30 + q[1].length * fs(9) * 0.52; });
  }

  /* Heat, Chance and Entropy shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function supN(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function heatCol(t) { t = Math.max(0, Math.min(1, t)); return 'rgb(' + Math.round(37 + 183 * t) + ',' + Math.round(99 - 61 * t) + ',' + Math.round(235 - 197 * t) + ')'; }
  function spreadLabels(ys, gap, lo, hi) { var idx = ys.map(function (y, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }), out = ys.slice(); for (var it = 0; it < 60; it++) { for (var k = 1; k < idx.length; k++) { var a = idx[k - 1], b = idx[k]; if (out[b] - out[a] < gap) { var m = (out[a] + out[b]) / 2; out[a] = m - gap / 2; out[b] = m + gap / 2; } } idx.forEach(function (i) { out[i] = Math.max(lo, Math.min(hi, out[i])); }); } return out; }

  /* Series map */
  var SER_PART = 4;
  var SER_SLUGS = ['what-is-temperature', 'heat-is-energy', 'gases-and-the-gas-laws', 'the-first-law-of-thermodynamics', 'heat-engines', 'carnot-and-the-limits-of-efficiency', 'entropy-the-classical-way', 'refrigerators-and-heat-pumps', 'how-heat-moves', 'melting-boiling-and-phase-changes', 'heat-weather-and-climate', 'energy-in-the-real-world'];
  var SER_PARTS = [
    ['What Is Temperature?', 'Thermometers and scales, thermal equilibrium, the zeroth law and what temperature measures.'],
    ['Heat Is Energy', 'From caloric to Joule’s paddle wheel: specific heat, calorimetry and the mechanical equivalent of heat.'],
    ['Gases and the Gas Laws', 'Boyle, Charles and absolute zero, the ideal gas law and the kinetic picture of pressure.'],
    ['The First Law of Thermodynamics', 'Work, heat and internal energy, pressure–volume diagrams, isothermal and adiabatic changes.'],
    ['Heat Engines', 'Steam from Newcomen to Watt, efficiency, and the cycles inside petrol and diesel engines.'],
    ['Carnot and the Limits of Efficiency', 'Reversible engines, the Carnot cycle and the absolute temperature scale.'],
    ['Entropy, the Classical Way', 'Clausius’s entropy, irreversibility, mixing and why heat flows from hot to cold.'],
    ['Refrigerators and Heat Pumps', 'Running engines backwards, coefficients of performance, and the road to absolute zero.'],
    ['How Heat Moves', 'Conduction, convection and radiation, Fourier’s law, Newton’s cooling and insulation.'],
    ['Melting, Boiling and Phase Changes', 'Latent heat, phase diagrams, boiling at altitude and the critical point.'],
    ['Heat, Weather and Climate', 'Humidity and clouds, rising air, the Earth’s energy balance and the greenhouse effect.'],
    ['Energy in the Real World', 'Power stations, combined cycles, waste heat, exergy and where our energy goes.']
  ];
  var SER_SHORT = ['Temperature', 'Heat', 'Gases', 'First law', 'Engines', 'Carnot', 'Entropy', 'Fridges', 'Transfer', 'Phases', 'Climate', 'Energy'];
  var SER_GROUPS = [[0, '#dc2626', 'Red: temperature, heat and gases (Parts 1–3).'], [3, '#d97706', 'Amber: the laws and engines (4–8).'], [8, '#0e7490', 'Teal: heat in the world (9–12).']];
  FIG['fig-hc-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = SER_PART, sel = CUR, N = SER_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function grp(i) { var g = 0; for (var k = 0; k < SER_GROUPS.length; k++) if (i >= SER_GROUPS[k][0]) g = k; return SER_GROUPS[g]; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 700, per = w0 < 520 ? 4 : w0 < 900 ? Math.min(N, 6) : N, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = grp(i)[1];
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + SER_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SER_SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      var link = sel === CUR ? ' <em>(you are here)</em>' : SER_SLUGS[sel - 1] ? ' <a href="' + SER_SLUGS[sel - 1] + '.html">Go to Part ' + sel + ' →</a>' : ' <em>(coming soon)</em>';
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + '.</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [
    { name: 'Gases and sound', color: '#dc2626' },
    { name: 'Energy is conserved', color: '#d97706' },
    { name: 'A complete theory', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1816', icon: '🔊', era: 0, sec: 6, title: 'The speed of sound', text: 'Pierre-Simon Laplace corrects Newton’s speed of sound: sound waves compress air too quickly for heat to escape, so they are adiabatic, not isothermal.' },
    { year: '1823', icon: '📐', era: 0, sec: 6, title: 'Poisson’s law', text: 'Siméon Denis Poisson writes the adiabatic law in the form we still use, with pressure varying as a power of the density.' },
    { year: '1842', icon: '🩺', era: 1, sec: 5, title: 'Mayer’s argument', text: 'Julius Robert Mayer uses the difference between the two heat capacities of air to estimate the mechanical equivalent of heat.' },
    { year: '1845', icon: '🫙', era: 1, sec: 8, title: 'Free expansion', text: 'James Joule lets air expand into an evacuated vessel and finds no overall change in temperature.' },
    { year: '1850', icon: '📘', era: 2, sec: 4, title: 'The first law', text: 'Rudolf Clausius states the first law with internal energy as a property of a body, changed by heat and work.' },
    { year: '1852', icon: '❄️', era: 2, sec: 8, title: 'Joule–Thomson effect', text: 'Joule and William Thomson find that real gases cool slightly when they expand through a porous plug, the basis of later liquefiers.' },
    { year: '1909', icon: '🧮', era: 2, sec: 4, title: 'Carathéodory', text: 'Constantin Carathéodory puts the first and second laws on an axiomatic footing, with work and adiabatic walls defined first.' }
  ];
  FIG['fig-hc4-timeline'] = function (figEl) {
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

  var RG4 = 8.314;

  /* -----------------------------------------------------------------------
     Figure: work on a PV diagram
     ----------------------------------------------------------------------- */
  FIG['fig-hc4-pv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P0 = 100, V0 = 10, T0 = 300, n = P0 * V0 / (RG4 * T0), g = 1.4, Cv = 2.5 * RG4, mode = 1, V1 = 20;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc4-pv-v', label: 'Final volume', min: 2, max: 25, step: 0.1, value: V1, unit: ' L', onChange: function (v) { V1 = v; draw(); } });
    var act = buttons(container, ['Constant pressure', 'Constant temperature', 'Adiabatic (no heat)'], function (k) { mode = k; act(k); draw(); });
    var out = readout(container);
    function Pf(m, v) { return m === 0 ? P0 : m === 1 ? P0 * V0 / v : P0 * Math.pow(V0 / v, g); }
    function draw() {
      setVal(container, 'hc4-pv-v', sg(V1, 1) + ' L');
      var P1 = Pf(mode, V1), T1 = P1 * V1 / (n * RG4), Wk = mode === 0 ? P0 * (V1 - V0) : mode === 1 ? P0 * V0 * Math.log(V1 / V0) : (P0 * V0 - P1 * V1) / (g - 1), dU = n * Cv * (T1 - T0), Q = dU + Wk;
      var c = C(), A = newSVG(svgWrap, container, 290, 'A gas expanding or compressed on a pressure–volume diagram, with the work shown as the area under the curve'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var o = { L: 56, R: narrow ? W - 14 : W - 200, T: 14, B: 246, x0: 0, x1: 25, y0: 0, y1: 600, xl: 'volume (L)', yl: 'pressure (kPa)' };
      if (W > 760) { o.L = (W - 760) / 2 + 56; o.R = o.L + 500; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), cols = [RED, AMBER, BLUE];
      var a = Math.min(V0, V1), b = Math.max(V0, V1), pts = []; for (var k = 0; k <= 100; k++) { var v = a + (b - a) * k / 100; pts.push([v, Pf(mode, v)]); }
      el('path', { d: 'M' + ax.X(a) + ' ' + ax.Y(0) + pts.map(function (p) { return ' L' + ax.X(p[0]) + ' ' + ax.Y(Math.min(p[1], 600)); }).join('') + ' L' + ax.X(b) + ' ' + ax.Y(0) + ' Z', fill: cols[mode], 'fill-opacity': 0.18 }, cl);
      [0, 1, 2].forEach(function (m) { fplot(cl, ax, o, function (v) { return Pf(m, Math.max(v, 0.5)); }, { stroke: cols[m], 'stroke-width': m === mode ? 2.8 : 1.2, 'stroke-opacity': m === mode ? 1 : 0.45 }, 300); });
      el('circle', { cx: ax.X(V0), cy: ax.Y(P0), r: 5, fill: c.ink }, svg); txt(svg, ax.X(V0) + 6, ax.Y(P0) - 8, 'start', { size: fs(10), fill: c.ink, anchor: 'start' });
      el('circle', { cx: ax.X(V1), cy: ax.Y(Math.min(P1, 600)), r: 5.5, fill: PURPLE }, svg);
      if (!narrow) {
        var bx = o.R + 40, bw = 36, y0 = 140, sc = 80 / Math.max(Math.abs(Q), Math.abs(Wk), Math.abs(dU), 1);
        [['Q', Q, RED], ['W', Wk, GREEN], ['ΔU', dU, PURPLE]].forEach(function (q, i) { var x = bx + i * (bw + 12), h = q[1] * sc; el('rect', { x: x, y: h > 0 ? y0 - h : y0, width: bw, height: Math.abs(h), fill: q[2], 'fill-opacity': 0.75 }, svg); txt(svg, x + bw / 2, y0 + (h > 0 ? 16 : -6) + (h < 0 ? Math.abs(h) + 22 : 0), q[0], { size: fs(11), fill: q[2], weight: 700 }); });
        el('line', { x1: bx - 6, y1: y0, x2: bx + 3 * bw + 30, y2: y0, stroke: c.ink2 }, svg);
        txt(svg, bx + 1.5 * bw + 12, 24, 'Q = ΔU + W', { size: fs(11), fill: c.ink, weight: 700 });
      }
      var name = ['at constant pressure', 'at constant temperature', 'adiabatically'][mode];
      out.innerHTML = 'From 10 L to ' + sg(V1, 1) + ' L ' + name + ': work done by the gas <strong>W = ' + Math.round(Wk) + ' J</strong> (shaded area' + (Wk < 0 ? ', negative: work done on the gas' : '') + '), change in internal energy <strong>ΔU = ' + Math.round(dU) + ' J</strong>, heat in <strong>Q = ' + Math.round(Q) + ' J</strong>. Final temperature ' + Math.round(T1) + ' K. ' +
        (mode === 1 ? 'Temperature is fixed, so ΔU = 0: all the heat taken in becomes work.' : mode === 2 ? 'No heat flows, so the work comes entirely out of internal energy and the gas ' + (V1 > V0 ? 'cools' : 'heats up') + '.' : 'Some heat raises internal energy, the rest does work.') +
        NOTE + '0.40 mol of air (diatomic ideal gas, C<sub>V</sub> = 5R/2, γ = 1.4) starting at 100 kPa, 10 L, 300 K. Work = area under the curve, ∫P dV; 1 kPa·L = 1 J.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: heating at constant volume vs constant pressure
     ----------------------------------------------------------------------- */
  FIG['fig-hc4-cpcv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var GS = [['helium', 1.5], ['nitrogen', 2.5], ['carbon dioxide', 3.43]], g = 1, Q = 1000;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc4-cp-q', label: 'Heat supplied to 1 mol', min: 100, max: 2000, step: 10, value: Q, unit: ' J', onChange: function (v) { Q = v; draw(); } });
    var act = buttons(container, GS.map(function (q) { return q[0]; }), function (k) { g = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc4-cp-q', Q + ' J');
      var cv = GS[g][1] * RG4, cp = cv + RG4, dTv = Q / cv, dTp = Q / cp, Wp = RG4 * dTp;
      var c = C(), A = newSVG(svgWrap, container, 260, 'The same heat supplied to a gas at constant volume and at constant pressure, split into internal energy and work'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var cw = narrow ? (W - 40) / 2 : 180, x1 = narrow ? 20 : W / 2 - cw - 40, x2 = narrow ? 20 + cw + 0 : W / 2 + 40, y0 = 210, sc = 150 / 2000;
      [[x1, 'constant volume', dTv, 0], [x2, 'constant pressure', dTp, Wp]].forEach(function (q, i) {
        var x = q[0] + (narrow ? 8 : 0), bw = narrow ? 40 : 56;
        txt(svg, q[0] + cw / 2, 22, q[1], { size: fs(11), fill: c.ink, weight: 700 });
        var hU = (Q - q[3]) * sc, hW = q[3] * sc;
        el('rect', { x: x, y: y0 - hU, width: bw, height: hU, fill: PURPLE, 'fill-opacity': 0.75 }, svg);
        if (hW > 0) el('rect', { x: x, y: y0 - hU - hW, width: bw, height: hW, fill: GREEN, 'fill-opacity': 0.75 }, svg);
        txt(svg, x + bw / 2, y0 + 16, 'Q', { size: fs(10), fill: c.muted });
        txt(svg, x + bw + 6, y0 - hU / 2 + 4, 'ΔU', { size: fs(10), fill: PURPLE, anchor: 'start', weight: 700 });
        if (hW > 0) txt(svg, x + bw + 6, y0 - hU - hW / 2 + 4, 'W', { size: fs(10), fill: GREEN, anchor: 'start', weight: 700 });
        var tx = q[0] + cw - (narrow ? 22 : 40), th = 150 * Math.min(1, q[2] / 120);
        el('rect', { x: tx - 6, y: y0 - 150, width: 12, height: 150, rx: 6, fill: 'none', stroke: c.ink2 }, svg); el('rect', { x: tx - 3, y: y0 - th, width: 6, height: th, fill: RED }, svg);
        txt(svg, tx, y0 + 16, '+' + sg(q[2], 1) + ' K', { size: fs(10), fill: RED, weight: 700 });
      });
      out.innerHTML = 'For 1 mol of ' + GS[g][0] + ', ' + Q + ' J of heat at constant volume raises the temperature by <strong>' + sg(dTv, 1) + ' K</strong>. At constant pressure the gas expands and does <strong>' + Math.round(Wp) + ' J</strong> of work, so it warms only <strong>' + sg(dTp, 1) + ' K</strong>. C<sub>P</sub> − C<sub>V</sub> = R = 8.31 J/(mol·K) for every ideal gas; γ = C<sub>P</sub>/C<sub>V</sub> = <strong>' + sg(cp / cv, 2) + '</strong>.' +
        NOTE + 'C<sub>V</sub> = 3R/2 for monatomic helium, 5R/2 for diatomic nitrogen and about 3.4R for CO₂ at room temperature. Mayer used the measured difference between C<sub>P</sub> and C<sub>V</sub> for air to estimate the mechanical equivalent of heat.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: adiabatic compression
     ----------------------------------------------------------------------- */
  FIG['fig-hc4-adia'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var GS = [['monatomic (γ = 1.67)', 5 / 3, RED], ['air (γ = 1.4)', 1.4, BLUE], ['CO₂ (γ = 1.29)', 1.29, GREEN]], g = 1, r = 10, T0 = 293;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc4-ad-r', label: 'Compression ratio V₁/V₂', min: 1, max: 25, step: 0.1, value: r, unit: '', onChange: function (v) { r = v; draw(); } });
    var act = buttons(container, GS.map(function (q) { return q[0]; }), function (k) { g = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc4-ad-r', sg(r, 1));
      var c = C(), A = newSVG(svgWrap, container, 280, 'Temperature of a gas after fast adiabatic compression against the compression ratio'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 236, x0: 1, x1: 25, y0: 0, y1: 1200, xl: 'compression ratio', yl: 'temperature (°C)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('rect', { x: o.L, y: ax.Y(300), width: o.R - o.L, height: ax.Y(200) - ax.Y(300), fill: AMBER, 'fill-opacity': 0.15 }, svg);
      txt(svg, o.R - 6, ax.Y(200) + 13, 'diesel fuel self-ignites (roughly)', { size: fs(9), fill: AMBER, anchor: 'end' });
      [[10, 'petrol engine'], [18, 'diesel engine']].forEach(function (q) { el('line', { x1: ax.X(q[0]), y1: o.T, x2: ax.X(q[0]), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 4' }, svg); txt(svg, ax.X(q[0]), o.T + 10, q[1], { size: fs(9), fill: c.muted }); });
      el('line', { x1: o.L, y1: ax.Y(20), x2: o.R, y2: ax.Y(20), stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, svg);
      GS.forEach(function (q, i) { fplot(cl, ax, o, function (x) { return T0 * Math.pow(x, q[1] - 1) - 273.15; }, { stroke: q[2], 'stroke-width': i === g ? 2.8 : 1.2, 'stroke-opacity': i === g ? 1 : 0.5 }, 200); });
      var gm = GS[g][1], T2 = T0 * Math.pow(r, gm - 1), P2 = Math.pow(r, gm);
      el('circle', { cx: ax.X(r), cy: ax.Y(Math.min(T2 - 273.15, 1200)), r: 5.5, fill: PURPLE }, svg);
      out.innerHTML = 'Compressing ' + GS[g][0].split(' (')[0] + ' from 20 °C by a factor of ' + sg(r, 1) + ' with no time for heat to escape: temperature <strong>' + Math.round(T2 - 273.15) + ' °C</strong>, pressure <strong>' + sg(P2, 1) + ' times</strong> the start. Slowly, at constant temperature (dashed), it would stay at 20 °C and the pressure would rise only ' + sg(r, 1) + ' times. This is how a diesel engine ignites its fuel without a spark.' +
        NOTE + 'Ideal-gas adiabat: TV<sup>γ−1</sup> and PV<sup>γ</sup> are constant. Real engines lose some heat to the cylinder walls. Self-ignition temperatures of diesel fuel are typically quoted around 200–300 °C.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a cycle
     ----------------------------------------------------------------------- */
  FIG['fig-hc4-cycle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var V1 = 5, V2 = 15, P1 = 100, P2 = 300, cv = 2.5, cp = 3.5;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc4-cy-v', label: 'Largest volume', min: 6, max: 25, step: 0.5, value: V2, unit: ' L', onChange: function (v) { V2 = v; draw(); } });
    FIG.slider(ctr, { id: 'hc4-cy-p', label: 'Highest pressure', min: 120, max: 500, step: 5, value: P2, unit: ' kPa', onChange: function (v) { P2 = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc4-cy-v', sg(V2, 1) + ' L'); setVal(container, 'hc4-cy-p', P2 + ' kPa');
      var c = C(), A = newSVG(svgWrap, container, 280, 'A rectangular cycle on a pressure–volume diagram, with heat in and out on each leg and the net work as the enclosed area'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 236, x0: 0, x1: 27, y0: 0, y1: 550, xl: 'volume (L)', yl: 'pressure (kPa)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o);
      var legs = [[V1, P2, V2, P2, cp * P2 * (V2 - V1)], [V2, P2, V2, P1, cv * V2 * (P1 - P2)], [V2, P1, V1, P1, cp * P1 * (V1 - V2)], [V1, P1, V1, P2, cv * V1 * (P2 - P1)]];
      el('rect', { x: ax.X(V1), y: ax.Y(P2), width: ax.X(V2) - ax.X(V1), height: ax.Y(P1) - ax.Y(P2), fill: GREEN, 'fill-opacity': 0.15 }, svg);
      var qin = 0, qout = 0;
      legs.forEach(function (L, i) { var col = L[4] > 0 ? RED : BLUE; if (L[4] > 0) qin += L[4]; else qout -= L[4];
        el('line', { x1: ax.X(L[0]), y1: ax.Y(L[1]), x2: ax.X(L[2]), y2: ax.Y(L[3]), stroke: col, 'stroke-width': 3 }, svg);
        var mx = (ax.X(L[0]) + ax.X(L[2])) / 2, my = (ax.Y(L[1]) + ax.Y(L[3])) / 2, dx = ax.X(L[2]) - ax.X(L[0]), dy = ax.Y(L[3]) - ax.Y(L[1]), len = Math.hypot(dx, dy) || 1;
        arrow(svg, mx - dx / len * 8, my - dy / len * 8, mx + dx / len * 8, my + dy / len * 8, col, 3, 9);
        var lx = i === 0 ? mx : i === 2 ? mx : i === 1 ? mx + 8 : mx - 8, ly = i === 0 ? my - 10 : i === 2 ? my + 18 : my;
        txt(svg, lx, ly, (L[4] > 0 ? '+' : '−') + Math.round(Math.abs(L[4])) + ' J', { size: fs(10), fill: col, weight: 700, anchor: i === 1 ? 'start' : i === 3 ? 'end' : 'middle' });
      });
      var Wn = (P2 - P1) * (V2 - V1);
      if (ax.Y(P1) - ax.Y(P2) > 34) txt(svg, (ax.X(V1) + ax.X(V2)) / 2, (ax.Y(P1) + ax.Y(P2)) / 2 + 4, 'W = ' + Math.round(Wn) + ' J', { size: fs(11), fill: GREEN, weight: 700 });
      out.innerHTML = 'Going round the cycle clockwise, the gas takes in <strong>' + Math.round(qin) + ' J</strong> of heat (red legs) and gives out <strong>' + Math.round(qout) + ' J</strong> (blue legs). It returns to its starting state, so ΔU = 0 and the difference is the net work, the enclosed area: <strong>' + Math.round(Wn) + ' J</strong>. Only <strong>' + Math.round(100 * Wn / qin) + '%</strong> of the heat taken in becomes work; why some must always be thrown away is the subject of Parts 5 and 6.' +
        NOTE + 'Diatomic ideal gas. Heat on each leg: n C<sub>P</sub> ΔT = (C<sub>P</sub>/R) P ΔV at constant pressure, (C<sub>V</sub>/R) V ΔP at constant volume. Smallest volume 5 L, lowest pressure 100 kPa.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The first law of thermodynamics says…', options: ['ΔU = Q − W', 'Heat flows from cold to hot', 'Entropy increases', 'PV = nRT'], answer: 0, explanation: 'Energy conservation with heat and work.' },
      { question: 'On a PV diagram, the work done by a gas is…', options: ['The area under the curve', 'The slope', 'The height', 'Always zero'], answer: 0, explanation: 'W = ∫P dV.' },
      { question: 'In an isothermal expansion of an ideal gas, ΔU is…', options: ['Zero', 'Positive', 'Negative', 'Equal to W'], answer: 0, explanation: 'U depends only on T.' },
      { question: 'In an adiabatic expansion, the gas…', options: ['Cools', 'Heats up', 'Stays at the same temperature', 'Takes in heat'], answer: 0, explanation: 'Work comes from internal energy.' },
      { question: 'Why is C_P larger than C_V?', options: ['At constant pressure some heat becomes work', 'Pressure stores heat', 'Gases are denser at constant pressure', 'It isn’t'], answer: 0, explanation: 'C_P − C_V = R.' },
      { question: 'For air, γ = C_P/C_V is about…', options: ['1.4', '1.0', '1.67', '2.0'], answer: 0, explanation: 'Diatomic gas.' },
      { question: 'A diesel engine ignites its fuel by…', options: ['Adiabatic compression heating', 'A spark plug', 'Catalysts', 'Electric heating only'], answer: 0, explanation: 'High compression ratio.' },
      { question: 'Laplace corrected Newton’s speed of sound by treating sound as…', options: ['Adiabatic', 'Isothermal', 'Isobaric', 'Isochoric'], answer: 0, explanation: 'Too fast for heat to flow.' },
      { question: 'Over a complete cycle, the net work equals…', options: ['Net heat in, and the enclosed area', 'Zero always', 'ΔU', 'The highest pressure'], answer: 0, explanation: 'ΔU = 0 for a cycle.' },
      { question: 'In Joule’s free expansion into a vacuum, an ideal gas…', options: ['Does no work and its temperature is unchanged', 'Cools strongly', 'Heats strongly', 'Liquefies'], answer: 0, explanation: 'Q = W = 0, so ΔU = 0.' }
    ]);
  };
})();
