import { useState, useEffect, useMemo, useCallback } from 'react'
import { METRICS } from '../utils/metrics.js'

export function useLakes() {
  const [allLakes, setAllLakes]   = useState([])
  const [meta, setMeta]           = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  // UI state
  const [selectedLake, setSelectedLake]   = useState(null)
  const [activeMetric, setActiveMetric]   = useState('BOD')
  const [searchQuery, setSearchQuery]     = useState('')
  const [filterEnabled, setFilterEnabled] = useState(false)
  const [threshold, setThreshold]         = useState(null)

  // Fetch data once
  useEffect(() => {
    fetch('/lakes-data.json')
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(json => {
        setAllLakes(json.lakes || [])
        setMeta(json.meta || null)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  // Reset threshold when metric changes
  useEffect(() => {
    const cfg = METRICS[activeMetric]
    if (cfg) setThreshold(cfg.invert ? cfg.thresholds.good : cfg.thresholds.poor)
  }, [activeMetric])

  // Filtered list
  const filteredLakes = useMemo(() => {
    return allLakes.filter(lake => {
      if (searchQuery) {
        if (!lake.name.toLowerCase().includes(searchQuery.toLowerCase())) return false
      }
      if (filterEnabled && threshold != null) {
        const v = lake.metrics?.[activeMetric]
        if (v == null) return false
        const cfg = METRICS[activeMetric]
        return cfg?.invert ? v >= threshold : v <= threshold
      }
      return true
    })
  }, [allLakes, searchQuery, filterEnabled, threshold, activeMetric])

  // Search suggestions
  const suggestions = useMemo(() => {
    if (searchQuery.length < 2) return []
    const q = searchQuery.toLowerCase()
    return allLakes.filter(l => l.name.toLowerCase().includes(q)).slice(0, 7)
  }, [allLakes, searchQuery])

  // Status counts
  const stats = useMemo(() => {
    const c = { Good:0, Moderate:0, Poor:0, Critical:0 }
    allLakes.forEach(l => { if (c[l.status] != null) c[l.status]++ })
    return c
  }, [allLakes])

  const selectLake    = useCallback(l  => setSelectedLake(l), [])
  const clearSelected = useCallback(()  => setSelectedLake(null), [])

  return {
    allLakes, filteredLakes, meta, loading, error, stats,
    selectedLake, selectLake, clearSelected,
    activeMetric, setActiveMetric,
    searchQuery, setSearchQuery, suggestions,
    filterEnabled, setFilterEnabled,
    threshold, setThreshold,
  }
}
