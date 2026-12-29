  var ERAS = [{ name: 'Old customs', color: '#2563eb' }, { name: 'Theory', color: '#d97706' }, { name: 'Billions', color: '#0d9488' }];
  var EVENTS = [
    { year: '193', icon: '🏛️', era: 0, sec: 1, title: 'An empire for sale', text: 'The Praetorian Guard auctions the throne of Rome.' },
    { year: '1797', icon: '✒️', era: 0, sec: 3, title: 'Goethe’s envelope', text: 'The poet sells a manuscript by a rule that resembles the second price.' },
    { year: '1961', icon: '✉️', era: 1, sec: 3, title: 'The second price', text: 'William Vickrey builds an auction in which honesty pays.' },
    { year: '1971', icon: '🛢️', era: 1, sec: 5, title: 'The winner’s curse', text: 'Three oil engineers notice why winners earn so little.' },
    { year: '1994', icon: '📡', era: 2, sec: 6, title: 'Frequencies', text: 'The United States auctions radio frequencies in many simultaneous rounds.' },
    { year: '2002', icon: '🔎', era: 2, sec: 6, title: 'Clicks', text: 'Advertising places beside web searches are sold by a kind of second price.' },
    { year: '2020', icon: '🏅', era: 2, sec: 6, title: 'A Nobel Prize for auctions', text: 'For Paul Milgrom and Robert Wilson.' }
  ];
