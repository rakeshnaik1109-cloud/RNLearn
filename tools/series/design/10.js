  var LEV = ['1222358ceedca989abcdeeb743332235689behhfedeffggedegigdb9875458cfhjkljfddhknolgccgklkihfb856bhmoppolhegkqttqjedhnpponkf958elprrssqnlmquxxuplknrsrpomic6binoopruvuttvwyyxvtsuvuqnnnlg9flnljkpvxxxxxxxxxxxxxxuokjmoldhnmhehouxyyyxvuuvxyzzyungfjonggkidbfmruuuusqooqtuvvurkdbejkfbec98chkmmmmkhffilmnnmkf979deb', '59ba635agif9558a988bdc844799748dgea7ahnnia7agigcbfjjfa9ceeb6ahkidbfnsqicbgnplfdhnpmgegjie8cjmlhgkrtqjfgmstpjgjqtsnllnlgaelpolkntvsnlosvvsolnswwtqqroibgosqmlotvtrrtvwwusqruwxusstrlcjrsojimsvustvwwvvutstuurppssnflsrkedjptttuvutstuurponljlpsphkpnf98dkoqrrrpnnprrnjgfedglqohfiga548dhjklkiffhkkgb8788bgkje'];
  var ERAS = [{ name: 'Tolerances', color: '#d97706' }, { name: 'Limits', color: '#dc2626' }, { name: 'Robust by design', color: '#16a34a' }];
  var EVENTS = [
    { year: '1906', icon: '⚖️', era: 0, sec: 5, title: 'Nothing gets better without cost', text: 'Vilfredo Pareto describes states in which nobody can gain without somebody else losing.' },
    { year: '2000', icon: '📏', era: 1, sec: 6, title: 'How thin can it be?', text: 'Konstantin Rozanov proves how thick an absorber must be at least, whatever it is made of.' },
    { year: '2011', icon: '✂️', era: 2, sec: 4, title: 'Too thin, right, too thick', text: 'Fengwen Wang, Boyan Lazarov and Ole Sigmund design for three versions of the same pattern at once.' },
    { year: '2019', icon: '🚧', era: 1, sec: 6, title: 'How far from the best?', text: 'Guillermo Angeris, Jelena Vučković and Stephen Boyd calculate limits that no design can beat.' },
    { year: '2023', icon: '🕳️', era: 2, sec: 7, title: 'Leaks', text: 'A survey finds hundreds of studies with machine learning whose tests were too easy.' }
  ];
