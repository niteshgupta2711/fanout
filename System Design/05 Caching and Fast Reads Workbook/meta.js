{
window.META = {
  title: 'Caching and Fast Reads', headline: 'Caching and fast reads, from the first copy to the worst outage', lead: 'A cache is a second copy, and every second copy can be wrong. Learn to ask how wrong, for how long, and who notices.', key: 'fanout-sd-05-v1',
  hero: { viz: 's05_read', caption: 'Step through a hit, a miss and a wrong hit. The third story is why this subject needs a whole workbook.' },
  bigIdea: { title: 'One sentence, six units', text: 'Every unit works on one part of the same sentence: a cache is a second copy, and every second copy can be wrong.', joiner: '→',
    items: [['Keep the answer', '1 A second copy'], ['Keep it honest', '2 Invalidation'], ['Keep the right ones', '3 Eviction and size'], ['Refill without a crowd', '4 Stampedes and hot keys'], ['Survive losing it', '5 The shared cache as a system'], ['Know when not to', '6 Judgement and design']] }
};
}
