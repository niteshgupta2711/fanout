(() => {
  const key = 'fanout-reading-theme';
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const scriptUrl = document.currentScript.src;
  let preference;
  let themeSwitch;
  let breeze;

  function showBreeze() {
    if (!document.body.classList.contains('fanout-home')) return;
    breeze.replaceChildren(...Array.from({ length: 4 }, () => document.createElement('span')));
  }

  function addReadingDots() {
    const motion = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.className = 'fanout-dots';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    document.body.prepend(canvas);

    // Only redraw a small patch of the fixed grid around the pointer.
    const step = 22;
    const radius = step * 6;
    const size = radius * 2 + step;
    canvas.style.width = canvas.style.height = size + 'px';
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let frame = 0;

    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      canvas.hidden = true;
    }

    function draw() {
      frame = 0;
      x += (targetX - x) * 0.27;
      y += (targetY - y) * 0.27;
      const left = Math.floor(x / step) * step - radius;
      const top = Math.floor(y / step) * step - radius;
      canvas.style.transform = 'translate(' + left + 'px,' + top + 'px)';
      const dark = root.dataset.theme === 'dark';
      context.globalAlpha = 1;
      context.fillStyle = dark ? '#111b21' : '#f5f8f7';
      context.fillRect(0, 0, size, size);
      context.fillStyle = dark ? '#9bc8bd' : '#486c63';
      for (let row = step / 2; row < size; row += step) {
        for (let col = step / 2; col < size; col += step) {
          const dx = x - left - col;
          const dy = y - top - row;
          const pull = Math.max(0, 1 - Math.hypot(dx, dy) / radius) ** 2;
          context.globalAlpha = 0.23 + 0.55 * pull;
          context.beginPath();
          context.arc(col + dx * pull * 0.6, row + dy * pull * 0.6,
            1.1 + 1.25 * pull, 0, Math.PI * 2);
          context.fill();
        }
      }
      if (Math.hypot(targetX - x, targetY - y) > 0.2) frame = requestAnimationFrame(draw);
    }

    document.addEventListener('pointermove', event => {
      if (!motion.matches || event.pointerType === 'touch') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (canvas.hidden) {
        x = targetX;
        y = targetY;
        const scale = Math.min(devicePixelRatio, 2);
        canvas.width = canvas.height = Math.round(size * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        canvas.hidden = false;
      }
      if (!frame) frame = requestAnimationFrame(draw);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('resize', hide);
    motion.addEventListener('change', hide);
    new MutationObserver(hide).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }

  function applyTheme() {
    const theme = preference || (systemTheme.matches ? 'dark' : 'light');
    const changed = root.dataset.theme !== theme;
    root.dataset.theme = theme;
    if (themeSwitch) {
      themeSwitch.setAttribute('aria-checked', String(theme === 'dark'));
      if (changed) showBreeze();
    }
  }

  function restoreTheme() {
    try {
      const saved = localStorage.getItem(key);
      preference = saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
      // The current page can still change theme when storage is unavailable.
    }
    applyTheme();
  }

  function addFocusMusic(controls) {
    const musicKey = 'fanout-focus-music';
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'none';
    // The inline script on the 404 page uses its resolved home link.
    audio.src = new URL('fanout-focus.mp3', scriptUrl || document.getElementById('home').href);
    let resumeAt = 0;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'fanout-music-toggle';
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = '<span class="fanout-music-icon" aria-hidden="true">♪</span>Focus music';

    function updateButton() {
      button.setAttribute('aria-pressed', String(!audio.paused && !audio.error));
    }

    function play() {
      audio.currentTime = resumeAt;
      // A browser may require a fresh tap after a page navigation.
      audio.play().catch(updateButton);
    }

    function save(playing) {
      resumeAt = audio.currentTime;
      try {
        sessionStorage.setItem(musicKey, JSON.stringify({ playing, time: resumeAt }));
      } catch {
        // Playback can still be controlled on the current page.
      }
    }

    button.addEventListener('click', () => {
      if (audio.paused) {
        play();
      } else {
        audio.pause();
        save(false);
      }
    });
    audio.addEventListener('play', updateButton);
    audio.addEventListener('pause', updateButton);
    audio.addEventListener('error', () => {
      updateButton();
      button.disabled = true;
      button.lastChild.textContent = 'Music unavailable';
    });
    addEventListener('pagehide', () => {
      if (!audio.paused) {
        save(true);
        audio.pause();
      }
    });
    addEventListener('pageshow', () => {
      let saved;
      try {
        saved = JSON.parse(sessionStorage.getItem(musicKey));
      } catch {
        return;
      }
      if (!saved) return;
      resumeAt = Number.isFinite(saved.time) && saved.time >= 0 ? saved.time : 0;
      if (saved.playing) play();
    });
    controls.append(button, audio);
  }

  restoreTheme();
  systemTheme.addEventListener('change', applyTheme);
  addEventListener('pageshow', restoreTheme);
  addEventListener('storage', event => {
    if (event.key === key || event.key === null) restoreTheme();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('fanout-home')) addReadingDots();
    const jump = document.querySelector('.fanout-jump select');
    if (jump) {
      jump.addEventListener('change', () => location.assign(jump.value));
      addEventListener('pageshow', () => {
        jump.selectedIndex = Array.from(jump.options).findIndex(option => option.defaultSelected);
      });
    }
    breeze = document.createElement('div');
    breeze.className = 'fanout-breeze';
    breeze.setAttribute('aria-hidden', 'true');

    themeSwitch = document.createElement('button');
    themeSwitch.type = 'button';
    themeSwitch.className = 'fanout-theme-switch';
    themeSwitch.setAttribute('role', 'switch');
    themeSwitch.innerHTML = '<span class="fanout-theme-track" aria-hidden="true"></span>Dark mode';
    themeSwitch.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(key, preference);
      } catch {
        // Keep the selection for this page.
      }
      applyTheme();
    });

    const controls = document.createElement('div');
    controls.className = 'fanout-study-controls';
    controls.append(themeSwitch);
    addFocusMusic(controls);

    const bot = document.createElement('button');
    bot.type = 'button';
    bot.className = 'fanout-study-bot';
    bot.title = 'Read with the study bot';
    bot.setAttribute('aria-label', bot.title);
    bot.setAttribute('aria-pressed', 'false');
    bot.innerHTML = `
      <span class="fanout-bot-body" aria-hidden="true"></span>
      <span class="fanout-bot-head" aria-hidden="true"><span></span></span>
      <span class="fanout-bot-book" aria-hidden="true"></span>
    `;
    bot.addEventListener('click', () => {
      bot.setAttribute('aria-pressed', String(bot.getAttribute('aria-pressed') !== 'true'));
    });

    document.body.append(breeze, controls, bot);
    applyTheme();
    showBreeze();
  });
})();
