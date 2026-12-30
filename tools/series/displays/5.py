title = 'Crystals That Flow'
summary = 'A substance that melts twice, a sheet that lets light vibrate in only one direction, and a twisted layer of molecules that a few volts can untwist: the physics behind every LCD.'
stand = 'In 1888 the Austrian botanist Friedrich Reinitzer heated a compound made from carrots. At 145.5 °C it melted into a cloudy liquid. At 178.5 °C the cloud suddenly cleared. It seemed to have two melting points, and nobody knew why.'
tags = ['displays', 'liquid crystals', 'polarisation', 'LCD', 'optics']
glance = (
 'what a liquid crystal is, how a polariser works, why some materials split light into two speeds, how a twisted layer guides light, and how a few volts switch it.',
 'Part 1.',
 'four interactive figures: two polarisers, the colours of a crystal between them, a twisted cell that guides light, and the voltage that switches it, plus six worked problems.')
sections = [
 ('Two Melting Points', '''
Friedrich Reinitzer was studying cholesterol in plants. In 1888 he noticed that one of its compounds, cholesteryl benzoate, melted at 145.5 °C into a <strong>cloudy</strong> liquid, which only turned clear at 178.5 °C. In the cloudy range it also showed bright colours. He sent samples to the physicist Otto Lehmann in Karlsruhe, who had a microscope with a heated stage and polarising filters. [[reinitzer1888]]

Lehmann saw that the cloudy liquid flowed like a liquid, yet bent light like a crystal. He called it a <strong>flowing crystal</strong>, and later a liquid crystal. [[lehmann1889]] Today we know why. The molecules of such substances are long and stiff, like matchsticks. In the cloudy phase they are free to move about, but they still tend to point in the <strong>same direction</strong>. The most common such phase is called <strong>nematic</strong>, from the Greek word for thread.

For eighty years liquid crystals were a curiosity. Then, in the late 1960s, people realised that their direction could be changed with a small voltage, and that this direction decides what happens to light. Every LCD, from a calculator to a 98-inch TV, rests on that. To see how, we first need polarised light.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From carrot chemistry to the digital watch, 1808 to 1973.', 'The points are in order but not to scale.')),
 ('Light That Vibrates One Way', '''
Light is a wave of electric and magnetic fields that vibrate <strong>across</strong> the direction of travel. In sunlight or lamplight the direction of vibration changes randomly from moment to moment. Light in which it stays fixed is called <strong>polarised</strong>.

In 1808 Étienne-Louis Malus looked through a crystal of calcite at sunlight reflected from the windows of the Luxembourg Palace in Paris and found that reflected light is partly polarised. He also found the rule for two polarising filters: the light that gets through the second falls as the <strong>square of the cosine</strong> of the angle between them. [[malus1809]] At 90 degrees, crossed, almost nothing passes.

Cheap polarisers came from Edwin Land, who as a student in 1929 lined up tiny crystals in a plastic sheet. His later sheets of stretched plastic soaked in iodine, sold under the name Polaroid, are still the type used on every LCD. [[land1951]] Each LCD has two of them, one on each side of the liquid crystal. One consequence is that an LCD can never use more than half of the light from its lamp: the first polariser throws away the other half.''', ('malus', 'Two polarisers.', 'Turn the second filter and watch how much light gets through.')),
 ('A Crystal with Two Speeds', '''
In a material whose molecules all point one way, light that vibrates along the molecules travels at a different speed from light that vibrates across them. The material has two refractive indices. This is called <strong>birefringence</strong>, and the difference Δ<em>n</em> is large in liquid crystals, about 0.1 to 0.2. [[yang2014]]

Now put a thin layer of such a material between crossed polarisers, with its molecules at 45 degrees to both. The light entering it splits into two parts that travel at different speeds. When they leave, one has fallen behind the other. Their sum then vibrates in a new direction, and some of it passes the second polariser. How much depends on the delay, called the <strong>retardation</strong>, which equals the thickness times Δ<em>n</em>, compared with the wavelength.

Different wavelengths are delayed by different fractions of a wave, so different colours get through. That is why thin films of birefringent material glow with bright colours between polarisers, and why Reinitzer saw colours in his melt. Geologists identify minerals by these colours. For a display, the colour is a nuisance, and the thickness of the layer has to be controlled to a fraction of a micrometre.''', ('biref', 'Colours from a delay.', 'Change the retardation of a birefringent layer between crossed polarisers.')),
 ('Twisting Light', '''
The first liquid-crystal display, built by George Heilmeier and his team at RCA in 1968, worked differently. A voltage made the liquid churn and scatter light, so that silver digits appeared on a dark background. It used a lot of current and did not last long. [[heilmeier1968]]

The answer came from Switzerland. In 1970 Martin Schadt and Wolfgang Helfrich at the drug company Hoffmann-La Roche filled a thin gap between two plates whose surfaces had been rubbed in directions <strong>at right angles</strong>. The molecules lie along the rubbing at each plate and turn through a quarter of a circle in between, like a spiral staircase. [[schadt1971]] James Fergason in the United States patented the same idea a little later. In 1911 Charles Mauguin had already found that such a twisted layer, if it is thick enough, <strong>guides</strong> the polarisation of light along its twist. [[mauguin1911]]

So between crossed polarisers, a twisted cell lets light through: it is bright. Put a few volts across it and the molecules, which are slightly charged at their ends, turn to stand along the field. The twist is gone, the light is no longer rotated, and the second polariser blocks it: the cell goes dark. In 1975 Colin Gooch and Harry Tarry worked out that the bright state is best when the retardation equals √3/2 of the wavelength. [[gooch1975]] This <strong>twisted nematic</strong> cell needs only microwatts.''', ('twist', 'A twisted cell between crossed polarisers.', 'Change the retardation of the cell and watch how well it guides each colour.')),
 ('A Few Volts', '''
The molecules do not move at once. Below a certain <strong>threshold voltage</strong> nothing happens at all, because the rubbed surfaces hold them in place. Vsevolod Fréedericksz in Leningrad studied this in the late 1920s and found that the threshold depends only on the stiffness of the liquid and on how strongly the molecules respond to the field, not on the thickness of the layer. [[freedericksz1933]] For typical mixtures it is about one volt.

Above the threshold the molecules tilt more and more, and the light falls off over a volt or two. This gentle slope is what makes grey levels possible: any voltage between the two ends gives a shade between bright and dark.

The last missing piece was a liquid that stayed nematic at room temperature and did not break down. In 1973 George Gray at the University of Hull, funded by the British Ministry of Defence, made the <strong>cyanobiphenyls</strong>, stable compounds that are still the basis of many mixtures. [[gray1973]] That same year Sharp sold the first pocket calculator with an LCD and Seiko the first watch with twisted nematic digits. [[kawamoto2002]] A watch battery could run them for years.''', ('volts', 'The threshold.', 'Choose a liquid crystal and change the voltage across the cell.')),
 ('What Comes Next', '''
A calculator has a few dozen segments, each with its own wire. A TV picture has millions of pixels, and they cannot all have their own wire. The obvious solution, a grid of rows and columns, runs into a hard mathematical limit, and liquid crystals are too slow and too gentle to get around it on their own.

The way out was to give every pixel its own tiny switch, a transistor made of a film of silicon only a fraction of a micrometre thick. Building millions of them on a sheet of glass was the great manufacturing feat of the 1990s. It is the subject of <a href="the-active-matrix.html">Part 6</a>.''', None)]
problems = [
 ('Malus’s law', 'Unpolarised light passes a polariser, then a second one at 60° to it. What fraction of the original light gets through?', 'The first passes half. The second passes cos² 60° = 0.25 of that. Total 0.5 × 0.25 = 12.5%.'),
 ('Three polarisers', 'Two crossed polarisers pass nothing. What passes if a third is put between them at 45°?', '0.5 × cos² 45° × cos² 45° = 0.5 × 0.5 × 0.5 = 12.5%. Adding a filter lets light through.'),
 ('Retardation', 'A liquid-crystal layer is 5 µm thick with Δn = 0.1. What is its retardation, and how many wavelengths of 550 nm light is that?', '5000 nm × 0.1 = 500 nm, or 500/550 = 0.91 of a wavelength.'),
 ('The Gooch–Tarry minimum', 'For the best bright state, a 90° twisted cell needs dΔn = (√3/2)λ. How thick must a cell with Δn = 0.12 be for λ = 550 nm?', 'dΔn = 0.866 × 550 = 476 nm, so d = 476/0.12 = 3970 nm, about 4.0 µm.'),
 ('Threshold voltage', 'The twisted cell’s threshold is V = π√(K/(ε₀Δε)) with K = 6.3 × 10⁻¹² N, Δε = 11.5 and ε₀ = 8.85 × 10⁻¹² F/m. Work it out.', 'K/(ε₀Δε) = 6.3 × 10⁻¹²/(1.02 × 10⁻¹⁰) = 0.0619 V², so V = π × 0.249 = 0.78 V.'),
 ('Half the light', 'An LCD lamp gives 1000 units of unpolarised light. At most how much can reach the viewer through two ideal polarisers in the bright state?', '500 units: the first polariser removes the half that vibrates the wrong way. Real polarisers pass about 42 to 45% in all.')]
openq = [('Faster liquid crystals?', 'A pixel needs a few milliseconds to switch. New modes and materials, including blue-phase liquid crystals, promise less than a millisecond.'), ('Displays without polarisers?', 'Removing the polarisers would double the light, but most ideas for doing so give poor contrast.'), ('Liquid crystals in living things?', 'Cell membranes, DNA in sperm heads and some biological fibres form liquid-crystal phases. Their role in biology is an active field.')]
tryit = [('Turn your sunglasses.', 'Look at a calculator, a petrol pump display or a laptop through polarising sunglasses and turn your head. The screen goes dark at one angle.'), ('Colours from tape.', 'Put clear sticky tape in several layers on glass, place it between a phone screen and polarising sunglasses, and turn them. The tape shows colours, like the figure.'), ('Find the glare.', 'Look at light reflected from a wet road through polarising sunglasses and tilt your head. Malus’s discovery of 1808 makes the glare vanish.'), ('Feel the threshold.', 'An old calculator in a cold room responds slowly: liquid crystals become sluggish when cold.')]
myths = [('Liquid crystals give off light.', 'They only turn the direction of polarisation. The light comes from a lamp behind or from the room.'), ('An LCD pixel is either on or off.', 'Any voltage between the threshold and full switching gives a shade of grey.'), ('Liquid crystals are a solid.', 'They flow like a liquid but keep the molecules pointing one way.'), ('Polarisers only darken things.', 'They select one direction of vibration. A third polariser between two crossed ones can let light through.')]
keys = ['Liquid crystals flow, but their rod-like molecules point in one direction.', 'Two crossed polarisers block light, following Malus’s cos² law.', 'Birefringence delays one direction of vibration, so it can turn the polarisation and make colours.', 'A twisted nematic cell guides polarisation through 90 degrees, so it is bright between crossed polarisers.', 'A few volts above a threshold of about one volt untwist the molecules and darken the cell.']
quiz_intro = 'Ten quick questions on liquid crystals.'
people = [
 ('Friedrich Reinitzer', '1857–1927<br>Austria', 'Two melting points (1888)', 'Discovered the first liquid crystal in a plant compound.'),
 ('Otto Lehmann', '1855–1922<br>Germany', 'Flowing crystals (1889)', 'Showed that the cloudy liquid bends light like a crystal.'),
 ('Étienne-Louis Malus', '1775–1812<br>France', 'Polarisation by reflection (1808)', 'Found the cos² law for two polarisers.'),
 ('George Heilmeier', '1936–2014<br>USA', 'The first LCD (1968)', 'Built liquid-crystal displays at RCA using dynamic scattering.'),
 ('Martin Schadt and Wolfgang Helfrich', 'born 1938 and 1932<br>Switzerland', 'Twisted nematic cell (1970)', 'Invented the cell used in watches, calculators and early laptops.'),
 ('George Gray', '1926–2013<br>England', 'Cyanobiphenyls (1973)', 'Made stable room-temperature liquid crystals.')]
REFS = {
 'reinitzer1888': ref('Reinitzer, F.', 1888, 'Beiträge zur Kenntniss des Cholesterins', '<em>Monatshefte für Chemie</em>, 9: 421–441.'),
 'lehmann1889': ref('Lehmann, O.', 1889, 'Über fliessende Krystalle', '<em>Zeitschrift für physikalische Chemie</em>, 4: 462–472.'),
 'malus1809': ref('Malus, É. L.', 1809, 'Sur une propriété de la lumière réfléchie', '<em>Mémoires de physique et de chimie de la Société d’Arcueil</em>, 2: 143–158.'),
 'land1951': ref('Land, E. H.', 1951, 'Some aspects of the development of sheet polarizers', '<em>Journal of the Optical Society of America</em>, 41: 957–963.'),
 'yang2014': ref('Yang, D.-K. &amp; Wu, S.-T.', 2014, 'Fundamentals of Liquid Crystal Devices', '2nd edition. Wiley, Chichester.'),
 'heilmeier1968': ref('Heilmeier, G. H., Zanoni, L. A. &amp; Barton, L. A.', 1968, 'Dynamic scattering: a new electrooptic effect in certain classes of nematic liquid crystals', '<em>Proceedings of the IEEE</em>, 56: 1162–1171.'),
 'schadt1971': ref('Schadt, M. &amp; Helfrich, W.', 1971, 'Voltage-dependent optical activity of a twisted nematic liquid crystal', '<em>Applied Physics Letters</em>, 18: 127–128.'),
 'mauguin1911': ref('Mauguin, C.', 1911, 'Sur les cristaux liquides de Lehmann', '<em>Bulletin de la Société française de minéralogie</em>, 34: 71–117.'),
 'gooch1975': ref('Gooch, C. H. &amp; Tarry, H. A.', 1975, 'The optical properties of twisted nematic liquid crystal structures with twist angles ≤90 degrees', '<em>Journal of Physics D: Applied Physics</em>, 8: 1575–1584.'),
 'freedericksz1933': ref('Fréedericksz, V. &amp; Zolina, V.', 1933, 'Forces causing the orientation of an anisotropic liquid', '<em>Transactions of the Faraday Society</em>, 29: 919–930.'),
 'gray1973': ref('Gray, G. W., Harrison, K. J. &amp; Nash, J. A.', 1973, 'New family of nematic liquid crystals for displays', '<em>Electronics Letters</em>, 9: 130–131.'),
 'kawamoto2002': ref('Kawamoto, H.', 2002, 'The history of liquid-crystal displays', '<em>Proceedings of the IEEE</em>, 90: 460–500.')}
glossary = [
 G('Nematic phase', 'A liquid-crystal phase in which the molecules move freely like a liquid but tend to point in the same direction.', 'nematic'),
 G('Twisted nematic cell', 'A liquid-crystal cell in which the molecules turn through 90 degrees from one plate to the other, guiding the polarisation of light until a voltage untwists them.', 'twisted nematic', 'TN cell', 'TN'),
 G('Fréedericksz transition', 'The sudden start of reorientation of liquid-crystal molecules when the voltage across a cell exceeds a threshold.', 'threshold voltage')]
