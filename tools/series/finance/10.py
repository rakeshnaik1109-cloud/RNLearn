title = 'Can You Beat the Market?'
summary = 'A few always win. But is it skill? On coin-tossing star managers, forgotten losers, rules that only worked in the past, and the quiet power of small fees.'
stand = 'In 2007 one of the most successful investors in the world made a bet: a simple basket of all large American shares would beat a selection of the cleverest funds. The answer would come after ten years.'
tags = ['finance', 'statistics', 'probability', 'overfitting', 'economics']
glance = (
 'why investors as a group cannot beat the market, what a small fee costs over decades, how luck disguises itself as skill, and why rules tested on the past so often fail.',
 'Part 5. The rest of the series helps.',
 'four interactive figures: a fee that eats, a thousand coin tossers, a graveyard of funds and a rule that fits too well, plus six worked problems.')
sections = [
 ('The Bet', '''
In 2007 Warren Buffett made a bet of a million dollars. An index fund that simply buys the 500 largest American companies would do better over ten years than any selection of hedge funds, after all costs. Only one person took it on: Ted Seides, partner in the firm Protégé Partners. Seides chose five funds, each of which in turn invested in many others. The best minds of Wall Street were on that side. [[longnow2018]]

The first year was 2008, the year of the crash. The index fund fell much more deeply than the hedge funds. It looked bad for Buffett.

On the last day of 2017 the balance was drawn. The index fund had earned <strong>7.1% a year</strong>. The five others had averaged <strong>2.2%</strong>. The winnings, more than two million dollars, went to a charity for girls in Omaha.

One bet proves nothing. It could have been luck, and this part is about exactly that. But there is a reason why the outcome was to be expected, and it fits on a beer mat.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('How one learnt to measure luck.', 'The points are in order but not to scale.')),
 ('Arithmetic on a Beer Mat', '''
All investors together own all the shares. So all together they earn exactly what the market earns, <strong>before</strong> costs. If one does better than the market, another must do worse. Those who simply hold everything get the average. So the others <strong>as a group</strong> also get the average, no matter how clever they are. After costs they get less, because trading, research and advice have to be paid for.

William Sharpe wrote this down in 1991 on three pages. It needs no theory of markets, only the four basic operations of arithmetic. [[sharpe1991]]

And the data? Eugene Fama and Kenneth French examined the actively managed American share funds from 1984 to 2006. Together they lagged behind the market by about as much as they <strong>cost</strong>. [[fama2010]] Michael Jensen had already found the same in 1968. [[jensen1968]]

The difference sounds small: 1.5 percentage points a year. But it works like compound interest in Part 1, only in the wrong direction. Over 40 years it eats more than <strong>two fifths</strong> of the final amount. The fee does not care whether the year was good.

The first index fund for everyone was opened by John Bogle in 1976. Experts laughed about “Bogle’s folly”. Who would be content with the average?''', ('fees', 'What a small percentage eats.', 'Set the fee and the years.')),
 ('A Thousand Coin Tossers', '''
“But this fund has beaten the market ten years in a row!” That may well be. Imagine <strong>a thousand</strong> managers who decide by tossing a coin. After a year 500 are ahead, after two years 250, after three 125. After ten years there is still <strong>one</strong> left who has always won. That person is on the front page, writes a book and explains the method.

Press the button in the figure and wait for the stars. Then look at how they do in the <strong>following</strong> year: half win, half lose. The coin knows nothing of its fame.

This does not mean that there is no skill. It means that success alone does not prove it. One has to ask how many others tried, and how many stars pure chance would have produced. Fama and French did precisely that. They compared the real distribution of results with one from the dice. After costs there were hardly more winners than <strong>luck alone</strong> would explain. [[fama2010]]

How long must one watch? If somebody is really better by 2% a year and fluctuates around the market by 10%, it takes about <strong>100 years</strong> to be reasonably sure.''', ('stars', 'Stars made of chance.', 'Let the years pass and see who is still unbeaten.')),
 ('The Graveyard', '''
A leaflet says: “Our funds have beaten the market by 1.5% a year on average over the past 15 years.” Every number is correct. All the same it is misleading, for it speaks only of the funds that <strong>still exist</strong>.

Poor funds are closed or merged with better ones. Then they vanish from the statistics, together with their results. What remains looks like a school in which everyone who fails is struck off the register. All the others have passed.

This error is called <strong>survivorship bias</strong>. Edwin Elton and colleagues traced the lost funds in 1996 and put them back into the statistics. [[elton1996]] Later Mark Carhart and others found that the error grows with time: over more than 15 years, leaving out the dead makes the results look better by about <strong>one percentage point a year</strong>. [[carhart2002]] That is nearly as much as the whole difference one is arguing about.

One finds it everywhere once one looks for it. We hear about founders who left university and became rich, not about the others. We admire old houses and conclude that people used to build better. The bad ones have fallen down.''', ('grave', 'Only the living are counted.', 'Change how quickly poor funds are closed.')),
 ('Rules from the Past', '''
Today people let the computer search. It tests thousands of rules on past prices: buy when the average of the last 20 days is above that of the last 50, but only on Tuesdays. The best rule would have brought 30% a year. Is it good?

The figure uses prices from pure chance. There is <strong>nothing</strong> to be found in them. Nevertheless, with a hundred rules one finds a wonderful one, and with five hundred an even better one. The curve climbs like a staircase. Then comes the line behind which the future begins, and the staircase becomes a random walk.

The more one searches, the more certain it is that one finds something, and the <strong>less</strong> it means. Researchers have called it by a harsh name: pseudo-mathematics. A backtest without a note of how many attempts there were is worthless, they wrote. [[bailey2014]]

It is the same trap as in medicine and psychology when one tests until something turns out “significant”. In machine learning it is called overfitting. See <a href="null-hypothesis-p-values-and-effect-sizes.html">Null Hypothesis, p-Values and Effect Sizes</a>. The antidote is the same everywhere: keep some data back, look at them only <strong>once</strong>, and count your attempts honestly.''', ('test', 'The best of many rules.', 'Increase the number of attempts and look to the right of the line.')),
 ('What Remains', '''
So can one beat the market? Some do, by luck for certain and perhaps a few by skill. There is even a proof that it cannot be entirely impossible: if nobody could earn anything by research, nobody would do any, and then the prices would no longer be right. [[grossman1980]] Hard is not impossible. But whoever is told of an easy way should ask: how many tried it, who is missing from the list, and what does it cost?

Let us look back. Money has a date (Part 1), and with this alone one can take apart loans, bonds and shares (2–4). Prices stagger, and now and then wildly (5). Spreading helps, but not against everything (6). The size of a bet matters more than the bet (7). Risk can be handed on for a price that is given by the equation of heat (8). And a system of sensible people can behave senselessly (9).

These are not recipes. We have given <strong>no advice</strong>, and the prices were made up. What you do depends on things that no formula knows: when you will need the money, what depends on it, and how you sleep.

But perhaps there is one thing to take away. A surprising amount of finance is ordinary mathematics: a sum of powers, a random walk, a balance point, an equation from physics. It is not witchcraft. And whoever can follow the sums is harder to fool. If you would like to go on with chance itself, <a href="../series/chance-and-evidence-series.html">Chance and Evidence</a> is waiting.''', None)]
problems = [
 ('Two groups', 'A market earns 6%. Passive investors own 40% of it at a cost of 0.1%, active ones the rest at 1.1%. What do the active ones earn on average?', '6 − 1.1 = 4.9%. Their share does not matter. Both groups earn 6% before costs.'),
 ('Forty years', '10,000 euros grow at 6%, or at 4.5% after fees. What are they after 40 years?', '102,857 and 58,164 euros. The fee has taken 43%.'),
 ('Eight in a row', 'How many of 2,000 managers with a coin are ahead eight years in a row?', '2,000/2⁸ = about 8.'),
 ('How sure?', 'Someone is better by 3% a year with fluctuations of 12% around the market. After how many years is the lead twice as large as its uncertainty?', '3 × T = 2 × 12 × √T, so √T = 8 and T = 64 years.'),
 ('False alarms', 'You test 200 worthless rules, each with a 5% chance of looking good. How many look good?', 'About 10. The chance that none does is 0.95²⁰⁰ = 0.004%.'),
 ('The graveyard', 'Of 100 funds 30 are closed. The survivors were ahead by 1% a year, the others behind by 4%. What was the average?', '0.7 × 1 − 0.3 × 4 = −0.5%.')]
openq = [('What if everybody bought the index?', 'Then nobody would check prices any more. How many active investors a market needs is not known.'), ('Is there lasting skill?', 'A few funds have been ahead for so long that chance hardly explains it. They are usually closed to the public.'), ('Will machines find what people miss?', 'They find patterns faster, and false ones as well. And what is found disappears as soon as many use it.')]
tryit = [('Make a star.', 'Let everyone in a class stand up and toss a coin. Whoever gets tails sits down. Ask the last one about the method.'), ('Read the small print.', 'Look up the yearly cost of a fund and set it in Figure 3.'), ('Find a rule.', 'In Figure 6, go to 500 attempts and press the button several times. How often does the rule work afterwards?'), ('Look for the missing.', 'For the next success story you read, ask who is not mentioned in it.')]
myths = [('Good results in the past show skill.', 'With many participants chance produces the same results.'), ('1.5% in fees is little.', 'Over 40 years it takes more than two fifths of the final amount.'), ('A rule that worked for 20 years will go on working.', 'It depends on how many rules were tried before it was found.'), ('The average is for losers.', 'After costs the average beats most of those who try to beat it.')]
keys = ['Investors as a group earn the market’s return less their costs. That is arithmetic.', 'Small yearly fees add up like compound interest in reverse.', 'Among many participants there are always stars, even by pure chance.', 'If the failures disappear from the list, the rest looks too good.', 'A rule found by trying many must be tested on data it has never seen.']
quiz_intro = 'The last ten questions of the series.'
people = [
 ('Michael Jensen', '1939–2024<br>United States', 'The first great test of funds (1968)', 'Examined 115 funds and found no sign of skill after costs.'),
 ('John Bogle', '1929–2019<br>United States', 'The index fund for everyone (1976)', 'Was laughed at and saved investors billions in fees.'),
 ('Kenneth French', 'United States', 'Luck against skill (2010, with Eugene Fama)', 'Let ten thousand simulated worlds decide.'),
 ('Marcos López de Prado', 'Spain, United States', 'Warnings about backtests (2014)', 'Worked out how quickly searching leads to false discoveries.')]
REFS = {
 'jensen1968': ref('Jensen, M. C.', 1968, 'The performance of mutual funds in the period 1945–1964', '<em>The Journal of Finance</em>, 23: 389–416.'),
 'grossman1980': ref('Grossman, S. J. &amp; Stiglitz, J. E.', 1980, 'On the impossibility of informationally efficient markets', '<em>The American Economic Review</em>, 70: 393–408.'),
 'sharpe1991': ref('Sharpe, W. F.', 1991, 'The arithmetic of active management', '<em>Financial Analysts Journal</em>, 47: 7–9.'),
 'elton1996': ref('Elton, E. J., Gruber, M. J. &amp; Blake, C. R.', 1996, 'Survivorship bias and mutual fund performance', '<em>The Review of Financial Studies</em>, 9: 1097–1120.'),
 'carhart2002': ref('Carhart, M. M., Carpenter, J. N., Lynch, A. W. &amp; Musto, D. K.', 2002, 'Mutual fund survivorship', '<em>The Review of Financial Studies</em>, 15: 1439–1463.'),
 'fama2010': ref('Fama, E. F. &amp; French, K. R.', 2010, 'Luck versus skill in the cross-section of mutual fund returns', '<em>The Journal of Finance</em>, 65: 1915–1947.'),
 'bailey2014': ref('Bailey, D. H., Borwein, J. M., López de Prado, M. &amp; Zhu, Q. J.', 2014, 'Pseudo-mathematics and financial charlatanism: The effects of backtest overfitting on out-of-sample performance', '<em>Notices of the American Mathematical Society</em>, 61: 458–471.'),
 'longnow2018': ref('The Long Now Foundation', 2018, 'Warren Buffett wins million dollar long bet', 'longnow.org.')}
glossary = [
 G('Index fund', 'A fund that simply buys all the shares of a list in proportion, without choosing.', 'index funds'),
 G('Survivorship bias', 'The error of looking only at what is left over and forgetting what has disappeared.'),
 G('Backtest', 'A test of how a rule would have done in the past.', 'backtests')]
