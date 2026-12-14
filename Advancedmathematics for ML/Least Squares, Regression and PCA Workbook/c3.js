{
COURSE.push({
  id: 'c3', num: '3', title: 'Linear regression: lines and curves', blurb: 'Least squares meets data. You build design matrices, fit lines and polynomials, read the fit with residuals and R², and learn which points have the most pull.',
  lessons: [
    { id: 'l1', lv: 1, title: 'A line is one design row per observation', goal: 'Write the design matrix for a straight-line model and use it to predict.', b: [
      ['p', R`<b>Linear regression</b> is least squares applied to data. You observe pairs $(t_i, y_i)$: an input $t$ (time, hours studied, size) and a response $y$. The model $\hat y = \beta_0 + \beta_1 t$ has an <b>intercept</b> $\beta_0$ and a <b>slope</b> $\beta_1$. Each observation becomes one row of the <b>design matrix</b> $X$.`],
      ['an', R`The design matrix is a spreadsheet: one row per person, one column per thing the model multiplies. The ones column is the "base price" every row pays; the $t$ column is "price per unit of $t$".`],
      ['rule', 'Straight-line design', R`$$X_{i,:} = [1,\ t_i], \qquad \beta = (\beta_0, \beta_1)^{T}, \qquad \hat y = X\hat\beta.$$ The ones column multiplies the intercept; the $t$ column multiplies the slope. The intercept has the units of $y$; the slope has units of $y$ per unit of $t$.`],
      ['viz', 'fit2d', 'This is the least-squares line through the purple points. Drag any point and the line refits instantly. Red segments are the residuals.', {}],
      ['ex', 'Build and use a design matrix', R`Data $(t, y) = (1, 6), (3, 7), (5, 14)$. The least-squares fit (you will compute it in lesson 3) is $\hat\beta = (3, 2)$.`, [
        R`$X = \begin{bmatrix} 1 & 1 \\ 1 & 3 \\ 1 & 5 \end{bmatrix}$, $y = (6, 7, 14)$.`,
        R`Prediction at a new input $t = 4$ uses the row $[1, 4]$: $3 + 2\cdot 4 = 11$.`,
        R`Units: if $t$ is hours and $y$ is points, the slope means 2 points per extra hour, and the intercept 3 is the predicted score at 0 hours.`]],
      ['trap', R`Forgetting the ones column. Without it the model is $\hat y = \beta_1 t$, a line forced through the origin, which is a different (and usually worse) model.`],
      ['ck', { k: 'vec', q: R`For inputs $t = (2, 5, 7)$, what is row 2 of the straight-line design matrix?`, a: [1, 5], l: ['col 1', 'col 2'], hint: R`$[1, t_2]$.`, sol: R`$[1, 5]$.`, miss: [[[5, 1], R`Column order matters: ones first, then $t$, matching $\beta = (\beta_0, \beta_1)$.`]] }],
      ['ck', { k: 'num', q: R`With $\hat\beta = (10, 3)$, predict $\hat y$ at $t = 4$.`, a: 22, hint: R`$\beta_0 + \beta_1 t$.`, sol: R`$10 + 3\cdot 4 = 22$.`, miss: [[43, R`You swapped intercept and slope: $3 + 10\cdot 4$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Residuals are vertical', goal: 'Compute residuals as observed minus fitted and know they are vertical gaps, not shortest distances.', b: [
      ['p', R`In a scatter plot of $y$ against $t$, a residual is the vertical gap between a point and the line at the same $t$. Regression treats $t$ as known exactly and blames all the error on $y$.`],
      ['an', R`Rain falls straight down. The residual is how far a raindrop (the point) falls to reach the roof (the line), not the shortest diagonal path to the roof.`],
      ['rule', 'Residual and SSE in regression', R`$$r_i = y_i - \hat y_i = y_i - (\hat\beta_0 + \hat\beta_1 t_i), \qquad \text{SSE} = \sum_i r_i^2 = \|r\|^2.$$ The perpendicular distance to the line is $|r_i|/\sqrt{1 + \beta_1^2}$, which is smaller. Least squares regression minimises the vertical version.`],
      ['ex', 'Vertical versus perpendicular', R`Point $(2, 5)$ and line $\hat y = 1 + t$.`, [
        R`Fitted at $t = 2$: $\hat y = 3$.`,
        R`Residual $5 - 3 = 2$ (vertical).`,
        R`Perpendicular distance $2/\sqrt{1 + 1} = \sqrt 2 \approx 1.41$. Different, and not what regression uses.`]],
      ['trap', R`Measuring residuals perpendicular to the line. That is a different method (total least squares, which turns out to be PCA, chapter 6). Ordinary regression is vertical.`],
      ['ck', { k: 'num', q: R`Line $\hat y = 2 + 0.5t$. Find the residual of the point $(3, 1)$.`, a: -2.5, hint: R`Observed minus fitted.`, sol: R`$\hat y = 3.5$, $r = 1 - 3.5 = -2.5$ (the point is below the line).`, miss: [[2.5, R`That is fitted minus observed.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Fit a line with the normal equations', goal: 'Fill XᵀX and Xᵀy from four sums and solve for the intercept and slope.', b: [
      ['p', R`For a straight line, every entry of $X^{T}X$ and $X^{T}y$ is a familiar sum. You only need five numbers: $n$, $\sum t$, $\sum t^2$, $\sum y$, $\sum ty$.`],
      ['an', R`Like a cash register summary: you do not need every receipt, only the totals. The five sums are all the data a straight-line fit ever looks at.`],
      ['rule', 'Straight-line normal equations', R`$$\begin{bmatrix} n & \sum t_i \\ \sum t_i & \sum t_i^2 \end{bmatrix}\begin{bmatrix} \beta_0 \\ \beta_1 \end{bmatrix} = \begin{bmatrix} \sum y_i \\ \sum t_iy_i \end{bmatrix}.$$ The columns are independent (unique fit) exactly when at least two $t_i$ differ.`],
      ['ex', 'Four points', R`$(0,1), (1,3), (2,4), (3,4)$.`, [
        R`$n = 4$, $\sum t = 6$, $\sum t^2 = 14$, $\sum y = 12$, $\sum ty = 0 + 3 + 8 + 12 = 23$.`,
        R`Solve $4\beta_0 + 6\beta_1 = 12$ and $6\beta_0 + 14\beta_1 = 23$. Multiply the first by 1.5 and subtract: $5\beta_1 = 5$.`,
        R`$\beta_1 = 1$, $\beta_0 = (12 - 6)/4 = 1.5$.`,
        R`Residuals $(-0.5, 0.5, 0.5, -0.5)$: they sum to $0$ ✓ and $\sum t_ir_i = 0 + 0.5 + 1 - 1.5 = 0$ ✓.`]],
      ['trap', R`Using $(\sum t)^2$ where $\sum t^2$ belongs. $(\sum t)^2 = 36$ but $\sum t^2 = 14$.`],
      ['ck', { k: 'vec', q: R`Fit a line to $(1, 2), (2, 4), (3, 5), (4, 9)$. Give $(\hat\beta_0, \hat\beta_1)$.`, a: [-0.5, 2.2], l: ['β₀', 'β₁'], hint: R`$n = 4$, $\sum t = 10$, $\sum t^2 = 30$, $\sum y = 20$, $\sum ty = 2 + 8 + 15 + 36 = 61$.`, sol: R`$4\beta_0 + 10\beta_1 = 20$, $10\beta_0 + 30\beta_1 = 61$. Multiply the first by 2.5: $10\beta_0 + 25\beta_1 = 50$. Subtract: $5\beta_1 = 11$, $\beta_1 = 2.2$; $\beta_0 = (20 - 22)/4 = -0.5$.`, miss: [[[2.2, -0.5], R`Order is (intercept, slope).`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'The shortcut: slope from centred sums', goal: 'Compute the slope as Sty / Stt and the intercept from the means.', b: [
      ['p', R`Solving the $2\times 2$ system symbolically gives a formula worth memorising. Shift the data so the means are at zero ("centring"). Then the intercept and slope separate, and the line always passes through the point of means $(\bar t, \bar y)$.`],
      ['an', R`A seesaw balanced at its middle. Put the pivot at the average point and the slope is just "how much $y$ rises per unit of $t$" with no tangle with the intercept.`],
      ['rule', 'Simple regression formulas', R`$$S_{tt} = \sum_i (t_i - \bar t)^2, \quad S_{ty} = \sum_i (t_i - \bar t)(y_i - \bar y),$$ $$\hat\beta_1 = \frac{S_{ty}}{S_{tt}}, \qquad \hat\beta_0 = \bar y - \hat\beta_1\bar t.$$ Equivalently $\hat\beta_1 = \rho\, s_y/s_t$, where $\rho$ is the correlation and $s$ are standard deviations.`],
      ['ex', 'The four-point fit again', R`$t = (0,1,2,3)$, $y = (1,2,2,5)$.`, [
        R`$\bar t = 1.5$, $\bar y = 2.5$. Deviations: $t$: $(-1.5, -0.5, 0.5, 1.5)$; $y$: $(-1.5, -0.5, -0.5, 2.5)$.`,
        R`$S_{ty} = 2.25 + 0.25 - 0.25 + 3.75 = 6$, $S_{tt} = 2.25 + 0.25 + 0.25 + 2.25 = 5$.`,
        R`$\hat\beta_1 = 6/5 = 1.2$, $\hat\beta_0 = 2.5 - 1.2\cdot 1.5 = 0.7$ ✓ same as chapter 1.`]],
      ['trap', R`Forgetting to subtract the means. $\sum t_iy_i / \sum t_i^2$ is the slope of a line forced through the origin, not the regression slope with an intercept.`],
      ['ck', { k: 'num', q: R`Data $(1,2), (2,4), (3,5), (4,9)$ have $S_{ty} = 11$. Find $S_{tt}$ and then the slope. Enter the slope.`, a: 2.2, hint: R`$\bar t = 2.5$; deviations $\pm 1.5, \pm 0.5$.`, sol: R`$S_{tt} = 2.25 + 0.25 + 0.25 + 2.25 = 5$, slope $11/5 = 2.2$.`, miss: [[11, R`Divide by $S_{tt} = 5$.`], [61 / 30, R`That is $\sum ty/\sum t^2$, the through-origin slope. Centre first.`]] }],
      ['ck', { k: 'num', q: R`Same data: $\bar y = 5$. What is the intercept?`, a: -0.5, hint: R`$\bar y - \hat\beta_1\bar t$.`, sol: R`$5 - 2.2\cdot 2.5 = 5 - 5.5 = -0.5$.`, miss: [[5, R`That is $\bar y$. Subtract $\hat\beta_1\bar t$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Free checks: residuals sum to zero', goal: 'Use Xᵀr = 0 to check a regression and even recover missing residuals.', b: [
      ['p', R`The certificate $X^{T}r = 0$ has one equation per column. For a straight line that is two facts: the residuals add to zero (ones column) and they are uncorrelated with $t$ (time column).`],
      ['an', R`An honest scale reads zero when nothing is on it. A fitted line with an intercept is "honest" in the same sense: on average it neither over- nor under-predicts.`],
      ['rule', 'Optimality certificate for a line', R`$$X^{T}r = 0 \iff \sum_i r_i = 0 \ \text{ and } \ \sum_i t_ir_i = 0 \iff X^{T}X\hat\beta = X^{T}y.$$ Consequences: the mean of $\hat y$ equals $\bar y$, and the line passes through $(\bar t, \bar y)$. A residual perpendicular to every design column cannot be improved by changing coefficients.`],
      ['ex', 'Recover the residuals', R`A line with intercept is fitted at $t = (0, 1, 2)$. You know $r_1 = 0.2$.`, [
        R`Equations: $r_1 + r_2 + r_3 = 0$ and $0\cdot r_1 + 1\cdot r_2 + 2r_3 = 0$.`,
        R`Second gives $r_2 = -2r_3$; first gives $0.2 - 2r_3 + r_3 = 0$, so $r_3 = 0.2$.`,
        R`$r = (0.2, -0.4, 0.2)$: a multiple of $(1, -2, 1)$, as chapter 1's last practice problem predicted.`]],
      ['trap', R`Expecting residuals to sum to zero in a model <b>without</b> an intercept. Fit $\hat y = \beta t$ to $(1,2), (2,3), (3,7)$ and the residuals sum to about $-0.43$, not $0$.`],
      ['ck', { k: 'vec', q: R`A line with intercept at $t = (0, 1, 2)$ has $r_3 = -0.5$. Find $(r_1, r_2)$.`, a: [-0.5, 1], l: ['r₁', 'r₂'], hint: R`$r_2 = -2r_3$, then use the sum.`, sol: R`$r_2 = -2(-0.5) = 1$, and $r_1 = -(r_2 + r_3) = -0.5$. So $r = (-0.5, 1, -0.5)$.`, miss: [[[0.5, -1], R`Signs: $r_2 = -2r_3 = +1$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Predict with the same units and column order', goal: 'Encode a new input exactly as the training inputs were encoded before predicting.', b: [
      ['p', R`Coefficients only make sense together with the encoding used to fit them: which unit $t$ was in, where its zero was, and the column order. A prediction must use the identical encoding.`],
      ['an', R`A recipe written in grams fails if you measure in ounces. The numbers in the recipe are tied to the units they were written for.`],
      ['rule', 'Encoding rule', R`Prediction uses $\hat y_{\text{new}} = [1,\ t_{\text{new}}]\,\hat\beta$ with $t_{\text{new}}$ in the same units, origin and column order as training. Changing units rescales the slope: if $t$ in months becomes $s = t/12$ in years, then $\beta_1^{(s)} = 12\,\beta_1^{(t)}$ and the intercept is unchanged.`],
      ['ex', 'Months since a start date', R`$\hat y = 3 + 0.5t$ with $t$ = months since January 2020. Predict for January 2022.`, [
        R`January 2022 is 24 months after January 2020, so $t = 24$.`,
        R`$\hat y = 3 + 0.5\cdot 24 = 15$.`,
        R`Plugging in $t = 2022$ would give $1014$: nonsense from an encoding mismatch.`]],
      ['trap', R`Re-encoding at prediction time (for example, measuring time from a new start date) while keeping the old coefficients. Change the encoding, change the coefficients.`],
      ['ck', { k: 'num', q: R`The slope is 0.5 per month. What is the slope per year, if you refit with $t$ in years?`, a: 6, hint: R`One year is 12 months.`, sol: R`$0.5\times 12 = 6$ per year.`, miss: [[0.5 / 12, R`A year is longer than a month, so the per-year change is bigger: multiply by 12.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'R²: the share of variation explained', goal: 'Decompose the total variation into explained and residual parts and compute R².', b: [
      ['p', R`How good is the fit, on a scale from 0 to 1? Compare the regression with the laziest model, "predict $\bar y$ every time". Its error is the <b>total sum of squares</b> SST. The regression's error is SSE. The fraction of SST that the regression removes is $R^2$.`],
      ['an', R`Before the model you are lost by SST; after it, by SSE. $R^2$ is the fraction of the way home you have travelled.`],
      ['rule', 'Sum-of-squares decomposition', R`With an intercept in the model, $$\underbrace{\sum (y_i - \bar y)^2}_{\text{SST}} = \underbrace{\sum (\hat y_i - \bar y)^2}_{\text{SSR}} + \underbrace{\sum r_i^2}_{\text{SSE}}, \qquad R^2 = 1 - \frac{\text{SSE}}{\text{SST}}.$$ This is Pythagoras again: $\hat y - \bar y\mathbf 1$ lies in $\operatorname{Col}(X)$ and $r$ is perpendicular to it. For simple regression $R^2 = \rho^2$, the squared correlation.`],
      ['ex', 'The four-point fit', R`$y = (1,2,2,5)$, SSE $= 1.8$.`, [
        R`$\bar y = 2.5$, SST $= 2.25 + 0.25 + 0.25 + 6.25 = 9$.`,
        R`$R^2 = 1 - 1.8/9 = 0.8$.`,
        R`SSR $= 9 - 1.8 = 7.2$: the line explains 80% of the variation.`]],
      ['trap', R`Reading a high $R^2$ as proof of a good model. $R^2$ never decreases when you add columns (lesson 5 of chapter 4), so it rewards complexity. It also says nothing about causation or about new data.`],
      ['ck', { k: 'num', q: R`For $(0,1), (1,3), (2,4), (3,4)$ the fit $\hat y = 1.5 + t$ has SSE $= 1$. Find $R^2$ (2 decimal places).`, a: 5 / 6, hint: R`$\bar y = 3$. Compute SST.`, sol: R`SST $= 4 + 0 + 1 + 1 = 6$, $R^2 = 1 - 1/6 = 5/6 \approx 0.83$.`, miss: [[1 / 6, R`That is SSE/SST, the unexplained share. $R^2 = 1 - $ that.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'The hat matrix and leverage', goal: 'Compute H = X(XᵀX)⁻¹Xᵀ and the leverage of a point.', b: [
      ['p', R`The fitted values are a fixed matrix times $y$: $\hat y = Hy$, with $H = X(X^{T}X)^{-1}X^{T}$. It is called the <b>hat matrix</b> because it puts the hat on $y$. It is the projector of chapter 1, lesson 13. Its diagonal entry $h_{ii}$, the <b>leverage</b>, measures how much point $i$'s own $y_i$ moves its own fitted value.`],
      ['an', R`Leverage is literally a lever. A point far out on the $t$-axis sits at the end of a long lever arm, so the line must pivot to accommodate it. Points near $\bar t$ sit at the fulcrum and barely move it.`],
      ['rule', 'Hat matrix facts', R`$H^{T} = H$, $H^2 = H$, $\operatorname{tr}H = $ number of columns of $X$ (2 for a line). $0 \le h_{ii} \le 1$. For a straight line with intercept, $$h_{ii} = \frac1n + \frac{(t_i - \bar t)^2}{S_{tt}}.$$ These inverse formulas require independent columns; large numerical fits should use a factorisation (QR) instead.`],
      ['ex', 'Leverages of four equally spaced points', R`$t = (0,1,2,3)$: $\bar t = 1.5$, $S_{tt} = 5$.`, [
        R`End points: $0.25 + 2.25/5 = 0.7$.`,
        R`Middle points: $0.25 + 0.25/5 = 0.3$.`,
        R`Sum $0.7 + 0.3 + 0.3 + 0.7 = 2 = \operatorname{tr}H$ ✓ (two columns).`]],
      ['trap', R`Confusing leverage with a big residual. Leverage depends only on the inputs $t$, not on $y$. A high-leverage point can sit exactly on the line; it is "dangerous" because if it were off, the line would follow it.`],
      ['ck', { k: 'num', q: R`$t = (0, 1, 2, 3, 4)$. What is the leverage of the point at $t = 4$?`, a: 0.6, hint: R`$\bar t = 2$, $S_{tt} = 4 + 1 + 0 + 1 + 4 = 10$.`, sol: R`$1/5 + (4 - 2)^2/10 = 0.2 + 0.4 = 0.6$.`, miss: [[0.4, R`Add the $1/n$ term.`]] }],
      ['ck', { k: 'num', q: R`A quadratic (3 columns) is fitted to 20 points. What is the sum of all 20 leverages?`, a: 3, hint: R`Trace of $H$.`, sol: R`$\operatorname{tr}H = $ number of columns $= 3$.`, miss: [[20, R`$\operatorname{tr}H$ counts columns of $X$, not rows.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Curves that are still linear: polynomial columns', goal: 'Fit a polynomial by adding power columns and solving the same normal equations.', b: [
      ['p', R`"Linear" in linear regression means linear in the <b>coefficients</b>, not a straight graph. Add columns $t^2, t^3, \dots$ and the model can bend, but $\hat y = X\beta$ is still a matrix times the coefficient vector, so everything from chapter 1 applies unchanged.`],
      ['an', R`A paint mixer with more colour tubes. Each tube (column) is a fixed shape ($1$, $t$, $t^2$); you only choose how much of each to squeeze. Mixing amounts is linear even if the shapes are curvy.`],
      ['rule', 'Polynomial design', R`$$X_{i,:} = [1,\ t_i,\ t_i^2,\ \dots,\ t_i^d].$$ A degree-$d$ full power basis has $d + 1$ coefficients. Fit with $X^{T}X\hat\beta = X^{T}y$ as before.`],
      ['viz', 'fit2d', 'Press the degree buttons. Higher degrees bend more and the SSE can only go down. With degree 5 and six points the curve passes through every point.', { degs: true, deg: 2, pts: [[-4, 2], [-2.5, -1], [-1, -1.5], [0.5, 0], [2, 1.5], [4, 4]] }],
      ['ex', 'A quadratic least-squares fit', R`$t = (-1, 0, 1, 2)$, $y = (1, 0, 1, 2)$.`, [
        R`Sums: $n = 4$, $\sum t = 2$, $\sum t^2 = 6$, $\sum t^3 = 8$, $\sum t^4 = 18$; $\sum y = 4$, $\sum ty = 4$, $\sum t^2y = 10$.`,
        R`$\begin{bmatrix} 4 & 2 & 6 \\ 2 & 6 & 8 \\ 6 & 8 & 18 \end{bmatrix}\beta = \begin{bmatrix} 4 \\ 4 \\ 10 \end{bmatrix}$ gives $\hat\beta = (0.3, -0.1, 0.5)$.`,
        R`Check row 1: $1.2 - 0.2 + 3 = 4$ ✓. Residuals $(0.1, -0.3, 0.3, -0.1)$, SSE $= 0.2$.`]],
      ['trap', R`Calling $\hat y = \beta_0 + \beta_1 t + \beta_2 t^2$ a nonlinear model. It is nonlinear in $t$ but linear in $\beta$, which is what matters for least squares. $\hat y = \beta_0 e^{\beta_1 t}$, by contrast, really is nonlinear in $\beta$.`],
      ['ck', { k: 'num', q: R`How many coefficients does a full degree-4 polynomial model have?`, a: 5, hint: R`Powers $0$ to $4$.`, sol: R`$t^0, t^1, t^2, t^3, t^4$: five.`, miss: [[4, R`Do not forget the constant column $t^0$.`]] }],
      ['ck', { k: 'vec', q: R`Write the row of a quadratic design matrix for $t = 3$.`, a: [1, 3, 9], l: ['1', 't', 't²'], hint: R`$[1, t, t^2]$.`, sol: R`$[1, 3, 9]$.`, miss: [[[1, 3, 6], R`$t^2 = 9$, not $2t$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'How many distinct inputs you need', goal: 'Decide whether polynomial columns are independent by counting distinct inputs.', b: [
      ['p', R`A polynomial of degree $d$ is pinned down by its values at $d + 1$ distinct points, and a nonzero one has at most $d$ roots. That gives an exact rule for when the power columns are independent.`],
      ['an', R`Two points fix a line, three fix a parabola. Measuring the same point twice is like asking the same witness twice: it does not count as new evidence about the shape.`],
      ['rule', 'Distinct-input rule', R`The columns $1, t, \dots, t^d$ (evaluated at the data) are independent if and only if there are at least $d + 1$ <b>distinct</b> values among the $t_i$. With exactly $d + 1$ observations at distinct inputs, $X$ is square and invertible (a Vandermonde matrix), so the fit interpolates: SSE $= 0$.`],
      ['ex', 'Repeated inputs', R`Quadratic fit, $t = (1, 1, 2, 2)$.`, [
        R`Four rows, but only 2 distinct inputs. A quadratic needs 3.`,
        R`$(t - 1)(t - 2) = t^2 - 3t + 2$ vanishes at every data input, so $z = (2, -3, 1)$ satisfies $Xz = 0$.`,
        R`Dependent columns: infinitely many quadratics give the same fitted values (chapter 2).`]],
      ['trap', R`Counting rows instead of distinct inputs. A million observations at only three distinct temperatures still cannot identify a cubic.`],
      ['ck', { k: 'num', q: R`What is the minimum number of distinct inputs needed for a degree-5 polynomial fit to have unique coefficients?`, a: 6, hint: R`$d + 1$.`, sol: R`$5 + 1 = 6$.`, miss: [[5, R`A degree-5 polynomial has 6 coefficients, so it needs 6 distinct inputs.`]] }],
      ['ck', { k: 'choice', q: R`Cubic fit with $t = (0, 0, 1, 1, 2, 2, 3)$. Are the columns independent?`, o: [
        [R`Yes: 4 distinct inputs, and a cubic needs 4`, true, R`Exactly enough.`],
        [R`No: inputs repeat`, false, R`Repeats are harmless as long as enough distinct values remain.`],
        [R`Yes: 7 rows exceed 4 coefficients`, false, R`Right answer, wrong reason: count distinct inputs.`]],
        hint: R`Count distinct $t$ values.`, sol: R`Distinct values $0, 1, 2, 3$: four, matching $d + 1 = 4$.` }]
    ]},
    { id: 'l11', lv: 3, title: 'Omit a specified power and refit', goal: 'Remove a column when a coefficient is fixed at zero, and refit the rest.', b: [
      ['p', R`Sometimes a model leaves out a power on purpose: no constant (through the origin), or no $t$ term (a symmetric bowl). Fixing a coefficient at zero deletes its column from $X$. The remaining coefficients must be <b>refitted</b>; they are generally different from the full model's.`],
      ['an', R`Removing a player from a team changes how the others play. You cannot keep everyone else's old positions and just leave a gap; the team re-forms.`],
      ['rule', 'Restricted polynomial', R`Example: $\hat y = \beta_0 + \beta_2 t^2 + \beta_3 t^3$ uses $$X_{i,:} = [1,\ t_i^2,\ t_i^3], \qquad \beta = (\beta_0, \beta_2, \beta_3)^{T}.$$ Removing the constant forces the curve through the origin. Removing $t$ from a quadratic leaves an even curve, symmetric about $t = 0$.`],
      ['ex', 'A symmetric bowl', R`$t = (-2, -1, 0, 1, 2)$, $y = (7, 3, 0, 1, 9)$; model $\hat y = \beta_0 + \beta_2 t^2$.`, [
        R`$X$ columns: $(1,1,1,1,1)$ and $(4,1,0,1,4)$. $X^{T}X = \begin{bmatrix} 5 & 10 \\ 10 & 34 \end{bmatrix}$, $X^{T}y = (20, 68)$.`,
        R`$\beta_0 = 4 - 2\beta_2$ from row 1; row 2: $40 - 20\beta_2 + 34\beta_2 = 68$, so $\beta_2 = 2$, $\beta_0 = 0$.`,
        R`Residuals $(-1, 1, 0, -1, 1)$, SSE $= 4$. Adding back the $t$ column would lower it to $3.6$.`]],
      ['trap', R`Taking the full quadratic and just deleting $\beta_1$. For $t = (-1,0,1,2)$, $y = (3,1,1,5)$ the full fit is $0.7 - 0.9t + 1.5t^2$, but the refitted model without $t$ is $1 + t^2$, a different curve.`],
      ['ck', { k: 'vec', q: R`$t = (-1, 0, 1, 2)$, $y = (3, 1, 1, 5)$. Fit $\hat y = \beta_0 + \beta_2 t^2$. Give $(\beta_0, \beta_2)$.`, a: [1, 1], l: ['β₀', 'β₂'], hint: R`Columns $(1,1,1,1)$ and $(1,0,1,4)$. $X^{T}X = \begin{bmatrix} 4 & 6 \\ 6 & 18 \end{bmatrix}$, $X^{T}y = (10, 24)$.`, sol: R`$4\beta_0 + 6\beta_2 = 10$, $6\beta_0 + 18\beta_2 = 24$. Multiply the first by 1.5: $6\beta_0 + 9\beta_2 = 15$. Subtract: $9\beta_2 = 9$, so $\beta_2 = 1$, $\beta_0 = 1$.`, miss: [[[0.7, 1.5], R`Those are the full model's numbers with $\beta_1$ deleted. Refit.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Leave-one-out error without refitting', goal: 'Compute leave-one-out residuals with rᵢ / (1 − hᵢᵢ) and spot influential points.', b: [
      ['p', R`To test a model honestly, predict each point from a fit that never saw it. Doing that $n$ times (leave-one-out cross-validation) sounds like $n$ refits. For least squares there is an exact shortcut using leverages.`],
      ['an', R`A student who helped write the exam scores better on it. The leave-one-out residual is the score on questions the student did not write. High-leverage points "wrote" most of their own question, so their honest error is much bigger than their fitted residual.`],
      ['rule', 'Leave-one-out (PRESS) residual', R`$$r_{(i)} = y_i - \hat y_{(i)} = \frac{r_i}{1 - h_{ii}},$$ where $\hat y_{(i)}$ is the prediction from the fit without point $i$. The sum $\sum r_{(i)}^2$ is the PRESS statistic. It follows from the Sherman–Morrison formula for a rank-one update of $(X^{T}X)^{-1}$.`],
      ['ex', 'Check the shortcut by refitting', R`$t = (0,1,2,3)$, $y = (1,2,2,5)$: $r = (0.3, 0.1, -1.1, 0.7)$, $h = (0.7, 0.3, 0.3, 0.7)$.`, [
        R`Shortcut for point 4: $0.7/(1 - 0.7) = 7/3 \approx 2.33$.`,
        R`Refit without point 4: data $(0,1), (1,2), (2,2)$ give $\hat y = 7/6 + t/2$ (chapter 1, lesson 8).`,
        R`Prediction at $t = 3$: $7/6 + 3/2 = 8/3$. Residual $5 - 8/3 = 7/3$ ✓ same.`]],
      ['trap', R`Judging a model by its training residuals alone. Point 4's training residual is $0.7$, but its honest leave-one-out error is $2.33$, more than three times larger.`],
      ['ck', { k: 'num', q: R`Same data. What is the leave-one-out residual of point 1 ($r_1 = 0.3$, $h_{11} = 0.7$)?`, a: 1, hint: R`$r_1/(1 - h_{11})$.`, sol: R`$0.3/0.3 = 1$.`, miss: [[0.3 / 0.7, R`Divide by $1 - h_{11} = 0.3$, not by $h_{11}$.`], [0.3, R`That is the ordinary residual.`]] }]
    ]}
  ],
  practice: [
    [1, R`Data $(1,2), (3,5), (4,6)$. Write $X$, $\beta$ and $y$ for a straight line with intercept, and state their sizes.`, R`One row per observation, columns $[1, t]$.`, R`$X = \begin{bmatrix} 1 & 1 \\ 1 & 3 \\ 1 & 4 \end{bmatrix}$ ($3\times 2$), $\beta = (\beta_0, \beta_1)^{T}$ (2), $y = (2, 5, 6)^{T}$ (3).`],
    [1, R`Line $\hat y = 1 + 2t$, points $(0, 2), (1, 2), (2, 6)$. Residuals and SSE?`, R`Observed minus fitted, vertically.`, R`$\hat y = (1, 3, 5)$, $r = (1, -1, 1)$, SSE $= 3$. (Not optimal: $\sum r_i = 1 \ne 0$.)`],
    [2, R`Fit a line to $(1,2), (2,4), (3,5), (4,9)$, then give the residuals, SSE and $R^2$.`, R`Lesson 3 gives the coefficients.`, R`$\hat y = -0.5 + 2.2t = (1.7, 3.9, 6.1, 8.3)$, $r = (0.3, 0.1, -1.1, 0.7)$, SSE $= 1.8$. $\bar y = 5$, SST $= 9 + 1 + 0 + 16 = 26$, $R^2 = 1 - 1.8/26 \approx 0.931$.`],
    [2, R`Derive $\hat\beta_1 = S_{ty}/S_{tt}$ from the two straight-line normal equations.`, R`Divide the first equation by $n$ to get $\beta_0 = \bar y - \beta_1\bar t$, substitute into the second.`, R`Row 1: $\beta_0 = \bar y - \beta_1\bar t$. Row 2: $\sum t_i(\bar y - \beta_1\bar t) + \beta_1\sum t_i^2 = \sum t_iy_i$, so $\beta_1(\sum t_i^2 - n\bar t^2) = \sum t_iy_i - n\bar t\bar y$, i.e. $\beta_1 S_{tt} = S_{ty}$.`],
    [2, R`A fit uses $t$ = temperature in °C: $\hat y = 50 + 2t$. Rewrite it for temperature $f$ in °F, where $t = (f - 32)/1.8$.`, R`Substitute and expand.`, R`$\hat y = 50 + 2(f - 32)/1.8 = 50 - 35.56 + 1.111f \approx 14.44 + 1.111f$. Both the slope and the intercept change, because the origin moved as well as the unit.`],
    [3, R`Write the full hat matrix for $t = (0, 1, 2)$ with intercept, and verify $\operatorname{tr}H = 2$ and that $I - H = \frac16 ww^{T}$ with $w = (1, -2, 1)$.`, R`$h_{ij} = \frac1n + \frac{(t_i - \bar t)(t_j - \bar t)}{S_{tt}}$ with $\bar t = 1$, $S_{tt} = 2$.`, R`$H = \frac16\begin{bmatrix} 5 & 2 & -1 \\ 2 & 2 & 2 \\ -1 & 2 & 5 \end{bmatrix}$, trace $12/6 = 2$ ✓. $I - H = \frac16\begin{bmatrix} 1 & -2 & 1 \\ -2 & 4 & -2 \\ 1 & -2 & 1 \end{bmatrix} = \frac16 ww^{T}$ ✓: residuals live on the line through $w$.`],
    [3, R`Find the quadratic through $(0, 1), (1, 0), (2, 3)$ exactly.`, R`Three distinct inputs, three coefficients: solve the square Vandermonde system.`, R`$\beta_0 = 1$; $1 + \beta_1 + \beta_2 = 0$; $1 + 2\beta_1 + 4\beta_2 = 3$. So $\beta_1 + \beta_2 = -1$ and $\beta_1 + 2\beta_2 = 1$: $\beta_2 = 2$, $\beta_1 = -3$. $\hat y = 1 - 3t + 2t^2$, SSE $= 0$.`],
    [3, R`Fit $\hat y = \beta t$ (no intercept) to $(1,2), (2,3), (3,7)$. Show the residuals do not sum to zero, but are perpendicular to $t$.`, R`One column: $\hat\beta = t^{T}y/t^{T}t$.`, R`$\hat\beta = (2 + 6 + 21)/14 = 29/14 \approx 2.071$. $r \approx (-0.071, -1.143, 0.786)$, sum $\approx -0.43 \ne 0$. But $t^{T}r = 29 - 14\cdot 29/14 = 0$ ✓: the certificate holds only for the columns actually in the model.`],
    [4, R`Prove the leave-one-out formula $r_{(i)} = r_i/(1 - h_{ii})$. You may use Sherman–Morrison: $(M - xx^{T})^{-1} = M^{-1} + \dfrac{M^{-1}xx^{T}M^{-1}}{1 - x^{T}M^{-1}x}$.`, R`Let $M = X^{T}X$, $x = x_i$ (row $i$ as a column). The fit without $i$ is $\hat\beta_{(i)} = (M - xx^{T})^{-1}(X^{T}y - xy_i)$. Note $h_{ii} = x^{T}M^{-1}x$.`, R`$x^{T}\hat\beta_{(i)} = x^{T}(M - xx^{T})^{-1}(X^{T}y - xy_i)$. Using Sherman–Morrison, $x^{T}(M - xx^{T})^{-1} = x^{T}M^{-1}/(1 - h_{ii})$. So $\hat y_{(i)} = \frac{x^{T}\hat\beta - h_{ii}y_i}{1 - h_{ii}} = \frac{\hat y_i - h_{ii}y_i}{1 - h_{ii}}$. Then $y_i - \hat y_{(i)} = \frac{y_i - h_{ii}y_i - \hat y_i + h_{ii}y_i}{1 - h_{ii}} = \frac{r_i}{1 - h_{ii}}$.`],
    [4, R`Prove that $0 \le h_{ii} \le 1$ for any hat matrix, that $h_{ii} \ge 1/n$ when $X$ has a ones column, and that $h_{ii} = 1$ forces $r_i = 0$.`, R`$H = H^2 = H^{T}H$, so $h_{ii} = \sum_j h_{ij}^2$. For the second, $H$ contains the projector onto $\mathbf 1$.`, R`$h_{ii} = \sum_j h_{ij}^2 = h_{ii}^2 + \sum_{j \ne i}h_{ij}^2 \ge h_{ii}^2$, so $0 \le h_{ii} \le 1$. If $\mathbf 1 \in \operatorname{Col}(X)$ then $H - \frac1n\mathbf 1\mathbf 1^{T}$ is also a projector (onto the part of $\operatorname{Col}(X)$ perpendicular to $\mathbf 1$) with nonnegative diagonal, so $h_{ii} \ge 1/n$. If $h_{ii} = 1$ then $h_{ij} = 0$ for $j \ne i$, so $\hat y_i = y_i$ and $r_i = 0$: the fit is forced through that point.`]
  ]
});
}
