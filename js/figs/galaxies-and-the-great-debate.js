/* ==========================================================================
   RNLearn — The Expanding Universe | Galaxies and the Great Debate, Part 4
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
  var SER_PART = 4;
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
    { name: 'The Milky Way', color: '#b45309' },
    { name: 'Island universes?', color: '#2563eb' },
    { name: 'A universe of galaxies', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1610', icon: '🔭', era: 0, sec: 3, title: 'Galileo’s telescope', text: 'Galileo finds that the Milky Way is made of countless faint stars.' },
    { year: '1750', icon: '💿', era: 0, sec: 3, title: 'A flattened system', text: 'Thomas Wright suggests the Milky Way is how a flattened layer of stars looks from inside.' },
    { year: '1755', icon: '🏝️', era: 1, sec: 4, title: 'Island universes', text: 'Immanuel Kant proposes that the faint elliptical nebulae are other Milky Ways, far away.' },
    { year: '1785', icon: '🗺️', era: 0, sec: 3, title: 'Herschel’s star counts', text: 'William Herschel counts stars in different directions and maps the Milky Way as a flattened system with the Sun near the centre.' },
    { year: '1845', icon: '🌀', era: 1, sec: 4, title: 'Spiral nebulae', text: 'With his giant telescope, Lord Rosse sees spiral structure in the nebula M51.' },
    { year: '1918', icon: '✨', era: 0, sec: 5, title: 'Shapley’s clusters', text: 'Harlow Shapley maps globular clusters and concludes that the Sun is far from the centre of a very large Milky Way.' },
    { year: '1920', icon: '🎤', era: 1, sec: 6, title: 'The Great Debate', text: 'Shapley and Heber Curtis debate the scale of the universe at the National Academy of Sciences in Washington.' },
    { year: '1923–1925', icon: '🌌', era: 2, sec: 7, title: 'Cepheids in Andromeda', text: 'Edwin Hubble finds Cepheid variables in the Andromeda nebula, showing that it lies far outside the Milky Way.' },
    { year: '1926', icon: '🍴', era: 2, sec: 8, title: 'Classifying galaxies', text: 'Hubble sorts galaxies into ellipticals, spirals and barred spirals, later drawn as his tuning fork.' }
  ];
  FIG['fig-eu4-timeline'] = function (figEl) {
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
     Figure: models of the Milky Way
     ----------------------------------------------------------------------- */
  FIG['fig-eu4-mw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MOD = [['Herschel, 1785', 'William Herschel counted stars in hundreds of directions and assumed he could see to the edge. He found a flattened, irregular system with the Sun near the centre. He could not know its size in light years, and dust hid most of it.', 0, 0, 0],
      ['Kapteyn, 1922', 'Jacobus Kapteyn used statistics of star counts and motions to model a flattened system some tens of thousands of light years across, still with the Sun near the centre. Because he took the dimming of distant starlight by dust to be negligible, he too was misled.', 0, 0, 1],
      ['Shapley, 1918', 'Harlow Shapley used variable stars in globular clusters to measure their distances, and found the clusters centred on a point far away in Sagittarius. His Milky Way was enormous, about 300,000 light years across, with the Sun far from the centre.', 1, 0, 2],
      ['Today', 'The Milky Way is a barred spiral galaxy: a disc about 100,000 light years across, with a central bar and spiral arms, a bulge, and a halo of old stars and globular clusters. The Sun lies about 26,000 light years from the centre. Shapley was right about the Sun’s position but overestimated the size, because he did not correct for dust.', 1, 1, 3]];
    var k = 3;
    var svgWrap = div('', container);
    var act = buttons(container, MOD.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'A model of the Milky Way seen edge-on, showing its shape and the position of the Sun'), svg = A.svg, fs = A.fs, W = A.W, r = rng(3 + k);
      var cx = W / 2, cy = 110, sc = Math.min(W - 40, 640) / 300;
      var size = [60, 70, 300, 100][k], half = size / 2 * sc;
      if (k === 0) { var pts = ''; for (var a = 0; a < 6.28; a += 0.3) { var rr = 1 + 0.25 * Math.sin(3 * a) + 0.15 * Math.cos(5 * a); pts += (a ? ' L' : 'M') + (cx + half * 2.2 * rr * Math.cos(a)).toFixed(1) + ' ' + (cy + half * 0.45 * rr * Math.sin(a)).toFixed(1); } el('path', { d: pts + 'Z', fill: AMBER, 'fill-opacity': 0.25, stroke: AMBER }, svg); }
      else if (k === 1) el('ellipse', { cx: cx, cy: cy, rx: half * 2, ry: half * 0.35, fill: AMBER, 'fill-opacity': 0.25, stroke: AMBER }, svg);
      else if (k === 2) { el('ellipse', { cx: cx, cy: cy, rx: half, ry: half * 0.12, fill: AMBER, 'fill-opacity': 0.25, stroke: AMBER }, svg); for (var i = 0; i < 60; i++) { var th = r() * 6.28, d = Math.pow(r(), 0.7) * half * 0.6; el('circle', { cx: cx + d * Math.cos(th), cy: cy + d * Math.sin(th) * 0.55, r: 2, fill: RED }, svg); } }
      else { el('ellipse', { cx: cx, cy: cy, rx: half, ry: half * 0.05, fill: AMBER, 'fill-opacity': 0.35, stroke: AMBER }, svg); el('ellipse', { cx: cx, cy: cy, rx: half * 0.16, ry: half * 0.1, fill: AMBER, 'fill-opacity': 0.55 }, svg); el('ellipse', { cx: cx, cy: cy, rx: half * 0.75, ry: half * 0.55, fill: 'none', stroke: c.faint, 'stroke-dasharray': '3 4' }, svg); for (i = 0; i < 50; i++) { th = r() * 6.28; d = (0.1 + Math.pow(r(), 0.8) * 0.6) * half; el('circle', { cx: cx + d * Math.cos(th), cy: cy + d * Math.sin(th) * 0.7, r: 2, fill: RED }, svg); } }
      var sunX = k < 2 ? cx + (k === 0 ? 0.05 : 0.02) * half : cx + (k === 2 ? 0.33 : 0.52) * half;
      el('circle', { cx: sunX, cy: cy, r: 5, fill: '#facc15', stroke: c.ink, 'stroke-width': 1.5 }, svg); txt(svg, sunX, cy - 12, 'Sun', { size: fs(10), fill: c.ink, weight: 700 });
      var bar = 100 * sc / 1; el('line', { x1: 20, y1: 210, x2: 20 + bar * 1, y2: 210, stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, 20 + bar / 2, 202, '100,000 light years', { size: fs(9), fill: c.ink2 });
      if (k >= 2) legend(svg, [[RED, 'globular clusters']], W - 150, 200, fs, c);
      out.innerHTML = '<strong>' + MOD[k][0] + ':</strong> ' + MOD[k][1] +
        NOTE + 'Schematic edge-on views; Herschel and Kapteyn sizes indicative only.</span>';
    }
    act(3); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Shapley's globular clusters
     ----------------------------------------------------------------------- */
  FIG['fig-eu4-gc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(11), GC = [];
    for (var i = 0; i < 120; i++) { var th = r() * 6.283, d = 1 + 9 * Math.pow(r(), 1.5); GC.push([d * Math.cos(th), d * Math.sin(th)]); }
    var Rs = 8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu4-gc-r', label: 'Sun’s distance from the centre', min: 0, max: 14, step: 0.5, value: Rs, unit: ' kpc', onChange: function (x) { Rs = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = nar ? 380 : 250, A = newSVG(svgWrap, container, H, 'Left: globular clusters seen from above, scattered around the galactic centre, with the Sun at the chosen distance. Right: how many clusters an observer at the Sun sees in each direction around the sky'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = nar ? W - 20 : Math.min(260, W * 0.4), cx = nar ? W / 2 : 20 + pw / 2, cy = nar ? 105 : 125, sc = (nar ? 95 : 110) / 16;
      el('rect', { x: cx - 16 * sc, y: cy - 16 * sc, width: 32 * sc, height: 32 * sc, fill: 'none', stroke: c.faint }, svg);
      GC.forEach(function (g) { el('circle', { cx: cx + g[0] * sc, cy: cy + g[1] * sc, r: 2.2, fill: RED, 'fill-opacity': 0.7 }, svg); });
      el('circle', { cx: cx, cy: cy, r: 5, fill: 'none', stroke: c.ink, 'stroke-width': 1.5 }, svg); txt(svg, cx, cy - 9, 'centre', { size: fs(9), fill: c.ink2 });
      var sx = cx + Rs * sc; el('circle', { cx: sx, cy: cy, r: 5, fill: '#facc15', stroke: c.ink, 'stroke-width': 1.5 }, svg); txt(svg, sx, cy + 18, 'Sun', { size: fs(10), fill: c.ink, weight: 700 });
      var bins = []; for (i = 0; i < 12; i++) bins.push(0); GC.forEach(function (g) { var a = Math.atan2(g[1], g[0] - Rs); a = (a + 2 * Math.PI) % (2 * Math.PI); bins[Math.floor(a / (Math.PI / 6)) % 12]++; });
      var o = nar ? { L: 50, R: W - 16, T: 225, B: H - 36 } : { L: pw + 80, R: W - 16, T: 20, B: 210 };
      o.x0 = -180; o.x1 = 180; o.y0 = 0; o.y1 = Math.max(40, Math.max.apply(null, bins) + 5); o.xl = 'direction seen from the Sun (degrees from the centre)'; o.yl = 'clusters'; o.xt = [[-180, '−180'], [-90, '−90'], [0, '0'], [90, '90'], [180, '180']]; o.yt = [[20, '20'], [40, '40']];
      var ax = plotAxes(svg, c, fs, o);
      bins.forEach(function (b, j) { var a0 = -180 + 30 * j; el('rect', { x: ax.X(a0) + 1, y: ax.Y(b), width: ax.X(a0 + 30) - ax.X(a0) - 2, height: ax.Y(0) - ax.Y(b), fill: RED, 'fill-opacity': 0.6 }, svg); });
      var half = bins[4] + bins[5] + bins[6] + bins[7];
      out.innerHTML = 'Globular clusters are ancient balls of hundreds of thousands of stars. Shapley found that they are not spread evenly around the sky: most lie towards Sagittarius. He reasoned that they swarm around the centre of the Milky Way, so the Sun must be far from it. With the Sun ' + Rs + ' kpc (' + p3(Rs * 3.26) + ' thousand light years) from the centre, <strong>' + Math.round(100 * half / GC.length) + '%</strong> of the clusters lie within 60° of the direction of the centre; with the Sun at the centre they would be spread evenly. The modern value is about 8 kpc.' +
        NOTE + 'Synthetic clusters in a round halo, seen from above; 1 kpc = 3260 light years.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: how far is Andromeda?
     ----------------------------------------------------------------------- */
  FIG['fig-eu4-andr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 2.5e6;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu4-an-d', label: 'Assumed distance to Andromeda', min: 3.5, max: 6.7, step: 0.01, value: Math.log10(d), unit: '', onChange: function (x) { d = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu4-an-d', fmtLy(d));
      var D = d * 3.0 * Math.PI / 180, c = C(), A = newSVG(svgWrap, container, 220, 'Andromeda drawn to scale beside the Milky Way for the chosen distance, with a logarithmic distance scale marking the Milky Way’s edge, Hubble’s 1925 estimate and the modern value'), svg = A.svg, fs = A.fs, W = A.W;
      var sc = Math.min(W * 0.4, 260) / 260000, y = 70, mwx = W * 0.28, ax2 = W * 0.7;
      el('ellipse', { cx: mwx, cy: y, rx: 50000 * sc, ry: 50000 * sc * 0.18, fill: AMBER, 'fill-opacity': 0.4, stroke: AMBER }, svg); txt(svg, mwx, y + 40, 'Milky Way', { size: fs(10), fill: c.ink2 });
      el('ellipse', { cx: ax2, cy: y, rx: Math.max(1.5, D / 2 * sc), ry: Math.max(1, D / 2 * sc * 0.32), fill: PURPLE, 'fill-opacity': 0.4, stroke: PURPLE, transform: 'rotate(-20 ' + ax2 + ' ' + y + ')' }, svg); txt(svg, ax2, y + 40, 'Andromeda', { size: fs(10), fill: c.ink2 });
      var L = 30, R = W - 30, X = function (l) { return L + (R - L) * (l - 3.5) / 3.2; }, yy = 170;
      el('line', { x1: L, y1: yy, x2: R, y2: yy, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      [[4, '10,000'], [5, '100,000'], [6, '1 million']].forEach(function (t) { el('line', { x1: X(t[0]), y1: yy - 4, x2: X(t[0]), y2: yy + 4, stroke: c.ink2 }, svg); txt(svg, X(t[0]), yy + 18, t[1] + ' ly', { size: fs(9), fill: c.muted }); });
      [[Math.log10(50000), 'edge of the Milky Way', AMBER, -12], [Math.log10(9e5), 'Hubble, 1925', BLUE, -26], [Math.log10(2.5e6), 'today', GREEN, -12]].forEach(function (m) { el('line', { x1: X(m[0]), y1: yy - 8, x2: X(m[0]), y2: yy + 8, stroke: m[2], 'stroke-width': 2.5 }, svg); txt(svg, X(m[0]), yy + m[3], m[1], { size: fs(9), fill: m[2], weight: 700 }); });
      el('circle', { cx: X(Math.log10(d)), cy: yy, r: 6, fill: PURPLE, stroke: c.surface, 'stroke-width': 2 }, svg);
      out.innerHTML = 'Andromeda spans about 3° of sky, six times the width of the full Moon, in long photographs. At ' + fmtLy(d) + ' that angle means it is <strong>' + fmtLy(D) + '</strong> across. ' + (d < 5e4 ? 'That would make it a small cloud inside our own Galaxy, as Shapley believed spiral nebulae were.' : d < 8e5 ? 'Outside the Milky Way, but then it would be a modest system smaller than ours.' : 'That makes it a giant spiral galaxy comparable to, or bigger than, the Milky Way: an “island universe”.') + ' Hubble’s Cepheids put it at about 900,000 light years; corrected Cepheid calibrations and dust give 2.5 million.' +
        NOTE + 'Angular extent taken as 3°; drawn to scale with the Milky Way at 100,000 light years across.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: kinds of galaxy
     ----------------------------------------------------------------------- */
  FIG['fig-eu4-tune'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = [['Elliptical', 'Ellipticals are smooth, round or oval swarms of old red stars with little gas or dust and little new star formation. They range from dwarfs to the giants at the centres of galaxy clusters, often built by mergers.'],
      ['Lenticular', 'Lenticulars (S0) have a disc and bulge like a spiral but no arms and little gas: perhaps spirals that have used up or lost their gas.'],
      ['Spiral', 'Spirals have a flat rotating disc with spiral arms of young blue stars, gas and dust, around a central bulge of older stars. The arms are density waves: patterns that stars and gas move through.'],
      ['Barred spiral', 'Barred spirals, like the Milky Way, have a straight bar of stars across the centre, from whose ends the arms emerge. About two thirds of disc galaxies have bars.'],
      ['Irregular', 'Irregulars have no regular shape, often because of collisions or tidal pulls; the Magellanic Clouds are examples. Many are rich in gas and forming stars.']];
    var k = 2, tilt = 0.6;
    var svgWrap = div('', container);
    var act = buttons(container, T.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu4-tu-t', label: 'Viewing angle', min: 0.1, max: 1, step: 0.01, value: tilt, unit: '', onChange: function (x) { tilt = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu4-tu-t', Math.round(Math.acos(tilt) * 180 / Math.PI) + '° from face-on');
      var c = C(), A = newSVG(svgWrap, container, 230, 'A drawing of a ' + T[k][0].toLowerCase() + ' galaxy made of thousands of dots'), svg = A.svg, fs = A.fs, W = A.W, r = rng(5 + k), cx = W / 2, cy = 115, R = 95;
      el('rect', { x: cx - 220, y: 5, width: 440, height: 220, rx: 8, fill: '#0b1020' }, svg);
      var g = el('g', {}, svg), pts = [];
      function add(x, y, col, rr, op) { pts.push([x, y, col, rr, op]); }
      var N = 1400, i, a, d;
      if (k === 0) { for (i = 0; i < N; i++) { d = R * 0.9 * Math.pow(r(), 1.8); a = r() * 6.283; add(d * Math.cos(a), d * Math.sin(a) * 0.7, '#fcd9a8', 1.1, 0.7); } }
      else if (k === 4) { var bl = [[-30, -10, 40], [25, 15, 35], [0, 30, 25], [40, -25, 20]]; for (i = 0; i < N; i++) { var b = bl[Math.floor(r() * bl.length)]; d = b[2] * Math.sqrt(r()); a = r() * 6.283; add(b[0] + d * Math.cos(a), b[1] + d * Math.sin(a), r() < 0.4 ? '#a5c8ff' : '#ffe9c4', 1.1, 0.75); } }
      else {
        for (i = 0; i < 500; i++) { d = R * 0.22 * Math.pow(r(), 1.5); a = r() * 6.283; add(d * Math.cos(a), d * Math.sin(a), '#ffe1a8', 1.1, 0.8); }
        if (k === 3) for (i = 0; i < 260; i++) { var t = (r() - 0.5) * 2; add(t * R * 0.42, (r() - 0.5) * 8, '#ffe1a8', 1, 0.8); }
        for (i = 0; i < N; i++) { var arm = r() < 0.5 ? 0 : Math.PI, rr = R * (0.25 + 0.75 * r()); var ang = arm + (k === 1 ? r() * 6.283 : 1.6 * Math.log(rr / (R * 0.2)) * 2.0) + (r() - 0.5) * (k === 1 ? 0 : 0.45); if (k === 3 && rr < R * 0.42) continue; add(rr * Math.cos(ang), rr * Math.sin(ang), k === 1 ? '#ffe9c4' : r() < 0.6 ? '#a5c8ff' : '#ffffff', 1.1, k === 1 ? 0.5 : 0.75); }
      }
      var flat = k === 0 ? 1 : tilt;
      pts.forEach(function (p) { el('circle', { cx: (cx + p[0]).toFixed(1), cy: (cy + p[1] * flat).toFixed(1), r: p[3], fill: p[2], 'fill-opacity': p[4] }, g); });
      out.innerHTML = '<strong>' + T[k][0] + ':</strong> ' + T[k][1] + ' Hubble arranged galaxies in a “tuning fork”, with ellipticals on the handle and normal and barred spirals on the two prongs. He thought it might be an evolutionary sequence; it is not, but the classes are still used.' +
        NOTE + 'Schematic dot drawings, not images of real galaxies.</span>';
    }
    act(2); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Galileo’s telescope showed that the Milky Way is…', options: ['Countless faint stars', 'A cloud of gas', 'A ring around the Earth', 'Reflected sunlight'], answer: 0, explanation: '1610.' },
      { question: 'Herschel placed the Sun…', options: ['Near the centre of the Milky Way', 'At its edge', 'Outside it', 'In Andromeda'], answer: 0, explanation: 'Dust misled him.' },
      { question: 'Shapley used globular clusters to show that…', options: ['The Sun is far from the Galaxy’s centre', 'Andromeda is a galaxy', 'The universe expands', 'Stars are hydrogen'], answer: 0, explanation: 'Clusters centre on Sagittarius.' },
      { question: 'The Great Debate of 1920 was between…', options: ['Shapley and Curtis', 'Hubble and Einstein', 'Herschel and Kant', 'Leavitt and Cannon'], answer: 0, explanation: 'At the National Academy of Sciences.' },
      { question: 'Hubble showed Andromeda is a separate galaxy using…', options: ['Cepheid variables', 'Radar', 'Parallax', 'Redshift'], answer: 0, explanation: 'Leavitt’s law.' },
      { question: 'The Milky Way is about…', options: ['100,000 light years across', '1000 light years across', '10 million light years across', '1 light year across'], answer: 0, explanation: 'Disc diameter.' },
      { question: 'The Sun is about how far from the Galactic centre?', options: ['26,000 light years', '100 light years', '1 million light years', '4 light years'], answer: 0, explanation: 'About 8 kpc.' },
      { question: 'The Milky Way is a…', options: ['Barred spiral', 'Elliptical', 'Irregular', 'Lenticular'], answer: 0, explanation: 'It has a central bar.' },
      { question: 'Elliptical galaxies are mostly…', options: ['Old red stars with little gas', 'Young blue stars', 'Gas clouds', 'Black holes'], answer: 0, explanation: 'Little star formation.' },
      { question: 'Interstellar dust caused early astronomers to…', options: ['Underestimate the Milky Way’s extent', 'Overestimate star temperatures only', 'See more stars', 'Find more galaxies'], answer: 0, explanation: 'It hides distant stars.' }
    ]);
  };
})();
