import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, StatusBar, ScrollView, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Button, InputField } from "../../components";
import { Colors, FontSizes, Spacing, BorderRadius } from "../../utils/theme";
import api from "../../services/api";
import { useAuthStore } from "../../store/authStore";
import * as SecureStore from "expo-secure-store";

export default function DeviceChangeScreen() {
  const navigation = useNavigation<any>();
  const { customer } = useAuthStore();
  const [step, setStep] = useState<"info" | "otp" | "pin" | "success">("info");
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestOTP = async () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("otp"); }, 1500);
  };

  const handleVerifyOTP = () => {
    if (otp.length !== 6) { Alert.alert("OTP Tidak Valid", "Masukkan 6 digit kode OTP"); return; }
    setStep("pin");
  };

  const handleConfirm = async () => {
    if (pin.length !== 6) { Alert.alert("PIN Tidak Valid", "Masukkan PIN 6 digit Anda"); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("success"); }, 2000);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pindah Perangkat</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: Spacing.base }}>
        {step === "info" && (
          <>
            <View style={styles.infoCard}>
              <Ionicons name="phone-portrait-outline" size={48} color={Colors.primary} />
              <Text style={styles.infoTitle}>Pindah ke Perangkat Baru</Text>
              <Text style={styles.infoDesc}>
                Fitur ini memungkinkan Anda memindahkan akses mobile banking ke perangkat baru. Proses verifikasi diperlukan untuk keamanan akun Anda.
              </Text>
            </View>
            <View style={styles.warningCard}>
              <Ionicons name="warning-outline" size={20} color={Colors.warning} />
              <Text style={{ flex: 1, fontSize: FontSizes.sm, color: Colors.gray700, lineHeight: 20 }}>
                Setelah pindah perangkat, akses dari perangkat lama akan <Text style={{ fontWeight: "700" }}>dinonaktifkan secara otomatis</Text>.
              </Text>
            </View>
            <Text style={styles.stepLabel}>Nomor Handphone Terdaftar</Text>
            <View style={styles.infoRow}>
              <Ionicons name="phone-portrait" size={18} color={Colors.primary} />
              <Text style={{ fontSize: FontSizes.base, color: Colors.gray800, fontWeight: "600" }}>{customer?.phone_number}</Text>
            </View>
            <Button title="Minta Kode OTP" onPress={handleRequestOTP} loading={loading} style={{ marginTop: 24 }} />
          </>
        )}

        {step === "otp" && (
          <>
            <View style={styles.infoCard}>
              <Ionicons name="mail-outline" size={48} color={Colors.primary} />
              <Text style={styles.infoTitle}>Verifikasi OTP</Text>
              <Text style={styles.infoDesc}>Kode OTP telah dikirim ke nomor {customer?.phone_number}. Masukkan kode 6 digit yang Anda terima.</Text>
            </View>
            <InputField label="Kode OTP" value={otp} onChangeText={setOtp}
              placeholder="000000" keyboardType="number-pad" maxLength={6} />
            <TouchableOpacity style={{ alignSelf: "flex-end", marginBottom: 16 }}>
              <Text style={{ color: Colors.primary, fontSize: FontSizes.sm, fontWeight: "600" }}>Kirim Ulang OTP</Text>
            </TouchableOpacity>
            <Button title="Verifikasi OTP" onPress={handleVerifyOTP} />
          </>
        )}

        {step === "pin" && (
          <>
            <View style={styles.infoCard}>
              <Ionicons name="keypad-outline" size={48} color={Colors.primary} />
              <Text style={styles.infoTitle}>Konfirmasi PIN</Text>
              <Text style={styles.infoDesc}>Masukkan PIN 6 digit Anda untuk mengkonfirmasi pemindahan perangkat.</Text>
            </View>
            <InputField label="PIN" value={pin} onChangeText={setPin}
              placeholder="••••••" keyboardType="number-pad" maxLength={6} secureTextEntry />
            <Button title="Konfirmasi" onPress={handleConfirm} loading={loading} style={{ marginTop: 16 }} />
          </>
        )}

        {step === "success" && (
          <View style={{ alignItems: "center", paddingTop: 48 }}>
            <View style={styles.successIcon}><Ionicons name="checkmark" size={48} color={Colors.white} /></View>
            <Text style={styles.successTitle}>Perangkat Berhasil Dipindah!</Text>
            <Text style={styles.successDesc}>Anda sekarang dapat menggunakan mobile banking di perangkat baru ini.</Text>
            <Button title="Selesai" onPress={() => navigation.navigate("Home")} style={{ marginTop: 32, width: 240 }} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray50 },
  header: { backgroundColor: Colors.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: Spacing.base, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: "700" },
  infoCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: 24, alignItems: "center", marginBottom: Spacing.base, shadowColor:"#000", shadowOffset:{width:0,height:2}, shadowOpacity:0.06, shadowRadius:8, elevation:3 },
  infoTitle: { fontSize: FontSizes.lg, fontWeight: "800", color: Colors.gray900, marginTop: 12, marginBottom: 8 },
  infoDesc: { fontSize: FontSizes.sm, color: Colors.gray500, textAlign: "center", lineHeight: 20 },
  warningCard: { flexDirection: "row", gap: 10, backgroundColor: "#FFFBEB", borderRadius: BorderRadius.md, padding: 14, marginBottom: Spacing.base, borderLeftWidth: 3, borderLeftColor: Colors.warning },
  stepLabel: { fontSize: FontSizes.sm, fontWeight: "700", color: Colors.gray600, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: Colors.white, padding: 14, borderRadius: BorderRadius.md },
  successIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: Colors.success, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  successTitle: { fontSize: FontSizes.xxl, fontWeight: "900", color: Colors.gray900 },
  successDesc: { fontSize: FontSizes.sm, color: Colors.gray500, textAlign: "center", marginTop: 8, lineHeight: 20 },
});
