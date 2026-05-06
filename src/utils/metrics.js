// ─── Metric definitions ────────────────────────────────────────────────────────
// invert: true  → higher value = better (e.g. DO)
// invert: false → lower value = better (e.g. BOD)
// thresholds: the boundary between Good/Moderate/Poor/Critical
export const METRICS = {
  pH:           { label:'pH',                    unit:'',           invert:false, special:'ph',
                  thresholds:{good:[6.5,8.5], moderate:[6.0,9.0], poor:[5.5,9.5]},
                  description:'Acidity/alkalinity. Ideal: 6.5–8.5' },
  DO:           { label:'Dissolved O₂',          unit:'mg/L',       invert:true,
                  thresholds:{good:6, moderate:4, poor:2},
                  description:'Dissolved oxygen. Higher is better (>5 mg/L ideal for aquatic life)' },
  BOD:          { label:'BOD',                   unit:'mg/L',       invert:false,
                  thresholds:{good:3, moderate:10, poor:30},
                  description:'Biochemical Oxygen Demand — organic pollution indicator. Lower is better' },
  COD:          { label:'COD',                   unit:'mg/L',       invert:false,
                  thresholds:{good:10, moderate:50, poor:100},
                  description:'Chemical Oxygen Demand — total pollution load. Lower is better' },
  TDS:          { label:'TDS',                   unit:'mg/L',       invert:false,
                  thresholds:{good:500, moderate:1000, poor:2000},
                  description:'Total Dissolved Solids. <500 mg/L ideal for drinking water' },
  nitrate:      { label:'Nitrate-N',             unit:'mg/L',       invert:false,
                  thresholds:{good:5, moderate:15, poor:45},
                  description:'Nutrient causing algal blooms. Ideal <10 mg/L' },
  phosphate:    { label:'Phosphate',             unit:'mg/L',       invert:false,
                  thresholds:{good:0.1, moderate:0.5, poor:2},
                  description:'Nutrient causing eutrophication. Ideal <0.1 mg/L' },
  turbidity:    { label:'Turbidity',             unit:'NTU',        invert:false,
                  thresholds:{good:5, moderate:25, poor:100},
                  description:'Water clarity — lower means cleaner. Ideal <5 NTU' },
  coliform:     { label:'Total Coliform',        unit:'MPN/100mL',  invert:false,
                  thresholds:{good:500, moderate:5000, poor:50000},
                  description:'Bacterial contamination indicator. Should be 0 for safe water' },
  fecalColiform:{ label:'Fecal Coliform',        unit:'MPN/100mL',  invert:false,
                  thresholds:{good:100, moderate:2500, poor:25000},
                  description:'Sewage contamination indicator. Should be 0' },
  conductivity: { label:'Conductivity',          unit:'µmho/cm',    invert:false,
                  thresholds:{good:500, moderate:1500, poor:3000},
                  description:'Dissolved ion content. Ideal <1500 µmho/cm' },
  ammonia:      { label:'Ammonia-N',             unit:'mg/L',       invert:false,
                  thresholds:{good:0.5, moderate:2, poor:8},
                  description:'From decomposing organic matter. Toxic to fish at high levels' },
  chlorides:    { label:'Chlorides',             unit:'mg/L',       invert:false,
                  thresholds:{good:250, moderate:500, poor:1000},
                  description:'Salt content. Ideal <250 mg/L for drinking water' },
  sulphate:     { label:'Sulphate',              unit:'mg/L',       invert:false,
                  thresholds:{good:200, moderate:400, poor:800},
                  description:'Ideal <200 mg/L for drinking water' },
  hardness:     { label:'Total Hardness',        unit:'mg/L',       invert:false,
                  thresholds:{good:300, moderate:600, poor:1200},
                  description:'Calcium & magnesium content. 75–300 mg/L is ideal' },
  TSS:          { label:'TSS',                   unit:'mg/L',       invert:false,
                  thresholds:{good:30, moderate:100, poor:300},
                  description:'Total Suspended Solids — particulate matter. Lower is better' },
}

export const METRIC_KEYS = Object.keys(METRICS)

// ─── Status colours ────────────────────────────────────────────────────────────
export const STATUS = {
  Good:     { fill:'#22c55e', text:'text-green-400',  bg:'bg-green-500/10',  border:'border-green-500/20' },
  Moderate: { fill:'#f59e0b', text:'text-amber-400',  bg:'bg-amber-500/10',  border:'border-amber-500/20' },
  Poor:     { fill:'#f97316', text:'text-orange-400', bg:'bg-orange-500/10', border:'border-orange-500/20' },
  Critical: { fill:'#ef4444', text:'text-red-400',    bg:'bg-red-500/10',    border:'border-red-500/20'   },
}

// ─── Get a hex fill colour for a given metric value ───────────────────────────
export function metricColor(key, value) {
  if (value == null) return '#1e3a5f'
  const m = METRICS[key]
  if (!m) return '#1e3a5f'

  if (m.special === 'ph') {
    const d = Math.abs(value - 7.5)
    if (d <= 1.0) return '#22c55e'
    if (d <= 1.5) return '#f59e0b'
    if (d <= 2.0) return '#f97316'
    return '#ef4444'
  }

  const { good, moderate, poor } = m.thresholds
  if (m.invert) {
    if (value >= good)     return '#22c55e'
    if (value >= moderate) return '#f59e0b'
    if (value >= poor)     return '#f97316'
    return '#ef4444'
  } else {
    if (value <= good)     return '#22c55e'
    if (value <= moderate) return '#f59e0b'
    if (value <= poor)     return '#f97316'
    return '#ef4444'
  }
}

// ─── Normalise value to 0–100 for bar display (100 = worst) ──────────────────
export function normValue(key, value) {
  if (value == null) return 0
  const m = METRICS[key]
  if (!m) return 0
  if (m.special === 'ph') return Math.min(100, (Math.abs(value - 7.5) / 3.5) * 100)
  const max = typeof m.thresholds.poor === 'number' ? m.thresholds.poor * 2.5 : 100
  if (m.invert) return Math.max(0, 100 - (value / max) * 100)
  return Math.min(100, (value / max) * 100)
}

// ─── Legend items for the active metric ───────────────────────────────────────
export const LEGEND_ITEMS = [
  { label:'Good',     color:'#22c55e' },
  { label:'Moderate', color:'#f59e0b' },
  { label:'Poor',     color:'#f97316' },
  { label:'Critical', color:'#ef4444' },
  { label:'No data',  color:'#1e3a5f' },
]

// ─── Format a value for display ───────────────────────────────────────────────
export function fmt(key, value) {
  if (value == null) return '—'
  const m = METRICS[key]
  const unit = m?.unit || ''
  // Large coliform numbers: use scientific or comma
  if (value >= 10000) return `${Number(value.toFixed(0)).toLocaleString()} ${unit}`.trim()
  if (value >= 100)   return `${Math.round(value)} ${unit}`.trim()
  return `${parseFloat(value.toFixed(2))} ${unit}`.trim()
}
