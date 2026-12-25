/* ==========================================================================
   RNLearn — The Expanding Universe | Hubble’s Law and Cosmic Expansion, Part 5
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
  var SER_PART = 5;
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
    { name: 'Redshifts', color: '#dc2626' },
    { name: 'Theory', color: '#2563eb' },
    { name: 'Measuring the rate', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1912', icon: '🔵', era: 0, sec: 3, title: 'Andromeda approaches', text: 'Vesto Slipher measures the Doppler shift of the Andromeda nebula: it is approaching at about 300 km/s.' },
    { year: '1917', icon: '🔴', era: 0, sec: 3, title: 'Most spirals recede', text: 'Slipher reports that most of the spiral nebulae he has measured are moving away, some at hundreds of kilometres per second.' },
    { year: '1917', icon: '🧮', era: 1, sec: 4, title: 'Einstein’s static universe', text: 'Einstein applies general relativity to the universe, adding a cosmological constant to keep it static.' },
    { year: '1922', icon: '📈', era: 1, sec: 4, title: 'Friedmann’s solutions', text: 'Alexander Friedmann shows that Einstein’s equations allow expanding and contracting universes.' },
    { year: '1927', icon: '🎈', era: 1, sec: 5, title: 'Lemaître’s expanding universe', text: 'Georges Lemaître derives an expanding universe and the proportionality of speed and distance, and estimates the expansion rate.' },
    { year: '1929', icon: '📊', era: 2, sec: 5, title: 'Hubble’s relation', text: 'Edwin Hubble publishes velocities against distances for 24 galaxies, showing a linear relation.' },
    { year: '1931', icon: '⚛️', era: 1, sec: 7, title: 'The primeval atom', text: 'Lemaître proposes that the universe began from a single dense state: the seed of the Big Bang idea.' },
    { year: '1958', icon: '✏️', era: 2, sec: 7, title: 'Sandage’s revision', text: 'Allan Sandage, correcting errors in Hubble’s distances, brings the expansion rate down to about 75 km/s per megaparsec.' },
    { year: '2001', icon: '🛰️', era: 2, sec: 8, title: 'The Key Project', text: 'The Hubble Space Telescope Key Project measures the expansion rate as 72 ± 8 km/s per megaparsec.' }
  ];
  FIG['fig-eu5-timeline'] = function (figEl) {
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

  function wlRGB5(l) { var r = 0, g = 0, b = 0; if (l < 440) { r = -(l - 440) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else { r = 1; } var f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 680 ? 0.3 + 0.7 * (750 - l) / 70 : 1; f = Math.max(0.15, f); return 'rgb(' + Math.round(255 * r * f) + ',' + Math.round(255 * g * f) + ',' + Math.round(255 * b * f) + ')'; }

  /* -----------------------------------------------------------------------
     Figure: redshift
     ----------------------------------------------------------------------- */
  FIG['fig-eu5-z'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var z = 0.05;
    var LN = [[393.4, 'K'], [396.8, 'H'], [486.1, 'Hβ'], [656.3, 'Hα']];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu5-z-z', label: 'Redshift z', min: -0.002, max: 1.5, step: 0.001, value: z, unit: '', onChange: function (x) { z = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 190, 'A spectrum at rest and the same spectrum redshifted, with the calcium and hydrogen lines moved to longer wavelengths'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, l0 = 350, l1 = 1700, X = function (l) { return L + (R - L) * (Math.log(l) - Math.log(l0)) / (Math.log(l1) - Math.log(l0)); };
      [[30, 0, 'laboratory'], [100, z, 'galaxy']].forEach(function (row) {
        for (var l = l0; l < l1; l *= 1.004) { var col = l < 380 ? '#3b0764' : l > 750 ? '#3f0d0d' : wlRGB5(l); el('rect', { x: X(l), y: row[0], width: X(l * 1.004) - X(l) + 0.6, height: 40, fill: col }, svg); }
        LN.forEach(function (q) { var lx = X(q[0] * (1 + row[1])); el('rect', { x: lx - 1.5, y: row[0], width: 3, height: 40, fill: '#000' }, svg); txt(svg, lx, row[0] - 4, q[1], { size: fs(9), fill: c.ink2 }); });
        txt(svg, L, row[0] + 56, row[2], { size: fs(9), fill: c.muted, anchor: 'start' });
      });
      [400, 500, 700, 1000, 1500].forEach(function (l) { txt(svg, X(l), 182, l + ' nm', { size: fs(9), fill: c.muted }); });
      var vnaive = C_KMS * z, vrel = C_KMS * ((1 + z) * (1 + z) - 1) / ((1 + z) * (1 + z) + 1);
      out.innerHTML = 'Redshift z is the fractional stretch of wavelength: every line moves from λ to (1 + z)λ. Here Hα moves from 656 to <strong>' + Math.round(656.3 * (1 + z)) + ' nm</strong>' + (656.3 * (1 + z) > 750 ? ', into the infrared' : '') + '. ' + (z < 0 ? 'A negative z is a <strong>blueshift</strong>: the object approaches, like Andromeda.' : z < 0.1 ? 'For small z, the recession speed is about cz = <strong>' + Math.round(vnaive).toLocaleString('en-GB') + ' km/s</strong>.' : 'For large z, cz exceeds or approaches the speed of light, and the simple Doppler picture breaks down. In cosmology, 1 + z = ' + p3(1 + z) + ' is the factor by which the universe has expanded since the light left: wavelengths are stretched by expanding space.') + ' Light is stretched in the same proportion at every wavelength, which is how redshift is told apart from other effects.' +
        NOTE + 'Calcium H and K and hydrogen Balmer lines; logarithmic wavelength scale; colours outside 380–750 nm shown dark.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Hubble diagram
     ----------------------------------------------------------------------- */
  FIG['fig-eu5-hub'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(29), D1 = [], D2 = [];
    for (var i = 0; i < 24; i++) { var d = 0.05 + 2 * Math.pow(r(), 1.2); D1.push([d, 500 * d + (r() - 0.5) * 500]); }
    for (i = 0; i < 60; i++) { var d2 = 5 + 400 * r(); D2.push([d2, 70 * d2 * (1 + (r() - 0.5) * 0.14) + (r() - 0.5) * 600]); }
    var k = 1, H = 70;
    var svgWrap = div('', container);
    var act = buttons(container, ['Hubble’s 1929 view', 'Modern view'], function (i) { k = i; act(i); var s = container.querySelector('input#eu5-hu-h'); H = i === 0 ? 450 : 70; s.value = H; s.dispatchEvent(new Event('input')); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu5-hu-h', label: 'Your fit: slope H₀', min: 30, max: 650, step: 1, value: H, unit: ' km/s/Mpc', onChange: function (x) { H = x; draw(); } });
    var out = readout(container);
    function draw() {
      var D = k === 0 ? D1 : D2, xm = k === 0 ? 2.2 : 420, ym = k === 0 ? 1400 : 32000;
      var c = C(), A = newSVG(svgWrap, container, 250, 'A Hubble diagram: recession velocity against distance for galaxies, with a straight line through the origin whose slope you choose'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 78, R: W - 16, T: 16, B: 205, x0: 0, x1: xm, y0: k === 0 ? -400 : 0, y1: ym, xl: 'distance (Mpc)', yl: 'velocity (km/s)' };
      o.xt = niceTicks(0, xm, 5); o.yt = niceTicks(o.y0, ym, 4).map(function (t) { return [t[0], t[0].toLocaleString('en-GB').replace('-', '−')]; });
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 64; o.R = o.L + pw - 78; }
      var ax = plotAxes(svg, c, fs, o);
      D.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 3.5, fill: BLUE, 'fill-opacity': 0.7 }, svg); });
      fplot(svg, ax, o, function (x) { return H * x; }, { stroke: RED, 'stroke-width': 2 }, 2);
      var ss = 0; D.forEach(function (p) { ss += Math.pow(p[1] - H * p[0], 2); }); var rms = Math.sqrt(ss / D.length);
      var best = 0, sxx = 0; D.forEach(function (p) { best += p[0] * p[1]; sxx += p[0] * p[0]; }); best /= sxx;
      out.innerHTML = 'Each dot is a galaxy. Your line, v = H₀ d with H₀ = <strong>' + H + ' km/s per megaparsec</strong>, misses the points by ' + Math.round(rms).toLocaleString('en-GB') + ' km/s on average (best fit: ' + Math.round(best) + '). ' + (k === 0 ? 'Hubble’s 1929 galaxies were all within about 2 Mpc, where random motions of a few hundred km/s are comparable with the expansion; his relation was a bold extrapolation, and his distances were too small, giving H₀ ≈ 500.' : 'Modern data reach hundreds of megaparsecs, where random motions are tiny compared with the expansion, and the relation is clear: H₀ ≈ 70.') + ' The <strong>Hubble time</strong> 1/H₀ is ' + p3(977.8 / H) + ' billion years, a first estimate of the age of the universe.' +
        NOTE + 'Synthetic galaxies resembling the 1929 and modern samples; 1 Mpc = 3.26 million light years.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: expanding space
     ----------------------------------------------------------------------- */
  FIG['fig-eu5-grid'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(41), G = [];
    for (var i = 0; i < 26; i++) G.push([(r() - 0.5) * 2, (r() - 0.5) * 1.1]);
    G[0] = [0, 0]; G[1] = [-0.6, 0.3]; G[2] = [0.7, -0.35];
    var home = 0, a = 1.4;
    var svgWrap = div('', container);
    var act = buttons(container, ['Stand on galaxy A', 'Stand on galaxy B', 'Stand on galaxy C'], function (j) { home = j; act(j); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu5-gr-a', label: 'Expansion since the first snapshot', min: 1, max: 2, step: 0.01, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu5-gr-a', '× ' + a.toFixed(2));
      var c = C(), A = newSVG(svgWrap, container, 240, 'Galaxies on an expanding grid, seen from the chosen galaxy: every other galaxy moves away, with arrows longer for more distant galaxies'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 120, s = Math.min(W / 2 - 20, 300) / 2.2, h = G[home];
      for (var gx = -3; gx <= 3; gx++) { el('line', { x1: cx + (gx * 0.5 - h[0]) * a * s, y1: 0, x2: cx + (gx * 0.5 - h[0]) * a * s, y2: 240, stroke: c.faint, 'stroke-opacity': 0.5 }, svg); }
      for (var gy = -3; gy <= 3; gy++) { el('line', { x1: 0, y1: cy + (gy * 0.5 - h[1]) * a * s, x2: W, y2: cy + (gy * 0.5 - h[1]) * a * s, stroke: c.faint, 'stroke-opacity': 0.5 }, svg); }
      G.forEach(function (g, j) {
        var x0 = cx + (g[0] - h[0]) * s, y0 = cy + (g[1] - h[1]) * s, x1 = cx + (g[0] - h[0]) * a * s, y1 = cy + (g[1] - h[1]) * a * s;
        if (x1 < -10 || x1 > W + 10 || y1 < -10 || y1 > 250) return;
        if (j !== home) { el('circle', { cx: x0, cy: y0, r: 3, fill: c.faint }, svg); if (a > 1.02) arrow(svg, x0, y0, x1, y1, RED, 1.4, 6); }
        el('circle', { cx: x1, cy: y1, r: j === home ? 7 : j < 3 ? 6 : 4, fill: j === home ? AMBER : j < 3 ? PURPLE : BLUE }, svg);
        if (j < 3) txt(svg, x1 + 9, y1 - 8, 'ABC'[j], { size: fs(11), fill: c.ink, weight: 700, anchor: 'start' });
      });
      var dBA = Math.hypot(G[1][0] - G[0][0], G[1][1] - G[0][1]), dCA = Math.hypot(G[2][0] - G[0][0], G[2][1] - G[0][1]);
      out.innerHTML = 'Space between the galaxies stretches by the same factor everywhere: here <strong>× ' + a.toFixed(2) + '</strong>. From galaxy ' + 'ABC'[home] + ', every other galaxy moves away, and a galaxy twice as far moves twice as far in the same time: the speed is proportional to distance, which is exactly Hubble’s law. Switch to another galaxy and the picture is the same. <strong>There is no centre</strong>: every observer sees everything receding. Grey dots are the first snapshot; the arrows show how far each galaxy has moved. In this picture, the galaxies themselves do not grow, because gravity holds them together.' +
        NOTE + 'A two-dimensional slice of a uniformly expanding universe; galaxy positions synthetic.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: scale factor and the age of the universe
     ----------------------------------------------------------------------- */
  FIG['fig-eu5-age'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MOD = [['Empty universe', 0, 0, GREEN], ['Matter only', 1, 0, BLUE], ['Our universe', 0.31, 0.69, RED]];
    var H0 = 70;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu5-ag-h', label: 'Hubble constant H₀', min: 50, max: 90, step: 0.5, value: H0, unit: ' km/s/Mpc', onChange: function (x) { H0 = x; draw(); } });
    var out = readout(container);
    function curve(m, H) { var Om = m[1], OL = m[2], Ok = 1 - Om - OL, tH = 977.8 / H, pts = [], t = 0; var N = 2000, da = 3 / N; function E(a) { return Math.sqrt(Om / (a * a * a) + Ok / (a * a) + OL); } var t0 = 0, a; for (var i = 1; i <= N / 3; i++) { a = (i - 0.5) * da; t0 += da / (a * E(a)); } t0 *= tH; t = 0; pts.push([-t0, 0]); for (i = 1; i <= N; i++) { a = (i - 0.5) * da; t += da / (a * E(a)) * tH; pts.push([t - t0, i * da]); } return { t0: t0, pts: pts }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'The scale factor of the universe against time for an empty universe, a matter-only universe and our universe with dark energy; today is at time zero with scale factor one'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 16, T: 16, B: 205, x0: -20, x1: 15, y0: 0, y1: 2.2, xl: 'time from today (billion years)', yl: 'size of the universe (today = 1)', xt: [[-20, '−20'], [-10, '−10'], [0, 'now'], [10, '+10']], yt: [[1, '1'], [2, '2']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), res = [];
      el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      MOD.forEach(function (m) { var cu = curve(m, H0); res.push(cu.t0); var d = ''; cu.pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + ax.X(Math.max(-25, Math.min(20, p[0]))).toFixed(1) + ' ' + ax.Y(p[1]).toFixed(1); }); el('path', { d: d, fill: 'none', stroke: m[3], 'stroke-width': 2.2 }, g); el('circle', { cx: ax.X(-cu.t0), cy: ax.Y(0), r: 4, fill: m[3] }, g); });
      legend(svg, MOD.map(function (m, i) { return [m[3], m[0] + ': ' + p3(res[i], 3) + ' Gyr']; }), o.L + 12, o.T + 10, fs, c);
      out.innerHTML = 'Running the expansion backwards, the size of the universe shrinks to zero at the Big Bang. With H₀ = ' + H0 + ' km/s/Mpc, the Hubble time 1/H₀ is ' + p3(977.8 / H0) + ' billion years. An <strong>empty</strong> universe, coasting, would be exactly that old. Gravity of <strong>matter</strong> slows expansion, so the universe expanded faster in the past and is younger: 2/3 of the Hubble time, ' + p3(res[1]) + ' Gyr, younger than the oldest stars. With <strong>dark energy</strong> accelerating the expansion (Part 9), the age is <strong>' + p3(res[2]) + ' billion years</strong>: about 13.8 for H₀ ≈ 67.' +
        NOTE + 'Friedmann equation, flat matter plus cosmological constant (Ωm = 0.31, ΩΛ = 0.69), radiation ignored; dots mark the Big Bang for each model.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Who first measured that most spiral nebulae are receding?', options: ['Vesto Slipher', 'Edwin Hubble', 'Albert Einstein', 'Harlow Shapley'], answer: 0, explanation: 'By 1917.' },
      { question: 'Hubble’s law says recession speed is…', options: ['Proportional to distance', 'The same for all galaxies', 'Inversely proportional to distance', 'Random'], answer: 0, explanation: 'v = H₀ d.' },
      { question: 'Who first derived the expanding universe and v ∝ d from relativity?', options: ['Georges Lemaître', 'Isaac Newton', 'Hubble', 'Kepler'], answer: 0, explanation: '1927.' },
      { question: 'The modern value of H₀ is about…', options: ['70 km/s/Mpc', '500 km/s/Mpc', '7 km/s/Mpc', '7000 km/s/Mpc'], answer: 0, explanation: '67 to 73.' },
      { question: 'A redshift z = 1 means wavelengths have been stretched by a factor of…', options: ['2', '1', '10', '0.5'], answer: 0, explanation: '1 + z.' },
      { question: 'In an expanding universe, the centre of expansion is…', options: ['Nowhere: every observer sees the same', 'At the Milky Way', 'At Andromeda', 'At the Big Bang point in space'], answer: 0, explanation: 'No centre.' },
      { question: 'The Hubble time 1/H₀ for H₀ = 70 is about…', options: ['14 billion years', '1 billion years', '100 billion years', '4.5 billion years'], answer: 0, explanation: '977.8/70.' },
      { question: 'Einstein added the cosmological constant to make the universe…', options: ['Static', 'Expand', 'Rotate', 'Collapse'], answer: 0, explanation: '1917.' },
      { question: 'Hubble’s 1929 value of H₀ was too large because…', options: ['His distances were too small', 'His velocities were wrong', 'He used radar', 'He ignored redshift'], answer: 0, explanation: 'Calibration errors.' },
      { question: 'The Hubble tension is a disagreement about…', options: ['The expansion rate', 'The shape of galaxies', 'The age of the Sun', 'The speed of light'], answer: 0, explanation: 'About 67 vs 73.' }
    ]);
  };
})();
