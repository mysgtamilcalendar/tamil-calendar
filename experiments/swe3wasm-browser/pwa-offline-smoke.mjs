import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";

const root = resolve(new URL("../../", import.meta.url).pathname);
const files = new Map([
  ["/tamil-calendar/", ["index.html", "text/html; charset=utf-8"]],
  ["/tamil-calendar/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/tamil-calendar/sw.js", ["sw.js", "text/javascript; charset=utf-8"]],
  ["/tamil-calendar/app.webmanifest", ["app.webmanifest", "application/manifest+json; charset=utf-8"]],
  ["/tamil-calendar/icon.svg", ["icon.svg", "image/svg+xml"]],
  ["/tamil-calendar/data/panchang_johor.json", ["data/panchang_johor.json", "application/json"]],
  ["/tamil-calendar/data/panchang_kedah.json", ["data/panchang_kedah.json", "application/json"]],
  ["/tamil-calendar/data/panchang_kelantan.json", ["data/panchang_kelantan.json", "application/json"]],
  ["/tamil-calendar/data/panchang_kl.json", ["data/panchang_kl.json", "application/json"]],
  ["/tamil-calendar/data/panchang_labuan.json", ["data/panchang_labuan.json", "application/json"]],
  ["/tamil-calendar/data/panchang_melaka.json", ["data/panchang_melaka.json", "application/json"]],
  ["/tamil-calendar/data/panchang_negeri.json", ["data/panchang_negeri.json", "application/json"]],
  ["/tamil-calendar/data/panchang_pahang.json", ["data/panchang_pahang.json", "application/json"]],
  ["/tamil-calendar/data/panchang_penang.json", ["data/panchang_penang.json", "application/json"]],
  ["/tamil-calendar/data/panchang_perak.json", ["data/panchang_perak.json", "application/json"]],
  ["/tamil-calendar/data/panchang_perlis.json", ["data/panchang_perlis.json", "application/json"]],
  ["/tamil-calendar/data/panchang_putrajaya.json", ["data/panchang_putrajaya.json", "application/json"]],
  ["/tamil-calendar/data/panchang_sabah.json", ["data/panchang_sabah.json", "application/json"]],
  ["/tamil-calendar/data/panchang_sarawak.json", ["data/panchang_sarawak.json", "application/json"]],
  ["/tamil-calendar/data/panchang_selangor.json", ["data/panchang_selangor.json", "application/json"]],
  ["/tamil-calendar/data/panchang_singapore.json", ["data/panchang_singapore.json", "application/json"]],
  ["/tamil-calendar/data/panchang_terengganu.json", ["data/panchang_terengganu.json", "application/json"]]
]);

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://127.0.0.1").pathname;
  const entry = files.get(pathname);
  if (!entry) { response.writeHead(404); response.end("Not found"); return; }
  try {
    const body = await readFile(resolve(root, entry[0]));
    response.writeHead(200, { "content-type": entry[1], "cache-control": "no-store" });
    response.end(body);
  } catch (error) {
    response.writeHead(500); response.end(String(error));
  }
});

