import { useMemo, useState } from 'react'
import type { MapMetric, Scenario, WorkLocation } from './types'
import { SUBURBS } from './data/suburbs'
import type { ActivityId } from './data/activities'
import { DEFAULTS } from './config/display'
import { averagePeakFactor, corridorFor, PEAK_FACTORS } from './config/peakFactors'
import { computeScores } from './lib/scoring'
import { buildSuburbFeatureCollection } from './lib/geometry'
import { useIsochrones, useMatrix } from './hooks/useOrsData'
import { ControlPanel } from './components/ControlPanel'
import { MapView } from './components/MapView'
import './styles.css'

export default function App() {
  const [workLocation, setWorkLocation] = useState<WorkLocation | null>(null)
  const [pinMode, setPinMode] = useState(false)
  const [scenario, setScenario] = useState<Scenario>(DEFAULTS.scenario)
  const [weight, setWeight] = useState(DEFAULTS.weight)
  const [selectedActivities, setSelectedActivities] = useState<ActivityId[]>([])
  const [hobbyWeight, setHobbyWeight] = useState(DEFAULTS.hobbyWeight)
  const [maxRent, setMaxRent] = useState<number | null>(null)
  const [maxCommute, setMaxCommute] = useState<number | null>(null)
  const [metric, setMetric] = useState<MapMetric>(DEFAULTS.metric)
  const [showIsochrones, setShowIsochrones] = useState(false)
  const [showSchools, setShowSchools] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const matrix = useMatrix(workLocation)
  const isochrones = useIsochrones(workLocation, showIsochrones)

  const computed = useMemo(
    () =>
      computeScores({
        suburbs: SUBURBS,
        freeFlowMinById: matrix.freeFlowMinById,
        scenario,
        weight,
        selectedActivities,
        hobbyWeight,
        maxRent,
        maxCommuteMin: maxCommute,
      }),
    [matrix.freeFlowMinById, scenario, weight, selectedActivities, hobbyWeight, maxRent, maxCommute],
  )

  const suburbFC = useMemo(
    () =>
      buildSuburbFeatureCollection(computed, metric, (s) => PEAK_FACTORS[corridorFor(s)].label),
    [computed, metric],
  )

  const rentRange = useMemo<[number, number]>(() => {
    const rents = SUBURBS.map((s) => s.avgRent2Bed)
    return [Math.min(...rents), Math.max(...rents)]
  }, [])

  const peakRange = useMemo<[number, number] | null>(() => {
    const peaks = computed.map((s) => s.peakMin).filter((v): v is number => v !== null)
    if (peaks.length === 0) return null
    return [Math.min(...peaks), Math.max(...peaks)]
  }, [computed])

  const avgPeakFactor = useMemo(() => averagePeakFactor(SUBURBS, scenario), [scenario])

  return (
    <div className="app">
      <ControlPanel
        workLocation={workLocation}
        onSelectWorkLocation={setWorkLocation}
        pinMode={pinMode}
        onTogglePinMode={() => setPinMode((v) => !v)}
        scenario={scenario}
        onScenarioChange={setScenario}
        weight={weight}
        onWeightChange={setWeight}
        selectedActivities={selectedActivities}
        onSelectedActivitiesChange={setSelectedActivities}
        hobbyWeight={hobbyWeight}
        onHobbyWeightChange={setHobbyWeight}
        maxRent={maxRent}
        onMaxRentChange={setMaxRent}
        maxCommute={maxCommute}
        onMaxCommuteChange={setMaxCommute}
        metric={metric}
        onMetricChange={setMetric}
        showIsochrones={showIsochrones}
        onShowIsochronesChange={setShowIsochrones}
        showSchools={showSchools}
        onShowSchoolsChange={setShowSchools}
        matrixStatus={matrix.status}
        isochroneStatus={isochrones.status}
        rentRange={rentRange}
        peakRange={peakRange}
        avgPeakFactor={avgPeakFactor}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((v) => !v)}
      />
      <MapView
        suburbFC={suburbFC}
        isochroneFC={isochrones.collection}
        showIsochrones={showIsochrones}
        showSchools={showSchools}
        workLocation={workLocation}
        pinMode={pinMode}
        onSetPin={(loc) => setWorkLocation(loc)}
        onPinPlaced={() => setPinMode(false)}
      />
    </div>
  )
}
