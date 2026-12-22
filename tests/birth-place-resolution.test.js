import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("marriage compatibility does not silently replace an unknown birth city", () => {
  const resolver = html.match(/function getBirthPlaceKey\(value\)\{[\s\S]*?\n?\}/);
  assert.ok(resolver, "birth-place resolver must exist");
  assert.match(resolver[0], /return null\s*\}?$/, "unknown places must be rejected");
  assert.doesNotMatch(resolver[0], /return ['"]george_town['"]\s*\}?$/, "unknown places must not default to George Town");

  const compatibility = html.match(/function calcM\(\)\{[\s\S]*?\nfunction [A-Za-z_$][\w$]*\(/);
  assert.ok(compatibility, "compatibility calculation must exist");
  assert.match(
    compatibility[0],
    /if\(!bP\|\|!gP\)[\s\S]*?Unknown places are not automatically replaced with George Town/,
    "compatibility must stop and explain when either selected place is unsupported"
  );
});
