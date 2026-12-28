title = 'Glow and Afterglow'
summary = 'Some molecules swallow light and give it back in another colour, a few billionths of a second later. The change of colour, the delay and what puts the glow out make them the finest probes we have.'
stand = 'Tonic water glows blue under a black light. In 1852 George Stokes needed a hundred pages to understand why, and he gave the thing a name after a mineral: fluorescence.'
tags = ['spectroscopy', 'fluorescence', 'molecules', 'biology', 'light']
glance = (
 'why the light comes back redder, how to time a glow of a few nanoseconds, how one recognises oil or algae by their glow, and how something that puts it out becomes a sensor.',
 'Parts 1 and 3. On seeing with glowing molecules see <a href="../series/seeing-the-very-small-series.html">Seeing the Very Small</a>.',
 'four interactive figures: a molecule that stretches, counted photons, a map of colours and a glow that is put out, plus six worked problems.')
sections = [
 ('A Glass of Tonic Water', '''
George Gabriel Stokes held a tube of quinine solution in a spectrum of sunlight. In red, yellow and green nothing happened. When he moved it past the violet end, where the eye saw only darkness, it suddenly shone <strong>sky blue</strong>. Invisible light went in, and visible light came out. [[stokes1852]]

He tried everything he could find: leaves, bark, horse chestnuts, glass coloured with uranium. The light that came back was always <strong>redder</strong> than what went in. For this he coined the word <strong>fluorescence</strong>, after the mineral fluorite.

This was something new. A coloured liquid only takes light away. A fluorescent one sends out light of its <strong>own</strong>, against a dark background. A single candle can be seen from far away at night, but no one notices if one of a thousand is missing. This makes fluorescence so sensitive that today one can watch single molecules.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From horse chestnuts to calcium in a living cell.', 'The points are in order but not to scale.')),
 ('Why It Comes Back Redder', '''
Light is swallowed in a moment too short for the atoms to move. The electron jumps, and only now do the atoms notice that the bonds have changed. They would like to stand a little <strong>further apart</strong>. The molecule begins to vibrate, hands this vibration to the water around it as heat, and settles into its new shape. This takes a millionth of a millionth of a second.

Then it waits. Only a few <strong>nanoseconds</strong> later the electron falls back, and again the atoms stand in the wrong place, this time for the ground state. Twice energy has gone into vibration. It is missing from the light that comes back, and less energy means redder light. This distance is called the <strong>Stokes shift</strong>.

Often the two spectra look like mirror images. On the way up one sees the steps of the upper state, on the way down those of the lower one. And since the molecule always settles first, it gives off the same colours whatever you light it with.''', ('shift', 'A molecule that stretches.', 'Shift the upper curve. What happens to the distance between the two colours?')),
 ('Timing a Glow', '''
A single molecule does not know how long it has already been waiting. In each nanosecond it has the same chance of shining. From this follows the same law as for radioactive decay: the glow of many falls by the same <strong>share</strong> in equal times. The time after which 37 per cent is left is called the <strong>lifetime</strong>, usually 1 to 10 nanoseconds.

How does one measure something that fast? One sends in very short flashes, many millions a second, so weak that hardly ever more than one photon comes back. For each photon one notes the <strong>delay</strong> since the flash. After a million photons the histogram shows the curve.

The lifetime has a great advantage over brightness. It does not depend on how many molecules there are, how strong the lamp is, or whether the sample is cloudy. It tells only how the molecule <strong>feels</strong> in its surroundings: sour or not, near to metal, bound or free.''', ('decay', 'Photon by photon.', 'Collect photons and read off the lifetime. When does one notice that two kinds are present?')),
 ('A Map of Two Colours', '''
A normal spectrum has one axis. Fluorescence has two: with which colour one <strong>excites</strong> and which colour <strong>comes out</strong>. If one tries all combinations, one gets a landscape with peaks, and each substance has its own.

This is how olive oil is tested. Good oil contains chlorophyll, which glows deep red, and little of what arises on heating. In rivers one distinguishes the remains of leaves from waste water. From satellites one sees the red glow of <strong>chlorophyll</strong> in whole forests. Plants give back one or two per cent of the swallowed light when they cannot use it, and more or less when they suffer thirst.

Two faint diagonal stripes appear on every map. They are scattered light: the lamp itself and its weak partner that has left a vibration in the water. Whoever takes them for a substance has found nothing but water.''', ('scape', 'A landscape of colours.', 'Choose a sample and move the exciting light. Which peaks belong together?')),
 ('What Puts It Out', '''
Instead of shining, a molecule can also lose its energy otherwise. An <strong>oxygen</strong> molecule that bumps into it is enough. The more oxygen, the shorter and fainter the glow. Otto Stern and Max Volmer described this in 1919 by a simple straight line.

From a nuisance came a sensor. A dye in a drop of plastic shows without contact how much oxygen is in a pond, in a wine bottle or in a bag of salad. Other dyes change when they catch a <strong>calcium</strong> ion. Roger Tsien built such molecules in the 1980s. [[grynkiewicz1985]] Since then one can watch a nerve cell light up as it fires.

But one must be careful: a glow can become fainter in two ways. Either the partner bumps against the excited molecule and <strong>shortens</strong> its life. Or it has been sitting on it from the start and keeps it dark. Then the remaining ones shine as long as ever. Brightness alone cannot tell the two apart, the lifetime can.''', ('quench', 'Putting out the glow.', 'Add the partner. How can one tell bumping from sticking?')),
 ('The Long Afterglow', '''
Stars on a child’s ceiling glow for hours. How can this be, if molecules wait only nanoseconds? For organic dyes Aleksander Jabłoński drew a picture in 1933 with a <strong>third</strong> level beside the two others. [[jablonski1933]] Gilbert Lewis and Michael Kasha explained in 1944 what it is: a state in which two electron spins point in the same direction. [[lewis1944]]

From there the way down is almost forbidden, because one spin would have to turn over. The molecule sits in a trap and shines only after milliseconds or seconds. This is called <strong>phosphorescence</strong>. In the stars on the ceiling the traps are of another kind, faults in a crystal from which warmth slowly frees the electrons.

This trap also matters in the screen of your telephone. In organic light-emitting diodes three out of four excitations land there. Heavy atoms such as iridium help the spin to turn, and so this energy too becomes light. Spin is also the subject of the next part, but this time that of the <strong>nucleus</strong>.''', None)]
problems = [
 ('Lost energy', 'Quinine swallows at 350 nm and shines at 450 nm. What share of the energy becomes heat?', '1 − 350/450 = 0.22, or 22%.'),
 ('Half gone', 'A dye has a lifetime of 4 ns. After what time has the glow fallen to a half?', '4 × ln 2 = 2.8 ns.'),
 ('Yield', 'A molecule shines at a rate of 2 × 10⁸ per second and loses its energy otherwise at 0.5 × 10⁸ per second. What are yield and lifetime?', 'Yield 2/2.5 = 0.80, lifetime 1/(2.5 × 10⁸) = 4 ns.'),
 ('Flashes', 'A laser flashes 20 million times a second, and in 1% of cases a photon is counted. How long do 1 million photons take?', '200,000 per second, so 5 seconds.'),
 ('Oxygen', 'Without oxygen a dye lives 50 µs, in air 20 µs. How large is the ratio of brightness, if the oxygen only bumps?', '50/20 = 2.5. The glow is two and a half times as bright without oxygen.'),
 ('Phosphorescence', 'An afterglow has a lifetime of 2 s. How much is left after 10 s?', 'e⁻⁵ = 0.0067, less than one per cent.')]
openq = [('Why do dyes die?', 'After about a million photons most break. What exactly happens is known only for some, although it limits every microscope.'), ('Can one measure the health of forests from space?', 'The red glow is linked to growth, but clouds, viewing angle and kind of leaf interfere.'), ('How long can organic molecules glow?', 'Some now glow for hours at room temperature. How far this can be taken is open.')]
tryit = [('Set the shift to zero.', 'In Figure 3, look at what happens to both spectra.'), ('Count patiently.', 'In Figure 4, how many photons does it take to see two lifetimes?'), ('Find the water.', 'In Figure 5, look for the stripe that shifts with the exciting light.'), ('At home.', 'Shine a banknote tester on tonic water, a highlighter and a white shirt.')]
myths = [('Fluorescent things only reflect light especially well.', 'They swallow it and send out light of their own in another colour.'), ('Highlighters glow in the dark.', 'They need light that they can convert. Without it they are dark.'), ('A brighter lamp makes the glow last longer.', 'The lifetime stays the same.'), ('A fainter glow always means fewer molecules.', 'Something may also be putting it out.')]
keys = ['Molecules lose energy by vibrating before they shine. Therefore the light comes back redder.', 'The glow decays by equal shares. Its lifetime does not depend on the amount.', 'Every substance has its own map of exciting and emitted colour.', 'Bumping shortens the lifetime, sticking does not.', 'If the spin has to turn over, the glow lasts milliseconds to seconds.']
quiz_intro = 'Ten quick questions on glowing.'
people = [
 ('George Gabriel Stokes', '1819–1903<br>Ireland, Great Britain', 'Named fluorescence (1852)', 'His name is also found in the flow of honey.'),
 ('Aleksander Jabłoński', '1898–1980<br>Poland', 'A diagram with three levels (1933)', 'Also played the violin in the Warsaw opera.'),
 ('Gilbert Lewis', '1875–1946<br>United States', 'The triplet state (1944)', 'Also described the chemical bond as a shared pair of electrons.'),
 ('Roger Tsien', '1952–2016<br>United States', 'Dyes for calcium, colours for proteins', 'Shared the Nobel Prize in Chemistry in 2008.')]
REFS = {
 'stokes1852': ref('Stokes, G. G.', 1852, 'On the change of refrangibility of light', '<em>Philosophical Transactions of the Royal Society</em>, 142: 463–562.'),
 'jablonski1933': ref('Jabłoński, A.', 1933, 'Efficiency of anti-Stokes fluorescence in dyes', '<em>Nature</em>, 131: 839–840.'),
 'lewis1944': ref('Lewis, G. N. &amp; Kasha, M.', 1944, 'Phosphorescence and the triplet state', '<em>Journal of the American Chemical Society</em>, 66: 2100–2116.'),
 'grynkiewicz1985': ref('Grynkiewicz, G., Poenie, M. &amp; Tsien, R. Y.', 1985, 'A new generation of Ca²⁺ indicators with greatly improved fluorescence properties', '<em>Journal of Biological Chemistry</em>, 260: 3440–3450.')}
glossary = [
 G('Stokes shift', 'The distance between the colour a molecule swallows and the redder colour it gives off.', 'Stokes shifts'),
 G('Fluorescence lifetime', 'The time after which the glow of excited molecules has fallen to 37 per cent. Usually a few nanoseconds.', 'fluorescence lifetimes'),
 G('Fluorescence quenching', 'The weakening of a glow by other molecules, either by bumping into the excited molecule or by sticking to it beforehand.'),
 G('Phosphorescence', 'A long afterglow from a state in which an electron spin must turn over before light can be given off.', 'phosphorescent')]
