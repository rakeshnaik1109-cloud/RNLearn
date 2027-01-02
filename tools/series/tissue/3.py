title = 'A Banana Through the Head'
summary = 'Red light gets through bone. With lamps and sensors on the scalp one can watch a brain at work, even that of a newborn baby. How it works, how deep it goes, and what can fool it.'
stand = 'Frans Jöbsis wanted to study one enzyme that contains copper. To do so, light just beyond the red had to pass through living tissue. It passed through far more of it than anybody had expected.'
tags = ['biophotonics', 'brain', 'near infrared', 'oxygen', 'medicine']
glance = (
 'why light takes a curved path through the head, how a clock for billionths of a second looks deeper, how blood betrays thinking, and where the lamp has to sit.',
 'Parts 1 and 2.',
 'four interactive figures: the banana, a stopwatch for light, a brain tapping its fingers and the best distance, plus six worked problems.')
sections = [
 ('Through the Skull', '''
Bone is white. After <a href="why-milk-is-white.html">Part 1</a> you know what this means: it scatters strongly but swallows <strong>little</strong>. So light can get through.

Frans Jöbsis was after an enzyme with which cells use oxygen. It swallows light just beyond the red. The search for it led to something larger: this light passes even the <strong>skull</strong>. In 1977 the first measurements were published. One could follow how much oxygen the blood in the head carried, without any cut. [[jobsis1977]] The patient feels nothing. The light is weaker than sunshine on the forehead.

It sounds like magic, but it has narrow limits. One does not get a picture of the brain, only a <strong>blurred patch</strong>, and only of the outermost layer. What is special is something else: the lamps are small, silent and light. One can wear them as a cap, while walking, talking, or as a baby on the arm.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a lamp to a cap.', 'The points are in order but not to scale.')),
 ('Why a Banana?', '''
One puts a lamp on the head and a sensor three centimetres away. Which way did the light take that arrives there?

Not the direct one along the surface: light that stays close to the surface finds its way out long before. And not a very deep one either: light that gets too deep wanders too far and is swallowed. What is left is an <strong>arc</strong>, thick in the middle and narrow at the ends. Everybody in the field calls it the banana.

The further apart the lamp and the sensor, the deeper the arc. But there is a price. Each additional centimetre costs a factor of <strong>ten or more</strong> in light. At a distance of six centimetres there is almost nothing left to count.

A limit follows from this that no better lamp can shift by much: from outside, in adults, one sees about the first centimetre of the brain. The grey matter of the folds near the surface is just within reach. The deep parts are not.''', ('banana', 'Where has the light been?', 'Move the sensor away and watch the depth.')),
 ('A Stopwatch for Light', '''
There is a second way of getting deeper: <strong>waiting</strong>.

One sends a flash that lasts only some trillionths of a second. The light does not come back all at once but smeared out over several billionths. The early photons took a short way near the surface. The late ones wandered for a long time, and whoever wanders for a long time also gets <strong>deep</strong>. So one simply ignores the first ones.

The formula for this was found in 1989. [[patterson1989]] It also shows something else: from the shape of the curve one can read off absorption and scattering <strong>separately</strong>. The rising part tells about scattering, the long tail about absorption. With a lamp that shines steadily this is not possible. A little more scattering and a little less absorption look the same there.

By the way, light in the head covers about six or seven times the direct distance. Anyone who wants to calculate how much blood is there must know this detour.''', ('clock', 'Early light and late light.', 'Ignore the first photons.')),
 ('What a Thought Looks Like', '''
When you tap your fingers, a patch of brain the size of a coin gets to work. It needs oxygen. After two or three seconds the vessels widen, and now something curious happens: <strong>more</strong> fresh blood arrives than is needed. Blood with oxygen increases, and blood without it is washed away.

With two colours one sees both. This is the same signal that an MRI scanner uses (see <a href="watching-the-brain-at-work.html">Watching the Brain at Work</a>), only coarser and much cheaper.

Two things are in the way. Firstly the body is never at rest: pulse, breathing and slow waves of blood pressure are often larger than the answer of the brain. One has to <strong>repeat</strong> and average. Secondly the light passes the <strong>scalp</strong> twice, and it blushes with excitement. Many early studies measured warm foreheads instead of thoughts. What helps is a second sensor very close to the lamp, which sees only the skin, so that one can subtract it.''', ('think', 'Brain or blush?', 'Try it with and without the second sensor.')),
 ('Where to Put the Lamp', '''
Where does the sensor go? Too close, and it sees only skin. Too far away, and it hardly gets any light. In between there is a best distance, and for adults it is about <strong>three to four centimetres</strong>.

In newborn babies skin and bone together are only about half a centimetre thick. So one gets more brain with less distance. That is why the method is used most there. In 2003 researchers in Italy and France showed that the left half of the brain of babies <strong>a few days old</strong> reacts more strongly to speech than to speech played backwards. [[pena2003]] Nobody would have put these children into a noisy scanner for that.

In intensive care such sensors watch whether the brains of premature babies get enough oxygen. Whether this improves their lives in the long run has been tested in large trials, and so far the answer is disappointing: the numbers look better, but the children do not clearly do so.''', ('best', 'The best distance.', 'Compare a baby and an adult.')),
 ('Blurred but Useful', '''
Light that wanders gives a rough map, not a photograph. More lamps and sensors help, and with a clock and much computing one gets pictures with patches of about one centimetre. Breasts, muscles and joints are examined in this way too.

For many questions that is enough. Is the brain getting oxygen? Which half of the brain is listening? Does the muscle tire?

But what if one wants more? What if one does not accept that light loses its way? Scattering looks like chance, but it is not. It follows fixed rules, and whoever knows them can <strong>undo</strong> them. On to <a href="unscrambling-light.html">Part 4</a>.''', None)]
problems = [
 ('Detour', 'Light needs 0.84 billionths of a second to a sensor 3 cm away. How long is its way (21.4 cm per billionth of a second in tissue)?', '18 cm: six times the distance.'),
 ('Deep and late', 'The depth grows with the square root of time. At 1 ns it is 1.5 cm. And at 4 ns?', '3 cm.'),
 ('Averaging', 'The slow waves are three times as large as the answer. How many repeats until they are a third of it?', 'They must shrink nine times, so 9² = 81 repeats.'),
 ('Two lamps', 'At 760 nm blood with oxygen counts 586 and without 1,549 units. With oxygen +1, without −0.4: does this lamp get brighter or darker?', '586 − 620 = −34: it gets minimally brighter.'),
 ('Photons', 'At 3 cm a sensor gets a million photons per measurement. How precise is it at best? And with 10,000?', '1/√N: 0.1% and 1%.'),
 ('Price', 'Suppose each centimetre costs a factor of ten. How much brighter must a lamp be for 5 cm instead of 3 cm?', 'A hundred times. Then the skin would get too warm.')]
openq = [('Can one read thoughts with it?', 'One can tell apart simple states, such as rest and mental arithmetic, and helps some paralysed people to answer yes or no. Nobody reads sentences this way.'), ('How much does a clock help in everyday use?', 'Chips that count single photons with a stopwatch have become cheap, and helmets with them exist. Whether they really see more of the brain is being tested.'), ('How does one deal with hair?', 'Dark hair swallows much light. Studies therefore often leave out people with thick dark hair, which distorts the results. New probes try to get between the hairs.')]
tryit = [('Head of a doll.', 'Put a torch behind a thick slice of turnip or a bar of soap. How far to the side does it still glow?'), ('Red or green?', 'Repeat this with red and with green light. Use a phone display in a dark room.'), ('Time of an echo.', 'Light covers 21 cm in a billionth of a second in tissue. How far does sound get in air in the same time?'), ('Make a banana.', 'Draw 20 random walks on squared paper that start at one point of the edge and end when they leave. Which ones come out three squares further on?')]
myths = [('Light cannot get through bone.', 'Bone scatters strongly but swallows little. Red light passes it.'), ('One sees the brain as in a photo.', 'One sees a blurred patch about a centimetre or more in size.'), ('If blood flows, somebody is thinking.', 'It can also be the skin blushing.'), ('More distance is always better.', 'Beyond about four centimetres hardly any light arrives.')]
keys = ['Light between lamp and sensor takes the path of a banana.', 'More distance means more depth but at least ten times less light per centimetre.', 'Late light has been deeper.', 'Where the brain works, blood with oxygen increases and blood without it decreases.', 'The skin is part of every measurement and must be subtracted.']
quiz_intro = 'Ten quick questions on light in the head.'
people = [
 ('Frans Jöbsis', 'Netherlands and United States', 'The near-infrared window into the body (1977)', 'Was looking for an enzyme and found a way into the head.'),
 ('Britton Chance', '1913–2010<br>United States', 'Light with a clock in tissue', 'Also won an Olympic gold medal in sailing in 1952.'),
 ('David Delpy', 'United Kingdom', 'The detour of light (1988)', 'Measured how long light takes through a head.'),
 ('Jacques Mehler', '1936–2020<br>Spain, Argentina, France and Italy', 'What newborn babies know about language', 'One of the minds behind the study of 2003.')]
REFS = {
 'jobsis1977': ref('Jöbsis, F. F.', 1977, 'Noninvasive, infrared monitoring of cerebral and myocardial oxygen sufficiency and circulatory parameters', '<em>Science</em>, 198: 1264–1267.'),
 'patterson1989': ref('Patterson, M. S., Chance, B. &amp; Wilson, B. C.', 1989, 'Time resolved reflectance and transmittance for the noninvasive measurement of tissue optical properties', '<em>Applied Optics</em>, 28: 2331–2336.'),
 'pena2003': ref('Peña, M. et al.', 2003, 'Sounds and silence: an optical topography study of language recognition at birth', '<em>Proceedings of the National Academy of Sciences</em>, 100: 11702–11705.')}
glossary = [
 G('Near-infrared spectroscopy', 'Measuring blood and oxygen in tissue with light just beyond the red, which gets several centimetres deep.', 'NIRS'),
 G('Diffuse light', 'Light that has been scattered so often that it has forgotten its original direction and wanders through a material at random.')]
