title = 'A Molecule’s Whisper'
summary = 'Every molecule tints light in its own way, but so weakly that hardly a photon in ten million shows it. Rough silver makes this whisper millions of times louder, loud enough for a single molecule.'
stand = 'In 1974 three chemists wanted to roughen a piece of silver a little, so that more molecules would find room on it. The signal became a million times stronger. The room alone could not explain that.'
tags = ['plasmonics', 'Raman scattering', 'SERS', 'spectroscopy', 'hot spots']
glance = (
 'what Raman light is, why a hot spot counts twice, why few molecules do nearly all the work, and how one takes pictures of the inside of a molecule.',
 'Part 5. More on the scattering itself in <a href="raman-brillouin-and-two-photon-absorption.html">Raman, Brillouin and Two-Photon Absorption</a>.',
 'four interactive figures: the fingerprint of a substance, the fourth power, the lucky few and a tip that feels its way, plus six worked problems.')
sections = [
 ('A Signal Too Strong', '''
In 1928 C. V. Raman and K. S. Krishnan sent light through clear liquids and found in the scattered light colours that had not been in it before. [[raman1928]] A molecule is not rigid. Its atoms swing against each other as if they were joined by springs. Now and then a photon gives a little of its energy to such a swing and flies on, slightly redder. The difference tells how the molecule vibrates, and each substance has its own set of vibrations. A <strong>fingerprint</strong> made of light!

There was only one catch. Of ten million photons at most one does this. For a drop this is enough, for a thin layer of molecules on a surface it is not.

In 1974 Martin Fleischmann, Patrick Hendra and James McQuillan measured pyridine on a silver electrode in Southampton. To have more surface they roughened the silver. The signal was amazingly clear. [[fleischmann1974]] Three years later two groups calculated what that meant. David Jeanmaire and Richard Van Duyne in the United States, and Grant Albrecht and Alan Creighton in Great Britain: each molecule shone about a <strong>million</strong> times more strongly than in the liquid. [[jeanmaire1977]] [[albrecht1977]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a clear liquid to a picture of a molecule.', 'The points are in order but not to scale.')),
 ('Fingerprints of Light', '''
A Raman spectrum is a row of lines. One gives their position not in nanometres but as a <strong>shift</strong> from the laser, in wavenumbers (cm⁻¹). The shift belongs to the molecule and is the same whatever laser one uses. A ring of six carbon atoms breathes at just under 1,000. A bond between carbon and hydrogen vibrates at around 3,000, because hydrogen is light. In diamond the whole lattice vibrates at 1,332.

This is how customs officers recognise a drug through a plastic bag and museums a pigment without touching the painting. Water hardly disturbs, for it scatters weakly. That is a great advantage over infrared light, which water swallows.

If one chooses a bluer laser, the signal grows strongly, with the fourth power of the frequency. But then many substances begin to glow by themselves, and this <strong>fluorescence</strong> drowns everything. So one usually works in the red.''', ('lines', 'The fingerprint.', 'Choose a substance and a laser. Where do the lines lie, and which do not move?')),
 ('Why It Counts Twice', '''
What does the metal do? It acts as an antenna, and it does so <strong>twice</strong>. First it gathers the light of the laser and makes it stronger where the molecule sits. The molecule then scatters more. But a molecule is a poor transmitter. So the metal helps a second time: it takes up the new, slightly redder light and radiates it better. By the same law that makes it a good receiver, it is a good transmitter as well.

If the field is g times as strong, the light coming in is g² times as bright, and the light going out gains g² once more. Together that is <strong>g⁴</strong>. Out of a tenfold field comes a ten-thousandfold signal. Martin Moskovits, who recognised early on that it is a matter of plasmons on the rough metal, set this out in a large review. [[moskovits1985]]

For the laser and the shifted light to profit both, the resonance should lie <strong>between</strong> the two. On top of this comes a chemical part: a molecule bound to the metal can exchange charge with it. It usually contributes a factor of ten to a hundred, less than the field but enough to change the pattern of the lines.''', ('fourth', 'The fourth power.', 'Set the gap and the laser. How much does a molecule in the middle gain?')),
 ('The Lucky Few', '''
A fourth power is unjust. Where the field is twice as strong, the signal is sixteen times as strong. In 2008 Ying Fang, Nak-Hyun Seong and Dana Dlott measured how the signal is spread over a surface with silver balls. [[fang2008]] Of a million molecules the 63 best placed supplied <strong>a quarter</strong> of all the light. Most supplied almost nothing.

So the average says little. If one wants to know how good a surface is, one has to say whether one means the mean or the best place. Eric Le Ru and Pablo Etchegoin and colleagues cleared up this confusion in 2007. [[leru2007]] Enhancements of 10¹⁴ had been claimed. The reliable values for the best places are around 10⁹ to 10¹⁰, and 10⁷ to 10⁸ are already enough to see a single molecule.

It is also the reason why the method is hard to use for measuring <strong>amounts</strong>. A small shift of a few hot spots, and the signal is another one. A comparison among many laboratories in Europe has shown that with common rules it can still be done quite well. [[fornasaro2020]]''', ('share', 'Who does the work?', 'Molecules sit evenly on two balls. What share of the signal comes from the best places?')),
 ('One Single Molecule', '''
In 1997 two groups reported at almost the same time that they had seen the Raman light of <strong>single</strong> molecules. Shuming Nie and Steven Emory looked at single silver particles with a dye on them. [[nie1997]] Katrin Kneipp and colleagues thinned a solution until on average less than one molecule was in the focus. [[kneipp1997]]

How does one know that it is only one? The signal does not fade slowly but <strong>blinks</strong>. It is there, jumps, goes out all at once. A crowd murmurs evenly. A single voice stops when it falls silent. Later people mixed two kinds of a molecule that differ only in weight. In most cases one saw either the one or the other, seldom both.

What can one use it for? To find traces: pesticides on fruit, explosives, drugs, markers of illness in blood. In <a href="nanorod-arrays-for-sers.html">Nanorod Arrays for SERS</a> you can read how forests of silver rods tell viruses apart. The spectra are too similar for the eye, so programs learn to distinguish them.''', None),
 ('A Tip That Feels Its Way', '''
Instead of putting the molecule on rough metal, one can bring the metal to the molecule. In 2000 the group of Renato Zenobi in Zurich moved a sharp silver-coated tip over a sample. [[stockle2000]] Only below the tip is the light amplified. So one gets a picture whose sharpness depends on the <strong>tip</strong>, not on the wavelength.

In 2013 a group in Hefei took this to the extreme. In a vacuum and at very low temperature they moved a silver tip over a flat molecule on silver. The gap was so narrow and its colour so well matched that one could see the four lobes of a <strong>single molecule</strong>, with details below one nanometre. [[zhang2013]]

The reverse trick is also useful. Zhong-Qun Tian’s group in Xiamen covered gold balls with an extremely thin skin of glass and scattered them over a surface like dust. [[li2010]] Each ball is an antenna, and the skin makes sure that it does not react with the sample. So one can examine even silicon, or the peel of an orange.''', ('tip', 'How sharp is the picture?', 'Two kinds of molecules lie on a surface. Make the tip finer.')),
 ('What Light Tells Us', '''
What a plasmon can do has now become visible: it makes a small space bright, and what sits in it speaks up. But a Raman spectrum takes effort. Often one does not need to know <strong>what</strong> a molecule is, only <strong>whether</strong> it is there and how firmly it holds on. For that one only has to look at the colour of the metal itself. That is what the next part is about, and one of these devices you may have had in your hand already.''', None)]
problems = [
 ('Where is the line?', 'A laser with 785 nm meets benzene, whose ring vibrates at 992 cm⁻¹. At which wavelength does the line lie (1/λ in cm⁻¹ = 10⁷/λ in nm)?', '10⁷/785 = 12,739 cm⁻¹. Minus 992 gives 11,747 cm⁻¹, that is 851 nm.'),
 ('Blue against red', 'Raman light grows with the fourth power of the frequency. How much stronger is it with 532 nm than with 785 nm?', '(785/532)⁴ = 1.476⁴ = 4.7 times.'),
 ('The fourth power', 'In a hot spot the field of the laser is 80 times and that of the shifted light 60 times as strong. What is the enhancement?', '80² × 60² = 6,400 × 3,600 = 2.3 × 10⁷.'),
 ('Unjust', 'A hundredth of the molecules sits in places with an enhancement of 10⁸, the rest gets 10⁴. What share of the signal comes from the hundredth?', '0.01 × 10⁸ = 10⁶, the rest 0.99 × 10⁴ ≈ 10⁴. The hundredth supplies 99%.'),
 ('Photons from a molecule', 'A molecule in a hot spot gives 1,000 Raman photons a second, and 2% of them are detected. How long must one wait for 100 counts?', '1,000 × 0.02 = 20 a second. It takes 5 seconds.'),
 ('One or none', 'In the focus there are on average 0.1 molecules. How often is there exactly one, how often two (Poisson)?', 'P(1) = 0.1 × e<sup>−0.1</sup> = 9.0%. P(2) = 0.005 × 0.905 = 0.45%. So if one sees something, it is almost always just one.')]
openq = [('How can the signal be made reliable?', 'For use in clinics each chip would have to give the same signal. Hot spots of equal size over a large area are the greatest obstacle.'), ('How much is chemistry?', 'The part that comes from the exchange of charge between metal and molecule is hard to separate from the part of the field.'), ('Can programs read the spectra?', 'They can tell viruses or bacteria apart if they have learned from enough good samples. Whether they also do so with samples from other hospitals has to be tested each time.')]
tryit = [('Keep the shift.', 'In Figure 3, change the laser. Which axis stays the same?'), ('Look for the best laser.', 'In Figure 4, set a gap of 2 nanometres. At what colour is the gain greatest?'), ('Compare gaps.', 'In Figure 5, compare 20 and 2 nanometres. How many molecules supply half the light?'), ('Read the sample.', 'In Figure 6, how fine must the tip be for the two kinds to separate?')]
myths = [('Raman light is fluorescence.', 'In fluorescence a molecule absorbs a photon and later emits another. In Raman scattering this happens in one step, with any laser colour.'), ('The metal changes the light of the laser.', 'It only concentrates it. The new colours come from the molecule.'), ('A rough surface helps because more molecules fit on it.', 'That gives a factor of ten at best. The rest is the field.'), ('The stronger the signal, the more molecules there are.', 'A single molecule in the right place can outshine a million others.')]
keys = ['In Raman scattering light gives some energy to a vibration. The shift is a fingerprint of the substance.', 'It is extremely weak: at best one in ten million photons.', 'On rough silver or gold the metal helps twice, as receiver and transmitter. The gain grows with the fourth power of the field.', 'A few molecules in hot spots supply most of the signal. One can see single ones.', 'A metal tip makes a microscope of it that shows the inside of a molecule.']
quiz_intro = 'Ten quick questions on Raman light and hot spots.'
people = [
 ('C. V. Raman', '1888–1970<br>India', 'New colours in scattered light (1928)', 'Received the Nobel Prize in Physics in 1930, the first for a scientist from Asia.'),
 ('Martin Fleischmann', '1927–2012<br>Great Britain', 'Raman on silver (1974)', 'Became known to the public later through the disputed cold fusion.'),
 ('Richard Van Duyne', '1945–2019<br>United States', 'Recognised the enhancement (1977)', 'Devoted his life to it, from electrodes to sensors for glucose.'),
 ('Katrin Kneipp', 'Germany', 'Single molecules (1997)', 'Showed at the same time as Shuming Nie that one molecule is enough.')]
REFS = {
 'raman1928': ref('Raman, C. V. &amp; Krishnan, K. S.', 1928, 'A new type of secondary radiation', '<em>Nature</em>, 121: 501–502.'),
 'fleischmann1974': ref('Fleischmann, M., Hendra, P. J. &amp; McQuillan, A. J.', 1974, 'Raman spectra of pyridine adsorbed at a silver electrode', '<em>Chemical Physics Letters</em>, 26: 163–166.'),
 'jeanmaire1977': ref('Jeanmaire, D. L. &amp; Van Duyne, R. P.', 1977, 'Surface Raman spectroelectrochemistry: Part I. Heterocyclic, aromatic, and aliphatic amines adsorbed on the anodized silver electrode', '<em>Journal of Electroanalytical Chemistry</em>, 84: 1–20.'),
 'albrecht1977': ref('Albrecht, M. G. &amp; Creighton, J. A.', 1977, 'Anomalously intense Raman spectra of pyridine at a silver electrode', '<em>Journal of the American Chemical Society</em>, 99: 5215–5217.'),
 'moskovits1985': ref('Moskovits, M.', 1985, 'Surface-enhanced spectroscopy', '<em>Reviews of Modern Physics</em>, 57: 783–826.'),
 'nie1997': ref('Nie, S. &amp; Emory, S. R.', 1997, 'Probing single molecules and single nanoparticles by surface-enhanced Raman scattering', '<em>Science</em>, 275: 1102–1106.'),
 'kneipp1997': ref('Kneipp, K. et al.', 1997, 'Single molecule detection using surface-enhanced Raman scattering (SERS)', '<em>Physical Review Letters</em>, 78: 1667–1670.'),
 'stockle2000': ref('Stöckle, R. M., Suh, Y. D., Deckert, V. &amp; Zenobi, R.', 2000, 'Nanoscale chemical analysis by tip-enhanced Raman spectroscopy', '<em>Chemical Physics Letters</em>, 318: 131–136.'),
 'leru2007': ref('Le Ru, E. C., Blackie, E., Meyer, M. &amp; Etchegoin, P. G.', 2007, 'Surface enhanced Raman scattering enhancement factors: a comprehensive study', '<em>Journal of Physical Chemistry C</em>, 111: 13794–13803.'),
 'fang2008': ref('Fang, Y., Seong, N.-H. &amp; Dlott, D. D.', 2008, 'Measurement of the distribution of site enhancements in surface-enhanced Raman scattering', '<em>Science</em>, 321: 388–392.'),
 'li2010': ref('Li, J. F. et al.', 2010, 'Shell-isolated nanoparticle-enhanced Raman spectroscopy', '<em>Nature</em>, 464: 392–395.'),
 'zhang2013': ref('Zhang, R. et al.', 2013, 'Chemical mapping of a single molecule by plasmon-enhanced Raman scattering', '<em>Nature</em>, 498: 82–86.'),
 'fornasaro2020': ref('Fornasaro, S. et al.', 2020, 'Surface enhanced Raman spectroscopy for quantitative analysis: results of a large-scale European multi-instrument interlaboratory study', '<em>Analytical Chemistry</em>, 92: 4053–4064.')}
glossary = [
 G('Tip-enhanced Raman spectroscopy', 'Raman scattering amplified under a sharp metal tip, which is moved over a sample to take pictures far below the wavelength.', 'TERS', 'tip-enhanced Raman scattering')]
