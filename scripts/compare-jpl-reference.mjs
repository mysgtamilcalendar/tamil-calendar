import { j2000ToIcrs } from "./frame-bias-iau2000.mjs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import initSwe3 from "swe3wasm";

const input = resolve(process.argv[2] ?? "artifacts/jpl-horizons-reference.json");
const output = resolve(process.argv[3] ?? "artifacts/jpl-horizons-comparison.json");
const raw = JSON.parse(await readFile(input, "utf8"));
const swe = await initSwe3();
if (swe.version() !== "3.02.00") throw new Error(`Unexpected Swiss Ephemeris version: ${swe.version()}`);

const flags =
  swe.SEFLG_SWIEPH |
  swe.SEFLG_TRUEPOS |
  swe.SEFLG_NOABERR |
  swe.SEFLG_NOGDEFL |
  swe.SEFLG_NONUT |
  swe.SEFLG_J2000 |
  swe.SEFLG_EQUATORIAL |
  swe.SEFLG_XYZ;

function parseVectors(resultText) {
  const section = resultText.split("$$SOE")[1]?.split("$$EOE")[0];
  if (!section) throw new Error("JPL response is missing $$SOE/$$EOE markers");
  const rows = section.split(/\r?\n/);
  const records = [];
  for (let i = 0; i < rows.length; i++) {
    const epoch = rows[i].match(/^\s*(\d+\.\d+)\s*=\s*A\.D\.\s+(\d{4})-([A-Za-z]{3})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2}\.\d+)\s+(UT1|UTC|UT~)/);
    if (!epoch) continue;
    const vectorLine = rows.slice(i + 1, i + 4).join(" ");
    const x = vectorLine.match(/X\s*=\s*([+-]?[\d.]+E[+-]\d+)/i);
    const y = vectorLine.match(/Y\s*=\s*([+-]?[\d.]+E[+-]\d+)/i);
    const z = vectorLine.match(/Z\s*=\s*([+-]?[\d.]+E[+-]\d+)/i);
    if (!x || !y || !z) throw new Error(`Could not parse JPL vector near JD ${epoch[1]}`);
    const months = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
    records.push({
      jd_ut: Number(epoch[1]),
      epoch: { year: Number(epoch[2]), month: months[epoch[3]], day: Number(epoch[4]), hour: Number(epoch[5]), minute: Number(epoch[6]), second: Number(epoch[7]), scale_label: epoch[8] },
      vector_au: [Number(x[1]), Number(y[1]), Number(z[1])]
    });
  }
  if (!records.length) throw new Error("No JPL vector rows parsed");
  return records;
}

function norm(v) { return Math.hypot(...v); }
function angularDifferenceArcsec(a, b) {
  const na = norm(a), nb = norm(b);
  const cross = [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const dot = a.reduce((sum, value, i) => sum + value * b[i], 0);
  return Math.atan2(norm(cross), dot) * 180 / Math.PI * 3600;
}

const results = [];
for (const body of raw.bodies) {
  const bodyId = body.body === "Sun" ? swe.SE_SUN : body.body === "Moon" ? swe.SE_MOON : null;
  if (bodyId === null) throw new Error(`Unsupported body: ${body.body}`);
  const references = parseVectors(body.response.result);
  for (const reference of references) {
    let calculationJdUt = reference.jd_ut;
    let timeAlignment = "direct Horizons JDUT";
    if (reference.epoch.scale_label === "UTC") {
      const utc = reference.epoch;
      const converted = swe.utc_to_jd(utc.year, utc.month, utc.day, utc.hour, utc.minute, utc.second, swe.SE_GREG_CAL);
      if (converted.retflag === swe.ERR) throw new Error(`UTC-to-UT1 conversion failed at JD ${reference.jd_ut}: ${converted.serr}`);
      calculationJdUt = converted.dret[1];
      timeAlignment = "Swiss utc_to_jd UTC-to-UT1 conversion";
    } else if (reference.epoch.scale_label === "UT~") {
      timeAlignment = "future UT~ approximation; do not accept as a strict timing fixture";
    }
    const calculated = swe.calc_ut(calculationJdUt, bodyId, flags);
    if (calculated.retflag === swe.ERR) {
      throw new Error(`Swiss Ephemeris error for ${body.body} at JD ${reference.jd_ut}: ${calculated.serr}`);
    }
    const vector = calculated.xx.slice(0, 3);
    const vectorIcrs = j2000ToIcrs(vector);
    const deltaRaw = vector.map((value, i) => value - reference.vector_au[i]);
    const delta = vectorIcrs.map((value, i) => value - reference.vector_au[i]);
    results.push({
      body: body.body,
      jpl_jdut_label: reference.jd_ut,
      jpl_epoch: reference.epoch,
      swiss_calculation_jd_ut: calculationJdUt,
      time_alignment: timeAlignment,
      jpl_icrf_vector_au: reference.vector_au,
      swiss_j2000_equatorial_vector_au: vector,
      swiss_frame_aligned_icrs_vector_au: vectorIcrs,
      vector_difference_au_unadjusted_frame: deltaRaw,
      vector_difference_norm_au_unadjusted_frame: norm(deltaRaw),
      angular_difference_arcsec_unadjusted_frame: angularDifferenceArcsec(vector, reference.vector_au),
      vector_difference_au_frame_aligned: delta,
      vector_difference_norm_au_frame_aligned: norm(delta),
      angular_difference_arcsec_frame_aligned: angularDifferenceArcsec(vectorIcrs, reference.vector_au),
      swiss_returned_flags: calculated.retflag,
      swiss_error_text: calculated.serr
    });
  }
}

const report = {
  schema_version: "1.0",
  status: "diagnostic-only; not an accepted independent ephemeris accuracy result",
  generated_at: new Date().toISOString(),
  swiss_ephemeris: swe.version(),
  jpl_source: raw.source,
  jpl_retrieved_at: raw.retrieved_at,
  settings: {
    jpl_center: "Earth geocenter (500@399)",
    jpl_frame: "ICRF",
    jpl_correction: "geometric; no corrections",
    swiss_flags: flags,
    time_alignment: "UT1 rows use printed JDUT; UTC rows are converted to UT1 with Swiss utc_to_jd; future UT~ rows remain approximate and are not strict acceptance fixtures"
  },
  caveats: [
    "Swiss Ephemeris 3.02.00 and Horizons both use DE441 for these bodies.",
    "Swiss J2000 vectors are transformed to ICRF with the IAU 2000 frame-bias matrix; raw and frame-aligned residuals are both retained.",
    "This report does not prove independent physical ephemeris accuracy or Panchangam convention accuracy.",
    "Review Horizons time-scale labels and Swiss flag semantics before accepting any tolerance."
  ],
  comparisons: results
};
await writeFile(output, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`Compared ${results.length} body/epoch vectors. Largest raw angular difference: ${Math.max(...results.map(r => r.angular_difference_arcsec_unadjusted_frame)).toFixed(6)} arcsec.`);
