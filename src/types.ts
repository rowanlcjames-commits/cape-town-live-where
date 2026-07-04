/** Shared domain types for Cape Town Live-Where. */

/** Broad area groupings used for rent data and default congestion corridors. */
export type SuburbGroup =
  | 'Southern'
  | 'SouthPeninsula'
  | 'Northern'
  | 'Helderberg'
  | 'Stellenbosch'
  | 'CityBowl'
  | 'AtlanticSeaboard'
  | 'WestCoast'

/** Congestion corridor keys — see src/config/peakFactors.ts for the values. */
export type CorridorKey =
  | 'N1_NORTHERN'
  | 'N2_HELDERBERG'
  | 'R300'
  | 'M3_SOUTHERN'
  | 'SOUTH_PENINSULA'
  | 'R27_WEST_COAST'
  | 'STELLENBOSCH'
  | 'CITY_BOWL_ATLANTIC'

/** A suburb as stored in the editable seed data (src/data/suburbs.ts). */
export interface Suburb {
  id: string
  name: string
  group: SuburbGroup
  /**
   * Optional per-suburb corridor override. When omitted, the corridor is
   * derived from `group` (see GROUP_TO_CORRIDOR in peakFactors.ts).
   * e.g. Kuils River sits on the R300, not the N1.
   */
  corridor?: CorridorKey
  /** Placeholder average monthly rent for a 2-bed apartment, in ZAR. */
  avgRent2Bed: number
  /** Suburb centroid, [lng, lat]. */
  center: [number, number]
}

/** Peak-traffic scenario selected by the user. */
export type Scenario = 'am' | 'pm' | 'offpeak'

/** How two work-location commutes fold into one number per suburb. */
export type CommuteCombine = 'worst' | 'average'

/** Which metric the choropleth is colouring by. */
export type MapMetric = 'score' | 'time' | 'rent' | 'hobby' | 'wind' | 'safety' | 'parks'

/** A suburb with everything computed for the current app state. */
export interface SuburbComputed extends Suburb {
  /** Free-flow ORS driving minutes from work pin 1. null = not yet known. */
  freeFlowMin: number | null
  /**
   * Combined peak minutes for the current scenario. With one work pin
   * this is that pin's peak time; with two it's the worst/average of
   * both (user's choice).
   */
  peakMin: number | null
  /** Peak minutes to work pin 1 / pin 2 individually (null = no data). */
  peakMinA: number | null
  peakMinB: number | null
  /** Congestion multiplier applied for the current scenario. */
  peakFactor: number
  /** 0–1, higher = cheaper. */
  rentScore: number
  /** 0–1, higher = faster. null until a work pin is set. */
  commuteScore: number | null
  /**
   * 0–1 coverage of the user's selected activities (1 = everything ticked
   * is world-class on the doorstep). null when no activities are selected.
   */
  hobbyScore: number | null
  /** Combined weighted score, 0–1, higher = better. */
  score: number
  /** False when the suburb fails the budget and/or max-commute filter. */
  passesFilters: boolean
}

/** A work location chosen by search or by pin. */
export interface WorkLocation {
  lng: number
  lat: number
  /** Human-readable label (from geocoding) if available. */
  label?: string
}

/** Result row from ORS geocode autocomplete. */
export interface GeocodeResult {
  label: string
  lng: number
  lat: number
}

/** Status of an async ORS request. */
export type OrsStatus =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready' }
  | { kind: 'error'; message: string }
