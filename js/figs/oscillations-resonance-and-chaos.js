/* ==========================================================================
   RNLearn — Oscillations, Resonance and Chaos (The Clockwork and the Field, Part 6)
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
    if (o.rotate) t.setAttribute('transform', 'rotate(' + o.rotate + ' ' + x + ' ' + y + ')');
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
  function choices(parent, labels, initial, onPick) {
    var row = div('', parent); row.style.cssText = ROW_CSS;
    var bs = labels.map(function (l, i) {
      var b = btn(l, row);
      b.addEventListener('click', function () { set(i); onPick(i); });
      return b;
    });
    function set(i) { bs.forEach(function (b, j) { b.classList.toggle('active', i === j); b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); }); }
    set(initial);
    return { set: set };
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
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed'),
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';
  var BLUE = '#2563eb', AMBER = '#d97706', GREEN = '#16a34a', PURPLE = '#7c3aed', TEAL = '#0e7490', RED = '#dc2626';

  /* Physics constants and maths helpers */
  var KB = 1.380649e-23, NA = 6.02214076e23, R_GAS = 8.314462618, H_PL = 6.62607015e-34, AMU = 1.66053907e-27, EV = 1.602176634e-19;
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function lnChoose(n, k) { if (k < 0 || k > n) return -Infinity; return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '.': '·' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sig(v, d) { d = d || 3; if (!isFinite(v)) return '∞'; return Number(Number(v).toPrecision(d)).toLocaleString('en-GB', { maximumFractionDigits: 6 }); }
  function sci(v, d) {
    if (v === 0) return '0';
    if (!isFinite(v)) return '∞';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (e >= -2 && e < 4) return sig(v, d || 3);
    var ms = m.toFixed((d || 3) - 1);
    if (ms.indexOf('10') === 0) { e += 1; ms = (m / 10).toFixed((d || 3) - 1); }
    return ms + ' × 10' + sup(e);
  }
  function pow10(e) { return '10' + sup(e); }

  /* A simple axis frame: linear or log10 on each axis. Returns mapping functions. */
  function frame(svg, c, fs, o) {
    var L = o.L, R = o.R, T = o.T, B = o.B;
    function mapX(v) { var a = o.logX ? Math.log10(v) : v, a0 = o.logX ? Math.log10(o.x0) : o.x0, a1 = o.logX ? Math.log10(o.x1) : o.x1; return L + (a - a0) / (a1 - a0) * (R - L); }
    function mapY(v) { var a = o.logY ? Math.log10(v) : v, a0 = o.logY ? Math.log10(o.y0) : o.y0, a1 = o.logY ? Math.log10(o.y1) : o.y1; return B - (a - a0) / (a1 - a0) * (B - T); }
    (o.xt || []).forEach(function (t) {
      var v = t[0], x = mapX(v);
      if (o.grid !== false) el('line', { x1: x, y1: T, x2: x, y2: B, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: x, y1: B, x2: x, y2: B + 4, stroke: c.muted }, svg);
      txt(svg, x, B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    (o.yt || []).forEach(function (t) {
      var v = t[0], y = mapY(v);
      if (o.grid !== false) el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, L - 5, y + 3.5, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: L, y1: B, x2: R, y2: B, stroke: c.muted }, svg);
    el('line', { x1: L, y1: T, x2: L, y2: B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (L + R) / 2, B + 31, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) txt(svg, 12, (T + B) / 2, o.yl, { size: fs(10), fill: c.ink2, rotate: -90 });
    return { X: mapX, Y: mapY };
  }
  function line(svg, pts, col, w, extra) {
    if (pts.length < 2) return null;
    var a = { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-linejoin': 'round' };
    for (var k in (extra || {})) a[k] = extra[k];
    return el('polyline', a, svg);
  }
  function ticks(a, b, step, fmt) { var out = []; for (var v = a; v <= b + 1e-9; v += step) out.push([v, fmt ? fmt(v) : sig(v, 3)]); return out; }
  function logTicks(e0, e1, every) { var out = []; for (var e = e0; e <= e1; e += (every || 1)) out.push([Math.pow(10, e), pow10(e)]); return out; }

  /* Series map */
  var CP_PARTS = [
    ['Motion and Its Description', 'Galileo’s experiments, position, velocity and acceleration, vectors, free fall and projectiles.', 'Motion'],
    ['Newton’s Laws', 'Inertia, force and mass, action and reaction, friction, momentum and collisions.', 'Newton'],
    ['Energy and Work', 'Kinetic and potential energy, work, conservation of energy, power and machines.', 'Energy'],
    ['Rotation', 'Torque, moment of inertia, angular momentum, rolling, spinning tops and gyroscopes.', 'Rotation'],
    ['Gravity and Orbits', 'Kepler’s laws, universal gravitation, orbits and escape, tides and slingshots.', 'Gravity'],
    ['Oscillations and Chaos', 'Simple harmonic motion, damping, resonance, pendulums and the double pendulum’s chaos.', 'Chaos'],
    ['Waves and Sound', 'Travelling and standing waves, superposition, harmonics, beats, the Doppler effect and shock waves.', 'Waves'],
    ['Electricity and Magnetism', 'Charge and Coulomb’s law, fields and potential, circuits, magnetism and Faraday’s induction.', 'E & M'],
    ['Maxwell and Light', 'Maxwell’s equations, electromagnetic waves, the speed of light, refraction, lenses and interference.', 'Light'],
    ['Beyond Newton', 'Least action, Lagrange and Hamilton, Noether’s theorem, special relativity and the limits of classical physics.', 'Beyond']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = CP_PART, sel = CUR, N = CP_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, TEAL];
    function colOf(i) { return cols[i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 5 : 10, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the ten parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + CP_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, CP_PARTS[i][2], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + CP_PARTS[sel - 1][0] + '.</strong> ' + CP_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: mechanics (Parts 1–4). Green: gravity, oscillations and waves (5–7). Amber: electricity, magnetism and light (8–9). Teal: beyond Newton (10).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  }

  /* Approximate visible colour of a wavelength in nm (grey outside 380–750 nm) */
  function wlRGB(nm) {
    var r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return 'rgb(150,150,160)';
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }

  /* Colour string to RGB triple */
  function rgbOf(col) { var t = document.createElement('canvas').getContext('2d'); t.fillStyle = '#000'; t.fillStyle = col; var h = t.fillStyle; if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [230, 230, 230]; }

  /* Timeline */
  function timeline(figEl, ERAS, EVENTS) {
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
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 34;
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
  }

  /* Canvas that fills its container width */
  function canvasIn(wrap, container, H, label) {
    wrap.innerHTML = '';
    var W = Math.max(300, Math.round(wrap.clientWidth || container.clientWidth || 680));
    var cc = FIG.createCanvas(wrap, W, H);
    cc.canvas.style.width = '100%';
    cc.canvas.setAttribute('role', 'img');
    cc.canvas.setAttribute('aria-label', label);
    return { ctx: cc.ctx, W: W, H: H };
  }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  var CP_PART = 6;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  function ellK(k) { var a = 1, b = Math.sqrt(1 - k * k); for (var i = 0; i < 25; i++) { var t = (a + b) / 2; b = Math.sqrt(a * b); a = t; } return Math.PI / (2 * a); }

  FIG['fig-cp6-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Pendulums and springs', color: AMBER },
      { name: 'Resonance', color: BLUE },
      { name: 'Chaos', color: GREEN }
    ], [
      { year: '1602', icon: '🕯️', era: 0, sec: 3, title: 'Galileo’s pendulum', text: 'In a letter, Galileo reports that a pendulum takes the same time to swing whether its swing is wide or narrow; legend says he first noticed it watching a lamp in Pisa cathedral.' },
      { year: '1656', icon: '🕰️', era: 0, sec: 7, title: 'The pendulum clock', text: 'Christiaan Huygens builds the first pendulum clock, improving timekeeping from about 15 minutes a day to about 15 seconds.' },
      { year: '1678', icon: '🌀', era: 0, sec: 4, title: 'Hooke’s law', text: 'Robert Hooke publishes “ut tensio, sic vis”: the stretch of a spring is proportional to the force on it.' },
      { year: '1831', icon: '🥁', era: 1, sec: 5, title: 'Broughton bridge', text: 'A suspension bridge near Manchester collapses as soldiers march across in step; armies later order troops to break step on bridges.' },
      { year: '1887–90', icon: '♾️', era: 2, sec: 6, title: 'Poincaré and three bodies', text: 'Henri Poincaré, competing for a prize from the King of Sweden, finds that the motion of three gravitating bodies can be hopelessly tangled: the first glimpse of chaos.' },
      { year: '1927', icon: '💎', era: 0, sec: 7, title: 'The quartz clock', text: 'Warren Marrison and J. W. Horton at Bell Labs build the first quartz clock, using a vibrating crystal as the pendulum.' },
      { year: '1940', icon: '🌉', era: 1, sec: 11, title: 'Tacoma Narrows', text: 'The Tacoma Narrows Bridge twists itself apart in a 64 km/h wind, four months after opening.' },
      { year: '1963', icon: '🦋', era: 2, sec: 6, title: 'Lorenz’s butterfly', text: 'Edward Lorenz finds that a tiny rounding error in a simple weather model grows until the forecast is completely different.' },
      { year: '2000', icon: '🚶', era: 1, sec: 5, title: 'The wobbly bridge', text: 'London’s Millennium Bridge sways sideways on its opening day as pedestrians fall into step with its motion; it closes for two years for dampers to be fitted.' },
      { year: '1989', icon: '🪐', era: 2, sec: 9, title: 'A chaotic solar system', text: 'Jacques Laskar shows that the orbits of the inner planets are chaotic, with predictability lost over tens of millions of years.' }
    ]);
  };

  /* Pendulum */
  FIG['fig-cp-pendulum'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 1, amp = 20, damp = 0, th = 0, w = 0, t = 0, hist = [], last = null, lw = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-pd-l', label: 'Length (m)', min: 0.25, max: 2, step: 0.25, value: L, onChange: function (x) { L = x; reset(); } });
    FIG.slider(ctr, { id: 'cp-pd-a', label: 'Starting angle (degrees)', min: 5, max: 170, step: 5, value: amp, onChange: function (x) { amp = x; reset(); } });
    FIG.slider(ctr, { id: 'cp-pd-d', label: 'Air resistance (damping)', min: 0, max: 0.5, step: 0.05, value: damp, onChange: function (x) { damp = x; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() { th = amp * Math.PI / 180; w = 0; t = 0; hist = []; write(); }
    function write() {
      var T0 = 2 * Math.PI * Math.sqrt(L / G), T = T0 * 2 * ellK(Math.sin(amp * Math.PI / 360)) / Math.PI;
      out.innerHTML = 'Small-swing period 2π√(L/g) = <strong>' + T0.toFixed(2) + ' s</strong>. True period at ' + amp + '°: <strong>' + T.toFixed(2) + ' s</strong> (' + ((T / T0 - 1) * 100).toFixed(1) + '% longer).' +
        NOTE + 'For small swings the period depends only on the length: quadruple the length to double the period. Mass makes no difference. For wide swings the pendulum slows noticeably, which is why Galileo’s claim that wide and narrow swings take the same time is only approximately true. Damping makes the swings die away but barely changes their timing.</span>';
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'A swinging pendulum with a graph of its angle against time'), svg = A.svg, fs = A.fs, W = A.W;
      var px = W > 520 ? 150 : W / 2, py = 135, r = L * 45 + 20;
      el('line', { x1: px - 40, y1: py, x2: px + 40, y2: py, stroke: c.ink2, 'stroke-width': 3 }, svg);
      var bx = px + r * Math.sin(th), by = py + r * Math.cos(th);
      el('line', { x1: px, y1: py, x2: bx, y2: by, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      el('circle', { cx: bx, cy: by, r: 10, fill: AMBER }, svg);
      if (W > 520) {
        var g = el('g', { transform: 'translate(300,0)' }, svg);
        var F = frame(g, c, fs, { L: 40, R: W - 314, T: 14, B: 224, x0: 0, x1: 10, y0: -180, y1: 180, xt: ticks(0, 10, 2), yt: [[-180, '-180'], [-90, '-90'], [0, '0'], [90, '90'], [180, '180']], xl: 'time (s)', yl: 'angle (°)' });
        var pts = hist.map(function (p) { return F.X(p[0]).toFixed(1) + ',' + F.Y(p[1]).toFixed(1); });
        if (pts.length > 1) el('polyline', { points: pts.join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 2 }, g);
      }
    }
    reset();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      var n = 20, h = dt / n;
      for (var k = 0; k < n; k++) { var a = -G / L * Math.sin(th) - damp * w; w += a * h; th += w * h; }
      t += dt; if (t > 10) { t = 0; hist = []; }
      hist.push([t, th * 180 / Math.PI]);
      draw();
    });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Resonance */
  FIG['fig-cp-resonance'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Q = 10, r = 0.8, x = 0, v = 0, tt = 0, last = null, lw = 0, w0 = 2 * Math.PI;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-rs-f', label: 'Driving frequency (× natural frequency)', min: 0.2, max: 2, step: 0.05, value: r, onChange: function (y) { r = y; } });
    var qc = choices(container, ['Heavy damping (Q = 2)', 'Light damping (Q = 10)', 'Very light (Q = 30)'], 1, function (i) { Q = [2, 10, 30][i]; });
    var out = div('', container); out.style.cssText = READ_CSS;
    function ampOf(rr) { return 1 / Math.sqrt(Math.pow(1 - rr * rr, 2) + Math.pow(rr / Q, 2)); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Amplitude of a driven oscillator against driving frequency, peaking sharply at the natural frequency'), svg = A.svg, fs = A.fs, W = A.W;
      var wide = W > 520, R = wide ? W - 140 : W - 14;
      var F = frame(svg, c, fs, { L: 50, R: R, T: 12, B: 220, x0: 0, x1: 2, y0: 0, y1: 32, xt: ticks(0, 2, 0.5), yt: ticks(0, 30, 10), xl: 'driving frequency ÷ natural frequency', yl: 'amplitude (× static)' });
      [2, 10, 30].forEach(function (q) {
        var pts = []; for (var k = 0; k <= 200; k++) { var rr = k / 100, a = 1 / Math.sqrt(Math.pow(1 - rr * rr, 2) + Math.pow(rr / q, 2)); pts.push(F.X(rr).toFixed(1) + ',' + F.Y(Math.min(32, a)).toFixed(1)); }
        el('polyline', { points: pts.join(' '), fill: 'none', stroke: q === Q ? BLUE : c.muted, 'stroke-width': q === Q ? 2.5 : 1, 'stroke-opacity': q === Q ? 1 : 0.5 }, svg);
      });
      el('circle', { cx: F.X(r), cy: F.Y(Math.min(32, ampOf(r))), r: 6, fill: AMBER, stroke: c.ink, 'stroke-width': 1 }, svg);
      if (wide) {
        var cx = W - 70, top = 20, sc = 3.2, y = 125 + Math.max(-95, Math.min(95, x * sc)), hy = top + 6 + 8 * Math.sin(r * w0 * tt);
        el('rect', { x: cx - 30, y: hy - 6, width: 60, height: 6, fill: RED }, svg);
        txt(svg, cx, hy - 12, 'shaker', { size: fs(9), fill: c.muted });
        var pts = [], n = 12; for (var k = 0; k <= n; k++) { var yy = hy + (y - 16 - hy) * k / n; pts.push((cx + (k % 2 ? 10 : -10) * (k && k < n ? 1 : 0)) + ',' + yy.toFixed(1)); }
        el('polyline', { points: pts.join(' '), fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, svg);
        el('rect', { x: cx - 18, y: y - 16, width: 36, height: 32, rx: 4, fill: BLUE }, svg);
      }
    }
    function write() {
      out.innerHTML = 'Driving at <strong>' + r.toFixed(2) + '×</strong> the natural frequency, the steady swing is <strong>' + ampOf(r).toFixed(1) + ' times</strong> what the same force would produce if applied steadily.' +
        NOTE + 'Push a swing at its own rhythm and each push adds to the last: <strong>resonance</strong>. The peak height is set by the damping: a lightly damped system (high Q) responds hugely, but only in a narrow band of frequencies. Far below resonance the mass follows the shaker; far above, it barely moves.</span>';
    }
    write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      var n = 40, h = dt / n;
      for (var k = 0; k < n; k++) { var a = -w0 * w0 * x - w0 / Q * v + w0 * w0 * Math.sin(r * w0 * tt); v += a * h; x += v * h; tt += h; }
      draw();
      if (ts - lw > 250) { write(); lw = ts; }
    });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Double pendulum */
  FIG['fig-cp-chaos'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eps = 0.001, P = [], t = 0, last = null, lw = 0, cv;
    var wrap = div('', container);
    var ec = choices(container, ['Difference 0.1°', 'Difference 0.001°', 'Difference 0.00001°'], 1, function (i) { eps = [0.1, 0.001, 0.00001][i]; reset(); });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Restart', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() {
      var a = 120 * Math.PI / 180;
      P = [{ a1: a, a2: a, w1: 0, w2: 0, col: BLUE, tr: [] }, { a1: a, a2: a + eps * Math.PI / 180, w1: 0, w2: 0, col: AMBER, tr: [] }];
      t = 0;
    }
    function deriv(s) {
      var d = s.a1 - s.a2, den = 3 - Math.cos(2 * d), g = G;
      var A1 = (-g * 3 * Math.sin(s.a1) - g * Math.sin(s.a1 - 2 * s.a2) - 2 * Math.sin(d) * (s.w2 * s.w2 + s.w1 * s.w1 * Math.cos(d))) / den;
      var A2 = (2 * Math.sin(d) * (s.w1 * s.w1 * 2 + g * 2 * Math.cos(s.a1) + s.w2 * s.w2 * Math.cos(d))) / den;
      return [s.w1, s.w2, A1, A2];
    }
    function rk(s, h) {
      function add(b, k, f) { return { a1: b.a1 + k[0] * f, a2: b.a2 + k[1] * f, w1: b.w1 + k[2] * f, w2: b.w2 + k[3] * f }; }
      var k1 = deriv(s), k2 = deriv(add(s, k1, h / 2)), k3 = deriv(add(s, k2, h / 2)), k4 = deriv(add(s, k3, h));
      s.a1 += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); s.a2 += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      s.w1 += h / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); s.w2 += h / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    }
    function mk() { cv = canvasIn(wrap, container, 300, 'Two double pendulums started almost identically, their paths diverging after a few seconds'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, px = W / 2, py = H / 2 - 10, sc = Math.min(H / 4.4, W / 4.4);
      ctx.clearRect(0, 0, W, H);
      P.forEach(function (s) {
        ctx.strokeStyle = s.col; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.2; ctx.beginPath();
        s.tr.forEach(function (p, i) { if (i) ctx.lineTo(px + p[0] * sc, py + p[1] * sc); else ctx.moveTo(px + p[0] * sc, py + p[1] * sc); }); ctx.stroke(); ctx.globalAlpha = 1;
      });
      P.forEach(function (s) {
        var x1 = Math.sin(s.a1), y1 = Math.cos(s.a1), x2 = x1 + Math.sin(s.a2), y2 = y1 + Math.cos(s.a2);
        ctx.strokeStyle = c.ink2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + x1 * sc, py + y1 * sc); ctx.lineTo(px + x2 * sc, py + y2 * sc); ctx.stroke();
        ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(px + x1 * sc, py + y1 * sc, 6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(px + x2 * sc, py + y2 * sc, 8, 0, 7); ctx.fill();
      });
      ctx.fillStyle = c.ink2; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill();
      ctx.font = '12px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'left'; ctx.fillText('t = ' + t.toFixed(1) + ' s', 10, 18);
    }
    function sep() { var a = P[0], b = P[1]; return Math.hypot(Math.sin(a.a1) + Math.sin(a.a2) - Math.sin(b.a1) - Math.sin(b.a2), Math.cos(a.a1) + Math.cos(a.a2) - Math.cos(b.a1) - Math.cos(b.a2)); }
    function write() {
      var d = sep();
      out.innerHTML = 'Time <strong>' + t.toFixed(1) + ' s</strong>. Distance between the two lower bobs: <strong>' + (d < 0.001 ? '<0.1 cm' : (d * 100).toFixed(d < 0.1 ? 1 : 0) + ' cm') + '</strong> (arms 1 m long).' +
        NOTE + 'Two double pendulums start with their lower arms differing by a tiny angle. For a few seconds they move as one; then the difference grows exponentially until their motions are unrelated. Make the starting difference 100 times smaller and they stay together only a little longer. That is chaos: deterministic laws, unpredictable results.</span>';
    }
    mk(); reset(); draw(); write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.04, (ts - last) / 1000); last = ts;
      var n = 10, h = dt / n;
      P.forEach(function (s) { for (var k = 0; k < n; k++) rk(s, h); s.tr.push([Math.sin(s.a1) + Math.sin(s.a2), Math.cos(s.a1) + Math.cos(s.a2)]); if (s.tr.length > 150) s.tr.shift(); });
      t += dt; if (t > 40) reset();
      draw();
      if (ts - lw > 250) { write(); lw = ts; }
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  FIG['fig-quiz-cp6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The period of a pendulum with small swings depends on…', options: ['Its mass', 'Its length and the strength of gravity', 'How hard you push it', 'Its colour'], answer: 1, explanation: 'T = 2π√(L/g).' },
      { question: 'To double a pendulum’s period you must make it…', options: ['Twice as long', 'Four times as long', 'Twice as heavy', 'Half as long'], answer: 1, explanation: 'T ∝ √L.' },
      { question: 'Hooke’s law says that a spring’s force is…', options: ['Constant', 'Proportional to how far it is stretched', 'Proportional to its mass', 'Zero'], answer: 1, explanation: 'F = −kx, the source of simple harmonic motion.' },
      { question: 'In simple harmonic motion, energy…', options: ['Is lost each cycle', 'Swaps between kinetic and potential, total fixed', 'Is all kinetic', 'Is all potential'], answer: 1, explanation: 'Without damping the total is constant.' },
      { question: 'Resonance happens when…', options: ['A system is driven at its natural frequency', 'Damping is large', 'Nothing moves', 'The driving force is zero'], answer: 0, explanation: 'Each push adds to the last.' },
      { question: 'Increasing the damping of an oscillator makes its resonance peak…', options: ['Taller and narrower', 'Lower and broader', 'Disappear at once', 'Move to zero frequency'], answer: 1, explanation: 'Q measures sharpness.' },
      { question: 'London’s Millennium Bridge wobbled in 2000 because…', options: ['Of an earthquake', 'Pedestrians fell into step with its sideways sway, feeding it energy', 'Wind', 'Boats hit it'], answer: 1, explanation: 'It was fixed with dampers.' },
      { question: 'A chaotic system is one in which…', options: ['The laws are random', 'Tiny differences in starting conditions grow exponentially', 'Nothing moves', 'Energy is not conserved'], answer: 1, explanation: 'Deterministic, but unpredictable in practice.' },
      { question: 'Edward Lorenz discovered chaos in…', options: ['A pendulum clock', 'A simple computer weather model', 'The stock market', 'A violin'], answer: 1, explanation: 'Rounding a number to three decimals changed the forecast completely.' },
      { question: 'Quartz watches keep time using…', options: ['A pendulum', 'A crystal vibrating 32 768 times a second', 'Radioactivity', 'Sunlight'], answer: 1, explanation: '2¹⁵ vibrations, halved 15 times, give one tick a second.' }
    ]);
  };

})();
