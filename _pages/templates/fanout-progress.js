// Progress that follows a person from one device to another.
// Workbooks keep saving to localStorage as they always have. This file notices each save and merges
// changes made elsewhere. fanout-account.js carries them to and from the person's account.
(() => {
  const BASE = 'fanout-sync-base:';    // what the account held when this browser last checked
  const STASH = 'fanout-stash:';       // changes that were still unsent when somebody logged out
  const PERSON = 'fanout-sync-person'; // whose progress this browser is holding
  // Choices about this screen, not progress. Everything else a page saves is treated as progress,
  // so a new workbook is covered without being listed anywhere.
  const DEVICE_ONLY = new Set(['fanout-reading-theme', 'fanout-scene-motion', 'leeward.v3']);
  const isProgress = key => !DEVICE_ONLY.has(key) && !/^(fanout-account|fanout-sync|fanout-stash|firebase)/.test(key);

  const { getItem, setItem, removeItem } = Storage.prototype;
  const read = key => { try { return getItem.call(localStorage, key); } catch { return null; } };
  const write = (key, value) => {
    try {
      if (value === null || value === undefined) removeItem.call(localStorage, key);
      else setItem.call(localStorage, key, value);
    } catch { /* storage is full or blocked: the page still works */ }
  };

  /* ---------- merging ---------- */

  const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  function equal(a, b) {
    if (a === b) return true;
    if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => equal(x, b[i]));
    if (!isObject(a) || !isObject(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && equal(a[k], b[k]));
  }

  // base is the last version both sides shared. A change or removal on one side wins over no change
  // on the other. When both sides changed the same answer, the device in use wins.
  function join(base, mine, theirs) {
    if (equal(mine, theirs)) return theirs;
    if (isObject(mine) && isObject(theirs)) {
      const from = isObject(base) ? base : {}, out = {};
      for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
        const shared = Object.hasOwn(from, k), here = Object.hasOwn(mine, k), there = Object.hasOwn(theirs, k);
        if (here && there) out[k] = join(shared ? from[k] : undefined, mine[k], theirs[k]);
        else if (here && !(shared && equal(mine[k], from[k]))) out[k] = mine[k];
        else if (there && !(shared && equal(theirs[k], from[k]))) out[k] = theirs[k];
      }
      return out;
    }
    if (base === undefined) return theirs || mine;  // never shared before: keep whichever has something
    return equal(mine, base) ? theirs : mine;
  }

  // The same, for the text a page saves. null means the page removed it.
  function merge(base, mine, theirs) {
    if (mine === theirs) return theirs;
    if (base !== undefined) {
      if (mine === base) return theirs;
      if (theirs === base) return mine;
    }
    if (mine === null) return theirs;
    if (theirs === null) return mine;
    let m, t, b;
    try { m = JSON.parse(mine); t = JSON.parse(theirs); } catch { return base === undefined ? theirs : mine; }
    try { b = base === undefined || base === null ? undefined : JSON.parse(base); } catch { /* treat as never shared */ }
    const out = join(b, m, t);
    return equal(out, t) ? theirs : equal(out, m) ? mine : JSON.stringify(out);
  }

  /* ---------- noticing saves ---------- */

  const seen = new Map();  // what this page last read or saved, which may be older than what is stored
  let listener = () => {};

  Storage.prototype.getItem = function (key) {
    const value = getItem.call(this, key);
    if (this === localStorage && isProgress(String(key))) seen.set(String(key), value);
    return value;
  };
  Storage.prototype.setItem = function (key, value) {
    key = String(key);
    if (this !== localStorage || !isProgress(key)) return setItem.call(this, key, value);
    value = String(value);
    const stored = read(key), before = seen.has(key) ? seen.get(key) : stored;
    // Another tab or device may have added something since this page loaded. Keep it.
    setItem.call(this, key, stored === before ? value : merge(before, value, stored));
    seen.set(key, value);
    listener();
  };
  Storage.prototype.removeItem = function (key) {
    key = String(key);
    removeItem.call(this, key);
    if (this !== localStorage || !isProgress(key)) return;
    seen.set(key, null);
    listener();
  };

  /* ---------- what the account code uses ---------- */

  const baseOf = key => { const s = read(BASE + key); try { return s === null ? undefined : JSON.parse(s); } catch { return undefined; } };
  const setBase = (key, value) => write(BASE + key, JSON.stringify(value));
  const allKeys = () => { try { return Object.keys(localStorage); } catch { return []; } };
  const keys = () => [...new Set(allKeys().flatMap(k =>
    k.startsWith(BASE) ? [k.slice(BASE.length)] : isProgress(k) ? [k] : []))];
  const unsent = () => keys().filter(k => { const base = baseOf(k), now = read(k); return base === undefined ? now !== null : now !== base; });

  window.fanoutProgress = {
    merge, unsent, baseOf,
    value: read,
    onChange(fn) { listener = fn; },

    // The account holds `theirs`. Returns true when this page is now showing something older.
    receive(key, theirs) {
      const next = merge(baseOf(key), read(key), theirs);
      write(key, next);
      setBase(key, theirs);
      return seen.has(key) && seen.get(key) !== next;
    },
    // `sent` has reached the account. It was worked out from `mine`, and the page may have saved again since.
    confirm(key, mine, sent) {
      write(key, merge(mine, read(key), sent));
      setBase(key, sent);
    },

    // Called at login. Progress made before anyone logged in on this browser joins the first account.
    arrive(person) {
      const before = read(PERSON);
      if (before && before !== person) this.leave(before);
      write(PERSON, person);
      const stash = read(STASH + person);
      if (!stash) return;
      try {
        for (const [key, [base, value]] of Object.entries(JSON.parse(stash))) {
          write(key, value);
          if (base !== undefined && base !== null) setBase(key, base);
        }
      } catch { /* unreadable: nothing to bring back */ }
      write(STASH + person, null);
    },
    // Called at logout, so the next person on this browser starts clean. Anything unsent is set aside.
    leave(person) {
      const waiting = Object.fromEntries(unsent().map(k => [k, [baseOf(k), read(k)]]));
      if (Object.keys(waiting).length) write(STASH + person, JSON.stringify(waiting));
      for (const k of keys()) { write(k, null); write(BASE + k, null); }
      write('fanout-sync-seen', null);
      write(PERSON, null);
    },
  };
})();
