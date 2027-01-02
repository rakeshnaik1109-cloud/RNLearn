title = 'Asking Backwards'
summary = 'Normally we think of a thing and calculate what it does. Smart design turns the question round: here is the wish, find the thing. Why that is so hard, and why the wish itself is the hardest part.'
stand = 'A lens designer, a bridge builder and a tailor all do the same: they guess, test and improve. What happens if a machine does the guessing, a thousand times a second?'
tags = ['inverse design', 'optics', 'optimisation', 'simulation', 'thin films']
glance = (
 'what it means to ask backwards, why one wish can have many answers or none, how a wish becomes a number, and why trying everything never works.',
 'None. This is the start of a new series.',
 'four interactive figures: one wish with many answers, three coats in a contest, the number of possible designs and a film that you design yourself, plus six worked problems.')
sections = [
 ('Two Directions', '''
Here is a film of glass, 100 nanometres thick. How much light does it reflect? This is a <strong>forward</strong> question. One puts numbers into a formula and out comes the answer, always exactly one.

Now the other way round. I want a surface that reflects nothing. What must it look like? This is the <strong>backward</strong> question, and it is the one that people really have. Nobody wakes up wishing for a film of 100 nanometres. They want glasses without glare.

For most of history backward questions were answered forwards: guess, calculate or build, look, guess better. Experience made the guesses good. But experience ends where things become small and odd. For a piece of silicon with 300 tiny holes nobody has a feeling.

<strong>Inverse design</strong> hands the guessing to a computer. This series shows how that works, mostly with one simple and honest example: light and thin layers. You will see every method at work, with real calculations and not with cartoons. You will also see how such methods fool their users, because that happens often. (A short tour of the subject is <a href="let-the-computer-draw.html">Let the Computer Draw</a>. Here we take the machine apart.)''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From soapy glass to silicon mazes.', 'The points are in order but not to scale.')),
 ('One Wish, Many Answers', '''
Take a wish that could not be simpler: a film on glass is to reflect 12% of green light. How thick must it be?

Light is reflected at the front of the film and at the back, and the two waves add up or cancel, depending on the thickness. So the reflection goes <strong>up and down</strong> again and again as the film grows. The line of the wish cuts this curve many times. Each cut is a correct answer.

Ask for too much, and the line lies above all the hills. Then there is <strong>no answer at all</strong>. No cleverness will find one.

This is the first great difference from forward questions. A backward question can have one answer, many or none, and one does not know beforehand. Mathematicians call such a problem <strong>ill-posed</strong>. We shall meet the trouble again in <a href="machines-that-dream-up-designs.html">Part 9</a>, where it makes neural networks fail in an amusing way.

Look at the right picture as well. Films that agree in green can differ in every other colour. So if many answers fulfil the wish, perhaps the wish was not complete.''', ('twins', 'The same in green.', 'Ask for 12%, then for 25%.')),
 ('A Wish Becomes a Number', '''
A computer does not understand “without glare”. It needs a rule that gives every design <strong>one number</strong>. This rule is called the <strong>merit function</strong>, and choosing it is the most important step of all. Everything that follows is only searching.

Let three coats compete. One is a single film, as on cheap glasses. One has two films, and one has three. Who wins? That depends on what is counted.

If one asks for the <strong>average</strong> over all colours, or for the <strong>worst</strong> colour, three films win. But if one asks only for a single colour, two films can come first. In green they are perfect, and the machine would proudly hand over a coat that shines red and blue.

It did nothing wrong. It gave exactly what was asked for. A merit function is like a wish to a genie: what you forget to mention, you will not get. Most failures of smart design are not failures of searching but of <strong>wishing</strong>.''', ('wish', 'Who wins depends on the question.', 'Change the wish and watch the winner.')),
 ('Why Not Try Everything?', '''
Once there is a number, one could let the computer calculate every possible design and take the best. For one or two films that is fine.

But the possibilities are <strong>multiplied</strong>. Ten thicknesses for one film are 10 designs, for two films 100, for twenty films a hundred billion billion. And a small piece of silicon with 300 cells, each empty or full, allows 2³⁰⁰ patterns. That is far more than there are atoms in the visible universe.

A faster computer does not help. If it is a thousand times faster, one can afford just <strong>ten more cells</strong>, because 2¹⁰ is about 1,000. This is the same wall that we met in <a href="hard-problems-p-and-np.html">hard problems</a> of computer science.

So the space of designs is a country so large that nobody will ever see more than a few grains of its soil. The art is to go to the right grains. Early designers did that with theory: the coats of Olexander Smakula at Zeiss and the soapy films of Katharine Blodgett both used one clear idea, the quarter wave of <a href="layers-that-obey.html">Part 2</a>. In 1965 J. A. Dobrowolski published a program that put together whole stacks of films <strong>completely automatically</strong>. [[dobrowolski1978]]''', ('count', 'A country too large to visit.', 'Add things to choose from. Then buy a faster computer.')),
 ('Be the Computer', '''
Before we let machines search, search yourself. You have one film and two sliders: what it is made of and how thick it is. The only thing you are told is the merit: how much light is reflected on average.

Most people do it like this. They move one slider until it gets no better, then the other, then the first again. They notice after a while that small moves are good near the goal and large ones far from it. Without knowing it they have invented half of <a href="lost-in-the-mountains.html">Part 3</a>.

Then switch on the map. Now you see the whole country at once: a bright island of good films, and dark regions where a film is worse than none. With two sliders one can draw such a map. With 20 or 300 one cannot. The computer is always in <strong>your position before the map was switched on</strong>.

One more thing. The best film of all would have an index of 1.23. Hardly any solid is like that. The usual compromise is magnesium fluoride with 1.38. The machine does not know what one can buy, unless somebody tells it.''', ('play', 'Find the best film.', 'Search with the sliders first. Only then show the map.')),
 ('What Smart Design Is Good For', '''
Where is the effort worth it? Wherever there is a good forward calculation, many things to choose, and a wish that fits into a number.

Optics is ideal. The laws of light are known exactly, and a computer can follow them. So films, lenses, gratings and chips have been designed by machines for decades. In 2015 two groups showed silicon parts only a few micrometres wide that separate colours or directions of vibration, with patterns like a maze. [[piggott2015]] [[shen2015]] Antennas, aircraft wings and parts of bridges are designed in similar ways, and chemists search for recipes like this.

But the computer does not <strong>invent</strong> in the way a person does. It does not ask whether the wish is sensible. A review of the field puts it simply: one describes the goal and the means, and the method explores. [[molesky2018]]

In this series we first learn to search: on slopes (Part 3), by evolution (Part 4) and with a beautiful trick of physics (Parts 5 and 6). Then come machines that learn (Parts 7 to 9). And at the end everything has to go through the workshop (Part 10). But first we need an example that is rich enough, and that we can calculate exactly. On to <a href="layers-that-obey.html">Part 2</a>.''', None)]
problems = [
 ('Multiply', 'Four films, each with 50 possible thicknesses. How many designs?', '50⁴ = 6,250,000.'),
 ('How long?', 'A computer calculates 10,000 of them per second. How long for all?', '625 seconds, a little more than ten minutes.'),
 ('Two films more', 'And with six films?', '50⁶ = 15.6 billion designs: 1.56 million seconds, or 18 days.'),
 ('Ten cells', 'A new computer is 1,000 times faster. How many more cells (empty or full) can one try out in the same time?', 'Ten, because 2¹⁰ = 1,024.'),
 ('Average and worst', 'Coat A reflects 1%, 1% and 4% in three colours, coat B 2.2% in each. Which wins on average, which by the worst colour?', 'A: average 2.0%, worst 4%. B: 2.2% and 2.2%. A wins on average, B by the worst colour.'),
 ('Glare', 'Bare glass reflects 4.3% at each side. A camera lens has 20 such surfaces. How much light gets through without coats? And with 0.3% each?', '0.957²⁰ = 42%. With coats 0.997²⁰ = 94%.')]
openq = [('Can one tell beforehand whether a wish has an answer?', 'Sometimes. For a few kinds of parts there are proofs of what is impossible. We come to them in Part 10.'), ('Can a machine help with the wish?', 'It can show what follows from different wishes, so that people can choose. What is worth wishing for remains their business.'), ('Is a machine-made design an invention?', 'Patent offices and courts are arguing about who the inventor is. So far most of them demand a human being.')]
tryit = [('Glare of spectacles.', 'Look at the reflection of a lamp in coated glasses. What colour is it? This is the colour that the wish cared about least.'), ('Write a wish.', 'Describe a good chair in one number. Then look for a silly chair with a perfect score.'), ('Count outfits.', 'How many outfits do 7 tops, 5 trousers and 3 pairs of shoes give? And with 4 hats as well?'), ('Hot and cold.', 'Hide something and give only one number as a hint: the distance in steps. How many questions does it take?')]
myths = [('The computer knows what I mean.', 'It knows only the number that the merit function gives.'), ('For each wish there is one best design.', 'There can be many equally good ones, or none that fulfils it.'), ('Faster computers will soon try everything.', 'A thousand times faster buys ten more yes-or-no choices.'), ('Inverse design is new.', 'For optical films it has been done since the 1960s.')]
keys = ['Forward questions have one answer, backward questions many or none.', 'The merit function turns a wish into a number.', 'The machine fulfils the wish as written, not as meant.', 'Possibilities multiply, so trying everything fails.', 'Good search needs knowledge, not only speed.']
quiz_intro = 'Ten quick questions on asking backwards.'
people = [
 ('Katharine Blodgett', '1898–1979<br>United States', 'Glass that hardly reflects (1938)', 'Worked at General Electric with films one molecule thick.'),
 ('Olexander Smakula', '1900–1983<br>Ukraine, Germany and United States', 'Coats for lenses at Zeiss (1935)', 'At first the process was kept secret for the military.'),
 ('J. A. Dobrowolski', 'Canada', 'Automatic design of optical films (1965)', 'Worked at the National Research Council in Ottawa.'),
 ('Noboru Kikuchi', 'Japan and United States', 'Letting a computer place the material (1988)', 'With Martin Bendsøe. The method began with loaded parts.')]
REFS = {
 'dobrowolski1978': ref('Dobrowolski, J. A. &amp; Lowe, D.', 1978, 'Optical thin film synthesis program based on the use of Fourier transforms', '<em>Applied Optics</em>, 17: 3039–3050. (Discusses the automatic program of 1965.)'),
 'piggott2015': ref('Piggott, A. Y. et al.', 2015, 'Inverse design and demonstration of a compact and broadband on-chip wavelength demultiplexer', '<em>Nature Photonics</em>, 9: 374–377.'),
 'shen2015': ref('Shen, B., Wang, P., Polson, R. &amp; Menon, R.', 2015, 'An integrated-nanophotonics polarization beamsplitter with 2.4 × 2.4 μm² footprint', '<em>Nature Photonics</em>, 9: 378–382.'),
 'molesky2018': ref('Molesky, S. et al.', 2018, 'Inverse design in nanophotonics', '<em>Nature Photonics</em>, 12: 659–670.')}
glossary = [
 G('Merit function', 'A rule that gives every design one number for how well it fulfils the wish. Also called objective or cost function.', 'merit functions'),
 G('Search space', 'All designs that are possible with the given choices.', 'search spaces')]
