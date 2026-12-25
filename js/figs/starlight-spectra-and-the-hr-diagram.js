/* ==========================================================================
   RNLearn — The Expanding Universe | Starlight, Spectra and the HR Diagram, Part 2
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
  /* The Expanding Universe shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function supN(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function sci(x, d) { if (x === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e); if (Math.abs(m) >= 9.995) { m /= 10; e++; } return (e >= -2 && e <= 3) ? num(x, d === undefined ? 3 : d) : m.toFixed(d === undefined ? 2 : d) + ' × 10' + supN(e); }
  function p3(x, d) { return String(parseFloat(x.toPrecision(d || 3))); }
  function fmtLy(ly) { if (ly < 1e3) return p3(ly) + ' light years'; if (ly < 1e6) return p3(ly / 1e3) + ' thousand light years'; if (ly < 1e9) return p3(ly / 1e6) + ' million light years'; return p3(ly / 1e9) + ' billion light years'; }
  var C_KMS = 299792.458, LY_PC = 3.2616, AU_KM = 1.496e8, WIEN = 2.898e-3, SIGMA = 5.670e-8, H_PL = 6.626e-34, K_B = 1.381e-23, C_MS = 2.998e8;
  function planck(lam, T) { return 2 * H_PL * C_MS * C_MS / Math.pow(lam, 5) / (Math.exp(H_PL * C_MS / (lam * K_B * T)) - 1); }
  function tempColor(T) { var t = Math.max(1000, Math.min(40000, T)) / 100, r, g, b; if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; } else { r = 329.7 * Math.pow(t - 60, -0.1332); g = 288.12 * Math.pow(t - 60, -0.0755); b = 255; } function cl(v) { return Math.round(Math.max(0, Math.min(255, v))); } return 'rgb(' + cl(r) + ',' + cl(g) + ',' + cl(b) + ')'; }

  /* Series map */
  var SER_PART = 2;
  var SER_SLUGS = ['the-cosmic-distance-ladder', 'starlight-spectra-and-the-hr-diagram', 'the-lives-and-deaths-of-stars', 'galaxies-and-the-great-debate', 'hubbles-law-and-cosmic-expansion', 'the-cosmic-microwave-background', 'the-first-three-minutes', 'dark-matter-the-missing-mass', 'dark-energy-and-the-accelerating-universe', 'the-cosmic-web-inflation-and-the-fate-of-the-universe'];
  var SER_PARTS = [
    ['The Cosmic Distance Ladder', 'Radar, parallax, standard candles and Cepheids: how we measure distances across the universe.'],
    ['Starlight, Spectra and the HR Diagram', 'Colour and temperature, spectral lines, stellar classification and the Hertzsprung–Russell diagram.'],
    ['The Lives and Deaths of Stars', 'Fusion, main-sequence lifetimes, red giants, white dwarfs, supernovae, neutron stars and black holes.'],
    ['Galaxies and the Great Debate', 'The Milky Way, the Shapley–Curtis debate, Hubble’s Cepheids in Andromeda and kinds of galaxy.'],
    ['Hubble’s Law and Cosmic Expansion', 'Redshifts, Lemaître and Hubble, the expanding balloon, the age of the universe and the Hubble tension.'],
    ['The Cosmic Microwave Background', 'Penzias and Wilson’s hiss, a perfect blackbody, tiny ripples and acoustic peaks.'],
    ['The First Three Minutes', 'The hot early universe, neutron–proton freeze-out, helium and deuterium, and the cosmic timeline.'],
    ['Dark Matter: the Missing Mass', 'Zwicky’s clusters, Rubin’s rotation curves, gravitational lensing and the search for dark matter.'],
    ['Dark Energy and the Accelerating Universe', 'Supernovae as standard candles, acceleration, the cosmological constant and the cosmic budget.'],
    ['The Cosmic Web, Inflation and the Fate of the Universe', 'Growth of structure, inflation, the horizon and flatness problems, and possible futures.']
  ];
  var SER_SHORT = ['Distances', 'Starlight', 'Stars', 'Galaxies', 'Expansion', 'CMB', 'First minutes', 'Dark matter', 'Dark energy', 'Cosmic web'];
  var SER_GROUPS = [[0, '#b45309', 'Amber: stars and galaxies (Parts 1–4).'], [4, '#dc2626', 'Red: the Big Bang (5–7).'], [7, '#7c3aed', 'Purple: the dark universe and beyond (8–10).']];
  FIG['fig-eu-map'] = function (figEl) {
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
    { name: 'Lines in the spectrum', color: '#b45309' },
    { name: 'Classifying the stars', color: '#2563eb' },
    { name: 'The physics of stars', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1802', icon: '🌈', era: 0, sec: 4, title: 'Dark lines', text: 'William Hyde Wollaston notices dark gaps in the spectrum of sunlight.' },
    { year: '1814', icon: '🔍', era: 0, sec: 4, title: 'Fraunhofer’s map', text: 'Joseph von Fraunhofer, a glassmaker, maps hundreds of dark lines in the solar spectrum and labels the strongest with letters.' },
    { year: '1859', icon: '🔥', era: 0, sec: 4, title: 'Kirchhoff and Bunsen', text: 'Each element has its own pattern of lines; dark lines in sunlight show sodium and other elements in the Sun.' },
    { year: '1868', icon: '☀️', era: 0, sec: 4, title: 'Helium in the Sun', text: 'A yellow line seen in solar prominences during an eclipse matches no known element. Lockyer names it helium; it is found on Earth in 1895.' },
    { year: '1901', icon: '🗂️', era: 1, sec: 5, title: 'Cannon’s classes', text: 'Annie Jump Cannon arranges stellar spectra into the sequence O, B, A, F, G, K, M.' },
    { year: '1911–1914', icon: '📊', era: 1, sec: 8, title: 'The HR diagram', text: 'Ejnar Hertzsprung and Henry Norris Russell independently plot stellar brightness against colour or spectral type.' },
    { year: '1920', icon: '⚛️', era: 2, sec: 5, title: 'Saha’s equation', text: 'Meghnad Saha shows that the spectral sequence is a sequence of temperature, set by how atoms are ionised.' },
    { year: '1925', icon: '💡', era: 2, sec: 6, title: 'Stars are hydrogen', text: 'Cecilia Payne’s thesis concludes that stars are made overwhelmingly of hydrogen and helium.' }
  ];
  FIG['fig-eu2-timeline'] = function (figEl) {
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

  function wlRGB(l) { var r = 0, g = 0, b = 0; if (l < 440) { r = -(l - 440) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else { r = 1; } var f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 680 ? 0.3 + 0.7 * (750 - l) / 70 : 1; f = Math.max(0.15, f); return [Math.round(255 * r * f), Math.round(255 * g * f), Math.round(255 * b * f)]; }

  /* -----------------------------------------------------------------------
     Figure: blackbody colour and temperature
     ----------------------------------------------------------------------- */
  FIG['fig-eu2-bb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 5772;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu2-bb-t', label: 'Surface temperature', min: 2500, max: 30000, step: 100, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'The blackbody spectrum of a star of the chosen temperature against wavelength, with the visible band coloured and a disc showing the star’s colour'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 90, T: 16, B: 196, x0: 100, x1: 2500, y0: 0, y1: 1.1, xl: 'wavelength (nm)', yl: 'relative brightness', xt: [[500, '500'], [1000, '1000'], [1500, '1500'], [2000, '2000']], yt: [[0.5, '0.5'], [1, '1']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 120; }
      var ax = plotAxes(svg, c, fs, o);
      for (var l = 380; l < 750; l += 5) { var q = wlRGB(l); el('rect', { x: ax.X(l), y: o.T, width: ax.X(l + 5) - ax.X(l) + 0.5, height: o.B - o.T, fill: 'rgb(' + q + ')', 'fill-opacity': 0.22 }, svg); }
      var lp = WIEN / T * 1e9, Bm = planck(lp * 1e-9, T), Bs = planck(WIEN / 5772, 5772);
      fplot(svg, ax, o, function (x) { return planck(x * 1e-9, 5772) / Bs; }, { stroke: c.muted, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }, 300);
      fplot(svg, ax, o, function (x) { return planck(x * 1e-9, T) / Bm; }, { stroke: RED, 'stroke-width': 2.2 }, 300);
      if (lp < 2500) el('line', { x1: ax.X(Math.max(100, lp)), y1: ax.Y(0), x2: ax.X(Math.max(100, lp)), y2: ax.Y(1), stroke: RED, 'stroke-dasharray': '2 3' }, svg);
      var cx = o.R + 50; el('circle', { cx: cx, cy: 90, r: 30, fill: tempColor(T), stroke: c.faint }, svg); txt(svg, cx, 140, T + ' K', { size: fs(10), fill: c.ink2 });
      legend(svg, [[RED, 'this star (own peak = 1)'], [c.muted, 'the Sun (own peak = 1)', '5 4']], o.L + 120, o.T + 12, fs, c);
      var col = T < 3700 ? 'orange-red' : T < 5200 ? 'orange' : T < 6000 ? 'yellow-white' : T < 7500 ? 'white' : T < 10000 ? 'bluish white' : 'blue-white';
      out.innerHTML = 'A star’s surface glows roughly like a <strong>blackbody</strong>. Wien’s law puts the peak of its spectrum at 2.898 mm·K ÷ T = <strong>' + Math.round(lp) + ' nm</strong>' + (lp > 750 ? ', in the infrared' : lp < 380 ? ', in the ultraviolet' : ', in the visible') + ', and the star looks <strong>' + col + '</strong>. Each square metre of its surface emits σT⁴ = ' + sci(SIGMA * Math.pow(T, 4), 2) + ' W' + (Math.abs(T - 5772) < 60 ? ', like the Sun' : ', ' + p3(Math.pow(T / 5772, 4), 3) + ' times as much as the Sun’s') + '. Cool stars are red, hot stars blue; there are no green stars, because a spectrum peaking in the green still contains plenty of red and blue, and looks white.' +
        NOTE + 'Planck’s law; each curve scaled to its own peak; star colours approximate.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spectral classes
     ----------------------------------------------------------------------- */
  FIG['fig-eu2-cls'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CL = [['O', 35000], ['B', 18000], ['A', 9000], ['F', 6800], ['G', 5700], ['K', 4500], ['M', 3200]];
    var LINES = [[656.3, 'H', 0], [486.1, 'H', 0], [434.0, 'H', 0], [410.2, 'H', 0], [447.1, 'He', 1], [587.6, 'He', 1], [468.6, 'He+', 2], [393.4, 'Ca+', 3], [396.8, 'Ca+', 3], [589.0, 'Na', 4], [517.2, 'Mg', 4], [527.0, 'Fe', 4], [476, 'TiO', 5], [496, 'TiO', 5], [545, 'TiO', 5], [616, 'TiO', 5], [671, 'TiO', 5]];
    var NAMES = ['hydrogen', 'helium', 'ionised helium', 'ionised calcium', 'metals (Na, Mg, Fe)', 'titanium oxide'];
    var COLS = [RED, AMBER, PURPLE, BLUE, GREEN, TEAL];
    function str(sp, lt) { var x = Math.log10(lt); var pk = [4.0, 4.3, 4.55, 3.75, 3.65, 3.5], wd = [0.17, 0.12, 0.08, 0.13, 0.13, 0.06]; var v = Math.exp(-Math.pow((x - pk[sp]) / wd[sp], 2)); if (sp === 5 && x < 3.5) v = 1; if (sp === 4 && x < 3.65) v = 1; return v; }
    var k = 4;
    var svgWrap = div('', container);
    var act = buttons(container, CL.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    var DESC = ['very hot, blue; lines of ionised helium; hydrogen lines weak because most hydrogen is ionised', 'blue-white; neutral helium lines strongest', 'white; hydrogen lines at their strongest (Sirius, Vega)', 'yellow-white; hydrogen weakening, ionised calcium growing', 'yellow, like the Sun; strong ionised calcium and many metal lines', 'orange; metal lines strong, molecules appearing', 'red, the coolest; dominated by bands of titanium oxide and other molecules'];
    function draw() {
      var T = CL[k][1], c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = nar ? 290 : 250;
      var A = newSVG(svgWrap, container, H, 'A stellar spectrum from violet to red with dark absorption lines for the chosen class, and a graph of the strengths of different lines against temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, X = function (l) { return L + (R - L) * (l - 380) / 320; }, Bm = planck(Math.min(700, Math.max(380, WIEN / T * 1e9)) * 1e-9, T);
      for (var l = 380; l < 700; l += 2) { var q = wlRGB(l), f = Math.pow(planck(l * 1e-9, T) / Bm, 0.6); el('rect', { x: X(l), y: 10, width: X(l + 2) - X(l) + 0.6, height: 50, fill: 'rgb(' + q.map(function (v) { return Math.round(v * f); }) + ')' }, svg); }
      LINES.forEach(function (Ln) { var s = str(Ln[2], T); if (s < 0.05) return; el('rect', { x: X(Ln[0]) - (Ln[2] === 5 ? 4 : 1.5), y: 10, width: Ln[2] === 5 ? 8 : 3, height: 50, fill: '#000', 'fill-opacity': Math.min(0.95, s) }, svg); });
      [400, 500, 600, 700].forEach(function (l) { txt(svg, X(Math.min(l, 698)), 74, l + ' nm', { size: fs(9), fill: c.muted }); });
      var o = { L: nar ? 44 : 60, R: W - (nar ? 14 : 200), T: 96, B: H - (nar ? 38 : 30), x0: -4.6, x1: -3.45, y0: 0, y1: 1.1, xl: 'surface temperature (K)', yl: 'line strength', xt: [[-Math.log10(30000), '30,000'], [-4, '10,000'], [-Math.log10(5000), '5000'], [-Math.log10(3000), '3000']], yt: [] };
      var ax = plotAxes(svg, c, fs, o);
      [0, 1, 2, 3, 4, 5].forEach(function (sp) { fplot(svg, ax, o, function (u) { return str(sp, Math.pow(10, -u)); }, { stroke: COLS[sp], 'stroke-width': 1.8 }, 200); });
      CL.forEach(function (q, i) { txt(svg, ax.X(-Math.log10(q[1])), o.T - 4, q[0], { size: fs(10), fill: i === k ? c.ink : c.muted, weight: i === k ? 700 : 400 }); });
      el('line', { x1: ax.X(-Math.log10(T)), y1: o.T, x2: ax.X(-Math.log10(T)), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      if (!nar) NAMES.forEach(function (n, i) { var y = o.T + 10 + i * 18; el('line', { x1: o.R + 14, y1: y, x2: o.R + 32, y2: y, stroke: COLS[i], 'stroke-width': 2.2 }, svg); txt(svg, o.R + 38, y + 4, n, { size: fs(10), fill: c.ink2, anchor: 'start' }); });
      out.innerHTML = '<strong>Class ' + CL[k][0] + '</strong> (about ' + T.toLocaleString('en-GB') + ' K): ' + DESC[k] + '. All stars are made of much the same mix of elements; what changes along O B A F G K M is temperature. Too hot, and atoms lose their electrons; too cool, and hydrogen atoms sit in their lowest level and cannot absorb visible light. Hydrogen’s visible (Balmer) lines need atoms in the second level, so they peak at about 10,000 K.' + (nar ? ' Curves: red hydrogen, amber helium, purple ionised helium, blue ionised calcium, green metals, teal titanium oxide.' : '') +
        NOTE + 'Schematic line strengths and positions; real spectra contain thousands of lines.</span>';
    }
    act(4); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the size of a star
     ----------------------------------------------------------------------- */
  FIG['fig-eu2-size'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PRE = [['The Sun', 5772, 1], ['Red dwarf', 3100, 0.2], ['White dwarf', 25000, 0.012], ['Blue giant', 20000, 7], ['Red supergiant', 3500, 700]];
    var T = 5772, R = 1, busy = false;
    var svgWrap = div('', container);
    var act = buttons(container, PRE.map(function (q) { return q[0]; }), function (i) { act(i); busy = true; T = PRE[i][1]; R = PRE[i][2]; setR('eu2-sz-t', T); setR('eu2-sz-r', Math.log10(R)); busy = false; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu2-sz-t', label: 'Surface temperature', min: 2500, max: 40000, step: 100, value: T, unit: ' K', onChange: function (x) { T = x; if (!busy) { act(-1); draw(); } } });
    FIG.slider(ctr, { id: 'eu2-sz-r', label: 'Radius', min: -2.5, max: 3, step: 0.01, value: 0, unit: '', onChange: function (x) { R = Math.pow(10, x); if (!busy) { act(-1); draw(); } } });
    function setR(id, v) { var s = container.querySelector('input#' + id); if (s) { s.value = v; s.dispatchEvent(new Event('input')); } }
    var out = readout(container);
    function draw() {
      setVal(container, 'eu2-sz-r', p3(R) + ' R☉');
      var Lum = R * R * Math.pow(T / 5772, 4), c = C(), A = newSVG(svgWrap, container, 200, 'The chosen star drawn as a coloured disc beside the Sun, on a compressed size scale'), svg = A.svg, fs = A.fs, W = A.W;
      function pr(r) { return Math.max(1.5, Math.min(88, 22 * Math.pow(r, 0.4))); }
      var sx = W * 0.3, tx = W * 0.65;
      el('circle', { cx: sx, cy: 100, r: pr(1), fill: tempColor(5772), stroke: c.faint }, svg); txt(svg, sx, 196, 'the Sun', { size: fs(10), fill: c.ink2 });
      el('circle', { cx: tx, cy: 100, r: pr(R), fill: tempColor(T), stroke: c.faint }, svg); txt(svg, tx, 196, 'your star', { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'The <strong>Stefan–Boltzmann law</strong> gives a star’s luminosity from its size and temperature: L = 4πR²σT⁴. This star, ' + p3(R) + ' times the Sun’s radius at ' + T.toLocaleString('en-GB') + ' K, has <strong>L = ' + (Lum >= 0.01 && Lum < 1e5 ? p3(Lum) : sci(Lum, 2)) + ' L☉</strong>. Turned round, the law measures stars we cannot resolve: from the luminosity (distance and brightness, Part 1) and the temperature (colour or spectrum), we get the radius. Red supergiants are huge but cool; white dwarfs are hot but tiny, so both can have surprising luminosities.' +
        NOTE + 'Discs drawn on a compressed scale (radius to the power 0.4); real ratios are far larger.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Hertzsprung-Russell diagram
     ----------------------------------------------------------------------- */
  FIG['fig-eu2-hr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(7), S = [];
    for (var i = 0; i < 220; i++) { var lt = 3.48 + Math.pow(r(), 1.6) * 1.1; S.push([lt, 7.0 * (lt - 3.761) + (r() - 0.5) * 0.5, 0]); }
    for (i = 0; i < 45; i++) { var lt2 = 3.56 + r() * 0.17; S.push([lt2, 1.2 + (3.75 - lt2) * 11 + (r() - 0.5) * 0.4, 1]); }
    for (i = 0; i < 18; i++) { var lt3 = 3.52 + r() * 0.85; S.push([lt3, 4.4 + r() * 1.3, 2]); }
    for (i = 0; i < 30; i++) { var lt4 = 3.85 + r() * 0.55; S.push([lt4, -3.84 + 4 * (lt4 - 3.761) + (r() - 0.5) * 0.4, 3]); }
    var G = [['Main sequence', BLUE, 'About 90% of stars, including the Sun, lie on the <strong>main sequence</strong>, burning hydrogen in their cores. Position along it is set mainly by mass: hot, blue, luminous stars at the top are massive; cool red dwarfs at the bottom are small.'], ['Giants', AMBER, '<strong>Red giants</strong> are stars that have used up the hydrogen in their cores and swelled to tens of solar radii: cool but very luminous because they are so big (Part 3).'], ['Supergiants', RED, '<strong>Supergiants</strong> are massive stars late in life, hundreds of times the Sun’s radius and up to a million times its luminosity.'], ['White dwarfs', PURPLE, '<strong>White dwarfs</strong> are the exposed cores of dead Sun-like stars: hot but only Earth-sized, so very faint. They lie along a line of constant radius.']];
    var k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, G.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, nar ? 300 : 330, 'A Hertzsprung–Russell diagram of luminosity against surface temperature, with the main sequence, giants, supergiants and white dwarfs, lines of constant radius and the Sun marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 16, T: 14, B: (nar ? 300 : 330) - 40, x0: -4.65, x1: -3.42, y0: -4.5, y1: 6.5, xl: 'surface temperature (K), hotter to the left', yl: 'luminosity (Suns)', xt: [[-Math.log10(30000), '30,000'], [-4, '10,000'], [-Math.log10(5000), '5000'], [-Math.log10(3000), '3000']], yt: [[-4, '10⁻⁴'], [-2, '0.01'], [0, '1'], [2, '100'], [4, '10⁴'], [6, '10⁶']] };
      if (W > 760) { var pw = 680; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      [0.01, 0.1, 1, 10, 100, 1000].forEach(function (Rr) { var y = function (u) { return 2 * Math.log10(Rr) + 4 * (-u - 3.761); }; el('line', { x1: ax.X(o.x0), y1: ax.Y(y(o.x0)), x2: ax.X(o.x1), y2: ax.Y(y(o.x1)), stroke: c.faint, 'stroke-dasharray': '3 4' }, g); var ux = -3.5, yy = y(ux); if (yy > o.y0 && yy < o.y1) txt(g, ax.X(ux), ax.Y(yy) - 4, Rr + ' R☉', { size: fs(8), fill: c.muted }); else { var u2 = -(((o.y1 - 0.3) - 2 * Math.log10(Rr)) / 4 + 3.761); if (u2 > o.x0 && u2 < o.x1) txt(g, ax.X(u2), ax.Y(o.y1 - 0.3), Rr + ' R☉', { size: fs(8), fill: c.muted }); } });
      S.forEach(function (s) { el('circle', { cx: ax.X(-s[0]), cy: ax.Y(s[1]), r: s[2] === k ? 3.4 : 2.4, fill: tempColor(Math.pow(10, s[0])), stroke: s[2] === k ? G[k][1] : c.faint, 'stroke-width': s[2] === k ? 1.6 : 0.5, 'fill-opacity': s[2] === k ? 1 : 0.55 }, g); });
      el('circle', { cx: ax.X(-3.761), cy: ax.Y(0), r: 6, fill: 'none', stroke: c.ink, 'stroke-width': 1.8 }, g); txt(g, ax.X(-3.761) + 9, ax.Y(0) + 13, 'Sun', { size: fs(10), fill: c.ink, anchor: 'start', weight: 700 });
      out.innerHTML = G[k][2] + ' Plotting luminosity against temperature sorts stars by size and stage of life: a star’s position is not random. The dashed lines are lines of constant radius from L = 4πR²σT⁴.' +
        NOTE + 'Synthetic stars drawn to resemble a sample of nearby and bright stars.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A red star is…', options: ['Cooler than a blue star', 'Hotter than a blue star', 'Always closer', 'Always bigger'], answer: 0, explanation: 'Wien’s law.' },
      { question: 'Dark lines in a star’s spectrum are made by…', options: ['Atoms absorbing particular wavelengths', 'Dust', 'The telescope', 'Gaps in the star'], answer: 0, explanation: 'Kirchhoff and Bunsen.' },
      { question: 'Helium was first found…', options: ['In the spectrum of the Sun', 'In a mine', 'In the air', 'In meteorites'], answer: 0, explanation: 'In 1868.' },
      { question: 'The spectral sequence O B A F G K M is a sequence of…', options: ['Temperature', 'Composition', 'Age', 'Distance'], answer: 0, explanation: 'Saha’s insight.' },
      { question: 'Cecilia Payne showed that stars are mostly…', options: ['Hydrogen and helium', 'Iron', 'Oxygen', 'Carbon'], answer: 0, explanation: '1925 thesis.' },
      { question: 'Hydrogen lines are strongest in stars of class…', options: ['A', 'O', 'G', 'M'], answer: 0, explanation: 'About 10,000 K.' },
      { question: 'Doubling a star’s temperature at the same radius multiplies its luminosity by…', options: ['16', '2', '4', '8'], answer: 0, explanation: 'T⁴.' },
      { question: 'Most stars on the HR diagram lie on…', options: ['The main sequence', 'The giant branch', 'The white dwarf line', 'The supergiant branch'], answer: 0, explanation: 'Hydrogen burning.' },
      { question: 'White dwarfs are faint because they are…', options: ['Tiny', 'Cold', 'Distant', 'Dusty'], answer: 0, explanation: 'Earth-sized.' },
      { question: 'There are no green stars because…', options: ['A spectrum peaking in green looks white', 'Green light is absorbed', 'Green stars explode', 'Our eyes cannot see green'], answer: 0, explanation: 'Broad blackbody spectrum.' }
    ]);
  };
})();
