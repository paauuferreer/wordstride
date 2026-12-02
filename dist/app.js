'use strict';

const paths = {
  brand: '<path d="m3 7 4 11 5-9 5 9 4-11"/>',
  map: '<path d="M3 5.5 9 3l6 2.5L21 3v15.5L15 21l-6-2.5L3 21V5.5ZM9 3v15.5m6-13V21"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  bar: '<path d="M4 20h16M7 16v-4m5 4V8m5 8V4"/>',
  settings: '<path d="m10 3-.8 2.5-2 .9-2.5-.6-2 3.4 1.8 1.9v2l-1.8 1.8 2 3.4 2.5-.6 2 .9.8 2.4h4l.8-2.4 2-.9 2.5.6 2-3.4-1.8-1.8v-2l1.8-1.9-2-3.4-2.5.6-2-.9L14 3Z"/><circle cx="12" cy="12" r="3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-3-1.8-5.7-4-7-.2 2-1 3-2 3 0-3-1.2-6-4-9 .7 3.2-.1 5.2-1.5 7C5.7 11 5 13 5 15c0 4 3 7 7 7Z"/><path d="M10 19c-.8-1.7.3-3.4 2-4.5 1.6 1.4 2.6 3.1 2 4.5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  play: '<path d="m8 5 12 7-12 7V5Z"/>',
  headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2m-16 0a2 2 0 0 1 2-2h1v7H6a2 2 0 0 1-2-2v-3Zm16 0a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2v-3Z"/>',
  spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  shuffle: '<path d="M3 7c5 0 6 10 13 10h5m-4-4 4 4-4 4M3 17c2 0 3-1 4-3m5-4c1-2 3-3 5-3h4m-4-4 4 4-4 4"/>',
  eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  pencil: '<path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18m-9 0v3"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  restart: '<path d="M3 12a9 9 0 1 1 3 6.7M3 5v7h7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>'
};

const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
const tile = (name, colour = '') => '<span class="tile-icon ' + colour + '">' + icon(name) + '</span>';
const main = document.querySelector('#main');
const modal = document.querySelector('#modal');
const toast = document.querySelector('#toast');
const storageKey = 'wordstride-spelling-v1';
const profileKey = 'wordstride-profile-v1';
let profileBusy = false;
const words = course.flatMap(unit => unit.words);
const labels = { learn: 'Learn', review: 'Review', progress: 'Progress' };
const audioAvailable = typeof Audio === 'function';
const pronunciationWords = new Set([
  'necessary', 'friend', 'answer', 'business', 'privilege', 'successful',
  'foreign', 'February', 'grammar', 'pronunciation', 'hello'
]);
let activeRecording;
let session;
let previousFocus;
let toastTimer;

function blankProgress() {
  return { xp: 0, correct: 0, attempts: 0, completed: {}, review: {}, days: {}, goal: 30, voice: 'en-GB', sounds: true };
}

const melodies = {
  correct: [659, 880],
  incorrect: [294, 247],
  finish: [523, 659, 784, 1047]
};
let soundContext;

async function playEffect(name) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!progress.sounds || !Audio) return;
  try {
    soundContext ??= new Audio();
    if (soundContext.state !== 'running') await soundContext.resume();
    if (!progress.sounds) return;
    const start = soundContext.currentTime;
    melodies[name].forEach((frequency, index) => {
      const time = start + index * 0.095;
      const oscillator = soundContext.createOscillator();
      const volume = soundContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, time);
      volume.gain.exponentialRampToValueAtTime(0.12, time + 0.012);
      volume.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);
      oscillator.connect(volume);
      volume.connect(soundContext.destination);
      oscillator.onended = () => { oscillator.disconnect(); volume.disconnect(); };
      oscillator.start(time);
      oscillator.stop(time + 0.17);
    });
  } catch {
    // Audio may be unavailable even when the browser exposes AudioContext.
  }
}

function loadProgress() {
  try {
    return { ...blankProgress(), ...JSON.parse(localStorage.getItem(storageKey)) };
  } catch {
    return blankProgress();
  }
}

let progress = loadProgress();

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    notify('Progress could not be saved in this browser.');
  }
}

function dayKey(offset = 0) {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].join('-');
}

function streak() {
  let length = 0;
  const start = progress.days[dayKey()] ? 0 : -1;
  while (progress.days[dayKey(start - length)]) length++;
  return length;
}

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
}

