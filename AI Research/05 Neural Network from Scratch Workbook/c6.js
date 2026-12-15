{
COURSE.push({
  id: 'c6', num: '6', title: 'Normalization: RMSNorm and friends', blurb: 'Why networks rescale their activations, how RMSNorm does it, what ε and the learned scale do, which axis to normalise, how LayerNorm and BatchNorm differ, where the norm sits in a block, and what RMSNorm does to gradients.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Why rescale activations?', goal: 'Say why a layer benefits from inputs of a consistent size.', b: [
      ['p', R`A layer’s inputs can vary wildly in overall size from one example, one token or one training step to the next. Large inputs push activations into saturation and make gradients jumpy; tiny ones make the signal vanish. A <b>normalisation layer</b> rescales each vector to a standard size before the next layer sees it, so that layer can rely on a stable scale.`],
      ['an', R`An automatic volume leveller on a radio: quiet stations are turned up, loud ones turned down, so you never have to grab the knob.`],
      ['rule', 'What normalisation promises', R`A predictable scale for the next layer. It does not by itself guarantee that training succeeds or that the model generalises.`],
      ['ex', 'Two inputs, one direction', R`Vectors $[3, 4]$ and $[30, 40]$ point the same way but differ in size by a factor of 10.`, [
        R`A layer with weights tuned for the first would see ten times larger scores for the second.`,
        R`After normalising, both become the same vector.`,
        R`The next layer then reacts to direction, not to overall loudness ✓.`]],
      ['trap', R`Assuming normalisation is optional decoration. Modern transformers rely on it to train at all at depth.`],
      ['ck', { k: 'choice', q: R`What does a normalisation layer mainly control?`, o: [
        [R`The overall scale of each activation vector.`, true, R`It rescales vectors to a standard size.`],
        [R`The number of parameters in the next layer.`, false, R`It does not change any layer’s shape.`],
        [R`Which training examples are used.`, false, R`That is the data pipeline.`]],
        hint: R`Think volume leveller.`, sol: R`It controls scale.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Root mean square', goal: 'Compute the root mean square of a vector.', b: [
      ['p', R`The <b>root mean square</b> (RMS) measures a vector’s typical entry size: square every entry, take the mean, then the square root. Squaring stops positive and negative entries from cancelling, so unlike the mean, the RMS is 0 only for the zero vector.`],
      ['an', R`The "typical swing" of a pendulum: it goes left and right equally, so its average position is zero, but its RMS says how far it really swings.`],
      ['rule', 'RMS', R`$$\mathrm{RMS}(\mathbf x) = \sqrt{\frac{1}{d}\sum_{j=1}^{d}x_j^2}.$$`],
      ['ex', 'Your note 05.04', R`$\mathbf x = [3, 4]$.`, [
        R`Squares: $[9, 16]$.`,
        R`Mean: $12.5$.`,
        R`Square root: $\approx 3.536$ ✓.`]],
      ['trap', R`Confusing RMS with the vector length $\|\mathbf x\|$. Length is $\sqrt{\sum x_j^2} = 5$ here; RMS divides by $d$ inside the root, so $\mathrm{RMS} = \|\mathbf x\|/\sqrt d$.`],
      ['ck', { k: 'num', q: R`What is the RMS of $[2, -2, 2, -2]$?`, a: 2,
        hint: R`All squares are 4.`,
        sol: R`Mean of squares $4$, root $2$.`,
        miss: [[0, R`That is the mean. RMS squares first, so signs do not cancel.`], [4, R`Take the square root of the mean square.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'RMSNorm step by step', goal: 'Apply RMSNorm to a vector by hand.', b: [
      ['p', R`<b>RMSNorm</b> divides a vector by its RMS (plus a tiny $\epsilon$), then multiplies each feature by a learned scale $\gamma_i$. With all scales 1, the output has RMS 1 and keeps the entries’ proportions and signs. It does <b>not</b> subtract the mean, so the output’s mean need not be zero.`],
      ['an', R`Resizing a photo to a standard height: the picture keeps its shape, only its size changes.`],
      ['rule', 'RMSNorm (Zhang and Sennrich, 2019)', R`$$y_i = \gamma_i\,\frac{x_i}{\sqrt{\frac1d\sum_j x_j^2 + \epsilon}}.$$`],
      ['ex', 'Your note’s first row', R`$\mathbf x = [3, 4]$, $\gamma = [1, 1]$, $\epsilon = 10^{-8}$.`, [
        R`Denominator $\approx 3.5355$.`,
        R`$\mathbf y \approx [0.848528, 1.131371]$.`,
        R`Output RMS $\approx 1$; output mean $\approx 0.99$, not 0 ✓ (the note prints both).`]],
      ['trap', R`Expecting RMSNorm to centre the data like standardisation does. Only LayerNorm subtracts the mean.`],
      ['ck', { k: 'vec', q: R`Replace the first input with $[7, 7]$. With unit scales, what does RMSNorm output (approximately)?`, a: [1, 1], l: ['y₁', 'y₂'],
        hint: R`RMS of $[7, 7]$ is $7$.`,
        sol: R`$[7/7, 7/7] = [1, 1]$, not $[0, 0]$: nothing is subtracted.`,
        miss: [[[0, 0], R`That would be LayerNorm (mean subtracted). RMSNorm only divides.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Scale invariance and epsilon', goal: 'Show that rescaling the input barely changes RMSNorm’s output, except near zero.', b: [
      ['p', R`Multiplying $\mathbf x$ by a positive number $c$ multiplies its RMS by $c$ too, so the ratio, and the output, stays the same. The $\epsilon$ makes this approximate: it matters only when the mean square is comparable to $\epsilon$, that is, for vectors very close to zero.`],
      ['an', R`A recipe scaled up tenfold tastes the same, because every ingredient grew together; only a pinch of salt added on top (the $\epsilon$) would matter for a very small batch.`],
      ['rule', 'Invariance', R`$\mathrm{RMSNorm}(c\,\mathbf x) = \mathrm{RMSNorm}(\mathbf x)$ for $c \gt 0$ when $\epsilon = 0$. With $\epsilon \gt 0$ this holds approximately whenever $\frac1d\sum x_j^2 \gg \epsilon$.`],
      ['ex', 'A tiny vector', R`$\mathbf x = [10^{-4}, 10^{-4}]$, $\epsilon = 10^{-8}$.`, [
        R`Mean square: $10^{-8}$, the same size as $\epsilon$.`,
        R`Denominator: $\sqrt{2\times10^{-8}} \approx 1.414\times10^{-4}$.`,
        R`Output $\approx [0.7071, 0.7071]$, not $[1, 1]$ ✓. For $[30, 40]$ the note gets the same output as for $[3, 4]$.`]],
      ['trap', R`Comparing your RMSNorm with a library’s without matching $\epsilon$. Defaults differ between implementations (PyTorch’s <code>nn.RMSNorm</code> uses the dtype’s machine epsilon unless you pass <code>eps</code>).`],
      ['ck', { k: 'num', q: R`$\mathbf x = [10^{-4}, 10^{-4}]$ with $\epsilon = 10^{-8}$ and unit scales. Give the first output entry to 2 decimal places.`, a: 0.71,
        hint: R`Mean square plus $\epsilon$ is $2\times10^{-8}$.`,
        sol: R`$10^{-4}/\sqrt{2\times10^{-8}} = 1/\sqrt2 \approx 0.71$.`,
        miss: [[1, R`That ignores $\epsilon$, which here equals the mean square.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The learned scale γ', goal: 'Apply per-feature scales after normalisation.', b: [
      ['p', R`After normalising, RMSNorm multiplies feature $i$ by its own learned scale $\gamma_i$. Training can then make some features louder than others again, so the layer does not lose expressive power. Scales start at 1.`],
      ['an', R`After the volume leveller, an equaliser with one slider per frequency band.`],
      ['rule', 'Parameters', R`RMSNorm over $d$ features has $d$ parameters ($\gamma$). It has no shift. With scales $\gamma$, the output RMS is generally no longer 1.`],
      ['ex', 'Scales [2, 0.5] on [3, 4]', R`Normalised vector $[0.8485, 1.1314]$.`, [
        R`Multiply entry by entry: $[2 \times 0.8485,\ 0.5 \times 1.1314]$.`,
        R`$= [1.697, 0.566]$.`,
        R`The order of the entries’ sizes flipped, which normalisation alone could never do ✓.`]],
      ['trap', R`Initialising $\gamma$ at 0. Every output becomes 0 and, with nothing passing through, training can struggle to start. The standard initialisation is 1.`],
      ['ck', { k: 'vec', q: R`Give RMSNorm of $[3, 4]$ with scales $[2, 0.5]$ (2 decimal places).`, a: [1.70, 0.57], l: ['y₁', 'y₂'],
        hint: R`Normalise, then multiply.`,
        sol: R`$[1.697, 0.566] \approx [1.70, 0.57]$.`,
        miss: [[[6, 2], R`Normalise first; the scales act on $[0.8485, 1.1314]$, not on $[3, 4]$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Which axis?', goal: 'Choose the axis to normalise and count how many RMS values are computed.', b: [
      ['p', R`For a tensor shaped (batch, tokens, features), RMSNorm normalises along the last axis: each token’s feature vector gets its own denominator. Normalising across tokens instead would make each token’s output depend on the others, which is a different operation and, in a language model, would leak information from later tokens into earlier ones.`],
      ['an', R`Levelling each singer’s microphone separately, rather than turning the whole choir up or down based on the loudest member.`],
      ['rule', 'Shapes', R`Input $(B, T, d)$, normalise axis $-1$ with <code>keepdims=True</code>: $B\cdot T$ separate RMS values, broadcast back over the $d$ features. $\gamma$ has shape $(d,)$.`],
      ['ex', 'Your note’s code', R`<code>np.mean(x ** 2, axis=-1, keepdims=True)</code> on $x$ of shape $(2, 2)$.`, [
        R`One mean square per row: shape $(2, 1)$.`,
        R`Dividing $(2, 2)$ by $(2, 1)$ broadcasts each row’s denominator across its features.`,
        R`Without <code>keepdims</code>, shape $(2,)$ would broadcast across the wrong axis ✓.`]],
      ['trap', R`Forgetting <code>keepdims=True</code>. For a square input the code still runs, but each row gets divided by the wrong denominators.`],
      ['ck', { k: 'num', q: R`A tensor has shape $(8, 128, 512)$. RMSNorm normalises the last axis. How many separate RMS values are computed?`, a: 1024,
        hint: R`One per (batch, token) pair.`,
        sol: R`$8 \times 128 = 1024$.`,
        miss: [[512, R`512 is the feature count, the length of each normalised vector.`], [524288, R`That is every entry; one RMS covers 512 entries.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'LayerNorm: subtract the mean first', goal: 'Apply LayerNorm and compare it with RMSNorm.', b: [
      ['p', R`<b>LayerNorm</b> first subtracts the vector’s mean, then divides by its standard deviation, then applies a learned scale $\gamma$ <b>and</b> a learned shift $\beta$. RMSNorm skips the mean subtraction and the shift. When the mean is already near zero the two give nearly the same result, which is one reason RMSNorm works well. Whether it is faster end to end depends on the implementation and hardware.`],
      ['an', R`LayerNorm moves the photo to the centre of the frame and resizes it; RMSNorm only resizes it.`],
      ['rule', 'LayerNorm', R`$$\mu = \frac1d\sum_j x_j,\quad \sigma^2 = \frac1d\sum_j (x_j - \mu)^2,\quad y_i = \gamma_i\frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} + \beta_i.$$ Parameters: $2d$.`],
      ['ex', 'Both on [3, 4]', R`Unit scale, zero shift.`, [
        R`LayerNorm: $\mu = 3.5$, $\sigma = 0.5$, so $\mathbf y = [-1, 1]$.`,
        R`RMSNorm: $[0.849, 1.131]$.`,
        R`Very different here, because the mean $3.5$ is large compared with the spread ✓.`]],
      ['trap', R`Using the sample variance with $d - 1$. LayerNorm divides by $d$.`],
      ['ck', { k: 'num', q: R`LayerNorm of $[2, 4, 6]$ (unit scale, zero shift, $\epsilon \approx 0$). Give the first entry to 2 decimal places.`, a: -1.22,
        hint: R`Mean 4; variance $(4 + 0 + 4)/3$.`,
        sol: R`$\sigma = \sqrt{8/3} \approx 1.633$, so $(2 - 4)/1.633 \approx -1.22$.`,
        miss: [[-1, R`Variance divides by $d = 3$: $\sigma^2 = 8/3$, not $4$.`], [0.46, R`That is RMSNorm; LayerNorm subtracts the mean first.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'BatchNorm, and why transformers avoid it', goal: 'Contrast normalising over the batch with normalising each example.', b: [
      ['p', R`<b>BatchNorm</b> normalises each feature using the mean and variance over the <b>batch</b>. That makes one example’s output depend on which other examples share its batch, needs running averages for inference, and behaves differently in training and evaluation mode. It works well in convolutional image models. Sequence models use LayerNorm or RMSNorm, which normalise each example (each token) on its own.`],
      ['an', R`Grading on a curve versus grading against a fixed standard. On a curve, your grade depends on who else sat the exam that day.`],
      ['rule', 'Axes', R`Input $(B, d)$: BatchNorm computes statistics over axis 0 (examples) per feature; LayerNorm and RMSNorm over axis $-1$ (features) per example.`],
      ['ex', 'Batch size 1', R`What happens to BatchNorm’s variance with one example?`, [
        R`Each feature’s batch has one value, so its variance is 0.`,
        R`Every normalised value is $0/\sqrt{\epsilon} = 0$ (PyTorch raises an error in training mode).`,
        R`LayerNorm and RMSNorm are unaffected by batch size ✓.`]],
      ['trap', R`Forgetting <code>model.eval()</code> with BatchNorm. In training mode it keeps using the current batch’s statistics and updating its running averages.`],
      ['ck', { k: 'choice', q: R`Why do language models generally avoid BatchNorm?`, o: [
        [R`Each token’s output would depend on other sequences in the batch and on padding, and training and inference would behave differently.`, true, R`Per-token normalisation avoids all of this.`],
        [R`BatchNorm has no learned parameters.`, false, R`It has a scale and a shift, like LayerNorm.`],
        [R`BatchNorm cannot be backpropagated through.`, false, R`It is fully differentiable.`]],
        hint: R`What do the statistics depend on?`, sol: R`Cross-example dependence.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Pre-norm versus post-norm', goal: 'Place the normalisation in a residual block and say why pre-norm trains more easily.', b: [
      ['p', R`A transformer block adds a sublayer’s output to its input (a <b>residual connection</b>). The original Transformer normalised <b>after</b> the addition (post-norm). Most modern models normalise the input <b>before</b> each sublayer (pre-norm) and add one final norm at the end. Pre-norm leaves a clean identity path from the output back to the input, so gradients flow easily even through many layers, and it usually needs less learning-rate warm-up.`],
      ['an', R`A highway with side roads. Post-norm puts a toll booth on the highway itself after every junction; pre-norm puts it on each side road, leaving the highway free.`],
      ['rule', 'Two placements', R`Post-norm: $\mathbf x \leftarrow \mathrm{Norm}(\mathbf x + f(\mathbf x))$. Pre-norm: $\mathbf x \leftarrow \mathbf x + f(\mathrm{Norm}(\mathbf x))$, plus a final $\mathrm{Norm}$ before the output layer.`],
      ['ex', 'Your note 06.03’s tiny GPT', R`Find the norms in its forward pass.`, [
        R`<code>x = x + self.attention_out(mixed)</code>, where the attention input was <code>self.norm1(x)</code>.`,
        R`<code>x = x + self.mlp(self.norm2(x))</code>.`,
        R`<code>self.head(self.final_norm(x))</code>: pre-norm with a final norm ✓.`]],
      ['trap', R`Dropping the final norm in a pre-norm model. The residual stream itself is never normalised, so its scale grows with depth and the output layer sees it raw.`],
      ['ck', { k: 'choice', q: R`In a pre-norm block, what is normalised?`, o: [
        [R`The input to each sublayer; the residual stream itself passes through untouched.`, true, R`$\mathbf x + f(\mathrm{Norm}(\mathbf x))$.`],
        [R`The sum $\mathbf x + f(\mathbf x)$ after every sublayer.`, false, R`That is post-norm.`],
        [R`Only the final output.`, false, R`Pre-norm also normalises each sublayer input.`]],
        hint: R`Pre means before the sublayer.`, sol: R`Each sublayer’s input.` }]
    ]},
    { id: 'l10', lv: 4, title: 'The gradient of RMSNorm', goal: 'Derive RMSNorm’s backward pass and read off its consequences.', b: [
      ['p', R`With $\epsilon = 0$ and unit scales, $\mathbf y = \mathbf x/r$ with $r = \mathrm{RMS}(\mathbf x)$. Its gradient has two surprising properties. It is <b>perpendicular to</b> $\mathbf x$: moving along $\mathbf x$ only changes the size, which the output ignores. And it <b>shrinks as</b> $\mathbf x$ <b>grows</b>: doubling the input halves the gradient.`],
      ['an', R`A compass needle: pushing it along its own length does nothing; only sideways pushes turn it, and a longer needle needs a bigger push for the same turn.`],
      ['rule', 'Backward pass', R`With upstream gradient $\mathbf g = \partial L/\partial\mathbf y$: $$\frac{\partial L}{\partial\mathbf x} = \frac{1}{r}\left(\mathbf g - \mathbf y\,\frac{\mathbf y\cdot\mathbf g}{d}\right),\qquad \mathbf x\cdot\frac{\partial L}{\partial\mathbf x} = 0.$$`],
      ['ex', 'Check the perpendicularity', R`Use $\mathbf x\cdot\mathbf y = \|\mathbf x\|^2/r = d\,r$ (since $\|\mathbf x\|^2 = d\,r^2$).`, [
        R`$\mathbf x\cdot\partial L/\partial\mathbf x = \frac1r\left(\mathbf x\cdot\mathbf g - (\mathbf x\cdot\mathbf y)\frac{\mathbf y\cdot\mathbf g}{d}\right)$.`,
        R`$= \frac1r\left(\mathbf x\cdot\mathbf g - d\,r\cdot\frac{(\mathbf x\cdot\mathbf g)/r}{d}\right) = \frac1r(\mathbf x\cdot\mathbf g - \mathbf x\cdot\mathbf g) = 0$ ✓.`,
        R`Scaling $\mathbf x$ by $c$ leaves $\mathbf y$ unchanged and multiplies $1/r$ by $1/c$, so the gradient shrinks by $c$.`]],
      ['trap', R`Thinking normalisation makes weight scale irrelevant to training. The forward pass ignores the scale, but the gradient is divided by it: weights that grow large learn more slowly, which is one reason weight decay still matters with normalisation.`],
      ['ck', { k: 'num', q: R`The input to RMSNorm is multiplied by 4 ($\epsilon = 0$). By what factor is the gradient with respect to the input multiplied?`, a: 0.25,
        hint: R`$\mathbf y$ is unchanged; $1/r$ is divided by 4.`,
        sol: R`$1/4 = 0.25$.`,
        miss: [[4, R`The output does not change, but the gradient carries a $1/r$ factor, which shrinks.`], [1, R`$r$ grows by 4, so $1/r$ shrinks by 4.`]] }]
    ]}
  ],
  practice: [
    [1, R`Compute the RMS of $[1, 2, 2]$ and its RMSNorm with unit scales.`, R`Mean square $9/3$.`, R`$\mathrm{RMS} = \sqrt3 \approx 1.732$; output $\approx [0.577, 1.155, 1.155]$.`],
    [1, R`RMSNorm of $[-3, 4]$ with unit scales.`, R`Same RMS as $[3, 4]$.`, R`$[-0.849, 1.131]$: signs are kept.`],
    [2, R`Show that with $\epsilon = 0$ and unit scales the output of RMSNorm has RMS exactly 1.`, R`Compute the mean of $y_i^2$.`, R`$\frac1d\sum y_i^2 = \frac1d\sum x_i^2/r^2 = r^2/r^2 = 1$.`],
    [2, R`Compute LayerNorm and RMSNorm of $[1, 2, 3, 4]$ (unit scale, zero shift, $\epsilon \approx 0$).`, R`LayerNorm: mean $2.5$, variance $1.25$.`, R`LayerNorm $\approx [-1.342, -0.447, 0.447, 1.342]$. RMSNorm: mean square $7.5$, RMS $2.739$, output $\approx [0.365, 0.730, 1.095, 1.461]$.`],
    [2, R`A model with $d = 4096$ has 32 blocks, each with two RMSNorms, plus one final RMSNorm. How many normalisation parameters?`, R`$d$ each.`, R`$65 \times 4096 = 266{,}240$, a negligible fraction of a 7B model.`],
    [3, R`When do LayerNorm (without shift) and RMSNorm give the same output?`, R`Compare $\sigma^2$ with the mean square.`, R`$\sigma^2 = \frac1d\sum x_j^2 - \mu^2$. When $\mu = 0$ the variance equals the mean square and nothing is subtracted, so the outputs coincide (up to $\epsilon$).`],
    [3, R`Show that $\mathrm{RMSNorm}(c\mathbf x) = \mathrm{sign}(c)\,\mathrm{RMSNorm}(\mathbf x)$ for $c \ne 0$ when $\epsilon = 0$.`, R`$\mathrm{RMS}(c\mathbf x) = |c|\,\mathrm{RMS}(\mathbf x)$.`, R`$c\,x_i/(|c|\,r) = \mathrm{sign}(c)\,x_i/r$. Positive rescaling is cancelled; a negative factor flips every sign.`],
    [3, R`In a causal language model, someone normalises over the token axis instead of the feature axis. Explain why this breaks the model even if the loss falls.`, R`What does each token’s denominator depend on?`, R`Each denominator would include later tokens, so the output at position $t$ depends on tokens after $t$. During training the model can exploit this leak; at generation time those tokens do not exist yet, so the behaviour changes. It also couples positions that the attention mask was meant to keep separate.`],
    [4, R`Derive $\partial L/\partial\mathbf x = \frac1r(\mathbf g - \mathbf y\frac{\mathbf y\cdot\mathbf g}{d})$ for $\mathbf y = \mathbf x/r$, $r = \sqrt{\frac1d\sum x_j^2}$.`, R`$\partial r/\partial x_k = x_k/(d\,r)$.`, R`$\partial y_i/\partial x_k = \delta_{ik}/r - x_i x_k/(d\,r^3)$. So $\partial L/\partial x_k = \sum_i g_i\partial y_i/\partial x_k = g_k/r - \frac{x_k}{d\,r^3}\sum_i g_i x_i = \frac1r\left(g_k - y_k\frac{\mathbf y\cdot\mathbf g}{d}\right)$.`],
    [4, R`Activations of size about 300 are passed to RMSNorm in float16, whose largest finite value is 65504. What goes wrong, and how do real implementations avoid it?`, R`Square 300.`, R`$300^2 = 90{,}000 \gt 65504$, so the squares overflow to infinity, the denominator is infinite and the output becomes 0 (or NaN). Implementations such as Llama’s cast to float32 for the mean square and the division, then cast the result back. bf16 has float32’s range, which is one reason it is preferred for training.`]
  ]
});
}
