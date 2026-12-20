import { j2000ToIcrs } from "./frame-bias-iau2000.mjs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import initSwe3 from "swe3wasm";

const input = resolve(process.argv[2] ?? "artifacts/de440-reference.json");
const output = resolve(process.argv[3] ?? "artifacts/de440-comparison.json");
const reference = JSON.parse(await readFile(input, "utf8"));
const swe = await initSwe3();
const flags =
  swe.SEFLG_SWIEPH |
  swe.SEFLG_TRUEPOS |
  swe.SEFLG_NOABERR |
  swe.SEFLG_NOGDEFL |
  swe.SEFLG_NONUT |
  swe.SEFLG_J2000 |
  swe.SEFLG_EQUATORIAL |
  swe.SEFLG_XYZ;

function norm(v) { return Math.hypot(...v); }
function angularDifferenceArcsec(a, b) {
  const cross = [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const dot = a.reduce((sum, value, i) => sum + value * b[i], 0);
  return Math.atan2(norm(cross), dot) * 180 / Math.PI * 3600;
}

const comparisons = [];
for (const epoch of reference.results) {
  for (const body of ["sun", "moon"]) {
    const bodyId = body === "sun" ? swe.SE_SUN : swe.SE_MOON;
    const jpl = epoch[body + "_geocentric_icrf_au"];
    const calc = swe.calc(epoch.jd_tt_for_swiss, bodyId, flags);
    if (calc.retflag === swe.ERR) throw new Error(`Swiss calculation failed for ${body} at ${epoch.date_tdb}: ${calc.serr}`);
    const swiss = calc.xx.slice(0, 3);
    const swissIcrs = j2000ToIcrs(swiss);
    const deltaRaw = swiss.map((v, i) => v - jpl[i]);
    const delta = swissIcrs.map((v, i) => v - jpl[i]);
    comparisons.push({
      body,
      date_tdb: epoch.date_tdb,
      jd_tdb: epoch.jd_tdb,
      jd_tt_for_swiss: epoch.jd_tt_for_swiss,
      de440_icrf_vector_au: jpl,
      swiss_de441_j2000_equatorial_vector_au: swiss,
      swiss_frame_aligned_icrs_vector_au: swissIcrs,
      vector_difference_au_unadjusted_frame: deltaRaw,
      vector_difference_norm_au_unadjusted_frame: norm(deltaRaw),
      angular_difference_arcsec_unadjusted_frame: angularDifferenceArcsec(swiss, jpl),
      vector_difference_au_frame_aligned: delta,
      vector_difference_norm_au_frame_aligned: norm(delta),
      angular_difference_arcsec_frame_aligned: angularDifferenceArcsec(swissIcrs, jpl),
      swiss_returned_flags: calc.retflag,
      swiss_error_text: calc.serr
    });
  }
}

const report = {
  schema_version: "1.0",
  status: "diagnostic cross-ephemeris comparison; frame-bias alignment required before acceptance",
  generated_at: new Date().toISOString(),
  de440_kernel_sha256: reference.kernel_sha256,
  de440_source: reference.source_url,
  swiss_ephemeris: swe.version(),
  method: "DE440s ICRF geometric geocentric vectors compared with Swiss Ephemeris DE441-based J2000 equatorial vectors. DE440 epochs are TDB; corresponding TT is used for Swiss calc().",
  caveats: [
    "DE440 and DE441 were fitted to the same observational data but use different lunar core/mantle damping assumptions.",
    "DE440 and DE441 are distinct solutions, not wholly independent observational datasets.",
    "Swiss J2000 vectors are transformed to ICRF with the IAU 2000 frame-bias matrix; raw and frame-aligned residuals are both retained.",
    "TDB and TT differ by a small periodic term; the supplied TT conversion is used for Swiss calc()."
  ],
  comparisons
};
await writeFile(output, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`Compared ${comparisons.length} Sun/Moon vectors against DE440s.`);
