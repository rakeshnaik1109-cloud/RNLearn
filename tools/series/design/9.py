title = 'Machines That Dream Up Designs'
summary = 'Say what you want, and a network answers with a design. But one wish has many right answers, and their average is wrong. How tandems, forgers and noise removers deal with that.'
stand = 'One signpost says: to the lake, turn left. Another says: to the lake, turn right. Both are correct. A machine that learns from both walks straight on into the swamp.'
tags = ['inverse design', 'neural networks', 'diffusion models', 'generative models', 'optics']
glance = (
 'why the direct way from wish to design fails, how two networks in tandem help, how designs condense out of noise, and how one uses such proposals sensibly.',
 '<a href="a-model-of-the-model.html">Part 7</a>: networks as stand-ins.',
 'four interactive figures: the wrong average, a tandem in training, designs out of noise and the choice among several proposals, plus six worked problems.')
sections = [
 ('The Dream of the Direct Way', '''
All methods so far search. They propose, calculate, improve. Each new wish starts from the beginning.

But a neural network can learn to go from thickness to colour. Then why not turn round the examples and teach it <strong>from colour to thickness</strong>? You type in the spectrum you want, and a thousandth of a second later the design is there. No search, no waiting.

Many people had this idea, and many were surprised. They took good data, a large network and a long training, and out came <strong>nonsense</strong>. Not noise, but polite, smooth, plausible nonsense: designs that had little to do with the wish.

It was not the network that was to blame, and not the lack of data. We have known the reason since <a href="asking-backwards.html">Part 1</a>: a backward question can have <strong>many answers</strong>. This harmless remark now comes back with a vengeance. And the ways out that people have found are among the most ingenious ideas of recent years.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From contradicting examples to designs out of noise.', 'The points are in order but not to scale.')),
 ('The Average of Two Truths', '''
Take the simplest case. One film, and the wish is 12% reflection in green. Two thicknesses do it: a thin one on the way up the hill and a thick one on the way down.

Among the training examples there are both. One says: 12% belongs to the thin film. The next says: 12% belongs to the thick one. What should the network do? It was told to keep its <strong>average squared error</strong> small. The best compromise between two contradicting answers is the <strong>middle</strong>.

And the middle lies exactly on the summit, where the reflection is 20%. So the network answers every wish with the same film, and that film fulfils hardly any of them. It is not a little wrong. It is as wrong as it can be.

One finds this pattern everywhere, by the way. The average of two good melodies is not a melody. Half left and half right is the tree. Whenever there are several right answers, <strong>averaging is the wrong rule</strong>.''', ('mean', 'Two right answers and their average.', 'Change the wish and follow the red dot.')),
 ('A Bicycle for Two', '''
In 2018 Dianjing Liu and colleagues proposed a way out that is as simple as it is clever. [[liu2018]] One takes <strong>two networks</strong>. The rear one is the stand-in from Part 7. It knows what each design does, and it is no longer changed. The front one makes proposals.

Now the front one is not asked: is your thickness the same as in the example? It is asked: <strong>does your proposal do what was wished for?</strong> The rear one judges that. Whether the film is thin or thick does not matter to it. So there is no contradiction any more.

This is called a <strong>tandem network</strong>. Look at the training. The network starts with the same guess for everybody. Then its proposals spread out until almost every wish is fulfilled.

But which side? That depends only on the start. The tandem decides for <strong>one answer</strong> and forgets all others. Perhaps the other film would be cheaper or more robust. It will never mention it. If you want to have a choice, you need a machine that does not give an answer but <strong>throws dice</strong>, and throws them well.''', ('tandem', 'Judged by the effect.', 'Let it train. Then change the first guess to 95 nm.')),
 ('Out of the Fog', '''
Such machines are called <strong>generators</strong>. They do not say “this is the design”, but “here is one that could suit, and here is another”. One knows them from pictures and texts.

One way uses two networks that fight. A <a href="generative-adversarial-networks.html">forger</a> invents designs, a detective tries to tell them from real ones. In 2018 this was used for surfaces with tiny structures. [[liuz2018]] The forgers have a bad habit, though: if one trick succeeds, they repeat it for ever.

The other way is <strong>diffusion</strong>. Take good designs and add noise, more and more, until only fog is left. Train a network to undo <strong>one small step</strong> of it. Then start from pure fog and let it remove noise, step by step. Out of nothing a design condenses. More about it in <a href="diffusion-models.html">Diffusion Models</a>. Since 2023 it has been used for optical surfaces. [[zhang2023]]

Move the slider: the points drift from everywhere into the good regions, and into <strong>all</strong> of them, not only into one. That is the progress compared with the tandem. But show the machine only three examples, and it will repeat exactly these three. It can recombine what it has seen. It does not know what lies beyond.''', ('dream', 'Designs condense out of noise.', 'Remove the noise. Then show fewer examples.')),
 ('Proposals Are Not Results', '''
How good are such proposals? Better than chance, clearly. But a single one is rarely the best. It looks like its models, and the models were good, not perfect.

So one uses generators as one uses a talkative colleague: let them make <strong>many proposals</strong>, check each with the exact calculation, and throw most of them away. Since each one costs almost nothing, that is fine.

And then comes the old friend from Part 3: from the best proposals one goes <strong>downhill</strong> for a while. The figure shows what each ingredient brings. A generator with downhill steps is good after very few proposals. But look at the amber line too: chance with downhill steps catches up after some more starts. For a small problem like ours the generator is a <strong>luxury</strong>.

With large problems, where each downhill walk takes a day, a good start is worth a lot. Jiaqi Jiang and Jonathan Fan went a step further in 2019. Their generator never sees any example. It makes proposals, the two waves of <a href="two-calculations-instead-of-a-million.html">Part 5</a> give advice for each, and the <strong>generator itself</strong> learns from that. So gradually it proposes better ones. [[jiang2019]]''', ('pick', 'What each ingredient brings.', 'Compare the lines for 1, 5 and 30 proposals.')),
 ('Is That Creativity?', '''
People like to ask whether such machines are creative. A sober answer: they know which designs are <strong>usual among good ones</strong>, and they can produce new ones of this kind. That is more than copying and less than inventing. A generator that has only seen gratings will never propose a lens.

It is different when the merit comes from physics itself, as with Jiang and Fan or in <a href="shapes-nobody-would-draw.html">Part 6</a>. There something can arise that was in no collection. But there the source of the new is not the network. It is the <strong>wave equation</strong>, which was asked often enough.

A review of the field sums it up like this: learned and calculated methods complement each other, and data are the bottleneck. [[ma2021]] Every example in the collection has to be calculated first, by somebody, somewhere.

So we now have a whole toolbox: slopes, evolution, two waves, stand-ins, clever experiments, generators. All of them deliver designs that shine on the screen. Only one question is left, and it is the one that everything depends on. Does it still work <strong>when somebody builds it?</strong> On to <a href="will-it-survive-the-workshop.html">Part 10</a>.''', None)]
problems = [
 ('The middle', 'Examples say: wish 10 belongs to 20 nm (three times) and to 110 nm (once). What does a network with squared errors learn?', '(3 · 20 + 110) ÷ 4 = 42.5 nm. Right for nobody.'),
 ('Other punishment', 'What does it learn if the absolute error is punished instead of the squared one?', 'The median, here 20 nm. This is right by luck, because one answer is in the majority.'),
 ('Hit rate', 'A generator hits with a chance of 30%, pure chance with 4%. How many proposals does each need for 95% certainty of at least one hit?', 'ln 0.05/ln 0.7 = 9 and ln 0.05/ln 0.96 = 74.'),
 ('Effort', 'Training needs 20,000 calculations. Each design then needs 50 instead of 1,000. From how many designs does it pay?', '20,000 ÷ 950 = 22 designs.'),
 ('Noise', 'In each of 30 steps the noise is multiplied by the same factor, from 160 down to 3. What is the factor?', '(3/160)^(1/30) = 0.88.'),
 ('Tandem', 'Wish 12%. The proposal reflects 15%, and at this place the reflection grows by 0.3 points per nm. Which way and how far, if the slope stayed the same?', '3 ÷ 0.3 = 10 nm thinner.')]
openq = [('How does one measure whether a generator invents or copies?', 'One looks for the nearest example. But when is a design new? If a strut is shifted? There is no agreed measure.'), ('Can one give a generator rules for building?', 'One can teach it only buildable examples or correct every proposal. Both work, and both cost freedom.'), ('Is there one large model for all of optics?', 'People are working on collections and models for many kinds of parts. Whether this works as well as with language is open.')]
tryit = [('Average face.', 'Average the addresses of all your friends on a map. Does anybody live there?'), ('Tandem game.', 'One person proposes numbers, another says only what their square is. Aim for 49. Which of the two answers do you find?'), ('Forger and detective.', 'Draw a fake postage stamp. Somebody compares it with a real one and names one mistake. Improve it. How many rounds until they cannot decide?'), ('Out of the clouds.', 'Look at clouds until you see an animal. What have you seen before that made you see it?')]
myths = [('With enough data a network learns the way back.', 'If there are several answers, more data do not help against averaging.'), ('A generator knows what is good.', 'It knows what its examples looked like.'), ('Its proposals need no check.', 'They are proposals. The exact calculation decides.'), ('Diffusion models invent out of nothing.', 'They turn noise into something similar to what they have seen.')]
keys = ['One wish can have several right designs, and their average is usually wrong.', 'A tandem network judges the effect instead of the design, and finds one answer.', 'Generators give many answers, for instance by removing noise step by step.', 'With few examples they only repeat.', 'The best use: many proposals, exact check, then improvement.']
quiz_intro = 'Ten quick questions on machines that propose.'
people = [
 ('Zongfu Yu', 'China and United States', 'Tandem networks (2018)', 'With Dianjing Liu and colleagues in Wisconsin.'),
 ('Wenshan Cai', 'China and United States', 'Generators for optical surfaces (2018)', 'In Atlanta, with Zhaocheng Liu and colleagues.'),
 ('Jonathan Fan', 'United States', 'Generators that learn from the wave equation (2019)', 'With Jiaqi Jiang at Stanford.'),
 ('Ian Goodfellow', 'United States', 'Forger against detective (2014)', 'The idea is known as the generative adversarial network.')]
REFS = {
 'liu2018': ref('Liu, D., Tan, Y., Khoram, E. &amp; Yu, Z.', 2018, 'Training deep neural networks for the inverse design of nanophotonic structures', '<em>ACS Photonics</em>, 5: 1365–1369.'),
 'liuz2018': ref('Liu, Z., Zhu, D., Rodrigues, S. P., Lee, K.-T. &amp; Cai, W.', 2018, 'Generative model for the inverse design of metasurfaces', '<em>Nano Letters</em>, 18: 6570–6576.'),
 'jiang2019': ref('Jiang, J. &amp; Fan, J. A.', 2019, 'Global optimization of dielectric metasurfaces using a physics-driven neural network', '<em>Nano Letters</em>, 19: 5366–5372.'),
 'zhang2023': ref('Zhang, Z. et al.', 2023, 'Diffusion probabilistic model based accurate and high-degree-of-freedom metasurface inverse design', '<em>Nanophotonics</em>, 12: 3871–3881.'),
 'ma2021': ref('Ma, W. et al.', 2021, 'Deep learning for the design of photonic structures', '<em>Nature Photonics</em>, 15: 77–90.')}
glossary = [
 G('Tandem network', 'Two coupled networks: one proposes a design, and a second, fixed one judges it by its predicted effect.', 'tandem networks')]
