import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Waves, Radio, Bell, FileText,
  Users, Map, LogOut, Activity, Droplets, ChevronRight,
  ClipboardList, HeartPulse, UserCircle, FlaskConical, X
} from 'lucide-react'

const navItems = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard',    color: '#00d4ff' },
  { to: '/rivers',      icon: Waves,           label: 'Rivers',        color: '#00ff88' },
  { to: '/sensors',     icon: Radio,           label: 'Sensors',       color: '#a855f7' },
  { to: '/monitoring',  icon: Activity,        label: 'Live Monitor',  color: '#ffd60a' },
  { to: '/data-entry',  icon: FlaskConical,    label: 'Data Entry',    color: '#00ff88' },
  { to: '/map',         icon: Map,             label: 'GIS Map',       color: '#00d4ff' },
  { to: '/alerts',      icon: Bell,            label: 'Alerts',        color: '#ff2d55' },
  { to: '/reports',     icon: FileText,        label: 'Reports',       color: '#00ff88' },
  { to: '/users',       icon: Users,           label: 'Users',         color: '#a855f7', adminOnly: true },
  { to: '/audit',       icon: ClipboardList,   label: 'Audit Trail',   color: '#ffd60a', adminOnly: true },
  { to: '/health',      icon: HeartPulse,      label: 'System Health', color: '#00ff88', adminOnly: true },
]

