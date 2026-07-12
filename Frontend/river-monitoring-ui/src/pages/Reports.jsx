import { useState, useEffect } from 'react'
import { reportApi } from '../api/reportApi'
import { riverApi } from '../api/riverApi'
import { FileText, Download, Plus, X, BarChart3, Calendar } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const TYPE_COLORS = {
  'Daily': '#00d4ff', 'Weekly': '#00ff88', 'Monthly': '#a855f7',
  'Water Quality': '#ffd60a', 'AI Summary': '#ff6b00'
}

export default function Reports() {
  const [reports, setReports] = useState([])
  const [rivers, setRivers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [form, setForm] = useState({
    riverId: '', reportType: 'Daily',
    fromDate: new Date().toISOString().slice(0, 10),
    toDate: new Date().toISOString().slice(0, 10)
  })

  const load = () => reportApi.getAll().then(setReports).finally(() => setLoading(false))
  useEffect(() => { Promise.all([load(), riverApi.getAll().then(setRivers)]) }, [])

  const handleGenerate = async (e) => {
    e.preventDefault()
    setGenerating(true)
    try {
      await reportApi.generate({
        ...form,
        riverId: +form.riverId,
        fromDate: new Date(form.fromDate).toISOString(),
        toDate: new Date(form.toDate + 'T23:59:59').toISOString()
      })
      toast.success('Report generated successfully!')
      setShowForm(false)
      load()
    } catch { toast.error('Failed to generate report') }
    finally { setGenerating(false) }
  }

  const handleDownload = async (id) => {
    try { await reportApi.download(id); toast.success('Download started') }
    catch { toast.error('Download failed') }
  }

  if (loading) return <div className="loading" style={{ height: '60vh' }}><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Reports & Analytics</div>
          <div className="page-subtitle">{reports.length} reports generated — DSS intelligence archive</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={15} /> Generate Report
        </button>
      </div>

      {/* Reports grid */}
      {reports.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 24px', color: '#3d6b8a'
        }}>
          <FileText size={40} style={{ opacity: 0.3, marginBottom: 12, display: 'block', margin: '0 auto 12px' }} />
          <div style={{ fontSize: '0.9rem' }}>No reports generated yet. Click "Generate Report" to create one.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {reports.map((r, i) => {
            const typeColor = TYPE_COLORS[r.reportType] || '#00d4ff'
            return (
              <div key={r.id} className="card" style={{ animation: `fadeInUp 0.4s ease ${i * 0.06}s both` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 10,
                    background: `${typeColor}12`,
                    border: `1px solid ${typeColor}25`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <BarChart3 size={20} color={typeColor} />
                  </div>
                  <span style={{
                    padding: '3px 10px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700,
                    color: typeColor, background: `${typeColor}12`, border: `1px solid ${typeColor}25`,
                    letterSpacing: '0.04em'
                  }}>
                    {r.reportType}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#e8f4fd', marginBottom: 6, lineHeight: 1.3 }}>
                  {r.title}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#7fa8c9', marginBottom: 4 }}>
                  River: <strong style={{ color: '#00d4ff' }}>{r.riverName}</strong>
                </div>
                {r.summary && (
                  <div style={{ fontSize: '0.75rem', color: '#3d6b8a', marginBottom: 12, lineHeight: 1.5 }}>
                    {r.summary?.slice(0, 100)}{r.summary?.length > 100 ? '...' : ''}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: '#3d6b8a', marginBottom: 14 }}>
                  <Calendar size={11} />
                  {format(new Date(r.generatedDate), 'dd MMM yyyy, HH:mm')}
                </div>
                <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', gap: 6 }} onClick={() => handleDownload(r.id)}>
                  <Download size={13} /> Download Report
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Generate Report Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal-card">
            <div className="modal-title"><FileText size={15} /> Generate New Report</div>
            <form onSubmit={handleGenerate}>
              <div className="form-group">
                <label className="form-label">River</label>
                <select className="form-input form-select" value={form.riverId}
                  onChange={e => setForm(p => ({ ...p, riverId: e.target.value }))} required>
                  <option value="">Select River</option>
                  {rivers.map(r => <option key={r.id} value={r.id}>{r.riverName}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Report Type</label>
                <select className="form-input form-select" value={form.reportType}
                  onChange={e => setForm(p => ({ ...p, reportType: e.target.value }))}>
                  {['Daily', 'Weekly', 'Monthly', 'Water Quality', 'AI Summary'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">From Date</label>
                  <input type="date" className="form-input" value={form.fromDate}
                    onChange={e => setForm(p => ({ ...p, fromDate: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">To Date</label>
                  <input type="date" className="form-input" value={form.toDate}
                    onChange={e => setForm(p => ({ ...p, toDate: e.target.value }))} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={generating}>
                  {generating ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 13, height: 13, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                      Generating...
                    </span>
                  ) : 'Generate Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
