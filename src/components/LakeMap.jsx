import React, { useEffect, useRef, useCallback } from 'react'
import { MapContainer, TileLayer, GeoJSON, Tooltip, useMap } from 'react-leaflet'
import { metricColor, METRICS, fmt } from '../utils/metrics.js'

const BLR = [12.97, 77.59]
const ZOOM = 11

// Flies map to a lake when selectedLake changes
function Flyer({ lake }) {
  const map = useMap()
  useEffect(() => {
    if (!lake) return
    map.flyTo([lake.lat, lake.lon], 14, { duration: 1.1, easeLinearity: 0.3 })
  }, [lake, map])
  return null
}

function lakeStyle(lake, activeMetric, isSelected) {
  const v     = lake.metrics?.[activeMetric]
  const color = metricColor(activeMetric, v)
  return {
    fillColor:   color,
    fillOpacity: isSelected ? 0.82 : 0.58,
    color:       isSelected ? '#ffffff' : color,
    weight:      isSelected ? 2.5 : 1,
    opacity:     isSelected ? 1 : 0.75,
  }
}

function LakeLayer({ lake, activeMetric, isSelected, onSelect }) {
  const ref = useRef()

  useEffect(() => {
    ref.current?.setStyle(lakeStyle(lake, activeMetric, isSelected))
  }, [activeMetric, isSelected, lake])

  const onEach = useCallback((_, layer) => {
    layer.on('mouseover', () => {
      layer.setStyle({ weight: 2.5, fillOpacity: 0.8, color: '#fff' })
      layer.bringToFront()
    })
    layer.on('mouseout', () => {
      layer.setStyle(lakeStyle(lake, activeMetric, isSelected))
    })
    layer.on('click', () => onSelect(lake))
  }, [lake, activeMetric, isSelected, onSelect])

  const metricLabel = METRICS[activeMetric]?.label || activeMetric
  const val = lake.metrics?.[activeMetric]

  return (
    <GeoJSON
      ref={ref}
      data={lake.geometry}
      style={lakeStyle(lake, activeMetric, isSelected)}
      onEachFeature={onEach}
    >
      <Tooltip sticky direction="top" offset={[0, -4]}>
        <div>
          <div style={{ fontWeight:600, color:'#fff', marginBottom:2 }}>{lake.name}</div>
          <div style={{ color:'#94a3b8' }}>
            {metricLabel}: <span style={{ color:'#fff', fontFamily:"'JetBrains Mono',monospace" }}>
              {fmt(activeMetric, val)}
            </span>
          </div>
          <div style={{ color:'#64748b', fontSize:10, marginTop:2 }}>
            Status: <span style={{ color: val == null ? '#64748b' :
              lake.status === 'Good' ? '#22c55e' :
              lake.status === 'Moderate' ? '#f59e0b' :
              lake.status === 'Poor' ? '#f97316' : '#ef4444'
            }}>{lake.status}</span>
          </div>
        </div>
      </Tooltip>
    </GeoJSON>
  )
}

export default function LakeMap({ lakes, activeMetric, selectedLake, onSelect }) {
  return (
    <MapContainer
      center={BLR}
      zoom={ZOOM}
      className="w-full h-full"
      zoomControl
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://openstreetmap.org">OSM</a> &copy; <a href="https://carto.com">CARTO</a>'
        subdomains="abcd"
        maxZoom={19}
      />
      {lakes.map(lake => (
        <LakeLayer
          key={lake.id}
          lake={lake}
          activeMetric={activeMetric}
          isSelected={selectedLake?.id === lake.id}
          onSelect={onSelect}
        />
      ))}
      {selectedLake && <Flyer lake={selectedLake} />}
    </MapContainer>
  )
}
