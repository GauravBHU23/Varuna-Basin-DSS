export default function AuthGovBanner() {
  return (
    <div className="auth-gov-banner">
      {/* Tricolor left */}
      <div className="auth-gov-tri auth-gov-tri-l" />

      {/* Gov of India */}
      <div className="auth-gov-item">
        <span className="auth-gov-icon">🏛️</span>
        <div className="auth-gov-hide-sm">
          <div className="auth-gov-title">Government of India</div>
          <div className="auth-gov-sub">Ministry of Jal Shakti</div>
        </div>
        <div className="auth-gov-show-sm-only auth-gov-title">Govt. of India</div>
      </div>

      <div className="auth-gov-sep" />

      {/* Namami Gange */}
      <div className="auth-gov-item">
        <span className="auth-gov-icon">🌊</span>
        <span className="auth-gov-ng-label">Namami Gange</span>
      </div>

      {/* Center — hidden on tablet/mobile */}
      <div className="auth-gov-center auth-gov-hide-tablet">
        Varuna Basin DSS &nbsp;&middot;&nbsp; Official Secure Portal
      </div>

      {/* IIT BHU — hidden on small mobile */}
      <div className="auth-gov-item auth-gov-hide-sm">
        <span className="auth-gov-icon">🎓</span>
        <span className="auth-gov-iit-label">IIT (BHU) Varanasi</span>
      </div>

      {/* Tricolor right */}
      <div className="auth-gov-tri auth-gov-tri-r" />
    </div>
  )
}
