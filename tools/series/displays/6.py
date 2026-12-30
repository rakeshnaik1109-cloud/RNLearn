title = 'The Active Matrix'
summary = 'A grid of wires cannot drive a million liquid-crystal pixels. How a transistor for every pixel, made of a film of silicon on glass, turned the LCD into laptops and televisions.'
stand = 'In 1973 Peter Brody at Westinghouse showed a liquid-crystal panel six inches square in which every one of its 14,000 pixels had its own transistor. Hardly anyone paid attention. Twenty years later nearly every laptop screen was built that way.'
tags = ['displays', 'LCD', 'transistors', 'TFT', 'manufacturing']
glance = (
 'why a passive grid of wires fails for large screens, how a thin-film transistor holds each pixel’s voltage, how glass for screens grew to three metres, how IPS and VA fixed the view from the side, and why an LCD lets through only a few per cent of its light.',
 'Part 5.',
 'four interactive figures: the limit of a passive grid, charging a pixel in a few microseconds, panels cut from a sheet of mother glass and where the light of an LCD goes, plus six worked problems.')
sections = [
 ('Too Many Pixels, Too Few Wires', '''
A digital watch has a few dozen segments, and each can have its own wire. A screen of 1000 × 1000 pixels would need a million wires. The obvious solution is a <strong>grid</strong>: run 1000 wires across in rows on one plate and 1000 down in columns on the other. Each pixel sits where a row and a column cross, and 2000 wires reach a million pixels.

Then select one row at a time. While a row is selected, put the right voltage on each column, and the pixels of that row get what they need. Then go to the next row. This is called <strong>multiplexing</strong>, and it is how the CRT of <a href="the-cathode-ray-tube.html">Part 2</a> drew its picture too.

For a CRT it worked because a phosphor glows brightly for a moment and the eye averages. A liquid crystal is different. It is too slow to follow short pulses and reacts to the average of the voltage over many rows, including the voltages meant for other pixels in its column. As we shall see, that average makes all pixels almost the same. The answer was to give every pixel a tiny switch of its own: the <strong>active matrix</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a 6-inch prototype to glass three metres long, 1968 to 2018.', 'The points are in order but not to scale.')),
 ('The Limit of the Grid', '''
In 1974 Paul Alt and Peter Pleshko at IBM worked out what a passive grid can achieve at best. If there are <em>N</em> rows, each pixel is selected for only 1/<em>N</em> of the time. Whatever voltages one chooses, the ratio between the average voltage on an “on” pixel and on an “off” pixel can never be more than √((√<em>N</em> + 1)/(√<em>N</em> − 1)). [[alt1974]] For 100 rows that is 1.105. For 480 rows it is only 1.047: the on and off pixels differ by under 5 per cent.

A liquid crystal must therefore switch from bright to dark within that tiny voltage step. The twisted nematic cell of <a href="crystals-that-flow.html">Part 5</a> is far too gentle. In 1984 Terry Scheffer and Jürgen Nehring at Brown Boveri in Switzerland twisted the molecules through 180 to 270 degrees instead of 90, which made the curve much steeper. [[scheffer1984]] These <strong>supertwisted</strong> screens filled the laptops and early phones of the late 1980s and 1990s, often in yellowish green and dark blue.

They were slow and blurred moving pointers, and their contrast was poor. A switch per pixel removes the limit completely.''', ('alt', 'The limit of a passive grid.', 'Increase the number of rows and see how close the “on” and “off” voltages come.')),
 ('A Switch for Every Pixel', '''
In 1968 Bernard Lechner at RCA proposed placing a transistor and a small capacitor at every pixel. [[lechner1971]] When the row is selected, the transistor is opened and the column voltage charges the pixel. Then the transistor closes, and the pixel <strong>holds</strong> its voltage until the next frame, while the other rows are written. The liquid crystal now sees the full voltage all the time.

The problem was making a million transistors on glass. Silicon chips are cut from crystals that cannot be made as large as a window. Peter Brody at Westinghouse used films of cadmium selenide and showed his 6 × 6 inch panel in 1973. [[brody1973]] In 1979 Walter Spear and Peter LeComber in Dundee showed that <strong>amorphous silicon</strong>, deposited as a thin film from a gas at about 300 °C, makes usable transistors. [[lecomber1979]] Electrons move a thousand times more slowly in it than in a crystal, but it can be laid on glass of any size. That is the <strong>thin-film transistor</strong>, or TFT.

Speed still matters. A 4K screen at 120 frames a second has 2160 rows and must write each in less than 4 microseconds. Amorphous silicon struggles with that. Since 2012, many screens use oxide semiconductors such as IGZO, first shown by Hideo Hosono’s group in 2004, which are about twenty times faster. [[nomura2004]]''', ('charge', 'Charging one pixel.', 'Choose the screen and the transistor material. Does the pixel charge fully while its row is selected?')),
 ('Ever Larger Glass', '''
The first colour TFT screens were tiny. In 1984 Seiko Epson sold a pocket TV with a 2-inch colour screen. In 1988 Sharp showed a 14-inch colour TFT screen, as large as a small TV, and the industry began to believe that flat screens could one day replace the CRT. [[kawamoto2002]] Laptops with colour TFT screens arrived in the early 1990s.

What made them cheap was the <strong>size of the glass</strong>. Transistors, colour filters and wires are made on a large sheet, the mother glass, which is then cut into screens. Each new generation of factory uses a larger sheet: about 30 × 40 cm in 1990, 2.2 × 2.5 metres in the mid-2000s, and in 2018 sheets of 2.94 × 3.37 metres, larger than a garage door, at a factory in Hefei in China. A larger sheet makes more screens in one pass through the machines, and allows large TVs at all.

The machines that coat and pattern these sheets cost billions. The glass is about half a millimetre thick and must be flat to a few micrometres. The colour filters are aligned to the transistors with an accuracy finer than a hair. All of this was solved by a few companies in Japan, Korea, Taiwan and China, and it is why the price of a square metre of LCD fell by about 90 per cent in twenty years.''', ('glass', 'Panels from one sheet.', 'Choose a generation of mother glass and a TV size. How many panels fit on one sheet?')),
 ('Seeing from the Side', '''
Twisted nematic screens had one more weakness. Looked at from the side, or from below, the colours turned pale or even reversed, because light crossing the layer at an angle meets the tilted molecules differently. Laptop users of the 1990s learned to tilt the lid to get a good picture.

Two new arrangements fixed this. In <strong>in-plane switching</strong>, or IPS, both electrodes sit on the same plate, and the molecules turn within the plane of the screen instead of standing up. Hitachi brought it to market in 1996. [[ohe1995]] In <strong>vertical alignment</strong>, or VA, the molecules stand upright when there is no voltage, which gives a very dark black, and tilt when a voltage is applied. Fujitsu used several small regions tilting in different directions to make the picture look the same from different sides. [[takeda1998]] IPS is common in phones and monitors, VA in TVs.

Both still waste most of the light. The polarisers remove more than half, the wires and transistors cover part of each pixel, and each colour filter removes about two thirds of the white light behind it. Of the light that leaves the lamp, only about <strong>5 per cent</strong> reaches the eye.''', ('budget', 'Where the light of an LCD goes.', 'Follow 100 units of backlight through the layers of an LCD.')),
 ('What Comes Next', '''
An LCD only switches light. It needs a lamp behind it, and for twenty years that lamp was a set of thin fluorescent tubes, much like those in an office ceiling. They were bulky, contained mercury and gave colours that left gaps in the spectrum.

The lamp that replaced them came from a breakthrough in blue light, and then from crystals so small that their size decides their colour. Together they let LCDs show richer colours and darker blacks. That is <a href="backlights-and-quantum-dots.html">Part 7</a>.''', None)]
problems = [
 ('Counting wires', 'How many wires does a 1920 × 1080 grid need, counting one wire per row and one per column of pixels?', '1920 + 1080 = 3000 wires instead of over 2 million. With three subpixels per pixel it is 5760 columns + 1080 rows = 6840.'),
 ('The Alt–Pleshko limit', 'Use √((√N + 1)/(√N − 1)) for N = 64 rows.', '√N = 8, so √(9/7) = 1.134. The on voltage can be at most 13% larger than the off voltage.'),
 ('Row time', 'A 1920 × 1080 screen is refreshed 60 times a second. How long is each row selected?', '1/(60 × 1080) = 15.4 µs.'),
 ('Charging accuracy', 'A pixel charges as 1 − e^(−t/τ). How many time constants are needed to reach 99.8% of the target, about half a step of 8-bit grey?', 'e^(−t/τ) = 0.002, so t = τ × ln 500 = 6.2τ.'),
 ('Panels per sheet', 'A 55-inch 16:9 panel is about 1.22 m × 0.68 m. How many fit on a sheet of 2.94 m × 3.37 m?', 'Along 2.94 m: 2 widths of 1.22 m; along 3.37 m: 4 heights of 0.68 m. That is 8 panels (the makers get 8 in practice).'),
 ('Light budget', 'A polariser passes 43%, the pixel opening 70%, the colour filter 30% and the front polariser 90%. What fraction of the backlight gets through?', '0.43 × 0.70 × 0.30 × 0.90 = 0.081, about 8%. Losses in the liquid crystal and films bring it nearer 5%.')]
openq = [('How long will the LCD last?', 'LCDs are still the most common screens in the world, from cars to TVs. Whether OLED and microLED will replace them everywhere depends mostly on cost.'), ('Can TFTs be printed?', 'Printing transistors on plastic like ink on paper would make cheap, flexible screens. The transistors are still too slow and too uneven.'), ('How do factories reach high yield?', 'A screen with millions of transistors must have almost no defects. Repair by lasers and careful statistics are trade secrets.')]
tryit = [('Tilt an old laptop.', 'If you have an old laptop with a TN screen, tilt it back and forth. The picture changes colour and brightness. Do the same with a phone, which almost certainly does not.'), ('Look at the subpixels.', 'Under a magnifier, an LCD subpixel is a rectangle with a small dark corner: that is the transistor.'), ('Hold the polariser.', 'Turn polarising sunglasses in front of an LCD and an OLED phone. Both go dark at some angle, the OLED because it has an anti-reflection polariser.'), ('Measure your screen.', 'Find out the resolution and refresh rate of your monitor and work out how long each row is selected.')]
myths = [('Each LCD pixel is lit by its own light.', 'All pixels share one backlight. The liquid crystal only lets more or less of it through.'), ('The transistors are on a silicon chip.', 'They are a film less than a micrometre thick laid directly on the glass.'), ('Passive LCDs were just older technology.', 'They hit a mathematical limit: with many rows the on and off voltages become almost equal.'), ('A brighter LCD needs a brighter liquid crystal.', 'The liquid crystal makes no light. Brightness comes from the backlight, minus the 95% that is lost.')]
keys = ['A grid of rows and columns needs few wires, but liquid crystals respond to the average voltage.', 'Alt and Pleshko showed that a passive grid of N rows cannot separate on and off by more than √((√N+1)/(√N−1)).', 'A thin-film transistor at each pixel holds its voltage for a whole frame.', 'Ever larger sheets of mother glass made LCDs cheap, up to 2.94 × 3.37 m.', 'IPS and VA fixed the view from the side, but an LCD still passes only about 5% of its backlight.']
quiz_intro = 'Ten quick questions on the active matrix.'
people = [
 ('Bernard Lechner', '1932–2014<br>USA', 'Active matrix (1968)', 'Proposed a transistor and capacitor at every pixel.'),
 ('Peter Brody', '1920–2011<br>Hungary, USA', 'First active-matrix LCD (1973)', 'Built a 6-inch panel with cadmium selenide transistors.'),
 ('Paul Alt and Peter Pleshko', 'worked at IBM<br>USA', 'The multiplexing limit (1974)', 'Showed why passive grids fail for large screens.'),
 ('Walter Spear and Peter LeComber', '1921–2008 and 1941–1992<br>Scotland', 'Amorphous-silicon transistors (1979)', 'Made the material that almost every LCD used for thirty years.'),
 ('Hideo Hosono', 'born 1953<br>Japan', 'Oxide transistors (2004)', 'Showed transparent, fast transistors of IGZO.')]
REFS = {
 'alt1974': ref('Alt, P. M. &amp; Pleshko, P.', 1974, 'Scanning limitations of liquid-crystal displays', '<em>IEEE Transactions on Electron Devices</em>, 21: 146–155.'),
 'scheffer1984': ref('Scheffer, T. J. &amp; Nehring, J.', 1984, 'A new, highly multiplexable liquid crystal display', '<em>Applied Physics Letters</em>, 45: 1021–1023.'),
 'lechner1971': ref('Lechner, B. J., Marlowe, F. J., Nester, E. O. &amp; Tults, J.', 1971, 'Liquid crystal matrix displays', '<em>Proceedings of the IEEE</em>, 59: 1566–1579.'),
 'brody1973': ref('Brody, T. P., Asars, J. A. &amp; Dixon, G. D.', 1973, 'A 6 × 6 inch 20 lines-per-inch liquid-crystal display panel', '<em>IEEE Transactions on Electron Devices</em>, 20: 995–1001.'),
 'lecomber1979': ref('LeComber, P. G., Spear, W. E. &amp; Ghaith, A.', 1979, 'Amorphous-silicon field-effect device and possible application', '<em>Electronics Letters</em>, 15: 179–181.'),
 'nomura2004': ref('Nomura, K., Ohta, H., Takagi, A., Kamiya, T., Hirano, M. &amp; Hosono, H.', 2004, 'Room-temperature fabrication of transparent flexible thin-film transistors using amorphous oxide semiconductors', '<em>Nature</em>, 432: 488–492.'),
 'kawamoto2002': ref('Kawamoto, H.', 2002, 'The history of liquid-crystal displays', '<em>Proceedings of the IEEE</em>, 90: 460–500.'),
 'ohe1995': ref('Oh-e, M., Ohta, M., Aratani, S. &amp; Kondo, K.', 1995, 'Principles and characteristics of electro-optical behaviour with in-plane switching mode', '<em>Proceedings of the 15th International Display Research Conference (Asia Display ’95)</em>: 577–580.'),
 'takeda1998': ref('Takeda, A., Kataoka, S., Sasaki, T. et al.', 1998, 'A super-high-image-quality multi-domain vertical alignment LCD by new rubbing-less technology', '<em>SID Symposium Digest</em>, 29: 1077–1080.')}
glossary = [
 G('Active matrix', 'A way of driving a display in which every pixel has its own transistor switch and capacitor, so it holds its signal for a whole frame.', 'active-matrix'),
 G('Passive matrix', 'A display driven only by a grid of row and column wires, without a switch at each pixel.', 'passive-matrix'),
 G('Thin-film transistor', 'A transistor made from a semiconductor film less than a micrometre thick deposited on glass or plastic, used at every pixel of an active-matrix display.', 'thin-film transistors', 'TFT', 'TFTs'),
 G('In-plane switching', 'An LCD mode in which the liquid-crystal molecules turn within the plane of the screen, giving wide viewing angles.', 'IPS'),
 G('Mother glass', 'The large glass sheet on which the transistors and filters of many display panels are made at once before it is cut up.')]
