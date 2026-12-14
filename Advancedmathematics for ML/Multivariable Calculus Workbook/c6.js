{
COURSE.push({
  id: 'c6', num: '6', title: 'From partitions to volume',
  blurb: 'Build the double integral from scratch: partitions, telescoping sums, tagged Riemann sums on rectangle grids, lower and upper sums, refinement, the definition of integrability, and how error shrinks, including Monte Carlo in high dimensions.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Partitions of an interval', goal: 'Describe a partition of an interval: its cells, widths and mesh.', b: [
      ['p', R`To measure something curved, chop it into small pieces. A <b>partition</b> of $[a,b]$ is a finite list of cut points from $a$ to $b$. The pieces between consecutive cuts are the <b>cells</b>; their lengths are the <b>widths</b> $\Delta x_i$. The <b>mesh</b> is the largest width: it measures how coarse the chopping is.`],
      ['an', R`Slicing a baguette. Five slices need four interior cuts plus the two ends: six breakpoints in all. Neighbouring slices touch along a cut face, but do not overlap.`],
      ['rule', 'Partition and mesh', R`$$a=x_0\lt x_1\lt\dots\lt x_n=b,\qquad\Delta x_i=x_i-x_{i-1}>0,\qquad\|P\|=\max_i\Delta x_i.$$ $n$ cells, $n+1$ breakpoints. Neighbouring closed cells share an endpoint, not an interior.`],
      ['ex', 'Read a partition', R`$P=\{0,\ 0.5,\ 1.5,\ 2,\ 3\}$ of $[0,3]$.`, [
        R`Five breakpoints, so four cells.`,
        R`Widths $0.5,\ 1,\ 0.5,\ 1$; they add to $3=b-a$ ✓.`,
        R`Mesh: the largest width, $1$.`]],
      ['trap', R`Taking the mesh to be the average width. A partition with one huge cell has a large mesh even if all other cells are tiny.`],
      ['ck', { k: 'num', q: R`What is the mesh of $P=\{1,\ 1.2,\ 2,\ 2.5,\ 4\}$?`, a: 1.5, l: 'mesh',
        hint: R`List the widths and take the largest.`,
        sol: R`Widths $0.2,\ 0.8,\ 0.5,\ 1.5$. Mesh $1.5$.`,
        miss: [[0.75, R`That is the average width. The mesh is the largest.`], [0.2, R`That is the smallest width.`]] }],
      ['ck', { k: 'num', q: R`A partition has $7$ breakpoints. How many cells does it have?`, a: 6, l: 'cells',
        hint: R`Breakpoints $=n+1$.`,
        sol: R`$n+1=7$, so $n=6$.`,
        miss: [[7, R`Cells sit between breakpoints: one fewer.`], [8, R`It is $n+1$ breakpoints, not $n-1$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Telescoping sums', goal: 'Evaluate sums whose interior terms cancel, regardless of where the cuts are.', b: [
      ['p', R`Some sums over a partition collapse: each term is a difference, and neighbouring differences cancel, leaving only the two ends. This is called <b>telescoping</b>. It is the reason exact answers can appear for every partition at once.`],
      ['an', R`A relay race where each runner starts exactly where the previous one stopped. The total distance is just (final finish) minus (first start), however the legs were split.`],
      ['rule', 'Endpoint cancellation', R`$$\sum_i\Delta x_i=b-a,\qquad\sum_i(x_i+x_{i-1})\Delta x_i=b^2-a^2.$$ The second uses $(u+v)(u-v)=u^2-v^2$, then telescopes. Interior cuts do not change either result.`],
      ['ex', 'Check on a small partition', R`$P=\{1,2,4\}$.`, [
        R`$(x_1+x_0)\Delta x_1=(2+1)(1)=3$ and $(x_2+x_1)\Delta x_2=(4+2)(2)=12$.`,
        R`Sum $15=4^2-1^2$ ✓.`,
        R`Consequence: the midpoint sum for $f(x)=2x$ is $\sum2\cdot\frac{x_i+x_{i-1}}{2}\Delta x_i=b^2-a^2$, exact for every partition.`]],
      ['trap', R`Expecting the answer to depend on the interior cuts. Telescoping means only the endpoints survive.`],
      ['ck', { k: 'num', q: R`Evaluate $\sum_i(x_i+x_{i-1})\Delta x_i$ for any partition of $[2,5]$.`, a: 21, l: 'sum',
        hint: R`$b^2-a^2$.`,
        sol: R`$25-4=21$.`,
        miss: [[9, R`$(5-2)^2=9$ is not $5^2-2^2$.`], [3, R`That is $\sum\Delta x_i=b-a$.`]] }],
      ['ck', { k: 'num', q: R`Evaluate $\sum_i\Delta x_i$ for a partition of $[-1,4]$.`, a: 5, l: 'sum',
        hint: R`$b-a$.`,
        sol: R`$4-(-1)=5$.`,
        miss: [[3, R`Subtracting a negative adds: $4+1$.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Tagged Riemann sums and refinement', goal: 'Compute a tagged Riemann sum and recognize when one partition refines another.', b: [
      ['p', R`Pick one sample point, a <b>tag</b> $\xi_i$, in each cell. Multiply its height $f(\xi_i)$ by the cell width and add: that is a <b>Riemann sum</b>, a staircase estimate of the area under $f$. A partition $P'$ <b>refines</b> $P$ if it keeps every cut of $P$ and possibly adds more.`],
      ['an', R`Estimate the area of a field by walking strip by strip, measuring the depth once in each strip, and multiplying by the strip's width.`],
      ['rule', 'Tags and refinement', R`$$\xi_i\in[x_{i-1},x_i],\qquad S=\sum_if(\xi_i)\Delta x_i,\qquad P'\text{ refines }P\iff P\subseteq P'.$$ A smaller mesh or more cells alone does not make a refinement.`],
      ['ex', 'Three different tags', R`$f(x)=x^2$ on $[0,2]$, $P=\{0,1,2\}$. Exact area $\frac83\approx2.667$.`, [
        R`Left tags $0,1$: $0+1=1$.`,
        R`Right tags $1,2$: $1+4=5$.`,
        R`Midpoints $0.5,1.5$: $0.25+2.25=2.5$, much closer to $\frac83$.`]],
      ['trap', R`Calling $\{0,0.6,1.2,2\}$ a refinement of $\{0,1,2\}$ because it has more cells. It drops the cut at $1$, so it does not refine.`],
      ['ck', { k: 'num', q: R`Compute the right-endpoint sum of $f(x)=x$ on $[0,4]$ with $P=\{0,1,3,4\}$.`, a: 11, l: 'S',
        hint: R`Tags $1,3,4$; widths $1,2,1$.`,
        sol: R`$1\cdot1+3\cdot2+4\cdot1=11$ (exact area $8$).`,
        miss: [[8, R`$8$ is the exact area; the right-endpoint sum overestimates an increasing function.`], [5, R`Use left tags $0,1,3$ for that; right tags are $1,3,4$.`]] }],
      ['ck', { k: 'choice', q: R`Which partition refines $\{0,1,2\}$?`, o: [
        [R`$\{0,\ 0.5,\ 1,\ 2\}$`, true, R`It contains $0$, $1$ and $2$.`],
        [R`$\{0,\ 0.5,\ 1.5,\ 2\}$`, false, R`It is missing the cut at $1$.`],
        [R`$\{0,\ 2\}$`, false, R`It removes a cut; refinements only add.`]],
        hint: R`Every old cut must survive.`, sol: R`Only $\{0,0.5,1,2\}\supseteq\{0,1,2\}$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Grids on a rectangle', goal: 'Build a product grid on a rectangle and compute its cell areas.', b: [
      ['p', R`For a function of two variables, chop a rectangle $R=[a,b]\times[c,d]$ with a partition of $[a,b]$ and a partition of $[c,d]$. Every pair (one $x$-cell, one $y$-cell) gives a small rectangle $R_{ij}$. Its area is its width times its height.`],
      ['an', R`A chessboard with uneven columns and rows. Each square's area is its column width times its row height; together they tile the board exactly.`],
      ['rule', 'Product cells', R`$$R_{ij}=[x_{i-1},x_i]\times[y_{j-1},y_j],\qquad\Delta A_{ij}=\Delta x_i\Delta y_j,\qquad\sum_{i,j}\Delta A_{ij}=(b-a)(d-c).$$ $m$ intervals in $x$ and $n$ in $y$ give $mn$ cells. Keep each local width in a nonuniform grid.`],
      ['ex', 'A nonuniform grid', R`$x$-cuts $\{0,1,3\}$, $y$-cuts $\{0,2,3\}$ on $[0,3]\times[0,3]$.`, [
        R`$\Delta x=1,2$ and $\Delta y=2,1$.`,
        R`Cell areas: $1\cdot2=2$, $2\cdot2=4$, $1\cdot1=1$, $2\cdot1=2$.`,
        R`Total $9=3\cdot3$ ✓.`]],
      ['trap', R`Assuming every cell has the same area. Only uniform grids have that.`],
      ['ck', { k: 'num', q: R`How many cells does a grid with $4$ intervals in $x$ and $3$ in $y$ have?`, a: 12, l: 'cells',
        hint: R`$mn$.`,
        sol: R`$4\cdot3=12$.`,
        miss: [[7, R`Multiply, do not add.`], [20, R`Count intervals, not breakpoints: $4\cdot3$, not $5\cdot4$.`]] }],
      ['ck', { k: 'num', q: R`In the grid of the worked example, what is the area of $R_{21}=[x_1,x_2]\times[y_0,y_1]$?`, a: 4, l: 'area',
        hint: R`$\Delta x_2\,\Delta y_1$.`,
        sol: R`$\Delta x_2=3-1=2$, $\Delta y_1=2-0=2$: area $4$.`,
        miss: [[2, R`$R_{21}$ uses the second $x$-interval ($[1,3]$) and the first $y$-interval ($[0,2]$).`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Double Riemann sums', goal: 'Compute a tagged double sum over a grid and factor sums that separate.', b: [
      ['p', R`Pick a tag $(\xi_{ij},\eta_{ij})$ in each cell, multiply the height $f$ there by the cell's area, and add over all cells. Each term is the volume of a thin column; the sum estimates the volume under the surface. When the summand is a product of an $i$-part and a $j$-part, the double sum factors into two single sums.`],
      ['an', R`Estimating the volume of an uneven loaf by standing it on a grid and measuring one height per square: each square holds a rectangular column.`],
      ['rule', 'Finite double sums', R`$$S=\sum_i\sum_jf(\xi_{ij},\eta_{ij})\,\Delta A_{ij},\qquad\sum_i\sum_ja_ib_j=\left(\sum_ia_i\right)\left(\sum_jb_j\right).$$ Every tag belongs to its own cell. Factoring needs an $i$-only factor times a $j$-only factor; a general $f(x,y)$ does not split.`],
      ['viz', 'riemann2d', 'Each cell is shaded by its column height. Switch tags and change m and n; the readout compares the sum with the exact volume.', { fn: 'lin', m: 2, n: 2, mode: 'mid', fns: ['lin', 'xy', 'bowl', 'wave'] }],
      ['ex', 'A midpoint sum that is exact', R`$f=x+2y$ on $[0,2]\times[1,3]$, $2\times2$ grid, midpoint tags.`, [
        R`Each cell has area $1$. Centres: $(0.5,1.5),(1.5,1.5),(0.5,2.5),(1.5,2.5)$.`,
        R`Heights: $3.5,\ 4.5,\ 5.5,\ 6.5$.`,
        R`Sum $20$, which is the exact volume (Lesson 9 shows why midpoints are exact for linear $f$).`]],
      ['trap', R`Factoring a sum that is not a product: $\sum_i\sum_j(a_i+b_j)\ne\left(\sum a_i\right)\left(\sum b_j\right)$. Split it by linearity instead.`],
      ['ck', { k: 'num', q: R`Compute the lower-left corner sum of $f=xy$ on $[0,2]^2$ with a $2\times2$ grid.`, a: 1, l: 'S',
        hint: R`Lower-left corners $(0,0),(1,0),(0,1),(1,1)$; each cell has area $1$.`,
        sol: R`Heights $0,0,0,1$: sum $1$ (exact volume $4$).`,
        miss: [[4, R`$4$ is the exact volume; corner tags at the low corners underestimate.`], [9, R`That uses upper-right corners.`]] }],
      ['ck', { k: 'num', q: R`Evaluate $\sum_{i=1}^3\sum_{j=1}^2ij$.`, a: 18, l: 'sum',
        hint: R`Factor: $\left(\sum i\right)\left(\sum j\right)$.`,
        sol: R`$(1+2+3)(1+2)=6\cdot3=18$.`,
        miss: [[9, R`Multiply the two single sums: $6\times3$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Lower and upper sums', goal: 'Bracket every Riemann sum between the lower and upper sums.', b: [
      ['p', R`In each cell, use the lowest value of $f$ (the infimum) to get the <b>lower sum</b> $L$, and the highest value (the supremum) to get the <b>upper sum</b> $U$. Whatever tags you choose, the Riemann sum lies between them. For continuous $f$ these lowest and highest values are actually attained in the cell.`],
      ['an', R`For each square of the grid, the shortest column that fits under the surface and the tallest column that pokes over it. Any honest sample height lies between the two.`],
      ['rule', 'Floors, ceilings and the bracket', R`$$m_{ij}=\inf_{R_{ij}}f,\ \ L(f,P)=\sum_{i,j}m_{ij}\Delta A_{ij};\qquad M_{ij}=\sup_{R_{ij}}f,\ \ U(f,P)=\sum_{i,j}M_{ij}\Delta A_{ij}.$$ $$L(f,P)\le S(f;P)\le U(f,P).$$ $f$ must be bounded. "Upper" is about order: a supremum can be negative. For $f\ge0$ the lower columns fit under the surface.`],
      ['viz', 'riemann2d', 'Press Lower and Upper. The readout always shows L ≤ exact ≤ U. Raise m and n to squeeze them together.', { fn: 'lin', m: 2, n: 2, mode: 'lower' }],
      ['ex', 'One big cell', R`$f=x+2y$ on $[0,2]\times[1,3]$ with a single cell of area $4$.`, [
        R`Lowest value at $(0,1)$: $2$. Highest at $(2,3)$: $8$.`,
        R`$L=2\cdot4=8$, $U=8\cdot4=32$.`,
        R`The midpoint sum $f(1,2)\cdot4=20$ lies between ✓.`]],
      ['trap', R`Thinking the lower sum must equal some Riemann sum. If an infimum is not attained (for a discontinuous $f$), no tag reaches it; the inequality $L\le S$ still holds.`],
      ['ck', { k: 'num', q: R`Compute $L$ for $f=x+2y$ on $[0,2]\times[1,3]$ with a $2\times2$ grid.`, a: 14, l: 'L',
        hint: R`The minimum of each cell is at its lower-left corner; each area is $1$.`,
        sol: R`Corners $(0,1),(1,1),(0,2),(1,2)$ give $2+3+4+5=14$.`,
        miss: [[20, R`That is the exact value; the lower sum is below it.`], [8, R`That is the $1\times1$ lower sum.`]] }],
      ['ck', { k: 'num', q: R`Same grid: compute $U$.`, a: 26, l: 'U',
        hint: R`Upper-right corners.`,
        sol: R`$(1,2),(2,2),(1,3),(2,3)$ give $5+6+7+8=26$.`,
        miss: [[32, R`That is the $1\times1$ upper sum.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Monotone functions and corner formulas', goal: 'Find cell minima and maxima at corners when f is monotone in each variable, and spot when that fails.', b: [
      ['p', R`If $f$ only grows as $x$ grows and only shrinks as $y$ grows, then in any cell the lowest point is the corner with the smallest $x$ and largest $y$, and the highest is the opposite corner. That turns lower and upper sums into corner sums. If $f$ is not monotone across a cell, its minimum can sit in the middle.`],
      ['an', R`A ramp that rises toward the east and falls toward the north. On every floor tile the lowest spot is the north-west corner and the highest the south-east corner.`],
      ['rule', 'Mixed-direction corner sums', R`If $f$ is nondecreasing in $x$ and nonincreasing in $y$ throughout each cell: $$L(f,P)=\sum_{i,j}f(x_{i-1},y_j)\Delta x_i\Delta y_j,\qquad U(f,P)=\sum_{i,j}f(x_i,y_{j-1})\Delta x_i\Delta y_j.$$ Otherwise find the actual infimum and supremum.`],
      ['ex', 'Signed corner sums', R`$f=x-y$ on $[0,2]^2$, $2\times2$ grid.`, [
        R`$f$ increases in $x$, decreases in $y$. Lower corners $(x_{i-1},y_j)$: $(0,1),(1,1),(0,2),(1,2)$ give $-1,0,-2,-1$: $L=-4$.`,
        R`Upper corners $(x_i,y_{j-1})$: $(1,0),(2,0),(1,1),(2,1)$ give $1,2,0,1$: $U=4$.`,
        R`The exact value $0$ lies between ✓.`]],
      ['trap', R`Using corners when $f$ is not monotone on the cell. $f=x^2$ on $[-1,1]\times[0,1]$ has its minimum $0$ at $x=0$, the middle of the cell.`],
      ['ck', { k: 'num', q: R`$f=x-y^2$ on the single cell $[0,1]^2$. What is $L$?`, a: -1, l: 'L',
        hint: R`Increasing in $x$; for $y\ge0$, decreasing in $y$. Lowest corner: smallest $x$, largest $y$.`,
        sol: R`$f(0,1)=-1$, times area $1$: $L=-1$. (And $U=f(1,0)=1$.)`,
        miss: [[0, R`$(0,0)$ is not the lowest: increasing $y$ lowers $f$.`], [1, R`That is $U$.`]] }],
      ['ck', { k: 'choice', q: R`Where is the minimum of $f=x^2$ on the cell $[-1,1]\times[0,1]$?`, o: [
        [R`Along $x=0$, in the middle of the cell`, true, R`$x^2$ is smallest at $x=0$.`],
        [R`At the corner $(-1,0)$`, false, R`$f(-1,0)=1$ is the maximum.`],
        [R`At the corner $(1,1)$`, false, R`$f(1,1)=1$ as well.`]],
        hint: R`Is $x^2$ monotone on $[-1,1]$?`, sol: R`$x^2$ decreases then increases, so its minimum $0$ is at $x=0$, not at a corner.` }]
    ]},
    { id: 'l8', lv: 3, title: 'Refinement and the common refinement', goal: 'Show that refining raises lower sums and lowers upper sums, and that every lower sum is below every upper sum.', b: [
      ['p', R`Cutting a cell into smaller pieces can only help the staircases fit. A piece's infimum is at least its parent's, so lower sums go up (or stay). Likewise upper sums go down. For two unrelated partitions $P$ and $Q$, combine all their cuts into a <b>common refinement</b> $T$; it refines both, which proves $L(P)\le U(Q)$.`],
      ['an', R`Finer staircases hug a hill more closely from below and from above. Two people's staircases can always be merged into one finer staircase that beats both.`],
      ['rule', 'Refinement inequalities', R`$$P'\text{ refines }P\implies L(f,P')\ge L(f,P),\quad U(f,P')\le U(f,P).$$ $$L(f,P)\le L(f,T)\le U(f,T)\le U(f,Q),$$ where $T$ keeps every $x$- and $y$-cut of $P$ and $Q$. Equality is possible. Unrelated lower sums need not be ordered with each other.`],
      ['ex', 'Watching the bracket close', R`$f=x+2y$ on $[0,2]\times[1,3]$ with $n\times n$ grids.`, [
        R`$n=1$: $L=8$, $U=32$. $n=2$: $L=14$, $U=26$. $n=4$: $L=17$, $U=23$.`,
        R`Each $n=2k$ grid refines the $n=k$ grid, and the bracket shrinks every time ✓.`]],
      ['trap', R`Comparing $L(P)$ with $L(Q)$ for unrelated grids, say a $2\times2$ and a $3\times3$ grid. Neither refines the other; the theorem only orders lower against upper sums.`],
      ['ck', { k: 'num', q: R`For $f=x+2y$ on $[0,2]\times[1,3]$ the $n\times n$ lower sum is $L_n=20-\frac{12}{n}$. What is $L_3$?`, a: 16, l: 'L₃',
        hint: R`Substitute $n=3$.`,
        sol: R`$20-4=16$.`,
        miss: [[24, R`That is $U_3=20+\frac{12}{3}$.`]] }],
      ['ck', { k: 'num', q: R`$P$ has $x$-cuts $\{0,1,2\}$ and $y$-cuts $\{1,2,3\}$; $Q$ has $x$-cuts $\{0,0.5,2\}$ and $y$-cuts $\{1,3\}$. How many cells does their common refinement have?`, a: 6, l: 'cells',
        hint: R`Merge the cuts in each direction separately.`,
        sol: R`$x$-cuts $\{0,0.5,1,2\}$: $3$ intervals. $y$-cuts $\{1,2,3\}$: $2$ intervals. $3\cdot2=6$ cells.`,
        miss: [[8, R`Merge cuts per axis: $3$ $x$-intervals and $2$ $y$-intervals.`], [4, R`The common refinement must keep the $x$-cut at $0.5$ too.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'The double integral defined', goal: 'State the definition of the double integral and prove a value by squeezing the bracket.', b: [
      ['p', R`A bounded function on a rectangle is <b>Riemann integrable</b> when the best lower sum and the best upper sum agree. That common number is the double integral: the signed volume under the graph. To prove a value, find partitions whose gap $U-L$ goes to $0$ while the value stays inside every bracket.`],
      ['an', R`Squeezing a balloon between two hands. If the hands can be brought arbitrarily close together, the balloon's thickness is pinned down exactly.`],
      ['rule', 'Definition and a test', R`$$\sup_PL(f,P)=\inf_PU(f,P)=\iint_Rf\,dA.$$ Equivalently: for every $\varepsilon>0$ some partition has $U-L\lt\varepsilon$.<br>Example: $f=x+2y$ on $[0,2]\times[1,3]$, $n\times n$ grid: $L_n=20-\frac{12}{n}$, $U_n=20+\frac{12}{n}$, $U_n-L_n=\frac{24}{n}\to0$, so $\iint_Rf\,dA=20$.`],
      ['ex', 'Derive the lower sum', R`Show $L_n=20-\frac{12}n$ for $f=x+2y$ on $[0,2]\times[1,3]$.`, [
        R`$\Delta x=\Delta y=\frac2n$, $x_{i-1}=(i-1)\frac2n$, $y_{j-1}=1+(j-1)\frac2n$; minima at lower-left corners.`,
        R`$x$-part: $\left(\sum_ix_{i-1}\Delta x\right)\left(\sum_j\Delta y\right)=\frac{4}{n^2}\cdot\frac{n(n-1)}{2}\cdot2=\frac{4(n-1)}{n}$.`,
        R`$y$-part: $2\left(\sum_jy_{j-1}\Delta y\right)\left(\sum_i\Delta x\right)=2\left(2+\frac{2(n-1)}{n}\right)\cdot2=8+\frac{8(n-1)}{n}$.`,
        R`Total: $8+\frac{12(n-1)}{n}=20-\frac{12}{n}$ ✓. The midpoint sum is exactly $20$ for every product partition, by telescoping.`]],
      ['trap', R`Stopping at one bracket. $14\le I\le26$ does not determine $I$; you need gaps shrinking to $0$.`],
      ['ck', { k: 'num', q: R`For this example, what is the smallest $n$ with $U_n-L_n\lt0.1$?`, a: 241, l: 'n',
        hint: R`Solve $\frac{24}{n}\lt0.1$.`,
        sol: R`$n>240$, so $n=241$.`,
        miss: [[240, R`At $n=240$ the gap equals $0.1$ exactly; you need strictly less.`], [120, R`The gap is $\frac{24}{n}$, not $\frac{12}{n}$.`]] }],
      ['ck', { k: 'num', q: R`What is the midpoint Riemann sum of $f=x+2y$ over any product partition of $[0,2]\times[1,3]$?`, a: 20, l: 'S',
        hint: R`Telescoping makes it independent of the cuts.`,
        sol: R`$20$, the exact integral.`,
        miss: [[14, R`That is the $2\times2$ lower sum.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Small cells, signed volume and integrability', goal: 'Know when Riemann sums converge, why both widths must shrink, and why the integral is signed.', b: [
      ['p', R`For an integrable function, every Riemann sum approaches the integral as the cells shrink, whatever the tags. Shrinking must happen in both directions. Continuous functions on a closed rectangle are always integrable; merely bounded ones may not be. And the integral is <b>signed</b>: regions where $f\lt0$ subtract.`],
      ['an', R`A pixelated photo sharpens as the pixels shrink, but only if every pixel shrinks in both width and height. Tall thin pixels would still smear the picture vertically.`],
      ['rule', 'Convergence and signed contributions', R`$$\max_{i,j}\operatorname{diam}(R_{ij})\to0\implies S(f;P)\to\iint_Rf\,dA$$ for bounded integrable $f$ and all valid tags. Continuous on a closed rectangle $\implies$ integrable. Boundedness alone is not enough. Total geometric volume of a sign-changing $f$ is $\iint|f|\,dA$.`],
      ['viz', 'riemann2d', 'f = x − y is positive below the diagonal and negative above (red). With random tags the sum jumps around but settles near 0 as the grid gets finer.', { fn: 'mixed', m: 6, n: 6, mode: 'random' }],
      ['ex', 'Signed versus total volume', R`$f=x-y$ on $[0,2]^2$.`, [
        R`By symmetry ($x\leftrightarrow y$ flips the sign) the signed integral is $0$.`,
        R`Total volume: $\iint|x-y|=2\int_0^2\int_0^x(x-y)\,dy\,dx=2\int_0^2\frac{x^2}{2}dx=\frac83$.`]],
      ['trap', R`Shrinking only one side. Cells of size $0.001\times2$ have tiny width but large diameter: tags can still be anywhere in the tall strip, so the sums need not converge.`],
      ['ck', { k: 'num', q: R`Compute $\iint_{[0,2]^2}(x-y)\,dA$.`, a: 0, l: 'integral',
        hint: R`Swap the roles of $x$ and $y$.`,
        sol: R`The positive part below the diagonal cancels the negative part above it: $0$.`,
        miss: [[8 / 3, R`$\frac83$ is the unsigned volume $\iint|x-y|$.`]] }],
      ['ck', { k: 'choice', q: R`$f=1$ at points with both coordinates rational and $0$ elsewhere, on $[0,1]^2$. What happens?`, o: [
        [R`Every $L=0$ and every $U=1$: not integrable`, true, R`Each cell contains both kinds of points.`],
        [R`The integral is $0$`, false, R`The upper sums never come down from $1$.`],
        [R`The integral is $1$`, false, R`The lower sums stay at $0$.`]],
        hint: R`What are the infimum and supremum on any cell?`, sol: R`Every cell has inf $0$ and sup $1$, so $L=0$, $U=1$ for every partition. The gap never shrinks: bounded but not Riemann integrable.` }]
    ]},
    { id: 'l11', lv: 4, title: 'Error rates and Monte Carlo integration', goal: 'Compare how corner, midpoint and Monte Carlo estimates converge, and see why sampling wins in high dimensions.', b: [
      ['p', R`Corner sums have error about $\frac1n$; midpoint sums, for smooth $f$, about $\frac1{n^2}$. But in $d$ dimensions a grid with $n$ points per axis needs $N=n^d$ evaluations, so the midpoint error is about $N^{-2/d}$: hopeless for large $d$. <b>Monte Carlo</b> picks $N$ random tags uniformly and averages. Its error is about $\frac{\sigma}{\sqrt N}$ (times the volume), in any dimension. That is why machine learning estimates expectations by sampling: a minibatch gradient is a Monte Carlo estimate of the full gradient.`],
      ['an', R`Opinion polls. A thousand random voters give about $\pm3\%$ accuracy whether the country has ten million people or three hundred million. Random sampling does not care about size or dimension.`],
      ['rule', 'Error rates', R`Lower/upper corner sums: error $O(1/n)$. Midpoint, smooth $f$: $O(1/n^2)$ (exact for linear $f$).<br>Monte Carlo on $R$: $S_N=|R|\,\frac1N\sum_{k=1}^Nf(X_k)$ with $X_k$ uniform; standard error $\frac{|R|\,\sigma}{\sqrt N}$ where $\sigma^2=\operatorname{Var}f(X)$.`],
      ['ex', 'Midpoint error shrinks by 4', R`$f=x^2+y^2$ on $[0,1]^2$, exact $\frac23$.`, [
        R`$n=2$: centres $0.25,0.75$; sum $\frac14[(0.125)+(0.625)+(0.625)+(1.125)]=0.625$. Error $\frac1{24}\approx0.0417$.`,
        R`In general the midpoint error is $\frac{1}{6n^2}$ here, so $n=4$ gives $\frac1{96}$: four times smaller for twice the resolution.`,
        R`But in $d=100$ dimensions, even $n=2$ needs $2^{100}$ evaluations; Monte Carlo with $10^4$ samples gives about two correct digits.`]],
      ['trap', R`Assuming finer grids are always the best tool. Grid cost grows exponentially with dimension; Monte Carlo's error rate does not depend on dimension at all.`],
      ['ck', { k: 'num', q: R`For $f=x^2+y^2$ on $[0,1]^2$, the midpoint error is $\frac{1}{6n^2}$. What is it for $n=4$? (decimal is fine)`, a: 1 / 96, l: 'error',
        hint: R`$\frac{1}{6\cdot16}$.`,
        sol: R`$\frac1{96}\approx0.0104$.`,
        miss: [[1 / 24, R`That is $n=2$.`], [1 / 48, R`Square $n$: $6\cdot16=96$.`]] }],
      ['ck', { k: 'num', q: R`To halve the standard error of a Monte Carlo estimate, by what factor must you multiply the number of samples?`, a: 4, l: 'factor',
        hint: R`Error $\propto\frac1{\sqrt N}$.`,
        sol: R`$\frac{1}{\sqrt{4N}}=\frac12\cdot\frac{1}{\sqrt N}$: four times as many samples.`,
        miss: [[2, R`Error falls like $1/\sqrt N$, so doubling $N$ only divides it by $\sqrt2$.`]] }]
    ]}
  ],
  practice: [
    [1, R`For $P=\{0,0.4,1,1.5,3\}$ of $[0,3]$, give the number of cells, the widths, the mesh, and check $\sum\Delta x_i$.`, R`Subtract neighbours.`, R`$4$ cells; widths $0.4,0.6,0.5,1.5$; mesh $1.5$; sum $3=b-a$ ✓.`],
    [1, R`Compute the left and right sums for $f(x)=3-x$ on $[0,3]$ with $P=\{0,1,2,3\}$, and compare with the exact area.`, R`$f$ is decreasing: which tags over-estimate?`, R`Left: $3+2+1=6$. Right: $2+1+0=3$. Exact $\frac92=4.5$, between them; for a decreasing $f$ the left sum is the upper sum.`],
    [2, R`Is $\{0,0.5,1,2.5,3\}$ a refinement of $\{0,1,3\}$? Of $\{0,2,3\}$?`, R`Check that every old cut survives.`, R`Yes for $\{0,1,3\}$ (contains $0,1,3$). No for $\{0,2,3\}$: the cut at $2$ is missing.`],
    [2, R`Evaluate $\sum_{i=1}^4\sum_{j=1}^3(2i+j)$.`, R`Split by linearity; each part counts the other index.`, R`$\sum_i\sum_j2i=3\cdot2(1+2+3+4)=60$; $\sum_i\sum_jj=4(1+2+3)=24$. Total $84$.`],
    [2, R`Find $L$ and $U$ for $f=xy$ on $[0,2]^2$ with a $2\times2$ grid.`, R`$f$ increases in both variables on this square.`, R`Lower: lower-left corners $0,0,0,1$, so $L=1$. Upper: upper-right corners $(1,1),(2,1),(1,2),(2,2)$ give $1,2,2,4$, so $U=9$. Exact $4$ lies between.`],
    [3, R`Prove that the midpoint sum of $f=x+2y$ over any product partition of $[0,2]\times[1,3]$ equals $20$.`, R`Split into the $x$-part and the $y$-part and telescope each.`, R`$S=\sum_{i,j}\left(\frac{x_i+x_{i-1}}{2}+(y_j+y_{j-1})\right)\Delta x_i\Delta y_j=\frac12\sum_i(x_i^2-x_{i-1}^2)\cdot\sum_j\Delta y_j+\sum_i\Delta x_i\cdot\sum_j(y_j^2-y_{j-1}^2)=\frac12\cdot4\cdot2+2\cdot(9-1)=20$.`],
    [3, R`For $f=x-y$ on $[0,2]^2$ with an $n\times n$ grid, find $L_n$ and $U_n$ and show the integral is $0$.`, R`Use the corner formulas; $\sum_ix_{i-1}\Delta x=\frac{2(n-1)}{n}$ and $\sum_jy_j\Delta y=\frac{2(n+1)}{n}$.`, R`$L_n=2\cdot\frac{2(n-1)}{n}-2\cdot\frac{2(n+1)}{n}=-\frac8n$; by symmetry $U_n=\frac8n$. Gap $\frac{16}{n}\to0$, and $0$ lies in every bracket, so the integral is $0$.`],
    [3, R`Prove that $L(f,P)\le U(f,Q)$ for any two partitions $P$, $Q$ of a rectangle.`, R`Use the common refinement $T$.`, R`$T$ keeps all cuts of $P$ and $Q$, so it refines both. Refinement raises lower sums and lowers upper sums: $L(f,P)\le L(f,T)$ and $U(f,T)\le U(f,Q)$. Also $L(f,T)\le U(f,T)$ cell by cell since $m_{ij}\le M_{ij}$. Chain them.`],
    [4, R`Show the midpoint error for $f=x^2+y^2$ on $[0,1]^2$ with an $n\times n$ grid is exactly $\frac{1}{6n^2}$.`, R`On a cell of width $h$ centred at $c$: $\int(x^2-c^2)\,dx=\frac{h^3}{12}$.`, R`$\int_{c-h/2}^{c+h/2}x^2dx=hc^2+\frac{h^3}{12}$, so on each cell (its $y$-width is also $h$) the midpoint value $c^2h^2$ misses the $x^2$ part by $\frac{h^3}{12}\cdot h=\frac{h^4}{12}$. Over $n^2$ cells with $h=\frac1n$: $n^2\cdot\frac{h^4}{12}=\frac{1}{12n^2}$. The $y^2$ part gives the same, total $\frac{1}{6n^2}$.`],
    [4, R`For $f=x^2+y^2$ with $X$ uniform on $[0,1]^2$, find $\operatorname{Var}f(X)$ and the Monte Carlo standard error with $N=10^4$ samples.`, R`$E[x^4]=\frac15$, $E[x^2]=\frac13$.`, R`$E[f]=\frac23$. $E[f^2]=E[x^4]+2E[x^2]E[y^2]+E[y^4]=\frac15+\frac29+\frac15=\frac{28}{45}$. $\operatorname{Var}=\frac{28}{45}-\frac49=\frac{8}{45}\approx0.178$, $\sigma\approx0.422$. Standard error $\frac{0.422}{100}\approx0.0042$.`],
    [4, R`Explain why stochastic gradient descent is a Monte Carlo method, and what the $\frac1{\sqrt N}$ law says about minibatch size.`, R`The full loss is an average over data.`, R`The training loss is an average $\frac1M\sum_m\ell_m(w)$, an expectation over a uniformly random example. A minibatch of $B$ random examples gives an unbiased Monte Carlo estimate of its gradient, with standard error about $\frac{\sigma}{\sqrt B}$. Quadrupling $B$ only halves the noise, while costing four times as much computation, which is why moderate batch sizes with many cheap steps are usually more efficient than exact full-batch gradients.`]
  ]
});
}
