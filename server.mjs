// A small server for the game. Run it with: node server.mjs
// The game also works on each static host. This server is for work on the game.
// Only this computer can connect to it. It gives only the files of the game, not the other files in this folder.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const PORT = Number(process.env.PORT ?? 8124);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wav': 'audio/wav', '.jpg': 'image/jpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4' };
const HOSTS = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
// The pages, the manifest, and the files in `src`, `audio`, `images`, and `video`. A name cannot start with a dot.
const ALLOWED = /^\/(?:(?:index|play|privacy|motion-test)\.html|manifest\.webmanifest|(?:src|audio|images|video)\/(?:[\w-]+\/)*[\w-]+\.(?:js|css|wav|jpg|png|mp4))$/;

createServer(async (request, response) => {
  const refuse = (code, text) => response.writeHead(code, { 'content-type': 'text/plain' }).end(text);
  // A web page from the internet can point its own name to this computer. This check stops it.
  if (!HOSTS.includes(request.headers.host)) return refuse(403, 'This host is not allowed');
  if (request.method !== 'GET' && request.method !== 'HEAD') return refuse(405, 'This method is not allowed');
  const path = request.url.split('?')[0];
  const name = path === '/' ? '/index.html' : path;
  if (!ALLOWED.test(name)) return refuse(404, 'Not found');
  try {
    const body = await readFile(new URL(`.${name}`, import.meta.url));
    response.writeHead(200, {
      'content-type': TYPES[extname(name)],
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      'permissions-policy': 'camera=(self), microphone=(), geolocation=()',
      'content-security-policy': "frame-ancestors 'none'", // the pages hold the other rules
    });
    response.end(body);
  } catch {
    refuse(404, 'Not found');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Open http://localhost:${PORT}`));
