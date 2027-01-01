title = 'Splitting the Atom'
summary = 'A chemist finds barium where none should be, a walk in the snow explains it, and a traffic light turns green. How fission was discovered and how one fission sets off the next.'
stand = 'Two people sat down on a tree trunk in the Swedish snow at Christmas 1938, took out scraps of paper and began to calculate. When they stood up, the nuclear age had begun.'
tags = ['nuclear physics', 'fission', 'chain reaction', 'uranium', 'history of science']
glance = (
 'how fission was found and understood, what the fragments are like, what makes a chain reaction grow or die, and why slow neutrons are better than fast ones.',
 'Parts 1 and 3.',
 'four interactive figures: fragments drawn by lot, a growing or dying chain, a pile of any size and a game of billiards with neutrons, plus six worked problems.')
sections = [
 ('Barium', '''
In Rome Enrico Fermi bombarded uranium with <strong>neutrons</strong> in 1934. They have no charge, and no nucleus pushes them away. New radioactive substances were created, and everybody believed they were elements <strong>heavier</strong> than uranium.

In Berlin Lise Meitner, Otto Hahn and Fritz Strassmann sorted them out. In July 1938 Meitner, who was of Jewish descent, had to flee to Sweden. In December Hahn and Strassmann found that one of the substances behaved exactly like <strong>barium</strong>. Barium has 56 protons, uranium 92. “Perhaps you can suggest some fantastic explanation,” Hahn wrote to Stockholm. “We know ourselves that uranium cannot actually burst into barium.” [[hahn1939]]

At Christmas Meitner’s nephew Otto Robert Frisch came to visit. They went for a walk in the snow and thought about a <strong>drop</strong>. A uranium nucleus is almost unstable. If a neutron makes it wobble, it may get a waist and <strong>tear in two</strong>. Meitner knew the masses by heart and calculated: 200 million electronvolts. It fitted. [[meitner1939]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Rome to Chicago, and two billion years back.', 'The points are in order but not to scale.')),
 ('Never the Same Twice', '''
No uranium nucleus splits quite like another. In one case barium and krypton come out, in another xenon and strontium, or caesium and rubidium. Almost a thousand different fragments are possible.

But not all are equally frequent. Most often one part has about <strong>95</strong> nucleons and the other <strong>140</strong>. Splitting exactly in half is rare. That is because of the shells from Part 3: near 50 protons and 82 neutrons nuclei are especially firm, and the heavier part likes to keep to that.

Something else is important. Heavy nuclei carry more <strong>neutrons</strong> per proton than light ones. So the fragments have too many of them. Two or three shake off at once. The rest are got rid of by beta decay, over seconds, days, and years. That is why spent fuel is <strong>radioactive</strong> and stays <strong>hot</strong>.''', ('lot', 'Draw lots for fragments.', 'Split nuclei singly or by the hundred.')),
 ('The Green Light', '''
In September 1933, five years before the discovery, the Hungarian physicist Leo Szilard was waiting at a traffic light in London. As it turned green and Szilard stepped off the kerb, came the idea: if there were an element that is split by <strong>one</strong> neutron and sends out <strong>two</strong>, it could go on by itself.

What matters is a single number, the <strong>multiplication factor</strong> k. How many of the neutrons of one fission cause another fission on average? If k is less than 1, the chain dies out. If it is 1, it runs evenly. If it is above 1, it <strong>grows</strong>.

And it grows like compound interest, only faster. From one generation to the next takes less than a thousandth of a second in a reactor. Even k = 1.01 would give a factor of 20,000 after a thousand generations. That such a thing can nevertheless be controlled is a gift of nature. We shall unwrap it in Part 6.''', ('grow', 'Generation by generation.', 'Change k around the magic value 1.')),
 ('Why Size Matters', '''
Where do the neutrons go? Some are <strong>swallowed</strong> without splitting anything, above all by uranium-238, which makes up 99.3 per cent of natural uranium. And some <strong>escape</strong> through the surface.

In a small lump nearly all escape. A larger one has more volume for each square metre of surface. Above a certain size enough remain inside: the <strong>critical size</strong>. So a single piece of fuel cannot do anything, but a well-arranged pile can.

On 2 December 1942 this was done for the first time, under the stands of a sports ground in Chicago. Fermi’s team had piled up 40,000 blocks of graphite with uranium in them. At 3.25 in the afternoon the counters began to rattle faster and faster. It ran for <strong>28 minutes</strong> with a power of half a watt.

Less than three years later Hiroshima and Nagasaki were destroyed by nuclear bombs, and far more than 100,000 people died. Many who had taken part, among them Szilard, devoted the rest of their lives to preventing a repetition.''', ('pile', 'How many stay inside?', 'Change size and mixture.')),
 ('Billiards with Neutrons', '''
Neutrons from a fission are <strong>fast</strong>, about 20,000 kilometres per second. So fast, they fly past most uranium-235 nuclei. At walking pace for neutrons, some <strong>2 kilometres</strong> per second, they are caught several hundred times more easily.

So they have to be slowed down. How? As in billiards: a ball that hits one of the same mass can lose all its speed. One that hits a cannon ball just bounces off. The best brake is therefore <strong>hydrogen</strong>, in ordinary water. 18 collisions are enough on average. With carbon it takes 115, with uranium over 2,000.

Such a brake is called a <strong>moderator</strong>. Water has a drawback: it swallows some neutrons itself. So one needs uranium in which the share of uranium-235 has been raised from 0.7 to about 4 per cent. <strong>Heavy water</strong> and graphite swallow hardly any, and with them natural uranium will do.''', ('slow', 'How many collisions?', 'Choose a brake and let a neutron run.')),
 ('A Reactor of Nature', '''
In 1972 a laboratory in France noticed that uranium from the mine of <strong>Oklo</strong> in Gabon contained a little too little uranium-235. Had somebody stolen some? The explanation was stranger. Two billion years ago there had been a <strong>natural</strong> reactor. [[gauthier1996]]

Uranium-235 decays faster than uranium-238. At that time it still made up 3 per cent, as in a power station today. Ground water seeped into the ore and braked the neutrons. The pile got hot, the water boiled away, and without a brake the chain <strong>broke off</strong>. It cooled down, water came back, it started again. For some hundred thousand years, half an hour on and two and a half hours off.

That is precisely how engineers like a reactor to be: one that <strong>stops itself</strong> when it gets too hot. How people do it, you can now try out yourself. On to <a href="run-a-reactor.html">Part 6</a>.''', None)]
problems = [
 ('The other part', 'U-235 and a neutron become barium-141 and three neutrons. What is the other fragment?', '236 − 141 − 3 = 92, Z = 92 − 56 = 36: krypton-92.'),
 ('Power', 'One fission gives 200 MeV = 3.2 × 10⁻¹¹ J. How many fissions per second make 1 watt?', '3.1 × 10¹⁰.'),
 ('A power station', 'How much uranium is split per day at 3,000 MW of heat?', '3 × 10⁹ × 86,400/(8.2 × 10¹³ J/kg) = 3.2 kg.'),
 ('Doubling', 'After how many generations has the number of neutrons doubled at k = 1.005?', 'ln 2/ln 1.005 = 139.'),
 ('Brake', 'What share of its energy does a neutron lose at most in a collision with carbon (A = 12)?', '1 − (11/13)² = 28%.'),
 ('Oklo', 'U-235 has a half-life of 0.70, U-238 of 4.47 billion years. What was the share 2 billion years ago (today 0.72%)?', '0.72 × 2^(2/0.70)/(99.28 × 2^(2/4.47)) ≈ 5.2/135.4: 3.7%.')]
openq = [('How exactly does a nucleus tear?', 'The path from the wobbling drop to two fragments takes less than a billionth of a billionth of a second. Supercomputers are only now learning to follow it.'), ('Where does the spin of the fragments come from?', 'They rotate after the split, and measurements of 2021 show that each does so independently. How that arises is being debated.'), ('Were there other natural reactors?', 'More than a dozen sites were found at Oklo and nearby. Elsewhere none so far.')]
tryit = [('Dominoes.', 'Set up dominoes so that each knocks over two others. How long does it take to fall? And if each knocks over one?'), ('Billiards.', 'Roll a marble against an equal one, a much heavier one and a much lighter one. When does it lose the most speed?'), ('Stretch a drop.', 'Hang a drop of honey or soap water between two sticks and pull them apart. Watch the waist.'), ('Compound interest.', 'How many generations does it take at k = 1.1 from one neutron to a million?')]
myths = [('Einstein discovered nuclear fission.', 'Hahn, Strassmann, Meitner and Frisch did. Einstein only signed a letter of warning.'), ('A reactor can explode like an atomic bomb.', 'Its fuel is far too dilute for that. Steam or hydrogen can explode, and that is bad enough.'), ('Fast neutrons split better.', 'With uranium-235 slow ones do it much better.'), ('Nuclear reactors were invented by people.', 'In Oklo there was one two billion years earlier.')]
keys = ['A neutron can split a uranium-235 nucleus.', 'Two unequal fragments, two or three neutrons and 200 MeV come out.', 'The factor k decides whether the chain dies, runs on or grows.', 'In small arrangements too many neutrons escape.', 'A moderator of light atoms slows neutrons down and makes them more effective.']
quiz_intro = 'Ten quick questions on fission.'
people = [
 ('Lise Meitner', '1878–1968<br>Austria, Sweden', 'Explanation of fission (1939)', 'Was nominated dozens of times and never received the Nobel Prize. Refused to work on the bomb.'),
 ('Otto Hahn', '1879–1968<br>Germany', 'Discovery with Fritz Strassmann (1938)', 'Nobel Prize for Chemistry of 1944, for which only one name was given.'),
 ('Leo Szilard', '1898–1964<br>Hungary, United States', 'Chain reaction (1933)', 'Later campaigned for disarmament.'),
 ('Enrico Fermi', '1901–1954<br>Italy, United States', 'The first reactor (1942)', 'Reckoned the power with a slide rule while it was running.')]
REFS = {
 'hahn1939': ref('Hahn, O. &amp; Strassmann, F.', 1939, 'Über den Nachweis und das Verhalten der bei der Bestrahlung des Urans mittels Neutronen entstehenden Erdalkalimetalle', '<em>Naturwissenschaften</em>, 27: 11–15.'),
 'meitner1939': ref('Meitner, L. &amp; Frisch, O. R.', 1939, 'Disintegration of uranium by neutrons: a new type of nuclear reaction', '<em>Nature</em>, 143: 239–240.'),
 'gauthier1996': ref('Gauthier-Lafaye, F., Holliger, P. &amp; Blanc, P.-L.', 1996, 'Natural fission reactors in the Franceville basin, Gabon', '<em>Geochimica et Cosmochimica Acta</em>, 60: 4831–4852.')}
glossary = [
 G('Nuclear fission', 'The splitting of a heavy nucleus into two lighter ones, with release of energy and neutrons.'),
 G('Nuclear chain reaction', 'A series of fissions in which the neutrons of one cause the next.'),
 G('Multiplication factor', 'The number of new fissions that each fission causes on average (k).'),
 G('Moderator (reactor)', 'A material of light atoms that slows neutrons down by collisions.')]
