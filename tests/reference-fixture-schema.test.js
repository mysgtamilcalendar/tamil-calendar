import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const schemaUrl = new URL("./fixtures/schema/panchangam-reference-fixture.schema.json", import.meta.url);
const schema = JSON.parse(readFileSync(fileURLToPath(schemaUrl), "utf8"));

test("reference fixture schema is valid JSON Schema metadata", () => {
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(schema.type, "object");
  assert.equal(schema.additionalProperties, false);
  assert.ok(schema.required.includes("calculation_standard"));
  assert.ok(schema.required.includes("source"));
  assert.ok(schema.required.includes("place_and_day"));
  assert.ok(schema.required.includes("elements"));
  assert.deepEqual(schema.properties.calculation_standard.enum, ["drik", "vakya"]);
});

test("reference fixture schema keeps provenance and permission fields mandatory", () => {
  const source = schema.properties.source;
  assert.ok(source.required.includes("permission"));
  assert.ok(source.properties.permission.required.includes("private_test_use"));
  assert.ok(source.properties.permission.required.includes("public_display"));
  assert.ok(source.properties.permission.required.includes("redistribution"));
  assert.ok(schema.$defs.elementInterval.properties.start.$ref.endsWith("/sourceTime"));
  assert.ok(schema.$defs.elementInterval.properties.end.$ref.endsWith("/sourceTime"));
});

test("daily solar and lunar event references require normalized timestamp objects", () => {
  for (const field of ["sunrise", "sunset", "moonrise", "moonset"]) {
    assert.equal(
      schema.properties.daily_values.properties[field].$ref,
      "#/$defs/sourceTime"
    );
  }
});
