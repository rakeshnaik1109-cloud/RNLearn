  var ERAS = [{ name: 'Bubbles', color: '#d97706' }, { name: 'Runs', color: '#dc2626' }, { name: 'Understanding and rules', color: '#2563eb' }];
  var EVENTS = [
    { year: '1637', icon: '🌷', era: 0, sec: 6, title: 'Tulips', text: 'In February the trade in tulip bulbs collapses in the Netherlands. The ruin was invented later.' },
    { year: '1720', icon: '🍎', era: 0, sec: 6, title: 'Newton speculates', text: 'Isaac Newton loses a fortune with shares of the South Sea Company.' },
    { year: '1866', icon: '🏦', era: 1, sec: 1, title: 'Overend, Gurney & Co.', text: 'The collapse of a large London house sets off a run on many banks.' },
    { year: '1873', icon: '🚒', era: 2, sec: 7, title: 'Lend freely', text: 'Walter Bagehot describes how a central bank should fight a panic.' },
    { year: '1933', icon: '🛡️', era: 2, sec: 7, title: 'Guaranteed', text: 'After thousands of bank failures the United States introduces insurance of deposits.' },
    { year: '1983', icon: '⚖️', era: 2, sec: 3, title: 'Two states of balance', text: 'Diamond and Dybvig explain why a healthy bank can collapse.' },
    { year: '2007', icon: '🧍', era: 1, sec: 1, title: 'Northern Rock', text: 'People stand in line in front of a British bank. A year later the crisis reaches the whole world.' },
    { year: '2023', icon: '📱', era: 1, sec: 7, title: 'A run by telephone', text: 'At Silicon Valley Bank customers ask for 42 billion dollars on one day.' }
  ];
