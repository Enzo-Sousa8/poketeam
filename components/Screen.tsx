import { PropsWithChildren, useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, Platform, StyleSheet } from "react-native";
import { colors } from "@/constants/theme";
import { useIsFocused } from "expo-router";

export function Screen({ children }: PropsWithChildren) {
  const focused = useIsFocused();
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let disposed = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (disposed) return;
      Animated.timing(opacity, {
        toValue: 1,
        duration: reduced ? 0 : 180,
        useNativeDriver: Platform.OS !== "web",
      }).start();
    }).catch(() => { if (!disposed) opacity.setValue(1); });
    return () => {
      disposed = true;
      opacity.stopAnimation();
    };
  }, [opacity]);
  return (
    <Animated.View
      style={[styles.screen, { opacity }]}
      pointerEvents={focused ? "auto" : "none"}
      accessibilityElementsHidden={!focused}
      importantForAccessibility={focused ? "auto" : "no-hide-descendants"}
      aria-hidden={!focused}
    >
      {children}
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});
