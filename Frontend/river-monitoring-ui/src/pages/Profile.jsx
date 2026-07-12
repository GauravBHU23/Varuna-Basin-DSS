import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import axiosClient from '../api/axiosClient'
import { User, Lock, Shield, KeyRound, CheckCircle, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' })
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [saving, setSaving] = useState(false)

  const passwordStrength = (p) => {
    if (!p) return { score: 0, label: '', color: '#3d6b8a' }
    let score = 0
    if (p.length >= 8) score++
    if (/[A-Z]/.test(p)) score++
    if (/[0-9]/.test(p)) score++
    if (/[^A-Za-z0-9]/.test(p)) score++
    const map = [
      { label: 'Weak', color: '#ff2d55' },
      { label: 'Fair', color: '#ff6b00' },
      { label: 'Good', color: '#ffd60a' },
      { label: 'Strong', color: '#00ff88' },
      { label: 'Very Strong', color: '#00d4ff' },
    ]
    return { score, ...map[score] }
  }

  const strength = passwordStrength(form.newPassword)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    if (form.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setSaving(true)
    try {
      await axiosClient.post('/auth/change-password', {
        oldPassword: form.oldPassword,
        newPassword: form.newPassword
      })
      toast.success('Password changed successfully')
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err?.message ?? 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  const roleColors = {
    Admin: '#ff2d55',
    Scientist: '#a855f7',
    FieldOfficer: '#00ff88',
    Viewer: '#00d4ff',
  }
  const roleColor = roleColors[user?.roleName] ?? '#7fa8c9'

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">My Profile</div>
          <div className="page-subtitle">Account information and security settings</div>
        </div>
      </div>

      <div className="profile-grid">
        {/* Profile card */}
        <div>
          <div className="card" style={{ textAlign: 'center', padding: '30px 24px' }}>
            {/* Avatar */}
            <div style={{
              width: 80, height: 80, borderRadius: '50%', margin: '0 auto 16px',
              background: 'linear-gradient(135deg, #0056ff, #00d4ff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: 700, color: 'white',
              boxShadow: '0 0 30px rgba(0,212,255,0.4)'
            }}>
              {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
            </div>

            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#e8f4fd', marginBottom: 6 }}>
              {user?.name}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#7fa8c9', marginBottom: 12 }}>
              {user?.email}
            </div>

            <span style={{
              display: 'inline-block', padding: '4px 14px', borderRadius: 20,
              fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em',
              color: roleColor, background: `${roleColor}15`, border: `1px solid ${roleColor}35`
            }}>
              {user?.roleName?.toUpperCase()}
            </span>

            {user?.department && (
              <div style={{ marginTop: 12, fontSize: '0.8rem', color: '#7fa8c9' }}>
                {user.department}
              </div>
            )}
          </div>

          {/* Info rows */}
          <div className="card" style={{ marginTop: 12, padding: '16px 20px' }}>
            <div className="card-title" style={{ marginBottom: 14 }}>
              <Shield size={14} color="#00d4ff" /> Account Details
            </div>
            {[
              { label: 'User ID', value: `#${user?.id}` },
              { label: 'Role', value: user?.roleName },
              { label: 'Department', value: user?.department ?? 'Not set' },
              { label: 'Session', value: 'JWT (8 hrs)' },
              { label: 'Auth', value: 'BCrypt + AES-256' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(0,212,255,0.06)', fontSize: '0.8rem' }}>
                <span style={{ color: '#7fa8c9' }}>{label}</span>
                <span style={{ color: '#e8f4fd', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.78rem' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Change password */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 20 }}>
            <KeyRound size={15} color="#00d4ff" /> Change Password
          </div>

          <form onSubmit={handleSubmit}>
            {/* Current password */}
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showOld ? 'text' : 'password'}
                  className="form-input"
                  value={form.oldPassword}
                  onChange={e => setForm(p => ({ ...p, oldPassword: e.target.value }))}
                  placeholder="Enter current password"
                  required
                />
                <button type="button" onClick={() => setShowOld(v => !v)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#7fa8c9', padding: 0 }}>
                  {showOld ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* New password */}
            <div className="form-group">
              <label className="form-label">New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showNew ? 'text' : 'password'}
                  className="form-input"
                  value={form.newPassword}
                  onChange={e => setForm(p => ({ ...p, newPassword: e.target.value }))}
                  placeholder="Minimum 8 characters"
                  required
                  minLength={8}
                />
                <button type="button" onClick={() => setShowNew(v => !v)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#7fa8c9', padding: 0 }}>
                  {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {/* Strength bar */}
              {form.newPassword && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 3, borderRadius: 2,
                        background: i < strength.score ? strength.color : 'rgba(0,212,255,0.1)',
                        transition: 'background 0.3s'
                      }} />
                    ))}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: strength.color }}>{strength.label}</div>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  value={form.confirmPassword}
                  onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))}
                  placeholder="Repeat new password"
                  required
                  style={{
                    borderColor: form.confirmPassword && form.confirmPassword !== form.newPassword
                      ? 'rgba(255,45,85,0.5)' : undefined
                  }}
                />
                {form.confirmPassword && form.confirmPassword === form.newPassword && (
                  <CheckCircle size={15} color="#00ff88" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }} />
                )}
              </div>
              {form.confirmPassword && form.confirmPassword !== form.newPassword && (
                <div style={{ fontSize: '0.72rem', color: '#ff2d55', marginTop: 4 }}>Passwords do not match</div>
              )}
            </div>

            {/* Password rules */}
            <div style={{ padding: '10px 14px', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)', borderRadius: 8, marginBottom: 16 }}>
              <div style={{ fontSize: '0.7rem', color: '#7fa8c9', lineHeight: 1.8 }}>
                Password must contain:
                {[
                  ['At least 8 characters', form.newPassword.length >= 8],
                  ['An uppercase letter', /[A-Z]/.test(form.newPassword)],
                  ['A number', /[0-9]/.test(form.newPassword)],
                  ['A special character', /[^A-Za-z0-9]/.test(form.newPassword)],
                ].map(([rule, met]) => (
                  <div key={rule} style={{ display: 'flex', alignItems: 'center', gap: 6, color: met ? '#00ff88' : '#7fa8c9' }}>
                    <span>{met ? '✓' : '○'}</span> {rule}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={saving || form.newPassword !== form.confirmPassword}
            >
              {saving ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 13, height: 13, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                  Saving...
                </span>
              ) : (
                <><Lock size={14} /> Change Password</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
