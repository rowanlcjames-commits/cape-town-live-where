/**
 * Fetch suburb boundary polygons from OpenStreetMap (Overpass API) and
 * bundle them as src/data/suburbBoundaries.json.
 *
 * Usage:  npm run fetch-boundaries
 *
 * The app falls back to a ~2 km circle around the suburb centroid for any
 * suburb missing from the output, so partial coverage is fine.
 *
 * Matching is done by (normalised) OSM name against the names in
 * src/data/suburbs.ts — keep NAME_ALIASES in sync if you rename suburbs.
 */

import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_FILE = join(__dirname, '..', 'src', 'data', 'suburbBoundaries.json')

// Suburb ids + names, mirrored from src/data/suburbs.ts.
const SUBURB_NAMES = {
  cbd: ['Cape Town City Centre', 'City Centre', 'Cape Town Central', 'De Waterkant'],
  gardens: ['Gardens'],
  woodstock: ['Woodstock'],
  observatory: ['Observatory'],
  'salt-river': ['Salt River'],
  mowbray: ['Mowbray'],
  vredehoek: ['Vredehoek'],
  oranjezicht: ['Oranjezicht'],
  tamboerskloof: ['Tamboerskloof'],
  'bo-kaap': ['Bo-Kaap', 'Schotsche Kloof', 'Schotschekloof'],
  'sea-point': ['Sea Point'],
  'green-point': ['Green Point'],
  'mouille-point': ['Mouille Point'],
  'three-anchor-bay': ['Three Anchor Bay'],
  fresnaye: ['Fresnaye'],
  'bantry-bay': ['Bantry Bay'],
  clifton: ['Clifton'],
  'camps-bay': ['Camps Bay'],
  llandudno: ['Llandudno'],
  'hout-bay': ['Hout Bay'],
  rondebosch: ['Rondebosch'],
  claremont: ['Claremont'],
  newlands: ['Newlands'],
  kenilworth: ['Kenilworth'],
  wynberg: ['Wynberg'],
  plumstead: ['Plumstead'],
  bergvliet: ['Bergvliet'],
  tokai: ['Tokai'],
  constantia: ['Constantia'],
  rosebank: ['Rosebank'],
  pinelands: ['Pinelands'],
  'diep-river': ['Diep River'],
  meadowridge: ['Meadowridge'],
  kirstenhof: ['Kirstenhof'],
  westlake: ['Westlake'],
  lakeside: ['Lakeside'],
  muizenberg: ['Muizenberg'],
  'marina-da-gama': ['Marina da Gama', 'Marina Da Gama'],
  'st-james': ['St James', "St. James"],
  'kalk-bay': ['Kalk Bay'],
  'fish-hoek': ['Fish Hoek', 'Fishhoek'],
  'sun-valley': ['Sun Valley'],
  noordhoek: ['Noordhoek'],
  kommetjie: ['Kommetjie'],
  'simons-town': ["Simon's Town", 'Simons Town', 'Simonstown'],
  scarborough: ['Scarborough'],
  bellville: ['Bellville'],
  durbanville: ['Durbanville'],
  brackenfell: ['Brackenfell'],
  parow: ['Parow'],
  goodwood: ['Goodwood'],
  kraaifontein: ['Kraaifontein'],
  'kuils-river': ['Kuils River', 'Kuilsrivier'],
  edgemead: ['Edgemead'],
  panorama: ['Panorama'],
  bothasig: ['Bothasig'],
  plattekloof: ['Plattekloof'],
  welgemoed: ['Welgemoed'],
  'burgundy-estate': ['Burgundy Estate'],
  milnerton: ['Milnerton'],
  'table-view': ['Table View', 'Tableview'],
  bloubergstrand: ['Bloubergstrand'],
  parklands: ['Parklands'],
  sunningdale: ['Sunningdale'],
  'sunset-beach': ['Sunset Beach'],
  'big-bay': ['Big Bay'],
  melkbosstrand: ['Melkbosstrand'],
  'century-city': ['Century City'],
  'somerset-west': ['Somerset West'],
  strand: ['Strand'],
  'gordons-bay': ["Gordon's Bay", 'Gordons Bay'],
  'stellenbosch-central': ['Stellenbosch Central', 'Stellenbosch'],
  'die-boord': ['Die Boord'],
  welgevonden: ['Welgevonden'],
}

// Greater Cape Town bounding box: south, west, north, east
const BBOX = '-34.3,18.3,-33.7,19.0'

const QUERY = `
[out:json][timeout:120];
(
  way["place"="suburb"](${BBOX});
  relation["place"="suburb"](${BBOX});
  way["place"="town"](${BBOX});
  relation["place"="town"](${BBOX});
);
out geom;
`

