title = 'Pictures Through the Air'
summary = 'How engineers squeezed moving pictures into a radio channel, chose 50 and 60 frames a second, added colour without breaking black-and-white sets, and built a curve into every pixel.'
stand = 'On 17 December 1953 the American regulator approved a colour television system that every black-and-white set could still receive. The trick behind it, sending brightness sharply and colour blurred, is still inside every video you watch.'
tags = ['displays', 'television', 'video', 'colour', 'history']
glance = (
 'why pictures were cut into lines, how much radio space that takes, how colour was added secretly to a black-and-white signal, why every pixel value follows a curve, and why digital video needs compression.',
 'Parts 1 and 2.',
 'four interactive figures: the bandwidth of a picture, colour that may be blurred and brightness that may not, the curve that hides banding, and the size of raw video, plus six worked problems.')
sections = [
 ('A Spinning Disc', '''
In 1884 a student in Berlin, Paul Nipkow, patented a way to send pictures by wire. A disc with a spiral of small holes spun in front of the scene. Each hole swept across one strip of the picture, and a light-sensitive cell behind the disc turned the brightness of that strip into a current. A second disc at the other end, in front of a lamp that followed the current, would rebuild the picture strip by strip. [[nipkow1885]]

Nobody had a lamp fast enough or a cell sensitive enough. Forty years later John Logie Baird had both, just. On 26 January 1926 he showed moving faces to members of the Royal Institution in an attic in Soho. His pictures had <strong>30 lines</strong> and changed about 12 times a second. [[burns1986]]

Mechanical television never got much sharper than that. But Nipkow’s idea of cutting a picture into <strong>lines</strong> and sending them one after another survived. The electronic cameras and tubes of <a href="the-cathode-ray-tube.html">Part 2</a> scanned in exactly the same way. The question was how many lines, how often, and how much of the crowded radio spectrum that would need.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a spinning disc to 8K, 1884 to 2018.', 'The points are in order but not to scale.')),
 ('How Many Lines?', '''
A picture with more lines is sharper. But every line must also be sharp along its length, so the number of picture points grows with the <strong>square</strong> of the number of lines. And each point must be sent many times a second. A signal that has to change from dark to light and back <em>N</em> times a second needs a radio channel at least <em>N</em>/2 hertz wide. In 1940 Raymond Kell and his colleagues at RCA found that a scanned picture looks only about 70 per cent as sharp as its line count suggests, which saves some of that width. [[kell1940]]

The numbers that came out of this still shape the world. America chose 525 lines in 1941, Europe 625 lines after the war, and both needed a channel of 6 to 8 megahertz, a thousand times wider than a radio station. The <strong>frame rates</strong> came from the mains: 60 hertz in America, 50 in Europe. Any hum from the power supply then stood still on the screen instead of rolling through it.

Even so, 25 or 30 pictures a second flickered. Randall Ballard of RCA patented the solution in 1932: <strong>interlace</strong>. Send the odd lines first and the even lines next. The screen is lit 50 or 60 times a second, but the channel carries only 25 or 30 full pictures. [[ballard1939]] Interlaced video survived into the HD era as “1080i”.''', ('band', 'How wide is a picture?', 'Choose the lines, the shape and the frame rate, and see how much radio space the signal needs.')),
 ('Colour Without Breaking Black and White', '''
By 1950 America had millions of black-and-white sets. That October the Federal Communications Commission approved a colour system by CBS that showed red, green and blue pictures one after another. It worked, but the existing sets could not show it at all. [[fink1955]]

The industry committee NTSC found a cleverer way. Send the <strong>brightness</strong> as before, so that old sets show a normal picture. Engineers call it <strong>luma</strong>: Y = 0.299 R + 0.587 G + 0.114 B, weighted by how bright each primary looks. Then add two <strong>colour-difference</strong> signals, B − Y and R − Y, hidden on a small wave at 3.58 megahertz that falls between the existing parts of the signal. A black-and-white set ignores it. A colour set recovers R, G and B. The FCC approved this on 17 December 1953. [[fink1955]]

The colour signals could be sent with far less detail than the brightness, because the eye sees fine detail mainly through brightness. NTSC was prone to hue errors, so in Europe Walter Bruch at Telefunken developed PAL, which flips the phase of the colour signal on alternate lines so that errors cancel. Britain and West Germany started PAL broadcasts in 1967, the same year France began with its own SECAM. [[itu470]] Today video files still store luma at full detail and colour at a quarter of the points, a scheme called <strong>4:2:0</strong>.''', ('chroma', 'Blur the colour, keep the brightness.', 'Blur one part of the picture at a time and compare.')),
 ('The Curve Inside Every Pixel', '''
The light from a CRT is not proportional to the voltage on its grid. It grows roughly as the voltage to the power of 2.2 to 2.5. Half the voltage gives only about a fifth of the light. This power is called <strong>gamma</strong>. Instead of building a correcting circuit into every receiver, the engineers built the inverse curve into the <strong>camera</strong>. The signal on the air was already bent so that the tube would bend it straight again. [[poynton2012]]

It turned out to be a lucky choice. Our sense of brightness is also bent: in the dark we notice tiny differences, in bright light only larger ones. A signal that is bent like gamma spends its steps where our eyes need them. When pictures became numbers, this mattered a great deal. With 8 bits and a straight scale, the darkest steps would be visible bands. With the curve, 8 bits are just enough.

So the curve stayed long after the CRT. The sRGB standard of 1996 builds it into every image on the web, and in 2011 the ITU wrote down a gamma of 2.4 for flat-panel studio monitors, in imitation of the CRT. [[stokes1996]] [[itu1886]] When you set a pixel to 128 out of 255, the screen gives you about 22 per cent of full brightness, not 50.''', ('gamma', 'Why the curve saves bits.', 'Choose how many bits the signal has and compare a straight scale with a curved one. Look at the dark end.')),
 ('From Waves to Numbers', '''
In the 1990s television became digital. Each picture became a grid of numbers: 720 points per line for standard pictures, as fixed in 1982, and 1920 × 1080 for high definition. [[itu601]] But a grid of numbers is enormous. One second of uncompressed HD video at 60 pictures a second needs about 3 billion bits.

What makes digital TV possible is <strong>compression</strong>. Neighbouring points are similar, and so are neighbouring pictures, so it is enough to send what has changed and a summary of what has not. The MPEG-2 standard of 1995 squeezed a standard TV picture by a factor of 30 to 50. Its successors, H.264 and H.265, halved the size each time. A film streamed in 4K today arrives at about 15 to 25 million bits a second, a hundredth of the raw data or less.

Digital broadcasts also freed the air. The United States switched off full-power analogue television on 12 June 2009, Japan in 2011 and the UK in 2012. [[fcc2009]] The old analogue channels went to mobile phones. Meanwhile pictures grew: in 2018 the Japanese broadcaster NHK started a channel in 8K, with 7680 × 4320 points.''', ('bits', 'The size of raw video.', 'Set the picture size, the frame rate and the bits, and compare with what a stream actually uses.')),
 ('What Comes Next', '''
By the 1990s the broadcast side had nearly everything: sharp pictures, colour, digital signals. The weak link was the screen itself. A CRT big enough for an HD picture was too heavy, deep and power-hungry for most living rooms.

The first serious answer came from a lab that wanted something quite different: a screen that remembered its own picture, for a teaching computer at a university in Illinois. It was a sandwich of glass full of glowing gas, the plasma display of <a href="plasma-tiny-neon-lamps.html">Part 4</a>.''', None)]
problems = [
 ('A channel for 625 lines', 'A 625-line picture in 4:3 has about 833 points per line and is sent 25 times a second. With a Kell factor of 0.7, the highest frequency needed is about 0.7 × points per second/2. How much is that?', '625 × 833 × 25 = 13.0 million points a second. Half of that is 6.5 MHz, and 0.7 × 6.5 = 4.6 MHz. Real systems used 5 to 6 MHz.'),
 ('Luma of colours', 'Using Y = 0.299 R + 0.587 G + 0.114 B with values from 0 to 1, what is the luma of pure red, of yellow (red + green) and of pure blue?', 'Red 0.299, yellow 0.886, blue 0.114. On a black-and-white set, blue looks almost black and yellow almost white.'),
 ('The effect of gamma', 'A screen has a gamma of 2.2. What fraction of full light does a signal of 0.5 give? And 0.25?', '0.5²·² = 0.218 and 0.25²·² = 0.047.'),
 ('Raw HD video', 'How many bits per second does 1920 × 1080 video at 30 frames a second need with 8 bits per value and 4:2:0 colour (on average 12 bits per point)?', '1920 × 1080 × 30 × 12 = 746 million bits a second.'),
 ('A hidden carrier', 'NTSC put its colour subcarrier at 227.5 times the line frequency of 15,734.26 Hz. What is its frequency?', '227.5 × 15,734.26 = 3,579,545 Hz, the famous 3.58 MHz. The half number makes the colour pattern cancel out on alternate lines.'),
 ('29.97 instead of 30', 'With colour, NTSC slowed the frame rate from 30 to 30/1.001 = 29.97 per second. How many fewer frames are shown in one hour?', '30 × 3600 = 108,000 against 107,892: 108 fewer, 3.6 seconds. Editors still correct this with “drop-frame” timecode.')]
openq = [('Will interlace ever vanish?', 'Most screens today are progressive and must convert interlaced broadcasts. Archives of interlaced video will need conversion for as long as they are watched.'), ('Is gamma still the best curve?', 'For very bright screens, new curves based directly on human sensitivity do better, as Part 10 shows.'), ('How far can compression go?', 'Codecs that use machine learning promise further savings, at the cost of much more computing.')]
tryit = [('Find the luma.', 'Turn a colourful photo to black and white in any photo app. Compare blue sky and yellow flowers: their brightness follows the luma weights.'), ('See the 4:2:0 trick.', 'Look closely at red text on a blue background in a heavily compressed video. The colour bleeds around the letters, while the shapes stay sharp.'), ('Measure your data.', 'Check how much data an hour of HD streaming uses on your phone and divide by 3600 to get the rate per second.'), ('Count the lines.', 'Photograph an old TV screen with a fast shutter: you will catch only part of the picture, a band left by the scanning beam.')]
myths = [('Colour TV sends three full pictures.', 'It sends brightness at full detail and colour with much less, because the eye hardly notices.'), ('The frame rates 50 and 60 were chosen for the eye.', 'They were chosen to match the mains electricity.'), ('Pixel values are proportional to light.', 'They follow a gamma curve. Value 128 is about a fifth of the light of 255.'), ('Digital TV sends every pixel.', 'It sends mostly the changes, compressed about a hundred times.')]
keys = ['Pictures are sent as lines. More lines need far more bandwidth.', 'Frame rates of 50 and 60 come from the mains. Interlace doubled the flicker rate for free.', 'Colour TV sends brightness sharply and colour blurred, and black-and-white sets ignore the colour.', 'Gamma, a curve inherited from the CRT, spends code values where the eye needs them.', 'Digital video works only because of compression, about a hundred to one.']
quiz_intro = 'Ten quick questions on sending pictures.'
people = [
 ('Paul Nipkow', '1860–1940<br>Germany', 'The scanning disc (1884)', 'First to propose cutting a picture into lines.'),
 ('John Logie Baird', '1888–1946<br>Scotland', 'Mechanical television (1926)', 'Showed moving faces and later the first colour television, mechanically.'),
 ('Raymond Kell', '1904–1986<br>USA', 'The Kell factor (1940)', 'Measured how sharp a scanned picture really looks.'),
 ('Randall Ballard', '1893–1978<br>USA', 'Interlace (1932)', 'Halved the flicker problem without more bandwidth.'),
 ('Walter Bruch', '1908–1990<br>Germany', 'PAL colour (1962)', 'Made colour TV that corrects its own hue errors.')]
REFS = {
 'nipkow1885': ref('Nipkow, P.', 1885, 'Elektrisches Teleskop', 'German patent 30105, filed 6 January 1884.'),
 'burns1986': ref('Burns, R. W.', 1986, 'British Television: The Formative Years', 'Peter Peregrinus / IEE, London.'),
 'kell1940': ref('Kell, R. D., Bedford, A. V. &amp; Fredendall, G. L.', 1940, 'A determination of optimum number of lines in a television system', '<em>RCA Review</em>, 5: 8–30.'),
 'ballard1939': ref('Ballard, R. C.', 1939, 'Television system', 'US Patent 2,152,234, filed 1932.'),
 'fink1955': ref('Fink, D. G. (ed.)', 1955, 'Color Television Standards: Selected Papers and Records of the National Television System Committee', 'McGraw-Hill, New York.'),
 'itu470': ref('International Telecommunication Union', 1998, 'Recommendation ITU-R BT.470-6: Conventional television systems', 'Geneva. Parameters of NTSC, PAL and SECAM.'),
 'poynton2012': ref('Poynton, C.', 2012, 'Digital Video and HD: Algorithms and Interfaces', '2nd edition. Morgan Kaufmann, Waltham, MA.'),
 'stokes1996': ref('Stokes, M., Anderson, M., Chandrasekar, S. &amp; Motta, R.', 1996, 'A standard default color space for the Internet: sRGB', 'Hewlett-Packard and Microsoft. Later IEC 61966-2-1 (1999).'),
 'itu1886': ref('International Telecommunication Union', 2011, 'Recommendation ITU-R BT.1886: Reference electro-optical transfer function for flat panel displays used in HDTV studio production', 'Geneva.'),
 'itu601': ref('International Telecommunication Union', 1982, 'Recommendation ITU-R BT.601: Studio encoding parameters of digital television for standard 4:3 and wide-screen 16:9 aspect ratios', 'Geneva.'),
 'fcc2009': ref('Federal Communications Commission', 2009, 'DTV transition: full-power stations end analog broadcasting on June 12, 2009', 'FCC, Washington, DC.')}
glossary = [
 G('Interlacing', 'Drawing a video picture in two passes, first the odd lines and then the even ones, so that the screen is refreshed twice as often for the same signal.', 'interlace', 'interlaced'),
 G('Luma', 'The brightness part of a video signal, a weighted sum of red, green and blue: Y = 0.299 R + 0.587 G + 0.114 B in standard TV.'),
 G('Chroma subsampling', 'Storing the colour parts of a video at fewer points than the brightness, as in 4:2:0, because the eye sees fine detail mainly in brightness.', '4:2:0'),
 G('Gamma correction', 'Bending a video signal with a power curve so that code values are spent evenly for the eye; the screen applies the inverse curve.', 'gamma')]
