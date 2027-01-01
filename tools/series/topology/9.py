title = 'Vortices and Skyrmions'
summary = 'Light with a dark core that turns like a corkscrew, and magnetic whirls a few nanometres across that could store data. Topology you can photograph.'
stand = 'In the middle of some laser beams it is completely dark. Round this dark spot the light wave winds like a spiral staircase. How many steps per floor? Always a whole number.'
tags = ['topology', 'light', 'magnetism', 'vortices', 'topological physics']
glance = (
 'what an optical vortex is, why dark points swarm in every patch of laser light, what a skyrmion is and how one counts its winding, and whether it will store our data.',
 'Part 1. Parts 2 and 5 help.',
 'four interactive figures: a twisted beam, dark points in speckle, a magnetic whirl and a racetrack for bits, plus six worked problems.')
sections = [
 ('Dark Threads', '''
Shine a laser pointer on a rough wall. The spot glitters with countless grains: <strong>speckle</strong>. Between the bright grains are dark places, and some of them are <strong>completely</strong> dark. In 1974 John Nye and Michael Berry looked at such places, with ultrasound reflected from the ice of Antarctica in mind, and noticed something remarkable. [[nye1974]]

Where a wave has no strength, its <strong>phase</strong> is undefined. And if you walk round such a point, the phase runs through a whole cycle: 360°, or a multiple. That is a <strong>winding number</strong>, as in <a href="coffee-cups-and-doughnuts.html">Part 1</a>. So the dark point is a vortex, and it is as hard to get rid of as any other.

In space these points are <strong>lines</strong>, threads of darkness that wind through every light field. With skill one can even tie them into <strong>knots</strong>. That was done in Bristol and Glasgow in 2010.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Antarctic ice to data storage.', 'The points are in order but not to scale.')),
 ('Light Like a Corkscrew', '''
One can also make a beam with a single vortex in the middle. All one needs is a glass plate that gets thicker like a <strong>spiral staircase</strong>. Behind it the wave fronts are no longer flat discs but a <strong>screw</strong>. In the centre it is dark, round it there is a ring of light.

In 1992 Les Allen, Han Woerdman and colleagues in Leiden showed that such a beam carries <strong>angular momentum</strong>: ℓ times ħ for each photon, where ℓ is the winding number. [[allen1992]] It can turn small particles like a stirrer. This is something different from circular polarisation, which can only give ±1.

As ℓ can be any whole number, attempts are being made to use it for <strong>transmitting data</strong>: many twisted beams, one inside the other, on the same colour. In the air turbulence disturbs them, and in ordinary fibres they mix. For special fibres it works.''', ('twist', 'A beam with a dark core.', 'Choose the winding number and let it interfere with a flat wave.')),
 ('Everywhere in Pairs', '''
In speckle there are about as many vortices as bright grains, and as many with plus as with minus. Neighbours tend to have <strong>opposite</strong> signs: the so-called sign rule.

Change something, for instance the distance of the screen. The points wander. New pairs arise <strong>out of nothing</strong>, a plus and a minus, and others meet and extinguish each other. The sum does not change on its own. It can only change at the edge of the picture.

Exactly the same happens in quite different systems. In superfluid helium, in rotating clouds of cold atoms, in thin superconductors, in the electric waves on a heart about to stop. Everywhere something with a phase has a place where it is zero. And everywhere the same <strong>arithmetic</strong> holds.''', ('grain', 'Dark points in speckle.', 'Change the pattern and count.')),
 ('A Hedgehog Flat on a Table', '''
In a magnet every atom carries a small arrow. It can point in <strong>all</strong> directions of space, so to any point on a ball. Now a little whirl: in the middle the arrow points <strong>down</strong>, far outside <strong>up</strong>, and in between it tips over evenly. In this way each direction occurs <strong>exactly once</strong>. The whirl wraps the ball once: a <strong>Chern number in real space</strong>.

Tony Skyrme had the idea in the early 1960s, as a model for protons and neutrons. Hence <strong>skyrmion</strong>. In 2009 Sebastian Mühlbauer, Christian Pfleiderer and colleagues found them in manganese silicide: a whole lattice of whirls. [[muhlbauer2009]] A year later they were photographed with an electron microscope. [[yu2010]]

If you want to remove a skyrmion, you have to turn one arrow <strong>against</strong> its neighbours at some point. That costs energy. So a small barrier protects it. It is high but finite: the atoms are not a continuous sheet after all.''', ('whirl', 'How often is the ball wrapped?', 'Change size, kind and core of the whirl.')),
 ('A Racetrack for Bits', '''
A skyrmion is only a few to a hundred nanometres across, and a tiny current moves it. Could it be a <strong>bit</strong>? Skyrmion there: one. Not there: zero. One would push the whole row along a track past a fixed reading head. There would be no moving parts and a high density.

The topology makes itself felt here too, and not pleasantly. A whirl does not run straight but drifts <strong>sideways</strong>, like a ball with spin. At the edge it can be lost. One way out: two layers on top of each other with <strong>opposite</strong> whirls. Their drifts cancel.

Since the first experiments at room temperature, around 2015, a great deal has become possible. But whirls of different sizes do not run equally fast, they get stuck at flaws, and a memory must keep its data for <strong>ten years</strong>. So far there is no product.''', ('track', 'Whirls on the move.', 'Change the current and compare one layer with two.')),
 ('What Can Be Seen', '''
In this part the whole number lay in <strong>real</strong> space. We could walk round the vortex and look at the whirl. In the parts before, it lay in the space of waves. The mathematics is the same: a surface is wrapped round a ball.

And it goes on. There are skyrmions of <strong>light</strong> on metal surfaces, made from plasmon waves, which change within femtoseconds. There are skyrmions in liquid crystals, in speckle and in tightly focused beams. In three dimensions there are knots called <strong>hopfions</strong>.

One last round remains. We look at where else these ideas have turned up: in the sea, in sound, in strange chains that might become the best memory for a quantum computer. On to <a href="from-ocean-waves-to-qubits.html">Part 10</a>.''', None)]
problems = [
 ('Spiral plate', 'How much must a glass plate (n = 1.5) rise in one turn for ℓ = 1 at 600 nm?', 'λ/(n − 1) = 1,200 nm.'),
 ('Angular momentum', 'A beam with ℓ = 3 and 10¹⁸ photons per second is completely absorbed. How large is the torque?', '3 × 1.05 × 10⁻³⁴ × 10¹⁸ = 3 × 10⁻¹⁶ N m.'),
 ('Fork', 'In the interference pattern two additional lines begin in the middle. What is ℓ?', '2 in size. The direction of the fork gives the sign.'),
 ('Balance', 'In a picture there are 40 plus and 38 minus points. Ten pairs vanish, and one minus wanders out at the edge. What is the sum?', 'Before: 2. The pairs change nothing. Afterwards 30 − 27 = 3.'),
 ('Density', 'A skyrmion every 30 nm on tracks 60 nm apart: how many bits per square centimetre?', '(10⁷/30) × (10⁷/60) = 5.6 × 10¹⁰.'),
 ('Keeping data', 'The waiting time grows as e^(E/kT) with an attempt time of 10⁻⁹ s. What E/kT is needed for ten years (3 × 10⁸ s)?', 'ln(3 × 10¹⁷) = 40.')]
openq = [('How small can a skyrmion be at room temperature?', 'Below ten nanometres they become short-lived in most materials.'), ('Do knots in light survive?', 'In turbulent air the threads are torn apart. How well the knot itself serves as a message is being tested.'), ('Are there hopfions in magnets?', 'There is first evidence. Seeing a knot inside a solid is difficult.')]
tryit = [('Speckle.', 'Shine a laser pointer on a white wall and move your head. Do the grains move with you or against you? (Never look into the beam.)'), ('A whirl of arrows.', 'Cut out 25 paper arrows and lay a skyrmion on the table.'), ('Spiral staircase.', 'Look down a spiral staircase. How many floors do you climb in one turn round the centre? There are some with two interlaced flights.'), ('Search for plus and minus.', 'On a fingerprint look for whorls and triangles. Here too plus and minus occur, even halves.')]
myths = [('Dark places in laser light are shadows.', 'They arise by interference, and some are perfectly dark points with a winding number.'), ('Twisted light travels in a spiral.', 'The wave front is twisted. The beam goes straight on.'), ('Skyrmions are indestructible.', 'They are protected by an energy barrier of finite height.'), ('Skyrmion memories will be on the market next year.', 'Problems of speed, reading and lifetime are unsolved.')]
keys = ['Where a wave is zero, its phase can wind.', 'Twisted light carries angular momentum in whole units.', 'Vortices appear and vanish in pairs of plus and minus.', 'A skyrmion wraps the ball of directions once.', 'The winding makes a skyrmion drift sideways.']
quiz_intro = 'Ten quick questions on whirls.'
people = [
 ('John Nye', '1923–2019<br>England', 'Dislocations in waves (1974)', 'A glacier researcher who found dark threads in waves.'),
 ('Les Allen', '1935–2016<br>United Kingdom', 'Angular momentum of twisted light (1992)', 'With Woerdman’s group in Leiden.'),
 ('Tony Skyrme', '1922–1987<br>England', 'Whirls as particles (1961–62)', 'Thought of protons, and did not live to see the magnets.'),
 ('Christian Pfleiderer', 'Germany', 'Skyrmions in a magnet (2009)', 'Found them with neutrons in Munich.')]
REFS = {
 'nye1974': ref('Nye, J. F. &amp; Berry, M. V.', 1974, 'Dislocations in wave trains', '<em>Proceedings of the Royal Society of London A</em>, 336: 165–190.'),
 'allen1992': ref('Allen, L., Beijersbergen, M. W., Spreeuw, R. J. C. &amp; Woerdman, J. P.', 1992, 'Orbital angular momentum of light and the transformation of Laguerre–Gaussian laser modes', '<em>Physical Review A</em>, 45: 8185–8189.'),
 'muhlbauer2009': ref('Mühlbauer, S. et al.', 2009, 'Skyrmion lattice in a chiral magnet', '<em>Science</em>, 323: 915–919.'),
 'yu2010': ref('Yu, X. Z. et al.', 2010, 'Real-space observation of a two-dimensional skyrmion crystal', '<em>Nature</em>, 465: 901–904.')}
glossary = [
 G('Optical vortex', 'A point of complete darkness in a light field round which the phase winds by a whole number of cycles.', 'optical vortices'),
 G('Skyrmion', 'A small whirl of arrows, for example in a magnet, in which every direction of space occurs once.', 'skyrmions')]
