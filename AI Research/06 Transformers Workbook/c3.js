{
COURSE.push({
  id: 'c3', num: '3', title: 'Multi-head attention and positions', blurb: 'Why models run many attention heads at once and how their shapes and parameters work, then how a transformer learns word order: learned positions, sinusoids, rotary embeddings (RoPE) with a proof, ALiBi, and the grouped-query attention used by modern models.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Why more than one head', goal: 'Explain what several attention heads add over one.', b: [
      ['p', R`One attention step produces one blend per position. But a position may need several kinds of information at once: the previous word, the subject of the sentence, a matching bracket. <b>Multi-head attention</b> runs several attention steps, called <b>heads</b>, side by side, each with its own projections, so each can learn to look for something different. Their outputs are joined and mixed.`],
      ['an', R`Several reporters covering the same event, one on the politics, one on the money, one on the crowd. The editor stitches their stories into one article.`],
      ['rule', 'Heads', R`Head $h$: $\mathrm{head}_h = \mathrm{Attention}(XW_Q^{(h)}, XW_K^{(h)}, XW_V^{(h)})$. Output: $\mathrm{concat}(\mathrm{head}_1, \dots, \mathrm{head}_H)\,W_O$.`],
      ['ex', 'What one head cannot do', R`A position wants mostly the previous token and also the first token of the sentence.`, [
        R`One head gives one set of weights, so it must split its attention between the two.`,
        R`Two heads can each give nearly all their weight to one target.`,
        R`Joining them keeps both pieces of information sharp ✓.`]],
      ['trap', R`Assuming each head has a neat human-readable job. Some do; many are mixed or redundant. Specialisation is learned, not designed.`],
      ['ck', { k: 'choice', q: R`What is the main benefit of several heads over one head of the same total size?`, o: [
        [R`Each position can gather several differently weighted blends at once.`, true, R`One head has one weight distribution per position; many heads have many.`],
        [R`Fewer parameters.`, false, R`The parameter count is the same (lesson 3).`],
        [R`No need for softmax.`, false, R`Every head uses softmax.`]],
        hint: R`How many weight distributions per position?`, sol: R`One per head.` }]
    ]},
    { id: 'l2', lv: 2, title: 'Splitting the width into heads', goal: 'Compute the head size and follow the reshapes that create heads.', b: [
      ['p', R`In practice the model computes full-width $Q$, $K$, $V$ of size $d$ and then <b>splits</b> the last axis into $H$ heads of size $d_h = d/H$. Reshape $(B, T, d) \to (B, T, H, d_h)$, then swap axes to $(B, H, T, d_h)$ so each head is a separate batch of attention.`],
      ['an', R`Cutting a wide roll of paper into $H$ narrow strips, then stacking the strips so each can go through the press separately.`],
      ['rule', 'Shapes', R`$d_h = d/H$. Scores: $(B, H, T, T)$. Output per head: $(B, H, T, d_h)$, reshaped back to $(B, T, d)$. The scale factor uses $\sqrt{d_h}$.`],
      ['ex', 'GPT-2 small', R`$d = 768$, $H = 12$.`, [
        R`$d_h = 768/12 = 64$.`,
        R`Each head scales its scores by $\sqrt{64} = 8$.`,
        R`$Q$ goes $(B, T, 768) \to (B, T, 12, 64) \to (B, 12, T, 64)$ ✓.`]],
      ['trap', R`Reshaping to $(B, H, T, d_h)$ directly with <code>view</code>, skipping the transpose. The numbers land in the wrong places: tokens and heads get mixed up, silently.`],
      ['ck', { k: 'num', q: R`A model has $d = 512$ and $H = 8$ heads. What is the head size $d_h$?`, a: 64,
        hint: R`$512/8$.`,
        sol: R`$d_h = 64$.`,
        miss: [[4096, R`Divide the width by the number of heads.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Concatenate and project', goal: 'Count the parameters of a multi-head attention layer.', b: [
      ['p', R`After attention, the heads’ outputs are joined back into one width-$d$ vector per position and multiplied by an output matrix $W_O$ ($d\times d$), which mixes information across heads. The three input projections are also $d\times d$ each, however many heads there are.`],
      ['an', R`The editor’s desk ($W_O$): it receives all the reporters’ notes side by side and writes one combined story.`],
      ['rule', 'Parameters', R`$W_Q, W_K, W_V, W_O$: four $d\times d$ matrices, so $4d^2$ weights (plus $4d$ if they have biases). Independent of $H$.`],
      ['ex', 'GPT-2 small, one layer', R`$d = 768$, with biases.`, [
        R`Weights: $4 \times 768^2 = 2{,}359{,}296$.`,
        R`Biases: $4 \times 768 = 3072$.`,
        R`Your note 06.03’s tiny model fuses $W_Q, W_K, W_V$ into one <code>nn.Linear(width, 3 * width, bias=False)</code>: $12 \times 36 = 432$ weights ✓.`]],
      ['trap', R`Thinking more heads means more parameters. Twelve heads of size 64 use exactly the weights of one head of size 768.`],
      ['ck', { k: 'num', q: R`How many weights (no biases) does multi-head attention have with $d = 512$?`, a: 1048576,
        hint: R`$4 \times 512^2$.`,
        sol: R`$4 \times 262{,}144 = 1{,}048{,}576$.`,
        miss: [[786432, R`Count $W_O$ as well: four matrices, not three.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Positions: telling the model the order', goal: 'Add learned position embeddings to token embeddings.', b: [
      ['p', R`Chapter 2 showed attention cannot see order. The simplest fix, used in GPT-2 and in your note 06.03, is a <b>learned position embedding</b>: a table with one trainable vector per position, added to the token’s vector before the first block. Its limit: a model with a 1024-row table has nothing for position 1025.`],
      ['an', R`Seat numbers stuck on the fridge magnets: now the bag of words also records where each one sat.`],
      ['rule', 'Learned positions', R`$$\mathbf x_t = E_{\text{token}}[\text{id}_t] + E_{\text{pos}}[t],$$ with $E_{\text{pos}}$ of shape $(\text{context}, d)$, trained like any other weights.`],
      ['ex', 'Your note’s tiny GPT', R`<code>self.position = nn.Embedding(context, width)</code> with context 5, width 12.`, [
        R`60 position parameters.`,
        R`<code>positions = torch.arange(length)</code>, then <code>x = self.token(ids) + self.position(positions)</code>.`,
        R`Position 5 or more would raise an index error, which is why generation crops to the last 5 tokens ✓.`]],
      ['trap', R`Concatenating positions instead of adding them. Adding is standard and keeps the width; the model learns to use different directions for "what" and "where".`],
      ['ck', { k: 'choice', q: R`A model with learned positions has context 1024. What happens at position 1500?`, o: [
        [R`There is no learned vector for it; the model cannot run there without cropping or changes.`, true, R`The table has 1024 rows.`],
        [R`It reuses position 1500 mod 1024 automatically.`, false, R`Nothing wraps around automatically.`],
        [R`It works the same as position 1023.`, false, R`Only if you deliberately clamp the index, and the order information would be wrong.`]],
        hint: R`How many rows does the table have?`, sol: R`1024 rows only.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Sinusoidal positions', goal: 'Compute a sinusoidal position encoding entry.', b: [
      ['p', R`The original Transformer used fixed (not learned) <b>sinusoidal</b> positions. Pairs of dimensions hold a sine and cosine of the position at different speeds, from fast to very slow. Together they act like the hands of many clocks, so every position gets a unique pattern, and shifting by $k$ positions is a fixed rotation of each pair.`],
      ['an', R`A clock with second, minute, hour and day hands. Reading all the hands pins the moment down exactly, and "ten minutes later" is the same turn of the hands at any time of day.`],
      ['rule', 'Sinusoidal encoding', R`$$PE(p, 2i) = \sin\!\left(\frac{p}{10000^{2i/d}}\right),\qquad PE(p, 2i + 1) = \cos\!\left(\frac{p}{10000^{2i/d}}\right).$$`],
      ['ex', 'The first pair', R`Dimension pair $i = 0$ has speed $10000^0 = 1$.`, [
        R`Position 0: $(\sin 0, \cos 0) = (0, 1)$.`,
        R`Position 1: $(\sin 1, \cos 1) = (0.841, 0.540)$.`,
        R`Later pairs turn more slowly, so far-apart positions still differ there ✓.`]],
      ['trap', R`Expecting sinusoids to let a model generalise to any length. They are defined at every position, but models trained on short sequences still often fail on much longer ones.`],
      ['ck', { k: 'num', q: R`What is $PE(2, 0)$, the first dimension at position 2 (3 decimal places)?`, a: 0.909,
        hint: R`$\sin(2/10000^0)$.`,
        sol: R`$\sin 2 \approx 0.909$.`,
        miss: [[-0.416, R`That is $\cos 2$, the second dimension.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Rotary position embeddings (RoPE)', goal: 'Rotate queries and keys by their positions and see the score depend on the offset.', b: [
      ['p', R`<b>RoPE</b>, used in Llama and most current models, does not add anything to the token vector. Instead it <b>rotates</b> each query and key, pair of dimensions by pair, by an angle proportional to its position. A query at position $m$ is turned by $m\theta$, a key at $n$ by $n\theta$. Their dot product then depends only on the offset $m - n$, which is what attention usually needs.`],
      ['an', R`Two dancers who each turn by a fixed amount per beat. However long the song has been playing, the angle between them depends only on how many beats apart they started.`],
      ['rule', 'RoPE in one pair of dimensions', R`$$\mathbf q_m = R(m\theta)\,\mathbf q,\quad \mathbf k_n = R(n\theta)\,\mathbf k,\quad R(\alpha) = \begin{bmatrix} \cos\alpha & -\sin\alpha \\ \sin\alpha & \cos\alpha \end{bmatrix}.$$ Pair $i$ of a head of size $d_h$ uses $\theta_i = 10000^{-2i/d_h}$.`],
      ['viz', 'rope', 'Click the presets m 2, n 0 then m 5, n 3 then m 11, n 9: the offset is 2 each time and the score is identical. Then try m 0, n 2.', { m: 2, n: 0, theta: 0.5 }],
      ['ex', 'Angles', R`$\theta = 0.5$ rad per position. Query at 7, key at 3.`, [
        R`Query turned by $3.5$ rad, key by $1.5$ rad.`,
        R`The angle between them changes by $3.5 - 1.5 = 2$ rad, the same as for positions 102 and 98.`,
        R`So the score is a function of the offset $4$ ✓.`]],
      ['trap', R`Applying RoPE to the values. Only queries and keys are rotated; values carry content and are mixed as usual.`],
      ['ck', { k: 'num', q: R`With $\theta = 0.5$ rad, by how many radians does the relative rotation between a query at position 7 and a key at position 3 differ from zero?`, a: 2,
        hint: R`$(7 - 3) \times 0.5$.`,
        sol: R`$4 \times 0.5 = 2$ rad.`,
        miss: [[5, R`That is $(7 + 3) \times 0.5$; RoPE depends on the difference.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Proof: RoPE scores depend only on the offset', goal: 'Prove that rotating by mθ and nθ gives a dot product depending on m − n.', b: [
      ['p', R`Two facts about rotation matrices do all the work: the transpose of a rotation is the rotation the other way, and rotations add their angles.`],
      ['an', R`Turning 30° right then 50° left is the same as turning 20° left, wherever you started facing.`],
      ['rule', 'Rotation facts', R`$R(\alpha)^\top = R(-\alpha)$ and $R(\alpha)R(\beta) = R(\alpha + \beta)$.`],
      ['ex', 'The proof', R`Score between a query at $m$ and a key at $n$.`, [
        R`$(R(m\theta)\mathbf q)\cdot(R(n\theta)\mathbf k) = \mathbf q^\top R(m\theta)^\top R(n\theta)\,\mathbf k$.`,
        R`$= \mathbf q^\top R(-m\theta)R(n\theta)\,\mathbf k = \mathbf q^\top R((n - m)\theta)\,\mathbf k$.`,
        R`This depends on $m$ and $n$ only through $n - m$ ✓. In $d_h$ dimensions the same holds pair by pair, since the full rotation is block diagonal.`]],
      ['trap', R`Concluding RoPE has no absolute position at all. The score is relative, but the causal mask and the content still let a model infer roughly where it is.`],
      ['ck', { k: 'choice', q: R`Rotations also preserve length. What does that imply about RoPE?`, o: [
        [R`It changes the directions of queries and keys but never their lengths.`, true, R`$\|R\mathbf q\| = \|\mathbf q\|$.`],
        [R`It makes all scores equal.`, false, R`Directions still differ.`],
        [R`It doubles the head size.`, false, R`Shapes are unchanged.`]],
        hint: R`What does a rotation do to length?`, sol: R`Lengths are kept.` }]
    ]},
    { id: 'l8', lv: 3, title: 'ALiBi: a distance penalty', goal: 'Compute an ALiBi bias and explain its recency preference.', b: [
      ['p', R`<b>ALiBi</b> (attention with linear biases) adds no position vectors at all. It subtracts a penalty proportional to distance from each score: $-m\cdot(i - j)$ for a reader at $i$ and source at $j$. Each head has its own slope $m$, from steep (very local) to shallow (long range). It was designed so models could run on longer sequences than they were trained on.`],
      ['an', R`A shop whose price rises with delivery distance: nearby goods are cheap to fetch, far ones cost more, and each customer (head) has their own tolerance for distance.`],
      ['rule', 'ALiBi', R`$$\text{score}_{ij} = \frac{\mathbf q_i\cdot\mathbf k_j}{\sqrt{d_h}} - m\,(i - j),\qquad j \le i.$$ With 8 heads the slopes are $\tfrac12, \tfrac14, \dots, \tfrac1{256}$.`],
      ['ex', 'A distance of 4', R`Slope $m = 0.5$.`, [
        R`Penalty: $-0.5 \times 4 = -2$.`,
        R`Effect after softmax: that source’s weight is multiplied by $e^{-2} \approx 0.135$ before renormalising.`,
        R`A head with slope $\tfrac1{256}$ would barely notice the distance ✓.`]],
      ['trap', R`Thinking ALiBi forbids long-range attention. It only biases against it; a strong content match can still win.`],
      ['ck', { k: 'num', q: R`ALiBi slope $0.25$, reader at position 10, source at position 2. What bias is added to the score?`, a: -2,
        hint: R`$-m(i - j)$.`,
        sol: R`$-0.25 \times 8 = -2$.`,
        miss: [[2, R`The bias is a penalty: negative.`], [-3, R`Distance is $10 - 2 = 8$, not 12.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Multi-query and grouped-query attention', goal: 'Compute how much sharing keys and values across heads saves.', b: [
      ['p', R`During generation a model stores every past key and value (the KV cache, chapter 6), and that memory grows with the number of heads. <b>Multi-query attention</b> (MQA) gives all query heads one shared key head and value head. <b>Grouped-query attention</b> (GQA) is in between: query heads are split into groups, each sharing one key/value head. Quality stays close to full multi-head attention while the cache shrinks.`],
      ['an', R`Instead of every student owning the full set of textbooks, each study group shares one set.`],
      ['rule', 'Cache size', R`KV cache $\propto$ number of key/value heads. Full MHA: $H$. GQA: $G$ groups. MQA: 1. Saving factor: $H/G$.`],
      ['ex', 'Llama 2 70B', R`64 query heads, 8 key/value heads.`, [
        R`Each key/value head serves $64/8 = 8$ query heads.`,
        R`The cache is $8$ times smaller than with 64 key/value heads.`,
        R`The query projection keeps its full size; only $W_K$ and $W_V$ shrink ✓.`]],
      ['trap', R`Thinking GQA reduces the number of attention patterns. Every query head still computes its own weights; only keys and values are shared.`],
      ['ck', { k: 'num', q: R`32 query heads share 8 key/value heads. By what factor is the KV cache smaller than full multi-head attention?`, a: 4,
        hint: R`$32/8$.`,
        sol: R`$4$.`,
        miss: [[8, R`That is the number of groups. The factor is query heads per key/value head.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Shapes end to end, with einsum', goal: 'Follow every tensor shape through multi-head attention and write the core in einsum.', b: [
      ['p', R`Writing out every shape is the most reliable way to implement attention correctly. <b>einsum</b> notation names each axis with a letter; letters that appear in the inputs but not in the output are summed over. It makes the head and batch axes explicit and catches transposition mistakes.`],
      ['an', R`A wiring diagram with every cable labelled at both ends: you can check each connection by reading the labels.`],
      ['rule', 'Shapes and einsum', R`<pre class="code"><code>x:       (B, T, d)
q, k, v: (B, T, d) -> (B, T, H, dh) -> (B, H, T, dh)
scores = einsum('bhqd,bhkd->bhqk', q, k) / dh**0.5   # (B, H, T, T)
weights = softmax(scores + mask, dim=-1)
out = einsum('bhqk,bhkd->bhqd', weights, v)        # (B, H, T, dh)
out -> (B, T, H, dh) -> (B, T, d) -> @ W_O</code></pre>`],
      ['ex', 'Read the first einsum', R`<code>'bhqd,bhkd->bhqk'</code>.`, [
        R`$b, h$ appear everywhere: batch and head are kept.`,
        R`$q$ indexes queries, $k$ keys; both survive.`,
        R`$d$ appears in the inputs but not the output, so it is summed: a dot product over the head dimension ✓.`]],
      ['trap', R`Merging heads back with <code>out.view(B, T, d)</code> straight from $(B, H, T, d_h)$. You must transpose to $(B, T, H, d_h)$ first, and call <code>.contiguous()</code> before <code>view</code>.`],
      ['ck', { k: 'vec', q: R`Batch 2, 4 heads, sequence length 10, head size 16. What is the shape of the score tensor?`, a: [2, 4, 10, 10], l: ['B', 'H', 'queries', 'keys'],
        hint: R`$(B, H, T, T)$.`,
        sol: R`$(2, 4, 10, 10)$.`,
        miss: [[[2, 4, 10, 16], R`That is the shape of q (or the output). Scores are query by key.`]] }]
    ]}
  ],
  practice: [
    [1, R`Find the head size for $d = 768, H = 12$ and for $d = 4096, H = 32$.`, R`$d/H$.`, R`$64$ and $128$.`],
    [1, R`How many weights (no biases) in multi-head attention with $d = 1024$?`, R`$4d^2$.`, R`$4{,}194{,}304$.`],
    [2, R`Trace the shapes for $B = 2$, $T = 5$, $d = 12$, $H = 3$ from $Q$ to the scores.`, R`$d_h = 4$.`, R`$Q$: $(2, 5, 12) \to (2, 5, 3, 4) \to (2, 3, 5, 4)$. Scores: $(2, 3, 5, 5)$.`],
    [2, R`Show that $H$ heads of size $d/H$ use the same projection weights as one head of size $d$.`, R`Count the columns of $W_Q$.`, R`Each head needs a $d\times(d/H)$ block; $H$ blocks side by side make one $d\times d$ matrix. Same for $W_K$ and $W_V$, and $W_O$ is $d\times d$ either way.`],
    [2, R`Show that for the sinusoidal pair at speed $\omega$, $(\sin\omega(p + k), \cos\omega(p + k))$ is a fixed rotation of $(\sin\omega p, \cos\omega p)$ that depends only on $k$.`, R`Use the angle-addition formulas.`, R`$\sin\omega(p + k) = \sin\omega p\cos\omega k + \cos\omega p\sin\omega k$ and $\cos\omega(p + k) = \cos\omega p\cos\omega k - \sin\omega p\sin\omega k$. That is a $2\times2$ matrix in $\omega k$ times the old pair, independent of $p$.`],
    [3, R`Prove that RoPE leaves the lengths of queries and keys unchanged.`, R`$R^\top R = I$.`, R`$\|R\mathbf q\|^2 = \mathbf q^\top R^\top R\mathbf q = \mathbf q^\top\mathbf q$. RoPE changes only directions, so it does not interfere with the scale set by $1/\sqrt{d_h}$.`],
    [3, R`For a head of size $d_h = 128$, find RoPE’s fastest and slowest frequencies and the number of positions for one full turn of each.`, R`$\theta_i = 10000^{-2i/d_h}$ for $i = 0, \dots, 63$.`, R`Fastest $\theta_0 = 1$ rad/position: one turn every $2\pi \approx 6.3$ positions. Slowest $\theta_{63} = 10000^{-126/128} \approx 1.15\times10^{-4}$: one turn about every $54{,}400$ positions. The slow pairs carry long-range position information.`],
    [3, R`Llama 2 70B has 80 layers, 8 key/value heads of size 128, fp16. Compute its KV cache per token, and what it would be with 64 key/value heads.`, R`Per token: 2 (K and V) × layers × KV heads × head size × bytes.`, R`$2 \times 80 \times 8 \times 128 \times 2 = 327{,}680$ bytes $= 320$ KiB. With 64 heads: $8\times$ more, $2.5$ MiB per token, or 10 GiB for a 4096-token context.`],
    [4, R`Prove $R(\alpha)^\top R(\beta) = R(\beta - \alpha)$ and use it to state RoPE’s relative property for a $d_h$-dimensional head.`, R`Write $R(\alpha)^\top = R(-\alpha)$ and multiply the matrices with angle-addition formulas.`, R`$R(-\alpha)R(\beta)$ has entries $\cos(-\alpha)\cos\beta - \sin(-\alpha)\sin\beta = \cos(\beta - \alpha)$ and so on, giving $R(\beta - \alpha)$. With block-diagonal $\mathcal R_m = \mathrm{diag}(R(m\theta_0), \dots, R(m\theta_{d_h/2 - 1}))$: $(\mathcal R_m\mathbf q)^\top(\mathcal R_n\mathbf k) = \mathbf q^\top\mathcal R_{n - m}\mathbf k$, a function of $n - m$ only.`],
    [4, R`Show that ALiBi multiplies each unnormalised weight by $e^{-m(i - j)}$, and find the relative weight of a source 4 positions back versus the current position when both have equal content scores, for $m = 0.5$.`, R`$e^{s - m(i - j)} = e^s e^{-m(i - j)}$.`, R`Softmax exponentiates the biased score, so the bias becomes a multiplicative factor $e^{-m(i - j)}$ before renormalising: an exponential recency prior. Relative weight: $e^{-0.5 \times 4} = e^{-2} \approx 0.135$.`]
  ]
});
}
