import { readdir, readFile, writeFile } from 'node:fs/promises';

const dist = new URL('./dist/', import.meta.url);
const read = file => readFile(new URL(file, dist), 'utf8');
const [page, css, course, app, dashboard, scene, audioFiles] = await Promise.all([
  read('index.html'), read('style.css'), read('course.js'), read('app.js'),
  read('dashboard.mjs'), read('scene.mjs'), readdir(new URL('audio/', dist))
]);
const recordings = Object.fromEntries(await Promise.all(audioFiles
  .filter(file => /^En-us-[A-Za-z]+\.ogg$/.test(file))
  .map(async file => {
    const bytes = await readFile(new URL('audio/' + file, dist));
    return [file.slice(6, -4), 'data:audio/ogg;base64,' + bytes.toString('base64')];
  })));
const sceneUrl = 'data:text/javascript;base64,' + Buffer.from(scene).toString('base64');
const html = page
  .replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '</style>')
  .replace(/  <script defer src="(?:course|app)\.js"><\/script>\r?\n/g, '')
  .replace('  <script type="module" src="dashboard.mjs"></script>', '')
  .replace('</body>', '<script>\nwindow.wordstrideRecordings = ' + JSON.stringify(recordings) +
    ';\n' + course + '\n' + app + '\n</script>\n<script type="module">\n' +
    dashboard.replace("'./scene.mjs'", JSON.stringify(sceneUrl)) + '\n</script>\n</body>');
await writeFile(new URL('./Wordstride.html', import.meta.url), html);
