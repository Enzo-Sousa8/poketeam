import {
  createContext, useCallback, useContext, useEffect, useRef, useState,
  type PropsWithChildren,
} from "react";
import { initialMembers, type PokemonId } from "@/data/pokemon";
import { replaceMember, swapTeamMembers, type Team } from "@/data/teams";
import { api, ApiError, type Catalogue, type Session } from "@/services/api";
import { clearSession, readSession, writeSession } from "@/services/session";

interface AppStateContextValue {
  email: string | null;
  displayName: string;
  draftName: string;
  draftRevision: number;
  editingTeamId: string | null;
  profileSaving: boolean;
  setDraftName: (name: string) => void;
  startNewTeam: () => void;
  editTeam: (team: Team) => void;
  loadDraft: (team: Team) => void;
  duplicateTeam: (team: Team) => Promise<void>;
  updateProfile: (displayName: string) => Promise<void>;
  teams: Team[];
  draft: PokemonId[];
  selectedSlot: number;
  initializing: boolean;
  initializationError: string | null;
  teamsLoading: boolean;
  teamsError: string | null;
  catalogue: Catalogue;
  catalogueLoading: boolean;
  catalogueError: string | null;
  saving: boolean;
  removingIds: string[];
  initialize: () => Promise<void>;
  signIn: (email: string, password: string, mode?: "login" | "register") => Promise<void>;
  signOut: () => Promise<void>;
  selectSlot: (index: number) => void;
  replaceSelected: (pokemon: PokemonId) => void;
  swapMembers: (from: number, to: number) => void;
  saveDraft: () => Promise<void>;
  removeTeam: (id: string) => Promise<void>;
  refreshTeams: () => Promise<void>;
  refreshCatalogue: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);
export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Não foi possível concluir a operação.";

