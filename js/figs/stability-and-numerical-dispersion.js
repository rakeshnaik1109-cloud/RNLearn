/* ==========================================================================
   RNLearn — Maxwell on a Grid | Stability and Numerical Dispersion, Part 3
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 3;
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
     Figure: watch a simulation blow up when S > 1
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd3-blowup'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = 1.02, N = 200;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd3-s', label: 'Courant number S', min: 0.8, max: 1.1, step: 0.01, value: S, unit: '', onChange: function (v) { S = v; view.restart(); } });
    var view = LiveView(figEl, container, {
      height: 230, perFrame: 1, stopAt: 2000, label: 'Animation of a one-dimensional simulation; when the Courant number exceeds one, a saw-tooth pattern grows until it fills the grid',
      make: function () { return Sim1D({ N: N, S: S, left: 'pec', right: 'pec', src: 100, kind: 'soft', wave: gauss(10, 35) }); },
      regions: function () { return []; },
      yMax: 1.1,
      onFrame: function (sim) {
        var m = sim.maxAbs();
        if (!isFinite(m) || m > 1e300) return 'S = ' + fmt(S, 2) + ' · the numbers have overflowed';
        var g = S > 1 ? Math.pow(S + Math.sqrt(S * S - 1), 2) : 1;
        return 'S = ' + fmt(S, 2) + ' · largest |Ez| = ' + (m < 1e4 ? fmt(m, 3) : m.toExponential(1)) + (S > 1 ? ' · predicted growth ×' + fmt(g, 3) + ' per step' : ' · stable');
      }
    });
  };

  /* -----------------------------------------------------------------------
     Figure: numerical phase velocity
     ----------------------------------------------------------------------- */
  function vp1(N, S) { return (Math.PI / N) / Math.asin(Math.sin(Math.PI * S / N) / S); }
  function vpND(N, S, dirs) {
    // dirs: direction cosines; solve sum sin^2(k d dir/2) = sin^2(pi S/N)/S^2 for k d by bisection
    var lhs = Math.pow(Math.sin(Math.PI * S / N) / S, 2), lo = 1e-9, hi = Math.PI;
    function f(kd) { var s = 0; for (var i = 0; i < dirs.length; i++) s += Math.pow(Math.sin(kd * dirs[i] / 2), 2); return s - lhs; }
    if (f(hi) < 0) return NaN;
    for (var it = 0; it < 60; it++) { var mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; }
    return (2 * Math.PI / N) / ((lo + hi) / 2);
  }
  FIG['fig-fdtd3-disp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var view = 0, dim = 1, S = 0.5, Nl = 10;
    var tabs = buttons(container, ['Speed against resolution', 'Speed against direction (2D)'], function (i) { view = i; tabs(i); draw(); });
    tabs(0);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd3-dim', label: 'Dimensions', value: '1', options: [{ value: '1', label: '1D' }, { value: '2', label: '2D' }, { value: '3', label: '3D' }], onChange: function (v) { dim = +v; var smax = [1, 1, 1 / Math.SQRT2, 1 / Math.sqrt(3)][dim]; if (S > smax) S = Math.floor(smax * 100) / 100; var r = container.querySelector('#fd3-sv'); r.max = smax; r.value = S; setVal(container, 'fd3-sv', fmt(S, 2)); draw(); } });
    FIG.slider(ctr, { id: 'fd3-sv', label: 'Courant number S', min: 0.05, max: 1, step: 0.01, value: S, unit: '', onChange: function (v) { S = v; draw(); } });
    FIG.slider(ctr, { id: 'fd3-nl', label: 'Cells per wavelength', min: 3, max: 30, step: 1, value: Nl, unit: '', onChange: function (v) { Nl = v; draw(); } });
    var groups = ctr.querySelectorAll('.fig-control-group');
    var out = readout(container);
    function draw() {
      groups[0].style.display = view === 0 ? '' : 'none';
      groups[2].style.display = view === 1 ? '' : 'none';
      var c = C(), A = newSVG(svgWrap, container, 290, view === 0 ? 'Graph of numerical phase velocity divided by c against the number of cells per wavelength' : 'Polar plot of the phase velocity error against propagation direction on a 2D grid'), svg = A.svg, fs = A.fs, W = A.W;
      if (view === 0) {
        var o = { L: 54, R: W - 12, T: 14, B: 240, x0: 3, x1: 40, y0: 0.75, y1: 1.01, xl: 'cells per free-space wavelength N', yl: 'v_phase / c' };
        var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
        var axis = [], diag = [], ref = [];
        for (var N = 3; N <= 40; N += 0.25) {
          if (dim === 1) axis.push([N, vp1(N, S)]);
          else {
            axis.push([N, vpND(N, S, dim === 2 ? [1, 0] : [1, 0, 0])]);
            diag.push([N, vpND(N, S, dim === 2 ? [Math.SQRT1_2, Math.SQRT1_2] : [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)])]);
          }
          ref.push([N, vp1(N, 1 / Math.sqrt(dim))]);
        }
        el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.ink, 'stroke-dasharray': '5 4' }, svg);
        poly(g, axis.filter(function (p) { return isFinite(p[1]); }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 });
        if (dim > 1) poly(g, diag.filter(function (p) { return isFinite(p[1]); }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 });
        legend(svg, dim === 1 ? [['1D grid', BLUE], ['exact (c)', c.ink, '5 4']] : [['along an axis', BLUE], [dim === 2 ? 'along a diagonal' : 'along a body diagonal', RED], ['exact (c)', c.ink, '5 4']], o.R - 170, o.B - 50, fs, c);
        var e10 = 1 - (dim === 1 ? vp1(10, S) : vpND(10, S, dim === 2 ? [1, 0] : [1, 0, 0]));
        out.innerHTML = 'At 10 cells per wavelength the wave along an axis travels <strong>' + fmt(100 * e10, 2) + ' %</strong> too slowly; after 100 wavelengths its phase is ' + Math.round(36000 * e10) + '° behind.' +
          NOTE + (dim === 1 ? 'At S = 1 the 1D grid has no dispersion at all. Lower S always makes it worse.' : 'In ' + dim + 'D the grid is anisotropic: waves along the diagonals are faster than along the axes, and no S removes the error in every direction.') + '</span>';
      } else {
        var Smax = 1 / Math.SQRT2, S2 = Math.min(S, Smax), cx = W / 2, cy = 145, Rr = 115;
        var errs = [], emax = 0;
        for (var d = 0; d <= 360; d += 3) { var p = d * Math.PI / 180, e = 1 - vpND(Nl, S2, [Math.cos(p), Math.sin(p)]); errs.push([p, e]); emax = Math.max(emax, Math.abs(e)); }
        var scale = Rr / (emax * 1.15 || 1);
        [0.5, 1].forEach(function (f) { el('circle', { cx: cx, cy: cy, r: Rr * f, fill: 'none', stroke: c.border, 'stroke-dasharray': '3 3' }, svg); });
        el('line', { x1: cx - Rr, y1: cy, x2: cx + Rr, y2: cy, stroke: c.border }, svg);
        el('line', { x1: cx, y1: cy - Rr, x2: cx, y2: cy + Rr, stroke: c.border }, svg);
        el('polygon', { points: errs.map(function (q) { return (cx + q[1] * scale * Math.cos(q[0])).toFixed(1) + ',' + (cy - q[1] * scale * Math.sin(q[0])).toFixed(1); }).join(' '), fill: BLUE, 'fill-opacity': 0.15, stroke: BLUE, 'stroke-width': 2 }, svg);
        txt(svg, cx + Rr + 4, cy - 4, 'x axis', { anchor: 'start', size: fs(9.5), fill: c.muted });
        txt(svg, cx + 4, cy - Rr - 4, 'y axis', { anchor: 'start', size: fs(9.5), fill: c.muted });
        txt(svg, cx, cy + Rr + 22, 'distance from centre = speed error; outer ring = ' + fmt(100 * emax * 1.15, 2) + ' %', { size: fs(9.5), fill: c.muted });
        var eA = 1 - vpND(Nl, S2, [1, 0]), eD = 1 - vpND(Nl, S2, [Math.SQRT1_2, Math.SQRT1_2]);
        out.innerHTML = '2D grid, S = ' + fmt(S2, 2) + ', ' + Nl + ' cells per wavelength: speed error <strong>' + fmt(100 * eA, 3) + ' %</strong> along the axes and <strong>' + fmt(100 * eD, 3) + ' %</strong> along the diagonals.' +
          NOTE + 'The four-leafed shape is the grid’s anisotropy: a circular wave from a point source becomes slightly square. Doubling the resolution cuts every error about fourfold.</span>';
      }
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a short pulse after a long trip
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd3-pulse'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = 0.5, width = 4, dist = 800;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd3-ps', label: 'Courant number S', min: 0.2, max: 1, step: 0.05, value: S, unit: '', onChange: function (v) { S = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd3-pw', label: 'Pulse width (cells)', min: 2, max: 16, step: 0.5, value: width, unit: '', onChange: function (v) { width = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd3-pd', label: 'Distance travelled (cells)', min: 100, max: 1500, step: 50, value: dist, unit: '', onChange: function (v) { dist = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(draw, 60);
    function travel(Sx) {
      var cells = dist + 400 + 12 * width, src = 300, steps = Math.round((dist + 8 * width) / Sx);
      var sim = Sim1D({ N: cells, S: Sx, left: 'pec', right: 'pec', src: src, wave: function (n) { var t = (n * Sx - 4 * width) / width; return Sx * Math.exp(-t * t); } });
      for (var s = 0; s < steps; s++) sim.step();
      var mx = 0; for (var i = src; i < cells; i++) mx = Math.max(mx, Math.abs(sim.ez[i]));
      return { ez: sim.ez, src: src, mx: mx };
    }
    function draw() {
      var a = travel(S), b = travel(1), c = C();
      var A = newSVG(svgWrap, container, 250, 'Graph of a pulse after a long trip across the grid, at the chosen Courant number and at S equal to one'), svg = A.svg, fs = A.fs, W = A.W;
      var x1 = b.src + dist + 8 * width + 30, x0 = x1 - 260;
      var o = { L: 48, R: W - 12, T: 14, B: 206, x0: x0, x1: x1, y0: -0.8, y1: 1.1, xl: 'cell index', yl: 'Ez / peak' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), P = [], Q = [];
      for (var i = Math.max(0, Math.floor(x0)); i < Math.min(a.ez.length, x1); i++) { P.push([i, a.ez[i] / a.mx]); Q.push([i, b.ez[i] / b.mx]); }
      poly(g, Q, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
      poly(g, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.2 });
      legend(svg, [['S = ' + fmt(S, 2), RED], ['S = 1 (exact shape)', c.ink, '5 4']], o.L + 10, o.T + 14, fs, c);
      var pk = 0, ip = 0; for (i = a.src; i < a.ez.length; i++) if (Math.abs(a.ez[i]) > pk) { pk = Math.abs(a.ez[i]); ip = i; }
      var tail = 0; for (i = Math.max(a.src + 1, ip - 3 * width - 300); i < ip - 3 * width; i++) tail = Math.max(tail, Math.abs(a.ez[i]));
      out.innerHTML = 'Largest ripple behind the pulse: <strong>' + fmt(100 * tail / pk, 1) + ' %</strong> of its peak.' +
        NOTE + 'A pulse ' + fmt(width, 1) + ' cells wide contains wavelengths down to about ' + fmt(Math.PI * width / 1.5, 0) + ' cells. Below about 10 cells per wavelength the grid slows them noticeably, so they fall behind as ripples. Widen the pulse or raise S towards 1 and the ripples fade.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-fdtd3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Courant limit for the Yee scheme on a cubic 3D grid is…', options: ['S ≤ 1/√3 ≈ 0.577', 'S ≤ 1', 'S ≤ 2', 'S ≤ 1/3'], answer: 0, explanation: 'In D dimensions with equal cells the limit is 1/√D.' },
      { question: 'What happens if the time step is slightly too large?', options: ['The shortest-wavelength mode grows exponentially and swamps everything', 'The results are slightly less accurate', 'The wave travels faster but stays correct', 'Nothing; the scheme adjusts'], answer: 0, explanation: 'Its amplification factor exceeds 1, so rounding noise grows by the same factor every step.' },
      { question: 'Von Neumann stability analysis tests the scheme with…', options: ['A single Fourier mode, a plane wave on the grid', 'A random initial field', 'A point charge', 'A step function only'], answer: 0, explanation: 'Each mode is multiplied by a factor g per step; stability needs |g| ≤ 1 for every mode.' },
      { question: 'Why does a wave on the grid travel slower than c?', options: ['Finite differences underestimate the derivatives of short waves', 'The cells add resistance', 'The time step is always too short', 'The computer rounds the numbers'], answer: 0, explanation: 'sin(kΔx/2)/(Δx/2) < k, and the error grows as the wavelength approaches a few cells.' },
      { question: 'In 1D, when does the Yee scheme have no numerical dispersion?', options: ['At S = 1, the magic time step', 'At S = 0.5', 'At very small S', 'Never'], answer: 0, explanation: 'Then the space and time errors cancel exactly.' },
      { question: 'On a 2D grid, numerical waves are slowest…', options: ['Along the grid axes', 'Along the diagonals', 'In every direction equally', 'Only near the boundaries'], answer: 0, explanation: 'The diagonal sees an effectively finer grid, so its error is smaller.' },
      { question: 'A common rule of thumb for accurate FDTD is…', options: ['At least 10 to 20 cells per wavelength in the densest material', '2 cells per wavelength', '1 cell per wavelength', '1000 cells per wavelength'], answer: 0, explanation: 'And finer still to resolve small geometry or very long propagation.' },
      { question: 'Inside glass with n = 1.5, a grid of 20 cells per free-space wavelength gives how many cells per wavelength in the glass?', options: ['About 13', '20', '30', '10'], answer: 0, explanation: 'The wavelength shrinks to λ/n, so the cell count does too.' },
      { question: 'Halving the cell size in a 3D simulation multiplies the run time by about…', options: ['16', '2', '4', '8'], answer: 0, explanation: '8 times more cells, and the Courant limit halves the time step, so twice as many steps.' },
      { question: 'Who wrote the 1928 paper behind the Courant condition?', options: ['Courant, Friedrichs and Lewy', 'Yee, Taflove and Mur', 'Maxwell and Faraday', 'Von Neumann and Turing'], answer: 0, explanation: 'Richard Courant, Kurt Friedrichs and Hans Lewy, in Mathematische Annalen.' }
    ]);
  };
})();
