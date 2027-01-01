title = 'A Puzzle of Shadows'
summary = 'Nobody can look at a slice of a living brain. But one can calculate it from a thousand shadows. The mathematics was ready in 1917, and nobody knew what it was good for.'
stand = 'On 1 October 1971 a woman lay down in a strange machine in London. It measured for minutes and calculated overnight. In the morning the surgeon had a picture of the tumour that was going to be removed.'
tags = ['medical imaging', 'computed tomography', 'mathematics', 'x-rays', 'algorithms']
glance = (
 'how a picture can be worked out from shadows, what a sinogram is, why one must sharpen before smearing back, and how one picture can be read as lung, bone or brain.',
 'Part 1.',
 'four interactive figures: a hidden object to reconstruct, a turning body, a slice that appears and a window for the eye, plus six worked problems.')
sections = [
 ('Two Who Did Not Know Each Other', '''
In 1917 the mathematician Johann Radon in Vienna proved a theorem: if one knows the sums along <strong>all</strong> straight lines through a figure, one knows the figure. [[radon1917]] It was pure mathematics. Nobody thought of medicine.

In 1956 the physicist Allan Cormack in Cape Town had to step in at a hospital for a day a week. It annoyed Cormack that radiation treatment was planned as if people were made of water. So Cormack worked out how to calculate the inside from X-rays, published it in 1963, and received <strong>three</strong> requests for copies, one of them from a centre for avalanche research.

Godfrey Hounsfield worked for the record company <strong>EMI</strong> and knew nothing of either of them. Hounsfield’s first apparatus stood on a lathe bed and needed nine days for one measurement. In 1971 the first patient was examined. [[hounsfield1973]] In 1979 both received the Nobel Prize.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a theorem to a beating heart.', 'The points are in order but not to scale.')),
 ('Solve It Yourself', '''
It is a puzzle like those in a newspaper. You see a square of fields. Some are filled, and you do not see which. What you are told is how many there are in each <strong>row</strong> and each <strong>column</strong>. These are the shadows from two directions.

Tap fields until all the sums are right. Sometimes you succeed and yet have a <strong>different</strong> picture from the hidden one: two shadows are not enough. Then add the diagonals.

That is the heart of it. Each further direction excludes possibilities. A real scanner takes about a thousand directions, and instead of “filled” or “empty” it calculates a <strong>number</strong> for each of 250,000 fields.''', ('guess', 'A hidden object.', 'Tap the fields until all sums are right.')),
 ('A Picture Made of Waves', '''
In a scanner tube and detector turn round the patient, in modern ones four times per second. For each angle one gets a shadow profile. Write these profiles one below the other, and you get a strange picture of waves: the <strong>sinogram</strong>.

A small thing at the edge of the body draws a large sine wave. Something in the middle draws a straight line. Everything that is in the body is in it, only <strong>in another form</strong>. The scanner never measures anything else. The slice that the doctor sees has never been photographed by anyone.

A mistake in the apparatus also shows up in a typical way. If one detector element fails, a <strong>ring</strong> appears in the finished picture.''', ('sino', 'Turn and record.', 'Choose an object and watch how the waves arise.')),
 ('Smearing Back', '''
How do you get back? The simplest idea: take each shadow and <strong>smear</strong> it back over the picture in the direction it came from. Where many smears cross, there is something.

It works, but everything is <strong>blurred</strong>, as if seen through frosted glass. The reason: the centre of each smear is counted again and again, and its surroundings too.

The trick is to <strong>sharpen</strong> each shadow beforehand. One subtracts a little of its neighbours at each place, so that negative margins arise. When they are overlaid, these cancel the blur. This is called <strong>filtered backprojection</strong>, and for forty years almost every scanner worked that way.

With too few directions streaks remain. And <strong>metal</strong>, such as a tooth filling, lets hardly anything through: the computer then lacks information, and stars radiate from it.''', ('back', 'A slice appears.', 'Increase the number of directions, with and without sharpening.')),
 ('Four Thousand Greys', '''
In the finished picture each field has a number in <strong>Hounsfield units</strong>. Air is −1,000, water 0, fat about −100, muscle 50, bone up to 2,000. Grey and white brain matter differ by only 5 to 10.

But the eye can tell apart only some dozens of shades of grey. If the whole range is shown, a brain is a uniform grey. That is why one chooses a <strong>window</strong>: one shows only a small part of the range, and everything below it is black, everything above it white.

So from a <strong>single</strong> scan one gets a picture of the lung, one of the bones and one of the soft parts. In the emergency room one looks at all of them in succession. Fresh blood in the brain is at 60 to 70 and shines brightly in the right window. Whether a stroke is due to a clot or to bleeding thus becomes clear in <strong>five minutes</strong>, and the treatment depends on it.''', ('window', 'Look through the window.', 'Move level and width.')),
 ('At a Price', '''
A chest CT needs as much dose as a hundred or more simple X-ray pictures or so, two to seven millisieverts. For someone after an accident that is nothing compared with the benefit. For a child with a headache it is usually a bad idea.

Is there a way that gets by without radiation? Yes, several. The cheapest of them fits into a coat pocket, works in real time, and dolphins have been using it for 30 million years. On to <a href="listening-to-echoes.html">Part 3</a>.''', None)]
problems = [
 ('Fields', 'A picture has 512 × 512 fields. How many unknowns are there?', '262,144.'),
 ('Directions', 'How many directions with 800 detector elements are needed for as many measurements?', 'At least 328. In practice about 1,000.'),
 ('Hounsfield', 'Water has 0.19 per cm, a tissue 0.20. What value is that?', '1,000 × (0.20 − 0.19)/0.19 = 53: muscle.'),
 ('Speed', 'A tube of 60 cm radius turns 4 times a second. How fast is it?', '2π × 0.6 × 4 = 15 m/s. It is pulled outward with almost 40 times its weight.'),
 ('Window', 'A window goes from 0 to 80 and the screen shows 256 greys. How many steps are there per unit?', '3.2. So 5 units can be seen as 16 steps.'),
 ('Dose', 'A CT with 7 mSv, a simple picture with 0.02 mSv. How many pictures is that?', '350.')]
openq = [('How few directions are enough?', 'If one knows that pictures are mostly smooth, a tenth may do. When that goes wrong is an active question of mathematics.'), ('Can a CT do without rotation?', 'Scanners with many small sources standing in a ring are being tested.'), ('What can counting detectors do?', 'They count single X-rays by energy and deliver sharper pictures with less dose. The first have been in hospitals since 2021.')]
tryit = [('Shadow tomography.', 'Build something out of bricks behind a screen. A friend may only look at shadows from four sides. Can they build a copy?'), ('Number puzzle.', 'Write 3 × 3 numbers and give somebody only the sums of rows, columns and diagonals.'), ('Smear back.', 'Draw a dot, put a strip of tracing paper over it in six directions and shade the strips. Where is it darkest?'), ('CT of fruit.', 'Search the web for “CT scan fruit”. What do you recognise without a caption?')]
myths = [('CT photographs a slice.', 'It measures only shadows. The slice is calculated.'), ('CT and MRI are the same.', 'Both use a tube you lie in, but one uses X-rays and the other magnetism.'), ('The more greys the better.', 'The eye needs a suitable section.'), ('The mathematics was invented for medicine.', 'It was 54 years old when it was needed.')]
keys = ['From shadows in many directions a slice can be calculated.', 'The raw data form a picture of waves, the sinogram.', 'Before smearing back each shadow must be sharpened.', 'Too few directions and metal give streaks.', 'A window chooses which shades of grey one sees.']
quiz_intro = 'Ten quick questions on CT.'
people = [
 ('Johann Radon', '1887–1956<br>Austria', 'Pictures from sums along lines (1917)', 'Did not live to see any use for it.'),
 ('Allan Cormack', '1924–1998<br>South Africa, United States', 'The theory for medicine (1963)', 'Was a nuclear physicist and did it on the side.'),
 ('Godfrey Hounsfield', '1919–2004<br>England', 'The first scanner (1971)', 'Had no university degree. Had the idea on a country walk.'),
 ('Ronald Bracewell', '1921–2007<br>Australia, United States', 'The same mathematics for pictures of the Sun (1956)', 'Worked with radio telescopes.')]
REFS = {
 'radon1917': ref('Radon, J.', 1917, 'Über die Bestimmung von Funktionen durch ihre Integralwerte längs gewisser Mannigfaltigkeiten', '<em>Berichte der Sächsischen Akademie der Wissenschaften</em>, 69: 262–277.'),
 'hounsfield1973': ref('Hounsfield, G. N.', 1973, 'Computerized transverse axial scanning (tomography). Part 1: description of system', '<em>British Journal of Radiology</em>, 46: 1016–1022.')}
glossary = [
 G('Sinogram', 'The raw data of a CT scan: shadow profiles of all directions, one below the other.'),
 G('Filtered backprojection', 'Calculating a slice by sharpening the shadows and smearing them back.'),
 G('Hounsfield units', 'A scale for CT pictures on which air is −1,000 and water 0.')]
