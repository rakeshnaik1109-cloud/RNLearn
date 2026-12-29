title = 'Why Cooperation Survives'
summary = 'Once is a trap, again and again is a relationship. A computer tournament, a program of a few lines that beat them all, and what noise does to trust.'
stand = 'In the First World War soldiers in opposite trenches shot past each other, on purpose, for weeks. Nobody had arranged it.'
tags = ['games', 'cooperation', 'evolution', 'computers', 'game theory']
glance = (
 'how meeting again gets people out of the prisoner’s dilemma, what makes a strategy successful, what misunderstandings do, and why being too clever does not pay.',
 'Part 2.',
 'four interactive figures: duels between strategies, a tournament for which you write your own, the shadow of the future and a population that evolves, plus six worked problems.')
sections = [
 ('Live and Let Live', '''
On the Western Front the same units often lay opposite one another for months. And something happened that enraged the generals. Shells came at the same time and hit the same empty spot every day. During breakfast nobody shot. If somebody broke the rule, there were two shots for one, and then quiet again.

Whoever shoots first has the advantage. It is a <strong>prisoner’s dilemma</strong> as in <a href="the-prisoners-dilemma.html">Part 2</a>. And yet there was peace, between enemies, without a word. The political scientist Robert Axelrod used this as his strongest example. [[axelrod1984]]

What is different from the two cells? The soldiers knew they would meet again <strong>tomorrow</strong>. If you hurt me today, I can pay you back. And if you spare me, I can do that too.

The generals ended it by changing units often and ordering raids. They understood the game quite well.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From trench to tournament.', 'The points are in order but not to scale.')),
 ('Two Programs Meet', '''
Let two players repeat the dilemma many times. Now one can have a <strong>strategy</strong>: a rule that says what to do next, after everything that has happened.

<strong>Always defect</strong> is one. <strong>Always cooperate</strong> another. <strong>Tit for tat</strong> begins kindly and then does what the other did last. The <strong>grudger</strong> cooperates until it is cheated once, and never again after that. <strong>Win-stay, lose-shift</strong> keeps to its choice if the result was good and changes otherwise.

Let them play in pairs. Against a cheat tit for tat loses only the first round. With kind ones it is kind for ever. It never wins a single duel: it can at best draw. That sounds like a loser.

But the points are what counts, not the victories. Two who fight each other can win and still both be poor.''', ('match', 'A duel over fifty rounds.', 'Choose two strategies and add some misunderstandings.')),
 ('The Tournament', '''
In 1980 Axelrod asked experts in game theory to send in programs. Fourteen came, some of them very cunning. Everyone played against everyone. The winner was the <strong>shortest</strong>: tit for tat, sent in by the psychologist Anatol Rapoport.

Axelrod published the result and invited people again. This time 62 entries came from six countries. All knew what had won, and many had built something to beat it. Rapoport sent in tit for tat again. And it won <strong>again</strong>. [[axelrod1980]]

What did the successful ones have in common? They were <strong>nice</strong>: never the first to cheat. They <strong>struck back</strong> at once. They <strong>forgave</strong>. And they were <strong>clear</strong>: one could see through them quickly.

Later work has qualified that. Which program wins depends on who else takes part. In 2012 William Press and Freeman Dyson even found strategies that can <em>force</em> a naive opponent into an unfair division. [[press2012]] But among many who learn, they do not get far either.

Now it is your turn.''', ('tour', 'Enter your own strategy.', 'Decide what you do after each result, then start the tournament.')),
 ('The Shadow of the Future', '''
When is it worth being faithful? Suppose that after each round the game continues with a certain probability. If the chance is great, the future weighs heavily: whoever cheats today loses many good rounds. If it is small, one takes what one can get.

With Axelrod’s numbers the border is at <strong>two thirds</strong>. If a game continues less often than that, tit for tat no longer holds. This is called the <strong>shadow of the future</strong>.

It explains why the same person is honest with the baker and is cheated at the tourist trap. Why diamond dealers seal deals by handshake: everyone knows everyone. Why firms put their good name in large letters on the door. And why the last weeks before a contract ends are the hardest.

If the <strong>number</strong> of rounds is known, it even crumbles completely in theory. In the last round one cheats, so also in the one before, and so on. We know this from <a href="thinking-one-step-ahead.html">Part 1</a>. And as there, people do not think that far.''', ('shadow', 'Is it worth being faithful?', 'Change the chance of meeting again and the temptation.')),
 ('Noise', '''
Real life has <strong>misunderstandings</strong>. A letter gets lost, a joke goes wrong. Two tit-for-tat players then fall into a feud: I pay you back, you pay me back, for ever. The Hatfields and the McCoys.

What helps is <strong>generosity</strong>: overlook a cheat now and then, about one in three. Too much, and one is exploited.

Martin Nowak and Karl Sigmund let strategies compete over many generations, with mistakes. Successful ones have more offspring. First the cheats win. Then a few tit-for-tat players clear up. They are replaced by more generous ones. Then even the good-natured spread, and with them the cheats come back.

In 1993 they found one that often held out: <strong>win-stay, lose-shift</strong>. It repairs a mistake within two rounds and exploits those who put up with everything. [[nowak1993]] Trust does not last for ever here. It comes and goes, like the weather.''', ('evolve', 'Generations of strategies.', 'Change the number of mistakes and see who spreads.')),
 ('No Head Needed', '''
Look at the last figure again. None of these programs thinks. They only have more or less offspring. And still, something that looks like loyalty comes about.

Axelrod wrote his most influential article together with a <strong>biologist</strong>, William Hamilton. They asked whether cleaner fish and bacteria also play this game. [[axelrod1981]] How often it really occurs among animals is disputed. But the idea remains: a game needs no players who understand it.

What happens if strategies are not chosen but <strong>inherited</strong>? On to <a href="games-that-evolution-plays.html">Part 6</a>.''', None)]
problems = [
 ('Tit for tat against a cheat', 'Ten rounds with the payoffs 5, 3, 1, 0. What do both get?', 'Tit for tat: 0 + 9 × 1 = 9. The cheat: 5 + 9 = 14.'),
 ('Two of a kind', 'What do two tit-for-tat players and what do two cheats get in ten rounds?', '30 each and 10 each.'),
 ('Three in a tournament', 'Two tit for tat and one cheat, everyone against everyone, ten rounds. Who wins?', 'Tit for tat gets 30 + 9 = 39, the cheat 14 + 14 = 28.'),
 ('The border', 'Temptation 5, reward 3, punishment 1, sucker 0. From what chance of continuing does it pay to be faithful to tit for tat?', 'The larger of (5 − 3)/(5 − 1) = 1/2 and (5 − 3)/(3 − 0) = 2/3. So 2/3.'),
 ('How long?', 'A game continues with a probability of 90%. How many rounds does it last on average?', '1/(1 − 0.9) = 10.'),
 ('A feud', 'Two tit-for-tat players, one misunderstanding. What do they get per round after that?', 'They take turns: 5 and 0, on average 2.5 instead of 3.')]
openq = [('Do animals return favours?', 'Vampire bats share blood with those who shared with them. Whether this is tit for tat or something simpler is debated.'), ('Which strategy is really the best?', 'There is none that beats all others in every company. It depends on who else is there.'), ('How does trust begin among strangers?', 'Reputation helps. What a star rating on the Internet is worth, and how it can be faked, is studied a great deal.')]
tryit = [('Play ten rounds.', 'Two people, two cards, points 5, 3, 1, 0. First announce the number of rounds, then keep it secret. Compare.'), ('Build something better.', 'In Figure 4 look for a strategy that comes first. Then change the noise.'), ('Stop a feud.', 'Is there someone with whom you only ever “pay back”? Give way once and see.'), ('Look for the shadow.', 'Where do you meet people only once, where again and again? Do you behave differently?')]
myths = [('Tit for tat is unbeatable.', 'It never wins a duel. It collects the most points in many groups, not in all.'), ('Cooperation needs friendship.', 'Meeting again is enough. That even worked in the trenches.'), ('Whoever is nice is stupid.', 'The successful programs were nice, but they struck back.'), ('Forgiving is weakness.', 'With misunderstandings, those who never forgive lose.')]
keys = ['If one meets again, cooperation can pay.', 'Good strategies are nice, strike back, forgive and are clear.', 'The chance of meeting again must be large enough.', 'With misunderstandings generosity helps.', 'No strategy is best in every company.']
quiz_intro = 'Ten quick questions on cooperation.'
people = [
 ('Robert Axelrod', 'United States', 'The tournament (1980)', 'Political scientist. Asked how cooperation arises without a ruler.'),
 ('Anatol Rapoport', '1911–2007<br>Ukraine, United States, Canada', 'Tit for tat (1980)', 'Pianist, mathematician and peace researcher.'),
 ('William Hamilton', '1936–2000<br>England', 'Cooperation in evolution (1981)', 'One of the most important evolutionary biologists since Darwin.'),
 ('Martin Nowak', 'Austria', 'Strategies with mistakes (1990s)', 'With Karl Sigmund. Asked what happens when players err.')]
REFS = {
 'axelrod1980': ref('Axelrod, R.', 1980, 'More effective choice in the prisoner’s dilemma', '<em>Journal of Conflict Resolution</em>, 24: 379–403.'),
 'axelrod1981': ref('Axelrod, R. &amp; Hamilton, W. D.', 1981, 'The evolution of cooperation', '<em>Science</em>, 211: 1390–1396.'),
 'axelrod1984': ref('Axelrod, R.', 1984, 'The Evolution of Cooperation', 'Basic Books, New York.'),
 'nowak1993': ref('Nowak, M. &amp; Sigmund, K.', 1993, 'A strategy of win-stay, lose-shift that outperforms tit-for-tat in the Prisoner’s Dilemma game', '<em>Nature</em>, 364: 56–58.'),
 'press2012': ref('Press, W. H. &amp; Dyson, F. J.', 2012, 'Iterated Prisoner’s Dilemma contains strategies that dominate any evolutionary opponent', '<em>Proceedings of the National Academy of Sciences</em>, 109: 10409–10413.')}
glossary = [
 G('Tit for tat', 'A strategy for repeated games: begin by cooperating, then do what the other did last.'),
 G('Shadow of the future', 'The influence that the chance of meeting again has on decisions made today.')]
