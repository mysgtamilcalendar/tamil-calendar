import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("marriage matching does not use estimated birth time for automatic Nakshathiram", () => {
  const start = html.indexOf("function calcM()");
  const end = html.indexOf("\nfunction ", start + 1);
  assert.ok(start >= 0 && end > start, "compatibility calculation must exist");
  const source = html.slice(start, end);
  assert.match(source, /if\(\(!bT&&bSel==='auto'\)\|\|\(!gT&&gSel==='auto'\)\)/);
  assert.match(source, /select the known Nakshathiram manually/);
  assert.match(source, /estimated time and may be incorrect/);
});
