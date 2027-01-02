title = 'A Needle in a Drop of Blood'
summary = 'After a heart attack, one molecule in a billion gives the patient away. Biosensors find it with a trap, a surface that light feels and a good deal of patience. What sets the limit, and who crosses it?'
stand = 'A company promised hundreds of tests from one drop of blood and was worth nine billion dollars. Physics could have warned the investors: for some questions there are simply too few molecules in one drop.'
tags = ['biophotonics', 'biosensor', 'diagnostics', 'blood', 'measurement']
glance = (
 'how many molecules there are in a drop, why most of them never reach the sensor, how to keep the wrong ones away, how near light has to look, and what a limit of detection really means.',
 'None. Weighing with Light in the series Plasmonics helps.',
 'four interactive figures: a drop with very few molecules, rivals in the blood, light with a short reach and a limit that one can calculate, plus six worked problems.')
sections = [
 ('One in a Billion', '''
Somebody comes to hospital with pain in the chest. Is it the heart? If heart muscle dies, a protein gets into the blood that otherwise occurs only there: <strong>troponin</strong>. Doctors begin to worry at about 14 billionths of a gram per litre.

Blood, on the other hand, contains about 40 <strong>grams</strong> of the protein albumin per litre. So for each troponin there are about a billion other proteins. It is like looking for one particular person among the whole population of the Earth, in a few minutes, without asking everybody.

A <strong>biosensor</strong> does this with two parts. One is a <strong>trap</strong>, mostly an antibody, that holds on to this one molecule. The other is something that <strong>notices</strong> when something is caught. Light is very good at this. A thin gold film, a ring of glass on a chip or a gold particle reacts when a layer of molecules settles on it. The first such light sensor for proteins was shown in Sweden in 1983. [[liedberg1983]] How it works is explained in <a href="weighing-with-light.html">Weighing with Light</a>.

This part asks something different: what is the <strong>limit</strong>?''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From an electrode for sugar to a warning about watches.', 'The points are in order but not to scale.')),
 ('Counting Before Measuring', '''
First comes the simplest question of all: how many are there <strong>in the drop</strong>? One multiplies the concentration by the volume. With troponin there are many millions even in a small drop. With a virus at the beginning of an infection it may be three. And if there are on average three, then by pure chance there are <strong>none at all</strong> in one drop in twenty. Against this no technology in the world helps, only more blood.

The second question is: do they <strong>arrive</strong>? Molecules in a liquid that stands still wander at random. A protein needs about a minute for a tenth of a millimetre, a quarter of an hour for half a millimetre and an hour for one. The smaller the sensor, the longer one waits until something happens to bump into it. Sensors the size of a single wire are therefore not automatically better, although this was believed for a long time. [[squires2008]]

So good devices let the liquid <strong>flow</strong>, mix it, or bring the trap to the molecule, on small magnetic beads.''', ('drop', 'How many are in there?', 'Change concentration and volume.')),
 ('Rivals', '''
A trap does not hold for ever. Molecules come and go, and how many sit on the surface depends on how strongly it <strong>binds</strong>. At a certain concentration half of the traps are full. Good antibodies reach that at a billionth of a mole per litre.

The real enemy is something else: everything that sticks <strong>although it does not belong</strong>. Of a billion wrong molecules only one in a million needs to get stuck, and still there are a thousand wrong ones for each right one.

One does two things about it. One covers the gaps with a slippery layer on which proteins cannot get a grip. And one uses a <strong>second trap</strong> that grabs another place on the same molecule and brings along a marker. Only what is held by both counts. A wrong molecule would have to be unlucky twice. This is the principle of the pregnancy test and of almost every laboratory test.

That is why a sensor that works in clean water is worth little at first. The test is real <strong>blood</strong>.''', ('rivals', 'Right and wrong molecules.', 'How much of the surface each of them occupies. Improve the surface and add a second antibody.')),
 ('Light with a Short Reach', '''
A surface sensor works with light that sticks to the surface and fades away after a short distance, the <strong>evanescent</strong> light. It feels only what is in this layer.

How thick should it be? A gold film feels about 100 to 200 nanometres. A protein is five in size. So most of the layer is filled with <strong>water</strong>, and every fluctuation in temperature changes the water and looks like a signal. One hundredth of a degree already disturbs.

A gold particle feels only about ten nanometres. There the protein fills half of the sensitive layer, and the water hardly matters. But for a <strong>virus</strong> of 100 nanometres such a particle is short-sighted: it notices only the feet.

So the rule is: the reach should fit the <strong>size</strong> of what one is looking for. Besides, one always measures next to it a second spot <strong>without a trap</strong> and subtracts it. Temperature affects both, the catch only one.''', ('reach', 'How far should the light reach?', 'Choose what you are looking for.')),
 ('When Is Something Found?', '''
Every device shows something even when there is nothing. This <strong>blank value</strong> fluctuates. So one measures it many times and agrees: something counts as found only if it lies clearly above it, usually by <strong>three</strong> times the fluctuation. From this follows the <strong>limit of detection</strong>.

This number looks like a property of the device, but it can be made prettier. In water instead of blood it is lower. With three blanks instead of twenty one may be lucky. And “found” does not mean “measured”: at the limit the value is uncertain by a third, and half of the samples that contain exactly this amount are missed. For a reliable number one needs about three times as much.

In advertising one reads “detects single molecules”. Ask in return: in <strong>blood</strong>? How <strong>often</strong> out of twenty? And how long does it <strong>take</strong>?''', ('limit', 'Found or not?', 'Change the fluctuation and the number of blanks.')),
 ('A Watch That Measures Sugar?', '''
Millions of people with diabetes wear a sensor on the arm that measures sugar every few minutes. It works with chemistry and a tiny needle. Would it not be possible with <strong>light</strong> from a watch, without a needle?

People have been trying for forty years. Sugar swallows very little infrared light, water at the same place very much, and skin, temperature and pressure change the signal more than the sugar does. In February 2024 the American authority warned that it has <strong>not approved a single</strong> watch or ring that measures sugar without piercing the skin, and that anyone who relies on one may inject the wrong amount of insulin. [[fda2024]]

So light does not always win. It wins where one helps it with a good trap. And one more thing: until now light has been a <strong>messenger</strong> that looks and reports. But it can also push, hold and pull. On to <a href="fingers-made-of-light.html">Part 8</a>.''', None)]
problems = [
 ('Troponin', '14 ng per litre, 37,000 g per mole. How many molecules are there in 10 µl?', '14 × 10⁻⁹/37,000 = 3.8 × 10⁻¹³ mol/l. Times 10⁻⁵ l times 6 × 10²³: about 2.3 million.'),
 ('Three viruses', 'On average there are 3 viruses in a sample. How often is there none?', 'e^−3 = 5%.'),
 ('Wandering', 'A protein diffuses with 100 µm² per second. How long for 0.1 mm (x² = 2Dt)? And for 1 mm?', '10,000/200 = 50 s. And 100 times as long: 83 minutes.'),
 ('Half full', 'The trap is half full at 1 nmol/l. What share is occupied at 0.01 nmol/l?', '0.01/(1 + 0.01) ≈ 1%.'),
 ('Two traps', 'One wrong molecule in 10⁵ sticks to the first trap, one in 10⁴ is also grabbed by the second. What share of the wrong ones is left?', 'One in 10⁹.'),
 ('Limit', 'Blank value 10 ± 2, signal 4 per pmol/l. What is the limit of detection?', '3 × 2/4 = 1.5 pmol/l.')]
openq = [('Can one count single molecules?', 'Yes: one distributes the sample over thousands of tiny wells and counts those that light up. Some laboratories work this way, but the devices are large and expensive.'), ('Are there better traps than antibodies?', 'Short pieces of DNA and proteins designed by a computer are cheaper and last longer. Whether they work as well in blood is being tested.'), ('What should one measure at all?', 'For many illnesses no single molecule is known that betrays them early. That is often the bigger gap than the sensor.')]
tryit = [('Count in the glass.', 'Dissolve a grain of salt (0.1 mg) in a litre of water. How many molecules are there in a drop? Calculate.'), ('Watch diffusion.', 'Put a drop of ink into water that stands completely still. How far does it get in a minute, in an hour?'), ('Look at a test strip.', 'Where on a used rapid test is the control line? What does it check?'), ('Measure blanks.', 'Weigh the same coin ten times on a kitchen scale. What is three times the fluctuation?')]
myths = [('The smaller the sensor, the better.', 'On a tiny sensor hardly any molecules land.'), ('One drop of blood is enough for everything.', 'For rare molecules there may be none in the drop.'), ('The limit of detection is the smallest amount one can measure.', 'At this limit half of the samples are missed, and the number is rough.'), ('A watch can measure blood sugar with light.', 'So far no such device has been approved.')]
keys = ['A biosensor consists of a trap and something that notices the catch.', 'Concentration times volume says whether there is anything to find at all.', 'Molecules have to reach the sensor, and that often takes longer than binding.', 'Wrong molecules that stick are the main enemy. A second trap helps.', 'The reach of the light should fit the size of what one is looking for.']
quiz_intro = 'Ten quick questions on biosensors.'
people = [
 ('Leland Clark', '1918–2005<br>United States', 'The first biosensor for sugar (1962)', 'Every glucose meter goes back to it.'),
 ('Bo Liedberg', 'Sweden', 'Proteins on a metal film, measured with light (1983)', 'With Claes Nylander and Ingemar Lundström in Linköping.'),
 ('Ingemar Lundström', 'Sweden', 'Sensors between physics and medicine', 'From this work arose a company whose devices stand in many drug laboratories.'),
 ('Scott Manalis', 'United States', 'Weighing single cells, and the limits of sensors (2008)', 'Showed with Todd Squires and Robert Messinger when small sensors disappoint.')]
REFS = {
 'liedberg1983': ref('Liedberg, B., Nylander, C. &amp; Lundström, I.', 1983, 'Surface plasmon resonance for gas detection and biosensing', '<em>Sensors and Actuators</em>, 4: 299–304.'),
 'squires2008': ref('Squires, T. M., Messinger, R. J. &amp; Manalis, S. R.', 2008, 'Making it stick: convection, reaction and diffusion in surface-based biosensors', '<em>Nature Biotechnology</em>, 26: 417–426.'),
 'fda2024': ref('US Food and Drug Administration', 2024, 'Do not use smartwatches or smart rings to measure blood glucose levels', 'Safety communication of 21 February 2024.')}
glossary = [
 G('Biosensor', 'A device that catches certain molecules with a biological trap, such as an antibody, and turns the catch into a measurable signal.', 'biosensors'),
 G('Non-specific binding', 'The sticking of molecules that one is not looking for. It limits how small an amount a sensor can find in blood.'),
 G('Troponin', 'A protein of the heart muscle. If it turns up in the blood, heart muscle has been damaged.')]
