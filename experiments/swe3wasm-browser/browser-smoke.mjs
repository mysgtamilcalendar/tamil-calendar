import { spawn } from "node:child_process";
import { chromium, webkit } from "playwright";

const baseUrl = "http://127.0.0.1:4173";
const server = spawn("npm", [
  "run", "preview:wasm-poc", "--", "--host", "127.0.0.1", "--port", "4173", "--strictPort"
], { stdio: "ignore" });

let browsers = [];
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

  for (const [name, engine] of [["Chromium", chromium], ["WebKit", webkit]]) {
    const browser = await engine.launch({ headless: true });
    browsers.push(browser);
    const page = await browser.newPage();
    const pageErrors = [];
    const wasmResponses = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("response", async (response) => {
      if (/\\.wasm(?:\\?|$)/i.test(response.url())) {
        wasmResponses.push({ status: response.status(), contentType: response.headers()["content-type"] || "" });
      }
    });

    const response = await page.goto(baseUrl, { waitUntil: "networkidle" });
    if (!response?.ok()) throw new Error(`${name} page returned HTTP ${response?.status()}`);

    await page.waitForFunction(
      () => document.documentElement.dataset.wasmStatus === "passed" ||
            document.documentElement.dataset.wasmStatus === "failed",
      undefined,
      { timeout: 30000 }
    );

    const status = await page.locator("#status").innerText();
    const state = await page.locator("html").getAttribute("data-wasm-status");
    if (state !== "passed") throw new Error(`${name} WASM proof failed:\n${status}`);
    if (!status.includes("Swiss Ephemeris version: 3.02.00")) {
      throw new Error(`${name}: unexpected Swiss Ephemeris version`);
    }
    if (!/Sun sidereal longitude: [0-9.]+°/.test(status) ||
        !/Moon sidereal longitude: [0-9.]+°/.test(status)) {
      throw new Error(`${name}: finite Sun/Moon sidereal longitudes were not displayed`);
    }
    if (!wasmResponses.length) throw new Error(`${name}: no WebAssembly network response was observed`);
    if (wasmResponses.some((item) => item.status !== 200 || !item.contentType.toLowerCase().includes("application/wasm"))) {
      throw new Error(`${name}: unexpected WASM response metadata: ${JSON.stringify(wasmResponses)}`);
    }
    if (pageErrors.length) throw new Error(`${name} page errors: ${pageErrors.join("; ")}`);

    console.log(`PASS — ${name} loaded bundled WASM and calculated sidereal Sun/Moon positions.`);
    console.log(status);
    await browser.close();
    browsers = browsers.filter((item) => item !== browser);
  }
} finally {
  for (const browser of browsers) await browser.close();
  server.kill("SIGTERM");
}
