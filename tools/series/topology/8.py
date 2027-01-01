title = 'Topological Lasers'
summary = 'Put gain into an edge where light cannot stop, and many small lasers act as one. What these lasers have shown since 2017, and which promises still have to be kept.'
stand = 'A hundred small lasers side by side are not a big one. Each hums its own tune. What if light ran round through all of them and could not stop anywhere?'
tags = ['topology', 'lasers', 'photonics', 'semiconductors', 'topological physics']
glance = (
 'what a laser needs, how a state at the end of a chain wins against all others, why light running round an edge brings order, and what the critics say.',
 'Parts 4 and 7.',
 'four interactive figures: a threshold, a chain that lases at its end, a ring with uneven members and a fight between two directions, plus six worked problems.')
sections = [
 ('Many Small Ones Do Not Make a Big One', '''
Semiconductor lasers are tiny, cheap and efficient. But a single one cannot deliver much power: the light would destroy its own exit. One would like to couple many, a hundred or a thousand, into a single strong, clean beam.

That is difficult. No two are quite alike. Each has its own favourite colour, and their light waves get out of step. If one couples them strongly, they form common patterns called <strong>supermodes</strong>, and several of them lase at once, or only a few corners light up. This is a problem as old as the semiconductor laser.

The edge states of <a href="light-that-cannot-turn-back.html">Part 7</a> would be just the thing: a wave that <strong>must</strong> pass through all places at the edge, past every flaw, without getting stuck. Add gain, and it should draw on them all.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a chain to an area.', 'The points are in order but not to scale.')),
 ('The Threshold', '''
A laser needs two things: a material that <strong>amplifies</strong> light, and a space in which light goes round and round and passes it again and again. Some is lost on each round. As long as the gain is smaller than the loss, there is only a faint glow. At the <strong>threshold</strong> the gain catches up. From there on, all additional energy goes into one common wave.

The gain is then used up by the light itself: it <strong>saturates</strong>. So the modes compete. Whoever reaches the threshold first takes the food away from the others.

That is the important point for what follows. Which mode wins is decided by two numbers: how well it <strong>overlaps</strong> with the pumped places, and how <strong>little</strong> it loses. Design means giving one mode an advantage in both.''', ('thresh', 'Output and pump.', 'Change the pump and the loss.')),
 ('A Laser at the End of a Chain', '''
Take the chain from <a href="a-chain-with-two-ends.html">Part 4</a>, built from small resonators. Its end state has a special feature: it lives <strong>only on the A places</strong>. All others are spread equally over A and B.

So pump only the A places. The end state then gets the full gain, the others just half. It wins. And since its frequency lies in the middle of the gap, far away from all others, it does so cleanly.

In 2017 Philippe St-Jean and colleagues near Paris saw it with a zigzag chain of tiny pillars of semiconductor. [[stjean2017]] If they spoilt the end, the frequency hardly shifted. Others followed with rings. But: all the light comes from <strong>one end</strong>. For a strong laser that is not enough. One needs an edge, not a point.''', ('ends', 'Who wins?', 'Pump the chain and compare the two ways of pairing.')),
 ('Round the Whole Edge', '''
In 2018 a group of the Technion and the University of Central Florida built an area of 10 × 10 rings of a light-amplifying semiconductor, with the shifted couplers from Part 7. They pumped only the <strong>edge</strong>. The light ran round and lased in <strong>one single mode</strong>. [[bandres2018]]

For comparison they built the same area without the shift. There the light got stuck in places, several modes lased at once, and for the same pump less came out. The efficiency of the topological version was markedly higher. And if they cut in a flaw, the light went round it.

Why does it help? A mode that gets stuck uses only the gain at <strong>its</strong> places. One that runs through all uses it <strong>everywhere</strong>. And the others find nothing left.''', ('around', 'Uneven members of a ring.', 'Change the unevenness and compare the modes.')),
 ('Clockwise or Anticlockwise?', '''
Without a magnet both directions are possible. The laser of 2018 had small S-shaped bridges in its rings that turned light from one direction into the other, so that one prevailed. In 2017 a group in San Diego had used a <strong>magnet</strong>, with a cavity of arbitrary shape on a magnetic garnet. [[bahari2017]] Whether the tiny gap there, a few hundredths of a nanometre, was really enough has been doubted by other researchers.

Generally: if the two directions are coupled by flaws, they fight. If the coupling is weak, chance decides and one wins. If it is strong, a <strong>standing</strong> wave is formed, and the advantage of running round is lost.

It is a good example of how young the field is. The effect is beautiful and has been shown. What it is worth <strong>in comparison</strong> with a well-designed ordinary laser is often not clear.''', ('fight', 'Two directions compete.', 'Change the coupling by flaws and the advantage of one.')),
 ('What Comes of It?', '''
Since then there have been topological lasers with electric current instead of light as a pump, in the far infrared, with vertical emission, and of up to thirty surface-emitting lasers whose light was in step across the whole array. [[dikopoltsev2021]] That is really the goal: many small ones that act as one.

Theoreticians point out that topology protects the <strong>path</strong> of the light, but not automatically its <strong>phase</strong> and stability in time. A laser is nonlinear and open, and for that the neat tables of whole numbers were not made. So new mathematics is being developed.

So far we have looked for whole numbers in the space of <strong>waves</strong>. But one can also find them directly in front of one’s eyes, in the middle of a beam of light, or in a magnet, as a whirl you can take a picture of. On to <a href="vortices-and-skyrmions.html">Part 9</a>.''', None)]
problems = [
 ('Threshold', 'In one round 5% of the light is lost. How much gain per round is needed at the threshold?', '1/0.95 = 1.053, or 5.3%.'),
 ('Advantage', 'The A places amplify with 8 units, every place loses 3. What net gain do the end state and an ordinary mode have?', '8 − 3 = 5 and 4 − 3 = 1.'),
 ('In step', 'Ten equal lasers, each with brightness 1, shine on the same point. How bright is it if they are in step, and if not?', 'In step 10² = 100, otherwise 10 on average.'),
 ('Round the edge', 'How many rings lie at the edge of a 10 × 10 array?', '4 × 9 = 36 of 100.'),
 ('Efficiency', 'A laser has a threshold of 20 mW and above it turns 40% of the additional pump into light. What comes out at 50 mW?', '0.4 × 30 = 12 mW.'),
 ('Gap', 'At 1,550 nm a gap of 42 pm is reported. How large is it as a fraction of the wavelength?', '42 × 10⁻¹²/1.55 × 10⁻⁶ = 0.003%.')]
openq = [('How large can such a laser be?', 'The phase wanders along the edge. Theory predicts a limit to how many lasers stay in step.'), ('Does the topology survive strong light?', 'Strong light changes the refractive index and so the lattice. Sometimes it destroys the protection, sometimes it creates it.'), ('Is it better than what we have?', 'Photonic-crystal lasers already deliver tens of watts in one beam, without any topology. A fair comparison is still to be made.')]
tryit = [('In step.', 'Let ten people clap as they like, then all together. How loud is it from a distance?'), ('Coupled metronomes.', 'Put several metronomes on a board that can roll. After some time they tick together.'), ('Pump the other places.', 'What would happen in Figure 4 if one pumped the B places? Think first, then consider the other end.'), ('Look up the comparison.', 'Look for an article on topological lasers. With what was the laser compared?')]
myths = [('Topological lasers have no threshold.', 'They need gain greater than loss like any other.'), ('Topology makes a laser stable automatically.', 'It protects the path of the light, not necessarily its phase.'), ('They are in use already.', 'So far they are laboratory demonstrations.'), ('The magnet is always needed.', 'Most work without one, but then both directions are possible.')]
keys = ['A laser begins when the gain equals the loss.', 'Modes compete for the same gain.', 'An end state on A places wins if only these are pumped.', 'A mode that runs round the edge uses the gain of all places.', 'Whether this beats good ordinary lasers is open.']
quiz_intro = 'Ten quick questions on lasers with an edge.'
people = [
 ('Demetrios Christodoulides', 'Greece, United States', 'Topological laser (2018)', 'Founded the optics of gain and loss in balance.'),
 ('Mercedeh Khajavikhan', 'Iran, United States', 'Topological laser (2018)', 'Builds lasers smaller than the wavelength.'),
 ('Jacqueline Bloch', 'France', 'Laser in a zigzag chain (2017)', 'Works with light that behaves like a fluid.'),
 ('Boubacar Kanté', 'Mali, United States', 'Laser with a magnet (2017)', 'Showed light running round a cavity of any shape.')]
REFS = {
 'stjean2017': ref('St-Jean, P. et al.', 2017, 'Lasing in topological edge states of a one-dimensional lattice', '<em>Nature Photonics</em>, 11: 651–656.'),
 'bahari2017': ref('Bahari, B. et al.', 2017, 'Nonreciprocal lasing in topological cavities of arbitrary geometries', '<em>Science</em>, 358: 636–640.'),
 'bandres2018': ref('Bandres, M. A. et al.', 2018, 'Topological insulator laser: Experiments', '<em>Science</em>, 359: eaar4005.'),
 'dikopoltsev2021': ref('Dikopoltsev, A. et al.', 2021, 'Topological insulator vertical-cavity laser array', '<em>Science</em>, 373: 1514–1517.')}
glossary = [
 G('Topological laser', 'A laser whose light runs in a topological edge state.', 'topological lasers', 'topological insulator laser'),
 G('Supermode', 'A common pattern of oscillation of several coupled resonators or lasers.', 'supermodes')]
