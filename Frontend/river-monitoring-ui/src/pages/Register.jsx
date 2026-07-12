import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Droplets, Shield, Eye, EyeOff, Wifi, Lock, User, Building2, Phone, CheckCircle, Mail, RefreshCw } from 'lucide-react'
import AuthGovBanner from '../components/AuthGovBanner'
import { authApi } from '../api/authApi'
import toast from 'react-hot-toast'

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i, left: `${5 + (i * 5.5) % 90}%`,
  size: `${(i % 4) + 2}px`, dur: `${10 + (i % 6) * 2}s`, delay: `${i % 5}s`,
  color: i % 3 === 0 ? '#00d4ff' : i % 3 === 1 ? '#00ff88' : '#a855f7',
}))

const ROLES = [
  { value: 2, label: 'Scientist / Researcher',          desc: 'Water quality analysis, data entry, reports' },
  { value: 3, label: 'Government Officer / Field Staff', desc: 'Field data entry, monitoring, view reports' },
]

const DEPARTMENTS = [
  'Uttar Pradesh Pollution Control Board (UPPCB)',
  'Central Pollution Control Board (CPCB)',
  'Jal Shakti Department — UP',
  'National Mission for Clean Ganga (NMCG)',
  'District Administration — Varanasi',
  'District Administration — Prayagraj',
  'District Administration — Jaunpur',
  'District Administration — Pratapgarh',
  'District Administration — Bhadohi',
  'IIT BHU — Research',
  'Other',
]

function PasswordStrength({ pw }) {
  if (!pw) return null
  const checks = [
    { ok: pw.length >= 8,          label: '8+ characters' },
    { ok: /[A-Z]/.test(pw),        label: 'Uppercase' },
    { ok: /[a-z]/.test(pw),        label: 'Lowercase' },
    { ok: /[0-9]/.test(pw),        label: 'Number' },
    { ok: /[^A-Za-z0-9]/.test(pw), label: 'Special char' },
  ]
  const score = checks.filter(c => c.ok).length
  const color = score <= 2 ? '#ff2d55' : score <= 3 ? '#ffd60a' : score === 4 ? '#84cc16' : '#00ff88'
  const label = score <= 2 ? 'Weak' : score <= 3 ? 'Fair' : score === 4 ? 'Good' : 'Strong'
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 5 }}>
        {[1,2,3,4,5].map(i => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= score ? color : 'rgba(0,212,255,0.1)', transition: 'background 0.3s' }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: '0.68rem', color: '#3d6b8a' }}>Strength</span>
        <span style={{ fontSize: '0.68rem', color, fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {checks.map(c => (
          <span key={c.label} style={{ fontSize: '0.62rem', padding: '2px 7px', borderRadius: 20, color: c.ok ? '#00ff88' : '#3d6b8a', background: c.ok ? 'rgba(0,255,136,0.08)' : 'rgba(0,212,255,0.04)', border: `1px solid ${c.ok ? 'rgba(0,255,136,0.2)' : 'rgba(0,212,255,0.1)'}` }}>
            {c.ok ? '✓' : '·'} {c.label}
          </span>
        ))}
      </div>
    </div>
  )
}

function ErrMsg({ msg }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5, fontSize: '0.72rem', color: '#ff2d55', animation: 'fadeInUp 0.2s ease' }}>
      <span style={{ width: 14, height: 14, borderRadius: '50%', background: 'rgba(255,45,85,0.15)', border: '1px solid rgba(255,45,85,0.4)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.6rem', fontWeight: 700 }}>!</span>
      {msg}
    </div>
  )
}

