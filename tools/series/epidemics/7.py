title = 'Stop the Outbreak'
summary = 'Eight doses, sixty people, two of them infected. Whom do you vaccinate? A game with a serious background: who should be first when there is not enough for everybody?'
stand = 'In 1947 a traveller brought smallpox to New York. Within a month six million people were vaccinated. They stood in queues round whole blocks. In the end there were twelve cases and two deaths.'
tags = ['epidemics', 'vaccines', 'networks', 'ethics', 'public health']
glance = (
 'why contacts matter more than numbers, how to choose between protecting the vulnerable and stopping the spread, why speed counts, and how tracing works.',
 'Parts 2, 3 and 6.',
 'four interactive figures: a game with eight doses, a choice between young and old, a race of syringes and virus, and a team of tracers, plus six worked problems.')
sections = [
 ('Not Everybody Is Equally Connected', '''
Suppose you have doses for only a few people. Give them out by <strong>lot</strong>, and most of them go to people who hardly meet anybody. That is fair but not very effective.

The germ moves along <strong>contacts</strong>. Some have five, others fifty: the bus driver, the carer, the barman. Whoever has ten times as many contacts catches it ten times more easily <strong>and</strong> passes it on ten times more often. That makes a factor of a <strong>hundred</strong>.

How do you find such people if nobody has a list? There is a trick. Ask people chosen by lot to name <strong>an acquaintance</strong>, and vaccinate that one. Because popular people are named more often, one hits them without knowing who they are. [[cohen2003]] Your friends have, on average, more friends than you.

And there is a second kind of important person: <strong>bridges</strong>, who connect two groups that otherwise have nothing to do with each other.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From village doctors to apps.', 'The points are in order but not to scale.')),
 ('Eight Doses', '''
Now it is your turn. You see a small town of sixty people. Each line is a daily contact. Two have been infected, and you have <strong>eight doses</strong>. Tap the people you want to vaccinate, then let the outbreak run.

Try different plans. A ring round the infected? Those with the most lines? The bridges between the neighbourhoods? Each works, and each can go wrong.

Notice something: you <strong>know</strong> who is infected and who meets whom. In reality you would know neither for sure. You would have tests that come too late, and a good part of the ring would already be infected. That is why real teams combine several plans.''', ('game', 'Your town, your doses.', 'Tap up to eight people, then start.')),
 ('The Old or the Young?', '''
With the coronavirus of 2020 a person of 80 had a risk of dying several <strong>hundred</strong> times that of a person of 20. But the younger had more contacts and passed it on more.

If you vaccinate the <strong>old</strong>, you prevent deaths directly. If you vaccinate the <strong>young</strong>, you slow the spread and protect the old indirectly. Which is better? [[medlock2009]]

It depends. If the vaccine prevents <strong>transmission</strong> well and there are many doses, the young may be the better choice. If it mainly prevents severe illness, or there is little of it, the old come first. In 2020 almost all countries decided in favour of the second, since it was not yet known whether the vaccine would stop transmission.

There is a further question no model can answer: should one count <strong>lives</strong> or <strong>years</strong> of life?''', ('who', 'Divide the doses.', 'Vary who comes first and what the vaccine does.')),
 ('Syringes Against the Virus', '''
A vaccine in the freezer protects nobody. What counts is <strong>how many per day</strong> get it, and when one <strong>starts</strong>.

Since an epidemic doubles and redoubles, a week at the beginning is worth more than a month later on. A campaign that reaches one per cent of people per day wins against a slow wave and loses against a fast one.

It can be worthwhile to <strong>stretch</strong> what there is. With yellow fever in Kinshasa in 2016 people were given a fifth of a dose, enough for a year at least. With corona some countries postponed the second dose to give more people a first one. In both cases one gives up some protection for the individual in order to protect <strong>more</strong> people.''', ('race', 'A race.', 'Set start and speed.')),
 ('Detectives', '''
What if there is no vaccine at all? Then there is the oldest method: <strong>finding</strong>, asking, isolating. Somebody rings up each infected person and asks: whom did you meet?

Against SARS in 2003 and against Ebola in Nigeria in 2014 that was enough. In Lagos, a city of over ten million, 18 people visited 26,000 households. After 20 cases it was over.

But there are two enemies: <strong>delay</strong> and <strong>gaps</strong>. If a test takes three days and the phone call two more, the contacts have long since infected others. If only half the contacts are found, half the chains go on. Apps that remember who was near were meant to help in 2020. They helped somewhere between a little and noticeably, depending on how many used them. [[ferretti2020]]''', ('trace', 'How fast are the tracers?', 'Shorten delays and close gaps.')),
 ('Against Small Opponents That Learn', '''
In our game the germ stays as it is. In reality we have an opponent that <strong>changes</strong>. Whatever one uses against it, sooner or later it meets germs that are not bothered.

With medicines we have been experiencing that since 1945, and we have helped it along diligently. On to <a href="when-medicines-stop-working.html">Part 8</a>.''', None)]
problems = [
 ('Factor', 'Someone has 8 times as many contacts as the average. How much more does that person contribute to the spread?', 'About 8 × 8 = 64 times.'),
 ('Friends', 'In a class two children have 10 friends each, ten have 2 each. How many friends does a randomly named friend have on average?', '(2 × 100 + 10 × 4)/(20 + 20) = 6, although the average child has 3.3.'),
 ('Ring', 'Each case has 15 contacts, and each of these 15 more. How many doses does a double ring need?', '15 + 225 = 240 at most.'),
 ('Speed', '0.5% of people are vaccinated each day. How long does it take to 60%?', '120 days.'),
 ('Fractions', '2 million doses, one fifth each. How many people can be reached?', '10 million.'),
 ('Tracing', 'R = 2.5. 70% of contacts are found in time. What is R then?', '2.5 × 0.3 = 0.75.')]
openq = [('How can one find bridges without spying on people?', 'Data from mobile phones show movements, but that is a question of privacy too.'), ('Lives or years of life?', 'Ethics councils in different countries have answered it differently.'), ('How can vaccines be shared fairly throughout the world?', 'In 2021 rich countries had several doses per person and poor ones hardly any. A better system is being negotiated.')]
tryit = [('Draw your network.', 'Write down everybody you spoke to for longer than ten minutes this week. Who is a bridge between groups?'), ('The friendship trick.', 'Ask ten people for their number of contacts on a network and for that of a friend. Which is greater?'), ('Discuss.', 'You have 100 doses for a town of 1,000. Each person in the group puts forward a plan. On what do you agree?'), ('Be a detective.', 'Try to reconstruct whom you met three days ago and for how long. How many gaps are there?')]
myths = [('The fairest distribution is by lot.', 'It is equal but saves fewer. What is fair is a question on which one has to agree.'), ('Each dose is of equal value.', 'A dose for a much-connected person or for a very vulnerable one achieves many times more.'), ('The best plan stands from the beginning.', 'It depends on what the vaccine can do and how many doses there are.'), ('Contact tracing is useless with large numbers.', 'It can hardly stop such a wave alone, but it lowers R.')]
keys = ['People with many contacts count twice: they catch it more easily and pass it on more.', 'Bridges between groups are important as well.', 'Vaccinating the vulnerable or those with most contacts: which is better depends on the vaccine and the amount.', 'Speed at the beginning counts most.', 'Tracing only works if it is fast and has few gaps.']
quiz_intro = 'Ten quick questions on stopping outbreaks.'
people = [
 ('Reuven Cohen and Shlomo Havlin', 'Israel', 'Vaccinating acquaintances (2003)', 'They are physicists who study networks.'),
 ('Ameyo Adadevoh', '1956–2014<br>Nigeria', 'Stopped Ebola in Lagos', 'Recognised the first case and did not let the patient leave. Died of the infection.'),
 ('William Foege', 'United States', 'Ring vaccination (1966)', 'Saved vaccine by going where the disease was.'),
 ('Alison Galvani', 'United States', 'Who should be vaccinated first? (2009)', 'Calculates the best use of scarce vaccine.')]
REFS = {
 'cohen2003': ref('Cohen, R., Havlin, S. &amp; ben-Avraham, D.', 2003, 'Efficient immunization strategies for computer networks and populations', '<em>Physical Review Letters</em>, 91: 247901.'),
 'medlock2009': ref('Medlock, J. &amp; Galvani, A. P.', 2009, 'Optimizing influenza vaccine distribution', '<em>Science</em>, 325: 1705–1708.'),
 'ferretti2020': ref('Ferretti, L. et al.', 2020, 'Quantifying SARS-CoV-2 transmission suggests epidemic control with digital contact tracing', '<em>Science</em>, 368: eabb6936.')}
glossary = [
 G('Acquaintance vaccination', 'Vaccinating people named by others, which reaches those with many contacts.'),
 G('Dose sparing', 'Stretching scarce vaccine by smaller or fewer doses per person.')]
