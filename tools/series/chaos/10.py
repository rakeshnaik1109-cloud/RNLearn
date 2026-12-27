title = 'Living with Chaos'
summary = 'Chaos cannot be conquered, but it can be steered with a fingertip, brought into step, and even learned by a machine. What remains unpredictable, and why that is good.'
stand = 'Whoever balances on a tightrope is never at rest. One small correction follows another. That one can stand up there at all is owed to the same sensitivity that makes one fall.'
tags = ['chaos', 'control', 'machine learning', 'forecasting']
glance = (
 'how to tame chaos with the smallest nudges, how two chaotic systems fall into step, how weather services wrestle with the horizon, and whether a computer can learn chaos from data alone.',
 'Parts 5 and 6. The learning machine at the end can be followed without prior knowledge.',
 'four interactive figures: steering with a fingertip, twins in step, measuring and forecasting, and a machine that learns the butterfly, plus six worked problems.')
sections = [
 ('A Weakness That Is a Strength', '''
Nine parts long we have seen what chaos takes from us. Small causes, great effects: whoever cannot know everything cannot foresee everything. Now let us turn the sentence round. If small causes have great effects, then with a <strong>small nudge</strong> one can achieve a great deal.

A lorry is stable. To change its direction, one needs strength. A cyclist is unstable, and that is why a slight lean is enough for a bend. Fighter aircraft are deliberately built unstable so that they can turn quickly, and a computer catches them again many times a second.

NASA did something like this as early as the 1980s. A probe named ISEE-3 had done its work and had hardly any fuel left. By tiny pushes at the right places in the chaotic region between Earth and Moon, it was sent on its way to a comet, the first ever to be visited. No orderly system could have been steered so far with so little.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a borrowed probe to machines that learn chaos, 1985 to 2021.', 'The points are in order but not to scale.')),
 ('Steering with a Fingertip', '''
Remember Part 5: in the chaos lie infinitely many <strong>regular</strong> cycles. One does not see them, because they repel. But every chaotic path sooner or later comes close to each of them. In 1990 Edward Ott, Celso Grebogi and James Yorke turned this into a method. [[ott1990]]

It has two steps. First: <strong>wait</strong>, until the system comes close to the desired cycle by itself. Second: turn the knob <strong>a very little</strong>, just enough for the next step to land on the cycle. Then again, at every step. The corrections become ever smaller, for the closer one is, the less there is to correct. In the end the system runs regularly, and hardly any force is needed.

Even more: one can choose. In the same system there are cycles of one, two, three, any number of steps. Whoever wants another rhythm need not rebuild the machine but only lets go and catches the next one. In 1992 Alan Garfinkel and colleagues applied a variant of this to a piece of rabbit heart that was beating chaotically. With a few well-timed stimuli they made it beat regularly again. [[garfinkel1992]] It has not become a treatment for people so far, but the idea has stayed alive.''', ('steer', 'Steering with a fingertip.', 'From step 60 the control is on. How far may the knob be turned, and how long must one wait?')),
 ('Twins in Step', '''
Two chaotic systems of the same kind, side by side, drift apart. That was the lesson of Part 6. All the greater was the surprise when Louis Pecora and Thomas Carroll showed in 1990 that one can bring them <strong>into step</strong>. [[pecora1990]]

For this one of them sends a single one of its three numbers to the other, all the time. The other adopts it and calculates the remaining two itself. If one sends the right number, the difference melts away exponentially. Both now do the same thing, and what they do is still chaotic. They dance in step, but to a tune that nobody knows in advance.

It was soon thought that this could be used to hide messages. One adds a faint signal to a chaotic one, and only someone with the same system can remove the chaos again. In 2005 this was done over 120 kilometres of glass fibre under Athens, at a billion bits per second. [[argyris2005]] The method is not as secure as good encryption. But the idea that one can <strong>couple oneself</strong> to an unpredictable system has remained. It is the key to the next section.''', ('twins', 'Falling into step.', 'At time 10 the coupling begins. Choose which number is sent, and how much the two systems differ.')),
 ('How the Weather Service Does It', '''
A weather model is a twin of the atmosphere. Left to itself, it would go its own way after two weeks. So one couples it to reality: satellites, balloons, ships, aircraft and stations on the ground supply measurements round the clock. The model calculates a few hours ahead, is compared with the measurements and pushed a little towards them. Calculate, compare, correct. This is called <strong>data assimilation</strong>, and it is synchronisation in all but name.

One does not trust the measurements completely, for they have errors too. One takes a middle way between model and measurement, and finding the right one is an art of its own. From the best state thus found one starts the forecast. From then on there are no more measurements, and the error grows.

This has been a quiet success. In the last decades the forecast has gained about <strong>one day per decade</strong>. The forecast for the sixth day is as good today as the one for the fifth was ten years ago. [[bauer2015]] The wall at two weeks still stands. But we have come a good deal closer to it.''', ('assim', 'Calculate, compare, correct.', 'Up to time 20 the model is corrected by measurements. Then it is on its own.')),
 ('A Machine Learns the Butterfly', '''
So far somebody always knew the equations. What if one has only <strong>data</strong>? In 2018 Jaideep Pathak and colleagues in Maryland caused a stir. They let a neural network look on at a chaotic system without telling it the equations. Then they switched off the original and let the network carry on by itself. It foretold the course correctly for several Lyapunov times. [[pathak2018]]

It works even more simply. In 2021 Daniel Gauthier and colleagues showed that for the Lorenz system one needs no network at all. [[gauthier2021]] It is enough to take the last two states, form all products of pairs, and find by a simple calculation which mixture best yields the next step. Our figure does this before your eyes, in a fraction of a second.

Notice two things. The machine too comes up against the <strong>horizon</strong>. The smallest error in what it has learned grows, just as every other does. No intelligence, artificial or natural, gets round that. But when it goes wrong on the path, it often remains right on the <strong>shape</strong>. It continues to draw a butterfly, only a different one. It has learned the climate, if not the weather.''', ('learn', 'A machine learns the butterfly.', 'The machine sees only numbers, no equations. How long must it look on to be able to carry on by itself?')),
 ('What We Can Know', '''
Let us gather up the thread. We have found a ladder of predictability. At the top stand the things that <strong>rest</strong> or <strong>repeat</strong>: one knows them for ever. Below them the <strong>chaotic</strong> ones: one knows them for some Lyapunov times, and after that only their shape, their averages, their limits. At the bottom lies pure <strong>chance</strong>: there one knows only frequencies, from the start.

A good question therefore asks not “can one predict it?” but “<strong>what</strong> about it can one predict, and for how long?”. The rain on a Sunday in three months: no. That summer will be warmer than winter: yes. The position of the Earth in 100 million years: no. That it will still circle the Sun: almost certainly.

It is a more modest claim than Laplace’s, and a more honest one. It protects against two errors at once: against the arrogance of those who sell exact figures for the far future, and against the laziness of those who say that one cannot know anything anyway.''', None),
 ('In Praise of Unpredictability', '''
Would a world without chaos be better? It would be a world in which everything rests or repeats itself. No cloud would look new, no river would find a new bed. The nonlinear, with its thresholds, rhythms and folds, is what makes simple laws bring forth a <strong>rich</strong> world.

A closing thought comes from Poincaré, who was the first to look into this tangle. If nature were not beautiful, he wrote, it would not be worth knowing. [[poincare1908]] He did not mean the beauty that strikes the senses, but that which comes from the harmonious order of the parts. In chaos the two are found together. Take one of the figures of this series and move the slider: the law fits into one line, and yet you do not know what you will see.

That is the whole secret. <strong>Simple laws, inexhaustible world.</strong>

If you would like to go on: <a href="cascades-and-tipping-points.html">Cascades and Tipping Points</a> treats many parts that pull one another along, <a href="synchronisation.html">Synchronisation</a> the art of keeping time together, and <a href="why-it-does-not-heat-up.html">Why It Does Not Heat Up</a> matter that resists chaos.''', None)]
problems = [
 ('The resting point', 'For r = 3.9 the rule r·x(1 − x) has a fixed point at 1 − 1/r. Where is it, and by what factor does an error there grow per step?', 'At 0.7436. The slope is 2 − r = −1.9, so errors nearly double and change sides.'),
 ('A small turn', 'By how much must one change r if x is 0.01 above the fixed point? The number moves by x(1 − x) = 0.19 per unit of r.', 'The error would become −0.019. To cancel it, r must rise by 0.019/0.19 = 0.1.'),
 ('Patience', 'If one may turn the knob only half as far, the window in which one can catch the system is half as wide. What does this mean for the waiting time?', 'On average it doubles.'),
 ('Averaging', 'The model says 20 degrees, the thermometer 22. Both are equally reliable. What is the best estimate, and what if the thermometer is wrong half as often in terms of variance?', '21. In the second case one weights 2 to 1: (20 + 2 × 22)/3 = 21.3.'),
 ('How many products?', 'The learning machine uses 6 numbers (two states of three numbers), all products of pairs including squares, and a constant. How many inputs is that?', '6 + 21 + 1 = 28.'),
 ('What can be known?', 'Sort by predictability: high tide in ten years, the winner of the lottery, the weather in five days, the average temperature in July.', 'High tide: very exactly. July: well, within limits. The weather in five days: quite well. The lottery: only the odds.')]
openq = [('The heart.', 'Can one stop dangerous heart rhythms with many weak, well-timed pulses instead of one violent shock? Trials with this aim are under way.'), ('Learned forecasts.', 'Do learned weather models also know weather that has never happened before?'), ('Turbulence.', 'The chaos in flowing water has millions of quantities. We calculate it every day, but there is still no simple theory of it.')]
tryit = [('Patience or force.', 'In Figure 3, allow ever smaller turns of the knob. How long does it take until the system is caught?'), ('The wrong number.', 'In Figure 4, send the layering instead of the circulation. What happens?'), ('Save on satellites.', 'In Figure 5, measure less and less often until the model loses touch with reality.'), ('Lessons.', 'In Figure 6, shorten the lessons until the machine no longer finds the butterfly.')]
myths = [('Chaos cannot be controlled.', 'It takes only tiny nudges, at the right moment.'), ('Two chaotic systems never agree.', 'With a suitable coupling they run exactly in step.'), ('Artificial intelligence abolishes the horizon.', 'It has learned from data with limits, and its small errors grow like all others.'), ('What cannot be predicted cannot be understood.', 'We understand the Lorenz system completely well, and that is precisely why we know what we cannot know.')]
keys = ['Sensitivity makes it possible to steer a chaotic system with tiny corrections.', 'Chaotic systems can fall into step if one sends the right quantity to the other.', 'Weather models are coupled to reality by measurements. That is how the forecast has gained about a day per decade.', 'A simple calculation can learn a chaotic system from data and carry it on for several Lyapunov times.', 'The right question is what one can predict, and for how long.']
quiz_intro = 'Ten last questions, with thanks for reading.'
people = [
 ('Edward Ott', 'United States', 'Control of chaos (1990) and learning it (2018)', 'Was there both times when chaos became a tool.'),
 ('Louis Pecora', 'United States', 'Chaotic systems in step (1990, with Thomas Carroll)', 'Worked at the Naval Research Laboratory in Washington.'),
 ('Alan Garfinkel', 'United States', 'Control of a chaotic heart rhythm (1992)', 'Later wrote a textbook on mathematics for students of the life sciences.'),
 ('Michelle Girvan', 'United States', 'Learning machines for chaos (2018)', 'Also known for ways of finding groups in networks.')]
REFS = {
 'poincare1908': ref('Poincaré, H.', 1908, 'Science et méthode', 'Paris: Flammarion.'),
 'ott1990': ref('Ott, E., Grebogi, C. &amp; Yorke, J. A.', 1990, 'Controlling chaos', '<em>Physical Review Letters</em>, 64: 1196–1199.'),
 'pecora1990': ref('Pecora, L. M. &amp; Carroll, T. L.', 1990, 'Synchronization in chaotic systems', '<em>Physical Review Letters</em>, 64: 821–824.'),
 'garfinkel1992': ref('Garfinkel, A., Spano, M. L., Ditto, W. L. &amp; Weiss, J. N.', 1992, 'Controlling cardiac chaos', '<em>Science</em>, 257: 1230–1235.'),
 'argyris2005': ref('Argyris, A., Syvridis, D., Larger, L. <em>et al.</em>', 2005, 'Chaos-based communications at high bit rates using commercial fibre-optic links', '<em>Nature</em>, 438: 343–346.'),
 'bauer2015': ref('Bauer, P., Thorpe, A. &amp; Brunet, G.', 2015, 'The quiet revolution of numerical weather prediction', '<em>Nature</em>, 525: 47–55.'),
 'pathak2018': ref('Pathak, J., Hunt, B., Girvan, M., Lu, Z. &amp; Ott, E.', 2018, 'Model-free prediction of large spatiotemporally chaotic systems from data: a reservoir computing approach', '<em>Physical Review Letters</em>, 120: 024102.'),
 'gauthier2021': ref('Gauthier, D. J., Bollt, E., Griffith, A. &amp; Barbosa, W. A. S.', 2021, 'Next generation reservoir computing', '<em>Nature Communications</em>, 12: 5564. arXiv:2106.07688.')}
glossary = [
 G('Control of chaos', 'Keeping a chaotic system on a regular but unstable path by tiny, well-timed corrections.', 'controlling chaos'),
 G('Data assimilation', 'The continual correction of a running model by measurements, so that it stays close to reality.'),
 G('Reservoir computing', 'A way of learning in which only the last, simple layer of a large fixed network is trained.')]
