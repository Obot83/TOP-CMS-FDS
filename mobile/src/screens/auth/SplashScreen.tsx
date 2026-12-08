import React, { useEffect } from "react";
import { View, Text, Image, StyleSheet, StatusBar } from "react-native";
import { Colors } from "../../utils/theme";
import { useAuthStore } from "../../store/authStore";
import { useNavigation } from "@react-navigation/native";

export default function SplashScreen() {
  const { loadSession, isAuthenticated, isLoading } = useAuthStore();
  const navigation = useNavigation<any>();

  useEffect(() => {
    const navigate = () => {
      const { isAuthenticated } = useAuthStore.getState();
      if (isAuthenticated) navigation.replace("Main");
      else navigation.replace("Login");
    };

    // Fallback: selalu navigate setelah 3 detik meski loadSession gagal
    const fallback = setTimeout(navigate, 3000);

    loadSession()
      .catch(() => {}) // abaikan error
      .finally(() => {
        clearTimeout(fallback);
        setTimeout(navigate, 500);
      });

    return () => clearTimeout(fallback);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.logoContainer}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>TOP</Text>
        </View>
        <Text style={styles.appName}>Mobile Banking</Text>
        <Text style={styles.bankName}>BPR Danagung</Text>
      </View>
      <Text style={styles.tagline}>Perbankan Mudah, Aman & Terpercaya</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: Colors.primary,
    alignItems: "center", justifyContent: "center",
  },
  logoContainer: { alignItems: "center", marginBottom: 40 },
  logoBox: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center", justifyContent: "center", marginBottom: 16,
  },
  logoText: { color: Colors.white, fontSize: 32, fontWeight: "900" },
  appName: { color: Colors.white, fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  bankName: { color: "rgba(255,255,255,0.8)", fontSize: 16, fontWeight: "500", marginTop: 4 },
  tagline: { color: "rgba(255,255,255,0.65)", fontSize: 13, position: "absolute", bottom: 48 },
});
