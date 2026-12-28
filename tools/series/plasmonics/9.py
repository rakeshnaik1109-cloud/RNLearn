title = 'Materials That Do Not Exist'
summary = 'Rows of tiny metal rings behave towards waves like a substance found nowhere in nature. Light bends the wrong way in them, a silver film becomes a better lens, and rays flow round an object.'
stand = 'In 1968 a physicist in Moscow described a material in which light bends the wrong way. No one had one, and no one knew where to look. Thirty-two years later it was built out of circuit boards.'
tags = ['plasmonics', 'metamaterials', 'negative refraction', 'invisibility', 'optics']
glance = (
 'how to design a material, why negative refraction is allowed, what a superlens can and cannot do, and how a cloak guides waves round a thing.',
 'Parts 2 and 4. Helpful: <a href="light-along-a-surface.html">Light Along a Surface</a>.',
 'four interactive figures: a wrong bend, rings and wires, an image through silver and a cloak, plus six worked problems.')
sections = [
 ('A Question from 1968', '''
How matter treats light can be put into two numbers. The <strong>permittivity</strong> ε tells how it answers the electric field, the <strong>permeability</strong> μ how it answers the magnetic field. In glass both are positive. In metals ε is negative, as we saw in Part 2, and light turns back. What if <strong>both</strong> were negative?

Victor Veselago worked this out in Moscow. His article appeared in Russian in 1967 and in English in 1968. [[veselago1968]] The mathematics allowed light to pass through again, minus times minus gives plus. But in such a material the crests run <strong>backward</strong> while the energy flows forward. At the edge the ray bends to the wrong side of the perpendicular. A flat plate would gather light like a lens.

Veselago searched for such a substance and did not find one. For light nature hardly offers any magnetic answer at all: the field changes too fast for atoms to follow. The article lay almost forgotten for thirty years.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From an idea without a material to a cloak.', 'The points are in order but not to scale.')),
 ('Bending the Wrong Way', '''
Why does light bend at all? At the edge the crests on both sides have to <strong>fit together</strong>, like the steps of people walking along a line. This fixes the wave along the edge. Only its direction across the edge is free, and there are two solutions, one with crests running away from the edge and one with crests running towards it.

In glass the first one applies. In a material with negative index it is the second. The energy must flow away from the edge, for it comes from the light. But the crests run <strong>against</strong> it. The result is a ray on the same side of the perpendicular from which it came.

Does this break a law? No. The crests are only a pattern. No energy and no message travels backward, nor faster than light. The index depends strongly on colour, and it has to: a substance with negative index for all colours cannot exist.''', ('snell', 'The wrong side.', 'Change the index from plus to minus. Watch the crests at the edge.')),
 ('Building Atoms', '''
In the late 1990s John Pendry in London had the decisive thought. A wave does not see single atoms, because they are much smaller than it is. So one could build <strong>larger</strong> atoms, of wire. As long as they are clearly smaller than the wavelength, the wave takes them for a uniform substance.

Thin wires give a negative ε. For the magnetic answer Pendry proposed a <strong>ring with a gap</strong>. A changing magnetic field drives a current round in it, and the gap stores charge. The ring has a natural beat, like a swing. Just above this beat it answers <strong>against</strong> the field, so strongly that μ becomes negative. [[pendry1999]]

In 2000 David Smith and colleagues in San Diego put wires and rings together, on circuit boards for microwaves of a few centimetres. [[smith2000]] In 2001 they shone microwaves through a wedge made of them, and the beam came out on the wrong side. [[shelby2001]] Such a substance with an inner structure is called a <strong>metamaterial</strong>.''', ('split', 'Rings and wires.', 'Tune the ring and the wires. Where are both numbers negative?')),
 ('A Lens of Silver', '''
In 2000 Pendry took up Veselago’s flat lens and discovered more in it than Veselago himself had seen. [[pendry2000]] An ordinary lens loses the finest details, because their waves cling to the object and fade within a fraction of a wavelength. A plate with an index of exactly minus one would <strong>strengthen</strong> these fading waves again. The image would be perfect.

And there is a poor man’s version. If one stays much closer than a wavelength, a negative ε is enough, and silver has that. The strengthening is done by an old acquaintance: the <strong>surface plasmon</strong>.

In 2005 Nicholas Fang, Hyesog Lee, Cheng Sun and Xiang Zhang laid 35 nanometres of silver between a pattern and a photosensitive layer and shone ultraviolet light of 365 nanometres on it. They saw lines spaced 120 nanometres apart, a <strong>sixth</strong> of the wavelength wide. [[fang2005]] But the losses in silver limit it, and the image lies only a few dozen nanometres behind the lens. One cannot look at a cell from afar with it.''', ('lens', 'Two lines through silver.', 'Bring the lines closer together. What does the silver film do, and what does its thickness decide?')),
 ('Leading Light Round', '''
If one can choose ε and μ freely at each place, one can lead light along any path. In 2006 Pendry, David Schurig and David Smith wrote down a recipe. [[pendry2006]] Imagine space as a rubber sheet with straight lines on it. Pierce it and widen the hole. The lines now run <strong>round</strong> the hole. Maxwell’s equations tell which material would lead light in exactly the same way. Whatever sits in the hole is never touched by light. Ulf Leonhardt had a related idea at the same time. [[leonhardt2006]]

In the same year a group at Duke built it: ten rings of circuit board round a copper cylinder. [[schurig2006]] For microwaves of <strong>one</strong> wavelength the cylinder cast a weaker shadow and fewer reflections. Invisible it was not, but much less visible.

Light going round has a longer way and must arrive at the same time. For one colour the crests can do that, because they may run faster than light. For all colours at once it is impossible, for the front of a signal may not. An invisibility cloak for daylight and for people will not come of this.''', ('cloak', 'Round the obstacle.', 'Switch the cloak on and off, and change its thickness.')),
 ('What Has Come of It', '''
Metamaterials for microwaves are at work today, for instance in flat antennas that point their beam at satellites without moving. For visible light it is harder. In 2008 a stack of metal and insulator with a pattern of holes in it showed negative refraction in the infrared, as a real block and not only as a single layer. [[valentine2008]] But metal swallows light, and pushing it through many layers costs too much.

So people asked themselves whether one needs the block at all. If the <strong>first layer</strong> does most of the work, one could leave the rest out. One gives up thickness, and with it most of the loss. What came of this is flat, can be printed like a computer chip and is already in phones. That is the last part.''', None)]
problems = [
 ('Negative index', 'ε = −2 and μ = −1.5. What is the index?', 'Its size is √(2 × 1.5) = 1.73. Both are negative, so n = −1.73.'),
 ('The wrong angle', 'Light meets a material with n = −1.5 at 30°. Where does it go?', 'sin θ = sin 30°/(−1.5) = −0.333, so θ = −19.5°. That is on the side from which it came.'),
 ('Size of the rings', 'The building blocks should be ten times smaller than the wavelength. How large may they be at 10 GHz, and how large for green light of 500 nm?', 'At 10 GHz the wavelength is 3 cm: 3 mm. For green light 50 nm.'),
 ('Beat of a ring', 'A ring has an inductance of 5 nH and a capacitance of 0.05 pF. At what frequency does it swing, f = 1/(2π√(LC))?', 'LC = 2.5 × 10⁻²², its root 1.58 × 10⁻¹¹ s. f = 10.1 GHz.'),
 ('Fading detail', 'Lines with a period of 120 nm fade in the near field as exp(−2πz/120 nm). How much is left after 35 nm without a lens?', 'exp(−1.83) = 0.16. Of the field 16% is left, of the brightness 2.6%.'),
 ('A flat lens', 'A plate with n = −1 is 10 cm thick. An object lies 3 cm in front of it. Where is the image behind it?', 'The two distances add up to the thickness: 10 − 3 = 7 cm behind.')]
openq = [('Is there a superlens for microscopes?', 'Curved stacks of layers can carry fine details outward. For daily use the molecules that switch on and off have won for now.'), ('Can loss be avoided?', 'Building blocks of silicon or titanium dioxide answer magnetically as well, without currents in metal.'), ('What else can be cloaked?', 'The same mathematics applies to sound, heat and water waves. For sound one can build it far more easily.')]
tryit = [('Let it vanish.', 'In Figure 3, set the index to exactly minus one. At what angle does the ray go on?'), ('Tune it.', 'In Figure 4, shift the ring so that the band with both numbers negative disappears.'), ('Find the limit.', 'In Figure 5, how close can the lines be with 35 nanometres of silver, and how close with 80?'), ('Make it thin.', 'In Figure 6, take a very thin cloak. How sharply do the rays have to bend?')]
myths = [('Negative refraction breaks the law of refraction.', 'It obeys it, with a negative number.'), ('Something runs faster than light in it.', 'Only the crests can. Energy and signals stay slower.'), ('Cloaks make people invisible.', 'They work for one wavelength, for small things and imperfectly.'), ('A superlens replaces the microscope.', 'Its image lies only some dozen nanometres behind it.')]
keys = ['Matter answers light with two numbers, ε and μ. If both are negative, light bends to the wrong side.', 'Building blocks smaller than the wavelength act like atoms. Wires and split rings give both numbers.', 'A thin silver film strengthens fading details and shows more than the wavelength allows, but only very close by.', 'With space as a rubber sheet one can calculate cloaks. They work at one wavelength and with losses.', 'The losses in metal have led to doing without thickness altogether.']
quiz_intro = 'Ten quick questions on designed materials.'
people = [
 ('Victor Veselago', '1929–2018<br>Russia', 'Negative index in theory (1967)', 'Lived to see his forgotten idea become a large field.'),
 ('John Pendry', 'Great Britain', 'Rings, the perfect lens, the cloak', 'Gave the field its most important recipes.'),
 ('David R. Smith', 'United States', 'The first metamaterial (2000)', 'Built with colleagues what others only calculated, the first cloak included.'),
 ('Ulf Leonhardt', 'Germany, Israel', 'Bent space for light (2006)', 'Uses the mathematics of gravity to guide waves.')]
REFS = {
 'veselago1968': ref('Veselago, V. G.', 1968, 'The electrodynamics of substances with simultaneously negative values of ε and μ', '<em>Soviet Physics Uspekhi</em>, 10: 509–514.'),
 'pendry1999': ref('Pendry, J. B., Holden, A. J., Robbins, D. J. &amp; Stewart, W. J.', 1999, 'Magnetism from conductors and enhanced nonlinear phenomena', '<em>IEEE Transactions on Microwave Theory and Techniques</em>, 47: 2075–2084.'),
 'smith2000': ref('Smith, D. R., Padilla, W. J., Vier, D. C., Nemat-Nasser, S. C. &amp; Schultz, S.', 2000, 'Composite medium with simultaneously negative permeability and permittivity', '<em>Physical Review Letters</em>, 84: 4184–4187.'),
 'pendry2000': ref('Pendry, J. B.', 2000, 'Negative refraction makes a perfect lens', '<em>Physical Review Letters</em>, 85: 3966–3969.'),
 'shelby2001': ref('Shelby, R. A., Smith, D. R. &amp; Schultz, S.', 2001, 'Experimental verification of a negative index of refraction', '<em>Science</em>, 292: 77–79.'),
 'fang2005': ref('Fang, N., Lee, H., Sun, C. &amp; Zhang, X.', 2005, 'Sub-diffraction-limited optical imaging with a silver superlens', '<em>Science</em>, 308: 534–537.'),
 'leonhardt2006': ref('Leonhardt, U.', 2006, 'Optical conformal mapping', '<em>Science</em>, 312: 1777–1780.'),
 'pendry2006': ref('Pendry, J. B., Schurig, D. &amp; Smith, D. R.', 2006, 'Controlling electromagnetic fields', '<em>Science</em>, 312: 1780–1782.'),
 'schurig2006': ref('Schurig, D. et al.', 2006, 'Metamaterial electromagnetic cloak at microwave frequencies', '<em>Science</em>, 314: 977–980.'),
 'valentine2008': ref('Valentine, J. et al.', 2008, 'Three-dimensional optical metamaterial with a negative refractive index', '<em>Nature</em>, 455: 376–379.')}
glossary = [
 G('Negative refraction', 'The bending of a wave to the same side of the perpendicular from which it came.', 'negative index', 'negative refractive index'),
 G('Split-ring resonator', 'A small metal ring with a gap in which a changing magnetic field drives a current. It gives metamaterials a magnetic answer.', 'split ring', 'split rings', 'split-ring resonators'),
 G('Superlens', 'A thin film that strengthens the fading fields close to an object and so shows details finer than the wavelength allows.', 'superlenses'),
 G('Transformation optics', 'The design of materials that lead light as if space itself were stretched or bent.')]
