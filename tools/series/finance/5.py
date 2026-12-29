title = 'The Drunkard’s Walk of Prices'
summary = 'In 1900 a doctoral thesis claimed that prices stagger about like a drunkard. The idea carried far, and it fails where it matters most: on the few wild days.'
stand = 'On 29 March 1900 a candidate explained the Paris stock exchange to three mathematicians. Without noticing it, he solved a problem of physics five years before Einstein.'
tags = ['finance', 'probability', 'random-walk', 'statistics', 'physics']
glance = (
 'why tomorrow’s price cannot be known from today’s, how uncertainty grows with the square root of time, why extreme days are far too frequent, and what can be predicted after all.',
 'a feeling for chance. Part 4 helps.',
 'four interactive figures: forty drunkards, two kinds of chance, ten missing days and a market with a memory, plus six worked problems.')
sections = [
 ('The Thesis', '''
Louis Bachelier was thirty, had lost his parents early and had to earn a living. For his doctorate at the Sorbonne he chose a topic that made the professors frown: the <strong>theory of speculation</strong>. [[bachelier1900]]

His starting point was a sober thought. At every moment there are as many buyers as sellers. One group thinks the price will rise, the other that it will fall. If it were known that it will rise tomorrow, it would already have risen <strong>today</strong>. So the expected gain of a speculator is <strong>zero</strong>, and the next move is a matter of chance.

From this he derived how the probability of a price spreads out in time. He saw that it obeys the same equation as <strong>heat</strong> in a metal bar. That was in 1900. In 1905 Albert Einstein found the same for grains of pollen in water and used it to prove the existence of atoms.

Henri Poincaré, the greatest mathematician of France, praised the originality of the work. But the topic was too strange. Bachelier got only the second-best mark and for decades a poor living. Economists did not discover him until the 1950s. Today the largest society for the mathematics of finance bears his name.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the Paris exchange to the wild days.', 'The points are in order but not to scale.')),
 ('The Square Root of Time', '''
In 1905 Karl Pearson asked in the journal <em>Nature</em> how far a man gets who takes one step after another in random directions. The answer, he said, was that a <strong>drunkard</strong> is most likely to be found close to where he started. [[pearson1905]]

The steps partly cancel out. After 100 steps one is on average not 100 but about <strong>10</strong> steps away. After 10,000 steps it is 100. The distance grows with the <strong>square root</strong> of the number.

For prices this means: if a share moves by about 1% a day, it moves in a year of 250 trading days by about √250 = 16%, not by 250%. The yearly figure is called <strong>volatility</strong>. For a large company 20 to 30% is usual.

The figure shows forty walks that all begin at 100. Nobody can say where one of them is going. But the <strong>width</strong> of the bundle can be foretold quite well. Look at one alone, and you will discover trends, resistance and turning points. They mean nothing. When Maurice Kendall looked for patterns in the prices of shares, cotton and wheat in 1953, he found, to his own surprise, almost none. [[kendall1953]]

How the same law rules smoke and pollen is told in <a href="fluctuations-random-walks-and-noise.html">Fluctuations, Random Walks and Noise</a>.''', ('walks', 'Forty drunkards.', 'Follow one of them and compare it with the bundle.')),
 ('Wild Days', '''
Bachelier assumed that the steps follow the bell curve. Then large steps are practically impossible. With a usual daily move of 1%, a move of 5% should occur once in several thousand <strong>years</strong>.

On Monday, 19 October 1987, the American market fell by <strong>22.6% in one day</strong>. [[bernhardt2013]] According to the bell curve the age of the universe would not be nearly enough to see that even once. So the bell curve is wrong, and not by a little.

Benoit Mandelbrot had seen it as early as 1963. He was studying cotton prices over many decades and found that extreme moves are <strong>far too frequent</strong>. [[mandelbrot1963]] One speaks of <strong>fat tails</strong>: the curve does not fall off fast enough at the edges. For shares today one finds fairly uniformly that a move twice as large is about <strong>eight times</strong> as rare. [[gabaix2003]] That is rare, but not impossibly rare.

In the figure both markets have exactly the same volatility. On most days they can hardly be told apart. The fat one is even <strong>calmer</strong>. Until it is not.''', ('tails', 'Two kinds of chance.', 'Both have the same average swing. Look for the spikes.')),
 ('Ten Days in Twenty Years', '''
What follows from the fat tails? That very few days decide almost everything. In an ordinary bell-curve world every single day is unimportant. Here it is different.

The figure takes an invented market of twenty years, 5,000 trading days. Leave out the <strong>ten best</strong>, and often half of the final result is gone. Banks like to show this picture as an argument against selling in a panic. It is correct, but it is only half the truth. If one leaves out the ten <strong>worst</strong> days, the result doubles or more.

And both belong together. In real markets the best days usually lie close to the worst, in the middle of a crisis. Hardly anyone could catch the ones and avoid the others.

The lesson is a different one. Whoever calculates with averages and the bell curve ignores exactly the days on which fortunes are made and banks collapse. This mistake will meet us again in Part 9.''', ('days', 'Leave out a few days.', 'Remove the best, the worst, or both.')),
 ('Calm Follows Calm', '''
Are prices entirely without memory? The <strong>direction</strong> is. Whether it goes up today says nothing about tomorrow. But the <strong>size</strong> has a memory. After a wild day usually comes another wild one, after a quiet one a quiet one. Mandelbrot noticed this too.

One can measure it. Compare each day with the one before, the one before that, and so on. For the moves with their sign one finds nothing. For the moves without a sign one finds a similarity that still shows after <strong>weeks and months</strong>. This is one of the most certain facts about markets, and it holds for shares, currencies and raw materials alike. [[cont2001]]

This is no contradiction to Bachelier’s thought. That it will be stormy tomorrow does not tell you whether to buy or to sell. But it is useful for anyone who sells insurance or lends money. Robert Engle found a formula for it in 1982 and later received the Nobel Prize. A drunkard, then, but one who sometimes runs.''', ('memory', 'What the market remembers.', 'Compare a market with a memory and one without.')),
 ('The Joke about the Banknote', '''
Eugene Fama summed it up in 1970: in a good market the prices already contain <strong>all that is known</strong>. [[fama1970]] There is an old joke about it. A professor and a student see a banknote on the pavement. “Leave it,” says the professor. “If it were real, someone would have picked it up.”

The joke shows the weak point. Someone has to pick up the banknotes for the statement to be true. Markets are hard to beat <strong>because</strong> so many try. We shall see in Part 10 how that goes.

But one can also take chance as given and ask something else: if I cannot know where a single share is going, can I at least combine several so that the staggering partly cancels out? In 1952 a student in Chicago found out how. This is the subject of <a href="eggs-in-many-baskets.html">Part 6</a>.''', None)]
problems = [
 ('A year', 'A currency moves by 0.6% a day. What is its volatility for a year of 250 days?', '0.6 × √250 = 9.5%.'),
 ('A week', 'A share has a yearly volatility of 32%. How much does it move in a week (1/52 of a year)?', '32/√52 = 4.4%.'),
 ('Four times as long', 'How much more uncertain is the price in four years than in one?', '√4 = 2 times as much, not four times.'),
 ('Five in a row', 'In a series of days with rises and falls by pure chance, how probable are five rises in a row?', '1/2⁵ = 1/32. Among 250 days that is nothing remarkable, although it looks like a trend.'),
 ('The law of eight', 'Moves above 3% occur ten times in ten years. How often do moves above 6% and 12% occur if twice the size is eight times as rare?', '10/8 = 1.25 times in ten years, and once in 64 years.'),
 ('Up and down', 'A share falls by 20% and then rises by 20%. Where does it stand?', '100 × 0.8 × 1.2 = 96. The same percentages do not cancel out.')]
openq = [('Where do the fat tails come from?', 'From large funds that have to trade, from people who imitate one another, or from borrowed money? The law is known, its cause is not.'), ('Are prices completely unpredictable?', 'Some weak patterns have been found, such as a tendency of winners to go on winning for months. Whether they last is disputed.'), ('How bad can it get?', 'From a hundred years of data one cannot say how large the largest day of the next hundred years will be.')]
tryit = [('Toss a price.', 'Toss a coin 100 times, one step up for heads and one down for tails, and draw the path. Show it to someone who believes in charts.'), ('Follow one line.', 'In Figure 3, press the button until you find a “clear trend”.'), ('Turn up the tails.', 'In Figure 4, compare the largest day of both markets ten times.'), ('Measure a month.', 'Write down the daily change of a share for twenty days and work out its usual size.')]
myths = [('If prices are random, they have no reason.', 'They change because of news. The news is what cannot be foreseen.'), ('After five falling days a rise is due.', 'The dice have no memory. Neither has the direction of the price.'), ('A crash like that of 1987 happens once in the life of the universe.', 'Only according to the bell curve. It is the curve that is wrong.'), ('A pattern in a chart is a signal.', 'Pure chance draws such patterns all the time.')]
keys = ['What everyone knows is already in the price. So the next move is a surprise.', 'Uncertainty grows with the square root of time.', 'The bell curve fits ordinary days. Extreme days are far more frequent.', 'A few days decide about the result of decades.', 'The direction has no memory, but the size of the moves has one.']
quiz_intro = 'Ten quick questions on chance.'
people = [
 ('Louis Bachelier', '1870–1946<br>France', '<em>Théorie de la spéculation</em> (1900)', 'Founded the mathematics of finance and was forgotten for half a century.'),
 ('Benoit Mandelbrot', '1924–2010<br>Poland, France, United States', 'Fat tails in cotton prices (1963)', 'Went on from prices to coastlines and clouds.'),
 ('Maurice Kendall', '1907–1983<br>Great Britain', 'Prices without a pattern (1953)', 'Looked for cycles and found a random walk.'),
 ('Eugene Fama', 'United States', 'Markets that know everything (1970)', 'Nobel Prize 2013, together with one of his strongest critics.')]
REFS = {
 'bachelier1900': ref('Bachelier, L.', 1900, 'Théorie de la spéculation', '<em>Annales scientifiques de l’École Normale Supérieure</em>, 17: 21–86.'),
 'pearson1905': ref('Pearson, K.', 1905, 'The problem of the random walk', '<em>Nature</em>, 72: 294 and 342.'),
 'kendall1953': ref('Kendall, M. G.', 1953, 'The analysis of economic time-series. Part I: Prices', '<em>Journal of the Royal Statistical Society A</em>, 116: 11–25.'),
 'mandelbrot1963': ref('Mandelbrot, B.', 1963, 'The variation of certain speculative prices', '<em>The Journal of Business</em>, 36: 394–419.'),
 'fama1970': ref('Fama, E. F.', 1970, 'Efficient capital markets: A review of theory and empirical work', '<em>The Journal of Finance</em>, 25: 383–417.'),
 'cont2001': ref('Cont, R.', 2001, 'Empirical properties of asset returns: Stylized facts and statistical issues', '<em>Quantitative Finance</em>, 1: 223–236.'),
 'gabaix2003': ref('Gabaix, X., Gopikrishnan, P., Plerou, V. &amp; Stanley, H. E.', 2003, 'A theory of power-law distributions in financial market fluctuations', '<em>Nature</em>, 423: 267–270.'),
 'bernhardt2013': ref('Bernhardt, D. &amp; Eckblad, M.', 2013, 'Stock market crash of 1987', 'Federal Reserve History.')}
glossary = [
 G('Volatility', 'The usual size of the ups and downs of a price, given for one year.'),
 G('Fat tails', 'A distribution in which extreme values are far more frequent than the bell curve allows.', 'fat tail', 'fat-tailed'),
 G('Efficient market', 'A market in which prices already contain everything that is known, so that nobody can count on beating it.', 'efficient markets')]
