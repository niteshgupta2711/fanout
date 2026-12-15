{
COURSE.push({
  id: 'c2', num: '2', title: 'Self-attention and the causal mask', blurb: 'Attention where a sequence reads itself: the Q, K and V projections, the score grid read as row = reader, the causal mask that stops tokens seeing the future, how to test it, why order is invisible without positions, the quadratic cost, and how fast kernels avoid storing the grid.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Self means the same sequence', goal: 'Say what makes attention self-attention.', b: [
      ['p', R`In <b>self-attention</b> the queries, keys and values all come from the <b>same</b> sequence. Every position builds a query and is also a source with a key and a value, so every position can collect information from the others. "Self" does not mean a position only reads itself.`],
      ['an', R`A meeting where everyone both asks and answers: each person poses their own question to the whole room, including themselves, and blends the answers.`],
      ['rule', 'Your note 06.02’s sequence', R`Three made-up token vectors, rows A, B, C: $$X = \begin{bmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{bmatrix}.$$ They carry no claimed language meaning; they are chosen to make the arithmetic visible.`],
      ['ex', 'Who reads whom', R`Without any mask, how many query–source pairs are there?`, [
        R`3 readers (queries), 3 sources (keys and values).`,
        R`Every reader scores every source: $3 \times 3 = 9$ pairs.`,
        R`Including each row reading itself ✓.`]],
      ['trap', R`Confusing self-attention with "attention to self". A reads A, B and C; the self refers to where Q, K and V come from.`],
      ['ck', { k: 'choice', q: R`What makes attention "self"-attention?`, o: [
        [R`Queries, keys and values are all computed from the same sequence.`, true, R`That is the definition.`],
        [R`Each position may only read itself.`, false, R`Each position reads all permitted positions, including itself.`],
        [R`It has no learned parameters.`, false, R`It has learned projections (next lesson).`]],
        hint: R`Where do Q, K and V come from?`, sol: R`The same sequence.` }]
    ]},
    { id: 'l2', lv: 2, title: 'Three projections: Q, K and V', goal: 'Compute queries, keys and values from token vectors with three matrices.', b: [
      ['p', R`Each row gets three jobs. A learned matrix $W_Q$ turns it into a query (what to look for), $W_K$ into a key (what to offer for matching) and $W_V$ into a value (what to hand over). In a trained model these matrices are parameters adjusted by training.`],
      ['an', R`One person writing three different cards: a question card, a name tag, and a notes card to share. Same person, three purposes.`],
      ['rule', 'Projections', R`$$Q = XW_Q,\qquad K = XW_K,\qquad V = XW_V.$$ Your note sets $W_Q = W_K = I$ (the identity, which changes nothing) and $W_V = \begin{bmatrix} 10 & 0 \\ 0 & 20 \end{bmatrix}$.`],
      ['ex', 'The note’s values', R`Multiply each row of $X$ by $W_V$.`, [
        R`A $[1, 0] \to [10, 0]$.`,
        R`B $[0, 1] \to [0, 20]$.`,
        R`C $[1, 1] \to [10, 20]$ ✓. With the identity, $Q = K = X$.`]],
      ['trap', R`Thinking Q, K and V must be different sizes or must differ at all. They can have any sizes the design chooses; here $Q = K$ only because the example uses identity matrices.`],
      ['ck', { k: 'vec', q: R`A token vector $[2, 1]$ is multiplied by the note’s $W_V$. What is its value vector?`, a: [20, 20], l: ['entry 1', 'entry 2'],
        hint: R`First entry times 10, second times 20.`,
        sol: R`$[2 \times 10, 1 \times 20] = [20, 20]$.`,
        miss: [[[10, 20], R`Multiply each entry by its own factor: $2 \times 10 = 20$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'The score grid', goal: 'Build the matrix of all query–key scores and read it as row = reader, column = source.', b: [
      ['p', R`$QK^\top$ holds every query–key dot product. Read it as <b>row = reader, column = source</b>: entry $(i, j)$ says how strongly position $i$ is drawn to position $j$. Divide by $\sqrt{d_k}$ as in chapter 1.`],
      ['an', R`A seating chart of a party: row $i$, column $j$ says how much guest $i$ wants to talk to guest $j$.`],
      ['rule', 'The note’s scaled scores', R`$$\frac{QK^\top}{\sqrt2} = \frac{1}{\sqrt2}\begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ 1 & 1 & 2 \end{bmatrix}.$$`],
      ['ex', 'Row A', R`A $= [1, 0]$ against A, B, C.`, [
        R`A·A $= 1$, A·B $= 0$, A·C $= 1$.`,
        R`Scaled: $[0.707, 0, 0.707]$.`,
        R`A is drawn equally to itself and to C, less to B ✓.`]],
      ['trap', R`Reading the grid by columns. Softmax and the mask act along each <b>row</b>, because each reader’s weights must sum to 1.`],
      ['ck', { k: 'num', q: R`What is the scaled score for reader C and source C (2 decimal places)?`, a: 1.41,
        hint: R`$[1, 1]\cdot[1, 1] = 2$, then divide by $\sqrt2$.`,
        sol: R`$2/\sqrt2 = \sqrt2 \approx 1.41$.`,
        miss: [[2, R`Divide by $\sqrt{d_k} = \sqrt2$.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Unmasked weights', goal: 'Softmax each row of the score grid to get attention weights.', b: [
      ['p', R`Apply softmax to each row separately. Each row then holds one reader’s weights over all sources, nonnegative and summing to 1. Without a mask, every row reads every position, including later ones.`],
      ['an', R`Each guest splitting their evening’s attention among all the guests, in proportion to how much they want to talk to each.`],
      ['rule', 'Row-wise softmax', R`$$W_{ij} = \frac{e^{S_{ij}}}{\sum_{k} e^{S_{ik}}}.$$`],
      ['viz', 'attnmat', 'Start on "No mask". Every row has three nonzero weights. Row A is [0.401, 0.198, 0.401].', { mode: 'none' }],
      ['ex', 'Row A', R`Scaled scores $[0.707, 0, 0.707]$.`, [
        R`Exponentials: $[2.028, 1, 2.028]$, total $5.056$.`,
        R`Weights: $[0.401, 0.198, 0.401]$.`,
        R`A reads some of A, B and C ✓ (as in the note).`]],
      ['trap', R`Expecting each row to put most weight on itself. Row A gives C exactly as much weight as itself, because their scores tie.`],
      ['ck', { k: 'num', q: R`Without a mask, what weight does reader A give to source B (3 decimal places)?`, a: 0.198,
        hint: R`$1/5.056$.`,
        sol: R`$e^0/5.056 \approx 0.198$.`,
        miss: [[0.333, R`The weights are not equal: B’s score is lower.`], [0.401, R`That is A’s weight on A (and on C).`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The causal mask', goal: 'Apply a causal mask and compute the permitted weights.', b: [
      ['p', R`For next-token prediction, position A must make its prediction before B and C exist. B may use A and B; C may use all three. This <b>causal mask</b> is a lower triangle: each row may read its own and earlier positions. Blocked scores become $-\infty$ before softmax, so their weights are exactly 0 and the rest still sum to 1.`],
      ['an', R`Reading a mystery novel one page at a time: on page 2 you can use pages 1 and 2, never page 3.`],
      ['rule', 'Allowed pattern', R`<table class="t"><thead><tr><th>reader ↓ / source →</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><th>A</th><td>read</td><td>block</td><td>block</td></tr><tr><th>B</th><td>read</td><td>read</td><td>block</td></tr><tr><th>C</th><td>read</td><td>read</td><td>read</td></tr></tbody></table> In NumPy: <code>allowed = np.tril(np.ones((T, T), dtype=bool))</code>, then <code>np.where(allowed, scores, -np.inf)</code>.`],
      ['viz', 'attnmat', 'Click "Causal mask (−∞)". The upper triangle becomes 0 and each row still sums to 1.', { mode: 'causal' }],
      ['ex', 'Each row', R`Masked scaled scores.`, [
        R`A: only itself, weights $[1, 0, 0]$. Its own score no longer matters: one permitted source always gets weight 1.`,
        R`B: scores $[0, 0.707]$, weights $[0.330, 0.670, 0]$.`,
        R`C: scores $[0.707, 0.707, 1.414]$, weights $[0.248, 0.248, 0.503]$ ✓ (the note’s printout).`]],
      ['trap', R`Masking the diagonal too. A position may read itself; only strictly later positions are blocked.`],
      ['ck', { k: 'vec', q: R`Give reader B’s weights over A, B, C with the causal mask.`, a: [0.330, 0.670, 0], l: ['on A', 'on B', 'on C'],
        hint: R`Scores $[0, 0.707]$ for A and B; C is blocked.`,
        sol: R`$e^0 : e^{0.707} = 1 : 2.028$, so $[0.330, 0.670, 0]$.`,
        miss: [[[0.198, 0.401, 0.401], R`That is B’s row without the mask.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Outputs are weighted rows of V', goal: 'Multiply the weight matrix by V to get each position’s output.', b: [
      ['p', R`Multiplying the $T\times T$ weights by the $T\times d_v$ value matrix gives a $T\times d_v$ output: one updated row per position, each a blend of the values it was allowed to read.`],
      ['an', R`Each guest leaves the party with a notebook made of the notes they collected, weighted by how long they talked to each person.`],
      ['rule', 'Output', R`$$O = WV,\qquad \text{row } i \text{ of } O = \sum_j W_{ij}\,\mathbf v_j.$$`],
      ['ex', 'The note’s outputs, causal', R`Values $[10, 0]$, $[0, 20]$, $[10, 20]$.`, [
        R`A: $1 \times [10, 0] = [10, 0]$.`,
        R`B: $0.330[10, 0] + 0.670[0, 20] = [3.302, 13.395]$.`,
        R`C: $0.248[10, 0] + 0.248[0, 20] + 0.503[10, 20] = [7.517, 15.035]$ ✓.`]],
      ['trap', R`Expecting the output rows to sum to anything special. The weight rows sum to 1; the outputs are just blends of values.`],
      ['ck', { k: 'vec', q: R`Give B’s causal output (2 decimal places).`, a: [3.30, 13.40], l: ['entry 1', 'entry 2'],
        hint: R`$0.3302 \times [10, 0] + 0.6698 \times [0, 20]$.`,
        sol: R`$[3.302, 13.395] \approx [3.30, 13.40]$.`,
        miss: [[[5.99, 16.04], R`That is B’s output without the mask.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Why setting future scores to zero fails', goal: 'Show that zeroing blocked scores still leaks future information.', b: [
      ['p', R`A tempting shortcut is to set future scores to 0. But softmax turns a score of 0 into $e^0 = 1$, a perfectly healthy weight. The future positions still get a share, so their values still flow into earlier outputs.`],
      ['an', R`Writing "ignore this" on a page but leaving it in the book. The reader still sees it.`],
      ['rule', 'Only −∞ gives zero weight', R`$e^{0} = 1$ but $e^{-\infty} = 0$. (Implementations often use the most negative finite number of the dtype, which also underflows to 0.)`],
      ['viz', 'attnmat', 'Click "Bug: future scores set to 0", then move C with the sliders. A’s and B’s outputs now change.', { mode: 'zero' }],
      ['ex', 'Row A with the bug', R`Scores $[0.707, 0, 0]$.`, [
        R`Exponentials $[2.028, 1, 1]$, total $4.028$.`,
        R`Weights $[0.503, 0.248, 0.248]$.`,
        R`A now reads B and C, which are in its future ✗.`]],
      ['trap', R`Multiplying the weights by the mask after softmax and forgetting to renormalise. The future is blocked, but the rows no longer sum to 1.`],
      ['ck', { k: 'num', q: R`With the zero-score bug, what weight does A give itself (2 decimal places)?`, a: 0.50,
        hint: R`$2.028/4.028$.`,
        sol: R`$\approx 0.503 \approx 0.50$, instead of the correct 1.`,
        miss: [[1, R`That is with the correct $-\infty$ mask.`], [0.40, R`That is the unmasked value, where B and C have their real scores.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Test the mask by trying to break it', goal: 'Verify a causal mask by changing a future input and checking earlier outputs.', b: [
      ['p', R`A strong test for any causal model: change only a later input and confirm that every earlier output stays exactly the same. Your note changes C to $[9, -3]$ and compares A’s and B’s outputs before and after, with and without the mask.`],
      ['an', R`Checking an exam room for cheating by secretly changing the answer sheet on the back wall: if anyone’s answers change, someone was peeking.`],
      ['rule', 'The test', R`<pre class="code"><code>changed = x.copy()
changed[2] = [9., -3.]
for causal in [True, False]:
    before = attend(x, causal)[1]
    after = attend(changed, causal)[1]
    print(causal, np.allclose(before[:2], after[:2]))</code></pre> Expected: <code>True True</code> then <code>False False</code>.`],
      ['viz', 'attnmat', 'With the causal mask on, drag C anywhere: A and B never change. Switch to "No mask" and they do.', { mode: 'causal' }],
      ['ex', 'Reading the result', R`What do the two lines show?`, [
        R`Causal: A and B outputs unchanged, <code>True</code>: no path from C to them.`,
        R`No mask: they change, <code>False</code>: C leaks backwards.`,
        R`The same check works on a whole trained model (chapter 5) ✓.`]],
      ['trap', R`Testing only that the loss is low. A model with a leaky mask often reaches a suspiciously low training loss, because it can copy the answer from the future.`],
      ['ck', { k: 'choice', q: R`You change the last token of a sequence. In a correctly masked model, which outputs may change?`, o: [
        [R`Only the last position’s output.`, true, R`Earlier positions cannot read it.`],
        [R`All positions’ outputs.`, false, R`That would mean future information leaks backwards.`],
        [R`None of them.`, false, R`The last position reads itself, so its output changes.`]],
        hint: R`Who is allowed to read the last token?`, sol: R`Only the last position.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Order blindness', goal: 'Show that attention without positions cannot tell the order of its inputs.', b: [
      ['p', R`Look at what self-attention uses: dot products between rows and weighted sums of rows. Nothing in it refers to where a row sits. If you shuffle the input rows (with no mask), the output rows are shuffled the same way and are otherwise identical. Attention is <b>permutation-equivariant</b>, so a model needs extra <b>position</b> information to know word order (chapter 3).`],
      ['an', R`A bag of fridge magnets: you can see which words are there and how they relate, but not the sentence they spelled.`],
      ['rule', 'Equivariance', R`For any permutation matrix $P$ and unmasked attention $f$: $f(PX) = P\,f(X)$.`],
      ['ex', 'Swap A and B', R`Feed rows in the order B, A, C, without a mask.`, [
        R`Every score is the same pair of rows as before, just in a different place in the grid.`,
        R`So B’s output is the same vector as before, now in row 1; A’s is in row 2.`,
        R`"dog bites man" and "man bites dog" would look identical apart from row order ✓.`]],
      ['trap', R`Thinking the causal mask provides order. It does break the symmetry (earlier rows see less), but the model still cannot tell how far apart two tokens are; real models add explicit positions.`],
      ['ck', { k: 'choice', q: R`Unmasked self-attention with no position information receives a sentence and the same sentence reversed. What can it tell apart?`, o: [
        [R`Nothing beyond the order of its output rows: each token’s output vector is the same in both.`, true, R`Permutation equivariance.`],
        [R`Everything, because the dot products change.`, false, R`The dot products between the same pairs of tokens do not change.`],
        [R`It crashes because the shapes differ.`, false, R`The shapes are identical.`]],
        hint: R`Does any formula mention the position index?`, sol: R`No; order is invisible.` }]
    ]},
    { id: 'l10', lv: 3, title: 'Cost: the T × T grid', goal: 'Estimate how the score grid’s size grows with sequence length.', b: [
      ['p', R`A straightforward implementation stores one $T\times T$ score grid per head per sequence. Doubling the sequence length $T$ quadruples that grid. Computing it also takes pairwise work: about $2T^2d$ multiply-adds for $QK^\top$ and as many again for weights times $V$.`],
      ['an', R`Handshakes at a party: twice as many guests means four times as many possible handshakes.`],
      ['rule', 'Sizes', R`Entries per head: $T^2$. Memory in float32: $4T^2$ bytes per head per sequence. Compute per layer: about $4T^2d$ multiply-adds for the attention products.`],
      ['ex', 'T = 2048', R`One head, one sequence, float32.`, [
        R`$2048^2 = 4{,}194{,}304$ entries.`,
        R`$\times 4$ bytes $= 16$ MiB.`,
        R`With 12 heads and a batch of 8, that is $1.5$ GiB per layer just for scores ✓.`]],
      ['trap', R`Thinking attention is the only cost. For short sequences the feed-forward layers usually cost more; attention’s $T^2$ term dominates only once $T$ is large compared with the model width.`],
      ['ck', { k: 'num', q: R`How many times more score entries does $T = 4096$ need than $T = 1024$?`, a: 16,
        hint: R`$(4096/1024)^2$.`,
        sol: R`$4^2 = 16$.`,
        miss: [[4, R`The grid grows with the square of $T$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Self, cross and padding attention', goal: 'Choose the right mask and source of Q, K and V for each kind of attention.', b: [
      ['p', R`The original Transformer had three kinds of attention. <b>Encoder self-attention</b> reads the whole input sentence, with no causal mask. <b>Decoder masked self-attention</b> reads earlier output tokens only: our triangle. <b>Cross-attention</b> takes queries from the decoder and keys and values from the encoder output. Separately, a <b>padding mask</b> blocks filler positions added to make sequences in a batch the same length.`],
      ['an', R`Translating a letter: you may reread the whole original letter (encoder), you may reread what you have written so far (decoder), and while writing each word you look back at the original (cross-attention).`],
      ['rule', 'Which mask', R`Encoder self: padding mask only. Decoder self: causal + padding. Cross: padding on the encoder side. GPT-style models keep only the decoder’s masked self-attention.`],
      ['ex', 'A fully masked row', R`Left-padding plus a causal mask can leave a padding row with every score $-\infty$.`, [
        R`Softmax computes $e^{-\infty}/\sum e^{-\infty} = 0/0$.`,
        R`The result is NaN, which spreads to every value it touches.`,
        R`Fixes: ensure each row has at least one allowed key, or use a large finite negative number and discard those rows’ outputs ✓.`]],
      ['trap', R`Mixing up boolean mask conventions. PyTorch’s <code>F.scaled_dot_product_attention</code> uses <code>True</code> for positions that may be attended; <code>nn.MultiheadAttention</code>’s boolean <code>attn_mask</code> uses <code>True</code> for positions that may <b>not</b>. Check the documentation every time.`],
      ['ck', { k: 'choice', q: R`In cross-attention, where do the queries and the keys come from?`, o: [
        [R`Queries from the decoder; keys and values from the encoder’s output.`, true, R`The decoder asks; the encoded input answers.`],
        [R`All three from the decoder.`, false, R`That is decoder self-attention.`],
        [R`Queries from the encoder; keys from the decoder.`, false, R`Reversed.`]],
        hint: R`Who is asking, and who holds the source sentence?`, sol: R`Decoder queries, encoder keys and values.` }]
    ]},
    { id: 'l12', lv: 4, title: 'Never storing the grid: online softmax', goal: 'Run softmax one score at a time with a running maximum and sum.', b: [
      ['p', R`Fast attention kernels such as FlashAttention never store the full $T\times T$ grid. They process keys in tiles small enough for the GPU’s fast on-chip memory, keeping for each query a running maximum $m$, a running sum $\ell$ of exponentials, and a running output. When a new tile raises the maximum, the old sum and output are rescaled. The result is <b>exact</b> softmax attention with memory that grows only linearly in $T$; the pairwise compute remains.`],
      ['an', R`Keeping a running average of exam scores while marking: when a new top score arrives you rescale your running notes instead of re-reading every paper.`],
      ['rule', 'Online softmax update for a new score s', R`$$m' = \max(m, s),\qquad \ell' = \ell\,e^{m - m'} + e^{s - m'},$$ starting from $m = -\infty$, $\ell = 0$. At the end, weight $j$ is $e^{s_j - m}/\ell$.`],
      ['ex', 'Scores 1 then 3', R`Process them one at a time.`, [
        R`After 1: $m = 1$, $\ell = 0 + e^0 = 1$.`,
        R`After 3: $m' = 3$, $\ell' = 1\cdot e^{1 - 3} + e^0 = 1.1353$.`,
        R`Weights: $e^{-2}/1.1353 = 0.119$ and $1/1.1353 = 0.881$ ✓, the same as softmax of $[1, 3]$ computed in one go.`]],
      ['trap', R`Thinking FlashAttention approximates attention. It computes the same result (up to floating-point rounding); it saves memory traffic, not arithmetic.`],
      ['ck', { k: 'num', q: R`Process scores 0, then 2, with online softmax. What is the final $\ell$ (3 decimal places)?`, a: 1.135,
        hint: R`After 0: $m = 0$, $\ell = 1$. Then rescale by $e^{0 - 2}$ and add $e^0$.`,
        sol: R`$\ell = e^{-2} + 1 \approx 1.135$.`,
        miss: [[8.389, R`That is $e^0 + e^2$, the sum without subtracting the running maximum.`], [2, R`Rescale the old sum by $e^{m - m'} = e^{-2}$.`]] }]
    ]}
  ],
  practice: [
    [1, R`With the note’s $W_Q = W_K = I$ and $W_V = \mathrm{diag}(10, 20)$, compute $\mathbf q$, $\mathbf k$ and $\mathbf v$ for a token vector $[1, 1]$.`, R`Identity leaves it unchanged.`, R`$\mathbf q = \mathbf k = [1, 1]$, $\mathbf v = [10, 20]$.`],
    [1, R`How many entries does a causal mask allow for $T = 5$?`, R`Count the lower triangle including the diagonal.`, R`$1 + 2 + 3 + 4 + 5 = 15 = T(T + 1)/2$.`],
    [2, R`Compute reader B’s unmasked weights and output in the note’s example.`, R`B’s scaled scores are $[0, 0.707, 0.707]$.`, R`Weights $[0.198, 0.401, 0.401]$. Output $0.198[10, 0] + 0.401[0, 20] + 0.401[10, 20] \approx [5.99, 16.04]$.`],
    [2, R`Prove that after a causal mask with $-\infty$, each row’s weights still sum to 1.`, R`Blocked terms contribute $e^{-\infty} = 0$ to both numerator and denominator.`, R`For row $i$, $\sum_j W_{ij} = \sum_{j \le i}e^{S_{ij}}/\sum_{k \le i}e^{S_{ik}} = 1$.`],
    [2, R`A colleague passes the same boolean lower-triangular tensor to <code>F.scaled_dot_product_attention(attn_mask=...)</code> and to <code>nn.MultiheadAttention(attn_mask=...)</code>. What happens in each?`, R`The conventions are opposite.`, R`In <code>scaled_dot_product_attention</code>, <code>True</code> means "may attend", so the lower triangle is a correct causal mask. In <code>nn.MultiheadAttention</code>, <code>True</code> means "blocked", so the same tensor blocks the past and the diagonal and allows only the future: the opposite of causal. Invert it (<code>~mask</code>) or use the float form.`],
    [3, R`Prove that with a causal mask, the output at position $t$ depends only on $\mathbf x_1, \dots, \mathbf x_t$.`, R`Look at which keys and values row $t$ uses.`, R`Row $t$’s query depends on $\mathbf x_t$. Its weights use scores with keys $\mathbf k_j$, $j \le t$ (others are $-\infty$ and get weight 0), and its output sums $W_{tj}\mathbf v_j$ over $j \le t$. Every $\mathbf k_j$ and $\mathbf v_j$ depends only on $\mathbf x_j$. So nothing after $t$ enters.`],
    [3, R`Prove that unmasked self-attention is permutation-equivariant: $f(PX) = Pf(X)$.`, R`$Q, K, V$ all become $P$ times the old ones; use $P^\top P = I$ and that softmax acts row by row.`, R`$Q' = PQ$, $K' = PK$, $V' = PV$. Scores $Q'K'^\top = PQK^\top P^\top$: rows and columns permuted the same way. Row-wise softmax commutes with that: $\mathrm{softmax}(PSP^\top) = P\,\mathrm{softmax}(S)P^\top$. Then $P\,\mathrm{softmax}(S)P^\top PV = P\,\mathrm{softmax}(S)V$.`],
    [3, R`Batch 8, 12 heads, $T = 4096$, scores stored in fp16. How much memory do the score grids of one layer take?`, R`$8 \times 12 \times 4096^2 \times 2$ bytes.`, R`$3{,}221{,}225{,}472$ bytes $= 3$ GiB, for one layer, which is why long-context training uses fused kernels that never materialise the grid.`],
    [4, R`Prove the online softmax invariant: after processing scores $s_1, \dots, s_n$, $m = \max_j s_j$ and $\ell = \sum_j e^{s_j - m}$.`, R`Induction on $n$, using the update rule.`, R`True after one score: $m = s_1$, $\ell = 1$. Suppose it holds after $n$ scores. Then $m' = \max(m, s_{n+1})$ is the new maximum, and $\ell e^{m - m'} + e^{s_{n+1} - m'} = \sum_{j \le n}e^{s_j - m'} + e^{s_{n+1} - m'}$. The running output is rescaled the same way, so the final result equals ordinary softmax.`],
    [4, R`Explain how left-padding a batch for a causal model can produce NaNs, and give two fixes.`, R`Consider a padding position at the very start of a row whose keys are all padding.`, R`With left-padding, the first real token’s row is fine, but a padding position’s row may have every key blocked (by causality and the padding mask together), giving softmax of all $-\infty$, i.e. $0/0 = $ NaN. NaNs then poison any sum they enter, including the loss if not excluded. Fixes: let padding rows attend to themselves (or any one position) and ignore their outputs in the loss; or use a large finite negative mask value so the row becomes uniform instead of NaN; or use right-padding where every real row has at least itself.`]
  ]
});
}
