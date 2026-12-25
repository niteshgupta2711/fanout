// Phones only: lesson navigation within thumb reach, and content that fits the screen.
(() => {
  const phone = matchMedia(document.getElementById('fanout-phone').media);
  const lastKey = 'fanout-last-read';
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const make = (tag, props, html) => {
    const element = Object.assign(document.createElement(tag), props);
    if (html) element.innerHTML = html;
    return element;
  };

  /* ---------- home page ---------- */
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

  /* ---------- long formulas and wide diagrams ---------- */
  function fitFormula(box) {
    const over = () => box.scrollWidth / box.clientWidth;
    box.style.fontSize = '';
    box.classList.remove('fanout-wrap', 'fanout-scroll');
    if (!phone.matches || over() < 1.01) return;
    const shrink = least => { box.style.fontSize = Math.max(least, 0.98 / over()) + 'em'; };
    shrink(0.86);
    if (over() < 1.01) return;
    box.style.fontSize = '0.94em';
    box.classList.add('fanout-wrap');
    if (over() < 1.01) return;
    box.style.fontSize = '';
    shrink(0.74);
    box.classList.toggle('fanout-scroll', over() >= 1.01);
  }

  function addEnlarge(stage) {
    if (stage.nextElementSibling?.classList.contains('fanout-enlarge')) return;
    const button = make('button', { type: 'button', className: 'fanout-enlarge', textContent: 'Enlarge diagram' });
    button.addEventListener('click', () => {
      const large = stage.classList.toggle('fanout-large');
      button.textContent = large ? 'Fit to screen' : 'Enlarge diagram';
    });
    stage.after(button);
  }

  // Browsers ignore touch-action on parts of an SVG, so a handle has to claim the touch itself.
  const holdHandle = event => {
    if (event.target.closest('.hd')) event.preventDefault();
  };

  let fitted = new WeakMap();
  function fitContent(again) {
    if (again) fitted = new WeakMap();
    document.querySelectorAll('.sheet .katex-display').forEach(box => {
      // Hidden steps have no width yet; they are fitted when they open.
      if (!box.clientWidth || fitted.get(box) === box.clientWidth) return;
      fitFormula(box);
      fitted.set(box, box.clientWidth);
    });
    if (phone.matches) document.querySelectorAll('.sheet .sdstage').forEach(addEnlarge);
    document.querySelectorAll('.sheet .vz').forEach(figure => figure.addEventListener('touchstart', holdHandle, { passive: false }));
  }

  /* ---------- chapter pages ---------- */
  function startChapter(pages) {
    const menu = document.getElementById('menu');
    const toc = document.getElementById('toc');
    const lessons = !!(menu && toc);
    const options = [...pages.querySelectorAll('option')];
    const chapter = options.find(option => option.defaultSelected)?.textContent || document.title;
    const topic = pages.querySelector('a').title.replace(/^All | chapters$/g, '');

    const bar = make('nav', { className: 'fanout-bar' });
    bar.setAttribute('aria-label', lessons ? 'Lesson navigation' : 'Chapter navigation');
    const list = lessons ? make('button', { type: 'button' }) : make('a', { href: '../' });
    list.innerHTML = icon('M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01') + '<span></span>';
    const back = make('a', {}, icon('M15 5l-7 7 7 7') + '<span>Back</span>');
    const next = make('a', { className: 'fanout-next' }, '<span>Next</span>' + icon('M9 5l7 7-7 7'));
    const more = make('button', { type: 'button', className: 'fanout-more-button' }, icon('M5 12h.01M12 12h.01M19 12h.01') + '<span>More</span>');
    bar.append(list, back, next, more);

    const sheet = make('dialog', { className: 'fanout-more' },
      '<div class="fanout-more-head"><b></b><button type="button">Close</button></div><nav class="fanout-more-list"></nav>');
    const chapters = sheet.querySelector('nav');
    sheet.setAttribute('aria-label', 'Chapters and settings');
    sheet.querySelector('b').textContent = topic;
    chapters.setAttribute('aria-label', 'Chapters');
    options.forEach(option => {
      const link = make('a', { href: option.value, textContent: option.textContent });
      if (option.defaultSelected) link.setAttribute('aria-current', 'page');
      chapters.append(link);
    });
    chapters.append(make('a', { href: '../../', className: 'fanout-all', textContent: 'All topics' }));
    more.addEventListener('click', () => sheet.showModal());
    sheet.addEventListener('click', event => {
      if (event.target === sheet || event.target.closest('.fanout-more-head button, [aria-current]')) sheet.close();
    });
    document.body.append(bar, sheet);

    const header = document.querySelector('.top');
    if (header) {
      const up = make('a', { href: '../', className: 'fanout-up' }, icon('M15 5l-7 7 7 7'));
      up.setAttribute('aria-label', `All ${topic} chapters`);
      header.prepend(up);
    }

    const setLink = (link, target, label) => {
      if (target) link.setAttribute('href', target.getAttribute('href'));
      else link.removeAttribute('href');
      link.querySelector('span').textContent = label;
      link.target_ = target;
    };
    // The lesson's own buttons also record progress, so press those.
    [back, next].forEach(link => link.addEventListener('click', event => {
      if (!link.target_?.isConnected) return;
      event.preventDefault();
      link.target_.click();
    }));

    function update() {
      if (!lessons) {
        list.querySelector('span').textContent = 'Chapters';
        setLink(back, pages.querySelector('[rel=prev]'), 'Previous');
        setLink(next, pages.querySelector('[rel=next]'), 'Next');
        remember('');
        return;
      }
      const open = document.body.classList.contains('navopen');
      const current = toc.querySelector('li a.on');
      const group = current ? [...current.closest('ol').querySelectorAll('a:not([href$="-practice"])')] : [];
      const place = group.includes(current) ? `${group.indexOf(current) + 1} of ${group.length}` : 'Practice';
      list.setAttribute('aria-expanded', String(open));
      list.querySelector('span').textContent = open ? 'Close' : current ? place : 'Lessons';
      list.setAttribute('aria-label', open ? 'Close the lesson list' : 'Open the lesson list');
      const map = toc.querySelector('a[href="#home"]');
      if (current) {
        const end = document.querySelector('.pn .nx');
        setLink(back, document.querySelector('.pn .bk') || map, 'Back');
        setLink(next, end, end?.getAttribute('href') === '#review' ? 'Finish' : 'Next');
        remember(current.querySelector('span')?.textContent || current.textContent);
      } else {
        // On the course map and the review pages, Next leads to the lesson to do now.
        const todo = document.querySelector('.nxb') || toc.querySelector('li a:not(.dn)') || toc.querySelector('li a');
        setLink(back, map?.classList.contains('on') ? null : map, 'Back');
        setLink(next, todo, toc.querySelector('li a.dn') ? 'Continue' : 'Start');
      }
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
    }
    update();
  }

  /* ---------- start, and follow the screen when it turns ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const pages = document.querySelector('.fanout-pgnav');
    const controls = document.querySelector('.fanout-study-controls');
    const main = document.getElementById('main');
    const colour = make('meta', { name: 'theme-color' });
    let started = false;
    let queued = 0;

    const matchStatusBar = () => {
      const header = document.querySelector('.top');
      const dark = document.documentElement.dataset.theme === 'dark';
      colour.content = header ? getComputedStyle(header).backgroundColor : dark ? '#101c25' : '#e4ede0';
    };
    const queueFit = again => {
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(() => fitContent(again === true));
    };

    function apply() {
      if (phone.matches && !started) {
        started = true;
        addContinueCard();
        if (pages) startChapter(pages);
        document.head.append(colour);
        matchStatusBar();
        new MutationObserver(matchStatusBar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        if (main) {
          new MutationObserver(queueFit).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
          document.fonts.addEventListener('loadingdone', () => queueFit(true));
        }
      }
      if (!started) return;
      // Dark mode and music live in the More sheet on a phone.
      if (pages) (phone.matches ? document.querySelector('.fanout-more-head') : document.body.lastElementChild).after(controls);
      document.querySelectorAll('.fanout-bar, .fanout-up, .fanout-enlarge, .fanout-continue').forEach(x => { x.hidden = !phone.matches; });
      if (!phone.matches) document.querySelector('.fanout-more')?.close();
      queueFit(true);
    }
    phone.addEventListener('change', apply);
    addEventListener('resize', () => { if (started) queueFit(); });
    apply();
  });
})();
