title = 'Money Now or Money Later'
summary = 'Why 100 euros today are worth more than 100 euros in ten years, how interest grows on interest, and how to compare payments that lie far apart in time.'
stand = 'In his will, Benjamin Franklin left two cities a gift that they were not allowed to finish spending for two hundred years. He had done the sum beforehand.'
tags = ['finance', 'interest', 'mathematics', 'exponential-growth', 'economics']
glance = (
 'how interest grows on interest, where the number e hides in a bank account, what a future payment is worth today, and how to choose between two offers.',
 'only percentages and powers. No knowledge of finance.',
 'four interactive figures: a growing account, a year cut into slices, a shrinking future and three offers, plus six worked problems.')
sections = [
 ('A Gift for the Year 1990', '''
Benjamin Franklin died in Philadelphia on 17 April 1790. In an addition to his will he left 1,000 pounds each to Boston and to Philadelphia. The money was to be lent to young craftsmen at 5% interest, and the interest was to be lent out again. After a hundred years, Franklin had worked out, each fund would hold <strong>131,000 pounds</strong>. A part could then be spent on public works. The rest was to go on growing for another hundred years. [[yenawine2010]]

Things did not go quite so smoothly. Craftsmen died, moved away or did not pay. Yet in 1990 there were still nearly 5 million dollars in Boston and about 2 million in Philadelphia. The money went to schools, students and a science museum.

Franklin’s sum rests on one idea, and all of finance rests on it as well: <strong>money has a date</strong>. A pound today and a pound in a hundred years are not the same thing. In this series we follow the idea a long way, from the savings account to the stock market and the crash.

One remark before we start. This series explains <strong>how things work</strong>. It does not tell you what to do with your money. All prices and rates in the figures are made up.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From clay tablets to the theory of interest.', 'The points are in order but not to scale.')),
 ('Interest on Interest', '''
Lend 100 euros at 5% a year. After one year you get 5 euros. If you take them out each year, you have 5 euros every year, and the account grows in a <strong>straight line</strong>. That is simple interest.

If you leave them in, the second year earns 5% on 105 euros, so 5.25. The third earns 5.51. Each year multiplies the account by 1.05. After n years it holds 100 × 1.05ⁿ. That is <strong>compound interest</strong>.

At first hardly anything is to be seen of the difference. After ten years it is 163 euros against 150. After a hundred years it is 13,150 against 600. That is Franklin’s factor of 131.

A rule of thumb helps: divide 72 by the rate in percent, and you get the years for <strong>doubling</strong>. At 6% it takes 12 years. More than 3,500 years ago pupils in Babylonia already worked out how long money takes to double at 20%. Their clay tablet says about 3.79 years. The exact value is 3.80. [[maor1994]]

Our feeling is bad at this. Asked to guess, most people draw something close to the straight line. Households with this error save less and borrow more. [[stango2009]]''', ('grow', 'An account left alone.', 'Set the rate and the years, and compare the straight line with the curve.')),
 ('The Year in Slices', '''
A lender could be cleverer. Instead of 100% once a year, take 50% twice. One euro becomes 1.50 and then 2.25, not 2. With 12 slices it is 2.61, with 365 it is 2.71. Does it grow beyond all bounds if one slices finely enough?

Jacob Bernoulli asked this question in Basel in the 1680s. The answer is no. The value creeps up to <strong>2.71828…</strong> and no further. Today this number is called <strong>e</strong>. It first appeared not in physics but in a question about interest. [[maor1994]]

For ordinary rates the effect is small. At 5% a year, daily slices give 5.13%. But it explains the small print: a card that charges 1.5% a <strong>month</strong> does not cost 18% a year but 1.015¹², which is 19.6%.

So one should compare only rates for the same length of time. The true rate for a whole year, with all interest on interest, is called the <strong>effective</strong> rate.''', ('slices', 'One year, cut finer and finer.', 'More slices give more, but there is a ceiling.')),
 ('The Shrinking Future', '''
Now turn the sum round. If 100 euros become 163 in ten years at 5%, then a promise of 163 euros in ten years is worth <strong>100 euros today</strong>. For whoever has 100 today can turn them into 163 by then.

This is called the <strong>present value</strong>. To find it one divides by 1.05 once for each year. One also says that the payment is <em>discounted</em>. The far future shrinks until almost nothing is left. At 5%, 1,000 euros in 50 years are worth 87 euros today. At 10% they are worth only 8.50.

Why should later be worth less at all? Irving Fisher gave two reasons in 1930. People are impatient and would rather have things now. And today’s money can be put to work, in a machine, an orchard or a shop, so that more comes out later. [[fisher1930]] A third reason is that the one who promises may not be there any more. We leave that for Part 3.

The rate also decides about more than money. How much should we spend today to prevent damage from climate change in the year 2100? With 1% the answer is quite different from that with 5%. Experts have been arguing about this small number for decades.''', ('today', 'What 1,000 euros later are worth now.', 'Raise the rate and watch the future shrink.')),
 ('Three Offers', '''
You have won a prize. You may choose: <strong>10,000 euros now</strong>, or <strong>1,400 euros a year</strong> for ten years, or <strong>20,000 euros in ten years</strong>.

The last sounds like the most. But the amounts have different dates and must not simply be added up or compared. First bring them all to the same day. Discount every payment to today and add up. This is the most useful sum in finance. Companies decide in this way whether to build a factory. Courts work out compensation with it.

The result depends on the rate. At 0% the 20,000 win. As the rate rises, both later offers fall, and somewhere the 10,000 now overtake them. The rate at which an offer is just as good as the money now is called its <strong>internal rate of return</strong>. For the last one it is 7.2%, since at this rate money doubles in ten years.

The first to calculate in this way with uncertain payments was the astronomer Edmond Halley, known for his comet. In 1693 he used the lists of deaths of the city of Breslau to work out what a pension <strong>for life</strong> is worth. He discounted each year’s payment and multiplied it by the chance that the person is still alive. [[halley1693]] All life insurance has been built on this ever since.''', ('offers', 'Which prize would you take?', 'Move the rate and see which offer is ahead.')),
 ('Rising Prices', '''
One thing still disturbs the sum. If everything becomes dearer, a euro later buys less. If your account earns 3% and prices rise by 2%, you can buy only about 1% more after a year. This is called the <strong>real</strong> rate. If prices rise faster than the account, you grow richer in numbers and poorer in bread.

Franklin’s fund shows it as well. Pounds of 1790 and dollars of 1990 cannot be compared directly. Still, a great deal was left over.

With these two tools, growing forwards and shrinking backwards, one can already take apart most financial contracts. The most common of all is the one with which people buy a house. It hides a surprise: in the first year, almost everything you pay disappears. More about that in <a href="the-true-cost-of-a-loan.html">Part 2</a>.''', None)]
problems = [
 ('Franklin’s sum', 'What do 1,000 pounds become in 100 years at 5%?', '1,000 × 1.05¹⁰⁰ = 131,501 pounds. Franklin had calculated correctly.'),
 ('Doubling', 'How long does money take to double at 3%? Compare the rule of 72 with the exact value.', '72/3 = 24 years. Exactly: ln 2 / ln 1.03 = 23.4 years.'),
 ('By the month', 'A shop charges 2% a month. What is that in a year?', '1.02¹² = 1.268, so 26.8% and not 24%.'),
 ('A promise', 'Someone promises you 5,000 euros in 8 years. Your rate is 4%. What is the promise worth today?', '5,000 / 1.04⁸ = 5,000 / 1.3686 = 3,653 euros.'),
 ('For ever', 'A foundation is to pay out 1,000 euros every year, for ever, at 4%. How much must it have today?', '1,000 / 0.04 = 25,000 euros. The interest pays the prize and the money itself is never touched.'),
 ('Bread', 'Your savings earn 2%, and prices rise by 5%. How much more or less can you buy after a year?', '1.02 / 1.05 = 0.971, so about 2.9% less.')]
openq = [('Which rate for the distant future?', 'For damage in a hundred years economists propose rates between about 1% and 5%. The answers differ by a factor of fifty.'), ('How impatient are people really?', 'In experiments many prefer 100 euros today to 110 tomorrow, but not 100 in a year to 110 in a year and a day. A fixed rate does not describe that.'), ('Why did interest rates fall for so long?', 'Over the centuries interest rates have tended to fall. Whether this will go on is disputed.')]
tryit = [('Guess first.', 'Ask friends what 100 euros become in 40 years at 7%. Then tell them: about 1,500.'), ('Look for the ceiling.', 'In Figure 4, go from yearly to hourly and watch how little the last step adds.'), ('Find the crossing.', 'In Figure 6, look for the rate at which the prize now is as good as the 1,400 a year.'), ('Fold paper.', 'Fold a sheet as often as you can. The number of layers doubles each time. That is 100% interest per fold.')]
myths = [('Ten years at 7% make 70%.', 'They make 97%, because of the interest on interest.'), ('1% a month is 12% a year.', 'It is 12.7%.'), ('If interest is added more and more often, the money grows without limit.', 'It approaches a ceiling given by e.'), ('20,000 later are always better than 10,000 now.', 'It depends on the rate and on how long later is.')]
keys = ['Money has a date. Only amounts of the same date can be compared.', 'Compound interest multiplies: after n years the factor is (1 + r)ⁿ.', 'The years for doubling are about 72 divided by the rate in percent.', 'Present value: divide a later payment by (1 + r) once for each year.', 'What counts in the end is what the money can buy.']
quiz_intro = 'Ten quick questions on money and time.'
people = [
 ('Benjamin Franklin', '1706–1790<br>United States', 'A gift for 200 years', 'Trusted in compound interest and proved largely right.'),
 ('Jacob Bernoulli', '1655–1705<br>Switzerland', 'Interest without pause', 'Met the number e before it had a name.'),
 ('Edmond Halley', '1656–1742<br>England', 'The value of a pension for life (1693)', 'Joined interest with chance.'),
 ('Irving Fisher', '1867–1947<br>United States', '<em>The Theory of Interest</em> (1930)', 'Explained why there is interest. Lost a fortune in the crash of 1929.')]
REFS = {
 'halley1693': ref('Halley, E.', 1693, 'An estimate of the degrees of the mortality of mankind, drawn from curious tables of the births and funerals at the city of Breslaw', '<em>Philosophical Transactions of the Royal Society</em>, 17: 596–610.'),
 'fisher1930': ref('Fisher, I.', 1930, 'The Theory of Interest', 'Macmillan, New York.'),
 'maor1994': ref('Maor, E.', 1994, 'e: The Story of a Number', 'Princeton University Press.'),
 'stango2009': ref('Stango, V. &amp; Zinman, J.', 2009, 'Exponential growth bias and household finance', '<em>The Journal of Finance</em>, 64: 2807–2849.'),
 'yenawine2010': ref('Yenawine, B. H. &amp; Costello, M. R.', 2010, 'Benjamin Franklin and the Invention of Microfinance', 'Pickering &amp; Chatto, London.')}
glossary = [
 G('Compound interest', 'Interest that is paid on earlier interest as well. The money is multiplied by the same factor each year.'),
 G('Present value', 'What a later payment is worth today: the amount one would have to invest now to have it then.', 'present values'),
 G('Internal rate of return', 'The interest rate at which a series of payments is worth exactly what it costs.')]
