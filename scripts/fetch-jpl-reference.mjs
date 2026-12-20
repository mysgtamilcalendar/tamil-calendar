import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const output = resolve(process.argv[2] ?? "artifacts/jpl-horizons-reference.json");
const dates = [
  "1940-06-15 12:00",
  "1984-07-15 12:00",
  "2000-01-01 12:00",
  "2026-12-20 12:00",
  "2050-06-15 12:00",
  "2100-06-15 12:00"
];

const common = {
  format: "json",
  OBJ_DATA: "'NO'",
  MAKE_EPHEM: "'YES'",
  EPHEM_TYPE: "'VECTORS'",
  CENTER: "'500@399'",
  REF_PLANE: "'FRAME'",
  REF_SYSTEM: "'ICRF'",
  TIME_TYPE: "'UT'",
  VEC_TABLE: "'1'",
  VEC_CORR: "'NONE'",
  OUT_UNITS: "'AU-D'",
  VEC_LABELS: "'YES'",
  TLIST_TYPE: "'CAL'",
  TLIST: dates.map((date) => `'${date}'`).join(" ")
};

async function requestBody(command, body) {
  const params = new URLSearchParams({ ...common, COMMAND: `'${command}'` });
  const url = `https://ssd.jpl.nasa.gov/api/horizons.api?${params.toString()}`;
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`Horizons request for ${body} failed: HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.error) throw new Error(`Horizons request for ${body} failed: ${payload.error}`);
  if (typeof payload.result !== "string" || !payload.result.includes("$$SOE") || !payload.result.includes("$$EOE")) {
    throw new Error(`Horizons response for ${body} did not contain an ephemeris table`);
  }
  return { body, command, request_url: url, response: payload };
}

const bodies = [
  await requestBody("10", "Sun"),
  await requestBody("301", "Moon")
];

const document = {
  schema_version: "1.0",
  source: "NASA/JPL Horizons API",
  source_url: "https://ssd-api.jpl.nasa.gov/api/horizons.api",
  api_documentation: "https://ssd-api.jpl.nasa.gov/doc/horizons.html",
  retrieved_at: new Date().toISOString(),
  purpose: "Raw geometric geocentric vector reference acquisition; not yet an accepted accuracy fixture.",
  settings: common,
  dates,
  bodies
};

await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(document, null, 2) + "\n", "utf8");
process.stdout.write(`Saved raw JPL Horizons reference responses to ${output}\n`);
