import type { Session } from '@/contexts/auth-context';
import type { ApiResponse, TokenPair } from './types';
import { post } from './client';

// ============================================================================
// Authentication Request/Response Types
// ============================================================================

export interface SignInRequest {
  cpf: string;
  password: string;
}

export interface SignUpRequest {
  name: string;
  cpf: string;
  email: string;
  password: string;
}

export interface SignInResponse extends Session {}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  cpf: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ============================================================================
// Authentication API Endpoints
// ============================================================================

/**
 * Sign in with CPF and password
 * @param credentials - The user credentials (CPF and password)
 * @returns The user session with tokens
 */
export async function signIn(
  credentials: SignInRequest
): Promise<ApiResponse<SignInResponse>> {
  // Use skipAuth for public endpoints
  const response = await post<ApiResponse<SignInResponse>, SignInRequest>(
    '/auth/signin',
    credentials,
    { skipAuth: true }
  );
  return response;
}

/**
 * Sign up a new user
 * @param userData - The user registration data
 * @returns The newly created user session
 */
export async function signUp(
  userData: SignUpRequest
): Promise<ApiResponse<SignInResponse>> {
  const response = await post<ApiResponse<SignInResponse>, SignUpRequest>(
    '/auth/signup',
    userData,
    { skipAuth: true }
  );
  return response;
}

/**
 * Sign out the current user
 * Clears the session on the server
 */
export async function signOut(): Promise<void> {
  await post('/auth/signout', undefined, { skipAuth: false });
}

/**
 * Refresh the access token using the refresh token
 * @param refreshToken - The refresh token
 * @returns New token pair
 */
export async function refreshToken(
  refreshToken: string
): Promise<ApiResponse<TokenPair>> {
  const response = await post<ApiResponse<TokenPair>, RefreshTokenRequest>(
    '/auth/refresh',
    { refreshToken },
    { skipAuth: true }
  );
  return response;
}

/**
 * Request a password reset email
 * @param cpf - The user's CPF
 */
export async function forgotPassword(
  cpf: string
): Promise<ApiResponse<{ message: string }>> {
  const response = await post<ApiResponse<{ message: string }>, ForgotPasswordRequest>(
    '/auth/forgot-password',
    { cpf },
    { skipAuth: true }
  );
  return response;
}

/**
 * Reset password with token
 * @param data - Reset password data (token and new password)
 */
export async function resetPassword(
  data: ResetPasswordRequest
): Promise<ApiResponse<{ message: string }>> {
  const response = await post<ApiResponse<{ message: string }>, ResetPasswordRequest>(
    '/auth/reset-password',
    data,
    { skipAuth: true }
  );
  return response;
}

/**
 * Change the current user's password
 * @param data - Password change data
 */
export async function changePassword(
  data: ChangePasswordRequest
): Promise<ApiResponse<{ message: string }>> {
  const response = await post<ApiResponse<{ message: string }>, ChangePasswordRequest>(
    '/auth/change-password',
    data,
    { skipAuth: false }
  );
  return response;
}

/**
 * Verify the current user's session
 * Returns the current user data if authenticated
 */
export async function verifySession(): Promise<ApiResponse<SignInResponse>> {
  const response = await post<ApiResponse<SignInResponse>>('/auth/verify', undefined, {
    skipAuth: false,
  });
  return response;
}
