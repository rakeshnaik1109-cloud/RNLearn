/* ==========================================================================
   RNLearn — Life’s Machinery | Mendel and Inheritance, Part 9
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
  var SER_PART = 9;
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
    { name: 'Mendel’s peas', color: '#16a34a' },
    { name: 'Genes on chromosomes', color: '#d97706' },
    { name: 'Genes in populations', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1866', icon: '🫛', era: 0, sec: 3, title: 'Experiments on plant hybrids', text: 'Gregor Mendel publishes eight years of pea crosses showing that traits are passed on as discrete factors in fixed ratios.' },
    { year: '1900', icon: '🔁', era: 0, sec: 4, title: 'Rediscovery', text: 'Hugo de Vries, Carl Correns and Erich von Tschermak independently reach Mendel’s results and find his forgotten paper.' },
    { year: '1902', icon: '🩺', era: 0, sec: 5, title: 'Inborn errors', text: 'Archibald Garrod shows that the disorder alkaptonuria is inherited as a recessive trait, often in children of cousin marriages.' },
    { year: '1903', icon: '🧵', era: 1, sec: 6, title: 'Chromosome theory', text: 'Walter Sutton (and Theodor Boveri) argues that Mendel’s factors are carried on chromosomes, which pair and separate in meiosis just as the factors do.' },
    { year: '1908', icon: '⚖️', era: 2, sec: 8, title: 'Hardy–Weinberg', text: 'G. H. Hardy and Wilhelm Weinberg show that, without other forces, allele frequencies in a population stay constant from generation to generation.' },
    { year: '1910', icon: '🪰', era: 1, sec: 6, title: 'A white-eyed fly', text: 'Thomas Hunt Morgan finds a white-eyed fruit fly whose inheritance follows the X chromosome.' },
    { year: '1913', icon: '🗺️', era: 1, sec: 7, title: 'The first genetic map', text: 'Alfred Sturtevant, a student in Morgan’s lab, uses how often traits are separated to place six genes in order along the X chromosome.' },
    { year: '1918', icon: '📊', era: 2, sec: 9, title: 'Many genes, smooth traits', text: 'Ronald Fisher shows that many Mendelian genes acting together produce smoothly varying traits such as height.' }
  ];
  FIG['fig-lm9-timeline'] = function (figEl) {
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

  function erfc9(x) { var t = 1 / (1 + 0.5 * x), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return y; }
  function chiP(x, df) { if (df === 1) return erfc9(Math.sqrt(x / 2)); if (df === 3) return erfc9(Math.sqrt(x / 2)) + Math.sqrt(2 * x / Math.PI) * Math.exp(-x / 2); return NaN; }

  /* -----------------------------------------------------------------------
     Figure: Mendel's crosses
     ----------------------------------------------------------------------- */
  FIG['fig-lm9-cross'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cross = 0, obs = null, src = '', R = rng(9);
    var CR = [
      { name: 'Rr × Rr', g1: ['R', 'r'], g2: ['R', 'r'] },
      { name: 'Rr × rr', g1: ['R', 'r'], g2: ['r', 'r'] },
      { name: 'RrYy × RrYy', g1: ['RY', 'Ry', 'rY', 'ry'], g2: ['RY', 'Ry', 'rY', 'ry'] }
    ];
    function pheno(gt) { var round = gt.indexOf('R') >= 0, two = gt.length > 2; if (!two) return round ? 0 : 1; var yel = gt.indexOf('Y') >= 0; return round ? (yel ? 0 : 1) : (yel ? 2 : 3); }
    function classes() { return cross < 2 ? [['round', GREEN], ['wrinkled', AMBER]] : [['round yellow', AMBER], ['round green', GREEN], ['wrinkled yellow', RED], ['wrinkled green', TEAL]]; }
    function combine(a, b) { if (a.length === 1) return [a, b].sort().join(''); return [a[0], b[0]].sort().join('') + [a[1], b[1]].sort().join(''); }
    function expected() { var C0 = CR[cross], k = classes().length, e = new Array(k).fill(0); C0.g1.forEach(function (a) { C0.g2.forEach(function (b) { e[pheno(combine(a, b))]++; }); }); var s = e.reduce(function (x, y) { return x + y; }, 0); return e.map(function (v) { return v / s; }); }
    var svgWrap = div('', container);
    var act = buttons(container, CR.map(function (c) { return c.name; }), function (k) { cross = k; obs = null; act(k); draw(); });
    buttons(container, ['Grow 20 plants', 'Grow 500 plants', 'Mendel’s own counts'], function (k) {
      if (k === 2) { obs = cross === 0 ? [5474, 1850] : cross === 2 ? [315, 108, 101, 32] : null; src = obs ? 'Mendel (1866)' : ''; if (!obs) { src = 'none'; } }
      else { var n = k ? 500 : 20, C0 = CR[cross], m = classes().length; obs = new Array(m).fill(0); for (var i = 0; i < n; i++) { var a = C0.g1[Math.floor(R() * C0.g1.length)], b = C0.g2[Math.floor(R() * C0.g2.length)]; obs[pheno(combine(a, b))]++; } src = 'simulated'; }
      draw();
    });
    var out = readout(container);
    function draw() {
      var c = C(), C0 = CR[cross], cl = classes(), E = expected(), narrow = (svgWrap.clientWidth || container.clientWidth || 800) < 560, A = newSVG(svgWrap, container, narrow ? 480 : 300, 'Punnett square for a pea cross and a bar chart of observed against expected offspring'), svg = A.svg, fs = A.fs, W = A.W;
      narrow = W < 560;
      var n1 = C0.g1.length, n2 = C0.g2.length, sq = 230, cw = sq / n1, ch = (sq * (n2 === 2 ? 0.6 : 1)) / n2, x0 = narrow ? 30 : Math.max(30, W / 2 - sq - 40), y0 = 40;
      if (narrow) { cw = Math.min(70, (W - 50) / n1); ch = n1 > 2 ? cw * 0.75 : 44; x0 = (W - cw * n1) / 2 + 8; }
      txt(svg, x0 + cw * n1 / 2, 16, 'gametes from parent 1', { size: fs(9), fill: c.muted });
      C0.g1.forEach(function (a, i) { txt(svg, x0 + (i + 0.5) * cw, 32, a, { size: fs(11), fill: c.ink2, weight: 700 }); });
      C0.g2.forEach(function (b, j) { txt(svg, x0 - 14, y0 + (j + 0.5) * ch + 4, b, { size: fs(11), fill: c.ink2, weight: 700 });
        C0.g1.forEach(function (a, i) { var gt = combine(a, b), p = pheno(gt); el('rect', { x: x0 + i * cw, y: y0 + j * ch, width: cw - 2, height: ch - 2, fill: cl[p][1], 'fill-opacity': 0.3, stroke: cl[p][1] }, svg); txt(svg, x0 + (i + 0.5) * cw, y0 + (j + 0.5) * ch + 4, gt, { size: fs(n1 > 2 ? (narrow ? 7 : 9) : 11), fill: c.ink }); }); });
      var bx0 = narrow ? 14 : W / 2 + 20, bx1 = narrow ? W - 14 : Math.min(W - 20, W / 2 + 320), by0 = narrow ? y0 + n2 * ch + 40 : 30, by1 = narrow ? 440 : 250, k = cl.length, bw = (bx1 - bx0) / k;
      var tot = obs ? obs.reduce(function (a, b) { return a + b; }, 0) : 0, mx = Math.max.apply(null, E.concat(obs ? obs.map(function (v) { return v / tot; }) : [])) * 1.15;
      el('line', { x1: bx0, y1: by1, x2: bx1, y2: by1, stroke: c.faint }, svg);
      cl.forEach(function (q, i) { var x = bx0 + i * bw, h = (by1 - by0) * E[i] / mx;
        el('rect', { x: x + bw * 0.12, y: by1 - h, width: bw * 0.36, height: h, fill: 'none', stroke: q[1], 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg);
        if (obs) { var h2 = (by1 - by0) * obs[i] / tot / mx; el('rect', { x: x + bw * 0.52, y: by1 - h2, width: bw * 0.36, height: h2, fill: q[1], 'fill-opacity': 0.8 }, svg); txt(svg, x + bw * 0.7, by1 - h2 - 4, String(obs[i]), { size: fs(9), fill: c.ink2 }); }
        var words = narrow && k < 4 ? [q[0]] : q[0].split(' '); words.forEach(function (w, wi) { txt(svg, x + bw / 2, by1 + 14 + wi * 12, w, { size: fs(9), fill: c.ink2 }); }); });
      txt(svg, (bx0 + bx1) / 2, by0 - 14, 'dashed: expected, solid: observed', { size: fs(9), fill: c.muted });
      var ratio = cross === 0 ? '3 : 1' : cross === 1 ? '1 : 1' : '9 : 3 : 3 : 1', s;
      if (obs) { var chi = 0; obs.forEach(function (o, i) { var e = E[i] * tot; chi += (o - e) * (o - e) / e; }); var pv = chiP(chi, k - 1);
        s = (src === 'Mendel (1866)' ? '<strong>Mendel’s counts:</strong> ' : '<strong>' + tot + ' simulated plants:</strong> ') + obs.join(' : ') + ' (expected ' + ratio + '). χ² = ' + sg(chi, 2) + ', p = ' + sg(pv, 2) + ': ' + (pv > 0.05 ? 'consistent with the expected ratio.' : 'a surprisingly large deviation.') + (cross === 0 && src.indexOf('Mendel') === 0 ? ' Ratio ' + sg(obs[0] / obs[1], 3) + ' : 1.' : '');
      } else s = src === 'none' ? 'Mendel did not report this exact cross as a single count; grow simulated plants instead.' : 'Expected ratio <strong>' + ratio + '</strong>. Grow some plants, or show Mendel’s own counts.';
      out.innerHTML = s + NOTE + 'R (round) is dominant over r (wrinkled); Y (yellow) over y (green). Each parent passes on one copy of each gene, chosen at random. ' + (cross === 1 ? 'Crossing with a recessive parent (a test cross) reveals the hidden r.' : '') + '</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: linkage and crossing over
     ----------------------------------------------------------------------- */
  FIG['fig-lm9-link'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 20, R = rng(13), seed = 0;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm9-lk-d', label: 'Distance between the genes', min: 0, max: 150, step: 1, value: d, unit: ' cM', onChange: function (v) { d = v; draw(); } });
    buttons(container, ['New sample of gametes'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm9-lk-d', d + ' cM');
      R = rng(13 + seed);
      var c = C(), A = newSVG(svgWrap, container, 300, 'Chromatids from meioses showing crossovers between two genes, and recombination fraction against map distance'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var n = 12, lx0 = 20, lx1 = narrow ? W - 20 : W * 0.5, rows = [], rec = 0, gA = 0.2, gB = 0.2 + 0.6 * Math.min(1, d / 150);
      for (var i = 0; i < n; i++) { var lam = d / 100 * 1.0, k = 0, L = Math.exp(-lam), p = 1; do { k++; p *= R(); } while (p > L); k--; var pts = []; for (var j = 0; j < k; j++) pts.push(gA + R() * (gB - gA)); pts.sort(); rows.push(pts); if (k % 2) rec++; }
      var rh = narrow ? 11 : 14, ty = 34;
      txt(svg, (lx0 + lx1) / 2, 16, 'a sample of ' + n + ' chromatids', { size: fs(10), fill: c.muted });
      rows.forEach(function (pts, i) { var y = ty + i * rh, xs = [0].concat(pts).concat([1]); for (var j = 0; j < xs.length - 1; j++) el('line', { x1: lx0 + xs[j] * (lx1 - lx0), y1: y, x2: lx0 + xs[j + 1] * (lx1 - lx0), y2: y, stroke: j % 2 ? BLUE : RED, 'stroke-width': rh * 0.45, 'stroke-linecap': 'round' }, svg); if (pts.length % 2) txt(svg, lx1 + 10, y + 4, 'R', { size: fs(9), fill: PURPLE, weight: 700, anchor: 'start' }); });
      [[gA, 'A'], [gB, 'B']].forEach(function (g) { var x = lx0 + g[0] * (lx1 - lx0); el('line', { x1: x, y1: ty - 8, x2: x, y2: ty + (n - 1) * rh + 8, stroke: c.ink, 'stroke-width': 1.5 }, svg); txt(svg, x, ty + (n - 1) * rh + 22, g[1], { size: fs(11), fill: c.ink, weight: 700 }); });
      var r = 0.5 * (1 - Math.exp(-2 * d / 100));
      if (!narrow) {
        var o = { L: W * 0.58, R: W - 14, T: 20, B: 250, x0: 0, x1: 150, y0: 0, y1: 0.55, xl: 'map distance (cM)', yl: 'recombinant fraction', yt: [[0, '0'], [0.25, '25%'], [0.5, '50%']] };
        var ax = plotAxes(svg, c, fs, o);
        fplot(svg, ax, o, function (x) { return 0.5 * (1 - Math.exp(-2 * x / 100)); }, { stroke: PURPLE, 'stroke-width': 2.4 });
        fplot(svg, ax, o, function (x) { return Math.min(0.55, x / 100); }, { stroke: c.faint, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
        el('circle', { cx: ax.X(d), cy: ax.Y(r), r: 5, fill: RED }, svg);
      }
      out.innerHTML = 'Expected recombinant gametes: <strong>' + sg(100 * r, 2) + '%</strong>; in this sample <strong>' + rec + ' of ' + n + '</strong> (marked R). ' + (d < 15 ? 'Close genes are rarely separated: they are linked.' : r > 0.45 ? 'Far-apart genes are separated half the time, just as if they were on different chromosomes: Mendel’s independent assortment.' : 'Farther apart, more crossovers fall between them.') +
        NOTE + 'Red is the stretch from one parent, blue from the other; each switch is a crossover. One map unit (centimorgan, cM) means 1% recombination for close genes. An even number of crossovers between A and B restores the parental combination, so the recombinant fraction levels off at 50% (Haldane’s map function, dashed line: 1% per cM).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Hardy–Weinberg
     ----------------------------------------------------------------------- */
  FIG['fig-lm9-hw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var q = 0.3;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm9-hw-q', label: 'Frequency of allele a (q)', min: 0, max: 1, step: 0.001, value: q, unit: '', onChange: function (v) { q = v; draw(); } });
    buttons(container, ['A rare recessive disorder (1 in 2,500)', 'A very rare one (1 in 100,000)'], function (k) { q = Math.sqrt(k ? 1e-5 : 1 / 2500); var s = container.querySelector('#lm9-hw-q'); if (s) s.value = q; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm9-hw-q', sg(q, q < 0.01 ? 2 : 3));
      var p = 1 - q, c = C(), A = newSVG(svgWrap, container, 270, 'Genotype frequencies AA, Aa and aa against allele frequency in a population at Hardy–Weinberg equilibrium'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 230, x0: 0, x1: 1, y0: 0, y1: 1, xl: 'frequency of allele a (q)', yl: 'genotype frequency' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return (1 - x) * (1 - x); }, { stroke: BLUE, 'stroke-width': 2.4 });
      fplot(svg, ax, o, function (x) { return 2 * x * (1 - x); }, { stroke: PURPLE, 'stroke-width': 2.4 });
      fplot(svg, ax, o, function (x) { return x * x; }, { stroke: RED, 'stroke-width': 2.4 });
      el('line', { x1: ax.X(q), y1: o.T, x2: ax.X(q), y2: o.B, stroke: c.faint, 'stroke-dasharray': '4 4' }, svg);
      [[p * p, BLUE], [2 * p * q, PURPLE], [q * q, RED]].forEach(function (v) { el('circle', { cx: ax.X(q), cy: ax.Y(v[0]), r: 5, fill: v[1] }, svg); });
      legend(svg, [[BLUE, 'AA = p²'], [PURPLE, 'Aa = 2pq'], [RED, 'aa = q²']], ax.X(0.5) - 40, o.T + fs(12), fs, c);
      function oneIn(x) { return x > 0 ? '1 in ' + Math.round(1 / x).toLocaleString('en-GB') : 'none'; }
      out.innerHTML = 'AA <strong>' + sg(100 * p * p, 3) + '%</strong>, Aa <strong>' + sg(100 * 2 * p * q, 3) + '%</strong>, aa <strong>' + sg(100 * q * q, 3) + '%</strong>. ' + (q > 0 && q < 0.05 ? 'Affected (aa): ' + oneIn(q * q) + '. Carriers (Aa): ' + oneIn(2 * p * q) + '. For every affected person there are about ' + Math.round(2 * p / q) + ' healthy carriers: rare recessive alleles hide mostly in carriers.' : '') +
        NOTE + 'With random mating and no selection, migration, mutation or chance, genotype frequencies reach p², 2pq, q² in one generation and then stay fixed (Hardy and Weinberg, 1908).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: many genes make a bell curve
     ----------------------------------------------------------------------- */
  FIG['fig-lm9-poly'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 1, env = 0;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm9-pl-n', label: 'Number of genes', min: 1, max: 20, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    FIG.slider(ctr, { id: 'lm9-pl-e', label: 'Environmental variation', min: 0, max: 1, step: 0.02, value: env, unit: '', onChange: function (v) { env = v; draw(); } });
    var out = readout(container);
    function binom(m, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (m - k + i) / i; return r; }
    function draw() {
      setVal(container, 'lm9-pl-n', n); setVal(container, 'lm9-pl-e', sg(env, 2));
      var c = C(), A = newSVG(svgWrap, container, 260, 'Distribution of a trait controlled by several genes, becoming bell-shaped as the number of genes grows'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 14, B: 220, x0: -0.15, x1: 1.15, y0: 0, y1: 1, xl: 'trait value (shortest to tallest)', yl: 'share of population', xt: [[0, 'min'], [0.5, 'mid'], [1, 'max']], yt: [] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 40; o.R = o.L + pw - 54; }
      var m = 2 * n, P = [], sgG = env * 0.08, mx = 0;
      for (var k = 0; k <= m; k++) P.push(binom(m, k) / Math.pow(2, m));
      function dens(x) { var s = 0; for (var k = 0; k <= m; k++) { var z = (x - k / m) / sgG; s += P[k] * Math.exp(-z * z / 2); } return s / (sgG * Math.sqrt(2 * Math.PI)) / m; }
      if (env > 0) { for (var i = 0; i <= 300; i++) mx = Math.max(mx, dens(-0.15 + 1.3 * i / 300)); } else mx = Math.max.apply(null, P);
      o.y1 = mx * 1.12;
      var ax = plotAxes(svg, c, fs, o);
      var bw = Math.max(1.5, (ax.X(1) - ax.X(0)) / (m + 1) * 0.8);
      if (env === 0 || env < 0.15) P.forEach(function (v, k) { el('rect', { x: ax.X(k / m) - bw / 2, y: ax.Y(env === 0 ? v : Math.min(o.y1, v)), width: bw, height: o.B - ax.Y(env === 0 ? v : Math.min(o.y1, v)), fill: GREEN, 'fill-opacity': env === 0 ? 0.75 : 0.2 }, svg); });
      if (env > 0) fplot(svg, ax, o, dens, { stroke: PURPLE, 'stroke-width': 2.6 }, 400);
      out.innerHTML = 'With ' + n + ' gene' + (n > 1 ? 's' : '') + ' (each with a “tall” and “short” allele adding equally) there are <strong>' + (m + 1) + '</strong> possible genetic values' + (n === 1 ? ': three distinct classes, as in Mendel’s peas.' : '. ' + (n >= 5 ? 'The shape is already close to a bell curve, and ' : '') + (env > 0 ? 'environmental variation blurs the steps into a smooth curve.' : 'add environmental variation to blur the steps.')) +
        NOTE + 'Each gene has two equally common alleles; the trait is the sum of the allele effects, plus random environmental effects. Fisher (1918) showed that such Mendelian genes explain the smooth variation and family resemblances that Galton and Pearson had measured.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Crossing two Rr pea plants gives round : wrinkled offspring in the ratio…', options: ['1 : 1', '3 : 1', '9 : 3 : 3 : 1', 'All round'], answer: 1, explanation: '1 RR : 2 Rr : 1 rr, and R is dominant.' },
      { question: 'A recessive trait appears only when an individual has…', options: ['One copy', 'Two copies', 'No copies', 'A mutation in every cell'], answer: 1, explanation: 'aa.' },
      { question: 'A test cross is a cross with…', options: ['A homozygous recessive', 'A homozygous dominant', 'Another heterozygote', 'Itself'], answer: 0, explanation: 'It reveals hidden recessive alleles.' },
      { question: 'The 9 : 3 : 3 : 1 ratio shows that the two genes…', options: ['Are on the same chromosome close together', 'Are inherited independently', 'Are the same gene', 'Are both recessive'], answer: 1, explanation: 'Independent assortment.' },
      { question: 'Sutton and Boveri proposed that genes are carried on…', options: ['Ribosomes', 'Chromosomes', 'Proteins', 'Cell membranes'], answer: 1, explanation: 'Their behaviour in meiosis matches Mendel’s laws.' },
      { question: 'Genes close together on a chromosome…', options: ['Are usually inherited together', 'Always separate', 'Assort independently', 'Never cross over'], answer: 0, explanation: 'They are linked.' },
      { question: 'The highest possible recombinant fraction between two genes is…', options: ['10%', '50%', '75%', '100%'], answer: 1, explanation: 'At large distances they behave as unlinked.' },
      { question: 'If q = 0.1, the fraction of aa individuals at Hardy–Weinberg equilibrium is…', options: ['10%', '1%', '18%', '81%'], answer: 1, explanation: 'q² = 0.01.' },
      { question: 'For a rare recessive disorder, most copies of the allele are in…', options: ['Affected people', 'Healthy carriers', 'Nobody', 'Mitochondria'], answer: 1, explanation: '2pq is much larger than q².' },
      { question: 'Many genes with small effects produce…', options: ['A few distinct classes', 'A smooth bell-shaped distribution', 'Only extremes', 'No variation'], answer: 1, explanation: 'Fisher, 1918.' }
    ]);
  };
})();
