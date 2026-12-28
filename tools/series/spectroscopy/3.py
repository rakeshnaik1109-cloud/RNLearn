title = 'How Much Is in It?'
summary = 'A coloured solution swallows light, and from the share that is left one can count its molecules. The same law measures the oxygen in your blood through the skin of a finger.'
stand = 'Hold a glass of red wine against the window and you already know roughly how strong it is. Make an exact law of this, and you have the most used measurement in chemistry.'
tags = ['spectroscopy', 'chemistry', 'light', 'medicine', 'measurement']
glance = (
 'why every layer takes the same share, how to count molecules with light, why a longer dye has another colour, and how a clip on the finger measures oxygen.',
 'Parts 1 and 2. Logarithms help, but every step is explained.',
 'four interactive figures: a coloured solution, a dye as a box, a pulse oximeter and the limits of the law, plus six worked problems.')
sections = [
 ('A Red Glass at the Window', '''
In 1729 Pierre Bouguer, a French scholar who as a rule dealt with ships, asked a simple question: if one sheet of glass lets half the light through, how much do two let through? Many would say: none. Two times a half is a whole.

Bouguer saw that this is wrong. The second sheet does not know how much light there was at first. It takes half of what <strong>arrives</strong>, so a quarter is left, then an eighth. Each layer takes the same <strong>share</strong>, not the same amount. Johann Heinrich Lambert put this into mathematics in 1760, and in 1852 August Beer studied how red light fades in coloured salt solutions of different strength. [[beer1852]]

From this comes a law that chemists use every day. It turns a <strong>colour</strong> into a <strong>number</strong>: how many molecules swim in the glass. It works in medicine, in water works and in breweries, and it is hidden in the small clip that a nurse puts on your finger.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From panes of glass to a clip on the finger.', 'The points are in order but not to scale.')),
 ('Counting Molecules with Light', '''
Imagine every molecule as a small dark disc in the way of the light. If you double the <strong>concentration</strong>, twice as many discs stand in the way. If you double the <strong>path</strong> through the liquid, likewise. For the light only the product counts.

Since each layer takes a share, one uses a logarithm. The <strong>absorbance</strong> A tells how many powers of ten have been lost: at A = 1 a tenth is left, at A = 2 a hundredth. In return the law becomes as simple as possible: <strong>A = ε c l</strong>. Here c is the concentration, l the path, and ε says how greedy the molecule is at this colour.

This greed varies enormously. Copper sulphate manages about 12, permanganate over 2,000, a good dye 100,000. That is why a tiny crystal of dye colours a whole bucket. And you see in the glass always the colours that are <strong>left over</strong>: what swallows green looks purple.''', ('beer', 'Light in a coloured liquid.', 'Change concentration and path. What happens if you double one and halve the other?')),
 ('Why Dyes Have Colours', '''
Why does one molecule swallow blue and another one red? Hans Kuhn found an astonishingly simple picture at the end of the 1940s. [[kuhn1950]] In many dyes there is a <strong>chain</strong> of carbon atoms along which some electrons can run freely. The molecule is a box for them, only a nanometre long.

In a box an electron is a standing wave, like the string of a guitar. A short string sounds high, a long one low. In the same way a <strong>short</strong> chain needs much energy to excite and swallows ultraviolet light. We see it as colourless. Lengthen the chain by two carbon atoms, and the swallowed colour moves about 100 nanometres towards the red. At some point it reaches the visible, and the substance turns yellow, then red, then blue.

This is why carrots are orange. The chain in carotene has eleven double bonds in a row. Boil a red cabbage with vinegar or with soda, and you change the chain by a single hydrogen atom, and with it the colour. You will find more about electrons in boxes in <a href="the-schrodinger-equation.html">The Schrödinger Equation</a>.''', ('box', 'A molecule as a box.', 'Lengthen the chain. Which colour is swallowed, and which one do you see?')),
 ('Oxygen Through the Skin', '''
Blood with oxygen is bright red, without oxygen dark. In 1972 Takuo Aoyagi in Tokyo wanted to measure something quite different, the flow of blood, by shining light through an ear. The <strong>pulse</strong> disturbed him: with every heartbeat a little more blood came into the ear, and the signal trembled.

Then he realised that this trembling was a gift. Skin, bone and resting blood swallow light too, and no one knows how much. But only the <strong>arteries</strong> beat. Whoever looks only at the trembling sees only fresh blood. [[aoyagi2003]] Two colours are enough: at red blood without oxygen swallows more, at infrared blood with oxygen. The ratio of the two tremblings gives the saturation.

The method has saved countless lives in operating theatres. It also has a weakness that was long underestimated. In people with dark skin the devices more often show values that are too high. A study in 2020 found that low oxygen was overlooked almost <strong>three times</strong> as often in Black patients as in white ones. [[sjoding2020]] A measurement is only as fair as the people on whom it was calibrated.''', ('oxi', 'The clip on the finger.', 'Lower the oxygen in the blood and compare the two pulses.')),
 ('Where the Law Ends', '''
On paper the law holds for ever. In the instrument it does not. If a sample lets only a thousandth of the light through, the smallest amount of <strong>stray light</strong>, reflected somewhere in the housing, is as bright as the light you want to measure. The instrument then shows less absorbance than there really is, and the curve bends.

At the other end lies <strong>noise</strong>. If the sample swallows only a thousandth, one compares two almost equal numbers. In between, from about 0.1 to 1, one measures best. So one dilutes a sample that is too strong.

In very strong solutions the molecules themselves break the law. They stick together in pairs and change their colour. A good chemist therefore first draws a <strong>calibration curve</strong> with known samples and trusts only the range in which it is straight.''', ('limit', 'The curve bends.', 'Add stray light and noise. In which range can you trust your result?')),
 ('From Wine to Water', '''
With this one law one checks whether there is too much nitrate in drinking water, how pure a sample of DNA is, how fast an enzyme works and how much bitterness is in beer. For substances without colour one adds a <strong>reagent</strong> that forms a dye with them, as on a pregnancy test or a pool test strip.

And if several substances are mixed? Then the absorbances simply add up. One measures at as many colours as there are substances and solves the equations, exactly as the oximeter does with two.

One question has remained open: <strong>which</strong> molecule is it? In the visible most molecules are colourless, and dyes have broad humps that look alike. To recognise a molecule one has to go to a light that we cannot see, but feel as warmth. This is the subject of the next part.''', None)]
problems = [
 ('Three panes', 'A pane lets 70% through. How much do three let through?', '0.7³ = 0.343, or 34%.'),
 ('Absorbance', 'A sample lets 25% through. What is its absorbance?', '−log₁₀ 0.25 = 0.60.'),
 ('Permanganate', 'With ε = 2,300 L/(mol cm) and a path of 1 cm one measures A = 0.46. What is the concentration?', '0.46/2,300 = 2.0 × 10⁻⁴ mol/L.'),
 ('DNA', 'Double-stranded DNA with 50 µg/mL has A = 1 at 260 nm in 1 cm. A sample diluted twentyfold shows 0.32. How strong is it?', '0.32 × 50 × 20 = 320 µg/mL.'),
 ('Stray light', 'A sample has A = 3, but 1% of stray light reaches the detector. What does the instrument show?', 'About (0.001 + 0.01)/1.01 = 0.0109, that is A = 1.96.'),
 ('A mixture', 'At red substance X has ε = 1,000 and Y has 200, at blue 100 and 800. In 1 cm one measures 0.24 and 0.18. How much of each is there?', 'Solving 1,000x + 200y = 0.24 and 100x + 800y = 0.18 gives x = 2.0 × 10⁻⁴ and y = 2.0 × 10⁻⁴ mol/L.')]
openq = [('Can blood sugar be measured with light?', 'Many have tried it with infrared light through the skin. The signal is tiny and hidden beneath water and fat. Nothing has yet replaced the needle completely.'), ('How does one build a fair oximeter?', 'More colours, better calibration and tests on all skin tones are being worked on.'), ('Can one calculate the colour of a dye exactly?', 'For small molecules it goes well. In water and proteins calculation and measurement still often differ by dozens of nanometres.')]
tryit = [('Test the product.', 'In Figure 3, double the concentration and halve the path.'), ('Find the first colour.', 'In Figure 4, how long must the chain be before you see anything?'), ('Look for the crossing.', 'In Figure 5, at what saturation do both pulses have the same height?'), ('Do it at home.', 'Drop food colouring into three glasses, one, two and four drops, and look through them from the side and from above.')]
myths = [('Two layers that each take half swallow everything.', 'A quarter is left. Each layer takes a share of what arrives.'), ('A red liquid swallows red light.', 'It lets red through and swallows the rest.'), ('An oximeter measures the oxygen in the lungs.', 'It measures how much of the blood dye in the arteries is loaded.'), ('An absorbance of 3 is as exact as one of 0.5.', 'At 3 stray light often spoils the value.')]
keys = ['Each layer takes the same share of the light. The logarithm turns this into a straight line.', 'Absorbance equals greed times concentration times path.', 'Long chains of shared electrons swallow longer waves.', 'A pulse oximeter compares the trembling of two colours.', 'The law holds best for absorbances between about 0.1 and 1.']
quiz_intro = 'Ten quick questions on colour and amount.'
people = [
 ('Pierre Bouguer', '1698–1758<br>France', 'Each layer takes a share (1729)', 'Also measured the shape of the Earth in the Andes.'),
 ('August Beer', '1825–1863<br>Germany', 'Light in coloured solutions (1852)', 'Taught in Bonn. His name stands on the law, although others had a large part in it.'),
 ('Hans Kuhn', '1919–2012<br>Switzerland', 'Dyes as boxes for electrons', 'Later built machines from single layers of molecules.'),
 ('Takuo Aoyagi', '1936–2020<br>Japan', 'The principle of pulse oximetry (1972)', 'Turned a disturbance into the signal.')]
REFS = {
 'beer1852': ref('Beer, A.', 1852, 'Bestimmung der Absorption des rothen Lichts in farbigen Flüssigkeiten', '<em>Annalen der Physik und Chemie</em>, 86: 78–88.'),
 'kuhn1950': ref('Kuhn, H.', 1950, 'Lichtabsorption organischer Farbstoffe', '<em>Chimia</em>, 4: 203.'),
 'aoyagi2003': ref('Aoyagi, T.', 2003, 'Pulse oximetry: its invention, theory, and future', '<em>Journal of Anesthesia</em>, 17: 259–266.'),
 'sjoding2020': ref('Sjoding, M. W., et al.', 2020, 'Racial bias in pulse oximetry measurement', '<em>New England Journal of Medicine</em>, 383: 2477–2478.')}
glossary = [
 G('Absorbance', 'The number of powers of ten by which light is weakened in a sample. At absorbance 1 a tenth is left, at 2 a hundredth.', 'absorbances'),
 G('Pulse oximetry', 'Measuring the oxygen saturation of blood through the skin from the pulsing part of the light at two colours.', 'pulse oximeter', 'pulse oximeters', 'oximeter'),
 G('Stray light', 'Light of the wrong colour or from the wrong path that reaches a detector and falsifies the measurement.')]
