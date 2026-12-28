title = 'A Material You Can Tune'
summary = 'Copper always conducts and glass never does. Silicon does whatever you tell it to: with heat, with light or with one foreign atom in a million. That is its whole secret.'
stand = 'In 1931 the physicist Wolfgang Pauli advised a colleague to stay away from semiconductors. They were a filthy mess, and who knew whether they existed at all. Today no other thing has been made by people in such numbers as the transistor.'
tags = ['electronics', 'semiconductors', 'materials', 'physics']
glance = (
 'what makes a semiconductor different from a metal, how heat, light and foreign atoms change it, what a hole is, and why it took a hundred years to take it seriously.',
 'no previous knowledge. A little about atoms helps.',
 'four interactive figures: silicon between copper and glass, a crystal that gets hot, a gap that wanders, and the colours of crystals, plus six worked problems.')
sections = [
 ('A Strange Kind of Stuff', '''
In 1833 Michael Faraday was heating silver sulphide and measuring how well it conducted. Every metal conducts <strong>worse</strong> when it gets hot. This stuff conducted better, and very much better. [[faraday1833]] Faraday noted that they knew of no other substance like it. Then nobody did anything with it for forty years.

In 1873 Willoughby Smith needed a high resistance for testing undersea cables and took bars of selenium. The readings were hopeless. They jumped about, until it was noticed that they depended on whether the lid of the box was <strong>open</strong>. Light made selenium conduct. [[smith1873]] A year later Ferdinand Braun pressed a metal point onto a crystal and found that the current flowed more easily in one direction than in the other. [[braun1874]]

Heat, light, direction: a material that listens to everything. For engineers of the time that was a nuisance. Today we would call it a <strong>sensor</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a puzzling powder to a science, 1833 to 1949.', 'The points are in order but not to scale.')),
 ('Between Copper and Glass', '''
Between the best and the worst conductors lie more than twenty powers of ten. That is one of the widest ranges in all of nature. Pure silicon lies somewhere in the middle: a bad conductor and a bad insulator.

But that is not what counts. What counts is that it can be <strong>moved</strong>. Replace one silicon atom in ten million with a phosphorus atom, and it conducts about a thousand times better or more. Phosphorus has five outer electrons, and silicon needs only four of them for its bonds. The fifth is left over and is free to go. Such an addition is called a <strong>dopant</strong>.

No chemist would notice so small an impurity. That is why early results were such a mess: everybody was measuring the dirt. Only when, in the 1940s, silicon and germanium could be made cleaner than almost anything else on Earth did it become possible to make them dirty <strong>on purpose</strong>. [[pearson1949]]''', ('tune', 'Turn the knob.', 'How many foreign atoms do you add? Watch where silicon lands between copper and glass.')),
 ('What Heat Does', '''
Why does heat help? In a metal there are free electrons anyway, about one per atom. Heat only makes the atoms jostle, and they get in the way. In a pure semiconductor all the electrons are tied up in bonds. To tear one loose costs a certain energy, the <strong>band gap</strong>: 1.12 electronvolts in silicon. The jostling of the atoms rarely provides that much, but the hotter it is, the more often. In 1931 Alan Wilson explained this with quantum theory. [[wilson1931]] How the bands come about is told in <a href="band-theory-and-semiconductors.html">Band Theory</a>.

With dopants there are three regions. When it is very cold, the extra electrons freeze onto their atoms. When it is very hot, the crystal tears loose so many electrons of its own that the dopants no longer matter. Then a transistor forgets what it was. In between lies a broad <strong>plateau</strong>, on which nothing much changes. All of electronics lives on this plateau.

The wider the gap, the longer the plateau. Germanium is in trouble at 100 degrees, silicon somewhere above 200. Silicon carbide and gallium nitride only at temperatures at which the solder has long since melted.''', ('heat', 'The plateau.', 'How many free carriers are there in a cubic centimetre? Choose a crystal and heat it.')),
 ('The Missing Electron', '''
Boron has only three outer electrons. In a silicon crystal it leaves one bond with a <strong>gap</strong>. A neighbouring electron can hop in, but then the gap is where that electron came from. And so on. The gap wanders through the crystal.

Imagine a full row of seats in a cinema with one empty seat on the left. Everybody moves up one place to the left, one after the other. What do you see from the balcony? A single empty seat running to the <strong>right</strong>. It is much easier to follow the empty seat than all the people.

This is what physicists do. They call the gap a <strong>hole</strong> and treat it like a particle with a positive charge. It has a speed, a mass and a mobility. It sounds like a trick of bookkeeping, but one can measure it: in Part 2 a magnet will show that the charge that moves is really positive.

Silicon with phosphorus is called <strong>n-type</strong> (negative carriers), silicon with boron <strong>p-type</strong> (positive ones). Both are electrically neutral. That is important, because now one can put them next to each other. That is Part 3.''', ('seats', 'A wandering gap.', 'An electric field pushes the electrons to the left. Move time on. What moves to the right?')),
 ('What Colour Is a Crystal?', '''
Light comes in portions, and blue portions are larger than red ones. If a portion is larger than the band gap, it tears an electron loose and is <strong>swallowed</strong>. If it is smaller, it passes straight through as though the crystal were glass.

So the colour of a crystal gives away its band gap. Silicon swallows all visible light and looks like dark metal, but for infrared it is as clear as a window. Cadmium sulphide lets only yellow and red pass. Painters know it as <strong>cadmium yellow</strong>. Diamond and zinc sulphide have so large a gap that all visible light goes through.

The electrons torn loose make the crystal conduct. That was the riddle of the selenium. Many street lamps used to be switched by a light-sensitive resistor of cadmium sulphide. What more can be done with it, up to a power station, is told in Part 4.''', ('colour', 'The gap and the colour.', 'White light shines through a crystal. What comes out? Move the band gap.')),
 ('Why Silicon?', '''
The first transistor, in 1947, was made of germanium. It melts at lower temperatures and its electrons are more mobile. Yet silicon won. Its gap is larger, so it stands more heat and leaks less. It makes up more than a quarter of the Earth’s crust. And it has a wonderful <strong>rust</strong>: silicon dioxide, a perfect glass that grows on it by itself in hot oxygen, seals the surface and insulates. Germanium oxide dissolves in water.

The price is purity. Sand must become a crystal in which fewer than one atom in a billion is foreign, and in which the atoms are lined up without a fault over the length of a person. How that is done is told in <a href="making-chips.html">Making Chips</a>.

And silicon cannot do everything. It hardly glows at all, and at high voltages others are better. For light one takes gallium arsenide and gallium nitride, for electric cars silicon carbide. We will meet them all.''', None),
 ('The Road Ahead', '''
This series is about what can be <strong>built</strong> from tuned crystals. First we look at how charges move (Part 2). Then we put two kinds together and get a one-way street (Part 3), lamps and solar cells (Part 4). With three connections we can amplify (Part 5), calculate (Part 6) and beat time (Part 7). At the end electronics meets the world outside: it turns sounds into numbers (Part 8), drives trains (Part 9) and counts single electrons in the camera (Part 10).

How to build a computer from switches is a story of its own. It is told in the series <a href="../series/from-switch-to-supercomputer.html">From Switch to Supercomputer</a>. Here we are concerned with everything a computer needs in order to see, hear, speak and be fed.''', None)]
problems = [
 ('One in how many?', 'A cubic centimetre of silicon has 5 × 10²² atoms. You add 5 × 10¹⁵ phosphorus atoms. What share is that?', '5 × 10¹⁵/5 × 10²² = 10⁻⁷, one in ten million.'),
 ('How much better?', 'Pure silicon has 10¹⁰ free electrons per cubic centimetre at room temperature. By what factor does the number rise in Problem 1?', '5 × 10¹⁵/10¹⁰ = 500,000 times.'),
 ('A dirty crystal', 'How pure must silicon be for fewer than 10¹³ foreign atoms to sit in a cubic centimetre?', '10¹³/5 × 10²² = 2 × 10⁻¹⁰, or 0.2 atoms per billion.'),
 ('The edge of the visible', 'A portion of light with wavelength λ has the energy 1,240 eV·nm/λ. From what wavelength on is silicon (1.12 eV) transparent?', '1,240/1.12 = 1,107 nm, in the infrared.'),
 ('Cadmium yellow', 'Cadmium sulphide has a gap of 2.42 eV. Which light does it swallow?', 'Everything below 1,240/2.42 = 512 nm: blue and blue-green. Green-yellow to red remains, which looks yellow to orange.'),
 ('Twice as many', 'The number of free electrons in pure silicon grows by about 8% per degree around room temperature. After how many degrees has it doubled?', 'ln 2/ln 1.08 = 9 degrees.')]
openq = [('Is there something better than silicon?', 'Diamond, gallium oxide and boron arsenide beat it in single respects. None can yet be made as cheaply, as large and as pure.'), ('How thin can a semiconductor be?', 'Sheets three atoms thick, such as molybdenum disulphide, still work as transistors. Making contacts to them is the hard part.'), ('Can single dopants be used?', 'In tiny transistors there are only a few dopant atoms left. Researchers now place them one by one.')]
tryit = [('Walk from glass to metal.', 'In Figure 3, turn up the phosphorus. How far does silicon come?'), ('Cook the chips.', 'In Figure 4, find the temperature at which germanium leaves its plateau, and then silicon carbide.'), ('Watch the empty seat.', 'In Figure 5, follow electron 5. How far does it get while the gap crosses the whole row?'), ('Make cadmium yellow.', 'In Figure 6, find gaps for a yellow, an orange and a red crystal.')]
myths = [('Semiconductors conduct half as well as metals.', 'They conduct up to a million million times worse. What matters is that this can be changed.'), ('n-type silicon is negatively charged.', 'It is neutral. The extra electrons are balanced by the extra charge of the phosphorus nuclei.'), ('Holes are only a figure of speech.', 'They have a measurable charge, speed and mass.'), ('Silicon was chosen because it conducts best.', 'It was chosen because of its oxide, its large gap and because it is everywhere.')]
keys = ['Semiconductors conduct better when they are heated, lit or doped. Metals do not.', 'One foreign atom in ten million changes silicon by a factor of many thousands.', 'Phosphorus gives extra electrons (n-type), boron leaves holes (p-type).', 'Electronics works on the plateau, where the dopants set the number of carriers and not the temperature.', 'Light with portions larger than the band gap is swallowed. The gap determines the colour.']
quiz_intro = 'Ten quick questions on tunable crystals.'
people = [
 ('Michael Faraday', '1791–1867<br>Great Britain', 'Conduction that rises with heat (1833)', 'Found the first sign of a semiconductor a century before it was understood.'),
 ('Ferdinand Braun', '1850–1918<br>Germany', 'One-way conduction in crystals (1874)', 'Also built the first cathode-ray tube and shared the Nobel Prize of 1909 with Marconi.'),
 ('Alan Herries Wilson', '1906–1995<br>Great Britain', 'The theory of semiconductors (1931)', 'Later left physics for industry and became the head of a drug company.'),
 ('Russell Ohl', '1898–1987<br>United States', 'The p–n junction in silicon (1940)', 'Found it in a cracked crystal that reacted to a lamp.')]
REFS = {
 'faraday1833': ref('Faraday, M.', 1833, 'Experimental researches in electricity. Fourth series', '<em>Philosophical Transactions of the Royal Society</em>, 123: 507–522.'),
 'smith1873': ref('Smith, W.', 1873, 'Effect of light on selenium during the passage of an electric current', '<em>Nature</em>, 7: 303.'),
 'braun1874': ref('Braun, F.', 1874, 'Über die Stromleitung durch Schwefelmetalle', '<em>Annalen der Physik und Chemie</em>, 153: 556–563.'),
 'wilson1931': ref('Wilson, A. H.', 1931, 'The theory of electronic semi-conductors', '<em>Proceedings of the Royal Society A</em>, 133: 458–491.'),
 'pearson1949': ref('Pearson, G. L. &amp; Bardeen, J.', 1949, 'Electrical properties of pure silicon and silicon alloys containing boron and phosphorus', '<em>Physical Review</em>, 75: 865–883.')}
glossary = [
 G('Dopant', 'A foreign atom added to a semiconductor on purpose, to give it extra electrons or holes.', 'dopants'),
 G('p-type semiconductor', 'A semiconductor doped with atoms that lack an electron, such as boron in silicon, so that holes carry the current.'),
 G('Photoconductivity', 'The effect that light makes a material conduct better, because it tears electrons loose.')]
