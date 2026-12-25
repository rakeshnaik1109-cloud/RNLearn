/* ==========================================================================
   RNLearn — The Expanding Universe | The First Three Minutes, Part 7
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
  var SER_PART = 7;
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
    { name: 'A hot beginning', color: '#dc2626' },
    { name: 'Calculating the elements', color: '#b45309' },
    { name: 'Testing it', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1946', icon: '🔥', era: 0, sec: 3, title: 'Gamow’s hot universe', text: 'George Gamow proposes that the elements were built in the hot, dense early universe.' },
    { year: '1948', icon: '📝', era: 0, sec: 7, title: 'The αβγ paper', text: 'Alpher, Bethe and Gamow publish a theory of element building by neutron capture in the early universe.' },
    { year: '1950', icon: '⚖️', era: 1, sec: 6, title: 'Hayashi’s correction', text: 'Chushiro Hayashi shows that neutrons and protons were in equilibrium in the first second, fixing their ratio.' },
    { year: '1964', icon: '❓', era: 1, sec: 7, title: 'The helium puzzle', text: 'Fred Hoyle and Roger Tayler argue that stars cannot have made all the helium in the universe: much must be primordial.' },
    { year: '1966', icon: '🧮', era: 1, sec: 7, title: 'Peebles’ helium', text: 'Jim Peebles calculates the helium produced in a hot Big Bang: about a quarter by mass.' },
    { year: '1967', icon: '💻', era: 1, sec: 7, title: 'Full network', text: 'Robert Wagoner, William Fowler and Hoyle compute the light-element yields with a full network of nuclear reactions.' },
    { year: '1977', icon: '📖', era: 2, sec: 5, title: 'The First Three Minutes', text: 'Steven Weinberg’s book brings the physics of the early universe to a wide audience.' },
    { year: '1998', icon: '🔭', era: 2, sec: 8, title: 'Primordial deuterium', text: 'Deuterium measured in distant gas clouds against quasars gives the density of ordinary matter.' }
  ];
  FIG['fig-eu7-timeline'] = function (figEl) {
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
     Figure: the cosmic timeline
     ----------------------------------------------------------------------- */
  FIG['fig-eu7-time'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var YR = 3.156e7, lt = 0;
    var EP = [[-36, -32, 'Inflation (Part 10)', 'A burst of exponential expansion is thought to have stretched a tiny region to cosmic size and seeded the ripples.', PURPLE],
      [-12, -6, 'Quark soup', 'Quarks and gluons roam freely in a hot plasma; the electroweak force separates into electromagnetism and the weak force around 10⁻¹² s.', RED],
      [-6, -4, 'Protons and neutrons form', 'At about a microsecond, the plasma cools enough for quarks to bind into protons and neutrons. A tiny excess of matter over antimatter, about one part in a billion, survives annihilation.', RED],
      [0, 0.7, 'Neutrinos decouple', 'At about one second, neutrinos stop interacting and stream freely; they still fill space as a background at 1.95 K.', AMBER],
      [0.5, 1.5, 'Electrons and positrons annihilate', 'Most electrons and positrons annihilate, heating the photons.', AMBER],
      [2, 3.1, 'Nucleosynthesis', 'From about 3 to 20 minutes, protons and neutrons fuse into deuterium, helium and a little lithium.', AMBER],
      [Math.log10(5e4 * YR), Math.log10(4e5 * YR), 'Matter takes over; atoms form', 'Matter overtakes radiation at about 50,000 years. At 380,000 years, atoms form and the universe becomes transparent: the CMB (Part 6).', BLUE],
      [Math.log10(1e8 * YR), Math.log10(1e9 * YR), 'First stars and galaxies', 'After the dark ages, the first stars light up within a few hundred million years and reionise the gas.', BLUE],
      [Math.log10(9e9 * YR), Math.log10(13.8e9 * YR), 'Dark energy dominates; today', 'Expansion begins to accelerate around 5 billion years ago. The Sun forms at 9.2 billion years; today is 13.8 billion years.', GREEN]];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu7-ti-t', label: 'Time since the Big Bang', min: -36, max: Math.log10(13.8e9 * YR), step: 0.05, value: lt, unit: '', onChange: function (x) { lt = x; draw(); } });
    var out = readout(container);
    function fmt(s) { if (s < 1e-3) return '10' + supN(Math.round(Math.log10(s))) + ' s'; if (s < 60) return p3(s, 2) + ' s'; if (s < 3600) return p3(s / 60, 2) + ' minutes'; if (s < YR) return p3(s / 86400, 2) + ' days'; if (s < 1e6 * YR) return p3(s / YR, 2) + ' years'; if (s < 1e9 * YR) return p3(s / YR / 1e6, 2) + ' million years'; return p3(s / YR / 1e9, 3) + ' billion years'; }
    function temp(s) { if (s < 1.6e12) return 1e10 / Math.sqrt(s) * (s < 4 ? 1 : 0.73); var a = Math.pow(s / (13.8e9 * YR), 2 / 3); return 2.725 / a; }
    function draw() {
      var t = Math.pow(10, lt), T = temp(t); setVal(container, 'eu7-ti-t', fmt(t));
      var c = C(), A = newSVG(svgWrap, container, 170, 'A logarithmic timeline of the universe from 10 to the minus 36 seconds to today, with coloured bands for the main epochs and a marker at the chosen time'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, x0 = -36, x1 = 18, X = function (v) { return L + (R - L) * (v - x0) / (x1 - x0); };
      el('line', { x1: L, y1: 100, x2: R, y2: 100, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      [[-36, '10⁻³⁶ s'], [-24, '10⁻²⁴ s'], [-12, '10⁻¹² s'], [0, '1 s'], [Math.log10(YR), '1 yr'], [Math.log10(1e6 * YR), W < 560 ? '' : '1 Myr'], [Math.log10(13.8e9 * YR), 'now']].forEach(function (q) { el('line', { x1: X(q[0]), y1: 96, x2: X(q[0]), y2: 104, stroke: c.ink2 }, svg); txt(svg, X(q[0]), 122, q[1], { size: fs(9), fill: c.muted }); });
      var cur = -1;
      EP.forEach(function (e, i) { var on = lt >= e[0] - 0.4 && lt <= e[1] + 0.4; if (on) cur = i; el('rect', { x: X(e[0]), y: 70 - (i % 3) * 18, width: Math.max(4, X(e[1]) - X(e[0])), height: 14, rx: 3, fill: e[4], 'fill-opacity': on ? 0.9 : 0.35 }, svg); });
      el('line', { x1: X(lt), y1: 20, x2: X(lt), y2: 108, stroke: c.ink, 'stroke-width': 2 }, svg);
      txt(svg, Math.min(R - 60, Math.max(L + 60, X(lt))), 150, 'T ≈ ' + (T > 1e4 ? '10' + supN(Math.round(Math.log10(T))) : p3(T, 2)) + ' K', { size: fs(11), fill: RED, weight: 700 });
      var desc = cur >= 0 ? '<strong>' + EP[cur][2] + ':</strong> ' + EP[cur][3] : lt < -12 ? 'Physics at these energies is unknown; the forces may have been unified.' : 'A quieter period between major events; the universe expands and cools.';
      out.innerHTML = 'At <strong>' + fmt(t) + '</strong> the temperature was about ' + (T > 1e4 ? '10' + supN(Math.round(Math.log10(T))) : p3(T, 2)) + ' K. ' + desc + ' In the radiation era the temperature falls as one over the square root of time: about 10 billion kelvin at one second, a billion at three minutes.' +
        NOTE + 'Logarithmic time axis; temperatures approximate; times before about 10⁻¹² s rely on untested physics.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: radiation, matter and dark energy
     ----------------------------------------------------------------------- */
  FIG['fig-eu7-rad'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var la = 0, Or = 9.1e-5, Om = 0.31, OL = 0.69;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu7-ra-a', label: 'Size of the universe (today = 1)', min: -9, max: 1, step: 0.02, value: la, unit: '', onChange: function (x) { la = x; draw(); } });
    var out = readout(container);
    function draw() {
      var a = Math.pow(10, la); setVal(container, 'eu7-ra-a', a >= 0.01 ? p3(a, 2) : '10' + supN(Math.round(la)));
      var c = C(), A = newSVG(svgWrap, container, 250, 'Energy densities of radiation, matter and dark energy against the size of the universe on logarithmic axes: radiation falls fastest, then matter, while dark energy stays constant'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 16, T: 16, B: 200, x0: -9, x1: 1, y0: -2, y1: 30, xl: 'size of the universe (today = 1)', yl: 'energy density', xt: [[-8, '10⁻⁸'], [-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '0.01'], [0, '1']], yt: [[0, '1'], [10, '10¹⁰'], [20, '10²⁰'], [30, '10³⁰']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return Math.log10(Or) - 4 * x; }, { stroke: RED, 'stroke-width': 2.2 }, 100);
      fplot(svg, ax, o, function (x) { return Math.log10(Om) - 3 * x; }, { stroke: BLUE, 'stroke-width': 2.2 }, 100);
      fplot(svg, ax, o, function (x) { return Math.log10(OL); }, { stroke: GREEN, 'stroke-width': 2.2 }, 2);
      el('line', { x1: ax.X(la), y1: o.T, x2: ax.X(la), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      if (W >= 560) [[RED, 'radiation (∝ 1/a⁴)'], [BLUE, 'matter (∝ 1/a³)'], [GREEN, 'dark energy (constant)']].forEach(function (q, i) { var y = o.B - 70 + i * 16; el('line', { x1: o.L + 12, y1: y, x2: o.L + 30, y2: y, stroke: q[0], 'stroke-width': 2.4 }, svg); txt(svg, o.L + 36, y + 4, q[1], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      var r = Or / Math.pow(a, 4), m = Om / Math.pow(a, 3), tot = r + m + OL, dom = r > m && r > OL ? 'radiation' : m > OL ? 'matter' : 'dark energy';
      out.innerHTML = 'When the universe was <strong>' + (a >= 0.01 ? p3(a, 2) : '10' + supN(Math.round(la))) + '</strong> of its present size (z = ' + (1 / a - 1 < 1e4 ? p3(1 / a - 1, 3) : sci(1 / a - 1, 1)) + '), it was dominated by <strong>' + dom + '</strong>: radiation ' + Math.round(100 * r / tot) + '%, matter ' + Math.round(100 * m / tot) + '%, dark energy ' + Math.round(100 * OL / tot) + '%. Matter thins out as the volume grows, as 1/a³; radiation also loses energy as its wavelengths stretch, so it falls as 1/a⁴. So the early universe was radiation-dominated, matter took over at z ≈ 3400, about 50,000 years after the Big Bang, and dark energy took over only about 4 billion years ago.' + (W < 560 ? ' Red: radiation; blue: matter; green: dark energy.' : '') +
        NOTE + 'Densities relative to today’s critical density; Ω(radiation) includes neutrinos treated as massless.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the neutron-proton ratio
     ----------------------------------------------------------------------- */
  FIG['fig-eu7-np'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 879, tn = 180;
    function ratio(t) { var T = 1e10 / Math.sqrt(t) * (t < 4 ? 1 : 0.73), kT = 8.617e-5 * T / 1e6; var tf = Math.pow(0.8617 / 0.75, 2); if (t < tf) return Math.exp(-1.293 / kT); var fr = Math.exp(-1.293 / 0.75); var X = fr / (1 + fr) * Math.exp(-(t - tf) / tau); return X / (1 - X); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu7-np-t', label: 'When fusion begins', min: 60, max: 1500, step: 10, value: tn, unit: ' s', onChange: function (x) { tn = x; draw(); } });
    FIG.slider(ctr, { id: 'eu7-np-l', label: 'Neutron lifetime', min: 300, max: 1500, step: 1, value: tau, unit: ' s', onChange: function (x) { tau = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'The ratio of neutrons to protons against time on a logarithmic axis: it falls in equilibrium, freezes out near one sixth at about one second, then slowly decays until fusion begins'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 16, T: 16, B: 200, x0: -2, x1: 3.3, y0: 0, y1: 1.05, xl: 'time since the Big Bang (s)', yl: 'neutrons per proton', xt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']], yt: [[0.2, '0.2'], [0.5, '0.5'], [1, '1']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { var t = Math.pow(10, x); return t > tn ? NaN : ratio(t); }, { stroke: BLUE, 'stroke-width': 2.2 }, 300);
      var np = ratio(tn), Y = 2 * np / (1 + np);
      el('line', { x1: ax.X(Math.log10(tn)), y1: ax.Y(np), x2: ax.X(Math.log10(tn)), y2: o.B, stroke: AMBER, 'stroke-width': 2 }, svg);
      el('circle', { cx: ax.X(Math.log10(tn)), cy: ax.Y(np), r: 6, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, svg);
      txt(svg, ax.X(0) + 6, ax.Y(ratio(1)) - 10, 'freeze-out', { size: fs(9), fill: c.muted, anchor: 'start' });
      out.innerHTML = 'In the first fraction of a second, weak interactions turned neutrons into protons and back, keeping their ratio at the equilibrium value, which falls as the universe cools because neutrons are slightly heavier. At about one second the reactions became too slow: the ratio <strong>froze out</strong> near 1/6. Free neutrons then decayed (lifetime ' + tau + ' s) until nuclei could survive. When fusion begins at ' + tn + ' s, there are <strong>' + p3(np, 2) + '</strong> neutrons per proton (about 1 in ' + p3(1 / np, 2) + '). Almost all of them end up in helium-4, giving a helium mass fraction Y = 2(n/p)/(1 + n/p) = <strong>' + (Y * 100).toFixed(1) + '%</strong>. Observed: about 24.5%.' +
        NOTE + 'Simplified sudden freeze-out at kT ≈ 0.75 MeV; mass difference 1.293 MeV; full calculations give Y ≈ 0.247.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: light-element abundances
     ----------------------------------------------------------------------- */
  FIG['fig-eu7-bbn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eta = 6.1;
    function ab(x) { var u = x / 6.1; return [Math.log10(0.247 + 0.014 * Math.log(u)), Math.log10(2.55e-5 * Math.pow(u, -1.6)), Math.log10(1.0e-5 * Math.pow(u, -0.6)), Math.log10(5.0e-10 * (0.0145 * Math.pow(u, -2.4) + 0.9855 * u * u))]; }
    var NAM = [['helium-4 (mass fraction)', AMBER, 0.245], ['deuterium (D/H)', BLUE, 2.53e-5], ['helium-3 (³He/H)', TEAL, null], ['lithium-7 (Li/H)', RED, 1.6e-10]];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu7-bb-e', label: 'Baryons per billion photons', min: 0, max: 1.3, step: 0.01, value: Math.log10(eta), unit: '', onChange: function (x) { eta = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu7-bb-e', p3(eta, 2));
      var c = C(), A = newSVG(svgWrap, container, 280, 'Predicted abundances of helium-4, deuterium, helium-3 and lithium-7 against the density of ordinary matter, with observed values marked and a band showing the density measured from the CMB'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - (W < 560 ? 16 : 180), T: 16, B: 240, x0: 0, x1: 1.3, y0: -10.5, y1: 0, xl: 'baryons per billion photons (η × 10¹⁰)', yl: 'abundance', xt: [[0, '1'], [Math.log10(2), '2'], [Math.log10(5), '5'], [1, '10'], [Math.log10(20), '20']], yt: [[0, '1'], [-2, '10⁻²'], [-4, '10⁻⁴'], [-6, '10⁻⁶'], [-8, '10⁻⁸'], [-10, '10⁻¹⁰']] };
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: ax.X(Math.log10(6.0)), y: o.T, width: ax.X(Math.log10(6.2)) - ax.X(Math.log10(6.0)) + 1, height: o.B - o.T, fill: PURPLE, 'fill-opacity': 0.25 }, svg);
      NAM.forEach(function (n, i) { fplot(svg, ax, o, function (x) { return ab(Math.pow(10, x))[i]; }, { stroke: n[1], 'stroke-width': 2.2 }, 200); if (n[2]) el('line', { x1: o.L, y1: ax.Y(Math.log10(n[2])), x2: o.R, y2: ax.Y(Math.log10(n[2])), stroke: n[1], 'stroke-dasharray': '2 4', 'stroke-opacity': 0.8 }, svg); });
      el('line', { x1: ax.X(Math.log10(eta)), y1: o.T, x2: ax.X(Math.log10(eta)), y2: o.B, stroke: c.ink, 'stroke-width': 1.5 }, svg);
      if (W >= 560) NAM.forEach(function (n, i) { var y = o.T + 14 + i * 18; el('line', { x1: o.R + 12, y1: y, x2: o.R + 30, y2: y, stroke: n[1], 'stroke-width': 2.4 }, svg); txt(svg, o.R + 36, y + 4, n[0], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      var v = ab(eta);
      out.innerHTML = 'With ' + p3(eta, 2) + ' baryons (protons and neutrons) per billion photons, the Big Bang makes helium-4 to <strong>' + (100 * Math.pow(10, v[0])).toFixed(1) + '%</strong> by mass, deuterium at <strong>' + sci(Math.pow(10, v[1]), 2) + '</strong> per hydrogen atom, and lithium-7 at ' + sci(Math.pow(10, v[3]), 2) + '. More baryons mean faster reactions, so more deuterium is burned into helium: deuterium is a sensitive <strong>baryometer</strong>. Dotted lines show observed values; the purple band is the density from the CMB (Part 6). Helium and deuterium agree beautifully; lithium is about three times lower than predicted, the unsolved <strong>lithium problem</strong>.' + (W < 560 ? ' Curves: amber helium-4, blue deuterium, teal helium-3, red lithium-7.' : '') +
        NOTE + 'Schematic fits to standard Big Bang nucleosynthesis predictions; observed values approximate.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'About what fraction of ordinary matter by mass is primordial helium?', options: ['25%', '1%', '75%', '50%'], answer: 0, explanation: 'Y ≈ 0.245.' },
      { question: 'Light elements were made in the first…', options: ['Few minutes', 'Microsecond', 'Million years', 'Billion years'], answer: 0, explanation: '3 to 20 minutes.' },
      { question: 'The neutron–proton ratio froze out at about…', options: ['1 to 6', '1 to 1', '1 to 100', '6 to 1'], answer: 0, explanation: 'At about one second.' },
      { question: 'Why are there fewer neutrons than protons?', options: ['Neutrons are heavier and decay', 'Neutrons are lighter', 'Protons are made in stars', 'By chance'], answer: 0, explanation: 'Mass difference and decay.' },
      { question: 'Deuterium is a good measure of…', options: ['The density of ordinary matter', 'Dark energy', 'The age of the Sun', 'The CMB temperature'], answer: 0, explanation: 'The baryometer.' },
      { question: 'In the early universe the dominant energy was…', options: ['Radiation', 'Dark energy', 'Matter', 'Rotation'], answer: 0, explanation: 'Falls as 1/a⁴.' },
      { question: 'Radiation energy density falls faster than matter because…', options: ['Its wavelengths stretch too', 'It is lighter', 'It is absorbed', 'It escapes the universe'], answer: 0, explanation: 'Extra factor 1/a.' },
      { question: 'Heavier elements were not made in the Big Bang because…', options: ['There are no stable nuclei of mass 5 and 8, and the universe cooled fast', 'There was no time at all', 'Gravity was too strong', 'They were destroyed'], answer: 0, explanation: 'Bottlenecks.' },
      { question: 'The lithium problem is that observed lithium is…', options: ['About three times less than predicted', 'Exactly as predicted', 'Much more than predicted', 'Absent'], answer: 0, explanation: 'Unsolved.' },
      { question: 'Who wrote The First Three Minutes?', options: ['Steven Weinberg', 'George Gamow', 'Fred Hoyle', 'Stephen Hawking'], answer: 0, explanation: '1977.' }
    ]);
  };
})();
