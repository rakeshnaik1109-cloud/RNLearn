title = 'The Fingerprint of a File'
summary = 'How do you notice that a single comma in a contract has been changed? How do you sign with numbers? And what is a blockchain, when you look at it in the light?'
stand = 'In 2012 a piece of spyware called Flame got into computers disguised as an update from Microsoft. The signature was forged with a trick about which mathematicians had been warning for years.'
tags = ['cryptography', 'hash functions', 'digital signatures', 'blockchain', 'security']
glance = (
 'how to turn any file into a short fingerprint, why one needs only the square root of all attempts for a collision, how digital signatures work, and what chains of blocks can and cannot do.',
 'Part 6.',
 'four interactive figures: a fingerprint with real SHA-256, the birthday riddle, a contract to sign and forge, and a chain of blocks to tamper with, plus six worked problems.')
sections = [
 ('The Seal of the Digital World', '''
For five thousand years people have protected documents with <strong>seals</strong>. In Mesopotamia they rolled small stone cylinders over wet clay. If the seal is broken, somebody was there.

A file has no wax. It can be changed without a trace, and a copy is exactly like the original. So one needs a seal made of numbers that depends on <strong>every single</strong> bit.

The tool for it is a <strong>hash function</strong>: it takes a text of any length, a word or an entire library, and makes of it a number of fixed length, for example 64 hexadecimal digits. The same text always gives the same number. But change a comma, and everything is different. Nobody can calculate back, and nobody can find a second text with the <strong>same</strong> number. It is a fingerprint: short, unmistakable, and you can’t rebuild the person from it.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the cylinder seal to the blockchain.', 'The points are in order but not to scale.')),
 ('A Comma Changes Everything', '''
In the figure you see the real <strong>SHA-256</strong>, the most widely used hash function of today. It works like the cipher in Part 5: simple steps, 64 rounds, an avalanche.

What is it good for? If you <strong>download</strong> a program, you can compare its fingerprint with the one on the maker’s page. Programmers keep track of every version of their work with it. Backups recognise files that they already have. And websites use it to store passwords without knowing them (Part 8).

For this it must have three properties: one can’t work back to the text, one can’t find a second text to match a <strong>given</strong> one, and one can’t find <strong>any two</strong> that match. The third is the hardest to guarantee. For this there is a surprising reason.''', ('hash', 'Change one digit.', 'With the real SHA-256.')),
 ('Birthdays and Collisions', '''
How many people must be in a room so that two probably have the <strong>same birthday</strong>? Most people guess about 180. The answer is <strong>23</strong>. Among 23 people there are 253 pairs, and each pair is a chance.

It is the same with fingerprints. With 64 bits there are 18 quintillion possibilities. But for two texts with the <strong>same</strong> fingerprint one needs only about the square root of it, 5 billion attempts: a few seconds. So for 128 bits of security one needs a fingerprint of <strong>256</strong> bits.

The older functions <strong>MD5</strong> and <strong>SHA-1</strong> also had mathematical cracks. In 2004 Xiaoyun Wang of China showed how to make collisions for MD5 within an hour. [[wang2005]] In 2017 there were two different PDF files with the same SHA-1. That is how Flame had got its false papers.''', ('pairs', 'The birthday riddle.', 'How many files until two have the same print?')),
 ('Signing with Numbers', '''
Now turn RSA round. With the public key <strong>everybody</strong> can lock and only I can open. What if I use my <strong>private</strong> key first? Then only <strong>I</strong> could have made the result, but <strong>everybody</strong> can check it. That is a signature!

In practice one signs not the entire text but its fingerprint. The recipient calculates the fingerprint and compares it with what comes out of the signature. If a single digit has been changed, they don’t match. And the signature cannot be cut out and stuck under <strong>another</strong> contract, as is possible with one on paper.

This also closes the gap from Part 6. A body that everybody trusts signs a <strong>certificate</strong>: “This public key belongs to your-bank.com.” Your browser knows about a hundred and fifty such bodies and checks the chain on every visit.''', ('sign', 'Sign, tamper, get caught.', 'Change the contract after signing.')),
 ('A Chain of Blocks', '''
Write a page of a ledger, and at the top of the next one put the <strong>fingerprint</strong> of the page before. Then nobody can change an old page without all later ones becoming wrong. That is a blockchain. Stuart Haber and Scott Stornetta used the idea in 1991 for dating documents, and from 1995 they printed the fingerprints every week in a small advertisement in the <em>New York Times</em>. [[haber1991]]

In 2008 somebody under the name Satoshi <strong>Nakamoto</strong> added a second idea: a page counts only if its fingerprint starts with many <strong>zeros</strong>. To get this one has to try and try. Whoever wants to forge the past would have to redo all that work, faster than all the others together. That is <strong>Bitcoin</strong>.

The price: the network uses roughly as much electricity as a country like Poland or Argentina. For most purposes an ordinary database plus signatures is enough.''', ('chain', 'Falsify the past.', 'Change a block and try to repair it.')),
 ('Who Vouches for the One Who Vouches?', '''
Signatures shift trust but don’t <strong>create</strong> it. In 2011 somebody broke into the Dutch company DigiNotar and issued false certificates, for Google among others. They were used to read the mail of 300,000 people in Iran. The company was bankrupt within weeks.

Since then every certificate must be entered in <strong>public</strong> lists, chained by fingerprints. So at least one notices.

All these methods protect messages between <strong>machines</strong>. But at the beginning of the chain sits a human being who has to prove who they are. They type in a word. Too often it is “123456”. On to <a href="passwords-and-people.html">Part 8</a>.''', None)]
problems = [
 ('Pairs', 'How many pairs are there among 23 people?', '23 × 22/2 = 253.'),
 ('Root', 'A fingerprint has 40 bits. After about how many files does a collision threaten?', '√(2⁴⁰) = 2²⁰: about a million.'),
 ('Zeros', 'How many attempts does one need on average for a fingerprint that starts with four hexadecimal zeros?', '16⁴ = 65,536.'),
 ('Forge', 'Somebody wants to find a second text to a given SHA-256 print, with 10²¹ attempts a second. How long?', '2²⁵⁶ = 10⁷⁷, so 10⁵⁶ seconds. Not even worth starting.'),
 ('Signature', 'RSA with n = 33, e = 7, d = 3. The print is 4. What is the signature, and how does one check it?', '4³ = 64 mod 33 = 31. Check: 31⁷ mod 33 = 4.'),
 ('Library', 'What is the length of the SHA-256 print of a book of a million letters?', '64 hexadecimal digits, just as for a single letter.')]
openq = [('Who is Satoshi Nakamoto?', 'Nobody knows. About a million bitcoins that presumably belong to them have never been moved.'), ('Does collision-free hashing exist?', 'Collisions always exist, since there are more texts than prints. The question is only whether anybody can ever find one.'), ('Can signatures survive quantum computers?', 'RSA signatures cannot. But one can build signatures from hash functions alone, and these hold (Part 10).')]
tryit = [('Birthdays.', 'Ask round in your class or at work: are there two with the same birthday? With 30 people the chance is 70%.'), ('Fingerprint yourself.', 'On many computers the command “sha256sum” or “shasum -a 256” calculates the print of a file. Change a letter and repeat.'), ('Guess the past.', 'Write down a prediction, publish only its SHA-256 print, and reveal the text later. Nobody can accuse you of cheating.'), ('Certificate.', 'Click the lock in your browser. Who signed for this page? And who for them?')]
myths = [('A hash is a kind of encryption.', 'Encrypted things can be decrypted. A hash has no way back for anyone.'), ('A scanned signature is a digital signature.', 'It is a picture that anybody can copy. A real one depends on the text.'), ('The blockchain makes lies impossible.', 'It prevents later changes. Anything false at the beginning remains false.'), ('Two files never have the same print.', 'They can. But with a good function nobody has ever found two.')]
keys = ['A hash function turns any text into a short fingerprint.', 'The smallest change alters about half of all its digits.', 'For a collision the square root of all possibilities is enough.', 'A signature can be made only by the private key and checked by everybody.', 'A chain of fingerprints makes the past hard to change.']
quiz_intro = 'Ten quick questions on fingerprints and signatures.'
people = [
 ('Ralph Merkle', 'United States', 'Trees of fingerprints (1979)', 'They are in Bitcoin, in version control and in the lists of certificates.'),
 ('Xiaoyun Wang', 'China', 'Breaking MD5 and SHA-1 (2004–2005)', 'Did much of it with pencil and paper.'),
 ('Shafi Goldwasser', 'Israel, United States', 'What a secure signature has to achieve (1980s)', 'Turing Award 2012 together with Silvio Micali.'),
 ('Stuart Haber and Scott Stornetta', 'United States', 'The chain of time stamps (1991)', 'Three of the eight sources in the Bitcoin paper are theirs.')]
REFS = {
 'wang2005': ref('Wang, X. and Yu, H.', 2005, 'How to break MD5 and other hash functions', '<em>Advances in Cryptology – EUROCRYPT 2005</em>, 19–35.'),
 'haber1991': ref('Haber, S. and Stornetta, W. S.', 1991, 'How to time-stamp a digital document', '<em>Journal of Cryptology</em>, 3: 99–111.')}
glossary = [
 G('Cryptographic hash function', 'A function that turns any data into a short fingerprint that cannot be reversed or matched by other data.', 'hash function', 'hash functions'),
 G('Collision (hashing)', 'Two different inputs with the same hash value.'),
 G('Digital signature', 'A number that only the owner of a private key can make for a given document and that everybody can check.', 'digital signatures'),
 G('Certificate (internet)', 'A signed statement that a public key belongs to a certain website or person.'),
 G('Blockchain', 'A list of blocks in which each one contains the fingerprint of the one before.')]
