title = 'A Chain with Two Ends'
summary = 'Weak link, strong link, weak link: the simplest topological material is a row of atoms in pairs. At its ends sit states that no disorder can remove. Built by now from light, sound and single atoms.'
stand = 'Hold hands in a row, in pairs. If everybody has a partner, nothing happens. But if you pair up the other way round, somebody is left over at each end.'
tags = ['topology', 'quantum physics', 'polymers', 'waves', 'topological physics']
glance = (
 'how a chain of pairs gets states at its ends, how to read that off a winding number, what the protection really covers, and how a slowly changing chain moves exactly one particle per cycle.',
 'Parts 1 and 2.',
 'four interactive figures: a chain with its levels, a loop round the origin, a test with disorder and a pump, plus six worked problems.')
sections = [
 ('Plastic That Conducts', '''
Polyacetylene is a simple plastic: a long chain of carbon atoms, each with one hydrogen. Between the carbons single and double bonds <strong>alternate</strong>. In the 1970s Hideki Shirakawa, Alan MacDiarmid and Alan Heeger found out how to make it conduct electricity like a metal. Nobel Prize 2000.

How does charge move in it? In 1979 Wu-Pei Su, Robert Schrieffer and Heeger looked at a fault in the chain: a place at which the order of single and double bonds is <strong>reversed</strong>. [[su1979]] There, they calculated, sits an electron state exactly in the <strong>middle</strong> of the energy gap. It can wander, and it carries the current.

They were thinking of plastics. Today their model, called <strong>SSH</strong> after the initials, is the first exercise in any course on topological matter. It shows everything that matters, on one line.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a plastic to a teaching model.', 'The points are in order but not to scale.')),
 ('Somebody Is Left Over', '''
Take atoms in pairs, A and B. Inside a pair the link has strength <em>v</em>, between the pairs <em>w</em>. An electron can hop along the links.

If <em>v</em> is larger, the partners of each pair belong together. All levels lie in two bands, with a <strong>gap</strong> in between. An insulator.

If <em>w</em> is larger, B holds on to the A of the <strong>next</strong> pair. In the interior it looks the same: two bands, a gap. But the first A and the last B have <strong>nobody</strong>. Each has a level exactly at zero, in the middle of the gap. And the states sit at the <strong>ends</strong> and fade away inward.

Both chains consist of the same atoms. Inside they cannot be told apart by their energies. And yet one cannot be turned into the other without closing the gap, at <em>v</em> = <em>w</em>. Just as in Part 1 one cannot change the number of holes without a tear.''', ('chain', 'Levels of a chain.', 'Change the two links and choose a state.')),
 ('A Loop Round the Origin', '''
Where is the whole number? Electrons in a chain are waves. For each wavelength there is a <strong>little arrow</strong> in a plane that says how A and B swing relative to each other. If the wavelength runs through all possible values, the tip of the arrow draws a <strong>circle</strong>: centre <em>v</em>, radius <em>w</em>.

Now it is only a question of whether the circle goes <strong>round the origin</strong>. If <em>w</em> &gt; <em>v</em>, yes: winding number 1. If <em>w</em> &lt; <em>v</em>, no: 0. At equality the circle passes through the origin. There the arrow has no length, and the gap is zero.

The origin is the post from <a href="coffee-cups-and-doughnuts.html">Part 1</a>, and the circle the lead. And the winding number of the interior says how many states sit at each end: this is the <strong>bulk–boundary correspondence</strong> in its simplest form.''', ('loop', 'The lead and the post.', 'Change the links and watch circle and bands.')),
 ('What Is Protected, and Against What?', '''
“Topologically protected” sounds like “indestructible”. It is not. It has to be said <strong>against what</strong>.

Make all links a little different at random. The end states stay, and their energy remains exactly <strong>zero</strong>. The reason is a symmetry: A is only linked to B, never to A. Therefore all levels come in pairs, +E and −E. A single state at the end has no partner, so it must lie at zero.

Now shift the atoms <strong>themselves</strong> up and down in energy at random. That breaks the symmetry. The state is still at the end, but its energy wanders off.

So every kind of protection has a <strong>price tag</strong>: as long as this symmetry holds and the gap stays open. Serious articles always say which one is meant.''', ('dirt', 'Two kinds of disorder.', 'Turn up one or the other and try several chains.')),
 ('Thouless’s Pump', '''
Now let the chain change <strong>slowly with time</strong>: first A lower than B, then the strong links change places, then B lower than A, then back again. After one cycle the chain is as it was. But every electron has moved on by exactly <strong>one pair</strong>.

David Thouless predicted this in 1983. [[thouless1983]] The number of electrons transported per cycle is a whole number, even if the cycle is run through unevenly or the chain is a little dirty. Time plays the part of a <strong>second dimension</strong>, and so the one-dimensional chain becomes a cousin of the quantum Hall effect.

In 2016 two groups, in Munich and in Kyoto, built the pump from ultracold atoms in a lattice of light. [[lohse2016]] An Archimedes’ screw for quantum particles.''', ('pump', 'A cycle that carries.', 'Run through the cycle and follow the states.')),
 ('From Line to Plane', '''
The model has long left chemistry behind. It has been built from coupled glass fibres, from microwave boxes, from pendulums and from LEGO-like acoustic tubes. Everywhere the same happens: alternate the couplings, and something lives at the end.

The ends of a chain are points. Nothing can flow there. But if one builds up a <strong>plane</strong>, the edge is a line, and something can run along it. What is the whole number then? The circle round the origin is not enough any more. We need a ball, or rather a doughnut that is wrapped round a ball. On to <a href="the-number-that-cannot-change.html">Part 5</a>.''', None)]
problems = [
 ('The gap', 'How large is the energy gap if v = 1 and w = 1.5?', '2 × |w − v| = 1.'),
 ('Top and bottom', 'Between which energies do the bands of this chain lie?', 'Between 0.5 and 2.5 and between −2.5 and −0.5.'),
 ('Fading away', 'The end state falls by the factor v/w from pair to pair. What is its strength on the fourth A if v/w = 0.5?', '0.5³ = 1/8 of the first. The probability is 1/64.'),
 ('Which end?', 'A chain begins with the weak link. Is there a state at this end?', 'Yes. The first atom is hardly bound.'),
 ('Odd chain', 'A chain has 11 atoms. How many zero states are there?', 'Always at least one: 6 A and 5 B, so one A has no partner. It sits at the end with the weak link.'),
 ('The pump', 'A cycle takes 0.02 seconds and moves one electron. How large is the current?', '1.6 × 10⁻¹⁹ C × 50/s = 8 × 10⁻¹⁸ A.')]
openq = [('What happens if the particles influence one another?', 'Then the simple table of phases changes. In one dimension it is known in full, in higher ones not.'), ('How fast may a pump run?', 'Too fast, and it slips. How to run it quickly and still exactly is being researched.'), ('What is it good for?', 'Edge states with sharply defined energies are being tried as lasers, filters and quantum memories.')]
tryit = [('With people.', 'Eight people in a row, pairs hold hands tightly, between the pairs only a finger. Then the other way round. Who is free?'), ('Pendulums.', 'Hang ten equal pendulums in a row and join them alternately with soft and hard springs or rubber bands. Nudge the first one.'), ('Calculate.', 'Put the chain as a matrix into a spreadsheet or Python and find its eigenvalues.'), ('Join two chains.', 'What happens if you put a chain of one kind next to one of the other? Draw the links.')]
myths = [('Topological states cannot be destroyed.', 'They are protected as long as the symmetry holds and the gap is open.'), ('The two chains consist of different materials.', 'They differ only in where they begin and end.'), ('It only works with electrons.', 'It works with every kind of wave.'), ('The end state is an impurity.', 'The chain has no impurity. The interior demands the state.')]
keys = ['Alternating links open a gap.', 'If the chain begins with the weak link, states sit at its ends.', 'The winding number of the interior counts them.', 'Protection holds only for certain kinds of disorder.', 'A slow cycle moves a whole number of particles.']
quiz_intro = 'Ten quick questions on the chain.'
people = [
 ('Hideki Shirakawa', 'Japan', 'Films of polyacetylene (1970s)', 'A mix-up with a thousandfold amount of catalyst is said to have helped. Nobel Prize 2000.'),
 ('Alan Heeger', 'United States', 'Conducting plastics, the chain model (1979)', 'Physicist who won the Nobel Prize in Chemistry.'),
 ('Robert Schrieffer', '1931–2019<br>United States', 'The chain model (1979)', 'Already had a Nobel Prize, for superconductivity.'),
 ('Wu-Pei Su', 'Taiwan, United States', 'The chain model (1979)', 'Was a doctoral student at the time. The first S in SSH.')]
REFS = {
 'su1979': ref('Su, W. P., Schrieffer, J. R. &amp; Heeger, A. J.', 1979, 'Solitons in polyacetylene', '<em>Physical Review Letters</em>, 42: 1698–1701.'),
 'thouless1983': ref('Thouless, D. J.', 1983, 'Quantization of particle transport', '<em>Physical Review B</em>, 27: 6083–6087.'),
 'lohse2016': ref('Lohse, M., Schweizer, C., Zilberberg, O., Aidelsburger, M. &amp; Bloch, I.', 2016, 'A Thouless quantum pump with ultracold bosonic atoms in an optical superlattice', '<em>Nature Physics</em>, 12: 350–354.')}
glossary = [
 G('SSH model', 'A chain with alternating weak and strong links, the simplest model of a topological material. Named after Su, Schrieffer and Heeger.', 'Su–Schrieffer–Heeger model'),
 G('Thouless pump', 'A slow cycle that moves a whole number of particles through a system each time.'),
 G('Zero mode', 'A state exactly in the middle of an energy gap, often bound to an end or a defect.', 'zero modes')]
