title = 'How Charge Moves'
summary = 'Electrons race about at a hundred kilometres per second and get almost nowhere. They drift, spread, vanish and can be pushed aside by a magnet. All of electronics is built from this.'
stand = 'When you press a light switch, the lamp comes on at once. Yet the electrons in the cable creep along more slowly than the hour hand of a large clock. How do these two facts go together?'
tags = ['electronics', 'semiconductors', 'physics', 'transport']
glance = (
 'why electrons are fast and slow at once, how far a field can speed them up, how they spread like ink, how long they live, and how a magnet reveals whether electrons or holes carry the current.',
 'Part 1.',
 'four interactive figures: the zigzag of one electron, a speed limit, a drifting cloud and the Hall effect, plus six worked problems.')
sections = [
 ('Fast and Slow', '''
At room temperature the electrons in silicon move at some hundred kilometres per <strong>second</strong>. But after a tenth of a millionth of a metre or less each one bumps into something, a trembling atom or a dopant, and flies off in any direction. On average it stays where it was.

If you apply a voltage, a tiny preference is added to this confusion. In the copper wire of a lamp it is a fraction of a millimetre per second. This is called <strong>drift</strong>.

Then why does the lamp come on at once? Because the electrons are already everywhere, like water in a full hose. When you turn on the tap, water comes out at the far end immediately, though not the same water. It is the <strong>push</strong> that travels, at nearly the speed of light, not the electron.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a gold leaf in a magnet to clouds in germanium, 1879 to 1975.', 'The points are in order but not to scale.')),
 ('Drift', '''
In 1900 Paul Drude described electrons as a gas that is pushed along between collisions. [[drude1900]] Much of it was wrong in detail, but one idea has lasted: the drift speed is <strong>proportional</strong> to the field. The factor is called <strong>mobility</strong>. In silicon it is about 1,400 for electrons and 450 for holes, in units of square centimetres per volt and second.

So a field of 100 volts per centimetre makes electrons drift at 1.4 kilometres per second. That sounds like a lot. But compared with their random motion it is still only about one per cent.

Few carriers that are quick, or many that are slow: for the current only the product counts. Copper has a hundred thousand times more electrons than doped silicon, and that is why the electrons in the wire creep and those in the transistor run.''', ('drift', 'The path of one electron.', 'A hundred or so collisions, seen from above. Turn up the field and look for the preference.')),
 ('A Speed Limit', '''
Does it go on like that? Twice the field, twice the speed? No. At high fields the electrons gain so much energy that they set the atoms themselves vibrating. Every further push goes into heat. In silicon this is the end at about <strong>100 kilometres per second</strong>. [[canali1975]]

In a modern transistor, in which one volt lies across some twenty millionths of a millimetre, the electrons run nearly everywhere at the limit. If one wants to be faster, only shorter distances help. That is one reason why transistors have been shrinking for sixty years.

Gallium arsenide does something odd. Above a certain field its electrons become <strong>slower</strong> again, because they change into states in which they are heavier. In 1963 J. B. Gunn saw such crystals start to oscillate all by themselves, billions of times a second. [[gunn1963]] Such Gunn diodes sat for a long time in the radar guns of the police and in automatic doors.''', ('velocity', 'How fast can they go?', 'Drift speed against field for three materials. How long does an electron need to cross a transistor?')),
 ('Spreading Out', '''
There is a second way to move charge, quite without a voltage. If there are many electrons on the left and few on the right, more will wander by chance from left to right than back. It is like a drop of ink in water. This is called <strong>diffusion</strong>.

Drift and diffusion have the same cause: the confusion of collisions. In 1905 Einstein showed, for grains in water, that the two are firmly linked. [[einstein1905]] Whatever moves easily also spreads easily. For electrons at room temperature the ratio is 26 millivolts. This little number will turn up again and again in this series: it is the <strong>heat energy</strong> of an electron, expressed as a voltage.

In a diode and in a bipolar transistor, it is diffusion that carries the current. In a field-effect transistor it is mostly drift.''', None),
 ('A Cloud with a Lifespan', '''
In 1949 J. R. Haynes and William Shockley did an experiment that shows everything at once. They injected a short puff of holes at one end of a germanium rod, applied a voltage along it and watched further along with a needle to see what arrived. [[haynes1951]]

The puff arrived late: that gives the <strong>drift</strong>. It had become wider: that gives the <strong>diffusion</strong>. And it had become smaller, because on the way holes had met electrons and vanished. This is called <strong>recombination</strong>.

In very pure silicon a hole can live for a thousandth of a second and more, which is an eternity. In dirty silicon it is a billion times shorter. Usually the end comes at a <strong>flaw</strong>, which holds on to an electron until a hole comes by. [[shockley1952]] For a solar cell one wants long lives, so that the charges reach the contacts. For a fast switch one wants short ones and even adds gold or shoots at the crystal with electrons.''', ('pulse', 'A puff of holes.', 'The puff starts on the left. What does the needle on the right see? Move time on.')),
 ('Pushed Aside', '''
How do we know that holes are real? In 1879 Edwin Hall, a student, sent a current through a strip of gold leaf and held a magnet to it. The magnet pushes the moving charges to the <strong>side</strong>. There they pile up, and a small voltage appears across the strip. [[hall1879]]

The trick is in the sign. Electrons running to the left and positive charges running to the right are the same current. But the magnet pushes both to the <strong>same</strong> side. So the voltage across shows which of them is running. In p-type silicon it is really positive charge.

And because the voltage is larger the fewer carriers there are, one can count them this way. To this day the <strong>Hall effect</strong> is the first thing one measures in a new semiconductor.

Turned round, it measures magnets. Such sensors are the compass in your telephone, they notice when a laptop is closed, and they tell an electric motor which way it is pointing.''', ('hall', 'The voltage across.', 'Current runs along the strip, the magnet comes from the front. What voltage appears between top and bottom?')),
 ('Four Verbs', '''
Drift, diffuse, recombine and be generated: there is nothing else that charges do in a semiconductor. All the devices in this series are arrangements of these four verbs. In a solar cell light <strong>generates</strong> pairs, they <strong>diffuse</strong> to the junction, there they <strong>drift</strong> across. In an LED they are pushed together so that they <strong>recombine</strong>. A computer program that keeps account of the four, cell by cell, predicts a transistor before it has been built.

One thing is still missing: a place where the material changes. For that we take a piece of n-type and a piece of p-type silicon and put them together.''', None)]
problems = [
 ('A walk in a wire', 'In a copper wire of 1 mm² flows 1 ampere. Copper has 8.5 × 10²⁸ free electrons per cubic metre. How fast do they drift?', 'v = I/(nqA) = 1/(8.5 × 10²⁸ × 1.6 × 10⁻¹⁹ × 10⁻⁶) = 7 × 10⁻⁵ m/s, or 0.07 mm per second: 26 cm an hour.'),
 ('In silicon', 'The mobility is 1,400 cm²/Vs and the field 100 V/cm. How fast do the electrons drift?', '1,400 × 100 = 140,000 cm/s = 1.4 km/s.'),
 ('At the limit', 'An electron runs at 10⁷ cm/s through a channel of 20 nm. How long does it take?', '2 × 10⁻⁶ cm/10⁷ cm/s = 2 × 10⁻¹³ s, a fifth of a picosecond.'),
 ('How quickly does it spread?', 'By Einstein’s relation D = μ × 0.026 V. What is D for electrons in silicon? How wide (√(2Dt)) is a cloud after one microsecond?', 'D = 36 cm²/s. √(2 × 36 × 10⁻⁶) = 0.0085 cm = 85 µm.'),
 ('Far enough?', 'A hole (D = 12 cm²/s) lives 100 µs. How far does it get on average (√(Dτ))? Is that enough for a solar cell 170 µm thick?', '√(12 × 10⁻⁴) = 0.035 cm = 350 µm. Yes, twice as far as needed.'),
 ('Counting with a magnet', 'A strip 0.1 mm thick with 10²² electrons per cubic metre carries 1 mA in a field of 0.1 tesla. What is the Hall voltage IB/(nqt)?', '10⁻³ × 0.1/(10²² × 1.6 × 10⁻¹⁹ × 10⁻⁴) = 0.6 mV.')]
openq = [('Can electrons travel without collisions?', 'In very short channels and in graphene they already do. How to make a useful device from it is less clear.'), ('Do electrons flow like honey?', 'In extremely pure materials they push each other along like a viscous liquid. Vortices of electrons have been seen.'), ('How do charges move in plastics?', 'In organic semiconductors they hop from molecule to molecule. What makes this faster is only partly understood.')]
tryit = [('Look for the preference.', 'In Figure 3, compare no field and the strongest field. From where on do you see the drift with the naked eye?'), ('Find the hump.', 'In Figure 4, look for the field at which gallium arsenide is fastest.'), ('Kill the cloud.', 'In Figure 5, shorten the life until nothing arrives at the needle.'), ('Tell holes from electrons.', 'In Figure 6, change the type and watch the sign of the voltage.')]
myths = [('Electrons run through the wire at the speed of light.', 'They creep. What is fast is the push.'), ('Current needs a voltage.', 'Differences in concentration are enough: that is diffusion.'), ('Twice the voltage always means twice the speed.', 'Above a certain field the speed no longer grows.'), ('Holes cannot be measured.', 'The Hall voltage has the opposite sign for them.')]
keys = ['Electrons rush about at random and drift only slightly in the direction of the field.', 'Mobility says how easily carriers follow a field. In silicon the speed saturates at about 100 km/s.', 'Differences in concentration drive diffusion. It is linked to the mobility by the 26 millivolts of heat energy.', 'Electrons and holes recombine, usually at flaws. Their lifetime decides whether a device works.', 'The Hall effect shows the sign and number of the carriers and is used in countless sensors.']
quiz_intro = 'Ten quick questions on moving charges.'
people = [
 ('Edwin Hall', '1855–1938<br>United States', 'The voltage across a current in a magnet (1879)', 'Discovered it as a student, because a statement in Maxwell’s textbook struck him as wrong.'),
 ('Paul Drude', '1863–1906<br>Germany', 'Electrons as a gas (1900)', 'Also introduced the letter c for the speed of light into the theory of light.'),
 ('William Shockley', '1910–1989<br>United States', 'Theory of junctions and recombination', 'Shared the Nobel Prize of 1956. Later spread racist claims about heredity that have been refuted.'),
 ('J. B. Gunn', '1928–2008<br>Great Britain and the United States', 'Crystals that oscillate by themselves (1963)', 'At first took the oscillations for noise in the equipment.')]
REFS = {
 'hall1879': ref('Hall, E. H.', 1879, 'On a new action of the magnet on electric currents', '<em>American Journal of Mathematics</em>, 2: 287–292.'),
 'drude1900': ref('Drude, P.', 1900, 'Zur Elektronentheorie der Metalle', '<em>Annalen der Physik</em>, 306: 566–613.'),
 'einstein1905': ref('Einstein, A.', 1905, 'Über die von der molekularkinetischen Theorie der Wärme geforderte Bewegung von in ruhenden Flüssigkeiten suspendierten Teilchen', '<em>Annalen der Physik</em>, 322: 549–560.'),
 'haynes1951': ref('Haynes, J. R. &amp; Shockley, W.', 1951, 'The mobility and life of injected holes and electrons in germanium', '<em>Physical Review</em>, 81: 835–843.'),
 'shockley1952': ref('Shockley, W. &amp; Read, W. T.', 1952, 'Statistics of the recombinations of holes and electrons', '<em>Physical Review</em>, 87: 835–842.'),
 'gunn1963': ref('Gunn, J. B.', 1963, 'Microwave oscillations of current in III–V semiconductors', '<em>Solid State Communications</em>, 1: 88–91.'),
 'canali1975': ref('Canali, C., Majni, G., Minder, R. &amp; Ottaviani, G.', 1975, 'Electron and hole drift velocity measurements in silicon and their empirical relation to electric field and temperature', '<em>IEEE Transactions on Electron Devices</em>, 22: 1045–1047.')}
glossary = [
 G('Diffusion current', 'A current that flows because charges spread from where there are many to where there are few, without any voltage.'),
 G('Carrier lifetime', 'The average time an extra electron or hole survives in a semiconductor before it recombines.'),
 G('Velocity saturation', 'The effect that carriers in a strong field drift no faster, because every further push goes into heat.')]
