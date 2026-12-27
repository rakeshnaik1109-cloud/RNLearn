title = 'The Clockwork Cracks'
summary = 'The laws of nature are exact, and yet we cannot forecast next month’s weather. How a world without a single throw of dice can still be impossible to predict.'
stand = 'An eclipse can be foretold a hundred years ahead, to the minute. Whether it will be cloudy that day, nobody knows a month before. Both obey the same laws.'
tags = ['chaos', 'determinism', 'prediction', 'physics']
glance = (
 'what a deterministic law is, why “nonlinear” is the decisive word, how a tiny error grows until it swallows a forecast, and how chaos differs from chance.',
 'only multiplication. If you like, look at <a href="oscillations-resonance-and-chaos.html">Oscillations, Resonance and Chaos</a>, which visits the subject in passing.',
 'four interactive figures: a spring against a pendulum, two almost equal starts, the price of a longer forecast, and a test that tells chaos from dice, plus six worked problems.')
sections = [
 ('A Demon Who Knows Everything', '''
In 1814 Pierre-Simon Laplace imagined a mind that knows the place and speed of every particle at one moment, and all the laws besides. For such a mind, he wrote, nothing would be uncertain, and the future would lie before its eyes like the past. [[laplace1814]] This was no idle boast. With Newton’s laws astronomers had foretold the return of a comet and, a little later, would find a new planet with pen and paper.

A law of this kind is called <strong>deterministic</strong>: from the state now, exactly one state follows next. No dice are thrown anywhere. It seems to follow at once that everything can be predicted, if only one measures well and calculates diligently.

It does not follow. This series is about the crack between those two sentences. We shall meet systems with short, exact laws whose future nevertheless cannot be calculated for long. They are called <strong>chaotic</strong>. And we shall see that they are not rare freaks. The surprising cases are rather the ones that behave.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Newton’s laws to the word “chaos”, 1687 to 1975.', 'The points are in order but not to scale.')),
 ('Twice the Cause, Twice the Effect?', '''
Hang a weight on a spring. Pull it down by one centimetre and let go: it swings. Pull it two centimetres: it swings twice as wide, but in the <strong>same time</strong>. If you know one motion, you know them all. A law like this is called <strong>linear</strong>. Twice the cause gives twice the effect, and two causes together simply add up.

Now a pendulum. For small swings it behaves like the spring. For large ones it takes longer, and just below the top it hesitates almost for ever. Here doubling the cause does not double the effect. The law is <strong>nonlinear</strong>.

Almost everything in nature is nonlinear: air, water, animals, hearts, planets, markets. A second egg in the pan is not worth twice the first if you have only one mouth. For three hundred years physics textbooks preferred the linear cases, for a simple reason. Those are the ones that can be solved with pen and paper. A linear system can swing, grow or fade, but it can never be chaotic in the sense of this series, as long as it has only a handful of moving parts. Chaos needs a <strong>curve</strong> in the law.''', ('spring', 'The spring and the pendulum.', 'Both start at the same moment and for small swings keep the same time. Increase the swing.')),
 ('A Very Small Mistake', '''
Take the simplest curved rule there is. Choose a number between 0 and 1. Multiply it by one minus itself, and that by four. This is your new number. Do it again. That is all: no friction, no weather, no chance.

Start once with 0.3 and once with 0.3001. For a few steps the two run hand in hand. Then the gap becomes visible, and soon the two have nothing to do with each other any more. What happened? On average every step <strong>doubles</strong> the gap. One ten-thousandth becomes two, four, eight. After about thirteen steps it is as large as the numbers themselves.

This is the heart of the matter, and its scientific name is <strong>sensitive dependence on initial conditions</strong>. A mistake in a linear system may grow too, but it grows in proportion with everything else. Here the mistake catches up with the thing itself, while the thing stays bounded. Henri Poincaré saw it clearly in 1908: small differences at the start may produce very great ones at the end, and then prediction becomes impossible. [[poincare1908]]''', ('twins', 'Two almost equal starts.', 'The rule is: new number = 4 × number × (1 − number). Choose how small the first difference is.')),
 ('Why Better Instruments Help So Little', '''
One might say: then measure better. Let us see what that brings. If each step doubles the error, an instrument that is <strong>ten times</strong> as good gives you a little more than three extra steps. One that is a thousand times as good gives you ten. A million times: twenty.

So the effort <em>multiplies</em>, while the gain only <em>adds up</em>. That is why there is a <strong>horizon</strong> for prediction. It does not stand like a wall, but it recedes so slowly that it might as well be one. For the weather it lies at about two weeks. For the double pendulum in Part 7 at a few seconds. For the paths of the planets at some tens of millions of years. All three are chaotic. What differs is only how long the error takes to grow.

This time is the most important number in the whole series. It is the time in which a small error becomes about 2.7 times as large, and it is named after the Russian mathematician Aleksandr <strong>Lyapunov</strong>. Beyond a few dozen Lyapunov times nobody predicts anything, however large the computer.''', ('horizon', 'The price of a longer forecast.', 'How long does a forecast last if the first error is made smaller and smaller?')),
 ('How One Tells Chaos from Dice', '''
Look at a list of numbers from our rule. It leaps up and down without any order. A list of dice throws looks much the same. Is there a difference at all?

There is, if one asks the right question. Do not plot the numbers one after another. Plot each number against <strong>the one before it</strong>. With the dice you get a cloud, for the last throw knows nothing of the next. With chaos all points lie on a clean curve: the law itself. What looked like disorder is order seen from the wrong side.

This trick, and refined forms of it, is used by researchers on real measurements, from heartbeats to dripping taps. It teaches us two things. Chaos is <strong>predictable for a short time</strong>, unlike dice, which cannot be foretold even once. And it is unpredictable in the long run, unlike clockwork. It stands between the two.''', ('dice', 'Order behind the disorder.', 'First a series of numbers, then each number plotted against the one before it. Which is chaos, and which is chance?')),
 ('How the Crack Was Overlooked', '''
In 1885 the Swedish king Oscar II offered a prize for an answer to the question of whether the solar system is stable. Poincaré won it with a treatise on three bodies that attract one another. While it was being printed, a young editor named Edvard Phragmén asked about some unclear passages. In answering, Poincaré discovered a grave mistake in his own work. The printed copies were withdrawn, and he paid for the reprint out of his own pocket. It cost more than the prize. [[barrow1994]]

In the corrected version of 1890 stands the discovery: paths that cross one another infinitely often, in a tangle so intricate that he later wrote he would not even try to draw it. [[poincare1890]] It was the first glimpse of chaos. Yet for seventy years hardly anyone followed. Without computers there was nothing to look at, and physics had more exciting things to do, with atoms and relativity.

The word came late. In 1975 Tien-Yien Li and James Yorke gave a short paper the title “Period three implies chaos”. [[liyorke1975]] By then a meteorologist had long since seen it on his computer. We shall meet him in Part 6.''', None),
 ('What You Need for the Journey', '''
We now know what we are looking for: exact laws, a curve in them, and errors that grow. In the next three parts we lay the foundations. What can a system do <strong>without</strong> chaos? It can come to rest, tip over, or swing. Whoever knows these three will recognise the fourth at once when it appears.

One warning at the start. In everyday speech chaos means a mess: a child’s room, a railway strike. In science it is almost the opposite. A chaotic system follows its law to the letter. It never makes an exception, never forgets anything, never does something “by chance”. Its trouble is that it takes <strong>everything</strong> seriously, even the hundredth decimal place, and we do not know the hundredth decimal place. [[motter2013]]''', None)]
problems = [
 ('By hand', 'Apply the rule 4x(1 − x) three times, starting with x = 0.3.', '0.84, then 4 × 0.84 × 0.16 = 0.5376, then 4 × 0.5376 × 0.4624 = 0.9943.'),
 ('Doubling', 'An error of 0.000001 doubles at each step. After how many steps is it larger than 0.5?', '0.000001 × 2ⁿ > 0.5 means 2ⁿ > 500,000, so n = 19.'),
 ('A better thermometer', 'In a weather model errors double every two days. Your measurements become a hundred times more accurate. How many days do you gain?', '100 is about 2^6.6, so 6.6 doublings or 13 days. In the real atmosphere the smallest errors grow faster, and one gains less.'),
 ('Linear or not?', 'Which are linear: the price of apples by weight without discount, the braking distance against speed, the light of two lamps against that of one?', 'The apples and the lamps. The braking distance grows with the square of the speed.'),
 ('A number that stays', 'Is there a starting number that the rule 4x(1 − x) leaves unchanged? And why does one never see it in practice?', '4x(1 − x) = x gives x = 0 or x = 3/4. But the smallest error grows, so one drifts away from it. It is a resting point that repels.'),
 ('Dice or chaos?', 'You see the numbers 0.2, 0.64, 0.9216, 0.2890, 0.8219. What comes next?', 'They follow the rule: 4 × 0.8219 × 0.1781 = 0.5855. With real dice you could not have said.')]
openq = [('Chance in small things.', 'Quantum physics does throw dice. How quickly does chaos carry these smallest accidents up into the visible world?'), ('Hidden laws.', 'How can one find the simple law behind a wild series of measurements when it is overlaid with real noise?'), ('Free will.', 'If the world is deterministic but unpredictable, does that change anything? Philosophers are still at odds.')]
tryit = [('Slow the pendulum.', 'In Figure 3, set the swing to 170 degrees and watch how far the pendulum falls behind the spring.'), ('Buy decimals.', 'In Figure 4, make the first difference ten times smaller, and again. How many steps do you gain each time?'), ('Find the law.', 'In Figure 6, switch between the two and look only at the lower picture.'), ('With a pocket calculator.', 'Carry out the rule 4x(1 − x) with a friend, one rounding to three decimals and one to six. When do you quarrel?')]
myths = [('Chaos means there are no laws.', 'Chaotic systems follow exact laws. Only the long-term forecast fails.'), ('If a law is deterministic, one can predict everything.', 'One would also have to know the start with infinite accuracy.'), ('Chaos needs complicated systems.', 'One line of arithmetic is enough.'), ('With bigger computers the problem will go away.', 'A thousandfold accuracy buys only ten more doublings.')]
keys = ['Deterministic means that the present fixes the next moment. It does not mean predictable.', 'In a nonlinear system the effect is not in proportion to the cause.', 'In chaos small errors grow exponentially until they are as large as the system itself.', 'Better measurements extend a forecast only by adding, while the effort multiplies.', 'Chaos can be told from chance: behind it there is a law that shows when one plots each value against the last.']
quiz_intro = 'Ten quick questions on laws, errors and horizons.'
people = [
 ('Pierre-Simon Laplace', '1749–1827<br>France', 'A mind that could calculate everything (1814)', 'Gave determinism its most famous form, and also shaped the theory of probability.'),
 ('Henri Poincaré', '1854–1912<br>France', 'The three-body problem (1890)', 'Saw the first chaotic motion, without ever seeing a picture of it.'),
 ('Aleksandr Lyapunov', '1857–1918<br>Russia', 'Theory of stability (1892)', 'His name stands for the rate at which errors grow.'),
 ('James Yorke', 'United States', 'Gave chaos its name (1975, with Tien-Yien Li)', 'Later also showed how chaos can be controlled.')]
REFS = {
 'laplace1814': ref('Laplace, P.-S.', 1814, 'Essai philosophique sur les probabilités', 'Paris: Courcier.'),
 'poincare1890': ref('Poincaré, H.', 1890, 'Sur le problème des trois corps et les équations de la dynamique', '<em>Acta Mathematica</em>, 13: 1–270.'),
 'poincare1908': ref('Poincaré, H.', 1908, 'Science et méthode', 'Paris: Flammarion.'),
 'liyorke1975': ref('Li, T.-Y. &amp; Yorke, J. A.', 1975, 'Period three implies chaos', '<em>The American Mathematical Monthly</em>, 82: 985–992.'),
 'barrow1994': ref('Barrow-Green, J.', 1994, 'Oscar II’s prize competition and the error in Poincaré’s memoir on the three body problem', '<em>Archive for History of Exact Sciences</em>, 48: 107–131.'),
 'motter2013': ref('Motter, A. E. &amp; Campbell, D. K.', 2013, 'Chaos at fifty', '<em>Physics Today</em>, 66 (5): 27–33. arXiv:1306.5777.')}
glossary = [
 G('Sensitive dependence on initial conditions', 'The property of chaotic systems that a tiny difference at the start grows until the two motions have nothing in common.', 'sensitive dependence'),
 G('Prediction horizon', 'The time beyond which the growth of errors makes a forecast of a chaotic system useless.', 'prediction horizons'),
 G('Lyapunov time', 'The time in which a small error in a chaotic system grows by the factor e, about 2.7.', 'Lyapunov times')]
