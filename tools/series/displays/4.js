  var ERAS = [{ name: 'Gas discharges', color: '#2563eb' }, { name: 'Plasma screens', color: '#d97706' }, { name: 'Plasma TV', color: '#dc2626' }];
  var EVENTS = [
    { year: '1889', icon: '⚡', era: 0, sec: 3, title: 'Paschen’s law', text: 'Friedrich Paschen measures when gases break down.' },
    { year: '1964', icon: '🟠', era: 1, sec: 1, title: 'One orange dot', text: 'Bitzer, Slottow and Willson make the first plasma display cell at the University of Illinois.' },
    { year: '1971', icon: '🖥️', era: 1, sec: 1, title: '512 × 512', text: 'Owens-Illinois sells plasma panels for PLATO terminals.' },
    { year: '1993', icon: '🌈', era: 2, sec: 5, title: 'Colour plasma', text: 'Fujitsu sells a 21-inch full-colour plasma screen.' },
    { year: '1997', icon: '📺', era: 2, sec: 5, title: 'Big flat TVs', text: 'Fujitsu and Pioneer sell 42- and 50-inch plasma TVs.' },
    { year: '2008', icon: '⚫', era: 2, sec: 7, title: 'Kuro', text: 'Pioneer’s Kuro sets are praised for the deepest blacks of their time.' },
    { year: '2013', icon: '🔚', era: 2, sec: 7, title: 'The end', text: 'Panasonic, the last big maker, announces the end of plasma panels.' }
  ];
