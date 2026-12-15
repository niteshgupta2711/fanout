{
COURSE.push({
  id: 'c1', num: '1', title: 'Functions and reading equations', blurb: 'What a function is, how parameters turn it into a model, and how to read the sums and probabilities that fill AI papers.',
  lessons: [
    { id: 'l1', lv: 1, title: 'A function turns an input into one output', goal: 'Read f(x) notation and evaluate a rule at any input.', b: [
      ['p', R`Give a rule the number 2. It doubles it and adds 1, and hands back 5. Give it 3 and it hands back 7. A rule like this, which gives <b>exactly one output for each allowed input</b>, is a <b>function</b>. We give it a name, usually $f$, and write $$f(x) = 2x + 1.$$`],
      ['an', R`A function is a vending machine. You press a button (the input) and exactly one item drops out (the output). Press the same button tomorrow and you get the same item. A machine that sometimes drops a cola and sometimes a juice for the same button is broken: it is not a function.`],
      ['rule', 'Function notation', R`$f(x)$ means "the output of $f$ when the input is $x$". It does <b>not</b> mean $f$ times $x$. To evaluate, replace every $x$ in the rule by the input: $f(3) = 2\cdot 3 + 1 = 7$.`],
      ['viz', 'fnplot', 'Move the input slider. The red dot climbs the line, and the dashed guides read off the output. Try a negative input before you look.', { f: 'affine', w: 2, b: 1, x: 2, note: 'The same rule handles every input, negative ones included.' }],
      ['ex', 'A negative input', R`Evaluate $f(-1)$ for $f(x) = 2x + 1$.`, [
        R`Replace $x$ by $-1$: $f(-1) = 2\cdot(-1) + 1$.`,
        R`Double first: $2\cdot(-1) = -2$.`,
        R`Add 1: $-2 + 1 = -1$. So $f(-1) = -1$ ✓ (the slider agrees).`]],
      ['trap', R`Reading $f(x)$ as a product. In $f(3)$ there is no multiplication by $f$; it just says "feed 3 into $f$". By contrast $2x$ really does mean $2$ times $x$.`],
      ['ck', { k: 'num', q: R`For $f(x) = 2x + 1$, what is $f(4)$?`, a: 9, hint: R`Double 4, then add 1.`, sol: R`$f(4) = 2\cdot4 + 1 = 9$.`, miss: [[8, R`You doubled but forgot to add 1.`], [10, R`You added 1 before doubling. The rule doubles first: $2\cdot4 + 1$.`]] }],
      ['ck', { k: 'choice', q: R`Does "take $x$ and return either $x + 1$ or $x - 1$, without saying which" define a function of $x$?`, o: [
        [R`No: one input could give two different outputs.`, true, R`Right. A function must give exactly one output per input.`],
        [R`Yes: both outputs are numbers.`, false, R`Being numbers is not enough; the rule must pick one output for each input.`],
        [R`Yes, as long as $x$ is positive.`, false, R`The sign of $x$ does not fix the ambiguity; the rule still allows two answers.`]],
        hint: R`Check the definition: how many outputs may one input have?`, sol: R`It is not a function, because the input 0 could return 1 or $-1$. A function needs exactly one output per input.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Domain and shared outputs', goal: 'Say which inputs a rule allows and recognise that different inputs may share an output.', b: [
      ['p', R`Try $g(x) = x^2$. Both $2$ and $-2$ give $4$. That is fine: each input still has one answer; two inputs just happen to share it. What is <b>not</b> allowed is one input with two answers.`],
      ['p', R`Some rules cannot accept every number. $1/x$ breaks at $x = 0$ (you cannot divide by zero), and $\sqrt{x}$ needs $x \ge 0$ if we stay with real numbers. The set of allowed inputs is the <b>domain</b>.`],
      ['an', R`A domain is the list of buttons that actually exist on the vending machine. Pressing a button that is not there (dividing by zero) is not a wrong answer; it is not a question the machine accepts.`],
      ['rule', 'Domain', R`The <b>domain</b> of a function is the set of inputs for which the rule is defined. Over the real numbers: $1/x$ has domain "all $x \neq 0$"; $\sqrt{x}$ has domain $x \ge 0$; $\ln x$ has domain $x > 0$.`],
      ['viz', 'fnplot', 'Inputs 2 and −2 land at the same height. Slide x between them.', { f: 'square', x: 2, yr: [-1, 10], note: 'Mirror-image inputs share an output. Still a function.' }],
      ['ex', 'Domain of a model piece', R`What is the domain of $h(x) = \dfrac{1}{x - 3}$?`, [
        R`Division fails only when the bottom is $0$.`,
        R`$x - 3 = 0$ exactly when $x = 3$.`,
        R`So the domain is every real number except $3$ ✓ (try $x = 3.001$: the output is huge, $1000$).`]],
      ['trap', R`Thinking a function must be one-to-one. $x^2$, ReLU and softmax all send different inputs to the same output. "Function" only forbids one input having several outputs.`],
      ['ck', { k: 'num', q: R`For $g(x) = x^2$, find $g(-3)$.`, a: 9, hint: R`Square means multiply the number by itself, sign included.`, sol: R`$(-3)\cdot(-3) = 9$.`, miss: [[-9, R`$(-3)^2$ multiplies two negatives, which gives a positive. $-9$ would be $-(3^2)$.`]] }],
      ['ck', { k: 'choice', q: R`Which input is outside the domain of $\ln(x - 1)$ over the real numbers?`, o: [
        [R`$x = 1$`, true, R`Right: $\ln 0$ is undefined. You need $x - 1 > 0$, so $x > 1$.`],
        [R`$x = 2$`, false, R`$\ln(1) = 0$ is defined.`],
        [R`$x = 10$`, false, R`$\ln 9$ is defined.`]],
        hint: R`$\ln$ needs a strictly positive input.`, sol: R`Need $x - 1 > 0$, so $x > 1$. The value $x = 1$ gives $\ln 0$, which is undefined.` }]
    ]},
    { id: 'l3', lv: 1, title: 'Parameters turn a rule into a model', goal: 'Separate inputs from parameters in f(x) = wx + b and predict how changing a parameter changes the rule.', b: [
      ['p', R`Write our rule as $f(x) = wx + b$. Here $x$ is the <b>input</b>, and $w$ and $b$ are <b>parameters</b>: numbers we choose. With $w = 2$ and $b = 1$ it is exactly the earlier rule. $w$ is called the <b>weight</b>, $b$ the <b>bias</b>. <b>Learning</b> means adjusting parameters using examples; for now we keep them fixed.`],
      ['an', R`The input is the dish you hand the chef; the parameters are the chef's recipe settings (how much salt, how long in the oven). Change the dish and you get a different meal from the same recipe. Change the settings and every future meal changes.`],
      ['rule', 'Input versus parameter', R`In $f(x) = wx + b$: $x$ varies from example to example; $w$ and $b$ stay fixed while the model runs and change only when the model is trained. $w$ sets the slope (how strongly the output responds to $x$); $b$ sets the output at $x = 0$.`],
      ['viz', 'fnplot', 'Drag w and b. The whole line changes. Then move only x: the line stays put.', { f: 'affine', w: 2, b: 1, x: 3 }],
      ['p', R`The same calculation in Python:`],
      ['p', R`<pre class="code"><code>def predict(x, w=2, b=1):
    return w * x + b

print(predict(3))        # 7
print(predict(3, w=4))   # 13</code></pre>The input stayed at 3; changing a parameter changed the rule.`],
      ['ex', 'Same input, new parameters', R`With $w = -1$ and $b = 4$, what does the model predict for $x = 3$?`, [
        R`Substitute: $f(3) = (-1)\cdot3 + 4$.`,
        R`$-3 + 4 = 1$.`,
        R`Check against intuition: a negative weight makes bigger inputs give smaller outputs ✓.`]],
      ['trap', R`Calling $x$ a parameter. Parameters are what training adjusts; the input is data. In a neural network the parameters are the millions of weights; the inputs are the pixels or tokens you feed in.`],
      ['ck', { k: 'num', q: R`With $w = 4$, $b = -2$, what is $f(0.5)$ for $f(x) = wx + b$?`, a: 0, hint: R`Multiply first, then add the bias.`, sol: R`$4\cdot0.5 - 2 = 2 - 2 = 0$.`, miss: [[2, R`You forgot the bias $b = -2$.`], [4, R`You added 2 instead of subtracting: $b = -2$.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Linear versus affine', goal: 'Tell a linear map from an affine one and test linearity with two quick checks.', b: [
      ['p', R`School algebra calls $2x + 1$ a "linear function" because its graph is a straight line. Linear algebra is stricter. A <b>linear</b> map has no offset: $f(x) = wx$. Add an offset and it is <b>affine</b>: $f(x) = wx + b$.`],
      ['an', R`A linear map is a zoom lens fixed at the origin: it stretches everything but leaves the centre where it is. An affine map is the same zoom followed by sliding the whole picture over by $b$.`],
      ['rule', 'The two linearity checks', R`$f$ is linear exactly when, for all inputs $x, y$ and numbers $c$:<br>• $f(x + y) = f(x) + f(y)$ (additivity)<br>• $f(cx) = c\,f(x)$ (scaling).<br>A quick red flag: a linear map always has $f(0) = 0$. Since $2\cdot0 + 1 = 1$, the map $2x + 1$ is affine, not linear.`],
      ['ex', 'Run the checks', R`Is $f(x) = 2x + 1$ additive?`, [
        R`Left side: $f(1 + 2) = f(3) = 7$.`,
        R`Right side: $f(1) + f(2) = 3 + 5 = 8$.`,
        R`$7 \neq 8$, so additivity fails ✗: the bias got counted twice. With $b = 0$ both sides would be $6$ ✓.`]],
      ['trap', R`Saying "a neural network layer is linear" when it computes $Wx + b$. Strictly it is affine. The difference matters in proofs (affine maps do not send 0 to 0), but the bias is easy to absorb: append a constant $1$ to $x$ and put $b$ into $W$.`],
      ['ck', { k: 'choice', q: R`Which map is linear (in the strict sense)?`, o: [
        [R`$f(x) = -3x$`, true, R`Yes: no offset, so both checks pass.`],
        [R`$f(x) = 3x - 1$`, false, R`The $-1$ offset makes it affine: $f(0) = -1 \neq 0$.`],
        [R`$f(x) = x^2$`, false, R`$f(2x) = 4x^2 \neq 2x^2$, so scaling fails. It is not even a straight line.`]],
        hint: R`Check $f(0)$ first, then the scaling rule.`, sol: R`Only $-3x$ passes. $3x - 1$ has $f(0) = -1$; $x^2$ fails scaling.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Composing functions', goal: 'Evaluate f(g(x)) from the inside out and see that order matters.', b: [
      ['p', R`A neural network is many functions applied one after another: the output of one becomes the input of the next. This chaining is <b>composition</b>, written $f(g(x))$ or $(f\circ g)(x)$: first apply $g$, then feed the result to $f$.`],
      ['an', R`Composition is an assembly line. Station $g$ cuts the wood, station $f$ paints it. Paint-then-cut gives a different product from cut-then-paint.`],
      ['rule', 'Composition', R`$(f\circ g)(x) = f(g(x))$. Work from the <b>inside out</b>. In general $f(g(x)) \neq g(f(x))$.`],
      ['ex', 'Both orders', R`Let $f(x) = 2x + 1$ and $g(x) = x^2$. Compute $f(g(3))$ and $g(f(3))$.`, [
        R`Inside first: $g(3) = 9$.`,
        R`Then $f(9) = 19$. So $f(g(3)) = 19$.`,
        R`Other order: $f(3) = 7$, then $g(7) = 49$.`,
        R`$19 \neq 49$ ✓: order matters.`]],
      ['trap', R`Evaluating left to right as you read. In $f(g(x))$ the function written first, $f$, is applied <b>last</b>. The same holds for matrices: in $ABx$, $B$ acts on $x$ first.`],
      ['ck', { k: 'num', q: R`With $f(x) = 2x + 1$ and $g(x) = x^2$, find $g(f(-1))$.`, a: 1, hint: R`Inside first: $f(-1)$.`, sol: R`$f(-1) = -1$, then $g(-1) = 1$.`, miss: [[3, R`That is $f(g(-1)) = f(1) = 3$: you applied them in the wrong order.`]] }],
      ['ck', { k: 'num', q: R`A two-layer "network" computes $h(x) = 3\,(2x + 1) - 4$. What is the slope of $h$ (the number multiplying $x$ after you simplify)?`, a: 6, hint: R`Expand: $3\cdot2x + 3\cdot1 - 4$.`, sol: R`$h(x) = 6x + 3 - 4 = 6x - 1$. Slope $6$, offset $-1$. Two affine maps compose to one affine map.`, miss: [[5, R`Slopes multiply under composition ($3\times2$); they do not add.`], [-1, R`$-1$ is the offset. The slope is the coefficient of $x$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Reading subscripts and sums', goal: 'Expand a sigma sum and read subscripted variables as entries of a list.', b: [
      ['p', R`Papers rarely write "add up these numbers". They write $\sum$. A <b>subscript</b> picks one entry from a list: $x_1$ is the first input, $x_i$ the $i$-th. A <b>summation</b> $\sum_{i=1}^{N} a_i$ means $a_1 + a_2 + \dots + a_N$.`],
      ['an', R`$\sum$ is a for-loop written in one symbol. The bottom says where the counter starts, the top where it stops, and the expression on the right is what you add on each pass.`],
      ['rule', 'Sigma notation', R`$$\sum_{i=1}^{N} a_i = a_1 + a_2 + \dots + a_N.$$ The letter $i$ is a dummy index: $\sum_i a_i$ and $\sum_k a_k$ mean the same. Constants factor out: $\sum_i c\,a_i = c\sum_i a_i$. Sums split: $\sum_i (a_i + b_i) = \sum_i a_i + \sum_i b_i$.`],
      ['p', R`The same idea in Python: <pre class="code"><code>total = 0
for i in range(1, N + 1):
    total += a[i]</code></pre>`],
      ['ex', 'Expand and compute', R`Compute $\sum_{i=1}^{3} (2i - 1)$.`, [
        R`$i = 1$: $2\cdot1 - 1 = 1$.`,
        R`$i = 2$: $3$. $\ i = 3$: $5$.`,
        R`Add: $1 + 3 + 5 = 9$ ✓ (the first three odd numbers sum to $3^2$).`]],
      ['trap', R`Forgetting that the index starts where the bottom says. $\sum_{i=0}^{3}$ has four terms, not three. Python's <code>range(3)</code> is $i = 0, 1, 2$: off-by-one errors live here.`],
      ['ck', { k: 'num', q: R`Compute $\sum_{i=1}^{3} i^2$.`, a: 14, hint: R`$1 + 4 + 9$.`, sol: R`$1^2 + 2^2 + 3^2 = 1 + 4 + 9 = 14$.`, miss: [[36, R`That is $(1 + 2 + 3)^2$. Square each term first, then add.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Mean squared error by hand', goal: 'Evaluate a loss like (1/N) Σ (w xᵢ + b − yᵢ)² by working from the innermost operation outward.', b: [
      ['p', R`Here is the error score (the <b>loss</b>) for the model $wx + b$: $$L(w, b) = \frac{1}{N}\sum_{i=1}^{N} (w x_i + b - y_i)^2.$$ Do not swallow it whole. Read the <b>innermost</b> piece first: $w x_i + b$ is the prediction for example $i$; minus the target $y_i$ gives the error; squaring makes every error count positively; $\sum$ adds them; $\tfrac1N$ turns the total into an average. This is <b>mean squared error</b> (MSE).`],
      ['an', R`An equation is an onion: peel from the inside. Prediction, then error, then square, then total, then average. Each layer is one small job.`],
      ['rule', 'Reading recipe for any equation', R`1. Name every symbol: input, target, parameter, output.<br>2. Pick the smallest valid example (two data points).<br>3. Compute from the innermost operation outward.<br>4. Track what is a number and what is a list (array).`],
      ['ex', 'Two examples', R`Data: input $1$ with target $3$, input $2$ with target $5$. Use $w = 2$, $b = 0$.`, [
        R`Predictions: $2\cdot1 + 0 = 2$ and $2\cdot2 + 0 = 4$.`,
        R`Errors: $2 - 3 = -1$ and $4 - 5 = -1$. Squares: $1$ and $1$.`,
        R`Sum $= 2$, and $N = 2$, so $L = 1$.`,
        R`Now set $b = 1$: predictions $3$ and $5$ match the targets exactly, so $L = 0$ ✓.`]],
      ['trap', R`Concluding the model is perfect because training error is 0. Zero error describes these two examples only. On unseen inputs the model can still be wrong. That gap is the whole reason we keep separate test data.`],
      ['ck', { k: 'num', q: R`Same data (inputs $1, 2$; targets $3, 5$). With $w = 1$, $b = 1$, what is the MSE?`, a: 2.5, hint: R`Predictions are $2$ and $3$.`, sol: R`Errors $2 - 3 = -1$ and $3 - 5 = -2$. Squares $1$ and $4$, sum $5$, divide by $N = 2$: $L = 2.5$.`, miss: [[5, R`You found the sum of squares but forgot to divide by $N = 2$.`], [1.5, R`You averaged the absolute errors ($1$ and $2$). MSE squares them first.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Probability rules for model outputs', goal: 'Use the and/or rules to combine probabilities and spot when events are independent.', b: [
      ['p', R`A <b>probability</b> is a number from $0$ (never) to $1$ (certain). A classifier outputs probabilities; a language model outputs a probability for every possible next token. Two rules combine them.`],
      ['an', R`Think of probability as the fraction of a pie. "A or B" is the area covered by either slice, so you must not count the overlap twice. "A and B" is the overlap itself.`],
      ['rule', 'Or, and, not', R`• Not: $P(\text{not } A) = 1 - P(A)$.<br>• Or: $P(A \text{ or } B) = P(A) + P(B) - P(A \text{ and } B)$.<br>• And, when $A$ and $B$ are <b>independent</b> (one tells you nothing about the other): $P(A \text{ and } B) = P(A)\,P(B)$.<br>• Mutually exclusive outcomes (cannot both happen) have $P(A\text{ and } B) = 0$, so their probabilities just add. All outcomes of one model output sum to 1.`],
      ['ex', 'Two independent coin flips', R`A coin lands heads with probability $0.5$. Flip it twice. What is the probability of at least one head?`, [
        R`Complement: "at least one head" is "not (two tails)".`,
        R`Two tails: $0.5\cdot0.5 = 0.25$ (independent flips).`,
        R`So $1 - 0.25 = 0.75$.`,
        R`Check with the or-rule: $0.5 + 0.5 - 0.25 = 0.75$ ✓.`]],
      ['trap', R`Adding probabilities of overlapping events. $P(\text{head on flip 1}) + P(\text{head on flip 2}) = 1$, which would claim a head is certain. The overlap (both heads) was counted twice.`],
      ['ck', { k: 'num', q: R`A model's next-token probabilities are: "cat" $0.5$, "dog" $0.3$, everything else $0.2$. What is the probability the next token is "cat" or "dog"?`, a: 0.8, hint: R`One token cannot be both: the events are mutually exclusive.`, sol: R`They cannot both happen, so add: $0.5 + 0.3 = 0.8$.`, miss: [[0.15, R`$0.5\times0.3$ would be the chance of two separate draws giving cat then dog, not of one token being either.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Expected value, conditional probability and next tokens', goal: 'Compute an expected value, a conditional probability, and the probability of a whole token sequence.', b: [
      ['p', R`The <b>expected value</b> of a random quantity is its probability-weighted average: what you would get on average over many repeats. A <b>conditional probability</b> $P(A \mid B)$ is the probability of $A$ once you know $B$ happened.`],
      ['an', R`Expected value is the balance point of a seesaw loaded with each outcome's weight. Conditioning is zooming into the part of the pie where $B$ happened and asking what fraction of that part is also $A$.`],
      ['rule', 'Three formulas', R`• $\mathbb E[X] = \sum_x x\,P(X = x)$.<br>• $P(A \mid B) = \dfrac{P(A \text{ and } B)}{P(B)}$, for $P(B) > 0$.<br>• Chain rule of probability: $P(t_1, t_2, \dots, t_n) = P(t_1)\,P(t_2 \mid t_1)\cdots P(t_n \mid t_1,\dots,t_{n-1})$. This is exactly how a language model scores a sentence: one conditional next-token probability per position, multiplied.`],
      ['ex', 'Score a two-token reply', R`A model gives $P(\text{"the"}) = 0.2$ at the first position, and $P(\text{"cat"} \mid \text{"the"}) = 0.1$ at the second. How likely is the reply "the cat"?`, [
        R`Chain rule: $P(\text{the, cat}) = P(\text{the})\cdot P(\text{cat}\mid\text{the})$.`,
        R`$0.2 \times 0.1 = 0.02$.`,
        R`Long replies multiply many numbers below 1, so models add <b>log</b> probabilities instead: $\ln 0.2 + \ln 0.1 \approx -3.91$, and $e^{-3.91} \approx 0.02$ ✓.`]],
      ['trap', R`Confusing $P(A \mid B)$ with $P(B \mid A)$. The chance a spam email contains "free" is not the chance an email containing "free" is spam. Bayes' rule, $P(A\mid B) = P(B\mid A)P(A)/P(B)$, converts one into the other.`],
      ['ck', { k: 'num', q: R`A fair six-sided die shows $1$ to $6$. What is its expected value?`, a: 3.5, hint: R`Each face has probability $1/6$.`, sol: R`$(1 + 2 + 3 + 4 + 5 + 6)/6 = 21/6 = 3.5$. An expected value need not be a possible outcome.`, miss: [[21, R`That is the sum of the faces; weight each by $1/6$.`]] }],
      ['ck', { k: 'num', q: R`In a dataset, 30% of emails are spam, and 12% are both spam and contain "free". What is $P(\text{contains free} \mid \text{spam})$?`, a: 0.4, hint: R`Divide the "both" probability by the probability of the condition.`, sol: R`$0.12 / 0.30 = 0.4$.`, miss: [[0.036, R`You multiplied. Conditioning divides by $P(\text{spam})$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Why networks need nonlinear functions', goal: 'Prove that stacked affine layers collapse to one affine layer, and name the nonlinear functions that prevent it.', b: [
      ['p', R`If every layer were affine, depth would buy nothing: a stack of affine maps is a single affine map. Networks insert a <b>nonlinear</b> function, the <b>activation</b>, after each layer so the stack can bend.`],
      ['rule', 'Affine maps are closed under composition', R`If $g(x) = w_1 x + b_1$ and $f(u) = w_2 u + b_2$, then $$f(g(x)) = w_2(w_1x + b_1) + b_2 = (w_2w_1)\,x + (w_2b_1 + b_2).$$ Still the form $wx + b$. The same holds for matrices: $W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)$.`],
      ['rule', 'Common activations', R`• ReLU: $\max(0, x)$, range $[0, \infty)$.<br>• Sigmoid: $\sigma(x) = 1/(1 + e^{-x})$, range $(0, 1)$.<br>• tanh: range $(-1, 1)$, and $\tanh(x) = 2\sigma(2x) - 1$.<br>• Softplus $\ln(1 + e^x)$, a smooth ReLU; GELU and SiLU ($x\,\sigma(x)$) in modern transformers.`],
      ['viz', 'fnplot', 'ReLU bends at 0. Move x across the kink: the output is either 0 or x itself.', { f: 'relu', x: 1, yr: [-2, 4], xr: [-4, 4], note: 'One kink is enough: sums of shifted ReLUs can build any piecewise-linear curve.' }],
      ['ex', 'Collapse two layers', R`Layer 1: $2x + 1$. Layer 2: $3u - 4$. Find the single equivalent map, then insert ReLU between them and evaluate at $x = -1$.`, [
        R`Without ReLU: $3(2x + 1) - 4 = 6x - 1$. One affine map.`,
        R`With ReLU at $x = -1$: layer 1 gives $-1$, ReLU gives $0$, layer 2 gives $3\cdot0 - 4 = -4$.`,
        R`The collapsed map would give $6(-1) - 1 = -7$. Different ✓: the nonlinearity changed what the stack can compute.`]],
      ['trap', R`Believing any nonlinearity is fine. Sigmoid and tanh flatten for large $|x|$, so their slopes nearly vanish and deep stacks learn slowly (chapter 4). That is one reason ReLU-family activations took over.`],
      ['ck', { k: 'choice', q: R`A 10-layer network uses no activation functions. What can it represent?`, o: [
        [R`Exactly the affine maps $Wx + b$, the same as one layer.`, true, R`Right: the composition collapses.`],
        [R`Any continuous function, given enough width.`, false, R`That universal-approximation result needs a nonlinear activation.`],
        [R`Polynomials of degree 10.`, false, R`Multiplying weights never multiplies inputs together, so no $x^2$ terms appear.`]],
        hint: R`Compose two affine maps and simplify.`, sol: R`Any stack of affine layers equals a single affine layer $(W_L\cdots W_1)x + b$. Depth adds nothing without nonlinearity.` }],
      ['ck', { k: 'num', q: R`Using $\tanh(x) = 2\sigma(2x) - 1$ and $\sigma(0) = 0.5$, what is $\tanh(0)$?`, a: 0, hint: R`Put $x = 0$.`, sol: R`$2\sigma(0) - 1 = 2(0.5) - 1 = 0$.`, miss: [[0.5, R`That is $\sigma(0)$. Apply the full formula $2\sigma(0) - 1$.`]] }]
    ]}
  ],
  practice: [
    [1, R`For $f(x) = -3x + 2$, compute $f(-2)$ and $f(0)$.`, R`Substitute, multiply, then add.`, R`$f(-2) = 6 + 2 = 8$; $f(0) = 2$.`],
    [1, R`Give the domain of $\sqrt{x + 4}$ over the real numbers.`, R`The square root needs a nonnegative input.`, R`$x + 4 \ge 0$, so $x \ge -4$.`],
    [2, R`A model $f(x) = wx + b$ gives $f(1) = 5$ and $f(3) = 9$. Find $w$ and $b$.`, R`Subtract the two equations.`, R`$(3w + b) - (w + b) = 9 - 5$, so $2w = 4$, $w = 2$. Then $b = 5 - 2 = 3$. Check: $f(3) = 6 + 3 = 9$ ✓.`],
    [2, R`Show that $f(x) = 5x$ passes both linearity checks.`, R`Write out $f(x + y)$ and $f(cx)$.`, R`$f(x + y) = 5x + 5y = f(x) + f(y)$; $f(cx) = 5cx = c\,f(x)$. Both hold.`],
    [2, R`Expand and compute $\sum_{i=1}^{4} (i - 2)^2$.`, R`Terms for $i = 1, 2, 3, 4$.`, R`$1 + 0 + 1 + 4 = 6$.`],
    [2, R`Data: $(x, y) = (0, 1), (1, 1), (2, 5)$. Compute the MSE of $f(x) = 2x$.`, R`Predictions $0, 2, 4$.`, R`Errors $-1, 1, -1$; squares $1, 1, 1$; mean $= 1$.`],
    [3, R`Two independent events have $P(A) = 0.6$ and $P(B) = 0.5$. Find $P(A \text{ or } B)$ and $P(A \mid B)$.`, R`Independence gives $P(A\text{ and }B) = P(A)P(B)$.`, R`$P(A\text{ and }B) = 0.3$, so $P(A\text{ or }B) = 0.6 + 0.5 - 0.3 = 0.8$. $P(A\mid B) = 0.3/0.5 = 0.6 = P(A)$, as independence requires.`],
    [3, R`A language model assigns $P(\text{I}) = 0.4$, $P(\text{am}\mid\text{I}) = 0.5$, $P(\text{here}\mid\text{I am}) = 0.1$. Find the probability and the log-probability (natural log) of "I am here".`, R`Multiply the conditionals; for the log, add logs.`, R`$0.4\cdot0.5\cdot0.1 = 0.02$. $\ln 0.02 \approx -3.912$, which equals $\ln0.4 + \ln0.5 + \ln0.1 \approx -0.916 - 0.693 - 2.303$.`],
    [4, R`Prove that a composition of two affine maps $\mathbb R^n \to \mathbb R^m \to \mathbb R^k$ is affine, and give the resulting weight and bias.`, R`Substitute $W_1x + b_1$ into the second map.`, R`$W_2(W_1x + b_1) + b_2 = (W_2W_1)x + (W_2b_1 + b_2)$. This has the form $Wx + b$ with $W = W_2W_1$ (shape $k\times n$) and $b = W_2b_1 + b_2$.`],
    [4, R`Find all values of $c$ for which ReLU satisfies $\mathrm{ReLU}(cx) = c\,\mathrm{ReLU}(x)$ for every real $x$. Is ReLU linear?`, R`Try $c \ge 0$ and $c \lt 0$ separately.`, R`For $c \ge 0$: $\max(0, cx) = c\max(0, x)$ holds (positive homogeneity). For $c \lt 0$ take $x = 1$: left side $\max(0, c) = 0$, right side $c \lt 0$. Fails. So it holds exactly for $c \ge 0$; ReLU is not linear (additivity also fails: $\mathrm{ReLU}(1 + (-1)) = 0 \ne 1 + 0$).`]
  ]
});
}
