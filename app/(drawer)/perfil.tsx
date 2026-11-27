import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { Button, Icon, PageHeading } from "@/components/UI";
import { colors, fonts } from "@/constants/theme";
import { useAppState } from "@/hooks/useAppState";

export default function Perfil() {
  const { email, teams, teamsLoading, teamsError } = useAppState();
  const initials = email?.charAt(0).toUpperCase();
  return (
    <Screen>
      <BrandHeader />
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <PageHeading eyebrow="SUA CONTA" title="Perfil" subtitle="Sua conta e sua coleção." />

          <View style={styles.identity}>
            <View style={styles.avatar} accessible accessibilityRole="image" accessibilityLabel={"Conta PokeTeam"}>
              <Text style={styles.initials}>{initials || "T"}</Text>
            </View>
            <View style={styles.identityText}>
              <Text style={styles.name}>Minha conta</Text>
              <Text style={styles.caption}>Treinador PokeTeam</Text>
            </View>
          </View>

          <View style={styles.panel}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionIcon}><Icon name="user" size={20} color={colors.navy} /></View>
              <Text style={styles.sectionTitle}>Informações pessoais</Text>
            </View>
            <View style={styles.emailBlock}>
              <Text style={styles.fieldLabel}>Email da conta</Text>
              <Text selectable style={styles.email}>{email}</Text>
              <Text style={styles.hint}>Seu email é usado para entrar na conta.</Text>
            </View>
          </View>

          <View style={styles.collection}>
            <View style={styles.collectionTop}>
              <View style={styles.collectionText}>
                <Text style={styles.collectionLabel}>SUA COLEÇÃO</Text>
                <Text style={styles.collectionTitle}>{teamsLoading ? "Carregando coleção…" : teamsError ? "Seus times" : `${teams.length} ${teams.length === 1 ? "time salvo" : "times salvos"}`}</Text>
              </View>
              <View style={styles.collectionIcon}><Icon name="teams" size={25} color={colors.navy} /></View>
            </View>
            <Text style={styles.collectionCopy}>Seus times ficam ligados à sua conta para você continuar de onde parou.</Text>
            <Button title="Ver meus times" variant="secondary" icon="arrowRight" onPress={() => router.navigate("/meus-times")} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  content: { padding: 22, paddingBottom: 32, gap: 22 },
  identity: { flexDirection: "row", alignItems: "center", gap: 15 },
  avatar: { width: 68, height: 68, borderRadius: 23, backgroundColor: colors.yellow, alignItems: "center", justifyContent: "center" },
  initials: { fontFamily: fonts.bold, fontSize: 23, color: colors.navy },
  identityText: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.bold, fontSize: 20, color: colors.navy },
  caption: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 3 },
  panel: { padding: 20, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, gap: 13 },
  sectionHeading: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 5 },
  sectionIcon: { width: 35, height: 35, borderRadius: 11, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  sectionTitle: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.navy },
  hint: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 17, color: colors.muted },
  emailBlock: { paddingTop: 13, paddingBottom: 6, borderTopWidth: 1, borderTopColor: colors.line, gap: 5 },
  fieldLabel: { fontFamily: fonts.semibold, fontSize: 12, color: colors.navy },
  email: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  success: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 5 },
  successText: { flex: 1, fontFamily: fonts.semibold, fontSize: 12, color: colors.success },
  collection: { padding: 20, borderRadius: 22, backgroundColor: "#FFF7DA", gap: 14 },
  collectionTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  collectionText: { flex: 1, minWidth: 0 },
  collectionLabel: { fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 1.4, color: colors.muted },
  collectionTitle: { fontFamily: fonts.bold, fontSize: 21, color: colors.navy, marginTop: 3 },
  collectionIcon: { width: 47, height: 47, borderRadius: 16, backgroundColor: colors.yellow, alignItems: "center", justifyContent: "center" },
  collectionCopy: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 19, color: colors.muted },
});
