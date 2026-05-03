import { Feather } from "@expo/vector-icons";
import React, { useCallback } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface Property {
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
  propertyType?: string | null;
}

interface PropertyCardProps {
  property: Property;
  onPress: (id: number) => void;
  compact?: boolean;
}

export function PropertyCard({ property, onPress, compact = false }: PropertyCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.97, { damping: 20, stiffness: 300 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 20, stiffness: 300 });
  }, [scale]);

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

  const imageUrl = property.images?.[0];

  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      borderRadius: colors.radius + 4,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    image: {
      width: "100%",
      height: compact ? 140 : 180,
      backgroundColor: colors.muted,
    },
    imagePlaceholder: {
      width: "100%",
      height: compact ? 140 : 180,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    badge: {
      position: "absolute",
      top: 10,
      left: 10,
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 20,
      backgroundColor: "rgba(0,117,74,0.92)",
    },
    badgeText: {
      fontSize: 10,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    rentTag: {
      position: "absolute",
      top: 10,
      right: 10,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 20,
      backgroundColor: "rgba(0,0,0,0.60)",
    },
    rentTagText: {
      fontSize: 10,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    content: {
      padding: 12,
    },
    price: {
      fontSize: compact ? 16 : 18,
      fontWeight: "700" as const,
      color: colors.primary,
      fontFamily: "Inter_700Bold",
      marginBottom: 2,
    },
    title: {
      fontSize: compact ? 12 : 13,
      color: colors.foreground,
      fontFamily: "Inter_500Medium",
      marginBottom: 6,
      numberOfLines: 1,
    },
    meta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      flexWrap: "wrap",
    },
    metaItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
    },
    metaText: {
      fontSize: 11,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    locationRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      marginTop: 5,
    },
    locationText: {
      fontSize: 11,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
  });

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => onPress(property.id)}
    >
      <Animated.View style={[styles.container, animatedStyle]}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Feather name="home" size={compact ? 28 : 36} color={colors.accentForeground} />
          </View>
        )}

        {property.verified && (
          <View style={styles.badge}>
            <Feather name="check-circle" size={10} color="#fff" />
            <Text style={styles.badgeText}>Verified</Text>
          </View>
        )}

        {property.forRent != null && (
          <View style={styles.rentTag}>
            <Text style={styles.rentTagText}>{property.forRent ? "RENT" : "BUY"}</Text>
          </View>
        )}

        <View style={styles.content}>
          <Text style={styles.price}>
            {formatPrice(property.price, property.forRent)}
          </Text>
          <Text style={styles.title} numberOfLines={1}>
            {property.title}
          </Text>
          <View style={styles.meta}>
            {property.bhk && (
              <View style={styles.metaItem}>
                <Feather name="home" size={11} color={colors.mutedForeground} />
                <Text style={styles.metaText}>{property.bhk}</Text>
              </View>
            )}
            {property.area && (
              <View style={styles.metaItem}>
                <Feather name="maximize-2" size={11} color={colors.mutedForeground} />
                <Text style={styles.metaText}>{property.area} sqft</Text>
              </View>
            )}
          </View>
          {(property.locality || property.city) && (
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={11} color={colors.mutedForeground} />
              <Text style={styles.locationText} numberOfLines={1}>
                {[property.locality, property.city].filter(Boolean).join(", ")}
              </Text>
            </View>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}
