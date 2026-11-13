import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  type PropsWithChildren,
} from "react";
import { initialMembers, type PokemonId } from "../data/pokemon";
import {
  addTeam,
  createInitialTeams,
  removeTeamById,
  replaceMember,
  swapTeamMembers,
  type Team,
} from "../data/teams";

interface LocalState {
  email: string | null;
  teams: Team[];
  draft: PokemonId[];
  selectedSlot: number;
}

export interface AppStateContextValue extends LocalState {
  signIn: (email: string) => void;
  signOut: () => void;
  selectSlot: (index: number) => void;
  replaceSelected: (pokemon: PokemonId) => void;
  swapMembers: (from: number, to: number) => void;
  saveDraft: () => void;
  removeTeam: (id: string) => void;
}

type Action =
  | { type: "sign-in"; email: string }
  | { type: "sign-out" }
  | { type: "select-slot"; index: number }
  | { type: "replace-selected"; pokemon: PokemonId }
  | { type: "swap-members"; from: number; to: number }
  | { type: "save-draft"; id: string }
  | { type: "remove-team"; id: string };

function createInitialState(): LocalState {
  return {
    email: null,
    teams: createInitialTeams(),
    draft: [...initialMembers],
    selectedSlot: 0,
  };
}

function reducer(state: LocalState, action: Action): LocalState {
  switch (action.type) {
    case "sign-in":
      return { ...state, email: action.email.trim() };
    case "sign-out":
      return createInitialState();
    case "select-slot":
      return Number.isInteger(action.index) &&
        action.index >= 0 &&
        action.index < state.draft.length
        ? { ...state, selectedSlot: action.index }
        : state;
    case "replace-selected":
      return {
        ...state,
        draft: replaceMember(state.draft, state.selectedSlot, action.pokemon),
      };
    case "swap-members": {
      const valid = [action.from, action.to].every(
        (index) =>
          Number.isInteger(index) && index >= 0 && index < state.draft.length,
      );
      if (!valid) return state;
      const selectedSlot =
        state.selectedSlot === action.from
          ? action.to
          : state.selectedSlot === action.to
            ? action.from
            : state.selectedSlot;
      return {
        ...state,
        selectedSlot,
        draft: swapTeamMembers(state.draft, action.from, action.to),
      };
    }
    case "save-draft":
      return { ...state, teams: addTeam(state.teams, state.draft, action.id) };
    case "remove-team":
      return { ...state, teams: removeTeamById(state.teams, action.id) };
  }
}

const AppStateContext = createContext<AppStateContextValue | undefined>(
  undefined,
);

// This provider is the future integration boundary. It deliberately has no
// storage, authentication SDK, network requests, or database dependencies.
export function AppStateProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const nextId = useRef(0);

  const signIn = useCallback(
    (email: string) => dispatch({ type: "sign-in", email }),
    [],
  );
  const signOut = useCallback(() => dispatch({ type: "sign-out" }), []);
  const selectSlot = useCallback(
    (index: number) => dispatch({ type: "select-slot", index }),
    [],
  );
  const replaceSelected = useCallback(
    (pokemon: PokemonId) => dispatch({ type: "replace-selected", pokemon }),
    [],
  );
  const swapMembers = useCallback(
    (from: number, to: number) => dispatch({ type: "swap-members", from, to }),
    [],
  );
  const saveDraft = useCallback(() => {
    nextId.current += 1;
    dispatch({
      type: "save-draft",
      id: `local-team-${Date.now()}-${nextId.current}`,
    });
  }, []);
  const removeTeam = useCallback(
    (id: string) => dispatch({ type: "remove-team", id }),
    [],
  );

  const value = useMemo<AppStateContextValue>(
    () => ({
      ...state,
      signIn,
      signOut,
      selectSlot,
      replaceSelected,
      swapMembers,
      saveDraft,
      removeTeam,
    }),
    [
      state,
      signIn,
      signOut,
      selectSlot,
      replaceSelected,
      swapMembers,
      saveDraft,
      removeTeam,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const state = useContext(AppStateContext);
  if (!state)
    throw new Error("useAppState deve ser usado dentro de AppStateProvider.");
  return state;
}
