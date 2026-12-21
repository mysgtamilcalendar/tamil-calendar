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

export function calculateTithiObservances(tithiSegments, sunriseJdUt1, sunsetJdUt1, pradoshaWindow) {
  if (!Array.isArray(tithiSegments) || tithiSegments.length === 0) {
    throw new TypeError("non-empty tithi segments are required");
  }
  if (![sunriseJdUt1, sunsetJdUt1].every(Number.isFinite) || !(sunriseJdUt1 < sunsetJdUt1)) {
    throw new RangeError("expected finite sunrise before sunset");
  }

  if (!pradoshaWindow || !Number.isFinite(pradoshaWindow.startJdUt1) ||
      !Number.isFinite(pradoshaWindow.endJdUt1) ||
      pradoshaWindow.startJdUt1 < sunsetJdUt1 ||
      pradoshaWindow.endJdUt1 <= pradoshaWindow.startJdUt1) {
    throw new RangeError("a valid Pradosha window after sunset is required");
  }

  const sunriseTithiIndex = tithiIndexAt(tithiSegments, sunriseJdUt1);
  const sunsetTithiIndex = tithiIndexAt(tithiSegments, sunsetJdUt1);
  const pradoshaMidpointJdUt1 = (pradoshaWindow.startJdUt1 + pradoshaWindow.endJdUt1) / 2;
  const pradoshaTithiIndex = tithiIndexAt(tithiSegments, pradoshaMidpointJdUt1);
  const pradoshaOverlaps = tithiSegments.filter(item =>
    [12, 27].includes(item.index) &&
    item.startJdUt1 < pradoshaWindow.endJdUt1 &&
    item.endJdUt1 > pradoshaWindow.startJdUt1
  );
  const pradoshaOverlapDays = pradoshaOverlaps.reduce((total, item) =>
    total + Math.max(0, Math.min(item.endJdUt1, pradoshaWindow.endJdUt1) -
      Math.max(item.startJdUt1, pradoshaWindow.startJdUt1)), 0
  );

  return {
    status: "experimental-tithi-observance-markers-not-festival-rules",
    sunriseTithiIndex,
    sunsetTithiIndex,
    pradoshaTithiIndex,
    pradoshaOverlapDays,
    markers: {
      pournami: marker(sunriseTithiIndex, [14], "sunrise"),
      amavasai: marker(sunriseTithiIndex, [29], "sunrise"),
      sashti: marker(sunriseTithiIndex, [5, 20], "sunrise"),
      ekadashi: marker(sunriseTithiIndex, [10, 25], "sunrise"),
      chaturthi: marker(sunriseTithiIndex, [3, 18], "sunrise"),
      ashtami: marker(sunriseTithiIndex, [7, 22], "sunrise"),
      chaturdashi: marker(sunriseTithiIndex, [13, 28], "sunrise"),
      pradosham: {
        candidate: pradoshaOverlaps.length > 0,
        tithiIndices: [...new Set(pradoshaOverlaps.map(item => item.index))],
        overlapDays: pradoshaOverlapDays,
        basis: "pradosha-window-overlap",
        requiresAdjacentDayComparison: true
      }
    }
  };
}
