  var ERAS = [{ name: 'States borrow', color: '#0d9488' }, { name: 'Mathematics', color: '#2563eb' }, { name: 'Accidents', color: '#dc2626' }];
  var EVENTS = [
    { year: '12th century', icon: '🛶', era: 0, sec: 3, title: 'Venice borrows', text: 'The republic makes its rich citizens lend it money and pays them interest. Soon these claims are bought and sold.' },
    { year: '1648', icon: '🐐', era: 0, sec: 1, title: 'The goatskin', text: 'A Dutch water board borrows money for a dyke and promises interest for ever.' },
    { year: '1694', icon: '🏦', era: 0, sec: 3, title: 'The Bank of England', text: 'It is founded to lend the king money for a war.' },
    { year: '1938', icon: '⚖️', era: 1, sec: 4, title: 'The balance point', text: 'Frederick Macaulay introduces duration in a thick book about interest rates.' },
    { year: '2015', icon: '💶', era: 0, sec: 1, title: '136.20 euros', text: 'A curator from Yale collects twelve years of interest on the goatskin.' },
    { year: '2020', icon: '💯', era: 0, sec: 3, title: 'A hundred years at 0.85%', text: 'Austria borrows for a century at a rate that was never so low.' },
    { year: '2023', icon: '📉', era: 2, sec: 5, title: 'Silicon Valley Bank', text: 'Rising rates have made its bonds cheap. When customers want their money, it is closed.' }
  ];
