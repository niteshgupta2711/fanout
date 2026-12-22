window.META = {
  key: 'la-workbook-v1',
  title: 'Linear Algebra Workbook',
  headline: 'Linear algebra, one idea at a time',
  lead: 'From your first vector to the hardest exam questions.',
  hero: {
    viz: 'det2d',
    opts: { a: [3, 1], b: [1, 2] },
    caption: 'Drag the two arrows. The shaded area is the determinant. When it hits zero, everything in this course breaks at once.'
  },
  bigIdea: {
    title: 'The one idea behind all five chapters',
    text: R`For a square matrix $A$, these seven statements are all true together or all false together. By the end of the course you will see why each one forces the others.`,
    joiner: '⇔',
    items: [
      [R`$\det A \neq 0$`, '3.2 Determinants'],
      [R`$A^{-1}$ exists`, '3.4 Invertibility'],
      [R`$A$ row-reduces to $I$`, '3.3 Systems'],
      [R`$A\mathbf x = \mathbf b$ has exactly one solution`, '3.3 Systems'],
      [R`$A\mathbf x = \mathbf 0$ only for $\mathbf x = \mathbf 0$`, '3.4 Invertibility'],
      ['The lines or planes meet in one point', '3.1 Lines and planes'],
      [R`$T(\mathbf u) = A\mathbf u + \mathbf b$ can be undone`, '3.5 Affine maps']
    ]
  }
};
