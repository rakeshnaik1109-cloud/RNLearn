  var ERAS = [{ name: 'Geometry', color: '#d97706' }, { name: 'Theory', color: '#7c3aed' }, { name: 'Tests', color: '#0d9488' }];
  var EVENTS = [
    { year: '1854', icon: '🎓', era: 0, sec: 1, title: 'A lecture in Göttingen', text: 'Bernhard Riemann describes curved spaces with any number of dimensions.' },
    { year: '1859', icon: '☿️', era: 2, sec: 6, title: 'Mercury is off', text: 'Urbain Le Verrier finds a turning of the orbit that nobody can explain.' },
    { year: '1912', icon: '🤝', era: 1, sec: 5, title: 'Help from a friend', text: 'Marcel Grossmann shows Einstein Riemann’s mathematics.' },
    { year: '1915', icon: '📜', era: 1, sec: 5, title: 'The field equations', text: 'On 25 November Albert Einstein presents his theory of gravity.' },
    { year: '1922', icon: '🎈', era: 1, sec: 8, title: 'A universe that moves', text: 'Alexander Friedmann finds expanding worlds in the equations.' },
    { year: '1979', icon: '👯', era: 2, sec: 7, title: 'A quasar seen twice', text: 'Dennis Walsh and colleagues find the first gravitational lens.' },
    { year: '2020', icon: '⭐', era: 2, sec: 6, title: 'The dance of S2', text: 'The orbit of a star around the centre of our galaxy turns as predicted.' }
  ];
