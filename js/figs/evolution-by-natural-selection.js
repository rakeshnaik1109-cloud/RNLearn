/* ==========================================================================
   RNLearn — Life’s Machinery | Evolution by Natural Selection, Part 10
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
  var SER_PART = 10;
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
    { name: 'The idea', color: '#16a34a' },
    { name: 'The mathematics', color: '#d97706' },
    { name: 'Watching it happen', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1858', icon: '✉️', era: 0, sec: 3, title: 'Darwin and Wallace', text: 'Papers by Charles Darwin and Alfred Russel Wallace, who had reached the idea of natural selection independently, are read together at the Linnean Society in London.' },
    { year: '1859', icon: '📗', era: 0, sec: 3, title: 'On the Origin of Species', text: 'Darwin sets out the evidence that species change over time and share common ancestors, driven by natural selection.' },
    { year: '1924', icon: '🦋', era: 1, sec: 4, title: 'Selection in numbers', text: 'J. B. S. Haldane calculates that the spread of the dark peppered moth in industrial England required a strong survival advantage.' },
    { year: '1930', icon: '📐', era: 1, sec: 6, title: 'The modern synthesis begins', text: 'Ronald Fisher, Sewall Wright and Haldane combine Mendelian genetics with natural selection and chance in mathematical population genetics.' },
    { year: '1943', icon: '🎰', era: 1, sec: 7, title: 'Mutations come first', text: 'Salvador Luria and Max Delbrück show that bacterial resistance arises from random mutations before exposure, not in response to it.' },
    { year: '1968', icon: '🎲', era: 1, sec: 6, title: 'The neutral theory', text: 'Motoo Kimura argues that most changes in DNA sequences are neutral and spread by chance rather than selection.' },
    { year: '1977', icon: '🐦', era: 2, sec: 5, title: 'A drought on Daphne Major', text: 'Peter and Rosemary Grant’s team measure how a drought killed most of the island’s finches and left survivors with deeper beaks.' },
    { year: '1988', icon: '🧫', era: 2, sec: 8, title: 'Evolution in flasks', text: 'Richard Lenski starts twelve populations of E. coli evolving in the lab; they have now passed 75,000 generations.' }
  ];
  FIG['fig-lm10-timeline'] = function (figEl) {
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

  function pois10(R, lam) { if (lam <= 0) return 0; if (lam > 40) return Math.max(0, Math.round(lam + Math.sqrt(lam) * gauss(R))); var L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= R(); } while (p > L); return k - 1; }
  function binom10(R, n, p) { if (n * p * (1 - p) > 25) return Math.min(n, Math.max(0, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * gauss(R)))); var k = 0; for (var i = 0; i < n; i++) if (R() < p) k++; return k; }

  /* -----------------------------------------------------------------------
     Figure: selection changes allele frequency
     ----------------------------------------------------------------------- */
  FIG['fig-lm10-sel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var s = 0.1, h = 0.5, p0 = 0.01;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm10-se-s', label: 'Selective advantage s', min: 0.01, max: 0.5, step: 0.01, value: s, unit: '', onChange: function (v) { s = v; draw(); } });
    FIG.slider(ctr, { id: 'lm10-se-p', label: 'Starting frequency', min: 0.001, max: 0.5, step: 0.001, value: p0, unit: '', onChange: function (v) { p0 = v; draw(); } });
    var act = buttons(container, ['Favoured allele recessive', 'Additive', 'Favoured allele dominant'], function (k) { h = [0, 0.5, 1][k]; act(k); draw(); });
    var out = readout(container);
    function run() { var p = p0, P = [p], t50 = null, t99 = null; for (var t = 1; t <= 2000; t++) { var q = 1 - p, wA = p * (1 + s) + q * (1 + h * s), wa = p * (1 + h * s) + q, wb = p * wA + q * wa; p = p * wA / wb; P.push(p); if (t50 === null && p >= 0.5) t50 = t; if (t99 === null && p >= 0.99) t99 = t; } return { P: P, t50: t50, t99: t99 }; }
    function draw() {
      setVal(container, 'lm10-se-s', sg(s, 2)); setVal(container, 'lm10-se-p', sg(p0, 3));
      var r = run(), G = Math.min(2000, Math.max(40, Math.ceil(((r.t99 || 2000) * 1.15) / 10) * 10)), c = C(), A = newSVG(svgWrap, container, 260, 'Frequency of a favoured allele over generations under natural selection'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 220, x0: 0, x1: G, y0: 0, y1: 1, xl: 'generations', yl: 'allele frequency' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      poly(svg, r.P.slice(0, G + 1).map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { fill: 'none', stroke: PURPLE, 'stroke-width': 2.6 });
      out.innerHTML = 'A ' + Math.round(100 * s) + '% advantage takes the allele from ' + sg(100 * p0, 2) + '% to 50% in <strong>' + (r.t50 || '>2000') + '</strong> generations and to 99% in <strong>' + (r.t99 || 'more than 2000') + '</strong>. ' + (h === 0 ? 'A rare recessive allele is almost invisible to selection at first, because it is nearly always paired with the other allele.' : h === 1 ? 'A dominant allele rises fast but slows near the top, because the last recessive copies hide in heterozygotes.' : 'With additive effects the curve is a symmetric S.') +
        NOTE + 'Deterministic model of one gene with fitness 1 + s (AA), 1 + hs (Aa) and 1 (aa) in a large population. Haldane (1924) used such sums to show that the dark peppered moth must have had roughly a 50% survival advantage to spread as fast as it did.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: finch beaks and the breeder's equation
     ----------------------------------------------------------------------- */
  FIG['fig-lm10-finch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 1.5, h2 = 0.75, mu = 9.2, sd = 0.9;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm10-fi-k', label: 'Strength of selection', min: 0, max: 4, step: 0.05, value: k, unit: '', onChange: function (v) { k = v; draw(); } });
    FIG.slider(ctr, { id: 'lm10-fi-h', label: 'Heritability h²', min: 0, max: 1, step: 0.01, value: h2, unit: '', onChange: function (v) { h2 = v; draw(); } });
    var out = readout(container);
    function nd(x, m, s) { var z = (x - m) / s; return Math.exp(-z * z / 2) / (s * Math.sqrt(2 * Math.PI)); }
    function surv(x) { return 1 / (1 + Math.exp(-k * (x - 10.2))) * (k > 0 ? 1 : 0) + (k > 0 ? 0 : 1); }
    function draw() {
      setVal(container, 'lm10-fi-k', sg(k, 2)); setVal(container, 'lm10-fi-h', sg(h2, 2));
      var xs = [], S0 = 0, S1 = 0;
      for (var i = 0; i <= 400; i++) { var x = 5.5 + 7.5 * i / 400, d = nd(x, mu, sd), w = surv(x); xs.push([x, d, d * w]); S0 += d * w; S1 += d * w * x; }
      var ms = S1 / S0, frac = S0 * 7.5 / 400, Sd = ms - mu, Rr = h2 * Sd, mo = mu + Rr;
      var c = C(), A = newSVG(svgWrap, container, 270, 'Beak depth distributions before selection, among survivors, and in the next generation'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 44, R: W - 14, T: 14, B: 225, x0: 6, x1: 13, y0: 0, y1: 0.5, xl: 'beak depth (mm)', yl: 'share of birds', yt: [] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 44; o.R = o.L + pw - 58; }
      var ax = plotAxes(svg, c, fs, o), sc = 1 / Math.max(frac, 1e-9);
      poly(svg, xs.map(function (q) { return [q[0], q[1]]; }), ax.X, ax.Y, { fill: c.faint, 'fill-opacity': 0.25, stroke: c.muted, 'stroke-width': 1.6 });
      poly(svg, xs.map(function (q) { return [q[0], q[2] * sc]; }), ax.X, ax.Y, { fill: 'none', stroke: AMBER, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' });
      fplot(svg, ax, o, function (x) { return nd(x, mo, sd); }, { stroke: GREEN, 'stroke-width': 2.6 });
      [[mu, c.muted], [ms, AMBER], [mo, GREEN]].forEach(function (m) { el('line', { x1: ax.X(m[0]), y1: o.B, x2: ax.X(m[0]), y2: o.T + 20, stroke: m[1], 'stroke-width': 1.5 }, svg); });
      legend(svg, [[c.muted, 'before the drought'], [AMBER, 'survivors (rescaled)', '6 4'], [GREEN, 'their offspring']], o.L + 8, o.T + fs(12), fs, c);
      out.innerHTML = 'Survival: <strong>' + Math.round(100 * frac) + '%</strong>. Survivors’ beaks are deeper by <strong>S = ' + sg(Sd, 2) + ' mm</strong>; with heritability ' + sg(h2, 2) + ' the next generation shifts by <strong>R = h²S = ' + sg(Rr, 2) + ' mm</strong> (' + sg(100 * Rr / mu, 2) + '%). ' + (h2 === 0 ? 'With no heritability, selection changes nothing in the next generation.' : '') +
        NOTE + 'Illustrative numbers loosely based on the medium ground finch on Daphne Major in 1977, when the drought left mainly large, hard seeds; Boag and Grant (1981) found that about 15% of the birds survived, with deeper beaks than average. R = h²S is the breeder’s equation.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: genetic drift
     ----------------------------------------------------------------------- */
  FIG['fig-lm10-drift'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 20, s = 0, seed = 1, T = 200, M = 20;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm10-dr-n', label: 'Population size N', min: 5, max: 1000, step: 5, value: N, unit: '', onChange: function (v) { N = v; draw(); } });
    FIG.slider(ctr, { id: 'lm10-dr-s', label: 'Selective advantage s', min: 0, max: 0.1, step: 0.002, value: s, unit: '', onChange: function (v) { s = v; draw(); } });
    buttons(container, ['Run again'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm10-dr-n', N); setVal(container, 'lm10-dr-s', sg(s, 3));
      var R = rng(100 + seed), c = C(), A = newSVG(svgWrap, container, 270, 'Allele frequency over time in twenty populations under random genetic drift'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 225, x0: 0, x1: T, y0: 0, y1: 1, xl: 'generations', yl: 'allele frequency' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), fix = 0, lost = 0, n2 = 2 * N;
      for (var m = 0; m < M; m++) { var p = 0.5, P = [[0, p]]; for (var t = 1; t <= T; t++) { if (p > 0 && p < 1) { var ps = p * (1 + s) / (1 + p * s); p = binom10(R, n2, ps) / n2; } P.push([t, p]); }
        if (p >= 1) fix++; else if (p <= 0) lost++;
        poly(svg, P, ax.X, ax.Y, { fill: 'none', stroke: [BLUE, RED, GREEN, AMBER, PURPLE, TEAL][m % 6], 'stroke-width': 1.3, 'stroke-opacity': 0.8 }); }
      var Ht = Math.pow(1 - 1 / n2, T);
      out.innerHTML = 'After ' + T + ' generations, of ' + M + ' populations starting at 50%: <strong>' + fix + '</strong> fixed the allele, <strong>' + lost + '</strong> lost it, ' + (M - fix - lost) + ' still mixed. ' + (s > 0 && N * s > 1 ? 'With N·s = ' + sg(N * s, 2) + ' > 1, selection dominates: the allele mostly rises.' : s > 0 ? 'N·s = ' + sg(N * s, 2) + ' < 1: in a small population even a useful allele is mostly at the mercy of chance.' : 'With no selection, which allele wins is pure chance. Small populations drift fast.') +
        NOTE + 'Wright–Fisher model: each generation, 2N gene copies are drawn at random from the previous generation. Without selection, the expected genetic diversity left after t generations is (1 − 1/2N)ᵗ, here ' + sg(100 * Ht, 2) + '%.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Luria–Delbrück fluctuation test
     ----------------------------------------------------------------------- */
  FIG['fig-lm10-ld'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lmu = -7, seed = 1, G = 27, NC = 20;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm10-ld-m', label: 'Mutation rate per cell division', min: -9, max: -6, step: 0.05, value: lmu, unit: '', onChange: function (v) { lmu = v; draw(); } });
    buttons(container, ['Grow 20 new cultures'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var mu = Math.pow(10, lmu); setVal(container, 'lm10-ld-m', mu.toExponential(1).replace('e-', ' × 10⁻').replace(/⁻(\d)$/, function (m, d) { return '⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }));
      var R = rng(500 + seed), A1 = [], A2 = [];
      for (var cc = 0; cc < NC; cc++) { var mut = 0; for (var g = 0; g < G; g++) { var n = Math.pow(2, g); mut = 2 * mut + pois10(R, mu * n); } A1.push(mut); }
      var mean = A1.reduce(function (a, b) { return a + b; }, 0) / NC;
      for (cc = 0; cc < NC; cc++) A2.push(pois10(R, mean));
      function vm(a) { var m = a.reduce(function (x, y) { return x + y; }, 0) / a.length, v = a.reduce(function (x, y) { return x + (y - m) * (y - m); }, 0) / (a.length - 1); return m > 0 ? v / m : 0; }
      var c = C(), A = newSVG(svgWrap, container, 280, 'Numbers of resistant bacteria in twenty cultures under two hypotheses'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var mx = Math.max(5, Math.max.apply(null, A1.concat(A2))), pan = [[A2, 'If resistance were induced on exposure', TEAL], [A1, 'If mutations arise at random while growing', RED]];
      pan.forEach(function (P, pi) { var x0 = narrow ? 30 : 30 + pi * (W / 2), x1 = narrow ? W - 10 : (pi + 1) * (W / 2) - 20, y0 = narrow ? 22 + pi * 130 : 30, y1 = narrow ? y0 + 100 : 240, bw = (x1 - x0) / NC;
        txt(svg, (x0 + x1) / 2, y0 - 6, P[1], { size: fs(10), fill: P[2], weight: 700 });
        el('line', { x1: x0, y1: y1, x2: x1, y2: y1, stroke: c.faint }, svg);
        P[0].forEach(function (v, i) { var hgt = (y1 - y0 - 14) * v / mx; el('rect', { x: x0 + i * bw + 1, y: y1 - hgt, width: bw - 2, height: hgt, fill: P[2], 'fill-opacity': 0.75 }, svg); if (v === Math.max.apply(null, P[0]) && v > 0) txt(svg, x0 + (i + 0.5) * bw, y1 - hgt - 3, String(v), { size: fs(9), fill: c.ink2 }); });
        txt(svg, x0 + 4, y1 + 13, 'variance ÷ mean = ' + sg(vm(P[0]), 2), { size: fs(9), fill: c.muted, anchor: 'start' }); });
      out.innerHTML = 'Average resistant cells per culture: ' + sg(mean, 2) + '. If bacteria became resistant only when exposed, every culture would have a similar count (variance ≈ mean). Random mutations during growth instead give many cultures with none and occasional <strong>jackpots</strong>, when a mutation happened early and its descendants multiplied. Luria and Delbrück saw jackpots, so mutation comes first and selection then picks the survivors.' +
        NOTE + 'Each culture grows from one cell through ' + G + ' doublings (about 10⁸ cells). Delbrück reportedly got the idea from watching a slot machine.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Natural selection needs variation, heredity and…', options: ['Differences in survival or reproduction', 'Intelligence', 'A designer', 'Large populations only'], answer: 0, explanation: 'Darwin and Wallace, 1858.' },
      { question: 'A rare favoured recessive allele spreads slowly at first because…', options: ['It is usually hidden in heterozygotes', 'It mutates back', 'Recessive alleles are harmful', 'Selection does not act on alleles'], answer: 0, explanation: 'Only aa individuals show it.' },
      { question: 'The breeder’s equation R = h²S says that the response to selection…', options: ['Equals the selection differential', 'Depends on heritability', 'Is always zero', 'Grows with population size'], answer: 1, explanation: 'Only the heritable part passes on.' },
      { question: 'After the 1977 drought, Daphne Major finches had…', options: ['Smaller beaks', 'Deeper beaks', 'No change', 'Longer legs'], answer: 1, explanation: 'Large, hard seeds favoured deep beaks.' },
      { question: 'Genetic drift is strongest in…', options: ['Large populations', 'Small populations', 'Bacteria only', 'Populations under strong selection'], answer: 1, explanation: 'Sampling noise scales as 1/N.' },
      { question: 'Without selection, the chance that a new allele at 50% is eventually fixed is…', options: ['0%', '50%', '100%', 'Depends only on dominance'], answer: 1, explanation: 'Equal to its starting frequency.' },
      { question: 'Luria and Delbrück’s jackpot cultures showed that…', options: ['Mutations arise randomly before selection', 'Bacteria choose to mutate', 'Viruses cause resistance', 'Resistance is learned'], answer: 0, explanation: 'Fluctuation test, 1943.' },
      { question: 'Kimura’s neutral theory says most molecular changes…', options: ['Are strongly favoured', 'Have little effect and spread by chance', 'Are harmful', 'Never spread'], answer: 1, explanation: '1968.' },
      { question: 'Lenski’s experiment has followed E. coli for more than…', options: ['75,000 generations', '100 generations', '10 generations', '1 billion generations'], answer: 0, explanation: 'Since 1988.' },
      { question: 'Antibiotic resistance spreads because…', options: ['Antibiotics create resistance genes', 'Resistant mutants survive and multiply', 'Bacteria learn', 'Doctors prescribe too little'], answer: 1, explanation: 'Selection on existing variation.' }
    ]);
  };
})();
