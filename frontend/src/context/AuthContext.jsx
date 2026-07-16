import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  clearStoredToken,
  getErrorMessage,
  getStoredToken,
  setAuthHandlers,
  setStoredToken,
} from "../services/api";
import { loginRequest, meRequest } from "../services/auth.service";
import { useToast } from "./ToastContext";

const AuthContext = createContext(null);

const ROLE_LABELS = {
  superadmin: "Superadministrador",
  admin: "Administrador",
  asesor: "Asesor comercial",
};

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { showError, showSuccess, showWarning } = useToast();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  }, []);

  const logout = useCallback(
    (options = {}) => {
      clearSession();
      if (options.notify) {
        showSuccess("Sesión cerrada correctamente");
      }
      navigate("/admin/login", { replace: true });
    },
    [clearSession, navigate, showSuccess]
  );

  useEffect(() => {
    setAuthHandlers({
      onUnauthorizedClear: () => {
        clearSession();
      },
      onSessionExpired: () => {
        clearSession();
        showWarning("Tu sesión expiró. Inicia sesión nuevamente.");
        if (window.location.pathname !== "/admin/login") {
          navigate("/admin/login", { replace: true });
        }
      },
    });
  }, [clearSession, navigate, showWarning]);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const storedToken = getStoredToken();

      if (!storedToken) {
        if (!cancelled) {
          setToken(null);
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      setToken(storedToken);

      try {
        const response = await meRequest({ skipLoading: false });
        if (!cancelled) {
          setUser(response.data);
        }
      } catch (error) {
        clearStoredToken();
        if (!cancelled) {
          setToken(null);
          setUser(null);
          if (error?.response?.status !== 401) {
            showError(getErrorMessage(error, "No fue posible restaurar la sesión"));
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [showError]);

  const login = useCallback(
    async (email, password) => {
      const response = await loginRequest(email, password);
      const nextToken = response.data.token;
      const nextUser = response.data.user;

      setStoredToken(nextToken);
      setToken(nextToken);
      setUser(nextUser);

      return nextUser;
    },
    []
  );

  const replaceSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      setStoredToken(nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      setUser(nextUser);
    }
  }, []);

  const updateCurrentUser = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const hasRole = useCallback(
    (...roles) => {
      if (!user) {
        return false;
      }
      return roles.includes(user.role);
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user && token),
      login,
      logout,
      replaceSession,
      updateCurrentUser,
      hasRole,
      roleLabel: user ? ROLE_LABELS[user.role] || user.role : "",
    }),
    [
      user,
      token,
      isLoading,
      login,
      logout,
      replaceSession,
      updateCurrentUser,
      hasRole,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return context;
}

export { ROLE_LABELS };
