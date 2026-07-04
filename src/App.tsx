import { useMemo, useState } from 'react'
import type { CommuteCombine, MapMetric, OrsStatus, Scenario, WorkLocation } from './types'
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

/** Merge two ORS statuses: error wins, then loading, then ready. */
function mergeStatus(a: OrsStatus, b: OrsStatus): OrsStatus {
  if (a.kind === 'error') return a
  if (b.kind === 'error') return b
  if (a.kind === 'loading' || b.kind === 'loading') return { kind: 'loading' }
  if (a.kind === 'ready' || b.kind === 'ready') return { kind: 'ready' }
  return { kind: 'idle' }
}

export default function App() {
  const [workLocation, setWorkLocation] = useState<WorkLocation | null>(null)
  const [workLocation2, setWorkLocation2] = useState<WorkLocation | null>(null)
  const [pinTarget, setPinTarget] = useState<'A' | 'B' | null>(null)
  const [combine, setCombine] = useState<CommuteCombine>('worst')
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
  const matrix2 = useMatrix(workLocation2)
  const isochrones = useIsochrones(workLocation, showIsochrones)
  const matrixStatus = useMemo(
    () => mergeStatus(matrix.status, matrix2.status),
    [matrix.status, matrix2.status],
  )

  const computed = useMemo(
    () =>
      computeScores({
        suburbs: SUBURBS,
        freeFlowMinById: matrix.freeFlowMinById,
        freeFlowMinById2: workLocation2 ? matrix2.freeFlowMinById : null,
        combine,
        scenario,
        weight,
        selectedActivities,
        hobbyWeight,
        maxRent,
        maxCommuteMin: maxCommute,
      }),
    [matrix.freeFlowMinById, matrix2.freeFlowMinById, workLocation2, combine, scenario, weight, selectedActivities, hobbyWeight, maxRent, maxCommute],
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
        workLocation2={workLocation2}
        onSelectWorkLocation2={setWorkLocation2}
        pinTarget={pinTarget}
        onPinTargetChange={setPinTarget}
        combine={combine}
        onCombineChange={setCombine}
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
        matrixStatus={matrixStatus}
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
        workLocation2={workLocation2}
        pinTarget={pinTarget}
        onSetPin={(loc, which) => (which === 'B' ? setWorkLocation2(loc) : setWorkLocation(loc))}
        onPinPlaced={() => setPinTarget(null)}
      />
    </div>
  )
}
