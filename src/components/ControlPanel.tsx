/**
 * Left control panel (bottom sheet on mobile): work location, scenario,
 * priority slider, filters, layer toggles, legend and status/disclaimers.
 */

import { useState } from 'react'
import type { CommuteCombine, MapMetric, OrsStatus, Scenario, WorkLocation } from '../types'
import { ACTIVITIES, ACTIVITY_IDS, type ActivityId } from '../data/activities'
import { hasOrsKey } from '../lib/ors'
import { SearchBox } from './SearchBox'
import { Legend } from './Legend'

export interface ControlPanelProps {
  workLocation: WorkLocation | null
  onSelectWorkLocation: (loc: WorkLocation) => void
  workLocation2: WorkLocation | null
  onSelectWorkLocation2: (loc: WorkLocation | null) => void
  pinTarget: 'A' | 'B' | null
  onPinTargetChange: (t: 'A' | 'B' | null) => void
  combine: CommuteCombine
  onCombineChange: (c: CommuteCombine) => void
  scenario: Scenario
  onScenarioChange: (s: Scenario) => void
  weight: number
  onWeightChange: (w: number) => void
  selectedActivities: ActivityId[]
  onSelectedActivitiesChange: (a: ActivityId[]) => void
  hobbyWeight: number
  onHobbyWeightChange: (w: number) => void
  maxRent: number | null
  onMaxRentChange: (v: number | null) => void
  maxCommute: number | null
  onMaxCommuteChange: (v: number | null) => void
  metric: MapMetric
  onMetricChange: (m: MapMetric) => void
  showIsochrones: boolean
  onShowIsochronesChange: (v: boolean) => void
  showSchools: boolean
  onShowSchoolsChange: (v: boolean) => void
  matrixStatus: OrsStatus
  isochroneStatus: OrsStatus
  rentRange: [number, number]
  peakRange: [number, number] | null
  avgPeakFactor: number
  collapsed: boolean
  onToggleCollapsed: () => void
}

const SCENARIOS: Array<{ value: Scenario; label: string }> = [
  { value: 'am', label: 'Morning (inbound to work)' },
  { value: 'pm', label: 'Evening (outbound)' },
  { value: 'offpeak', label: 'Off-peak' },
]

const METRICS: Array<{ value: MapMetric; label: string }> = [
  { value: 'score', label: 'Combined' },
  { value: 'time', label: 'Travel time' },
  { value: 'rent', label: 'Rent' },
  { value: 'hobby', label: 'Lifestyle' },
  { value: 'wind', label: '💨 Wind' },
  { value: 'safety', label: '🛡️ Safety' },
  { value: 'parks', label: '🌳 Parks' },
]

function numOrNull(raw: string): number | null {
  const n = Number(raw)
  return raw.trim() === '' || Number.isNaN(n) || n <= 0 ? null : n
}

