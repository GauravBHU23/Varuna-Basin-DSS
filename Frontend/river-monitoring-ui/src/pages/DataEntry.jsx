import { useState, useEffect } from 'react'
import { waterQualityApi } from '../api/waterQualityApi'
import { riverApi } from '../api/riverApi'
import { sensorApi } from '../api/sensorApi'
import { FlaskConical, Droplets, Thermometer, Wind, CheckCircle, AlertTriangle, Send, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

const CPCB_LIMITS = {
  ph:   { min: 6.5, max: 8.5, unit: '', label: 'pH', ideal: '6.5–8.5 (IS:10500)' },
  do:   { min: 5,   max: 14,  unit: 'mg/L', label: 'Dissolved Oxygen (DO)', ideal: '≥ 5 mg/L' },
  tds:  { min: 0,   max: 500, unit: 'mg/L', label: 'TDS (Total Dissolved Solids)', ideal: '< 500 mg/L' },
  temp: { min: 10,  max: 30,  unit: '°C',   label: 'Temperature', ideal: '10–30 °C' },
  turb: { min: 0,   max: 1,   unit: 'NTU',  label: 'Turbidity', ideal: '< 1 NTU' },
  bod:  { min: 0,   max: 3,   unit: 'mg/L', label: 'BOD (5-day)', ideal: '< 3 mg/L' },
  cod:  { min: 0,   max: 10,  unit: 'mg/L', label: 'COD', ideal: '< 10 mg/L' },
  no3:  { min: 0,   max: 45,  unit: 'mg/L', label: 'Nitrate (NO₃)', ideal: '< 45 mg/L' },
  po4:  { min: 0,   max: 0.1, unit: 'mg/L', label: 'Phosphate (PO₄)', ideal: '< 0.1 mg/L' },
}

function StatusIndicator({ value, min, max }) {
  if (value === '' || value === null || value === undefined) return null
  const v = parseFloat(value)
  if (isNaN(v)) return null
  const ok = v >= min && v <= max
  return ok
    ? <CheckCircle size={14} color="#00ff88" style={{ flexShrink: 0 }} />
    : <AlertTriangle size={14} color="#ffd60a" style={{ flexShrink: 0 }} />
}

function Field({ id, lim, value, onChange }) {
  const v = parseFloat(value)
  const hasValue = value !== '' && !isNaN(v)
  const outOfRange = hasValue && (v < lim.min || v > lim.max)
  return (
    <div className="form-group">
      <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{lim.label}</span>
        <span style={{ fontSize: '0.65rem', color: '#3d6b8a', fontWeight: 400 }}>{lim.ideal}</span>
      </label>
      <div style={{ position: 'relative' }}>
        <input
          type="number"
          step="0.01"
          className="form-input"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={`e.g. ${(lim.min + lim.max) / 2}`}
          style={{
            paddingRight: 36,
            borderColor: outOfRange ? 'rgba(255,214,10,0.5)' : undefined
          }}
        />
        {lim.unit && (
          <span style={{
            position: 'absolute', right: hasValue ? 38 : 10, top: '50%', transform: 'translateY(-50%)',
            fontSize: '0.72rem', color: '#3d6b8a', pointerEvents: 'none'
          }}>{lim.unit}</span>
        )}
        {hasValue && (
          <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}>
            <StatusIndicator value={value} min={lim.min} max={lim.max} />
          </span>
        )}
      </div>
      {outOfRange && (
        <div style={{ fontSize: '0.7rem', color: '#ffd60a', marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
          <AlertTriangle size={11} /> Value outside IS:10500 / CPCB acceptable range
        </div>
      )}
    </div>
  )
}

const EMPTY = { riverId: '', sensorId: '', ph: '', do: '', tds: '', temp: '', turb: '', bod: '', cod: '', no3: '', po4: '' }

export default function DataEntry() {
  const [rivers,  setRivers]  = useState([])
  const [sensors, setSensors] = useState([])
  const [form,    setForm]    = useState(EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [lastResult, setLastResult] = useState(null)

  useEffect(() => {
    riverApi.getAll().then(d => setRivers(Array.isArray(d) ? d : [])).catch(() => {})
  }, [])

  useEffect(() => {
    if (!form.riverId) { setSensors([]); return }
    sensorApi.getByRiver(form.riverId)
      .then(d => { const list = Array.isArray(d) ? d : []; setSensors(list); setForm(p => ({ ...p, sensorId: list[0]?.id ?? '' })) })
      .catch(() => setSensors([]))
  }, [form.riverId])

  const setField = (key) => (val) => setForm(p => ({ ...p, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.riverId || !form.sensorId) { toast.error('Select river and sensor'); return }
    if (form.ph === '' || form.do === '' || form.tds === '' || form.temp === '' || form.turb === '') {
      toast.error('Fill all required parameters (pH, DO, TDS, Temp, Turbidity)')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        riverId:           +form.riverId,
        sensorId:          +form.sensorId,
        pH:                +form.ph,
        dissolvedOxygen:   +form.do,
        tds:               +form.tds,
        temperature:       +form.temp,
        turbidity:         +form.turb,
        bOD:               form.bod  !== '' ? +form.bod  : null,
        cOD:               form.cod  !== '' ? +form.cod  : null,
        nitrate:           form.no3  !== '' ? +form.no3  : null,
        phosphate:         form.po4  !== '' ? +form.po4  : null,
      }
      const result = await waterQualityApi.create(payload)
      setLastResult(result)
      toast.success(`Reading submitted — WQI Score: ${result.waterQualityScore?.toFixed(1)}/100 (${result.qualityIndexName})`)
      setForm(p => ({ ...EMPTY, riverId: p.riverId, sensorId: p.sensorId }))
    } catch (err) {
      toast.error(err?.title || err?.message || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  const scoreColor = (s) =>
    s >= 80 ? '#00ff88' : s >= 60 ? '#84cc16' : s >= 40 ? '#ffd60a' : s >= 20 ? '#ff6b00' : '#ff2d55'

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Manual Data Entry</div>
          <div className="page-subtitle">Enter real-time water quality readings — CPCB / IS:10500 compliant</div>
        </div>
        <button className="btn btn-ghost" onClick={() => setForm(EMPTY)}>
          <RefreshCw size={14} /> Clear Form
        </button>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Entry form */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>
            <FlaskConical size={15} color="#00d4ff" /> Water Quality Parameters
          </div>
          <form onSubmit={handleSubmit}>
            {/* River / Sensor selection */}
            <div className="form-group">
              <label className="form-label">River</label>
              <select className="form-input form-select" value={form.riverId}
                onChange={e => setForm(p => ({ ...EMPTY, riverId: e.target.value }))}>
                <option value="">— Select River —</option>
                {rivers.map(r => <option key={r.riverId ?? r.id} value={r.riverId ?? r.id}>{r.riverName}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Monitoring Station / Sensor</label>
              <select className="form-input form-select" value={form.sensorId}
                onChange={e => setField('sensorId')(e.target.value)}
                disabled={!form.riverId || sensors.length === 0}>
                <option value="">— Select Station —</option>
                {sensors.map(s => <option key={s.id} value={s.id}>{s.sensorName} — {s.location}</option>)}
              </select>
            </div>

            <div style={{ margin: '18px 0 12px', borderTop: '1px solid rgba(0,212,255,0.1)', paddingTop: 14 }}>
              <div style={{ fontSize: '0.7rem', color: '#3d6b8a', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600, marginBottom: 12 }}>
                Required Parameters
              </div>
              <Field id="ph"   lim={CPCB_LIMITS.ph}   value={form.ph}   onChange={setField('ph')} />
              <Field id="do"   lim={CPCB_LIMITS.do}   value={form.do}   onChange={setField('do')} />
              <Field id="tds"  lim={CPCB_LIMITS.tds}  value={form.tds}  onChange={setField('tds')} />
              <Field id="temp" lim={CPCB_LIMITS.temp} value={form.temp} onChange={setField('temp')} />
              <Field id="turb" lim={CPCB_LIMITS.turb} value={form.turb} onChange={setField('turb')} />
            </div>

            <div style={{ margin: '6px 0 12px', borderTop: '1px solid rgba(0,212,255,0.08)', paddingTop: 14 }}>
              <div style={{ fontSize: '0.7rem', color: '#3d6b8a', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600, marginBottom: 12 }}>
                Optional Parameters
              </div>
              <Field id="bod" lim={CPCB_LIMITS.bod} value={form.bod} onChange={setField('bod')} />
              <Field id="cod" lim={CPCB_LIMITS.cod} value={form.cod} onChange={setField('cod')} />
              <Field id="no3" lim={CPCB_LIMITS.no3} value={form.no3} onChange={setField('no3')} />
              <Field id="po4" lim={CPCB_LIMITS.po4} value={form.po4} onChange={setField('po4')} />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={submitting}>
              {submitting
                ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Submitting…</>
                : <><Send size={14} /> Submit Reading</>}
            </button>
          </form>
        </div>

        {/* Right column: standards + last result */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Last submission result */}
          {lastResult && (
            <div className="card" style={{ border: `1px solid ${scoreColor(lastResult.waterQualityScore)}40` }}>
              <div className="card-title" style={{ marginBottom: 14 }}>
                <CheckCircle size={14} color="#00ff88" /> Last Submission Result
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#e8f4fd' }}>{lastResult.riverName}</div>
                  <div style={{ fontSize: '0.72rem', color: '#7fa8c9', marginTop: 3 }}>{lastResult.sensorName}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: scoreColor(lastResult.waterQualityScore), lineHeight: 1 }}>
                    {lastResult.waterQualityScore?.toFixed(1)}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: '#3d6b8a' }}>/ 100 WQI</div>
                </div>
              </div>
              <div style={{
                padding: '8px 14px', borderRadius: 8, textAlign: 'center',
                background: `${scoreColor(lastResult.waterQualityScore)}15`,
                border: `1px solid ${scoreColor(lastResult.waterQualityScore)}35`,
                fontWeight: 700, fontSize: '0.82rem',
                color: scoreColor(lastResult.waterQualityScore),
                letterSpacing: '0.06em'
              }}>
                {lastResult.qualityIndexName?.toUpperCase()}
              </div>
              <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {[
                  ['pH', lastResult.pH?.toFixed(2)],
                  ['DO', `${lastResult.dissolvedOxygen?.toFixed(2)} mg/L`],
                  ['TDS', `${lastResult.tds?.toFixed(0)} mg/L`],
                  ['Temp', `${lastResult.temperature?.toFixed(1)} °C`],
                  ['Turbidity', `${lastResult.turbidity?.toFixed(2)} NTU`],
                  lastResult.bOD ? ['BOD', `${lastResult.bOD?.toFixed(2)} mg/L`] : null,
                ].filter(Boolean).map(([k, v]) => (
                  <div key={k} style={{ padding: '5px 10px', background: 'rgba(0,20,50,0.6)', borderRadius: 6, border: '1px solid rgba(0,212,255,0.08)' }}>
                    <div style={{ fontSize: '0.65rem', color: '#3d6b8a' }}>{k}</div>
                    <div style={{ fontSize: '0.82rem', fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#e8f4fd' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CPCB reference card */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>
              <Droplets size={14} color="#00d4ff" /> IS:10500 / CPCB Reference Limits
            </div>
            {Object.entries(CPCB_LIMITS).map(([k, lim]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid rgba(0,212,255,0.06)' }}>
                <span style={{ fontSize: '0.75rem', color: '#7fa8c9' }}>{lim.label}</span>
                <span style={{ fontSize: '0.72rem', fontFamily: "'JetBrains Mono', monospace", color: '#00d4ff', fontWeight: 600 }}>{lim.ideal}</span>
              </div>
            ))}
            <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(0,212,255,0.04)', borderRadius: 6, border: '1px solid rgba(0,212,255,0.1)' }}>
              <div style={{ fontSize: '0.68rem', color: '#3d6b8a', lineHeight: 1.5 }}>
                WQI score is computed by DSS engine per CPCB Water Quality Classification (Class A–E). Readings outside limits trigger automatic alerts.
              </div>
            </div>
          </div>

          {/* WQI legend */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>
              <Wind size={14} color="#00d4ff" /> Water Quality Index Legend
            </div>
            {[
              { range: '80–100', label: 'Excellent',    color: '#00ff88' },
              { range: '60–79',  label: 'Good',         color: '#84cc16' },
              { range: '40–59',  label: 'Fair',         color: '#ffd60a' },
              { range: '20–39',  label: 'Poor',         color: '#ff6b00' },
              { range: '0–19',   label: 'Very Poor',    color: '#ff2d55' },
            ].map(item => (
              <div key={item.range} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid rgba(0,212,255,0.06)' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: item.color }}>{item.label}</span>
                <span style={{ fontSize: '0.72rem', fontFamily: "'JetBrains Mono', monospace", color: '#3d6b8a' }}>{item.range} / 100</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
