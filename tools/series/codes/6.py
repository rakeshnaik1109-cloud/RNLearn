title = 'A Lock That Anyone Can Close'
summary = 'Two strangers agree on a secret aloud, in front of everybody, and nobody else knows it. It sounds impossible and works with paint, with clocks and with prime numbers.'
stand = 'In 1976 two Californians wrote: “We stand today on the brink of a revolution in cryptography.” Nobody had asked them, and the secret service was not amused. They were right.'
tags = ['cryptography', 'public keys', 'mathematics', 'prime numbers', 'internet']
glance = (
 'why one can agree on a secret in public, what one-way functions are, how RSA works with small numbers, and how quickly factorising large numbers gets hopeless.',
 'Part 5. Remainders after division.',
 'four interactive figures: secret paint, powers on a clock, a complete RSA with small primes and a chart of records, plus six worked problems.')
sections = [
 ('The Padlock in the Post', '''
For thousands of years it was clear: whoever wants to write secretly must first have <strong>met</strong>, or send a trustworthy messenger with the key. Banks in the 1970s still sent couriers round the world with briefcases.

Whitfield <strong>Diffie</strong> was convinced that it could be done without. Diffie drove through America for years in search of people who knew something about it, and finally found Martin <strong>Hellman</strong> at Stanford. In 1976 came the solution. [[diffie1976]]

Here is the simplest picture: I send you my open <strong>padlock</strong>, without the key. You put your letter into a box and snap the lock shut. Now even you cannot open it. Only I can. Anyone may have my padlock: it can only <strong>close</strong>. It is called a <strong>public key</strong>.

All we need is a padlock made of mathematics.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the courier to the lock in the browser.', 'The points are in order but not to scale.')),
 ('A Secret Made of Paint', '''
Alice and Bob agree aloud on a <strong>common</strong> colour, yellow say. Each secretly chooses <strong>another one</strong> and mixes it in. They exchange the mixtures, in front of everybody. Then each mixes their own secret colour into the mixture <strong>received</strong>.

Now both have the same colour: yellow plus Alice’s plus Bob’s. Eve, who was listening, knows the yellow and the two mixtures. But one cannot <strong>unmix</strong> paint. If Eve mixes the two mixtures together, there is too much yellow in it.

One needs a process that is easy in one direction and practically impossible in the other: a <strong>one-way function</strong>. Mixing paint is one. Scrambling eggs too. But computers need one made of numbers.''', ('paint', 'Secret paint.', 'Choose both secret colours.')),
 ('Powers on a Clock', '''
Take a clock with 23 hours instead of 12 and multiply: 5, 25, 125 … but each time subtract 23 until it fits on the dial. This is called calculating <strong>modulo</strong> 23: only the remainder counts.

Normal powers grow steadily. If you know 5ˣ = 15,625, you quickly find x = 6. On the clock they <strong>hop about wildly</strong>. Given the result, you don’t know whether your x is too large or too small. There is no “warmer” and no “colder”.

With 23 hours you simply try them all. With a clock of 600 <strong>digits</strong> nobody can do that, while calculating forwards still takes only an instant. That is the whole trick: Alice sends gᵃ, Bob sends gᵇ, and both can calculate gᵃᵇ.''', ('clock', 'Powers hopping about.', 'Find the secret exponent.')),
 ('RSA with Small Numbers', '''
In 1977 Ron <strong>Rivest</strong>, Adi <strong>Shamir</strong> and Leonard <strong>Adleman</strong> at MIT found a real padlock. Rivest and Shamir kept proposing, Adleman kept breaking: 42 times. Number 43 held. [[rivest1978]]

It works with two <strong>prime numbers</strong>, p and q. Their product n is public, and so is a small number e. To encrypt one calculates mᵉ modulo n. To get back one needs another number d, and this can be worked out only by somebody who knows p and q <strong>singly</strong>.

So the entire security rests on a school task: break up 15 into 3 × 5. Easy. And 8,633? That takes a while (89 × 97). With a number of 617 digits all the computers in the world fail.

What nobody knew: in the British secret service James Ellis, Clifford <strong>Cocks</strong> and Malcolm Williamson had found all this some years earlier. They were not allowed to say so until 1997.''', ('rsa', 'A complete RSA.', 'Choose primes and a message.')),
 ('How Hard Is Factorising?', '''
In 1977 the magazine <em>Scientific American</em> printed a number of 129 digits and a message encrypted with it. Rivest estimated that decoding it would take <strong>40 quadrillion years</strong>. It took <strong>17</strong>. In 1994, 600 volunteers joined their computers over the internet, and the message read: “The magic words are squeamish ossifrage.”

Since then not only computers have improved but above all the <strong>methods</strong>. The record stands at 250 digits, for which about 2,700 years of computing time on a single core were needed. In practice one uses 617 digits or more.

Nobody has proved that it <strong>must</strong> be hard. One only knows that for two thousand years nobody has found a quick way. And there is one machine for which it would be easy: the quantum computer (Part 10).''', ('factor', 'Multiplying is easy, breaking up is hard.', 'Choose the size of the number.')),
 ('Small Key, Big Key', '''
RSA is about a thousand times <strong>slower</strong> than AES. So one combines: with the public key one agrees on a small random key, and everything else goes by AES. This happens every time your browser shows a <strong>lock</strong>, within some hundredths of a second.

Today one usually doesn’t take RSA for it but Diffie–Hellman on <strong>elliptic curves</strong>. These are still harder to crack, and 77 digits are enough instead of 617.

One gap remains. If I get a public key from “your bank”, how do I know that it really <strong>comes</strong> from the bank? Somebody in the middle could have slipped me their own padlock. One needs something like a signature that cannot be forged. On to <a href="the-fingerprint-of-a-file.html">Part 7</a>.''', None)]
problems = [
 ('Clock', 'What is 5³ modulo 23?', '125 = 5 × 23 + 10: 10.'),
 ('Diffie–Hellman', 'p = 23, g = 5, Alice has 6, Bob 15. What do they send, and what is the secret?', 'Alice 5⁶ = 8, Bob 5¹⁵ = 19. Secret: 19⁶ = 8¹⁵ = 2.'),
 ('RSA', 'p = 3, q = 11, e = 7. Encrypt m = 2.', '2⁷ = 128 = 3 × 33 + 29: 29.'),
 ('Back', 'The matching d is 3. Check it.', '29³ = 24,389 = 739 × 33 + 2: 2.'),
 ('Persons', '1,000 people want to write secretly to each other. How many shared keys would they need, and how many key pairs?', '1,000 × 999/2 = 499,500 against 1,000.'),
 ('Break up', 'Factorise 3,599.', '3,600 − 1 = 60² − 1² = 59 × 61. Primes close together are a bad idea.')]
openq = [('Are there really one-way functions?', 'Nobody has been able to prove it. A proof would also solve one of the great riddles of mathematics, P versus NP.'), ('Could a clever student find a quick way tomorrow?', 'It is not excluded. Therefore one prepares alternatives that rest on quite different problems.'), ('Why was 42 not enough?', 'Most proposals failed within minutes. It is much easier to build a cipher than one that holds.')]
tryit = [('Real paint.', 'Play the exchange with watercolours and three people. Can the eavesdropper find the final colour?'), ('Padlock post.', 'With a box, two padlocks and no common key: can you send something safely back and forth? (It works with three journeys.)'), ('Break them up.', 'Factorise 91, 221, 1,517 and 10,403 by hand. Note the times.'), ('See the key.', 'Look at the certificate of a website in your browser. Do you find the public key?')]
myths = [('Public keys are dangerous because everybody has them.', 'They can only encrypt. That is exactly the point.'), ('RSA is the work of mathematicians only for mathematicians.', 'It protects every online purchase and millions of bank cards.'), ('One can find the private key by trying messages.', 'One can encrypt as many as one likes. It doesn’t help, if the method is used properly.'), ('Larger numbers are only slightly harder to factorise.', 'From 250 to 617 digits the effort grows by a factor of more than a trillion.')]
keys = ['A public key can only lock, and only the private one opens.', 'One-way functions are easy forwards and practically impossible backwards.', 'On a clock powers hop about without any recognisable order.', 'RSA rests on the difficulty of breaking up large numbers into primes.', 'In practice one uses it only to agree on a key for a fast cipher.']
quiz_intro = 'Ten quick questions on public keys.'
people = [
 ('Whitfield Diffie and Martin Hellman', 'United States', 'Key exchange in public (1976)', 'Received the Turing Award for it in 2015.'),
 ('Ralph Merkle', 'United States', 'Puzzles for exchanging keys (1974)', 'Had the idea as a student. The professor did not understand it, and a journal rejected it.'),
 ('Ron Rivest, Adi Shamir and Leonard Adleman', 'United States; Israel; United States', 'RSA (1977)', 'Adleman wanted to be last in the list of authors, or not in it at all.'),
 ('Clifford Cocks', 'United Kingdom', 'RSA four years before RSA (1973)', 'Found it in half an hour, but was not allowed to write it down at home.')]
REFS = {
 'diffie1976': ref('Diffie, W. and Hellman, M. E.', 1976, 'New directions in cryptography', '<em>IEEE Transactions on Information Theory</em>, 22: 644–654.'),
 'rivest1978': ref('Rivest, R. L., Shamir, A. and Adleman, L.', 1978, 'A method for obtaining digital signatures and public-key cryptosystems', '<em>Communications of the ACM</em>, 21: 120–126.')}
glossary = [
 G('One-way function', 'A calculation that is easy in one direction and practically impossible to reverse.', 'one-way functions'),
 G('Diffie–Hellman key exchange', 'A method by which two parties agree on a secret key over a line that everybody can listen to.'),
 G('Modular arithmetic', 'Calculating with remainders, as on a clock.')]
