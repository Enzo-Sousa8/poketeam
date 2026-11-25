import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { Button, Icon, PageHeading } from "@/components/UI";
import { colors, fonts } from "@/constants/theme";

export default function Sobre() {
  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  }

  return (
    <Screen>
      <View style={styles.topbar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={goBack} style={styles.back}>
          <Icon name="arrowLeft" size={23} color={colors.navy} />
        </Pressable>
        <Text style={styles.topbarTitle}>Sobre o PokeTeam</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <View style={styles.logoBackground}>
            <Image source={require("../assets/images/logo-red.png")} accessibilityLabel="PokeTeam" resizeMode="contain" style={styles.logo} />
          </View>
          <Text style={styles.wordmark}>PokeTeam<Text style={styles.brandDot}>.</Text></Text>
          <Text style={styles.tagline}>Um lugar para o seu próximo time.</Text>
        </View>
        <PageHeading eyebrow="FEITO PARA MONTAR" title="Sua estratégia começa aqui." subtitle="Crie, organize e consulte seus times de Pokémon em um só lugar." />
        <View style={styles.panel}>
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: "#FFF7DA" }]}><Icon name="teams" size={22} color={colors.navy} /></View>
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Uma coleção que continua</Text>
              <Text style={styles.copy}>Os times salvos ficam na sua conta, mesmo depois de sair ou fechar o aplicativo.</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: "#FFF0EE" }]}><Icon name="star" size={22} color={colors.red} /></View>
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Inspiração para começar</Text>
              <Text style={styles.copy}>O catálogo reúne exemplos curados do protótipo. Use um deles como ponto de partida para sua montagem.</Text>
            </View>
          </View>
        </View>
        <View style={styles.note}>
          <Icon name="info" size={20} color={colors.muted} />
          <Text style={styles.noteText}>Projeto acadêmico desenvolvido com Expo. Pokémon e as ilustrações pertencem aos seus respectivos titulares.</Text>
        </View>
        <Button title="Voltar" variant="secondary" icon="arrowLeft" onPress={goBack} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topbar: { minHeight: 72, paddingHorizontal: 17, flexDirection: "row", alignItems: "center", gap: 9, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.surface },
  back: { minHeight: 44, width: 44, alignItems: "center", justifyContent: "center", borderRadius: 15 },
  topbarTitle: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.navy },
  content: { padding: 22, paddingBottom: 30, gap: 23, backgroundColor: colors.background, flexGrow: 1 },
  brand: { alignItems: "center", paddingTop: 14, paddingBottom: 8 },
  logoBackground: { width: 94, height: 94, borderRadius: 30, backgroundColor: "#FFF0EE", alignItems: "center", justifyContent: "center", marginBottom: 15 },
  logo: { width: 67, height: 67 },
  wordmark: { fontFamily: fonts.bold, fontSize: 28, color: colors.navy },
  brandDot: { color: colors.red },
  tagline: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 3, textAlign: "center" },
  panel: { padding: 19, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: 18 },
  infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  infoIcon: { width: 39, height: 39, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  infoText: { flex: 1, minWidth: 0 },
  infoTitle: { fontFamily: fonts.semibold, fontSize: 13, color: colors.navy, marginBottom: 6 },
  copy: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 19, color: colors.muted },
  divider: { height: 1, backgroundColor: colors.line },
  note: { flexDirection: "row", gap: 10, paddingHorizontal: 2 },
  noteText: { flex: 1, fontFamily: fonts.regular, fontSize: 11, lineHeight: 18, color: colors.muted },
});
