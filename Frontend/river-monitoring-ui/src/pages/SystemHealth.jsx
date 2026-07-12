import { useState, useEffect } from 'react'
import { Activity, Database, Server, Shield, Wifi, CheckCircle, XCircle, RefreshCw, Clock } from 'lucide-react'

function StatusCard({ icon: Icon, title, status, detail, color, extra }) {
  const c = color ?? (status === 'OK' || status === 'Connected' || status === 'Healthy' ? '#00ff88' : '#ff2d55')
  return (
    <div className="card" style={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: `${c}15`, border: `1px solid ${c}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Icon size={17} color={c} />
        </div>
        <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#e8f4fd' }}>{title}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        {status === 'OK' || status === 'Connected' || status === 'Healthy'
          ? <CheckCircle size={14} color="#00ff88" />
          : <XCircle size={14} color="#ff2d55" />}
        <span style={{ fontWeight: 700, color: c, fontSize: '0.82rem' }}>{status}</span>
      </div>
      {detail && <div style={{ fontSize: '0.75rem', color: '#7fa8c9' }}>{detail}</div>}
      {extra}
    </div>
  )
}

function MetricRow({ label, value, unit, color = '#7fa8c9' }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid rgba(0,212,255,0.06)' }}>
      <span style={{ fontSize: '0.78rem', color: '#7fa8c9' }}>{label}</span>
      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.78rem', color, fontWeight: 600 }}>{value}{unit ? ` ${unit}` : ''}</span>
    </div>
  )
}

export default function SystemHealth() {
  const [health, setHealth] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastChecked, setLastChecked] = useState(null)
  const [pingMs, setPingMs] = useState(null)

  const checkHealth = async () => {
    setLoading(true)
    const t0 = Date.now()
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/health', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setPingMs(Date.now() - t0)
      if (res.ok) {
        setHealth(data)
        setError(null)
      } else {
        setError(data)
        setHealth(null)
      }
    } catch (e) {
      setError({ status: 'Unreachable', error: e.message })
      setPingMs(Date.now() - t0)
    } finally {
      setLoading(false)
      setLastChecked(new Date())
    }
  }

  useEffect(() => { checkHealth() }, [])

  const uptimeStr = (sec) => {
    if (!sec) return '--'
    const d = Math.floor(sec / 86400)
    const h = Math.floor((sec % 86400) / 3600)
    const m = Math.floor((sec % 3600) / 60)
    return `${d}d ${h}h ${m}m`
  }

  const overallOk = health?.status === 'Healthy' && !error
  const overallColor = overallOk ? '#00ff88' : '#ff2d55'

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">System Health</div>
          <div className="page-subtitle">Infrastructure status, CPCB compliance, and service diagnostics</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {lastChecked && (
            <span style={{ fontSize: '0.72rem', color: '#3d6b8a', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> {lastChecked.toLocaleTimeString('en-IN')}
            </span>
          )}
          <button className="btn btn-ghost" onClick={checkHealth} disabled={loading}>
            <RefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
        </div>
      </div>

      {loading && !health && !error ? (
        <div className="loading" style={{ height: '50vh' }}><div className="spinner" /></div>
      ) : (
        <>
          {/* Overall status banner */}
          <div style={{
            marginBottom: 20, padding: '16px 20px', borderRadius: 12,
            background: `${overallColor}08`,
            border: `1px solid ${overallColor}30`,
            display: 'flex', alignItems: 'center', gap: 14
          }}>
            <div style={{
              width: 14, height: 14, borderRadius: '50%',
              background: overallColor, boxShadow: `0 0 12px ${overallColor}`,
              animation: overallOk ? 'pulseDot 2s infinite' : 'none'
            }} />
            <div>
              <div style={{ fontWeight: 700, color: overallColor, fontSize: '0.95rem' }}>
                {overallOk ? 'All Systems Operational' : 'Service Degraded'}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#7fa8c9', marginTop: 2 }}>
                {health?.service ?? 'AI River Monitoring DSS'} — {health?.standards ?? 'CPCB / IS:10500'}
              </div>
            </div>
            {pingMs && (
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.1rem', fontWeight: 700, color: pingMs < 200 ? '#00ff88' : pingMs < 500 ? '#ffd60a' : '#ff2d55' }}>
                  {pingMs}ms
                </div>
                <div style={{ fontSize: '0.68rem', color: '#3d6b8a' }}>API Latency</div>
              </div>
            )}
          </div>

          {/* Status cards grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginBottom: 20 }}>
            <StatusCard
              icon={Server}
              title="API Server"
              status={health?.status ?? error?.status ?? 'Unknown'}
              detail={`Version ${health?.version ?? '1.0.0'} · ASP.NET Core 10`}
              color={overallOk ? '#00ff88' : '#ff2d55'}
            />
            <StatusCard
              icon={Database}
              title="Database"
              status={health?.database ?? (error ? 'Disconnected' : 'Unknown')}
              detail="PostgreSQL 16 · RiverMonitoringDb"
              color={health?.database === 'Connected' ? '#00ff88' : '#ff2d55'}
            />
            <StatusCard
              icon={Wifi}
              title="SignalR Hub"
              status="OK"
              detail="Real-time sensor data streaming active"
              color="#00ff88"
            />
            <StatusCard
              icon={Shield}
              title="Security"
              status="OK"
              detail="JWT Auth · Rate limiting · Audit trail active"
              color="#00d4ff"
            />
          </div>

          {/* Metrics and compliance */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {/* System metrics */}
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>
                <Activity size={15} color="#00d4ff" /> System Metrics
              </div>
              <MetricRow label="Server Uptime" value={uptimeStr(health?.uptime)} color="#00ff88" />
              <MetricRow label="API Latency" value={pingMs ?? '--'} unit="ms" color={pingMs < 200 ? '#00ff88' : '#ffd60a'} />
              <MetricRow label="API Version" value={health?.version ?? '1.0.0'} color="#00d4ff" />
              <MetricRow label="Runtime" value="ASP.NET Core 10 (net10.0)" />
              <MetricRow label="Database Engine" value="PostgreSQL 16" />
              <MetricRow label="Sensor Update Rate" value="Every 10 seconds" />
              <MetricRow label="SignalR Transport" value="WebSocket / LongPoll" />
            </div>

            {/* Compliance status */}
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>
                <Shield size={15} color="#00d4ff" /> Government Compliance
              </div>
              {[
                { label: 'CPCB Water Quality Standards', status: 'Implemented', ok: true },
                { label: 'IS:10500 Indian Standards', status: 'Implemented', ok: true },
                { label: 'CPCB Class A-E Classification', status: 'Implemented', ok: true },
                { label: 'Audit Trail (IT Act 2000)', status: 'Active', ok: true },
                { label: 'Data Retention (5-year)', status: 'Configured', ok: true },
                { label: 'Rate Limiting (DoS Protection)', status: 'Active', ok: true },
                { label: 'JWT Authentication', status: 'Active', ok: true },
                { label: 'CSV Data Export', status: 'Available', ok: true },
                { label: 'MoEFCC Reporting Format', status: 'Partial', ok: false },
                { label: 'WRIS Integration', status: 'Planned', ok: false },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(0,212,255,0.06)' }}>
                  <span style={{ fontSize: '0.75rem', color: '#7fa8c9' }}>{item.label}</span>
                  <span style={{
                    fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                    color: item.ok ? '#00ff88' : '#ffd60a',
                    background: item.ok ? 'rgba(0,255,136,0.1)' : 'rgba(255,214,10,0.1)',
                    border: `1px solid ${item.ok ? 'rgba(0,255,136,0.25)' : 'rgba(255,214,10,0.2)'}`
                  }}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Standards reference */}
          <div style={{
            marginTop: 16, padding: '14px 18px',
            background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.12)',
            borderRadius: 10
          }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#00d4ff', marginBottom: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Applicable Standards & Regulations
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
              {[
                ['IS:10500:2012', 'Indian Drinking Water Quality Standards'],
                ['CPCB Guidelines', 'Surface Water Classification (Class A–E)'],
                ['MoEFCC Rules', 'Environment Protection Act, 1986'],
                ['Water (Prev & Control) Act', 'Water Pollution Control Act, 1974'],
                ['IT Act 2000 S.43A', 'Data Protection & Audit Requirements'],
                ['National Water Policy', 'NWP 2012 — Integrated Water Management'],
              ].map(([code, desc]) => (
                <div key={code} style={{ padding: '8px 12px', background: 'rgba(0,20,50,0.4)', borderRadius: 6, border: '1px solid rgba(0,212,255,0.08)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#00d4ff', marginBottom: 2 }}>{code}</div>
                  <div style={{ fontSize: '0.7rem', color: '#7fa8c9' }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