/* figures */
  /* Figure: bid */
  mk('fig-gs7-bid', function (q) {
    var ru = 0, n = 3, b = 40, v = 80, sd = 1, tot = 0, cnt = 0, won = 0, bst = 0, L = null, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Pay your own bid', 'Pay the second bid'], function (i) { ru = i; set(i); fresh(); }); set(0); sld(ctr, 'gs7-n', 'Rivals', 1, 9, 1, n, '', function (x) { n = x; fresh(); }); sld(ctr, 'gs7-b', 'Your bid', 0, 120, 1, b, '€', function (x) { b = x; draw(); }); acts(ctr, ['Bid', 'New round'], function (i) { if (i) next(); else go(); draw(); }); var out = readout(q), r = warm(77);
    function fresh() { tot = cnt = won = bst = 0; L = null; v = 80; draw(); } function next() { v = Math.round(20 + 80 * r()); L = null; } function go() { if (L) next(); var V = [], i; for (i = 0; i < n; i++) { var x = 100 * r(); V.push(ru ? x : x * n / (n + 1)); } var m = maxOf(V), y = b > m; L = { V: V, m: m, y: y, g: y ? v - (ru ? m : b) : 0 }; cnt++; tot += L.g; if (y) won++; var o = ru ? v : v * n / (n + 1); if (o > m) bst += v - (ru ? m : o); }
    function draw() {
      var c = C(), S = newSVG(w, q, 190, 'Bids on a scale'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 40, 680), x0 = (S.W - W0) / 2, X = function (e) { return x0 + W0 * e / 120; }, i; line(svg, x0, 130, x0 + W0, 130, c.muted, 1.5); for (i = 0; i <= 120; i += 20) { line(svg, X(i), 130, X(i), 136, c.muted); txt(svg, X(i), 152, '€' + i, { size: fs(10), fill: c.muted }); } line(svg, X(v), 40, X(v), 130, GREEN, 2, '5 4'); txt(svg, X(v), 30, 'worth €' + v + ' to you', { size: fs(11), fill: GREEN, weight: 700, anchor: v > 90 ? 'end' : 'middle' }); if (L) L.V.forEach(function (e) { line(svg, X(e), 130, X(e), 92, BLUE, 3); dot(svg, X(e), 90, 6, BLUE, c.surface); }); line(svg, X(b), 130, X(b), 66, RED, 4); dot(svg, X(b), 64, 8, RED, c.surface); if (L && L.y) { var pr = ru ? L.m : b; txt(svg, X(pr), 178, '▲ price €' + pr.toFixed(0), { size: fs(11), fill: c.ink, weight: 700 }); }
      out.innerHTML = (L ? L.y ? '<strong>You win</strong> and pay €' + (ru ? L.m : b).toFixed(0) + '. ' + (L.g >= 0 ? 'Gain €' + L.g.toFixed(0) + '.' : '<strong>Loss €' + (-L.g).toFixed(0) + '.</strong>') : '<strong>You lose.</strong> The highest bid was €' + L.m.toFixed(0) + (v > L.m + 1 ? ', less than it was worth to you.' : '.') : 'The rivals have sealed their bids. What do you write?') + '<br>' + (cnt ? cnt + ' rounds, ' + won + ' won, total €' + tot.toFixed(0) + '. The theory would have made €' + bst.toFixed(0) + '.' : ru ? 'Tip: with this rule nothing beats the truth.' : 'Tip: in balance one bids ' + n + '/' + (n + 1) + ' of the value.') + NOTE + 'Values are drawn evenly between €0 and €100, and yours is at least €20. The rivals bid as the theory advises. Red: you, blue: the rivals.</span>';
    }
    live(draw);
  });

  /* Figure: format */
  mk('fig-gs7-format', function (q) {
    var n = 4, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs7-fn', 'Bidders', 2, 20, 1, n, '', function (x) { n = x; draw(); }); acts(ctr, ['Another 5,000 auctions'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(sd), A = [], B = [], i, j; for (i = 0; i < 5000; i++) { var a = 0, b = 0; for (j = 0; j < n; j++) { var x = 100 * r(); if (x > a) { b = a; a = x; } else if (x > b) b = x; } A.push(a * (n - 1) / n); B.push(b); } var ma = sum(A) / 5000, mb = sum(B) / 5000, c = C(), S = newSVG(w, q, 260, 'Takings in 5,000 auctions'), svg = S.svg, fs = S.fs, ha = hist(A, 0, 100, 40), hb = hist(B, 0, 100, 40), mx = maxOf(ha.concat(hb)), o = wide({ L: 50, R: S.W - 14, T: 20, B: 210, x0: 0, x1: 100, y0: 0, y1: mx * 1.08, xl: 'takings of the seller, €', yl: 'auctions' }, S.W, 720, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, mx, 4) })); bars(svg, ax, ha, 0, 100, 1, RED, 0.5); bars(svg, ax, hb, 0, 100, 1, BLUE, 0.4); vline(svg, ax, o, ma, RED); vline(svg, ax, o, mb, BLUE); vleg(svg, [[RED, 'first price'], [BLUE, 'second price']], o.L + 12, o.T + 6, fs, c.ink2);
      out.innerHTML = 'Average: first price <strong>€' + ma.toFixed(1) + '</strong>, second price <strong>€' + mb.toFixed(1) + '</strong>. The theory says €' + (100 * (n - 1) / (n + 1)).toFixed(1) + ' for both.<br>One more bidder would bring €' + (100 * (n / (n + 2) - (n - 1) / (n + 1))).toFixed(1) + ' more.' + NOTE + 'The first price varies less, the average is the same. Values are drawn evenly between €0 and €100, and everyone bids as in balance: (n − 1)/n of the value, or the full value.</span>';
    }
    live(draw);
  });

  /* Figure: jar */
  mk('fig-gs7-jar', function (q) {
    var n = 8, s = 0, e = 15, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs7-jn', 'Bidders', 2, 40, 1, n, '', function (x) { n = x; draw(); }); sld(ctr, 'gs7-e', 'Typical error', 2, 30, 1, e, '€', function (x) { e = x; draw(); }); sld(ctr, 'gs7-s', 'All bid below estimate by', 0, 60, 1, s, '€', function (x) { s = x; draw(); }); acts(ctr, ['New guesses'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(sd * 3), E = [], i, j, tr = 100, g = 0, up = 0, R2 = warm(5); for (i = 0; i < n; i++) E.push(tr + e * gauss(r)); for (i = 0; i < 1500; i++) { var m = -1e9; for (j = 0; j < n; j++) m = Math.max(m, e * gauss(R2)); g += s - m; up += m; } g /= 1500; up /= 1500; var c = C(), S = newSVG(w, q, 200, 'Estimates of the jar and the winner'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 40, 720), x0 = (S.W - W0) / 2, X = function (v) { return x0 + W0 * Math.max(0, Math.min(200, v)) / 200; }; line(svg, x0, 150, x0 + W0, 150, c.muted, 1.5); for (i = 0; i <= 200; i += 50) { line(svg, X(i), 150, X(i), 156, c.muted); txt(svg, X(i), 172, '€' + i, { size: fs(10), fill: c.muted }); } line(svg, X(tr), 24, X(tr), 150, GREEN, 2.2); txt(svg, X(tr), 16, 'true value', { size: fs(11), fill: GREEN, weight: 700 }); var k = E.indexOf(maxOf(E)); E.forEach(function (v, i) { var y = 138 - (i * 37 % 90); dot(svg, X(v - s), y, i === k ? 8 : 5, i === k ? RED : BLUE, c.surface); }); var b = E[k] - s; txt(svg, X(b), 192, '▲ winning bid €' + b.toFixed(0), { size: fs(11), fill: RED, weight: 700, anchor: b > 160 ? 'end' : 'middle' });
      var av = sum(E) / n; out.innerHTML = 'The winner pays €' + b.toFixed(0) + ' for €100: ' + (b > 100 ? '<strong>a loss of €' + (b - 100).toFixed(0) + '</strong>' : 'a gain of €' + (100 - b).toFixed(0)) + '. The average estimate was €' + av.toFixed(0) + '.<br>Over 1,500 jars the winner ' + (g < 0 ? 'loses' : 'gains') + ' <strong>€' + Math.abs(g).toFixed(1) + '</strong> on average. To break even, everybody would have to bid ' + up.toFixed(0) + ' below the estimate.' + NOTE + 'The jar contains €100, but nobody knows. All estimates are fair on average. Each pays their own bid. Dots: bids.</span>';
    }
    live(draw);
  });

  /* Figure: slots */
  mk('fig-gs7-slots', function (q) {
    var b = 100, v = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs7-v', 'A click is worth to you', 20, 120, 5, v, '', function (x) { v = x; draw(); }); sld(ctr, 'gs7-sb', 'Your bid', 5, 120, 1, b, '', function (x) { b = x; draw(); }); var out = readout(q), O = [['Shop A', 80], ['Shop B', 40], ['Shop C', 10]], CL = [200, 180, 100, 0];
    function res(b) { var k = O.filter(function (o) { return o[1] >= b; }).length, p = k < 3 ? O[k][1] : 0; return [k, p, CL[k] * (v - p) / 10]; }
    function draw() {
      var f = function (x) { return '€' + (x / 10).toFixed(2); }; setVal(ctr, 'gs7-v', f(v)); setVal(ctr, 'gs7-sb', f(b)); var R = res(b), c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, big ? 250 : 420, 'Places for advertisements and your gain for each bid'), svg = S.svg, fs = S.fs, W0 = big ? S.W * 0.46 : S.W - 20, L = O.map(function (o) { return o.slice(); }), i; L.splice(R[0], 0, ['You', b]); for (i = 0; i < 4; i++) { var y = 14 + 46 * i, u = L[i][0] === 'You', pay = i < 3 ? L[i + 1][1] : 0; box(svg, 10, y, W0 - 10, 38, u ? RED : c.muted, u ? 0.16 : 0.08, u ? RED : c.border); txt(svg, 20, y + 17, (i < 3 ? 'Place ' + (i + 1) : 'No place') + ': ' + L[i][0], { size: fs(11), fill: u ? RED : c.ink, weight: 700, anchor: 'start' }); txt(svg, 20, y + 32, i < 3 ? CL[i] + ' clicks a day, pays ' + f(pay) + ' each' : 'bid too low', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); txt(svg, W0 - 8, y + 24, 'bid ' + f(L[i][1]), { size: fs(10), fill: c.ink2, anchor: 'end' }); }
      var o = big ? { L: W0 + 60, R: S.W - 14, T: 16, B: 200 } : { L: 48, R: S.W - 12, T: 214, B: 370 }, mx = 100, mn = 0; for (i = 5; i <= 120; i++) { mx = Math.max(mx, res(i)[2]); mn = Math.min(mn, res(i)[2]); } var ax = axes(svg, c, fs, ext(o, { x0: 5, x1: 120, y0: mn * 1.1, y1: mx * 1.1, xt: [20, 60, 100].map(function (x) { return [x, '€' + x / 10]; }), yt: niceTicks(mn, mx, 4), xl: 'your bid', yl: 'your gain a day, €' })), P = []; for (i = 5; i <= 120; i++) P.push([i, res(i)[2]]); poly(svg, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); vline(svg, ax, o, v, GREEN); dot(svg, ax.X(b), ax.Y(R[2]), 7, RED, c.surface);
      var t = res(v)[2], best = maxOf(P.map(function (p) { return p[1]; })), at = P.filter(function (p) { return p[1] > best - 1e-9; }); out.innerHTML = 'You get ' + (R[0] < 3 ? '<strong>place ' + (R[0] + 1) + '</strong>' : 'no place') + ' and gain <strong>€' + R[2].toFixed(0) + '</strong> a day.<br>' + (best > t + 0.5 ? 'With the true value as a bid it would be €' + t.toFixed(0) + '. Best is a bid between ' + f(at[0][0]) + ' and ' + f(at[at.length - 1][0]) + ' with €' + best.toFixed(0) + ': <strong>here the truth does not pay.</strong>' : 'Bidding the true value (green) is as good as anything here.') + NOTE + 'Invented numbers. Three places, each pays the bid of the next below. In real life the quality of the advertisement counts as well.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why are things auctioned instead of simply priced?', 'The seller does not know what they are worth to the buyers', 'It is quicker', 'It is cheaper for buyers', 'It is the law', 'The bids reveal it.'],
    ['What should you bid in a second-price auction?', 'Exactly what it is worth to you', 'Half', 'As much as possible', 'A little more than the second', 'It is a dominant strategy.'],
    ['What should you bid if you pay your own bid?', 'Less than your value', 'Exactly your value', 'More than your value', 'Zero', 'In balance (n − 1)/n of the value.'],
    ['Which auction brings the seller most on average under simple conditions?', 'All the same', 'First price', 'Second price', 'The falling price', 'Bidders adapt to the rule.'],
    ['What really helps the seller?', 'More bidders', 'A louder hammer', 'Secret rules', 'Fewer bidders', 'Each additional bidder raises the expected price.'],
    ['What is the winner’s curse?', 'Whoever wins has usually overestimated most', 'Winners are unlucky', 'Winners must pay double', 'Winning costs friends', 'It appears if the value is the same for all but uncertain.'],
    ['Who described it first?', 'Engineers of an oil company', 'Roman senators', 'Search engines', 'William Vickrey', 'In 1971, about oil fields in the Gulf of Mexico.'],
    ['What should you do with many rivals for a jar of coins?', 'Bid more cautiously', 'Bid more', 'Bid the estimate', 'Bid first', 'The highest of many estimates is further off.'],
    ['What do advertisers pay beside a web search?', 'About the bid of the one below', 'Their own bid', 'A fixed price', 'Nothing', 'It resembles Vickrey’s rule but does not reward the truth.'],
    ['What is mechanism design?', 'Choosing rules that lead to the desired result', 'Building machines', 'Repairing auctions', 'Writing contracts', 'Game theory backwards.']
  ]);
