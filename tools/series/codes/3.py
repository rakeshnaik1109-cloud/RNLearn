title = 'The Cipher Nobody Could Read'
summary = 'A keyword makes every E look different. For three hundred years that was considered unbreakable, until somebody looked for repetitions. Only one method is provably perfect.'
stand = 'The French called it le chiffre indéchiffrable. A British inventor broke it around 1854 and told hardly anyone. We know of it only from the notes.'
tags = ['cryptography', 'codebreaking', 'history', 'mathematics', 'randomness']
glance = (
 'how a keyword hides the frequencies, how one finds out its length, why one then solves many small Caesar ciphers, and why a random key used once gives perfect secrecy.',
 'Parts 1 and 2.',
 'four interactive figures: encrypting with a keyword, finding its length, turning each letter of the key and a pad used twice, plus six worked problems.')
sections = [
 ('One E, Many Faces', '''
The bar chart betrays a cipher because E always gets the same new name. So why not <strong>change the disc</strong> after every letter?

Alberti had thought of it in 1467. In 1553 Giovan Battista Bellaso published the convenient version: two people agree on a <strong>keyword</strong>, such as LEMON. The first letter is shifted by L, the second by E, the third by M, and after N it starts again. Later this was wrongly credited to Blaise de <strong>Vigenère</strong>, who had invented something better that nobody remembered.

Now an E becomes a P the first time, an I the second. The mountains of the bar chart are worn flat. For three centuries the method was regarded as <strong>indecipherable</strong>, although hardly anybody used it: it was too laborious.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the keyword to perfect secrecy.', 'The points are in order but not to scale.')),
 ('Encrypting with a Keyword', '''
Write the keyword over the text, again and again. Each letter of the key says how far to shift the one below it: A by 0, B by 1, and so on.

Look at what happens to the <strong>same</strong> letter in different places. And look at the bars: they get flatter the longer the keyword is. With a key of one letter we are back with Caesar. With a very long one it almost looks like chance.

<strong>Almost.</strong> The keyword repeats itself. In the distance of its length the same shift always comes back. This rhythm is the crack in the wall.''', ('key', 'A keyword flattens the mountains.', 'Choose a keyword.')),
 ('The Rhythm Betrays the Length', '''
If one knew the <strong>length</strong> of the keyword, say 5, it would be easy: then letters 1, 6, 11, 16 … all have the same shift. That is a simple Caesar cipher, and so are 2, 7, 12 …: five easy problems instead of one hard one.

Charles <strong>Babbage</strong> noticed in 1854 that the same bits of text sometimes come back in the cipher, when a word such as THE happens to meet the same place of the key. The distance is then a multiple of the length. Friedrich <strong>Kasiski</strong>, a Prussian officer, published this in 1863.

William Friedman found something even better in 1920: take two letters at random. How often are they <strong>the same</strong>? In English 6.6 per cent of the time, in random text only 3.8. This number can be calculated for every assumed length. At the right one it jumps up. [[friedman1920]]''', ('length', 'How long is the keyword?', 'Look for the peaks.')),
 ('Five Small Problems', '''
Now one takes every fifth letter and has a bar chart that only needs to be <strong>slid</strong>, as in Part 2. That gives the first letter of the key. Then the second, and so on. With each one the text gets a bit more legible.

Notice what has happened: the attacker has again received <strong>partial credit</strong>. A key of five letters has 12 million possibilities. But one never has to try them: 5 times 26 attempts are enough.

Modern ciphers are built precisely so that they <strong>cannot be taken apart</strong> in this way. Every digit of the key influences every digit of the result.''', ('column', 'Turn letter after letter of the key.', 'Until the text can be read.')),
 ('Perfect Secrecy', '''
What if the keyword <strong>never</strong> repeats? If it is as long as the message, entirely random, and is used only <strong>once</strong>? Then there is no rhythm. To every cipher text there is a key that makes it into <strong>any</strong> message of the same length you like. ATTACK AT DAWN and RETREAT TO SEA are equally possible. The attacker learns nothing but the length.

Claude Shannon proved in 1949 that this <strong>one-time pad</strong> is perfect, for ever, against every computer. It is the only method of which that can be said. The “hot line” between Washington and Moscow used it.

The snag: the key must be as long as everything one wants to say, and one must have exchanged it secretly beforehand. And woe to anyone who uses it <strong>twice</strong>. Then it cancels out, and both messages shine through. Soviet offices did that in the 1940s, and the United States read along for decades (<strong>Venona</strong>).''', ('pad', 'Once and never again.', 'What happens if the same key is used twice?')),
 ('Babbage Keeps Silent', '''
Babbage never published the solution. Perhaps the British government asked for silence, as the Crimean War was on. In this trade success means that <strong>nobody</strong> hears of it. More about the one-time pad and how quantum physics could deliver its keys is in <a href="secrets-and-how-to-keep-them.html">Secrets and How to Keep Them</a>.

Meanwhile a new problem had arisen: with the <strong>radio</strong> everybody hears everything. Armies now sent thousands of messages a day. Nobody could encrypt them by hand, and least of all with a pad as long as all of them together.

A machine was needed. It looked like a typewriter in a wooden box. On to <a href="the-machine-with-rotors.html">Part 4</a>.''', None)]
problems = [
 ('Keyword', 'Encrypt CAT with the key DOG.', 'C+3 = F, A+14 = O, T+6 = Z: FOZ.'),
 ('Back', 'LXFOPV with the key LEMON. What is it?', 'ATTACK: L−L = A, X−E = T, F−M = T, O−O = A, P−N = C, V−L = K.'),
 ('Distance', 'The piece QFX appears at places 12, 57 and 92. Which length of key is likely?', 'Distances 45 and 35 (and 80): common divisor 5.'),
 ('Number', 'How many keywords with 5 letters are there, and how many attempts are needed if one solves them singly?', '26⁵ = 11.9 million against 5 × 26 = 130.'),
 ('Pad', 'The cipher text is XQV. Which key makes it CAT?', 'X−C = 21 (V), Q−A = 16 (Q), V−T = 2 (C): VQC.'),
 ('Coincidence', 'In random text two letters are the same with what probability?', '1/26 = 3.8%.')]
openq = [('What does Kryptos say?', 'In front of the CIA building there has been a sculpture with four ciphers since 1990. The first two use keywords and were solved by 1999. The fourth resisted the public for decades.'), ('What is real chance?', 'For a perfect pad one needs truly random digits. Physicists take them from noise, radioactive decay or single photons.'), ('What is still lying in the archives?', 'Many Venona messages were never deciphered: there the pad had really been used only once.')]
tryit = [('Keyword letter.', 'Exchange letters with somebody using a keyword. How long do you need for a sentence?'), ('Dice pad.', 'Make a one-time pad with dice (two throws per letter, 36 possibilities, repeat if over 26). Then write a message that nobody will ever be able to read.'), ('Kryptos.', 'Look up a picture of the sculpture. The first two keywords were PALIMPSEST and ABSCISSA.'), ('Chance?', 'Write down 100 “random” letters from your head and count them. Do you avoid double letters?')]
myths = [('Vigenère invented the Vigenère cipher.', 'It was Bellaso. Vigenère’s own method was better.'), ('A perfect cipher does not exist.', 'It does: the one-time pad. The difficulty is getting the key across.'), ('A random key may be used again if nobody sees it.', 'Twice is enough for both messages to shine through.'), ('A longer keyword is always safe.', 'As long as it repeats and there is enough text, the length can be found.')]
keys = ['A keyword gives the same letter a different disguise each time.', 'The repetition of the key reveals its length.', 'Then the cipher falls apart into several simple ones.', 'A random key as long as the text and used once gives perfect secrecy.', 'Used twice, a pad betrays both messages.']
quiz_intro = 'Ten quick questions on keywords and pads.'
people = [
 ('Giovan Battista Bellaso', '1505–?<br>Italy', 'The cipher with a keyword (1553)', 'Set riddles in the book. The last of them was solved only in the 21st century.'),
 ('Charles Babbage', '1791–1871<br>England', 'Breaking the keyword cipher (about 1854)', 'Better known for calculating machines that were never finished.'),
 ('William and Elizebeth Friedman', '1891–1969 and 1892–1980<br>United States', 'The statistics of ciphers', 'Elizebeth broke the codes of smugglers and spies, for which the FBI claimed the credit.'),
 ('Gilbert Vernam', '1890–1960<br>United States', 'Encrypting telegraph signals with a punched tape (1917)', 'With Joseph Mauborgne this led to the one-time pad.')]
REFS = {
 'friedman1920': ref('Friedman, W. F.', 1920, 'The Index of Coincidence and Its Applications in Cryptography', 'Riverbank Publication No. 22.')}
glossary = [
 G('Vigenère cipher', 'A cipher in which the letters of a repeated keyword tell how far each letter is shifted.'),
 G('Index of coincidence', 'The probability that two letters picked at random from a text are the same. In language it is higher than in random text.')]
