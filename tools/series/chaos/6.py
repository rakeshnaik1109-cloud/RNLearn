title = 'The Butterfly'
summary = 'Three equations for warm air, a rounded number and a coffee break. How Edward Lorenz found the first strange attractor, and what the butterfly really has to do with the weather.'
stand = 'In the winter of 1961 a meteorologist types three decimals instead of six and goes for a coffee. When he comes back, the weather in his computer is a different one.'
tags = ['chaos', 'weather', 'Lorenz attractor', 'physics']
glance = (
 'where Lorenz’s three equations come from, what a strange attractor is, how fast errors grow on it, why some weather can be foretold better than other weather, and what the famous butterfly means.',
 'Parts 1, 2 and 5. For the weather itself see <a href="heat-weather-and-climate.html">Heat, Weather and Climate</a>.',
 'four interactive figures: the attractor from all sides, two almost equal starts, a cloud of forecasts, and a hidden rule, plus six worked problems.')
sections = [
 ('Three Decimals', '''
Edward Lorenz had a computer in his office at the Massachusetts Institute of Technology, as large as a desk and very noisy. On it he had built a toy weather with twelve quantities. In 1961 he wanted to look at one stretch again. To save time he did not start at the beginning but typed in the numbers from a printout in the middle.

When he came back, the new weather agreed with the old one at first. Then it deviated, and before long the two had nothing in common. He first thought of a broken valve. Then he understood. The machine calculated with <strong>six</strong> decimals but printed only <strong>three</strong>. He had typed in the rounded numbers. A difference of less than one part in a thousand had changed everything.

He at once drew the conclusion that mattered to him as a meteorologist. If the real atmosphere behaved like this, then long-range forecasts were impossible, for nobody will ever measure the wind to a thousandth. It is a rare thing for someone to find the proof of the limits of one’s own trade, and to be pleased about it.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From weather by hand to a proof, 1922 to 1999.', 'The points are in order but not to scale.')),
 ('Three Equations for Warm Air', '''
Lorenz now searched for the smallest system that does such a thing. A colleague, Barry Saltzman, was calculating how a layer of air heated from below begins to <strong>turn over</strong> in rolls. Lorenz cut it down to three quantities. One says how fast the air circulates, one how different the rising and sinking air are in temperature, and one how far the layering deviates from the simple state. [[lorenz1963]] The equations are short enough for a T-shirt, and they contain just two products. Without those there would be no chaos.

The knob r says how strongly one heats. If one heats little, the air is at rest. A little more, and it turns steadily, either clockwise or counterclockwise. At r = 28, the value that Lorenz chose, it turns a few times one way, hesitates, turns a few times the other way, and <strong>never</strong> in the same sequence.

Draw the three numbers as a point in space and follow it. A shape emerges with two wings, like a mask or a butterfly. The point circles on one wing, then on the other. It never crosses its own path, never returns to an earlier place, and yet never leaves the shape. The numerical work and the first drawings were done by Ellen Fetter, whom Lorenz thanks at the end of his paper.''', ('wings', 'The attractor.', 'Turn it round, and change the heating. Below 24.7 the air can settle to steady rolls.')),
 ('A Strange Attractor', '''
In Part 2 we got to know attractors: points where everything comes to rest. In Part 4 we met loops. This here is a <strong>third</strong> kind. It attracts: start anywhere, and after a short while you are on it. But on it two neighbours move <strong>apart</strong>. In 1971 David Ruelle and Floris Takens gave such shapes the fine name <strong>strange attractor</strong>. [[ruelle1971]] They had never seen Lorenz’s picture. They were thinking of turbulence.

How can something attract and drive apart at once? It is like kneading dough. One <strong>stretches</strong> it, and neighbouring raisins move apart. One <strong>folds</strong> it, and everything stays on the table. Stretch and fold, again and again. The stretching brings chaos, the folding keeps it within bounds.

Lorenz’s equations also shrink every volume, by a factor of about a million in each unit of time. So the shape has no volume at all. But it is more than a surface, for it consists of infinitely many layers, as fine as puff pastry. How to measure something like that is the subject of Part 8. That the shape is really what the computer shows, and not an effect of rounding, was not proved until 1999, by Warwick Tucker. [[tucker1999]]''', None),
 ('Two Twins', '''
Let us repeat Lorenz’s mishap. Two starts, differing by one part in a thousand, or in a million. For a while the two curves lie exactly on top of each other. Then they part. Now plot the <strong>distance</strong> not normally but in powers of ten. Out of the confusion comes a straight line, a little ragged. That is exponential growth.

Its slope is the <strong>Lyapunov exponent</strong>, for this system 0.906. So the distance doubles in about 0.77 units of time, while one turn round a wing takes about 0.65. At the top the line bends and stays level. The error is now as large as the attractor. The twins have become strangers. More they cannot do, for both remain on the same shape.

Two things are worth remembering. First: whoever improves the start by a factor of a thousand gains the <strong>same</strong> few units of time every time. Second: the <strong>shape</strong> does not depend on the start. Both twins draw the same butterfly, only in another order. The path is unpredictable, the picture is not. In exactly this sense the weather in May ten years hence is unknown, but the climate can be calculated.''', ('twins', 'The twins part.', 'Choose how small the first difference is. Above: one of the three numbers. Below: the distance in powers of ten.')),
 ('Not All Days Are Equal', '''
The slope of 0.906 is an <strong>average</strong>. On some parts of the attractor neighbours stay together for a long time, on others they are torn apart at once. At the place where the two wings meet, a hair’s breadth decides whether one goes left or right.

One can see this by letting a whole <strong>cloud</strong> of points start instead of one. The cloud stands for our ignorance: we know the state only roughly. If it starts in a good place, it still holds together after several turns. If it starts in a bad one, it is torn in two almost at once, and soon the points are spread over both wings.

For the weather forecast this is of great practical value. Tim Palmer and others drew the conclusion from it: do not calculate one forecast but <strong>fifty</strong>, with slightly different starts. If all go the same way, one may be confident. If they scatter, one should say so. [[palmer1993]] The European centre has worked in this way since 1992. The “70 per cent chance of rain” in your telephone comes from such a cloud.''', ('cloud', 'A cloud of forecasts.', 'Three hundred starts, close together. Choose where they begin and let time run.')),
 ('The Rule in the Whirl', '''
Is there still any order in the sequence of turns? Lorenz had a brilliant idea. He noted only the <strong>highest</strong> value of the third number in every turn, one after another, a list of apparently random numbers. Then he did what we did in Part 1 with the dice. He plotted each peak against the last one.

The result was no cloud but a <strong>sharp tent</strong>. If one knows one peak, one knows the next. The whole whirl in space can be boiled down, almost exactly, to a rule like the one in Part 5. A flowing motion thus conceals a leaping one.

And one sees at a glance why nothing here ever settles. The tent is steeper than 45 degrees everywhere, both going up and coming down. So every error grows with each turn, and no cycle can be stable. Lorenz himself was cautious with the word proof. But with this drawing he had understood why his weather could not repeat itself.''', ('tent', 'Order among the peaks.', 'First the peaks in turn, then each peak against the one before. The red step shows how the next one follows.')),
 ('What About the Butterfly?', '''
In 1972 Lorenz was to give a talk and had not sent in a title. The convener, Philip Merilees, made one up: “Does the flap of a butterfly’s wings in Brazil set off a tornado in Texas?” [[lorenz1972]] The butterfly has never got rid of it since. But what is the answer?

Lorenz did <strong>not</strong> claim that butterflies cause storms. If one flap can cause a tornado, he said, another can just as well prevent it. And there are countless butterflies, not to mention people. Over the years they make tornadoes neither more frequent nor rarer. They only shuffle <strong>when</strong> and <strong>where</strong>. The point is not that small things are powerful. It is that we shall never know all the small things.

There is even a sharper version of the thought. In 1969 Lorenz argued that in the real atmosphere the smallest whirls disturb the slightly larger ones faster and faster, the smaller they are. Then better measurements would not simply buy a few more days each time. The gains would add up to a <strong>finite</strong> limit, about two weeks, whatever one measures. [[palmer2014]] Computations with fine modern models point in the same direction, although the exact figure is debated. [[zhang2019]]''', None)]
problems = [
 ('Doubling time', 'The Lyapunov exponent is 0.906. In what time does a distance double?', 'ln 2/0.906 = 0.765 units of time.'),
 ('Lorenz’s mishap', 'How long until an error of 0.0005 grows to 10, about the size of the wings?', 'ln(10/0.0005)/0.906 = 9.90/0.906 = 11 units of time, or about 17 turns.'),
 ('Better', 'What if it is only 0.0000005?', 'A factor of 1000 more: ln 1000/0.906 = 7.6 units longer, about 18.5.'),
 ('Shrinking', 'Volumes shrink at the rate 10 + 1 + 8/3. By what factor in one unit of time?', 'The rate is 13.67, and e^13.67 is about 860,000.'),
 ('Steady rolls', 'For r > 1 there are resting points at x = y = ±√(8/3·(r − 1)), z = r − 1. Where for r = 28?', 'x = y = ±√72 = ±8.49 and z = 27. These are the centres of the two wings.'),
 ('Fifty forecasts', '35 of 50 calculations bring rain. What does the forecast say, and what does it not say?', 'A chance of 70 %. It does not say that it will rain for 70 % of the day or in 70 % of the region.')]
openq = [('A hard limit?', 'Is there really a finite horizon for the weather, however exactly one measures? For the full equations of flow this is not proved.'), ('Good days.', 'How can one tell in advance on which days the forecast will hold?'), ('Machines that learn.', 'New forecasts by neural networks rival the best models. Do they know the butterfly? In a first test one of them did not. [[selz2023]]')]
tryit = [('From the side.', 'In Figure 3, turn the attractor until it looks as thin as a leaf.'), ('Buy time.', 'In Figure 4, make the first difference a thousand times smaller. How much longer do the twins stay together?'), ('Good and bad days.', 'In Figure 5, compare the three starts at time 1.'), ('Knead.', 'Draw two dots close together on dough. Roll it out and fold it ten times. Where are the dots now?')]
myths = [('A butterfly can cause a tornado.', 'It can change when and where. It creates no energy.'), ('Because of chaos one cannot say anything about the climate.', 'The path is unpredictable, but the shape of the attractor is not.'), ('A forecast is either right or wrong.', 'A good forecast also says how sure it is.'), ('Lorenz’s equations describe the weather.', 'They are a caricature of one roll of air. Their value lies in what they reveal.')]
keys = ['Lorenz found in 1961 that a rounded number changed his whole computer weather.', 'A strange attractor draws paths in, and yet neighbouring paths on it move apart.', 'Stretching makes chaos, folding keeps it within bounds.', 'How long a forecast holds depends on where one starts. That is why one calculates many.', 'The butterfly changes the order of events, not their frequency.']
quiz_intro = 'Ten quick questions on wings and weather.'
people = [
 ('Edward Lorenz', '1917–2008<br>United States', 'Deterministic nonperiodic flow (1963)', 'Published his discovery in a meteorological journal, where mathematicians overlooked it for years.'),
 ('Barry Saltzman', '1931–2001<br>United States', 'Equations of convection (1962)', 'Showed Lorenz a solution that refused to settle down.'),
 ('Floris Takens', '1940–2010<br>Netherlands', 'Strange attractors (1971)', 'Later showed how to reconstruct an attractor from a single series of measurements.'),
 ('David Ruelle', 'Belgium and France', 'Strange attractors and turbulence (1971)', 'Suspected that a few rhythms are enough for turbulence to begin.')]
REFS = {
 'lorenz1963': ref('Lorenz, E. N.', 1963, 'Deterministic nonperiodic flow', '<em>Journal of the Atmospheric Sciences</em>, 20: 130–141.'),
 'lorenz1972': ref('Lorenz, E. N.', 1972, 'Predictability: does the flap of a butterfly’s wings in Brazil set off a tornado in Texas?', 'Talk at the meeting of the American Association for the Advancement of Science, Washington.'),
 'ruelle1971': ref('Ruelle, D. &amp; Takens, F.', 1971, 'On the nature of turbulence', '<em>Communications in Mathematical Physics</em>, 20: 167–192.'),
 'palmer1993': ref('Palmer, T. N.', 1993, 'Extended-range atmospheric prediction and the Lorenz model', '<em>Bulletin of the American Meteorological Society</em>, 74: 49–65.'),
 'tucker1999': ref('Tucker, W.', 1999, 'The Lorenz attractor exists', '<em>Comptes Rendus de l’Académie des Sciences</em>, 328: 1197–1202.'),
 'palmer2014': ref('Palmer, T. N., Döring, A. &amp; Seregin, G.', 2014, 'The real butterfly effect', '<em>Nonlinearity</em>, 27: R123–R141.'),
 'zhang2019': ref('Zhang, F., Sun, Y. Q., Magnusson, L. <em>et al.</em>', 2019, 'What is the predictability limit of midlatitude weather?', '<em>Journal of the Atmospheric Sciences</em>, 76: 1077–1091.'),
 'selz2023': ref('Selz, T. &amp; Craig, G. C.', 2023, 'Can artificial intelligence-based weather prediction models simulate the butterfly effect?', '<em>Geophysical Research Letters</em>, 50: e2023GL105747.')}
glossary = [
 G('Strange attractor', 'A shape in phase space that attracts all paths nearby, although neighbouring paths on it move apart.', 'strange attractors'),
 G('Butterfly effect', 'The popular name for the great effect of small differences at the start on the later course of a chaotic system.')]
