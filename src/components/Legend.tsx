/**
 * Colour-ramp legend for the active choropleth metric, plus isochrone
 * band labels when the travel-time bands overlay is on.
 */

import type { MapMetric } from '../types'
import { COLOR_RAMP, ISOCHRONE_COLORS, ISOCHRONE_MINUTES } from '../config/display'

interface Props {
  metric: MapMetric
  /** Min/max of the raw values behind the ramp, for end labels. */
  rentRange: [number, number]
  peakRange: [number, number] | null
  /** Whether the user has selected any hobby activities. */
  hobbyActive: boolean
  showIsochrones: boolean
  showSchools: boolean
  /** Average peak factor — used to express isochrone labels in peak minutes. */
  avgPeakFactor: number
}

const METRIC_TITLES: Record<MapMetric, string> = {
  score: 'Combined value score',
  time: 'Estimated peak commute',
  rent: 'Avg 2-bed rent',
  hobby: 'Lifestyle (hobby) score',
  wind: 'Summer wind (south-easter)',
  safety: 'Relative safety',
  parks: 'Parks & playgrounds density',
}

function fmtRand(v: number): string {
  return `R${Math.round(v).toLocaleString('en-ZA')}`
}

export function Legend({ metric, rentRange, peakRange, hobbyActive, showIsochrones, showSchools, avgPeakFactor }: Props) {
  const gradient = `linear-gradient(to right, ${COLOR_RAMP.map(
    ([pos, color]) => `${color} ${pos * 100}%`,
  ).join(', ')})`

  // The ramp always runs worse → better; label endpoints per metric.
  let left = 'Worse'
  let right = 'Better'
  if (metric === 'rent') {
    left = fmtRand(rentRange[1]) // expensive end
    right = fmtRand(rentRange[0]) // cheap end
  } else if (metric === 'time' && peakRange) {
    left = `${Math.round(peakRange[1])} min`
    right = `${Math.round(peakRange[0])} min`
  } else if (metric === 'score') {
    left = 'Low value'
    right = 'High value'
  } else if (metric === 'hobby') {
    left = 'Few of your activities'
    right = 'All on your doorstep'
  } else if (metric === 'wind') {
    left = 'Wind-blasted'
    right = 'Sheltered'
  } else if (metric === 'safety') {
    left = 'Higher crime'
    right = 'Safer (relative)'
  } else if (metric === 'parks') {
    left = 'Few green spaces'
    right = 'Park-rich'
  }

  return (
    <div className="legend">
      <div className="legend-title">{METRIC_TITLES[metric]}</div>
      <div className="legend-bar" style={{ background: gradient }} />
      <div className="legend-labels">
        <span>{left}</span>
        <span>{right}</span>
      </div>
      {metric === 'score' && !peakRange && (
        <p className="legend-hint">Showing rent only — set a work location to include commute.</p>
      )}
      {metric === 'time' && !peakRange && (
        <p className="legend-hint">Set a work location to see commute colours.</p>
      )}
      {metric === 'hobby' && !hobbyActive && (
        <p className="legend-hint">Tick some activities under "Lifestyle &amp; hobbies" to colour this layer.</p>
      )}
      {metric === 'wind' && (
        <p className="legend-hint">
          Estimated exposure to the summer south-easter (Nov–Feb), not measured wind data.
        </p>
      )}
      {metric === 'safety' && (
        <p className="legend-hint">
          Rough, relative estimates from SAPS precinct patterns — precincts are far bigger than
          suburbs. Verify at saps.gov.za before deciding.
        </p>
      )}
      {metric === 'parks' && (
        <p className="legend-hint">
          Parks + playgrounds per km², counted from OpenStreetMap. Excludes mountains and
          beaches — it measures neighbourhood green space, not wilderness access.
        </p>
      )}
      {showSchools && (
        <div className="legend-isochrones">
          <div className="legend-title">Schools</div>
          <div className="legend-iso-row">
            <span className="legend-iso-swatch legend-dot" style={{ background: '#2563eb' }} />
            <span>Public (government / Model C)</span>
          </div>
          <div className="legend-iso-row">
            <span className="legend-iso-swatch legend-dot" style={{ background: '#9333ea' }} />
            <span>Private / independent</span>
          </div>
        </div>
      )}
      {showIsochrones && (
        <div className="legend-isochrones">
          <div className="legend-title">Travel-time bands (from work)</div>
          {ISOCHRONE_MINUTES.map((m, i) => (
            <div key={m} className="legend-iso-row">
              <span className="legend-iso-swatch" style={{ background: ISOCHRONE_COLORS[i] }} />
              <span>
                ≤ {m} min free-flow (≈ {Math.round(m * avgPeakFactor)} min peak)
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
