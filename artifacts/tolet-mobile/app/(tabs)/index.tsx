import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useListCities,
  useListProperties,
  useListTrendingProjects,
} from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { SearchBar } from "@/components/SearchBar";
import { SkeletonCard } from "@/components/SkeletonCard";
import { useColors } from "@/hooks/useColors";

const POPULAR_CITIES = ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Chennai", "Pune", "Noida"];
const TABS = ["Buy", "Rent", "PG"] as const;
type Tab = typeof TABS[number];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("Buy");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const isWeb = Platform.OS === "web";

  const { data: properties, isLoading: loadingProps, refetch: refetchProps } = useListProperties({
    limit: 8,
    forRent: activeTab !== "Buy",
    type: activeTab === "PG" ? "PG" : undefined,
  });

  const { data: cities } = useListCities();

  const { data: trending } = useListTrendingProjects();

  const displayCities = cities && cities.length > 0
    ? cities.slice(0, 7).map((c) => c.name)
    : POPULAR_CITIES;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetchProps();
    setRefreshing(false);
  }, [refetchProps]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/search?city=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/search");
    }
  };

  const handlePropertyPress = useCallback(async (id: number) => {
    router.push(`/property/${id}`);
  }, [router]);

  const handleSave = useCallback(async (id: number) => {
    const raw = await AsyncStorage.getItem("saved_properties");
    const saved: number[] = raw ? JSON.parse(raw) : [];
    const idx = saved.indexOf(id);
    if (idx >= 0) saved.splice(idx, 1);
    else saved.push(id);
    await AsyncStorage.setItem("saved_properties", JSON.stringify(saved));
  }, []);

  const topPad = isWeb ? 67 : insets.top;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: topPad + 16,
      paddingHorizontal: 16,
      paddingBottom: 14,
      backgroundColor: colors.greenDark,
    },
    headerTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 14,
    },
    logoText: {
      fontSize: 20,
      fontWeight: "700" as const,
      color: "#ffffff",
      fontFamily: "Inter_700Bold",
      letterSpacing: -0.5,
    },
    logoAccent: {
      color: "#d4e9e2",
    },
    greeting: {
      fontSize: 13,
      color: "rgba(255,255,255,0.65)",
      fontFamily: "Inter_400Regular",
    },
    notifBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.12)",
      alignItems: "center",
      justifyContent: "center",
    },
    tabs: {
      flexDirection: "row",
      gap: 6,
      marginBottom: 14,
    },
    tab: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: 50,
      borderWidth: 1,
    },
    tabText: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
    },
    section: {
      paddingTop: 20,
      paddingBottom: 4,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    sectionLabel: {
      fontSize: 11,
      fontWeight: "700" as const,
      color: colors.primary,
      fontFamily: "Inter_700Bold",
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      letterSpacing: -0.3,
      marginTop: 1,
    },
    seeAll: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },
    seeAllText: {
      fontSize: 13,
      color: colors.primary,
      fontFamily: "Inter_600SemiBold",
    },
    cityScroll: {
      paddingLeft: 16,
      paddingBottom: 4,
    },
    cityChip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 50,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: 8,
    },
    cityChipText: {
      fontSize: 13,
      color: colors.foreground,
      fontFamily: "Inter_500Medium",
    },
    propsGrid: {
      paddingHorizontal: 16,
      gap: 12,
    },
    statsRow: {
      flexDirection: "row",
      paddingHorizontal: 16,
      gap: 10,
      marginTop: 20,
      marginBottom: 4,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      gap: 4,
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
      textAlign: "center",
    },
    earnBanner: {
      margin: 16,
      borderRadius: colors.radius + 4,
      overflow: "hidden",
      padding: 18,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    earnLeft: {
      flex: 1,
    },
    earnTitle: {
      fontSize: 16,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
      marginBottom: 4,
    },
    earnSub: {
      fontSize: 12,
      color: "rgba(255,255,255,0.75)",
      fontFamily: "Inter_400Regular",
    },
    earnBtn: {
      backgroundColor: "#fff",
      borderRadius: 50,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    earnBtnText: {
      fontSize: 12,
      fontWeight: "700" as const,
      color: colors.greenDark,
      fontFamily: "Inter_700Bold",
    },
    bottomPad: {
      height: isWeb ? 34 : 100,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        stickyHeaderIndices={[0]}
      >
        {/* Sticky Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.logoText}>
                tolet<Text style={styles.logoAccent}>.live</Text>
              </Text>
              <Text style={styles.greeting}>Find verified homes</Text>
            </View>
            <TouchableOpacity
              style={styles.notifBtn}
              onPress={() => router.push("/search")}
            >
              <Feather name="bell" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmit={handleSearch}
            placeholder="Search city, locality…"
          />

          {/* Buy / Rent / PG */}
          <View style={[styles.tabs, { marginTop: 12 }]}>
            {TABS.map((t) => (
              <Pressable
                key={t}
                style={[
                  styles.tab,
                  {
                    backgroundColor:
                      activeTab === t ? "#fff" : "rgba(255,255,255,0.12)",
                    borderColor:
                      activeTab === t ? "#fff" : "rgba(255,255,255,0.20)",
                  },
                ]}
                onPress={() => setActiveTab(t)}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: activeTab === t ? colors.greenDark : "#fff" },
                  ]}
                >
                  {t}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          {[
            { num: "2M+", label: "Listings" },
            { num: "500K+", label: "Happy Families" },
            { num: "50+", label: "Cities" },
          ].map(({ num, label }) => (
            <View key={label} style={styles.statCard}>
              <Text style={styles.statNum}>{num}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Popular Cities */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionLabel}>Explore by location</Text>
              <Text style={styles.sectionTitle}>Top Cities</Text>
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cityScroll}
          >
            {displayCities.map((city) => (
              <TouchableOpacity
                key={city}
                style={styles.cityChip}
                onPress={() => router.push(`/search?city=${encodeURIComponent(city)}`)}
              >
                <Text style={styles.cityChipText}>{city}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Properties */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionLabel}>
                {activeTab === "Buy" ? "For sale" : activeTab === "Rent" ? "For rent" : "PG / Hostels"}
              </Text>
              <Text style={styles.sectionTitle}>Featured Properties</Text>
            </View>
            <TouchableOpacity
              style={styles.seeAll}
              onPress={() => router.push("/search")}
            >
              <Text style={styles.seeAllText}>See all</Text>
              <Feather name="chevron-right" size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.propsGrid}>
            {loadingProps
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : properties?.properties?.map((p) => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    onPress={handlePropertyPress}
                  />
                ))}
          </View>
        </View>

        {/* Earn Banner */}
        <Pressable
          onPress={() => router.push("/(tabs)/earn")}
        >
          <View
            style={[
              styles.earnBanner,
              { backgroundColor: colors.greenDark },
            ]}
          >
            <View style={styles.earnLeft}>
              <Text style={styles.earnTitle}>Earn ₹9 per listing</Text>
              <Text style={styles.earnSub}>Join 1,200+ field partners</Text>
            </View>
            <View style={styles.earnBtn}>
              <Text style={styles.earnBtnText}>Join Now</Text>
            </View>
          </View>
        </Pressable>

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  );
}
