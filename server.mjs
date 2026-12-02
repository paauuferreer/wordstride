import { createHash, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

const db = new DatabaseSync(process.env.WORDSTRIDE_DB || 'wordstride.sqlite');
db.exec('CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, progress TEXT NOT NULL, revision INTEGER NOT NULL)');
const read = db.prepare('SELECT progress, revision FROM profiles WHERE id = ?');
const create = db.prepare('INSERT INTO profiles VALUES (?, ?, 1)');
const update = db.prepare('UPDATE profiles SET progress = ?, revision = revision + 1 WHERE id = ? AND revision = ?');
const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/dashboard.mjs', ['dashboard.mjs', 'text/javascript; charset=utf-8']],
  ['/scene.mjs', ['scene.mjs', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/course.js', ['course.js', 'text/javascript; charset=utf-8']]
]);
const hash = code => createHash('sha256').update(code).digest('hex');
const limit = 32768;

function json(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

async function payload(request) {
  let length = 0;
  const chunks = [];
  for await (const chunk of request) {
    length += chunk.length;
    if (length > limit) return null;
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString()); }
  catch { return null; }
}

function valid(progress) {
  const count = value => Number.isSafeInteger(value) && value >= 0;
  const tally = (record, key) => record && Object.getPrototypeOf(record) === Object.prototype &&
    Object.entries(record).every(([name, value]) => key.test(name) && count(value));
  return progress && [progress.xp, progress.correct, progress.attempts].every(count) &&
    progress.correct <= progress.attempts && [20, 30, 50, 80].includes(progress.goal) &&
    ['en-GB', 'en-US'].includes(progress.voice) && typeof progress.sounds === 'boolean' &&
    tally(progress.completed, /^(doubles|vowels|silent|endings|everyday|editing)$/) &&
    tally(progress.review, /^(doubles|vowels|silent|endings|everyday|editing)-[0-7]$/) &&
    tally(progress.days, /^\d{4}-\d{1,2}-\d{1,2}$/) &&
    Object.keys(progress).every(key => ['xp', 'correct', 'attempts', 'completed', 'review', 'days', 'goal', 'voice', 'sounds'].includes(key));
}

const server = createServer(async (request, response) => {
  const path = request.url.split('?')[0];
  const method = request.method;
  try {
    if (path === '/api/progress') {
      if (method === 'POST' || method === 'PUT') {
        const body = await payload(request);
        if (!valid(body?.progress)) return json(response, 400, { error: 'Invalid progress' });
        if (method === 'POST') {
          const code = randomBytes(18).toString('base64url');
          create.run(hash(code), JSON.stringify(body.progress));
          return json(response, 201, { code, revision: 1 });
        }
        const code = request.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]{24})$/)?.[1];
        if (!code) return json(response, 401, { error: 'Invalid profile code' });
        if (!Number.isSafeInteger(body.revision) || body.revision < 1) return json(response, 400, { error: 'Invalid revision' });
        const result = update.run(JSON.stringify(body.progress), hash(code), body.revision);
        return result.changes ? json(response, 200, { revision: body.revision + 1 }) :
          json(response, 409, { error: 'Progress changed on another device. Reopen the profile to load its latest progress.' });
      }
      if (method === 'GET') {
        const code = request.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]{24})$/)?.[1];
        if (!code) return json(response, 200, { available: true });
        const row = read.get(hash(code));
        if (!row) return json(response, 404, { error: 'Profile code not found.' });
        return json(response, 200, { progress: JSON.parse(row.progress), revision: row.revision });
      }
    }
    const audio = /^\/audio\/En-us-[A-Za-z]+\.ogg$/.test(path) && path.slice(1);
    const asset = method === 'GET' && (assets.get(path) || (audio && [audio, 'audio/ogg']));
    if (!asset) return json(response, 404, { error: 'Not found' });
    const [file, type] = asset;
    const data = await readFile(new URL('./dist/' + file, import.meta.url));
    response.writeHead(200, { 'Content-Type': type });
    response.end(data);
  } catch (error) {
    if (!response.headersSent) {
      if (error.code === 'ENOENT') return json(response, 404, { error: 'Not found' });
      json(response, 500, { error: 'The server could not complete the request.' });
    }
  }
});

export default server;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  server.listen(Number(process.env.PORT || 8080), () => console.log('Wordstride listening on port ' + server.address().port));
}
