title = 'The Cow and the Vaccine'
summary = 'How a milkmaid helped to wipe out the worst disease in history, what is in a vaccine, how one proves that it works, and why it also protects people who have not had it.'
stand = 'Smallpox killed some 300 million people in the twentieth century alone. Today it kills nobody. It is the only human disease that we have ever wiped out.'
tags = ['vaccines', 'immunity', 'smallpox', 'statistics', 'public health']
glance = (
 'how vaccination began, which kinds of vaccines exist, how a trial shows whether one works, how herd immunity protects, and how benefit and risk compare.',
 'Parts 2 and 4. Part 5 helps.',
 'four interactive figures: a trial with 20,000 people, a herd with gaps, benefit against risk, and the last miles of a disease, plus six worked problems.')
sections = [
 ('Blossom', '''
<strong>Smallpox</strong> killed every third person who caught it and disfigured the others. In China, India, Africa and Turkey people had long scratched a little material from pustules into the skin of healthy people. Mary Wortley Montagu brought this to England in 1721. It worked, but one or two in a hundred died of it.

In the country people told one another something else: <strong>milkmaids</strong> don’t get smallpox. They catch the harmless cowpox from udders. In May 1796 the doctor Edward Jenner took material from a pustule on the hand of Sarah Nelmes, who had been infected by the cow <strong>Blossom</strong>, and scratched it into the arm of the gardener’s eight-year-old son, James Phipps. Six weeks later Jenner infected the boy with real smallpox. Nothing happened. [[jenner1798]]

Today nobody would be allowed to do that. At that time it opened a new age. The cow, <em>vacca</em>, gave the <strong>vaccine</strong> its name.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the cow to the message.', 'The points are in order but not to scale.')),
 ('What Is in It?', '''
Every vaccine shows the defence a <strong>wanted poster</strong>. There are various kinds.

<strong>Weakened</strong> germs that still multiply but hardly make you ill: measles, mumps, rubella. They protect best but are not for people with a weak defence. <strong>Killed</strong> germs: polio, hepatitis A. <strong>Pieces</strong> only: tetanus, hepatitis B, HPV. And since 2020 <strong>instructions</strong>: a piece of messenger RNA from which our cells themselves make a protein of the virus for a few days. Katalin Karikó and Drew Weissman had found in 2005 how to keep such RNA from being attacked at once.

But how do you know that it <strong>works</strong>? Not because the vaccinated stay healthy. Most of the others do too. One needs a <strong>comparison</strong>. Thousands of people get, by lot, either the vaccine or an injection without it, and nobody knows who got what. Then one waits and counts.''', ('trial', 'A trial with 20,000 people.', 'How many cases does one need to be sure?')),
 ('The Umbrella for the Others', '''
A vaccination also protects people who have <strong>not</strong> had it. Babies, people with cancer, those in whom it has not taken. If the germ no longer finds anyone it can jump to, it never reaches them. That is called <strong>herd immunity</strong>.

How many are needed depends on R₀, as in Part 2. For measles it is over 90 per cent. That is why measles comes back first when fewer are vaccinated.

Yet the average can deceive. Even when 95 per cent of a country are vaccinated, there may be a school with 60. In such a <strong>nest</strong> the disease spreads as if there were no vaccine. It is not only the number of gaps that counts but whether they lie <strong>side by side</strong>.''', ('herd', 'Gaps in the herd.', 'Change the share of vaccinated people and where the gaps are.')),
 ('Weighing Up', '''
No medicine is free of side effects. So one compares: what happens with the vaccination, what without?

Of a million children with <strong>measles</strong>, even in rich countries 1,000 or more die, as many get an inflammation of the brain, and for years the defence of the others is weakened, since measles deletes its memory. Of a million <strong>vaccinated</strong> children about 50,000 have a fever for a few days, some hundreds a febrile convulsion, and one to three a severe allergic reaction, which can be treated.

In 1998 a paper claimed a link with <strong>autism</strong>. Its author had concealed payments and falsified data, and the paper was withdrawn. A Danish study of more than 650,000 children found <strong>no</strong> link whatever. [[hviid2019]]

It becomes difficult when a disease has become rare <strong>thanks to</strong> the vaccination. Then one sees only the side effects and no longer what has been prevented.''', ('weigh', 'With and without.', 'How likely is it to meet the disease?')),
 ('The Last Case', '''
On 26 October 1977 the cook Ali Maow Maalin in Somalia fell ill with smallpox and recovered. It was the last natural case in the world.

How had that been achieved? Not by vaccinating everybody. In 1966 vaccine was short in Nigeria. William Foege and colleagues looked for each <strong>case</strong> and vaccinated all the people round about, like a ring of sand round a fire. This <strong>ring vaccination</strong> needed only a fraction of the doses.

Smallpox made it easy: it is always visible, it does not hide in any animal, and the vaccine protects for a long time with one dose. With <strong>polio</strong> it is harder. Of 200 infected children only one is paralysed, the others spread it unnoticed. Since 1988 cases have fallen by more than 99.9 per cent. The last few are the most expensive.''', ('last', 'Wiping out a disease.', 'Vary coverage, visibility and the search for cases.')),
 ('Too Few Doses', '''
When a new disease comes, there is at first no vaccine. Then there is one, but far too little of it. To whom should one give the few doses? To the old, who would die of it? To the young, who spread it? To nurses? To those living round a case?

There is no answer that feels right to everybody. But one can <strong>calculate</strong> what each answer leads to, and you can try it yourself. On to <a href="stop-the-outbreak.html">Part 7</a>.''', None)]
problems = [
 ('Efficacy', 'In a trial 8 of 20,000 vaccinated and 160 of 20,000 others fall ill. How effective is the vaccine?', '1 − 8/160 = 95%.'),
 ('How many?', 'For how many vaccinated people was one case prevented in this trial?', '152 cases in 20,000: one per 130 people.'),
 ('Share needed', 'Measles, R₀ = 15, vaccine 97% effective. What share must be vaccinated?', '(1 − 1/15)/0.97 = 96%.'),
 ('Misleading number', 'In a town 95% are vaccinated (efficacy 90%). Out of 1,000 people who all meet the germ, how many of the sick are vaccinated?', '95 vaccinated and 50 unvaccinated. Most of the sick are vaccinated, although the risk is a tenth.'),
 ('Ring', 'A town has 100,000 people. 20 cases with 50 contacts each are vaccinated. How many doses does that save?', '99,000 of 100,000.'),
 ('Hidden cases', 'Of 200 polio infections one is visible. There are 3 cases of paralysis. How many are infected?', 'About 600.')]
openq = [('Why is there no good vaccine against HIV, tuberculosis and malaria?', 'These germs hide, change or mislead the defence. Against malaria there have been two vaccines of moderate effect since 2021.'), ('Can one vaccine cover all kinds of flu?', 'Candidates aimed at unchanging parts of the virus are being tested.'), ('How does one win back trust?', 'Facts alone often do not convince. What helps is talking with people who are trusted.')]
tryit = [('The vaccination card.', 'Look up against what you are protected. Which of these diseases have you ever seen?'), ('Ask older people.', 'Who in your family still knew people with polio or diphtheria?'), ('Dominoes.', 'Set up dominoes in a field and take out every tenth, every third. When does the wave stop?'), ('Blind tasting.', 'Test two kinds of juice without anybody knowing which is which. How many people do you need to be sure?')]
myths = [('Vaccinated people fall ill as well, so it is useless.', 'They fall ill less often and less severely. If almost all are vaccinated, they naturally make up many of the cases.'), ('Vaccinations cause autism.', 'Studies with millions of children show no link. The paper that started it was a fraud.'), ('Messenger RNA changes the genome.', 'It does not get into the nucleus and is broken down within days.'), ('Diseases had already disappeared before vaccination.', 'Hygiene lowered deaths. But measles cases fell only with the vaccine, by over 95 per cent within a few years.')]
keys = ['Jenner used harmless cowpox against smallpox in 1796.', 'Vaccines show the defence a wanted poster.', 'Whether they work is shown by comparison with a control group chosen by lot.', 'If enough are immune, the others are protected too, unless the gaps lie side by side.', 'Smallpox was wiped out by looking for cases and vaccinating around them.']
quiz_intro = 'Ten quick questions on vaccines.'
people = [
 ('Edward Jenner', '1749–1823<br>England', 'Cowpox against smallpox (1796)', 'Also described how young cuckoos throw their rivals out of the nest.'),
 ('Maurice Hilleman', '1919–2005<br>United States', 'More than 40 vaccines', 'Obtained the mumps virus from the throat of a daughter who was ill.'),
 ('Katalin Karikó', 'Hungary, United States', 'Modified messenger RNA (2005)', 'Was demoted at the university because nobody paid for the work. Nobel Prize 2023 with Drew Weissman.'),
 ('William Foege', 'United States', 'Ring vaccination against smallpox', 'Had put out forest fires as a student.')]
REFS = {
 'jenner1798': ref('Jenner, E.', 1798, 'An Inquiry into the Causes and Effects of the Variolae Vaccinae', 'Sampson Low, London.'),
 'hviid2019': ref('Hviid, A. et al.', 2019, 'Measles, mumps, rubella vaccination and autism: a nationwide cohort study', '<em>Annals of Internal Medicine</em>, 170: 513–520.')}
glossary = [
 G('Vaccine', 'A preparation that trains the immune system without causing the disease.', 'vaccines'),
 G('Vaccine efficacy', 'The share of cases that a vaccine prevents compared with an unvaccinated group.'),
 G('Messenger RNA vaccine', 'A vaccine containing instructions from which body cells make a protein of the germ for a short time.'),
 G('Ring vaccination', 'Vaccinating the people round each case instead of everybody.')]
