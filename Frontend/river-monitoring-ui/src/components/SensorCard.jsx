import { Radio, MapPin, Calendar, Zap } from 'lucide-react'

const STATUS_CFG = {
  Active:      { color: '#00ff88', bg: 'rgba(0,255,136,0.1)',  glow: '0 0 12px rgba(0,255,136,0.4)',  pulse: true },
  Inactive:    { color: '#7fa8c9', bg: 'rgba(127,168,201,0.08)', glow: 'none', pulse: false },
  Maintenance: { color: '#ffd60a', bg: 'rgba(255,214,10,0.1)', glow: '0 0 12px rgba(255,214,10,0.4)', pulse: false },
  Faulty:      { color: '#ff2d55', bg: 'rgba(255,45,85,0.1)',  glow: '0 0 12px rgba(255,45,85,0.4)',  pulse: false },
}

export default function SensorCard({ sensor, onEdit, onDelete }) {
  const cfg = STATUS_CFG[sensor.statusName] || STATUS_CFG.Inactive

  return (
    <div className="card" style={{ position: 'relative' }}>
      {/* Status light */}
      <div style={{
        position: 'absolute', top: 16, right: 16,
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '3px 10px', borderRadius: 20,
        background: cfg.bg,
        border: `1px solid ${cfg.color}35`,
      }}>
        <div style={{
          width: 7, height: 7, borderRadius: '50%',
          background: cfg.color, boxShadow: cfg.glow,
          animation: cfg.pulse ? 'pulseDot 2s infinite' : 'none'
        }} />
        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: cfg.color, letterSpacing: '0.06em' }}>
          {sensor.statusName}
        </span>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, paddingRight: 80 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 10, flexShrink: 0,
          background: `rgba(0,212,255,0.1)`,
          border: '1px solid rgba(0,212,255,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: sensor.statusName === 'Active' ? '0 0 15px rgba(0,212,255,0.2)' : 'none'
        }}>
          <Radio size={20} color="#00d4ff" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e8f4fd' }}>{sensor.sensorName}</div>
          <div style={{ fontSize: '0.7rem', color: '#7fa8c9', marginTop: 2 }}>{sensor.sensorType} • {sensor.riverName}</div>
        </div>
      </div>

      {/* Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#7fa8c9' }}>
          <MapPin size={12} color="#3d6b8a" />
          {sensor.location || `${sensor.latitude?.toFixed(4)}, ${sensor.longitude?.toFixed(4)}`}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#7fa8c9' }}>
          <Calendar size={12} color="#3d6b8a" />
          Installed {new Date(sensor.installedDate).toLocaleDateString('en-IN')}
        </div>
        {sensor.lastReadingAt && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.72rem', color: '#3d6b8a' }}>
            <Zap size={11} color="#3d6b8a" />
            Last reading: {new Date(sensor.lastReadingAt).toLocaleString('en-IN', { hour12: false })}
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center', padding: '7px' }} onClick={() => onEdit?.(sensor)}>
          Configure
        </button>
        <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center', padding: '7px' }} onClick={() => onDelete?.(sensor.id)}>
          Remove
        </button>
      </div>
    </div>
  )
}
