/* ==========================================================================
   RNLearn — Maxwell on a Grid | Dispersive Materials II, Part 9
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 9;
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
    if (o.italic) t.setAttribute('font-style', 'italic');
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
    var last = window.innerWidth;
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
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';
  var RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', AMBER = '#d97706', TEAL = '#0e7490', PURPLE = '#7c3aed', GREY = '#6b7280';

  function setVal(container, id, text) { var i = container.querySelector('#' + id); if (i) i.parentNode.querySelector('.fig-control-value').textContent = text; }
  function buttons(container, names, onPick) {
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bs = names.map(function (q, i) { var b = btn(q, row); b.addEventListener('click', function () { onPick(i); }); return b; });
    return function (k) { bs.forEach(function (b, i) { b.classList.toggle('active', i === k); b.setAttribute('aria-pressed', i === k ? 'true' : 'false'); }); };
  }
  function readout(container) { var o = div('', container); o.style.cssText = READ_CSS; o.setAttribute('aria-live', 'polite'); return o; }
  function fmt(v, d) { return Number(v).toFixed(d === undefined ? 2 : d).replace('-', '−'); }
  function sig(v, d) { return String(Number(Number(v).toPrecision(d || 3))).replace('-', '−'); }
  function sciFmt(v, d) {
    if (!isFinite(v)) return '∞';
    if (Math.abs(v) < 1e5) return fmt(v, d === undefined ? 2 : d);
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    var supd = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return m.toFixed(1) + ' × 10' + String(e).split('').map(function (ch) { return supd[ch] || ch; }).join('');
  }
  function dB(r) { return r < 1e-15 ? 'below −300 dB' : fmt(20 * Math.log10(r), 1) + ' dB'; }
  function niceTicks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var t = [], v = Math.ceil(a / step - 1e-9) * step;
    for (; v <= b + 1e-9 * span; v += step) { var vv = Math.abs(v) < step * 1e-6 ? 0 : v; t.push([vv, String(Number(vv.toPrecision(6))).replace('-', '−')]); }
    return t;
  }
  function axes(svg, c, fs, o) {
    // o: L,R,T,B, x0,x1,y0,y1, xt:[[v,label]], yt:[[v,label]], xl, yl, logX
    function X(v) { return o.logX ? o.L + (Math.log10(v) - Math.log10(o.x0)) / (Math.log10(o.x1) - Math.log10(o.x0)) * (o.R - o.L) : o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L); }
    function Y(v) { return o.logY ? o.B - (Math.log10(v) - Math.log10(o.y0)) / (Math.log10(o.y1) - Math.log10(o.y0)) * (o.B - o.T) : o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
    var xt = o.xt || niceTicks(o.x0, o.x1, 6), yt = o.yt || niceTicks(o.y0, o.y1, 5);
    yt.forEach(function (t) {
      el('line', { x1: o.L, y1: Y(t[0]), x2: o.R, y2: Y(t[0]), stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, o.L - 6, Y(t[0]) + 4, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    xt.forEach(function (t) {
      el('line', { x1: X(t[0]), y1: o.B, x2: X(t[0]), y2: o.B + 4, stroke: c.muted }, svg);
      txt(svg, X(t[0]), o.B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.muted }, svg);
    el('line', { x1: o.L, y1: o.T, x2: o.L, y2: o.B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (o.L + o.R) / 2, o.B + 32, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) {
      var yx = Math.max(11, o.L - 40);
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
  function clipG(svg, x, y, w, h) {
    var cid = 'fc' + Math.round(Math.random() * 1e9);
    el('rect', { x: x, y: y, width: w, height: h }, el('clipPath', { id: cid }, el('defs', {}, svg)));
    return el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
  }
  function legend(svg, items, x, y, fs, c) {
    items.forEach(function (it, k) {
      var yy = y + k * fs(15);
      el('line', { x1: x, y1: yy - 4, x2: x + 18, y2: yy - 4, stroke: it[1], 'stroke-width': 2.5, 'stroke-dasharray': it[2] || '' }, svg);
      txt(svg, x + 24, yy, it[0], { anchor: 'start', size: fs(10), fill: c.ink2 });
    });
  }
  function debounce(fn, ms) { var t = null; return function () { if (t) clearTimeout(t); t = setTimeout(fn, ms || 80); }; }

  /* -----------------------------------------------------------------------
     A 1D FDTD engine (Ez, Hy, normalised so H means eta0*H).
     o: { N, S, eps(i), le(i) E loss per half step, lh(i) H loss, left, right:
          'pec' | 'pmc' | 'copy' | 'mur', src, kind: 'soft' | 'hard', wave(n) }
     ----------------------------------------------------------------------- */
  function Sim1D(o) {
    var N = o.N, S = o.S, i;
    var ez = new Float64Array(N), hy = new Float64Array(N - 1);
    var ca = new Float64Array(N), cb = new Float64Array(N), da = new Float64Array(N - 1), db = new Float64Array(N - 1);
    for (i = 0; i < N; i++) {
      var le = o.le ? o.le(i) : 0, ep = o.eps ? o.eps(i) : 1;
      ca[i] = (1 - le) / (1 + le); cb[i] = S / ep / (1 + le);
    }
    for (i = 0; i < N - 1; i++) {
      var lh = o.lh ? o.lh(i + 0.5) : 0;
      da[i] = (1 - lh) / (1 + lh); db[i] = S / (1 + lh);
    }
    var kmur = (S - 1) / (S + 1), sim = { N: N, S: S, ez: ez, hy: hy, n: 0, blown: false };
    sim.step = function () {
      var n = sim.n, l0 = ez[0], l1 = ez[1], r0 = ez[N - 1], r1 = ez[N - 2], k;
      for (k = 0; k < N - 1; k++) hy[k] = da[k] * hy[k] + db[k] * (ez[k + 1] - ez[k]);
      for (k = 1; k < N - 1; k++) ez[k] = ca[k] * ez[k] + cb[k] * (hy[k] - hy[k - 1]);
      if (o.left === 'pmc') ez[0] = ca[0] * ez[0] + cb[0] * hy[0];
      else if (o.left === 'copy') ez[0] = l1;
      else if (o.left === 'mur') ez[0] = l1 + kmur * (ez[1] - l0);
      if (o.right === 'pmc') ez[N - 1] = ca[N - 1] * ez[N - 1] - cb[N - 1] * hy[N - 2];
      else if (o.right === 'copy') ez[N - 1] = r1;
      else if (o.right === 'mur') ez[N - 1] = r1 + kmur * (ez[N - 2] - r0);
      if (o.wave) {
        var g = o.wave(n);
        if (o.kind === 'hard') ez[o.src] = g; else ez[o.src] += g;
      }
      sim.n = n + 1;
      if (!(Math.abs(ez[N >> 1]) < 1e150)) sim.blown = true;
    };
    sim.run = function (steps, probe, rec) {
      for (var s = 0; s < steps; s++) { sim.step(); if (rec) rec[s] = ez[probe]; }
      return rec;
    };
    sim.maxAbs = function () { var m = 0; for (var k = 0; k < N; k++) { var a = Math.abs(ez[k]); if (a > m || a !== a) m = a !== a ? Infinity : a; } return m; };
    return sim;
  }
  function gauss(width, delay) { return function (n) { var t = (n - delay) / width; return Math.exp(-t * t); }; }
  function graded(nCells, N, lmax, m) {
    // loss profile for a PML of nCells at both ends of an N-point grid (positions in cells)
    return function (x) {
      var d = Math.max((nCells - x) / nCells, (x - (N - 1 - nCells)) / nCells, 0);
      return nCells > 0 ? lmax * Math.pow(Math.min(d, 1), m) : 0;
    };
  }

  /* -----------------------------------------------------------------------
     A live view of a 1D simulation on a canvas, with Play, Step and Restart.
     cfg: { make(): sim, regions(): [{a, b, color, label}], perFrame, showH, yMax, height,
            label, onFrame(sim) }
     ----------------------------------------------------------------------- */
  function LiveView(figEl, parent, cfg) {
    var wrap = div('', parent), canvasBox = div('', wrap), ctrl = div('', wrap);
    ctrl.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var bPlay = btn('Pause', ctrl), bStep = btn('Step', ctrl), bRe = btn('Restart', ctrl);
    var info = document.createElement('span');
    info.style.cssText = 'font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-muted);margin-left:0.4rem;';
    ctrl.appendChild(info);
    var sim = null, playing = true, cv = null, W = 0, H = cfg.height || 220;
    function build() {
      canvasBox.innerHTML = '';
      W = Math.max(300, Math.round(canvasBox.clientWidth || parent.clientWidth || 680));
      cv = FIG.createCanvas(canvasBox, W, H);
      cv.canvas.setAttribute('role', 'img');
      cv.canvas.setAttribute('aria-label', cfg.label || 'Animation of an electromagnetic wave on a one-dimensional grid');
      draw();
    }
    function restart() { sim = cfg.make(); draw(); }
    function draw() {
      if (!cv || !sim) return;
      var ctx = cv.ctx, c = C(), N = sim.N, L = 8, R = W - 8, T = 18, B = H - 22, mid = (T + B) / 2, ym = cfg.yMax || 1.1;
      ctx.clearRect(0, 0, W, H);
      var X = function (i) { return L + (R - L) * i / (N - 1); };
      var Y = function (v) { var y = mid - (B - T) / 2 * v / ym; return Math.max(T - 6, Math.min(B + 6, y)); };
      (cfg.regions ? cfg.regions() : []).forEach(function (r) {
        ctx.fillStyle = r.color; ctx.globalAlpha = 0.16;
        ctx.fillRect(X(r.a), T, X(r.b) - X(r.a), B - T);
        ctx.globalAlpha = 1;
        if (r.label) { ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans', 'sans-serif'); ctx.textAlign = 'center'; ctx.fillText(r.label, (X(r.a) + X(r.b)) / 2, T - 5); }
      });
      ctx.strokeStyle = c.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(L, mid); ctx.lineTo(R, mid); ctx.stroke();
      function line(arr, off, col, w) {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
        for (var k = 0; k < arr.length; k++) { var x = X(k + off), y = Y(arr[k]); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
      }
      if (cfg.showH && cfg.showH()) line(sim.hy, 0.5, BLUE, 1.5);
      line(sim.ez, 0, RED, 2);
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-mono', 'monospace'); ctx.textAlign = 'left';
      ctx.fillText(cfg.showH && cfg.showH() ? 'Ez (red), η₀Hy (blue)' : 'Ez', L, H - 6);
      ctx.textAlign = 'right';
      ctx.fillText('step ' + sim.n, R, H - 6);
      if (cfg.onFrame) info.textContent = cfg.onFrame(sim) || '';
    }
    function advance(k) {
      for (var s = 0; s < k; s++) { sim.step(); if (cfg.stopAt && sim.n >= cfg.stopAt) { playing = false; bPlay.textContent = 'Play'; break; } }
      draw();
    }
    bPlay.addEventListener('click', function () { playing = !playing; bPlay.textContent = playing ? 'Pause' : 'Play'; });
    bStep.addEventListener('click', function () { playing = false; bPlay.textContent = 'Play'; advance(cfg.stepSize || 1); });
    bRe.addEventListener('click', function () { restart(); playing = true; bPlay.textContent = 'Pause'; });
    var lastT = 0;
    FIG.animate(figEl, function (t) {
      if (!sim) return;
      if (!playing) return;
      if (t - lastT < 30) return;
      lastT = t;
      advance(cfg.perFrame || 2);
    });
    sim = cfg.make();
    build();
    onResize(build);
    onTheme(draw);
    return { restart: restart, draw: draw, sim: function () { return sim; } };
  }

  /* -----------------------------------------------------------------------
     The map of the series (every part)
     ----------------------------------------------------------------------- */
  var SER_PARTS = [
    ['From Maxwell’s Equations to the Yee Cell', 'Why simulate light, finite differences, the staggered Yee grid and the leapfrog in time.'],
    ['FDTD in One Dimension', 'Your first simulation in Python: sources, walls, dielectrics, losses and a whole spectrum from one run.'],
    ['Stability and Numerical Dispersion', 'The Courant limit, von Neumann analysis, numerical phase velocity and how fine a grid must be.'],
    ['Absorbing Boundaries', 'Letting waves leave the grid: Mur’s boundary condition and the perfectly matched layer.'],
    ['Sources and Measurements', 'Pulses and continuous waves, the total-field/scattered-field source and spectra from one run.'],
    ['FDTD in Two Dimensions', 'TE and TM waves, the 2D Yee grid, the convolutional PML and scattering by a rod.'],
    ['FDTD in Three Dimensions', 'The full Yee cube, memory and run time, and checking a simulation against exact results.'],
    ['Dispersive Materials I', 'Debye and Drude media, and auxiliary differential equations for frequency-dependent permittivity.'],
    ['Dispersive Materials II', 'Drude–Lorentz fits for silver and gold, and plasmonic slabs and films.'],
    ['Periodic Structures', 'Bloch boundaries, gratings, photonic crystals and band diagrams.'],
    ['Near to Far Field', 'Far-field patterns and scattering, absorption and extinction cross-sections.'],
    ['Plasmonic Nanoparticles', 'Mie theory as a benchmark, silver spheres and nanorods, and field enhancement.'],
    ['SERS Hotspots', 'Gaps, tips and arrays of tilted nanorods made by glancing angle deposition, and the |E|⁴ enhancement.'],
    ['Meep, COMSOL and Validation', 'Meep, MPB and finite elements against this series’ FDTD, orders of convergence, and every check in one table.']
  ];
  var SER_SLUGS = ['from-maxwells-equations-to-the-yee-cell', 'fdtd-in-one-dimension', 'stability-and-numerical-dispersion', 'absorbing-boundaries-mur-and-pml', 'sources-and-measurements', 'fdtd-in-two-dimensions', 'fdtd-in-three-dimensions', 'dispersive-materials-and-the-ade', 'drude-lorentz-silver-and-gold', 'periodic-structures-and-bloch-boundaries', 'near-to-far-field', 'plasmonic-nanoparticles', 'sers-hotspots', 'meep-comsol-and-validation'];
  var SER_SHORT = ['Yee cell', '1D', 'Stability', 'Boundaries', 'Sources', '2D', '3D', 'Drude', 'Ag & Au', 'Periodic', 'Far field', 'Nanoparticles', 'SERS', 'Validation'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the method in one dimension (Parts 1–5).'], [5, '#0e7490', 'Teal: two and three dimensions (6–7).'], [7, '#d97706', 'Amber: metals and periodic structures (8–11).'], [11, '#dc2626', 'Red: plasmonics, SERS and validation (12–14).']];
  FIG['fig-fdtd-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = SER_PART, sel = CUR, N = SER_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function grp(i) { var g = 0; for (var k = 0; k < SER_GROUPS.length; k++) if (i >= SER_GROUPS[k][0]) g = k; return SER_GROUPS[g]; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 700, per = w0 < 520 ? 4 : w0 < 900 ? 7 : N, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = grp(i)[1];
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + SER_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2, 'stroke-dasharray': SER_SLUGS[i] ? '' : '3 2' }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SER_SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      var link = sel === CUR ? ' <em>(you are here)</em>' : SER_SLUGS[sel - 1] ? ' <a href="' + SER_SLUGS[sel - 1] + '.html">Go to Part ' + sel + ' →</a>' : ' <em>(planned)</em>';
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + '.</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + ' Dashed circles are planned parts.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Part 9: Drude-Lorentz silver and gold, surface plasmons, Kretschmann SPR
     ----------------------------------------------------------------------- */
  var HB9 = 6.582119569e-16, C09 = 299792458;
  var MET9 = {
    Ag: { name: 'Silver', einf: 1.3300, wp: 9.1046, g: 0.0270, lor: [[1.7357, 4.9531, 0.2304]], lo: 340,
          drude: [5.6275, 9.6519, 0.0726],
          rakic: [9.01, [[0.845, 0.048, 0], [0.065, 3.886, 0.816], [0.124, 0.452, 4.481], [0.011, 0.065, 8.185], [0.840, 0.916, 9.083], [5.646, 2.419, 20.29]]],
          jc: [[0.3009, 1.34, 0.964], [0.3107, 1.13, 0.616], [0.3204, 0.81, 0.392], [0.3315, 0.17, 0.829], [0.3425, 0.14, 1.142], [0.3542, 0.1, 1.419], [0.3679, 0.07, 1.657], [0.3815, 0.05, 1.864], [0.3974, 0.05, 2.07], [0.4133, 0.05, 2.275], [0.4305, 0.04, 2.462], [0.4509, 0.04, 2.657], [0.4714, 0.05, 2.869], [0.4959, 0.05, 3.093], [0.5209, 0.05, 3.324], [0.5486, 0.06, 3.586], [0.5821, 0.05, 3.858], [0.6168, 0.06, 4.152], [0.6595, 0.05, 4.483], [0.7045, 0.04, 4.838], [0.7560, 0.03, 5.242], [0.8211, 0.04, 5.727], [0.8920, 0.04, 6.312], [0.9840, 0.04, 6.992]] },
    Au: { name: 'Gold', einf: 5.9518, wp: 8.9170, g: 0.0472, lor: [[0.4303, 2.6895, 0.4867], [1.6397, 3.2166, 0.9531]], lo: 400,
          drude: [9.7273, 9.1366, 0.3],
          rakic: [9.03, [[0.760, 0.053, 0], [0.024, 0.241, 0.415], [0.010, 0.345, 0.830], [0.071, 0.870, 2.969], [0.601, 2.494, 4.304], [4.384, 2.214, 13.32]]],
          jc: [[0.3009, 1.53, 1.889], [0.3107, 1.53, 1.893], [0.3204, 1.54, 1.898], [0.3315, 1.48, 1.883], [0.3425, 1.48, 1.871], [0.3542, 1.5, 1.866], [0.3679, 1.48, 1.895], [0.3815, 1.46, 1.933], [0.3974, 1.47, 1.952], [0.4133, 1.46, 1.958], [0.4305, 1.45, 1.948], [0.4509, 1.38, 1.914], [0.4714, 1.31, 1.849], [0.4959, 1.04, 1.833], [0.5209, 0.62, 2.081], [0.5486, 0.43, 2.455], [0.5821, 0.29, 2.863], [0.6168, 0.21, 3.272], [0.6595, 0.14, 3.697], [0.7045, 0.13, 4.103], [0.7560, 0.14, 4.542], [0.8211, 0.16, 5.083], [0.8920, 0.17, 5.663], [0.9840, 0.22, 6.35]] }
  };
  function zm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function zd(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function za(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function zs(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function zsq(a) { var r = Math.hypot(a[0], a[1]), x = Math.sqrt((r + a[0]) / 2), y = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [x, a[1] < 0 ? -y : y]; }
  function zex(a) { var m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; }
  function epsDL(m, E) {           // E in eV (real); time factor exp(-i w t)
    var p = MET9[m], e = zs([p.einf, 0], zd([p.wp * p.wp, 0], [E * E, p.g * E]));
    p.lor.forEach(function (L) { e = za(e, zd([L[0] * L[1] * L[1], 0], [L[1] * L[1] - E * E, -L[2] * E])); });
    return e;
  }
  function epsDrude(m, E) { var d = MET9[m].drude; return zs([d[0], 0], zd([d[1] * d[1], 0], [E * E, d[2] * E])); }
  function epsRakic(m, E) {
    var r = MET9[m].rakic, wp = r[0], o = r[1], e = zs([1, 0], zd([o[0][0] * wp * wp, 0], [E * E, o[0][1] * E]));
    for (var k = 1; k < o.length; k++) e = za(e, zd([o[k][0] * wp * wp, 0], [o[k][2] * o[k][2] - E * E, -E * o[k][1]]));
    return e;
  }
  function epsJC(row) { return zm([row[1], row[2]], [row[1], row[2]]); }

  FIG['fig-fdtd9-fit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m = 'Ag', part = 0;
    var setM = buttons(container, ['Silver', 'Gold'], function (i) { m = i ? 'Au' : 'Ag'; setM(i); draw(); });
    var setP = buttons(container, ['Real part', 'Imaginary part'], function (i) { part = i; setP(i); draw(); });
    var svgWrap = div('', container), out = readout(container);
    function maxErr(fn) {
      var w = 0;
      MET9[m].jc.forEach(function (r) { if (r[0] * 1000 < MET9[m].lo - 1) return; var d = epsJC(r), f = fn(m, 1.23984 / r[0]); w = Math.max(w, Math.hypot(f[0] - d[0], f[1] - d[1]) / Math.hypot(d[0], d[1])); });
      return w;
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Permittivity of ' + MET9[m].name.toLowerCase() + ': measured data and three models'), svg = A.svg, W = A.W, fs = A.fs;
      var xs = [], k;
      for (k = 0; k <= 200; k++) xs.push(300 + 700 * k / 200);
      var y0 = part ? 0 : -45, y1 = part ? (m === 'Au' ? 8 : 2.5) : 5;
      var o = { L: 48, R: W - 22, T: 14, B: 250, x0: 300, x1: 1000, y0: y0, y1: y1, xl: 'wavelength (nm)', yl: part ? 'Im ε' : 'Re ε' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('rect', { x: o.L, y: o.T, width: ax.X(MET9[m].lo) - o.L, height: o.B - o.T, fill: c.raised }, g);
      [[epsDL, BLUE, ''], [epsDrude, AMBER, '7 4'], [epsRakic, PURPLE, '2 3']].forEach(function (s) {
        poly(g, xs.map(function (x) { return [x, s[0](m, 1239.84 / x)[part]]; }), ax.X, ax.Y, { stroke: s[1], 'stroke-width': 2, 'stroke-dasharray': s[2] });
      });
      MET9[m].jc.forEach(function (r) { el('circle', { cx: ax.X(r[0] * 1000), cy: ax.Y(epsJC(r)[part]), r: 3.4, fill: c.ink, 'fill-opacity': 0.75 }, g); });
      var lx = part ? o.R - fs(170) : o.L + 12, ly = part ? o.T + 14 : o.B - fs(62);
      legend(svg, [['this part: Drude + ' + MET9[m].lor.length + ' Lorentz', BLUE], ['Drude only', AMBER, '7 4'], ['Rakić 1998 (6 terms)', PURPLE, '2 3'], ['dots: Johnson & Christy', c.ink]], lx, ly, fs, c);
      out.innerHTML = 'Largest difference |ε − ε<sub>J&C</sub>|/|ε<sub>J&C</sub>| from ' + MET9[m].lo + ' to 1000 nm: this part’s fit <strong>' + fmt(100 * maxErr(epsDL), 1) + '%</strong>, Drude only <strong>' + fmt(100 * maxErr(epsDrude), 1) + '%</strong>, Rakić <strong>' + fmt(100 * maxErr(epsRakic), 1) + '%</strong>.' +
        NOTE + 'The shaded band below ' + MET9[m].lo + ' nm was not fitted. Rakić’s model was fitted to other measurements, which is why it differs from these data even though it has more terms. ' + (m === 'Au' ? 'Gold’s interband absorption below about 520 nm is what makes it yellow.' : 'Silver’s interband absorption starts near 320 nm, in the ultraviolet.') + '</span>';
    }
    setM(0); setP(0); draw();
    onResize(draw); onTheme(draw);
  };

  function sppExact(m, lamNm, nd) {
    var E = 1239.84 / lamNm, em = epsDL(m, E), ed = [nd * nd, 0];
    var n = zsq(zd(zm(em, ed), za(em, ed))), k0 = 2 * Math.PI / lamNm;
    var kd = zsq(zs(zm(n, n), ed)), km = zsq(zs(zm(n, n), em));
    return { eps: em, n: n, lam: lamNm / n[0], L: 1 / (2 * n[1] * k0) / 1000, dAir: 1 / (k0 * Math.abs(kd[0])), dMet: 1 / (k0 * Math.abs(km[0])), kd: kd, km: km, k0: k0 };
  }

  FIG['fig-fdtd9-spp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m = 'Au', lam = 633, sim = null, playing = true;
    var setM = buttons(container, ['Gold', 'Silver'], function (i) { m = i ? 'Ag' : 'Au'; setM(i); restart(); });
    var box = div('', container), ctl = div('', container); ctl.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var bPlay = btn('Pause', ctl), bRe = btn('Restart', ctl);
    var info = document.createElement('span'); info.style.cssText = 'font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-muted);margin-left:0.4rem;'; ctl.appendChild(info);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd9-lam', label: 'Free-space wavelength', min: 500, max: 900, step: 1, value: lam, unit: 'nm', onChange: function (v) { lam = v; restart(); } });
    var out = readout(container);
    var dx = 10, S = 0.5, NX = 420, NY = 96, J0 = 16, NP = 12, cv = null, W = 0, H = 0;
    function make() {
      var dt = S * dx * 1e-9 / C09, p = MET9[m], i, j, nx = NX, ny = NY;
      var s = { n: 0, ex: new Float64Array((nx - 1) * ny), ey: new Float64Array(nx * (ny - 1)), hz: new Float64Array((nx - 1) * (ny - 1)) };
      var poles = [[(1 - p.g / HB9 * dt / 2) / (1 + p.g / HB9 * dt / 2), Math.pow(p.wp / HB9 * dt, 2) / (1 + p.g / HB9 * dt / 2), 0]];
      p.lor.forEach(function (L) { var w0 = L[1] / HB9, gg = L[2] / HB9, q = 1 + gg * dt / 2; poles.push([(1 - gg * dt / 2) / q, L[0] * Math.pow(w0 * dt, 2) / q, Math.pow(w0 * dt, 2) / q]); });
      s.poles = poles;
      function mk(nr, w) { return { w: w, J: poles.map(function () { return new Float64Array(nr); }), P: poles.map(function () { return new Float64Array(nr); }) }; }
      // metal rows: Ex rows j < J0 (row J0 half), Ey rows j + 1/2 < J0
      s.mx = mk((nx - 1) * (J0 + 1), null); s.my = mk(nx * J0, null);
      // absorbing layers: graded loss on the left, right and top
      function loss(x, y) { var d = Math.max((NP - x) / NP, (x - (nx - 1 - NP)) / NP, (y - (ny - 1 - NP)) / NP, 0); return 0.6 * Math.pow(Math.min(d, 1), 3); }
      s.lex = new Float64Array((nx - 1) * ny); s.ley = new Float64Array(nx * (ny - 1)); s.lhz = new Float64Array((nx - 1) * (ny - 1));
      for (i = 0; i < nx - 1; i++) for (j = 0; j < ny; j++) s.lex[i * ny + j] = loss(i + 0.5, j);
      for (i = 0; i < nx; i++) for (j = 0; j < ny - 1; j++) s.ley[i * (ny - 1) + j] = loss(i, j + 0.5);
      for (i = 0; i < nx - 1; i++) for (j = 0; j < ny - 1; j++) s.lhz[i * (ny - 1) + j] = loss(i + 0.5, j + 0.5);
      // the source: a sheet of Jy at x = isrc shaped like the exact plasmon's Hz(y)
      var X = sppExact(m, lam, 1), prof = [];
      for (j = 0; j < ny - 1; j++) { var y = (j + 0.5 - J0) * dx, a = y > 0 ? zex(zm([-X.kd[0], -X.kd[1]], [X.k0 * y, 0])) : zex(zm([X.km[0], X.km[1]], [X.k0 * y, 0])); prof.push(a); }
      s.prof = prof; s.w0dt = 2 * Math.PI * C09 / (lam * 1e-9) * dt; s.isrc = NP + 10; s.X = X;
      return s;
    }
    function metalUpdate(E, curl, M, idx, wq, wf, einf) {
      var e = E[idx], Js = 0;
      for (var k = 0; k < sim.poles.length; k++) {
        var pk = sim.poles[k]; M.J[k][wq] = pk[0] * M.J[k][wq] + pk[1] * e - pk[2] * M.P[k][wq]; M.P[k][wq] += M.J[k][wq]; Js += M.J[k][wq];
      }
      E[idx] = e + (curl - wf * Js) / (1 + wf * (einf - 1));
    }
    function step() {
      var s = sim, nx = NX, ny = NY, i, j, ex = s.ex, ey = s.ey, hz = s.hz, einf = MET9[m].einf, q, l, c;
      for (i = 0; i < nx - 1; i++) for (j = 0; j < ny - 1; j++) {
        q = i * (ny - 1) + j; l = s.lhz[q];
        c = (ey[(i + 1) * (ny - 1) + j] - ey[i * (ny - 1) + j]) - (ex[i * ny + j + 1] - ex[i * ny + j]);
        hz[q] = ((1 - l) * hz[q] - S * c) / (1 + l);
      }
      for (i = 0; i < nx - 1; i++) for (j = 1; j < ny - 1; j++) {
        q = i * ny + j; c = S * (hz[i * (ny - 1) + j] - hz[i * (ny - 1) + j - 1]);
        if (j <= J0) metalUpdate(ex, c, s.mx, q, i * (J0 + 1) + j, j < J0 ? 1 : 0.5, einf);
        else { l = s.lex[q]; ex[q] = ((1 - l) * ex[q] + c) / (1 + l); }
        if (j <= J0 && s.lex[q] > 0) ex[q] /= (1 + s.lex[q]);
      }
      var ramp = Math.min(1, s.n / 400), cw = Math.cos(s.w0dt * (s.n + 1)), sw = Math.sin(s.w0dt * (s.n + 1));
      for (i = 1; i < nx - 1; i++) for (j = 0; j < ny - 1; j++) {
        q = i * (ny - 1) + j; c = -S * (hz[i * (ny - 1) + j] - hz[(i - 1) * (ny - 1) + j]);
        if (j < J0) metalUpdate(ey, c, s.my, q, i * J0 + j, 1, einf);
        else { l = s.ley[q]; ey[q] = ((1 - l) * ey[q] + c) / (1 + l); }
        if (j < J0 && s.ley[q] > 0) ey[q] /= (1 + s.ley[q]);
        if (i === s.isrc) ey[q] += 0.05 * ramp * (s.prof[j][0] * cw + s.prof[j][1] * sw);
      }
      s.n++;
    }
    function build() {
      box.innerHTML = '';
      W = Math.max(300, Math.round(box.clientWidth || container.clientWidth || 680)); H = Math.round(W * NY / NX * 1.25);
      cv = FIG.createCanvas(box, W, H);
      cv.canvas.setAttribute('role', 'img'); cv.canvas.setAttribute('aria-label', 'Animated map of a surface plasmon travelling along a metal surface');
      draw();
    }
    var off = document.createElement('canvas');
    function draw() {
      if (!cv || !sim) return;
      var c = C(), nx = NX, ny = NY, i, j, ctx = cv.ctx;
      off.width = nx - 1; off.height = ny - 1;
      var oc = off.getContext('2d'), img = oc.createImageData(nx - 1, ny - 1), bg = [255, 255, 255];
      var ref = 0; for (i = sim.isrc + 20; i < sim.isrc + 60; i++) ref = Math.max(ref, Math.abs(sim.hz[i * (ny - 1) + J0]));
      ref = ref || 1;
      for (i = 0; i < nx - 1; i++) for (j = 0; j < ny - 1; j++) {
        var v = Math.max(-1, Math.min(1, sim.hz[i * (ny - 1) + j] / ref)), p = ((ny - 2 - j) * (nx - 1) + i) * 4;
        var col = v > 0 ? [220, 38, 38] : [37, 99, 235], a = Math.abs(v), base = j < J0 ? [253, 230, 180] : bg;
        img.data[p] = base[0] + (col[0] - base[0]) * a; img.data[p + 1] = base[1] + (col[1] - base[1]) * a; img.data[p + 2] = base[2] + (col[2] - base[2]) * a; img.data[p + 3] = 255;
      }
      oc.putImageData(img, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var hh = H - 18; ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, W, hh);
      var sx = W / (nx - 1), ys = hh * (1 - J0 / (ny - 1));
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, ys); ctx.lineTo(W, ys); ctx.stroke();
      var X = sim.X, step0 = X.lam / dx;
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5;
      for (var t = sim.isrc + step0; t < nx - NP; t += step0) { ctx.beginPath(); ctx.moveTo(t * sx, ys + 2); ctx.lineTo(t * sx, ys + 9); ctx.stroke(); }
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans', 'sans-serif'); ctx.textAlign = 'left';
      ctx.fillText('air', 6, 14); ctx.fillText(MET9[m].name.toLowerCase(), 6, ys + 14 < hh ? ys + 14 : hh - 3);
      ctx.textAlign = 'right'; ctx.font = '11px ' + FIG.getCSSVar('--font-mono', 'monospace');
      ctx.fillText('Hz (red +, blue −)   ticks every λspp   ' + (nx - 1) * dx / 1000 + ' µm wide', W - 4, H - 4);
      info.textContent = 'step ' + sim.n + ', ' + fmt(sim.n * S * dx / C09 * 1e6, 1) + ' fs';
    }
    function restart() {
      sim = make();
      var X = sim.X;
      out.innerHTML = MET9[m].name + ' at ' + lam + ' nm: ε = <strong>' + fmt(X.eps[0], 2) + ' + ' + fmt(X.eps[1], 2) + 'i</strong>. Exact plasmon: wavelength <strong>' + fmt(X.lam, 1) + ' nm</strong> (index ' + fmt(X.n[0], 4) + '), propagation length <strong>' + (X.L < 10 ? fmt(X.L, 2) : fmt(X.L, 0)) + ' µm</strong>, field decay length <strong>' + fmt(X.dAir, 0) + ' nm</strong> into the air and <strong>' + fmt(X.dMet, 1) + ' nm</strong> into the metal.' +
        NOTE + 'The grid has 10 nm cells, coarse but enough to see the plasmon: its pattern repeats once between neighbouring ticks. The absorbing layers here are simple graded losses, not a PML; the Python program of Section 8 does the accurate test.</span>';
      draw();
    }
    bPlay.addEventListener('click', function () { playing = !playing; bPlay.textContent = playing ? 'Pause' : 'Play'; });
    bRe.addEventListener('click', function () { restart(); playing = true; bPlay.textContent = 'Pause'; });
    var last = 0;
    FIG.animate(figEl, function (t) { if (!sim || !playing || t - last < 30) return; last = t; for (var k = 0; k < 6; k++) step(); draw(); });
    setM(0); restart(); build();
    onResize(build); onTheme(draw);
  };

  function kretschmann(m, nP, dNm, nS, thetaRad, lamNm) {
    var k0 = 2 * Math.PI / lamNm, kx = k0 * nP * Math.sin(thetaRad), em = epsDL(m, 1239.84 / lamNm);
    var eps = [[nP * nP, 0], em, [nS * nS, 0]], kz = eps.map(function (e) { var q = zsq(zs(zm(e, [k0 * k0, 0]), [kx * kx, 0])); return q[1] < 0 ? [-q[0], -q[1]] : q; });
    function r(i, j) { var a = zd(kz[i], eps[i]), b = zd(kz[j], eps[j]); return zd(zs(a, b), za(a, b)); }
    var ph = zex(zm([0, 2 * dNm], kz[1])), r01 = r(0, 1), r12 = r(1, 2);
    var rr = zd(za(r01, zm(r12, ph)), za([1, 0], zm(zm(r01, r12), ph)));
    return rr[0] * rr[0] + rr[1] * rr[1];
  }

  FIG['fig-fdtd9-kr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m = 'Ag', prism = 1.7786, d = 50, nS = 1.333, lam = 633;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd9-met', label: 'Metal', value: m, options: [{ value: 'Ag', label: 'Silver' }, { value: 'Au', label: 'Gold' }], onChange: function (v) { m = v; draw(); } });
    FIG.select(ctr, { id: 'fd9-pr', label: 'Prism (index at 633 nm)', value: String(prism), options: [{ value: '1.7786', label: 'SF11, 1.7786' }, { value: '1.5151', label: 'BK7, 1.5151' }], onChange: function (v) { prism = parseFloat(v); draw(); } });
    FIG.slider(ctr, { id: 'fd9-d', label: 'Film thickness', min: 20, max: 80, step: 1, value: d, unit: 'nm', onChange: function (v) { d = v; draw(); } });
    FIG.slider(ctr, { id: 'fd9-ns', label: 'Sample refractive index', min: 1.0, max: 1.45, step: 0.001, value: nS, unit: '', onChange: function (v) { nS = v; draw(); } });
    var out = readout(container);
    function curve(n) { var th = [], R = []; for (var k = 0; k <= 3000; k++) { var a = 30 + 59.9 * k / 3000; th.push(a); R.push(kretschmann(m, prism, d, n, a * Math.PI / 180, lam)); } return { th: th, R: R }; }
    function dip(cv) {
      var i = 0, k; for (k = 1; k < cv.R.length; k++) if (cv.R[k] < cv.R[i]) i = k;
      var half = cv.R[i] + (1 - cv.R[i]) / 2, lo = null, hi = null;
      for (k = i; k > 0; k--) if (cv.R[k - 1] >= half) { lo = cv.th[k] - (cv.th[k] - cv.th[k - 1]) * (half - cv.R[k]) / (cv.R[k - 1] - cv.R[k]); break; }
      for (k = i; k < cv.R.length - 1; k++) if (cv.R[k + 1] >= half) { hi = cv.th[k] + (cv.th[k + 1] - cv.th[k]) * (half - cv.R[k]) / (cv.R[k + 1] - cv.R[k]); break; }
      var th0 = cv.th[i];
      if (i > 0 && i < cv.R.length - 1) {          // parabolic refinement of the minimum
        var y0 = cv.R[i - 1], y1 = cv.R[i], y2 = cv.R[i + 1], den = y0 - 2 * y1 + y2;
        if (den > 0) th0 += 0.5 * (y0 - y2) / den * (cv.th[i + 1] - cv.th[i]);
      }
      return { th: th0, R: cv.R[i], w: lo !== null && hi !== null ? hi - lo : NaN, edge: i === 0 || i === cv.R.length - 1 };
    }
    function draw() {
      var c = C(), a = curve(nS), b = curve(nS + 0.01), da = dip(a), db = dip(b);
      var A = newSVG(svgWrap, container, 290, 'Reflectance against angle in a Kretschmann surface plasmon resonance sensor'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 46, R: W - 22, T: 12, B: 240, x0: 30, x1: 90, y0: 0, y1: 1, xl: 'angle in the prism (degrees)', yl: 'p-polarised reflectance' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var crit = nS < prism ? Math.asin(nS / prism) * 180 / Math.PI : null;
      if (crit) { el('line', { x1: ax.X(crit), y1: o.T, x2: ax.X(crit), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 3' }, g); txt(g, ax.X(crit) + 4, o.T + 12, 'critical angle', { anchor: 'start', size: fs(9), fill: c.muted }); }
      poly(g, a.th.map(function (t, i) { return [t, a.R[i]]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 });
      poly(g, b.th.map(function (t, i) { return [t, b.R[i]]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      legend(svg, [['sample index ' + fmt(nS, 3), BLUE], ['+0.01', RED, '6 4']], o.L + 10, o.B - fs(34), fs, c);
      var sens = (db.th - da.th) / 0.01;
      out.innerHTML = (da.edge ? 'No resonance between 30° and 90° for this combination: the prism’s index is too low to reach the plasmon.' :
        'Dip at <strong>' + fmt(da.th, 2) + '°</strong>, minimum reflectance <strong>' + fmt(da.R, 3) + '</strong>, width at half depth <strong>' + (isFinite(da.w) ? fmt(da.w, 2) + '°' : 'beyond the range') + '</strong>. Sensitivity <strong>' + fmt(sens, 0) + '° per refractive index unit</strong>' + (isFinite(da.w) ? '; width ÷ sensitivity <strong>' + fmt(1000 * da.w / sens, 1) + ' × 10⁻³</strong> (smaller resolves smaller changes).' : '.')) +
        NOTE + MET9[m].name + ' from the Drude–Lorentz fit of this part at ' + lam + ' nm, ε = ' + fmt(epsDL(m, 1239.84 / lam)[0], 2) + ' + ' + fmt(epsDL(m, 1239.84 / lam)[1], 2) + 'i; exact transfer-matrix reflectance. The thickness with the deepest dip is near 58 nm for silver on SF11 and 46 nm for gold on BK7 in water.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-quiz-fdtd9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why does a Drude model fail for gold below about 520 nm?', options: ['Bound d electrons are excited into the free-electron band there (interband absorption)', 'Gold has no free electrons', 'The plasma frequency of gold is in the visible', 'Johnson and Christy did not measure gold there'], answer: 0, explanation: 'The interband absorption of blue and green light is also what makes gold yellow.' },
      { question: 'How is an interband transition added to the model?', options: ['As one or more Lorentz oscillator terms', 'By raising the collision rate', 'By changing the time step', 'As a Debye term'], answer: 0, explanation: 'Each Lorentz term is a damped resonance of bound electrons, added to the Drude term.' },
      { question: 'How many Lorentz terms did silver and gold need in this part?', options: ['One for silver, two for gold', 'Five for each', 'None for silver, one for gold', 'Two for silver, one for gold'], answer: 0, explanation: 'Silver within 1.8 per cent from 340 to 1000 nm with one term; gold within 6 per cent from 400 to 1000 nm with two.' },
      { question: 'Why must every fitted width and strength be positive?', options: ['So the material absorbs rather than amplifies light, which keeps the simulation stable', 'So the fit converges faster', 'Because the time factor is e^(−iωt)', 'It does not matter'], answer: 0, explanation: 'A passive material has Im ε ≥ 0 at every frequency; a negative pole could make the run grow.' },
      { question: 'Rakić’s silver differed from Johnson and Christy’s by up to 39 per cent because…', options: ['It was fitted to other measured data, which differ from these', 'Its fit is poor', 'It uses a different time factor', 'It is a Debye model'], answer: 0, explanation: 'Measured optical constants depend on how a film was made; choosing data is a physical choice.' },
      { question: 'In a multi-pole ADE update, the pole currents are…', options: ['All driven by the same E^n and summed in Ampère’s law', 'Updated one after another, each from the previous one', 'Combined into one equivalent pole', 'Only needed at the surface'], answer: 0, explanation: 'Each term has its own J (and P for Lorentz), and their sum enters the E update.' },
      { question: 'A surface plasmon on a flat metal surface has…', options: ['A shorter wavelength than light in the dielectric, so light in air cannot excite it directly', 'A longer wavelength than light', 'No electric field in the air', 'Exactly the speed of light'], answer: 0, explanation: 'k_spp is larger than the light’s wavenumber; a prism, grating or defect must supply the missing momentum.' },
      { question: 'Why did this part make the plasmon grid periodic along the surface?', options: ['So it holds a single plasmon with an exactly known k, free of the light a dipole also radiates', 'To save memory only', 'Because metals need periodic boundaries', 'To avoid the ADE'], answer: 0, explanation: 'The ringing’s frequency then matched the exact dispersion to 0.045 per cent.' },
      { question: 'What happened when the absorbing layer was only 700 nm above the surface?', options: ['It absorbed the plasmon’s evanescent tail and made the plasmon decay too fast', 'Nothing', 'The simulation became unstable', 'The plasmon wavelength doubled'], answer: 0, explanation: 'At long wavelengths the field reaches up to a micrometre into air; the layer must stay clear of it.' },
      { question: 'In Kretschmann SPR at 633 nm, silver on SF11 compared with gold on BK7 has…', options: ['A smaller shift per refractive index unit but a much narrower dip, so it resolves smaller changes', 'A larger shift and a wider dip', 'No resonance in water', 'Exactly the same performance'], answer: 0, explanation: 'Width divided by shift: about 8 × 10⁻³ for silver against 43 × 10⁻³ for gold.' }
    ]);
  };
})();
