{
COURSE.push({
  id: 'c1', num: '1', title: 'One neuron', blurb: 'What a single artificial neuron computes, how weights, bias and activation shape it, why it can only draw a straight line, and why XOR forces us to add a hidden layer.',
  lessons: [
    { id: 'l1', lv: 1, title: 'What a neuron computes', goal: 'Compute a neuron’s weighted sum from its inputs, weights and bias.', b: [
      ['p', R`An artificial <b>neuron</b> takes several numbers in and gives one number out. It multiplies each <b>input</b> by its own <b>weight</b>, adds the results, then adds one more number called the <b>bias</b>.`],
      ['an', R`A judge scoring a dish: taste counts double, presentation counts half, and the judge starts everyone with a small bonus. The inputs are the raw marks, the weights are how much each mark counts, and the bias is the starting bonus.`],
      ['rule', 'Weighted sum of a neuron', R`For inputs $x_1, \dots, x_n$, weights $w_1, \dots, w_n$ and bias $b$: $$z = x_1w_1 + x_2w_2 + \dots + x_nw_n + b.$$ The number $z$ is called the <b>pre-activation</b>.`],
      ['ex', 'Your note 05.01', R`Inputs $[2, -1]$, weights $[0.5, 1]$, bias $0.5$.`, [
        R`First input times first weight: $2 \times 0.5 = 1$.`,
        R`Second input times second weight: $-1 \times 1 = -1$.`,
        R`Add them and the bias: $1 + (-1) + 0.5 = 0.5$.`,
        R`So $z = 0.5$ ✓ (the note's table gives the same total).`]],
      ['trap', R`Forgetting the bias. The bias is added once, not multiplied by anything. Without it, an input of all zeros would always give $z = 0$.`],
      ['ck', { k: 'num', q: R`Keep weights $[0.5, 1]$ and bias $0.5$, but change the second input from $-1$ to $1$. What is $z$?`, a: 2.5,
        hint: R`Only the second product changes.`,
        sol: R`$2(0.5) + 1(1) + 0.5 = 1 + 1 + 0.5 = 2.5$.`,
        miss: [[2, R`You left out the bias $0.5$.`], [0.5, R`That is the old value; the second product is now $+1$, not $-1$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Weights and bias', goal: 'Say what the size and sign of a weight mean, and what the bias does.', b: [
      ['p', R`A large positive weight means "this input pushes the output up strongly". A negative weight means "this input pushes it down". A weight of zero means the neuron ignores that input. The bias shifts every output by the same amount, whatever the inputs are.`],
      ['an', R`Weights are volume knobs on a mixing desk, one per instrument; turning a knob below zero flips the instrument upside down. The bias is the master offset that lifts or lowers the whole mix.`],
      ['rule', 'Roles', R`• $|w_i|$ large: input $i$ matters a lot. • $w_i \lt 0$: input $i$ lowers $z$. • $b$: the value of $z$ when every input is $0$.`],
      ['ex', 'Choosing a bias', R`Weights $[1, 2]$. Which bias makes $z = 0$ exactly when the input is $[1, 2]$?`, [
        R`Weighted part: $1(1) + 2(2) = 5$.`,
        R`We need $5 + b = 0$, so $b = -5$.`,
        R`Check: $1 + 4 - 5 = 0$ ✓.`]],
      ['trap', R`Thinking a bigger weight always means a bigger output. If that input is negative, a bigger weight makes $z$ smaller.`],
      ['ck', { k: 'num', q: R`Weights $[3, -1]$. Which bias $b$ makes $z = 0$ at input $[1, 2]$?`, a: -1,
        hint: R`Compute the weighted part first, then cancel it.`,
        sol: R`$3(1) + (-1)(2) = 1$, so $b = -1$.`,
        miss: [[1, R`Right size, wrong sign: $1 + b = 0$ needs $b = -1$.`], [-5, R`The second weight is $-1$, so its product is $-2$, not $+2$.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Activation and ReLU', goal: 'Apply ReLU to a pre-activation and say what it does to negative values.', b: [
      ['p', R`After the weighted sum, a neuron applies an <b>activation function</b> to $z$. The most common one is <b>ReLU</b> (rectified linear unit): keep positive values, replace negative values with zero.`],
      ['an', R`ReLU is a one-way valve in a pipe. Water pushing forward flows through unchanged; water pushing backward is stopped completely.`],
      ['rule', 'ReLU', R`$$y = \mathrm{ReLU}(z) = \max(0, z).$$ For $z \gt 0$, $y = z$. For $z \le 0$, $y = 0$.`],
      ['viz', 'neuron', 'This is the note’s neuron. Lower the bias to −1 and watch z go negative and the output stop at 0. Then nudge an input a little: the output does not move.', { x: [2, -1], w: [0.5, 1], b: 0.5, act: 'relu' }],
      ['ex', 'Lowering the bias', R`Same neuron as before (inputs $[2, -1]$, weights $[0.5, 1]$), but bias $-1$.`, [
        R`$z = 1 - 1 - 1 = -1$.`,
        R`$\mathrm{ReLU}(-1) = 0$.`,
        R`In this region a small change to an input changes $z$ but not $y$: the output stays at $0$. ReLU bends the relationship; it does not just rescale it ✓.`]],
      ['trap', R`Thinking ReLU makes negative numbers positive (like absolute value). It does not: $\mathrm{ReLU}(-3) = 0$, not $3$.`],
      ['ck', { k: 'num', q: R`Inputs $[1, 3]$, weights $[2, -1]$, bias $0.5$. What does a ReLU neuron output?`, a: 0,
        hint: R`Compute $z$ first.`,
        sol: R`$z = 2 - 3 + 0.5 = -0.5$, and $\max(0, -0.5) = 0$.`,
        miss: [[-0.5, R`That is $z$. ReLU turns any negative $z$ into $0$.`], [0.5, R`ReLU does not flip the sign; it replaces negatives with zero.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Sigmoid and tanh', goal: 'Compute sigmoid and tanh outputs and their slopes, and say what range each produces.', b: [
      ['p', R`Two smooth activations appear everywhere. The <b>sigmoid</b> squeezes any number into the range 0 to 1, so it can be read as a probability. <b>tanh</b> squeezes into $-1$ to $1$ and is centred on zero.`],
      ['an', R`Both are dimmer switches with soft stops: turning the knob far in either direction barely changes the light once you are near fully on or fully off.`],
      ['rule', 'Formulas and slopes', R`$$\sigma(z) = \frac{1}{1 + e^{-z}},\qquad \sigma'(z) = \sigma(z)\,\bigl(1 - \sigma(z)\bigr)$$ $$\tanh z = \frac{e^{z} - e^{-z}}{e^{z} + e^{-z}} = 2\sigma(2z) - 1,\qquad \tanh'(z) = 1 - \tanh^2 z.$$ $\sigma(0) = 0.5$ and $\sigma'(0) = 0.25$; $\tanh 0 = 0$ and $\tanh'(0) = 1$.`],
      ['viz', 'fnplot', 'Drag x along the sigmoid: the slope is largest at 0 (where it is 0.25) and falls toward zero at both ends.', { f: 'sigmoid', mode: 'slope', xr: [-6, 6], yr: [-1.5, 1.5], ys: 0.5 }],
      ['ex', 'Sigmoid of ln 3', R`Compute $\sigma(\ln 3)$.`, [
        R`$e^{-\ln 3} = 1/3$.`,
        R`$\sigma = 1/(1 + 1/3) = 1/(4/3) = 0.75$.`,
        R`Slope there: $0.75 \times 0.25 = 0.1875$ ✓.`]],
      ['trap', R`Using sigmoid in hidden layers of a deep network and wondering why learning stalls. Its slope is at most $0.25$, so multiplying many of them makes the backward signal tiny (chapter 3).`],
      ['ck', { k: 'num', q: R`What is $\sigma'(0)$, the slope of the sigmoid at zero?`, a: 0.25,
        hint: R`Use $\sigma(1 - \sigma)$ with $\sigma(0) = 0.5$.`,
        sol: R`$0.5 \times 0.5 = 0.25$.`,
        miss: [[0.5, R`That is $\sigma(0)$, the value, not the slope.`], [1, R`That is the slope of $\tanh$ at zero.`]] }],
      ['ck', { k: 'choice', q: R`Which activation can output $-0.4$?`, o: [
        [R`tanh`, true, R`tanh ranges over $(-1, 1)$.`],
        [R`sigmoid`, false, R`Sigmoid outputs only values between 0 and 1.`],
        [R`ReLU`, false, R`ReLU never outputs a negative number.`]],
        hint: R`Check each range.`, sol: R`Only tanh is negative for negative inputs.` }]
    ]},
    { id: 'l5', lv: 2, title: 'The neuron as a dot product', goal: 'Write a neuron with any number of inputs as a dot product plus bias.', b: [
      ['p', R`Put the inputs in a vector $\mathbf x$ and the weights in a vector $\mathbf w$. The weighted sum is then the <b>dot product</b> $\mathbf w\cdot\mathbf x$: multiply matching entries and add. A neuron with a thousand inputs is the same formula.`],
      ['an', R`A shopping receipt: quantities times prices, added up, plus a fixed delivery fee. The quantities are the inputs, the prices are the weights, the fee is the bias.`],
      ['rule', 'Vector form', R`$$z = \mathbf w\cdot\mathbf x + b = \sum_{i=1}^{n} w_i x_i + b,\qquad y = f(z)$$ where $f$ is the activation.`],
      ['ex', 'Four inputs', R`$\mathbf x = [1, 2, 0, -1]$, $\mathbf w = [0.5, -1, 3, 2]$, $b = 1$, ReLU.`, [
        R`Products: $0.5,\ -2,\ 0,\ -2$.`,
        R`Sum: $-3.5$. Add the bias: $z = -2.5$.`,
        R`$\mathrm{ReLU}(-2.5) = 0$ ✓. The weight $3$ did nothing because its input is $0$.`]],
      ['trap', R`Mismatched lengths. $\mathbf w$ and $\mathbf x$ must have the same number of entries; there is exactly one weight per input.`],
      ['ck', { k: 'num', q: R`$\mathbf x = [2, 0, 1]$, $\mathbf w = [1, 5, -3]$, $b = 4$. What is $z$?`, a: 3,
        hint: R`$2 + 0 - 3 + 4$.`,
        sol: R`$2(1) + 0(5) + 1(-3) + 4 = 3$.`,
        miss: [[-1, R`You forgot to add the bias $4$.`], [8, R`The middle input is $0$, so the weight $5$ contributes nothing.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'A neuron draws a straight line', goal: 'Find the decision boundary of a threshold neuron and choose weights for AND and OR.', b: [
      ['p', R`Use the neuron as a yes/no classifier: answer 1 when $z \gt 0$, else 0. The inputs where $z = 0$ form the <b>decision boundary</b>. With two inputs, $w_1x_1 + w_2x_2 + b = 0$ is the equation of a straight line. The weight vector points to the side that answers 1.`],
      ['an', R`A fence across a field: everything on one side is "yes", everything on the other is "no". The weights set the fence’s direction, and the bias slides it without turning it.`],
      ['rule', 'Linear decision boundary', R`Predict 1 if $\mathbf w\cdot\mathbf x + b \gt 0$. The boundary $\mathbf w\cdot\mathbf x + b = 0$ is a line (a plane, or a hyperplane, in more dimensions) perpendicular to $\mathbf w$.`],
      ['viz', 'boundary', 'Start with AND: weights [1, 1], bias −1.5 get all four points. Click OR and slide only the bias to −0.5.', { gate: 'AND', w: [1, 1], b: -1.5 }],
      ['ex', 'AND with one neuron', R`Weights $[1, 1]$, bias $-1.5$.`, [
        R`$[0,0]$: $z = -1.5$ → 0. $[0,1]$ and $[1,0]$: $z = -0.5$ → 0.`,
        R`$[1,1]$: $z = 0.5$ → 1.`,
        R`That is AND ✓. Moving the bias to $-0.5$ gives $z = 0.5$ for one-hot inputs too, which is OR.`]],
      ['trap', R`Thinking the bias rotates the line. Only the weights change its direction; the bias moves it parallel to itself.`],
      ['ck', { k: 'num', q: R`With weights $[1, 1]$ and bias $-1.5$, what is $z$ at input $[1, 1]$?`, a: 0.5,
        hint: R`$1 + 1 - 1.5$.`,
        sol: R`$z = 0.5 \gt 0$, so the neuron answers 1.`,
        miss: [[2, R`Add the bias $-1.5$.`]] }],
      ['ck', { k: 'choice', q: R`Which weights and bias give NAND (1 except when both inputs are 1)?`, o: [
        [R`$\mathbf w = [-1, -1]$, $b = 1.5$`, true, R`$[1,1]$ gives $-0.5$ → 0; the others give $0.5$ or $1.5$ → 1.`],
        [R`$\mathbf w = [1, 1]$, $b = -1.5$`, false, R`That is AND, the opposite.`],
        [R`$\mathbf w = [-1, -1]$, $b = 0.5$`, false, R`Then $[0,1]$ gives $-0.5$ → 0, but NAND wants 1.`]],
        hint: R`Flip AND: negate everything.`, sol: R`Negating AND’s weights and bias flips every answer.` }]
    ]},
    { id: 'l7', lv: 2, title: 'Evaluating versus learning', goal: 'Separate the inputs a model is evaluated on from the parameters that learning changes.', b: [
      ['p', R`Changing an input just <b>evaluates</b> the same model on new data. <b>Learning</b> changes the <b>parameters</b> (weights and bias). To learn, we compare the output with a desired target using a <b>loss function</b>, then adjust the parameters to make the loss smaller. The program in note 05.01 has no target, no loss and no update, so it only calculates.`],
      ['an', R`A calculator versus a student. Typing new numbers into a calculator gives new answers, but the calculator never improves. A student compares answers with the marking scheme and changes how they work.`],
      ['rule', 'Two kinds of numbers', R`• <b>Inputs / data</b>: change from example to example. • <b>Parameters</b>: stay fixed while evaluating; change only during training, using a loss and its gradient.`],
      ['ex', 'What a training step needs', R`What must be added to the 05.01 program to make it learn?`, [
        R`A target, for example "this input should give 2".`,
        R`A loss, for example $(y - 2)^2$.`,
        R`A rule that changes $\mathbf w$ and $b$ to lower that loss (gradient descent, chapter 4) ✓.`]],
      ['trap', R`Calling a forward pass "training". A forward pass with hand-picked weights is a calculation; nothing is learned until parameters change in response to a loss.`],
      ['ck', { k: 'choice', q: R`Which of these is a parameter of a neuron?`, o: [
        [R`The bias $b$`, true, R`The bias is learned along with the weights.`],
        [R`The input $x_1$`, false, R`Inputs are data; they change per example, not by learning.`],
        [R`The output $y$`, false, R`The output is computed from inputs and parameters.`]],
        hint: R`What would training adjust?`, sol: R`Weights and biases are parameters.` }]
    ]},
    { id: 'l8', lv: 3, title: 'Why one neuron cannot do XOR', goal: 'Prove that no single threshold neuron computes XOR.', b: [
      ['p', R`<b>XOR</b> outputs 1 when the two inputs differ and 0 when they match. The 1-points, $[0,1]$ and $[1,0]$, sit on one diagonal of the square; the 0-points on the other. No straight line puts both diagonals on opposite sides.`],
      ['an', R`Two pairs of socks laid at the corners of a square, matching pairs on opposite corners. One straight cut of the scissors cannot separate the reds from the blues.`],
      ['rule', 'Not linearly separable', R`There are no $w_1, w_2, b$ with $b \le 0$, $\ w_2 + b \gt 0$, $\ w_1 + b \gt 0$ and $\ w_1 + w_2 + b \le 0$.`],
      ['viz', 'boundary', 'XOR is selected. Try every slider setting you like: the best any line can do is 3 of 4.', { gate: 'XOR', w: [1, 1], b: -0.5 }],
      ['ex', 'The proof', R`Suppose some neuron did compute XOR.`, [
        R`Inputs $[0,1]$ and $[1,0]$ must give 1: $w_2 + b \gt 0$ and $w_1 + b \gt 0$.`,
        R`Add them: $w_1 + w_2 + 2b \gt 0$, so $w_1 + w_2 + b \gt -b$.`,
        R`Input $[0,0]$ must give 0: $b \le 0$, so $-b \ge 0$, so $w_1 + w_2 + b \gt 0$.`,
        R`But $[1,1]$ must give 0: $w_1 + w_2 + b \le 0$. Contradiction ✓.`]],
      ['trap', R`Concluding that neural networks cannot learn XOR. Only a <b>single</b> neuron cannot. One hidden layer fixes it (next lesson).`],
      ['ck', { k: 'choice', q: R`Which of these can a single threshold neuron compute?`, o: [
        [R`OR`, true, R`One line separates $[0,0]$ from the other three corners.`],
        [R`XOR`, false, R`Proved impossible above.`],
        [R`XNOR (1 when inputs match)`, false, R`XNOR is XOR with the answers flipped; the same proof rules it out.`]],
        hint: R`Can one straight line split the 1s from the 0s?`, sol: R`Only OR is linearly separable here.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Two hidden neurons solve XOR', goal: 'Trace a two-layer ReLU network that computes XOR exactly.', b: [
      ['p', R`Add a <b>hidden layer</b>: neurons whose outputs feed another neuron instead of being the final answer. Two hidden ReLU neurons can bend the input space so that one final straight line works.`],
      ['an', R`Folding the paper. You cannot cut the two diagonals apart with one straight cut, but if you first fold the square along a diagonal, one cut does it.`],
      ['rule', 'A hand-built XOR network', R`$$h_1 = \mathrm{ReLU}(x_1 + x_2),\quad h_2 = \mathrm{ReLU}(x_1 + x_2 - 1),\quad y = h_1 - 2h_2.$$`],
      ['ex', 'Check all four inputs', R`Compute $h_1, h_2, y$ for each input.`, [
        R`$[0,0]$: $h_1 = 0$, $h_2 = 0$, $y = 0$.`,
        R`$[0,1]$ and $[1,0]$: $h_1 = 1$, $h_2 = \mathrm{ReLU}(0) = 0$, $y = 1$.`,
        R`$[1,1]$: $h_1 = 2$, $h_2 = 1$, $y = 2 - 2 = 0$.`,
        R`Outputs $0, 1, 1, 0$: XOR ✓.`]],
      ['trap', R`Thinking the hidden layer is just "more neurons in a row". Without the bend from ReLU, $h_1 - 2h_2$ would be a straight-line function of the inputs again (chapter 2 proves this).`],
      ['ck', { k: 'num', q: R`In this network, what is $h_1$ for input $[1, 1]$?`, a: 2,
        hint: R`$\mathrm{ReLU}(1 + 1)$.`,
        sol: R`$h_1 = 2$, $h_2 = 1$, and $y = 0$.`,
        miss: [[0, R`That is the final output $y$, not $h_1$.`], [1, R`That is $h_2$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Dead neurons and saturation', goal: 'Explain when an activation passes back almost no learning signal.', b: [
      ['p', R`Learning uses the <b>slope</b> of the activation. ReLU has slope 0 for every negative $z$: if a neuron’s $z$ is negative for every training input, it gets no signal and never changes. This is a <b>dead ReLU</b>. Sigmoid and tanh have the opposite problem far from zero: they <b>saturate</b>, and their slope is almost 0.`],
      ['an', R`A thermostat stuck in a closet that never warms up: whatever happens in the house, it reads the same, so it never adjusts.`],
      ['rule', 'Slopes', R`$\mathrm{ReLU}'(z) = 1$ for $z \gt 0$ and $0$ for $z \lt 0$. $\sigma'(z) \le 0.25$, and $\sigma'(5) \approx 0.0066$. <b>Leaky ReLU</b>, $\max(0.01z, z)$, keeps a small slope for negative $z$.`],
      ['ex', 'A saturated sigmoid', R`How much does $\sigma$ respond at $z = 5$?`, [
        R`$\sigma(5) \approx 0.99331$.`,
        R`$\sigma'(5) = 0.99331 \times 0.00669 \approx 0.0066$.`,
        R`That is about 38 times weaker than at $z = 0$ (slope $0.25$) ✓.`]],
      ['trap', R`Using a huge learning rate or a large negative bias at the start, which can push many ReLUs into the dead zone permanently.`],
      ['ck', { k: 'choice', q: R`A ReLU neuron has $z \lt 0$ for every training example. What happens to its weights during training?`, o: [
        [R`They stop changing, because the gradient through ReLU is 0.`, true, R`That is a dead ReLU.`],
        [R`They grow until $z$ becomes positive.`, false, R`Nothing pushes them: the gradient is exactly zero.`],
        [R`They flip sign automatically.`, false, R`No rule does that.`]],
        hint: R`What is the slope of ReLU for negative inputs?`, sol: R`Zero slope means zero gradient, so no update.` }]
    ]},
    { id: 'l11', lv: 4, title: 'Modern activations: GELU, SiLU and SwiGLU', goal: 'Compute GELU and SiLU and say why language models use gated activations.', b: [
      ['p', R`Large models mostly use smooth relatives of ReLU. <b>SiLU</b> (also called swish) multiplies the input by its own sigmoid. <b>GELU</b> multiplies the input by the chance that a standard normal variable is below it. Both are close to ReLU for large $|z|$ but smooth near 0 and slightly negative for small negative $z$. <b>SwiGLU</b>, used in Llama-style models, multiplies two linear projections, one passed through SiLU, so one branch acts as a gate on the other.`],
      ['an', R`A gate valve with a soft handle: instead of slamming shut at zero, it closes gradually, and in SwiGLU a second pipe decides how far the first one opens.`],
      ['rule', 'Definitions', R`$$\mathrm{SiLU}(z) = z\,\sigma(z),\qquad \mathrm{GELU}(z) = z\,\Phi(z),$$ $$\mathrm{SwiGLU}(\mathbf x) = \bigl(\mathrm{SiLU}(\mathbf xW_1) \odot \mathbf xW_3\bigr)W_2,$$ where $\Phi$ is the standard normal cumulative distribution and $\odot$ multiplies entry by entry.`],
      ['ex', 'Values at 1 and −1', R`Compute SiLU and GELU at $z = 1$, and SiLU at $z = -1$.`, [
        R`$\mathrm{SiLU}(1) = 1 \times \sigma(1) = 0.7311$.`,
        R`$\mathrm{GELU}(1) = 1 \times \Phi(1) = 0.8413$.`,
        R`$\mathrm{SiLU}(-1) = -1 \times 0.2689 = -0.2689$: slightly negative, unlike ReLU ✓.`]],
      ['trap', R`Counting a SwiGLU feed-forward block like a ReLU one. It has three weight matrices, not two, so models shrink its hidden width (often to about $\tfrac{8}{3}d$ instead of $4d$) to keep the parameter count similar.`],
      ['ck', { k: 'num', q: R`Compute $\mathrm{SiLU}(2) = 2\,\sigma(2)$ to 2 decimal places.`, a: 1.76,
        hint: R`$\sigma(2) = 1/(1 + e^{-2}) \approx 0.8808$.`,
        sol: R`$2 \times 0.8808 = 1.7616 \approx 1.76$.`,
        miss: [[0.88, R`That is $\sigma(2)$; multiply by $z = 2$.`], [2, R`That is ReLU(2). SiLU is a little below it.`]] }]
    ]}
  ],
  practice: [
    [1, R`A neuron has inputs $[3, 1]$, weights $[-1, 2]$ and bias $0.5$. Find $z$, the ReLU output and the sigmoid output.`, R`Weighted sum, then each activation.`, R`$z = -3 + 2 + 0.5 = -0.5$. ReLU gives $0$. Sigmoid gives $1/(1 + e^{0.5}) \approx 0.3775$.`],
    [1, R`With weights $[2, 2]$, which bias makes $z = 0$ at input $[1, 1]$?`, R`The weighted part is $4$.`, R`$4 + b = 0$, so $b = -4$.`],
    [2, R`Build NOT (one input: output 1 for input 0, 0 for input 1) with one threshold neuron.`, R`You need $z \gt 0$ at $x = 0$ and $z \le 0$ at $x = 1$.`, R`Take $w = -1$, $b = 0.5$: $x = 0$ gives $0.5$ → 1; $x = 1$ gives $-0.5$ → 0.`],
    [2, R`A tanh neuron has inputs $[1, 0]$, weights $[1, 1]$ and bias $0$. Find its output and its slope at that point.`, R`$z = 1$.`, R`$\tanh 1 \approx 0.7616$. Slope $1 - 0.7616^2 \approx 0.42$.`],
    [2, R`Show that $\sigma'(z) = \sigma(z)(1 - \sigma(z))$.`, R`Differentiate $(1 + e^{-z})^{-1}$ with the chain rule.`, R`$\sigma' = e^{-z}/(1 + e^{-z})^2 = \frac{1}{1 + e^{-z}}\cdot\frac{e^{-z}}{1 + e^{-z}}$. The second factor is $1 - \frac{1}{1 + e^{-z}} = 1 - \sigma$. So $\sigma' = \sigma(1 - \sigma)$.`],
    [3, R`Build XOR from three threshold neurons using OR, NAND and AND.`, R`XOR is 1 exactly when at least one input is 1 and not both are.`, R`Hidden: $h_1 = \mathrm{OR}$ (weights $[1,1]$, bias $-0.5$), $h_2 = \mathrm{NAND}$ (weights $[-1,-1]$, bias $1.5$). Output: $\mathrm{AND}(h_1, h_2)$ (weights $[1,1]$, bias $-1.5$). Check $[1,1]$: $h_1 = 1$, $h_2 = 0$, output 0 ✓; $[0,1]$: $h_1 = 1$, $h_2 = 1$, output 1 ✓.`],
    [3, R`Show that $\tanh z = 2\sigma(2z) - 1$.`, R`Write $2\sigma(2z) - 1 = \frac{2 - (1 + e^{-2z})}{1 + e^{-2z}}$.`, R`$= \frac{1 - e^{-2z}}{1 + e^{-2z}}$. Multiply top and bottom by $e^{z}$: $\frac{e^z - e^{-z}}{e^z + e^{-z}} = \tanh z$.`],
    [3, R`Of the 16 possible functions from two binary inputs to one binary output, how many can a single threshold neuron compute?`, R`Which ones put the 1-corners and 0-corners on opposite sides of a line?`, R`All except XOR and XNOR: $14$. The constant functions use $\mathbf w = \mathbf 0$ with $b \gt 0$ or $b \le 0$; every other non-XOR pattern has a separating line.`],
    [4, R`Show that $|x| = \mathrm{ReLU}(x) + \mathrm{ReLU}(-x)$ and $\max(a, b) = a + \mathrm{ReLU}(b - a)$. Why does this mean small ReLU networks can compute maxima, as in max-pooling?`, R`Split into cases by sign.`, R`For $x \ge 0$ the right side is $x + 0$; for $x \lt 0$ it is $0 + (-x)$. For the max: if $b \gt a$, $a + (b - a) = b$; otherwise $a + 0 = a$. Each is one ReLU layer plus a linear combination, so a ReLU network computes maxima exactly.`],
    [4, R`A sigmoid neuron trained with binary cross-entropy is logistic regression. Show that if the training data can be split perfectly by a line, the loss has no finite minimiser.`, R`Take a separating $\mathbf w^*, b^*$ and scale it by $c \gt 0$.`, R`For the scaled parameters every example’s margin grows with $c$, so each loss term $\log(1 + e^{-c\,m_i})$ with $m_i \gt 0$ falls toward $0$ as $c \to \infty$. The loss is always positive, so its infimum $0$ is never reached: the weights grow without bound. This is why regularisation or early stopping is used on separable data.`]
  ]
});
}
