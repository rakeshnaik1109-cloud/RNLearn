title = 'The True Cost of a Loan'
summary = 'Every instalment is split into interest and repayment. At first nearly all of it is interest. Why this is so, what a little extra does, and how a rate can hide its true size.'
stand = 'In the 1930s a thousand American families lost their homes every working day. Many had borrowed for only five years. What was missing was a good formula.'
tags = ['finance', 'loans', 'interest', 'mathematics', 'economics']
glance = (
 'how an instalment is worked out, why debts shrink slowly at first, what an extra payment does, how a flat rate hides the true one, and why the smallest payment is a trap.',
 'Part 1, above all the present value.',
 'four interactive figures: a house paid off year by year, a loan you repay early, a rate in disguise and a card that never empties, plus six worked problems.')
sections = [
 ('A Thousand Homes a Day', '''
Whoever wanted to buy a house in America in the 1920s usually got a loan for three to five years. During this time one paid only the interest. At the end the <strong>whole</strong> debt was due at one stroke. That was no problem as long as one simply got a new loan.

Then came the Great Depression. The banks no longer renewed anything. Between 1931 and 1935 about <strong>250,000 homes a year</strong> were seized. [[green2005]] That is a thousand on every working day.

The state stepped in, bought up bad loans from 1933 on and turned them into a type that had existed before but had been rare: equal payments every month for many years, and at the end the debt is <strong>gone</strong>. No large sum is waiting at the end. Today house loans work like this in much of the world.

The new type is a blessing. But it holds a surprise for everyone who looks at the first statement. One has paid for a whole year, and the debt has hardly moved.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From secret tables to the small print.', 'The points are in order but not to scale.')),
 ('Where the Money Goes', '''
You borrow 200,000 euros at 4% for 30 years. In the first month the interest is 4% of 200,000, divided by 12: that is <strong>667 euros</strong>. The instalment is 955 euros. So only 288 euros are left to reduce the debt.

In the next month the debt is a little smaller, so the interest is a little lower and the repayment a little higher. This goes on and on. Repayment grows like compound interest, slowly at first and then faster and faster. Only after about <strong>13 years</strong> does more go to repayment than to interest.

Nobody is cheating here. The bank always charges the same rate on what is still owed. At the beginning simply a great deal is owed.

How is the instalment found? With Part 1. The loan is worth 200,000 euros today. So all 360 instalments, each discounted to today, must add up to exactly 200,000. There is only one amount for which this works. Tables for this were once guarded by merchants as a trade secret. In 1582 Simon Stevin printed his in Antwerp for everyone. [[stevin1582]]''', ('split', 'Interest and repayment, year by year.', 'Change the rate and the term. Red is for the bank, blue is for you.')),
 ('A Little More Each Month', '''
What if one pays a little more? The extra goes <strong>entirely</strong> into repayment. The interest has already been covered. From then on the debt is smaller, so each later instalment repays more as well.

In our example, 100 euros more a month shorten the 30 years by <strong>five years</strong> and save about 27,000 euros in interest. The earlier the extra comes, the more it does. A euro repaid in the first year saves interest for 29 years. In the last year it saves almost nothing.

One should think of it as a savings account. Repaying early earns exactly the rate of the loan, and it earns it <strong>for certain</strong>. Whether that is better than something else depends on what else is on offer. And on the contract: many banks charge a fee if the money comes back early, because they had counted on the interest.''', ('early', 'Free five years sooner.', 'Add something every month, or pay a lump sum once.')),
 ('A Rate in Disguise', '''
A dealer offers a motorbike: 1,200 euros, payable in 12 instalments, “only <strong>10% interest</strong>”. The sum on the paper is simple: 10% of 1,200 is 120. So 1,320 divided by 12, which is 110 euros a month.

But you do not owe 1,200 euros for the whole year. After six months half has been paid back, and yet interest is still being charged on all of it. On average you owe only a little more than <strong>half</strong>. So the true rate is almost twice as high, about 18 to 20%.

This is called a <strong>flat rate</strong>. It is not forbidden everywhere, but it cannot be compared with an ordinary rate. For this reason many countries require the <strong>annual percentage rate</strong> to be stated, with all fees, calculated from the present value as in Part 1. In the United States such a law has existed since 1968.

The size of the error is surprising. When people are asked to estimate the rate from the instalments, nearly all guess too low. [[stango2009]]''', ('flat', 'What does “10%” mean?', 'Compare the rate on the poster with the true one.')),
 ('The Smallest Payment', '''
A credit card asks for only a small part each month, for example 2.5% of the debt. That is friendly, and it is <strong>dangerous</strong>. If the card costs 1.5% a month, only 1% goes into repayment. And since the payment shrinks along with the debt, the end moves further and further away.

A debt of 3,000 euros takes more than <strong>20 years</strong> in this way, and the interest comes to more than the purchase itself. Whoever keeps paying the first instalment of 75 euros, instead of letting it shrink, is finished after about five years.

The printed minimum also works on the mind. It is a number to hold on to, and it pulls payments down. In an experiment people paid clearly <strong>less</strong> when a smallest payment was shown on the bill. [[stewart2009]] In real accounts, about three in ten people pay just the minimum or very little more, some of them simply because this number is on the bill. [[keys2019]] The mathematics is the same as for the house. Only the rate is five times as high.''', ('card', 'The card that never empties.', 'Compare the smallest payment with a fixed one.')),
 ('The Other Side', '''
A loan has two sides. For the borrower it is a debt. For the lender it is a <strong>stream of payments</strong> with a date on each one, and one can give it a value, as with the prizes in Part 1. Such a stream can also be sold. Whoever buys it gets the instalments from then on.

Banks have done this with house loans on a grand scale. They tied thousands of them together into parcels and sold them on. In 2008 this nearly destroyed the financial system. We come to that in Part 9.

The largest borrower of all does not go to a bank. It prints its promise on paper and sells it to anyone who wants it: the state. In <a href="lending-to-a-government.html">Part 3</a> we lend it money and learn why such paper can lose value although every payment arrives on time.''', None)]
problems = [
 ('The first month', 'You owe 150,000 euros at 3.6% a year. The instalment is 700 euros. How much goes into repayment in the first month?', 'Interest: 150,000 × 0.036/12 = 450 euros. Repayment: 250 euros.'),
 ('The instalment', 'What is the monthly instalment for 10,000 euros at 1% a month over 24 months?', '10,000 × 0.01 / (1 − 1.01⁻²⁴) = 100 / 0.2124 = 471 euros.'),
 ('All of it', 'How much interest is paid in total on this loan?', '24 × 470.73 = 11,298 euros, so about 1,298 euros.'),
 ('Never', 'A debt of 5,000 euros costs 2% a month. At what instalment does it never shrink?', 'At 100 euros or less. That covers only the interest.'),
 ('Fees', 'You borrow 1,000 euros for one year at 5%, but a fee of 40 euros is taken off at once. What is the true rate?', 'You receive 960 and pay back 1,050: 1,050/960 = 1.094, so 9.4%.'),
 ('Buying time', 'A loan can run for 15 or for 30 years. Is the instalment for 15 years twice as high?', 'No. At 4% on 200,000 euros it is 1,479 instead of 955 euros, only 55% more, because far less interest is paid.')]
openq = [('How should costs be shown?', 'A rate, a sum in euros or a date for the end? Which of them helps people most is still being tested.'), ('Fixed or floating?', 'In some countries the rate of a house loan is fixed for 30 years, in others it changes every few months. Who should bear the risk is a political question.'), ('Do small loans help the poor?', 'Tiny loans to people without a bank were celebrated for years. Careful experiments found some benefit, but no way out of poverty.')]
tryit = [('Read a statement.', 'Look at a real loan statement and find the line with interest and the line with repayment.'), ('Find the turning point.', 'In Figure 3, look for the year in which blue overtakes red. Then raise the rate.'), ('Unmask an advertisement.', 'Take an offer with instalments and work out the true rate with Figure 5.'), ('Halve the end.', 'In Figure 4, find the extra payment that halves the 30 years.')]
myths = [('After half the time, half the debt is paid.', 'At 4% over 30 years only 35% is paid after 15 years.'), ('The bank takes its interest first and is cheating.', 'It charges the same rate on the remaining debt each month. At first that is a lot.'), ('A lower instalment means a cheaper loan.', 'Often it only means a longer one, and that costs more in total.'), ('Paying the minimum is enough.', 'It keeps the account in order and the debt alive.')]
keys = ['The instalment is chosen so that all payments, discounted to today, equal the loan.', 'Interest is charged on what is still owed, so it is large at first.', 'An extra payment goes entirely into repayment. The earlier, the better.', 'A flat rate is about half the true rate.', 'Compare loans by their annual percentage rate, not by the instalment.']
quiz_intro = 'Ten quick questions on debts.'
people = [
 ('Simon Stevin', '1548–1620<br>Flanders, Netherlands', 'Printed tables of interest (1582)', 'Made a secret of the merchants public. Also spread decimal fractions.'),
 ('Johan de Witt', '1625–1672<br>Netherlands', 'The value of life annuities (1671)', 'A head of government who calculated the debts of the state himself.'),
 ('Susan Wachter', 'United States', 'The history of the house loan', 'Showed how different countries share out the risk.'),
 ('Neil Stewart', 'Great Britain', 'The pull of the smallest payment (2009)', 'Found that a printed number changes what people pay.')]
REFS = {
 'stevin1582': ref('Stevin, S.', 1582, 'Tafelen van Interest', 'Plantin, Antwerp.'),
 'green2005': ref('Green, R. K. &amp; Wachter, S. M.', 2005, 'The American mortgage in historical and international context', '<em>Journal of Economic Perspectives</em>, 19(4): 93–114.'),
 'stango2009': ref('Stango, V. &amp; Zinman, J.', 2009, 'Exponential growth bias and household finance', '<em>The Journal of Finance</em>, 64: 2807–2849.'),
 'stewart2009': ref('Stewart, N.', 2009, 'The cost of anchoring on credit-card minimum repayments', '<em>Psychological Science</em>, 20: 39–41.'),
 'keys2019': ref('Keys, B. J. &amp; Wang, J.', 2019, 'Minimum payments and debt paydown in consumer credit cards', '<em>Journal of Financial Economics</em>, 131: 528–548.')}
glossary = [
 G('Annual percentage rate', 'The true yearly cost of a loan, with fees, worked out from the dates of all payments.', 'annual percentage rates'),
 G('Flat rate', 'A rate charged on the whole original loan although part of it has been paid back. The true rate is almost twice as high.', 'flat rates')]
