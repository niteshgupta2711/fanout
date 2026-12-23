{
window.META = {
  title: 'Storage Engines',
  headline: 'Storage engines: who does the work, and when?',
  lead: 'Start with a Python dictionary saved to a file. Watch it break, repair it, and break it again, until you can explain what RocksDB, PostgreSQL and an S3-like store do with every byte, and why.',
  key: 'fanout-sd-07-v1',
  hero: { viz: 's07_lsm', caption: 'Bikes report their position. Press “One step” a few times and watch: changes fill the memory, memory becomes a sorted file, and files are merged. Which work happens now, and which later?' },
  bigIdea: { title: 'One idea behind every unit', text: 'A storage engine moves work between writes, reads, space and memory. Nothing is free. You choose who pays, and when. Each unit starts with a failure of the design before it.', joiner: '→', items: [
    ['A save can destroy the only copy', '1 A disk you can trust'],
    ['Bytes mean nothing without an agreement', '2 Files with a format'],
    ['Rewriting everything is too dear: only add', '3 The log is the database'],
    ['The map no longer fits in memory: sort in batches', '4 The LSM tree'],
    ['Or change one page in place', '5 Pages and the B-tree'],
    ['One machine is too small: names here, bytes there', '6 Object storage'],
    ['Disks die and lie: copies, codes, checks', '7 Never losing a byte'],
    ['Choose an engine and defend it', '8 Putting it together']] }
};
}
