// Runs Code.gs outside Google: a UrlFetchApp shim backed by the live API, then assertions.
// node test/run.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

global.UrlFetchApp = {
  fetch(url) {
    // synchronous fetch via curl, like UrlFetchApp's blocking behaviour
    const out = execFileSync('curl', ['-s', '-w', '\n%{http_code}', url]).toString();
    const i = out.lastIndexOf('\n');
    const text = out.slice(0, i), code = Number(out.slice(i + 1));
    return { getResponseCode: () => code, getContentText: () => text };
  },
};
global.SpreadsheetApp = {};
const src = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');
const m = { exports: {} };
new Function('module', 'UrlFetchApp', 'SpreadsheetApp', src)(m, global.UrlFetchApp, global.SpreadsheetApp);
const f = m.exports;

const t = f.GTMTOOLS('enrichment', 'tool', 5);
assert.deepStrictEqual(t[0], ['name', 'kind', 'category', 'url', 'description']);
assert(t.length >= 2 && t.length <= 6, 'rows');
assert(t.slice(1).every(r => r[3].startsWith('https://www.onegtmlab.dev/tool-directory')));
assert.strictEqual(f.GTMTOOL_URL('attio'), 'https://www.onegtmlab.dev/tool-directory/crm/attio');
assert(f.GTMTOOL_DESCRIPTION('attio').startsWith('Attio API'));
assert(f.GTMTOOL_CATEGORIES().some(r => r[0] === 'crm'));
assert.throws(() => f.GTMTOOL_URL('no-such-entry-xyz'), /not found/);
assert.throws(() => f.GTMTOOLS('x', 'nope'), /kind must be/);
assert.throws(() => f.GTMTOOLS('x', '', 500), /limit/);
console.log('ok: 7 checks against the live API');
