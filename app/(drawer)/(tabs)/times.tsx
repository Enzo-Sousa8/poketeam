import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { Button, Field, Icon, PageHeading } from "@/components/UI";
import { colors, fonts } from "@/constants/theme";
import { pokemonById } from "@/data/pokemon";
import type { Team } from "@/data/teams";
import { useAppState } from "@/hooks/useAppState";

type Category = "all" | "popular" | "antiMeta";
const categories: { id: Category; label: string }[] = [{ id: "all", label: "Todos" }, { id: "popular", label: "Populares" }, { id: "antiMeta", label: "Anti-meta" }];

export default function Times() {
  const { catalogue, catalogueLoading, catalogueError, refreshCatalogue, loadDraft } = useAppState();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const normalized = query.trim().toLocaleLowerCase();
  const matches = (team: Team) => `${team.name} ${team.members.map((id) => pokemonById[id].name).join(" ")}`.toLocaleLowerCase().includes(normalized);
  const popular = category === "antiMeta" ? [] : catalogue.popular.filter(matches);
  const antiMeta = category === "popular" ? [] : catalogue.antiMeta.filter(matches);
  const resultCount = popular.length + antiMeta.length;
  const hasCatalogue = catalogue.popular.length + catalogue.antiMeta.length > 0;

  function useTeam(team: Team) { loadDraft(team); router.navigate("/criar"); }
  function section(title: string, subtitle: string, icon: "star" | "shield", teams: Team[]) {
    if (!teams.length) return null;
    return <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <View style={[styles.categoryIcon, icon === "shield" && { backgroundColor: "#EBF1FF" }]}><Icon name={icon} size={20} color={icon === "star" ? "#A47716" : "#5174B6"} /></View>
        <View style={{ flex: 1 }}><Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text><Text style={styles.sectionCaption}>{subtitle}</Text></View>
        <Text style={styles.count}>{teams.length}</Text>
      </View>
      {teams.map((team) => <TeamCard key={team.id} members={team.members} name={team.name} variant="catalogue" actions={<Button title="Usar este time" icon="arrowRight" variant="secondary" accessibilityLabel={`Usar time ${team.name}`} onPress={() => useTeam(team)} />} />)}
    </View>;
  }

  return <Screen>
    <BrandHeader />
    <ScrollView refreshControl={<RefreshControl refreshing={catalogueLoading} onRefresh={() => void refreshCatalogue()} tintColor={colors.red} />} contentContainerStyle={styles.content}>
      <PageHeading eyebrow="ENCONTRE INSPIRAÇÃO" title="Explorar times" subtitle="Uma boa equipe pode ser o seu ponto de partida." />
      <View style={styles.catalogueNote}><View style={styles.noteIcon}><Icon name="teams" size={24} color="#A47716" /></View><View style={{ flex: 1 }}><Text style={styles.noteTitle}>Escolha. Adapte. Faça seu.</Text><Text style={styles.noteCopy}>Use uma formação do catálogo e personalize antes de salvar.</Text></View></View>
      <Field label="Buscar no catálogo" accessibilityLabel="Buscar no catálogo" placeholder="Nome do time ou Pokémon..." value={query} onChangeText={setQuery} autoCorrect={false} maxLength={100} />
      <View style={styles.filters}>
        {categories.map(({ id, label }) => <Pressable key={id} accessibilityRole="button" accessibilityLabel={`Filtrar por ${label}`} accessibilityState={{ selected: category === id }} onPress={() => setCategory(id)} style={({ pressed }) => [styles.chip, { backgroundColor: category === id ? colors.navy : colors.surface, borderColor: category === id ? colors.navy : colors.line, opacity: pressed ? 0.75 : 1 }]}><Text style={[styles.chipText, { color: category === id ? colors.white : colors.muted }]}>{label}</Text></Pressable>)}
      </View>
      <View style={styles.resultsHeading}><Text style={styles.resultsLabel}>{resultCount} {resultCount === 1 ? "formação para explorar" : "formações para explorar"}</Text><Button title="Atualizar" icon="refresh" variant="ghost" loading={catalogueLoading} onPress={() => void refreshCatalogue()} accessibilityLabel="Atualizar catálogo" /></View>
      <RequestStatus loading={catalogueLoading && !hasCatalogue} error={catalogueError} onRetry={() => void refreshCatalogue()} />
      {!catalogueLoading && !catalogueError && resultCount === 0 && <View style={styles.empty}>
        <Icon name="search" size={30} color={colors.muted} />
        <Text style={styles.emptyTitle}>Nenhuma formação encontrada</Text>
        <Text style={styles.emptyCopy}>Tente outro nome ou explore todas as categorias.</Text>
        <Button title="Limpar filtros" variant="secondary" onPress={() => { setQuery(""); setCategory("all"); }} />
      </View>}
      {section("Times populares", "Ideias para começar sua coleção", "star", popular)}
      {section("Times anti-meta", "Experimente uma formação diferente", "shield", antiMeta)}
      {hasCatalogue && <View style={styles.disclaimer}><Icon name="info" size={15} color={colors.muted} /><Text style={styles.disclaimerText}>Seleções de exemplo para inspirar sua montagem. As categorias não representam um ranking competitivo atualizado.</Text></View>}
    </ScrollView>
  </Screen>;
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 30, gap: 18, backgroundColor: colors.background, flexGrow: 1 },
  catalogueNote: { flexDirection: "row", alignItems: "center", gap: 13, padding: 16, backgroundColor: "#FFF5D7", borderRadius: 18 },
  noteIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: "#FFEDB0", alignItems: "center", justifyContent: "center" },
  noteTitle: { fontFamily: fonts.semibold, color: colors.navy, fontSize: 13, marginBottom: 4 },
  noteCopy: { fontFamily: fonts.regular, color: "#847349", fontSize: 11, lineHeight: 18 },
  filters: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { minHeight: 44, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  chipText: { fontFamily: fonts.semibold, fontSize: 12 },
  resultsHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  resultsLabel: { flex: 1, color: colors.muted, fontFamily: fonts.regular, fontSize: 11 },
  section: { gap: 16, marginTop: 2 },
  sectionHeading: { flexDirection: "row", alignItems: "center", gap: 10 },
  categoryIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: "#FFF2CC", alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontFamily: fonts.semibold, color: colors.navy, fontSize: 17 },
  sectionCaption: { fontFamily: fonts.regular, color: colors.muted, fontSize: 10, marginTop: 3 },
  count: { color: colors.muted, fontFamily: fonts.semibold, fontSize: 12, padding: 9, borderRadius: 9, backgroundColor: colors.surface },
  empty: { padding: 24, gap: 12, alignItems: "center" },
  emptyTitle: { fontFamily: fonts.semibold, color: colors.navy, fontSize: 18, textAlign: "center" },
  emptyCopy: { fontFamily: fonts.regular, color: colors.muted, fontSize: 12, lineHeight: 20, textAlign: "center" },
  disclaimer: { flexDirection: "row", gap: 8, padding: 4, marginTop: 6 },
  disclaimerText: { flex: 1, color: colors.muted, fontFamily: fonts.regular, fontSize: 10, lineHeight: 17 },
});