export default function Sidebar({ open, onClose }) {
  const { user, logout, isAdmin } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleNav = () => {
    if (window.innerWidth <= 768) onClose?.()
  }

  return (
    <aside className={`sidebar${open ? ' sidebar--open' : ''}`}>
      {/* Scan-line shine */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,212,255,0.012) 4px)',
        pointerEvents: 'none', zIndex: 0
      }} />

      {/* Logo */}
      <div style={{
        padding: '14px 14px 12px',
        borderBottom: '1px solid rgba(0,212,255,0.1)',
        position: 'relative', zIndex: 1,
        background: 'rgba(0,6,22,0.5)',
      }}>
        {/* Top row: gov badge + close */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ fontSize: 12 }}>🏛️</span>
            <span style={{ fontSize: '0.52rem', color: 'rgba(150,180,235,0.38)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 500 }}>
              Govt. of India
            </span>
          </div>
          <button
            onClick={onClose}
            className="sidebar-close-btn"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3d6b8a', padding: 4, lineHeight: 0, flexShrink: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Main logo row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{
            width: 38, height: 38,
            background: 'linear-gradient(135deg, #0040cc, #00d4ff)',
            borderRadius: 10, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 18px rgba(0,212,255,0.45)',
          }}>
            <Droplets size={19} color="white" />
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontFamily: "'Orbitron', sans-serif", fontWeight: 700, fontSize: '0.72rem', color: '#e8f4fd', letterSpacing: '0.1em', lineHeight: 1.2 }}>
              VARUNA BASIN
            </div>
            <div style={{ fontSize: '0.58rem', color: '#00d4ff', letterSpacing: '0.06em', fontWeight: 500, marginTop: 2 }}>
              DSS · River Monitoring
            </div>
          </div>
        </div>

        {/* Partner mini-cards */}
        <div style={{ display: 'flex', gap: 5 }}>
          <div style={{
            flex: 1, background: 'rgba(0,185,105,0.06)', border: '1px solid rgba(0,185,105,0.18)',
            borderRadius: 7, padding: '5px 6px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 13, lineHeight: 1, marginBottom: 3 }}>🌊</div>
            <div style={{ fontSize: '0.5rem', color: 'rgba(0,195,110,0.7)', fontWeight: 700, letterSpacing: '0.07em', lineHeight: 1.3 }}>NAMAMI</div>
            <div style={{ fontSize: '0.48rem', color: 'rgba(0,180,100,0.45)', letterSpacing: '0.05em' }}>GANGE</div>
          </div>
          <div style={{
            flex: 1, background: 'rgba(255,175,40,0.06)', border: '1px solid rgba(255,175,40,0.18)',
            borderRadius: 7, padding: '5px 6px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 13, lineHeight: 1, marginBottom: 3 }}>🎓</div>
            <div style={{ fontSize: '0.5rem', color: 'rgba(255,175,40,0.7)', fontWeight: 700, letterSpacing: '0.06em', lineHeight: 1.3 }}>IIT BHU</div>
            <div style={{ fontSize: '0.48rem', color: 'rgba(210,145,35,0.45)', letterSpacing: '0.04em' }}>Varanasi</div>
          </div>
          <div style={{
            flex: 1, background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.16)',
            borderRadius: 7, padding: '5px 6px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 13, lineHeight: 1, marginBottom: 3 }}>📋</div>
            <div style={{ fontSize: '0.5rem', color: 'rgba(0,212,255,0.65)', fontWeight: 700, letterSpacing: '0.06em', lineHeight: 1.3 }}>CPCB</div>
            <div style={{ fontSize: '0.48rem', color: 'rgba(0,180,220,0.4)', letterSpacing: '0.04em' }}>IS:10500</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto', position: 'relative', zIndex: 1 }}>
        <div style={{ fontSize: '0.58rem', color: '#3d6b8a', padding: '6px 8px 8px', letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 600 }}>
          Navigation
        </div>

        {navItems.filter(item => !item.adminOnly || isAdmin).map(({ to, icon: Icon, label, color }, i) => {
          const isActive = location.pathname === to
          return (
            <NavLink
              key={to}
              to={to}
              onClick={handleNav}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 8,
                textDecoration: 'none',
                color: isActive ? color : '#7fa8c9',
                background: isActive ? `${color}14` : 'transparent',
                marginBottom: 2,
                fontWeight: isActive ? 600 : 400,
                fontSize: '0.85rem',
                transition: 'all 0.2s',
                border: isActive ? `1px solid ${color}30` : '1px solid transparent',
                position: 'relative',
                animation: `slideInLeft 0.3s ease ${i * 0.04}s both`,
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(0,212,255,0.06)'
                  e.currentTarget.style.color = '#e8f4fd'
                  e.currentTarget.style.borderColor = 'rgba(0,212,255,0.15)'
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = '#7fa8c9'
                  e.currentTarget.style.borderColor = 'transparent'
                }
              }}
            >
              {isActive && (
                <div style={{
                  position: 'absolute', left: 0, top: '20%', bottom: '20%',
                  width: 3, borderRadius: '0 3px 3px 0',
                  background: color, boxShadow: `0 0 10px ${color}`,
                }} />
              )}
              <div style={{
                width: 30, height: 30, borderRadius: 7,
                background: isActive ? `${color}20` : 'rgba(0,20,50,0.6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'all 0.2s',
              }}>
                <Icon size={15} />
              </div>
              <span style={{ flex: 1, letterSpacing: '0.02em' }}>{label}</span>
              {isActive && <ChevronRight size={13} style={{ opacity: 0.6 }} />}
            </NavLink>
          )
        })}
      </nav>

      {/* User info */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(0,212,255,0.1)', position: 'relative', zIndex: 1 }}>
        <div
          onClick={() => { navigate('/profile'); handleNav() }}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', background: location.pathname === '/profile' ? 'rgba(168,85,247,0.1)' : 'rgba(0,20,50,0.6)',
            borderRadius: 10, border: `1px solid ${location.pathname === '/profile' ? 'rgba(168,85,247,0.35)' : 'rgba(0,212,255,0.1)'}`,
            marginBottom: 10, cursor: 'pointer', transition: 'all 0.2s'
          }}
        >
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.9rem', color: 'white', flexShrink: 0,
            boxShadow: '0 0 12px rgba(168,85,247,0.4)'
          }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#e8f4fd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ fontSize: '0.63rem', color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {user?.roleName || 'User'}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, flexShrink: 0 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#00ff88', boxShadow: '0 0 8px #00ff88' }} className="blink" />
            <UserCircle size={11} color="#3d6b8a" />
          </div>
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            padding: '9px', borderRadius: 8,
            background: 'rgba(255,45,85,0.08)', color: '#ff2d55',
            border: '1px solid rgba(255,45,85,0.2)',
            cursor: 'pointer', fontWeight: 600, fontSize: '0.78rem',
            letterSpacing: '0.08em', textTransform: 'uppercase', transition: 'all 0.2s'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,45,85,0.18)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(255,45,85,0.2)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,45,85,0.08)'; e.currentTarget.style.boxShadow = 'none' }}
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </aside>
  )
}
