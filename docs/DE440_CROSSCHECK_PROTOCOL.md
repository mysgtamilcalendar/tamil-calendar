# Direct DE440 cross-check protocol

Status: **automated acquisition and comparison added; execution pending.**

## Why this is needed

The first JPL Horizons comparison uses Horizons output from DE441, which is also the ephemeris source used by Swiss Ephemeris 3.02.00. This is useful for checking time conversion, flags, vector extraction and API consistency, but not an independent cross-ephemeris check.

DE440 is a distinct JPL solution. The published DE440/DE441 paper states that both were fitted to the same observation data, but DE441 removes lunar core/mantle damping to extend the integration over a much longer time span; it is less accurate than DE440 for the current century. DE440 covers 1550-2650; the compact DE440s kernel covers 1849-2150.

Sources:
- Park et al. (2021), *The JPL Planetary and Lunar Ephemerides DE440 and DE441*: https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/planets/de440_and_de441.pdf
- Official NAIF kernel directory: https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/planets/
- Skyfield kernel documentation: https://rhodesmill.org/skyfield/planets

## Method

1. Download the official `de440s.bsp` kernel from NAIF.
2. Record its SHA-256 hash in the generated output.
3. Use Skyfield to calculate geometric barycentric ICRF vectors for the Sun, Earth and Moon at explicit TDB instants.
4. Subtract the Earth geocentre vector from Sun and Moon vectors to form geocentric vectors.
5. Use the corresponding TT Julian day from the Skyfield time object as the Swiss `calc()` input.
6. Compare DE440 ICRF vectors against Swiss Ephemeris 3.02.00 DE441-based J2000 equatorial vectors.
7. Report vector residuals and angular residuals without silently assuming the J2000/FK5 and ICRF axes are identical.

The six initial sample dates span 1940-2100. All are inside DE440s coverage.

## Interpretation limits

- DE440 and DE441 are different dynamical solutions, but were fitted to the same observations. They are not independent observation sets.
- JPL ICRF and Swiss J2000/FK5 require a documented frame-bias rotation before strict angular acceptance.
- DE440 epochs are TDB; Swiss `calc()` expects TT. The generator records the corresponding TT Julian day for the same instant. The TDB-TT periodic difference is small but remains part of the documented conversion.
- The test is intended to quantify DE440-versus-DE441 differences and catch gross integration errors. It is not a claim that either solution is an absolute truth.
- The compact kernel is for validation only and is not shipped in the app.
