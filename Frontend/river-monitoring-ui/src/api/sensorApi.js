import axiosClient from './axiosClient'

export const sensorApi = {
  getAll: () => axiosClient.get('/sensor'),
  getByRiver: (riverId) => axiosClient.get(`/sensor/river/${riverId}`),
  getById: (id) => axiosClient.get(`/sensor/${id}`),
  create: (data) => axiosClient.post('/sensor', data),
  update: (id, data) => axiosClient.put(`/sensor/${id}`, data),
  delete: (id) => axiosClient.delete(`/sensor/${id}`)
}
