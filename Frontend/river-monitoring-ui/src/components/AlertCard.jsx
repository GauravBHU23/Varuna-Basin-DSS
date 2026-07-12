import { AlertTriangle, CheckCircle, Clock, ShieldAlert } from 'lucide-react'

const SEV_CFG = {
  Critical: { color: '#ff2d55', bg: 'rgba(255,45,85,0.07)',  border: 'rgba(255,45,85,0.3)',  glow: '0 0 20px rgba(255,45,85,0.12)' },
  High:     { color: '#ff6b00', bg: 'rgba(255,107,0,0.07)', border: 'rgba(255,107,0,0.3)',  glow: '0 0 20px rgba(255,107,0,0.1)'  },
  Medium:   { color: '#ffd60a', bg: 'rgba(255,214,10,0.06)', border: 'rgba(255,214,10,0.25)', glow: 'none' },
  Low:      { color: '#00ff88', bg: 'rgba(0,255,136,0.05)',  border: 'rgba(0,255,136,0.2)',  glow: 'none' },
}

export default function AlertCard({ alert, onResolve }) {
  const cfg = SEV_CFG[alert.severityName] || SEV_CFG.Low

  return (
    <div style={{
      background: cfg.bg,
      border: `1px solid ${cfg.border}`,
      borderLeft: `3px solid ${cfg.color}`,
      borderRadius: 10,
      padding: '14px 18px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 14,
      transition: 'all 0.2s',
      boxShadow: alert.isResolved ? 'none' : cfg.glow,
    }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateX(2px)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 8, flexShrink: 0,
        background: `${cfg.color}15`,
        border: `1px solid ${cfg.color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <ShieldAlert size={17} color={cfg.color} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5, flexWrap: 'wrap' }}>
          <span style={{
            fontSize: '0.63rem', fontWeight: 800,
            color: cfg.color, background: `${cfg.color}18`,
            padding: '2px 8px', borderRadius: 4,
            letterSpacing: '0.1em',
            border: `1px solid ${cfg.color}30`
          }}>
            {alert.severityName?.toUpperCase()}
          </span>
          <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#e8f4fd' }}>
            {alert.alertType}
          </span>
          {alert.isResolved && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.72rem', color: '#00ff88', marginLeft: 'auto' }}>
              <CheckCircle size={12} /> Resolved
            </span>
          )}
        </div>
        <div style={{ fontSize: '0.82rem', color: '#bdd8ee', marginBottom: 8, lineHeight: 1.5 }}>
          {alert.message}
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: '0.73rem', color: '#3d6b8a', flexWrap: 'wrap' }}>
          <span>
            River: <strong style={{ color: '#7fa8c9' }}>{alert.riverName}</strong>
          </span>
          {alert.parameter && (
            <span>
              Parameter: <strong style={{ color: '#7fa8c9' }}>{alert.parameter}</strong>
              {alert.value != null && ` = ${alert.value}`}
            </span>
          )}
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={11} />
            {new Date(alert.createdAt).toLocaleString('en-IN', { hour12: false })}
          </span>
        </div>
      </div>

      {!alert.isResolved && onResolve && (
        <button
          className="btn btn-success"
          style={{ flexShrink: 0, fontSize: '0.73rem', padding: '6px 14px' }}
          onClick={() => onResolve(alert.id)}
        >
          Resolve
        </button>
      )}
    </div>
  )
}
