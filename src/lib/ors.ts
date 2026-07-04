/**
 * Thin, typed client for the OpenRouteService (ORS) free-tier APIs used
 * by the app: geocode autocomplete, matrix (durations) and isochrones.
 *
 * Rate-limit strategy:
 *  - ONE matrix request covers all suburbs (1 source × N destinations).
 *  - Requests are debounced upstream (see App.tsx) and cached per work
 *    pin (see cache.ts), so dragging the pin around doesn't spam ORS.
 */

import * as turf from '@turf/turf'
import type { GeocodeResult } from '../types'

const ORS_BASE = 'https://api.openrouteservice.org'

/** The ORS key from .env (VITE_ORS_API_KEY). Empty string when missing. */
export const ORS_API_KEY: string = (import.meta.env.VITE_ORS_API_KEY as string | undefined) ?? ''

export function hasOrsKey(): boolean {
  return ORS_API_KEY.trim() !== '' && ORS_API_KEY !== 'your-ors-api-key-here'
}

/** Error carrying a user-presentable message. */
export class OrsError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'OrsError'
  }
}

function friendlyHttpError(status: number): OrsError {
  if (status === 401 || status === 403) {
    return new OrsError('OpenRouteService rejected the API key. Check VITE_ORS_API_KEY in your .env file.')
  }
  if (status === 429) {
    return new OrsError('OpenRouteService rate limit reached (free tier). Wait a minute and try again.')
  }
  return new OrsError(`OpenRouteService request failed (HTTP ${status}).`)
}

async function orsFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!hasOrsKey()) {
    throw new OrsError('No OpenRouteService API key configured. Copy .env.example to .env and add your free key.')
  }
  let res: Response
  try {
    res = await fetch(`${ORS_BASE}${path}`, init)
  } catch {
    throw new OrsError('Could not reach OpenRouteService — check your internet connection.')
  }
  if (!res.ok) throw friendlyHttpError(res.status)
  return (await res.json()) as T
}

// ── Geocoding ──────────────────────────────────────────────────────

interface PeliasFeature {
  geometry: { coordinates: [number, number] }
  properties: { label?: string; name?: string }
}
interface PeliasResponse {
  features: PeliasFeature[]
}

/** Rough bounding box of greater Cape Town used to bias/clip geocoding. */
const CT_BOUNDS = { minLon: 18.2, minLat: -34.4, maxLon: 19.1, maxLat: -33.5 }
const CT_FOCUS = { lon: 18.4241, lat: -33.9249 }

/** Address autocomplete, biased to (and bounded by) greater Cape Town. */
export async function geocodeAutocomplete(text: string): Promise<GeocodeResult[]> {
  const params = new URLSearchParams({
    api_key: ORS_API_KEY,
    text,
    size: '6',
    'focus.point.lon': String(CT_FOCUS.lon),
    'focus.point.lat': String(CT_FOCUS.lat),
    'boundary.rect.min_lon': String(CT_BOUNDS.minLon),
    'boundary.rect.min_lat': String(CT_BOUNDS.minLat),
    'boundary.rect.max_lon': String(CT_BOUNDS.maxLon),
    'boundary.rect.max_lat': String(CT_BOUNDS.maxLat),
    'boundary.country': 'ZA',
  })
  const data = await orsFetch<PeliasResponse>(`/geocode/autocomplete?${params}`)
  return data.features.map((f) => ({
    label: f.properties.label ?? f.properties.name ?? 'Unknown place',
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
  }))
}

// ── Matrix (free-flow durations) ───────────────────────────────────

interface MatrixResponse {
  /** durations[sourceIdx][destinationIdx] in seconds; null when unreachable. */
  durations: Array<Array<number | null>>
}

/**
 * Free-flow driving durations (minutes) from one origin to many destinations,
 * in a single ORS Matrix API call. Returns one entry per destination,
 * null where ORS could not route.
 */
export async function matrixDurationsMin(
  origin: [number, number],
  destinations: Array<[number, number]>,
): Promise<Array<number | null>> {
  const body = {
    locations: [origin, ...destinations],
    sources: [0],
    destinations: destinations.map((_, i) => i + 1),
    metrics: ['duration'],
  }
  const data = await orsFetch<MatrixResponse>('/v2/matrix/driving-car', {
    method: 'POST',
    headers: {
      Authorization: ORS_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const row = data.durations?.[0]
  if (!row) throw new OrsError('OpenRouteService returned no durations.')
  return row.map((sec) => (sec === null ? null : sec / 60))
}

// ── Isochrones ─────────────────────────────────────────────────────

export interface IsochroneFeature {
  type: 'Feature'
  properties: { value: number } // seconds
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon
}
export interface IsochroneFeatureCollection {
  type: 'FeatureCollection'
  features: IsochroneFeature[]
}

/**
 * ORS returns NESTED isochrone polygons — the 60-min polygon contains the
 * 45/30/15-min ones. Painted as-is, the outermost band covers everything.
 * Cut each band into a ring (its polygon minus the next-smaller one) so
 * every zone shows only its own colour.
 */
function toRings(fc: IsochroneFeatureCollection): IsochroneFeatureCollection {
  const sorted = [...fc.features].sort((a, b) => a.properties.value - b.properties.value)
  const rings: IsochroneFeature[] = sorted.map((f, i) => {
    if (i === 0) return f
    try {
      const diff = turf.difference(
        turf.featureCollection([turf.feature(f.geometry), turf.feature(sorted[i - 1].geometry)]),
      )
      if (diff) return { ...f, geometry: diff.geometry }
    } catch {
      // fall through — worst case this band renders solid, as before
    }
    return f
  })
  return { type: 'FeatureCollection', features: rings }
}

/**
 * Free-flow drive-time isochrone RINGS around the work pin.
 * @param minutes thresholds in free-flow minutes (max 60 on free tier).
 */
export async function fetchIsochrones(
  origin: [number, number],
  minutes: number[],
): Promise<IsochroneFeatureCollection> {
  const body = {
    locations: [origin],
    range: minutes.map((m) => m * 60),
    range_type: 'time',
  }
  const raw = await orsFetch<IsochroneFeatureCollection>('/v2/isochrones/driving-car', {
    method: 'POST',
    headers: {
      Authorization: ORS_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  return toRings(raw)
}
