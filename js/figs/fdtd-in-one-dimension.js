/* ==========================================================================
   RNLearn — Maxwell on a Grid | FDTD in One Dimension, Part 2
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 2;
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
     Figure: a 1D FDTD playground
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd2-sim'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 300, src = 60, kind = 'soft', wave = 'gauss', mat = 'none', bnd = 'pec';
    var ctr = div('fig-controls', container);
    function sel(id, label, opts, val, set) { FIG.select(ctr, { id: id, label: label, value: val, options: opts, onChange: function (v) { set(v); view.restart(); } }); }
    sel('fd2-src', 'Source', [{ value: 'soft', label: 'Soft (adds to Ez)' }, { value: 'hard', label: 'Hard (sets Ez)' }], kind, function (v) { kind = v; });
    sel('fd2-wave', 'Waveform', [{ value: 'gauss', label: 'Gaussian pulse' }, { value: 'ricker', label: 'Ricker wavelet' }, { value: 'sine', label: 'Switched-on sine' }], wave, function (v) { wave = v; });
    sel('fd2-mat', 'Right half', [{ value: 'none', label: 'Vacuum' }, { value: 'glass', label: 'Glass, n = 1.5' }, { value: 'n3', label: 'Silicon-like, n = 3.5' }, { value: 'lossy', label: 'Lossy dielectric' }, { value: 'metal', label: 'Good conductor' }], mat, function (v) { mat = v; });
    sel('fd2-bnd', 'Grid ends', [{ value: 'pec', label: 'Perfect electric conductor' }, { value: 'pmc', label: 'Perfect magnetic conductor' }, { value: 'copy', label: 'Open (the S = 1 trick)' }], bnd, function (v) { bnd = v; });
    function waveFn() {
      if (wave === 'gauss') return gauss(12, 50);
      if (wave === 'ricker') return function (n) { var a = Math.PI * Math.PI * Math.pow((n - 60) / 22, 2); return (1 - 2 * a) * Math.exp(-a); };
      return function (n) { return Math.min(1, n / 60) * Math.sin(2 * Math.PI * n / 30) * 0.5; };
    }
    var half = 170;
    var view = LiveView(figEl, container, {
      height: 240, perFrame: 2, label: 'Animation of a one-dimensional FDTD simulation with a choice of source, material and boundary',
      make: function () {
        var eps = 1, le = 0;
        if (mat === 'glass') eps = 2.25; else if (mat === 'n3') eps = 12.25; else if (mat === 'lossy') { eps = 4; le = 0.02; } else if (mat === 'metal') { le = 2; }
        return Sim1D({ N: N, S: 1, left: bnd, right: bnd, src: src, kind: kind, wave: waveFn(),
          eps: function (i) { return i >= half ? eps : 1; }, le: function (i) { return i >= half ? le : 0; } });
      },
      showH: function () { return false; },
      regions: function () {
        var r = [];
        if (mat !== 'none') r.push({ a: half, b: N - 1, color: mat === 'metal' ? GREY : mat === 'lossy' ? AMBER : TEAL, label: { glass: 'glass', n3: 'n = 3.5', lossy: 'lossy dielectric', metal: 'conductor' }[mat] });
        r.push({ a: src - 1, b: src + 1, color: RED, label: 'source' });
        return r;
      },
      onFrame: function () { return { pec: 'Ends: Ez = 0, so waves flip sign', pmc: 'Ends: H = 0, so waves come back upright', copy: 'Ends: waves leave (exact only at S = 1 in vacuum)' }[bnd]; }
    });
  };

  /* -----------------------------------------------------------------------
     Figure: reflection and transmission at an interface, FDTD against Fresnel
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd2-fresnel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n2 = 2, width = 30;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd2-n', label: 'Refractive index n₂', min: 1, max: 4, step: 0.05, value: n2, unit: '', onChange: function (v) { n2 = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd2-w', label: 'Pulse width (time steps)', min: 4, max: 40, step: 1, value: width, unit: '', onChange: function (v) { width = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(draw, 40);
    function draw() {
      var N = 1200, src = 200, iface = 600, pr = 400, pt = 760, steps = 1500;
      var sim = Sim1D({ N: N, S: 1, left: 'copy', right: 'copy', src: src, wave: gauss(width, 4 * width), eps: function (i) { return i >= iface ? n2 * n2 : 1; } });
      var recR = new Float64Array(steps), recT = new Float64Array(steps), snap = null, snapAt = Math.round(iface - src + 4 * width + 160);
      for (var s = 0; s < steps; s++) { sim.step(); recR[s] = sim.ez[pr]; recT[s] = sim.ez[pt]; if (s === snapAt) snap = Array.prototype.slice.call(sim.ez); }
      var rM = 0, tM = 0, lateStart = pr - src + 8 * width;
      for (s = lateStart; s < steps; s++) if (Math.abs(recR[s]) > Math.abs(rM)) rM = recR[s];
      for (s = 0; s < steps; s++) if (recT[s] > tM) tM = recT[s];
      var r = rM / 0.5, t = tM / 0.5, rF = (1 - n2) / (1 + n2), tF = 2 / (1 + n2);
      var c = C(), A = newSVG(svgWrap, container, 230, 'Snapshot of Ez after a pulse has hit an interface, showing the reflected and transmitted pulses'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 44, R: W - 10, T: 16, B: 190, x0: 0, x1: N, y0: -0.6, y1: 0.6, yl: 'Ez', xl: 'cell index', xt: niceTicks(0, N, 6), yt: [[-0.5, '−0.5'], [0, '0'], [0.5, '0.5']] };
      el('rect', { x: o.L + (o.R - o.L) * iface / N, y: o.T, width: (o.R - o.L) * (N - iface) / N, height: o.B - o.T, fill: TEAL, opacity: 0.12 }, svg);
      var ax = axes(svg, c, fs, o);
      var P = []; for (var i = 0; i < N; i += 2) P.push([i, snap[i]]);
      poly(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2 });
      txt(svg, ax.X(iface) + 6, o.T + 12, 'n₂ = ' + fmt(n2, 2), { anchor: 'start', size: fs(10), fill: c.ink2 });
      out.innerHTML = 'Reflected amplitude r = <strong>' + fmt(r, 4) + '</strong> (Fresnel ' + fmt(rF, 4) + '), transmitted t = <strong>' + fmt(t, 4) + '</strong> (Fresnel ' + fmt(tF, 4) + ').' +
        NOTE + 'The transmitted pulse is ' + fmt(n2, 2) + ' times shorter in space because it moves ' + fmt(n2, 2) + ' times slower. Narrow it to a few steps and the grid inside the material can no longer resolve it, so the measured t drifts from Fresnel’s value: a first taste of numerical dispersion (Part 3).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the whole spectrum of a slab from one run
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd2-spectrum'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nS = 2, d = 300;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd2-sn', label: 'Slab index n', min: 1.2, max: 4, step: 0.1, value: nS, unit: '', onChange: function (v) { nS = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd2-sd', label: 'Thickness', min: 50, max: 800, step: 25, value: d, unit: ' nm', onChange: function (v) { d = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(draw, 120);
    var c0 = 299792458, dx = 5e-9, dt = dx / c0, steps = 9000;
    var lams = []; for (var k = 0; k <= 160; k++) lams.push(400 + 800 * k / 160);
    function dft(sig, lam) { var w = 2 * Math.PI * c0 / (lam * 1e-9) * dt, re = 0, im = 0; for (var n = 0; n < sig.length; n++) { re += sig[n] * Math.cos(w * n); im -= sig[n] * Math.sin(w * n); } return re * re + im * im; }
    function draw() {
      var cells = Math.round(d * 1e-9 / dx), s0 = 500, s1 = s0 + cells, N = s1 + 300, src = 300, pr = 400, pt = s1 + 100;
      function run(slab) {
        var sim = Sim1D({ N: N, S: 1, left: 'copy', right: 'copy', src: src, wave: gauss(20, 80), eps: function (i) { return slab && i >= s0 && i < s1 ? nS * nS : 1; } });
        var a = new Float64Array(steps), b = new Float64Array(steps);
        for (var s = 0; s < steps; s++) { sim.step(); a[s] = sim.ez[pr]; b[s] = sim.ez[pt]; }
        return [a, b];
      }
      var inc = run(false), tot = run(true), ref = new Float64Array(steps);
      for (var s = 0; s < steps; s++) ref[s] = tot[0][s] - inc[0][s];
      var r1 = (1 - nS) / (1 + nS), F = 4 * r1 * r1 / Math.pow(1 - r1 * r1, 2);
      var R = [], T = [], Tx = [], err = 0;
      lams.forEach(function (lam) {
        var Ti = dft(tot[1], lam) / dft(inc[1], lam), Ri = dft(ref, lam) / dft(inc[0], lam), Te = 1 / (1 + F * Math.pow(Math.sin(2 * Math.PI * nS * d / lam), 2));
        R.push([lam, Ri]); T.push([lam, Ti]); Tx.push([lam, Te]); err = Math.max(err, Math.abs(Ti - Te));
      });
      var c = C(), A = newSVG(svgWrap, container, 260, 'Reflection and transmission spectra of a dielectric slab computed by FDTD, with the exact transmission for comparison'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 48, R: W - 12, T: 14, B: 214, x0: 400, x1: 1200, y0: 0, y1: 1, xl: 'wavelength (nm)', yl: 'fraction of power' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T - 2, o.R - o.L, o.B - o.T + 4);
      poly(g, T, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 });
      poly(g, R, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.4 });
      poly(g, Tx, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' });
      legend(svg, [['T, FDTD', BLUE], ['R, FDTD', AMBER], ['T, exact (Airy formula)', c.ink, '5 4']], o.R - 170, o.T + 14, fs, c);
      out.innerHTML = 'Two runs of ' + steps.toLocaleString('en-GB') + ' steps, one with the slab and one without, give the whole spectrum. Largest difference from the exact transmission between 400 and 1200 nm: <strong>' + fmt(err, 4) + '</strong>.' +
        NOTE + 'Transmission peaks where the slab is a whole number of half-wavelengths thick: λ = 2nd/m. Here 2nd = ' + Math.round(2 * nS * d) + ' nm.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-fdtd2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In the 1D update, which array is updated first in each step?', options: ['Hy, from the newest Ez', 'Ez, from the oldest Hy', 'Both from the same old values', 'Neither; they are solved together'], answer: 0, explanation: 'Hy jumps to n + ½ using Ez at n, then Ez jumps to n + 1 using that new Hy.' },
      { question: 'A soft source…', options: ['Adds its value to the field at the source cell', 'Replaces the field at the source cell', 'Only works at S = 1', 'Reflects all incoming waves'], answer: 0, explanation: 'Because it adds rather than overwrites, waves coming back pass straight through it.' },
      { question: 'A pulse hits a perfect electric conductor (Ez = 0) at the end of the grid. It comes back…', options: ['Inverted', 'Upright', 'Absorbed', 'Twice as large'], answer: 0, explanation: 'The reflection coefficient of a perfect electric conductor is −1 for E.' },
      { question: 'To model a material with relative permittivity εr, the Ez update…', options: ['Divides the curl of H by εr', 'Multiplies Hy by εr', 'Changes the cell size', 'Changes the time step only in the material'], answer: 0, explanation: 'From ε ∂E/∂t = ∂H/∂x: the coefficient becomes S/εr.' },
      { question: 'A pulse in vacuum meets glass with n = 2. The Fresnel reflection coefficient for E is…', options: ['−1/3', '+1/3', '−1/2', '2/3'], answer: 0, explanation: 'r = (n₁ − n₂)/(n₁ + n₂) = (1 − 2)/3.' },
      { question: 'Why does the transmitted pulse look shorter in space?', options: ['It moves slower, so it is compressed by n', 'It loses its high frequencies', 'The grid cells are smaller inside', 'Its amplitude grows'], answer: 0, explanation: 'Its duration is the same, but it travels at c/n.' },
      { question: 'For a conductor, the coefficients ca and cb come from…', options: ['Averaging E over the old and new time steps in the σE term', 'Dropping the σE term', 'Using forward Euler for σE', 'Setting E = 0 inside the conductor'], answer: 0, explanation: 'This semi-implicit average keeps the update stable however large σ is.' },
      { question: 'Why can one pulsed run give a whole reflection spectrum?', options: ['A short pulse contains many frequencies, and the Fourier transform separates them', 'The grid stores all frequencies separately', 'Reflections do not depend on frequency', 'The slab has no resonances'], answer: 0, explanation: 'Divide the transformed reflected signal by the transformed incident one, frequency by frequency.' },
      { question: 'The “copy the neighbour’s old value” boundary is exact when…', options: ['S = 1 and the end cell is vacuum', 'Any S', 'S = 0.5', 'The wave is a sine'], answer: 0, explanation: 'At S = 1 a wave moves exactly one cell per step, so the end cell just receives what its neighbour had. Part 4 handles other cases.' },
      { question: 'Why run the simulation twice for the slab spectrum?', options: ['To record the incident field alone, so it can be removed from the total', 'To average out noise', 'To check stability', 'To find the slab’s thickness'], answer: 0, explanation: 'Reflected = total − incident at the probe in front of the slab.' }
    ]);
  };
})();
