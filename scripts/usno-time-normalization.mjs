function parseLocalDate(localDate) {
  if (typeof localDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(localDate)) {
    throw new Error(`Unexpected USNO local date: ${localDate}`);
  }
  const [year, month, day] = localDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.toISOString().slice(0, 10) !== localDate) {
    throw new Error(`Invalid USNO local date: ${localDate}`);
  }
  return { year, month, day };
}

function validateOffset(offsetHours) {
  if (typeof offsetHours !== "number" || !Number.isFinite(offsetHours) || offsetHours < -14 || offsetHours > 14) {
    throw new Error(`Unexpected USNO time-zone offset: ${offsetHours}`);
  }
}

export function localTimeToUt1(localDate, localTime, offsetHours) {
  const { year, month, day } = parseLocalDate(localDate);
  validateOffset(offsetHours);
  if (typeof localTime !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(localTime)) {
    throw new Error(`Unexpected USNO time value: ${localTime}`);
  }
  const [hour, minute] = localTime.split(":").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day, hour, minute) - offsetHours * 3600000);
  return {
    date: shifted.toISOString().slice(0, 10),
    time: shifted.toISOString().slice(11, 16),
    timeScale: "UT1"
  };
}

export function extractSolarEvents(body, localDate, offsetHours) {
  parseLocalDate(localDate);
  validateOffset(offsetHours);
  const sundata = body?.properties?.data?.sundata;
  if (!Array.isArray(sundata)) {
    throw new Error("USNO response is missing properties.data.sundata");
  }
  const rise = sundata.find((item) => item && ["Rise", "R"].includes(item.phen));
  const set = sundata.find((item) => item && ["Set", "S"].includes(item.phen));
  if (!rise?.time || !set?.time || rise.time === "null" || set.time === "null") {
    throw new Error(`USNO response has no ordinary sunrise/sunset for ${localDate}: ${JSON.stringify(sundata)}`);
  }
  return {
    sunrise: {
      localDate,
      localTime: rise.time,
      ut1: localTimeToUt1(localDate, rise.time, offsetHours)
    },
    sunset: {
      localDate,
      localTime: set.time,
      ut1: localTimeToUt1(localDate, set.time, offsetHours)
    }
  };
}


export function extractLunarEvents(body, localDate, offsetHours) {
  parseLocalDate(localDate);
  validateOffset(offsetHours);
  const moondata = body?.properties?.data?.moondata;
  if (!Array.isArray(moondata)) {
    throw new Error("USNO response is missing properties.data.moondata");
  }
  const findEvent = (names, label) => {
    const item = moondata.find(entry => entry && names.includes(entry.phen));
    if (!item || item.time === "null" || item.time == null) return null;
    return {
      localDate,
      localTime: item.time,
      ut1: localTimeToUt1(localDate, item.time, offsetHours)
    };
  };
  return {
    moonrise: findEvent(["Rise", "R"], "moonrise"),
    moonset: findEvent(["Set", "S"], "moonset")
  };
}
