/**
 * ============================================================
 * DISPLAY / SCORING TUNABLES — EDIT ME
 * ============================================================
 * Colour scales, isochrone thresholds and map defaults all live here.
 */

/** Initial map view (greater Cape Town). */
export const MAP_INITIAL = {
  center: [18.55, -33.95] as [number, number],
  zoom: 9.6,
}

/** OpenFreeMap "Liberty" style — no API key required. */
export const BASEMAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty'

/**
 * Red→yellow→green ramp (RdYlGn): harsh dark red = worst,
 * deep green = best. Every layer is normalised so higher = better,
 * so the same ramp reads consistently on rent, time and score.
 * Positions are 0–1 values of the metric being displayed.
 * Edit freely — any list of [position, cssColor] stops works.
 */
export const COLOR_RAMP: Array<[number, string]> = [
  [0.0, '#a50026'], // worst — dark harsh red
  [0.25, '#f46d43'],
  [0.5, '#fee08b'],
  [0.75, '#a6d96a'],
  [1.0, '#1a9850'], // best — deep green
]

/** Fill colour for suburbs with no data yet (e.g. no work pin set). */
export const NO_DATA_COLOR = '#9ca3af'

/** Opacity of the choropleth fill for suburbs passing the filters. */
export const FILL_OPACITY = 0.72
/** Opacity for suburbs that FAIL the budget / max-commute filters (dimmed). */
export const DIMMED_OPACITY = 0.12

/**
 * Isochrone thresholds in FREE-FLOW minutes. Labels in the UI are scaled
 * by the average peak factor of the selected scenario.
 */
export const ISOCHRONE_MINUTES = [15, 30, 45, 60]

/** Colours of the isochrone bands, inner (close) → outer (far). */
export const ISOCHRONE_COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444']

/** Fallback radius (km) for suburbs missing an OSM boundary polygon. */
export const FALLBACK_CIRCLE_KM = 2

/** Debounce (ms) applied before firing ORS matrix / isochrone requests. */
export const ORS_DEBOUNCE_MS = 600

/** Default UI values. */
export const DEFAULTS = {
  /** Priority slider: 0 = all rent, 1 = all commute. */
  weight: 0.5,
  /** How much selected hobbies blend into the combined score (0–1). */
  hobbyWeight: 0.3,
  scenario: 'am' as const,
  metric: 'score' as const,
}
