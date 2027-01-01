title = 'Pictures That Heal'
summary = 'Ultrasound that burns a hole in the brain without opening the skull, radiation that follows the breath, and tissue that clicks when light hits it. How seeing becomes treating.'
stand = 'A man holds a cup and spills everything, so much does the hand tremble. Two hours later he comes out of a scanner and writes his name. Nobody has cut him.'
tags = ['medical imaging', 'surgery', 'ultrasound', 'radiotherapy', 'future']
glance = (
 'how one finds one’s way inside a body, how waves from a thousand directions destroy a single point, how to hit a target that moves, and what combines light with sound.',
 'Parts 1 to 5.',
 'four interactive figures: points to match, a focus through the skull, a tumour that breathes and a flash that clicks, plus six worked problems.')
sections = [
 ('The Hook in the Brain', '''
In 1908 Victor Horsley and Robert Clarke in London built a frame that was screwed to the head of a monkey. With three scales one could steer a needle to any point of the brain, to a millimetre. It was a <strong>coordinate system</strong> for the head.

Only one thing was lacking: where is the target? Every brain is different, and the atlas only shows an average. With CT and MRI that changed. Now one can see the target and read off its coordinates.

Today the frame is often no longer needed. Cameras follow small reflecting balls on the instruments, and a computer shows in the picture where the tip is. It is like <strong>satellite navigation</strong>, with the same weakness: the map is from yesterday. When the skull is opened, the brain sinks by up to a centimetre. That is why some operating theatres have an MRI scanner of their own.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a frame to ultrasound without a knife.', 'The points are in order but not to scale.')),
 ('Laying Pictures on Top of Each Other', '''
For navigation the picture in the computer must fit the <strong>real</strong> head. One touches some points with a pointer, nose, ears, corners of the eyes, and the computer seeks the rotation and shift that fits best.

Each point is touched a little wrongly. With three points that is a nuisance, with ten the errors average out. What matters is also <strong>where</strong> they are: if all are at the front of the face, a small error at the back of the head becomes a large one, like with a long pointer.

The same task arises everywhere in medicine: to put PET on CT, or this year’s scan on last year’s, in order to see whether something has grown. It is called <strong>registration</strong>.''', ('match', 'Fit the picture to the head.', 'How large is the error at the target?')),
 ('Burning Without Cutting', '''
As a child you may have burnt a hole in paper with a magnifying glass. At the side the sun’s rays are harmless, and only at the focus is it hot. The same is possible with <strong>ultrasound</strong>.

For this a helmet with <strong>1,024</strong> transmitters is put over the head. Each ray is so weak that it does nothing. But in the middle, at one point the size of a grain of rice, they all meet and heat it to 55 to 60 degrees. The skull distorts the waves, so each transmitter begins a little earlier or later. How much is calculated from a CT.

Lying in the MRI scanner one <strong>watches</strong> the temperature rise. At first one warms only a little: does the trembling stop? Is speech all right? Then it is made permanent. In 2016 the method was tested against a sham treatment, and the trembling fell by almost half. [[elias2016]]''', ('focus', 'A thousand weak rays.', 'Number, skull and correction.')),
 ('A Target That Breathes', '''
Radiotherapy works by the same principle: from many sides, with the target where all rays meet (see <a href="radiation-and-life.html">Radiation and Life</a>). But a tumour in the lung moves with each breath by <strong>up to three centimetres</strong>.

One can irradiate a large area and hit much healthy lung. One can ask the patient to hold their breath. One can fire only when the tumour is in the right <strong>place</strong>. Or one can follow it.

Since 2014 there have been devices that combine radiation and <strong>MRI</strong>. That is as absurd as it sounds: a magnet that attracts everything, next to an electron accelerator that tolerates no magnetic field. It works nonetheless, and for the first time one can see what one is hitting <strong>while</strong> one is hitting it.''', ('breath', 'Hit the moving tumour.', 'Choose a strategy.')),
 ('Light That Clicks', '''
Light shows colours but gets lost. Ultrasound sees sharply but only grey. Can one have both? In 1880 Alexander Graham Bell noticed that matter <strong>makes a sound</strong> when it is hit by flickering light. It warms a little, expands and clicks.

One sends a laser flash of a few billionths of a second into the skin. Light scatters everywhere, but wherever there is <strong>blood</strong>, it is swallowed, and it clicks there. The sound travels undisturbed to the outside and is heard by an ultrasound probe. So one sees vessels and their oxygen several centimetres deep. This is called <strong>photoacoustic imaging</strong>. [[wang2012]] It is being tested for breast cancer and inflamed bowels.

Other ideas on the way: MRI scanners that fit into an ambulance, and ultrasound <strong>plasters</strong> that film the heart for two days.''', ('click', 'A flash and its echo.', 'Choose colour and depth.')),
 ('What Anna Bertha Saw', '''
In 130 years a shadow of a hand has turned into a whole family of senses. We hear echoes, listen to atomic nuclei, count flashes of antimatter and watch blood at work. None of these methods was invented for medicine. They came from people who wanted to understand light, sound and atoms, and from others who recognised <strong>what it could be good for</strong>.

Two thirds of humanity still have no access to any of them. A cheap device that works anywhere would save more lives than the next, even stronger magnet.

If you want to follow up: <a href="../series/nuclear-physics-series.html">Nuclear Physics</a> explains where the rays come from, <a href="../series/signals-and-information-series.html">Signals and Information</a> the mathematics of waves, and <a href="../series/seeing-the-very-small-series.html">Seeing the Very Small</a> goes on where the scanner can see no further.''', None)]
problems = [
 ('Focus', '1,024 rays add up in step. How many times larger is the pressure, and how many the intensity, than with one?', '1,024 times, and about a million times.'),
 ('Skull', 'Bone 6 mm thick conducts sound at 2,800 instead of 1,500 m/s. By how much does the wave come early?', '6 × (1/1,500 − 1/2,800) mm·s/m = 1.9 µs: more than one vibration at 650 kHz.'),
 ('Time window', 'A tumour is at the right place 30% of the time. How much longer does treatment take?', '3.3 times.'),
 ('Click', 'A flash warms blood by 0.001 degrees. That gives a pressure of 800 Pa. How large is that compared with air pressure?', '0.8%. Easy to measure.'),
 ('Sound', 'The click arrives after 13 µs. How deep is the vessel?', '1,540 × 13 × 10⁻⁶ = 2 cm. Only one way, as light needs practically no time.'),
 ('Error', 'Three points are touched with 2 mm error each, or twelve. How does the mean error change?', 'It halves: 1.2 to 0.6 mm.')]
openq = [('Can ultrasound open the gate to the brain?', 'With gas bubbles one can briefly open the vessels for medicines. First trials with Alzheimer’s patients are under way.'), ('May a robot operate alone?', 'In 2022 one sewed up a pig’s bowel without help. With people nobody wants to take responsibility yet.'), ('What is the next sense?', 'Magnetic particles, terahertz waves, sound in cells: there are many candidates. Most will fail because of cost.')]
tryit = [('Burning glass.', 'With an adult: find the focus of a magnifying glass on dark paper in the sun. How warm is it above and below it? Never look into the sun.'), ('Hit the target.', 'Hang up a ball as a pendulum and try to touch it with closed eyes at one place. What helps: counting, waiting or following?'), ('Match maps.', 'Lay two town maps with different scales on top of each other. How many points do you need?'), ('Your series.', 'Which method of the ten parts surprised you most? Explain it to somebody in three sentences.')]
myths = [('Ultrasound is always harmless.', 'For pictures it is weak. Focused, it can burn on purpose.'), ('Navigation shows the truth.', 'It shows the picture from before. Tissue moves.'), ('Robots operate.', 'Most are remote-controlled by people.'), ('The most expensive scanner helps most.', 'Worldwide simple X-ray and ultrasound devices would achieve the most.')]
keys = ['Registration brings picture and body into line.', 'Many weak rays meet at one point and act only there.', 'With moving targets one must wait, follow or see.', 'Photoacoustics joins the colours of light with the sharpness of ultrasound.', 'Nearly all methods came from pure curiosity.']
quiz_intro = 'Ten quick questions on healing with pictures.'
people = [
 ('Victor Horsley', '1857–1916<br>England', 'The frame for aiming in the brain (1908)', 'Was the first to remove a tumour from the spinal cord.'),
 ('Lars Leksell', '1907–1986<br>Sweden', 'Radiosurgery of the brain (1951) and the Gamma Knife', 'Wanted tools that forgive no clumsiness.'),
 ('William and Francis Fry', '1918–1968 and 1920–2005<br>United States', 'Focused ultrasound in the brain (1950s)', 'The brothers treated patients with Parkinson’s disease, then still with an opened skull.'),
 ('Alexander Graham Bell', '1847–1922<br>Scotland, Canada, United States', 'Sound from light (1880)', 'Thought his telephone with light more important than the ordinary one.')]
REFS = {
 'elias2016': ref('Elias, W. J. et al.', 2016, 'A randomized trial of focused ultrasound thalamotomy for essential tremor', '<em>New England Journal of Medicine</em>, 375: 730–739.'),
 'wang2012': ref('Wang, L. V. &amp; Hu, S.', 2012, 'Photoacoustic tomography: in vivo imaging from organelles to organs', '<em>Science</em>, 335: 1458–1462.')}
glossary = [
 G('Image registration', 'Bringing two pictures, or a picture and a body, into line.'),
 G('Focused ultrasound', 'Ultrasound that is bundled at one point so that it heats tissue there.'),
 G('Photoacoustic imaging', 'A method in which tissue warmed by a flash of light sends out sound.')]
