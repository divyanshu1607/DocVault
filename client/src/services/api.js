import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiUrl = configuredApiUrl
  ? new URL(configuredApiUrl, window.location.origin).pathname.replace(/\/$/, "") ||
    "/api"
  : "/api";

const normalizedApiUrl =
  apiUrl === "/" || apiUrl === ""
    ? "/api"
    : /\/api(?:\/|$)/.test(apiUrl)
      ? apiUrl
      : `${apiUrl}/api`;

const api = axios.create({
  baseURL: configuredApiUrl?.startsWith("http")
    ? `${configuredApiUrl.replace(/\/$/, "")}${/\/api(?:\/|$)/.test(configuredApiUrl) ? "" : "/api"}`
    : normalizedApiUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: attach token from localStorage if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("docvault_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor: handle 401 unauth
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const path = window.location.pathname;

      const publicPaths = [
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
        "/",
        "/share/",
      ];

      const isPublic = publicPaths.some(
        (p) => path === p || path.startsWith("/share/"),
      );

      if (!isPublic && !error.config?.url?.includes("/auth/me")) {
        localStorage.removeItem("docvault_token");
        localStorage.removeItem("docvault_user");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default api;
