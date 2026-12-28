import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const PAGES = ['index.html', 'play.html', 'privacy.html', 'motion-test.html'];

test('each page has a security policy before its first script or style', () => {
  for (const page of PAGES) {
    const html = read(page);
    const policy = html.indexOf(`<meta http-equiv="content-security-policy" content="default-src 'none'`);
    assert.ok(policy > 0, page);
    assert.ok(policy < html.search(/<script|<link/), page);
  }
});

test('the policy of the game has the correct hash for the import map', () => {
  const html = read('play.html');
  const [, map] = html.match(/<script type="importmap">([^]*?)<\/script>/);
  assert.ok(html.includes(`'sha256-${createHash('sha256').update(map).digest('base64')}'`));
});

test('the policy allows the same library versions that the code uses', () => {
  const versions = (text, name) => new Set([...text.matchAll(new RegExp(`${name}@([\\d.]+)`, 'g'))].map(([, v]) => v));
  assert.equal(versions(read('play.html'), 'three').size, 1);
  assert.deepEqual(versions(read('play.html'), 'tasks-vision'), versions(read('src/pose-worker.js'), 'tasks-vision'));
  assert.deepEqual(versions(read('motion-test.html'), 'tasks-vision'), versions(read('src/pose-worker.js'), 'tasks-vision'));
});

test('the files that the pages use exist, and the paths are relative', () => {
  for (const page of PAGES) for (const [, path] of read(page).matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(https:|data:|#|mailto:)/.test(path)) continue;
    assert.ok(!path.startsWith('/'), `${page}: ${path}`); // the site is in a folder of the domain
    assert.ok(existsSync(new URL(`../${path.split('#')[0]}`, import.meta.url)), `${page}: ${path}`);
  }
});
