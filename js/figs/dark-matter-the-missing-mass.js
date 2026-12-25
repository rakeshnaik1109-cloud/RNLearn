/* ==========================================================================
   RNLearn — The Expanding Universe | Dark Matter, Part 8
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
  var SER_PART = 8;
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
    { name: 'Clusters', color: '#b45309' },
    { name: 'Galaxies', color: '#2563eb' },
    { name: 'Lensing and collisions', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1933', icon: '🌌', era: 0, sec: 3, title: 'Zwicky’s Coma cluster', text: 'Fritz Zwicky finds that galaxies in the Coma cluster move far too fast to be held by their visible mass, and speaks of “dunkle Materie”.' },
    { year: '1936', icon: '🔭', era: 0, sec: 3, title: 'The Virgo cluster', text: 'Sinclair Smith finds the same problem in the Virgo cluster.' },
    { year: '1970', icon: '🌀', era: 1, sec: 4, title: 'Andromeda’s rotation', text: 'Vera Rubin and Kent Ford measure the rotation of Andromeda far out into its disc.' },
    { year: '1974', icon: '⭕', era: 1, sec: 5, title: 'Massive halos', text: 'Ostriker, Peebles and Yahil, and independently Einasto and colleagues, argue that galaxies are embedded in massive dark halos.' },
    { year: '1978–1980', icon: '📈', era: 1, sec: 4, title: 'Flat rotation curves', text: 'Radio maps of hydrogen by Albert Bosma and optical spectra by Rubin, Ford and Thonnard show flat rotation curves far beyond the visible stars.' },
    { year: '1979', icon: '👁️', era: 2, sec: 6, title: 'The first lens', text: 'Twin images of a quasar are shown to be one object lensed by a foreground galaxy.' },
    { year: '2006', icon: '💥', era: 2, sec: 7, title: 'The Bullet Cluster', text: 'Lensing maps of two colliding clusters show the mass separated from the hot gas.' }
  ];
  FIG['fig-eu8-timeline'] = function (figEl) {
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

  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }

  /* -----------------------------------------------------------------------
     Figure: weighing a cluster
     ----------------------------------------------------------------------- */
  FIG['fig-eu8-cl'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sig = 1000, Rm = 1.0, r = rng(17), GAL = [];
    for (var i = 0; i < 40; i++) { var a = r() * 6.283, d = Math.pow(r(), 0.7); GAL.push([d * Math.cos(a), d * Math.sin(a), (r() - 0.5) * 2, (r() - 0.5) * 2]); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu8-cl-s', label: 'Spread of galaxy speeds', min: 200, max: 1500, step: 10, value: sig, unit: ' km/s', onChange: function (x) { sig = x; draw(); } });
    FIG.slider(ctr, { id: 'eu8-cl-r', label: 'Cluster radius', min: 0.3, max: 2, step: 0.05, value: Rm, unit: ' Mpc', onChange: function (x) { Rm = x; draw(); } });
    var out = readout(container);
    function draw() {
      var M = 5 * Math.pow(sig * 1e3, 2) * Rm * 3.086e22 / 6.674e-11 / 1.989e30, stars = 1.5e13 * Rm, gas = 0.12 * M, dm = Math.max(0, M - stars - gas);
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, nar ? 360 : 220, 'A cluster of galaxies with arrows showing their speeds, and a bar comparing the mass needed to hold them with the mass in stars and hot gas'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = nar ? W / 2 : W * 0.25, cy = 110, s = 90 * Math.min(1, Rm / 1.2 + 0.2);
      el('circle', { cx: cx, cy: cy, r: s * 1.05, fill: PURPLE, 'fill-opacity': 0.08, stroke: PURPLE, 'stroke-dasharray': '4 4' }, svg);
      GAL.forEach(function (g) { var x = cx + g[0] * s, y = cy + g[1] * s, L = 30 * sig / 1500; arrow(svg, x, y, x + g[2] * L, y + g[3] * L, RED, 1.2, 5); el('ellipse', { cx: x, cy: y, rx: 3.5, ry: 2.2, fill: AMBER }, svg); });
      var bx = nar ? 20 : W * 0.52, bw = nar ? W - 40 : W * 0.44, by = nar ? 240 : 40, tot = M, X = function (m) { return bw * Math.min(1, m / tot); };
      txt(svg, bx, by - 8, (nar ? 'mass needed: ' : 'mass needed to hold the cluster together: ') + sci(M, 2) + ' Suns', { size: fs(10), fill: c.ink, anchor: 'start', weight: 700 });
      el('rect', { x: bx, y: by, width: bw, height: 26, fill: 'none', stroke: c.ink2 }, svg);
      var x0 = bx; [[stars, AMBER, 'stars'], [gas, RED, 'hot gas'], [dm, PURPLE, 'dark matter']].forEach(function (q, i) { var w = X(q[0]); el('rect', { x: x0, y: by, width: w, height: 26, fill: q[1], 'fill-opacity': 0.75 }, svg); el('rect', { x: bx + i * (bw / 3), y: by + 40, width: 12, height: 12, fill: q[1] }, svg); txt(svg, bx + i * (bw / 3) + 16, by + 50, q[2] + ' ' + Math.round(100 * q[0] / tot) + '%', { size: fs(9), fill: c.ink2, anchor: 'start' }); x0 += w; });
      out.innerHTML = 'Galaxies in a cluster move fast. For the cluster not to fly apart, gravity must hold them, and the faster they move, the more mass is needed: roughly M ≈ 5σ²R/G. With speeds spread by ' + sig + ' km/s within ' + Rm + ' Mpc, the cluster needs <strong>' + sci(M, 2) + ' solar masses</strong>. Its stars account for about ' + sci(stars, 1) + ', only ' + p3(100 * stars / M, 2) + '%. Zwicky found this in 1933 for the Coma cluster. X-ray telescopes later found hot gas worth several times the stars, but it is still far too little: most of the mass is <strong>dark</strong>.' +
        NOTE + 'Virial estimate with a simple numerical factor; star mass and gas fraction are illustrative values for a rich cluster.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: rotation curves
     ----------------------------------------------------------------------- */
  FIG['fig-eu8-rot'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var G = 4.30e-6, Md = 5e10, Rd = 3, Mb = 1e10, ab = 0.6, v0 = 170, rc = 5;
    function vvis(r) { var x = r / Rd, md = Md * (1 - (1 + x) * Math.exp(-x)), mb = Mb * r * r / Math.pow(r + ab, 2); return Math.sqrt(G * (md + mb) / r); }
    function vh(r, v, c2) { return v * Math.sqrt(Math.max(0, 1 - c2 / r * Math.atan(r / c2))); }
    var r0 = rng(3), DATA = []; for (var R = 1.5; R <= 40; R += 2.5) { DATA.push([R, Math.sqrt(vvis(R) * vvis(R) + Math.pow(vh(R, 170, 5), 2)) + (r0() - 0.5) * 12]); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu8-ro-v', label: 'Dark halo strength', min: 0, max: 260, step: 2, value: v0, unit: ' km/s', onChange: function (x) { v0 = x; draw(); } });
    FIG.slider(ctr, { id: 'eu8-ro-c', label: 'Halo core radius', min: 1, max: 15, step: 0.5, value: rc, unit: ' kpc', onChange: function (x) { rc = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Rotation speed against distance from the centre of a spiral galaxy: synthetic measurements stay flat far out, while the speed expected from visible matter falls; a dark halo makes up the difference'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 16, T: 16, B: 205, x0: 0, x1: 42, y0: 0, y1: 300, xl: 'distance from the centre (kpc)', yl: 'rotation speed (km/s)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: ax.X(0), y: o.T, width: ax.X(15) - ax.X(0), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.08 }, svg); txt(svg, ax.X(7.5), o.T + 12, 'visible disc', { size: fs(9), fill: AMBER });
      DATA.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 3.5, fill: c.ink }, svg); el('line', { x1: ax.X(p[0]), y1: ax.Y(p[1] - 10), x2: ax.X(p[0]), y2: ax.Y(p[1] + 10), stroke: c.ink }, svg); });
      fplot(svg, ax, o, function (x) { return x < 0.05 ? NaN : vvis(x); }, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 200);
      fplot(svg, ax, o, function (x) { return x < 0.05 ? NaN : vh(x, v0, rc); }, { stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '2 3' }, 200);
      fplot(svg, ax, o, function (x) { return x < 0.05 ? NaN : Math.sqrt(vvis(x) * vvis(x) + Math.pow(vh(x, v0, rc), 2)); }, { stroke: RED, 'stroke-width': 2.4 }, 200);
      if (W >= 560) vleg(svg, [[c.ink, 'measured (synthetic)'], [AMBER, 'stars and gas', '6 4'], [PURPLE, 'dark halo', '2 3'], [RED, 'total']], ax.X(17), o.B - 58, fs, c.ink2);
      var ss = 0; DATA.forEach(function (p) { ss += Math.pow((p[1] - Math.sqrt(vvis(p[0]) * vvis(p[0]) + Math.pow(vh(p[0], v0, rc), 2))) / 10, 2); }); var chi = Math.sqrt(ss / DATA.length);
      var Mh = Math.pow(v0, 2) * 40 / G * (1 - rc / 40 * Math.atan(40 / rc));
      out.innerHTML = 'If the stars and gas we see were all the mass, rotation speeds should fall with distance beyond the bright disc, like the planets of the Solar System (amber dashed). Instead, measured speeds stay flat far beyond it. ' + (chi < 1.5 ? '<strong>Good fit</strong>: ' : 'Misfit ' + p3(chi, 2) + ' error bars. ') + 'This halo holds about <strong>' + sci(Mh, 2) + '</strong> solar masses within 40 kpc, ' + p3(Mh / (Md + Mb), 2) + ' times the visible mass.' + (W < 560 ? ' Dots: measured; amber dashed: stars and gas; purple dotted: dark halo; red: total.' : '') +
        NOTE + 'Exponential disc and small bulge with a cored isothermal halo; synthetic measurements resembling a Milky-Way-like spiral.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: gravitational lensing
     ----------------------------------------------------------------------- */
  FIG['fig-eu8-lens'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var beta = 0.6, tE = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu8-le-b', label: 'Source offset from the lens', min: 0, max: 2.5, step: 0.01, value: beta, unit: '', onChange: function (x) { beta = x; draw(); } });
    FIG.slider(ctr, { id: 'eu8-le-m', label: 'Lens mass (relative)', min: 0.2, max: 2, step: 0.01, value: 1, unit: '', onChange: function (x) { tE = Math.sqrt(x); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu8-le-b', beta.toFixed(2) + ' units');
      var c = C(), A = newSVG(svgWrap, container, 240, 'The sky as seen through a gravitational lens: a background galaxy appears as two stretched arcs on either side of the lens, or as a ring when perfectly aligned'), svg = A.svg, fs = A.fs, W = A.W;
      el('rect', { x: 0, y: 0, width: W, height: 240, fill: '#0b1020' }, svg);
      var cx = W / 2, cy = 120, s = 60, rs = 0.18;
      el('circle', { cx: cx, cy: cy, r: tE * s, fill: 'none', stroke: '#6b7280', 'stroke-dasharray': '3 4' }, svg);
      el('circle', { cx: cx + beta * s, cy: cy, r: rs * s, fill: 'none', stroke: '#93c5fd', 'stroke-dasharray': '2 2' }, svg);
      var g = el('g', {}, svg);
      for (var k = 0; k < 900; k++) {
        var a = k / 900 * 6.283, rr = rs * Math.sqrt((k % 30) / 30);
        var bx = beta + rr * Math.cos(a * 30), by = rr * Math.sin(a * 30), b = Math.hypot(bx, by); if (b < 1e-6) b = 1e-6;
        [1, -1].forEach(function (sg) { var th = (b + sg * Math.sqrt(b * b + 4 * tE * tE)) / 2, x = th * bx / b, y = th * by / b; el('circle', { cx: (cx + x * s).toFixed(1), cy: (cy + y * s).toFixed(1), r: 1.4, fill: '#bfdbfe', 'fill-opacity': 0.75 }, g); });
      }
      el('circle', { cx: cx, cy: cy, r: 7, fill: '#fcd34d' }, svg);
      txt(svg, cx, cy + 22, 'lens', { size: fs(9), fill: '#fcd34d' });
      var tp = (beta + Math.sqrt(beta * beta + 4 * tE * tE)) / 2, tm = (beta - Math.sqrt(beta * beta + 4 * tE * tE)) / 2, u = beta / tE, mag = (u * u + 2) / (u * Math.sqrt(u * u + 4));
      out.innerHTML = 'Mass bends light (general relativity). A galaxy or cluster in front of a more distant source acts as a lens, making two or more distorted images. The dashed grey circle is the <strong>Einstein radius</strong>, which grows as the square root of the lens mass; the dashed blue circle is where the source really is. Here the images lie at ' + tp.toFixed(2) + ' and ' + Math.abs(tm).toFixed(2) + ' units on opposite sides, and the source is magnified about <strong>' + (beta < 0.01 ? 'enormously, into a ring' : p3(mag, 2) + ' times') + '</strong>. Measuring the images gives the lens’s mass, whether it shines or not: lensing by clusters reveals far more mass than the visible galaxies.' +
        NOTE + 'Point-mass lens in angular units; source drawn as a disc of dots and mapped through the lens equation.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Bullet Cluster
     ----------------------------------------------------------------------- */
  FIG['fig-eu8-bullet'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 0.75, r = rng(23), G1 = [], G2 = [];
    for (var i = 0; i < 40; i++) { G1.push([(r() - 0.5) * 0.9, (r() - 0.5) * 0.9]); G2.push([(r() - 0.5) * 0.55, (r() - 0.5) * 0.55]); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu8-bu-t', label: 'Time', min: 0, max: 1, step: 0.01, value: t, unit: '', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu8-bu-t', t < 0.45 ? 'before' : t < 0.55 ? 'collision' : 'after');
      var c = C(), A = newSVG(svgWrap, container, 230, 'Two galaxy clusters colliding: galaxies and dark matter pass through each other while the hot gas from each is slowed and left behind in the middle'), svg = A.svg, fs = A.fs, W = A.W;
      el('rect', { x: 0, y: 0, width: W, height: 230, fill: '#0b1020' }, svg);
      var cx = W / 2, cy = 115, s = Math.min(W / 3.2, 180);
      var p1 = -1.1 + 2.2 * t, p2 = 1.1 - 2.2 * t, gas = function (p) { var q = Math.max(-0.25, Math.min(0.25, p)); return t < 0.5 ? p : q + (p - q) * 0.25; };
      [[p1, 1.0, G1], [p2, 0.65, G2]].forEach(function (cl, j) {
        var gx = cx + gas(cl[0]) * s;
        el('ellipse', { cx: gx, cy: cy, rx: 0.45 * cl[1] * s * (t > 0.5 ? 0.8 : 1), ry: 0.42 * cl[1] * s, fill: '#f472b6', 'fill-opacity': 0.4 }, svg);
        var mx = cx + cl[0] * s;
        [1, 0.7, 0.4].forEach(function (f) { el('ellipse', { cx: mx, cy: cy, rx: 0.55 * cl[1] * s * f, ry: 0.5 * cl[1] * s * f, fill: 'none', stroke: '#60a5fa', 'stroke-width': 1.4 }, svg); });
        cl[2].forEach(function (g) { el('circle', { cx: mx + g[0] * s * cl[1], cy: cy + g[1] * s * cl[1], r: 1.8, fill: '#fde68a' }, svg); });
      });
      vleg(svg, [['#60a5fa', 'mass, from lensing'], ['#f472b6', 'hot gas, from X-rays'], ['#fde68a', 'galaxies']], 12, 16, fs, '#e5e7eb');
      out.innerHTML = (t < 0.45 ? 'Two clusters approach each other. In each, galaxies (yellow), hot gas (pink) and the total mass measured by lensing (blue contours) sit together.' : t < 0.55 ? 'The clusters collide at thousands of kilometres per second.' : 'After the collision, the galaxies, which rarely hit each other, have passed through. The hot gas, which makes up most of the ordinary matter, was slowed by the collision and lags in the middle. But the mass measured by lensing travelled with the galaxies.') + ' In the Bullet Cluster, observed in 2006, most of the mass is clearly separated from most of the ordinary matter. This is hard to explain by modifying gravity, and natural if most of the mass is collisionless dark matter.' +
        NOTE + 'Schematic illustration of the Bullet Cluster collision, not data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Who first argued for dark matter in a galaxy cluster?', options: ['Fritz Zwicky', 'Vera Rubin', 'Edwin Hubble', 'Albert Einstein'], answer: 0, explanation: 'Coma cluster, 1933.' },
      { question: 'Flat rotation curves mean that…', options: ['There is unseen mass far out', 'Galaxies are not rotating', 'Gravity is stronger at the centre', 'Stars are moving outwards'], answer: 0, explanation: 'Mass grows with radius.' },
      { question: 'Vera Rubin measured…', options: ['Rotation speeds in spiral galaxies', 'The CMB', 'The Hubble constant', 'Pulsars'], answer: 0, explanation: 'With Kent Ford.' },
      { question: 'Gravitational lensing measures…', options: ['Total mass, visible or not', 'Only stars', 'Only gas', 'Temperature'], answer: 0, explanation: 'Light bends around mass.' },
      { question: 'In the Bullet Cluster, the mass is found…', options: ['With the galaxies, not the gas', 'With the gas', 'Nowhere', 'At the centre only'], answer: 0, explanation: 'Separated by the collision.' },
      { question: 'Dark matter makes up about what fraction of all matter?', options: ['85%', '15%', '50%', '99.9%'], answer: 0, explanation: '26% vs 5% of the total.' },
      { question: 'Most ordinary matter in a cluster is in…', options: ['Hot gas', 'Stars', 'Planets', 'Black holes'], answer: 0, explanation: 'Seen in X-rays.' },
      { question: 'Dark matter cannot be ordinary atoms because…', options: ['Big Bang nucleosynthesis and the CMB limit ordinary matter', 'Atoms are too light', 'It is hot', 'It glows'], answer: 0, explanation: 'Only 5% is baryonic.' },
      { question: 'An Einstein ring forms when…', options: ['Source and lens are perfectly aligned', 'The lens is very light', 'The source is close', 'The lens rotates'], answer: 0, explanation: 'Symmetric bending.' },
      { question: 'MOND proposes…', options: ['Modifying gravity instead of adding dark matter', 'Dark matter is neutrinos', 'Galaxies do not rotate', 'Space is flat'], answer: 0, explanation: 'Milgrom, 1983.' }
    ]);
  };
})();
