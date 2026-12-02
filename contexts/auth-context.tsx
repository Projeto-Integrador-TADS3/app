import {
  useContext,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { signIn as apiSignIn, signOut as apiSignOut, type SignInRequest } from '@/services/api/auth';
import { onAuthFailure } from '@/services/api/client';
import { mockAuth } from '@/services/auth/mock';
import { useStorageState } from '@/hooks/use-storage-state';
import { tokenStorage } from '@/services/api/storage';

const USE_MOCK_AUTH = false;

export type Session = {
  user: {
    id: string;
    name: string;
    email: string;
    cpf: string;
    role: string;
  };
  token: string;
  refreshToken?: string;
  expiresAt?: number;
};

type AuthContextValue = {
  signIn: (session: Session) => void;
  signInWithCredentials: (credentials: SignInRequest) => Promise<void>;
  signOut: () => Promise<void>;
  session?: Session | null;
  isLoading: boolean;
  isAuthenticating: boolean;
  error: string | null;
};

const AuthContext = createContext<AuthContextValue>({
  signIn: () => null,
  signInWithCredentials: async () => {},
  signOut: async () => {},
  session: null,
  isLoading: false,
  isAuthenticating: false,
  error: null,
});

// This hook can be used to access the user session.
export function useSession() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useSession must be wrapped in a <AuthProvider />');
  }

  return value;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [[isLoading, storedSession], setStoredSession] = useStorageState('session');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const session = useMemo(() => {
    if (!storedSession) return null;
    try {
      return JSON.parse(storedSession) as Session;
    } catch {
      console.warn('Sessão armazenada inválida, descartando.');
      return null;
    }
  }, [storedSession]);

  /**
   * Sign in with credentials using the API
   */
  const signInWithCredentials = useCallback(async (credentials: SignInRequest) => {
    setIsAuthenticating(true);
    setError(null);

    try {
      let sessionData: Session;

      if (USE_MOCK_AUTH) {
        sessionData = await mockAuth.signIn(credentials);
      } else {
        const response = await apiSignIn(credentials);
        // Map backend response to Session
        sessionData = {
          user: {
            id: response.user.id,
            name: response.user.name,
            email: response.user.email,
            cpf: response.user.cpf,
            role: response.user.role,
          },
          token: response.token,
          refreshToken: response.refreshToken,
          expiresAt: response.expiresIn
            ? Date.now() + response.expiresIn * 1000
            : undefined,
        };
      }

      await tokenStorage.saveTokens({
        accessToken: sessionData.token,
        refreshToken: sessionData.refreshToken || '',
        expiresAt: sessionData.expiresAt,
      });

      queryClient.clear();

      // Store session in regular storage for easy access
      setStoredSession(JSON.stringify(sessionData));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro inesperado';
      setError(message);
      throw err;
    } finally {
      setIsAuthenticating(false);
    }
  }, [setStoredSession]);

  /**
   * Sign in with existing session data (e.g., from OAuth)
   */
  const signIn = useCallback((sessionData: Session) => {
    queryClient.clear();
    setStoredSession(JSON.stringify(sessionData));

    // Also store tokens if available
    if (sessionData.token) {
      tokenStorage.saveTokens({
        accessToken: sessionData.token,
        refreshToken: sessionData.refreshToken || '',
        expiresAt: sessionData.expiresAt,
      }).catch(console.error);
    }
  }, [setStoredSession, queryClient]);

  /**
   * Sign out and clear all auth data
   */
  const signOut = useCallback(async () => {
    setIsAuthenticating(true);
    setError(null);

    try {
      // Call API signout endpoint if we have a session
      if (session) {
        try {
          if (USE_MOCK_AUTH) {
            await mockAuth.signOut();
          } else {
            await apiSignOut();
          }
        } catch (err) {
          // Ignore errors on signout - we still want to clear local data
          console.warn('Signout API call failed:', err);
        }
      }

      setStoredSession(null);
      await tokenStorage.clearTokens();
      queryClient.clear();
    } finally {
      setIsAuthenticating(false);
    }
  }, [session, setStoredSession, queryClient]);

  useEffect(() => {
    return onAuthFailure(() => {
      setStoredSession(null);
      queryClient.clear();
    });
  }, [setStoredSession, queryClient]);

  return (
    <AuthContext.Provider
      value={{
        signIn,
        signInWithCredentials,
        signOut,
        session,
        isLoading,
        isAuthenticating,
        error,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
