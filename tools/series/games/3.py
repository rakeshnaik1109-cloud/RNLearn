title = 'Nash’s Balance Point'
summary = 'Where nobody gains by changing alone, things come to rest. This explains why ice-cream sellers stand side by side and why a new road can slow everyone down.'
stand = 'In 1950 a journal printed a paper that was barely a page long. Its author was 21. Forty-four years later it brought him the Nobel Prize.'
tags = ['games', 'equilibrium', 'traffic', 'economics', 'game theory']
glance = (
 'what a Nash equilibrium is, how to find one by letting everyone react, why it is often bad for all, what happens if there are several, and how far people think.',
 'Part 2 for payoff tables.',
 'four interactive figures: sellers on a beach, a road network with a fatal shortcut, a guessing game and a habit that tips over, plus six worked problems.')
sections = [
 ('A Page for the Nobel Prize', '''
John Nash came to Princeton in 1948 with a letter of recommendation that consisted of one sentence: “He is a mathematical genius.” Two years later he had written a thesis of 28 pages with two references. One of them was to himself.

His question was simple. Von Neumann had solved games in which one wins what the other loses. But most of life is not like that. What can one say if <strong>any</strong> number of players have <strong>any</strong> interests?

Nash’s answer: look for a state in which <strong>nobody can gain by changing alone</strong>. Then nobody has a reason to move, and it stays. And he proved that <em>every</em> game with finitely many choices has at least one such state, if one may also roll dice. [[nash1950]]

This idea is now called the <strong>Nash equilibrium</strong>. It does not say that the result is good. It says that it <strong>holds</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Looking for rest.', 'The points are in order but not to scale.')),
 ('Ice Cream on the Beach', '''
Two ice-cream sellers on a beach a kilometre long. People buy from the nearer one. It would be best for everyone if they stood at a quarter and three quarters. Nobody would have to walk more than 250 metres.

But that does not hold. The one on the left moves a little towards the middle and wins customers. The other does the same. In the end both stand <strong>side by side in the middle</strong>, share the customers as before, and some people have to walk twice as far.

Harold Hotelling described this in 1929 and saw at once that it is not only about ice cream. [[hotelling1929]] It explains why petrol stations stand next to each other, why products resemble one another, and why two big parties both crowd towards the centre.

With three sellers it becomes odd. The one in the middle is squeezed and jumps outward, then another is in the middle. There is <strong>no</strong> resting place. (Nash’s theorem does not help here: the beach has infinitely many places. With dice there is a balance after all.)''', ('beach', 'Where to put the cart?', 'Let the sellers move and watch where they come to rest.')),
 ('The Road That Slows Everyone', '''
In 1968 Dietrich Braess, a mathematician in Germany, calculated a small road network and found something that cannot be true. [[braess1968]] One builds a new road, additional, free, fast. And everyone takes <strong>longer</strong>.

Four thousand cars drive from Start to Finish. There are two routes. Each has a wide road, 45 minutes whatever the traffic, and a narrow one that takes the longer the more cars use it. They split evenly, and everyone needs 65 minutes.

Now a shortcut is opened that joins the two narrow roads. For each single driver it is faster. So all use it. Now all are on the <strong>narrow</strong> roads, and everyone needs 80 minutes. Whoever goes back to the old route alone needs 85.

That is a Nash equilibrium too: nobody can improve alone. And it is worse than before <strong>for every single one</strong>. In some cities roads have been closed and the traffic flowed better, though it is hard to prove that this was Braess’s effect.''', ('roads', 'Open the shortcut.', 'Choose the number of cars and open or close the new road.')),
 ('How Far Do the Others Think?', '''
Everyone chooses a number from 0 to 100. The winner is whoever is closest to <strong>two thirds of the average</strong>. What do you choose?

If all choose at random, the average is 50 and two thirds are 33. But the others think of that too. Then 22. Then 15. If you go on to the end, only <strong>zero</strong> is left, the only Nash equilibrium. Anyone who says zero, however, loses.

Rosemarie Nagel tried it in 1995. The average was near 36, with peaks around 33 and 22. [[nagel1995]] People think <strong>one or two steps</strong> ahead. The art is to be exactly one step ahead of the others, not ten.

Shares work like this too. John Maynard Keynes compared the stock market in 1936 with a competition in which you do not choose the prettiest face but the one that the others find prettiest. We have looked at that in <a href="when-everyone-runs.html">When Everyone Runs</a>.''', ('guess', 'Two thirds of the average.', 'Guess, and choose who the others are.')),
 ('Left or Right?', '''
Often there are <strong>several</strong> balance points. All drive on the left, or all on the right: both hold. Which one comes about is decided by history, not mathematics.

Thomas Schelling asked people: you are to meet a stranger in New York tomorrow, and you cannot talk to each other. Where and when do you go? Many answered: Grand Central Station, at noon. [[schelling1960]] Nothing in the payoffs favours that place. But everybody <strong>knows</strong> that everybody thinks of it.

And a society can be stuck in the <strong>worse</strong> balance. A keyboard, a file format, a custom: all would like something else, but nobody wants to begin alone. Then it does not help to persuade a few. One has to reach the <strong>tipping point</strong>. In Sweden everyone changed from left to right in a single night, on 3 September 1967.''', ('tip', 'Which habit wins?', 'Set the start and the advantage of the new.')),
 ('A Rest, Not a Goal', '''
Nash’s idea has become the most important tool of economics. And it has limits. It says where things rest, not how to get there. Even for computers it can be practically <strong>impossible</strong> to find an equilibrium in a large game. [[daskalakis2009]] If a computer cannot find it, a market will hardly manage either.

John Nash later fell ill with schizophrenia and lost three decades. He recovered slowly, and in 1994 he received the prize together with Reinhard Selten and John Harsanyi.

One riddle is left. In his theorem it says: “if one may also roll dice.” What does that mean? Who would decide something important by dice? Goalkeepers. On to <a href="bluffing-and-penalty-kicks.html">Part 4</a>.''', None)]
problems = [
 ('Is it one?', 'In the table A/A gives (4,4), A/B (0,3), B/A (3,0), B/B (2,2). Which fields are Nash equilibria?', 'A/A (4 > 3) and B/B (2 > 0). It is a stag hunt.'),
 ('Beach', 'Two sellers stand at 0.2 and 0.6. What share does each get?', 'The border is at 0.4. So 40% and 60%.'),
 ('Without the shortcut', '4,000 cars, narrow road n/100 minutes, wide road 45. How long does everyone take?', '2,000/100 + 45 = 65 minutes.'),
 ('With the shortcut', 'All take the two narrow roads and the shortcut (0 minutes). How long now?', '40 + 40 = 80 minutes. Going back: 40 + 45 = 85.'),
 ('Two thirds', 'The average of the others is 27 in a large group. What should you have said?', '18.'),
 ('Tipping point', 'The new habit gives 3 if the other has it too, the old one gives 2; otherwise 0. From which share does the new one pay?', '3p > 2(1 − p), so p > 0.4.')]
openq = [('How do people reach an equilibrium?', 'By learning, imitating, reasoning? In some games they never arrive.'), ('Which one, if there are several?', 'Many rules have been proposed. None convinces everywhere.'), ('Does Braess’s paradox happen in real cities?', 'There are candidates, but traffic changes for many reasons at once.')]
tryit = [('Two thirds in your group.', 'Let ten people write down a number. Then play again with the same people and watch the numbers sink.'), ('Meet without talking.', 'Ask friends where in your town they would wait for a stranger. Do they agree?'), ('Look at the map.', 'Where in your town do rivals stand next to each other? And where not?'), ('Look for a bad balance.', 'Which habit in your group does nobody really want?')]
myths = [('In an equilibrium everyone is satisfied.', 'Nobody can improve <em>alone</em>. All together often could.'), ('Every game has exactly one equilibrium.', 'Many have several, and some only one with dice.'), ('More roads mean less congestion.', 'Not always, as Braess showed.'), ('The best guess in Nagel’s game is zero.', 'Only if everybody thinks it through to the end. They do not.')]
keys = ['In a Nash equilibrium nobody can gain by changing alone.', 'Every game with finitely many choices has at least one, if dice are allowed.', 'It can be bad for everyone, as with the new road.', 'If there are several, history and habit decide.', 'It is best to be one step ahead of the others, not ten.']
quiz_intro = 'Ten quick questions on balance.'
people = [
 ('John Nash', '1928–2015<br>United States', 'Equilibrium for all games (1950)', 'Nobel Prize 1994, Abel Prize 2015 for work on differential equations.'),
 ('Harold Hotelling', '1895–1973<br>United States', 'Sellers on a line (1929)', 'Also one of the founders of modern statistics.'),
 ('Thomas Schelling', '1921–2016<br>United States', 'Points on which people agree (1960)', 'Thought about conflict, segregation and climate. Nobel Prize 2005.'),
 ('Dietrich Braess', 'Germany', 'The paradox of the new road (1968)', 'Mathematician who found it while calculating traffic.')]
REFS = {
 'hotelling1929': ref('Hotelling, H.', 1929, 'Stability in competition', '<em>The Economic Journal</em>, 39: 41–57.'),
 'nash1950': ref('Nash, J. F.', 1950, 'Equilibrium points in n-person games', '<em>Proceedings of the National Academy of Sciences</em>, 36: 48–49.'),
 'schelling1960': ref('Schelling, T. C.', 1960, 'The Strategy of Conflict', 'Harvard University Press.'),
 'braess1968': ref('Braess, D.', 1968, 'Über ein Paradoxon aus der Verkehrsplanung', '<em>Unternehmensforschung</em>, 12: 258–268.'),
 'nagel1995': ref('Nagel, R.', 1995, 'Unraveling in guessing games: An experimental study', '<em>American Economic Review</em>, 85: 1313–1326.'),
 'daskalakis2009': ref('Daskalakis, C., Goldberg, P. W. &amp; Papadimitriou, C. H.', 2009, 'The complexity of computing a Nash equilibrium', '<em>SIAM Journal on Computing</em>, 39: 195–259.')}
glossary = [
 G('Braess’s paradox', 'The finding that an additional road can make everyone’s journey longer.')]
