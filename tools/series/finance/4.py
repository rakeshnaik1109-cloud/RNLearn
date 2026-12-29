title = 'What Is a Company Worth?'
summary = 'A share promises nothing, and yet it has a price. How a price comes about, why it should equal all future dividends, and why prices jump about far more than the companies behind them.'
stand = 'In August 1602 anybody in Amsterdam could sign up for a share in a trading company. Even maids did. Eight years later the first profit arrived, partly in spices.'
tags = ['finance', 'shares', 'economics', 'mathematics', 'history']
glance = (
 'how buyers and sellers make a price, why a share is a sum of all dividends to come, what a high price assumes about the future, and how far price and value can drift apart.',
 'the present value from Part 1. Part 3 helps.',
 'four interactive figures: a market with orders, a staircase of dividends, a price that wants to be earned and a restless market, plus six worked problems.')
sections = [
 ('Shares on a Bridge', '''
A voyage to the spice islands took two years, cost a fortune and often ended on a reef. No merchant wanted to bear that alone. In August 1602 the new Dutch East India Company therefore opened a book in Amsterdam. Anyone could enter a sum and own a <strong>share</strong>. More than a thousand people signed, rich merchants as well as craftsmen and maids. [[petram2014]]

Something was new here. The money could not be taken back out of the company. But the share could be <strong>sold</strong> to somebody else, by a simple entry in the book. Before the first ship had returned, people were already trading on the New Bridge by the harbour, in wind and rain. A stock market had come into being.

The first dividend did not come until 1610, and it was paid partly in <strong>mace</strong>, a spice. By then somebody had already bet on falling prices. In 1609 the merchant Isaac Le Maire and his partners sold shares they did not own at all, spread bad news and hoped to buy them back cheaply. They lost. The authorities forbade such sales, and nobody kept to it.

So all the ingredients were there at once: shares, dividends, rumours, bets and bans. What was missing was an answer to a simple question. What is such a share <strong>worth</strong>?''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Four hundred years of shares.', 'The points are in order but not to scale.')),
 ('A Price Is Made', '''
Nobody fixes the price of a share. There is a list. On one side stand the buyers: “I will take 300 at 99.90.” On the other side the sellers: “I will give 200 at 100.10.” As long as the highest bid is below the lowest offer, <strong>nothing</strong> happens.

A trade comes about when somebody loses patience and takes what is there. If you want 50 shares at once, you pay 100.10. If you want 2,000, the first offer is not enough. You eat your way up the list, and at the end the price is <strong>higher</strong> than before. You have moved it yourself.

So the price in the news is only the price of the <strong>last</strong> trade, often of a few shares. If one multiplies it by all the shares, one gets the value of the company on the market. But this sum could never be obtained if everybody wanted to sell at once.

The gap between bid and offer is a small toll for haste. In nervous times the list becomes thin. Then a medium order is enough to make the price jump.''', ('book', 'The list of orders.', 'Buy or sell and see how the price gives way.')),
 ('A Staircase of Dividends', '''
Why does anyone buy at all? To sell at a higher price later? But the next buyer has to have a reason as well. Follow this chain to the end, and only one thing remains that really comes out of the company: the <strong>dividends</strong>.

John Burr Williams drew the conclusion in 1938: a share is worth the sum of all future dividends, each discounted to today. [[williams1938]] It is the bond from Part 3, except that the coupons are uncertain, may grow and never end.

If the dividend grows by the same percentage each year, there is a short formula, named after Myron Gordon: [[gordon1959]] <strong>price = next dividend / (rate − growth)</strong>. With 4 euros, a rate of 7% and a growth of 3%, that is 4/0.04 = 100 euros.

The formula hides a wild creature. What counts is the <strong>difference</strong> between two numbers that nobody knows exactly. If growth is 4% instead of 3%, the share is worth 133 euros. At 5% it is 200. A single percentage point doubles the value. That is why honest people can disagree so strongly about the same company.

And one more thing can be read off: the next ten years make up only about a third. Most of the value lies far away in the mist.''', ('stairs', 'Every dividend at its value today.', 'Change growth and rate a little and watch the price.')),
 ('What Must Come True', '''
One often hears: “The share costs 40 times the yearly profit. That is expensive.” Is it? One can turn the question round. Do not ask what the company is worth, but what would have to <strong>happen</strong> for the price to be right.

A company with steady business that grows by 2% a year is worth about 17 times its yearly profit if one asks for 8% a year. If it costs 40 times, the profit must grow <strong>much</strong> faster for years. The figure works out how much.

This has a surprising consequence. A company can develop splendidly and its share can fall all the same, because even more had been expected. And a miserable company can bring its owners joy if everyone had written it off. What moves the price is not whether the news is good but whether it is <strong>better than expected</strong>.

The other way round, one should not forget that a growing company also needs money for new machines. Growth is worth something only if it brings in more than it costs.''', ('expect', 'What the price assumes.', 'Choose a price and see how fast the profits must grow.')),
 ('Price and Value', '''
Can one check whether prices are right? For the past, yes. One knows which dividends came later. In 1981 Robert Shiller worked out for every year since 1871 what American shares <strong>would have been worth</strong> if one had known the dividends that followed. [[shiller1981]] The curve is almost smooth. The real prices danced wildly around it, <strong>five to thirteen times</strong> too strongly for the news to explain it.

For some this proved that markets are driven by moods. Others objected that it is not only dividends that fluctuate but also the rate people demand. In bad times everyone wants safety, and the same dividend is worth less to them. In 2013 Shiller received the Nobel Prize for economics, together with Eugene Fama, who sees it almost the other way round. The dispute has not been settled.

Both agree on one point: it does not help much to know that a price is too high. It can stay so for years and rise further. Whoever bets against it needs patience and a great deal of money, as Isaac Le Maire found out.''', ('moods', 'A smooth value and a restless price.', 'Give the market stronger moods.')),
 ('A Few Winners', '''
How do shares do in the long run? On average, well. In the American data since 1926 they earned clearly more than safe paper. But the average deceives. Hendrik Bessembinder looked at each of the roughly 26,000 shares individually. More than half earned <strong>less</strong> over their lifetime than a safe loan to the state. The whole gain of the market came from the best <strong>4%</strong>. [[bessembinder2018]]

One cannot lose more than everything, but one can win a hundredfold. That is why a few giants pull up the average, and most lie below it.

Could one pick out the winners in advance? For that one would have to know something about tomorrow’s price. In 1900 a young man in Paris claimed that this is impossible in principle, and on the way he discovered a piece of physics before the physicists did. He is the subject of <a href="the-drunkards-walk-of-prices.html">Part 5</a>.''', None)]
problems = [
 ('Gordon’s formula', 'The next dividend is 3 euros, it grows by 2% a year, and you ask for 8%. What is the share worth to you?', '3/(0.08 − 0.02) = 50 euros.'),
 ('A small correction', 'What if growth is 3% instead of 2%?', '3/0.05 = 60 euros. One point makes 20%.'),
 ('Reading a price', 'The share costs 75 euros, the dividend is 3 euros and you ask for 8%. What growth does the price assume?', '0.08 − 3/75 = 4% a year, for ever.'),
 ('The large order', 'On offer are 200 shares at 50.00, 300 at 50.20 and 500 at 50.50. You want 600. What do you pay on average?', '(200 × 50 + 300 × 50.20 + 100 × 50.50)/600 = 50.18 euros. The last price is 50.50.'),
 ('Value on the market', 'A company has 40 million shares at 25 euros. What is it worth on the market, and what does a fall by 4% cost its owners?', '1 billion euros, and 40 million euros. Not a single machine has changed.'),
 ('Before and after', 'A share costs 80 euros. Tomorrow 2 euros of dividend are paid. What should it cost afterwards?', 'About 78 euros. The money has left the company.')]
openq = [('Why do shares earn so much more than bonds?', 'The gap was larger in the past than the usual fear of risk can explain. The riddle has been known since 1985.'), ('What makes prices swing?', 'Moods, changing fear of risk, or rare disasters? Each explanation fits some of the data.'), ('What is an idea worth?', 'Factories can be counted. Programs, brands and data cannot, and today they make up most of the value of large companies.')]
tryit = [('Hold an auction.', 'Give ten friends a jar of coins and let each write down a bid. The highest is usually more than what is inside.'), ('Push the market.', 'In Figure 3, compare the same order in the quiet and in the nervous market.'), ('Touch the edge.', 'In Figure 4, let growth creep up to the rate.'), ('Read a price.', 'Look up how many times its yearly profit a share costs, and use Figure 5.')]
myths = [('A share for 5 euros is cheaper than one for 500.', 'It depends on how many shares there are. A cake cut into more pieces is not cheaper.'), ('Good companies are good shares.', 'Only if the price does not already contain it.'), ('Money invested on the stock market flows into the companies.', 'Mostly it flows to the previous owner. The company gets money only when it issues new shares.'), ('For every buyer there is a seller, so nothing can move.', 'The numbers are equal. But the price at which they agree changes.')]
keys = ['A price comes about when a buyer and a seller agree. Large orders move it.', 'The value of a share is the sum of all future dividends, discounted to today.', 'Small changes in growth or rate change it a great deal.', 'A price contains expectations. News matters only as far as it differs from them.', 'Prices swing far more than dividends. Most of the gain comes from a few companies.']
quiz_intro = 'Ten quick questions on owning.'
people = [
 ('Isaac Le Maire', 'c. 1558–1624<br>Southern Netherlands', 'The first great bet on falling prices (1609)', 'Sold what did not belong to him, and lost.'),
 ('John Burr Williams', '1900–1989<br>United States', 'Value from dividends (1938)', 'Said that a cow is worth her milk and a hen her eggs.'),
 ('Robert Shiller', 'United States', 'Prices that swing too much (1981)', 'Compared a hundred years of prices with what came later. Nobel Prize 2013.'),
 ('Hendrik Bessembinder', 'United States', 'A few winners (2018)', 'Counted what each single share had really earned.')]
REFS = {
 'williams1938': ref('Williams, J. B.', 1938, 'The Theory of Investment Value', 'Harvard University Press.'),
 'gordon1959': ref('Gordon, M. J.', 1959, 'Dividends, earnings, and stock prices', '<em>The Review of Economics and Statistics</em>, 41: 99–105.'),
 'shiller1981': ref('Shiller, R. J.', 1981, 'Do stock prices move too much to be justified by subsequent changes in dividends?', '<em>The American Economic Review</em>, 71: 421–436.').replace('?."', '?"'),
 'petram2014': ref('Petram, L.', 2014, 'The World’s First Stock Exchange', 'Columbia University Press.'),
 'bessembinder2018': ref('Bessembinder, H.', 2018, 'Do stocks outperform Treasury bills?', '<em>Journal of Financial Economics</em>, 129: 440–457.').replace('?."', '?"')}
glossary = [
 G('Dividend', 'The part of a company’s profit that is paid out to the owners of its shares.', 'dividends'),
 G('Order book', 'The list of all bids to buy and offers to sell that are waiting on a market.', 'order books'),
 G('Dividend discount model', 'The rule that a share is worth the sum of its future dividends, each discounted to today.')]
