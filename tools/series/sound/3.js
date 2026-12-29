  var ERAS = [{ name: 'Builders', color: '#d97706' }, { name: 'Understanding', color: '#2563eb' }];
  var EVENTS = [
    { year: 'Ice Age', icon: '🦴', era: 0, sec: 1, title: 'Bone flutes', text: 'In caves of the Swabian Jura people play flutes made of bird bone and mammoth ivory.' },
    { year: '3rd c. BC', icon: '💧', era: 0, sec: 7, title: 'The water organ', text: 'Ctesibius of Alexandria builds an instrument with pipes, keys and water pressure.' },
    { year: '1762', icon: '📐', era: 1, sec: 3, title: 'Daniel Bernoulli', text: 'Standing waves explain the tones of open and closed organ pipes.' },
    { year: '1840s', icon: '🎷', era: 0, sec: 3, title: 'The saxophone', text: 'Adolphe Sax joins a clarinet reed to a wide cone of brass.' },
    { year: '1847', icon: '🪈', era: 0, sec: 4, title: 'Boehm’s flute', text: 'The holes go where they belong acoustically, and keys close them.' },
    { year: '1863', icon: '🔮', era: 1, sec: 5, title: 'Listening balls', text: 'Hermann von Helmholtz takes sounds apart with hollow spheres.' },
    { year: '1996', icon: '🎺', era: 1, sec: 6, title: 'Shock waves', text: 'Measurements show shock waves in trombones that are played loudly.' }
  ];
