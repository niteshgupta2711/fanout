{
COURSE.push({
  id: 'c1', num: '1', title: 'Similarity with the dot product', blurb: 'Embeddings, dot products and cosine similarity as match scores, why vector length matters, and how attention scores and the √d scaling come straight out of this.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Embeddings: meaning as a list of numbers', goal: 'Describe things as vectors whose entries measure features, so that similar things get similar vectors.', b: [
      ['p', R`To compare words, images, users or films, a model first turns each into a vector called an <b>embedding</b>. In a toy film recommender, entry 1 could measure "action" and entry 2 "romance". A user who loves action and slightly likes romance might be $\mathbf u = [3, 1]$; an action film $[2, 0]$; a romance $[0, 3]$; a film with both $[1, 1]$.`],
      ['an', R`A map of a city. Every shop gets coordinates. Shops close together on the map serve similar needs. Embeddings are maps where "close" means "similar in meaning".`],
      ['rule', 'Embedding', R`An <b>embedding</b> is a learned vector representing an item. Real models use hundreds or thousands of entries, and the entries are not hand-labelled: training arranges them so that items used in similar ways end up with similar vectors.`],
      ['ex', 'Read a toy embedding', R`Which film is most like the user's taste $[3, 1]$: $A = [2, 0]$, $B = [0, 3]$, or $C = [1, 1]$? Answer by eye first.`, [
        R`The user leans strongly toward entry 1 (action).`,
        R`$A$ is pure action; $B$ pure romance; $C$ an even mix.`,
        R`By eye: $A$ first, then $C$, then $B$. The next lesson turns this into a number ✓.`]],
      ['trap', R`Expecting each entry of a learned embedding to mean something human-readable. In trained models meaning is spread across many entries; single coordinates rarely line up with one concept.`],
      ['ck', { k: 'choice', q: R`Why must every film's embedding use the same entry order (action first, romance second)?`, o: [
        [R`Comparisons multiply matching entries, so entry $i$ must mean the same thing in every vector.`, true, R`Right: a dot product pairs entry 1 with entry 1.`],
        [R`So the vectors have the same length.`, false, R`Equal length is needed too, but the order is what makes the pairing meaningful.`],
        [R`It does not matter; dot products ignore order.`, false, R`Shuffle one vector and the dot product changes.`]],
        hint: R`What does a dot product pair up?`, sol: R`A dot product multiplies entry $i$ by entry $i$. If entry 1 meant action in one vector and romance in another, the score would be meaningless.` }]
    ]},
    { id: 'l2', lv: 1, title: 'The dot product as a match score', goal: 'Score items against a query with the dot product and rank them.', b: [
      ['p', R`Multiply matching entries and add: the <b>dot product</b> is large when both vectors are large in the same entries. That makes it a natural <b>match score</b> between a query (the user) and candidates (the films).`],
      ['an', R`A dating app questionnaire. Each shared strong interest adds points; an interest one person loves and the other ignores adds little.`],
      ['rule', 'Dot product score', R`$$\text{score}(\mathbf u, \mathbf c) = \mathbf u\cdot\mathbf c = \sum_i u_ic_i.$$ Positive: the vectors lean the same way. Zero: perpendicular (unrelated). Negative: opposite.`],
      ['viz', 'vecs', 'Vector a is the user, b a film. Drag the tip of b around a and watch the score and the angle.', { a: [3, 1], b: [1, 1] }],
      ['ex', 'Rank three films', R`User $[3, 1]$; films $A = [2, 0]$, $B = [0, 3]$, $C = [1, 1]$.`, [
        R`$A$: $3\cdot2 + 1\cdot0 = 6$.`,
        R`$B$: $0 + 3 = 3$. $\ C$: $3 + 1 = 4$.`,
        R`Ranking $A$ (6), $C$ (4), $B$ (3) ✓, matching the by-eye answer.`]],
      ['trap', R`Comparing scores across different queries. A score of 6 for one user and 4 for another says nothing about which user likes their film more; each user's vector has its own scale.`],
      ['ck', { k: 'num', q: R`User $[2, -1, 0.5]$, item $[1, 2, 4]$. Dot-product score?`, a: 2, hint: R`$2 - 2 + 2$.`, sol: R`$2\cdot1 + (-1)\cdot2 + 0.5\cdot4 = 2 - 2 + 2 = 2$.`, miss: [[6, R`$(-1)\cdot2 = -2$: a dislike subtracts.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Length inflates the dot product', goal: 'Recognise that scaling a vector scales its dot product, and see the bias this creates.', b: [
      ['p', R`The dot product mixes two things: <b>direction</b> (do the vectors agree?) and <b>length</b> (how big are they?). Double a film's vector and its score doubles, even though its "taste" did not change. In practice, popular or frequent items often learn longer vectors and can crowd out better-matching ones.`],
      ['an', R`Judging a speech by applause volume. A big hall claps louder than a small room even if each listener liked the speech the same amount. Volume mixes "how much they liked it" with "how many people were there".`],
      ['rule', 'Scaling', R`For a scalar $c$: $(c\,\mathbf a)\cdot\mathbf b = c\,(\mathbf a\cdot\mathbf b)$. Geometrically $\mathbf a\cdot\mathbf b = \|\mathbf a\|\,\|\mathbf b\|\cos\theta$, where $\theta$ is the angle between them.`],
      ['ex', 'A long but less aligned film', R`User $[3, 1]$. Add film $D = [4, 4]$, the same direction as $C = [1, 1]$ but 4 times longer.`, [
        R`$\mathbf u\cdot D = 12 + 4 = 16$, beating $A$'s $6$.`,
        R`$D$ points the same way as $C$, which ranked below $A$.`,
        R`Its win comes from length alone ✓. Whether that is good depends on what length means in your model.`]],
      ['trap', R`Assuming length is always noise. In some models length carries signal (e.g. confidence or popularity) and you want it in the score. Choose dot product or cosine deliberately.`],
      ['ck', { k: 'num', q: R`$\mathbf u\cdot\mathbf c = 5$. What is $\mathbf u\cdot(3\mathbf c)$?`, a: 15, hint: R`Scalars factor out.`, sol: R`$3\cdot5 = 15$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Cosine similarity', goal: 'Compute cosine similarity and use it to compare directions only.', b: [
      ['p', R`To compare direction alone, divide the dot product by both lengths. The result is the cosine of the angle between the vectors, always between $-1$ and $1$, and it ignores scaling by positive numbers.`],
      ['an', R`Comparing compass headings rather than distances travelled. Two hikers heading north-east agree completely, whether one walked 1 km and the other 10 km.`],
      ['rule', 'Cosine similarity', R`$$\cos(\mathbf a, \mathbf b) = \frac{\mathbf a\cdot\mathbf b}{\|\mathbf a\|\,\|\mathbf b\|}\quad(\mathbf a, \mathbf b \neq \mathbf 0).$$ $1$: same direction. $0$: perpendicular. $-1$: opposite. Scaling either vector by $c > 0$ leaves it unchanged.`],
      ['viz', 'vecs', 'Drag b along the same line as a (try the Same direction preset): the dot product changes, cos θ stays at 1.', { a: [3, 1], b: [4, 4] }],
      ['ex', 'Re-rank by cosine', R`User $[3, 1]$ ($\|\mathbf u\| = \sqrt{10}$). Films $A = [2, 0]$ and $D = [4, 4]$.`, [
        R`$A$: $6/(\sqrt{10}\cdot2) \approx 0.949$.`,
        R`$D$: $16/(\sqrt{10}\cdot\sqrt{32}) \approx 0.894$.`,
        R`By direction, $A$ wins ✓. $C = [1, 1]$ has the same cosine as $D$, as it must: same direction.`]],
      ['p', R`<pre class="code"><code>import math
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))
for c in ([2, 0], [0, 3], [1, 1], [4, 4]):
    print(c, round(cosine([3, 1], c), 3))   # 0.949 0.316 0.894 0.894</code></pre>`],
      ['trap', R`Computing cosine with a zero vector. The length is 0 and you divide by zero. Libraries add a tiny $\varepsilon$ to the denominator, so a zero vector gets cosine 0 rather than an error.`],
      ['ck', { k: 'num', q: R`Cosine similarity of $[3, 4]$ and $[4, 3]$?`, a: 0.96, hint: R`Dot $24$, both lengths $5$.`, sol: R`$24/(5\cdot5) = 0.96$.`, miss: [[24, R`Divide the dot product by both lengths.`]] }],
      ['ck', { k: 'num', q: R`Cosine similarity of $[1, 0]$ and $[1, 1]$, to 3 decimals?`, a: Math.SQRT1_2, hint: R`Angle $45°$.`, sol: R`$1/(1\cdot\sqrt2) \approx 0.707$.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Normalise once, then dot', goal: 'Turn cosine similarity into a plain dot product by normalising vectors in advance.', b: [
      ['p', R`If every vector is scaled to length 1 (<b>normalised</b>) when it is stored, the denominator of the cosine is always $1\cdot1$. Then cosine similarity <b>is</b> the dot product, and a single matrix product scores a query against millions of items. Vector databases and retrieval systems rely on this.`],
      ['an', R`Before a race, everyone is given an identical bike. Now any difference in finishing time is skill (direction), not equipment (length).`],
      ['rule', 'Unit vectors', R`$\hat{\mathbf a} = \mathbf a/\|\mathbf a\|$ has length 1. For unit vectors, $\hat{\mathbf a}\cdot\hat{\mathbf b} = \cos\theta$. Scoring a query $\hat{\mathbf q}$ against a matrix $\hat E$ of $N$ unit embeddings (one per row): $\hat E\hat{\mathbf q}$ gives all $N$ cosines at once.`],
      ['ex', 'Normalise and score', R`Normalise $[3, 4]$ and $[4, 3]$, then take their dot product.`, [
        R`Both have length 5: $[0.6, 0.8]$ and $[0.8, 0.6]$.`,
        R`Dot: $0.48 + 0.48 = 0.96$.`,
        R`Same as the cosine from the last lesson ✓.`]],
      ['trap', R`Normalising the items but forgetting the query (or the reverse). Ranking by $\hat E\mathbf q$ with an unnormalised query still gives the cosine ranking (the query's length scales every score equally), but the scores are no longer cosines, so thresholds like "keep matches above 0.8" break.`],
      ['ck', { k: 'vec', q: R`Normalise $[0, -5]$.`, a: [0, -1], hint: R`Its length is 5.`, sol: R`$[0, -5]/5 = [0, -1]$.`, miss: [[[0, 1], R`Normalising keeps the direction, including the sign.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Distance versus similarity', goal: 'Connect squared Euclidean distance to the dot product and know when they rank the same.', b: [
      ['p', R`Some systems search for the <b>nearest</b> vector (smallest distance), others for the <b>most similar</b> (largest dot or cosine). They are linked by one identity, and for unit vectors they always agree on the ranking.`],
      ['an', R`Two ways to find the closest café: "shortest walk" or "most in the same direction as I'm facing". On a circular track where everyone is the same distance from the centre, the two questions have the same answer.`],
      ['rule', 'The identity', R`$$\|\mathbf a - \mathbf b\|^2 = \|\mathbf a\|^2 + \|\mathbf b\|^2 - 2\,\mathbf a\cdot\mathbf b.$$ For unit vectors: $\|\mathbf a - \mathbf b\|^2 = 2 - 2\cos\theta$. So smaller distance $\Leftrightarrow$ larger cosine.`],
      ['ex', 'Unit vectors', R`Two unit vectors have cosine similarity $0.8$. Squared distance?`, [
        R`$2 - 2(0.8)$.`,
        R`$= 0.4$.`,
        R`Distance $\sqrt{0.4} \approx 0.632$ ✓.`]],
      ['trap', R`Assuming nearest-neighbour and maximum-dot-product search agree for unnormalised vectors. A long vector can have a big dot product with a query while being far from it. Maximum inner product search needs its own tricks (e.g. appending an extra coordinate so all items have equal length).`],
      ['ck', { k: 'num', q: R`Two unit vectors are perpendicular. What is their squared distance?`, a: 2, hint: R`$\cos\theta = 0$.`, sol: R`$2 - 0 = 2$ (distance $\sqrt2$, the diagonal of a unit square).`, miss: [[0, R`Perpendicular vectors are far apart; $0$ would mean identical.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Attention scores are dot products', goal: 'Compute attention scores as query-key dot products, one matrix product for all pairs.', b: [
      ['p', R`In a transformer every token produces a <b>query</b> vector ("what am I looking for?") and a <b>key</b> vector ("what do I contain?"). The attention score of token $i$ for token $j$ is the dot product $\mathbf q_i\cdot\mathbf k_j$. A high score means token $i$ should pay attention to token $j$.`],
      ['an', R`A library. Your question (query) is compared with the label on every book's spine (key). The best-matching labels get your attention, and you then read those books' contents (values).`],
      ['rule', 'All scores at once', R`Stack queries as rows of $Q$ ($T\times d$) and keys as rows of $K$ ($T\times d$). Then $$S = QK^\top\quad(T\times T),\qquad S_{ij} = \mathbf q_i\cdot\mathbf k_j.$$ Each row of $S$ is then turned into weights by softmax (chapter 2), and the output is those weights times the value vectors.`],
      ['ex', 'One query, three keys', R`$\mathbf q = [1, 0]$; keys $\mathbf k_1 = [2, 0]$, $\mathbf k_2 = [0, 1]$, $\mathbf k_3 = [1, 1]$.`, [
        R`$\mathbf q\cdot\mathbf k_1 = 2$.`,
        R`$\mathbf q\cdot\mathbf k_2 = 0$; $\ \mathbf q\cdot\mathbf k_3 = 1$.`,
        R`Scores $[2, 0, 1]$: this token attends most to token 1 ✓.`]],
      ['trap', R`Forgetting the transpose: $QK$ is $(T\times d)(T\times d)$, which is undefined unless $T = d$, and wrong even then. Scores need every query dotted with every key: $QK^\top$.`],
      ['ck', { k: 'choice', q: R`A sequence of 512 tokens with $d = 64$. What is the shape of $QK^\top$?`, o: [
        [R`$512\times512$`, true, R`One score per (query, key) pair.`],
        [R`$64\times64$`, false, R`That is $Q^\top K$, which mixes feature dimensions instead of tokens.`],
        [R`$512\times64$`, false, R`That is the shape of $Q$ itself.`]],
        hint: R`$(T\times d)(d\times T)$.`, sol: R`$(512\times64)(64\times512) = 512\times512$. This quadratic size in $T$ is why long contexts are expensive.` }]
    ]},
    { id: 'l8', lv: 4, title: 'Why attention divides by √d', goal: 'Derive the variance of a random dot product and explain the √d scaling.', b: [
      ['p', R`Transformers use scores $\mathbf q\cdot\mathbf k/\sqrt d$, not plain dot products. The reason is statistics: dot products of longer vectors get bigger, and big scores make softmax saturate into a near one-hot vector whose gradients vanish.`],
      ['an', R`Adding up the votes of more and more judges: the total swings further from zero the more judges there are. To keep the scale comparable as the panel grows, you divide by the square root of the panel size.`],
      ['rule', 'Variance of a dot product', R`If the entries of $\mathbf q$ and $\mathbf k$ are independent with mean 0 and variance 1, then each product $q_ik_i$ has mean 0 and variance 1, so $$\operatorname{Var}(\mathbf q\cdot\mathbf k) = d,\qquad \operatorname{sd} = \sqrt d.$$ Dividing by $\sqrt d$ brings the scores back to standard deviation 1, whatever $d$ is.`],
      ['ex', 'd = 64', R`Typical size of unscaled scores for $d = 64$, and after scaling.`, [
        R`Standard deviation $\sqrt{64} = 8$, so scores like $\pm16$ are common.`,
        R`Softmax of $[16, 0]$ puts $1 - 10^{-7}$ on the first entry: saturated.`,
        R`After dividing by $8$: $[2, 0]$ gives $[0.88, 0.12]$ ✓, still a preference but with healthy gradients.`]],
      ['trap', R`Thinking the scaling changes which key wins. Dividing every score by the same positive number keeps their order. What it changes is how sharp the softmax is, which is exactly the temperature idea of chapter 2.`],
      ['ck', { k: 'num', q: R`With unit-variance random entries, what is the standard deviation of $\mathbf q\cdot\mathbf k$ for $d = 256$?`, a: 16, hint: R`$\sqrt d$.`, sol: R`$\sqrt{256} = 16$.`, miss: [[256, R`That is the variance. The standard deviation is its square root.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'High dimensions: almost everything is orthogonal', goal: 'Estimate the cosine of random high-dimensional vectors and draw the consequences for embeddings.', b: [
      ['p', R`In 2D, two random directions are often close. In 1000D they are almost always nearly perpendicular. This is why a few thousand dimensions can hold a huge number of nearly unrelated concepts, and why a cosine of $0.3$ can be a strong signal in high dimensions.`],
      ['an', R`In a corridor (1D), two people walking at random often go the same way. In a huge open plaza with countless directions, two random walkers almost never head the same way.`],
      ['rule', 'Random cosines concentrate', R`For independent random directions in $d$ dimensions, the cosine has mean $0$ and standard deviation about $1/\sqrt d$. So for $d = 100$ typical cosines are about $\pm0.1$; for $d = 10{,}000$, about $\pm0.01$. One can fit exponentially many (in $d$) vectors whose pairwise cosines are all below any fixed $\varepsilon$.`],
      ['ex', 'Is 0.3 a strong match?', R`Two embeddings in $d = 768$ have cosine $0.3$. Compare with random chance.`, [
        R`Random cosines have sd $\approx 1/\sqrt{768} \approx 0.036$.`,
        R`$0.3/0.036 \approx 8.3$ standard deviations.`,
        R`Essentially never by chance ✓: in high dimensions modest cosines carry real signal.`]],
      ['trap', R`Expecting trained embeddings to be spread out like random ones. Real embedding spaces are often <b>anisotropic</b>: most vectors share a common direction, so even unrelated items get cosines of $0.5$ or more. Centring (subtracting the mean embedding) before comparing often helps.`],
      ['ck', { k: 'num', q: R`Typical size (standard deviation) of the cosine between two random directions in $d = 400$?`, a: 0.05, hint: R`$1/\sqrt d$.`, sol: R`$1/\sqrt{400} = 1/20 = 0.05$.`, miss: [[0.0025, R`That is $1/d$. The spread is $1/\sqrt d$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Score user $[1, 2]$ against items $[3, 0]$, $[0, 2]$ and $[-1, 1]$. Rank them.`, R`Three dot products.`, R`$3$, $4$, $1$. Ranking: $[0, 2]$, $[3, 0]$, $[-1, 1]$.`],
    [1, R`Cosine similarity of $[2, 0]$ and $[-5, 0]$.`, R`They lie on one line, opposite ways.`, R`$-10/(2\cdot5) = -1$.`],
    [2, R`Re-rank the items from the first practice item by cosine similarity.`, R`$\|[1, 2]\| = \sqrt5$.`, R`$[3, 0]$: $3/(\sqrt5\cdot3) \approx 0.447$. $[0, 2]$: $4/(\sqrt5\cdot2) \approx 0.894$. $[-1, 1]$: $1/(\sqrt5\sqrt2) \approx 0.316$. Same order here.`],
    [2, R`Find all vectors $[x, y]$ with cosine 0 to $[3, 4]$.`, R`Dot product zero.`, R`$3x + 4y = 0$: all nonzero multiples of $[4, -3]$.`],
    [2, R`Show that cosine similarity is unchanged when $\mathbf a$ is replaced by $c\mathbf a$ with $c > 0$, and find what happens for $c \lt 0$.`, R`Factor $c$ out of the top and $|c|$ out of the bottom.`, R`$\dfrac{c\,\mathbf a\cdot\mathbf b}{|c|\,\|\mathbf a\|\|\mathbf b\|}$. For $c > 0$ the factor is 1; for $c \lt 0$ it is $-1$, so the cosine flips sign.`],
    [3, R`Queries $Q = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}$, keys $K = \begin{bmatrix} 1 & 1 \\ 2 & 0 \end{bmatrix}$ (rows are tokens). Compute $QK^\top$ and say which key each token attends to most.`, R`$S_{ij} = \mathbf q_i\cdot\mathbf k_j$.`, R`$QK^\top = K^\top = \begin{bmatrix} 1 & 2 \\ 1 & 0 \end{bmatrix}$. Token 1 prefers key 2 (score 2); token 2 prefers key 1 (score 1 vs 0).`],
    [3, R`Two unit vectors are at distance 1. What is their cosine similarity and angle?`, R`$\|\mathbf a - \mathbf b\|^2 = 2 - 2\cos\theta$.`, R`$1 = 2 - 2\cos\theta \Rightarrow \cos\theta = 0.5$, so $\theta = 60°$.`],
    [3, R`Prove $|\mathbf a\cdot\mathbf b| \le \|\mathbf a\|\,\|\mathbf b\|$ (Cauchy-Schwarz) using $\|\mathbf a - t\mathbf b\|^2 \ge 0$ for all $t$.`, R`Expand into a quadratic in $t$; it is never negative, so its discriminant is $\le 0$.`, R`$\|\mathbf a\|^2 - 2t\,\mathbf a\cdot\mathbf b + t^2\|\mathbf b\|^2 \ge 0$ for all $t$. Discriminant: $4(\mathbf a\cdot\mathbf b)^2 - 4\|\mathbf a\|^2\|\mathbf b\|^2 \le 0$. This is why cosine stays in $[-1, 1]$.`],
    [4, R`Queries and keys have i.i.d. entries with mean 0 and variance $\sigma^2$. What scale factor keeps $\mathbf q\cdot\mathbf k$ at variance 1?`, R`Each product $q_ik_i$ has variance $\sigma^4$.`, R`$\operatorname{Var}(\mathbf q\cdot\mathbf k) = d\sigma^4$, so divide by $\sigma^2\sqrt d$. With $\sigma = 1$ this is the usual $\sqrt d$.`],
    [4, R`Some models replace the $1/\sqrt d$ scaling with "QK-norm": normalise $\mathbf q$ and $\mathbf k$ to unit length and multiply by a learned temperature $\tau$. What range can the scores take, and why does this stabilise large-scale training?`, R`Scores become $\tau\cos\theta$.`, R`Scores lie in $[-\tau, \tau]$. No matter how the raw query and key lengths drift during training, the scores cannot blow up, so softmax cannot suddenly saturate (a known cause of loss spikes in large transformers). The model still controls sharpness through $\tau$.`]
  ]
});
}
