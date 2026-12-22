/* ==========================================================================
   RNLearn — Life’s Machinery | Nerves and Signals, Part 11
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

  /* Life's Machinery shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  var GCODE = (function () { var B = 'UCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', m = {}, i = 0; for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) for (var c = 0; c < 4; c++) m[B[a] + B[b] + B[c]] = AA[i++]; return m; })();
  var AA3 = { A: ['Ala', 'alanine'], R: ['Arg', 'arginine'], N: ['Asn', 'asparagine'], D: ['Asp', 'aspartic acid'], C: ['Cys', 'cysteine'], Q: ['Gln', 'glutamine'], E: ['Glu', 'glutamic acid'], G: ['Gly', 'glycine'], H: ['His', 'histidine'], I: ['Ile', 'isoleucine'], L: ['Leu', 'leucine'], K: ['Lys', 'lysine'], M: ['Met', 'methionine'], F: ['Phe', 'phenylalanine'], P: ['Pro', 'proline'], S: ['Ser', 'serine'], T: ['Thr', 'threonine'], W: ['Trp', 'tryptophan'], Y: ['Tyr', 'tyrosine'], V: ['Val', 'valine'], '*': ['Stop', 'stop signal'] };
  function aaClass(a) { return a === '*' ? 'stop' : 'AVLIMFWPG'.indexOf(a) >= 0 ? 'hydrophobic' : 'DE'.indexOf(a) >= 0 ? 'negative' : 'KRH'.indexOf(a) >= 0 ? 'positive' : 'polar'; }

  /* Series map */
  var SER_PART = 11;
  var SER_SLUGS = ['cells-the-units-of-life', 'membranes-and-transport', 'proteins-and-enzymes', 'energy-for-life', 'dna-the-molecule-of-heredity', 'from-gene-to-protein', 'switching-genes-on-and-off', 'cell-division-and-the-cell-cycle', 'mendel-and-inheritance', 'evolution-by-natural-selection', 'nerves-and-signals', 'reading-and-writing-genomes'];
  var SER_PARTS = [
    ['Cells: The Units of Life', 'Cell theory, microscopes, why cells are small, and the parts of prokaryotic and eukaryotic cells.'],
    ['Membranes and Transport', 'The lipid bilayer, diffusion and osmosis, channels and pumps, and how cells keep their insides different.'],
    ['Proteins and Enzymes', 'Amino acids and folding, shape as function, enzyme speed and saturation, and inhibitors.'],
    ['Energy for Life', 'ATP, respiration and photosynthesis, the proton gradient and the rotary ATP synthase.'],
    ['DNA: The Molecule of Heredity', 'How DNA was shown to carry genes, the double helix, base pairing and copying.'],
    ['From Gene to Protein', 'Transcription, the genetic code, translation by ribosomes, and mutations.'],
    ['Switching Genes On and Off', 'Operons, transcription factors, feedback, switches and clocks built from genes.'],
    ['Cell Division and the Cell Cycle', 'Mitosis, meiosis, checkpoints, exponential growth and what goes wrong in cancer.'],
    ['Mendel and Inheritance', 'Peas and probability, dominant and recessive alleles, linkage and the Hardy–Weinberg rule.'],
    ['Evolution by Natural Selection', 'Variation, selection and drift, how fast allele frequencies change, and the tree of life.'],
    ['Nerves and Signals', 'Resting potentials, the action potential, synapses and hormones.'],
    ['Reading and Writing Genomes', 'PCR, sequencing from Sanger to today, the human genome, and editing with CRISPR.']
  ];
  var SER_SHORT = ['Cells', 'Membranes', 'Proteins', 'Energy', 'DNA', 'Expression', 'Control', 'Division', 'Mendel', 'Evolution', 'Nerves', 'Genomes'];
  var SER_GROUPS = [[0, '#16a34a', 'Green: cells and their molecules (Parts 1–4).'], [4, '#0e7490', 'Teal: genes at work (5–8).'], [8, '#d97706', 'Amber: inheritance and evolution (9–10).'], [10, '#7c3aed', 'Purple: signals and genome tools (11–12).']];
  FIG['fig-lm-map'] = function (figEl) {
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
    { name: 'Animal electricity', color: '#16a34a' },
    { name: 'Ions and impulses', color: '#d97706' },
    { name: 'Channels and synapses', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1791', icon: '🐸', era: 0, sec: 3, title: 'Frogs’ legs twitch', text: 'Luigi Galvani reports that frog legs contract when touched by metals or electrical sparks: nerves and muscles are electrical.' },
    { year: '1850', icon: '⏱️', era: 0, sec: 6, title: 'Nerves have a speed', text: 'Hermann von Helmholtz times nerve signals in a frog at about 27 metres per second, far slower than electricity in a wire.' },
    { year: '1902', icon: '🔋', era: 1, sec: 3, title: 'The membrane theory', text: 'Julius Bernstein proposes that the resting voltage comes from potassium ions leaking out through a selective membrane.' },
    { year: '1921', icon: '💧', era: 2, sec: 7, title: 'Chemical transmission', text: 'Otto Loewi shows that a stimulated frog heart releases a substance that slows a second heart: nerves talk with chemicals.' },
    { year: '1939', icon: '🦑', era: 1, sec: 4, title: 'Inside the squid axon', text: 'Alan Hodgkin and Andrew Huxley put a wire inside a squid giant axon and find the voltage overshoots zero during an impulse.' },
    { year: '1952', icon: '📈', era: 1, sec: 5, title: 'The Hodgkin–Huxley model', text: 'Four equations for sodium and potassium currents reproduce the shape and speed of the nerve impulse.' },
    { year: '1954', icon: '📦', era: 2, sec: 7, title: 'Quanta of transmitter', text: 'José del Castillo and Bernard Katz show that transmitter is released in fixed packets.' },
    { year: '1976', icon: '🔬', era: 2, sec: 8, title: 'One channel at a time', text: 'Erwin Neher and Bert Sakmann record the current through a single ion channel with the patch clamp.' }
  ];
  FIG['fig-lm11-timeline'] = function (figEl) {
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
     Figure: the resting potential (GHK)
     ----------------------------------------------------------------------- */
  FIG['fig-lm11-rest'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ko = 5, lr = Math.log10(0.05);
    var Ki = 140, Nai = 15, Nao = 145, Cli = 10, Clo = 110, PCl = 0.45;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm11-rs-k', label: 'Potassium outside the cell', min: 1, max: 140, step: 1, value: Ko, unit: ' mM', onChange: function (v) { Ko = v; draw(); } });
    FIG.slider(ctr, { id: 'lm11-rs-p', label: 'Sodium : potassium permeability', min: -2, max: 1.3, step: 0.02, value: lr, unit: '', onChange: function (v) { lr = v; draw(); } });
    var out = readout(container);
    function E(o, i, z) { return 61.5 / z * Math.log10(o / i); }
    function draw() {
      var r = Math.pow(10, lr); setVal(container, 'lm11-rs-k', Ko + ' mM'); setVal(container, 'lm11-rs-p', sg(r, 2));
      var V = 61.5 * Math.log10((Ko + r * Nao + PCl * Cli) / (Ki + r * Nai + PCl * Clo)), EK = E(Ko, Ki, 1), ENa = E(Nao, Nai, 1), ECl = E(Clo, Cli, -1);
      var c = C(), A = newSVG(svgWrap, container, 175, 'Membrane voltage scale showing the equilibrium potentials for potassium, chloride and sodium and the membrane potential'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 40, Rr = W - 30, y = 82, X = function (v) { return L + (Rr - L) * (v + 120) / 200; };
      el('line', { x1: L, y1: y, x2: Rr, y2: y, stroke: c.ink2, 'stroke-width': 2 }, svg);
      for (var v = -120; v <= 80; v += 20) { el('line', { x1: X(v), y1: y - 5, x2: X(v), y2: y + 5, stroke: c.ink2 }, svg); txt(svg, X(v), y + 20, String(v), { size: fs(9), fill: c.muted }); }
      txt(svg, (L + Rr) / 2, y + 38, 'membrane voltage (mV, inside relative to outside)', { size: fs(10), fill: c.muted });
      [[EK, 'E_K', BLUE, -1], [ECl, 'E_Cl', GREEN, 1], [ENa, 'E_Na', RED, -1]].forEach(function (q, i) { var x = X(Math.max(-120, Math.min(80, q[0]))); el('line', { x1: x, y1: y - 40, x2: x, y2: y, stroke: q[2], 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); txt(svg, x, y - 46 - (i === 1 ? 16 : 0), q[1].replace('_', '') + ' ' + Math.round(q[0]), { size: fs(10), fill: q[2], weight: 700 }); });
      var xv = X(Math.max(-120, Math.min(80, V))); el('path', { d: 'M' + xv + ' ' + (y - 4) + ' l -9 -18 l 18 0 z', fill: PURPLE }, svg);
      txt(svg, xv, y + 62, 'V = ' + Math.round(V) + ' mV', { size: fs(13), fill: PURPLE, weight: 700 });
      out.innerHTML = 'The membrane sits at <strong>' + Math.round(V) + ' mV</strong>. ' + (r < 0.2 ? 'At rest the membrane is far more permeable to potassium, so the voltage sits near E<sub>K</sub>: potassium leaking out leaves the inside negative.' : r > 5 ? 'When sodium permeability dominates, as at the peak of an action potential, the voltage swings towards E<sub>Na</sub>, positive inside.' : 'With mixed permeabilities the voltage is a weighted compromise.') + (Ko > 15 ? ' Raising outside potassium depolarises cells, which is why high blood potassium is dangerous for the heart.' : '') +
        NOTE + 'Goldman–Hodgkin–Katz equation at 37 °C with typical mammalian concentrations (inside/outside, mM): K⁺ 140/' + Ko + ', Na⁺ 15/145, Cl⁻ 10/110. Each ion alone would pull the voltage to its own equilibrium (Nernst) potential.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Hodgkin–Huxley action potential
     ----------------------------------------------------------------------- */
  FIG['fig-lm11-ap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var amp = 10, mode = 0, gap = 8, ttx = false;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm11-ap-a', label: 'Stimulus strength', min: 0, max: 40, step: 0.5, value: amp, unit: ' µA/cm²', onChange: function (v) { amp = v; draw(); } });
    FIG.slider(ctr, { id: 'lm11-ap-g', label: 'Gap between pulses', min: 2, max: 25, step: 0.5, value: gap, unit: ' ms', onChange: function (v) { gap = v; draw(); } });
    var a1 = buttons(container, ['One pulse', 'Two pulses', 'Steady current'], function (k) { mode = k; a1(k); draw(); });
    var a2 = buttons(container, ['Normal', 'Block sodium channels (TTX)'], function (k) { ttx = k === 1; a2(k); draw(); });
    var out = readout(container);
    function I(t) { if (mode === 2) return t > 2 ? amp : 0; var on = (t >= 2 && t < 3); if (mode === 1) on = on || (t >= 2 + gap && t < 3 + gap); return on ? amp : 0; }
    function sim() {
      var V = -65, an = function (v) { return 0.01 * (v + 55) / (1 - Math.exp(-(v + 55) / 10)); }, bn = function (v) { return 0.125 * Math.exp(-(v + 65) / 80); },
        am = function (v) { return 0.1 * (v + 40) / (1 - Math.exp(-(v + 40) / 10)); }, bm = function (v) { return 4 * Math.exp(-(v + 65) / 18); },
        ah = function (v) { return 0.07 * Math.exp(-(v + 65) / 20); }, bh = function (v) { return 1 / (1 + Math.exp(-(v + 35) / 10)); };
      var n = an(V) / (an(V) + bn(V)), m = am(V) / (am(V) + bm(V)), h = ah(V) / (ah(V) + bh(V)), dt = 0.01, T = 40, P = [], spikes = 0, up = false, gNa0 = ttx ? 0 : 120;
      for (var t = 0; t <= T; t += dt) {
        var gNa = gNa0 * m * m * m * h, gK = 36 * n * n * n * n, Iion = gNa * (V - 50) + gK * (V + 77) + 0.3 * (V + 54.387);
        V += dt * (I(t) - Iion); n += dt * (an(V) * (1 - n) - bn(V) * n); m += dt * (am(V) * (1 - m) - bm(V) * m); h += dt * (ah(V) * (1 - h) - bh(V) * h);
        if (!up && V > 0) { spikes++; up = true; } if (V < -40) up = false;
        if (Math.round(t / dt) % 5 === 0) P.push([t, V, gNa, gK, I(t)]);
      }
      return { P: P, spikes: spikes };
    }
    function draw() {
      setVal(container, 'lm11-ap-a', sg(amp, 1) + ' µA/cm²'); setVal(container, 'lm11-ap-g', sg(gap, 1) + ' ms');
      var S = sim(), c = C(), A = newSVG(svgWrap, container, 340, 'Simulated nerve membrane voltage and sodium and potassium conductances over time'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 190, x0: 0, x1: 40, y0: -90, y1: 50, xl: '', yl: 'voltage (mV)', yt: [[-80, '−80'], [-40, '−40'], [0, '0'], [40, '40']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      poly(svg, S.P.map(function (p) { return [p[0], p[1]]; }), ax.X, ax.Y, { fill: 'none', stroke: PURPLE, 'stroke-width': 2.4 });
      var o2 = { L: o.L, R: o.R, T: 220, B: 310, x0: 0, x1: 40, y0: 0, y1: 40, xl: 'time (ms)', yl: 'mS/cm²', yt: [[0, '0'], [20, '20'], [40, '40']] };
      var ax2 = plotAxes(svg, c, fs, o2);
      poly(svg, S.P.map(function (p) { return [p[0], Math.min(40, p[2])]; }), ax2.X, ax2.Y, { fill: 'none', stroke: RED, 'stroke-width': 2 });
      poly(svg, S.P.map(function (p) { return [p[0], Math.min(40, p[3])]; }), ax2.X, ax2.Y, { fill: 'none', stroke: BLUE, 'stroke-width': 2 });
      poly(svg, S.P.map(function (p) { return [p[0], p[4] > 0 ? 38 : 0]; }), ax2.X, ax2.Y, { fill: 'none', stroke: c.faint, 'stroke-width': 1 });
      legend(svg, [[RED, 'Na⁺ conductance'], [BLUE, 'K⁺ conductance']], o.R - 150, o2.T + fs(10), fs, c);
      var msg = ttx ? 'With sodium channels blocked there is no impulse at all, only a small passive blip. Tetrodotoxin, the pufferfish poison, works this way.' :
        S.spikes === 0 ? 'Below threshold: the voltage bumps up and falls back. Nothing propagates.' :
        mode === 1 && S.spikes === 1 ? 'Only one impulse: the second pulse arrived during the refractory period, while sodium channels were still inactivated. Lengthen the gap or strengthen the pulse.' :
        mode === 2 ? 'A steady current produces a train of <strong>' + S.spikes + '</strong> impulses in 38 ms: stronger stimuli are coded as higher firing rates, not bigger spikes.' :
        'An all-or-none impulse: sodium channels open fast (red), the voltage overshoots to about +40 mV, then sodium channels inactivate and slower potassium channels (blue) bring it back, overshooting below rest.';
      out.innerHTML = msg + NOTE + 'The original Hodgkin–Huxley (1952) equations for squid axon at 6.3 °C, with resting potential −65 mV. The grey line in the lower panel marks when stimulus current is on.</span>';
    }
    a1(0); a2(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: conduction speed and myelin
     ----------------------------------------------------------------------- */
  FIG['fig-lm11-speed'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ld = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm11-sp-d', label: 'Fibre diameter', min: -0.7, max: 3, step: 0.01, value: ld, unit: '', onChange: function (v) { ld = v; draw(); } });
    var out = readout(container);
    function vu(d) { return 1.2 * Math.sqrt(d); } function vm(d) { return 6 * d; }
    function draw() {
      var d = Math.pow(10, ld); setVal(container, 'lm11-sp-d', (d < 10 ? sg(d, 2) : Math.round(d)) + ' µm');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Conduction speed against fibre diameter for unmyelinated and myelinated nerve fibres'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 225, x0: -0.7, x1: 3, y0: -1, y1: 2.3, xl: 'fibre diameter (µm)', yl: 'speed (m/s)', xt: [[-0.7, '0.2'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']], yt: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return Math.log10(vu(Math.pow(10, x))); }, { stroke: AMBER, 'stroke-width': 2.4 });
      var mp = []; for (var x = 0; x <= Math.log10(20); x += 0.01) mp.push([x, Math.log10(vm(Math.pow(10, x)))]); poly(svg, mp, ax.X, ax.Y, { fill: 'none', stroke: TEAL, 'stroke-width': 2.8 });
      el('circle', { cx: ax.X(Math.log10(500)), cy: ax.Y(Math.log10(vu(500))), r: 5, fill: 'none', stroke: AMBER, 'stroke-width': 2 }, svg); txt(svg, ax.X(Math.log10(500)), ax.Y(Math.log10(vu(500))) + 18, 'squid giant axon', { size: fs(9), fill: AMBER, anchor: 'end' });
      var u = vu(d), m = d >= 1 && d <= 20 ? vm(d) : null;
      el('circle', { cx: ax.X(ld), cy: ax.Y(Math.log10(u)), r: 5, fill: AMBER }, svg); if (m) el('circle', { cx: ax.X(ld), cy: ax.Y(Math.log10(m)), r: 5, fill: TEAL }, svg);
      legend(svg, [[AMBER, 'unmyelinated'], [TEAL, 'myelinated (vertebrates)']], o.L + 10, o.T + fs(12), fs, c);
      function tm(v) { var ms = 1000 / v; return ms < 1000 ? Math.round(ms) + ' ms' : sg(ms / 1000, 2) + ' s'; }
      out.innerHTML = 'Unmyelinated: <strong>' + sg(u, 2) + ' m/s</strong>, so a 1 m journey (toe to spine) takes ' + tm(u) + '. ' + (m ? 'Myelinated: <strong>' + sg(m, 2) + ' m/s</strong>, taking ' + tm(m) + '. To match that without myelin an axon would need to be about ' + Math.round((m / 1.2) * (m / 1.2)).toLocaleString('en-GB') + ' µm thick.' : 'Vertebrate myelinated fibres range from about 1 to 20 µm.') +
        NOTE + 'Rules of thumb: unmyelinated speed grows as the square root of diameter; myelinated speed is about 6 m/s per µm of fibre diameter (Hursh, 1939). Myelin insulates the axon so the impulse jumps between gaps called nodes of Ranvier.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: quantal release
     ----------------------------------------------------------------------- */
  FIG['fig-lm11-quanta'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mq = 1.2, seed = 1, NS = 300, q = 0.4, sq = 0.08, noise = 0.03;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm11-qn-m', label: 'Average packets released per impulse (m)', min: 0.1, max: 5, step: 0.05, value: mq, unit: '', onChange: function (v) { mq = v; draw(); } });
    buttons(container, ['Record 300 new responses'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm11-qn-m', sg(mq, 2));
      var R = rng(700 + seed), amps = [], fails = 0;
      for (var i = 0; i < NS; i++) { var L = Math.exp(-mq), k = 0, p = 1; do { k++; p *= R(); } while (p > L); k--; if (k === 0) fails++; amps.push(Math.max(0, k * q + Math.sqrt(k * sq * sq + noise * noise) * gauss(R))); }
      var c = C(), A = newSVG(svgWrap, container, 260, 'Histogram of synaptic response amplitudes with peaks at multiples of a unit size'), svg = A.svg, fs = A.fs, W = A.W;
      var xm = 3, nb = 60, bw = xm / nb, H = new Array(nb).fill(0); amps.forEach(function (a) { var b = Math.floor(a / bw); if (b < nb) H[b]++; });
      function pred(x) { var s = 0, f = Math.exp(-mq); for (var k = 0; k < 15; k++) { if (k > 0) f *= mq / k; var sd = Math.sqrt(k * sq * sq + noise * noise), z = (x - k * q) / sd; s += f * Math.exp(-z * z / 2) / (sd * Math.sqrt(2 * Math.PI)); } return s * NS * bw; }
      var ym = Math.max(Math.max.apply(null, H), 5) * 1.1;
      var o = { L: 44, R: W - 14, T: 14, B: 220, x0: 0, x1: xm, y0: 0, y1: ym, xl: 'response size (mV)', yl: 'count' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 44; o.R = o.L + pw - 58; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      H.forEach(function (h, b) { el('rect', { x: ax.X(b * bw) + 0.5, y: ax.Y(h), width: Math.max(1, ax.X(bw) - ax.X(0) - 1), height: o.B - ax.Y(h), fill: TEAL, 'fill-opacity': 0.7 }, svg); });
      fplot(cl, ax, o, pred, { stroke: RED, 'stroke-width': 2 }, 600);
      for (var k = 1; k * q < xm; k++) txt(svg, ax.X(k * q), o.T + 10, String(k), { size: fs(9), fill: c.muted });
      out.innerHTML = 'Failures (no packet released): <strong>' + fails + ' of ' + NS + '</strong>; Poisson statistics predict ' + Math.round(NS * Math.exp(-mq)) + '. Responses cluster at 1, 2, 3… times a unit size: transmitter comes in <strong>packets (quanta)</strong>, each one vesicle of a few thousand molecules.' +
        NOTE + 'Simulated end-plate potentials in low calcium, after del Castillo and Katz (1954): each impulse releases a Poisson-distributed number of quanta of about ' + q + ' mV each. Red: Poisson prediction. Normally a frog end-plate releases a hundred or more quanta per impulse.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm11'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A neuron at rest is about…', options: ['+40 mV inside', '−70 mV inside', '0 mV', '−200 mV inside'], answer: 1, explanation: 'Near the potassium equilibrium potential.' },
      { question: 'The resting potential mainly reflects…', options: ['Sodium entering', 'Potassium leaking out', 'Calcium pumping', 'Chloride binding'], answer: 1, explanation: 'The membrane is most permeable to K⁺ at rest.' },
      { question: 'The rising phase of the action potential is caused by…', options: ['K⁺ leaving', 'Na⁺ rushing in', 'Cl⁻ entering', 'ATP'], answer: 1, explanation: 'Voltage-gated sodium channels.' },
      { question: 'An action potential is “all or none” because…', options: ['Once threshold is crossed, sodium entry is self-reinforcing', 'Neurons cannot vary', 'Myelin limits it', 'It is digital by design'], answer: 0, explanation: 'Positive feedback.' },
      { question: 'The refractory period is due to…', options: ['Inactivated sodium channels and open potassium channels', 'Lack of ATP', 'Myelin', 'Synaptic delay'], answer: 0, explanation: 'Seen in the two-pulse experiment.' },
      { question: 'Stimulus strength is mainly coded by…', options: ['Spike height', 'Firing rate', 'Spike shape', 'Colour'], answer: 1, explanation: 'Spikes are all similar in size.' },
      { question: 'Myelin speeds conduction by…', options: ['Making the impulse jump between nodes', 'Adding more sodium', 'Thickening the axon', 'Cooling the nerve'], answer: 0, explanation: 'Saltatory conduction.' },
      { question: 'Loewi’s experiment showed that nerves signal to the heart by…', options: ['Chemicals', 'Light', 'Sound', 'Direct wiring'], answer: 0, explanation: 'Acetylcholine, his “Vagusstoff”.' },
      { question: 'Del Castillo and Katz found transmitter is released…', options: ['Continuously', 'In packets (quanta)', 'Only at night', 'As single molecules'], answer: 1, explanation: 'One vesicle per quantum.' },
      { question: 'The patch clamp allowed scientists to record…', options: ['Brain waves', 'Single ion channels', 'Heartbeats', 'DNA'], answer: 1, explanation: 'Neher and Sakmann, 1976.' }
    ]);
  };
})();
