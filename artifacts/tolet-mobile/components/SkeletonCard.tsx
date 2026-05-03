import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

function SkeletonBox({ width, height, style }: { width?: number | string; height: number; style?: object }) {
  const colors = useColors();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.4, { duration: 900 }), -1, true);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: width ?? "100%",
          height,
          backgroundColor: colors.muted,
          borderRadius: 8,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function SkeletonCard({ compact = false }: { compact?: boolean }) {
  const colors = useColors();
  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
    },
    content: {
      padding: 12,
      gap: 8,
    },
  });

  return (
    <View style={styles.container}>
      <SkeletonBox height={compact ? 140 : 180} />
      <View style={styles.content}>
        <SkeletonBox height={18} width="50%" />
        <SkeletonBox height={13} width="80%" />
        <SkeletonBox height={11} width="60%" />
      </View>
    </View>
  );
}
