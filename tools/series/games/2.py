title = 'The Prisoner’s Dilemma'
summary = 'Each does what is best, and all are worse off. A little table from 1950 explains price wars, empty seas and dirty kitchens, and what helps against them.'
stand = 'In January 1950 two mathematicians played a simple game a hundred times and wrote down what they were thinking. One of them noted: “He’s a shady character.”'
tags = ['games', 'cooperation', 'economics', 'environment', 'game theory']
glance = (
 'how to read a payoff table, why it can be sensible to be selfish and silly at the same time, what this has to do with fishing and petrol prices, and what gets people out of the trap.',
 'Part 1 helps, but is not needed.',
 'four interactive figures: a table of payoffs you can change, two petrol stations, a shared meadow and a group that may punish, plus six worked problems.')
sections = [
 ('Two Cells', '''
Two suspects sit in separate cells. The prosecutor makes each the same offer. “If you confess and your partner keeps silent, you go free and your partner gets <strong>ten years</strong>. If both confess, both get <strong>six</strong>. If both keep silent, I can only prove a small matter: <strong>one year</strong> each.”

What would you do? Suppose the other keeps silent. Then confessing is better: free instead of one year. Suppose the other confesses. Then confessing is better too: six instead of ten. <strong>Whatever</strong> the other does, you should confess. The other thinks the same. So both get six years, and it could have been one.

The numbers were invented in 1950 by Merrill Flood and Melvin Dresher at the RAND Corporation in California. [[flood1958]] The story with the cells was told a little later by the mathematician Albert Tucker, who had to explain the thing to psychologists. It became the most famous game in science.

Nobody here is stupid or evil. That is exactly what is disturbing.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('A trap and the ways out.', 'The points are in order but not to scale.')),
 ('Reading the Table', '''
Write it as a table. You choose the row, the other the column. In every field stand two numbers: what you get and what the other gets.

If one choice is better <strong>whatever the other does</strong>, it is called a <strong>dominant strategy</strong>. Then there is nothing to think about. In the prisoner’s dilemma “defect” is dominant for both, and yet both would prefer the field where they cooperate.

It all depends on the order of four numbers: the <strong>temptation</strong> to cheat alone, the <strong>reward</strong> for both, the <strong>punishment</strong> for both and the pay of the <strong>sucker</strong> who was cheated. In exactly this order, it is a prisoner’s dilemma.

Shift the numbers a little and a different game appears. If cheating pays less than working together, it is a <strong>stag hunt</strong>: everyone would like to cooperate, if only they could be sure of the others. If the worst is that both are stubborn, it is <strong>chicken</strong>: two cars race towards each other, and whoever swerves loses.''', ('matrix', 'Four numbers, many games.', 'Change the payoffs and see where the arrows lead.')),
 ('A Price War', '''
Two petrol stations stand on opposite sides of a road. Drivers go to the cheaper one. If both ask a high price, both earn well. But a cent less brings <strong>all</strong> the customers. So one goes down. The other follows. In the end both hardly earn anything.

For drivers that is wonderful. What is a trap for the players can be good for <strong>third parties</strong>. That is why agreements on prices are forbidden, and why competition authorities offer the first member of a cartel that confesses a way out without punishment. It is the prosecutor’s offer, used on purpose.

Often, though, there is no happy third party. Athletes who dope, countries that arm, firms that shout louder and louder in advertising: in the end everyone has paid, and nobody is ahead.''', ('shops', 'Two petrol stations.', 'Set your price, then let both react in turn.')),
 ('The Meadow of All', '''
A village shares a meadow. Each farmer thinks: one more cow brings me its whole milk. The grass it eats is missing from <strong>all</strong> the cows, and mine are only a few. So everyone adds a cow, and another. In the end the cows are thin and the meadow is bare.

Garrett Hardin called this the <strong>tragedy of the commons</strong> in 1968. [[hardin1968]] It is a prisoner’s dilemma with many players, and it explains overfishing, traffic jams and why carbon dioxide is so hard to stop.

Hardin saw only two ways out: the state or private property. Elinor Ostrom went and looked. Swiss alpine pastures, Japanese forests, irrigation canals in Spain: many commons have worked for <strong>centuries</strong>, without either. The villagers knew each other, made their own rules, watched each other and had small penalties that grew with repetition. [[ostrom1990]] In 2009 Ostrom was the first woman to receive the Nobel Prize in economics.''', ('meadow', 'A shared pasture.', 'How many cows does each farmer send, and how many would be wise?')),
 ('The Price of Being Fair', '''
What do people really do? Flood and Dresher’s two mathematicians, John Williams and Armen Alchian, cooperated about <strong>two times out of three</strong>, against the theory. [[flood1958]] In thousands of experiments since, about half of those who play once cooperate, more or less depending on the stakes and the wording.

But in groups that meet again and again, cooperation <strong>crumbles</strong>. Not because people turn wicked. Most cooperate if the others do. They see that somebody is taking a free ride, and they do not want to be the fool.

Ernst Fehr and Simon Gächter gave people the chance to <strong>punish</strong> free riders, though it cost the punishers money themselves and brought them nothing back. They did it. And at once cooperation rose instead of falling. [[fehr2002]] Anger, it seems, is a tool that holds groups together.''', ('public', 'The common pot.', 'Watch the contributions with and without punishment.')),
 ('Out of the Trap', '''
So the dilemma is not a law that condemns us. It is a warning about <strong>rules</strong>. If good people keep getting bad results, look at the table before you look at the people. One can change the numbers: with penalties, contracts, deposits, praise, and by letting people see each other.

And there is another way out, which changes no number at all: <strong>meeting again</strong>. But this takes some preparation, and it is waiting in <a href="why-cooperation-survives.html">Part 5</a>.

First a different question. In the prisoner’s dilemma each had one answer that was always best. What if there is none? If the best choice depends on what the other chooses, and that depends on mine? A 21-year-old student found an answer that fits on one page. On to <a href="nashs-balance-point.html">Part 3</a>.''', None)]
problems = [
 ('Dominant?', 'You get 3 or 0 for A (depending on the other), and 5 or 1 for B. Is there a dominant strategy?', 'Yes, B: 5 > 3 and 1 > 0.'),
 ('The dilemma', 'Temptation 5, reward 3, punishment 1, sucker 0. How much do both lose together compared with cooperation?', '6 − 2 = 4 points.'),
 ('A penalty', 'How large must a fine for cheating be so that it is no longer worthwhile in this game?', 'More than 2 against a cooperator (5 − 3) and more than 1 against a cheat. So more than 2.'),
 ('The meadow', 'A cow yields 1 − X/100, where X is the number of all cows. Which X gives the most in total?', 'X(1 − X/100) is greatest at X = 50, and yields 25.'),
 ('Ten farmers', 'In balance n farmers together send 100n/(n + 1) cows. What is the total yield with ten?', 'X = 90.9; 90.9 × 0.091 = 8.3, a third of what is possible.'),
 ('The common pot', 'Five people each have €10. What is put in is doubled and shared equally. What does one euro bring back to the giver?', '2/5 = 40 cents. For the group it brings €2.')]
openq = [('Why do so many cooperate in one-off games?', 'Habit from daily life, real kindness or a mistake? All three probably play a part.'), ('Can the climate be treated like a commons?', 'Ostrom’s villages knew each other. It is unclear which of their rules work among 200 countries.'), ('Is costly punishment innate?', 'It is found in many cultures, but to very different degrees, and sometimes it hits those who cooperate.')]
tryit = [('Find a dilemma at home.', 'Washing-up in a shared kitchen, noise in a restaurant, standing up at a concert. Write down the table.'), ('Play it with coins.', 'Two people each secretly put down heads (cooperate) or tails. Pay 5, 3, 1, 0 in sweets. First once, then ten times.'), ('Change the rules.', 'What small rule would solve your kitchen dilemma?'), ('Ask differently.', 'Call the same game once “the community game” and once “the stock market game” and see what people do.')]
myths = [('The dilemma shows that people are selfish.', 'It shows where selfish behaviour leads. Real people often cooperate.'), ('You only need to talk to each other.', 'Talking helps in experiments. But a promise alone does not change the table.'), ('Commons always end in tragedy.', 'Many have worked for centuries, with rules of their own.'), ('Every conflict is a prisoner’s dilemma.', 'Often it is a stag hunt or chicken, and then other remedies help.')]
keys = ['A dominant strategy is best whatever the others do.', 'In the prisoner’s dilemma both have one, and it leads both into a worse result.', 'Price wars and overfishing follow the same pattern.', 'What is bad for the players can be good for others.', 'Rules, reputation and penalties can change the table.']
quiz_intro = 'Ten quick questions on the dilemma.'
people = [
 ('Merrill Flood', '1908–1991<br>United States', 'The first experiment (1950)', 'With Melvin Dresher at the RAND Corporation.'),
 ('Albert Tucker', '1905–1995<br>Canada, United States', 'The story of the prisoners (1950)', 'Teacher of John Nash at Princeton.'),
 ('Garrett Hardin', '1915–2003<br>United States', 'The tragedy of the commons (1968)', 'Ecologist whose essay is still quoted and disputed.'),
 ('Elinor Ostrom', '1933–2012<br>United States', '<em>Governing the Commons</em> (1990)', 'Studied how villages manage what belongs to all.')]
REFS = {
 'flood1958': ref('Flood, M. M.', 1958, 'Some experimental games', '<em>Management Science</em>, 5: 5–26.'),
 'hardin1968': ref('Hardin, G.', 1968, 'The tragedy of the commons', '<em>Science</em>, 162: 1243–1248.'),
 'ostrom1990': ref('Ostrom, E.', 1990, 'Governing the Commons: The Evolution of Institutions for Collective Action', 'Cambridge University Press.'),
 'fehr2002': ref('Fehr, E. &amp; Gächter, S.', 2002, 'Altruistic punishment in humans', '<em>Nature</em>, 415: 137–140.')}
glossary = [
 G('Prisoner’s dilemma', 'A game in which each player does best by not cooperating, although both would gain if both cooperated.'),
 G('Dominant strategy', 'A choice that is best whatever the others do.', 'dominant strategies'),
 G('Tragedy of the commons', 'The overuse of something that belongs to all, because each user bears only a small part of the damage.')]
