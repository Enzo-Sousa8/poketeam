import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { BottomTabBarProps } from "expo-router/js-tabs";
import { router } from "expo-router";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";

export function BottomNavigation({ state }: BottomTabBarProps) {
  const { scale: s } = useDesign();
  return (
    <View style={[styles.bar, { height: 101 * s }]}>
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Times montados"
        accessibilityState={{
          selected: state.routes[state.index]?.name === "meus-times",
        }}
        onPress={() => router.navigate("/meus-times")}
        style={[
          styles.pill,
          {
            left: 7 * s,
            width: 145 * s,
            top: 30 * s,
            height: 41 * s,
            borderRadius: 24 * s,
          },
        ]}
      >
        <Text
          maxFontSizeMultiplier={1.2}
          style={[styles.label, { fontSize: 16 * s }]}
        >
          Times montados
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Página inicial"
        onPress={() => router.replace("/home")}
        style={{
          position: "absolute",
          left: 162 * s,
          top: 7 * s,
          width: 90 * s,
          height: 87 * s,
        }}
      >
        <Image
          source={require("../assets/images/tab-pokeball.png")}
          style={styles.image}
        />
      </Pressable>
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Montar times"
        accessibilityState={{
          selected: state.routes[state.index]?.name === "criar",
        }}
        onPress={() => router.navigate("/criar")}
        style={[
          styles.pill,
          {
            right: 7 * s,
            width: 145 * s,
            top: 30 * s,
            height: 41 * s,
            borderRadius: 24 * s,
          },
        ]}
      >
        <Text
          maxFontSizeMultiplier={1.2}
          style={[styles.label, { fontSize: 16 * s }]}
        >
          Montar times
        </Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  bar: { backgroundColor: colors.dark, flexShrink: 0 },
  pill: {
    position: "absolute",
    backgroundColor: colors.red,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  label: {
    fontFamily: fonts.tab,
    color: colors.white,
    includeFontPadding: false,
  },
  image: { width: "100%", height: "100%", resizeMode: "contain" },
});
