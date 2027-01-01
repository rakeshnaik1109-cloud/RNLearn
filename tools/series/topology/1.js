  var ERAS = [{ name: 'Mathematics', color: '#2563eb' }, { name: 'Physics', color: '#7c3aed' }, { name: 'Today', color: '#0d9488' }];
  var EVENTS = [
    { year: '1736', icon: '🌉', era: 0, sec: 1, title: 'Seven bridges', text: 'Euler shows that only the connections count, not the distances.' },
    { year: '1750s', icon: '🧊', era: 0, sec: 4, title: 'Corners, edges, faces', text: 'Euler’s sum is 2 for every solid without a hole.' },
    { year: '1895', icon: '🍩', era: 0, sec: 5, title: 'Analysis situs', text: 'Henri Poincaré makes topology a subject of its own.' },
    { year: '1912', icon: '🦔', era: 0, sec: 5, title: 'The hedgehog', text: 'Brouwer publishes his proof that a ball cannot be combed.' },
    { year: '1973', icon: '🌀', era: 1, sec: 6, title: 'Melting by whirls', text: 'Kosterlitz and Thouless describe a new kind of phase transition.' },
    { year: '1980', icon: '🪜', era: 1, sec: 7, title: 'An exact staircase', text: 'The quantum Hall effect brings topology into the laboratory (Part 3).' },
    { year: '2016', icon: '🏅', era: 2, sec: 6, title: 'A Nobel Prize with a pretzel', text: 'The committee explains the prize with a bun, a bagel and a pretzel.' }
  ];
