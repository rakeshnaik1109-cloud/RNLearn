  var ERAS = [{ name: 'Theory', color: '#2563eb' }, { name: 'Thin layers', color: '#d97706' }, { name: 'Crystals', color: '#0d9488' }];
  var EVENTS = [
    { year: '1928', icon: '⚛️', era: 0, sec: 1, title: 'Dirac', text: 'Paul Dirac’s equation joins spin and relativity.' },
    { year: '2005', icon: '📝', era: 0, sec: 1, title: 'Kane and Mele', text: 'A new kind of insulator is predicted.' },
    { year: '2006', icon: '🥪', era: 0, sec: 4, title: 'The recipe', text: 'Bernevig, Hughes and Zhang propose mercury telluride.' },
    { year: '2007', icon: '📈', era: 1, sec: 5, title: 'Würzburg', text: 'The conductance stays at two units in the gap.' },
    { year: '2008', icon: '💎', era: 2, sec: 6, title: 'The surface', text: 'In Princeton the cone is seen on a crystal of bismuth and antimony.' },
    { year: '2009', icon: '🧊', era: 2, sec: 6, title: 'One simple cone', text: 'Bismuth selenide becomes the model crystal.' },
    { year: '2019', icon: '🗂️', era: 2, sec: 7, title: 'Catalogues', text: 'Computers search tens of thousands of crystals.' }
  ];
