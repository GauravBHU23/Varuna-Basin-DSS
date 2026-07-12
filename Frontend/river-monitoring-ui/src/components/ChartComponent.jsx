import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
)

const neonDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 600 },
  plugins: {
    legend: {
      labels: {
        color: '#7fa8c9',
        font: { size: 11, family: "'Inter', sans-serif" },
        boxWidth: 12, padding: 16
      }
    },
    tooltip: {
      backgroundColor: 'rgba(5,15,30,0.95)',
      titleColor: '#e8f4fd',
      bodyColor: '#7fa8c9',
      borderColor: 'rgba(0,212,255,0.25)',
      borderWidth: 1,
      padding: 10,
      titleFont: { family: "'Space Grotesk', sans-serif", size: 12, weight: '600' },
      bodyFont: { family: "'JetBrains Mono', monospace", size: 11 },
      cornerRadius: 8,
    }
  },
  scales: {
    x: {
      ticks: { color: '#3d6b8a', font: { size: 10, family: "'JetBrains Mono', monospace" } },
      grid: { color: 'rgba(0,212,255,0.05)', drawBorder: false },
    },
    y: {
      ticks: { color: '#3d6b8a', font: { size: 10, family: "'JetBrains Mono', monospace" } },
      grid: { color: 'rgba(0,212,255,0.05)', drawBorder: false },
    }
  }
}

export function LineChart({ labels, datasets, height = 250 }) {
  return (
    <div style={{ height }}>
      <Line
        data={{ labels, datasets }}
        options={{
          ...neonDefaults,
          elements: { point: { radius: 2, hoverRadius: 5 }, line: { tension: 0.4, borderWidth: 2 } }
        }}
      />
    </div>
  )
}

export function BarChart({ labels, datasets, height = 250 }) {
  return (
    <div style={{ height }}>
      <Bar data={{ labels, datasets }} options={neonDefaults} />
    </div>
  )
}

export function DoughnutChart({ labels, data, colors, height = 200 }) {
  return (
    <div style={{ height }}>
      <Doughnut
        data={{ labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0 }] }}
        options={{ ...neonDefaults, cutout: '65%', scales: undefined }}
      />
    </div>
  )
}

export function WaterQualityGauge({ score, size = 140 }) {
  const color =
    score >= 80 ? '#00ff88' :
    score >= 60 ? '#84cc16' :
    score >= 40 ? '#ffd60a' :
    score >= 20 ? '#ff6b00' : '#ff2d55'

  const label =
    score >= 80 ? 'Excellent' :
    score >= 60 ? 'Good' :
    score >= 40 ? 'Fair' :
    score >= 20 ? 'Poor' : 'Very Poor'

  const h = size * 0.57
  const r = (size - 20) / 2
  const cx = size / 2
  const cy = size * 0.5
  const arc = Math.PI * r
  const progress = (score / 100) * arc

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <svg width={size} height={h} viewBox={`0 0 ${size} ${h}`}>
          <defs>
            <filter id={`glow-${score}`}>
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <path
            d={`M10 ${h - 2} A${r} ${r} 0 0 1 ${size - 10} ${h - 2}`}
            fill="none" stroke="rgba(0,212,255,0.1)" strokeWidth="10" strokeLinecap="round"
          />
          <path
            d={`M10 ${h - 2} A${r} ${r} 0 0 1 ${size - 10} ${h - 2}`}
            fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${progress} ${arc}`}
            filter={`url(#glow-${score})`}
            style={{ transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <div style={{
          position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)',
          textAlign: 'center', lineHeight: 1
        }}>
          <div style={{ fontFamily: "'Orbitron', monospace", fontSize: size > 110 ? '1.3rem' : '1rem', fontWeight: 700, color }}>
            {score?.toFixed(0) ?? '--'}
          </div>
          <div style={{ fontSize: '0.6rem', color: '#3d6b8a', letterSpacing: '0.06em' }}>/100</div>
        </div>
      </div>
      <div style={{
        fontSize: '0.72rem', fontWeight: 700, color, marginTop: 4,
        letterSpacing: '0.06em', textTransform: 'uppercase'
      }}>{label}</div>
    </div>
  )
}
