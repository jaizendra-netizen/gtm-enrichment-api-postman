'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { REQUESTS, BASE, url } = require('../scripts/requests');
const root = path.join(__dirname, '..');
const postman = JSON.parse(fs.readFileSync(path.join(root, 'postman', 'gtm-tool-finder-enrichment.postman_collection.json'), 'utf8'));
const insomnia = JSON.parse(fs.readFileSync(path.join(root, 'insomnia', 'gtm-tool-finder-enrichment.insomnia.json'), 'utf8'));
const bruFiles = fs.readdirSync(path.join(root, 'bruno')).filter((f) => f.endsWith('.bru'));

test('all three formats hold every request', () => {
  assert.strictEqual(postman.item.length, REQUESTS.length);
  assert.strictEqual(insomnia.resources.filter((r) => r._type === 'request').length, REQUESTS.length);
  assert.strictEqual(bruFiles.length, REQUESTS.length);
});
test('postman is v2.1 and uses the baseUrl variable', () => {
  assert.match(postman.info.schema, /v2\.1\.0/);
  assert.strictEqual(postman.variable[0].value, BASE);
  postman.item.forEach((i) => { assert.ok(i.request.url.raw.startsWith('{{baseUrl}}/')); assert.ok(i.event[0].script.exec.length >= 2); });
});
test('insomnia export is format 4 with an environment', () => {
  assert.strictEqual(insomnia.__export_format, 4);
  assert.ok(insomnia.resources.some((r) => r._type === 'environment' && r.data.baseUrl === BASE));
  const ids = insomnia.resources.map((r) => r._id);
  assert.strictEqual(new Set(ids).size, ids.length);
});
test('bruno files carry the same paths', () => {
  REQUESTS.forEach((r, i) => {
    const f = fs.readFileSync(path.join(root, 'bruno', bruFiles[i]), 'utf8');
    assert.ok(f.includes('url: {{baseUrl}}' + r.path), r.id);
    for (const [k, v] of Object.entries(r.query)) assert.ok(f.includes(`${k}: ${v}`), r.id + ' ' + k);
  });
});
test('generated files are up to date', () => {
  const before = fs.readFileSync(path.join(root, 'postman', 'gtm-tool-finder-enrichment.postman_collection.json'), 'utf8');
  require('node:child_process').execFileSync('node', [path.join(root, 'scripts', 'build.js')]);
  assert.strictEqual(fs.readFileSync(path.join(root, 'postman', 'gtm-tool-finder-enrichment.postman_collection.json'), 'utf8'), before);
});
test('live smoke test of every request (LIVE=1)', { skip: process.env.LIVE !== '1' }, async () => {
  for (const r of REQUESTS) {
    const res = await fetch(url(r), { headers: { accept: 'application/json' } });
    assert.strictEqual(res.status, 200, r.id);
    const b = await res.json();
    if (r.expect.total) assert.ok(b.total >= r.expect.total, `${r.id} total ${b.total}`);
    if (r.expect.id) assert.strictEqual(b.id, r.expect.id, r.id);
    if (r.expect.field) assert.ok(r.expect.field in b, r.id);
  }
});