function week() {
  return Array.from({ length: 7 }, (_, index) => {
    const offset = index - 6;
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const active = Boolean(progress.days[dayKey(offset)]);
    const day = new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date);
    return '<span class="day ' + (active ? 'on' : '') + '" aria-label="' + day + (active ? ', practised' : ', no practice') + '"><span aria-hidden="true">' + day[0] + '</span><b aria-hidden="true">' + (active ? icon('check') : '·') + '</b></span>';
  }).join('');
}

function button(label, action, style = '', iconName = '', id = '') {
  return '<button type="button" class="button ' + style + '" data-action="' + action + '" data-id="' + id + '">' + (iconName ? icon(iconName) : '') + label + '</button>';
}

function learnPage() {
  const next = course.find(unit => progress.completed[unit.id] === undefined);
  const completed = Object.keys(progress.completed).length;
  const today = progress.days[dayKey()] || 0;
  const misses = Object.keys(progress.review).length;
  const headline = next ? 'Make every<br>letter count.' : 'Keep your<br>skills sharp.';
  const heroText = next ? 'Spot the mistakes hiding in everyday English and learn how to fix them.' : 'You’ve finished the course. Try a mixed challenge or revisit a spelling pattern.';
  return `<div class="dashboard"><div class="dash-main">
    <section class="hero">
      <div class="hero-content">
        <p class="eyebrow">${icon('spark')} English spelling</p>
        <h1>${headline}</h1><p>${heroText}</p>
        ${next ? button(completed ? 'Continue learning' : 'Start learning', 'lesson', 'lime', 'play', next.id) : button('Mixed challenge', 'mixed', 'lime', 'shuffle')}
      </div>
      <div class="hero-art" aria-hidden="true"><span class="art-orbit"></span><span class="art-tile tile-a">Aa</span><span class="art-tile tile-b">${icon('check')}</span><span class="art-spark">✦</span><span class="art-dot">✧</span></div>
    </section>
    <section aria-labelledby="path-title"><div class="section-title"><h2 id="path-title">Learning path</h2><p>${completed} of ${course.length} lessons complete</p></div>
      <div class="unit-grid">${course.map(unit => {
        const done = progress.completed[unit.id] !== undefined;
        return `<button type="button" class="card unit" data-action="lesson" data-id="${unit.id}">${tile(unit.icon, unit.colour)}<span><strong>${unit.title}</strong><small>${unit.description}</small></span><span class="unit-state" ${done ? 'aria-label="Completed"' : 'aria-hidden="true"'}>${icon(done ? 'check' : 'play')}</span></button>`;
      }).join('')}</div>
    </section>
  </div><aside class="rail" aria-label="Your learning activity">
    <section class="card rail-card"><h2 class="rail-title">${tile('target')} Daily goal</h2><p class="goal-number"><strong>${today}</strong> / ${progress.goal} XP</p><progress class="meter" aria-label="Daily XP goal" max="${progress.goal}" value="${today}"></progress><p>${today >= progress.goal ? 'Goal reached for today.' : 'Finish a lesson to earn XP.'}</p></section>
    <section class="card rail-card streak-card" data-lit="${streak() > 0}"><h2 class="rail-title">${tile('flame', 'peach')} ${streak()}-day streak</h2><div class="days">${week()}</div><p>${streak() ? 'Your last seven days of practice.' : 'Practise today to start your streak.'}</p></section>
    <section class="card rail-card"><h2 class="rail-title">${tile('layers', 'teal')} Review queue</h2><p class="goal-number"><strong>${misses}</strong> ${misses === 1 ? 'word' : 'words'} to revisit</p><a class="text-link" href="#review">Open review</a></section>
  </aside></div>`;
}

