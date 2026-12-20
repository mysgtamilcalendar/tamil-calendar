/*
 * MY & SG CALENDAR Swiss Ephemeris 3 WebAssembly proof-of-concept bridge.
 *
 * This is a narrow adapter over the official Swiss Ephemeris C API.
 * It is not yet connected to the production calendar UI.
 */
#include "swephexp.h"

static char last_error[AS_MAXCH];

void cal_swe_init(void) {
  last_error[0] = '\0';
  swe_set_ephe_path(NULL);
}

double cal_julian_day(int year, int month, int day, double hour_ut) {
  return swe_julday(year, month, day, hour_ut, SE_GREG_CAL);
}

int cal_set_sidereal_mode(int sidereal_mode) {
  swe_set_sid_mode(sidereal_mode, 0, 0);
  return 1;
}

double cal_get_ayanamsa_ut(double jd_ut) {
  return swe_get_ayanamsa_ut(jd_ut);
}

/*
 * out_values must point to at least six doubles in WASM memory.
 * Returns Swiss Ephemeris flags on success, or a negative error code.
 * Use explicit flags from the JS adapter; do not rely on defaults.
 */
int cal_calc_ut(double jd_ut, int body, int flags, double *out_values) {
  int result;
  last_error[0] = '\0';
  result = swe_calc_ut(jd_ut, body, flags, out_values, last_error);
  return result;
}

const char *cal_last_error(void) {
  return last_error;
}

void cal_swe_close(void) {
  swe_close();
}
