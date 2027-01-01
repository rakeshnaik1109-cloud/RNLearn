title = 'Let the Computer Draw'
summary = 'Tell the computer what the light is to do, and it draws a shape no person would have thought of. How inverse design works, why it is so fast, and where it gets stuck.'
stand = 'The pattern looks like a map of islands drawn by a child. It is two thousandths of a millimetre wide and sorts two colours better than anything designed by hand at that size.'
tags = ['metamaterials', 'inverse design', 'optimisation', 'simulation', 'photonics']
glance = (
 'how to turn a wish into a shape, why the computer climbs hills, how two calculations give a million answers, and what has to be done so that the result can be built.',
 'None of the earlier parts is strictly needed. Part 5 helps.',
 'four interactive figures: a landscape with many summits, a stack of layers that improves itself, a comparison of computing time and a pattern made fit for the factory, plus six worked problems.')
sections = [
 ('Backwards', '''
So far we have gone <strong>forwards</strong>: think of a shape, calculate what it does, improve it. For lenses and rings there are good rules. But what about a part that sends green light to the left and red light to the right, on two micrometres? There is no rule for that.

<strong>Inverse design</strong> reverses the question. You write down the <strong>wish</strong> as a number: for instance how much green arrives on the left plus how much red on the right. Then you allow the computer to put glass or air at <strong>every point</strong> of a small area. And you let it search.

That means thousands of points. With only 100 points that can be full or empty there are 2¹⁰⁰ patterns, more than a computer could ever try. Without a clever idea it would be hopeless.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From bridges to light.', 'The points are in order but not to scale.')),
 ('Climbing in the Fog', '''
Imagine the wish as a <strong>landscape</strong>. Every possible shape is a place, and its height says how good it is. You stand somewhere in thick fog and want to go up. What do you do? You feel with your foot where it rises most steeply, and take a <strong>step</strong> in this direction. Then again.

This is how <strong>gradient ascent</strong> works. It is quick. But it always ends at the <strong>nearest</strong> summit, and this need not be the highest. Who starts somewhere else ends up somewhere else.

With light the landscapes are full of such side summits, because waves interfere: a little thicker is worse, still thicker is better again. So one starts <strong>many times</strong> from random places and takes the best. Or one blurs the landscape at first and sharpens it slowly.''', ('climb', 'Start and arrive.', 'Choose a starting place and climb. Then let many climb.')),
 ('A Mirror Designs Itself', '''
Let us watch it with something simple: twelve thin layers of two kinds of glass in turn. The wish is a curve: which colours are to be reflected and which to pass through. The computer may change only the twelve <strong>thicknesses</strong>.

At the start they are random, and the curve is a muddle. Step by step it approaches the wish. Some layers become thick, others almost disappear. In the end the filter works, though nobody could say <strong>why</strong> precisely these thicknesses.

Filters for cameras, fluorescence microscopes and telescopes have been calculated in this way for decades, with up to hundreds of layers. It is the oldest inverse design in optics.''', ('stack', 'Twelve layers and a wish.', 'Choose a wish and run the steps.')),
 ('Two Calculations for a Million Answers', '''
To find out in which direction it goes up, one would have to change <strong>every</strong> point a little and calculate each time. With a million points that is a million simulations per step. Each may take minutes.

There is a way round it that seems like magic: the <strong>adjoint method</strong>. Calculate once how the light goes from the source to the target. Then calculate once <strong>backwards</strong>, as if the target were the source. Multiply the two fields at every point. Done: you know for <strong>all</strong> points at once whether more glass there would help. Two calculations, no matter how many points.

The trick rests on a symmetry: if A acts on B, B acts on A in the same way. It was used earlier for bridges and aircraft wings. And the training of neural networks uses the same mathematics, where it is called <strong>backpropagation</strong>. [[molesky2018]]''', ('cost', 'How long does it take?', 'Change the number of points and the time per simulation.')),
 ('Fit for the Factory', '''
The computer does not know what can be built. It likes to use <strong>half</strong> glass, tiny islands and hair-thin bridges. So it has to be taught manners.

First the pattern is <strong>smoothed</strong>, so that nothing is finer than the machine can write. Then it is <strong>sharpened</strong>, step by step, until only glass and air are left. And one demands that it still works if everything turns out a little too thick or too thin. Ole Sigmund and Jakob Jensen in Denmark carried over these methods from mechanics to optics. [[jensen2011]]

In 2015 Alexander Piggott, Jelena Vučković and colleagues at Stanford built a splitter for two infrared colours in silicon, 2.8 by 2.8 micrometres in size. [[piggott2015]] Ordinary ones are tens of times larger.''', ('fab', 'From fog to islands.', 'Smooth, then sharpen, then test errors of manufacture.')),
 ('What the Machine Cannot Do', '''
Inverse design has made small things possible. But some of its charm fades on closer inspection. One does not <strong>understand</strong> the result, so one learns little from it. It is only as good as the wish: what has been forgotten in it will be missing. And it cannot get round the <strong>limits</strong> of physics. If Part 7 says that a thin layer is not enough, no computer finds one.

For some years neural networks have been used as well, which guess shapes at once. They are quick, but only within what they have seen.

So the best results are often made together: people set the frame, machines fill it in.

All this also works for waves that have nothing to do with light. For the last part we leave optics. On to <a href="sound-heat-and-earthquakes.html">Part 10</a>.''', None)]
problems = [
 ('Patterns', 'How many patterns are possible with 10 × 10 points, each glass or air?', '2¹⁰⁰ = 1.3 × 10³⁰.'),
 ('Trying everything', 'A computer checks a billion patterns per second. How long does that take?', '1.3 × 10²¹ s, about 40 trillion years.'),
 ('Gradient by hand', 'A design has 10,000 points, a simulation takes 1 minute. How long does one step take if each point is tried singly?', '10,001 minutes, about 7 days.'),
 ('Adjoint', 'And with the adjoint method, for 200 steps?', '2 × 200 = 400 minutes, under 7 hours in total.'),
 ('Many starts', 'One in ten starts finds the best summit. How many are needed to find it with 95% certainty?', '0.9ⁿ = 0.05: n = 29.'),
 ('Error budget', 'Lines of 100 nm turn out up to 10 nm too narrow. What share is that?', '10%. A design that is not prepared for it can lose much of its effect.')]
openq = [('How do you know how far from the best you are?', 'For some tasks mathematicians can now prove upper bounds. For many a gap between bound and design remains.'), ('Can one learn principles from the odd shapes?', 'Sometimes: one finds hidden gratings or lenses in them. Mostly it remains a mystery.'), ('What happens with very large components?', 'Simulating a lens of a centimetre exactly is beyond any computer. One works with pieces.')]
tryit = [('Hot and cold.', 'Look for something in the room with a partner who says only “warmer” or “colder”. That is ascent without a gradient.'), ('Two summits.', 'Look for a place on a map from which, always climbing most steeply, you do not reach the highest mountain.'), ('The wish.', 'Formulate a good wish for a cup. What does a computer build if you forget the handle?'), ('Calculate.', 'In Python there are free programs for inverse design with light. Look for one and run its example.')]
myths = [('The computer invents things on its own.', 'It climbs where the wish formulated by people points.'), ('It always finds the best solution.', 'It finds a good one near the start.'), ('Inverse design needs neural networks.', 'The classical method manages without.'), ('The strange shapes are art.', 'Every bay has a purpose, even if nobody can name it.')]
keys = ['Inverse design starts from the wish and looks for the shape.', 'Gradient ascent is quick but ends at the nearest summit.', 'The adjoint method needs two calculations, however many points there are.', 'Patterns have to be smoothed and sharpened to be built.', 'The limits of physics hold for computers too.']
quiz_intro = 'Ten quick questions on drawing computers.'
people = [
 ('Ole Sigmund', 'Denmark', 'Topology optimisation (from the 1990s)', 'Came from mechanics, and published a famous program of 99 lines.'),
 ('Martin Bendsøe', 'Denmark', 'Topology optimisation (1988)', 'With Noboru Kikuchi, first for light and stiff components.'),
 ('Jelena Vučković', 'Serbia, United States', 'Inverse design on chips (2015)', 'The group at Stanford has built many such parts.'),
 ('Alexander Piggott', 'United States', 'The colour splitter (2015)', 'Made the design as a doctoral student.')]
REFS = {
 'jensen2011': ref('Jensen, J. S. &amp; Sigmund, O.', 2011, 'Topology optimization for nano-photonics', '<em>Laser &amp; Photonics Reviews</em>, 5: 308–321.'),
 'piggott2015': ref('Piggott, A. Y. et al.', 2015, 'Inverse design and demonstration of a compact and broadband on-chip wavelength demultiplexer', '<em>Nature Photonics</em>, 9: 374–377.'),
 'molesky2018': ref('Molesky, S. et al.', 2018, 'Inverse design in nanophotonics', '<em>Nature Photonics</em>, 12: 659–670.')}
glossary = [
 G('Inverse design', 'A method in which one states the wanted function and a computer looks for the shape.'),
 G('Adjoint method', 'A calculation trick that gives the influence of all points of a design from two simulations.'),
 G('Topology optimisation', 'A search for the best distribution of material in a given space.')]
