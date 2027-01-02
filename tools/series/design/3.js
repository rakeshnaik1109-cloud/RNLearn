  var ERAS = [{ name: 'The idea', color: '#d97706' }, { name: 'Better steps', color: '#2563eb' }, { name: 'Everywhere', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1687', icon: '📐', era: 0, sec: 3, title: 'Flat at the bottom', text: 'The calculus of Newton and Leibniz says: at the lowest point of a smooth curve the slope is zero.' },
    { year: '1847', icon: '🪐', era: 0, sec: 3, title: 'Downhill by formula', text: 'Augustin-Louis Cauchy proposes in three pages to follow the slope, with a view to calculating orbits in the sky.' },
    { year: '1964', icon: '🎳', era: 1, sec: 5, title: 'A heavy ball', text: 'Boris Polyak gives the descent inertia, so that it does not bounce from wall to wall.' },
    { year: '1965', icon: '🖥️', era: 1, sec: 4, title: 'Films by computer', text: 'Programs for optical films start from many designs, because one start is not enough.' },
    { year: '1997', icon: '🍽️', era: 2, sec: 6, title: 'No free lunch', text: 'David Wolpert and William Macready prove: averaged over all possible problems, no search method is better than another.' },
    { year: '2012', icon: '🧠', era: 2, sec: 5, title: 'Millions of sliders', text: 'Neural networks with millions of numbers win a famous contest in recognising pictures. They are trained by going downhill.' }
  ];
/* figures */
  function two2(x, y) { return band([[1.38, x], [2.3, y]], 420, 680, 14, 1.52); }
  function slide(x, y, keep) { var st = 20, v = two2(x, y), P = [[x, y]], n = 0; while (st > 0.5 && n < 150) { n++; var gx = two2(x + 0.5, y) - two2(x - 0.5, y), gy = two2(x, y + 0.5) - two2(x, y - 0.5), q = Math.hypot(gx, gy) || 1, X = Math.max(0, Math.min(400, x - st * gx / q)), Y = Math.max(0, Math.min(400, y - st * gy / q)), w = two2(X, Y); if (w < v) { x = X; y = Y; v = w; st *= 1.2; P.push([x, y]); } else st *= 0.5; } return { x: x, y: y, v: v, P: P }; }

  /* Figure: step */
  mk('fig-sd3-step', function (q) {
    fig(q, 'sd3-step', { c: 0.6, k: 8 }, [['s', 'c', 'Size of a step', 0.1, 2.2, 0.05, ''], ['s', 'k', 'How narrow the valley is', 1, 30, 1, 'times']], function (s, out) {
      var h = chart(s, 300, 'Going down into a valley', { x0: -10, x1: 10, y0: -4, y1: 4, xl: 'first slider', yl: 'second slider' }, 680), k = s.k, e = s.c / k, x = 9, y = 2.4, P = [[x, y]], n = 0, i, a; [0.5, 2, 5, 10, 18, 28, 40].forEach(function (L) { var E = []; for (a = 0; a <= 6.3; a += 0.06) E.push([Math.sqrt(2 * L) * Math.cos(a), Math.sqrt(2 * L / k) * Math.sin(a)]); pts(h, E, h.c.border, 1.6); });
      while (n < 3000 && Math.hypot(x, y) > 0.1 && Math.hypot(x, y) < 1e4) { x -= e * x; y -= e * k * y; n++; if (P.length < 300) P.push([x, y]); } pts(h, P, BLUE, 2); P.slice(0, 60).forEach(function (p, i) { if (Math.abs(p[1]) < 4) mark(h, p[0], p[1], BLUE, i ? 3 : 6); }); mark(h, 0, 0, AMBER, 6); var bad = Math.hypot(x, y) >= 1e4, st = n >= 3000;
      say(out, bad ? '<strong>The steps grow and grow.</strong> Each one jumps higher up the other wall.' : st ? '<strong>It never arrives</strong>: it jumps from wall to wall at the same height.' : 'Arrived after <strong>' + plural(n, 'step') + '</strong>.<br>' + (s.c > 1.3 && k > 2 ? 'It bounces between the walls of the valley.' : s.c < 0.35 ? 'Safe, but slow.' : 'The narrow direction sets the size of the step, and the long one has to wait.'), 'A perfect bowl, stretched in one direction. Step 1 reaches the bottom of the narrow direction in one go. Above 2 nothing works any more.');
    });
  });

  /* Figure: starts */
  mk('fig-sd3-starts', function (q) {
    var M = null, R = [], nx = 50;
    fig(q, 'sd3-starts', { n: 1, on: [1] }, [['s', 'n', 'Number of starts', 1, 60, 1, ''], ['t', 'on', ['Show the paths']]], function (s, out) {
      if (!M) { M = []; for (var i = 0; i < nx; i++) { M.push([]); for (var j = 0; j < nx; j++) M[i].push(two2(400 * (i + 0.5) / nx, 400 * (j + 0.5) / nx)); } var r = warm(9); for (i = 0; i < 60; i++) R.push([400 * r(), 400 * r()]); }
      for (var m = 0; m < s.n; m++) if (!R[m].x && !R[m].P) R[m] = slide(R[m][0], R[m][1]);
      var w = Math.min(400, (s._w.clientWidth || 400) - 50), c = w / nx, h = canvas(s, w + 48, 'Landscape of all coats made of two films'), x0 = Math.max(44, (h.W - w) / 2), y0 = 6, X = function (v) { return x0 + v / 400 * w; }, Y = function (v) { return y0 + w - v / 400 * w; }; pic(h.svg, x0, y0, nx, nx, c, function (i, j) { return glow(1 - Math.pow(M[i][nx - 1 - j] / 0.3, 0.45)); });
      [0, 200, 400].forEach(function (v) { txt(h.svg, X(v), y0 + w + 15, String(v), { size: h.fs(10), fill: h.c.muted }); txt(h.svg, x0 - 6, Y(v) + 4, String(v), { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); }); txt(h.svg, x0 + w / 2, y0 + w + 34, 'upper film, nm (lower film upwards)', { size: h.fs(11), fill: h.c.ink2 });
      var best = 1, good = 0, kinds = {}; R.slice(0, s.n).forEach(function (a) { if (s.on[0]) el('path', { d: a.P.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(''), fill: 'none', stroke: '#93c5fd', 'stroke-width': 1.5 }, h.svg); dot(h.svg, X(a.P[0][0]), Y(a.P[0][1]), 2.5, '#93c5fd'); best = Math.min(best, a.v); if (a.v < 0.0085) good++; kinds[Math.round(a.x / 50) + ',' + Math.round(a.y / 50)] = 1; }); R.slice(0, s.n).forEach(function (a) { dot(h.svg, X(a.x), Y(a.y), 5, a.v < 0.0085 ? GREEN : BLUE, '#ffffff'); });
      say(out, 'Best coat so far: <strong>' + pc(best, 1) + '</strong> reflected on average.<br>' + plural(s.n, 'start') + ' ended in ' + plural(Object.keys(kinds).length, 'different place') + '. ' + (good ? '<strong>' + good + '</strong> reached the best valley (green).' : 'None has reached the best valley yet.'), 'Real landscape, exactly calculated: films of index 1.38 and 2.3 on glass. Bright means little reflection, and “down” leads to bright places.');
    });
  });

  /* Figure: luck */
  mk('fig-sd3-luck', function (q) {
    fig(q, 'sd3-luck', { p: 5, n: 20 }, [['s', 'p', 'Starts that find the best valley', 1, 50, 1, '%'], ['s', 'n', 'Number of starts', 1, 200, 1, '']], function (s, out) {
      var h = chart(s, 280, 'Chance that at least one start succeeds', { x0: 0, x1: 200, y0: 0, y1: 100, xl: 'number of starts', yl: 'chance of success, %' }), f = function (n) { return 1 - Math.pow(1 - s.p / 100, n); }; crv(h, function (n) { return 100 * f(n); }, BLUE, 3); hline(h.svg, h.ax, h.o, 95, h.c.muted); mark(h, s.n, 100 * f(s.n), RED); var need = Math.ceil(Math.log(0.05) / Math.log(1 - s.p / 100));
      say(out, 'With ' + plural(s.n, 'start') + ' the chance is <strong>' + num(100 * f(s.n), f(s.n) > 0.99 ? 2 : 0) + '%</strong>.<br>For 95% one needs <strong>' + need + '</strong>.', 'Chance of at least one hit = 1 − (1 − p)ⁿ. In real work nobody knows p. One has to guess it from how often the same result returns.');
    });
  });

  /* Figure: roll */
  mk('fig-sd3-roll', function (q) {
    fig(q, 'sd3-roll', { k: 100, b: 0.8 }, [['s', 'k', 'How narrow the valley is', 1, 300, 1, 'times'], ['s', 'b', 'Inertia', 0, 0.98, 0.02, '']], function (s, out) {
      var run = function (b) { var x = 9, y = 1, u = 0, v = 0, e = (b ? (1 + b) : 1) / s.k, P = [[0, Math.log10(9.055)]], n, a = 0; for (n = 1; n <= 3000; n++) { u = b * u - e * x; v = b * v - e * s.k * y; x += u; y += v; var d = Math.hypot(x, y); if (n <= 400) P.push([n, Math.log10(Math.max(1e-9, d))]); if (d > 0.01) a = n + 1; } return [P, a]; }, A = run(0), B = run(s.b), h = chart(s, 290, 'Distance from the bottom', { x0: 0, x1: 400, y0: -3, y1: 1.3, yt: [[1, '10'], [0, '1'], [-1, '0.1'], [-2, '0.01'], [-3, '0.001']], xl: 'steps', yl: 'distance to the bottom' });
      pts(h, A[0], h.c.muted, 2.6, '6 4'); pts(h, B[0], BLUE, 2.6); hline(h.svg, h.ax, h.o, -2, AMBER); vleg(h.svg, [[h.c.muted, 'without inertia'], [BLUE, 'heavy ball']], h.o.R - 122, h.o.T + 8, h.fs, h.c.ink2); var w = function (n) { return n > 3000 ? 'more than 3,000' : whole(n); };
      say(out, 'Steps until the distance is 0.01: without inertia <strong>' + w(A[1]) + '</strong>, with inertia <strong>' + w(B[1]) + '</strong>.<br>' + (B[1] > A[1] ? 'Too much swing: the ball rolls past the goal again and again.' : A[1] > 3 * B[1] ? 'Inertia averages out the to and fro and keeps the direction along the valley.' : 'In such a round bowl inertia brings little.'), 'The same stretched bowl as above. Every step adds a share of the step before.');
    });
  });

  quiz([
    ['What is the slope, or gradient, of a landscape?', 'The direction in which it rises most steeply, and how steeply', 'Its highest point', 'Its area', 'The number of valleys', 'To go down one walks the opposite way.'],
    ['What happens if the steps are too large?', 'One jumps from wall to wall or even out of the valley', 'One arrives faster', 'Nothing changes', 'The valley gets deeper', 'In the figure nothing works above step 2.'],
    ['Why are long narrow valleys a trouble?', 'The narrow direction allows only small steps, and the long one needs many', 'They have no bottom', 'They have no slope', 'They are too deep', 'That is what inertia helps with.'],
    ['What is a local optimum?', 'A design better than all its neighbours, but not necessarily the best', 'The best design in the world', 'A design made nearby', 'A design that cannot be built', 'The slope is zero there, so the walk ends.'],
    ['How can one tell a local optimum from the best of all?', 'In general not from the place itself', 'It has a steeper slope', 'It is always smaller', 'The computer gives a warning', 'Every bottom looks the same from inside.'],
    ['One start in twenty finds the best valley. How many starts for 95%?', 'About 59', 'Exactly 20', '19', '95', 'ln 0.05 ÷ ln 0.95 = 58.4.'],
    ['What does the heavy ball add?', 'A share of the last step', 'A second landscape', 'Random jumps', 'More sliders', 'So the to and fro averages out.'],
    ['What does the no free lunch theorem say?', 'Averaged over all possible problems no method beats another', 'Computers cost money', 'Descent always works', 'Every problem has one answer', 'A method is good because it fits its problems.'],
    ['How many extra calculations does a slope cost if one tries each of 1,000 sliders?', '1,000', '2', '10', '31', 'Part 5 shows how to get it for the price of one.'],
    ['What is a good habit when reporting a design found by descent?', 'Say how many starts were made and how they ended', 'Show only the best picture', 'Call it the optimum', 'Keep the start secret', 'The spread of results says how much luck was in it.']
  ]);
