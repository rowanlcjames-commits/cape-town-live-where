/**
 * MapLibre map: choropleth of suburbs, optional isochrone bands, and a
 * draggable work pin.
 *
 * Interaction model:
 *  - "Drop pin" mode ON  → next map click places the work pin anywhere.
 *  - Otherwise, clicking a suburb opens a details popup, and clicking
 *    empty map (outside all suburbs) also moves the pin.
 *  - The pin marker itself is always draggable.
 */

import { useEffect, useRef } from 'react'
import maplibregl, { Map as MlMap, MapMouseEvent, Marker, Popup } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { WorkLocation } from '../types'
import {
  BASEMAP_STYLE_URL, COLOR_RAMP, DIMMED_OPACITY, FILL_OPACITY,
  ISOCHRONE_COLORS, ISOCHRONE_MINUTES, MAP_INITIAL, NO_DATA_COLOR,
} from '../config/display'
import type { IsochroneFeatureCollection } from '../lib/ors'
import type { ActivityEntry, SuburbFeatureProps } from '../lib/geometry'
import { SCHOOLS } from '../data/schools'

interface Props {
  suburbFC: GeoJSON.FeatureCollection
  isochroneFC: IsochroneFeatureCollection | null
  showIsochrones: boolean
  showSchools: boolean
  workLocation: WorkLocation | null
  workLocation2: WorkLocation | null
  /** Which pin the next map click places ('A' = work 1, 'B' = work 2). */
  pinTarget: 'A' | 'B' | null
  onSetPin: (loc: WorkLocation, which: 'A' | 'B') => void
  /** Called after a pin-mode click has been consumed. */
  onPinPlaced: () => void
}

const SCHOOL_COLORS = { public: '#2563eb', private: '#9333ea' }

const SCHOOLS_FC: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: SCHOOLS.map((s) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: s.coords },
    properties: { name: s.name, type: s.type, phase: s.phase },
  })),
}

const EMPTY_FC: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] }

/** MapLibre colour expression: viridis ramp over `value`, grey when null. */
function fillColorExpression(): maplibregl.ExpressionSpecification {
  const stops = COLOR_RAMP.flatMap(([pos, color]) => [pos, color])
  return [
    'case',
    ['==', ['typeof', ['get', 'value']], 'number'],
    ['interpolate', ['linear'], ['to-number', ['get', 'value']], ...stops],
    NO_DATA_COLOR,
  ] as unknown as maplibregl.ExpressionSpecification
}

/**
 * Feature properties that were `null` in the source GeoJSON can come back
 * from queryRenderedFeatures in mangled forms — always coerce.
 */
function numOrNull(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null
}
function fmtMin(v: number | null): string {
  return v === null ? '—' : `${Math.round(v)} min`
}
function fmtRand(v: number): string {
  return `R${Math.round(v).toLocaleString('en-ZA')}`
}
function pct(v: number | null): string {
  return v === null ? '—' : `${Math.round(v * 100)}%`
}

