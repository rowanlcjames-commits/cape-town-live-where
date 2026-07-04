/**
 * ============================================================
 * PEAK-TRAFFIC CONGESTION MULTIPLIERS — EDIT ME
 * ============================================================
 *
 * Open-source routing (OpenRouteService) has no live or historical
 * traffic data, so this app approximates peak-hour driving times as:
 *
 *     peakMinutes = freeFlowMinutes × peakFactor
 *
 * The factors below are rough, editable estimates of how much slower
 * a typical morning-peak (AM inbound) trip is on each major Cape Town
 * commuter corridor, compared with free-flow. They are NOT measured
 * data — tune them to match your own experience.
 *
 * Scenario handling:
 *  - Morning (AM, inbound to work):  factor as listed below
 *  - Evening (PM, outbound):         ~0.9 × the AM factor (evening peak
 *                                    is typically slightly lighter),
 *                                    floored at 1.0
 *  - Off-peak:                       1.0 (free-flow, no congestion)
 */

import type { CorridorKey, Scenario, Suburb, SuburbGroup } from '../types'

interface CorridorConfig {
  /** Human-readable corridor name shown in popups. */
  label: string
  /** AM-peak congestion multiplier (≥ 1). */
  amFactor: number
}

export const PEAK_FACTORS: Record<CorridorKey, CorridorConfig> = {
  // N1 inbound from Bellville / Durbanville / Brackenfell / Parow —
  // one of the most congested corridors in the country at 07:00–08:30.
  N1_NORTHERN: { label: 'N1 / Northern suburbs', amFactor: 1.7 },

  // N2 from the Helderberg basin (Somerset West, Strand, Gordon's Bay).
  // Long distance + persistent bottlenecks near the airport.
  N2_HELDERBERG: { label: 'N2 / Helderberg', amFactor: 1.8 },

  // R300 feeder corridor (Kuils River, Blue Downs) joining the N1/N2.
  R300: { label: 'R300 corridor', amFactor: 1.7 },

  // M3 from the Southern suburbs (Rondebosch, Claremont, Wynberg, Tokai).
  // Congested but somewhat steadier than the N-routes.
  M3_SOUTHERN: { label: 'M3 / Southern suburbs', amFactor: 1.6 },

  // Deep South / False Bay coast (Muizenberg, Fish Hoek, Kommetjie,
  // Simon's Town) via Ou Kaapse Weg, Boyes Drive or Main Road — long
  // trips with single-lane bottlenecks; Hout Bay (Constantia Nek) too.
  SOUTH_PENINSULA: { label: 'South Peninsula (M3/Ou Kaapse Weg)', amFactor: 1.7 },

  // R27 / Otto du Plessis from Table View, Blouberg, Milnerton, Parklands.
  R27_WEST_COAST: { label: 'West Coast / R27', amFactor: 1.7 },

  // R44 / R310 out of Stellenbosch. Peaky around the town itself but the
  // rural stretches flow better.
  STELLENBOSCH: { label: 'Stellenbosch (R44/R310)', amFactor: 1.5 },

  // Short intra-city trips: City Bowl & Atlantic Seaboard.
  CITY_BOWL_ATLANTIC: { label: 'City Bowl / Atlantic Seaboard', amFactor: 1.3 },
}

/**
 * Default corridor for each suburb group. Individual suburbs can override
 * this with their own `corridor` field in src/data/suburbs.ts
 * (e.g. Kuils River is grouped "Northern" but travels via the R300).
 */
export const GROUP_TO_CORRIDOR: Record<SuburbGroup, CorridorKey> = {
  Northern: 'N1_NORTHERN',
  Helderberg: 'N2_HELDERBERG',
  Southern: 'M3_SOUTHERN',
  SouthPeninsula: 'SOUTH_PENINSULA',
  WestCoast: 'R27_WEST_COAST',
  Stellenbosch: 'STELLENBOSCH',
  CityBowl: 'CITY_BOWL_ATLANTIC',
  AtlanticSeaboard: 'CITY_BOWL_ATLANTIC',
}

/** Multiplier applied to the AM factor per scenario (see file header). */
export const SCENARIO_SCALE: Record<Scenario, number> = {
  am: 1.0,
  pm: 0.9,
  offpeak: 0, // sentinel: off-peak always resolves to factor 1.0 below
}

/** Resolve the congestion corridor for a suburb. */
export function corridorFor(suburb: Suburb): CorridorKey {
  return suburb.corridor ?? GROUP_TO_CORRIDOR[suburb.group]
}

/** The effective congestion multiplier for a suburb under a scenario. */
export function peakFactorFor(suburb: Suburb, scenario: Scenario): number {
  if (scenario === 'offpeak') return 1.0
  const am = PEAK_FACTORS[corridorFor(suburb)].amFactor
  // Evening peak ≈ 90% of the morning factor, never below free-flow.
  return Math.max(1.0, am * SCENARIO_SCALE[scenario])
}

/** Average effective factor across all suburbs — used to label isochrones. */
export function averagePeakFactor(suburbs: Suburb[], scenario: Scenario): number {
  if (suburbs.length === 0) return 1.0
  const sum = suburbs.reduce((acc, s) => acc + peakFactorFor(s, scenario), 0)
  return sum / suburbs.length
}
