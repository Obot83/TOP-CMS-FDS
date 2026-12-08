import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, StatusBar } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Button, InputField, Card } from "../../components";
import { Colors, FontSizes, Spacing, BorderRadius } from "../../utils/theme";
import { accountApi, transferApi } from "../../services/api";
import { getCurrentGeoPoint } from "../../utils/location";

const TRANSFER_TYPES = [
  { id: "sesama", label: "Sesama Danagung", icon: "home-outline", color: "#C8102E", desc: "Transfer ke rekening Danagung" },
  { id: "llgs", label: "LLGS", icon: "swap-horizontal-outline", color: "#3B82F6", desc: "Layanan Lalu Lintas Giro" },
  { id: "skn", label: "SKN", icon: "paper-plane-outline", color: "#10B981", desc: "Sistem Kliring Nasional" },
  { id: "rtgs", label: "RTGS", icon: "flash-outline", color: "#F59E0B", desc: "Real Time Gross Settlement" },
  { id: "va", label: "Virtual Account", icon: "card-outline", color: "#8B5CF6", desc: "Bayar via Virtual Account" },
];

export default function TransferScreen() {
  const navigation = useNavigation<any>();
  const [step, setStep] = useState<"type" | "detail" | "confirm" | "success">("type");
  const [transferType, setTransferType] = useState<any>(null);
  const [form, setForm] = useState({ accountNo: "", bankCode: "", amount: "", note: "" });
  const [loading, setLoading] = useState(false);
  const [sourceAccountNo, setSourceAccountNo] = useState<string | null>(null);

  useEffect(() => {
    accountApi.getAccounts().then((res: any) => {
      const first = res?.data?.[0];
      if (first?.account_no) setSourceAccountNo(first.account_no);
    }).catch(() => {});
  }, []);

  const handleSelectType = (t: any) => { setTransferType(t); setStep("detail"); };

  const handleContinue = () => {
    if (!form.accountNo || !form.amount) { Alert.alert("Lengkapi Data", "Nomor rekening dan nominal wajib diisi"); return; }
    if (isNaN(Number(form.amount.replace(/\./g, ""))) || Number(form.amount.replace(/\./g, "")) < 10000) {
      Alert.alert("Nominal Invalid", "Nominal minimal Rp 10.000"); return;
    }
    setStep("confirm");
  };

  const handleTransfer = async () => {
    if (!sourceAccountNo) {
      Alert.alert("Gagal", "Rekening sumber tidak ditemukan");
      return;
    }
    setLoading(true);
    try {
      // Lokasi dikirim agar FDS backend bisa mengecek rule B8 (transaksi dari
      // lokasi tak biasa dibanding histori login nasabah).
      const geo = await getCurrentGeoPoint();
      await transferApi.transfer({
        source_account_no: sourceAccountNo,
        dest_account_no: form.accountNo,
        amount: Number(form.amount.replace(/\./g, "")),
        latitude: geo?.latitude,
        longitude: geo?.longitude,
      });
      setStep("success");
    } catch (err: any) {
      Alert.alert("Transfer Ditolak", err?.message ?? "Transaksi tidak dapat diproses saat ini");
    } finally {
      setLoading(false);
    }
  };

  if (step === "success") return (
    <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
      <View style={styles.successIcon}><Ionicons name="checkmark" size={48} color={Colors.white} /></View>
      <Text style={styles.successTitle}>Transfer Berhasil!</Text>
      <Text style={styles.successSub}>Transaksi Anda telah diproses</Text>
      <Button title="Kembali ke Beranda" onPress={() => navigation.navigate("Home")} style={{ marginTop: 32, width: 240 }} />
      <TouchableOpacity onPress={() => { setStep("type"); setForm({ accountNo:"",bankCode:"",amount:"",note:"" }); }} style={{ marginTop: 12 }}>
        <Text style={{ color: Colors.primary, fontSize: FontSizes.sm, fontWeight: "600" }}>Buat Transfer Baru</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step === "type" ? navigation.goBack() : setStep(step === "confirm" ? "detail" : "type")}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transfer</Text>
        <View style={{ width: 24 }} />
      </View>

      {step === "type" && (
        <ScrollView contentContainerStyle={{ padding: Spacing.base }}>
          <Text style={{ fontSize: FontSizes.sm, color: Colors.gray500, marginBottom: Spacing.base }}>Pilih jenis transfer</Text>
          {TRANSFER_TYPES.map(t => (
            <TouchableOpacity key={t.id} onPress={() => handleSelectType(t)} style={styles.typeCard} activeOpacity={0.8}>
              <View style={[styles.typeIcon, { backgroundColor: t.color + "20" }]}>
                <Ionicons name={t.icon as any} size={24} color={t.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "700", fontSize: FontSizes.base, color: Colors.gray900 }}>{t.label}</Text>
                <Text style={{ fontSize: FontSizes.xs, color: Colors.gray500, marginTop: 2 }}>{t.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.gray300} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {step === "detail" && (
        <ScrollView contentContainerStyle={{ padding: Spacing.base }}>
          <View style={styles.selectedType}>
            <View style={[styles.typeIcon, { backgroundColor: transferType.color + "20" }]}>
              <Ionicons name={transferType.icon} size={20} color={transferType.color} />
            </View>
            <Text style={{ fontWeight: "700", color: Colors.gray800, fontSize: FontSizes.sm }}>{transferType.label}</Text>
          </View>
          {(transferType.id === "llgs" || transferType.id === "skn" || transferType.id === "rtgs") && (
            <InputField label="Kode Bank / Nama Bank" value={form.bankCode}
              onChangeText={v => setForm({...form, bankCode: v})} placeholder="Contoh: 014 (BCA)" keyboardType="number-pad" />
          )}
          <InputField
            label={transferType.id === "va" ? "Nomor Virtual Account" : "Nomor Rekening Tujuan"}
            value={form.accountNo} onChangeText={v => setForm({...form, accountNo: v})}
            placeholder="Masukkan nomor rekening" keyboardType="number-pad"
          />
          <InputField label="Nominal Transfer" value={form.amount}
            onChangeText={v => setForm({...form, amount: v})}
            placeholder="Contoh: 500000" keyboardType="number-pad" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: Spacing.md }}>
            {[50000,100000,200000,500000].map(n => (
              <TouchableOpacity key={n} onPress={() => setForm({...form, amount: n.toString()})}
                style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.gray100 }}>
                <Text style={{ fontSize: FontSizes.xs, fontWeight: "600", color: Colors.gray700 }}>
                  {new Intl.NumberFormat("id-ID").format(n)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <InputField label="Berita Transfer (opsional)" value={form.note}
            onChangeText={v => setForm({...form, note: v})} placeholder="Contoh: Pembayaran cicilan" />
          <Button title="Lanjutkan" onPress={handleContinue} style={{ marginTop: Spacing.base }} />
        </ScrollView>
      )}

      {step === "confirm" && (
        <ScrollView contentContainerStyle={{ padding: Spacing.base }}>
          <Card style={{ marginBottom: Spacing.base }}>
            <Text style={{ fontSize: FontSizes.sm, fontWeight: "700", color: Colors.gray500, marginBottom: 16, textTransform: "uppercase", letterSpacing: 0.5 }}>Detail Transfer</Text>
            {[
              { label: "Jenis Transfer", value: transferType.label },
              { label: "Rekening Tujuan", value: form.accountNo },
              { label: "Nominal", value: `Rp ${new Intl.NumberFormat("id-ID").format(Number(form.amount))}` },
              { label: "Biaya Admin", value: transferType.id === "sesama" ? "Gratis" : "Rp 6.500" },
              { label: "Berita", value: form.note || "-" },
            ].map(r => (
              <View key={r.label} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
                <Text style={{ fontSize: FontSizes.sm, color: Colors.gray500 }}>{r.label}</Text>
                <Text style={{ fontSize: FontSizes.sm, fontWeight: "700", color: Colors.gray900, maxWidth: "60%", textAlign: "right" }}>{r.value}</Text>
              </View>
            ))}
          </Card>
          <Text style={{ fontSize: FontSizes.xs, color: Colors.gray400, textAlign: "center", marginBottom: 16 }}>
            Pastikan data sudah benar sebelum konfirmasi
          </Text>
          <Button title="Konfirmasi Transfer" onPress={handleTransfer} loading={loading} />
          <Button title="Batalkan" onPress={() => setStep("detail")} variant="ghost" style={{ marginTop: 8 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray50 },
  header: { backgroundColor: Colors.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: Spacing.base, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: "700" },
  typeCard: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.base, marginBottom: 10, gap: 14, shadowColor:"#000", shadowOffset:{width:0,height:1}, shadowOpacity:0.05, shadowRadius:4, elevation:2 },
  typeIcon: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  selectedType: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: Colors.primaryBg, borderRadius: 12, marginBottom: 20 },
  successIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: Colors.success, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  successTitle: { fontSize: FontSizes.xxl, fontWeight: "900", color: Colors.gray900 },
  successSub: { fontSize: FontSizes.base, color: Colors.gray500, marginTop: 8 },
});
