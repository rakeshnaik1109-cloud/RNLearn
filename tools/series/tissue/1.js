  var ERAS = [{ name: 'Sky and mist', color: '#2563eb' }, { name: 'Stars and dice', color: '#7c3aed' }, { name: 'Light in the body', color: '#d97706' }];
  var EVENTS = [
    { year: '1869', icon: '🌫️', era: 0, sec: 4, title: 'A sky in a tube', text: 'John Tyndall lets fine mist form in a glass tube. In a beam of light it glows blue.' },
    { year: '1871', icon: '🌌', era: 0, sec: 4, title: 'The fourth power', text: 'Lord Rayleigh calculates why small particles scatter blue light so much more strongly than red.' },
    { year: '1908', icon: '🟡', era: 0, sec: 4, title: 'A ball of any size', text: 'Gustav Mie solves the problem completely, in order to explain the colours of gold particles in water.' },
    { year: '1941', icon: '✨', era: 1, sec: 3, title: 'Dust between the stars', text: 'Louis Henyey and Jesse Greenstein invent a formula for light in dust clouds. Today it describes skin.' },
    { year: '1949', icon: '🎲', era: 1, sec: 3, title: 'Calculating with dice', text: 'Nicholas Metropolis and Stanislaw Ulam publish the Monte Carlo method, developed for neutrons.' },
    { year: '1995', icon: '💻', era: 2, sec: 3, title: 'A program for everybody', text: 'Lihong Wang, Steven Jacques and Liqiong Zheng publish a free program for light in layers of tissue.' },
    { year: '2013', icon: '📊', era: 2, sec: 3, title: 'The table of tissues', text: 'Steven Jacques collects the values for skin, brain, breast and bone in one overview.' }
  ];
