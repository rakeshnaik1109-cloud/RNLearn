  var ERAS = [{ name: 'Lines and frames', color: '#2563eb' }, { name: 'Colour', color: '#dc2626' }, { name: 'Digital', color: '#0d9488' }];
  var EVENTS = [
    { year: '1884', icon: '💿', era: 0, sec: 1, title: 'Nipkow’s disc', text: 'A spinning disc with a spiral of holes cuts a picture into lines.' },
    { year: '1926', icon: '👤', era: 0, sec: 1, title: 'Baird’s faces', text: 'John Logie Baird shows moving faces with 30 lines.' },
    { year: '1932', icon: '↕️', era: 0, sec: 3, title: 'Interlace', text: 'Randall Ballard of RCA applies for a patent on sending odd and even lines separately.' },
    { year: '1941', icon: '🇺🇸', era: 0, sec: 3, title: '525 lines', text: 'The United States adopts the NTSC black-and-white standard.' },
    { year: '1953', icon: '🌈', era: 1, sec: 4, title: 'Compatible colour', text: 'The FCC approves NTSC colour, which old sets can still receive.' },
    { year: '1967', icon: '🇪🇺', era: 1, sec: 4, title: 'PAL and SECAM', text: 'Britain, West Germany and France start colour broadcasts.' },
    { year: '1982', icon: '🔢', era: 2, sec: 6, title: 'Digital studios', text: 'Recommendation BT.601 fixes how TV pictures become numbers.' },
    { year: '1996', icon: '🌐', era: 2, sec: 5, title: 'sRGB', text: 'The gamma curve of the CRT becomes the curve of the web.' },
    { year: '2009', icon: '📡', era: 2, sec: 6, title: 'Analogue off', text: 'The United States switches off full-power analogue TV.' },
    { year: '2018', icon: '8️⃣', era: 2, sec: 6, title: '8K on air', text: 'NHK starts an 8K satellite channel in Japan.' }
  ];
