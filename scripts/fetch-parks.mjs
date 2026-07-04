/**
 * Count OpenStreetMap parks and playgrounds per suburb and bundle the
 * result as src/data/parks.json:
 *
 *   { "<suburbId>": { "parks": n, "playgrounds": n, "areaKm2": x }, ... }
 *
 * Usage:
 *   npm run fetch-parks              (queries Overpass directly)
 *   node scripts/fetch-parks.mjs dump.json   (use a saved Overpass dump)
 *
 * Suburb shapes come from src/data/suburbBoundaries.json, with the same
 * ~2 km circle fallback the app uses for suburbs without a polygon.
 * Suburb ids/centres are parsed from src/data/suburbs.ts, so this stays
 * in sync when you add suburbs (run it again afterwards).
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as turf from '@turf/turf'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SRC = join(__dirname, '..', 'src', 'data')
const OUT_FILE = join(SRC, 'parks.json')
const FALLBACK_CIRCLE_KM = 2 // keep in sync with src/config/display.ts

// Greater Cape Town bounding box: south, west, north, east
const BBOX = '-34.3,18.3,-33.7,19.0'
const QUERY = `
[out:json][timeout:180];
(
  node["leisure"="park"](${BBOX});
  way["leisure"="park"](${BBOX});
  relation["leisure"="park"](${BBOX});
  node["leisure"="playground"](${BBOX});
  way["leisure"="playground"](${BBOX});
  relation["leisure"="playground"](${BBOX});
);
out center;
`

/** Parse { id, center } pairs out of src/data/suburbs.ts (one per line). */
function readSuburbs() {
  const ts = readFileSync(join(SRC, 'suburbs.ts'), 'utf8')
  const re = /id:\s*'([^']+)'[^\n]*?center:\s*\[\s*([\d.]+)\s*,\s*(-?[\d.]+)\s*\]/g
  const out = []
  for (const m of ts.matchAll(re)) out.push({ id: m[1], center: [Number(m[2]), Number(m[3])] })
  if (out.length === 0) throw new Error('Could not parse any suburbs from suburbs.ts')
  return out
}

async function loadOverpass() {
  const dumpPath = process.argv[2]
  if (dumpPath) {
    console.log(`Reading Overpass dump from ${dumpPath}`)
    return JSON.parse(readFileSync(dumpPath, 'utf8'))
  }
  console.log('Querying Overpass API (parks + playgrounds, can take a minute)...')
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: 'data=' + encodeURIComponent(QUERY),
  })
  if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`)
  return res.json()
}

async function main() {
  const suburbs = readSuburbs()
  const boundaries = JSON.parse(readFileSync(join(SRC, 'suburbBoundaries.json'), 'utf8'))
  const manual = JSON.parse(readFileSync(join(SRC, 'manualBoundaries.json'), 'utf8'))
  const data = await loadOverpass()

  // One representative point per park/playground.
  const points = []
  for (const el of data.elements ?? []) {
    const lat = el.lat ?? el.center?.lat
    const lon = el.lon ?? el.center?.lon
    if (lat === undefined || lon === undefined) continue
    points.push({ pt: turf.point([lon, lat]), kind: el.tags?.leisure === 'playground' ? 'playgrounds' : 'parks' })
  }
  console.log(`Loaded ${points.length} park/playground locations from OSM`)

  const result = {}
  for (const s of suburbs) {
    const boundary =
      boundaries.features.find((f) => f.properties.id === s.id) ??
      manual.features.find((f) => f.properties.id === s.id)
    const shape = boundary
      ? turf.feature(boundary.geometry)
      : turf.circle(s.center, FALLBACK_CIRCLE_KM, { steps: 48, units: 'kilometers' })
    const counts = { parks: 0, playgrounds: 0, areaKm2: Math.round((turf.area(shape) / 1e6) * 100) / 100 }
    for (const { pt, kind } of points) {
      if (turf.booleanPointInPolygon(pt, shape)) counts[kind]++
    }
    result[s.id] = counts
  }

  writeFileSync(OUT_FILE, JSON.stringify(result, null, 1))
  const total = Object.values(result).reduce((a, c) => a + c.parks + c.playgrounds, 0)
  console.log(`Wrote ${OUT_FILE} — ${total} parks/playgrounds matched to ${suburbs.length} suburbs`)
}

main().catch((err) => {
  console.error('fetch-parks failed:', err.message)
  process.exitCode = 1
})
