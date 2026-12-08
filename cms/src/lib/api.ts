import axios from "axios";
import Cookies from "js-cookie";

const api = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || "") + "/api/v1/bo",
  timeout: 30000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = Cookies.get("cms_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      Cookies.remove("cms_token");
      Cookies.remove("cms_role");
      Cookies.remove("cms_username");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;

export const cmsApi = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || "") + "/api/v1/bo/cms",
  timeout: 30000,
  withCredentials: true,
});

export const fdsApi = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || "") + "/api/v1/bo/fds",
  timeout: 30000,
  withCredentials: true,
});

[cmsApi, fdsApi].forEach((instance) => {
  instance.interceptors.request.use((config) => {
    const token = Cookies.get("cms_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  instance.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401 && typeof window !== "undefined") {
        Cookies.remove("cms_token");
        Cookies.remove("cms_role");
        Cookies.remove("cms_username");
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
      }
      return Promise.reject(err);
    }
  );
});

export const mobileApi = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || "") + "/api/v1",
  timeout: 30000,
});
