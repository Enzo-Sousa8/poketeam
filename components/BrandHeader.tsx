import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useNavigation } from "expo-router";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";

const logos = {
  red: require("../assets/images/logo-red.png"),
  blue: require("../assets/images/logo-blue.png"),
  yellow: require("../assets/images/logo-yellow.png"),
};

export function BrandHeader({
  tone = "red",
  drawer = true,
}: {
  tone?: keyof typeof logos;
  drawer?: boolean;
}) {
  const { scale: s } = useDesign();
  const navigation = useNavigation();
  return (
    <View style={[styles.header, { height: 124.7 * s }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={drawer ? "Abrir menu lateral" : "Voltar ao início"}
        onPress={() =>
          drawer
            ? navigation.dispatch({ type: "OPEN_DRAWER" })
            : router.replace("/home")
        }
        style={[
          styles.logoButton,
          { left: 39 * s, top: 31 * s, width: 81 * s, height: 81 * s },
        ]}
      >
        <Image source={logos[tone]} style={styles.image} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sobre o PokeTeam"
        onPress={() => router.push("/sobre")}
        style={{ position: "absolute", left: 142 * s, top: 37 * s }}
      >
        <Text
          maxFontSizeMultiplier={1.25}
          style={[styles.title, { fontSize: 44.57 * s, lineHeight: 68 * s }]}
        >
          PokeTeam
        </Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  header: { backgroundColor: colors.white, flexShrink: 0 },
  logoButton: { position: "absolute" },
  image: { width: "100%", height: "100%", resizeMode: "contain" },
  title: {
    fontFamily: fonts.bold,
    color: colors.text,
    includeFontPadding: false,
  },
});
