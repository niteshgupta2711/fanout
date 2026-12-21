{
// All leadership workbooks deliberately share one dated practice record.
const dailyKey = 'fanout-leadership-daily-v1';
const lessons = COURSE[0].lessons.filter(lesson => !lesson.practice);
const tasks = [
  ['study', 'Read the passage', 'Read the source pages or chapter notes, then recall the case in your own words.'],
  ['observe', 'Get on the balcony', 'Observe one exchange, including your own part in it. What did you actually see or hear?'],
  ['try', 'Return to the conversation', 'Use the selected question to guide what you ask, say or do. Notice how others respond.'],
  ['reflect', 'Reassess', 'What changed your interpretation? What remains for the people involved to work through?'],
];
let records = {};
let available = true;

function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-');
}

function loadDays() {
  try {
    const saved = JSON.parse(localStorage.getItem(dailyKey) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) records = saved;
  } catch {
    available = false;
  }
}

function focusFor(lesson) {
  return { title: lesson.title, chapter: META.title, key: lesson.key, pages: lesson.pages, prompt: lesson.prompt };
}

function saveDay(changes) {
  const date = dateKey(new Date());
  if (available) loadDays();
  records[date] = { ...records[date], ...changes };
  try {
    localStorage.setItem(dailyKey, JSON.stringify(records));
  } catch {
    available = false;
  }
}

function showWeek(section, now) {
  const week = section.querySelector('.practice-week');
  week.replaceChildren();
  let total = 0;
  const history = section.querySelector('.practice-history');
  history.querySelectorAll('p').forEach(entry => entry.remove());
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(now);
    date.setDate(date.getDate() - offset);
    const record = records[dateKey(date)] || {};
    const count = tasks.filter(([id]) => record[id]).length;
    if (count === tasks.length) total++;
    if (offset && record.focus && count) {
      const entry = document.createElement('p');
      const label = document.createElement('strong');
      label.textContent = date.toLocaleDateString(undefined, { weekday: 'long' }) + ' · ' + record.focus.title;
      entry.append(label, document.createElement('br'), record.focus.prompt);
      history.append(entry);
    }
    const cell = document.createElement('li');
    cell.textContent = date.toLocaleDateString(undefined, { weekday: 'short' });
    const progress = document.createElement('progress');
    progress.max = tasks.length;
    progress.value = count;
    progress.setAttribute('aria-label', date.toLocaleDateString() + ' · ' + count + ' of ' + tasks.length);
    cell.append(progress);
    week.append(cell);
  }
  history.hidden = !history.querySelector('p');
  section.querySelector('[role="status"]').textContent = available
    ? total + ' of the last 7 days complete. Saved in this browser.'
    : 'Browser storage unavailable. Changes are temporary.';
}

function mountPracticeDay() {
  const main = document.getElementById('main');
  const lesson = lessons.find(item => '#' + item.key === location.hash.replace(/-check$/, ''));
  if (lesson) {
    const block = main.querySelector('.rule');
    if (!block || block.querySelector('.choose-practice')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ghost choose-practice';
    button.textContent = 'Use this for today’s practice';
    button.onclick = () => {
      saveDay({ focus: focusFor(lesson) });
      location.hash = 'daily';
    };
    block.append(button);
    return;
  }
  const daily = location.hash === '#daily';
  if (!daily) return;
  const hero = main.querySelector('.hero');
  if (!hero) return;
  if (available) loadDays();
  const now = new Date();
  const date = dateKey(now);
  const record = records[date] || {};
  const index = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % lessons.length;
  const focus = record.focus || focusFor(lessons[index]);
  const section = document.createElement('section');
  section.id = 'daily-practice';
  if (daily) hero.hidden = true;
  section.dataset.date = date;
  section.setAttribute('aria-labelledby', 'daily-heading');
  section.innerHTML = `
    <h2 id="daily-heading">Today’s practice</h2>
    <time></time>
    <div class="daily-focus"><strong></strong><p></p><a></a></div>
    <div class="daily-tasks">
      ${tasks.map(([id, label, instruction]) => `
        <label><input type="checkbox" name="${id}">
        <span><b>${label}</b><br>${instruction}</span></label>
      `).join('')}
    </div>
    <p class="daily-renewal"><b>At the end of the day</b> · Protect a place or practice where you can step away from your role and recover your sense of purpose.</p>
    <h3>Past seven days</h3>
    <ol class="practice-week"></ol><p class="fmt" role="status"></p>
    <details class="practice-history"><summary>Revisit earlier questions</summary></details>
    <p class="fmt">Practice prompts apply the chapter to your experience. For observation and reassessment, see PDF pages 80–83 and 168. For daily sanctuary, see pages 233–235.</p>
    <p><a href="#review">Review this workbook</a> · <a href="#home">Chapter notes</a></p>`;
  const time = section.querySelector('time');
  time.dateTime = date;
  time.textContent = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  section.querySelector('strong').textContent = focus.title;
  section.querySelector('.daily-focus p').textContent = focus.prompt;
  const jump = section.querySelector('.daily-focus a');
  jump.textContent = focus.chapter + ' · PDF ' + focus.pages;
  if (window.bookReader && typeof focus.pages === 'string' && /\d/.test(focus.pages)) {
    jump.insertAdjacentHTML('afterend', window.bookReader.links(focus.pages));
  }
  if (focus.chapter === META.title && lessons.some(item => item.key === focus.key)) {
    jump.href = '#' + focus.key;
  } else {
    // Use only a destination supplied by the generated site navigation.
    const chapters = document.querySelector('.fanout-jump select');
    const option = chapters && Array.from(chapters.options).find(item => item.text === focus.chapter);
    if (option && /^c1-l[1-8]$/.test(focus.key)) jump.href = option.value + '#' + focus.key;
  }
  for (const input of section.querySelectorAll('input')) input.checked = Boolean(record[input.name]);
  section.onchange = event => {
    const input = event.target;
    if (date !== dateKey(new Date())) return mountPracticeDay();
    saveDay({ [input.name]: input.checked, focus });
    showWeek(section, now);
  };
  showWeek(section, now);
  const previous = main.querySelector('#daily-practice');
  if (previous) previous.replaceWith(section);
  else hero.after(section);
  if (daily) {
    document.title = 'Daily practice · ' + META.title;
  }
}

mountPracticeDay();
window.addEventListener('hashchange', mountPracticeDay);
window.addEventListener("workbookreset", mountPracticeDay);
window.addEventListener('storage', event => {
  if (event.key === dailyKey || event.key === null) mountPracticeDay();
});
function refreshDate() {
  const current = document.getElementById('daily-practice');
  if (current && current.dataset.date !== dateKey(new Date())) mountPracticeDay();
}
window.addEventListener('focus', refreshDate);
document.addEventListener('visibilitychange', refreshDate);
}
