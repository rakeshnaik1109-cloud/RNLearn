  var ERAS = [{ name: 'Tables and tablets', color: '#7c3aed' }, { name: 'Mathematicians', color: '#2563eb' }, { name: 'Economists', color: '#0d9488' }];
  var EVENTS = [
    { year: 'c. 1700 BC', icon: '🧱', era: 0, sec: 3, title: 'How long to double?', text: 'A Babylonian clay tablet asks when money at 20% interest has doubled.' },
    { year: '1613', icon: '📖', era: 0, sec: 3, title: 'A whole book', text: 'Richard Witt publishes a book in London that is devoted to compound interest, with tables and many examples.' },
    { year: '1680s', icon: '✂️', era: 1, sec: 4, title: 'Slices of a year', text: 'Jacob Bernoulli asks what happens if interest is added without pause. The answer is the number e.' },
    { year: '1693', icon: '☄️', era: 1, sec: 6, title: 'A price for life', text: 'Edmond Halley works out what a pension for life is worth.' },
    { year: '1790', icon: '🎁', era: 0, sec: 1, title: 'Franklin’s gift', text: 'Benjamin Franklin leaves Boston and Philadelphia 1,000 pounds each, for 200 years.' },
    { year: '1930', icon: '⏳', era: 2, sec: 5, title: 'Impatience', text: 'Irving Fisher explains interest by impatience and by the chance to put money to work.' },
    { year: '1990', icon: '🏛️', era: 0, sec: 1, title: 'The money is paid out', text: 'Together the two funds hold about 6.5 million dollars.' }
  ];
