import { Image, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { Screen } from "@/components/Screen";

// Required by the academic brief; the PDF does not supply an About layout.
export default function Sobre() {
  const { scale: s } = useDesign();
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 32 * s,
          paddingVertical: 40 * s,
        }}
      >
        <Image
          source={require("../assets/images/logo-red.png")}
          style={{ width: 120 * s, height: 120 * s, alignSelf: "center" }}
        />
        <Text
          style={[
            styles.title,
            { fontSize: 44 * s, textAlign: "center", marginTop: 15 * s },
          ]}
        >
          PokeTeam
        </Text>
        <Text
          accessibilityRole="header"
          style={[styles.title, { fontSize: 34 * s, marginTop: 48 * s }]}
        >
          Sobre
        </Text>
        <Text style={[styles.copy, { fontSize: 19 * s, marginTop: 18 * s }]}>
          Crie, organize e consulte seus times de Pokémon.
        </Text>
        <Text style={[styles.copy, { fontSize: 17 * s, marginTop: 20 * s }]}>
          Projeto acadêmico com cadastro e acesso por email e senha. Seus times
          salvos ficam associados à sua conta e continuam disponíveis depois de
          sair ou fechar o aplicativo. O catálogo reúne exemplos do protótipo.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/home")
          }
          style={[
            styles.back,
            {
              marginTop: 40 * s,
              paddingVertical: 12 * s,
              borderRadius: 30 * s,
            },
          ]}
        >
          <Text
            style={{
              fontFamily: fonts.regular,
              fontSize: 24 * s,
              color: colors.dark,
            }}
          >
            Voltar
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: { fontFamily: fonts.bold, color: colors.text },
  copy: { fontFamily: fonts.regular, color: colors.text },
  back: {
    backgroundColor: colors.coral,
    alignItems: "center",
    borderWidth: 4,
    borderColor: colors.border,
  },
});
