{
window.META = {
  title: 'NoSQL, Partitioning and IDs',
  headline: 'NoSQL, partitioning and IDs: which question is answered from one place?',
  lead: 'Start with one database that runs out of room. Split it, and find out what every question costs once the data lives in many places: stores, keys, rings, hot spots, live moves, and names that never collide.',
  key: 'fanout-sd-04-v1',
  hero: { viz: 's04_ring', caption: 'Three servers share the keys of a game. Drag a server along the ring, or add and remove one, and watch how few keys change owner.' },
  bigIdea: { title: 'One question behind every unit', text: 'A split system is fast when the frequent questions, and the changes that must happen together, each stay in one place. Every unit looks at that rule from another side.', joiner: '→', items: [
    ['Split the data, and some questions need every machine', '1 Splitting'],
    ['Each kind of store makes one shape of question cheap', '2 Stores'],
    ['So write the questions first, then the keys', '3 Modeling'],
    ['Place keys so that a new machine moves few of them', '4 Placing keys'],
    ['Spread the work as well as the keys, and move data while it is used', '5 Heat and moves'],
    ['Give every record a name without asking one machine', '6 IDs'],
    ['Skip useless lookups, let old data go cold, and decide', '7 Judgment']] }
};
}
