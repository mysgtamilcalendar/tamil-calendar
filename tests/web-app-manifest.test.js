import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const manifest = JSON.parse(read("app.webmanifest"));
const html = read("index.html");
const serviceWorker = read("sw.js");

test("web app manifest has a stable MY & SG CALENDAR identity and valid app scope", () => {
  assert.equal(manifest.name, "MY & SG CALENDAR");
  assert.equal(manifest.short_name, "MY & SG CAL");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.lang, "en-MY");
  assert.ok(manifest.id.startsWith("/"));
  assert.ok(manifest.start_url.startsWith(manifest.scope));
  assert.equal(manifest.scope, "/tamil-calendar/");
  assert.equal(manifest.start_url, "/tamil-calendar/");
});

test("web app manifest declares theme, orientation and usable icon resources", () => {
  assert.match(manifest.theme_color, /^#[0-9A-F]{6}$/i);
  assert.match(manifest.background_color, /^#[0-9A-F]{6}$/i);
  assert.equal(manifest.orientation, "portrait");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0);

  for (const icon of manifest.icons) {
    assert.ok(icon.src, "manifest icon must have a source");
    assert.ok(icon.sizes, "manifest icon must declare sizes");
    assert.ok(icon.type, "manifest icon must declare a MIME type");
    assert.ok(icon.purpose, "manifest icon must declare its purpose");
    const localPath = icon.src.replace(/^\/tamil-calendar\//, "");
    assert.ok(!icon.src.startsWith("http"), "manifest icons should be same-origin");
    assert.ok(existsSync(fileURLToPath(new URL(localPath, root))), `missing manifest icon: ${icon.src}`);
  }
});

test("HTML links the manifest and registers the app service worker", () => {
  assert.match(html, /<link[^>]+rel=["']manifest["'][^>]+href=["']\.\/app\.webmanifest["']/i);
  assert.match(html, /navigator\.serviceWorker\.register\(['"]\.\/sw\.js['"]\)/);
});

test("service-worker cache includes the manifest, app entry point and every manifest icon", () => {
  for (const path of ["/tamil-calendar/", "/tamil-calendar/index.html", "/tamil-calendar/app.webmanifest"]) {
    assert.ok(serviceWorker.includes(`'${path}'`), `service worker does not precache ${path}`);
  }
  for (const icon of manifest.icons) {
    const path = icon.src.startsWith("/") ? icon.src : `/tamil-calendar/${icon.src.replace(/^\.\//, "")}`;
    assert.ok(serviceWorker.includes(`'${path}'`), `service worker does not precache manifest icon ${path}`);
  }
});
