title = 'Motion, Brightness and HDR'
summary = 'A screen is judged in time as well as in space. Why moving pictures blur on modern screens, why films judder on TV, why some screens flicker invisibly, and how HDR spends bits on brightness.'
stand = 'In 1912 the psychologist Max Wertheimer flashed two lines one after the other in a dark room. With the right pause, people saw a single line moving. No screen has ever shown real motion. It shows still pictures, and the brain does the rest.'
tags = ['displays', 'motion', 'refresh rate', 'HDR', 'flicker']
glance = (
 'why holding each frame still makes moving objects blur, how films at 24 frames a second are fitted to 60 Hz, how dimming by flashing can be seen, how bright screens and the world really are, and how HDR codes brightness.',
 'Parts 1, 3 and 8.',
 'four interactive figures: blur from holding still, a film converted for TV, flicker at different rates, and the curves that turn numbers into brightness, plus six worked problems.')
sections = [
 ('Still Pictures That Move', '''
A film is a series of still photographs. Since sound arrived in the late 1920s, cinemas have shown <strong>24</strong> of them a second. That is enough for motion to look smooth, but not for the light: a screen that went dark 24 times a second would flicker badly. So projectors used a shutter with two or three blades that showed each frame two or three times, at 48 or 72 flashes a second.

Why do still pictures look like motion at all? Max Wertheimer showed in 1912 that the brain sees motion between two flashes in different places, if the time and distance are right. [[wertheimer1912]] The old phrase “persistence of vision” suggests that the eye simply holds on to images, but the real process happens in the brain and is more subtle.

Screens have inherited a set of numbers: 24 frames a second from film, 50 and 60 from television, and now 90, 120, 144 and 240 from games and phones. In this part we see what these numbers do to a moving picture, why a screen can be too slow even when every pixel switches in a millisecond, and then turn from time to <strong>brightness</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From apparent motion to HDR television, 1912 to 2016.', 'The points are in order but not to scale.')),
 ('Blur from Holding Still', '''
A CRT flashed each spot for a millisecond or so, and the screen was dark the rest of the time. LCDs and OLEDs work differently. They show a frame and <strong>hold</strong> it, unchanged, until the next one. This seems better, as there is no flicker, but it causes a strange kind of blur.

When something moves across the screen, your eyes follow it smoothly. During one frame the picture stands still while your eye keeps moving, so the image slides across your retina. The object is smeared over the distance your eye travels in one frame. At 60 frames a second, an object crossing a 1920-pixel screen in two seconds moves 16 pixels per frame, and that is how wide the blur is, however fast the pixels switch. [[kurita2001]]

There are two cures. One is a higher <strong>refresh rate</strong>: at 120 frames a second the blur halves. The other is to show each frame for only part of the time, by switching the backlight off between frames or inserting black frames. This brings back some of the CRT’s sharpness, at the cost of brightness and some flicker.''', ('blur', 'Blur from holding still.', 'Set the speed of the object, the refresh rate and how long each frame stays lit.')),
 ('Films on Television', '''
A film has 24 frames a second, American television 60 fields a second. 60 is not a multiple of 24. The solution, used since the 1950s, is <strong>3:2 pulldown</strong>: show one film frame for three fields and the next for two, then three, then two. Over a second it fits exactly, but the motion becomes uneven. A slow pan across a landscape moves in a rhythm of long and short steps, called <strong>judder</strong>.

In Europe, with 50 fields a second, the film was simply run 4 per cent faster, at 25 frames, which also raised the pitch of the sound by about two thirds of a semitone. A two-hour film finished almost five minutes early.

Modern TVs can work out the motion between frames and <strong>invent</strong> the missing ones. The result is smooth, but many people find that it makes films look like cheap video, the so-called soap-opera effect. Directors and the UHD Alliance have asked manufacturers to make it easy to switch off. Screens at 120 Hz avoid the problem in a simpler way: 120 is a multiple of 24, so each frame is shown exactly five times.''', ('pull', 'A film converted for TV.', 'Compare a slow pan shown with 3:2 pulldown, at 120 Hz and with invented frames.')),
 ('Flicker You Cannot See', '''
How does an OLED phone show a dim picture? One way is to reduce the current. But at very low currents OLEDs become uneven and their colours shift. So many phones instead keep the current constant and switch it on and off rapidly, a few hundred times a second, with a shorter on-time for a dimmer picture. This is <strong>pulse-width modulation</strong>, or PWM. LED lamps and car lights use it too.

Looking straight at the screen, you see a steady average. But when your eyes jump, as they do several times a second, the light is painted across the retina as a row of separate spots, the <strong>phantom array</strong>. Some people notice this and report eye strain or headaches. In 2015 the IEEE published recommendations for how much modulation is acceptable at each frequency. [[ieee1789]] For full on–off switching it recommends frequencies above about 1,250 Hz.

Many recent phones have moved to higher PWM frequencies, above 1,000 or even 2,000 Hz, or to dimming with current when the screen is very dark.''', ('pwm', 'Flicker at different rates.', 'Set how often the light switches and how long it is on. The dots show the light painted across the retina during a quick eye movement.')),
 ('How Bright Is Bright?', '''
Brightness on a screen is measured in <strong>candelas per square metre</strong>, also called nits. The TV standards of the 20th century assumed a peak white of about 100. Paper in an office is about the same. But the world outside is far brighter: a white cloud is about 10,000 nits, a sunlit wall tens of thousands, the Sun itself over a billion. A picture limited to 100 nits shows sunlight, chrome and fire as dull as paper.

<strong>High dynamic range</strong>, or HDR, aims to show highlights of 1,000 nits and more next to deep shadows. The difficulty is coding. The gamma curve of <a href="pictures-through-the-air.html">Part 3</a> was designed for 100 nits. Stretched to 10,000 nits, its steps would be visible in the shadows. In 2013 Scott Miller, Mahdi Nezamabadi and Scott Daly at Dolby derived a new curve, the <strong>perceptual quantizer</strong> or PQ, from Peter Barten’s measurements of how small a step in brightness the eye can see at each level. [[miller2013]] [[barten1999]] With 10 or 12 bits it covers 0 to 10,000 nits with steps that stay close to the edge of visibility. It was standardised as SMPTE ST 2084 in 2014. [[smpte2084]]

The BBC and NHK proposed a second curve, Hybrid Log-Gamma, that a normal TV can show acceptably too, which suits broadcasting. [[borer2016]] Both curves, and the wider Rec. 2020 colours, were combined in the ITU recommendation BT.2100 of 2016. [[itu2100]] No screen today reaches 10,000 nits, so each TV maps the highlights it cannot show onto what it can, a process called tone mapping.''', ('pq', 'Numbers into brightness.', 'Compare how the old gamma curve and the PQ curve spend their code values from black to the brightest highlights.')),
 ('What Comes Next', '''
We have followed the screen from the glowing tube to the OLED phone. The technologies of today have clear limits: LCDs leak light, OLEDs wear out, and both use a lot of energy. Several new kinds of screen try to do better.

One makes each subpixel from a tiny piece of the crystal used in LEDs. Another needs no power at all to keep a picture. A third sits a few centimetres from your eyes. They are the subject of the last part, <a href="microled-paper-and-beyond.html">Part 11</a>.''', None)]
problems = [
 ('Hold blur', 'An object moves at 1,200 pixels a second on a 60 Hz screen that holds each frame. How wide is the blur?', '1,200/60 = 20 pixels. At 120 Hz, 10 pixels.'),
 ('Strobing', 'A 120 Hz screen lights each frame for only 2 ms. What is the blur at 1,200 pixels a second, and how much brightness is lost?', '1,200 × 0.002 = 2.4 pixels. The light is on 2/8.3 = 24% of the time, so it is about four times dimmer unless driven harder.'),
 ('3:2 pulldown', 'In 3:2 pulldown, how long is each film frame shown, in milliseconds?', 'Alternately 3/60 = 50 ms and 2/60 = 33.3 ms. The average is 41.7 ms = 1/24 s.'),
 ('PAL speed-up', 'A film of 120 minutes is shown at 25 instead of 24 frames a second. How long does it take?', '120 × 24/25 = 115.2 minutes, 4.8 minutes shorter.'),
 ('The IEEE limit', 'Under IEEE 1789, the low-risk limit for modulation between 90 and 1,250 Hz is 0.08 × frequency, in per cent. At 240 Hz, how deep may the modulation be? And is on–off PWM (100%) acceptable there?', '0.08 × 240 = 19.2%. Full on–off switching (100%) exceeds it.'),
 ('Range of brightness', 'How many times brighter is a 1,000-nit HDR highlight than SDR white at 100 nits? How many stops (doublings) is that?', '10 times, and log₂ 10 = 3.3 stops.')]
openq = [('How high should refresh rates go?', 'Gamers report benefits up to 240 Hz and beyond. How much people can actually perceive at 500 or 1,000 Hz is still being studied.'), ('Is PWM flicker harmful?', 'Some people report symptoms, and recommendations exist, but large studies of screens are rare.'), ('What do HDR pictures look like in a bright room?', 'PQ fixes absolute brightness, but a living room in daylight needs brighter pictures than a dark cinema. How screens should adapt is debated.')]
tryit = [('Test motion blur.', 'Search for a moving-object test pattern (a UFO crossing the screen is a common one) and compare 60 Hz and 120 Hz settings on your phone or monitor.'), ('Find PWM.', 'Turn a phone screen to low brightness and film it with another phone in slow motion, or wave a pencil quickly in front of it. Separate copies of the pencil mean PWM.'), ('See judder.', 'Watch a slow pan in a film on a 60 Hz TV with motion smoothing off. Look for the uneven steps.'), ('Compare highlights.', 'Look at a photo of a sunset in HDR and in a normal file on a phone that supports HDR.')]
myths = [('Faster pixels remove motion blur.', 'Most blur on LCDs and OLEDs comes from holding each frame while the eye moves, not from slow pixels.'), ('Persistence of vision explains films.', 'Apparent motion is made in the brain. The eye does not simply keep images.'), ('PWM flicker is too fast to matter.', 'Some people see phantom arrays and report strain at a few hundred hertz.'), ('HDR just means a brighter screen.', 'It means a larger range and a new coding of brightness, with better shadows as well as highlights.')]
keys = ['Screens that hold each frame blur moving objects by the distance the eye moves in one frame.', 'Higher refresh rates and shorter flashes both reduce hold blur.', 'Films at 24 frames a second judder on 60 Hz screens because of 3:2 pulldown; 120 Hz screens avoid it.', 'PWM dimming flickers; the IEEE recommends high frequencies for full on–off switching.', 'HDR uses the PQ or HLG curves to code brightness up to 10,000 nits with steps the eye hardly sees.']
quiz_intro = 'Ten quick questions on motion and brightness.'
people = [
 ('Max Wertheimer', '1880–1943<br>Czech lands, Germany, USA', 'Apparent motion (1912)', 'Showed that the brain sees motion between still flashes.'),
 ('Scott Daly', 'worked at Dolby<br>USA', 'The PQ curve (2013)', 'Helped derive the coding of brightness used in HDR.'),
 ('Tim Borer and Andrew Cotton', 'worked at the BBC<br>England', 'Hybrid Log-Gamma (2015)', 'Designed an HDR curve that also works on ordinary TVs.')]
REFS = {
 'wertheimer1912': ref('Wertheimer, M.', 1912, 'Experimentelle Studien über das Sehen von Bewegung', '<em>Zeitschrift für Psychologie</em>, 61: 161–265.'),
 'kurita2001': ref('Kurita, T.', 2001, 'Moving picture quality improvement for hold-type AM-LCDs', '<em>SID Symposium Digest of Technical Papers</em>, 32: 986–989.'),
 'ieee1789': ref('IEEE', 2015, 'IEEE Std 1789-2015: Recommended practices for modulating current in high-brightness LEDs for mitigating health risks to viewers', 'IEEE, New York.'),
 'miller2013': ref('Miller, S., Nezamabadi, M. &amp; Daly, S.', 2013, 'Perceptual signal coding for more efficient usage of bit codes', '<em>SMPTE Motion Imaging Journal</em>, 122(4): 52–59.'),
 'barten1999': ref('Barten, P. G. J.', 1999, 'Contrast Sensitivity of the Human Eye and Its Effects on Image Quality', 'SPIE Press, Bellingham, WA.'),
 'smpte2084': ref('SMPTE', 2014, 'ST 2084: High dynamic range electro-optical transfer function of mastering reference displays', 'Society of Motion Picture and Television Engineers, White Plains, NY.'),
 'borer2016': ref('Borer, T. &amp; Cotton, A.', 2016, 'A display-independent high dynamic range television system', '<em>SMPTE Motion Imaging Journal</em>, 125(4): 50–56.'),
 'itu2100': ref('International Telecommunication Union', 2016, 'Recommendation ITU-R BT.2100: Image parameter values for high dynamic range television for use in production and international programme exchange', 'Geneva.')}
glossary = [
 G('Sample-and-hold blur', 'The smearing of moving objects on a screen that holds each frame still while the eye keeps moving.', 'hold blur', 'motion blur'),
 G('3:2 pulldown', 'Showing 24-frame-a-second film on 60 Hz television by alternately repeating frames three and two times.', 'pulldown'),
 G('High dynamic range', 'Pictures and screens with a much larger range from dark to bright than the 100-nit television of the 20th century.', 'HDR'),
 G('Perceptual quantizer', 'The PQ curve of SMPTE ST 2084, which codes absolute brightness from 0 to 10,000 cd/m² in steps matched to the eye.', 'PQ', 'PQ curve'),
 G('Nit', 'An everyday name for the unit of luminance, one candela per square metre.', 'nits')]
