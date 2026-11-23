// Correct word, common error, and a short spelling cue.
const syllabus = [
  ['doubles', 'Double trouble', 'layers', 'violet', 'Spot the consonants that need a twin.', [
    ['accommodation', 'accomodation', 'There are two c’s and two m’s.'],
    ['necessary', 'neccessary', 'One c and two s’s. Think of one collar and two sleeves.'],
    ['occasion', 'ocassion', 'Double the c, then use a single s.'],
    ['embarrass', 'embarass', 'Double both the r and the s.'],
    ['committee', 'commitee', 'Double the m, the t and the e.'],
    ['professional', 'proffesional', 'One f is enough. Double the s instead.'],
    ['recommend', 'reccommend', 'Use one c and two m’s.'],
    ['tomorrow', 'tommorow', 'Tomorrow doubles the r. The m appears once.']
  ]],
];

const course = syllabus.map(([id, title, icon, colour, description, entries]) => ({
  id, title, icon, colour, description,
  words: entries.map(([correct, error, tip], index) => ({ id: id + '-' + index, correct, error, tip }))
}));
