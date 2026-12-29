title = 'The Art of the Auction'
summary = 'How to sell something whose value you do not know. Why one should sometimes pay the second price, how winners are cursed, and what happens when you search the web.'
stand = 'In the year 193 the Praetorian Guard murdered the emperor and auctioned off the Roman Empire. Didius Julianus won. He was dead nine weeks later.'
tags = ['games', 'auctions', 'economics', 'internet', 'game theory']
glance = (
 'what one should bid in different auctions, why it can pay to tell the truth, why winning is often bad news, and how advertisements are sold in a fraction of a second.',
 'Part 3. Some feeling for averages.',
 'four interactive figures: an auction against rivals, four kinds of auction compared, a jar of coins and the sale of advertising space, plus six worked problems.')
sections = [
 ('An Empire Under the Hammer', '''
The soldiers stood on the wall of their camp and called out the bids. Two senators outbid each other. When Didius Julianus went up by a large step to 25,000 sesterces <strong>per man</strong>, he had it. He could not pay all of it, the legions in the provinces chose emperors of their own, and after 66 days he was killed.

He had won and so paid more than anybody else thought the thing was worth. We shall come back to that.

Auctions are old. They are used for fish, flowers, paintings, government bonds, radio frequencies and the little advertisements beside your web search. Why not simply name a price? Because the seller does <strong>not know</strong> what the thing is worth to the buyers. An auction gets them to give it away.

But that depends on the rules. Even small changes in them turn honest bidders into tacticians.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From fish to frequencies.', 'The points are in order but not to scale.')),
 ('What Should You Bid?', '''
A sealed envelope. Everyone writes down a number, and the highest wins and pays it. The thing is worth €100 to you. If you write 100, you gain nothing even if you win. So you write less. But how much less? That depends on what the others do, and they are thinking about you. If there are <em>n</em> bidders and nobody knows anything about the others, the balance is: bid <strong>(n − 1)/n</strong> of your value. With two, half of it.

William Vickrey had another idea in 1961: the highest bid wins but pays only the <strong>second</strong> highest. [[vickrey1961]] That sounds like a gift. But look what happens. Your bid now only decides <em>whether</em> you win, not <em>what</em> you pay. If you bid less than your value, you may miss a good deal. If you bid more, you may win at a loss. So it is best to write down <strong>exactly what it is worth to you</strong>. That is a dominant strategy, whatever the others do.

It is the first example of a game built so that honesty pays. (Goethe had tried something like it in 1797 when selling a manuscript.)''', ('bid', 'Bid against others.', 'You see your value. Choose the rule and the bid.')),
 ('Four Ways, One Price', '''
There are four classic ways. The bids <strong>rise</strong> until only one is left, as with paintings. The price <strong>falls</strong> until someone shouts, as with Dutch flowers. Sealed bids with the <strong>first</strong> price. Sealed bids with the <strong>second</strong>.

Which one brings the seller most? Vickrey found something surprising: on average <strong>all the same</strong>. If one pays the first price, bidders hold back, by just as much as the second price would be lower. This holds if everyone knows their own value, nobody fears risk and nobody conspires.

What really helps the seller is <strong>one more bidder</strong>. Paul Klemperer advised governments and found that the best theory is useless if the bidders have agreed among themselves, or if only a few come because the rules put them off. When European countries auctioned mobile phone licences in 2000, some took in over €600 per inhabitant and others only 20. [[klemperer2002]]''', ('format', 'First or second price?', 'Change the number of bidders and compare the takings.')),
 ('The Curse of Winning', '''
Show a class a jar full of coins and auction it. The average guess is often quite good, or too low. But the <strong>winner</strong> nearly always pays too much.

The reason is simple. Everyone guesses with an error. The highest bid comes from whoever erred <strong>most upwards</strong>. So winning tells you something: all the others thought it was worth less. In 1971 three engineers of an American oil company noticed that their industry had earned strikingly little from the oil fields it had won at auctions in the Gulf of Mexico. They called it the <strong>winner’s curse</strong>. [[capen1971]]

The remedy: before you bid, imagine you have <strong>already won</strong>. What would you think of your estimate then? The more bidders there are, the lower one should go. Most people do the opposite.

The curse is found when buying companies, hiring star players and taking on building work at the lowest price. Open auctions, in which one sees when others drop out, make it milder. [[milgrom1982]]''', ('jar', 'A jar full of coins.', 'Set the number of bidders and how far they shade their bids.')),
 ('Sold in a Tenth of a Second', '''
Each time you search for “hotel” or “shoes”, an auction takes place. Shops have said what a click is worth to them. The highest bid gets the top place, the second the next, and each pays about what the <strong>one below</strong> has bid.

That looks like Vickrey’s idea. But it is not the same. If there are several places, it can pay to bid <strong>less</strong> than the truth: one slides down one place, gets a few clicks less, but pays much less for each. Benjamin Edelman, Michael Ostrovsky and Michael Schwarz worked this out in 2007. [[edelman2007]] The companies had introduced the rule without knowing its theory. And it has worked all the same, for billions a year. (In reality the quality of the advertisement counts too.)

Governments use even larger constructions. Radio frequencies are auctioned in many rounds at the same time, because a licence for the north is worth more if one also has the south. In 2020 Paul Milgrom and Robert Wilson received the Nobel Prize for this.''', ('slots', 'Places beside the search.', 'Change your bid. Is it best to tell the truth?')),
 ('Building Games', '''
With auctions something changes in this series. Until now we have asked: given a game, what will people do? Now we ask the other way round: given what we <strong>want</strong>, which game must we build? This is called <strong>mechanism design</strong>.

With money that is relatively easy. Whoever wants something most pays most. But two children and a cake? Siblings and an inheritance? There often is no money, or it would be out of place. Is there a fair way without a judge? On to <a href="cutting-the-cake.html">Part 8</a>.''', None)]
problems = [
 ('First price', 'The thing is worth €120 to you and there are four bidders. What do you bid in balance?', '3/4 of 120 = €90.'),
 ('Second price', 'Bids of 80, 95 and 120. Who wins and what is paid?', 'The one with 120 wins and pays 95. The gain is 25 if 120 is the true value.'),
 ('Too much', 'Your value is 100, you bid 120, and the second bid is 110. What happens?', 'You win and pay 110: a loss of 10.'),
 ('Takings', 'Values are spread evenly between 0 and 100. What does the seller get on average with n bidders?', '100(n − 1)/(n + 1). With 2 bidders 33, with 9 bidders 80.'),
 ('The jar', 'Ten people estimate the jar with a typical error of €10. How much too high is the highest estimate on average?', 'About 1.54 × 10 = €15.'),
 ('Two places', 'A click is worth €5. Place 1 brings 100 clicks at €4, place 2 80 clicks at €2. Which is better?', '100 × 1 = 100 against 80 × 3 = €240. Place 2.')]
openq = [('Why are second-price auctions rare outside the Internet?', 'Sellers and bidders distrust them: could the seller invent a second bid?'), ('How does one discover secret agreements?', 'Statistics on bids has uncovered cartels. Clever ones leave few traces, and programs may learn to collude by themselves.'), ('How do you sell a thousand things that belong together?', 'The best allocation is a hard computing problem. Practice makes do with compromises.')]
tryit = [('The jar.', 'Fill a jar with coins, have friends bid, and let the winner pay. What does the average say?'), ('Sell a banknote.', 'Auction a €5 note. The highest bid wins, but the <em>second</em> highest must pay too. It ends badly.'), ('Vickrey at home.', 'Who does the washing-up? Everyone writes down what they would want for it. The lowest does it and gets the second-lowest.'), ('Bid at the last minute.', 'In online auctions many bid in the last seconds. Why, although the system only charges a little more than the second price?')]
myths = [('Whoever wins an auction has made a good deal.', 'If all are guessing at the same value, winning is a warning.'), ('Second-price auctions give money away.', 'The bids are higher. On average it comes to the same.'), ('With many rivals one must bid more.', 'For things of the same value to all, one should be <em>more</em> careful.'), ('Search results at the top are the best.', 'Those marked as advertisements have been auctioned.')]
keys = ['An auction draws out what things are worth to the bidders.', 'With the second price it is best to bid the truth.', 'Under simple conditions all four classic auctions bring the same on average.', 'If the value is the same for all, the winner has overestimated most.', 'Mechanism design asks which rules lead to the desired result.']
quiz_intro = 'Ten quick questions on auctions.'
people = [
 ('William Vickrey', '1914–1996<br>Canada, United States', 'The second price (1961)', 'Died three days after his Nobel Prize was announced.'),
 ('Robert Wilson', 'United States', 'Bidding for things of unknown value', 'Taught several later Nobel laureates. Nobel Prize 2020.'),
 ('Paul Milgrom', 'United States', 'Auctions for frequencies (1990s)', 'Lives across the street from Robert Wilson, who told him of the prize at night.'),
 ('Paul Klemperer', 'United Kingdom', 'Auctions that work (2002)', 'Advised governments. Found that details decide.')]
REFS = {
 'vickrey1961': ref('Vickrey, W.', 1961, 'Counterspeculation, auctions, and competitive sealed tenders', '<em>The Journal of Finance</em>, 16: 8–37.'),
 'capen1971': ref('Capen, E. C., Clapp, R. V. &amp; Campbell, W. M.', 1971, 'Competitive bidding in high-risk situations', '<em>Journal of Petroleum Technology</em>, 23: 641–653.'),
 'milgrom1982': ref('Milgrom, P. R. &amp; Weber, R. J.', 1982, 'A theory of auctions and competitive bidding', '<em>Econometrica</em>, 50: 1089–1122.'),
 'klemperer2002': ref('Klemperer, P.', 2002, 'What really matters in auction design', '<em>Journal of Economic Perspectives</em>, 16: 169–189.'),
 'edelman2007': ref('Edelman, B., Ostrovsky, M. &amp; Schwarz, M.', 2007, 'Internet advertising and the generalized second-price auction: Selling billions of dollars worth of keywords', '<em>American Economic Review</em>, 97: 242–259.')}
glossary = [
 G('Winner’s curse', 'The effect that the winner of an auction for something of uncertain value has usually overestimated it.'),
 G('Second-price auction', 'An auction in which the highest bid wins but only the second-highest is paid.', 'second-price auctions'),
 G('Mechanism design', 'The art of choosing rules so that people who follow their own interest bring about the desired result.')]
