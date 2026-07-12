import { useState, useEffect, useRef } from 'react'
import * as signalR from '@microsoft/signalr'
import { dashboardApi } from '../api/dashboardApi'
import { riverApi } from '../api/riverApi'
import { exportWaterQualityCsv } from '../api/auditApi'
import { LineChart } from '../components/ChartComponent'
import { Activity, Wifi, WifiOff, Zap, AlertTriangle, Download } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

// Thresholds aligned to CPCB / IS:10500 standards
const PARAMS = [
  { key: 'ph',               label: 'pH',           unit: '',      color: '#00d4ff', min: 6.5, max: 8.5,  std: 'IS:10500' },
  { key: 'dissolvedOxygen',  label: 'Dissolved O₂', unit: 'mg/L',  color: '#00ff88', min: 5,   max: 9,    std: 'CPCB B'   },
  { key: 'tds',              label: 'TDS',           unit: 'mg/L',  color: '#a855f7', min: 0,   max: 500,  std: 'IS:10500' },
  { key: 'temperature',      label: 'Temperature',   unit: '°C',    color: '#ff6b00', min: 10,  max: 30,   std: 'CPCB'     },
  { key: 'turbidity',        label: 'Turbidity',     unit: 'NTU',   color: '#ffd60a', min: 0,   max: 5,    std: 'IS:10500' },
  { key: 'waterQualityScore',label: 'WQI Score',     unit: '/100',  color: '#00d4ff', min: 60,  max: 100,  std: 'DSS'      },
]

