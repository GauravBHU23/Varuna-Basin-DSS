import { useState, useEffect } from 'react'
import { authApi } from '../api/authApi'
import { Users as UsersIcon, Plus, Trash2, X, Shield, Mail, Phone, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'

const ROLE_CFG = {
  1: { label: 'Admin',     color: '#ff2d55', bg: 'rgba(255,45,85,0.1)',  border: 'rgba(255,45,85,0.25)',  grad: 'linear-gradient(135deg, #ff2d55, #ff6b00)' },
  2: { label: 'Scientist', color: '#00d4ff', bg: 'rgba(0,212,255,0.1)',  border: 'rgba(0,212,255,0.25)',  grad: 'linear-gradient(135deg, #0056ff, #00d4ff)' },
  3: { label: 'Officer',   color: '#a855f7', bg: 'rgba(168,85,247,0.1)', border: 'rgba(168,85,247,0.25)', grad: 'linear-gradient(135deg, #6366f1, #a855f7)' },
}

const roleLabels = { 1: 'Admin', 2: 'Scientist', 3: 'Government Officer' }

export default function Users() {
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 2, phoneNumber: '', department: '' })

  const load = () => {
    authApi.getUsers()
      .then(data => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await authApi.createUser({ ...form, role: +form.role })
      toast.success('User account created!')
      setShowForm(false)
      load()
      setForm({ name: '', email: '', password: '', role: 2, phoneNumber: '', department: '' })
    } catch (err) { toast.error(err?.error || 'Failed to create user') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Remove this user account?')) return
    await authApi.deleteUser(id)
    toast.success('User removed')
    load()
  }

  if (loading) return <div className="loading" style={{ height: '60vh' }}><div className="spinner" /></div>

  const roleCounts = Object.fromEntries(
    [1, 2, 3].map(r => [r, users.filter(u => u.role === r).length])
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">User Management</div>
          <div className="page-subtitle">{users.length} users registered — Access Control System</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={15} /> Add User
        </button>
      </div>

      {/* Role stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[1, 2, 3].map((role, i) => {
          const cfg = ROLE_CFG[role]
          return (
            <div key={role} className="stat-card" style={{ animationDelay: `${i * 0.07}s`, borderColor: cfg.border }}>
              <div className="stat-icon" style={{ background: cfg.bg }}>
                <Shield size={20} color={cfg.color} />
              </div>
              <div>
                <div className="stat-value" style={{ color: cfg.color, fontSize: '1.8rem' }}>{roleCounts[role]}</div>
                <div className="stat-label">{cfg.label}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* User cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {users.map((u, i) => {
          const cfg = ROLE_CFG[u.role] || ROLE_CFG[2]
          return (
            <div key={u.id} className="card" style={{ animation: `fadeInUp 0.4s ease ${i * 0.06}s both` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                    background: cfg.grad,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: '1.25rem', fontWeight: 700, color: 'white',
                    boxShadow: `0 0 18px ${cfg.color}40`
                  }}>
                    {u.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#e8f4fd' }}>{u.name}</div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4,
                      padding: '2px 8px', borderRadius: 20, fontSize: '0.65rem', fontWeight: 700,
                      color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`,
                      letterSpacing: '0.06em'
                    }}>
                      <Shield size={9} /> {u.roleName}
                    </div>
                  </div>
                </div>
                <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: '0.72rem' }} onClick={() => handleDelete(u.id)}>
                  <Trash2 size={12} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#7fa8c9' }}>
                  <Mail size={12} color="#3d6b8a" /> {u.email}
                </div>
                {u.department && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#7fa8c9' }}>
                    <Building2 size={12} color="#3d6b8a" /> {u.department}
                  </div>
                )}
                {u.phoneNumber && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#7fa8c9' }}>
                    <Phone size={12} color="#3d6b8a" /> {u.phoneNumber}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Add User Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal-card">
            <div className="modal-title"><UsersIcon size={15} /> Create User Account</div>
            <form onSubmit={handleCreate}>
              {[
                ['name', 'Full Name', 'text', true],
                ['email', 'Email Address', 'email', true],
                ['password', 'Password', 'password', true],
                ['department', 'Department', 'text', false],
                ['phoneNumber', 'Phone Number', 'tel', false],
              ].map(([field, label, type, req]) => (
                <div key={field} className="form-group">
                  <label className="form-label">{label}</label>
                  <input type={type} className="form-input" value={form[field]}
                    onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
                    required={req} />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-input form-select" value={form.role}
                  onChange={e => setForm(p => ({ ...p, role: +e.target.value }))}>
                  {Object.entries(roleLabels).map(([val, label]) => <option key={val} value={val}>{label}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
