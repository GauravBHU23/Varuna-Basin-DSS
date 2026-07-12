import axiosClient from './axiosClient'

export const reportApi = {
  getAll: () => axiosClient.get('/report'),
  generate: (data) => axiosClient.post('/report/generate', data),
  download: async (id) => {
    const token = localStorage.getItem('token')
    const res = await fetch(`/api/report/${id}/download`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report_${id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }
}
