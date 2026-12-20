export function localTimeToUt1(localDate, localTime, offsetHours) {
  if (typeof localTime !== "string" || !/^\\d{2}:\\d{2}$/.test(localTime)) {
    throw new Error(`Unexpected USNO time value: ${localTime}`);
  }
  const [year, month, day] = localDate.split("-").map(Number);
  const [hour, minute] = localTime.split(":").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day, hour, minute) - offsetHours * 3600000);
  return {
    date: shifted.toISOString().slice(0, 10),
    time: shifted.toISOString().slice(11, 16),
    timeScale: "UT1"
  };
}

export function extractSolarEvents(body, localDate, offsetHours) {
  const data = body?.properties?.data;
  const sundata = data?.sundata;
  if (!Array.isArray(sundata)) {
    throw new Error("USNO response is missing properties.data.sundata");
  }
  const rise = sundata.find(({ phen }) => ["Rise", "R"].includes(phen));
  const set = sundata.find(({ phen }) => ["Set", "S"].includes(phen));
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