/* figures */
  /* Figure: walk */
  mk('fig-bt1-walk', function (q) {
    fig(q, 'bt1-walk', { m: 8, g: 0.9, d: 1 }, [['s', 'm', 'Hits per millimetre', 1, 20, 1, ''], ['s', 'g', 'Sense of direction g', 0, 0.95, 0.05, function (v) { return num(v, 2); }], ['s', 'd', 'Thickness', 0.5, 3, 0.5, 'mm']], function (s, out) {
      var r = warm(7), N = 700, P = [], th = 0, bk = 0, st = 0, hits = 0, i;
      for (i = 0; i < N; i++) {
        var x = 0, y = 0, z = 0, ux = 0, uy = 0, uz = 1, k = 0, path = i < 16 ? [[0, 0]] : null;
        for (;;) {
          var l = -Math.log(1 - r()) / s.m, nx = x + ux * l, nz = z + uz * l;
          if (nz < 0 || nz > s.d) { var f = ((nz < 0 ? 0 : s.d) - z) / (nz - z || 1e-9); if (path) path.push([x + (nx - x) * f, nz < 0 ? 0 : s.d]); if (nz < 0) bk++; else { th++; if (!k) st++; } break; }
          x = nx; y += uy * l; z = nz; k++; if (path) path.push([x, z]); if (k > 3000) break;
          var g = s.g, c = g < 0.01 ? 2 * r() - 1 : (1 + g * g - Math.pow((1 - g * g) / (1 - g + 2 * g * r()), 2)) / (2 * g), sn = Math.sqrt(Math.max(0, 1 - c * c)), p = 2 * Math.PI * r(), cp = Math.cos(p), sp = Math.sin(p), t;
          if (Math.abs(uz) > 0.9999) { ux = sn * cp; uy = sn * sp; uz = c * (uz > 0 ? 1 : -1); } else { t = Math.sqrt(1 - uz * uz); var a = sn * (ux * uz * cp - uy * sp) / t + ux * c, b = sn * (uy * uz * cp + ux * sp) / t + uy * c; uz = -sn * cp * t + uz * c; ux = a; uy = b; }
        }
        hits += k; if (path) P.push(path);
      }
      var H = 316, h = canvas(s, H, 'Paths of photons through a layer of tissue'), top = 56, bot = H - 24, sc = (bot - top) / s.d, cx = h.W / 2, o = { L: 8, R: h.W - 8, T: 4, B: H - 4 }, gp = clipO(h.svg, o);
      box(h.svg, 8, top, h.W - 16, bot - top, AMBER, 0.13, h.c.border); arrow(h.svg, cx, 4, cx, top, AMBER, 3.5, 9); txt(h.svg, 12, bot + 17, 'tissue, ' + num(s.d, 1) + ' mm', { size: h.fs(11), fill: h.c.ink2, anchor: 'start' });
      P.forEach(function (p, i) { var q = p.map(function (v) { return [cx + v[0] * sc, top + v[1] * sc]; }), e = p[p.length - 1], up = e[1] === 0, col = p.length === 2 ? RED : up ? BLUE : GREEN; polyline(gp, q, { stroke: col, 'stroke-width': 1.5, 'stroke-opacity': 0.75 }); dot(gp, q[q.length - 1][0], q[q.length - 1][1], 3.5, col); });
      vleg(h.svg, [[GREEN, 'got through'], [BLUE, 'came back'], [RED, 'straight through']], h.W - 128, 10, h.fs, h.c.ink2);
      var tr = 1 / (s.m * (1 - s.g));
      say(out, 'Of ' + N + ' photons <strong>' + th + '</strong> got through, <strong>' + bk + '</strong> came back. Straight through without a hit: ' + st + '.<br>The direction is forgotten after about ' + p2(tr) + ' mm. ' + (tr > s.d ? 'The layer is thinner than that, so most of them still fly forwards.' : s.d / tr > 6 ? 'The layer is much thicker, so most of them come back: it looks white.' : 'The layer is a little thicker, so they begin to wander.'), 'On average ' + p2(hits / N) + ' hits per photon. Sixteen paths are drawn. Nothing is swallowed here.');
    });
  });

  /* Figure: size */
  mk('fig-bt1-size', function (q) {
    function mie(x, m) { var n = Math.ceil(x + 4 * Math.cbrt(x) + 2), mx = m * x, N = Math.max(n, Math.ceil(mx)) + 15, D = new Array(N + 1).fill(0), i; for (i = N; i > 0; i--) D[i - 1] = i / mx - 1 / (D[i] + i / mx); var p0 = Math.cos(x), p1 = Math.sin(x), c0 = -Math.sin(x), c1 = Math.cos(x), S = 0, G1 = 0, oa = null, ob = null; for (i = 1; i <= n; i++) { var ps = (2 * i - 1) * p1 / x - p0, ch = (2 * i - 1) * c1 / x - c0, f = function (t) { var a = t * ps - p1, b = t * ps - p1, c = -(t * ch - c1), d = b * b + c * c; return [a * b / d, -a * c / d]; }, a = f(D[i] / m + i / x), b = f(m * D[i] + i / x); S += (2 * i + 1) * (cabs2(a) + cabs2(b)); G1 += (2 * i + 1) / (i * (i + 1)) * (a[0] * b[0] + a[1] * b[1]); if (oa) G1 += (i - 1) * (i + 1) / i * (oa[0] * a[0] + oa[1] * a[1] + ob[0] * b[0] + ob[1] * b[1]); oa = a; ob = b; p0 = p1; p1 = ps; c0 = c1; c1 = ch; } return [2 / (x * x) * S, 2 * G1 / S]; }
    var size = powS(Math.log10(0.02), 1), M = function (d, l) { return mie(Math.PI * d * 1.333 / (l / 1000), 1.095); };
    fig(q, 'bt1-size', { v: 32 }, [['s', 'v', 'Diameter', 0, 100, 1, function (v) { var d = size(v); return d < 1 ? p2(d * 1000) + ' nm' : p2(d) + ' µm'; }]], function (s, out) {
      var d = size(s.v), P = [], l, mx = 0, av = 0; for (l = 400; l <= 700; l += 6) { var Q = M(d, l)[0]; P.push([l, Q]); mx = Math.max(mx, Q); } P = P.map(function (p) { return [p[0], p[1] / mx]; });
      var h = two(s, 270, 'Scattering strength against colour, and two glasses', { x0: 400, x1: 700, y0: 0, y1: 1.1, yt: [[0, '0'], [0.5, '½'], [1, '1']], xl: 'wavelength, nm', yl: 'scattering' }, null);
      for (l = 400; l < 700; l += 10) box(h.svg, h.A.ax.X(l), h.A.o.B - 7, h.A.ax.X(l + 10) - h.A.ax.X(l) + 0.5, 7, wcol(l + 5)); pts(h.A, P, h.c.ink, 3);
      var q3 = [610, 540, 450].map(function (l) { return M(d, l)[0]; }), m3 = Math.max.apply(null, q3), ref = q3[1], sd = q3.map(function (v) { return 0.9 * v / m3; }), tr = q3.map(function (v) { return Math.exp(-1.1 * v / ref) * 2.3; }), mt = Math.max.apply(null, tr); tr = tr.map(function (v) { return 0.95 * v / mt; });
      var b = h.B.o, w = (b.R - b.L) / 2 - 14, gh = b.B - b.T - 30; [[sd, 'from the side'], [tr, 'straight through']].forEach(function (k, i) { var x = b.L + i * (w + 28), y = b.T + 8; box(h.svg, x, y + gh * 0.14, w, gh * 0.86, rgb(k[0][0], k[0][1], k[0][2])); el('path', { d: 'M' + x + ' ' + y + 'V' + (y + gh) + 'H' + (x + w) + 'V' + y, fill: 'none', stroke: h.c.muted, 'stroke-width': 2.5 }, h.svg); txt(h.svg, x + w / 2, y + gh + 20, k[1], { size: h.fs(10.5), fill: h.c.ink2 }); });
      var e = Math.log(M(d, 450)[0] / M(d, 650)[0]) / Math.log(650 / 450), g = M(d, 550)[1];
      say(out, 'Blue light (450 nm) is scattered <strong>' + num(M(d, 450)[0] / M(d, 650)[0], 1) + ' times</strong> as strongly as red (650 nm). The sense of direction is g = ' + num(g, 2) + '.<br>' + (e > 3.3 ? 'Much smaller than the wavelength: Rayleigh’s rule, as in the sky.' : e > 1 ? 'The protein balls in milk are of this size: a bluish tint, as in skimmed milk.' : e > 0.35 ? 'Of about the size of the wavelength: the colour is fading.' : 'Larger than the wavelength: all colours are scattered about equally. White, like cream or a cloud.'), 'Exact calculation after Mie for a droplet of fat in water. Real milk contains many sizes at once.');
    });
  });

  /* Figure: milk */
  mk('fig-bt1-milk', function (q) {
    fig(q, 'bt1-milk', { n: 4 }, [['s', 'n', 'Drops of milk', 0, 60, 1, '']], function (s, out) {
      var L = 7, mus = 0.0725 * s.n, bal = Math.exp(-mus * L), dif = 1 / (1 + 0.75 * mus * 0.07 * L), h = two(s, 280, 'A word behind a glass and two curves', null, { x0: 0, x1: 60, y0: 0, y1: 1.05, yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'drops', yl: 'share left' }), a = h.A.o, w = Math.min(a.R - a.L - 20, 210), x = (a.L + a.R) / 2 - w / 2, y = a.T + 4, gh = a.B - a.T + 20;
      box(h.svg, x - 14, y + gh * 0.16, w + 28, gh * 0.7, '#fef9c3'); var v = 1 - dif; txt(h.svg, x + w / 2, y + gh * 0.63, 'LIFE', { size: w * 0.34, weight: 800, fill: '#1e3a8a' });
      el('rect', { x: x, y: y + gh * 0.1, width: w, height: gh * 0.88, fill: '#e8eef5', 'fill-opacity': Math.min(1, 0.08 + 0.92 * (1 - bal)) }, h.svg); el('path', { d: 'M' + x + ' ' + y + 'V' + (y + gh) + 'H' + (x + w) + 'V' + y, fill: 'none', stroke: h.c.muted, 'stroke-width': 3 }, h.svg);
      crv(h.B, function (n) { return Math.exp(-0.0725 * n * L); }, RED, 3); crv(h.B, function (n) { return 1 / (1 + 0.75 * 0.0725 * n * 0.07 * L); }, AMBER, 3); mark(h.B, s.n, bal, RED); mark(h.B, s.n, dif, AMBER); key(h.B, [[AMBER, 'light'], [RED, 'picture']], h.B.o.R - h.B.o.L - 76, 6);
      say(out, 'Of the light <strong>' + Math.round(100 * dif) + '%</strong> still gets through, of the picture <strong>' + (bal < 0.001 ? 'nothing' : p2(100 * bal) + '%') + '</strong>.<br>' + (s.n === 0 ? 'Clear water. Everything flies straight on.' : bal > 0.3 ? 'The word gets paler but stays sharp.' : bal > 0.01 ? 'You can just about guess it.' : 'The word is gone, although the glass is still bright.'), 'A glass of 200 ml, 7 cm wide. A drop is 0.05 ml. Rough values for whole milk.');
    });
  });

  /* Figure: ink */
  mk('fig-bt1-ink', function (q) {
    var A = powS(-5, 0), R = function (a) { return back(a, 1); };
    fig(q, 'bt1-ink', { v: 20 }, [['s', 'v', 'Swallowed per step', 0, 100, 1, function (v) { return p2(100 * A(v) / (1 + A(v))) + '%'; }]], function (s, out) {
      var a = A(s.v), r = R(a), h = two(s, 270, 'Brightness of a thick layer', { x0: -5, x1: 0, y0: 0, y1: 1.05, xt: [[-5, '0.001%'], [-3, '0.1%'], [-2, '1%'], [-1, '10%'], [0, '50%']], yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'swallowed per step', yl: 'thrown back' }, null);
      crv(h.A, function (x) { var k = Math.pow(10, x); return 1 / (1 + k); }, h.c.muted, 2, '5 4'); crv(h.A, function (x) { return R(Math.pow(10, x)); }, BLUE, 3); mark(h.A, Math.log10(a), r, RED); key(h.A, [[BLUE, 'thick layer'], [h.c.muted, 'a single step', '5 4']], 12, 130);
      var b = h.B.o, w = Math.min(190, b.R - b.L), x = (b.L + b.R) / 2 - w / 2; box(h.svg, x, b.T + 6, w, b.B - b.T, rgb(r, r, r), 1, h.c.muted); txt(h.svg, x + w / 2, b.B + 26, 'the layer seen from above', { size: h.fs(10.5), fill: h.c.ink2 });
      say(out, 'The layer throws back <strong>' + Math.round(100 * r) + '%</strong> of the light.<br>' + (r > 0.9 ? 'Like fresh snow: almost everything comes out again.' : r > 0.7 ? 'Visibly grey already, although hardly anything is lost at each step.' : r > 0.35 ? 'Grey. Many small losses have added up.' : 'Dark. Hardly any light survives the long way out.'), 'A step is the distance after which light has forgotten its direction. Approximate formula for a very thick layer.');
    });
  });

  quiz([
    ['Why is milk white?', 'Tiny droplets scatter all colours', 'It contains white dye', 'Fat is white', 'Cows eat light grass', 'Each single ingredient is clear or yellowish.'],
    ['What is the free path?', 'The mean distance between two hits', 'The way out of the tissue', 'The thickness of the skin', 'The wavelength', 'In skin it is less than a tenth of a millimetre.'],
    ['What does g = 0.9 mean?', 'Light keeps about 90% of its direction at each hit', '90% of the light is swallowed', '90% comes back', 'Light is 90% slower', 'Therefore it takes about ten hits to forget the direction.'],
    ['Where does the formula for g come from?', 'From research on dust between the stars', 'From dairies', 'From X-ray medicine', 'From photography', 'Henyey and Greenstein, 1941.'],
    ['What do very small particles scatter most?', 'Blue light', 'Red light', 'All colours alike', 'Only infrared', 'Hence the blue sky.'],
    ['Why is skimmed milk bluish?', 'Only the small protein balls are left', 'Water is added', 'It is colder', 'It is older', 'The large droplets of fat would scatter all colours.'],
    ['What disappears first in cloudy water?', 'The picture', 'The light', 'Both at the same time', 'The warmth', 'Only light that flew straight on carries the picture.'],
    ['Why does a trace of soot make snow so grey?', 'Light meets it again and again on its long way', 'Soot is very large', 'Soot melts the snow at once', 'It does not', 'Scattering magnifies absorption.'],
    ['How does one calculate light in tissue?', 'One throws dice for many photons', 'With a ruler', 'It is impossible', 'By counting the cells', 'The Monte Carlo method.'],
    ['How far must a wanderer walk to get ten steps away?', 'About a hundred steps', 'Ten steps', 'Twenty steps', 'A million steps', 'The distance grows only with the square root of the number of steps.']
  ]);
