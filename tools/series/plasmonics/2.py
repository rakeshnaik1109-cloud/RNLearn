title = 'A Sea of Electrons'
summary = 'Metals shine because their electrons answer light at once and send it back. Above a certain frequency they can no longer keep up, and the metal becomes as clear as glass.'
stand = 'The visor of an astronaut’s helmet is coated with gold so thin that one can see through it. It lets the view of the Earth pass and throws back the heat of the Sun. The same sea of electrons decides on both.'
tags = ['plasmonics', 'metals', 'gold', 'plasma frequency', 'optics']
glance = (
 'why metals are shiny, what a negative permittivity means, how deep light gets into a metal, and why gold is yellow while silver is not.',
 'Part 1. <a href="electrons-in-metals.html">Electrons in Metals</a> tells the story of the free electrons in more detail.',
 'four interactive figures: a metal made to order, mirrors and gold leaf, the skin of a metal and the number that decides everything, plus six worked problems.')
sections = [
 ('Clear Metal', '''
In the 1930s Robert Wood made thin films of sodium and potassium in a glass bulb. In visible light they were shining mirrors. But ultraviolet light went <strong>straight through</strong>. A metal as clear as a window pane! Wood was a master of strange experiments, and he had found another one.

Within the same year Clarence Zener explained it in a short letter to <em>Nature</em>. [[zener1933]] If one treats the electrons of the metal as completely free, one can calculate from which wavelength on it must become transparent. The figures were roughly right.

Behind it stands a picture that Paul Drude had drawn up in 1900: a metal is a box full of electrons that fly around like the molecules of a gas. [[drude1900]] It is far too simple. Yet it explains the shine of metals, their transparency in the ultraviolet and the plasmon of Part 1 in one go.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a gas of electrons to exact tables.', 'The points are in order but not to scale.')),
 ('The Beat of the Sea', '''
Imagine all the electrons in a piece of metal shifted a little to one side. On one face there are now too many, on the other too few. A field arises that pulls them back. They overshoot and swing. This is the same as in Part 1, only without the edge of a sphere. The beat is called the <strong>plasma frequency</strong>. It depends on only one thing: how <strong>densely</strong> the electrons are packed.

Now light comes along. If it swings <strong>more slowly</strong> than the plasma frequency, the electrons keep up easily. They move exactly so that they cancel the field inside. The light cannot get in and is thrown back: the metal <strong>shines</strong>. If it swings <strong>faster</strong>, the electrons are too sluggish. Before they have started, the field already points the other way. The light passes through as if they were not there.

In aluminium the electrons are so dense that the limit lies at 15 electronvolts, deep in the ultraviolet. In sodium it is just below 6. The upper atmosphere of the Earth is also such a sea of electrons, but an extremely thin one. It throws back radio waves up to a few megahertz, which is why short waves can travel around the globe, and lets FM radio and light escape into space.

In 1952 David Bohm and David Pines showed that this swinging comes in fixed portions, like light. [[pines1952]] Pines called the portion a <strong>plasmon</strong>. [[pines1956]]''', ('drude', 'A metal made to order.', 'Choose how dense the electrons are and how often they collide. Which light is thrown back?')),
 ('A Negative Number', '''
How strongly a substance responds to a field is described by its <strong>permittivity</strong>. For empty space it is 1, for water in visible light 1.8. The charges give way a little and weaken the field.

In a metal below the plasma frequency something odd happens. A free electron has no spring. It is only sluggish. If one pushes a sluggish thing back and forth quickly, it moves exactly <strong>against</strong> the push: when the force points to the right, it is just at its leftmost point. Try it with a heavy ball on a string that you hold in your hand and shake. So the response has the wrong sign, and the permittivity becomes <strong>negative</strong>.

This one minus sign is the heart of the whole series. No wave can travel in a substance with negative permittivity. But at its <strong>boundary</strong> with an ordinary substance something new can exist: waves that cling to the surface, and particles with a colour of their own.

The permittivity has a second part that tells how much is lost. For gold and silver both parts were measured by Johnson and Christy. [[johnson1972]] Electrons collide with the vibrating atoms, and light becomes heat. Silver loses the least. That is why it makes the best mirrors and the sharpest plasmons. Gold loses more but does not tarnish, and so it is used more often.''', ('number', 'The number that decides.', 'The permittivity of real gold and silver. Follow the curve and look for the two important marks.')),
 ('Why Gold Is Yellow', '''
Silver throws back all colours. Gold swallows blue and violet. That is not the fault of the free electrons but of others that still belong to the atoms. In gold it takes only a little more than 2 electronvolts to lift them into the sea. Blue light can do that. In silver it takes almost 4, and this lies in the ultraviolet.

Why the difference, when the two metals are neighbours in the periodic table? The gold nucleus has 79 protons. Close to it, electrons race at more than half the speed of light. According to the theory of <strong>relativity</strong> this shifts their energies, the inner ones and through them the outer ones as well. Pekka Pyykkö summarised in 1988 how much of chemistry is changed by it. [[pyykko1988]] Without relativity gold would be as white as silver.

If light is reflected between two gold faces several times, the blue disappears more and more. That is why the inside of a golden goblet glows orange, far deeper than its outside.''', None),
 ('The Skin of a Metal', '''
Light does not turn round exactly at the surface. It penetrates a little and dies away. After about <strong>25 to 30 nanometres</strong> in the red the field in gold or silver has sunk to a third. This depth is called the <strong>skin depth</strong>.

If the metal is thinner, some light gets through. Gold leaf is beaten to about 100 nanometres. Hold it against a lamp, and it is <strong>green</strong>. The red and yellow have been thrown back, the blue swallowed, and green is what slips through. Faraday described it in 1857, in the same lecture as his red gold. [[faraday1857]]

The visor of a space helmet uses this. A film of a few tens of nanometres lets enough visible light pass. For heat radiation, with its slower beat, the electrons are quick enough, and it is thrown back. Coated windows work the same way with silver.''', ('leaf', 'Mirror and leaf.', 'Make the metal thinner until light gets through. Or let the light bounce to and fro.')),
 ('How Deep Does It Go?', '''
At 550 nanometres the wave in glass is 370 nanometres long. In gold there is no wave at all, just a field that dies away. This is a gift. In a metal light can be bound to a layer that is much <strong>thinner</strong> than a wavelength. All tricks for squeezing light together make use of it.

It comes at a price. The part of the field that is inside the metal pushes electrons, and they collide. The more tightly one wants to hold the light, the more of it sits in the metal and the faster it turns into heat. Tightness against loss: this exchange runs through all ten parts.''', ('skin', 'Into the metal.', 'Choose the metal and the colour. How far does the light come?')),
 ('Other Seas', '''
The density of the sea can be chosen. In a <strong>semiconductor</strong> it is determined by doping, a thousand to a million times thinner than in a metal. Its plasma frequency lies in the infrared. A film of indium oxide with a little tin is transparent for the eye, conducts electricity and reflects heat. It covers the screen of your telephone.

At one particular wavelength the permittivity of such a film passes <strong>through zero</strong>. There light behaves strangely: its wavelength inside becomes very long, and its field very strong. How one uses this is described in <a href="frontiers-of-nonlinear-optics.html">Frontiers of Nonlinear Optics</a>.

Next we take the sea and give it a shape.''', None)]
problems = [
 ('Aluminium', 'The plasma energy of aluminium is 15 eV. From which wavelength on should it be transparent?', '1240/15 = 83 nm. All light with shorter waves gets through a thin film.'),
 ('How it grows', 'The plasma frequency grows with the square root of the electron density. Metal A has four times as many electrons as B. How do their plasma frequencies compare?', '√4 = 2. That of A is twice as high.'),
 ('Permittivity after Drude', 'Without loss ε = 1 − (E<sub>p</sub>/E)². What is ε for sodium (5.9 eV) for green light of 2.3 eV?', '(5.9/2.3)² = 6.6. So ε = −5.6.'),
 ('Skin depth', 'For gold at 633 nm the extinction coefficient is κ = 3.4. How deep does the field get (δ = λ/2πκ)?', '633/(6.28 × 3.4) = 30 nm.'),
 ('Through the leaf', 'The brightness falls twice as fast as the field. What share gets through 90 nm of a metal with a skin depth of 30 nm, apart from reflection at the surfaces?', 'e<sup>−2 × 90/30</sup> = e<sup>−6</sup> = 0.25%.'),
 ('A goblet', 'At one reflection gold throws back 97% of the red light and 40% of the blue. What is left after three?', 'Red: 0.97³ = 91%. Blue: 0.40³ = 6%. The inside glows orange-red.')]
openq = [('Is there a better metal?', 'For decades people have been looking for a material with silver’s shine and without its losses. Alloys, nitrides and very smooth crystals help, but none is a breakthrough.'), ('How exact are the tables?', 'Different laboratories find different values for gold, depending on how the film was made. For delicate devices one has to measure one’s own.'), ('What happens when the sea is only a few atoms deep?', 'In films below about five nanometres and in graphene the simple picture no longer holds. There the density can be changed with a voltage, and with it the colour.')]
tryit = [('Make sodium.', 'In Figure 3, set 5.9 electronvolts and few collisions. From which wavelength on does the metal become clear?'), ('Look for the green leaf.', 'In Figure 5, choose gold and find the thickness at which transmitted light looks green.'), ('Count reflections.', 'How many bounces does it take until gold looks orange?'), ('A rescue blanket.', 'Hold a gold and silver rescue blanket against the light. You can look through it, and yet it throws back your body heat.')]
myths = [('Metals shine because they are smooth.', 'Smoothness makes a clear reflection. That light is thrown back at all is due to the free electrons.'), ('Metals are always opaque.', 'In the far ultraviolet many are transparent, and as thin films they are so in visible light too.'), ('Gold is yellow because its free electrons are yellow.', 'Bound electrons swallow the blue. The free ones would reflect everything.'), ('Light bounces off exactly at the surface.', 'It penetrates some tens of nanometres first.')]
keys = ['Electrons in a metal have a beat of their own, the plasma frequency. It grows with their density.', 'Slower light is thrown back, faster light passes through.', 'Below the plasma frequency the permittivity is negative. All plasmons depend on this.', 'Gold is yellow because bound electrons swallow blue light, a consequence of relativity.', 'Light gets some 25 to 30 nanometres into gold or silver. Tight binding always costs energy.']
quiz_intro = 'Ten quick questions on metals and light.'
people = [
 ('Paul Drude', '1863–1906<br>Germany', 'Free electrons (1900)', 'His simple picture is still the first step in every calculation with metals.'),
 ('Robert W. Wood', '1868–1955<br>United States', 'Transparent alkali metals (1933)', 'We meet Wood again in Part 4, with a grating that loses its colours.'),
 ('David Pines', '1924–2018<br>United States', 'The theory of plasmons (1952)', 'Worked it out with David Bohm and gave the plasmon its name.'),
 ('Pekka Pyykkö', 'Finland', 'Relativity in chemistry', 'Showed why gold is yellow and mercury liquid.')]
REFS = {
 'faraday1857': ref('Faraday, M.', 1857, 'The Bakerian Lecture: Experimental relations of gold (and other metals) to light', '<em>Philosophical Transactions of the Royal Society of London</em>, 147: 145–181.'),
 'drude1900': ref('Drude, P.', 1900, 'Zur Elektronentheorie der Metalle', '<em>Annalen der Physik</em>, 306: 566–613.'),
 'zener1933': ref('Zener, C.', 1933, 'Remarkable optical properties of the alkali metals', '<em>Nature</em>, 132: 968.'),
 'pines1952': ref('Pines, D. &amp; Bohm, D.', 1952, 'A collective description of electron interactions: II. Collective vs individual particle aspects of the interactions', '<em>Physical Review</em>, 85: 338–353.'),
 'pines1956': ref('Pines, D.', 1956, 'Collective energy losses in solids', '<em>Reviews of Modern Physics</em>, 28: 184–198.'),
 'pyykko1988': ref('Pyykkö, P.', 1988, 'Relativistic effects in structural chemistry', '<em>Chemical Reviews</em>, 88: 563–594.'),
 'johnson1972': ref('Johnson, P. B. &amp; Christy, R. W.', 1972, 'Optical constants of the noble metals', '<em>Physical Review B</em>, 6: 4370–4379.')}
glossary = [
 G('Skin depth', 'The depth at which a field entering a metal has fallen to about a third (1/e) of its strength.', 'skin depths')]
