  var ERAS = [{ name: 'Tables', color: '#7c3aed' }, { name: 'Loans for all', color: '#2563eb' }, { name: 'Small print', color: '#dc2626' }];
  var EVENTS = [
    { year: '1582', icon: '📜', era: 0, sec: 3, title: 'A secret is printed', text: 'Simon Stevin publishes tables of interest. Until then merchants had kept them to themselves.' },
    { year: '1671', icon: '🏛️', era: 0, sec: 7, title: 'The head of government calculates', text: 'Johan de Witt works out for the Dutch state what a life annuity should cost.' },
    { year: '1920s', icon: '🏠', era: 1, sec: 1, title: 'Short loans', text: 'American house loans run for three to five years. At the end everything is due at once.' },
    { year: '1933', icon: '🛟', era: 1, sec: 1, title: 'Rescue', text: 'A new state agency turns short loans into long ones with equal instalments.' },
    { year: '1968', icon: '🔍', era: 2, sec: 5, title: 'The true rate', text: 'A law in the United States requires lenders to state the annual percentage rate.' },
    { year: '2008', icon: '🏚️', era: 1, sec: 7, title: 'Bad parcels', text: 'House loans that were tied together and sold on bring down large banks.' },
    { year: '2009', icon: '💳', era: 2, sec: 6, title: 'A number that pulls', text: 'An experiment shows that people pay less if the bill names a smallest payment.' }
  ];
