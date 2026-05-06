import React, { useCallback } from 'react'
import { useLakes }      from './hooks/useLakes.js'
import LakeMap           from './components/LakeMap.jsx'
import { ControlPanel, LakeDetail } from './components/Sidebar.jsx'
import Legend            from './components/Legend.jsx'
import Header            from './components/Header.jsx'

function Spinner() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center" style={{ background:'#060d14' }}>
      <svg viewBox="0 0 40 40" className="w-12 h-12 mb-5" style={{ animation:'spin 2s linear infinite' }}>
        <path d="M20 4C20 4 7 18 7 26a13 13 0 0026 0C33 18 20 4 20 4z"
          fill="rgba(0,212,170,0.12)" stroke="#00d4aa" strokeWidth="1.5"/>
      </svg>
      <p className="text-sm text-slate-500">Loading lake data…</p>
    </div>
  )
}

function ErrorScreen({ msg }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background:'#060d14' }}>
      <div className="text-center max-w-xs px-6">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="text-slate-300 font-semibold mb-1">Failed to load data</p>
        <p className="text-slate-500 text-sm">{msg}</p>
      </div>
    </div>
  )
}

export default function App() {
  const {
    allLakes, filteredLakes, meta, loading, error, stats,
    selectedLake, selectLake, clearSelected,
    activeMetric, setActiveMetric,
    searchQuery, setSearchQuery, suggestions,
    filterEnabled, setFilterEnabled,
    threshold, setThreshold,
  } = useLakes()

  const handleSelect = useCallback(lake => {
    selectLake(lake)
    setSearchQuery('')
  }, [selectLake, setSearchQuery])

  if (loading) return <Spinner />
  if (error)   return <ErrorScreen msg={error} />

  return (
    <div className="fixed inset-0 flex overflow-hidden">
      {/* Map area */}
      <div className="flex-1 relative min-w-0">
        <LakeMap
          lakes={filteredLakes}
          activeMetric={activeMetric}
          selectedLake={selectedLake}
          onSelect={handleSelect}
        />
        <Header meta={meta} stats={stats} />
        <Legend activeMetric={activeMetric} />

        {/* Hint bubble */}
        {!selectedLake && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none
            px-4 py-2 rounded-full text-xs text-slate-400"
            style={{ background:'rgba(6,13,20,0.85)', border:'1px solid rgba(255,255,255,0.06)', backdropFilter:'blur(6px)' }}>
            Click a lake to view water quality details
          </div>
        )}
      </div>

      {/* Right sidebar — 380px */}
      <div className="flex-shrink-0" style={{ width:380 }}>
        {selectedLake
          ? <LakeDetail lake={selectedLake} onClose={clearSelected} />
          : <ControlPanel
              filteredLakes={filteredLakes}
              totalCount={allLakes.length}
              activeMetric={activeMetric}
              setActiveMetric={setActiveMetric}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              suggestions={suggestions}
              filterEnabled={filterEnabled}
              setFilterEnabled={setFilterEnabled}
              threshold={threshold}
              setThreshold={setThreshold}
              selectedLake={selectedLake}
              onSelectLake={handleSelect}
            />
        }
      </div>
    </div>
  )
}
