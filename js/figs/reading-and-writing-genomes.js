/* ==========================================================================
   RNLearn — Life’s Machinery | Reading and Writing Genomes, Part 12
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
  var SER_PART = 12;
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
    { name: 'Cutting and copying', color: '#16a34a' },
    { name: 'Reading genomes', color: '#d97706' },
    { name: 'Writing genomes', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1970', icon: '✂️', era: 0, sec: 3, title: 'Molecular scissors', text: 'Hamilton Smith purifies a bacterial restriction enzyme that cuts DNA at a specific sequence.' },
    { year: '1973', icon: '🧩', era: 0, sec: 3, title: 'Recombinant DNA', text: 'Stanley Cohen, Herbert Boyer and colleagues join DNA from different sources and grow it in bacteria.' },
    { year: '1977', icon: '📜', era: 1, sec: 5, title: 'Sanger sequencing', text: 'Frederick Sanger’s chain-termination method makes reading DNA routine.' },
    { year: '1985', icon: '🔥', era: 0, sec: 4, title: 'PCR', text: 'Kary Mullis’s polymerase chain reaction copies a chosen stretch of DNA billions of times in a few hours.' },
    { year: '1995', icon: '🦠', era: 1, sec: 6, title: 'A whole genome', text: 'The first genome of a free-living organism, the bacterium Haemophilus influenzae, is sequenced by the shotgun method.' },
    { year: '2001', icon: '🧑', era: 1, sec: 6, title: 'The human genome', text: 'Draft sequences of the human genome are published, after a decade and about three billion dollars.' },
    { year: '2012', icon: '🎯', era: 2, sec: 7, title: 'CRISPR–Cas9', text: 'Martin Jinek, Emmanuelle Charpentier, Jennifer Doudna and colleagues show that Cas9 can be programmed with RNA to cut any chosen DNA sequence.' },
    { year: '2022', icon: '🏁', era: 1, sec: 6, title: 'Telomere to telomere', text: 'The first truly complete human genome sequence, gap-free from end to end, is published.' }
  ];
  FIG['fig-lm12-timeline'] = function (figEl) {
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

  function sup12(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }

  /* -----------------------------------------------------------------------
     Figure: PCR
     ----------------------------------------------------------------------- */
  FIG['fig-lm12-pcr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var l0 = 2, eff = 0.95;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm12-pc-n', label: 'Starting copies', min: 0, max: 7, step: 0.1, value: l0, unit: '', onChange: function (v) { l0 = v; draw(); } });
    FIG.slider(ctr, { id: 'lm12-pc-e', label: 'Efficiency per cycle', min: 0.5, max: 1, step: 0.01, value: eff, unit: '', onChange: function (v) { eff = v; draw(); } });
    var out = readout(container);
    var K = 1e12, TH = 1e10;
    function run(n0) { var n = n0, P = [[0, n]], ct = null; for (var k = 1; k <= 45; k++) { var prev = n; n = n * (1 + eff * (1 - n / K)); P.push([k, n]); if (ct === null && n >= TH) ct = k - 1 + Math.log(TH / prev) / Math.log(n / prev); } return { P: P, ct: ct }; }
    function draw() {
      var n0 = Math.round(Math.pow(10, l0)); setVal(container, 'lm12-pc-n', n0.toLocaleString('en-GB')); setVal(container, 'lm12-pc-e', Math.round(eff * 100) + '%');
      var r = run(n0), r10 = run(n0 * 10), c = C(), A = newSVG(svgWrap, container, 260, 'Number of DNA copies against PCR cycle on a logarithmic scale, with a detection threshold'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 220, x0: 0, x1: 45, y0: 0, y1: 13, xl: 'cycle', yl: 'copies', yt: [[0, '1'], [3, '10³'], [6, '10⁶'], [9, '10⁹'], [12, '10¹²']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(10), x2: o.R, y2: ax.Y(10), stroke: RED, 'stroke-dasharray': '5 4' }, svg); txt(svg, o.R - 4, ax.Y(10) - 5, 'detection threshold', { size: fs(9), fill: RED, anchor: 'end' });
      if (n0 * 10 <= 1e7) poly(svg, r10.P.map(function (p) { return [p[0], Math.log10(p[1])]; }), ax.X, ax.Y, { fill: 'none', stroke: c.faint, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });
      poly(svg, r.P.map(function (p) { return [p[0], Math.log10(p[1])]; }), ax.X, ax.Y, { fill: 'none', stroke: PURPLE, 'stroke-width': 2.6 });
      if (r.ct) el('circle', { cx: ax.X(r.ct), cy: ax.Y(10), r: 5, fill: PURPLE }, svg);
      var dct = r.ct && r10.ct ? r.ct - r10.ct : null;
      out.innerHTML = 'Starting from ' + n0.toLocaleString('en-GB') + ' cop' + (n0 === 1 ? 'y' : 'ies') + ', the signal crosses the threshold at cycle <strong>' + (r.ct ? sg(r.ct, 3) : 'never (within 45)') + '</strong>. ' + (dct ? 'Ten times more template (dashed) crosses ' + sg(dct, 2) + ' cycles earlier, which is how real-time PCR measures how much DNA or RNA was present. ' : '') + 'Perfect doubling for 30 cycles multiplies by 2³⁰ ≈ 10⁹.' +
        NOTE + 'Each cycle: heat to separate the strands (about 95 °C), cool so short primers bind on either side of the target, then let a heat-stable polymerase copy it. Growth slows at high copy numbers as reagents run out. Illustrative model.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Sanger sequencing
     ----------------------------------------------------------------------- */
  FIG['fig-lm12-sanger'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SEQ = 'GATCCTAGGCATTACGTCAGTCCAG', f = 0.06, gel = true;
    var COL = { A: GREEN, C: BLUE, G: AMBER, T: RED };
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm12-sa-f', label: 'Share of chain-stopping nucleotides', min: 0.01, max: 0.3, step: 0.005, value: f, unit: '', onChange: function (v) { f = v; draw(); } });
    var act = buttons(container, ['Gel, four lanes (1977)', 'Capillary, four colours'], function (k) { gel = k === 0; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm12-sa-f', sg(100 * f, 2) + '%');
      var c = C(), L = SEQ.length, A = newSVG(svgWrap, container, gel ? 330 : 220, 'Sanger sequencing read-out as a gel with four lanes or as a four-colour capillary trace'), svg = A.svg, fs = A.fs, W = A.W;
      function I(i) { return Math.pow(1 - f, i); }
      var Imax = I(0), minI = I(L - 1) / Imax;
      if (gel) {
        var lw = Math.min(70, (W - 120) / 4), x0 = (W - 4 * lw) / 2, y0 = 30, y1 = 310;
        'ACGT'.split('').forEach(function (b, j) { txt(svg, x0 + (j + 0.5) * lw, 20, b, { size: fs(12), fill: COL[b], weight: 700 }); el('rect', { x: x0 + j * lw + 4, y: y0, width: lw - 8, height: y1 - y0, fill: c.faint, 'fill-opacity': 0.15 }, svg); });
        for (var i = 0; i < L; i++) { var b = SEQ[i], j = 'ACGT'.indexOf(b), y = y1 - 8 - (y1 - y0 - 16) * Math.log(i + 2) / Math.log(L + 1); el('rect', { x: x0 + j * lw + 8, y: y - 3, width: lw - 16, height: 6, rx: 2, fill: COL[b], 'fill-opacity': Math.max(0.08, I(i) / Imax) }, svg); }
        txt(svg, x0 - 10, y1 - 6, 'short', { size: fs(9), fill: c.muted, anchor: 'end' }); txt(svg, x0 - 10, y0 + 10, 'long', { size: fs(9), fill: c.muted, anchor: 'end' });
        arrow(svg, x0 + 4 * lw + 18, y1 - 10, x0 + 4 * lw + 18, y0 + 10, c.muted, 1.5, 7); txt(svg, x0 + 4 * lw + 26, (y0 + y1) / 2, 'read upwards', { size: fs(9), fill: c.muted, anchor: 'start' });
      } else {
        var xa = 20, xb = W - 20, yb = 170, sp = (xb - xa) / L;
        'ACGT'.split('').forEach(function (b) { var d = 'M' + xa + ' ' + yb; for (var x = xa; x <= xb; x += 1.5) { var s = 0; for (var i = 0; i < L; i++) if (SEQ[i] === b) { var z = (x - (xa + (i + 0.5) * sp)) / (sp * 0.22); s += Math.exp(-z * z / 2) * I(i) / Imax; } d += ' L' + x + ' ' + (yb - 140 * s); } el('path', { d: d, fill: 'none', stroke: COL[b], 'stroke-width': 1.8 }, svg); });
        for (var i2 = 0; i2 < L; i2++) txt(svg, xa + (i2 + 0.5) * sp, 196, SEQ[i2], { size: fs(W < 560 ? 8 : 11), fill: COL[SEQ[i2]], weight: 700 });
      }
      out.innerHTML = 'Read-out: <strong style="font-family:monospace;letter-spacing:1px">' + SEQ + '</strong>. ' + (minI < 0.05 ? 'With this many chain stoppers the long fragments are faint: reads end early.' : f < 0.02 ? 'Very few stoppers: long fragments are well represented, but short ones are faint.' : 'Signal is still usable at the far end.') +
        NOTE + 'Copying a template in the presence of a few chain-terminating nucleotides (ddNTPs) makes fragments that stop at every position; each one’s length and final base give the sequence. Sanger used four reactions and four gel lanes; modern machines use four fluorescent colours in one capillary, reading about 800 bases. Synthetic sequence.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: shotgun coverage
     ----------------------------------------------------------------------- */
  FIG['fig-lm12-cov'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cv = 2, seed = 1, Lr = 0.025;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm12-cv-c', label: 'Coverage (bases read ÷ genome size)', min: 0.25, max: 10, step: 0.25, value: cv, unit: '×', onChange: function (v) { cv = v; draw(); } });
    buttons(container, ['New random reads'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm12-cv-c', sg(cv, 2) + '×');
      var R = rng(900 + seed), N = Math.round(cv / Lr), reads = [];
      for (var i = 0; i < N; i++) reads.push(R() * (1 - Lr)); reads.sort(function (a, b) { return a - b; });
      var rows = [], rowOf = []; reads.forEach(function (s) { for (var k = 0; k < rows.length; k++) if (rows[k] < s - 0.002) { rows[k] = s + Lr; rowOf.push(k); return; } rows.push(s + Lr); rowOf.push(rows.length - 1); });
      var c = C(), A = newSVG(svgWrap, container, 250, 'Random sequencing reads laid along a genome, with uncovered gaps highlighted'), svg = A.svg, fs = A.fs, W = A.W;
      var xa = 20, xb = W - 20, gy = 200, rh = Math.min(10, 160 / Math.max(1, rows.length)), X = function (v) { return xa + (xb - xa) * v; };
      reads.forEach(function (s, i) { el('rect', { x: X(s), y: gy - 12 - (rowOf[i] + 1) * rh, width: Math.max(1, X(s + Lr) - X(s) - 0.5), height: Math.max(1, rh - 1.5), fill: BLUE, 'fill-opacity': 0.7 }, svg); });
      el('rect', { x: xa, y: gy - 4, width: xb - xa, height: 8, fill: GREEN }, svg);
      var cov = 0, end = 0, gaps = 0, contigs = 0, inC = false;
      var segs = []; reads.forEach(function (s) { if (s > end) { if (end > 0 || s > 0) segs.push([end, s]); contigs++; } end = Math.max(end, s + Lr); }); if (end < 1) segs.push([end, 1]);
      segs.forEach(function (g) { if (g[1] - g[0] > 0) { gaps++; el('rect', { x: X(g[0]), y: gy - 6, width: Math.max(1.5, X(g[1]) - X(g[0])), height: 12, fill: RED }, svg); cov += g[1] - g[0]; } });
      txt(svg, (xa + xb) / 2, gy + 26, 'genome (red: never read)', { size: fs(10), fill: c.muted });
      var exp = Math.exp(-cv);
      out.innerHTML = N + ' random reads. Unread: <strong>' + sg(100 * cov, 2) + '%</strong> of the genome (theory: e<sup>−' + sg(cv, 2) + '</sup> = ' + sg(100 * exp, 2) + '%). Separate islands of overlapping reads (contigs): <strong>' + contigs + '</strong> (theory about ' + Math.round(N * exp) + ' when coverage is high enough to have islands). ' + (cv >= 6 ? 'Genome projects aim for 8× or more so that nearly every base is read several times.' : 'Increase the coverage to close the gaps.') +
        NOTE + 'Lander–Waterman (1988) statistics for reads placed at random: the uncovered fraction is e<sup>−c</sup> for coverage c. Assembly joins overlapping reads; repeated sequences longer than a read make it ambiguous, which is why long-read machines were needed to finish the human genome.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: CRISPR editing a synthetic gene
     ----------------------------------------------------------------------- */
  FIG['fig-lm12-crispr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var WT = 'ATGCCTAAGTTCGACCATATCCTGAAGTGGACCGTTAGCAACGAAAGGTACCTGCAGATCGATTGA', G0 = 25, PAM = 45, CUT = 42;
    var seq = WT, state = 'wt', note = '', R = rng(31);
    var svgWrap = div('', container);
    var act = buttons(container, ['Original gene', 'Cut and let the cell repair it', 'Cut and supply a repair template'], function (k) {
      if (k === 0) { seq = WT; state = 'wt'; }
      else if (k === 1) { var u = R(), ind; if (u < 0.3) ind = -1; else if (u < 0.55) ind = 1; else if (u < 0.7) ind = -2; else if (u < 0.8) ind = -3; else if (u < 0.9) ind = -4; else ind = -7;
        if (ind > 0) { var b = 'ACGT'[Math.floor(R() * 4)]; seq = WT.slice(0, CUT) + b + WT.slice(CUT); note = 'inserted one base (' + b + ')'; } else { var l = Math.floor(R() * (-ind + 1)); seq = WT.slice(0, CUT - l) + WT.slice(CUT - ind - l); note = 'deleted ' + (-ind) + ' base' + (ind < -1 ? 's' : ''); } state = 'nhej'; }
      else { seq = WT.slice(0, 42) + 'GCAAGA' + WT.slice(48); state = 'hdr'; }
      act(k); draw(); });
    var out = readout(container);
    function translate(s) { var p = ''; for (var i = 0; i + 3 <= s.length; i += 3) { var a = GCODE[s.substr(i, 3).replace(/T/g, 'U')] || '?'; p += a; if (a === '*') break; } return p; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 33 : 66, nr = Math.ceil(Math.max(seq.length, WT.length) / per);
      var A = newSVG(svgWrap, container, 70 + nr * 70 + 40, 'A synthetic gene with the CRISPR guide target, PAM and cut site, and the protein it encodes'), svg = A.svg, fs = A.fs, W = A.W;
      var cw = Math.min(13, (W - 30) / per), x0 = (W - cw * per) / 2, prot = translate(seq), wtp = translate(WT);
      for (var i = 0; i < seq.length; i++) {
        var row = Math.floor(i / per), x = x0 + (i % per) * cw, y = 50 + row * 70, inG = state === 'wt' && i >= G0 && i < G0 + 20, inP = state === 'wt' && i >= PAM && i < PAM + 3, cod = Math.floor(i / 3);
        el('rect', { x: x, y: y - 13, width: cw - 0.5, height: 18, fill: inG ? PURPLE : inP ? AMBER : (cod % 2 ? c.faint : c.surface), 'fill-opacity': inG || inP ? 0.35 : 0.25 }, svg);
        txt(svg, x + cw / 2, y, seq[i], { size: fs(narrow ? 8 : 10), fill: c.ink, weight: 600 });
        if (i % 3 === 0) { var aa = prot[cod]; if (aa !== undefined) txt(svg, x + cw * 1.5, y + 22, aa === '*' ? 'stop' : aa, { size: fs(narrow ? 8 : 10), fill: aa === '*' ? RED : aa !== wtp[cod] ? RED : TEAL, weight: 700 }); }
      }
      if (state === 'wt') { var cr = Math.floor(CUT / per), cx = x0 + (CUT % per) * cw; el('line', { x1: cx, y1: 50 + cr * 70 - 22, x2: cx, y2: 50 + cr * 70 + 8, stroke: RED, 'stroke-width': 2 }, svg); txt(svg, cx, 50 + cr * 70 - 26, '✂ cut', { size: fs(10), fill: RED, weight: 700 });
        if (!narrow) txt(svg, x0 + ((G0 + 10) % per) * cw, 50 + Math.floor((G0 + 10) / per) * 70 - 26, '20-base guide match', { size: fs(9), fill: PURPLE }); }
      var yl = 50 + nr * 70 + 10;
      legend(svg, narrow ? [[PURPLE, 'guide'], [AMBER, 'PAM'], [TEAL, 'protein']] : [[PURPLE, 'guide target'], [AMBER, 'PAM (NGG)'], [TEAL, 'protein (one letter per codon)']], x0, yl, fs, c);
      var stopAt = prot.indexOf('*'), full = wtp.length;
      out.innerHTML = state === 'wt' ? 'A synthetic gene. The Cas9 guide RNA matches the 20 purple bases, next to the PAM sequence AGG that Cas9 requires; Cas9 cuts 3 bases before the PAM. Protein: <strong style="font-family:monospace">' + wtp.replace('*', '') + '</strong> (' + (full - 1) + ' amino acids).' :
        state === 'nhej' ? 'The cell rejoined the cut ends imperfectly: it ' + note + '. ' + ((seq.length - WT.length) % 3 !== 0 ? 'That shifts the reading frame, scrambling every codon after the cut' + (stopAt >= 0 && stopAt < full - 1 ? ' and hitting an early stop codon: the protein is now ' + stopAt + ' amino acids instead of ' + (full - 1) + '. The gene is knocked out.' : '.') : 'A multiple of three: one or two amino acids are lost but the frame is kept, so the protein may still work.') + ' Press again for another random repair.' :
        'Supplied with a template, the cell copied a precise change: GAA → GCA turns glutamate (E) into alanine (A), and AGG → AGA keeps arginine but destroys the PAM so Cas9 cannot cut again.';
      out.innerHTML += NOTE + 'Synthetic sequence, not a real gene. Repair by non-homologous end joining is fast but error-prone; template-directed repair is precise but less frequent. About two-thirds of random small insertions or deletions shift the frame.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm12'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Restriction enzymes…', options: ['Cut DNA at specific sequences', 'Copy DNA', 'Make proteins', 'Join amino acids'], answer: 0, explanation: 'Bacterial defences turned into tools.' },
      { question: 'After 30 perfect PCR cycles, one copy becomes about…', options: ['30', '900', 'a million', 'a billion'], answer: 3, explanation: '2³⁰ ≈ 10⁹.' },
      { question: 'PCR needs a polymerase that…', options: ['Survives near-boiling temperatures', 'Works only in the cold', 'Reads proteins', 'Uses RNA only'], answer: 0, explanation: 'Taq polymerase, from a hot-spring bacterium.' },
      { question: 'In real-time PCR, more starting template means the threshold is crossed…', options: ['Later', 'Earlier', 'At the same cycle', 'Never'], answer: 1, explanation: 'About 3.3 cycles earlier per ten-fold.' },
      { question: 'Sanger sequencing uses nucleotides that…', options: ['Stop chain growth', 'Glow in the dark naturally', 'Cut DNA', 'Speed up polymerase'], answer: 0, explanation: 'Dideoxynucleotides lack the 3′ OH.' },
      { question: 'With 5× random coverage, the fraction of a genome never read is about…', options: ['0.7%', '5%', '20%', '50%'], answer: 0, explanation: 'e⁻⁵ ≈ 0.0067.' },
      { question: 'Shotgun assembly is hardest where the genome has…', options: ['Long repeated sequences', 'Many genes', 'High GC content only', 'Introns'], answer: 0, explanation: 'Repeats make overlaps ambiguous.' },
      { question: 'Cas9 is guided to its target by…', options: ['A 20-base RNA', 'A protein antibody', 'A restriction site', 'Light'], answer: 0, explanation: 'Plus an adjacent PAM sequence.' },
      { question: 'A 1-base deletion in a coding sequence usually…', options: ['Shifts the reading frame', 'Has no effect', 'Changes one amino acid', 'Doubles the protein'], answer: 0, explanation: 'Every later codon changes.' },
      { question: 'The first complete, gap-free human genome was published in…', options: ['1990', '2001', '2022', '2030'], answer: 2, explanation: 'The Telomere-to-Telomere consortium.' }
    ]);
  };
})();
