/* ==========================================================================
   RNLearn — Maxwell on a Grid | Sources and Measurements, Part 5
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 5;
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
     Shared for Part 5: waveforms on a 5 nm grid at S = 0.5
     ----------------------------------------------------------------------- */
  var C0 = 299792458, DX5 = 5e-9, DT5 = 0.5 * DX5 / C0;
  var BAND_LO = C0 / 900e-9, BAND_HI = C0 / 400e-9;   // the 400–900 nm target band

  // A waveform as a function of time in seconds, with the time window that holds it.
  function waveform(kind, tauFs, lamNm, rampPeriods) {
    var tau = tauFs * 1e-15, f0 = C0 / (lamNm * 1e-9), T = 1 / f0;
    if (kind === 'gauss' || kind === 'deriv' || kind === 'mod') {
      var t0 = 5 * tau;
      return {
        t1: 10 * tau, centre: t0,
        g: function (t) {
          var u = (t - t0) / tau, e = Math.exp(-u * u);
          if (kind === 'gauss') return e;
          if (kind === 'deriv') return -Math.sqrt(2 * Math.E) * u * e;
          return e * Math.sin(2 * Math.PI * f0 * (t - t0));
        }
      };
    }
    var on = 40 * T, tr = (kind === 'cw' ? 0 : rampPeriods) * T;
    return {
      t1: on, centre: on / 2,
      g: function (t) {
        if (t < 0 || t > on) return 0;
        var env = 1;
        if (tr > 0 && t < tr) env = 0.5 * (1 - Math.cos(Math.PI * t / tr));
        if (tr > 0 && t > on - tr) env = 0.5 * (1 - Math.cos(Math.PI * (on - t) / tr));
        return env * Math.sin(2 * Math.PI * f0 * t);
      }
    };
  }
  // |G(f)| at the frequencies fs (Hz), by a direct Fourier sum over samples of g.
  function spectrum(w, fs) {
    var n = Math.min(4000, Math.max(800, Math.ceil(w.t1 / 0.02e-15))), h = w.t1 / n, s = new Float64Array(n + 1), k, j;
    for (k = 0; k <= n; k++) s[k] = w.g(k * h);
    return fs.map(function (f) {
      var re = 0, im = 0, c = Math.cos(2 * Math.PI * f * h), sn = Math.sin(2 * Math.PI * f * h), cr = 1, ci = 0, t;
      for (j = 0; j <= n; j++) { re += s[j] * cr; im -= s[j] * ci; t = cr * c - ci * sn; ci = cr * sn + ci * c; cr = t; }
      return Math.sqrt(re * re + im * im) * h;
    });
  }

  /* -----------------------------------------------------------------------
     Figure: pulses and their spectra
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd5-pulses'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 'mod', tau = 2.32, lam0 = 554, ramp = 5;
    var KINDS = ['gauss', 'deriv', 'mod', 'cw', 'ramp'];
    // widths chosen for the band: plain Gaussian 20 dB down at 400 nm; derivative peaking at 541 THz
    var TAU0 = { gauss: 0.65, deriv: 0.42, mod: 2.32 };
    var tabs = buttons(container, ['Gaussian', 'Gaussian derivative', 'Modulated Gaussian', 'Sine, switched on', 'Sine, ramped'], function (i) {
      kind = KINDS[i]; tabs(i);
      if (TAU0[kind]) { tau = TAU0[kind]; sTau.setValue(tau); }
      redraw();
    });
    tabs(2);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    var sTau = FIG.slider(ctr, { id: 'fd5-tau', label: 'Pulse width τ', min: 0.3, max: 8, step: 0.01, value: tau, unit: 'fs', onChange: function (v) { tau = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd5-lam', label: 'Centre wavelength', min: 400, max: 900, step: 1, value: lam0, unit: 'nm', onChange: function (v) { lam0 = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd5-ramp', label: 'Ramp (sine only)', min: 1, max: 15, step: 1, value: ramp, unit: 'periods', onChange: function (v) { ramp = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(draw, 40);
    function draw() {
      var c = C(), w = waveform(kind, tau, lam0, ramp), fs = [], k;
      for (k = 0; k <= 300; k++) fs.push(k * 1500e12 / 300);
      var G = spectrum(w, fs), gmax = Math.max.apply(null, G), GdB = G.map(function (v) { return 20 * Math.log10(v / gmax + 1e-30); });
      var A = newSVG(svgWrap, container, 420, 'A waveform in time and its spectrum in decibels, with the 400 to 900 nanometre band shaded'), svg = A.svg, fs_ = A.fs, W = A.W;
      // time panel
      var span = kind === 'cw' || kind === 'ramp' ? w.t1 * 1.1 : Math.max(10 * tau, 6) * 1e-15;
      var tA = kind === 'cw' || kind === 'ramp' ? -0.05 * w.t1 : w.centre - span / 2, tB = tA + span;
      var o1 = { L: 54, R: W - 12, T: 10, B: 150, x0: tA * 1e15, x1: tB * 1e15, y0: -1.15, y1: 1.15, xl: 'time (fs)', yl: 'source', yt: [[-1, '−1'], [0, '0'], [1, '1']] };
      var ax1 = axes(svg, c, fs_, o1), g1 = clipG(svg, o1.L, o1.T, o1.R - o1.L, o1.B - o1.T), pts = [];
      var np = Math.min(3000, Math.max(600, Math.round(span / 0.03e-15)));
      for (k = 0; k <= np; k++) { var t = tA + span * k / np; pts.push([t * 1e15, w.g(t)]); }
      poly(g1, pts, ax1.X, ax1.Y, { stroke: RED, 'stroke-width': 1.5 });
      // spectrum panel
      var o2 = { L: 54, R: W - 12, T: 205, B: 370, x0: 0, x1: 1500, y0: -80, y1: 3, xl: 'frequency (THz)', yl: 'spectrum (dB)', yt: [[-80, '−80'], [-60, '−60'], [-40, '−40'], [-20, '−20'], [0, '0']] };
      var ax2 = axes(svg, c, fs_, o2);
      el('rect', { x: ax2.X(BAND_LO / 1e12), y: o2.T, width: ax2.X(BAND_HI / 1e12) - ax2.X(BAND_LO / 1e12), height: o2.B - o2.T, fill: BLUE, opacity: 0.1 }, svg);
      txt(svg, (ax2.X(BAND_LO / 1e12) + ax2.X(BAND_HI / 1e12)) / 2, o2.B - 6, '400–900 nm', { size: fs_(9.5), fill: c.muted });
      var g2 = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T);
      poly(g2, fs.map(function (f, i) { return [f / 1e12, Math.max(-200, GdB[i])]; }), ax2.X, ax2.Y, { stroke: BLUE, 'stroke-width': 2 });
      // energy in the band (fine grid for the integral)
      var tot = 0, inb = 0;
      G.forEach(function (v, i) { tot += v * v; if (fs[i] >= BAND_LO && fs[i] <= BAND_HI) inb += v * v; });
      var at = function (f) { var i = Math.round(f / 5e12); return GdB[Math.min(300, i)]; };
      var dc = GdB[0] < -150 ? 'none' : fmt(GdB[0], 1) + ' dB';
      out.innerHTML = 'Energy in the 400–900 nm band: <strong>' + fmt(100 * inb / tot, 1) + '%</strong>. Spectrum at 400 nm: <strong>' + fmt(at(BAND_HI), 1) + ' dB</strong>, at 900 nm: <strong>' + fmt(at(BAND_LO), 1) + ' dB</strong>; DC content: <strong>' + dc + '</strong>.' +
        NOTE + (kind === 'cw' || kind === 'ramp' ? 'A 40-period burst of ' + lam0 + ' nm light lasts ' + fmt(w.t1 * 1e15, 1) + ' fs, or ' + Math.round(w.t1 / DT5) + ' time steps on a 5 nm grid at S = 0.5.' :
          'τ = ' + fmt(tau, 2) + ' fs is ' + Math.round(tau * 1e-15 / DT5) + ' time steps on a 5 nm grid at S = 0.5. ' + (kind === 'mod' ? 'For −20 dB at both band edges with λ₀ = 554 nm, choose τ = 2.32 fs.' : 'A pulse with DC content wastes energy outside the band and, in 3D, can leave static charges behind.')) + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     A 1D TF/SF simulation with Mur ends (S = 0.5), with the same interface as Sim1D.
     mode: 'aux' | 'analytic' | 'soft'; eps(i) for the main grid.
     ----------------------------------------------------------------------- */
  function TfsfSim(o) {
    var N = o.N, S = 0.5, a = o.a, b = o.b, w = o.width, d = 4 * w, i;
    var ez = new Float64Array(N), hy = new Float64Array(N - 1), cb = new Float64Array(N);
    var M = N + 1200, ae = new Float64Array(M), ah = new Float64Array(M - 1);
    for (i = 0; i < N; i++) cb[i] = S / (o.eps ? o.eps(i) : 1);
    var k = (S - 1) / (S + 1), sim = { N: N, S: S, ez: ez, hy: hy, n: 0, lo: 0, hi: 0, right: 0 };
    function p(n) { var u = (n - d) / w; return Math.exp(-u * u); }
    sim.step = function () {
      var n = sim.n, q;
      for (q = 0; q < M - 1; q++) ah[q] += S * (ae[q + 1] - ae[q]);
      for (q = 0; q < N - 1; q++) hy[q] += S * (ez[q + 1] - ez[q]);
      if (o.mode === 'aux') { hy[a - 1] -= S * ae[a]; hy[b] += S * ae[b]; }
      else if (o.mode === 'analytic') { hy[a - 1] -= S * p(n - a / S); hy[b] += S * p(n - b / S); }
      for (q = 1; q < M - 1; q++) ae[q] += S * (ah[q] - ah[q - 1]);
      ae[0] = p(n + 1);
      var l0 = ez[0], l1 = ez[1], r0 = ez[N - 1], r1 = ez[N - 2];
      for (q = 1; q < N - 1; q++) ez[q] += cb[q] * (hy[q] - hy[q - 1]);
      ez[0] = l1 + k * (ez[1] - l0);
      ez[N - 1] = r1 + k * (ez[N - 2] - r0);
      if (o.mode === 'aux') { ez[a] -= S * ah[a - 1]; ez[b] += S * ah[b]; }
      else if (o.mode === 'analytic') { ez[a] += S * p(n + 0.5 - (a - 0.5) / S); ez[b] -= S * p(n + 0.5 - (b + 0.5) / S); }
      else ez[a] += p(n + 1);                                 // a plain soft source at the same place
      for (q = 0; q < a; q++) { if (ez[q] < sim.lo) sim.lo = ez[q]; if (ez[q] > sim.hi) sim.hi = ez[q]; }
      for (q = b + 1; q < N; q++) sim.right = Math.max(sim.right, Math.abs(ez[q]));
      sim.n = n + 1;
    };
    return sim;
  }

  /* -----------------------------------------------------------------------
     Figure: a live 1D TF/SF source
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd5-tfsf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 420, a = 110, b = 330, s0 = 190, s1 = 225, mode = 'aux', slab = 'none', width = 20;
    var ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd5-src', label: 'Source', value: mode, options: [{ value: 'aux', label: 'TF/SF, auxiliary grid' }, { value: 'analytic', label: 'TF/SF, exact formula' }, { value: 'soft', label: 'Soft source' }], onChange: function (v) { mode = v; view.restart(); } });
    FIG.select(ctr, { id: 'fd5-slab', label: 'Inside the box', value: slab, options: [{ value: 'none', label: 'Nothing (vacuum)' }, { value: 'glass', label: 'Glass slab, n = 1.5' }, { value: 'n2', label: 'Slab, n = 2' }], onChange: function (v) { slab = v; view.restart(); } });
    FIG.slider(ctr, { id: 'fd5-w', label: 'Pulse width', min: 6, max: 40, step: 1, value: width, unit: 'time steps', onChange: function (v) { width = v; view.restart(); } });
    var view = LiveView(figEl, container, {
      height: 240, perFrame: 4, yMax: 1.1, label: 'Animation of a pulse injected by a total-field/scattered-field source on a one-dimensional grid',
      make: function () {
        var e = slab === 'glass' ? 2.25 : slab === 'n2' ? 4 : 1;
        return TfsfSim({ N: N, a: a, b: b, width: width, mode: mode, eps: function (i) { return i >= s0 && i < s1 ? e : 1; } });
      },
      regions: function () {
        var tf = mode === 'soft' ? '' : 'total field';
        if (slab === 'none') return [{ a: a, b: b, color: GREEN, label: tf }];
        return [{ a: a, b: s0, color: GREEN, label: tf }, { a: s1, b: b, color: GREEN, label: '' },
          { a: s0, b: s1, color: AMBER, label: slab === 'glass' ? 'n = 1.5' : 'n = 2' }];
      },
      onFrame: function (s) {
        if (mode === 'soft') return 'Soft source: half the pulse goes each way';
        var left = Math.max(-s.lo, s.hi);
        var small = function (v) { return v < 1e-12 ? 'below 10⁻¹²' : dB(v); };
        if (slab === 'none') return 'Largest field outside the box so far: left ' + small(left) + ', right ' + small(s.right);
        return 'Reflections seen left of the box: ' + fmt(s.lo, 3) + ' and ' + fmt(s.hi, 3);
      }
    });
  };

  /* -----------------------------------------------------------------------
     Figure: R and T of a coating, from one run with running DFTs and flux planes
     ----------------------------------------------------------------------- */
  function coatingRun(n1, cells, n2) {
    var S = 0.5, N = 600, np = 20, steps = 7000, a = 100, c0 = 300, c1 = c0 + cells, pr = 60, pt = 450, q, k;
    var eps = new Float64Array(N), ca = new Float64Array(N), cb = new Float64Array(N), da = new Float64Array(N - 1), db = new Float64Array(N - 1);
    var lmax = 0.5 * S * 0.8 * 4;
    function depth(x) { return Math.min(1, Math.max(0, Math.max(np - x, x - (N - 1 - np)) / np)); }
    for (q = 0; q < N; q++) {
      eps[q] = q >= c1 ? n2 * n2 : q >= c0 ? n1 * n1 : 1;
      var le = lmax * Math.pow(depth(q), 3);
      ca[q] = (1 - le) / (1 + le); cb[q] = S / eps[q] / (1 + le);
    }
    for (q = 0; q < N - 1; q++) { var lh = lmax * Math.pow(depth(q + 0.5), 3); da[q] = (1 - lh) / (1 + lh); db[q] = S / (1 + lh); }
    var f0 = (BAND_LO + BAND_HI) / 2, tau = Math.sqrt(Math.log(10)) / (Math.PI * (BAND_HI - BAND_LO) / 2);
    function src(n) { var t = n * DT5 - 5 * tau; return Math.exp(-(t / tau) * (t / tau)) * Math.sin(2 * Math.PI * f0 * t); }
    var NL = 51, lam = [], wr = [], wi = [], hr = [], hi = [];
    for (k = 0; k < NL; k++) { var L = (400 + 500 * k / (NL - 1)) * 1e-9, w = 2 * Math.PI * C0 / L; lam.push(L); wr.push(Math.cos(w * DT5)); wi.push(-Math.sin(w * DT5)); hr.push(Math.cos(w * DT5 / 2)); hi.push(-Math.sin(w * DT5 / 2)); }
    var M = a + steps / 2, ae = new Float64Array(M), ah = new Float64Array(M - 1), ez = new Float64Array(N), hy = new Float64Array(N - 1);
    var pR = new Float64Array(NL).fill(1), pI = new Float64Array(NL), D = {};
    ['Ei', 'Hi', 'Er', 'Hr', 'Et', 'Ht'].forEach(function (key) { D[key] = [new Float64Array(NL), new Float64Array(NL)]; });
    function acc(key, v, cr, ci) { var d = D[key]; for (var j = 0; j < NL; j++) { d[0][j] += v * cr[j]; d[1][j] += v * ci[j]; } }
    var tr = new Float64Array(NL), ti = new Float64Array(NL);
    for (var n = 0; n < steps; n++) {
      for (q = 0; q < M - 1; q++) ah[q] += S * (ae[q + 1] - ae[q]);
      for (q = 0; q < N - 1; q++) hy[q] = da[q] * hy[q] + db[q] * (ez[q + 1] - ez[q]);
      hy[a - 1] -= S * ae[a];
      for (k = 0; k < NL; k++) { tr[k] = pR[k] * hr[k] - pI[k] * hi[k]; ti[k] = pR[k] * hi[k] + pI[k] * hr[k]; }
      acc('Hi', 0.5 * (ah[a - 1] + ah[a]), tr, ti); acc('Hr', 0.5 * (hy[pr - 1] + hy[pr]), tr, ti); acc('Ht', 0.5 * (hy[pt - 1] + hy[pt]), tr, ti);
      for (q = 1; q < M - 1; q++) ae[q] += S * (ah[q] - ah[q - 1]);
      ae[0] = src(n + 1);
      for (q = 1; q < N - 1; q++) ez[q] = ca[q] * ez[q] + cb[q] * (hy[q] - hy[q - 1]);
      ez[a] -= cb[a] * ah[a - 1];
      for (k = 0; k < NL; k++) { var x = pR[k] * wr[k] - pI[k] * wi[k]; pI[k] = pR[k] * wi[k] + pI[k] * wr[k]; pR[k] = x; }
      acc('Ei', ae[a], pR, pI); acc('Er', ez[pr], pR, pI); acc('Et', ez[pt], pR, pI);
    }
    function flux(E, H, j) { return -(D[E][0][j] * D[H][0][j] + D[E][1][j] * D[H][1][j]); }
    var res = [];
    for (k = 0; k < NL; k++) {
      var P = flux('Ei', 'Hi', k), R = -flux('Er', 'Hr', k) / P, T = flux('Et', 'Ht', k) / P;
      var r01 = (1 - n1) / (1 + n1), r12 = (n1 - n2) / (n1 + n2), ph = -4 * Math.PI * n1 * cells * DX5 / lam[k];
      var er = Math.cos(ph), ei = Math.sin(ph), nr = r01 + r12 * er, ni = r12 * ei, dr = 1 + r01 * r12 * er, di = r01 * r12 * ei;
      res.push({ lam: lam[k] * 1e9, R: R, T: T, Rx: (nr * nr + ni * ni) / (dr * dr + di * di) });
    }
    return res;
  }
  FIG['fig-fdtd5-flux'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n1 = 1.38, cells = 20, n2 = 1.52;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    var sN1 = FIG.slider(ctr, { id: 'fd5-n1', label: 'Coating index n₁', min: 1, max: 2.6, step: 0.01, value: n1, unit: '', onChange: function (v) { n1 = v; redraw(); } });
    var sD = FIG.slider(ctr, { id: 'fd5-d', label: 'Coating thickness', min: 0, max: 60, step: 1, value: cells, unit: 'cells of 5 nm', onChange: function (v) { cells = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd5-n2', label: 'Substrate index n₂', min: 1, max: 2.5, step: 0.01, value: n2, unit: '', onChange: function (v) { n2 = v; redraw(); } });
    var presets = buttons(container, ['MgF₂ on glass', 'TiO₂ on glass', 'Bare glass'], function (i) {
      presets(i);
      if (i === 0) { n1 = 1.38; cells = 20; } else if (i === 1) { n1 = 2.4; cells = 12; } else { n1 = 1.52; cells = 0; }
      sN1.setValue(n1); sD.setValue(cells); redraw();
    });
    presets(0);
    var out = readout(container);
    var redraw = debounce(draw, 150);
    function draw() {
      var res = coatingRun(n1, cells, n2), c = C(), maxErr = 0, maxE = 0, best = 0, top = 0;
      res.forEach(function (p, i) { maxErr = Math.max(maxErr, Math.abs(p.R - p.Rx)); maxE = Math.max(maxE, Math.abs(p.R + p.T - 1)); if (p.R < res[best].R) best = i; top = Math.max(top, p.R, p.Rx); });
      var yMax = Math.max(5, Math.ceil(top * 100 / 5) * 5 + 5);
      var A = newSVG(svgWrap, container, 270, 'Graph of reflectance against wavelength for a coated substrate, from FDTD and from the exact thin-film formula'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 12, T: 14, B: 222, x0: 400, x1: 900, y0: 0, y1: yMax, xl: 'wavelength (nm)', yl: 'reflectance (%)' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var bare = 100 * Math.pow((1 - n2) / (1 + n2), 2);
      el('line', { x1: o.L, x2: o.R, y1: ax.Y(bare), y2: ax.Y(bare), stroke: c.faint, 'stroke-width': 1.2 }, g);
      poly(g, res.map(function (p) { return [p.lam, 100 * p.Rx]; }), ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' });
      poly(g, res.map(function (p) { return [p.lam, 100 * (1 - p.T)]; }), ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '2 3' });
      res.forEach(function (p) { el('circle', { cx: ax.X(p.lam), cy: ax.Y(100 * p.R), r: 2.6, fill: BLUE }, g); });
      legend(svg, [['R, FDTD (dots)', BLUE], ['R, exact thin-film formula', c.ink, '5 4'], ['1 − T, FDTD', AMBER, '2 3'], ['bare substrate', c.faint]], o.L + 10, o.T + 14, fs, c);
      out.innerHTML = 'Lowest reflectance <strong>' + fmt(100 * res[best].R, 2) + '%</strong> at ' + Math.round(res[best].lam) + ' nm (bare substrate ' + fmt(bare, 2) + '%). Largest |R − exact| = <strong>' + (maxErr < 1e-4 ? 'below 10⁻⁴' : fmt(maxErr, 4)) + '</strong>; largest |R + T − 1| = <strong>' + (maxE < 1e-4 ? 'below 10⁻⁴' : fmt(maxE, 4)) + '</strong>.' +
        NOTE + 'Each change runs a real FDTD simulation of 7000 steps in your browser, with a TF/SF source, running Fourier transforms at 51 wavelengths and two flux planes. A quarter-wave coating has n₁d = λ/4; the ideal index for zero reflection is √n₂.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a 2D TF/SF box (Ez, Hx, Hy) with a rod inside
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd5-2d'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NX = 200, NY = 140, S = 0.5, ia = 30, ib = 169, ja = 25, jb = 114, lam = 30, rad = 15, cx = 85, cy = 70;
    var rod = 'glass', show = 'raw', playing = true;
    var ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd5-rod', label: 'Inside the box', value: rod, options: [{ value: 'none', label: 'Nothing' }, { value: 'glass', label: 'Glass rod, n = 1.5' }, { value: 'metal', label: 'Metal rod' }], onChange: function (v) { rod = v; restart(); } });
    FIG.select(ctr, { id: 'fd5-show', label: 'Show', value: show, options: [{ value: 'raw', label: 'What the grid stores' }, { value: 'total', label: 'Total field everywhere' }], onChange: function (v) { show = v; draw(); } });
    var canvasBox = div('', container), row = div('', container);
    row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var bPlay = btn('Pause', row), bRe = btn('Restart', row);
    var info = document.createElement('span');
    info.style.cssText = 'font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-muted);margin-left:0.4rem;';
    row.appendChild(info);
    var ez, hx, hy, ae, ah, ce, mask, n, leak, cv, W, H, off = document.createElement('canvas'), img;
    off.width = NX; off.height = NY;
    var octx = off.getContext('2d');
    img = octx.createImageData(NX, NY);
    function restart() {
      ez = new Float64Array(NX * NY); hx = new Float64Array(NX * NY); hy = new Float64Array(NX * NY);
      ae = new Float64Array(NX + 2000); ah = new Float64Array(NX + 2000); ce = new Float64Array(NX * NY); mask = new Uint8Array(NX * NY);
      for (var i = 0; i < NX; i++) for (var j = 0; j < NY; j++) {
        var inside = (i - cx) * (i - cx) + (j - cy) * (j - cy) < rad * rad;
        ce[i * NY + j] = S / (rod === 'glass' && inside ? 2.25 : 1);
        mask[i * NY + j] = rod === 'metal' && inside ? 1 : 0;
      }
      n = 0; leak = 0; draw();
    }
    var kM = (S - 1) / (S + 1), oldL = new Float64Array(4 * NY), oldB = new Float64Array(4 * NX);
    function step() {
      var i, j, q, M = ae.length;
      for (q = 0; q < M - 1; q++) ah[q] += S * (ae[q + 1] - ae[q]);
      for (i = 0; i < NX; i++) for (j = 0; j < NY - 1; j++) hx[i * NY + j] -= S * (ez[i * NY + j + 1] - ez[i * NY + j]);
      for (i = 0; i < NX - 1; i++) for (j = 0; j < NY; j++) hy[i * NY + j] += S * (ez[(i + 1) * NY + j] - ez[i * NY + j]);
      for (j = ja; j <= jb; j++) { hy[(ia - 1) * NY + j] -= S * ae[ia]; hy[ib * NY + j] += S * ae[ib]; }
      for (i = ia; i <= ib; i++) { hx[i * NY + ja - 1] += S * ae[i]; hx[i * NY + jb] -= S * ae[i]; }
      for (q = 1; q < M - 1; q++) ae[q] += S * (ah[q] - ah[q - 1]);
      ae[0] = Math.min(1, n / (3 * lam / S)) * Math.sin(2 * Math.PI * S * (n + 1) / lam);
      for (j = 0; j < NY; j++) { oldL[j] = ez[j]; oldL[NY + j] = ez[NY + j]; oldL[2 * NY + j] = ez[(NX - 1) * NY + j]; oldL[3 * NY + j] = ez[(NX - 2) * NY + j]; }
      for (i = 0; i < NX; i++) { oldB[i] = ez[i * NY]; oldB[NX + i] = ez[i * NY + 1]; oldB[2 * NX + i] = ez[i * NY + NY - 1]; oldB[3 * NX + i] = ez[i * NY + NY - 2]; }
      for (i = 1; i < NX - 1; i++) for (j = 1; j < NY - 1; j++) {
        q = i * NY + j;
        ez[q] += ce[q] * ((hy[q] - hy[q - NY]) - (hx[q] - hx[q - 1]));
      }
      for (j = ja; j <= jb; j++) { ez[ia * NY + j] -= S * ah[ia - 1]; ez[ib * NY + j] += S * ah[ib]; }
      for (q = 0; q < NX * NY; q++) if (mask[q]) ez[q] = 0;
      for (j = 0; j < NY; j++) { ez[j] = oldL[NY + j] + kM * (ez[NY + j] - oldL[j]); ez[(NX - 1) * NY + j] = oldL[3 * NY + j] + kM * (ez[(NX - 2) * NY + j] - oldL[2 * NY + j]); }
      for (i = 0; i < NX; i++) { ez[i * NY] = oldB[NX + i] + kM * (ez[i * NY + 1] - oldB[i]); ez[i * NY + NY - 1] = oldB[3 * NX + i] + kM * (ez[i * NY + NY - 2] - oldB[2 * NX + i]); }
      if (rod === 'none') for (i = 0; i < NX; i++) for (j = 0; j < NY; j++) if (i < ia || i > ib || j < ja || j > jb) leak = Math.max(leak, Math.abs(ez[i * NY + j]));
      n++;
    }
    function rgb(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ''); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255]; }
    function build() {
      canvasBox.innerHTML = '';
      W = Math.max(300, Math.round(canvasBox.clientWidth || container.clientWidth || 680));
      H = Math.round(W * NY / NX);
      cv = FIG.createCanvas(canvasBox, W, H);
      cv.canvas.setAttribute('role', 'img');
      cv.canvas.setAttribute('aria-label', 'Animation of a plane wave entering a two-dimensional total-field box and scattering from a rod');
      draw();
    }
    function draw() {
      if (!cv || !ez) return;
      var c = C(), bg = rgb(c.surface), red = [220, 38, 38], blue = [37, 99, 235], d = img.data, i, j;
      for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
        var v = ez[i * NY + j], outside = i < ia || i > ib || j < ja || j > jb;
        if (show === 'total' && outside) v += ae[i];
        v = Math.max(-1, Math.min(1, v / 1.4));
        var col = v >= 0 ? red : blue, t = Math.abs(v), p = ((NY - 1 - j) * NX + i) * 4;
        if (mask[i * NY + j]) { d[p] = d[p + 1] = d[p + 2] = 128; d[p + 3] = 255; continue; }
        d[p] = bg[0] + (col[0] - bg[0]) * t; d[p + 1] = bg[1] + (col[1] - bg[1]) * t; d[p + 2] = bg[2] + (col[2] - bg[2]) * t; d[p + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      var ctx = cv.ctx, sx = W / NX, sy = H / NY;
      ctx.imageSmoothingEnabled = true;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(off, 0, 0, W, H);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
      ctx.strokeRect(ia * sx, (NY - 1 - jb) * sy, (ib - ia) * sx, (jb - ja) * sy);
      ctx.setLineDash([]);
      if (rod !== 'none') { ctx.beginPath(); ctx.arc(cx * sx, (NY - 1 - cy) * sy, rad * sx, 0, 2 * Math.PI); ctx.stroke(); }
      info.textContent = 'step ' + n + (rod === 'none' ? '; largest field outside the box: ' + (leak < 1e-12 ? 'below 10⁻¹²' : sig(leak, 2)) : '');
    }
    bPlay.addEventListener('click', function () { playing = !playing; bPlay.textContent = playing ? 'Pause' : 'Play'; });
    bRe.addEventListener('click', function () { restart(); playing = true; bPlay.textContent = 'Pause'; });
    var lastT = 0;
    FIG.animate(figEl, function (t) {
      if (!playing || t - lastT < 30) return;
      lastT = t;
      for (var s = 0; s < 3; s++) { if (n < 1800) step(); }
      draw();
    });
    restart();
    build();
    onResize(build);
    onTheme(draw);
  };

  FIG['fig-quiz-fdtd5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why is a single short pulse so useful in FDTD?', options: ['One run gives the response at every frequency in its spectrum', 'It makes the time step larger', 'It removes numerical dispersion', 'It needs no boundaries'], answer: 0, explanation: 'Fourier transforms of the recorded fields give a whole spectrum from one simulation.' },
      { question: 'A Gaussian exp(−(t/τ)²) has a spectrum that falls as…', options: ['exp(−(πfτ)²)', '1/f', 'sin(πfτ)/(πfτ)', 'It does not fall'], answer: 0, explanation: 'The Fourier transform of a Gaussian is a Gaussian; a shorter τ gives a wider spectrum.' },
      { question: 'Which pulse puts nearly all its energy into a chosen band, such as 400–900 nm?', options: ['A modulated Gaussian centred in the band', 'A plain Gaussian', 'A sine switched on abruptly', 'A hard source'], answer: 0, explanation: 'Its spectrum is a Gaussian centred on the carrier frequency, with no DC content.' },
      { question: 'Why ramp a continuous wave on smoothly?', options: ['An abrupt start spreads energy over a broad band of frequencies', 'It makes the simulation stable', 'Ramps are needed by Gauss’s law', 'It reduces memory'], answer: 0, explanation: 'Sharp edges in time mean broad spectra; a few periods of ramp keep the wave at one frequency.' },
      { question: 'In a TF/SF simulation, the grid outside the box stores…', options: ['Only the scattered field', 'The total field', 'Only the incident field', 'Nothing'], answer: 0, explanation: 'The incident wave exists only inside the box; outside, only what the object sends out remains.' },
      { question: 'Where are the TF/SF corrections applied?', options: ['Only to the field components whose updates reach across the boundary of the box', 'To every cell of the grid', 'Only inside the scatterer', 'Only at the edge of the grid'], answer: 0, explanation: 'One row of H and one row of E on each face, with the incident field added or subtracted.' },
      { question: 'Why compute the incident field on an auxiliary 1D grid rather than from the exact formula?', options: ['It has the same numerical dispersion as the main grid, so the leakage cancels to rounding error', 'It is faster to evaluate', 'The exact formula is unstable', 'It adds a PML'], answer: 0, explanation: 'The exact continuous wave travels at c; the grid wave travels slightly slower, and the mismatch leaks out of the box.' },
      { question: 'An empty TF/SF box with a well-matched incident field leaks…', options: ['Essentially nothing: about 10⁻¹⁵ of the incident amplitude', 'Half of the incident wave', 'About 4%', 'Everything'], answer: 0, explanation: 'Leakage is the standard test that a TF/SF source is coded correctly.' },
      { question: 'Why use running DFTs instead of storing whole time records?', options: ['They need only a few numbers per frequency per probe, which matters in 2D and 3D', 'They are more accurate than the FFT for every signal', 'They remove the need for a reference run in every case', 'They make the time step larger'], answer: 0, explanation: 'Each step adds the field times a phase factor to a sum; memory grows with the number of frequencies, not of steps.' },
      { question: 'For a lossless coating with vacuum on one side and glass on the other, what checks the measured R and T?', options: ['R + T = 1, from flux on both sides', 'R = T', 'R = 0 at every wavelength', 'T = n'], answer: 0, explanation: 'Energy is conserved; flux planes measure power, which accounts for the different impedances.' }
    ]);
  };
})();
