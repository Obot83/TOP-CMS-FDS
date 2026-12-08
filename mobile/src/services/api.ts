import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_URL = "http://192.168.1.11:8080"; // IP lokal komputer - HP harus 1 WiFi

const api = axios.create({
  baseURL: API_URL + "/api/v1",
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  async (err) => {
    if (err.response?.status === 401) {
      await SecureStore.deleteItemAsync("access_token");
      await SecureStore.deleteItemAsync("refresh_token");
      // Navigation to login handled by auth store
    }
    return Promise.reject(err.response?.data ?? err);
  }
);

export default api;
export { API_URL };

// Auth
export interface LoginPayload {
  phone_number: string;
  password: string;
  device_id: string;
  device_name?: string;
  platform?: string;
  device_manufacture?: string;
  device_model?: string;
  device_version?: string;
  app_version?: string;
  latitude?: number;
  longitude?: number;
  city?: string;
}

export const authApi = {
  login: (data: LoginPayload) => api.post("/auth/login", data),
  pinLogin: (data: { phone_number: string; pin: string; device_id: string }) =>
    api.post("/auth/pin-login", data),
  register: (data: any) => api.post("/auth/register", data),
  logout: () => api.post("/auth/logout"),
  requestOtp: (data: { phone_number: string; purpose?: string }) => api.post("/auth/otp/request", data),
  verifyOtp: (data: { phone_number: string; code: string; purpose?: string }) => api.post("/auth/otp/verify", data),
};

// Account
export const accountApi = {
  getProfile: () => api.get("/account/profile"),
  getAccounts: () => api.get("/account/accounts"),
  getBalance: (accountNo: string) => api.get(`/account/${accountNo}/balance`),
  getMutations: (accountNo: string, params?: any) => api.get(`/account/${accountNo}/mutations`, { params }),
};

// Transfer (FDS rule engine B1-B16 ditegakkan di backend)
export const transferApi = {
  transfer: (data: { source_account_no: string; dest_account_no: string; dest_bank?: string; amount: number; latitude?: number; longitude?: number }) =>
    api.post("/transfer", data),
};

// CMS (public endpoints)
const pubApi = axios.create({ baseURL: API_URL + "/api/v1", timeout: 15000 });
export const cmsApi = {
  getBanners: () => pubApi.get("/cms/banners"),
  getMenus: () => pubApi.get("/cms/menus"),
  getTerms: (slug: string) => pubApi.get(`/cms/terms/${slug}`),
};