/* figures */
  /* Figure: wind */
  mk('fig-tp1-wind', function (q) {
    var k = 0, px = 30, py = 0, wob = 35, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Once round', 'Twice round', 'Figure of eight', 'Five loops'], function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp1-x', 'Post, sideways', -100, 100, 1, px, '', function (v) { px = v; draw(); }); sld(ctr, 'tp1-y', 'Post, up', -100, 100, 1, py, '', function (v) { py = v; draw(); }); sld(ctr, 'tp1-b', 'Bend the loop', 0, 100, 1, wob, '%', function (v) { wob = v; draw(); }); var out = readout(q);
    function at(t) { var a = 2 * Math.PI * t, b = wob / 100, r = 1 + 0.22 * b * Math.sin(3 * a + 1) + 0.13 * b * Math.cos(5 * a); if (k === 0) return [78 * r * Math.cos(a), 78 * r * Math.sin(a)]; if (k === 1) return [(62 + 26 * Math.cos(a)) * r * Math.cos(2 * a), (62 + 26 * Math.cos(a)) * r * Math.sin(2 * a)]; if (k === 2) return [88 * Math.sin(a) * r, 80 * Math.sin(2 * a) * r]; return [(40 * Math.cos(a) + 48 * Math.cos(-4 * a)) * (1 + 0.12 * b * Math.sin(2 * a)), (40 * Math.sin(a) + 48 * Math.sin(-4 * a)) * (1 + 0.12 * b * Math.cos(3 * a))]; }
    function draw() {
      var D = duo(w, q, 270, 'A loop round a post and the angle along it'), S = D.S, svg = S.svg, c = C(), fs = S.fs, o = D.a, cx = (o.L + o.R) / 2 - 16, cy = (o.T + o.B) / 2 + 8, s = Math.min((o.R - o.L) / 2, (o.B - o.T) / 2 + 6) / 105, P = [], A = [], n = 600, i, a0 = 0, tot = 0, near = 1e9; for (i = 0; i <= n; i++) { var p = at(i / n), dx = p[0] - px, dy = p[1] - py, a = Math.atan2(dy, dx); near = Math.min(near, Math.hypot(dx, dy)); if (i) { var d = a - a0; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); tot += d; } a0 = a; P.push([cx + s * p[0], cy - s * p[1]]); A.push([i / n, tot / (2 * Math.PI)]); }
      for (i = 0; i < 24; i++) line(svg, cx + s * px, cy - s * py, P[i * 25][0], P[i * 25][1], c.border, 1); polyline(svg, P, { stroke: BLUE, 'stroke-width': 3 }); for (i = 40; i < n; i += 120) arrow(svg, P[i - 4][0], P[i - 4][1], P[i + 4][0], P[i + 4][1], BLUE, 3, 12); dot(svg, cx + s * px, cy - s * py, 8, RED, c.surface); var W = Math.round(tot / (2 * Math.PI)), lo = Math.min(0, W) - 1, hi = Math.max(0, W) + 1, T = []; A.forEach(function (v) { lo = Math.min(lo, Math.floor(v[1])); hi = Math.max(hi, Math.ceil(v[1])); }); for (i = lo; i <= hi; i++) T.push([i, String(i).replace('-', '−')]); var ax = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 1, y0: lo, y1: hi, xt: [[0, 'start'], [1, 'end']], yt: T, xl: 'along the loop', yl: 'turns seen from the post' })); hline(svg, ax, D.b, W, GREEN); poly(svg, A, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.6 }); dot(svg, ax.X(1), ax.Y(tot / (2 * Math.PI)), 6, GREEN, c.surface);
      out.innerHTML = 'The winding number is <strong>' + String(W).replace('-', '−') + '</strong>.<br>' + (near < 3 ? 'The loop is just touching the post. Here, and only here, the number can jump.' : W ? 'Bend the loop as you like: only if it crosses the post does the number change.' : 'The post is outside, or the turns cancel.') + NOTE + 'Plus is anticlockwise. Right: the angle as seen from the post, added up step by step. It always ends on a whole number.</span>';
    }
    live(draw);
  });

  /* Figure: holes */
  mk('fig-tp1-holes', function (q) {
    var g = 1, n = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp1-g', 'Holes', 0, 4, 1, g, '', function (v) { g = v; draw(); }); sld(ctr, 'tp1-n', 'Finer division', 1, 5, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    function draw() {
      // a slab of blocks (2g + 1) × 3 with every second block of the middle row missing; count cells of its surface
      var X = (2 * g + 1) * n, Y = 3 * n, Z = n, full = function (x, y, z) { if (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z) return false; var i = Math.floor(x / n), j = Math.floor(y / n); return !(j === 1 && i % 2 === 1); }, V = {}, E = {}, F = 0, x, y, z, k; function face(p, a, b) { F++; var P = [p, [p[0] + a[0], p[1] + a[1], p[2] + a[2]], [p[0] + a[0] + b[0], p[1] + a[1] + b[1], p[2] + a[2] + b[2]], [p[0] + b[0], p[1] + b[1], p[2] + b[2]]].map(String); P.forEach(function (s, i) { V[s] = 1; var t = P[(i + 1) % 4]; E[s < t ? s + '|' + t : t + '|' + s] = 1; }); } var ex = [1, 0, 0], ey = [0, 1, 0], ez = [0, 0, 1]; for (x = 0; x < X; x++) for (y = 0; y < Y; y++) for (z = 0; z < Z; z++) { if (!full(x, y, z)) continue; if (!full(x - 1, y, z)) face([x, y, z], ey, ez); if (!full(x + 1, y, z)) face([x + 1, y, z], ey, ez); if (!full(x, y - 1, z)) face([x, y, z], ex, ez); if (!full(x, y + 1, z)) face([x, y + 1, z], ex, ez); if (!full(x, y, z - 1)) face([x, y, z], ex, ey); if (!full(x, y, z + 1)) face([x, y, z + 1], ex, ey); }
      var v = Object.keys(V).length, e = Object.keys(E).length, c = C(), S = newSVG(w, q, 230, 'A body with holes'), svg = S.svg, fs = S.fs, u = Math.min((S.W - 40) / (X + Y * 0.45), 150 / (Y * 0.6 + Z)), W0 = u * (X + Y * 0.45), x0 = (S.W - W0) / 2, y0 = 18 + u * Y * 0.6, pj = function (a, b, d) { return [x0 + u * (a + 0.45 * (Y - b)), y0 - u * 0.6 * (Y - b) + u * (Z - d)]; }; function quad(A, col) { shape(svg, A, { fill: col, stroke: c.surface, 'stroke-width': 0.8 }); } for (y = 0; y < Y; y++) for (x = 0; x < X; x++) { if (!full(x, y, 0)) continue; if (!full(x, y + 1, 0)) for (z = 0; z < Z; z++) quad([pj(x, y + 1, z), pj(x + 1, y + 1, z), pj(x + 1, y + 1, z + 1), pj(x, y + 1, z + 1)], '#3b6fd6'); if (!full(x + 1, y, 0)) for (z = 0; z < Z; z++) quad([pj(x + 1, y, z), pj(x + 1, y + 1, z), pj(x + 1, y + 1, z + 1), pj(x + 1, y, z + 1)], '#274fa3'); quad([pj(x, y, Z), pj(x + 1, y, Z), pj(x + 1, y + 1, Z), pj(x, y + 1, Z)], '#86abf2'); }
      out.innerHTML = 'Corners ' + whole(v) + ' − edges ' + whole(e) + ' + faces ' + whole(F) + ' = <strong>' + String(v - e + F).replace('-', '−') + '</strong>.<br>Always 2 − 2 × ' + g + ' holes, however finely the surface is divided.' + NOTE + 'The figure really counts all corners, edges and faces of the surface, including the hidden ones.</span>';
    }
    live(draw);
  });

  /* Figure: comb */
  mk('fig-tp1-comb', function (q) {
    var k = 0, r1 = 30, r2 = 25, w = div('', q), ctr = div('fig-controls', q), NM = ['Along the circles', 'From pole to pole', 'One point only', 'With saddles'], set = buttons(ctr, NM, function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'tp1-r1', 'Turn', -180, 180, 2, r1, '°', function (v) { r1 = v; draw(); }); sld(ctr, 'tp1-r2', 'Tilt', -90, 90, 2, r2, '°', function (v) { r2 = v; draw(); }); var out = readout(q);
    // tangent fields on the unit ball and their zeros: [place, index]
    function fld(p) { var x = p[0], y = p[1], z = p[2]; if (k === 0) return [-y, x, 0]; if (k === 1) return [-z * x, -z * y, 1 - z * z]; if (k === 2) { var d = 1 - z + 1e-9, a = x / d, b = y / d, s = 1 + a * a + b * b; return [2 * (1 - a * a + b * b) / (s * s) * s / 2, -4 * a * b / (s * s) * s / 2, 4 * a / (s * s) * s / 2]; } var f = [x, 2 * y, 3 * z], t = x * f[0] + y * f[1] + z * f[2]; return [f[0] - t * x, f[1] - t * y, f[2] - t * z]; }
    var ZR = [[[[0, 0, 1], 1], [[0, 0, -1], 1]], [[[0, 0, 1], 1], [[0, 0, -1], 1]], [[[0, 0, 1], 2]], [[[1, 0, 0], 1], [[-1, 0, 0], 1], [[0, 1, 0], -1], [[0, -1, 0], -1], [[0, 0, 1], 1], [[0, 0, -1], 1]]];
    function rot(p) { var a = rad(r1), b = rad(r2), x = p[0] * Math.cos(a) - p[1] * Math.sin(a), y = p[0] * Math.sin(a) + p[1] * Math.cos(a), z = p[2]; return [x, y * Math.cos(b) - z * Math.sin(b), y * Math.sin(b) + z * Math.cos(b)]; }
    function draw() {
      var c = C(), S = newSVG(w, q, 290, 'A ball with hair'), svg = S.svg, fs = S.fs, R = 126, cx = S.W / 2, cy = 145, n = 420, i; el('circle', { cx: cx, cy: cy, r: R, fill: AMBER, 'fill-opacity': 0.13, stroke: c.border }, svg); for (i = 0; i < n; i++) { var z = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - z * z), a = i * 2.399963, p = [r * Math.cos(a), r * Math.sin(a), z], f = fld(p), m = Math.hypot(f[0], f[1], f[2]), P = rot(p); if (P[1] > 0.05) continue; var L = 0.13 * Math.min(1, m * 2.2) / (m || 1), F = rot([p[0] + L * f[0], p[1] + L * f[1], p[2] + L * f[2]]); var dp = -P[1]; var X = cx + R * P[0], Y = cy - R * P[2], X2 = cx + R * F[0], Y2 = cy - R * F[2]; var ln = line(svg, X, Y, X2, Y2, '#7c4a12', 1.8); ln.setAttribute('opacity', (0.25 + 0.75 * dp).toFixed(2)); dot(svg, X2, Y2, 1.7, '#7c4a12').setAttribute('opacity', (0.25 + 0.75 * dp).toFixed(2)); } var vis = 0; ZR[k].forEach(function (z) { var P = rot(z[0]); if (P[1] < 0.02) { vis++; var col = z[1] > 0 ? RED : BLUE; el('circle', { cx: cx + R * P[0], cy: cy - R * P[2], r: 12, fill: 'none', stroke: col, 'stroke-width': 2.5 }, svg); txt(svg, cx + R * P[0], cy - R * P[2] - 16, (z[1] > 0 ? '+' : '−') + Math.abs(z[1]), { size: fs(13), fill: col, weight: 700 }); } });
      out.innerHTML = '<strong>' + NM[k] + ':</strong> ' + plural(ZR[k].length, 'bald spot') + ' in all, ' + vis + ' of them in front.<br>Sum: ' + ZR[k].map(function (z) { return (z[1] > 0 ? '+' : '−') + Math.abs(z[1]); }).join(' ') + ' = <strong>2</strong>.' + NOTE + 'Dots: tips of the hairs. Red circles count plus, blue ones (saddles) minus. Turn the ball to find them all.</span>';
    }
    live(draw);
  });

  /* Figure: pairs */
  mk('fig-tp1-pairs', function (q) {
    var d = 60, r = 25, px = 30, an = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp1-d', 'Distance of the whirls', 0, 100, 1, d, '', function (v) { d = v; draw(); }); sld(ctr, 'tp1-p', 'Your circle stands at', -60, 60, 1, px, '', function (v) { px = v; draw(); }); sld(ctr, 'tp1-r', 'Size of the circle', 5, 90, 1, r, '', function (v) { r = v; draw(); }); sld(ctr, 'tp1-an', 'Turn all arrows', 0, 360, 5, an, '°', function (v) { an = v; draw(); }); var out = readout(q);
    function ang(x, y) { return Math.atan2(y, x + d / 2) - Math.atan2(y, x - d / 2) + rad(an); }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Arrows with a vortex and an antivortex'), svg = S.svg, fs = S.fs, s = Math.min(1.9, S.W / 210), cx = S.W / 2, cy = 135, NX = Math.floor(S.W / 20 / 2), x, y, E = 0, pr = {}; for (y = -6; y <= 6; y++) for (x = -NX; x <= NX; x++) { var X = x * 20, Y = y * 20 + 0.01, a = ang(X / s + 0.01, Y / s); arrow(svg, cx + X - 7 * Math.cos(a), cy - Y + 7 * Math.sin(a), cx + X + 7 * Math.cos(a), cy - Y - 7 * Math.sin(a), hsv(a / (2 * Math.PI)), 2, 6); } if (d > 0) { dot(svg, cx - s * d / 2, cy, 8, RED, c.surface); dot(svg, cx + s * d / 2, cy, 8, BLUE, c.surface); } el('circle', { cx: cx + s * px, cy: cy, r: s * r, fill: 'none', stroke: c.ink, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, svg); var W = 0; if (d > 0) { if (Math.abs(px + d / 2) < r) W++; if (Math.abs(px - d / 2) < r) W--; }
      out.innerHTML = 'On your circle the arrows turn <strong>' + (W ? (W > 0 ? 'once with you (+1)' : 'once against you (−1)') : d > 0 && Math.abs(px + d / 2) < r ? 'forward and back again: 0' : 'not at all in total: 0') + '</strong>.<br>' + (d === 0 ? 'The two have met and are gone. The field is smooth.' : d < 20 ? 'Close together they almost cancel. Far away nothing is to be seen of them.' : 'The cost in energy grows with the distance. So they attract each other.') + NOTE + 'Red: vortex, blue: antivortex. Colour shows the direction of the arrow. Turning all arrows together changes nothing in the count.</span>';
    }
    live(draw);
  });

  quiz([
    ['What does topology count?', 'Things that bending and stretching cannot change', 'Lengths', 'Angles', 'Weights', 'Such as the number of holes.'],
    ['Why is a coffee cup like a doughnut?', 'Both have exactly one hole', 'Both are round', 'Both are breakfast', 'Both weigh the same', 'The hole of the cup is in the handle.'],
    ['When can a winding number change?', 'Only if the loop crosses the point', 'If the loop is stretched', 'If the loop gets longer', 'At any time', 'Otherwise it stays the same whole number.'],
    ['What is corners − edges + faces for a cube?', '2', '0', '6', '12', '8 − 12 + 6.'],
    ['What happens to this sum with each hole?', 'It falls by 2', 'It rises by 1', 'It doubles', 'Nothing', 'For a frame it is 0.'],
    ['Can a hairy ball be combed flat?', 'No, there is always a whirl', 'Yes, with patience', 'Only if it is small', 'Only with short hair', 'The whirls always add up to 2.'],
    ['And a hairy doughnut?', 'Yes', 'No', 'Only the outside', 'Only half', 'Its Euler number is 0.'],
    ['How can a vortex vanish?', 'Together with an antivortex', 'By turning the arrows a little', 'By waiting', 'Not at all', 'Their numbers +1 and −1 cancel.'],
    ['What did Kosterlitz and Thouless describe in 1973?', 'A phase transition through whirls', 'The quantum Hall effect', 'The hedgehog theorem', 'A new metal', 'Below it the whirls are bound in pairs.'],
    ['Why are whole numbers sturdy in physics?', 'They cannot change a little', 'They are large', 'They are easy to measure', 'They are always positive', 'A small disturbance leaves them exactly as they are.']
  ]);
