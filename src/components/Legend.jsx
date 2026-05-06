import React from 'react'
import { LEGEND_ITEMS, METRICS } from '../utils/metrics.js'

export default function Legend({ activeMetric }) {
  const cfg = METRICS[activeMetric]
  if (!cfg) return null
  return (
    <div className="absolute bottom-8 left-4 z-[1000] rounded-xl overflow-hidden"
      style={{ background:'rgba(6,13,20,0.92)', border:'1px solid rgba(0,212,170,0.1)', backdropFilter:'blur(8px)', minWidth:150 }}>
      <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest"
        style={{ color:'var(--accent)', borderBottom:'1px solid rgba(0,212,170,0.08)', fontFamily:"'Syne',sans-serif" }}>
        {cfg.label}
        {cfg.unit && <span className="text-slate-600 ml-1 normal-case font-normal">({cfg.unit})</span>}
      </div>
      <div className="px-3 py-2.5 space-y-1.5">
        {LEGEND_ITEMS.map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background:color, opacity: label==='No data'?.45:1 }}/>
            <span className="text-xs text-slate-400">{label}</span>
          </div>
        ))}
      </div>
      <div className="px-3 pb-2 text-[10px] text-slate-600">
        {cfg.invert ? '↑ higher = better' : '↓ lower = better'}
      </div>
    </div>
  )
}
