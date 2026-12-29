title = 'Bluffing and Penalty Kicks'
summary = 'If others can guess what you will do, you have lost. Why chance is sometimes the best adviser, how much to bluff, and whether footballers can do mathematics.'
stand = 'A penalty takes less than half a second to reach the goal. The keeper cannot wait and see. Both have to decide before the ball moves.'
tags = ['games', 'chance', 'football', 'poker', 'game theory']
glance = (
 'why some games have no best move but a best mixture, how to calculate it with two straight lines, how often one should bluff in poker, and why higher fines may not do what one expects.',
 'Parts 2 and 3.',
 'four interactive figures: a penalty shoot-out against a keeper who learns, two crossing lines, a bluff in poker and a ticket inspector, plus six worked problems.')
sections = [
 ('No Good Move', '''
Try to write down the table for a penalty. The kicker shoots left or right, the keeper dives left or right. If both choose the same side, the ball is often saved. If not, it is nearly always in.

Now look for the balance point from <a href="nashs-balance-point.html">Part 3</a>. If the kicker always shoots left, the keeper dives left. Then the kicker should shoot right. Then the keeper should dive right. And so on, round and round. There is <strong>none</strong>.

At least not if one plays the <em>same</em> thing each time. The way out: be <strong>unpredictable</strong>, and in just the right proportion. This is called a <strong>mixed strategy</strong>.

In 1928 John von Neumann, aged 24, proved that in every game of two in which one wins what the other loses there is such a pair of mixtures. If both play them, neither can improve, and the value of the game is settled. [[neumann1928]] He said later that without this theorem there would have been nothing worth publishing.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From parlour games to poker machines.', 'The points are in order but not to scale.')),
 ('Shoot!', '''
People are bad at chance. Asked to invent coin tosses, they change too often and avoid long runs. When playing rock, paper, scissors, they like to repeat what has just won.

A patient opponent <strong>notices</strong> that. The keeper in the figure writes down what you did after each pair of shots, and bets that you will do it again. At first the keeper knows nothing. After twenty shots it knows you.

If you mix perfectly, about <strong>79%</strong> of your shots go in, whatever the keeper does. If you do better over a long time, you have been lucky, or you have outsmarted it. If you do worse, it has read you.

So the best plan is one you could <strong>tell</strong> your opponent. “I shoot left with 40%, right with 40%, in the middle with 20%.” That does not help the keeper at all. Only what comes <em>next</em> must stay secret, best of all even from yourself.''', ('shoot', 'You against the keeper.', 'Shoot at least twenty times. Then let chance shoot.')),
 ('Two Lines That Cross', '''
How does one calculate the mixture? One would think: choose what you are best at. But that is wrong. One has to mix in such a way that the <strong>opponent does not care</strong>.

Draw the share of shots to the left on the horizontal axis. One line shows how often you score if the keeper dives left, the other if to the right. The keeper picks the lower one. So you look for the point where the lower line is <strong>highest</strong>: that is where they cross.

Ignacio Palacios-Huerta collected 1,417 penalties from professional leagues. For each player one side is the natural one. From the scoring rates the theory says how often each side should be chosen. The professionals came within a few percentage points of it. And they scored <strong>equally often</strong> on both sides, as the theory demands. [[palacios2003]] A study with French and Italian penalties found the same picture. [[chiappori2002]] Whether players can also do this in a laboratory, with cards instead of a ball, is disputed.

Something strange follows. If you train your weak side, you will use it <strong>less</strong> often, or no more often. For now the keeper must watch it, and your strong side is freer.''', ('mix', 'Find the best mixture.', 'Change the scoring rates and move the share.')),
 ('How to Bluff', '''
In poker, whoever bets only with good cards never gets paid: the others fold. Whoever always bluffs gets called. So one must bluff <strong>sometimes</strong>.

How often? So often that the opponent does not know what to do. If you bet as much as is in the pot, the opponent pays one to win two. That is worthwhile if you bluff more than <strong>one time in three</strong>. So bluff exactly that often. The larger the bet, the more often you may bluff.

So a bluff is not a lie out of cheek. It is <strong>advertising</strong> for your good hands. It need not succeed. It is enough that the others know you do it.

Von Neumann used a simplified poker as his model. In 2015 a group in Canada practically solved a real variant for two players: their program loses so little that nobody could notice in a lifetime. It bluffs, coldly and in the right proportion. Nobody taught it to. [[bowling2015]]''', ('bluff', 'One bet, one question.', 'Choose how often you bluff and how often the other calls.')),
 ('The Inspector’s Paradox', '''
A bus company checks tickets now and then. Some passengers ride without paying. That too is a game without a fixed solution: if everybody pays, checking is a waste. If nobody is checked, nobody pays.

In balance passengers dodge just often enough for a check to pay for itself, and there are just enough checks for a ticket to pay for itself. Now <strong>double the fine</strong>. What happens?

One expects fewer dodgers. But the share of dodgers depends on what a check costs the <em>company</em>, and the number of checks on what dodging costs the <em>passenger</em>. If the fine goes to the company, it can indeed bring both down. If it does not, in balance only the <strong>number of checks</strong> falls. The dodgers stay as many as before.

One should not take that too literally. People are not all alike, and balance takes time. But the warning is good: whoever changes the rules for one side changes the behaviour of the <strong>other</strong>.''', ('fare', 'Dodgers and checks.', 'Change the fine and see who changes.')),
 ('Chance as a Tool', '''
Dice are used in many serious places. Customs officers draw suitcases by lot. Tax offices pick returns. Security patrols at airports have changed their routes with programs that calculate mixtures. And whoever chooses a password should leave it to dice.

In all these games, one side’s gain is the other’s loss. There is nothing to talk about. But if both can gain or lose together, and if they meet <strong>again and again</strong>, something new appears, for which chance is of little use: memory. On to <a href="why-cooperation-survives.html">Part 5</a>.''', None)]
problems = [
 ('Matching pennies', 'Two show a coin. If both show the same, A wins 1, otherwise B wins 1. What is the best mixture?', 'Half heads, half tails for both. The value is 0.'),
 ('Penalty', 'Scoring rates: 58% (both left), 95% (left, keeper right), 93% (right, keeper left), 70% (both right). How often should one shoot left?', '58p + 93(1 − p) = 95p + 70(1 − p), so 23 = 60p and p = 38%.'),
 ('Value', 'How often does this kicker score then?', '0.58 × 0.383 + 0.93 × 0.617 = 79.6%.'),
 ('Half the pot', 'You bet half the pot. How often may you bluff?', 'The other pays 0.5 to win 1.5. The share of bluffs is 0.5/(1 + 2 × 0.5) = 25%.'),
 ('Calling', 'How often must the other call so that bluffing does not pay with a bet of the size of the pot?', 'Bluffing gains 1 and loses 1, so half of the time: P/(P + B) = 50%.'),
 ('Ticket', 'A ticket costs €3, the fine is €60. How often must checks take place so that dodging does not pay?', '3/60 = 5%.')]
openq = [('Can people learn to be random?', 'With training they get better. Good players use outside sources, such as the second hand of a watch.'), ('Is poker solved?', 'For two players with fixed bets nearly. With many players programs beat professionals, but it is not a proof.'), ('Do professionals really play the best mixture?', 'The data fit. But the number of penalties per player is small.')]
tryit = [('Test your randomness.', 'Write down 100 invented coin tosses, then toss a real coin 100 times. Compare the longest runs.'), ('Shoot with a watch.', 'Play Figure 3 and decide by the last digit of the seconds.'), ('Bluff correctly.', 'In your next card game decide before the evening how often you will bluff.'), ('Watch penalties.', 'Note for ten penalties the side of kicker and keeper. Is there a pattern?')]
myths = [('A mixed strategy means acting without a plan.', 'The proportions are calculated exactly. Only the single decision is left to chance.'), ('One should always use one’s strongest side.', 'Then the opponent adapts to it.'), ('A bluff has to work.', 'It pays in the long run even if some are called.'), ('Higher fines always mean fewer offences.', 'In a game with inspectors they may only mean fewer inspections.')]
keys = ['Some games have no best move, only a best mixture.', 'Mix so that the opponent does not care what to do.', 'A perfect mixture may be known to all. Only the next move must be secret.', 'The larger the bet, the more often one may bluff.', 'Changing the payoffs of one side changes the behaviour of the other.']
quiz_intro = 'Ten quick questions on chance as a strategy.'
people = [
 ('Émile Borel', '1871–1956<br>France', 'First mixed strategies (1921)', 'Mathematician and politician. Doubted that a general theorem existed.'),
 ('John von Neumann', '1903–1957<br>Hungary, United States', 'The minimax theorem (1928)', 'Loved poker and, it is said, played it badly.'),
 ('Oskar Morgenstern', '1902–1977<br>Germany, United States', '<em>Theory of Games</em> (1944)', 'Economist who recognised what the theory was good for.'),
 ('Ignacio Palacios-Huerta', 'Spain', 'Penalties and theory (2003)', 'Economist. Has advised football teams before shoot-outs.')]
REFS = {
 'neumann1928': ref('von Neumann, J.', 1928, 'Zur Theorie der Gesellschaftsspiele', '<em>Mathematische Annalen</em>, 100: 295–320.'),
 'chiappori2002': ref('Chiappori, P.-A., Levitt, S. &amp; Groseclose, T.', 2002, 'Testing mixed-strategy equilibria when players are heterogeneous: The case of penalty kicks in soccer', '<em>American Economic Review</em>, 92: 1138–1151.'),
 'palacios2003': ref('Palacios-Huerta, I.', 2003, 'Professionals play minimax', '<em>Review of Economic Studies</em>, 70: 395–415.'),
 'bowling2015': ref('Bowling, M., Burch, N., Johanson, M. &amp; Tammelin, O.', 2015, 'Heads-up limit hold’em poker is solved', '<em>Science</em>, 347: 145–149.')}
glossary = [
 G('Mixed strategy', 'A plan that chooses between several moves by chance with fixed proportions.', 'mixed strategies'),
 G('Zero-sum game', 'A game in which one side wins exactly what the other loses.', 'zero-sum games'),
 G('Minimax theorem', 'The theorem that in every finite zero-sum game of two both have a best mixture and the value of the game is settled.')]
