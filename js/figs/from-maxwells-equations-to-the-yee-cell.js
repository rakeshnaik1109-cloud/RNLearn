/* ==========================================================================
   RNLearn — Maxwell on a Grid | From Maxwell’s Equations to the Yee Cell, Part 1
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 1;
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

  /* Timeline */
  var ERAS = [
    { name: 'Theory', color: '#2563eb' },
    { name: 'The FDTD method', color: '#dc2626' },
    { name: 'Boundaries', color: '#16a34a' },
    { name: 'Software', color: '#d97706' }
  ];
  var EVENTS = [
    { year: '1865', icon: '⚡', era: 0, sec: 3, title: 'Maxwell’s equations', text: 'James Clerk Maxwell publishes “A Dynamical Theory of the Electromagnetic Field”, uniting electricity, magnetism and light.' },
    { year: '1928', icon: '📐', era: 0, sec: 7, title: 'The Courant condition', text: 'Courant, Friedrichs and Lewy show that an explicit difference scheme for a wave equation is only stable if its time step is short enough. The idea returns in Part 3.' },
    { year: '1966', icon: '🧊', era: 1, sec: 5, title: 'The Yee cell', text: 'Kane Yee, at the Lawrence Radiation Laboratory in Livermore, places the six field components on a staggered grid and steps them in time like a leapfrog.' },
    { year: '1975', icon: '🖥️', era: 1, sec: 7, title: 'Taflove and Brodwin', text: 'Allen Taflove and Morris Brodwin derive the correct stability limit for Yee’s scheme and use it to solve steady-state scattering problems.' },
    { year: '1980', icon: '🏷️', era: 1, sec: 8, title: 'A name: FDTD', text: 'Taflove coins the term “finite-difference time-domain” in a paper on microwaves penetrating a metal cavity.' },
    { year: '1981', icon: '🚪', era: 2, sec: 8, title: 'Mur’s boundary', text: 'Gerrit Mur publishes simple absorbing boundary conditions that let waves leave the grid (Part 4).' },
    { year: '1994', icon: '🧽', era: 2, sec: 8, title: 'The perfectly matched layer', text: 'Jean-Pierre Bérenger invents an absorbing layer that, in theory, reflects nothing at any angle or frequency (Part 4).' },
    { year: '2010', icon: '💻', era: 3, sec: 8, title: 'Meep', text: 'Oskooi and colleagues at MIT describe Meep, a free and open-source FDTD program now widely used in photonics (Part 14).' }
  ];
  FIG['fig-fdtd1-timeline'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var leg = div('', container);
    leg.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.4rem 1rem;font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.5rem;';
    ERAS.forEach(function (e) {
      leg.insertAdjacentHTML('beforeend', '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + e.color + ';margin-right:5px;vertical-align:-1px;"></span>' + e.name + '</span>');
    });
    var svgWrap = div('', container);
    var panel = div('timeline-panel', container);
    panel.style.cssText = 'margin-top:0.75rem;padding:0.8rem 1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;min-height:4.5rem;';
    panel.setAttribute('aria-live', 'polite');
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
      var svg = FIG.createSVG(svgWrap, W, H, 'Timeline of key events in the FDTD method');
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
     Figure: forward and central differences
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd1-diff'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 0.8, x0 = 1.0;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd1-h', label: 'Step size h', min: 0.05, max: 1.6, step: 0.05, value: h, unit: '', onChange: function (v) { h = v; draw(); } });
    FIG.slider(ctr, { id: 'fd1-x', label: 'Point x₀', min: 0, max: 3, step: 0.1, value: x0, unit: '', onChange: function (v) { x0 = v; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Sine curve with the tangent, a forward-difference line and a central-difference line, and a log-log graph of the error of each'), svg = A.svg, fs = A.fs, W = A.W;
      var two = W >= 620, w1 = two ? W * 0.55 : W;
      var o = { L: 44, R: w1 - 10, T: 14, B: two ? 250 : 130, x0: -0.6, x1: 4.2, y0: -1.3, y1: 1.3, xl: 'x', yl: 'sin x' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), xs = [];
      for (var k = 0; k <= 200; k++) xs.push(o.x0 + (o.x1 - o.x0) * k / 200);
      poly(g, xs.map(function (x) { return [x, Math.sin(x)]; }), ax.X, ax.Y, { stroke: c.ink2, 'stroke-width': 2 });
      var d0 = Math.cos(x0), df = (Math.sin(x0 + h) - Math.sin(x0)) / h, dc = (Math.sin(x0 + h / 2) - Math.sin(x0 - h / 2)) / h;
      function lineThrough(xa, ya, slope, col, dash) { poly(g, [[o.x0, ya + slope * (o.x0 - xa)], [o.x1, ya + slope * (o.x1 - xa)]], ax.X, ax.Y, { stroke: col, 'stroke-width': 1.8, 'stroke-dasharray': dash || '' }); }
      lineThrough(x0, Math.sin(x0), d0, c.ink, '5 4');
      lineThrough(x0, Math.sin(x0), df, RED);
      lineThrough(x0, Math.sin(x0), dc, BLUE);
      [[x0, RED], [x0 + h, RED], [x0 - h / 2, BLUE], [x0 + h / 2, BLUE]].forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(Math.sin(p[0])), r: 4, fill: p[1] }, g); });
      el('circle', { cx: ax.X(x0), cy: ax.Y(Math.sin(x0)), r: 5, fill: c.ink }, g);
      legend(svg, [['exact slope (tangent)', c.ink, '5 4'], ['forward difference', RED], ['central difference', BLUE]], o.L + 8, o.T + 14, fs, c);
      if (two) {
        var p = { L: w1 + 50, R: W - 12, T: 14, B: 250, x0: 0.01, x1: 2, y0: 1e-6, y1: 1, logX: true, logY: true, xl: 'step size h', yl: 'error in the slope',
          xt: [[0.01, '0.01'], [0.1, '0.1'], [1, '1']], yt: [[1e-6, '10⁻⁶'], [1e-4, '10⁻⁴'], [1e-2, '10⁻²'], [1, '1']] };
        var ax2 = axes(svg, c, fs, p), ef = [], ec = [];
        for (var j = 0; j <= 80; j++) {
          var hh = 0.01 * Math.pow(200, j / 80);
          ef.push([hh, Math.max(1e-6, Math.abs((Math.sin(x0 + hh) - Math.sin(x0)) / hh - d0))]);
          ec.push([hh, Math.max(1e-6, Math.abs((Math.sin(x0 + hh / 2) - Math.sin(x0 - hh / 2)) / hh - d0))]);
        }
        var g2 = clipG(svg, p.L, p.T, p.R - p.L, p.B - p.T);
        poly(g2, ef, ax2.X, ax2.Y, { stroke: RED, 'stroke-width': 2 });
        poly(g2, ec, ax2.X, ax2.Y, { stroke: BLUE, 'stroke-width': 2 });
        el('line', { x1: ax2.X(h), y1: p.T, x2: ax2.X(h), y2: p.B, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
        txt(svg, p.R - 4, p.T + 12, 'slope 1 (red), slope 2 (blue)', { anchor: 'end', size: fs(9.5), fill: c.muted });
      }
      var eF = Math.abs(df - d0), eC = Math.abs(dc - d0);
      out.innerHTML = 'Exact slope cos x₀ = <strong>' + fmt(d0, 4) + '</strong>. Forward difference <strong style="color:' + RED + '">' + fmt(df, 4) + '</strong> (error ' + sig(eF, 2) + '), central difference <strong style="color:' + BLUE + '">' + fmt(dc, 4) + '</strong> (error ' + sig(eC, 2) + ').' +
        NOTE + 'The central difference is ' + (eC > 0 ? sig(eF / eC, 2) : 'far') + ' times more accurate here, using the same two-point spacing h. Halve h and its error falls fourfold.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Euler versus leapfrog for a mass on a spring
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd1-leapfrog'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var wdt = 0.3, nsteps = 60;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd1-w', label: 'Time step ω·Δt', min: 0.05, max: 2.2, step: 0.05, value: wdt, unit: '', onChange: function (v) { wdt = v; draw(); } });
    FIG.slider(ctr, { id: 'fd1-n', label: 'Number of steps', min: 10, max: 300, step: 10, value: nsteps, unit: '', onChange: function (v) { nsteps = v; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 320, 'Phase-plane plot of position against velocity for a mass on a spring, stepped by forward Euler and by the leapfrog'), svg = A.svg, fs = A.fs, W = A.W;
      var size = Math.min(W - 40, 300), cx = W / 2, cy = 160, sc = size / 2 / 2.2;
      var X = function (v) { return cx + v * sc; }, Y = function (v) { return cy - v * sc; };
      el('line', { x1: X(-2.2), y1: cy, x2: X(2.2), y2: cy, stroke: c.border }, svg);
      el('line', { x1: cx, y1: Y(-2.2), x2: cx, y2: Y(2.2), stroke: c.border }, svg);
      txt(svg, X(2.2) - 2, cy - 6, 'position x', { anchor: 'end', size: fs(10), fill: c.muted });
      txt(svg, cx + 6, Y(2.2) + 10, 'velocity v/ω', { anchor: 'start', size: fs(10), fill: c.muted });
      el('circle', { cx: cx, cy: cy, r: sc, fill: 'none', stroke: c.ink, 'stroke-dasharray': '5 4' }, svg);
      var g = clipG(svg, X(-2.2), Y(2.2), 4.4 * sc, 4.4 * sc);
      var x = 1, v = 0, pe = [[x, v]], k;
      for (k = 0; k < nsteps; k++) { var xn = x + wdt * v, vn = v - wdt * x; x = xn; v = vn; pe.push([x, v]); if (Math.abs(x) > 1e6) break; }
      var eEuler = 0.5 * (x * x + v * v) / 0.5;
      var xl = 1, vl = -0.5 * wdt, pl = [[xl, 0]], emod = 0;
      for (k = 0; k < nsteps; k++) {
        var vold = vl; vl -= wdt * xl;
        emod = 0.5 * (vold * vl + xl * xl);
        xl += wdt * vl; pl.push([xl, 0.5 * (vold + vl) ]);
        if (Math.abs(xl) > 1e6) break;
      }
      poly(g, pe, X, Y, { stroke: RED, 'stroke-width': 1.6 });
      poly(g, pl, X, Y, { stroke: BLUE, 'stroke-width': 1.6 });
      pe.forEach(function (p, i) { if (i % Math.max(1, Math.round(nsteps / 40)) === 0) el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 2.2, fill: RED }, g); });
      pl.forEach(function (p, i) { if (i % Math.max(1, Math.round(nsteps / 40)) === 0) el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 2.2, fill: BLUE }, g); });
      legend(svg, [['exact orbit', c.ink, '5 4'], ['forward Euler', RED], ['leapfrog', BLUE]], 10, 18, fs, c);
      var stable = wdt < 2;
      var e0 = 0.5 * (-0.5 * wdt * (-0.5 * wdt - wdt) + 1) ;
      out.innerHTML = 'After ' + nsteps + ' steps (' + fmt(nsteps * wdt / (2 * Math.PI), 1) + ' periods): forward Euler has multiplied the energy by <strong style="color:' + RED + '">' + sciFmt(eEuler, 2) + '</strong>; the leapfrog ' +
        (stable ? 'keeps it fixed (its modified energy is ' + fmt(emod / e0, 6) + ' of the start).' : '<strong>blows up</strong>: ω·Δt ≥ 2 is beyond its stability limit.') +
        NOTE + 'Each Euler step multiplies the energy by 1 + (ωΔt)² = ' + fmt(1 + wdt * wdt, 3) + '. The leapfrog is stable for ω·Δt &lt; 2, the same kind of limit as the Courant condition of Part 3.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Yee cell and a 2D slice showing the loop around one component
     ----------------------------------------------------------------------- */
  var YEE_INFO = {
    Ex: ['Ex sits on the edge along x', 'It is updated from the four H components that circle the x-directed edge: Hz on two sides and Hy on two sides (∂Hz/∂y − ∂Hy/∂z).'],
    Ey: ['Ey sits on the edge along y', 'It is updated from Hx and Hz circling it (∂Hx/∂z − ∂Hz/∂x).'],
    Ez: ['Ez sits on the edge along z', 'It is updated from Hy and Hx circling it (∂Hy/∂x − ∂Hx/∂y).'],
    Hx: ['Hx sits at the centre of the face facing x', 'It is updated from the four E components around the edges of that face: Ey and Ez (∂Ey/∂z − ∂Ez/∂y).'],
    Hy: ['Hy sits at the centre of the face facing y', 'It is updated from Ez and Ex around that face (∂Ez/∂x − ∂Ex/∂z).'],
    Hz: ['Hz sits at the centre of the face facing z', 'It is updated from Ex and Ey around that face (∂Ex/∂y − ∂Ey/∂x).']
  };
  FIG['fig-fdtd1-yee'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var view = 0, comp = 'Ez', node = [2, 2];
    var tabs = buttons(container, ['The Yee cell in 3D', 'A slice: Ez and its loop of H'], function (i) { view = i; tabs(i); draw(); });
    tabs(0);
    var compRow = div('', container); compRow.style.cssText = ROW_CSS;
    var compBtns = ['Ex', 'Ey', 'Ez', 'Hx', 'Hy', 'Hz'].map(function (k) { var b = btn(k, compRow); b.addEventListener('click', function () { comp = k; draw(); }); return b; });
    var svgWrap = div('', container), out = readout(container);
    function iso(x, y, z, o) { return [o.cx + (x - y) * o.s * 0.87, o.cy + (x + y) * o.s * 0.5 - z * o.s]; }
    function arrowTo(svg, a, b, col, w) {
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col, 'stroke-width': w || 2.4 }, svg);
      var an = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 8;
      el('polygon', { points: [b[0], b[1], b[0] - h * Math.cos(an - 0.4), b[1] - h * Math.sin(an - 0.4), b[0] - h * Math.cos(an + 0.4), b[1] - h * Math.sin(an + 0.4)].join(','), fill: col }, svg);
    }
    function draw() {
      compRow.style.display = view === 0 ? 'flex' : 'none';
      compBtns.forEach(function (b) { b.classList.toggle('active', b.textContent === comp); });
      var c = C();
      if (view === 0) {
        var A = newSVG(svgWrap, container, 330, 'Isometric drawing of one Yee cell with electric field components on its edges and magnetic field components at the centres of its faces'), svg = A.svg, fs = A.fs, W = A.W;
        var o = { cx: W / 2, cy: 110, s: Math.min(110, W / 4.2) };
        var corners = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
        var edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
        edges.forEach(function (e) { var a = iso.apply(null, corners[e[0]].concat([o])), b = iso.apply(null, corners[e[1]].concat([o])); el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c.faint, 'stroke-width': 1.2, 'stroke-dasharray': (e[0] === 3 || e[1] === 3) ? '4 3' : '' }, svg); });
        var L = 0.32;
        var comps = {
          Ex: [[0.5 - L / 2, 0, 0], [0.5 + L / 2, 0, 0], RED], Ey: [[0, 0.5 - L / 2, 0], [0, 0.5 + L / 2, 0], RED], Ez: [[0, 0, 0.5 - L / 2], [0, 0, 0.5 + L / 2], RED],
          Hx: [[0 - L / 2, 0.5, 0.5], [0 + L / 2, 0.5, 0.5], BLUE], Hy: [[0.5, 0 - L / 2, 0.5], [0.5, 0 + L / 2, 0.5], BLUE], Hz: [[0.5, 0.5, 0 - L / 2], [0.5, 0.5, 0 + L / 2], BLUE]
        };
        // the H components belong to the faces through the corner-origin edges; draw the H at faces x=0, y=0, z=0
        for (var k in comps) {
          var cc = comps[k], a = iso.apply(null, cc[0].concat([o])), b = iso.apply(null, cc[1].concat([o])), on = k === comp;
          arrowTo(svg, a, b, cc[2], on ? 4 : 2);
          var lab = iso.apply(null, [cc[1][0] + 0.04, cc[1][1] + 0.04, cc[1][2] + 0.05].concat([o]));
          txt(svg, lab[0] + 8, lab[1], k, { anchor: 'start', size: fs(on ? 13 : 11), weight: on ? 700 : 500, fill: cc[2] });
        }
        var ax0 = [W - 70, 300];
        arrowTo(svg, ax0, [ax0[0] + 0.87 * 30, ax0[1] + 15], c.muted, 1.4); txt(svg, ax0[0] + 32, ax0[1] + 22, 'x', { size: fs(10), fill: c.muted });
        arrowTo(svg, ax0, [ax0[0] - 0.87 * 30, ax0[1] + 15], c.muted, 1.4); txt(svg, ax0[0] - 32, ax0[1] + 22, 'y', { size: fs(10), fill: c.muted });
        arrowTo(svg, ax0, [ax0[0], ax0[1] - 30], c.muted, 1.4); txt(svg, ax0[0] + 8, ax0[1] - 28, 'z', { size: fs(10), fill: c.muted });
        txt(svg, 10, 320, 'E (red) on cell edges · H (blue) at face centres', { anchor: 'start', size: fs(10), fill: c.muted });
        out.innerHTML = '<strong>' + YEE_INFO[comp][0] + '.</strong> ' + YEE_INFO[comp][1] + NOTE + 'Every E component is surrounded by a loop of four H components and every H by a loop of four E: the curl in Faraday’s and Ampère’s laws becomes “circulation around a little square”.</span>';
      } else {
        var B = newSVG(svgWrap, container, 360, 'Two-dimensional slice of the Yee grid with Ez at the nodes and Hx and Hy on the edges between them. Selecting an Ez node highlights the four magnetic components around it.'), s2 = B.svg, f2 = B.fs, W2 = B.W;
        var n = 5, pad = 30, step = Math.min((W2 - 2 * pad) / (n - 1), 70), x0 = (W2 - step * (n - 1)) / 2, y0 = 30;
        var P = function (i, j) { return [x0 + i * step, y0 + (n - 1 - j) * step]; };
        for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
          var p = P(i, j);
          if (i < n - 1) { el('line', { x1: p[0], y1: p[1], x2: P(i + 1, j)[0], y2: p[1], stroke: c.border }, s2); }
          if (j < n - 1) { el('line', { x1: p[0], y1: p[1], x2: p[0], y2: P(i, j + 1)[1], stroke: c.border }, s2); }
        }
        var ni = node[0], nj = node[1];
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
          // Hy between (i,j) and (i+1,j); Hx between (i,j) and (i,j+1)
          if (i < n - 1) { var q = P(i + 0.5, j), hl = (j === nj && (i === ni || i === ni - 1)); el('rect', { x: q[0] - 5, y: q[1] - 5, width: 10, height: 10, fill: hl ? BLUE : c.surface, stroke: BLUE, 'stroke-width': 1.5 }, s2); if (hl) txt(s2, q[0], q[1] - 9, 'Hy', { size: f2(10), weight: 700, fill: BLUE }); }
          if (j < n - 1) { var r = P(i, j + 0.5), hl2 = (i === ni && (j === nj || j === nj - 1)); el('rect', { x: r[0] - 5, y: r[1] - 5, width: 10, height: 10, fill: hl2 ? BLUE : c.surface, stroke: BLUE, 'stroke-width': 1.5, transform: 'rotate(45 ' + r[0] + ' ' + r[1] + ')' }, s2); if (hl2) txt(s2, r[0] + 9, r[1] + 4, 'Hx', { anchor: 'start', size: f2(10), weight: 700, fill: BLUE }); }
        }
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
          (function (ii, jj) {
            var pp = P(ii, jj), on = ii === ni && jj === nj, inner = ii > 0 && jj > 0 && ii < n - 1 && jj < n - 1;
            var g = el('g', { tabindex: inner ? 0 : -1, role: inner ? 'button' : 'presentation', 'aria-label': 'Ez at node ' + ii + ', ' + jj, style: inner ? 'cursor:pointer' : '' }, s2);
            el('circle', { cx: pp[0], cy: pp[1], r: on ? 9 : 6, fill: on ? RED : c.surface, stroke: RED, 'stroke-width': 2 }, g);
            if (inner) keyClick(g, function () { node = [ii, jj]; draw(); });
          })(i, j);
        }
        var cp = P(ni, nj);
        el('circle', { cx: cp[0], cy: cp[1], r: step * 0.38, fill: 'none', stroke: BLUE, 'stroke-dasharray': '4 3' }, s2);
        txt(s2, 10, 352, 'Circles: Ez (pointing out of the page) · squares: Hy · diamonds: Hx · tap an inner Ez', { anchor: 'start', size: f2(10), fill: c.muted });
        out.innerHTML = '<strong>The loop around Ez(' + ni + ', ' + nj + ').</strong> Its update uses Hy just to the right and left and Hx just above and below: ∂Ez/∂t = (1/ε)(∂Hy/∂x − ∂Hx/∂y), with each derivative a central difference across one cell.' + NOTE + 'This is the TMz slice of the full grid; Part 6 builds a whole 2D simulation from it.</span>';
      }
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a first glimpse of the leapfrog on a staggered 1D grid
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd1-live'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = 1.0, N = 160, showH = true;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd1-s', label: 'Courant number S = cΔt/Δx', min: 0.25, max: 1, step: 0.05, value: S, unit: '', onChange: function (v) { S = v; view.restart(); } });
    var tog = buttons(container, ['Show E and H', 'Show E only'], function (i) { showH = i === 0; tog(i); view.draw(); });
    tog(0);
    var view = LiveView(figEl, container, {
      height: 230, perFrame: 2, label: 'Animation of a pulse on a one-dimensional Yee grid, with the electric field in red and the magnetic field in blue',
      make: function () { return Sim1D({ N: N, S: S, left: 'pec', right: 'pec', src: 40, kind: 'soft', wave: gauss(10 / S, 40 / S) }); },
      showH: function () { return showH; },
      regions: function () { return [{ a: 0, b: 2, color: GREY, label: 'metal' }, { a: N - 3, b: N - 1, color: GREY, label: 'metal' }]; },
      onFrame: function (sim) { return 'S = ' + fmt(S, 2) + ' · the pulse moves ' + fmt(S, 2) + ' cells per step'; }
    });
  };

  FIG['fig-quiz-fdtd1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What do the letters FDTD stand for?', options: ['Finite-difference time-domain', 'Fast discrete transform decomposition', 'Finite-dimensional time dispersion', 'Field density time distribution'], answer: 0, explanation: 'Derivatives become finite differences, and the fields are stepped forward in time.' },
      { question: 'Which two of Maxwell’s equations does FDTD step forward in time?', options: ['Faraday’s law and the Ampère–Maxwell law', 'The two Gauss laws', 'Coulomb’s law and Ohm’s law', 'Snell’s law and the Fresnel equations'], answer: 0, explanation: 'The two curl equations contain time derivatives. The Yee grid keeps the divergence (Gauss) laws satisfied automatically.' },
      { question: 'The error of a central difference falls with the step size h as…', options: ['h²', 'h', '√h', 'It does not depend on h'], answer: 0, explanation: 'The odd terms of the Taylor series cancel, so the leading error is proportional to h².' },
      { question: 'In a Yee cell, where are the electric field components?', options: ['At the midpoints of the cell edges', 'At the centres of the faces', 'All at one corner', 'At the centre of the cell'], answer: 0, explanation: 'E on edges, H at face centres: each is surrounded by a loop of the other.' },
      { question: 'In the leapfrog scheme, H is known at…', options: ['Half time steps, between the E updates', 'The same instants as E', 'Only at the start', 'Random times'], answer: 0, explanation: 'E at n, H at n + ½, E at n + 1: each update uses the newest value of the other field.' },
      { question: 'Why does forward Euler fail for the mass on a spring?', options: ['It adds energy every step, so the orbit spirals outward', 'It removes all the energy at once', 'It needs a matrix inversion', 'It cannot handle sines'], answer: 0, explanation: 'Each step multiplies the energy by 1 + (ωΔt)².' },
      { question: 'What is the Courant number S in one dimension?', options: ['cΔt/Δx', 'Δx/(cΔt)', 'Δt·Δx', 'The number of cells per wavelength'], answer: 0, explanation: 'It compares how far light goes in one step with the size of a cell.' },
      { question: 'Which statement about FDTD is true?', options: ['One pulsed run gives results at many frequencies', 'It must solve a large matrix equation every step', 'It only works for metals', 'It needs the frequency chosen in advance'], answer: 0, explanation: 'A short pulse contains a broad spectrum, and a Fourier transform recovers each frequency.' },
      { question: 'In normalised units the update multiplies the curl by S. What does storing η₀H instead of H achieve?', options: ['E and H have similar sizes, and the coefficients become simple', 'It removes the need for a time step', 'It makes the method implicit', 'It turns E into a scalar'], answer: 0, explanation: 'In a plane wave in vacuum, |E| = η₀|H|, so the two arrays have the same scale.' },
      { question: 'Who introduced the staggered grid in 1966?', options: ['Kane Yee', 'Allen Taflove', 'James Clerk Maxwell', 'Jean-Pierre Bérenger'], answer: 0, explanation: 'Yee’s paper appeared in IEEE Transactions on Antennas and Propagation.' }
    ]);
  };
})();
