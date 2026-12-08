import * as Location from "expo-location";

export interface GeoPoint {
  latitude: number;
  longitude: number;
  city?: string;
}

/**
 * Meminta lokasi GPS untuk dikirim ke backend (FDS rule B8/B12/C1: deteksi
 * lompatan lokasi login/transaksi). Mengembalikan null bila izin ditolak atau
 * gagal - FDS backend tetap berfungsi tanpa lokasi, hanya kehilangan satu sinyal deteksi.
 */
export async function getCurrentGeoPoint(): Promise<GeoPoint | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;

    const pos = await Location.getLastKnownPositionAsync() ?? await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    if (!pos) return null;

    let city: string | undefined;
    try {
      const places = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      city = places[0]?.city ?? places[0]?.subregion ?? undefined;
    } catch {
      // reverse geocode opsional, boleh gagal diam-diam
    }

    return { latitude: pos.coords.latitude, longitude: pos.coords.longitude, city };
  } catch {
    return null;
  }
}
