import { Bell, Wifi, WifiOff, Activity, X, AlertTriangle, ChevronRight, Menu, Sun, Moon } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { alertApi } from '../api/alertApi'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

const PAGE_TITLES = {
  '/dashboard':  { title: 'Command Dashboard',    sub: 'Real-time Overview' },
  '/rivers':     { title: 'River Management',      sub: 'Water Body Registry' },
  '/sensors':    { title: 'Sensor Network',         sub: 'IoT Device Monitor' },
  '/monitoring': { title: 'Live Monitoring',        sub: 'Real-time Data Stream' },
  '/map':        { title: 'GIS Map View',           sub: 'Geospatial Intelligence' },
  '/alerts':     { title: 'Alert Center',           sub: 'Threat Management' },
  '/reports':    { title: 'Reports & Analytics',    sub: 'DSS Intelligence' },
  '/users':      { title: 'User Management',        sub: 'Access Control' },
  '/audit':      { title: 'Audit Trail',            sub: 'Compliance Record' },
  '/health':     { title: 'System Health',          sub: 'Infrastructure Status' },
  '/profile':    { title: 'My Profile',             sub: 'Account & Security' },
}

const SEV_COLOR = {
  Critical: '#ff2d55',
  High:     '#ff6b00',
  Medium:   '#ffd60a',
  Low:      '#00ff88',
}

