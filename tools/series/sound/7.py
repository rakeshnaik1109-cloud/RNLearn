title = 'The Ear'
summary = 'Three tiny bones, a rolled-up tube and 15,000 hair cells take every sound apart. How the ear does it, what it ignores, and why it makes sounds itself.'
stand = 'In 1978 a physicist put a microphone into an ear and played a click. A few thousandths of a second later the ear answered.'
tags = ['sound', 'hearing', 'biology', 'waves', 'perception']
glance = (
 'how sound gets from the air into a liquid, how a travelling wave sorts tones by place, why loud tones hide quiet ones, and how you know where a sound comes from.',
 'Part 1. Part 5 helps.',
 'four interactive figures: the wave in the inner ear, a curve of what can be heard, a tone that hides another and a sound that moves round your head, plus six worked problems.')
sections = [
 ('The Ear Answers', '''
In London in 1978 David Kemp played short clicks into people’s ears and recorded what came back. First came the click itself. Then, 5 to 15 thousandths of a second later, a faint <strong>echo</strong>. It was too late to be a reflection from the eardrum. And it was missing in people with damaged inner ears. [[kemp1978]]

The ear was <strong>making sound</strong>. Many colleagues did not believe it. A receiver that sends? Thomas Gold, who later became famous as an astronomer, had predicted it as early as 1948: the ear could not be so sharp without an <strong>amplifier</strong> inside, and an amplifier can whistle. [[gold1948]]

Today newborn babies are tested this way. A small probe clicks, and if the ear answers, it hears. The child may sleep through it.

How can a thing smaller than a pea hear ten octaves, separate two almost equal tones and still notice movements smaller than an atom? Let us go in.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Looking into a snail shell.', 'The points are in order but not to scale.')),
 ('A Snail Full of Liquid', '''
The inner ear is filled with liquid. If sound from the air struck it directly, more than 99.9% would bounce off, as from the surface of a lake. So in between there are the <strong>eardrum</strong> and three small bones. The eardrum is about seventeen times as large as the small window into the inner ear. All the force is concentrated there. The bones add a little by acting as levers. Together the pressure rises to more than twentyfold.

Behind the window lies the <strong>cochlea</strong>, a tube rolled up like a snail shell, 35 millimetres long when unrolled. A membrane runs along its length. At the entrance it is narrow and stiff, at the far end wide and soft.

When the window moves, a <strong>wave</strong> runs along the membrane. It becomes slower and higher, reaches a peak at a certain place and then collapses. High tones peak near the entrance, deep ones near the end. So each frequency has its <strong>place</strong>. The ear lays out sound like the keyboard of a piano. Georg von Békésy saw this through a microscope and received the Nobel Prize for it in 1961. [[bekesy1960]]

Each octave has about the same length, some 5 millimetres. A formula for it fits people and many other mammals. [[greenwood1990]]''', ('cochlea', 'The unrolled snail.', 'Set two tones and let the wave run.')),
 ('What Can Be Heard', '''
On the membrane stand about 3,500 <strong>inner hair cells</strong>. They report to the brain. Next to them are some 12,000 <strong>outer hair cells</strong>, which hardly report at all. They <em>work</em>: they stretch and shrink in time with the sound and push the membrane along. They are Gold’s amplifier. They raise quiet tones up to a thousandfold and leave loud ones alone. The echo that Kemp heard comes from them. [[hudspeth2014]]

In this way the ear copes with a million million-fold range of power. But not equally at all pitches. We hear best between 2,000 and 5,000 hertz, where a baby cries and where the consonants of speech lie. A bass tone of 50 hertz must be about <strong>40 decibels</strong> stronger to be heard at all. Harvey Fletcher and Wilden Munson measured this in 1933. [[fletcher1933]]

That is why music sounds thin when you turn it down: the bass falls below the threshold first.

Hair cells do not grow back in people. Noise, some drugs and age kill them, the high ones at the entrance first. Birds and fish can replace theirs. Many laboratories would like to know how.''', ('thresh', 'The border of silence.', 'Move the tone about and grow older.')),
 ('Loud Hides Quiet', '''
A wave on the membrane does not only move one spot. It pulls along its neighbourhood, especially on the side of the <strong>higher</strong> tones, which it has to pass on its way. A quiet tone that falls there drowns. This is called <strong>masking</strong>.

It explains why a deep, loud bass covers up high voices more than the other way round. It also explains why you can talk in a quiet corner but not beside a motorway.

Engineers made money from it. If the ear cannot hear certain tones anyway, one need not store them. An <strong>MP3 file</strong> cuts sound into short pieces, calculates the masking for each and leaves out what is hidden. A tenth of the data is enough, and most people notice nothing.

Two tones only disturb each other this strongly if they are closer than a certain distance, the <strong>critical bandwidth</strong>. In the middle range it is about three semitones and corresponds to a little more than one millimetre on the membrane. We have met it already as the cause of roughness in <a href="the-scale-that-does-not-close.html">Part 6</a>. [[rossing2002]]''', ('mask', 'Hide and seek.', 'Place a quiet tone beside a loud one of 1,000 Hz.')),
 ('Where Does It Come From?', '''
An eye sees directions because it has a lens. The ear has nothing of the kind. It must <strong>calculate</strong>.

A sound from the right reaches the right ear earlier. The detour round the head is at most 22 centimetres, which gives <strong>0.65 thousandths of a second</strong>. Our brain notices differences of 10 to 20 <em>millionths</em>. For this it has nerve cells that compare the arrival at both ears, to within a fraction of the length of a nerve impulse.

For high tones this no longer works, because several waves fit into the head. There the brain uses the <strong>shadow</strong>: the far ear hears less. Lord Rayleigh worked out this double system in 1907. [[rayleigh1907]]

But left and right are not everything. In front, behind and above cannot be distinguished this way: the difference is the same. Here the folds of the outer ear help. They colour high tones depending on direction, and each of us has learnt the code of our own ears. If you turn your head, it becomes certain.

The figure plays a rattle that you can move. Use headphones.''', ('where', 'Round the head.', 'Put on headphones and move the source.')),
 ('A Workshop, Not a Microphone', '''
So the ear does not record sound. It takes it apart, amplifies it, compresses it and drops what cannot be heard. The brain adds missing fundamentals and calculates directions. What we hear is a <strong>result</strong>.

It is best at one task: listening to other people. The range in which we hear best is where speech lies. What does the counterpart look like? How do throat, tongue and lips make sounds that this device can tell apart in a twentieth of a second? That is <a href="the-voice.html">Part 8</a>.''', None)]
problems = [
 ('The middle ear', 'The eardrum has 55 mm², the window 3.2 mm², and the bones, acting as levers, add a factor of 1.3. How much does the pressure rise?', '55/3.2 × 1.3 = 22 times, or 27 dB.'),
 ('A place in the snail', 'Ten octaves on 35 mm: how much is one octave on average?', '3.5 mm. In the upper range it is nearer 5 mm, below 200 Hz less.'),
 ('Direction', 'A source stands at 90° to the side. The head has a radius of 8.75 cm. How much later does the far ear hear it?', '(0.0875/343) × (π/2 + 1) = 0.00066 s.'),
 ('How fine?', 'We notice a difference in time of 10 µs. To which angle straight ahead does this correspond?', 'Near the front Δt = 2 × 0.0875 × angle/343, so the angle is 0.0196 rad = 1.1°.'),
 ('Compressed', 'A CD stores 1.4 million bits a second. How many times smaller is an MP3 file with 128,000?', '11 times.'),
 ('The limit of time', 'Above which frequency does a whole wave fit into the longest detour of 0.66 ms?', '1/0.00066 = 1,500 Hz. Above it, time alone becomes ambiguous.')]
openq = [('How exactly do outer hair cells keep up?', 'They follow sounds of up to many thousand hertz. How they do it so fast is debated.'), ('Can hair cells be made to grow back?', 'It has worked in part in young mice. In people it has not succeeded so far.'), ('What causes ringing in the ears?', 'Often the brain seems to turn up its volume when nerves fall silent. There is no reliable cure.')]
tryit = [('Where is the key?', 'Close your eyes and let someone jingle keys around you. Test front and back. Then block one ear.'), ('Your own direction finder.', 'Hold the ends of a garden hose to both ears. Someone taps on it. At what distance from the middle do you notice the side?'), ('Count your octaves.', 'With Figure 6 of Part 1, find your upper limit.'), ('Quiet music.', 'Turn music down until it is almost inaudible. Which instrument goes first?')]
myths = [('The ear is a microphone.', 'It takes sound apart and amplifies it actively.'), ('You get used to loud noise.', 'It is the hair cells that die. They do not come back.'), ('We find directions with the outer ears alone.', 'Mostly we compare the two ears.'), ('MP3 leaves out only the high tones.', 'It leaves out whatever is masked, in every range.')]
keys = ['Eardrum and bones raise the pressure more than twentyfold.', 'In the cochlea every frequency has its place.', 'Outer hair cells amplify quiet tones, and the ear can even emit sound.', 'Loud tones mask quiet neighbours, especially higher ones.', 'Direction comes from time and loudness differences between the ears.']
quiz_intro = 'Ten quick questions on hearing.'
people = [
 ('Georg von Békésy', '1899–1972<br>Hungary, United States', 'The wave in the cochlea (1920s–1940s)', 'Telephone engineer. Nobel Prize 1961.'),
 ('Harvey Fletcher', '1884–1981<br>United States', 'Curves of equal loudness (1933)', 'Measured hearing in the laboratories of the Bell telephone company.'),
 ('Lord Rayleigh', '1842–1919<br>England', 'Hearing with two ears (1907)', 'Explained how we find the direction of a sound.'),
 ('David Kemp', 'United Kingdom', 'Sounds from the ear (1978)', 'Discovered the echo with which babies are tested today.')]
REFS = {
 'rayleigh1907': ref('Lord Rayleigh', 1907, 'On our perception of sound direction', '<em>Philosophical Magazine</em>, 13: 214–232.'),
 'fletcher1933': ref('Fletcher, H. &amp; Munson, W. A.', 1933, 'Loudness, its definition, measurement and calculation', '<em>Journal of the Acoustical Society of America</em>, 5: 82–108.'),
 'gold1948': ref('Gold, T.', 1948, 'Hearing. II. The physical basis of the action of the cochlea', '<em>Proceedings of the Royal Society B</em>, 135: 492–498.'),
 'bekesy1960': ref('von Békésy, G.', 1960, 'Experiments in Hearing', 'McGraw-Hill, New York.'),
 'kemp1978': ref('Kemp, D. T.', 1978, 'Stimulated acoustic emissions from within the human auditory system', '<em>Journal of the Acoustical Society of America</em>, 64: 1386–1391.'),
 'greenwood1990': ref('Greenwood, D. D.', 1990, 'A cochlear frequency-position function for several species: 29 years later', '<em>Journal of the Acoustical Society of America</em>, 87: 2592–2605.'),
 'rossing2002': ref('Rossing, T. D., Moore, F. R. &amp; Wheeler, P. A.', 2002, 'The Science of Sound', '3rd edition. Addison-Wesley.'),
 'hudspeth2014': ref('Hudspeth, A. J.', 2014, 'Integrating the active process of hair cells with cochlear function', '<em>Nature Reviews Neuroscience</em>, 15: 600–614.')}
glossary = [
 G('Cochlea', 'The snail-shaped tube of the inner ear, in which a travelling wave sorts sounds by frequency.', 'cochleas'),
 G('Hair cell', 'A cell of the inner ear with a tuft of fine hairs that turns movement into nerve signals.', 'hair cells'),
 G('Otoacoustic emission', 'A faint sound that the inner ear itself sends out.', 'otoacoustic emissions')]
