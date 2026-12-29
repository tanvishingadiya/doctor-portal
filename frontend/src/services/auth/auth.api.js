import apiClient from '../api/client'

export const login = async (payload) => (await apiClient.post('/api/auth/login', payload)).data
export const register = async (payload) => (await apiClient.post('/api/auth/register', payload)).data
export const verifyEmail = async (payload) => (await apiClient.post('/api/auth/verify-email', payload)).data
export const resendVerification = async (payload) => (await apiClient.post('/api/auth/resend-verification', payload)).data
export const requestPasswordReset = async (payload) => (await apiClient.post('/api/auth/forgot-password', payload)).data
export const resetPassword = async (payload) => (await apiClient.post('/api/auth/reset-password', payload)).data
export const verifySession = async () => (await apiClient.get('/api/auth/protected')).data
