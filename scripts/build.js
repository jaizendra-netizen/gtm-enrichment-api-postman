'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { BASE, REQUESTS, url } = require('./requests');
const root = path.join(__dirname, '..');
const TITLE = 'GTM Tool Finder API: enrichment and verification';
const DOC = 'Enrichment and verification APIs from the OneGTMLab tool directory: https://www.onegtmlab.dev/tool-directory/enrichment';

function assertionsJs(r) {
  const lines = ["pm.test('status is 200', () => pm.response.to.have.status(200));", 'const body = pm.response.json();'];
  if (r.expect.total) lines.push(`pm.test('total is ${r.expect.total} or more', () => pm.expect(body.total).to.be.at.least(${r.expect.total}));`);
  if (r.expect.id) lines.push(`pm.test('id is ${r.expect.id}', () => pm.expect(body.id).to.eql('${r.expect.id}'));`);
  if (r.expect.field) lines.push(`pm.test('has ${r.expect.field}', () => pm.expect(body).to.have.property('${r.expect.field}'));`);
  return lines;
}

// Postman v2.1
const postman = {
  info: { name: TITLE, description: DOC, schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  variable: [{ key: 'baseUrl', value: BASE }],
  item: REQUESTS.map((r) => ({
    name: r.name,
    event: [{ listen: 'test', script: { type: 'text/javascript', exec: assertionsJs(r) } }],
    request: {
      method: 'GET', header: [{ key: 'Accept', value: 'application/json' }],
      url: { raw: '{{baseUrl}}' + r.path + (Object.keys(r.query).length ? '?' + new URLSearchParams(r.query) : ''), host: ['{{baseUrl}}'], path: r.path.split('/').filter(Boolean), query: Object.entries(r.query).map(([key, value]) => ({ key, value })) },
    },
  })),
};
fs.writeFileSync(path.join(root, 'postman', 'gtm-tool-finder-enrichment.postman_collection.json'), JSON.stringify(postman, null, 2) + '\n');

// Bruno
fs.mkdirSync(path.join(root, 'bruno'), { recursive: true });
fs.writeFileSync(path.join(root, 'bruno', 'bruno.json'), JSON.stringify({ version: '1', name: TITLE, type: 'collection', ignore: ['node_modules', '.git'] }, null, 2) + '\n');
fs.mkdirSync(path.join(root, 'bruno', 'environments'), { recursive: true });
fs.writeFileSync(path.join(root, 'bruno', 'environments', 'default.bru'), `vars {\n  baseUrl: ${BASE}\n}\n`);
REQUESTS.forEach((r, i) => {
  const q = Object.entries(r.query).map(([k, v]) => `  ${k}: ${v}`).join('\n');
  const tests = assertionsJs(r).filter((l) => l.startsWith('pm.test')).map((l) => l.replace(/^pm\.test\('([^']*)', \(\) => (.*)\);$/, (m, n, e) => `test("${n}", function() {\n    ${e.replace('pm.response.to.have.status(200)', 'expect(res.getStatus()).to.equal(200)').replace(/pm\.expect\(body\./g, 'expect(res.getBody().').replace(/pm\.expect\(body\)/g, 'expect(res.getBody())').replace(/\)\.to\.(eql|be\.at\.least|have\.property)/g, (x) => x)};\n  });`)).join('\n  ');
  const body = `meta {\n  name: ${r.name}\n  type: http\n  seq: ${i + 1}\n}\n\nget {\n  url: {{baseUrl}}${r.path}\n  body: none\n  auth: none\n}\n` + (q ? `\nparams:query {\n${q}\n}\n` : '') + `\nheaders {\n  Accept: application/json\n}\n\ntests {\n  ${tests}\n}\n`;
  fs.writeFileSync(path.join(root, 'bruno', `${String(i + 1).padStart(2, '0')}-${r.id}.bru`), body);
});

// Insomnia v4 export
const wrk = '__WORKSPACE_ID__';
const insomnia = {
  _type: 'export', __export_format: 4, __export_source: 'gtm-enrichment-api-postman', resources: [
    { _id: wrk, _type: 'workspace', name: TITLE, description: DOC, scope: 'collection' },
    { _id: 'env_base', _type: 'environment', parentId: wrk, name: 'Base Environment', data: { baseUrl: BASE } },
    ...REQUESTS.map((r) => ({ _id: 'req_' + r.id.replace(/-/g, '_'), _type: 'request', parentId: wrk, name: r.name, method: 'GET', url: '{{ _.baseUrl }}' + r.path, parameters: Object.entries(r.query).map(([name, value]) => ({ name, value })), headers: [{ name: 'Accept', value: 'application/json' }] })),
  ],
};
fs.writeFileSync(path.join(root, 'insomnia', 'gtm-tool-finder-enrichment.insomnia.json'), JSON.stringify(insomnia, null, 2) + '\n');
console.log('built', REQUESTS.length, 'requests x 3 formats');
