{
COURSE.push({
  id: 'c2', num: '2', title: 'Derivatives and the rules', blurb: 'The derivative as a local rate of change, the rules that compute it, the derivatives of every common activation, and how to check them numerically.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Average rate of change', goal: 'Compute how fast an output changes per unit of input over an interval.', b: [
      ['p', R`Take $g(x) = x^2$. Move the input from $3$ to $3.1$. The output moves from $9$ to $9.61$, a change of $0.61$. Divide by the input change $0.1$: the output changed at an <b>average rate</b> of $6.1$ per unit of input.`],
      ['an', R`Average rate is your average speed on a car trip: distance covered divided by time taken. It says nothing about the moment you braked at a light.`],
      ['rule', 'Average rate (slope of a secant)', R`Over the interval from $x$ to $x + h$: $$\text{average rate} = \frac{g(x + h) - g(x)}{h}.$$ On the graph it is the slope of the straight line (a <b>secant</b>) through the two points.`],
      ['viz', 'fnplot', 'The orange line joins the points at x and x + h. Its slope is the average rate. Start with h = 1, then press the smaller h buttons.', { f: 'square', mode: 'secant', x: 3, h: 1, xr: [-1, 5], yr: [-2, 20], ys: 2 }],
      ['ex', 'Shrinking the step', R`Compute the average rate of $x^2$ starting at $x = 3$ for $h = 0.1$, $0.01$, $0.001$.`, [
        R`$h = 0.1$: $(9.61 - 9)/0.1 = 6.1$.`,
        R`$h = 0.01$: $(9.0601 - 9)/0.01 = 6.01$.`,
        R`$h = 0.001$: $(9.006001 - 9)/0.001 = 6.001$.`,
        R`The rates close in on $6$ ✓.`]],
      ['trap', R`Dividing by the output change instead of the input change. Rate is <b>output change over input change</b>: $\Delta y/\Delta x$.`],
      ['ck', { k: 'num', q: R`Average rate of $g(x) = x^2$ from $x = 1$ to $x = 3$?`, a: 4, hint: R`$(g(3) - g(1))/(3 - 1)$.`, sol: R`$(9 - 1)/2 = 4$.`, miss: [[8, R`You found the output change but did not divide by the input change $2$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The derivative as a limit', goal: 'Define the derivative as the limit of average rates and derive (x²)′ = 2x.', b: [
      ['p', R`Let the step $h$ shrink toward $0$. If the average rate settles on one number, that number is the <b>derivative</b>: the <b>instantaneous</b> rate of change at that point. For $x^2$ at $3$ it is $6$.`],
      ['an', R`The speedometer. It does not wait for the whole trip; it reports how fast you are going right now, which is what your average speed becomes over a smaller and smaller time window.`],
      ['rule', 'Derivative', R`$$g'(x) = \lim_{h\to0}\frac{g(x + h) - g(x)}{h}.$$ Other notations: $\dfrac{dg}{dx}$, $\dfrac{d}{dx}g(x)$. Geometrically $g'(x)$ is the slope of the <b>tangent line</b> at $x$.`],
      ['ex', 'Derive the slope of x²', R`Find $g'(x)$ for $g(x) = x^2$.`, [
        R`Expand: $(x + h)^2 = x^2 + 2xh + h^2$.`,
        R`Subtract and divide: $\dfrac{x^2 + 2xh + h^2 - x^2}{h} = 2x + h$.`,
        R`Let $h \to 0$: $g'(x) = 2x$.`,
        R`Check: at $x = 3$, $2\cdot3 = 6$ ✓, matching the shrinking secants; the leftover $h$ explains $6.1$, $6.01$, $6.001$.`]],
      ['viz', 'fnplot', 'The tangent line touches the curve and has slope g′(x). Slide x to negative values and watch the slope turn negative.', { f: 'square', mode: 'tangent', x: 3, xr: [-4, 4], yr: [-2, 16], ys: 2 }],
      ['trap', R`Confusing the derivative with the output. At $x = 3$, $g(3) = 9$ but $g'(3) = 6$. One is a height, the other a slope.`],
      ['ck', { k: 'num', q: R`Using $g'(x) = 2x$, what is the slope of $x^2$ at $x = -2$?`, a: -4, hint: R`Substitute $-2$ into $2x$.`, sol: R`$2\cdot(-2) = -4$: the curve is falling there.`, miss: [[4, R`Check the sign. To the left of 0 the parabola goes down as $x$ increases, so the slope is negative.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Using the derivative to estimate a change', goal: 'Estimate a small output change as derivative × input change, and know when the estimate breaks.', b: [
      ['p', R`The derivative turns into a prediction: for a small step $h$, the output changes by about $g'(x)\cdot h$. This is the single most used fact in training: a gradient tells you how the loss will respond to a small nudge of a parameter.`],
      ['an', R`If your speedometer says 60 km/h, in the next 6 seconds you will move about 100 m. For 6 hours you cannot trust it: you will stop, turn, slow down.`],
      ['rule', 'Linear approximation', R`$$g(x + h) \approx g(x) + g'(x)\,h,\qquad \Delta g \approx g'(x)\,h.$$ It is accurate when $h$ is small. A negative $g'(x)$ means the output <b>decreases</b> as the input increases.`],
      ['ex', 'Predict, then check', R`Estimate how much $x^2$ changes when $x$ goes from $3$ to $3.01$.`, [
        R`$g'(3) = 6$ and $h = 0.01$.`,
        R`Estimate: $6\cdot0.01 = 0.06$.`,
        R`Exact: $3.01^2 - 9 = 0.0601$. Error $0.0001 = h^2$ ✓ tiny.`]],
      ['trap', R`Trusting the estimate for a big step. From $3$ to $4$ the estimate says $+6$, but the truth is $+7$. The ignored term grows like $h^2$. In training, this is why a huge learning rate can overshoot: the gradient's promise is only local.`],
      ['ck', { k: 'num', q: R`Use the derivative to estimate the change in $x^2$ when $x$ goes from $5$ to $5.02$.`, a: 0.2, hint: R`$g'(5) = 10$, $h = 0.02$.`, sol: R`$10\cdot0.02 = 0.2$. (Exact: $0.2004$.)`, miss: [[0.1, R`$g'(5) = 2\cdot5 = 10$, not 5.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Power, constant and sum rules', goal: 'Differentiate any polynomial term by term.', b: [
      ['p', R`Nobody takes limits by hand for every function. A few rules handle most of the work, and each one is the limit definition done once and for all.`],
      ['an', R`The rules are kitchen tools. You could chop everything with a pocket knife (the limit definition), but a set of good knives (the rules) is faster and harder to get wrong.`],
      ['rule', 'The basic rules', R`• Constant: $\dfrac{d}{dx}c = 0$.<br>• Power: $\dfrac{d}{dx}x^n = n\,x^{n-1}$ (any real $n$, where defined).<br>• Constant multiple: $(c\,f)' = c\,f'$.<br>• Sum: $(f + g)' = f' + g'$.`],
      ['ex', 'Term by term', R`Differentiate $3x^2 + 2x + 5$ and evaluate at $x = 1$.`, [
        R`$3x^2 \to 3\cdot2x = 6x$.`,
        R`$2x \to 2$. $\ 5 \to 0$.`,
        R`So the derivative is $6x + 2$. At $x = 1$: $8$.`,
        R`Numerical check: $f(1.001) - f(1) = 0.008003$, and $0.008003/0.001 \approx 8$ ✓.`]],
      ['trap', R`Forgetting that constants vanish. The $+5$ shifts the graph up but does not change any slope, so its derivative is $0$, not $5$. Likewise a bias $b$ shifts outputs but never changes $\partial y/\partial x$.`],
      ['ck', { k: 'num', q: R`Derivative of $f(x) = x^3 - 4x + 7$ at $x = 2$?`, a: 8, hint: R`$f'(x) = 3x^2 - 4$.`, sol: R`$3\cdot4 - 4 = 8$.`, miss: [[15, R`You kept the constant 7. Its derivative is 0.`], [12, R`You forgot the $-4$ from $-4x$.`]] }],
      ['ck', { k: 'num', q: R`Derivative of $\sqrt{x} = x^{1/2}$ at $x = 4$?`, a: 0.25, hint: R`Power rule with $n = 1/2$.`, sol: R`$\tfrac12 x^{-1/2} = \dfrac{1}{2\sqrt x}$. At $4$: $\dfrac{1}{4} = 0.25$.`, miss: [[1, R`$x^{-1/2}$ at 4 is $1/2$, then times $1/2$ gives $1/4$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The product and quotient rules', goal: 'Differentiate products and ratios without the classic f′g′ mistake.', b: [
      ['p', R`When two changing quantities multiply, both changes contribute. If $f$ grows a little, the product grows by that change times $g$; if $g$ grows, by $f$ times that change.`],
      ['an', R`A rectangle with sides $f$ and $g$. Stretch both sides a little: the area gains a strip along each side ($f'g$ and $fg'$). The tiny corner square ($f'g'$, times $h^2$) vanishes in the limit.`],
      ['rule', 'Product and quotient', R`$$(fg)' = f'g + fg',\qquad \left(\frac fg\right)' = \frac{f'g - fg'}{g^2}\ \ (g \neq 0).$$`],
      ['ex', 'A product', R`Differentiate $x^2(3x + 1)$ and evaluate at $x = 1$.`, [
        R`$f = x^2$, $f' = 2x$; $g = 3x + 1$, $g' = 3$.`,
        R`$(fg)' = 2x(3x + 1) + x^2\cdot3 = 9x^2 + 2x$.`,
        R`At $x = 1$: $11$.`,
        R`Check by expanding first: $3x^3 + x^2 \to 9x^2 + 2x$ ✓.`]],
      ['trap', R`Writing $(fg)' = f'g'$. For $x\cdot x$ that gives $1\cdot1 = 1$, but $(x^2)' = 2x$. The rectangle picture shows the two strips you lost.`],
      ['ck', { k: 'num', q: R`Derivative of $x\,(x^2 + 1)$ at $x = 2$?`, a: 13, hint: R`$f'g + fg'$ with $f = x$, $g = x^2 + 1$.`, sol: R`$1\cdot(x^2 + 1) + x\cdot2x = 3x^2 + 1$. At $2$: $13$.`, miss: [[4, R`That is $f'g' = 1\cdot2x$. Use both strips: $f'g + fg'$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Exponentials and logarithms', goal: 'Use the derivatives of eˣ and ln x, the two functions behind softmax and cross-entropy.', b: [
      ['p', R`Softmax uses $e^x$; every log-likelihood loss uses $\ln$. Their derivatives are the simplest of all.`],
      ['an', R`$e^x$ is money in an account that pays interest continuously: the growth rate always equals the current balance. $\ln x$ undoes it, so its slope is the reciprocal.`],
      ['rule', 'Exp and log', R`$$\frac{d}{dx}e^x = e^x,\qquad \frac{d}{dx}\ln x = \frac1x\ (x > 0),\qquad \frac{d}{dx}a^x = a^x\ln a.$$ Useful log facts: $\ln(ab) = \ln a + \ln b$, $\ln(a^k) = k\ln a$, $\log_2 x = \ln x / \ln 2$.`],
      ['ex', 'A log-loss slope', R`The loss for a correct-class probability $p$ is $L = -\ln p$. Find $dL/dp$ at $p = 0.25$ and at $p = 0.9$.`, [
        R`$dL/dp = -1/p$.`,
        R`At $0.25$: $-4$. At $0.9$: $\approx -1.11$.`,
        R`So a confidently wrong model (small $p$) gets a much steeper push ✓. That is why log loss trains classifiers faster than squared error on probabilities.`]],
      ['trap', R`Writing $(e^x)' = x\,e^{x-1}$ by misapplying the power rule. The power rule needs the variable in the base; here it is in the exponent.`],
      ['ck', { k: 'num', q: R`Derivative of $\ln x$ at $x = 4$?`, a: 0.25, hint: R`$1/x$.`, sol: R`$1/4 = 0.25$.` }],
      ['ck', { k: 'num', q: R`Derivative of $f(x) = 3e^x + \ln x$ at $x = 1$, to 2 decimal places.`, a: 3 * Math.E + 1, hint: R`$3e^x + 1/x$.`, sol: R`$3e + 1 \approx 8.15 + 1 = 9.15$.`, miss: [[3 * Math.E, R`You dropped the $1/x$ from $\ln x$.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Derivatives of activation functions', goal: 'Derive and use σ′ = σ(1 − σ), tanh′ = 1 − tanh² and the ReLU step.', b: [
      ['p', R`Every backward pass multiplies by the activation's derivative. Three facts cover most networks, and two of them reuse values already computed in the forward pass.`],
      ['an', R`The sigmoid is a dimmer switch. In the middle a small turn changes the light a lot (big slope). At either end the light is already fully off or on, so turning further does nothing (slope near zero).`],
      ['rule', 'Activation derivatives', R`• Sigmoid: $\sigma'(x) = \sigma(x)\,(1 - \sigma(x))$. Largest at $x = 0$, where it is $0.25$.<br>• tanh: $\tanh'(x) = 1 - \tanh^2 x$. Largest at $0$, where it is $1$.<br>• ReLU: $1$ for $x > 0$, $0$ for $x \lt 0$; undefined at $0$, where libraries use $0$.`],
      ['viz', 'fnplot', 'The green dashes plot σ′. Slide x far left or right: the slope dies. That is saturation.', { f: 'sigmoid', mode: 'tangent', deriv: true, x: 0, xr: [-6, 6], yr: [-0.2, 1.2], ys: 0.2 }],
      ['ex', 'Derive σ′', R`Show $\sigma' = \sigma(1 - \sigma)$ for $\sigma(x) = (1 + e^{-x})^{-1}$.`, [
        R`Chain rule (chapter 4), or the quotient rule: $\sigma'(x) = \dfrac{e^{-x}}{(1 + e^{-x})^2}$.`,
        R`Split: $\dfrac{1}{1 + e^{-x}}\cdot\dfrac{e^{-x}}{1 + e^{-x}}$.`,
        R`The second factor is $1 - \dfrac{1}{1 + e^{-x}} = 1 - \sigma(x)$. So $\sigma' = \sigma(1 - \sigma)$ ✓. At $x = 0$: $0.5\cdot0.5 = 0.25$.`]],
      ['trap', R`Assuming sigmoid passes gradients through unchanged. It multiplies them by at most $0.25$, and by almost $0$ when saturated. Ten sigmoid layers can shrink a gradient by $0.25^{10} \approx 10^{-6}$.`],
      ['ck', { k: 'num', q: R`If $\sigma(x) = 0.9$ at some input, what is $\sigma'(x)$?`, a: 0.09, hint: R`Use $\sigma(1 - \sigma)$; no need to find $x$.`, sol: R`$0.9\cdot0.1 = 0.09$.`, miss: [[0.9, R`That is $\sigma$ itself; multiply by $1 - \sigma$.`]] }],
      ['ck', { k: 'num', q: R`What is the derivative of ReLU at $x = -2.5$?`, a: 0, hint: R`ReLU is flat for negative inputs.`, sol: R`$0$: for $x \lt 0$, ReLU outputs $0$ regardless, so nudging $x$ changes nothing. A unit stuck there gets no gradient ("dead ReLU").` }]
    ]},
    { id: 'l8', lv: 3, title: 'Checking derivatives with finite differences', goal: 'Verify an analytic derivative numerically and choose a sensible step size.', b: [
      ['p', R`When you derive a gradient by hand (or write a custom backward pass), check it numerically. This is <b>gradient checking</b>, and it catches most sign and factor slips.`],
      ['an', R`Like checking a recipe's claimed calories by weighing the dish. The claim (the formula) and the measurement (the finite difference) must agree closely.`],
      ['rule', 'Forward and central differences', R`Forward: $\dfrac{f(x + h) - f(x)}{h}$, error about proportional to $h$.<br>Central: $\dfrac{f(x + h) - f(x - h)}{2h}$, error about proportional to $h^2$, much better.<br>Compare with the relative error $\dfrac{|a - n|}{\max(|a|, |n|)}$; in double precision, values around $10^{-7}$ or less are healthy.`],
      ['ex', 'Forward versus central', R`Check $(x^3)' = 3x^2$ at $x = 2$ (true value $12$) with $h = 0.1$.`, [
        R`Forward: $(2.1^3 - 8)/0.1 = (9.261 - 8)/0.1 = 12.61$.`,
        R`Central: $(9.261 - 6.859)/0.2 = 12.01$.`,
        R`Errors: $0.61$ versus $0.01$ ✓ central wins by a factor of 60.`]],
      ['trap', R`Making $h$ as tiny as possible. With $h = 10^{-12}$, $f(x + h)$ and $f(x)$ agree in almost every stored digit, and subtracting them leaves rounding noise. In float64, $h$ around $10^{-5}$ to $10^{-6}$ is the usual choice for central differences; in float32 you need far larger $h$ (or just do the check in float64).`],
      ['ck', { k: 'num', q: R`Central difference for $x^2$ at $x = 3$ with $h = 0.1$?`, a: 6, hint: R`$(3.1^2 - 2.9^2)/0.2$.`, sol: R`$(9.61 - 8.41)/0.2 = 1.2/0.2 = 6$, exact. For a quadratic the central difference has no error at all.`, miss: [[6.1, R`That is the forward difference. Central uses $x + h$ and $x - h$.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'Kinks, critical points and the second derivative', goal: 'Classify points where the derivative is zero or undefined, and read curvature from the second derivative.', b: [
      ['p', R`Training looks for parameters where the loss stops decreasing. Where the derivative is $0$ the function is momentarily flat: a <b>critical point</b>. It might be a minimum, a maximum, or neither.`],
      ['an', R`A flat spot on a hike could be a valley floor, a summit, or a level ledge halfway up a slope. Standing on it, the ground under your feet is flat in all three cases; you need to look at how the ground curves.`],
      ['rule', 'Second-derivative test and Taylor', R`$f''(x)$ is the derivative of $f'$: the <b>curvature</b>. At a point with $f'(x) = 0$: $f'' > 0$ means a local minimum, $f'' \lt 0$ a local maximum, $f'' = 0$ undecided (e.g. $x^3$ at $0$ is neither).<br>Second-order Taylor: $f(x + h) \approx f(x) + f'(x)h + \tfrac12 f''(x)h^2$. The $\tfrac12 f''h^2$ term is exactly what the linear estimate missed.`],
      ['viz', 'fnplot', 'x³ is flat at 0 but keeps rising on both sides. A zero derivative is not a minimum.', { f: 'cube', mode: 'tangent', x: 0, xr: [-2, 2], yr: [-4, 4], xs: 0.5 }],
      ['ex', 'Account for the error', R`For $x^2$ at $x = 3$ with $h = 1$, the linear estimate gave $15$ but the truth is $16$. Explain the gap.`, [
        R`$f'' = 2$ everywhere for $x^2$.`,
        R`Second-order term: $\tfrac12\cdot2\cdot1^2 = 1$.`,
        R`$15 + 1 = 16$ ✓. For a quadratic, second order is exact.`]],
      ['p', R`Kinks: $|x|$ and ReLU have no derivative at $0$, because the slope jumps from $-1$ (or $0$) to $1$. Any value between the one-sided slopes is a <b>subgradient</b>; optimizers simply pick one (PyTorch uses $0$ for ReLU at $0$). Because exact zeros are rare in floating point, this almost never matters.`],
      ['trap', R`Treating "gradient = 0" as "training found the best answer". In high dimensions most critical points are <b>saddles</b>: a minimum along some directions and a maximum along others. Noise in stochastic gradient descent helps escape them.`],
      ['ck', { k: 'choice', q: R`$f(x) = x^4$ has $f'(0) = 0$ and $f''(0) = 0$. What is $x = 0$?`, o: [
        [R`A global minimum, even though the second-derivative test is silent.`, true, R`Right: $x^4 \ge 0 = f(0)$ for every $x$. A zero second derivative only means the test cannot decide.`],
        [R`A saddle, because $f'' = 0$.`, false, R`$f'' = 0$ means the test is inconclusive, not that the point is a saddle; $x^3$ and $x^4$ both have it.`],
        [R`A maximum.`, false, R`$x^4$ is never below $0$, so $0$ is the lowest value.`]],
        hint: R`Look at the function values directly.`, sol: R`$x^4 \ge 0$ everywhere and equals $0$ only at $0$, so it is the global minimum. The test fails because the curve is very flat there.` }],
      ['ck', { k: 'num', q: R`Use second-order Taylor to estimate $e^{0.2}$ from $x = 0$ (where $f = f' = f'' = 1$).`, a: 1.22, hint: R`$1 + 0.2 + \tfrac12(0.2)^2$.`, sol: R`$1 + 0.2 + 0.02 = 1.22$. True value $1.2214$.`, miss: [[1.2, R`That is first order only; add $\tfrac12 h^2 = 0.02$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Average rate of $f(x) = 3x + 2$ between any two inputs. Why is it always the same?`, R`Compute $(f(b) - f(a))/(b - a)$.`, R`$(3b + 2 - 3a - 2)/(b - a) = 3$. A straight line has the same slope everywhere, so every secant has slope 3.`],
    [1, R`Differentiate $5x^4 - 2x^2 + x - 9$.`, R`Power rule term by term.`, R`$20x^3 - 4x + 1$.`],
    [2, R`Use the limit definition to show $(x^3)' = 3x^2$.`, R`$(x + h)^3 = x^3 + 3x^2h + 3xh^2 + h^3$.`, R`$\dfrac{(x + h)^3 - x^3}{h} = 3x^2 + 3xh + h^2 \to 3x^2$ as $h \to 0$.`],
    [2, R`Differentiate $\dfrac{x}{x + 1}$ and evaluate at $x = 1$.`, R`Quotient rule.`, R`$\dfrac{1\cdot(x + 1) - x\cdot1}{(x + 1)^2} = \dfrac{1}{(x + 1)^2}$. At $1$: $0.25$.`],
    [2, R`Estimate $\sqrt{4.1}$ using the derivative of $\sqrt x$ at 4.`, R`$(\sqrt x)' = 1/(2\sqrt x)$.`, R`$\sqrt{4.1} \approx 2 + \tfrac14(0.1) = 2.025$. True: $2.02485$.`],
    [3, R`Show $\tanh'(x) = 1 - \tanh^2(x)$, using $\tanh x = \dfrac{e^x - e^{-x}}{e^x + e^{-x}}$.`, R`Quotient rule; note the derivative of the top is the bottom and vice versa.`, R`$\tanh' = \dfrac{(e^x + e^{-x})^2 - (e^x - e^{-x})^2}{(e^x + e^{-x})^2} = 1 - \tanh^2 x$.`],
    [3, R`Softplus is $s(x) = \ln(1 + e^x)$. Find $s'(x)$ and name it.`, R`Derivative of $\ln u$ is $u'/u$.`, R`$s'(x) = \dfrac{e^x}{1 + e^x} = \dfrac{1}{1 + e^{-x}} = \sigma(x)$. The smooth ReLU's slope is the sigmoid.`],
    [3, R`A forward-difference check of your derivative gives relative error $10^{-2}$ at $h = 10^{-1}$ and $10^{-3}$ at $h = 10^{-2}$. Is your derivative likely correct?`, R`How does forward-difference error scale with $h$?`, R`Yes. Forward differences have error proportional to $h$, and the error fell 10× when $h$ fell 10×. A wrong formula would plateau at a fixed error instead.`],
    [4, R`Find and classify every critical point of $f(x) = x^3 - 3x$.`, R`Solve $f'(x) = 0$, then check $f''$.`, R`$f' = 3x^2 - 3 = 0 \Rightarrow x = \pm1$. $f'' = 6x$: at $x = 1$, $f'' = 6 > 0$, local minimum ($f = -2$); at $x = -1$, $f'' = -6 \lt 0$, local maximum ($f = 2$). Neither is global, since $f \to \pm\infty$.`],
    [4, R`GELU is often approximated by $x\,\sigma(1.702x)$. Find its derivative at $x = 0$, and explain why GELU, unlike ReLU, passes some gradient for slightly negative inputs.`, R`Product rule with $f = x$, $g = \sigma(1.702x)$.`, R`$\dfrac{d}{dx} = \sigma(1.702x) + x\cdot1.702\,\sigma'(1.702x)$. At $0$: $0.5 + 0 = 0.5$. For slightly negative $x$, $\sigma(1.702x)$ is still near $0.5$, so the slope is positive rather than exactly 0; units are not "dead" the way ReLU units can be.`]
  ]
});
}
