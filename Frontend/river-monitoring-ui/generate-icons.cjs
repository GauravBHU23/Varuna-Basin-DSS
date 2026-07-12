#!/usr/bin/env node
/**
 * Generates icon-192.png and icon-512.png for PWA manifest.
 * Uses only built-in Node.js modules (zlib, fs).
 */
const fs   = require('fs')
const path = require('path')
const zlib = require('zlib')

// ── CRC32 (required by PNG spec) ──────────────────────────
const CRC_TABLE = new Uint32Array(256)
for (let i = 0; i < 256; i++) {
  let c = i
  for (let j = 0; j < 8; j++) c = (c & 1) ? 0xEDB88320 ^ (c >>> 1) : c >>> 1
  CRC_TABLE[i] = c
}
function crc32(buf) {
  let c = 0xFFFFFFFF
  for (const b of buf) c = (c >>> 8) ^ CRC_TABLE[(c ^ b) & 0xFF]
  return (c ^ 0xFFFFFFFF) >>> 0
}

// ── PNG chunk builder ─────────────────────────────────────
function chunk(type, data) {
  const t    = Buffer.from(type)
  const len  = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])))
  return Buffer.concat([len, t, data, crcBuf])
}

// ── Parse hex color ───────────────────────────────────────
function hex(h) {
  const v = h.replace('#', '')
  return [parseInt(v.slice(0,2),16), parseInt(v.slice(2,4),16), parseInt(v.slice(4,6),16)]
}

// ── Draw icon pixels ──────────────────────────────────────
function drawIcon(size) {
  const [bgR, bgG, bgB] = hex('020b18')   // void dark
  const [c1R, c1G, c1B] = hex('00d4ff')   // neon cyan
  const [c2R, c2G, c2B] = hex('0060e0')   // blue
  const [wR, wG, wB]    = hex('deeeff')   // near-white

  const rows = []
  const s = size

  for (let y = 0; y < s; y++) {
    const row = [0]  // PNG filter byte = None
    const yf  = y / s          // 0..1

    for (let x = 0; x < s; x++) {
      const xf   = x / s
      const cx   = xf - 0.5     // -0.5..0.5
      const cy   = yf - 0.5

      // Background: subtle radial gradient navy → slightly lighter
      const bgBlend = Math.min(1, Math.sqrt(cx*cx + cy*cy) * 1.2)
      let r = Math.round(bgR + bgBlend * 10)
      let g = Math.round(bgG + bgBlend * 14)
      let b = Math.round(bgB + bgBlend * 24)

      // Outer glow ring
      const outerR = 0.46
      const outerT = 0.02
      const dist   = Math.sqrt(cx*cx + cy*cy)
      if (dist < outerR && dist > outerR - outerT) {
        const a = 1 - Math.abs(dist - (outerR - outerT/2)) / (outerT/2)
        r = lerp(r, c1R, a * 0.6)
        g = lerp(g, c1G, a * 0.6)
        b = lerp(b, c1B, a * 0.6)
      }

      // Main circle background (filled disc)
      const mainR = 0.38
      if (dist < mainR) {
        const gBlend = dist / mainR  // center=0, edge=1
        r = lerp(c2R, Math.round(c2R * 0.4), gBlend)
        g = lerp(c2G, Math.round(c2G * 0.4), gBlend)
        b = lerp(c2B + 50, c2B, gBlend)
      }

      // Water droplet shape inside circle
      // Droplet: teardrop pointing up
      const dpx = cx * 2.6      // scale to droplet space
      const dpy = cy * 2.6 + 0.1  // shift down slightly

      if (isDroplet(dpx, dpy)) {
        const edgeDist = dropletEdgeDist(dpx, dpy)
        const outline = edgeDist < 0.12
        const fill    = edgeDist >= 0.12
        if (outline) {
          r = lerp(r, wR, 0.95)
          g = lerp(g, wG, 0.95)
          b = lerp(b, wB, 0.95)
        } else if (fill) {
          r = lerp(r, c1R, 0.65)
          g = lerp(g, c1G, 0.65)
          b = lerp(b, c1B, 0.65)
        }
      }

      // Wave lines at bottom of circle
      if (dist < mainR * 0.82) {
        const waveY = dpy + 0.45
        if (waveY > 0.1 && waveY < 0.26) {
          const wave1 = Math.sin(dpx * 3.5) * 0.06
          const wave2 = Math.sin(dpx * 3.5 + 1.2) * 0.06
          if (Math.abs(waveY - 0.18 + wave1) < 0.025 ||
              Math.abs(waveY - 0.22 + wave2) < 0.025) {
            r = lerp(r, wR, 0.7)
            g = lerp(g, wG, 0.7)
            b = lerp(b, wB, 0.7)
          }
        }
      }

      row.push(clamp(r), clamp(g), clamp(b))
    }
    rows.push(...row)
  }

  return Buffer.from(rows)
}

function isDroplet(x, y) {
  // Teardrop: circle at bottom + triangle coming to a point at top
  const circleR = 0.38
  const cx = 0, cy = 0.05
  const inCircle  = (x-cx)*(x-cx) + (y-cy)*(y-cy) < circleR*circleR
  // Triangle going upward
  const tipY = -0.62
  const halfW = 0.22
  const slope = (y - tipY) * halfW / (cy - tipY + 0.001)
  const inTriangle = y < cy && Math.abs(x - cx) < slope && y > tipY
  return inCircle || inTriangle
}

function dropletEdgeDist(x, y) {
  // Approx signed dist: positive inside
  const circleR = 0.38
  const cx = 0, cy = 0.05
  const dCircle = circleR - Math.sqrt((x-cx)*(x-cx) + (y-cy)*(y-cy))
  const tipY = -0.62
  const halfW = 0.22
  const slope = (y - tipY) * halfW / (cy - tipY + 0.001)
  const dTri = y < cy ? Math.min(slope - Math.abs(x - cx), (y - tipY) * 0.5) : -1
  return Math.max(dCircle, dTri)
}

function lerp(a, b, t) { return Math.round(a + (b - a) * Math.max(0, Math.min(1, t))) }
function clamp(v)       { return Math.max(0, Math.min(255, Math.round(v))) }

// ── Build PNG buffer ──────────────────────────────────────
function makePNG(size) {
  const sig  = Buffer.from([137,80,78,71,13,10,26,10])

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8  // bit depth
  ihdr[9] = 2  // RGB color type
  // compression, filter, interlace all 0

  const raw        = drawIcon(size)
  const compressed = zlib.deflateSync(raw, { level: 9 })

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0))
  ])
}

// ── Write files ───────────────────────────────────────────
const publicDir = path.join(__dirname, 'public')
fs.mkdirSync(publicDir, { recursive: true })

console.log('Generating icons...')
fs.writeFileSync(path.join(publicDir, 'icon-192.png'), makePNG(192))
console.log('  ✓ public/icon-192.png')
fs.writeFileSync(path.join(publicDir, 'icon-512.png'), makePNG(512))
console.log('  ✓ public/icon-512.png')
console.log('Done.')