function reviewPage() {
  const misses = Object.keys(progress.review).length;
  return `<header class="page-heading"><h1>Review</h1><p>Practise the words you miss most or try a fresh mix.</p></header>
    <div class="review-grid">
      <article class="card review-card">${tile('layers', 'teal')}<h2>Your mistakes</h2><p>${misses ? misses + (misses === 1 ? ' word is' : ' words are') + ' waiting in your queue. Correct them to clear them.' : 'Words you miss in a finished session will appear here.'}</p>
        ${misses ? button('Review mistakes', 'mistakes') : '<a class="button secondary" href="#learn">Choose a lesson</a>'}</article>
      <article class="card review-card">${tile('shuffle')}<h2>Mixed challenge</h2><p>Eight words from across the course, with a different mix each time.</p>${button('Start challenge', 'mixed')}</article>
      <article class="card review-card">${tile('headphones', 'blue')}<h2>Listen and spell</h2><p>${audioAvailable ? 'Listen to American English recordings and spell what you hear.' : 'Audio playback is unavailable in this browser.'}</p>${audioAvailable ? button('Start listening', 'listening') : ''}</article>
    </div>`;
}

function progressPage() {
  const accuracy = progress.attempts ? Math.round(progress.correct * 100 / progress.attempts) + '%' : '–';
  return `<header class="page-heading"><h1>Your progress</h1><p>See how your spelling changes with practice.</p></header>
    <div class="stats-grid">
      <article class="card stat">${tile('spark')}<h2>Total XP</h2><strong>${progress.xp}</strong></article>
      <article class="card stat">${tile('target', 'teal')}<h2>Accuracy</h2><strong>${accuracy}</strong></article>
      <article class="card stat streak-card" data-lit="${streak() > 0}">${tile('flame', 'peach')}<h2>Day streak</h2><strong>${streak()}</strong></article>
    </div>
    <section class="card results"><h2>Best lesson scores</h2><ul>${course.map(unit => {
      const score = progress.completed[unit.id];
      return '<li><strong>' + unit.title + '</strong><small>' + (score === undefined ? 'Ready to start' : score + ' / ' + unit.words.length) + '</small></li>';
    }).join('')}</ul></section>`;
}

let reactView;
window.registerWordstrideView = view => {
  reactView = view;
  render();
};

