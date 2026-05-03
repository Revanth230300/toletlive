import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetProperty } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_W } = Dimensions.get("window");

export default function PropertyDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isWeb = Platform.OS === "web";
  const [isSaved, setIsSaved] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);

  const { data: property, isLoading, error } = useGetProperty(Number(id));

  useEffect(() => {
    const check = async () => {
      const raw = await AsyncStorage.getItem("saved_properties");
      const saved: number[] = raw ? JSON.parse(raw) : [];
      setIsSaved(saved.includes(Number(id)));
    };
    check();
  }, [id]);

  const handleSave = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const raw = await AsyncStorage.getItem("saved_properties");
    const saved: number[] = raw ? JSON.parse(raw) : [];
    const rawDetails = await AsyncStorage.getItem("saved_property_details");
    const details: any[] = rawDetails ? JSON.parse(rawDetails) : [];

    if (isSaved) {
      const updated = saved.filter((x) => x !== Number(id));
      const updatedDetails = details.filter((d) => d.id !== Number(id));
      await AsyncStorage.setItem("saved_properties", JSON.stringify(updated));
      await AsyncStorage.setItem("saved_property_details", JSON.stringify(updatedDetails));
      setIsSaved(false);
    } else {
      saved.push(Number(id));
      if (property) details.push(property);
      await AsyncStorage.setItem("saved_properties", JSON.stringify(saved));
      await AsyncStorage.setItem("saved_property_details", JSON.stringify(details));
      setIsSaved(true);
    }
  }, [id, isSaved, property]);

  const formatPrice = (price: number, forRent: boolean | null | undefined) => {
    if (forRent) {
      if (price >= 100000) return `₹${(price / 100000).toFixed(1)}L/mo`;
      if (price >= 1000) return `₹${(price / 1000).toFixed(0)}K/mo`;
      return `₹${price}/mo`;
    }
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
    return `₹${price}`;
  };

  const topPad = isWeb ? 67 : insets.top;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },
    header: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: topPad,
      paddingHorizontal: 12,
      paddingBottom: 10,
    },
    headerBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(0,0,0,0.45)",
      alignItems: "center",
      justifyContent: "center",
    },
    headerRight: {
      flexDirection: "row",
      gap: 8,
    },
    imageContainer: {
      width: SCREEN_W,
      height: isWeb ? 280 : 300,
      backgroundColor: colors.muted,
    },
    image: {
      width: SCREEN_W,
      height: isWeb ? 280 : 300,
    },
    imagePlaceholder: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accent,
    },
    imgDots: {
      position: "absolute",
      bottom: 12,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "center",
      gap: 5,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    content: {
      padding: 16,
    },
    priceRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    price: {
      fontSize: 26,
      fontWeight: "700" as const,
      color: colors.primary,
      fontFamily: "Inter_700Bold",
      letterSpacing: -0.5,
    },
    verifiedBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.accent,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 50,
    },
    verifiedText: {
      fontSize: 11,
      fontWeight: "700" as const,
      color: colors.accentForeground,
      fontFamily: "Inter_700Bold",
    },
    title: {
      fontSize: 18,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      lineHeight: 24,
      marginBottom: 6,
    },
    locationRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      marginBottom: 16,
    },
    locationText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 16,
    },
    metaGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginBottom: 16,
    },
    metaItem: {
      flex: 1,
      minWidth: "42%",
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      gap: 4,
    },
    metaLabel: {
      fontSize: 10,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    metaValue: {
      fontSize: 14,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      marginBottom: 10,
    },
    description: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      lineHeight: 22,
    },
    amenitiesWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    amenityChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 50,
      backgroundColor: colors.accent,
    },
    amenityText: {
      fontSize: 12,
      color: colors.accentForeground,
      fontFamily: "Inter_500Medium",
    },
    footer: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      padding: 16,
      paddingBottom: isWeb ? 34 : insets.bottom + 16,
      flexDirection: "row",
      gap: 10,
    },
    contactBtn: {
      flex: 1,
      backgroundColor: colors.primary,
      borderRadius: 50,
      paddingVertical: 14,
      alignItems: "center",
    },
    contactBtnText: {
      fontSize: 15,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    callBtn: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    errorContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
    },
    errorText: {
      fontSize: 15,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    bottomPad: {
      height: isWeb ? 100 : insets.bottom + 90,
    },
  });

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !property) {
    return (
      <View style={[styles.loadingContainer]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
          <Text style={styles.errorText}>Property not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Go back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const images = property.images ?? [];
  const amenities = property.amenities ?? [];

  return (
    <View style={styles.container}>
      {/* Floating Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={18} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerBtn} onPress={handleSave}>
            <Feather
              name={isSaved ? "heart" : "heart"}
              size={18}
              color={isSaved ? "#ff4466" : "#fff"}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={{ position: "relative" }}>
          {images.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                setImgIdx(Math.round(e.nativeEvent.contentOffset.x / SCREEN_W));
              }}
            >
              {images.map((uri, i) => (
                <Image
                  key={i}
                  source={{ uri }}
                  style={styles.image}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <View style={[styles.imageContainer, styles.imagePlaceholder]}>
              <Feather name="home" size={56} color={colors.accentForeground} />
            </View>
          )}

          {images.length > 1 && (
            <View style={styles.imgDots}>
              {images.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    { backgroundColor: i === imgIdx ? "#fff" : "rgba(255,255,255,0.45)" },
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.content}>
          {/* Price + Verified */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {formatPrice(property.price, property.forRent)}
            </Text>
            {property.verified && (
              <View style={styles.verifiedBadge}>
                <Feather name="check-circle" size={12} color={colors.accentForeground} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{property.title}</Text>

          <View style={styles.locationRow}>
            <Feather name="map-pin" size={13} color={colors.mutedForeground} />
            <Text style={styles.locationText}>
              {[property.locality, property.city, property.address]
                .filter(Boolean)
                .join(", ")}
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Meta grid */}
          <View style={styles.metaGrid}>
            {property.bhk && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>BHK</Text>
                <Text style={styles.metaValue}>{property.bhk}</Text>
              </View>
            )}
            {property.area && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Area</Text>
                <Text style={styles.metaValue}>{property.area} sqft</Text>
              </View>
            )}
            {property.propertyType && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Type</Text>
                <Text style={styles.metaValue}>{property.propertyType}</Text>
              </View>
            )}
            {property.pricePerSqft && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Price/sqft</Text>
                <Text style={styles.metaValue}>₹{property.pricePerSqft}</Text>
              </View>
            )}
          </View>

          {/* Description */}
          {property.description && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>About this property</Text>
              <Text style={styles.description}>{property.description}</Text>
            </>
          )}

          {/* Amenities */}
          {amenities.length > 0 && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Amenities</Text>
              <View style={styles.amenitiesWrap}>
                {amenities.map((a: string) => (
                  <View key={a} style={styles.amenityChip}>
                    <Feather name="check" size={11} color={colors.accentForeground} />
                    <Text style={styles.amenityText}>{a}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>

      {/* Footer CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.callBtn}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
        >
          <Feather name="phone" size={20} color={colors.accentForeground} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.contactBtn}
          onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
        >
          <Text style={styles.contactBtnText}>Contact Owner</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
