title = 'Viruses That Change'
summary = 'Why there is a new flu vaccine every year, how one reads the past of a virus from its copying errors, what happens when two viruses meet in a pig, and how a disease jumps from a bat to us.'
stand = 'A virus is a text of a few thousand letters that has itself copied, badly. It is the bad copying that makes it so successful.'
tags = ['viruses', 'evolution', 'genetics', 'influenza', 'pandemics']
glance = (
 'how quickly viruses change, how their family tree and age can be read from that, how flu viruses swap genes, and what has to happen for an animal virus to cause a pandemic.',
 'Parts 2 and 5.',
 'four interactive figures: a flu virus on the run from immunity, a clock in the genome, shuffled genes and a leap across species, plus six worked problems.')
sections = [
 ('Poor Copyists', '''
When your cells copy their genome, they check it several times. They make about one error in a billion letters. Viruses with RNA, such as flu, HIV or measles, do without checking: one error in some ten thousand letters. As their genome is about ten thousand letters long, more than every second copy is <strong>a little different</strong>.

Most errors do harm, many do nothing. But an infected person carries billions of viruses, and among them almost <strong>every</strong> possible single change occurs. If one of them is useful, it prevails.

For the virus it is a balancing act. Too few errors, and it cannot adapt. Too many, and its offspring are no longer viable. Some medicines make use of that: they make the virus copy <strong>even worse</strong>, until it perishes of its own errors.

Coronaviruses, by the way, have a proofreader. They change more slowly than flu.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Pandemics and how we learned to read them.', 'The points are in order but not to scale.')),
 ('On the Run', '''
Why can you have flu again and again but measles only once?

On the surface of the <strong>flu virus</strong> sit hooks with which it gets into cells. Our antibodies grip their tips. When many people are immune to one form, a virus with a slightly <strong>altered tip</strong> has an advantage: it finds more people it can infect. It prevails, people become immune to it, and everything begins again. This is called <strong>antigenic drift</strong>. [[smith2004]]

So twice a year experts meet and guess which strains will come <strong>next season</strong>. Producing the vaccine takes six months. Sometimes they guess wrong.

Measles cannot do that. Its hooks only work in one shape. If it changes them, it no longer gets in. Vaccines of 1963 still help today.''', ('drift', 'Flee from immunity.', 'Let the years pass and vaccinate.')),
 ('A Clock Made of Errors', '''
Errors happen at about a <strong>constant rate</strong>. With the coronavirus it was about two per month in 30,000 letters. So if two viruses differ in eight places, their common ancestor lived about two months ago, since both lines have collected errors.

That makes a <strong>clock</strong>. One reads the genomes of many samples, plots their errors against the date, and draws a line. Where it meets zero, the outbreak began. For the pandemic of 2020 that gives late autumn 2019. For <strong>HIV</strong> one comes to about 1910 to 1930, in Kinshasa. [[worobey2008]] It had been spreading for half a century before anybody noticed.

And shared errors show who got it <strong>from whom</strong>. So one can see whether an outbreak in a hospital has one source or five.''', ('clock', 'When did it begin?', 'Draw the line through the samples.')),
 ('Shuffled Cards', '''
The flu virus can do something else. Its genome lies in <strong>eight pieces</strong>. If two different flu viruses infect the same cell, the pieces get mixed. 256 combinations are possible.

That becomes dangerous if one of them comes from <strong>birds</strong>. Wild ducks carry all kinds of flu viruses without becoming ill. Pigs can catch viruses from birds and from people. They are the <strong>mixing vessel</strong>. If a virus comes out that has hooks nobody knows but is good at spreading among people, there is a pandemic. This leap is called <strong>antigenic shift</strong>.

So it was in 1957, 1968 and 2009. In <strong>1918</strong> a virus from birds had probably made its way into people almost entirely. Some 50 million died, more than in the First World War, and many of them were young and healthy.''', ('mix', 'A mixing vessel.', 'Shuffle two viruses. Which mixtures are dangerous?')),
 ('The Leap', '''
About three out of four new infectious diseases come from <strong>animals</strong>: HIV from chimpanzees, Ebola and SARS probably from bats, measles long ago from cattle. This is called <strong>spillover</strong>.

Most leaps go nowhere. The virus does not fit our cells well, each infected person infects fewer than one other, and the chain breaks off. But each such chain is a <strong>training session</strong>. The longer it lasts, the greater the chance that an adaptation happens before it ends. [[antia2003]] So it makes a great difference whether R is 0.3 or 0.9.

Two things increase the danger: more <strong>leaps</strong>, when we cut into forests and keep animals crowded together, and a larger R. How the pandemic of 2020 began, whether at a market or otherwise, is still not finally settled. Many clues point to the market in Wuhan.''', ('leap', 'Animal, human, human.', 'How often do chains adapt before they break off?')),
 ('Reading Along', '''
For the first time in history we can read along <strong>while</strong> a virus changes. In 2020 the genome was public on 11 January, eleven days after the first report. Two days later the vaccine had been designed on the computer. Since then over 15 million genomes have been collected.

But reading is not acting. When should one sound the alarm? How reliable is a test? And what does one do if the data are incomplete, as they always are at the beginning? On to the last part: <a href="watching-and-deciding.html">Part 10</a>.''', None)]
problems = [
 ('Errors', 'One error in 10,000 letters, 13,500 letters long. What share of copies is without error?', 'e^−1.35 = 26%.'),
 ('All variants', '13,500 letters, 3 alternatives each. How many single changes are there?', '40,500. With billions of copies all of them occur.'),
 ('Clock', 'Two samples from the same day differ in 12 places, 2 errors a month per line. When did they separate?', '12/(2 × 2) = 3 months earlier.'),
 ('Eight pieces', 'How many mixtures do two viruses give, and how many of them are new?', '2⁸ = 256, 254 of them new.'),
 ('Chains', 'At R = 0.8 a chain has 1/(1 − R) cases on average. How many?', '5. At R = 0.95 it would be 20.'),
 ('Chance', 'In each case an adaptation occurs with 1 in 1,000. How likely is it per leap at R = 0.8?', 'About 5/1,000 = 0.5%. With 200 leaps about one success is to be expected.')]
openq = [('Can one predict the next flu?', 'Computer models that estimate the fitness of strains already help in the choice. Surprises remain.'), ('Which animal virus will be next?', 'There are more candidates than one can watch. Bird flu H5N1 in cattle has been causing concern since 2024.'), ('Should one make viruses more dangerous in the laboratory in order to understand them?', 'This kind of research is disputed. The benefit must be weighed against the risk of an accident.')]
tryit = [('Chinese whispers.', 'Pass on a sentence through ten people by whispering. How many errors creep in? Could you reconstruct the order from written slips?'), ('Family tree.', 'Write a word on slips and copy it over several generations, changing one letter now and then. Can someone else draw the tree?'), ('Shuffle cards.', 'Put eight red and eight black cards numbered 1 to 8 in a bag and draw one of each number. How often do you get all red?'), ('Look it up.', 'On the web page Nextstrain you can see the family trees of current viruses.')]
myths = [('Viruses always become milder with time.', 'Sometimes, but there is no law. It depends on what helps them to spread.'), ('Viruses mutate in order to escape us.', 'They mutate by chance. What escapes is left over.'), ('The flu vaccine is useless because it has to be new each year.', 'It is new because the virus is new. It usually prevents a third to a half of illnesses.'), ('New diseases come from nowhere.', 'Almost all come from animals.')]
keys = ['RNA viruses copy badly and so change fast.', 'Flu escapes our immunity by small changes each year.', 'The number of errors tells when an outbreak began.', 'If two flu viruses swap pieces, a pandemic can arise.', 'Most leaps from animals break off, but each is a chance to adapt.']
quiz_intro = 'Ten quick questions on changing viruses.'
people = [
 ('Maurice Hilleman', '1919–2005<br>United States', 'Recognised the pandemic of 1957 in advance', 'From a newspaper article about long queues outside clinics in Hong Kong.'),
 ('Johan Hultin', '1924–2022<br>Sweden, United States', 'The virus of 1918', 'Dug for it in the permafrost of Alaska in 1951 and, successfully, again in 1997 at the age of 72.'),
 ('Zhang Yongzhen', 'China', 'Genome of the new coronavirus (2020)', 'Released it for publication on 11 January 2020.'),
 ('Beatrice Hahn', 'Germany, United States', 'Origin of HIV in chimpanzees (1999)', 'Found it in droppings from the forest.')]
REFS = {
 'smith2004': ref('Smith, D. J. et al.', 2004, 'Mapping the antigenic and genetic evolution of influenza virus', '<em>Science</em>, 305: 371–376.'),
 'worobey2008': ref('Worobey, M. et al.', 2008, 'Direct evidence of extensive diversity of HIV-1 in Kinshasa by 1960', '<em>Nature</em>, 455: 661–664.'),
 'antia2003': ref('Antia, R. et al.', 2003, 'The role of evolution in the emergence of infectious diseases', '<em>Nature</em>, 426: 658–661.')}
glossary = [
 G('Antigenic drift', 'The gradual change of a virus surface that lets it escape immunity.'),
 G('Antigenic shift', 'A sudden change of a flu virus by swapping gene pieces with another.'),
 G('Molecular clock', 'Estimating the age of a common ancestor from the number of copying errors.'),
 G('Spillover', 'The leap of a germ from animals to people.'),
 G('Pandemic', 'An epidemic that spreads over several continents.', 'pandemics')]
