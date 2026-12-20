(() => {
  const key = 'fanout-reading-theme';
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const scriptUrl = document.currentScript.src;
  let preference;
  let themeSwitch;
  let breeze;

  function showBreeze() {
    breeze.replaceChildren(...Array.from({ length: 4 }, () => document.createElement('span')));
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
