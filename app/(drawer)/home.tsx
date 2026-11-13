import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useNavigation } from "expo-router";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";
import { Screen } from "@/components/Screen";

export default function Home() {
  const { scale: s, height } = useDesign();
  const navigation = useNavigation();
  const { signOut } = useAppState();
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{
          minHeight: Math.max(height, 896 * s),
          alignItems: "center",
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir menu lateral"
          onPress={() => navigation.dispatch({ type: "OPEN_DRAWER" })}
          style={{ marginTop: 53 * s }}
        >
          <Image
            source={require("../../assets/images/logo-red.png")}
            style={{ width: 210 * s, height: 210 * s }}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sobre o PokeTeam"
          onPress={() => router.push("/sobre")}
        >
          <Text
            maxFontSizeMultiplier={1.15}
            style={[
              styles.brand,
              { fontSize: 68.39 * s, lineHeight: 103 * s, marginTop: 19 * s },
            ]}
          >
            PokeTeam
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Times"
          onPress={() => router.push("/times")}
          style={({ pressed }) => [
            styles.action,
            {
              width: 330 * s,
              height: 94 * s,
              borderRadius: 50 * s,
              borderWidth: 4 * s,
              backgroundColor: colors.purple,
              marginTop: 73 * s,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Image
            source={require("../../assets/images/icon-teams.png")}
            style={{ width: 87 * s, height: 61 * s, marginLeft: 16 * s }}
            resizeMode="contain"
          />
          <Text
            style={[
              styles.actionLabel,
              { fontSize: 36.42 * s, color: colors.coral, marginLeft: 49 * s },
            ]}
          >
            Times
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Criar"
          onPress={() => router.push("/criar")}
          style={({ pressed }) => [
            styles.action,
            {
              width: 330 * s,
              height: 94 * s,
              borderRadius: 50 * s,
              borderWidth: 4 * s,
              backgroundColor: colors.black,
              marginTop: 59 * s,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Image
            source={require("../../assets/images/icon-pencil.png")}
            style={{ width: 62 * s, height: 65 * s, marginLeft: 31 * s }}
            resizeMode="contain"
          />
          <Text
            style={[
              styles.actionLabel,
              { fontSize: 36.42 * s, color: colors.yellow, marginLeft: 69 * s },
            ]}
          >
            Criar
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sair"
          onPress={() => {
            signOut();
            router.replace("/");
          }}
          style={{ marginTop: 79 * s, minHeight: 48 }}
        >
          <Text style={[styles.exit, { fontSize: 36.42 * s }]}>Sair</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  brand: {
    fontFamily: fonts.bold,
    color: colors.text,
    includeFontPadding: false,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: colors.border,
  },
  actionLabel: { fontFamily: fonts.bold, includeFontPadding: false },
  exit: {
    fontFamily: fonts.regular,
    color: colors.red,
    textDecorationLine: "underline",
  },
});
