import axiosClient from './axiosClient'

export const alertApi = {
  getAll: (unresolvedOnly = false) => axiosClient.get('/alert', { params: { unresolvedOnly } }),
  getByRiver: (riverId) => axiosClient.get(`/alert/river/${riverId}`),
  resolve: (id) => axiosClient.patch(`/alert/${id}/resolve`)
}
