import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useListProperties } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { SearchBar } from "@/components/SearchBar";
import { SkeletonCard } from "@/components/SkeletonCard";
import { useColors } from "@/hooks/useColors";

const BHK_OPTIONS = ["1 RK", "1 BHK", "2 BHK", "3 BHK", "4+ BHK"];
const TYPE_OPTIONS = ["All", "Apartment", "Villa", "PG", "Plot", "Commercial"];
const SORT_OPTIONS = ["Newest", "Price Low", "Price High"];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ city?: string; forRent?: string }>();
  const isWeb = Platform.OS === "web";

  const [query, setQuery] = useState(params.city ?? "");
  const [cityFilter, setCityFilter] = useState(params.city ?? "");
  const [forRent, setForRent] = useState<boolean | undefined>(
    params.forRent === "true" ? true : params.forRent === "false" ? false : undefined
  );
  const [selectedBhk, setSelectedBhk] = useState<string | undefined>();
  const [selectedType, setSelectedType] = useState<string>("All");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, refetch } = useListProperties({
    city: cityFilter || undefined,
    forRent,
    bhk: selectedBhk,
    type: selectedType !== "All" ? selectedType : undefined,
    page,
    limit: 12,
  });

  const handleSearch = () => {
    setCityFilter(query);
    setPage(1);
  };

  const topPad = isWeb ? 67 : insets.top;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: topPad + 12,
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 10,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    filterBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterBtnActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chips: {
      flexDirection: "row",
      gap: 6,
    },
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 50,
      borderWidth: 1,
    },
    chipText: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
    },
    resultCount: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 4,
    },
    resultText: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    listContent: {
      padding: 16,
      gap: 12,
    },
    empty: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 60,
      gap: 10,
    },
    emptyText: {
      fontSize: 15,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    emptySubText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    filtersPanel: {
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingHorizontal: 16,
      paddingBottom: 14,
    },
    filterSection: {
      marginTop: 12,
    },
    filterLabel: {
      fontSize: 11,
      fontWeight: "700" as const,
      color: colors.mutedForeground,
      fontFamily: "Inter_700Bold",
      letterSpacing: 0.8,
      textTransform: "uppercase",
      marginBottom: 8,
    },
    filterChips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    bhkChip: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 50,
      borderWidth: 1,
    },
    bhkChipText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
    },
    bottomPad: {
      height: isWeb ? 34 : 100,
    },
  });

  const renderHeader = () => (
    <View>
      {data?.total != null && (
        <View style={styles.resultCount}>
          <Text style={styles.resultText}>
            {data.total} properties {cityFilter ? `in ${cityFilter}` : "found"}
          </Text>
        </View>
      )}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Feather name="home" size={40} color={colors.mutedForeground} />
      <Text style={styles.emptyText}>No properties found</Text>
      <Text style={styles.emptySubText}>Try changing your filters</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              onSubmit={handleSearch}
              placeholder="Search city, locality…"
            />
          </View>
          <TouchableOpacity
            style={[styles.filterBtn, showFilters && styles.filterBtnActive]}
            onPress={() => setShowFilters((v) => !v)}
          >
            <Feather
              name="sliders"
              size={18}
              color={showFilters ? "#fff" : colors.foreground}
            />
          </TouchableOpacity>
        </View>

        {/* Rent/Buy Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {[
            { label: "All", val: undefined },
            { label: "Rent", val: true },
            { label: "Buy", val: false },
          ].map(({ label, val }) => {
            const active = forRent === val;
            return (
              <Pressable
                key={label}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.muted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => { setForRent(val); setPage(1); }}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? "#fff" : colors.foreground },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>BHK</Text>
            <View style={styles.filterChips}>
              {BHK_OPTIONS.map((bhk) => {
                const active = selectedBhk === bhk;
                return (
                  <Pressable
                    key={bhk}
                    style={[
                      styles.bhkChip,
                      {
                        backgroundColor: active ? colors.primary : colors.muted,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => { setSelectedBhk(active ? undefined : bhk); setPage(1); }}
                  >
                    <Text
                      style={[
                        styles.bhkChipText,
                        { color: active ? "#fff" : colors.foreground },
                      ]}
                    >
                      {bhk}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Type</Text>
            <View style={styles.filterChips}>
              {TYPE_OPTIONS.map((type) => {
                const active = selectedType === type;
                return (
                  <Pressable
                    key={type}
                    style={[
                      styles.bhkChip,
                      {
                        backgroundColor: active ? colors.primary : colors.muted,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => { setSelectedType(type); setPage(1); }}
                  >
                    <Text
                      style={[
                        styles.bhkChipText,
                        { color: active ? "#fff" : colors.foreground },
                      ]}
                    >
                      {type}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      )}

      <FlatList
        data={isLoading ? (Array.from({ length: 6 }) as undefined[]) : (data?.properties ?? [])}
        keyExtractor={(item, idx) => (item ? String((item as any).id) : `skel-${idx}`)}
        renderItem={({ item }) =>
          isLoading || !item ? (
            <SkeletonCard />
          ) : (
            <PropertyCard
              property={item as any}
              onPress={(id) => router.push(`/property/${id}`)}
            />
          )
        }
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        scrollEnabled={!!(data?.properties?.length ?? 0) > 0}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={<View style={styles.bottomPad} />}
      />
    </View>
  );
}
