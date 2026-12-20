import initSwe3 from "swe3wasm";

const status = document.querySelector("#status");

function assertCalculation(label, result, swe) {
  if (result.retflag === swe.ERR) {
    throw new Error(`${label} calculation failed: ${result.serr}`);
  }
  if (!Number.isFinite(result.xx[0])) {
    throw new Error(`${label} longitude is not finite`);
  }
  return result.xx[0];
}

async function run() {
  const swe = await initSwe3();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI);

  // A neutral test epoch inside the built-in 1200-2400 ephemeris range.
  const { dret, serr, retflag } = swe.utc_to_jd(
    2026, 12, 20, 12, 0, 0, swe.SE_GREG_CAL
  );
  if (retflag === swe.ERR) throw new Error(serr || "UTC-to-JD conversion failed");

  const jdUt1 = dret[1];
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const sunLongitude = assertCalculation(
    "Sun", swe.calc_ut(jdUt1, swe.SE_SUN, flags), swe
  );
  const moonLongitude = assertCalculation(
    "Moon", swe.calc_ut(jdUt1, swe.SE_MOON, flags), swe
  );

  status.textContent = [
    "PASS — WebAssembly module loaded in the browser bundle.",
    `Swiss Ephemeris version: ${swe.version()}`,
    `Ayanamsa: ${swe.get_ayanamsa_name(swe.SE_SIDM_LAHIRI)}`,
    `Sun sidereal longitude: ${sunLongitude.toFixed(8)}°`,
    `Moon sidereal longitude: ${moonLongitude.toFixed(8)}°`,
    "This is an isolated technical proof of concept; it is not connected to the live calendar."
  ].join("\n");
  document.documentElement.dataset.wasmStatus = "passed";
}

run().catch((error) => {
  status.textContent = `FAIL — ${error?.stack || error}`;
  document.documentElement.dataset.wasmStatus = "failed";
  throw error;
});
