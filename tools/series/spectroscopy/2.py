title = 'How to Split Light'
summary = 'A prism spreads light, a grating with thousands of grooves does it better, and a narrow slit keeps the lines sharp. Why a spectrometer always has to choose between sharpness and brightness.'
stand = 'In the 1880s a professor in Baltimore ruled lines on metal with a diamond, up to 1,700 in a millimetre, for days and nights in a cellar where no one was allowed to walk. No one in the world could split light better.'
tags = ['spectroscopy', 'optics', 'gratings', 'instruments', 'light']
glance = (
 'how prism and grating separate colours, what the number of grooves decides, why a slit costs light, and how to fit a very long spectrum on a small chip.',
 'Part 1. More on interference in <a href="interference-of-light.html">Interference of Light</a>.',
 'four interactive figures: prism against grating, two close lines, a slit and a folded rainbow, plus six worked problems.')
sections = [
 ('A Cellar in Baltimore', '''
Henry Rowland had a problem with a screw. He wanted to scratch thousands of parallel lines into a mirror, each at exactly the same distance from the next. The diamond that did the scratching was moved on by a <strong>screw</strong>, and no screw in the world was even enough. So he invented a way to grind one, and built a machine round it that ran for days in the vault below the university. The heat of a human body would have been enough to spoil the work.

The result, from 1882 on, was <strong>gratings</strong> with more than 100,000 lines. [[rowland1882]] He ruled them on hollow mirrors, so that they needed no lens. With them he drew a map of the solar spectrum that was as long as a room, and sold his gratings at cost to laboratories all over the world. Whoever had one could see lines that no one had seen before.

What makes such a scratched mirror better than a prism? And how does one know how sharp a spectrum can become? Three questions decide it: how far the colours are <strong>spread</strong>, how <strong>narrow</strong> each one is, and how much <strong>light</strong> is left.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a bird’s feather to a folded spectrum.', 'The points are in order but not to scale.')),
 ('Two Ways to Spread Colours', '''
A <strong>prism</strong> uses the fact that glass slows blue light more than red. Entering and leaving at a slant, blue is bent more. The spread depends on the glass, and it is uneven: the blue end is stretched, the red end is squeezed together.

A <strong>grating</strong> uses interference. Light strikes many grooves, and each sends out a small wave. They add up only in directions in which the path from groove to groove differs by a whole wavelength, or by two, or three. This number is called the <strong>order</strong>. Red has the longer wave and therefore needs the larger angle. The spread is almost even and grows, the closer the grooves lie. You know it from the back of a compact disc.

James Gregory saw colours of this kind in a bird’s feather in the 17th century, and Fraunhofer built the first real gratings from wire. Today almost all spectrometers use gratings. Their grooves are shaped like small stairs, so that most of the light goes into the desired order. Prisms are still used where every photon counts and little spread is enough.''', ('spread', 'Prism or grating?', 'Compare how far each spreads the colours. What do glass and grooves decide?')),
 ('How Sharp Can a Line Be?', '''
Spreading alone does not help. A picture that is only enlarged does not become sharper. Two colours are separated when their bright stripes are <strong>narrower</strong> than the distance between them.

In a grating the number of grooves decides this. With two grooves the sum of the waves fades slowly when one leaves the right angle. With ten thousand a tiny deviation is enough, and somewhere in the row there is a partner that cancels each wave. The rule is wonderfully simple. The <strong>resolving power</strong>, the wavelength divided by the smallest difference one can tell, equals the number of grooves lit times the order.

For the two yellow sodium lines one needs about 1,000. In 1931 Harold Urey looked for heavy hydrogen, whose red line lies only 0.18 nanometres beside the ordinary one. For that he needed several thousand and a good grating 6.4 metres away from the plate. The faint second line was there. [[urey1932]] It was the discovery of <strong>deuterium</strong>.''', ('resolve', 'Two lines or one?', 'Light more and more grooves. When do the two lines separate?')),
 ('The Slit and Its Price', '''
A spectrum is a row of pictures of the <strong>entrance slit</strong>, one for each colour. If the slit is wide, the pictures overlap and the lines become broad. So one makes it narrow. But then little light gets in, and the spectrum drowns in noise.

One cannot have both, and this is the central conflict of every spectrometer. Whoever looks at a bright laser takes a narrow slit. Whoever measures a faint galaxy opens it and accepts blurred lines. Below a certain width nothing more is gained, because the slit itself then spreads the light by diffraction.

Ways out are clever but expensive: larger gratings, or a fibre bundle that cuts a round star image into slices and lays them one above the other. The design most often found in laboratories comes from Marianus Czerny and Francis Turner, who in 1930 placed two hollow mirrors so that one corrects the errors of the other. [[czerny1930]]''', ('slit', 'Sharp or bright.', 'Open and close the slit. At what width would you measure this lamp?')),
 ('A Folded Rainbow', '''
Suppose you want to see the whole visible range at a resolving power of 100,000. Then the spectrum has more than 60,000 different colours next to each other, and no camera chip is that wide.

The solution is called an <strong>echelle</strong>, French for ladder. George Harrison worked it out in 1949. [[harrison1949]] One takes a coarse grating with few but steep steps and uses very high orders, say the hundredth. There the spread is enormous, but many orders lie on top of each other: red of the 90th and green of the 110th in the same place. A second grating or a prism then pulls them apart <strong>crosswise</strong>. On the chip the rainbow appears in rows one below the other, like the lines on a page.

Almost all instruments that search for planets of other stars work like this. We shall meet them again in Part 10.''', ('fold', 'A rainbow in rows.', 'Change the grating and look at how the spectrum is laid out on the chip.')),
 ('From Eye to Pixel', '''
At first the <strong>eye</strong> was the detector. Then came the photographic plate, which can collect light for hours and see ultraviolet. Then tubes that turn single photons into a pulse of current, one colour after another. Today a <strong>camera chip</strong> records the whole spectrum at once.

A chip sets its own limit. A line needs at least two pixels, otherwise it cannot be told from its neighbour. And every spectrometer has to be <strong>calibrated</strong>, because a pixel does not know its colour. For this one records a lamp whose lines are known, usually neon, argon or mercury, exactly as Bunsen would have done.

A spectrometer thus measures how much light there is at each colour. Until now we have only asked <strong>which</strong> colours. The next part asks <strong>how much</strong>, and from that it becomes the most used measurement in chemistry.''', None)]
problems = [
 ('Angle of a grating', 'A grating has 600 grooves per millimetre. At what angle does light of 589 nm leave in the first order?', 'The spacing is 1,667 nm. sin θ = 589/1,667 = 0.353, θ = 20.7°.'),
 ('Sodium', 'Which resolving power do the two lines at 589.0 and 589.6 nm need, and how many grooves are enough in the first order?', '589.3/0.6 = 982. So about 1,000 grooves.'),
 ('Heavy hydrogen', 'The red lines of the two kinds of hydrogen differ by 0.18 nm at 656 nm. What resolving power is needed?', '656/0.18 = 3,650.'),
 ('Slit and line', 'A spectrometer spreads light by 2 nm per millimetre. How wide may the slit be if lines 0.1 nm apart are to stay separate?', '0.1/2 = 0.05 mm, that is 50 µm.'),
 ('Orders on top of each other', 'In the 100th order there is light of 500 nm. Which wavelengths of the 99th and 101st order lie in the same place?', '100 × 500/99 = 505.1 nm and 100 × 500/101 = 495.0 nm.'),
 ('How many pixels?', 'From 400 to 800 nm with a resolving power of 100,000 and two pixels per step: how many pixels does it take?', 'The number of steps is 100,000 × ln(800/400) = 69,000. Two pixels each make 139,000.')]
openq = [('Can a spectrometer be as small as a grain of salt?', 'Tiny filters or coils of glass on a chip let a computer work out the spectrum. For simple tasks it already works, but noise makes it difficult.'), ('Can one do without a grating?', 'Detectors made of superconductors feel the energy of each single photon. They are still coarse and need extreme cold.'), ('How stable can an instrument be?', 'To find a second Earth lines would have to stay in place to within a few atoms on the chip, for years.')]
tryit = [('Compare glass.', 'In Figure 3, switch between crown and flint glass. Which one spreads blue more?'), ('Find the threshold.', 'In Figure 4, how many grooves separate the sodium lines in the first order, and how many in the third?'), ('Balance it.', 'In Figure 5, look for the slit at which you can just still count all the lines.'), ('Read the rows.', 'In Figure 6, find the same colour in two neighbouring rows.')]
myths = [('More enlargement gives more detail.', 'Only narrower lines do. A blurred spectrum remains blurred when enlarged.'), ('A prism spreads all colours evenly.', 'It stretches the blue and squeezes the red.'), ('The narrower the slit, the better.', 'Below a certain width one only loses light.'), ('A camera knows the colours of its pixels.', 'One has to show it a lamp with known lines first.')]
keys = ['Prisms spread by refraction, gratings by interference. Gratings spread more and more evenly.', 'The resolving power equals the number of grooves lit times the order.', 'The slit decides between sharp and bright.', 'An echelle folds a very long spectrum into rows.', 'Known lines of a lamp calibrate every spectrometer.']
quiz_intro = 'Ten quick questions on splitting light.'
people = [
 ('Henry Rowland', '1848–1901<br>United States', 'Curved gratings (1882)', 'Built the machine that gave the world its best spectra.'),
 ('Harold Urey', '1893–1981<br>United States', 'Heavy hydrogen (1931)', 'Won the Nobel Prize in Chemistry for it in 1934.'),
 ('Marianus Czerny', '1896–1985<br>Germany', 'Two mirrors, one spectrometer (1930)', 'Worked above all on infrared light.'),
 ('George Harrison', '1898–1979<br>United States', 'The echelle (1949)', 'Controlled the ruling of gratings with light itself.')]
REFS = {
 'rowland1882': ref('Rowland, H. A.', 1882, 'Preliminary notice of the results accomplished in the manufacture and theory of gratings for optical purposes', '<em>Philosophical Magazine</em>, 13: 469–474.'),
 'czerny1930': ref('Czerny, M. &amp; Turner, A. F.', 1930, 'Über den Astigmatismus bei Spiegelspektrometern', '<em>Zeitschrift für Physik</em>, 61: 792–797.'),
 'urey1932': ref('Urey, H. C., Brickwedde, F. G. &amp; Murphy, G. M.', 1932, 'A hydrogen isotope of mass 2', '<em>Physical Review</em>, 39: 164–165.'),
 'harrison1949': ref('Harrison, G. R.', 1949, 'The production of diffraction gratings: II. The design of echelle gratings and spectrographs', '<em>Journal of the Optical Society of America</em>, 39: 522–528.')}
glossary = [
 G('Spectrometer', 'An instrument that measures how much light, or how many particles, there is at each colour, energy or mass.', 'spectrometers', 'spectrograph', 'spectrographs'),
 G('Echelle grating', 'A coarse grating with steep steps, used in very high orders. A second element spreads the overlapping orders into rows.', 'echelle', 'echelle gratings')]
