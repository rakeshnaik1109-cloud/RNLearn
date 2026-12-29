title = 'Games That Evolution Plays'
summary = 'Animals do not calculate, and yet they often fight as if they had read the theory. How inheritance finds strategies, and why three colours of lizard chase each other.'
stand = 'Two stags roar at each other, walk side by side, lock antlers, and then one leaves. Why does the stronger one not simply kill the other?'
tags = ['games', 'evolution', 'biology', 'animals', 'game theory']
glance = (
 'how game theory works without players who think, why fights are mostly harmless, how rock, paper, scissors keeps three kinds of lizard alive, and why there are as many boys as girls.',
 'Part 3. Part 5 helps.',
 'four interactive figures: hawks and doves, a triangle of lizards, the balance of the sexes and cooperation on a chessboard, plus six worked problems.')
sections = [
 ('A Fight with Rules', '''
For a long time the answer was: it is better for the <strong>species</strong> if nobody dies. That sounds good and is wrong. Evolution does not look ahead, and it does not count species. Whatever makes its bearer have more offspring spreads. A stag that kills without mercy would have more hinds.

In 1973 John Maynard Smith, a former aircraft engineer, and George Price, an odd American without a job in science, published a new answer. [[maynard1973]] Suppose behaviour is <strong>inherited</strong>. Then the strategy is not in the animal’s head but in its genes. Success is not money but <strong>offspring</strong>. And what a strategy brings depends on what the <strong>others</strong> are doing.

If all are peaceful, a brute has it easy. If all are brutes, each meets brutes and is injured. So neither can take over completely.

For this one needs no thinking players. Game theory fits animals almost better than people.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Strategies without a mind.', 'The points are in order but not to scale.')),
 ('Hawks and Doves', '''
Two animals meet at some food. A <strong>dove</strong> threatens but gives way when it becomes serious. A <strong>hawk</strong> fights until it wins or is hurt. (Both are the same species. The names come from politics.)

A dove among hawks gets nothing. A hawk among doves gets everything. Two hawks: one wins, the other is wounded. If the wound costs more than the food is worth, it does not pay on average.

So what happens? If hawks are rare, they increase. If they are common, they decrease. The shares settle at a <strong>balance</strong>: the share of hawks is the value of the food divided by the cost of the wound. The more dangerous the weapons, the <strong>more peaceful</strong> the species.

Such a state, which no newcomer can overturn, is called an <strong>evolutionarily stable strategy</strong>. It is a Nash equilibrium that has been found not by thinking but by dying.''', ('hawk', 'Who spreads?', 'Change the value of the food and the danger of the fight.')),
 ('Rock, Paper, Lizard', '''
In the hills of California live side-blotched lizards. The males come in three colours. <strong>Orange</strong> throats are aggressive and hold large territories with many females. <strong>Blue</strong> ones have a small territory and guard their female closely. <strong>Yellow</strong> ones look like females and sneak in.

Orange beats blue by force. Yellow beats orange, who cannot watch everyone. Blue beats yellow, because blue pays attention. It is <strong>rock, paper, scissors</strong>. Barry Sinervo and Curtis Lively watched the colours take turns over several years: first blue was common, then orange, then yellow, then blue again. [[sinervo1996]]

Nobody wins, and that is why <strong>all three</strong> survive.

Something similar was built in a dish with three strains of the bacterium <em>E. coli</em>. One makes poison, one is resistant, one is sensitive but grows fastest. On a plate where each meets only its neighbours, all three live on. In a shaken flask, where everyone meets everyone, only one is left. [[kerr2002]]''', ('lizard', 'Round and round.', 'Choose the start and how much a victory is worth.')),
 ('As Many Boys as Girls', '''
One bull is enough for many cows. Why then are half of all calves male? For the species it would be better to have few males.

Ronald Fisher gave the answer in 1930, and it is a game. [[fisher1930]] Every child has <strong>one father and one mother</strong>. So all males together have exactly as many children as all females together. If there are few males, each has <strong>many</strong> children on average. Parents who have sons then get more grandchildren, and the tendency to have sons spreads. If there are many males, it is the other way round.

Only at <strong>one to one</strong> does nobody gain by leaning to one side. It does not matter that most stags never have young: on average the sum is right.

The best proof is in the exceptions. In some tiny wasps brothers mate with their own sisters inside a fig. There sons only compete with one another, and mothers have just a few of them. That is exactly what the theory then demands.''', ('sexes', 'The scarcer sex wins.', 'Disturb the balance and let some generations pass.')),
 ('Neighbours', '''
In the simple dilemma cheats always win. But nature is not a big bag in which everyone meets everyone at random. One lives beside one’s <strong>neighbours</strong>.

In 1992 Martin Nowak and Robert May put players on a <strong>chessboard</strong>. Each plays with the eight around it and with itself. After that everyone copies the most successful neighbour. No memory, no revenge, no thinking. [[nowak1992]]

And cooperation survives. In the middle of a cluster the kind ones support each other, and cheats at the edge only get the outermost. If the temptation is large enough, patterns grow, dissolve and form again without end, sometimes like Persian carpets.

So besides meeting again there is a second way out of the dilemma: <strong>staying together</strong>.''', ('board', 'Cooperation on a chessboard.', 'Choose the temptation and let the generations run.')),
 ('What Animals Teach', '''
Evolution finds balance points by trying things out. It does not find what is <em>best</em>. The peacock’s tail, trees that waste half their strength on trunks only to overtop other trees, elephant seals fighting to the death: a forest could agree on a height of two metres and save an enormous amount of wood. But trees cannot sign treaties.

People can. That is the difference on which the rest of this series rests. We cannot only play games, we can <strong>invent</strong> them. How would you build one in which honesty pays, a cake is shared without quarrel, a vote is fair?

We begin with the oldest: somebody has something to sell and does not know what it is worth. On to <a href="the-art-of-the-auction.html">Part 7</a>.''', None)]
problems = [
 ('Hawks', 'The food is worth 4, a wound costs 10. What share are hawks in balance?', '4/10 = 40%.'),
 ('Two hawks', 'What do two hawks get on average in this case?', '(4 − 10)/2 = −3.'),
 ('In balance', 'What do hawks and doves get at 40% hawks?', 'Hawk: 0.4 × (−3) + 0.6 × 4 = 1.2. Dove: 0.6 × 2 = 1.2. The same.'),
 ('Without fighting', 'What would each get if all were doves?', '2, so more than 1.2. But hawks would break in.'),
 ('Few sons', 'A population has one male for every three females. How many children does a male have on average, if a female has two?', 'Six. Parents of sons have three times as many grandchildren per child.'),
 ('The chessboard', 'A cooperator inside a cluster plays with eight neighbours and itself for 1 point each. What does it get?', '9 points. A lone cheat among cooperators gets 8 times the temptation.')]
openq = [('How do lizards inherit their colour?', 'Few genes are involved, and hormones as well. The exact mechanism is not settled.'), ('Why are weapons so often used only for show?', 'Honest signals of strength explain a lot. But how honest they are varies.'), ('How much of human behaviour is inherited strategy?', 'Hardly any other question is as disputed. Culture changes much faster than genes.')]
tryit = [('Hawk and dove at school.', 'Everyone gets a secret card. Meet in pairs, count points, and after each round the poorest copy the richest.'), ('Watch at the bird feeder.', 'Who gives way to whom? Do fights ever get serious?'), ('Play rock, paper, scissors in a group.', 'Whoever loses changes to the winner’s sign. Do waves appear?'), ('Look at a forest.', 'How much of a tree is trunk? What would it need if all stayed small?')]
myths = [('Animals spare each other for the good of the species.', 'They spare themselves. A fight is dangerous for the winner too.'), ('Evolution finds the best solution.', 'It finds one that no newcomer can overturn. All may be worse off with it.'), ('The strongest always win.', 'If the strong are common, others may do better.'), ('Few males would be enough, so there are half as many by chance.', 'The one-to-one ratio is held by a balance.')]
keys = ['In evolution strategies are inherited and paid for in offspring.', 'What a strategy brings depends on how common it is.', 'Dangerous weapons make for peaceful conflicts.', 'If three beat each other in a circle, all can survive.', 'Neighbourhood can protect cooperation.']
quiz_intro = 'Ten quick questions on games in nature.'
people = [
 ('Ronald Fisher', '1890–1962<br>England', 'Why there are as many sons (1930)', 'Statistician and geneticist. His support for eugenics is rejected today.'),
 ('John Maynard Smith', '1920–2004<br>England', 'Stable strategies (1973)', 'Aircraft engineer who became a biologist.'),
 ('George Price', '1922–1975<br>United States', 'Animal conflict (1973)', 'Chemist who turned to evolution and gave away all he had.'),
 ('Barry Sinervo', '1961–2021<br>Canada, United States', 'The lizard game (1996)', 'Studied lizards for decades and warned of climate change.')]
REFS = {
 'fisher1930': ref('Fisher, R. A.', 1930, 'The Genetical Theory of Natural Selection', 'Clarendon Press, Oxford.'),
 'maynard1973': ref('Maynard Smith, J. &amp; Price, G. R.', 1973, 'The logic of animal conflict', '<em>Nature</em>, 246: 15–18.'),
 'nowak1992': ref('Nowak, M. A. &amp; May, R. M.', 1992, 'Evolutionary games and spatial chaos', '<em>Nature</em>, 359: 826–829.'),
 'sinervo1996': ref('Sinervo, B. &amp; Lively, C. M.', 1996, 'The rock–paper–scissors game and the evolution of alternative male strategies', '<em>Nature</em>, 380: 240–243.'),
 'kerr2002': ref('Kerr, B., Riley, M. A., Feldman, M. W. &amp; Bohannan, B. J. M.', 2002, 'Local dispersal promotes biodiversity in a real-life game of rock–paper–scissors', '<em>Nature</em>, 418: 171–174.')}
glossary = [
 G('Evolutionarily stable strategy', 'A strategy that, once it is common, cannot be displaced by any rare newcomer.', 'evolutionarily stable'),
 G('Hawk–dove game', 'A model of conflict in which one kind fights to the end and the other gives way.')]
