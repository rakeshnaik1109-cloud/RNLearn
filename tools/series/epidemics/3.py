title = 'How Germs Travel'
summary = 'Through the air, through water, on hands, with mosquitoes. Each germ has its route, and each route has a place where it can be blocked. Why a few people cause most infections.'
stand = 'At a choir practice in March 2020 one person with a slight cold sang along. Two and a half hours later 52 of 61 were infected. Most other carriers that month infected nobody.'
tags = ['epidemics', 'transmission', 'ventilation', 'malaria', 'public health']
glance = (
 'by which routes germs spread, what fresh air can do, why averages mislead when a few infect many, how mosquitoes multiply malaria, and why some diseases can be stopped and others hardly at all.',
 'Part 2.',
 'four interactive figures: a room with a window, super-spreading, mosquitoes at work and a race between symptoms and infection, plus six worked problems.')
sections = [
 ('Five Routes', '''
A germ that wants to live on must get out of one person and into the next. There are not many ways.

Through the <strong>air</strong>: measles, tuberculosis, flu. By <strong>food and water</strong>: cholera, typhoid, polio. By <strong>touch</strong> and objects: many stomach bugs. Through <strong>blood and sex</strong>: HIV, syphilis, hepatitis B. And with <strong>animals</strong> as carriers: malaria, dengue, plague.

The route determines how a germ <strong>behaves</strong>. One that travels through the air needs a person who walks about and talks. It does badly if it makes people too ill too soon. Cholera on the other hand can afford to lay people low, since the water carries it on.

And it determines what <strong>helps</strong>. Against cholera masks are useless, against measles boiling water. One of the most expensive mistakes in an epidemic is to fight the wrong route.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Who found which route.', 'The points are in order but not to scale.')),
 ('What Hangs in the Air', '''
When we speak, sing or cough, we spray <strong>droplets</strong>. The large ones fall to the ground within a metre or two. The small ones dry up and become <strong>aerosols</strong>, lighter than dust. They float for hours and fill the room like cigarette smoke.

In the 1930s William Wells and Mildred Wells showed that. Later air from a tuberculosis ward was led through cages with guinea pigs: they fell ill, although they had never seen a patient. Nevertheless this route was underestimated for a long time, including at the beginning of 2020. Floors were scrubbed when windows should have been opened.

The risk in a room depends on how <strong>much</strong> is breathed out, how <strong>long</strong> one stays and how often the air is <strong>changed</strong>. Fresh air thins it. A good filter does the same. A mask helps twice: on the one who breathes it out, and on the one who breathes it in.''', ('room', 'A room with a window.', 'Change people, time, air and masks.')),
 ('A Few Infect Many', '''
R is an average, and averages can mislead. With SARS in 2003 R was about 3. But almost three quarters of the sick infected <strong>nobody</strong>, and a few infected more than ten. [[lloydsmith2005]] One doctor in a hotel in Hong Kong infected guests who carried the disease to Canada, Vietnam and Singapore.

It is rarely due to the <strong>person</strong> alone. It needs several things together: someone at the peak of being infectious, in a closed room, with many people, for a long time, with loud speaking. An <strong>event</strong> rather than a person.

This is good news. If one person in five causes 80 per cent of the infections, it is enough to prevent those <strong>situations</strong>. And it explains why such a disease often dies out at first but then explodes: it needs only one unlucky evening.''', ('few', 'Equal or unequal?', 'Change how unequally the infections are spread.')),
 ('The Mosquito as a Taxi', '''
In 1897 Ronald Ross in India found the parasite of <strong>malaria</strong> in the stomach of a mosquito. Until then people had blamed bad air from swamps: mala aria.

In 1911 Ross did a calculation that hardly anyone believed: one does not have to kill <strong>all</strong> mosquitoes. [[ross1911]] It is enough to get their number below a <strong>threshold</strong>, since then each sick person infects fewer than one.

What matters most of all is the mosquito’s <strong>lifespan</strong>. After biting a sick person, it takes ten days or so for the parasite to ripen in it. Most mosquitoes do not live that long. Only the old ones are dangerous. If one shortens their life by a little, far fewer get old enough.

That is why <strong>bed nets</strong> with insecticide are so effective. They cost a few dollars. Of the malaria deaths prevented in Africa since 2000, they account for most.''', ('fly', 'Mosquitoes, nets and lifespans.', 'Change number, lifespan and nets.')),
 ('Infectious Before You Know It', '''
In 2003 <strong>SARS</strong> was stopped within eight months. The coronavirus of 2020, closely related and similarly infectious, was not. Why?

With SARS people became infectious only when they were clearly <strong>ill</strong>. Anyone with a fever was isolated, and that was that. In 2020 many were most infectious one or two days <strong>before</strong> the first symptoms. By the time they knew, it had happened.

In 2004 Christophe Fraser and colleagues had worked out that two numbers decide whether a new disease can be caught: R, and the <strong>share</strong> of infections that happen before symptoms. [[fraser2004]] Smallpox and SARS were on the good side, influenza and HIV on the bad one.

With such diseases one needs <strong>contact tracing</strong>, tests, or measures for everybody.''', ('race', 'Can it be caught?', 'When does one become infectious, and when does one notice?')),
 ('Inside', '''
We have followed the germ on its way. Doors, windows, nets, soap, clean water: every one of these barriers is outside our body.

But what if it gets in all the same? Then it meets a defence that has been under construction for 500 million years, that recognises its opponents one by one and never forgets most of them. On to <a href="the-army-within.html">Part 4</a>.''', None)]
problems = [
 ('Fresh air', 'A room of 200 m³ gets 1,000 m³ of fresh air an hour. How often is the air changed?', 'Five times an hour.'),
 ('Settling', 'A droplet falls 1.5 m at 0.3 m/s, an aerosol at 0.0003 m/s. How long do they take?', '5 seconds and 5,000 s, over an hour.'),
 ('Masks', 'Both wear masks that hold back 70%. How much gets through?', '0.3 × 0.3 = 9%.'),
 ('Unequal', '100 people infect 250. 10 of them infect 20 each. How many do the others infect on average?', '50/90 = 0.56.'),
 ('Old mosquitoes', 'Each day 10% of mosquitoes die. What share lives to be 10 days old, and what if 20% die daily?', '0.9¹⁰ = 35%, 0.8¹⁰ = 11%.'),
 ('Before symptoms', 'R = 3, and 40% of infections happen before symptoms. Is perfect isolation from the first symptom enough?', '3 × 0.4 = 1.2: no, just not.')]
openq = [('How much does each route contribute?', 'For flu and coronaviruses the shares of air, droplets and hands are hard to separate.'), ('What makes some people so infectious?', 'The amount of virus in the throat differs a millionfold from person to person. Why is largely unknown.'), ('Can mosquitoes be changed?', 'Mosquitoes with the bacterium Wolbachia hardly pass on dengue any more. Changing malaria mosquitoes with gene drives is being discussed, and is contested.')]
tryit = [('Smoke test.', 'Blow out a candle in the corner of a room with closed windows. When do you smell it at the other end? And with an open window?'), ('Measure the air.', 'A CO₂ meter shows how much of the air in a room has been breathed already. Over 1,000 ppm: open a window.'), ('Sneeze picture.', 'Spray water from a bottle against a sunlit window. Which drops fall, which float?'), ('Hunt for puddles.', 'Look for standing water near your home: saucers, tyres, gutters. Mosquitoes need no more than that.')]
myths = [('Germs are mainly passed on by door handles.', 'For respiratory diseases air is the main route, for stomach bugs hands.'), ('Two metres of distance is always enough.', 'In a closed room aerosols gather everywhere.'), ('Super-spreaders are careless people.', 'Mostly it is the situation.'), ('To defeat malaria one must kill all mosquitoes.', 'It is enough to get below the threshold.')]
keys = ['Every germ has its route, and that decides what helps.', 'In closed rooms aerosols gather. Fresh air thins them.', 'Often one person in five causes four fifths of the infections.', 'With malaria the lifespan of the mosquito matters most.', 'Diseases that are infectious before symptoms are hard to stop.']
quiz_intro = 'Ten quick questions on the routes.'
people = [
 ('Ronald Ross', '1857–1932<br>India, United Kingdom', 'Malaria and mosquitoes (1897)', 'Wrote poems and novels as well. Nobel Prize 1902.'),
 ('Mildred Wells', '1891–1957<br>United States', 'Infection through the air, with William Wells', 'Evaluated the evidence on airborne diseases as early as the 1930s.'),
 ('Mary Mallon', '1869–1938<br>Ireland, United States', '“Typhoid Mary”', 'A cook who was healthy and passed on typhoid. Spent 26 years in quarantine.'),
 ('Tu Youyou', 'China', 'Artemisinin against malaria (1972)', 'Found the hint in a book of recipes 1,600 years old. Nobel Prize 2015.')]
REFS = {
 'lloydsmith2005': ref('Lloyd-Smith, J. O. et al.', 2005, 'Superspreading and the effect of individual variation on disease emergence', '<em>Nature</em>, 438: 355–359.'),
 'ross1911': ref('Ross, R.', 1911, 'The Prevention of Malaria', '2nd edition. John Murray, London.'),
 'fraser2004': ref('Fraser, C. et al.', 2004, 'Factors that make an infectious disease outbreak controllable', '<em>Proceedings of the National Academy of Sciences</em>, 101: 6146–6151.')}
glossary = [
 G('Aerosol', 'Tiny particles or droplets that float in the air for a long time.', 'aerosols'),
 G('Super-spreading', 'The fact that a few people or events cause most infections.'),
 G('Contact tracing', 'Finding and warning people who were near an infected person.')]
