title = 'MicroLED, E-Paper and Beyond'
summary = 'Screens that need no power to keep a picture, screens made of millions of tiny LEDs, and screens a few centimetres from your eyes: what limits each of them, and what the series has shown.'
stand = 'In 1997 Joseph Jacobson at MIT asked a simple question: why can’t a page of a book change its own words? His answer, tiny capsules of black and white particles that move in an electric field, ended up in every e-reader.'
tags = ['displays', 'e-paper', 'microLED', 'virtual reality', 'future']
glance = (
 'how electronic paper holds a picture without power, why LEDs lose efficiency when they are made very small, how millions of chips are placed, why headsets can tire the eyes, and what links all the screens in this series.',
 'Parts 1, 7 and 8.',
 'four interactive figures: ink that moves in a capsule, LEDs that shrink, placing millions of chips and eyes that focus at the wrong distance, plus six worked problems.')
sections = [
 ('Beyond the Glow', '''
Every screen in this series so far has the same habit: it has to keep working to keep a picture. A CRT redraws it 50 times a second, an LCD keeps its backlight burning, an OLED keeps a current flowing through every lit subpixel. Switch them off and the picture is gone.

Paper is different. It needs no energy to show its words, and it is easiest to read in bright sunlight, when emissive screens struggle. And yet our best screens are still not as efficient, bright, long-lived and sharp as we would like. LCDs leak light, OLEDs wear out, and both waste most of their energy.

This last part looks at three directions in which screens are going: screens that behave like paper, screens built from tiny inorganic LEDs, and screens that sit in front of our eyes. Then we look back over the whole story.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From rotating balls to headsets, 1973 to 2024.', 'The points are in order but not to scale.')),
 ('Paper That Remembers', '''
The first electronic paper came in the 1970s. In 1973 Isao Ota and his colleagues at Matsushita in Japan filled a thin cell with a coloured liquid and charged pigment particles that moved to the front or the back when a voltage was applied. [[ota1973]] At Xerox PARC, Nick Sheridon made Gyricon, a sheet of tiny balls, black on one side and white on the other, that turned in an electric field. [[sheridon1977]]

The particles in Ota’s cells clumped and settled over time. In 1997 Joseph Jacobson’s group at MIT solved this by sealing the liquid and particles into <strong>microcapsules</strong>, each about the width of a human hair. White particles carry one charge, black ones the other. A voltage pulls one kind to the front, and the page shows white or black. [[comiskey1998]] The company E Ink was founded the same year.

The great advantage is that the particles <strong>stay</strong> where they are when the voltage is removed. A page costs energy only when it changes, so an e-reader lasts weeks on a charge. And because it reflects light like paper, it is easy to read in sunshine. Sony’s Librié of 2004 was the first e-reader with E Ink, and Amazon’s Kindle of November 2007 made the technology famous. The price is speed: moving particles through a liquid takes a few hundred milliseconds, too slow for video.''', ('ink', 'Ink that moves.', 'Change the voltage and the size of the capsules, then switch the pixel between black and white.')),
 ('Every Pixel an LED', '''
What if every subpixel were a real LED, like the ones in a mini-LED backlight but small enough to be a pixel? It would make its own light like an OLED, but from a hard crystal that does not wear out. It could be extremely bright and efficient. That is the <strong>microLED</strong>.

Hongxing Jiang and Jingyu Lin at Kansas State University made arrays of LEDs a few micrometres across from gallium nitride around 2000 and built small displays from them. [[jiang2001]] Sony showed a 55-inch microLED TV in 2012, and Samsung a 146-inch modular wall in 2018. Yet microLED screens are still mostly huge, very expensive walls, plus a few small prototypes.

The first problem is the edges of the chips. When a crystal is etched into a small chip, its sidewalls are full of broken bonds where electrons and holes meet and give heat instead of light. A large chip hardly notices. In a chip a few micrometres across, the edge is close to everything. Blue and green gallium nitride cope reasonably well, but red LEDs made of aluminium gallium indium phosphide lose most of their efficiency when made small. [[olivier2017]]''', ('size', 'LEDs that shrink.', 'Make the LED smaller and see how much of its energy still becomes light.')),
 ('Millions of Chips', '''
The second problem is <strong>placing</strong> them. LED crystals are grown on wafers of sapphire or gallium arsenide, a few inches across, while a TV is a metre or more wide. So the chips must be grown, separated, and moved one by one, or in groups, onto the backplane, each connected to its own transistor circuit. A 4K screen needs about 25 million of them.

The machines that place ordinary electronic parts manage tens of thousands an hour. At that rate one 4K TV would take months. Instead, manufacturers use rubber stamps that pick up thousands of chips at once, lasers that knock chips off one surface onto another, or even chips that find their place by themselves in a liquid. All of them must be extraordinarily reliable: if one chip in ten thousand fails, a 4K TV has 2,500 dead subpixels.

Apple bought the microLED company LuxVue in 2014 and spent a decade working on microLED watches, but in 2024 the project was reported to have been stopped. Many engineers think microLED will first win where it matters most and costs least: in small, bright screens for glasses.''', ('transfer', 'Placing millions of chips.', 'Choose a screen, a way of placing chips and the share of chips that work.')),
 ('Screens on Your Face', '''
A headset puts a small screen a few centimetres from each eye, with a lens that makes it look far away. The screens are tiny <strong>microdisplays</strong>, often OLEDs built directly on silicon chips with several thousand pixels per inch. Apple’s Vision Pro of 2024 has about 23 million pixels on two screens the size of a stamp. Augmented-reality glasses add a further trick: <strong>waveguides</strong>, thin plates of glass that carry the picture from a projector at the side to the front of the eye.

Headsets also show a basic limit of flat screens. When you look at something close, your eyes turn inwards and your lenses focus closer at the same time. In a headset, the eyes turn in to look at a virtual object 40 centimetres away, but the lenses must still focus on the screen, which appears to be about 1.5 metres away. This <strong>vergence–accommodation conflict</strong> makes some people tired and uncomfortable. [[hoffman2008]] Experiments have shown a zone of comfort of about half a dioptre between the two. [[shibata2011]]

Screens that produce light with the right depth, such as holographic or light-field displays, could remove the conflict. They need far more pixels and computing than today’s screens, and are still in the laboratory.''', ('vac', 'Eyes that focus at the wrong distance.', 'Move a virtual object closer and see the mismatch between where the eyes point and where they focus.')),
 ('Looking Back', '''
Every screen in this series exploits the same fact about us, discovered by Young and Maxwell: three kinds of cone, so three colours are enough. What changed over 130 years is how the light is made and switched.

The CRT fired electrons at phosphors and drew the picture with one spot. Plasma made a million tiny gas lamps flash. The LCD let a lamp shine through a layer of liquid crystal and two polarisers, and then improved its lamp with blue LEDs and quantum dots. OLED made the molecules glow themselves. MicroLED and e-paper each take one virtue to the extreme: brightness and endurance, or no power at all.

Many choices made for the CRT are still with us: 50 and 60 frames a second, the gamma curve, luma and chroma. Each new technology had to fit into a world built for the old one. Perhaps the next one will be built for the eye directly, putting light exactly where it would have come from in the real world. Until then, every screen is still doing what Maxwell did in 1861: fooling the eye with three colours.''', None)]
problems = [
 ('Crossing a capsule', 'Particles move at v = μE with an effective mobility μ = 2 × 10⁻¹⁰ m²/(V·s). How long do they take to cross 30 µm at 15 V across 30 µm?', 'E = 15/(30 × 10⁻⁶) = 5 × 10⁵ V/m, v = 10⁻⁴ m/s, so t = 30 × 10⁻⁶/10⁻⁴ = 0.3 s.'),
 ('Halving the gap', 'If the capsule is half as thick at the same voltage, how much faster does it switch?', 'The field doubles and the distance halves, so the time falls by a factor of 4.'),
 ('Edges and area', 'For a square chip of side d, the ratio of perimeter to area is 4/d. How much larger is it for a 5 µm chip than for a 500 µm chip?', '4/5 against 4/500 per µm: 100 times larger. Edges matter 100 times more.'),
 ('Counting chips', 'How many microLEDs does a 3840 × 2160 screen need, with three per pixel?', '3840 × 2160 × 3 = 24,883,200.'),
 ('Dead pixels', 'With a yield of 99.999% per chip, how many chips fail on that screen?', '24,883,200 × 0.00001 ≈ 249. Each must be found and repaired.'),
 ('Vergence and focus', 'A virtual object is at 0.4 m and the headset focus at 1.5 m. What is the mismatch in dioptres (1/metres)?', '1/0.4 − 1/1.5 = 2.5 − 0.67 = 1.83 D, well outside the comfort zone of about 0.5 D.')]
openq = [('Colour e-paper that is fast?', 'Colour e-paper exists, but it is slower and duller than colour screens. Video-speed colour e-paper is a long-standing goal.'), ('Red microLEDs?', 'Small, efficient red LEDs remain difficult. Red gallium nitride and quantum-dot converters are being tried.'), ('The end of the vergence–accommodation conflict?', 'Varifocal lenses, light-field and holographic displays all aim at it. None is yet in mass production.')]
tryit = [('Turn off an e-reader.', 'Switch off an e-reader or let its battery run flat: the last page stays on the screen.'), ('Compare in the sun.', 'Read the same text on an e-reader and a phone outdoors, and then in a dark room.'), ('Feel the conflict.', 'In a headset, bring a virtual object very close to your face. Notice the moment it becomes uncomfortable.'), ('Count the pixels in a wall.', 'If you see a large LED video wall, find out its pixel pitch and work out how many LEDs it has.')]
myths = [('E-paper uses no power at all.', 'It uses power to change the page, but none to hold it.'), ('MicroLED is just a smaller mini-LED backlight.', 'In a microLED screen every subpixel is an LED; there is no LCD.'), ('Smaller LEDs are more efficient.', 'Very small LEDs lose a larger share of their energy at their edges.'), ('Headsets are hard on the eyes because the screen is close.', 'The lens makes the screen look far away; the problem is that focus and direction disagree.')]
keys = ['Electrophoretic e-paper moves charged particles in microcapsules and keeps its picture without power.', 'MicroLEDs make each subpixel a crystal LED, but small chips lose efficiency at their sidewalls.', 'Placing tens of millions of chips with almost no failures is the main manufacturing hurdle.', 'Headsets use tiny microdisplays and suffer from the vergence–accommodation conflict.', 'All screens, from the CRT to microLED, fool the eye with three colours, as Maxwell did.']
quiz_intro = 'Ten quick questions on the screens of the future, and a look back.'
people = [
 ('Isao Ota', 'worked at Matsushita<br>Japan', 'Electrophoretic display (1973)', 'Showed images made by moving charged pigments.'),
 ('Nick Sheridon', 'worked at Xerox PARC<br>USA', 'Gyricon (1970s)', 'Made e-paper of rotating two-coloured balls at Xerox PARC.'),
 ('Joseph Jacobson', 'MIT Media Lab<br>USA', 'Microencapsulated e-ink (1997)', 'Co-founded E Ink and made e-readers possible.'),
 ('Hongxing Jiang and Jingyu Lin', 'Kansas State University<br>USA', 'MicroLED arrays (2000–2001)', 'Made the first microdisplays from tiny gallium nitride LEDs.'),
 ('Martin Banks', 'University of California, Berkeley<br>USA', 'Vergence and focus (2008)', 'Measured how conflicts between focus and eye direction tire viewers.')]
REFS = {
 'ota1973': ref('Ota, I., Ohnishi, J. &amp; Yoshiyama, M.', 1973, 'Electrophoretic image display (EPID) panel', '<em>Proceedings of the IEEE</em>, 61: 832–836.'),
 'sheridon1977': ref('Sheridon, N. K. &amp; Berkovitz, M. A.', 1977, 'The Gyricon: a rotating ball display', '<em>Proceedings of the Society for Information Display</em>, 18: 289–293.'),
 'comiskey1998': ref('Comiskey, B., Albert, J. D., Yoshizawa, H. &amp; Jacobson, J.', 1998, 'An electrophoretic ink for all-printed reflective electronic displays', '<em>Nature</em>, 394: 253–255.'),
 'jiang2001': ref('Jiang, H. X., Jin, S. X., Li, J., Shakya, J. &amp; Lin, J. Y.', 2001, 'III-nitride blue microdisplays', '<em>Applied Physics Letters</em>, 78: 1303–1305.'),
 'olivier2017': ref('Olivier, F., Tirano, S., Dupré, L., Aventurier, B., Largeron, C. &amp; Templier, F.', 2017, 'Influence of size-reduction on the performances of GaN-based micro-LEDs for display application', '<em>Journal of Luminescence</em>, 191: 112–116.'),
 'hoffman2008': ref('Hoffman, D. M., Girshick, A. R., Akeley, K. &amp; Banks, M. S.', 2008, 'Vergence–accommodation conflicts hinder visual performance and cause visual fatigue', '<em>Journal of Vision</em>, 8(3): 33.'),
 'shibata2011': ref('Shibata, T., Kim, J., Hoffman, D. M. &amp; Banks, M. S.', 2011, 'The zone of comfort: predicting visual discomfort with stereo displays', '<em>Journal of Vision</em>, 11(8): 11.')}
glossary = [
 G('Electronic paper', 'A reflective display that looks like ink on paper and keeps its picture without power, usually by moving charged particles in capsules.', 'e-paper', 'e-ink', 'electrophoretic display'),
 G('Bistable display', 'A display whose pixels stay in either state without power, so that energy is needed only to change the picture.', 'bistable'),
 G('Sidewall recombination', 'The loss of light at the etched edges of a small LED, where defects let electrons and holes meet without giving a photon.'),
 G('Mass transfer', 'Moving millions of tiny LED chips from the wafer on which they grew to a display backplane.'),
 G('Vergence–accommodation conflict', 'The mismatch in a headset between where the two eyes point and where their lenses must focus, which can cause discomfort.')]
