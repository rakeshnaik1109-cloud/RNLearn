title = 'The Right to Buy'
summary = 'An option is a right without a duty. In 1973 its price was found with an idea that sounds impossible: remove all the risk. What remained was the equation of heat.'
stand = 'A philosopher who was mocked for his poverty reserved all the olive presses in winter. In autumn he was rich. What he had bought was not oil but a right.'
tags = ['finance', 'options', 'mathematics', 'probability', 'physics']
glance = (
 'what options are for, why their price does not depend on whether the share will rise, how risk is hedged away step by step, and what heat has to do with it.',
 'Part 5. A little calculus helps in one place but is not needed.',
 'four interactive figures: rights with a kink, a world with two futures, a hedge in twelve steps and a price that flows like heat, plus six worked problems.')
sections = [
 ('The Olive Presses', '''
Aristotle tells a story about <strong>Thales of Miletus</strong>, the first philosopher. People reproached him with his poverty: his wisdom was evidently good for nothing. Thales, it is said, foresaw from the stars a rich olive harvest. While it was still winter he paid small deposits to reserve the olive presses of Miletus and Chios. Nobody bid against him. In autumn everybody wanted to press oil at once, and Thales let the presses at a price of his choice. [[aristotle]]

The story may be invented. But the contract is real. Thales had bought the <strong>right</strong> to use the presses. If the harvest had failed, he would have lost only the deposit. If it was good, there was no limit to his gain.

Today such a right is called an <strong>option</strong>. A <em>call</em> option gives the right to <strong>buy</strong> something at a price agreed today. A <em>put</em> option gives the right to <strong>sell</strong>. The price agreed is called the <strong>strike price</strong>, and what one pays for the right is the <strong>premium</strong>.

How large should the deposit be? That was the puzzle. It seemed that one had to know how the harvest would turn out. The solution was that one need <strong>not</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From olives to an equation.', 'The points are in order but not to scale.')),
 ('A Line with a Kink', '''
An airline fears that fuel will become dearer. It buys calls. If the price rises, it exercises its right. If it falls, it lets the right lapse and is glad about cheap fuel. A farmer fears that wheat will become cheaper and buys puts. Both have bought <strong>insurance</strong>.

Someone has to stand on the other side. Whoever sells the option collects the premium and must perform when asked. Usually nothing happens and the premium is earned easily. But now and then it becomes expensive, and for a sold call there is <strong>no upper limit</strong>. It is like selling fire insurance: a quiet business until the town burns.

One can also use options to bet. With 8 euros one takes part in the movement of a share that costs 100. If it rises to 120, the 8 have become 20. If it stays below 100, <strong>everything</strong> is gone. The same tool protects one person and ruins another.

In the figure one sees what an option brings on its last day. The characteristic thing is the <strong>kink</strong> at the strike price.''', ('kink', 'What is left on the last day.', 'Call or put, bought or sold?')),
 ('A World with Two Futures', '''
Imagine a share that costs 100 euros. In a year it stands either at <strong>120</strong> or at <strong>90</strong>. You sell somebody the right to buy it for 100. So in one case you owe 20 euros, in the other nothing. What must you ask for it?

It is tempting to say: that depends on how likely the 120 are. But here is a trick. Buy <strong>two thirds of a share</strong> and borrow 60 euros for it. If the share rises, your two thirds are worth 80. You pay back 60 and have 20 left, exactly what you owe. If it falls, they are worth 60. You pay back 60 and have nothing, and you owe nothing.

You can deliver in <strong>both</strong> cases, without any risk. And what did it cost you? Two thirds of 100 is 66.67, less the 60 borrowed: <strong>6.67 euros</strong>. That is the price. If someone paid more, you could sell as many as you like and earn without risk. If less, you do it the other way round. [[cox1979]]

The probability does not occur at all. Move it in the figure from 5% to 95%. The price does not budge. It is <strong>already contained</strong> in the price of the share.''', ('two', 'Two futures, one price.', 'Change the futures, then the probability.')),
 ('Hedging Step by Step', '''
A real share has more than two futures. But one can cut time into small steps, in each of which there are almost only two: a little up or a little down. In every step one works out anew how much of the share one must hold, buys or sells a little, and carries on. This number is called <strong>delta</strong>.

If the share is far above the strike price, the option will almost certainly be exercised, and one holds nearly a <strong>whole</strong> share. If it is far below, one holds nearly none. In between one keeps buying when it rises and selling when it falls. That costs a little each time: one always buys dear and sells cheap. The sum of these small losses is <strong>exactly the premium</strong>.

Fischer Black, Myron Scholes and Robert Merton carried this through to the end in 1973, with infinitely many infinitely small steps. [[blackscholes1973]] [[merton1973]] Then all risk disappears, and the price is fixed.

Go through a year in twelve steps in the figure. At the end a small remainder is left over. With more steps it becomes smaller, by the square root of the number. In reality every trade costs a fee, and prices sometimes <strong>jump</strong>. Then the hedge has a hole.''', ('hedge', 'Selling an option and sleeping well.', 'Go through the year step by step, or all at once.')),
 ('The Equation of Heat', '''
What did the three find? An equation for the value V of the option, depending on the price S of the share and on time. Without interest it reads:

<strong>∂V/∂t = −½ σ² S² ∂²V/∂S²</strong>

Here σ is the volatility from Part 5. In words: the more strongly the value is <strong>curved</strong>, the faster it changes. This is the equation of heat conduction, with time running <strong>backwards</strong>. On the last day the value has a sharp kink. Go back from there, and the kink softens like a hot spot in a metal bar that spreads out. Bachelier had seen the relationship as early as 1900.

Only one ingredient is unknown: the volatility. So traders turn the formula round. From the price of the option they read off which volatility the market <strong>expects</strong>. Newspapers call the best known of these numbers the “fear index”.

The formula changed the world in the year of its appearance. In 1973 an exchange for options opened in Chicago, and soon every trader carried a calculator with it. The market then began to behave like the formula, <strong>because</strong> everybody used it. [[mackenzie2006]] In the crash of 1987 this came to an end. Since then traders have asked more for protection against a crash than the formula says. They have learnt that there are fat tails.

How heat spreads is told in <a href="how-heat-moves.html">How Heat Moves</a>.''', ('heat', 'The kink that melts.', 'Let the option run longer, or make the share more restless.')),
 ('A Machine without Risk?', '''
Scholes and Merton received the Nobel Prize in 1997. Black had died two years before. In the following year the fund in which both laureates were partners collapsed. We met it in Part 7.

The mathematics had been right. But it rests on assumptions: one can trade at <strong>any time</strong>, at any amount, without moving the price. That is true on quiet days. In August 1998 everybody wanted to get out by the same door at the same moment. There were no buyers. The hedge existed only on paper.

A formula describes a single trader in a large market. It does not describe what happens when <strong>all</strong> do the same. For that one has to look at people, how they imitate one another, get frightened and run. We shall do so in <a href="when-everyone-runs.html">Part 9</a>.''', None)]
problems = [
 ('On the last day', 'A call has the strike price 50 and cost 4 euros. The share stands at 57. What is the profit?', '57 − 50 − 4 = 3 euros.'),
 ('Break even', 'From what price of the share on does this call bring a profit?', 'From 54 euros. Between 50 and 54 one exercises it and still loses a little.'),
 ('Two futures', 'A share at 50 euros goes to 60 or 45. What is a call with the strike price 50 worth without interest?', 'Delta = 10/15 = 2/3. Loan: 2/3 × 45 = 30. Price: 33.33 − 30 = 3.33 euros.'),
 ('The put as well', 'In the same world, what is the put with the strike price 50 worth?', 'Call minus put = share minus strike price (without interest) = 0. So the put is also worth 3.33 euros.'),
 ('A rule of thumb', 'An option “at the money” is worth about 0.4 × S × σ × √T. What does this give for S = 100, σ = 20% and half a year?', '0.4 × 100 × 0.2 × 0.707 = 5.7 euros. The formula gives 5.64.'),
 ('A loan too', 'Why does an employee with options on the shares of the company like risky plans?', 'The option gains if things go very well and loses no more if they go very badly. Larger swings make it more valuable.')]
openq = [('Which volatility?', 'For each strike price the market gives a different one. A single model that explains all of them is still being sought.'), ('What if one cannot trade all the time?', 'With fees, jumps and gaps the price is no longer unique. There is then only a range.'), ('Do options calm the market or stir it up?', 'Those who hedge sold options have to sell when prices fall. In 1987 something similar made the crash worse.')]
tryit = [('An option in daily life.', 'Look for rights without a duty: a ticket that can be returned, a reserved table, a guarantee. What did you pay for it?'), ('Forget the chance.', 'In Figure 4, move the probability and look for its effect on the price.'), ('Too few steps.', 'In Figure 5, compare the remainder with 4 and with 250 steps.'), ('Let it melt.', 'In Figure 6, start with one week and go up to two years.')]
myths = [('If the share is more likely to rise, the call must be dearer.', 'This is already contained in the price of the share. At a given price it plays no part.'), ('Options are pure gambling.', 'For the airline and the farmer they are insurance. It depends on what else one owns.'), ('Whoever sells options earns safe money.', 'Usually a little, and now and then an enormous loss.'), ('The formula shows what the share will do.', 'It says nothing about the direction. It only prices the uncertainty.')]
keys = ['An option is a right without a duty. The most one can lose by buying it is the premium.', 'A share and a loan can be combined so that they imitate the option. Their cost is its price.', 'The probability of rising does not occur in it. The size of the swings does.', 'Hedging means adjusting the number of shares again and again.', 'The equation for the price is the equation of heat, running backwards.']
quiz_intro = 'Ten quick questions on rights.'
people = [
 ('Fischer Black', '1938–1995<br>United States', 'The formula (1973)', 'Came from physics and never took an examination in economics.'),
 ('Myron Scholes', 'Canada, United States', 'The formula (1973)', 'The paper was at first rejected by the journals. Nobel Prize 1997.'),
 ('Robert C. Merton', 'United States', 'Hedging without a pause (1973)', 'Brought in the mathematics of random motion. Nobel Prize 1997.'),
 ('Mark Rubinstein', '1944–2019<br>United States', 'The tree with two futures (1979)', 'With John Cox and Stephen Ross made the idea understandable to everyone.')]
REFS = {
 'aristotle': ref('Aristotle', '4th century BC', 'Politics', 'Book I, 1259a.'),
 'blackscholes1973': ref('Black, F. &amp; Scholes, M.', 1973, 'The pricing of options and corporate liabilities', '<em>Journal of Political Economy</em>, 81: 637–654.'),
 'merton1973': ref('Merton, R. C.', 1973, 'Theory of rational option pricing', '<em>The Bell Journal of Economics and Management Science</em>, 4: 141–183.'),
 'cox1979': ref('Cox, J. C., Ross, S. A. &amp; Rubinstein, M.', 1979, 'Option pricing: A simplified approach', '<em>Journal of Financial Economics</em>, 7: 229–263.'),
 'mackenzie2006': ref('MacKenzie, D.', 2006, 'An Engine, Not a Camera: How Financial Models Shape Markets', 'MIT Press.')}
glossary = [
 G('Call option', 'The right, but not the duty, to buy something at a price agreed today.', 'call options'),
 G('Put option', 'The right, but not the duty, to sell something at a price agreed today.', 'put options'),
 G('Strike price', 'The price agreed in an option at which one may buy or sell.', 'strike prices'),
 G('Delta hedging', 'Holding a changing number of shares so that their gains and losses cancel those of an option.'),
 G('Black–Scholes formula', 'The price of an option from the price of the share, the strike price, the time left, the interest rate and the volatility.', 'Black–Scholes')]
