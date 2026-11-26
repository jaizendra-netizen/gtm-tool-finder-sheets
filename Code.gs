/**
 * GTM Tool Finder for Google Sheets (Apps Script).
 * Custom functions that read the free GTM Tool Finder API, which serves the public
 * OneGTMLab GTM tool directory: https://www.onegtmlab.dev/tool-directory
 * No API key. Paste this file into Extensions > Apps Script.
 */

var GTM_API = 'https://gtm-tool-finder-api.jaizendra.workers.dev';
var GTM_KINDS = ['tool', 'category', 'comparison', 'glossary'];

function gtmGet_(path, params) {
  var parts = [];
  Object.keys(params || {}).forEach(function (k) {
    var v = params[k];
    if (v !== undefined && v !== null && v !== '') parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
  });
  var url = GTM_API + path + (parts.length ? '?' + parts.join('&') : '');
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Accept: 'application/json' } });
  var code = res.getResponseCode();
  if (code === 404) throw new Error('not found: ' + path);
  if (code !== 200) throw new Error('HTTP ' + code + ' for ' + path);
  return JSON.parse(res.getContentText());
}

/**
 * Search the OneGTMLab GTM tool directory.
 * Returns a table: name, kind, category, url, description.
 *
 * @param {string} query Words that must all appear in the name or description.
 * @param {string} kind Optional: tool, category, comparison or glossary.
 * @param {number} limit Optional: rows to return, 1 to 100 (default 10).
 * @return {Array<Array<string>>} Table with a header row.
 * @customfunction
 */
function GTMTOOLS(query, kind, limit) {
  var n = limit === undefined || limit === '' ? 10 : Number(limit);
  if (!(n >= 1 && n <= 100)) throw new Error('limit must be 1 to 100');
  if (kind && GTM_KINDS.indexOf(String(kind)) < 0) throw new Error('kind must be one of ' + GTM_KINDS.join(', '));
  var body = gtmGet_('/tools', { q: query, kind: kind, limit: n });
  var rows = body.data.map(function (e) { return [e.name, e.kind, e.category || '', e.url, e.description]; });
  return [['name', 'kind', 'category', 'url', 'description']].concat(rows);
}

/**
 * One entry's page URL on onegtmlab.dev by id, for example "attio".
 *
 * @param {string} id Entry id.
 * @return {string} URL of the page.
 * @customfunction
 */
function GTMTOOL_URL(id) {
  return gtmGet_('/tools/' + encodeURIComponent(id), {}).url;
}

/**
 * One entry's short description by id.
 *
 * @param {string} id Entry id, for example "attio".
 * @return {string} Description.
 * @customfunction
 */
function GTMTOOL_DESCRIPTION(id) {
  return gtmGet_('/tools/' + encodeURIComponent(id), {}).description;
}

/**
 * The tool categories with tool counts: slug, name, tool_count, url.
 *
 * @return {Array<Array<string|number>>} Table with a header row.
 * @customfunction
 */
function GTMTOOL_CATEGORIES() {
  var rows = gtmGet_('/categories', {}).data.map(function (c) { return [c.slug, c.name, c.tool_count, c.url]; });
  return [['slug', 'name', 'tool_count', 'url']].concat(rows);
}

/** Adds a "GTM Tool Finder" menu that writes a search table into the active sheet. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('GTM Tool Finder')
    .addItem('Search the directory...', 'gtmPromptSearch_')
    .addToUi();
}

function gtmPromptSearch_() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('GTM Tool Finder', 'Search words (for example: enrichment):', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var table = GTMTOOLS(r.getResponseText(), '', 25);
  SpreadsheetApp.getActiveSheet().getRange(1, 1, table.length, 5).setValues(table);
}

if (typeof module !== 'undefined') module.exports = { GTMTOOLS: GTMTOOLS, GTMTOOL_URL: GTMTOOL_URL, GTMTOOL_DESCRIPTION: GTMTOOL_DESCRIPTION, GTMTOOL_CATEGORIES: GTMTOOL_CATEGORIES };
