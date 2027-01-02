// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n } = K;
const h2 = p => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
const bits = (r, k) => Array.from({ length: k }, () => r.i(0, 1));
const mod = (a, q) => ((a % q) + q) % q, xor = (a, b) => a.map((x, i) => x ^ b[i]);

D('c1-l1', 1, 'XOR by hand', r => {
  const m = bits(r, 4), k = bits(r, 4), c = xor(m, k), back = r.i(0, 1);
  return back ? { q: R`The key is $${k.join('')}$ and the ciphertext is $${c.join('')}$. What is the message, bit by bit?`, a: m, l: ['bit 1', 'bit 2', 'bit 3', 'bit 4'], hint: 'Apply the key once more.', sol: R`$${c.join('')}\oplus${k.join('')}=${m.join('')}$.` }
    : { q: R`Lock the message $${m.join('')}$ with the key $${k.join('')}$. What is the ciphertext, bit by bit?`, a: c, l: ['bit 1', 'bit 2', 'bit 3', 'bit 4'], hint: 'Where the key has a 1, the bit flips.', sol: R`$${m.join('')}\oplus${k.join('')}=${c.join('')}$.` };
});
D('c1-l4', 2, 'The key was used twice', r => {
  const a = bits(r, 4), b = bits(r, 4), k = bits(r, 4); if (a.join() === b.join()) return null; const x = xor(a, k), y = xor(b, k);
  return { q: R`Two messages were locked with the <b>same</b> key. The ciphertexts are $${x.join('')}$ and $${y.join('')}$. Eve learns that the first message is $${a.join('')}$. What is the second one?`, a: b, l: ['bit 1', 'bit 2', 'bit 3', 'bit 4'], hint: R`$m_2=c_1\oplus c_2\oplus m_1$.`, sol: R`$c_1\oplus c_2=${xor(x, y).join('')}$. XOR with $${a.join('')}$ gives $${b.join('')}$. She never needed the key.` };
});
D('c1-l6', 2, 'A one-time tag', r => {
  const p = r.pick([11, 13, 17, 19, 23]), a = r.i(1, p - 1), b = r.i(0, p - 1), m = r.i(2, p - 1), t = mod(a * m + b, p);
  return { q: R`Tags are computed as $t=am+b$ modulo ${p}. The secret key is $a=${a}$, $b=${b}$. What tag belongs to the message $m=${m}$?`, a: t, l: 'tag', hint: 'Compute, then take the remainder.', sol: R`$${a}\cdot${m}+${b}=${a * m + b}$, and the remainder modulo ${p} is $${t}$.`, miss: a * m + b !== t ? [[a * m + b, `Take the remainder modulo ${p}.`]] : [] };
});
D('c2-l2', 1, 'A photon meets a filter', r => {
  const f = r.pick([0, 45, 90, 135]), d = r.pick([15, 30, 45, 60, 75, 90, 0]), p = Math.cos(d * Math.PI / 180) ** 2;
  return { q: `A photon is polarised at ${f + d}°. A filter stands at ${f}°. With what chance does the photon pass? Round to 2 decimals.`, a: p < 1e-9 ? 0 : p, l: 'chance', hint: 'cos² of the angle between them.', sol: R`The angle between them is $${d}°$, and $\cos^2${d}°=${n(p)}$.` };
});
D('c2-l3', 1, 'Sift a short run', r => {
  const k = 8, A = bits(r, k), B = bits(r, k), m = bits(r, k), keep = [...Array(k).keys()].filter(i => A[i] === B[i]); if (keep.length < 2 || keep.length > 6) return null;
  const S = x => x.map(v => (v ? '×' : '+')).join(' ');
  return { q: `<table class="t"><tbody><tr><td>Alice’s bits</td><td>${m.join(' ')}</td></tr><tr><td>Alice’s alphabets</td><td>${S(A)}</td></tr><tr><td>Bob’s alphabets</td><td>${S(B)}</td></tr></tbody></table>How many bits are kept, and how many of the kept bits are 1?`, a: [keep.length, keep.filter(i => m[i]).length], l: ['kept', 'ones'], hint: 'Keep the places where both alphabets are the same.', sol: `Kept places: ${keep.map(i => i + 1).join(', ')}. Alice’s bits there: ${keep.map(i => m[i]).join(' ')}.` };
});
D('c2-l4', 2, 'Eve catches a part', r => {
  const f = r.i(1, 9) * 10, N = r.i(2, 20) * 1000;
  return { q: `Alice sends ${n(N)} photons over a perfect line. Eve intercepts and resends ${f}% of them in a random alphabet. How many wrong bits do you expect among the kept ones?`, a: N / 2 * f / 400, l: 'wrong bits', hint: 'Half are kept. A caught photon is wrong with chance ¼.', sol: R`$${n(N / 2)}\cdot${f / 100}\cdot\tfrac14=${n(N * f / 800)}$.`, miss: [[N * f / 400, 'Only half of the photons are kept.']] };
});
D('c2-l5', 2, 'How sure are you?', r => {
  const k = r.i(3, 14), p = 1 - 0.75 ** k;
  return { q: `Eve intercepts every photon. Alice and Bob compare ${k} kept bits. With what chance do they see at least one error? Round to 2 decimals.`, a: p, l: 'chance', hint: 'One minus the chance that all are right.', sol: R`$1-0.75^{${k}}=${n(p)}$.`, miss: [[0.75 ** k, 'That is the chance that she stays hidden.']] };
});
D('c3-l1', 2, 'What is left of the key?', r => {
  const e = r.pick([0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09]), h = h2(e), N = r.i(2, 9) * 1000, rate = 1 - 2 * h;
  return { q: R`The error rate is ${n(100 * e)}%, and $h(${e})=${n(h, 4)}$. What share of the sifted key can become secret, in the long run? Round to 2 decimals.`, a: rate, l: 'share', hint: R`$1-2h(e)$.`, sol: R`$1-2\cdot${n(h, 4)}=${n(rate, 3)}$. From ${n(N)} sifted bits that is about ${n(Math.round(N * rate))}.`, miss: [[1 - h, 'You paid for the repair only. Eve’s share costs the same again.']] };
});
D('c3-l2', 1, 'Find the wrong bit with parities', r => {
  const a = bits(r, 8), w = r.i(1, 8), b = a.map((x, i) => (i === w - 1 ? 1 - x : x)), par = (v, s, e) => v.slice(s - 1, e).reduce((x, y) => x ^ y, 0);
  return { q: `Alice has ${a.join(' ')}, Bob has ${b.join(' ')}. They compare the parity of places 1–4 and then halve the faulty part, twice more. First parities (places 1–4): Alice ${par(a, 1, 4)}, Bob ${par(b, 1, 4)}. At which place is the wrong bit, and how many parities were said aloud in these three rounds?`, a: [w, 3], l: ['place', 'parities'], hint: 'Different parities: the error is in this half. Equal: in the other half.', sol: `The error is at place ${w}. Eight places need three halvings: 8 → 4 → 2 → 1. So Alice said 3 bits aloud about this block.` };
});
D('c3-l3', 2, 'XOR away what Eve knows', r => {
  const g = r.pick([0.6, 0.7, 0.75, 0.8, 0.85, 0.9]), k = r.i(2, 6), p = 0.5 * (1 + (2 * g - 1) ** k);
  return { q: `Eve guesses each bit correctly with chance ${g}, independently. Alice and Bob XOR ${k} bits into one. With what chance does Eve guess the result? Round to 2 decimals.`, a: p, l: 'chance', hint: 'Her edge 2g − 1 is raised to the power k.', sol: R`Edge $${n(2 * g - 1)}$, and $${n(2 * g - 1)}^{${k}}=${n((2 * g - 1) ** k, 4)}$. Chance $\tfrac12(1+${n((2 * g - 1) ** k, 4)})=${n(p)}$.`, miss: [[g ** k, 'She may also be wrong in an even number of places and still be right.']] };
});
D('c3-l6', 2, 'Twins in a flash', r => {
  const m = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8]), e = Math.exp(-m), one = m * e, more = 1 - e - one;
  return { q: R`A laser flash has $\mu=${m}$ photons on average (Poisson), and $e^{-${m}}=${n(e, 4)}$. Of the flashes that are <b>not empty</b>, what percentage has two or more photons? Round to one decimal.`, a: Math.round(1000 * more / (1 - e)) / 10, l: '%', hint: R`Not empty: $1-e^{-\mu}$. Exactly one: $\mu e^{-\mu}$.`, sol: R`Not empty: $${n(1 - e, 4)}$. One: $${n(one, 4)}$. More: $${n(more, 4)}$. Share: $${n(100 * more / (1 - e), 1)}\%$.` };
});
D('c4-l1', 1, 'Superdense coding, backwards', r => {
  const k = r.i(0, 3), S = ['(\\lvert00\\rangle+\\lvert11\\rangle)', '(\\lvert01\\rangle+\\lvert10\\rangle)', '(\\lvert00\\rangle-\\lvert11\\rangle)', '(\\lvert01\\rangle-\\lvert10\\rangle)'][k], z = k >> 1, x = k & 1;
  return { q: R`After Alice’s action the pair is in $${S}/\sqrt2$. Which two bits does Bob read after CNOT, H and measuring?`, a: [z, x], l: ['z (first)', 'x (second)'], hint: 'Equal or opposite? That is x. Plus or minus? That is z.', sol: `The two symbols are ${x ? 'opposite' : 'equal'}: x = ${x}. The sign is ${z ? 'minus' : 'plus'}: z = ${z}.` };
});
D('c4-l3', 2, 'Repair the teleported qubit', r => {
  const [a, b] = r.pick([[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]]), z = r.i(0, 1), x = r.i(0, 1), s = z ? -1 : 1, bob = x ? [s * b, a] : [a, s * b];
  return { q: R`$\psi=${a}\lvert0\rangle+${b}\lvert1\rangle$. Alice finds $z=${z}$, $x=${x}$. What are Bob’s amplitudes <b>before</b> the repair (signs as in $X^xZ^z\psi$)?`, a: bob, l: ['for |0⟩', 'for |1⟩'], hint: 'First Z (sign of the second amplitude), then X (swap).', sol: R`${z ? 'Z changes the sign of the second amplitude. ' : ''}${x ? 'X swaps the two. ' : ''}Result: $${n(bob[0])}$ and $${n(bob[1])}$. Bob applies ${x && z ? 'X, then Z' : x ? 'X' : z ? 'Z' : 'nothing'}.` };
});
D('c4-l6', 2, 'A chain of noisy pairs', r => {
  const F = r.pick([0.97, 0.94, 0.91, 0.88, 0.85]), k = r.i(2, 4), p = (4 * F - 1) / 3, q = p ** k, f = (3 * q + 1) / 4;
  return { q: R`${k} Werner pairs, each with fidelity $F=${F}$, are joined by perfect swaps. What is the fidelity of the end pair? Round to 2 decimals.`, a: f, l: 'F', hint: R`$p=(4F-1)/3$ multiplies. Then $F=(3p+1)/4$.`, sol: R`$p=${n(p, 4)}$, $p^{${k}}=${n(q, 4)}$, $F=${n(f, 3)}$.`, miss: [[F ** k, 'Multiply p, not F.']] };
});
D('c5-l1', 1, 'Entropy of a small source', r => {
  const [t, w] = r.pick([['½, ¼, ¼', [0.5, 0.25, 0.25]], ['½, ¼, ⅛, ⅛', [0.5, 0.25, 0.125, 0.125]], ['¼, ¼, ¼, ¼', [0.25, 0.25, 0.25, 0.25]], ['½, ⅛, ⅛, ⅛, ⅛', [0.5, 0.125, 0.125, 0.125, 0.125]], ['¼, ¼, ¼, ⅛, ⅛', [0.25, 0.25, 0.25, 0.125, 0.125]], ['½, ½', [0.5, 0.5]]]), H = -K.sum(w.map(p => p * Math.log2(p)));
  return { q: `A source sends its symbols with chances ${t}. What is its entropy in bits?`, a: H, l: 'bits', hint: 'Surprises: ½ has 1 bit, ¼ has 2, ⅛ has 3.', sol: R`$${w.map(p => n(p, 3) + '\\cdot' + -Math.log2(p)).join('+')}=${n(H, 3)}$.` };
});
D('c5-l2', 2, 'Entropy from the Bloch arrow', r => {
  const [x, z] = r.pick([[0.6, 0], [0, 0.8], [0.3, 0.4], [0.6, 0.8], [0.48, 0.64], [0.36, 0.48], [0.24, 0.32]]), L = Math.hypot(x, z), e = (1 + L) / 2, S = h2(e);
  return { q: R`A qubit has the Bloch arrow $(${x},\,0,\,${z})$. What is its larger eigenvalue, and what is its entropy $S$? Round to 2 decimals.`, a: [e, S < 1e-9 ? 0 : S], l: ['eigenvalue', 'S'], hint: R`Length $r$, eigenvalues $(1\pm r)/2$.`, sol: R`$r=${n(L)}$, eigenvalues $${n(e)}$ and $${n(1 - e)}$, $S=h(${n(e)})=${n(S, 3)}$.` };
});
D('c5-l4', 3, 'Amplitude damping', r => {
  const [g, k] = r.pick([[0.36, 0.8], [0.64, 0.6], [0.19, 0.9], [0.51, 0.7], [0.75, 0.5]]), q = r.pick([0.2, 0.4, 0.5, 0.6, 0.8]), c = r.pick([0.1, 0.2, 0.3, 0.4]); if (c * c > q * (1 - q)) return null;
  return { q: R`A qubit with $\rho=\begin{bmatrix} ${n(1 - q)} & ${c} \\ ${c} & ${q} \end{bmatrix}$ goes through amplitude damping with $\gamma=${g}$ ($\sqrt{1-\gamma}=${k}$). What are the chance of reading 1 and the off-diagonal entry afterwards?`, a: [q * (1 - g), c * k], l: ['chance of 1', 'off-diagonal'], hint: R`The lower right entry shrinks by $1-\gamma$, the off-diagonal one by $\sqrt{1-\gamma}$.`, sol: R`$${q}\cdot${n(1 - g)}=${n(q * (1 - g), 4)}$ and $${c}\cdot${k}=${n(c * k)}$.` };
});
D('c6-l1', 1, 'Loss in a fibre', r => {
  const L = r.i(1, 7) * 50, e = L / 50;
  return { q: `A fibre of ${L} km loses 0.2 dB per km. What is the loss in dB, and one photon in how many arrives?`, a: [0.2 * L, 10 ** e], l: ['dB', 'one in …'], hint: 'Every 10 dB are a factor of 10.', sol: R`$0.2\cdot${L}=${n(0.2 * L)}$ dB, so $10^{${e}}=${n(10 ** e)}$.` };
});
D('c6-l4', 3, 'One round of purification', r => {
  const F = r.pick([0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9]), q = (1 - F) / 3, s = F * F + 2 * F * q + 5 * q * q, f = (F * F + q * q) / s;
  return { q: R`Two Werner pairs with $F=${F}$ go through one round of purification. With what chance is the pair kept, and what is its new fidelity? Round to 2 decimals.`, a: [s, f], l: ['kept with chance', 'new F'], hint: R`$q=(1-F)/3$. Kept: $F^2+2Fq+5q^2$. Good among them: $F^2+q^2$.`, sol: R`$q=${n(q, 4)}$, kept $${n(s, 3)}$, $F'=${n(F * F + q * q, 4)}/${n(s, 4)}=${n(f, 3)}$.` };
});
D('c6-l5', 2, 'A forged banknote', r => {
  const k = r.i(2, 5), best = r.i(0, 1), b = best ? 0.75 : 0.625;
  return { q: `A banknote has ${k} qubits. A forger ${best ? 'uses the best possible cloning machine' : 'measures each qubit in a random alphabet and makes two copies of what she saw'}. With what chance do both notes pass? Round to 2 decimals.`, a: b ** k, l: 'chance', hint: best ? '¾ per qubit.' : '½ · 1 + ½ · ¼ per qubit.', sol: R`$${b}^{${k}}=${n(b ** k, 3)}$.` };
});
D('c7-l2', 1, 'Mosca’s rule', r => {
  const x = r.i(1, 30), y = r.i(1, 9), z = r.i(5, 30), late = x + y - z; if (late === 0) return null;
  return { q: `Data must stay secret for ${x} years. Changing the systems takes ${y} years. You guess that a large quantum computer arrives in ${z} years. By how many years are you too late? (Use a minus sign if you are in time.)`, a: late, l: 'years', hint: 'x + y − z.', sol: R`$${x}+${y}-${z}=${late}$. ${late > 0 ? 'Too late for the last messages that are locked the old way.' : 'In time, if the guess is right.'}` };
});
D('c7-l3', 3, 'Open an LWE lock', r => {
  const q = 97, s = [r.i(1, 9), r.i(1, 9)], a = [r.i(1, 20), r.i(1, 20)], m = r.i(0, 1), e = r.i(-9, 9), d = a[0] * s[0] + a[1] * s[1], c = mod(d + e + 48 * m, q), v = mod(c - d, q);
  return { q: R`$q=97$, secret key $s=(${s})$. You receive $a=(${a})$, $c=${c}$. Compute $c-a\cdot s$ modulo 97, and read the bit.`, a: [v, m], l: ['remainder (0 to 96)', 'bit'], hint: 'Near 0 (or near 97) means 0, near 48 means 1.', sol: R`$a\cdot s=${d}\equiv${mod(d, q)}$. $${c}-${mod(d, q)}\equiv${v}$. That is ${m ? 'near 48: bit 1' : 'near 0 on the circle: bit 0'}. The errors add up to $${e}$.` };
});
D('c7-l4', 2, 'Bytes of a lattice key', r => {
  const k = r.i(2, 9);
  return { q: `A key exchange of the ML-KEM kind uses ${k} polynomials with 256 coefficients of 12 bits, plus a 32-byte seed. How many bytes does the public key have?`, a: 384 * k + 32, l: 'bytes', hint: '256 · 12 bits are 384 bytes.', sol: R`$${k}\cdot384+32=${384 * k + 32}$.` };
});
D('c7-l5', 3, 'A one-time key used too often', r => {
  const k = r.i(2, 4), N = r.pick([2, 3, 4, 5]), p = (1 - 0.5 ** k) ** N;
  return { q: `In a toy version of Lamport’s scheme, messages have ${N} bits. Alice signs ${k} random messages with the same key. With what chance can a forger sign one more random message? Round to 2 decimals.`, a: p, l: 'chance', hint: R`At one place the needed secret is open with chance $1-2^{-k}$.`, sol: R`$(1-${n(0.5 ** k, 4)})^{${N}}=${n(p, 3)}$.` };
});
}
