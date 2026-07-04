/**
 * Builds the suburb GeoJSON used by the choropleth layer.
 *
 * Boundary polygons come from OpenStreetMap (bundled at build time in
 * src/data/suburbBoundaries.json — regenerate with `npm run fetch-boundaries`).
 * Any suburb without an OSM polygon falls back to a ~2 km circle around
 * its centroid (Turf).
 */

import * as turf from '@turf/turf'
import type { Suburb, SuburbComputed, MapMetric } from '../types'
import { FALLBACK_CIRCLE_KM } from '../config/display'
import { ACTIVITIES, SUBURB_ACTIVITIES, type ActivityId } from '../data/activities'
import { WIND_EXPOSURE, WIND_LABELS, type WindExposure } from '../data/wind'
import { SAFETY_RATING, SAFETY_LABELS, type SafetyRating } from '../data/safety'
import boundariesJson from '../data/suburbBoundaries.json'
import parksJson from '../data/parks.json'

interface ParkCounts {
  parks: number
  playgrounds: number
  areaKm2: number
}
/** OSM park/playground counts per suburb (regenerate: npm run fetch-parks). */
const PARKS = parksJson as Record<string, ParkCounts>

/**
 * 0–1 green-space value per suburb, computed once from static data.
 * sqrt of density compresses outliers so one park-packed suburb doesn't
 * flatten everyone else's colour.
 */
const PARKS_VALUE: Map<string, number> = (() => {
  const density = new Map<string, number>()
  for (const [id, c] of Object.entries(PARKS)) {
    density.set(id, Math.sqrt((c.parks + c.playgrounds) / Math.max(c.areaKm2, 0.1)))
  }
  const values = [...density.values()]
  const min = Math.min(...values)
  const max = Math.max(...values)
  const out = new Map<string, number>()
  for (const [id, d] of density) out.set(id, max > min ? (d - min) / (max - min) : 0.5)
  return out
})()

interface BoundaryFeature {
  type: 'Feature'
  properties: { id: string; osmName?: string }
  geometry: GeoJSON.MultiPolygon | GeoJSON.Polygon
}
interface BoundaryCollection {
  type: 'FeatureCollection'
  features: BoundaryFeature[]
}

const BOUNDARIES = boundariesJson as BoundaryCollection

import manualBoundariesJson from '../data/manualBoundaries.json'
/** Hand-drawn approximate shapes for suburbs missing from OSM. */
const MANUAL_BOUNDARIES = manualBoundariesJson as unknown as BoundaryCollection

/** Geometry per suburb id: OSM polygon if bundled, else a 2 km circle. */
const geometryById = new Map<string, GeoJSON.MultiPolygon | GeoJSON.Polygon>()

/** Preference: real OSM polygon → hand-drawn approximation → 2 km circle. */
function geometryFor(suburb: Suburb): GeoJSON.MultiPolygon | GeoJSON.Polygon {
  const cached = geometryById.get(suburb.id)
  if (cached) return cached
  const fromOsm = BOUNDARIES.features.find((f) => f.properties.id === suburb.id)
  const fromManual = MANUAL_BOUNDARIES.features.find((f) => f.properties.id === suburb.id)
  const geom =
    fromOsm?.geometry ??
    fromManual?.geometry ??
    (turf.circle(suburb.center, FALLBACK_CIRCLE_KM, { steps: 48, units: 'kilometers' })
      .geometry as GeoJSON.Polygon)
  geometryById.set(suburb.id, geom)
  return geom
}

