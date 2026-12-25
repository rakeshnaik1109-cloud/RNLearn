/* ==========================================================================
   RNLearn — The Expanding Universe | Dark Energy and the Accelerating Universe, Part 9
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
  var SER_PART = 9;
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
    { name: 'Lambda', color: '#2563eb' },
    { name: 'Supernovae', color: '#dc2626' },
    { name: 'Precision cosmology', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1917', icon: '🧮', era: 0, sec: 3, title: 'The cosmological constant', text: 'Einstein adds a constant term, Λ, to his equations to allow a static universe.' },
    { year: '1931', icon: '↩️', era: 0, sec: 3, title: 'Einstein drops Λ', text: 'After the discovery of expansion, Einstein abandons the cosmological constant as unnecessary.' },
    { year: '1989', icon: '❓', era: 0, sec: 7, title: 'The constant problem', text: 'Steven Weinberg reviews why the energy of empty space is so much smaller than quantum theory suggests.' },
    { year: '1993', icon: '📉', era: 1, sec: 4, title: 'Phillips relation', text: 'Mark Phillips shows that brighter Type Ia supernovae fade more slowly, making them standardisable candles.' },
    { year: '1998', icon: '🚀', era: 1, sec: 5, title: 'Acceleration', text: 'The High-z Supernova Search Team (Riess, Schmidt) and the Supernova Cosmology Project (Perlmutter) find distant supernovae fainter than expected: expansion is accelerating.' },
    { year: '2005', icon: '📏', era: 2, sec: 8, title: 'Baryon acoustic oscillations', text: 'The imprint of early-universe sound waves is detected in the clustering of galaxies, a standard ruler.' },
    { year: '2011', icon: '🏅', era: 1, sec: 5, title: 'Nobel Prize', text: 'Perlmutter, Schmidt and Riess share the Nobel Prize in Physics.' },
    { year: '2024–25', icon: '🔭', era: 2, sec: 8, title: 'DESI', text: 'Results from the Dark Energy Spectroscopic Instrument hint that dark energy may be changing with time.' }
  ];
  FIG['fig-eu9-timeline'] = function (figEl) {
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

  function vleg9(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function dL(z, Om, OL) { var Ok = 1 - Om - OL, N = 200, s = 0; for (var i = 0; i < N; i++) { var zz = (i + 0.5) / N * z, E = Math.sqrt(Om * Math.pow(1 + zz, 3) + Ok * Math.pow(1 + zz, 2) + OL); s += z / N / E; } var dc = s, sk = Math.sqrt(Math.abs(Ok)); var dm = Ok > 1e-6 ? Math.sinh(sk * dc) / sk : Ok < -1e-6 ? Math.sin(sk * dc) / sk : dc; return (1 + z) * dm * C_KMS / 70; }
  function mu(z, Om, OL) { return 5 * Math.log10(dL(z, Om, OL) * 1e6 / 10); }

  /* -----------------------------------------------------------------------
     Figure: standardising Type Ia supernovae
     ----------------------------------------------------------------------- */
  FIG['fig-eu9-sn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(5), SN = []; for (var i = 0; i < 9; i++) SN.push(0.75 + 0.5 * r());
    var k = 0;
    function lc(t, s) { var x = t / s; return x < 0 ? Math.exp(-x * x / 60) : Math.exp(-x / 22) * (1 - 0.15 * Math.exp(-Math.pow((x - 30) / 8, 2))) + 0.2 * Math.exp(-x / 22) * (1 - Math.exp(-x / 15)); }
    function Mpk(s) { return -19.3 - 1.6 * (s - 1); }
    var svgWrap = div('', container);
    var act = buttons(container, ['As observed', 'Corrected for decline rate'], function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Light curves of several Type Ia supernovae: as observed they differ in peak brightness and width; after correcting with the width–brightness relation they line up'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 16, T: 16, B: 200, x0: -20, x1: 70, y0: -15.5, y1: -20, xl: 'days from peak brightness', yl: 'absolute magnitude', xt: [[-20, '−20'], [0, '0'], [20, '20'], [40, '40'], [60, '60']], yt: [[-16, '−16'], [-17, '−17'], [-18, '−18'], [-19, '−19'], [-20, '−20']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cols = [RED, AMBER, GREEN, TEAL, BLUE, PURPLE, '#db2777', '#65a30d', '#0891b2'], g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      SN.forEach(function (s, j) { var d = ''; for (var t = -20; t <= 70; t += 1) { var m = (k ? -19.3 + 0.05 * (j - 4) / 4 : Mpk(s)) - 2.5 * Math.log10(Math.max(1e-3, lc(t, k ? 1 : s))); d += (t === -20 ? 'M' : ' L') + ax.X(t).toFixed(1) + ' ' + ax.Y(m).toFixed(1); } el('path', { d: d, fill: 'none', stroke: cols[j], 'stroke-width': 1.8 }, g); });
      var spread = k ? 0.15 : 0.5;
      out.innerHTML = (k ? 'After stretching each light curve to a standard width and correcting the peak brightness accordingly, the supernovae line up, with a scatter of about <strong>' + spread + ' magnitudes</strong>, about 7% in distance.' : 'Type Ia supernovae, the thermonuclear explosions of white dwarfs, are all similar, but not identical: their peak brightnesses scatter by about <strong>' + spread + ' magnitudes</strong>. Mark Phillips found in 1993 that brighter ones fade more slowly.') + ' Each reaches some ten billion times the Sun’s luminosity for a few weeks, bright enough to be seen across billions of light years. Calibrated with Cepheids in nearby host galaxies (Part 1), they become the top rung of the distance ladder.' +
        NOTE + 'Schematic light curves; synthetic supernovae with a linear width–luminosity relation.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the supernova Hubble diagram
     ----------------------------------------------------------------------- */
  FIG['fig-eu9-hd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Om = 0.3, OL = 0, r = rng(15), DATA = [];
    for (var i = 0; i < 50; i++) { var z = 0.02 + 1.2 * Math.pow(r(), 0.9); DATA.push([z, mu(z, 0.3, 0.7) - mu(z, 0, 0) + (r() - 0.5) * 0.36]); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu9-hd-m', label: 'Matter (Ωm)', min: 0, max: 1.2, step: 0.01, value: Om, unit: '', onChange: function (x) { Om = x; draw(); } });
    FIG.slider(ctr, { id: 'eu9-hd-l', label: 'Dark energy (ΩΛ)', min: -0.5, max: 1.2, step: 0.01, value: OL, unit: '', onChange: function (x) { OL = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Supernova brightness relative to an empty coasting universe, against redshift: synthetic data lie above zero, meaning fainter, as predicted by a universe with dark energy'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 64, R: W - 16, T: 16, B: 205, x0: 0, x1: 1.3, y0: -1, y1: 0.6, xl: 'redshift z', yl: 'Δ magnitude (fainter ↑)', xt: [[0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1'], [1.25, '1.25']], yt: [[-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      DATA.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 3, fill: c.ink2, 'fill-opacity': 0.7 }, svg); });
      fplot(svg, ax, o, function (z) { return z < 0.005 ? 0 : mu(z, 1, 0) - mu(z, 0, 0); }, { stroke: BLUE, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, 60);
      fplot(svg, ax, o, function (z) { return z < 0.005 ? 0 : mu(z, Om, OL) - mu(z, 0, 0); }, { stroke: RED, 'stroke-width': 2.4 }, 60);
      if (W >= 560) vleg9(svg, [[c.ink2, 'supernovae (synthetic)'], [BLUE, 'matter only, Ωm = 1', '5 4'], [RED, 'your universe']], o.L + 12, o.B - 52, fs, c.ink2);
      var ss = 0; DATA.forEach(function (p) { ss += Math.pow((p[1] - (mu(p[0], Om, OL) - mu(p[0], 0, 0))) / 0.11, 2); }); var chi = Math.sqrt(ss / DATA.length);
      var q0 = Om / 2 - OL;
      out.innerHTML = 'Points above zero are fainter, and so further away, than in an empty, coasting universe. Matter alone (dashed) slows the expansion, so distant supernovae would be <em>brighter</em>. The observed supernovae are fainter: the expansion has been <strong>speeding up</strong>. With Ωm = ' + Om.toFixed(2) + ' and ΩΛ = ' + OL.toFixed(2) + ', the expansion is ' + (q0 < 0 ? '<strong>accelerating</strong>' : '<strong>decelerating</strong>') + ' today and the universe is ' + (Math.abs(Om + OL - 1) < 0.05 ? 'flat' : Om + OL > 1 ? 'closed' : 'open') + '. ' + (chi < 1.3 ? '<strong>Good fit.</strong>' : 'Misfit ' + p3(chi, 2) + ' (aim for about 1).') + (W < 560 ? ' Grey dots: synthetic supernovae; blue dashed: matter only; red: your universe.' : '') +
        NOTE + 'Synthetic supernovae generated for Ωm = 0.3, ΩΛ = 0.7 with 0.1-magnitude scatter; luminosity distance computed numerically.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the cosmic budget
     ----------------------------------------------------------------------- */
  FIG['fig-eu9-pie'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SETS = [['Today', [['dark energy', 69, GREEN], ['dark matter', 26, PURPLE], ['atoms (gas, stars, planets)', 5, AMBER], ['neutrinos and light', 0.1, RED]], 'Today, dark energy dominates. Ordinary atoms are only 5%, and most of them are in diffuse gas between galaxies, not in stars. Stars are well under 1%.'],
      ['At the CMB, 380,000 years', [['dark matter', 63, PURPLE], ['photons', 15, RED], ['atoms', 12, AMBER], ['neutrinos', 10, BLUE]], 'When the CMB was released, dark energy was negligible: its density stays constant while matter and radiation were far denser. Photons and neutrinos were a quarter of the total.']];
    var k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, SETS.map(function (q) { return q[0]; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'A pie chart of the contents of the universe'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W / 2 : W * 0.35, cy = nar ? 80 : 110, R = nar ? 70 : 95, a0 = -Math.PI / 2, S = SETS[k][1], tot = 0;
      S.forEach(function (q) { tot += q[1]; });
      S.forEach(function (q) { var a1 = a0 + 2 * Math.PI * q[1] / tot, big = a1 - a0 > Math.PI ? 1 : 0; if (q[1] / tot > 0.002) el('path', { d: 'M' + cx + ' ' + cy + ' L' + (cx + R * Math.cos(a0)).toFixed(1) + ' ' + (cy + R * Math.sin(a0)).toFixed(1) + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + (cx + R * Math.cos(a1)).toFixed(1) + ' ' + (cy + R * Math.sin(a1)).toFixed(1) + ' Z', fill: q[2], 'fill-opacity': 0.8, stroke: c.surface, 'stroke-width': 2 }, svg); a0 = a1; });
      S.forEach(function (q, i) { var x = nar ? 20 + (i % 2) * (W / 2) : W * 0.62, y = nar ? 172 + Math.floor(i / 2) * 20 : 70 + i * 26; el('rect', { x: x, y: y - 9, width: 12, height: 12, fill: q[2] }, svg); txt(svg, x + 18, y + 2, (nar ? q[0].replace(' (gas, stars, planets)', '').replace(' and light', '') : q[0]) + ': ' + q[1] + '%', { size: fs(nar ? 9 : 11), fill: c.ink2, anchor: 'start' }); });
      out.innerHTML = SETS[k][2] + ' Three independent methods agree on today’s mix: supernovae, the CMB (which shows a flat universe with too little matter to make it flat), and the clustering of galaxies. The agreement is known as the <strong>concordance model</strong>, ΛCDM: a cosmological constant plus cold dark matter.' +
        NOTE + 'Rounded percentages of the total energy density; Planck 2018 values for today, WMAP-era values for the CMB epoch.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the future of expansion
     ----------------------------------------------------------------------- */
  FIG['fig-eu9-w'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var w = -1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu9-w-w', label: 'Dark energy equation of state w', min: -1.5, max: -0.4, step: 0.01, value: w, unit: '', onChange: function (x) { w = x; draw(); } });
    var out = readout(container);
    function run(ww) { var Om = 0.31, OL = 0.69, tH = 977.8 / 67.7, t = 0, P = [], tnow = null, rip = null, la, dl = 0.01; function H(a) { return Math.sqrt(Om / (a * a * a) + 9e-5 / Math.pow(a, 4) + OL * Math.pow(a, -3 * (1 + ww))); } for (la = Math.log(1e-4); la < Math.log(1e3); la += dl) { var a = Math.exp(la + dl / 2); t += dl / H(a) * tH; if (tnow === null && la + dl >= 0) tnow = t; P.push([t, Math.exp(la + dl)]); if (t > 80) break; } if (la >= Math.log(1e3) - dl) rip = t; return { P: P, tnow: tnow, rip: rip }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'The size of the universe against time, from the Big Bang into the future, for the chosen kind of dark energy'), svg = A.svg, fs = A.fs, W = A.W;
      var R = run(w), R0 = run(-1);
      var o = { L: 60, R: W - 16, T: 16, B: 205, x0: -14, x1: 40, y0: 0, y1: 8, xl: 'time from today (billion years)', yl: 'size of the universe (today = 1)', xt: [[-10, '−10'], [0, 'now'], [10, '+10'], [20, '+20'], [30, '+30'], [40, '+40']], yt: [[1, '1'], [4, '4'], [8, '8']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      [[R0, c.muted, '5 4'], [R, RED, 'none']].forEach(function (q) { var d = ''; q[0].P.forEach(function (p, i) { if (i % 3 || p[1] < 0.05) return; d += (d ? ' L' : 'M') + ax.X(p[0] - q[0].tnow).toFixed(1) + ' ' + ax.Y(Math.min(20, p[1])).toFixed(1); }); el('path', { d: d, fill: 'none', stroke: q[1], 'stroke-width': 2.2, 'stroke-dasharray': q[2] }, g); });
      el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      var fate = w < -1.02 ? 'This is <strong>phantom</strong> dark energy (w < −1): its density grows as the universe expands, and the acceleration runs away into a <strong>Big Rip</strong>' + (R.rip ? ', tearing apart galaxies, stars and finally atoms, roughly ' + p3(R.rip - R.tnow, 2) + ' billion years from now in this model' : ' in the far future') + '.' : w < -0.98 ? 'With a <strong>cosmological constant</strong> (w = −1), the expansion accelerates forever at a steady rate: a <strong>Big Freeze</strong>, as galaxies beyond our Local Group recede out of sight and stars burn out.' : 'With w > −1 the dark energy slowly thins out; for w above −1/3 it would not accelerate the expansion at all. The universe still expands forever, more gently.';
      out.innerHTML = 'Dark energy is described by its equation of state w, the ratio of its pressure to its energy density. For a cosmological constant, w = −1 exactly. With w = ' + w.toFixed(2) + ', the universe is ' + p3(R.tnow, 3) + ' billion years old. ' + fate + ' Current measurements give w close to −1, with hints that it may change over time.' +
        NOTE + 'Flat universe with Ωm = 0.31 and constant w; grey dashed curve: w = −1 for comparison.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In 1998, distant supernovae were found to be…', options: ['Fainter than expected', 'Brighter than expected', 'Exactly as expected', 'Missing'], answer: 0, explanation: 'Accelerating expansion.' },
      { question: 'Type Ia supernovae are explosions of…', options: ['White dwarfs', 'Massive stars’ cores', 'Neutron stars', 'Red giants'], answer: 0, explanation: 'Thermonuclear.' },
      { question: 'Brighter Type Ia supernovae fade…', options: ['More slowly', 'More quickly', 'At the same rate', 'Not at all'], answer: 0, explanation: 'Phillips relation.' },
      { question: 'Dark energy makes up about what fraction of the universe today?', options: ['69%', '5%', '26%', '99%'], answer: 0, explanation: 'Planck 2018.' },
      { question: 'For a cosmological constant, w equals…', options: ['−1', '0', '1/3', '−1/3'], answer: 0, explanation: 'Pressure equals minus energy density.' },
      { question: 'The acceleration began about…', options: ['5 billion years ago', '380,000 years after the Big Bang', '1 million years ago', 'Yesterday'], answer: 0, explanation: 'Around z ≈ 0.6.' },
      { question: 'Who shared the 2011 Nobel Prize for the acceleration?', options: ['Perlmutter, Schmidt and Riess', 'Penzias and Wilson', 'Mather and Smoot', 'Hubble and Humason'], answer: 0, explanation: 'Two teams.' },
      { question: 'The cosmological constant problem is that quantum theory predicts a vacuum energy…', options: ['Vastly larger than observed', 'Exactly as observed', 'Negative', 'Zero'], answer: 0, explanation: 'By many orders of magnitude.' },
      { question: 'With w < −1, the far future would be…', options: ['A Big Rip', 'A Big Crunch', 'Static', 'Unchanged'], answer: 0, explanation: 'Phantom energy.' },
      { question: 'ΛCDM stands for…', options: ['Lambda plus cold dark matter', 'Light, charge, density, mass', 'Large cosmic dark mass', 'Linear cosmic dark model'], answer: 0, explanation: 'The concordance model.' }
    ]);
  };
})();
