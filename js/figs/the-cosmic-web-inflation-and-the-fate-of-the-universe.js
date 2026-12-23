/* ==========================================================================
   RNLearn — The Expanding Universe | The Cosmic Web, Inflation and the Fate of the Universe, Part 10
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
  var SER_PART = 10;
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
    { name: 'The cosmic web', color: '#b45309' },
    { name: 'Inflation', color: '#dc2626' },
    { name: 'Simulations and tests', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1970', icon: '🥞', era: 0, sec: 3, title: 'Zeldovich pancakes', text: 'Yakov Zeldovich shows that gravitational collapse naturally forms flattened sheets, or pancakes, and filaments.' },
    { year: '1981', icon: '🎈', era: 1, sec: 6, title: 'Inflation', text: 'Alan Guth proposes that a brief burst of exponential expansion solves the horizon and flatness problems.' },
    { year: '1982', icon: '🔁', era: 1, sec: 6, title: 'New inflation', text: 'Andrei Linde, and independently Andreas Albrecht and Paul Steinhardt, fix the problems of Guth’s original version.' },
    { year: '1986', icon: '🍰', era: 0, sec: 3, title: 'A slice of the universe', text: 'De Lapparent, Geller and Huchra map galaxy redshifts in a thin slice and find bubbles and walls.' },
    { year: '1992', icon: '🌡️', era: 2, sec: 7, title: 'Seeds of structure', text: 'COBE detects the tiny temperature fluctuations from which all structure grew (Part 6).' },
    { year: '2005', icon: '💻', era: 2, sec: 4, title: 'The Millennium Simulation', text: 'Ten billion particles reproduce the cosmic web and the clustering of galaxies.' },
    { year: '2014–15', icon: '🌀', era: 2, sec: 7, title: 'BICEP2 and dust', text: 'A claimed detection of gravitational waves from inflation turns out to be due to dust in our own galaxy.' }
  ];
  FIG['fig-eu10-timeline'] = function (figEl) {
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
     Figure: growth of the cosmic web (Zeldovich approximation)
     ----------------------------------------------------------------------- */
  FIG['fig-eu10-web'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = 0.6, r = rng(11), M = [], n = 44;
    for (var i = 0; i < 70; i++) { var kk = 1 + Math.floor(r() * 7), a = r() * 6.283, kx = Math.round(kk * Math.cos(a)), ky = Math.round(kk * Math.sin(a)); if (!kx && !ky) continue; var k2 = kx * kx + ky * ky; M.push([kx, ky, Math.pow(k2, -1.35) * (0.5 + r()), r() * 6.283]); }
    function psi(qx, qy) { var sx = 0, sy = 0, dv = 0; M.forEach(function (m) { var ph = 6.283 * (m[0] * qx + m[1] * qy) + m[3], s = Math.sin(ph), c2 = Math.cos(ph); sx += m[2] * m[0] * s; sy += m[2] * m[1] * s; dv += m[2] * (m[0] * m[0] + m[1] * m[1]) * c2; }); return [sx, sy, dv]; }
    var P = [], dvs = 0; for (var a2 = 0; a2 < n; a2++) for (var b = 0; b < n; b++) { var q = [(a2 + 0.5) / n, (b + 0.5) / n], p = psi(q[0], q[1]); P.push([q[0], q[1], p[0], p[1]]); dvs += p[2] * p[2]; }
    var norm = 1.1 / (6.283 * Math.sqrt(dvs / P.length));
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu10-we-d', label: 'Growth of structure', min: 0, max: 1, step: 0.01, value: D, unit: '', onChange: function (x) { D = x; draw(); } });
    var out = readout(container);
    function draw() {
      var z = D < 0.02 ? 1100 : 1 / D - 1;
      setVal(container, 'eu10-we-d', D < 0.02 ? 'early' : D > 0.99 ? 'today' : 'z ≈ ' + p3(z, 2));
      var c = C(), A = newSVG(svgWrap, container, 280, 'A square of matter particles that start almost uniform and gather into sheets, filaments and clumps as gravity amplifies small ripples'), svg = A.svg, fs = A.fs, W = A.W;
      var S = 260, x0 = (W - S) / 2, y0 = 10;
      el('rect', { x: x0, y: y0, width: S, height: S, fill: '#0b1020' }, svg);
      var g = clipG(svg, x0, y0, S, S), d = '';
      P.forEach(function (p) { var x = ((p[0] + D * norm * p[2]) % 1 + 1) % 1, y = ((p[1] + D * norm * p[3]) % 1 + 1) % 1; d += 'M' + (x0 + x * S).toFixed(1) + ' ' + (y0 + y * S).toFixed(1) + 'h1.6v1.6h-1.6z'; });
      el('path', { d: d, fill: '#bfdbfe', 'fill-opacity': 0.75 }, g);
      out.innerHTML = (D < 0.05 ? 'At first matter is spread almost evenly, with ripples of about one part in 100,000 (Part 6).' : D < 0.5 ? 'Gravity amplifies the ripples: denser regions pull in more matter, and emptier regions empty further.' : 'Matter has collapsed into flattened sheets and filaments, with clumps where they cross, surrounding huge voids: the <strong>cosmic web</strong>.') + ' Each dot is a parcel of matter, moved along a fixed direction by an amount that grows with time, the approximation Zeldovich introduced in 1970. Galaxies form in the dense knots and filaments. Real simulations follow the full gravity of billions of particles.' +
        NOTE + 'Zeldovich approximation in a periodic box with random synthetic initial ripples; growth factor scaled so that today ≈ 1.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the horizon problem
     ----------------------------------------------------------------------- */
  FIG['fig-eu10-hor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 30, N = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu10-ho-t', label: 'Angle between the points on the sky', min: 1, max: 180, step: 1, value: th, unit: '°', onChange: function (x) { th = x; draw(); } });
    FIG.slider(ctr, { id: 'eu10-ho-n', label: 'Inflation (e-folds)', min: 0, max: 70, step: 1, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A spacetime diagram: two points on the CMB with their past light cones; without inflation the cones reach the Big Bang without overlapping, with inflation they overlap'), svg = A.svg, fs = A.fs, W = A.W;
      var d = th * Math.PI / 180 * 49, dep = N < 1 ? 0 : Math.exp(N - 55.4), meet = 1 - d / 2, bot = Math.max(-dep, Math.min(meet, 0)) , yb = Math.min(-0.3, -Math.min(dep, Math.max(0, -meet) + 1) * 1.1);
      var o = { L: 40, R: W - 16, T: 18, B: 215, x0: -d / 2 - 1.5, x1: d / 2 + 1.5, y0: yb, y1: 1.6, xl: 'distance (comoving)', yl: 'conformal time', xt: [], yt: [] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 30; o.R = o.L + pw - 44; }
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      if (dep > 0) el('rect', { x: o.L, y: ax.Y(0), width: o.R - o.L, height: ax.Y(Math.max(yb, -dep)) - ax.Y(0), fill: RED, 'fill-opacity': 0.08 }, g);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: dep > 0 ? c.muted : c.ink, 'stroke-width': dep > 0 ? 1 : 2.4, 'stroke-dasharray': dep > 0 ? '4 4' : 'none' }, svg);
      txt(svg, o.R - 4, ax.Y(0) - 5, dep > 0 ? 'end of inflation' : 'Big Bang', { size: fs(9), fill: c.ink2, anchor: 'end' });
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: AMBER, 'stroke-width': 2 }, svg);
      txt(svg, o.L + 4, ax.Y(1) - 5, 'CMB released', { size: fs(9), fill: AMBER, anchor: 'start' });
      var lo = dep > 0 ? -dep : 0, tip = Math.max(meet, lo);
      [-1, 1].forEach(function (sg) { var px = sg * d / 2, h = 1 - tip; el('path', { d: 'M' + ax.X(px) + ' ' + ax.Y(1) + ' L' + ax.X(px - h) + ' ' + ax.Y(tip) + ' L' + ax.X(px + h) + ' ' + ax.Y(tip) + ' Z', fill: sg < 0 ? BLUE : GREEN, 'fill-opacity': 0.18, stroke: sg < 0 ? BLUE : GREEN }, g); el('circle', { cx: ax.X(px), cy: ax.Y(1), r: 4, fill: sg < 0 ? BLUE : GREEN }, svg); });
      var ok = meet >= lo;
      out.innerHTML = 'Each coloured triangle is the past of a point on the CMB: everything that could have influenced it. Points ' + th + '° apart on the sky ' + (ok ? (meet >= 0 ? 'share a common past even without inflation: they are within about 2° of each other.' : '<strong>share a common past thanks to inflation</strong>, so they could have reached the same temperature.') : '<strong>have no common past</strong>: their histories reach back to the Big Bang without overlapping, yet they have the same temperature to 1 part in 100,000. This is the <strong>horizon problem</strong>.') + ' Inflation adds a long stretch of time before the hot Big Bang (red band), during which today’s observable universe was a tiny region in contact with itself. About 60 e-folds, a factor of 10²⁶ in size, is enough.' +
        NOTE + 'Schematic conformal diagram, not to scale: light travels at 45°; the inflation depth uses an illustrative scaling.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the flatness problem
     ----------------------------------------------------------------------- */
  FIG['fig-eu10-flat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 62, LN10 = Math.LN10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu10-fl-n', label: 'Inflation (e-folds)', min: 0, max: 70, step: 1, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    var out = readout(container);
    function y(lt) { var a = -36, b = -34, teq = Math.log10(1.6e12); if (lt <= a) return 0; if (lt <= b) return -2 * N / LN10 * (lt - a) / (b - a); var v = -2 * N / LN10 + (Math.min(lt, teq) - b); if (lt > teq) v += 2 / 3 * (lt - teq); return v; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'The departure of the universe from flatness against time, on logarithmic scales, with and without inflation'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 64, R: W - 16, T: 16, B: 205, x0: -38, x1: 18, y0: -62, y1: 2, xl: 'time since the Big Bang (s)', yl: '|Ω − 1| (log scale)', xt: [[-36, '10⁻³⁶'], [-24, '10⁻²⁴'], [-12, '10⁻¹²'], [0, '1'], [12, '10¹²']], yt: [[0, '1'], [-20, '10⁻²⁰'], [-40, '10⁻⁴⁰'], [-60, '10⁻⁶⁰']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('rect', { x: ax.X(-36), y: o.T, width: ax.X(-34) - ax.X(-36), height: o.B - o.T, fill: RED, 'fill-opacity': 0.1 }, g);
      el('rect', { x: o.L, y: ax.Y(-2.3), width: o.R - o.L, height: o.B - ax.Y(-2.3), fill: GREEN, 'fill-opacity': 0.06 }, g);
      txt(svg, o.R - 6, o.B - 8, 'green: flat enough for today', { size: fs(9), fill: GREEN, anchor: 'end' });
      var dd = '', dead = null, tnow = Math.log10(4.35e17);
      for (var lt = -38; lt <= tnow; lt += 0.1) { var v = y(lt); if (v > 0.01 && lt > -34) { dead = lt; break; } dd += (dd ? ' L' : 'M') + ax.X(lt).toFixed(1) + ' ' + ax.Y(v).toFixed(1); }
      el('path', { d: dd, fill: 'none', stroke: RED, 'stroke-width': 2.4 }, g);
      el('line', { x1: ax.X(tnow), y1: o.T, x2: ax.X(tnow), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, ax.X(tnow) - 3, o.T + 10, 'now', { size: fs(9), fill: c.ink2, anchor: 'end' });
      var today = y(tnow);
      out.innerHTML = 'A universe that is not exactly flat drifts further from flatness as it expands: |Ω − 1| grows in proportion to time in the radiation era. ' + (dead !== null ? 'With only ' + N + ' e-folds of inflation, curvature takes over after about ' + sci(Math.pow(10, dead), 1) + ' s: the universe would have recollapsed or emptied out long before stars formed.' : 'With ' + N + ' e-folds, inflation (red band) flattens the universe by a factor of 10' + supN(Math.round(2 * N / LN10)) + ', and today |Ω − 1| is about 10' + supN(Math.round(today)) + (today < -2.3 ? ', consistent with the measured flatness.' : ', too curved for what we see.')) + ' Without inflation, the early universe would have needed a fine-tuned flatness to about 1 part in 10⁶⁰: the <strong>flatness problem</strong>. About 60 e-folds solves it.' +
        NOTE + 'Starting from |Ω − 1| = 1 at 10⁻³⁶ s; inflation lasting to 10⁻³⁴ s; radiation era to 50,000 years, then matter era; dark energy ignored.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the fate of the universe
     ----------------------------------------------------------------------- */
  FIG['fig-eu10-fate'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Om = 0.31, OL = 0.69;
    function recol(m) { if (m <= 1) return 0; return 4 * m * Math.pow(Math.cos(Math.acos((1 - m) / m) / 3 + 4 * Math.PI / 3), 3); }
    function nobang(m) { if (m <= 0) return 1; if (m < 0.5) return 4 * m * Math.pow(Math.cosh(Math.acosh((1 - m) / m) / 3), 3); return 4 * m * Math.pow(Math.cos(Math.acos((1 - m) / m) / 3), 3); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu10-fa-m', label: 'Matter (Ωm)', min: 0, max: 2.5, step: 0.01, value: Om, unit: '', onChange: function (x) { Om = x; draw(); } });
    FIG.slider(ctr, { id: 'eu10-fa-l', label: 'Dark energy (ΩΛ)', min: -1, max: 3, step: 0.01, value: OL, unit: '', onChange: function (x) { OL = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'A map of possible universes by their matter and dark energy content, showing which are flat, which accelerate, which recollapse and which have no Big Bang, with our universe marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 16, T: 14, B: 230, x0: 0, x1: 2.5, y0: -1, y1: 3, xl: 'matter Ωm', yl: 'dark energy ΩΛ', xt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2'], [2.5, '2.5']], yt: [[-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']] };
      if (W > 700) { var pw = 600; o.L = (W - pw) / 2 + 44; o.R = o.L + pw - 58; }
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var nb = 'M' + ax.X(0) + ' ' + ax.Y(3); for (var m = 0.001; m <= 2.5; m += 0.01) nb += ' L' + ax.X(m).toFixed(1) + ' ' + ax.Y(Math.min(3.5, nobang(m))).toFixed(1); nb += ' L' + ax.X(2.5) + ' ' + ax.Y(3.5) + ' Z';
      el('path', { d: nb, fill: c.muted, 'fill-opacity': 0.25 }, g);
      var rc = 'M' + ax.X(0) + ' ' + ax.Y(-1) + ' L' + ax.X(0) + ' ' + ax.Y(0); for (m = 1; m <= 2.5; m += 0.01) rc += ' L' + ax.X(m).toFixed(1) + ' ' + ax.Y(recol(m)).toFixed(1); rc += ' L' + ax.X(2.5) + ' ' + ax.Y(-1) + ' Z';
      el('path', { d: rc, fill: RED, 'fill-opacity': 0.12 }, g);
      el('line', { x1: ax.X(0), y1: ax.Y(1), x2: ax.X(2.5), y2: ax.Y(-1.5), stroke: c.ink, 'stroke-width': 1.6 }, g);
      el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(2.5), y2: ax.Y(1.25), stroke: BLUE, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g);
      txt(svg, ax.X(0.15), ax.Y(2.6), 'no Big Bang', { size: fs(9), fill: c.ink2, anchor: 'start' });
      txt(svg, ax.X(1.75), ax.Y(-0.3), 'recollapse', { size: fs(9), fill: RED });
      txt(svg, ax.X(0.62) + 4, ax.Y(0.38) + 10, 'flat', { size: fs(9), fill: c.ink, anchor: 'start' });
      txt(svg, ax.X(2.2), ax.Y(1.1) - 6, W < 560 ? 'accel.' : 'accelerating ↑', { size: fs(9), fill: BLUE });
      el('circle', { cx: ax.X(0.31), cy: ax.Y(0.69), r: 4, fill: 'none', stroke: GREEN, 'stroke-width': 2 }, svg);
      el('circle', { cx: ax.X(Om), cy: ax.Y(OL), r: 6, fill: AMBER, stroke: c.ink, 'stroke-width': 1 }, svg);
      var Ok = 1 - Om - OL, fate, geo = Math.abs(Ok) < 0.02 ? 'flat' : Ok > 0 ? 'open (negatively curved)' : 'closed (positively curved)';
      if (OL > nobang(Om)) fate = 'This universe has <strong>no Big Bang</strong>: it bounces from an earlier contracting phase.';
      else if ((Om > 1 && OL < recol(Om)) || OL < 0) fate = 'This universe stops expanding and <strong>recollapses</strong> in a Big Crunch.';
      else fate = 'This universe <strong>expands forever</strong>' + (OL > Om / 2 ? ', and is accelerating today: a Big Freeze.' : '. It is decelerating today' + (OL > 0 ? ', but dark energy will eventually take over.' : '.'));
      out.innerHTML = 'With Ωm = ' + Om.toFixed(2) + ' and ΩΛ = ' + OL.toFixed(2) + ', space is ' + geo + '. ' + fate + ' Before dark energy was discovered, geometry and fate were thought to go together: closed universes recollapse. With dark energy, they separate. Our universe (green circle) is flat, accelerating, and set to expand forever, growing colder and darker as stars burn out over trillions of years.' +
        NOTE + 'Standard boundaries for a cosmological constant; radiation ignored.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The cosmic web consists of…', options: ['Filaments, sheets and clusters around voids', 'Evenly spread galaxies', 'A single giant cluster', 'Spiral arms'], answer: 0, explanation: 'Seen in galaxy surveys.' },
      { question: 'Structure grew from…', options: ['Tiny density ripples amplified by gravity', 'Explosions of stars', 'Magnetic fields', 'Dark energy'], answer: 0, explanation: 'Seen in the CMB.' },
      { question: 'Who proposed inflation in 1981?', options: ['Alan Guth', 'Edwin Hubble', 'Fred Hoyle', 'George Gamow'], answer: 0, explanation: 'Phys Rev D, 1981.' },
      { question: 'The horizon problem asks why…', options: ['Distant regions have the same temperature', 'The sky is dark at night', 'Galaxies rotate', 'Stars shine'], answer: 0, explanation: 'They seem never to have been in contact.' },
      { question: 'About how many e-folds of inflation are needed?', options: ['About 60', 'About 6', 'About 6000', 'One'], answer: 0, explanation: 'A factor of about 10²⁶.' },
      { question: 'Inflation explains the origin of structure as…', options: ['Stretched quantum fluctuations', 'Cosmic strings', 'Supernova blasts', 'Dark energy'], answer: 0, explanation: 'Quantum ripples blown up to cosmic size.' },
      { question: 'With a cosmological constant, the likely fate is…', options: ['Expanding forever: a Big Freeze', 'A Big Crunch', 'A static universe', 'A Big Bounce tomorrow'], answer: 0, explanation: 'Accelerating forever.' },
      { question: 'The 1986 CfA slice revealed…', options: ['Bubbles and walls of galaxies', 'The CMB', 'Dark energy', 'Pulsars'], answer: 0, explanation: 'De Lapparent, Geller and Huchra.' },
      { question: 'BICEP2’s 2014 claim was later attributed to…', options: ['Dust in our galaxy', 'Inflation', 'Dark matter', 'Instrument heating'], answer: 0, explanation: 'Joint analysis with Planck.' },
      { question: 'With dark energy, geometry and fate…', options: ['No longer go together', 'Are identical', 'Are both unknown', 'Mean a recollapse'], answer: 0, explanation: 'A closed universe can expand forever.' }
    ]);
  };
})();
