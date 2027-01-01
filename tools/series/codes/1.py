title = 'Letters in Disguise'
summary = 'How do you write something that only one person may read? Caesar, a strip of leather, a shaved head and hidden pixels, and the question of how many keys are enough.'
stand = 'Julius Caesar wrote to friends in letters that made no sense. One had only to go three steps back in the alphabet. For some centuries that was considered clever. Today it would hold for less than a second.'
tags = ['cryptography', 'history', 'codes', 'mathematics', 'secrets']
glance = (
 'the difference between hiding and encrypting, how the Caesar cipher and the Spartan strip work, what a key is, and why a huge number of keys is not yet safety.',
 'Nothing. The alphabet will do.',
 'four interactive figures: a cipher disc, a strip round a stick, a race through all keys and a picture hidden in a picture, plus six worked problems.')
sections = [
 ('A Message Under the Hair', '''
Around 500 BC Histiaeus wanted to call for a revolt against the Persians. Every road was watched. So Histiaeus had a servant’s head shaved, tattooed the message on the scalp, waited until the hair had <strong>grown back</strong>, and sent the servant on the journey. This is what Herodotus tells us.

It is a method with two weaknesses. It is <strong>slow</strong>. And whoever thinks of shaving knows everything.

Hiding the message itself is called <strong>steganography</strong>: invisible ink, microdots, knitting patterns. The other way is <strong>cryptography</strong>: everybody may see that there is a message, but nobody understands it. That has one great advantage. One does not have to hope that nobody looks.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the shaved head to the hidden pixel.', 'The points are in order but not to scale.')),
 ('Caesar’s Disc', '''
Caesar replaced every letter by the one <strong>three places</strong> further on: A became D, B became E, and after Z it started again from the beginning. The recipient went three places back.

Two things are involved here, and they are to be kept apart through the whole series. The <strong>method</strong> is “shift each letter”. The <strong>key</strong> is the number, in this case 3. Two people who use the same method but different keys cannot read each other’s letters.

In 1467 Leon Battista Alberti of Florence put two alphabets on two <strong>discs</strong>, one turning inside the other. With that one can encrypt without counting. And Alberti had an idea that was far ahead of the time: one could turn the disc a bit further <strong>in the middle of the message</strong>. We will come back to this in Part 3.''', ('disc', 'The cipher disc.', 'Turn it and read the message.')),
 ('The Strip and the Stick', '''
Letters can be exchanged, but they can also be <strong>mixed up</strong>. The Spartans are said to have wound a strip of leather round a stick, written along it, and unwound it. On the strip the letters then stood in a jumble. The recipient had a stick of the <strong>same thickness</strong>. (Whether it was really a cipher or only a handy form of letter is disputed among historians.)

These are the two basic ideas: <strong>substitution</strong> (a letter becomes another) and <strong>transposition</strong> (a letter moves elsewhere). Both on their own are weak. In 1949 Claude Shannon showed that one should use them <strong>alternately</strong>, many times over. [[shannon1949]] That is exactly what your phone does, as we shall see in Part 5.''', ('rod', 'The strip and the stick.', 'Does the recipient’s stick fit?')),
 ('How Many Keys Are Enough?', '''
Caesar’s cipher has only <strong>25</strong> useful keys. One tries them all: this is called <strong>brute force</strong>, and it takes a few minutes with a pencil.

So better take any jumbled alphabet: A becomes Q, B becomes F, and so on, without a rule. There are 26 × 25 × 24 × … × 1 of those, that is <strong>400 septillion</strong>: a 4 with 26 zeros. A computer with a billion attempts a second would need a good ten billion years.

So is that safe? For almost a thousand years people thought so. But it can be cracked in <strong>half an hour</strong> with pencil and paper, without trying out a single one of those keys systematically. You will do it yourself in <a href="crack-a-cipher-yourself.html">Part 2</a>. Many keys are <strong>necessary</strong>. But they are not enough.''', ('keys', 'A race through all keys.', 'How long does it take to try them all?')),
 ('Hidden in the Picture', '''
Histiaeus has modern successors. A digital picture consists of points, and the brightness of each is a number, such as 182, or 10110110 in binary. Change the <strong>last</strong> digit, and it becomes 183. No eye sees that. But the last digits of all the points together can contain a <strong>second picture</strong>.

Printers use something similar. Many colour laser printers put tiny <strong>yellow dots</strong> on every page, which encode the serial number and the time. Investigators have traced documents with them.

However, hiding does not replace encryption. Somebody who knows the method looks at the last digits. The best thing is to do both: first encrypt, then hide.''', ('pixels', 'A picture in a picture.', 'How many digits can you take before it shows?')),
 ('The Enemy Knows the System', '''
In 1883 the Dutch linguist Auguste Kerckhoffs wrote down a rule that still applies today: a method must be safe even if <strong>everything</strong> about it is known except the key. [[kerckhoffs1883]] Claude Shannon put it more briefly: “The enemy knows the system.”

It sounds strange: why give away one’s method? Because machines get stolen, colleagues change sides, and programs can be taken apart. A key can be changed in a second, a method in years. And a method that <strong>thousands</strong> have tried in vain to break deserves more trust than one whose inventor says: trust me.

Anyone can devise a cipher that they cannot break themselves. The next question is how the <strong>others</strong> do it. On to <a href="crack-a-cipher-yourself.html">Part 2</a>.''', None)]
problems = [
 ('Caesar', 'Encrypt HELLO with key 3.', 'KHOOR.'),
 ('Back', 'WKLQN was encrypted with key 3. What does it mean?', 'THINK.'),
 ('Twice', 'Somebody encrypts first with key 5 and then with key 9. Is it safer?', 'No: it is the same as key 14 once.'),
 ('Bicycle lock', 'Four digits, one attempt per second. How long at most?', '10,000 s, less than three hours. On average half of that.'),
 ('Strip', 'DEFEND THE EAST WALL (17 letters) is written in 4 rows. How many letters are in each row at most?', '17/4 → 5. The last row has gaps.'),
 ('Pixel', 'A photo has 12 million points with three colours each. How much text fits into the last bits (8 bits per letter)?', '36 million/8 = 4.5 million letters: several thick novels.')]
openq = [('Did the Spartans really encrypt?', 'The earliest clear description of the stick as a cipher dates from centuries later.'), ('What does the Voynich manuscript say?', 'A book from the 15th century in an unknown script. Nobody knows whether it is a cipher, a language or nonsense.'), ('Can hidden messages always be found?', 'Statistical tests often detect altered last digits. Good methods change so little that it is a never-ending contest.')]
tryit = [('Build a disc.', 'Cut out two paper circles of different sizes, write the alphabet on both, and pin them together in the middle.'), ('Strip and broomstick.', 'Wind a strip of paper round a broomstick and write along it. Who can read it with a cardboard tube?'), ('Lemon ink.', 'Write with lemon juice and let it dry. Iron the paper. What appears?'), ('ROT13.', 'Shift by 13 twice. What happens, and why was this popular for hiding the ends of jokes?')]
myths = [('A secret method is the safest.', 'It is safe only until someone looks inside. What must be secret is the key.'), ('More keys always mean more security.', 'A jumbled alphabet has 4 × 10²⁶ of them and falls in half an hour.'), ('Hiding is the same as encrypting.', 'If hidden things are found, they can be read. Encrypted ones cannot.'), ('Codes are only for spies.', 'You use them dozens of times a day: with every website, card payment and message.')]
keys = ['Steganography hides the message, and cryptography hides its meaning.', 'The method may be known, but the key must stay secret.', 'One can exchange letters or mix up their places. Good ciphers do both.', 'Few keys mean certain defeat, but many keys do not yet mean safety.', 'A second picture fits into the last digits of a picture.']
quiz_intro = 'Ten quick questions on the first secret scripts.'
people = [
 ('Julius Caesar', '100–44 BC<br>Rome', 'The cipher shifted by three', 'The heir, Augustus, used a shift of only one, and did not wrap round at the end.'),
 ('Leon Battista Alberti', '1404–1472<br>Italy', 'The cipher disc (1467)', 'Was also an architect, a poet and an organist.'),
 ('Auguste Kerckhoffs', '1835–1903<br>Netherlands, France', 'Six rules for military ciphers (1883)', 'Was also an enthusiastic supporter of the artificial language Volapük.'),
 ('Claude Shannon', '1916–2001<br>United States', 'The mathematics of secrecy (1949)', 'Rode a unicycle along the corridors of Bell Labs, juggling.')]
REFS = {
 'kerckhoffs1883': ref('Kerckhoffs, A.', 1883, 'La cryptographie militaire', '<em>Journal des sciences militaires</em>, 9: 5–38 and 161–191.'),
 'shannon1949': ref('Shannon, C. E.', 1949, 'Communication theory of secrecy systems', '<em>Bell System Technical Journal</em>, 28: 656–715.')}
glossary = [
 G('Caesar cipher', 'A cipher that shifts every letter by the same number of places in the alphabet.'),
 G('Steganography', 'The art of hiding that there is a message at all.'),
 G('Substitution cipher', 'A cipher that replaces each letter by another one.', 'substitution ciphers'),
 G('Brute-force attack', 'Trying out all possible keys one after another.', 'brute-force attacks'),
 G('Kerckhoffs’s principle', 'A cipher must be safe even if everything except the key is known.')]
