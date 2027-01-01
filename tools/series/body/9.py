title = 'Is That a Tumour?'
summary = 'The picture is sharp, the device is excellent, and yet most of the spots found in healthy people are harmless. Why looking can do harm, and when it saves lives all the same.'
stand = 'In South Korea thyroid ultrasound was offered to everybody, cheaply, as an extra. In 18 years the number of thyroid cancers rose fifteenfold. Just as many people died of it as before.'
tags = ['medical imaging', 'screening', 'statistics', 'cancer', 'decisions']
glance = (
 'what a positive finding really means, how one trades missed tumours for false alarms, why earlier is not always better, and how to choose the right examination.',
 'None. The series Epidemics and Immunity, Part 10, helps.',
 'four interactive figures: a thousand women, a threshold to set, tumours of different speed and a choice of examinations, plus six worked problems.')
sections = [
 ('A Spot and Its Meaning', '''
Somebody goes to a check-up and feels well. The doctor says: there is <strong>something</strong> there. What is the chance that it is cancer?

Most people estimate 80 or 90 per cent, including many doctors. With breast cancer screening it is about <strong>ten</strong>. Nine out of ten women called back are healthy.

This is not because the devices are poor. It is because cancer is <strong>rare</strong> among healthy people: six in a thousand, say. Even if only seven per cent of the healthy get a false alarm, that makes 70 people. Against these stand five real cases. The false alarms win by sheer numbers.

With somebody who has felt a lump it is quite different. The same picture then means something <strong>else</strong>, because cancer was more likely beforehand.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the first trial to doubts.', 'The points are in order but not to scale.')),
 ('A Thousand Women', '''
Count people rather than percentages, then everything becomes simple. A thousand women aged 50 to 70 go to screening every two years for <strong>twenty years</strong>. What happens?

About 200 get a false alarm at some point, and for many that means weeks of fear. With about 50 to 60 tissue is taken. And: instead of some 20 to 25, some <strong>five to eight fewer</strong> die of breast cancer. The exact numbers are disputed, but this is the order of magnitude.

Is that worth it? That is <strong>not</strong> a question of medicine alone. Some say: of course. Others: no thanks. Both have understood the numbers. But one should know them, and for a long time the leaflets did not contain them.''', ('thousand', 'Call back or not?', 'Change how rare the disease is and how good the test is.')),
 ('Turning the Screw', '''
A radiologist has to decide: call back or not? Whoever calls back at the slightest suspicion misses little but frightens many. Whoever calls back only when certain spares the healthy and misses tumours.

One can turn this screw but <strong>not get round</strong> it. If one draws for each setting how many sick people are found and how many healthy ones are alarmed, one gets a curve. It comes from radar: in the war operators had to decide whether a blip was an aeroplane or a flock of geese. Hence the strange name <strong>ROC</strong>, for receiver operating characteristic.

A better device or a second reader lifts the whole curve. Where one stands <strong>on</strong> it is a question of values: how bad is a missed tumour compared with a false alarm? In the Netherlands two per cent are called back, in the United States ten.''', ('screw', 'Set the threshold.', 'Try to find everything without alarming anyone.')),
 ('Hares, Tortoises and Birds', '''
Surely finding something <strong>earlier</strong> is always better? Not necessarily. Think of a farm with an open gate. <strong>Birds</strong> are gone before you get there: the fastest tumours. <strong>Hares</strong> can be caught if you close the gate in time. <strong>Tortoises</strong> would never have got out anyway.

Screening catches above all tortoises, as they are around for the longest. These people then get operations and radiation for a cancer that they would <strong>never have noticed</strong>. This is called <strong>overdiagnosis</strong>. [[ahn2014]]

There is a second trap. If one finds a cancer three years earlier and the person dies on the same day as they would have anyway, they have lived three years longer <strong>with the diagnosis</strong>. Survival time looks better, but nothing has been gained. What counts is only whether <strong>fewer die</strong>.''', ('farm', 'How often do you look?', 'Tumours of different speed.')),
 ('Where It Is Worth It', '''
With heavy <strong>smokers</strong> cancer is common, and the picture thus says more. In the United States 53,000 of them were screened, either with low-dose CT or with an X-ray picture. With CT <strong>20 per cent</strong> fewer died of lung cancer. [[nlst2011]] With bowel cancer one can even remove the precursors before anything develops.

A whole-body scan for healthy people “just to be sure”, on the other hand, is not recommended by any medical society. In up to a third something turns up that needs checking, and it is almost always harmless.

The best examination is not the most expensive one but the one that answers <strong>your question</strong>.''', ('choose', 'Which examination?', 'Choose a case and then a method.')),
 ('Asking Well', '''
Before any examination three questions help: What do you <strong>expect</strong> to find? What would we do <strong>differently</strong> afterwards? And what happens if we <strong>wait</strong>? If the answer to the second question is “nothing”, one can usually do without.

With back pain, for example, an early MRI changes nothing in most cases. At the age of 50 most people <strong>without</strong> any pain have worn discs too.

Pictures therefore do not replace thinking. But sometimes they can do more than show: they can <strong>guide</strong> the hand of the surgeon, or do without the hand altogether. On to <a href="pictures-that-heal.html">Part 10</a>.''', None)]
problems = [
 ('Finding', '1,000 women, 6 with cancer. The test finds 5 and wrongly alarms 70. What does a positive result mean?', '5 of 75: 7%.'),
 ('Lump', 'In another group 300 of 1,000 have cancer. With the same test (83% found, 7% false alarms)?', '249 of 249 + 49: 84%.'),
 ('Number', 'Mortality falls from 1.66% to 1.33%. How many must take part so that one fewer dies?', '1/0.0033 = 300.'),
 ('Two readers', 'Each overlooks 20% independently. What do both overlook?', '4%. In reality it is more, as both overlook the same difficult things.'),
 ('Survival', 'A cancer leads to death at 70. Found at 67 or at 63. What is the survival time?', '3 or 7 years. Nobody has lived longer.'),
 ('Korea', 'Before, 5 in 100,000 per year were diagnosed, later 70. Deaths: 1 both times. What does it mean?', 'Most of the additional ones would never have caused trouble.')]
openq = [('How does one tell hares from tortoises?', 'Under the microscope they often look the same. Markers in genes help a little.'), ('May one wait?', 'With small prostate and thyroid tumours it is already done: watch rather than operate. With breast cancer it is being tested.'), ('Will blood tests replace pictures?', 'Tests for traces of tumour genes find some cancers early. Whether fewer die because of them is being tested in large trials.')]
tryit = [('Estimate.', 'Ask three people how likely cancer is after a positive screening result. Then explain it with a thousand women.'), ('Spam.', 'Your mail filter has the same screw. Would you rather have spam in the inbox or a letter in the spam?'), ('Your leaflet.', 'Look for a leaflet on a check-up. Does it give numbers per thousand?'), ('Three questions.', 'Ask at the next examination what would be done differently afterwards.')]
myths = [('A positive finding means illness.', 'With rare diseases it is usually a false alarm.'), ('Finding early always saves.', 'Only with hares. Birds and tortoises do not benefit.'), ('Longer survival after diagnosis proves the benefit.', 'It can arise solely from an earlier start of the clock.'), ('A whole-body scan gives certainty.', 'It mostly gives chance findings.')]
keys = ['What a finding means depends on how common the disease is.', 'Missed tumours and false alarms are two sides of the same screw.', 'Screening finds above all slow tumours.', 'What counts is whether fewer die, and not survival time.', 'An examination is worth it if its result changes something.']
quiz_intro = 'Ten quick questions on findings.'
people = [
 ('Lester Breslow', '1915–2012<br>United States', 'How habits lengthen life', 'Showed that seven simple habits are worth eleven years. Lived to be 97.'),
 ('Sam Shapiro', '1914–1999<br>United States', 'The first large trial of breast cancer screening (from 1963)', 'With 62,000 women in New York.'),
 ('H. Gilbert Welch', 'United States', 'Research on overdiagnosis', 'Popularised the comparison with the farm.'),
 ('Gerd Gigerenzer', 'Germany', 'Understanding risks', 'Found that many doctors misjudge tests, and that natural frequencies help.')]
REFS = {
 'ahn2014': ref('Ahn, H. S., Kim, H. J. &amp; Welch, H. G.', 2014, 'Korea’s thyroid-cancer “epidemic”: screening and overdiagnosis', '<em>New England Journal of Medicine</em>, 371: 1765–1767.'),
 'nlst2011': ref('National Lung Screening Trial Research Team', 2011, 'Reduced lung-cancer mortality with low-dose computed tomographic screening', '<em>New England Journal of Medicine</em>, 365: 395–409.')}
glossary = [
 G('Screening', 'Examining people without complaints in order to find a disease early.'),
 G('Overdiagnosis', 'Finding a disease that would never have caused complaints.'),
 G('Lead-time bias', 'The seemingly longer survival that arises only because a disease was found earlier.')]
