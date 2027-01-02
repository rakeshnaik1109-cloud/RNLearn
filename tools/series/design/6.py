title = 'Shapes Nobody Would Draw'
summary = 'Give the computer an empty field and let it place glass freely. Out come islands, bays and mazes. How free shapes grow, how they learn to do without half glass, and how a brush tames them.'
stand = 'It looks like a coastline, like mould or like a map of a country that does not exist. In fact it is a lens. A minute earlier it was an evenly grey square.'
tags = ['inverse design', 'topology optimisation', 'photonics', 'simulation', 'optics']
glance = (
 'how free shapes come about, why one needs half glass and then has to get rid of it, what a brush is good for, why each start gives another pattern, and how one piece of glass sorts two colours.',
 '<a href="two-calculations-instead-of-a-million.html">Part 5</a>: the advice from two waves.',
 'four interactive figures with real designs: from grey to sharp, five brushes, six answers to one wish and a splitter for two colours, plus six worked problems.')
sections = [
 ('Not Which Shape, but Where the Stuff Goes', '''
If you ask a designer for a better bracket, they will ask back: round or square, with one hole or two? They choose a <strong>kind of shape</strong> first and improve its measures afterwards. What does not belong to the kind can never come out.

In 1988 Martin Bendsøe and Noboru Kikuchi asked differently. Divide the whole space into small cells. Do not ask for the shape. Ask for each cell: <strong>how much material should be here?</strong> [[bendsoe1988]] The shape then comes out by itself, with as many holes as it needs. This is called <strong>topology optimisation</strong>, because topology is the study of how things hang together and how many holes they have.

For brackets the results look like bones or roots, and that is no coincidence: bones too put material where the load runs.

For light it is the same, except that waves replace forces. With the trick from <a href="two-calculations-instead-of-a-million.html">Part 5</a> each cell costs nothing extra. So let us give the machine freedom, and see what trouble comes with it.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From brackets to chips.', 'The points are in order but not to scale.')),
 ('The Trouble with Half Glass', '''
To follow a slope one needs something that can change <strong>a little</strong>. So one allows each cell any value between air and glass. That works wonderfully. The search flows, and the spot gets brighter.

But at the end one holds a design with many shades of <strong>grey</strong>. Half glass does not exist. One could round: more than half becomes glass, less becomes air. Try it with the slider: of 2.17 times the brightness only 1.39 remains. Each grey cell had a purpose, and rounding has destroyed it.

The remedy is patience. One builds a <strong>sharpener</strong> into the calculation: a curve that pushes each value a little towards 0 or 1. At first it is gentle, so that the search still flows. Then it is turned up, little by little, and the design has time to <strong>adapt</strong>. In the end it is pure glass and air and reaches 2.26, even more than the grey one.

It is like moving into a smaller flat. If you throw things out at random on the last day, you lose what you need. If you get rid of something every week, you notice in time how to manage without it.''', ('grey', 'Sharpen late or early.', 'Turn up the sharpness for both designs.')),
 ('A Brush Against Crumbs', '''
Freedom leads to <strong>crumbs</strong>. A single cell of glass here, a pinhole there. On the computer they help a little. In the factory they fall over, clog or simply do not appear. Every process has a finest line that it can draw.

So one gives the computer a <strong>brush</strong>. Before each calculation every cell is mixed with its neighbours. What is finer than the brush gets blurred and has no effect, and so it is not worth the trouble for the machine to draw it.

A brush of three cells costs nothing at all here. With seven or nine cells the effect gets weaker, because the brush approaches the size of the wave. This is a general rule: details much finer than a <strong>tenth of a wavelength</strong> in the glass hardly matter for light, and details of a quarter matter very much.

Real factories have whole books of rules: the smallest line, the smallest gap, the smallest area. Newer methods keep to such rules from the start, so that every proposal can be built. [[schubert2022]] And one can demand that the design also works if everything turns out a little too thin or too thick. [[wang2011]] More about that in <a href="will-it-survive-the-workshop.html">Part 10</a>.''', ('size', 'Five brushes.', 'Make the brush wider and watch the coast.')),
 ('Six Answers to One Wish', '''
What would a person have done? A physicist would draw a <strong>flat lens</strong>: in the middle the light has the shortest way, so it has to be slowed down there most. That gives a neat shape, and it is the first design in the figure. It makes the spot 1.16 times as bright.

The computer reaches around 2. And it does so with patterns that <strong>differ strongly</strong> from one another. Started from the textbook lens, from grey or from three random patterns, it arrives somewhere else each time. The brightness varies by a fifth, the coastline completely.

So there is not “the” optimal shape that the machine has discovered. There are very many good ones. That is good news for builders: one can choose the one that is easiest to make. And it is a warning to interpreters: do not read deep meaning into each bay.

Some things do return in all patterns, though: more glass towards the target, strips roughly half a wave apart, a certain symmetry. <strong>What returns is physics. What differs is chance.</strong>''', ('many', 'One wish, six patterns.', 'Compare the shapes, then the numbers.')),
 ('One Piece of Glass, Two Jobs', '''
A lens can also be made by hand. So let us wish for something for which there is no textbook: the same piece of glass is to send a long wave <strong>up</strong> and a short wave <strong>down</strong>.

In the calculation that is simple. In each step one asks for the advice for both colours and mixes it, with more weight for the wish that is fulfilled worse at the moment. So no wish can get rich at the expense of the other.

Out comes a pattern that nobody would draw, and it works: the right target gets one and a half times the brightness of the empty room, the wrong one almost nothing. On chips such parts are real. In 2004 Jakob Jensen and Ole Sigmund let a computer redraw a sharp bend for light. [[jensen2004]] In 2015 the splitter from Stanford followed, for two infrared colours, and so small that hundreds would fit on the cut end of a human hair. [[piggott2015]]

Now move the wavelength to a value that was <strong>not in the wish</strong>. What happens there is accident. If you need the colours in between, you have to say so. The genie of Part 1 has not changed.''', ('split', 'Up or down.', 'Compare 9.5 and 12. Then look in between.')),
 ('What Strange Shapes Teach Us', '''
Do we learn something from such patterns? Less than one would hope. An engineer can explain why a lens is thick in the middle. Nobody can explain a maze cell by cell. If it fails, one does not know why.

Some researchers therefore search the patterns for <strong>known motifs</strong>: a hidden grating, a mirror, a small room as in Part 2. Often one finds them. The machine has invented no new physics. It has mixed old ideas more densely than we can.

And there is a price that we have hidden so far. Each calculation of our little room takes a few thousandths of a second. A real part, in three dimensions and many colours, takes <strong>minutes to hours</strong>. A hundred steps, ten starts, five wishes: soon weeks have gone by.

If one needs the same kind of answer again and again, it would be nice to have something quicker. Somebody who has seen thousands of calculations and can <strong>guess</strong> the next one. On to <a href="a-model-of-the-model.html">Part 7</a>.''', None)]
problems = [
 ('Cells per wave', 'A cell is a twelfth of a wavelength. How large is it for light of 1,550 nm in air? And how large is our brush of three cells?', '129 nm and 388 nm.'),
 ('Inside the glass', 'In glass with index 2 (permittivity 4) the wave is half as long. How many cells is that, and how many is half a wave?', '6 cells and 3 cells. That is why strips about three cells apart appear.'),
 ('On a hair', 'A hair is 80 µm thick. Seen from the end, how many splitters of 2.8 by 2.8 µm fit on the round face?', 'π · 40² ÷ 7.84 = about 640.'),
 ('Sharpener', 'The sharpener turns x into ½ + tanh(b(x − ½)) / (2 tanh(b/2)). What becomes of 0.6 with b = 8?', 'tanh(0.8) = 0.664 and tanh(4) = 0.9993: 0.5 + 0.332 = 0.83.'),
 ('Two wishes', 'After some steps target A has 1.5 and B has 0.9. Why is the sum a worse merit than the smaller of the two?', 'With the sum, 2.3 + 0.1 would be as good as 1.2 + 1.2. The machine could give up one of the targets.'),
 ('Time', 'One calculation takes 20 minutes, two per step, 120 steps, 10 starts. How long on one computer?', '48,000 minutes, or 33 days. With ten computers a good three days.')]
openq = [('Is there a way to read the patterns?', 'Some groups break them down into known motifs. A general language for them does not exist.'), ('Do free shapes need three dimensions?', 'Printers for tiny plastic parts can build them. Chips are made in flat layers, and so the freedom there is mostly flat.'), ('Who checks the result?', 'Best of all somebody with another program. Too coarse cells can feign an effect that vanishes with finer ones.')]
tryit = [('Cut it out.', 'Draw a maze of black and white on squared paper and cut out the black. Which parts fall out? Islands need a base.'), ('Bones.', 'Look at a picture of a sawn-through bone. Where are the struts dense, and where does the load run?'), ('Grey to black.', 'Make a photo black and white in a picture program, once in one go and once with more contrast step by step. What gets lost?'), ('Same and different.', 'Let three friends draw the best possible paper plane. What do all three have in common?')]
myths = [('The odd shape is the best one possible.', 'It is one of many good ones, found from one start.'), ('Half glass can simply be rounded.', 'This can cost a large part of the effect.'), ('Finer details are always better.', 'Below about a tenth of a wave they hardly help and cannot be built.'), ('The machine discovers new laws of nature.', 'It puts known laws together in an unusual way.')]
keys = ['Topology optimisation asks for each place how much material belongs there.', 'Half glass keeps the search flowing and must be removed slowly.', 'A brush forbids details that cannot be made.', 'Different starts give very different patterns of similar quality.', 'What was not wished for is left to chance.']
quiz_intro = 'Ten quick questions on free shapes.'
people = [
 ('Martin Bendsøe', 'Denmark', 'Topology optimisation (1988)', 'A mathematician at the Technical University of Denmark.'),
 ('Ole Sigmund', 'Denmark', 'From brackets to light', 'Published a program for it of just 99 lines, which a generation learned from.'),
 ('Jakob Jensen', 'Denmark', 'A bend for light from the computer (2004)', 'Brought the method into photonics with Ole Sigmund.'),
 ('Alexander Piggott', 'United States', 'The splitter for two colours (2015)', 'In the group of Jelena Vučković at Stanford.')]
REFS = {
 'bendsoe1988': ref('Bendsøe, M. P. &amp; Kikuchi, N.', 1988, 'Generating optimal topologies in structural design using a homogenization method', '<em>Computer Methods in Applied Mechanics and Engineering</em>, 71: 197–224.'),
 'jensen2004': ref('Jensen, J. S. &amp; Sigmund, O.', 2004, 'Systematic design of photonic crystal structures using topology optimization: Low-loss waveguide bends', '<em>Applied Physics Letters</em>, 84: 2022–2024.'),
 'wang2011': ref('Wang, F., Lazarov, B. S. &amp; Sigmund, O.', 2011, 'On projection methods, convergence and robust formulations in topology optimization', '<em>Structural and Multidisciplinary Optimization</em>, 43: 767–784.'),
 'schubert2022': ref('Schubert, M. F., Cheung, A. K. C., Williamson, I. A. D., Spyra, A. &amp; Alexander, D. H.', 2022, 'Inverse design of photonic devices with strict foundry fabrication constraints', 'arXiv:2201.12965.'),
 'piggott2015': ref('Piggott, A. Y. et al.', 2015, 'Inverse design and demonstration of a compact and broadband on-chip wavelength demultiplexer', '<em>Nature Photonics</em>, 9: 374–377.')}
glossary = [
 G('Minimum feature size', 'The finest line or gap that a manufacturing process can make reliably.', 'smallest feature')]
