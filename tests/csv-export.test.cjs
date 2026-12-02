"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { escapeCell, toCsv } = require("../csv-utils.js");

test("CSV escapes commas, quotes and line breaks", () => {
  assert.equal(escapeCell('Suv, "gazli"\n0.5 L'), '"Suv, ""gazli""\n0.5 L"');
});

test("CSV neutralizes spreadsheet formula prefixes only in text cells", () => {
  assert.equal(escapeCell("=HYPERLINK(\"https://example.com\")"), '"\'=HYPERLINK(""https://example.com"")"');
  assert.equal(escapeCell("  @SUM(A1:A2)"), '"\'  @SUM(A1:A2)"');
  assert.equal(escapeCell("+cmd"), '"\'+cmd"');
  assert.equal(escapeCell(-1200), '"-1200"');
});

test("CSV keeps Uzbek text and adds UTF-8 BOM plus CRLF", () => {
  const output = toCsv([["Mahsulot", "Narxi"], ["O‘zbek choyi", 12000]]);
  assert.ok(output.startsWith("\uFEFF"));
  assert.equal(output, "\uFEFF\"Mahsulot\",\"Narxi\"\r\n\"O‘zbek choyi\",\"12000\"\r\n");
});

test("CSV rejects malformed row containers", () => {
  assert.throws(() => toCsv("not rows"), TypeError);
  assert.throws(() => toCsv([["ok"], "bad row"]), TypeError);
});
