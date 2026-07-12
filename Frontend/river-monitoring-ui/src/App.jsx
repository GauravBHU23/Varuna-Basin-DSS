import { Component, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import GovHeader from './components/GovHeader'
import Footer from './components/Footer'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Rivers from './pages/Rivers'
import Sensors from './pages/Sensors'
import Monitoring from './pages/Monitoring'
import GisMap from './pages/GisMap'
import Alerts from './pages/Alerts'
import Reports from './pages/Reports'
import Users from './pages/Users'
import AuditLogs from './pages/AuditLogs'
import SystemHealth from './pages/SystemHealth'
import Profile from './pages/Profile'
import DataEntry from './pages/DataEntry'
import Register from './pages/Register'

class ErrorBoundary extends Component {
  state = { hasError: false, error: null }
  static getDerivedStateFromError(error) { return { hasError: true, error } }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 16,
        background: 'var(--bg-void)', color: 'var(--text-primary)',
        fontFamily: "'Space Grotesk', sans-serif", padding: 24, textAlign: 'center'
      }}>
        <div style={{ fontSize: '2.5rem' }}>⚠</div>
        <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#ff2d55' }}>Page Error</div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-second)', maxWidth: 420 }}>
          {this.state.error?.message ?? 'Something went wrong on this page.'}
        </div>
        <button
          onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/dashboard' }}
          style={{
            marginTop: 8, padding: '9px 24px', borderRadius: 8, cursor: 'pointer',
            background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.35)',
            color: '#00d4ff', fontWeight: 600, fontSize: '0.85rem'
          }}
        >
          Go to Dashboard
        </button>
      </div>
    )
  }
}

/* Dismisses the HTML splash screen after 3.2s — runs regardless of auth state */
function SplashDismisser() {
  useEffect(() => {
    const splash = document.getElementById('gov-splash')
    if (!splash) return
    const t = setTimeout(() => {
      splash.classList.add('splash-done')
      setTimeout(() => splash.remove(), 800)
    }, 3200)
    return () => clearTimeout(t)
  }, [])
  return null
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth()
  if (loading) return (
    <div className="loading" style={{ height: '100vh' }}>
      <div className="spinner" />
      <span style={{ fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '0.06em', color: '#00d4ff', fontWeight: 600 }}>
        INITIALIZING DSS...
      </span>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />
  return children
}

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  return (
    <div className="layout">
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <GovHeader />
        <Navbar onMenuClick={() => setSidebarOpen(o => !o)} sidebarOpen={sidebarOpen} />
        <main className="page-content">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
        <Footer />
      </div>
    </div>
  )
}

function AppRoutes() {
  const { user } = useAuth()
  const { theme } = useTheme()

  return (
    <>
      <SplashDismisser />
      <Routes>
        <Route path="/login"    element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard"  element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/rivers"     element={<ProtectedRoute><AppLayout><Rivers /></AppLayout></ProtectedRoute>} />
        <Route path="/sensors"    element={<ProtectedRoute><AppLayout><Sensors /></AppLayout></ProtectedRoute>} />
        <Route path="/monitoring" element={<ProtectedRoute><AppLayout><Monitoring /></AppLayout></ProtectedRoute>} />
        <Route path="/map"        element={<ProtectedRoute><AppLayout><GisMap /></AppLayout></ProtectedRoute>} />
        <Route path="/alerts"     element={<ProtectedRoute><AppLayout><Alerts /></AppLayout></ProtectedRoute>} />
        <Route path="/reports"    element={<ProtectedRoute><AppLayout><Reports /></AppLayout></ProtectedRoute>} />
        <Route path="/users"      element={<ProtectedRoute adminOnly><AppLayout><Users /></AppLayout></ProtectedRoute>} />
        <Route path="/audit"      element={<ProtectedRoute adminOnly><AppLayout><AuditLogs /></AppLayout></ProtectedRoute>} />
        <Route path="/health"     element={<ProtectedRoute adminOnly><AppLayout><SystemHealth /></AppLayout></ProtectedRoute>} />
        <Route path="/data-entry" element={<ProtectedRoute><AppLayout><DataEntry /></AppLayout></ProtectedRoute>} />
        <Route path="/profile"    element={<ProtectedRoute><AppLayout><Profile /></AppLayout></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: theme === 'light' ? '#ffffff' : '#080f1e',
            color: theme === 'light' ? '#0d1f3c' : '#e8f4fd',
            border: '1px solid rgba(0,212,255,0.25)',
            boxShadow: '0 0 30px rgba(0,212,255,0.15)',
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.85rem',
          },
          success: { iconTheme: { primary: '#00ff88', secondary: theme === 'light' ? '#fff' : '#020b18' } },
          error:   { iconTheme: { primary: '#ff2d55', secondary: theme === 'light' ? '#fff' : '#020b18' } },
        }}
      />
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
