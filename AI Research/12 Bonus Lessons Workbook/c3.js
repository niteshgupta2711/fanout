{
COURSE.push({
  id: 'c3', num: '3', title: 'SwiGLU: a value and its volume knob', blurb: 'Compute the gated feed-forward block of modern language models by hand, then its cost and its gradients.',
  lessons: [
{ id: 'l1', lv: 1, title: 'The part of a transformer that thinks alone', goal: 'Say what the feed-forward block does and why it needs a bend.', b: [
 ['p', R`A transformer layer has two parts. In <b>attention</b>, tokens exchange information. In the <b>feed-forward block</b>, each token works on its own with what it has collected, and all tokens use the same weights.`],
 ['p', R`The simple form has three steps: make the vector wider with a matrix, <b>bend</b> each number with a small function, and make it narrow again with a second matrix.`],
 ['ex', 'Why the bend is necessary', R`Without it only two matrices remain. With one number: first times 3, then times 2.`, [
   R`$2\cdot(3x) = 6x$. That is a single multiplication.`,
   R`With matrices it is the same: $(xW_1)W_2 = x(W_1W_2)$. Two layers become one.`,
   R`With a bend, for example “negative numbers become 0” (<b>ReLU</b>): $2\cdot\max(0,3x)$. This is a line with a corner. No single matrix can do that.`]],
 ['rule', 'ReLU', R`$\operatorname{ReLU}(a)=\max(0,a)$: positive numbers stay, negative ones become 0.`],
 ['an', R`A straight ruler laid on a straight ruler is still straight. You need a hinge to form a figure.`],
 ['trap', R`Thinking that tokens talk to each other in the feed-forward block. They do not. If you swap two tokens, only their results swap.`],
 ['ck', { k: 'choice', q: R`You remove the bend from a feed-forward block with two matrices. What remains?`, o: [
   [R`Something a single matrix could do as well`, true, R`The product of two matrices is a matrix.`],
   [R`Something twice as powerful as one matrix`, false, R`More weights, but no new kind of function.`],
   [R`Attention`, false, R`Attention mixes tokens. This block does not.`]],
   hint: R`$(xW_1)W_2$`, sol: R`$x(W_1W_2)$: one matrix.` }]
]},
{ id: 'l2', lv: 1, title: 'SiLU: a soft ReLU', goal: 'Compute SiLU for positive and negative numbers.', b: [
 ['p', R`The <b>sigmoid</b> turns each number into a value between 0 and 1: $\sigma(a)=\frac1{1+e^{-a}}$. <b>SiLU</b> multiplies the number by its own sigmoid.`],
 ['rule', 'SiLU', R`$$\operatorname{SiLU}(a)=a\cdot\sigma(a)$$Another name for the same function is <b>Swish</b> (with $\beta=1$).`],
 ['ex', 'Three values', R`$\sigma(1)=0.7311$, $\sigma(-1)=0.2689$, $\sigma(4)=0.9820$.`, [
   R`$\operatorname{SiLU}(1) = 1\times0.7311 = 0.7311$.`,
   R`$\operatorname{SiLU}(-1) = -1\times0.2689 = -0.2689$. A little below zero!`,
   R`$\operatorname{SiLU}(4) = 4\times0.9820 = 3.928$. Almost 4.`]],
 ['viz', 'silu', 'Set the gate input to −1.3: this is the lowest point of the curve. Then compare −6 and 6 with ReLU.'],
 ['p', R`For large positive numbers SiLU is almost the number itself, for large negative ones almost 0. Between them it runs smoothly and dips to about $-0.278$ at $a\approx-1.28$.`],
 ['trap', R`“SiLU cuts off negative numbers.” ReLU does. SiLU lets a small negative rest through.`],
 ['an', R`ReLU is a light switch. SiLU is a dimmer that swings back slightly below zero before it goes off.`],
 ['ck', { k: 'num', q: R`$\sigma(2)=0.8808$. What is $\operatorname{SiLU}(2)$? (3 decimals)`, a: 1.762,
   hint: R`Multiply by the number itself.`, sol: R`$2\times0.8808 = 1.7616$.`, miss: [[0.881, R`That is only the sigmoid.`], [2, R`That would be ReLU.`]] }]
]},
{ id: 'l3', lv: 1, title: 'A gate: control times value', goal: 'Combine two branches by multiplication.', b: [
 ['p', R`The simple block has one branch. A <b>gated</b> block has two. One calculates a <b>value</b>: what would I like to pass on? The other calculates a <b>control</b>: how much of it?`],
 ['rule', 'A gated number', R`$$\text{result}=\operatorname{SiLU}(\text{control})\times\text{value}$$Both are calculated from the same token, with different weights.`],
 ['ex', 'A negative control', R`Control $-1$, value $2$. Does the result become zero?`, [
   R`$\operatorname{SiLU}(-1) = -0.2689$.`,
   R`$-0.2689\times2 = -0.538$.`,
   R`Not zero, but <b>negative</b>. The value was shrunk and turned round.`,
   R`With a ReLU gate it would be exactly 0.`]],
 ['p', R`Compare control 4: $3.928\times2 = 7.86$. So this gate can also <b>amplify</b>. It is not a share between 0 and 1.`],
 ['an', R`A mixing desk: the value is the music, the control turns the volume. This knob has a strange property: just below zero the music comes out quietly and reversed.`],
 ['trap', R`Imagining a gate as “open or closed”. In the original gated unit (GLU) with a sigmoid, the factor lies between 0 and 1. In SwiGLU it runs from $-0.278$ to infinity.`],
 ['ck', { k: 'num', q: R`Control $-2$ ($\operatorname{SiLU}(-2)=-0.2384$), value $-5$. What is the result? (2 decimals)`, a: 1.19,
   hint: R`Minus times minus.`, sol: R`$-0.2384\times-5 = 1.192$.`, miss: [[-1.19, R`Two negative factors give a positive number.`], [0, R`SiLU does not cut to zero.`]] }]
]},
{ id: 'l4', lv: 2, title: 'The complete block by hand', goal: 'Calculate SwiGLU with real matrices.', b: [
 ['p', R`Now with vectors. Three matrices: $W_{\text{gate}}$ for the control, $W_{\text{up}}$ for the value, $W_{\text{down}}$ for the way back.`],
 ['rule', 'SwiGLU', R`$$y=\big(\operatorname{SiLU}(xW_{\text{gate}})\odot(xW_{\text{up}})\big)\,W_{\text{down}}$$$\odot$ means: multiply place by place.`],
 ['ex', 'Every number', R`$x=[1,2]$, $W_{\text{gate}}=\begin{bmatrix}1 & -1 & 0\\0 & 0 & 2\end{bmatrix}$, $W_{\text{up}}=\begin{bmatrix}2 & 0 & 1\\0 & 1 & 0\end{bmatrix}$, $W_{\text{down}}=\begin{bmatrix}1 & 0\\0 & 1\\1 & 1\end{bmatrix}$.`, [
   R`Control: $xW_{\text{gate}} = [1,-1,4]$.`,
   R`Value: $xW_{\text{up}} = [2,2,1]$.`,
   R`SiLU of the control: $[0.7311,-0.2689,3.9281]$.`,
   R`Product: $[1.4621,-0.5379,3.9281]$.`,
   R`Back: first output $1.4621+3.9281 = 5.3902$, second $-0.5379+3.9281 = 3.3902$.`]],
 ['p', R`Shapes: $2\to3$ (twice), then $3\to2$. Input and output have the same width, so the result can be added to the input.`],
 ['trap', R`Applying SiLU to the value branch as well, or to the product. It belongs to one branch only.`],
 ['an', R`Three knobs, three sounds. At the end two loudspeakers each mix some of them.`],
 ['ck', { k: 'vec', q: R`Same matrices, $x=[1,0]$. Give the output. ($\operatorname{SiLU}(1)=0.7311$, $\operatorname{SiLU}(-1)=-0.2689$, $\operatorname{SiLU}(0)=0$)`, a: [1.462, 0],
   hint: R`Control $[1,-1,0]$, value $[2,0,1]$.`, sol: R`Product $[1.462,\,0,\,0]$. Output $[1.462,\,0]$.` }]
]},
{ id: 'l5', lv: 2, title: 'Change one weight, predict first', goal: 'Trace the effect of a single change.', b: [
 ['p', R`Set the third entry in the first row of $W_{\text{up}}$ from 1 to 0. Which numbers change?`],
 ['ex', 'Your prediction', R`Input still $[1,2]$.`, [
   R`The control does not change: $[1,-1,4]$. It uses other weights.`,
   R`The third value: $1\cdot0+2\cdot0 = 0$ in place of 1.`,
   R`Third product: $3.9281\times0 = 0$. The gate is wide open, but there is nothing to let through.`,
   R`Output: $[1.4621,-0.5379]$. <b>Both</b> outputs lose 3.9281, because the third place goes to both.`]],
 ['viz', 'swiglu', 'Move the weight from 1 to 0. Then set it back and change the inputs.'],
 ['rule', 'Two ways to silence a place', R`Control strongly negative (the factor is almost 0), or value 0. From the outside you see the same: a product near 0. Only the look at both branches tells you which it was.`],
 ['trap', R`Judging a unit only by its gate. A large gate at a value of 0 has no effect at all.`],
 ['an', R`Volume at maximum, but no music playing.`],
 ['ck', { k: 'num', q: R`Set the third entry in the first row of $W_{\text{up}}$ to 0.5. What is the first output? (2 decimals)`, a: 3.43,
   hint: R`The third product halves: $1.964$.`, sol: R`$1.4621+1.9640 = 3.426$.`, miss: [[5.39, R`That is with entry 1.`], [1.46, R`That is with entry 0.`]] }]
]},
{ id: 'l6', lv: 2, title: 'A family of gates', goal: 'Tell GLU, ReGLU, GEGLU, SwiGLU and Bilinear apart.', b: [
 ['p', R`They all have the form “function of the control times value”. Only the function differs.`],
 ['p', R`<table class="t"><thead><tr><th>Name</th><th>Factor from control $a$</th><th>At $a=-1$</th><th>At $a=2$</th></tr></thead><tbody><tr><td>GLU</td><td>$\sigma(a)$</td><td>0.269</td><td>0.881</td></tr><tr><td>Bilinear</td><td>$a$</td><td>−1</td><td>2</td></tr><tr><td>ReGLU</td><td>$\max(0,a)$</td><td>0</td><td>2</td></tr><tr><td>GEGLU</td><td>$\operatorname{GELU}(a)$</td><td>−0.159</td><td>1.954</td></tr><tr><td>SwiGLU</td><td>$\operatorname{SiLU}(a)$</td><td>−0.269</td><td>1.762</td></tr></tbody></table>`],
 ['rule', 'Interesting: Bilinear', R`Here there is no bend at all. Still it is not a straight function of $x$, because two things calculated from $x$ are multiplied: $(xw)(xv)$ contains squares such as $x_1^2$. The multiplication is itself a bend.`],
 ['ex', 'A gate can multiply', R`Can a gated unit calculate $x_1\cdot x_2$?`, [
   R`Bilinear: control $=x_1$, value $=x_2$. Done, exactly, with one unit.`,
   R`A ReLU block can only put pieces of straight lines together. It needs many units for a good approximation.`,
   R`That is a plausible reason why gates help. It is not proof that this is the reason in large models.`]],
 ['trap', R`Reading “Swish” and “SiLU” as two functions. Swish is $a\,\sigma(\beta a)$, and with $\beta=1$ it is SiLU. For $\beta\to\infty$ it becomes ReLU.`],
 ['an', R`Taps with different handles. The pipe behind them is the same.`],
 ['ck', { k: 'choice', q: R`Which member can never turn the sign of the value?`, o: [
   [R`GLU with the sigmoid`, true, R`Its factor always lies between 0 and 1. (ReGLU does not turn it either, but can set it to 0.)`],
   [R`SwiGLU`, false, R`Its factor is negative for negative controls.`],
   [R`Bilinear`, false, R`Its factor is the control itself.`]],
   hint: R`Whose factor is always positive?`, sol: R`$\sigma(a)\gt0$ for all $a$.` }]
]},
{ id: 'l7', lv: 2, title: 'Three matrices in place of two: a fair width', goal: 'Derive the factor 2/3.', b: [
 ['p', R`The simple block has two matrices: $d\to h$ and $h\to d$, so $2dh$ weights. The gated one has three: $3dh'$. At equal width it would be 50% larger. A comparison would not be fair.`],
 ['rule', 'Equal number of weights', R`$$3dh'=2dh\;\Rightarrow\;h'=\tfrac23h$$With the usual $h=4d$: $h'=\tfrac83d\approx2.67\,d$.`],
 ['ex', 'Numbers from the original paper', R`$d=768$, $h=3{,}072$.`, [
   R`Simple: $2\cdot768\cdot3072 = 4{,}718{,}592$.`,
   R`Gated width: $\frac23\cdot3072 = 2048$.`,
   R`Gated: $3\cdot768\cdot2048 = 4{,}718{,}592$. Exactly equal ✓`]],
 ['viz', 'width', 'Set the multiple to 4: the gated block has 50% more weights. Go back to 2.67.'],
 ['p', R`The number of multiplications is about the same as well. The memory for intermediate results differs slightly: two arrays of $\frac23h$ in place of one of $h$.`],
 ['trap', R`Exchanging the function in an existing model without adjusting the width and then being pleased about the improvement. Half of it may come from 50% more weights.`],
 ['an', R`Three narrow shelves or two wide ones, with the same amount of wood.`],
 ['ck', { k: 'num', q: R`$d=1{,}200$. A simple block has width 4,800. Which width does the gated block get for the same number of weights?`, a: 3200,
   hint: R`Times 2/3.`, sol: R`$4800\cdot\frac23 = 3200$.`, miss: [[7200, R`That is times 3/2, the wrong direction.`], [4800, R`Then it would have 50% more weights.`]] }]
]},
{ id: 'l8', lv: 3, title: 'The strange numbers in configuration files', goal: 'Reproduce the hidden width of a real model.', b: [
 ['p', R`Llama 7B has $d=4{,}096$ and a feed-forward width of 11,008. Where does this number come from?`],
 ['ex', 'Step by step', R`The published code takes $4d$, then two thirds, then rounds up to a multiple of 256.`, [
   R`$4\times4096 = 16{,}384$.`,
   R`Two thirds: $10{,}922.67$, cut off to $10{,}922$.`,
   R`$10{,}922/256 = 42.66$. Round up: $43$.`,
   R`$43\times256 = 11{,}008$ ✓`]],
 ['p', R`<pre class="code"><code>def hidden(d, multiple_of=256, factor=None):
    h = int(2 * (4 * d) / 3)
    if factor is not None:
        h = int(factor * h)
    return multiple_of * (
        (h + multiple_of - 1) // multiple_of)

print(hidden(4096))   # 11008</code></pre> Some later models use an additional factor, so that the block is deliberately wider than “fair”. Llama 3 8B has 14,336, which is $3.5\,d$.`],
 ['rule', 'Why round?', R`Computers work with blocks of numbers, and a width that can be divided evenly over devices and vector units runs faster. The extra weights here: $11008/10922.67$, less than 1%.`],
 ['trap', R`Calculating the width yourself when loading published weights. Take the number from the configuration file (<code>intermediate_size</code>). One wrong step in rounding, and no matrix fits.`],
 ['an', R`Shoes come in full sizes. You take the next larger one.`],
 ['ck', { k: 'num', q: R`$d=512$, multiple of 256, no additional factor. Which width does the code give?`, a: 1536,
   hint: R`$2\cdot2048/3 = 1365.3$`, sol: R`$1365/256 = 5.33$, rounded up 6: $6\times256 = 1536$.`, miss: [[1365, R`Round up to a multiple of 256.`], [1280, R`Up, not down.`]] }]
]},
{ id: 'l9', lv: 3, title: 'What the experiments really show', goal: 'Read the results table of the GLU paper with care.', b: [
 ['p', R`Noam Shazeer compared the variants in 2020 with equal numbers of weights, during the pre-training of a T5 model. The measure is the logarithm of the perplexity on held-out text: <b>smaller is better</b>.`],
 ['p', R`<table class="t"><thead><tr><th>Block</th><th>65,536 steps</th><th>524,288 steps</th></tr></thead><tbody><tr><td>ReLU</td><td>1.997</td><td>1.677</td></tr><tr><td>GELU</td><td>1.983</td><td>1.679</td></tr><tr><td>Swish</td><td>1.994</td><td>1.683</td></tr><tr><td>GLU</td><td>1.982</td><td>1.663</td></tr><tr><td>Bilinear</td><td>1.960</td><td>1.648</td></tr><tr><td>ReGLU</td><td>1.953</td><td>1.645</td></tr><tr><td>SwiGLU</td><td>1.944</td><td>1.636</td></tr><tr><td>GEGLU</td><td>1.942</td><td>1.633</td></tr></tbody></table>`],
 ['ex', 'Read it', R`At the end of training.`, [
   R`SwiGLU against ReLU: $1.677-1.636 = 0.041$. Perplexity itself: $e^{-0.041} = 0.96$, so 4% lower.`,
   R`Swish <b>without</b> a gate: 1.683, no better than ReLU. So the gain comes from the <b>gate</b>, not from the smooth function.`,
   R`Even Bilinear, with no bend in the gate, beats all blocks without a gate.`,
   R`SwiGLU against GEGLU: $0.003$. Too little to call one the winner.`]],
 ['rule', 'What the author says about the reason', R`Nothing certain. The paper offers no explanation for the success, and says so with a joke about “divine benevolence”.`],
 ['trap', R`“SwiGLU is proven best.” Shown is: in this setting, at equal size, gates helped by a few percent. Later large models adopted it, which is a good sign, but each of them changed many things at once.`],
 ['an', R`A recipe that tastes better in every kitchen where it was tried, and nobody can say exactly why.`],
 ['ck', { k: 'choice', q: R`Which comparison shows most directly that the gate matters and not the smooth function?`, o: [
   [R`Swish (1.683) against SwiGLU (1.636)`, true, R`The same function, once without and once with a gate.`],
   [R`ReLU against SwiGLU`, false, R`Function and gate change together.`],
   [R`SwiGLU against GEGLU`, false, R`Both have a gate.`]],
   hint: R`Change one thing only.`, sol: R`Same function, gate yes or no.` }]
]},
{ id: 'l10', lv: 3, title: 'Gradients through a gate', goal: 'Compute how a weight in each branch changes the output.', b: [
 ['p', R`One place of the block: $p=\operatorname{SiLU}(a)\cdot u$. By the product rule, learning reaches both branches.`],
 ['rule', 'The three slopes', R`$$\frac{\partial p}{\partial u}=\operatorname{SiLU}(a),\qquad\frac{\partial p}{\partial a}=u\cdot\operatorname{SiLU}'(a),\qquad\operatorname{SiLU}'(a)=\sigma(a)\big(1+a(1-\sigma(a))\big)$$`],
 ['ex', 'The second place in our example', R`$a=-1$, $u=2$, $x=[1,2]$. The loss is the sum of both outputs. The second place goes to the outputs with total weight $0+1 = 1$.`, [
   R`Value branch: weight $W_{\text{up}}[1,2]$ has slope $x_1\cdot\operatorname{SiLU}(-1) = 1\times(-0.2689) = -0.269$.`,
   R`Slope of SiLU at $-1$: $0.2689\,(1-1\cdot0.7311) = 0.0723$.`,
   R`Control branch: $x_1\cdot0.0723\cdot u = 0.0723\times2 = 0.145$.`,
   R`Check by a small nudge (<code>python3 lab.py gradcheck</code>): all 12 weights agree to less than $10^{-9}$ ✓`]],
 ['p', R`Compare ReGLU: at $a=-1$ both slopes would be exactly 0, and the place would learn nothing from this token. SiLU keeps a small signal alive.`],
 ['trap', R`If the value is exactly 0, the <b>control</b> learns nothing. If the control factor is 0, the <b>value</b> learns nothing. If both start at 0, the place stays dead. So do not initialise both with zeros.`],
 ['an', R`Two people turn one machine together. How much one person’s effort counts depends on what the other is doing.`],
 ['ck', { k: 'num', q: R`$a=0$, $u=6$. What is $\frac{\partial p}{\partial a}$?`, a: 3,
   hint: R`$\operatorname{SiLU}'(0)=\sigma(0)=0.5$`, sol: R`$6\times0.5 = 3$.`, miss: [[0, R`SiLU(0) is 0, but its slope is 0.5.`]] }]
]},
{ id: 'l11', lv: 2, title: 'SwiGLU in code', goal: 'Write the module and avoid three swaps.', b: [
 ['p', R`<pre class="code"><code>import torch.nn as nn
import torch.nn.functional as F

class SwiGLU(nn.Module):
    def __init__(self, d, h):
        super().__init__()
        self.gate = nn.Linear(d, h, bias=False)
        self.up = nn.Linear(d, h, bias=False)
        self.down = nn.Linear(h, d, bias=False)

    def forward(self, x):
        return self.down(
            F.silu(self.gate(x)) * self.up(x))</code></pre> In Llama’s code the same three are called <code>w1</code> (gate), <code>w3</code> (up) and <code>w2</code> (down). In Hugging Face: <code>gate_proj</code>, <code>up_proj</code>, <code>down_proj</code>.`],
 ['ex', 'Three quiet mistakes', R`All three run without an error message.`, [
   R`Gate and up swapped when loading: same shapes, wrong results. A trained model then writes nonsense.`,
   R`One large matrix for both, cut in two (<code>chunk(2, dim=-1)</code>): saves a call. But which half is the gate? Projects differ.`,
   R`Matrices set by hand: <code>nn.Linear</code> stores the weights as <code>(h, d)</code>, the transpose of the matrices in lesson 4. Copy <code>W.T</code>.`]],
 ['rule', 'Test against a known result', R`Put the matrices from lesson 4 into your module and expect $[5.3902,\,3.3902]$ for $[1,2]$. If you see something else, a branch is swapped or a matrix is transposed.`],
 ['trap', R`Checking only the shape of the output. All three mistakes give the right shape.`],
 ['an', R`Left and right shoe have the same size. You notice the swap only when walking.`],
 ['ck', { k: 'choice', q: R`Your module gives a different result from the reference, but all shapes fit. What do you try first?`, o: [
   [R`Swap gate and up, and check the transpose with the small example`, true, R`These are the mistakes that shapes do not reveal.`],
   [R`Train longer`, false, R`The calculation itself is different.`],
   [R`Double the width`, false, R`Then the weights would no longer fit.`]],
   hint: R`Which mistakes leave the shape unchanged?`, sol: R`Swapped branches and square-like transposes.` }]
]},
{ id: 'l12', lv: 4, title: 'What a gated unit can represent', goal: 'Analyse the function of one unit and its limits.', b: [
 ['p', R`Look at one unit from outside: $f(x)=\operatorname{SiLU}(w\cdot x)\,(v\cdot x)$, without bias.`],
 ['ex', 'Three regions', R`Follow $x$ along a direction with $w\cdot x=\alpha t$ and $v\cdot x=\beta t$, $\alpha\gt0$.`, [
   R`$t$ large: $\operatorname{SiLU}(\alpha t)\approx\alpha t$, so $f\approx\alpha\beta t^2$. It grows <b>quadratically</b>, not like ReLU.`,
   R`$t$ very negative: $f\approx0$.`,
   R`$t$ near 0: $\operatorname{SiLU}(\alpha t)\approx\frac{\alpha t}{2}$, so $f\approx\frac{\alpha\beta}2t^2$: flat at zero, slope 0.`]],
 ['rule', 'Consequences', R`(1) Doubling the input can quadruple the output. So the input should be normalised first (RMSNorm before the block, as in Llama). (2) Without bias a unit gives exactly 0 at $x=0$. (3) If $v=w$: $f=\operatorname{SiLU}(a)\cdot a\ge0$, a smooth detector.`],
 ['p', R`There is also a hidden symmetry: scale $v$ by $c$ and the way back by $1/c$, and nothing changes. The gate has no such freedom, because SiLU is not proportional. For weight decay this means: the penalty chooses a balance between value and way back, but it changes the behaviour of the gate.`],
 ['trap', R`Using 16-bit numbers with large activations. Because of the quadratic growth, a few places reach very large values. Such outliers are a known difficulty when compressing gated models to 8 or 4 bits.`],
 ['an', R`Two people push a swing in the same rhythm. The effect does not add up, it multiplies.`],
 ['ck', { k: 'num', q: R`In the region of large positive control you triple the input vector. By about what factor does the output of the unit grow?`, a: 9, l: '×',
   hint: R`Control and value both triple.`, sol: R`$3\times3 = 9$.`, miss: [[3, R`That would hold for a ReLU unit without a gate.`]] }]
]}
  ],
  practice: [
   [1, R`Compute $\operatorname{SiLU}(3)$ and $\operatorname{SiLU}(-3)$ with $\sigma(3)=0.9526$.`, R`$\sigma(-3) = 1-\sigma(3)$`, R`$2.858$ and $-3\times0.0474 = -0.142$.`],
   [1, R`Control 0, value 10. What does a SwiGLU place give, and what does a GLU place give?`, R`$\operatorname{SiLU}(0)$ and $\sigma(0)$.`, R`SwiGLU: $0\times10 = 0$. GLU: $0.5\times10 = 5$.`],
   [1, R`Which two parts make up one transformer layer, and which of them contains SwiGLU?`, R`Talking and thinking.`, R`Attention and the feed-forward block. SwiGLU is a form of the feed-forward block.`],
   [2, R`Compute the output for $x=[0,1]$ with the matrices from lesson 4.`, R`Second rows.`, R`Control $[0,0,2]$, value $[0,1,0]$. Product: $0,\;0\cdot1=0,\;1.7616\cdot0=0$. Output $[0,0]$. Two open possibilities, none used: where the gate is open there is no value.`],
   [2, R`$d=2{,}048$. Compute the fair gated width, round up to a multiple of 256, and give the number of weights compared with the simple block of width $4d$.`, R`$8192\cdot2/3 = 5461.3$`, R`$5461/256 = 21.3$, up to 22: $5{,}632$. Gated: $3\cdot2048\cdot5632 = 34{,}603{,}008$. Simple: $2\cdot2048\cdot8192 = 33{,}554{,}432$. 3.1% more.`],
   [2, R`Llama 7B has 32 layers. How many weights lie in the feed-forward blocks ($d=4096$, $h=11008$)? What share of 6.7 billion?`, R`$3dh$ per layer.`, R`$135{,}266{,}304\times32 = 4.33$ billion: about 65%. Measured by weights, most of the model sits here.`],
   [3, R`Show that the lowest point of SiLU satisfies $1+a(1-\sigma(a))=0$ and check $a=-1.278$.`, R`Set the slope to zero.`, R`$\operatorname{SiLU}' = \sigma+a\sigma(1-\sigma) = \sigma(1+a(1-\sigma))$. Since $\sigma\gt0$, the bracket must be zero. $\sigma(-1.278) = 0.2179$, so $1-1.278\cdot0.7821 = 0.0005\approx0$ ✓. Value: $-1.278\cdot0.2179 = -0.2785$.`],
   [3, R`A team replaces GELU by SwiGLU at the same hidden width and reports a loss of 2.10 in place of 2.14. Name two things to check.`, R`Weights and noise.`, R`(1) At the same width there are 50% more weights in the block. Compare with the width times 2/3, or with a GELU model of the same size. (2) How much does the loss vary between random starts? Also: was the learning rate tuned for both?`],
   [4, R`Build $x_1\cdot x_2$ from <b>two</b> SwiGLU units exactly. Hint: consider $\operatorname{SiLU}(a)-\operatorname{SiLU}(-a)$.`, R`$\sigma(a)+\sigma(-a)=1$`, R`$\operatorname{SiLU}(a)-\operatorname{SiLU}(-a) = a\sigma(a)+a\sigma(-a) = a$. So take unit 1 with control $x_1$, value $x_2$, and unit 2 with control $-x_1$, value $x_2$. Way back with weights $+1$ and $-1$: $\big(\operatorname{SiLU}(x_1)-\operatorname{SiLU}(-x_1)\big)x_2 = x_1x_2$. Exact, for all inputs. So SwiGLU with double width contains the bilinear block.`],
   [4, R`At the start, $x$ has $d$ independent entries with variance 1, and the weights of $W_{\text{gate}}$ and $W_{\text{up}}$ have variance $\frac1d$. Estimate the variance of the product at one place, and the variance the way back needs to give output variance 1.`, R`Control and value are both roughly normal with variance 1 and independent. $\mathbb E[\operatorname{SiLU}(a)^2]\approx0.36$.`, R`$a$ and $u$ are uncorrelated and, for large $d$, approximately independent. $\mathbb E[p] = \mathbb E[\operatorname{SiLU}(a)]\,\mathbb E[u] = 0$, and $\operatorname{Var}(p) = \mathbb E[\operatorname{SiLU}(a)^2]\,\mathbb E[u^2]\approx0.36$. An output adds up $h$ places with weights of variance $s^2$: $h\cdot0.36\,s^2 = 1$, so $s^2\approx\frac{2.8}{h}$. In practice it is chosen smaller, often divided by the number of layers, so that each block changes the running sum only a little at the start.`]
  ]
});
}