/* figures */
  // price of a bond with yearly coupon cp (in %), n years, at yield y (in %), per 100
  function bond(cp, n, y) { y /= 100; return Math.abs(y) < 1e-9 ? 100 + cp * n : cp * (1 - Math.pow(1 + y, -n)) / y + 100 * Math.pow(1 + y, -n); }
  /* Figure: seesaw */
  mk('fig-fn3-seesaw', function (q) {
    var y = 5, n = 10, k = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn3-y', 'Rate on the market', 0.5, 10, 0.1, y, '%', function (v) { y = v; draw(); }); sld(ctr, 'fn3-n', 'Years left', 1, 50, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'fn3-k', 'Coupon of the old bond', 0, 8, 0.5, k, ' €', function (v) { k = v; draw(); }); var out = readout(q);
    function draw() {
      var p = bond(k, n, y), c = C(), S = newSVG(w, q, 320, 'Bond price against interest rate, with a seesaw'), svg = S.svg, fs = S.fs, hi = Math.max(130, Math.min(300, bond(k, n, 0.5) * 1.04)), nar = S.W < 560, cx = nar ? S.W / 2 : S.W * 0.2, cy = nar ? 62 : 150, L = nar ? 105 : Math.min(120, S.W * 0.16), a = Math.max(-0.42, Math.min(0.42, (y - k) * 0.09)); if (nar) { S = newSVG(w, q, 420, 'Bond price against interest rate, with a seesaw'); svg = S.svg; }
      shape(svg, [[cx, cy], [cx - 16, cy + 34], [cx + 16, cy + 34]], { fill: c.muted }); var x1 = cx - L * Math.cos(a), y1 = cy + L * Math.sin(a), x2 = cx + L * Math.cos(a), y2 = cy - L * Math.sin(a); line(svg, x1, y1, x2, y2, c.ink2, 5); dot(svg, x1, y1 - 12, 11, BLUE, c.surface); dot(svg, x2, y2 - 12, 11, RED, c.surface); txt(svg, x1, y1 - 30, 'price', { size: fs(10), fill: BLUE, weight: 700 }); txt(svg, x2, y2 - 30, 'rate', { size: fs(10), fill: RED, weight: 700 });
      var o = nar ? { L: 50, R: S.W - 14, T: 130, B: 372 } : { L: S.W * 0.43, R: S.W - 16, T: 16, B: 272 }; o.x0 = 0.5; o.x1 = 10; o.y0 = 0; o.y1 = hi; o.xl = 'rate on the market in %'; o.yl = 'price in euros'; var ax = axes(svg, c, fs, ext(o, { xt: niceTicks(1, 10, 5), yt: niceTicks(0, hi, 5) }));
      hline(svg, ax, o, 100, c.faint); fplot(svg, ax, o, function (x) { return bond(k, n, x); }, { stroke: BLUE, 'stroke-width': 2.6 }, 160); vline(svg, ax, o, y, RED); dot(svg, ax.X(y), ax.Y(Math.min(p, hi)), 5.5, BLUE, c.surface);
      out.innerHTML = 'New bonds pay ' + y.toFixed(1) + '%. The old one with a coupon of ' + k + ' euros is worth <strong>' + eur(p) + '</strong>.<br>' + (Math.abs(p - 100) < 0.05 ? 'Old and new are equally good.' : p < 100 ? 'Whoever has to sell now loses ' + (100 - p).toFixed(1) + '%.' : 'Whoever sells now gains ' + (p - 100).toFixed(1) + '%.') + NOTE + 'Bought at 100 euros. At the end it pays back 100 euros whatever the market does.</span>';
    }
    live(draw);
  });

  /* Figure: beam */
  mk('fig-fn3-beam', function (q) {
    var n = 10, k = 4, y = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn3-bn', 'Term', 1, 30, 1, n, ' years', function (v) { n = v; draw(); }); sld(ctr, 'fn3-bk', 'Coupon', 0, 15, 0.5, k, ' €', function (v) { k = v; draw(); }); sld(ctr, 'fn3-by', 'Rate', 0.5, 12, 0.5, y, '%', function (v) { y = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Present values of the payments hanging on a beam'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 50, 760), x0 = (S.W - W) / 2, X = function (t) { return x0 + W * t / Math.max(n, 5); }, by = 60, P = 0, D = 0, V = [], t; for (t = 1; t <= n; t++) { var v = (k + (t === n ? 100 : 0)) / Math.pow(1 + y / 100, t); V.push(v); P += v; D += t * v; } D /= P; var mx = maxOf(V);
      line(svg, X(0) - 6, by, X(Math.max(n, 5)) + 6, by, c.ink2, 4); V.forEach(function (v, i) { var s = 46 * Math.sqrt(v / mx), xx = X(i + 1); line(svg, xx, by, xx, by + 22, c.muted, 1); box(svg, xx - Math.min(s, i === n - 1 ? 34 : W / Math.max(n, 5) * 0.86) / 2, by + 22, Math.min(s, i === n - 1 ? 34 : W / Math.max(n, 5) * 0.86), v / mx * 118 + 1.5, i === n - 1 ? BLUE : TEAL, 0.75); });
      for (t = 0; t <= Math.max(n, 5); t += Math.max(n, 5) > 12 ? 5 : 1) txt(svg, X(t), by - 10, String(t), { size: fs(9.5), fill: c.muted }); shape(svg, [[X(D), by + 2], [X(D) - 13, by + 30], [X(D) + 13, by + 30]], { fill: RED, 'fill-opacity': 0.85 }); line(svg, X(D), by + 30, X(D), 222, RED, 1.2, '4 4'); txt(svg, Math.max(70, Math.min(S.W - 70, X(D))), 238, 'balance: ' + D.toFixed(2) + ' years', { size: fs(11), fill: RED, weight: 700 });
      txt(svg, S.W / 2, 260, 'weight = value today of the payment in that year', { size: fs(9.5), fill: c.ink2 });
      var P1 = bond(k, n, y + 1); out.innerHTML = 'Price: ' + eur(P) + '. Duration: <strong>' + D.toFixed(2) + ' years</strong>.<br>If the rate rises by one point, the price falls by ' + (100 * (1 - P1 / P)).toFixed(2) + '%. The balance point predicts ' + (D / (1 + y / 100)).toFixed(2) + '%.' + NOTE + 'For the slope the duration is divided by 1 plus the rate. ' + (k === 0 ? 'Without coupons there is only one weight, at the end.' : 'Larger coupons pull the balance point to the left.') + '</span>';
    }
    live(draw);
  });

  /* Figure: life */
  mk('fig-fn3-life', function (q) {
    var seed = 5, s = 0.9, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn3-s', 'Restlessness of the rate', 0, 2, 0.1, s, ' points a year', function (v) { s = v; draw(); }); acts(ctr, ['New interest rates'], function () { seed++; draw(); }); var out = readout(q), T = [2, 10, 30], CL = [GREEN, BLUE, RED];
    function draw() {
      var r = warm(seed), y = 3, M = 24, N = 30 * M, R = [3], i, j; for (i = 1; i <= N; i++) { y = Math.max(0.1, y + 0.12 * (3 - y) / M + s * gauss(r) / Math.sqrt(M)); R.push(y); }
      var P = T.map(function (n) { var a = []; for (i = 0; i <= n * M; i++) { var left = n - i / M, z = R[i] / 100, v = 0, whole = Math.ceil(left - 1e-9), fr = whole - left; for (j = 0; j < whole; j++) v += 3 * Math.pow(1 + z, -(j + 1 - fr)); v += 100 * Math.pow(1 + z, -left) - 3 * fr; a.push([i / M, i === n * M ? 100 : v]); } return a; }), all = P[2].map(function (p) { return p[1]; }), lo = Math.min(70, minOf(all) - 4), hi = Math.max(125, maxOf(all) + 4);
      var c = C(), S = newSVG(w, q, 380, 'Interest rate and prices of three bonds over time'), svg = S.svg, fs = S.fs, o1 = wide({ L: 50, R: S.W - 14, T: 12, B: 88, x0: 0, x1: 30, y0: 0, y1: Math.max(6, maxOf(R) * 1.1), yl: 'rate %' }, S.W, 820, 50), a1 = axes(svg, c, fs, ext(o1, { xt: [], yt: niceTicks(0, o1.y1, 3) })); poly(svg, R.map(function (v, i) { return [i / M, v]; }), a1.X, a1.Y, { stroke: AMBER, 'stroke-width': 1.6 });
      var o = wide({ L: 50, R: S.W - 14, T: 110, B: 332, x0: 0, x1: 30, y0: lo, y1: hi, xl: 'years', yl: 'price in euros' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 6), yt: niceTicks(lo, hi, 5) })); hline(svg, ax, o, 100, c.muted); [2, 1, 0].forEach(function (k) { poly(svg, P[k], ax.X, ax.Y, { stroke: CL[k], 'stroke-width': 1.8 }); dot(svg, ax.X(T[k]), ax.Y(100), 4.5, CL[k], c.surface); }); T.forEach(function (n, i) { var xx = o.R - 215 + i * 74; line(svg, xx, 104, xx + 14, 104, CL[i], 3); txt(svg, xx + 18, 108, n + ' years', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); });
      out.innerHTML = 'Lowest price on the way: ' + T.map(function (n, i) { return n + ' years: <strong>' + eur(minOf(P[i].map(function (p) { return p[1]; }))) + '</strong>'; }).join(', ') + '.<br>In the end each pays 100 euros.' + NOTE + 'All three pay 3 euros a year and cost 100 at the start. The rates (orange) are invented by chance. Coupons that have built up are not counted in the price.</span>';
    }
    live(draw);
  });

  /* Figure: spread */
  mk('fig-fn3-spread', function (q) {
    var p = 3, R = 40, seed = 3, Y = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn3-p', 'Fail each year', 0, 15, 0.5, p, '%', function (v) { p = v; draw(); }); sld(ctr, 'fn3-R', 'Saved after a failure', 0, 90, 5, R, '%', function (v) { R = v; draw(); }); acts(ctr, ['Another hundred'], function () { seed++; draw(); }); var out = readout(q);
    function fair() { return 100 * (1.03 - p / 100 * R / 100) / (1 - p / 100) - 100; }
    function sim(r, y) { var F = [], sum = 0, i, t; for (i = 0; i < 100; i++) { var f = 0; for (t = 1; t <= Y; t++) if (!f && r() * 100 < p) f = t; F.push(f); var v = 0; for (t = 1; t <= Y; t++) { if (f && t === f) { v += R * Math.pow(1.03, Y - t); break; } v += y * Math.pow(1.03, Y - t) + (t === Y ? 100 : 0); } sum += v; } return { F: F, m: sum / 100 }; }
    function draw() {
      var y = fair(), A = sim(warm(seed * 7 + 1), y), safe = 100 * Math.pow(1.03, Y), r = warm(99), worse = 0, tot = 200, i; for (i = 0; i < tot; i++) if (sim(r, y).m < safe - 1e-9) worse++; var c = C(), S = newSVG(w, q, 236, 'One hundred borrowers, those that fail in red'), svg = S.svg, fs = S.fs, cols = 20, d = Math.min(34, (S.W - 30) / cols), x0 = (S.W - cols * d) / 2, nf = 0;
      A.F.forEach(function (f, i) { var x = x0 + (i % cols + 0.5) * d, yy = 24 + (Math.floor(i / cols) + 0.5) * Math.max(d, 26); if (f) nf++; dot(svg, x, yy, d * 0.36, f ? RED : TEAL, 'none'); if (f && d > 20) txt(svg, x, yy + 4, String(f), { size: Math.min(12, d * 0.55), fill: '#fff', weight: 700 }); }); txt(svg, S.W / 2, 228, d > 20 ? 'red: failed, with the year in which it happened' : 'red: failed within five years', { size: fs(9.5), fill: c.ink2 });
      out.innerHTML = 'Safe loans pay 3%. Just to come out even, these must pay <strong>' + y.toFixed(2) + '%</strong>. The spread is ' + (y - 3).toFixed(2) + ' points.<br>Here <strong>' + nf + '</strong> of 100 failed within five years. 100 euros became ' + eur(A.m) + ', and with safe loans ' + eur(safe) + '.' + NOTE + (p ? 'In ' + Math.round(100 * worse / tot) + '% of ' + tot + ' trials the shaky hundred did worse than the safe ones. Coming out even on average is not much comfort.' : 'If nobody fails, there is no spread.') + '</span>';
    }
    live(draw);
  });

  quiz([
    ['What is a bond?', 'A loan that can be bought and sold', 'A share in a company', 'A kind of insurance', 'A bank account', 'It pays interest and, as a rule, the amount back at the end.'],
    ['What happens to old bonds when interest rates rise?', 'Their price falls', 'Their price rises', 'Their coupon rises', 'Nothing at all', 'New bonds pay more, so nobody wants the old ones at the old price.'],
    ['Which bond reacts most strongly to the rate?', 'One that runs for a long time with small coupons', 'One that ends next month', 'One with large coupons and two years', 'All react equally', 'Its payments lie far in the future.'],
    ['What is duration?', 'The balance point of the payments in time', 'The date of issue', 'The number of owners', 'The time needed to sell', 'Each payment is weighted with its present value.'],
    ['A bond has a duration of 5 years and the rate falls by one point. What happens?', 'The price rises by about 5%', 'The price falls by about 5%', 'The price rises by 1%', 'The coupon rises by 5 euros', 'The duration is also the slope.'],
    ['A bond that pays for ever costs coupon divided by rate. What happens if the rate doubles?', 'The price halves', 'The price doubles', 'It stays the same', 'It becomes zero', 'As with the goatskin.'],
    ['Why did Silicon Valley Bank make a loss on safe bonds?', 'It had to sell them before the end', 'The state did not pay', 'The bonds were forged', 'They were lost', 'Rates had risen, so the price was low.'],
    ['What does a price do as the end of a safe bond approaches?', 'It is drawn towards the amount paid back', 'It becomes ever wilder', 'It falls to zero', 'It doubles', 'There is less and less left to discount.'],
    ['What is a spread?', 'The extra interest for doubtful borrowers', 'The time between coupons', 'A tax', 'The width of the paper', 'It makes up for the loans that fail.'],
    ['Why can the belief in a failure bring it about?', 'It drives up the interest and makes the debt heavier', 'It is forbidden by law', 'It makes the coupons smaller', 'It cannot', 'A circle that feeds itself.']
  ]);
