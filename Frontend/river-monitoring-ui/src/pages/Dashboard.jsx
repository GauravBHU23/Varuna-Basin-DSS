import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { dashboardApi } from '../api/dashboardApi'
import { LineChart, WaterQualityGauge } from '../components/ChartComponent'
import { Waves, Radio, Bell, TrendingUp, AlertTriangle, Activity, Droplets, Zap, FlaskConical } from 'lucide-react'
import { format } from 'date-fns'

function AnimatedNumber({ target, duration = 1200 }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const num = parseFloat(String(target).replace(/[^0-9.]/g, '')) || 0
    const step = num / (duration / 16)
    let cur = 0
    const t = setInterval(() => {
      cur += step
      if (cur >= num) { setVal(num); clearInterval(t) }
      else setVal(cur)
    }, 16)
    return () => clearInterval(t)
  }, [target, duration])
  const formatted = typeof target === 'string' && target.includes('/')
    ? target
    : String(target).includes('.')
      ? val.toFixed(1)
      : Math.floor(val)
  return <span>{formatted}</span>
}

function QualityBadge({ score, label }) {
  const cfg =
    score >= 80 ? { color: '#00ff88', bg: 'rgba(0,255,136,0.1)', border: 'rgba(0,255,136,0.3)' } :
    score >= 60 ? { color: '#84cc16', bg: 'rgba(132,204,22,0.1)', border: 'rgba(132,204,22,0.3)' } :
    score >= 40 ? { color: '#ffd60a', bg: 'rgba(255,214,10,0.1)', border: 'rgba(255,214,10,0.3)' } :
    score >= 20 ? { color: '#ff6b00', bg: 'rgba(255,107,0,0.1)', border: 'rgba(255,107,0,0.3)' } :
                  { color: '#ff2d55', bg: 'rgba(255,45,85,0.1)', border: 'rgba(255,45,85,0.3)' }
  return (
    <span style={{
      padding: '2px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600,
      color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`,
      letterSpacing: '0.04em'
    }}>
      {label}
    </span>
  )
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [trend, setTrend] = useState(null)
  const [selectedRiver, setSelectedRiver] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    dashboardApi.getSummary()
      .then(data => {
        setSummary(data)
        if (data.riverSummaries?.length > 0) setSelectedRiver(data.riverSummaries[0].riverId)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedRiver) return
    dashboardApi.getTrend(selectedRiver, 7).then(setTrend)
  }, [selectedRiver])

  if (loading) return (
    <div className="loading" style={{ height: '70vh' }}>
      <div className="spinner" />
      <span style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#00d4ff', letterSpacing: '0.06em', fontSize: '0.78rem', fontWeight: 600 }}>
        LOADING DSS DATA...
      </span>
    </div>
  )

  const hasData = (summary?.recentReadings?.length ?? 0) > 0

  const stats = [
    { label: 'Total Rivers',     value: summary?.totalRivers ?? 0,                icon: Waves,     color: '#00d4ff', bg: 'rgba(0,212,255,0.12)', glow: '0 0 20px rgba(0,212,255,0.3)' },
    { label: 'Active Sensors',   value: `${summary?.activeSensors ?? 0}/${summary?.totalSensors ?? 0}`, icon: Radio, color: '#00ff88', bg: 'rgba(0,255,136,0.12)', glow: '0 0 20px rgba(0,255,136,0.3)' },
    { label: 'Unresolved Alerts',value: summary?.unresolvedAlerts ?? 0,            icon: Bell,      color: '#ff2d55', bg: 'rgba(255,45,85,0.12)',  glow: '0 0 20px rgba(255,45,85,0.3)'  },
    { label: 'Avg Quality Score', value: `${summary?.averageWaterQualityScore ?? 0}`, icon: TrendingUp, color: '#a855f7', bg: 'rgba(168,85,247,0.12)', glow: '0 0 20px rgba(168,85,247,0.3)' },
  ]

  const trendLabels = trend?.map(t => format(new Date(t.date), 'dd MMM')) || []
  const phDataset   = { label: 'pH', data: trend?.map(t => t.avgPH) || [], borderColor: '#00d4ff', backgroundColor: 'rgba(0,212,255,0.07)', fill: true, tension: 0.4 }
  const doDataset   = { label: 'DO (mg/L)', data: trend?.map(t => t.avgDO) || [], borderColor: '#00ff88', backgroundColor: 'rgba(0,255,136,0.07)', fill: true, tension: 0.4 }
  const scoreDataset = { label: 'WQI Score', data: trend?.map(t => t.avgScore) || [], borderColor: '#a855f7', backgroundColor: 'rgba(168,85,247,0.07)', fill: true, tension: 0.4 }

  return (
    <div>
      {/* Stats row */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div key={s.label} className="stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="stat-icon" style={{ background: s.bg, boxShadow: s.glow }}>
              <s.icon size={22} color={s.color} />
            </div>
            <div>
              <div className="stat-value" style={{ color: s.color }}>
                <AnimatedNumber target={s.value} />
              </div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state — no sensor readings yet */}
      {!hasData && (
        <div style={{
          margin: '8px 0 18px', padding: '40px 24px', borderRadius: 14, textAlign: 'center',
          background: 'rgba(0,20,50,0.5)', border: '1px dashed rgba(0,212,255,0.2)'
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 14 }}>📡</div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#e8f4fd', marginBottom: 8 }}>
            Awaiting Sensor Data
          </div>
          <div style={{ fontSize: '0.82rem', color: '#7fa8c9', maxWidth: 460, margin: '0 auto 20px', lineHeight: 1.6 }}>
            System is ready. Rivers and sensors are configured. No water quality readings have been recorded yet.
            Use <strong style={{ color: '#00d4ff' }}>Manual Data Entry</strong> to submit the first readings, or connect IoT sensors to begin live monitoring.
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/data-entry')}>
            <FlaskConical size={14} /> Enter First Reading
          </button>
        </div>
      )}

      {/* River quality + recent readings */}
      {hasData && (
        <div className="grid-2" style={{ marginBottom: 18 }}>
          {/* River Quality Cards */}
          <div className="card">
            <div className="card-title"><Droplets size={14} /> River Quality Overview</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 12 }}>
              {summary?.riverSummaries?.filter(r => r.qualityScore > 0).map(r => (
                <div
                  key={r.riverId}
                  onClick={() => setSelectedRiver(r.riverId)}
                  style={{
                    cursor: 'pointer', textAlign: 'center', padding: '10px 6px',
                    borderRadius: 10, transition: 'all 0.2s',
                    border: `1px solid ${selectedRiver === r.riverId ? 'rgba(0,212,255,0.4)' : 'rgba(0,212,255,0.08)'}`,
                    background: selectedRiver === r.riverId ? 'rgba(0,212,255,0.08)' : 'rgba(0,20,50,0.4)',
                    boxShadow: selectedRiver === r.riverId ? '0 0 20px rgba(0,212,255,0.15)' : 'none',
                  }}
                >
                  <WaterQualityGauge score={r.qualityScore} size={80} />
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: 6, color: '#e8f4fd' }}>{r.riverName}</div>
                  <div style={{ fontSize: '0.65rem', color: '#7fa8c9', marginTop: 2 }}>{r.district}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Latest readings */}
          <div className="card">
            <div className="card-title"><Activity size={14} /> Latest Sensor Readings</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {summary?.recentReadings?.slice(0, 6).map(r => (
                <div key={r.id} className="data-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#e8f4fd' }}>{r.riverName}</div>
                    <div style={{ fontSize: '0.7rem', color: '#7fa8c9', marginTop: 2, fontFamily: "'JetBrains Mono', monospace" }}>
                      pH:{r.ph?.toFixed(1)} | DO:{r.dissolvedOxygen?.toFixed(1)} | {r.temperature?.toFixed(0)}°C
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <QualityBadge score={r.qualityScore} label={r.qualityIndexName} />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', color: '#3d6b8a' }}>
                      {r.qualityScore?.toFixed(0)}/100
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      {hasData && trend && (
        <div className="grid-2" style={{ marginBottom: 18 }}>
          <div className="card">
            <div className="card-title"><Zap size={14} /> pH & Dissolved Oxygen — 7 Day Trend</div>
            <LineChart labels={trendLabels} datasets={[phDataset, doDataset]} height={220} />
          </div>
          <div className="card">
            <div className="card-title"><TrendingUp size={14} /> Water Quality Index — 7 Day Trend</div>
            <LineChart labels={trendLabels} datasets={[scoreDataset]} height={220} />
          </div>
        </div>
      )}

      {/* Full readings table */}
      {hasData && (
        <div className="card">
          <div className="card-title"><Activity size={14} /> All Recent Sensor Data</div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>River</th><th>Sensor</th><th>pH</th><th>DO</th>
                  <th>TDS</th><th>Temp</th><th>Turbidity</th>
                  <th>BOD</th><th>Score</th><th>Status</th><th>Time</th>
                </tr>
              </thead>
              <tbody>
                {summary?.recentReadings?.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.riverName}</td>
                    <td style={{ color: '#7fa8c9', fontSize: '0.8rem' }}>{r.sensorName}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>{r.ph?.toFixed(2)}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>{r.dissolvedOxygen?.toFixed(2)}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>{r.tds?.toFixed(0)}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>{r.temperature?.toFixed(1)}°C</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>{r.turbidity?.toFixed(2)}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>{r.bod?.toFixed(2)}</td>
                    <td>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem', fontWeight: 700,
                        color: r.qualityScore >= 60 ? '#00ff88' : r.qualityScore >= 40 ? '#ffd60a' : '#ff2d55' }}>
                        {r.qualityScore?.toFixed(1)}
                      </span>
                    </td>
                    <td><QualityBadge score={r.qualityScore} label={r.qualityIndexName} /></td>
                    <td style={{ color: '#3d6b8a', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace" }}>
                      {new Date(r.recordedTime).toLocaleTimeString('en-IN', { hour12: false })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
