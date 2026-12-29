  var ERAS = [{ name: 'Puzzles', color: '#2563eb' }, { name: 'A theory', color: '#d97706' }, { name: 'People and machines', color: '#dc2626' }];
  var EVENTS = [
    { year: '1901', icon: '🔢', era: 0, sec: 4, title: 'Nim', text: 'Charles Bouton solves the game of heaps with binary numbers and gives it its name.' },
    { year: '1913', icon: '♟️', era: 0, sec: 5, title: 'Zermelo on chess', text: 'Either one side can force a win or both can force a draw.' },
    { year: '1944', icon: '📘', era: 1, sec: 1, title: 'The big book', text: 'Von Neumann and Morgenstern publish Theory of Games and Economic Behavior.' },
    { year: '1965', icon: '🎯', era: 1, sec: 5, title: 'Believable plans', text: 'Reinhard Selten sorts out empty threats.' },
    { year: '1992', icon: '💰', era: 2, sec: 6, title: 'Passing the pot', text: 'McKelvey and Palfrey find that hardly anyone takes the pot at once.' },
    { year: '2007', icon: '⛀', era: 2, sec: 5, title: 'Draughts solved', text: 'After 18 years of calculation: a draw.' }
  ];
/* figures */
  /* Figure: sticks */
  mk('fig-gs1-sticks', function (q) {
    var N = 21, k = 3, n = 21, log = [], over = 0, w = div('', q), ctr = div('fig-controls', q), help = [0]; acts(ctr, ['Take 1', 'Take 2', 'Take 3'], function (i) { move(i + 1); }); sld(ctr, 'gs1-N', 'Matches', 5, 30, 1, N, '', function (v) { N = v; fresh(); }); acts(ctr, ['New game', 'Machine starts'], function (i) { fresh(); if (i) { robot(); draw(); } }); toggles(ctr, ['Show losing numbers'], help, function () { draw(); }); var out = readout(q);
    function fresh() { n = N; log = []; over = 0; draw(); } function robot() { var m = n % 4 || 1; m = Math.min(m, n); n -= m; log.push('machine ' + m); if (!n) over = 2; }
    function move(m) { if (over || m > n) return; n -= m; log.push('you ' + m); if (!n) over = 1; else robot(); draw(); }
    function draw() {
      var c = C(), S = newSVG(w, q, 130, 'Matches on a table'), svg = S.svg, fs = S.fs, d = Math.min(26, (S.W - 40) / N), x0 = (S.W - d * N) / 2, i; for (i = 0; i < N; i++) { var on = i < n, x = x0 + d * (i + 0.5); box(svg, x - 2, 38, 4, 56, on ? '#c69c6d' : c.border, on ? 1 : 0.5); if (on) el('ellipse', { cx: x, cy: 36, rx: 4, ry: 6, fill: RED }, svg); if (help[0]) txt(svg, x, 114, String(i + 1), { size: fs(9), fill: (i + 1) % 4 ? c.muted : RED, weight: (i + 1) % 4 ? 400 : 700 }); }
      out.innerHTML = (over === 1 ? '<strong>You took the last match. You win!</strong>' : over === 2 ? '<strong>The machine took the last match.</strong> Try again.' : '<strong>' + plural(n, 'match').replace('matchs', 'matches') + '</strong> left. It is your turn.' + (help[0] ? n % 4 ? ' You can win: leave a red number.' : ' This is a losing position. Hope for a mistake.' : '')) + '<br>' + (log.length ? 'So far: ' + log.slice(-8).join(', ') + '.' : 'Whoever takes the last match wins.') + NOTE + 'The machine leaves a multiple of 4 whenever it can. Otherwise it takes 1 and waits.</span>';
    }
    live(draw);
  });

  /* Figure: heaps */
  mk('fig-gs1-heaps', function (q) {
    var H = [3, 5, 7], w = div('', q), ctr = div('fig-controls', q); H.forEach(function (h, i) { sld(ctr, 'gs1-h' + i, 'Heap ' + (i + 1), 0, 15, 1, h, '', function (v) { H[i] = v; draw(); }); }); acts(ctr, ['Make the best move'], function () { var b = best(); if (b) { H[b[0]] = b[1]; setR(ctr, 'gs1-h' + b[0], b[1]); setVal(ctr, 'gs1-h' + b[0], String(b[1])); draw(); } }); var out = readout(q); function best() { var x = H[0] ^ H[1] ^ H[2], i; for (i = 0; i < 3; i++) if ((H[i] ^ x) < H[i]) return [i, H[i] ^ x]; return null; }
    function draw() {
      var c = C(), S = newSVG(w, q, 210, 'Three heaps and their binary numbers'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 20, 700), x0 = (S.W - W0) / 2, lw = W0 * 0.46, d = Math.min(20, (lw - 10) / 15), cw = Math.min(44, W0 * 0.52 / 4), bx = x0 + W0 - 4 * cw, i, j; H.forEach(function (h, i) { for (j = 0; j < h; j++) dot(svg, x0 + d * (j + 0.6), 40 + 42 * i, d * 0.38, [BLUE, AMBER, GREEN][i], c.surface); for (j = 0; j < 4; j++) { var b = h >> (3 - j) & 1; txt(svg, bx + cw * (j + 0.5), 46 + 42 * i, String(b), { size: fs(17), fill: b ? c.ink : c.muted, weight: b ? 700 : 400 }); } }); [8, 4, 2, 1].forEach(function (v, j) { txt(svg, bx + cw * (j + 0.5), 16, String(v), { size: fs(10), fill: c.muted }); }); line(svg, bx, 146, x0 + W0, 146, c.border); for (j = 0; j < 4; j++) { var s = sum(H.map(function (h) { return h >> (3 - j) & 1; })), odd = s % 2; box(svg, bx + cw * j + 3, 154, cw - 6, 32, odd ? RED : GREEN, 0.18); txt(svg, bx + cw * (j + 0.5), 176, odd ? 'odd' : 'even', { size: fs(cw < 43 ? 9 : 11), fill: odd ? RED : GREEN, weight: 700 }); }
      var b = best(); out.innerHTML = !sum(H) ? '<strong>Empty.</strong> Whoever is to move has lost.' : b ? '<strong>Won</strong> for whoever is to move: reduce heap ' + (b[0] + 1) + ' from ' + H[b[0]] + ' to ' + b[1] + '.<br>After that every column is even.' : '<strong>Lost</strong> for whoever is to move: every column is even, and any move makes one of them odd.'; out.innerHTML += NOTE + 'Take as many as you like, but only from one heap. The last one wins. Right: the heaps in binary, column by column.</span>';
    }
    live(draw);
  });

  /* Figure: pirates */
  mk('fig-gs1-pirates', function (q) {
    var n = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs1-n', 'Pirates', 1, 10, 1, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    // share[i]: coins of pirate i, counted from the youngest; the oldest proposes
    function split(n) { var S = [100], k; for (k = 2; k <= n; k++) { var need = Math.ceil(k / 2) - 1, idx = S.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, need), T = S.map(function () { return 0; }), c = 0; idx.forEach(function (z) { T[z[1]] = z[0] + 1; c += z[0] + 1; }); T.push(100 - c); S = T; } return S; }
    function draw() {
      var c = C(), S = newSVG(w, q, 60 + 26 * n, 'Shares of the pirates for every size of crew'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 640), x0 = (S.W - W0) / 2 + 50, d = Math.min(58, (W0 - 60) / Math.max(5, n)), k, i; txt(svg, x0 - 8, 18, 'crew', { size: fs(10), fill: c.muted, anchor: 'end' }); txt(svg, x0 + 2, 18, 'youngest', { size: fs(10), fill: c.muted, anchor: 'start' }); for (k = 1; k <= n; k++) { var P = split(k), y = 28 + 26 * (k - 1); txt(svg, x0 - 8, y + 17, String(k), { size: fs(12), fill: k === n ? c.ink : c.muted, weight: k === n ? 700 : 400, anchor: 'end' }); P.forEach(function (v, i) { var last = i === k - 1; box(svg, x0 + d * i + 2, y + 2, d - 4, 22, last ? AMBER : v ? GREEN : c.muted, k === n ? last ? 0.75 : v ? 0.5 : 0.15 : last ? 0.3 : v ? 0.25 : 0.08); txt(svg, x0 + d * (i + 0.5), y + 17, String(v), { size: fs(n > 7 ? 10 : 12), fill: c.ink, weight: k === n ? 700 : 400 }); }); }
      var P2 = split(n), y1 = P2.filter(function (v, i) { return v && i < n - 1; }).length; out.innerHTML = 'The oldest of ' + n + ' keeps <strong>' + P2[n - 1] + ' coins</strong> and buys ' + (y1 ? '<strong>' + plural(y1, 'vote') + '</strong> for one coin each.' : 'no votes at all.') + '<br>' + (n < 3 ? 'The oldest’s own vote is enough.' : 'The coins go to those who would get nothing in the row above.') + NOTE + 'Orange: the oldest, who proposes. Green: pirates who are bought. They are clever, greedy, and if the money is equal they like to see someone go overboard. Half the votes are enough.</span>';
    }
    live(draw);
  });

  /* Figure: pot */
  mk('fig-gs1-pot', function (q) {
    var t = 45, s = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs1-t', 'Opponent passes with', 0, 100, 1, t, '%', function (v) { t = v; draw(); }); sld(ctr, 'gs1-s', 'You take in round', 1, 11, 2, 5, '', function (v) { s = v; draw(); }); s = 5; var out = readout(q), M = 10;
    // you move in odd rounds; the pot is 2^(r−1); the taker gets 80%, the other 20%; after round 10 the pot is shared
    function val(s) { var e = 0, p = 1, r; for (r = 1; r <= M; r++) { var pot = Math.pow(2, r - 1); if (r % 2) { if (r === s) return e + p * 0.8 * pot; } else { e += p * (1 - t / 100) * 0.2 * pot; p *= t / 100; } } return e + p * 0.5 * Math.pow(2, M); }
    function draw() {
      setVal(ctr, 'gs1-s', s > M ? 'never' : String(s)); var c = C(), S = newSVG(w, q, 240, 'Average gain for each moment of taking'), svg = S.svg, fs = S.fs, O = [1, 3, 5, 7, 9, 11], V = O.map(val), mx = maxOf(V), o = wide({ L: 50, R: S.W - 14, T: 20, B: 190, x0: 0, x1: 6, y0: 0, y1: mx * 1.12, xl: 'you take in round', yl: 'your average gain, €' }, S.W, 640, 50), ax = axes(svg, c, fs, ext(o, { xt: O.map(function (v, i) { return [i + 0.5, v > M ? 'never' : String(v)]; }), yt: niceTicks(0, mx * 1.12, 4) })), b = V.indexOf(mx); O.forEach(function (v, i) { var X = ax.X(i + 0.18), W1 = ax.X(i + 0.82) - X; box(svg, X, ax.Y(V[i]), W1, o.B - ax.Y(V[i]), i === b ? GREEN : BLUE, v === s ? 0.95 : 0.35); txt(svg, X + W1 / 2, ax.Y(V[i]) - 5, p2(V[i]), { size: fs(10), fill: c.ink2 }); });
      out.innerHTML = 'On average you gain <strong>€' + val(s).toFixed(2) + '</strong>. Best is ' + (O[b] > M ? '<strong>never to take</strong>' : 'to take in <strong>round ' + O[b] + '</strong>') + ' with €' + mx.toFixed(2) + '.<br>' + (t < 30 ? 'Against a cautious opponent you should take at once, as backward induction says.' : t < 60 ? 'Try moving the opponent’s trust: at some point waiting begins to pay.' : 'With such a trusting opponent patience pays.') + NOTE + 'The pot begins at €1 and doubles each time someone passes. The taker gets 80%, the other 20%. If nobody takes it in ten rounds, it is shared. You move in the odd rounds.</span>';
    }
    live(draw);
  });

  quiz([
    ['What does backward induction mean?', 'Start with the last decision and work back', 'Repeat the last move', 'Always move last', 'Learn from past games', 'Whatever the last player will do can be treated as settled.'],
    ['One may take 1 to 3 matches and the last wins. Which number is a losing position?', '12', '13', '10', '7', 'All multiples of 4 are lost for whoever is to move.'],
    ['How much does the oldest of five pirates keep?', '98 coins', '20 coins', '0 coins', '50 coins', 'Two votes for one coin each are enough.'],
    ['What is Bouton’s rule for Nim?', 'Leave an even number of ones in every binary column', 'Always take from the largest heap', 'Always take one', 'Make all heaps equal', 'The opponent must then make a column odd.'],
    ['What did Zermelo show about chess?', 'One side can force a win or both a draw', 'White always wins', 'Chess has no best move', 'It is a game of chance', 'Which of the cases holds is not known.'],
    ['What is known about draughts since 2007?', 'With perfect play it is a draw', 'Black wins', 'White wins', 'Nothing', 'It took 18 years of computing.'],
    ['When should one believe a threat?', 'If it would still be sensible to carry it out', 'Always', 'Never', 'If it is loud', 'This is Selten’s idea of believable plans.'],
    ['What does theory say about the growing pot?', 'The first player takes at once', 'Both always pass', 'The last one wins', 'It cannot be decided', 'Because the last would take, the one before would, and so on.'],
    ['What did people really do?', 'Most passed for a while', 'All took at once', 'Nobody wanted to play', 'They always passed to the end', 'Only about 7% took it at the first chance in the four-move game.'],
    ['What is a game for mathematicians?', 'A situation in which results depend on several people’s decisions', 'Only a board game', 'A pastime', 'A sport', 'So markets, traffic and elections are games.']
  ]);
