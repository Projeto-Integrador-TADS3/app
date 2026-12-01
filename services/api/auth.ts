import { post } from './client';

// ============================================================================
// Authentication Request/Response Types
// ============================================================================

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  name: string;
  email: string;
  cpf: string;
  password: string;
  confirmPassword: string;
}

// Backend response for login
export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    cpf: string;
  };
  expiresIn: number;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// ============================================================================
// Authentication API Endpoints
// ============================================================================

/**
 * Sign in with e-mail and password (engineer login)
 */
export async function signIn(
  credentials: SignInRequest
): Promise<LoginResponse> {
  const response = await post<LoginResponse, SignInRequest>(
    '/auth/login',
    credentials,
    { skipAuth: true }
  );
  return response;
}

/**
 * Sign up a new engineer
 */
export async function signUp(
  userData: SignUpRequest
): Promise<{ id: string; name: string; email: string; role: string; cpf: string }> {
  const response = await post<
    { id: string; name: string; email: string; role: string; cpf: string },
    SignUpRequest
  >('/auth/register', userData, { skipAuth: true });
  return response;
}

/**
 * Refresh the access token using the refresh token
 */
export async function refreshToken(
  refreshTokenValue: string
): Promise<LoginResponse> {
  const response = await post<LoginResponse, RefreshTokenRequest>(
    '/auth/refresh',
    { refreshToken: refreshTokenValue },
    { skipAuth: true }
  );
  return response;
}

/**
 * Sign out (clears local state only - no backend endpoint)
 */
export async function signOut(): Promise<void> {
  // No backend signout endpoint - just clear local state
}
