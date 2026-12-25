// Phones only: content that fits the screen, and a sheet for chapters and settings.
// fanout-nav.js builds the lesson bar.
(() => {
  const phone = matchMedia(document.getElementById('fanout-phone').media);
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const make = (tag, props, html) => {
    const element = Object.assign(document.createElement(tag), props);
    if (html) element.innerHTML = html;
    return element;
  };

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

  /* ---------- chapter pages: the More sheet, and a way up to the topic ---------- */
  function addMore(trail) {
    const topic = trail.querySelector('a[href="../"]').textContent;
    const more = make('button', { type: 'button', className: 'fanout-more-button' }, icon('M5 12h.01M12 12h.01M19 12h.01') + '<span>More</span>');
    document.querySelector('.fanout-bar').append(more);
    const sheet = make('dialog', { className: 'fanout-more' },
      '<div class="fanout-more-head"><b></b><button type="button">Close</button></div><nav class="fanout-more-list"></nav>');
    const chapters = sheet.querySelector('nav');
    sheet.setAttribute('aria-label', 'Chapters and settings');
    sheet.querySelector('b').textContent = topic;
    chapters.setAttribute('aria-label', 'Chapters');
    chapters.append(...[...trail.querySelectorAll('.fanout-siblings a')].map(link => link.cloneNode(true)),
      make('a', { href: '../../', className: 'fanout-all', textContent: 'All topics' }));
    more.addEventListener('click', () => sheet.showModal());
    sheet.addEventListener('click', event => {
      if (event.target === sheet || event.target.closest('.fanout-more-head button, [aria-current]')) sheet.close();
    });
    document.body.append(sheet);

    const header = document.querySelector('.top');
    if (header) {
      const up = make('a', { href: '../', className: 'fanout-up' }, icon('M15 5l-7 7 7 7'));
      up.setAttribute('aria-label', `All ${topic} chapters`);
      header.prepend(up);
    }
  }

  /* ---------- start, and follow the screen when it turns ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const trail = document.querySelector('.fanout-trail:has(.fanout-siblings)');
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
        if (trail) addMore(trail);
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
      if (trail) (phone.matches ? document.querySelector('.fanout-more-head') : document.body.lastElementChild).after(controls);
      document.querySelectorAll('.fanout-more-button, .fanout-up, .fanout-enlarge').forEach(x => { x.hidden = !phone.matches; });
      if (!phone.matches) document.querySelector('.fanout-more')?.close();
      queueFit(true);
    }
    phone.addEventListener('change', apply);
    addEventListener('resize', () => { if (started) queueFit(); });
    apply();
  });
})();
