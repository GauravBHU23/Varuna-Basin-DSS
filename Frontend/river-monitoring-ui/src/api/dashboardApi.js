import axiosClient from './axiosClient'

export const dashboardApi = {
  getSummary: () => axiosClient.get('/dashboard/summary'),
  getLatestReadings: (riverId) => axiosClient.get('/dashboard/readings', { params: riverId ? { riverId } : {} }),
  getTrend: (riverId, days = 7) => axiosClient.get(`/dashboard/trend/${riverId}`, { params: { days } }),
  addReading: (data) => axiosClient.post('/dashboard/readings', data),
  getAiRecommendations: (riverId) => axiosClient.get(`/dashboard/ai-recommendations/${riverId}`),
  getHistory: (riverId, from, to) => axiosClient.get(`/dashboard/history/${riverId}`, { params: { from, to } })
}
