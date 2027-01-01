title = 'The Smallest Enemies'
summary = 'A map of deaths, a bowl of chlorinated lime and a flask with a bent neck. How people found out that invisible living things make us ill, and how long it took others to believe it.'
stand = 'In the summer of 1854 people were dying in Soho within hours. Everybody blamed the bad air. One doctor went from door to door and asked where the water came from.'
tags = ['epidemics', 'germs', 'history of medicine', 'bacteria', 'public health']
glance = (
 'how a map solved a riddle, why washing hands saves lives, what bacteria, viruses and other germs are, and how fast they multiply.',
 'None. Everything is explained from the beginning.',
 'four interactive figures: the pump in Broad Street, two maternity wards, a ladder of sizes and a growing colony, plus six worked problems.')
sections = [
 ('The Pump', '''
At the end of August 1854 <strong>cholera</strong> broke out in the London district of Soho. It is a diarrhoea so violent that a healthy person can die of it within a day. In ten days more than 500 people died.

Hardly anyone doubted the cause: <strong>miasma</strong>, foul vapours from rubbish and swamps. John Snow, a doctor known for giving anaesthetics, did not believe it. If the poison was in the air, why did it attack the bowels and not the lungs?

Snow went from house to house and entered every death on a <strong>map</strong>. [[snow1855]] They clustered round one point, the water pump in Broad Street. More telling still were the <strong>exceptions</strong>. The workers of the brewery next door remained healthy: they drank beer. And an elderly lady in far-off Hampstead had died. She had liked the water from Broad Street so much that she had it brought to her every day.

On 8 September the handle of the pump was removed.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the map to the microscope.', 'The points are in order but not to scale.')),
 ('A Map as Proof', '''
What makes a map convincing? It <strong>compares</strong>. Not just: many died near the pump. But: near <strong>this</strong> pump many more than near others.

Snow drew the border at which the way to another pump was shorter. Inside it nearly everybody fell ill, outside hardly anyone. Today this is called a <strong>Voronoi diagram</strong>. And where somebody had died outside it, asking often showed that they had passed the pump on the way to school or work.

The outbreak was already fading when the handle was removed, as Snow admitted. That makes the work no smaller. It founded <strong>epidemiology</strong>: the science that looks not at a single patient but at who falls ill, <strong>where</strong>, <strong>when</strong>, and who does not.''', ('pump', 'Deaths around a pump.', 'Move the suspect pump and look for the best explanation.')),
 ('Two Wards', '''
In the general hospital of Vienna there were two maternity wards around 1846. In the first, one woman in ten died of childbed fever, in some months one in <strong>six</strong>. In the second it was one in thirty. Women begged on their knees not to be taken to the first.

Ignaz Semmelweis went through all the differences. Only one remained: in the first ward <strong>medical students</strong> attended, in the second midwives. The students came straight from dissecting corpses. When a colleague died of a wound from a dissecting knife, with the same signs, it became clear: something was being carried over on the <strong>hands</strong>.

From May 1847 everybody had to wash in <strong>chlorinated lime</strong>. Deaths fell to about 2 per cent. And yet Semmelweis was not believed. The explanation was missing, the doctors felt accused, and Semmelweis insulted them. The author of the discovery died in an asylum in 1865, of an infected wound.''', ('wards', 'Before and after.', 'Set how often hands are washed.')),
 ('What Are They?', '''
In the same years Louis Pasteur showed that broth in a flask with a <strong>bent neck</strong> does not go off. Air gets in, but dust and what sits on it do not. So living things do not come from nothing. Robert Koch found the germs themselves: anthrax in 1876, tuberculosis in 1882, and cholera in 1883. [[koch1882]]

There are very different kinds. <strong>Bacteria</strong> are complete living cells, about a thousandth of a millimetre long. Most are harmless or useful. In and on you there live about as many of them as you have cells of your own.

<strong>Viruses</strong> are a hundred times smaller and not really alive: a set of instructions in a packet. They need a cell that copies them. Besides these there are single-celled <strong>parasites</strong> such as that of malaria, <strong>fungi</strong> and worms. Antibiotics help only against bacteria.''', ('ladder', 'How small are germs?', 'Go through the sizes.')),
 ('Twenty Minutes', '''
Under good conditions a gut bacterium divides every <strong>20 minutes</strong>. One becomes two, then four. After seven hours there are two million, after eleven two billion. That explains why food poisoning comes overnight.

If it went on like that, they would weigh as much as the Earth after less than two days. Why don’t they? Because food runs out, waste piles up, and because somebody <strong>eats</strong> them: our immune system.

So whether you fall ill is a <strong>race</strong>. It depends on how many germs get in at the beginning, how fast they multiply and how soon the defence is ready. Each washed hand reduces the first number. Cold slows the second: in a refrigerator one division takes many hours.''', ('colony', 'A colony grows.', 'Change temperature, starting number and defence.')),
 ('From the Single Case to the Many', '''
In the end it was neither medicines nor vaccines that first drove back the great plagues, but <strong>sewers</strong>, clean water, better housing and food. London got its sewers in the 1860s after the “Great Stink”. Cholera never came back there.

But not everything can be stopped with a pipe. Some germs travel from person to person. How many one person infects decides whether a disease dies out or sweeps over a country. This number has become famous. On to <a href="one-makes-three.html">Part 2</a>.''', None)]
problems = [
 ('Doubling', 'One bacterium divides every 20 minutes. How many are there after 5 hours?', '15 doublings: 2¹⁵ = 32,768.'),
 ('Fridge', 'In the refrigerator a division takes 10 hours. How many times more are there after 2 days?', '2^4.8 = 28 times.'),
 ('Two wards', 'In ward 1, 451 of 4,010 women died, in ward 2, 105 of 3,754. What are the shares?', '11.2% and 2.8%: four times as many.'),
 ('Size', 'How many viruses of 0.1 µm fit side by side on a millimetre?', '10,000.'),
 ('Soap', 'Washing removes 99% of 100,000 germs. How many doublings does it take to make up for that?', 'log₂ 100 = 6.6: more than two hours.'),
 ('Pump', 'Near the pump 180 of 900 people fell ill, further off 30 of 1,500. How many times greater was the risk?', '20% against 2%: ten times.')]
openq = [('How many germs are still unknown?', 'Estimates speak of hundreds of thousands of viruses in mammals and birds that could possibly infect people.'), ('How do our own bacteria protect us?', 'They take up space and food and train the defence. Which ones do what is being studied intensively.'), ('Why did people not believe Semmelweis?', 'How new insights win over professionals is still a topical question.')]
tryit = [('Glitter.', 'Put glitter on one person’s hand and shake hands all round. Where is it after ten minutes?'), ('Three slices of bread.', 'Seal one slice touched with unwashed hands, one with washed hands and one untouched in bags. Look (without opening) after a week.'), ('Draw a map.', 'Enter on a plan who in your class or office had a cold when. Is there a pattern?'), ('Twenty seconds.', 'Wash your hands for as long as “Happy Birthday” lasts when sung twice. How long do you usually take?')]
myths = [('All bacteria are harmful.', 'Most are harmless, many we need.'), ('Antibiotics help against flu and colds.', 'Those are viruses. Antibiotics do nothing to them.'), ('Cold makes colds.', 'Viruses make them. In winter they spread more easily.'), ('Snow ended the outbreak with the pump handle.', 'It was already fading. The importance lies in the method.')]
keys = ['Snow’s map showed that cholera came with the water.', 'Semmelweis showed that hands carry disease.', 'Germs are bacteria, viruses, parasites and fungi.', 'Bacteria can double every 20 minutes, until food or the defence stops them.', 'Clean water and sewers have saved more lives than almost any medicine.']
quiz_intro = 'Ten quick questions on the discovery of germs.'
people = [
 ('John Snow', '1813–1858<br>England', 'Cholera and water (1854)', 'Gave Queen Victoria chloroform at the birth of two of her children.'),
 ('Ignaz Semmelweis', '1818–1865<br>Hungary, Austria', 'Hand washing (1847)', 'The reflex of rejecting uncomfortable findings is named after Semmelweis.'),
 ('Louis Pasteur', '1822–1895<br>France', 'Germ theory, vaccines', 'Was a chemist and not a doctor.'),
 ('Robert Koch', '1843–1910<br>Germany', 'Tuberculosis bacterium (1882)', 'Began research as a country doctor, with a microscope that was a birthday present.')]
REFS = {
 'snow1855': ref('Snow, J.', 1855, 'On the Mode of Communication of Cholera', '2nd edition. John Churchill, London.'),
 'koch1882': ref('Koch, R.', 1882, 'Die Ätiologie der Tuberkulose', '<em>Berliner Klinische Wochenschrift</em>, 19: 221–230.')}
glossary = [
 G('Epidemiology', 'The study of who falls ill, where, when and why, in whole populations.'),
 G('Miasma', 'The foul air that was long thought to cause disease.')]