/** Properties attached to each rendered suburb feature. */
export interface SuburbFeatureProps {
  id: string
  name: string
  /** 0–1 value driving the colour ramp for the current metric; null = no data. */
  value: number | null
  /** Raw values for tooltips/popups. */
  avgRent2Bed: number
  freeFlowMin: number | null
  peakMin: number | null
  peakMinA: number | null
  peakMinB: number | null
  peakFactor: number
  rentScore: number
  commuteScore: number | null
  hobbyScore: number | null
  score: number
  corridorLabel: string
  /** JSON array of the suburb's activities: {label, emoji, rating}[]. */
  activitiesJson: string
  /** Summer south-easter exposure, 0 (sheltered) – 3 (wind-blasted). */
  windExposure: WindExposure
  windLabel: string
  /** Relative safety rating, 1 (high crime) – 5 (safest here). */
  safetyRating: SafetyRating
  safetyLabel: string
  /** OSM-counted green spaces within the suburb shape. */
  parksCount: number
  playgroundsCount: number
  dimmed: boolean
}

export interface ActivityEntry {
  label: string
  emoji: string
  rating: number
}

/** All activities in a suburb, best-rated first, as popup/tooltip data. */
function activityEntries(suburbId: string): ActivityEntry[] {
  const ratings = SUBURB_ACTIVITIES[suburbId] ?? {}
  return (Object.entries(ratings) as Array<[ActivityId, number]>)
    .sort((a, b) => b[1] - a[1])
    .map(([id, rating]) => ({ label: ACTIVITIES[id].label, emoji: ACTIVITIES[id].emoji, rating }))
}

/**
 * The 0–1 colour value for a suburb under the selected metric.
 * For time and rent the scale is inverted (low minutes / low rent = good
 * = bright end of the ramp) so "brighter = better" holds on every layer.
 */
function metricValue(s: SuburbComputed, metric: MapMetric): number | null {
  switch (metric) {
    case 'score':
      // Falls back to rent-only before a work pin is set (see scoring.ts).
      return s.score
    case 'time':
      return s.commuteScore // already 1 - normalized(peakMin)
    case 'rent':
      return s.rentScore // already 1 - normalized(rent)
    case 'hobby':
      return s.hobbyScore // null until activities are selected
    case 'wind':
      // 0 exposure (sheltered) = 1 (good/green); 3 (blasted) = 0 (red)
      return (3 - windFor(s.id)) / 3
    case 'safety':
      // rating 5 (safest) = 1 (green); rating 1 = 0 (red)
      return (safetyFor(s.id) - 1) / 4
    case 'parks':
      return PARKS_VALUE.get(s.id) ?? null
  }
}

/** Wind exposure with a middle-of-the-road default for unlisted suburbs. */
function windFor(suburbId: string): WindExposure {
  return WIND_EXPOSURE[suburbId] ?? 1
}

/** Safety rating with a neutral default for unlisted suburbs. */
function safetyFor(suburbId: string): SafetyRating {
  return SAFETY_RATING[suburbId] ?? 3
}

/** Build the full FeatureCollection consumed by the MapLibre source. */
export function buildSuburbFeatureCollection(
  computed: SuburbComputed[],
  metric: MapMetric,
  corridorLabelFor: (s: SuburbComputed) => string,
): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = computed.map((s) => ({
    type: 'Feature',
    geometry: geometryFor(s),
    properties: {
      id: s.id,
      name: s.name,
      value: metricValue(s, metric),
      avgRent2Bed: s.avgRent2Bed,
      freeFlowMin: s.freeFlowMin,
      peakMin: s.peakMin,
      peakMinA: s.peakMinA,
      peakMinB: s.peakMinB,
      peakFactor: s.peakFactor,
      rentScore: s.rentScore,
      commuteScore: s.commuteScore,
      hobbyScore: s.hobbyScore,
      score: s.score,
      corridorLabel: corridorLabelFor(s),
      activitiesJson: JSON.stringify(activityEntries(s.id)),
      windExposure: windFor(s.id),
      windLabel: WIND_LABELS[windFor(s.id)],
      safetyRating: safetyFor(s.id),
      safetyLabel: SAFETY_LABELS[safetyFor(s.id)],
      parksCount: PARKS[s.id]?.parks ?? 0,
      playgroundsCount: PARKS[s.id]?.playgrounds ?? 0,
      dimmed: !s.passesFilters,
    } satisfies SuburbFeatureProps,
  }))
  return { type: 'FeatureCollection', features }
}
