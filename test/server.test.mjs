import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { request } from 'node:http';
import { fileURLToPath } from 'node:url';

const PORT = 8137;
// `fetch` cleans a path before it sends it, so these tests use a plain request.
const get = (path, { host = `localhost:${PORT}`, method = 'GET' } = {}) => new Promise((resolve, reject) => {
  request({ host: '127.0.0.1', port: PORT, path, method, headers: { host } }, (r) => { r.resume(); resolve(r); }).on('error', reject).end();
});

test('the server gives only the files of the game', async (t) => {
  const server = spawn(process.execPath, [fileURLToPath(new URL('../server.mjs', import.meta.url))], { env: { ...process.env, PORT } });
  t.after(() => server.kill());
  await new Promise((r) => server.stdout.once('data', r));

  for (const path of ['/', '/?x=1', '/index.html', '/play.html', '/privacy.html', '/motion-test.html', '/src/game.js', '/src/view3d/worlds/snow.js', '/audio/voice/jump.wav', '/video/explainer.mp4', '/manifest.webmanifest', '/images/icons/icon-180.png']) {
    assert.equal((await get(path)).statusCode, 200, path);
  }
  for (const path of ['/.git/config', '/%2egit/config', '/src/%2e%2e/.git/config', '/src/../.git/config', '/..%2f..%2fetc/passwd', '/../../etc/passwd', '/server.mjs', '/test/game.test.mjs', '/.claude/launch.json', '/%00', '/%', '//evil.example/', '/src/']) {
    assert.equal((await get(path)).statusCode, 404, path);
  }
  assert.equal((await get('/', { host: 'evil.example' })).statusCode, 403);
  assert.equal((await get('/', { method: 'POST' })).statusCode, 405);
});
