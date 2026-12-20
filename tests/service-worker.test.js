import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

function loadWorker({ cacheKeys = [] } = {}) {
  const listeners = {};
  const deleted = [];
  const opened = [];
  const added = [];
  const cache = { addAll: async (urls) => added.push(...urls) };
  const context = {
    URL,
    Promise,
    self: {
      location: { origin: "https://example.test" },
      clients: { claim: async () => {} },
      skipWaiting: async () => {},
      addEventListener: (name, callback) => { listeners[name] = callback; }
    },
    caches: {
      open: async (name) => { opened.push(name); return cache; },
      keys: async () => cacheKeys,
      delete: async (name) => { deleted.push(name); return true; },
      match: async () => undefined
    },
    fetch: async () => { throw new Error("offline"); }
  };
  vm.runInNewContext(source, context);
  return { listeners, deleted, opened, added };
}

test("service worker pre-caches the app shell on installation", async () => {
  const worker = loadWorker();
  let pending;
  worker.listeners.install({ waitUntil: (promise) => { pending = promise; } });
  await pending;
  assert.deepEqual(worker.opened, ["my-sg-calendar-shell-v2"]);
  assert.deepEqual(worker.added, [
    "/tamil-calendar/",
    "/tamil-calendar/index.html",
    "/tamil-calendar/app.webmanifest",
    "/tamil-calendar/icon.svg"
  ]);
});

test("activation removes only obsolete caches owned by this app", async () => {
  const worker = loadWorker({
    cacheKeys: [
      "my-sg-calendar-shell-v1",
      "my-sg-calendar-data-v1",
      "another-project-cache",
      "workbox-precache-v3"
    ]
  });
  let pending;
  worker.listeners.activate({ waitUntil: (promise) => { pending = promise; } });
  await pending;
  assert.deepEqual(worker.deleted, [
    "my-sg-calendar-shell-v1",
    "my-sg-calendar-data-v1"
  ]);
});
