title = 'The Army Within'
summary = 'A wall, patrols, an alarm and a school in which most pupils fail the exam. How the body tells friend from foe, why fever may be useful and why the second time is so much easier.'
stand = 'At this moment a few thousand of your cells are checking whether you are still you. You only notice them when they find something: then you call it being ill.'
tags = ['immunity', 'biology', 'white blood cells', 'fever', 'medicine']
glance = (
 'how skin, scavenger cells and alarm signals fight off most germs, what fever does, how T cells learn not to attack the body, and what immune memory is.',
 'Part 1.',
 'four interactive figures: a hunting cell, a week of infection, a fever to set and the school of the T cells, plus six worked problems.')
sections = [
 ('Walls and Patrols', '''
Most attacks fail at the <strong>wall</strong>. Skin is dry, sour and sheds itself constantly. In the nose mucus catches dust and germs, and tiny hairs sweep it to the throat, where you swallow it. Stomach acid does the rest.

If a thorn breaks through the skin, the <strong>patrols</strong> come. In 1882 Ilya Mechnikov in Messina stuck rose thorns into transparent starfish larvae. By the next morning cells had gathered round the thorn. They were <strong>eating</strong> what did not belong there. Mechnikov called them phagocytes, eating cells.

Each day your bone marrow makes about a hundred billion <strong>neutrophils</strong>. Each lives for a day or so, and if called they rush from the blood into the tissue, swallow bacteria and die. What is left over is called <strong>pus</strong>.

Redness, heat, swelling, pain: that is not the germ’s doing but the defence’s. The vessels widen so that more helpers can get through.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a starfish to new cancer medicines.', 'The points are in order but not to scale.')),
 ('How a Cell Hunts', '''
A white blood cell has no eyes. How does it find a bacterium?

It <strong>smells</strong> it. Bacteria begin all their proteins with a particular building block that gives them away, and injured tissue sends out signals too. The cell compares how much arrives at its front and at its back, a difference of one per cent or so is enough, and creeps towards the stronger side.

And how does it know that something is an <strong>enemy</strong>? In 1989 Charles Janeway suggested that the body has feelers for patterns that only germs have: parts of bacterial walls, whips, foreign genetic material. In the 1990s they were found, first in flies and then in mice. [[poltorak1998]] They are called <strong>Toll-like receptors</strong>, and you have ten kinds.

This <strong>innate</strong> defence acts within minutes, always in the same way. It copes with most things before you notice.''', ('hunt', 'Follow the scent.', 'Let a white blood cell hunt.')),
 ('A Week of Illness', '''
If the patrols don’t manage it, the second army is called, the <strong>adaptive</strong> defence. It is slow but aimed precisely.

Scavenger cells carry pieces of the enemy into the nearest <strong>lymph node</strong>. There they are shown to millions of <strong>T cells</strong> and <strong>B cells</strong>. Each has a different feeler, and by chance one in a hundred thousand or so fits. That one starts to divide, every eight hours or so. After a week one has become many thousands. That is what makes the nodes in your neck swell.

Some T cells <strong>kill</strong> cells in which viruses are multiplying. Others coordinate. B cells make antibodies, and about them you will read in the next part.

Afterwards most of them die. A few remain for years, often for life. If the same germ comes back, they are ready <strong>within two or three days</strong>, before you notice anything. That is immunity.''', ('week', 'The first and the second time.', 'Compare an infection with and without memory.')),
 ('Is Fever Good or Bad?', '''
Fever is no accident. The brain sets the thermostat <strong>higher</strong>, on a signal from the defence. That is why you shiver: you are too cold for the new setting.

Many germs grow more slowly at 39 degrees, and many defence cells work faster. Even lizards, which cannot make a fever, go and lie in the sun when they are infected. If they are prevented from doing so, more of them die.

But it is expensive. Each degree costs about a tenth more energy, and above 41 degrees it gets dangerous. So it is a <strong>trade-off</strong>. Lowering a moderate fever mainly makes one feel better. It hardly changes how long an ordinary infection lasts.''', ('fever', 'Set the temperature.', 'Find the best balance.')),
 ('A School with a Hard Exam', '''
If the feelers of the T cells are put together <strong>at random</strong>, some must fit one’s own body. Why don’t they attack us?

Young T cells go to school in the <strong>thymus</strong>, a small organ behind the breastbone. There are two exams. First: can you recognise anything at all? Whoever cannot dies. Second: do you react too strongly to something of our own? Whoever does dies as well. Of a hundred pupils only two or three pass.

A few mistakes slip through. For them there are <strong>guards</strong>, regulatory T cells, that hold the others back. [[sakaguchi1995]] If that fails, <strong>autoimmune diseases</strong> such as type 1 diabetes, rheumatoid arthritis or multiple sclerosis develop. If harmless pollen is taken for an enemy, that is an allergy.

Today one can release these brakes on purpose, so that the defence attacks <strong>tumours</strong>. For some people with skin cancer that has turned months into years.''', ('school', 'Two exams.', 'Set the strictness. What gets through?')),
 ('Feelers by the Billion', '''
We have a strange army. It does not know its enemies, and yet it has a soldier for each of them, including for viruses that do not exist yet.

How can that be? We have only about 20,000 genes, and yet our bodies can make billions of different antibodies. The solution to this puzzle is one of the most beautiful in biology. On to <a href="a-key-for-every-lock.html">Part 5</a>.''', None)]
problems = [
 ('Dividing', 'A T cell divides every 8 hours. How many descendants does it have after 5 days?', '15 divisions: 32,768.'),
 ('Needle in a haystack', 'One in 100,000 T cells fits, and you have 300 billion. How many fit?', '3 million, but spread over the whole body.'),
 ('School', '50 million young T cells enter the thymus every day and 3% pass. How many is that?', '1.5 million a day.'),
 ('Neutrophils', '100 billion cells a day at 0.3 nanograms each. How much does that weigh?', '30 grams a day.'),
 ('Fever', 'Resting energy 7,000 kJ a day, 10% more per degree. How much more is it at 39.5 °C?', '2.5 degrees: about 1,750 kJ, like a small meal.'),
 ('Speed', 'A neutrophil creeps 10 µm a minute. How long does it need for 1 mm?', '100 minutes.')]
openq = [('Why does the defence sometimes overreact?', 'In severe infections it is often the defence itself that kills. Predicting in whom is not yet possible.'), ('Why are autoimmune diseases increasing?', 'Cleaner childhoods, other gut bacteria, viruses such as Epstein–Barr: there are clues but no complete picture.'), ('Why does the defence grow old?', 'The thymus shrinks from puberty on. Whether that can be stopped is being studied.')]
tryit = [('Swollen nodes.', 'Feel below your jaw next time you have a cold. That is where T cells are dividing.'), ('Watch a scratch.', 'When does a small scratch turn red, and when is that gone? Write down the hours.'), ('Diary of a cold.', 'Write down each day how you feel, from 0 to 10. Does the curve look like the one in the figure?'), ('Vitamin claims.', 'Look for a product that “strengthens the immune system”. What evidence is named?')]
myths = [('One should boost the immune system as much as possible.', 'Too strong is as harmful as too weak. Sleep, movement and vaccinations help, pills hardly.'), ('Fever must always be lowered.', 'Moderate fever is part of the defence. With babies and very high fever one needs a doctor.'), ('Green mucus means bacteria.', 'The colour comes from our own white blood cells, with viruses too.'), ('Getting sick often trains the defence like a muscle.', 'It learns particular germs. Measles even deletes memory.')]
keys = ['Skin and mucous membranes stop most germs.', 'The innate defence recognises patterns and acts within minutes.', 'The adaptive defence needs about a week and remembers afterwards.', 'Fever is made by the body on purpose and has costs.', 'T cells that attack the body are sorted out in the thymus.']
quiz_intro = 'Ten quick questions on the defence.'
people = [
 ('Ilya Mechnikov', '1845–1916<br>Ukraine, France', 'Eating cells (1882)', 'Nobel Prize 1908. Recommended yoghurt for a long life.'),
 ('Jacques Miller', 'France, Australia', 'What the thymus is for (1961)', 'It had been thought to be a useless leftover.'),
 ('Shimon Sakaguchi', 'Japan', 'Regulatory T cells (1995)', 'Nobel Prize 2025 with Mary Brunkow and Fred Ramsdell.'),
 ('Tasuku Honjo', 'Japan', 'A brake on T cells and its release in cancer', 'Nobel Prize 2018 with James Allison.')]
REFS = {
 'poltorak1998': ref('Poltorak, A. et al.', 1998, 'Defective LPS signaling in C3H/HeJ and C57BL/10ScCr mice: mutations in Tlr4 gene', '<em>Science</em>, 282: 2085–2088.'),
 'sakaguchi1995': ref('Sakaguchi, S. et al.', 1995, 'Immunologic self-tolerance maintained by activated T cells expressing IL-2 receptor alpha-chains (CD25)', '<em>Journal of Immunology</em>, 155: 1151–1164.')}
glossary = [
 G('Neutrophil', 'The most common white blood cell, which swallows bacteria and dies soon after.', 'neutrophils'),
 G('Innate immunity', 'The defence one is born with, which recognises general patterns of germs.'),
 G('Adaptive immunity', 'The defence that learns particular germs and remembers them.'),
 G('T cell', 'A white blood cell that kills infected cells or directs the defence.', 'T cells'),
 G('Thymus', 'The organ in which T cells are tested.'),
 G('Autoimmune disease', 'A disease in which the defence attacks the body’s own tissue.', 'autoimmune diseases')]
