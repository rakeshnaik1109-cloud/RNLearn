/* ==========================================================================
   RNLearn — Life’s Machinery | Proteins and Enzymes, Part 3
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
  var SER_PART = 3;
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
    { name: 'Ferments and enzymes', color: '#16a34a' },
    { name: 'Kinetics and crystals', color: '#d97706' },
    { name: 'Structure and folding', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1833', icon: '🌾', era: 0, sec: 5, title: 'Diastase', text: 'Anselme Payen and Jean-François Persoz isolate from barley a substance that turns starch into sugar: the first enzyme to be concentrated.' },
    { year: '1894', icon: '🔐', era: 0, sec: 6, title: 'Lock and key', text: 'Emil Fischer finds that enzymes distinguish between mirror-image sugars and compares the fit of enzyme and substrate to a lock and key.' },
    { year: '1897', icon: '🍺', era: 0, sec: 5, title: 'Fermentation without cells', text: 'Eduard Buchner shows that juice pressed from yeast ferments sugar with no living cells present: the chemistry of life can be done by molecules.' },
    { year: '1913', icon: '📈', era: 1, sec: 7, title: 'Michaelis–Menten', text: 'Leonor Michaelis and Maud Menten measure how the speed of the enzyme invertase depends on sugar concentration and explain it with an enzyme–substrate complex.' },
    { year: '1926', icon: '💎', era: 1, sec: 5, title: 'Enzymes are proteins', text: 'James Sumner crystallises the enzyme urease from jack beans and shows it is a protein.' },
    { year: '1951', icon: '🌀', era: 2, sec: 3, title: 'The alpha helix', text: 'Linus Pauling, Robert Corey and Herman Branson predict the alpha helix, a spiral held by hydrogen bonds, from the geometry of the peptide bond.' },
    { year: '1958', icon: '🧊', era: 2, sec: 4, title: 'First protein structure', text: 'John Kendrew’s group uses X-ray crystallography to reveal the 3D shape of myoglobin. The same year, Daniel Koshland proposes induced fit.' },
    { year: '1961', icon: '🔁', era: 2, sec: 4, title: 'The sequence holds the shape', text: 'Christian Anfinsen unfolds the enzyme ribonuclease and finds that it refolds by itself into its active form: the sequence determines the structure.' },
    { year: '2020', icon: '🤖', era: 2, sec: 4, title: 'AlphaFold', text: 'A deep-learning system predicts protein structures from sequence with accuracy close to experiment, at the CASP14 assessment.' }
  ];
  FIG['fig-lm3-timeline'] = function (figEl) {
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
     Figure: folding a toy protein (HP lattice model)
     ----------------------------------------------------------------------- */
  FIG['fig-lm3-fold'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SEQ = 'HHPPHPPHPPHH', n = SEQ.length, D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    var S = [], path = [[0, 0], [1, 0]], used = { '0,0': 1, '1,0': 1 };
    (function rec(turned) { if (path.length === n) { S.push(path.slice()); return; } var l = path[path.length - 1]; for (var d = 0; d < 4; d++) { if (!turned && d === 3) continue; var p = [l[0] + D4[d][0], l[1] + D4[d][1]], k = p + ''; if (used[k]) continue; used[k] = 1; path.push(p); rec(turned || d === 1); path.pop(); delete used[k]; } })(false);
    function energy(c) { var m = {}, e = 0, pairs = []; c.forEach(function (p, i) { m[p + ''] = i; }); c.forEach(function (p, i) { if (SEQ[i] !== 'H') return; [[1, 0], [0, 1]].forEach(function (d) { var j = m[(p[0] + d[0]) + ',' + (p[1] + d[1])]; if (j !== undefined && SEQ[j] === 'H' && Math.abs(j - i) > 1) { e--; pairs.push([i, j]); } }); }); return { e: e, pairs: pairs }; }
    var EN = S.map(function (c) { return energy(c).e; }), Emin = Math.min.apply(null, EN), hist = {};
    EN.forEach(function (e) { hist[e] = (hist[e] || 0) + 1; });
    var best = EN.indexOf(Emin), straight = 0;
    for (var i = 0; i < S.length; i++) if (S[i][n - 1][1] === 0 && S[i][n - 1][0] === n - 1) { straight = i; break; }
    var cur = straight, r = rng(33), tried = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Unfolded', 'Random shape', 'Lowest energy'], function (k) { cur = k === 0 ? straight : k === 1 ? Math.floor(r() * S.length) : best; if (k === 1) tried++; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, svgWrap.clientWidth < 560 ? 340 : 300, 'A chain of twelve beads folded on a grid, with water-avoiding beads in red, and a bar chart of how many shapes have each energy'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, pw = narrow ? W : W * 0.55, conf = S[cur], en = energy(conf);
      var xs = conf.map(function (p) { return p[0]; }), ys = conf.map(function (p) { return p[1]; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var gh = narrow ? 170 : 270, cell = Math.min((pw - 30) / (x1 - x0 + 1), (gh - 20) / (y1 - y0 + 1), 46);
      var ox = pw / 2 - (x0 + x1) / 2 * cell, oy = 10 + gh / 2 + (y0 + y1) / 2 * cell;
      function X(p) { return ox + p[0] * cell; } function Y(p) { return oy - p[1] * cell; }
      en.pairs.forEach(function (q) { el('line', { x1: X(conf[q[0]]), y1: Y(conf[q[0]]), x2: X(conf[q[1]]), y2: Y(conf[q[1]]), stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '3 3' }, svg); });
      poly(svg, conf, function (x) { return ox + x * cell; }, function (y) { return oy - y * cell; }, { fill: 'none', stroke: c.ink2, 'stroke-width': 3 });
      conf.forEach(function (p, i) { el('circle', { cx: X(p), cy: Y(p), r: Math.min(12, cell * 0.3), fill: SEQ[i] === 'H' ? RED : BLUE, stroke: '#fff', 'stroke-width': 1.5 }, svg); });
      var o = narrow ? { L: 44, R: W - 10, T: gh + 20, B: 300 } : { L: pw + 40, R: W - 14, T: 20, B: 250 };
      var es = Object.keys(hist).map(Number).sort(function (a, b) { return b - a; });
      Object.assign(o, { x0: -0.5, x1: es.length - 0.5, y0: 0, y1: 4.3, xt: es.map(function (e, k) { return [k, String(e)]; }), yt: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']], xl: 'energy (H–H contacts, negative)', yl: narrow ? '' : 'number of shapes' });
      var ax = plotAxes(svg, c, fs, o);
      es.forEach(function (e, k) { var h = Math.log10(hist[e]) + (hist[e] === 1 ? 0.15 : 0); el('rect', { x: ax.X(k) - (ax.X(1) - ax.X(0)) * 0.35, y: ax.Y(h), width: (ax.X(1) - ax.X(0)) * 0.7, height: ax.Y(0) - ax.Y(h), fill: e === en.e ? RED : c.faint }, svg); });
      out.innerHTML = 'This shape has <strong>' + (-en.e) + '</strong> contacts between water-avoiding (red) beads, energy ' + en.e + '. Of the <strong>' + S.length.toLocaleString('en-GB') + '</strong> distinct shapes of this 12-bead chain, only <strong>' + hist[Emin] + '</strong> reaches the lowest energy, ' + Emin + '.' + (tried ? ' Random tries so far: ' + tried + '.' : '') +
        NOTE + 'A toy “HP” model: red beads are hydrophobic and want to be buried together, blue beads are polar. Real proteins of a few hundred amino acids have astronomically more shapes, yet fold in milliseconds by sliding down an energy funnel rather than searching at random. Bar heights are on a log scale.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: lowering the activation barrier
     ----------------------------------------------------------------------- */
  FIG['fig-lm3-barrier'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ea = 90, cut = 30;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm3-ba-e', label: 'Barrier without enzyme', min: 40, max: 120, step: 1, value: Ea, unit: ' kJ/mol', onChange: function (v) { Ea = v; if (cut > Ea - 5) cut = Ea - 5; draw(); } });
    FIG.slider(ctr, { id: 'lm3-ba-c', label: 'How much the enzyme lowers it', min: 0, max: 70, step: 1, value: cut, unit: ' kJ/mol', onChange: function (v) { cut = Math.min(v, Ea - 5); draw(); } });
    var out = readout(container);
    function ft(s) { return s < 1e-3 ? sg(s * 1e6, 2) + ' µs' : s < 1 ? sg(s * 1e3, 2) + ' ms' : s < 120 ? sg(s, 2) + ' s' : s < 7200 ? sg(s / 60, 2) + ' min' : s < 172800 ? sg(s / 3600, 2) + ' hours' : s < 3.15e7 * 2 ? sg(s / 86400, 2) + ' days' : s < 3.15e9 ? sg(s / 3.15e7, 2) + ' years' : (s / 3.15e7).toExponential(1).replace(/e\+(\d+)/, function (m, d) { return ' × 10' + d.split('').map(function (x) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+x]; }).join(''); }) + ' years'; }
    function draw() {
      setVal(container, 'lm3-ba-e', Ea + ' kJ/mol'); setVal(container, 'lm3-ba-c', cut + ' kJ/mol');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Energy diagram of a reaction with and without an enzyme, showing a lower barrier with the enzyme'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 246, x0: 0, x1: 1, y0: -40, y1: 130, xt: [[0.08, 'start'], [0.92, 'products']], xl: 'progress of the reaction', yl: 'energy (kJ/mol)', yt: [[0, '0'], [50, '50'], [100, '100']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), dG = -30;
      function prof(x, b) { var base = dG * (1 / (1 + Math.exp(-(x - 0.5) * 14))); return base + (b - dG / 2) * Math.exp(-Math.pow((x - 0.5) / 0.12, 2)); }
      fplot(svg, ax, o, function (x) { return prof(x, Ea); }, { stroke: c.ink2, 'stroke-width': 2.4 });
      fplot(svg, ax, o, function (x) { return prof(x, Ea - cut); }, { stroke: GREEN, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' });
      arrow(svg, ax.X(0.5) + 14, ax.Y(0), ax.X(0.5) + 14, ax.Y(prof(0.5, Ea)) + 3, c.ink2, 1.3, 6);
      arrow(svg, ax.X(0.5) - 14, ax.Y(0), ax.X(0.5) - 14, ax.Y(prof(0.5, Ea - cut)) + 3, GREEN, 1.3, 6);
      legend(svg, [[c.ink2, 'without enzyme'], [GREEN, 'with enzyme', '7 4']], o.R - 150, o.T + fs(12), fs, c);
      var RT = 8.314e-3 * 310, sp = Math.exp(cut / RT), t0 = Math.exp(Ea / RT) / 6.4e12 * 0.69, t1 = t0 / sp;
      out.innerHTML = 'Lowering the barrier by ' + cut + ' kJ/mol at body temperature speeds the reaction up <strong>' + (sp < 1e4 ? Math.round(sp).toLocaleString('en-GB') : sp.toExponential(1).replace(/e\+(\d+)/, function (m, d) { return ' × 10' + d.split('').map(function (x) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+x]; }).join(''); })) + ' times</strong>. Rough half-life: about <strong>' + ft(t0) + '</strong> without the enzyme, <strong>' + ft(t1) + '</strong> with it. The overall energy change (−30 kJ/mol) is the same either way.' +
        NOTE + 'Every 5.9 kJ/mol cut from the barrier makes the reaction about ten times faster, because the rate depends exponentially on the barrier (rate ∝ e^(−Eₐ/RT)). The half-lives use a simple transition-state estimate and are only indicative.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: temperature and pH
     ----------------------------------------------------------------------- */
  FIG['fig-lm3-env'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ENZ = [['Human enzyme (e.g. amylase in saliva)', 46, 6.8], ['Pepsin (stomach)', 48, 2.0], ['Enzyme from a hot-spring microbe', 88, 7.5]], ei = 0, T = 37, pH = 7;
    var svgWrap = div('', container);
    var act = buttons(container, ['Human (saliva)', 'Pepsin (stomach)', 'Hot-spring microbe'], function (k) { ei = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm3-en-t', label: 'Temperature', min: 0, max: 100, step: 1, value: T, unit: ' °C', onChange: function (v) { T = v; draw(); } });
    FIG.slider(ctr, { id: 'lm3-en-p', label: 'pH', min: 0, max: 12, step: 0.1, value: pH, unit: '', onChange: function (v) { pH = v; draw(); } });
    var out = readout(container);
    function rT(t, Tm) { var K = t + 273.15, a = Math.exp(-50 / 8.314e-3 * (1 / K - 1 / (Tm + 268))); return a / (1 + Math.exp((t - Tm) / 2.2)); }
    function rP(p, opt) { return Math.exp(-Math.pow((p - opt) / 1.4, 2)); }
    function draw() {
      setVal(container, 'lm3-en-t', T + ' °C'); setVal(container, 'lm3-en-p', sg(pH, 1));
      var e = ENZ[ei], c = C(), A = newSVG(svgWrap, container, 270, 'Enzyme activity against temperature and against pH'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, mx = 0; for (var t = 0; t <= 100; t++) mx = Math.max(mx, rT(t, e[1]));
      var o1 = narrow ? { L: 34, R: W / 2 - 8, T: 22, B: 230 } : { L: 56, R: W / 2 - 24, T: 22, B: 230 }, o2 = narrow ? { L: W / 2 + 26, R: W - 8, T: 22, B: 230 } : { L: W / 2 + 50, R: W - 14, T: 22, B: 230 };
      Object.assign(o1, { x0: 0, x1: 100, y0: 0, y1: 1.08, xl: 'temperature (°C)', yl: narrow ? '' : 'activity', xt: [[0, '0'], [50, '50'], [100, '100']], yt: [[0, '0'], [1, 'max']] });
      Object.assign(o2, { x0: 0, x1: 12, y0: 0, y1: 1.08, xl: 'pH', yl: '', xt: [[0, '0'], [4, '4'], [8, '8'], [12, '12']], yt: [[0, '0'], [1, 'max']] });
      var a1 = plotAxes(svg, c, fs, o1), a2 = plotAxes(svg, c, fs, o2);
      fplot(svg, a1, o1, function (t) { return rT(t, e[1]) / mx; }, { stroke: RED, 'stroke-width': 2.4 });
      fplot(svg, a2, o2, function (p) { return rP(p, e[2]); }, { stroke: BLUE, 'stroke-width': 2.4 });
      var v1 = rT(T, e[1]) / mx, v2 = rP(pH, e[2]);
      el('circle', { cx: a1.X(T), cy: a1.Y(v1), r: 5, fill: c.ink }, svg); el('circle', { cx: a2.X(pH), cy: a2.Y(v2), r: 5, fill: c.ink }, svg);
      txt(svg, (o1.L + o1.R) / 2, 14, 'temperature', { size: fs(10), fill: RED, weight: 600 }); txt(svg, (o2.L + o2.R) / 2, 14, 'acidity', { size: fs(10), fill: BLUE, weight: 600 });
      var tot = v1 * v2, fold = 1 / (1 + Math.exp((T - e[1]) / 2.2));
      out.innerHTML = '<strong>' + e[0] + '</strong> at ' + T + ' °C and pH ' + sg(pH, 1) + ': activity about <strong>' + Math.round(100 * tot) + '%</strong> of its best. ' +
        (fold < 0.5 ? 'Too hot: most enzyme molecules have <strong>denatured</strong>, unfolding so the active site loses its shape.' : T < e[1] - 30 ? 'Cold: molecules move slowly, so collisions with substrate are rarer, but the enzyme is not damaged.' : 'Warming speeds the reaction until the enzyme starts to unfold.') + ' ' +
        (v2 < 0.3 ? 'The pH is far from its optimum of ' + e[2] + ': charged groups in the active site are wrong.' : '') +
        NOTE + 'Illustrative curves. Each enzyme works best near the conditions where it normally operates: pepsin in stomach acid, enzymes of hot-spring microbes near boiling.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Michaelis–Menten kinetics and inhibitors
     ----------------------------------------------------------------------- */
  FIG['fig-lm3-mm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = 3, Km = 2, Vm = 10, mode = 0, I = 2;
    var svgWrap = div('', container);
    var act = buttons(container, ['No inhibitor', 'Competitive', 'Non-competitive'], function (k) { mode = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm3-mm-s', label: 'Substrate concentration [S] (mM)', min: 0, max: 20, step: 0.1, value: S, unit: '', onChange: function (v) { S = v; draw(); } });
    FIG.slider(ctr, { id: 'lm3-mm-k', label: 'Kₘ (mM)', min: 0.2, max: 8, step: 0.1, value: Km, unit: '', onChange: function (v) { Km = v; draw(); } });
    FIG.slider(ctr, { id: 'lm3-mm-i', label: 'Inhibitor (in units of its Kᵢ)', min: 0, max: 5, step: 0.1, value: I, unit: '', onChange: function (v) { I = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm3-mm-s', sg(S, 1)); setVal(container, 'lm3-mm-k', sg(Km, 1)); setVal(container, 'lm3-mm-i', sg(I, 1));
      var f = 1 + I, Kapp = mode === 1 ? Km * f : Km, Vapp = mode === 2 ? Vm / f : Vm;
      var c = C(), A = newSVG(svgWrap, container, 280, 'Reaction rate against substrate concentration for an enzyme, with and without an inhibitor'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 240, x0: 0, x1: 20, y0: 0, y1: 11, xl: 'substrate concentration (mM)', yl: 'rate v' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(Vm), x2: o.R, y2: ax.Y(Vm), stroke: c.faint, 'stroke-dasharray': '4 4' }, svg);
      txt(svg, o.R - 4, ax.Y(Vm) - 4, 'Vmax', { anchor: 'end', size: fs(10), fill: c.muted });
      fplot(svg, ax, o, function (s) { return Vm * s / (Km + s); }, { stroke: GREEN, 'stroke-width': mode ? 1.6 : 2.6, opacity: mode ? 0.6 : 1 });
      if (mode) fplot(svg, ax, o, function (s) { return Vapp * s / (Kapp + s); }, { stroke: RED, 'stroke-width': 2.6 });
      el('line', { x1: ax.X(Kapp), y1: ax.Y(Vapp / 2), x2: ax.X(Kapp), y2: o.B, stroke: AMBER, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: o.L, y1: ax.Y(Vapp / 2), x2: ax.X(Kapp), y2: ax.Y(Vapp / 2), stroke: AMBER, 'stroke-dasharray': '3 3' }, svg);
      var v = Vapp * S / (Kapp + S), v0 = Vm * S / (Km + S);
      el('circle', { cx: ax.X(S), cy: ax.Y(v), r: 5, fill: mode ? RED : GREEN }, svg);
      if (mode) legend(svg, [[GREEN, 'no inhibitor'], [RED, mode === 1 ? 'competitive inhibitor' : 'non-competitive inhibitor']], o.L + 10, o.T + fs(12), fs, c);
      out.innerHTML = 'v = V<sub>max</sub>[S] / (K<sub>m</sub> + [S]) = <strong>' + sg(v, 2) + '</strong> (' + Math.round(100 * v / Vm) + '% of V<sub>max</sub>)' + (mode ? ', compared with ' + sg(v0, 2) + ' without inhibitor' : '') + '. ' +
        (mode === 0 ? 'K<sub>m</sub> (amber) is the concentration giving half speed: a small K<sub>m</sub> means the enzyme grabs its substrate even when it is scarce.' : mode === 1 ? 'A competitive inhibitor occupies the active site, so apparent K<sub>m</sub> rises to ' + sg(Kapp, 1) + ' mM. Enough substrate still outcompetes it: V<sub>max</sub> is unchanged.' : 'A non-competitive inhibitor binds elsewhere and disables the enzyme, so V<sub>max</sub> falls to ' + sg(Vapp, 1) + '; no amount of substrate restores it.') +
        NOTE + 'Michaelis and Menten (1913): the enzyme binds substrate to form a complex, which turns over at a fixed rate. Many drugs are enzyme inhibitors.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Proteins are chains of…', options: ['Nucleotides', 'Amino acids', 'Sugars', 'Fatty acids'], answer: 1, explanation: '20 kinds, joined by peptide bonds.' },
      { question: 'Anfinsen’s experiment showed that a protein’s shape is determined by…', options: ['The cell it is made in', 'Its amino-acid sequence', 'Temperature only', 'Its DNA directly'], answer: 1, explanation: 'Unfolded ribonuclease refolded by itself.' },
      { question: 'In water, hydrophobic amino acids tend to end up…', options: ['On the surface', 'Buried in the core', 'Outside the cell', 'Randomly placed'], answer: 1, explanation: 'Like oil drops clustering.' },
      { question: 'An enzyme speeds a reaction by…', options: ['Supplying energy', 'Lowering the activation barrier', 'Changing the products', 'Raising the temperature'], answer: 1, explanation: 'The overall energy change is unaffected.' },
      { question: 'Cutting the barrier by about 6 kJ/mol at body temperature makes a reaction…', options: ['Twice as fast', 'About ten times faster', 'A million times faster', 'No faster'], answer: 1, explanation: 'Rate depends exponentially on the barrier.' },
      { question: 'Kₘ is…', options: ['The maximum rate', 'The substrate concentration giving half the maximum rate', 'The enzyme concentration', 'The temperature optimum'], answer: 1, explanation: 'Small Kₘ: high affinity.' },
      { question: 'A competitive inhibitor…', options: ['Lowers Vmax', 'Raises apparent Kₘ but leaves Vmax unchanged', 'Has no effect', 'Destroys the substrate'], answer: 1, explanation: 'Enough substrate outcompetes it.' },
      { question: 'Why does an enzyme stop working at high temperature?', options: ['It runs out of energy', 'It unfolds (denatures)', 'The substrate freezes', 'It divides'], answer: 1, explanation: 'The active site loses its shape.' },
      { question: 'The “induced fit” model says…', options: ['The active site is rigid', 'Enzyme and substrate both adjust shape on binding', 'Enzymes are not proteins', 'Substrates are proteins'], answer: 1, explanation: 'Koshland, 1958.' },
      { question: 'Buchner’s 1897 experiment showed that…', options: ['Enzymes are made of DNA', 'Fermentation works without living cells', 'Yeast cannot ferment', 'Sugar is a protein'], answer: 1, explanation: 'The chemistry of life can be done by molecules.' }
    ]);
  };
})();
