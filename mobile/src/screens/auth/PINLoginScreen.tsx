import React, { useState, useRef } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar, Alert, Vibration
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/authStore";
import { Colors, FontSizes, Spacing, BorderRadius } from "../../utils/theme";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";

export default function PINLoginScreen() {
  const navigation = useNavigation<any>();
  const { pinLogin } = useAuthStore();
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const PIN_LENGTH = 6;

  const handleKeyPress = async (key: string) => {
    if (key === "⌫") {
      setPin(p => p.slice(0, -1));
      return;
    }
    if (pin.length >= PIN_LENGTH) return;
    const newPin = pin + key;
    setPin(newPin);
    if (newPin.length === PIN_LENGTH) {
      setLoading(true);
      try {
        const phone = await SecureStore.getItemAsync("phone_number") ?? "";
        await pinLogin(phone, newPin);
        navigation.replace("Main");
      } catch (err: any) {
        Vibration.vibrate(400);
        Alert.alert("PIN Salah", "PIN yang Anda masukkan tidak sesuai");
        setPin("");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBiometric = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Verifikasi sidik jari / wajah",
      fallbackLabel: "Gunakan PIN",
    });
    if (result.success) {
      const phone = await SecureStore.getItemAsync("phone_number") ?? "";
      const savedPin = await SecureStore.getItemAsync("user_pin") ?? "";
      if (savedPin) {
        setLoading(true);
        try {
          await pinLogin(phone, savedPin);
          navigation.replace("Main");
        } catch { Alert.alert("Gagal", "Silakan gunakan PIN"); }
        finally { setLoading(false); }
      }
    }
  };

  const keypad = [["1","2","3"],["4","5","6"],["7","8","9"],["👆","0","⌫"]];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ position:"absolute", left:20, top:0 }}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.logoBox}><Text style={styles.logoText}>TOP</Text></View>
        <Text style={styles.headerTitle}>Masuk dengan PIN</Text>
      </View>

      <View style={styles.pinContainer}>
        <Text style={styles.pinLabel}>Masukkan PIN 6 Digit</Text>
        <View style={styles.dots}>
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <View key={i} style={[styles.dot, pin.length > i && styles.dotFilled]} />
          ))}
        </View>
      </View>

      <View style={styles.keypad}>
        {keypad.map((row, ri) => (
          <View key={ri} style={styles.keypadRow}>
            {row.map((key) => (
              <TouchableOpacity
                key={key} onPress={() => key === "👆" ? handleBiometric() : handleKeyPress(key)}
                style={[styles.key, key === "👆" && styles.keyBio]}
                activeOpacity={0.6}
                disabled={loading}
              >
                <Text style={[styles.keyText, key === "👆" && { fontSize: 24 }]}>{key}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>

      <TouchableOpacity onPress={() => navigation.navigate("Login")} style={{ marginTop: 24 }}>
        <Text style={{ color: Colors.primary, fontSize: FontSizes.sm, fontWeight: "600", textAlign: "center" }}>
          Masuk dengan Password
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: { backgroundColor: Colors.primary, paddingTop: 56, paddingBottom: 36, alignItems: "center" },
  logoBox: { width: 56, height: 56, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", marginBottom: 10 },
  logoText: { color: Colors.white, fontSize: 20, fontWeight: "900" },
  headerTitle: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: "700" },
  pinContainer: { alignItems: "center", paddingVertical: 40 },
  pinLabel: { fontSize: FontSizes.base, color: Colors.gray600, marginBottom: 24, fontWeight: "600" },
  dots: { flexDirection: "row", gap: 16 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: Colors.gray300, backgroundColor: "transparent" },
  dotFilled: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  keypad: { paddingHorizontal: 48 },
  keypadRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  key: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.gray100, alignItems: "center", justifyContent: "center" },
  keyBio: { backgroundColor: Colors.primaryBg },
  keyText: { fontSize: FontSizes.xxl, fontWeight: "600", color: Colors.gray900 },
});
