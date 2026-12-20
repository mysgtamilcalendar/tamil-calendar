// IAU 2000 frame-bias transformation.
// ERFA/SOFA iauBP00 constructs RB (GCRS/ICRS -> mean J2000.0).
// This module applies the inverse RB transpose to convert J2000 vectors to ICRS.
// Constants follow ERFA iauBi00; see https://github.com/liberfa/erfa/blob/master/src/bi00.c
// and https://github.com/liberfa/erfa/blob/master/src/bp00.c

const ARCSEC_TO_RAD = Math.PI / (180 * 3600);
const DPSIBI = -0.041775 * ARCSEC_TO_RAD;
const DEPSBI = -0.0068192 * ARCSEC_TO_RAD;
const DRA0 = -0.0146 * ARCSEC_TO_RAD;
const EPS0 = 84381.448 * ARCSEC_TO_RAD;

function multiply(a, b) {
  return a.map((row) => b[0].map((_, column) =>
    row.reduce((sum, value, k) => sum + value * b[k][column], 0)
  ));
}

function rx(angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [[1, 0, 0], [0, c, s], [0, -s, c]];
}
function ry(angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [[c, 0, -s], [0, 1, 0], [s, 0, c]];
}
function rz(angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [[c, s, 0], [-s, c, 0], [0, 0, 1]];
}

const rbGcrsToJ2000 = multiply(
  multiply(rx(-DEPSBI), ry(DPSIBI * Math.sin(EPS0))),
  rz(DRA0)
);

// Orthogonal inverse: transpose of the ICRS -> mean J2000 frame-bias matrix.
export const J2000_TO_ICRS_MATRIX = rbGcrsToJ2000[0].map((_, column) =>
  rbGcrsToJ2000.map((row) => row[column])
);

export function j2000ToIcrs(vector) {
  if (!Array.isArray(vector) || vector.length !== 3 || !vector.every(Number.isFinite)) {
    throw new TypeError("Expected a finite three-component J2000 vector");
  }
  return J2000_TO_ICRS_MATRIX.map((row) =>
    row.reduce((sum, value, index) => sum + value * vector[index], 0)
  );
}
