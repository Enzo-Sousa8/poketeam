import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrototypeFooter } from "@/components/BottomNavigation";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";

export default function Home() {
  const { scale: s, height } = useDesign();
  const { signOut, startNewTeam } = useAppState();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function leave() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      await signOut();
      router.replace("/");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: "center",
          minHeight: Math.max(650 * s, height - 101 * s),
          paddingBottom: 15 * s,
        }}
      >
        <View style={{ alignItems: "center", marginTop: 35 * s }}>
          <Image
            source={require("../../assets/images/logo-red.png")}
            resizeMode="contain"
            style={{ width: 210 * s, height: 210 * s }}
          />
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: fonts.bold,
              fontSize: 65 * s,
              color: colors.text,
              letterSpacing: -2 * s,
              marginTop: 16 * s,
            }}
          >
            PokeTeam
          </Text>
        </View>

        <View style={{ flex: 1, minHeight: 36 * s }} />

        <Pressable
          onPress={() => router.navigate("/times")}
          style={{
            width: 330 * s,
            height: 92 * s,
            borderRadius: 50 * s,
            borderWidth: 4 * s,
            borderColor: colors.gray,
            backgroundColor: colors.purple,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16 * s,
          }}
        >
          <Image
            source={require("../../assets/images/icon-teams.png")}
            resizeMode="contain"
            style={{ width: 85 * s, height: 64 * s }}
          />
          <Text
            allowFontScaling={false}
            style={{
              flex: 1,
              textAlign: "center",
              fontFamily: fonts.bold,
              fontSize: 36 * s,
              color: colors.coral,
            }}
          >
            Times
          </Text>
        </Pressable>

        <View style={{ height: 48 * s }} />

        <Pressable
          onPress={() => { startNewTeam(); router.navigate("/criar"); }}
          style={{
            width: 330 * s,
            height: 92 * s,
            borderRadius: 50 * s,
            borderWidth: 4 * s,
            borderColor: colors.gray,
            backgroundColor: "#000",
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 22 * s,
          }}
        >
          <Image
            source={require("../../assets/images/icon-pencil.png")}
            resizeMode="contain"
            style={{ width: 63 * s, height: 63 * s }}
          />
          <Text
            allowFontScaling={false}
            style={{
              flex: 1,
              textAlign: "center",
              fontFamily: fonts.bold,
              fontSize: 36 * s,
              color: colors.yellow,
            }}
          >
            Criar
          </Text>
        </Pressable>

        <View style={{ flex: 1, minHeight: 25 * s }} />

        {error && (
          <Text style={{ color: colors.red }}>Algo deu errado.</Text>
        )}

        <Pressable
          disabled={busy}
          onPress={() => void leave()}
          style={{ padding: 10 * s }}
        >
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: fonts.regular,
              fontSize: 34 * s,
              color: colors.red,
              textDecorationLine: "underline",
            }}
          >
            Sair
          </Text>
        </Pressable>
      </ScrollView>
      <PrototypeFooter />
    </Screen>
  );
}
