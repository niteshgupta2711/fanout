{
window.META = {
  title: 'Eigenvalues and Diagonalization Workbook',
  headline: 'Eigenvalues, eigenvectors and diagonalization, one idea at a time',
  lead: 'Course 3 in your Fanout series, after the Vector Spaces Workbook. Built from Fanout notes 5.1 (eigenvalues and eigenvectors) and 5.2 (diagonalization), then pushed to where machine learning and numerical computing use them. Start at lesson 1 with no other source.',
  hero: { viz: 'eigen2d', opts: { m: [2, 1, 1, 2], v: [2, 0], hide: true }, caption: 'Drag the orange vector v. The purple arrow is Av. Almost every v gets turned. Find the special directions where Av stays on the same line as v: those are eigenvectors. Tick the box to reveal them.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'Find the directions a matrix does not turn. Measured along them, the matrix is just a list of stretch factors, and hard questions become arithmetic.',
    joiner: '→',
    items: [['Directions that stay put: $A\\mathbf v=\\lambda\\mathbf v$', '1 Eigenvectors'], ['Find them: $\\det(A-\\lambda I)=0$', '2 Computing them'], ['Use them as a basis: $A=PDP^{-1}$', '3 Diagonalization'], ['Symmetric means perpendicular: $A=QDQ^{\\mathsf T}$', '4 Spectral theorem'], ['Powers, PCA, PageRank, optimization', '5 Eigenvalues at work']]
  }
};
}
