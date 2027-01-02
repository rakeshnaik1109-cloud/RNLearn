title = 'Spend Each Experiment Wisely'
summary = 'If every attempt costs a day and a hundred euros, one should think before trying. How a model that admits its ignorance chooses the next experiment, and why luck is mistaken for success.'
stand = 'One furnace, one week, twenty attempts. Temperature, time, pressure and recipe are open. Most laboratories turn one knob after the other. There is a better way, and it comes from gold mines.'
tags = ['inverse design', 'Bayesian optimisation', 'experiments', 'statistics', 'machine learning']
glance = (
 'how a model can know what it does not know, how it chooses the next experiment, how much one saves, and how to deal with results that scatter.',
 '<a href="a-model-of-the-model.html">Part 7</a>: stand-ins and their errors.',
 'four interactive figures: a guess with honest limits, the choice of the next experiment, a race of four strategies and a plan for noisy results, plus six worked problems.')
sections = [
 ('When Trying Is Expensive', '''
So far we could calculate what we wanted to know. Thousands of tries were no problem. In the <strong>laboratory</strong> that is different. Growing a layer takes an afternoon. A chip run costs as much as a car and takes three months. A clinical study takes years.

There every attempt counts. One has perhaps <strong>twenty</strong>. With twenty tries evolution is hopeless, and descent has no slope, because nobody can wiggle a furnace by a hair and read a clean difference.

But there is something in between that we have much of: <strong>time to think</strong>. While the furnace is cooling, a computer can brood for hours over the results so far. So one should turn the ratio round: try little, think a lot.

The idea comes from a place where a try is really expensive. A drill hole in a gold mine costs a fortune. Where should the <strong>next</strong> one go? For that one needs not only a guess of how much gold lies at each place. One also has to know how <strong>sure</strong> this guess is.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From gold to chemistry.', 'The points are in order but not to scale.')),
 ('A Model That Admits Ignorance', '''
Take a machine with one knob and an unknown yield. We have four results. What lies in between?

An ordinary model draws one line through the points. A <strong>Gaussian process</strong> does something wiser. It thinks of all smooth curves that go through the points, and asks how far they spread. Near a point they are all close together. In the gaps they fan out. So for each place one gets a <strong>guess and a band</strong>.

The method needs one assumption: how far a result <strong>reaches</strong>. Does a measurement at 300 degrees say something about 310? And about 400? Set the reach too large, and the model is proud and wrong: the truth lies outside its band. Set it too small, and it trusts nothing but the points themselves.

Programs choose the reach so that it suits the data. With few points that is shaky, and one should look at the result critically.

Here the apprentice from Part 7 has learned a second sentence: “I do not know.” This sentence is worth more than some digits after the point. For it tells us <strong>where there is something to learn</strong>.''', ('guess', 'A guess with honest limits.', 'Add experiments. Then change the reach and show the truth.')),
 ('Promising or Unknown?', '''
Where should the next experiment go? Two voices quarrel.

One says: to the place with the <strong>best guess</strong>. We know that it is good there. The other says: to the place with the <strong>widest band</strong>. Something great could be hidden there.

Both are right, and both alone are foolish. Who listens only to the first stays at the first good place for ever. Who listens only to the second measures everywhere a bit and finds nothing properly. So one adds the two: guess plus <strong>curiosity</strong> times uncertainty. At the highest point of this sum one measures. Then everything is worked out anew.

Watch how the program behaves with medium curiosity. At first it jumps about. Then it circles around the two hills. At the end it sits on the summit and refines. Nobody has told it to do so. This change from searching to settling down comes out <strong>by itself</strong>, because the unknown gets used up.

The idea matured over decades, from Harold Kushner in 1964 through Jonas Mockus to a well-known paper of 1998. [[jones1998]] Today it is called <strong>Bayesian optimisation</strong>, after the rule by which one corrects beliefs with evidence (<a href="../series/chance-and-evidence-series.html">Chance and Evidence</a>).''', ('next', 'Choosing the next experiment.', 'Go through it experiment by experiment with curiosity 0 and with 2.')),
 ('How Much Does One Save?', '''
Let us compare. Four laboratories get the same machine with <strong>two knobs</strong> and the same money. The first measures by chance. The second goes through a tidy grid. The third does what most people do: first turn one knob until it is good, then the other, then the first again. The fourth lets the model decide.

After 20 experiments the fourth has come within 5% of the best in <strong>96 of 100</strong> cases. Turning one knob at a time reaches that in 59, grid and chance in about 30.

Why does turning one after the other fail so often? Because knobs <strong>influence each other</strong>. At a higher temperature a shorter time may be better. Then the summit lies on a slanting ridge, and who walks only north and east gets stuck on its flank.

Honesty demands a footnote. In this race the model knew how smooth the landscapes are. In reality it has to find out, and its lead shrinks. And with very many knobs, more than about twenty, it gets lost like everybody else. Reviews of the field say so openly. [[shahriari2016]]''', ('race', 'Four laboratories.', 'How many experiments can you pay for?')),
 ('Luck Looks Like Skill', '''
Real experiments <strong>scatter</strong>. Do the same twice, and you get 61 and 74. So what does it mean when recipe number 17 gives the record?

We know this from Part 7: the best of many uncertain values is usually flattered by luck. In the figure one has money for 24 experiments. One can try 24 recipes once each or fewer recipes more often. With strong scatter and single tries one believes in a fantastic yield and has a <strong>mediocre one</strong>.

There are two lessons, and they seem to contradict each other. For <strong>finding</strong>, trying many different things is often better than repeating few, even with scatter. But for <strong>believing</strong> one has to repeat the winner, with fresh experiments. So first search widely, then confirm. Whoever publishes the record without confirmation publishes luck.

Does this work with real chemistry? In 2021 a group at Princeton had expert chemists play against such a program, in an online game with real measured reactions. On average the program needed <strong>fewer experiments</strong> and was less erratic. [[shields2021]] The authors add that it works best if people who know chemistry set the frame.''', ('noise', 'Many once or few often?', 'Increase the scatter. Compare belief and truth.')),
 ('People in the Loop', '''
Does this make the experimenter superfluous? No, but the work changes. The program does not decide <strong>which knobs</strong> exist. It does not notice that the sample smells burnt. It does not ask whether a completely different material would be better. And it gets the merit from people, with all the traps of Part 1.

What it can do is to keep a cool head with five knobs, where people fall back on habits. And it is not vain. It also measures where nobody expects anything.

In some laboratories robots now carry out the proposals, day and night. That works well where the steps are standardised. What the robots find has to be checked as strictly as anything else, and the lesson of the lucky winner holds for them as well.

All methods up to now search for <strong>one</strong> design, step by step, and each new wish starts from the beginning. Could a machine not learn the whole way from the wish to the thing at once? You say what you want, and it answers with a design? That is where things become strange. On to <a href="machines-that-dream-up-designs.html">Part 9</a>.''', None)]
problems = [
 ('Upper limit', 'At A the guess is 60 with an uncertainty of 2, at B 50 with 8. Curiosity is 2. Where does one measure next?', 'A: 64. B: 66. At B.'),
 ('Less curious', 'And with a curiosity of 1?', 'A: 62, B: 58. At A.'),
 ('Repeat', 'A single experiment scatters by 12 points. How much does the average of nine scatter?', '12 ÷ √9 = 4 points.'),
 ('Grid', 'Five settings per knob. How many experiments for two, three and five knobs?', '25, 125 and 3,125.'),
 ('Ridge', 'The yield is 100 − (x + y − 10)² − 0.1(x − y)². Start at x = 2, y = 2 and turn only x. Where does one end, roughly, and how good is it? The best is x = y = 5.', 'Best x for y = 2 is about 7.5. The yield there is about 97. Further single turns now bring tiny steps.'),
 ('Value of thinking', 'An experiment costs 400 euros. The model saves 15 of 40. An hour of computing costs 1 euro, and it needs half an hour per choice. Does it pay?', 'Saved: 6,000 euros. Computing for 25 choices: 12.50 euros. Yes.')]
openq = [('How does one deal with many knobs?', 'One looks for the few that matter, or for directions in which something changes. This is an active field.'), ('Can one use old data from other machines?', 'Yes, with care. It is hard to know how far results from one furnace hold for another.'), ('How does one enter into the program what an expert feels?', 'One can give it starting guesses. If they are wrong, they cost time. If they are right, they save much.')]
tryit = [('Find the hill.', 'Let someone draw a hidden curve on paper. You may ask for ten heights. Write down before each question why you ask there.'), ('Your band.', 'Estimate the temperature tomorrow, in a week and in a month, each with a range that you are 90% sure of. How does the range grow?'), ('Bake.', 'Improve a pancake recipe with two knobs, milk and heat, in eight tries. Would turning one after the other have been worse?'), ('Repeat the record.', 'Throw darts or paper balls, twenty times. Then try to repeat the best throw.')]
myths = [('One should change only one thing at a time.', 'For understanding a cause, yes. For finding the best, this is often slow.'), ('The best measured value is the true value of the recipe.', 'It is probably too high. Repeat it.'), ('Such a program needs huge amounts of data.', 'It was made for very few.'), ('It replaces the experimenter.', 'It proposes the next step. People set knobs, limits and the wish.')]
keys = ['If tries are expensive, think long and try little.', 'A Gaussian process gives a guess and its uncertainty.', 'The next experiment goes where promise and ignorance together are greatest.', 'Turning one knob at a time often misses the summit.', 'The winner of a noisy contest must be repeated.']
quiz_intro = 'Ten quick questions on experiments with a plan.'
people = [
 ('Harold Kushner', 'United States', 'Searching for a summit in noise (1964)', 'An expert in control theory at Brown University.'),
 ('Jonas Mockus', 'Lithuania', 'Bayesian methods for the search for extremes (1970s)', 'Worked in Vilnius, long before the method became fashionable.'),
 ('Donald Jones', 'United States', 'Efficient search for expensive calculations (1998)', 'Worked at General Motors. With Matthias Schonlau and William Welch.'),
 ('Abigail Doyle', 'United States', 'Bayesian optimisation for chemical reactions (2021)', 'With Ryan Adams and colleagues at Princeton.')]
REFS = {
 'jones1998': ref('Jones, D. R., Schonlau, M. &amp; Welch, W. J.', 1998, 'Efficient global optimization of expensive black-box functions', '<em>Journal of Global Optimization</em>, 13: 455–492.'),
 'shahriari2016': ref('Shahriari, B. et al.', 2016, 'Taking the human out of the loop: A review of Bayesian optimization', '<em>Proceedings of the IEEE</em>, 104: 148–175.'),
 'shields2021': ref('Shields, B. J. et al.', 2021, 'Bayesian reaction optimization as a tool for chemical synthesis', '<em>Nature</em>, 590: 89–96.')}
glossary = [
 G('Active learning', 'Learning in which the model itself chooses the examples or experiments from which it wants to learn next.')]
