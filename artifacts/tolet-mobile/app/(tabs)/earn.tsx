import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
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
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

const LEADERBOARD = [
  { rank: 1, name: "Ravi K.", city: "Bengaluru", earned: "₹12,420", uploads: 182, badge: "🥇" },
  { rank: 2, name: "Priya S.", city: "Mumbai", earned: "₹9,810", uploads: 144, badge: "🥈" },
  { rank: 3, name: "Anil M.", city: "Hyderabad", earned: "₹8,370", uploads: 121, badge: "🥉" },
  { rank: 4, name: "Sneha R.", city: "Pune", earned: "₹6,930", uploads: 98, badge: "" },
  { rank: 5, name: "Kiran P.", city: "Delhi", earned: "₹5,850", uploads: 84, badge: "" },
];

const STEPS = [
  { icon: "map-pin" as const, title: "Pick a property", desc: "Find a rental or sale property in your area." },
  { icon: "camera" as const, title: "Verify & upload", desc: "Take photos, check details, and upload the listing." },
  { icon: "dollar-sign" as const, title: "Earn ₹9", desc: "Every approved listing credits ₹9 to your wallet." },
];

export default function EarnScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [joined, setJoined] = useState(false);
  const [activeTab, setActiveTab] = useState<"earn" | "leaderboard">("earn");

  const topPad = isWeb ? 67 : insets.top;

  const handleJoin = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setJoined(true);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    hero: {
      paddingTop: topPad + 20,
      paddingHorizontal: 20,
      paddingBottom: 24,
      backgroundColor: colors.greenDark,
    },
    heroTag: {
      fontSize: 11,
      fontWeight: "700" as const,
      color: colors.greenLight,
      fontFamily: "Inter_700Bold",
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 6,
    },
    heroTitle: {
      fontSize: 26,
      fontWeight: "700" as const,
      color: "#ffffff",
      fontFamily: "Inter_700Bold",
      letterSpacing: -0.5,
      lineHeight: 32,
      marginBottom: 8,
    },
    heroSub: {
      fontSize: 13,
      color: "rgba(255,255,255,0.70)",
      fontFamily: "Inter_400Regular",
      lineHeight: 20,
      marginBottom: 20,
    },
    earningRow: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 20,
    },
    earningBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: "rgba(255,255,255,0.12)",
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 50,
    },
    earningText: {
      fontSize: 12,
      fontWeight: "600" as const,
      color: colors.greenLight,
      fontFamily: "Inter_600SemiBold",
    },
    joinBtn: {
      backgroundColor: "#ffffff",
      borderRadius: 50,
      paddingVertical: 13,
      alignItems: "center",
    },
    joinBtnActive: {
      backgroundColor: colors.greenLight,
    },
    joinBtnText: {
      fontSize: 15,
      fontWeight: "700" as const,
      color: colors.greenDark,
      fontFamily: "Inter_700Bold",
    },
    tabBar: {
      flexDirection: "row",
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tabBtn: {
      flex: 1,
      paddingVertical: 13,
      alignItems: "center",
      borderBottomWidth: 2,
    },
    tabBtnText: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
    },
    content: {
      padding: 16,
    },
    stepCard: {
      flexDirection: "row",
      gap: 14,
      backgroundColor: colors.card,
      borderRadius: colors.radius + 4,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    stepIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    stepTitle: {
      fontSize: 14,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      marginBottom: 3,
    },
    stepDesc: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      lineHeight: 18,
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginBottom: 16,
    },
    statBox: {
      flex: 1,
      minWidth: "45%",
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    statNum: {
      fontSize: 20,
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
      fontSize: 16,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      marginBottom: 12,
      marginTop: 4,
    },
    leaderRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 14,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    rank: {
      width: 28,
      fontSize: 13,
      fontWeight: "700" as const,
      color: colors.mutedForeground,
      fontFamily: "Inter_700Bold",
      textAlign: "center",
    },
    avatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: {
      fontSize: 14,
      fontWeight: "700" as const,
      color: colors.accentForeground,
      fontFamily: "Inter_700Bold",
    },
    leaderInfo: {
      flex: 1,
    },
    leaderName: {
      fontSize: 13,
      fontWeight: "600" as const,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    leaderCity: {
      fontSize: 11,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    leaderEarned: {
      fontSize: 14,
      fontWeight: "700" as const,
      color: colors.primary,
      fontFamily: "Inter_700Bold",
    },
    bottomPad: {
      height: isWeb ? 34 : 100,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroTag}>Field Partner Program</Text>
          <Text style={styles.heroTitle}>Earn ₹9 per verified listing</Text>
          <Text style={styles.heroSub}>
            Join 1,200+ partners earning from their neighbourhood. Upload verified property listings and get paid daily.
          </Text>

          <View style={styles.earningRow}>
            {[
              { icon: "upload" as const, text: "₹9/upload" },
              { icon: "users" as const, text: "₹9/referral" },
              { icon: "credit-card" as const, text: "UPI payout" },
            ].map(({ icon, text }) => (
              <View key={text} style={styles.earningBadge}>
                <Feather name={icon} size={12} color={colors.greenLight} />
                <Text style={styles.earningText}>{text}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.joinBtn, joined && styles.joinBtnActive]}
            onPress={handleJoin}
          >
            <Text style={styles.joinBtnText}>
              {joined ? "You're a Field Partner!" : "Join the Program — Free"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Bar */}
        <View style={styles.tabBar}>
          {(["earn", "leaderboard"] as const).map((t) => (
            <Pressable
              key={t}
              style={[
                styles.tabBtn,
                { borderBottomColor: activeTab === t ? colors.primary : "transparent" },
              ]}
              onPress={() => setActiveTab(t)}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  { color: activeTab === t ? colors.primary : colors.mutedForeground },
                ]}
              >
                {t === "earn" ? "How it Works" : "Leaderboard"}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.content}>
          {activeTab === "earn" ? (
            <>
              {/* Stats */}
              <View style={styles.statsGrid}>
                {[
                  { num: "1,200+", label: "Active Partners" },
                  { num: "₹43L+", label: "Paid Out" },
                  { num: "24hrs", label: "Payout Speed" },
                  { num: "₹9", label: "Per Listing" },
                ].map(({ num, label }) => (
                  <View key={label} style={styles.statBox}>
                    <Text style={styles.statNum}>{num}</Text>
                    <Text style={styles.statLabel}>{label}</Text>
                  </View>
                ))}
              </View>

              {/* Steps */}
              <Text style={styles.sectionTitle}>3 simple steps</Text>
              {STEPS.map(({ icon, title, desc }) => (
                <View key={title} style={styles.stepCard}>
                  <View style={styles.stepIcon}>
                    <Feather name={icon} size={18} color={colors.accentForeground} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stepTitle}>{title}</Text>
                    <Text style={styles.stepDesc}>{desc}</Text>
                  </View>
                </View>
              ))}
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>This Month's Top Earners</Text>
              {LEADERBOARD.map(({ rank, name, city, earned, uploads }) => (
                <View key={rank} style={styles.leaderRow}>
                  <Text style={styles.rank}>#{rank}</Text>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{name[0]}</Text>
                  </View>
                  <View style={styles.leaderInfo}>
                    <Text style={styles.leaderName}>{name}</Text>
                    <Text style={styles.leaderCity}>{city} · {uploads} uploads</Text>
                  </View>
                  <Text style={styles.leaderEarned}>{earned}</Text>
                </View>
              ))}
            </>
          )}
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  );
}
