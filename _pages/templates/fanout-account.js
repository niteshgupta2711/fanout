// Logging in with Google, waiting to be let in, and saving progress to the person's account.
// The login screen is a curtain over public pages, not a lock. The real protection is on the saved
// progress and the list of people, in _pages/firestore.rules.
(() => {
  const settings = window.FANOUT_LOGIN, progress = window.fanoutProgress;
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const CACHE = 'fanout-account', SEEN = 'fanout-sync-seen';
  const SAVE_AFTER = 4000, LOOK_AGAIN = 20000, CHECK_AGAIN = 30000;
  const html = document.documentElement;
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const isOffline = e => /network|unavailable|offline|failed to fetch|import/i.test(`${e?.code} ${e?.message}`);

  const load = () => { try { return JSON.parse(localStorage.getItem(CACHE)); } catch { return null; } };
  const store = value => { try { value ? localStorage.setItem(CACHE, JSON.stringify(value)) : localStorage.removeItem(CACHE); } catch { /* private window */ } };

  // Someone already let in on this browser sees the page at once, even when Firebase can't be reached.
  let me = load();
  if (!me) html.classList.add('fanout-locked');

  const make = (tag, props = {}, ...children) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
  };
  const button = (text, onclick, className = '') => make('button', { type: 'button', onclick, className }, text);
  const onReady = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, { once: true }) : fn();

  /* ---------- the login screen ---------- */

  let gate, heading, message, actions, note, shown = '';
  function buildGate() {
    heading = make('h1', { id: 'fanout-gate-title', tabIndex: -1 });
    message = make('p', { className: 'fanout-gate-message' });
    actions = make('div', { className: 'fanout-gate-actions' });
    note = make('p', { className: 'fanout-gate-note' });
    note.setAttribute('role', 'status');
    gate = make('section', { className: 'fanout-gate' }, make('div', {}, heading, message, actions, note));
    gate.setAttribute('aria-labelledby', 'fanout-gate-title');
    gate.style.setProperty('--gate-day', `url("${new URL(settings.root + 'fanout-scene-day.webp', location.href)}")`);
    gate.style.setProperty('--gate-night', `url("${new URL(settings.root + 'fanout-scene-night.webp', location.href)}")`);
    document.body.append(gate);
  }
  const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.900 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';

  const SCREENS = {
    checking: () => ({ title: settings.title, text: 'Checking your login…' }),
    opening: () => ({ title: settings.title, text: 'Getting your progress…' }),
    login: () => {
      const google = button('Continue with Google', logIn, 'fanout-gate-main');
      google.insertAdjacentHTML('afterbegin', GOOGLE);
      return {
        title: settings.title,
        text: 'I share these notes with people I know. Log in with Google, and I’ll get a request to let you in.',
        buttons: [google],
        note: 'I’ll see your name and email address. Your progress is saved to your account.',
      };
    },
    waiting: user => ({
      title: 'Waiting for approval',
      text: `Your request is in, ${user.displayName?.split(' ')[0] || 'friend'}. This page opens by itself once I accept it. I don’t get an alert, so send me a message too.`,
      buttons: [button('Check again', () => check(user, true), 'fanout-gate-main'), button('Use another account', switchAccount)],
      note: `Logged in as ${user.email}`,
    }),
    declined: user => ({
      title: 'This account can’t open the notes',
      text: 'If you think that’s a mistake, send me a message.',
      buttons: [button('Use another account', switchAccount, 'fanout-gate-main')],
      note: `Logged in as ${user.email}`,
    }),
    offline: () => ({
      title: 'Can’t reach the login service',
      text: 'Check your internet connection, then try again.',
      buttons: [button('Try again', () => location.reload(), 'fanout-gate-main')],
    }),
  };
  function show(screen, user, noteText) {
    html.classList.add('fanout-locked');
    onReady(() => {
      if (!gate) buildGate();
      const { title, text, buttons = [], note: standing = '' } = SCREENS[screen](user);
      const moved = shown && shown !== screen && !['checking', 'opening'].includes(screen);
      shown = screen;
      heading.textContent = title;
      message.textContent = text;
      actions.replaceChildren(...buttons);
      note.textContent = noteText || standing;
      for (const el of document.body.children) if (el !== gate) el.inert = true;
      if (moved) heading.focus({ preventScroll: true });
    });
  }

  /* ---------- Firebase ---------- */

  let connecting;
  const connect = () => connecting ||= (async () => {
    const [{ initializeApp }, auth, db] = await Promise.all(
      ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore-lite.js'].map(file => import(SDK + file)));
    const app = initializeApp(settings.config);
    return { ...auth, ...db, auth: auth.getAuth(app), db: db.getFirestore(app) };
  })().catch(e => { connecting = null; throw e; });

  async function logIn() {
    const fb = await connect();
    const google = new fb.GoogleAuthProvider();
    google.setCustomParameters({ prompt: 'select_account' });
    try {
      note.textContent = 'Finish logging in in the Google window.';
      await fb.signInWithPopup(fb.auth, google);
    } catch (e) {
      console.warn('Login did not finish:', e.code || e);
      show('login', null, {
        'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.',
        'auth/popup-closed-by-user': 'The Google window closed before you finished. Try again.',
        'auth/cancelled-popup-request': 'The Google window closed before you finished. Try again.',
        'auth/network-request-failed': 'Couldn’t reach Google. Check your connection and try again.',
      }[e.code] || 'Google couldn’t log you in. Try again in a moment.');
    }
  }
  async function switchAccount() {
    const fb = await connect();
    await fb.signOut(fb.auth);
  }

  // Ask the database where this person stands. The first visit files the request.
  async function standing(fb, user) {
    const mine = fb.doc(fb.db, 'people', user.uid);
    const [owner, person] = await Promise.all([fb.getDoc(fb.doc(fb.db, 'owners', user.uid)), fb.getDoc(mine)]);
    if (!owner.exists() && !person.exists()) {
      await fb.setDoc(mine, {
        name: (user.displayName || user.email).slice(0, 100), email: user.email,
        status: 'pending', askedAt: fb.serverTimestamp(),
      });
    }
    return { owner: owner.exists(), status: owner.exists() ? 'approved' : person.exists() ? person.data().status : 'pending' };
  }

  let checking;
  async function check(user, asked) {
    clearTimeout(checking);
    const fb = await connect();
    if (fb.auth.currentUser?.uid !== user.uid) return;
    if (asked) note.textContent = 'Checking…';
    try {
      const { owner, status } = await standing(fb, user);
      if (status === 'approved') return letIn(fb, user, owner);
      store(me = null);
      show(status === 'declined' ? 'declined' : 'waiting', user, asked && status === 'pending' ? 'Not accepted yet.' : '');
    } catch (e) {
      console.warn('Could not check access:', e.code || e);
      if (me) return;  // already let in on this browser: carry on, and look again on the next page
      show('offline');
      return;
    }
    if (shown === 'waiting') checking = setTimeout(function again() {
      document.hidden ? checking = setTimeout(again, CHECK_AGAIN) : check(user);
    }, CHECK_AGAIN);
  }

  let opened;
  async function letIn(fb, user, owner) {
    const first = !me || me.uid !== user.uid;
    progress.arrive(user.uid);
    const fresh = { uid: user.uid, name: user.displayName || user.email, email: user.email, owner };
    if (first) {
      show('opening');
      await Promise.race([sync(fb, user.uid).catch(() => {}), wait(8000)]);
      store(fresh);
      return location.reload();  // so the page starts from the progress that just arrived
    }
    store(me = fresh);
    opened?.({ fb, me });
    keepInStep(fb, user.uid);
  }

  /* ---------- progress ---------- */

  const place = (fb, uid, key) => fb.doc(fb.db, 'people', uid, 'progress', encodeURIComponent(key));

  async function fetchNew(fb, uid) {
    const seen = Number(localStorage.getItem(SEEN)) || 0;
    const all = fb.collection(fb.db, 'people', uid, 'progress');
    // A little overlap, in case two devices saved at the same moment.
    const found = await fb.getDocs(seen ? fb.query(all, fb.where('at', '>', fb.Timestamp.fromMillis(seen - 10000))) : all);
    let newest = seen, outOfDate = false;
    found.forEach(d => {
      const { value, at } = d.data();
      outOfDate = progress.receive(decodeURIComponent(d.id), value) || outOfDate;
      newest = Math.max(newest, at.toMillis());
    });
    localStorage.setItem(SEEN, newest);
    return outOfDate;
  }
  async function sendUnsent(fb, uid) {
    for (const key of progress.unsent()) {
      const mine = progress.value(key);
      if (mine && mine.length > 400000) { console.warn('Too large to save to the account:', key); continue; }
      const sent = await fb.runTransaction(fb.db, async t => {
        const ref = place(fb, uid, key), there = await t.get(ref);
        const value = there.exists() ? progress.merge(progress.baseOf(key), mine, there.data().value) : mine;
        t.set(ref, { value, at: fb.serverTimestamp() });
        return value;
      });
      progress.confirm(key, mine, sent);
    }
  }
  // One at a time: a second request waits for the first, then runs once more.
  let running, queued;
  function sync(fb, uid) {
    if (running) return queued ||= running.catch(() => {}).then(() => { queued = null; return sync(fb, uid); });
    running = (async () => {
      const outOfDate = await fetchNew(fb, uid);
      await sendUnsent(fb, uid);
      return outOfDate;
    })().finally(() => { running = null; });
    return running;
  }

  let notice;
  function tell(text, action) {
    notice?.remove();
    notice = make('div', { className: 'fanout-notice' }, make('span', {}, text), ...(action ? [action] : []),
      button('Dismiss', () => notice.remove()));
    notice.setAttribute('role', 'status');
    document.body.append(notice);
  }

  function keepInStep(fb, uid) {
    let timer, touched = false, failures = 0, last = 0;
    for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { touched = true; }, { once: true, capture: true });
    const run = async () => {
      clearTimeout(timer);
      last = Date.now();
      try {
        const outOfDate = await sync(fb, uid);
        if (failures > 1) notice?.remove();
        failures = 0;
        if (!outOfDate || settings.page !== 'chapter') return;
        if (!touched) location.reload();
        else tell('There’s newer progress from your other device.', button('Show it', () => location.reload(), 'fanout-notice-main'));
      } catch (e) {
        console.warn('Progress not saved to the account yet:', e.code || e);
        if (e.code === 'permission-denied') return check(fb.auth.currentUser);
        if (++failures === 2) tell(isOffline(e) ? 'You’re offline. Your progress is safe on this device and will be saved to your account later.'
          : 'Your progress is safe on this device, but it isn’t reaching your account. It will try again.');
        timer = setTimeout(run, 60000);
      }
    };
    progress.onChange(() => { clearTimeout(timer); timer = setTimeout(run, SAVE_AFTER); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden ? progress.unsent().length : Date.now() - last > LOOK_AGAIN) run();
    });
    addEventListener('online', run);
    run();
  }

  async function logOut() {
    const fb = await connect();
    await Promise.race([sync(fb, me.uid).catch(() => {}), wait(6000)]);
    progress.leave(me.uid);
    store(me = null);
    await fb.signOut(fb.auth);
    location.href = new URL(settings.root, location.href);
  }

  /* ---------- words on the page ---------- */

  // Workbooks say progress is saved “in this browser”. That was true before there were accounts.
  function rewordSaved() {
    const fix = from => {
      const walk = document.createTreeWalker(from, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        if (/saved in this browser/i.test(n.data)) n.data = n.data.replace(/(saved) in this browser( only)?/i, '$1 to your account');
      }
    };
    fix(document.body);
    new MutationObserver(changes => changes.forEach(c => c.addedNodes.forEach(n => n.nodeType === 1 && fix(n))))
      .observe(document.body, { childList: true, subtree: true });
  }

  // The home page says who is logged in, and tells the owner when somebody is waiting.
  function homeLine() {
    const main = document.querySelector('.fanout-home main');
    if (!main || !me) return;
    const line = make('p', { className: 'fanout-person' }, `Logged in as ${me.name}`);
    if (me.owner) line.append(make('a', { href: `${settings.root}requests/` }, 'People'));
    line.append(button('Log out', logOut));
    main.append(line);
  }
  async function countWaiting({ fb, me }) {
    const grid = document.querySelector('.fanout-home main .grid');
    if (!grid || !me.owner) return;
    const pending = await fb.getDocs(fb.query(fb.collection(fb.db, 'people'), fb.where('status', '==', 'pending')));
    // The owner's own request, from before they became the owner, doesn't count.
    const size = pending.docs.filter(d => d.id !== me.uid).length;
    if (size) grid.before(make('a', { className: 'fanout-waiting', href: `${settings.root}requests/` },
      size === 1 ? '1 person is waiting for approval' : `${size} people are waiting for approval`));
  }

  /* ---------- start ---------- */

  const ready = new Promise(done => { opened = done; });
  window.fanoutAccount = { ready };
  ready.then(countWaiting).catch(e => console.warn('Could not count requests:', e.code || e));

  onReady(() => { if (me) { homeLine(); rewordSaved(); } });
  if (!me) show('checking');
  const begin = () => connect().then(fb => fb.onAuthStateChanged(fb.auth, user => {
    if (user) return check(user);
    clearTimeout(checking);
    store(me = null);
    show('login');
  })).catch(e => { console.warn('Login service did not load:', e); if (!me) show('offline'); });
  // Let an open page finish loading first. A locked one has nothing else to do.
  if (me && document.readyState !== 'complete') addEventListener('load', begin, { once: true }); else begin();
})();
