import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import initSwe3 from "swe3wasm";

export function normalizeDegrees(value) {
  return ((value % 360) + 360) % 360;
}

export function signedAngularDifference(a, b) {
  return ((a - b + 540) % 360) - 180;
}

export async function compareHorizonsElongations(capture, swe) {
  if (!capture || capture.provider !== "NASA/JPL Horizons") {
    throw new TypeError("A NASA/JPL Horizons reference capture is required");
  }
  const sun = capture.captures.find(item => item.target.id === "10");
  const moon = capture.captures.find(item => item.target.id === "301");
  if (!sun || !moon) throw new Error("Reference capture must include Sun (10) and Moon (301)");
  if (typeof swe.calc !== "function") {
    throw new TypeError("Swiss Ephemeris calc(TT Julian Day, body, flags) is required");
  }

  const moonByDate = new Map(moon.rows.map(row => [row.date, row]));
  const comparisons = [];
  for (const sunRow of sun.rows) {
    const moonRow = moonByDate.get(sunRow.date);
    if (!moonRow) throw new Error("Missing Horizons Moon row for " + sunRow.date);
    const jdTT = sunRow.inputJulianDayTT;
    if (jdTT !== moonRow.inputJulianDayTT) throw new Error("Sun/Moon TT mismatch on " + sunRow.date);

    const sunCalc = swe.calc(jdTT, swe.SE_SUN, swe.SEFLG_SWIEPH);
    const moonCalc = swe.calc(jdTT, swe.SE_MOON, swe.SEFLG_SWIEPH);
    if (sunCalc.retflag === swe.ERR) throw new Error("Swiss Sun calculation failed on " + sunRow.date + ": " + sunCalc.serr);
    if (moonCalc.retflag === swe.ERR) throw new Error("Swiss Moon calculation failed on " + sunRow.date + ": " + moonCalc.serr);

    const horizonsElongation = normalizeDegrees(moonRow.longitudeDeg - sunRow.longitudeDeg);
    const swissElongation = normalizeDegrees(moonCalc.xx[0] - sunCalc.xx[0]);
    const differenceDeg = signedAngularDifference(swissElongation, horizonsElongation);
    comparisons.push({
      date: sunRow.date,
      jdTT,
      horizonsElongationDeg: horizonsElongation,
      swissElongationDeg: swissElongation,
      signedDifferenceArcsec: differenceDeg * 3600,
      absoluteDifferenceArcsec: Math.abs(differenceDeg * 3600)
    });
  }

  const absolute = comparisons.map(row => row.absoluteDifferenceArcsec);
  const maxAbsArcsec = Math.max(...absolute);
  const rmsArcsec = Math.sqrt(absolute.reduce((sum, value) => sum + value * value, 0) / absolute.length);
  return {
    schemaVersion: 1,
    comparison: "Geocentric apparent Sun-Moon ecliptic longitude difference (elongation)",
    swissEphemeris: swe.version(),
    swissFlags: "SEFLG_SWIEPH; calc() input is TT",
    horizonsConvention: capture.queryConvention,
    result: {
      sampleCount: comparisons.length,
      maxAbsoluteDifferenceArcsec: maxAbsArcsec,
      rmsDifferenceArcsec: rmsArcsec,
      comparisons
    },
    interpretation: "Diagnostic angular comparison only. The common ecliptic-frame rotation largely cancels in Sun-Moon elongation, but this does not validate absolute sidereal longitude, ayanamsa, nakshatra, yoga, or transition times. No acceptance tolerance is assigned by this diagnostic."
  };
}

async function main() {
  const input = resolve(process.argv[2] || "artifacts/jpl-horizons-reference-capture.json");
  const output = resolve(process.argv[3] || "artifacts/jpl-horizons-elongation-comparison.json");
  const capture = JSON.parse(await readFile(input, "utf8"));
  const swe = await initSwe3();
  const result = await compareHorizonsElongations(capture, swe);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify(result, null, 2) + "\n", "utf8");
  console.log("Compared " + result.result.sampleCount + " Sun-Moon elongations.");
  console.log("Maximum absolute difference: " + result.result.maxAbsoluteDifferenceArcsec.toFixed(4) + " arcsec");
  console.log("RMS difference: " + result.result.rmsDifferenceArcsec.toFixed(4) + " arcsec");
  for (const row of result.result.comparisons) {
    console.log(row.date + ": " + row.signedDifferenceArcsec.toFixed(4) + " arcsec");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
