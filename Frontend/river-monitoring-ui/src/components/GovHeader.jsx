export default function GovHeader() {
  return (
    <div className="gov-header" style={{
      height: 40,
      background: 'rgba(0,3,14,0.98)',
      borderBottom: '1px solid rgba(0,212,255,0.07)',
      display: 'flex', alignItems: 'center',
      padding: '0 20px', gap: 0,
      position: 'relative', overflow: 'hidden', flexShrink: 0,
    }}>
      {/* Tricolor left accent */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
        background: 'linear-gradient(180deg, #FF671F 33.3%, #FFFFFF 33.3% 66.6%, #046A38 66.6%)',
      }} />

      {/* Gov of India */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginLeft: 10, flexShrink: 0 }}>
        <span style={{ fontSize: 18, lineHeight: 1 }}>🏛️</span>
        <div>
          <div style={{ fontSize: '0.58rem', color: 'rgba(185,208,255,0.42)', letterSpacing: '0.18em', fontWeight: 600, lineHeight: 1, textTransform: 'uppercase' }}>
            Government of India
          </div>
          <div style={{ fontSize: '0.52rem', color: 'rgba(130,165,225,0.28)', letterSpacing: '0.1em', marginTop: 2 }}>
            Ministry of Jal Shakti
          </div>
        </div>
      </div>

      <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.07)', margin: '0 12px', flexShrink: 0 }} />

      {/* Namami Gange */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
        <span style={{ fontSize: 14, lineHeight: 1 }}>🌊</span>
        <span style={{ fontSize: '0.58rem', fontWeight: 700, color: 'rgba(0,195,110,0.58)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Namami Gange
        </span>
      </div>

      <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.07)', margin: '0 12px', flexShrink: 0 }} />

      {/* Center notice */}
      <div className="gov-header-center" style={{ flex: 1, textAlign: 'center' }}>
        <span style={{ fontSize: '0.55rem', color: 'rgba(90,130,195,0.32)', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500 }}>
          Official Government Portal &nbsp;&middot;&nbsp; Secure Connection &nbsp;&middot;&nbsp; IS:10500 / CPCB Compliant
        </span>
      </div>

      <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.07)', margin: '0 12px', flexShrink: 0 }} />

      {/* IIT BHU */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
        <span style={{ fontSize: 14, lineHeight: 1 }}>🎓</span>
        <div>
          <div style={{ fontSize: '0.58rem', fontWeight: 700, color: 'rgba(255,180,40,0.58)', letterSpacing: '0.08em' }}>IIT (BHU)</div>
          <div style={{ fontSize: '0.5rem', color: 'rgba(200,148,38,0.32)', letterSpacing: '0.04em' }}>Varanasi</div>
        </div>
      </div>

      <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.07)', margin: '0 10px 0 12px', flexShrink: 0 }} />

      {/* NIC */}
      <div style={{ fontSize: '0.55rem', color: 'rgba(95,125,190,0.3)', letterSpacing: '0.14em', fontWeight: 600, flexShrink: 0, marginRight: 10 }}>
        NIC
      </div>

      {/* Tricolor right accent */}
      <div style={{
        position: 'absolute', right: 0, top: 0, bottom: 0, width: 3,
        background: 'linear-gradient(180deg, #046A38 33.3%, #FFFFFF 33.3% 66.6%, #FF671F 66.6%)',
      }} />
    </div>
  )
}
