/**
 * Work-location address search with ORS geocode autocomplete,
 * biased to greater Cape Town.
 */

import { useEffect, useRef, useState } from 'react'
import type { GeocodeResult, WorkLocation } from '../types'
import { geocodeAutocomplete, hasOrsKey, OrsError } from '../lib/ors'
import { useDebouncedValue } from '../hooks/useDebouncedValue'

interface Props {
  workLocation: WorkLocation | null
  onSelect: (loc: WorkLocation) => void
  placeholder?: string
}

export function SearchBox({ workLocation, onSelect, placeholder }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeocodeResult[]>([])
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debouncedQuery = useDebouncedValue(query, 350)
  const skipNextSearch = useRef(false)

  useEffect(() => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false
      return
    }
    const q = debouncedQuery.trim()
    if (q.length < 3 || !hasOrsKey()) {
      setResults([])
      setOpen(false)
      return
    }
    let cancelled = false
    geocodeAutocomplete(q)
      .then((r) => {
        if (cancelled) return
        setResults(r)
        setOpen(true)
        setError(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof OrsError ? err.message : 'Address search failed.')
        setOpen(false)
      })
    return () => {
      cancelled = true
    }
  }, [debouncedQuery])

  function choose(r: GeocodeResult) {
    skipNextSearch.current = true
    setQuery(r.label)
    setOpen(false)
    onSelect({ lng: r.lng, lat: r.lat, label: r.label })
  }

  return (
    <div className="searchbox">
      <input
        type="text"
        value={query}
        placeholder={placeholder ?? 'Search work address…'}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-label="Work address search"
      />
      {open && results.length > 0 && (
        <ul className="searchbox-results" role="listbox">
          {results.map((r) => (
            <li key={`${r.lng},${r.lat}`}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choose(r)}>
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="searchbox-error">{error}</p>}
      {workLocation && (
        <p className="searchbox-current" title={workLocation.label}>
          📍 {workLocation.label ?? `${workLocation.lat.toFixed(4)}, ${workLocation.lng.toFixed(4)}`}
        </p>
      )}
    </div>
  )
}