function render() {
  const requested = location.hash.slice(1);
  const page = Object.hasOwn(labels, requested) ? requested : 'learn';
  document.querySelector('#breadcrumb-current').textContent = labels[page];
  document.querySelector('#top-days').textContent = streak();
  const notice = document.querySelector('#review-count');
  notice.textContent = Object.keys(progress.review).length;
  notice.hidden = notice.textContent === '0';
  document.querySelectorAll('[data-page]').forEach(link => {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (reactView) {
    reactView({ page, progress: { ...progress }, units: course, icon, week: week(),
      today: progress.days[dayKey()] || 0, streak: streak(),
      misses: Object.keys(progress.review).length, audioAvailable });
  } else {
    main.innerHTML = { learn: learnPage, review: reviewPage, progress: progressPage }[page]();
  }
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function start(mode, id, listeningWords = []) {
  const unit = course.find(item => item.id === id);
  const setup = {
    lesson: () => ({ title: unit.title, list: shuffle(unit.words) }),
    mixed: () => ({ title: 'Mixed challenge', list: shuffle(words).slice(0, 8) }),
    listening: () => ({ title: 'Listen and spell', list: listeningWords }),
    mistakes: () => ({
      title: 'Your mistakes',
      list: words.filter(word => progress.review[word.id])
        .sort((a, b) => progress.review[b.id] - progress.review[a.id]).slice(0, 8)
    })
  }[mode]();
  if (!setup.list.length) { closeModal(); return; }
  const questions = setup.list.map((word, index) => {
    const format = mode === 'listening' ? 'audio' : ['spot', 'type', 'pick', 'spot'][index % 4];
    const shown = format === 'spot' && index % 4 === 3 ? word.correct : word.error;
    const options = format === 'spot' ? ['Correct', 'Incorrect'] : shuffle([word.correct, word.error]);
    const answer = format === 'spot' ? (shown === word.correct ? 'Correct' : 'Incorrect') : word.correct;
    return { word, format, shown, options, answer };
  });
  session = { mode, id, title: setup.title, questions, index: 0, results: [], answer: '' };
  showExercise(true);
}

let pendingResult;

function setModal(body, fullScreen = false) {
  modal.classList.toggle('streak-overlay', fullScreen);
  modal.innerHTML = '<div class="modal-inner">' + body + '</div>';
  if (!modal.open) {
    previousFocus = document.activeElement;
    modal.showModal();
  }
}

function closeModal() {
  if (modal.open) modal.close();
}

const closeButton = '<button type="button" class="icon-button" data-action="close" aria-label="Close">' + icon('close') + '</button>';
const restartButton = '<button type="button" class="text-link" data-action="restart">' + icon('restart') + ' Restart</button>';

function showExercise(focus = false) {
  const question = session.questions[session.index];
  const { word, format, shown, options, answer } = question;
  const outcome = session.results[session.index];
  const answered = Boolean(outcome);
  const title = { spot: 'Is this word spelled correctly?', type: 'Fix the spelling', pick: 'Pick the correct spelling', audio: 'Type the word you hear' }[format];
  const help = {
    spot: 'Some words are already right. Look closely before you decide.',
    type: 'Rewrite the whole word with the letters in the right places.',
    pick: 'Choose the version you would use in your own writing.',
    audio: 'You can replay the word as many times as you need.'
  }[format];
  const input = format === 'type' || format === 'audio';
  const visual = format === 'audio'
    ? button('Play word', 'audio', 'secondary', 'headphones')
    : format === 'pick' ? '' : '<div class="word-display">' + shown + '</div>';
  const controls = input
    ? '<label for="answer-input">Your spelling</label><input id="answer-input" class="answer-input" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false"' + (answered ? ' disabled' : '') + '>'
    : '<div class="answer-grid">' + options.map(option => {
      let style = '';
      if (answered && option === answer) style = 'correct';
      else if (answered && option === session.answer) style = 'wrong';
      return '<button type="button" class="answer ' + style + '" data-action="choose" data-id="' + option + '" aria-pressed="' + (option === session.answer) + '"' + (answered ? ' disabled' : '') + '>' + option + '</button>';
    }).join('') + '</div>';
  const feedback = answered ? '<div role="status" class="feedback ' + (outcome.correct ? '' : 'wrong') + '"><strong>' + (outcome.correct ? 'That’s right!' : 'Keep practising.') + ' Correct spelling: ' + word.correct + '.</strong><p>' + word.tip + '</p></div>' : '';
  setModal(`<div class="lesson-header">${closeButton}<progress class="meter" max="${session.questions.length}" value="${session.index + Number(answered)}" aria-label="Exercise progress"></progress>
    <small>${session.index + 1} / ${session.questions.length}</small></div>
    <div class="exercise"><h2 id="modal-title" tabindex="-1">${title}</h2><p>${help}</p>${visual}</div>
    <form id="exercise-form">${controls}${feedback}<div class="modal-actions">${restartButton}<button type="submit" class="button"${!answered && !session.answer.trim() ? ' disabled' : ''}>${answered ? (session.index + 1 === session.questions.length ? 'See results' : 'Continue') : 'Check answer'}</button></div></form>`);
  if (input) document.querySelector('#answer-input').value = session.answer;
  if (focus) document.querySelector(answered ? '[type="submit"]' : '#modal-title').focus();
}

function submitExercise() {
  activeRecording?.pause();
  if (session.results[session.index]) {
    if (session.index === session.questions.length - 1) { complete(); return; }
    session.index++;
    session.answer = '';
    showExercise(true);
    return;
  }
  if (!session.answer.trim()) return;
  const question = session.questions[session.index];
  const correct = session.answer.trim().toLowerCase() === question.answer.toLowerCase();
  session.results.push({ word: question.word, correct });
  playEffect(correct ? 'correct' : 'incorrect');
  showExercise(true);
}

function complete() {
  const total = session.questions.length;
  const correct = session.results.filter(result => result.correct).length;
  const xp = 5 + correct * 5;
  playEffect('finish');
  progress.xp += xp;
  progress.attempts += total;
  progress.correct += correct;
  const today = dayKey();
  const firstPractice = !progress.days[today];
  progress.days[today] = (progress.days[today] || 0) + xp;
  if (session.mode === 'lesson') progress.completed[session.id] = Math.max(correct, progress.completed[session.id] ?? 0);
  session.results.forEach(result => {
    const id = result.word.id;
    if (!result.correct) progress.review[id] = (progress.review[id] || 0) + 1;
    else if (session.mode === 'mistakes') delete progress.review[id];
  });
  saveProgress();
  render();
  if (firstPractice) {
    pendingResult = () => showResult(correct, total, xp);
    showStreakCelebration(streak());
    return;
  }
  showResult(correct, total, xp);
}

function showStreakCelebration(days) {
  const label = days === 1 ? '1 day' : days + ' days';
  const sparks = Array.from({ length: 10 }, () => '<i></i>').join('');
  setModal(`<div class="streak-celebration">
    <div class="celebration-flame" aria-hidden="true">${sparks}${icon('flame')}</div>
    <h2 id="modal-title" tabindex="-1">${label} in a row</h2>
    <p>${days === 1 ? 'Your streak starts today.' : 'Today’s practice extended your streak.'}</p>
    <div class="days celebration-days" aria-label="Practice over the last seven days">${week()}</div>
    ${button('See results', 'streak-results', 'lime')}
  </div>`, true);
  modal.querySelector('#modal-title').focus();
}

function revealStreakResult() {
  const result = pendingResult;
  pendingResult = undefined;
  result?.();
}

function showResult(correct, total, xp) {
  setModal(`<div class="modal-head"><span></span>${closeButton}</div><div class="summary">${tile('star', 'peach')}
    <h2 id="modal-title" tabindex="-1">${correct === total ? 'Perfect round!' : 'Practice complete'}</h2>
    <div class="score">${correct} / ${total}</div><p>${session.title} · +${xp} XP</p>
    <p>${correct === total ? 'Every answer was correct.' : 'Your missed words are ready to review.'}</p></div>
    <div class="modal-actions">${button('Play again', 'restart', 'secondary', 'restart')}${button('Done', 'close')}</div>`);
  document.querySelector('#modal-title').focus();
}

function settings() {
  setModal(`<div class="modal-head"><h2 id="modal-title">Settings</h2>${closeButton}</div>
    <div class="settings-row"><label for="sounds">Sound effects</label><input id="sounds" type="checkbox" ${progress.sounds ? 'checked' : ''}></div>
    <div class="settings-row"><label for="goal">Daily XP goal</label><select id="goal">
    ${[20, 30, 50, 80].map(xp => '<option value="' + xp + '"' + (progress.goal === xp ? ' selected' : '') + '>' + xp + ' XP</option>').join('')}</select></div>
    ${audioAvailable ? button('Preview recording', 'preview-voice', 'secondary', 'headphones') + '<p>Pronunciation audio from Wikimedia Commons. <a href="#audio-credits" data-action="audio-credits">Recording credits</a>.</p>' : ''}
    <p>Your progress is saved in this browser.</p>
    ${location.protocol === 'file:' ? '' : '<div id="profile-settings"></div>'}
    <div class="modal-actions end">${button('Done', 'close')}</div>`);
  const section = document.querySelector('#profile-settings');
  if (!section) return;
  section.textContent = 'Checking online progress…';
  profileRequest('GET').then(result => {
    if (!section.isConnected) return;
    if (!result.available) throw new Error();
    const profile = readProfile();
    section.innerHTML = `<hr><h3>Progress profile</h3>
      <p>Save a copy online and use its private code to open it on another device.</p>
      ${profile ? '<label for="profile-code">Your private code</label><input id="profile-code" class="answer-input" readonly>' : button('Create profile and save', 'profile-create', 'secondary')}
      ${profile ? button('Save progress online', 'profile-save', 'secondary') + ' ' + button('Load latest saved progress', 'profile-load', 'secondary') : ''}
      <label for="restore-code">Open a different profile</label>
      <input id="restore-code" class="answer-input" maxlength="24" autocomplete="off" spellcheck="false">
      <p>Opening a profile replaces this browser’s current progress.</p>
      ${button('Open profile', 'profile-restore', 'secondary')}
      <p role="status" id="profile-status"></p>`;
    if (profile) section.querySelector('#profile-code').value = profile.code;
  }).catch(() => { if (section.isConnected) section.textContent = 'Online progress is unavailable on this site.'; });
}

function recordingFor(word) {
  return window.wordstrideRecordings?.[word] || './audio/En-us-' + word + '.ogg';
}

function startListening() {
  const available = words.filter(word => pronunciationWords.has(word.correct));
  const selected = shuffle(available).slice(0, 6).map(word => ({
    ...word, recording: recordingFor(word.correct)
  }));
  start('listening', undefined, selected);
}

function showAudioCredits() {
  const links = [...pronunciationWords].map(word =>
    '<li><a href="https://commons.wikimedia.org/wiki/File:En-us-' + word +
    '.ogg" target="_blank" rel="noopener noreferrer">' + word + '</a></li>'
  ).join('');
  setModal('<div class="modal-head"><h2 id="modal-title">Recording credits</h2>' + closeButton +
    '</div><p>Each Wikimedia Commons file page lists the speaker and licence. The recordings play as published.</p><ul>' + links + '</ul>');
}

function playRecording(url) {
  activeRecording?.pause();
  activeRecording = new Audio(url);
  activeRecording.play().catch(error => {
    if (error.name !== 'AbortError') notify('The recording could not be played. Try again.');
  });
}

function readProfile() {
  try { return JSON.parse(localStorage.getItem(profileKey)); }
  catch { return null; }
}

async function profileRequest(method, code, body) {
  const headers = { Accept: 'application/json' };
  if (code) headers.Authorization = 'Bearer ' + code;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch('/api/progress', { method, headers, body: body && JSON.stringify(body), cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Could not reach online progress.');
  return result;
}

async function manageProfile(action) {
  const status = document.querySelector('#profile-status');
  if (!status || profileBusy) return;
  profileBusy = true;
  const current = readProfile();
  status.textContent = 'Working…';
  try {
    if (action === 'profile-create') {
      const profile = await profileRequest('POST', null, { progress });
      localStorage.setItem(profileKey, JSON.stringify(profile));
      if (status.isConnected) settings();
      return;
    }
    if (action === 'profile-save') {
      const result = await profileRequest('PUT', current.code, { progress, revision: current.revision });
      localStorage.setItem(profileKey, JSON.stringify({ code: current.code, revision: result.revision }));
      status.textContent = 'Progress saved online.';
      return;
    }
    const code = action === 'profile-load' ? current.code : document.querySelector('#restore-code').value.trim();
    if (!/^[A-Za-z0-9_-]{24}$/.test(code)) throw new Error('Enter the 24-character profile code.');
    const result = await profileRequest('GET', code);
    if (!status.isConnected) return;
    localStorage.setItem(profileKey, JSON.stringify({ code, revision: result.revision }));
    progress = result.progress;
    saveProgress();
    render();
    settings();
    notify('Online progress loaded.');
  } catch (error) {
    status.textContent = error.message;
  } finally {
    profileBusy = false;
  }
}

document.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });
window.addEventListener('hashchange', render);
modal.addEventListener('close', () => {
  activeRecording?.pause();
  pendingResult = undefined;
  modal.classList.remove('streak-overlay');
  session = undefined;
  if (previousFocus?.isConnected) previousFocus.focus();
  else document.querySelector('[aria-current="page"]').focus();
});

modal.addEventListener('cancel', event => {
  if (!pendingResult) return;
  event.preventDefault();
  revealStreakResult();
});

modal.addEventListener('submit', event => {
  event.preventDefault();
  submitExercise();
});

modal.addEventListener('input', event => {
  if (event.target.id !== 'answer-input') return;
  session.answer = event.target.value;
  modal.querySelector('[type="submit"]').disabled = !session.answer.trim();
});

modal.addEventListener('change', event => {
  if (event.target.id === 'goal') progress.goal = Number(event.target.value);
  if (event.target.id === 'sounds') {
    progress.sounds = event.target.checked;
    if (progress.sounds) playEffect('correct');
  }
  saveProgress();
  render();
});

document.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action, id } = control.dataset;
  switch (action) {
    case 'lesson': case 'mixed': case 'mistakes':
      start(action, id);
      break;
    case 'listening':
      startListening();
      break;
    case 'close':
      closeModal();
      break;
    case 'streak-results':
      revealStreakResult();
      break;
    case 'restart':
      // Reuse the exact round so learners can compare attempts.
      session = { ...session, index: 0, results: [], answer: '' };
      showExercise(true);
      break;
    case 'choose': {
      session.answer = id;
      modal.querySelectorAll('.answer').forEach(answer => answer.setAttribute('aria-pressed', String(answer === control)));
      modal.querySelector('[type="submit"]').disabled = false;
      break;
    }
    case 'audio':
      playRecording(session.questions[session.index].word.recording);
      break;
    case 'preview-voice':
      playRecording(recordingFor('hello'));
      break;
    case 'audio-credits':
      event.preventDefault();
      showAudioCredits();
      break;
    case 'settings':
      settings();
      break;
    case 'profile-create': case 'profile-save': case 'profile-load': case 'profile-restore':
      manageProfile(action);
      break;
  }
});

render();
