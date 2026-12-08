import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../utils/theme";

// Screens
import SplashScreen from "../screens/auth/SplashScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import PINLoginScreen from "../screens/auth/PINLoginScreen";
import HomeScreen from "../screens/home/HomeScreen";
import TransferScreen from "../screens/transfer/TransferScreen";
import HistoryScreen from "../screens/history/HistoryScreen";
import ProfileScreen from "../screens/profile/ProfileScreen";
import DeviceChangeScreen from "../screens/profile/DeviceChangeScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarStyle: {
          borderTopWidth: 1, borderTopColor: Colors.gray100,
          height: 68, paddingBottom: 10, paddingTop: 8,
          backgroundColor: Colors.white,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, { active: string; inactive: string }> = {
            Home: { active: "home", inactive: "home-outline" },
            History: { active: "receipt", inactive: "receipt-outline" },
            Scan: { active: "scan-circle", inactive: "scan-circle-outline" },
            Profile: { active: "person-circle", inactive: "person-circle-outline" },
          };
          const icon = icons[route.name];
          return <Ionicons name={(focused ? icon?.active : icon?.inactive) as any ?? "apps"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: "Beranda" }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ title: "Transaksi" }} />
      <Tab.Screen name="Scan" component={PlaceholderScreen("QRIS", "scan-outline")} options={{ title: "QRIS" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: "Profil" }} />
    </Tab.Navigator>
  );
}

function PlaceholderScreen(title: string, icon: string) {
  return function() {
    const { View, Text } = require("react-native");
    const { Ionicons: Icons } = require("@expo/vector-icons");
    return (
      <View style={{ flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#FFF" }}>
        <Icons name={icon} size={56} color={Colors.gray300} />
        <Text style={{ fontSize:16, color: Colors.gray500, fontWeight:"600", marginTop:12 }}>{title}</Text>
        <Text style={{ fontSize:13, color: Colors.gray400, marginTop:4 }}>Segera hadir</Text>
      </View>
    );
  };
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="PINLogin" component={PINLoginScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Transfer" component={TransferScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="DeviceChange" component={DeviceChangeScreen} />
        <Stack.Screen name="Notifications" component={PlaceholderScreen("Notifikasi", "notifications-outline")} />
        <Stack.Screen name="PersonalInfo" component={PlaceholderScreen("Informasi Pribadi", "person-outline")} />
        <Stack.Screen name="ChangePassword" component={PlaceholderScreen("Ubah Password", "lock-closed-outline")} />
        <Stack.Screen name="ChangePIN" component={PlaceholderScreen("Ubah PIN", "keypad-outline")} />
        <Stack.Screen name="Biometric" component={PlaceholderScreen("Biometrik", "finger-print-outline")} />
        <Stack.Screen name="FAQ" component={PlaceholderScreen("FAQ", "help-circle-outline")} />
        <Stack.Screen name="Terms" component={PlaceholderScreen("Syarat & Ketentuan", "document-text-outline")} />
        <Stack.Screen name="Privacy" component={PlaceholderScreen("Kebijakan Privasi", "shield-outline")} />
        <Stack.Screen name="About" component={PlaceholderScreen("Tentang Aplikasi", "information-circle-outline")} />
        <Stack.Screen name="Payment" component={PlaceholderScreen("Pembayaran", "card-outline")} />
        <Stack.Screen name="TopUp" component={PlaceholderScreen("Top Up", "phone-portrait-outline")} />
        <Stack.Screen name="Deposit" component={PlaceholderScreen("Deposito", "trending-up-outline")} />
        <Stack.Screen name="Pulsa" component={PlaceholderScreen("Pulsa & Data", "cellular-outline")} />
        <Stack.Screen name="Listrik" component={PlaceholderScreen("PLN / Listrik", "flash-outline")} />
        <Stack.Screen name="PDAM" component={PlaceholderScreen("PDAM", "water-outline")} />
        <Stack.Screen name="BPJS" component={PlaceholderScreen("BPJS", "medkit-outline")} />
        <Stack.Screen name="QRIS" component={PlaceholderScreen("QRIS Scan", "scan-outline")} />
        <Stack.Screen name="LoginHistory" component={PlaceholderScreen("Riwayat Login", "shield-checkmark-outline")} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
