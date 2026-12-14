{
window.META = {
  title: 'Quadratic Forms and SVD Workbook',
  headline: 'Quadratic forms and the singular value decomposition, one idea at a time',
  lead: 'The next course in your Fanout series, after the Eigenvalues and Diagonalization Workbook. Built from Fanout notes 7.1 (quadratic forms) and 7.2 (singular value decomposition), then pushed to where machine learning, statistics and numerical computing use them: PCA, least squares, low-rank compression, LoRA, Procrustes. Start at lesson 1 with no other source.',
  hero: { viz: 'svd2d', opts: { m: [2, 1, 0, 1.5], stage: 3 }, caption: 'Every matrix sends the unit circle to an ellipse. Press Input, After Vᵀ, After ΣVᵀ, After UΣVᵀ in turn: rotate, stretch along the axes, rotate again. Drag the grey knobs (the columns of A) and watch the singular values σ₁, σ₂ change.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'A symmetric matrix is a quadratic form: an energy that is a weighted sum of squares along perpendicular axes. Apply that to AᵀA and you get the SVD: every matrix is rotate, stretch, rotate, and its biggest stretches are its most important parts.',
    joiner: '→',
    items: [['Energy $q(\\mathbf x)=\\mathbf x^{\\mathsf T}S\\mathbf x$', '1 Forms'], ['Rotate axes: $q=\\sum\\lambda_i y_i^2$', '2 Principal axes'], ['Signs: PD $\\Leftrightarrow\\lambda_i>0\\Leftrightarrow\\Delta_k>0$', '3 Definiteness'], ['$\\lambda_{\\min}\\le \\frac{\\mathbf x^{\\mathsf T}A\\mathbf x}{\\mathbf x^{\\mathsf T}\\mathbf x}\\le\\lambda_{\\max}$', '4 Extremes'], ['$A=U\\Sigma V^{\\mathsf T}$', '5 SVD'], ['Best rank $k$, $A^+$, PCA', '6 SVD at work']]
  }
};
}
