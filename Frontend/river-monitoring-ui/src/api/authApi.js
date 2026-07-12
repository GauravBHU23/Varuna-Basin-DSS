import axiosClient from './axiosClient'

export const authApi = {
  login:           (email, password) => axiosClient.post('/auth/login', { email, password }),
  verifyLoginOtp:  (email, otp)      => axiosClient.post('/auth/verify-login-otp', { email, otp }),
  register:        (data)            => axiosClient.post('/auth/register', data),
  verifyEmail:     (email, otp)      => axiosClient.post('/auth/verify-email', { email, otp }),
  resendOtp:       (email, purpose)  => axiosClient.post('/auth/resend-otp', { email, purpose }),
  getUsers:        ()                => axiosClient.get('/auth/users'),
  createUser:      (data)            => axiosClient.post('/auth/users', data),
  deleteUser:      (id)              => axiosClient.delete(`/auth/users/${id}`)
}