/* figures */
  /* Figure: triangles on a sphere */
  mk('fig-rl8-triangle', function (q) {
    var a = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl8-a', 'Side of the triangle', 2, 110, 1, a, '°', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 270, [1, 1]), S = newSVG(w, q, pn.H, 'An equilateral triangle on a globe and the sum of its angles'), svg = S.svg, fs = S.fs, p = pn.P[0], R = 122, cx = p.x + p.w / 2, cy = p.y + 134, s = rad(a), A = Math.acos(Math.cos(s) / (1 + Math.cos(s))), rh = Math.asin(Math.min(1, 2 / Math.sqrt(3) * Math.sin(s / 2))), tilt = 0.35, i, j, V = [];
      function pr(v) { var y = v[1] * Math.cos(tilt) - v[2] * Math.sin(tilt), z = v[1] * Math.sin(tilt) + v[2] * Math.cos(tilt); return [cx + R * v[0], cy - R * y, z]; } dot(svg, cx, cy, R, BLUE, c.muted).setAttribute('fill-opacity', 0.12); function curve(P, col, wd) { var run = []; P.forEach(function (v) { var u = pr(v); if (u[2] > 0) run.push(u); else { if (run.length > 1) polyline(svg, run, { stroke: col, 'stroke-width': wd }); run = []; } }); if (run.length > 1) polyline(svg, run, { stroke: col, 'stroke-width': wd }); } for (i = -2; i <= 2; i++) { var la = i * Math.PI / 6, P = []; for (j = 0; j <= 90; j++) { var o = 2 * Math.PI * j / 90; P.push([Math.cos(la) * Math.sin(o), Math.sin(la), Math.cos(la) * Math.cos(o)]); } curve(P, c.border, 1); } for (i = 0; i < 6; i++) { var lo = i * Math.PI / 6, P2 = []; for (j = 0; j <= 90; j++) { var t = 2 * Math.PI * j / 90; P2.push([Math.cos(t) * Math.sin(lo), Math.sin(t), Math.cos(t) * Math.cos(lo)]); } curve(P2, c.border, 1); }
      // corners around the point facing the reader
      function tl(v) { return [v[0], v[1] * Math.cos(tilt) + v[2] * Math.sin(tilt), -v[1] * Math.sin(tilt) + v[2] * Math.cos(tilt)]; } for (i = 0; i < 3; i++) { var ph = Math.PI / 2 + i * 2 * Math.PI / 3; V.push([Math.sin(rh) * Math.cos(ph), Math.sin(rh) * Math.sin(ph), Math.cos(rh)]); } var F = []; for (i = 0; i < 3; i++) { var a1 = V[i], b1 = V[(i + 1) % 3]; for (j = 0; j < 30; j++) { var f = j / 30, k1 = Math.sin((1 - f) * s) / Math.sin(s), k2 = Math.sin(f * s) / Math.sin(s), v = [0, 1, 2].map(function (m) { return k1 * a1[m] + k2 * b1[m]; }); F.push([cx + R * v[0], cy - R * v[1]]); } } shape(svg, F, { fill: RED, 'fill-opacity': 0.22, stroke: RED, 'stroke-width': 2.6 }); V.forEach(function (v) { dot(svg, cx + R * v[0], cy - R * v[1], 4.5, RED, c.surface); });
      var o1 = ext(pn.P[1], { x0: 0, x1: 110, y0: 160, y1: 420, xl: 'side (degrees)', yl: 'sum of the angles' }), ax = axes(svg, c, fs, ext(o1, { xt: niceTicks(0, 110, 5), yt: [[180, '180°'], [240, '240°'], [300, '300°'], [360, '360°'], [420, '420°']] })); hline(svg, ax, o1, 180, c.muted); fplot(svg, ax, o1, function (x) { var y = rad(Math.max(0.5, x)); return 3 * deg(Math.acos(Math.cos(y) / (1 + Math.cos(y)))); }, { stroke: RED, 'stroke-width': 3 }); var sum = 3 * deg(A); dot(svg, ax.X(a), ax.Y(sum), 6, RED, c.surface);
      out.innerHTML = 'On the Earth this side would be <strong>' + sig2(a * 111.2) + ' km</strong> long. Each angle measures ' + num(deg(A), a < 10 ? 2 : 1) + '°, together <strong>' + num(sum, a < 10 ? 2 : 1) + '°</strong>, which is ' + num(sum - 180, a < 10 ? 2 : 1) + '° more than on a flat sheet. ' + (a < 8 ? 'An ant would hardly notice.' : a === 90 ? 'Three right angles.' : 'The excess grows with the area.') + NOTE + 'Sides: pieces of great circles, the straightest paths on the globe.</span>';
    }
    live(draw);
  });

  /* Figure: ball and bullet */
  mk('fig-rl8-throw', function (q) {
    var v = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl8-v', 'Forward speed', 5, 60, 1, v, ' m/s', function (x) { v = x; draw(); }); var out = readout(q), g = 9.81, D = 10;
    function draw() {
      var T = D / v, h = g * T * T / 8, c = C(), pn = panes(q, 2, 260, [1, 1]), S = newSVG(w, q, pn.H, 'A throw drawn over distance and over time'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 10, y0: 0, y1: 5.2, xl: 'distance (m)', yl: 'height (m)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 10, 5), yt: niceTicks(0, 5, 5) })), r = ext(pn.P[1], { x0: -1, x1: 1, y0: -5, y1: 0.2, xl: 'time before and after the top (s)', yl: 'height below the top (m)' }), a2 = axes(svg, c, fs, ext(r, { xt: niceTicks(-1, 1, 4), yt: niceTicks(-5, 0, 5) })); [5, 7, 10, 20, 60].forEach(function (u) { var t = D / u; fplot(svg, ax, o, function (x) { return g / 2 * x / u * (t - x / u); }, { stroke: c.faint, 'stroke-width': 1.3 }); }); fplot(svg, ax, o, function (x) { return g / 2 * x / v * (T - x / v); }, { stroke: RED, 'stroke-width': 3 }); fplot(svg, a2, r, function (x) { return -g / 2 * x * x; }, { stroke: c.faint, 'stroke-width': 7 }); fplot(svg, a2, r, function (x) { return Math.abs(x) <= T / 2 ? -g / 2 * x * x : NaN; }, { stroke: RED, 'stroke-width': 3 }, 600); dot(svg, ax.X(5), ax.Y(h), 5, RED, c.surface); dot(svg, a2.X(0), a2.Y(0), 5, RED, c.surface);
      out.innerHTML = 'To a friend 10 m away, at ' + v + ' m/s: ' + num(T, 2) + ' s, ' + (h < 1 ? num(h * 100, 0) + ' cm' : num(h, 1) + ' m') + ' high. In space the arc has a radius of <strong>' + sig2(v * v / g) + ' m</strong> at the top, and it depends on the speed. Over time <strong>every</strong> throw is a piece of the same curve. In true proportion, with one second as long as 300,000 km, its radius is <strong>0.97 light years</strong>.' + NOTE + 'Without air resistance. Grey: throws with other speeds. In the second picture they all lie on the grey band.</span>';
    }
    live(draw);
  });

  /* Figure: precession */
  mk('fig-rl8-rosette', function (q) {
    var Q = [['Mercury', 0.2056, 0.1035, 0.24085, 0], ['Earth', 0.0167, 0.0384, 1, 0], ['Star S2', 0.884, 726, 16.05, 1], ['Pulsar in a pair', 0.617, 13.44, 7.752 / 24 / 365.25, 2]], k = 0, n = 5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'rl8-n', 'Orbits drawn', 1, 12, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var e = Q[k][1], adv = 0.26, c = C(), S = newSVG(w, q, 320, 'An elliptical orbit that turns a little each time'), svg = S.svg, fs = S.fs, W = S.W, cx = W / 2, cy = 160, R = 148 / (1 + e), i, j; for (i = 0; i < n; i++) { var P = [], f = (i + 1) / n; for (j = 0; j <= 160; j++) { var u = 2 * Math.PI * j / 160, r = R * (1 - e * e) / (1 + e * Math.cos(u)), th = u + adv * (i + j / 160); P.push([cx + r * Math.cos(th), cy - r * Math.sin(th)]); } polyline(svg, P, { stroke: i === n - 1 ? RED : BLUE, 'stroke-width': i === n - 1 ? 2.6 : 1.4, 'stroke-opacity': 0.3 + 0.7 * f }); var ap = R * (1 - e), t0 = adv * (i + 0); dot(svg, cx + ap * Math.cos(t0), cy - ap * Math.sin(t0), 3, i === n - 1 ? RED : BLUE); } dot(svg, cx, cy, k === 2 ? 6 : 9, k === 2 ? c.ink : AMBER, c.surface);
      var d = Q[k][2], yr = Q[k][3], cen = d * 100 / yr, turn = 360 * 3600 / d * yr; out.innerHTML = '<strong>' + Q[k][0] + '</strong>: each orbit turns the ellipse by <strong>' + (d > 60 ? num(d / 60, 1) + ' arc minutes' : num(d, d < 1 ? 3 : 1) + ' arc seconds') + '</strong>. ' + (k === 3 ? 'It takes only 7.75 hours per orbit, which makes <strong>4.2 degrees per year</strong>.' : k === 2 ? 'One orbit takes 16 years.' : 'That makes <strong>' + num(cen, 1) + ' arc seconds per century</strong>.') + ' A full turn takes ' + (turn < 1000 ? num(turn, 0) : sig2(turn)) + ' years.' + NOTE + 'Only the part that comes from curved spacetime. In the drawing each orbit turns by 15 degrees, far too much. Dots: the points nearest the centre.' + (k === 3 ? ' This is the pulsar of Hulse and Taylor, which returns in Part 10.' : '') + '</span>';
    }
    live(draw);
  });

  /* Figure: gravitational lens */
  mk('fig-rl8-lens', function (q) {
    var d = 0.6, l = 12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl8-d', 'Galaxy behind: shifted by', 0, 4, 0.1, d, '″', function (x) { d = x; draw(); }); sld(ctr, 'rl8-m', 'Mass in front: 10 to the … Suns', 10.5, 12.6, 0.05, l, '', function (x) { l = x; draw(); }); var out = readout(q);
    function gal(x, y) { var c1 = Math.cos(0.6), s1 = Math.sin(0.6), u = x * c1 + y * s1, v = (-x * s1 + y * c1) / 0.62, r = Math.sqrt(u * u + v * v), a = Math.atan2(v, u), arm = 1 + 0.55 * Math.cos(2 * a - 7 * Math.log(r + 0.12)); return Math.exp(-r / 0.32) * arm; }
    function draw() {
      var tE = 2 * Math.sqrt(Math.pow(10, l - 12)), c = C(), wd = w.clientWidth || 700, n2 = wd >= 560, sz = n2 ? 290 : Math.min(290, wd - 20), S = newSVG(w, q, n2 ? sz + 34 : 2 * sz + 62, 'A background galaxy without and with a lens in front'), svg = S.svg, fs = S.fs, W = S.W, F = 5.5, N = 190; [[0, 'without the lens'], [1, 'with the lens']].forEach(function (p, i) { var x0 = n2 ? W / 2 + (i ? 14 : -sz - 14) : (W - sz) / 2, y0 = 24 + (n2 ? 0 : i * (sz + 34)); txt(svg, x0 + sz / 2, y0 - 8, p[1], { size: fs(11), fill: c.ink2, weight: 700 }); raster(svg, x0, y0, sz, sz, N, N, function (a, b) { var x = (a + 0.5) / N * 2 * F - F, y = F - (b + 0.5) / N * 2 * F, r2 = x * x + y * y + 1e-6, f = i ? 1 - tE * tE / r2 : 1, g = Math.min(1, 1.15 * gal(x * f - d, y * f)), L = i ? 0.85 * Math.exp(-Math.sqrt(r2) / 0.28) : 0; return [Math.min(255, 11 + 150 * g + 255 * L), Math.min(255, 16 + 195 * g + 190 * L), Math.min(255, 32 + 223 * g + 90 * L)]; }); if (i) el('circle', { cx: x0 + sz / 2, cy: y0 + sz / 2, r: tE / F * sz / 2, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-dasharray': '3 5' }, svg); });
      var y = d / tE, mu = y < 0.02 ? 0 : (y * y + 2) / (y * Math.sqrt(y * y + 4)); out.innerHTML = 'The ring for this mass has a radius of <strong>' + num(tE, 1) + ' arc seconds</strong>. ' + (d < 0.05 ? 'Everything lies exactly in line: a complete <strong>Einstein ring</strong>.' : 'One image appears ' + num((d + Math.sqrt(d * d + 4 * tE * tE)) / 2, 1) + '″ on one side of the lens, a second one ' + num((Math.sqrt(d * d + 4 * tE * tE) - d) / 2, 1) + '″ on the other. Together the centre of the galaxy appears <strong>' + num(mu, 1) + ' times</strong> as bright.') + NOTE + 'Invented galaxy, all the mass of the lens at one point. Distances assumed: 3 billion light years to the lens, twice as far to the galaxy behind. Real lenses are spread out and often make four images.</span>';
    }
    live(draw);
  });

  quiz([
    ['How does an ant notice that its world is curved?', 'It measures the angles of a large triangle', 'It flies up', 'It weighs itself', 'Not at all', 'On a sphere they add up to more than 180 degrees.'],
    ['What is a geodesic?', 'The straightest possible path', 'A stone with crystals', 'A curved mirror', 'A line of equal height', 'On the globe: a great circle.'],
    ['What is gravity according to Einstein?', 'Curvature of spacetime', 'A pull through empty space', 'A pressure of the ether', 'A kind of magnetism', 'Matter tells it how to curve.'],
    ['How large is the radius of a throw in spacetime?', 'About a light year', 'About a metre', 'About a kilometre', 'About the size of the Earth', 'c²/g, whatever the throw.'],
    ['Who is pushed off the straight path?', 'You, sitting in your chair', 'A falling apple', 'The Moon', 'A satellite', 'What falls runs straight.'],
    ['Which mathematics did Grossmann show to Einstein?', 'That of Riemann', 'That of Euclid', 'That of Pascal', 'That of Fermat', 'It describes curved spaces of any dimension.'],
    ['How much was unexplained in the orbit of Mercury?', '43 arc seconds per century', '43 degrees per year', '1.75 arc seconds', 'A whole turn', 'Le Verrier suspected a planet Vulcan.'],
    ['What does one see when a galaxy lies exactly behind another?', 'A ring', 'Nothing', 'A cross-section', 'A shadow', 'An Einstein ring.'],
    ['What did Alexander Friedmann find in the equations?', 'The universe can expand', 'The Earth is flat', 'Light stands still', 'Time runs backwards', 'In 1922. Einstein first thought it was a mistake.'],
    ['What is wrong with the picture of the rubber sheet?', 'It leaves out time and needs gravity to work', 'It is too large', 'Rubber is too soft', 'Nothing at all', 'For ordinary falling the curvature of time matters most.']
  ]);