/* figures */
  /* Figure: lanes */
  mk('fig-tp6-lanes', function (q) {
    var L = 8, k = 0, mg = 0, sd = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Topological edge', 'Ordinary wire'], function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp6-L', 'Impurities on the way', 0, 20, 1, L, '', function (v) { L = v; draw(); }); sld(ctr, 'tp6-m', 'Of these magnetic', 0, 20, 1, mg, '', function (v) { mg = v; draw(); }); acts(ctr, ['Other electrons'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Electrons on their way past impurities'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 30, 780), x0 = (S.W - W) / 2, r = warm(sd * 11), m = Math.min(mg, L), X = function (i) { return x0 + 40 + (W - 80) * (i + 0.5) / Math.max(1, L); }, mag = [], i, n; for (i = 0; i < L; i++) mag.push(0); for (i = 0; i < m; i++) mag[Math.floor((i + 0.5) * L / m)] = 1; var back = function (i) { return k ? 0.3 : mag[i] ? 0.3 : 0; }; for (i = 0; i < L; i++) { box(svg, X(i) - 6, 30, 12, 160, mag[i] ? RED : c.muted, 0.18); txt(svg, X(i), 22, mag[i] ? '⇅' : '•', { size: fs(14), fill: mag[i] ? RED : c.ink2, weight: 700 }); } var T = 0, RR = 0; for (n = 0; n < 9; n++) { var y = 40 + 18 * n, x = x0, dir = 1, pos = -1, P = [[x0, y]], g = 0, seg = 0; while (g++ < 400) { var nx = pos + dir; if (nx < 0) { P.push([x0, y + seg * 1.5]); break; } if (nx >= L) { P.push([x0 + W, y + seg * 1.5]); break; } pos = nx; if (r() < back(pos)) { P.push([X(pos), y + seg * 1.5]); seg = (seg + 1) % 6; P.push([X(pos), y + seg * 1.5]); dir = -dir; } else if (false) { } } var ok = dir > 0; if (ok) T++; polyline(svg, P, { stroke: ok ? (k ? GREEN : BLUE) : RED, 'stroke-width': 1.8, 'stroke-opacity': 0.85 }); var e = P[P.length - 1]; arrow(svg, e[0] - 8 * dir, e[1], e[0], e[1], ok ? (k ? GREEN : BLUE) : RED, 1.8, 9); } var z = 0; for (i = 0; i < L; i++) { var b = back(i); z += b / (1 - b); } var tr = 1 / (1 + z); if (!k) { txt(svg, x0 + W / 2, 216, 'to the right: spin ↑    to the left: spin ↓', { size: fs(11), fill: c.ink2 }); }
      out.innerHTML = '<strong>' + T + ' of 9</strong> electrons shown get through. On average it is ' + pct(tr, 0) + '.<br>' + (k ? 'In the ordinary wire every impurity can throw an electron back.' : m ? 'Magnetic impurities can flip the spin, and then the electron can turn round.' : 'To turn round, the spin would have to flip. None of these impurities can do that.') + NOTE + 'Each impurity that can throw back does so in 30% of cases. Counted like balls: as waves, electrons in a long ordinary wire would fare even worse.</span>';
    }
    live(draw);
  });

  /* Figure: well */
  mk('fig-tp6-well', function (q) {
    var d = 75, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp6-d', 'Thickness of the layer', 40, 90, 1, d, '', function (v) { d = v; draw(); }); var out = readout(q); function M(t) { return -10 * (t - 6.3) * (t < 6.3 ? 1.5 : 1); }
    function draw() {
      var t = d / 10, m = M(t), c = C(), D = duo(w, q, 280, 'Order of the bands against thickness and the bands themselves'), S = D.S, svg = S.svg, fs = S.fs, ax = axes(svg, c, fs, lim(D.a, { x0: 4, x1: 9, y0: -45, y1: 45, xt: niceTicks(4, 9, 5), yt: niceTicks(-40, 40, 4), xl: 'thickness, nm', yl: 'energy, meV' })); fplot(svg, ax, D.a, function (x) { return M(x); }, { stroke: BLUE, 'stroke-width': 2.8 }); fplot(svg, ax, D.a, function (x) { return -M(x); }, { stroke: RED, 'stroke-width': 2.8 }); box(svg, ax.X(6.3), D.a.T, D.a.R - ax.X(6.3), D.a.B - D.a.T, GREEN, 0.08); vline(svg, ax, D.a, 6.3, GREEN); vline(svg, ax, D.a, t, c.muted); dot(svg, ax.X(t), ax.Y(m), 6, BLUE, c.surface); dot(svg, ax.X(t), ax.Y(-m), 6, RED, c.surface);
      setVal(ctr, 'tp6-d', t.toFixed(1) + ' nm'); var a2 = axes(svg, c, fs, lim(D.b, { x0: -1, x1: 1, y0: -90, y1: 90, xt: [[0, '0']], yt: niceTicks(-80, 80, 4), xl: 'momentum along the edge', yl: 'energy, meV' })), g = clipO(svg, D.b), A = 75, B = 55, i, P; [1, -1].forEach(function (s) { P = []; for (i = -60; i <= 60; i++) { var k = i / 60, e = m + B * k * k * (1), E = Math.sqrt(e * e + A * A * k * k), mix = s > 0 ? (1 + e / E) / 2 : (1 - e / E) / 2; if (!(E > 0)) mix = 0.5; P.push([k, s * E, mix]); } for (i = 0; i < P.length - 1; i++) line(g, a2.X(P[i][0]), a2.Y(P[i][1]), a2.X(P[i + 1][0]), a2.Y(P[i + 1][1]), rgbmix([220, 38, 38], [37, 99, 235], P[i][2]), 3.4); }); if (t > 6.3) { var kx = Math.min(0.9, Math.sqrt(Math.abs(m) / B)); [1, -1].forEach(function (s) { line(g, a2.X(-kx), a2.Y(-s * A * kx * 0.92), a2.X(kx), a2.Y(s * A * kx * 0.92), GREEN, 2.6, '6 4'); }); txt(svg, a2.X(0.1), a2.Y(-4) + 16, '↑↓', { size: fs(13), fill: GREEN, weight: 700, anchor: 'start' }); }
      out.innerHTML = t.toFixed(1) + ' nm: gap <strong>' + (2 * Math.abs(m)).toFixed(0) + ' meV</strong>. ' + (t < 6.3 ? 'The normal order: an ordinary insulator.' : t === 6.3 ? 'The critical thickness: the gap is closed.' : 'The order is <strong>inverted</strong>. At the edge there are two lanes (green), one for each spin.') + NOTE + 'Blue and red: the two kinds of orbital. On the right the colour shows what the band is made of. The course is right, the numbers only roughly.</span>';
    }
    live(draw);
  });

  /* Figure: gate */
  mk('fig-tp6-gate', function (q) {
    var d = 73, L = 1, g0 = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp6-gd', 'Thickness', 50, 90, 1, d, '', function (v) { d = v; draw(); }); sld(ctr, 'tp6-gL', 'Length of the strip', 0, 20, 1, L, '', function (v) { L = v; draw(); }); sld(ctr, 'tp6-gv', 'Gate voltage', -100, 100, 1, g0, '', function (v) { g0 = v; draw(); }); var out = readout(q);
    function G(v, t, l) { var gap = t < 6.3 ? (6.3 - t) * 0.16 + 0.03 : (t - 6.3) * 0.16 + 0.03, x = Math.max(0, Math.abs(v) - gap), bulk = 26 * x / (1 + l * 0.35) * (v > 0 ? 1.3 : 0.8), ed = t > 6.3 ? 2 / (1 + Math.max(0, l - 1) / 2.8) : 0; return Math.min(14, bulk + (ed || 0.02)); }
    function draw() {
      var t = d / 10, l = Math.max(0.5, L), c = C(), S = newSVG(w, q, 280, 'Conductance against gate voltage'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 16, B: 232, x0: -1, x1: 1, y0: 0, y1: 8, xl: 'gate voltage (holes ← gap → electrons)', yl: 'conductance, e²/h' }, S.W, 720, 54), ax = axes(svg, c, fs, ext(o, { xt: [[0, 'gap']], yt: niceTicks(0, 8, 4) })), g = clipO(svg, o); setVal(ctr, 'tp6-gd', t.toFixed(1) + ' nm'); setVal(ctr, 'tp6-gL', l + ' µm'); setVal(ctr, 'tp6-gv', num(g0 / 100, 2)); hline(svg, ax, o, 2, GREEN); txt(svg, o.R - 4, ax.Y(2) - 6, '2 lanes', { size: fs(10.5), fill: GREEN, anchor: 'end', weight: 700 }); fplot(g, ax, o, function (v) { return G(v, 5.5, l); }, { stroke: c.muted, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, 300); fplot(g, ax, o, function (v) { return G(v, t, l); }, { stroke: t > 6.3 ? RED : BLUE, 'stroke-width': 2.8 }, 300); var y = G(g0 / 100, t, l); dot(g, ax.X(g0 / 100), ax.Y(Math.min(y, 8)), 7, AMBER, c.surface); var m = G(0, t, l);
      out.innerHTML = 'In the gap the conductance is <strong>' + m.toFixed(2) + ' e²/h</strong>, a resistance of ' + (m < 0.1 ? 'more than a million' : whole(25813 / m)) + ' Ω.<br>' + (t <= 6.3 ? 'The thin layer insulates.' : l <= 1 ? 'Two lanes, whatever the width: a topological insulator.' : 'The longer the strip, the more often an electron does turn round after all.') + NOTE + 'A model curve that follows the pattern of the measurements of 2007. Dashed: a thin layer of 5.5 nm.</span>';
    }
    live(draw);
  });

  /* Figure: cone */
  mk('fig-tp6-cone', function (q) {
    var f = 45, m = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp6-f', 'Filling level', -100, 100, 1, f, '', function (v) { f = v; draw(); }); sld(ctr, 'tp6-mg', 'Magnet', 0, 100, 1, m, '%', function (v) { m = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), D = duo(w, q, 280, 'Cone of surface electrons and their spins'), S = D.S, svg = S.svg, fs = S.fs, M = m / 100 * 0.35, F = f / 100, E = function (k) { return Math.sqrt(k * k + M * M); }, ax = axes(svg, c, fs, lim(D.a, { x0: -1.1, x1: 1.1, y0: -1.1, y1: 1.1, xt: [[0, '0']], yt: [[0, '0']], xl: 'momentum', yl: 'energy' })), g = clipO(svg, D.a), i, U = [], V = []; for (i = -55; i <= 55; i++) { U.push([ax.X(i / 50), ax.Y(E(i / 50))]); V.push([ax.X(i / 50), ax.Y(-E(i / 50))]); } var fl = []; if (F > M) { var k = Math.sqrt(F * F - M * M); for (i = -40; i <= 40; i++) fl.push([ax.X(k * i / 40), ax.Y(E(k * i / 40))]); shape(g, fl, { fill: AMBER, 'fill-opacity': 0.35 }); } var fv = []; for (i = -55; i <= 55; i++) fv.push([ax.X(i / 50), ax.Y(Math.min(F, -E(i / 50)))]); shape(g, fv.concat([[ax.X(1.1), ax.Y(-1.1)], [ax.X(-1.1), ax.Y(-1.1)]]), { fill: AMBER, 'fill-opacity': 0.35 }); polyline(g, U, { stroke: PURPLE, 'stroke-width': 3 }); polyline(g, V, { stroke: PURPLE, 'stroke-width': 3 }); hline(svg, ax, D.a, F, RED);
      var b = D.b, cx = (b.L + b.R) / 2, cy = (b.T + b.B) / 2 + 6, R0 = Math.min((b.R - b.L) / 2, (b.B - b.T) / 2) - 2, K = Math.abs(F) > M ? Math.sqrt(F * F - M * M) : 0, tz = K ? M / Math.abs(F) : 1; line(svg, cx - R0, cy, cx + R0, cy, c.border, 1); line(svg, cx, cy - R0, cx, cy + R0, c.border, 1); if (K > 0.03) { var R = R0 * Math.min(0.8, 0.25 + 0.6 * K); el('circle', { cx: cx, cy: cy, r: R, fill: F > 0 ? AMBER : 'none', 'fill-opacity': 0.15, stroke: PURPLE, 'stroke-width': 2.4 }, svg); for (i = 0; i < 12; i++) { var a = i * Math.PI / 6, s = (F > 0 ? 1 : -1), px = cx + (R + 12) * Math.cos(a), py = cy - (R + 12) * Math.sin(a), l = 10 * Math.sqrt(1 - tz * tz), dx = Math.sin(a) * l * s, dy = Math.cos(a) * l * s; arrow(svg, px - dx, py - dy, px + dx, py + dy, RED, 2.2, 8); } } txt(svg, cx, b.B + 30, 'momenta at the filling level, with spins', { size: fs(10), fill: c.muted });
      out.innerHTML = K ? 'The spins (red) ' + (tz > 0.15 ? 'tilt out of the plane by ' + deg(Math.asin(tz)).toFixed(0) + '°' : 'stand <strong>across</strong> the direction of motion') + '. An electron opposite has the opposite spin.' : '<strong>The level lies in the gap.</strong> The surface insulates. Only at its rim does a lane remain, as in Part 5.'; out.innerHTML += '<br>' + (M ? 'The magnet has opened a gap of ' + (2 * M).toFixed(2) + ' units.' : 'Without a magnet the cone cannot be opened.') + NOTE + 'Left: a cut through the cone. Amber: filled states. Right: seen from above.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is a topological insulator?', 'It insulates inside and conducts at the edge', 'It conducts inside and insulates outside', 'A superconductor', 'A plastic film', 'The conducting skin cannot be removed.'],
    ['What replaces the magnet?', 'Spin–orbit coupling', 'Heat', 'Pressure', 'Light', 'It is strong in heavy atoms.'],
    ['What is tied together at the edge?', 'Direction and spin', 'Charge and mass', 'Energy and colour', 'Nothing', 'Right: spin up, left: spin down.'],
    ['Which impurity can turn an electron round?', 'A magnetic one', 'Any', 'A large one', 'None at all', 'It can flip the spin.'],
    ['What does an inverted gap mean?', 'Two bands have exchanged their order', 'There is no gap', 'The crystal is upside down', 'The gap is very large', 'Mercury telluride is an example.'],
    ['From what thickness is the layer topological?', '6.3 nanometres', '6.3 millimetres', '1 nanometre', '1 micrometre', 'Below that the walls win.'],
    ['What was measured in Würzburg in the gap?', 'A conductance of 2e²/h', 'Zero', 'An infinite conductance', 'Light', 'One unit for each lane.'],
    ['How do you know the current does not flow inside?', 'The width of the strip does not matter', 'The inside is hot', 'The inside is empty', 'You can see it', 'An interior current would grow with the width.'],
    ['What does the energy look like on the surface of bismuth selenide?', 'Like a cone', 'Like a ball', 'Like a staircase', 'Like a flat plate', 'The electrons act as if they had no mass.'],
    ['What opens a gap in the cone?', 'A magnet', 'Dust', 'Scratches', 'Water', 'It breaks the symmetry that protects the crossing.']
  ]);
