title = 'The Hand with the Ring'
summary = 'In November 1895 a screen glowed in a dark laboratory in Würzburg. Six weeks later the whole world could see inside living people. How an X-ray picture comes about and what it hides.'
stand = 'Anna Bertha Röntgen held a hand over a photographic plate for a quarter of an hour. When the picture showed the bones and a ring hovering round one of them, the famous reply was: I have seen my death.'
tags = ['medical imaging', 'x-rays', 'physics', 'medicine', 'history of science']
glance = (
 'how X-rays are made, why bones cast shadows, how energy changes contrast, what makes pictures sharp, and why one picture is often not enough.',
 'None. Everything is explained from the beginning.',
 'four interactive figures: a hand to X-ray, tissues compared, a question of sharpness and a shadow that hides something, plus six worked problems.')
sections = [
 ('A Glow in the Dark', '''
On 8 November 1895 Wilhelm Conrad Röntgen was working in Würzburg with a glass tube from which the air had been pumped. High voltage drove electrons through it. The tube was wrapped in black cardboard. Nevertheless a screen two metres away <strong>glowed</strong>.

Something had gone through the cardboard. Röntgen ate and slept in the laboratory for seven weeks and tested everything: paper, wood, a book of a thousand pages, metal. Then the hand of the wife, Anna Bertha. On 28 December the report appeared. [[rontgen1895]] The unknown rays were called <strong>X</strong>, as in mathematics.

Hardly any discovery has ever spread so fast. In January 1896 doctors were already setting fractures with it. Röntgen took out no patent: it was to belong to everybody.

X-rays are <strong>light</strong> with a wavelength some ten thousand times shorter. They arise when fast electrons are suddenly braked in metal.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a glow to a digital picture.', 'The points are in order but not to scale.')),
 ('A Picture Made of Shadows', '''
An X-ray picture is a <strong>shadow</strong>. What gets through blackens the film, what is held back leaves it white. Bones are white, air is black, flesh is grey.

Why do bones hold back more? They are denser, but above all they contain <strong>calcium</strong>. Heavy atoms catch X-rays far more readily: the probability rises with the third to fourth power of the nuclear charge. That is why gold and lead are almost opaque.

With the <strong>voltage</strong> of the tube one sets how penetrating the rays are. If they are too soft, nothing arrives at the back, and the body has absorbed it all. If they are too hard, everything goes through, and bone hardly differs from flesh. For a hand one takes 50 kilovolts, for a chest 120.''', ('hand', 'X-ray a hand.', 'Set voltage and exposure.')),
 ('Drinking Porridge', '''
Stomach, blood vessels and brain all consist mainly of water. In an X-ray picture they look <strong>the same</strong>. How do you make them visible?

With something that has heavier atoms. To see the stomach, one drinks a white porridge of <strong>barium sulphate</strong>. For blood vessels one injects a liquid with <strong>iodine</strong>. In 1927 Egas Moniz was the first to make the arteries of a living brain visible in this way.

Iodine has a speciality. From 33 kiloelectronvolts on it suddenly absorbs five times as much, since then the rays can knock out its innermost electrons. This is called an <strong>absorption edge</strong>. Whoever chooses the energy just above it gets the most contrast for the least iodine.''', ('curves', 'Who holds back how much?', 'Choose the energy and compare.')),
 ('Sharp or Blurred?', '''
Hold your hand in front of a lamp: near the wall the shadow is sharp, far from it blurred. It is the same with X-rays. The rays do not come from a point but from a <strong>focal spot</strong> about a millimetre in size. Each edge therefore gets a half-shadow.

So three rules apply: a small focal spot, a <strong>long</strong> distance from the source, and the body as <strong>close</strong> to the detector as possible. That is why one presses the chest against the plate. Besides, one must not breathe, because movement blurs too.

There is a further enemy: <strong>scattered rays</strong>. Some are not absorbed but deflected, and lay a grey veil over everything. In 1913 Gustav Bucky put a grid of fine lead strips in front of the film: only what comes straight gets through.''', ('sharp', 'The half-shadow.', 'Move source, body and detector.')),
 ('What the Shadow Hides', '''
An X-ray picture has a fundamental weakness: it is <strong>flat</strong>. Everything that lies one behind the other is added together. A tumour behind a rib can disappear. And one does not know whether a coin is in the gullet or in the windpipe.

The simplest answer: a second picture <strong>from the side</strong>. So a chest is often photographed twice, and a broken bone always.

With breast pictures one goes further and moves the tube in an arc. From some fifteen pictures a computer works out layers. And if one goes all the way round? Then one can work out <strong>everything</strong>.''', ('hide', 'Where is the nodule?', 'Turn the body.')),
 ('From Shadow to Slice', '''
An X-ray picture is fast, cheap and needs little dose: a chest picture as much as a few days of natural radiation (see <a href="radiation-and-life.html">Radiation and Life</a>). Worldwide more than three billion are taken per year, including those at the dentist.

But the dream was another: to see a <strong>slice</strong> through a living person, without any overlap, as though one had cut it open. Two people who did not know of each other worked out how to do it. One of them came from a record company. On to <a href="a-puzzle-of-shadows.html">Part 2</a>.''', None)]
problems = [
 ('Wavelength', 'Light of 2.5 eV has 500 nm. What wavelength do X-rays of 50 keV have?', '20,000 times shorter: 0.025 nm.'),
 ('Flesh', 'Attenuation of flesh at 60 keV: 0.206 per cm. How much gets through 20 cm?', 'e^−4.1 = 1.6%.'),
 ('Bone', 'A bone of 1 cm replaces flesh (0.605 instead of 0.206 per cm). How much less arrives behind it?', 'e^−0.4 = 67%: a third less.'),
 ('Gold', 'The absorption rises roughly with the cube of the nuclear charge. How much more does calcium (20) catch than oxygen (8), atom for atom?', '2.5³ = 16 times.'),
 ('Half-shadow', 'Focal spot 1 mm, source to body 1 m, body to detector 10 cm. How wide is the half-shadow?', '1 mm × 0.1/1 = 0.1 mm.'),
 ('Dose', 'A chest picture gives 0.02 mSv, nature 2.4 mSv a year. How many days of nature is that?', '3 days.')]
openq = [('Can one measure the colour of X-rays?', 'New detectors count single rays and measure their energy. So one can tell iodine from calcium. They are just entering hospitals.'), ('Can one use bending instead of absorption?', 'Soft tissue bends X-rays a thousand times more noticeably than it absorbs them. Pictures made with that are impressive but still need large apparatus.'), ('How can five billion people get X-rays?', 'In many regions there is no apparatus or nobody to read the pictures. Battery-powered devices with computer help are being tested.')]
tryit = [('Shadow play.', 'Hold a fork between lamp and wall. When is the shadow sharp? Turn it: how does the same fork look?'), ('Your pictures.', 'Ask at your dentist’s whether you may see your X-ray picture. What is white, and what is black?'), ('Red finger.', 'Press a torch against a finger. Why don’t you see any bone? (You find the answer in Part 6.)'), ('Guess objects.', 'Lay things on a light table or in front of a bright screen under thin paper. What is recognisable only by its outline?')]
myths = [('After an X-ray one radiates.', 'As little as one glows after a photograph.'), ('Bones are white because they shine.', 'The place behind them stays unexposed. What you see is a shadow in reverse.'), ('Röntgen discovered it by pure chance.', 'The glow was chance. Others had seen it too. What was needed was seven weeks of checking.'), ('An X-ray picture shows everything.', 'Ligaments, cartilage and brain are hardly visible in it.')]
keys = ['An X-ray picture is a shadow: dense and heavy matter stays white.', 'The voltage decides on contrast and dose.', 'Iodine and barium make soft organs visible.', 'A small focal spot and short distance to the detector give sharp pictures.', 'Things behind one another are added together. Hence a second direction.']
quiz_intro = 'Ten quick questions on X-rays.'
people = [
 ('Wilhelm Conrad Röntgen', '1845–1923<br>Germany', 'X-rays (1895)', 'First Nobel Prize in Physics in 1901. Gave the money to the university.'),
 ('Marie Curie', '1867–1934<br>Poland, France', 'X-ray cars in the First World War', 'Drove them to the front and trained 150 women to operate them.'),
 ('Egas Moniz', '1874–1955<br>Portugal', 'Making arteries of the brain visible (1927)', 'Got the Nobel Prize for something else, which is rejected today: cutting nerve fibres in the brain.'),
 ('Gustav Bucky', '1880–1963<br>Germany, United States', 'The grid against scattered rays (1913)', 'Took out a patent for an automatic camera with Albert Einstein.')]
REFS = {
 'rontgen1895': ref('Röntgen, W. C.', 1895, 'Ueber eine neue Art von Strahlen', '<em>Sitzungsberichte der Physikalisch-Medicinischen Gesellschaft zu Würzburg</em>, 132–141.')}
glossary = [
 G('X-rays', 'Very short-wave light that penetrates soft tissue and is held back by dense and heavy matter.'),
 G('Contrast agent', 'A substance that makes vessels or organs visible in a medical picture.', 'contrast agents'),
 G('Absorption edge', 'An energy above which an element suddenly absorbs X-rays much better.')]
