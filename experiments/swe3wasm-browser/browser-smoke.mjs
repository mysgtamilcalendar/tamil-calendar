import { spawn } from "node:child_process";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173";
const server = spawn("npm", [
  "run", "preview:wasm-poc", "--", "--host", "127.0.0.1", "--port", "4173", "--strictPort"
], { stdio: "ignore" });

let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null) throw new Error(`Vite preview exited with code ${server.exitCode}`);
    try {
      const response = await fetch(baseUrl);
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!ready) throw new Error("Vite preview server did not become ready");

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const response = await page.goto(baseUrl, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error(`Browser page returned HTTP ${response?.status()}`);

  await page.waitForFunction(
    () => document.documentElement.dataset.wasmStatus === "passed" ||
          document.documentElement.dataset.wasmStatus === "failed",
    { timeout: 30000 }
  );

  const status = await page.locator("#status").innerText();
  const state = await page.locator("html").getAttribute("data-wasm-status");
  if (state !== "passed") throw new Error(`Browser WASM proof failed:\n${status}`);
  if (!status.includes("Swiss Ephemeris version: 3.02.00")) {
    throw new Error("Unexpected Swiss Ephemeris version in browser output");
  }
  if (!/Sun sidereal longitude: [0-9.]+°/.test(status) ||
      !/Moon sidereal longitude: [0-9.]+°/.test(status)) {
    throw new Error("Browser did not display finite Sun and Moon sidereal longitudes");
  }
  if (pageErrors.length) throw new Error(`Browser page errors: ${pageErrors.join("; ")}`);

  console.log("PASS — Chromium loaded the bundled WASM and calculated sidereal Sun/Moon positions.");
  console.log(status);
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
