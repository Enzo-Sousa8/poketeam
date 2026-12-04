import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/services/firebase";
import { cadastrarUsuario, entrarUsuario, sairUsuario, traduzirErroAuth } from "@/services/auth";
import { createTeam, deleteTeam, listFeaturedTeams, listTeams, updateTeam, type Catalogue } from "@/services/teams";
import {
  compactDraft,
  emptyDraft,
  replaceMember,
  swapTeamMembers,
  toDraft,
  insertDraftPokemon,
  nextDraftSlot,
  type Slot,
  type Team,
} from "@/data/teams";
import type { PokemonId } from "@/data/pokemon";

export function errorMessage(error: unknown): string {
  const code = (error as { code?: string } | null)?.code;
  if (code?.startsWith("auth/")) return traduzirErroAuth(error);
  if (code === "permission-denied") return "Acesso negado. Confira as regras do Firebase.";
  if (code === "unavailable" || code === "deadline-exceeded") return "Verifique sua conexão e tente novamente.";
  return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
}

function useProviderState() {
  const [user, setUser] = useState<User | null>(null);

  const [initializing, setInitializing] = useState(true);
  const [initializationError, setInitializationError] = useState<string | null>(null);

  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [teamsError, setTeamsError] = useState<string | null>(null);

  const [catalogue, setCatalogue] = useState<Catalogue>({ popular: [], antiMeta: [] });
  const [catalogueLoading, setCatalogueLoading] = useState(false);
  const [catalogueError, setCatalogueError] = useState<string | null>(null);

  const [draft, setDraft] = useState<Slot[]>(emptyDraft);
  const draftRef = useRef<Slot[]>(emptyDraft());
  const [selectedSlot, setSelectedSlot] = useState(0);
  const editLimitRef = useRef(6);
  const preferredSlot = useRef<number | null>(null);
  const [editingSize, setEditingSize] = useState(0);
  const [draftRevision, setDraftRevision] = useState(0);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const removingRef = useRef(new Set<string>());
  const [removingIds, setRemovingIds] = useState<string[]>([]);

  const changeDraft = useCallback((next: Slot[]) => {
    draftRef.current = next;
    setDraft(next);
  }, []);

  const resetDraft = useCallback(() => {
    editLimitRef.current = 6;
    preferredSlot.current = null;
    setEditingSize(0);
    changeDraft(emptyDraft());
    setSelectedSlot(0);
    setEditingTeamId(null);
    setDraftRevision(v => v + 1);
  }, [changeDraft]);

  const applyUser = useCallback((next: User | null) => {
    setTeams([]);
    setTeamsError(null);
    setTeamsLoading(false);
    setCatalogue({ popular: [], antiMeta: [] });
    setCatalogueError(null);
    setCatalogueLoading(false);
    savingRef.current = false;
    setSaving(false);
    removingRef.current.clear();
    setRemovingIds([]);
    resetDraft();
    setUser(next);
    setInitializationError(null);
    setInitializing(false);
  }, [resetDraft]);

  const initialize = useCallback(async () => {
    setInitializing(true);
    setInitializationError(null);
    try {
      await auth.authStateReady();
      applyUser(auth.currentUser);
    } catch (e) {
      setInitializationError(errorMessage(e));
      setInitializing(false);
    }
  }, [applyUser]);

  useEffect(() => onAuthStateChanged(auth, applyUser, e => {
    setInitializationError(errorMessage(e));
    setInitializing(false);
  }), [applyUser]);

  const refreshTeams = useCallback(async () => {
    if (!user) return;
    setTeamsLoading(true);
    setTeamsError(null);
    try {
      setTeams(await listTeams(user.uid));
    } catch (e) {
      setTeamsError(errorMessage(e));
    } finally {
      setTeamsLoading(false);
    }
  }, [user]);

  const refreshCatalogue = useCallback(async () => {
    if (!user) return;
    setCatalogueLoading(true);
    setCatalogueError(null);
    try {
      setCatalogue(await listFeaturedTeams());
    } catch (e) {
      setCatalogueError(errorMessage(e));
    } finally {
      setCatalogueLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void refreshTeams();
      void refreshCatalogue();
    }
  }, [user?.uid, refreshTeams, refreshCatalogue]);

  const signIn = useCallback(async (email: string, password: string, mode: "login" | "register" = "login") => {
    const result = await (mode === "register"
      ? cadastrarUsuario(email, password)
      : entrarUsuario(email, password));
    applyUser(result.user);
  }, [applyUser]);

  const signOut = useCallback(async () => {
    await sairUsuario();
    applyUser(null);
  }, [applyUser]);

  const startNewTeam = useCallback(() => {
    if (!savingRef.current) resetDraft();
  }, [resetDraft]);

  const editTeam = useCallback((team: Team) => {
    if (savingRef.current || removingRef.current.has(team.id)) return;
    editLimitRef.current = team.members.length;
    preferredSlot.current = null;
    setEditingSize(team.members.length);
    changeDraft(toDraft(team.members));
    setSelectedSlot(0);
    setEditingTeamId(team.id);
    setDraftRevision(v => v + 1);
  }, [changeDraft]);

  const selectSlot = useCallback((index: number) => {
    if (
      !savingRef.current &&
      Number.isInteger(index) &&
      index >= 0 &&
      index < 6 &&
      (!editingTeamId || draftRef.current[index] !== null)
    ) {
      setSelectedSlot(index);
    }
  }, [editingTeamId]);

  const replaceSelected = useCallback((id: PokemonId) => {
    if (!savingRef.current) {
      changeDraft(replaceMember(draftRef.current, selectedSlot, id, Boolean(editingTeamId)));
    }
  }, [changeDraft, selectedSlot, editingTeamId]);

  const clearSelected = useCallback(() => {
    if (!savingRef.current && !editingTeamId) {
      changeDraft(draftRef.current.map((id, i) => i === selectedSlot ? null : id));
    }
  }, [changeDraft, editingTeamId, selectedSlot]);

  const swapMembers = useCallback((from: number, to: number) => {
    if (savingRef.current || editingTeamId) return;
    changeDraft(swapTeamMembers(draftRef.current, from, to));
    setSelectedSlot(i => i === from ? to : i === to ? from : i);
  }, [changeDraft, editingTeamId]);

  const addPokemon = useCallback((id: PokemonId) => {
    if (savingRef.current) return;
    const next = insertDraftPokemon(draftRef.current, id, editLimitRef.current, preferredSlot.current);
    preferredSlot.current = null;
    changeDraft(next);
    setSelectedSlot(Math.max(0, nextDraftSlot(next, editLimitRef.current, null)));
  }, [changeDraft]);

  const clearSlot = useCallback((index: number) => {
    if (
      savingRef.current ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= editLimitRef.current ||
      draftRef.current[index] === null
    ) return;
    preferredSlot.current = index;
    changeDraft(draftRef.current.map((id, i) => i === index ? null : id));
    setSelectedSlot(index);
  }, [changeDraft]);

  const saveDraft = useCallback(async () => {
    if (!user) throw new Error("Entre para salvar um time.");
    if (savingRef.current) throw new Error("O time já está sendo salvo.");
    const members = compactDraft(draftRef.current);
    if (editingTeamId && members.length !== editLimitRef.current) {
      throw new Error("Preencha as posições removidas antes de salvar.");
    }
    savingRef.current = true;
    setSaving(true);
    try {
      const team = editingTeamId
        ? await updateTeam(user.uid, editingTeamId, members)
        : await createTeam(user.uid, members);
      setTeams(prev => [team, ...prev.filter(t => t.id !== team.id)]);
      resetDraft();
      void refreshTeams();
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [user, editingTeamId, resetDraft, refreshTeams]);

  const removeTeam = useCallback(async (id: string) => {
    if (!user || removingRef.current.has(id)) return;
    if (savingRef.current) throw new Error("Aguarde o salvamento do time.");
    removingRef.current.add(id);
    setRemovingIds([...removingRef.current]);
    try {
      await deleteTeam(user.uid, id);
      setTeams(prev => prev.filter(t => t.id !== id));
      if (editingTeamId === id) resetDraft();
      void refreshTeams();
    } finally {
      removingRef.current.delete(id);
      setRemovingIds([...removingRef.current]);
    }
  }, [user, editingTeamId, resetDraft, refreshTeams]);

  return {
    email: user?.email ?? null,
    teams, teamsLoading, teamsError,
    catalogue, catalogueLoading, catalogueError,
    draft, selectedSlot, draftRevision, editingTeamId, editingSize,
    saving, removingIds,
    initializing, initializationError,
    initialize, signIn, signOut,
    refreshTeams, refreshCatalogue,
    startNewTeam, editTeam, selectSlot, replaceSelected, clearSelected,
    swapMembers, addPokemon, clearSlot, saveDraft, removeTeam,
  };
}

const AppStateContext = createContext<ReturnType<typeof useProviderState> | undefined>(undefined);

export function AppStateProvider({ children }: PropsWithChildren) {
  const value = useProviderState();
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState deve ser usado dentro de AppStateProvider.");
  return value;
}
