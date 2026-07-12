import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { Droplets, Shield, Eye, EyeOff, Wifi, Lock, User, Mail, RefreshCw } from 'lucide-react'
import AuthGovBanner from '../components/AuthGovBanner'
import { authApi } from '../api/authApi'
import toast from 'react-hot-toast'

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i, left: `${5 + (i * 5.5) % 90}%`,
  size: `${(i % 4) + 2}px`, dur: `${10 + (i % 6) * 2}s`, delay: `${i % 5}s`,
  color: i % 3 === 0 ? '#00d4ff' : i % 3 === 1 ? '#00ff88' : '#a855f7',
}))

function OtpInput({ value, onChange }) {
  const inputs = useRef([])
  const digits = value.padEnd(6, '').split('')

  const handleKey = (i, e) => {
    if (e.key === 'Backspace') {
      const next = value.slice(0, i) + value.slice(i + 1)
      onChange(next)
      if (i > 0) inputs.current[i - 1]?.focus()
    } else if (/^\d$/.test(e.key)) {
      const next = value.slice(0, i) + e.key + value.slice(i + 1)
      onChange(next.slice(0, 6))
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
        <input
          key={i}
          ref={el => inputs.current[i] = el}
          type="text" inputMode="numeric" maxLength={1}
          value={digits[i] === ' ' ? '' : digits[i]}
          onKeyDown={e => handleKey(i, e)}
          onChange={() => {}}
          onClick={() => inputs.current[i]?.focus()}
          style={{
            width: 48, height: 56, textAlign: 'center', fontSize: '1.5rem', fontWeight: 700,
            fontFamily: "'JetBrains Mono', monospace",
            background: digits[i] && digits[i] !== ' ' ? 'rgba(0,212,255,0.12)' : 'rgba(0,20,50,0.6)',
            border: `2px solid ${digits[i] && digits[i] !== ' ' ? 'rgba(0,212,255,0.6)' : 'rgba(0,212,255,0.2)'}`,
            borderRadius: 10, color: '#00d4ff', outline: 'none',
            transition: 'all 0.2s',
          }}
        />
      ))}
    </div>
  )
}

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [step, setStep]     = useState('credentials') // 'credentials' | 'otp'
  const [form, setForm]     = useState({ email: '', password: '' })
  const [otpEmail, setOtpEmail] = useState('')
  const [otp, setOtp]       = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [resendSecs, setResendSecs] = useState(0)
  const [tick, setTick]     = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTick(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (resendSecs <= 0) return
    const t = setTimeout(() => setResendSecs(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [resendSecs])

  async function handleCredentials(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // Try login — admin gets JWT directly, others get {requiresOtp:true}
      const res = await authApi.login(form.email, form.password)
      if (res.requiresOtp) {
        setOtpEmail(res.email)
        setStep('otp')
        setResendSecs(60)
        toast.success('OTP sent to your email')
      } else {
        // Admin direct login
        login(null, null, res)
        toast.success('Access Granted')
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err?.message || 'Invalid email or password.')
      toast.error('Access Denied')
    } finally {
      setLoading(false)
    }
  }

  async function handleOtp(e) {
    e.preventDefault()
    if (otp.length < 6) { setError('Enter all 6 digits'); return }
    setError('')
    setLoading(true)
    try {
      const res = await authApi.verifyLoginOtp(otpEmail, otp)
      login(null, null, res)
      toast.success('Login successful')
      navigate('/dashboard')
    } catch (err) {
      setError(err?.message || 'Invalid or expired OTP.')
      setOtp('')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    try {
      await authApi.resendOtp(otpEmail, 'login')
      setResendSecs(60)
      setOtp('')
      toast.success('New OTP sent')
    } catch { toast.error('Could not resend OTP') }
  }

  const Background = () => (
    <>
      {PARTICLES.map(p => (
        <div key={p.id} style={{ position: 'fixed', left: p.left, bottom: '-10px', width: p.size, height: p.size, borderRadius: '50%', background: p.color, opacity: 0.2, animation: `float ${p.dur} ${p.delay} linear infinite`, pointerEvents: 'none', zIndex: 0 }} />
      ))}
      <div style={{ position: 'fixed', top: '-25%', left: '-25%', width: '70vw', height: '70vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,80,200,0.1) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-25%', right: '-25%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,200,100,0.07) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
    </>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '68px 24px 24px', position: 'relative', overflow: 'hidden' }}>
      <Background />

      <AuthGovBanner />

      <div style={{ position: 'fixed', top: 46, right: 24, display: 'flex', gap: 12, alignItems: 'center', zIndex: 10 }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', color: '#00d4ff', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 6, padding: '5px 12px' }}>
          {tick.toLocaleTimeString('en-IN', { hour12: false })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: '#00ff88', fontWeight: 600 }}>
          <Wifi size={13} /> SYSTEM ONLINE
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1, background: 'rgba(5,15,30,0.92)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 20, padding: '40px 36px', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)', boxShadow: '0 0 60px rgba(0,212,255,0.08), 0 40px 80px rgba(0,0,0,0.6)', animation: 'fadeInUp 0.5s ease' }}>
        <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: '1px', background: 'linear-gradient(90deg, transparent, #00d4ff, transparent)' }} />

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg, #0056ff, #00d4ff)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', boxShadow: '0 0 36px rgba(0,212,255,0.4)' }}>
            <Droplets size={30} color="white" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.2rem', fontWeight: 700, color: '#deeeff', marginBottom: 4 }}>
            {step === 'otp' ? 'Email Verification' : 'Varuna Basin DSS'}
          </h1>
          <p style={{ fontSize: '0.76rem', color: '#3d6b8a' }}>
            {step === 'otp' ? `OTP sent to ${otpEmail}` : 'AI-Powered River Monitoring System'}
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, padding: '3px 12px', background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: 20, fontSize: '0.62rem', color: '#00ff88', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            <Shield size={9} /> Govt. of India — IIT BHU
          </div>
        </div>

        {error && (
          <div style={{ background: 'rgba(255,45,85,0.08)', border: '1px solid rgba(255,45,85,0.3)', borderRadius: 8, padding: '10px 14px', color: '#ff2d55', fontSize: '0.82rem', marginBottom: 16, animation: 'fadeInUp 0.3s ease' }}>
            {error}
          </div>
        )}

        {/* ── Credentials step ── */}
        {step === 'credentials' && (
          <form onSubmit={handleCredentials}>
            <div className="form-group">
              <label className="form-label"><User size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Email Address</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type="email" placeholder="your.name@gov.in" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required style={{ paddingLeft: 40 }} />
                <User size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label"><Lock size={11} style={{ marginRight: 5, verticalAlign: 'middle' }} />Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="Enter your password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required style={{ paddingLeft: 40, paddingRight: 44 }} />
                <Lock size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#3d6b8a', pointerEvents: 'none' }} />
                <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#3d6b8a', display: 'flex' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 6, padding: '12px', fontSize: '0.85rem' }}>
              {loading ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Verifying...</span> : 'Sign In'}
            </button>
            <div style={{ marginTop: 20, textAlign: 'center' }}>
              <div style={{ height: 1, background: 'rgba(0,212,255,0.1)', marginBottom: 16 }} />
              <span style={{ fontSize: '0.82rem', color: '#3d6b8a' }}>New government official? </span>
              <Link to="/register" style={{ fontSize: '0.82rem', color: '#00d4ff', fontWeight: 600, textDecoration: 'none' }}>Create Account</Link>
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
              <div style={{ fontSize: '0.82rem', color: '#7fa8c9', lineHeight: 1.5 }}>
                Enter the 6-digit OTP sent to<br />
                <strong style={{ color: '#00d4ff' }}>{otpEmail}</strong>
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <OtpInput value={otp} onChange={setOtp} />
            </div>

            <button type="submit" disabled={loading || otp.length < 6} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.85rem', marginBottom: 14, opacity: otp.length < 6 ? 0.6 : 1 }}>
              {loading ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Verifying OTP...</span> : 'Verify & Login'}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button type="button" className="btn btn-ghost" style={{ fontSize: '0.78rem', padding: '6px 12px' }} onClick={() => { setStep('credentials'); setOtp(''); setError('') }}>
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
