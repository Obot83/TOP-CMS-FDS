import React, { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, Dimensions, Image, StatusBar,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/authStore";
import { accountApi, cmsApi } from "../../services/api";
import { Card, AmountText, SectionHeader } from "../../components";
import { Colors, FontSizes, Spacing, BorderRadius } from "../../utils/theme";

const { width } = Dimensions.get("window");

const QUICK_MENUS = [
  { id: "transfer", icon: "swap-horizontal", label: "Transfer", route: "Transfer", color: "#3B82F6" },
  { id: "payment", icon: "scan", label: "QRIS", route: "QRIS", color: "#10B981" },
  { id: "topup", icon: "phone-portrait", label: "Top Up", route: "TopUp", color: "#8B5CF6" },
  { id: "pulsa", icon: "cellular", label: "Pulsa", route: "Pulsa", color: "#F59E0B" },
  { id: "listrik", icon: "flash", label: "Listrik", route: "Listrik", color: "#EF4444" },
  { id: "pdam", icon: "water", label: "PDAM", route: "PDAM", color: "#06B6D4" },
  { id: "bpjs", icon: "medkit", label: "BPJS", route: "BPJS", color: "#84CC16" },
  { id: "deposit", icon: "trending-up", label: "Deposito", route: "Deposit", color: "#C8102E" },
];

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { customer, logout } = useAuthStore();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [balance, setBalance] = useState<any>(null);
  const [banners, setBanners] = useState<any[]>([]);
  const [mutations, setMutations] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [activeAccount, setActiveAccount] = useState(0);
  const [serverMenus, setServerMenus] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const [accs, bannersRes, menusRes]: any = await Promise.allSettled([
        accountApi.getAccounts(),
        cmsApi.getBanners(),
        cmsApi.getMenus(),
      ]);
      if (accs.status === "fulfilled") setAccounts(accs.value?.data ?? []);
      if (bannersRes.status === "fulfilled") setBanners(bannersRes.value?.data ?? []);
      if (menusRes.status === "fulfilled") setServerMenus(menusRes.value?.data ?? []);
    } catch {}
  };

  const loadBalance = async (accountNo: string) => {
    try {
      const res: any = await accountApi.getBalance(accountNo);
      setBalance(res?.data);
    } catch {}
  };

  const loadMutations = async (accountNo: string) => {
    try {
      const res: any = await accountApi.getMutations(accountNo);
      setMutations((res?.data ?? []).slice(0, 5));
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (accounts.length > 0 && accounts[activeAccount]?.account_no) {
      loadBalance(accounts[activeAccount].account_no);
      loadMutations(accounts[activeAccount].account_no);
    }
  }, [accounts, activeAccount]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    if (accounts[activeAccount]?.account_no) {
      await Promise.all([
        loadBalance(accounts[activeAccount].account_no),
        loadMutations(accounts[activeAccount].account_no),
      ]);
    }
    setRefreshing(false);
  };

  const displayMenus = serverMenus.length > 0 ? serverMenus.map((m: any) => ({
    id: m.code, icon: m.icon_name, label: m.title, route: m.route.replace("/", ""),
    color: Colors.primary, badge: m.badge_text,
  })) : QUICK_MENUS;

  const formatCurrency = (v: any) => {
    if (v == null) return "••••••";
    return new Intl.NumberFormat("id-ID").format(Number(v));
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>Selamat Datang,</Text>
          <Text style={styles.name} numberOfLines={1}>{customer?.name ?? customer?.phone_number ?? "Nasabah"}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate("Notifications")}>
            <Ionicons name="notifications-outline" size={22} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate("Profile")}>
            <Ionicons name="person-circle-outline" size={22} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Account Card */}
        <View style={styles.cardWrapper}>
          <View style={styles.accountCard}>
            <View style={styles.accountTop}>
              <View>
                <Text style={styles.accountLabel}>{accounts[activeAccount]?.product_name ?? "Tabungan Danagung"}</Text>
                <Text style={styles.accountNo}>{accounts[activeAccount]?.account_no ?? "••• ••• ••••"}</Text>
              </View>
              <TouchableOpacity onPress={() => setBalanceVisible(!balanceVisible)}>
                <Ionicons name={balanceVisible ? "eye-outline" : "eye-off-outline"} size={22} color="rgba(255,255,255,0.8)" />
              </TouchableOpacity>
            </View>
            <View style={styles.balanceRow}>
              <View>
                <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: FontSizes.xs, marginBottom: 4 }}>Saldo Tersedia</Text>
                {balanceVisible
                  ? <Text style={styles.balanceAmount}>Rp {formatCurrency(balance?.available_balance ?? balance?.balance)}</Text>
                  : <Text style={styles.balanceAmount}>Rp ••••••••</Text>
                }
              </View>
            </View>
            {accounts.length > 1 && (
              <View style={{ flexDirection: "row", gap: 6, marginTop: 12 }}>
                {accounts.map((_, i) => (
                  <TouchableOpacity key={i} onPress={() => setActiveAccount(i)}
                    style={{ width: i === activeAccount ? 20 : 8, height: 8, borderRadius: 4,
                      backgroundColor: i === activeAccount ? Colors.white : "rgba(255,255,255,0.4)" }} />
                ))}
              </View>
            )}
          </View>
          <View style={styles.cardActions}>
            {[
              { icon: "arrow-up-circle-outline", label: "Transfer", route: "Transfer" },
              { icon: "scan-outline", label: "Bayar", route: "Payment" },
              { icon: "arrow-down-circle-outline", label: "Riwayat", route: "History" },
              { icon: "grid-outline", label: "Lainnya", route: "More" },
            ].map(a => (
              <TouchableOpacity key={a.label} onPress={() => navigation.navigate(a.route)} style={styles.cardAction}>
                <Ionicons name={a.icon as any} size={22} color={Colors.primary} />
                <Text style={styles.cardActionLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Banners */}
        {banners.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.base }}
            contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: 12 }}>
            {banners.map((b: any) => (
              <TouchableOpacity key={b.id} style={styles.banner} onPress={() => {}}>
                <Image source={{ uri: b.image_url }} style={styles.bannerImage} />
                <View style={styles.bannerOverlay}>
                  <Text style={styles.bannerTitle} numberOfLines={2}>{b.title}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Quick Menu */}
        <View style={{ paddingHorizontal: Spacing.base, marginBottom: Spacing.base }}>
          <SectionHeader title="Layanan" />
          <View style={styles.menuGrid}>
            {displayMenus.slice(0, 8).map((m: any) => (
              <TouchableOpacity key={m.id} onPress={() => navigation.navigate(m.route || "Home")} style={styles.menuItem}>
                <View style={[styles.menuIcon, { backgroundColor: `${m.color}20` }]}>
                  <Ionicons name={(m.icon || "apps") as any} size={22} color={m.color} />
                  {m.badge && (
                    <View style={styles.menuBadge}><Text style={styles.menuBadgeText}>{m.badge}</Text></View>
                  )}
                </View>
                <Text style={styles.menuLabel} numberOfLines={1}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={{ paddingHorizontal: Spacing.base, marginBottom: Spacing.xl }}>
          <SectionHeader title="Transaksi Terakhir" onSeeAll={() => navigation.navigate("History")} />
          {mutations.length === 0 ? (
            <Card style={{ alignItems: "center", paddingVertical: 32 }}>
              <Ionicons name="receipt-outline" size={40} color={Colors.gray300} />
              <Text style={{ color: Colors.gray400, fontSize: FontSizes.sm, marginTop: 8 }}>Belum ada transaksi</Text>
            </Card>
          ) : (
            mutations.map((tx: any, idx) => (
              <View key={idx} style={styles.txItem}>
                <View style={[styles.txIcon, { backgroundColor: tx.transaction_type === "CREDIT" ? "#DCFCE7" : "#FEE2E2" }]}>
                  <Ionicons
                    name={tx.transaction_type === "CREDIT" ? "arrow-down" : "arrow-up"}
                    size={18}
                    color={tx.transaction_type === "CREDIT" ? Colors.success : Colors.error}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txDesc} numberOfLines={1}>{tx.description || tx.transaction_type}</Text>
                  <Text style={styles.txDate}>{new Date(tx.transaction_date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}</Text>
                </View>
                <AmountText amount={Number(tx.amount ?? 0)} positive={tx.transaction_type === "CREDIT"} size="sm" />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { backgroundColor: Colors.primary, paddingTop: 50, paddingBottom: 20, paddingHorizontal: Spacing.base, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  greeting: { color: "rgba(255,255,255,0.75)", fontSize: FontSizes.sm },
  name: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: "800", maxWidth: width * 0.55 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  cardWrapper: { margin: Spacing.base, backgroundColor: Colors.white, borderRadius: 20, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5 },
  accountCard: { backgroundColor: Colors.primary, padding: Spacing.lg, paddingBottom: 20 },
  accountTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  accountLabel: { color: "rgba(255,255,255,0.8)", fontSize: FontSizes.xs, fontWeight: "600" },
  accountNo: { color: Colors.white, fontSize: FontSizes.base, fontWeight: "700", letterSpacing: 1, marginTop: 2 },
  balanceRow: { flexDirection: "row", justifyContent: "space-between" },
  balanceAmount: { color: Colors.white, fontSize: FontSizes.xxl, fontWeight: "900" },
  cardActions: { flexDirection: "row", justifyContent: "space-around", padding: 16, backgroundColor: Colors.white },
  cardAction: { alignItems: "center", gap: 4 },
  cardActionLabel: { fontSize: FontSizes.xs, color: Colors.gray600, fontWeight: "600" },
  banner: { width: width * 0.75, height: 120, borderRadius: BorderRadius.lg, overflow: "hidden" },
  bannerImage: { width: "100%", height: "100%", backgroundColor: Colors.gray200 },
  bannerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.3)", justifyContent: "flex-end", padding: 10 },
  bannerTitle: { color: Colors.white, fontSize: FontSizes.sm, fontWeight: "700" },
  menuGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  menuItem: { width: (width - Spacing.base * 2 - 28) / 4, alignItems: "center", gap: 6 },
  menuIcon: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  menuLabel: { fontSize: 11, color: Colors.gray700, fontWeight: "600", textAlign: "center" },
  menuBadge: { position: "absolute", top: -4, right: -4, backgroundColor: Colors.error, paddingHorizontal: 4, paddingVertical: 1, borderRadius: 6 },
  menuBadgeText: { color: Colors.white, fontSize: 9, fontWeight: "800" },
  txItem: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.gray100, gap: 12 },
  txIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  txDesc: { fontSize: FontSizes.sm, fontWeight: "600", color: Colors.gray800 },
  txDate: { fontSize: FontSizes.xs, color: Colors.gray400, marginTop: 2 },
});