/* figures */
  /* Figure: pipe */
  mk('fig-sm3-pipe', function (q) {
    var K = ['Open at both ends', 'Closed at one end', 'Cone'], k = 0, n = 1, L = 60, t = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, K, function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'sm3-n', 'Pattern', 1, 6, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'sm3-L', 'Length', 15, 120, 1, L, 'cm', function (v) { L = v; draw(); }); acts(ctr, ['Swing', '▶ Play', 'Stop'], function (i) { if (i === 0) motion(6, function (s) { t = s * 0.6; draw(); }); else if (i === 1) play(mix([[F(n), 1]]), 1.8); else hush(); }); var out = readout(q);
    function F(m) { return k === 1 ? (2 * m - 1) * 343 / (4 * L / 100) : m * 343 / (2 * L / 100); }
    function pr(x) { var z; if (k === 0) return Math.sin(n * Math.PI * x); if (k === 1) return Math.cos((2 * n - 1) * Math.PI * x / 2); z = n * Math.PI * x; return z < 1e-6 ? 1 : Math.sin(z) / z; }
    function mv(x) { var z; if (k === 0) return Math.cos(n * Math.PI * x); if (k === 1) return Math.sin((2 * n - 1) * Math.PI * x / 2); z = n * Math.PI * x; return z < 1e-3 ? z / 3 * 2 : 2 * (Math.sin(z) / (z * z) - Math.cos(z) / z); }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Air in a pipe'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 40, 760) * (0.45 + 0.55 * L / 120), x0 = (S.W - W) / 2, X = function (x) { return x0 + W * x; }, m = 62, hh = function (x) { return k === 2 ? 4 + 34 * x : 28; }, i, ph = Math.cos(2 * Math.PI * t);
      for (i = 0; i < 60; i++) { var x = i / 60; el('polygon', { points: [[X(x), m - hh(x)], [X(x + 1 / 60) + 0.5, m - hh(x + 1 / 60)], [X(x + 1 / 60) + 0.5, m + hh(x + 1 / 60)], [X(x), m + hh(x)]].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: redblue(-pr(x + 1 / 120) * ph) }, svg); } line(svg, X(0), m - hh(0), X(1), m - hh(1), c.ink2, 2.5); line(svg, X(0), m + hh(0), X(1), m + hh(1), c.ink2, 2.5); if (k) line(svg, X(0), m - hh(0) - 1, X(0), m + hh(0) + 1, c.ink2, 5);
      txt(svg, X(0) - 4, 112, k ? 'closed' : 'open', { size: fs(9.5), fill: c.ink2, anchor: 'start' }); txt(svg, X(1), 112, 'open', { size: fs(9.5), fill: c.ink2, anchor: 'end' }); var y = 185, G = function (f, a) { var P = []; for (var j = 0; j <= 200; j++) P.push([X(j / 200), y - 48 * a * f(j / 200)]); return P; }; line(svg, X(0), y, X(1), y, c.border, 1.2); [1, -1].forEach(function (a) { polyline(svg, G(pr, a), { stroke: RED, 'stroke-width': 2.2, 'stroke-opacity': a > 0 ? 1 : 0.35 }); polyline(svg, G(mv, a), { stroke: BLUE, 'stroke-width': 2.2, 'stroke-opacity': a > 0 ? 1 : 0.35, 'stroke-dasharray': '6 4' }); }); legend(svg, [[RED, 'pressure'], [BLUE, 'motion of the air', '5 3']], S.W / 2 - 90, 258, fs, c);
      out.innerHTML = '<strong>' + hz(F(n)) + '</strong> (' + note(F(n)) + ').' + (n > 1 ? ' The lowest tone has ' + hz(F(1)) + ': this is ' + (k === 1 ? 2 * n - 1 : n) + ' times as much.' : ' This is the lowest tone.') + '<br>' + ['All whole multiples are possible.', 'Only odd multiples: 1, 3, 5. An open pipe of this length begins at ' + hz(343 / (2 * L / 100)) + '.', 'Closed at the tip, and yet all multiples are possible, as in the open pipe.'][k] + NOTE + 'Red and blue in the pipe: pressure above and below that of the outside air. Real pipes are effectively a little longer than they look.</span>';
    }
    live(draw);
  });

  /* Figure: holes */
  mk('fig-sm3-holes', function (q) {
    var on = [0, 0, 0, 0, 1, 1], N = ['D', 'E', 'F♯', 'G', 'A', 'B', 'C♯'], hard = [0], w = div('', q), ctr = div('fig-controls', q), row = div('', ctr); row.style.cssText = ROW_CSS;
    // the six holes counted from the mouthpiece; 1 = open
    var bs = on.map(function (v, i) { var b = btn('Hole ' + (i + 1), row); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; draw(); }); return b; }); toggles(ctr, ['Blow harder'], hard, function () { draw(); }); acts(ctr, ['▶ Play', '▶ Scale', 'Stop'], function (i) { if (i === 2) return hush(); if (i === 0) return play(tone1(F()), 1.5); var R = [0, 2, 4, 5, 7, 9, 11, 12].map(function (s) { return tone1(587.33 * Math.pow(2, s / 12)); }); play(function (t) { var k = Math.min(7, Math.floor(t / 0.35)); return R[k](t) * Math.min(1, (t - k * 0.35) / 0.02) * Math.min(1, ((k + 1) * 0.35 - t) / 0.03); }, 2.8); }); var out = readout(q);
    function tone1(f) { return mix([[f, 1], [2 * f, 0.25], [3 * f, 0.08]]); }
    function first() { for (var i = 0; i < 6; i++) if (on[i]) return i; return 6; }
    function semi() { var i = first(), s = [11, 9, 7, 5, 4, 2, 0][i], d = 0; if (i < 5 && !on[i + 1]) d += 0.35; if (i < 4 && !on[i + 2]) d += 0.25; if (i < 3 && !on[i + 3]) d += 0.15; return s - d; }
    function F() { return 587.33 * Math.pow(2, semi() / 12) * (hard[0] ? 2 : 1); }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', !on[i]); b.textContent = (i + 1) + (on[i] ? ' open' : ' closed'); }); var c = C(), S = newSVG(w, q, 170, 'A whistle with six holes'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 40, 760), x0 = (S.W - W) / 2, Le = function (s) { return Math.pow(2, -s / 12); }, X = function (l) { return x0 + W * l; }, i = first(), l1 = Le(semi()); box(svg, X(0), 50, W, 34, c.raised, 1, c.ink2); box(svg, X(0), 52, (X(l1) - X(0)), 30, BLUE, 0.22); shape(svg, [[X(0) + 14, 50], [X(0) + 34, 50], [X(0) + 24, 64]], { fill: c.ink2 });
      [11, 9, 7, 5, 4, 2].forEach(function (s, j) { el('circle', { cx: X(Le(s)), cy: 67, r: Math.min(8, W * 0.016), fill: on[j] ? c.surface : c.ink2, stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, X(Le(s)), 40, String(j + 1), { size: fs(10), fill: c.muted }); }); var P = [], k; for (k = 0; k <= 100; k++) P.push([X(l1 * k / 100), 125 - 24 * Math.sin((hard[0] ? 2 : 1) * Math.PI * k / 100)]); line(svg, X(0), 125, X(1), 125, c.border); polyline(svg, P, { stroke: RED, 'stroke-width': 2.2 }); txt(svg, X(0), 164, 'pressure', { size: fs(9.5), fill: RED, anchor: 'start' });
      out.innerHTML = '<strong>' + N[6 - i] + '</strong>, ' + hz(F()) + '. ' + (i === 6 ? 'All holes are closed: the whole pipe sounds.' : 'Hole ' + (i + 1) + ' is the first open one. The pipe ends effectively there.') + '<br>' + (semi() % 1 ? 'Closed holes further down lower the tone by ' + Math.round(100 * (Math.ceil(semi()) - semi())) + ' hundredths of a semitone.' : 'What comes after it hardly matters.') + NOTE + 'Blue: the effective length of the pipe. The influence of the closed holes is only roughly estimated.</span>';
    }
    live(draw);
  });

  /* Figure: bottle */
  mk('fig-sm3-bottle', function (q) {
    var fl = 30, r = 9.5, l = 70, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm3-fl', 'Filled with water', 0, 90, 5, fl, '%', function (v) { fl = v; draw(); }); sld(ctr, 'sm3-r', 'Radius of the neck', 5, 20, 0.5, r, 'mm', function (v) { r = v; draw(); }); sld(ctr, 'sm3-l', 'Length of the neck', 10, 120, 5, l, 'mm', function (v) { l = v; draw(); }); acts(ctr, ['▶ Blow', 'Stop'], function (i) { if (i) return hush(); var a = mix([[F(), 1], [2 * F(), 0.05]]), r0 = warm(3), y = 0; play(function (t) { y += 0.25 * ((2 * r0() - 1) - y); return 0.85 * a(t) + 0.25 * y; }, 1.8); }); var out = readout(q);
    function F() { var A = Math.PI * r * r * 1e-6, V = 0.7e-3 * (1 - fl / 100), Le = (l + 1.5 * r) / 1000; return 343 / (2 * Math.PI) * Math.sqrt(A / (V * Le)); }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'A bottle and its picture as a weight on a spring'), svg = S.svg, fs = S.fs, cx = S.W * 0.3, bw = 46, nb = 250, h = 120, nt = nb - h - 14, nl = l * 0.7, nr = r * 1.1, f = F(), i;
      box(svg, cx - bw + 2, nb - h * fl / 100, 2 * bw - 4, h * fl / 100, TEAL, 0.45); polyline(svg, [[cx - nr, nt - nl], [cx - nr, nt], [cx - bw, nb - h], [cx - bw, nb], [cx + bw, nb], [cx + bw, nb - h], [cx + nr, nt], [cx + nr, nt - nl]], { stroke: c.ink2, 'stroke-width': 2.5 }); box(svg, cx - nr + 1.5, nt - nl, 2 * nr - 3, nl, AMBER, 0.55); arrow(svg, cx + bw, nt - nl / 2, cx + nr + 5, nt - nl / 2, AMBER, 1.4, 6); txt(svg, cx + bw + 4, nt - nl / 2 + 4, 'plug of air', { size: fs(10), fill: AMBER, anchor: 'start', weight: 700 });
      var sx = S.W * 0.76, top = 250, my = 250 - (40 + 130 * (1 - fl / 100)), mh = 14 + l * 0.22, mw = 24 + r * 2.2, P = [], T = 9; for (i = 0; i <= T * 10; i++) P.push([sx + 14 * Math.sin(2 * Math.PI * i / 10), top - (top - my) * i / (T * 10)]); polyline(svg, P, { stroke: BLUE, 'stroke-width': 2 }); box(svg, sx - mw / 2, my - mh, mw, mh, AMBER, 0.75); line(svg, sx - 40, top, sx + 40, top, c.ink2, 2.5); txt(svg, sx, my - mh - 8, 'weight', { size: fs(10), fill: AMBER, weight: 700 }); txt(svg, sx + 24, (my + top) / 2, 'spring', { size: fs(10), fill: BLUE, weight: 700, anchor: 'start' });
      out.innerHTML = 'The bottle sings at <strong>' + hz(f) + '</strong> (' + note(f) + ').<br>The wavelength is ' + metres(343 / f) + ', far longer than the bottle. A closed pipe of 25 cm would give 343 Hz.' + NOTE + 'A bottle of 0.7 litres. More water means less air: the spring becomes shorter and stiffer.</span>';
    }
    live(draw);
  });

  /* Figure: wind */
  mk('fig-sm3-wind', function (q) {
    var I = [['Flute', [1, 0.55, 0.2, 0.08, 0.04, 0.02]], ['Clarinet', [1, 0.03, 0.6, 0.06, 0.4, 0.1, 0.2, 0.1, 0.12, 0.06, 0.07]], ['Oboe', [0.45, 0.6, 0.9, 1, 0.75, 0.35, 0.3, 0.25, 0.2, 0.14, 0.1, 0.08]], ['Trumpet', [0.6, 0.9, 1, 0.95, 0.85, 0.7, 0.55, 0.42, 0.32, 0.25, 0.18, 0.12]]], k = 1, ld = 60, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, I.map(function (x) { return x[0]; }), function (i) { k = i; set(i); draw(); }); set(1); sld(ctr, 'sm3-ld', 'Blown', 0, 100, 5, ld, '% strong', function (v) { ld = v; draw(); }); acts(ctr, ['▶ Play', 'Stop'], function (i) { if (i) hush(); else { var f = mix(A().map(function (a, n) { return [294 * (n + 1), a]; })); play(function (t) { return f(t) * (0.35 + 0.65 * ld / 100) * Math.min(1, t / 0.05); }, 1.8); } }); var out = readout(q);
    function A() { return I[k][1].map(function (a, n) { return a * Math.pow(0.35 + ld / 100 * 0.95, n * 0.55); }); }
    function draw() {
      var a = A(), c = C(), Z = panes(q, 2, 200), S = newSVG(w, q, Z.H, 'Harmonics and wave of a wind instrument'), svg = S.svg, fs = S.fs, o = Z.P[0], u = Z.P[1], g = mix(a.map(function (x, n) { return [n + 1, x]; })), P = [], i; o.L -= 30; u.L -= 30; harm(svg, o, a.concat(new Array(12 - a.length).fill(0)), fs, c, function (n) { return n % 2 ? TEAL : AMBER; }); txt(svg, (o.L + o.R) / 2, o.B + 30, 'harmonic', { size: fs(10), fill: c.ink2 }); for (i = 0; i <= 500; i++) P.push([u.L + (u.R - u.L) * i / 500, (u.T + u.B) / 2 - (u.B - u.T) * 0.42 * g(i / 500 * 3)]); line(svg, u.L, (u.T + u.B) / 2, u.R, (u.T + u.B) / 2, c.border); polyline(svg, P, { stroke: BLUE, 'stroke-width': 2.2 }); txt(svg, (u.L + u.R) / 2, u.B + 30, 'three swings', { size: fs(10), fill: c.ink2 });
      out.innerHTML = '<strong>' + I[k][0] + '.</strong> ' + ['The edge splits the breath gently: few harmonics, a soft tone.', 'Closed at one end: the even harmonics (green) are nearly missing. It sounds hollow.', 'A cone with a narrow double reed: many strong harmonics, a piercing tone.', 'The lips open abruptly: rich in high harmonics.'][k] + '<br>' + (ld > 75 ? 'Blown hard, it becomes brighter.' : ld < 30 ? 'Blown softly, only the lowest harmonics remain.' : 'Blow harder, and high harmonics grow faster than low ones.') + NOTE + 'Typical, simplified mixtures. The note is always D4. A real instrument also differs from note to note.</span>';
    }
    live(draw);
  });

  quiz([
    ['What swings in a flute?', 'The air inside', 'The tube', 'The hole', 'The lips', 'The tube stays almost still.'],
    ['How does the tone change if you close one end of an open pipe?', 'It falls by an octave', 'It rises by an octave', 'It stays the same', 'It falls silent', 'Now a quarter of a wave fits instead of a half.'],
    ['Which harmonics has a pipe that is closed at one end?', 'Only the odd ones', 'Only the even ones', 'All', 'None', 'One, three and five quarters of a wave fit.'],
    ['Why does an oboe have all harmonics although a reed closes it?', 'It is a cone', 'It is made of wood', 'It is shorter', 'It has more keys', 'In a cone the wave spreads, and that changes the rule.'],
    ['What does the first open hole do?', 'It ends the pipe effectively at that place', 'It lets the breath out', 'It makes the tone louder', 'Nothing', 'The pressure there drops to that of the outside air.'],
    ['To which tone does a clarinet jump when overblown?', 'The third harmonic', 'The second harmonic', 'The tenth harmonic', 'A lower one', 'The second is missing in a closed pipe.'],
    ['What is the spring in a singing bottle?', 'The air in the belly', 'The glass', 'The air in the neck', 'The water', 'The air in the neck is the weight.'],
    ['What happens if you fill the bottle with water?', 'The tone rises', 'The tone falls', 'It stays the same', 'It becomes louder only', 'Less air is a stiffer spring.'],
    ['What drives the swing in a trumpet?', 'The lips, which open and close', 'A reed', 'A sharp edge', 'The valves', 'The wave in the tube controls the lips in turn.'],
    ['Why does a trumpet sound different when played loudly?', 'High harmonics grow faster than low ones', 'The metal becomes warm', 'It becomes longer', 'It does not', 'So a recording of a loud trumpet still sounds loud at low volume.']
  ]);
