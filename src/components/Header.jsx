import React from 'react'
import { STATUS } from '../utils/metrics.js'

export default function Header({ meta, stats }) {
  return (
    <header className="absolute top-0 left-0 right-0 z-[1000] flex items-center justify-between px-5 py-3 pointer-events-none"
      style={{ background:'linear-gradient(to bottom, rgba(6,13,20,0.95) 0%, transparent 100%)' }}>
      {/* Title */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <svg viewBox="0 0 28 28" className="w-7 h-7 flex-shrink-0">
          <path d="M14 3C14 3 4 16 4 21a10 10 0 0020 0C24 16 14 3 14 3z"
            fill="rgba(0,212,170,0.15)" stroke="#00d4aa" strokeWidth="1.5"/>
        </svg>
        <div>
          <h1 className="text-base font-bold leading-none text-slate-100" style={{ fontFamily:"'Syne',sans-serif" }}>
            Bangalore Lakes
          </h1>
          <p className="text-[11px] text-slate-500 mt-0.5">Water Quality Monitor</p>
        </div>
      </div>

      {/* Status pills */}
      {stats && (
        <div className="hidden sm:flex items-center gap-2 pointer-events-auto">
          {Object.entries(stats).map(([status, count]) => {
            if (!count) return null
            const sc = STATUS[status]
            return (
              <div key={status} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${sc.bg} ${sc.border} border ${sc.text}`}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background:sc.fill }}/>
                {count} {status}
              </div>
            )
          })}
          {meta?.lastUpdated && (
            <span className="text-xs text-slate-600 border-l border-slate-800 pl-3 ml-1">
              {meta.lastUpdated}
            </span>
          )}
        </div>
      )}
    </header>
  )
}