export function AppStateProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [initializationError, setInitializationError] = useState<string | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [teamsError, setTeamsError] = useState<string | null>(null);
  const [catalogue, setCatalogue] = useState<Catalogue>({ popular: [], antiMeta: [] });
  const [catalogueLoading, setCatalogueLoading] = useState(false);
  const [catalogueError, setCatalogueError] = useState<string | null>(null);
  const [draft, setDraft] = useState<PokemonId[]>([...initialMembers]);
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [draftName, setDraftName] = useState("Meu time");
  const [draftRevision, setDraftRevision] = useState(0);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const profileSavingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [removingIds, setRemovingIds] = useState<string[]>([]);
  const savingRef = useRef(false);
  const removingRef = useRef(new Set<string>());
  const revision = useRef(0);
  const teamsVersion = useRef(0);
  const teamsRequest = useRef(0);

  const reset = useCallback(() => {
    revision.current += 1;
    teamsVersion.current += 1;
    teamsRequest.current += 1;
    sessionRef.current = null;
    setSession(null);
    setTeams([]);
    setTeamsError(null);
    setTeamsLoading(false);
    setDraft([...initialMembers]);
    setDraftRevision((value) => value + 1);
    setSelectedSlot(0);
    setDraftName("Meu time");
    setEditingTeamId(null);
    setProfileSaving(false);
    profileSavingRef.current = false;
    savingRef.current = false;
    removingRef.current.clear();
    setSaving(false);
    setRemovingIds([]);
    setInitializationError(null);
  }, []);

  const initialize = useCallback(async () => {
    const current = ++revision.current;
    setInitializing(true);
    setInitializationError(null);
    try {
      const saved = await readSession();
      if (saved) {
        const { user } = await api.me(saved.token);
        if (current !== revision.current) return;
        sessionRef.current = { ...saved, user };
        setSession(sessionRef.current);
      }
    } catch (error) {
      if (current !== revision.current) return;
      if (error instanceof ApiError && error.status === 401) {
        reset();
        setInitializing(false);
        try { await clearSession(); } catch { /* Server has already rejected this token. */ }
      } else setInitializationError(errorMessage(error));
    } finally {
      if (current === revision.current) setInitializing(false);
    }
  }, [reset]);
  useEffect(() => { void initialize(); }, [initialize]);

  const expireIfUnauthorized = useCallback(async (error: unknown, token: string) => {
    if (error instanceof ApiError && error.status === 401 && sessionRef.current?.token === token) {
      reset();
      try { await clearSession(); } catch { /* Server has rejected the token; clear again on next startup. */ }
    }
  }, [reset]);

  const refreshTeams = useCallback(async function loadTeams() {
    const active = sessionRef.current;
    if (!active) return;
    const current = revision.current;
    const version = teamsVersion.current;
    const request = ++teamsRequest.current;
    setTeamsLoading(true);
    setTeamsError(null);
    try {
      const result = await api.teams(active.token);
      if (current !== revision.current || request !== teamsRequest.current) return;
      // A mutation completed while this snapshot was in flight: fetch its result.
      if (version !== teamsVersion.current) { await loadTeams(); return; }
      setTeams(result.teams);
    } catch (error) {
      if (current === revision.current && request === teamsRequest.current) setTeamsError(errorMessage(error));
      await expireIfUnauthorized(error, active.token);
    } finally {
      if (current === revision.current && request === teamsRequest.current) setTeamsLoading(false);
    }
  }, [expireIfUnauthorized]);

  const refreshCatalogue = useCallback(async () => {
    setCatalogueLoading(true);
    setCatalogueError(null);
    try { setCatalogue(await api.catalogue()); }
    catch (error) { setCatalogueError(errorMessage(error)); }
    finally { setCatalogueLoading(false); }
  }, []);
  useEffect(() => {
    if (session) { void refreshTeams(); void refreshCatalogue(); }
  }, [session?.token, refreshTeams, refreshCatalogue]);

  const signIn = useCallback(async (email: string, password: string, mode: "login" | "register" = "login") => {
    reset();
    const current = revision.current;
    const result = await api.authenticate(mode, email, password);
    if (current !== revision.current) {
      await api.logout(result.token).catch(() => {});
      throw new Error("A tentativa de entrada foi substituída. Tente novamente.");
    }
    try { await writeSession(result); }
    catch {
      await api.logout(result.token).catch(() => {});
      throw new Error("Não foi possível salvar a sessão neste dispositivo. Verifique as permissões de armazenamento.");
    }
    if (current !== revision.current) {
      await api.logout(result.token).catch(() => {});
      throw new Error("A sessão foi encerrada. Entre novamente.");
    }
    sessionRef.current = result;
    setSession(result);
  }, [reset]);

  const signOut = useCallback(async () => {
    const current = revision.current;
    const active = sessionRef.current ?? await readSession();
    if (current !== revision.current) return;
    if (active) {
      try { await api.logout(active.token); }
      catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) throw error;
      }
    }
    if (current !== revision.current) return;
    await clearSession();
    if (current === revision.current) reset();
  }, [reset]);

  const selectSlot = useCallback((index: number) => {
    if (Number.isInteger(index) && index >= 0 && index < 6) setSelectedSlot(index);
  }, []);
  const replaceSelected = useCallback((pokemon: PokemonId) => {
    setDraft((members) => replaceMember(members, selectedSlot, pokemon));
  }, [selectedSlot]);
  const swapMembers = useCallback((from: number, to: number) => {
    if (![from, to].every((index) => Number.isInteger(index) && index >= 0 && index < 6)) return;
    setDraft((members) => swapTeamMembers(members, from, to));
    setSelectedSlot((selected) => selected === from ? to : selected === to ? from : selected);
  }, []);

  const saveDraft = useCallback(async () => {
    const active = sessionRef.current;
    if (!active) throw new Error("Entre na sua conta para salvar um time.");
    if (savingRef.current) throw new Error("O time já está sendo salvo.");
    savingRef.current = true;
    setSaving(true);
    const current = revision.current;
    try {
      const name = draftName.trim();
      if (!name || name.length > 60) throw new Error("O nome do time deve ter de 1 a 60 caracteres.");
      const { team } = editingTeamId
        ? await api.updateTeam(active.token, editingTeamId, [...draft], name)
        : await api.createTeam(active.token, [...draft], name);
      if (current !== revision.current) throw new Error("A sessão foi encerrada.");
      teamsVersion.current += 1;
      setTeams((previous) => editingTeamId
        ? previous.map((item) => item.id === team.id ? team : item)
        : [team, ...previous.filter((item) => item.id !== team.id)]);
      setEditingTeamId(null);
      setDraftName("Meu time");
      setDraft([...initialMembers]);
      setDraftRevision((value) => value + 1);
      setSelectedSlot(0);
    } catch (error) {
      await expireIfUnauthorized(error, active.token);
      throw error;
    } finally {
      if (current === revision.current) { savingRef.current = false; setSaving(false); }
    }
  }, [draft, draftName, editingTeamId, expireIfUnauthorized]);

  const removeTeam = useCallback(async (id: string) => {
    const active = sessionRef.current;
    if (!active || removingRef.current.has(id)) return;
    const current = revision.current;
    removingRef.current.add(id);
    setRemovingIds([...removingRef.current]);
    try {
      await api.removeTeam(active.token, id);
      if (current === revision.current) {
        teamsVersion.current += 1;
        setTeams((previous) => previous.filter((team) => team.id !== id));
        setEditingTeamId((editing) => editing === id ? null : editing);
      }
    } catch (error) {
      await expireIfUnauthorized(error, active.token);
      throw error;
    } finally {
      if (current === revision.current) {
        removingRef.current.delete(id);
        setRemovingIds([...removingRef.current]);
      }
    }
  }, [expireIfUnauthorized]);

  const startNewTeam = useCallback(() => {
    if (savingRef.current) return;
    setDraft([...initialMembers]);
    setDraftRevision((value) => value + 1);
    setDraftName("Meu time");
    setEditingTeamId(null);
    setSelectedSlot(0);
  }, []);

  const loadDraft = useCallback((team: Team) => {
    if (savingRef.current) return;
    setDraft([...team.members]);
    setDraftRevision((value) => value + 1);
    setDraftName(team.name);
    setEditingTeamId(null);
    setSelectedSlot(0);
  }, []);

  const editTeam = useCallback((team: Team) => {
    if (savingRef.current) return;
    setDraft([...team.members]);
    setDraftRevision((value) => value + 1);
    setDraftName(team.name);
    setEditingTeamId(team.id);
    setSelectedSlot(0);
  }, []);

  const duplicateTeam = useCallback(async (source: Team) => {
    const active = sessionRef.current;
    if (!active) throw new Error("Entre na sua conta para copiar um time.");
    const current = revision.current;
    try {
      const { team } = await api.createTeam(active.token, [...source.members], `${source.name.slice(0, 52)} (cópia)`);
      if (current !== revision.current) return;
      teamsVersion.current += 1;
      setTeams((previous) => [team, ...previous.filter((item) => item.id !== team.id)]);
    } catch (error) {
      await expireIfUnauthorized(error, active.token);
      throw error;
    }
  }, [expireIfUnauthorized]);

  const updateProfile = useCallback(async (displayName: string) => {
    const active = sessionRef.current;
    if (!active) throw new Error("Entre na sua conta para editar o perfil.");
    if (profileSavingRef.current) return;
    const current = revision.current;
    profileSavingRef.current = true;
    setProfileSaving(true);
    try {
      const { user } = await api.updateProfile(active.token, displayName.trim());
      if (current !== revision.current) return;
      const updated = { ...active, user };
      await writeSession(updated);
      if (current !== revision.current) return;
      sessionRef.current = updated;
      setSession(updated);
    } catch (error) {
      await expireIfUnauthorized(error, active.token);
      throw error;
    } finally {
      if (current === revision.current) {
        profileSavingRef.current = false;
        setProfileSaving(false);
      }
    }
  }, [expireIfUnauthorized]);

  return <AppStateContext.Provider value={{
    email: session?.user.email ?? null, displayName: session?.user.displayName ?? "Treinador",
    draftName, draftRevision, editingTeamId, profileSaving, setDraftName, startNewTeam, editTeam, loadDraft, duplicateTeam, updateProfile,
    teams, draft, selectedSlot,
    initializing, initializationError, teamsLoading, teamsError,
    catalogue, catalogueLoading, catalogueError, saving, removingIds,
    initialize, signIn, signOut, selectSlot, replaceSelected, swapMembers,
    saveDraft, removeTeam, refreshTeams, refreshCatalogue,
  }}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const state = useContext(AppStateContext);
  if (!state) throw new Error("useAppState deve ser usado dentro de AppStateProvider.");
  return state;
}
