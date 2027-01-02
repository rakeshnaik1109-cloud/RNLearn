title = 'Why Milk Is White'
summary = 'Milk is made of water, fat and protein, and none of them is white. What happens to light among millions of tiny droplets explains milk, clouds, snow and why we cannot see through our own skin.'
stand = 'Put a drop of milk into a glass of water and hold it against the window: it looks orange. Look at it from the side: it looks blue. Nobody has added any dye.'
tags = ['biophotonics', 'optics', 'scattering', 'light', 'tissue']
glance = (
 'why clear things become white when they are finely divided, how the size of a particle decides the colour, why light in the body goes mostly forwards, and why a trace of ink turns snow grey.',
 'None. This is the start of a new series.',
 'four interactive figures: photons that lose their way, a droplet of any size, a glass of cloudy water and a trace of ink, plus six worked problems.')
sections = [
 ('White Without Dye', '''
Milk consists of water, droplets of fat and tiny balls of protein. Water is clear. Melted butter is clear and yellowish. So where does the white come from?

It is the same with snow, which is made of clear ice, with sugar, made of clear crystals, and with foam, made of clear soap water and air. Whenever a clear thing is divided into <strong>many small pieces</strong>, it turns white. At each surface light changes its direction a little. After a few dozen surfaces it has forgotten where it came from, and it comes out somewhere, in all colours alike. That is what we call white.

This change of direction is called <strong>scattering</strong>. It is also the reason why we cannot look into ourselves. Our cells are almost as clear as glass, but there are very many of them, full of grains, threads and little bags.

This series is about light in living things: how it gets through, what it can tell us on the way, and what it can do there. At the end a blind person finds a cup on a table. But it starts with a glass of milk.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the blue of the sky to a computer that throws dice.', 'The points are in order but not to scale.')),
 ('A Drunkard with a Sense of Direction', '''
Two numbers describe scattering. The first is the <strong>free path</strong>: how far light flies on average before it hits something. In skin this is between a twentieth and a tenth of a millimetre.

The second says <strong>how strongly</strong> it is deflected. One might think that after each hit light flies off anywhere. It does not. Cells are larger than the wavelength, and at large things light is hardly bent. On average it keeps about 90 per cent of its direction. This number is called <strong>g</strong>, and it comes, oddly enough, from research on dust between the stars. [[henyey1941]]

With g = 0.9 it takes about ten hits until the direction is forgotten. So what counts for thick tissue is the free path divided by (1 − g): about a third of a millimetre in skin, and about one millimetre in the brain, for deep red light. [[jacques2013]] Beyond this distance light <strong>wanders</strong> instead of flying.

The figure really throws the dice, in three dimensions. It is the same method that researchers use, only with fewer particles. [[wang1995]]''', ('walk', 'Photons that lose their way.', 'Change the number of hits and the sense of direction.')),
 ('Blue from the Side, Orange Straight Through', '''
How strongly a droplet scatters depends on its <strong>size</strong> compared with the wavelength.

Is it much smaller, then blue light is scattered far more than red: at half the wavelength sixteen times as much. This is the rule that Lord Rayleigh found in 1871, and it makes the sky blue. Is the droplet larger than the wavelength, then all colours are scattered about equally, and the cloud is white. In between it gets complicated, and the full calculation for a ball was done by Gustav Mie in 1908.

In milk there are both. The protein balls are about 0.15 micrometres across, the droplets of fat ten times as large. That is why <strong>skimmed</strong> milk, without fat, has a bluish tint.

So colour says something about size. That is useful: the nuclei of cells swell when a tumour develops, and the light they throw back changes a little. Devices that read this exist, but so far mostly in research.''', ('size', 'A droplet of any size.', 'Change the diameter and watch the two glasses.')),
 ('The Word Behind the Glass', '''
Now pour milk into water, drop by drop. With five drops you can still read a word behind the glass, but it looks pale. With twenty it is gone.

The strange thing is that the glass has hardly become darker. Most of the light still gets through. What is lost is only the light that flew <strong>straight on</strong>, and it alone carries the picture. It fades with a harsh rule: each further centimetre takes away the same share. The wandering light, on the other hand, fades slowly, roughly as one divided by the thickness.

So with tissue one must always ask two different questions. How much <strong>light</strong> arrives? And how much of the <strong>picture</strong>? Through a hand there is enough light to see it in a dark room. Of the picture nothing is left.

Almost all methods of this series are an answer to this: some catch the few that flew straight, some work with the wanderers, and some bring the light inside.''', ('milk', 'Add milk, drop by drop.', 'Light and picture disappear at different speeds.')),
 ('A Trace of Ink', '''
Fresh snow throws back more than 90 per cent of the light. Yet a few grains of soot in a million make it visibly grey. Why so few?

Because light in snow is thrown to and fro <strong>hundreds of times</strong> before it finds the way out. At each hit there is a small chance of being swallowed, and hundreds of small chances add up. If at each step only one per cent is lost, a thick layer throws back not 99 but about 76 per cent.

Scattering therefore acts like a <strong>magnifying glass for absorption</strong>. It is annoying if one wants a picture. But it is a gift if one wants to know what is in there: even a little blood colours the whole skin. Anyone who blushes demonstrates it.

Which substances swallow light in the body, and which colours they leave over, is the subject of <a href="what-swallows-the-light.html">Part 2</a>.''', ('ink', 'How white is white?', 'Add a little that swallows light.')),
 ('What We Take Along', '''
Light in tissue is hit a hundred times per centimetre and more. It keeps its direction for about ten hits and then wanders. The picture is lost long before the light is.

This is a walk governed by chance, like that of a drunkard or of a molecule in water (see <a href="fluctuations-random-walks-and-noise.html">Fluctuations, Random Walks and Noise</a>). Someone who wanders needs a hundred steps to get ten steps away. That is why light in the body travels many times the direct distance, and we will see in <a href="a-banana-through-the-head.html">Part 3</a> that one can even measure this with a clock.

More on waves and particles of light is in <a href="light-as-a-wave.html">Light as a Wave</a>, and the medical picture as a whole in <a href="light-through-tissue.html">Light Through Tissue</a>.''', None)]
problems = [
 ('Straight through', 'Light is hit 100 times per centimetre. What share gets through 1 mm of tissue without a hit?', '10 hits on average: e^−10 = 0.005%.'),
 ('Forgetting', 'How many hits does it take to forget the direction for g = 0.9 and for g = 0.95?', '1/(1 − g): about 10 and about 20.'),
 ('Wandering', 'The free path is 0.1 mm and g = 0.9. What distance counts for thick tissue?', '0.1 mm/(1 − 0.9) = 1 mm.'),
 ('Blue sky', 'How much more strongly do very small particles scatter light of 450 nm than of 650 nm?', '(650/450)⁴ = 4.4 times.'),
 ('Detour', 'Light wanders in steps of 1 mm. How long is its path until it is 1 cm away, and how long does it take (refractive index 1.4)?', 'About 10² = 100 steps, so 10 cm. 0.1 m × 1.4/(3 × 10⁸ m/s) = 0.47 billionths of a second.'),
 ('Snow', 'A layer of snow throws back 95% of the light, a dirty one 76%. How many times more light does the dirty one swallow?', '24% instead of 5%: almost five times as much. Therefore dirty snow melts faster.')]
openq = [('Can one read the size of cell nuclei from outside?', 'In the laboratory it works. In patients blood, water and the pressure of the probe disturb the measurement.'), ('What exactly scatters in a cell?', 'Nuclei, mitochondria, fibres and the boundary of the cell all contribute. Who contributes how much depends on the tissue and is still being sorted out.'), ('Are we calculating correctly?', 'The dice game treats light as particles. In fibres that lie in order, as in muscle and tooth, light goes more easily along one direction, and simple models fail.')]
tryit = [('The glass of milk.', 'Water, a torch and a few drops of milk. Look from the side and straight through. Which colours do you see?'), ('Paper window.', 'Put a drop of oil on paper. The spot becomes see-through. Why? The oil fills the gaps between the fibres.'), ('Crush an ice cube.', 'Clear ice becomes white when crushed. Pour water over it, and it gets clearer again.'), ('Hand on the lamp.', 'Hold your hand on a torch in the dark. Can you see a bone? If you think so, try it with a pencil behind your finger.')]
myths = [('White things contain white dye.', 'Milk, snow, foam and hair without pigment are white only because of scattering.'), ('Light cannot get through the body.', 'It gets through several centimetres. What is lost is the picture.'), ('Scattered light flies off in all directions.', 'In tissue it flies on almost straight, hit after hit.'), ('What scatters also swallows.', 'These are two different things. Milk scatters strongly and hardly swallows anything.')]
keys = ['Clear things turn white when they are finely divided.', 'In tissue light is hit more than a hundred times per centimetre, but keeps 90% of its direction each time.', 'Small particles scatter blue, large ones all colours.', 'The picture disappears exponentially, the light only slowly.', 'Scattering magnifies every trace of absorption.']
quiz_intro = 'Ten quick questions on scattering.'
people = [
 ('John Tyndall', '1820–1893<br>Ireland and England', 'Blue light from fine mist (1869)', 'Produced a piece of sky in a glass tube.'),
 ('Lord Rayleigh', '1842–1919<br>England', 'Why the sky is blue (1871)', 'Found the rule with the fourth power.'),
 ('Gustav Mie', '1868–1957<br>Germany', 'Light and a ball of any size (1908)', 'Wanted to explain the colours of gold in water. The calculation is still in use every day.'),
 ('Jesse Greenstein', '1909–2002<br>United States', 'Dust between the stars (1941, with Louis Henyey)', 'The formula for dust clouds now describes skin and brain.')]
REFS = {
 'henyey1941': ref('Henyey, L. G. &amp; Greenstein, J. L.', 1941, 'Diffuse radiation in the Galaxy', '<em>Astrophysical Journal</em>, 93: 70–83.'),
 'jacques2013': ref('Jacques, S. L.', 2013, 'Optical properties of biological tissues: a review', '<em>Physics in Medicine and Biology</em>, 58: R37–R61.'),
 'wang1995': ref('Wang, L., Jacques, S. L. &amp; Zheng, L.', 1995, 'MCML: Monte Carlo modeling of light transport in multi-layered tissues', '<em>Computer Methods and Programs in Biomedicine</em>, 47: 131–146.')}
glossary = [
 G('Anisotropy factor', 'A number, called g, that says how much of its direction light keeps on average when it is scattered: 0 means none, 1 means all. In tissue it is about 0.9.'),
 G('Reduced scattering', 'The effective strength of scattering once the forward preference is taken into account: the number of hits per centimetre times (1 − g).', 'reduced scattering coefficient'),
 G('Biophotonics', 'The science of light and living things: observing, measuring, moving and treating them with light.')]