function OtpInput({ value, onChange }) {
  const inputs = useRef([])
  const digits = value.padEnd(6, '').split('')
  const handleKey = (i, e) => {
    if (e.key === 'Backspace') {
      const next = value.slice(0, i) + value.slice(i + 1)
      onChange(next)
      if (i > 0) inputs.current[i - 1]?.focus()
    } else if (/^\d$/.test(e.key)) {
      const next = (value.slice(0, i) + e.key + value.slice(i + 1)).slice(0, 6)
      onChange(next)
      if (i < 5) inputs.current[i + 1]?.focus()
    }
    e.preventDefault()
  }
  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    onChange(text)
    inputs.current[Math.min(text.length, 5)]?.focus()
    e.preventDefault()
  }
  return (
    <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }} onPaste={handlePaste}>
      {[0,1,2,3,4,5].map(i => (
        <input key={i} ref={el => inputs.current[i] = el} type="text" inputMode="numeric" maxLength={1}
          value={digits[i] === ' ' ? '' : digits[i]} onKeyDown={e => handleKey(i, e)} onChange={() => {}}
          style={{ width: 48, height: 56, textAlign: 'center', fontSize: '1.5rem', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", background: digits[i] && digits[i] !== ' ' ? 'rgba(0,212,255,0.12)' : 'rgba(0,20,50,0.6)', border: `2px solid ${digits[i] && digits[i] !== ' ' ? 'rgba(0,212,255,0.6)' : 'rgba(0,212,255,0.2)'}`, borderRadius: 10, color: '#00d4ff', outline: 'none', transition: 'all 0.2s' }}
        />
      ))}
    </div>
  )
}

const EMPTY = { name: '', email: '', password: '', confirmPw: '', role: 3, department: '', phoneNumber: '' }
const EMPTY_ERR = { name: '', email: '', department: '', password: '', confirmPw: '' }

