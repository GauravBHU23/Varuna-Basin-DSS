import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet'
import L from 'leaflet'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
})

export default function MapComponent({ rivers = [], sensors = [], height = '500px' }) {
  const center = rivers.length > 0
    ? [rivers[0].latitude, rivers[0].longitude]
    : [20.5937, 78.9629]

  return (
    <div style={{ height, overflow: 'hidden' }}>
      <MapContainer center={center} zoom={5} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {rivers.map(river => (
          <CircleMarker
            key={river.riverId}
            center={[river.latitude, river.longitude]}
            radius={18}
            fillColor={river.qualityColor || '#7fa8c9'}
            color="#ffffff"
            weight={3}
            fillOpacity={0.9}
          >
            <Popup>
              <div style={{
                minWidth: 190,
                background: '#ffffff',
                color: '#1a2332',
                borderRadius: 8,
                padding: '2px 0',
                fontFamily: "'Inter', sans-serif"
              }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4, color: '#0f172a' }}>{river.riverName}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 8 }}>{river.district}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '4px 0', borderTop: '1px solid #e2e8f0' }}>
                  <span style={{ color: '#64748b' }}>Quality Score</span>
                  <strong style={{ color: river.qualityColor }}>{river.qualityScore?.toFixed(1)}/100</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '4px 0' }}>
                  <span style={{ color: '#64748b' }}>Status</span>
                  <strong style={{ color: river.qualityColor }}>{river.qualityIndex}</strong>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {sensors.map(sensor => (
          <Marker key={sensor.id} position={[sensor.latitude, sensor.longitude]}>
            <Popup>
              <div style={{ fontFamily: "'Inter', sans-serif", background: '#ffffff', color: '#1a2332', padding: '2px 0' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4, color: '#0f172a' }}>{sensor.sensorName}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{sensor.sensorType}</div>
                <div style={{ fontSize: '0.75rem', marginTop: 4 }}>
                  Status: <span style={{ color: sensor.statusName === 'Active' ? '#16a34a' : '#dc2626', fontWeight: 600 }}>{sensor.statusName}</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 2 }}>{sensor.riverName}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
