title = 'Backlights and Quantum Dots'
summary = 'An LCD is only as good as its lamp. How blue LEDs replaced fluorescent tubes, why narrow colours widen the gamut, how a crystal’s size sets its colour, and how dimming zones fake black.'
stand = 'In 1981 Alexei Ekimov in Leningrad melted tiny crystals of copper chloride into glass and noticed that the smaller the crystals, the bluer the glass. In 2023 he shared a Nobel Prize for it. By then millions of televisions used his effect to make their reds and greens purer.'
tags = ['displays', 'LCD', 'LED', 'quantum dots', 'backlight']
glance = (
 'how backlights went from fluorescent tubes to LEDs, why the spectrum of the lamp decides the colours of an LCD, how quantum dots make pure colours, and how local dimming improves black.',
 'Parts 1, 5 and 6.',
 'three interactive figures: four backlights and the colours they allow, a quantum dot you can resize and a night scene with dimming zones, plus six worked problems.')
sections = [
 ('A Lamp Behind the Picture', '''
Every LCD needs a lamp. For two decades it was a set of <strong>cold-cathode fluorescent lamps</strong>, thin glass tubes of mercury vapour whose ultraviolet light made phosphors glow, just like an office ceiling lamp. A sheet of plastic, the light guide, spread their light evenly across the back of the screen.

They worked, but they were thick, contained mercury and could not be dimmed quickly. The replacement came from the blue LED. In 1993 Shuji Nakamura at the small Japanese company Nichia made bright blue LEDs from gallium nitride, building on work by Isamu Akasaki and Hiroshi Amano; the three shared the Nobel Prize in Physics in 2014. [[nakamura1994]] In 1996 Nichia covered a blue chip with a yellow phosphor and sold the first <strong>white LED</strong>. [[bando1998]] The story of the blue LED is told in <a href="light-in-light-out.html">Light In, Light Out</a>.

By 2010 most new LCD TVs had a row of white LEDs along the edge or a grid of them behind the screen. Shops called them “LED TVs”, although the picture was still made by liquid crystals. The LEDs made TVs thinner and more efficient. But at first they made colours <strong>worse</strong>, and to see why, we must look at spectra.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From fluorescent tubes to Nobel quantum dots, 1981 to 2023.', 'The points are in order but not to scale.')),
 ('Colours Start in the Lamp', '''
The colour filters of an LCD, which we met in <a href="the-active-matrix.html">Part 6</a>, are not sharp. Each lets through a broad band. The red filter passes everything from about 580 nanometres upwards, the green filter a wide hump around 530. What comes out of each subpixel is the light of the lamp multiplied by its filter.

A white LED gives a narrow blue peak and a <strong>broad yellow hump</strong> from its phosphor. The green and red filters both cut slices from the same hump, so the green is a little yellowish and the red a little orange. The triangle of colours on the map of <a href="fooling-the-eye.html">Part 1</a> shrinks. Early LED TVs covered roughly the sRGB triangle and not much more.

The cure is a lamp whose light already comes in <strong>narrow bands</strong> at red, green and blue. Then each filter picks out one band, and the primaries move towards the edge of the horseshoe. One route was new phosphors: potassium fluorosilicate doped with manganese, often called KSF, gives a cluster of very narrow red lines near 631 nanometres. [[murphy2015]] The other route was quantum dots.''', ('spectra', 'The lamp decides the colours.', 'Choose a backlight. Its light passes the red, green and blue filters, and the result is plotted on the map of colours.')),
 ('Colour from Size', '''
Put an electron in a small enough box and it can no longer have any energy it likes. Its wave has to fit the box, and a smaller box forces shorter waves and higher energies. In a crystal a few nanometres across, both the electron and the hole it leaves behind feel this squeeze. The light given off when they meet gains energy as the crystal shrinks: the colour moves from <strong>red towards blue</strong>. Such crystals are called <strong>quantum dots</strong>.

Alexei Ekimov saw the effect in coloured glass in 1981. [[ekimov1981]] Two years later Louis Brus at Bell Labs found it in tiny crystals floating in a liquid and worked out a formula for it. [[brus1984]] In 1993 Moungi Bawendi’s group at MIT found a way to grow crystals of cadmium selenide that were all almost exactly the <strong>same size</strong>, so that they all glowed at the same colour. [[murray1993]] The three received the Nobel Prize in Chemistry in 2023. [[nobel2023]]

A quantum dot of cadmium selenide 4 nanometres across contains about a thousand atoms. Change its diameter by one nanometre and its colour shifts by tens of nanometres. And because nearly all dots in a batch have the same size, the light is <strong>pure</strong>: a band only about 25 to 35 nanometres wide. The figure compares Brus’s simple formula with a curve measured on real dots. [[yu2003]]''', ('qd', 'A dot you can resize.', 'Change the diameter of a cadmium selenide quantum dot and watch its colour.')),
 ('Dots in Televisions', '''
Quantum dots reached TVs in 2013, when Sony used a thin glass tube of red and green dots from the company QD Vision in front of blue LEDs. A few years later the dots were put into a plastic film covering the whole back of the screen. Blue LEDs shine through it. Some of the blue is absorbed by the dots and comes out red or green, the rest passes as blue. All three are narrow bands, and the gamut grows to cover most of the DCI-P3 triangle of cinema.

There was a snag. The best dots contained <strong>cadmium</strong>, which is toxic and restricted in the European Union. Manufacturers switched to dots of indium phosphide, whose light is a little broader. Samsung sold such sets from 2017 under the name “QLED”. Again the name is misleading: the picture is still made by an LCD, and the dots only change the colour of the backlight.

In 2022 quantum dots took a new role. In <strong>QD-OLED</strong> screens a blue organic LED, the subject of the next part, lights each subpixel, and red and green dots convert it in place. There is then no liquid crystal at all.''', None),
 ('Faking Black', '''
An LCD cannot block light completely. Even with the pixel closed, a little light leaks through the polarisers. The best LCD panels reach a contrast of about 5000 to 1 between white and black, IPS panels about 1000 to 1. In a dark room, black looks grey.

The trick is to <strong>dim the backlight</strong> behind dark parts of the picture. In 2004 Helge Seetzen, Lorne Whitehead and colleagues in Vancouver built a screen with a grid of separately controlled LEDs behind an LCD and showed contrasts of hundreds of thousands to one. [[seetzen2004]] Each LED lights a <strong>zone</strong>; its brightness follows the brightest part of the picture in that zone, and the LCD makes up the difference.

With few zones a bright object on a dark background shows a glowing <strong>halo</strong>, because its zone must be fully lit. More, smaller LEDs reduce the halo. From 2019 TVs used <strong>mini-LEDs</strong>, LEDs a few hundred micrometres across, and in 2021 a 12.9-inch tablet had 2,596 zones. [[apple2021]] The halo never disappears entirely, because a zone is still far larger than a pixel.''', ('dimming', 'Dimming zones.', 'A bright moon in a night sky. Change the number of zones and the contrast of the LCD panel.')),
 ('What Comes Next', '''
Local dimming is a clever patch on a basic weakness: the LCD makes no light of its own and has to block light it does not want. What if every pixel simply made its own light, as in a CRT or a plasma screen, but in a thin and efficient way?

The answer came from a chemistry laboratory at Kodak in 1987, where a pair of researchers made a film of organic molecules glow when a few volts were applied. Their invention is now in most phones. It is the subject of <a href="pixels-that-make-their-own-light.html">Part 8</a>.''', None)]
problems = [
 ('Photon energy and size', 'A quantum dot emits at 620 nm. Another, smaller one emits at 520 nm. What is the photon energy of each? (E = 1240/λ eV.)', '1240/620 = 2.00 eV and 1240/520 = 2.38 eV. The smaller dot gives 0.38 eV more.'),
 ('A particle in a box', 'The confinement energy of the Brus formula is (h²/8R²)(1/mₑ + 1/mₕ). With ħ²π²/(2m₀) = 0.376 eV·nm², mₑ = 0.13 and mₕ = 0.45, what is it for a dot of radius 2.5 nm?', '0.376/6.25 × (7.69 + 2.22) = 0.060 × 9.91 = 0.60 eV.'),
 ('Atoms in a dot', 'Cadmium selenide has about 36.6 atoms per cubic nanometre. How many atoms are in a sphere 4 nm across?', 'Volume = (4/3)π × 2³ = 33.5 nm³, so about 1,230 atoms.'),
 ('Contrast', 'An LCD panel lets through 0.1% of the light when black. What is its contrast? And with a zone dimmed to 2%?', 'Without dimming 1/0.001 = 1000 : 1. In the dimmed zone the black is 0.02 × 0.001 = 0.00002, so 50,000 : 1 against full white elsewhere.'),
 ('Zones and pixels', 'A 4K TV has 1,000 dimming zones. How many pixels share one zone?', '8,294,400/1,000 ≈ 8,300 pixels per zone, about 120 × 70.'),
 ('Energy from blue', 'A quantum dot absorbs a 450 nm photon and emits one at 630 nm. What fraction of the energy is kept?', '450/630 = 0.71. About 29% becomes heat, even if every photon is converted.')]
openq = [('Dots without cadmium or indium?', 'Perovskite nanocrystals give very pure colours but are still less stable. Other materials are under study.'), ('Electrically driven quantum dots?', 'Making quantum dots glow directly from a current, without a blue backlight, would give a simpler display. Blue dots still wear out too quickly.'), ('How many zones are enough?', 'With one LED per pixel, the backlight becomes the picture itself: that is a microLED display, Part 11.')]
tryit = [('Look at a white LED.', 'Look at a switched-off white LED lamp or phone flash. The yellow blob is the phosphor; the chip under it is blue.'), ('Find the halo.', 'Show a white mouse pointer or star on a black screen in a dark room on a TV with local dimming. Look for the glow around it.'), ('A spectroscope.', 'Look at your screen through a cheap diffraction grating or the shiny side of a CD. Narrow lines mean a wide-gamut backlight.'), ('Compare two screens.', 'Display the same pure red picture on a phone and an older laptop, side by side.')]
myths = [('An “LED TV” has LED pixels.', 'In most such TVs LEDs only light the back of an LCD.'), ('“QLED” TVs have quantum-dot pixels that make their own light.', 'Their dots change the colour of an LED backlight behind an LCD.'), ('Quantum dots are tiny LEDs.', 'In TVs they absorb blue light and re-emit red or green.'), ('More dimming zones always mean perfect black.', 'Each zone covers thousands of pixels, so bright objects still light up their neighbourhood.')]
keys = ['Backlights went from fluorescent tubes to white LEDs, which made TVs thinner but colours duller at first.', 'An LCD’s colours come from its backlight spectrum through broad colour filters; narrow bands give a wider gamut.', 'In a quantum dot the size of the crystal sets the colour: smaller means bluer.', 'Quantum dot films and narrow-line phosphors made LCDs reach most of the cinema gamut.', 'Local dimming darkens the backlight behind dark areas, at the cost of halos.']
quiz_intro = 'Ten quick questions on backlights and quantum dots.'
people = [
 ('Shuji Nakamura', 'born 1954<br>Japan, USA', 'The bright blue LED (1993)', 'Made the blue LEDs that light almost every LCD.'),
 ('Alexei Ekimov', 'born 1945<br>Russia, USA', 'Quantum dots in glass (1981)', 'First saw the colour of tiny crystals change with their size.'),
 ('Louis Brus', 'born 1943<br>USA', 'Colloidal quantum dots (1983)', 'Found the size effect in crystals in a liquid and explained it.'),
 ('Moungi Bawendi', 'born 1961<br>France, USA', 'Uniform quantum dots (1993)', 'Made batches of dots that are all the same size.'),
 ('Lorne Whitehead and Helge Seetzen', 'worked in Vancouver<br>Canada', 'Local dimming (2004)', 'Built high-dynamic-range screens with an LED grid behind an LCD.')]
REFS = {
 'nakamura1994': ref('Nakamura, S., Mukai, T. &amp; Senoh, M.', 1994, 'Candela-class high-brightness InGaN/AlGaN double-heterostructure blue-light-emitting diodes', '<em>Applied Physics Letters</em>, 64: 1687–1689.'),
 'bando1998': ref('Bando, K., Sakano, K., Noguchi, Y. &amp; Shimizu, Y.', 1998, 'Development of high-bright and pure-white LED lamps', '<em>Journal of Light &amp; Visual Environment</em>, 22: 2–5.'),
 'murphy2015': ref('Murphy, J. E., Garcia-Santamaria, F., Setlur, A. A. &amp; Sista, S.', 2015, 'PFS, K₂SiF₆:Mn⁴⁺: the red-line emitting LED phosphor behind GE’s TriGain Technology™ platform', '<em>SID Symposium Digest of Technical Papers</em>, 46: 927–930.'),
 'ekimov1981': ref('Ekimov, A. I. &amp; Onushchenko, A. A.', 1981, 'Quantum size effect in three-dimensional microscopic semiconductor crystals', '<em>JETP Letters</em>, 34: 345–349.'),
 'brus1984': ref('Brus, L. E.', 1984, 'Electron–electron and electron–hole interactions in small semiconductor crystallites: the size dependence of the lowest excited electronic state', '<em>Journal of Chemical Physics</em>, 80: 4403–4409.'),
 'murray1993': ref('Murray, C. B., Norris, D. J. &amp; Bawendi, M. G.', 1993, 'Synthesis and characterization of nearly monodisperse CdE (E = S, Se, Te) semiconductor nanocrystallites', '<em>Journal of the American Chemical Society</em>, 115: 8706–8715.'),
 'nobel2023': ref('The Royal Swedish Academy of Sciences', 2023, 'The Nobel Prize in Chemistry 2023: Moungi G. Bawendi, Louis E. Brus and Aleksey Yekimov', 'Press release and scientific background, nobelprize.org.'),
 'yu2003': ref('Yu, W. W., Qu, L., Guo, W. &amp; Peng, X.', 2003, 'Experimental determination of the extinction coefficient of CdTe, CdSe, and CdS nanocrystals', '<em>Chemistry of Materials</em>, 15: 2854–2860.'),
 'seetzen2004': ref('Seetzen, H., Heidrich, W., Stuerzlinger, W., Ward, G., Whitehead, L., Trentacoste, M., Ghosh, A. &amp; Vorozcovs, A.', 2004, 'High dynamic range display systems', '<em>ACM Transactions on Graphics</em>, 23: 760–768.'),
 'apple2021': ref('Apple', 2021, 'iPad Pro with M1 chip: Liquid Retina XDR display', 'Press release, 20 April 2021: 2,596 dimming zones.')}
glossary = [
 G('Quantum confinement', 'The rise in the energy of electrons and holes squeezed into a crystal only a few nanometres across, which makes small quantum dots glow bluer than large ones.'),
 G('Local dimming', 'Dimming the parts of an LCD backlight that lie behind dark areas of the picture, to make black darker.', 'local-dimming'),
 G('Mini-LED', 'An LED a few hundred micrometres across, used in large numbers in LCD backlights with many dimming zones.', 'mini-LEDs', 'mini-LED backlight'),
 G('White LED', 'A blue LED covered with a phosphor that turns part of the blue into yellow, red or green, so that the mix looks white.', 'white LEDs')]
