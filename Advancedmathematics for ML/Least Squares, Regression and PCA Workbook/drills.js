// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, dot, ang, sum } = K;
const pts = (X, Y) => X.map((x, i) => `(${x}, ${Y[i]})`).join(', ');
const fit = (X, Y) => { const k = X.length, mx = sum(X) / k, my = sum(Y) / k, Sxx = sum(X.map(x => (x - mx) ** 2)), Sxy = sum(X.map((x, i) => (x - mx) * (Y[i] - my))), b = Sxy / Sxx; return { mx, my, Sxx, Sxy, b, a: my - b * mx, res: X.map((x, i) => Y[i] - (my - b * mx) - b * x) }; };

D('c1-l3', 1, 'Score a line', r => {
  const X = [1, 2, 3], Y = r.vec(3, 0, 9), a = r.i(-1, 4), b = r.i(-1, 3), e = X.map((x, i) => Y[i] - a - b * x);
  return { q: R`The line $\hat y = ${a}${s(b)}x$ is used for the points $${pts(X, Y)}$. Find the sum of squared errors.`, a: sum(e.map(x => x * x)), hint: 'Observed minus fitted for each point, then square and add.', sol: R`Residuals $${e.join(', ')}$. Squares: $${e.map(x => x * x).join(' + ')} = ${sum(e.map(x => x * x))}$.`, miss: [[sum(e), 'You added the residuals without squaring them.'], [sum(e.map(Math.abs)), 'Square them, do not just drop the signs.']] };
});
D('c3-l4', 2, 'Slope and intercept from sums', r => {
  const X = r.pick([[1, 2, 3], [0, 1, 2, 3], [1, 2, 3, 4], [0, 2, 4], [1, 2, 4, 5]]), Y = X.map(() => r.i(0, 10)), f = fit(X, Y); if (Math.abs(f.b) < 0.05 || (f.a && Math.abs(f.a) < 0.05)) return null;
  return { q: R`Fit $\hat y = a + bx$ to $${pts(X, Y)}$. Round to 2 decimals.`, a: [f.a, f.b], l: ['a', 'b'], hint: R`$b = S_{xy}/S_{xx}$ with both variables centred. Then $a = \bar y - b\bar x$.`, sol: R`$\bar x = ${n(f.mx)}$, $\bar y = ${n(f.my)}$. $S_{xy} = ${n(f.Sxy)}$, $S_{xx} = ${n(f.Sxx)}$. So $b = ${n(f.b)}$ and $a = ${n(f.a)}$.`, miss: [[[f.b, f.a], 'Right numbers, wrong boxes: a is the intercept.'], [[f.my, f.b], 'The slope is right. The intercept is the mean of y minus slope times mean of x.']] };
});
D('c3-l6', 1, 'Predict', r => {
  const a = r.i(-8, 12), b = r.pick([0.5, 1.5, 2, 2.5, -0.5, -1.5, 3]), x = r.i(2, 20), e = r.nz(-6, 6);
  return { q: R`A fitted line is $\hat y = ${a}${s(b)}x$. Predict $y$ at $x = ${x}$. The observed value was $${n(a + b * x + e)}$: what is the residual?`, a: [a + b * x, e], l: ['prediction', 'residual'], hint: 'Residual means observed minus fitted.', sol: R`$\hat y = ${a}${s(b)}\cdot${x} = ${n(a + b * x)}$. Residual $= ${n(a + b * x + e)} - ${p(a + b * x)} = ${e}$.`, miss: [[[a + b * x, -e], 'Observed minus fitted, not the other way round.']] };
});
D('c3-l7', 2, 'R squared', r => {
  const T = r.i(20, 90), E = r.i(1, T - 2);
  return { q: R`The total variation is $${T}$ and the sum of squared residuals is $${E}$. Find $R^2$. Round to 2 decimals.`, a: 1 - E / T, hint: 'Which share of the variation is left over? Take the rest.', sol: R`$1 - ${E}/${T} = ${n(1 - E / T)}$.`, miss: [[E / T, 'That is the share left unexplained.']] };
});
D('c3-l8', 3, 'Leverage and leave-one-out', r => {
  const X = r.pick([[1, 2, 3, 4, 10], [0, 1, 2, 3], [1, 2, 3, 6], [2, 4, 6, 8, 20]]), i = r.i(0, X.length - 1), f = fit(X, X), h = 1 / X.length + (X[i] - f.mx) ** 2 / f.Sxx, e = r.nz(-4, 4), l = e / (1 - h); if (h > 0.96) return null;
  return { q: R`In a straight-line fit with inputs $${X.join(', ')}$, find the leverage of $x = ${X[i]}$. Its residual is $${e}$: what would the residual be if this point were left out of the fit? Round to 2 decimals.`, a: [h, l], l: ['leverage', 'left-out residual'], hint: R`$h = 1/n + (x-\bar x)^2/S_{xx}$, then divide the residual by $1 - h$.`, sol: R`$\bar x = ${n(f.mx)}$, $S_{xx} = ${n(f.Sxx)}$, so $h = \tfrac1{${X.length}} + \tfrac{${n((X[i] - f.mx) ** 2)}}{${n(f.Sxx)}} = ${n(h)}$. Left-out residual $= ${e}/(1 - ${n(h)}) = ${n(l)}$.` };
});
D('c2-l4', 3, 'Shortest of many solutions', r => {
  const a = [r.nz(-3, 4), r.nz(-3, 4)], q = dot(a, a), k = r.nz(-4, 4), b = q * k * r.pick([1, 0.5]), x = a.map(v => v * b / q);
  return { q: R`Of all solutions of $${a[0]}x_1${s(a[1])}x_2 = ${n(b)}$, which one is shortest?`, a: x, l: ['x₁', 'x₂'], hint: 'The shortest solution points along the row itself.', sol: R`Take $\mathbf x = c\,${ang(a)}$. Then $${q}c = ${n(b)}$, so $c = ${n(b / q)}$ and $\mathbf x = ${ang(x)}$.` };
});
D('c2-l9', 2, 'Ridge with one feature', r => {
  const A = r.i(4, 20), B = r.nz(-30, 40), l = r.pick([1, 2, 4, 5, 10, 20]); if (Math.abs(B / (A + l)) < 0.05) return null;
  return { q: R`For one centred feature, $\sum x^2 = ${A}$ and $\sum xy = ${B}$. Give the ordinary slope and the ridge slope with $\lambda = ${l}$. Round to 2 decimals.`, a: [B / A, B / (A + l)], l: ['ordinary', 'ridge'], hint: 'Ridge adds the penalty to the bottom.', sol: R`Ordinary: $${B}/${A} = ${n(B / A)}$. Ridge: $${B}/(${A} + ${l}) = ${n(B / (A + l))}$. The slope is pulled towards zero, never through it.` };
});
D('c2-l11', 2, 'Weighted average as least squares', r => {
  const y = r.vec(3, 0, 12), w = r.vec(3, 1, 6), m = sum(w.map((q, i) => q * y[i])) / sum(w); if (new Set(w).size < 2) return null;
  return { q: R`Find the constant $c$ that minimises $\sum w_i(y_i - c)^2$ for $y = ${y.join(', ')}$ and weights $${w.join(', ')}$. Round to 2 decimals.`, a: m, l: 'c =', hint: 'Set the derivative to zero. You get an average with weights.', sol: R`$c = \dfrac{${w.map((q, i) => q + '\\cdot' + y[i]).join(' + ')}}{${sum(w)}} = ${n(m)}$.`, miss: [[sum(y) / 3, 'That is the plain average. Use the weights.']] };
});
D('c4-l10', 2, 'Estimate the noise', r => {
  const N = r.i(8, 40), k = r.i(1, 5), E = r.i(10, 200);
  return { q: R`A regression with an intercept and $${k}$ ${k === 1 ? 'slope' : 'slopes'} on $${N}$ observations has a sum of squared residuals of $${E}$. Estimate the noise variance $\sigma^2$. Round to 2 decimals.`, a: E / (N - k - 1), hint: 'Divide by observations minus fitted coefficients. The intercept counts.', sol: R`$${E}/(${N} - ${k + 1}) = ${n(E / (N - k - 1))}$.`, miss: [[E / N, 'That is too small on average. Take away one for each fitted coefficient.'], [E / (N - k), 'Count the intercept too.']] };
});
D('c5-l3', 2, 'Sample covariance matrix', r => {
  const X = r.sh([-3, -1, 0, 1, 2, 4]).slice(0, 3), Y = r.vec(3, -4, 6), f = fit(X, Y), g = fit(Y, X); if (!g.Sxx) return null;
  return { q: R`For the points $${pts(X, Y)}$ find the sample variances and the sample covariance. Divide by $n-1$. Round to 2 decimals.`, a: [f.Sxx / 2, g.Sxx / 2, f.Sxy / 2], l: ['var x', 'var y', 'cov'], hint: 'Centre both columns first.', sol: R`Means $${n(f.mx)}$ and $${n(f.my)}$. Sums of centred products: $${n(f.Sxx)}$, $${n(g.Sxx)}$, $${n(f.Sxy)}$. Divide each by $2$: $${n(f.Sxx / 2)}$, $${n(g.Sxx / 2)}$, $${n(f.Sxy / 2)}$.` };
});
D('c5-l8', 3, 'Two-feature PCA by hand', r => {
  const x = r.i(1, 4), y = r.i(x + 1, 12), t = r.pick([[0.8, 0.6], [0.6, 0.8], [Math.SQRT1_2, Math.SQRT1_2]]), a = y * t[0] ** 2 + x * t[1] ** 2, b = (y - x) * t[0] * t[1], c = y * t[1] ** 2 + x * t[0] ** 2; if ([a, b, c].some(v => Math.abs(v * 100 - Math.round(v * 100)) > 1e-6)) return null;
  return { q: R`The covariance matrix is $${mat([[a, b], [b, c]])}$. Find the variance along the first principal component and the share of variance it explains, in percent. Round to 2 decimals.`, a: [y, 100 * y / (x + y)], l: ['variance', 'share %'], hint: 'Largest eigenvalue, then divide by the trace.', sol: R`Trace $${n(x + y)}$, determinant $${n(x * y)}$: eigenvalues $${y}$ and $${x}$. Share $${y}/${x + y} = ${n(100 * y / (x + y))}\%$.` };
});
D('c5-l7', 2, 'Score of one point', r => {
  const [a, b] = r.pick([[0.6, 0.8], [0.8, 0.6], [0.8, -0.6]]), m = r.vec(2, 0, 9), x = m.map(v => v + 5 * r.nz(-2, 3)), t = a * (x[0] - m[0]) + b * (x[1] - m[1]);
  return { q: R`The mean is $(${m.join(', ')})$ and the first principal direction is $${ang([a, b])}$. Find the score of the point $(${x.join(', ')})$.`, a: t, hint: 'Centre the point first, then take a dot product.', sol: R`Centred: $${ang([x[0] - m[0], x[1] - m[1]])}$. Dot product: $${n(t)}$.`, miss: [[a * x[0] + b * x[1], 'Subtract the mean first.']] };
});
D('c6-l4', 2, 'How many components?', r => {
  const L = [r.i(30, 60), r.i(12, 28), r.i(5, 11), r.i(2, 4), 1], T = sum(L), g = r.pick([70, 80, 90, 95]); let k = 0, c = 0; while (100 * c / T < g) c += L[k++];
  return { q: R`Component variances: $${L.join(', ')}$. How many components do you need to keep at least $${g}\%$ of the variance?`, a: k, hint: 'Add them up from the largest and compare with the total.', sol: R`Total $${T}$, so you need $${n(T * g / 100)}$. The running sums are $${L.map((_, i) => sum(L.slice(0, i + 1))).join(', ')}$. The first one that is enough is number $${k}$.` };
});
D('c6-l9', 3, 'Mahalanobis distance', r => {
  const S = [r.i(1, 6), r.i(1, 6)], d = [r.nz(-8, 8), r.nz(-8, 8)], v = Math.hypot(d[0] / S[0], d[1] / S[1]);
  return { q: R`Two uncorrelated features have standard deviations $${S[0]}$ and $${S[1]}$. A point is $${ang(d)}$ away from the mean. Find its Mahalanobis distance. Round to 2 decimals.`, a: v, hint: 'Measure each part in standard deviations first.', sol: R`$\sqrt{(${d[0]}/${S[0]})^2 + (${d[1]}/${S[1]})^2} = ${n(v)}$.`, miss: [[Math.hypot(...d), 'That is the ordinary distance. Divide each part by its standard deviation.']] };
});
}
