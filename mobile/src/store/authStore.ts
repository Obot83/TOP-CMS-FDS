import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import * as Device from "expo-device";
import { authApi } from "../services/api";
import { getCurrentGeoPoint } from "../utils/location";

interface Customer {
  id: string;
  name: string | null;
  phone_number: string;
  nik: string | null;
  is_active: boolean;
}

interface AuthState {
  customer: Customer | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  deviceId: string;

  login: (phoneNumber: string, password: string) => Promise<void>;
  pinLogin: (phoneNumber: string, pin: string) => Promise<void>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
  setCustomer: (c: Customer) => void;
}

const getDeviceId = async (): Promise<string> => {
  let id = await SecureStore.getItemAsync("device_id");
  if (!id) {
    id = `${Device.modelName ?? "device"}-${Date.now()}`;
    await SecureStore.setItemAsync("device_id", id);
  }
  return id;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  customer: null,
  isAuthenticated: false,
  isLoading: true,
  deviceId: "",

  loadSession: async () => {
    const token = await SecureStore.getItemAsync("access_token");
    const customerJson = await SecureStore.getItemAsync("customer");
    const deviceId = await getDeviceId();
    if (token && customerJson) {
      set({ isAuthenticated: true, customer: JSON.parse(customerJson), deviceId, isLoading: false });
    } else {
      set({ isAuthenticated: false, isLoading: false, deviceId });
    }
  },

  login: async (phoneNumber: string, password: string) => {
    const deviceId = await getDeviceId();
    // Fingerprint perangkat (C5) & lokasi (B12/C1) dikirim agar FDS backend
    // bisa mendeteksi perubahan device/lokasi mendadak. Lokasi opsional: bila
    // izin ditolak, login tetap berjalan tanpa sinyal geolocation tersebut.
    const geo = await getCurrentGeoPoint();
    const res: any = await authApi.login({
      phone_number: phoneNumber,
      password,
      device_id: deviceId,
      device_name: Device.modelName ?? undefined,
      platform: Device.osName ?? undefined,
      device_manufacture: Device.manufacturer ?? undefined,
      device_model: Device.modelName ?? undefined,
      device_version: Device.osVersion ?? undefined,
      app_version: "1.0.0",
      latitude: geo?.latitude,
      longitude: geo?.longitude,
      city: geo?.city,
    });
    await SecureStore.setItemAsync("access_token", res.data.access_token);
    await SecureStore.setItemAsync("refresh_token", res.data.refresh_token);
    await SecureStore.setItemAsync("customer", JSON.stringify(res.data.customer));
    await SecureStore.setItemAsync("phone_number", phoneNumber);
    set({ isAuthenticated: true, customer: res.data.customer, deviceId });
  },

  pinLogin: async (phoneNumber: string, pin: string) => {
    const deviceId = await getDeviceId();
    const res: any = await authApi.pinLogin({ phone_number: phoneNumber, pin, device_id: deviceId });
    await SecureStore.setItemAsync("access_token", res.data.access_token);
    await SecureStore.setItemAsync("customer", JSON.stringify(res.data.customer));
    set({ isAuthenticated: true, customer: res.data.customer });
  },

  logout: async () => {
    try { await authApi.logout(); } catch {}
    await SecureStore.deleteItemAsync("access_token");
    await SecureStore.deleteItemAsync("refresh_token");
    await SecureStore.deleteItemAsync("customer");
    set({ isAuthenticated: false, customer: null });
  },

  setCustomer: (c: Customer) => set({ customer: c }),
}));
