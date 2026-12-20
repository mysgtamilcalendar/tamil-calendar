import test from "node:test";
import assert from "node:assert/strict";
import { J2000_TO_ICRS_MATRIX, j2000ToIcrs } from "../scripts/frame-bias-iau2000.mjs";

test("IAU 2000 frame-bias matrix matches published orientation constants", () => {
  assert.ok(Math.abs(J2000_TO_ICRS_MATRIX[0][1] - 7.0782797e-8) < 1e-14);
  assert.ok(Math.abs(J2000_TO_ICRS_MATRIX[0][2] + 8.0562171e-8) < 1e-14);
  assert.ok(Math.abs(J2000_TO_ICRS_MATRIX[1][0] + 7.0782795e-8) < 1e-14);
});

test("frame-bias transform preserves vector magnitude", () => {
  const vector = [0.3, -0.7, 0.2];
  const result = j2000ToIcrs(vector);
  const magnitude = (v) => Math.hypot(...v);
  assert.ok(Math.abs(magnitude(result) - magnitude(vector)) < 1e-14);
});

test("frame-bias transform rejects malformed vectors", () => {
  assert.throws(() => j2000ToIcrs([1, 2]), TypeError);
  assert.throws(() => j2000ToIcrs([1, 2, Number.NaN]), TypeError);
});
