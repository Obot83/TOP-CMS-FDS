import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Alert, StatusBar,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/authStore";
import { Button, InputField } from "../../components";
import { Colors, FontSizes, Spacing, BorderRadius } from "../../utils/theme";

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const { login } = useAuthStore();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const handleLogin = async () => {
    const errs: any = {};
    if (!phone) errs.phone = "Nomor handphone wajib diisi";
    if (!password) errs.password = "Password wajib diisi";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await login(phone, password);
      navigation.replace("Main");
    } catch (err: any) {
      Alert.alert("Login Gagal", err.message ?? "Nomor handphone atau password salah");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}><Text style={styles.logoText}>TOP</Text></View>
          <Text style={styles.headerTitle}>Mobile Banking</Text>
          <Text style={styles.headerSub}>BPR Danagung</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.formTitle}>Masuk ke Akun Anda</Text>
          <Text style={styles.formSub}>Selamat datang kembali</Text>

          <View style={{ marginTop: Spacing.xl }}>
            <InputField
              label="Nomor Handphone"
              value={phone}
              onChangeText={setPhone}
              placeholder="Contoh: 08123456789"
              keyboardType="phone-pad"
              error={errors.phone}
              maxLength={15}
            />
            <InputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Masukkan password"
              secureTextEntry={!showPass}
              error={errors.password}
              rightIcon={
                <TouchableOpacity onPress={() => setShowPass(!showPass)} style={{ padding: 4 }}>
                  <Ionicons name={showPass ? "eye-off" : "eye"} size={20} color={Colors.gray400} />
                </TouchableOpacity>
              }
            />
          </View>

          <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")} style={{ alignSelf: "flex-end", marginBottom: Spacing.lg }}>
            <Text style={{ color: Colors.primary, fontSize: FontSizes.sm, fontWeight: "600" }}>Lupa Password?</Text>
          </TouchableOpacity>

          <Button title="Masuk" onPress={handleLogin} loading={loading} />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>atau</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Masuk dengan PIN"
            onPress={() => navigation.navigate("PINLogin")}
            variant="outline"
          />

          <View style={styles.registerRow}>
            <Text style={{ color: Colors.gray500, fontSize: FontSizes.sm }}>Belum punya akun? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={{ color: Colors.primary, fontSize: FontSizes.sm, fontWeight: "700" }}>Daftar Sekarang</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.primary, paddingTop: 60, paddingBottom: 40,
    alignItems: "center",
  },
  logoBox: {
    width: 64, height: 64, borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  logoText: { color: Colors.white, fontSize: 24, fontWeight: "900" },
  headerTitle: { color: Colors.white, fontSize: FontSizes.xl, fontWeight: "800" },
  headerSub: { color: "rgba(255,255,255,0.75)", fontSize: FontSizes.sm, marginTop: 2 },
  form: {
    flex: 1, backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    marginTop: -24, padding: Spacing.xl, paddingTop: 32,
  },
  formTitle: { fontSize: FontSizes.xxl, fontWeight: "800", color: Colors.gray900 },
  formSub: { fontSize: FontSizes.sm, color: Colors.gray500, marginTop: 4 },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: Spacing.base },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.gray200 },
  dividerText: { marginHorizontal: 12, color: Colors.gray400, fontSize: FontSizes.sm },
  registerRow: { flexDirection: "row", justifyContent: "center", marginTop: Spacing.xl },
});