export default function Register() {
  const navigate = useNavigate()
  const [step, setStep]         = useState('form')
  const [form, setForm]         = useState(EMPTY)
  const [fieldErr, setFieldErr] = useState(EMPTY_ERR)
  const [otp, setOtp]           = useState('')
  const [otpEmail, setOtpEmail] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [showCPw, setShowCPw]   = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [resendSecs, setResendSecs] = useState(0)
  const [tick, setTick]         = useState(new Date())

  useEffect(() => { const t = setInterval(() => setTick(new Date()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (resendSecs <= 0) return; const t = setTimeout(() => setResendSecs(s => s - 1), 1000); return () => clearTimeout(t) }, [resendSecs])

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    if (fieldErr[k]) setFieldErr(fe => ({ ...fe, [k]: '' }))
  }

  function validate() {
    const e = { ...EMPTY_ERR }
    if (!form.name.trim())         e.name       = 'Please enter your full name'
    if (!form.email.trim())        e.email      = 'Please enter your official email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email address'
    if (!form.department)          e.department = 'Please select your department'
    if (!form.password)            e.password   = 'Please enter a password'
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
    if (!form.confirmPw)           e.confirmPw  = 'Please confirm your password'
    else if (form.confirmPw !== form.password) e.confirmPw = 'Passwords do not match'
    setFieldErr(e)
    return Object.values(e).every(v => !v)
  }

  async function handleRegister(e) {
    e.preventDefault()
    setError('')
    if (!validate()) return
    setLoading(true)
    try {
      const res = await authApi.register({ name: form.name, email: form.email, password: form.password, role: +form.role, department: form.department || null, phoneNumber: form.phoneNumber || null })
      if (res.requiresEmailVerification) {
        setOtpEmail(res.email)
        setStep('otp')
        setResendSecs(60)
        toast.success('OTP sent to your email')
      }
    } catch (err) {
      setError(err?.message || 'Registration failed. Please try again.')
    } finally { setLoading(false) }
  }

  async function handleOtp(e) {
    e.preventDefault()
    if (otp.length < 6) { setError('Enter all 6 digits'); return }
    setError('')
    setLoading(true)
    try {
      await authApi.verifyEmail(otpEmail, otp)
      setStep('done')
      toast.success('Account verified successfully!')
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err?.message || 'Invalid or expired OTP.')
      setOtp('')
    } finally { setLoading(false) }
  }

  async function handleResend() {
    try {
      await authApi.resendOtp(otpEmail, 'register')
      setResendSecs(60); setOtp('')
      toast.success('New OTP sent')
    } catch { toast.error('Could not resend OTP') }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '68px 24px 24px', position: 'relative', overflow: 'hidden' }}>
      {PARTICLES.map(p => (
        <div key={p.id} style={{ position: 'fixed', left: p.left, bottom: '-10px', width: p.size, height: p.size, borderRadius: '50%', background: p.color, opacity: 0.2, animation: `float ${p.dur} ${p.delay} linear infinite`, pointerEvents: 'none', zIndex: 0 }} />
      ))}
      <div style={{ position: 'fixed', top: '-25%', left: '-25%', width: '70vw', height: '70vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,80,200,0.1) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      <AuthGovBanner />

      <div style={{ position: 'fixed', top: 46, right: 24, display: 'flex', gap: 12, alignItems: 'center', zIndex: 10 }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', color: '#00d4ff', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 6, padding: '5px 12px' }}>
          {tick.toLocaleTimeString('en-IN', { hour12: false })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: '#00ff88', fontWeight: 600 }}><Wifi size={13} /> SYSTEM ONLINE</div>
      </div>

      <div style={{ width: '100%', maxWidth: step === 'form' ? 500 : 440, position: 'relative', zIndex: 1, background: 'rgba(5,15,30,0.92)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 20, padding: '36px 36px', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)', boxShadow: '0 0 60px rgba(0,212,255,0.08), 0 40px 80px rgba(0,0,0,0.6)', animation: 'fadeInUp 0.5s ease' }}>
        <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: '1px', background: 'linear-gradient(90deg, transparent, #00d4ff, transparent)' }} />

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 56, height: 56, background: 'linear-gradient(135deg, #0056ff, #00d4ff)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', boxShadow: '0 0 28px rgba(0,212,255,0.4)' }}>
            <Droplets size={26} color="white" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.15rem', fontWeight: 700, color: '#deeeff', marginBottom: 3 }}>
            {step === 'form' ? 'Create Account' : step === 'otp' ? 'Verify Email' : 'Account Verified'}
          </h1>
          <p style={{ fontSize: '0.74rem', color: '#3d6b8a' }}>
            {step === 'otp' ? `OTP sent to ${otpEmail}` : 'Varuna Basin River Monitoring DSS'}
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 8, padding: '3px 12px', background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: 20, fontSize: '0.62rem', color: '#00ff88', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            <Shield size={9} /> Govt. of India — IIT BHU
          </div>
        </div>

        {/* ── Done state ── */}
        {step === 'done' && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <CheckCircle size={52} color="#00ff88" style={{ marginBottom: 14 }} />
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#00ff88', marginBottom: 8 }}>Email Verified Successfully</div>
            <div style={{ fontSize: '0.82rem', color: '#7fa8c9', marginBottom: 20 }}>Your account is now active. Redirecting to login...</div>
            <Link to="/login" className="btn btn-primary" style={{ textDecoration: 'none', justifyContent: 'center', padding: '10px 28px' }}>Go to Login</Link>
          </div>
        )}

        {error && step !== 'done' && (
          <div style={{ background: 'rgba(255,45,85,0.08)', border: '1px solid rgba(255,45,85,0.3)', borderRadius: 8, padding: '10px 14px', color: '#ff2d55', fontSize: '0.82rem', marginBottom: 16, animation: 'fadeInUp 0.3s ease' }}>
            {error}
          </div>
        )}

        {/* ── Registration form ── */}
        {step === 'form' && (
          <form onSubmit={handleRegister} noValidate>
            <div className="form-group">
              <label className="form-label"><User size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Full Name</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type="text" placeholder="As per government ID" value={form.name} onChange={set('name')}
                  style={{ paddingLeft: 40, borderColor: fieldErr.name ? 'rgba(255,45,85,0.6)' : undefined }} />
                <User size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
              </div>
              {fieldErr.name && <ErrMsg msg={fieldErr.name} />}
            </div>
            <div className="form-group">
              <label className="form-label"><Mail size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Official Email</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type="email" placeholder="name@uppcb.gov.in" value={form.email} onChange={set('email')}
                  style={{ paddingLeft: 40, borderColor: fieldErr.email ? 'rgba(255,45,85,0.6)' : undefined }} />
                <Mail size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
              </div>
              {fieldErr.email && <ErrMsg msg={fieldErr.email} />}
            </div>
            <div className="form-group">
              <label className="form-label"><Shield size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Role</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {ROLES.map(r => (
                  <div key={r.value} onClick={() => setForm(f => ({ ...f, role: r.value }))} style={{ padding: '10px 12px', borderRadius: 10, cursor: 'pointer', border: `1px solid ${+form.role === r.value ? 'rgba(0,212,255,0.5)' : 'rgba(0,212,255,0.12)'}`, background: +form.role === r.value ? 'rgba(0,212,255,0.1)' : 'rgba(0,20,50,0.5)', transition: 'all 0.2s' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: +form.role === r.value ? '#00d4ff' : '#7fa8c9', marginBottom: 3 }}>{r.label}</div>
                    <div style={{ fontSize: '0.65rem', color: '#3d6b8a', lineHeight: 1.4 }}>{r.desc}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label"><Building2 size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Department</label>
              <select className="form-input form-select" value={form.department} onChange={set('department')}
                style={{ borderColor: fieldErr.department ? 'rgba(255,45,85,0.6)' : undefined }}>
                <option value="">— Select Department —</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              {fieldErr.department && <ErrMsg msg={fieldErr.department} />}
            </div>
            <div className="form-group">
              <label className="form-label"><Phone size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Phone Number</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type="tel" placeholder="+91 XXXXX XXXXX" value={form.phoneNumber} onChange={set('phoneNumber')} style={{ paddingLeft: 40 }} />
                <Phone size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label"><Lock size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="Min. 8 characters" value={form.password} onChange={set('password')}
                  style={{ paddingLeft: 40, paddingRight: 44, borderColor: fieldErr.password ? 'rgba(255,45,85,0.6)' : undefined }} />
                <Lock size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
                <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#3d6b8a', display: 'flex' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErr.password && <ErrMsg msg={fieldErr.password} />}
              <PasswordStrength pw={form.password} />
            </div>
            <div className="form-group">
              <label className="form-label"><Lock size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type={showCPw ? 'text' : 'password'} placeholder="Re-enter password" value={form.confirmPw} onChange={set('confirmPw')}
                  style={{ paddingLeft: 40, paddingRight: 44, borderColor: fieldErr.confirmPw ? 'rgba(255,45,85,0.6)' : form.confirmPw && form.confirmPw === form.password ? 'rgba(0,255,136,0.4)' : undefined }} />
                <Lock size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
                <button type="button" onClick={() => setShowCPw(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#3d6b8a', display: 'flex' }}>
                  {showCPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErr.confirmPw && <ErrMsg msg={fieldErr.confirmPw} />}
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 6, padding: '12px', fontSize: '0.85rem' }}>
              {loading ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Creating Account...</span> : 'Create Government Account'}
            </button>
            <div style={{ marginTop: 18, textAlign: 'center' }}>
              <div style={{ height: 1, background: 'rgba(0,212,255,0.1)', marginBottom: 14 }} />
              <span style={{ fontSize: '0.82rem', color: '#3d6b8a' }}>Already have an account? </span>
              <Link to="/login" style={{ fontSize: '0.82rem', color: '#00d4ff', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
            </div>
          </form>
        )}

        {/* ── OTP step ── */}
        {step === 'otp' && (
          <form onSubmit={handleOtp}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Mail size={24} color="#00d4ff" />
              </div>
              <div style={{ fontSize: '0.82rem', color: '#7fa8c9', lineHeight: 1.6 }}>
                Enter the 6-digit OTP sent to<br />
                <strong style={{ color: '#00d4ff' }}>{otpEmail}</strong>
              </div>
            </div>
            <div style={{ marginBottom: 24 }}>
              <OtpInput value={otp} onChange={setOtp} />
            </div>
            <button type="submit" disabled={loading || otp.length < 6} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.85rem', marginBottom: 14, opacity: otp.length < 6 ? 0.6 : 1 }}>
              {loading ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Verifying...</span> : 'Verify Email'}
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button type="button" className="btn btn-ghost" style={{ fontSize: '0.78rem', padding: '6px 12px' }} onClick={() => { setStep('form'); setOtp(''); setError('') }}>
                ← Back
              </button>
              <button type="button" onClick={handleResend} disabled={resendSecs > 0} style={{ background: 'none', border: 'none', cursor: resendSecs > 0 ? 'not-allowed' : 'pointer', color: resendSecs > 0 ? '#3d6b8a' : '#00d4ff', fontSize: '0.78rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
                <RefreshCw size={12} />
                {resendSecs > 0 ? `Resend in ${resendSecs}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
