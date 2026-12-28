title = 'A Rainbow with Gaps'
summary = 'Sunlight spread into a rainbow shows hundreds of dark lines. They are the signatures of the elements, and with them people learned what the Sun is made of without ever going there.'
stand = 'In 1835 a philosopher wrote that people would never learn what the stars are made of. Twenty-five years later two friends in Heidelberg did so with a burner and a cigar box.'
tags = ['spectroscopy', 'light', 'atoms', 'astronomy', 'chemistry']
glance = (
 'where the dark lines in sunlight come from, how to recognise an element by its light, and how an element was found on the Sun before it was found on Earth.',
 'None. This series starts from the beginning. For the inside of the atom see <a href="atoms-and-their-spectra.html">Atoms and Their Spectra</a>.',
 'four interactive figures: coloured flames, a cloud before a lamp, the lines of the Sun and a sample to identify, plus six worked problems.')
sections = [
 ('A Question Never to Be Answered', '''
The French philosopher Auguste Comte chose an example in 1835 of something people would never know: what the stars are made of. One can see them but not touch them. It seemed a safe choice.

He did not know that the answer had already been drawn. In 1802 William Hyde Wollaston in London had looked at daylight through a prism and noticed a few <strong>dark lines</strong> in the rainbow. [[wollaston1802]] He took them for the borders between colours. A few years later the glassmaker Joseph Fraunhofer in Bavaria wanted to measure his glass more accurately and needed fixed marks in the spectrum. He found hundreds of dark lines, always at the same places, and gave the strongest the letters that are still used today.

Fraunhofer noticed something else. The double line he had called <strong>D</strong>, in the yellow, lay exactly where a lamp flame has two <strong>bright</strong> lines. He wrote it down and could not explain it. <strong>Spectroscopy</strong> begins with this coincidence. It is the art of splitting light and reading in it what it has met on its way.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a slit in a shutter to an element from the Sun.', 'The points are in order but not to scale.')),
 ('Every Element Has Its Own Colours', '''
Sprinkle table salt into a gas flame, and it glows yellow. Lithium turns it crimson, potassium violet, copper green. Fireworks live on it. But the eye is easily deceived. The violet of potassium disappears if there is a trace of sodium in it, and there is sodium in every speck of dust.

Robert Bunsen in Heidelberg wanted to tell elements apart in this way and looked through coloured glass. His friend Gustav Kirchhoff suggested a <strong>prism</strong> instead. They built a device from a cigar box, two old telescope tubes and a prism. Now the colours of the flame were laid out side by side as sharp <strong>lines</strong>, and no two elements had the same ones. [[kirchhoff1860]]

Why lines? In an atom an electron can only have certain energies, like steps on a ladder. If it falls down a step, it gives off exactly the difference as light. The ladder is different in every element. Kirchhoff and Bunsen knew nothing of that. They only saw that the pattern was reliable, and that was enough.''', ('flame', 'Colours in the flame.', 'Choose an element. What does the eye see, and what does the prism show?')),
 ('Dark Instead of Bright', '''
Now Kirchhoff tried something. He sent sunlight through a flame with sodium and expected the bright yellow lines of the flame to fill the dark D lines. With weak sunlight they did. With strong sunlight the lines became <strong>darker</strong> than before!

A cold gas takes out of the light exactly the colours that it gives off when it is hot. An electron can climb the same steps that it can fall down. The atom does send the light out again, but to all sides, so that little of it is left in the direction of the beam.

What one sees depends on a <strong>comparison</strong>. If what stands behind is hotter than the gas, the lines are dark. If the gas is hotter, they are bright. If both are equally hot, they vanish. So the Sun must have a hot, dense inside and a cooler shell of gas in front of it, and in that gas there is sodium. Comte’s question was answered.''', ('cloud', 'A cloud before a lamp.', 'Change the temperature of the lamp and of the gas. When do dark lines turn into bright ones?')),
 ('What the Sun Is Made Of', '''
Within a few years iron, calcium, magnesium and hydrogen had been found in the Sun, simply by laying the lines of a laboratory flame beside those of sunlight. Iron alone matches more than sixty.

Some lines do not come from the Sun at all. The broad ones that Fraunhofer had called A and B grow stronger when the Sun is low. They come from <strong>oxygen</strong> in our own air. Light tells about everything it has passed through.

One thing one must be careful with: strong lines do not mean that there is much of an element. The calcium lines are the strongest in visible sunlight, yet the Sun consists mostly of hydrogen. At 5,800 degrees most hydrogen atoms sit on the lowest step and cannot swallow visible light. Cecilia Payne showed this in 1925 in a doctoral thesis, and she was at first not believed. More on it in <a href="starlight-spectra-and-the-hr-diagram.html">Starlight: Spectra and the HR Diagram</a>.''', ('sun', 'The lines of the Sun.', 'Lay the lines of an element beside those of sunlight. Which ones match?')),
 ('An Element from the Sky', '''
Spectroscopy soon found things no one had looked for. In the residue of mineral water from Dürkheim Bunsen saw two <strong>blue</strong> lines that belonged to no known element. He had 44 tonnes of water boiled down to win a few grams and called it caesium, after the Latin word for sky blue. A year later rubidium followed with lines in the deepest red.

In 1868 Jules Janssen watched a solar eclipse in India and saw a yellow line in the glow at the Sun’s edge. Norman Lockyer saw it too, a few weeks later in England without an eclipse. It lay near the sodium lines but not on them. Lockyer suspected a new element and named it after the Sun: <strong>helium</strong>. For a long time many smiled at that. Then in 1895 William Ramsay heated a uranium mineral in London, and out came a gas with precisely this line. [[ramsay1895]]

An element had been discovered at a distance of 150 million kilometres, 27 years before anyone held it in a flask.''', None),
 ('A Sample to Identify', '''
This is still how it is done. In a steelworks a spark jumps on to the hot metal, and a spectrometer says within seconds how much chromium and nickel are in it. On Mars a rover fires a laser at rocks from several metres away and reads the flash. Someone who wants to know whether a lamp contains mercury needs only a compact disc as a grating.

The principle is always the same: compare a pattern with known patterns. It only becomes harder when many are mixed. Then faint lines hide beneath strong ones, and one has to ask not only what fits but also what is <strong>missing</strong>. If the strongest line of an element is not there, the element is not there either, however well the others may fit.

Try it yourself. For this one needs lines that are sharp enough to be told apart. How one makes them sharp is the subject of the next part.''', ('unknown', 'What is in it?', 'Switch on the elements that you think are in the sample until the two bands match.'))]
problems = [
 ('Energy of a line', 'The yellow sodium line has 589 nm. How large is the step, with E = 1,240 eV nm/λ?', '1,240/589 = 2.11 eV.'),
 ('How far apart?', 'The two D lines lie at 589.0 and 589.6 nm. How large is the difference in energy?', '2.1053 − 2.1031 = 0.0021 eV, about a thousandth of the step.'),
 ('Helium or sodium?', 'Lockyer’s line lay at 587.6 nm. By what percentage does it differ from the sodium line at 589.0 nm?', '1.4/589 = 0.24%. To see this the prism had to be good.'),
 ('A mineral water', 'From 44 tonnes of water came about 7 grams of a caesium salt. What share is that?', '7 g/44,000,000 g = 1.6 × 10⁻⁷, or 0.16 parts per million.'),
 ('Dark or bright', 'A gas of 5,000 K stands in front of a lamp of 3,000 K. How do its lines look?', 'Bright, because the gas is hotter than what is behind it. In front of the Sun with 5,800 K they would be dark.'),
 ('The low Sun', 'At noon light crosses one thickness of air, with the Sun at 10° above the horizon about 5.6. An oxygen line lets 80% through at noon. How much does it let through in the evening?', '0.8<sup>5.6</sup> = 0.29. The line has become much darker.')]
openq = [('What are the diffuse bands?', 'In starlight that has crossed dust and gas there are hundreds of broad dark bands. Up to now only a few of them could be assigned, to charged buckyballs. The rest has been a riddle for a hundred years.'), ('How much oxygen is in the Sun?', 'Newer readings of the lines give less than older ones, and then the models of its inside do not fit the sound waves in it. The dispute is not settled.'), ('Are all lines known?', 'For heavy elements, such as those formed when neutron stars merge, many lines have still not been measured in the laboratory.')]
tryit = [('Look at a lamp.', 'Hold a compact disc so that a fluorescent lamp is reflected in it at a slant. You will see separate colours instead of a full rainbow.'), ('Make the lines vanish.', 'In Figure 4, set lamp and gas to the same temperature.'), ('Find the intruder.', 'In Figure 5, look for lines that do not come from the Sun.'), ('Solve three samples.', 'In Figure 6, start with the strongest line each time and check afterwards what is missing.')]
myths = [('The dark lines are gaps in the light of the Sun’s core.', 'They arise only in the outer layer of gas.'), ('Strong lines mean much of an element.', 'It depends just as much on temperature and on the atom itself.'), ('A gas loses its colour when it cools.', 'It then swallows the same colours that it gives off when hot.'), ('Helium was discovered in balloons.', 'It was discovered in sunlight, 27 years before it was found on Earth.')]
keys = ['Every element gives off and swallows light only at certain colours. This pattern is its signature.', 'Hot gas before a dark background shows bright lines, cool gas before a hot lamp shows dark ones.', 'The dark lines in sunlight come from the Sun’s outer gas, some from our own air.', 'Caesium, rubidium and helium were discovered by their lines.', 'The strength of a line depends on amount and temperature.']
quiz_intro = 'Ten quick questions on lines.'
people = [
 ('Joseph von Fraunhofer', '1787–1826<br>Germany', 'Mapped the dark lines', 'An orphan and glazier’s apprentice who made the best glass in the world.'),
 ('Gustav Kirchhoff', '1824–1887<br>Germany', 'Explained them (1859)', 'Also found the laws of electric circuits as a student.'),
 ('Robert Bunsen', '1811–1899<br>Germany', 'Caesium and rubidium', 'Shaped the burner that gave a flame of almost no colour.'),
 ('Cecilia Payne-Gaposchkin', '1900–1979<br>Great Britain, United States', 'What stars are really made of (1925)', 'Showed that hydrogen is by far the most common element.')]
REFS = {
 'wollaston1802': ref('Wollaston, W. H.', 1802, 'A method of examining refractive and dispersive powers, by prismatic reflection', '<em>Philosophical Transactions of the Royal Society</em>, 92: 365–380.'),
 'kirchhoff1860': ref('Kirchhoff, G. &amp; Bunsen, R.', 1860, 'Chemische Analyse durch Spectralbeobachtungen', '<em>Annalen der Physik und Chemie</em>, 110: 161–189.'),
 'ramsay1895': ref('Ramsay, W.', 1895, 'On a gas showing the spectrum of helium, the reputed cause of D₃, one of the lines in the coronal spectrum: preliminary note', '<em>Proceedings of the Royal Society of London</em>, 58: 65–67.')}
glossary = [
 G('Spectroscopy', 'The splitting of light or other signals into their parts in order to learn about the matter they come from.', 'spectroscopic'),
 G('Emission line', 'A bright line in a spectrum, given off by atoms or molecules that lose a certain amount of energy.', 'emission lines'),
 G('Flame test', 'Recognising an element by the colour it gives to a flame.', 'flame tests')]
