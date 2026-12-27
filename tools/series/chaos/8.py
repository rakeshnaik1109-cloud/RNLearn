title = 'Infinite Detail'
summary = 'How long is the coast of Britain? The answer depends on the ruler, and it leads to shapes between line and surface, to the skeleton of chaos, and to the most famous picture in mathematics.'
stand = 'Clouds are not spheres, mountains are not cones, coastlines are not circles. What are they, then, and what have they to do with chaos?'
tags = ['fractals', 'chaos', 'geometry', 'mathematics']
glance = (
 'why a coast has no length, how a dimension can be 1.26, why strange attractors have such dimensions, and how one short formula holds infinitely many pictures.',
 'Parts 5 to 7. Logarithms help but are not necessary.',
 'four interactive figures: a coast and a ruler, a kit for fractals, an attractor under the microscope, and the Mandelbrot set with its Julia sets, plus six worked problems.')
sections = [
 ('A Question from Geography', '''
Lewis Fry Richardson, whom we met as a pioneer of weather forecasting in Part 6, was a Quaker, and he wanted to understand why nations go to war. Does it depend on how long their common border is? He looked it up and was astonished. For the border between Spain and Portugal one source gave 987 kilometres, the other 1,214. For that between the Netherlands and Belgium, 380 and 449.

Nobody had made a mistake. They had used <strong>different rulers</strong>. With a ruler of 100 kilometres one cuts across every bay. With one of 10 one follows the large bays, with one of 1 the small ones too. The finer one measures, the longer the line becomes. With a circle that stops soon. With a coast it <strong>goes on and on</strong>.

Richardson found a simple law in the numbers, but his paper appeared only after his death, in an out-of-the-way place. [[richardson1961]] There a mathematician at IBM came across it: Benoît Mandelbrot.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From mathematical monsters to a new geometry, 1883 to 1982.', 'The points are in order but not to scale.')),
 ('How Long Is the Coast?', '''
In 1967 Mandelbrot put the question into the title of a short essay: “How long is the coast of Britain?” [[mandelbrot1967]] The answer: this is not a good question. A coast has no length. But it has something else, which does not depend on the ruler. It is the number that says <strong>how fast</strong> the length grows when the ruler shrinks.

Halve the ruler. With a straight line you need twice as many steps, and the length stays the same. With the west coast of Britain you need about <strong>2.4</strong> times as many. The coast becomes a fifth longer with each halving.

Two is 2 to the power 1, and a line has the dimension 1. In the same way 2.4 is about 2 to the power <strong>1.25</strong>. So one can say that this coast has the dimension 1.25. It is more than a line and less than a surface. The smooth coast of South Africa has 1.02. This measure of roughness is called the <strong>fractal dimension</strong>. It turns a quality that one could only describe into a number that one can compare.''', ('coast', 'The coast and the ruler.', 'Shorten the ruler. The number of steps grows faster than one would expect. You can change the roughness too.')),
 ('A Kit for Monsters', '''
Mathematicians had known such shapes for a long time, but as <strong>monsters</strong>. Georg Cantor took a line, cut out the middle third, then the middle third of each remaining piece, and so on. What remains is dust: infinitely many points, but no length. Helge von Koch put a small triangle on each line, on each new line a smaller one, and so on. [[koch1904]] The result is a curve of infinite length around a finite area, with corners everywhere.

All these shapes have something in common. Each <strong>part</strong> looks like the whole. This is called self-similarity. And it gives us the dimension almost for free. Koch’s curve consists of 4 copies, each a third the size. How often must one multiply 3 by itself to get 4? 1.26 times. So its dimension is 1.26. For a square that is divided into thirds there are 9 copies, and we get 2, as it should be.

In 1975 Mandelbrot gave them all a common name: <strong>fractals</strong>, from the Latin for broken. And he turned the matter round. These are not the monsters, he said. They are nature’s everyday shapes. The smooth circles of our textbooks are the exception. [[mandelbrot1982]]''', ('kit', 'A kit for fractals.', 'Replace each piece by smaller copies, again and again. What happens to the length, and what is the dimension?')),
 ('The Skeleton of Chaos', '''
Now back to our strange attractors. In 1976 the astronomer Michel Hénon in Nice looked for a simpler version of the Lorenz attractor. He wrote down a rule in two lines that bends, folds and shrinks the plane at each step. [[henon1976]] If one plots ten thousand points, there appears a slim, curved shape, something like a boomerang.

If you enlarge a piece of it, the line becomes <strong>several</strong> lines. If you enlarge one of these, it again falls into several. Hénon did it three times, as far as his computer allowed. Always the same picture. Across the strokes it is a Cantor dust. Along them it is smooth.

Why must this be so? Remember the kneading. With each fold one layer becomes two, thinner ones. After ten folds there are a thousand, after twenty a million. A chaotic system has been folding since time immemorial. So its attractor <strong>must</strong> be infinitely finely layered. The fractal is the trace that chaos leaves behind. Hénon’s attractor has a dimension of about 1.26, that of Lorenz 2.06. Hardly more than a surface, but this little more is all that matters.''', ('henon', 'Under the microscope.', 'Enlarge the Hénon attractor step by step. The square shows the next section.')),
 ('A Formula with No End', '''
Take a point in the plane, square it (as a complex number), add a fixed number <strong>c</strong>, and do it again. Some starts run away to infinity, others stay for ever. The border between them is a <strong>Julia set</strong>, named after Gaston Julia, who studied such things in 1918, without a computer and in part from a hospital bed after a severe war wound. Depending on c the sets look like circles, rabbits, lightning or dust.

Is there an overview of all of them? Around 1980 Mandelbrot plotted which c yield a <strong>connected</strong> Julia set and not dust. [[mandelbrot1980]] For this one need only follow a single start: zero. If it stays, c belongs to the set. The picture is known to everybody: a heart-shaped body with a round head and countless buds, and in the filaments between them, small copies of the whole.

On the real line this rule is nothing but the logistic map of Part 5, in other words. Where that doubles its rhythm, here one bud sits on the next, and their sizes shrink by a factor of <strong>4.669</strong>. The whole road to chaos lies on the axis of this picture. And its edge is so crinkled that its dimension is exactly 2, as Mitsuhiro Shishikura proved. [[shishikura1998]]''', ('mandel', 'An atlas of sets.', 'Move the point in the Mandelbrot set. Beside it the Julia set that belongs to it.')),
 ('Where Nature Stops', '''
Let us be careful with enthusiasm. Real things are not fractal for ever. A coast ends at the grain of sand at the latest, a fern after three or four levels, a lung after about twenty-three branchings. In 1998 David Avnir and colleagues looked through a hundred research papers that reported fractals in nature. On average they covered little more than <strong>one</strong> power of ten. [[avnir1998]] That is a rather thin basis for the word “infinite”.

Even so, the idea is useful wherever a large surface has to fit into a small space. Our lungs hold dozens of square metres of surface in a few litres. Trees catch light, rivers collect rain, and capillaries reach every cell, all by <strong>branching</strong>. A growing process that follows the same simple rule on every scale brings forth such shapes by itself.

Computer artists have made use of this for a long time. A mountain range in a film is often nothing but a rule and a few random numbers. That it looks real to us says something about mountains, and about us.''', None),
 ('Shape and Motion', '''
We have now seen both sides of the coin. Chaos is what a system <strong>does</strong>. A fractal is what is <strong>left over</strong>. Stretching makes neighbours into strangers, folding brings strangers together, and from both together grows a shape with detail on every scale.

Not every fractal comes from chaos, however. Coasts are made by waves and rock, ferns by growth. And not all chaos leaves a fractal attractor. For that something must be lost, by friction for instance. What if nothing is lost? In the sky there is hardly any friction. The planets have been circling for four and a half billion years without slowing down noticeably. Can there be chaos there too?

Poincaré had suspected it. In the next part we follow him, and we shall find out that even the most reliable clockwork that people know is not one.''', None)]
problems = [
 ('Koch', 'What is the length of the Koch curve after 10 steps if it began with 1 metre?', '(4/3)^10 = 17.8 metres. After 100 steps it would be 3 million million metres.'),
 ('Cantor', 'Cantor’s dust consists of 2 copies, each a third the size. What is its dimension?', 'ln 2/ln 3 = 0.63. More than a point, less than a line.'),
 ('Sierpinski', 'A triangle from which the middle is removed again and again consists of 3 copies of half the size. Dimension and area?', 'ln 3/ln 2 = 1.585. The area shrinks by 3/4 at each step, to zero.'),
 ('A coast', 'With a ruler of 50 km one needs 40 steps, with 10 km 300. Which dimension follows?', 'ln(300/40)/ln(50/10) = 2.015/1.609 = 1.25.'),
 ('In or out?', 'Does c = −1 belong to the Mandelbrot set? And c = 1?', '−1: 0, −1, 0, −1 … stays, so yes. 1: 0, 1, 2, 5, 26 … runs away, so no.'),
 ('Folds', 'A layer of dough 2 cm thick is rolled out and folded 15 times. How thick is each layer if the thickness of the whole stays the same?', '2 cm/2^15 = 0.0006 mm. That is thinner than a bacterium.')]
openq = [('Is the Mandelbrot set locally connected?', 'This conjecture, known as MLC, has been open since the 1980s. If it holds, we understand the set completely.'), ('How large is its area?', 'About 1.5066. No exact formula is known.'), ('Why branch in this way?', 'What determines how rivers, lungs and lightning branch? For many shapes there are only partial answers.')]
tryit = [('The ruler.', 'In Figure 3, halve the ruler several times and note the number of steps.'), ('Build your own.', 'In Figure 4, go through all shapes and guess the dimension before you read it.'), ('The main road.', 'In Figure 6, keep the vertical at 0 and move from 0.2 to −2. You are travelling the road to chaos from Part 5.'), ('On the map.', 'Take a map of a coast and two openings of a pair of compasses, one twice the other. Which dimension do you get?')]
myths = [('Every coast has a definite length.', 'It grows the more finely one measures. Definite is only the dimension.'), ('Dimensions are whole numbers.', 'For rough shapes numbers in between are meaningful.'), ('Everything in nature is fractal.', 'Often the likeness holds over barely more than a power of ten.'), ('Fractals and chaos are the same.', 'Chaos is a motion, a fractal is a shape. Often, but not always, they occur together.')]
keys = ['The length of a coast depends on the ruler. Its fractal dimension does not.', 'Self-similar shapes have a dimension that one can read off from the number and size of their copies.', 'Strange attractors are fractal, because stretching and folding makes ever finer layers.', 'The Mandelbrot set is an atlas of all Julia sets, and on its axis lies the road to chaos.', 'In nature self-similarity ends at the smallest and largest scales.']
quiz_intro = 'Ten quick questions on rough shapes.'
people = [
 ('Helge von Koch', '1870–1924<br>Sweden', 'A curve with corners everywhere (1904)', 'Meant his snowflake as a warning example, not as a picture of nature.'),
 ('Lewis Fry Richardson', '1881–1953<br>United Kingdom', 'Lengths of borders (published 1961)', 'Pacifist and pioneer of weather forecasting.'),
 ('Benoît Mandelbrot', '1924–2010<br>Poland, France and United States', 'Fractal geometry (1967–1982)', 'Collected monsters and showed that they were neighbours.'),
 ('Michel Hénon', '1931–2013<br>France', 'A strange attractor in two lines (1976)', 'Looked for order and chaos in the motions of the stars.')]
REFS = {
 'koch1904': ref('von Koch, H.', 1904, 'Sur une courbe continue sans tangente, obtenue par une construction géométrique élémentaire', '<em>Arkiv för Matematik, Astronomi och Fysik</em>, 1: 681–702.'),
 'richardson1961': ref('Richardson, L. F.', 1961, 'The problem of contiguity: an appendix to Statistics of Deadly Quarrels', '<em>General Systems Yearbook</em>, 6: 139–187.'),
 'mandelbrot1967': ref('Mandelbrot, B.', 1967, 'How long is the coast of Britain? Statistical self-similarity and fractional dimension', '<em>Science</em>, 156: 636–638.'),
 'henon1976': ref('Hénon, M.', 1976, 'A two-dimensional mapping with a strange attractor', '<em>Communications in Mathematical Physics</em>, 50: 69–77.'),
 'mandelbrot1980': ref('Mandelbrot, B. B.', 1980, 'Fractal aspects of the iteration of z → λz(1 − z) for complex λ and z', '<em>Annals of the New York Academy of Sciences</em>, 357: 249–259.'),
 'mandelbrot1982': ref('Mandelbrot, B. B.', 1982, 'The Fractal Geometry of Nature', 'San Francisco: W. H. Freeman.'),
 'shishikura1998': ref('Shishikura, M.', 1998, 'The Hausdorff dimension of the boundary of the Mandelbrot set and Julia sets', '<em>Annals of Mathematics</em>, 147: 225–267.'),
 'avnir1998': ref('Avnir, D., Biham, O., Lidar, D. &amp; Malcai, O.', 1998, 'Is the geometry of nature fractal?', '<em>Science</em>, 279: 39–40.')}
glossary = [
 G('Fractal', 'A shape that shows ever new detail however much it is enlarged, often with parts that resemble the whole.', 'fractals'),
 G('Self-similarity', 'The property of a shape that its parts look like the whole.', 'self-similar'),
 G('Mandelbrot set', 'The set of numbers c for which repeated squaring and adding of c, starting from zero, does not run away to infinity.'),
 G('Julia set', 'The border between starting points that run away and those that stay when a simple rule is repeated in the plane.', 'Julia sets')]
