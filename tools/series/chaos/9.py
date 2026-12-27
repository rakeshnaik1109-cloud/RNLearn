title = 'Chaos in the Heavens'
summary = 'The sky was the model of all order. Yet three bodies are enough for chaos, a moon of Saturn tumbles, and nobody can say where the Earth will stand in 100 million years.'
stand = 'Two bodies in space draw ellipses for all eternity. Add a third, and the neatest problem in physics becomes one that has cost great minds their sleep.'
tags = ['chaos', 'astronomy', 'solar system', 'mechanics']
glance = (
 'why three bodies are so much harder than two, how islands of order survive in a sea of chaos, which moon has no fixed day, and how stable our solar system really is.',
 'Parts 6 and 7, for growing errors and Poincaré sections.',
 'four interactive figures: three bodies, islands in the chaotic sea, the tumbling moon Hyperion, and the clock of the planets, plus six worked problems.')
sections = [
 ('A Question for Newton', '''
Isaac Newton solved the problem of <strong>two</strong> bodies: one orbits the other in an ellipse, for ever. But the solar system has more. Jupiter pulls at Saturn, Venus at the Earth, everything at everything. These pulls are tiny, but they never stop. Do they cancel out in the long run, or do they add up?

Newton himself was doubtful. In his <em>Opticks</em> he wrote that the irregularities would probably grow until the system needed a reformation, by its maker’s hand. Leibniz made fun of this: a poor watchmaker, whose clock had to be wound and repaired.

A century later Laplace and Lagrange seemed to have settled the matter. As far as they calculated, the shapes of the orbits only sway to and fro. The solar system was a clockwork that needs no repair. When Laplace imagined his all-knowing mind (Part 1), it was astronomy he had in view. But their calculation left out small terms. Whether these mattered was the question behind the Swedish king’s prize, and Poincaré’s answer was: that cannot be ruled out.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Newton’s doubts to simulated collisions, 1704 to 2009.', 'The points are in order but not to scale.')),
 ('Three Is a Crowd', '''
For three bodies there is no general formula in which one could insert the time and read off the places. This does not mean that one knows nothing. There are beautiful <strong>special</strong> cases. Lagrange found in 1772 that three bodies at the corners of an equilateral triangle can circle together. And in 1993 Cristopher Moore discovered on the computer that three equal bodies can chase one another along a <strong>figure eight</strong>. Alain Chenciner and Richard Montgomery proved it in 2000. [[chenciner2000]]

The eight is even stable: disturb it a little, and the bodies stay near it. Lagrange’s triangle with three equal masses, on the other hand, is a pencil on its tip. The smallest disturbance grows, the triangle breaks up, and a wild dance begins. As a rule it ends with one of the three being <strong>thrown out</strong>, while the other two remain as a close pair.

That happens in the sky all the time. Many double stars were probably once triples. And space probes make use of it. Those who know the unstable paths can travel between the planets with very little fuel, by letting themselves be tipped over at the right place.''', ('three', 'Three bodies.', 'Choose a start and let time run. The pale copies begin with a difference of one ten-thousandth.')),
 ('Islands in the Sea', '''
How can order and chaos exist side by side? In the 1950s Andrey Kolmogorov saw the answer, and Vladimir Arnold and Jürgen Moser completed the proof. [[kolmogorov1954]] Imagine an orderly system in which nothing is lost, and disturb it a little. Poincaré had feared that everything would now break. But <strong>most</strong> motions survive, only slightly bent. What decides is their rhythm. If two rhythms are in a simple ratio such as 1 to 2 or 2 to 3, the pushes add up, and it is there that the order tears first. If the ratio is very “irrational”, they cancel out.

A small rule shows it all, the <strong>standard map</strong>, which Boris Chirikov studied in Novosibirsk. [[chirikov1979]] It describes a rotor that receives a kick at regular intervals. With weak kicks one sees smooth lines from edge to edge. With stronger ones chains of <strong>islands</strong> appear and between them grey sand: chaos. The last line that runs all the way across breaks at a kick strength of about <strong>0.97</strong>. Its ratio is the golden mean, the most irrational number of all. Then the sea is open, and a path can wander anywhere.

There is no attractor here, no dust of layers, because nothing is lost. There is something no less strange: islands with islands around them, and these with islands again, without end.''', ('islands', 'Islands in the sea.', 'Turn up the kicks. Each colour is one start, followed for several hundred kicks.')),
 ('The Moon Without a Day', '''
Our Moon always shows us the same face. It turns on its axis exactly once per orbit, held fast by the tides. Almost all large moons do the same. One of Saturn’s is an exception: <strong>Hyperion</strong>.

Hyperion is shaped like a potato, about 360 kilometres long and only 200 thick, and its orbit is markedly elongated. In 1984 Jack Wisdom, Stanton Peale and François Mignard calculated what follows from this. [[wisdom1984]] The shape gives Saturn a lever, and the changing distance pulls it now more, now less strongly. The regular rotations, which with a rounder moon lie far apart, overlap here. Where they overlap there is <strong>chaos</strong>. Hyperion does not turn, it tumbles. It has no fixed day and no fixed pole. Photographs from space probes and measurements of its brightness fit in with this.

The matter is not closed, though. New calculations in 2024 examined the motion in all three directions. According to these Hyperion need not tumble the whole time but may <strong>switch</strong> between wild phases and fairly calm ones. [[goldberg2024]] For anyone who wanted to live there, the calendar would be the hardest part.''', ('tumble', 'How does a moon turn?', 'Each point: one passage at the point closest to the planet. Make the moon more and more elongated.')),
 ('Gaps and Escapes', '''
Between Mars and Jupiter circle over a million asteroids. But at certain distances there are <strong>gaps</strong>, as if swept clean. Daniel Kirkwood noticed them in the nineteenth century. They lie where an asteroid would go round exactly three times for each orbit of Jupiter, or five times for two. The simple ratios again!

For a long time it was unclear why these places should be empty. In 1983 Wisdom showed that in the gap at 3 to 1 the orbits are chaotic. [[wisdom1983]] For a hundred thousand years they may look harmless. Then the ellipse suddenly stretches, the asteroid crosses the path of Mars or even of the Earth, and is thrown out. Some of the <strong>meteorites</strong> in our museums came to us by this chaotic side road.

Chaos can also hit a planet’s tilt. The axis of Mars sways chaotically over millions of years between nearly upright and strongly tilted. The Earth’s stays between about 22 and 24.5 degrees. Jacques Laskar’s calculations say that without the pull of our large <strong>Moon</strong> it could sway far more. [[laskar1993]] Perhaps we owe our mild seasons to it.''', None),
 ('How Stable Is the Solar System?', '''
In 1989 Laskar followed the eight planets over 200 million years with averaged equations. [[laskar1989]] The result: the inner solar system is <strong>chaotic</strong>. The Lyapunov time is about 5 million years. Gerald Sussman and Jack Wisdom confirmed it a little later with a computer they had built for the purpose. [[sussman1992]]

What does this mean? An error of 15 metres in the Earth’s position today grows to 150 metres in 10 million years. That is nothing. But after 100 million years it has become <strong>150 million kilometres</strong>, as much as the distance from the Sun. The Earth will still circle at about the same distance. But <strong>where</strong> on its orbit it stands, whether it is summer or winter, nobody can say. In the past the same limit holds: about 50 to 60 million years back, orbits can be used as a clock for rock layers, not further.

And in the really long run? In 2009 Laskar and Mickaël Gastineau calculated 2,501 futures over 5 billion years. The starts differed by less than a millimetre. In about <strong>one per cent</strong> of them Mercury’s orbit becomes so elongated that it may collide with Venus or fall into the Sun. In one, even the Earth is hit. [[laskar2009]] So the answer to the king’s question is: very probably stable, for as long as the Sun lives. But not certainly.''', ('clock', 'The clock runs out.', 'How does an error in the Earth’s place grow? Choose the first error and the time.')),
 ('Laplace’s Mind, Revisited', '''
We began this series with a mind that foresees everything, and with the sky as its best witness. The witness has changed his statement. The planets too are chaotic. We just live so briefly that we do not notice it. A clockwork is a chaos seen for too short a time.

But the opposite is true as well. In all this uncertainty there are islands: orbits that remain, rhythms that hold. We could not exist without them. The solar system is four and a half billion years old, and what we see is what has been <strong>left over</strong> after the unstable things had flown away.

Three questions remain. If we cannot conquer chaos, can we perhaps live with it, use it, even steer it? The answer is a surprising yes, and it will be the end of our journey.''', None)]
problems = [
 ('Growing error', 'An error grows tenfold every 10 million years. How large does 1 centimetre become in 100 million years?', '10^10 times as large: 100,000 kilometres, about a quarter of the distance to the Moon.'),
 ('Lyapunov time', 'Tenfold in 10 million years: what Lyapunov time does that correspond to?', '10/ln 10 = 4.3 million years, in keeping with the round figure of 5.'),
 ('A gap', 'Jupiter takes 11.86 years for an orbit at 5.20 times the Earth’s distance. At what distance would an asteroid go round three times as often?', 'Kepler: 5.20/3^(2/3) = 5.20/2.08 = 2.50 times the Earth’s distance. That is where the gap lies.'),
 ('Two bodies', 'Why is there no chaos with two bodies?', 'Energy, momentum and angular momentum are preserved. They bind the motion so firmly that only one closed ellipse remains.'),
 ('One per cent', '2,501 calculations, about 1 % with an unstable Mercury. How many is that, and how uncertain is this number by chance alone?', 'About 25, give or take √25 = 5. So between 0.8 and 1.2 %.'),
 ('The golden mean', 'Approximate 1.618… by fractions 2/1, 3/2, 5/3, 8/5, 13/8. How large is the error times the square of the denominator?', '0.38, 0.47, 0.44, 0.46, 0.45. It never becomes small. No number is harder to approximate by fractions.')]
openq = [('Other planetary systems.', 'Many known systems are packed more tightly than ours. How many are on the verge of breaking up?'), ('Hyperion’s day.', 'Which of its phases do we happen to be seeing? Only a longer visit by a space probe could tell.'), ('Slow leaks.', 'In systems with many bodies, paths can creep between the islands, extremely slowly. How important is this in nature?')]
tryit = [('A push for the eight.', 'In Figure 3, compare the pale copies for the eight and for the triangle.'), ('The last bridge.', 'In Figure 4, look near 0.97 for the last line that runs from left to right.'), ('Make a potato.', 'In Figure 5, start with a round moon and make it longer until the chaotic sea appears.'), ('Date the dinosaurs.', 'In Figure 6, set the time to 66 million years. How well do we know where the Earth was then?')]
myths = [('The planets move like clockwork.', 'Only for a few tens of millions of years. Then errors take over.'), ('Chaotic means that the planets will soon fly apart.', 'The orbits stay nearly the same for a very long time. What is lost is the position on them.'), ('The three-body problem is unsolved because nobody was clever enough.', 'It is chaotic. A simple formula for all cases cannot exist.'), ('Every moon always shows its planet the same face.', 'Hyperion does not.')]
keys = ['Three bodies are enough for chaos, but there are also stable patterns such as the figure eight.', 'Without friction, islands of order and a chaotic sea live side by side. Simple ratios are the first to break.', 'Saturn’s moon Hyperion tumbles, because it is long and its orbit is elongated.', 'The inner planets are chaotic, with a Lyapunov time of about 5 million years.', 'In about one per cent of all calculated futures Mercury becomes unstable within 5 billion years.']
quiz_intro = 'Ten quick questions on planets and moons.'
people = [
 ('Andrey Kolmogorov', '1903–1987<br>Russia', 'Order that survives (1954)', 'Also put probability on a firm footing.'),
 ('Boris Chirikov', '1928–2008<br>Russia', 'When islands overlap (1959, 1979)', 'Gave a simple rule of thumb for the onset of chaos.'),
 ('Jack Wisdom', 'United States', 'Hyperion and the gaps among the asteroids (1983–1984)', 'Showed that chaos has shaped the solar system we see.'),
 ('Jacques Laskar', 'France', 'The chaotic solar system (1989, 2009)', 'Calculated thousands of futures of the planets.')]
REFS = {
 'kolmogorov1954': ref('Kolmogorov, A. N.', 1954, 'On the conservation of conditionally periodic motions under small perturbation of the Hamiltonian', '<em>Doklady Akademii Nauk SSSR</em>, 98: 527–530 (in Russian).'),
 'chirikov1979': ref('Chirikov, B. V.', 1979, 'A universal instability of many-dimensional oscillator systems', '<em>Physics Reports</em>, 52: 263–379.'),
 'wisdom1983': ref('Wisdom, J.', 1983, 'Chaotic behavior and the origin of the 3/1 Kirkwood gap', '<em>Icarus</em>, 56: 51–74.'),
 'wisdom1984': ref('Wisdom, J., Peale, S. J. &amp; Mignard, F.', 1984, 'The chaotic rotation of Hyperion', '<em>Icarus</em>, 58: 137–152.'),
 'laskar1989': ref('Laskar, J.', 1989, 'A numerical experiment on the chaotic behaviour of the Solar System', '<em>Nature</em>, 338: 237–238.'),
 'sussman1992': ref('Sussman, G. J. &amp; Wisdom, J.', 1992, 'Chaotic evolution of the solar system', '<em>Science</em>, 257: 56–62.'),
 'laskar1993': ref('Laskar, J., Joutel, F. &amp; Robutel, P.', 1993, 'Stabilization of the Earth’s obliquity by the Moon', '<em>Nature</em>, 361: 615–617.'),
 'chenciner2000': ref('Chenciner, A. &amp; Montgomery, R.', 2000, 'A remarkable periodic solution of the three-body problem in the case of equal masses', '<em>Annals of Mathematics</em>, 152: 881–901. arXiv:math/0011268.'),
 'laskar2009': ref('Laskar, J. &amp; Gastineau, M.', 2009, 'Existence of collisional trajectories of Mercury, Mars and Venus with the Earth', '<em>Nature</em>, 459: 817–819.'),
 'goldberg2024': ref('Goldberg, M. &amp; Batygin, K.', 2024, 'Nutation-orbit resonances: the origin of the chaotic rotation of Hyperion and the barrel instability', '<em>Icarus</em>, 413. arXiv:2410.19518.')}
glossary = [
 G('Three-body problem', 'The question of how three bodies move that attract one another. In general the motion is chaotic, and there is no simple formula for it.', 'three-body problems'),
 G('KAM theorem', 'The statement by Kolmogorov, Arnold and Moser that most regular motions of a frictionless system survive a small disturbance.'),
 G('Standard map', 'A simple rule for a rotor that is kicked at regular intervals. It shows islands of order in a chaotic sea.')]
