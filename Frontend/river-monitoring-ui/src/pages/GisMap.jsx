import { useState, useEffect } from 'react'
import { riverApi } from '../api/riverApi'
import { sensorApi } from '../api/sensorApi'
import MapComponent from '../components/MapComponent'
import { Map, Layers, Info } from 'lucide-react'

const LEGEND = [
  { label: 'Excellent (80–100)', color: '#00ff88' },
  { label: 'Good (60–79)',       color: '#84cc16' },
  { label: 'Fair (40–59)',       color: '#ffd60a' },
  { label: 'Poor (20–39)',       color: '#ff6b00' },
  { label: 'Very Poor (0–19)',   color: '#ff2d55' },
  { label: 'No Data',           color: '#7fa8c9' },
]

export default function GisMap() {
  const [rivers, setRivers] = useState([])
  const [sensors, setSensors] = useState([])
  const [showSensors, setShowSensors] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([riverApi.getMapData(), sensorApi.getAll()])
      .then(([r, s]) => { setRivers(r); setSensors(s) })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">GIS River Map</div>
          <div className="page-subtitle">Interactive geospatial pollution intelligence — {rivers.length} rivers, {sensors.length} sensors</div>
        </div>
        <button
          onClick={() => setShowSensors(s => !s)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 8,
            background: showSensors ? 'rgba(0,212,255,0.12)' : 'rgba(0,20,50,0.6)',
            color: showSensors ? '#00d4ff' : '#7fa8c9',
            border: `1px solid ${showSensors ? 'rgba(0,212,255,0.3)' : 'rgba(0,212,255,0.12)'}`,
            cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.04em',
            transition: 'all 0.2s'
          }}
        >
          <Layers size={14} /> {showSensors ? 'Hide' : 'Show'} Sensors
        </button>
      </div>

      {/* Full-width map */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 16 }}>
        <div style={{
          borderBottom: '1px solid rgba(0,212,255,0.1)',
          padding: '10px 16px',
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(0,212,255,0.04)'
        }}>
          <Map size={14} color="#00d4ff" />
          <span style={{ fontSize: '0.74rem', fontFamily: "'Space Grotesk', sans-serif", color: '#00d4ff', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 700 }}>
            Geospatial Intelligence Layer
          </span>
        </div>
        {loading
          ? <div className="loading" style={{ height: 520 }}><div className="spinner" /></div>
          : <MapComponent rivers={rivers} sensors={showSensors ? sensors : []} height="520px" />
        }
      </div>

      {/* Legend + table */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title"><Info size={14} /> Water Quality Legend</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {LEGEND.map(({ label, color }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                  background: color,
                  boxShadow: `0 0 10px ${color}60`,
                  border: `2px solid ${color}40`
                }} />
                <span style={{ fontSize: '0.82rem', color: '#7fa8c9' }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title"><Map size={14} /> River Status Summary</div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>River</th><th>District</th><th>Score</th><th>Status</th></tr>
              </thead>
              <tbody>
                {rivers.map(r => (
                  <tr key={r.riverId}>
                    <td style={{ fontWeight: 600 }}>{r.riverName}</td>
                    <td style={{ color: '#7fa8c9', fontSize: '0.82rem' }}>{r.district}</td>
                    <td>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', fontWeight: 700, color: r.qualityColor }}>
                        {r.qualityScore?.toFixed(1) ?? '--'}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
                        color: r.qualityColor, background: `${r.qualityColor}14`, border: `1px solid ${r.qualityColor}30`
                      }}>
                        {r.qualityIndex}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
