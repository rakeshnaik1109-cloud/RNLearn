title = 'Following the Sugar'
summary = 'One drinks nothing special, gets a small injection, lies still for an hour, and then matter and antimatter annihilate each other ten thousand times a second in one’s own body. That is PET.'
stand = 'Every banana gives off a particle of antimatter about once an hour. In a PET scanner it is some hundred million times more, for an afternoon, and that saves lives.'
tags = ['medical imaging', 'PET', 'nuclear medicine', 'cancer', 'antimatter']
glance = (
 'what positrons are, how two flashes betray a place, why cancer is greedy for sugar, how time is against the chemists, and what else one can follow.',
 'Part 2. Nuclear Physics Part 2 helps.',
 'four interactive figures: lines that cross, a race against half-life, a person full of sugar and a stopwatch for light, plus six worked problems.')
sections = [
 ('Antimatter on Prescription', '''
In 1928 Paul Dirac found an equation for the electron that had two solutions. One described a particle that nobody knew: like an electron but with a <strong>positive</strong> charge. In 1932 Carl Anderson saw its trail. The <strong>positron</strong> was the first antimatter.

Some nuclei with too many protons, such as <strong>fluorine-18</strong>, give off a positron when they decay. It gets a millimetre or so and then meets an electron. Both <strong>vanish</strong>. What remains is light: two gamma rays that fly off in <strong>exactly opposite</strong> directions, each with 511 kiloelectronvolts, just as Einstein’s formula demands.

That is a gift for everybody who wants to take pictures. If two detectors on opposite sides flash at the same moment, one knows: on the <strong>line</strong> between them it happened.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From an equation to a whole-body picture.', 'The points are in order but not to scale.')),
 ('Where Lines Cross', '''
A single pair gives only a line. A thousand pairs give a thousand lines, and where many cross is the source. It is the puzzle of Part 2 again: the scanner collects shadows, and a computer calculates the picture.

The patient lies in a <strong>ring</strong> of crystals that flash when a gamma ray hits them. Only flashes that come within a few <strong>billionths</strong> of a second of each other count as a pair. Everything else is thrown away.

Some errors remain. A gamma ray can be deflected in the body: then the line is wrong. Or two rays from <strong>different</strong> decays hit by chance at the same time. One can estimate this and subtract it, but noise remains. PET pictures are always a little blurred: details under three to four millimetres disappear.''', ('pairs', 'Collect pairs of flashes.', 'How many do you need to see the spots?')),
 ('Why Sugar?', '''
In the 1920s Otto Warburg noticed that tumours devour <strong>sugar</strong>, ten times as much as other tissue, and ferment it even if there is enough oxygen. [[warburg1927]] Why is still being argued about. Presumably it gives them building material for growing.

In the 1970s a clever trick followed. One replaces an OH group of the sugar with fluorine-18. The cell takes this <strong>FDG</strong> for sugar and swallows it. But at the second step of digestion it <strong>gets stuck</strong>. So it piles up where much sugar is eaten, and glows.

The brain eats a great deal too, and so does the heart. The bladder lights up since the kidneys remove what is left. That is why one should <strong>fast</strong> and lie still beforehand: whoever has just been running has glowing legs.''', ('sugar', 'A body full of sugar.', 'Vary waiting time, fasting and movement.')),
 ('Against the Clock', '''
Fluorine-18 has a half-life of <strong>110 minutes</strong>. That is good for the patient, as by the next day it is gone. It is bad for everybody else.

In the early morning a small accelerator, a <strong>cyclotron</strong>, shoots protons at water. Robots build the sugar behind thick lead. Then it goes by car to hospitals within a radius of some two hours’ drive. Whoever is stuck in a traffic jam loses a third per hour.

With <strong>carbon-11</strong> it is even tighter: 20 minutes. For that one needs the cyclotron in the cellar. <strong>Oxygen-15</strong>, two minutes, goes through a pipe straight to the scanner. With it one can watch the blood supply of the brain minute by minute.''', ('clock', 'How much arrives?', 'Plan production and journey.')),
 ('A Stopwatch for Light', '''
On the line between the two detectors the place is unknown. Or is it? If the decay happens nearer to one side, its flash comes <strong>earlier</strong> there. Light needs 33 trillionths of a second per centimetre.

Modern scanners measure to about <strong>200 trillionths</strong> of a second. That corresponds to three centimetres. So one doesn’t know the exact place, but instead of a line through the whole body only a short piece is left. The picture gets clearer, or one needs less dose. If one reached 10 trillionths, one would see each decay directly, <strong>without</strong> any calculation.

There is also a scanner two metres long that covers the whole body at once. [[badawi2019]] It catches forty times as many pairs. An examination takes one minute, and one can watch a medicine as it spreads through the body.''', ('tof', 'How precise is the stopwatch?', 'Shorten the error of measurement.')),
 ('Not Only Cancer', '''
One can attach fluorine or other emitters to almost anything. There are substances that stick to the deposits of <strong>Alzheimer’s</strong> disease, years before anyone forgets anything. Others find prostate cancer. If one exchanges the lamp for a stronger emitter, the same molecule <strong>destroys</strong> the cells it finds: seeing and treating with the same key.

As PET shows function but hardly any anatomy, it is almost always built together with a CT. An examination gives 5 to 15 millisieverts.

Is there something gentler, without radiation, without a huge device? Hold a torch against your finger. On to <a href="light-through-tissue.html">Part 6</a>.''', None)]
problems = [
 ('Energy', 'The mass of an electron corresponds to 511 keV. How much energy is set free altogether?', '1,022 keV, in two rays.'),
 ('Decay', '400 MBq of fluorine-18 are injected. How much is left after an hour?', '400 × 0.5^(60/110) = 274 MBq.'),
 ('Next day', 'How much is left after 22 hours?', '12 half-lives: 1/4,096, 0.1 MBq.'),
 ('Stopwatch', 'Two flashes come 400 ps apart. How far from the middle was the decay?', '400 × 0.03/2 cm = 6 cm.'),
 ('Attenuation', 'In 30 cm of body (0.096 per cm) how many pairs get through undisturbed?', 'e^−2.9 = 6%.'),
 ('Morning', 'At noon 400 MBq are needed, and the substance is made at 7 a.m. How much has to be made per patient?', '400 × 2^(300/110) = 2,650 MBq.')]
openq = [('Why do tumours eat so much sugar?', 'Warburg thought it was a defect of their power stations. Today it is thought to be a way of obtaining building material. It is not finally settled.'), ('Can one catch Alzheimer’s disease early?', 'The deposits are visible 15 years earlier. Medicines against them slow things down a little. Whether that is worth it is disputed.'), ('Can the stopwatch reach 10 trillionths?', 'There is a prize competition for it. In the laboratory about 30 have been reached.')]
tryit = [('Crossing lines.', 'Think of a point on a sheet, draw ten lines through it, and let somebody find the point. How does it work with only two lines and with slightly wrong ones?'), ('Sugar trail.', 'Which organs need most sugar? Look up how much of your energy the brain uses (a fifth).'), ('Plan a journey.', 'Is there a cyclotron within two hours of you? Search for “FDG production”.'), ('Count half-lives.', 'How many half-lives of fluorine-18 is a school day?')]
myths = [('Antimatter exists only in films.', 'It is used in thousands of hospitals every day.'), ('Everything that glows is cancer.', 'Inflammation, brain, heart and muscles glow as well.'), ('Sugar feeds cancer, so giving up sugar cures it.', 'The body keeps blood sugar constant. Starving oneself mainly weakens oneself.'), ('One is radioactive for weeks.', 'By the next day practically nothing is left.')]
keys = ['Positrons annihilate with electrons and send out two opposite flashes.', 'Many lines together give the picture.', 'FDG is sugar that gets stuck in hungry cells.', 'With a half-life of 110 minutes everything has to go fast.', 'Measuring the arrival time more exactly narrows down the place.']
quiz_intro = 'Ten quick questions on PET.'
people = [
 ('Paul Dirac', '1902–1984<br>England', 'Prediction of the positron (1928–1931)', 'Was so silent that colleagues joked about a unit: one dirac is one word per hour.'),
 ('Otto Warburg', '1883–1970<br>Germany', 'Hunger for sugar in tumours', 'Nobel Prize 1931, for work on breathing.'),
 ('Michael Ter-Pogossian', '1925–1996<br>Germany, France, United States', 'The first PET scanners (1970s)', 'Said that a half-life of two minutes was no problem if one hurries.'),
 ('Abass Alavi', 'Iran, United States', 'The first FDG pictures of a person (1976)', 'The sugar was flown by jet from New York to Philadelphia.')]
REFS = {
 'warburg1927': ref('Warburg, O., Wind, F. &amp; Negelein, E.', 1927, 'The metabolism of tumors in the body', '<em>Journal of General Physiology</em>, 8: 519–530.'),
 'badawi2019': ref('Badawi, R. D. et al.', 2019, 'First human imaging studies with the EXPLORER total-body PET scanner', '<em>Journal of Nuclear Medicine</em>, 60: 299–303.')}
glossary = [
 G('Positron', 'The antiparticle of the electron, with a positive charge.', 'positrons'),
 G('Positron emission tomography', 'A method that shows where a radioactively marked substance gathers in the body.'),
 G('FDG', 'Sugar marked with fluorine-18, which gathers in cells that use much sugar.'),
 G('Cyclotron', 'A round accelerator that brings protons to high speed.')]
