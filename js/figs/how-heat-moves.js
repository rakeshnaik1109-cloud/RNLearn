/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | How Heat Moves, Part 9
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
  var SER_PART = 9;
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
    { name: 'Cooling and radiant heat', color: '#dc2626' },
    { name: 'Fourier’s theory', color: '#d97706' },
    { name: 'Radiation laws', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1701', icon: '☕', era: 0, sec: 6, title: 'Newton’s cooling', text: 'Isaac Newton, anonymously, publishes a scale of temperatures using the rule that a hot body cools at a rate proportional to its excess temperature.' },
    { year: '1800', icon: '🌈', era: 0, sec: 7, title: 'Infrared', text: 'William Herschel finds that a thermometer beyond the red end of the Sun’s spectrum warms most of all: invisible radiant heat.' },
    { year: '1804', icon: '🧊', era: 0, sec: 7, title: 'Leslie’s cube', text: 'John Leslie shows that a black surface radiates far more heat than a polished one at the same temperature.' },
    { year: '1822', icon: '📘', era: 1, sec: 4, title: 'Théorie analytique', text: 'Joseph Fourier publishes his mathematical theory of heat conduction, introducing Fourier series along the way.' },
    { year: '1879', icon: '🔥', era: 2, sec: 7, title: 'Stefan’s law', text: 'Josef Stefan finds from experimental data that radiated power grows as the fourth power of temperature.' },
    { year: '1884', icon: '🧮', era: 2, sec: 7, title: 'Boltzmann’s derivation', text: 'Ludwig Boltzmann derives the fourth-power law from thermodynamics and radiation pressure.' },
    { year: '1892', icon: '🫙', era: 2, sec: 8, title: 'The vacuum flask', text: 'James Dewar devises a double-walled, silvered vacuum flask to store liquefied gases.' },
    { year: '1900', icon: '💡', era: 2, sec: 7, title: 'Planck’s law', text: 'Max Planck finds the formula for the spectrum of thermal radiation, launching quantum theory.' }
  ];
  FIG['fig-hc9-timeline'] = function (figEl) {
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

  function erf9(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + 0.3275911 * x); var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }

  /* -----------------------------------------------------------------------
     Figure: conduction through a wall
     ----------------------------------------------------------------------- */
  FIG['fig-hc9-wall'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ins = 100, tout = 0, tin = 20;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc9-wl-i', label: 'Insulation thickness', min: 0, max: 250, step: 5, value: ins, unit: ' mm', onChange: function (v) { ins = v; draw(); } });
    FIG.slider(ctr, { id: 'hc9-wl-o', label: 'Outdoor temperature', min: -15, max: 15, step: 1, value: tout, unit: ' °C', onChange: function (v) { tout = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc9-wl-i', ins + ' mm'); setVal(container, 'hc9-wl-o', tout + ' °C');
      var L = [['plaster', 0.015, 0.5, '#e5e7eb'], ['brick', 0.1, 0.77, '#c2410c'], ['mineral wool', ins / 1000, 0.035, '#fde68a'], ['brick', 0.1, 0.77, '#c2410c']];
      var Rsi = 0.13, Rse = 0.04, Rs = L.map(function (l) { return l[1] / l[2]; }), Rt = Rsi + Rse + Rs.reduce(function (a, b) { return a + b; }, 0), U = 1 / Rt, q = U * (tin - tout);
      var c = C(), A = newSVG(svgWrap, container, 270, 'Temperature profile through a layered wall, with most of the drop across the insulation'), svg = A.svg, fs = A.fs, W = A.W;
      var tot = L.reduce(function (a, l) { return a + l[1]; }, 0), x0 = 50, x1 = W - 50, gx = 30, X = function (d) { return x0 + gx + (x1 - x0 - 2 * gx) * d / tot; }, Y = function (t) { return 220 - 180 * (t + 15) / 40; };
      var d = 0, T = tin - q * Rsi, pts = [[x0, Y(tin)], [X(0), Y(T)]];
      L.forEach(function (l, i) { el('rect', { x: X(d), y: 30, width: X(d + l[1]) - X(d), height: 200, fill: l[3], 'fill-opacity': 0.55 }, svg); if (X(d + l[1]) - X(d) > 34) txt(svg, (X(d) + X(d + l[1])) / 2, 246, l[0], { size: fs(9), fill: c.ink2 }); d += l[1]; T -= q * Rs[i]; pts.push([X(d), Y(T)]); });
      pts.push([x1, Y(tout)]);
      [[-10, '−10 °C'], [0, '0 °C'], [10, '10 °C'], [20, '20 °C']].forEach(function (g) { el('line', { x1: x0, y1: Y(g[0]), x2: x1, y2: Y(g[0]), stroke: c.faint, 'stroke-dasharray': '2 4' }, svg); txt(svg, x0 - 4, Y(g[0]) + 4, g[1], { size: fs(9), fill: c.muted, anchor: 'end' }); });
      el('path', { d: 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L'), fill: 'none', stroke: RED, 'stroke-width': 3 }, svg);
      txt(svg, x0 + 8, 22, 'inside 20 °C', { size: fs(10), fill: RED, anchor: 'start', weight: 600 }); txt(svg, x1 - 4, 22, 'outside ' + tout + ' °C', { size: fs(10), fill: BLUE, anchor: 'end', weight: 600 });
      var winter = q * 100 * 24 * 180 / 1000;
      out.innerHTML = 'U-value <strong>' + sg(U, 2) + ' W/(m²·K)</strong>; heat loss <strong>' + sg(q, 1) + ' W per m²</strong> of wall. Each layer’s temperature drop is proportional to its thermal resistance (thickness ÷ conductivity), so ' + (ins > 0 ? 'almost all the drop happens across the insulation.' : 'without insulation the brick carries the whole drop and the wall loses heat fast.') + ' For 100 m² of wall at this temperature difference for a 180-day heating season: about <strong>' + Math.round(winter).toLocaleString('en-GB') + ' kWh</strong>.' +
        NOTE + 'Fourier’s law, q = kΔT/L for each layer; resistances add in series. Conductivities in W/(m·K): plaster 0.5, brick 0.77, mineral wool 0.035. Surface resistances 0.13 inside, 0.04 outside. Illustrative wall.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: heat diffusing into a solid
     ----------------------------------------------------------------------- */
  FIG['fig-hc9-diff'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MT = [['copper', 1.11e-4, '#ea580c'], ['steel', 1.2e-5, '#6b7280'], ['glass', 3.4e-7, TEAL], ['water', 1.43e-7, BLUE], ['wood', 1.0e-7, '#92400e']], m = 1, lt = 2;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc9-df-t', label: 'Time after the surface is heated', min: 0, max: 4, step: 0.01, value: lt, unit: '', onChange: function (v) { lt = v; draw(); } });
    var act = buttons(container, MT.map(function (q) { return q[0]; }), function (k) { m = k; act(k); draw(); });
    var out = readout(container);
    function fmtT(s) { return s < 60 ? Math.round(s) + ' s' : s < 3600 ? sg(s / 60, 1) + ' min' : sg(s / 3600, 1) + ' h'; }
    function draw() {
      var t = Math.pow(10, lt); setVal(container, 'hc9-df-t', fmtT(t));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Temperature against depth in a solid whose surface is suddenly heated, for several materials'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 10, y0: 15, y1: 105, xl: 'depth (cm)', yl: 'temperature (°C)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      MT.forEach(function (q, i) { var dl = 2 * Math.sqrt(q[1] * t) * 100; fplot(cl, ax, o, function (x) { return 100 - 80 * erf9(x / dl); }, { stroke: q[2], 'stroke-width': i === m ? 3 : 1.3, 'stroke-opacity': i === m ? 1 : 0.45 }, 200); });
      var dep = Math.sqrt(MT[m][1] * t) * 100;
      if (dep < 10) { el('line', { x1: ax.X(dep), y1: o.T, x2: ax.X(dep), y2: o.B, stroke: PURPLE, 'stroke-dasharray': '4 4' }, svg); txt(svg, ax.X(dep) + 4, o.T + 12, '√(αt)', { size: fs(10), fill: PURPLE, anchor: 'start' }); }
      out.innerHTML = 'The surface of a block at 20 °C is suddenly held at 100 °C. After <strong>' + fmtT(t) + '</strong>, heat has penetrated about <strong>' + sg(dep, dep < 1 ? 2 : 1) + ' cm</strong> into ' + MT[m][0] + '. Penetration grows only as the square root of time: four times as long goes twice as deep. Copper conducts so well that it heats through in seconds; wood barely warms below its surface, which is why a wooden spoon stays cool.' +
        NOTE + 'Solution of Fourier’s heat equation for a semi-infinite solid, T = T<sub>s</sub> + (T<sub>i</sub> − T<sub>s</sub>) erf(x/2√(αt)). Thermal diffusivities α in m²/s: copper 1.1 × 10⁻⁴, steel 1.2 × 10⁻⁵, glass 3.4 × 10⁻⁷, water 1.4 × 10⁻⁷, wood about 1 × 10⁻⁷.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Newton's law of cooling
     ----------------------------------------------------------------------- */
  FIG['fig-hc9-cool'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 25, T0 = 90, Tr = 20, m = 0.3, Ar = 0.03;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc9-cl-h', label: 'Heat-transfer coefficient', min: 5, max: 80, step: 1, value: h, unit: ' W/(m²·K)', onChange: function (v) { h = v; draw(); } });
    FIG.slider(ctr, { id: 'hc9-cl-r', label: 'Room temperature', min: 0, max: 35, step: 1, value: Tr, unit: ' °C', onChange: function (v) { Tr = v; draw(); } });
    buttons(container, ['Lid on (8)', 'Still air (25)', 'Fan blowing (50)'], function (k) { h = [8, 25, 50][k]; var s = container.querySelector('#hc9-cl-h'); if (s) s.value = h; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc9-cl-h', h + ' W/(m²·K)'); setVal(container, 'hc9-cl-r', Tr + ' °C');
      var tau = m * 4186 / (h * Ar) / 60, Tt = function (t) { return Tr + (T0 - Tr) * Math.exp(-t / tau); };
      var c = C(), A = newSVG(svgWrap, container, 270, 'Temperature of a cup of coffee cooling exponentially towards room temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 120, y0: 0, y1: 100, xl: 'time (minutes)', yl: 'temperature (°C)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(70), width: o.R - o.L, height: ax.Y(55) - ax.Y(70), fill: GREEN, 'fill-opacity': 0.12 }, svg); txt(svg, o.R - 6, ax.Y(70) - 4, 'pleasant to drink', { size: fs(9), fill: GREEN, anchor: 'end' });
      el('line', { x1: o.L, y1: ax.Y(Tr), x2: o.R, y2: ax.Y(Tr), stroke: c.muted, 'stroke-dasharray': '5 4' }, svg);
      fplot(svg, ax, o, Tt, { stroke: RED, 'stroke-width': 2.8 });
      var t60 = 60 > Tr ? tau * Math.log((T0 - Tr) / (60 - Tr)) : null;
      if (t60 && t60 < 120) el('circle', { cx: ax.X(t60), cy: ax.Y(60), r: 5, fill: PURPLE }, svg);
      out.innerHTML = 'Time constant <strong>' + sg(tau, 1) + ' minutes</strong>: every ' + sg(tau * Math.LN2, 1) + ' minutes the coffee’s excess over room temperature halves. It reaches 60 °C after <strong>' + (t60 ? sg(t60, 1) + ' minutes' : 'never') + '</strong>. The cooling rate is proportional to the temperature difference, so it slows as the coffee approaches room temperature.' +
        NOTE + 'Newton’s law of cooling: dT/dt = −(hA/mc)(T − T<sub>room</sub>). 300 g of coffee, effective surface 0.03 m². The coefficient h here lumps together convection, radiation and evaporation from the open surface.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: thermal radiation
     ----------------------------------------------------------------------- */
  FIG['fig-hc9-rad'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lT = Math.log10(5772), h = 6.626e-34, cc = 2.998e8, k = 1.381e-23, sig = 5.670e-8;
    function B(l, T) { return 2 * h * cc * cc / Math.pow(l, 5) / (Math.exp(h * cc / (l * k * T)) - 1); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc9-rd-t', label: 'Temperature', min: Math.log10(200), max: 4, step: 0.005, value: lT, unit: '', onChange: function (v) { lT = v; draw(); } });
    var act = buttons(container, ['Room (293 K)', 'Stove ring (900 K)', 'Lamp filament (2800 K)', 'Sun (5772 K)'], function (i) { lT = Math.log10([293, 900, 2800, 5772][i]); var s = container.querySelector('#hc9-rd-t'); if (s) s.value = lT; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var T = Math.pow(10, lT); setVal(container, 'hc9-rd-t', Math.round(T) + ' K');
      var lp = 2.898e-3 / T, Bp = B(lp, T), vis = 0, tot = 0;
      for (var i = 0; i < 4000; i++) { var l = Math.pow(10, -7.3 + 5.3 * (i + 0.5) / 4000), dl = l * Math.LN10 * 5.3 / 4000, b = B(l, T) * dl; tot += b; if (l >= 380e-9 && l <= 750e-9) vis += b; }
      var c = C(), A = newSVG(svgWrap, container, 270, 'Thermal radiation spectrum of a black body against wavelength, with the visible band marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: -1, x1: 2, y0: 0, y1: 1.1, xl: 'wavelength (µm)', yl: 'brightness (relative to peak)', xt: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      var cols = ['#7c3aed', '#2563eb', '#16a34a', '#eab308', '#ea580c', '#dc2626'];
      cols.forEach(function (cl, j) { var a = Math.log10(0.38 + 0.37 * j / 6), b2 = Math.log10(0.38 + 0.37 * (j + 1) / 6); el('rect', { x: ax.X(a), y: o.T, width: ax.X(b2) - ax.X(a), height: o.B - o.T, fill: cl, 'fill-opacity': 0.18 }, svg); });
      fplot(svg, ax, o, function (x) { return B(Math.pow(10, x) * 1e-6, T) / Bp; }, { stroke: RED, 'stroke-width': 2.8 }, 400);
      if (lp * 1e6 > 0.1 && lp * 1e6 < 100) el('line', { x1: ax.X(Math.log10(lp * 1e6)), y1: ax.Y(1), x2: ax.X(Math.log10(lp * 1e6)), y2: o.B, stroke: PURPLE, 'stroke-dasharray': '4 4' }, svg);
      out.innerHTML = 'At <strong>' + Math.round(T) + ' K</strong> a black surface radiates <strong>' + (sig * Math.pow(T, 4) < 1e5 ? Math.round(sig * Math.pow(T, 4)).toLocaleString('en-GB') + ' W/m²' : sg(sig * Math.pow(T, 4) / 1e6, 1) + ' MW/m²') + '</strong> (Stefan–Boltzmann law, σT⁴). Its spectrum peaks at <strong>' + sg(lp * 1e6, lp * 1e6 < 1 ? 2 : 1) + ' µm</strong> (Wien’s law, 2898 µm·K ÷ T), and ' + (vis / tot < 1e-6 ? '<strong>essentially none</strong> of the power is visible light.' : '<strong>' + sg(100 * vis / tot, vis / tot < 0.01 ? 4 : 1) + '%</strong> of the power is visible light.') + ' ' + (T < 700 ? 'Everything around you glows, but only in the infrared.' : T < 3500 ? 'Hot enough to glow red to yellow, but most of the energy is still infrared.' : 'Near the Sun’s temperature, the peak lies in the visible band, which our eyes evolved to use.') +
        NOTE + 'Planck’s law for an ideal black body, plotted on a logarithmic wavelength axis and scaled to its peak. Real surfaces radiate a fraction ε (the emissivity) of this; polished metals have ε as low as 0.02–0.05.</span>';
    }
    act(3); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The three ways heat travels are…', options: ['Conduction, convection and radiation', 'Steam, air and water', 'Work, heat and energy', 'Melting, boiling and freezing'], answer: 0, explanation: 'Each has its own law.' },
      { question: 'Fourier’s law says heat flow by conduction is proportional to…', options: ['The temperature gradient', 'The temperature', 'Time', 'Colour'], answer: 0, explanation: 'q = −k dT/dx.' },
      { question: 'A U-value measures…', options: ['Heat loss per m² per kelvin of difference', 'Wall thickness', 'Insulation colour', 'Air pressure'], answer: 0, explanation: 'Lower is better.' },
      { question: 'In a layered wall, the largest temperature drop is across…', options: ['The layer with the highest thermal resistance', 'The thinnest layer', 'The outside surface always', 'Brick always'], answer: 0, explanation: 'Usually the insulation.' },
      { question: 'Heat penetrates a solid to a depth that grows as…', options: ['The square root of time', 'Time', 'Time squared', 'It does not grow'], answer: 0, explanation: 'Diffusion: √(αt).' },
      { question: 'Newton’s law of cooling says the cooling rate is proportional to…', options: ['The temperature difference from the surroundings', 'The temperature in kelvin', 'The mass', 'The time'], answer: 0, explanation: 'Exponential approach.' },
      { question: 'Convection carries heat by…', options: ['Bulk movement of fluid', 'Electromagnetic waves', 'Molecular collisions only', 'Vacuum'], answer: 0, explanation: 'Warm fluid rises, carrying heat.' },
      { question: 'The power radiated by a black body grows as…', options: ['T⁴', 'T', 'T²', '√T'], answer: 0, explanation: 'Stefan–Boltzmann law.' },
      { question: 'Wien’s law says hotter bodies radiate at…', options: ['Shorter peak wavelengths', 'Longer peak wavelengths', 'The same wavelength', 'No wavelength'], answer: 0, explanation: 'λ_peak = 2898 µm·K / T.' },
      { question: 'A vacuum flask keeps drinks hot by…', options: ['Blocking conduction and convection with a vacuum and radiation with silvering', 'Heating them', 'Using thick plastic', 'Magnetism'], answer: 0, explanation: 'Dewar’s design.' }
    ]);
  };
})();