let browser;
try {
  await new Promise((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolveListen);
  });
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}/tamil-calendar/`;
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ serviceWorkers: "allow" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  const firstLoad = await page.goto(url, { waitUntil: "networkidle" });
  if (!firstLoad?.ok()) throw new Error(`Initial app load failed: HTTP ${firstLoad?.status()}`);
  await page.locator("#tab-calendar").waitFor({ state: "attached" });
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  const requiredOfflineData = ["/tamil-calendar/data/panchang_johor.json","/tamil-calendar/data/panchang_kedah.json","/tamil-calendar/data/panchang_kelantan.json","/tamil-calendar/data/panchang_kl.json","/tamil-calendar/data/panchang_labuan.json","/tamil-calendar/data/panchang_melaka.json","/tamil-calendar/data/panchang_negeri.json","/tamil-calendar/data/panchang_pahang.json","/tamil-calendar/data/panchang_penang.json","/tamil-calendar/data/panchang_perak.json","/tamil-calendar/data/panchang_perlis.json","/tamil-calendar/data/panchang_putrajaya.json","/tamil-calendar/data/panchang_sabah.json","/tamil-calendar/data/panchang_sarawak.json","/tamil-calendar/data/panchang_selangor.json","/tamil-calendar/data/panchang_singapore.json","/tamil-calendar/data/panchang_terengganu.json"];
  const uncachedData = await page.evaluate(async paths => {
    const cacheNames = await caches.keys();
    const cache = await caches.open(cacheNames.find(name => name.startsWith("my-sg-calendar-")));
    const missing = [];
    for (const path of paths) {
      if (!await cache.match(path)) missing.push(path);
    }
    return missing;
  }, requiredOfflineData);
  if (uncachedData.length) throw new Error(`Location datasets missing from offline cache: ${uncachedData.join(", ")}`);

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 15000 });
  if (!(await page.locator("#yearSel").count())) throw new Error("Calendar year selector is missing");
  const expectedMaxYear = await page.evaluate(() => {
    const now = new Date();
    return now.getFullYear() + (now.getMonth() >= 10 ? 1 : 0);
  });
  const yearOptions = await page.locator("#yearSel option").allTextContents();
  if (Number(yearOptions.at(-1)) !== expectedMaxYear) {
    throw new Error(`Year selector ends at ${yearOptions.at(-1)}; expected ${expectedMaxYear}`);
  }
  if (await page.locator("#monthSel option").count() !== 12) {
    throw new Error("Calendar must provide all twelve months");
  }
  const rasiReadings = await page.evaluate(() => Array.from({ length: 12 }, (_, index) =>
    horoscopeReading(index, new Date(2026, 11, 20))
  ));
  const horoscopeFields = ["overview", "work", "money", "love", "health", "advice"];
  for (const [index, reading] of rasiReadings.entries()) {
    for (const field of horoscopeFields) {
      if (!Array.isArray(reading[field]) || reading[field].length !== 2 ||
          reading[field].some(value => typeof value !== "string" || !value.trim())) {
        throw new Error(`Rasi ${index + 1} is missing bilingual ${field} guidance`);
      }
    }
  }
  for (const field of horoscopeFields) {
    for (const languageIndex of [0, 1]) {
      const uniqueText = new Set(rasiReadings.map(reading => reading[field][languageIndex]));
      if (uniqueText.size !== 12) {
        throw new Error(`Rasi ${field} content is repeated in language index ${languageIndex}`);
      }
    }
  }

  await page.click("#b-horo");
  if (await page.locator("#tab-horo .row button").count() !== 12) {
    throw new Error("Horoscope tab must expose all twelve Rasi choices");
  }
  for (const tab of ["calendar", "lagna", "horo", "panch", "fest", "baby", "marriage", "settings"]) {
    await page.click(`#b-${tab}`);
    if (!(await page.locator(`#tab-${tab}`).isVisible())) {
      throw new Error(`Tab ${tab} did not become visible`);
    }
  }

  await page.click("#b-fest");
  await page.locator("#festivalYearSel").selectOption(String(expectedMaxYear));
  const festivalPanelText = await page.locator("#tab-fest").innerText();
  if (expectedMaxYear !== 2026 && !festivalPanelText.includes(`Festival dates for ${expectedMaxYear}`)) {
    throw new Error("Festival tab does not clearly identify the selected year with no verified festival dataset");
  }
  await page.click("#b-calendar");

  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth
    }));
    if (dimensions.document > dimensions.viewport + 1 || dimensions.body > dimensions.viewport + 1) {
      throw new Error(`Horizontal page overflow at ${width}px: ${JSON.stringify(dimensions)}`);
    }
  }

  await context.setOffline(true);
  const offlineDatasetResults = await page.evaluate(async paths => {
    const results = [];
    for (const path of paths) {
      const response = await fetch(path);
      if (!response.ok) throw new Error(`Offline dataset request failed for ${path}: HTTP ${response.status}`);
      const dataset = await response.json();
      const dates = Object.keys(dataset);
      if (!dates.length || !dataset[dates[0]]?.date) {
        throw new Error(`Offline dataset is empty or has an unexpected structure: ${path}`);
      }
      results.push({ path, days: dates.length });
    }
    return results;
  }, requiredOfflineData);
  if (offlineDatasetResults.length !== 17) {
    throw new Error(`Expected 17 offline regional datasets, loaded ${offlineDatasetResults.length}`);
  }
  const offlineLoad = await page.reload({ waitUntil: "domcontentloaded" });
  if (!offlineLoad?.ok()) throw new Error(`Offline navigation did not return a successful cached response: ${offlineLoad?.status()}`);
  await page.locator("#tab-calendar").waitFor({ state: "attached" });
  if (!(await page.locator("#yearSel").count())) throw new Error("Calendar did not restore offline");
  for (const tab of ["calendar", "lagna", "horo", "panch", "fest", "baby", "marriage", "settings"]) {
    await page.click(`#b-${tab}`);
    if (!(await page.locator(`#tab-${tab}`).isVisible())) {
      throw new Error(`Offline tab ${tab} did not become visible`);
    }
  }
  if (errors.length) throw new Error(`App JavaScript errors: ${errors.join("; ")}`);
  console.log("PASS — app shell installed, service worker controlled the page, and offline reload restored the calendar.");
  await context.setOffline(false);
} finally {
  if (browser) await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}