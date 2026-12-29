title = 'Orbits That Last'
summary = 'Some methods let a planet drift away, however carefully they step. Others make errors all the time and yet keep it on its path for a billion years. The secret is what they leave untouched.'
stand = 'In 2009 a computer in France let the Solar System run 2,501 times, five billion years into the future. In about one of a hundred of these futures, Mercury’s orbit goes badly wrong.'
tags = ['simulation', 'numerical-methods', 'orbits', 'astronomy', 'physics']
glance = (
 'why exact methods can fail in the long run, what a method must preserve, why time must be able to run backwards, and how one calculates the future of the planets.',
 'Part 2. More on planets that cannot be predicted in <a href="chaos-in-the-heavens.html">Chaos in the Heavens</a>.',
 'four interactive figures: a planet and three methods, an area that must not shrink, a film run backwards and two quarrelling planets, plus six worked problems.')
sections = [
 ('Mercury in 2,501 Futures', '''
Is the Solar System stable? Newton already asked this. He thought that a hand might have to set the planets right from time to time. Laplace believed he had proved that all would stay as it is. Poincaré showed that the proof has a gap.

In 2009 Jacques Laskar and Mickaël Gastineau in Paris tried it out. [[laskar2009]] They followed all the planets for <strong>five billion years</strong>, until the Sun swells up. They did so not once but 2,501 times, and from one start to the next the orbit of Mercury differed by less than a millimetre. In most futures nothing much happens. But in about one of a hundred, Mercury’s orbit becomes so long that it can hit Venus or fall into the Sun. In one run it disturbed the other planets so much that even collisions with the Earth became possible.

Such a calculation takes some hundred billion steps. If each of them pushed the planets outwards by only a trifle, always the same way, the result would be worthless. So one needs steps that go wrong in the <strong>right</strong> manner.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Newton’s kicks to a digital Solar System.', 'The points are in order but not to scale.')),
 ('The Method That Forgets Nothing', '''
Let a planet go round with Euler’s method. After a few orbits it has spiralled outwards. At each step it walks straight on where it should have turned, so it always ends up a little too far out, with too much <strong>energy</strong>.

The method with four looks from Part 2 is much more exact. For ten or a hundred orbits you see no error. But it is there. The energy slowly <strong>drifts</strong>, always in the same direction, and in the end the orbit is wrong.

Now comes the surprise. Take Euler’s recipe and change one trifle: first work out the new speed, and then use the <strong>new</strong> speed to move the planet. Better still, half a push, a move, half a push. This <strong>leapfrog</strong> costs just one look per step. In a single step it is far less exact than its rival. Its energy trembles up and down during each orbit. But it does not drift, neither after a thousand orbits nor after a million. The orbit keeps its size and shape, and only the ellipse slowly <strong>turns</strong>.''', ('drift', 'Which planet stays?', 'Let all three run for a long time, then look at the energy.')),
 ('An Area That Must Not Shrink', '''
Why does it work? The answer is one of the most beautiful in this field. Do not take one pendulum but a whole <strong>swarm</strong>, each with a slightly different start. Draw each as a point: across, where it is, and upwards, how fast it is. The swarm is a patch. As time goes on, the patch turns, stretches and bends. But the laws of mechanics ensure one thing: its <strong>area</strong> stays the same. Joseph Liouville found this in 1838.

Euler’s method breaks this law. At each step the patch grows a little, and that is the energy that comes from nowhere. If one looks ahead instead of back, it <strong>shrinks</strong>, and all motion dies away.

The leapfrog keeps the area exactly, at each step and for steps of any length. One calls such methods <strong>symplectic</strong>. One can show that they solve a slightly <strong>different</strong> problem almost perfectly: a planet in a Solar System whose gravity is changed by a hair. And this neighbouring world, too, has an energy that is conserved.''', ('area', 'A patch of pendulums.', 'Run the swarm on and look at its area. Which method changes it?')),
 ('The Film Run Backwards', '''
Film a planet and play the film backwards. No one will notice, for the laws of motion know no direction in time. A good method should be able to do this too: run a thousand steps, turn all speeds round, run a thousand steps, and you are <strong>back at the start</strong>.

The leapfrog can do it, because its recipe is the same from the front and from behind: half a push, a move, half a push. The method with four looks cannot. It comes back somewhere nearby.

Even the leapfrog has a limit, and it is an old friend. If the motion is <strong>chaotic</strong>, it magnifies the last digit of each number. After a long enough time the way back fails because of rounding. In 1967 Loup Verlet used the method for atoms. [[verlet1967]] He was not the first. Carl Størmer had followed the paths of the northern lights with it from 1907, and if one looks closely, Newton himself drew exactly this figure in 1687, to explain why planets sweep out equal areas.''', ('back', 'There and back again.', 'Let the comet run on, then back. Does it find its start?')),
 ('Planets That Quarrel', '''
In a system with one planet all is easy. With two, each pulls at the other. In 1991 Jack Wisdom and Matthew Holman found a very quick way. [[wisdom1991]] They let each planet run along its perfect ellipse, for which there is a formula, and add the small tugs of the others as <strong>kicks</strong> now and then. So one can take ten times longer steps, a dozen or so per orbit. Only in this way did billions of years come within reach.

What does one find? If two planets are far enough apart, their orbits tremble a little and stay as they are. If they are too close, they come near each other sooner or later, and the kicks grow. The orbits swell, cross, and in the end one planet is often <strong>thrown out</strong>. Such lonely worlds have been found in space.

The boundary is surprisingly sharp. It depends on the distance and on the cube root of the masses. Look for it in the figure.''', ('pair', 'Two planets.', 'Bring them closer together until it goes wrong.')),
 ('What Must Not Be Lost', '''
The lesson goes far beyond planets. Whoever simulates something should ask first: what does nature <strong>conserve</strong> here? Energy, momentum, area, the amount of water? Then choose a method that conserves it by its very build. A small error in the path is easy to forgive. An ocean that slowly leaks is not.

But this comes at a price. The leapfrog likes <strong>equal</strong> steps. If one makes them longer and shorter at will, as for the comet in Part 2, the magic is lost, unless one is very careful. For a short, exact flight to Mars one takes a method of high order. For the fate of the planets one takes a symplectic one.

And no method can take the uncertainty away. Laskar’s 2,501 runs do not tell <strong>what</strong> will happen. They tell how likely it is. In the next part we meet a quite different nuisance: equations that force the computer to tiny steps although nothing at all is going on.''', None)]
problems = [
 ('Euler’s planet', 'On a circle of radius 1 with speed 1, a planet takes one Euler step of 0.1. How far from the centre is it?', 'It moves straight on: √(1 + 0.1²) = 1.005. Too far out.'),
 ('After one orbit', 'How much is it after one orbit of 63 steps, if this factor stays the same?', '1.005⁶³ = 1.37. The orbit is over a third too large.'),
 ('Swinging spring', 'For a spring (force −x) start with x = 1, v = 0. Take one step of 0.5: first the new speed, then the new place.', 'v = 0 − 0.5 × 1 = −0.5, x = 1 + 0.5 × (−0.5) = 0.75. True: 0.878.'),
 ('Euler’s spring', 'What does Euler give for the energy (x² + v²)/2 after this step?', 'x = 1, v = −0.5. Energy 0.625 in place of 0.5: a quarter too much.'),
 ('Number of steps', 'Mercury orbits in 88 days. How many steps does one need for five billion years at 40 steps per orbit?', 'A step is 2.2 days. 5 × 10⁹ × 365/2.2 = 8 × 10¹¹.'),
 ('Patience', 'A computer makes 200,000 such steps a second. How long does this take?', '8 × 10¹¹/2 × 10⁵ = 4 × 10⁶ s, about 48 days. That is why one lets many run side by side.')]
openq = [('How old can a forecast be?', 'The inner planets can be followed exactly for some 60 million years. Beyond it there are only probabilities.'), ('Do planetary systems usually die young?', 'Many seem to be packed so tightly that hardly one more planet would fit. Perhaps those that were too tight have already fallen apart.'), ('Can one have both, order and structure?', 'There are symplectic methods of high order and some with changing steps. Which is best for very long times is still being debated.')]
tryit = [('Watch the drift.', 'In Figure 3, choose 40 steps per orbit and as many orbits as possible. Who has the smallest error at the end?'), ('Let it shrink.', 'In Figure 4, choose the method that looks ahead.'), ('Go back.', 'In Figure 5, find out how far one can go before the leapfrog, too, no longer comes home.'), ('Find the border.', 'In Figure 6, bring the planets together step by step.')]
myths = [('The more exact method is always better.', 'Over long times it matters more what it conserves.'), ('The planets run like clockwork forever.', 'They are chaotic over tens of millions of years, only very slowly.'), ('Laskar’s runs foretell the end of the Earth.', 'They show a chance of around one per cent for trouble with Mercury, billions of years from now.'), ('If the energy is right, the path is right.', 'The planet may still be at the wrong place on its orbit.')]
keys = ['Ordinary methods slowly gain or lose energy, always in the same direction.', 'Symplectic methods preserve areas in the space of places and speeds. So their energy trembles but does not drift.', 'The leapfrog is one of them, and it can be run backwards.', 'With chaos only many runs with slightly different starts give an honest answer.', 'Choose a method that conserves what nature conserves.']
quiz_intro = 'Ten quick questions on orbits.'
people = [
 ('Loup Verlet', 'France', 'The leapfrog for atoms (1967)', 'Later wrote books on the history of science.'),
 ('Carl Størmer', '1874–1957<br>Norway', 'Paths of the northern lights (from 1907)', 'Also photographed people in the streets of Oslo with a hidden camera.'),
 ('Jack Wisdom', 'United States', 'Fast maps for planets', 'Showed with Gerald Sussman that the motion of Pluto is chaotic.'),
 ('Jacques Laskar', 'France', 'The far future of the planets', 'Also showed that the Moon keeps the axis of the Earth steady.')]
REFS = {
 'laskar2009': ref('Laskar, J. &amp; Gastineau, M.', 2009, 'Existence of collisional trajectories of Mercury, Mars and Venus with the Earth', '<em>Nature</em>, 459: 817–819.'),
 'verlet1967': ref('Verlet, L.', 1967, 'Computer “experiments” on classical fluids. I. Thermodynamical properties of Lennard-Jones molecules', '<em>Physical Review</em>, 159: 98–103.'),
 'wisdom1991': ref('Wisdom, J. &amp; Holman, M.', 1991, 'Symplectic maps for the N-body problem', '<em>Astronomical Journal</em>, 102: 1528–1538.')}
glossary = [
 G('Symplectic integrator', 'A step method for motion that preserves areas in the space of places and speeds. Its energy trembles but does not drift.', 'symplectic integrators', 'symplectic'),
 G('Leapfrog method', 'A simple method for motion: half a push, a move, half a push. Also called the Verlet method.', 'leapfrog', 'Verlet method')]
