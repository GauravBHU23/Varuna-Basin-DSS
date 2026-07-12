import axiosClient from './axiosClient'

const downloadBlob = (url, filename) => {
  const token = localStorage.getItem('token')
  fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    .then(r => r.blob())
    .then(blob => {
      const href = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = href
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(href)
    })
}

export const auditApi = {
  getLogs: (params) => axiosClient.get('/auditlog', { params }),
  getSummary: () => axiosClient.get('/auditlog/summary'),
  exportCsv: (params) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null)).toString()
    downloadBlob(`/api/auditlog/export?${qs}`, `audit-log-${new Date().toISOString().slice(0, 10)}.csv`)
  }
}

export const exportWaterQualityCsv = (riverId, from, to) => {
  const params = new URLSearchParams({ from: from.toISOString(), to: to.toISOString() })
  downloadBlob(
    `/api/dashboard/export/${riverId}?${params}`,
    `water-quality-river${riverId}-${new Date().toISOString().slice(0, 10)}.csv`
  )
}
