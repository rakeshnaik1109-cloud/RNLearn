title = 'Thinking One Step Ahead'
summary = 'Some games are decided before the first move. How to find the best plan by starting at the end, why it even works for pirates, and why people often ignore it.'
stand = 'Five pirates have to share a hundred gold coins. The oldest proposes, all vote, and if at least half agree, it is done. If not, the oldest goes overboard. The oldest keeps 98.'
tags = ['games', 'strategy', 'mathematics', 'decisions', 'game theory']
glance = (
 'what a game is for mathematicians, how to solve one from the end, why chess is in principle boring, and what happens when the others do not think as far as you do.',
 'Nothing but counting.',
 'four interactive figures: a game of matches against a perfect opponent, three heaps in the binary system, a crew of pirates and a pot that grows until somebody takes it, plus six worked problems.')
sections = [
 ('Ninety-Eight Coins', '''
How can the oldest pirate get away with that? Think of the <strong>end</strong>.

If only two pirates are left, the older one votes yes, which is half. So that one keeps everything, and the youngest gets nothing. Now take three. The oldest needs one more vote. The youngest knows: if this fails, I get nothing. So <em>one coin</em> is enough to win that vote. With four, one coin goes to the pirate who would leave empty-handed with three. With five, one coin each to the two who would go empty-handed with four. That leaves 98.

It sounds mad, and yet every step is sound. This way of thinking is called <strong>backward induction</strong>: go to the end, ask what the last player will do, treat it as settled and take one step back.

This series is about situations in which your result depends on what <strong>others</strong> do, who are thinking about you. For mathematicians all that is a <strong>game</strong>: a market, a traffic jam, an election, a fight between lizards. John von Neumann and Oskar Morgenstern made a science of it in 1944. [[neumann1944]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From heaps of matches to a solved board game.', 'The points are in order but not to scale.')),
 ('A Game You Cannot Win', '''
On the table lie some matches. You and your opponent take turns, each taking one, two or three. Whoever takes the last match wins.

Start at the end. If 1, 2 or 3 are left and it is your turn, you win. With <strong>4</strong> you lose: whatever you take, the rest goes to the other. With 5, 6 or 7 you can put your opponent in front of 4. So 4, 8, 12, 16 and so on are <strong>losing positions</strong>, and everything else wins. There is nothing more to know.

So the game is over before it begins. If there are 21 matches, whoever starts wins by taking one. The only thing left is the hope that the other makes a mistake.

Try it. The machine does not make mistakes, but it is polite and lets you start.''', ('sticks', 'The last match wins.', 'Take 1, 2 or 3 matches. Can you beat the machine?')),
 ('Three Heaps', '''
Now three heaps. In each turn you may take as many as you like, but only from <strong>one</strong> heap. This is Nim, and here simple counting does not help.

In 1901 Charles Bouton of Harvard found the solution, and it is beautiful. Write the sizes of the heaps in the <strong>binary system</strong>, one below the other. Count the ones in every column. If the number is <strong>even everywhere</strong>, whoever is to move loses. If it is odd anywhere, there is a move that makes everything even, and one should make it. [[bouton1901]]

Why? A move changes one row, and so at least one column becomes odd. The opponent makes it even again. And zero heaps, the end, is even everywhere.

Strangely, this game contains all others of its kind. Every game in which both have the same moves and the last one wins is a Nim heap in disguise. That was shown in the 1930s by Roland Sprague and Patrick Grundy.''', ('heaps', 'Bouton’s trick.', 'Change the heaps and look for the winning move.')),
 ('The Same with People', '''
Ernst Zermelo showed in 1913 that the idea works for <strong>chess</strong> too. Either White can force a win, or Black can, or both can force a draw. Which of the three holds nobody knows. [[zermelo1913]] There are too many positions, more than atoms on Earth.

For <strong>draughts</strong> on 64 squares the question is settled. Jonathan Schaeffer’s group had computers calculate for 18 years, until 2007. With perfect play it is a <strong>draw</strong>. [[schaeffer2007]]

Backward induction also tells you what a threat is worth. “If you open a shop here, I will ruin us both with low prices.” Would the other really do that once the shop is open? If not, the threat is empty. Reinhard Selten made this into a rule: only believe in plans that would still be sensible <strong>when the time comes</strong>.

The pirates show how far this goes. Change their number, and the shares jump in a way nobody would guess.''', ('pirates', 'Sharing among pirates.', 'Choose the size of the crew.')),
 ('When Reason Goes Too Far', '''
Two people sit before a pot. They take turns. Whoever has the turn may take most of it and end the game. Or pass, and the pot <strong>doubles</strong>.

In the last round one would certainly take. So the other should take in the round before. And so on, back to the start: the first takes the tiny pot at once. Backward induction says so. Common sense says: what a pity.

In 1992 Richard McKelvey and Thomas Palfrey tried it with real money. In the version with four moves only about <strong>7 percent</strong> took the pot at the first chance. Most passed for a while. [[mckelvey1992]] And they did better than the “rational” players would have.

Are people stupid? No. It is enough to suspect that <em>some</em> others might pass. Then it pays to wait as well, for a while. The right answer depends on <strong>what you believe about the others</strong>, and not only on logic.''', ('pot', 'Take it or leave it.', 'How trusting is your opponent? Find the best moment.')),
 ('Moving at the Same Time', '''
In all these games one moves after the other, and everything lies open. Then thinking from the end is enough, at least if everyone does it.

Most of life is different. Two shops set their prices overnight. Two drivers reach a crossing. Two suspects sit in separate rooms. Nobody knows what the other is doing right now. There is no end to start from.

What is sensible then? The most famous answer is a disappointment. On to <a href="the-prisoners-dilemma.html">Part 2</a>.''', None)]
problems = [
 ('Twenty-one', 'You start with 21 matches and may take 1 to 3. What is your first move, and what next?', 'Take 1, leaving 20. Then always complete the opponent’s move to 4.'),
 ('Up to five', 'One may take 1 to 5 matches. Which positions lose?', 'Multiples of 6.'),
 ('Whoever takes the last loses', 'The same game with 1 to 3, but the last match loses. Which positions are bad?', '1, 5, 9, 13 and so on: always one more than a multiple of 4.'),
 ('Nim', 'The heaps are 3, 5 and 7. Is it a win for the player to move?', '011, 101, 111: the columns contain 2, 2 and 3 ones. The last is odd, so yes. For example 3 → 2: 010, 101, 111 is even everywhere.'),
 ('Four pirates', 'How does the oldest of four share the coins?', '99, 0, 1, 0. One coin goes to the one who would get nothing with three pirates.'),
 ('The pot', 'The pot holds €1 and doubles whenever someone passes. Whoever takes it gets 80%. What does the taker get in round 6?', 'The pot is 2⁵ = €32, so €25.60.')]
openq = [('Is chess a draw?', 'Nearly every expert believes so. A proof is out of reach.'), ('How many steps ahead do people think?', 'Mostly one or two, but it depends on experience and on who the opponent is.'), ('Why do people pass?', 'Trust, kindness, mistakes, or the suspicion that others are kind? Experiments cannot separate them fully.')]
tryit = [('Win every evening.', 'Play the matches game with friends. Let them choose the number of matches and then choose generously who starts.'), ('Think back from the end.', 'You must be at the station at 10. Plan your morning backwards.'), ('Test a threat.', 'Next time someone threatens, ask: would they really do it when it comes to that?'), ('Play the pot.', 'Play Figure 6 with coins and a friend. How far do you get?')]
myths = [('Game theory is about board games.', 'It is about all decisions that depend on one another.'), ('Whoever starts has the advantage.', 'It depends on the position. With 20 matches the first player loses.'), ('Computers have solved chess.', 'They play better than any person. Solving would mean a proof for all positions.'), ('Rational players always do better.', 'Two who pass earn more than two who calculate to the end.')]
keys = ['A game is any situation in which results depend on the decisions of several.', 'If moves follow each other openly, start at the end.', 'Positions are either won or lost, before anyone moves.', 'Only believe threats that would be sensible when the time comes.', 'What is best also depends on how far the others think.']
quiz_intro = 'Ten quick questions on thinking ahead.'
people = [
 ('Ernst Zermelo', '1871–1953<br>Germany', 'Chess is determined (1913)', 'Better known for the foundations of set theory.'),
 ('John von Neumann', '1903–1957<br>Hungary, United States', 'Founder of game theory (1928, 1944)', 'Also helped to shape computers and quantum mechanics.'),
 ('Reinhard Selten', '1930–2016<br>Germany', 'Believable plans (1965)', 'Shared the Nobel Prize of 1994. Also tested his theories in the laboratory.'),
 ('Jonathan Schaeffer', 'Canada', 'Draughts solved (2007)', 'Had computers calculate for 18 years.')]
REFS = {
 'bouton1901': ref('Bouton, C. L.', 1901, 'Nim, a game with a complete mathematical theory', '<em>Annals of Mathematics</em>, 3: 35–39.'),
 'zermelo1913': ref('Zermelo, E.', 1913, 'Über eine Anwendung der Mengenlehre auf die Theorie des Schachspiels', '<em>Proceedings of the Fifth International Congress of Mathematicians</em>, vol. 2: 501–504.'),
 'neumann1944': ref('von Neumann, J. &amp; Morgenstern, O.', 1944, 'Theory of Games and Economic Behavior', 'Princeton University Press.'),
 'mckelvey1992': ref('McKelvey, R. D. &amp; Palfrey, T. R.', 1992, 'An experimental study of the centipede game', '<em>Econometrica</em>, 60: 803–836.'),
 'schaeffer2007': ref('Schaeffer, J. et al.', 2007, 'Checkers is solved', '<em>Science</em>, 317: 1518–1522.')}
glossary = [
 G('Game theory', 'The mathematics of situations in which the result for each depends on the decisions of all.', 'game-theoretic'),
 G('Backward induction', 'Solving a game by starting with the last decision and working back to the first.')]
