title = 'When Atoms Fall Apart'
summary = 'Nobody can say when an atom will decay, and yet a handful of them is as punctual as a clock. Radioactivity, half-life, three kinds of rays and a chain of fourteen steps.'
stand = 'In February 1896 the Sun did not shine in Paris. Henri Becquerel put the uranium salt and the photographic plate into a drawer. What the plate showed a few days later needed no Sun.'
tags = ['nuclear physics', 'radioactivity', 'half-life', 'radiation', 'physics']
glance = (
 'what radioactivity is, why chance makes such regular curves, how alpha, beta and gamma differ, and how uranium becomes lead.',
 'Part 1.',
 'four interactive figures: atoms throwing dice, a calculator for half-lives, rays against walls and the way from uranium to lead, plus six worked problems.')
sections = [
 ('A Plate in the Drawer', '''
Henri Becquerel wanted to know whether uranium salts give off X-rays after they have been in the Sun. Since it was cloudy, the experiment had to wait. On the first of March 1896 Becquerel developed the plate all the same, expecting hardly anything. It was <strong>black</strong>. [[becquerel1896]] The salt radiated by itself, without light, without heating, day and night.

Marie Curie gave the phenomenon its name: <strong>radioactivity</strong>. With Pierre Curie, working in a draughty shed, tonnes of ore were boiled down, and two new elements were found, polonium and radium. Radium glowed in the dark and was always a little warmer than its surroundings.

Where did the <strong>energy</strong> come from? And what happened to the atoms? Ernest Rutherford and Frederick Soddy gave the answer in Montreal in 1902, and hardly dared to say it aloud: [[rutherford1902]] one element <strong>turns into another</strong>. “For Mike’s sake, Soddy,” Rutherford is said to have called out, “don’t call it transmutation. They’ll have our heads off as alchemists.”''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the drawer to the ghost particle.', 'The points are in order but not to scale.')),
 ('Atoms Throw Dice', '''
When will <strong>this</strong> atom decay? Nobody can say, and not for lack of knowledge. It does not age, it gives no warning, and it has no memory. Every second it has the same small <strong>chance</strong>, whether it is a second old or a billion years.

But if you have many, something regular comes out. If in each round one in six decays, then after one round five sixths are left, after two 25/36, and so on. That is an <strong>exponential curve</strong>. The time after which <strong>half</strong> is left is called the <strong>half-life</strong>.

With 50 atoms the curve is ragged. With 400 it already follows the calculation quite well. A milligram of uranium contains more than a billion billion atoms. There chance can no longer be seen at all.''', ('dice', 'Decay by chance.', 'Let the rounds run, with few atoms and with many.')),
 ('From Milliseconds to Aeons', '''
Half-lives cover an unimaginable range. Polonium-214 lives for 160 <strong>microseconds</strong>, tellurium-128 for over 10²⁴ <strong>years</strong>.

After one half-life there is a half, after two a quarter, after ten about a thousandth. After twenty it is a millionth. People often say: after ten half-lives it is gone. That depends on how much was there to begin with.

A substance with a <strong>short</strong> half-life radiates <strong>strongly</strong>, as its atoms decay in quick succession. One with a long half-life radiates weakly. So “radioactive for millions of years” also means: weakly radioactive. The unit of activity is the <strong>becquerel</strong>, one decay per second. A human body has about 8,000, mostly from potassium-40 and carbon-14. A banana has about 15.''', ('left', 'How much is left?', 'Choose a substance and let time pass.')),
 ('Three Kinds of Rays', '''
Rutherford sorted the rays by how far they get, and named them with the first letters of the Greek alphabet.

<strong>Alpha</strong> rays are helium nuclei: two protons, two neutrons. Heavy and doubly charged, they knock electrons out of everything and are soon stopped. A sheet of <strong>paper</strong> is enough.

<strong>Beta</strong> rays are electrons. In the nucleus a neutron has turned into a proton, and the electron is made in the process, along with a ghostly light <strong>antineutrino</strong>. A few millimetres of <strong>aluminium</strong> stop them. If there are too many protons, a <strong>positron</strong> comes out instead, the antiparticle of the electron.

<strong>Gamma</strong> rays are light of very high energy. They have no definite range. Each centimetre of lead takes out a certain <strong>share</strong>, and something always gets through.

Dangerous is not always what goes furthest. Outside the body alpha rays are harmless. <strong>Swallowed or inhaled</strong>, they are the worst.''', ('wall', 'What gets through?', 'Put walls in the way of the rays.')),
 ('From Uranium to Lead', '''
When uranium-238 decays, the product is radioactive too. And its product as well. Only after <strong>fourteen</strong> steps, eight alpha and six beta, is the chain at an end: <strong>lead-206</strong>, stable.

On the map of nuclei an alpha step goes two places down and two to the left, a beta step one up and one to the left. So the chain zigzags down the valley.

In the middle sits <strong>radon-222</strong>, a gas. It seeps out of rock into cellars, and its decay products remain in the lungs. In many countries it is the largest part of natural radiation and after smoking the second most frequent cause of lung cancer. Airing helps, and measuring is easy.

The heat of these chains also keeps the Earth warm inside. About half the heat that flows out of the ground comes from uranium, thorium and potassium.''', ('steps', 'Fourteen steps.', 'Follow an atom of uranium.')),
 ('The Missing Energy', '''
In beta decay something did not add up. The electrons came out sometimes fast and sometimes slow, although each time the same amount of energy was available. Did the conservation of energy not hold in the nucleus?

In 1930 Wolfgang Pauli proposed a “desperate remedy”: an invisible particle that takes the rest away. Enrico Fermi called it the <strong>neutrino</strong>, the little neutral one. It was detected in 1956, next to a reactor. And in 1957 Chien-Shiung Wu showed that beta decay can tell <strong>left from right</strong>, which nobody had thought nature capable of. [[wu1957]]

But where does all the energy come from in the first place? It lies in the <strong>mass</strong>. On to <a href="the-price-of-holding-together.html">Part 3</a>.''', None)]
problems = [
 ('Three half-lives', 'Iodine-131 has a half-life of 8 days. How much is left after 24 days?', '⅛ = 12.5%.'),
 ('How old?', 'Of a substance with a half-life of 30 years 10% is left. How much time has passed?', 'log₂ 10 = 3.32 half-lives: 100 years.'),
 ('Activity', 'How many becquerels has 1 g of radium-226 (half-life 1,600 years)?', '2.66 × 10²¹ atoms × 0.693/(5.05 × 10¹⁰ s) = 3.7 × 10¹⁰ Bq, one curie.'),
 ('Alpha', 'What does radium-226 (Z = 88) become after an alpha decay?', 'Radon-222 (Z = 86).'),
 ('Beta', 'What does carbon-14 become?', 'Nitrogen-14: one neutron has become a proton.'),
 ('Lead', 'A layer of 1.2 cm of lead halves gamma rays of 1 MeV or so. How thick must it be to let through one thousandth?', 'Ten halvings: 12 cm.')]
openq = [('Is there decay without neutrinos?', 'In double beta decay the two neutrinos might cancel each other. That would show that they are their own antiparticles. Large detectors deep underground are looking for it.'), ('Do protons decay?', 'Some theories demand it. So far none has been seen, so the half-life must exceed 10³⁴ years.'), ('Why do measurements of the neutron’s lifetime disagree?', 'In bottles it lives about 878 seconds, in beams about 888. The reason is being sought.')]
tryit = [('Throw dice.', 'Take 60 dice, throw and remove every six. Draw how many remain, round by round.'), ('Beer foam.', 'Measure the height of foam every 30 seconds. Does it have a half-life?'), ('Radon.', 'Look up the radon values for your region. Detectors for cellars are cheap.'), ('Bananas.', 'How many bananas would you have to eat for your body to reach 16,000 becquerels for a moment? (Your body does not keep the extra potassium.)')]
myths = [('After two half-lives everything is gone.', 'A quarter remains.'), ('Radioactivity was invented by people.', 'Rocks, food and our own bodies have always contained it.'), ('A long half-life means strong radiation.', 'On the contrary.'), ('Whatever has been irradiated becomes radioactive.', 'With alpha, beta and ordinary gamma rays practically not. Neutrons can do it.')]
keys = ['In radioactive decay a nucleus turns into another.', 'For one atom it is pure chance, for many a precise law.', 'After each half-life half is left.', 'Paper stops alpha, aluminium beta, and gamma is only weakened.', 'Uranium becomes lead in fourteen steps, by way of radon.']
quiz_intro = 'Ten quick questions on decay.'
people = [
 ('Henri Becquerel', '1852–1908<br>France', 'Radioactivity (1896)', 'Shared the Nobel Prize of 1903 with Marie and Pierre Curie.'),
 ('Marie Curie', '1867–1934<br>Poland, France', 'Polonium and radium (1898)', 'The only person with Nobel Prizes in physics and chemistry. The notebooks are still radioactive today.'),
 ('Frederick Soddy', '1877–1956<br>England', 'Transmutation, isotopes', 'Nobel Prize for Chemistry 1921.'),
 ('Chien-Shiung Wu', '1912–1997<br>China, United States', 'Parity violation (1957)', 'The theory was honoured with the Nobel Prize, the experiment was not.')]
REFS = {
 'becquerel1896': ref('Becquerel, H.', 1896, 'Sur les radiations émises par phosphorescence', '<em>Comptes Rendus</em>, 122: 420–421.'),
 'rutherford1902': ref('Rutherford, E. &amp; Soddy, F.', 1902, 'The cause and nature of radioactivity', '<em>Philosophical Magazine</em>, 4: 370–396.'),
 'wu1957': ref('Wu, C. S. et al.', 1957, 'Experimental test of parity conservation in beta decay', '<em>Physical Review</em>, 105: 1413–1415.')}
glossary = [
 G('Beta decay', 'The change of a neutron into a proton in a nucleus (or the reverse), with emission of an electron or positron and a neutrino.'),
 G('Gamma ray', 'Light of very high energy from an atomic nucleus.', 'gamma rays'),
 G('Becquerel (unit)', 'The unit of radioactivity: one decay per second.', 'becquerels'),
 G('Decay chain', 'A series of radioactive decays that leads from one nucleus to a stable one.', 'decay chains'),
 G('Neutrino', 'A very light neutral particle that hardly reacts with anything.', 'neutrinos')]
