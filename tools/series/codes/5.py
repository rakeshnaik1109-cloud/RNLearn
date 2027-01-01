title = 'Scrambled by Computer'
summary = 'Inside a computer everything is zeros and ones. How to mix them ten times over until nobody can recognise anything, why a good cipher can still show a penguin, and how long keys must be.'
stand = 'When you pay by card, a cipher runs that two Belgians devised. It won a worldwide competition in which the best attackers of the world had three years to tear it to pieces.'
tags = ['cryptography', 'computers', 'AES', 'mathematics', 'security']
glance = (
 'how to encrypt bits, what confusion and diffusion mean, why changing a single digit changes half of them, and why a good cipher can be used badly.',
 'Parts 1 and 3.',
 'four interactive figures: bits to flip, the real AES cipher round by round, a picture encrypted block by block and a race between key length and computers, plus six worked problems.')
sections = [
 ('A Cipher for Everybody', '''
Until about 1970 ciphers were a matter for states. Then banks began to send money by telephone line. In 1973 the United States called for a <strong>public</strong> standard. IBM sent in one devised by Horst <strong>Feistel</strong>.

The secret service NSA looked at it, changed something in a table, and asked for the key to be <strong>shortened</strong> to 56 bits. In 1977 it became the <strong>DES</strong>. Many suspected a trap door. Only in the 1990s did it come out that the change in the table had made the cipher <strong>stronger</strong>, against an attack which the public did not yet know. The key however really was too short, and probably on purpose.

Nevertheless it was a new beginning: for the first time everybody could examine a serious cipher. An entire <strong>science</strong> grew out of it.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the bank wire to your phone.', 'The points are in order but not to scale.')),
 ('Turning Bits Over', '''
For a computer a letter is a number, A is 65, in binary 01000001. Encrypting then means <strong>turning over</strong> certain digits. Which ones is decided by the key: where it has a 1, the digit is flipped, where it has a 0, it stays.

This operation is called <strong>XOR</strong>, “one or the other, but not both”. It has a wonderful property: done twice, it brings back the original. Flip and flip back. So the same key serves for both directions.

If the key is random and as long as the message, we have the one-time pad from Part 3. If one wants to make do with a <strong>short</strong> key, it has to be stretched cleverly, or the bits have to be mixed so thoroughly that nobody finds the way back.''', ('xor', 'Flip the bits.', 'Choose a letter and a key.')),
 ('Ten Rounds in the Mixer', '''
Shannon had given the recipe: <strong>confusion</strong> (replace by means of a table) and <strong>diffusion</strong> (spread over everything), alternately, many times over. Each round alone is ridiculously simple. Ten of them nobody can undo without the key.

The <strong>AES</strong>, the standard since 2001, takes 16 bytes and repeats four steps ten times: replace each byte by a table, shift the rows, mix the columns, and flip with a part of the key. [[daemen2002]]

The effect is called an <strong>avalanche</strong>. Change a single one of the 128 digits, and after one round 16 or so are different, after two already half. Half is the maximum: then the result has nothing to do with the earlier one. Take away one of the steps, and it remains a little stone.''', ('rounds', 'Watch the avalanche.', 'This is the real AES.')),
 ('How One Sees a Penguin', '''
AES encrypts only <strong>16 bytes</strong> at a time. For a longer message one cuts it up into blocks. The obvious idea is to encrypt each block on its own with the same key.

The obvious idea is <strong>wrong</strong>. Equal blocks give equal results. In a picture with large areas of one colour the outlines remain visible. On the internet there is a well-known picture of a penguin that has been perfectly encrypted in this way and can be recognised perfectly.

It is Caesar’s old mistake at a higher level: the same thing always gets the <strong>same disguise</strong>. The solution is to add a <strong>counter</strong> or a random number to each block. Then no two are alike. And one adds a checksum so that nobody can change anything unnoticed.''', ('blocks', 'Recognised in spite of encryption.', 'Choose the way of chaining blocks.')),
 ('How Long Must the Key Be?', '''
Each additional bit <strong>doubles</strong> the work of an attacker who tries them all. In 1998 activists built a machine for less than 250,000 dollars that cracked the DES with its 56 bits in <strong>three days</strong>. [[eff1998]] That was the end of the discussion.

With 128 bits one is on the safe side: if all computers on Earth had been calculating since the Big Bang, they would not be finished. Here it is not technology that sets the limit but almost <strong>physics</strong>: merely counting to 2²⁵⁶ would take more energy than the sun gives off in its lifetime.

And <strong>quantum computers</strong>? For this kind of cipher they only halve the number of bits. With 256 one is still safe. For the ciphers in Part 6 it looks much worse.''', ('bits', 'Bits against time.', 'When will which key fall?')),
 ('One Question Remains', '''
The competition for the successor to DES was a model. Fifteen teams from all over the world sent in ciphers, and then everybody tried for three years to break those of the others, in public. <strong>Rijndael</strong> by Joan Daemen and Vincent Rijmen of Belgium won. The NSA itself uses it for top-secret files.

After more than twenty years nobody has found a serious weakness. When a system is broken into today, it is practically <strong>never</strong> because of AES.

But it has the same problem as Caesar: both sides need the <strong>same</strong> key. How do you agree on one with a shop on the other side of the world that you have never dealt with, while everybody can listen in? For thousands of years people thought it was impossible. On to <a href="a-lock-that-anyone-can-close.html">Part 6</a>.''', None)]
problems = [
 ('XOR', '0110 XOR 1010 = ?', '1100.'),
 ('Back', 'And 1100 XOR 1010?', '0110: the original.'),
 ('Keys', 'How many times more keys does 64 bits have than 56?', '2⁸ = 256.'),
 ('Deep Crack', 'The machine of 1998 tested 90 billion keys a second. How long for all 2⁵⁶?', '7.2 × 10¹⁶/9 × 10¹⁰ = 800,000 s, a good 9 days. On average half; it was lucky.'),
 ('Blocks', 'How many blocks has a photo of 3 MB?', '3 million/16 = 190,000.'),
 ('Avalanche', 'Two random numbers of 128 bits: in how many digits do they differ on average?', '64.')]
openq = [('Is AES provably secure?', 'No. Nobody has found a way in, but nobody has proved that there is none. Only the one-time pad is proved.'), ('Should states have a master key?', 'Governments keep asking for a back door for the police. Experts reply that a door that only the good can go through does not exist.'), ('Can one calculate with encrypted data?', 'Yes, astonishingly (Part 10). But it is still many thousand times slower.')]
tryit = [('Binary name.', 'Write the first letter of your name in binary (A = 65) and flip it with a key of your choice.'), ('Look at the lock.', 'Click the lock symbol in your browser and look at the details. Do you find AES?'), ('Coin key.', 'Throw a coin 128 times. Now you have a key that nobody on Earth has ever had.'), ('Mixing by hand.', 'Shuffle a pack of cards once, twice, seven times. After how many times do no pairs stay together?')]
myths = [('A home-made cipher is safer, since nobody knows it.', 'Almost everybody who has tried it has lost. Use one that thousands have failed to break.'), ('256 bits are twice as safe as 128.', 'It is 2¹²⁸ times as many keys. But both are out of reach.'), ('Encryption makes computers slow.', 'Modern chips have AES built in and manage gigabytes a second.'), ('If something is encrypted with AES, it is safe.', 'Only if it is also used properly. The penguin says hello.')]
keys = ['XOR turns over those digits where the key has a 1, and doing it again undoes it.', 'Good ciphers alternate replacing and spreading over many rounds.', 'A single changed digit must change about half of all digits.', 'Equal blocks must never look equal.', 'Every additional bit of the key doubles the attacker’s work.']
quiz_intro = 'Ten quick questions on computer ciphers.'
people = [
 ('Horst Feistel', '1915–1990<br>Germany, United States', 'The structure of DES (1970s)', 'Was for a time under house arrest as a German in the United States, until the day of being granted citizenship.'),
 ('Joan Daemen', 'Belgium', 'Rijndael, now AES, and later SHA-3', 'Won two worldwide competitions.'),
 ('Vincent Rijmen', 'Belgium', 'Rijndael, now AES', 'The name is made from both surnames.'),
 ('Eli Biham and Adi Shamir', 'Israel', 'Differential cryptanalysis (1990)', 'Then it came out that IBM had known the attack for 16 years and had kept silent.')]
REFS = {
 'daemen2002': ref('Daemen, J. and Rijmen, V.', 2002, 'The Design of Rijndael: AES – The Advanced Encryption Standard', 'Springer.'),
 'eff1998': ref('Electronic Frontier Foundation', 1998, 'Cracking DES: Secrets of Encryption Research, Wiretap Politics and Chip Design', 'O’Reilly.')}
glossary = [
 G('XOR', 'Combining two bits: the result is 1 if exactly one of them is 1.'),
 G('Advanced Encryption Standard', 'The most widely used cipher of today, with keys of 128 to 256 bits.', 'AES'),
 G('Block cipher', 'A cipher that encrypts data in pieces of fixed length, such as 128 bits.', 'block ciphers'),
 G('Avalanche effect', 'The property of good ciphers that a tiny change of the input changes about half of the output.')]
