title = 'Radiation and Life'
summary = 'How much radiation does a flight give you, a CT scan, a banana? What it does in a cell, why nobody knows exactly how dangerous little is, and how the same rays destroy tumours.'
stand = 'You are being hit as you read. Every second some fifteen thousand gamma rays and particles go through your body. Almost always nothing happens at all. This part is about the “almost”.'
tags = ['nuclear physics', 'radiation', 'health', 'medicine', 'risk']
glance = (
 'what a sievert is, where our yearly dose comes from, how to protect yourself, what is known and not known about small doses, and how rays are used to treat cancer.',
 'Part 2.',
 'four interactive figures: your own yearly dose, protection by three simple means, the risk shown with people and a beam aimed at a tumour, plus six worked problems.')
sections = [
 ('What Rays Do in a Cell', '''
Alpha, beta and gamma rays have one thing in common: they knock <strong>electrons</strong> out of atoms. That is why they are called <strong>ionising</strong>. In a cell this mostly happens to water, and the fragments of water then attack whatever is near. That matters with one molecule above all: <strong>DNA</strong>.

Such damage is nothing unusual. In every cell tens of thousands of bases are damaged each day, mostly by the metabolism itself, and <strong>repaired</strong>. It gets difficult when <strong>both</strong> strands break in one place. Then the repair makes mistakes. The cell may die. That is bad only if very many die at once. Or it lives on with an <strong>error</strong>, and decades later that may become cancer.

In 1927 Hermann Muller showed on fruit flies that X-rays change genes. [[muller1927]] At that time shoe shops used X-ray machines so that people could admire their feet in new shoes.

The dose is measured in <strong>sieverts</strong>. Behind this is the energy absorbed per kilogram, multiplied by 20 for alpha rays, since they do their damage so densely. One sievert is a great deal. One usually reckons in thousandths, <strong>millisieverts</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From burns to limits and therapies.', 'The points are in order but not to scale.')),
 ('Your Dose', '''
On average everyone receives about <strong>2.4</strong> millisieverts a year from nature. Half comes from <strong>radon</strong>. The rest comes from the ground, from space and from food.

It depends a lot on where you live. On granite it is more than on sand. At an altitude of 2,000 metres twice as much arrives from space as at the sea. In Ramsar in Iran some houses stand over hot springs with radium. People there get up to a hundred times the average.

In rich countries about as much again is added by <strong>medicine</strong>, almost all of it from computed tomography. An X-ray of the lungs is trifling beside it. And nuclear power stations? In normal operation someone living next to one gets less than by eating a <strong>banana</strong> a day.''', ('mine', 'My year in millisieverts.', 'Set how you live.')),
 ('Distance, Time, Shielding', '''
How do you protect yourself from a source of radiation? With three simple means.

<strong>Distance</strong> is the best. Rays spread out like light from a candle: twice as far, a <strong>quarter</strong> of the dose. That is why one never takes a source in one’s fingers but uses tongs.

<strong>Time</strong>: half as long, half the dose. People who work with sources practise every move beforehand with a dummy.

<strong>Shielding</strong>: lead or concrete for gamma rays, as in Part 2.

Radioactive <strong>dust</strong> is something else. It must not get into the body, for then distance is zero and time is long. That is what masks are for, and iodine tablets: they fill the thyroid so that it does not take in any radioactive iodine.''', ('shield', 'Three ways to protect yourself.', 'Work with a strong source and stay within the limit.')),
 ('How Dangerous Is a Little?', '''
At <strong>high</strong> doses it is clear. Above 1 sievert at once one falls ill, at 4 to 5 half of those affected die without treatment.

With <strong>lower</strong> doses there is only a probability. Most is known from about 90,000 survivors of Hiroshima and Nagasaki, who have been followed for a lifetime. Of 100 people who receive <strong>100 millisieverts</strong>, about one will get cancer because of it. About 40 would have got cancer anyway.

Below that it gets too small to measure. [[brenner2003]] Does half the dose mean half the risk, down to zero? Or is there a <strong>threshold</strong> below which the repair copes with everything? For protection one assumes the first, the <strong>linear no-threshold model</strong>, to be on the safe side. That is a cautious <strong>rule</strong>, not a proven fact. It is not meant for multiplying tiny doses by millions of people to count the dead.

Limits follow from that: 1 millisievert a year for the population beyond nature and medicine, 20 for people who work with radiation.''', ('risk', 'A thousand people.', 'Change the dose and the assumption.')),
 ('Rays That Heal', '''
Cancer cells divide fast and repair badly. So rays hit them harder than healthy tissue. About <strong>half</strong> of all people with cancer are treated with radiation at some point.

The art is to strike the tumour and spare what is around it. With gamma and X-rays one aims from <strong>many directions</strong>, so that the beams overlap only in the tumour. Yet each beam leaves a trail in front of it and behind it.

<strong>Protons</strong> behave differently. They lose little energy while they are fast, and nearly all of it just before they stop. This final burst, the <strong>Bragg peak</strong>, was found by William Henry Bragg. In 1946 Robert Wilson proposed using it against tumours. [[wilson1946]] By choosing the energy one sets the <strong>depth</strong>. Behind the tumour nothing more arrives. This is especially valuable with children and for tumours next to the eye or the spinal cord. But the equipment is as large as a house.''', ('beam', 'Aim at the tumour.', 'Choose the rays, the depth and the number of directions.')),
 ('A Healthy Respect', '''
Radiation cannot be seen, smelt or felt. That makes it frightening. But it can be <strong>measured</strong> better than almost any other danger. A device for the price of a pair of shoes detects amounts a thousand times smaller than those at which harm can be proved.

There have been both mistakes: to drink radium water for health, as was the fashion in the 1920s, and to refuse a necessary CT scan out of fear. Doing neither requires a sense of <strong>proportion</strong>, that is, numbers.

What else do nuclei do for us, beyond bombs, power stations and hospitals? A good deal. On to the last part: <a href="atoms-at-work.html">Part 10</a>.''', None)]
problems = [
 ('Flying', 'At cruising altitude one gets about 5 µSv an hour. How much does a flight of 8 hours there and back give?', '80 µSv = 0.08 mSv, like a few X-rays of the lungs.'),
 ('Distance', 'At 1 m the dose rate is 2 mSv/h. How much is it at 5 m?', '2/25 = 0.08 mSv/h.'),
 ('Limit', 'How long may one stay at 1 m for 1 mSv?', 'Half an hour.'),
 ('Lead', 'How thick must lead be (halving every 0.65 cm) to reduce it a hundredfold?', '6.6 halvings: 4.3 cm.'),
 ('CT scan', 'A CT scan gives 7 mSv. What additional risk of cancer does the cautious rule give (1% per 100 mSv)?', '0.07%, 1 in 1,400. In addition to about 40%.'),
 ('Bananas', 'One banana gives about 0.1 µSv. How many correspond to a CT scan of 7 mSv?', '70,000. (In reality the body gets rid of extra potassium.)')]
openq = [('Is there a threshold?', 'Large studies of nuclear workers find a slight risk even at low doses. Others do not. Separating it from all other causes of cancer is extremely difficult.'), ('Can radiation be too low?', 'In experiments deep underground some bacteria grow worse. Whether that means anything for people is unknown.'), ('Can whole treatments be given in a flash?', 'If the dose is given within a fraction of a second, healthy tissue seems to suffer less. Why that is so is being studied.')]
tryit = [('Your year.', 'Work out your dose with the figure. What is the largest item?'), ('Candle and distance.', 'Hold a book at 1 and at 2 metres from a lamp. How much darker does it get?'), ('Ask your doctor.', 'Before an X-ray ask what it is for and whether there is an older picture. That saves more dose than any avoidance of flights.'), ('Measure.', 'Some libraries and schools lend out Geiger counters. Measure granite, an old clock and potash fertiliser.')]
myths = [('Microwaves and mobile phones give off radioactive rays.', 'Their waves cannot ionise. They only warm.'), ('Irradiated food radiates.', 'It is germ-free, not radioactive.'), ('Natural radiation is harmless, artificial radiation dangerous.', 'For the cell there is no difference.'), ('Any radiation leads to cancer.', 'It raises the probability, by little if the dose is small.')]
keys = ['Ionising rays damage DNA, and most of it is repaired.', 'Doses are given in sieverts. Nature gives about 2.4 thousandths a year.', 'Distance, time and shielding protect.', 'At 100 millisieverts about one person in a hundred gets cancer because of it. Below that nobody knows exactly.', 'Protons deliver their dose at a chosen depth.']
quiz_intro = 'Ten quick questions on radiation.'
people = [
 ('Hermann Muller', '1890–1967<br>United States', 'X-rays change genes (1927)', 'Nobel Prize 1946. Warned early of careless use.'),
 ('Rolf Sievert', '1896–1966<br>Sweden', 'Measuring and limiting doses', 'Gave the unit its name.'),
 ('Alice Stewart', '1906–2002<br>England', 'X-rays in pregnancy raise the risk of leukaemia in the child (1956)', 'Was disbelieved for years.'),
 ('Robert Wilson', '1914–2000<br>United States', 'Proton therapy (1946)', 'Later founded the accelerator centre Fermilab and designed its buildings too.')]
REFS = {
 'muller1927': ref('Muller, H. J.', 1927, 'Artificial transmutation of the gene', '<em>Science</em>, 66: 84–87.'),
 'brenner2003': ref('Brenner, D. J. et al.', 2003, 'Cancer risks attributable to low doses of ionizing radiation: assessing what we really know', '<em>Proceedings of the National Academy of Sciences</em>, 100: 13761–13766.'),
 'wilson1946': ref('Wilson, R. R.', 1946, 'Radiological use of fast protons', '<em>Radiology</em>, 47: 487–491.')}
glossary = [
 G('Ionising radiation', 'Radiation with enough energy to knock electrons out of atoms.'),
 G('Sievert', 'The unit of radiation dose weighted by its effect on the body.', 'sieverts', 'millisievert', 'millisieverts'),
 G('Linear no-threshold model', 'The cautious assumption that the risk of radiation is proportional to the dose, down to zero.'),
 G('Bragg peak', 'The maximum of energy given off by a charged particle just before it stops.')]
