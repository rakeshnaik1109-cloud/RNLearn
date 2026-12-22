/* ==========================================================================
   RNLearn — Life’s Machinery | Cell Division and the Cell Cycle, Part 8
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
  var SER_PART = 8;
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
    { name: 'Seeing division', color: '#16a34a' },
    { name: 'Limits and genes', color: '#d97706' },
    { name: 'The control system', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1882', icon: '🧵', era: 0, sec: 3, title: 'Mitosis', text: 'Walther Flemming stains dividing salamander cells and describes threads in the nucleus, chromosomes, splitting and moving apart. He names the process mitosis.' },
    { year: '1883', icon: '🪱', era: 0, sec: 4, title: 'Halving the chromosomes', text: 'Edouard van Beneden finds that worm eggs and sperm each carry half the chromosomes of body cells: the reduction we now call meiosis.' },
    { year: '1961', icon: '🧫', era: 1, sec: 7, title: 'The Hayflick limit', text: 'Leonard Hayflick and Paul Moorhead show that normal human cells in culture divide only about 50 times before stopping.' },
    { year: '1971', icon: '👁️', era: 1, sec: 8, title: 'Two hits', text: 'Alfred Knudson explains the statistics of the eye cancer retinoblastoma: two mutations are needed, and inherited cases are born with one already.' },
    { year: '1974', icon: '🍞', era: 2, sec: 6, title: 'Cell-cycle genes', text: 'Leland Hartwell’s group identifies yeast mutants stuck at particular points in the cell cycle, revealing the genes that drive it.' },
    { year: '1976', icon: '🧬', era: 1, sec: 8, title: 'Oncogenes are our own genes', text: 'Dominique Stehelin, Harold Varmus, J. Michael Bishop and Peter Vogt find that a viral cancer gene comes from a normal gene of healthy cells.' },
    { year: '1983', icon: '🌊', era: 2, sec: 6, title: 'Cyclins', text: 'Tim Hunt’s group discovers proteins in sea-urchin eggs that build up and are destroyed in each division: the cyclins.' },
    { year: '1987', icon: '⚙️', era: 2, sec: 6, title: 'The engine is universal', text: 'Paul Nurse’s group finds that a human gene can replace the yeast cell-cycle gene cdc2: the same engine drives division from yeast to people.' }
  ];
  FIG['fig-lm8-timeline'] = function (figEl) {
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
     Figure: mitosis and meiosis, step by step
     ----------------------------------------------------------------------- */
  FIG['fig-lm8-div'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mei = false, st = 0;
    var MIT = [['Interphase', 'The DNA has been copied, but the chromosomes are still long, thin threads spread through the nucleus.'], ['Prophase', 'Each chromosome condenses into two identical sister chromatids joined at the centromere. The nuclear envelope breaks down.'], ['Metaphase', 'Spindle fibres from the two poles attach to every chromosome and line them up across the middle of the cell.'], ['Anaphase', 'The sister chromatids separate and are pulled to opposite poles.'], ['Telophase', 'A nucleus re-forms around each set, and the cell starts to pinch in two.'], ['Two daughter cells', 'Each daughter has exactly the same four chromosomes as the parent: two copies of each kind, one from each parent (red and blue).']];
    var MEI = [['Interphase', 'The DNA has been copied, as before mitosis.'], ['Prophase I', 'Matching chromosomes from mother and father pair up and swap segments: crossing over.'], ['Metaphase I', 'The pairs line up at the middle. Which side each parent’s copy faces is random for each pair.'], ['Anaphase I', 'The pairs separate: whole chromosomes, each still two chromatids, go to opposite poles.'], ['Telophase I', 'Two cells, each with only one chromosome of each kind, though each is still double.'], ['Metaphase II', 'In each cell the chromosomes line up again.'], ['Four gametes', 'The chromatids separate, giving four cells each with one copy of each chromosome. Thanks to crossing over and random orientation, all four differ.']];
    var svgWrap = div('', container);
    var act = buttons(container, ['Mitosis', 'Meiosis'], function (k) { mei = k === 1; st = 0; act(k); draw(); });
    buttons(container, ['◀ Back', 'Next ▶'], function (k) { var n = (mei ? MEI : MIT).length; st = k ? Math.min(n - 1, st + 1) : Math.max(0, st - 1); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Schematic of cell division showing chromosomes from mother (red) and father (blue)'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 125, Rc = Math.min(110, W * 0.26), s = Rc / 110, L1 = 46 * s, L2 = 28 * s, w = 6 * s;
      function chromatid(x, y, len, ct, cb) { el('rect', { x: x - w / 2, y: y - len / 2, width: w, height: len * 0.6, rx: w / 2, fill: ct }, svg); el('rect', { x: x - w / 2, y: y - len / 2 + len * 0.55, width: w, height: len * 0.45, rx: w / 2, fill: cb }, svg); }
      function dup(x, y, len, a, b) { chromatid(x - w * 0.6, y, len, a[0], a[1]); chromatid(x + w * 0.6, y, len, b[0], b[1]); el('circle', { cx: x, cy: y, r: w * 0.6, fill: c.ink2 }, svg); }
      function cell(x, y, r, nuc) { el('ellipse', { cx: x, cy: y, rx: r, ry: r * 0.85, fill: TEAL, 'fill-opacity': 0.07, stroke: TEAL, 'stroke-width': 2 }, svg); if (nuc) el('circle', { cx: x, cy: y, r: r * 0.55, fill: 'none', stroke: c.faint, 'stroke-dasharray': nuc === 2 ? '4 4' : '' }, svg); }
      function spindle(x, y, r) { [-1, 1].forEach(function (sd) { for (var k = -2; k <= 2; k++) el('line', { x1: x + sd * r * 0.9, y1: y, x2: x, y2: y + k * r * 0.25, stroke: c.faint, 'stroke-width': 1 }, svg); el('circle', { cx: x + sd * r * 0.9, cy: y, r: 4, fill: c.muted }, svg); }); }
      var R = RED, B = BLUE, X = [R, B];
      var CH = mei ? { A1: [[R, R], [R, B]], A2: [[B, R], [B, B]], B1: [[R, R], [R, R]], B2: [[B, B], [B, B]] } : { A1: [[R, R], [R, R]], A2: [[B, B], [B, B]], B1: [[R, R], [R, R]], B2: [[B, B], [B, B]] };
      if (st === 0) { cell(cx, cy, Rc, 1); for (var k = 0; k < 4; k++) { var col = X[k % 2], d = 'M' + (cx - 40 * s) + ' ' + (cy - 30 * s + k * 18 * s); for (var j = 0; j < 8; j++) d += ' q ' + (5 * s) + ' ' + (j % 2 ? 8 : -8) * s + ' ' + (10 * s) + ' 0'; el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 2 }, svg); } }
      else if (!mei) {
        if (st === 1) { cell(cx, cy, Rc, 2); dup(cx - 35 * s, cy - 20 * s, L1, CH.A1[0], CH.A1[1]); dup(cx + 30 * s, cy - 25 * s, L1, CH.A2[0], CH.A2[1]); dup(cx - 20 * s, cy + 40 * s, L2, CH.B1[0], CH.B1[1]); dup(cx + 35 * s, cy + 35 * s, L2, CH.B2[0], CH.B2[1]); }
        if (st === 2) { cell(cx, cy, Rc, 0); spindle(cx, cy, Rc); [[CH.A1, L1, -60], [CH.A2, L1, -20], [CH.B1, L2, 18], [CH.B2, L2, 50]].forEach(function (q) { dup(cx, cy + q[2] * s, q[1], q[0][0], q[0][1]); }); }
        if (st === 3) { cell(cx, cy, Rc, 0); spindle(cx, cy, Rc); [[CH.A1, L1, -60], [CH.A2, L1, -20], [CH.B1, L2, 18], [CH.B2, L2, 50]].forEach(function (q) { chromatid(cx - Rc * 0.5, cy + q[2] * s, q[1], q[0][0][0], q[0][0][1]); chromatid(cx + Rc * 0.5, cy + q[2] * s, q[1], q[0][1][0], q[0][1][1]); }); }
        if (st >= 4) { var sep = st === 4 ? Rc * 0.55 : Rc * 0.85, r2 = st === 4 ? Rc * 0.62 : Rc * 0.6; [-1, 1].forEach(function (sd) { var x = cx + sd * sep; cell(x, cy, r2, 1); [[CH.A1, L1, -16, R], [CH.A2, L1, -6, B], [CH.B1, L2, 4, R], [CH.B2, L2, 12, B]].forEach(function (q, i) { chromatid(x + q[2] * s * 1.2, cy, q[1] * 0.8, q[3], q[3]); }); }); }
      } else {
        if (st === 1) { cell(cx, cy, Rc, 2); dup(cx - 30 * s, cy - 15 * s, L1, CH.A1[0], CH.A1[1]); dup(cx - 30 * s + 3 * w, cy - 15 * s, L1, CH.A2[0], CH.A2[1]); dup(cx + 25 * s, cy + 30 * s, L2, CH.B1[0], CH.B1[1]); dup(cx + 25 * s + 3 * w, cy + 30 * s, L2, CH.B2[0], CH.B2[1]); }
        if (st === 2) { cell(cx, cy, Rc, 0); spindle(cx, cy, Rc); dup(cx - 2 * w, cy - 35 * s, L1, CH.A1[0], CH.A1[1]); dup(cx + 2 * w, cy - 35 * s, L1, CH.A2[0], CH.A2[1]); dup(cx - 2 * w, cy + 35 * s, L2, CH.B2[0], CH.B2[1]); dup(cx + 2 * w, cy + 35 * s, L2, CH.B1[0], CH.B1[1]); }
        if (st === 3) { cell(cx, cy, Rc, 0); spindle(cx, cy, Rc); dup(cx - Rc * 0.5, cy - 35 * s, L1, CH.A1[0], CH.A1[1]); dup(cx + Rc * 0.5, cy - 35 * s, L1, CH.A2[0], CH.A2[1]); dup(cx - Rc * 0.5, cy + 35 * s, L2, CH.B2[0], CH.B2[1]); dup(cx + Rc * 0.5, cy + 35 * s, L2, CH.B1[0], CH.B1[1]); }
        if (st === 4 || st === 5) { [[-1, CH.A1, CH.B2], [1, CH.A2, CH.B1]].forEach(function (q) { var x = cx + q[0] * Rc * 0.85; cell(x, cy, Rc * 0.6, st === 4 ? 1 : 0); if (st === 5) spindle(x, cy, Rc * 0.6); dup(st === 4 ? x - 12 * s : x, cy - 22 * s, L1 * 0.9, q[1][0], q[1][1]); dup(st === 4 ? x + 12 * s : x, cy + 26 * s, L2 * 0.9, q[2][0], q[2][1]); }); }
        if (st === 6) { var G = [[CH.A1[0], CH.B2[0]], [CH.A1[1], CH.B2[1]], [CH.A2[0], CH.B1[0]], [CH.A2[1], CH.B1[1]]]; G.forEach(function (g, i) { var x = cx + (i - 1.5) * Math.min(W / 4.3, Rc * 0.95); cell(x, cy, Math.min(W / 9.5, Rc * 0.42), 1); chromatid(x - 7 * s, cy, L1 * 0.8, g[0][0], g[0][1]); chromatid(x + 7 * s, cy, L2 * 0.8, g[1][0], g[1][1]); }); }
      }
      var S = (mei ? MEI : MIT)[st];
      txt(svg, W / 2, 250, (mei ? 'Meiosis' : 'Mitosis') + ', step ' + (st + 1) + ' of ' + (mei ? MEI : MIT).length + ': ' + S[0], { size: fs(11), fill: c.ink2, weight: 700 });
      out.innerHTML = '<strong>' + S[0] + '.</strong> ' + S[1] + NOTE + 'A cell with two kinds of chromosome (long and short), one copy of each from each parent: red from the mother, blue from the father. Humans have 23 kinds. Schematic.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the cell cycle clock
     ----------------------------------------------------------------------- */
  FIG['fig-lm8-cycle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 5, PH = [['G1', 11, GREEN, 'Growth phase 1: the cell grows and does its job. At the G1 checkpoint it decides whether to commit to dividing, checking size, nutrients, growth signals and DNA damage.'], ['S', 8, BLUE, 'Synthesis: every chromosome is copied exactly once.'], ['G2', 4, AMBER, 'Growth phase 2: the cell checks that copying is complete and undamaged before entering mitosis.'], ['M', 1, RED, 'Mitosis and cytokinesis. A checkpoint stops anaphase until every chromosome is attached to the spindle.']];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm8-cy-t', label: 'Time since the last division', min: 0, max: 24, step: 0.1, value: t, unit: ' h', onChange: function (v) { t = v; draw(); } });
    var out = readout(container);
    function dna(h) { return h < 11 ? 2 : h < 19 ? 2 + 2 * (h - 11) / 8 : h < 23.5 ? 4 : 2; }
    function draw() {
      setVal(container, 'lm8-cy-t', sg(t, 1) + ' h');
      var c = C(), A = newSVG(svgWrap, container, 250, 'The cell cycle as a clock with four phases, and the DNA content of the cell over time'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, R = narrow ? 70 : 95, cx = narrow ? R + 30 : W * 0.25, cy = 125, a0 = -Math.PI / 2, acc = 0, cur = 0;
      PH.forEach(function (p, i) { var s0 = a0 + 2 * Math.PI * acc / 24, s1 = a0 + 2 * Math.PI * (acc + p[1]) / 24, large = p[1] > 12 ? 1 : 0;
        el('path', { d: 'M' + (cx + R * Math.cos(s0)) + ' ' + (cy + R * Math.sin(s0)) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + (cx + R * Math.cos(s1)) + ' ' + (cy + R * Math.sin(s1)), fill: 'none', stroke: p[2], 'stroke-width': 18 }, svg);
        var am = (s0 + s1) / 2; txt(svg, cx + (R + 22) * Math.cos(am), cy + (R + 22) * Math.sin(am) + 4, p[0], { size: fs(12), fill: p[2], weight: 700 });
        if (t >= acc && t < acc + p[1]) cur = i; acc += p[1]; });
      [[11, 'G1'], [23, 'G2/M'], [23.5, 'spindle']].forEach(function (q) { var a = a0 + 2 * Math.PI * q[0] / 24; el('line', { x1: cx + (R - 12) * Math.cos(a), y1: cy + (R - 12) * Math.sin(a), x2: cx + (R + 12) * Math.cos(a), y2: cy + (R + 12) * Math.sin(a), stroke: c.ink, 'stroke-width': 2.5 }, svg); });
      var ah = a0 + 2 * Math.PI * t / 24; el('line', { x1: cx, y1: cy, x2: cx + (R - 22) * Math.cos(ah), y2: cy + (R - 22) * Math.sin(ah), stroke: c.ink, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg); el('circle', { cx: cx, cy: cy, r: 5, fill: c.ink }, svg);
      var o = { L: cx + R + (narrow ? 50 : 110), R: W - 12, T: 20, B: 210, x0: 0, x1: 24, y0: 0, y1: 4.6, xl: 'hours', yl: narrow ? '' : 'DNA content', xt: [[0, '0'], [11, '11'], [19, '19'], [24, '24']], yt: [[2, '2n'], [4, '4n']] };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, dna, { stroke: BLUE, 'stroke-width': 2.4 }, 400);
      el('circle', { cx: ax.X(t), cy: ax.Y(dna(t)), r: 5, fill: RED }, svg);
      var p = PH[cur];
      out.innerHTML = '<strong>' + p[0] + '</strong> (' + p[1] + ' h of a 24 h cycle). ' + p[3] + ' DNA content now: <strong>' + sg(dna(t), 2) + 'n</strong>.' +
        NOTE + 'Typical timings for a human cell dividing once a day; they vary widely. Black ticks mark the main checkpoints. Many cells leave the cycle altogether and rest in a state called G0.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the power of doubling
     ----------------------------------------------------------------------- */
  FIG['fig-lm8-double'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 30, td = 2;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm8-db-n', label: 'Number of doublings', min: 0, max: 50, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    FIG.slider(ctr, { id: 'lm8-db-t', label: 'Doubling time', min: 0.5, max: 100, step: 0.5, value: td, unit: ' days', onChange: function (v) { td = v; draw(); } });
    var out = readout(container);
    var MS = [[1, 'one fertilised egg'], [Math.log2(1e6), 'a million cells: about 1 mm³'], [Math.log2(1e9), 'a billion cells: about 1 cm³, 1 g; a tumour becomes detectable'], [Math.log2(1e12), 'a trillion cells: about 1 kg'], [Math.log2(3e13), 'about the number of cells in a human body']];
    function draw() {
      setVal(container, 'lm8-db-n', n); setVal(container, 'lm8-db-t', sg(td, 1) + ' days');
      var c = C(), A = newSVG(svgWrap, container, 260, 'Number of cells growing by repeated doubling, on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 220, x0: 0, x1: 50, y0: 0, y1: 15, xl: 'doublings', yl: 'cells', yt: [[0, '1'], [3, '10³'], [6, '10⁶'], [9, '10⁹'], [12, '10¹²'], [15, '10¹⁵']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (k) { return k * Math.LN2 / Math.LN10; }, { stroke: PURPLE, 'stroke-width': 2.4 });
      MS.slice(1).forEach(function (m) { el('line', { x1: ax.X(m[0]), y1: o.T, x2: ax.X(m[0]), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 4' }, svg); });
      el('circle', { cx: ax.X(n), cy: ax.Y(n * Math.LN2 / Math.LN10), r: 5, fill: RED }, svg);
      var cells = Math.pow(2, n), near = MS.filter(function (m) { return m[0] <= n + 0.5; }).pop(), days = n * td;
      out.innerHTML = 'After ' + n + ' doublings: <strong>' + (cells < 1e6 ? Math.round(cells).toLocaleString('en-GB') : cells.toExponential(1).replace(/e\+(\d+)/, function (m, d) { return ' × 10' + d.split('').map(function (x) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+x]; }).join(''); })) + '</strong> cells (' + near[1] + '). At one doubling every ' + sg(td, 1) + ' days that takes <strong>' + (days < 365 ? Math.round(days) + ' days' : sg(days / 365, 2) + ' years') + '</strong>. The last ten doublings, from 1 g to 1 kg, take only a third of the time of the first thirty, from one cell to 1 g.' +
        NOTE + 'Simple doubling with no cell death. Real tumours grow more slowly because many cells die or stop dividing; doubling times of months are common.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: cancer needs several hits
     ----------------------------------------------------------------------- */
  FIG['fig-lm8-hits'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 4, lu = -2.2;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm8-ht-k', label: 'Mutations (hits) needed', min: 1, max: 7, step: 1, value: k, unit: '', onChange: function (v) { k = v; draw(); } });
    FIG.slider(ctr, { id: 'lm8-ht-u', label: 'Chance of each hit per year', min: -3, max: -1, step: 0.05, value: lu, unit: '', onChange: function (v) { lu = v; draw(); } });
    var out = readout(container);
    function risk(t, kk) { var u = Math.pow(10, lu); return kk <= 0 ? 1 : Math.pow(1 - Math.exp(-u * t), kk); }
    function draw() {
      var u = Math.pow(10, lu); setVal(container, 'lm8-ht-k', k); setVal(container, 'lm8-ht-u', sg(u * 100, 2) + '%');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Cumulative cancer risk against age for different numbers of required mutations'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 230, x0: 0, x1: 90, y0: -8, y1: 0, xl: 'age (years)', yl: 'chance all hits have occurred', yt: [[-8, '10⁻⁸'], [-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '1%'], [0, '100%']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(cl, ax, o, function (t) { return Math.max(-9, Math.log10(Math.max(1e-12, risk(t, k)))); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 300);
      fplot(cl, ax, o, function (t) { return Math.max(-9, Math.log10(Math.max(1e-12, risk(t, k - 1)))); }, { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 300);
      legend(svg, [[PURPLE, 'all ' + k + ' hits needed'], [RED, 'born with one hit already', '6 4']], o.L + 10, o.T + fs(12), fs, c);
      var r80 = risk(80, k), r40 = risk(40, k);
      out.innerHTML = 'Chance by age 80: <strong>' + (r80 >= 0.001 ? sg(100 * r80, 2) + '%' : r80.toExponential(1)) + '</strong>; by 40: ' + (r40 >= 0.001 ? sg(100 * r40, 2) + '%' : r40.toExponential(1)) + '. Doubling the age multiplies the risk by about <strong>' + sg(r80 / Math.max(r40, 1e-300), 2) + '</strong> (roughly 2<sup>' + k + '</sup> while the risk is small). Inheriting one hit makes cancer far more likely and earlier.' +
        NOTE + 'Illustrative multi-hit model: each of k independent hits arrives at random. Armitage and Doll (1954) noticed that many cancers rise with age as about the fifth or sixth power, suggesting six or seven steps; Knudson’s retinoblastoma needs two. Real hits occur in any of many cells, which this toy model ignores.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Mitosis produces…', options: ['Four different cells', 'Two genetically identical cells', 'One large cell', 'Gametes only'], answer: 1, explanation: 'Each gets a full, identical set.' },
      { question: 'Meiosis produces cells with…', options: ['Twice the chromosomes', 'Half the chromosomes', 'The same chromosomes', 'No chromosomes'], answer: 1, explanation: 'One copy of each kind.' },
      { question: 'Crossing over happens in…', options: ['Mitosis', 'Prophase I of meiosis', 'Interphase', 'Cytokinesis'], answer: 1, explanation: 'Paired chromosomes swap segments.' },
      { question: 'DNA is copied during…', options: ['G1', 'S phase', 'G2', 'M phase'], answer: 1, explanation: 'S for synthesis.' },
      { question: 'Cyclins are proteins that…', options: ['Copy DNA', 'Rise and fall each cycle, driving cell-cycle transitions', 'Make spindles', 'Form membranes'], answer: 1, explanation: 'Discovered by Tim Hunt.' },
      { question: 'Normal human cells in culture divide about…', options: ['5 times', '50 times', '5000 times', 'Forever'], answer: 1, explanation: 'The Hayflick limit.' },
      { question: 'About how many doublings take one cell to a trillion?', options: ['10', '20', '40', '1000'], answer: 2, explanation: '2⁴⁰ ≈ 10¹².' },
      { question: 'An oncogene is…', options: ['A gene that, when overactive, drives cancer', 'A gene that stops cancer', 'A virus', 'A type of chromosome'], answer: 0, explanation: 'Usually a mutated growth-promoting gene.' },
      { question: 'Knudson’s two-hit idea explains why inherited retinoblastoma…', options: ['Never occurs', 'Occurs earlier and often in both eyes', 'Is caused by diet', 'Needs no mutations'], answer: 1, explanation: 'One hit is inherited.' },
      { question: 'Why does cancer risk rise steeply with age?', options: ['Cells need several mutations to accumulate', 'Old cells are bigger', 'Children have no DNA', 'Cancer is infectious'], answer: 0, explanation: 'Multi-stage carcinogenesis.' }
    ]);
  };
})();
