import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const schema = JSON.parse(await readFile(new URL("../schemas/baby-name-record.schema.json", import.meta.url), "utf8"));

test("baby-name record schema requires identity, language, meaning and provenance", () => {
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(schema.type, "object");
  assert.equal(schema.additionalProperties, false);
  for (const key of ["id", "display_name", "canonical_script", "romanized", "language", "gender_usage", "meaning", "meaning_language", "region", "source", "review_status"]) {
    assert.ok(schema.required.includes(key), key + " must be required");
  }
  assert.deepEqual(schema.properties.language.enum, ["Tamil", "Telugu", "Malayalam", "Kannada", "Hindi", "Bengali", "Sanskrit", "Arabic", "Other"]);
});

test("baby-name provenance must identify its source and permission status", () => {
  const source = schema.properties.source;
  assert.ok(source.required.includes("title"));
  assert.ok(source.required.includes("publisher_or_author"));
  assert.ok(source.required.includes("reference"));
  assert.ok(source.required.includes("permission_status"));
  assert.deepEqual(source.properties.permission_status.enum, ["public-domain", "licensed", "written-permission", "private-review-only", "unknown"]);
});

test("accepted baby names require a reviewer and dated review", () => {
  const accepted = schema.allOf.find(rule => rule.if?.properties?.review_status?.const === "accepted");
  assert.ok(accepted, "accepted-record rule must exist");
  assert.ok(accepted.then.required.includes("reviewed_by"));
  assert.ok(accepted.then.required.includes("reviewed_on"));
});

test("schema is not populated with invented or unverified name records", async () => {
  const { readdir } = await import("node:fs/promises");
  const entries = await readdir(new URL("../data/", import.meta.url));
  assert.equal(entries.some(name => name.toLowerCase().includes("baby-name")), false);
});
