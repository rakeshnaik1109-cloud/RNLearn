title = 'Cutting the Cake'
summary = 'Two children, one cake, no judge. How to divide things so that nobody envies anybody, why people turn down free money, and what the Talmud has to do with it.'
stand = 'One cuts, the other chooses. Parents all over the world have invented this rule, and mathematicians have needed seventy years to extend it to more children.'
tags = ['games', 'fairness', 'mathematics', 'psychology', 'game theory']
glance = (
 'how to divide without quarrel, what “fair” can mean, why a flat can be shared so that everyone thinks they have the best room, and what the ultimatum game says about pride.',
 'Parts 1 and 7.',
 'four interactive figures: a cake for two, an offer that can be refused, rooms and rent, and creditors sharing too little, plus six worked problems.')
sections = [
 ('One Cuts, the Other Chooses', '''
The rule is so simple that one overlooks how clever it is. Whoever cuts makes two pieces they find <strong>equally good</strong>, for the other will take the better one. Whoever chooses gets what they like best. So neither envies the other. And that without scales, without an adult, and without knowing what the other likes.

It is an old idea. In the Bible Abraham divides the land and Lot chooses. The law of the sea uses it for mining fields on the ocean floor: a company prepares two sites of equal value, and the international authority picks one.

What does <strong>fair</strong> mean here? There are several answers. <strong>Proportional</strong>: everyone gets at least their share by their own measure, with two so half. <strong>Envy-free</strong>: nobody would swap. <strong>Equal</strong>: all are equally happy. With two people the first two come to the same. With three they part company, and it becomes difficult.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Abraham to arithmetic.', 'The points are in order but not to scale.')),
 ('A Cake for Two', '''
Cakes are not the same all over. One loves cherries, the other chocolate. That is not a problem but an <strong>opportunity</strong>: if we like different things, both can get more than half.

Who has it better, the one who cuts or the one who chooses? If the cutter knows nothing, choosing is better: the cutter gets exactly half, the chooser usually more. But if the cutter <strong>knows</strong> what the other likes, the table is turned. Then the cut goes where the other just barely prefers the piece with less in it for the cutter.

For <strong>more</strong> people the Polish mathematician Hugo Steinhaus began to look for rules during the Second World War, in hiding. [[steinhaus1948]] His colleagues Banach and Knaster found one that gives everyone a fair share. But it allowed envy.

For three people an envy-free rule came around 1960. For any number of people one was found only in 1995, and nobody could say how many cuts it might take. In 2016 Haris Aziz and Simon Mackenzie found one with a bound. For <em>n</em> people it is n<sup>n<sup>n<sup>n<sup>n<sup>n</sup></sup></sup></sup></sup> steps: more than there are atoms in the universe, even for three. [[aziz2016]] Whether that can be done much better is an open question. Your birthday guests should not wait.''', ('cake', 'Cut!', 'Move the knife and the tastes. The other one chooses.')),
 ('Take It or Leave It', '''
Another way of sharing: you are given €10. You offer a stranger part of it. If the stranger <strong>accepts</strong>, both keep the money. If not, <strong>both get nothing</strong>.

Backward induction from <a href="thinking-one-step-ahead.html">Part 1</a> says: the stranger takes any amount, for something is better than nothing. So offer one cent. In 1982 Werner Güth and colleagues in Cologne tried it. Most offered between a third and a half. And several offers were <strong>refused</strong>. [[guth1982]]

People paid to punish unfairness. That has since been repeated hundreds of times, in poor and rich countries, also with large amounts. Offers below a fifth are refused about half the time. In some small societies people offer much less, or even more than half.

Are people irrational? Perhaps they only have a different goal. Pride counts. And whoever is known not to put up with everything gets better offers in <strong>future</strong>. We know this from <a href="why-cooperation-survives.html">Part 5</a>.''', ('offer', 'What do you offer?', 'Make an offer to one hundred strangers.')),
 ('Rooms and Rent', '''
Three friends rent a flat. One room is large, one quiet, one has a balcony. Who gets which, and who pays how much? If all rooms cost the same, everyone wants the best one. If the large one is very dear, nobody wants it. So there must be prices in between at which each wants a <strong>different</strong> room.

That there are always such prices was shown by Francis Su in 1999, with a surprisingly beautiful proof: you colour the corners of a triangle divided into many small ones. Somewhere there must be a small triangle with all three colours. There the friends agree. [[su1999]]

In practice there is a quicker way. Everyone says what each room is worth to them. Then give the rooms so that the <strong>sum</strong> of the values is greatest, and set the rents so that nobody would rather swap. That always works.

The same is possible with inheritances, divorces, or when chores are to be shared. Steven Brams and Alan Taylor even proposed a method for treaties between states: each side spreads 100 points over the disputed things. [[brams1996]]''', ('rent', 'Three friends, three rooms.', 'Change what the rooms are worth to Ada, Ben and Cleo.')),
 ('A Riddle from the Talmud', '''
A man dies and owes three people 100, 200 and 300. He leaves too little. The Talmud, almost two thousand years old, says: with 100 all get the <strong>same</strong>, 33⅓. With 300 it is shared <strong>in proportion</strong>: 50, 100, 150. And with 200: 50, 75, 75. For centuries scholars wondered what rule might be behind it.

In 1985 Robert Aumann and Michael Maschler solved the riddle with game theory. [[aumann1985]] The key stands elsewhere in the Talmud. Two hold a garment. One says “all is mine”, the other “half is mine”. Judgement: three quarters and one quarter. For the second one admits that half belongs to the first. Only the <strong>disputed</strong> half is shared equally.

If you apply this to every <strong>pair</strong> of creditors, there is exactly one way of sharing for each estate. And for 100, 200 and 300 it gives just the numbers in the Talmud.

Today a bankrupt firm’s money is usually shared in proportion to the debts. That is also fair. Just in another way.''', ('talmud', 'Too little for all.', 'Change what is left and compare three rules.')),
 ('What Is Fair?', '''
Equal, in proportion, by need, by merit? Mathematics does not decide what is fair. But it can do something useful: it says exactly what a rule <strong>promises</strong>, whether it can be kept, and which wishes <strong>contradict</strong> each other.

That is an important service. Whoever quarrels about fairness often only means different things by the word.

With cake everyone gets their own piece. But a village can only build <strong>one</strong> bridge, and a country has only one government. What if all have to live with the same result? Then one votes. And there mathematics has a nasty surprise in store. On to <a href="no-perfect-vote.html">Part 9</a>.''', None)]
problems = [
 ('Cherries', 'Half the cake is cherry, half chocolate. Anna likes only cherry, Bert only chocolate. How can both get 100%?', 'Cut between the halves. Each gets everything they like.'),
 ('Half cherry', 'Bert values cherry and chocolate the same, Anna only cherry. Anna cuts and knows this. What does she do?', 'She cuts just so that Bert barely prefers the chocolate side. She gets nearly all of the cherry half: about 100%.'),
 ('The ultimatum', 'Offers of €2 out of €10 are accepted by half of all people, €5 by everyone. What is better for whoever offers?', '€5: it brings 5. With €2 it is 0.5 × 8 = €4.'),
 ('The garment', 'One claims all, the other a third. How does the Talmud divide?', 'Two thirds are undisputed. The third is halved: 5/6 and 1/6.'),
 ('In proportion', 'Debts of 100, 200 and 300, but only 200 is left. Share in proportion.', '33.3, 66.7 and 100. The Talmud says 50, 75, 75.'),
 ('Two rooms', 'Room A is worth €500 to you and €450 to your friend, room B €300 and €350. The rent is €800. Who gets what, and at what price?', 'You A, your friend B. Prices that differ by between €100 and €200 work, such as 475 and 325.')]
openq = [('How many cuts does an envy-free cake for many need?', 'Between a known lower limit and the enormous upper one there is a huge gap.'), ('Is a sense of fairness inborn?', 'Small children already protest when they get less. When they mind getting more differs between societies.'), ('How do you share things that cannot be cut?', 'One then demands a little less: nobody should envy anyone if one single thing is taken away.')]
tryit = [('Cut and choose.', 'Try it with a pizza with different toppings. Is it better to cut or to choose?'), ('Play the ultimatum game.', 'With ten sweets and written offers. From what offer on is it accepted?'), ('Share the chores.', 'Everyone spreads 100 points of dislike over all chores. Can everyone get less than their share?'), ('Ask about the 200.', 'Three claims of 100, 200, 300 and 200 to share. What do your friends think is fair, and why?')]
myths = [('Fair means that all get the same.', 'It is one meaning. If tastes differ, all can have more than half.'), ('Whoever chooses always has the advantage.', 'Not if the cutter knows the other’s taste.'), ('People take any money they are given.', 'Many refuse unfair offers, even if it costs them.'), ('The Talmud’s numbers are a copying error.', 'One consistent rule yields all of them.')]
keys = ['Cut-and-choose is fair without a judge.', 'Different tastes allow everyone to have more than their share.', 'People refuse unfair offers, even at a cost.', 'With the right prices everyone prefers their own room.', 'Mathematics can say what a rule promises, not which one is right.']
quiz_intro = 'Ten quick questions on sharing.'
people = [
 ('Hugo Steinhaus', '1887–1972<br>Poland', 'The mathematics of fair division (1948)', 'Discovered Stefan Banach on a park bench in Kraków, talking about mathematics.'),
 ('Werner Güth', 'Germany', 'The ultimatum game (1982)', 'Economist. The simplest experiment with the greatest effect.'),
 ('Robert Aumann', 'Germany, United States, Israel', 'The riddle of the Talmud (1985)', 'Nobel Prize 2005 for his work on conflict and cooperation.'),
 ('Francis Su', 'United States', 'Rental harmony (1999)', 'Mathematician who also writes on mathematics and human flourishing.')]
REFS = {
 'steinhaus1948': ref('Steinhaus, H.', 1948, 'The problem of fair division', '<em>Econometrica</em>, 16: 101–104.'),
 'guth1982': ref('Güth, W., Schmittberger, R. &amp; Schwarze, B.', 1982, 'An experimental analysis of ultimatum bargaining', '<em>Journal of Economic Behavior &amp; Organization</em>, 3: 367–388.'),
 'aumann1985': ref('Aumann, R. J. &amp; Maschler, M.', 1985, 'Game theoretic analysis of a bankruptcy problem from the Talmud', '<em>Journal of Economic Theory</em>, 36: 195–213.'),
 'brams1996': ref('Brams, S. J. &amp; Taylor, A. D.', 1996, 'Fair Division: From Cake-Cutting to Dispute Resolution', 'Cambridge University Press.'),
 'su1999': ref('Su, F. E.', 1999, 'Rental harmony: Sperner’s lemma in fair division', '<em>American Mathematical Monthly</em>, 106: 930–942.'),
 'aziz2016': ref('Aziz, H. &amp; Mackenzie, S.', 2016, 'A discrete and bounded envy-free cake cutting protocol for any number of agents', 'arXiv:1604.03655.')}
glossary = [
 G('Envy-free division', 'A division in which nobody would rather have somebody else’s share.', 'envy-free'),
 G('Ultimatum game', 'An experiment in which one proposes how to share a sum and the other can accept or let both go empty-handed.')]
