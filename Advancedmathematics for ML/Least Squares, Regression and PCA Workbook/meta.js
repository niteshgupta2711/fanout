{
window.META = {
  title: 'Least Squares, Regression and PCA Workbook',
  headline: 'Least squares, linear regression and PCA, one idea at a time',
  lead: 'The next course in your Fanout series, after the Eigenvalues and Diagonalization Workbook. Built from Fanout notes 8.1 (least squares), 8.2 (linear regression) and 8.3 (principal component analysis), then pushed to where statistics, numerical computing and machine learning actually use them. Start at lesson 1 with no other source.',
  hero: { viz: 'fit2d', opts: { manual: true, sq: true, b: [0, 0.2], pts: [[-4, -2], [-2, -1.5], [0, 0.5], [2, 1], [4, 3]] }, caption: 'Move the two sliders to place a line. Each red square has area equal to one squared residual. Least squares picks the line with the smallest total area. Press "Snap to least squares", then drag the purple points.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'Most data does not fit a model exactly. Project it onto what the model can produce, and measure everything that is left over at right angles.',
    joiner: '→',
    items: [['Residual perpendicular to the columns: $A^{T}\\mathbf r=\\mathbf 0$', '1 Least squares'], ['Dependence, minimum norm, conditioning', '2 When columns misbehave'], ['A line is one design row', '3 Regression'], ['Many predictors, honest error', '4 Multiple regression'], ['Most variance = top eigenvector of $C$', '5 PCA'], ['Truncated SVD is the best compression', '6 PCA via the SVD']]
  }
};
}
