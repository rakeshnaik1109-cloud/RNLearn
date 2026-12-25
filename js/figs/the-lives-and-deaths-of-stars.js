/* ==========================================================================
   RNLearn — The Expanding Universe | The Lives and Deaths of Stars, Part 3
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
  var SER_PART = 3;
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
    { name: 'What powers the stars', color: '#b45309' },
    { name: 'Stellar remnants', color: '#2563eb' },
    { name: 'Observing stellar deaths', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1920', icon: '☀️', era: 0, sec: 4, title: 'Eddington’s suggestion', text: 'Arthur Eddington proposes that the Sun shines by turning hydrogen into helium, releasing the mass difference as energy.' },
    { year: '1931', icon: '⚖️', era: 1, sec: 7, title: 'Chandrasekhar’s limit', text: 'Subrahmanyan Chandrasekhar shows that a white dwarf cannot be more massive than about 1.4 Suns.' },
    { year: '1934', icon: '💥', era: 1, sec: 7, title: 'Neutron stars proposed', text: 'Walter Baade and Fritz Zwicky propose that supernovae turn ordinary stars into neutron stars.' },
    { year: '1939', icon: '⚛️', era: 0, sec: 4, title: 'Bethe’s fusion cycles', text: 'Hans Bethe works out the nuclear reactions that power stars: the proton–proton chain and the CNO cycle.' },
    { year: '1957', icon: '🧪', era: 0, sec: 8, title: 'Elements made in stars', text: 'Burbidge, Burbidge, Fowler and Hoyle describe how stars and supernovae forge the elements heavier than helium.' },
    { year: '1967', icon: '📡', era: 2, sec: 7, title: 'Pulsars', text: 'Jocelyn Bell Burnell discovers regular radio pulses, soon identified as spinning neutron stars.' },
    { year: '1987', icon: '🌟', era: 2, sec: 8, title: 'Supernova 1987A', text: 'A star explodes in the Large Magellanic Cloud; detectors on Earth catch a burst of neutrinos from its collapsing core.' },
    { year: '2019', icon: '🕳️', era: 2, sec: 7, title: 'A black hole imaged', text: 'The Event Horizon Telescope publishes the first image of the shadow of a black hole, in the galaxy M87.' }
  ];
  FIG['fig-eu3-timeline'] = function (figEl) {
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
     Figure: fusion rate and temperature
     ----------------------------------------------------------------------- */
  FIG['fig-eu3-fus'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Tc = 15.7;
    function pp(t) { return Math.pow(t / 15.7, 4); }
    function cno(t) { return 0.016 * Math.pow(t / 15.7, 18); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu3-fu-t', label: 'Core temperature', min: 8, max: 35, step: 0.1, value: Tc, unit: ' million K', onChange: function (x) { Tc = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Energy generation rate against core temperature for the proton–proton chain and the CNO cycle on a logarithmic scale; the CNO cycle rises much more steeply and overtakes above about 17 million kelvin'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 16, T: 16, B: 200, x0: 8, x1: 35, y0: -3, y1: 4, xl: 'core temperature (million K)', yl: 'energy rate (Sun = 1)', xt: [[10, '10'], [15, '15'], [20, '20'], [25, '25'], [30, '30'], [35, '35']], yt: [[-2, '0.01'], [0, '1'], [2, '100'], [4, '10⁴']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (t) { return Math.log10(pp(t)); }, { stroke: AMBER, 'stroke-width': 2.2 }, 200);
      fplot(svg, ax, o, function (t) { return Math.log10(cno(t)); }, { stroke: BLUE, 'stroke-width': 2.2 }, 200);
      var tot = pp(Tc) + cno(Tc), y = Math.max(o.y0, Math.min(o.y1, Math.log10(tot)));
      el('line', { x1: ax.X(Tc), y1: o.T, x2: ax.X(Tc), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      el('circle', { cx: ax.X(Tc), cy: ax.Y(y), r: 6, fill: RED, stroke: c.surface, 'stroke-width': 2 }, svg);
      legend(svg, [[AMBER, 'proton–proton chain'], [BLUE, 'CNO cycle']], o.L + 14, o.T + 10, fs, c);
      var f = cno(Tc) / tot;
      out.innerHTML = 'At a core temperature of ' + Tc.toFixed(1) + ' million K, fusion releases about <strong>' + (tot < 100 ? p3(tot) : sci(tot, 2)) + ' times</strong> the Sun’s rate per kilogram, ' + Math.round(100 * f) + '% of it from the <strong>CNO cycle</strong>. In both processes four hydrogen nuclei become one helium nucleus, losing 0.7% of their mass as energy. The proton–proton chain, rising roughly as T⁴, powers the Sun; the CNO cycle, where carbon, nitrogen and oxygen act as catalysts, rises as about T¹⁸ and dominates in stars more massive than about 1.3 Suns. This steep dependence acts as a thermostat: if the core contracts and heats slightly, fusion surges, the core expands and cools again.' +
        NOTE + 'Power-law approximations near the solar core temperature (15.7 million K); the CNO share in the Sun is about 1%.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: mass and lifetime
     ----------------------------------------------------------------------- */
  FIG['fig-eu3-life'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = 1;
    function lum(m) { return m < 0.43 ? 0.23 * Math.pow(m, 2.3) : m < 2 ? Math.pow(m, 4) : m < 55 ? 1.4 * Math.pow(m, 3.5) : 32000 * m; }
    function life(m) { return 10 * m / lum(m); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu3-li-m', label: 'Mass of the star', min: -1, max: 1.7, step: 0.01, value: 0, unit: '', onChange: function (x) { M = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function fmtT(g) { return g >= 1 ? p3(g) + ' billion years' : g >= 1e-3 ? p3(g * 1000) + ' million years' : p3(g * 1e6) + ' thousand years'; }
    function draw() {
      setVal(container, 'eu3-li-m', p3(M) + ' M☉');
      var c = C(), A = newSVG(svgWrap, container, 240, 'Main-sequence lifetime against stellar mass on logarithmic scales: lifetimes fall steeply with mass, from trillions of years for red dwarfs to a few million years for the most massive stars'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 64, R: W - 16, T: 16, B: 200, x0: -1, x1: 1.7, y0: -3, y1: 4, xl: 'mass (Suns)', yl: 'lifetime', xt: [[-1, '0.1'], [0, '1'], [1, '10'], [Math.log10(50), '50']], yt: [[-2, '10 Myr'], [0, '1 Gyr'], [2, '100 Gyr'], [4, '10 Tyr']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(o.y1), width: o.R - o.L, height: ax.Y(Math.log10(13.8)) - ax.Y(o.y1), fill: GREEN, 'fill-opacity': 0.08 }, svg);
      el('line', { x1: o.L, y1: ax.Y(Math.log10(13.8)), x2: o.R, y2: ax.Y(Math.log10(13.8)), stroke: GREEN, 'stroke-dasharray': '4 4' }, svg); txt(svg, o.R - 4, ax.Y(Math.log10(13.8)) - 5, 'age of the universe', { size: fs(9), fill: GREEN, anchor: 'end' });
      [[0.08, 8, BLUE], [8, 25, AMBER], [25, 50, RED]].forEach(function (b) { el('rect', { x: ax.X(Math.log10(Math.max(0.1, b[0]))), y: o.B - 6, width: ax.X(Math.log10(b[1])) - ax.X(Math.log10(Math.max(0.1, b[0]))), height: 6, fill: b[2], 'fill-opacity': 0.6 }, svg); });
      fplot(svg, ax, o, function (x) { return Math.log10(life(Math.pow(10, x))); }, { stroke: PURPLE, 'stroke-width': 2.2 }, 200);
      el('circle', { cx: ax.X(Math.log10(M)), cy: ax.Y(Math.log10(life(M))), r: 6, fill: tempColor(5772 * Math.pow(M, 0.55)), stroke: c.ink, 'stroke-width': 1.2 }, svg);
      var t = life(M), fate = M < 0.5 ? 'a helium white dwarf, eventually; no star this small has yet finished its life' : M < 8 ? 'a red giant, then shed its outer layers as a planetary nebula, leaving a <strong>white dwarf</strong>' : M < 25 ? 'a red supergiant, then explode as a core-collapse <strong>supernova</strong>, leaving a <strong>neutron star</strong>' : 'a supergiant, then collapse, probably leaving a <strong>black hole</strong>';
      out.innerHTML = 'A star of ' + p3(M) + (p3(M) === '1' ? ' solar mass' : ' solar masses') + ' shines with about <strong>' + (lum(M) < 1e4 ? p3(lum(M)) : sci(lum(M), 2)) + '</strong> solar luminosities and burns hydrogen in its core for about <strong>' + fmtT(t) + '</strong>. More massive stars have more fuel, but burn it far faster: luminosity rises as roughly the 3.5th power of mass, so lifetime falls as about the 2.5th power. It will become ' + fate + '. The bar at the bottom shows the fates: blue, white dwarf; amber, neutron star; red, black hole.' +
        NOTE + 'Approximate mass–luminosity relation; lifetime ≈ 10 billion years × (M/L) in solar units; fate boundaries approximate and dependent on mass loss.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: evolutionary tracks
     ----------------------------------------------------------------------- */
  FIG['fig-eu3-track'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var TR = [
      { name: 'Sun-like star (1 M☉)', pts: [[3.761, 0, 'Main sequence: hydrogen burning in the core for about 10 billion years. The Sun is halfway through.'], [3.77, 0.35, 'End of the main sequence: the core runs out of hydrogen.'], [3.70, 0.5, 'Subgiant: hydrogen burns in a shell around the inert helium core; the star swells.'], [3.62, 1.5, 'Red giant branch: the envelope expands to tens of solar radii.'], [3.55, 3.3, 'Tip of the red giant branch: the core reaches 100 million K and helium ignites in a flash.'], [3.70, 1.7, 'Horizontal branch: steady helium burning in the core, making carbon and oxygen.'], [3.55, 3.6, 'Asymptotic giant branch: helium and hydrogen shells; strong winds strip the envelope.'], [4.7, 3.6, 'Planetary nebula: the exposed hot core lights up the ejected gas.'], [4.9, 2.0, 'The core cools and fades.'], [4.3, -1.5, 'White dwarf: an Earth-sized ember of carbon and oxygen, cooling for billions of years.']] },
      { name: 'Massive star (20 M☉)', pts: [[4.54, 4.6, 'Main sequence: a hot blue star burning hydrogen for about 8 million years.'], [4.48, 4.8, 'End of core hydrogen burning.'], [4.0, 4.95, 'The star crosses the diagram quickly as its envelope swells.'], [3.6, 5.05, 'Red supergiant: hundreds of solar radii; helium, then carbon, neon, oxygen and silicon burn in the core in ever shorter stages.'], [3.58, 5.1, 'Silicon burning makes an iron core in about a day. Iron cannot release energy by fusion.'], [3.58, 5.1, 'Core collapse: the iron core implodes in under a second; a supernova blasts away the envelope, leaving a neutron star or black hole.']] }
    ];
    var k = 0, s = 0;
    function msL(lt) { return lt < 4 ? 7 * (lt - 3.761) : 1.673 + 5.4 * (lt - 4); }
    var svgWrap = div('', container);
    var act = buttons(container, TR.map(function (q) { return q.name; }), function (i) { k = i; s = 0; act(i); var r = container.querySelector('input#eu3-tr-s'); r.max = TR[i].pts.length - 1; r.value = 0; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu3-tr-s', label: 'Stage of life', min: 0, max: TR[0].pts.length - 1, step: 1, value: 0, unit: '', onChange: function (x) { s = x; draw(); } });
    var out = readout(container);
    function draw() {
      var P = TR[k].pts; setVal(container, 'eu3-tr-s', (s + 1) + ' of ' + P.length);
      var c = C(), A = newSVG(svgWrap, container, 280, 'An evolutionary track on the Hertzsprung–Russell diagram showing how the chosen star moves from the main sequence through its giant phases to its end'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 16, T: 14, B: 240, x0: -5.0, x1: -3.45, y0: -2.5, y1: 6, xl: 'surface temperature (K), hotter to the left', yl: 'luminosity (Suns)', xt: [[-5, '100,000'], [-Math.log10(30000), '30,000'], [-4, '10,000'], [-Math.log10(5000), '5000']], yt: [[-2, '0.01'], [0, '1'], [2, '100'], [4, '10⁴'], [6, '10⁶']] };
      if (W > 760) { var pw = 680; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      var ms = ''; for (var lt = 3.5; lt <= 4.65; lt += 0.05) ms += (lt === 3.5 ? 'M' : ' L') + ax.X(-lt).toFixed(1) + ' ' + ax.Y(msL(lt)).toFixed(1);
      el('path', { d: ms, fill: 'none', stroke: c.faint, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-opacity': 0.6 }, svg); txt(svg, ax.X(-4.3), ax.Y(msL(4.3)) + 22, 'main sequence', { size: fs(9), fill: c.muted });
      var d = ''; P.forEach(function (p, i) { d += (i ? ' L' : 'M') + ax.X(-p[0]).toFixed(1) + ' ' + ax.Y(p[1]).toFixed(1); });
      el('path', { d: d, fill: 'none', stroke: c.ink2, 'stroke-width': 1.3, 'stroke-dasharray': '4 3' }, svg);
      var d2 = ''; for (var i = 0; i <= s; i++) d2 += (i ? ' L' : 'M') + ax.X(-P[i][0]).toFixed(1) + ' ' + ax.Y(P[i][1]).toFixed(1);
      el('path', { d: d2, fill: 'none', stroke: RED, 'stroke-width': 2.4 }, svg);
      var p = P[s], last = k === 1 && s === P.length - 1;
      el('circle', { cx: ax.X(-p[0]), cy: ax.Y(p[1]), r: last ? 12 : 7, fill: last ? AMBER : tempColor(Math.pow(10, p[0])), stroke: last ? RED : c.ink, 'stroke-width': last ? 3 : 1.2 }, svg);
      out.innerHTML = '<strong>Stage ' + (s + 1) + ':</strong> ' + p[2] + ' A star’s path across the HR diagram is called its <strong>evolutionary track</strong>. Clusters of stars born together let astronomers check these tracks: in older clusters, the main sequence is “peeled off” from the top as massive stars age first.' +
        NOTE + 'Schematic tracks based on stellar models; positions approximate.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: stellar remnants
     ----------------------------------------------------------------------- */
  FIG['fig-eu3-rem'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = 1.0, k = 0, G = 6.674e-11, MS = 1.989e30, C_ = 2.998e8;
    var K = [['White dwarf', 0.2, 1.43], ['Neutron star', 1.1, 2.3], ['Black hole', 2.5, 30]];
    var svgWrap = div('', container);
    var act = buttons(container, K.map(function (q) { return q[0]; }), function (i) { k = i; act(i); var r = container.querySelector('input#eu3-re-m'); r.min = K[i][1]; r.max = K[i][2]; M = Math.min(K[i][2], Math.max(K[i][1], i === 0 ? 0.6 : i === 1 ? 1.4 : 10)); r.value = M; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu3-re-m', label: 'Mass of the remnant', min: 0.2, max: 1.43, step: 0.01, value: 0.6, unit: '', onChange: function (x) { M = x; draw(); } });
    var out = readout(container);
    function draw() {
      if (k === 0 && M > 1.43) M = 1.43;
      setVal(container, 'eu3-re-m', p3(M) + ' M☉');
      var R = k === 0 ? 7.0e6 * Math.pow(M / 0.6, -1 / 3) * Math.sqrt(Math.max(0.02, 1 - Math.pow(M / 1.44, 4 / 3))) / Math.sqrt(1 - Math.pow(0.6 / 1.44, 4 / 3)) : k === 1 ? 12e3 : 2 * G * M * MS / (C_ * C_);
      var rho = M * MS / (4 / 3 * Math.PI * R * R * R), vesc = Math.sqrt(2 * G * M * MS / R);
      var c = C(), A = newSVG(svgWrap, container, 200, 'The remnant drawn to scale against a familiar object: the Earth for a white dwarf, a city for a neutron star or black hole'), svg = A.svg, fs = A.fs, W = A.W;
      var ref = k === 0 ? ['Earth', 6.371e6, BLUE] : ['a city 30 km across', 15e3, GREEN], sc = 70 / Math.max(R, ref[1]);
      var x1 = W * 0.33, x2 = W * 0.67;
      el('circle', { cx: x1, cy: 95, r: Math.max(1.5, ref[1] * sc), fill: ref[2], 'fill-opacity': k === 0 ? 0.6 : 0.2, stroke: ref[2] }, svg); txt(svg, x1, 186, ref[0], { size: fs(10), fill: c.ink2 });
      el('circle', { cx: x2, cy: 95, r: Math.max(1.5, R * sc), fill: k === 2 ? '#000' : k === 1 ? '#a5b4fc' : '#e0f2fe', stroke: k === 2 ? AMBER : c.ink2, 'stroke-width': k === 2 ? 2 : 1 }, svg); txt(svg, x2, 186, K[k][0].toLowerCase() + (k === 2 ? ' (event horizon)' : ''), { size: fs(10), fill: c.ink2 });
      var txts = [
        'A <strong>white dwarf</strong> is held up by <strong>electron degeneracy pressure</strong>: quantum mechanics forbids electrons from crowding into the same state. Strangely, heavier white dwarfs are smaller. Near Chandrasekhar’s limit of about 1.4 solar masses the electrons cannot resist gravity at all.',
        'A <strong>neutron star</strong> forms when a collapsing core crushes electrons into protons, making neutrons. Held up by neutron degeneracy and nuclear forces, it packs more than the Sun’s mass into a ball about 12 km in radius. Rapidly spinning, magnetised neutron stars are seen as <strong>pulsars</strong>. Above roughly 2 to 3 solar masses, nothing can stop the collapse.',
        'A <strong>black hole</strong> is a region from which not even light escapes. Its size is set by the Schwarzschild radius, 2GM/c², about 3 km per solar mass. Its average “density” inside that radius falls as its mass grows.'];
      out.innerHTML = txts[k] + ' This ' + K[k][0].toLowerCase() + ' of ' + p3(M) + ' M☉ has radius <strong>' + (R > 1e5 ? p3(R / 1000) + ' km' : p3(R / 1000) + ' km') + '</strong> and mean density <strong>' + sci(rho / 1000, 2) + ' g/cm³</strong> (water is 1). Escape speed from its surface: <strong>' + (vesc > 0.999 * C_ ? 'the speed of light' : p3(vesc / 1000) + ' km/s (' + p3(100 * vesc / C_, 2) + '% of the speed of light)') + '</strong>.' +
        NOTE + 'White dwarf radius from a simple fit to the mass–radius relation; neutron star radius taken as 12 km; non-rotating black hole.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Sun is powered by…', options: ['Fusing hydrogen into helium', 'Burning coal', 'Gravitational contraction', 'Radioactive decay'], answer: 0, explanation: 'Eddington and Bethe.' },
      { question: 'In fusing hydrogen to helium, about what fraction of mass becomes energy?', options: ['0.7%', '50%', '10%', '0.001%'], answer: 0, explanation: 'E = mc².' },
      { question: 'More massive stars live…', options: ['Shorter lives', 'Longer lives', 'Equally long', 'Forever'], answer: 0, explanation: 'They burn fuel much faster.' },
      { question: 'The Sun will end as…', options: ['A white dwarf', 'A black hole', 'A neutron star', 'A supernova'], answer: 0, explanation: 'Too light for a supernova.' },
      { question: 'The Chandrasekhar limit is about…', options: ['1.4 solar masses', '0.1 solar masses', '10 solar masses', '100 solar masses'], answer: 0, explanation: 'Maximum white dwarf mass.' },
      { question: 'A massive star’s core collapses when it is made of…', options: ['Iron', 'Hydrogen', 'Helium', 'Carbon'], answer: 0, explanation: 'Iron fusion releases no energy.' },
      { question: 'Pulsars are…', options: ['Spinning neutron stars', 'Pulsating giants', 'Alien beacons', 'Black holes'], answer: 0, explanation: 'Bell Burnell, 1967.' },
      { question: 'A neutron star is about the size of…', options: ['A city', 'The Earth', 'The Sun', 'A football'], answer: 0, explanation: 'About 12 km radius.' },
      { question: 'Gold and uranium are made mainly in…', options: ['Neutron-star mergers and supernovae', 'The Big Bang', 'The Sun’s core', 'The Earth’s mantle'], answer: 0, explanation: 'Rapid neutron capture.' },
      { question: 'The Schwarzschild radius of a 10 solar-mass black hole is about…', options: ['30 km', '3 km', '300 km', '3 m'], answer: 0, explanation: '3 km per solar mass.' }
    ]);
  };
})();
