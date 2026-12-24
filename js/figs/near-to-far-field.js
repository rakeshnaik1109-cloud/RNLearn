/* ==========================================================================
   RNLearn — Maxwell on a Grid | Near to Far Field, Part 11
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 11;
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
     Part 11: the near-to-far-field transformation and cross-sections
     ----------------------------------------------------------------------- */
  // ---- complex helpers ----
  function cx(r, i) { return { r: r, i: i || 0 }; }
  function cadd(a, b) { return { r: a.r + b.r, i: a.i + b.i }; }
  function csub(a, b) { return { r: a.r - b.r, i: a.i - b.i }; }
  function cmul(a, b) { return { r: a.r * b.r - a.i * b.i, i: a.r * b.i + a.i * b.r }; }
  function cdiv(a, b) { var d = b.r * b.r + b.i * b.i; return { r: (a.r * b.r + a.i * b.i) / d, i: (a.i * b.r - a.r * b.i) / d }; }
  function csc(a, s) { return { r: a.r * s, i: a.i * s }; }
  function cabs2(a) { return a.r * a.r + a.i * a.i; }
  function csqrt(a) { var m = Math.sqrt(Math.hypot(a.r, a.i)), t = Math.atan2(a.i, a.r) / 2; return { r: m * Math.cos(t), i: m * Math.sin(t) }; }
  // J_0..J_nmax of a complex argument z (|Im z| small) by Miller's backward recurrence
  function besselJc(z, nmax) {
    var N0 = nmax + Math.round(Math.hypot(z.r, z.i)) + 30, out = new Array(N0 + 2), n;
    out[N0 + 1] = cx(0, 0); out[N0] = cx(1, 0);
    var two = cx(0, 0);
    for (n = N0; n >= 1; n--) {
      out[n - 1] = csub(cmul(cdiv(cx(2 * n, 0), z), out[n]), out[n + 1]);
      var mag = cabs2(out[n - 1]);
      if (mag > 1e200) { for (var q = n - 1; q <= N0 + 1; q++) out[q] = csc(out[q], 1e-100); }
    }
    var s = out[0];
    for (n = 2; n <= N0; n += 2) s = cadd(s, csc(out[n], 2));
    var res = [];
    for (n = 0; n <= nmax + 1; n++) res.push(cdiv(out[n], s));
    return res;
  }
  // Y_0..Y_nmax of a real argument x by the power series for Y0, Y1 and upward recurrence
  function besselYr(x, nmax, J) {
    var g = 0.5772156649015329, L = Math.log(x / 2) + g, q = x * x / 4, t = 1, H = 0, s0 = 0, s1 = 0, k;
    // Y0 = (2/pi)[L J0 + sum_{k>=1} (-1)^{k+1} H_k q^k/(k!)^2]
    for (k = 1; k < 80; k++) { t *= q / (k * k); H += 1 / k; s0 += (k % 2 ? 1 : -1) * H * t; if (t * H < 1e-18 && k > q) break; }
    var Y0 = 2 / Math.PI * (L * J[0].r + s0);
    // Y1 = (2/pi) L J1 - 2/(pi x) - (1/pi) sum_{k>=0} (-1)^k (H_k + H_{k+1}) (x/2)^{2k+1} / (k! (k+1)!)
    var term = x / 2, Hk = 0, Hk1 = 1;
    for (k = 0; k < 80; k++) {
      s1 += (k % 2 ? -1 : 1) * (Hk + Hk1) * term;
      term *= q / ((k + 1) * (k + 2)); Hk = Hk1; Hk1 += 1 / (k + 2);
      if (Math.abs(term) * Hk1 < 1e-18 && k > q) break;
    }
    var Y1 = 2 / Math.PI * L * J[1].r - 2 / (Math.PI * x) - s1 / Math.PI;
    var Y = [Y0, Y1];
    for (k = 1; k <= nmax; k++) Y.push(2 * k / x * Y[k] - Y[k - 1]);
    return Y;
  }
  // TM scattering by a circular rod, time factor e^{jwt}: coefficients a_n (n >= 0; a_-n = a_n)
  function rodSeries(ka, m) {
    var nmax = Math.ceil(ka + 4 * Math.cbrt(ka) + 8), z = csc(m, ka);
    var Jm = besselJc(z, nmax + 1), J = besselJc(cx(ka, 0), nmax + 1), Y = besselYr(ka, nmax + 1, J), a = [];
    for (var n = 0; n <= nmax; n++) {
      // derivatives: f'_n = f_{n-1} - (n/x) f_n, with f_{-1} = -f_1
      var Jmm1 = n ? Jm[n - 1] : csc(Jm[1], -1), Jm1 = n ? J[n - 1] : csc(J[1], -1), Ym1 = n ? Y[n - 1] : -Y[1];
      var Jmp = csub(Jmm1, cmul(cdiv(cx(n, 0), z), Jm[n])), Jp = csub(Jm1, csc(J[n], n / ka));
      var H = cx(J[n].r, -Y[n]), Hp = cx(Jp.r, -(Ym1 - n / ka * Y[n]));
      var num = csub(cmul(cmul(m, Jmp), J[n]), cmul(Jm[n], Jp)), den = csub(cmul(Jm[n], Hp), cmul(cmul(m, Jmp), H));
      a.push(cdiv(num, den));
    }
    return a;
  }
  function rodTheory(ka, m, phis) {  // returns {a, T(phi) array}
    var a = rodSeries(ka, m), T = phis.map(function (p) { var s = a[0]; for (var n = 1; n < a.length; n++) s = cadd(s, csc(a[n], 2 * Math.cos(n * p))); return s; });
    var sca = cabs2(a[0]), ext = a[0].r; for (var n = 1; n < a.length; n++) { sca += 2 * cabs2(a[n]); ext += 2 * a[n].r; }
    return { a: a, T: T, sca: sca, ext: -ext };   // C = (4/k) x these
  }
  // Mie theory for a sphere (Bohren & Huffman), m = n + i k (time factor e^{-iwt}), size x
  function mie(m, x, mus) {
    var nmax = Math.round(x + 4 * Math.cbrt(x) + 2), mx = csc(m, x), nmx = Math.round(Math.max(nmax, Math.hypot(mx.r, mx.i)) + 16), n;
    var D = new Array(nmx + 1); D[nmx] = cx(0, 0);
    for (n = nmx; n >= 1; n--) { var nz = cdiv(cx(n, 0), mx); D[n - 1] = csub(nz, cdiv(cx(1, 0), cadd(D[n], nz))); }
    var psi0 = Math.cos(x), psi1 = Math.sin(x), chi0 = -Math.sin(x), chi1 = Math.cos(x);
    var Qs = 0, Qe = 0, an = [], bn = [];
    for (n = 1; n <= nmax; n++) {
      var psi = (2 * n - 1) / x * psi1 - psi0, chi = (2 * n - 1) / x * chi1 - chi0;
      var xi = cx(psi, -chi), xi1 = cx(psi1, -chi1);
      var Dm = cadd(cdiv(D[n], m), cx(n / x, 0)), Dn = cadd(cmul(D[n], m), cx(n / x, 0));
      var a = cdiv(csub(csc(Dm, psi), cx(psi1, 0)), csub(cmul(Dm, xi), xi1));
      var b = cdiv(csub(csc(Dn, psi), cx(psi1, 0)), csub(cmul(Dn, xi), xi1));
      an.push(a); bn.push(b);
      Qs += (2 * n + 1) * (cabs2(a) + cabs2(b)); Qe += (2 * n + 1) * (a.r + b.r);
      psi0 = psi1; psi1 = psi; chi0 = chi1; chi1 = chi;
    }
    Qs *= 2 / (x * x); Qe *= 2 / (x * x);
    var S1 = [], S2 = [];
    (mus || []).forEach(function (mu) {
      var p0 = 0, p1 = 1, s1 = cx(0, 0), s2 = cx(0, 0);
      for (var k = 1; k <= nmax; k++) {
        var pi = p1, tau = k * mu * pi - (k + 1) * p0, f = (2 * k + 1) / (k * (k + 1));
        s1 = cadd(s1, csc(cadd(csc(an[k - 1], pi), csc(bn[k - 1], tau)), f));
        s2 = cadd(s2, csc(cadd(csc(an[k - 1], tau), csc(bn[k - 1], pi)), f));
        var pn = ((2 * k + 1) * mu * p1 - (k + 1) * p0) / k; p0 = p1; p1 = pn;
      }
      S1.push(s1); S2.push(s2);
    });
    return { Qsca: Qs, Qext: Qe, Qabs: Qe - Qs, S1: S1, S2: S2 };
  }
  function pow10(e) { return e === 0 ? '1' : e === 1 ? '10' : '10' + String(e).replace('-', '⁻').replace(/\d/g, function (ch) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]; }); }
  function rgbOf11(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ''); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255]; }

  // 2D TM FDTD of a lossy rod (e^{jwt} convention), TF/SF plane wave, CPML, running DFTs.
  // A translation of the program p11a_rod_far_field.py.
  function rodFDTD(lam, D, epsR, epsI) {
    var S = 0.5, npml = 12, rad = D * lam / 2, bx = Math.ceil(1.25 * rad), sOut = bx + 3, sIn = bx - 2;
    var half = sOut + 4 + npml, N = 2 * half + 1, c = half, ia = c - bx, ib = c + bx, i, j, n;
    function cpml(len, shift) {
      var b = new Float64Array(len), a = new Float64Array(len);
      for (var q = 0; q < len; q++) {
        var dn = q + shift, d = Math.min(1, Math.max(0, Math.max((npml - dn) / npml, (dn - (N - 1 - npml)) / npml)));
        var sg = 3.2 * d * d * d, al = d > 0 ? 0.05 * (1 - d) : 0;
        b[q] = Math.exp(-S * (sg + al)); a[q] = sg > 0 ? sg / (sg + al) * (b[q] - 1) : 0;
      }
      return [b, a];
    }
    var E = cpml(N, 0), Hc = cpml(N - 1, 0.5), be = E[0], ae = E[1], bh = Hc[0], ah = Hc[1];
    var w = 2 * Math.PI * S / lam, T = Math.round(lam / S), steps = 30 * T, rec0 = steps - 2 * T;
    var ca = new Float64Array(N * N), cb = new Float64Array(N * N), mask = new Uint8Array(N * N);
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
      var q = i * N + j, ins = (i - c) * (i - c) + (j - c) * (j - c) < rad * rad, le = ins ? epsI * w / (2 * epsR) : 0;
      ca[q] = (1 - le) / (1 + le); cb[q] = S / (ins ? epsR : 1) / (1 + le); mask[q] = ins ? 1 : 0;
    }
    var ez = new Float64Array(N * N), hx = new Float64Array(N * (N - 1)), hy = new Float64Array((N - 1) * N);
    var phx = new Float64Array(N * (N - 1)), phy = new Float64Array((N - 1) * N), pex = new Float64Array(N * N), pey = new Float64Array(N * N);
    var ie = new Float64Array(N + steps), ih = new Float64Array(N + steps - 1);
    var FEr = new Float64Array(N * N), FEi = new Float64Array(N * N), FXr = new Float64Array(N * N), FXi = new Float64Array(N * N), FYr = new Float64Array(N * N), FYi = new Float64Array(N * N), Fr = 0, Fi = 0;
    for (n = 0; n < steps; n++) {
      for (i = 0; i < ie.length - 1; i++) ih[i] += S * (ie[i + 1] - ie[i]);
      for (i = 0; i < N; i++) for (j = 0; j < N - 1; j++) {          // hx(i, j+1/2)
        var k = i * (N - 1) + j, dy = ez[i * N + j + 1] - ez[i * N + j];
        phx[k] = bh[j] * phx[k] + ah[j] * dy; hx[k] -= S * (dy + phx[k]);
      }
      for (i = 0; i < N - 1; i++) for (j = 0; j < N; j++) {          // hy(i+1/2, j)
        var k2 = i * N + j, dx = ez[(i + 1) * N + j] - ez[i * N + j];
        phy[k2] = bh[i] * phy[k2] + ah[i] * dx; hy[k2] += S * (dx + phy[k2]);
      }
      for (j = ia; j <= ib; j++) { hy[(ia - 1) * N + j] -= S * ie[ia]; hy[ib * N + j] += S * ie[ib]; }
      for (i = ia; i <= ib; i++) { hx[i * (N - 1) + ia - 1] += S * ie[i]; hx[i * (N - 1) + ib] -= S * ie[i]; }
      if (n >= rec0) {
        var cr = Math.cos(w * (n + 0.5)), ci = -Math.sin(w * (n + 0.5));
        for (i = 0; i < N; i++) for (j = 1; j < N - 1; j++) { var v = 0.5 * (hx[i * (N - 1) + j] + hx[i * (N - 1) + j - 1]); FXr[i * N + j] += v * cr; FXi[i * N + j] += v * ci; }
        for (i = 1; i < N - 1; i++) for (j = 0; j < N; j++) { var u = 0.5 * (hy[i * N + j] + hy[(i - 1) * N + j]); FYr[i * N + j] += u * cr; FYi[i * N + j] += u * ci; }
      }
      for (i = 1; i < ie.length - 1; i++) ie[i] += S * (ih[i] - ih[i - 1]);
      ie[0] = Math.min(1, n / (3 * T)) * Math.sin(w * (n + 1));
      for (i = 1; i < N - 1; i++) for (j = 1; j < N - 1; j++) {
        var p = i * N + j, dxh = hy[i * N + j] - hy[(i - 1) * N + j], dyh = hx[i * (N - 1) + j] - hx[i * (N - 1) + j - 1];
        pex[p] = be[i] * pex[p] + ae[i] * dxh; pey[p] = be[j] * pey[p] + ae[j] * dyh;
        ez[p] = ca[p] * ez[p] + cb[p] * ((dxh + pex[p]) - (dyh + pey[p]));
      }
      for (j = ia; j <= ib; j++) { ez[ia * N + j] -= S * ih[ia - 1]; ez[ib * N + j] += S * ih[ib]; }
      if (n >= rec0) {
        var er = Math.cos(w * (n + 1)), ei = -Math.sin(w * (n + 1));
        for (p = 0; p < N * N; p++) { FEr[p] += ez[p] * er; FEi[p] += ez[p] * ei; }
        Fr += ie[c] * er; Fi += ie[c] * ei;
      }
    }
    // normalise by the incident phasor at the centre
    var d2 = Fr * Fr + Fi * Fi;
    [[FEr, FEi], [FXr, FXi], [FYr, FYi]].forEach(function (F) { for (var p = 0; p < N * N; p++) { var a = F[0][p], b = F[1][p]; F[0][p] = (a * Fr + b * Fi) / d2; F[1][p] = (b * Fr - a * Fi) / d2; } });
    return { N: N, c: c, rad: rad, bx: bx, sOut: sOut, sIn: sIn, npml: npml, FEr: FEr, FEi: FEi, FXr: FXr, FXi: FXi, FYr: FYr, FYi: FYi, mask: mask, lam: lam };
  }
  // Outward flux and far-field integral I(phi) on the square |x|, |y| <= s about the centre
  function contour11(R, s, k, phis) {
    var N = R.N, c = R.c, flux = 0, Ir = new Float64Array(phis.length), Ii = new Float64Array(phis.length);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (nn) {
      var nx = nn[0], ny = nn[1];
      for (var u = -s; u <= s; u++) {
        var wgt = (u === -s || u === s) ? 0.5 : 1, i, j, px, py;
        if (nx) { i = c + nx * s; j = c + u; px = nx * s; py = u; } else { i = c + u; j = c + ny * s; px = u; py = ny * s; }
        var q = i * N + j, Er = R.FEr[q], Ei = R.FEi[q], Xr = R.FXr[q], Xi = R.FXi[q], Yr = R.FYr[q], Yi = R.FYi[q];
        // S = E x H*: (Sx, Sy) = (-Ez Hy*, Ez Hx*)
        flux += wgt * 0.5 * (nx * (-(Er * Yr + Ei * Yi)) + ny * (Er * Xr + Ei * Xi));
        var jr = nx * Yr - ny * Xr, ji = nx * Yi - ny * Xi;
        for (var a = 0; a < phis.length; a++) {
          var cp = Math.cos(phis[a]), sp = Math.sin(phis[a]), dot = cp * nx + sp * ny, fr = -jr + dot * Er, fi = -ji + dot * Ei;
          var ph = k * (cp * px + sp * py), cr = Math.cos(ph), ci = Math.sin(ph);
          Ir[a] += wgt * (fr * cr - fi * ci); Ii[a] += wgt * (fr * ci + fi * cr);
        }
      }
    });
    return { flux: flux, Ir: Ir, Ii: Ii };
  }

  FIG['fig-fdtd11-boxes'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, svgWrap = div('', container);
    var pick = buttons(container, ['Scattered power', 'Absorbed power', 'Far field'], function (i) { mode = i; pick(i); draw(); });
    pick(0);
    var out = readout(container);
    var TXT = [
      'The <strong>outer box</strong> (red) lies in the scattered-field region, between the TF/SF boundary and the absorbing layer. There the grid holds only the scattered wave, so the net power flowing out through the box, the integral of ½ Re(<strong>E</strong> × <strong>H</strong>*) · <strong>n</strong>, is the scattered power. Divided by the incident intensity it is the scattering cross-section.',
      'The <strong>inner box</strong> (blue) lies inside the TF/SF boundary, where the grid holds the total field, and encloses the particle. Power flows in on one side and out on the other; what does not come out was absorbed. The net inward flux divided by the incident intensity is the absorption cross-section. Extinction is the sum of the two.',
      'On the <strong>outer box</strong> the tangential fields are replaced by surface currents <strong>J</strong> = <strong>n</strong> × <strong>H</strong> and <strong>M</strong> = −<strong>n</strong> × <strong>E</strong>, which radiate exactly the scattered field outside the box. Each point of the box contributes with the phase e<sup>jk r̂·r′</sup> of its path difference to a distant observer in direction r̂, so one integral gives the far field in every direction, without a grid out to infinity.'
    ];
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Where the boxes go: the scatterer, the TF/SF boundary, the scattered-field box, the total-field box and the absorbing layer'), svg = A.svg, W = A.W, fs = A.fs;
      var size = Math.min(W - 20, 280), x0 = (W - size) / 2, y0 = 10, cx0 = x0 + size / 2, cy0 = y0 + size / 2;
      function sq(h, attrs) { var a = { x: cx0 - h, y: cy0 - h, width: 2 * h, height: 2 * h, fill: 'none' }; for (var k in attrs) a[k] = attrs[k]; return el('rect', a, svg); }
      sq(size / 2, { fill: GREY, 'fill-opacity': 0.18, stroke: c.ink2 });
      sq(size / 2 - size * 0.09, { fill: c.surface, stroke: 'none' });
      txt(svg, cx0, y0 + size * 0.06, 'absorbing layer', { size: fs(9), fill: c.ink2 });
      var hS = size * 0.36, hT = size * 0.25, hI = size * 0.19, r = size * 0.12;
      sq(hS, { stroke: RED, 'stroke-width': mode !== 1 ? 2.6 : 1.2, 'stroke-opacity': mode !== 1 ? 1 : 0.4 });
      sq(hT, { stroke: c.ink, 'stroke-dasharray': '5 4' });
      sq(hI, { stroke: BLUE, 'stroke-width': mode === 1 ? 2.6 : 1.2, 'stroke-opacity': mode === 1 ? 1 : 0.4 });
      el('circle', { cx: cx0, cy: cy0, r: r, fill: AMBER, 'fill-opacity': 0.55, stroke: c.ink2 }, svg);
      txt(svg, cx0, cy0 + 4, 'particle', { size: fs(9), fill: c.ink });
      txt(svg, cx0, cy0 - hT - 4, 'TF/SF', { size: fs(9), fill: c.ink2 });
      if (mode === 2) {
        // arrows for n, J and M on the right side of the outer box, and a far-field direction
        var xs = cx0 + hS, ph = -35 * Math.PI / 180;
        [-0.5, 0, 0.5].forEach(function (f) {
          var yy = cy0 + f * hS;
          el('line', { x1: xs, y1: yy, x2: xs + 16, y2: yy, stroke: c.ink, 'stroke-width': 1.5 }, svg);
          el('line', { x1: xs, y1: yy, x2: xs, y2: yy - 14, stroke: GREEN, 'stroke-width': 2 }, svg);
        });
        txt(svg, xs + 22, cy0 + 4, 'n', { size: fs(10), fill: c.ink, anchor: 'start', italic: true });
        txt(svg, xs - 4, cy0 - 0.5 * hS - 16, 'J, M', { size: fs(10), fill: GREEN, anchor: 'end' });
        var L = size * 0.55;
        el('line', { x1: cx0, y1: cy0, x2: cx0 + L * Math.cos(ph), y2: cy0 + L * Math.sin(ph), stroke: PURPLE, 'stroke-width': 1.6, 'stroke-dasharray': '6 3' }, svg);
        txt(svg, cx0 + L * Math.cos(ph) + 4, cy0 + L * Math.sin(ph) - 4, 'to the far field', { size: fs(9), fill: PURPLE, anchor: W < 420 ? 'end' : 'start' });
      }
      out.innerHTML = TXT[mode] + NOTE + 'The plane wave enters at the dashed TF/SF boundary. Every box is a set of running Fourier transforms at one frequency, recorded while the simulation runs; nothing outside the grid is simulated.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-fdtd11-rod'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lam = 20, D = 1.0, er = 2.25, ei = 0.3, R = null, mapBox = div('', container), svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd11-lam', label: 'Cells per wavelength', min: 10, max: 40, step: 2, value: lam, unit: '', onChange: function (v) { lam = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd11-d', label: 'Rod diameter', min: 0.2, max: 1.6, step: 0.05, value: D, unit: 'λ', onChange: function (v) { D = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd11-er', label: 'Re ε of the rod', min: 1.2, max: 6, step: 0.05, value: er, unit: '', onChange: function (v) { er = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd11-ei', label: 'Loss, −Im ε', min: 0, max: 0.6, step: 0.05, value: ei, unit: '', onChange: function (v) { ei = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(function () { out.innerHTML = 'Running the simulation…'; setTimeout(function () { R = null; draw(); }, 20); }, 250);
    var cv = null;
    function drawMap(c) {
      mapBox.innerHTML = '';
      var N = R.N, w = Math.max(240, Math.min(320, Math.round(mapBox.clientWidth || container.clientWidth || 320)));
      cv = FIG.createCanvas(mapBox, w, w);
      cv.canvas.setAttribute('role', 'img');
      cv.canvas.setAttribute('aria-label', 'The real part of the electric field around the rod at one frequency, with the measurement boxes drawn on it');
      cv.canvas.style.display = 'block'; cv.canvas.style.margin = '0 auto';
      var off = document.createElement('canvas'); off.width = N; off.height = N;
      var octx = off.getContext('2d'), img = octx.createImageData(N, N), d = img.data, bg = rgbOf11(c.surface), mx = 0, i, j;
      for (i = 0; i < N * N; i++) mx = Math.max(mx, Math.abs(R.FEr[i]));
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        var q = i * N + j, v = R.FEr[q] / (0.8 * mx), t = Math.min(1, Math.abs(v)), col = v >= 0 ? [220, 38, 38] : [37, 99, 235], p = ((N - 1 - j) * N + i) * 4;
        d[p] = bg[0] + (col[0] - bg[0]) * t; d[p + 1] = bg[1] + (col[1] - bg[1]) * t; d[p + 2] = bg[2] + (col[2] - bg[2]) * t; d[p + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      var ctx = cv.ctx; ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, w);
      var sc = w / N, mid = (R.c + 0.5) * sc;
      function box(h, col, dash, lw) { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.strokeRect(mid - h * sc, mid - h * sc, 2 * h * sc, 2 * h * sc); }
      box(R.sOut, RED, [], 2); box(R.sIn, BLUE, [], 2); box(R.bx + 0.5, c.ink, [5, 4], 1.2);
      ctx.setLineDash([]); ctx.strokeStyle = c.ink2; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(mid, mid, R.rad * sc, 0, 2 * Math.PI); ctx.stroke();
      ctx.fillStyle = 'rgba(107,114,128,0.25)'; var pw = R.npml * sc;
      ctx.fillRect(0, 0, w, pw); ctx.fillRect(0, w - pw, w, pw); ctx.fillRect(0, pw, pw, w - 2 * pw); ctx.fillRect(w - pw, pw, pw, w - 2 * pw);
    }
    function draw() {
      var c = C(), t0 = performance.now();
      if (!R) { R = rodFDTD(lam, D, er, ei); R.ms = performance.now() - t0; }
      drawMap(c);
      var k = 2 * Math.PI / lam, phis = [], i;
      for (i = 0; i < 120; i++) phis.push(i * Math.PI / 60);
      var co = contour11(R, R.sOut, k, phis), ci = contour11(R, R.sIn, k, [0]);
      var m = csqrt(cx(er, -ei)), th = rodTheory(k * R.rad, m, phis);
      var swF = phis.map(function (p, a) { return k / 4 * (co.Ir[a] * co.Ir[a] + co.Ii[a] * co.Ii[a]) / lam; });
      var swE = th.T.map(function (t) { return 4 / k * cabs2(t) / lam; });
      var err = 0, top = 0, ntff = 0;
      for (i = 0; i < phis.length; i++) { err = Math.max(err, Math.abs(swF[i] - swE[i])); top = Math.max(top, swE[i]); ntff += swF[i] * lam * Math.PI / 60 / (2 * Math.PI); }
      var Dc = 2 * R.rad, Qs = 2 * co.flux / Dc, Qa = -2 * ci.flux / Dc, QsE = 4 / k * th.sca / Dc, QeE = 4 / k * th.ext / Dc, QaE = QeE - QsE, Qn = ntff / Dc;
      var A = newSVG(svgWrap, container, 270, 'Scattering width of the rod against angle: FDTD with the near-to-far-field transformation, and the exact series'), svg = A.svg, W = A.W, fs = A.fs;
      var lo = Math.pow(10, Math.floor(Math.log10(Math.max(1e-6, Math.min.apply(null, swE.slice(0, 61)))))), hi = Math.pow(10, Math.ceil(Math.log10(top * 1.01)));
      if (hi / lo > 1e5) lo = hi / 1e5;
      var o = { L: 54, R: W - 16, T: 12, B: 220, x0: 0, x1: 180, y0: lo, y1: hi, logY: true, xt: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], yl: 'scattering width σ / λ', xl: 'angle from the forward direction φ (degrees)' };
      var yt = []; for (var e = Math.round(Math.log10(lo)); e <= Math.log10(hi) + 1e-9; e++) yt.push([Math.pow(10, e), pow10(e)]);
      o.yt = yt;
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var line = []; for (i = 0; i <= 60; i++) line.push([i * 3, Math.max(lo, swE[i])]);
      poly(g, line, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.5 });
      for (i = 0; i <= 60; i += 2) el('circle', { cx: ax.X(i * 3), cy: ax.Y(Math.max(lo, swF[i])), r: 3.2, fill: RED }, g);
      legend(svg, [['exact series', c.ink], ['FDTD + near-to-far field', RED]], o.R - (W < 420 ? 150 : 175), o.T + 14, fs, c);
      out.innerHTML = 'Scattering width within <strong>' + fmt(100 * err / top, 1) + '%</strong> of the exact series (largest difference over the peak). Efficiencies per diameter: scattering <strong>' + fmt(Qs, 3) + '</strong> from the flux, ' + fmt(Qn, 3) + ' from the far field, exact <strong>' + fmt(QsE, 3) + '</strong>; absorption <strong>' + fmt(Math.abs(Qa) < 5e-4 ? 0 : Qa, 3) + '</strong>, exact <strong>' + fmt(Math.abs(QaE) < 5e-4 ? 0 : QaE, 3) + '</strong>.' +
        NOTE + 'One run of ' + R.N + ' × ' + R.N + ' cells and ' + Math.round(30 * lam / 0.5) + ' steps took ' + fmt(R.ms / 1000, 2) + ' s here. The map shows the real part of E<sub>z</sub> at the frequency of the wave, the plane wave inside the dashed TF/SF box and only the scattered wave outside it; red is the far-field box, blue the absorption box, grey the absorbing layer.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-fdtd11-mie'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Er = 2.25, Ei = 0.3, x = 2, svgA = div('', container), svgB = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd11-n', label: 'Re ε of the sphere', min: 1.1, max: 16, step: 0.05, value: Er, unit: '', onChange: function (v) { Er = v; draw(); } });
    FIG.slider(ctr, { id: 'fd11-k', label: 'Im ε of the sphere', min: 0, max: 3, step: 0.05, value: Ei, unit: '', onChange: function (v) { Ei = v; draw(); } });
    FIG.slider(ctr, { id: 'fd11-x', label: 'Size parameter x = ka', min: 0.1, max: 10, step: 0.05, value: x, unit: '', onChange: function (v) { x = v; draw(); } });
    var out = readout(container);
    var FD = [[20, 1.3476, 0.6713], [30, 1.2777, 0.6459], [40, 1.3042, 0.6558]];
    function draw() {
      var c = C(), m = csqrt(cx(Er, Ei)), xs = [], Qs = [], Qa = [], Qe = [], i;
      for (i = 1; i <= 200; i++) { var xx = 0.05 * i, r = mie(m, xx); xs.push(xx); Qs.push(r.Qsca); Qa.push(r.Qabs); Qe.push(r.Qext); }
      var top = Math.max.apply(null, Qe) * 1.08;
      var A = newSVG(svgA, container, 250, 'Mie efficiencies of a sphere against size parameter'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 46, R: W - 16, T: 12, B: 205, x0: 0, x1: 10, y0: 0, y1: Math.max(0.5, top), xl: 'size parameter x = 2πa/λ', yl: 'efficiency Q' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      poly(g, xs.map(function (v, q) { return [v, Qe[q]]; }), ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.6 });
      poly(g, xs.map(function (v, q) { return [v, Qs[q]]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.6 });
      poly(g, xs.map(function (v, q) { return [v, Qa[q]]; }), ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 1.6 });
      el('line', { x1: ax.X(x), y1: o.T, x2: ax.X(x), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, g);
      var prog = Math.abs(Er - 2.25) < 1e-6 && Math.abs(Ei - 0.3) < 1e-6;
      if (prog) FD.forEach(function (f, q) { var op = 0.45 + 0.27 * q; el('circle', { cx: ax.X(2), cy: ax.Y(f[1]), r: 3.4, fill: RED, 'fill-opacity': op }, g); el('circle', { cx: ax.X(2), cy: ax.Y(f[2]), r: 3.4, fill: RED, 'fill-opacity': op }, g); });
      legend(svg, [['extinction', c.ink], ['scattering', BLUE], ['absorption', AMBER]], o.R - 110, o.T + 14, fs, c);
      var r = mie(m, x, []), mus = [];
      for (i = 0; i <= 90; i++) mus.push(Math.cos(i * Math.PI / 90));
      var pr = mie(m, x, mus), I1 = pr.S1.map(cabs2), I2 = pr.S2.map(cabs2), mx = Math.max(Math.max.apply(null, I1), Math.max.apply(null, I2));
      var B = newSVG(svgB, container, 220, 'Mie scattering pattern of a sphere for two polarisations'), sv = B.svg, Wb = B.W;
      var lo = mx / 1e5;
      var ob = { L: 54, R: Wb - 16, T: 12, B: 175, x0: 0, x1: 180, y0: lo, y1: mx * 1.5, logY: true, xt: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], yt: [], xl: 'scattering angle θ (degrees)', yl: '|S|² (log scale)' };
      for (var e = Math.ceil(Math.log10(lo)); e <= Math.log10(mx * 1.5); e++) ob.yt.push([Math.pow(10, e), pow10(e)]);
      var bx = axes(sv, c, B.fs, ob), gb = clipG(sv, ob.L, ob.T, ob.R - ob.L, ob.B - ob.T);
      poly(gb, mus.map(function (u, q) { return [q * 2, Math.max(lo, I1[q])]; }), bx.X, bx.Y, { stroke: RED, 'stroke-width': 1.6 });
      poly(gb, mus.map(function (u, q) { return [q * 2, Math.max(lo, I2[q])]; }), bx.X, bx.Y, { stroke: BLUE, 'stroke-width': 1.6, 'stroke-dasharray': '6 3' });
      legend(sv, [['E perpendicular to the plane, |S₁|²', RED], ['E in the plane, |S₂|²', BLUE, '6 3']], ob.L + 8, ob.B - 26, B.fs, c);
      var thm = 4 / (x * x) * pr.S1[0].r;    // optical theorem: Q_ext = (4/x^2) Re S(0)
      out.innerHTML = 'For ε = ' + fmt(Er, 2) + ' + ' + fmt(Ei, 2) + 'i (n = ' + fmt(m.r, 3) + ' + ' + fmt(m.i, 3) + 'i) at x = ' + fmt(x, 2) + ': Q<sub>sca</sub> = <strong>' + fmt(r.Qsca, 4) + '</strong>, Q<sub>abs</sub> = <strong>' + fmt(r.Qabs, 4) + '</strong>, Q<sub>ext</sub> = <strong>' + fmt(r.Qext, 4) + '</strong>; the optical theorem, from the forward amplitude alone, gives ' + fmt(thm, 4) + '.' +
        (prog ? ' The red dots at x = 2 are the 3D FDTD program at 20, 30 and 40 cells per wavelength (darker for finer): Q<sub>sca</sub> ' + FD.map(function (f) { return fmt(f[1], 3); }).join(', ') + ' and Q<sub>abs</sub> ' + FD.map(function (f) { return fmt(f[2], 3); }).join(', ') + ' against Mie’s 1.303 and 0.656.' : '') +
        NOTE + 'Small spheres scatter like a dipole: equal forward and backward, and no scattering at 90° for E in the plane. Larger ones throw most of their light forward. With Im ε = 0 there is no absorption and Q<sub>ext</sub> = Q<sub>sca</sub>, tending to 2 for very large spheres: the extinction paradox.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-quiz-fdtd11'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why not simply make the grid large enough to reach the far field?', options: ['The far field begins many wavelengths away, and in 3D the cost grows with the cube of the distance', 'The PML forbids it', 'The far field is not a solution of Maxwell’s equations', 'FDTD cannot store complex numbers'], answer: 0, explanation: 'A few cells around the particle, a running Fourier transform and one integral give the far field in every direction instead.' },
      { question: 'The equivalent currents on the closed box are…', options: ['J = n × H and M = −n × E', 'J = E and M = H', 'J = n · E and M = n · H', 'The currents in the particle'], answer: 0, explanation: 'Love’s equivalence principle: they radiate the same field outside the box as the particle does.' },
      { question: 'Where must the far-field box be placed?', options: ['In the scattered-field region, between the TF/SF boundary and the absorbing layer', 'Inside the particle', 'Inside the PML', 'Anywhere, it does not matter'], answer: 0, explanation: 'Outside the TF/SF boundary only the scattered wave is on the grid, which is what the far field should be.' },
      { question: 'The flux through a box inside the total-field region, around the particle, gives…', options: ['Minus the absorbed power', 'The scattered power', 'The incident power', 'Zero, always'], answer: 0, explanation: 'Whatever flows in and does not flow out was absorbed.' },
      { question: 'The scattering cross-section is…', options: ['The scattered power divided by the incident intensity', 'The particle’s geometric area', 'The scattered power divided by the incident power', 'Always smaller than the geometric area'], answer: 0, explanation: 'It has units of area (length in 2D) and can be several times the geometric cross-section.' },
      { question: 'The optical theorem relates extinction to…', options: ['The forward scattering amplitude', 'The backward scattering amplitude', 'The total absorbed power', 'The particle’s volume'], answer: 0, explanation: 'Extinction is the interference of the forward scattered wave with the incident wave, which removes power from it.' },
      { question: 'For the 2D lossy rod at 80 cells per wavelength, the scattering width agreed with the exact series within…', options: ['0.1%', '10%', '2%', 'Only qualitatively'], answer: 0, explanation: '2.3% at 20 cells and 0.6% at 40: second-order convergence.' },
      { question: 'For the 3D sphere the errors did not fall smoothly with resolution because…', options: ['The staircased sphere’s volume jumps around as the radius in cells changes', 'The PML failed', 'The time step was too large', 'Mie theory is approximate'], answer: 0, explanation: 'A radius of 6.37, 9.55 or 12.73 cells captures a different fraction of the true volume; Part 14 smooths this out.' },
      { question: 'A small dielectric sphere lit by light polarised in the scattering plane scatters nothing at…', options: ['90°', '0°', '180°', 'Every angle equally'], answer: 0, explanation: 'A dipole does not radiate along its own axis.' },
      { question: 'What is the extinction paradox?', options: ['A large sphere removes twice its geometric cross-section from the beam', 'Large spheres are transparent', 'Absorption exceeds extinction', 'Small spheres have Q = 2'], answer: 0, explanation: 'Half by absorbing or reflecting, half by diffraction around its edge, which counts as scattering.' }
    ]);
  };
})();