/* figures */
  var TX = 46, TY = 22, NC = DN * DM; LEV = LEV.map(function (t) { var d = new Float64Array(NC); for (var i = 0; i < NC; i++) d[i] = parseInt(t[i], 36) / 35; return d; });
  var COATS = [['one film', [[1.38, 99.6]]], ['two films', [[1.38, 129], [2.3, 12.5]]], ['three films', [[1.38, 99.6], [2.1, 131], [1.7, 80.9]]]];

  /* Figure: batch */
  mk('fig-sd10-batch', function (q) {
    fig(q, 'sd10-batch', { k: 2, e: 5, l: 0.5 }, [['p', 'k', ['One film', 'Two films', 'Three films']], ['s', 'e', 'Error of each thickness', 0, 15, 1, '%'], ['s', 'l', 'The customer accepts up to', 0.2, 3, 0.1, '%']], function (s, out) {
      var L = COATS[s.k][1], r = warm(50), V = [], i, n = 400; for (i = 0; i < n; i++) V.push(100 * vis(L.map(function (a) { return [a[0], Math.max(0, a[1] * (1 + s.e / 100 * gauss(r)))]; }), 14)); var H = new Float64Array(40), ok = 0; V.forEach(function (v) { H[Math.min(39, Math.floor(v / 0.1))]++; if (v <= s.l) ok++; }); V.sort(function (a, b) { return a - b; }); var m = maxOf(Array.from(H)), h = chart(s, 290, 'What comes out of the machine', { x0: 0, x1: 4, y0: 0, y1: m * 1.12, xl: 'reflected on average, %', yl: 'number of coats' }); H.forEach(function (v, i) { if (v) box(h.g, h.ax.X(i / 10) + 0.5, h.ax.Y(v), h.ax.X(0.1) - h.ax.X(0) - 1, h.ax.Y(0) - h.ax.Y(v), (i + 0.5) / 10 <= s.l ? GREEN : RED, 0.7); }); vline(h.svg, h.ax, h.o, s.l, AMBER); vline(h.svg, h.ax, h.o, 100 * vis(L, 14), h.c.ink2); vleg(h.svg, [[h.c.ink2, 'design'], [AMBER, 'limit of the customer']], h.o.R - 146, h.o.T + 6, h.fs, h.c.ink2);
      say(out, '<strong>' + Math.round(100 * ok / n) + '%</strong> of 400 coats are good enough. Half are better than ' + num(V[200], 2) + '%, one in ten is worse than ' + num(V[360], 2) + '%.<br>The design promises ' + num(100 * vis(L, 14), 2) + '%.' + (s.k === 2 && s.e >= 10 ? ' The best design suffers most from errors.' : ''), 'Each film misses its thickness by chance, with the stated typical error (bell curve). Bars beyond 4% are gathered at the right edge.');
    });
  });

  /* Figure: edge */
  mk('fig-sd10-edge', function (q) {
    var K = null, HV = [0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7];
    fig(q, 'sd10-edge', { k: 0, h: 0 }, [['p', 'k', ['Made for perfection', 'Made for errors']], ['s', 'h', 'Error of the workshop', -4, 4, 1, function (v) { return v === 0 ? 'none' : (v > 0 ? 'too thin ' : 'too thick ') + Math.abs(v); }]], function (s, out) {
      if (!K) K = LEV.map(function (d) { return HV.map(function (h) { return bright(sharp(d, 20, h), TX, TY).v; }); });
      var d = sharp(LEV[s.k], 20, HV[s.h + 4]), f = bright(d, TX, TY).f, h = two(s, 300, 'Two designs in a real workshop', null, { x0: -4, x1: 4, y0: 0, y1: 2.3, xt: [[-4, 'thick'], [0, 'as drawn'], [4, 'thin']], xl: 'error of the workshop', yl: 'brightness at the target' }), o = h.A.o, nx = WX - 2 * WP, ny = WY - 2 * WP, k = Math.min((o.R - o.L + 40) / nx, (o.B - o.T + 30) / ny), x0 = (o.L + o.R) / 2 - nx * k / 2; scene(h, x0, o.T, k, f, d, { mx: 2.4 }); el('circle', { cx: x0 + (TX - WP + 0.5) * k, cy: o.T + (TY - WP + 0.5) * k, r: 8, fill: 'none', stroke: '#4ade80', 'stroke-width': 2.5 }, h.svg);
      K.forEach(function (c, j) { pts(h.B, c.map(function (v, i) { return [i - 4, v]; }), j ? GREEN : RED, j === s.k ? 3.4 : 1.8, j === s.k ? '' : '5 4'); }); mark(h.B, s.h, K[s.k][s.h + 4], j0(s.k), 6); function j0(k) { return k ? GREEN : RED; } vleg(h.svg, [[RED, 'for perfection'], [GREEN, 'for errors']], h.B.o.L + 10, h.B.o.B - 36, h.fs, h.c.ink2); var w = K.map(function (c) { return Math.min.apply(null, c); });
      say(out, 'Brightness <strong>' + num(K[s.k][s.h + 4], 2) + '</strong>.<br>Over all these errors the worst case is ' + num(w[0], 2) + ' for the design made for perfection and <strong>' + num(w[1], 2) + '</strong> for the one made for errors.', 'The patterns have soft edges on the computer. The error says where the workshop draws the line between glass and air. The second design was optimised for three such lines at once.');
    });
  });

  /* Figure: front */
  mk('fig-sd10-front', function (q) {
    var P = null, IX = [1.38, 2.1, 1.7];
    function prep() { var r = warm(61), i, k; P = []; var go = function (L, w, n) { var f = function (L) { return 100 * vis(L, 10) + w * sum(L.map(function (a) { return a[1]; })) / 100; }, v = f(L), st = 25; while (n-- && st > 1) { var g = L.map(function (a, i) { var M = L.map(function (b) { return b.slice(); }); M[i][1] += 0.5; return (f(M) - v) / 0.5; }), q = Math.sqrt(sum(g.map(function (x) { return x * x; }))) || 1, N = L.map(function (a, i) { return [a[0], Math.max(0, a[1] - st * g[i] / q)]; }), e = f(N); if (e < v) { L = N; v = e; st *= 1.2; } else st *= 0.5; } return L; }; for (i = 0; i < 420; i++) { var L = [], n = 1 + Math.floor(3 * r()); for (k = 0; k < n; k++) L.push([IX[k], 160 * r()]); if (i >= 250) L = go(L, [0.05, 0.3, 1, 2, 4][i % 5], 40); P.push([sum(L.map(function (a) { return a[1]; })), 100 * vis(L, 27)]); } P.push([99.6, 100 * vis(COATS[0][1], 27)], [311.5, 100 * vis(COATS[2][1], 27)], [0, 100 * vis([], 27)]); P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var m = 1e9; P.forEach(function (p) { p[2] = p[1] < m - 1e-9; if (p[2]) m = p[1]; }); }
    fig(q, 'sd10-front', { w: 10 }, [['s', 'w', 'Price of 100 nm of film', 0, 40, 1, function (v) { return (v / 10).toFixed(1) + ' points'; }]], function (s, out) {
      if (!P) prep(); var h = chart(s, 310, 'Thin and dark: the compromise', { x0: 0, x1: 400, y0: 0, y1: 8, xl: 'material: total thickness, nm', yl: 'reflected, %' }), b = null; P.forEach(function (p) { if (p[1] < 8 && p[0] < 400) dot(h.g, h.ax.X(p[0]), h.ax.Y(p[1]), p[2] ? 4 : 2.2, p[2] ? GREEN : h.c.muted); var c = p[1] + s.w / 10 * p[0] / 100; if (!b || c < b[0]) b = [c, p]; }); pts(h, P.filter(function (p) { return p[2]; }), GREEN, 1.8); crv(h, function (x) { return b[0] - s.w / 10 * x / 100; }, AMBER, 2, '6 4'); mark(h, b[1][0], b[1][1], RED, 7);
      say(out, 'With this price the best choice is <strong>' + Math.round(b[1][0]) + ' nm</strong> of film and <strong>' + num(b[1][1], 2) + '%</strong> reflection.<br>' + (b[1][0] < 1 ? 'Film is so expensive that bare glass wins.' : s.w === 0 ? 'Material costs nothing, so only the reflection counts.' : 'On the green front one can gain on one side only by giving on the other.'), 'Each dot is a coat of one to three films. Green: no other coat found is both thinner and better. The search was not complete, so the true front may lie slightly lower.');
    });
  });

  /* Figure: limit */
  mk('fig-sd10-limit', function (q) {
    fig(q, 'sd10-limit', { b: 2, a: 10, d: 6 }, [['s', 'b', 'Longest ÷ shortest wave', 1.05, 10, 0.05, ''], ['s', 'a', 'Reflection allowed', 0, 30, 1, function (v) { var r = Math.pow(10, 2 - v / 10); return num(r, r < 1 ? 2 : r < 10 ? 1 : 0) + '%'; }], ['s', 'd', 'Thickness of your design', 0.5, 20, 0.5, '%']], function (s, out) {
      var f = function (b) { return 100 * (1 - 1 / b) * (s.a / 20 * Math.LN10) / (2 * Math.PI * Math.PI); }, h = chart(s, 300, 'Smallest possible thickness of an absorber', { x0: 1, x1: 10, y0: 0, y1: 20, xl: 'longest wave ÷ shortest wave', yl: 'thickness, % of longest wave' }), D = [], x, m = f(s.b); for (x = 1; x <= 10; x += 0.1) D.push([x, f(x)]); poly(h.g, [[1, 0]].concat(D, [[10, 0]]), h.ax.X, h.ax.Y, { fill: RED, 'fill-opacity': 0.14, stroke: 'none' }); pts(h, D, RED, 3); txt(h.svg, h.o.R - 8, h.o.B - 10, 'impossible', { size: h.fs(12), fill: RED, anchor: 'end', weight: 700 }); mark(h, s.b, s.d, s.d < m ? RED : GREEN, 7);
      say(out, 'Needed at least: <strong>' + num(m, 1) + '%</strong> of the longest wave.<br>' + (s.d < m ? '<strong>Your design is impossible.</strong> No computer and no material of this kind will ever find it.' : 'Your design is not forbidden. Whether it can be reached is another question.') + ' For radar with a longest wave of 10 cm the limit is ' + num(m, 1) + ' mm.', 'Thickness in % of the longest wave. Limit by Rozanov for a flat absorber on metal, without magnetic materials, that does not change with time. It follows from the fact that no echo can come before the wave.');
    });
  });

  quiz([
    ['What is the yield of a process?', 'The share of parts that are good enough', 'The number of machines', 'The price of a part', 'The size of the chip', 'The customer counts the good ones, not the design on the screen.'],
    ['Which design often suffers most from errors?', 'The one that was best on the screen', 'The simplest one', 'The thickest one', 'The oldest one', 'The sharper the summit, the faster one falls off.'],
    ['How does one design robustly?', 'One demands good results also for parts that turned out too thin or too thick', 'By hoping', 'By leaving out the glass', 'With more colours', 'The worst of the versions counts.'],
    ['What is the price of robustness?', 'A little performance in the perfect case', 'Nothing', 'Twice as much light', 'The design gets louder', 'One exchanges the summit for a plateau.'],
    ['What is a Pareto front?', 'All designs that cannot be improved on one side without losing on the other', 'The front of a house', 'The worst designs', 'A single best design', 'Which one to take is decided by people.'],
    ['What does the limit by Rozanov say?', 'How thick an absorber for a range of waves must be at least', 'How bright a lamp can be', 'How small a lens is', 'How fast light is', 'It holds whatever the structure looks like.'],
    ['What is the use of a proven limit?', 'One knows when to stop searching and which claims are wrong', 'It makes designs better by itself', 'None', 'It replaces the experiment', 'If a design is near the limit, more searching is a waste.'],
    ['How should a design be checked?', 'With another program, finer cells and finally an experiment', 'With the same program again', 'By looking at it', 'Not at all', 'A search also exploits errors of its own program.'],
    ['What belongs to an honest comparison?', 'A simple rival with the same effort', 'Only the best own run', 'A beautiful picture', 'A new name', 'Otherwise one does not know whether the method was needed.'],
    ['What remains the task of people in smart design?', 'Choosing the wish, the frame and the compromise', 'Calculating faster than the computer', 'Nothing', 'Drawing the islands', 'And taking responsibility for the result.']
  ]);
