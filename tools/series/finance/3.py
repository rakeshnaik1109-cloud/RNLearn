title = 'Lending to a Government'
summary = 'A bond is a loan cut into pieces of paper. Why its price falls when interest rates rise, how a seesaw explains how far, and what a lender is paid for the risk of losing everything.'
stand = 'In a library at Yale lies a goatskin from the year 1648. It is a loan to a Dutch water board. The interest is still being paid.'
tags = ['finance', 'bonds', 'interest', 'economics', 'mathematics']
glance = (
 'what a bond is, why its price moves against the interest rate, what the centre of gravity of a payment stream says, and what one is paid for lending to a shaky borrower.',
 'the present value from Part 1.',
 'four interactive figures: a price seesaw, a balance beam of payments, a bond on its way to the end and a hundred borrowers, plus six worked problems.')
sections = [
 ('The Goatskin', '''
On 15 May 1648 the water board <em>Lekdijk Bovendams</em> in the Netherlands borrowed 1,000 guilders to look after the dyke on the river Lek. As a receipt it issued a document on goatskin. It promised interest <strong>for ever</strong>, to whoever presents the skin. A date for repayment was not mentioned.

In 2003 Yale University bought the document as a historical piece. In 2015 a curator took it to the Netherlands. The successor of the water board checked it and paid <strong>136.20 euros</strong>, the interest for twelve years. [[yale2015]] Wars, revolutions and three currencies had passed over it, and the promise still held.

Such a paper is called a <strong>bond</strong>: a loan that has been cut into pieces which can be bought and sold. States, cities and large companies borrow in this way. Whoever holds the paper gets the interest, called the <strong>coupon</strong>, because one used to cut a coupon off the sheet, and at the end the amount printed on it.

It sounds dull. But bonds brought down a large American bank within two days in March 2023, although not one of the promises had been broken. How can that be?''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Eight hundred years of borrowing.', 'The points are in order but not to scale.')),
 ('The Seesaw', '''
You buy a bond for 100 euros. It pays 3 euros a year for ten years and then 100 euros back. That is fair as long as interest rates are at 3%.

The next day rates rise to <strong>5%</strong>. New bonds now pay 5 euros a year. You want to sell yours. Who will pay 100 euros for 3 a year, if 5 are to be had next door? Nobody. You have to lower the price until the buyer gets 5% a year as well. That happens at <strong>84.56 euros</strong>.

The sum is the one from Part 1: discount each payment at the new rate and add up. A higher rate makes later payments smaller, so the price falls. If rates fall, the price rises. <strong>Rate and price sit on a seesaw.</strong>

The rate that fits the price is called the <strong>yield</strong>. When the news says that the yields of government bonds have risen, it means that their prices have fallen. The two sentences say the same thing.

The payments themselves have not changed by a cent. Whoever waits to the end gets everything that was promised. But whoever has to sell <strong>today</strong> has lost.''', ('seesaw', 'Price against rate.', 'Move the market rate and see what an old bond is worth.')),
 ('A Balance Beam of Payments', '''
How strongly does a price react? A bond that ends next year hardly notices. One that runs for thirty years swings wildly. The term alone is not enough, however, since the coupons come earlier.

In 1938 Frederick Macaulay found the right measure, almost in passing. [[macaulay1938]] Imagine a beam with the years marked on it. At each year hangs a weight: the present value of the payment that arrives then. The point where the beam <strong>balances</strong> is the average time one waits for one’s money. He called it <strong>duration</strong>.

Anyone who has met the centre of mass in physics will recognise it. And as often, the balance point has a second meaning: it is the <strong>slope</strong>. If the rate rises by one percentage point, the price falls by about as many percent as the duration has years. With a duration of 8 years that is about 8%.

It is only a tangent. For large jumps the true curve lies above it: one loses a little less than expected and gains a little more. This gift is called <strong>convexity</strong>.''', ('beam', 'Where the payments balance.', 'Change term, coupon and rate and watch the balance point.')),
 ('Everything Ends at 100', '''
So was the bank’s loss real? Let us follow a bond through its life. Every day the rates jump about a little, and the price with them. At first the swings are large. But the end comes nearer, there is less and less to discount, and the price is drawn towards <strong>100</strong> as if on a rubber band.

Silicon Valley Bank had put the money of its customers into long bonds when rates were very low. Then rates rose faster than they had for forty years. The bonds were safe, and at the end they would have paid in full. But the customers wanted their money <strong>now</strong>. The bank had to sell and made a loss of 1.8 billion dollars. When this became known, customers asked for 42 billion back on a single day, 9 March 2023. The next morning the bank was closed. [[fed2023]]

It had lent for a long time and borrowed for a short time. That is what all banks do. We shall see in Part 9 why it is useful, and why it can end so badly.

A bond without any end, like the goatskin, never returns to 100. Its price is simply the coupon divided by the rate. If the rate doubles, the price halves.''', ('life', 'The life of a bond.', 'Draw new interest rates and compare a short bond with a long one.')),
 ('Lending to the Shaky', '''
Up to now everybody has paid. But some do not. States as well have stopped paying again and again. France did so eight times between 1500 and 1800. [[reinhart2009]]

Suppose that of 100 borrowers <strong>three fail</strong> each year, and that then 40% of the loan can still be saved. A lender then loses about 1.8% a year on average. If safe loans pay 3%, the shaky ones have to pay about <strong>5%</strong> just for the lender to come out even. The difference is called the <strong>spread</strong>. In practice it is mostly larger still, since hardly anyone takes on worry for nothing.

One can also read it backwards. If a country has to pay 5% more than its neighbour, the market thinks a failure is quite likely. And here lurks a trap: high interest makes the debts heavier, which makes a failure more likely, which drives up the interest. A country can stumble because everyone <strong>believes</strong> that it will stumble.

The other danger is quieter. A state that prints its own money can always pay. But if prices rise meanwhile, it pays in money that is worth less.''', ('spread', 'A hundred borrowers.', 'How many fail, and what rate makes up for it?')),
 ('Loans and Slices', '''
A bond is a <strong>promise</strong>. One knows in advance what one will get, if all goes well. More than that one never gets. If the borrower invents something wonderful, the lender still receives only the coupon.

There is a second kind of paper. It promises nothing at all, no interest, no repayment, no date. In return it gives a <strong>share</strong>: of all future profits, however large, and of the right to have a say. Also in the Netherlands, almost half a century before the goatskin, such papers were traded on a bridge in Amsterdam.

How do you give a value to something that promises nothing? That is the question in <a href="what-is-a-company-worth.html">Part 4</a>.''', None)]
problems = [
 ('One year', 'A bond pays 104 euros in one year. The rate is 5%. What is it worth?', '104/1.05 = 99.05 euros.'),
 ('For ever', 'The goatskin pays 11.35 euros a year. What is it worth at a rate of 2%, and what at 4%?', '11.35/0.02 = 568 euros and 11.35/0.04 = 284 euros. Double the rate, half the price.'),
 ('The slope', 'A bond has a duration of 7 years. The rate rises by half a percentage point. What happens to the price?', 'It falls by about 7 × 0.5 = 3.5%.'),
 ('Balance', 'A bond pays 10 euros after one year and 110 after two, at a rate of 10%. Where is the balance point?', 'Present values: 9.09 and 90.91, together 100. (1 × 9.09 + 2 × 90.91)/100 = 1.91 years.'),
 ('A hundred years', 'In 2020 Austria borrowed for 100 years at 0.85%. What does such a bond cost if the rate rises to 3%?', '0.85 × (1 − 1.03⁻¹⁰⁰)/0.03 + 100 × 1.03⁻¹⁰⁰ = 26.9 + 5.2 = about 32 euros. Two thirds are gone.'),
 ('The spread', 'A borrower fails with a chance of 2% in the year, and then half is lost. Safe loans pay 3%. What rate is just fair?', '0.98 × (1 + s) + 0.02 × 0.5 = 1.03, so s = 4.08%.')]
openq = [('How much debt can a state bear?', 'Japan owes more than twice what it produces in a year and pays low interest. Others stumbled at a quarter of that. There is no fixed limit.'), ('What does the market know?', 'When long rates fell below short ones in America, a recession often followed. Whether this is a cause, an omen or luck is disputed.'), ('What happens after a failure?', 'For companies there are courts. For states there is no such procedure. Each case is negotiated afresh, often for years.')]
tryit = [('Build the beam.', 'Hang coins from a ruler at 1, 2, 3 … and a stack at 10. Find the balance point with a finger.'), ('Double the rate.', 'In Figure 3, set the longest term and go from 2% to 4%.'), ('Look at the paper.', 'Find the yield of a ten-year government bond in the news and follow it for a week.'), ('Tempt fate.', 'In Figure 6, count how often a hundred shaky borrowers bring less than the safe ones.')]
myths = [('Government bonds cannot lose value.', 'Their price can fall a great deal before the end. Only the payments are fixed.'), ('When yields rise, bond holders gain.', 'New buyers gain. Those who already hold bonds see the price fall.'), ('A high rate means a good investment.', 'It usually means that others doubt whether it will be paid.'), ('A bond that runs for 30 years has a duration of 30 years.', 'Only if it pays no coupons on the way.')]
keys = ['A bond is a loan that can be sold: coupons on the way and the full amount at the end.', 'Its price is the present value of all payments. If rates rise, it falls.', 'Duration is the balance point of the payments and also the sensitivity of the price.', 'Whoever can wait gets everything. Whoever has to sell early may lose.', 'Shaky borrowers have to pay a spread for the chance that they fail.']
quiz_intro = 'Ten quick questions on lending.'
people = [
 ('Frederick Macaulay', '1882–1970<br>Canada, United States', 'Duration (1938)', 'Found the balance point of a bond. It took thirty years for the market to notice.'),
 ('Irving Fisher', '1867–1947<br>United States', 'Real and nominal interest', 'Separated the growth of money from the growth of prices.'),
 ('Carmen Reinhart', 'Cuba, United States', 'Eight centuries of failed debts (2009, with Kenneth Rogoff)', 'Collected the data and found the same story again and again.'),
 ('Geert Rouwenhorst', 'Netherlands, United States', 'The history of financial papers', 'Bought the goatskin for Yale and explains it to students.')]
REFS = {
 'macaulay1938': ref('Macaulay, F. R.', 1938, 'Some Theoretical Problems Suggested by the Movements of Interest Rates, Bond Yields and Stock Prices in the United States since 1856', 'National Bureau of Economic Research, New York.'),
 'reinhart2009': ref('Reinhart, C. M. &amp; Rogoff, K. S.', 2009, 'This Time Is Different: Eight Centuries of Financial Folly', 'Princeton University Press.'),
 'yale2015': ref('YaleNews', 2015, 'A living artifact from the Dutch Golden Age: Yale’s 367-year-old water bond still pays interest', 'Yale University, 22 September 2015.'),
 'fed2023': ref('Board of Governors of the Federal Reserve System', 2023, 'Review of the Federal Reserve’s Supervision and Regulation of Silicon Valley Bank', 'Washington, D.C., 28 April 2023.')}
glossary = [
 G('Government bond', 'A loan to a state in the form of a paper that can be sold. It pays interest and, at the end, the amount printed on it.', 'government bonds'),
 G('Bond duration', 'The average waiting time for the payments of a bond, weighted by their present values. It also tells how strongly the price reacts to the interest rate.'),
 G('Credit spread', 'The extra interest a doubtful borrower has to pay over a safe one.', 'credit spreads')]
