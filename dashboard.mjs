import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';

const h = React.createElement;
const SpellingScene = lazy(() => import('./scene.mjs').then(
  module => ({ default: module.SpellingScene }),
  () => ({ default: () => null })
));

function Icon({ name, view }) {
  return h('span', { className: 'ui-icon', 'aria-hidden': true, dangerouslySetInnerHTML: { __html: view.icon(name) } });
}

function Tile({ name, colour = '', view }) {
  return h('span', { className: 'tile-icon ' + colour }, h(Icon, { name, view }));
}

function Action({ label, action, id, variant = '', symbol, view }) {
  return h('button', { type: 'button', className: 'button ' + variant, 'data-action': action, 'data-id': id },
    symbol && h(Icon, { name: symbol, view }), label);
}

function LetterArt({ view }) {
  return h('div', { className: 'visual-field', 'aria-hidden': true },
    h('div', { className: 'hero-art' },
      h('span', { className: 'art-orbit' }),
      h('span', { className: 'art-tile tile-a' }, 'A'),
      h('span', { className: 'art-tile tile-b' }, h(Icon, { name: 'check', view }))),
    h('div', { className: 'hero-canvas' }, h(Suspense, { fallback: null }, h(SpellingScene))));
}

function Activity({ view }) {
  const { progress, today, streak, misses } = view;
  return h('aside', { className: 'rail', 'aria-label': 'Your learning activity' },
    h('section', { className: 'card rail-card' },
      h('h2', { className: 'rail-title' }, h(Tile, { name: 'target', colour: 'teal', view }), 'Daily goal'),
      h('p', { className: 'goal-number' }, h('strong', null, today), ' / ', progress.goal, ' XP'),
      h('progress', { className: 'meter', 'aria-label': 'Daily XP goal', max: progress.goal, value: today }),
      h('p', null, today >= progress.goal ? 'Goal reached for today.' : 'Finish a lesson to earn XP.')),
    h('section', { className: 'card rail-card streak-card', 'data-lit': streak > 0 },
      h('h2', { className: 'rail-title' }, h(Tile, { key: streak, name: 'flame', colour: 'peach', view }), streak + '-day streak'),
      h('div', { className: 'days', dangerouslySetInnerHTML: { __html: view.week } }),
      h('p', null, streak ? 'Your last seven days of practice.' : 'Practise today to start your streak.')),
    h('section', { className: 'card rail-card' },
      h('h2', { className: 'rail-title' }, h(Tile, { name: 'layers', view }), 'Review queue'),
      h('p', { className: 'goal-number' }, h('strong', null, misses), misses === 1 ? ' word to revisit' : ' words to revisit'),
      h('a', { className: 'text-link', href: '#review' }, 'Open review')));
}

function Learn({ view }) {
  const { units, progress } = view;
  const next = units.find(unit => progress.completed[unit.id] === undefined);
  const completed = units.filter(unit => progress.completed[unit.id] !== undefined).length;
  return h('div', { className: 'dashboard' },
    h('div', { className: 'dash-main' },
      h('section', { className: 'hero' },
        h('div', { className: 'hero-content' },
          h('h1', null, next ? 'Make every letter count.' : 'Keep your spelling sharp.'),
          h('p', null, next ? 'Spot the mistakes hiding in everyday English and learn how to fix them.' :
            'You’ve finished the course. Try a mixed challenge or revisit a spelling pattern.'),
          h(Action, { view, variant: 'lime', label: next ? (completed ? 'Continue learning' : 'Start learning') :
            'Mixed challenge', action: next ? 'lesson' : 'mixed', id: next?.id, symbol: next ? 'play' : 'shuffle' })),
        h(LetterArt, { view })),
      h('section', { 'aria-labelledby': 'path-title' },
        h('div', { className: 'section-title' }, h('h2', { id: 'path-title' }, 'Learning path'),
          h('p', null, completed, ' of ', units.length, ' complete')),
        h('div', { className: 'unit-grid' }, units.map(unit => {
          const done = progress.completed[unit.id] !== undefined;
          return h('button', { key: unit.id, type: 'button', className: 'card unit',
            'data-action': 'lesson', 'data-id': unit.id },
          h(Tile, { name: unit.icon, colour: unit.colour, view }),
          h('span', null, h('strong', null, unit.title), h('small', null, unit.description)),
          h('span', { className: 'unit-state', 'aria-label': done ? 'Completed' : undefined },
            h(Icon, { name: done ? 'check' : 'play', view })));
        })))),
    h(Activity, { view }));
}

function heading(title, description) {
  return h('header', { className: 'page-heading' }, h('h1', null, title), h('p', null, description));
}

function Review({ view }) {
  const cards = [
    { title: 'Your mistakes', icon: 'layers', colour: 'teal',
      description: view.misses ? 'Practise the words waiting in your review queue.' : 'Words you miss in a finished session will appear here.',
      control: view.misses ? h(Action, { label: 'Review mistakes', action: 'mistakes', view }) :
        h('a', { className: 'button secondary', href: '#learn' }, 'Choose a lesson') },
    { title: 'Mixed challenge', icon: 'shuffle',
      description: 'Eight words from across the course, with a different mix each time.',
      control: h(Action, { label: 'Start challenge', action: 'mixed', view }) },
    { title: 'Listen and spell', icon: 'headphones', colour: 'blue',
      description: view.audioAvailable ? 'Listen to American English recordings and spell what you hear.' :
        'Audio playback is unavailable in this browser.',
      control: view.audioAvailable && h(Action, { label: 'Start listening', action: 'listening', view }) }
  ];
  return h(React.Fragment, null, heading('Review', 'Practise the words you miss most or try a fresh mix.'),
    h('div', { className: 'review-grid' }, cards.map(card =>
      h('article', { key: card.title, className: 'card review-card' },
        h(Tile, { name: card.icon, colour: card.colour, view }), h('h2', null, card.title),
        h('p', null, card.description), card.control))));
}

function Progress({ view }) {
  const { progress } = view;
  const stats = [
    ['Total XP', progress.xp, 'spark', ''],
    ['Accuracy', progress.attempts ? Math.round(progress.correct * 100 / progress.attempts) + '%' : '–', 'target', 'teal'],
    ['Day streak', view.streak, 'flame', 'peach']
  ];
  return h(React.Fragment, null, heading('Your progress', 'Track your best scores, accuracy and daily practice.'),
    h('div', { className: 'stats-grid' }, stats.map(([title, value, name, colour]) =>
      h('article', { key: title, className: 'card stat' + (name === 'flame' ? ' streak-card' : ''),
        'data-lit': name === 'flame' ? value > 0 : undefined },
        h(Tile, { key: name === 'flame' ? value : name, name, colour, view }),
        h('h2', null, title), h('strong', null, value)))),
    h('section', { className: 'card results' }, h('h2', null, 'Best lesson scores'),
      h('ul', null, view.units.map(unit => {
        const score = progress.completed[unit.id];
        return h('li', { key: unit.id }, h('strong', null, unit.title),
          h('small', null, score === undefined ? 'Ready to start' : score + ' / ' + unit.words.length));
      }))));
}

const pages = { learn: Learn, review: Review, progress: Progress };
const main = document.querySelector('#main');
let root;
window.registerWordstrideView?.(view => {
  root ??= createRoot(main);
  root.render(h(pages[view.page], { view }));
});
