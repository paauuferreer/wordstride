# Wordstride

Wordstride helps learners spot and correct common English spelling errors. It uses
British English spelling and uses American English pronunciation recordings
from Wikimedia Commons. The standalone classroom file embeds the recordings
for offline dictation. Each file and its licence are linked in Settings.

## Run locally

Open `dist/index.html` in a modern browser, or serve the project with Python:

```sh
python -m http.server 8765 --directory dist
```

Then open http://localhost:8765.

## How it works

- **Learn** offers six lessons on common spelling patterns. Learners identify
  correct and incorrect forms, rewrite misspelled words and choose between options.
- **Review** offers a mixed challenge, dictation and a queue based on mistakes.
- **Progress** shows accuracy, XP, streaks and the best score for each lesson.
- **Restart** resets the current round without losing earlier results.

Progress is saved in browser storage when the learner finishes a round. A correct
answer in the mistakes queue clears that word.
The standalone app has no package installation step or back-end dependency.

The dashboard uses React 19 and React Three Fiber when the browser can load
their modules from esm.sh. WebGL is only used for the illustration. The
dashboard and exercises still work offline via the built-in HTML and CSS
fallback, including the bundled dictation recordings. Run
`node build-standalone.mjs` after editing files in `dist` to refresh the single
classroom file.

## Database-backed progress

Run `node server.mjs` from the project directory with Node.js 24 and open
http://localhost:8080. The server stores private progress profiles in SQLite.
Set `WORDSTRIDE_DB` to a persistent file path and `PORT` to override the port.
Use HTTPS in production.

In **Settings → Progress profile**, create a profile to save the current
progress and receive a private code. Use **Save progress online** after practice
and **Open profile** on another device. Opening a profile replaces the browser's
local progress. The server stores spelling results and settings without asking
for a name or email. Keep the code private and save it somewhere safe.

## Source

| File | Purpose |
| --- | --- |
| `dist/index.html` | Page structure and navigation |
| `dist/style.css` | Layout, responsive styles and visual states |
| `dist/course.js` | Lesson data, sample misspellings and memory cues |
| `dist/app.js` | Exercises, feedback, scoring, review and storage |
