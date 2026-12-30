title = 'Pixels That Make Their Own Light'
summary = 'In an OLED every subpixel is a lamp made of organic molecules a few hundred atoms thick. How it glows, why three quarters of its energy was once wasted, how phones drive it, and why it can burn in.'
stand = 'In 1987 Ching Tang and Steven Van Slyke at Kodak laid two films of organic molecules, together thinner than a soap bubble, between two electrodes. At under ten volts the sandwich glowed a bright green. Thirty years later most phones carried their invention.'
tags = ['displays', 'OLED', 'organic electronics', 'phones', 'television']
glance = (
 'how a film of organic molecules turns current into light, why quantum spin once wasted three quarters of the energy, how a transistor feeds each pixel a steady current, how subpixels are arranged, and why OLEDs age.',
 'Parts 1, 6 and 7.',
 'four interactive figures: the efficiency of an OLED step by step, pixels driven by uneven transistors, the layouts of subpixels and a screen that ages, plus six worked problems.')
sections = [
 ('A Glowing Film', '''
Organic molecules, the carbon compounds of dyes and plastics, can glow when electricity flows through them. André Bernanose saw it in the early 1950s in Nancy, with dyes in thin films of cellulose and high alternating voltages. [[bernanose1953]] In 1963 Martin Pope in New York made a crystal of anthracene glow, but it needed hundreds of volts. [[pope1963]]

Ching Tang and Steven Van Slyke at Kodak found the trick in 1987. They used two <strong>very thin</strong> layers, together about 135 nanometres: one that carries positive charges well and one, made of a molecule called Alq₃, that carries negative charges and glows green. Between the two layers the charges met and gave light at less than 10 volts. [[tang1987]] In 1990 Richard Friend’s group in Cambridge made a similar device from a glowing <strong>polymer</strong>, a plastic. [[burroughes1990]]

This is the <strong>organic light-emitting diode</strong>, or OLED. Unlike an LCD, it makes its own light. A pixel that should be black is simply switched off, so black is truly black. There is no backlight, no polariser to block half the light, and the whole display can be thinner than a credit card. The difficult parts were efficiency, lifetime and making millions of them, evenly, on glass.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From glowing dyes to the OLED in your pocket, 1953 to 2022.', 'The points are in order but not to scale.')),
 ('Three Quarters Lost', '''
In an OLED, electrons enter from one side and holes, the missing electrons, from the other. When an electron and a hole meet on a molecule, they form a bound pair called an <strong>exciton</strong>. The exciton can give up its energy as a photon.

But there is a catch from quantum mechanics. Electrons have <strong>spin</strong>, and the two spins of an exciton can combine in four ways. One of them, the singlet, can give light quickly. The other three, the triplets, cannot easily give light in ordinary organic molecules and turn into heat. So in the first OLEDs <strong>three quarters</strong> of the excitons were wasted from the start.

In 1998 Marc Baldo, Stephen Forrest, Mark Thompson and colleagues at Princeton put a heavy metal atom, platinum and soon iridium, into the glowing molecule. Its strong pull on the electrons mixes the spin states, and the triplets can glow too. This is <strong>phosphorescence</strong>, and it raised the inside efficiency to nearly 100 per cent. [[baldo1998]] Red and green subpixels in phones are phosphorescent today. For blue, stable phosphorescent materials are still elusive, and most products use fluorescent blue. A third route, discovered by Chihaya Adachi in 2012, lets triplets turn back into singlets using heat from the surroundings. [[uoyama2012]]

Even then, most light never leaves. The organic layers have a high refractive index, so light that meets the surface at a slant is reflected back and trapped. Only about a fifth escapes.''', ('eqe', 'Where the excitons go.', 'Choose the kind of emitter and see how many electrons in turn give a photon outside.')),
 ('A Steady Current for Every Pixel', '''
A liquid crystal needs a voltage and almost no current. An OLED needs a <strong>current</strong>, and its brightness is proportional to it. So every OLED pixel needs at least two transistors: one switch, as in the LCD of <a href="the-active-matrix.html">Part 6</a>, and one that turns the stored voltage into a steady current for the whole frame.

That second transistor causes trouble. Its current grows as the square of the voltage above its threshold, and the thresholds of transistors made on glass vary by a tenth of a volt or more. A tenth of a volt can change the current by tens of per cent, which shows as blotches called <strong>mura</strong>, a Japanese word for unevenness.

Phones therefore use more transistors per pixel, often six or seven. Before each frame, the circuit measures the threshold of its own drive transistor and subtracts it. The transistors are made of <strong>polysilicon</strong>, formed by melting amorphous silicon with a laser, because amorphous silicon is too slow to supply enough current from a tiny pixel. Since about 2018, many phones and watches combine polysilicon with oxide transistors, a mix called LTPO, which leaks so little that a still picture can be refreshed as rarely as once a second.''', ('pixel', 'Uneven transistors.', 'Set how much the transistor thresholds vary and choose a grey level. Then switch on the compensation.')),
 ('From Car Radios to Phones and Televisions', '''
The first OLED product was a car radio display by Pioneer in 1997, a passive grid of a few colours. In 2003 Kodak sold a camera with an active-matrix OLED screen, and in 2007 Sony sold the first OLED TV, the XEL-1, 11 inches across and 3 millimetres thick. [[sony2007]] In 2010 Samsung put an OLED screen into its Galaxy S phone, and in 2017 Apple followed with the iPhone X.

Phone OLEDs make their red, green and blue subpixels by <strong>evaporating</strong> each organic material in a vacuum through a thin metal sheet full of holes, a fine metal mask, which is a distant cousin of the CRT’s shadow mask. The holes cannot be made arbitrarily small, so phone makers arranged the subpixels cleverly. Many use fewer red and blue subpixels than green, because the eye sees detail mainly in green, an idea known as <strong>PenTile</strong>.

For large TVs the masks would sag, so LG chose another route in 2013: every subpixel is the same <strong>white</strong> OLED, a stack of blue and yellow-green layers, and colour filters make red, green and blue, plus an unfiltered white subpixel for brightness. In 2022 Samsung began selling QD-OLED screens, in which blue OLEDs light red and green quantum-dot converters, as described in <a href="backlights-and-quantum-dots.html">Part 7</a>.''', ('layouts', 'Arrangements of subpixels.', 'Compare the layouts of different OLED screens.')),
 ('Burn-In', '''
Organic molecules wear out. Each exciton that forms has a small chance of breaking a bond, and the material slowly gets dimmer. Blue, with the most energetic photons, wears out fastest. A screen that shows a fixed logo, a status bar or a keyboard for thousands of hours ages <strong>unevenly</strong>. Later, on an even grey picture, the old logo appears as a faint ghost. This is burn-in, the same word as for the CRT and the plasma screen.

Manufacturers fight it in several ways. The software moves static elements by a pixel now and then. The TV counts how long each subpixel has been lit and how brightly, and drives worn subpixels a little harder to compensate. Blue subpixels are made larger. TVs stack two or three emitting layers on top of each other, so that each carries less current. And because ageing speeds up sharply with brightness, a screen that runs dimmer lives much longer.

With all this, a modern OLED TV lasts many years of normal viewing. But it remains the one weakness of a technology whose blacks, viewing angles and response times no LCD can match.''', ('burn', 'A screen that ages.', 'Leave a logo on screen for thousands of hours and then show plain grey.')),
 ('What Comes Next', '''
OLED made the phone what it is: a thin slab of glass that is almost all screen, with true black, and bright enough for the street. But a phone screen has jobs that a TV does not. It must feel your finger, survive a fall, be sharp from 30 centimetres, stay readable in sunshine, and sip as little battery as possible. Lately it must even fold.

How all of that was solved is the story of <a href="the-screen-in-your-pocket.html">Part 9</a>.''', None)]
problems = [
 ('Thinner than a bubble', 'Tang and Van Slyke’s layers were 75 nm and 60 nm thick. A soap bubble wall is about 1000 nm. What fraction is that?', '135/1000 = 13.5%. The whole light-emitting part is about a seventh of a soap film.'),
 ('Field strength', 'The device works at about 8 V across 135 nm. What is the electric field?', '8/(135 × 10⁻⁹) = 5.9 × 10⁷ V/m, about 600,000 V per centimetre, which is why such thin layers are needed.'),
 ('Spin statistics', 'If a fluorescent OLED wastes all triplets, emits every singlet as a photon and lets 20% of photons escape, what is its external efficiency?', '0.25 × 1 × 0.20 = 5%. A phosphorescent OLED with the same escape reaches 20%.'),
 ('Escaping light', 'The fraction of light escaping a flat layer of refractive index n is roughly 1/(2n²). What is it for n = 1.7?', '1/(2 × 2.89) = 0.17, about 17%.'),
 ('Threshold variation', 'A drive transistor gives I = k(V − V_th)². V − V_th is 1.0 V for one pixel and 1.1 V for its neighbour. By how much do their currents differ?', '1.1² = 1.21, so 21% more current and light.'),
 ('Ageing and brightness', 'Suppose the lifetime of an OLED material falls with brightness as L^−1.7. How much longer does it last at half brightness?', '2^1.7 = 3.2 times longer.')]
openq = [('A blue that lasts?', 'A stable, efficient blue phosphorescent or TADF emitter is the most wanted material in the industry.'), ('Printing OLEDs?', 'Inkjet printing of the organic layers could avoid masks and make large screens cheaper. It has reached some products but not yet the mass market.'), ('Getting the trapped light out?', 'Most light still stays inside the layers. Lenses, gratings and tilted molecules may let more escape.')]
tryit = [('Look at true black.', 'In a dark room, compare a black picture on an OLED phone and on an LCD laptop. The OLED is truly off.'), ('Spot PenTile.', 'Look at a thin white vertical line on a phone screen through a magnifier. Count the red, green and blue dots.'), ('Watch for ghosts.', 'Display a mid-grey picture full screen on an old OLED phone. Look for the outline of the status bar or keyboard.'), ('Check the battery.', 'Switch an OLED phone to dark mode and watch the battery use for an hour of reading. Dark pixels use little power.')]
myths = [('OLED pixels have a backlight.', 'Each subpixel makes its own light. Black pixels are off.'), ('OLEDs are made of plastic, so they are flimsy.', 'The organic layers are a fraction of a micrometre thick on glass or a tough plastic film, sealed against air and water.'), ('Burn-in is caused by a picture being stored.', 'It is caused by subpixels ageing at different rates.'), ('Dark mode saves power on every phone.', 'It saves power on OLED screens, hardly at all on LCDs.')]
keys = ['An OLED is a film of organic molecules about 100 nm thick that glows when electrons and holes meet.', 'Only one exciton in four is a singlet. Phosphorescent emitters let the triplets glow too.', 'About a fifth of the light escapes the layers; the rest is trapped.', 'Each pixel needs a steady current, so thresholds of the drive transistors must be compensated.', 'Organic materials age with use, blue fastest, which can cause burn-in.']
quiz_intro = 'Ten quick questions on OLEDs.'
people = [
 ('Ching Tang', 'born 1947<br>Hong Kong, USA', 'The efficient OLED (1987)', 'Made the first OLED that glowed brightly at a few volts.'),
 ('Steven Van Slyke', 'worked at Kodak<br>USA', 'The efficient OLED (1987)', 'Co-inventor of the Kodak OLED.'),
 ('Richard Friend', 'born 1953<br>England', 'Polymer LEDs (1990)', 'Showed that plastics can be light-emitting diodes.'),
 ('Stephen Forrest and Mark Thompson', 'Princeton and Southern California<br>USA', 'Phosphorescent OLEDs (1998)', 'Let the triplets glow, quadrupling the possible efficiency.'),
 ('Chihaya Adachi', 'Kyushu University<br>Japan', 'TADF (2012)', 'Found a way to recycle triplets without heavy metals.')]
REFS = {
 'bernanose1953': ref('Bernanose, A., Comte, M. &amp; Vouaux, P.', 1953, 'Sur un nouveau mode d’émission lumineuse chez certains composés organiques', '<em>Journal de Chimie Physique</em>, 50: 64–68.'),
 'pope1963': ref('Pope, M., Kallmann, H. P. &amp; Magnante, P.', 1963, 'Electroluminescence in organic crystals', '<em>Journal of Chemical Physics</em>, 38: 2042–2043.'),
 'tang1987': ref('Tang, C. W. &amp; VanSlyke, S. A.', 1987, 'Organic electroluminescent diodes', '<em>Applied Physics Letters</em>, 51: 913–915.'),
 'burroughes1990': ref('Burroughes, J. H., Bradley, D. D. C., Brown, A. R., Marks, R. N., Mackay, K., Friend, R. H., Burns, P. L. &amp; Holmes, A. B.', 1990, 'Light-emitting diodes based on conjugated polymers', '<em>Nature</em>, 347: 539–541.'),
 'baldo1998': ref('Baldo, M. A., O’Brien, D. F., You, Y., Shoustikov, A., Sibley, S., Thompson, M. E. &amp; Forrest, S. R.', 1998, 'Highly efficient phosphorescent emission from organic electroluminescent devices', '<em>Nature</em>, 395: 151–154.'),
 'uoyama2012': ref('Uoyama, H., Goushi, K., Shizu, K., Nomura, H. &amp; Adachi, C.', 2012, 'Highly efficient organic light-emitting diodes from delayed fluorescence', '<em>Nature</em>, 492: 234–238.'),
 'sony2007': ref('Sony Corporation', 2007, 'Sony launches world’s first OLED TV, the XEL-1', 'Press release, 1 October 2007.')}
glossary = [
 G('Organic light-emitting diode', 'A light source made of thin films of carbon-based molecules that glow when electrons and holes meet in them; each subpixel of an OLED screen is one.', 'OLED', 'OLEDs', 'organic light-emitting diodes'),
 G('Spin statistics', 'The rule that three of the four possible spin combinations of an electron–hole pair are triplets, which in ordinary organic molecules give no light.'),
 G('Thermally activated delayed fluorescence', 'A way of making OLED molecules emit from triplet states by letting heat turn them back into light-emitting singlets.', 'TADF'),
 G('Mura', 'Blotchy unevenness in the brightness of a display, often caused by variations between the transistors of different pixels.'),
 G('Burn-in', 'A lasting ghost image on a display caused by parts of the screen ageing faster than others.')]
