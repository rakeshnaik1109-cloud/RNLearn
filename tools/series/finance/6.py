title = 'Don’t Put All Your Eggs in One Basket'
summary = 'Two risky things together can be safer than either alone. How that works, how much of the risk can be spread away, and why the trick fails just when it is needed.'
stand = 'In 1950 a student in Chicago was reading in the library when he noticed that something was missing from the best theory of the stock market. It took him an afternoon to find it.'
tags = ['finance', 'risk', 'statistics', 'probability', 'economics']
glance = (
 'why correlation decides about risk, how many shares are enough, how to find the best mixture, and why everything falls together in a crisis.',
 'volatility from Part 5.',
 'four interactive figures: umbrellas and ice cream, a full basket, a mixture of your own and a storm, plus six worked problems.')
sections = [
 ('An Afternoon in the Library', '''
Old wisdom has long had advice to offer. The Talmud recommends dividing one’s money into <strong>three parts</strong>: one in land, one in goods, one ready to hand. Merchants spread their cargo over several ships. Every grandmother knows about the eggs and the basket.

Harry Markowitz was looking for a topic for his doctorate in 1950 and read the book by John Burr Williams from Part 4. A share is worth its future dividends, it said, and since these are uncertain, one should take their expected value. If that were all, Markowitz thought, everyone would have to put <strong>all</strong> their money into the one share with the highest expected gain. Nobody does that, and nobody ought to. So something was missing: the <strong>risk</strong>. [[markowitz1991]]

In 1952 he published fifteen pages in which he treated both together. [[markowitz1952]] At his examination Milton Friedman objected that this was not economics, nor mathematics, nor business administration. He passed all the same. In 1990 he received the Nobel Prize for it.

What he had found is more than the grandmother’s wisdom. It depends not on <strong>how many</strong> baskets you have, but on whether they fall <strong>at the same time</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From three parts to a thousand shares.', 'The points are in order but not to scale.')),
 ('Umbrellas and Ice Cream', '''
On an island there are two companies. One sells umbrellas, the other ice cream. In a rainy summer the first does well, in a sunny one the second. Each alone is a risky affair. Whoever owns <strong>half of each</strong> sleeps soundly. It always pays off somewhere.

How much two things move together is measured by the <strong>correlation</strong>. At +1 they go in step, at 0 they have nothing to do with each other, at −1 one goes up exactly when the other goes down.

The expected gain of a mixture is simply the average. But the risk is <strong>less</strong> than the average as soon as the correlation is below +1. In the figure the line bends to the left for this reason. The bulge is a gift: less swing at the same expected gain. It is sometimes called the only free lunch in finance.

It is worth looking at the lower end. If you own only the calmer company and add a little of the wilder one, the whole becomes <strong>calmer</strong>, not wilder. This surprises everybody the first time.

What correlation means and what it does not mean is explained in <a href="correlation-and-regression.html">Correlation and Regression</a>.''', ('mix', 'Two companies, one owner.', 'Change the correlation, then the mixture.')),
 ('How Many Are Enough?', '''
Now not two shares but many. Part of the ups and downs belongs to the single company: a fire, an invention, a bad manager. Such things cancel out. With 10 companies little of it is left, with 30 hardly anything. As early as 1968 it was found that most of the effect is reached with about <strong>ten</strong> shares. [[evans1968]]

But the curve does not go down to zero. All companies suffer when there is war, when interest rates rise or when nobody buys anything any more. This <strong>common</strong> part remains, however many shares you own. If the average correlation is 0.3, more than half of the original swing remains for ever.

William Sharpe drew a conclusion from this in 1964. [[sharpe1964]] The risk that can be spread away costs nothing to avoid, so nobody will <strong>pay</strong> you for bearing it. Only the common risk brings a reward in the long run. How strongly a share goes along with the whole market is called its <strong>beta</strong>.

Hence the plain advice in the textbooks: do not try to find the one good share. Own a little of everything.''', ('many', 'The fuller basket.', 'Add shares and watch the floor.')),
 ('A Mixture of Your Own', '''
With four investments there are countless mixtures. The figure shows 1,771 of them as points, each with its swing and its expected gain. They fill a shape like an umbrella blown over by the wind. The upper left edge is the interesting part. Whoever is on it cannot get more gain without <strong>more swing</strong>. Markowitz called such mixtures efficient. Everything below is wasted.

It looks as though this settles the matter: enter the data and press a button. Unfortunately the data come from the <strong>past</strong>. The expected gain of a share can hardly be measured, even in decades, because the swings are so large. And the calculation is greedy: it puts most into what has been overestimated most.

In 2009 three researchers compared fourteen clever methods with the simplest of all: the <strong>same amount</strong> in everything. None of the fourteen was reliably better. [[demiguel2009]] When Markowitz was asked how he had divided his own savings, he is said to have admitted: half shares, half bonds. He had not wanted to regret anything.''', ('own', 'Mix it yourself.', 'Set four sliders and look for the edge.')),
 ('When Everything Falls Together', '''
A ship with watertight compartments does not sink from one leak. But if a storm opens all of them at once, the walls are of no use.

The correlation is not a constant of nature. On quiet days companies go their own ways. In a crisis everybody sells <strong>everything</strong>, because they need money or are afraid. Then the shares of the baker, the shipyard and the software company fall together. The protection fails exactly when it is needed.

In the figure thirty shares go through a normal year and through one with a storm. Look at the thick line. In the quiet year it is much calmer than the thin ones. In the storm it goes down with them.

So spreading helps against <strong>bad luck</strong>, not against the <strong>end of the world</strong>. For the latter there are only things which do not fall along with the rest: cash, safe bonds, sometimes gold, or insurance. All of these cost something in good times.''', ('storm', 'Thirty shares in a storm.', 'Compare the quiet year with the crisis.')),
 ('The Next Question', '''
We now know <strong>what</strong> should go into the basket. We have left out something that sounds harmless: <strong>how much</strong>? Should all your money go in, or half? May one even borrow some?

If a bet is good, more of it must be better. So one might think. But there is a limit beyond which a good bet reliably makes people poor, although it is in their favour every single time. In an experiment with a coin that comes up heads 60% of the time, almost a third of the players lost everything.

The one who found the limit worked not in a bank but in a telephone company. More about this in <a href="how-much-to-bet.html">Part 7</a>.''', None)]
problems = [
 ('Independent', 'Two shares each have a swing of 20% and nothing to do with each other. What is the swing of half and half?', '√(0.5² × 20² + 0.5² × 20²) = 20/√2 = 14.1%.'),
 ('In step and against', 'What is it with a correlation of +1 and of −1?', '20% and 0%.'),
 ('A hundred', 'How large is the swing of 100 equal, independent shares with 30% each?', '30/√100 = 3%. Real shares are not independent.'),
 ('The floor', 'With the correlation 0.25 between all shares with 30% each: what is left with very many?', '30 × √0.25 = 15%.'),
 ('Expected gain', 'You put 70% into something with an expected 4% and 30% into something with 9%. What do you expect?', '0.7 × 4 + 0.3 × 9 = 5.5%.'),
 ('Three ships', 'Each ship is lost with a chance of 10%. What is the chance of losing the whole cargo if it is spread over three ships that sail separately? And in one convoy?', '0.1³ = 0.001, so 1 in 1,000. In one convoy, which a single storm can sink, it can be up to 10%.')]
openq = [('How do correlations change?', 'They rise in crises. When and how far cannot be foretold well.'), ('Is the reward for risk still what it was?', 'Shares with a high beta have earned less than Sharpe’s theory says. Why this is so is disputed.'), ('What still helps against common risk?', 'Bonds rose for decades when shares fell. In 2022 both fell together.')]
tryit = [('Roll dice.', 'Roll one die twenty times and note the results. Then roll five and take the average each time. Compare the spread.'), ('Look for the bulge.', 'In Figure 3, set the correlation to −1 and find the mixture without any swing.'), ('Beat the button.', 'In Figure 5, look for the calmest mixture by hand before you press the button.'), ('Your baskets.', 'Think about which things in your life depend on the same cause: job, home and savings in one town, for example.')]
myths = [('Twenty shares from one industry are well spread.', 'They fall together. What counts is the correlation, not the number.'), ('Adding something risky makes everything riskier.', 'Not if it swings differently from the rest.'), ('Spreading protects against a crash.', 'It protects against the misfortune of single companies. In a crash almost everything falls.'), ('The best mixture can be calculated exactly.', 'Only with data that nobody has. Equal parts often do just as well.')]
keys = ['The gain of a mixture is the average. The swing is usually less.', 'What matters is the correlation, not the number of baskets.', 'The misfortune of single companies cancels out. The common part remains.', 'Only the risk that cannot be spread away is rewarded in the long run.', 'In a crisis the correlations rise, and the protection becomes weak.']
quiz_intro = 'Ten quick questions on baskets.'
people = [
 ('Harry Markowitz', '1927–2023<br>United States', 'Portfolio selection (1952)', 'Put gain and risk into one picture. Nobel Prize 1990.'),
 ('William Sharpe', 'United States', 'The reward for common risk (1964)', 'Also invented a much used measure: gain per unit of swing.'),
 ('John Lintner', '1916–1983<br>United States', 'The same theory, independently (1965)', 'One of several who arrived at beta at the same time.'),
 ('Victor DeMiguel', 'Great Britain', 'Equal parts against clever methods (2009)', 'Showed how hard it is to beat the simplest rule.')]
REFS = {
 'markowitz1952': ref('Markowitz, H.', 1952, 'Portfolio selection', '<em>The Journal of Finance</em>, 7: 77–91.'),
 'markowitz1991': ref('Markowitz, H. M.', 1991, 'Foundations of portfolio theory', 'Nobel Lecture, <em>The Journal of Finance</em>, 46: 469–477.'),
 'sharpe1964': ref('Sharpe, W. F.', 1964, 'Capital asset prices: A theory of market equilibrium under conditions of risk', '<em>The Journal of Finance</em>, 19: 425–442.'),
 'evans1968': ref('Evans, J. L. &amp; Archer, S. H.', 1968, 'Diversification and the reduction of dispersion: An empirical analysis', '<em>The Journal of Finance</em>, 23: 761–767.'),
 'demiguel2009': ref('DeMiguel, V., Garlappi, L. &amp; Uppal, R.', 2009, 'Optimal versus naive diversification: How inefficient is the 1/N portfolio strategy?', '<em>The Review of Financial Studies</em>, 22: 1915–1953.').replace('?."', '?"')}
glossary = [
 G('Diversification', 'Spreading money over things that do not all fall at the same time, so that part of the risk cancels out.'),
 G('Efficient portfolio', 'A mixture of investments that offers the highest expected gain for its amount of swing.', 'efficient portfolios'),
 G('Market risk', 'The part of the ups and downs that all shares have in common and that cannot be spread away.')]
