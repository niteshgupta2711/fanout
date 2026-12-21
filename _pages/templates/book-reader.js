// Leadership on the Line, with the new preface. Page numbers count the cover as 1.
(() => {
  const sections = [
    [1, 'Cover', 0], [8, 'Contents', 0], [10, 'Preface', 0], [24, 'Acknowledgments', 0],
    [30, 'Introduction', 0], [36, 'Part I · The Challenge', 1],
    [38, '1 · The Heart of Danger', 1], [60, '2 · The Faces of Danger', 2],
    [78, 'Part II · The Response', 3], [80, '3 · Get on the Balcony', 3],
    [104, '4 · Think Politically', 4], [130, '5 · Orchestrate the Conflict', 5],
    [152, '6 · Give the Work Back', 6], [170, '7 · Hold Steady', 7],
    [190, 'Part III · Body and Soul', 8], [192, '8 · Manage Your Hungers', 8],
    [216, '9 · Anchor Yourself', 9], [236, '10 · What’s on the Line?', 10],
    [254, '11 · Sacred Heart', 11], [266, 'Notes'], [272, 'Index'], [280, 'About the Authors']
  ];
  const lastKey = 'fanout-leadership-pdf-page';
  const total = 281;
  const valid = n => Number.isInteger(n) && n >= 1 && n <= total;
  function bookmark() {
    try {
      const n = Number(localStorage.getItem(lastKey));
      if (valid(n)) return n;
    } catch { /* session only */ }
    return null;
  }
  function updateResume() {
    const last = bookmark();
    document.querySelectorAll('[data-resume-book]').forEach(button => {
      button.hidden = !last;
      button.textContent = 'Resume p. ' + last;
    });
  }
  function button(page, title) {
    return '<button type="button" data-book-page="' + page + '">' + title + '</button>';
  }
  function links(pages, chapter = false) {
    const ranges = pages.match(/\d+(?:–\d+)?/g);
    const buttons = ranges.map(range => button(parseInt(range, 10),
      (chapter ? 'Read PDF · ' : 'PDF ') + (range.includes('–') ? 'pp. ' : 'p. ') + range));
    const resume = chapter ? '<button type="button" data-resume-book hidden></button>' : '';
    return '<div class="book-links' + (chapter ? ' primary' : '') + '">' + buttons.join('') + resume + '</div>';
  }
  window.bookReader = { links, updateResume };

  // Store a user-selected copy in this origin's browser storage only.
  async function copyStore(operation, value) {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('fanout-leadership-reader', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('library');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('library', operation === 'get' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('library');
        const request = operation === 'put' ? store.put(value, 'book') : store[operation]('book');
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const catalog = document.querySelector('.fanout-catalog .lead');
    if (catalog) catalog.insertAdjacentHTML('afterend',
      '<div class="book-links primary">' + button(1, 'Read the full PDF') +
      '<button type="button" data-resume-book hidden></button><span>Use your own copy · Stays in this browser</span></div>');
    updateResume();
    window.addEventListener('pageshow', updateResume);
    window.addEventListener('storage', updateResume);
    const dialog = document.createElement('dialog');
    dialog.id = 'book-viewer';
    dialog.setAttribute('aria-label', 'Read Leadership on the Line');
    dialog.innerHTML = `
      <header><strong>Leadership on the Line</strong><button class="book-close" autofocus>Close</button></header>
      <div class="book-setup">
        <h2>Open your copy</h2>
        <p>Choose the 281-page PDF of <i>Leadership on the Line, With a New Preface</i> by Ronald Heifetz and Marty Linsky. It opens here on page <b class="book-target"></b>.</p>
        <p>The file stays in your browser. Nothing is uploaded. On a shared device, leave the box unchecked and reload the page when you finish.</p>
        <label><input type="checkbox" class="book-remember"> Remember this PDF in this browser for all chapters</label>
        <input type="file" accept="application/pdf,.pdf" aria-label="Choose your PDF">
      </div>
      <div class="book-tools" hidden>
        <select aria-label="Book contents"></select>
        <a class="book-notes">Chapter notes</a>
        <button class="book-mode">Text view</button>
        <button class="book-minus" aria-label="Zoom out">−</button>
        <button class="book-plus" aria-label="Zoom in">+</button>
      </div>
      <p class="book-message" role="status"></p>
      <div class="book-scroll" tabindex="0" aria-label="Book page" hidden></div>
      <form hidden>
        <button type="button" class="book-prev" aria-label="Previous page">←</button>
        <label>Page <input type="number" min="1" max="281" required aria-label="Page number"> / 281</label>
        <button type="submit">Go</button>
        <button type="button" class="book-next" aria-label="Next page">→</button>
        <button type="button" class="book-save">Remember PDF</button>
        <button type="button" class="book-remove">Forget PDF</button>
      </form>`;
    document.body.append(dialog);
    const $ = selector => dialog.querySelector(selector);
    const setup = $('.book-setup'), file = $('input[type=file]'), remember = $('.book-remember');
    const tools = $('.book-tools'), contents = $('select'), notes = $('.book-notes');
    const scroll = $('.book-scroll'), message = $('.book-message'), form = $('form');
    const number = $('input[type=number]'), prev = $('.book-prev'), next = $('.book-next');
    const minus = $('.book-minus'), plus = $('.book-plus'), mode = $('.book-mode');
    const saveCopy = $('.book-save'), removeCopy = $('.book-remove');
    const destinations = [...document.querySelectorAll('.fanout-jump option, .fanout-catalog .card')];
    for (const [start, label] of sections) contents.add(new Option(label, start));
    let pdf, page, zoom = 1, textOnly = false, sequence = 0, keep = false;
    const showSetup = show => {
      setup.hidden = !show;
      tools.hidden = scroll.hidden = form.hidden = show;
    };
    async function render(target) {
      if (!pdf || !valid(target) || !dialog.open) return;
      const ticket = ++sequence;
      page = target;
      number.value = page;
      prev.disabled = page === 1;
      next.disabled = page === total;
      minus.disabled = zoom <= 0.75;
      plus.disabled = zoom >= 2.5;
      const [start, , index] = sections.filter(([p]) => p <= page).pop();
      contents.value = start;
      const destination = destinations[index];
      notes.hidden = !destination;
      if (destination) notes.href = destination.href || destination.value;
      showSetup(false);
      saveCopy.hidden = keep;
      removeCopy.hidden = !keep;
      message.textContent = keep ? '' : 'Remember this PDF to use it across chapters in this browser.';
      scroll.setAttribute('aria-busy', 'true');
      scroll.replaceChildren();
      try {
        const sheet = await pdf.getPage(page);
        if (ticket !== sequence) return;
        let surface;
        if (textOnly) {
          const { items } = await sheet.getTextContent();
          surface = document.createElement('div');
          surface.className = 'book-text';
          surface.style.fontSize = (20 * zoom) + 'px';
          surface.textContent = items.map(i => i.str + (i.hasEOL ? '\n' : '')).join('')
            .replace(/(?:236744|241540)_\S+\.indd[\s\S]*$/, '')
            .replace(/-\s*\n(?=[a-z])/g, '').replace(/\s+/g, ' ').trim() ||
            'No selectable text on this page. Switch to page view for artwork and layout.';
        } else {
          const width = Math.min(820, scroll.clientWidth - 10) * zoom;
          const scale = Math.min(2, window.devicePixelRatio || 1) * width / sheet.getViewport({scale:1}).width;
          const viewport = sheet.getViewport({ scale });
          surface = document.createElement('canvas');
          surface.setAttribute('aria-label', 'PDF page ' + page + '. Use Text view for selectable text.');
          surface.width = Math.ceil(viewport.width);
          surface.height = Math.ceil(viewport.height);
          surface.style.width = width + 'px';
          await sheet.render({ canvasContext: surface.getContext('2d'), viewport }).promise;
        }
        if (ticket !== sequence) return;
        scroll.replaceChildren(surface);
        scroll.scrollTo(0, 0);
        scroll.setAttribute('aria-busy', 'false');
        try { localStorage.setItem(lastKey, String(page)); } catch { /* no bookmark */ }
        updateResume();
      } catch {
        if (ticket === sequence) message.textContent = 'Could not display this page. Try switching views or reopening your copy.';
      }
    }

    async function load(bytes, save, stored = false) {
      const ticket = ++sequence;
      file.disabled = true;
      message.textContent = 'Opening your PDF…';
      try {
        const engine = await import('./pdfjs/pdf.min.mjs');
        engine.GlobalWorkerOptions.workerSrc = './pdfjs/pdf.worker.min.mjs';
        const doc = await engine.getDocument({data: bytes.slice(0), isEvalSupported: false}).promise;
        const title = doc.numPages === total && await (await doc.getPage(4)).getTextContent();
        if (!title || !/leadershipontheline/i.test(title.items.map(i => i.str).join('').replace(/\s/g, ''))) {
          await doc.destroy();
          throw new Error('edition');
        }
        if (ticket !== sequence) { await doc.destroy(); return; }
        keep = save;
        if (save && !stored) {
          try { await copyStore('put', bytes); } catch { keep = false; }
        }
        pdf = doc;
        await render(page);
        if (save && !keep) message.textContent = 'Browser storage unavailable. This copy is open only on this page.';
        if (dialog.open) scroll.focus();
      } catch (error) {
        showSetup(true);
        message.textContent = error.message === 'edition' ? 'Choose the 281-page edition with the new preface.' :
          'Cannot open this file. Choose a readable PDF of the book and try again.';
      } finally {
        file.value = '';
        file.disabled = file.hidden = false;
      }
    }
    async function open(target) {
      if (!valid(target)) return;
      page = target;
      $('.book-target').textContent = page;
      dialog.showModal();
      if (pdf) return render(page);
      showSetup(true);
      message.textContent = '';
      file.disabled = true;
      const bytes = await copyStore('get').catch(() => null);
      file.disabled = false;
      if (!dialog.open || !bytes) return;
      file.hidden = true;
      await load(bytes, true, true);
    }
    file.onchange = async () => {
      if (!file.files.length) return;
      try { await load(await file.files[0].arrayBuffer(), remember.checked); }
      catch { message.textContent = 'Cannot read that file. Please select it again.'; }
    };
    saveCopy.onclick = async () => {
      saveCopy.disabled = true;
      try {
        await copyStore('put', await pdf.getData());
        keep = true;
        saveCopy.hidden = true;
        removeCopy.hidden = false;
        message.textContent = 'Saved in this browser for all chapters.';
      } catch {
        message.textContent = 'Browser storage unavailable. This copy is open only on this page.';
      } finally { saveCopy.disabled = false; }
    };
    removeCopy.onclick = async () => {
      if (keep) {
        try { await copyStore('delete'); }
        catch { message.textContent = 'Removal failed. Clear site data in your browser to remove the saved file.'; return; }
      }
      sequence++;
      pdf.destroy();
      pdf = null;
      keep = false;
      remember.checked = false;
      scroll.replaceChildren();
      try { localStorage.removeItem(lastKey); } catch { /* no storage */ }
      updateResume();
      showSetup(true);
      $('.book-target').textContent = page;
      message.textContent = 'Copy closed and bookmark cleared.';
    };
    document.addEventListener('click', event => {
      const btn = event.target.closest('[data-book-page],[data-resume-book]');
      if (btn) open(Number(btn.dataset.bookPage) || bookmark() || 1);
    });
    dialog.addEventListener('keydown', event => {
      event.stopPropagation();
      if (event.target.matches('input,select') || !pdf || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') render(page - 1);
      if (event.key === 'ArrowRight') render(page + 1);
    });
    $('.book-close').onclick = () => dialog.close();
    prev.onclick = () => render(page - 1);
    next.onclick = () => render(page + 1);
    form.onsubmit = event => { event.preventDefault(); render(number.valueAsNumber); };
    contents.onchange = () => render(Number(contents.value));
    minus.onclick = () => { zoom -= 0.25; render(page); };
    plus.onclick = () => { zoom += 0.25; render(page); };
    mode.onclick = () => {
      textOnly = !textOnly;
      mode.textContent = textOnly ? 'Page view' : 'Text view';
      render(page);
    };
    let resize;
    window.addEventListener('resize', () => {
      clearTimeout(resize);
      if (dialog.open && pdf && !textOnly) resize = setTimeout(() => render(page), 150);
    });
  });
})();
