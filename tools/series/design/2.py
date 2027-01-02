title = 'Layers That Obey'
summary = 'Stack clear films and you get glass without glare, mirrors better than silver or a filter for one colour. How two echoes cancel, how a hundred add up, and where to insert the next layer.'
stand = 'A mirror in a laser reflects more than 99.9% of the light and contains no metal at all. Every layer in it is as clear as a window. The secret is in the thickness.'
tags = ['inverse design', 'optics', 'thin films', 'interference', 'optimisation']
glance = (
 'why a film of 100 nanometres takes the glare from glass, how clear layers become a mirror, how a small room lets one colour pass, and how the needle method lets a stack grow.',
 '<a href="asking-backwards.html">Part 1</a> for the word merit. Knowing that light is a wave helps.',
 'four interactive figures: two echoes as arrows, a mirror without metal, a room between two mirrors and a stack that grows by itself, plus six worked problems.')
sections = [
 ('The Perfect Practice Ground', '''
Anyone who wants to learn boxing needs a punchbag. Anyone who wants to learn smart design needs a problem that is <strong>quick to calculate, easy to picture and hard to solve</strong>. Thin films are all three.

The stage is simple. Light comes from the left, falls on a stack of flat layers and is partly reflected. All layers are clear. We choose what each is made of and how thick it is. That is all.

And out of this little come anti-glare glasses, the mirrors of lasers, the filters of fluorescence microscopes, the colours of some beetles and the windows that keep heat in. Nature uses the trick too: mother-of-pearl shimmers because of thin layers.

The best part: for films there is an <strong>exact formula</strong>. No approximations, no hours of waiting. In this series a design is calculated while you move a slider. So we can really watch the search methods. In this part we first build by hand, with understanding. Then we let go of the steering wheel a little.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From coloured rings to stacks that grow.', 'The points are in order but not to scale.')),
 ('Two Echoes That Cancel', '''
Glass reflects about 4% of the light that hits it. Put a film on it, and there are <strong>two</strong> echoes: one from the front of the film and one from its back. The second has a longer way and arrives a little later.

One can draw each echo as an <strong>arrow</strong>. Its length says how strong it is, and its direction says at which point of its swing the wave is. What we see is the sum of the two arrows.

If the second echo is late by exactly half a wave, its arrow points the opposite way. As the light crosses the film there and back, the film must be a <strong>quarter of a wave</strong> thick, measured inside the film. For green light and an index of 1.38 that is 100 nanometres.

For complete silence both arrows must also be <strong>equally long</strong>. This needs an index between air and glass: the square root of 1.52, or 1.23. Magnesium fluoride with 1.38 comes close enough to push 4.3% down to 1.3%.

And the light that no longer comes back? It goes through. A coat does not swallow glare, it <strong>lets more light in</strong>. That is why camera lenses are coated.''', ('echo', 'Two arrows.', 'Make the amber arrow as short as you can.')),
 ('A Mirror Without Metal', '''
Now turn the trick round. If echoes can cancel, they can also <strong>agree</strong>. Stack two kinds of clear film in turn, each a quarter wave thick. Each boundary sends back a small echo, and now all of them arrive in step.

With four pairs more than four fifths of the light already comes back, with ten more than 99%. Silver manages about 95 to 98% and turns the rest into heat. In a strong laser that would be its death.

Two rules one can read off at once. <strong>More pairs</strong> make the mirror stronger. <strong>More contrast</strong> between the two materials makes the band of reflected colours wider. Outside this band there is a wild up and down of small ripples. They matter later.

How does one calculate a hundred echoes of echoes? In 1950 Florin Abelès published a wonderfully neat way. Each layer becomes a small table of four numbers, a matrix. To stack layers, one <strong>multiplies the tables</strong>. At the end one reads the reflection from the product. This is the <strong>transfer matrix method</strong>, and every figure in this part uses it.''', ('mirror', 'Clear layers, bright mirror.', 'Add pairs. Then compare the two kinds of contrast.')),
 ('A Room for One Colour', '''
Here is a riddle. Take two such mirrors, each of which stops green light. Put them one behind the other with a little room between them. How much green gets through?

With the right room: <strong>all of it</strong>, at one exact colour. A wave that fits into the room goes to and fro and builds up, until as much leaks out forwards as comes in. All its neighbours are turned away. One gets a filter with a single sharp line.

Better mirrors make the line narrower, because the light goes round more often and even a small misfit adds up. Change the room by a few nanometres, and the line <strong>wanders</strong>. Such filters pick out single colours in telescopes and sensors, and the same idea bent into a circle is a <a href="ring-resonators.html">ring resonator</a> on a chip.

Notice how we have designed so far: with <strong>ideas</strong>. Quarter wave, in step, room. Each idea gives a family of designs with two or three sliders. That is the classical art. It is clear and quick, but it only reaches what somebody has thought of.''', ('room', 'The fitting wave.', 'Shift the line to 530 nm. Then make it narrower.')),
 ('Growing with Needles', '''
What if no idea fits? Suppose one wants to reflect 510 to 590 nanometres and let everything else pass, without ripples. How many layers, and how thick?

A wonderfully simple method came from Moscow. Begin with one thick, boring layer. Now ask at every place: what would happen if I inserted a <strong>hair-thin layer</strong> of the other material here? For each place one calculates whether the error would rise or fall. That gives a curve. Where it is lowest, one sticks in the needle. Then all thicknesses are adjusted until nothing gets better, and one asks again. [[tikhonravov1996]]

Press the button a few times and watch. The stack <strong>grows by itself</strong>, and nobody has told it how many layers it needs. What emerges has a certain likeness to a quarter-wave mirror, but it is irregular. The irregularities are what smooths the ripples.

At some point no needle helps anywhere. The method stops. Is this now the best of all stacks? No. It is only better than all its <strong>neighbours</strong>. This small word neighbours is the subject of the next part.''', ('needle', 'A stack that grows.', 'Press the button several times.')),
 ('From Art to Search', '''
Look back at how the work changed. With two arrows we <strong>understood</strong> everything. With the mirror we had a rule. With the needle we only had a direction: here it gets better.

That is the pattern of this series. The more freedom one gives a design, the less one understands the result, and the better it can become. Filters for microscopes with a hundred and more layers are made like this, and nobody can say what layer 47 is good for.

Still the understanding is not lost. The best designers start the machine from a <strong>sensible design</strong>, and they look at the result and ask whether it makes sense. We shall see that a good start is often worth more than a clever method.

But what does it mean exactly to go where it gets better? How large should a step be? And what does one do at the bottom of a valley when there is a deeper one next door? On to <a href="lost-in-the-mountains.html">Part 3</a>.''', None)]
problems = [
 ('Coat for red', 'How thick is a quarter-wave film of index 1.38 for 650 nm?', '650 ÷ (4 × 1.38) = 118 nm.'),
 ('Echo of glass', 'At a boundary the share ((n − 1)/(n + 1))² comes back. Calculate it for glass with n = 1.52 and for silicon with n = 3.5.', 'Glass: (0.52/2.52)² = 4.3%. Silicon: (2.5/4.5)² = 31%.'),
 ('Best coat for silicon', 'Which index should a coat on silicon have?', '√3.5 = 1.87. Silicon nitride comes close with about 2, which is why solar cells look dark blue.'),
 ('Mirror by hand', 'A stack of N pairs on glass gives R = ((Y − 1)/(Y + 1))² with Y = 1.52 (2.3/1.46)²ᴺ. What is R for N = 4?', '(2.3/1.46)⁸ = 37.9, Y = 57.7, R = (56.7/58.7)² = 93%.'),
 ('Wandering line', 'A filter with a room of half a wave passes 550 nm. Simple theory: the line moves with the thickness of the room, but only by about half as much, because the wave also lives in the mirrors. The room becomes 2% thicker. Where is the line?', 'About 1% further: 555.5 nm.'),
 ('Needles', 'A stack of 600 nm is tested for needles every 2 nm, and each test needs 21 colours. How many calculations of one colour?', '300 × 21 = 6,300. Clever formulas get the same from a single pass.')]
openq = [('How many layers does a wish need?', 'There are rules of thumb and some proofs for simple wishes. In general one finds out by trying.'), ('Can one have a coat for all directions and colours?', 'Tiny cones as on the eyes of moths come close. They are hard to make on large surfaces that get touched and cleaned.'), ('What limits the best mirrors?', 'Traces of absorption and roughness of less than an atom. In detectors of gravitational waves even the warmth trembling in the layers disturbs.')]
tryit = [('Soap film.', 'Dip a wire loop into soapy water and hold it upright. Near the top the film becomes so thin that it looks black. Why?'), ('Oil on a puddle.', 'The colour shows the thickness. Where is the film thickest?'), ('Tilt a CD case or coated glasses.', 'The colour of the reflection moves towards blue. The echoes meet differently at a slant.'), ('Count reflections.', 'Hold a lamp in front of a double-glazed window. How many images are there, and has one of them a different colour?')]
myths = [('An anti-glare coat swallows the reflection.', 'It lets the light through.'), ('The best mirrors are made of silver.', 'Stacks of clear layers reflect more.'), ('Two mirrors stop more light than one.', 'At the colour that fits the room they let it pass.'), ('More layers are always better.', 'Each layer also brings errors, time and cost.')]
keys = ['A film gives two echoes, and the thickness decides whether they cancel.', 'A quarter wave removes glare, many of them in turn make a mirror.', 'Between two mirrors only waves that fit can pass.', 'The transfer matrix method calculates any stack exactly.', 'The needle method adds layers where they help most.']
quiz_intro = 'Ten quick questions on thin layers.'
people = [
 ('Thomas Young', '1773–1829<br>England', 'Colours of thin films as waves (1802)', 'Also helped to decipher Egyptian writing.'),
 ('Florin Abelès', '1922–2005<br>Romania and France', 'The matrix method for layers (1950)', 'The method is used for light, X-rays and neutrons.'),
 ('Alexander Tikhonravov', 'Russia', 'The needle method', 'Led a computing centre at the university in Moscow.'),
 ('Katharine Blodgett', '1898–1979<br>United States', 'Glass without glare (1938)', 'Used the colour of a film to read off its thickness.')]
REFS = {
 'tikhonravov1996': ref('Tikhonravov, A. V., Trubetskov, M. K. &amp; DeBell, G. W.', 1996, 'Application of the needle optimization technique to the design of optical coatings', '<em>Applied Optics</em>, 35: 5493–5508.')}
glossary = [
 G('Transfer matrix method', 'An exact calculation for stacks of layers in which each layer is a small table of numbers and the stack is their product.', 'matrix method'),
 G('Needle method', 'A way of designing films in which a very thin new layer is inserted where it helps most, and then all thicknesses are improved.')]
