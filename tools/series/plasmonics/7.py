title = 'Weighing with Light'
summary = 'A thin gold film notices when a single layer of molecules settles on it. This is how drug makers watch proteins meet, and gold particles draw the line on a pregnancy test.'
stand = 'The red line on a test strip is made of gold. Billions of tiny balls have gathered there, because the molecule they were looking for held them fast.'
tags = ['plasmonics', 'biosensors', 'surface plasmon resonance', 'medicine', 'optics']
glance = (
 'how a plasmon feels what lies on the metal, how one reads speed and strength of a bond, how a test strip works and why a small particle feels only what is close.',
 'Parts 1 and 4. Helpful: <a href="light-along-a-surface.html">the prism experiment</a>.',
 'four interactive figures: a shifting dip, a binding curve, a test strip and a comparison of film and particle, plus six worked problems.')
sections = [
 ('A Line of Gold', '''
You put a drop on a strip of paper, wait a few minutes and see one red line or two. Millions of people know this from a pregnancy test, and since 2020 almost everyone knows it from a test for the coronavirus. The red is the red of Part 1: <strong>gold balls</strong>, usually about 40 nanometres in size.

In 1980 Johan Leuvering and colleagues in the Netherlands described how metal particles carrying antibodies can make a hormone visible. [[leuvering1980]] An <strong>antibody</strong> is a protein that grips one certain molecule and no other. So the gold gets hands that know what they are looking for.

Gold can do more than show a colour. A flat film of it can feel how much sits on it, to less than a millionth of a gram on a whole square centimetre, and it can do so <strong>while</strong> it is happening. For this it needs no dye and no label. It uses the wave that crawls along its surface.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a gas on silver to a single protein.', 'The points are in order but not to scale.')),
 ('A Dip That Moves', '''
Recall the prism of Part 4. Light falls through glass on to a gold film. At one angle it vanishes, because there it keeps step with the surface plasmon on the far side. The reflected light shows a sharp <strong>dip</strong>.

The step of the plasmon depends on what lies on the gold. Its field reaches one or two hundred nanometres into the water. If proteins settle there, they push water aside. Protein has a slightly higher refractive index than water, the plasmon becomes a little slower, and the dip moves to a <strong>larger angle</strong>.

In 1983 Bo Liedberg, Claes Nylander and Ingemar Lundström in Linköping used this to detect a gas and to see antibodies bind. [[liedberg1983]] Later the scale was calibrated with radioactive proteins: a tenth of a degree corresponds to about one <strong>nanogram per square millimetre</strong>. [[stenberg1991]] Good devices see a thousandth of that. Averaged over the surface that is far less than a layer of atoms.''', ('shift', 'The dip feels a layer.', 'Let a layer of protein grow on the gold. How far does the dip move? Then change the water itself.')),
 ('Watching Molecules Meet', '''
The great strength lies in <strong>time</strong>. One fixes one partner on the gold and lets the other flow past in water. Second by second the dip shows how much has settled. After a while one switches to pure water and watches how it lets go.

Two numbers follow from the curve. The first tells how fast the partners find each other, the second how long they stay together. Their ratio is the <strong>dissociation constant</strong> K<sub>D</sub>, the concentration at which half the places are taken. A small K<sub>D</sub> means a firm bond.

Two medicines can have the same K<sub>D</sub> and yet behave differently. One comes quickly and leaves quickly. The other comes slowly but stays for hours, and works for as long. In a mixture standing still one would not see this. The first commercial instrument came from Sweden in 1990, and today hardly a drug based on antibodies is developed without such curves. Jiří Homola has described the wide field of these sensors. [[homola2008]]''', ('bind', 'Arriving and leaving.', 'Let the molecules flow in and then only water. How do the two rates shape the curve?')),
 ('How a Test Strip Works', '''
A test strip is a small laboratory of paper. The drop dissolves gold balls that carry antibodies, and the paper sucks everything along. On the way the balls catch the molecule they seek. Then comes the <strong>test line</strong>, where more antibodies are fixed that grip the same molecule at another place. A ball gets caught only if the molecule sits between the two, like the filling in a sandwich. Thousands upon thousands of balls gather, and the line becomes red.

A second line farther on catches <strong>every</strong> gold ball. If it does not appear, the strip has not worked and the result does not count.

Curiously, there can be too much of a good thing. If the sample is flooded with the molecule, it occupies the gold and the line <strong>separately</strong>. No sandwich forms, and the line grows pale. This is called the hook effect. It is rare, but doctors know it, and diluting the sample brings the line back.''', ('strip', 'The line on the paper.', 'Raise the amount of the molecule from almost nothing to very much. When is the line reddest?')),
 ('Film or Particle?', '''
Single particles can also be sensors. If a molecule settles on them, their colour shifts. Amanda Haes and Richard Van Duyne showed this in 2002 with small silver triangles on glass. [[haes2002]] For the same change of the whole liquid, a particle reacts much more weakly than a film. At first that seems a disadvantage.

But what matters is <strong>where</strong> the field sits. On the film it reaches more than a hundred nanometres into the water. A protein is five nanometres in size and fills only a small part of it. On a particle the field ends after some ten nanometres. There the protein fills a large part, and the water farther away disturbs less. Both come out with similar limits. [[anker2008]]

And a particle is <strong>small</strong>. On a square millimetre of film a million proteins are nothing. On a single gold rod one protein is noticeable. In 2012 Peter Zijlstra, Pedro Paulo and Michel Orrit in Leiden saw how single proteins settled on one gold rod, step by step. [[zijlstra2012]]''', ('local', 'How far does the sensor feel?', 'Let a layer grow on a film and on a small ball. Which one is satisfied first?')),
 ('What a Sensor Cannot Do', '''
A plasmon does not know <strong>what</strong> has settled. It only feels that something is there. Blood contains tens of thousands of proteins, and many like to stick to gold. All the knowledge lies in the layer on top: antibodies that catch the right thing, and a coating to which nothing else sticks. Whoever builds a good sensor spends more time on this layer than on the optics.

Temperature disturbs as well. One degree changes the index of water as much as a thin layer of protein does. So a second, empty channel always runs alongside and is subtracted. How low one can get at all has been calculated by Marek Piliarik and Jiří Homola: in the end the <strong>noise of the light</strong> itself decides. [[piliarik2009]]

Until now light has been the messenger. In the next part it does the work. The metal gathers it like an antenna, lets a molecule shine, or gets hot.''', None)]
problems = [
 ('A layer in degrees', 'A tenth of a degree corresponds to 1 ng/mm². A dense layer of a protein weighs 2 ng/mm². How far does the dip move?', '2 × 0.1° = 0.2°.'),
 ('How many molecules?', 'The protein weighs 150,000 g/mol. How many molecules lie on a square millimetre at 2 ng?', '2 × 10⁻⁹ g / 150,000 g/mol × 6.02 × 10²³ = 8 × 10⁹, eight billion.'),
 ('How firm is the bond?', 'Two partners join with k<sub>on</sub> = 10⁵ per molar and second and part with k<sub>off</sub> = 10⁻³ per second. What is K<sub>D</sub>?', '10⁻³/10⁵ = 10⁻⁸ M, or 10 nanomolar.'),
 ('How long does it stay?', 'How long does half of it take to let go at k<sub>off</sub> = 10⁻³ per second?', 'ln 2/10⁻³ = 693 s, about 12 minutes.'),
 ('How full?', 'The concentration is three times K<sub>D</sub>. What share of the places is occupied in the end?', 'c/(c + K<sub>D</sub>) = 3/4 = 75%.'),
 ('Gold in a line', 'A line of 1 mm × 4 mm holds 10⁹ gold balls of 40 nm. How much of the area do their shadows cover?', 'π × (20 nm)² = 1,257 nm². Times 10⁹ gives 1.26 mm² of 4 mm², almost a third. That is why one sees it so well.')]
openq = [('Can one measure in whole blood?', 'Coatings that nothing sticks to are improving, but after hours in blood every surface gets covered.'), ('One molecule at a time, but quickly?', 'A single particle feels single proteins, but at low concentration it waits a long time until one comes by. Thousands of particles watched at once help.'), ('Can a phone read it?', 'Cameras already read test strips. More accurate sensors still need steady temperature and good light.')]
tryit = [('Compare two changes.', 'In Figure 3, a protein layer of 5 nanometres and a slightly saltier water. Which moves the dip farther?'), ('Same strength, different speed.', 'In Figure 4, set both rates ten times higher. K<sub>D</sub> stays the same. What changes?'), ('Find the hook.', 'In Figure 5, how much of the molecule makes the line pale again?'), ('Think small.', 'In Figure 6, at what thickness has the ball reached half its reaction, and at what thickness the film?')]
myths = [('The line on the strip is a dye.', 'In most tests it is made of gold balls. Some use coloured plastic beads.'), ('A stronger line always means more of the molecule.', 'Up to a point. With far too much the line grows pale again.'), ('The sensor recognises the molecule.', 'It only feels that something has settled. The antibody does the recognising.'), ('No second line means a negative result.', 'If the control line is missing, the test has failed and says nothing.')]
keys = ['A surface plasmon feels the first one or two hundred nanometres above the metal. A layer of molecules moves the dip.', 'One sees binding in real time and without a label. From the curve follow speed and strength.', 'On a test strip antibodies hold gold balls in a sandwich. Their colour makes the line.', 'Particles feel only the nearest ten nanometres, and that suits molecules. One rod can feel single proteins.', 'The selectivity comes from the layer on top, not from the metal.']
quiz_intro = 'Ten quick questions on gold that feels.'
people = [
 ('Bo Liedberg', 'Sweden, Singapore', 'Plasmons as sensors (1983)', 'Did the first experiments as a young researcher in Linköping.'),
 ('Ingemar Lundström', 'Sweden', 'Sensors for gases and proteins', 'Led the laboratory in which the method was born.'),
 ('Jiří Homola', 'Czech Republic', 'Limits and uses of plasmon sensors', 'Wrote the reviews from which many learned the subject.'),
 ('Michel Orrit', 'France, Netherlands', 'Single molecules by light', 'Detected the fluorescence of a single molecule in 1990 and later single proteins on a gold rod.')]
REFS = {
 'leuvering1980': ref('Leuvering, J. H. W., Thal, P. J. H. M., van der Waart, M. &amp; Schuurs, A. H. W. M.', 1980, 'Sol particle immunoassay (SPIA)', '<em>Journal of Immunoassay</em>, 1: 77–91.'),
 'liedberg1983': ref('Liedberg, B., Nylander, C. &amp; Lundström, I.', 1983, 'Surface plasmon resonance for gas detection and biosensing', '<em>Sensors and Actuators</em>, 4: 299–304.'),
 'stenberg1991': ref('Stenberg, E., Persson, B., Roos, H. &amp; Urbaniczky, C.', 1991, 'Quantitative determination of surface concentration of protein with surface plasmon resonance using radiolabeled proteins', '<em>Journal of Colloid and Interface Science</em>, 143: 513–526.'),
 'haes2002': ref('Haes, A. J. &amp; Van Duyne, R. P.', 2002, 'A nanoscale optical biosensor: sensitivity and selectivity of an approach based on the localized surface plasmon resonance spectroscopy of triangular silver nanoparticles', '<em>Journal of the American Chemical Society</em>, 124: 10596–10604.'),
 'homola2008': ref('Homola, J.', 2008, 'Surface plasmon resonance sensors for detection of chemical and biological species', '<em>Chemical Reviews</em>, 108: 462–493.'),
 'anker2008': ref('Anker, J. N. et al.', 2008, 'Biosensing with plasmonic nanosensors', '<em>Nature Materials</em>, 7: 442–453.'),
 'piliarik2009': ref('Piliarik, M. &amp; Homola, J.', 2009, 'Surface plasmon resonance (SPR) sensors: approaching their limits?', '<em>Optics Express</em>, 17: 16505–16517.'),
 'zijlstra2012': ref('Zijlstra, P., Paulo, P. M. R. &amp; Orrit, M.', 2012, 'Optical detection of single non-absorbing molecules using the surface plasmon resonance of a gold nanorod', '<em>Nature Nanotechnology</em>, 7: 379–382.')}
glossary = [
 G('Lateral flow test', 'A test on a paper strip through which a sample creeps. Coloured particles gather in a line if the molecule sought is present.', 'lateral flow tests', 'test strip', 'test strips'),
 G('Hook effect', 'The fading of a test line when far too much of the molecule sought is present.')]
