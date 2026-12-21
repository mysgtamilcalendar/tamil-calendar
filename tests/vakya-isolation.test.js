import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

async function collectJavaScriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectJavaScriptFiles(path));
    else if (entry.isFile() && entry.name.endsWith(".js")) files.push(path);
  }
  return files;
}

test("Vakya module tree does not depend on Drik or Swiss Ephemeris", async () => {
  const files = await collectJavaScriptFiles("src/astro/vakya");
  assert.ok(files.length > 0, "Vakya module tree should contain source files");
  for (const path of files) {
    const source = await readFile(path, "utf8");
    assert.doesNotMatch(source, /from\s+["'][^"']*drik[^"']*["']/i, path + " must not import Drik");
    assert.doesNotMatch(source, /from\s+["']swe3wasm["']/, path + " must not import Swiss Ephemeris");
    assert.doesNotMatch(source, /calculateDrik/, path + " must not call Drik calculation functions");
  }
});
