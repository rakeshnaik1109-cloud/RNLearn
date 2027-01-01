title = 'Clocks in Bone and Stone'
summary = 'Decaying atoms are clocks that nothing can stop. They date a mummy from the ice, a disputed shroud, the age of the Earth and the year in which your cells were born.'
stand = 'In September 1991 two hikers found a dead person in the ice of the Ötztal Alps. The police were called. Nobody guessed that this death had happened 5,300 years before.'
tags = ['nuclear physics', 'radiocarbon', 'dating', 'archaeology', 'geology']
glance = (
 'how carbon reveals the age of a bone, which clock is suitable for which span of time, how rocks are dated without knowing how they began, and what bomb tests have to do with your cells.',
 'Part 2.',
 'four interactive figures: the carbon clock, a shelf of clocks, a diagram that dates a rock and a curve that gives away forged wine, plus six worked problems.')
sections = [
 ('A Clock Made of Carbon', '''
High up in the air cosmic rays strike nitrogen and make <strong>carbon-14</strong> from it. Of a trillion carbon atoms in the air, about one is of this kind. Plants take it in with carbon dioxide, animals eat the plants. So everything that <strong>lives</strong> has the same share.

When a living thing dies, the supply ends. From now on the carbon-14 only decays, with a half-life of 5,730 years. If you find half of it left, 5,730 years have passed.

Willard Libby in Chicago had this idea and tested it in 1949 on objects whose age was known, among them wood from Egyptian tombs. [[arnold1949]] The clock was right, roughly. Archaeologists had until then guessed or argued. Now they could <strong>measure</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the helium in a stone to the bomb pulse.', 'The points are in order but not to scale.')),
 ('What the Clock Gets Wrong', '''
No clock is perfect. First: the share in the air was <strong>not always</strong> the same. It depends on the Sun and on the Earth’s magnetic field. So the clock is set by <strong>tree rings</strong>, which can be counted year by year back to more than 12,000 years ago.

Second: <strong>contamination</strong>. With an object 50,000 years old, only about 2 in 1,000 of the carbon-14 are left. If one per cent of modern carbon gets in, from a fingerprint or roots, it seems to be only 37,000 years old. The older, the more sensitive.

Third: one dates the <strong>death</strong> of the plant or animal, not when it was used. An old beam in a new house gives the age of the tree.

The Turin Shroud was dated in 1988 by three laboratories independently. All found the years between 1260 and 1390. [[damon1989]]''', ('carbon', 'How old is it?', 'Set the share that is left and smuggle in some modern carbon.')),
 ('A Clock for Every Time', '''
A kitchen timer is no good for a century. In the same way each isotope is suited to a range from about a hundredth of its half-life up to some ten half-lives. Before that too little has decayed, afterwards too little is left.

For lake mud of the last hundred years one takes <strong>lead-210</strong> with 22 years. For caves and corals, <strong>uranium and thorium</strong>. For volcanic ash, and with it for the early humans found between two layers of ash, <strong>potassium and argon</strong>. And for the oldest rocks uranium, which becomes lead.

The best case is when two clocks can be read on <strong>one</strong> object. Crystals of zircon contain uranium-235 and uranium-238. Both decay to lead at different rates. If they agree, one can rely on the result. The oldest known crystal, from Australia, is 4.4 billion years old. [[wilde2001]]''', ('shelf', 'Which clock fits?', 'Choose an age and see who can measure it.')),
 ('Dating Without Knowing the Beginning', '''
With an hourglass you have to know how much sand was at the bottom in the beginning. With rocks nobody was there. How much strontium-87 came from rubidium, and how much was there from the <strong>start</strong>?

There is an elegant trick. Several minerals crystallise from the same melt. All begin with the <strong>same</strong> mixture of strontium isotopes, but with different amounts of rubidium. Draw both in a diagram: at the start the points lie on a <strong>horizontal</strong> line.

Then the clock runs. Where there is more rubidium, more strontium is made. The line, called an <strong>isochron</strong>, <strong>tilts</strong>, and its slope gives the age. The starting value can be read off as well, at the left edge. And if the points do <strong>not</strong> lie on a line, one knows that something has gone wrong.

In this way, with lead, Clair Patterson determined the age of the Earth from meteorites in 1956: 4.55 billion years. [[patterson1956]] You can read more about it in <a href="how-old-is-the-earth.html">How Old Is the Earth?</a>''', ('tilt', 'A line that tilts.', 'Let time pass and read the slope.')),
 ('The Mark of the Bombs', '''
Between 1955 and 1963 hundreds of nuclear weapons were exploded in the <strong>air</strong>. The neutrons turned nitrogen into carbon-14, and its share in the atmosphere almost <strong>doubled</strong>. After the treaty of 1963 it sank again, as the oceans and plants took it up.

Everyone who was alive then carries this mark. This <strong>bomb pulse</strong> is an astonishingly precise clock for recent times. Ivory, wine, whisky and paintings: whether a “1950” painting contains carbon from after 1963 can be seen at once.

In 2005 Jonas Frisén’s group in Stockholm used it to find out how old our <strong>cells</strong> are. [[spalding2005]] The DNA of a cell keeps the carbon of the year in which it was made. Cells of the intestinal lining are renewed within days, muscle lasts many years, and the nerve cells of the cerebral cortex are as old as the person.''', ('pulse', 'Dated to the year.', 'Set a measured value and see which years fit.')),
 ('A Chain of Evidence', '''
Critics sometimes say that decay may have been faster in the past. But it was checked. Light from supernovae that exploded 170,000 years ago shows the same half-life of cobalt-56. And the natural reactor of Oklo, of which more in the next part, ran two billion years ago by the same rules.

Above all, independent clocks <strong>agree</strong>: tree rings, annual layers in ice and lakes, half a dozen kinds of decay. If one were wrong, all would have to be wrong in the same way.

So nuclear physics has given us <strong>time</strong>. What it also gave us was discovered by two chemists and two physicists at Christmas 1938. On to <a href="splitting-the-atom.html">Part 5</a>.''', None)]
problems = [
 ('Ötzi', '53% of the carbon-14 is left. How old is the find?', '5,730 × log₂(1/0.53) = 5,250 years.'),
 ('A mammoth', 'How much is left after 40,000 years?', '0.5^(40,000/5,730) = 0.8%.'),
 ('Contaminated', 'To this, 1% modern carbon is added. What age do you get?', 'Left 1.8%: about 33,300 years.'),
 ('Slope', 'A rubidium–strontium line has a slope of 0.0426. Half-life 49.6 billion years. How old is the rock?', 'ln(1.0426)/(0.693/49.6) = 2.99 billion years.'),
 ('Uranium and lead', 'In a zircon as much uranium-238 is left as has decayed. How old is it?', 'One half-life: 4.47 billion years.'),
 ('Lake mud', 'At a depth of 30 cm one eighth of the lead-210 is left. How fast does the mud grow?', 'Three half-lives = 67 years: 4.5 mm a year.')]
openq = [('How did the carbon-14 value vary before 14,000 years ago?', 'There are no continuous tree rings. Lake sediments, corals and stalagmites fill the gap, with larger uncertainty.'), ('What makes the sudden jumps?', 'In 774 AD the value rose sharply within a year, probably after a gigantic solar storm. How often that happens is important for our technology.'), ('What happens through burning coal and oil?', 'Fossil carbon contains no carbon-14 and dilutes the air. New cloth will soon have the same radiocarbon age as cloth a thousand years old.')]
tryit = [('Rings.', 'Count the rings of a tree stump. Which was a dry year?'), ('Clock of foam.', 'Pour a fizzy drink at a time your partner does not tell you. Can you work it out from the foam?'), ('Your bomb value.', 'Use the figure to find the share in the air in the year you were born.'), ('Layers.', 'Look for a road cutting or a building pit. Which layer must be the oldest? Is that always so?')]
myths = [('Dinosaurs are dated with carbon.', 'After 66 million years there has long been none left. One dates the volcanic ash above and below.'), ('The carbon method dates stones.', 'It dates only what once lived.'), ('Weather and heat change the rate of decay.', 'For nuclei both are far too weak.'), ('One measurement is enough.', 'Good dating rests on several samples and methods.')]
keys = ['After death carbon-14 only decays. What is left tells the age.', 'Tree rings correct the clock, contamination is its enemy.', 'For each span of time there is a suitable isotope.', 'With several minerals one can date rocks without knowing the starting value.', 'The bomb tests left a mark by which recent things can be dated to a few years.']
quiz_intro = 'Ten quick questions on dating.'
people = [
 ('Willard Libby', '1908–1980<br>United States', 'Radiocarbon dating (1949)', 'Nobel Prize for Chemistry 1960.'),
 ('Clair Patterson', '1922–1995<br>United States', 'Age of the Earth (1956)', 'Discovered lead everywhere along the way and fought for petrol without lead.'),
 ('Hans Suess', '1909–1993<br>Austria, United States', 'Calibration with tree rings', 'Also showed early on that fossil carbon is piling up in the air.'),
 ('Jonas Frisén', 'Sweden', 'Age of cells from the bomb pulse (2005)', 'Got the idea from dating archaeological finds.')]
REFS = {
 'arnold1949': ref('Arnold, J. R. &amp; Libby, W. F.', 1949, 'Age determinations by radiocarbon content: checks with samples of known age', '<em>Science</em>, 110: 678–680.'),
 'damon1989': ref('Damon, P. E. et al.', 1989, 'Radiocarbon dating of the Shroud of Turin', '<em>Nature</em>, 337: 611–615.'),
 'wilde2001': ref('Wilde, S. A. et al.', 2001, 'Evidence from detrital zircons for the existence of continental crust and oceans on the Earth 4.4 Gyr ago', '<em>Nature</em>, 409: 175–178.'),
 'patterson1956': ref('Patterson, C.', 1956, 'Age of meteorites and the Earth', '<em>Geochimica et Cosmochimica Acta</em>, 10: 230–237.'),
 'spalding2005': ref('Spalding, K. L. et al.', 2005, 'Retrospective birth dating of cells in humans', '<em>Cell</em>, 122: 133–143.')}
glossary = [
 G('Isochron', 'A straight line in an isotope diagram on which minerals of the same age lie; its slope gives the age.', 'isochrons'),
 G('Bomb pulse', 'The jump in atmospheric carbon-14 caused by nuclear tests, used for dating recent material.')]
