{
window.META = {
  title: 'Inner Products and Orthogonality Workbook',
  headline: 'Inner products, orthogonality and projections, one idea at a time',
  lead: 'Course 4 in your Fanout series, after the Eigenvalues and Diagonalization Workbook. Built from Fanout notes 6.1 (inner products and norms), 6.2 (orthogonal structure) and 6.3 (projections and orthonormal bases), then pushed to where machine learning uses them: least squares, QR, Fourier series, PCA, kernels and attention. Start at lesson 1 with no other source.',
  hero: { viz: 'dot2d', opts: { a: [4, 1], b: [2, 3], proj: true }, caption: 'Drag the orange vector a and the purple vector b. The blue arrow p is the shadow of b on the line through a, and the green dashed residual always meets that line at a right angle. That one picture is the whole course.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'One operation, the inner product, gives a space lengths, distances and angles. Right angles then make everything easy: coordinates separate, errors are minimized, and hard problems become sums.',
    joiner: '→',
    items: [['Multiply and add: $\\mathbf x\\cdot\\mathbf y$', '1 Dot product and norms'], ['Geometry for any space: $\\langle f,g\\rangle$', '2 Inner products'], ['$\\langle u,v\\rangle=0$ and $W^\\perp$', '3 Orthogonality'], ['$Q^{\\mathsf T}Q=I$ keeps shape', '4 Orthogonal matrices'], ['Closest point: drop a perpendicular', '5 Projections'], ['Build perpendicular bases: $A=QR$', '6 Gram–Schmidt and ML']]
  }
};
}
