title = 'The Cathode-Ray Tube'
summary = 'For seventy years every television was a glass bottle with no air inside and a beam of electrons drawing the picture line by line. How it worked, how it learned colour, and why it was so heavy.'
stand = 'In 1897 Ferdinand Braun in Strasbourg built a glass tube in which a thin beam of electrons drew a glowing line on a screen. He wanted to watch electric currents change. He had built the ancestor of the television set.'
tags = ['displays', 'television', 'CRT', 'electrons', 'history']
glance = (
 'how a hot wire and a high voltage make an electron beam, how magnets steer it, how one spot draws a whole picture, how three beams make colour, and why tubes flickered.',
 'Part 1.',
 'four interactive figures: an electron gun you can steer, a beam that draws a picture line by line, the shadow mask that sorts three beams and a glow that fades between frames, plus six worked problems.')
sections = [
 ('A Glow in an Empty Tube', '''
In the 1850s glassblowers in Bonn learned to pump almost all the air out of a tube and seal two wires into it. With a high voltage across the wires, the glass at one end began to <strong>glow green</strong>. Julius Plücker noticed in 1858 that a magnet moved the glow. Something was flying from the negative wire, the cathode, and hitting the glass. People called it cathode rays.

In 1897 two things happened. In Cambridge, J. J. Thomson showed that cathode rays are streams of tiny charged particles, much lighter than atoms. We call them <strong>electrons</strong>. [[thomson1897]] And in Strasbourg, Ferdinand Braun narrowed the rays to a thin beam, let it fall on a screen coated with a glowing powder, and deflected it with a coil carrying the current he wanted to study. The bright spot traced the current as a line. [[braun1897]] In German the picture tube is still called the <strong>Braun tube</strong>.

For the next century the cathode-ray tube, or <strong>CRT</strong>, was the only practical electronic screen. It showed radar echoes in the Second World War, the first computer graphics, and the Moon landing in 1969. Billions were made. In this part we open one up.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a glowing tube to the flat Trinitron, 1858 to 1998.', 'The points are in order but not to scale.')),
 ('Firing Electrons', '''
A CRT has three parts: a <strong>gun</strong> that makes the beam, a <strong>yoke</strong> of coils that steers it, and a <strong>screen</strong> that glows where it is hit.

The gun starts with a cathode heated to about 800 °C. At that temperature some electrons have enough energy to escape from the metal, an effect Thomas Edison stumbled on in 1883. A grid in front of the cathode decides how many get through: this is how the brightness of each spot is set. Then a large voltage pulls them forward. A colour TV used about <strong>25,000 volts</strong>. At that voltage an electron reaches about <strong>30 per cent of the speed of light</strong>, fast enough that Einstein’s relativity matters a little.

A moving charge in a magnetic field is pushed sideways, so the beam bends in an arc. Two pairs of coils around the neck of the tube, one for left and right and one for up and down, can send the spot anywhere on the screen. Even the Earth’s magnetic field, a thousand times weaker, shifts the beam by millimetres. That is why colour TVs had a <strong>degaussing</strong> coil, which gave the well-known hum and thump when they were switched on.''', ('gun', 'An electron gun.', 'Set the voltage and the current in the steering coils. Where does the beam land?')),
 ('Drawing with One Spot', '''
A tube has only one spot. To show a whole picture it must <strong>visit</strong> every point in turn, so fast that the eye sees them all at once. In 1908 the engineer Alan Campbell-Swinton described in a letter to <em>Nature</em> how two cathode-ray tubes, one as a camera and one as a screen, could send pictures electrically. [[campbellswinton1908]] Nobody could build it yet.

The pieces came together in the 1920s. On 25 December 1926 Kenjiro Takayanagi in Hamamatsu showed the Japanese character イ on a CRT. [[ieee2009]] On 7 September 1927 the 21-year-old Philo Farnsworth in San Francisco sent a straight line from his electronic camera to his screen. [[farnsworth1930]] Vladimir Zworykin at RCA built both a camera tube and a picture tube, which he called the kinescope. [[zworykin1933]] On 2 November 1936 the BBC began a regular service from Alexandra Palace in London. [[abramson1987]]

The pattern they all used is the <strong>raster</strong>: the spot sweeps across in a line, jumps back, drops a little and sweeps again, like eyes reading a page. British pictures had 405 lines, later 625. A spot that draws 625 lines 25 times a second must sweep across the screen 15,625 times a second. Old televisions whistled at that frequency, a sound that many children could hear and their parents could not.''', ('raster', 'One spot, a whole picture.', 'Choose how many lines and press “Draw”. Then try interlacing.')),
 ('Three Colours from One Tube', '''
For colour the screen needs red, green and blue dots, as we saw in <a href="fooling-the-eye.html">Part 1</a>. But how can a beam know which dot to hit? In 1938 the German engineer Werner Flechsig proposed an answer. Use <strong>three</strong> beams from three guns, each arriving at a slightly different angle. Just behind the screen, put a metal sheet full of small holes, the <strong>shadow mask</strong>. Through each hole, each beam can only see its own colour of dot. The others are in its shadow.

At RCA, Harold Law and his colleagues made this work, and in March 1954 RCA sold its first colour set, the CT-100, for about a thousand dollars. [[law1976]] The colours were weak at first, the red worst of all. In 1964 a new red phosphor containing the rare earth <strong>europium</strong> made colour pictures far brighter. [[levine1964]]

The mask had a price: it stopped about four fifths of the electrons. That energy heated the mask, which could bend and spoil the colours. In 1968 Sony introduced the <strong>Trinitron</strong>, with three beams in a row and a grille of fine vertical wires instead of holes. More electrons got through, and the picture was brighter. Two thin horizontal wires held the grille steady, and you could see them as faint lines on every Trinitron. [[sony1968]]''', ('mask', 'The shadow mask.', 'Three beams pass through the same hole and land on three different dots. Disturb them with a magnetic field.')),
 ('Flicker, Weight and the End', '''
A phosphor glows only briefly after the beam has passed, a few milliseconds for a TV. So each spot on a CRT is in fact <strong>flashing</strong>, 50 or 60 times a second. Most people do not see 60 Hz flashes in the centre of vision, but the edges of vision are more sensitive. Office workers in the 1990s set their computer monitors to 75 or 85 Hz to stop the shimmer at the edge of their eyes.

The tube had to hold a vacuum against the air, which presses with about ten tonnes on each square metre. The front glass was thick, and it contained lead or barium to stop the X-rays made when the electrons hit. The tube also had to be about as <strong>deep</strong> as it was wide, so that the beam could reach the corners. Sony’s largest CRT, a 43-inch set of 1989, weighed about 200 kilograms.

Flat screens did not need any of this. At the end of 2007 LCD televisions began to outsell CRTs worldwide, and within a few years the factories closed. [[displaysearch2008]] But the CRT left habits behind: the 4:3 shape, the counting of lines, the curve that sets the brightness of every pixel, and the frame rates of 50 and 60. We still live with them, as the next part shows.''', ('flicker', 'A glow that fades.', 'Set how long the phosphor keeps glowing and how often the beam returns.')),
 ('What Comes Next', '''
The CRT solved half of television: making a picture from a signal. The other half was getting that signal from the camera to millions of homes, through the air, in a narrow slot of radio frequencies, and later in colour without upsetting the black-and-white sets already sold.

The engineers who solved that made choices that are still inside every video file today. They are the subject of <a href="pictures-through-the-air.html">Part 3</a>.''', None)]
problems = [
 ('Energy of the beam', 'An electron is accelerated through 25,000 V. What is its kinetic energy in joules? (e = 1.6 × 10⁻¹⁹ C.)', 'E = eV = 1.6 × 10⁻¹⁹ × 25,000 = 4.0 × 10⁻¹⁵ J, or 25 keV.'),
 ('How fast', 'Use relativity: γ = 1 + E/(511 keV) and v/c = √(1 − 1/γ²). How fast is a 25 keV electron?', 'γ = 1 + 25/511 = 1.049, so v/c = √(1 − 1/1.100) = 0.30. About 90,000 km per second.'),
 ('Line frequency', 'A 525-line picture is drawn 29.97 times a second. How many lines per second?', '525 × 29.97 = 15,734 lines per second.'),
 ('Time per line', 'In a 625-line, 25-frame system, how long does one line take?', '1/15,625 s = 64 µs. About 12 µs of that is spent jumping back and syncing, so 52 µs show picture.'),
 ('Beam current', 'A tube with 25 kV and a beam current of 1 mA. How much power does the beam deliver?', 'P = VI = 25,000 × 0.001 = 25 W. If four fifths land on the shadow mask, it gets 20 W of heat.'),
 ('Air pressure', 'Air presses with 100,000 Pa. What force acts on the face of a tube 0.6 m × 0.45 m?', 'F = 100,000 × 0.27 = 27,000 N, about the weight of 2.7 tonnes.')]
openq = [('Who invented television?', 'Nipkow, Rosing, Baird, Takayanagi, Farnsworth, Zworykin and others all have a claim. The answer depends on what one counts, and on patents fought over in court for years.'), ('Do CRTs look better for old video games?', 'Games of the 1980s and 1990s were designed for the soft, glowing spots of a CRT. Many players think they look worse on sharp flat screens, and programmers write filters to imitate the tube.'), ('What happens to all the old tubes?', 'Their leaded glass is hard to recycle. Millions of tonnes are stored around the world waiting for a use.')]
tryit = [('Find the wires.', 'If you can find an old Trinitron TV or monitor, look for two faint horizontal lines across a white picture.'), ('Bend the beam.', 'Only with an old CRT that nobody needs: a magnet held near the screen distorts the colours. On a colour tube it can magnetise the mask, so try it only on a tube you are willing to spoil.'), ('Look sideways.', 'Look at a flickering light or an old monitor out of the corner of your eye. The flicker is easier to see there.'), ('Hear the whistle.', 'Search online for a recording of a 15.7 kHz tone and see who in your family can still hear it.')]
myths = [('The picture on a CRT is all there at once.', 'At any moment only one small spot glows brightly. The rest is a fading afterglow and the memory of the eye.'), ('Persistence of vision makes the picture smooth.', 'The eye does not simply keep images. The brain fills gaps and judges motion in more complex ways. The term is an old simplification.'), ('CRT screens were dangerous because of X-rays.', 'Since the late 1960s the glass has been made to absorb them, and legal limits were strict. The high voltage inside an opened set is the real danger.'), ('A shadow mask uses all the electrons.', 'About four fifths land on the mask and become heat.')]
keys = ['A CRT heats a cathode, pulls electrons out with about 25,000 volts and steers them with magnetic coils.', 'One spot draws the whole picture line by line, in a raster.', 'Colour tubes use three beams and a mask with holes, so that each beam can only hit its own colour.', 'Phosphors glow only briefly, so CRTs flicker at their frame rate.', 'The CRT left us 4:3 pictures, lines, 50 and 60 Hz and the gamma curve.']
quiz_intro = 'Ten quick questions on the cathode-ray tube.'
people = [
 ('Ferdinand Braun', '1850–1918<br>Germany', 'The cathode-ray tube (1897)', 'Built the first tube with a beam drawing on a glowing screen.'),
 ('J. J. Thomson', '1856–1940<br>England', 'The electron (1897)', 'Showed that cathode rays are streams of light, charged particles.'),
 ('Kenjiro Takayanagi', '1899–1990<br>Japan', 'Electronic television (1926)', 'Showed a character on a CRT screen in Hamamatsu.'),
 ('Philo Farnsworth', '1906–1971<br>USA', 'The image dissector (1927)', 'Sent the first picture by an all-electronic system.'),
 ('Vladimir Zworykin', '1888–1982<br>Russia, USA', 'Iconoscope and kinescope (1920s–1930s)', 'Built camera and picture tubes for RCA.'),
 ('Harold Law', '1911–1984<br>USA', 'The shadow mask tube (1950)', 'Made the first practical colour picture tube at RCA.')]
REFS = {
 'thomson1897': ref('Thomson, J. J.', 1897, 'Cathode rays', '<em>Philosophical Magazine</em>, 44: 293–316.'),
 'braun1897': ref('Braun, F.', 1897, 'Ueber ein Verfahren zur Demonstration und zum Studium des zeitlichen Verlaufes variabler Ströme', '<em>Annalen der Physik und Chemie</em>, 60: 552–559.'),
 'campbellswinton1908': ref('Campbell-Swinton, A. A.', 1908, 'Distant electric vision', '<em>Nature</em>, 78: 151.'),
 'ieee2009': ref('IEEE', 2009, 'Milestone: Development of Electronic Television, 1924–1941', 'Shizuoka University, Hamamatsu. Engineering and Technology History Wiki.'),
 'farnsworth1930': ref('Farnsworth, P. T.', 1930, 'Television system', 'US Patent 1,773,980, filed 7 January 1927.'),
 'zworykin1933': ref('Zworykin, V. K.', 1933, 'Television with cathode-ray tubes', '<em>Journal of the Institution of Electrical Engineers</em>, 73: 437–451.'),
 'abramson1987': ref('Abramson, A.', 1987, 'The History of Television, 1880 to 1941', 'McFarland, Jefferson, NC.'),
 'law1976': ref('Law, H. B.', 1976, 'The shadow mask color picture tube: how it began', '<em>IEEE Transactions on Electron Devices</em>, 23: 752–759.'),
 'levine1964': ref('Levine, A. K. &amp; Palilla, F. C.', 1964, 'A new, highly efficient red-emitting cathodoluminescent phosphor (YVO₄:Eu) for color television', '<em>Applied Physics Letters</em>, 5: 118–120.'),
 'sony1968': ref('Sony Group', 'online', 'Sony History: The Trinitron color TV', 'sony.com corporate history.'),
 'displaysearch2008': ref('DisplaySearch', 2008, 'LCD TV shipments surpass CRT for the first time in Q4 2007', 'Press release on its Quarterly Global TV Shipment and Forecast Report.')}
glossary = [
 G('Cathode-ray tube', 'A vacuum tube in which a beam of electrons, steered by magnetic or electric fields, draws a picture on a phosphor screen.', 'CRT', 'CRTs', 'cathode-ray tubes'),
 G('Raster scan', 'Drawing a picture line by line, from top to bottom, with a moving spot, as a CRT does.', 'raster'),
 G('Shadow mask', 'A metal sheet with small holes just behind a colour CRT screen, which lets each of three electron beams hit only its own colour of phosphor.', 'shadow masks'),
 G('Thermionic emission', 'The escape of electrons from a hot metal surface.'),
 G('Degaussing', 'Removing the stray magnetism of a CRT mask with a coil that is switched on briefly and dies away.')]