/* figures */
  /* Figure: band */
  mk('fig-ds3-band', function (q) {
    var N = 625, fr = 25, ar = 0, il = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds3-n', 'Lines', 30, 1125, 5, N, '', function (v) { N = v; draw(); }); sld(ctr, 'ds3-f', 'Pictures a second', 10, 60, 1, fr, '', function (v) { fr = v; draw(); }); var AR = [[4, 3], [16, 9]], set = buttons(ctr, ['4:3', '16:9'], function (i) { ar = i; set(i); draw(); }); set(0); var out = readout(q);
    function draw() {
      var a = AR[ar][0] / AR[ar][1], pts1 = N * N * a, rate = pts1 * fr, bw = 0.7 * rate / 2 / 1e6, c = C(), S = newSVG(w, q, 200, 'Bandwidth needed by a television picture'), svg = S.svg, fs = S.fs, x0 = 30, x1 = S.W - 30, X = function (m) { return x0 + (x1 - x0) * Math.log10(m / 0.001) / Math.log10(100 / 0.001); };
      [[0.01, 'AM radio station'], [0.2, 'FM radio station'], [6, 'analogue TV channel'], [30, '']].forEach(function (b) { if (!b[1]) return; var xx = X(b[0]); line(svg, xx, 40, xx, 120, c.muted, 1.2, '4 3'); txt(svg, xx, 34, b[1], { size: fs(9.5), fill: c.ink2 }); });
      box(svg, x0, 70, Math.max(2, X(Math.min(100, bw)) - x0), 26, bw <= 8 ? TEAL : RED, 0.8);
      [0.001, 0.01, 0.1, 1, 10, 100].forEach(function (m) { line(svg, X(m), 126, X(m), 131, c.muted); txt(svg, X(m), 146, m < 1 ? m * 1000 + ' kHz' : m + ' MHz', { size: fs(9.5), fill: c.muted }); }); line(svg, x0, 126, x1, 126, c.muted);
      txt(svg, (x0 + x1) / 2, 176, 'width of the radio channel (logarithmic)', { size: fs(10), fill: c.ink2 });
      out.innerHTML = N + ' lines in ' + AR[ar].join(':') + ' make about <strong>' + sci(pts1, 2) + ' picture points</strong>. At ' + fr + ' pictures a second, the signal needs about <strong>' + p3(bw) + ' MHz</strong>.<br>' + (bw > 8 ? 'Too wide for an analogue channel of 6 to 8 MHz.' : N <= 60 ? 'Narrow, but the picture is very coarse. Baird’s 30 lines went out on ordinary radio wavelengths.' : 'This fits a channel of the 1950s.') + NOTE + 'Rough estimate with the Kell factor of 0.7. Interlace does not change the bandwidth for a given number of full pictures a second; it halves the flicker.</span>';
    }
    live(draw);
  });

  /* Figure: chroma */
  mk('fig-ds3-chroma', function (q) {
    var bl = 6, mode = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds3-b', 'Blur', 1, 16, 1, bl, 'px', function (v) { bl = v; draw(); }); var set = buttons(ctr, ['Original', 'Blur the colour', 'Blur the brightness', 'Brightness only'], function (i) { mode = i; set(i); draw(); }); set(1); var out = readout(q);
    var Wd = 240, Ht = 150, base = null;
    function scene() {
      var cv = document.createElement('canvas'); cv.width = Wd; cv.height = Ht; var g = cv.getContext && cv.getContext('2d'); if (!g) return null;
      var gr = g.createLinearGradient(0, 0, 0, Ht); gr.addColorStop(0, '#3b82f6'); gr.addColorStop(0.6, '#bae6fd'); gr.addColorStop(0.61, '#16a34a'); gr.addColorStop(1, '#14532d'); g.fillStyle = gr; g.fillRect(0, 0, Wd, Ht);
      g.fillStyle = '#facc15'; g.beginPath(); g.arc(195, 32, 18, 0, 7); g.fill();
      [['#dc2626', 30], ['#f97316', 70], ['#a21caf', 110], ['#f8fafc', 150]].forEach(function (f) { g.fillStyle = f[0]; for (var k = 0; k < 3; k++) { g.beginPath(); g.arc(f[1] + k * 9, 118 + (k % 2) * 8, 5, 0, 7); g.fill(); } });
      g.fillStyle = '#7c2d12'; g.fillRect(170, 70, 50, 36); g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(164, 72); g.lineTo(195, 50); g.lineTo(226, 72); g.fill();
      g.fillStyle = '#111'; g.font = 'bold 22px sans-serif'; g.fillText('RNLearn', 14, 40); g.fillStyle = '#dc2626'; g.font = 'bold 13px sans-serif'; g.fillText('red on blue', 16, 62);
      return g.getImageData(0, 0, Wd, Ht);
    }
    function blur(a, r) { var o = new Float32Array(a.length), t = new Float32Array(a.length), x, y, k; for (y = 0; y < Ht; y++) for (x = 0; x < Wd; x++) { var s = 0, n = 0; for (k = -r; k <= r; k++) { var xx = x + k; if (xx >= 0 && xx < Wd) { s += a[y * Wd + xx]; n++; } } t[y * Wd + x] = s / n; } for (y = 0; y < Ht; y++) for (x = 0; x < Wd; x++) { var s2 = 0, n2 = 0; for (k = -r; k <= r; k++) { var yy = y + k; if (yy >= 0 && yy < Ht) { s2 += t[yy * Wd + x]; n2++; } } o[y * Wd + x] = s2 / n2; } return o; }
    function render() {
      if (!base) base = scene(); if (!base) return '';
      var n = Wd * Ht, Y = new Float32Array(n), Cb = new Float32Array(n), Cr = new Float32Array(n), i, d = base.data;
      for (i = 0; i < n; i++) { var r = d[4 * i], g = d[4 * i + 1], b = d[4 * i + 2]; Y[i] = 0.299 * r + 0.587 * g + 0.114 * b; Cb[i] = b - Y[i]; Cr[i] = r - Y[i]; }
      var r0 = Math.round(bl / 2); if (mode === 1) { Cb = blur(Cb, r0); Cr = blur(Cr, r0); } if (mode === 2) Y = blur(Y, r0); if (mode === 3) { Cb.fill(0); Cr.fill(0); }
      var cv = document.createElement('canvas'); cv.width = Wd; cv.height = Ht; var g2 = cv.getContext('2d'), im = g2.createImageData(Wd, Ht);
      for (i = 0; i < n; i++) { var R = Y[i] + Cr[i], B = Y[i] + Cb[i], G = (Y[i] - 0.299 * R - 0.114 * B) / 0.587; im.data[4 * i] = clamp(R, 0, 255); im.data[4 * i + 1] = clamp(G, 0, 255); im.data[4 * i + 2] = clamp(B, 0, 255); im.data[4 * i + 3] = 255; }
      g2.putImageData(im, 0, 0); return cv.toDataURL();
    }
    function draw() {
      var c = C(), S = newSVG(w, q, 10, 'A picture with its colour or brightness blurred'), ww = Math.min(S.W - 20, 560), hh = ww * Ht / Wd; S = newSVG(w, q, hh + 16, 'A picture with its colour or brightness blurred'); var svg = S.svg, src = render();
      if (src) el('image', { href: src, x: (S.W - ww) / 2, y: 8, width: ww, height: hh, style: 'image-rendering:pixelated' }, svg);
      out.innerHTML = ['The original picture.', '<strong>Colour blurred</strong> over ' + bl + ' points, brightness sharp. Hardly anything changes, apart from the red letters on blue.', '<strong>Brightness blurred</strong> over ' + bl + ' points, colour sharp. The picture is clearly unsharp.', '<strong>Brightness only</strong>: what a black-and-white set showed. It is still a complete picture.'][mode] + NOTE + 'The picture is split into luma Y and two colour differences, as in TV and video files. 4:2:0 video blurs the colour over about 2 points.</span>';
    }
    live(draw);
  });

  /* Figure: gamma */
  mk('fig-ds3-gamma', function (q) {
    var nb = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds3-k', 'Bits', 3, 8, 1, nb, '', function (v) { nb = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 330, 'Grey ramps coded with a straight scale and with a gamma curve'), svg = S.svg, fs = S.fs, x0 = 60, x1 = S.W - 20, n = Math.pow(2, nb), i;
      [['straight scale', function (v) { return v; }, 16], ['gamma 2.2', function (v) { return Math.pow(v, 2.2); }, 66]].forEach(function (r) { txt(svg, x0 - 6, r[2] + 22, r[0], { size: fs(9.5), fill: c.ink2, anchor: 'end' }); var steps = 240; for (i = 0; i < steps; i++) { var v = Math.floor(i / steps * n) / (n - 1); tile(svg, x0 + (x1 - x0) * i / steps, r[2], (x1 - x0) / steps + 1, 36, css([r[1](v), r[1](v), r[1](v)])); } });
      var o = { L: x0, R: x1, T: 130, B: 280, x0: 0, x1: 1, y0: 0, y1: 2, xl: 'brightness on the screen (0 = black, 1 = white)', yl: 'jump to next step', xt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], yt: [[0, '1%'], [1, '10%'], [2, '100%']] }, ax = axes(svg, c, fs, o);
      function jumps(f) { var P = []; for (i = 1; i < n - 1; i++) { var a = f(i / (n - 1)), b = f((i + 1) / (n - 1)); P.push([a, clamp(Math.log10(100 * (b - a) / a), 0, 2)]); } return P; }
      var A = jumps(function (v) { return v; }), B2 = jumps(function (v) { return Math.pow(v, 2.2); }); poly(clipG(svg, o.L, o.T - 2, o.R - o.L, o.B - o.T + 4), A, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.2 }); poly(clipG(svg, o.L, o.T - 2, o.R - o.L, o.B - o.T + 4), B2, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 }); hline(svg, ax, o, 0, c.ink2);
      vleg(svg, [[RED, 'straight scale'], [BLUE, 'gamma curve']], o.R - 120, o.T + 10, fs, c.ink2);
      var dark = function (f) { var k = 0; for (i = 0; i < n; i++) if (f(i / (n - 1)) <= 0.25) k++; return k; }, jump = function (f) { var best = 0; for (i = 1; i < n - 1; i++) { var a = f(i / (n - 1)), b = f((i + 1) / (n - 1)); if (a >= 0.03 && a <= 0.08) best = Math.max(best, (b - a) / a); } return best; };
      var lin = function (v) { return v; }, gam = function (v) { return Math.pow(v, 2.2); }, jl = jump(lin), jg = jump(gam);
      out.innerHTML = 'With <strong>' + nb + ' bits</strong> there are ' + n + ' steps from black to white. The darkest quarter of the brightness gets <strong>' + dark(lin) + '</strong> of them on a straight scale but <strong>' + dark(gam) + '</strong> with the curve.<br>Near 5% brightness one step jumps by ' + (jl ? Math.round(100 * jl) + '%' : 'more than the whole range') + ' on the straight scale and ' + (jg ? Math.round(100 * jg) + '%' : 'more than the whole range') + ' with the curve. Jumps of more than a few per cent show as bands.' + NOTE + 'The ramps are drawn with your screen’s own gamma, so the straight scale looks too bright and jumps in the shadows. With 8 bits the curve keeps shadow steps near 3%, the straight scale near 8%.</span>';
    }
    live(draw);
  });

  /* Figure: bits */
  mk('fig-ds3-bits', function (q) {
    var R = [['SD', 720, 576], ['HD', 1920, 1080], ['4K', 3840, 2160], ['8K', 7680, 4320]], ri = 1, fr = 60, bd = 8, sub = 2, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, R.map(function (r) { return r[0]; }), function (i) { ri = i; set(i); draw(); }); set(1); sld(ctr, 'ds3-r', 'Frames a second', 24, 120, 1, fr, '', function (v) { fr = v; draw(); }); sld(ctr, 'ds3-d', 'Bits per value', 8, 12, 2, bd, '', function (v) { bd = v; draw(); }); var SB = [['4:4:4', 3], ['4:2:2', 2], ['4:2:0', 1.5]], set2 = buttons(ctr, SB.map(function (s) { return s[0]; }), function (i) { sub = i; set2(i); draw(); }); set2(2); var out = readout(q);
    var STREAM = [3, 8, 20, 80];
    function draw() {
      var r = R[ri], raw = r[1] * r[2] * fr * bd * SB[sub][1], st = STREAM[ri] * 1e6 * Math.max(1, fr / 30) * 0.8, c = C(), S = newSVG(w, q, 170, 'Raw video rate compared with a typical stream'), svg = S.svg, fs = S.fs, x0 = 120, x1 = S.W - 20, X = function (v) { return x0 + (x1 - x0) * clamp(Math.log10(v / 1e5) / 6, 0, 1); };
      [[raw, 'raw', RED, 30], [st, 'typical stream', TEAL, 80]].forEach(function (b) { box(svg, x0, b[3], X(b[0]) - x0, 28, b[2], 0.8); txt(svg, x0 - 8, b[3] + 19, b[1], { size: fs(10), fill: c.ink2, anchor: 'end' }); });
      [1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11].forEach(function (v, i) { line(svg, X(v), 120, X(v), 125, c.muted); txt(svg, X(v), 140, ['100k', '1M', '10M', '100M', '1G', '10G', '100G'][i], { size: fs(9.5), fill: c.muted }); }); line(svg, x0, 120, x1, 120, c.muted); txt(svg, (x0 + x1) / 2, 160, 'bits per second (logarithmic)', { size: fs(10), fill: c.ink2 });
      out.innerHTML = r[0] + ' (' + r[1] + ' × ' + r[2] + ') at ' + fr + ' frames, ' + bd + ' bits, ' + SB[sub][0] + ': <strong>' + sci(raw, 2) + ' bits per second</strong> raw, ' + p3(raw / 8 / 1e9 * 3600) + ' GB per hour.<br>A typical stream uses about ' + p2(st / 1e6) + ' million bits a second: compression of about <strong>' + Math.round(raw / st) + ' to 1</strong>.' + NOTE + 'Stream rates are rough values for good-quality modern codecs; 8K rates are from trial broadcasts. 4:2:0 stores colour at a quarter of the points.</span>';
    }
    live(draw);
  });

  quiz([
    ['What did Nipkow’s disc do?', 'Cut a picture into lines', 'Store a picture', 'Make colour', 'Amplify a signal', 'A spiral of holes swept across the scene.'],
    ['Why does a sharper picture need much more bandwidth?', 'The number of points grows with the square of the lines', 'Lines must be thicker', 'Colours need more space', 'Sharp pictures are brighter', 'Doubling the lines gives four times the points.'],
    ['Where do the frame rates of 50 and 60 come from?', 'The frequency of the mains electricity', 'The speed of the eye', 'The speed of film', 'The radio frequency', 'Hum from the power supply then stood still.'],
    ['What does interlace send first?', 'The odd lines, then the even lines', 'The colour, then the brightness', 'The left half, then the right', 'Every frame twice', 'Two half-pictures per full picture.'],
    ['Why could black-and-white sets show NTSC colour broadcasts?', 'Brightness was sent as before and colour was hidden on a subcarrier', 'They had colour filters', 'The colour was sent on another channel', 'They could not', 'Old sets simply ignored the colour.'],
    ['Which primary contributes most to luma?', 'Green', 'Red', 'Blue', 'All equally', 'Y = 0.299 R + 0.587 G + 0.114 B.'],
    ['Why can colour be sent with less detail than brightness?', 'The eye sees fine detail mainly through brightness', 'Colour is not important', 'Colour signals are weaker', 'Screens cannot show colour detail', 'This is the idea behind 4:2:0.'],
    ['What does gamma describe?', 'A power curve between signal and light', 'The colour of the phosphor', 'The number of lines', 'The frame rate', 'Light grows roughly as the signal to the power 2.2.'],
    ['Why was the gamma curve kept after the CRT?', 'It spends code values where the eye needs them', 'Flat screens need it to work', 'It makes colours brighter', 'It saves power', 'Without it 8 bits would show bands in the dark.'],
    ['About how much does a 4K stream compress the raw video?', 'A hundred times or more', 'Twice', 'Ten times', 'Not at all', 'Raw video would need billions of bits a second.']
  ]);
