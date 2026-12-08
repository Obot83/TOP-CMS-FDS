import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { Colors, BorderRadius, Spacing, FontSizes } from "../utils/theme";

// ===== BUTTON =====
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}
export function Button({ title, onPress, variant = "primary", loading, disabled, style, fullWidth = true }: ButtonProps) {
  const styles = StyleSheet.create({
    base: {
      paddingVertical: 14, paddingHorizontal: 24, borderRadius: BorderRadius.md,
      alignItems: "center", justifyContent: "center", flexDirection: "row",
      width: fullWidth ? "100%" : undefined,
      opacity: disabled || loading ? 0.6 : 1,
    },
    primary: { backgroundColor: Colors.primary },
    secondary: { backgroundColor: Colors.gray100 },
    outline: { backgroundColor: "transparent", borderWidth: 1.5, borderColor: Colors.primary },
    ghost: { backgroundColor: "transparent" },
    text_primary: { color: Colors.white, fontWeight: "600", fontSize: FontSizes.base },
    text_secondary: { color: Colors.gray700, fontWeight: "600", fontSize: FontSizes.base },
    text_outline: { color: Colors.primary, fontWeight: "600", fontSize: FontSizes.base },
    text_ghost: { color: Colors.primary, fontWeight: "600", fontSize: FontSizes.base },
  });
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.base, styles[variant] as ViewStyle, style]}
      activeOpacity={0.8}
    >
      {loading && <ActivityIndicator color={variant === "primary" ? Colors.white : Colors.primary} size="small" style={{ marginRight: 8 }} />}
      <Text style={[styles[`text_${variant}` as keyof typeof styles] as TextStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

// ===== INPUT FIELD =====
interface InputFieldProps {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
  error?: string;
  maxLength?: number;
  editable?: boolean;
  rightIcon?: React.ReactNode;
  multiline?: boolean;
  numberOfLines?: number;
}
export function InputField({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, error, maxLength, editable = true, rightIcon, multiline, numberOfLines }: InputFieldProps) {
  const { TextInput } = require("react-native");
  return (
    <View style={{ marginBottom: Spacing.md }}>
      {label && <Text style={{ fontSize: FontSizes.sm, fontWeight: "600", color: Colors.gray700, marginBottom: 6 }}>{label}</Text>}
      <View style={{
        flexDirection: "row", alignItems: "center",
        borderWidth: 1.5, borderColor: error ? Colors.error : Colors.gray200,
        borderRadius: BorderRadius.md, backgroundColor: editable ? Colors.white : Colors.gray50,
        paddingHorizontal: Spacing.md,
      }}>
        <TextInput
          value={value} onChangeText={onChangeText} placeholder={placeholder}
          placeholderTextColor={Colors.gray400} secureTextEntry={secureTextEntry}
          keyboardType={keyboardType} maxLength={maxLength} editable={editable}
          multiline={multiline} numberOfLines={numberOfLines}
          style={{ flex: 1, fontSize: FontSizes.base, color: Colors.gray900, paddingVertical: 13 }}
        />
        {rightIcon}
      </View>
      {error && <Text style={{ color: Colors.error, fontSize: FontSizes.xs, marginTop: 4 }}>{error}</Text>}
    </View>
  );
}

// ===== CARD =====
interface CardProps { children: React.ReactNode; style?: ViewStyle; onPress?: () => void; }
export function Card({ children, style, onPress }: CardProps) {
  const cardStyle: ViewStyle = {
    backgroundColor: Colors.white, borderRadius: BorderRadius.lg,
    padding: Spacing.base, shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06,
    shadowRadius: 8, elevation: 3,
  };
  if (onPress) return (
    <TouchableOpacity onPress={onPress} style={[cardStyle, style]} activeOpacity={0.95}>{children}</TouchableOpacity>
  );
  return <View style={[cardStyle, style]}>{children}</View>;
}

// ===== AMOUNT DISPLAY =====
export function AmountText({ amount, size = "lg", positive }: { amount: number; size?: "sm" | "md" | "lg" | "xl"; positive?: boolean }) {
  const sizes = { sm: FontSizes.sm, md: FontSizes.base, lg: FontSizes.xl, xl: FontSizes.xxxl };
  const formatted = new Intl.NumberFormat("id-ID").format(Math.abs(amount));
  return (
    <Text style={{ fontSize: sizes[size], fontWeight: "700", color: positive === undefined ? Colors.gray900 : positive ? Colors.success : Colors.error }}>
      {positive === false ? "−" : positive ? "+" : ""}Rp {formatted}
    </Text>
  );
}

// ===== SECTION HEADER =====
export function SectionHeader({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md }}>
      <Text style={{ fontSize: FontSizes.md, fontWeight: "700", color: Colors.gray900 }}>{title}</Text>
      {onSeeAll && <TouchableOpacity onPress={onSeeAll}><Text style={{ fontSize: FontSizes.sm, color: Colors.primary, fontWeight: "600" }}>Lihat Semua</Text></TouchableOpacity>}
    </View>
  );
}
