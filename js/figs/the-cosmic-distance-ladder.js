/* ==========================================================================
   RNLearn — The Expanding Universe | The Cosmic Distance Ladder, Part 1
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
  var SER_PART = 1;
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
    { name: 'The Solar System', color: '#b45309' },
    { name: 'The stars', color: '#2563eb' },
    { name: 'Beyond the Galaxy', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: 'c. 240 BCE', icon: '🌍', era: 0, sec: 3, title: 'The size of the Earth', text: 'Eratosthenes estimates the Earth’s circumference from the angle of the Sun’s rays at two Egyptian cities.' },
    { year: '1672', icon: '🔴', era: 0, sec: 3, title: 'Parallax of Mars', text: 'Giovanni Cassini in Paris and Jean Richer in Cayenne observe Mars at the same time and estimate its distance, and so the scale of the Solar System.' },
    { year: '1761, 1769', icon: '⚫', era: 0, sec: 3, title: 'Transits of Venus', text: 'Expeditions around the world time Venus crossing the Sun to pin down the Earth–Sun distance.' },
    { year: '1838', icon: '⭐', era: 1, sec: 4, title: 'First stellar parallax', text: 'Friedrich Bessel measures the parallax of the star 61 Cygni: about a third of an arcsecond.' },
    { year: '1912', icon: '📈', era: 2, sec: 6, title: 'Leavitt’s law', text: 'Henrietta Swan Leavitt finds that brighter Cepheid variables in the Small Magellanic Cloud have longer periods.' },
    { year: '1913', icon: '📏', era: 2, sec: 6, title: 'Calibrating Cepheids', text: 'Ejnar Hertzsprung uses nearby Cepheids to turn Leavitt’s relation into a distance scale.' },
    { year: '1961', icon: '📡', era: 0, sec: 3, title: 'Radar to Venus', text: 'Radar echoes from Venus fix the astronomical unit far more precisely than any optical method.' },
    { year: '1989–2013', icon: '🛰️', era: 1, sec: 4, title: 'Hipparcos and Gaia', text: 'Satellites measure parallaxes above the blurring atmosphere: Hipparcos for about 100,000 stars, then Gaia for over a billion.' }
  ];
  FIG['fig-eu1-timeline'] = function (figEl) {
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
     Figure: stellar parallax
     ----------------------------------------------------------------------- */
  FIG['fig-eu1-par'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dpc = 10, ld = Math.log10(0.001), k = 0;
    var INS = [['Naked eye (Tycho)', 60], ['Bessel, 1838', 0.1], ['Hipparcos, 1989', 0.001], ['Gaia, 2013', 0.00002]];
    var svgWrap = div('', container);
    var act = buttons(container, INS.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu1-pa-d', label: 'Distance to the star', min: 0, max: 4, step: 0.02, value: 1, unit: '', onChange: function (x) { dpc = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function draw() {
      var p = 1 / dpc, prec = INS[k][1], ly = dpc * LY_PC;
      setVal(container, 'eu1-pa-d', p3(dpc) + ' pc');
      var c = C(), A = newSVG(svgWrap, container, 250, 'The Earth at opposite sides of its orbit around the Sun, with lines of sight to a nearby star making a small angle, the parallax'), svg = A.svg, fs = A.fs, W = A.W;
      var sx = W / 2, sy = 210, R = Math.min(W * 0.2, 110), starY = 20 + Math.max(0, 140 - 140 * Math.log10(dpc) / 4);
      el('ellipse', { cx: sx, cy: sy, rx: R, ry: 18, fill: 'none', stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      el('circle', { cx: sx, cy: sy, r: 9, fill: AMBER }, svg);
      [[-1, 'January'], [1, 'July']].forEach(function (e) { var x = sx + e[0] * R; el('circle', { cx: x, cy: sy, r: 6, fill: BLUE }, svg); txt(svg, x, sy + 26, e[1], { size: fs(10), fill: BLUE }); el('line', { x1: x, y1: sy, x2: sx, y2: starY, stroke: e[0] < 0 ? TEAL : PURPLE, 'stroke-width': 1.6 }, svg); });
      el('circle', { cx: sx, cy: starY, r: 5, fill: c.ink }, svg);
      for (var i = 0; i < 25; i++) { var rr = rng(i + 3); el('circle', { cx: 20 + rr() * (W - 40), cy: 8 + rr() * 6, r: 1.2, fill: c.faint }, svg); }
      txt(svg, sx + 12, starY + 4, 'star', { size: fs(10), fill: c.ink, anchor: 'start' }); txt(svg, 20, 24, 'distant background stars', { size: fs(9), fill: c.muted, anchor: 'start' });
      var meas = p > 3 * prec;
      out.innerHTML = 'As the Earth goes round the Sun, a nearby star seems to shift against much more distant stars. The <strong>parallax</strong> p is half the total shift; a star at 1 parsec has p = 1 arcsecond, and in general distance (pc) = 1/p (arcsec). This star, ' + p3(dpc) + ' pc (' + fmtLy(ly) + ') away, has p = <strong>' + (p >= 0.01 ? p3(p) + '″' : p3(p * 1000) + ' milliarcseconds') + '</strong>, the width of a coin seen from ' + p3(0.024 / (p * 4.848e-6) / 1000) + ' km. ' + (meas ? 'With a precision of ' + (prec >= 1 ? prec + '″' : prec >= 0.001 ? (prec * 1000) + ' mas' : (prec * 1e6) + ' µas') + ' (' + INS[k][0] + '), it can be measured to about ' + p3(100 * prec / p, 2) + '%.' : '<strong>Too small to measure</strong> at the precision of ' + INS[k][0] + ' (' + (prec >= 1 ? prec + '″' : prec >= 0.001 ? (prec * 1000) + ' mas' : (prec * 1e6) + ' µas') + '): reliable parallaxes reach only about ' + p3(1 / (3 * prec)) + ' pc.') + ' The drawing exaggerates the angle enormously.' +
        NOTE + '1 parsec = 3.26 light years = 206,265 astronomical units. Precisions are rough typical values.</span>';
    }
    act(2); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: brightness and the inverse-square law
     ----------------------------------------------------------------------- */
  FIG['fig-eu1-inv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lsun = 1, dpc = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu1-in-l', label: 'Luminosity (Suns)', min: -2, max: 5, step: 0.05, value: 0, unit: '', onChange: function (x) { Lsun = Math.pow(10, x); draw(); } });
    FIG.slider(ctr, { id: 'eu1-in-d', label: 'Distance', min: 0, max: 4, step: 0.02, value: 1, unit: '', onChange: function (x) { dpc = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu1-in-l', p3(Lsun) + ' L☉'); setVal(container, 'eu1-in-d', p3(dpc) + ' pc');
      var M = 4.83 - 2.5 * Math.log10(Lsun), m = M + 5 * Math.log10(dpc / 10), F = 3.828e26 * Lsun / (4 * Math.PI * Math.pow(dpc * 3.086e16, 2));
      var c = C(), A = newSVG(svgWrap, container, 200, 'Light from a star spreading over larger and larger spheres, and a magnitude scale with the star placed on it'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 40, y0 = 70; el('circle', { cx: x0, cy: y0, r: 6 + 2 * Math.log10(Lsun + 1), fill: AMBER }, svg);
      [1, 2, 3].forEach(function (r) { var rr = 50 * r; el('path', { d: 'M' + (x0 + rr * Math.cos(-0.35)) + ' ' + (y0 + rr * Math.sin(-0.35)) + ' A' + rr + ' ' + rr + ' 0 0 1 ' + (x0 + rr * Math.cos(0.35)) + ' ' + (y0 + rr * Math.sin(0.35)), fill: 'none', stroke: AMBER, 'stroke-width': 2, 'stroke-opacity': 0.8 / r }, svg); txt(svg, x0 + rr + 6, y0 + 4, r === 1 ? '1' : r === 2 ? '¼' : '⅑', { size: fs(10), fill: c.ink2, anchor: 'start' }); });
      var L = Math.min(W * 0.55, 230), R = W - 20; if (W < 560) { L = 20; }
      var yS = W < 560 ? 160 : 70, X = function (mag) { return L + (R - L) * (mag + 2) / 32; };
      el('line', { x1: L, y1: yS, x2: R, y2: yS, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      [[-1.46, 'Sirius'], [6, 'naked-eye limit'], [21, 'large telescopes'], [29, 'JWST deep fields']].forEach(function (q, i) { el('line', { x1: X(q[0]), y1: yS - 5, x2: X(q[0]), y2: yS + 5, stroke: c.ink2 }, svg); txt(svg, X(q[0]), yS + (i % 2 ? 30 : 18), q[1], { size: fs(9), fill: c.muted }); });
      el('circle', { cx: X(Math.max(-2, Math.min(30, m))), cy: yS, r: 7, fill: PURPLE }, svg); txt(svg, X(Math.max(-2, Math.min(30, m))), yS - 12, 'm = ' + m.toFixed(1), { size: fs(10), fill: PURPLE, weight: 700 });
      txt(svg, L, yS - 30, 'apparent magnitude (brighter ←   → fainter)', { size: fs(9), fill: c.muted, anchor: 'start' });
      out.innerHTML = 'A star’s light spreads over a sphere, so the brightness we receive falls as the inverse square of distance: twice as far, a quarter as bright. A star of ' + p3(Lsun) + ' solar luminosities at ' + p3(dpc) + ' pc delivers ' + sci(F, 2) + ' W/m². Astronomers use <strong>magnitudes</strong>, a logarithmic scale on which 5 magnitudes is a factor of 100 and bigger numbers are fainter. This star has absolute magnitude M = ' + M.toFixed(2) + ' (its magnitude seen from 10 pc) and apparent magnitude <strong>m = ' + m.toFixed(2) + '</strong>. If you know a star’s luminosity, measuring m gives its distance from m − M = 5 log₁₀(d/10 pc): this is the principle of every <strong>standard candle</strong>.' +
        NOTE + 'Ignores dust, which dims and reddens starlight; visual magnitudes with the Sun at M = 4.83.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Cepheids and Leavitt's law
     ----------------------------------------------------------------------- */
  function invPlot(svg, ax, o, f, attrs, n) { var d = ''; for (var k = 0; k <= n; k++) { var x = o.x0 + (o.x1 - o.x0) * k / n; d += (k ? ' L' : 'M') + ax.X(x).toFixed(1) + ' ' + ax.Y(f(x)).toFixed(1); } var at = { d: d, fill: 'none' }; for (var q in attrs) at[q] = attrs[q]; el('path', at, svg); }
  FIG['fig-eu1-ceph'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 10, dist = 0.77e6, r0 = rng(21), stars = [];
    for (var i = 0; i < 24; i++) { var lp = 0.3 + r0() * 1.5; stars.push([lp, -2.43 * (lp - 1) - 4.05 + (r0() - 0.5) * 0.4]); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'eu1-ce-p', label: 'Period of your Cepheid', min: 2, max: 60, step: 0.5, value: P, unit: ' days', onChange: function (x) { P = x; draw(); } });
    FIG.slider(ctr, { id: 'eu1-ce-d', label: 'Its true distance', min: 4, max: 7.5, step: 0.02, value: Math.log10(dist), unit: '', onChange: function (x) { dist = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'eu1-ce-p', P + ' days'); setVal(container, 'eu1-ce-d', p3(dist / 1e6 >= 1 ? dist / 1e6 : dist / 1e3) + (dist >= 1e6 ? ' Mpc' : ' kpc'));
      var M = -2.43 * (Math.log10(P) - 1) - 4.05, m = M + 5 * Math.log10(dist / 10);
      var c = C(), A = newSVG(svgWrap, container, 250, 'A Cepheid light curve, and a graph of absolute magnitude against period on which nearby calibrating Cepheids lie on a line'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var o1 = nar ? { L: 46, R: W - 14, T: 14, B: 90 } : { L: 50, R: W * 0.45, T: 20, B: 210 };
      o1.x0 = 0; o1.x1 = 60; o1.y0 = m + 0.7; o1.y1 = m - 0.7; o1.xl = 'time (days)'; o1.yl = 'magnitude'; o1.xt = [[0, '0'], [20, '20'], [40, '40'], [60, '60']]; o1.yt = [[m - 0.5, (m - 0.5).toFixed(1)], [m + 0.5, (m + 0.5).toFixed(1)]];
      var ax1 = plotAxes(svg, c, fs, o1);
      invPlot(svg, ax1, o1, function (t) { var ph = (t / P) % 1; return m + 0.45 * (ph < 0.25 ? 1 - 2 * ph / 0.25 : -1 + 2 * (ph - 0.25) / 0.75); }, { stroke: AMBER, 'stroke-width': 2 }, 600);
      var o2 = nar ? { L: 46, R: W - 14, T: 120, B: 222 } : { L: W * 0.55 + 20, R: W - 14, T: 20, B: 210 };
      o2.x0 = 0.2; o2.x1 = 1.9; o2.y0 = -1; o2.y1 = -7.5; o2.xl = 'period (days, log scale)'; o2.yl = 'absolute magnitude'; o2.xt = [[Math.log10(2), '2'], [1, '10'], [Math.log10(50), '50']]; o2.yt = [[-2, '−2'], [-4, '−4'], [-6, '−6']];
      var ax2 = plotAxes(svg, c, fs, o2);
      stars.forEach(function (s) { el('circle', { cx: ax2.X(s[0]), cy: ax2.Y(s[1]), r: 3, fill: BLUE, 'fill-opacity': 0.6 }, svg); });
      invPlot(svg, ax2, o2, function (x) { return -2.43 * (x - 1) - 4.05; }, { stroke: BLUE, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, 50);
      el('circle', { cx: ax2.X(Math.log10(P)), cy: ax2.Y(M), r: 7, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, svg);
      out.innerHTML = 'Your Cepheid pulsates with a period of ' + P + ' days and an average apparent magnitude of <strong>m = ' + m.toFixed(2) + '</strong>. Calibrating Cepheids of known distance (blue) show that a ' + P + '-day Cepheid has absolute magnitude <strong>M = ' + M.toFixed(2) + '</strong>: about ' + p3(Math.pow(10, (4.83 - M) / 2.5), 2) + ' times as luminous as the Sun. So m − M = ' + (m - M).toFixed(2) + ' and the distance is 10<sup>(m−M+5)/5</sup> pc = <strong>' + (dist >= 1e6 ? p3(dist / 1e6) + ' Mpc' : p3(dist / 1e3) + ' kpc') + '</strong> (' + fmtLy(dist * LY_PC) + '). This is how Hubble measured the distance to the Andromeda galaxy (Part 4). Cepheids are bright enough to be seen in galaxies up to about 40 Mpc away.' +
        NOTE + 'Period–luminosity relation M = −2.43 (log P − 1) − 4.05 in the V band; calibrators are synthetic points with scatter; light curve schematic; dust ignored.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the distance ladder
     ----------------------------------------------------------------------- */
  FIG['fig-eu1-ladder'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R = [['Radar', -5.5, -3.5, BLUE, 'Timing radio echoes from planets and asteroids fixes distances in the Solar System, and the astronomical unit, to within metres.'],
      ['Parallax', -4.7, 4.3, TEAL, 'Geometry against the Earth’s orbit: Gaia reaches stars thousands of light years away, across much of the Milky Way.'],
      ['Cepheids', 3, 7.7, AMBER, 'Pulsating stars calibrated by parallax; visible in galaxies out to about 130 million light years.'],
      ['Tip of the red giant branch', 4, 7.5, RED, 'The brightest red giants all reach nearly the same luminosity: an independent standard candle used to check Cepheids.'],
      ['Type Ia supernovae', 6.5, 10, PURPLE, 'Exploding white dwarfs, calibrated in galaxies with Cepheids; seen across billions of light years (Part 9).'],
      ['Redshift and Hubble’s law', 7.5, 10.5, GREEN, 'For the most distant objects, distance follows from redshift and a model of the expansion (Part 5).']];
    var k = 2;
    var svgWrap = div('', container);
    var act = buttons(container, R.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Overlapping horizontal bars showing the distance range of each method, from radar in the Solar System to redshift across the observable universe, on a logarithmic scale of light years'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var L = nar ? 16 : 180, Rr = W - 16, X = function (l) { return L + (Rr - L) * (l + 6) / 17; };
      [[-5, 'light-minute'], [0, '1 ly'], [3, '1000'], [6, 'million'], [9, 'billion']].forEach(function (t) { el('line', { x1: X(t[0]), y1: 12, x2: X(t[0]), y2: 232, stroke: c.faint, 'stroke-dasharray': '2 3' }, svg); txt(svg, X(t[0]), 250, t[1], { size: fs(9), fill: c.muted }); });
      R.forEach(function (q, i) { var y = 20 + i * 36; el('rect', { x: X(q[1]), y: y, width: X(q[2]) - X(q[1]), height: 22, rx: 4, fill: q[3], 'fill-opacity': i === k ? 0.85 : 0.3, stroke: q[3] }, svg); txt(svg, nar ? X(q[1]) + 4 : L - 8, y + 15, q[0], { size: fs(nar ? 9 : 10), fill: nar ? c.ink : c.ink2, anchor: nar ? 'start' : 'end', weight: i === k ? 700 : 400 }); if (i > 0 && R[i - 1][2] > q[1]) el('rect', { x: X(q[1]), y: y - 14, width: X(Math.min(q[2], R[i - 1][2])) - X(q[1]), height: 50, fill: 'none', stroke: c.ink2, 'stroke-dasharray': '2 2', 'stroke-opacity': 0.4 }, svg); });
      out.innerHTML = '<strong>' + R[k][0] + ':</strong> ' + R[k][4] + ' No single method works at every distance. Each rung is calibrated where it overlaps the one below, so errors carry upward: a 1% error in nearby Cepheid distances becomes a 1% error in the expansion rate of the universe. Today’s small disagreement over that rate, the Hubble tension, turns on exactly these calibrations.' +
        NOTE + 'Approximate ranges in light years, logarithmic scale.</span>';
    }
    act(2); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-eu1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A star with a parallax of 0.1 arcseconds is…', options: ['10 parsecs away', '0.1 parsecs away', '1 parsec away', '100 parsecs away'], answer: 0, explanation: 'd = 1/p.' },
      { question: 'The first stellar parallax was measured by…', options: ['Bessel, 1838', 'Galileo, 1610', 'Hubble, 1924', 'Newton, 1687'], answer: 0, explanation: '61 Cygni.' },
      { question: 'One parsec is about…', options: ['3.26 light years', '1 light year', '1 AU', '1000 light years'], answer: 0, explanation: '206,265 AU.' },
      { question: 'Twice as far away, a star appears…', options: ['A quarter as bright', 'Half as bright', 'Equally bright', 'Twice as bright'], answer: 0, explanation: 'Inverse square.' },
      { question: 'A difference of 5 magnitudes is a brightness ratio of…', options: ['100', '5', '10', '2.5'], answer: 0, explanation: 'Logarithmic scale.' },
      { question: 'Leavitt found that Cepheids with longer periods are…', options: ['More luminous', 'Fainter', 'Closer', 'Cooler only'], answer: 0, explanation: 'Period–luminosity relation.' },
      { question: 'A standard candle is an object of…', options: ['Known luminosity', 'Known size', 'Known mass', 'Known age'], answer: 0, explanation: 'Gives distance from brightness.' },
      { question: 'Gaia measures distances by…', options: ['Parallax', 'Radar', 'Redshift', 'Supernovae'], answer: 0, explanation: 'Over a billion stars.' },
      { question: 'The distance ladder is so called because…', options: ['Each method is calibrated by the one below', 'It uses ladders', 'It measures heights', 'It is vertical'], answer: 0, explanation: 'Rungs overlap.' },
      { question: 'The astronomical unit is best measured by…', options: ['Radar', 'Cepheids', 'Supernovae', 'Redshift'], answer: 0, explanation: 'Echo timing.' }
    ]);
  };
})();
