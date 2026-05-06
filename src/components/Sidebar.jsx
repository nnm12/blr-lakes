import React, { useState, useRef, useEffect } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import { METRICS, METRIC_KEYS, STATUS, metricColor, normValue, fmt } from '../utils/metrics.js'

// ── Search bar ────────────────────────────────────────────────────────────────
function SearchBar({ query, setQuery, suggestions, onPick }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const fn = e => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z"/>
        </svg>
        <input
          type="text" value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Search lakes…"
          className="w-full pl-9 pr-8 py-2 rounded-lg text-sm outline-none"
          style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(0,212,170,0.15)', color:'#e2e8f0', fontFamily:"'DM Sans',sans-serif" }}
        />
        {query && (
          <button onClick={() => { setQuery(''); setOpen(false) }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        )}
      </div>
      {open && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 rounded-lg overflow-hidden z-20"
          style={{ background:'#0a1628', border:'1px solid rgba(0,212,170,0.12)', boxShadow:'0 8px 32px rgba(0,0,0,0.5)' }}>
          {suggestions.map(l => {
            const sc = STATUS[l.status] || STATUS.Moderate
            return (
              <button key={l.id} onClick={() => { onPick(l); setOpen(false); setQuery('') }}
                className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-white/5 transition-colors">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: sc.fill }}/>
                <span className="text-sm text-slate-300 truncate flex-1">{l.name}</span>
                <span className={`text-xs flex-shrink-0 ${sc.text}`}>{l.status}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Metric dropdown ───────────────────────────────────────────────────────────
function MetricSelect({ value, onChange }) {
  return (
    <div>
      <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
        Colour map by
      </label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full py-2 px-3 rounded-lg text-sm outline-none appearance-none cursor-pointer"
        style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(0,212,170,0.15)', color:'var(--accent)', fontFamily:"'DM Sans',sans-serif" }}>
        {METRIC_KEYS.map(k => (
          <option key={k} value={k} style={{ background:'#0a1628' }}>
            {METRICS[k].label}{METRICS[k].unit ? ` (${METRICS[k].unit})` : ''}
          </option>
        ))}
      </select>
    </div>
  )
}

// ── Threshold filter ──────────────────────────────────────────────────────────
function ThresholdFilter({ metric, threshold, setThreshold, enabled, setEnabled }) {
  const cfg = METRICS[metric]
  if (!cfg || cfg.special === 'ph') return null
  const { poor } = cfg.thresholds
  const max  = typeof poor === 'number' ? poor * 3 : 500
  const step = max > 1000 ? 500 : max > 100 ? 5 : max > 10 ? 0.5 : 0.05

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
          Threshold filter
        </label>
        <button onClick={() => setEnabled(!enabled)}
          className={`relative w-9 h-5 rounded-full transition-colors ${enabled ? 'bg-teal-600' : 'bg-slate-700'}`}>
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-4' : 'translate-x-0.5'}`}/>
        </button>
      </div>
      {enabled && (
        <div className="space-y-1.5">
          <input type="range" min={0} max={max} step={step}
            value={threshold ?? (cfg.invert ? cfg.thresholds.good : poor)}
            onChange={e => setThreshold(parseFloat(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
            style={{ accentColor:'var(--accent)' }}/>
          <p className="text-[11px] text-slate-500">
            {cfg.invert
              ? `Showing lakes with ${cfg.label} ≥ ${threshold} ${cfg.unit}`
              : `Showing lakes with ${cfg.label} ≤ ${threshold} ${cfg.unit}`}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Lake list row ─────────────────────────────────────────────────────────────
function LakeRow({ lake, metric, isSelected, onSelect }) {
  const sc  = STATUS[lake.status] || STATUS.Moderate
  const val = lake.metrics?.[metric]
  return (
    <button onClick={() => onSelect(lake)}
      className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 group transition-all
        ${isSelected ? 'border' : 'border border-transparent hover:bg-white/4'}
      `}
      style={isSelected ? { background:'rgba(0,212,170,0.06)', borderColor:'rgba(0,212,170,0.2)' } : {}}>
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: sc.fill }}/>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate text-slate-200 group-hover:text-white transition-colors">
          {lake.name}
        </p>
        <p className="text-xs mt-0.5">
          <span className={sc.text}>{lake.status}</span>
          {lake.useClass && <span className="text-slate-600 ml-2">Class {lake.useClass}</span>}
        </p>
      </div>
      {val != null && (
        <span className="text-xs font-mono text-slate-400 flex-shrink-0">{fmt(metric, val)}</span>
      )}
    </button>
  )
}

// ── Controls panel (shown when no lake selected) ──────────────────────────────
export function ControlPanel({
  filteredLakes, totalCount,
  activeMetric, setActiveMetric,
  searchQuery, setSearchQuery, suggestions,
  filterEnabled, setFilterEnabled,
  threshold, setThreshold,
  selectedLake, onSelectLake,
}) {
  return (
    <div className="flex flex-col h-full" style={{ background:'var(--panel-bg)', borderLeft:'1px solid var(--border)' }}>
      {/* Filters */}
      <div className="px-4 pt-5 pb-4 space-y-4 flex-shrink-0" style={{ borderBottom:'1px solid var(--border)' }}>
        <SearchBar query={searchQuery} setQuery={setSearchQuery} suggestions={suggestions} onPick={onSelectLake}/>
        <MetricSelect value={activeMetric} onChange={setActiveMetric}/>
        <ThresholdFilter
          metric={activeMetric} threshold={threshold} setThreshold={setThreshold}
          enabled={filterEnabled} setEnabled={setFilterEnabled}/>
      </div>
      {/* Lake list */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-3 py-2 flex items-center justify-between sticky top-0 z-10"
          style={{ background:'var(--panel-bg)', borderBottom:'1px solid rgba(255,255,255,0.03)' }}>
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Lakes</span>
          <span className="text-xs text-slate-600">
            {filteredLakes.length}{filteredLakes.length !== totalCount ? ` / ${totalCount}` : ''}
          </span>
        </div>
        <div className="px-1 pb-4 mt-1 space-y-0.5">
          {filteredLakes.length === 0
            ? <p className="text-center py-12 text-sm text-slate-600">No lakes match your filters</p>
            : filteredLakes.map(l => (
                <LakeRow key={l.id} lake={l} metric={activeMetric}
                  isSelected={selectedLake?.id === l.id} onSelect={onSelectLake}/>
              ))
          }
        </div>
      </div>
    </div>
  )
}

// ── Metric bar row ────────────────────────────────────────────────────────────
function MetricBar({ metricKey, value }) {
  const cfg   = METRICS[metricKey]
  if (!cfg) return null
  const color = metricColor(metricKey, value)
  const pct   = normValue(metricKey, value)
  const hasData = value != null
  return (
    <div className="py-2" style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-slate-400">{cfg.label}</span>
        <span className="text-xs font-mono" style={{ color: hasData ? color : '#3d5572' }}>
          {fmt(metricKey, value)}
        </span>
      </div>
      <div className="w-full h-1 rounded-full" style={{ background:'rgba(255,255,255,0.06)' }}>
        {hasData && <div className="h-full rounded-full transition-all duration-700" style={{ width:`${pct}%`, background:color }}/>}
      </div>
      <p className="text-[10px] text-slate-600 mt-1 leading-tight">{cfg.description}</p>
    </div>
  )
}

// ── Lake detail panel ─────────────────────────────────────────────────────────
export function LakeDetail({ lake, onClose }) {
  const sc = STATUS[lake.status] || STATUS.Moderate

  // Radar data: normalised pollution level for 6 key metrics
  const radarKeys = ['pH','DO','BOD','COD','turbidity','coliform']
  const radarData = radarKeys
    .filter(k => lake.metrics?.[k] != null)
    .map(k => ({ subject: METRICS[k]?.label || k, value: Math.round(normValue(k, lake.metrics[k])) }))

  return (
    <div className="flex flex-col h-full fade-in" style={{ background:'var(--panel-bg)', borderLeft:'1px solid var(--border)' }}>
      {/* Header */}
      <div className="px-4 pt-5 pb-4 flex-shrink-0" style={{ borderBottom:'1px solid var(--border)' }}>
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full mb-2 ${sc.bg} ${sc.border} border ${sc.text}`}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background:sc.fill }}/>
              {lake.status}
            </span>
            <h2 className="text-base font-bold text-white leading-tight"
              style={{ fontFamily:"'Syne',sans-serif" }}>
              {lake.name}
            </h2>
            {lake.useClass && (
              <p className="text-xs text-slate-500 mt-1">
                Use Class: <span className="text-slate-400">{lake.useClass}</span>
                {lake.samplingMonth && <span className="ml-2">· {lake.samplingMonth}</span>}
              </p>
            )}
          </div>
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        {/* Radar chart */}
        {radarData.length >= 3 && (
          <div className="px-4 pt-4 pb-2">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-2">
              Pollution Profile <span className="text-slate-700 normal-case font-normal">(higher = worse)</span>
            </p>
            <ResponsiveContainer width="100%" height={170}>
              <RadarChart data={radarData} margin={{ top:4, right:20, bottom:4, left:20 }}>
                <PolarGrid stroke="rgba(255,255,255,0.07)"/>
                <PolarAngleAxis dataKey="subject" tick={{ fill:'#475569', fontSize:10 }}/>
                <Radar dataKey="value" stroke={sc.fill} fill={sc.fill} fillOpacity={0.15} strokeWidth={1.5}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* All metrics */}
        <div className="px-4 pb-2">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1 mt-2">
            All Metrics
          </p>
          {METRIC_KEYS.map(k => (
            <MetricBar key={k} metricKey={k} value={lake.metrics?.[k]}/>
          ))}
        </div>

        {/* Coords */}
        <div className="px-4 pb-5 pt-2">
          <p className="text-[10px] text-slate-600">
            {lake.lat?.toFixed(5)}°N, {lake.lon?.toFixed(5)}°E
          </p>
        </div>
      </div>
    </div>
  )
}
