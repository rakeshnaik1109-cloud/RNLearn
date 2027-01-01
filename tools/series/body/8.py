title = 'Noise, Dose and Clever Computers'
summary = 'Every X-ray picture is a hail of single light particles. The fewer, the healthier and the grainier. How one sees more with less, and what happens if a computer makes up what it did not see.'
stand = 'A radiologist can recognise a nodule of five millimetres in a fifth of a second. A computer can do it too by now. Only the two do not make the same mistakes.'
tags = ['medical imaging', 'noise', 'radiation dose', 'artificial intelligence', 'algorithms']
glance = (
 'why few particles of light give grainy pictures, when a spot becomes visible, how one smooths without blurring, and where learning computers help and where they hallucinate.',
 'Part 1 and Part 2.',
 'four interactive figures: rain on a detector, a spot to find, a picture to clean and a few measurements with much knowledge, plus six worked problems.')
sections = [
 ('Rain on the Roof', '''
Put a few cups out in the rain. After a minute not all hold the same number of drops. Some have 9, some 12, some 7. That is not because it rains unevenly. It is <strong>chance</strong>.

With X-rays it is the same. They arrive singly, like drops. Where on average 100 arrive, it is sometimes 90 and sometimes 110. The scatter is always about the <strong>square root</strong>: 10 in 100, that is 10 per cent. With 10,000 it is 100, just 1 per cent.

From this follows a hard law. For <strong>half</strong> the noise one needs <strong>four times</strong> the dose. No engineer can get round it. One can only waste less: by better detectors, which today catch almost every ray, and by asking beforehand <strong>how good</strong> the picture needs to be.

Kidney stones, for example, are so bright that a tenth of the usual dose is enough.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From counting to guessing.', 'The points are in order but not to scale.')),
 ('When Is a Spot a Spot?', '''
In the 1940s Albert Rose worked on television cameras and asked from what point a person recognises a spot in noise. Rose’s rule has held to this day: the signal must stand out from the noise by a factor of about <strong>five</strong>. [[rose1948]]

What counts is not the single pixel but the <strong>whole spot</strong>. Large pale things are as easy to find as small bright ones. Small <strong>and</strong> pale is the hard case, and early tumours are exactly that.

So three things can be traded against each other: size, contrast and dose. Whoever wants to see half the size needs four times the particles. For half the contrast it is four times too.''', ('rose', 'Do you see it?', 'Find the limit between seeing and guessing.')),
 ('Wiping Away the Grain', '''
One can <strong>smooth</strong> noise by replacing each pixel with the average of its neighbours. The grain disappears, and so do the edges. Small things too.

Smarter methods look first: is there an <strong>edge</strong>? Then they average only on its own side. Others search the picture for similar patches and average those. So it stays sharp.

With CT one goes one step further. One does not calculate back directly but <strong>guesses</strong> a picture, works out what shadows it would have given, compares, and corrects. Again and again. In doing so one can build in what one knows of physics. So since about 2010 the dose has been halved, without the pictures looking worse. The first scanner of 1971 worked that way too, by the way, only very slowly.''', ('clean', 'Clean a picture.', 'Which method keeps the small spots?')),
 ('Much from Little', '''
In 2006 mathematicians surprised everybody. Emmanuel Candès, Terence Tao and David Donoho showed that one can often work out a picture <strong>exactly</strong> from a fraction of the measurements. [[candes2006]] The condition: the picture must be <strong>simple</strong>, i.e. consist of few elements, and one must measure at random places.

Among all the pictures that fit the measurements one picks the simplest. It is like a crossword: with few letters you still find the word, since most combinations of letters are not words.

This is called <strong>compressed sensing</strong>. MRI of children now takes minutes rather than an hour, often without an anaesthetic. The danger: what is not simple disappears, and nobody notices.''', ('sparse', 'Guess with few measurements.', 'How few are enough?')),
 ('Computers That Learn', '''
Since about 2016 networks have been learning from millions of examples what noise looks like and what a body looks like. They clean pictures better than any formula. They also find lung nodules, fractures and bleeding. In a Swedish study with 80,000 women, breast cancer screening with computer help found at least as many cancers, with almost <strong>half</strong> the reading work. [[lang2023]]

But there are traps. One network recognised pneumonia above all by the <strong>mark</strong> of the hospital in which the sick were lying. And a network that has never seen a rare thing will gladly turn it into something usual. It draws a <strong>plausible</strong> picture, and that is worse than an honestly grainy one.

That is why such programs must be tested in hospitals that were not involved in the training. And a human being should know what the original data look like. But even the best picture raises a question that no apparatus answers: what does the spot <strong>mean</strong>? On to <a href="is-that-a-tumour.html">Part 9</a>.''', ('trap', 'What did it really learn?', 'Test the network in another hospital.'))]
problems = [
 ('Scatter', '400 particles arrive on average. How large is the scatter?', '20, that is 5%.'),
 ('Dose', 'The noise is to be cut to a third. What happens to the dose?', 'Nine times as much.'),
 ('Spot', 'A spot covers 25 pixels with 100 particles each and is 10% brighter. What is the signal-to-noise ratio?', '250 more on 2,500: 250/50 = 5. Just visible.'),
 ('Half', 'The same spot with half the diameter: how much more dose?', 'Four times.'),
 ('Averaging', 'Each pixel is averaged with its 8 neighbours. What happens to the noise?', 'It falls to a third.'),
 ('Reading', 'A reader looks at 50 CTs a day with 400 slices each in 8 hours. How much time per slice?', '1.4 seconds.')]
openq = [('How much may a computer invent?', 'There is no generally accepted measure for how reliable a cleaned picture is.'), ('Do doctors lose practice?', 'In one study doctors found fewer polyps without help after they had got used to computers. How to prevent that is open.'), ('Who is liable?', 'If a program overlooks a tumour: the manufacturer, the hospital or the doctor? Courts will have to decide.')]
tryit = [('Rice on a chessboard.', 'Scatter rice and count the grains in each square. Does the scatter fit the square root?'), ('Night photo.', 'Photograph a dark room. Where does your phone make the picture smooth, and what details disappear?'), ('Average.', 'Take ten photos of the same dark scene. What would the average look like?'), ('Missing letters.', 'Write a sentence without vowels. Who can read it? That is knowledge that replaces measurements.')]
myths = [('A clearer picture is a more correct one.', 'It can be clear and wrong.'), ('More megapixels show more.', 'With the same dose each pixel gets fewer particles.'), ('Computers will replace radiologists.', 'So far they have changed the work, and there is more of it than ever.'), ('Noise comes from poor apparatus.', 'Most of it comes from light itself: it arrives in portions.')]
keys = ['Light arrives singly, so each picture has noise: the square root of the number.', 'Half the noise costs four times the dose.', 'A spot is visible when it stands out fivefold from the noise.', 'Prior knowledge replaces measurements but can deceive.', 'Learning computers must be tested in unfamiliar places.']
quiz_intro = 'Ten quick questions on noise and dose.'
people = [
 ('Albert Rose', '1910–1990<br>United States', 'The rule of five (1940s)', 'Built a television camera tube that helped win the war and gave its nickname to the Emmy award.'),
 ('Emmanuel Candès', 'France, United States', 'Compressed sensing (2006)', 'Was surprised by a perfect picture that should not have been possible.'),
 ('Terence Tao', 'Australia, United States', 'The proof of it', 'The two are said to have got talking when dropping off their children at nursery.'),
 ('Kunihiko Fukushima', 'Japan', 'The forerunner of today’s picture-recognising networks (1980)', 'Modelled it on the visual cortex of cats.')]
REFS = {
 'rose1948': ref('Rose, A.', 1948, 'The sensitivity performance of the human eye on an absolute scale', '<em>Journal of the Optical Society of America</em>, 38: 196–208.'),
 'candes2006': ref('Candès, E. J., Romberg, J. &amp; Tao, T.', 2006, 'Robust uncertainty principles: exact signal reconstruction from highly incomplete frequency information', '<em>IEEE Transactions on Information Theory</em>, 52: 489–509.'),
 'lang2023': ref('Lång, K. et al.', 2023, 'Artificial intelligence-supported screen reading versus standard double reading in the Mammography Screening with Artificial Intelligence trial (MASAI)', '<em>The Lancet Oncology</em>, 24: 936–944.')}
glossary = [
 G('Rose criterion', 'The rule that a spot is recognised when it stands out about fivefold from the noise.'),
 G('Compressed sensing', 'Calculating a simple picture from far fewer measurements than it has pixels.'),
 G('Iterative reconstruction', 'Calculating a picture by repeated guessing, comparing and correcting.')]
