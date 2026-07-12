import axiosClient from './axiosClient'

export const riverApi = {
  getAll: () => axiosClient.get('/river'),
  getById: (id) => axiosClient.get(`/river/${id}`),
  getMapData: () => axiosClient.get('/river/map'),
  create: (data) => axiosClient.post('/river', data),
  update: (id, data) => axiosClient.put(`/river/${id}`, data),
  delete: (id) => axiosClient.delete(`/river/${id}`)
}
