title = 'No Perfect Vote'
summary = 'The same voters, the same opinions, and yet five different winners. Why the rules of an election matter so much, and why none of them is without a flaw.'
stand = 'In 2009 the city of Burlington elected a mayor. Another candidate would have beaten the winner, and every other rival, one against one.'
tags = ['games', 'voting', 'democracy', 'mathematics', 'game theory']
glance = (
 'how to turn many opinions into one decision, why majorities can go round in circles, what Arrow’s theorem says and what it does not, and when it pays to vote against one’s own opinion.',
 'Part 3. Counting is enough.',
 'four interactive figures: one election under five rules, a circle of majorities, a spoiler on a line and a tactical vote, plus six worked problems.')
sections = [
 ('Who Won?', '''
Two candidates: whoever has more votes wins. Nobody can object to that. The trouble begins with the <strong>third</strong>.

Suppose 55 people are to choose among five. Everyone puts all five in order. Now we count. Whoever comes first most often? Or a run-off between the two best? Or always throw out the last one and transfer the votes? Or points for every place? Or the one who beats all others <strong>one against one</strong>?

All that sounds reasonable. But in Figure 3 each of these five rules has a <strong>different winner</strong>. With the same ballots.

So whoever fixes the rule has a good deal of influence on the result. That does not make elections worthless. If most people agree, all rules lead to the same end. But if it is close, not only the people have spoken. The arithmetic has too.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Two and a half centuries of counting.', 'The points are in order but not to scale.')),
 ('Five Rules, Five Winners', '''
<strong>First past the post:</strong> each voter names one, and the one named most wins. Simple. But the winner may be the one whom most people like <strong>least</strong>.

<strong>Run-off:</strong> the two best compete again. <strong>Instant run-off:</strong> the last is thrown out each time and the votes move on. <strong>Points</strong>, after Jean-Charles de Borda, who proposed them in Paris in 1770: a last place counts nothing, the next one point, and so on. That finds the one who is well placed with many.

<strong>One against one:</strong> the Marquis de Condorcet demanded that whoever beats all others in a duel should win. [[condorcet1785]] That is hard to argue with. Such a person is called a <strong>Condorcet winner</strong>.

In Burlington the instant run-off was used. Andy Montroll was preferred by a majority to each of the others. But few had put Montroll <strong>first</strong>, so Montroll was thrown out early. The city later dropped the method, and has since brought it back in part. With other rules others would have complained.''', ('five', 'One election, five results.', 'Change the size of the groups and see who wins under which rule.')),
 ('Round in Circles', '''
Why not simply always take the winner of the duels? Because there may be <strong>none</strong>. Condorcet noticed this himself.

Three friends choose a film. One wants comedy, then thriller, then drama. The second thriller, drama, comedy. The third drama, comedy, thriller. Comedy beats thriller 2:1. Thriller beats drama 2:1. And drama beats comedy 2:1. <strong>Rock, paper, scissors</strong> again, as with the lizards of <a href="games-that-evolution-plays.html">Part 6</a>.

Each single person is perfectly reasonable. But the group has no consistent opinion. “The will of the majority” may not exist.

If one votes in pairs, then the <strong>order</strong> decides. Whoever sets the agenda can bring any of the three to victory. Three friends will notice. A parliament may not.

How often does it occur? If all orders were equally likely, with three candidates in about 9% of large elections. In reality it seems to be rarer, for opinions often lie along a line.''', ('circle', 'Who beats whom?', 'Set the sizes of six groups. Can you make a circle?')),
 ('Spoilers', '''
On a line from left to right two candidates stand to the left and one to the right. The two on the left share their votes, and the right one wins, although most people are on the left. The one with no chance is called a <strong>spoiler</strong>.

It would be nice if that did not happen: whether A or B wins should depend only on how people rank A and B, not on whether C stands. In 1951 Kenneth Arrow wrote down this wish with a few others that are quite harmless. If all prefer A to B, A is ahead. Any order is allowed on a ballot. The result is a proper order. And there is no dictator.

Then he proved that with three or more candidates <strong>no rule</strong> based on ranking fulfils them all. [[arrow1951]] Not that nobody has found one yet. There can be <strong>none</strong>.

That does not mean that democracy is impossible, as one sometimes reads. It means one must choose <strong>which</strong> flaw one can live with best. Some also want to change the ballot: with <strong>marks</strong> instead of ranks, as at school, a part of the problem disappears. [[balinski2011]] Others take its place.''', ('spoil', 'A third one joins in.', 'Move the candidates along the line.')),
 ('Voting Tactically', '''
“I like the small party best, but that would be a wasted vote.” Whoever thinks this way is <strong>playing</strong>. In 1973 Allan Gibbard showed, and Mark Satterthwaite independently, that every rule with at least three possible results, apart from dictatorship, sometimes rewards not telling the truth. [[gibbard1973]]

So honesty in voting cannot be built in, unlike in Vickrey’s auction. There money helped. Here there is none.

Some rules make it <strong>easier</strong>, others harder. With points one may put the strongest rival in last place, against one’s own conviction. Borda is said to have replied to this that his system was only intended for honest people.

In practice it takes a lot to vote tactically: one must know how the others vote. And if all do it, it can go very wrong. Many people vote honestly simply because they want to say what they think. Game theory has a hard time explaining why they vote <strong>at all</strong>: a single vote almost never decides.''', ('tactic', 'Is it worth lying?', 'Change the ballots of one group and see whether it helps them.')),
 ('And Yet One Must Vote', '''
“No perfect system” does not mean “all are equally bad”. With first past the post two large parties usually grow up. Run-offs reward the broad middle a little more. Points reward compromise and invite tactics. A country must decide what it values.

It is also important that the rules are fixed <strong>before</strong> the election and are the same for all. And that the losers accept them. That cannot be calculated.

In voting, everyone gets the same. In the last part it is about the opposite: thousands of people and thousands of places, and each person needs exactly <strong>one</strong>, but the right one. Money is out of the question. On to <a href="matching-pupils-and-kidneys.html">Part 10</a>.''', None)]
problems = [
 ('Three groups', '40 rank A, B, C. 35 rank C, B, A. 25 rank B, C, A. Who wins with first past the post, who in a run-off?', 'A with 40. In the run-off C beats A by 60:40.'),
 ('One against one', 'Who is the Condorcet winner there?', 'B: beats A 60:40 and C 65:35.'),
 ('Points', 'How many points (2, 1, 0) do the three get?', 'A 80, B 125, C 95. B wins.'),
 ('Friends', 'In the film circle you want drama to win. In what order do you put the votes?', 'First comedy against thriller. Comedy wins, and then loses to drama.'),
 ('Ballots', 'How many different orders are there of five candidates?', '5 × 4 × 3 × 2 × 1 = 120.'),
 ('A single vote', '1,001 people toss a coin between two candidates. How likely is it that yours decides?', 'The other 1,000 must split evenly: about 2.5%. If it is not evenly balanced, it is far less.')]
openq = [('Which system causes least harm?', 'Experts on voting disagree. Many consider first past the post one of the weakest.'), ('How often do voters really vote tactically?', 'Surveys give very different numbers, from a few per cent to a third.'), ('Why do people vote at all?', 'Duty, habit, the wish to belong. Pure calculation cannot explain it.')]
tryit = [('Vote on lunch.', 'Let a group put four dishes in order and count by all five rules.'), ('Look for a circle.', 'In a group of friends compare three films in pairs. Is there a circle?'), ('Set the agenda.', 'With the film circle: who wins in which order?'), ('Your own country.', 'What method is used where you live? For parliament, for the town, in your club?')]
myths = [('The majority always has a clear will.', 'With three or more choices it can go round in circles.'), ('Arrow proved that democracy is impossible.', 'He proved that no ranking rule meets all of a short list of wishes.'), ('Whoever has most first places is the most popular.', 'The same person may also have most last places.'), ('There is a voting system without tactics.', 'Not with three or more possible winners, unless one person decides.')]
keys = ['With three or more candidates the rule can decide the result.', 'Majorities can go round in circles.', 'No ranking rule meets all of Arrow’s conditions.', 'Every rule sometimes rewards voting against one’s own opinion.', 'One must choose which flaw one can live with.']
quiz_intro = 'Ten quick questions on voting.'
people = [
 ('Jean-Charles de Borda', '1733–1799<br>France', 'Voting by points (1770)', 'Sailor and engineer. Also helped to measure the metre.'),
 ('Marquis de Condorcet', '1743–1794<br>France', 'Duels and circles (1785)', 'Stood up for women’s rights and against slavery. Died in prison during the Revolution.'),
 ('Kenneth Arrow', '1921–2017<br>United States', 'The impossibility theorem (1951)', 'It was his doctoral thesis. Nobel Prize 1972.'),
 ('Allan Gibbard', 'United States', 'No vote without tactics (1973)', 'Philosopher who also wrote on what we mean by “right”.')]
REFS = {
 'condorcet1785': ref('Condorcet, M. J. A. N. de Caritat, marquis de', 1785, 'Essai sur l’application de l’analyse à la probabilité des décisions rendues à la pluralité des voix', 'Imprimerie royale, Paris.'),
 'arrow1951': ref('Arrow, K. J.', 1951, 'Social Choice and Individual Values', 'Wiley, New York.'),
 'gibbard1973': ref('Gibbard, A.', 1973, 'Manipulation of voting schemes: A general result', '<em>Econometrica</em>, 41: 587–601.'),
 'balinski2011': ref('Balinski, M. &amp; Laraki, R.', 2011, 'Majority Judgment: Measuring, Ranking, and Electing', 'MIT Press, Cambridge, MA.')}
glossary = [
 G('Condorcet winner', 'A candidate who would beat each of the others in a vote of one against one.', 'Condorcet winners'),
 G('Borda count', 'A voting rule that gives points for each place on the ballot.'),
 G('Arrow’s theorem', 'The proof that no voting rule based on rankings of three or more candidates can satisfy a short list of reasonable conditions.', 'Arrow’s impossibility theorem')]