export function ControlPanel(props: ControlPanelProps) {
  const {
    workLocation, onSelectWorkLocation, workLocation2, onSelectWorkLocation2,
    pinTarget, onPinTargetChange, combine, onCombineChange,
    scenario, onScenarioChange, weight, onWeightChange,
    selectedActivities, onSelectedActivitiesChange, hobbyWeight, onHobbyWeightChange,
    maxRent, onMaxRentChange, maxCommute, onMaxCommuteChange,
    metric, onMetricChange, showIsochrones, onShowIsochronesChange,
    showSchools, onShowSchoolsChange,
    matrixStatus, isochroneStatus, rentRange, peakRange, avgPeakFactor,
    collapsed, onToggleCollapsed,
  } = props

  const [showSecondWork, setShowSecondWork] = useState(false)
  const secondVisible = showSecondWork || workLocation2 !== null

  const loading = matrixStatus.kind === 'loading' || isochroneStatus.kind === 'loading'
  const error =
    matrixStatus.kind === 'error'
      ? matrixStatus.message
      : isochroneStatus.kind === 'error'
        ? isochroneStatus.message
        : null

  return (
    <aside className={`panel ${collapsed ? 'panel-collapsed' : ''}`}>
      <header className="panel-header">
        <h1>Cape Town Live-Where</h1>
        <button
          type="button"
          className="panel-toggle"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand controls' : 'Collapse controls'}
        >
          {collapsed ? '☰' : '✕'}
        </button>
      </header>

      {!collapsed && (
        <div className="panel-body">
          {!hasOrsKey() && (
            <div className="banner banner-error">
              <strong>No OpenRouteService key.</strong> Copy <code>.env.example</code> to{' '}
              <code>.env</code>, add your free key from{' '}
              <a href="https://openrouteservice.org/dev/#/signup" target="_blank" rel="noreferrer">
                openrouteservice.org
              </a>
              , then restart the dev server. Rent colours still work without it.
            </div>
          )}

          <section>
            <h2>1. Work location</h2>
            <SearchBox workLocation={workLocation} onSelect={onSelectWorkLocation} />
            <button
              type="button"
              className={`pin-button ${pinTarget === 'A' ? 'active' : ''}`}
              onClick={() => onPinTargetChange(pinTarget === 'A' ? null : 'A')}
            >
              {pinTarget === 'A' ? 'Click the map to drop the pin…' : '📍 Drop pin on map'}
            </button>
            <p className="hint">You can also drag the pin once placed.</p>

            {!secondVisible ? (
              <button type="button" className="link-button" onClick={() => setShowSecondWork(true)}>
                + Add a second work location (e.g. partner)
              </button>
            ) : (
              <div className="second-work">
                <div className="second-work-head">
                  <h3>Second work location</h3>
                  <button
                    type="button"
                    className="link-button"
                    onClick={() => {
                      onSelectWorkLocation2(null)
                      setShowSecondWork(false)
                      if (pinTarget === 'B') onPinTargetChange(null)
                    }}
                  >
                    Remove
                  </button>
                </div>
                <SearchBox
                  workLocation={workLocation2}
                  onSelect={onSelectWorkLocation2}
                  placeholder="Search partner's work address…"
                />
                <button
                  type="button"
                  className={`pin-button pin-button-b ${pinTarget === 'B' ? 'active' : ''}`}
                  onClick={() => onPinTargetChange(pinTarget === 'B' ? null : 'B')}
                >
                  {pinTarget === 'B' ? 'Click the map to drop pin 2…' : '📍 Drop pin 2 on map'}
                </button>
                {workLocation && workLocation2 && (
                  <div className="combine-row">
                    <span className="hint">Score suburbs by:</span>
                    <label className="radio-row">
                      <input
                        type="radio"
                        name="combine"
                        checked={combine === 'worst'}
                        onChange={() => onCombineChange('worst')}
                      />
                      Longest of the two commutes
                    </label>
                    <label className="radio-row">
                      <input
                        type="radio"
                        name="combine"
                        checked={combine === 'average'}
                        onChange={() => onCombineChange('average')}
                      />
                      Average of the two
                    </label>
                  </div>
                )}
              </div>
            )}
          </section>

          <section>
            <h2>2. Peak scenario</h2>
            {SCENARIOS.map((s) => (
              <label key={s.value} className="radio-row">
                <input
                  type="radio"
                  name="scenario"
                  checked={scenario === s.value}
                  onChange={() => onScenarioChange(s.value)}
                />
                {s.label}
              </label>
            ))}
            <p className="hint">⚠️ Peak times are estimated from typical congestion, not live traffic.</p>
          </section>

          <section>
            <h2>3. Priority</h2>
            <div className="slider-labels">
              <span>Cheaper rent</span>
              <span>Shorter commute</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={weight}
              onChange={(e) => onWeightChange(Number(e.target.value))}
              aria-label="Priority between cheaper rent and shorter commute"
            />
          </section>

          <section>
            <h2>4. Lifestyle &amp; hobbies</h2>
            <p className="hint" style={{ marginTop: 0, marginBottom: 6 }}>
              Tick what you love doing — suburbs are scored by how well they cover it.
            </p>
            <div className="activity-grid">
              {ACTIVITY_IDS.map((id) => {
                const active = selectedActivities.includes(id)
                return (
                  <button
                    key={id}
                    type="button"
                    className={`chip ${active ? 'active' : ''}`}
                    aria-pressed={active}
                    onClick={() =>
                      onSelectedActivitiesChange(
                        active
                          ? selectedActivities.filter((a) => a !== id)
                          : [...selectedActivities, id],
                      )
                    }
                  >
                    {ACTIVITIES[id].emoji} {ACTIVITIES[id].label}
                  </button>
                )
              })}
            </div>
            {selectedActivities.length > 0 && (
              <>
                <div className="slider-labels" style={{ marginTop: 10 }}>
                  <span>Rent &amp; commute only</span>
                  <span>Lifestyle matters a lot</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={hobbyWeight}
                  onChange={(e) => onHobbyWeightChange(Number(e.target.value))}
                  aria-label="How much lifestyle counts in the combined score"
                />
              </>
            )}
          </section>

          <section>
            <h2>5. Filters (optional)</h2>
            <label className="field-row">
              Max rent (R/month)
              <input
                type="number"
                min={0}
                step={500}
                placeholder="e.g. 14000"
                value={maxRent ?? ''}
                onChange={(e) => onMaxRentChange(numOrNull(e.target.value))}
              />
            </label>
            <label className="field-row">
              Max commute (min)
              <input
                type="number"
                min={0}
                step={5}
                placeholder="e.g. 45"
                value={maxCommute ?? ''}
                onChange={(e) => onMaxCommuteChange(numOrNull(e.target.value))}
              />
            </label>
            <p className="hint">Suburbs outside your limits are dimmed, not hidden.</p>
          </section>

          <section>
            <h2>6. Map layer</h2>
            <div className="metric-toggle">
              {METRICS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  className={metric === m.value ? 'active' : ''}
                  onClick={() => onMetricChange(m.value)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <label className="radio-row">
              <input
                type="checkbox"
                checked={showIsochrones}
                onChange={(e) => onShowIsochronesChange(e.target.checked)}
              />
              Travel-time bands (from work location 1)
            </label>
            <label className="radio-row">
              <input
                type="checkbox"
                checked={showSchools}
                onChange={(e) => onShowSchoolsChange(e.target.checked)}
              />
              🏫 Schools (well-known public &amp; private)
            </label>
          </section>

          {loading && <div className="banner banner-info">Calculating drive times…</div>}
          {error && <div className="banner banner-error">{error}</div>}

          <Legend
            metric={metric}
            rentRange={rentRange}
            peakRange={peakRange}
            hobbyActive={selectedActivities.length > 0}
            showIsochrones={showIsochrones}
            showSchools={showSchools}
            avgPeakFactor={avgPeakFactor}
          />

          <footer className="disclaimer">
            Traffic is <strong>estimated</strong> via corridor congestion multipliers (no live data), and
            rents are <strong>placeholder averages</strong> — edit <code>src/data/suburbs.ts</code> and{' '}
            <code>src/config/peakFactors.ts</code> to refine them.
          </footer>
        </div>
      )}
    </aside>
  )
}
