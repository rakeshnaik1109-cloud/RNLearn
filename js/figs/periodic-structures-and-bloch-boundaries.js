/* ==========================================================================
   RNLearn — Maxwell on a Grid | Periodic Structures, Part 10
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 10;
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
     Part 10: periodic structures and Bloch boundaries
     ----------------------------------------------------------------------- */
  // A radix-2 complex FFT (in place) for finding ringing frequencies
  function fft10(re, im) {
    var n = re.length, i, j = 0, k, len;
    for (i = 1; i < n; i++) { var bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0;
        for (k = 0; k < len / 2; k++) {
          var ar = re[i + k], ai = im[i + k], br = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, bi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
          re[i + k] = ar + br; im[i + k] = ai + bi; re[i + k + len / 2] = ar - br; im[i + k + len / 2] = ai - bi;
          var nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  }
  function peaks10(recRe, recIm, dt, fmin, fmax, nb) {
    // power spectrum of each probe record, summed; returns up to nb interpolated peak frequencies
    var n = recRe[0].length, sp = new Float64Array(n), p, i;
    for (p = 0; p < recRe.length; p++) {
      var re = new Float64Array(n), im = new Float64Array(n);
      for (i = 0; i < n; i++) { var wnd = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)); re[i] = recRe[p][i] * wnd; im[i] = recIm[p][i] * wnd; }
      fft10(re, im);
      for (i = 0; i < n; i++) sp[i] += re[i] * re[i] + im[i] * im[i];
    }
    var top = 0, df = 1 / (n * dt), out = [];
    for (i = 1; i < n / 2; i++) top = Math.max(top, sp[i]);
    for (i = 2; i < n / 2 - 1 && out.length < nb; i++) {
      var f = i * df;
      if (f < fmin || f > fmax) continue;
      if (sp[i] > sp[i - 1] && sp[i] >= sp[i + 1] && sp[i] > 1e-6 * top) {
        var y0 = Math.log(sp[i - 1]), y1 = Math.log(sp[i]), y2 = Math.log(sp[i + 1]);
        out.push(f + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2) * df);
      }
    }
    return out;
  }

  function braggExact(K, n1, n2, fill, fmax) {
    // frequencies f L/c of the Bloch modes with K L in [0, pi]
    var d1 = fill, d2 = 1 - fill, out = [], N = 3000, prev = null, fp = 0;
    function g(f) { var w = 2 * Math.PI * f; return Math.cos(n1 * w * d1) * Math.cos(n2 * w * d2) - 0.5 * (n1 / n2 + n2 / n1) * Math.sin(n1 * w * d1) * Math.sin(n2 * w * d2) - Math.cos(K); }
    for (var i = 1; i <= N; i++) {
      var f = fmax * i / N, v = g(f);
      if (prev !== null && prev * v < 0) { var a = fp, b = f, ga = prev; for (var it = 0; it < 50; it++) { var m = (a + b) / 2, gm = g(m); if (ga * gm <= 0) b = m; else { a = m; ga = gm; } } out.push((a + b) / 2); }
      prev = v; fp = f;
    }
    return out;
  }
  function braggFDTD(K, n1, n2, fill, N) {
    var S = 0.5, n, i, eps = new Float64Array(N), N1 = Math.round(fill * N);
    for (i = 0; i < N; i++) eps[i] = i < N1 ? n1 * n1 : n2 * n2;
    eps[0] = eps[N1 % N] = (n1 * n1 + n2 * n2) / 2;
    var pr = Math.cos(K), pi = Math.sin(K), er = new Float64Array(N), ei = new Float64Array(N), hr = new Float64Array(N), hi = new Float64Array(N);
    var steps = 4096, probes = [3, Math.round(N * 0.4), Math.round(N * 0.77)], src = [1, Math.round(N * 0.55)];
    var RR = probes.map(function () { return new Float64Array(steps); }), RI = probes.map(function () { return new Float64Array(steps); });
    for (n = 0; n < steps; n++) {
      for (i = 0; i < N; i++) {
        var nr, ni;
        if (i < N - 1) { nr = er[i + 1]; ni = ei[i + 1]; } else { nr = er[0] * pr - ei[0] * pi; ni = er[0] * pi + ei[0] * pr; }
        hr[i] += S * (nr - er[i]); hi[i] += S * (ni - ei[i]);
      }
      for (i = 0; i < N; i++) {
        var qr, qi;
        if (i > 0) { qr = hr[i - 1]; qi = hi[i - 1]; } else { qr = hr[N - 1] * pr + hi[N - 1] * pi; qi = hi[N - 1] * pr - hr[N - 1] * pi; }
        er[i] += S / eps[i] * (hr[i] - qr); ei[i] += S / eps[i] * (hi[i] - qi);
      }
      if (n < 60) { var kick = Math.exp(-Math.pow((n - 30) / 8, 2)); src.forEach(function (s) { er[s] += kick; }); }
      for (var p = 0; p < probes.length; p++) { RR[p][n] = er[probes[p]]; RI[p][n] = ei[probes[p]]; }
    }
    return peaks10(RR, RI, S / N, 0.005, 0.95, 3);    // dt in units of L/c
  }

  FIG['fig-fdtd10-bragg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n1 = 1.5, n2 = 2.5, fill = 0.625, res = null;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd10-n1', label: 'Index of layer 1', min: 1, max: 3.5, step: 0.05, value: n1, unit: '', onChange: function (v) { n1 = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd10-n2', label: 'Index of layer 2', min: 1, max: 3.5, step: 0.05, value: n2, unit: '', onChange: function (v) { n2 = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd10-fill', label: 'Layer 1 share of the cell', min: 0.1, max: 0.9, step: 0.025, value: fill, unit: '', onChange: function (v) { fill = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(function () { res = null; draw(); }, 200);
    function draw() {
      var c = C(), t0 = performance.now(), k;
      if (!res) {
        res = { K: [], fd: [] };
        for (k = 1; k <= 12; k++) { var K = Math.PI * k / 12; res.K.push(K); res.fd.push(braggFDTD(K, n1, n2, fill, 48)); }
        res.ms = performance.now() - t0;
      }
      var A = newSVG(svgWrap, container, 300, 'Band diagram of a Bragg mirror: exact bands and FDTD points'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 50, R: W - 22, T: 12, B: 250, x0: 0, x1: 1, y0: 0, y1: 0.95, xl: 'Bloch wavenumber K L / π', yl: 'frequency f L / c' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var lines = [[], [], [], []], xs = [];
      for (k = 1; k <= 120; k++) { var KK = Math.PI * k / 120, b = braggExact(KK, n1, n2, fill, 1.0); xs.push(k / 120); for (var q = 0; q < 4; q++) lines[q].push(b[q] !== undefined ? b[q] : NaN); }
      var edge = braggExact(Math.PI * 0.9999, n1, n2, fill, 1.0);
      if (edge.length >= 2 && edge[1] - edge[0] > 1e-3) el('rect', { x: o.L, y: ax.Y(edge[1]), width: o.R - o.L, height: ax.Y(edge[0]) - ax.Y(edge[1]), fill: AMBER, 'fill-opacity': 0.18 }, g);
      lines.forEach(function (L) { poly(g, xs.map(function (x, i) { return [x, L[i]]; }).filter(function (p) { return isFinite(p[1]); }), ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.4 }); });
      var err = 0;
      res.K.forEach(function (K, i) {
        var ex = braggExact(K * 0.99999, n1, n2, fill, 1.0);
        res.fd[i].forEach(function (f) { el('circle', { cx: ax.X(K / Math.PI), cy: ax.Y(f), r: 3.6, fill: RED }, g); var near = ex.reduce(function (m, v) { return Math.min(m, Math.abs(f - v)); }, Infinity); if (isFinite(near)) err = Math.max(err, near); });
      });
      var gapTxt = edge.length >= 2 && edge[1] - edge[0] > 1e-3 ? 'First band gap from <strong>' + fmt(edge[0], 4) + '</strong> to <strong>' + fmt(edge[1], 4) + '</strong> (f L/c), a relative width of <strong>' + fmt(100 * 2 * (edge[1] - edge[0]) / (edge[1] + edge[0]), 1) + '%</strong>' : 'No band gap: with equal indices the stack is uniform';
      out.innerHTML = gapTxt + '. FDTD (48 cells per period, red dots) against the exact bands (lines): largest difference from the nearest exact band <strong>' + fmt(err, 4) + '</strong> in f L/c.' +
        NOTE + 'Each red column is one FDTD run with a Bloch boundary, 4096 steps; all twelve took ' + fmt(res.ms / 1000, 2) + ' s here. Short runs resolve frequencies to about 0.01 c/L, and the lowest band near K = 0 is too low to ring within them. For a period of 160 nm, the default stack’s gap is centred on 600 nm. With equal indices the gap closes.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  var PWE10 = [[0.0000, 0.5823, 0.6279, 0.6279], [0.0588, 0.5694, 0.6284, 0.6391], [0.1164, 0.5437, 0.6298, 0.6605], [0.1712, 0.5135, 0.6319, 0.6852], [0.2205, 0.4821, 0.6339, 0.7128], [0.2589, 0.4547, 0.6354, 0.7436], [0.2747, 0.4425, 0.6360, 0.7723], [0.2776, 0.4479, 0.6285, 0.7693], [0.2855, 0.4632, 0.6104, 0.7603], [0.2969, 0.4864, 0.5887, 0.7447], [0.3091, 0.5135, 0.5686, 0.7239], [0.3187, 0.5380, 0.5542, 0.7032], [0.3224, 0.5489, 0.5489, 0.6936], [0.3142, 0.5347, 0.5540, 0.7108], [0.2852, 0.5165, 0.5680, 0.7324], [0.2323, 0.5168, 0.5875, 0.7223], [0.1621, 0.5346, 0.6075, 0.6892], [0.0829, 0.5620, 0.6224, 0.6516], [0.0000, 0.5823, 0.6279, 0.6279]];
  function pcPath() {
    var P = [], s = [0], G = [0, 0], X = [0.5, 0], M = [0.5, 0.5];
    [[G, X], [X, M], [M, G]].forEach(function (seg) { for (var t = 0; t < 6; t++) P.push([seg[0][0] + t / 6 * (seg[1][0] - seg[0][0]), seg[0][1] + t / 6 * (seg[1][1] - seg[0][1])]); });
    P.push([0, 0]);
    for (var i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { P: P, s: s };
  }
  function pcFDTD(k, epsR, r, N) {
    var S = 0.5, i, j, n, NN = N * N, sub = 6, eps = new Float64Array(NN);
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) {   // sub-pixel averaged permittivity
      var cnt = 0;
      for (var a = 0; a < sub; a++) for (var b = 0; b < sub; b++) { var x = (i + (a + 0.5) / sub - 0.5) / N - 0.5, y = (j + (b + 0.5) / sub - 0.5) / N - 0.5; if (x * x + y * y < r * r) cnt++; }
      eps[i * N + j] = 1 + (epsR - 1) * cnt / (sub * sub);
    }
    var cx = Math.cos(2 * Math.PI * k[0]), sx = Math.sin(2 * Math.PI * k[0]), cy = Math.cos(2 * Math.PI * k[1]), sy = Math.sin(2 * Math.PI * k[1]);
    var er = new Float64Array(NN), ei = new Float64Array(NN), xr = new Float64Array(NN), xi = new Float64Array(NN), yr = new Float64Array(NN), yi = new Float64Array(NN);
    var steps = 4096, probes = [[2, 3], [Math.round(N * 0.6), Math.round(N * 0.2)], [Math.round(N * 0.3), Math.round(N * 0.8)], [N - 2, N - 4]], srcs = [[1, 5], [Math.round(N * 0.7), Math.round(N * 0.45)], [Math.round(N * 0.2), Math.round(N * 0.6)]];
    var RR = probes.map(function () { return new Float64Array(steps); }), RI = probes.map(function () { return new Float64Array(steps); }), dt = S / N;
    for (n = 0; n < steps; n++) {
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        var q = i * N + j, ar, ai, br, bi;
        if (j < N - 1) { ar = er[q + 1]; ai = ei[q + 1]; } else { ar = er[i * N] * cy - ei[i * N] * sy; ai = er[i * N] * sy + ei[i * N] * cy; }
        xr[q] -= S * (ar - er[q]); xi[q] -= S * (ai - ei[q]);
        if (i < N - 1) { br = er[q + N]; bi = ei[q + N]; } else { br = er[j] * cx - ei[j] * sx; bi = er[j] * sx + ei[j] * cx; }
        yr[q] += S * (br - er[q]); yi[q] += S * (bi - ei[q]);
      }
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        var p = i * N + j, hyr, hyi, hxr, hxi;
        if (i > 0) { hyr = yr[p - N]; hyi = yi[p - N]; } else { var u = (N - 1) * N + j; hyr = yr[u] * cx + yi[u] * sx; hyi = yi[u] * cx - yr[u] * sx; }
        if (j > 0) { hxr = xr[p - 1]; hxi = xi[p - 1]; } else { var v = i * N + N - 1; hxr = xr[v] * cy + xi[v] * sy; hxi = xi[v] * cy - xr[v] * sy; }
        er[p] += S / eps[p] * ((yr[p] - hyr) - (xr[p] - hxr)); ei[p] += S / eps[p] * ((yi[p] - hyi) - (xi[p] - hxi));
      }
      if (n < 80) { var kick = Math.exp(-Math.pow((n - 40) / 10, 2)) * Math.cos(2 * Math.PI * 0.4 * n * dt); srcs.forEach(function (s) { er[s[0] * N + s[1]] += kick; }); }
      for (var pp = 0; pp < probes.length; pp++) { RR[pp][n] = er[probes[pp][0] * N + probes[pp][1]]; RI[pp][n] = ei[probes[pp][0] * N + probes[pp][1]]; }
    }
    return peaks10(RR, RI, dt, 0.01, 0.8, 4);
  }

  FIG['fig-fdtd10-pc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var epsR = 8.9, r = 0.2, res = null;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd10-eps', label: 'Permittivity of the rods', min: 2, max: 13, step: 0.1, value: epsR, unit: '', onChange: function (v) { epsR = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd10-r', label: 'Rod radius r / a', min: 0.08, max: 0.45, step: 0.01, value: r, unit: '', onChange: function (v) { r = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(function () { out.innerHTML = 'Running 19 FDTD simulations…'; setTimeout(function () { res = null; draw(); }, 20); }, 250);
    function draw() {
      var c = C(), path = pcPath(), t0 = performance.now();
      if (!res) { res = path.P.map(function (k) { return pcFDTD(k, epsR, r, 16); }); res.ms = performance.now() - t0; }
      var A = newSVG(svgWrap, container, 300, 'Band diagram of a square lattice of rods along Gamma, X, M, Gamma'), svg = A.svg, W = A.W, fs = A.fs, s = path.s;
      var o = { L: 50, R: W - 22, T: 12, B: 250, x0: 0, x1: s[s.length - 1], y0: 0, y1: 0.8, xt: [[0, 'Γ'], [s[6], 'X'], [s[12], 'M'], [s[18], 'Γ']], yl: 'frequency (c/a)' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var b1 = [], b2 = [];
      res.forEach(function (f, i) { var ff = i === 0 || i === 18 ? [0].concat(f) : f; if (ff.length > 1) { b1.push(ff[0]); b2.push(ff[1]); } });
      var lo = Math.max.apply(null, b1), hi = Math.min.apply(null, b2);
      if (hi > lo) el('rect', { x: o.L, y: ax.Y(hi), width: o.R - o.L, height: ax.Y(lo) - ax.Y(hi), fill: AMBER, 'fill-opacity': 0.18 }, g);
      var def = Math.abs(epsR - 8.9) < 1e-9 && Math.abs(r - 0.2) < 1e-9;
      if (def) for (var bnd = 0; bnd < 4; bnd++) poly(g, PWE10.map(function (row, i) { return [s[i], row[bnd]]; }), ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.3 });
      res.forEach(function (f, i) { f.forEach(function (v) { el('circle', { cx: ax.X(s[i]), cy: ax.Y(v), r: 3.4, fill: 'none', stroke: BLUE, 'stroke-width': 1.6 }, g); }); });
      out.innerHTML = (hi > lo ? 'TM band gap between bands 1 and 2 from <strong>' + fmt(lo, 4) + '</strong> to <strong>' + fmt(hi, 4) + '</strong> c/a, a relative width of <strong>' + fmt(200 * (hi - lo) / (hi + lo), 1) + '%</strong>.' : 'No gap between bands 1 and 2 for these rods.') +
        (def ? ' The plane-wave expansion (lines) gives 0.3224 to 0.4425, 31.4%.' : '') +
        NOTE + 'FDTD on a 16 × 16 unit cell with sub-pixel averaging and Bloch boundaries, 4096 steps at each of 19 wavevectors, ' + fmt(res.ms / 1000, 1) + ' s here. The lowest band at Γ has zero frequency and cannot ring. For a = 400 nm, a frequency of 0.4 c/a is a wavelength of 1000 nm.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-fdtd10-bloch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 30, svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd10-th', label: 'Angle of incidence', min: 0, max: 75, step: 1, value: th, unit: '°', onChange: function (v) { th = v; draw(); } });
    var out = readout(container), Lc = 0.8;          // cell width in wavelengths
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'A plane wave at an angle crossing three periodic cells, with the phase at the cell edges'), svg = A.svg, W = A.W, fs = A.fs;
      var L = 20, R = W - 20, T = 16, B = 200, cw = (R - L) / 3, kx = 2 * Math.PI * Math.sin(th * Math.PI / 180) / Lc, kz = 2 * Math.PI * Math.cos(th * Math.PI / 180) / Lc;
      var g = clipG(svg, L, T, R - L, B - T), nx = 90, nz = 40;
      for (var a = 0; a < nx; a++) for (var b = 0; b < nz; b++) {
        var x = a / nx * 3, z = b / nz * 1.6, v = Math.cos(kx * x * Lc - kz * z * Lc);
        el('rect', { x: L + (R - L) * a / nx, y: T + (B - T) * b / nz, width: (R - L) / nx + 0.6, height: (B - T) / nz + 0.6, fill: v > 0 ? RED : BLUE, 'fill-opacity': 0.08 + 0.32 * Math.abs(v) }, g);
      }
      for (var k = 0; k <= 3; k++) el('line', { x1: L + k * cw, y1: T, x2: L + k * cw, y2: B, stroke: c.ink, 'stroke-width': k === 1 || k === 2 ? 2 : 1, 'stroke-dasharray': k === 1 || k === 2 ? '' : '4 3' }, svg);
      txt(svg, L + 1.5 * cw, B + 18, 'the simulated cell', { size: fs(10), fill: c.ink2 });
      var ph = (kx * Lc * 1) % (2 * Math.PI);
      out.innerHTML = 'At ' + th + '° the wave’s phase grows by k<sub>x</sub>L = <strong>' + fmt(kx * Lc * 180 / Math.PI, 0) + '°</strong> across a cell ' + fmt(Lc, 1) + ' wavelengths wide, so every field just past the right edge equals the field at the left edge times <strong>e<sup>ik<sub>x</sub>L</sup> = ' + fmt(Math.cos(ph), 3) + (Math.sin(ph) < 0 ? ' − ' : ' + ') + fmt(Math.abs(Math.sin(ph)), 3) + 'i</strong>.' +
        NOTE + 'At 0° the factor is 1 and the plain periodic boundary of Part 9 is enough. At any other angle the boundary must carry this phase, which needs complex fields (or two real runs, the sine-cosine method).</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-quiz-fdtd10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Bloch’s theorem says that a mode of a periodic structure…', options: ['Is a periodic function times exp(ik·r)', 'Is exactly periodic', 'Cannot travel', 'Has only one frequency'], answer: 0, explanation: 'So the field one period away is the same up to a phase factor exp(ik·a).' },
      { question: 'At normal incidence on a periodic structure, the boundary can be…', options: ['Plainly periodic, with real fields', 'Only a PML', 'Only a metal wall', 'Bloch-periodic with complex fields only'], answer: 0, explanation: 'kx = 0, so the phase factor is 1.' },
      { question: 'At oblique incidence the Bloch boundary needs complex fields because…', options: ['The phase factor exp(i kx L) is complex', 'Metals are complex', 'The PML needs it', 'It halves the cost'], answer: 0, explanation: 'Alternatively, two real runs (the sine-cosine method) combine into the complex field.' },
      { question: 'A Bloch-periodic FDTD run fixes…', options: ['kx, so the angle changes with frequency', 'The angle, for all frequencies', 'The frequency', 'Nothing'], answer: 0, explanation: 'sin θ = kx/(n k0): a broadband pulse sweeps the angle as the wavelength changes.' },
      { question: 'A band gap is a range of frequencies where…', options: ['No Bloch mode exists, so light cannot travel through the crystal', 'Light travels fastest', 'The crystal absorbs', 'Bands cross'], answer: 0, explanation: 'In 1D it is a Bragg mirror’s stop band; in 2D and 3D it can cover all directions.' },
      { question: 'The quarter-wave Bragg mirror of this part (n = 1.5 and 2.5) had a gap of relative width…', options: ['32%', '3%', '100%', '0.32%'], answer: 0, explanation: '(4/π) asin((n2 − n1)/(n2 + n1)) = 0.3217, matched by FDTD.' },
      { question: 'How was the photonic crystal band structure checked?', options: ['Against a plane-wave expansion solved in the same program', 'Against Mie theory', 'It was not checked', 'Against the Airy formula'], answer: 0, explanation: 'The two methods share nothing but Maxwell’s equations, which makes the agreement meaningful.' },
      { question: 'With 16 cells per period, sub-pixel averaging cut the band error from about 0.043 to…', options: ['0.004 c/a', '0.04 c/a', '0.4 c/a', 'zero'], answer: 0, explanation: 'Averaging ε over each cell removes most of the staircase error for E parallel to the surface.' },
      { question: 'Why did the Kretschmann FDTD run need 1 ps?', options: ['The plasmon at fixed kx rings for about 100 fs, and the record must outlast it', 'The prism is thick', 'The PML is slow', 'Silver needs small cells'], answer: 0, explanation: 'Cutting the record at 200 fs gave a dip that was too deep and too wide.' },
      { question: 'A grating of period 400 nm in air, lit at normal incidence at 633 nm, sends light into…', options: ['Only the zeroth order', 'Orders ±1', 'Orders ±1 and ±2', 'No orders'], answer: 0, explanation: 'Order m needs |mλ/Λ| ≤ 1; 633/400 > 1, so only m = 0 propagates.' }
    ]);
  };
})();
