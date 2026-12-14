{
COURSE.push({
  id: 'c1', num: '1', title: 'Eigenvectors: the directions a matrix keeps', blurb: 'What $A\mathbf v=\lambda\mathbf v$ means, how to test it, what $\lambda$ does to a vector, and the first facts that follow from the definition alone.',
  lessons: [
    { id: 'l1', lv: 1, title: 'A matrix moves every vector', goal: 'Compute Av and see that most vectors get turned by a matrix.', b: [
      ['p', R`A square matrix $A$ is a machine. You feed it a vector $\mathbf v$ and it hands back a new vector $A\mathbf v$ of the same size. Each entry of $A\mathbf v$ is one row of $A$ multiplied entry by entry with $\mathbf v$ and added up. So the matrix moves every arrow in the plane to a new arrow.`],
      ['an', R`Picture a sheet of rubber with arrows drawn on it from a pin at the centre. Grab the edges and pull. Nearly every arrow swings round to point somewhere new. But a few special arrows only get longer or shorter: they stay on their own line. This whole course is about those special arrows.`],
      ['rule', 'Matrix times vector (2 by 2)', R`$$\begin{bmatrix} a & b \\ c & d \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} ax+by \\ cx+dy \end{bmatrix}$$ Row 1 of $A$ makes entry 1 of the output; row 2 makes entry 2.`],
      ['viz', 'eigen2d', 'Orange is v, purple is Av. Drag v around the circle of directions. Most of the time Av points somewhere else. Watch for the moments when Av lands on the faint orange line through v.', { m: [2, 1, 1, 2], v: [2, 0], hide: true }],
      ['ex', 'Turned or not?', R`Let $A=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$. Compare what $A$ does to $(1,0)$ and to $(1,1)$.`, [
        R`$A\begin{bmatrix} 1 \\ 0 \end{bmatrix} = \begin{bmatrix} 2\cdot1+1\cdot0 \\ 1\cdot1+2\cdot0 \end{bmatrix} = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$.`,
        R`$(2,1)$ is not a multiple of $(1,0)$: the second entry went from $0$ to $1$. The arrow was turned.`,
        R`$A\begin{bmatrix} 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 3 \\ 3 \end{bmatrix} = 3\begin{bmatrix} 1 \\ 1 \end{bmatrix}$.`,
        R`$(1,1)$ was only stretched by 3. It stayed on its own line ✓. This is the special kind of vector we are hunting.`]],
      ['trap', R`Expecting $A\mathbf v$ to point the same way as $\mathbf v$. For a typical matrix and a typical vector it does not. Vectors that keep their line are rare and special, which is exactly why they are worth finding.`],
      ['ck', { k: 'vec', q: R`Let $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ and $\mathbf v=(1,1)$. Compute $A\mathbf v$.`, a: [5, 5], l: ['first entry', 'second entry'],
        hint: R`Row 1 dotted with $(1,1)$, then row 2 dotted with $(1,1)$.`,
        sol: R`Row 1: $4+1=5$. Row 2: $2+3=5$. So $A\mathbf v=(5,5)=5\mathbf v$. This $\mathbf v$ kept its line.`,
        miss: [[[6, 4], R`You added down the columns ($4+2$, $1+3$). That is $A^{\mathsf T}\mathbf v$. Use the rows of $A$.`]] }],
      ['ck', { k: 'choice', q: R`Which vector does $A=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ keep on its own line?`, o: [
        [R`$(1,-1)$`, true, R`$A(1,-1)=(2-1,\ 1-2)=(1,-1)$. It is not even stretched.`],
        [R`$(1,0)$`, false, R`$A(1,0)=(2,1)$, which is not a multiple of $(1,0)$.`],
        [R`$(1,2)$`, false, R`$A(1,2)=(4,5)$. Is $(4,5)$ a multiple of $(1,2)$? It would need $4\cdot 2 = 5$.`]],
        hint: R`Multiply each one out and ask whether the answer is a number times the input.`,
        sol: R`Only $(1,-1)$ works: $A(1,-1)=(1,-1)=1\cdot(1,-1)$.` }]
    ]},

    { id: 'l2', lv: 1, title: 'Eigenvector and eigenvalue', goal: 'Test whether a given vector is an eigenvector and read off its eigenvalue.', b: [
      ['p', R`A nonzero vector $\mathbf v$ is an <b>eigenvector</b> of the square matrix $A$ when $A\mathbf v$ is just a number times $\mathbf v$. That number is written $\lambda$ (the Greek letter lambda) and is called the <b>eigenvalue</b> that belongs to $\mathbf v$. "Eigen" is German for "own": $\lambda$ is the vector's own scaling factor.`],
      ['an', R`A train on straight tracks. However hard the engine pushes, the train stays on the line of the tracks. It can speed up, slow down or reverse, but it cannot leave the line. An eigenvector is a track the matrix cannot push you off; $\lambda$ is how the matrix changes your speed along it.`],
      ['rule', 'Definition', R`For a square matrix $A$: $$A\mathbf v=\lambda\mathbf v,\qquad \mathbf v\neq\mathbf 0.$$ The pair $(\lambda,\mathbf v)$ is called an <b>eigenpair</b>. $A$ must be square, so that $A\mathbf v$ and $\mathbf v$ live in the same space and can be compared.`],
      ['ex', 'Check a candidate', R`Is $\mathbf v=(1,-2)$ an eigenvector of $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$?`, [
        R`Multiply: $A\mathbf v=(4\cdot1+1\cdot(-2),\ 2\cdot1+3\cdot(-2))=(2,-4)$.`,
        R`Ask: is $(2,-4)$ one number times $(1,-2)$? Try $\lambda=2$: $2(1,-2)=(2,-4)$ ✓.`,
        R`Both entries agree with the same $\lambda$, so $\mathbf v$ is an eigenvector with eigenvalue $\lambda=2$.`]],
      ['trap', R`Reading $\lambda$ off one entry only. With the same $A$ and $\mathbf v=(1,0)$ you get $A\mathbf v=(4,2)$. The first entry suggests $\lambda=4$, but then the second entry would have to be $4\cdot0=0$, not $2$. One number must work for <b>every</b> entry, or $\mathbf v$ is not an eigenvector.`],
      ['ck', { k: 'num', q: R`$\mathbf v=(4,1)$ is an eigenvector of $A=\begin{bmatrix} 5 & 4 \\ 1 & 2 \end{bmatrix}$. Find its eigenvalue.`, a: 6, l: 'λ',
        hint: R`Compute $A\mathbf v$ and compare it with $\mathbf v$.`,
        sol: R`$A\mathbf v=(20+4,\ 4+2)=(24,6)=6\,(4,1)$, so $\lambda=6$.`,
        miss: [[24, R`$24$ is the first entry of $A\mathbf v$. The eigenvalue is the multiplier: $24=\lambda\cdot4$.`]] }],
      ['ck', { k: 'choice', q: R`Let $A=\begin{bmatrix} 3 & 1 \\ 0 & 2 \end{bmatrix}$ and $\mathbf v=(1,1)$. Then $A\mathbf v=(4,2)$. What can you conclude?`, o: [
        [R`$\mathbf v$ is not an eigenvector`, true, R`$(4,2)$ is not a multiple of $(1,1)$: the entries would have to be equal.`],
        [R`$\mathbf v$ is an eigenvector with $\lambda=4$`, false, R`That only fits the first entry. The second would have to be $4$, not $2$.`],
        [R`$\mathbf v$ is an eigenvector with $\lambda=2$`, false, R`That only fits the second entry.`]],
        hint: R`A multiple of $(1,1)$ has two equal entries.`,
        sol: R`$(4,2)\neq\lambda(1,1)$ for any single $\lambda$, so $(1,1)$ is not an eigenvector of this $A$.` }]
    ]},

    { id: 'l3', lv: 1, title: 'What the eigenvalue does', goal: 'Predict whether an eigenvector is stretched, shrunk, flipped or collapsed from the sign and size of its eigenvalue.', b: [
      ['p', R`Along an eigenvector the matrix acts like ordinary multiplication by the number $\lambda$. So everything you know about multiplying by a number applies along that line: big numbers stretch, small numbers shrink, negative numbers turn the arrow around, and zero squashes it to the origin.`],
      ['an', R`A zoom control for one line only. A setting above 1 zooms in, between 0 and 1 zooms out, and a negative setting also spins you round to face backwards. A setting of 0 shrinks everything on that line to a single dot.`],
      ['rule', 'Reading λ', R`<table class="t"><thead><tr><th>$\lambda$</th><th>What happens to the eigenvector</th></tr></thead><tbody><tr><td>$\lambda>1$</td><td>stretched, same direction</td></tr><tr><td>$\lambda=1$</td><td>unchanged</td></tr><tr><td>$0\lt\lambda\lt1$</td><td>shrunk, same direction</td></tr><tr><td>$\lambda=0$</td><td>collapsed to the origin</td></tr><tr><td>$\lambda\lt0$</td><td>reversed (and rescaled by $|\lambda|$)</td></tr></tbody></table>For real vectors the output always stays on the original line through the origin.`],
      ['viz', 'eigen2d', 'Mirror preset (reflection across y = x). Drag v to (2, 2): nothing changes, λ = 1. Drag v to (2, −2): it flips, λ = −1. Then try the Project preset and find the vector that collapses.', { m: [0, 1, 1, 0], v: [2, 2] }],
      ['ex', 'Stretch and flip in one matrix', R`Let $A=\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$. Test $(1,1)$ and $(1,-1)$.`, [
        R`$A(1,1)=(3,3)=3(1,1)$: eigenvalue $3$, stretched to three times the length.`,
        R`$A(1,-1)=(1-2,\ 2-1)=(-1,1)=-1\cdot(1,-1)$: eigenvalue $-1$.`,
        R`$\lambda=-1$ means the arrow is reversed but keeps its length. It is still on the same line, so it still counts ✓.`]],
      ['trap', R`Thinking a reversed arrow "left its line". If $A\mathbf v=-2\mathbf v$, the output points the opposite way but lies on exactly the same line through the origin. Negative eigenvalues are perfectly good eigenvalues.`],
      ['ck', { k: 'num', q: R`With $A=\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$, find the eigenvalue for $\mathbf v=(2,-2)$.`, a: -1, l: 'λ',
        hint: R`Compute $A\mathbf v$; it should be a multiple of $(2,-2)$.`,
        sol: R`$A\mathbf v=(2-4,\ 4-2)=(-2,2)=-1\cdot(2,-2)$. So $\lambda=-1$.`,
        miss: [[1, R`Check the sign: $(-2,2)$ points the opposite way to $(2,-2)$.`]] }],
      ['ck', { k: 'choice', q: R`$A\mathbf v=-0.5\,\mathbf v$. What happens to the arrow $\mathbf v$?`, o: [
        [R`It reverses direction and becomes half as long`, true, R`Negative reverses; $|\lambda|=0.5$ halves the length.`],
        [R`It keeps its direction and halves`, false, R`That would be $\lambda=+0.5$. The minus sign reverses it.`],
        [R`It is no longer on its own line`, false, R`Any real multiple of $\mathbf v$ is on the line through $\mathbf v$.`]],
        hint: R`Split $-0.5$ into its sign and its size.`,
        sol: R`The sign flips the direction; the size $0.5$ halves the length. The arrow stays on its line.` }]
    ]},

    { id: 'l4', lv: 1, title: 'The zero vector is banned, zero eigenvalue is not', goal: 'Explain why an eigenvector must be nonzero while an eigenvalue may be zero.', b: [
      ['p', R`For the zero vector, $A\mathbf 0=\mathbf 0=\lambda\mathbf 0$ is true for every number $\lambda$. If we allowed $\mathbf v=\mathbf 0$, every number would be an eigenvalue of every matrix, and the idea would say nothing. So the definition insists $\mathbf v\neq\mathbf 0$. There is no such problem with $\lambda=0$: it means a nonzero vector is sent to $\mathbf 0$.`],
      ['an', R`A test that every student passes tells the teacher nothing. The zero vector "passes" the eigenvector test with every $\lambda$, so it is excluded from the start. A student who scores zero, though, is real information: that is $\lambda=0$.`],
      ['rule', 'The two zeros', R`• $\mathbf v=\mathbf 0$ is <b>never</b> an eigenvector.<br>• $\lambda=0$ <b>can</b> be an eigenvalue: it happens when $A\mathbf v=\mathbf 0$ for some $\mathbf v\neq\mathbf 0$.`],
      ['ex', 'A zero eigenvalue', R`Let $A=\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$ and $\mathbf v=(2,-1)$.`, [
        R`$A\mathbf v=(2-2,\ 4-4)=(0,0)$.`,
        R`$(0,0)=0\cdot(2,-1)$, and $\mathbf v\neq\mathbf 0$.`,
        R`So $\mathbf v$ is an eigenvector with eigenvalue $\lambda=0$ ✓. The matrix squashes this whole line to the origin.`]],
      ['trap', R`Saying "$\lambda=0$, so there is no eigenvalue". Zero is a number like any other here. What is forbidden is the zero <b>vector</b>.`],
      ['ck', { k: 'choice', q: R`Which statement is true for every square matrix?`, o: [
        [R`$0$ may be an eigenvalue, but $\mathbf 0$ is never an eigenvector`, true, R`Exactly the two rules of this lesson.`],
        [R`$\mathbf 0$ is always an eigenvector, with every eigenvalue`, false, R`$A\mathbf 0=\lambda\mathbf 0$ holds, but the definition excludes $\mathbf 0$ for that very reason.`],
        [R`Neither $0$ nor $\mathbf 0$ is ever allowed`, false, R`$\lambda=0$ is allowed: see the example.`]],
        hint: R`One zero is a number, the other is a vector.`,
        sol: R`Eigenvectors must be nonzero; eigenvalues may be zero.` }],
      ['ck', { k: 'num', q: R`Let $A=\begin{bmatrix} 2 & 6 \\ 1 & 3 \end{bmatrix}$ and $\mathbf v=(3,-1)$. Find the eigenvalue of $\mathbf v$.`, a: 0, l: 'λ',
        hint: R`Multiply it out.`,
        sol: R`$A\mathbf v=(6-6,\ 3-3)=(0,0)=0\cdot\mathbf v$, so $\lambda=0$.`,
        miss: [[1, R`$A\mathbf v$ is the zero vector, and $\mathbf 0=0\cdot\mathbf v$, not $1\cdot\mathbf v$.`]] }]
    ]},

    { id: 'l5', lv: 2, title: 'Nonzero multiples share the eigenvalue', goal: 'Generate more eigenvectors from one, and check eigenpairs by comparing whole vectors.', b: [
      ['p', R`If $\mathbf v$ is an eigenvector, so is $2\mathbf v$, $-3\mathbf v$ and every other nonzero multiple, with the <b>same</b> eigenvalue. So eigenvectors are really whole lines through the origin (minus the origin itself). When a book says "the eigenvector is $(1,1)$" it means "any nonzero multiple of $(1,1)$".`],
      ['an', R`An eigenvector is a whole railway track, not one carriage. Every carriage on the track, near or far, forwards or backwards from the station, is moved along the track by the same factor.`],
      ['rule', 'Scaling keeps the eigenpair', R`$$A(c\mathbf v)=c\,A\mathbf v=c\,\lambda\mathbf v=\lambda(c\mathbf v)\qquad(c\neq0).$$`],
      ['viz', 'eigen2d', 'Unequal preset: the green lines are the two eigen-lines. Drag v anywhere along one green line: Av stays on it with the same multiplier, 5 on one line and 2 on the other.', { m: [4, 1, 2, 3], v: [1, 1] }],
      ['ex', 'Multiples keep λ', R`For $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ we know $(1,1)$ has $\lambda=5$ and $(1,-2)$ has $\lambda=2$. Check $(-3,-3)$ and $(2,-4)$.`, [
        R`$A(-3,-3)=(-12-3,\ -6-9)=(-15,-15)=5\,(-3,-3)$ ✓, still $\lambda=5$.`,
        R`$A(2,-4)=(8-4,\ 4-12)=(4,-8)=2\,(2,-4)$ ✓, still $\lambda=2$.`,
        R`The scale factor $c$ never changes $\lambda$; it only picks a different point on the same line.`]],
      ['trap', R`Checking by dividing entries. For $A=\begin{bmatrix} 3 & 0 \\ 1 & 2 \end{bmatrix}$ and $\mathbf v=(0,1)$, $A\mathbf v=(0,2)$. Dividing first entries gives $0/0$, which means nothing. Instead compare the complete vectors: $(0,2)=2\,(0,1)$, so $\lambda=2$. Never divide by an entry that may be zero.`],
      ['ck', { k: 'choice', q: R`$(1,-2)$ is an eigenvector of $A$ with $\lambda=2$. Which of these must also be an eigenvector with $\lambda=2$?`, o: [
        [R`$(-3,6)$`, true, R`$(-3,6)=-3\,(1,-2)$, a nonzero multiple.`],
        [R`$(-2,-4)$`, false, R`Not a multiple: $-2\cdot(1,-2)=(-2,4)$, not $(-2,-4)$.`],
        [R`$(0,0)$`, false, R`$c=0$ gives the zero vector, which is never an eigenvector.`]],
        hint: R`Look for a single nonzero $c$ with candidate $=c\,(1,-2)$.`,
        sol: R`$(-3,6)=-3\,(1,-2)$, so it is an eigenvector with the same $\lambda=2$.` }],
      ['ck', { k: 'num', q: R`Let $A=\begin{bmatrix} 3 & 0 \\ 1 & 2 \end{bmatrix}$ and $\mathbf v=(0,5)$. It is an eigenvector. Find $\lambda$.`, a: 2, l: 'λ',
        hint: R`Compute $A\mathbf v$ and write it as a multiple of $(0,5)$. Do not divide the first entries.`,
        sol: R`$A\mathbf v=(0,\ 0+10)=(0,10)=2\,(0,5)$, so $\lambda=2$.`,
        miss: [[10, R`$10$ is the second entry of $A\mathbf v$; the multiplier is $10/5=2$.`], [3, R`$3$ is the top-left entry, but $\mathbf v$ has first entry $0$, so that entry plays no part.`]] }]
    ]},

    { id: 'l6', lv: 2, title: 'Eigenvalues you can see without algebra', goal: 'Name the eigenvectors and eigenvalues of reflections, projections, scalings, shears and rotations from the geometry.', b: [
      ['p', R`For many matrices the picture tells you the answer. Ask one question: <b>which arrows does this motion leave on their own line, and what does it do to them?</b>`],
      ['an', R`Stand in front of a mirror. An arrow lying flat on the mirror surface is untouched ($\lambda=1$). An arrow pointing straight into the mirror comes back reversed ($\lambda=-1$). Any slanted arrow comes back pointing somewhere new, so it is not an eigenvector.`],
      ['rule', 'Common transformations in the plane', R`<table class="t"><thead><tr><th>Transformation</th><th>Eigenvectors</th><th>Eigenvalues</th></tr></thead><tbody><tr><td>identity $I$</td><td>every nonzero vector</td><td>$1$</td></tr><tr><td>scaling $kI$</td><td>every nonzero vector</td><td>$k$</td></tr><tr><td>projection onto a line $L$</td><td>along $L$; perpendicular to $L$</td><td>$1$; $0$</td></tr><tr><td>reflection across a line $L$</td><td>along $L$; perpendicular to $L$</td><td>$1$; $-1$</td></tr><tr><td>shear $\begin{bmatrix} 1 & s \\ 0 & 1 \end{bmatrix}$, $s\neq0$</td><td>only the $x$-axis</td><td>$1$</td></tr><tr><td>rotation by $\theta$, not $0^\circ$ or $180^\circ$</td><td>none (real)</td><td>none real</td></tr></tbody></table>`],
      ['viz', 'eigen2d', 'Try the Shear, Rotate 90° and Project presets with the eigen-lines shown. Shear has one green line, rotation has none, projection has two (one of them collapses).', { m: [1, 1, 0, 1], v: [2, 1] }],
      ['ex', 'Projection onto the x-axis', R`$P=\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ drops every vector straight down onto the $x$-axis.`, [
        R`A vector already on the $x$-axis, $(1,0)$, is not moved: $P(1,0)=(1,0)$, so $\lambda=1$.`,
        R`A vector straight up, $(0,1)$, lands on the origin: $P(0,1)=(0,0)=0\cdot(0,1)$, so $\lambda=0$.`,
        R`A slanted vector such as $(1,1)$ goes to $(1,0)$, a different direction: not an eigenvector ✓.`]],
      ['trap', R`Thinking a 180° rotation has no eigenvectors because "rotations have none". Rotating by $180^\circ$ sends every $\mathbf v$ to $-\mathbf v$, so every nonzero vector is an eigenvector with $\lambda=-1$. Only angles other than $0^\circ$ and $180^\circ$ leave no line in place.`],
      ['ck', { k: 'choice', q: R`$A=\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$ reflects the plane across the line $y=x$. What are its eigenvalues?`, o: [
        [R`$1$ and $-1$`, true, R`$(1,1)$ lies on the mirror ($\lambda=1$); $(1,-1)$ is perpendicular to it ($\lambda=-1$).`],
        [R`only $1$`, false, R`You found the mirror line but forgot the perpendicular direction, which is reversed.`],
        [R`$0$ and $1$`, false, R`$0$ belongs to a projection, which squashes. A reflection never sends a nonzero vector to $\mathbf 0$.`]],
        hint: R`Which arrows lie on the mirror, and which point straight through it?`,
        sol: R`On the mirror line $\lambda=1$; perpendicular to it $\lambda=-1$. Check: $A(1,-1)=(-1,1)=-(1,-1)$.` }],
      ['ck', { k: 'num', q: R`$A$ rotates the plane by $180^\circ$. What is its eigenvalue?`, a: -1, l: 'λ',
        hint: R`Where does $(1,0)$ go after a half turn?`,
        sol: R`A half turn sends every $\mathbf v$ to $-\mathbf v$. So $A=-I$ and the eigenvalue is $-1$ for every nonzero vector.`,
        miss: [[1, R`A half turn reverses every arrow: $(1,0)\mapsto(-1,0)$.`]] }]
    ]},

    { id: 'l7', lv: 2, title: 'A zero eigenvalue means singular', goal: 'Decide whether 0 is an eigenvalue by checking whether the matrix is invertible.', b: [
      ['p', R`$\lambda=0$ is an eigenvalue exactly when $A\mathbf v=\mathbf 0$ for some nonzero $\mathbf v$. That says the null space of $A$ holds more than $\mathbf 0$, which (from the earlier courses) is the same as saying $A$ is singular: not invertible, $\det A=0$, dependent columns.`],
      ['an', R`A paper shredder. If one nonzero page comes out as nothing, the machine cannot be run backwards: you cannot tell what went in. A matrix with eigenvalue 0 shreds a whole line of vectors, so it has no inverse.`],
      ['rule', 'Zero eigenvalue test', R`For a square matrix $A$: $$0\text{ is an eigenvalue}\iff A\text{ is singular}\iff\det A=0.$$ Its eigenvectors for $\lambda=0$ are the nonzero vectors of $\operatorname{Null}(A)$.`],
      ['ex', 'Spot the zero eigenvalue', R`Does $A=\begin{bmatrix} 2 & 6 \\ 1 & 3 \end{bmatrix}$ have eigenvalue $0$?`, [
        R`$\det A=2\cdot3-6\cdot1=0$, so $A$ is singular.`,
        R`Therefore $0$ is an eigenvalue. To find an eigenvector solve $A\mathbf v=\mathbf 0$: $2x+6y=0$ gives $x=-3y$.`,
        R`Take $y=-1$: $\mathbf v=(3,-1)$. Check: $A\mathbf v=(6-6,\ 3-3)=\mathbf 0$ ✓.`]],
      ['trap', R`Reading "$\det A=0$" as "$A$ has no eigenvalues". It is the opposite: $\det A=0$ <b>guarantees</b> the eigenvalue $0$.`],
      ['ck', { k: 'num', q: R`For which $k$ is $0$ an eigenvalue of $\begin{bmatrix} k & 4 \\ 3 & 6 \end{bmatrix}$?`, a: 2, l: 'k',
        hint: R`$0$ is an eigenvalue exactly when the determinant is $0$.`,
        sol: R`$\det=6k-4\cdot3=6k-12=0$, so $k=2$.`,
        miss: [[-2, R`$6k-12=0$ gives $k=+2$.`], [8, R`The determinant is $6k-12$, not $6\cdot4-3k$: multiply the main diagonal first.`]] }],
      ['ck', { k: 'choice', q: R`$A$ is a $3\times3$ invertible matrix. What can you say?`, o: [
        [R`$0$ is not an eigenvalue of $A$`, true, R`Invertible means $A\mathbf v=\mathbf 0$ only for $\mathbf v=\mathbf 0$.`],
        [R`$A$ has no eigenvalues at all`, false, R`Invertibility only rules out the value $0$; other eigenvalues can exist.`],
        [R`$0$ is an eigenvalue of $A$`, false, R`That would make $A$ singular.`]],
        hint: R`Use the zero eigenvalue test backwards.`,
        sol: R`Invertible $\Rightarrow$ $\operatorname{Null}(A)=\{\mathbf 0\}$ $\Rightarrow$ $0$ is not an eigenvalue.` }]
    ]},

    { id: 'l8', lv: 3, title: 'Eigenvalues of powers, inverses and shifts', goal: 'Find the eigenvalues of A², A⁻¹, A + cI and any polynomial in A straight from those of A.', b: [
      ['p', R`Once $A\mathbf v=\lambda\mathbf v$, the same $\mathbf v$ is an eigenvector of many related matrices, and its new eigenvalue is easy to predict. Apply $A$ twice: $A^2\mathbf v=A(\lambda\mathbf v)=\lambda A\mathbf v=\lambda^2\mathbf v$. Add $cI$: $(A+cI)\mathbf v=\lambda\mathbf v+c\mathbf v=(\lambda+c)\mathbf v$. If $A$ is invertible, multiply $A\mathbf v=\lambda\mathbf v$ by $A^{-1}$ and divide by $\lambda$: $A^{-1}\mathbf v=\tfrac1\lambda\mathbf v$.`],
      ['an', R`Same track, new speed setting. The train still runs on the same line; only the factor changes: squared for "run it twice", reciprocal for "run it backwards", shifted for "add a constant push".`],
      ['rule', 'Same eigenvector, new eigenvalue', R`If $A\mathbf v=\lambda\mathbf v$ then, with the <b>same</b> $\mathbf v$:<br>• $A^k\mathbf v=\lambda^k\mathbf v$ for $k=0,1,2,\dots$<br>• $A^{-1}\mathbf v=\lambda^{-1}\mathbf v$ (needs $\lambda\neq0$)<br>• $(A+cI)\mathbf v=(\lambda+c)\mathbf v$ and $(cA)\mathbf v=c\lambda\,\mathbf v$<br>• $f(A)\mathbf v=f(\lambda)\mathbf v$ for any polynomial $f$.`],
      ['ex', 'A polynomial of A', R`$A$ has eigenvalues $2$ and $-3$. Find the eigenvalues of $B=A^2-A+I$.`, [
        R`Apply $f(t)=t^2-t+1$ to each eigenvalue of $A$.`,
        R`$f(2)=4-2+1=3$.`,
        R`$f(-3)=9+3+1=13$.`,
        R`So $B$ has eigenvalues $3$ and $13$, with the same eigenvectors as $A$ ✓.`]],
      ['trap', R`Adding eigenvalues of two different matrices. The eigenvalues of $A+B$ are <b>not</b> in general (eigenvalue of $A$) + (eigenvalue of $B$), because $A$ and $B$ usually have different eigenvectors. The shift $A+cI$ works only because every vector is an eigenvector of $I$.`],
      ['ck', { k: 'num', q: R`$A$ is invertible and has eigenvalue $3$. What eigenvalue does $A^{-1}+2I$ have on the same eigenvector?`, a: 7 / 3, l: 'eigenvalue',
        hint: R`Invert first, then shift.`,
        sol: R`$A^{-1}\mathbf v=\tfrac13\mathbf v$, so $(A^{-1}+2I)\mathbf v=(\tfrac13+2)\mathbf v=\tfrac73\mathbf v$.`,
        miss: [[5, R`That is the eigenvalue of $A+2I$. Here you invert $A$ first: $\tfrac13$, then add $2$.`], [1 / 5, R`That is $(A+2I)^{-1}$. The question shifts after inverting.`]] }],
      ['ck', { k: 'num', q: R`$A$ has eigenvalue $-2$. What is the corresponding eigenvalue of $A^3$?`, a: -8, l: 'eigenvalue',
        hint: R`Cube the eigenvalue, keeping its sign.`,
        sol: R`$(-2)^3=-8$.`,
        miss: [[8, R`An odd power keeps the minus sign: $(-2)^3=-8$.`], [-6, R`$A^3$ cubes the eigenvalue; it does not multiply it by 3.`]] }]
    ]},

    { id: 'l9', lv: 3, title: 'Matrix equations pin down the eigenvalues', goal: 'Use an equation such as A² = A to list the only possible eigenvalues.', b: [
      ['p', R`Suppose you know an equation the matrix satisfies, such as $A^2=A$. Apply both sides to an eigenvector: $A^2\mathbf v=\lambda^2\mathbf v$ and $A\mathbf v=\lambda\mathbf v$. So $(\lambda^2-\lambda)\mathbf v=\mathbf 0$, and since $\mathbf v\neq\mathbf 0$ the number $\lambda^2-\lambda$ must be $0$. Every eigenvalue is $0$ or $1$.`],
      ['an', R`A detective with a list of suspects. The equation the matrix satisfies is an alibi rule: any eigenvalue must also satisfy the same equation as a number. Everyone who fails it is cleared.`],
      ['rule', 'Polynomial equations transfer to eigenvalues', R`If $p(A)=0$ for a polynomial $p$, then every eigenvalue satisfies $p(\lambda)=0$. Famous cases:<br>• $A^2=A$ (projection): $\lambda\in\{0,1\}$<br>• $A^2=I$ (involution, e.g. a reflection): $\lambda\in\{1,-1\}$<br>• $A^k=0$ (nilpotent): $\lambda=0$ only.`],
      ['ex', 'A quadratic equation', R`A real matrix satisfies $A^2-5A+6I=0$. What can its eigenvalues be?`, [
        R`Apply to an eigenvector: $(\lambda^2-5\lambda+6)\mathbf v=\mathbf 0$ with $\mathbf v\neq\mathbf 0$.`,
        R`So $\lambda^2-5\lambda+6=(\lambda-2)(\lambda-3)=0$.`,
        R`Every eigenvalue is $2$ or $3$ ✓. Example: $\operatorname{diag}(2,3)$ satisfies the equation.`]],
      ['trap', R`Concluding that every root must occur. $I$ satisfies $A^2=A$, yet its only eigenvalue is $1$. The equation gives a list of <b>possible</b> eigenvalues, not a guarantee that each one appears.`],
      ['ck', { k: 'choice', q: R`$N=\begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ satisfies $N^2=0$. What are its eigenvalues?`, o: [
        [R`only $0$`, true, R`$\lambda^2=0$ forces $\lambda=0$.`],
        [R`$0$ and $1$`, false, R`$1$ would need $1^2=0$.`],
        [R`it has none`, false, R`$(1,0)$ is sent to $\mathbf 0$, so $\lambda=0$ really occurs.`]],
        hint: R`Apply $N^2=0$ to an eigenvector.`,
        sol: R`$N^2\mathbf v=\lambda^2\mathbf v=\mathbf 0$, so $\lambda=0$. Indeed $N(1,0)=(0,0)$.` }],
      ['ck', { k: 'num', q: R`A real matrix satisfies $A^3=8I$. What is its only possible <b>real</b> eigenvalue?`, a: 2, l: 'λ',
        hint: R`Solve $\lambda^3=8$ over the real numbers.`,
        sol: R`$\lambda^3\mathbf v=8\mathbf v$ gives $\lambda^3=8$, whose only real solution is $\lambda=2$. (The other two cube roots of 8 are complex.)`,
        miss: [[8, R`$8$ is $\lambda^3$, not $\lambda$.`], [-2, R`$(-2)^3=-8$, not $8$.`]] }]
    ]},

    { id: 'l10', lv: 4, title: 'AB and BA share their nonzero eigenvalues', goal: 'Prove that AB and BA have the same nonzero eigenvalues and use it to shrink a big eigenproblem.', b: [
      ['p', R`Let $A$ be $m\times n$ and $B$ be $n\times m$. Then $AB$ is $m\times m$ and $BA$ is $n\times n$: different sizes, often wildly different. Yet they have exactly the same nonzero eigenvalues. This is one of the most useful tricks in applied linear algebra.`],
      ['an', R`The same song played through two speakers wired in the opposite order. The sound (the nonzero eigenvalues) is the same; only the amount of silence (extra zeros) differs, depending on how big each speaker is.`],
      ['rule', 'Statement and proof', R`If $AB\mathbf v=\lambda\mathbf v$ with $\mathbf v\neq\mathbf 0$ and $\lambda\neq0$, put $\mathbf w=B\mathbf v$.<br>• $\mathbf w\neq\mathbf 0$: otherwise $\lambda\mathbf v=A\mathbf w=\mathbf 0$, impossible.<br>• $BA\mathbf w=B(AB\mathbf v)=B(\lambda\mathbf v)=\lambda\mathbf w$.<br>So $\lambda$ is an eigenvalue of $BA$ with eigenvector $B\mathbf v$. By symmetry the converse holds too. (Multiplicities match as well.)`],
      ['ex', 'A rank-one matrix in one line', R`Let $\mathbf u=(1,2)$ and $\mathbf b=(3,4)$. Find the eigenvalues of the $2\times2$ matrix $\mathbf u\mathbf b^{\mathsf T}=\begin{bmatrix} 3 & 4 \\ 6 & 8 \end{bmatrix}$.`, [
        R`Here $A=\mathbf u$ ($2\times1$) and $B=\mathbf b^{\mathsf T}$ ($1\times2$). Then $BA=\mathbf b^{\mathsf T}\mathbf u=3+8=11$, a $1\times1$ matrix.`,
        R`So $\mathbf u\mathbf b^{\mathsf T}$ has the nonzero eigenvalue $11$, and the remaining eigenvalue is $0$ (it is $2\times2$ with rank $1$).`,
        R`Eigenvector: $(\mathbf u\mathbf b^{\mathsf T})\mathbf u=\mathbf u(\mathbf b^{\mathsf T}\mathbf u)=11\mathbf u$ ✓.`,
        R`Check with the trace: $3+8=11=11+0$ ✓.`]],
      ['p', R`<b>Where it is used.</b> In machine learning a data matrix $X$ might be $100\times 10^6$ (100 samples, a million features). $X^{\mathsf T}X$ is $10^6\times10^6$, hopeless to store; $XX^{\mathsf T}$ is $100\times100$. They share their nonzero eigenvalues, so you solve the small problem and map eigenvectors across with $\mathbf w=X^{\mathsf T}\mathbf v$. This is the "Gram matrix trick" behind kernel PCA and the classic eigenfaces method.`],
      ['trap', R`Expecting the zero eigenvalues to match too. With $A=\begin{bmatrix} 1 & 0 \end{bmatrix}$ and $B=\begin{bmatrix} 1 \\ 0 \end{bmatrix}$: $AB=[1]$ has only eigenvalue $1$, but $BA=\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ has $1$ and $0$. The proof needed $\lambda\neq0$.`],
      ['ck', { k: 'num', q: R`Let $\mathbf u=(1,-1,2)$ and $\mathbf w=(2,1,1)$. The $3\times3$ matrix $\mathbf u\mathbf w^{\mathsf T}$ has exactly one nonzero eigenvalue. Find it.`, a: 3, l: 'λ',
        hint: R`Swap the order: compute the $1\times1$ matrix $\mathbf w^{\mathsf T}\mathbf u$.`,
        sol: R`$\mathbf w^{\mathsf T}\mathbf u=2-1+2=3$. So $\mathbf u\mathbf w^{\mathsf T}$ has eigenvalue $3$ (eigenvector $\mathbf u$) and eigenvalue $0$ twice.`,
        miss: [[6, R`That is $\mathbf u\cdot\mathbf u$. Pair $\mathbf w$ with $\mathbf u$: $2\cdot1+1\cdot(-1)+1\cdot2$.`], [5, R`Check the middle term: $1\cdot(-1)=-1$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Let $A=\begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$. Decide which of $(1,1)$, $(1,-1)$, $(1,0)$ are eigenvectors, and give each eigenvalue.`, R`Multiply each one and look for a single multiplier.`, R`$A(1,1)=(4,4)=4(1,1)$: eigenvector, $\lambda=4$.<br>$A(1,-1)=(2,-2)=2(1,-1)$: eigenvector, $\lambda=2$.<br>$A(1,0)=(3,1)$: not a multiple of $(1,0)$, so not an eigenvector.`],
    [1, R`Describe in words what happens to an eigenvector whose eigenvalue is $\lambda=-0.5$, and to one whose eigenvalue is $\lambda=0$.`, R`Split $\lambda$ into sign and size.`, R`$\lambda=-0.5$: the arrow reverses direction and becomes half as long, staying on its line. $\lambda=0$: the arrow is sent to the origin.`],
    [2, R`Let $A=\begin{bmatrix} 1 & 4 \\ 2 & 3 \end{bmatrix}$. Show that $(1,1)$ and $(2,-1)$ are eigenvectors and find their eigenvalues. Then add the two eigenvalues and compare with $1+3$.`, R`Multiply out. Compare complete vectors.`, R`$A(1,1)=(5,5)=5(1,1)$, $\lambda=5$.<br>$A(2,-1)=(2-4,\ 4-3)=(-2,1)=-1\cdot(2,-1)$, $\lambda=-1$.<br>$5+(-1)=4=1+3$, the sum of the diagonal. This is no accident (chapter 2: the trace equals the sum of the eigenvalues).`],
    [2, R`Find $k$ so that $(1,2)$ is an eigenvector of $\begin{bmatrix} k & 1 \\ 2 & 3 \end{bmatrix}$, and give the eigenvalue.`, R`Write $A(1,2)=\lambda(1,2)$ as two equations; the second has no $k$.`, R`$A(1,2)=(k+2,\ 2+6)=(k+2,\ 8)$. For this to equal $\lambda(1,2)$: second entry $8=2\lambda$, so $\lambda=4$; first entry $k+2=4$, so $k=2$.`],
    [2, R`Without computing, give the eigenvalues and eigenvectors of the reflection across the $x$-axis, $\begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}$, and of the projection onto the $y$-axis.`, R`Which arrows lie on the mirror or line, and which are perpendicular?`, R`Reflection: $(1,0)$ with $\lambda=1$ (on the mirror), $(0,1)$ with $\lambda=-1$.<br>Projection onto the $y$-axis $\begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}$: $(0,1)$ with $\lambda=1$, $(1,0)$ with $\lambda=0$.`],
    [3, R`An invertible $A$ has eigenvalues $1$ and $4$. Find the eigenvalues of $A^2-2A$, of $A^{-1}$ and of $(A+I)^{-1}$.`, R`Apply the matching function to each eigenvalue.`, R`$A^2-2A$: $1-2=-1$ and $16-8=8$.<br>$A^{-1}$: $1$ and $\tfrac14$.<br>$(A+I)^{-1}$: $\tfrac1{1+1}=\tfrac12$ and $\tfrac1{4+1}=\tfrac15$.`],
    [3, R`A matrix satisfies $A^2=2A$. What can its eigenvalues be? Give a $2\times2$ example in which each possibility occurs.`, R`Transfer the equation to $\lambda$.`, R`$\lambda^2=2\lambda$ gives $\lambda\in\{0,2\}$. Examples: the zero matrix (only $0$), $2I$ (only $2$), and $\operatorname{diag}(0,2)$ (both). Each satisfies $A^2=2A$.`],
    [3, R`Show that if $\mathbf v$ is an eigenvector of both $A$ (eigenvalue $\alpha$) and $B$ (eigenvalue $\beta$), then it is an eigenvector of $AB$ and of $A+B$. Give the eigenvalues.`, R`Apply each matrix to $\mathbf v$ step by step.`, R`$AB\mathbf v=A(\beta\mathbf v)=\beta A\mathbf v=\alpha\beta\,\mathbf v$, eigenvalue $\alpha\beta$.<br>$(A+B)\mathbf v=\alpha\mathbf v+\beta\mathbf v=(\alpha+\beta)\mathbf v$, eigenvalue $\alpha+\beta$.<br>This only works because $\mathbf v$ is shared. For a typical pair of matrices there is no shared eigenvector and no such rule.`],
    [4, R`Prove that a real rotation of the plane by an angle $\theta$ with $0^\circ\lt\theta\lt180^\circ$ has no real eigenvector. Then explain why a real $3\times3$ rotation always has one.`, R`An eigenvector's output lies on its own line, so the angle between $\mathbf v$ and $A\mathbf v$ is $0^\circ$ or $180^\circ$.`, R`A rotation turns every nonzero $\mathbf v$ by exactly $\theta$, so the angle between $\mathbf v$ and $A\mathbf v$ is $\theta$, which is neither $0^\circ$ nor $180^\circ$. So $A\mathbf v$ is never on the line of $\mathbf v$: no real eigenvector.<br>In 3D a rotation turns about an axis. A vector along the axis is not moved, so it is an eigenvector with $\lambda=1$. (Chapter 2 gives an algebraic reason: a real cubic always has a real root.)`],
    [4, R`Prove that $AB$ and $BA$ have the same nonzero eigenvalues. Then show with $A=\begin{bmatrix} 1 & 2 \end{bmatrix}$ and $B=\begin{bmatrix} 3 \\ 1 \end{bmatrix}$ exactly which eigenvalues each product has.`, R`For the proof, start from $AB\mathbf v=\lambda\mathbf v$ and look at $B\mathbf v$. For the example, compute both products.`, R`Proof: if $AB\mathbf v=\lambda\mathbf v$ with $\mathbf v\neq\mathbf 0,\lambda\neq0$, then $\mathbf w=B\mathbf v\neq\mathbf 0$ (else $\lambda\mathbf v=\mathbf 0$) and $BA\mathbf w=B(AB\mathbf v)=\lambda\mathbf w$. Swap the roles for the converse.<br>Example: $AB=[1\cdot3+2\cdot1]=[5]$, eigenvalue $5$. $BA=\begin{bmatrix} 3 & 6 \\ 1 & 2 \end{bmatrix}$, trace $5$, determinant $0$, eigenvalues $5$ and $0$. Same nonzero eigenvalue; the extra $0$ comes from the larger size.`],
    [4, R`A matrix is nilpotent if $N^k=0$ for some $k$. Prove that a nilpotent matrix has $0$ as its only eigenvalue and is never invertible. Is the converse true: if $0$ is the only eigenvalue, must the matrix be nilpotent?`, R`Transfer $N^k=0$ to eigenvalues. For the converse think about which field the eigenvalues live in.`, R`If $N\mathbf v=\lambda\mathbf v$ then $\mathbf 0=N^k\mathbf v=\lambda^k\mathbf v$, so $\lambda^k=0$ and $\lambda=0$. An eigenvalue does exist over $\mathbb C$, so $0$ is an eigenvalue and $N$ is singular.<br>Converse: over $\mathbb C$ it is true (the characteristic polynomial is then $\lambda^n$ and Cayley–Hamilton, chapter 3, gives $N^n=0$). Over $\mathbb R$ it fails if you only count real eigenvalues: $\begin{bmatrix} 0 & 0 & 0 \\ 0 & 0 & -1 \\ 0 & 1 & 0 \end{bmatrix}$ has only the real eigenvalue $0$ but is not nilpotent (its other eigenvalues are $\pm i$).`]
  ]
});
}
