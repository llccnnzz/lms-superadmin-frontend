/**
 * Authentication API Service
 * Handles all auth-related API calls
 */

import { post, get, put } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  User,
} from '@/types';

/**
 * Login user
 */
export async function login(data: LoginRequest) {
  return post<LoginResponse>(ENDPOINTS.AUTH.LOGIN, data);
}

/**
 * Logout user
 */
export async function logout() {
  return post(ENDPOINTS.AUTH.LOGOUT);
}

/**
 * Refresh access token
 */
export async function refreshToken(data: RefreshTokenRequest) {
  return post<{ access_token: string }>(ENDPOINTS.AUTH.REFRESH, data);
}

/**
 * Forgot password - send reset email
 */
export async function forgotPassword(data: ForgotPasswordRequest) {
  return post(ENDPOINTS.AUTH.FORGOT_PASSWORD, data);
}

/**
 * Reset password with token
 */
export async function resetPassword(data: ResetPasswordRequest) {
  return post(ENDPOINTS.AUTH.RESET_PASSWORD, data);
}

/**
 * Get current user profile
 */
export async function getCurrentUser() {
  return get<User>(ENDPOINTS.AUTH.ME);
}

/**
 * Change user password
 */
export async function changePassword(data: ChangePasswordRequest) {
  return put(ENDPOINTS.AUTH.CHANGE_PASSWORD, data);
}
