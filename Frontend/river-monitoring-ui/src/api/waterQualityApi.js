import axiosClient from './axiosClient'

export const waterQualityApi = {
  getLatest: (riverId) => axiosClient.get('/waterquality', { params: riverId ? { riverId } : {} }),
  getByRiver: (riverId, from, to) => axiosClient.get(`/waterquality/river/${riverId}`, { params: { from, to } }),
  getTrend: (riverId, days = 7) => axiosClient.get(`/waterquality/trend/${riverId}`, { params: { days } }),
  getAi: (riverId) => axiosClient.get(`/waterquality/ai/${riverId}`),
  create: (data) => axiosClient.post('/waterquality', data),
}