const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '')

function idForName(osmName) {
  const n = norm(osmName)
  for (const [id, aliases] of Object.entries(SUBURB_NAMES)) {
    if (aliases.some((a) => norm(a) === n)) return id
  }
  return null
}

/** Convert a closed Overpass way (with geometry) to a GeoJSON polygon ring. */
function wayToRing(way) {
  if (!way.geometry || way.geometry.length < 4) return null
  const ring = way.geometry.map((p) => [p.lon, p.lat])
  const [fx, fy] = ring[0]
  const [lx, ly] = ring[ring.length - 1]
  if (fx !== lx || fy !== ly) ring.push([fx, fy])
  return ring
}

/** Stitch the outer members of a multipolygon relation into rings. */
function relationToRings(rel) {
  const outers = (rel.members ?? []).filter(
    (m) => m.type === 'way' && (m.role === 'outer' || m.role === '') && m.geometry,
  )
  if (outers.length === 0) return []
  const segments = outers.map((m) => m.geometry.map((p) => [p.lon, p.lat]))
  const rings = []
  while (segments.length > 0) {
    let ring = segments.shift()
    let extended = true
    while (extended) {
      extended = false
      const [hx, hy] = ring[0]
      const [tx, ty] = ring[ring.length - 1]
      if (hx === tx && hy === ty) break
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i]
        const [sx, sy] = seg[0]
        const [ex, ey] = seg[seg.length - 1]
        if (sx === tx && sy === ty) {
          ring = ring.concat(seg.slice(1))
        } else if (ex === tx && ey === ty) {
          ring = ring.concat(seg.slice(0, -1).reverse())
        } else if (ex === hx && ey === hy) {
          ring = seg.slice(0, -1).concat(ring)
        } else if (sx === hx && sy === hy) {
          ring = seg.slice(1).reverse().concat(ring)
        } else {
          continue
        }
        segments.splice(i, 1)
        extended = true
        break
      }
    }
    const [fx, fy] = ring[0]
    const [lx, ly] = ring[ring.length - 1]
    if (fx !== lx || fy !== ly) ring.push([fx, fy])
    if (ring.length >= 4) rings.push(ring)
  }
  return rings
}

async function main() {
  // Optional: pass a path to a previously downloaded Overpass JSON dump
  // (e.g. `node scripts/fetch-boundaries.mjs overpass-raw.json`).
  const localFile = process.argv[2]
  let data
  if (localFile) {
    const { readFileSync } = await import('node:fs')
    data = JSON.parse(readFileSync(localFile, 'utf8'))
  } else {
    console.log('Querying Overpass API (this can take up to a minute)...')
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        // Overpass returns 406 without an explicit Accept header.
        Accept: 'application/json',
        'User-Agent': 'cape-town-live-where/1.0 (boundary fetch script)',
      },
      body: 'data=' + encodeURIComponent(QUERY),
    })
    if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`)
    data = await res.json()
  }

  const features = []
  const seen = new Set()
  for (const el of data.elements ?? []) {
    const name = el.tags?.name
    if (!name) continue
    const id = idForName(name)
    if (!id || seen.has(id)) continue

    let coordinates = null
    if (el.type === 'way') {
      const ring = wayToRing(el)
      if (ring) coordinates = [[ring]]
    } else if (el.type === 'relation') {
      const rings = relationToRings(el)
      if (rings.length > 0) coordinates = rings.map((r) => [r])
    }
    if (!coordinates) continue

    seen.add(id)
    features.push({
      type: 'Feature',
      properties: { id, osmName: name },
      geometry: { type: 'MultiPolygon', coordinates },
    })
  }

  const fc = { type: 'FeatureCollection', features }
  mkdirSync(dirname(OUT_FILE), { recursive: true })
  writeFileSync(OUT_FILE, JSON.stringify(fc))
  const missing = Object.keys(SUBURB_NAMES).filter((id) => !seen.has(id))
  console.log(`Wrote ${features.length} polygons to ${OUT_FILE}`)
  if (missing.length > 0) {
    console.log(`Missing (will use 2 km circle fallback): ${missing.join(', ')}`)
  }
}

main().catch((err) => {
  console.error('fetch-boundaries failed:', err.message)
  console.error('Writing an empty collection — the app will use circle fallbacks.')
  mkdirSync(dirname(OUT_FILE), { recursive: true })
  writeFileSync(OUT_FILE, JSON.stringify({ type: 'FeatureCollection', features: [] }))
  process.exitCode = 1
})
