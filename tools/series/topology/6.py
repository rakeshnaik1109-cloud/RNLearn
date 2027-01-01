title = 'Insulators with Metal Edges'
summary = 'In 2005 a theory appeared of a material that insulates inside and conducts at the edge, without any magnet. Two years later it was measured. How spin makes one-way streets in both directions.'
stand = 'Break an ordinary insulator in two: two insulators. Break a topological insulator in two, and both fresh surfaces conduct. You cannot cut the metal skin off.'
tags = ['topology', 'quantum physics', 'electrons', 'spin', 'topological physics']
glance = (
 'how spin and direction can be tied together, what an inverted gap is, how the first topological insulator was found in a thin layer, and what makes its surface special.',
 'Part 5. Knowing that electrons have a spin helps.',
 'four interactive figures: lanes with obstacles, a layer of changing thickness, a measured conductance and a cone of surface electrons, plus six worked problems.')
sections = [
 ('A Loophole', '''
Part 5 ended with a proof: without a magnet no one-way street. And with a loophole: <strong>two</strong> one-way streets side by side, in opposite directions, one for electrons with spin up, the other for spin down.

Where should a difference between the spins come from, without a magnet? From the theory of relativity. An electron that races past a heavy nucleus sees in its own frame a moving charge, so a <strong>magnetic field</strong>. This acts on its spin. Whether it is pushed left or right depends on the spin. It is called <strong>spin–orbit coupling</strong> and is strong in heavy atoms such as mercury, tellurium and bismuth.

In 2005 Charles Kane and Eugene Mele calculated this for graphene and found a new kind of insulator. [[kane2005]] Its number is not 0, 1, 2, 3 but only <strong>yes or no</strong>. Carbon turned out to be far too light for it. But the idea was in the world.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('A theory that was quickly proved right.', 'The points are in order but not to scale.')),
 ('Nobody Turns Round', '''
On an ordinary wire electrons run in both directions. If one meets an impurity, it can be thrown back. This is electrical <strong>resistance</strong>, and in a thin, long wire it grows so strongly that in the end nothing gets through.

At the edge of a topological insulator direction is tied to <strong>spin</strong>: whoever goes right has spin up, whoever goes left spin down. To turn round, the electron would have to <strong>flip</strong> its spin. An ordinary impurity cannot do that.

There is a beautiful argument for it. There are two ways of turning the spin by 180°: clockwise and anticlockwise. The two differ by a full turn, and by Part 2 this means a <strong>change of sign</strong>. The two ways cancel. But a <strong>magnetic</strong> impurity distinguishes between them. Then the protection is gone.''', ('lanes', 'Obstacles on the road.', 'Make the road longer and choose the kind of impurity.')),
 ('A Gap Turned Inside Out', '''
How do you recognise a suitable material? In an ordinary semiconductor the upper band is made of one kind of orbital, the lower of another. In heavy materials relativity can push them so far that they <strong>change places</strong>: the gap is upside down.

In 2006 Andrei Bernevig, Taylor Hughes and Shou-Cheng Zhang gave a recipe. [[bernevig2006]] Take a layer of mercury telluride, whose bands are inverted, between walls of cadmium telluride, in which they are normal. If the layer is <strong>thin</strong>, the walls win. If it is thicker than <strong>6.3 nanometres</strong>, the mercury telluride wins. At the limit the gap is zero. And from there on, there are edge lanes.

So the same material, grown a few atomic layers thicker, should suddenly conduct at its edge.''', ('well', 'A layer grows thicker.', 'Change the thickness and look at the bands.')),
 ('Würzburg 2007', '''
Few places in the world could grow such layers. One was Würzburg, in the group of Laurens Molenkamp and Hartmut Buhmann. They made thin and thick layers and measured the conductance with a gate voltage that pushes electrons out. [[konig2007]]

In the <strong>thin</strong> layers the conductance fell to almost zero in the gap: an ordinary insulator. In the <strong>thick</strong> ones it stayed at <strong>2e²/h</strong>. Two lanes, each with one unit. And it did not matter how <strong>wide</strong> the strip was: so the current was not flowing through the interior.

But only short strips, about a micrometre, showed the full value. In longer ones electrons did turn round now and then. Why exactly is still being discussed. The protection is not as perfect as in the quantum Hall effect, where even centimetres do no harm.''', ('gate', 'Conductance and gate voltage.', 'Compare a thin with a thick layer, short and long.')),
 ('The Third Dimension', '''
In three dimensions the edge is a whole <strong>surface</strong>. In 2008 Zahid Hasan’s group at Princeton shone ultraviolet light on a crystal of bismuth and antimony and measured the electrons that flew out. [[hsieh2008]] On the surface they found just what the theory demands: a <strong>cone</strong>. The energy grows in proportion to the momentum, as for particles without mass, and the spin always stands <strong>across</strong> the direction of motion.

In bismuth selenide it is even simpler: a single cone and a fairly large gap. The material had been known for decades, as a <strong>cooling element</strong> in picnic boxes. Nobody had noticed.

If the surface is magnetised, the cone opens a gap, and at the edges of the surface runs the lane of <a href="the-number-that-cannot-change.html">Part 5</a>. That is how the quantum anomalous Hall effect was found.''', ('cone', 'Electrons on the surface.', 'Fill the cone and bring a magnet near.')),
 ('From Curiosity to System', '''
Since then the theory has been worked through. For every combination of symmetry and dimension one knows which whole numbers are possible. It forms a <strong>table</strong>, almost like the periodic table of the elements. Computers have searched tens of thousands of known crystals and found thousands of candidates.

Useful things are slower in coming. Topological insulators turn spins efficiently, which is of interest for magnetic memories. They could host qubits (Part 10). Cheap cables without resistance they are not.

But one thing has been clear since 2005: this is not about electrons. It is about <strong>waves</strong> in periodic structures. And nobody builds such structures better than people who work with <strong>light</strong>. On to <a href="light-that-cannot-turn-back.html">Part 7</a>.''', None)]
problems = [
 ('Two lanes', 'What is the resistance of two lanes with e²/h each?', '25,813 Ω/2 = 12,906 Ω.'),
 ('Ordinary wire', 'Every micrometre an ordinary narrow wire throws back half of what arrives. In the simplest picture the share let through is 1/(1 + L/ℓ) with ℓ = 1 µm. What is it for 9 µm?', '1/10 = 10%.'),
 ('Thickness', 'One layer of atoms in mercury telluride is 0.32 nm thick. How many make up 6.3 nm?', 'About 20.'),
 ('Break it', 'A cube of a topological insulator is cut into 8 small cubes. By how much does the conducting surface grow?', 'By a factor of 2: 6a² becomes 8 × 6 × a²/4 = 12a².'),
 ('The cone', 'Surface electrons move at 5 × 10⁵ m/s. What is that in per cent of the speed of light?', 'About 0.17%.'),
 ('Yes or no', 'Why does an even number of pairs of lanes at an edge not count as topological?', 'Then an electron can change from one pair to the other and turn round without flipping its spin in total.')]
openq = [('Why are the long edges not perfect?', 'Small puddles of electrons, nuclear spins and electrons influencing one another are suspected.'), ('Is there one for room temperature?', 'A layer of bismuth on silicon carbide has a gap large enough. Whether its edges stay perfect over long distances must be shown.'), ('Are there materials whose <em>corners</em> or <em>edges</em> conduct but not the surface?', 'Yes, since 2017 such higher-order types have been studied. The list is growing.')]
tryit = [('The belt trick.', 'Fix one end of a belt and twist the other by two full turns. You can undo it without turning the end. With one turn you cannot.'), ('One-way in both directions.', 'Look at a motorway: two lanes, strictly separated. What would the central barrier be at the edge of the crystal?'), ('Take a cooler apart.', 'The Peltier element of an old picnic box contains bismuth telluride: a topological insulator.'), ('Search the database.', 'On the Internet there are free catalogues of topological materials. Look up gold, bismuth or table salt.')]
myths = [('Topological insulators are superconductors.', 'They have a resistance: two lanes give 12.9 kΩ. Only the scattering back is missing.'), ('The surface conducts because of a coating.', 'Scrape it off, and the new surface conducts just the same.'), ('The protection is perfect.', 'Magnetic impurities and, over long distances, other effects break it.'), ('One needs exotic new substances.', 'Bismuth telluride has been used for cooling since the 1950s.')]
keys = ['Spin–orbit coupling can replace the magnet.', 'At the edge direction and spin are tied together.', 'A non-magnetic impurity cannot turn an electron round.', 'The sign of an inverted gap is the recipe for finding materials.', 'In three dimensions the whole surface conducts.']
quiz_intro = 'Ten quick questions on insulators that conduct.'
people = [
 ('Charles Kane', 'United States', 'The new insulator (2005)', 'With Eugene Mele in Philadelphia.'),
 ('Eugene Mele', 'United States', 'The new insulator (2005)', 'Had already worked on polyacetylene in the 1970s and 1980s.'),
 ('Shou-Cheng Zhang', '1963–2018<br>China, United States', 'The recipe with mercury telluride (2006)', 'Liked to compare the lanes to a motorway.'),
 ('Laurens Molenkamp', 'Netherlands, Germany', 'The first measurement (2007)', 'His group mastered the difficult layers.')]
REFS = {
 'kane2005': ref('Kane, C. L. &amp; Mele, E. J.', 2005, 'Quantum spin Hall effect in graphene', '<em>Physical Review Letters</em>, 95: 226801.'),
 'bernevig2006': ref('Bernevig, B. A., Hughes, T. L. &amp; Zhang, S.-C.', 2006, 'Quantum spin Hall effect and topological phase transition in HgTe quantum wells', '<em>Science</em>, 314: 1757–1761.'),
 'konig2007': ref('König, M. et al.', 2007, 'Quantum spin Hall insulator state in HgTe quantum wells', '<em>Science</em>, 318: 766–770.'),
 'hsieh2008': ref('Hsieh, D. et al.', 2008, 'A topological Dirac insulator in a quantum spin Hall phase', '<em>Nature</em>, 452: 970–974.')}
glossary = [
 G('Spin–orbit coupling', 'The influence of an electron’s motion on its spin. It is strong in heavy atoms.'),
 G('Band inversion', 'An exchange of the usual order of two energy bands, often the sign of a topological material.', 'inverted bands'),
 G('Helical edge state', 'A pair of lanes at an edge in which electrons with opposite spin run in opposite directions.', 'helical edge states')]
