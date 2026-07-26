import { useMutation } from '@tanstack/react-query';
import { AuthAPI, DEMO_OTP_CODE } from '../api/auth';

export { DEMO_OTP_CODE };
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const { user, status, setSession, logout: logoutStore } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: ({ email, password, rememberMe }: { email: string; password: string; rememberMe?: boolean }) =>
      AuthAPI.login(email, password),
    onSuccess: (session, variables) => setSession(session, variables.rememberMe),
  });

  const registerMutation = useMutation({
    mutationFn: (input: { name: string; email: string; password: string }) => AuthAPI.register(input),
    onSuccess: session => setSession(session, true),
  });

  const requestOtpMutation = useMutation({
    mutationFn: (email: string) => AuthAPI.requestOtp(email),
  });

  const verifyOtpMutation = useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) => AuthAPI.verifyOtp(email, code),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ email, newPassword }: { email: string; newPassword: string }) =>
      AuthAPI.resetPassword(email, newPassword),
  });

  const logoutMutation = useMutation({
    mutationFn: () => logoutStore(),
  });

  return {
    user,
    status,
    isAuthenticated: status === 'authenticated',
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    requestOtp: requestOtpMutation.mutateAsync,
    isRequestingOtp: requestOtpMutation.isPending,
    verifyOtp: verifyOtpMutation.mutateAsync,
    isVerifyingOtp: verifyOtpMutation.isPending,
    verifyOtpError: verifyOtpMutation.error,
    resetPassword: resetPasswordMutation.mutateAsync,
    isResettingPassword: resetPasswordMutation.isPending,
    logout: logoutMutation.mutateAsync,
  };
}
