import { PropsWithChildren, useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, StyleSheet } from "react-native";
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
        useNativeDriver: true,
      }).start();
    });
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
  screen: { flex: 1, backgroundColor: "#fff" },
});
