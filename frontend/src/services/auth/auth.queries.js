import { useMutation, useQuery } from '@tanstack/react-query'
import * as authApi from './auth.api'
import { authStore } from '../store/authStore'

export const authKeys = { session: (sessionId) => ['auth', 'session', sessionId] }
export const useLogin = (options) => useMutation({ mutationFn: authApi.login, ...options })
export const useRegister = (options) => useMutation({ mutationFn: authApi.register, ...options })
export const useVerifyEmail = (options) => useMutation({ mutationFn: authApi.verifyEmail, ...options })
export const useResendVerification = (options) => useMutation({ mutationFn: authApi.resendVerification, ...options })
export const useRequestPasswordReset = (options) => useMutation({ mutationFn: authApi.requestPasswordReset, ...options })
export const useResetPassword = (options) => useMutation({ mutationFn: authApi.resetPassword, ...options })
export const useAuthSession = (sessionId, options) => useQuery({
  queryKey: authKeys.session(sessionId),
  queryFn: authApi.verifySession,
  enabled: Boolean(authStore.getToken()),
  retry: false,
  ...options,
})
