{
window.META = {
  title: 'Distributed Coordination',
  headline: 'Distributed coordination: who decides, when nobody can be sure?',
  lead: 'A dead machine, a slow machine and a cut cable look the same from outside. Start from that one fact and build everything that answers it: majorities, terms, logs, leases, fencing tokens, clocks without time, gossip, and maps that everybody agrees on.',
  key: 'fanout-sd-06-v1',
  hero: { viz: 's06_dead', caption: 'You are the stand-by robot, and the other one is silent. Wait, or take over? Play a few nights before you read on.' },
  bigIdea: { title: 'One fact behind every unit', text: 'Silence proves nothing. Each unit answers a failure that this fact causes.', joiner: '→', items: [
    ['You cannot know whether it is dead or slow', '1 Silence'],
    ['So let a majority decide who is in charge, because two majorities always meet', '2 Copies'],
    ['Say exactly which old or odd answers a reader may get', '3 Reading'],
    ['Order events by cause, since clocks disagree', '4 Order'],
    ['Agree on one log, one entry after another', '5 Consensus'],
    ['Give power with an end time and a number, and let the receiver check the number', '6 Leases'],
    ['Spread everything else by rumour and by cached maps', '7 News'],
    ['Choose the cheapest tool that keeps the promise', '8 Judgement']] }
};
}
