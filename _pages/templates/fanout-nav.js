// Moving around: the trail at the top, the lesson bar at the bottom, and Continue on the home page.
// fanout-laptop.css and fanout-phone.css each show the parts that suit their screen.
(() => {
  const lastKey = 'fanout-last-read';
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const make = (tag, props, html) => {
    const element = Object.assign(document.createElement(tag), props);
    if (html) element.innerHTML = html;
    return element;
  };

  function addContinueCard() {
    const grid = document.querySelector('.fanout-home .grid');
    let last;
    try {
      last = JSON.parse(localStorage.getItem(lastKey));
    } catch {
      return;
    }
    if (!grid || !last || !/^\/(?!\/)/.test(last.url)) return;
    const card = make('a', { className: 'card fanout-continue', href: last.url },
      '<span class="notes">Continue</span><span class="card-title"></span><span class="card-text"></span>');
    card.querySelector('.card-title').textContent = last.lesson || last.chapter;
    card.querySelector('.card-text').textContent = last.lesson ? last.chapter : '';
    grid.before(card);
  }

  // The last item of the trail opens a list of its neighbours.
  function wireTrail(trail) {
    const list = trail.querySelector('details');
    if (!list) return;
    const close = () => { list.open = false; };
    document.addEventListener('click', event => { if (!list.contains(event.target)) close(); });
    list.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !list.open) return;
      close();
      list.querySelector('summary').focus();
    });
    list.addEventListener('toggle', () => {
      if (list.open) list.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
    });
  }

  function startChapter(trail) {
    const phone = matchMedia(document.getElementById('fanout-phone').media);
    const around = document.querySelector('.fanout-around');
    const menu = document.getElementById('menu');
    const toc = document.getElementById('toc');
    const main = document.getElementById('main');
    const lessons = !!(menu && toc);
    const chapter = trail.querySelector('summary').textContent.trim();
    const topicLink = trail.querySelector('a[href="../"]');

    const bar = make('nav', { className: 'fanout-bar' });
    bar.setAttribute('aria-label', lessons ? 'Lesson navigation' : 'Chapter navigation');
    const list = make(lessons ? 'button' : 'a', lessons ? { type: 'button' } : { href: '../' },
      icon('M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01') + '<span></span>');
    list.className = 'fanout-list';
    const words = '<span class="fanout-short"></span><span class="fanout-long"><small></small><b></b></span>';
    const back = make('a', { className: 'fanout-back' }, icon('M15 5l-7 7 7 7') + words);
    const place = make('span', { className: 'fanout-place' }, '<b></b><small></small>');
    const next = make('a', { className: 'fanout-next' }, words + icon('M9 5l7 7-7 7'));
    bar.append(list, back, place, next);
    document.body.append(bar);

    const header = document.querySelector('.top');
    if (header) header.querySelector('.brand').before(trail);
    else document.body.prepend(trail);

    // short: the phone's label. small and name: what the laptop shows, naming where the link leads.
    function setLink(link, target, short, small, name) {
      if (target) link.setAttribute('href', target.getAttribute('href'));
      else link.removeAttribute('href');
      link.querySelector('.fanout-short').textContent = short;
      link.querySelector('small').textContent = small || '';
      link.querySelector('.fanout-long b').textContent = name || '';
      link.title = name || '';
      link.press = target;
    }
    // The lesson's own buttons also record progress, so press those.
    [back, next].forEach(link => link.addEventListener('click', event => {
      if (!link.press?.isConnected || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      link.press.click();
    }));
    const setPlace = (title, note) => {
      place.querySelector('b').textContent = title;
      place.querySelector('small').textContent = note || '';
    };

    const plain = text => (text || '').replace(/\$/g, '').trim();
    const itemFor = target => [...toc.querySelectorAll('li a')].find(a => a.getAttribute('href') === target?.getAttribute('href'));
    const nameOf = item => plain((item.querySelector('span') || item).textContent);
    const partOf = item => plain(item.closest('details').querySelector('.tt')?.textContent);

    function describe(target, current, word) {
      const item = itemFor(target);
      if (!item) return target?.getAttribute('href') === '#review' ? ['Finish', 'Your review'] : ['Back to', plain(map()?.textContent)];
      if (item.closest('details') !== current.closest('details')) return [word + ' chapter', partOf(item)];
      return [word + ' lesson', nameOf(item)];
    }
    const map = () => toc.querySelector('a[href="#home"]');

    function update() {
      const before = around.querySelector('[rel=prev]');
      const after = around.querySelector('[rel=next]');
      const topic = topicLink.textContent;
      if (!lessons) {
        list.querySelector('span').textContent = 'Chapters';
        setLink(back, before, 'Previous', `Previous in ${topic}`, before?.title);
        setLink(next, after, 'Next', `Next in ${topic}`, after?.title);
        remember('');
        return;
      }
      const open = document.body.classList.contains('navopen');
      const current = toc.querySelector('li a.on');
      const group = current ? [...current.closest('ol').querySelectorAll('a:not([href$="-practice"])')] : [];
      const at = group.indexOf(current) + 1;
      list.setAttribute('aria-expanded', String(open));
      list.querySelector('span').textContent = open ? 'Close' : !current ? 'Lessons' : at ? `${at} of ${group.length}` : 'Practice';
      list.setAttribute('aria-label', open ? 'Close the lesson list' : 'Open the lesson list');
      if (current) {
        const end = document.querySelector('.pn .nx');
        const start = document.querySelector('.pn .bk') || map();
        setLink(back, start, 'Back', ...describe(start, current, 'Previous'));
        setLink(next, end, end?.getAttribute('href') === '#review' ? 'Finish' : 'Next', ...describe(end, current, 'Next'));
        setPlace(at ? `Lesson ${at} of ${group.length}` : 'Practice set', partOf(current));
        remember(nameOf(current));
        return;
      }
      // On the course map and the review pages, Next leads to the lesson to do now.
      const onMap = map()?.classList.contains('on');
      const todo = toc.querySelector('li a:not(.dn)');
      const cue = todo && document.querySelector('.nxb') || todo;
      const started = cue && itemFor(cue) === toc.querySelector('li a') ? 'Start' : 'Continue';
      if (onMap) setLink(back, phone.matches ? null : topicLink, 'Back', 'Back to', topic);
      else setLink(back, map(), 'Back', 'Back to', plain(map()?.textContent));
      if (cue) setLink(next, cue, started, started, nameOf(itemFor(cue) || todo));
      else setLink(next, after, 'Next', `Next in ${topic}`, after?.title);
      setPlace(plain(toc.querySelector('.tm.on')?.textContent), document.getElementById('pt')?.textContent);
      // The whole course is done or being looked over: show what sits either side of it.
      main.append(around);
    }

    function remember(lesson) {
      try {
        localStorage.setItem(lastKey, JSON.stringify({ url: location.pathname + location.hash, lesson, chapter }));
      } catch {
        // The Continue card is optional.
      }
    }

    if (lessons) {
      list.addEventListener('click', () => {
        menu.click();
        if (document.body.classList.contains('navopen')) toc.querySelector('.on')?.scrollIntoView({ block: 'center' });
      });
      new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      new MutationObserver(update).observe(toc, { childList: true });
      phone.addEventListener('change', update);
    }
    update();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const trail = document.querySelector('.fanout-trail');
    addContinueCard();
    if (trail) wireTrail(trail);
    if (trail && document.querySelector('.fanout-around')) startChapter(trail);
  });
})();