function parseActivities(raw: unknown): ActivityEntry[] {
  if (typeof raw !== 'string') return []
  try {
    const arr = JSON.parse(raw) as ActivityEntry[]
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

/** "•••" quality dots for an activity rating (1–3). */
function dots(rating: number): string {
  return '<span class="act-dots">' + '•'.repeat(Math.max(1, Math.min(3, rating))) + '</span>'
}

function popupHtml(p: SuburbFeatureProps): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const freeFlowMin = numOrNull(p.freeFlowMin)
  const peakMin = numOrNull(p.peakMin)
  const peakMinA = numOrNull(p.peakMinA)
  const peakMinB = numOrNull(p.peakMinB)
  const commuteScore = numOrNull(p.commuteScore)
  const hobbyScore = numOrNull(p.hobbyScore)
  const activities = parseActivities(p.activitiesJson)
  // With two work pins, show the per-pin breakdown; otherwise the classic rows.
  const commuteRows =
    peakMinB !== null
      ? `<tr><td>Work 1 peak</td><td>${fmtMin(peakMinA)}</td></tr>
         <tr><td>Work 2 peak</td><td>${fmtMin(peakMinB)}</td></tr>
         <tr><td>Combined</td><td><strong>${fmtMin(peakMin)}</strong> (×${p.peakFactor.toFixed(2)} ${esc(p.corridorLabel)})</td></tr>`
      : `<tr><td>Free-flow drive</td><td>${fmtMin(freeFlowMin)}</td></tr>
         <tr><td>Est. peak commute</td><td><strong>${fmtMin(peakMin)}</strong> (×${p.peakFactor.toFixed(2)} ${esc(p.corridorLabel)})</td></tr>`
  const activitiesHtml =
    activities.length > 0
      ? `<div class="popup-activities">${activities
          .map((a) => `<span title="${esc(a.label)}">${a.emoji} ${esc(a.label)} ${dots(a.rating)}</span>`)
          .join('')}</div>`
      : '<p class="popup-dimmed">No activity data for this suburb yet.</p>'
  return `
    <div class="suburb-popup">
      <h3>${esc(p.name)}</h3>
      <table>
        <tr><td>Avg 2-bed rent</td><td>${fmtRand(p.avgRent2Bed)}/mo</td></tr>
        ${commuteRows}
        <tr><td>Summer wind</td><td>💨 ${esc(p.windLabel)}</td></tr>
        <tr><td>Safety</td><td>🛡️ ${esc(p.safetyLabel)}</td></tr>
        <tr><td>Green space</td><td>🌳 ${p.parksCount} park${p.parksCount === 1 ? '' : 's'} · ${p.playgroundsCount} playground${p.playgroundsCount === 1 ? '' : 's'}</td></tr>
      </table>
      ${activitiesHtml}
      <div class="popup-scores">
        <span>Rent score ${pct(p.rentScore)}</span>
        <span>Commute score ${pct(commuteScore)}</span>
        ${hobbyScore !== null ? `<span>Lifestyle score ${pct(hobbyScore)}</span>` : ''}
        <span><strong>Combined ${pct(commuteScore === null ? null : p.score)}</strong></span>
      </div>
      ${p.dimmed ? '<p class="popup-dimmed">Outside your budget / commute limits.</p>' : ''}
      ${peakMin === null ? '<p class="popup-dimmed">Set a work location for commute estimates.</p>' : ''}
    </div>`
}

export function MapView({
  suburbFC, isochroneFC, showIsochrones, showSchools, workLocation, workLocation2, pinTarget, onSetPin, onPinPlaced,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MlMap | null>(null)
  const markerRef = useRef<Marker | null>(null)
  const marker2Ref = useRef<Marker | null>(null)
  const hoverPopupRef = useRef<Popup | null>(null)
  const hoveredIdRef = useRef<string | null>(null)
  const loadedRef = useRef(false)

  // Refs so map event handlers always see current values without re-binding.
  const pinTargetRef = useRef(pinTarget)
  pinTargetRef.current = pinTarget
  const onSetPinRef = useRef(onSetPin)
  onSetPinRef.current = onSetPin
  const onPinPlacedRef = useRef(onPinPlaced)
  onPinPlacedRef.current = onPinPlaced

  // ── Map initialisation (once) ────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: BASEMAP_STYLE_URL,
      center: MAP_INITIAL.center,
      zoom: MAP_INITIAL.zoom,
      attributionControl: { compact: true },
    })
    mapRef.current = map
    if (import.meta.env.DEV) {
      // Dev-only handle for debugging in the browser console.
      ;(window as unknown as Record<string, unknown>).__ctlwMap = map
    }
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')

    map.on('load', () => {
      map.addSource('suburbs', { type: 'geojson', data: EMPTY_FC, promoteId: 'id' })
      map.addSource('isochrones', { type: 'geojson', data: EMPTY_FC })

      map.addLayer({
        id: 'suburb-fill',
        type: 'fill',
        source: 'suburbs',
        paint: {
          'fill-color': fillColorExpression(),
          'fill-opacity': [
            'case',
            ['boolean', ['get', 'dimmed'], false], DIMMED_OPACITY,
            FILL_OPACITY,
          ],
        },
      })
      map.addLayer({
        id: 'suburb-outline',
        type: 'line',
        source: 'suburbs',
        paint: {
          'line-color': '#ffffff',
          'line-width': ['case', ['boolean', ['feature-state', 'hover'], false], 3, 0.8],
          'line-opacity': 0.9,
        },
      })
      // Isochrone bands sit above the choropleth with low opacity so both read.
      const isoColors: Array<string | number> = []
      ISOCHRONE_MINUTES.forEach((m, i) => isoColors.push(m * 60, ISOCHRONE_COLORS[i]))
      map.addLayer({
        id: 'isochrone-fill',
        type: 'fill',
        source: 'isochrones',
        layout: { visibility: 'none' },
        paint: {
          'fill-color': ['match', ['get', 'value'], ...isoColors, '#888888'] as unknown as maplibregl.ExpressionSpecification,
          // Bands are non-overlapping rings, so each zone reads as one colour.
          'fill-opacity': 0.25,
        },
      })
      map.addLayer({
        id: 'isochrone-line',
        type: 'line',
        source: 'isochrones',
        layout: { visibility: 'none' },
        paint: {
          'line-color': ['match', ['get', 'value'], ...isoColors, '#888888'] as unknown as maplibregl.ExpressionSpecification,
          'line-width': 1.5,
          'line-dasharray': [2, 1.5],
        },
      })

      // Schools overlay: dots coloured by type, labels at closer zooms.
      map.addSource('schools', { type: 'geojson', data: SCHOOLS_FC })
      map.addLayer({
        id: 'schools-circle',
        type: 'circle',
        source: 'schools',
        layout: { visibility: 'none' },
        paint: {
          'circle-radius': 5,
          'circle-color': [
            'match', ['get', 'type'],
            'public', SCHOOL_COLORS.public,
            SCHOOL_COLORS.private,
          ] as unknown as maplibregl.ExpressionSpecification,
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.5,
        },
      })
      map.addLayer({
        id: 'schools-label',
        type: 'symbol',
        source: 'schools',
        minzoom: 11,
        layout: {
          visibility: 'none',
          'text-field': ['get', 'name'],
          'text-size': 11,
          'text-offset': [0, 1.1],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: {
          'text-color': '#1f2937',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.5,
        },
      })
      map.on('click', 'schools-circle', (e) => {
        const f = e.features?.[0]
        if (!f) return
        e.preventDefault()
        const { name, type, phase } = f.properties as { name: string; type: string; phase: string }
        new maplibregl.Popup({ offset: 8 })
          .setLngLat(e.lngLat)
          .setHTML(
            `<div class="suburb-popup"><h3>🏫 ${name}</h3>` +
              `<p class="school-popup-meta">${type === 'public' ? 'Public (government)' : 'Private / independent'} · ${phase}</p>` +
              `<p class="popup-dimmed">Verify admission policy & fees with the school.</p></div>`,
          )
          .addTo(map)
      })
      map.on('mouseenter', 'schools-circle', () => { map.getCanvas().style.cursor = 'pointer' })
      map.on('mouseleave', 'schools-circle', () => { map.getCanvas().style.cursor = '' })

      // Hover: highlight + tooltip.
      const hoverPopup = new maplibregl.Popup({
        closeButton: false, closeOnClick: false, offset: 10, className: 'hover-tooltip',
      })
      hoverPopupRef.current = hoverPopup

      map.on('mousemove', 'suburb-fill', (e) => {
        const feature = e.features?.[0]
        if (!feature) return
        map.getCanvas().style.cursor = pinTargetRef.current ? 'crosshair' : 'pointer'
        const id = feature.properties.id as string
        if (hoveredIdRef.current !== null && hoveredIdRef.current !== id) {
          map.setFeatureState({ source: 'suburbs', id: hoveredIdRef.current }, { hover: false })
        }
        hoveredIdRef.current = id
        map.setFeatureState({ source: 'suburbs', id }, { hover: true })
        const p = feature.properties as unknown as SuburbFeatureProps
        const peakMin = numOrNull(p.peakMin)
        const peak = peakMin !== null ? `${Math.round(peakMin)} min peak` : 'set work pin'
        const activities = parseActivities(p.activitiesJson)
        const shown = activities.slice(0, 4)
        const more = activities.length - shown.length
        const actLine =
          shown.length > 0
            ? `<br/><span class="tooltip-activities">${shown
                .map((a) => `${a.emoji} ${a.label}`)
                .join(' · ')}${more > 0 ? ` · +${more} more` : ''}</span>`
            : ''
        hoverPopup
          .setLngLat(e.lngLat)
          .setHTML(`<strong>${p.name}</strong><br/>${fmtRand(p.avgRent2Bed)}/mo · ${peak}${actLine}`)
          .addTo(map)
      })
      map.on('mouseleave', 'suburb-fill', () => {
        map.getCanvas().style.cursor = ''
        if (hoveredIdRef.current !== null) {
          map.setFeatureState({ source: 'suburbs', id: hoveredIdRef.current }, { hover: false })
          hoveredIdRef.current = null
        }
        hoverPopup.remove()
      })

      // Click: pin mode → place targeted pin; suburb → popup; empty map → move pin 1.
      map.on('click', (e: MapMouseEvent) => {
        if (e.defaultPrevented) return // a school pin consumed this click
        const features = map.queryRenderedFeatures(e.point, { layers: ['suburb-fill'] })
        const target = pinTargetRef.current
        if (target) {
          onSetPinRef.current({ lng: e.lngLat.lng, lat: e.lngLat.lat }, target)
          onPinPlacedRef.current()
          return
        }
        if (features.length === 0) {
          onSetPinRef.current({ lng: e.lngLat.lng, lat: e.lngLat.lat }, 'A')
          return
        }
        const p = features[0].properties as unknown as SuburbFeatureProps
        hoverPopup.remove()
        new maplibregl.Popup({ offset: 8, maxWidth: '320px' })
          .setLngLat(e.lngLat)
          .setHTML(popupHtml(p))
          .addTo(map)
      })

      loadedRef.current = true
      // Push whatever data arrived before the style finished loading.
      map.fire('ctlw:ready')
    })

    return () => {
      map.remove()
      mapRef.current = null
      loadedRef.current = false
    }
  }, [])

  // ── Keep suburb data in sync ─────────────────────────────────
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const apply = () => {
      const src = map.getSource('suburbs') as maplibregl.GeoJSONSource | undefined
      src?.setData(suburbFC)
    }
    if (loadedRef.current) apply()
    else map.once('ctlw:ready', apply)
  }, [suburbFC])

  // ── Keep isochrone data / visibility in sync ─────────────────
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const apply = () => {
      const src = map.getSource('isochrones') as maplibregl.GeoJSONSource | undefined
      src?.setData(isochroneFC ?? EMPTY_FC)
      const vis = showIsochrones && isochroneFC ? 'visible' : 'none'
      for (const layer of ['isochrone-fill', 'isochrone-line']) {
        if (map.getLayer(layer)) map.setLayoutProperty(layer, 'visibility', vis)
      }
    }
    if (loadedRef.current) apply()
    else map.once('ctlw:ready', apply)
  }, [isochroneFC, showIsochrones])

  // ── Schools overlay visibility ───────────────────────────────
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const apply = () => {
      const vis = showSchools ? 'visible' : 'none'
      for (const layer of ['schools-circle', 'schools-label']) {
        if (map.getLayer(layer)) map.setLayoutProperty(layer, 'visibility', vis)
      }
    }
    if (loadedRef.current) apply()
    else map.once('ctlw:ready', apply)
  }, [showSchools])

  // ── Work pin markers (1 = red, 2 = blue) ─────────────────────
  function syncMarker(
    ref: React.MutableRefObject<Marker | null>,
    loc: WorkLocation | null,
    which: 'A' | 'B',
    color: string,
  ) {
    const map = mapRef.current
    if (!map) return
    if (!loc) {
      ref.current?.remove()
      ref.current = null
      return
    }
    if (!ref.current) {
      const marker = new maplibregl.Marker({ draggable: true, color })
        .setLngLat([loc.lng, loc.lat])
        .addTo(map)
      marker.on('dragend', () => {
        const pos = marker.getLngLat()
        onSetPinRef.current({ lng: pos.lng, lat: pos.lat }, which)
      })
      ref.current = marker
    } else {
      const cur = ref.current.getLngLat()
      if (Math.abs(cur.lng - loc.lng) > 1e-9 || Math.abs(cur.lat - loc.lat) > 1e-9) {
        ref.current.setLngLat([loc.lng, loc.lat])
      }
    }
  }
  useEffect(() => syncMarker(markerRef, workLocation, 'A', '#e11d48'), [workLocation])
  useEffect(() => syncMarker(marker2Ref, workLocation2, 'B', '#2563eb'), [workLocation2])

  // Fly to a searched location.
  useEffect(() => {
    const map = mapRef.current
    if (map && workLocation?.label) {
      map.flyTo({ center: [workLocation.lng, workLocation.lat], zoom: Math.max(map.getZoom(), 11) })
    }
  }, [workLocation])
  useEffect(() => {
    const map = mapRef.current
    if (map && workLocation2?.label) {
      map.flyTo({ center: [workLocation2.lng, workLocation2.lat], zoom: Math.max(map.getZoom(), 11) })
    }
  }, [workLocation2])

  // Crosshair cursor everywhere while placing a pin.
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.getCanvas().style.cursor = pinTarget ? 'crosshair' : ''
  }, [pinTarget])

  return <div ref={containerRef} className="map-container" />
}
