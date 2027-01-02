title = 'Two Calculations Instead of a Million'
summary = 'How does one find out for every spot of a chip whether glass would help there? Let the light run once forwards and once backwards, and multiply. The adjoint method, built and checked.'
stand = 'Three hundred switches, and for each the question: on or off? Trying them costs three hundred calculations. Somebody noticed that two are enough. Even for a million switches.'
tags = ['inverse design', 'adjoint method', 'optimisation', 'simulation', 'optics']
glance = (
 'why a field knows more than a number, how source and target change places, why one multiplies two waves, how to check the trick, and how much it saves.',
 '<a href="lost-in-the-mountains.html">Part 3</a>: walking along a slope.',
 'four interactive figures with real wave calculations: two waves and their advice, a test of the advice, a lens that grows and a race against simpler methods, plus six worked problems.')
sections = [
 ('What We Throw Away', '''
Here is a new playground. Light comes from the left. On the right there is a small spot, the <strong>target</strong>, that is to become as bright as possible. Between them lies an area of 300 cells. Each can hold glass or air. So we look for a kind of lens, about one wavelength thick.

In the last part we would have flipped cells: this one glass, calculate, better? Next. Each calculation tells us <strong>one number</strong>, the brightness at the target.

But to get this number the computer had to work out the wave in the <strong>whole room</strong>. It knows at every place how strongly the light swings, and when. Then it reads one single value and throws the rest away. That is like surveying a whole country to find out the height of one church.

Is there a way to use the rest? The question we would like to ask is: <strong>what would happen at the target if a little glass were added at place A?</strong> And the same for B, C and the other 297. We are looking for the slope from <a href="lost-in-the-mountains.html">Part 3</a>, for all sliders at once.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a symmetry to chips.', 'The points are in order but not to scale.')),
 ('There and Back', '''
Think it through for one cell. Put a speck of glass at A. What does it do? It is hit by the wave and sends out a small <strong>extra wave</strong> of its own, like a stone in a stream. This extra wave spreads, and a part of it arrives at the target.

So the effect of the speck is a product of two things. First: <strong>how strong is the light at A?</strong> We know that from our one calculation. Second: <strong>how well does the target hear a sound made at A?</strong> For that one would have to put a small lamp at A and calculate. And then at B, and at C. That would be 300 calculations again.

Now comes the trick. In 1896 Hendrik Lorentz showed that source and receiver can be <strong>exchanged</strong>: if I see you, you see me. What the target hears from A is exactly what A hears from the target. So put the lamp <strong>at the target</strong>, calculate once, and one knows the answer for A, B, C and all others at the same time.

Two calculations: the wave from the lamp and the wave from the target. Multiply them cell by cell, and you have the advice for every cell. This is the <strong>adjoint method</strong>.''', ('both', 'Two waves and their advice.', 'Look at 1, 2 and 3 in turn. Then put in the block.')),
 ('Trust, but Check', '''
That sounds too good. So let us test it, as one should with every clever program. We pick 18 cells at random, really put a little glass into each, calculate anew and compare with the advice.

With <strong>1% glass</strong> the points lie on the line. The trick is not an estimate. It is the exact slope.

With more glass they spread. A whole block is no longer a speck. It changes the waves themselves, and the advice was calculated for the waves before. So the slope says in which <strong>direction</strong> to go, but not how far. It is the foot in the fog, no more and no less.

For this reason one does not simply fill all green cells with glass. One takes a <strong>small step</strong>, with a little more glass in the green cells and a little less in the red, and asks again.

This comparison with small trial changes is a habit of everybody who writes such programs. If it does not agree to several digits, there is a mistake, and it is usually a sign or a factor of two.''', ('check', 'Advice against trying.', 'Increase the amount of glass.')),
 ('A Lens Grows', '''
Now let it run. The area is empty at first. In each step: lamp, target, multiply, a little more glass here and a little less there.

Move the slider and watch. After a few steps stripes appear, then arches. After some twenty steps one thinks one sees something familiar: thick in the middle, curved at the sides, with jumps. It looks like a relative of the flat lenses in lighthouses. Nobody has told the computer what a lens is. It only knows that the spot should get brighter.

A group in Berkeley described exactly this recipe in 2013 and applied it to a tiny fork for light on a silicon chip. Before, others had improved the same fork with methods of chance like those in Part 4. The new way needed far fewer calculations. [[lalau2013]] And the colour splitter from Stanford in Part 1 is a child of the same idea. [[piggott2015]]

One more thing can be seen here: the glass is often <strong>half glass</strong>. The computer likes it, but the workshop does not have it. Part 6 deals with that.''', ('grow', 'From nothing to a lens.', 'Move the slider slowly from 0 to 60.')),
 ('What the Trick Saves', '''
Let three methods compete on the same 300 cells. Blind trying, flip and keep from <a href="breeding-better-mirrors.html">Part 4</a>, and the trick.

The trick reaches 1.9 times the brightness after fewer than 20 calculations. Flip and keep needs more than 200. Blind trying does not get there at all.

And here there are only 300 cells. With 30,000 cells flipping needs a hundred times more, and the trick still needs <strong>two per step</strong>. Only so can parts with millions of cells be designed.

Other fields had discovered this long before. In 1988 Antony Jameson used it for wings: once the flow forwards, once a made-up flow backwards. [[jameson1988]] And in 1986 the same idea made <strong>neural networks</strong> learn: there the error is sent backwards through the network, and every connection learns at once whether it should become stronger. [[rumelhart1986]] It is called backpropagation there. A wing, a lens and a machine that recognises cats are all improved with the same mathematics.''', ('race', 'Three methods, one target.', 'Ask for more and more brightness.')),
 ('What It Cannot Do', '''
It is a slope, nothing more. So all the worries of Part 3 remain. It leads to the <strong>nearest top</strong>. It needs good steps, good starts and a good wish. And it needs a merit that changes smoothly. “At least 90%, otherwise worthless” has no slope.

The exchange of lamp and target also has an exception. Some materials in a <strong>magnetic field</strong> treat light there and back differently. That is how one-way streets for light are made. There one may still use the trick, but for the way back one has to turn the magnet round.

For things that change with <strong>time</strong>, the way back runs backwards in time. Then one has to remember the whole film of the way there, and that needs much memory.

But otherwise the door is wide open. If every cell costs nothing extra, one can have <strong>as many cells as one likes</strong>. So we no longer need to say: a lens of this thickness, a ring of that size. We give an empty field and say: draw. What comes out has astonished even experts. On to <a href="shapes-nobody-would-draw.html">Part 6</a>.''', None)]
problems = [
 ('Saving', 'A part has 20,000 cells, and a calculation takes 3 minutes. How long does one slope take by trying, and how long with the trick?', '20,001 × 3 min = 42 days. With the trick 6 minutes.'),
 ('A whole design', 'How long do 150 steps with the trick take?', '150 × 6 min = 15 hours.'),
 ('Product', 'At cell A the lamp wave has strength 2 and the target wave 0.1. At B both have 0.6. Where does a speck have more effect, if both are in step?', 'A: 0.2. B: 0.36. At B, although it is darker there.'),
 ('In step', 'The product of the two waves at C is 0.5, but the extra wave arrives a quarter of a swing late. What does it change in the brightness, for small specks?', 'Almost nothing: waves a quarter apart neither add nor cancel at first.'),
 ('Several wishes', 'A splitter is to send red to the left and green to the right. How many calculations per step?', 'Two per colour and target, so four.'),
 ('Check', 'The advice says that the brightness changes by 0.0200 per 1% glass. Trying gives 0.0199 at 1% and 0.16 at 10%. Is there an error in the program?', 'No. At small changes both agree. At 10% the change is no longer small (0.16 instead of 0.20).')]
openq = [('Can one have the slope of the slope as well?', 'Yes, with more calculations. It says how large the steps should be. Whether that is worth the effort differs from case to case.'), ('Can a real part measure its own advice?', 'Yes, this has been shown: one sends light through a chip from both sides and measures. So chips can learn without a computer model.'), ('How does one do it with very large parts?', 'One divides them into pieces and accepts small errors at the seams. How to do that well is still being worked on.')]
tryit = [('I see you.', 'Stand in front of a bent mirror with a friend. If you can see the eyes of your friend, can your friend see yours? Try to find an exception.'), ('Whispering.', 'In a large room one person whispers at A and one listens at B. Then exchange. Is it equally loud?'), ('Draw the product.', 'Draw two sets of circles around two points. Where are both strong?'), ('Calculate the slope.', 'For f = (3a + 2b)², a = 1, b = 1: what is the slope in a and in b? Check it with a change of 0.01.')]
myths = [('The adjoint method is an approximation.', 'It gives the exact slope, as good as the calculation of the waves itself.'), ('Light really runs backwards.', 'The second calculation is an ordinary one with the lamp at the target.'), ('With the trick one finds the best design.', 'One finds the next hilltop quickly.'), ('This was invented for artificial intelligence.', 'Engineers used it for wings at about the same time.')]
keys = ['One wave calculation contains far more than one number.', 'The effect of a cell is how much light it gets times how well the target hears it.', 'Source and target can be exchanged, so two calculations are enough for all cells.', 'The advice is exact only for small changes, so one takes small steps.', 'The same mathematics trains neural networks and shapes wings.']
quiz_intro = 'Ten quick questions on the trick with two calculations.'
people = [
 ('Hendrik Lorentz', '1853–1928<br>Netherlands', 'Source and receiver can be exchanged (1896)', 'Nobel Prize in Physics in 1902.'),
 ('Antony Jameson', 'United Kingdom and United States', 'Wings from two flow calculations (1988)', 'His programs have been used for many airliners.'),
 ('Eli Yablonovitch', 'United States', 'Adjoint design for photonics (2013)', 'Also one of the founders of photonic crystals.'),
 ('Jelena Vučković', 'Serbia and United States', 'Inverse design on a chip (2015)', 'Leads a laboratory at Stanford.')]
REFS = {
 'lalau2013': ref('Lalau-Keraly, C. M., Bhargava, S., Miller, O. D. &amp; Yablonovitch, E.', 2013, 'Adjoint shape optimization applied to electromagnetic design', '<em>Optics Express</em>, 21: 21693–21701.'),
 'piggott2015': ref('Piggott, A. Y. et al.', 2015, 'Inverse design and demonstration of a compact and broadband on-chip wavelength demultiplexer', '<em>Nature Photonics</em>, 9: 374–377.'),
 'jameson1988': ref('Jameson, A.', 1988, 'Aerodynamic design via control theory', '<em>Journal of Scientific Computing</em>, 3: 233–260.'),
 'rumelhart1986': ref('Rumelhart, D. E., Hinton, G. E. &amp; Williams, R. J.', 1986, 'Learning representations by back-propagating errors', '<em>Nature</em>, 323: 533–536.')}
glossary = [
 G('Reciprocity', 'The symmetry by which source and receiver of a wave can be exchanged without changing what arrives.')]
