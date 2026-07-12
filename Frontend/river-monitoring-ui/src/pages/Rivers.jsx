import { useState, useEffect } from 'react'
import { riverApi } from '../api/riverApi'
import { dashboardApi } from '../api/dashboardApi'
import { Waves, Plus, Brain, X, MapPin, Ruler, Activity } from 'lucide-react'
import toast from 'react-hot-toast'

function QualityBar({ score }) {
  const color = score >= 80 ? '#00ff88' : score >= 60 ? '#84cc16' : score >= 40 ? '#ffd60a' : score >= 20 ? '#ff6b00' : '#ff2d55'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: '0.7rem', color: '#7fa8c9' }}>WQI</span>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>{score?.toFixed(0) ?? '--'}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${score ?? 0}%`, background: color, boxShadow: `0 0 8px ${color}60` }} />
      </div>
    </div>
  )
}

export default function Rivers() {
  const [rivers, setRivers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [aiData, setAiData] = useState(null)
  const [aiRiver, setAiRiver] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ riverName: '', state: '', district: '', latitude: '', longitude: '', description: '', lengthKm: '' })

  useEffect(() => { riverApi.getAll().then(setRivers).finally(() => setLoading(false)) }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await riverApi.create({ ...form, latitude: +form.latitude, longitude: +form.longitude, lengthKm: +form.lengthKm })
      toast.success('River added to system!')
      setShowForm(false)
      riverApi.getAll().then(setRivers)
      setForm({ riverName: '', state: '', district: '', latitude: '', longitude: '', description: '', lengthKm: '' })
    } catch { toast.error('Failed to add river') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Remove this river from the system?')) return
    await riverApi.delete(id)
    toast.success('River removed')
    riverApi.getAll().then(setRivers)
  }

  const handleAi = async (river) => {
    setAiRiver(river.riverName)
    setAiData(null)
    setAiLoading(true)
    try {
      const data = await dashboardApi.getAiRecommendations(river.id)
      setAiData(data)
    } finally { setAiLoading(false) }
  }

  const qColor = s => s >= 80 ? '#00ff88' : s >= 60 ? '#84cc16' : s >= 40 ? '#ffd60a' : s >= 20 ? '#ff6b00' : '#ff2d55'

  if (loading) return <div className="loading" style={{ height: '60vh' }}><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">River Registry</div>
          <div className="page-subtitle">{rivers.length} water bodies monitored across India</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={15} /> Add River
        </button>
      </div>

      {/* River cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {rivers.map((r, i) => (
          <div key={r.id} className="card" style={{ animation: `fadeInUp 0.4s ease ${i * 0.06}s both` }}>
            {/* Card header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 10,
                  background: 'linear-gradient(135deg, rgba(0,100,200,0.3), rgba(0,212,255,0.2))',
                  border: '1px solid rgba(0,212,255,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Waves size={20} color="#00d4ff" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#e8f4fd' }}>{r.riverName}</div>
                  <div style={{ fontSize: '0.7rem', color: '#7fa8c9', marginTop: 2 }}>{r.state}</div>
                </div>
              </div>
              <div style={{
                padding: '3px 10px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700,
                color: qColor(r.latestQualityScore),
                background: `${qColor(r.latestQualityScore)}14`,
                border: `1px solid ${qColor(r.latestQualityScore)}30`,
                letterSpacing: '0.04em'
              }}>
                {r.latestQualityIndex || 'No Data'}
              </div>
            </div>

            {/* Meta */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: '#7fa8c9' }}>
                <MapPin size={12} color="#3d6b8a" /> {r.district}
              </div>
              {r.lengthKm > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: '#7fa8c9' }}>
                  <Ruler size={12} color="#3d6b8a" /> {r.lengthKm} km
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: '#7fa8c9' }}>
                <Activity size={12} color="#3d6b8a" /> {r.sensorCount} sensors
              </div>
            </div>

            {/* Quality bar */}
            <QualityBar score={r.latestQualityScore} />

            {/* Actions */}
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button
                className="btn btn-primary"
                style={{ flex: 1, justifyContent: 'center', padding: '8px', fontSize: '0.75rem' }}
                onClick={() => handleAi(r)}
              >
                <Brain size={13} /> AI Analysis
              </button>
              <button
                className="btn btn-danger"
                style={{ padding: '8px 14px', fontSize: '0.75rem' }}
                onClick={() => handleDelete(r.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add River Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal-card">
            <div className="modal-title"><Waves size={16} /> Add New River</div>
            <form onSubmit={handleCreate}>
              {[
                ['riverName', 'River Name', 'text', true],
                ['state', 'State', 'text', true],
                ['district', 'District', 'text', true],
                ['latitude', 'Latitude', 'number', true],
                ['longitude', 'Longitude', 'number', true],
                ['lengthKm', 'Length (km)', 'number', false],
                ['description', 'Description', 'text', false],
              ].map(([field, label, type, req]) => (
                <div key={field} className="form-group">
                  <label className="form-label">{label}</label>
                  <input type={type} className="form-input" value={form[field]}
                    onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
                    step={type === 'number' ? 'any' : undefined} required={req} />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add River</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Modal */}
      {(aiLoading || aiData) && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setAiData(null)}>
          <div className="modal-card" style={{ maxWidth: 600 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <div className="modal-title"><Brain size={15} /> AI DSS — {aiRiver}</div>
              <button onClick={() => setAiData(null)} className="btn btn-ghost" style={{ padding: '4px 8px' }}><X size={16} /></button>
            </div>

            {aiLoading && <div className="loading" style={{ height: 120 }}><div className="spinner" /></div>}

            {aiData && <>
              {/* Score row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 18 }}>
                {[
                  { label: 'Quality Score', value: aiData.waterQualityScore?.toFixed(1), color: qColor(aiData.waterQualityScore) },
                  { label: 'Risk Level', value: aiData.riskLevel, color: aiData.riskLevel === 'Low' ? '#00ff88' : aiData.riskLevel === 'Moderate' ? '#ffd60a' : '#ff2d55' },
                  { label: 'Status', value: aiData.overallStatus?.split(' ').slice(0,2).join(' '), color: '#00d4ff' }
                ].map(item => (
                  <div key={item.label} style={{
                    textAlign: 'center', padding: '12px 8px', borderRadius: 10,
                    background: 'rgba(0,20,50,0.6)', border: '1px solid rgba(0,212,255,0.1)'
                  }}>
                    <div style={{ fontFamily: "'Orbitron', monospace", fontSize: '1.3rem', fontWeight: 700, color: item.color }}>{item.value}</div>
                    <div style={{ fontSize: '0.68rem', color: '#7fa8c9', marginTop: 4, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{item.label}</div>
                  </div>
                ))}
              </div>

              {/* Parameters */}
              {aiData.parameterAnalysis?.length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: '0.72rem', color: '#00d4ff', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, fontWeight: 600 }}>Parameter Analysis</div>
                  {aiData.parameterAnalysis.map(p => (
                    <div key={p.parameter} className="data-row">
                      <span style={{ color: '#7fa8c9', fontSize: '0.8rem', minWidth: 80 }}>{p.parameter}</span>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem' }}>{p.value?.toFixed(2)} {p.unit}</span>
                      <span style={{ color: p.status === 'Normal' ? '#00ff88' : '#ff2d55', fontWeight: 600, fontSize: '0.75rem' }}>{p.status}</span>
                      <span style={{ color: '#3d6b8a', fontSize: '0.7rem' }}>{p.normalRange}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Issues */}
              {aiData.issues?.length > 0 && (
                <div style={{ marginBottom: 12, padding: '12px', background: 'rgba(255,45,85,0.06)', border: '1px solid rgba(255,45,85,0.2)', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.72rem', color: '#ff2d55', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Issues Detected</div>
                  {aiData.issues.map((iss, i) => <div key={i} style={{ fontSize: '0.8rem', color: '#fca5a5', padding: '3px 0' }}>⚠ {iss}</div>)}
                </div>
              )}

              {/* Recommendations */}
              {aiData.recommendations?.length > 0 && (
                <div style={{ padding: '12px', background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.15)', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.72rem', color: '#00ff88', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Recommendations</div>
                  {aiData.recommendations.map((r, i) => <div key={i} style={{ fontSize: '0.8rem', color: '#86efac', padding: '3px 0' }}>✓ {r}</div>)}
                </div>
              )}

              {aiData.actionRequired && (
                <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 8, fontSize: '0.8rem', color: '#7fa8c9' }}>
                  <strong style={{ color: '#00d4ff' }}>Action Required: </strong>{aiData.actionRequired}
                </div>
              )}
            </>}
          </div>
        </div>
      )}
    </div>
  )
}