/* figures */
  /* Figure: grow */
  mk('fig-fn1-grow', function (q) {
    var r = 5, n = 40, m = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Ordinary scale', 'Each step ten times more'], function (i) { m = i; draw(); }); sld(ctr, 'fn1-r', 'Interest rate', 0.5, 15, 0.5, r, '% a year', function (v) { r = v; draw(); }); sld(ctr, 'fn1-n', 'Years', 5, 100, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    function draw() {
      set(m); var f = function (t) { return 100 * Math.pow(1 + r / 100, t); }, g = function (t) { return 100 * (1 + r * t / 100); }, top = f(n), hi = m ? Math.max(3, Math.ceil(lg(top) + 0.05)) : top * 1.06, v = function (y) { return m ? lg(y) : y; };
      var yt = []; if (m) for (var k = 2; k <= hi; k++) yt.push([k, k < 6 ? Math.pow(10, k).toLocaleString('en-GB') : '10' + sup(k)]); else yt = mTicks(0, hi, 5);
      var c = C(), S = newSVG(w, q, 300, 'Growth of 100 euros with simple and compound interest'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 16, T: 16, B: 252, x0: 0, x1: n, y0: m ? 2 : 0, y1: hi, xl: 'years', yl: 'euros in the account' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, n, 6), yt: yt }));
      fplot(svg, ax, o, function (t) { return v(g(t)); }, { stroke: AMBER, 'stroke-width': 2.4 }, 200); fplot(svg, ax, o, function (t) { return v(f(t)); }, { stroke: BLUE, 'stroke-width': 2.6 }, 200);
      var d = Math.LN2 / Math.log(1 + r / 100), j; for (j = 1; j * d <= n && j < 40; j++) dot(svg, ax.X(j * d), ax.Y(v(f(j * d))), 3.6, BLUE, c.surface);
      vleg(svg, [[BLUE, 'interest on interest'], [AMBER, 'interest taken out']], o.L + 12, o.T + 10, fs, c.ink2);
      out.innerHTML = '100 euros become <strong>' + eur(top) + '</strong>. Without interest on interest it would be ' + eur(g(n)) + '.<br>Doubling takes ' + d.toFixed(1) + ' years. The rule of 72 says ' + (72 / r).toFixed(1) + '.' + NOTE + 'Each blue dot is one more doubling.' + (m ? ' On this scale steady growth in percent is a straight line.' : '') + '</span>';
    }
    live(draw);
  });

  /* Figure: slices */
  mk('fig-fn1-slices', function (q) {
    var NN = [1, 2, 4, 12, 52, 365, 8760], NM = ['Once', 'Half-yearly', 'Quarterly', 'Monthly', 'Weekly', 'Daily', 'Hourly'], k = 1, r = 100, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, NM, function (i) { k = i; draw(); }); sld(ctr, 'fn1-s', 'Interest rate', 5, 100, 5, r, '% a year', function (v) { r = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var n = NN[k], R = r / 100, c = C(), S = newSVG(w, q, 290, 'One euro during one year with interest added n times'), svg = S.svg, fs = S.fs, hi = 1 + (Math.exp(R) - 1) * 1.12, o = wide({ L: 56, R: S.W - 16, T: 16, B: 242, x0: 0, x1: 1, y0: 1 - 0.04 * (hi - 1), y1: hi, xl: 'time in years', yl: 'one euro becomes' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1, 5), yt: niceTicks(1, hi, 5) }));
      fplot(svg, ax, o, function (t) { return Math.exp(R * t); }, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, 120); hline(svg, ax, o, Math.exp(R), RED);
      var P = [[0, 1]], m = Math.min(n, 400), i; for (i = 1; i <= m; i++) { var a = Math.pow(1 + R / n, (i - 1) * n / m), b = Math.pow(1 + R / n, i * n / m); P.push([i / m, a], [i / m, b]); } poly(svg, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 }); var e = Math.pow(1 + R / n, n); dot(svg, ax.X(1), ax.Y(e), 5, BLUE, c.surface);
      vleg(svg, [[BLUE, 'interest added ' + NM[k].toLowerCase()], [RED, 'the ceiling, ' + Math.exp(R).toFixed(4)]], o.L + 12, o.T + 44, fs, c.ink2);
      out.innerHTML = NM[k] + ': one euro becomes <strong>' + e.toFixed(5) + '</strong>. The ceiling is ' + Math.exp(R).toFixed(5) + '.<br>The effective rate is ' + p2(100 * (e - 1)) + '% instead of ' + r + '%.' + NOTE + (r === 100 ? 'At 100% the ceiling is the number e itself.' : 'The ceiling is e to the power of the rate.') + '</span>';
    }
    live(draw);
  });

  /* Figure: today */
  mk('fig-fn1-today', function (q) {
    var r = 5, y = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn1-d', 'Rate for discounting', 0, 12, 0.5, r, '% a year', function (v) { r = v; draw(); }); sld(ctr, 'fn1-y', 'Paid in how many years?', 0, 100, 1, y, '', function (v) { y = v; draw(); }); var out = readout(q);
    function draw() {
      var f = function (t) { return 1000 / Math.pow(1 + r / 100, t); }, c = C(), S = newSVG(w, q, 280, 'Value today of 1000 euros paid later'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 16, T: 20, B: 234, x0: -1, x1: 101, y0: 0, y1: 1050, xl: 'paid in … years', yl: 'worth today in euros' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, 1000, 5) })), bw = Math.max(1.5, (o.R - o.L) / 102 * 0.72), i;
      for (i = 0; i <= 100; i++) box(svg, ax.X(i) - bw / 2, ax.Y(f(i)), bw, o.B - ax.Y(f(i)), i === y ? RED : BLUE, i === y ? 1 : 0.55); var X = ax.X(y), Y = ax.Y(f(y)); dot(svg, X, Y, 4, RED, c.surface); txt(svg, Math.min(X + 6, o.R - 50), Math.max(14, Y - 8), eur(f(y)), { size: fs(11), fill: RED, weight: 700, anchor: 'start' });
      out.innerHTML = '1,000 euros ' + (y ? 'in ' + y + ' year' + (y > 1 ? 's' : '') : 'now') + ' are worth <strong>' + eur(f(y)) + '</strong> today.' + (r > 0 ? ' Every ' + (Math.LN2 / Math.log(1 + r / 100)).toFixed(1) + ' years the value halves.' : ' At 0% the date does not matter.') + NOTE + 'Whoever puts ' + eur(f(y)) + ' into an account at ' + r + '% today has 1,000 euros then.</span>';
    }
    live(draw);
  });

  /* Figure: offers */
  mk('fig-fn1-offers', function (q) {
    var r = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn1-o', 'Rate for discounting', 0, 14, 0.2, r, '% a year', function (v) { r = v; draw(); }); var out = readout(q);
    var A = function () { return 10000; }, B = function (x) { return x < 0.001 ? 14000 : 1400 * (1 - Math.pow(1 + x / 100, -10)) / (x / 100); }, D = function (x) { return 20000 * Math.pow(1 + x / 100, -10); }, NM = ['10,000 now', '1,400 a year for ten years', '20,000 in ten years'], CL = [RED, BLUE, GREEN];
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Present value of three offers against the interest rate'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 16, T: 16, B: 252, x0: 0, x1: 14, y0: 4000, y1: 21000, xl: 'rate in % a year', yl: 'worth today in euros' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 14, 7), yt: mTicks(5000, 20000, 4) }));
      [A, B, D].forEach(function (f, i) { fplot(svg, ax, o, f, { stroke: CL[i], 'stroke-width': 2.4 }, 120); }); vline(svg, ax, o, r, c.muted); var V = [A(r), B(r), D(r)], b = 0; V.forEach(function (v, i) { dot(svg, ax.X(r), ax.Y(v), 5, CL[i], c.surface); if (v > V[b]) b = i; });
      vleg(svg, NM.map(function (n, i) { return [CL[i], n]; }), Math.max(o.L + 60, o.R - (S.W < 500 ? 170 : 230)), o.T + 10, fs, c.ink2);
      out.innerHTML = 'At ' + r.toFixed(1) + '%, <strong>' + NM[b] + '</strong> is worth the most.<br>Now: ' + eur(V[0]) + '. Yearly: ' + eur(V[1]) + '. Later: ' + eur(V[2]) + '.' + NOTE + 'The later offers are as good as 10,000 now at 6.6% (yearly) and 7.2% (all at once). These are their internal rates of return.</span>';
    }
    live(draw);
  });

  quiz([
    ['100 euros earn 5% with interest on interest. How much is there after two years?', '110.25 euros', '110 euros', '105 euros', '125 euros', 'The second year also earns 5% on the 5 euros.'],
    ['Money doubles in 12 years. About what is the rate?', '6%', '12%', '2%', '24%', '72 divided by 12.'],
    ['What happens if interest is added ever more often?', 'The result approaches a ceiling', 'It grows without limit', 'Nothing changes at all', 'It falls', 'The ceiling is given by the number e.'],
    ['What is the present value of a later payment?', 'What it is worth today', 'What it will buy then', 'The sum of all interest', 'Always the same amount', 'It is the amount one would need now to have it then.'],
    ['What does a higher rate do to the value today of a later payment?', 'It becomes smaller', 'It becomes larger', 'It stays the same', 'It becomes negative', 'One divides by a larger number.'],
    ['A shop asks for 1% a month. How much is this in a year?', 'A little more than 12%', 'Exactly 12%', 'A little less than 12%', '1%', '1.01 to the power of 12 is 1.127.'],
    ['How should payments with different dates be compared?', 'Bring them all to the same date', 'Add them up', 'Take the largest', 'Take the last one', 'Usually the date is today.'],
    ['What did Edmond Halley add to the calculation of interest?', 'The chance of being alive', 'The distance to a comet', 'The price of gold', 'The weather', 'So a pension for life could be given a value.'],
    ['Your savings earn 2% and prices rise by 3%. What happens?', 'You can buy less than before', 'You can buy more than before', 'Nothing changes', 'The account becomes empty', 'What counts is the real rate.'],
    ['Why did Franklin’s fund grow so strongly?', 'The interest was lent out again', 'The cities paid in every year', 'He found gold', 'The rate was 50%', 'Interest on interest for 200 years.']
  ]);
