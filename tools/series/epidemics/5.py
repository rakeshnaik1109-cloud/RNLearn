title = 'A Key for Every Lock'
summary = 'With 20,000 genes your body can make billions of different antibodies, even against things that have never existed. How it does so, and how evolution takes place in your neck within two weeks.'
stand = 'In 1976 a researcher compared the genes of an embryo with those of a grown antibody cell, and they did not match. Until then everyone believed that genes never change during life.'
tags = ['immunity', 'antibodies', 'genetics', 'evolution', 'medicine']
glance = (
 'what antibodies look like and do, how a few gene pieces yield billions of them, how they improve through mutation and selection, and how they became medicines and pregnancy tests.',
 'Part 4.',
 'four interactive figures: a lottery of genes, locks and keys, evolution in a lymph node and the question of how much is enough, plus six worked problems.')
sections = [
 ('The Blood of a Horse', '''
In 1890 children were dying of <strong>diphtheria</strong>: a membrane in the throat suffocated them. Emil von Behring and Shibasaburo Kitasato in Berlin injected animals with small amounts of the poison of the bacteria. The animals became immune, and even better: their <strong>blood serum</strong> could protect others. [[behring1890]]

Soon stables full of horses were producing serum for hospitals. The death rate fell by half. Something in the blood caught the poison. It was called an <strong>antibody</strong>.

Today we know what it looks like: a protein in the shape of a <strong>Y</strong>. The two arms grip, and their tips differ from antibody to antibody. The stem calls for help.

Antibodies work in three ways. They <strong>block</strong>: a virus whose hooks are covered cannot get into any cell. They <strong>mark</strong>, so that eating cells pounce. And they <strong>clump</strong> germs together.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From horse serum to designed antibodies.', 'The points are in order but not to scale.')),
 ('The Lottery', '''
Your body can recognise more different shapes than it has genes, and by far. For decades nobody knew how.

In 1976 Susumu Tonegawa found the answer: every B cell <strong>cuts up</strong> its own genome and puts it together anew. [[tonegawa1976]] In the gene for the tip of an antibody there are not one but many pieces to choose from: about 40 of kind V, 23 of kind D, 6 of kind J. One of each is drawn by lot. The same happens with the second chain.

That alone yields a few million combinations. And at the joints building blocks are added or lost <strong>at random</strong>. So the number rises beyond a hundred billion, more than you have B cells.

So your body does not know the enemy. It makes <strong>everything possible</strong> and waits to see what is needed. Two out of three attempts end in a gene that cannot be read. Nature can afford this waste.''', ('lots', 'Draw an antibody.', 'Choose how many pieces there are and draw lots.')),
 ('Lock and Key', '''
An antibody fits its target, the <strong>antigen</strong>, like a key its lock: bump against dent, positive charge against negative charge. It doesn’t stick by glue but by many weak forces that only act when it lies really <strong>close</strong>.

How well it fits is measured by how much of it is needed to cover half of the targets. With a good antibody a tenth of a milligram per litre of water or so is enough.

It does not recognise the <strong>whole</strong> germ but a patch as large as a few amino acids. If this patch changes, the key no longer fits. That is one reason why flu comes back each year. It may also happen that a key opens a <strong>foreign</strong> lock that looks similar. If this is a lock of our own body, trouble threatens: after some throat infections antibodies attack the heart valves.''', ('fit', 'Which key fits?', 'Compare antibodies with a germ.')),
 ('Evolution in Two Weeks', '''
The antibodies of the first days are rather poor. After two weeks they bind a hundred times better. How come?

In the lymph nodes little <strong>training camps</strong> form. There B cells divide and make <strong>copying errors</strong> in exactly the gene for the antibody tip, a million times more often than elsewhere. Most errors make it worse. But each cell must then compete for pieces of the germ. Whoever binds best gets the most, and with it the signal to <strong>survive</strong>. The others die.

Then it starts again. Mutation, selection, multiplication: that is evolution as Darwin described it, but not over millions of years. It happens in <strong>your neck</strong> while you drink tea with honey.

And it is a reason why vaccinations are repeated months later. The camps have had time in the meantime.''', ('ripen', 'Generation by generation.', 'Change the error rate and the strictness.')),
 ('How Much Is Enough?', '''
To block a virus it is not enough to have antibodies. There must be enough <strong>of them</strong>, and they must fit well <strong>enough</strong>.

After an infection or vaccination the number first rises steeply. Then it falls, quickly at first, later ever more slowly, since long-lived cells in the bone marrow go on producing. With measles it is enough for a lifetime, with tetanus for ten years or more. With corona and flu it is often only months until one can be infected again. Yet protection against <strong>severe</strong> illness lasts longer, since T cells and memory cells help.

Since 1975 antibodies can be made outside the body. César Milstein and Georges Köhler fused a B cell with a cancer cell: it lives for ever and makes only <strong>one</strong> kind. Today more than a hundred such medicines exist, against cancer, rheumatism and asthma. The line on a pregnancy test is made by them too.''', ('enough', 'Protection over time.', 'Change quality and amount, and wait.')),
 ('A Rehearsal Without Danger', '''
Our body holds a ready key for almost every lock. Only it takes two weeks to find and improve the right one. With smallpox or diphtheria that was too long for many.

What if one could show the body the lock <strong>before</strong> the burglar comes? That is exactly what a country doctor did in 1796, with the help of a milkmaid and a cow called Blossom. On to <a href="the-cow-and-the-vaccine.html">Part 6</a>.''', None)]
problems = [
 ('Combinations', '40 V, 23 D and 6 J pieces. How many heavy chains are possible?', '40 × 23 × 6 = 5,520.'),
 ('Two chains', 'About 320 combinations for the light chain. How many antibodies does that make?', '5,520 × 320 = 1.8 million, before the random joints.'),
 ('Joints', 'Random building blocks multiply that by 100,000. How many are there then?', '1.8 × 10¹¹.'),
 ('Waning', 'Antibodies halve every 23 days. How much is left after 92 days if none are made?', '1/16 = 6%.'),
 ('Binding', 'The concentration is 9 times that at which half is bound. What share of the targets is covered?', '9/(9 + 1) = 90%.'),
 ('Improvement', 'Each round improves binding 2.5-fold. How much is it after 5 rounds?', '2.5⁵ = 98-fold.')]
openq = [('Can one train antibodies that fit all variants?', 'With HIV and flu there are rare antibodies that hit almost all strains. How to make the body produce them by vaccination is an open question.'), ('Why do some live so long in the bone marrow?', 'Some antibody-making cells last for decades. What keeps them alive is only partly known.'), ('Can antibodies be designed on the computer?', 'With learned models that works better and better. Whether such designs act in the body must still be tested.')]
tryit = [('Draw lots.', 'Write 4 first names, 3 middle names and 2 surnames on slips. How many people can you make? Now add a random letter.'), ('A test strip.', 'Find out how the line on a pregnancy or corona test comes about. Where are the antibodies?'), ('Vaccination card.', 'When was your last tetanus vaccination? After ten years it should be refreshed.'), ('Evolution with dice.', 'Throw five dice. Keep the best two, copy them and throw the others again. How soon do you have only sixes?')]
myths = [('The body makes a suitable antibody to order.', 'It makes all possible ones at random and multiplies those that fit.'), ('Genes are the same in all cells.', 'In B and T cells pieces are cut out and joined anew.'), ('If the antibodies are gone, so is the protection.', 'Memory cells can make new ones within days.'), ('Antibodies kill viruses.', 'They block and mark. Others do the clearing up.')]
keys = ['Antibodies are Y-shaped proteins that block and mark germs.', 'Random combinations of gene pieces give billions of different ones.', 'They recognise a small patch on the germ.', 'Through mutation and selection they become a hundred times better within weeks.', 'Antibodies made in the laboratory are medicines and tests.']
quiz_intro = 'Ten quick questions on antibodies.'
people = [
 ('Shibasaburo Kitasato', '1853–1931<br>Japan', 'Serum against tetanus and diphtheria (1890)', 'Only Behring got the first Nobel Prize for medicine.'),
 ('Susumu Tonegawa', 'Japan', 'How genes for antibodies are put together (1976)', 'Nobel Prize 1987. Later did research on memory in the brain.'),
 ('César Milstein', '1927–2002<br>Argentina, England', 'Monoclonal antibodies (1975)', 'Did not have them patented.'),
 ('Frances Arnold and Greg Winter', 'United States; England', 'Evolution in the laboratory', 'Winter used it to breed antibodies. Nobel Prize 2018.')]
REFS = {
 'behring1890': ref('von Behring, E. &amp; Kitasato, S.', 1890, 'Ueber das Zustandekommen der Diphtherie-Immunität und der Tetanus-Immunität bei Thieren', '<em>Deutsche Medizinische Wochenschrift</em>, 16: 1113–1114.'),
 'tonegawa1976': ref('Hozumi, N. &amp; Tonegawa, S.', 1976, 'Evidence for somatic rearrangement of immunoglobulin genes coding for variable and constant regions', '<em>Proceedings of the National Academy of Sciences</em>, 73: 3628–3632.')}
glossary = [
 G('Antibody', 'A Y-shaped protein that binds to one particular foreign shape.', 'antibodies'),
 G('Antigen', 'Anything that an antibody or a T cell can recognise.', 'antigens'),
 G('B cell', 'A white blood cell that makes antibodies.', 'B cells'),
 G('Affinity maturation', 'The improvement of antibodies through mutation and selection during an immune response.'),
 G('Monoclonal antibody', 'An antibody of one single kind made in the laboratory.', 'monoclonal antibodies')]
