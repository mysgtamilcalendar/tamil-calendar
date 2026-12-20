import json
import math
import os
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from skyfield.api import load, load_file

ROOT = Path("artifacts")
ROOT.mkdir(exist_ok=True)
KERNEL = ROOT / "de440s.bsp"
KERNEL_URL = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/planets/de440s.bsp"

if not KERNEL.exists():
    print("Downloading official JPL DE440 short kernel (about 33 MB)...")
    urllib.request.urlretrieve(KERNEL_URL, KERNEL)

eph = load_file(str(KERNEL))
ts = load.timescale()
dates = [
    (1940, 6, 15, 12, 0, 0),
    (1984, 10, 31, 12, 0, 0),
    (2000, 1, 1, 12, 0, 0),
    (2026, 12, 20, 12, 0, 0),
    (2050, 6, 15, 12, 0, 0),
    (2100, 6, 15, 12, 0, 0),
]

def norm(v):
    return math.sqrt(sum(x*x for x in v))

def angle_arcsec(a, b):
    cross = (
        a[1]*b[2] - a[2]*b[1],
        a[2]*b[0] - a[0]*b[2],
        a[0]*b[1] - a[1]*b[0],
    )
    dot = sum(x*y for x, y in zip(a, b))
    return math.atan2(norm(cross), dot) * 180 / math.pi * 3600

results = []
for year, month, day, hour, minute, second in dates:
    t = ts.tdb(year, month, day, hour, minute, second)
    earth = eph["earth"].at(t).position.au
    sun = eph["sun"].at(t).position.au
    moon = eph["moon"].at(t).position.au
    results.append({
        "date_tdb": f"{year:04d}-{month:02d}-{day:02d} {hour:02d}:{minute:02d}:{second:02d} TDB",
        "jd_tdb": float(t.tdb),
        "jd_tt_for_swiss": float(t.tt),
        "sun_geocentric_icrf_au": [float(sun[i] - earth[i]) for i in range(3)],
        "moon_geocentric_icrf_au": [float(moon[i] - earth[i]) for i in range(3)]
    })

report = {
    "schema_version": "1.0",
    "status": "independent-kernel cross-check; frame-bias alignment and time convention must be reviewed before acceptance",
    "generated_at": datetime.now(timezone.utc).isoformat(),
    "source": "NASA/JPL NAIF DE440s SPK kernel",
    "source_url": KERNEL_URL,
    "kernel_sha256": __import__("hashlib").sha256(KERNEL.read_bytes()).hexdigest(),
    "coverage_note": "DE440s covers 1849-12-26 through 2150-01-22; all selected dates are within coverage.",
    "method": "Skyfield evaluates geometric barycentric ICRF vectors from DE440s; Earth geocentre is subtracted from Sun and Moon. Dates are explicitly TDB; the corresponding TT JD is provided for Swiss calc().",
    "results": results
}
(ROOT / "de440-reference.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
print(f"Wrote {len(results)} DE440 reference epochs.")