export default function Navbar({ onMenuClick, sidebarOpen }) {
  const [alerts, setAlerts]     = useState([])
  const [connected]             = useState(true)
  const [time, setTime]         = useState(new Date())
  const [open, setOpen]         = useState(false)
  const [dropPos, setDropPos]   = useState({ top: 70, right: 20 })
  const bellRef                 = useRef(null)
  const location                = useLocation()
  const navigate                = useNavigate()
  const { theme, toggleTheme }  = useTheme()
  const pageInfo                = PAGE_TITLES[location.pathname] || { title: 'Dashboard', sub: '' }
  const alertCount              = alerts.length
  const isLight                 = theme === 'light'

  const loadAlerts = () => alertApi.getAll(true).then(setAlerts).catch(() => {})

  useEffect(() => {
    loadAlerts()
    const timer = setInterval(() => setTime(new Date()), 1000)
    const poll  = setInterval(loadAlerts, 30000)
    return () => { clearInterval(timer); clearInterval(poll) }
  }, [])

  // Close on outside click (attached to document, always fires)
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (bellRef.current && bellRef.current.contains(e.target)) return
      // also ignore clicks inside the portal dropdown
      const panel = document.getElementById('notif-panel')
      if (panel && panel.contains(e.target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  // Close on route change
  useEffect(() => { setOpen(false) }, [location.pathname])

  const handleBellClick = () => {
    if (bellRef.current) {
      const rect = bellRef.current.getBoundingClientRect()
      setDropPos({
        top:   rect.bottom + 10,
        right: window.innerWidth - rect.right,
      })
    }
    setOpen(v => !v)
  }

  const handleResolve = async (e, id) => {
    e.stopPropagation()
    try {
      await alertApi.resolve(id)
      setAlerts(prev => prev.filter(a => a.id !== id))
    } catch {}
  }

  const dropdown = open && createPortal(
    <div
      id="notif-panel"
      style={{
        position: 'fixed',
        top:    dropPos.top,
        right:  dropPos.right,
        width:  340,
        background: 'rgba(4, 14, 30, 0.98)',
        border: '1px solid rgba(255,45,85,0.3)',
        borderRadius: 12,
        boxShadow: '0 24px 64px rgba(0,0,0,0.75), 0 0 40px rgba(255,45,85,0.12)',
        zIndex: 99999,
        overflow: 'hidden',
        animation: 'fadeInUp 0.18s ease',
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '13px 16px',
        borderBottom: '1px solid rgba(255,45,85,0.15)',
        background: 'rgba(255,45,85,0.07)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={14} color="#ff2d55" />
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#e8f4fd' }}>
            Active Alerts
          </span>
          <span style={{
            background: '#ff2d55', color: '#fff',
            borderRadius: 20, padding: '1px 7px',
            fontSize: '0.65rem', fontWeight: 800,
          }}>
            {alertCount}
          </span>
        </div>
        <button
          onClick={() => setOpen(false)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7fa8c9', padding: 4, lineHeight: 0 }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Alert list */}
      <div style={{ maxHeight: 320, overflowY: 'auto' }}>
        {alertCount === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: '#3d6b8a', fontSize: '0.82rem' }}>
            No active alerts
          </div>
        ) : (
          alerts.slice(0, 8).map((alert, i) => {
            const color = SEV_COLOR[alert.severityName] ?? '#7fa8c9'
            return (
              <div
                key={alert.id}
                style={{
                  padding: '11px 16px',
                  borderBottom: '1px solid rgba(0,212,255,0.06)',
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  background: i % 2 === 0 ? 'transparent' : 'rgba(0,212,255,0.018)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,45,85,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(0,212,255,0.018)'}
              >
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', marginTop: 5, flexShrink: 0,
                  background: color, boxShadow: `0 0 6px ${color}`,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#e8f4fd', marginBottom: 2 }}>
                    {alert.alertType}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#7fa8c9', marginBottom: 4 }}>
                    {alert.riverName} · {alert.parameter}: <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>{alert.value?.toFixed(2)}</span>
                  </div>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    padding: '1px 8px', borderRadius: 20, fontSize: '0.65rem', fontWeight: 700,
                    color, background: `${color}15`, border: `1px solid ${color}30`,
                  }}>
                    {alert.severityName}
                  </span>
                </div>
                <button
                  onClick={(e) => handleResolve(e, alert.id)}
                  title="Resolve"
                  style={{
                    background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.25)',
                    borderRadius: 6, color: '#00ff88', cursor: 'pointer',
                    fontSize: '0.7rem', fontWeight: 800, padding: '3px 9px',
                    transition: 'all 0.15s', flexShrink: 0,
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,255,136,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,255,136,0.08)'}
                >
                  ✓
                </button>
              </div>
            )
          })
        )}
      </div>

      {/* Footer */}
      <button
        onClick={() => { navigate('/alerts'); setOpen(false) }}
        style={{
          width: '100%', padding: '11px 16px',
          background: 'rgba(0,212,255,0.04)',
          borderTop: '1px solid rgba(0,212,255,0.1)',
          border: 'none', borderTop: '1px solid rgba(0,212,255,0.1)',
          cursor: 'pointer', color: '#00d4ff',
          fontSize: '0.78rem', fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          letterSpacing: '0.04em', transition: 'background 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.1)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,255,0.04)'}
      >
        View All Alerts <ChevronRight size={13} />
      </button>
    </div>,
    document.body
  )

  return (
    <header className="app-navbar" style={{
      height: 62,
      background: isLight ? 'rgba(255,255,255,0.97)' : 'rgba(2, 11, 24, 0.94)',
      borderBottom: isLight ? '1px solid rgba(0,60,180,0.1)' : '1px solid rgba(0,212,255,0.1)',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      boxShadow: isLight ? '0 1px 20px rgba(0,60,180,0.07)' : 'none',
    }}>

      {/* Left: hamburger + page title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Hamburger — only visible on mobile */}
        <button
          onClick={onMenuClick}
          className="hamburger-btn"
          style={{
            display: 'none', // shown via CSS on mobile
            background: sidebarOpen ? 'rgba(0,212,255,0.12)' : 'rgba(0,20,50,0.8)',
            border: `1px solid ${sidebarOpen ? 'rgba(0,212,255,0.4)' : 'rgba(0,212,255,0.15)'}`,
            borderRadius: 8, cursor: 'pointer',
            width: 36, height: 36,
            alignItems: 'center', justifyContent: 'center',
            color: sidebarOpen ? '#00d4ff' : '#7fa8c9',
            transition: 'all 0.2s', flexShrink: 0, padding: 0,
          }}
        >
          <Menu size={17} />
        </button>

        <div>
          <h1 style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '1.05rem', fontWeight: 700,
            color: isLight ? '#0d2050' : '#deeeff', letterSpacing: '-0.01em', lineHeight: 1,
          }}>{pageInfo.title}</h1>
          <div style={{ fontSize: '0.72rem', color: isLight ? '#3a5f8a' : '#3d6b8a', marginTop: 4, letterSpacing: '0.05em' }}>
            {pageInfo.sub}
          </div>
        </div>
      </div>

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>

        {/* Clock */}
        <div className="navbar-clock" style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: '0.78rem',
          color: '#00d4ff', letterSpacing: '0.08em',
          padding: '5px 12px',
          background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)',
          borderRadius: 6,
        }}>
          {time.toLocaleTimeString('en-IN', { hour12: false })}
        </div>

        {/* Connection chip */}
        <div className="navbar-live" style={{
          display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem',
          color: connected ? '#00ff88' : '#ff2d55',
          padding: '5px 10px',
          background: connected ? 'rgba(0,255,136,0.06)' : 'rgba(255,45,85,0.06)',
          border: `1px solid ${connected ? 'rgba(0,255,136,0.2)' : 'rgba(255,45,85,0.2)'}`,
          borderRadius: 6, letterSpacing: '0.06em', fontWeight: 600,
        }}>
          {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
          {connected ? 'LIVE' : 'OFFLINE'}
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          className="navbar-theme-btn"
          style={{
            width: 36, height: 36, cursor: 'pointer',
            background: isLight ? 'rgba(0,60,180,0.06)' : 'rgba(0,20,50,0.8)',
            border: isLight ? '1px solid rgba(0,60,180,0.15)' : '1px solid rgba(0,212,255,0.15)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s', padding: 0, flexShrink: 0,
          }}
        >
          {isLight
            ? <Moon size={15} color="#3a5f8a" />
            : <Sun size={15} color="#ffd60a" />
          }
        </button>

        {/* Bell button */}
        <div style={{ position: 'relative', flexShrink: 0 }} ref={bellRef}>
          <button
            onClick={handleBellClick}
            style={{
              width: 36, height: 36, cursor: 'pointer',
              background: alertCount > 0
                ? open ? 'rgba(255,45,85,0.28)' : 'rgba(255,45,85,0.12)'
                : 'rgba(0,20,50,0.8)',
              border: `1px solid ${alertCount > 0 ? 'rgba(255,45,85,0.45)' : 'rgba(0,212,255,0.15)'}`,
              borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
              boxShadow: alertCount > 0 ? '0 0 16px rgba(255,45,85,0.3)' : 'none',
              padding: 0, outline: 'none',
            }}
          >
            <Bell size={16} color={alertCount > 0 ? '#ff2d55' : '#7fa8c9'} />
          </button>

          {alertCount > 0 && (
            <span style={{
              position: 'absolute', top: -5, right: -5,
              background: '#ff2d55', color: '#fff',
              borderRadius: '50%', width: 18, height: 18,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.62rem', fontWeight: 800,
              boxShadow: '0 0 8px rgba(255,45,85,0.7)',
              border: '2px solid #020b18',
              pointerEvents: 'none',
            }}>
              {alertCount > 9 ? '9+' : alertCount}
            </span>
          )}
        </div>

        {/* Pulse indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Activity size={14} color="#00ff88" />
          <div className="pulse-dot" />
        </div>
      </div>

      {/* Portal dropdown — renders at document.body, escapes all parent stacking contexts */}
      {dropdown}
    </header>
  )
}