/* figures */
  /* Figure: run */
  mk('fig-fn9-run', function (q) {
    var ru = 10, ca = 20, on = [0, 0], seed = 3, st, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn9-r', 'Strength of the rumour', 2, 40, 2, ru, '%', function (v) { ru = v; reset(); draw(); }); sld(ctr, 'fn9-c', 'Cash in the bank', 5, 60, 5, ca, ' of 100', function (v) { ca = v; reset(); draw(); }); toggles(ctr, ['State guarantees deposits', 'Central bank lends'], on, function () { draw(); }); acts(ctr, ['Next hour', 'To the end', 'Start again'], function (i) { if (i === 2) { seed++; reset(); } else { var n = i ? 40 : 1; while (n--) step(); } draw(); }); var out = readout(q);
    function reset() { var r = warm(seed), T = [], i; for (i = 0; i < 100; i++) T.push((i + 0.5) / 100); for (i = 99; i > 0; i--) { var j = Math.floor(r() * (i + 1)), z = T[i]; T[i] = T[j]; T[j] = z; } st = { T: T, s: new Array(100).fill(0), x: 0, cash: ca, loans: 100 - ca, cb: 0, h: 0, bust: 0, still: 0, sold: 0 }; }
    // a guarantee calms the rumour; without help fear jumps as soon as half of the cash has gone
    function step() {
      if (st.bust || st.still) return; st.h++; var a = on[0] ? 0.15 : on[1] ? 0.5 : st.cash < ca / 2 ? 1.7 : 0.6, sig = ru / 100 * (on[0] ? 0.4 : 1) + a * st.x / 100, go = [], i; for (i = 0; i < 100; i++) if (!st.s[i] && st.T[i] < sig) go.push(i); go.sort(function (p, r) { return st.T[p] - st.T[r]; }); go = go.slice(0, 20); if (!go.length) { st.still = 1; return; }
      go.forEach(function (i) { if (st.bust) return; if (st.cash < 1) { if (on[1] && st.cb + 1 <= st.loans) { st.cb++; st.cash++; } else { var need = (1 - st.cash) / 0.6, fr = st.loans - st.cb; if (need > fr + 1e-9) { st.bust = 1; return; } st.loans -= need; st.sold += need; st.cash = 1; } } st.cash -= 1; st.s[i] = 1; st.x++; });
    }
    function draw() {
      var c = C(), S = newSVG(w, q, 290, 'One hundred savers and the bank’s money'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 720), x0 = (S.W - W) / 2, d = Math.min(25, W * 0.52 / 10), gx = x0 + 10, i; for (i = 0; i < 100; i++) dot(svg, gx + (i % 10 + 0.5) * d, 22 + (Math.floor(i / 10) + 0.5) * 24, Math.min(d, 24) * 0.38, st.s[i] ? AMBER : st.bust ? RED : TEAL, 'none'); [['has the money', AMBER], [st.bust ? 'too late' : 'stays calm', st.bust ? RED : TEAL]].forEach(function (p, i) { dot(svg, gx + 8 + i * Math.min(130, W * 0.33), 278, 5, p[1], 'none'); txt(svg, gx + 18 + i * Math.min(130, W * 0.33), 282, p[0], { size: fs(9.5), fill: c.ink2, anchor: 'start' }); });
      var bx = x0 + W * 0.7, bw = Math.min(76, W * 0.2), y = function (v) { return 262 - v * 2.3; }, cash = Math.max(0, st.cash), h = 0; [[st.loans, BLUE, 'loans'], [cash, GREEN, 'cash']].forEach(function (p) { if (p[0] > 0.4) { box(svg, bx, y(h + p[0]), bw, y(h) - y(h + p[0]), p[1], 0.7); if (p[0] > 5) txt(svg, bx + bw / 2, (y(h) + y(h + p[0])) / 2 + 4, p[2] + ' ' + Math.round(p[0]), { size: fs(9.5), fill: '#fff', weight: 700 }); } h += p[0]; }); line(svg, bx - 10, 262, bx + bw + 10, 262, c.muted, 1.2); var ow = 100 - st.x + st.cb; line(svg, bx - 14, y(ow), bx + bw + 14, y(ow), RED, 2, '5 3'); txt(svg, bx + bw / 2, y(ow) - 6, 'owed ' + ow, { size: fs(9.5), fill: RED, weight: 700 }); txt(svg, bx + bw / 2, 282, 'the bank', { size: fs(9.5), fill: c.ink2 });
      var gap = ow - st.loans - cash; out.innerHTML = 'Hour ' + st.h + '. <strong>' + st.x + '</strong> of 100 have fetched their money. ' + (st.bust ? '<strong>The bank has collapsed.</strong><br>' + (100 - st.x) + ' savers came too late. For the loans sold in a hurry the bank got only 60%.' : st.still ? '<strong>It is quiet again.</strong><br>' + (gap > 0.5 ? 'But the emergency sales have cost ' + Math.round(gap) + '. The bank is damaged.' : 'The bank has survived' + (st.cb ? ' with ' + st.cb + ' borrowed from the central bank' : '') + '.') : st.h ? '<br>' + (st.sold ? 'The bank is selling loans at 60% of their value.' : st.cash < ca / 2 ? 'The cash is running short. People notice.' : 'The queue is growing.') : '<br>A rumour is going round. Press “Next hour”.') + NOTE + 'Each saver goes as soon as fear exceeds a personal limit. Fear grows with the queue, and faster when cash runs short. Everyone has deposited 1.</span>';
    }
    reset(); step(); live(draw);
  });

  /* Figure: lever */
  mk('fig-fn9-lever', function (q) {
    var L = 10, p = -5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn9-L', 'Assets for each own euro', 1, 40, 1, L, ' €', function (v) { L = v; draw(); }); sld(ctr, 'fn9-p', 'Change of the price', -20, 20, 0.5, p, '%', function (v) { p = v; draw(); }); var out = readout(q);
    function draw() {
      var own = 100 / L, debt = 100 - own, A = 100 + p, o2 = A - debt, c = C(), S = newSVG(w, q, 300, 'Assets, debts and own money before and after a change of price'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 700), x0 = (S.W - W) / 2, y = function (v) { return 262 - v * 1.95; }, bw = Math.min(100, W * 0.17), gx = function (i) { return x0 + W * (i < 2 ? 0.06 + i * 0.19 : 0.57 + (i - 2) * 0.19); };
      var tower = function (k, a, d, o, t) { box(svg, gx(k), y(a), bw, y(0) - y(a), TEAL, 0.6); txt(svg, gx(k) + bw / 2, y(a / 2) + 4, 'assets', { size: fs(9.5), fill: '#fff', weight: 700 }); txt(svg, gx(k) + bw / 2, y(a) - 6, a.toFixed(a % 1 ? 1 : 0), { size: fs(10), fill: c.ink2 }); box(svg, gx(k + 1), y(d), bw, y(0) - y(d), RED, 0.55); if (d > 10) txt(svg, gx(k + 1) + bw / 2, y(d / 2) + 4, 'debt', { size: fs(9.5), fill: '#fff', weight: 700 }); if (o > 0) box(svg, gx(k + 1), y(d + o), bw, y(d) - y(d + o), GREEN, 0.9); else line(svg, gx(k), y(d), gx(k + 1) + bw, y(d), RED, 1.4, '4 3'); txt(svg, gx(k + 1) + bw / 2, y(Math.max(d, d + o)) - 6, 'own ' + o.toFixed(1).replace('-', '−'), { size: fs(10), fill: o > 0 ? GREEN : RED, weight: 700 }); txt(svg, gx(k) + (gx(k + 1) + bw - gx(k)) / 2, 282, t, { size: fs(10.5), fill: c.ink, weight: 700 }); };
      line(svg, x0, 262, x0 + W, 262, c.muted, 1.2); tower(0, 100, debt, own, 'before'); tower(2, A, debt, o2, 'after'); var r = 100 * (o2 / own - 1);
      out.innerHTML = 'The price changes by ' + String(p).replace('-', '−') + '%. Your own money: ' + (o2 <= 1e-9 ? '<strong>all gone</strong>' + (o2 < -0.01 ? ', and ' + (-o2).toFixed(1) + ' of debt remains unpaid' : '') : '<strong>' + (r > 0 ? '+' : '') + r.toFixed(0).replace('-', '−') + '%</strong>') + '.<br>' + (L > 1 ? 'A fall of ' + (100 / L).toFixed(1) + '% is the end.' : 'Without debts only a fall to zero ruins you.') + NOTE + 'Interest on the debts is left out. It makes the matter worse.</span>';
    }
    live(draw);
  });

  /* Figure: spiral */
  mk('fig-fn9-spiral', function (q) {
    var L = 12, s = 2, th = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn9-sL', 'Assets for each own euro', 2, 30, 1, L, ' €', function (v) { L = v; draw(); }); sld(ctr, 'fn9-ss', 'First shock', 0.5, 6, 0.5, s, '%', function (v) { s = v; draw(); }); sld(ctr, 'fn9-st', 'Thinness of the market', 1, 12, 1, th, '', function (v) { th = v; draw(); }); var out = readout(q);
    function draw() {
      var k = 0.01 * th * (L - 1), F = [0], f = s, tot = 0, R = 20, i, lim = 100 / L, broke = 0; for (i = 1; i <= R; i++) { tot = Math.min(100, tot + f); F.push(tot); if (!broke && tot >= lim) broke = i; f *= k; if (broke && i >= broke + 1) { while (F.length <= R) F.push(tot); break; } }
      var top = Math.max(lim * 1.25, Math.min(100, maxOf(F) * 1.12), 5), c = C(), S = newSVG(w, q, 290, 'Total fall of the price round by round'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 242, x0: 0.4, x1: R + 0.6, y0: 0, y1: top, xl: 'round of sales', yl: 'total fall, %' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(1, R, 5), yt: niceTicks(0, top, 5) })), bw = (o.R - o.L) / (R + 0.2); for (i = 1; i <= R; i++) { if (broke && i > broke + 1) break; box(svg, ax.X(i) - bw * 0.4, ax.Y(F[i]), bw * 0.8, o.B - ax.Y(F[i]), broke && i >= broke ? RED : BLUE, 0.7); box(svg, ax.X(i) - bw * 0.4, ax.Y(Math.min(F[i], s)), bw * 0.8, o.B - ax.Y(Math.min(F[i], s)), AMBER, 0.95); } line(svg, o.L, ax.Y(lim), o.R, ax.Y(lim), RED, 1.8, '6 4'); txt(svg, o.R - 4, ax.Y(lim) - 6, 'own money used up', { size: fs(10), fill: RED, weight: 700, anchor: 'end' });
      out.innerHTML = 'Each round is <strong>' + p2(k) + ' times</strong> as large as the one before. ' + (broke ? 'In round ' + broke + ' the funds are <strong>bankrupt</strong>.' : 'The fall comes to a stop at <strong>' + (s / (1 - k)).toFixed(1) + '%</strong>.') + '<br>' + (k >= 1 ? 'Beyond 1 there is no stopping. Even the smallest shock is enough.' : 'The shock of ' + s + '% is magnified ' + (1 / (1 - k)).toFixed(1) + ' times' + (broke ? ', more than the funds can bear.' : '.')) + NOTE + 'Orange: the first shock. All funds own the same and sell until their debts match their own money again.</span>';
    }
    live(draw);
  });

  /* Figure: bubble */
  mk('fig-fn9-bubble', function (q) {
    var a = 90, seed = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fn9-a', 'Imitators', 0, 100, 5, a, '% of traders', function (v) { a = v; draw(); }); acts(ctr, ['New market'], function () { seed++; draw(); }); var out = readout(q);
    function draw() {
      var r = warm(seed), A = a / 100, N = 400, x = 0, v = 0, y = 0, P = [], V = [], i; for (i = 0; i < N; i++) { y += 0.006 * gauss(r); v = 0.13 * Math.tanh(1.12 * A * v / 0.13) - (1 - A) * 0.16 * (x - y) - 0.012 * Math.pow(x - y, 3) + 0.012 * gauss(r); x += v; P.push([i / 4, 100 * Math.exp(x)]); V.push([i / 4, 100 * Math.exp(y)]); }
      var hi = Math.min(900, Math.max(170, maxOf(P.map(function (p) { return p[1]; })) * 1.12)), c = C(), S = newSVG(w, q, 300, 'Price and value in a market with imitators'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 252, x0: 0, x1: 100, y0: 0, y1: hi, xl: 'months', yl: 'price' }, S.W, 820, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, hi, 5) })), g = clipO(svg, o); poly(g, V, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); poly(g, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 }); vleg(svg, [[RED, 'price'], [BLUE, 'value']], o.L + 12, o.T + 6, fs, c.ink2);
      var Q = P.map(function (p, i) { return p[1] / V[i][1]; }), m = maxOf(Q), n = minOf(Q), dd = 0, pk = 0; P.forEach(function (p) { pk = Math.max(pk, p[1]); dd = Math.max(dd, 1 - p[1] / pk); }); out.innerHTML = 'At the peak the price is <strong>' + m.toFixed(1) + ' times</strong> the value, at the lowest point ' + n.toFixed(1) + ' times. The deepest crash takes away <strong>' + Math.round(100 * dd) + '%</strong>.<br>' + (m > 1.8 ? 'The value has hardly changed. The market makes the storm by itself.' : m > 1.35 ? 'The price overshoots, but it finds its way back.' : 'The price stays close to the value.') + NOTE + 'Imitators buy what rose yesterday. The others buy what is cheap. Both receive small random news.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why can a healthy bank collapse?', 'Its money is lent out for a long time and is asked for all at once', 'Because it has too much cash', 'Because nobody owes it anything', 'Healthy banks cannot collapse', 'In a hurry the loans bring only part of their value.'],
    ['Why can it be sensible to join the queue?', 'The last ones may get nothing', 'There are presents', 'The bank wants it', 'It is never sensible', 'That is why the run confirms itself.'],
    ['How does a believable guarantee of deposits work?', 'It removes the reason to run', 'It forbids withdrawals', 'It raises the interest', 'It makes loans dearer', 'If all believe it, it hardly ever has to be paid.'],
    ['You own 20 euros of assets for each own euro. What fall ruins you?', '5%', '20%', '50%', '1%', '1 divided by 20.'],
    ['What does borrowed money do to gains and losses?', 'It multiplies both', 'It multiplies only gains', 'It reduces both', 'Nothing', 'That is why it looks like skill in good years.'],
    ['When does a spiral of sales not stop by itself?', 'When each round is larger than the one before', 'When prices are high', 'When it is winter', 'When there are many buyers', 'The factor between the rounds is then above 1.'],
    ['What did Anne Goldgar find about the tulip mania?', 'No sign of ruined people', 'Thousands of suicides', 'That tulips did not exist', 'That it lasted 50 years', 'The tales of misery came from pamphlets.'],
    ['What happened in the laboratory of Vernon Smith?', 'Bubbles arose although the value was known', 'Prices always equalled the value', 'Nobody wanted to trade', 'All became rich', 'In 14 of 22 experiments.'],
    ['What was Bagehot’s advice for a panic?', 'Lend freely against good security at a high rate', 'Close all banks', 'Lower all prices', 'Do nothing', 'It is still the rule of central banks.'],
    ['What is the side effect of rescues?', 'People take greater risks', 'Prices fall', 'Money disappears', 'There is none', 'Whoever expects the fire brigade is careless with matches.']
  ]);
