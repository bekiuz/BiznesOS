"use strict";
function escapeCell(value) {
  let text = String(value ?? "");
  if (typeof value === "string" && /^[\u0000-\u0020]*[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
function toCsv(rows) {
  if (!Array.isArray(rows)) throw new TypeError("CSV rows must be an array");
  return "\uFEFF" + rows.map((row) => {
    if (!Array.isArray(row)) throw new TypeError("Each CSV row must be an array");
    return row.map(escapeCell).join(",");
  }).join("\r\n") + "\r\n";
}
const api = { escapeCell, toCsv };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.BiznesOSCsv = api;
