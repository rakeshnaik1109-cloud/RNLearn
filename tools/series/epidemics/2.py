title = 'One Makes Three'
summary = 'How many people does one sick person infect? This number decides whether a disease fizzles out or sweeps over a country, how high the wave gets and why it breaks by itself.'
stand = 'For three weeks hardly anything seems to happen. Then everything happens at once. Epidemics are so hard to grasp because we think in straight lines and they do not.'
tags = ['epidemics', 'mathematics', 'modelling', 'public health', 'statistics']
glance = (
 'what the number R means, why outbreaks begin slowly and then explode, why they end before everyone has been infected, and what “flatten the curve” does.',
 'Part 1 helps but is not needed.',
 'four interactive figures: a tree of infections, a race between R and speed, a complete epidemic and a wave to flatten, plus six worked problems.')
sections = [
 ('One Number', '''
Imagine a town in which nobody has ever had a certain disease. One person arrives who has it. How many will that person infect before getting well?

This average is called the <strong>basic reproduction number</strong>, R₀. For influenza it is about 1.5, for the original coronavirus of 2020 about 3, for smallpox 5, and for <strong>measles</strong> 12 to 18.

If it is <strong>above 1</strong>, the number of the sick grows. If it is <strong>below 1</strong>, each generation is smaller than the last and the chain breaks off. Everything that is done against an epidemic has one purpose: to get R below 1.

R is not a property of the germ alone. It has three ingredients: how many <strong>contacts</strong> someone has per day, how easily the germ is <strong>passed on</strong> in a contact, and for how many <strong>days</strong> a person is infectious. Multiply them, and you have R. Each of the three is a place to act.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Bernoulli’s smallpox to pandemics on the computer.', 'The points are in order but not to scale.')),
 ('A Tree of Infections', '''
At R = 2 one becomes two, four, eight, sixteen. After ten generations it is a thousand, after twenty a million. At R = 3 it takes only thirteen generations to a million.

But that is the <strong>average</strong>. In reality chance has a say. One infects nobody, another five. Especially at the <strong>beginning</strong>, when there are only a few cases, a chain often breaks off by itself, even if R is well above 1. So a germ can jump from animals to people ten times without anybody noticing. The eleventh time it catches on.

It works the other way round as well. If R is only slightly below 1, outbreaks can go on for quite a long time before they die out.''', ('tree', 'Who infects whom?', 'Choose R and let new chains grow.')),
 ('Fast and Slow', '''
R says <strong>how many</strong>, but not <strong>how fast</strong>. For that one needs the time from one infection to the next, the <strong>generation time</strong>. For influenza it is about 3 days, for HIV several years, for tuberculosis as well.

With flu, R = 1.5 is enough for the numbers to double in about 5 days. HIV has a larger R in some groups, and yet it took decades until its spread was noticed. What is slow is easier to trace but also easier to <strong>overlook</strong>.

Exponential growth deceives our feeling. If the numbers double every five days, then thirty days before the hospitals are <strong>full</strong> they are at less than two per cent. Anyone who warns then seems hysterical. Anyone who warns when everybody can see it is too late.''', ('speed', 'How many, how fast?', 'Compare diseases.')),
 ('Why the Wave Breaks', '''
In 1927 William Kermack and Anderson McKendrick in Edinburgh wrote down the simplest model of an epidemic. [[kermack1927]] They divided people into three groups: <strong>susceptible</strong>, <strong>infected</strong> and <strong>recovered</strong> (S, I, R).

At first almost all are susceptible, and the numbers shoot up. But the more people have recovered and are immune, the more often an infected person meets somebody who can no longer be infected. At some point each infects fewer than one. The wave <strong>turns</strong>.

This happens when a share of <strong>1 − 1/R₀</strong> is immune: at R₀ = 2 that is half, at 3 two thirds, at measles over 90 per cent. But it does not stop there. At the turning point very many are still infected, and the wave <strong>overshoots</strong>. At R₀ = 2 it ends only when 80 per cent have had it.

And it ends before <strong>everyone</strong> has been infected. Some always get off.''', ('wave', 'A complete epidemic.', 'Change R₀ and the number already immune.')),
 ('Flatten the Curve', '''
Suppose we cannot get R below 1, only lower it a little. Is it worth it? Yes, for two reasons.

First the peak gets <strong>lower</strong>. A hospital has a fixed number of beds. If twice as many sick people come as there are beds, it is not only those who die for whom there is no bed, but also people with heart attacks and accidents.

Second the peak comes <strong>later</strong>. That gives time to learn how to treat the disease, to build up stocks and perhaps to develop a vaccine.

In 1918 it was possible to observe that in practice. St Louis closed schools, theatres and churches two days after the first cases, Philadelphia only after two weeks and a great parade. At its peak the death rate in Philadelphia was about eight times as high. [[hatchett2007]] And those who opened too early got a <strong>second</strong> wave.''', ('flat', 'Beds and sick people.', 'Lower the number of contacts for a while.')),
 ('What the Model Leaves Out', '''
The simple model mixes everybody like molecules in a gas. In reality we have families, schools and workplaces. Some know five people, others five hundred. How this changes everything you can read in <a href="epidemics-on-networks.html">Epidemics on Networks</a>.

People also <strong>react</strong>. When the news gets bad, they stay at home even without orders. Models that leave this out predict too much. And every forecast that is taken seriously may prove itself wrong, because it is acted on.

Nevertheless the model teaches the essential thing: a small change in R makes a huge difference. But in which ways does a germ get from one person to the next, and where could one stop it? On to <a href="how-germs-travel.html">Part 3</a>.''', None)]
problems = [
 ('Generations', 'How many people are infected in the 8th generation at R = 2.5?', '2.5⁸ = 1,526.'),
 ('Three ingredients', '10 contacts a day, 3% passed on, 7 days infectious. What is R?', '10 × 0.03 × 7 = 2.1.'),
 ('Halve contacts', 'What is R if everybody has half as many contacts?', '1.05: almost stopped.'),
 ('Doubling', 'R = 3, 5 days from one infection to the next. How fast do the numbers double?', '5 × ln 2/ln 3 = 3.2 days.'),
 ('Herd immunity', 'What share must be immune for measles (R₀ = 15)?', '1 − 1/15 = 93%.'),
 ('Two per cent', 'Numbers double every 4 days. How long does it take from 1% to 100% of hospital beds?', 'log₂ 100 = 6.6 doublings: 27 days.')]
openq = [('How can behaviour be built into models?', 'People react to numbers, and that changes the numbers. Good theories for this hardly exist yet.'), ('Why do some waves end before the model says so?', 'Probably because the most sociable people are infected first and then act as a barrier.'), ('How early can R be known?', 'In the first weeks it is distorted by changing numbers of tests and by delays. Improving this is a busy field.')]
tryit = [('Fold paper.', 'Fold a sheet of paper in half as often as you can. How thick would it be after 42 folds? (To the Moon.)'), ('Rice on a chessboard.', 'Put 1, 2, 4, 8 grains on the squares. On which square does the bag run out?'), ('Dice.', 'Each infected person throws one die: 1–2 nobody, 3–4 one, 5–6 two infected. What is R? How long do your chains last?'), ('Count.', 'How many people did you come closer to than an arm’s length today, for longer than ten minutes?')]
myths = [('R says how dangerous a disease is.', 'It only says how well it spreads. Colds have an R well above 1, too.'), ('R₀ is a fixed number for each germ.', 'It depends on how people live.'), ('An epidemic ends when all have been infected.', 'It turns long before that, as soon as enough are immune.'), ('If the forecast did not come true, the model was wrong.', 'Perhaps it was acted upon.')]
keys = ['R is the average number of people whom one person infects.', 'Above 1 the numbers grow, below 1 the chain dies out.', 'The generation time decides how fast it goes.', 'The wave turns when a share of 1 − 1/R₀ is immune, and then overshoots.', 'Fewer contacts make the peak lower and later.']
quiz_intro = 'Ten quick questions on R.'
people = [
 ('Daniel Bernoulli', '1700–1782<br>Switzerland', 'First model of an epidemic (1760)', 'Calculated how many years of life inoculation against smallpox gains: about three.'),
 ('Anderson McKendrick', '1876–1943<br>Scotland', 'The SIR model (1927)', 'A doctor in the army who taught himself mathematics.'),
 ('William Kermack', '1898–1970<br>Scotland', 'The SIR model (1927)', 'A chemist who had lost the sight of both eyes in an accident in the laboratory and did the calculations in the head.'),
 ('Roy Anderson and Robert May', 'England; Australia, England', 'Modern theory of infectious diseases (from 1979)', 'A parasitologist and a physicist.')]
REFS = {
 'kermack1927': ref('Kermack, W. O. &amp; McKendrick, A. G.', 1927, 'A contribution to the mathematical theory of epidemics', '<em>Proceedings of the Royal Society A</em>, 115: 700–721.'),
 'hatchett2007': ref('Hatchett, R. J., Mecher, C. E. &amp; Lipsitch, M.', 2007, 'Public health interventions and epidemic intensity during the 1918 influenza pandemic', '<em>Proceedings of the National Academy of Sciences</em>, 104: 7582–7587.')}
glossary = [
 G('Generation time', 'The average time from one person’s infection to that of the people they infect.'),
 G('SIR model', 'A simple model of an epidemic with susceptible, infected and recovered people.')]
