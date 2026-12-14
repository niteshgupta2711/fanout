{
COURSE.push({
id: "c5", num: "3.5", title: "Affine transformations",
blurb: "Move, turn, stretch and shift whole shapes with T(u) = Au + b, then compose, invert and use them in machine learning.",
lessons: [
{ id: "l1", lv: 1, title: "A matrix is a machine that moves points", goal: "Apply a matrix to points, and read its columns as the images of the unit arrows.", b: [
 ["p", R`A $2\times2$ matrix $A$ is a function: feed it a point $\mathbf u$, get back the point $A\mathbf u$. Such a map is called <b>linear</b>.`],
 ["rule", "Columns tell you everything", R`$$A\begin{bmatrix} 1 \\ 0 \end{bmatrix} = \text{column 1}, \qquad A\begin{bmatrix} 0 \\ 1 \end{bmatrix} = \text{column 2}$$ Since $\mathbf u = x\,\mathbf e_1 + y\,\mathbf e_2$, its image is $x\,(\text{column 1}) + y\,(\text{column 2})$. Linear maps keep the origin fixed and satisfy $T(a\mathbf u + b\mathbf v) = aT(\mathbf u) + bT(\mathbf v)$.`],
 ["an", R`Think of a grid drawn on a rubber sheet. You only need to know where the two unit arrows end up; the rest of the grid follows, because every point is "so many steps of arrow 1 plus so many steps of arrow 2".`],
 ["ex", "Following the columns", R`$A = \begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}$. Where do $(1,0)$, $(0,1)$ and $(2,1)$ go?`, [
   R`$(1,0) \mapsto (2,1)$, column 1. $(0,1) \mapsto (1,1)$, column 2.`,
   R`$(2,1) = 2\mathbf e_1 + \mathbf e_2 \mapsto 2(2,1) + (1,1) = (5,3)$.`,
   R`Direct check: $A(2,1) = (2\cdot2 + 1,\ 2 + 1) = (5,3)$ ✓`]],
 ["ck", { k: "vec", q: R`Where does $A = \begin{bmatrix} 1 & -1 \\ 2 & 3 \end{bmatrix}$ send the point $(3, 2)$?`, a: [1, 12], l: ["x", "y"],
   hint: R`$3\times$ column 1 $+\ 2\times$ column 2.`,
   sol: R`$3(1,2) + 2(-1,3) = (3 - 2,\ 6 + 6) = (1, 12)$.` }],
 ["ck", { k: "choice", q: R`Which matrix sends $(1,0)$ to $(0,1)$ and $(0,1)$ to $(-1,0)$?`, o: [
   [R`$\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$`, true, R`Column 1 is $(0,1)$ and column 2 is $(-1,0)$: a $90°$ turn counter-clockwise.`],
   [R`$\begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix}$`, false, R`Those are the images written as rows. They must be the columns.`]],
   hint: R`Write the images as columns.`,
   sol: R`Columns $(0,1)$ and $(-1,0)$ give $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$.` }]
]},
{ id: "l2", lv: 1, title: "Adding a shift: affine maps", goal: "Apply T(u) = Au + b and tell affine from linear.", b: [
 ["rule", "Affine map", R`$$T(\mathbf u) = A\mathbf u + \mathbf b$$ First apply the matrix (stretch, turn, shear), then slide everything by the vector $\mathbf b$. Since $T(\mathbf 0) = \mathbf b$, an affine map is linear only when $\mathbf b = \mathbf 0$.`],
 ["an", R`Rearranging furniture in a floor plan: you may rotate or resize the drawing (that is $A$), and you may also slide it across the page (that is $\mathbf b$). A linear map is not allowed to slide: the origin is nailed down.`],
 ["viz", "affine", "The grey square and black F are the input; the shaded shape and blue F are the output. Edit A and b, or use the presets. Shift only moves without distorting; Squash flattens everything onto a line."],
 ["ex", "Applying an affine map", R`$T(\mathbf u) = \begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix}\mathbf u + \begin{bmatrix} 1 \\ 3 \end{bmatrix}$. Find $T(1,1)$ and $T(0,0)$.`, [
   R`$A(1,1) = (2, 1)$, then add $\mathbf b$: $T(1,1) = (3, 4)$.`,
   R`$T(0,0) = \mathbf b = (1, 3)$. The origin moved, so $T$ is affine but not linear.`]],
 ["ck", { k: "vec", q: R`$T(\mathbf u) = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}\mathbf u + \begin{bmatrix} -1 \\ 2 \end{bmatrix}$. Find $T(2, 1)$.`, a: [3, 3], l: ["x", "y"],
   hint: R`Matrix first, then add $\mathbf b$.`,
   sol: R`$A(2,1) = (2 + 2,\ 1) = (4, 1)$. Add $(-1, 2)$: $(3, 3)$.`,
   miss: [[[4, 1], R`You forgot to add the shift $\mathbf b$.`]] }],
 ["ck", { k: "choice", q: R`Is $T(x, y) = (x + 1,\ 2y)$ linear?`, o: [
   [R`No: it is affine with $\mathbf b = (1, 0)$`, true, R`$T(0,0) = (1,0) \neq (0,0)$.`],
   [R`Yes: every coordinate is a first-power expression`, false, R`Linear also requires no constant term. Check where the origin goes.`]],
   hint: R`Compute $T(0,0)$.`,
   sol: R`$T(\mathbf u) = \begin{bmatrix} 1 & 0 \\ 0 & 2 \end{bmatrix}\mathbf u + \begin{bmatrix} 1 \\ 0 \end{bmatrix}$. It moves the origin, so it is affine, not linear.` }]
]},
{ id: "l3", lv: 2, title: "The basic moves", goal: "Write down the matrices for scaling, rotation, shear, reflection and projection.", b: [
 ["rule", "A catalogue", R`<b>Scale</b> by $s_x, s_y$: $\begin{bmatrix} s_x & 0 \\ 0 & s_y \end{bmatrix}$, det $s_xs_y$.<br><b>Rotate</b> by $\theta$ counter-clockwise: $\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$, det $1$.<br><b>Shear</b> along $x$: $\begin{bmatrix} 1 & k \\ 0 & 1 \end{bmatrix}$, det $1$.<br><b>Reflect</b> in the $x$-axis: $\begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}$; in $y = x$: $\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$, det $-1$.<br><b>Project</b> onto the $x$-axis: $\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$, det $0$ (not invertible).`],
 ["an", R`Rotation and reflection are rigid: a photo turned or flipped. Scaling is zoom. Shear is pushing the top of a deck of cards sideways. Projection is a shadow at noon: it throws away a direction.`],
 ["viz", "affine", "Try the presets Rotate 90°, Shear, Mirror and Stretch x. Each one shows its det: rotations and shears keep area, mirrors flip the F.", { m: [1, 1, 0, 1, 0, 0] }],
 ["ck", { k: "vec", q: R`Rotate the point $(1, 0)$ by $60°$ counter-clockwise.`, a: [0.5, Math.sqrt(3) / 2], l: ["x", "y"],
   hint: R`The image of $(1,0)$ is column 1 of the rotation matrix: $(\cos60°, \sin60°)$.`,
   sol: R`$(\cos 60°, \sin 60°) = (\tfrac12, \tfrac{\sqrt3}{2}) \approx (0.5, 0.866)$.`,
   miss: [[[Math.sqrt(3) / 2, 0.5], R`$\cos60° = \tfrac12$ goes first; $\sin60° = \tfrac{\sqrt3}2$ second.`]] }],
 ["ck", { k: "choice", q: R`Which of these maps cannot be undone?`, o: [
   [R`Projection onto the $x$-axis`, true, R`$\det = 0$: every point $(x, y)$ lands on $(x, 0)$, so the $y$ information is lost.`],
   [R`Shear by $k = 5$`, false, R`$\det = 1$; undo it with a shear by $-5$.`],
   [R`Reflection in $y = x$`, false, R`Reflecting twice gives back the original, so it is its own inverse.`]],
   hint: R`Look for $\det = 0$.`,
   sol: R`Only the projection has $\det = 0$.` }]
]},
{ id: "l4", lv: 2, title: "What affine maps keep, and what they change", goal: "Know the properties that survive any affine map, and how area changes.", b: [
 ["rule", "Kept by every affine map", R`• straight lines stay straight<br>• parallel lines stay parallel<br>• ratios along a line: the midpoint of $PQ$ goes to the midpoint of $T(P)T(Q)$<br>• ratios of areas: every area is multiplied by the same factor $|\det A|$`],
 ["rule", "Usually changed", R`Lengths, angles and shapes. A square can become any parallelogram; a circle can become an ellipse. Only rotations and reflections (orthogonal $A$) keep lengths and angles.`],
 ["an", R`An affine map is a projector showing a slide on a tilted screen: straight edges stay straight, parallel rails stay parallel, but right angles can turn into slanted ones and circles into ovals.`],
 ["ex", "Area of an image", R`The triangle with corners $(0,0), (1,0), (0,1)$ is mapped by $T(\mathbf u) = \begin{bmatrix} 3 & 1 \\ 1 & 2 \end{bmatrix}\mathbf u + \begin{bmatrix} 4 \\ -2 \end{bmatrix}$. What is its new area?`, [
   R`Old area $= \tfrac12$.`,
   R`$\det A = 6 - 1 = 5$. The shift $\mathbf b$ never changes area.`,
   R`New area $= 5\cdot\tfrac12 = 2.5$.`]],
 ["ck", { k: "num", q: R`A square of area 4 is mapped by $T(\mathbf u) = \begin{bmatrix} 2 & -1 \\ 3 & 1 \end{bmatrix}\mathbf u + \begin{bmatrix} 7 \\ -2 \end{bmatrix}$. What is the new area?`, a: 20,
   hint: R`New area $= |\det A|\times 4$. Ignore $\mathbf b$.`,
   sol: R`$\det A = 2 - (-3) = 5$, so the new area is $20$.`,
   miss: [[-4, R`$\det A = 2\cdot1 - (-1)\cdot3 = 5$. And areas are never negative.`]] }]
]},
{ id: "l5", lv: 2, title: "One map after another", goal: "Compose two affine maps and see why order matters.", b: [
 ["rule", "Composition", R`With $T_1(\mathbf u) = A_1\mathbf u + \mathbf b_1$ and $T_2(\mathbf u) = A_2\mathbf u + \mathbf b_2$, doing $T_1$ first, then $T_2$: $$T_2(T_1(\mathbf u)) = A_2A_1\,\mathbf u + (A_2\mathbf b_1 + \mathbf b_2)$$ Still affine. The second map's matrix acts on the first map's shift too.`],
 ["an", R`A cup sits at the centre of a turntable. Slide it 1 metre east, then spin the table a quarter turn: the cup ends up north of the centre. Spin first, then slide east: the cup ends up east. Same two moves, different order, different place.`],
 ["ex", "Order matters", R`$T_1$ shifts by $(1, 0)$. $T_2$ rotates $90°$: $A_2 = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$. Compare the two orders.`, [
   R`$T_2(T_1(\mathbf u)) = A_2\mathbf u + A_2(1,0) = A_2\mathbf u + (0, 1)$.`,
   R`$T_1(T_2(\mathbf u)) = A_2\mathbf u + (1, 0)$.`,
   R`Same matrix, different shifts: the origin goes to $(0,1)$ one way and to $(1,0)$ the other way.`]],
 ["ck", { k: "vec", q: R`$T_1(\mathbf u) = 2\mathbf u + (1, 0)$ and $T_2(\mathbf u) = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}\mathbf u + (0, 3)$. Find $T_2(T_1(1, 1))$.`, a: [-2, 6], l: ["x", "y"],
   hint: R`Do $T_1$ first: $T_1(1,1) = (3, 2)$.`,
   sol: R`$T_1(1,1) = (3, 2)$. Then $T_2(3, 2) = (-2, 3) + (0, 3) = (-2, 6)$.`,
   miss: [[[-1, 8], R`That is $T_1(T_2(1,1))$. Apply $T_1$ first.`]] }]
]},
{ id: "l6", lv: 3, title: "Undoing an affine map", goal: "Invert T(u) = Au + b and solve T(u) = y for u.", b: [
 ["rule", "Inverse affine map", R`Solve $\mathbf y = A\mathbf u + \mathbf b$ for $\mathbf u$: subtract the shift, then undo the matrix: $$T^{-1}(\mathbf y) = A^{-1}(\mathbf y - \mathbf b) = A^{-1}\mathbf y - A^{-1}\mathbf b$$ It exists exactly when $\det A \neq 0$. The inverse is affine too.`],
 ["an", R`Undo in reverse order, like socks and shoes again: $T$ applied the matrix and then the shift, so $T^{-1}$ removes the shift and then the matrix.`],
 ["viz", "affine", "The panel shows T⁻¹ whenever det A ≠ 0. Choose the Squash preset to see the inverse disappear.", { m: [2, 1, 1, 1, 1, 0] }],
 ["ex", "Finding the input", R`$T(\mathbf u) = \begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}\mathbf u + \begin{bmatrix} 1 \\ 0 \end{bmatrix}$. Which $\mathbf u$ has $T(\mathbf u) = (4, 2)$?`, [
   R`Remove the shift: $(4, 2) - (1, 0) = (3, 2)$.`,
   R`$\det A = 1$, so $A^{-1} = \begin{bmatrix} 1 & -1 \\ -1 & 2 \end{bmatrix}$.`,
   R`$\mathbf u = A^{-1}(3, 2) = (3 - 2,\ -3 + 4) = (1, 1)$. Check: $T(1,1) = (3, 2) + (1, 0) = (4, 2)$ ✓`]],
 ["trap", R`Writing $T^{-1}(\mathbf y) = A^{-1}\mathbf y - \mathbf b$. The shift must also pass through $A^{-1}$: it is $-A^{-1}\mathbf b$.`],
 ["ck", { k: "vec", q: R`$T(\mathbf u) = \begin{bmatrix} 3 & 1 \\ 5 & 2 \end{bmatrix}\mathbf u + \begin{bmatrix} 1 \\ -1 \end{bmatrix}$. Find $\mathbf u$ with $T(\mathbf u) = (5, 7)$.`, a: [0, 4], l: ["x", "y"],
   hint: R`Subtract $\mathbf b$, then multiply by $A^{-1} = \begin{bmatrix} 2 & -1 \\ -5 & 3 \end{bmatrix}$.`,
   sol: R`$(5, 7) - (1, -1) = (4, 8)$. $A^{-1}(4, 8) = (8 - 8,\ -20 + 24) = (0, 4)$. Check: $A(0,4) + \mathbf b = (4, 8) + (1, -1) = (5, 7)$ ✓`,
   miss: [[[3, -4], R`You applied $A^{-1}$ to $(5, 7)$ without removing the shift first.`]] }]
]},
{ id: "l7", lv: 3, title: "Homogeneous coordinates", goal: "Turn every affine map into a single matrix, so composing becomes multiplying.", b: [
 ["p", R`A shift is not linear in 2D, so it has no $2\times2$ matrix. The trick: add a third coordinate that is always 1. Then a shift <b>is</b> a matrix, one dimension up.`],
 ["rule", "The 3 by 3 form", R`Write the point $(x, y)$ as $(x, y, 1)$ and the map $T(\mathbf u) = A\mathbf u + \mathbf b$ as $$M = \left[\begin{array}{cc|c} a_{11} & a_{12} & b_1 \\ a_{21} & a_{22} & b_2 \\ \hline 0 & 0 & 1 \end{array}\right], \qquad M\begin{bmatrix} \mathbf u \\ 1 \end{bmatrix} = \begin{bmatrix} A\mathbf u + \mathbf b \\ 1 \end{bmatrix}$$ Composition is $M_2M_1$ and the inverse is $M^{-1}$. This is what every graphics engine and image library uses.`],
 ["an", R`The extra 1 is a handle. Multiplying by the last column grabs the handle and slides the point; without the handle (a 0 there, used for directions) arrows are turned but never slid.`],
 ["ex", "A map as one matrix", R`Write $T(\mathbf u) = \begin{bmatrix} 2 & 0 \\ 0 & 3 \end{bmatrix}\mathbf u + \begin{bmatrix} 1 \\ -1 \end{bmatrix}$ in homogeneous form and apply it to $(4, 1)$.`, [
   R`$M = \begin{bmatrix} 2 & 0 & 1 \\ 0 & 3 & -1 \\ 0 & 0 & 1 \end{bmatrix}$.`,
   R`$M(4, 1, 1) = (8 + 1,\ 3 - 1,\ 1) = (9, 2, 1)$.`,
   R`Drop the 1: $T(4, 1) = (9, 2)$.`]],
 ["ck", { k: "vec", q: R`Apply the homogeneous matrix $\begin{bmatrix} 0 & -1 & 3 \\ 1 & 0 & -2 \\ 0 & 0 & 1 \end{bmatrix}$ to the point $(1, 1)$. Give the resulting point $(x, y)$.`, a: [2, -1], l: ["x", "y"],
   hint: R`Use $(1, 1, 1)$, multiply, then drop the final 1.`,
   sol: R`$(0 - 1 + 3,\ 1 + 0 - 2,\ 1) = (2, -1, 1)$, so the point is $(2, -1)$: a $90°$ turn followed by a shift by $(3, -2)$.` }]
]},
{ id: "l8", lv: 3, title: "Finding the map from three points", goal: "Recover A and b from where three points go.", b: [
 ["rule", "Three points fix the map", R`An affine map of the plane is decided by the images of any 3 points not on one line. With the easiest three: $$\mathbf b = T(0,0), \quad \text{column 1 of } A = T(1,0) - \mathbf b, \quad \text{column 2} = T(0,1) - \mathbf b$$`],
 ["an", R`Pin a rubber sheet at three corners of a triangle and the rest of the sheet has nowhere else to go.`],
 ["ex", "Reading off A and b", R`$T(0,0) = (1, 2)$, $T(1,0) = (4, 3)$ and $T(0,1) = (2, 5)$. Find $T$.`, [
   R`$\mathbf b = (1, 2)$.`,
   R`Column 1 $= (4,3) - (1,2) = (3, 1)$. Column 2 $= (2,5) - (1,2) = (1, 3)$.`,
   R`$T(\mathbf u) = \begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}\mathbf u + \begin{bmatrix} 1 \\ 2 \end{bmatrix}$.`]],
 ["ck", { k: "vec", q: R`$T(0,0) = (2, -1)$, $T(1,0) = (3, 1)$ and $T(0,1) = (0, 0)$. Find $T(1, 1)$.`, a: [1, 2], l: ["x", "y"],
   hint: R`Build $A$ and $\mathbf b$ first, or use $T(1,1) = T(1,0) + T(0,1) - T(0,0)$.`,
   sol: R`$\mathbf b = (2,-1)$, columns $(1, 2)$ and $(-2, 1)$. $T(1,1) = (1 - 2,\ 2 + 1) + (2, -1) = (1, 2)$. Shortcut: $(3,1) + (0,0) - (2,-1) = (1, 2)$ ✓`,
   miss: [[[3, 1], R`$T(1,0) + T(0,1)$ counts the shift twice. Subtract $T(0,0)$ once.`]] }]
]},
{ id: "l9", lv: 4, title: "Fixed points and turning about a point", goal: "Find the point an affine map leaves in place, and rotate about any centre.", b: [
 ["rule", "Fixed point", R`A fixed point satisfies $T(\mathbf u) = \mathbf u$: $$A\mathbf u + \mathbf b = \mathbf u \iff (I - A)\,\mathbf u = \mathbf b$$ If $\det(I - A) \neq 0$ there is exactly one fixed point. A pure shift ($A = I$, $\mathbf b \neq 0$) has none.`],
 ["rule", "Rotating about a centre c", R`Move $\mathbf c$ to the origin, rotate, move back: $$T(\mathbf u) = R(\mathbf u - \mathbf c) + \mathbf c = R\mathbf u + (\mathbf c - R\mathbf c)$$ So a rotation about any point is affine, with $\mathbf b = \mathbf c - R\mathbf c$, and $\mathbf c$ is its fixed point.`],
 ["ex", "Rotate 90° about (1, 1)", R`Find the map, and the image of $(2, 1)$.`, [
   R`$R = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$, $R\mathbf c = (-1, 1)$, so $\mathbf b = (1,1) - (-1,1) = (2, 0)$.`,
   R`$T(\mathbf u) = R\mathbf u + (2, 0)$. Check the centre: $T(1,1) = (-1, 1) + (2, 0) = (1, 1)$ ✓ fixed.`,
   R`$T(2, 1) = (-1, 2) + (2, 0) = (1, 2)$: the point to the right of the centre moved to above it, a quarter turn ✓`]],
 ["ck", { k: "vec", q: R`Find the fixed point of $T(\mathbf u) = \begin{bmatrix} 2 & 0 \\ 0 & 3 \end{bmatrix}\mathbf u + \begin{bmatrix} 1 \\ -4 \end{bmatrix}$.`, a: [-1, 2], l: ["x", "y"],
   hint: R`Solve $(I - A)\mathbf u = \mathbf b$: $(1 - 2)x = 1$ and $(1 - 3)y = -4$.`,
   sol: R`$-x = 1 \Rightarrow x = -1$; $-2y = -4 \Rightarrow y = 2$. Check: $T(-1, 2) = (-2 + 1,\ 6 - 4) = (-1, 2)$ ✓`,
   miss: [[[1, -2], R`Signs: $(I - A)\mathbf u = \mathbf b$ gives $-x = 1$, so $x = -1$.`]] }]
]},
{ id: "l10", lv: 4, title: "Affine maps in machine learning", goal: "See affine maps inside neural networks, normalisation and data augmentation.", b: [
 ["rule", "A dense layer is affine", R`A fully connected layer computes $$\mathbf y = W\mathbf x + \mathbf b$$ with weights $W$ and bias $\mathbf b$: exactly an affine map. Then it applies a nonlinear function such as $\operatorname{ReLU}(z) = \max(0, z)$ to each entry.`],
 ["rule", "Why the nonlinearity matters", R`Two affine layers with nothing between them collapse into one: $$W_2(W_1\mathbf x + \mathbf b_1) + \mathbf b_2 = (W_2W_1)\mathbf x + (W_2\mathbf b_1 + \mathbf b_2)$$ A hundred stacked affine layers are still one affine map, which can only draw straight-line boundaries. The nonlinearity between layers is what gives depth its power.`],
 ["an", R`Stacking clear glass lenses still gives one lens. To build something new you need a part that bends the rules, like the ReLU that cuts negatives to zero.`],
 ["rule", "Other affine maps in ML", R`• <b>Standardising features</b>: $z_i = (x_i - \mu_i)/\sigma_i$ is affine, with $A = \operatorname{diag}(1/\sigma_i)$ and $\mathbf b = -(\mu_i/\sigma_i)$.<br>• <b>Data augmentation</b>: shifting, rotating, scaling and shearing images are affine maps of pixel positions.<br>• <b>Attention and embeddings</b>: query, key and value projections are linear or affine maps.`],
 ["ck", { k: "vec", q: R`Collapse two layers into one: $W_1 = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$, $\mathbf b_1 = (1, 0)$, then $W_2 = \begin{bmatrix} 2 & 0 \\ 1 & 1 \end{bmatrix}$, $\mathbf b_2 = (0, 1)$. Find the combined bias $\mathbf b$.`, a: [2, 2], l: ["1st part", "2nd part"],
   hint: R`$\mathbf b = W_2\mathbf b_1 + \mathbf b_2$.`,
   sol: R`$W_2(1, 0) = (2, 1)$, plus $(0, 1)$: $\mathbf b = (2, 2)$. The combined weight is $W_2W_1 = \begin{bmatrix} 2 & 4 \\ 1 & 3 \end{bmatrix}$.`,
   miss: [[[1, 1], R`That is $\mathbf b_1 + \mathbf b_2$. The first bias also passes through $W_2$.`]] }],
 ["ck", { k: "choice", q: R`A network has 10 layers $\mathbf x \mapsto W_i\mathbf x + \mathbf b_i$ and no activation functions. What can it represent?`, o: [
   [R`Only a single affine map $W\mathbf x + \mathbf b$`, true, R`Composition of affine maps is affine, however many there are.`],
   [R`Any continuous function, given enough width`, false, R`That needs nonlinear activations between the layers.`],
   [R`Anything a 10-layer ReLU network can`, false, R`Without ReLU the layers collapse into one.`]],
   hint: R`Compose two affine maps: what kind of map do you get?`,
   sol: R`All ten collapse into one affine map. Depth only helps with nonlinearities in between.` }]
]}
],
practice: [
 [1, R`Where does $T(\mathbf u) = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\mathbf u + \begin{bmatrix} 0 \\ 1 \end{bmatrix}$ send $(1, -1)$?`, R`Matrix first, then shift.`, R`$A(1,-1) = (1 - 2,\ 3 - 4) = (-1, -1)$; add $(0, 1)$: $(-1, 0)$.`],
 [1, R`Is $T(x, y) = (3x - y,\ x + 2y)$ linear? If so, give its matrix.`, R`Is there a constant term?`, R`Yes, linear ($\mathbf b = \mathbf 0$), with $A = \begin{bmatrix} 3 & -1 \\ 1 & 2 \end{bmatrix}$.`],
 [2, R`Give the matrix for "reflect in the $y$-axis, then scale by 2". What happens to areas and orientation?`, R`Multiply the two matrices (scale on the left).`, R`$2I\begin{bmatrix} -1 & 0 \\ 0 & 1 \end{bmatrix} = \begin{bmatrix} -2 & 0 \\ 0 & 2 \end{bmatrix}$. $\det = -4$: areas $\times4$ and the picture is mirrored.`],
 [2, R`The triangle with corners $(0,0), (2,0), (0,3)$ is mapped by $T(\mathbf u) = \begin{bmatrix} 1 & 1 \\ -1 & 2 \end{bmatrix}\mathbf u + \begin{bmatrix} 5 \\ 5 \end{bmatrix}$. Find the new area.`, R`Old area times $|\det A|$.`, R`Old area $= \tfrac12\cdot2\cdot3 = 3$. $\det A = 2 + 1 = 3$. New area $= 9$.`],
 [3, R`Find the inverse of $T(\mathbf u) = \begin{bmatrix} 2 & 0 \\ 0 & 4 \end{bmatrix}\mathbf u + \begin{bmatrix} 2 \\ -4 \end{bmatrix}$.`, R`$T^{-1}(\mathbf y) = A^{-1}\mathbf y - A^{-1}\mathbf b$.`, R`$A^{-1} = \operatorname{diag}(\tfrac12, \tfrac14)$ and $A^{-1}\mathbf b = (1, -1)$, so $T^{-1}(\mathbf y) = \begin{bmatrix} \tfrac12 & 0 \\ 0 & \tfrac14 \end{bmatrix}\mathbf y + \begin{bmatrix} -1 \\ 1 \end{bmatrix}$.`],
 [3, R`Find the affine map with $T(0,0) = (1,1)$, $T(1,0) = (3,1)$, $T(0,1) = (1,4)$.`, R`$\mathbf b = T(0,0)$; columns are the other images minus $\mathbf b$.`, R`$\mathbf b = (1,1)$, columns $(2, 0)$ and $(0, 3)$: $T(\mathbf u) = \begin{bmatrix} 2 & 0 \\ 0 & 3 \end{bmatrix}\mathbf u + \begin{bmatrix} 1 \\ 1 \end{bmatrix}$.`],
 [3, R`Write homogeneous $3\times3$ matrices for (a) rotate $90°$, then shift by $(1, 2)$; (b) shift by $(1, 2)$, then rotate $90°$.`, R`(b): the rotation also turns the shift.`, R`(a) $\begin{bmatrix} 0 & -1 & 1 \\ 1 & 0 & 2 \\ 0 & 0 & 1 \end{bmatrix}$. (b) $R(\mathbf u + (1,2)) = R\mathbf u + (-2, 1)$: $\begin{bmatrix} 0 & -1 & -2 \\ 1 & 0 & 1 \\ 0 & 0 & 1 \end{bmatrix}$.`],
 [4, R`Write the map "rotate $180°$ about $(2, 3)$" and find where the origin goes.`, R`$R = -I$, and $\mathbf b = \mathbf c - R\mathbf c$.`, R`$\mathbf b = \mathbf c + \mathbf c = (4, 6)$, so $T(\mathbf u) = -\mathbf u + (4, 6)$. The origin goes to $(4, 6)$; the midpoint of $(0,0)$ and $(4,6)$ is the centre $(2,3)$ ✓`],
 [4, R`Find the affine map that reflects the plane in the line $y = x + 1$.`, R`Shift the line down onto $y = x$, reflect, shift back up.`, R`$(x, y) \to (x, y - 1) \to (y - 1, x) \to (y - 1, x + 1)$. So $A = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$, $\mathbf b = (-1, 1)$. Check: $(0, 1)$ is on the line and stays put; $(2, 0) \mapsto (-1, 3)$, whose midpoint with $(2,0)$ is $(0.5, 1.5)$, on the line ✓`],
 [4, R`Prove that an affine map sends the midpoint of $PQ$ to the midpoint of $T(P)T(Q)$.`, R`Expand $T\left(\tfrac{\mathbf p + \mathbf q}2\right)$.`, R`$T\left(\tfrac{\mathbf p + \mathbf q}2\right) = A\tfrac{\mathbf p + \mathbf q}2 + \mathbf b = \tfrac{(A\mathbf p + \mathbf b) + (A\mathbf q + \mathbf b)}{2} = \tfrac{T(\mathbf p) + T(\mathbf q)}{2}$. The same argument works for any ratio $(1 - t)\mathbf p + t\mathbf q$.`]
]
});
}
