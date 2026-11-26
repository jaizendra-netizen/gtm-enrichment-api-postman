'use strict';
// Single source of truth: every request in the Postman, Bruno and Insomnia files is generated from this list.
const BASE = 'https://gtm-tool-finder-api.jaizendra.workers.dev';
const REQUESTS = [
  { id: 'enrichment-tools', name: 'List enrichment APIs', path: '/tools', query: { kind: 'tool', category: 'enrichment', limit: '50' }, expect: { total: 9, field: 'data' } },
  { id: 'verification-tools', name: 'List email verification APIs', path: '/tools', query: { kind: 'tool', category: 'verification', limit: '50' }, expect: { total: 4, field: 'data' } },
  { id: 'search-enrichment', name: 'Search "enrichment"', path: '/tools', query: { q: 'enrichment', limit: '20' }, expect: { field: 'data' } },
  { id: 'tool-hunter', name: 'One tool: Hunter', path: '/tools/hunter', query: {}, expect: { id: 'hunter' } },
  { id: 'tool-people-data-labs', name: 'One tool: People Data Labs', path: '/tools/people-data-labs', query: {}, expect: { id: 'people-data-labs' } },
  { id: 'comparisons-hunter', name: 'Comparisons that mention Hunter', path: '/tools', query: { kind: 'comparison', q: 'hunter', limit: '20' }, expect: { field: 'data' } },
  { id: 'glossary-data-enrichment', name: 'Glossary: data enrichment', path: '/tools/data-enrichment', query: {}, expect: { id: 'data-enrichment' } },
  { id: 'glossary-email-verification', name: 'Glossary: email verification', path: '/tools/email-verification', query: {}, expect: { id: 'email-verification' } },
  { id: 'categories', name: 'List categories', path: '/categories', query: {}, expect: { field: 'data' } },
  { id: 'openapi', name: 'OpenAPI spec', path: '/openapi.json', query: {}, expect: { field: 'openapi' } },
];
const url = (r) => BASE + r.path + (Object.keys(r.query).length ? '?' + new URLSearchParams(r.query) : '');
module.exports = { BASE, REQUESTS, url };
