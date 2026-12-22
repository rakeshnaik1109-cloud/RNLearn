/* ==========================================================================
   RNLearn — Life’s Machinery | From Gene to Protein, Part 6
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
  var SER_PART = 6;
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
    { name: 'Genes make proteins', color: '#16a34a' },
    { name: 'Cracking the code', color: '#d97706' },
    { name: 'Inside the machinery', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1941', icon: '🍞', era: 0, sec: 3, title: 'One gene, one enzyme', text: 'George Beadle and Edward Tatum find that bread-mould mutants each lack a single enzyme: each gene controls one enzyme.' },
    { year: '1957', icon: '🩸', era: 0, sec: 7, title: 'Sickle-cell haemoglobin', text: 'Vernon Ingram shows that sickle-cell haemoglobin differs from normal haemoglobin by a single amino acid.' },
    { year: '1958', icon: '➡️', era: 0, sec: 3, title: 'The central dogma', text: 'Francis Crick sets out the flow of genetic information: DNA makes RNA makes protein, and information never flows back from protein.' },
    { year: '1961', icon: '📨', era: 1, sec: 4, title: 'Messenger RNA', text: 'Sydney Brenner, François Jacob and Matthew Meselson show that short-lived RNA copies carry instructions from genes to ribosomes.' },
    { year: '1961', icon: '3️⃣', era: 1, sec: 5, title: 'A triplet code', text: 'Crick, Brenner and colleagues use frameshift mutations to show that the code is read in non-overlapping groups of three bases.' },
    { year: '1961', icon: '🔓', era: 1, sec: 5, title: 'UUU means phenylalanine', text: 'Marshall Nirenberg and Heinrich Matthaei add artificial poly-U RNA to a cell extract and get a chain of phenylalanine: the first word of the code.' },
    { year: '1966', icon: '📖', era: 1, sec: 6, title: 'The code is complete', text: 'With work by Nirenberg, Har Gobind Khorana and others, all 64 codons are assigned.' },
    { year: '1977', icon: '✂️', era: 2, sec: 4, title: 'Split genes', text: 'Phillip Sharp’s and Richard Roberts’s groups find that genes are interrupted by non-coding introns that are spliced out of the RNA.' },
    { year: '2000', icon: '🏭', era: 2, sec: 7, title: 'The ribosome revealed', text: 'Atomic structures of the ribosome show that its core reaction is catalysed by RNA, not protein.' }
  ];
  FIG['fig-lm6-timeline'] = function (figEl) {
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
     Figure: Nirenberg's synthetic RNAs
     ----------------------------------------------------------------------- */
  FIG['fig-lm6-poly'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var U = [['U', 'Poly-U'], ['C', 'Poly-C'], ['A', 'Poly-A'], ['UC', '(UC) repeat'], ['UUC', '(UUC) repeat'], ['UAUC', '(UAUC) repeat']], k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, U.map(function (q) { return q[1]; }), function (j) { k = j; act(j); draw(); });
    var out = readout(container);
    function draw() {
      var unit = U[k][0], rna = ''; while (rna.length < 36) rna += unit;
      var c = C(), A = newSVG(svgWrap, container, 230, 'A synthetic RNA and the protein chains it codes for in each of three reading frames'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, n = narrow ? 24 : 36, cw = (W - 100) / n, L = 90, res = [];
      txt(svg, L - 10, 40, 'RNA', { anchor: 'end', size: fs(11), fill: c.ink2, weight: 700 });
      for (var i = 0; i < n; i++) txt(svg, L + (i + 0.5) * cw, 40, rna[i], { size: fs(narrow ? 10 : 12), fill: c.ink, weight: 600 });
      for (var f = 0; f < 3; f++) {
        var y = 90 + f * 46, aas = [];
        txt(svg, L - 10, y + 5, 'frame ' + (f + 1), { anchor: 'end', size: fs(10), fill: c.muted });
        for (var j = f; j + 3 <= n; j += 3) {
          var cod = rna.substr(j, 3), a = GCODE[cod], cls = aaClass(a), col = cls === 'stop' ? RED : cls === 'hydrophobic' ? AMBER : cls === 'polar' ? GREEN : cls === 'positive' ? BLUE : PURPLE;
          el('rect', { x: L + j * cw + 1, y: y - 14, width: 3 * cw - 2, height: 26, rx: 4, fill: col, 'fill-opacity': 0.75 }, svg);
          txt(svg, L + (j + 1.5) * cw, y + 4, narrow ? a : AA3[a][0], { size: fs(10), fill: '#fff', weight: 700 }); aas.push(a);
        }
        res.push(aas);
      }
      var desc = res.map(function (r, f) { var s = {}; r.forEach(function (a) { s[a] = 1; }); var ks = Object.keys(s); return 'frame ' + (f + 1) + ': ' + (ks.indexOf('*') >= 0 ? 'stops early' : ks.length === 1 ? 'all ' + AA3[ks[0]][1] : ks.map(function (a) { return AA3[a][1]; }).join('–') + ' repeating'); });
      out.innerHTML = '<strong>' + U[k][1] + '.</strong> ' + desc.join('; ') + '. ' +
        (k === 0 ? 'This is what Nirenberg and Matthaei saw in 1961: UUU codes for phenylalanine.' : unit.length === 2 ? 'A two-base repeat read in threes gives alternating amino acids, which shows the code is read in triplets.' : unit.length === 3 ? 'A three-base repeat gives a different single amino acid in each frame.' : unit.length === 4 ? 'A four-base repeat gives a four-amino-acid pattern, here Tyr–Leu–Ser–Ile, the same in every frame, confirming non-overlapping triplets.' : '') +
        NOTE + 'A cell extract will build protein from any RNA added to it, starting anywhere, so all three reading frames appear. Colours: amber water-avoiding, green polar, blue positive, purple negative, red stop.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the genetic code table
     ----------------------------------------------------------------------- */
  FIG['fig-lm6-code'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var B = 'UCAG', sel = 'AUG';
    var svgWrap = div('', container), out = readout(container);
    function col(a) { var cls = aaClass(a); return cls === 'stop' ? RED : cls === 'hydrophobic' ? AMBER : cls === 'polar' ? GREEN : cls === 'positive' ? BLUE : PURPLE; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 400, 'The genetic code: a table of all 64 codons and the amino acids they specify'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, L = narrow ? 22 : 60, T = 30, cw = (W - L - (narrow ? 4 : 60)) / 4, rh = 21, a = GCODE[sel];
      for (var j = 0; j < 4; j++) txt(svg, L + (j + 0.5) * cw, T - 10, (narrow ? '' : 'second base ') + B[j], { size: fs(11), fill: c.ink2, weight: 700 });
      for (var i = 0; i < 4; i++) {
        txt(svg, L - 8, T + (i * 4 + 2) * (rh + 0) + i * 6, B[i], { anchor: 'end', size: fs(13), fill: c.ink2, weight: 700 });
        for (j = 0; j < 4; j++) for (var k = 0; k < 4; k++) {
          var cod = B[i] + B[j] + B[k], aa = GCODE[cod], x = L + j * cw, y = T + (i * 4 + k) * rh + i * 6, same = aa === a, me = cod === sel;
          var g = el('g', { tabindex: 0, role: 'button', 'aria-label': cod + ' ' + AA3[aa][1] }, svg); g.style.cursor = 'pointer';
          el('rect', { x: x + 1, y: y, width: cw - 2, height: rh - 2, rx: 3, fill: col(aa), 'fill-opacity': same ? 0.85 : 0.18, stroke: me ? c.ink : 'none', 'stroke-width': 2 }, g);
          txt(g, x + 8, y + rh - 7, cod, { anchor: 'start', size: fs(10), fill: same ? '#fff' : c.ink2, weight: 600 });
          txt(g, x + cw - 8, y + rh - 7, cod === 'AUG' ? 'Met*' : AA3[aa][0], { anchor: 'end', size: fs(10), fill: same ? '#fff' : c.ink2 });
          (function (cd) { keyClick(g, function () { sel = cd; draw(); }); })(cod);
        }
      }
      if (!narrow) txt(svg, 14, T + 180, 'first base', { size: fs(10), fill: c.muted }).setAttribute('transform', 'rotate(-90 14 ' + (T + 180) + ')');
      var syn = Object.keys(GCODE).filter(function (q) { return GCODE[q] === a; });
      out.innerHTML = '<strong>' + sel + '</strong> codes for <strong>' + AA3[a][1] + '</strong>' + (sel === 'AUG' ? ', and is also the usual <strong>start</strong> codon' : '') + '. ' + (a === '*' ? 'The three stop codons end the protein.' : syn.length === 1 ? 'It is the only codon for this amino acid.' : 'So do ' + (syn.length - 1) + ' other codon' + (syn.length > 2 ? 's' : '') + ': ' + syn.filter(function (q) { return q !== sel; }).join(', ') + '.') + ' Tap any codon.' +
        NOTE + '64 codons for 20 amino acids plus stop: most amino acids have several codons, which usually differ only in the third base. Colours as before: amber water-avoiding, green polar, blue positive, purple negative, red stop.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: from gene to protein, and mutations
     ----------------------------------------------------------------------- */
  FIG['fig-lm6-tl'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S0 = 'ATGGCTTGGAAAGAGCTGTTCGGACACTACCGTTGA', mi = 0;
    var MUT = [
      ['Original gene', S0, -1],
      ['Silent change', S0.slice(0, 5) + 'C' + S0.slice(6), 5],
      ['Missense (GAG → GTG)', S0.slice(0, 13) + 'T' + S0.slice(14), 13],
      ['Nonsense (AAA → TAA)', S0.slice(0, 9) + 'T' + S0.slice(10), 9],
      ['Insert one base', S0.slice(0, 7) + 'A' + S0.slice(7), 7],
      ['Insert three bases', S0.slice(0, 18) + 'GGC' + S0.slice(18), 18]
    ];
    var svgWrap = div('', container);
    var act = buttons(container, MUT.map(function (q) { return q[0]; }), function (k) { mi = k; act(k); draw(); });
    var out = readout(container);
    function translate(d) { var r = d.replace(/T/g, 'U'), p = []; for (var i = 0; i + 3 <= r.length; i += 3) { var a = GCODE[r.substr(i, 3)]; p.push([r.substr(i, 3), a, i]); if (a === '*') break; } return p; }
    function draw() {
      var d = MUT[mi][1], P = translate(d), P0 = translate(S0), pos = MUT[mi][2], ins = mi >= 4 ? (mi === 4 ? 1 : 3) : 0;
      var c = C(), W0 = svgWrap.clientWidth || 700, per = W0 < 560 ? 5 : 13, rows = Math.ceil(P.length / per);
      var A = newSVG(svgWrap, container, 30 + rows * 110, 'A gene, its messenger RNA and the protein it codes for, with a chosen mutation highlighted'), svg = A.svg, fs = A.fs, W = A.W;
      var L = W < 560 ? 44 : 70, cw = (W - L - 10) / per;
      for (var r = 0; r < rows; r++) { var y0 = 20 + r * 110; txt(svg, L - 8, y0 + 18, 'DNA', { anchor: 'end', size: fs(9), fill: c.muted }); txt(svg, L - 8, y0 + 44, 'mRNA', { anchor: 'end', size: fs(9), fill: c.muted }); txt(svg, L - 8, y0 + 82, 'protein', { anchor: 'end', size: fs(9), fill: c.muted }); }
      P.forEach(function (q, k) {
        var r = Math.floor(k / per), x = L + (k % per) * cw, y0 = 20 + r * 110, cod = q[0], a = q[1], i0 = q[2];
        var changed = !P0[k] || P0[k][1] !== a, hit = pos >= 0 && pos >= i0 - (ins ? 3 : 0) && pos < i0 + 3;
        for (var j = 0; j < 3; j++) { var gi = i0 + j, mod = pos >= 0 && ((ins && gi >= pos && gi < pos + ins) || (!ins && gi === pos)); txt(svg, x + cw * (0.22 + 0.28 * j), y0 + 18, d[gi], { size: fs(10), fill: mod ? RED : c.muted, weight: mod ? 800 : 400 }); txt(svg, x + cw * (0.22 + 0.28 * j), y0 + 44, cod[j], { size: fs(11), fill: mod ? RED : c.ink, weight: mod ? 800 : 600 }); }
        el('rect', { x: x + 2, y: y0 + 26, width: cw - 4, height: 26, rx: 4, fill: 'none', stroke: c.border }, svg);
        var cl = aaClass(a), colr = cl === 'stop' ? RED : cl === 'hydrophobic' ? AMBER : cl === 'polar' ? GREEN : cl === 'positive' ? BLUE : PURPLE;
        el('circle', { cx: x + cw / 2, cy: y0 + 78, r: Math.min(17, cw * 0.38), fill: colr, 'fill-opacity': 0.8, stroke: changed ? c.ink : 'none', 'stroke-width': 2.5 }, svg);
        txt(svg, x + cw / 2, y0 + 82, AA3[a][0], { size: fs(9), fill: '#fff', weight: 700 });
      });
      var seq = P.map(function (q) { return q[1]; }).join(''), seq0 = P0.map(function (q) { return q[1]; }).join('');
      var MSG = ['The gene is copied into messenger RNA (T becomes U), and the ribosome reads it three bases at a time from the start codon AUG to a stop codon, adding one amino acid per codon.',
        'The third base of a codon changes, but GCU and GCC both code for alanine: the protein is unchanged.',
        'One base changes and one amino acid with it: glutamic acid becomes valine. The same change at position 6 of the haemoglobin β chain causes sickle-cell disease.',
        'A codon becomes a stop signal and the protein is cut short, usually ruining it.',
        'Adding one base shifts the reading frame: every codon after it is misread, and a stop codon soon appears by chance.',
        'Adding three bases inserts one extra amino acid but keeps the frame, so the rest of the protein is intact.'];
      out.innerHTML = '<strong>' + MUT[mi][0] + '.</strong> ' + MSG[mi] + ' Protein: <strong>' + seq.replace('*', '') + '</strong> (' + seq.replace('*', '').length + ' amino acids' + (mi ? ', original ' + seq0.replace('*', '').length : '') + ').' +
        NOTE + 'A short synthetic gene. Changed bases are red; changed amino acids are outlined. Real genes code for hundreds of amino acids.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: how many copies?
     ----------------------------------------------------------------------- */
  FIG['fig-lm6-copies'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var km = 6, hm = 10, kp = 600, hp = 10;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm6-cp-a', label: 'mRNAs made per hour', min: 0.5, max: 60, step: 0.5, value: km, unit: '', onChange: function (v) { km = v; draw(); } });
    FIG.slider(ctr, { id: 'lm6-cp-b', label: 'mRNA half-life', min: 2, max: 120, step: 1, value: hm, unit: ' min', onChange: function (v) { hm = v; draw(); } });
    FIG.slider(ctr, { id: 'lm6-cp-c', label: 'Proteins made per mRNA per hour', min: 10, max: 2000, step: 10, value: kp, unit: '', onChange: function (v) { kp = v; draw(); } });
    FIG.slider(ctr, { id: 'lm6-cp-d', label: 'Protein half-life', min: 0.5, max: 48, step: 0.5, value: hp, unit: ' h', onChange: function (v) { hp = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm6-cp-a', sg(km, 1)); setVal(container, 'lm6-cp-b', hm + ' min'); setVal(container, 'lm6-cp-c', kp); setVal(container, 'lm6-cp-d', sg(hp, 1) + ' h');
      var gm = Math.LN2 / (hm / 60), gp = Math.LN2 / hp, ms = km / gm, ps = kp * ms / gp;
      function m(t) { return ms * (1 - Math.exp(-gm * t)); }
      function p(t) { return Math.abs(gm - gp) < 1e-6 ? ps * (1 - Math.exp(-gp * t) - gp * t * Math.exp(-gp * t)) : ps * (1 - (gm * Math.exp(-gp * t) - gp * Math.exp(-gm * t)) / (gm - gp)); }
      var c = C(), A = newSVG(svgWrap, container, 260, 'Number of mRNA and protein molecules rising over time after a gene is switched on'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, Tm = Math.max(12, Math.min(96, 5 * hp));
      var o1 = narrow ? { L: 40, R: W / 2 - 6, T: 24, B: 210 } : { L: 56, R: W / 2 - 24, T: 24, B: 210 }, o2 = narrow ? { L: W / 2 + 36, R: W - 8, T: 24, B: 210 } : { L: W / 2 + 60, R: W - 14, T: 24, B: 210 };
      function nice(v) { var e = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / e) * e; }
      Object.assign(o1, { x0: 0, x1: Tm, y0: 0, y1: nice(ms * 1.15), xl: 'hours', yl: '' });
      Object.assign(o2, { x0: 0, x1: Tm, y0: 0, y1: nice(ps * 1.15), xl: 'hours', yl: '' });
      var a1 = plotAxes(svg, c, fs, o1), a2 = plotAxes(svg, c, fs, o2);
      fplot(svg, a1, o1, m, { stroke: TEAL, 'stroke-width': 2.4 }); fplot(svg, a2, o2, p, { stroke: PURPLE, 'stroke-width': 2.4 });
      el('line', { x1: o1.L, y1: a1.Y(ms), x2: o1.R, y2: a1.Y(ms), stroke: TEAL, 'stroke-dasharray': '4 4', opacity: 0.6 }, svg); el('line', { x1: o2.L, y1: a2.Y(ps), x2: o2.R, y2: a2.Y(ps), stroke: PURPLE, 'stroke-dasharray': '4 4', opacity: 0.6 }, svg);
      txt(svg, (o1.L + o1.R) / 2, 14, 'mRNA molecules', { size: fs(10), fill: TEAL, weight: 600 }); txt(svg, (o2.L + o2.R) / 2, 14, 'protein molecules', { size: fs(10), fill: PURPLE, weight: 600 });
      var t90 = 0; for (var t = 0; t < 500; t += 0.05) if (p(t) >= 0.9 * ps) { t90 = t; break; }
      out.innerHTML = 'Steady state: about <strong>' + sg(ms, ms < 10 ? 1 : 0) + ' mRNAs</strong> and <strong>' + Math.round(ps).toLocaleString('en-GB') + ' protein molecules</strong> per cell. Each mRNA lasts on average ' + sg(hm / Math.LN2, 2) + ' min and makes about ' + Math.round(kp * hm / 60 / Math.LN2) + ' proteins before it is destroyed. Protein reaches 90% of its final level after about <strong>' + sg(t90, 2) + ' hours</strong>, set mostly by the protein’s own lifetime.' +
        NOTE + 'Production at a constant rate balanced by decay: copies = rate × average lifetime (half-life ÷ ln 2). Typical values in human cells: a few to tens of mRNAs and thousands to millions of proteins per gene. Illustrative numbers.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The central dogma describes information flowing…', options: ['Protein → RNA → DNA', 'DNA → RNA → protein', 'RNA → DNA → protein', 'Protein → DNA'], answer: 1, explanation: 'Crick, 1958.' },
      { question: 'Beadle and Tatum concluded that…', options: ['Each gene controls one enzyme', 'Genes are proteins', 'DNA is a helix', 'RNA makes DNA'], answer: 0, explanation: 'From bread-mould mutants.' },
      { question: 'The genetic code is read in groups of…', options: ['One base', 'Two bases', 'Three bases', 'Four bases'], answer: 2, explanation: 'Codons are triplets.' },
      { question: 'Nirenberg and Matthaei found that UUU codes for…', options: ['Leucine', 'Phenylalanine', 'Methionine', 'A stop signal'], answer: 1, explanation: 'Poly-U gave poly-phenylalanine.' },
      { question: 'How many codons are there?', options: ['20', '61', '64', '100'], answer: 2, explanation: '4 × 4 × 4.' },
      { question: 'AUG is…', options: ['A stop codon', 'The usual start codon, coding for methionine', 'Not used', 'Read only in bacteria'], answer: 1, explanation: 'It starts most proteins.' },
      { question: 'Inserting one base into a gene usually…', options: ['Has no effect', 'Shifts the reading frame and garbles the protein', 'Changes one amino acid', 'Adds one amino acid'], answer: 1, explanation: 'A frameshift.' },
      { question: 'Sickle-cell disease is caused by…', options: ['A missing gene', 'One amino-acid change in haemoglobin', 'A virus', 'Extra chromosomes'], answer: 1, explanation: 'Glutamic acid to valine.' },
      { question: 'Introns are…', options: ['Parts of RNA spliced out before translation', 'Start codons', 'Ribosome parts', 'Proteins'], answer: 0, explanation: 'Found in 1977.' },
      { question: 'The core reaction of the ribosome, joining amino acids, is catalysed by…', options: ['Protein', 'RNA', 'DNA', 'ATP'], answer: 1, explanation: 'The ribosome is a ribozyme.' }
    ]);
  };
})();
