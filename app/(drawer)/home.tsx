import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { RequestStatus } from "@/components/RequestStatus";
import { Screen } from "@/components/Screen";
import { Button, Icon, PageHeading } from "@/components/UI";
import { colors, fonts } from "@/constants/theme";
import { pokemonById } from "@/data/pokemon";
import { useAppState } from "@/hooks/useAppState";

export default function Home() {
  const { email, teams, teamsLoading, teamsError, refreshTeams, startNewTeam, editTeam } = useAppState();
  function create() { startNewTeam(); router.push("/criar"); }
  const firstName = email?.split("@")[0] || "Treinador";
  return (
    <Screen>
      <BrandHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <PageHeading eyebrow="BEM-VINDO AO SEU ESPAÇO" title={`Olá, ${firstName}!`} subtitle="Qual vai ser a sua próxima estratégia?" />
        <View style={styles.hero}>
          <View style={styles.heroCircle} />
          <Image source={require("../../assets/images/logo-yellow.png")} style={styles.heroLogo} />
          <View style={styles.badge}><View style={styles.badgeDot} /><Text style={styles.badgeText}>UM NOVO TIME, UMA NOVA IDEIA</Text></View>
          <Text style={styles.heroTitle}>Sua próxima{"\n"}vitória começa aqui.</Text>
          <Text style={styles.heroCopy}>Escolha até seis Pokémon e faça{"\n"}a estratégia ser sua.</Text>
          <Button title="Montar novo time" icon="plus" variant="secondary" onPress={create} style={{ alignSelf: "flex-start", marginTop: 22 }} />
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <View style={[styles.statIcon, { backgroundColor: "#FDECEB" }]}><Icon name="shield" size={20} color={colors.red} /></View>
            <Text style={styles.statValue}>{teams.length.toString().padStart(2, "0")}</Text>
            <Text style={styles.statLabel}>{teams.length === 1 ? "time na coleção" : "times na coleção"}</Text>
          </View>
          <View style={styles.stat}>
            <View style={[styles.statIcon, { backgroundColor: "#FFF5D7" }]}><Icon name="teams" size={20} color={colors.navy} /></View>
            <Text style={styles.statValue}>06</Text>
            <Text style={styles.statLabel}>posições para criar</Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Seus times recentes</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Ver todos os meus times"
            onPress={() => router.navigate("/meus-times")} style={styles.seeAll}>
            <Text style={styles.seeAllLabel}>Ver todos</Text><Icon name="arrowRight" size={16} color={colors.red} />
          </Pressable>
        </View>
        <RequestStatus loading={teamsLoading} error={teamsError} onRetry={() => void refreshTeams()} />
        {!teamsLoading && !teamsError && teams.length === 0 && <View style={styles.empty}>
          <View style={styles.emptyIcon}><Icon name="plus" size={25} color={colors.muted} /></View>
          <Text style={styles.emptyTitle}>Uma coleção cheia de possibilidades</Text>
          <Text style={styles.emptyCopy}>Seu primeiro time está a poucos toques de distância.</Text>
          <Button title="Criar meu primeiro time" variant="ghost" icon="arrowRight" onPress={create} />
        </View>}
        <View style={{ gap: 12 }}>
          {teams.slice(0, 2).map((team, index) => <Pressable key={team.id} accessibilityRole="button"
            accessibilityLabel={`Editar time ${index + 1}`} onPress={() => { editTeam(team); router.push("/criar"); }}
            style={({ pressed }) => [styles.recent, pressed && { opacity: 0.75 }]}>
            <View style={styles.recentTop}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={styles.recentTitle}>Time {index + 1}</Text>
                <Text style={styles.recentCaption}>{team.members.length} Pokémon · Seu time</Text>
              </View>
              <View style={styles.editIcon}><Icon name="edit" size={17} color={colors.muted} /></View>
            </View>
            <View style={styles.sprites}>
              {team.members.map((id, index) => <View key={`${id}-${index}`} style={styles.spriteTile}>
                <Image accessibilityLabel={pokemonById[id].name} source={pokemonById[id].image} style={styles.sprite} />
              </View>)}
            </View>
          </Pressable>)}
        </View>

        <Pressable accessibilityRole="button" accessibilityLabel="Explorar catálogo de times"
          onPress={() => router.navigate("/times")} style={({ pressed }) => [styles.explore, pressed && { opacity: 0.75 }]}>
          <View style={styles.exploreIcon}><Icon name="star" size={22} color={colors.navy} /></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.exploreTitle}>Precisando de inspiração?</Text>
            <Text style={styles.exploreCopy}>Explore o catálogo de times.</Text>
          </View>
          <Icon name="chevronRight" size={20} color={colors.navy} />
        </Pressable>
        <Text style={styles.footer}>Cada time é um novo começo.</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 22, paddingTop: 27, paddingBottom: 25, backgroundColor: colors.background, flexGrow: 1 },
  hero: { backgroundColor: colors.navy, borderRadius: 24, padding: 23, overflow: "hidden", marginBottom: 18 },
  heroCircle: { position: "absolute", right: -55, top: -32, width: 190, height: 190, borderRadius: 95, borderWidth: 1, borderColor: "#34415B" },
  heroLogo: { position: "absolute", right: -10, top: 48, width: 116, height: 116, opacity: 0.1, resizeMode: "contain", transform: [{ rotate: "-15deg" }] },
  badge: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 17 },
  badgeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.yellow },
  badgeText: { fontFamily: fonts.semibold, fontSize: 8, color: colors.yellow, letterSpacing: 1.1, flexShrink: 1 },
  heroTitle: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 33, color: colors.white, letterSpacing: -0.6 },
  heroCopy: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 19, color: "#B2BDD0", marginTop: 10 },
  stats: { flexDirection: "row", gap: 13, marginBottom: 25 },
  stat: { flex: 1, borderWidth: 1, borderColor: colors.line, borderRadius: 19, backgroundColor: colors.surface, padding: 16 },
  statIcon: { width: 35, height: 35, borderRadius: 11, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  statValue: { fontFamily: fonts.bold, fontSize: 27, color: colors.navy, lineHeight: 36 },
  statLabel: { fontFamily: fonts.regular, fontSize: 10, color: colors.muted, marginTop: 2 },
  sectionHeading: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  sectionTitle: { fontFamily: fonts.semibold, fontSize: 16, color: colors.navy, flex: 1 },
  seeAll: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 5 },
  seeAllLabel: { fontFamily: fonts.semibold, fontSize: 10, color: colors.red },
  empty: { backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderStyle: "dashed", borderColor: "#D7DFEB", alignItems: "center", padding: 22, gap: 8 },
  emptyIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  emptyTitle: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 20, color: colors.navy, textAlign: "center" },
  emptyCopy: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 18, color: colors.muted, textAlign: "center" },
  recent: { borderWidth: 1, borderColor: colors.line, borderRadius: 20, padding: 16, backgroundColor: colors.surface },
  recentTop: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  recentTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.navy },
  recentCaption: { fontFamily: fonts.regular, fontSize: 9, color: colors.muted, marginTop: 3 },
  editIcon: { width: 33, height: 33, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  sprites: { flexDirection: "row", gap: 5 },
  spriteTile: { flex: 1, minWidth: 0, aspectRatio: 1, borderRadius: 10, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  sprite: { width: "86%", height: "86%", resizeMode: "contain" },
  explore: { marginTop: 22, padding: 17, borderRadius: 20, backgroundColor: "#FFF5D8", flexDirection: "row", alignItems: "center", gap: 12 },
  exploreIcon: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: colors.yellow },
  exploreTitle: { fontFamily: fonts.semibold, fontSize: 12, color: colors.navy },
  exploreCopy: { fontFamily: fonts.regular, fontSize: 10, color: colors.muted, marginTop: 3 },
  footer: { textAlign: "center", color: colors.muted, fontFamily: fonts.regular, fontSize: 10, marginTop: 25 },
});
