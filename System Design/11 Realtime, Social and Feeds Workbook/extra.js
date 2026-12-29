{
const R = String.raw;
const lab = (at, name, text) => ADD(at, 'end', ['p', '<b>In the lab:</b> <code>python3 lab.py ' + name + '</code> ' + text]);

lab('c2-l8', 'roll', 'restarts 100 servers one after the other and prints the lines on each beside the formula. Change the rule to “move to the emptiest server” and find out who suffers now.');
lab('c3-l7', 'snapshot', 'plays thousands of random moments for both orders, with and without late saving.');
lab('c4-l6', 'follow', 'tries all 36 pairs of orders for the three rules.');
lab('c5-l5', 'drift', 'lets 300 counters drift and compares them with the two formulas.');
lab('c6-l2', 'tags', 'shows which tags Python finds with <code>\\w</code>, which a careful rule finds, and which keys are equal.');
lab('c6-l4', 'merge', 'merges 3,000 pages from eight parts. Remove the line that stops, and see how soon a page is wrong.');
lab('c6-l7', 'photo', 'really turns and mirrors a tiny picture of six letters, and checks all eight orientations against the formulas.');
lab('c7-l4', 'limit', 'computes the numbers of this lesson from the distribution of the followers. Change how often the stars post.');
lab('c7-l11', 'pages', 'repeats the simulation of the table, with your own noise.');

K.order('s11_snaporder', ['Subscribe to the room and put arriving changes into a box', 'Ask for the state', 'Read the number up to which the state is complete', 'Drop from the box everything up to this number', 'Apply the rest of the box in order', 'Apply new changes directly']);
ADD('c3-l7', 'end', ['viz', 's11_snaporder', 'Extra game: put the six steps into order without looking at the rule.']);

K.order('s11_pageorder', ['Read the prepared list of numbers', 'Add the newest posts of the stars and your own', 'Remove doubles by number', 'Drop what is deleted, blocked or private', 'Compute the quick score for all', 'Compute the exact score for the best tenth', 'Apply the rules for variety', 'Load texts, pictures and counts of the 20 posts']);
ADD('c7-l10', 'end', ['viz', 's11_pageorder', 'Extra game: put the whole path of one feed page into order. For each step, ask which work it saves the next one.']);

K.order('s11_uploadorder', ['Receive the photo with its note about the orientation', 'Turn the photo itself and delete the note', 'Store it as the original, version 1', 'Make the smaller sizes from it', 'Let people tap on faces and store fractions of the original', 'Ask the people whose names were set']);
ADD('c6-l7', 'end', ['viz', 's11_uploadorder', 'Extra game: in which order must this happen, so that no name is turned by 90°?']);
}
