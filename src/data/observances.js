const EVENT_TYPES = new Set([
  "public_holiday", "festival", "vratham", "astronomical_observance", "temple_event"
]);
const COUNTRIES = new Set(["MY", "SG"]);
const VALIDATION_STATUSES = new Set(["verified", "provisional", "pending"]);
const REUSE_STATUSES = new Set(["cleared", "not-cleared", "public-domain", "not-applicable"]);
const MALAYSIAN_JURISDICTIONS = new Set([
  "Johor", "Kedah", "Kelantan", "Kuala Lumpur", "Labuan", "Melaka",
  "Negeri Sembilan", "Pahang", "Penang", "Perak", "Perlis", "Putrajaya",
  "Sabah", "Sarawak", "Selangor", "Terengganu", "ALL"
]);

function isGregorianDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function requireText(value, field, errors) {
  if (typeof value !== "string" || value.trim() === "") errors.push(field + " must be a non-empty string");
}

export function validateObservanceDataset(dataset) {
  const errors = [];
  if (!dataset || typeof dataset !== "object" || Array.isArray(dataset)) {
    return { valid: false, errors: ["dataset must be an object"] };
  }
  if (dataset.schemaVersion !== 1) errors.push("schemaVersion must be 1");
  if (!["staging-empty", "review"].includes(dataset.status)) {
    errors.push("status must be staging-empty or review");
  }
  if (!Array.isArray(dataset.events)) {
    errors.push("events must be an array");
    return { valid: false, errors };
  }
  if (dataset.status === "staging-empty" && dataset.events.length !== 0) {
    errors.push("staging-empty datasets must not contain event records");
  }

  const ids = new Set();
  for (const [index, event] of dataset.events.entries()) {
    const prefix = "events[" + index + "]";
    if (!event || typeof event !== "object" || Array.isArray(event)) {
      errors.push(prefix + " must be an object");
      continue;
    }
    requireText(event.id, prefix + ".id", errors);
    if (typeof event.id === "string") {
      if (ids.has(event.id)) errors.push(prefix + ".id must be unique");
      ids.add(event.id);
    }
    requireText(event.nameEn, prefix + ".nameEn", errors);
    requireText(event.nameTa, prefix + ".nameTa", errors);
    if (!EVENT_TYPES.has(event.eventType)) errors.push(prefix + ".eventType is invalid");
    if (!COUNTRIES.has(event.country)) errors.push(prefix + ".country must be MY or SG");
    if (!Array.isArray(event.jurisdictions) || event.jurisdictions.length === 0) {
      errors.push(prefix + ".jurisdictions must be a non-empty array");
    } else if (event.country === "MY" && event.jurisdictions.some(j => !MALAYSIAN_JURISDICTIONS.has(j))) {
      errors.push(prefix + ".jurisdictions contains an unknown Malaysian jurisdiction");
    } else if (event.country === "SG" && event.jurisdictions.some(j => j !== "Singapore")) {
      errors.push(prefix + ".jurisdictions must use Singapore for SG events");
    }
    if (!isGregorianDate(event.localDate)) errors.push(prefix + ".localDate must be a valid YYYY-MM-DD date");
    requireText(event.dateRule, prefix + ".dateRule", errors);
    if (!VALIDATION_STATUSES.has(event.validationStatus)) errors.push(prefix + ".validationStatus is invalid");

    const source = event.source;
    if (!source || typeof source !== "object") {
      errors.push(prefix + ".source is required");
    } else {
      requireText(source.title, prefix + ".source.title", errors);
      requireText(source.publisher, prefix + ".source.publisher", errors);
      requireText(source.url, prefix + ".source.url", errors);
      requireText(source.retrievedAt, prefix + ".source.retrievedAt", errors);
      if (!REUSE_STATUSES.has(source.reuseStatus)) errors.push(prefix + ".source.reuseStatus is invalid");
    }
    if (["festival", "vratham", "astronomical_observance"].includes(event.eventType)) {
      if (!event.trigger || typeof event.trigger !== "object") {
        errors.push(prefix + ".trigger is required for religious/astronomical observances");
      } else {
        requireText(event.trigger.kind, prefix + ".trigger.kind", errors);
        requireText(event.trigger.dayAssignment, prefix + ".trigger.dayAssignment", errors);
      }
    }
    if (event.validationStatus === "verified" && source?.reuseStatus === "not-cleared") {
      errors.push(prefix + " cannot be verified for publication while source reuse is not cleared");
    }
  }
  return { valid: errors.length === 0, errors };
}
