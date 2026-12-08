import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, StatusBar, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@react-navigation/native-stack";
import { accountApi } from "../../services/api";
import { useAuthStore } from "../../store/authStore";
import { Colors, FontSizes, Spacing, BorderRadius } from "../../utils/theme";

export default function HistoryScreen() {
  const navigation = useNavigation<any>();
  const { customer } = useAuthStore();
  const [mutations, setMutations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  const FILTERS = ["ALL", "CREDIT", "DEBIT"];

  useEffect(() => {
    loadMutations();
  }, []);

  const loadMutations = async () => {
    setLoading(true);
    try {
      const accs: any = await accountApi.getAccounts();
      const accounts = accs?.data ?? [];
      if (accounts.length > 0) {
        const res: any = await accountApi.getMutations(accounts[0].account_no);
        setMutations(res?.data ?? []);
      }
    } catch {}
    setLoading(false);
  };

  const filtered = mutations.filter(m => filter === "ALL" || m.transaction_type === filter);

  const getIcon = (type: string) => type === "CREDIT" ? "arrow-down-circle" : "arrow-up-circle";
  const getColor = (type: string) => type === "CREDIT" ? Colors.success : Colors.error;

  const renderItem = ({ item }: any) => (
    <TouchableOpacity style={styles.txItem} activeOpacity={0.7}>
      <View style={[styles.txIcon, { backgroundColor: getColor(item.transaction_type) + "15" }]}>
        <Ionicons name={getIcon(item.transaction_type) as any} size={22} color={getColor(item.transaction_type)} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.txDesc} numberOfLines={1}>{item.description || item.transaction_type}</Text>
        <Text style={styles.txRef} numberOfLines={1}>{item.ref_no ?? ""}</Text>
        <Text style={styles.txDate}>{new Date(item.transaction_date).toLocaleDateString("id-ID", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}</Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={[styles.txAmount, { color: getColor(item.transaction_type) }]}>
          {item.transaction_type === "CREDIT" ? "+" : "−"}Rp {new Intl.NumberFormat("id-ID").format(Math.abs(item.amount ?? 0))}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Riwayat Transaksi</Text>
        <TouchableOpacity>
          <Ionicons name="download-outline" size={22} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        {FILTERS.map(f => (
          <TouchableOpacity key={f} onPress={() => setFilter(f)}
            style={[styles.filterBtn, filter === f && styles.filterActive]}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === "ALL" ? "Semua" : f === "CREDIT" ? "Masuk" : "Keluar"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id ?? Math.random().toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: Spacing.base }}
          ListEmptyComponent={
            <View style={{ alignItems: "center", paddingTop: 60 }}>
              <Ionicons name="receipt-outline" size={48} color={Colors.gray300} />
              <Text style={{ color: Colors.gray400, fontSize: FontSizes.sm, marginTop: 12 }}>Tidak ada transaksi</Text>
            </View>
          }
          ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: Colors.gray100 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray50 },
  header: { backgroundColor: Colors.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: Spacing.base, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: "700" },
  filters: { flexDirection: "row", backgroundColor: Colors.white, paddingHorizontal: Spacing.base, paddingVertical: 12, gap: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray100 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.gray100 },
  filterActive: { backgroundColor: Colors.primary },
  filterText: { fontSize: FontSizes.sm, fontWeight: "600", color: Colors.gray600 },
  filterTextActive: { color: Colors.white },
  txItem: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.white, padding: Spacing.base, gap: 12, borderRadius: BorderRadius.md, marginBottom: 2 },
  txIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  txDesc: { fontSize: FontSizes.sm, fontWeight: "700", color: Colors.gray900 },
  txRef: { fontSize: FontSizes.xs, color: Colors.gray400, marginTop: 1, fontFamily: "monospace" },
  txDate: { fontSize: FontSizes.xs, color: Colors.gray500, marginTop: 2 },
  txAmount: { fontSize: FontSizes.sm, fontWeight: "800" },
});
