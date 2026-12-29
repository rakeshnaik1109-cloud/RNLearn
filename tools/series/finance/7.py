title = 'How Much to Bet'
summary = 'A coin is on your side, and yet you go broke. Why the size of a bet matters more than the bet itself, and how an engineer at a telephone company found the right amount.'
stand = 'Sixty-one players were given 25 dollars and a coin that came up heads six times out of ten. All they had to do was bet on heads. More than a quarter lost everything.'
tags = ['finance', 'probability', 'risk', 'mathematics', 'information']
glance = (
 'why gains and losses multiply, how much of your money a good bet deserves, why the average can grow while almost everyone becomes poor, and why experts bet only half.',
 'chance from Part 5 and, if you like, logarithms.',
 'four interactive figures: a game with a loaded coin, a curve with a summit, three hundred players and a cautious half, plus six worked problems.')
sections = [
 ('The Loaded Coin', '''
Victor Haghani and Richard Dewey invited 61 people to a game, most of them students of economics and young employees of financial firms. Everyone got 25 dollars. For half an hour they could bet on the toss of a coin on the computer, any amount each time. They were told plainly that the coin comes up <strong>heads with a probability of 60%</strong>. Whatever they had at the end they could keep, up to 250 dollars. [[haghani2016]]

A better offer is hardly to be had in life. Whoever plays sensibly reaches the 250 dollars almost certainly. The result: <strong>28% lost everything</strong>. Only 21% reached the maximum. Some put all their money on one toss. Two thirds bet on tails at least once.

One of the inventors of the game had good reason to be interested in the question. Haghani had been a partner in a fund called <strong>Long-Term Capital Management</strong>, which had two Nobel laureates on board and excellent bets. In 1998 it lost 4.6 billion dollars in less than four months. The bets had been good. They had been <strong>too large</strong>.

So how much should one bet? There is an exact answer.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Saint Petersburg to the loaded coin.', 'The points are in order but not to scale.')),
 ('Play It Yourself', '''
Try it before you read on. You have 25 euros and the loaded coin. With the slider you choose which part of your money you bet each time. The blue line shows your fortune, the grey one that of a cautious player with the <strong>same tosses</strong>.

Bet 100% and you are finished at the first tails. With 60% it usually goes wrong as well, only more slowly and with wonderful moments in between. With 2% you are safe and get almost nowhere.

The reason lies in <strong>multiplying</strong>. If you bet half and win, your money is multiplied by 1.5. If you lose, by 0.5. One win and one loss together give 1.5 × 0.5 = <strong>0.75</strong>. A quarter has gone, although you won as often as you lost. After a loss of 50% you need a gain of 100% just to be back where you were.

Six wins and four losses in ten tosses, just what the coin promises: 1.5⁶ × 0.5⁴ = 0.71. You had a normal run with a coin in your favour and still lost almost a third.''', ('game', 'Heads 60%, tails 40%.', 'Choose your stake and toss.')),
 ('The Summit', '''
In 1956 John Kelly was working at Bell Labs on noisy telephone lines. He noticed that a gambler who receives a tip over a bad line has the same problem as an engineer: how much is an unreliable message <strong>worth</strong>? He showed that the best possible growth of the gambler’s fortune is exactly equal to the amount of information in the tips. [[kelly1956]]

And he found the stake with which one gets there. For a coin that doubles the stake it is very simple: <strong>probability of winning minus probability of losing</strong>. With 60% and 40% that is <strong>20%</strong> of your money, each time anew. In general: advantage divided by odds.

The figure shows how fast money grows with each stake. There is a summit. To its left one is too timid, to its right too bold. And now comes the important part: at about <strong>twice</strong> the best stake the growth is back to <strong>zero</strong>. Beyond that you lose for certain in the long run, although every single bet is in your favour.

If there is no advantage, the summit lies at zero. Then the best bet is <strong>none at all</strong>. No system of stakes turns a bad game into a good one.''', ('summit', 'Growth against stake.', 'Set the coin, then climb to the summit and beyond.')),
 ('Rich on Average, Poor in Fact', '''
Three hundred players bet 60% each time. After fifty tosses, how much do they own <strong>on average</strong>? The sum is simple: each toss brings 12% on average. After fifty tosses the average has multiplied by about 290. Magnificent.

Then let us look at the players. <strong>More than eight in ten</strong> own less than at the start, most of them almost nothing. The average exists only because one or two had incredible luck and own more than all the others together.

Both statements are true. The average over <strong>many people</strong> and the experience of <strong>one person over time</strong> are not the same when gains multiply. Nobody can live the average. One has only one life, and it runs through one row of tosses. [[peters2019]]

What counts is the player in the middle, the <strong>median</strong>. That player’s growth is the logarithm on Kelly’s curve. As early as 1738 Daniel Bernoulli suggested judging wealth by its logarithm: a hundred ducats mean much to a beggar and little to a prince. [[bernoulli1738]]''', ('crowd', 'Three hundred players.', 'Compare the average with the player in the middle.')),
 ('Better Only Half', '''
Whoever follows Kelly exactly grows fastest in the long run. But the journey is hard to bear. The probability of <strong>halving</strong> one’s fortune at some time is 50%. The probability of losing two thirds is one in three. That is not a mistake in the method. It is the price of the summit.

But a summit is flat at the top. If you bet only <strong>half</strong>, you still have three quarters of the growth. The probability of ever halving falls to one in eight. That is a good trade. [[maclean2010]]

There is an even stronger reason. With the coin we <strong>know</strong> the 60%. In life it is an estimate, and mostly too rosy. If your advantage is only half as large as you think, then Kelly’s full stake is already the double one, and your growth is <strong>zero</strong>. The curve is unforgiving on the right and lenient on the left. So one should err on the left.

Edward Thorp, a mathematician, tried it out with blackjack in the 1960s and then for decades on the stock market. He too usually bet less than the full amount.''', ('half', 'Caution pays.', 'Change the stake and the error in your estimate.')),
 ('A Bet with a Floor', '''
Up to now we could lose what we had bet, and that was the end of it. In the case of the big fund it was different. It had bet with <strong>borrowed</strong> money, some thirty euros for each one of its own. That corresponds to a stake of 3,000%. A small wrong move was enough. More about that in Part 9.

But the reverse also exists: a contract in which one can win a great deal and lose only a small, fixed amount. It gives the right, but not the duty, to buy something later at a price agreed today.

What is such a right worth? The question occupied the best minds for seventy years. The answer turned out to be an equation that every physicist knows. It is the subject of <a href="the-right-to-buy.html">Part 8</a>.''', None)]
problems = [
 ('The right stake', 'A coin comes up heads 55% of the time and doubles the stake. How much does Kelly advise?', '0.55 − 0.45 = 0.10, so 10% of the money.'),
 ('Other odds', 'A bet pays three times the stake as profit and is won in 30% of cases. What does Kelly advise?', 'Advantage divided by odds: (0.3 × 3 − 0.7)/3 = 0.2/3 = 6.7%.'),
 ('Back again', 'Your savings have fallen by 40%. What gain do you need to be back?', '1/0.6 = 1.667, so 67%.'),
 ('A trap', 'A game multiplies your money by 1.5 on heads and by 0.6 on tails, both with 50%. What does it do on average, and what in the long run?', 'Average per toss: 1.05, so plus 5%. In the long run: √(1.5 × 0.6) = 0.949 per toss, so minus 5%.'),
 ('How often double?', 'With the full Kelly stake and the 60% coin, money grows by 2.0% per toss. How long does doubling take?', 'ln 2/0.0201 = about 34 tosses.'),
 ('A lottery ticket', 'A ticket costs 2 euros and is worth 1 euro on average. How many does Kelly advise?', 'None. The advantage is negative.')]
openq = [('What should one maximise?', 'The growth rate, or the satisfaction of a single person? Paul Samuelson argued for decades against Kelly’s rule. Mathematically both sides are right. They have different goals.'), ('How does one bet on many things at once?', 'Then Kelly’s rule needs the whole network of correlations from Part 6, and that is badly known.'), ('Why do people bet too much?', 'The game with the coin shows that even training in economics hardly protects against it.')]
tryit = [('Two rounds.', 'Play Figure 3 with 20% and then with 60%, a hundred tosses each. Write down the highest and the last amount.'), ('A real coin.', 'Take a die: 1 to 4 wins, 5 and 6 loses. Work out Kelly’s stake and play with matches.'), ('Climb over.', 'In Figure 4, look for the stake at which the growth has disappeared.'), ('Admit an error.', 'In Figure 6, set your true advantage to half and see which stake is still good.')]
myths = [('A good bet should be made as large as possible.', 'Beyond twice the best stake even a good bet ruins you.'), ('After a loss one should double the stake.', 'This leads to ruin faster, since a row of losses always comes some day.'), ('If the average grows, I shall grow rich.', 'The average may be carried by one lucky player while nearly all the others lose.'), ('Kelly’s rule is safe.', 'It gives the fastest growth, with swings that hardly anyone can bear.')]
keys = ['Gains and losses multiply. A loss of half needs a gain of 100%.', 'Kelly’s stake: advantage divided by odds. Without an advantage: nothing.', 'At about twice the stake, growth is gone.', 'The average over many people is not what one person experiences over time.', 'Half the stake gives three quarters of the growth and far less fright.']
quiz_intro = 'Ten quick questions on stakes.'
people = [
 ('Daniel Bernoulli', '1700–1782<br>Switzerland', 'Wealth and its logarithm (1738)', 'Also known for the flow of liquids.'),
 ('John L. Kelly', '1923–1965<br>United States', 'The best stake (1956)', 'Also taught a computer to sing “Daisy Bell”.'),
 ('Edward O. Thorp', 'United States', 'Blackjack and the stock market', 'Tested Kelly’s rule with real money, first in casinos.'),
 ('Victor Haghani', 'Great Britain, United States', 'The experiment with the coin (2016)', 'Had seen a brilliant fund fail and wanted to know why people bet too much.')]
REFS = {
 'bernoulli1738': ref('Bernoulli, D.', 1738, 'Specimen theoriae novae de mensura sortis', 'English translation 1954: Exposition of a new theory on the measurement of risk, <em>Econometrica</em>, 22: 23–36.'),
 'kelly1956': ref('Kelly, J. L.', 1956, 'A new interpretation of information rate', '<em>Bell System Technical Journal</em>, 35: 917–926.'),
 'maclean2010': ref('MacLean, L. C., Thorp, E. O. &amp; Ziemba, W. T.', 2010, 'Long-term capital growth: The good and bad properties of the Kelly and fractional Kelly capital growth criteria', '<em>Quantitative Finance</em>, 10: 681–687.'),
 'haghani2016': ref('Haghani, V. &amp; Dewey, R.', 2016, 'Rational decision-making under uncertainty: Observed betting patterns on a biased coin', 'arXiv:1701.01427.'),
 'peters2019': ref('Peters, O.', 2019, 'The ergodicity problem in economics', '<em>Nature Physics</em>, 15: 1216–1221.')}
glossary = [
 G('Kelly criterion', 'The rule for the stake with which money grows fastest in the long run: advantage divided by odds.', 'Kelly’s rule', 'Kelly stake'),
 G('Drawdown', 'The fall of a fortune from its highest point so far.', 'drawdowns')]