/* figures */
  function inst(L, i, n) { return i < 1e-9 ? L / n : L * i / (1 - Math.pow(1 + i, -n)); }
  /* Figure: split */
  mk('fig-fn2-split', function (q) {
    var r = 4, n = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn2-r', 'Interest rate', 0.5, 12, 0.5, r, '% a year', function (v) { r = v; draw(); }); sld(ctr, 'fn2-n', 'Term', 5, 40, 1, n, ' years', function (v) { n = v; draw(); }); var out = readout(q);
    function draw() {
      var L = 200000, i = r / 1200, a = inst(L, i, 12 * n), d = L, Y = [], k, j, sum = 0, cross = 0; for (k = 0; k < n; k++) { var z = 0; for (j = 0; j < 12; j++) { var u = d * i; z += u; d -= a - u; } Y.push(z); sum += z; if (!cross && z < 6 * a) cross = k + 1; }
      var c = C(), S = newSVG(w, q, 300, 'Yearly payments split into interest and repayment'), svg = S.svg, fs = S.fs, T = 12 * a, o = wide({ L: 56, R: S.W - 16, T: 36, B: 252, x0: 0, x1: n, y0: 0, y1: T * 1.02, xl: 'year', yl: 'euros paid in the year' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, n, 6), yt: mTicks(0, T, 5) })), bw = (o.R - o.L) / n;
      Y.forEach(function (z, k) { box(svg, ax.X(k) + bw * 0.08, ax.Y(z), bw * 0.84, o.B - ax.Y(z), RED, 0.75); box(svg, ax.X(k) + bw * 0.08, ax.Y(T), bw * 0.84, ax.Y(z) - ax.Y(T), BLUE, 0.75); });
      [[RED, 'interest'], [BLUE, 'repayment']].forEach(function (p, i) { box(svg, o.L + i * 95, 12, 12, 12, p[0], 0.75); txt(svg, o.L + 17 + i * 95, 22, p[1], { size: fs(9.5), fill: c.ink2, anchor: 'start' }); });
      out.innerHTML = 'Loan: 200,000 euros. Instalment: <strong>' + eur(a) + '</strong> a month. Interest in total: <strong>' + eur(sum) + '</strong>.<br>In the first year ' + Math.round(100 * Y[0] / T) + '% of what you pay is interest. ' + (cross > 1 ? 'From year ' + cross + ' on, more goes into repayment than into interest.' : 'Repayment is ahead from the start.') + NOTE + 'The height of the columns is always the same. Only the border moves.</span>';
    }
    live(draw);
  });

  /* Figure: early */
  mk('fig-fn2-early', function (q) {
    var e = 100, l = 0, y = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn2-e', 'Extra every month', 0, 1000, 10, e, ' €', function (v) { e = v; draw(); }); sld(ctr, 'fn2-l', 'Lump sum, once', 0, 50000, 1000, l, ' €', function (v) { l = v; draw(); }); sld(ctr, 'fn2-y', 'Lump sum after', 1, 25, 1, y, ' years', function (v) { y = v; draw(); }); var out = readout(q);
    function run(e, l) { var d = 200000, i = 0.04 / 12, a = inst(d, i, 360) + e, P = [[0, d]], z = 0, m = 0; while (d > 0.01 && m < 361) { m++; var u = d * i; z += u; d = Math.max(0, d + u - a); if (m === 12 * y) d = Math.max(0, d - l); if (m % 3 === 0 || d <= 0.01) P.push([m / 12, d]); } return { P: P, z: z, m: m }; }
    function draw() {
      var A = run(0, 0), B = run(e, l), c = C(), S = newSVG(w, q, 300, 'Remaining debt over time with and without extra payments'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 16, T: 16, B: 252, x0: 0, x1: 30.5, y0: 0, y1: 208000, xl: 'years', yl: 'still owed in euros' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 6), yt: mTicks(0, 200000, 4) }));
      shape(svg, A.P.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }).concat(B.P.slice().reverse().map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; })), { fill: GREEN, 'fill-opacity': 0.15 }); poly(svg, A.P, ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); poly(svg, B.P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); dot(svg, ax.X(B.m / 12), ax.Y(0), 5, BLUE, c.surface);
      vleg(svg, [[c.muted, 'as agreed', '5 4'], [BLUE, 'with your extra']], o.R - (S.W < 500 ? 120 : 150), o.T + 10, fs, c.ink2); var s = A.m - B.m, yy = Math.floor(s / 12), mm = s % 12;
      out.innerHTML = s ? 'You are free <strong>' + (yy ? yy + ' year' + (yy > 1 ? 's' : '') : '') + (yy && mm ? ' and ' : '') + (mm ? mm + ' month' + (mm > 1 ? 's' : '') : '') + '</strong> sooner and save <strong>' + eur(A.z - B.z) + '</strong> in interest.' : 'As agreed: 30 years and ' + eur(A.z) + ' in interest.'; out.innerHTML += NOTE + '200,000 euros at 4% for 30 years. The agreed instalment is 955 euros. Fees for early repayment are not included.</span>';
    }
    live(draw);
  });

  /* Figure: flat */
  mk('fig-fn2-flat', function (q) {
    var r = 10, n = 12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn2-f', 'Flat rate on the poster', 1, 25, 1, r, '% a year', function (v) { r = v; draw(); }); sld(ctr, 'fn2-m', 'Instalments', 3, 60, 1, n, ' months', function (v) { n = v; draw(); }); var out = readout(q);
    function draw() {
      var L = 1200, z = L * r / 100 * n / 12, a = (L + z) / n, lo = 0, hi = 0.2, k; for (k = 0; k < 60; k++) { var i = (lo + hi) / 2; if (inst(L, i, n) > a) hi = i; else lo = i; } var m = lo, eff = Math.pow(1 + m, 12) - 1, d = L, D = [L]; for (k = 0; k < n; k++) { d = d * (1 + m) - a; D.push(Math.max(0, d)); } var avg = D.slice(0, n).reduce(function (s, v) { return s + v; }, 0) / n;
      var c = C(), S = newSVG(w, q, 290, 'Debt month by month compared with the full loan'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 16, T: 16, B: 242, x0: 0, x1: n, y0: 0, y1: 1450, xl: 'month', yl: 'owed in euros' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, n, 6), yt: niceTicks(0, 1200, 4) })), bw = (o.R - o.L) / n;
      for (k = 0; k < n; k++) { box(svg, ax.X(k), ax.Y(L), bw + 0.5, ax.Y(D[k]) - ax.Y(L), AMBER, 0.28); box(svg, ax.X(k) + bw * 0.06, ax.Y(D[k]), bw * 0.88, o.B - ax.Y(D[k]), BLUE, 0.65); } line(svg, o.L, ax.Y(L), o.R, ax.Y(L), AMBER, 2); vleg(svg, [[AMBER, 'what the poster charges interest on'], [BLUE, 'what you really owe']], o.L + 12, o.T + 8, fs, c.ink2);
      out.innerHTML = 'Instalment: ' + eur(a) + '. The poster says ' + r + '%. The true yearly rate is <strong>' + (100 * eff).toFixed(1) + '%</strong>, ' + (100 * eff / r).toFixed(1) + ' times as much.<br>On average you owe only ' + eur(avg) + ' of the 1,200 euros.' + NOTE + 'Counted without interest on interest, the true rate is ' + (1200 * m).toFixed(1) + '%.</span>';
    }
    live(draw);
  });

  /* Figure: card */
  mk('fig-fn2-card', function (q) {
    var r = 1.5, p = 2.5, f = 75, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn2-c', 'Rate of the card', 0.5, 3, 0.1, r, '% a month', function (v) { r = v; draw(); }); sld(ctr, 'fn2-p', 'Smallest payment', 1, 10, 0.5, p, '% of the debt', function (v) { p = v; draw(); }); sld(ctr, 'fn2-x', 'Your fixed payment', 20, 400, 5, f, ' €', function (v) { f = v; draw(); }); var out = readout(q), H = 480;
    function run(g) { var d = 3000, P = [[0, d]], z = 0, m = 0; while (d > 0.01 && m < H) { m++; var u = d * r / 100, a = Math.min(d + u, g(d)); z += u; d = d + u - a; P.push([m / 12, d]); } return { P: P, z: z, m: m, end: d <= 0.01 }; }
    function draw() {
      var A = run(function (d) { return Math.max(10, d * p / 100); }), B = run(function () { return f; }), T = Math.max(6, Math.min(40, Math.ceil(Math.max(A.m, B.m) / 12) + 1)), c = C(), S = newSVG(w, q, 300, 'Card debt with smallest and with fixed payment'), svg = S.svg, fs = S.fs, top = Math.min(9000, Math.max(3000, maxOf(A.P.map(function (x) { return x[1]; })), maxOf(B.P.map(function (x) { return x[1]; }))) * 1.05), o = wide({ L: 56, R: S.W - 16, T: 16, B: 252, x0: 0, x1: T, y0: 0, y1: top, xl: 'years', yl: 'still owed in euros' }, S.W, 820, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T, 6), yt: niceTicks(0, top, 4) })), g = clipO(svg, o);
      poly(g, A.P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.6 }); poly(g, B.P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); vleg(svg, [[RED, 'smallest payment'], [BLUE, 'always ' + f + ' euros']], o.R - (S.W < 500 ? 135 : 170), o.T + 10, fs, c.ink2);
      var say = function (R) { return R.end ? (R.m / 12).toFixed(1) + ' years, ' + eur(R.z) + ' interest' : 'not paid off even after 40 years'; };
      out.innerHTML = 'Smallest payment: <strong>' + say(A) + '</strong>.<br>Always ' + f + ' euros: <strong>' + say(B) + '</strong>.' + (f <= 30 * r ? ' This payment does not even cover the interest of ' + eur(30 * r) + '.' : '') + NOTE + 'A debt of 3,000 euros without new purchases. The smallest payment is never less than 10 euros.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why is the first year of a long loan mostly interest?', 'Because the debt is still large', 'Because the bank raises the rate', 'Because of fees', 'Because the instalment is smaller', 'Interest is charged on what is still owed.'],
    ['How is the instalment determined?', 'All payments discounted to today equal the loan', 'Loan divided by the months', 'By chance', 'By the value of the house', 'It is the present value from Part 1.'],
    ['Where does an extra payment go?', 'Entirely into repayment', 'Entirely into interest', 'Half and half', 'Into fees', 'The interest has already been covered by the instalment.'],
    ['When does an extra payment save most?', 'As early as possible', 'In the last year', 'Exactly in the middle', 'It makes no difference', 'It saves interest for all the years that remain.'],
    ['How large is the true rate compared with a flat rate?', 'Almost twice as large', 'Exactly the same', 'Half as large', 'Ten times as large', 'On average only about half the loan is owed.'],
    ['What should one compare when choosing a loan?', 'The annual percentage rate', 'Only the instalment', 'The colour of the brochure', 'Only the term', 'It includes fees and dates.'],
    ['Why does paying the smallest amount take so long?', 'The payment shrinks along with the debt', 'The rate rises each month', 'The bank loses the money', 'The debt grows by itself', 'So the end moves further and further away.'],
    ['A debt of 1,000 euros costs 2% a month. What does an instalment of 20 euros do?', 'The debt stays as it is', 'It is gone after 50 months', 'It halves in a year', 'It doubles', '20 euros is exactly the interest.'],
    ['What was the problem with American house loans in the 1920s?', 'The whole debt was due after a few years', 'They ran for 100 years', 'There was no interest', 'They were paid in gold', 'When the banks did not renew them, people lost their homes.'],
    ['After 15 of 30 years, how much of a loan at 4% has been repaid?', 'About a third', 'Exactly half', 'Three quarters', 'All of it', 'Most of the repayment comes in the second half.']
  ]);
