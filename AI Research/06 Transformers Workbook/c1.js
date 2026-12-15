{
COURSE.push({
  id: 'c1', num: '1', title: 'Attention as a soft lookup', blurb: 'The one operation at the heart of every transformer: compare a query with keys, turn the scores into weights with softmax, and mix the values. Includes the √d scale, the matrix form, masks, and what attention weights do and do not tell you.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Mixing information by relevance', goal: 'Describe attention as a weighted average whose weights depend on what is being looked for.', b: [
      ['p', R`<b>Attention</b> lets a model build a new vector by mixing information from several places. How much it takes from each place depends on what it is looking for right now. The result is a <b>weighted average</b>: weights that are never negative and add up to 1.`],
      ['an', R`Asking a room of experts a question. You listen to everyone, but you give more weight to the people whose expertise matches your question, then you blend what they say.`],
      ['rule', 'The shape of every attention step', R`$$\text{output} = \sum_i w_i\,\mathbf v_i,\qquad w_i \ge 0,\quad \sum_i w_i = 1,$$ where the weights $w_i$ are computed from how well each source matches the current request.`],
      ['ex', 'A blend, not a choice', R`Two sources carry vectors $[10, 0]$ and $[0, 20]$. Suppose the weights are $0.7$ and $0.3$.`, [
        R`$0.7 \times [10, 0] = [7, 0]$.`,
        R`$0.3 \times [0, 20] = [0, 6]$.`,
        R`Output $[7, 6]$: some of each source, mostly the first ✓.`]],
      ['trap', R`Thinking attention picks one source. It almost always blends; picking exactly one happens only in the limit of extremely confident weights.`],
      ['ck', { k: 'vec', q: R`Sources carry $[4, 0]$ and $[0, 8]$, with weights $0.25$ and $0.75$. What is the output?`, a: [1, 6], l: ['entry 1', 'entry 2'],
        hint: R`Scale each vector by its weight and add.`,
        sol: R`$[1, 0] + [0, 6] = [1, 6]$.`,
        miss: [[[3, 2], R`You swapped the weights.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Queries, keys and values', goal: 'Name the job of the query, the keys and the values.', b: [
      ['p', R`Each source has two vectors. Its <b>key</b> is used to decide how much to take from it. Its <b>value</b> is what actually gets taken. The <b>query</b> describes what we are looking for. Queries and keys decide the weights; values supply the content.`],
      ['an', R`A library. The query is your request ("books about rivers"), each book’s key is its catalogue card, and its value is the book’s contents. You match your request against the cards, then read the books.`],
      ['rule', 'Roles', R`Query $\mathbf q$: what am I looking for? Key $\mathbf k_i$: what do I offer, for matching? Value $\mathbf v_i$: what do I hand over if chosen?`],
      ['ex', 'Your note 06.01', R`Source A: key $[1, 0]$, value $[10, 0]$. Source B: key $[0, 1]$, value $[0, 20]$. Query $[1, 0]$.`, [
        R`The query is compared with keys only.`,
        R`A’s key matches the query better, so A will get more weight.`,
        R`The values $[10, 0]$ and $[0, 20]$ are then mixed with those weights ✓. These numbers are chosen to show the arithmetic; they are not meanings learned by a trained model.`]],
      ['trap', R`Comparing the query with the values. Values never enter the scores; you could make a value enormous and the weights would not change.`],
      ['ck', { k: 'choice', q: R`Which vectors decide how much weight each source gets?`, o: [
        [R`The query and the keys.`, true, R`Scores come from comparing the query with each key.`],
        [R`The query and the values.`, false, R`Values are mixed, not compared.`],
        [R`The keys and the values.`, false, R`The query must be involved: different queries give different weights.`]],
        hint: R`Catalogue cards versus book contents.`, sol: R`Query with keys.` }]
    ]},
    { id: 'l3', lv: 1, title: 'Scores from dot products', goal: 'Compute attention scores as dot products of the query with each key.', b: [
      ['p', R`The standard way to compare a query with a key is the <b>dot product</b>: multiply matching entries and add. Vectors pointing the same way give a large positive score; perpendicular ones give 0; opposite ones give a negative score.`],
      ['an', R`Two people pointing torches: the more their beams line up, the brighter the spot where they overlap.`],
      ['rule', 'Score', R`$$s_i = \mathbf q\cdot\mathbf k_i = \sum_j q_j\,k_{ij}.$$`],
      ['ex', 'Your note’s scores', R`Query $[1, 0]$; keys $[1, 0]$ and $[0, 1]$.`, [
        R`A: $1(1) + 0(0) = 1$.`,
        R`B: $1(0) + 0(1) = 0$.`,
        R`Scores $[1, 0]$: A matches better ✓.`]],
      ['trap', R`Reading a dot product of 0 as "no information". It means the query and key are unrelated directions, so that source gets a lower (but not zero) weight after softmax.`],
      ['ck', { k: 'num', q: R`Query $[2, 1]$, key $[1, 3]$. What is the score?`, a: 5,
        hint: R`$2 \times 1 + 1 \times 3$.`,
        sol: R`$2 + 3 = 5$.`,
        miss: [[7, R`Multiply matching entries: first with first, second with second.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Softmax turns scores into weights', goal: 'Convert attention scores into weights with softmax.', b: [
      ['p', R`Scores can be any real numbers. <b>Softmax</b> turns them into weights that are positive and add up to 1: exponentiate each score, then divide by the total. Larger scores get larger weights, and only the <b>differences</b> between scores matter.`],
      ['an', R`Each source buys lottery tickets: a source with score $s$ gets $e^s$ tickets, and its weight is its share of all tickets sold.`],
      ['rule', 'Softmax', R`$$w_i = \frac{e^{s_i}}{\sum_j e^{s_j}}.$$ In code, subtract the largest score first; this avoids overflow and does not change the weights.`],
      ['ex', 'Scores [1, 0], without any scaling', R`Compute the weights.`, [
        R`$e^1 = 2.718$, $e^0 = 1$, total $3.718$.`,
        R`$w_A = 2.718/3.718 = 0.731$.`,
        R`$w_B = 0.269$ ✓.`]],
      ['trap', R`Thinking a score of 0 gets weight 0. After softmax, B with score 0 still gets 27% here. Only a score of $-\infty$ gives weight exactly 0.`],
      ['ck', { k: 'num', q: R`Scores $[2, 0]$, no scaling. What weight does the first source get (3 decimal places)?`, a: 0.881,
        hint: R`$e^2/(e^2 + 1)$.`,
        sol: R`$7.389/8.389 = 0.881$.`,
        miss: [[1, R`Softmax never gives weight 1 to one of two finite scores.`], [0.731, R`That is for scores $[1, 0]$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Scale by √d before softmax', goal: 'Apply scaled dot-product attention’s 1/√d factor.', b: [
      ['p', R`<b>Scaled dot-product attention</b> divides every score by $\sqrt{d_k}$, the square root of the key length, before softmax. Without it, longer vectors produce larger dot products, softmax becomes nearly one-hot, and gradients through it become tiny.`],
      ['an', R`Adjusting a microphone’s gain for the size of the hall: a bigger hall (longer vectors) produces louder raw signals, so you turn the gain down to keep the recording in range.`],
      ['rule', 'Scaled weights', R`$$w_i = \operatorname{softmax}_i\!\left(\frac{\mathbf q\cdot\mathbf k_i}{\sqrt{d_k}}\right).$$ The scale keeps typical scores at a manageable size; it does not force scores into a fixed range.`],
      ['viz', 'attn', 'Start at t = 1 (query [1, 0]). Toggle the √d scaling off and on: the weights move between 0.731 and 0.670. Then raise the query size and watch the weights sharpen.', { t: 1, s: 1 }],
      ['ex', 'Your note’s numbers', R`Keys have $d_k = 2$ entries, so divide by $\sqrt2$.`, [
        R`Scores $[1, 0]/\sqrt2 = [0.707, 0]$.`,
        R`$w_A = e^{0.707}/(e^{0.707} + e^0) = 2.028/3.028 \approx 0.670$.`,
        R`$w_B \approx 0.330$ ✓ (the note prints $[0.67, 0.33]$).`]],
      ['trap', R`Dividing by $d_k$ instead of $\sqrt{d_k}$. The scale comes from the standard deviation of a dot product, which grows like $\sqrt{d_k}$ (lesson 9).`],
      ['ck', { k: 'num', q: R`Each head in a model has $d_k = 64$. By what number are the scores divided?`, a: 8,
        hint: R`$\sqrt{64}$.`,
        sol: R`$\sqrt{64} = 8$.`,
        miss: [[64, R`Divide by the square root of $d_k$, not $d_k$ itself.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'The weighted mixture of values', goal: 'Compute an attention output by weighting the values.', b: [
      ['p', R`With the weights in hand, multiply each value by its weight and add. The output is a new vector of the values’ size. It is a <b>blend</b>: here A’s information dominates, but some of B’s survives.`],
      ['an', R`Mixing paint: 67% of one tin, 33% of another. The colour you get is neither tin, but closer to the first.`],
      ['rule', 'Output', R`$$\mathbf o = \sum_i w_i\,\mathbf v_i.$$ Because the weights are nonnegative and sum to 1, every entry of $\mathbf o$ lies between the smallest and largest values of that entry.`],
      ['ex', 'Your note’s output', R`Weights $[0.670, 0.330]$, values $[10, 0]$ and $[0, 20]$.`, [
        R`$0.670 \times [10, 0] = [6.70, 0]$.`,
        R`$0.330 \times [0, 20] = [0, 6.60]$.`,
        R`$\mathbf o \approx [6.70, 6.60]$ ✓ (the note prints $[6.698, 6.605]$).`]],
      ['trap', R`Expecting equal weights to give equal output entries. With query $[0.5, 0.5]$ both scores are equal, so the weights are $[0.5, 0.5]$, but the output is $[5, 10]$ because the values differ in size.`],
      ['ck', { k: 'vec', q: R`Query $[0.5, 0.5]$ with the note’s keys and values. What is the output?`, a: [5, 10], l: ['entry 1', 'entry 2'],
        hint: R`Both keys get the same score, so the weights are equal.`,
        sol: R`$0.5[10, 0] + 0.5[0, 20] = [5, 10]$.`,
        miss: [[[7.5, 7.5], R`Equal weights, not equal outputs: each value keeps its own entries.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Changing a value changes the output, not the weights', goal: 'Predict which part of attention changes when only a value changes.', b: [
      ['p', R`Because values never enter the scores, changing a value leaves every weight exactly as it was. Only the output changes. Changing a key or the query is what changes the weights.`],
      ['an', R`Swapping the contents of a library book without touching its catalogue card: the same people will still be sent to it, but they will read something different.`],
      ['rule', 'What depends on what', R`Weights depend on $\mathbf q$ and the keys. The output depends on the weights and the values.`],
      ['ex', 'Your note’s question', R`Change only B’s value from $[0, 20]$ to $[0, 40]$.`, [
        R`Weights: still $[0.670, 0.330]$, so the first printed line is unchanged.`,
        R`Output: $0.670[10, 0] + 0.330[0, 40] = [6.70, 13.21]$.`,
        R`Only the second line changes ✓.`]],
      ['trap', R`Reading a large output entry as evidence of a large weight. Here B’s weight is only 0.33, yet it produces the larger output entry, because its value is large.`],
      ['ck', { k: 'num', q: R`With B’s value changed to $[0, 40]$, what is the second entry of the output (2 decimal places)?`, a: 13.21,
        hint: R`$0.3302 \times 40$.`,
        sol: R`$0.3302 \times 40 \approx 13.21$.`,
        miss: [[6.6, R`That is the old output with value $[0, 20]$.`], [20, R`B’s weight is 0.330, not 0.5.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'The matrix form', goal: 'Write attention for many queries at once and predict every shape.', b: [
      ['p', R`With many queries, stack them as rows of $Q$, keys as rows of $K$, and values as rows of $V$. The product $QK^\top$ is a table of every query–key score. Softmax runs <b>along each row</b>, separately for each query. Multiplying by $V$ mixes the values for every query at once.`],
      ['an', R`A whole class handing in questions at once: one table records how well every question matches every catalogue card, and each student’s row becomes their personal reading mix.`],
      ['rule', 'Scaled dot-product attention (Vaswani et al., 2017)', R`$$\mathrm{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V.$$ Shapes: $Q$ $(n_q, d_k)$, $K$ $(n_k, d_k)$, $V$ $(n_k, d_v)$ → weights $(n_q, n_k)$ → output $(n_q, d_v)$.`],
      ['ex', 'Your note’s code', R`<code>scores = (q @ keys.T) / np.sqrt(keys.shape[1])</code>.`, [
        R`One query of length 2 against keys of shape $(2, 2)$: scores of shape $(2,)$.`,
        R`<code>weights = np.exp(scores - scores.max())</code>, then divided by their sum.`,
        R`<code>weights @ values</code>: $(2,)$ times $(2, 2)$ gives the output of length 2 ✓.`]],
      ['trap', R`Running softmax down the columns (over queries). Each query’s weights must sum to 1 over the keys, so softmax runs over the last axis of $QK^\top$.`],
      ['ck', { k: 'vec', q: R`$Q$ is $(4, 8)$, $K$ is $(6, 8)$, $V$ is $(6, 5)$. What is the shape of the attention output?`, a: [4, 5], l: ['rows', 'columns'],
        hint: R`One row per query, one column per value entry.`,
        sol: R`Weights $(4, 6)$, output $(4, 6)(6, 5) = (4, 5)$.`,
        miss: [[[4, 6], R`That is the weight matrix. Multiply by $V$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Why √d? The variance argument', goal: 'Show that unscaled dot products grow like √d and explain why that hurts softmax.', b: [
      ['p', R`Suppose query and key entries are independent with mean 0 and variance 1. Each product $q_jk_j$ then has variance 1, and the sum of $d$ of them has variance $d$, so its standard deviation is $\sqrt d$. With $d = 512$, typical scores would differ by about 22, and $e^{22}$ dwarfs everything: softmax is almost one-hot, and its gradient is almost zero. Dividing by $\sqrt d$ brings the standard deviation back to 1.`],
      ['an', R`Adding up more and more coin flips: the total wanders further from zero the more coins you add, roughly by the square root of their number.`],
      ['rule', 'Variance of a dot product', R`$$\mathrm{Var}(\mathbf q\cdot\mathbf k) = \sum_{j=1}^{d}\mathrm{Var}(q_jk_j) = d \quad\Rightarrow\quad \mathrm{Var}\!\left(\frac{\mathbf q\cdot\mathbf k}{\sqrt d}\right) = 1.$$ (Using $\mathrm{Var}(q_jk_j) = E[q_j^2]E[k_j^2] = 1$ for independent mean-zero entries.)`],
      ['ex', 'Two sizes', R`Compare $d = 4$ and $d = 1024$.`, [
        R`$d = 4$: standard deviation $2$.`,
        R`$d = 1024$: standard deviation $32$.`,
        R`After dividing by $\sqrt d$, both have standard deviation 1 ✓.`]],
      ['trap', R`Thinking the scale makes attention uniform. It only removes the dependence on $d$; learned queries and keys can still produce sharp weights when that is useful.`],
      ['ck', { k: 'num', q: R`Query and key entries are independent with mean 0 and variance 1, and $d = 256$. What is the standard deviation of the unscaled dot product?`, a: 16,
        hint: R`$\sqrt d$.`,
        sol: R`$\sqrt{256} = 16$.`,
        miss: [[256, R`That is the variance. Take the square root.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Masks forbid sources', goal: 'Use a mask to give chosen sources exactly zero weight.', b: [
      ['p', R`Sometimes a query must not read certain sources: padding positions that hold no real data, or, in a model predicting the next token, positions that lie in the future. A <b>mask</b> sets those scores to $-\infty$ before softmax. Their exponentials become 0, and the remaining weights still add to 1.`],
      ['an', R`Covering some answers on a sheet with tape before handing it to a student: they can only blend what they can see.`],
      ['rule', 'Masked attention', R`$$w = \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}} + M\right),\qquad M_{ij} = \begin{cases} 0 & \text{allowed} \\ -\infty & \text{blocked.}\end{cases}$$`],
      ['ex', 'Block B', R`Your note’s scores $[0.707, 0]$, but B is forbidden.`, [
        R`Masked scores: $[0.707, -\infty]$.`,
        R`$e^{-\infty} = 0$, so the weights are $[1, 0]$.`,
        R`Output $= [10, 0]$, pure A ✓.`]],
      ['trap', R`Setting a blocked score to 0 instead of $-\infty$. A score of 0 still receives weight after softmax, so information leaks through (chapter 2 shows the numbers).`],
      ['ck', { k: 'choice', q: R`Why is a mask applied to the scores before softmax, rather than to the weights after it?`, o: [
        [R`Setting scores to $-\infty$ gives those sources weight exactly 0 while the allowed weights still sum to 1.`, true, R`Softmax renormalises over what remains.`],
        [R`Softmax cannot process zeros.`, false, R`It processes zeros fine; that is exactly the problem with zero scores.`],
        [R`Masking after softmax is impossible.`, false, R`You can, but then you must renormalise by hand, which is what softmax already does.`]],
        hint: R`What do the remaining weights sum to?`, sol: R`$-\infty$ before softmax.` }]
    ]},
    { id: 'l11', lv: 4, title: 'What attention weights do and do not explain', goal: 'Judge when an attention weight says something about a model’s decision.', b: [
      ['p', R`An attention weight is a mixing coefficient inside one head of one layer. On its own it does not establish why the whole model made a decision. The contribution of a source also depends on the size of its value vector and on what later layers do with the result; residual connections let information bypass attention altogether. Seen as maths, attention is a <b>kernel smoother</b>: a weighted average whose weights come from a similarity function, $e^{\mathbf q\cdot\mathbf k/\sqrt d}$.`],
      ['an', R`Who you glanced at during a meeting versus who changed your mind. A glance is evidence of attention, not of influence.`],
      ['rule', 'Contribution versus weight', R`Source $i$ adds $w_i\mathbf v_i$ to the output. Its influence scales with $w_i\|\mathbf v_i\|$, and then passes through every later layer.`],
      ['ex', 'High weight, no influence', R`Two sources. A: weight $0.1$, value $[50, 0]$. B: weight $0.9$, value $[0, 0]$.`, [
        R`Output: $0.1[50, 0] + 0.9[0, 0] = [5, 0]$.`,
        R`The whole output comes from A, the source with the small weight.`,
        R`Reading the attention map alone would say B "mattered most" ✓, which is wrong.`]],
      ['trap', R`Presenting an attention heatmap as an explanation of a model’s output. Treat it as one clue, to be checked with interventions (for example, removing a source and measuring the change).`],
      ['ck', { k: 'choice', q: R`A head gives weight 0.9 to a source whose value vector is all zeros. What does that source contribute to the head’s output?`, o: [
        [R`Nothing: $0.9 \times \mathbf 0 = \mathbf 0$.`, true, R`High weight, zero contribution.`],
        [R`90% of the output.`, false, R`The weight multiplies a zero vector.`],
        [R`It cannot be determined without the query.`, false, R`The weight is already given; the contribution is $w\mathbf v$.`]],
        hint: R`Contribution is weight times value.`, sol: R`Zero.` }]
    ]}
  ],
  practice: [
    [1, R`Query $[1, 2]$, keys $[1, 0]$ and $[0, 1]$, no scaling. Find the scores and the weights.`, R`Dot products, then softmax.`, R`Scores $[1, 2]$. Weights $[e/(e + e^2), e^2/(e + e^2)] = [0.269, 0.731]$.`],
    [1, R`Values $[4, 0]$ and $[0, 8]$ with weights $[0.25, 0.75]$. Find the output.`, R`Weighted sum.`, R`$[1, 0] + [0, 6] = [1, 6]$.`],
    [2, R`Query $[1, 0]$; keys A $[1, 0]$, B $[0, 1]$, C $[1, 1]$; values $[10, 0]$, $[0, 20]$, $[10, 20]$; scaled by $\sqrt2$. Find the weights and the output.`, R`Scores $[1, 0, 1]/\sqrt2$.`, R`Weights $\approx [0.401, 0.198, 0.401]$. Output $\approx [0.401(10) + 0.401(10),\ 0.198(20) + 0.401(20)] = [8.02, 11.98]$. (This is row A of chapter 2’s unmasked example.)`],
    [2, R`Show that adding the same constant $c$ to every score leaves the attention weights unchanged.`, R`Factor $e^c$ out of every term.`, R`$\frac{e^{s_i + c}}{\sum_j e^{s_j + c}} = \frac{e^c e^{s_i}}{e^c\sum_j e^{s_j}} = \frac{e^{s_i}}{\sum_j e^{s_j}}$. This is also why subtracting the maximum score is safe.`],
    [2, R`Prove that every entry of an attention output lies between the smallest and largest values of that entry across the sources.`, R`Weights are nonnegative and sum to 1.`, R`Entry $m$ of the output is $\sum_i w_iv_{im}$, a convex combination. If $a \le v_{im} \le b$ for all $i$, then $a = \sum w_ia \le \sum w_iv_{im} \le \sum w_ib = b$.`],
    [3, R`Prove $\mathrm{Var}(\mathbf q\cdot\mathbf k) = d$ when all $2d$ entries are independent with mean 0 and variance 1.`, R`Variances of independent terms add; find $\mathrm{Var}(q_jk_j)$.`, R`$E[q_jk_j] = E[q_j]E[k_j] = 0$ and $E[(q_jk_j)^2] = E[q_j^2]E[k_j^2] = 1$, so $\mathrm{Var}(q_jk_j) = 1$. The products for different $j$ are independent, so the variance of the sum is $d$.`],
    [3, R`Show that the derivative of the attention output with respect to score $s_i$ is $w_i(\mathbf v_i - \mathbf o)$.`, R`Use $\partial w_j/\partial s_i = w_j(\delta_{ij} - w_i)$.`, R`$\partial\mathbf o/\partial s_i = \sum_j w_j(\delta_{ij} - w_i)\mathbf v_j = w_i\mathbf v_i - w_i\sum_j w_j\mathbf v_j = w_i(\mathbf v_i - \mathbf o)$. Raising a score pulls the output toward that source’s value, in proportion to its weight.`],
    [3, R`With your note’s keys and query $s\,[1, 0]$, find $w_A$ as a function of $s$, and its limits as $s \to 0$ and $s \to \infty$.`, R`Scores $[s/\sqrt2, 0]$.`, R`$w_A = 1/(1 + e^{-s/\sqrt2})$. As $s \to 0$, $w_A \to 0.5$ (uniform). As $s \to \infty$, $w_A \to 1$ (a hard lookup). The size of the query acts like an inverse temperature.`],
    [4, R`Show that if every key has the same length, attention weights equal those of a Gaussian kernel smoother: $w_i \propto \exp\!\bigl(-\|\mathbf q - \mathbf k_i\|^2/(2\sqrt d)\bigr)$.`, R`Expand $\|\mathbf q - \mathbf k_i\|^2$.`, R`$\mathbf q\cdot\mathbf k_i = \tfrac12(\|\mathbf q\|^2 + \|\mathbf k_i\|^2 - \|\mathbf q - \mathbf k_i\|^2)$. The first two terms are the same for every $i$ when key lengths are equal, so they cancel in softmax. What remains is $\exp(-\|\mathbf q - \mathbf k_i\|^2/(2\sqrt d))$ up to normalisation: a Nadaraya–Watson kernel regression whose bandwidth is set by $\sqrt d$.`],
    [4, R`Construct a two-source example where zeroing the value of the source with the larger attention weight barely changes the output, but zeroing the value of the other source changes it completely. What does this teach about interpreting attention?`, R`Make the high-weight source’s value small and the low-weight source’s value large.`, R`Weights $0.9$ and $0.1$; values $[0.01, 0]$ and $[50, 0]$. Output $0.009 + 5 = [5.009, 0]$. Zero the first value: $[5, 0]$, almost no change. Zero the second: $[0.009, 0]$, the output nearly vanishes. The contributions $w_i\|\mathbf v_i\|$ are $0.009$ and $5$: the low-weight source drives the output. Weights alone mislead; measure contributions and test with interventions.`]
  ]
});
}
