import { Image, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { colors, fonts } from "@/constants/theme";
import { useAppState } from "@/hooks/useAppState";
import { Button, PageHeading } from "@/components/UI";

export default function NotFound() {
  const { email } = useAppState();
  return <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 28 }}>
    <View style={{ backgroundColor: colors.white, borderRadius: 28, padding: 24, alignItems: "center", gap: 22 }}>
      <Image source={require("../assets/images/error-404.png")} resizeMode="contain" style={{ width: 180, height: 135 }} />
      <Text style={{ fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 3, color: colors.muted }}>ERRO 404</Text>
      <PageHeading title="Fora da rota" subtitle="Não encontramos esta página. Vamos voltar para o seu ponto de partida?" />
      <Button title={email ? "Voltar ao início" : "Ir para o login"} icon="arrowLeft" onPress={() => router.replace(email ? "/home" : "/")} style={{ alignSelf: "stretch" }} />
    </View>
  </ScrollView>;
}
