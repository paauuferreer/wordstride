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
const words = course.flatMap(unit => unit.words);
const labels = { learn: 'Learn', review: 'Review', progress: 'Progress' };
const audioAvailable = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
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

