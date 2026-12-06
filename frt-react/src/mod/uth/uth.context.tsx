import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  loginRequest,
  logoutRequest,
  meRequest,
  type LoginPayload,
  type SafeUser,
} from '../../cor/ser/auth.ts';
import {
  clearStoredTokens,
  getAccessToken,
  setOnUnauthorized,
} from '../../cor/ser/http.ts';

interface AuthContextValue {
  user: SafeUser | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getAccessToken()));

  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
      setIsLoading(false);
    });
    return () => {
      setOnUnauthorized(null);
    };
  }, []);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      return;
    }

    const controller = new AbortController();
    meRequest(controller.signal)
      .then((me) => {
        if (!controller.signal.aborted) {
          setUser(me);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          clearStoredTokens();
          setUser(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  const login = async (payload: LoginPayload) => {
    await loginRequest(payload);
    const me = await meRequest();
    setUser(me);
  };

  const logout = async () => {
    await logoutRequest();
    setUser(null);
  };

  const refreshMe = async () => {
    const me = await meRequest();
    setUser(me);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
};
