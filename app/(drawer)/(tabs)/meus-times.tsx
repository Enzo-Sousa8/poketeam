import { useRef, useState } from "react";
import { ActivityIndicator, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { Button, Field, Icon, PageHeading } from "@/components/UI";
import { colors, fonts } from "@/constants/theme";
import { pokemonById } from "@/data/pokemon";
import type { Team } from "@/data/teams";
import { errorMessage, useAppState } from "@/hooks/useAppState";

export default function MeusTimes() {
  const { email, teams, removeTeam, removingIds, teamsLoading, teamsError, refreshTeams, startNewTeam, editTeam, duplicateTeam } = useAppState();
  const [query, setQuery] = useState("");
  const [operationError, setOperationError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Team | null>(null);
  const [duplicatingIds, setDuplicatingIds] = useState<string[]>([]);
  const duplicating = useRef(new Set<string>());
  const normalized = query.trim().toLocaleLowerCase();
  const filtered = teams.filter((team) => `${team.name} ${team.members.map((id) => pokemonById[id].name).join(" ")}`.toLocaleLowerCase().includes(normalized));
  const deleting = Boolean(deleteTarget && removingIds.includes(deleteTarget.id));

  function create() { startNewTeam(); router.navigate("/criar"); }
  async function duplicate(team: Team) {
    if (duplicating.current.has(team.id)) return;
    duplicating.current.add(team.id);
    setDuplicatingIds([...duplicating.current]);
    setOperationError(null);
    setSuccess(null);
    try { await duplicateTeam(team); setSuccess(`Uma cópia de “${team.name}” foi salva.`); }
    catch (error) { setOperationError(errorMessage(error)); }
    finally { duplicating.current.delete(team.id); setDuplicatingIds([...duplicating.current]); }
  }
  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setOperationError(null);
    setSuccess(null);
    try {
      await removeTeam(deleteTarget.id);
      setSuccess(`“${deleteTarget.name}” foi excluído.`);
      setDeleteTarget(null);
    } catch (error) { setOperationError(errorMessage(error)); }
  }

  return <Screen>
    <BrandHeader />
    <ScrollView
      refreshControl={<RefreshControl refreshing={teamsLoading} onRefresh={() => void refreshTeams()} tintColor={colors.red} />}
      contentContainerStyle={styles.content}
    >
      <PageHeading eyebrow="SUA COLEÇÃO" title="Meus times" subtitle="Suas ideias, prontas para a próxima partida." />
      <View style={styles.accountCard}>
        <View style={styles.avatar}><Icon name="user" size={20} color={colors.red} /></View>
        <View style={{ flex: 1, minWidth: 0 }}><Text style={styles.accountLabel}>CONTA CONECTADA</Text><Text numberOfLines={1} style={styles.email}>{email}</Text></View>
        <View style={styles.countBadge}><Text style={styles.countNumber}>{teams.length}</Text><Text style={styles.countCaption}>{teams.length === 1 ? "time" : "times"}</Text></View>
      </View>
      <View style={styles.toolbar}>
        <Button title="Novo time" icon="plus" onPress={create} style={{ flex: 1 }} />
        <Button title="Atualizar" icon="refresh" variant="secondary" onPress={() => void refreshTeams()} loading={teamsLoading} accessibilityLabel="Atualizar meus times" />
      </View>
      {teams.length > 0 && <Field label="Buscar nos meus times" accessibilityLabel="Buscar nos meus times" placeholder="Nome do time ou Pokémon..." value={query} onChangeText={setQuery} autoCorrect={false} maxLength={100} />}
      <RequestStatus loading={teamsLoading && teams.length === 0} error={teamsError} onRetry={() => void refreshTeams()} />
      {!deleteTarget && <RequestStatus error={operationError} />}
      {success && <View style={styles.success} accessibilityLiveRegion="polite"><Icon name="check" size={16} color={colors.success} /><Text style={styles.successText}>{success}</Text></View>}
      {!teamsLoading && !teamsError && teams.length === 0 && <View style={styles.empty}>
        <View style={styles.emptyArt}><Icon name="teams" size={36} color={colors.red} /></View>
        <Text accessibilityRole="header" style={styles.emptyTitle}>Seu primeiro time começa aqui</Text>
        <Text style={styles.emptyCopy}>Escolha seus seis Pokémon favoritos e guarde sua formação para acessar quando quiser.</Text>
        <Button title="Montar primeiro time" icon="plus" onPress={create} />
      </View>}
      {teams.length > 0 && <View style={styles.listHeading}><Text style={styles.listLabel}>{normalized ? "RESULTADOS DA BUSCA" : "SEUS TIMES SALVOS"}</Text><Text style={styles.listCount}>{filtered.length} {filtered.length === 1 ? "time" : "times"}</Text></View>}
      {teams.length > 0 && filtered.length === 0 && <View style={styles.empty}>
        <Icon name="search" size={30} color={colors.muted} />
        <Text style={styles.emptyTitle}>Nenhum time encontrado</Text>
        <Text style={styles.emptyCopy}>Tente outro nome de time ou Pokémon.</Text>
        <Button title="Limpar busca" variant="secondary" onPress={() => setQuery("")} />
      </View>}
      {filtered.map((team, index) => {
        const busy = removingIds.includes(team.id) || duplicatingIds.includes(team.id);
        return <TeamCard key={team.id} members={team.members} name={team.name} eyebrow={`TIME ${String(index + 1).padStart(2, "0")}`} variant="saved" actions={
          <View style={styles.cardActions}>
            <Button title="Editar time" icon="edit" variant="secondary" accessibilityLabel={`Editar time ${team.name}`} disabled={busy} onPress={() => { editTeam(team); router.navigate("/criar"); }} style={{ flex: 1 }} />
            <Pressable accessibilityRole="button" accessibilityLabel={`Duplicar time ${team.name}`} accessibilityState={{ disabled: busy, busy: duplicatingIds.includes(team.id) }} disabled={busy} onPress={() => void duplicate(team)} style={({ pressed }) => [styles.iconButton, { opacity: busy ? 0.5 : pressed ? 0.7 : 1 }]}>
              {duplicatingIds.includes(team.id) ? <ActivityIndicator size="small" color={colors.muted} /> : <Icon name="copy" size={19} color={colors.navy} />}
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Excluir time ${team.name}`} accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => { setOperationError(null); setDeleteTarget(team); }} style={({ pressed }) => [styles.iconButton, { backgroundColor: "#FFF0ED", opacity: busy ? 0.5 : pressed ? 0.7 : 1 }]}><Icon name="trash" size={19} color={colors.red} /></Pressable>
          </View>
        } />;
      })}
    </ScrollView>
    <Modal transparent animationType="fade" visible={Boolean(deleteTarget)} onRequestClose={() => { if (!deleting) setDeleteTarget(null); }}>
      <View style={styles.modalBackdrop}><View style={styles.modalCard} accessibilityViewIsModal>
        <View style={styles.modalIcon}><Icon name="trash" size={26} color={colors.red} /></View>
        <Text accessibilityRole="header" style={styles.modalTitle}>Excluir este time?</Text>
        <Text style={styles.modalCopy}>“{deleteTarget?.name}” será removido da sua coleção. Essa ação não pode ser desfeita.</Text>
        <RequestStatus error={operationError} />
        <Button title="Excluir time" variant="danger" icon="trash" onPress={() => void confirmDelete()} loading={deleting} accessibilityLabel="Confirmar exclusão do time" />
        <Button title="Cancelar" variant="ghost" disabled={deleting} onPress={() => setDeleteTarget(null)} />
      </View></View>
    </Modal>
  </Screen>;
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 30, gap: 18, backgroundColor: colors.background, flexGrow: 1 },
  accountCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 14 },
  avatar: { width: 42, height: 42, borderRadius: 13, backgroundColor: "#FFF0ED", alignItems: "center", justifyContent: "center" },
  accountLabel: { fontFamily: fonts.semibold, fontSize: 8, letterSpacing: 0.8, color: colors.muted, marginBottom: 4 },
  email: { fontFamily: fonts.semibold, fontSize: 11, color: colors.navy },
  countBadge: { alignItems: "center", paddingLeft: 12, borderLeftWidth: 1, borderLeftColor: colors.line },
  countNumber: { fontFamily: fonts.bold, color: colors.navy, fontSize: 20, lineHeight: 26 },
  countCaption: { fontFamily: fonts.regular, color: colors.muted, fontSize: 9 },
  toolbar: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  success: { padding: 12, gap: 8, flexDirection: "row", alignItems: "center", backgroundColor: "#EAF7EF", borderRadius: 12 },
  successText: { flex: 1, fontFamily: fonts.regular, fontSize: 12, color: colors.success },
  listHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 2 },
  listLabel: { fontFamily: fonts.semibold, color: colors.muted, fontSize: 10, letterSpacing: 1 },
  listCount: { fontFamily: fonts.regular, color: colors.muted, fontSize: 11 },
  cardActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconButton: { width: 44, height: 46, borderRadius: 12, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  empty: { paddingVertical: 36, paddingHorizontal: 12, alignItems: "center", gap: 14 },
  emptyArt: { width: 86, height: 86, borderRadius: 27, backgroundColor: "#FFF0ED", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  emptyTitle: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 29, color: colors.navy, textAlign: "center" },
  emptyCopy: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 22, color: colors.muted, textAlign: "center", marginBottom: 6 },
  modalBackdrop: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(24,34,53,0.48)" },
  modalCard: { width: "100%", maxWidth: 380, padding: 24, gap: 12, backgroundColor: colors.surface, borderRadius: 24 },
  modalIcon: { width: 52, height: 52, backgroundColor: "#FFF0ED", borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  modalTitle: { fontFamily: fonts.semibold, color: colors.navy, fontSize: 22 },
  modalCopy: { fontFamily: fonts.regular, color: colors.muted, fontSize: 13, lineHeight: 22, marginBottom: 4 },
});
