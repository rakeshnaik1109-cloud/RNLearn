title = 'Will It Survive the Workshop?'
summary = 'On the screen every design is perfect. Then it is built, a little too thin, and nothing works. How to design for errors, choose between wishes, know the limits of nature and test honestly.'
stand = 'The computer promised 0.26% reflection. The machine delivered 400 coats. Not one of them was exactly what had been ordered, and the customer counts only the good ones.'
tags = ['inverse design', 'manufacturing', 'optimisation', 'physical limits', 'optics']
glance = (
 'what small errors do to a perfect design, how to design for errors from the start, how to choose between wishes that quarrel, what no design will ever be able to do, and how to test honestly.',
 'The earlier parts help, above all <a href="layers-that-obey.html">Part 2</a> and <a href="shapes-nobody-would-draw.html">Part 6</a>.',
 'four interactive figures: a batch of 400 coats, two designs in a sloppy workshop, a map of compromises and a limit of nature, plus six worked problems.')
sections = [
 ('The Summit and the Plateau', '''
In nine parts we have collected summits: the best coat, the brightest spot, the sharpest filter. Now we have to leave the computer.

A workshop does not draw lines. It <strong>etches, evaporates, grows</strong>. Each film becomes a few percent too thick or too thin. Each edge moves by some nanometres. The glass has an index that differs a little from the table. And tomorrow everything is a little different from today.

So one never builds the design. One builds something <strong>close by</strong>. If the design stands on a needle-sharp summit, “close by” is deep in the valley. If it stands on a wide plateau, nobody notices the error.

The search has not seen this difference. It was asked for the height, and it delivered height. It even has a tendency towards the sharp summits, since there is more to be gained there. So we have to change the question for the last time. Not: what is the best design? But: <strong>what is the best design for a workshop that makes mistakes?</strong>''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From compromise to honest tests.', 'The points are in order but not to scale.')),
 ('Four Hundred Coats', '''
Take the three coats from <a href="asking-backwards.html">Part 1</a>. On paper the order is clear: three films are best, then two, then one. Now let us make <strong>400 of each</strong>, with small errors by chance in each film.

With an error of 1% nothing changes. With 5% the coat of three films still wins clearly, although a tenth of the batch is more than twice as bad as planned. With 10% and more its lead melts, and the unluckiest pieces are worse than a simple single film. The single film hardly moves at all. It has little to lose.

What counts for the customer is not the design and not the average, but a <strong>limit</strong>: up to here good, beyond that scrap. The share of good parts is called the <strong>yield</strong>. A factory with a yield of 50% throws half its work away.

Three things can be learned here. More layers promise more, and they also bring more <strong>chances for errors</strong>. Which design is best depends on <strong>how well one can build</strong>. And before you improve the design, improve the machine, or at least measure what it really does.''', ('batch', 'Promise and batch.', 'Raise the error and compare the three coats.')),
 ('Designed for Errors', '''
One can also do better than hoping. One can tell the computer about the errors <strong>during the search</strong>.

Here are two patterns from the playground of Part 6, both for the same target. The first was optimised as usual. The second was optimised for <strong>three versions at once</strong>: a little too thick, as drawn, a little too thin. The worst of the three counted. This recipe comes from Fengwen Wang, Boyan Lazarov and Ole Sigmund. [[wang2011]]

As drawn, the first is a little brighter. But with some errors it collapses: a third of the brightness of the empty room is left. The second bends but does not break. In its worst case it is more than twice as bright as the first.

One pays a little <strong>at the top</strong> and wins much <strong>at the bottom</strong>. Engineers call this robust design. Evolution knows it as well: living things do not run at the limit but have reserves.

It costs calculations, three times as many per step. That is cheap compared with a failed chip run. And the second curve is not flat either. Even a robust design has to be tested.''', ('edge', 'Perfect or forgiving.', 'Shift the error and compare both designs.')),
 ('When Wishes Quarrel', '''
Good and cheap. Light and stiff. Thin and dark. Most real wishes come in pairs that <strong>pull against each other</strong>. What does “best” mean then?

Draw every design as a point: to the right how much material it needs, upwards how much it reflects. Many points are simply bad, because another one is both thinner and better. Throw them out. What remains is a line at the lower left edge, the <strong>Pareto front</strong>, named after the economist Vilfredo Pareto. On it one can gain on one side only by giving something on the other.

Up to here the computer can work alone. But <strong>which point on the front</strong> should one take? Mathematics does not say. One has to say what a hundred nanometres are worth. Move the slider for the price, and the best choice jumps from point to point.

That is why it is better to ask the computer for the <strong>whole front</strong> and not for one design. Then people see what they give up for what. Often the front has a knee: a place where a little more material brings a lot, and behind it hardly anything. There one likes to settle.''', ('front', 'The map of compromises.', 'Raise the price of the material.')),
 ('What Nature Forbids', '''
Sometimes the computer finds nothing good. Was the search poor, or is there <strong>nothing to find</strong>? This question bothered designers for decades, and for some wishes there is a wonderful answer: a proof.

Example: an absorber that swallows radar waves. How thin can it be? In 2000 Konstantin Rozanov showed that there is a <strong>lower limit</strong>, and it depends only on how wide the range of waves is and how little may be reflected. What is inside does not matter: foam, maze or a design from a neural network. [[rozanov2000]] The reason is deep and simple. No echo can come back before the wave has arrived.

Such limits are worth gold. They expose <strong>false promises</strong> at a glance. And they say when one can stop: a design at 95% of the limit needs no further search.

For free shapes one can now often let the computer calculate a limit, case by case. Guillermo Angeris, Jelena Vučković and Stephen Boyd did this in 2019 for a part of chip optics. Then one has two numbers: this is what my design does, and <strong>no design can do more than that</strong>. [[angeris2019]] The gap between them is the honest measure of our ignorance.''', ('limit', 'Forbidden country.', 'Try to get a wide range with a thin layer.')),
 ('Ten Questions, and a Farewell', '''
If somebody shows you a design by a computer, ask. What exactly was the wish? How many starts, and how much did they differ? How many calculations, training included? Was a simple method tried as well? Was the result checked with <strong>another program</strong> and finer cells? What happens with errors of 5%? Is there a limit, and how far is it? Were the tests really new to the model? Hundreds of studies have stumbled over this last one. [[kapoor2023]] Has anybody <strong>built</strong> it? And what does it do where nobody looked?

These questions are not there to spoil the fun. They separate what shines from what works.

We began with a wish and a film of glass. We went down slopes, bred mirrors, let light run backwards, trained apprentices, rationed experiments and condensed designs out of fog. Again and again the same thing came out: the machine gives us <strong>exactly what we ask for</strong>. So the art has not vanished. It has moved, from drawing to asking.

Where to go from here? If you would like to check light calculations, read <a href="when-to-believe-it.html">When to Believe It</a>. How parts are made is told in <a href="making-a-photonic-chip.html">Making a Photonic Chip</a>, and how to cast dice for errors in <a href="answers-from-dice.html">Answers from Dice</a>. More about learning machines is in <a href="../series/learning-without-a-teacher.html">Learning Without a Teacher</a>. And if a computer next designs something for you: wish carefully.''', None)]
problems = [
 ('Chain of steps', 'A chip has 20 steps, each succeeds with 97%. What is the yield?', '0.97²⁰ = 54%.'),
 ('And better?', 'How good must each step be for 90% in all?', '0.9^(1/20) = 99.5%.'),
 ('Three versions', 'A design gives 1.9 / 2.1 / 0.4 for too thick / right / too thin, another 1.6 / 1.7 / 1.3. Which wins on average, which by the worst case?', 'Averages 1.47 and 1.53, worst cases 0.4 and 1.3. The second wins both times, although the first is better as drawn.'),
 ('On the front?', 'Coats: A (100 nm, 1.4%), B (150 nm, 1.2%), C (160 nm, 1.3%), D (310 nm, 0.2%). Which one is not on the Pareto front?', 'C: B is thinner and better.'),
 ('Price', 'Which of A and D wins if 100 nm cost as much as 0.5 points of reflection? And at 1 point?', '0.5: A = 1.9, D = 1.75, D wins. 1: A = 2.4, D = 3.3, A wins.'),
 ('Radar', 'An absorber is to let back only 10% from 3 to 10 cm wavelength. By Rozanov: d ≥ (λmax − λmin) · |ln r| / (2π²) with r = √0.1. How thick at least?', '7 cm × 1.151 ÷ 19.74 = 4.1 mm.')]
openq = [('How close to the limits are the best designs?', 'For some tasks within a few percent, for others a factor of ten is missing. Then nobody knows whether the design or the limit is poor.'), ('Who is responsible for a part that nobody understands?', 'For a filter it hardly matters. For a bridge or an implant it does. Rules for this are only being written.'), ('Will the machine learn to wish?', 'Language models can already turn sentences into merit functions. Whether they ask the right questions back is another matter.')]
tryit = [('Sharp and blunt.', 'Balance a pencil on its tip and then a mug on its base. Both stand. What does a small push do?'), ('Your front.', 'Note the price and quality of ten phones or bicycles. Draw the front. Which ones are on it, and does anybody buy the others?'), ('Build a batch.', 'Fold the same paper plane ten times and let each fly. How much do the distances scatter? Improve the plane or the folding?'), ('Ask ten questions.', 'Find a report on a design by artificial intelligence. How many of the questions from the last section does it answer?')]
myths = [('The best design on the screen is the best in reality.', 'Only if it forgives the errors of the workshop.'), ('There is always one best design.', 'With two wishes there is a whole front of them.'), ('With enough computing power everything is possible.', 'Some limits follow from the laws of nature.'), ('If a computer designed it, it has been checked.', 'It was checked only for what was in the wish.')]
keys = ['One never builds the design but something close by.', 'Robust design counts the worst of several versions.', 'Quarrelling wishes lead to a Pareto front, and people choose the point.', 'Some limits hold for every possible design.', 'The machine gives what we ask for, so the art lies in asking.']
quiz_intro = 'Ten quick questions on the road from the screen to the world.'
people = [
 ('Vilfredo Pareto', '1848–1923<br>Italy and Switzerland', 'The front of compromises', 'First an engineer for railways, then an economist.'),
 ('Konstantin Rozanov', 'Russia', 'The smallest thickness of an absorber (2000)', 'The result is known as the Rozanov limit.'),
 ('Fengwen Wang', 'Denmark', 'Robust topology optimisation (2011)', 'With Boyan Lazarov and Ole Sigmund.'),
 ('Stephen Boyd', 'United States', 'Limits for designs from the computer (2019)', 'With Guillermo Angeris and Jelena Vučković. Known for a free textbook on optimisation.')]
REFS = {
 'wang2011': ref('Wang, F., Lazarov, B. S. &amp; Sigmund, O.', 2011, 'On projection methods, convergence and robust formulations in topology optimization', '<em>Structural and Multidisciplinary Optimization</em>, 43: 767–784.'),
 'rozanov2000': ref('Rozanov, K. N.', 2000, 'Ultimate thickness to bandwidth ratio of radar absorbers', '<em>IEEE Transactions on Antennas and Propagation</em>, 48: 1230–1234.'),
 'angeris2019': ref('Angeris, G., Vučković, J. &amp; Boyd, S. P.', 2019, 'Computational bounds for photonic design', '<em>ACS Photonics</em>, 6: 1232–1239.'),
 'kapoor2023': ref('Kapoor, S. &amp; Narayanan, A.', 2023, 'Leakage and the reproducibility crisis in machine-learning-based science', '<em>Patterns</em>, 4: 100804.')}
glossary = [
 G('Robust design', 'Designing so that the result stays good when dimensions or materials differ a little from the plan.'),
 G('Pareto front', 'All designs that cannot be improved in one respect without getting worse in another.', 'Pareto fronts'),
 G('Yield (manufacturing)', 'The share of produced parts that are good enough to be used.')]
