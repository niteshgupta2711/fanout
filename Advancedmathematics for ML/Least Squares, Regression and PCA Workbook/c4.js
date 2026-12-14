{
COURSE.push({
  id: 'c4', num: '4', title: 'Multiple regression and honest error', blurb: 'Several predictors at once: what each slope means, why training error always falls as you add columns, how to measure error honestly, and the statistics behind standard errors, bias and causation.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Several predictors at once', goal: 'Write the design matrix for p predictors and state every shape.', b: [
      ['p', R`Most responses depend on several inputs. A house price depends on size, age and distance to town. Each input is a <b>predictor</b> and gets its own column; the intercept keeps its ones column. One row per observation, as always.`],
      ['an', R`A recipe with several ingredients. The coefficients are the amounts per unit of each ingredient; the intercept is the base cost of the empty bowl.`],
      ['rule', 'Multiple regression design', R`$$X_{i,:} = [1,\ x_{i1},\ \dots,\ x_{ip}], \qquad \hat y_i = \hat\beta_0 + \sum_{j=1}^{p}\hat\beta_j x_{ij}.$$ With $n$ observations: $X$ is $n\times(p + 1)$, $\beta$ has $p + 1$ entries, $y$ has $n$ entries. Fit with the same normal equations.`],
      ['ex', 'Shapes for a house-price model', R`120 houses, predictors size, age and distance.`, [
        R`$p = 3$ predictors, so $X$ has $3 + 1 = 4$ columns: $X$ is $120\times 4$.`,
        R`$\beta = (\beta_0, \beta_{\text{size}}, \beta_{\text{age}}, \beta_{\text{dist}})$ has 4 entries.`,
        R`$y$ and $r$ have 120 entries; $X^{T}X$ is $4\times 4$.`]],
      ['trap', R`Counting the intercept as a predictor or forgetting it in the column count. $p$ predictors means $p + 1$ columns when there is an intercept.`],
      ['ck', { k: 'vec', q: R`50 observations, 4 predictors, with intercept. Give the shape of $X$ (rows, columns).`, a: [50, 5], l: ['rows', 'columns'], hint: R`Columns = predictors + 1.`, sol: R`$50\times 5$.`, miss: [[[50, 4], R`Add the ones column for the intercept.`], [[5, 50], R`Rows are observations.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'Fit two predictors at once', goal: 'Solve a two-predictor regression, using orthogonal columns when the design allows.', b: [
      ['p', R`A well-planned experiment chooses inputs so the columns are orthogonal. Then $X^{T}X$ is diagonal and every coefficient is a separate one-column projection. The classic example is a $2\times 2$ factorial design: each factor at a low ($-1$) and high ($+1$) level, every combination once.`],
      ['an', R`Interviewing witnesses separately instead of in a group. With orthogonal columns, each coefficient's evidence does not contaminate the others.`],
      ['rule', 'Orthogonal columns decouple', R`If the columns of $X$ are mutually orthogonal, $X^{T}X = \operatorname{diag}(\|x_j\|^2)$ and $$\hat\beta_j = \frac{x_j^{T}y}{x_j^{T}x_j} \quad \text{for each column separately.}$$`],
      ['ex', 'A factorial experiment', R`$x_1 = (-1, 1, -1, 1)$, $x_2 = (-1, -1, 1, 1)$, $y = (1, 3, 4, 8)$, with intercept.`, [
        R`The columns $\mathbf 1, x_1, x_2$ are orthogonal, each with squared length 4.`,
        R`$\hat\beta_0 = 16/4 = 4$, $\hat\beta_1 = (-1 + 3 - 4 + 8)/4 = 1.5$, $\hat\beta_2 = (-1 - 3 + 4 + 8)/4 = 2$.`,
        R`$\hat y = (0.5, 3.5, 4.5, 7.5)$, $r = (0.5, -0.5, -0.5, 0.5)$, SSE $= 1$.`]],
      ['trap', R`Using the one-column formula when columns are <b>not</b> orthogonal. Then each coefficient depends on the others and you must solve the full normal system.`],
      ['ck', { k: 'vec', q: R`Same design, new response $y = (2, 4, 6, 12)$. Give $(\hat\beta_0, \hat\beta_1, \hat\beta_2)$.`, a: [6, 2, 3], l: ['β₀', 'β₁', 'β₂'], hint: R`Each is $x_j^{T}y/4$.`, sol: R`$\hat\beta_0 = 24/4 = 6$, $\hat\beta_1 = (-2 + 4 - 6 + 12)/4 = 2$, $\hat\beta_2 = (-2 - 4 + 6 + 12)/4 = 3$.`, miss: [[[24, 8, 12], R`Divide each dot product by $x_j^{T}x_j = 4$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'A slope holds the other inputs fixed', goal: 'Interpret a multiple-regression coefficient as a change with all other predictors held fixed.', b: [
      ['p', R`In an additive linear model, changing one predictor by $\Delta x_j$ while keeping every other predictor fixed changes the prediction by $\hat\beta_j\Delta x_j$. That "all else equal" clause is the whole meaning of a multiple-regression coefficient.`],
      ['an', R`A mixing desk: moving one slider by one notch changes the sound by that slider's coefficient, provided nobody touches the other sliders.`],
      ['rule', 'Partial effect', R`$$\Delta\hat y = \hat\beta_j\,\Delta x_j \quad (\text{other predictors fixed}).$$ Units: response units per unit of predictor $j$. If several change at once, the changes add: $\Delta\hat y = \sum_j \hat\beta_j\Delta x_j$. An interaction term changes this rule (lesson 5), and a fitted slope alone does not establish causation (lesson 12).`],
      ['ex', 'House prices', R`$\widehat{\text{price}} = 50 + 3\,\text{size} - 2\,\text{age}$ (thousands; size in tens of m², age in years).`, [
        R`10 units bigger, same age: $\Delta = 3\cdot 10 = 30$.`,
        R`10 units bigger and 5 years older: $30 + (-2)(5) = 20$.`,
        R`The age coefficient says older is cheaper <b>for houses of the same size</b>.`]],
      ['trap', R`Comparing two real houses that differ in many ways and attributing the whole price gap to one coefficient. The coefficient describes a controlled comparison the data may not contain.`],
      ['ck', { k: 'num', q: R`$\hat y = 20 + 4x_1 - 3x_2$. Predict the change when $x_1$ rises by 2 and $x_2$ rises by 1.`, a: 5, hint: R`Add the separate changes.`, sol: R`$4\cdot 2 + (-3)\cdot 1 = 5$.`, miss: [[11, R`$x_2$ has coefficient $-3$: its increase lowers $\hat y$.`], [25, R`The intercept does not enter a change.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Through the origin needs a new fit', goal: 'Refit after removing the ones column and see how the error changes.', b: [
      ['p', R`A through-origin model deletes the ones column. That is a different model, so you must refit: the other coefficients usually change, and the residuals no longer sum to zero.`],
      ['an', R`Taking the base price off a menu does not leave the per-item prices correct. The restaurant has to reprice everything to cover the same bills.`],
      ['rule', 'Removing the intercept', R`Delete column $\mathbf 1$ from $X$ and solve the new normal equations. Coefficients stay the same only in the special case where the other columns are orthogonal to $\mathbf 1$ (centred predictors).`],
      ['ex', 'The factorial without intercept', R`$x_1, x_2$ as in lesson 2 are centred (orthogonal to $\mathbf 1$), $y = (1, 3, 4, 8)$.`, [
        R`Because of orthogonality, $\hat\beta_1 = 1.5$ and $\hat\beta_2 = 2$ are unchanged.`,
        R`But $\hat y = (-3.5, -0.5, 0.5, 3.5)$, so $r = (4.5, 3.5, 3.5, 4.5)$.`,
        R`SSE $= 20.25 + 12.25 + 12.25 + 20.25 = 65$, up from $1$: the lost intercept cost $n\bar y^2 = 4\cdot 16 = 64$.`]],
      ['trap', R`Assuming the slopes never change. For uncentred inputs, compare chapter 3: the line through $(1,2), (2,3), (3,7)$ has slope $2.5$ with intercept but $29/14 \approx 2.07$ through the origin.`],
      ['ck', { k: 'choice', q: R`After dropping the intercept, which statement is guaranteed?`, o: [
        [R`The minimum SSE does not decrease`, true, R`You removed a column, so the model family shrank.`],
        [R`The residuals still sum to zero`, false, R`That needed the ones column.`],
        [R`The slopes are unchanged`, false, R`Only if the predictors are centred.`]],
        hint: R`Smaller model family.`, sol: R`Fewer columns can only match or raise the minimum SSE (lesson 6).` }]
    ]},
    { id: 'l5', lv: 3, title: 'Interactions and categorical columns', goal: 'Add a product column or indicator columns and read the changed slopes.', b: [
      ['p', R`Sometimes the effect of $x_1$ depends on $x_2$: fertiliser helps more when there is rain. Add a product column $x_1x_2$, called an <b>interaction</b>. Categories (red, green, blue) enter as 0/1 <b>indicator</b> (dummy) columns. Both keep the model linear in $\beta$.`],
      ['an', R`An interaction is a dimmer switch on another switch: how much light switch 1 gives depends on where switch 2 is set.`],
      ['rule', 'Interaction and indicators', R`With $\hat y = \beta_0 + \beta_1x_1 + \beta_2x_2 + \beta_3x_1x_2$, the slope in $x_1$ is $$\frac{\Delta\hat y}{\Delta x_1} = \beta_1 + \beta_3x_2,$$ no longer a single number. A category with $k$ levels uses $k - 1$ indicators plus the intercept; the left-out level is the baseline.`],
      ['ex', 'Add the interaction to the factorial', R`$x_1x_2 = (1, -1, -1, 1)$, orthogonal to the other three columns; $y = (1, 3, 4, 8)$.`, [
        R`$\hat\beta_3 = (1 - 3 - 4 + 8)/4 = 0.5$; the other coefficients stay $4, 1.5, 2$.`,
        R`Now 4 columns for 4 points: the fit is exact, SSE $= 0$ (the old residual was $0.5\,x_1x_2$).`,
        R`Slope in $x_1$ is $1.5 + 0.5x_2$: $2$ when $x_2 = 1$, $1$ when $x_2 = -1$.`]],
      ['trap', R`Including an indicator for every category <b>and</b> the intercept. The indicators sum to the ones column, so the columns are dependent: the "dummy variable trap".`],
      ['ck', { k: 'num', q: R`In the interaction model above, what is the slope in $x_1$ when $x_2 = -1$?`, a: 1, hint: R`$\beta_1 + \beta_3x_2$.`, sol: R`$1.5 + 0.5(-1) = 1$.`, miss: [[2, R`That is for $x_2 = +1$.`], [1.5, R`With an interaction the slope depends on $x_2$.`]] }],
      ['ck', { k: 'num', q: R`A model has an intercept and a categorical predictor with 5 levels (and nothing else). How many columns does $X$ have?`, a: 5, hint: R`$k - 1$ indicators plus the intercept.`, sol: R`$1 + 4 = 5$.`, miss: [[6, R`Five indicators plus an intercept are dependent. Drop one level.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'More columns never raise training error', goal: 'Prove that enlarging the column space cannot increase the minimum SSE, and know what that does not promise.', b: [
      ['p', R`Add a column, any column, even pure noise, and the minimum training SSE stays the same or falls. The bigger model can always copy the smaller model's fit by setting the new coefficient to zero.`],
      ['an', R`A bigger toolbox never makes a job harder: you can always ignore the new tools. But it can tempt you into using a sledgehammer on a picture frame.`],
      ['rule', 'Nested models', R`$$\operatorname{Col}(X) \subseteq \operatorname{Col}(Z) \implies \min_\gamma \|y - Z\gamma\|^2 \le \min_\beta \|y - X\beta\|^2.$$ The response vector and the observations must stay the same. This guarantees no increase in <b>training</b> error, not better predictions on unseen data. Hence $R^2$ never falls; adjusted $R^2 = 1 - \frac{\text{SSE}/(n - k)}{\text{SST}/(n - 1)}$ (with $k$ columns) can.`],
      ['ex', 'Watch the SSE fall', R`Factorial data $y = (1, 3, 4, 8)$.`, [
        R`Intercept only: SSE $= \sum(y_i - 4)^2 = 9 + 1 + 0 + 16 = 26$.`,
        R`Add $x_1$ and $x_2$: SSE $= 1$.`,
        R`Add $x_1x_2$: SSE $= 0$. Each larger family contains the previous fits.`]],
      ['trap', R`Comparing SSE across data sets, or after dropping some rows. The inequality needs the same $y$ and the same observations.`],
      ['ck', { k: 'choice', q: R`Adding a column of random noise to $X$ will…`, o: [
        [R`leave the training SSE the same or lower it`, true, R`The bigger family contains every old fit.`],
        [R`always lower the test error`, false, R`Nothing about unseen data is guaranteed; noise columns usually hurt it.`],
        [R`raise the training SSE, since noise is bad`, false, R`The new coefficient can be set to 0, so it cannot get worse.`]],
        hint: R`Nested column spaces.`, sol: R`$\operatorname{Col}(X) \subseteq \operatorname{Col}([X, z])$, so the minimum SSE cannot rise.` }],
      ['ck', { k: 'num', q: R`$n = 20$, $k = 4$ columns (intercept + 3 predictors), $R^2 = 0.8$. Compute adjusted $R^2$ (3 decimal places).`, a: 1 - 0.2 * 19 / 16, hint: R`Adjusted $R^2 = 1 - (1 - R^2)\frac{n - 1}{n - k}$.`, sol: R`$1 - 0.2\cdot 19/16 = 1 - 0.2375 = 0.7625$.`, miss: [[0.8, R`Adjusted $R^2$ penalises the number of columns.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Overfitting: training error versus test error', goal: 'Choose model complexity with held-out data rather than training error.', b: [
      ['p', R`Training SSE always falls with more columns, so it cannot choose the model. A model that is too flexible fits the noise in this sample: <b>overfitting</b>. The honest measure is the error on data the fit never saw: a validation set, cross-validation, and a final untouched test set.`],
      ['an', R`Memorising last year's exam answers gets 100% on last year's exam and fails this year's. Training error is last year's exam.`],
      ['rule', 'Train, validate, test', R`Fit on training rows. Compare candidate models (degree, which predictors, penalty $\lambda$) by validation or cross-validation error. Report the chosen model's error on test rows used exactly once. Expected test error splits into $\text{bias}^2 + \text{variance} + \text{noise}$: flexible models lower bias but raise variance.`],
      ['viz', 'fit2d', 'Purple points are training data; hollow red circles are new test points from the same pattern. Raise the degree: training SSE falls to zero, test SSE eventually explodes.', { degs: [1, 2, 3, 5], deg: 1, fixed: true, pts: [[-4, -2.5], [-2.5, -0.5], [-1, -1], [0.5, 0.5], [2, 0], [3.5, 2.5]], test: [[-3.2, -1.5], [-1.8, -0.8], [0, 0.2], [1.2, 0.6], [2.8, 1.3], [4.2, 2.6]] }],
      ['ex', 'Choosing a degree', R`Validation SSE for degrees 1 to 5: $9.1, 4.0, 4.3, 6.8, 31.2$. Training SSE: $8.5, 3.2, 2.9, 1.1, 0$.`, [
        R`Training SSE keeps falling, as it must.`,
        R`Validation SSE is smallest at degree 2.`,
        R`Choose degree 2, refit on training (or training + validation), and report test error once.`]],
      ['trap', R`Tuning on the test set. Each look at test error that changes a decision turns it into validation data, and the reported error becomes optimistic.`],
      ['ck', { k: 'num', q: R`Using the validation numbers in the example, which degree should be chosen?`, a: 2, hint: R`Smallest validation SSE.`, sol: R`Degree 2 ($4.0$).`, miss: [[5, R`Degree 5 has the smallest <b>training</b> SSE; that is overfitting.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Collinearity and the dummy trap', goal: 'Handle exactly and nearly dependent predictors and measure the damage with VIF.', b: [
      ['p', R`If one predictor is an exact combination of others, $Xz = 0$ for some $z \ne 0$ and the coefficients are not unique (chapter 2). The normal equations still hold; the inverse formula $(X^{T}X)^{-1}X^{T}y$ does not. If predictors are only <b>nearly</b> dependent (collinear), coefficients are unique but their uncertainty balloons.`],
      ['an', R`Two students who always study together both improve. Which of them deserves the credit for the group's grade? The data cannot say.`],
      ['rule', 'Dependent and collinear columns', R`$$Xz = 0 \implies X(\hat\beta + z) = X\hat\beta.$$ The pseudoinverse selects the minimum-norm coefficients. For near collinearity, the variance inflation factor of predictor $j$ is $$\text{VIF}_j = \frac{1}{1 - R_j^2},$$ where $R_j^2$ is the $R^2$ from regressing $x_j$ on the other predictors. It multiplies the variance of $\hat\beta_j$.`],
      ['ex', 'The dummy trap as a null vector', R`Intercept plus indicators $d_A$ and $d_B$ for a two-level category.`, [
        R`Every row has exactly one of $d_A, d_B$ equal to 1, so $d_A + d_B = \mathbf 1$.`,
        R`$z = (1, -1, -1)$ (for columns $\mathbf 1, d_A, d_B$) gives $Xz = 0$.`,
        R`Fix: drop one indicator (or the intercept). The fitted values do not change.`]],
      ['trap', R`Dropping a predictor because its coefficient is "not significant" under collinearity. Both partners can look insignificant individually while together they matter a lot.`],
      ['ck', { k: 'num', q: R`Regressing $x_j$ on the other predictors gives $R_j^2 = 0.9$. What is $\text{VIF}_j$?`, a: 10, hint: R`$1/(1 - R_j^2)$.`, sol: R`$1/0.1 = 10$: the variance of $\hat\beta_j$ is 10 times what it would be with an uncorrelated predictor.`, miss: [[1 / 0.9, R`Use $1 - R_j^2 = 0.1$ in the denominator.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'Regression as a statistical model', goal: 'Derive that least squares is unbiased and compute the covariance σ²(XᵀX)⁻¹.', b: [
      ['p', R`So far least squares was geometry. Statistics adds a model of where the data came from: $y = X\beta + \varepsilon$, with a true but unknown $\beta$ and random noise $\varepsilon$. Then $\hat\beta$ is a random vector, and we can ask how far it typically lands from the truth.`],
      ['an', R`Throwing darts at a hidden bullseye. Unbiased means the darts centre on the bullseye; the covariance says how widely they scatter.`],
      ['rule', 'Mean and covariance of the estimator', R`Assume $\mathbb E[\varepsilon] = 0$ and $\operatorname{Cov}(\varepsilon) = \sigma^2 I$, with $X$ fixed and full column rank. Then $\hat\beta = \beta + (X^{T}X)^{-1}X^{T}\varepsilon$, so $$\mathbb E[\hat\beta] = \beta, \qquad \operatorname{Cov}(\hat\beta) = \sigma^2(X^{T}X)^{-1}.$$ For a straight line, $\operatorname{Var}(\hat\beta_1) = \sigma^2/S_{tt}$: spreading the inputs out makes the slope more precise.`],
      ['ex', 'Standard error of a slope', R`Inputs $t = (0,1,2,3)$, so $S_{tt} = 5$; noise $\sigma = 1$.`, [
        R`$\operatorname{Var}(\hat\beta_1) = 1/5 = 0.2$.`,
        R`Standard error $\sqrt{0.2} \approx 0.447$.`,
        R`Doubling every input ($S_{tt} = 20$) halves the standard error to $\approx 0.224$.`]],
      ['trap', R`Thinking more data in the same spot always helps the slope. Precision depends on $S_{tt}$, the spread of the inputs. A thousand points at one $t$ give no slope at all.`],
      ['ck', { k: 'num', q: R`Noise $\sigma = 2$ and $S_{tt} = 16$. What is the standard error of $\hat\beta_1$?`, a: 0.5, hint: R`$\sigma/\sqrt{S_{tt}}$.`, sol: R`$2/4 = 0.5$.`, miss: [[0.25, R`That is the variance $\sigma^2/S_{tt}$; take the square root.`], [0.125, R`You divided $\sigma$ by $S_{tt}$. Divide by $\sqrt{S_{tt}} = 4$: $2/4 = 0.5$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Estimating the noise: degrees of freedom', goal: 'Estimate σ² with SSE/(n − k) and explain why the divisor is n − k.', b: [
      ['p', R`$\sigma^2$ is unknown, so estimate it from the residuals. Dividing SSE by $n$ underestimates it, because the fit has already bent toward the data using $k$ coefficients. The right divisor is $n - k$, the <b>residual degrees of freedom</b>.`],
      ['an', R`Each coefficient "spends" one observation to position the fit. What is left over, $n - k$ observations' worth, is the honest sample of noise.`],
      ['rule', 'Unbiased noise estimate', R`$r = (I - H)\varepsilon$, and $\mathbb E\|r\|^2 = \sigma^2\operatorname{tr}(I - H) = \sigma^2(n - k)$. So $$\hat\sigma^2 = \frac{\text{SSE}}{n - k}$$ is unbiased, where $k$ is the number of columns of $X$. The standard error of $\hat\beta_j$ is $\hat\sigma\sqrt{[(X^{T}X)^{-1}]_{jj}}$, and $\hat\beta_j/\text{SE}_j$ is the t-statistic.`],
      ['ex', 'The four-point fit', R`SSE $= 1.8$, $n = 4$, $k = 2$, $S_{tt} = 5$, $\hat\beta_1 = 1.2$.`, [
        R`$\hat\sigma^2 = 1.8/2 = 0.9$.`,
        R`$\text{SE}(\hat\beta_1) = \sqrt{0.9/5} = \sqrt{0.18} \approx 0.424$.`,
        R`t-statistic $1.2/0.424 \approx 2.83$ on 2 degrees of freedom.`]],
      ['trap', R`Dividing by $n$ or $n - 1$ by habit. With $k$ fitted coefficients the divisor is $n - k$; for a line with intercept that is $n - 2$.`],
      ['ck', { k: 'num', q: R`SSE $= 12$ from $n = 8$ observations and a line with intercept. What is $\hat\sigma^2$?`, a: 2, hint: R`$n - k = 8 - 2$.`, sol: R`$12/6 = 2$.`, miss: [[1.5, R`Divide by $n - k = 6$, not $n = 8$.`], [12 / 7, R`Divide by $n - k = 6$, not $n - 1$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'What a multiple-regression slope really is', goal: 'Use the Frisch–Waugh–Lovell theorem: a coefficient is a simple regression on a residualised predictor.', b: [
      ['p', R`Where does $\hat\beta_j$ in a multiple regression come from? Remove from $x_j$ everything the other columns can explain (regress $x_j$ on them and keep the residual $\tilde x_j$). Then $\hat\beta_j$ is just the one-column fit of $y$ on $\tilde x_j$. The coefficient measures what $x_j$ adds <b>beyond</b> the others.`],
      ['an', R`To judge a singer in a choir, first subtract everything the rest of the choir already sings. Only her unique part can be credited to her.`],
      ['rule', 'Frisch–Waugh–Lovell', R`Let $X = [X_{-j},\ x_j]$ and $\tilde x_j = (I - H_{-j})x_j$, the residual of $x_j$ after regressing on the other columns. Then $$\hat\beta_j = \frac{\tilde x_j^{T}y}{\tilde x_j^{T}\tilde x_j}.$$ The simple-regression slope $S_{ty}/S_{tt}$ is the special case where the only other column is $\mathbf 1$, and residualising on $\mathbf 1$ means centring.`],
      ['ex', 'Partial out one predictor', R`$x_1 = (0,1,2,3)$, $x_2 = (0,0,1,1)$, $y = (1,3,3,6)$, with intercept. The full fit is $\hat\beta = (0.75, 2.5, -2.5)$.`, [
        R`Regress $x_2$ on $[\mathbf 1, x_1]$: slope $2/5 = 0.4$, intercept $-0.1$, so $\tilde x_2 = (0.1, -0.3, 0.3, -0.1)$.`,
        R`$\tilde x_2^{T}y = 0.1 - 0.9 + 0.9 - 0.6 = -0.5$ and $\tilde x_2^{T}\tilde x_2 = 0.2$.`,
        R`$\hat\beta_2 = -0.5/0.2 = -2.5$ ✓ matches the full fit.`]],
      ['trap', R`Thinking a coefficient summarises the raw relation between $x_j$ and $y$. Here $x_2$ and $y$ rise together overall, yet $\hat\beta_2 = -2.5$: once $x_1$ is accounted for, more $x_2$ goes with less $y$.`],
      ['ck', { k: 'num', q: R`Keep the same predictors (so $\tilde x_2 = (0.1, -0.3, 0.3, -0.1)$ is unchanged) but use the new response $y = (1, 2, 4, 5)$. What is $\hat\beta_2$ in the full model?`, a: 1, hint: R`Only the numerator $\tilde x_2^{T}y$ changes; the denominator is still $0.2$.`, sol: R`$\tilde x_2^{T}y = 0.1 - 0.6 + 1.2 - 0.5 = 0.2$, so $\hat\beta_2 = 0.2/0.2 = 1$.`, miss: [[0.2, R`That is the dot product; divide by $\tilde x_2^{T}\tilde x_2 = 0.2$.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Omitted variables and causation', goal: 'Compute omitted-variable bias and explain why a slope is not a causal effect.', b: [
      ['p', R`Leave out a predictor that matters and is correlated with one you kept, and the kept slope absorbs part of its effect. This <b>omitted-variable bias</b> is the precise reason correlation is not causation in regression.`],
      ['an', R`Ice-cream sales predict drownings. Leave out temperature (which drives both) and ice cream gets the blame.`],
      ['rule', 'Short versus long regression', R`Long model $y \approx \beta_0 + \beta_1x_1 + \beta_2x_2$; short model with $x_2$ omitted. Let $\delta$ be the slope from regressing $x_2$ on $[\mathbf 1, x_1]$. Then, exactly in-sample, $$\tilde\beta_1^{\text{short}} = \hat\beta_1 + \hat\beta_2\,\delta.$$ The bias term vanishes only if $x_2$ does not matter ($\beta_2 = 0$) or is unrelated to $x_1$ ($\delta = 0$). Randomised experiments force $\delta \approx 0$, which is why they can support causal claims.`],
      ['ex', 'Check it on the previous data', R`Long fit $\hat\beta_1 = 2.5$, $\hat\beta_2 = -2.5$; $\delta = 0.4$ (from lesson 11).`, [
        R`Prediction for the short slope: $2.5 + (-2.5)(0.4) = 1.5$.`,
        R`Direct short fit of $y = (1,3,3,6)$ on $x_1$: $S_{xy} = 7.5$, $S_{xx} = 5$, slope $1.5$ ✓.`,
        R`Leaving out $x_2$ shrank the slope from $2.5$ to $1.5$.`]],
      ['trap', R`"Controlling for more variables always reduces bias." Adding a variable caused by the response, or caused by both $x$ and $y$ (a collider), can create bias. Which variables to include is a causal question, not a fitting question.`],
      ['ck', { k: 'num', q: R`True effects $\beta_1 = 0$, $\beta_2 = 3$, and $x_2$ on $x_1$ has slope $\delta = 0.5$. If you omit $x_2$, what slope on $x_1$ do you expect?`, a: 1.5, hint: R`$\beta_1 + \beta_2\delta$.`, sol: R`$0 + 3\cdot 0.5 = 1.5$: a spurious effect from nothing.`, miss: [[0, R`That is the true effect; the short regression is biased by $\beta_2\delta$.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'Gauss–Markov: why least squares is the default', goal: 'State the Gauss–Markov theorem and know when shrinkage beats it.', b: [
      ['p', R`Among all estimators that are <b>linear</b> in $y$ and <b>unbiased</b>, least squares has the smallest variance. That is the Gauss–Markov theorem: OLS is "BLUE", the best linear unbiased estimator. It needs no normality, only uncorrelated noise with equal variance.`],
      ['an', R`Among all honest scales (no systematic error) built from springs and levers, the least-squares scale wobbles least. A slightly dishonest scale, though, might wobble much less.`],
      ['rule', 'Gauss–Markov', R`If $y = X\beta + \varepsilon$, $\mathbb E\varepsilon = 0$, $\operatorname{Cov}\varepsilon = \sigma^2I$, and $\tilde\beta = Cy$ is unbiased for every $\beta$ ($CX = I$), then $\operatorname{Cov}(\tilde\beta) - \operatorname{Cov}(\hat\beta) \succeq 0$. With unequal or correlated noise the best estimator is weighted/generalised least squares (chapter 2). Biased estimators such as ridge can have lower mean squared error, especially with collinear or many predictors.`],
      ['ex', 'Proof idea', R`Write $C = (X^{T}X)^{-1}X^{T} + D$.`, [
        R`Unbiasedness $CX = I$ forces $DX = 0$.`,
        R`$\operatorname{Cov}(Cy) = \sigma^2CC^{T} = \sigma^2[(X^{T}X)^{-1} + DD^{T}]$, because the cross terms contain $DX = 0$.`,
        R`$DD^{T} \succeq 0$, so OLS has the smallest covariance ✓.`]],
      ['trap', R`Reading "best" as "best overall". It is best only among linear unbiased estimators. James–Stein and ridge show that giving up unbiasedness can lower total error.`],
      ['ck', { k: 'choice', q: R`Which assumption is <b>not</b> needed for Gauss–Markov?`, o: [
        [R`Normally distributed noise`, true, R`Normality is needed for exact t-tests, not for BLUE.`],
        [R`Zero-mean noise`, false, R`Needed for unbiasedness.`],
        [R`Equal variance, uncorrelated noise`, false, R`Needed; otherwise GLS is better.`]],
        hint: R`Gauss–Markov uses only means and covariances.`, sol: R`Only first and second moments enter the proof.` }]
    ]},
    { id: 'l14', lv: 4, title: 'More parameters than data: double descent', goal: 'Describe minimum-norm interpolation when k > n and the double-descent curve.', b: [
      ['p', R`With more columns than observations ($k > n$), typically infinitely many coefficient vectors fit the training data exactly. The pseudoinverse (or gradient descent from zero) picks the minimum-norm interpolator. Surprisingly, its test error, after peaking near $k = n$, can fall again as $k$ grows. This is the <b>double-descent</b> curve seen in modern neural networks.`],
      ['an', R`Near $k = n$ the model has exactly enough freedom to hit every point, so it contorts itself wildly. With far more freedom it can hit every point gently, choosing the smoothest of many options.`],
      ['rule', 'Minimum-norm interpolation', R`If $X$ ($n\times k$, $k \ge n$) has full row rank, then $\hat\beta = X^{+}y = X^{T}(XX^{T})^{-1}y$ satisfies $X\hat\beta = y$ and has the smallest norm among all interpolators. The test-error peak sits where $XX^{T}$ is nearly singular ($k \approx n$), because the smallest singular value is tiny and $\|\hat\beta\|$ explodes, the conditioning story of chapter 2.`],
      ['ex', 'Two parameters, one observation', R`$X = \begin{bmatrix} 1 & 2 \end{bmatrix}$, $y = 5$.`, [
        R`$XX^{T} = 5$, so $\hat\beta = X^{T}\cdot 5/5 = (1, 2)$.`,
        R`Check: $1 + 4 = 5$ ✓ interpolates.`,
        R`Any other interpolator, such as $(5, 0)$, is longer: $\|(5,0)\|^2 = 25 > 5$.`]],
      ['trap', R`Concluding that classical overfitting warnings are wrong. Double descent depends on the minimum-norm choice, the data distribution and the features; ridge-tuned models often avoid the peak entirely.`],
      ['ck', { k: 'vec', q: R`$X = \begin{bmatrix} 2 & 1 \end{bmatrix}$, $y = 10$. Find the minimum-norm interpolator.`, a: [4, 2], hint: R`$X^{T}(XX^{T})^{-1}y$ with $XX^{T} = 5$.`, sol: R`$(2, 1)\cdot 10/5 = (4, 2)$. Check $8 + 2 = 10$ ✓.`, miss: [[[5, 0], R`$(5, 0)$ interpolates but is longer than $(4, 2)$.`]] }]
    ]}
  ],
  practice: [
    [1, R`$n = 50$ observations, $p = 4$ predictors, with intercept. State the sizes of $X$, $\beta$, $y$, $X^{T}X$ and $H$.`, R`Columns = $p + 1$.`, R`$X$: $50\times 5$; $\beta$: 5; $y$: 50; $X^{T}X$: $5\times 5$; $H$: $50\times 50$.`],
    [2, R`$\hat y = 12 + 0.8x_1 - 1.5x_2 + 2x_3$. Two units differ by $\Delta x = (5, 2, -1)$. Predicted difference?`, R`Sum of $\hat\beta_j\Delta x_j$.`, R`$0.8\cdot 5 - 1.5\cdot 2 + 2\cdot(-1) = 4 - 3 - 2 = -1$.`],
    [2, R`Factorial design ($x_1 = (-1,1,-1,1)$, $x_2 = (-1,-1,1,1)$), $y = (2, 4, 6, 12)$. Fit with intercept, give residuals and SSE, then add the interaction.`, R`Each coefficient is $x_j^{T}y/4$.`, R`$\hat\beta = (6, 2, 3)$, $\hat y = (1, 5, 7, 11)$, $r = (1, -1, -1, 1)$, SSE $= 4$. Interaction $(2 - 4 - 6 + 12)/4 = 1$; the residual equals $1\cdot x_1x_2$, so adding it gives SSE $0$.`],
    [2, R`A categorical colour predictor has levels red, green, blue. Write the columns of $X$ for a model with intercept using red as baseline, and explain what $\beta_{\text{green}}$ means.`, R`$k - 1 = 2$ indicators.`, R`Columns $\mathbf 1, d_{\text{green}}, d_{\text{blue}}$. $\beta_0$ is the red mean (fitted), $\beta_{\text{green}}$ is (green mean) minus (red mean).`],
    [3, R`Prove the nested-model inequality $\min_\gamma\|y - Z\gamma\|^2 \le \min_\beta\|y - X\beta\|^2$ when $\operatorname{Col}(X) \subseteq \operatorname{Col}(Z)$.`, R`Every $X\beta$ equals some $Z\gamma$.`, R`Let $\hat\beta$ be optimal for $X$. Since $X\hat\beta \in \operatorname{Col}(Z)$, there is $\gamma_0$ with $Z\gamma_0 = X\hat\beta$. Then $\min_\gamma \|y - Z\gamma\|^2 \le \|y - Z\gamma_0\|^2 = \|y - X\hat\beta\|^2$.`],
    [3, R`A line with intercept is fitted to 8 points: SSE $= 12$, $S_{tt} = 8$, $\hat\beta_1 = 1.8$. Compute $\hat\sigma^2$, $\text{SE}(\hat\beta_1)$ and the t-statistic.`, R`$\hat\sigma^2 = \text{SSE}/(n - 2)$.`, R`$\hat\sigma^2 = 12/6 = 2$, $\text{SE} = \sqrt{2/8} = 0.5$, $t = 1.8/0.5 = 3.6$.`],
    [3, R`Two predictors have correlation $0.95$ (and there are no others). What is the VIF of each? What does that do to the standard errors?`, R`With two predictors, $R_j^2 = \rho^2$.`, R`$R_j^2 = 0.9025$, VIF $= 1/0.0975 \approx 10.26$. Variances are inflated about 10-fold, so standard errors about $\sqrt{10.26} \approx 3.2$ times larger than with uncorrelated predictors.`],
    [4, R`Prove $\mathbb E[\hat\beta] = \beta$ and $\operatorname{Cov}(\hat\beta) = \sigma^2(X^{T}X)^{-1}$ under $y = X\beta + \varepsilon$, $\mathbb E\varepsilon = 0$, $\operatorname{Cov}\varepsilon = \sigma^2I$.`, R`Substitute $y$ into $(X^{T}X)^{-1}X^{T}y$.`, R`$\hat\beta = (X^{T}X)^{-1}X^{T}(X\beta + \varepsilon) = \beta + M\varepsilon$ with $M = (X^{T}X)^{-1}X^{T}$. Mean: $\beta + M\cdot 0 = \beta$. Covariance: $M(\sigma^2I)M^{T} = \sigma^2(X^{T}X)^{-1}X^{T}X(X^{T}X)^{-1} = \sigma^2(X^{T}X)^{-1}$.`],
    [4, R`Prove $\mathbb E[\text{SSE}] = (n - k)\sigma^2$.`, R`$r = (I - H)y = (I - H)\varepsilon$; use $\mathbb E[\varepsilon^{T}A\varepsilon] = \sigma^2\operatorname{tr}A$.`, R`$(I - H)X = 0$, so $r = (I - H)\varepsilon$. $\text{SSE} = \varepsilon^{T}(I - H)^{T}(I - H)\varepsilon = \varepsilon^{T}(I - H)\varepsilon$ (symmetric, idempotent). $\mathbb E = \sigma^2\operatorname{tr}(I - H) = \sigma^2(n - k)$.`],
    [4, R`Derive the omitted-variable identity $\tilde\beta_1 = \hat\beta_1 + \hat\beta_2\delta$ for in-sample fits, where all models include an intercept and $\delta$ is the slope of $x_2$ on $x_1$.`, R`Write $y = \hat\beta_0 + \hat\beta_1x_1 + \hat\beta_2x_2 + r$ and regress both sides on $[\mathbf 1, x_1]$; regression is linear in the response.`, R`The short slope is a linear function of the response: $\text{slope}(y) = \hat\beta_1\,\text{slope}(x_1) + \hat\beta_2\,\text{slope}(x_2) + \text{slope}(r)$, intercept terms contributing $0$. $\text{slope}(x_1) = 1$, $\text{slope}(x_2) = \delta$, and $\text{slope}(r) = 0$ because $r \perp \mathbf 1, x_1$. Hence $\tilde\beta_1 = \hat\beta_1 + \hat\beta_2\delta$.`],
    [4, R`Prove the Gauss–Markov theorem.`, R`Any linear unbiased $Cy$ has $CX = I$. Write $C = (X^{T}X)^{-1}X^{T} + D$.`, R`$CX = I + DX = I$ gives $DX = 0$. $\operatorname{Cov}(Cy) = \sigma^2CC^{T} = \sigma^2[(X^{T}X)^{-1} + (X^{T}X)^{-1}X^{T}D^{T} + DX(X^{T}X)^{-1} + DD^{T}] = \sigma^2[(X^{T}X)^{-1} + DD^{T}]$. The excess $\sigma^2DD^{T}$ is PSD, so $a^{T}\tilde\beta$ has variance at least that of $a^{T}\hat\beta$ for every $a$.`]
  ]
});
}
