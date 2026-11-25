import { useEffect, useRef, useState, type ComponentRef } from "react";
import { AccessibilityInfo, Image, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { Button, Field, Icon, PageHeading } from "@/components/UI";
import { colors, fonts } from "@/constants/theme";
import { pokemonById, type PokemonId } from "@/data/pokemon";
import { errorMessage, useAppState } from "@/hooks/useAppState";
import { api } from "@/services/api";

export default function Criar() {
  const { draft, draftName, draftRevision, setDraftName, editingTeamId, startNewTeam, selectedSlot, selectSlot, replaceSelected, swapMembers, saveDraft, saving } = useAppState();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ id: PokemonId; name: string }[]>([]);
  const [searchLoading, setSearchLoading] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchAttempt, setSearchAttempt] = useState(0);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmNew, setConfirmNew] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setSearchLoading(true);
    setSearchError(null);
    setResults([]);
    const timer = setTimeout(() => {
      api.searchPokemon(query, controller.signal)
        .then(({ pokemon }) => { if (active) setResults(pokemon); })
        .catch((error: unknown) => { if (active) setSearchError(errorMessage(error)); })
        .finally(() => { if (active) setSearchLoading(false); });
    }, 250);
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [query, searchAttempt]);

  useEffect(() => {
    setQuery("");
    setSaveError(null);
    setFeedback(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [draftRevision]);

  async function save() {
    Keyboard.dismiss();
    setSaveError(null);
    try { await saveDraft(); router.navigate("/meus-times"); }
    catch (error) { setSaveError(errorMessage(error)); }
  }

  function choosePokemon(id: PokemonId) {
    replaceSelected(id);
    const message = `${pokemonById[id].name} na posição ${selectedSlot + 1}.`;
    setFeedback(message);
    AccessibilityInfo.announceForAccessibility(message);
  }

  return <Screen>
    <BrandHeader />
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <PageHeading eyebrow="SUA PRÓXIMA EQUIPE" title={editingTeamId ? "Editar time" : "Montar time"} subtitle="Seis parceiros. Uma equipe do seu jeito." />
        <View style={styles.topAction}>
          <Text style={styles.sectionLabel}>{editingTeamId ? "EDITANDO TIME SALVO" : "NOVO TIME"}</Text>
          <Button title="Novo time" icon="plus" variant="ghost" disabled={saving} onPress={() => setConfirmNew(true)} />
        </View>
        <Field label="Nome do time" accessibilityLabel="Nome do time" value={draftName} onChangeText={setDraftName} placeholder="Ex.: Minha equipe favorita" maxLength={60} editable={!saving} />
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Sua formação</Text>
          <Text style={styles.counter}>6 / 6 Pokémon</Text>
        </View>
        <TeamCard members={draft} variant="builder" selectedSlot={selectedSlot} onSelectSlot={selectSlot} onSwap={swapMembers} disabled={saving} />
        <View style={styles.tip}><Icon name="info" size={16} color={colors.muted} /><Text style={styles.tipText}>Toque para selecionar. Segure e arraste para reorganizar.</Text></View>
        <View style={styles.reorderPanel}>
          <View style={{ flex: 1 }}><Text style={styles.sectionLabel}>POSIÇÃO SELECIONADA</Text><Text style={styles.selectedName}>{String(selectedSlot + 1).padStart(2, "0")} · {pokemonById[draft[selectedSlot]].name}</Text></View>
          <View style={styles.reorderButtons}>
            <Button title="Anterior" icon="arrowLeft" variant="secondary" disabled={saving || selectedSlot === 0} accessibilityLabel="Mover Pokémon para a posição anterior" onPress={() => swapMembers(selectedSlot, selectedSlot - 1)} />
            <Button title="Próxima" icon="arrowRight" variant="secondary" disabled={saving || selectedSlot === 5} accessibilityLabel="Mover Pokémon para a próxima posição" onPress={() => swapMembers(selectedSlot, selectedSlot + 1)} />
          </View>
        </View>
        <View style={[styles.sectionHeading, { marginTop: 8 }]}><Text style={styles.sectionTitle}>Escolher Pokémon</Text><Icon name="search" size={18} color={colors.muted} /></View>
        <Text style={styles.description}>Substitua o integrante da posição {selectedSlot + 1}.</Text>
        <Field label="Pesquisar Pokémon" accessibilityLabel="Pesquisar Pokémon" placeholder="Nome do Pokémon..." value={query} onChangeText={(value) => { setQuery(value); setResults([]); setSearchLoading(true); setSearchError(null); }} maxLength={100} autoCapitalize="none" autoCorrect={false} />
        {feedback && <View style={styles.feedback} accessibilityLiveRegion="polite"><Icon name="check" size={16} color={colors.success} /><Text style={styles.feedbackText}>{feedback}</Text></View>}
        <RequestStatus loading={searchLoading} error={searchError} onRetry={() => setSearchAttempt((attempt) => attempt + 1)} />
        {!searchLoading && !searchError && results.length === 0 && <View style={styles.emptySearch}><Icon name="search" size={26} color={colors.muted} /><Text style={styles.selectedName}>Nenhum Pokémon encontrado</Text><Text style={styles.description}>Tente outro nome entre os nove Pokémon disponíveis.</Text></View>}
        <View style={{ gap: 8 }}>
          {results.map(({ id, name }) => <Pressable
            key={id} accessibilityRole="button" accessibilityLabel={`Selecionar ${name} para posição ${selectedSlot + 1}`}
            disabled={saving} accessibilityState={{ disabled: saving }} onPress={() => choosePokemon(id)}
            style={({ pressed }) => [styles.pokemonOption, { opacity: saving ? 0.5 : 1, backgroundColor: pressed ? "#FFF0ED" : colors.surface }]}
          >
            <View style={styles.optionImage}><Image source={pokemonById[id].image} style={{ width: 44, height: 44 }} resizeMode="contain" accessible={false} /></View>
            <View style={{ flex: 1 }}><Text style={styles.optionName}>{name}</Text><Text style={styles.optionCaption}>Adicionar à posição {selectedSlot + 1}</Text></View>
            <View style={styles.addCircle}><Icon name="plus" size={18} color={colors.red} /></View>
          </Pressable>)}
        </View>
      </ScrollView>
      <View style={styles.saveBar}>
        <RequestStatus error={saveError} />
        <Button title={editingTeamId ? "Salvar alterações" : "Salvar time"} accessibilityLabel={editingTeamId ? "Salvar alterações" : "Salvar time"} icon="check" onPress={() => void save()} loading={saving} disabled={!draftName.trim()} />
        <Text style={styles.saveHint}>{editingTeamId ? "As alterações atualizam seu time salvo." : "Seu time ficará disponível em Meus times."}</Text>
      </View>
    </KeyboardAvoidingView>
    <Modal transparent visible={confirmNew} animationType="fade" onRequestClose={() => setConfirmNew(false)}>
      <View style={styles.modalBackdrop}><View style={styles.modalCard} accessibilityViewIsModal>
        <View style={styles.modalIcon}><Icon name="plus" color={colors.red} size={26} /></View>
        <Text accessibilityRole="header" style={styles.modalTitle}>Começar um novo time?</Text>
        <Text style={styles.modalDescription}>A montagem atual será substituída. Seus times já salvos continuam disponíveis em Meus times.</Text>
        <Button title="Começar novo time" icon="plus" onPress={() => { startNewTeam(); setSaveError(null); setFeedback(null); setConfirmNew(false); }} />
        <Button title="Continuar montando" variant="ghost" onPress={() => setConfirmNew(false)} />
      </View></View>
    </Modal>
  </Screen>;
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 28, gap: 14, backgroundColor: colors.background },
  topAction: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  sectionLabel: { fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 1, color: colors.muted },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 8 },
  sectionTitle: { fontFamily: fonts.semibold, fontSize: 17, color: colors.navy },
  counter: { fontFamily: fonts.semibold, fontSize: 11, color: colors.muted },
  description: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, lineHeight: 20 },
  tip: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  tipText: { flex: 1, fontFamily: fonts.regular, fontSize: 11, lineHeight: 18, color: colors.muted },
  reorderPanel: { padding: 14, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: 12 },
  selectedName: { fontFamily: fonts.semibold, fontSize: 13, color: colors.navy, marginTop: 4 },
  reorderButtons: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  feedback: { flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: "#EAF7EF", padding: 12, borderRadius: 12 },
  feedbackText: { flex: 1, color: colors.success, fontFamily: fonts.regular, fontSize: 12 },
  emptySearch: { alignItems: "center", padding: 24, gap: 5 },
  pokemonOption: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderWidth: 1, borderColor: colors.line, borderRadius: 16 },
  optionImage: { width: 52, height: 52, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  optionName: { fontFamily: fonts.semibold, color: colors.navy, fontSize: 14 },
  optionCaption: { fontFamily: fonts.regular, color: colors.muted, fontSize: 10, marginTop: 3 },
  addCircle: { width: 32, height: 32, borderRadius: 10, backgroundColor: "#FFF0ED", alignItems: "center", justifyContent: "center" },
  saveBar: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 10, gap: 7, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line },
  saveHint: { fontFamily: fonts.regular, fontSize: 10, textAlign: "center", color: colors.muted },
  modalBackdrop: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(24,34,53,0.48)" },
  modalCard: { width: "100%", maxWidth: 380, backgroundColor: colors.surface, borderRadius: 24, padding: 24, gap: 12 },
  modalIcon: { width: 52, height: 52, backgroundColor: "#FFF0ED", borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  modalTitle: { fontFamily: fonts.semibold, color: colors.navy, fontSize: 21, lineHeight: 29 },
  modalDescription: { fontFamily: fonts.regular, color: colors.muted, fontSize: 13, lineHeight: 22, marginBottom: 8 },
});