export default function Monitoring() {
  const [rivers, setRivers] = useState([])
  const [selectedRiver, setSelectedRiver] = useState('')
  const [readings, setReadings] = useState([])
  const [connected, setConnected] = useState(false)
  const hubRef = useRef(null)

  useEffect(() => {
    riverApi.getAll().then(data => {
      setRivers(data)
      if (data.length > 0) setSelectedRiver(String(data[0].id))
    })
  }, [])

  useEffect(() => {
    if (!selectedRiver) return
    dashboardApi.getLatestReadings(Number(selectedRiver))
      .then(data => setReadings(data.slice(0, 20).reverse()))
  }, [selectedRiver])

  useEffect(() => {
    if (!selectedRiver) return
    const token = localStorage.getItem('token')
    const hub = new signalR.HubConnectionBuilder()
      .withUrl('/hubs/monitoring', { accessTokenFactory: () => token })
      .withAutomaticReconnect()
      .build()

    hub.on('NewReading', (reading) => {
      if (String(reading.riverId) === selectedRiver) {
        setReadings(prev => [...prev.slice(-19), reading])
      }
    })

    hub.start()
      .then(() => { setConnected(true); hub.invoke('JoinRiverGroup', selectedRiver) })
      .catch(() => setConnected(false))

    hub.onreconnected(() => setConnected(true))
    hub.onclose(() => setConnected(false))
    hubRef.current = hub
    return () => { hub.stop() }
  }, [selectedRiver])

  const labels = readings.map(r => format(new Date(r.recordedTime), 'HH:mm:ss'))
  const latest = readings[readings.length - 1]

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Live Sensor Monitor</div>
          <div className="page-subtitle">Real-time WebSocket data stream — updates every 10 seconds</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 700,
            color: connected ? '#00ff88' : '#ff2d55',
            padding: '6px 12px',
            background: connected ? 'rgba(0,255,136,0.08)' : 'rgba(255,45,85,0.08)',
            border: `1px solid ${connected ? 'rgba(0,255,136,0.25)' : 'rgba(255,45,85,0.25)'}`,
            borderRadius: 8, letterSpacing: '0.06em'
          }}>
            {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
            {connected ? 'LIVE' : 'OFFLINE'}
            {connected && <span className="pulse-dot" style={{ marginLeft: 4 }} />}
          </div>
          <select className="form-input form-select" value={selectedRiver}
            onChange={e => setSelectedRiver(e.target.value)} style={{ minWidth: 170 }}>
            {rivers.map(r => <option key={r.id} value={r.id}>{r.riverName}</option>)}
          </select>
          <button
            className="btn btn-ghost"
            style={{ padding: '6px 14px', fontSize: '0.78rem' }}
            onClick={() => {
              if (!selectedRiver) return
              exportWaterQualityCsv(
                Number(selectedRiver),
                new Date(Date.now() - 7 * 86400000),
                new Date()
              )
              toast.success('Downloading last 7 days — CSV')
            }}
          >
            <Download size={13} /> Export
          </button>
        </div>
      </div>

      {/* Live parameter cards */}
      {latest && (
        <div className="stats-grid" style={{ marginBottom: 20 }}>
          {PARAMS.map((p, i) => {
            const value = latest[p.key]
            const isNormal = p.key === 'waterQualityScore' ? value >= 60 : value >= p.min && value <= p.max
            const color = isNormal ? p.color : '#ff2d55'
            return (
              <div key={p.key} className="stat-card" style={{
                animationDelay: `${i * 0.06}s`,
                borderColor: isNormal ? 'rgba(0,212,255,0.1)' : 'rgba(255,45,85,0.3)',
                boxShadow: !isNormal ? '0 0 20px rgba(255,45,85,0.15)' : 'none'
              }}>
                <div className="stat-icon" style={{ background: `${color}12` }}>
                  {!isNormal ? <AlertTriangle size={18} color="#ff2d55" /> : <Zap size={18} color={color} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                    <span style={{ fontFamily: "'Orbitron', monospace", fontSize: '1.4rem', fontWeight: 700, color }}>
                      {typeof value === 'number' ? value.toFixed(p.key === 'tds' ? 0 : 2) : '--'}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: '#3d6b8a' }}>{p.unit}</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#7fa8c9', marginTop: 2 }}>{p.label}</div>
                  <div style={{ fontSize: '0.64rem', color: '#3d6b8a', marginTop: 1, fontFamily: "'JetBrains Mono', monospace" }}>
                    {p.min}–{p.max}{p.unit} · {p.std}
                  </div>
                </div>
                {!isNormal && <div style={{ fontSize: '0.65rem', color: '#ff2d55', fontWeight: 800, letterSpacing: '0.08em' }}>⚠ ALERT</div>}
              </div>
            )
          })}
        </div>
      )}

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-title"><Activity size={14} /> pH & Dissolved Oxygen</div>
          <LineChart labels={labels} height={200} datasets={[
            { label: 'pH', data: readings.map(r => r.ph), borderColor: '#00d4ff', backgroundColor: 'rgba(0,212,255,0.08)', fill: true, tension: 0.4 },
            { label: 'DO (mg/L)', data: readings.map(r => r.dissolvedOxygen), borderColor: '#00ff88', backgroundColor: 'rgba(0,255,136,0.08)', fill: true, tension: 0.4 },
          ]} />
        </div>
        <div className="card">
          <div className="card-title"><Zap size={14} /> TDS & Turbidity</div>
          <LineChart labels={labels} height={200} datasets={[
            { label: 'TDS (mg/L)', data: readings.map(r => r.tds), borderColor: '#a855f7', backgroundColor: 'rgba(168,85,247,0.08)', fill: true, tension: 0.4 },
            { label: 'Turbidity (NTU)', data: readings.map(r => r.turbidity), borderColor: '#ffd60a', backgroundColor: 'rgba(255,214,10,0.08)', fill: true, tension: 0.4 },
          ]} />
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span><Activity size={14} style={{ marginRight: 6 }} />Water Quality Index — Live Stream</span>
          {connected && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.65rem', color: '#00ff88', fontWeight: 600, letterSpacing: '0.08em' }}>
              <span className="blink">●</span> LIVE
            </span>
          )}
        </div>
        <LineChart labels={labels} height={160} datasets={[
          { label: 'WQI Score', data: readings.map(r => r.waterQualityScore), borderColor: '#00d4ff', backgroundColor: 'rgba(0,212,255,0.07)', fill: true, tension: 0.4 },
        ]} />
      </div>

      {readings.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 24px', color: '#3d6b8a', marginTop: 20 }}>
          <Activity size={36} style={{ opacity: 0.3, marginBottom: 12, display: 'block', margin: '0 auto 12px' }} />
          <div>Waiting for sensor data... Select a river to begin monitoring.</div>
        </div>
      )}
    </div>
  )
}
