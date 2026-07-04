/**
 * Hooks that load ORS data for the current work pin:
 *  - useMatrix: free-flow minutes to every suburb (one Matrix API call)
 *  - useIsochrones: drive-time bands around the pin (optional overlay)
 *
 * Both debounce the pin (so dragging doesn't spam ORS) and cache results
 * per pin position.
 */

import { useEffect, useRef, useState } from 'react'
import type { OrsStatus, WorkLocation } from '../types'
import { SUBURBS } from '../data/suburbs'
import { ORS_DEBOUNCE_MS, ISOCHRONE_MINUTES } from '../config/display'
import { fetchIsochrones, matrixDurationsMin, OrsError, type IsochroneFeatureCollection } from '../lib/ors'
import { PinCache } from '../lib/cache'
import { useDebouncedValue } from './useDebouncedValue'

const matrixCache = new PinCache<Map<string, number | null>>()
const isochroneCache = new PinCache<IsochroneFeatureCollection>()

function errorMessage(err: unknown): string {
  if (err instanceof OrsError) return err.message
  return 'Unexpected error talking to OpenRouteService.'
}

export interface MatrixState {
  status: OrsStatus
  /** Free-flow minutes per suburb id; null until first successful load. */
  freeFlowMinById: Map<string, number | null> | null
}

/** Free-flow driving minutes from the work pin to every suburb centroid. */
export function useMatrix(pin: WorkLocation | null): MatrixState {
  const debouncedPin = useDebouncedValue(pin, ORS_DEBOUNCE_MS)
  const [state, setState] = useState<MatrixState>({ status: { kind: 'idle' }, freeFlowMinById: null })
  const requestSeq = useRef(0)

  useEffect(() => {
    if (!debouncedPin) return
    const cached = matrixCache.get(debouncedPin.lng, debouncedPin.lat)
    if (cached) {
      setState({ status: { kind: 'ready' }, freeFlowMinById: cached })
      return
    }
    const seq = ++requestSeq.current
    setState((prev) => ({ ...prev, status: { kind: 'loading' } }))
    matrixDurationsMin([debouncedPin.lng, debouncedPin.lat], SUBURBS.map((s) => s.center))
      .then((minutes) => {
        if (seq !== requestSeq.current) return // stale response
        const byId = new Map<string, number | null>()
        SUBURBS.forEach((s, i) => byId.set(s.id, minutes[i] ?? null))
        matrixCache.set(debouncedPin.lng, debouncedPin.lat, byId)
        setState({ status: { kind: 'ready' }, freeFlowMinById: byId })
      })
      .catch((err: unknown) => {
        if (seq !== requestSeq.current) return
        setState((prev) => ({ ...prev, status: { kind: 'error', message: errorMessage(err) } }))
      })
  }, [debouncedPin])

  return state
}

export interface IsochroneState {
  status: OrsStatus
  collection: IsochroneFeatureCollection | null
}

/**
 * Drive-time isochrones around the pin. Only fetched while `enabled`
 * (the "Travel-time bands" toggle) to save free-tier quota.
 */
export function useIsochrones(pin: WorkLocation | null, enabled: boolean): IsochroneState {
  const debouncedPin = useDebouncedValue(pin, ORS_DEBOUNCE_MS)
  const [state, setState] = useState<IsochroneState>({ status: { kind: 'idle' }, collection: null })
  const requestSeq = useRef(0)

  useEffect(() => {
    if (!enabled || !debouncedPin) return
    const cached = isochroneCache.get(debouncedPin.lng, debouncedPin.lat)
    if (cached) {
      setState({ status: { kind: 'ready' }, collection: cached })
      return
    }
    const seq = ++requestSeq.current
    setState((prev) => ({ ...prev, status: { kind: 'loading' } }))
    fetchIsochrones([debouncedPin.lng, debouncedPin.lat], ISOCHRONE_MINUTES)
      .then((fc) => {
        if (seq !== requestSeq.current) return
        isochroneCache.set(debouncedPin.lng, debouncedPin.lat, fc)
        setState({ status: { kind: 'ready' }, collection: fc })
      })
      .catch((err: unknown) => {
        if (seq !== requestSeq.current) return
        setState((prev) => ({ ...prev, status: { kind: 'error', message: errorMessage(err) } }))
      })
  }, [debouncedPin, enabled])

  return state
}
