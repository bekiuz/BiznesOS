"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("all BiznesOS inline scripts parse without running browser code", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script\\b(?![^>]*\\bsrc\\s*=)[^>]*>([\\s\\S]*?)<\\/script>/gi)];
  assert.ok(scripts.length >= 2, "expected app and backup inline scripts");
  for (const [index, match] of scripts.entries()) {
    assert.doesNotThrow(() => new Function(match[1]), "inline script " + (index + 1));
  }
  assert.match(html, /onclick="exportInventoryCsv\\(\\)"/);
  assert.match(html, /onclick="exportSalesCsv\\(\\)"/);
});
