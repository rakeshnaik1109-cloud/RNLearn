/* ==========================================================================
   RNLearn — The Expanding Universe | The Cosmic Microwave Background, Part 6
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
  var SER_PART = 6;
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
    { name: 'Prediction', color: '#b45309' },
    { name: 'Discovery', color: '#dc2626' },
    { name: 'Precision', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1941', icon: '🧪', era: 0, sec: 3, title: 'Warm molecules', text: 'Andrew McKellar finds that interstellar cyanogen molecules are excited as if bathed in radiation at a few kelvin; no one connects it to cosmology.' },
    { year: '1948', icon: '🔥', era: 0, sec: 3, title: 'A predicted afterglow', text: 'Ralph Alpher and Robert Herman, working with George Gamow’s hot Big Bang, predict leftover radiation at about 5 K.' },
    { year: '1964–65', icon: '📡', era: 1, sec: 4, title: 'Penzias and Wilson', text: 'Arno Penzias and Robert Wilson find an unexplained hiss in their horn antenna at Bell Labs, the same in every direction.' },
    { year: '1965', icon: '💡', era: 1, sec: 4, title: 'The interpretation', text: 'Robert Dicke, Jim Peebles and colleagues at Princeton, who were building an antenna to look for it, explain the hiss as the Big Bang’s afterglow.' },
    { year: '1990', icon: '📈', era: 2, sec: 5, title: 'A perfect blackbody', text: 'The COBE satellite’s FIRAS instrument shows the radiation has an almost perfect blackbody spectrum at 2.7 K.' },
    { year: '1992', icon: '🗺️', era: 2, sec: 6, title: 'Ripples found', text: 'COBE’s DMR instrument detects temperature differences of about one part in 100,000 across the sky.' },
    { year: '2001–2010', icon: '🛰️', era: 2, sec: 7, title: 'WMAP', text: 'NASA’s WMAP satellite maps the ripples in detail and measures the acoustic peaks.' },
    { year: '2009–2018', icon: '🎯', era: 2, sec: 8, title: 'Planck', text: 'ESA’s Planck satellite produces the definitive maps and the most precise cosmological parameters.' }
  ];
  FIG['fig-eu6-timeline'] = function (figEl) {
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
     Figure: the cooling universe
     ----------------------------------------------------------------------- */
  FIG['fig-eu6-cool'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lz = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu6-co-z', label: 'Look back to redshift', min: 0, max: 3.3, step: 0.01, value: 0, unit: '', onChange: function (x) { lz = x; draw(); } });
    var out = readout(container);
    function draw() {
      var z = Math.pow(10, lz) - 1, T = 2.7255 * (1 + z); setVal(container, 'eu6-co-z', 'z = ' + (z < 10 ? z.toFixed(1) : Math.round(z)));
      var c = C(), A = newSVG(svgWrap, container, 240, 'The blackbody spectrum of the cosmic background radiation at the chosen redshift, on logarithmic wavelength axes, with the visible band marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 16, T: 16, B: 200, x0: -7, x1: -1, y0: 0, y1: 1.1, xl: 'wavelength', yl: 'relative brightness', xt: [[-6, '1 µm'], [-5, '10 µm'], [-4, '100 µm'], [-3, '1 mm'], [-2, '1 cm']], yt: [] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: ax.X(Math.log10(380e-9)), y: o.T, width: ax.X(Math.log10(750e-9)) - ax.X(Math.log10(380e-9)), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.15 }, svg); txt(svg, ax.X(-6.2), o.T + 12, 'visible', { size: fs(9), fill: AMBER });
      var lp = WIEN / T, Bm = planck(lp, T) * lp;
      fplot(svg, ax, o, function (x) { var l = Math.pow(10, x); return planck(l, T) * l / Bm; }, { stroke: RED, 'stroke-width': 2.2 }, 300);
      var era = z < 2 ? 'the universe as it is today or in the recent past' : z < 1100 ? 'when the universe was ' + p3(1 / (1 + z), 2) + ' of its present size' : 'the time of last scattering, when the universe became transparent';
      out.innerHTML = 'As the universe expands, the wavelengths of its background light stretch, and its temperature falls as T = 2.725 K × (1 + z). At z = ' + (z < 10 ? z.toFixed(1) : Math.round(z)) + ', ' + era + ', the radiation was at <strong>' + (T < 100 ? p3(T) : Math.round(T)) + ' K</strong>, peaking at ' + (lp > 1e-3 ? p3(lp * 1000) + ' mm' : p3(lp * 1e6) + ' µm') + '. ' + (T > 2900 ? 'At about 3000 K, hot enough to keep hydrogen ionised, the universe was an opaque glowing fog, orange-red to human eyes. ' : '') + 'Today the glow is in microwaves, peaking near 1 mm, and fills every cubic centimetre of space with about 410 photons.' +
        NOTE + 'Brightness per logarithmic wavelength interval, scaled to its own peak; z ≈ 1100 at last scattering.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: COBE's blackbody
     ----------------------------------------------------------------------- */
  FIG['fig-eu6-bb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 2.6, r = rng(13), DATA = [];
    function I(nu, t) { var x = 6.626e-34 * nu * 1e9 / (1.381e-23 * t); return 2 * 6.626e-34 * Math.pow(nu * 1e9, 3) / 8.988e16 / (Math.exp(x) - 1) * 1e20; }
    for (var nu = 60; nu <= 630; nu += 13.6) DATA.push([nu, I(nu, 2.7255) * (1 + (r() - 0.5) * 0.002)]);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu6-bb-t', label: 'Temperature of your blackbody', min: 2.3, max: 3.1, step: 0.0005, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Measured brightness of the cosmic microwave background against frequency, with a blackbody curve of the chosen temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 16, T: 16, B: 200, x0: 0, x1: 650, y0: 0, y1: 420, xl: 'frequency (GHz)', yl: 'brightness (MJy/sr)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return x > 0 ? I(x, T) : 0; }, { stroke: RED, 'stroke-width': 2 }, 300);
      var ss = 0; DATA.forEach(function (p) { el('rect', { x: ax.X(p[0]) - 3, y: ax.Y(p[1]) - 3, width: 6, height: 6, fill: BLUE }, svg); ss += Math.pow((p[1] - I(p[0], T)) / I(p[0], 2.7255), 2); });
      var rms = Math.sqrt(ss / DATA.length);
      if (W >= 560) legend(svg, [[BLUE, 'measurements (synthetic, like FIRAS)'], [RED, 'blackbody at ' + T.toFixed(3) + ' K']], o.R - 230, o.T + 10, fs, c);
      out.innerHTML = (W < 560 ? 'Blue squares: synthetic measurements; red: your blackbody. ' : '') + 'Your blackbody misses the data by <strong>' + (rms > 0.01 ? p3(100 * rms, 2) + '%' : p3(100 * rms, 2) + '%') + '</strong> on average. ' + (rms < 0.002 ? 'A perfect fit: the spectrum is a blackbody at 2.725 K. When COBE’s first spectrum was shown in 1990, the audience applauded.' : 'Find the temperature that fits.') + ' COBE’s FIRAS instrument found deviations from a perfect blackbody of less than 50 parts per million. Only a universe that was once hot, dense and in thermal equilibrium produces such a spectrum; the rival steady-state theory had no natural way to make it.' +
        NOTE + 'Synthetic data points with 0.1% scatter generated from a 2.7255 K blackbody; real FIRAS errors were far smaller.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the CMB sky
     ----------------------------------------------------------------------- */
  FIG['fig-eu6-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NX = 240, NY = 120, r = rng(77), WV = [];
    for (var i = 0; i < 260; i++) { var kk = 3 + 32 * Math.pow(r(), 1.3), th = Math.acos(2 * r() - 1), ph = r() * 6.283; WV.push([kk * Math.sin(th) * Math.cos(ph), kk * Math.sin(th) * Math.sin(ph), kk * Math.cos(th), r() * 6.283, 1 / Math.sqrt(kk)]); }
    var F = [new Float32Array(NX * NY), new Float32Array(NX * NY), new Float32Array(NX * NY)], mask = new Uint8Array(NX * NY);
    for (var j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
      var x = (i + 0.5) / NX * 2 - 1, y = 1 - (j + 0.5) / NY * 2; if (x * x + y * y >= 1) continue; mask[j * NX + i] = 1;
      var lat = Math.asin(y), lon = Math.PI * x / Math.sqrt(1 - y * y), nx = Math.cos(lat) * Math.cos(lon), ny = Math.cos(lat) * Math.sin(lon), nz = Math.sin(lat), s = 0;
      WV.forEach(function (w) { s += w[4] * Math.cos(w[0] * nx + w[1] * ny + w[2] * nz + w[3]); });
      var rip = s * 9, gal = 120 * Math.exp(-Math.pow(lat / 0.08, 2)) * (0.4 + 0.6 * Math.exp(-Math.pow(lon / 1.2, 2))), dip = 3360 * (Math.cos(lat) * Math.cos(lon - 2.4) * 0.6 + Math.sin(lat) * 0.8);
      F[0][j * NX + i] = dip + gal + rip; F[1][j * NX + i] = gal + rip; F[2][j * NX + i] = rip;
    }
    var k = 2;
    var wrap = div('', container);
    var cv = document.createElement('canvas'); cv.style.width = '100%'; cv.style.display = 'block'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'An oval map of the whole sky in microwave temperature, red warmer and blue cooler'); wrap.appendChild(cv);
    var off = document.createElement('canvas'); off.width = NX; off.height = NY;
    var act = buttons(container, ['As measured', 'Motion removed', 'Galaxy removed too'], function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function col(v) { var t = Math.max(-1, Math.min(1, v)); if (t < 0) return [Math.round(255 * (1 + t * 0.85)), Math.round(255 * (1 + t * 0.6)), 255]; return [255, Math.round(255 * (1 - t * 0.6)), Math.round(255 * (1 - t * 0.85))]; }
    function draw() {
      var A = F[k], mx = k === 0 ? 3400 : k === 1 ? 160 : 160;
      var g0 = off.getContext('2d'), img = g0.createImageData(NX, NY);
      for (var q = 0; q < NX * NY; q++) { var o = q * 4; if (!mask[q]) { img.data[o + 3] = 0; continue; } var cc = col(A[q] / mx); img.data[o] = cc[0]; img.data[o + 1] = cc[1]; img.data[o + 2] = cc[2]; img.data[o + 3] = 255; }
      g0.putImageData(img, 0, 0);
      var W0 = wrap.clientWidth || container.clientWidth || 600, W = Math.min(W0, 640), H = Math.round(W / 2), dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.margin = '0 auto';
      var g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(off, 0, 0, cv.width, cv.height);
      var T = ['<strong>As measured</strong>, the sky is about 3.4 millikelvin warmer in one direction and cooler in the opposite: a <strong>dipole</strong> caused by our own motion, about 370 km/s, relative to the radiation. That is one part in a thousand.', 'With our <strong>motion removed</strong>, the remaining variations are about a hundred times smaller. The band across the middle is microwave emission from our own Galaxy, which is removed using its different colour (frequency dependence).', 'With the <strong>Galaxy removed too</strong>, what remains are the primordial ripples: temperature differences of tens of microkelvin, one part in 100,000. They are an image of the universe 380,000 years after the Big Bang, and the seeds of all later structure.'];
      out.innerHTML = T[k] + ' The colour scale runs from −' + (mx >= 1000 ? (mx / 1000).toFixed(1) + ' mK' : mx + ' µK') + ' (blue) to +' + (mx >= 1000 ? (mx / 1000).toFixed(1) + ' mK' : mx + ' µK') + ' (red) around the mean of 2.725 K.' +
        NOTE + 'Synthetic sky built from random waves, an illustrative Galaxy band and a dipole, in an oval whole-sky projection; not real data.</span>';
    }
    act(2); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the acoustic peaks
     ----------------------------------------------------------------------- */
  FIG['fig-eu6-peaks'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Rb = 0.25, Om = 1;
    function D(l, rb, om) { var l1 = 220 / Math.sqrt(om), sp = 300 / Math.sqrt(om), x = Math.PI * (l - l1) / sp; return 3100 * Math.exp(-Math.pow(l / (1300 / Math.sqrt(om)), 1.5)) * (Math.pow(Math.cos(x) + rb, 2) + 0.3) * (l < 60 ? 0.65 + 0.35 * l / 60 : 1); }
    var r = rng(9), DATA = []; for (var l = 20; l <= 1800; l += 40) DATA.push([l, D(l, 0.25, 1) * (1 + (r() - 0.5) * 0.06), D(l, 0.25, 1) * (0.03 + 0.4 / Math.sqrt(l))]);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu6-pk-b', label: 'Ordinary matter (baryons)', min: 0, max: 0.6, step: 0.01, value: Rb, unit: '', onChange: function (x) { Rb = x; draw(); } });
    FIG.slider(ctr, { id: 'eu6-pk-o', label: 'Total density (geometry)', min: 0.7, max: 1.3, step: 0.01, value: Om, unit: '', onChange: function (x) { Om = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu6-pk-b', Rb < 0.18 ? 'less' : Rb > 0.32 ? 'more' : 'as observed'); setVal(container, 'eu6-pk-o', 'Ω = ' + Om.toFixed(2));
      var c = C(), A = newSVG(svgWrap, container, 250, 'The power spectrum of the cosmic microwave background ripples against angular scale, with a series of acoustic peaks, compared with synthetic data points'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 64, R: W - 16, T: 16, B: 200, x0: 0, x1: 1900, y0: 0, y1: 7500, xl: 'multipole ℓ (smaller angles →)', yl: 'power (µK²)', xt: [[200, '200'], [500, '500'], [1000, '1000'], [1500, '1500']], yt: [[2000, '2000'], [4000, '4000'], [6000, '6000']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      DATA.forEach(function (p) { el('line', { x1: ax.X(p[0]), y1: ax.Y(p[1] - p[2]), x2: ax.X(p[0]), y2: ax.Y(p[1] + p[2]), stroke: BLUE, 'stroke-opacity': 0.6 }, svg); el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 2.5, fill: BLUE }, svg); });
      fplot(svg, ax, o, function (x) { return x < 2 ? 0 : D(x, Rb, Om); }, { stroke: RED, 'stroke-width': 2.2 }, 400);
      var ss = 0; DATA.forEach(function (p) { ss += Math.pow((p[1] - D(p[0], Rb, Om)) / p[2], 2); }); var chi = ss / DATA.length;
      var l1 = Math.round(220 / Math.sqrt(Om));
      out.innerHTML = 'Before the universe became transparent, its hot plasma rang with sound waves. The peaks are the scales at which waves had reached the extreme of compression or rarefaction at that moment. The first peak, here at ℓ ≈ <strong>' + l1 + '</strong> (about ' + p3(180 / l1, 2) + '°, twice the Moon’s width), measures the geometry of space: ' + (Math.abs(Om - 1) < 0.03 ? 'a <strong>flat</strong> universe' : Om > 1 ? 'a positively curved, <strong>closed</strong> universe makes spots look bigger' : 'a negatively curved, <strong>open</strong> universe makes spots look smaller') + '. The ratio of the odd to even peaks measures the amount of ordinary matter, which loads the waves and deepens compressions. ' + (chi < 2 ? '<strong>Good fit</strong> to the data.' : 'Average misfit ' + p3(Math.sqrt(chi), 2) + ' error bars: try to match the data.') +
        NOTE + 'Schematic formula for the peaks and synthetic data, not a real cosmological calculation; real analyses use codes that solve the physics in full.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The cosmic microwave background was discovered by…', options: ['Penzias and Wilson', 'Hubble and Humason', 'Einstein and de Sitter', 'Alpher and Herman'], answer: 0, explanation: '1964–65, by accident.' },
      { question: 'Its temperature today is about…', options: ['2.7 K', '0 K', '27 K', '300 K'], answer: 0, explanation: '2.725 K.' },
      { question: 'The CMB was released when the universe was about…', options: ['380,000 years old', '3 minutes old', '1 billion years old', '13.8 billion years old'], answer: 0, explanation: 'Recombination.' },
      { question: 'Its spectrum is…', options: ['An almost perfect blackbody', 'A set of emission lines', 'Flat', 'Like starlight'], answer: 0, explanation: 'COBE FIRAS.' },
      { question: 'The biggest variation across the sky is due to…', options: ['Our motion through the radiation', 'Galaxies', 'Dark energy', 'The Moon'], answer: 0, explanation: 'The dipole.' },
      { question: 'The primordial ripples are about…', options: ['1 part in 100,000', '1 part in 10', '1 part in 100', 'Zero'], answer: 0, explanation: 'Tens of microkelvin.' },
      { question: 'The CMB temperature at redshift z is…', options: ['2.725 K × (1 + z)', '2.725 K / (1 + z)', 'Always 2.725 K', '2.725 K × z²'], answer: 0, explanation: 'Wavelengths stretch.' },
      { question: 'The position of the first acoustic peak shows that space is…', options: ['Nearly flat', 'Strongly curved', 'Rotating', 'Shrinking'], answer: 0, explanation: 'About 1° spots.' },
      { question: 'The acoustic peaks come from…', options: ['Sound waves in the early plasma', 'Radio stations', 'Galaxy rotation', 'Supernovae'], answer: 0, explanation: 'Baryon acoustic oscillations.' },
      { question: 'Before recombination, the universe was opaque because…', options: ['Free electrons scattered light', 'It was dark', 'There was dust', 'Light had not been invented'], answer: 0, explanation: 'Like the inside of a cloud.' }
    ]);
  };
})();
