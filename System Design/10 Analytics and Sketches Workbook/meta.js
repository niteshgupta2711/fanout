{
window.META = {
  title: 'Analytics and Sketches',
  headline: 'Counting billions of things with very little memory',
  lead: 'Start with nine plays of a podcast that give five different numbers. End with counters that never jam, summaries of a few kilobytes that describe a billion events, and tables that answer a question about a year in one second.',
  key: 'fanout-sd-10-v1',
  hero: { viz: 's10_hll', caption: 'Sixteen small boxes watch visitors walk by. Press “Run” and compare: how many different visitors came, and how many do the boxes think there were? The boxes never store a name.' },
  bigIdea: { title: 'One idea behind every unit', text: 'You cannot keep everything in one place, and you do not need to. Keep a small summary that can be joined with other summaries, and know exactly what it forgot.', joiner: '→', items: [
    ['A number is a rule: say what you count', '1 What exactly are we counting?'],
    ['One row cannot count for the whole world: add up in parts', '2 Counters without a hot row'],
    ['Too many keys: let them share bits and counters', '3 Was it there, and how often?'],
    ['Keep the few that matter: the largest, or a fair handful', '4 Keep the right few'],
    ['Count each visitor once, without a list of names', '5 How many different?'],
    ['Averages hide the slow ones: keep the shape', '6 The slowest one percent'],
    ['Turn the table on its side and read almost nothing', '7 Rows on their side'],
    ['Choose, label, check, and defend it all', '8 Putting it together']] }
};
}
