# gtm-tool-finder-sheets

Google Sheets custom functions (Apps Script) that read the free
[GTM Tool Finder API](https://gtm-tool-finder-api.jaizendra.workers.dev), which serves the public
[OneGTMLab GTM tool directory](https://www.onegtmlab.dev/tool-directory): API reviews of sales and marketing tools,
head-to-head comparisons and glossary terms. No API key.

## Install

1. In a Google Sheet open **Extensions > Apps Script**.
2. Replace the contents of `Code.gs` with this repo's `Code.gs` (and, optionally, `appsscript.json` under Project Settings > "Show appsscript.json").
3. Save and reload the sheet. The first call asks for permission to make external requests.

## Functions

| Formula | Returns |
|---|---|
| `=GTMTOOLS("enrichment", "tool", 5)` | table of name, kind, category, url, description (kind and limit are optional) |
| `=GTMTOOL_URL("attio")` | the entry's page on onegtmlab.dev |
| `=GTMTOOL_DESCRIPTION("attio")` | the entry's short description |
| `=GTMTOOL_CATEGORIES()` | slug, name, tool_count, url for every category |

`kind` is `tool`, `category`, `comparison` or `glossary`; `limit` is 1 to 100. The sheet also gets a **GTM Tool Finder** menu that
writes a 25-row search table into the active sheet.

## Test

Apps Script cannot run locally, so `test/run.js` loads `Code.gs` in Node with a `UrlFetchApp` shim that calls the live API and checks
every function:

```bash
node test/run.js
```

Built by [OneGTMLab](https://www.onegtmlab.dev), a GTM engineering agency. MIT licensed.
