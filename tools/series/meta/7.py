title = 'The Trouble with Colour'
summary = 'A flat lens focuses blue light in a different place from red, and the other way round from glass. Why that is so, how pillars can correct it, and why a law of nature sets a limit.'
stand = 'Newton gave up on glass lenses because of their coloured fringes and built a telescope with a mirror. Flat lenses have this fault ten times over.'
tags = ['metamaterials', 'metasurfaces', 'optics', 'colour', 'photonics']
glance = (
 'why rings spread out colours, how large the error is, how a pillar can correct it, what the limit is, and how glass and pillars together solve the problem.',
 'Parts 5 and 6.',
 'four interactive figures: three colours and three foci, a camera picture with fringes, a budget of delay and a team of two lenses, plus six worked problems.')
sections = [
 ('The Wrong Cycles Thrown Away', '''
In Part 5 we saved all the glass by throwing away <strong>whole cycles</strong>. That was clever, for <strong>one</strong> wavelength. For another a cycle has another length. Where green light is exactly three cycles ahead, red light is 2.5 cycles ahead, and throwing away three is wrong.

So the rings of a lens made for green do not fit red. Red light is bent <strong>more strongly</strong>, blue light less. That is just as with a CD, which fans out white light into a rainbow: a diffraction grating deflects long waves most.

Glass does it the other way round. It bends <strong>blue</strong> more strongly, as in a prism. And much more weakly: between blue and red the focal length of a glass lens changes by some two per cent. With a flat lens it changes by more than <strong>thirty</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Newton’s mirror to hybrid lenses.', 'The points are in order but not to scale.')),
 ('Three Colours, Three Foci', '''
For a simple flat lens there is a rule without any material constant in it: focal length times wavelength is <strong>constant</strong>. If it focuses green of 550 nanometres at 10 millimetres, it focuses blue of 450 at 12.2 and red of 650 at 8.5.

If you place a sensor at the green focus, blue and red are blurred discs there. In the picture every edge gets a <strong>coloured fringe</strong>, and the contrast sinks.

Where there is only one colour this does not matter at all: with lasers, in scanners, in the distance sensor of a telephone. And it can even be <strong>useful</strong>: a flat lens with a pinhole behind it is a simple spectrometer, since moving it picks out one colour after another.''', ('foci', 'Where do the colours meet?', 'Choose the kind of lens and move the sensor.')),
 ('What the Camera Sees', '''
How bad is it in a picture? It depends on the <strong>depth</strong> over which a lens is sharp. This is about λ/NA². With a small lens of low NA the depth can be larger than the distance between the coloured foci. Then the error drowns in the general blur. With a <strong>large</strong> lens it dominates.

So everything gets worse with size. A flat lens of a tenth of a millimetre can give passable coloured pictures. One of a centimetre cannot, at least not in white light.

One way out is the <strong>computer</strong>. If one knows exactly how each colour is smeared, one can subtract part of it again. That helps, but costs light and amplifies noise. With trained neural networks pictures have been taken with lenses the size of a <strong>grain of salt</strong>.''', ('fringe', 'A white line on the sensor.', 'Change the size of the lens and its bandwidth.')),
 ('Pillars with Two Properties', '''
Can one do it better? At each place the pillar must deliver not only the right <strong>phase</strong> for green but also the right <strong>change</strong> of phase from blue to red. That is a <strong>delay in time</strong>: pulses from the middle have to wait longer than those from the edge, so that all arrive at once.

Wider, hollow or cross-shaped pillars of equal height have different delays with equal phase. In 2018 two groups used this, at Harvard and in Taiwan and Nanjing, and built lenses that focus from blue to red <strong>at the same point</strong>. [[chen2018]] [[wang2018]]

But the delay available is <strong>small</strong>. A layer 600 nanometres high holds back light by a few femtoseconds at most. That is enough only for lenses some <strong>tens of micrometres</strong> wide. It is no matter of skill: for a larger lens the light would need more time than the thin layer can give. [[presutti2020]]''', ('budget', 'How large can it be?', 'Change height, contrast and NA.')),
 ('Better as a Team', '''
If glass and flat lens have <strong>opposite</strong> errors, one can let them cancel each other out. That is an old trick: Chester Moor Hall combined two kinds of glass into an <strong>achromat</strong> around 1730. With a flat lens it is even easier, because its error is so large: it needs to do only about a <strong>twentieth</strong> of the work, and the glass the rest.

Such hybrid lenses exist in camera objectives, with diffractive rings in place of pillars. The flat part is weak, its rings are wide and easy to make, and it replaces a whole heavy lens of special glass.

So perhaps the question “metalens <strong>or</strong> glass?” is the wrong one.''', ('team', 'Glass and pillars together.', 'Divide the work until blue and red meet.')),
 ('More Than a Lens', '''
We have seen two limits: an unavoidable rainbow for large flat lenses, and a small budget of delay. Both come from the <strong>thinness</strong>. What is thin cannot hold light for long.

But in one respect flat optics is superior to glass. A lens surface is smooth and can hardly do more than focus. A forest of pillars can do something different at <strong>every</strong> place, and for every polarisation something different again. One can fit whole pictures into it. On to <a href="holograms-and-painted-light.html">Part 8</a>.''', None)]
problems = [
 ('Three foci', 'A flat lens has f = 5 mm at 532 nm. Where does it focus 450 nm and 635 nm?', 'f × 532/λ: 5.91 mm and 4.19 mm.'),
 ('Blur', 'The lens is 1 mm wide. How large is the blue disc on a sensor at 5 mm?', '1 mm × (5.91 − 5)/5.91 = 0.154 mm.'),
 ('Depth', 'How deep is the sharp range at NA 0.1 and 532 nm?', 'λ/NA² = 53 µm. The colours are 1,700 µm apart.'),
 ('Budget', 'A layer 1 µm high delays by an index difference of 1.5. How large is that in femtoseconds?', '1.5 µm/c = 5 fs.'),
 ('Largest lens', 'Needed is a path difference of about R × NA/2. How large may R be with this layer at NA 0.1?', '1.5 µm × 2/0.1 = 30 µm.'),
 ('Team', 'Glass has an Abbe number of 64, the flat part −3.45. What share of the refractive power must the flat part take on?', '3.45/(64 + 3.45) = 5%.')]
openq = [('How far can one stretch the limit?', 'With thicker, curved or folded structures the delay can be increased. Then it is hardly flat any more.'), ('How much can the computer take over?', 'Where light is plentiful, much. How one designs lens and calculation together is a lively subject.'), ('Is a few discrete colours enough?', 'For screens and projectors red, green and blue would do. Lenses that bring exactly three colours together can be larger.')]
tryit = [('Fringes.', 'Look through the edge of a strong magnifying glass at a white window frame. Which colour lies on the outside?'), ('Rainbow from a disc.', 'Let sunlight fall on a CD. Which colour is deflected the most? Compare with a prism.'), ('Photograph fringes.', 'Take a picture of bare branches against a bright sky and enlarge a corner. Do you see purple edges?'), ('Work it out.', 'How much faster must the edge be than the middle for a lens of 1 cm with NA 0.5?')]
myths = [('Flat lenses are bad lenses.', 'For one colour they are perfect.'), ('The colour error comes from the material.', 'In simple flat lenses it comes only from the geometry of the rings.'), ('An achromatic flat lens of any size is only a question of time.', 'Thin layers cannot delay light for long enough.'), ('Blue is always bent the most.', 'In glass yes, by gratings and flat lenses it is the other way round.')]
keys = ['In a simple flat lens focal length times wavelength is constant.', 'The error is the reverse of that of glass and about twenty times larger.', 'Pillars with the right delay can correct small lenses.', 'The size is limited by height times index contrast.', 'Glass with a weak flat lens makes a good achromat.']
quiz_intro = 'Ten quick questions on colour.'
people = [
 ('Isaac Newton', '1642–1727<br>England', 'Mirror telescope (1668)', 'Wrongly thought the colour error of lenses could not be corrected.'),
 ('Chester Moor Hall', '1703–1771<br>England', 'The achromat (c. 1730)', 'A lawyer who had the two lenses made by different workshops to keep his secret.'),
 ('Wei Ting Chen', 'Taiwan, United States', 'Achromatic metalens (2018)', 'First author at Harvard.'),
 ('Din Ping Tsai', 'Taiwan, Hong Kong', 'Achromatic metalens (2018)', 'Led the other group, with pillars of gallium nitride.')]
REFS = {
 'chen2018': ref('Chen, W. T. et al.', 2018, 'A broadband achromatic metalens for focusing and imaging in the visible', '<em>Nature Nanotechnology</em>, 13: 220–226.'),
 'wang2018': ref('Wang, S. et al.', 2018, 'A broadband achromatic metalens in the visible', '<em>Nature Nanotechnology</em>, 13: 227–232.'),
 'presutti2020': ref('Presutti, F. &amp; Monticone, F.', 2020, 'Focusing on bandwidth: achromatic metalens limits', '<em>Optica</em>, 7: 624–631.')}
glossary = [
 G('Hybrid lens', 'A combination of a glass lens with a weak flat or diffractive lens that corrects its colour error.', 'hybrid lenses')]
