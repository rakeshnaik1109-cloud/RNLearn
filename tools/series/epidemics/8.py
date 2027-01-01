title = 'When Medicines Stop Working'
summary = 'Mould that kills bacteria, and bacteria that learn to live with it. How resistance arises, why a single medicine often is not enough, and what each prescription has to do with it.'
stand = 'When Alexander Fleming received the Nobel Prize in December 1945, the speech ended with a warning: whoever takes too little penicillin teaches the bacteria to withstand it.'
tags = ['antibiotics', 'resistance', 'evolution', 'bacteria', 'medicine']
glance = (
 'how antibiotics work, how bacteria become resistant, why combinations help, how animals, hospitals and sewage are connected with it, and what could help.',
 'Part 1.',
 'four interactive figures: a giant dish, a course of treatment, two and three medicines at once and a country that prescribes, plus six worked problems.')
sections = [
 ('A Dish by the Window', '''
In September 1928 Alexander Fleming returned from holiday to a messy laboratory. In a dish of bacteria a <strong>mould</strong> had settled, and round it the bacteria had vanished. The mould secreted something: <strong>penicillin</strong>. [[fleming1929]]

Fleming could not isolate it. Howard Florey, Ernst Chain and Norman Heatley did that in Oxford from 1939, during the war, with bathtubs, bedpans and milk churns. In 1941 the policeman Albert Alexander was the first to be treated, after a scratch had led to blood poisoning. After five days he was much better. Then the penicillin <strong>ran out</strong>. They even recovered it from his urine. He died.

By 1944 there was enough for all soldiers. Wounds, childbirth, pneumonia suddenly lost much of their terror.

Antibiotics use the fact that bacteria are built <strong>differently</strong> from us. Penicillin stops them from building their wall. Our cells have none.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Each weapon and its answer.', 'The points are in order but not to scale.')),
 ('Evolution You Can Watch', '''
Bacteria do not <strong>learn</strong>. They divide, and now and then a copying error happens. Among a billion there are a few that by chance can cope with an antibiotic. Without it that is no advantage. But if it is there, all the others die, and the field is <strong>free</strong>.

In 2016 researchers in Boston built a dish as large as a table. At the edge there was no antibiotic, further in ten, a hundred and finally a <strong>thousand</strong> times the lethal amount. Bacteria were placed at the edge and filmed. [[baym2016]] At each border they stopped. Then somewhere one broke through and spread out like a fan. After <strong>eleven days</strong> they were in the middle.

There are various tricks: cutting up the antibiotic, pumping it out, changing its point of attack. And bacteria can <strong>give away</strong> such genes, even to other species, on little rings of DNA.''', ('plate', 'The giant dish.', 'Change the steps and let the days pass.')),
 ('To the Last Tablet?', '''
For decades people were told: always take antibiotics <strong>to the end</strong>, or resistance will arise. Is that true?

Imagine an infection with a billion bacteria of which ten are somewhat resistant. Too <strong>low</strong> a dose kills the sensitive ones and leaves the resistant ones: the worst of all. A <strong>high</strong> dose kills both sorts. That is why one must not take less than prescribed.

With <strong>duration</strong> it is different. For many infections it turned out that five days are as good as ten, since the defence does the rest. Each additional day breeds resistance, and not so much in the germ being treated as among the harmless bacteria in the <strong>gut</strong>, which pass their genes on. Today the rule is: as short as possible, as long as necessary. And that is decided by your <strong>doctor</strong> and not by how you feel.''', ('cure', 'A course of treatment.', 'Choose dose and duration.')),
 ('Two Are More Than Double', '''
With <strong>tuberculosis</strong> there was a bitter surprise in 1946. Streptomycin worked wonders, for three months. Then many relapsed, and now it no longer helped.

The reason is arithmetic. In the lung of a sick person there may be a billion germs. If one in a hundred million is resistant, ten of them are. They survive. But take <strong>two</strong> medicines that act differently: then a germ would have to be resistant to both, and that is one in 10¹⁶. There are not that many in the whole body.

Since then tuberculosis has been treated with four medicines, HIV with three, and malaria with two. The condition is that they really are all taken <strong>together</strong>. Whoever takes them one after another breeds a germ that is resistant to all of them, step by step.''', ('combo', 'One, two or three.', 'Change the number of germs and medicines.')),
 ('A Shared Good', '''
An antibiotic is a strange medicine: the more often <strong>others</strong> take it, the worse it works for <strong>you</strong>. In countries where much is prescribed, more germs are resistant. Yet about a third of prescriptions are unnecessary, for instance with colds. And in many countries more goes to <strong>animals</strong> than to people.

In 2019 about <strong>1.3 million</strong> people died of resistant germs, more than of HIV or malaria. [[murray2022]] Where too little is available, people still die for <strong>lack</strong> of antibiotics, too.

New ones are rare. A good new antibiotic is locked away as a reserve. That is sensible but brings in no money, so hardly any company looks for them. Some countries now pay a fixed amount per year, no matter how much is used.

What does every person contribute? Vaccinate, wash hands, don’t ask for antibiotics against a cold, and don’t throw leftovers into the toilet.''', ('use', 'A country and its prescriptions.', 'Change consumption and hygiene over the years.')),
 ('Old and New Helpers', '''
Bacteria have enemies of their own: viruses called <strong>bacteriophages</strong>. They were used as early as 1919 and then forgotten outside Eastern Europe. Today they are being tested anew for cases in which nothing else helps. Since 2020 computers have also been sifting through millions of molecules for new active substances.

Bacteria change by chance and selection. Viruses do so as well, only much faster. That is why the flu vaccine is different every year and why new diseases keep appearing. On to <a href="viruses-that-change.html">Part 9</a>.''', None)]
problems = [
 ('Chance', 'Resistance occurs once in 10⁸ divisions. How many resistant germs are there on average among 5 × 10⁹?', '50.'),
 ('Two medicines', 'How many would be resistant to two medicines at once?', '5 × 10⁹ × 10⁻¹⁶ = 5 × 10⁻⁷: practically none.'),
 ('Advantage', 'Sensitive germs are halved each hour, resistant ones double. At first the ratio is 1,000,000 : 1. After how many hours are they equal?', 'The ratio changes by a factor of 4 an hour: 10 hours.'),
 ('Cost', 'Without antibiotics a resistant strain grows 2% more slowly per generation. How much of its share is left after 100 generations?', '0.98¹⁰⁰ = 13%.'),
 ('Dish', 'Eleven days for 60 cm. What is the speed?', 'About 2.3 mm an hour.'),
 ('Prescriptions', 'A country has 80 million people and 500 prescriptions per 1,000. A third are unnecessary. How many is that?', 'About 13 million a year.')]
openq = [('Does resistance disappear if one stops?', 'Sometimes, slowly. Often the bacteria make up for the disadvantage by further mutations.'), ('Do phages help?', 'In individual cases impressively. Large trials have so far given mixed results.'), ('How should new antibiotics be paid for?', 'Subscription models are being tested in the United Kingdom and elsewhere.')]
tryit = [('Medicine cabinet.', 'Are there leftover antibiotics? Take them to a pharmacy and do not use them for the next cold.'), ('Ask a question.', '“Is it really bacteria?” is a good question at the doctor’s.'), ('Dice.', 'Throw 20 dice. Sixes are resistant. Remove all others, put two new ones for each six, and so on. What happens?'), ('Look at labels.', 'What do labels on meat say about the use of antibiotics?')]
myths = [('My body becomes resistant.', 'The bacteria do, not you.'), ('Resistance arises because bacteria get used to it.', 'Single ones are resistant by chance and survive.'), ('The longer one takes antibiotics the better.', 'Not longer than prescribed. Often shorter is just as good.'), ('Resistance is a new, human invention.', 'In ice 30,000 years old there are resistance genes. We have only favoured them massively.')]
keys = ['Antibiotics attack parts that only bacteria have.', 'Resistance arises by chance and prevails by selection.', 'Too low a dose favours resistant germs.', 'Two or three medicines at once are hard to get round.', 'Whoever uses antibiotics without need harms everybody.']
quiz_intro = 'Ten quick questions on resistance.'
people = [
 ('Alexander Fleming', '1881–1955<br>Scotland', 'Penicillin (1928)', 'Warned of resistance as early as 1945.'),
 ('Norman Heatley', '1911–2004<br>England', 'Obtained penicillin in quantity', 'Built the apparatus from bedpans and a bookshelf. Did not share in the Nobel Prize.'),
 ('Selman Waksman and Albert Schatz', '1888–1973 and 1920–2005<br>United States', 'Streptomycin against tuberculosis (1943)', 'Schatz, the student who found it, went to court over the recognition.'),
 ('Joshua and Esther Lederberg', '1925–2008 and 1922–2006<br>United States', 'Resistance is there beforehand (1952)', 'They stamped bacteria from dish to dish with velvet.')]
REFS = {
 'fleming1929': ref('Fleming, A.', 1929, 'On the antibacterial action of cultures of a penicillium', '<em>British Journal of Experimental Pathology</em>, 10: 226–236.'),
 'baym2016': ref('Baym, M. et al.', 2016, 'Spatiotemporal microbial evolution on antibiotic landscapes', '<em>Science</em>, 353: 1147–1151.'),
 'murray2022': ref('Antimicrobial Resistance Collaborators', 2022, 'Global burden of bacterial antimicrobial resistance in 2019: a systematic analysis', '<em>The Lancet</em>, 399: 629–655.')}
glossary = [
 G('Antibiotic', 'A substance that kills bacteria or stops their growth.', 'antibiotics'),
 G('Antibiotic resistance', 'The ability of bacteria to survive an antibiotic.'),
 G('Combination therapy', 'Treatment with several medicines at once so that no germ is resistant to all.')]
