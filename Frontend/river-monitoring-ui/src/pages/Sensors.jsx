import { useState, useEffect } from 'react'
import { sensorApi } from '../api/sensorApi'
import { riverApi } from '../api/riverApi'
import SensorCard from '../components/SensorCard'
import { Plus, X, Search, Radio, Filter } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Sensors() {
  const [sensors, setSensors] = useState([])
  const [rivers, setRivers] = useState([])
  const [search, setSearch] = useState('')
  const [filterRiver, setFilterRiver] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    riverId: '', sensorName: '', sensorType: 'Multi-Parameter',
    latitude: '', longitude: '', location: '',
    installedDate: new Date().toISOString().slice(0, 10)
  })

  const load = () => sensorApi.getAll().then(setSensors).finally(() => setLoading(false))
  useEffect(() => { Promise.all([load(), riverApi.getAll().then(setRivers)]) }, [])

  const filtered = sensors.filter(s => {
    const matchSearch = s.sensorName.toLowerCase().includes(search.toLowerCase()) ||
      s.riverName.toLowerCase().includes(search.toLowerCase())
    const matchRiver = !filterRiver || String(s.riverId) === filterRiver
    return matchSearch && matchRiver
  })

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await sensorApi.create({ ...form, riverId: +form.riverId, latitude: +form.latitude, longitude: +form.longitude })
      toast.success('Sensor deployed!')
      setShowForm(false)
      load()
    } catch { toast.error('Failed to add sensor') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Decommission this sensor?')) return
    await sensorApi.delete(id)
    toast.success('Sensor removed')
    load()
  }

  const statusConfig = {
    Active:      { color: '#00ff88', bg: 'rgba(0,255,136,0.12)', glow: 'rgba(0,255,136,0.3)' },
    Inactive:    { color: '#7fa8c9', bg: 'rgba(127,168,201,0.08)', glow: 'transparent' },
    Maintenance: { color: '#ffd60a', bg: 'rgba(255,214,10,0.12)', glow: 'rgba(255,214,10,0.3)' },
    Faulty:      { color: '#ff2d55', bg: 'rgba(255,45,85,0.12)', glow: 'rgba(255,45,85,0.3)' },
  }

  const statusCounts = Object.fromEntries(
    Object.keys(statusConfig).map(s => [s, sensors.filter(x => x.statusName === s).length])
  )

  if (loading) return <div className="loading" style={{ height: '60vh' }}><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Sensor Network</div>
          <div className="page-subtitle">{sensors.length} IoT sensors deployed across all rivers</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={15} /> Deploy Sensor
        </button>
      </div>

      {/* Status stats */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {Object.entries(statusCounts).map(([status, count], i) => {
          const cfg = statusConfig[status]
          return (
            <div key={status} className="stat-card" style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="stat-icon" style={{ background: cfg.bg, boxShadow: `0 0 15px ${cfg.glow}` }}>
                <div style={{
                  width: 10, height: 10, borderRadius: '50%', background: cfg.color,
                  boxShadow: `0 0 8px ${cfg.color}`,
                  animation: status === 'Active' ? 'pulseDot 2s infinite' : 'none'
                }} />
              </div>
              <div>
                <div className="stat-value" style={{ color: cfg.color, fontSize: '1.6rem' }}>{count}</div>
                <div className="stat-label">{status}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
          <input className="form-input" placeholder="Search sensors, rivers..." style={{ paddingLeft: 36 }}
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ position: 'relative' }}>
          <Filter size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
          <select className="form-input form-select" style={{ paddingLeft: 34, minWidth: 160 }} value={filterRiver} onChange={e => setFilterRiver(e.target.value)}>
            <option value="">All Rivers</option>
            {rivers.map(r => <option key={r.id} value={r.id}>{r.riverName}</option>)}
          </select>
        </div>
      </div>

      {/* Sensor cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 16 }}>
        {filtered.map((sensor, i) => (
          <div key={sensor.id} style={{ animation: `fadeInUp 0.4s ease ${i * 0.04}s both` }}>
            <SensorCard sensor={sensor} onDelete={handleDelete} />
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{
            gridColumn: '1/-1', textAlign: 'center', padding: '60px 24px',
            color: '#3d6b8a', fontSize: '0.9rem'
          }}>
            <Radio size={36} style={{ opacity: 0.3, marginBottom: 12, display: 'block', margin: '0 auto 12px' }} />
            No sensors match your search criteria
          </div>
        )}
      </div>

      {/* Add Sensor Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal-card">
            <div className="modal-title"><Radio size={15} /> Deploy New Sensor</div>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Assign to River</label>
                <select className="form-input form-select" value={form.riverId}
                  onChange={e => setForm(p => ({ ...p, riverId: e.target.value }))} required>
                  <option value="">Select River</option>
                  {rivers.map(r => <option key={r.id} value={r.id}>{r.riverName}</option>)}
                </select>
              </div>
              {[
                ['sensorName', 'Sensor Name', 'text', true],
                ['latitude', 'Latitude', 'number', true],
                ['longitude', 'Longitude', 'number', true],
                ['location', 'Location Description', 'text', false],
                ['installedDate', 'Installation Date', 'date', true],
              ].map(([field, label, type, req]) => (
                <div key={field} className="form-group">
                  <label className="form-label">{label}</label>
                  <input type={type} className="form-input" value={form[field]}
                    onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
                    step={type === 'number' ? 'any' : undefined} required={req} />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Sensor Type</label>
                <select className="form-input form-select" value={form.sensorType}
                  onChange={e => setForm(p => ({ ...p, sensorType: e.target.value }))}>
                  {['Multi-Parameter', 'Chemical', 'Biological', 'Physical'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Deploy Sensor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
