import { useState, useEffect } from 'react'
import { alertApi } from '../api/alertApi'
import AlertCard from '../components/AlertCard'
import { Bell, Filter, ShieldAlert, Download } from 'lucide-react'

import toast from 'react-hot-toast'
const exportAlertsCsv = (unresolvedOnly = false) => {
  const token = localStorage.getItem('token')
  fetch(`/api/alerts/export?unresolvedOnly=${unresolvedOnly}`, {
    headers: { Authorization: `Bearer ${token}` }
  })
    .then(r => r.blob())
    .then(blob => {
      const href = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = href
      a.download = `alerts-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(href)
    })
}

const SEV_COLORS = { Critical: '#ff2d55', High: '#ff6b00', Medium: '#ffd60a', Low: '#00ff88' }

export default function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  const load = (unresolved = false) => {
    alertApi.getAll(unresolved).then(setAlerts).finally(() => setLoading(false))
  }

  useEffect(() => { load(filter === 'unresolved') }, [filter])

  const handleResolve = async (id) => {
    try {
      await alertApi.resolve(id)
      toast.success('Alert resolved')
      load(filter === 'unresolved')
    } catch { toast.error('Failed to resolve alert') }
  }

  const severityCounts = Object.fromEntries(
    Object.keys(SEV_COLORS).map(s => [s, alerts.filter(a => a.severityName === s).length])
  )

  if (loading) return <div className="loading" style={{ height: '60vh' }}><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Alert Center</div>
          <div className="page-subtitle">{alerts.length} alerts — {alerts.filter(a => !a.isResolved).length} unresolved</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-ghost"
            style={{ padding: '8px 14px', fontSize: '0.78rem' }}
            onClick={() => { exportAlertsCsv(filter === 'unresolved'); toast.success('Downloading alerts CSV') }}
          >
            <Download size={13} /> Export
          </button>
          {[['all', 'All Alerts'], ['unresolved', 'Unresolved']].map(([f, label]) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
                borderRadius: 8, cursor: 'pointer', border: '1px solid',
                fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.04em',
                background: filter === f ? 'linear-gradient(135deg, #0080ff, #00d4ff)' : 'rgba(0,20,50,0.6)',
                color: filter === f ? '#fff' : '#7fa8c9',
                borderColor: filter === f ? 'transparent' : 'rgba(0,212,255,0.2)',
                transition: 'all 0.2s',
              }}
            >
              <Filter size={13} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Severity stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {Object.entries(severityCounts).map(([sev, count], i) => {
          const color = SEV_COLORS[sev]
          return (
            <div key={sev} className="stat-card" style={{
              animationDelay: `${i * 0.07}s`,
              borderColor: `${color}25`,
              boxShadow: count > 0 && sev !== 'Low' ? `0 0 20px ${color}15` : 'none'
            }}>
              <div className="stat-icon" style={{ background: `${color}12`, boxShadow: `0 0 15px ${color}25` }}>
                <Bell size={20} color={color} />
              </div>
              <div>
                <div className="stat-value" style={{ color, fontSize: '1.8rem' }}>{count}</div>
                <div className="stat-label" style={{ letterSpacing: '0.08em' }}>{sev}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Alert list */}
      {alerts.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 24px',
          color: '#3d6b8a'
        }}>
          <ShieldAlert size={40} style={{ opacity: 0.3, marginBottom: 12, display: 'block', margin: '0 auto 12px' }} />
          <div style={{ fontSize: '0.9rem' }}>No alerts found for selected filter</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {alerts.map((alert, i) => (
            <div key={alert.id} style={{ animation: `slideInLeft 0.35s ease ${i * 0.04}s both` }}>
              <AlertCard alert={alert} onResolve={handleResolve} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
