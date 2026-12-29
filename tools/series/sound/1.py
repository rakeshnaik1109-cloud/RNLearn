title = 'What Sound Is'
summary = 'Sound is air that is squeezed and let go again. How fast it travels, how incredibly small it is, what a decibel means, and how low and high we can hear.'
stand = 'On 27 August 1883 a volcano exploded in Indonesia. Four hours later a police chief on an island near Mauritius, 4,800 kilometres away, wrote down that he heard distant cannon fire.'.replace('that he heard distant cannon fire', 'the sound of distant cannon')
tags = ['sound', 'music', 'waves', 'acoustics', 'physics']
glance = (
 'what moves in a sound and what does not, why Newton got its speed wrong, what a decibel is, and the range of our hearing.',
 'no previous knowledge.',
 'four interactive figures: air in motion, a race through air, water and steel, a ladder of loudness and a tone you can hear, plus six worked problems.')
sections = [
 ('The Loudest Bang', '''
When the island of Krakatoa blew up in August 1883, the bang was heard on Rodrigues in the Indian Ocean, <strong>4,800 kilometres</strong> away. It is the greatest distance over which a sound is known to have been heard by people. It had needed four hours to get there. Barometers all over the world recorded the wave as it went round the globe, more than three times. [[symons1888]]

Nothing had flown from Krakatoa to Rodrigues. No air had travelled there either. What arrived was a <strong>push</strong>, handed on from one bit of air to the next.

This series is about such pushes: how strings, pipes and drums make them, how the ear takes them apart, how a voice shapes them into words and how a room colours them. In many figures you can <strong>listen</strong>. Sound starts only when you press a button. Turn the volume down before the first time.

We begin with the air itself.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a bell in a jar to the sound of an explosion.', 'The points are in order but not to scale.')),
 ('Air That Is Squeezed', '''
In 1660 Robert Boyle hung a ticking watch in a glass jar and pumped out the air. The ticking grew fainter and disappeared. [[boyle1660]] Sound needs something to travel in.

Air consists of molecules that fly about and bump into one another. If a loudspeaker moves forward, it squeezes the air in front of it. The squeezed air pushes on its neighbours, these on theirs, and so the squeezing travels on. When the loudspeaker moves back, a thin spot follows. A sound is a train of <strong>dense and thin</strong> places.

Look at a single speck of air in the figure. It only swings to and fro and always comes back to its place. The <strong>pattern</strong> travels. The motion is along the direction of travel, unlike a wave on a rope, which goes up and down. One calls such a wave longitudinal.

How often it swings per second is the <strong>frequency</strong>, measured in hertz. We hear it as pitch. The distance from one dense place to the next is the wavelength. Frequency times wavelength is the speed.''', ('air', 'Specks of air.', 'Press “Let it run” and follow one of the red specks.')),
 ('A Speed and a Mistake', '''
Count the seconds between lightning and thunder and divide by three: that is the distance in kilometres. Sound covers about <strong>340 metres</strong> a second.

Isaac Newton was the first to calculate this number, in 1687. Stiff things pass on a push quickly, heavy ones slowly. From the springiness and the density of air he got a value about 15% <strong>too small</strong>. He looked for excuses, such as the size of the air particles. Only Pierre-Simon Laplace found the real reason more than a hundred years later: squeezed air becomes <strong>warm</strong>, and warm air pushes back harder. In a sound wave the heat has no time to flow away. [[finn1964]]

The loudness makes no difference, nor does the pitch. Otherwise a band would sound quite wrong from the back row. Temperature does count: every degree adds about 0.6 metres per second.

Water is much heavier than air, but so much harder to squeeze that sound travels more than four times as fast in it. In 1826 Daniel Colladon and Charles Sturm measured it on Lake Geneva with a bell under water and a flash of gunpowder. They found 1,435 metres a second. [[dosits]] In steel it is about 5,000.'''.replace('he got a value','came a value').replace('He looked for excuses','Newton looked for excuses'), ('race', 'A race.', 'Set the distance and the temperature of the air.')),
 ('The Ladder of Loudness', '''
How strong is a sound? The quietest tone a young person can hear changes the pressure of the air by a few parts in ten <strong>billion</strong>. The specks of air then move by less than the <strong>diameter of an atom</strong>. And a sound so loud that it hurts carries a million million times as much power.

For such a range one uses a ladder on which every rung <strong>multiplies</strong>. Ten decibels more mean ten times the power. Twenty decibels are a hundred times, thirty a thousand. Zero decibels lie about at the threshold of hearing. A quiet conversation reaches 50 to 60, a jackhammer about 100. [[rossing2002]]

That leads to strange sums. Two violins are not twice as many decibels as one but <strong>three more</strong>. Ten violins are ten more, and that sounds roughly twice as loud to us. Whoever wants to be twice as loud must bring ten friends, near enough.

Distance helps. In the open, a source twice as far away is 6 decibels quieter. In a room the walls spoil this, as we shall see in <a href="rooms-and-echoes.html">Part 9</a>.

And a warning: from about 85 decibels, eight hours a day, the ear is damaged for ever. With every 3 decibels more, the safe time is halved. [[niosh1998]]''', ('ladder', 'Counting in decibels.', 'Add more sources and step back.')),
 ('From Rumble to Whistle', '''
We hear from about 20 to 20,000 hertz. These are <strong>ten octaves</strong>, that is ten doublings. The eye manages not even one.

The wavelengths are of our own size, from 17 metres for the lowest bass to less than 2 centimetres for the highest squeak. This is why bass goes round corners and through doors while high tones cast shadows. It is also why a double bass must be large and a piccolo may be small.

With age the upper limit falls. At 20 many people hear 17,000 hertz, at 60 often no more than 10,000. The figure lets you try it. If you hear nothing, it may also be the fault of your loudspeaker: those of telephones produce hardly anything below 200 hertz.

Other animals live in other worlds of sound. Dogs hear more than twice as high as we do, bats go beyond 100,000 hertz. Elephants talk to each other below our lowest limit, over kilometres. [[rossing2002]]''', ('tone', 'How far do you hear?', 'Set a pitch and press “Play”. Begin quietly.')),
 ('What Comes Next', '''
We now know what a sound is: a small, fast ripple in the pressure of the air. So the whole of an orchestra arrives at your eardrum as <strong>one single number</strong> that changes with time. That you can hear the oboe in it is little short of a miracle.

We shall come back to that. First of all somebody has to make the ripple. The simplest device for this is a string stretched between two points. It cannot swing just as it likes. This is where music begins, in <a href="the-plucked-string.html">Part 2</a>.''', None)]
problems = [
 ('Thunder', 'You see lightning and hear the thunder 7 seconds later. How far away was it?', '340 × 7 = 2,380 m, about 2.4 km.'),
 ('Wavelengths', 'What are the wavelengths of 100 Hz and 10,000 Hz in air?', '340/100 = 3.4 m and 340/10,000 = 3.4 cm.'),
 ('A choir', 'One singer produces 70 dB at your seat. What do 20 equally loud ones produce?', '70 + 10 log 20 = 70 + 13 = 83 dB.'),
 ('Step back', 'A saw is 95 dB loud at 1 m in the open. How loud is it at 30 m?', '95 − 20 log 30 = 95 − 29.5 = 65.5 dB.'),
 ('Krakatoa', 'How long does sound need for 4,800 km at 340 m/s?', '4,800,000/340 = 14,100 s = 3.9 hours.'),
 ('How little the air moves', 'At the threshold of hearing at 1,000 Hz the pressure amplitude is 0.000028 Pa. The motion is pressure/(413 × 2πf). How large is it?', '0.000028/(413 × 6,283) = 1.1 × 10⁻¹¹ m, about a tenth of the diameter of an atom.')]
openq = [('What did Krakatoa really sound like?', 'Nobody measured the sound close by. The level at the source can only be estimated from distant barometers.'), ('How much does noise harm us below the limit for the ear?', 'Traffic noise is linked to heart disease. How large the effect is remains under study.'), ('Which animals hear what?', 'For most species it has never been measured.')]
tryit = [('Clap at a wall.', 'Stand 50 metres from a large wall and clap in time with the echo. Ten claps and ten echoes let you work out the speed of sound.'), ('String telephone.', 'Two cups and a tight thread: the thread carries sound better than air does.'), ('See it.', 'Stretch cling film over a bowl, sprinkle sugar on it and hum loudly close by.'), ('Test your family.', 'With Figure 6, find out who hears the highest tone.')]
myths = [('Sound carries air from the source to the ear.', 'Each bit of air swings about its place. Only the push travels.'), ('80 decibels are twice as much as 40.', 'They are 10,000 times the power.'), ('Loud sounds are faster.', 'All ordinary sounds travel equally fast.'), ('One can hear explosions in space.', 'Without air or something similar there is no sound.')]
keys = ['Sound is a travelling pattern of dense and thin places.', 'In air it covers about 340 metres a second, in water more than four times as much.', 'Ten decibels more mean ten times the power.', 'We hear ten octaves, from about 20 to 20,000 hertz.', 'The quietest audible tone moves the air by less than an atom’s diameter.']
quiz_intro = 'Ten quick questions on sound.'
people = [
 ('Robert Boyle', '1627–1691<br>Ireland, England', 'Sound in the vacuum (1660)', 'Showed with an air pump that sound needs air.'),
 ('Isaac Newton', '1643–1727<br>England', 'The speed of sound (1687)', 'Calculated it for the first time, a little too low.'),
 ('Pierre-Simon Laplace', '1749–1827<br>France', 'Heat in the sound wave (1816)', 'Found the reason for Newton’s missing 15 percent.'),
 ('Daniel Colladon', '1802–1893<br>Switzerland', 'Sound under water (1826)', 'Rang a bell in Lake Geneva and listened with a tube.')]
REFS = {
 'boyle1660': ref('Boyle, R.', 1660, 'New Experiments Physico-Mechanicall, Touching the Spring of the Air, and its Effects', 'Oxford.'),
 'symons1888': ref('Symons, G. J. (ed.)', 1888, 'The Eruption of Krakatoa, and Subsequent Phenomena', 'Report of the Krakatoa Committee of the Royal Society. Trübner, London.'),
 'finn1964': ref('Finn, B. S.', 1964, 'Laplace and the speed of sound', '<em>Isis</em>, 55: 7–19.'),
 'niosh1998': ref('National Institute for Occupational Safety and Health', 1998, 'Criteria for a Recommended Standard: Occupational Noise Exposure', 'Publication 98-126.'),
 'rossing2002': ref('Rossing, T. D., Moore, F. R. &amp; Wheeler, P. A.', 2002, 'The Science of Sound', '3rd edition. Addison-Wesley.'),
 'dosits': ref('Discovery of Sound in the Sea', 'online', 'The First Studies of Underwater Acoustics: The 1800s', 'dosits.org.')}
glossary = [
 G('Speed of sound', 'How fast a sound travels: about 340 metres a second in air, 1,480 in water, 5,000 in steel.'),
 G('Longitudinal wave', 'A wave in which the material moves to and fro along the direction of travel, as in sound.', 'longitudinal waves')]
