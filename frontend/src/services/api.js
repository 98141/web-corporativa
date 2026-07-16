import axios from "axios";
import {
  getErrorFields,
  isNetworkError,
  NETWORK_ERROR_MESSAGE,
} from "../utils/formErrors";

const TOKEN_KEY = "naisad_admin_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let loadingHandlers = {
  start: () => {},
  stop: () => {},
};

let authHandlers = {
  onSessionExpired: () => {},
  onUnauthorizedClear: () => {},
};

let toastHandlers = {
  onError: () => {},
};

export function setLoadingHandlers(handlers) {
  loadingHandlers = {
    start: handlers.start || (() => {}),
    stop: handlers.stop || (() => {}),
  };
}

export function setAuthHandlers(handlers) {
  authHandlers = {
    onSessionExpired: handlers.onSessionExpired || (() => {}),
    onUnauthorizedClear: handlers.onUnauthorizedClear || (() => {}),
  };
}

export function setToastHandlers(handlers) {
  toastHandlers = {
    onError: handlers.onError || (() => {}),
  };
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function isLoginApiRequest(config) {
  const url = String(config?.url || "");
  return url.includes("/auth/login");
}

function isAdminProtectedPath() {
  const path = window.location.pathname;
  return path.startsWith("/admin") && path !== "/admin/login";
}

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      if (config.headers && typeof config.headers.delete === "function") {
        config.headers.delete("Content-Type");
      } else if (config.headers) {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    }

    if (!config.skipLoading) {
      loadingHandlers.start();
    }

    return config;
  },
  (error) => {
    loadingHandlers.stop();
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    if (!response.config?.skipLoading) {
      loadingHandlers.stop();
    }
    return response;
  },
  (error) => {
    if (!error.config?.skipLoading) {
      loadingHandlers.stop();
    }

    const status = error.response?.status;
    const skipErrorToast = Boolean(error.config?.skipErrorToast);
    const fieldErrors = getErrorFields(error);

    // D-017: si hay data.fields, el formulario los pinta; no toast duplicado.
    const shouldSkipToastForFields = Boolean(
      fieldErrors && Object.keys(fieldErrors).length > 0
    );

    if (status === 401 && !isLoginApiRequest(error.config)) {
      if (isAdminProtectedPath()) {
        authHandlers.onSessionExpired();
      } else {
        authHandlers.onUnauthorizedClear();
      }
    } else if (
      !skipErrorToast &&
      !shouldSkipToastForFields &&
      !isLoginApiRequest(error.config)
    ) {
      if (isNetworkError(error)) {
        toastHandlers.onError(NETWORK_ERROR_MESSAGE);
      } else if (status && status !== 401) {
        toastHandlers.onError(getErrorMessage(error));
      } else if (!status && error.message) {
        toastHandlers.onError(NETWORK_ERROR_MESSAGE);
      }
    }

    return Promise.reject(error);
  }
);

export function getErrorMessage(
  error,
  fallback = "Ocurrió un error. Intenta de nuevo."
) {
  if (isNetworkError(error)) {
    return NETWORK_ERROR_MESSAGE;
  }

  return error?.response?.data?.message || error?.message || fallback;
}

export default api;