/* figures */
  /* Figure: paschen */
  mk('fig-ds4-paschen', function (q) {
    var G = [['Air', 15, 365], ['Neon', 4, 100], ['Xenon', 26, 350]], gi = 1, lg = -0.5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, G.map(function (g) { return g[0]; }), function (i) { gi = i; set(i); draw(); }); set(1); sld(ctr, 'ds4-g', 'Electrons per ion from the wall', -2, -0.3, 0.05, lg, '', function (v) { lg = v; draw(); }); var out = readout(q);
    function V(pd) { var g = G[gi], gm = Math.pow(10, lg), den = Math.log(g[1] * pd) - Math.log(Math.log(1 + 1 / gm)); return den > 0.05 ? g[2] * pd / den : Infinity; }
    function draw() {
      var gm = Math.pow(10, lg), g = G[gi], c = C(), S = newSVG(w, q, 260, 'Breakdown voltage against pressure times gap'), svg = S.svg, fs = S.fs, o = wide({ L: 58, R: S.W - 14, T: 14, B: 210, x0: -1, x1: 2, y0: 0, y1: 1500, xl: 'pressure × gap (torr·cm)', yl: 'breakdown voltage (V)', xt: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] }, S.W), ax = plotAxes(svg, c, fs, o);
      setVal(ctr, 'ds4-g', gm.toFixed(2));
      fplot(svg, ax, o, function (x) { return V(Math.pow(10, x)); }, { stroke: BLUE, 'stroke-width': 2.4 }, 500);
      var e = Math.E, pm = e * Math.log(1 + 1 / gm) / g[1], vm = g[2] * pm, vc = V(5);
      if (Math.log10(pm) > -1 && Math.log10(pm) < 2) dot(svg, ax.X(Math.log10(pm)), ax.Y(vm), 5, BLUE, c.surface);
      vline(svg, ax, o, Math.log10(5), AMBER); txt(svg, ax.X(Math.log10(5)) + 5, o.T + 12, 'plasma cell', { size: fs(9.5), fill: AMBER, anchor: 'start' });
      out.innerHTML = g[0] + ', with ' + gm.toFixed(2) + ' electrons per ion from the wall: the lowest breakdown voltage is <strong>' + Math.round(vm) + ' V</strong> at ' + p2(pm) + ' torr·cm.<br>A plasma cell (500 torr, 0.1 mm gap, so 5 torr·cm) needs <strong>' + (isFinite(vc) ? Math.round(vc) + ' V' : 'more than this chart shows') + '</strong>. More electrons from the wall lower the voltage.' + NOTE + 'Paschen’s law with textbook constants A and B. Real cells used neon with a few per cent of xenon and magnesium oxide walls, which give about 0.3 electrons per neon ion. Air has a γ of about 0.01.</span>';
    }
    live(draw);
  });

  /* Figure: memory */
  mk('fig-ds4-memory', function (q) {
    var Vs = 160, Vb = 230, Vw0 = 100, hist = [], pend = 0, w = div('', q), ctr = div('fig-controls', q); acts(ctr, ['Write (switch on)', 'Erase (switch off)', 'Next pulses'], function (i) { pend = i === 0 ? 1 : i === 1 ? -1 : 0; run(); }); var out = readout(q), wall = 0;
    function step() { var n = hist.length, s = n % 2 ? -1 : 1, Va = s * Vs, act = pend, fire = false, Vg; if (act === 1) { Va = s * (Vs + 120); pend = 0; } if (act === -1) { pend = 0; if (wall) { hist.push({ Va: Va, Vg: Va + wall, fire: true, act: -1 }); wall = 0; return; } } Vg = Va + wall; if (Math.abs(Vg) > Vb) { fire = true; wall = -s * Vw0; } hist.push({ Va: Va, Vg: Vg, fire: fire, act: act }); if (hist.length > 24) hist.shift(); }
    for (var k = 0; k < 24; k++) { if (k === 5) pend = 1; if (k === 16) pend = -1; step(); }
    function run() { var n0 = 0; motion(3, function (t) { var n = Math.floor(t / 0.5); while (n0 < n) { step(); n0++; } draw(); }); }
    function draw() {
      var c = C(), S = newSVG(w, q, 272, 'Applied voltage, voltage across the gas and flashes of one plasma cell'), svg = S.svg, fs = S.fs, o = { L: 54, R: S.W - 14, T: 14, B: 200, x0: 0, x1: 24, y0: -320, y1: 320, xl: '', yl: 'volts', xt: [], yt: [[-300, '−300'], [-150, '−150'], [0, '0'], [150, '150'], [300, '300']] }, ax = axes(svg, c, fs, o);
      hline(svg, ax, o, Vb, RED); hline(svg, ax, o, -Vb, RED); txt(svg, o.R - 4, ax.Y(Vb) - 4, 'breakdown', { size: fs(9), fill: RED, anchor: 'end' });
      hist.forEach(function (h, i) { var x0 = ax.X(i + 0.15), x1 = ax.X(i + 0.85); box(svg, x0, Math.min(ax.Y(0), ax.Y(h.Va)), x1 - x0, Math.abs(ax.Y(h.Va) - ax.Y(0)), c.muted, 0.35); line(svg, x0, ax.Y(h.Vg), x1, ax.Y(h.Vg), BLUE, 2.4); if (h.fire) txt(svg, (x0 + x1) / 2, h.Vg > 0 ? ax.Y(h.Vg) - 6 : ax.Y(h.Vg) + 16, '✸', { size: fs(15), fill: '#f59e0b' }); if (h.act) txt(svg, (x0 + x1) / 2, o.B + 16, h.act > 0 ? 'W' : 'E', { size: fs(10), weight: 700, fill: h.act > 0 ? GREEN : RED }); });
      legend(svg, [[c.muted, 'applied (same for every cell)'], [BLUE, 'across the gas'], ['#f59e0b', '✸ flash']], o.L + 8, o.B + 52, fs, c);
      var on = !!wall; out.innerHTML = 'The cell is now <strong>' + (on ? 'on' : 'off') + '</strong>. ' + (on ? 'Its wall charges add about ' + Vw0 + ' V to each ' + Vs + ' V pulse, so the gas sees ' + (Vs + Vw0) + ' V, above the breakdown of ' + Vb + ' V. It flashes at every pulse.' : 'The ' + Vs + ' V pulses alone stay below the breakdown voltage of ' + Vb + ' V. It stays dark.') + NOTE + 'W: a write pulse adds extra voltage once. E: an erase pulse makes a weak discharge that leaves no wall charge. Simplified voltages; real cells also had a separate address electrode.</span>';
    }
    live(draw);
  });

  /* Figure: chain */
  mk('fig-ds4-chain', function (q) {
    var uv = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Ultraviolet at 147 nm', 'at 173 nm'], function (i) { uv = i; set(i); draw(); }); set(0); var out = readout(q);
    function draw() {
      var lam = uv ? 173 : 147, st = lam / 550, steps = [['electricity in', 100], ['ultraviolet made', 7], ['ultraviolet reaching the phosphor', 5], ['visible light made', 5 * 0.85 * st], ['light leaving the screen', 5 * 0.85 * st * 0.6]], c = C(), S = newSVG(w, q, 230, 'Energy flow in a plasma cell'), svg = S.svg, fs = S.fs, x0 = S.W < 560 ? 150 : 230, x1 = S.W - 60, cols = [c.muted, PURPLE, PURPLE, GREEN, GREEN];
      steps.forEach(function (s, i) { var y = 14 + i * 42, X = function (v) { return x0 + (x1 - x0) * Math.sqrt(v / 100); }; txt(svg, x0 - 8, y + 18, s[0], { size: fs(9.5), fill: c.ink2, anchor: 'end' }); box(svg, x0, y, Math.max(2, X(s[1]) - x0), 26, cols[i], 0.8); txt(svg, X(s[1]) + 6, y + 18, p2(s[1]) + ' W', { size: fs(10), fill: c.ink, anchor: 'start' }); });
      out.innerHTML = 'Of 100 W of electricity, about <strong>' + p2(steps[4][1]) + ' W</strong> leaves the screen as light. The biggest losses are heating the gas and turning one ultraviolet photon of ' + lam + ' nm into one visible photon of about 550 nm, which keeps only ' + Math.round(100 * st) + '% of its energy.' + NOTE + 'Typical values from reviews of plasma physics, rounded. Bar lengths grow with the square root of the power so that small values remain visible. More xenon shifts the ultraviolet towards 173 nm.</span>';
    }
    live(draw);
  });

  /* Figure: sub */
  mk('fig-ds4-sub', function (q) {
    var L = 127, v = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds4-l', 'Level on the left', 0, 254, 1, L, '', function (x) { L = x; draw(); }); sld(ctr, 'ds4-v', 'Eye follows motion at', 0, 8, 1, v, 'px per frame', function (x) { v = x; draw(); }); var out = readout(q);
    var Wt = [1, 2, 4, 8, 16, 32, 64, 128];
    function times() { var t = [], s = 0; Wt.forEach(function (x) { t.push((s + x / 2 + 6) / (255 + 48)); s += x + 6; }); return t; }
    function draw() {
      var R = L + 1, c = C(), S = newSVG(w, q, 300, 'Subfields of a plasma frame and what a moving eye sees'), svg = S.svg, fs = S.fs, x0 = 50, x1 = S.W - 14, T = times(), s = 0;
      [[L, 'left', 20], [R, 'right', 52]].forEach(function (r) { txt(svg, x0 - 6, r[2] + 15, r[0], { size: fs(10), fill: c.ink2, anchor: 'end' }); s = 0; Wt.forEach(function (x, k) { var a = x0 + (x1 - x0) * (s + 6) / (255 + 48), b = x0 + (x1 - x0) * (s + 6 + x) / (255 + 48), on = (r[0] >> k) & 1; box(svg, a, r[2], Math.max(1, b - a), 22, on ? '#f59e0b' : c.raised, on ? 0.9 : 1, c.border); s += x + 6; }); });
      txt(svg, (x0 + x1) / 2, 92, 'one frame (1/60 s): subfields of 1, 2, 4 … 128 flashes', { size: fs(9.5), fill: c.muted });
      var o = { L: x0, R: x1, T: 112, B: 250, x0: -16, x1: 16, y0: 0, y1: 260, xl: 'position across the edge (pixels)', yl: 'light seen', xt: [[-16, '−16'], [-8, '−8'], [0, '0'], [8, '8'], [16, '16']], yt: [[0, '0'], [128, '128'], [255, '255']] }, ax = axes(svg, c, fs, o), P = [], x, k;
      for (x = -16; x <= 16; x += 0.25) { var sum = 0; for (k = 0; k < 8; k++) { var px = x + v * T[k], lev = px < 0 ? L : R; if ((lev >> k) & 1) sum += Wt[k]; } P.push([x, sum]); }
      poly(svg, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 });
      var mx = maxOf(P.map(function (p) { return p[1]; })), mn = Math.min.apply(null, P.map(function (p) { return p[1]; }));
      out.innerHTML = 'Left <strong>' + L + '</strong> = ' + Wt.filter(function (x, k) { return (L >> k) & 1; }).join(' + ') + (L ? '' : '0') + ', right <strong>' + R + '</strong> = ' + Wt.filter(function (x, k) { return (R >> k) & 1; }).join(' + ') + '.<br>' + (v === 0 ? 'A still eye sees a clean step from ' + L + ' to ' + R + '.' : 'An eye moving at ' + v + ' pixels per frame sees values from <strong>' + mn + '</strong> to <strong>' + mx + '</strong> near the edge' + (mx > R + 8 || mn < L - 8 ? ': a false contour.' : '.')) + NOTE + 'The eye adds up the flashes it meets along its path. Real panels used 10 to 12 subfields and other weights to make false contours smaller.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why did Bitzer and Slottow want a new kind of screen?', 'They needed one that remembered its picture', 'CRTs were too dim', 'They wanted colour', 'They wanted a thin TV', 'Refresh memory was very expensive in 1964.'],
    ['What makes a gas conduct suddenly?', 'Avalanches of electrons that keep themselves going', 'Heating to thousands of degrees', 'Light from outside', 'Magnets', 'Each electron frees more electrons.'],
    ['On what does Paschen’s breakdown voltage depend?', 'Pressure times gap', 'Only the gap', 'Only the temperature', 'The colour of the gas', 'At large and small pd it rises; it has a minimum.'],
    ['Why was magnesium oxide used in plasma cells?', 'It frees many electrons when ions hit it', 'It glows red', 'It is transparent to UV', 'It stores colour', 'It lowers the breakdown voltage.'],
    ['What gives a plasma cell its memory?', 'Charges collected on the glass walls', 'A transistor', 'A capacitor in the TV', 'A magnet', 'Wall charges help the next pulse.'],
    ['Where do the colours of a plasma TV come from?', 'Phosphors excited by ultraviolet from xenon', 'Coloured gases', 'Colour filters', 'Liquid crystals', 'Like a fluorescent lamp.'],
    ['Roughly what share of the electricity left a plasma screen as light?', 'About one per cent', 'About half', 'About 20 per cent', 'All of it', 'Most energy heats the gas.'],
    ['How did a plasma cell show grey?', 'By flashing in chosen subfields', 'By glowing at half strength', 'With a grey filter', 'With smaller cells', 'Weights 1, 2, 4 … 128.'],
    ['Which subfields make level 200?', '128, 64 and 8', '100 and 100', '128 and 72', '200 only', '200 = 128 + 64 + 8.'],
    ['Why did plasma lose to LCD?', 'Power, weight and cost', 'Worse viewing angles', 'Too slow for motion', 'No colour', 'Picture quality was not the reason.']
  ]);
