title = 'Matching Pupils and Kidneys'
summary = 'Doctors to hospitals, children to schools, donors to patients: where money must not decide, game theory has quietly built better markets. The end of the series.'
stand = 'In the summer of 2007 a stranger in the United States gave away a kidney, for nobody in particular. Within eight months ten people had received one.'
tags = ['games', 'medicine', 'schools', 'algorithms', 'game theory']
glance = (
 'how to form pairs that nobody wants to break up, why some school systems punish honest parents, how patients can swap donors, and what this whole series comes down to.',
 'Parts 3, 7 and 9 help.',
 'four interactive figures: courtship step by step, two ways of giving out school places, a hospital full of incompatible pairs and a swap among five, plus six worked problems.')
sections = [
 ('A Market Without Prices', '''
Some things are not sold, for good reason. A place at a state school. A kidney. A partner for life. But they still have to be given to somebody, and both sides may have <strong>wishes</strong>.

If one leaves it to itself, strange things happen. In the United States hospitals in the 1940s fought over young doctors, and made their offers earlier and earlier, in the end <strong>two years</strong> before the exam. When dates were fixed, offers came with deadlines of a few hours. Whoever accepted lost the better one that came afterwards.

In 1952 a central office was set up. Everyone hands in a list, and a machine makes the pairs. It worked, for decades. Only later was it noticed <strong>why</strong>: it was almost the same method that two mathematicians had thought up independently in 1962, for fun, with weddings as an example.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a puzzle to a lifeline.', 'The points are in order but not to scale.')),
 ('Stable Pairs', '''
Imagine four pupils and four schools with one place each. Each has an order of preference. A set of pairs is <strong>unstable</strong> if there are a pupil and a school who would both rather have each other than what they got. They would go behind everyone’s back.

David Gale and Lloyd Shapley asked: is there always a <strong>stable</strong> solution? Their proof is a recipe a child can carry out. [[gale1962]] Each pupil asks the favourite school. Each school keeps the best who has asked <strong>for now</strong>, and turns the others down. Those turned down ask their next one. Again each school keeps the best, and may drop somebody it had kept. This goes on until nobody is turned down any more.

That always ends, and it is always stable. The trick lies in the words “for now”. Nobody has to decide early. It is called <strong>deferred acceptance</strong>.

One thing is not fair: the side that <strong>asks</strong> gets the best stable solution for itself, the other the worst. When this became known, the American system for young doctors was turned round in 1998. Now the doctors do the asking. [[roth1999]]''', ('stable', 'Ask, keep, turn down.', 'Go step by step. Who does the asking?')),
 ('School Places', '''
Many cities used to give out places in a way that seems obvious: first look at all <strong>first</strong> choices. Whoever does not get in is considered with the second choice, but only for what is <strong>left over</strong>. In Boston it was done that way until 2005.

The trap: if you name a popular school first and do not get in, your second choice is full by then too. So clever parents do not write what they want but what they can <strong>get</strong>. In the city there were groups of parents who shared tips. Whoever did not know them, and was honest, was the loser.

Atila Abdulkadiroğlu and Tayfun Sönmez described the problem in 2003. [[abdul2003]] With deferred acceptance it does not exist: if the second school prefers you to somebody it is keeping, that person has to go. So it <strong>never</strong> hurts to put the real favourite first. For pupils honesty is a dominant strategy.

New York changed over in 2003, for more than 90,000 young people a year, and Boston in 2005. The number of good schools did not grow by this. No method can do that.''', ('school', 'Honest or clever?', 'Compare two methods for the same pupils.')),
 ('A Kidney for a Kidney', '''
One can live with one kidney. Many would give one to a husband, a sister, a friend. But often the blood group does not fit, or the body would reject it. Then there are two people in the hospital: one who wants to give, one who needs, and it does <strong>not work</strong>.

In another hospital there may be a pair with exactly the opposite problem. They can <strong>swap</strong>. Selling is forbidden almost everywhere. Swapping is not. Alvin Roth, Tayfun Sönmez and Utku Ünver worked out in 2004 how to organise that for many pairs. [[roth2004]]

A circle must be operated on at the same time: nobody can be forced to give a kidney once their own partner has one. That is why circles are short. Longer is possible with a <strong>chain</strong> that begins with somebody who wants nothing in return. If a link breaks, nobody has lost anything. The first long one had ten transplants. [[rees2009]] Later ones had dozens.

And again <strong>size</strong> helps: with ten pairs there is hardly a match, with a hundred there are many. The figure shows it.''', ('kidney', 'A hospital full of pairs.', 'Add more pairs, allow circles of three and a stranger who gives.')),
 ('Circles of Wishes', '''
The idea behind it is older. In 1974 Lloyd Shapley and Herbert Scarf thought about people who each own a <strong>house</strong> and would like to swap. [[shapley1974]] David Gale gave them the solution, and it is one of the most beautiful in the series.

Everyone <strong>points</strong> at the owner of the house they like best. Follow the fingers: sooner or later you come back to somebody you have already met. So there is always at least one <strong>circle</strong>. All in the circle swap and go home happy. Everyone else points again, at what is left.

In the end nobody has anything worse than before. No group could have done better by itself. And lying does not pay.

For this work and what has been built from it, Lloyd Shapley and Alvin Roth received the Nobel Prize in 2012. Roth calls himself an <strong>engineer</strong>. A bridge is not built with Newton’s laws alone, one also needs to know about rust and wind.''', ('ttc', 'Everyone points.', 'Go step by step and look for the circles.')),
 ('What Remains of the Series', '''
We began with matches on a table and have arrived at kidneys. On the way we have seen that two reasonable people can harm each other. That a road can make traffic worse. That it pays to be unpredictable, and pays even more to be reliable. That lizards know rock, paper, scissors, winners are cursed, and no vote is perfect.

Is there one sentence in it? Perhaps this: if many people behave badly, look at the <strong>rules</strong> before you look at their character. Good people in a bad game do bad things. And games are not laws of nature. Somebody has invented them.

It is also good to know the <strong>limits</strong>. The players in the theory know what they want, and calculate. We do so only sometimes. We are proud, generous, forgetful and fair. Game theory is not a picture of people. It is a mirror in which one can see where we differ from it.

If you want to go on: chance and money are the subject of <a href="../series/money-risk-and-time-series.html">Money, Risk and Time</a>, and how computers find such pairs, that of <a href="../series/algorithms-series.html">Algorithms</a>. Thank you for playing.''', None)]
problems = [
 ('Stable?', 'Anna likes school X best, X likes Anna best. Anna is at Y. Can that be stable?', 'No. Both would rather have each other.'),
 ('Two and two', 'Anna: X, Y. Ben: Y, X. X: Ben, Anna. Y: Anna, Ben. The pupils ask. What comes out?', 'Anna X, Ben Y at once. If the schools ask, Ben gets X and Anna Y. Both are stable.'),
 ('How long?', 'With n pupils and n schools, how many questions can there be at most?', 'Each pupil asks each school at most once: n × n.'),
 ('Boston', 'You like A best and then B. A turns you down for certain. B takes you only if you put it first. What do you do under the old Boston method?', 'You put B first, although you like A better. You are punished for honesty.'),
 ('Blood groups', 'Pair 1: donor A, patient B. Pair 2: donor B, patient A. Does a swap work?', 'By blood group yes: A gives to A, and B to B.'),
 ('Pairs', 'How many possible swaps of two are there among 10 pairs, how many among 100?', '10 × 9/2 = 45 and 100 × 99/2 = 4,950. That is why size matters so much.')]
openq = [('How do you match couples who want to stay together?', 'If two doctors look for posts in the same town, there may be no stable solution. In practice one is nearly always found.'), ('Do better methods make schools fairer?', 'They make honesty safe. Who lives near good schools and who knows about them remains a matter of its own.'), ('Can deceased and living donors be joined together?', 'Chains that begin with a kidney from the waiting list are being tried in some countries.')]
tryit = [('Play it in class.', 'Groups choose topics by deferred acceptance. Is anybody unhappy in the end, and can they swap?'), ('Swap presents.', 'Everyone brings something, and then all point. Go through the circles.'), ('Look into it.', 'How are places at schools or universities given out where you live? Is it safe to be honest?'), ('Inform yourself.', 'What are the rules on organ donation in your country? Have you told your family what you want?')]
myths = [('Without prices there is chaos.', 'Well-built rules can bring together thousands of wishes.'), ('One should always name the safe choice first.', 'With deferred acceptance one should name the real favourite first.'), ('Swapping kidneys is trading in organs.', 'No money flows. The law in many countries expressly allows it.'), ('Such programs find love.', 'Dating sites use other methods. And feelings change.')]
keys = ['A matching is stable if no two would rather have each other.', 'Deferred acceptance always finds a stable solution.', 'The side that asks does best, and can be honest.', 'Swaps and chains save lives, and size makes them possible.', 'If people behave badly, look at the rules first.']
quiz_intro = 'The last ten questions of the series.'
people = [
 ('David Gale', '1921–2008<br>United States', 'Stable pairs (1962), circles of wishes', 'Also invented games, among them the board game Bridg-It.'),
 ('Lloyd Shapley', '1923–2016<br>United States', 'Stable pairs (1962)', 'Said that he was a mathematician and had never taken a course in economics. Nobel Prize 2012.'),
 ('Alvin Roth', 'United States', 'Markets for doctors, schools and kidneys', 'Nobel Prize 2012. Sees economists as engineers.'),
 ('Tayfun Sönmez', 'Turkey, United States', 'School places and kidney swaps (2003–2004)', 'Showed how parents were punished for honesty.')]
REFS = {
 'gale1962': ref('Gale, D. &amp; Shapley, L. S.', 1962, 'College admissions and the stability of marriage', '<em>American Mathematical Monthly</em>, 69: 9–15.'),
 'shapley1974': ref('Shapley, L. &amp; Scarf, H.', 1974, 'On cores and indivisibility', '<em>Journal of Mathematical Economics</em>, 1: 23–37.'),
 'roth1999': ref('Roth, A. E. &amp; Peranson, E.', 1999, 'The redesign of the matching market for American physicians: Some engineering aspects of economic design', '<em>American Economic Review</em>, 89: 748–780.'),
 'abdul2003': ref('Abdulkadiroğlu, A. &amp; Sönmez, T.', 2003, 'School choice: A mechanism design approach', '<em>American Economic Review</em>, 93: 729–747.'),
 'roth2004': ref('Roth, A. E., Sönmez, T. &amp; Ünver, M. U.', 2004, 'Kidney exchange', '<em>Quarterly Journal of Economics</em>, 119: 457–488.'),
 'rees2009': ref('Rees, M. A. et al.', 2009, 'A nonsimultaneous, extended, altruistic-donor chain', '<em>New England Journal of Medicine</em>, 360: 1096–1101.')}
glossary = [
 G('Stable matching', 'A set of pairs in which no two who are not together would both rather have each other.', 'stable matchings'),
 G('Deferred acceptance', 'A method in which one side asks in order of preference and the other keeps the best request only provisionally.')]
