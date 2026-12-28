title = 'The Red of Gold'
summary = 'Divide a piece of gold finely enough and it turns red. The colour comes neither from a dye nor from the atoms, but from electrons that swing together in time with the light.'
stand = 'In a case in the British Museum stands a Roman cup that is green when you look at it and red when a lamp shines through it. The secret is a pinch of gold and silver in the glass, divided so finely that no workshop of the time could have seen it.'
tags = ['plasmonics', 'nanoparticles', 'gold', 'light', 'optics']
glance = (
 'why gold particles are red, what swings inside them, how one can calculate the colour from the size, and how little metal it takes to colour a whole glass.',
 'Nothing but curiosity. If you like, read <a href="light-in-matter.html">Light in Matter</a> first.',
 'four interactive figures: a glass of ruby gold, the swinging electron cloud, a change of surroundings and a question of quantity, plus six worked problems.')
sections = [
 ('A Cup with Two Colours', '''
The Lycurgus Cup was made in the fourth century. Seen from outside it is a dull green. Put a lamp inside it, and it glows wine red. For a long time nobody knew why. In the twentieth century researchers looked at tiny splinters of it under an electron microscope and found particles of an alloy of silver and gold, 50 to 100 nanometres across. [[freestone2007]] A thousand of them side by side are about as wide as a hair.

The Romans did not know what they were doing, at least not in our sense. The knowledge was lost and found again. From the seventeenth century on, glassmakers used gold to make <strong>ruby glass</strong>, a deep red that does not fade in the sun. Many a church window owes its glow to such particles of metal.

But gold is yellow! How can it colour glass red? This question leads to a field of its own, <strong>plasmonics</strong>: the art of catching light with the electrons of a metal and squeezing it into spaces where it does not really fit.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a Roman cup to an exact theory.', 'The points are in order but not to scale.')),
 ('Faraday’s Red Liquid', '''
In the 1850s Michael Faraday dissolved gold and brought it out of solution again with phosphorus. He got a liquid as clear and red as wine. Was the gold dissolved? Faraday sent a narrow beam of light through it. From the side one could see the path of the beam, as one sees a ray of sunlight in dusty air. So there had to be <strong>particles</strong> in it, too small for any microscope. In 1857 he told the Royal Society that the red was gold, merely finely divided. [[faraday1857]] Some of his bottles still stand in the Royal Institution in London, and they are still red.

Half a century later Richard Zsigmondy made these particles visible one by one. He lit them from the side and looked through a microscope into the dark. Each particle appeared as a coloured point of light, though its shape could not be seen. With Henry Siedentopf he built the ultramicroscope for this. [[siedentopf1903]] In 1925 he received the Nobel Prize in Chemistry.

What does a particle do with the light that hits it? Two things. It <strong>absorbs</strong> some of it and becomes warm. And it <strong>scatters</strong> some of it, sending it off in all directions. Small particles almost only absorb. Large ones mostly scatter. In transmitted light one sees what is left over. From the side one sees what is scattered. That is why a glass can have two colours.''', ('glass', 'A glass with metal in it.', 'Choose the metal and the size of the particles. What do you see against the light, and what from the side?')),
 ('A Cloud That Swings', '''
In a metal some of the electrons belong to no atom. They move freely through the whole piece. Light is a field that swings back and forth, 500 million million times a second. It pushes the electrons to one side and then to the other.

In a particle they cannot go far. If the cloud shifts to the left, its left edge is negative, and on the right the positive atoms are left bare. The two attract each other, and the cloud is pulled <strong>back</strong>. It overshoots, swings, comes back again. It is like a weight on a spring, and like any swing it has a beat of its own. If the light comes in exactly this beat, the cloud swings wildly. This is <strong>resonance</strong>, and the swinging cloud is called a <strong>plasmon</strong>.

For gold the beat lies in the green, at about 520 nanometres. So the particles take the green out of white light, and some of the blue is swallowed by the metal anyway. What remains is <strong>red</strong>. For silver the beat lies in the violet, and the glass turns yellow.

For a small sphere the condition is astonishingly simple. The response of a metal to light is described by a number, the permittivity. At resonance its real part must equal <strong>minus two</strong> times that of the surroundings. The size does not appear in this at all. In Part 2 we shall see how a permittivity can be negative.''', ('swing', 'The electron cloud and its field.', 'Tune the light. At which colour does the cloud swing most strongly, and where does the field gather?')),
 ('The Calculation of Gustav Mie', '''
In 1908 Gustav Mie wanted to know exactly. He took Maxwell’s equations and a sphere and calculated without any approximation how the sphere scatters and swallows light. [[mie1908]] The title of his paper mentions colloidal gold. The figures in this part calculate the same way as he did, with the optical constants of gold and silver that Peter Johnson and Robert Christy measured in 1972. [[johnson1972]]

Mie’s formulas showed what Faraday had seen: small gold is red. If the particles grow, the resonance moves to longer waves, and the liquid turns violet and then blue. Every laboratory that makes gold particles uses this. One looks at the liquid and knows roughly how large they are.

They also show how much a particle catches. At resonance a 40 nanometre particle of gold removes about three times as much light from a beam as falls on its cross-section. It reaches out beyond its own edge, because its field bends the light towards it. For silver of the same size it is about twenty times as much.''', None),
 ('What the Surroundings Do', '''
The spring that pulls the electrons back is an electric field. Part of it runs <strong>outside</strong> the particle. If there is something there that can be polarised, water or glass or a protein, it weakens the field. The spring becomes softer and the beat slower. So the colour shifts towards red.

The shift can be calculated: take the particles from water into a glass of high refractive index, and the peak moves by several tens of nanometres. This means that a gold particle <strong>notices</strong> what surrounds it. And because its field reaches only a few nanometres, it notices only what sits directly on it. A single layer of molecules is enough. Part 7 builds sensors from this.''', ('env', 'Change the surroundings.', 'Put the same particle into air, water, glass. How far does its colour move?')),
 ('How Much Gold Does It Take?', '''
Not much. In one litre of a typical red gold solution there are about 50 milligrams of gold. A ring of five grams would be enough for a hundred litres. If one hammered the gold in a centimetre of this liquid into a film, it would be only about <strong>26 nanometres</strong> thick, and one could see right through it.

The metallurgists of the nineteenth century found the smallest traces of gold in this way. John Turkevich, who in 1951 examined with an electron microscope how such particles form, used a recipe with citrate, a relative of lemon juice, that is still in use in every laboratory. [[turkevich1951]] The gold salt is heated, the citrate is stirred in, and after a few minutes the pale liquid turns grey, then violet, then ruby red. One can watch the particles being born.''', ('amount', 'A pinch of gold.', 'How much gold is in the water, and how deep is the glass? Compare it with the same gold as a leaf.')),
 ('What Comes Next', '''
A gold particle is an antenna for light, a thousand times smaller than one for radio. It gathers light from its surroundings and concentrates it on its surface, in a space far smaller than a wavelength. According to the textbook light cannot be focused more tightly than about half a wavelength. But a plasmon is not only light. Part of it is moving electrons, and they can be squeezed.

The next parts build on this. First we ask why metals shine at all (Part 2). Then we change the <strong>shape</strong> of the particle and with it the colour (Part 3), let light run along a surface (Part 4) and squeeze it into a gap (Part 5). After that come the uses: hearing molecules, detecting diseases, storing data, bending light the wrong way.''', None)]
problems = [
 ('The missing colour', 'The electron cloud of a gold particle has its resonance at 521 nm. What energy does a photon of this colour have (E = 1240 eV nm/λ)?', '1240/521 = 2.38 eV. That is green light.'),
 ('How fast?', 'How many times a second does the cloud swing at 521 nm (f = c/λ)?', '3 × 10⁸/(521 × 10⁻⁹) = 5.8 × 10¹⁴, that is 580 million million times a second.'),
 ('Atoms in a particle', 'Gold has 59 atoms per cubic nanometre. How many are there in a sphere 20 nm across?', 'Volume: π/6 × 20³ = 4,190 nm³. Times 59: about 247,000 atoms.'),
 ('A shadow larger than the body', 'A particle 40 nm across removes 3.0 times as much light as falls on its cross-section. What area is that?', 'Cross-section: π × 20² = 1,257 nm². Times 3.0: about 3,770 nm², as if it were a disc 69 nm across.'),
 ('Gold in the glass', 'A litre contains 50 mg of gold. What would a film from a layer of liquid 1 cm deep be like (density 19.3 g/cm³)?', 'Over 1 cm² stands 1 cm³ with 0.05 mg. That is 5 × 10⁻⁵/19.3 = 2.6 × 10⁻⁶ cm = 26 nm.'),
 ('Minus two', 'In water (permittivity 1.77) a small sphere resonates where the real part of the metal is −2 × 1.77. What value is that? In glass with an index of 1.5?', 'In water −3.54. In glass the permittivity is 1.5² = 2.25, so −4.5. Gold reaches this value at a longer wavelength.')]
openq = [('How did the Romans do it?', 'Only a few pieces of glass with this effect are known. Whether the gold got into the melt on purpose is disputed.'), ('How small can a particle be and still have a plasmon?', 'Below about two nanometres the cloud breaks up into single energy levels, as in a molecule. Where exactly the transition lies is still being studied.'), ('Can one do without gold?', 'Aluminium, copper, magnesium and compounds such as titanium nitride also have plasmons. They are cheaper but often rust or lose more energy.')]
tryit = [('Find the violet.', 'In Figure 3, let the gold particles grow until the glass is no longer red but violet and then blue.'), ('Hit the beat.', 'In Figure 4, look for the wavelength at which the field at the edge is strongest.'), ('Change the medium.', 'In Figure 5, count how many nanometres the peak moves from water to glass.'), ('A torch and a glass of milk.', 'Put two drops of milk into a glass of water in a dark room and shine a torch through it. From the side it looks bluish, against the light yellowish. These are not plasmons, but it is the same game of scattering and passing through.')]
myths = [('Gold particles are red because they contain a dye.', 'They are pure gold. The colour comes from the common swinging of the electrons.'), ('Every colour in a church window comes from metal particles.', 'Only a few reds and yellows. Most colours come from single dissolved metal ions, such as cobalt for blue.'), ('A particle can only catch the light that hits it.', 'At resonance it bends the light around it and catches several times as much.'), ('Nanoparticles are an invention of the twenty-first century.', 'People made and used them more than 1,600 years ago, without knowing it.')]
keys = ['Finely divided gold is red, silver yellow.', 'The cause is a plasmon: the free electrons of the particle swing together.', 'A small sphere resonates where the permittivity of the metal is minus two times that of its surroundings.', 'Small particles mostly absorb, large ones mostly scatter.', 'If the surroundings change, the colour shifts. This makes the particle a sensor.']
quiz_intro = 'Ten quick questions on red gold.'
people = [
 ('Michael Faraday', '1791–1867<br>Great Britain', 'Gold colloids (1857)', 'Recognised that the red liquid contains tiny pieces of gold.'),
 ('Richard Zsigmondy', '1865–1929<br>Austria, Germany', 'The ultramicroscope (1903)', 'Made single nanoparticles visible as points of light.'),
 ('Gustav Mie', '1868–1957<br>Germany', 'Scattering by a sphere (1908)', 'His solution is still the yardstick for every numerical method.'),
 ('John Turkevich', '1907–1998<br>United States', 'Growth of gold particles (1951)', 'His citrate recipe is carried out in laboratories all over the world.')]
REFS = {
 'faraday1857': ref('Faraday, M.', 1857, 'The Bakerian Lecture: Experimental relations of gold (and other metals) to light', '<em>Philosophical Transactions of the Royal Society of London</em>, 147: 145–181.'),
 'siedentopf1903': ref('Siedentopf, H. &amp; Zsigmondy, R.', 1903, 'Über Sichtbarmachung und Größenbestimmung ultramikroskopischer Teilchen, mit besonderer Anwendung auf Goldrubingläser', '<em>Annalen der Physik</em>, 4th series, vol. 10.'),
 'mie1908': ref('Mie, G.', 1908, 'Beiträge zur Optik trüber Medien, speziell kolloidaler Metallösungen', '<em>Annalen der Physik</em>, 330(3): 377–445.'),
 'turkevich1951': ref('Turkevich, J., Stevenson, P. C. &amp; Hillier, J.', 1951, 'A study of the nucleation and growth processes in the synthesis of colloidal gold', '<em>Discussions of the Faraday Society</em>, 11: 55–75.'),
 'johnson1972': ref('Johnson, P. B. &amp; Christy, R. W.', 1972, 'Optical constants of the noble metals', '<em>Physical Review B</em>, 6: 4370–4379.'),
 'freestone2007': ref('Freestone, I., Meeks, N., Sax, M. &amp; Higgitt, C.', 2007, 'The Lycurgus Cup: a Roman nanotechnology', '<em>Gold Bulletin</em>, 40: 270–277.')}
glossary = [
 G('Ruby glass', 'Glass coloured red by gold particles a few tens of nanometres across.', 'gold ruby glass'),
 G('Colloid', 'A liquid, gas or solid in which very small particles of another substance are finely spread without settling.', 'colloids', 'colloidal'),
 G('Plasmonics', 'The study and use of light bound to the moving electrons of a metal.')]
