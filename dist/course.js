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
  ['vowels', 'Vowel switch', 'shuffle', 'teal', 'Put tricky vowel pairs in the right order.', [
    ['receive', 'recieve', 'After c, write e then i in receive.'],
    ['believe', 'beleive', 'Believe has ie in the middle, like belief.'],
    ['friend', 'freind', 'Write i before e in friend.'],
    ['weird', 'wierd', 'Weird begins with wei, like weigh.'],
    ['their', 'thier', 'Their has ei, even without a preceding c.'],
    ['piece', 'peice', 'Piece starts with pie. Think of a piece of pie.'],
    ['foreign', 'foriegn', 'Write e before i after for.'],
    ['ceiling', 'cieling', 'Ceiling begins with cei, like receive.']
  ]],
  ['silent', 'Hidden letters', 'eye', 'peach', 'Catch letters you can see but barely hear.', [
    ['Wednesday', 'Wensday', 'Break the word into Wed + nes + day.'],
    ['February', 'Febuary', 'Write the first r even when you barely hear it.'],
    ['answer', 'anser', 'Remember the silent w.'],
    ['subtle', 'suttle', 'Subtle includes a silent b.'],
    ['debt', 'det', 'Debt has a silent b before the t.'],
    ['autumn', 'autum', 'Keep the final n. You can hear it in autumnal.'],
    ['doubt', 'dowt', 'Doubt keeps a silent b before the t.'],
    ['knowledge', 'nowledge', 'Start with know, including the silent k.']
  ]],
  ['endings', 'The final letters', 'pencil', 'blue', 'Practise common suffixes and word endings.', [
    ['definitely', 'definately', 'Start with definite and add -ly.'],
    ['happily', 'happyly', 'Change the y in happy to i before adding -ly.'],
    ['beginning', 'begining', 'Double the final n in begin before adding -ing.'],
    ['argument', 'arguement', 'Drop the final e from argue before adding -ment.'],
    ['truly', 'truely', 'Drop the e from true before adding -ly.'],
    ['business', 'bussiness', 'Use one s before i and two at the end.'],
    ['decision', 'decission', 'The ending is -sion, with one s.'],
    ['successful', 'succesful', 'Keep both s’s from success and add -ful, with one l.']
  ]],
  ['everyday', 'Everyday essentials', 'star', 'violet', 'Edit the words that turn up in everyday writing.', [
    ['because', 'becuase', 'Break it into be + cause to remember the order of a and u.'],
    ['different', 'diffrent', 'Write all three parts: dif + fer + ent.'],
    ['environment', 'enviroment', 'The last n in environ stays before -ment.'],
    ['separate', 'seperate', 'The middle of separate is par. Think of splitting something into parts.'],
    ['government', 'goverment', 'Start with govern, then add -ment.'],
    ['calendar', 'calender', 'A calendar for dates ends in -ar.'],
    ['grammar', 'grammer', 'Grammar ends in -ar and has a double m.'],
    ['restaurant', 'restaraunt', 'The u comes just after the first a.']
  ]],
  ['editing', 'Proofreading desk', 'brief', 'teal', 'Give work and school writing a final polish.', [
    ['maintenance', 'maintainance', 'The noun starts with mainten, even though the verb is maintain.'],
    ['pronunciation', 'pronounciation', 'Pronunciation uses -nun-, while pronounce uses -noun-.'],
    ['questionnaire', 'questionaire', 'Combine question and -naire, giving the word two n’s.'],
    ['privilege', 'privelege', 'The first two vowel letters are both i.'],
    ['conscience', 'concience', 'Conscience contains the whole word science.'],
    ['convenient', 'convienient', 'Start with conven-, as in convention.'],
    ['guarantee', 'garantee', 'Begin with gua and end with tee.'],
    ['rhythm', 'rythm', 'Write an h after the r and another after the t.']
  ]]
];

const course = syllabus.map(([id, title, icon, colour, description, entries]) => ({
  id, title, icon, colour, description,
  words: entries.map(([correct, error, tip], index) => ({ id: id + '-' + index, correct, error, tip }))
}));
