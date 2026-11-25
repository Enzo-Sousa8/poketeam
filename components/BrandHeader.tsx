import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useNavigation } from "expo-router";
import { Icon } from "@/components/UI";
import { colors, fonts } from "@/constants/theme";
import { useAppState } from "@/hooks/useAppState";

const logos = {
  red: require("../assets/images/logo-red.png"),
  blue: require("../assets/images/logo-blue.png"),
  yellow: require("../assets/images/logo-yellow.png"),
};

export function BrandHeader({ tone = "red", drawer = true }: {
  tone?: keyof typeof logos;
  drawer?: boolean;
}) {
  const navigation = useNavigation();
  const { displayName, email } = useAppState();
  const initial = (displayName || email || "T").trim().charAt(0).toUpperCase();
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={drawer ? "Abrir menu lateral" : "Voltar"}
        onPress={() => drawer
          ? navigation.dispatch({ type: "OPEN_DRAWER" })
          : router.canGoBack() ? router.back() : router.replace("/home")}
        style={({ pressed }) => [styles.menu, pressed && { opacity: 0.6 }]}
      >
        <Icon name={drawer ? "menu" : "arrowLeft"} size={22} color={colors.navy} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Sobre o PokeTeam"
        onPress={() => router.push("/sobre")} style={styles.brand}>
        <Image source={logos[tone]} style={styles.logo} />
        <Text maxFontSizeMultiplier={1.2} style={styles.wordmark}>PokeTeam<Text style={{ color: colors.red }}>.</Text></Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Abrir meu perfil"
        onPress={() => router.push("/perfil")} style={styles.avatar}>
        <Text style={styles.initial}>{initial}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 80, paddingHorizontal: 20, paddingVertical: 14, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.line },
  menu: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  brand: { flex: 1, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  logo: { width: 27, height: 27, resizeMode: "contain" },
  wordmark: { color: colors.navy, fontFamily: fonts.bold, fontSize: 18, letterSpacing: -0.6 },
  avatar: { width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: "#FFF2D1", borderWidth: 1, borderColor: "#F2DEAC" },
  initial: { color: colors.navy, fontFamily: fonts.semibold, fontSize: 17 },
});
