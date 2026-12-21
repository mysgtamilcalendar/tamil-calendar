// Experimental sunrise/sunset tithi observance markers.
// These are generic tithi-day markers, not complete festival observance rules.

function tithiIndexAt(segments, jdUt1) {
  const segment = segments.find(item => item.startJdUt1 <= jdUt1 && jdUt1 < item.endJdUt1);
  if (!segment) throw new RangeError("tithi segments do not cover the requested observance instant");
  return segment.index;
}

function marker(tithiIndex, acceptedIndices, basis) {
  return {
    observed: acceptedIndices.includes(tithiIndex),
    tithiIndex,
    basis
  };
}

export function calculateTithiObservances(tithiSegments, sunriseJdUt1, sunsetJdUt1) {
  if (!Array.isArray(tithiSegments) || tithiSegments.length === 0) {
    throw new TypeError("non-empty tithi segments are required");
  }
  if (![sunriseJdUt1, sunsetJdUt1].every(Number.isFinite) || !(sunriseJdUt1 < sunsetJdUt1)) {
    throw new RangeError("expected finite sunrise before sunset");
  }

  const sunriseTithiIndex = tithiIndexAt(tithiSegments, sunriseJdUt1);
  const sunsetTithiIndex = tithiIndexAt(tithiSegments, sunsetJdUt1);

  return {
    status: "experimental-tithi-observance-markers-not-festival-rules",
    sunriseTithiIndex,
    sunsetTithiIndex,
    markers: {
      pournami: marker(sunriseTithiIndex, [14], "sunrise"),
      amavasai: marker(sunriseTithiIndex, [29], "sunrise"),
      sashti: marker(sunriseTithiIndex, [5, 20], "sunrise"),
      ekadashi: marker(sunriseTithiIndex, [10, 25], "sunrise"),
      chaturthi: marker(sunriseTithiIndex, [3, 18], "sunrise"),
      ashtami: marker(sunriseTithiIndex, [7, 22], "sunrise"),
      chaturdashi: marker(sunriseTithiIndex, [13, 28], "sunrise"),
      pradosham: marker(sunsetTithiIndex, [12, 27], "sunset")
    }
  };
}
