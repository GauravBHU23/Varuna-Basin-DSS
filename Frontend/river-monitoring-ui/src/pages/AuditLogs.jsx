import { useState, useEffect, useCallback } from 'react'
import { auditApi } from '../api/auditApi'
import { ClipboardList, Download, RefreshCw, Filter, Shield, Activity, AlertTriangle, Users } from 'lucide-react'
import toast from 'react-hot-toast'

const ACTION_COLORS = {
  LOGIN: '#00d4ff',
  LOGOUT: '#7fa8c9',
  CREATE: '#00ff88',
  UPDATE: '#ffd60a',
  DELETE: '#ff2d55',
  EXPORT: '#a855f7',
  VIEW: '#3d6b8a',
}

const STATUS_COLORS = {
  Success: '#00ff88',
  Failed: '#ff2d55',
}

function ActionBadge({ action }) {
  const color = ACTION_COLORS[action] ?? '#7fa8c9'
  return (
    <span style={{
      display: 'inline-block', padding: '2px 9px', borderRadius: 20,
      fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.05em',
      color, background: `${color}15`, border: `1px solid ${color}35`
    }}>
      {action}
    </span>
  )
}

function StatusDot({ status }) {
  const color = STATUS_COLORS[status] ?? '#7fa8c9'
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}` }} />
      <span style={{ fontSize: '0.75rem', color }}>{status}</span>
    </span>
  )
}

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [summary, setSummary] = useState(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ action: '', entityType: '', userEmail: '' })
  const PAGE_SIZE = 50

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [logsData, summaryData] = await Promise.all([
        auditApi.getLogs({ page, pageSize: PAGE_SIZE, ...filters }),
        auditApi.getSummary()
      ])
      setLogs(logsData.items)
      setTotal(logsData.total)
      setSummary(summaryData)
    } catch {
      toast.error('Failed to load audit logs')
    } finally {
      setLoading(false)
    }
  }, [page, filters])

  useEffect(() => { load() }, [load])

  const handleExport = () => {
    auditApi.exportCsv(filters)
    toast.success('Export started — check your downloads')
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Audit Trail</div>
          <div className="page-subtitle">Complete system activity log — Government compliance record</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={load}><RefreshCw size={14} /> Refresh</button>
          <button className="btn btn-primary" onClick={handleExport}><Download size={14} /> Export CSV</button>
        </div>
      </div>

      {/* Summary cards */}
      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 20 }}>
          {[
            { icon: Activity, label: 'Actions Today', value: summary.todayCount, color: '#00d4ff' },
            { icon: ClipboardList, label: 'This Week', value: summary.weekCount, color: '#00ff88' },
            { icon: AlertTriangle, label: 'Failed Today', value: summary.failedToday, color: '#ff2d55' },
            { icon: Users, label: 'Active Users', value: summary.activeUsers?.length ?? 0, color: '#a855f7' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card" style={{ padding: '14px 18px', textAlign: 'center' }}>
              <Icon size={18} color={color} style={{ marginBottom: 6 }} />
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
              <div style={{ fontSize: '0.7rem', color: '#7fa8c9', marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ padding: '14px 18px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <Filter size={14} color="#7fa8c9" />
        {[
          { key: 'action', label: 'Action', options: ['', 'LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'EXPORT'] },
          { key: 'entityType', label: 'Entity', options: ['', 'Auth', 'User', 'River', 'Sensor', 'Alert', 'WaterQuality', 'Report'] },
        ].map(({ key, label, options }) => (
          <div key={key} className="form-group" style={{ marginBottom: 0, minWidth: 140 }}>
            <label className="form-label">{label}</label>
            <select className="form-input" style={{ padding: '6px 10px' }}
              value={filters[key]}
              onChange={e => { setFilters(p => ({ ...p, [key]: e.target.value })); setPage(1) }}>
              {options.map(o => <option key={o} value={o}>{o || 'All'}</option>)}
            </select>
          </div>
        ))}
        <div className="form-group" style={{ marginBottom: 0, minWidth: 200 }}>
          <label className="form-label">User Email</label>
          <input className="form-input" style={{ padding: '6px 10px' }} placeholder="Filter by email..."
            value={filters.userEmail}
            onChange={e => { setFilters(p => ({ ...p, userEmail: e.target.value })); setPage(1) }} />
        </div>
        <button className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: '0.78rem' }}
          onClick={() => { setFilters({ action: '', entityType: '', userEmail: '' }); setPage(1) }}>
          Clear
        </button>
      </div>

      {/* Log table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {/* Header row */}
        <div style={{
          display: 'grid', gridTemplateColumns: '160px 1fr 80px 90px 90px 80px 80px',
          padding: '10px 16px', borderBottom: '1px solid rgba(0,212,255,0.1)',
          fontSize: '0.68rem', fontWeight: 700, color: '#00d4ff',
          letterSpacing: '0.1em', textTransform: 'uppercase'
        }}>
          <div>Timestamp</div><div>User</div><div>Action</div>
          <div>Entity</div><div>Details</div><div>IP</div><div>Status</div>
        </div>

        {loading ? (
          <div className="loading" style={{ height: 200 }}><div className="spinner" /></div>
        ) : logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#3d6b8a' }}>
            <Shield size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
            <div style={{ fontSize: '0.85rem' }}>No audit records found</div>
          </div>
        ) : (
          <div style={{ maxHeight: '55vh', overflowY: 'auto' }}>
            {logs.map((log, i) => (
              <div key={log.id} style={{
                display: 'grid',
                gridTemplateColumns: '160px 1fr 80px 90px 90px 80px 80px',
                padding: '9px 16px', alignItems: 'center',
                borderBottom: '1px solid rgba(0,212,255,0.05)',
                background: i % 2 === 0 ? 'transparent' : 'rgba(0,212,255,0.02)',
                fontSize: '0.78rem',
                transition: 'background 0.15s'
              }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', color: '#7fa8c9' }}>
                  {new Date(log.timestamp).toLocaleString('en-IN', { hour12: false })}
                </div>
                <div>
                  <div style={{ color: '#e8f4fd', fontWeight: 500, fontSize: '0.78rem' }}>{log.userEmail}</div>
                  <div style={{ fontSize: '0.68rem', color: '#3d6b8a' }}>{log.userRole}</div>
                </div>
                <div><ActionBadge action={log.action} /></div>
                <div style={{ color: '#7fa8c9', fontSize: '0.75rem' }}>
                  {log.entityType}{log.entityId ? ` #${log.entityId}` : ''}
                </div>
                <div style={{ color: '#7fa8c9', fontSize: '0.72rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {log.details ?? '—'}
                </div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.68rem', color: '#3d6b8a' }}>
                  {log.ipAddress ?? '—'}
                </div>
                <div><StatusDot status={log.status} /></div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 16px', borderTop: '1px solid rgba(0,212,255,0.1)',
            fontSize: '0.78rem', color: '#7fa8c9'
          }}>
            <span>Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} records</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: '0.75rem' }}
                disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
              <span style={{ padding: '4px 10px', color: '#00d4ff' }}>{page}/{totalPages}</span>
              <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: '0.75rem' }}
                disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>

      {/* CPCB compliance note */}
      <div style={{
        marginTop: 16, padding: '10px 14px',
        background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.12)',
        borderRadius: 8, fontSize: '0.75rem', color: '#7fa8c9', display: 'flex', gap: 8
      }}>
        <Shield size={14} color="#00d4ff" style={{ flexShrink: 0, marginTop: 1 }} />
        <span>
          Audit trail maintained as per <strong style={{ color: '#00d4ff' }}>MoEFCC Information Technology Guidelines 2022</strong> and
          Government of India IT Act 2000 (Section 43A). All system actions are immutably recorded with timestamp and IP address.
          Records are retained as per the prescribed 5-year data retention policy.
        </span>
      </div>
    </div>
  )
}
