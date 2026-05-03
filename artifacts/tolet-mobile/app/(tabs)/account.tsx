import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const MENU = [
  { icon: "user" as const, title: "My Profile", desc: "Edit name, phone, and preferences" },
  { icon: "bell" as const, title: "Notifications", desc: "Alerts for new listings and messages" },
  { icon: "heart" as const, title: "Saved Homes", desc: "View your bookmarked properties" },
  { icon: "shield" as const, title: "Privacy & Safety", desc: "Manage account security" },
  { icon: "help-circle" as const, title: "Help & Support", desc: "Get help from the tolet.live team" },
  { icon: "log-out" as const, title: "Sign Out", desc: "Log out from this device" },
];

export default function AccountScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isWeb = Platform.OS === "web";
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      const raw = await AsyncStorage.getItem("saved_properties");
      const saved: number[] = raw ? JSON.parse(raw) : [];
      setSavedCount(saved.length);
    };
    load();
  }, []);

  const topPad = isWeb ? 67 : insets.top;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: topPad + 18,
      paddingHorizontal: 16,
      paddingBottom: 18,
      backgroundColor: colors.greenDark,
    },
    headerLabel: {
      fontSize: 11,
      fontWeight: "700" as const,
      color: colors.greenLight,
      fontFamily: "Inter_700Bold",
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 6,
    },
    headerTitle: {
      fontSize: 26,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
      letterSpacing: -0.5,
    },
    headerSub: {
      fontSize: 13,
      color: "rgba(255,255,255,0.72)",
      fontFamily: "Inter_400Regular",
      marginTop: 4,
    },
    profileCard: {
      margin: 16,
      marginTop: -20,
      borderRadius: colors.radius + 4,
      backgroundColor: colors.card,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: {
      fontSize: 22,
      fontWeight: "700" as const,
      color: colors.accentForeground,
      fontFamily: "Inter_700Bold",
    },
    profileInfo: { flex: 1 },
    profileName: {
      fontSize: 17,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    profilePhone: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      marginTop: 2,
    },
    editBtn: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 50,
      backgroundColor: colors.accent,
    },
    editBtnText: {
      fontSize: 12,
      fontWeight: "700" as const,
      color: colors.accentForeground,
      fontFamily: "Inter_700Bold",
    },
    statsRow: {
      flexDirection: "row",
      paddingHorizontal: 16,
      gap: 10,
      marginBottom: 14,
    },
    statBox: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      paddingVertical: 14,
      paddingHorizontal: 10,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    statNum: {
      fontSize: 18,
      fontWeight: "700" as const,
      color: colors.primary,
      fontFamily: "Inter_700Bold",
    },
    statLabel: {
      fontSize: 11,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      marginTop: 2,
      textAlign: "center",
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: "700" as const,
      color: colors.mutedForeground,
      fontFamily: "Inter_700Bold",
      letterSpacing: 0.8,
      textTransform: "uppercase",
      paddingHorizontal: 16,
      marginBottom: 10,
      marginTop: 6,
    },
    menuList: {
      paddingHorizontal: 16,
      gap: 10,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    menuIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    menuTextWrap: { flex: 1 },
    menuTitle: {
      fontSize: 14,
      fontWeight: "600" as const,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    menuDesc: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      marginTop: 2,
    },
    bottomPad: {
      height: isWeb ? 34 : 100,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerLabel}>Account</Text>
          <Text style={styles.headerTitle}>My Account</Text>
          <Text style={styles.headerSub}>Manage your profile, saved homes, and app settings.</Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>T</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>tolet.live User</Text>
            <Text style={styles.profilePhone}>Sign in to sync your preferences</Text>
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={() => router.push("/search")}>
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          {[
            { num: "12", label: "Shortlisted" },
            { num: `${savedCount}`, label: "Saved" },
            { num: "4", label: "Alerts" },
          ].map(({ num, label }) => (
            <View key={label} style={styles.statBox}>
              <Text style={styles.statNum}>{num}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.menuList}>
          {MENU.map((item) => (
            <Pressable key={item.title} style={styles.menuItem} onPress={() => router.push(item.title === "Saved Homes" ? "/saved" : "/search")}>
              <View style={styles.menuIcon}>
                <Feather name={item.icon} size={18} color={colors.accentForeground} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuDesc}>{item.desc}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  );
}
