import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { PropertyCard } from "@/components/PropertyCard";

interface SavedProperty {
  id: number;
  title: string;
  price: number;
  bhk?: string | null;
  area?: number | null;
  city?: string | null;
  locality?: string | null;
  images?: string[] | null;
  forRent?: boolean | null;
  verified?: boolean | null;
}

export default function SavedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isWeb = Platform.OS === "web";
  const [savedProps, setSavedProps] = useState<SavedProperty[]>([]);

  const loadSaved = useCallback(async () => {
    const raw = await AsyncStorage.getItem("saved_property_details");
    if (raw) {
      setSavedProps(JSON.parse(raw));
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const removeSaved = useCallback(async (id: number) => {
    const updated = savedProps.filter((p) => p.id !== id);
    setSavedProps(updated);
    await AsyncStorage.setItem("saved_property_details", JSON.stringify(updated));
  }, [savedProps]);

  const topPad = isWeb ? 67 : insets.top;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: topPad + 16,
      paddingHorizontal: 16,
      paddingBottom: 16,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      letterSpacing: -0.5,
    },
    headerSub: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      marginTop: 2,
    },
    listContent: {
      padding: 16,
      gap: 12,
    },
    empty: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 80,
      gap: 12,
    },
    emptyIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    emptyTitle: {
      fontSize: 17,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    emptySubText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
      paddingHorizontal: 32,
    },
    browseBtn: {
      marginTop: 8,
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 11,
      borderRadius: 50,
    },
    browseBtnText: {
      fontSize: 14,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    bottomPad: {
      height: isWeb ? 34 : 100,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved</Text>
        <Text style={styles.headerSub}>
          {savedProps.length} {savedProps.length === 1 ? "property" : "properties"} saved
        </Text>
      </View>

      <FlatList
        data={savedProps}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={(id) => router.push(`/property/${id}`)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Feather name="heart" size={32} color={colors.accentForeground} />
            </View>
            <Text style={styles.emptyTitle}>Nothing saved yet</Text>
            <Text style={styles.emptySubText}>
              Tap the heart on any property to save it here for later.
            </Text>
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={() => router.push("/search")}
            >
              <Text style={styles.browseBtnText}>Browse Properties</Text>
            </TouchableOpacity>
          </View>
        }
        ListFooterComponent={<View style={styles.bottomPad} />}
      />
    </View>
  );
}
