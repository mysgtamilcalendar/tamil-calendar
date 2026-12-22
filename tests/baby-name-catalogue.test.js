import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("baby-name catalogue never invents names or inflates counts", () => {
  const start = html.indexOf("function babyBase(L,G)");
  const end = html.indexOf("function marrHTML()", start);
  assert.ok(start >= 0 && end > start, "baby-name functions must exist");
  const source = html.slice(start, end);

  assert.match(source, /function babyBase\(L,G\)[\s\S]*?return out\}/);
  assert.match(source, /function babyFor\(L,G,lang\)\{if\(lang&&lang!=='Tamil'\)return\[\];return babyBase\(L,G\)\}/);
  assert.doesNotMatch(source, /Name '\+\(i\+1\)|stem\+suf|st\+sf|while\(out\.length<100\)/);
  assert.match(source, /No names are generated or translated automatically/);
  assert.match(source, /Meanings, pronunciation and regional usage have not yet been independently verified/);
});
