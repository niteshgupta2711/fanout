{
K.sort('q03_ways', ['quantum theory or the setup is wrong', 'a faster method is found', 'already unsafe'], [
  ['One-time pad, fresh random key carried by hand', 0, 'The proof uses counting only. It fails if the courier or the coins fail.'],
  ['Diffie–Hellman key exchange', 1, 'It rests on finding exponents being slow. Shor’s algorithm would do it on a large quantum computer.'],
  ['One-time pad used for two messages', 2, 'The key cancels, and the XOR of the messages is open.'],
  ['One-time tag $am+b$ modulo a large prime', 0, 'A forger is right with chance $1/p$, whatever she computes.'],
  ['AES with a random 256-bit key', 1, 'The key is shorter than the data, so a search works in principle. Nobody knows a fast one.'],
  ['“One-time pad” from a public program started with the time of day', 2, 'Eve tries all starting times.'],
  ['A key from BB84 with authenticated talk and honest devices', 0, 'Listening leaves errors. No computing power helps.'],
  ['ML-KEM, the new key exchange standard of Unit 7', 1, 'It rests on a lattice problem that is believed to be hard, also for quantum computers.']]);
K.order('q03_order', ['Alice tosses coins for bits and alphabets', 'The photons travel', 'Bob measures each photon in an alphabet of his choice', 'Both announce their alphabets', 'Photons with different alphabets are dropped', 'A random sample of bits is opened to count errors', 'Errors are repaired with parities', 'The key is shortened to remove what Eve may know', 'The key locks a message']);
K.sort('q03_holes', ['error rate shows it', 'decoy flashes', 'tags on the open talk', 'better devices, or a protocol that trusts less'], [
  ['Eve measures photons and sends new ones', 0, 'A wrong alphabet costs her errors.'],
  ['Eve keeps one photon of each twin flash', 1, 'No errors, but dim and bright flashes lose photons at different rates.'],
  ['Eve plays Bob for Alice and Alice for Bob', 2, 'There are no errors at all. Only proof of identity helps.'],
  ['Eve controls Bob’s detectors with bright light', 3, 'Measurement-device-independent QKD puts all detectors into untrusted hands on purpose.'],
  ['Eve reads Alice’s settings from reflected light', 3, 'Filters and isolators are needed. The protocol cannot notice it.'],
  ['Eve changes the list of alphabets on the open line', 2, 'The list carries a tag.'],
  ['Eve touches the photons gently and stores a trace in a quantum memory', 0, 'Any trace that tells her something causes errors.']]);
K.sort('q03_breaks', ['broken by Shor’s algorithm', 'only weakened by quantum search', 'not affected'], [
  ['RSA encryption', 0, 'Factoring becomes easy on a large quantum computer.'],
  ['Elliptic-curve key exchange (X25519)', 0, 'Shor’s algorithm also finds discrete logarithms, on elliptic curves too.'],
  ['AES-256', 1, 'A search needs about $2^{128}$ steps one after the other. That is out of reach.'],
  ['Elliptic-curve signatures (ECDSA)', 0, 'The secret key follows from the public key.'],
  ['SHA-256, finding an input for a given hash', 1, 'Search again: about $2^{128}$ steps instead of $2^{256}$.'],
  ['A one-time pad', 2, 'There is nothing to compute.'],
  ['One-time tags (Wegman–Carter)', 2, 'The proof holds for any computer.'],
  ['Classic Diffie–Hellman modulo a prime', 0, 'Discrete logarithms again.']]);
K.order('q03_migrate', ['List where keys are exchanged and how long the data must stay secret', 'Switch on the mixed key exchange for outside links with long-lived data', 'Wrap backup keys with a post-quantum key exchange', 'Move internal links and put old devices behind a gateway', 'Replace certificates and signatures', 'Switch off the old key exchange']);
}
