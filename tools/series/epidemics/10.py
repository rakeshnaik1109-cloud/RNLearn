title = 'Watching and Deciding'
summary = 'A positive test that is probably wrong, numbers that are always two weeks old, sewage that knows more than the health office, and the question of when to act. The last part.'
stand = 'You test positive for a rare disease. The test is 99 per cent accurate. How likely is it that you have it? Most people, and many doctors, get it badly wrong.'
tags = ['epidemics', 'statistics', 'testing', 'decisions', 'public health']
glance = (
 'what a test result really means, why current numbers are always too low, which early warnings there are, and how to decide when much is unknown.',
 'Part 2. This is the last part of the series.',
 'four interactive figures: a test under the microscope, a curve that grows afterwards, a laboratory in the sewer and a control desk for an epidemic, plus six worked problems.')
sections = [
 ('Positive, and Now?', '''
Imagine a disease that one person in a thousand has, and a test that is right in 99 of 100 cases. You are tested, without any symptoms. Positive! How worried should you be?

Count with 100,000 people. 100 have the disease, 99 of them test positive. 99,900 are healthy, and 1 per cent of them test positive as well: <strong>999</strong>. So among some 1,100 positive people there are 99 sick ones. Your risk is <strong>nine per cent</strong>.

The result does not depend only on the test but on how <strong>common</strong> the disease is. If you have symptoms and half of your class is ill, then the same test is almost certain. The same result means something <strong>different</strong> for different people.

More about this way of thinking is in the series <a href="../series/chance-and-evidence-series.html">Chance and Evidence</a>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From lists of the dead to sewage.', 'The points are in order but not to scale.')),
 ('What a Test Can Do', '''
A test has <strong>two</strong> qualities. How many of the sick does it find? That is its <strong>sensitivity</strong>. And how many of the healthy does it rightly leave alone? That is its <strong>specificity</strong>. Usually you can raise one only at the expense of the other.

Which is more important depends on the purpose. Before a blood transfusion one must not miss anything. Before an operation one wants to be certain.

And a less accurate test can be the <strong>better</strong> one. A rapid test misses many who have only a little virus, but it shows within 15 minutes who is highly infectious <strong>now</strong>. A laboratory test finds everything, two days later. To stop infections, a daily rapid test may be more useful. [[larremore2021]]''', ('test', 'Who is really ill?', 'Change the test and the frequency of the disease.')),
 ('Looking in the Rear-View Mirror', '''
Whoever is reported today was infected about <strong>two weeks</strong> ago. First come a few days without symptoms, then some waiting, the doctor’s appointment, the laboratory, the office. Those in hospital are three weeks old, deaths a month.

That has two consequences. First a measure only shows in the numbers after two weeks. Whoever loses patience beforehand and doubles it will <strong>overdo</strong> it.

Second the curve always looks as if it were <strong>falling</strong> at the end, simply because the last days have not all been reported yet. In 2020 that misled many. One can correct it if one knows how long reports usually take. This is called <strong>nowcasting</strong>: predicting not the future but the <strong>present</strong>.''', ('rear', 'The curve of today.', 'How many will still be added?')),
 ('The Sewer Knows First', '''
Is there a faster way? Yes: <strong>sewage</strong>. Many viruses get into it with the stool, often days before people feel ill. A sample from a treatment works speaks for a hundred thousand people, including those who don’t go to the doctor. And nobody is asked for a name.

With polio this has been done since the 1980s. In 2022 the virus was found in London and New York before or beside hardly any case. Since 2020 hundreds of cities have been measuring the coronavirus in this way.

There are other sentinels: some hundred <strong>doctors’ practices</strong> that report each week how many coughs they see. Sick <strong>birds</strong>. And people who sift through news from all over the world. The first public notice of the outbreak in Wuhan appeared on 30 December 2019 on a mailing list run by volunteers.

Early signals are <strong>noisy</strong>, though. Whoever reacts to each one will have many false alarms.''', ('sewer', 'Signal or noise?', 'Set the alarm threshold.')),
 ('At the Control Desk', '''
Now all together. You are in charge. You may impose measures that cost something: closed schools, lost work, loneliness. Each day without them costs something else.

What you see is two weeks old. What is the best strategy? There are three sorts. <strong>Early and hard</strong>: short, as long as there are few cases. <strong>On and off</strong>: whenever the beds get scarce. <strong>Wait and see</strong>.

In models the first usually wins, if it succeeds. It is also the hardest to justify: one demands sacrifices before there is anything to <strong>see</strong>. And afterwards, if all goes well, many will say it was exaggerated. This is called the <strong>prevention paradox</strong>.

One thing no model can take off you: weighing up. How many days of school for how many lives? That is a decision for <strong>everybody</strong>, and for it people need honest numbers, including how uncertain they are.''', ('desk', 'In charge of a country.', 'When do you act, and when do you stop?')),
 ('Looking Back', '''
We started at a pump in London and have arrived at a control desk.

Diseases are not punishments and not fate. They follow <strong>rules</strong>: a number R, a route, a time. Our body has a defence that learns by evolution, and we have learned to train it without danger. Smallpox is gone. Children no longer die of diphtheria where there are vaccines.

And on the other side there is evolution too. Bacteria become resistant, viruses change, new ones leap across. This is a race without a finish. It is won not by any single miracle but by many simple things: clean water, fresh air, vaccinations, caution with medicines, and people who <strong>look closely</strong>, like John Snow.

Whoever wants to read on: <a href="../series/lifes-machinery.html">Life’s Machinery</a> shows how cells work, and <a href="../series/networks-and-complex-systems.html">Networks and Complex Systems</a> how everything spreads that spreads.''', None)]
problems = [
 ('Test', '1% are infected, sensitivity 90%, specificity 98%. What share of the positive results is right?', '0.9/(0.9 + 1.98) = 31%.'),
 ('Twice', 'After a positive result (31%) a second, independent test is positive as well. What now?', 'Odds 0.45 × 45 = 20: 95%.'),
 ('Negative', 'Same test, negative result. How likely is an infection?', '0.1/(0.1 + 97) = 0.1%.'),
 ('Delay', 'Numbers double every 5 days, and what we see is 14 days old. How many times more cases are there now?', '2^2.8 = 7 times.'),
 ('Reports', 'Of the cases of two days ago 40% have been reported so far: 120. How many will there probably be?', '120/0.4 = 300.'),
 ('False alarms', 'An alarm goes off by chance on 2% of days. How many false alarms are there in a year?', 'About 7.')]
openq = [('How many false alarms does trust survive?', 'Those who warn too often are no longer heard. Where the limit lies is a question for psychology.'), ('Which measures achieved how much?', 'In 2020 many were introduced at once. Separating their effects is still keeping researchers busy.'), ('Will there be a world health alarm that works?', 'In 2025 countries agreed on a pandemic treaty. Whether it will hold must be seen.')]
tryit = [('Guess first.', 'Tell friends about the test with 99 per cent and let them guess. What is the average answer?'), ('Your own rear-view mirror.', 'Ask at the end of a week how many people in your class had a cold on Monday. And again a week later. Does the number grow?'), ('Alarm.', 'How would you set a smoke detector: one that often goes off when toast burns, or one that sometimes overlooks a fire?'), ('Make a plan.', 'Your school has an outbreak of gastroenteritis. Write down the first five steps.')]
myths = [('A test that is 99 per cent accurate is 99 per cent certain.', 'With rare diseases most positive results can be wrong.'), ('The numbers are falling, so it is over.', 'Perhaps the last days have simply not been reported yet.'), ('Nothing happened, so the measures were unnecessary.', 'Perhaps nothing happened because of them.'), ('Science decides what has to be done.', 'It says what would probably happen. What is to be done must be decided by everybody.')]
keys = ['What a positive test means depends on how common the disease is.', 'Tests have a sensitivity and a specificity, and the purpose decides which counts more.', 'Reported cases are about two weeks old, and the end of the curve deceives.', 'Sewage and other early warnings gain time but are noisy.', 'Acting early costs least and is hardest to justify.']
quiz_intro = 'The last ten questions of the series.'
people = [
 ('Alexander Langmuir', '1910–1993<br>United States', 'Modern disease surveillance', 'Trained “disease detectives” from 1951. Their emblem is a shoe sole with a hole.'),
 ('Florence Nightingale', '1820–1910<br>England', 'Statistics for hospitals', 'Persuaded ministers with coloured diagrams.'),
 ('Marjorie Pollack', 'United States', 'First public notice on 30 December 2019', 'Editor of the mailing list ProMED.'),
 ('Hans Rosling', '1948–2017<br>Sweden', 'Making health data understandable', 'Counted cases of Ebola in Liberia in 2014 and swallowed swords in lectures.')]
REFS = {
 'larremore2021': ref('Larremore, D. B. et al.', 2021, 'Test sensitivity is secondary to frequency and turnaround time for COVID-19 screening', '<em>Science Advances</em>, 7: eabd5393.')}
glossary = [
 G('Sensitivity (test)', 'The share of sick people whom a test recognises as sick.'),
 G('Specificity (test)', 'The share of healthy people whom a test recognises as healthy.'),
 G('Nowcasting', 'Estimating the present state from data that are not yet complete.'),
 G('Wastewater surveillance', 'Measuring germs in sewage to follow the spread of a disease.'),
 G('Prevention paradox', 'The fact that successful prevention looks unnecessary afterwards.')]
