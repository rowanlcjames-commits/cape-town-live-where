/**
 * Combined value-score computation.
 *
 *   rentScore    = 1 - normalize(avgRent2Bed)   // cheaper is better
 *   commuteScore = 1 - normalize(peakMinutes)   // faster is better
 *   score        = (1 - w) * rentScore + w * commuteScore
 *
 * where w comes from the priority slider (0 = all rent, 1 = all commute)
 * and normalize() is min–max across all suburbs currently on the map.
 */

import type { CommuteCombine, Scenario, Suburb, SuburbComputed } from '../types'
import { peakFactorFor } from '../config/peakFactors'
import { SUBURB_ACTIVITIES, type ActivityId } from '../data/activities'

export interface ScoringInput {
  suburbs: Suburb[]
  /** Free-flow minutes per suburb id (from the ORS matrix); null = unknown. */
  freeFlowMinById: Map<string, number | null> | null
  /** Same, for the optional second work location. */
  freeFlowMinById2: Map<string, number | null> | null
  /** How the two commutes fold into one number (ignored with one pin). */
  combine: CommuteCombine
  scenario: Scenario
  /** Priority slider, 0 = all rent … 1 = all commute. */
  weight: number
  /** Activities the user cares about; empty = hobby scoring off. */
  selectedActivities: ActivityId[]
  /** How much the hobby score blends into the combined score (0–1). */
  hobbyWeight: number
  /** Optional filters; suburbs failing them are flagged, not removed. */
  maxRent: number | null
  maxCommuteMin: number | null
}

/**
 * Coverage of the user's selected activities in a suburb: mean rating / 3.
 * 1.0 = every selected activity is world-class on the doorstep.
 */
export function hobbyScoreFor(suburbId: string, selected: ActivityId[]): number | null {
  if (selected.length === 0) return null
  const ratings = SUBURB_ACTIVITIES[suburbId] ?? {}
  const sum = selected.reduce((acc, a) => acc + (ratings[a] ?? 0), 0)
  return sum / (3 * selected.length)
}

function minMax(values: number[]): { min: number; max: number } {
  return { min: Math.min(...values), max: Math.max(...values) }
}

/** Min–max normalise `v` to 0–1; returns 0.5 when the range is degenerate. */
function normalize(v: number, min: number, max: number): number {
  if (max <= min) return 0.5
  return (v - min) / (max - min)
}

/**
 * Compute rent/commute/combined scores for every suburb.
 * When no matrix data exists yet (no work pin), commuteScore is null and
 * the combined score falls back to rent-only so the map still renders.
 */
export function computeScores(input: ScoringInput): SuburbComputed[] {
  const {
    suburbs, freeFlowMinById, freeFlowMinById2, combine,
    scenario, weight, selectedActivities, hobbyWeight, maxRent, maxCommuteMin,
  } = input

  const rents = suburbs.map((s) => s.avgRent2Bed)
  const { min: rentMin, max: rentMax } = minMax(rents)

  // First pass: peak minutes per suburb (null when unknown/unreachable).
  // With two work pins the per-suburb value is the worst (or average) of
  // the two peak commutes; a pin whose data is missing is just ignored.
  const peakAById = new Map<string, number | null>()
  const peakBById = new Map<string, number | null>()
  const peakById = new Map<string, number | null>()
  for (const s of suburbs) {
    const factor = peakFactorFor(s, scenario)
    const freeA = freeFlowMinById?.get(s.id) ?? null
    const freeB = freeFlowMinById2?.get(s.id) ?? null
    const peakA = freeA === null ? null : freeA * factor
    const peakB = freeB === null ? null : freeB * factor
    peakAById.set(s.id, peakA)
    peakBById.set(s.id, peakB)
    const known = [peakA, peakB].filter((v): v is number => v !== null)
    peakById.set(
      s.id,
      known.length === 0
        ? null
        : combine === 'average'
          ? known.reduce((a, b) => a + b, 0) / known.length
          : Math.max(...known),
    )
  }
  const knownPeaks = [...peakById.values()].filter((v): v is number => v !== null)
  const peakRange = knownPeaks.length > 0 ? minMax(knownPeaks) : null

  return suburbs.map((s) => {
    const free = freeFlowMinById?.get(s.id) ?? null
    const peak = peakById.get(s.id) ?? null
    const rentScore = 1 - normalize(s.avgRent2Bed, rentMin, rentMax)
    const commuteScore =
      peak !== null && peakRange !== null ? 1 - normalize(peak, peakRange.min, peakRange.max) : null

    // Without commute data the combined score degrades to rent-only.
    const base =
      commuteScore !== null ? (1 - weight) * rentScore + weight * commuteScore : rentScore

    // Blend in the hobby score when the user has selected activities.
    const hobbyScore = hobbyScoreFor(s.id, selectedActivities)
    const score = hobbyScore !== null ? (1 - hobbyWeight) * base + hobbyWeight * hobbyScore : base

    const passesBudget = maxRent === null || s.avgRent2Bed <= maxRent
    // A suburb with unknown commute only fails the commute filter once we
    // actually know it is unreachable — unknown (no pin yet) always passes.
    const passesCommute = maxCommuteMin === null || peak === null || peak <= maxCommuteMin

    return {
      ...s,
      freeFlowMin: free,
      peakMin: peak,
      peakMinA: peakAById.get(s.id) ?? null,
      peakMinB: peakBById.get(s.id) ?? null,
      peakFactor: peakFactorFor(s, scenario),
      rentScore,
      commuteScore,
      hobbyScore,
      score,
      passesFilters: passesBudget && passesCommute,
    }
  })
}
