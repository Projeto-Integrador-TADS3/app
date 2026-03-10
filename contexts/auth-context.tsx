import { useContext, createContext, type PropsWithChildren } from 'react';
import { useStorageState } from '@/hooks/use-storage-state';

export type Session = {
  user: {
    id: string;
    name: string;
    cpf: string;
  };
  token: string;
  refreshToken?: string;
};

const AuthContext = createContext<{
  signIn: (session: Session) => void;
  signOut: () => void;
  session?: Session | null;
  isLoading: boolean;
}>({
  signIn: () => null,
  signOut: () => null,
  session: null,
  isLoading: false,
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
  const [[isLoading, session], setSession] = useStorageState('session');

  return (
    <AuthContext.Provider
      value={{
        signIn: (sessionData: Session) => {
          // Perform sign-in logic here
          setSession(JSON.stringify(sessionData));
        },
        signOut: () => {
          setSession(null);
        },
        session: session ? JSON.parse(session) as Session : null,
        isLoading,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
