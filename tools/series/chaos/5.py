title = 'The Road to Chaos'
summary = 'One multiplication, repeated: first calm, then a two-step, then four, eight, sixteen, and suddenly chaos. And on the way a new constant of nature appears.'
stand = 'A pocket calculator, one key pressed again and again. At first the display settles. Turn up one number, and it begins to swing, then to stagger, and then it never repeats itself.'
tags = ['chaos', 'logistic map', 'universality', 'mathematics']
glance = (
 'how order falls apart by doubling its rhythm again and again, how one draws the whole story in one picture, why islands of order lie in the chaos, and why the same number turns up in mathematics, water and circuits.',
 'Parts 1 to 3. Nothing beyond multiplication is needed.',
 'four interactive figures: a cobweb, the famous fig-tree picture, a zoom into its self-similarity, and a test with three different rules, plus six worked problems.')
sections = [
 ('A Pond, Year after Year', '''
Many insects live for one summer. They lay eggs and die, and next year the young hatch. The numbers change not smoothly but in <strong>leaps</strong>, from year to year. The simplest rule for this has two parts. Many parents have many young. But if the pond is too full, food runs short.

Let x be the number, as a share of the greatest possible one, between 0 and 1. Then next year’s number is r times x times (1 − x). The knob <strong>r</strong> says how fertile the animals are. We met the rule in Part 1 with r = 4. It is called the <strong>logistic map</strong>.

In 1976 the ecologist Robert May wrote about it in <em>Nature</em>. He called on his readers to introduce this equation early in mathematics lessons. It needs no more than a pocket calculator, and it would enrich the intuition of students about nonlinear systems. Not only in research, but in the everyday world of politics and economics too, he thought, we would be better off if more people knew that simple systems need not behave simply. [[may1976]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From growing populations to a universal number, 1838 to 1982.', 'The points are in order but not to scale.')),
 ('The Cobweb', '''
There is a beautiful way to follow the rule without calculating. Draw the curve and next to it the diagonal. Start below at your x and go straight up to the curve. That is next year’s number. Now go across to the diagonal and up or down to the curve again. The zigzag line looks like a <strong>cobweb</strong>.

Where the curve crosses the diagonal, nothing changes: a fixed point. Whether it attracts depends on the <strong>slope</strong> there, as in Part 2, but with a difference. Since we leap, we can overshoot. If the slope is between −1 and 1, the web winds inwards. If it is steeper than −1, it winds outwards.

For r below 1 the animals die out. Between 1 and 3 their number settles. At r = 3 the slope reaches exactly −1. Beyond this the number no longer comes to rest but <strong>alternates</strong>: a fat year, a lean year, a fat year. This is new. On a line that flows this could not happen.''', ('web', 'The cobweb.', 'Turn up the fertility slowly from 2.5 to 4 and watch how the web changes.')),
 ('Doubling, Doubling, Doubling', '''
Go on turning. At about 3.449 the alternation splits: now it takes <strong>four</strong> years until everything repeats. At 3.544 it takes eight, at 3.564 sixteen. The steps follow ever faster. At <strong>3.5699…</strong> infinitely many of them are done. The period is endless, and that means: it never repeats. Here chaos begins.

One can show the whole story in a single picture. For each r one lets the calculator run for a while, forgets the beginning and marks all numbers that still occur. On the left there is one line, then two, four, eight, and then a cloud. The picture is called a <strong>bifurcation diagram</strong>, and it is one of the most famous of the twentieth century.

Look at the cloud more closely. It is interrupted by white strips. In the widest, near 3.83, there are suddenly just <strong>three</strong> values. Order in the midst of chaos! And each of the three lines then doubles again, until chaos returns. Such windows are everywhere, infinitely many of them. Between any two values with chaos, however close together, there is one with order.''', ('tree', 'The whole story in one picture.', 'Above: which numbers occur in the long run. Below: how fast small errors grow. Zoom in and move the line.')),
 ('Period Three Implies Everything', '''
The window with three is special. In 1975 Li and Yorke proved that if a smooth rule on a line has a cycle of three, then it has cycles of <strong>every</strong> length, and besides them starts that never repeat. [[liyorke1975]] Most of these cycles repel and are therefore invisible. But they are there, and we shall need them in Part 10.

What they did not know: Oleksandr Sharkovsky in Kyiv had already shown more in 1964. [[sharkovsky1964]] He had arranged all whole numbers in a strange order, beginning with 3, 5, 7, 9 and ending with 16, 8, 4, 2, 1. If a rule has a cycle of one length, it has all those that come after it in the order. Three stands at the very front, and so implies everything. The doublings stand at the very end. They must be there first.

It is a pretty example of how knowledge can lie on both sides of a border without meeting. The two results became known together only after Yorke had met Sharkovsky at a conference.''', None),
 ('A Number out of the Pocket Calculator', '''
In 1975 Mitchell Feigenbaum at Los Alamos was sitting over this rule with a programmable pocket calculator. It was slow. To save time he tried to <strong>guess</strong> where the next doubling would come. So he noticed that the distances shrink by the same factor each time. Each is about 4.669 times smaller than the last.

Then he tried another rule, with a sine instead of the parabola. The doublings lay at completely different values. But the factor was the <strong>same</strong>: 4.669201… He had a new constant of mathematics, as π is one. [[feigenbaum1978]]

Why does it not depend on the rule? Zoom into the picture, exactly at the threshold of chaos. You see a smaller copy of the picture, upside down. Zoom again, and again a copy. Whatever the rule was, with each enlargement the details are lost, and in the end only one universal shape remains. All that matters is that the curve has a rounded <strong>hump</strong>. Physicists knew this idea from boiling and magnets. Here it appeared where nobody had expected it.''', ('delta', 'The copy inside the copy.', 'Each step enlarges the picture around the threshold of chaos: 4.669 times in width, 2.503 times in height, and flipped.')),
 ('From Paper to Mercury', '''
A constant that does not depend on the rule makes a bold prediction. It must also show up in <strong>nature</strong>, where nobody knows the rule. Albert Libchaber took up the challenge. In a tiny cell he heated liquid helium, and later mercury, from below. The liquid began to turn over, then to waver with a rhythm. When he heated it more strongly, the period doubled, and doubled again. In 1982 he and his colleagues measured a factor of about 4.4 in mercury, near enough to 4.669 for such a delicate experiment. [[libchaber1982]]

The same cascade has been found since in electronic circuits, in lasers, in chemical reactions and in the heart cells of chicken embryos. What do they have in common with a pond of insects? Only the hump. A little more cause brings a little more effect, then less again.

This is the deepest thought of this part. If one asks <strong>how</strong> something becomes chaotic, the answer often does not depend on what it consists of. Not every road leads through doublings, though. There are others, and one of them we shall find in air.''', ('three', 'Three rules, one number.', 'Choose a rule. The curve, the tree and the values differ. But what do the ratios of the distances do?')),
 ('What the Insects Really Do', '''
Is there chaos in real animal populations? The honest answer is: seldom as clearly as in the calculator. Wild numbers are few, noisy and influenced by the weather. In the laboratory it has been done. In 1997 Robert Costantino and colleagues published an experiment with <strong>flour beetles</strong>. By changing the death rate of the adults they drove the numbers from rest to cycles and on to chaos, in agreement with their model. [[costantino1997]]

May’s point was a different one anyway. Before him, whoever saw wildly fluctuating numbers looked for a wild cause: storms, epidemics, chance. Since then one must also consider that the animals do it <strong>themselves</strong>, by a rule that fits on a matchbox.

So far we have leapt from year to year. In the next part time begins to flow, and we need three quantities instead of one. And we need a coffee break.''', None)]
problems = [
 ('Settling down', 'Where does the number settle for r = 2.5?', 'x = 2.5x(1 − x) gives 1 − x = 0.4, so x = 0.6. In general x = 1 − 1/r.'),
 ('The threshold', 'The slope of the curve at the fixed point is 2 − r. For which r does it reach −1?', 'For r = 3. There the first doubling occurs.'),
 ('Two-step', 'For r = 3.2 the numbers alternate between 0.5130 and 0.7995. Check it.', '3.2 × 0.5130 × 0.4870 = 0.7995 and 3.2 × 0.7995 × 0.2005 = 0.5130.'),
 ('Predict it', 'The first doublings are at 3.449490 and 3.544090. Where do you expect the next one, using 4.669?', 'The distance is 0.0946, divided by 4.669 is 0.02026. So at about 3.5644. The true value is 3.564407.'),
 ('To the end', 'From the second doubling on, estimate with a geometric series where chaos begins.', 'The remaining distance is 0.0946/(4.669 − 1) = 0.02578, so 3.56987. The true value is 3.569946.'),
 ('How soon?', 'A dripping tap goes through its first doublings at flow rates of 10, 14 and 14.86. Is this compatible with Feigenbaum?', '4/0.86 = 4.65. Yes, and chaos should begin at about 14.86 + 0.86/3.669 = 15.1.')]
openq = [('Chaos in the wild.', 'In how many natural populations is there chaos? New methods find it more often than old ones, but the data are short.'), ('Other roads.', 'Which routes to chaos are there in systems with very many quantities, such as turbulent pipes?'), ('How much of it is chaotic?', 'For the logistic map it is proved that chaos occurs on a set of r with a length greater than zero. How long it is exactly, nobody knows.')]
tryit = [('Two, four, eight.', 'In Figure 3, find the values at which the cobweb becomes a cycle of two, four and three.'), ('An island.', 'In Figure 4, zoom into the window of three and look for the small copy of the whole tree.'), ('Down the rabbit hole.', 'In Figure 5, take step after step. When can you no longer tell two steps apart?'), ('A real calculator.', 'Type in 0.5 and carry out 3.5 × x × (1 − x) twenty times. Which four numbers remain?')]
myths = [('Complicated behaviour needs a complicated cause.', 'One line of arithmetic brings forth all of this.'), ('Chaos comes all at once.', 'Here it announces itself by doublings, in a precise rhythm.'), ('Beyond the threshold there is only disorder.', 'There are infinitely many windows of order.'), ('The number 4.669 belongs to one equation.', 'It holds for every smooth rule with a rounded hump, and for mercury too.')]
keys = ['The logistic map x → r·x(1 − x) runs from rest through cycles of 2, 4, 8 … into chaos.', 'The distances between the doublings shrink by a factor that tends to 4.669.', 'This number is the same for all smooth rules with a rounded hump, and it has been measured in experiments.', 'In the midst of chaos there are infinitely many windows of order, the widest with a period of three.', 'Wild fluctuations need not have a wild cause.']
quiz_intro = 'Ten quick questions on doublings.'
people = [
 ('Robert May', '1936–2020<br>Australia and United Kingdom', 'Simple models with complicated behaviour (1976)', 'Came to ecology from physics and wanted this equation taught in schools.'),
 ('Mitchell Feigenbaum', '1944–2019<br>United States', 'Universality of period doubling (1978)', 'Found his constant because his calculator was slow.'),
 ('Oleksandr Sharkovsky', '1936–2022<br>Ukraine', 'The order of the periods (1964)', 'His theorem was known in the West only a decade later.'),
 ('Albert Libchaber', 'France', 'Doublings in heated liquids (1980, 1982)', 'Showed that the constant also exists in nature.')]
REFS = {
 'may1976': ref('May, R. M.', 1976, 'Simple mathematical models with very complicated dynamics', '<em>Nature</em>, 261: 459–467.'),
 'liyorke1975': ref('Li, T.-Y. &amp; Yorke, J. A.', 1975, 'Period three implies chaos', '<em>The American Mathematical Monthly</em>, 82: 985–992.'),
 'sharkovsky1964': ref('Sharkovsky, O. M.', 1964, 'Co-existence of cycles of a continuous mapping of the line into itself', '<em>Ukrainian Mathematical Journal</em>, 16: 61–71 (in Russian).'),
 'feigenbaum1978': ref('Feigenbaum, M. J.', 1978, 'Quantitative universality for a class of nonlinear transformations', '<em>Journal of Statistical Physics</em>, 19: 25–52.'),
 'libchaber1982': ref('Libchaber, A., Laroche, C. &amp; Fauve, S.', 1982, 'Period doubling cascade in mercury, a quantitative measurement', '<em>Journal de Physique Lettres</em>, 43: L211–L216.'),
 'costantino1997': ref('Costantino, R. F., Desharnais, R. A., Cushing, J. M. &amp; Dennis, B.', 1997, 'Chaotic dynamics in an insect population', '<em>Science</em>, 275: 389–391.')}
glossary = [
 G('Logistic map', 'The rule x → r·x(1 − x), applied again and again. The simplest example of a road from rest to chaos.'),
 G('Period doubling', 'A change in which a rhythm takes twice as long to repeat. Repeated endlessly, it leads to chaos.', 'period-doubling', 'period doublings'),
 G('Feigenbaum constant', 'The number 4.669…, by which the distances between successive period doublings shrink in the limit.', 'Feigenbaum constants'),
 G('Bifurcation diagram', 'A picture that shows, for each value of a parameter, which states occur in the long run.', 'bifurcation diagrams')]
