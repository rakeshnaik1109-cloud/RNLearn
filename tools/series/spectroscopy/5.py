title = 'Every Colour at Once'
summary = 'A moving mirror mixes all colours into one trembling signal, and a computer takes them apart again. Why this roundabout way is faster and more exact than a grating.'
stand = 'If you want to know which instruments play in an orchestra, you need not ask every musician to play alone. It is enough to listen carefully for a while.'
tags = ['spectroscopy', 'infrared', 'optics', 'fourier', 'instruments']
glance = (
 'how a moving mirror turns light into a signal, why a longer path separates finer lines, when it pays to measure everything at once, and how to get the air out of a spectrum.',
 'Parts 2 and 4. The mathematics is in <a href="fourier-transform-and-fft.html">The Fourier Transform and the FFT</a>.',
 'four interactive figures: the moving mirror, two close lines, a race between two instruments and a sample in ordinary air, plus six worked problems.')
sections = [
 ('A Whole Orchestra at Once', '''
Janine and Pierre Connes had a problem with Venus. In the 1960s they wanted to know what is in its atmosphere, and for this they needed its infrared light, very finely split. But a planet is faint. With a grating and a slit one would have had to look at one colour after another and would have lost almost all the light.

So they built something without a slit. A half-transparent mirror divides the light into two, two mirrors send it back, and one of them <strong>moves</strong>. On the detector everything arrives together, and the signal trembles in a wild way. It looks like noise, but all the colours are in it.

To read them one needs a computer. In 1965 a method was published that made this calculation a hundred times faster. [[cooley1965]] A year later the first spectra of Venus and Mars from this instrument appeared, finer than any before. [[connes1966]] Today the same principle stands in nearly every chemical laboratory.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Michelson’s ear for light to the satellite.', 'The points are in order but not to scale.')),
 ('A Mirror Moves', '''
Take light of a single colour. If both paths are equally long, the two waves arrive in step and it is <strong>bright</strong>. If the mirror moves a quarter of a wavelength, one path is half a wavelength longer, and it is <strong>dark</strong>. As the mirror travels, the detector sees a regular up and down. Its beat tells the wavelength: short waves tremble quickly, long ones slowly.

With two colours two beats overlap. The signal swells and fades, like two strings that are not quite in tune. Albert Michelson was a master at guessing from this swelling, by eye and in the 1890s, that a line was in fact double.

With white light all beats agree only at <strong>one</strong> place, when both paths are exactly equal. There a high peak arises, and beside it almost nothing remains. This signal is called an <strong>interferogram</strong>. The Fourier transform asks for every beat: how much of you is in it? The answer is the spectrum. More on the instrument in <a href="interference-of-light.html">Interference of Light</a>.''', ('mirror', 'The moving mirror.', 'Choose a light source and move the mirror. What does the detector see?')),
 ('How Far Must It Travel?', '''
Two colours that are close together tremble almost equally. At first one cannot tell them apart. Only after a certain distance have they come out of step, and only then does one know that there are two. The rule is simple: the finest detail in wavenumbers is <strong>one divided by the path difference</strong>. For 1 per centimetre one needs one centimetre, for a hundredth a metre.

But the mirror has to stop somewhere, and then the signal breaks off abruptly. The calculation takes this edge seriously and draws small <strong>ripples</strong> beside each line that do not exist. They can be mistaken for real, weak lines.

One therefore lets the signal fade out gently towards the edge. This is called <strong>apodisation</strong>, Greek for "removing the feet". The ripples vanish, but the lines become a little broader. Again one cannot have both. You can find the same trade-off with sound in <a href="spectral-analysis-and-windowing.html">Spectral Analysis and Windowing</a>.''', ('path', 'Two lines, one path.', 'Lengthen the path until the lines separate, then try a gentle end.')),
 ('Why All at Once?', '''
A grating with a slit looks at one colour while all the others are thrown away. The moving mirror lets <strong>all</strong> of them reach the detector the whole time. Peter Fellgett pointed out this gain in his doctoral thesis in 1949. If one measures a thousand colours, each is seen for a thousand times longer, and the noise falls to about a thirtieth.

Pierre Jacquinot in France recognised a second gain: without a slit much more light comes in. [[jacquinot1960]]

But the first gain has a condition. It holds only if the noise comes from the <strong>detector</strong>, as in the infrared. In visible light the noise comes from the light itself, from the random arrival of the photons. Then every colour also brings its noise along and spreads it over all the others. A faint line beside a bright one can even become harder to see. That is why infrared instruments have mirrors that move, and visible ones have gratings.''', ('race', 'A race between two instruments.', 'Same lamp, same time. When does the mirror win, and when the grating?')),
 ('Taking the Air Away', '''
Switch on such an instrument with nothing in it, and you do not see a smooth curve. The lamp is brighter in the middle, the mirror swallows a bit here and there, and in between stand hundreds of sharp lines: water vapour and carbon dioxide from the <strong>air</strong> in the room, even from the breath of whoever is sitting there.

One therefore always measures twice, once without and once with the sample, and <strong>divides</strong>. Everything that is the same in both disappears, and the sample is left. If someone breathes on the instrument between the two, however, the lines of the air remain in the result, as dips or as peaks. Whoever knows this recognises them at once.

What disturbs here is a treasure elsewhere. If one points the instrument at the <strong>Sun</strong>, one measures the whole air above. Stations around the world follow carbon dioxide, methane and ozone in this way, and satellites do it from above and thereby improve the weather forecast each day.''', ('air', 'A sample in ordinary air.', 'Divide by the empty measurement. What happens when the air has changed?')),
 ('Without Any Moving Mirror', '''
Moving mirrors are slow. Today one can replace them. Two lasers whose light consists of thousands of evenly spaced lines, with slightly different spacing, beat against each other. One runs through the other as if a mirror were moving at the speed of an aeroplane, and a spectrum takes less than a thousandth of a second. This is told in <a href="optical-frequency-combs.html">Optical Frequency Combs</a>.

The idea has travelled far beyond light. Wherever something trembles and one wants to know which beats are in it, one records first and calculates afterwards: in earthquakes, in the ringing of stars, in the weighing of molecules. The most fruitful transfer was made to <strong>atomic nuclei</strong>. They are struck like bells and then ring all together. We shall listen to them in Part 7.

First, however, let us stay with light and turn to something we have so far ignored: molecules that swallow light and then <strong>give it back</strong>.''', None)]
problems = [
 ('Counting beats', 'The mirror moves 1 mm. How many times does a red laser of 633 nm become bright?', 'The path changes by 2 mm. 2,000,000/633 = 3,160 times.'),
 ('Resolution', 'A mirror travels 2 cm from the point of equal paths. What detail can be separated?', 'The path difference is 4 cm, so 1/4 = 0.25 per cm.'),
 ('Fine lines', 'One wants to separate lines that lie 0.01 per cm apart. How far must the mirror travel?', 'The path difference must be 100 cm, so the mirror travels 50 cm.'),
 ('How many samples?', 'Up to 4,000 per cm are to be measured at 1 cm path difference. The signal must be read at least twice per shortest wave. How many readings are needed?', '2 × 4,000 × 1 = 8,000.'),
 ('Gain', 'A spectrum has 3,600 points. What is the greatest gain in signal over noise from measuring all at once?', '√3,600 = 60. In practice it is about half, because the light is divided at the mirror.'),
 ('Speed of calculation', 'The direct way takes N² steps, the fast one N log₂N. How much is gained at N = 8,192?', '8,192/13 = 630 times fewer.')]
openq = [('How far does the comb method reach?', 'Two combs measure at lightning speed, but covering the whole infrared evenly is still difficult.'), ('Can one do with fewer readings?', 'If one knows that a spectrum has only a few lines, a fraction of the signal is enough. How safe this is with real samples is being studied.'), ('Can the whole instrument fit on a chip?', 'Light guides instead of mirrors have been built, but the short path limits the detail.')]
tryit = [('Listen with your eyes.', 'In Figure 3, choose two lines and look for the place where the signal fades.'), ('Check the rule.', 'In Figure 4, at which path do lines 2 per cm apart separate?'), ('Change the noise.', 'In Figure 5, switch from detector noise to light noise.'), ('Breathe.', 'In Figure 6, change the air between the two measurements.')]
myths = [('The instrument photographs the spectrum.', 'It records a trembling signal. The spectrum exists only after the calculation.'), ('Measuring everything at once is always better.', 'Only if the noise comes from the detector.'), ('Small ripples beside a line are always real lines.', 'They often come from the end of the measurement.'), ('Air has no spectrum.', 'In the infrared its lines are everywhere.')]
keys = ['A moving mirror gives each colour its own beat.', 'The Fourier transform sorts the beats and gives the spectrum.', 'The finest detail is one divided by the path difference.', 'Measuring everything at once helps when the detector is noisy.', 'Every spectrum is a ratio of two measurements, with and without the sample.']
quiz_intro = 'Ten quick questions on measuring everything at once.'
people = [
 ('Albert Michelson', '1852–1931<br>Prussia, United States', 'The interferometer (1881)', 'Won the Nobel Prize in Physics in 1907 for his exact instruments.'),
 ('Peter Fellgett', '1922–2008<br>Great Britain', 'The gain from measuring all at once (1949)', 'An astronomer who later worked on sound recording too.'),
 ('Janine Connes', 'France', 'Theory of the method and spectra of planets', 'Worked out how the signals have to be calculated.'),
 ('Pierre Connes', 'France', 'The instrument for Venus and Mars', 'Controlled the mirror to a fraction of a wavelength.')]
REFS = {
 'cooley1965': ref('Cooley, J. W. &amp; Tukey, J. W.', 1965, 'An algorithm for the machine calculation of complex Fourier series', '<em>Mathematics of Computation</em>, 19: 297–301.'),
 'connes1966': ref('Connes, J. &amp; Connes, P.', 1966, 'Near-infrared planetary spectra by Fourier spectroscopy. I. Instruments and results', '<em>Journal of the Optical Society of America</em>, 56: 896.'),
 'jacquinot1960': ref('Jacquinot, P.', 1960, 'New developments in interference spectroscopy', '<em>Reports on Progress in Physics</em>, 23: 267–312.')}
glossary = [
 G('Interferogram', 'The signal behind an interferometer as a function of the path difference. Its Fourier transform is the spectrum.', 'interferograms'),
 G('Apodisation', 'Letting a signal fade out gently towards its end, so that no false ripples appear beside the lines of its spectrum.'),
 G('Multiplex advantage', 'The gain in signal over noise when all colours are measured at the same time instead of one after another. It holds if the noise comes from the detector.', 'Fellgett advantage')]
