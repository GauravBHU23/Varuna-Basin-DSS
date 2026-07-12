export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer style={{
      borderTop: '1px solid rgba(0,212,255,0.06)',
      background: 'rgba(1,4,14,0.75)',
      padding: '7px 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 8, flexWrap: 'wrap', flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
        <span style={{ fontSize: 11 }}>🌊</span>
        <span style={{ fontSize: '0.6rem', color: 'rgba(70,110,175,0.42)', letterSpacing: '0.06em' }}>
          Namami Gange Programme &nbsp;&middot;&nbsp; Ministry of Jal Shakti &nbsp;&middot;&nbsp; Govt. of India
        </span>
      </div>

      <div style={{ fontSize: '0.6rem', color: 'rgba(75,108,168,0.38)', letterSpacing: '0.06em', textAlign: 'center', flex: 1 }}>
        Developed by &nbsp;
        <span style={{ color: 'rgba(255,175,40,0.5)', fontWeight: 600 }}>IIT (BHU) Varanasi</span>
        &nbsp;&middot;&nbsp; &copy; {year} &nbsp;&middot;&nbsp; IS:10500 / CPCB Compliant
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
        <span style={{ fontSize: '0.6rem', color: 'rgba(70,110,175,0.38)', letterSpacing: '0.05em' }}>
          Varuna Basin, Uttar Pradesh
        </span>
        <span style={{ fontSize: 11 }}>🔒</span>
      </div>
    </footer>
  )
}
