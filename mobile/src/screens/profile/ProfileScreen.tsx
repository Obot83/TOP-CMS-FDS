import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, StatusBar } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/authStore";
import { Colors, FontSizes, Spacing, BorderRadius } from "../../utils/theme";

const MENU_ITEMS = [
  { group: "Akun", items: [
    { icon: "person-outline", label: "Informasi Pribadi", route: "PersonalInfo" },
    { icon: "lock-closed-outline", label: "Ubah Password", route: "ChangePassword" },
    { icon: "keypad-outline", label: "Ubah PIN", route: "ChangePIN" },
    { icon: "finger-print-outline", label: "Biometrik", route: "Biometric" },
  ]},
  { group: "Perangkat", items: [
    { icon: "phone-portrait-outline", label: "Pindah Perangkat", route: "DeviceChange" },
    { icon: "shield-checkmark-outline", label: "Riwayat Login", route: "LoginHistory" },
  ]},
  { group: "Bantuan", items: [
    { icon: "help-circle-outline", label: "FAQ & Bantuan", route: "FAQ" },
    { icon: "document-text-outline", label: "Syarat & Ketentuan", route: "Terms" },
    { icon: "shield-outline", label: "Kebijakan Privasi", route: "Privacy" },
    { icon: "information-circle-outline", label: "Tentang Aplikasi", route: "About" },
  ]},
];

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { customer, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert("Konfirmasi Keluar", "Apakah Anda yakin ingin keluar?", [
      { text: "Batal", style: "cancel" },
      { text: "Keluar", style: "destructive", onPress: async () => { await logout(); navigation.replace("Login"); } },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.header}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{customer?.name?.[0] ?? "N"}</Text></View>
        <View>
          <Text style={styles.name}>{customer?.name ?? "Nasabah"}</Text>
          <Text style={styles.phone}>{customer?.phone_number}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: Spacing.base }}>
        {MENU_ITEMS.map(group => (
          <View key={group.group} style={{ marginBottom: Spacing.base }}>
            <Text style={styles.groupLabel}>{group.group}</Text>
            <View style={styles.menuCard}>
              {group.items.map((item, idx) => (
                <TouchableOpacity key={item.route}
                  onPress={() => navigation.navigate(item.route as any)}
                  style={[styles.menuItem, idx < group.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: Colors.gray100 }]}>
                  <View style={styles.menuIcon}>
                    <Ionicons name={item.icon as any} size={20} color={Colors.primary} />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.gray300} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Versi 1.0.0 • BPR Danagung</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: Colors.primary, paddingTop: 50, paddingBottom: 24, paddingHorizontal: Spacing.base, flexDirection: "row", alignItems: "center", gap: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  avatarText: { color: Colors.white, fontSize: 24, fontWeight: "800" },
  name: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: "800" },
  phone: { color: "rgba(255,255,255,0.75)", fontSize: FontSizes.sm, marginTop: 2 },
  groupLabel: { fontSize: FontSizes.xs, fontWeight: "700", color: Colors.gray500, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  menuCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, overflow: "hidden", shadowColor:"#000", shadowOffset:{width:0,height:1}, shadowOpacity:0.05, shadowRadius:4, elevation:2 },
  menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: Spacing.base, gap: 14 },
  menuIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primaryBg, alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, fontSize: FontSizes.base, color: Colors.gray800, fontWeight: "500" },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 16, backgroundColor: Colors.white, borderRadius: BorderRadius.lg, borderWidth: 1.5, borderColor: Colors.error + "30", marginBottom: Spacing.base },
  logoutText: { color: Colors.error, fontSize: FontSizes.base, fontWeight: "700" },
  version: { textAlign: "center", color: Colors.gray400, fontSize: FontSizes.xs, marginBottom: Spacing.xl },
});
