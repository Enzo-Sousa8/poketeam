import { Platform } from "react-native";
import Constants from "expo-constants";
import type { PokemonId } from "@/data/pokemon";
import type { Team } from "@/data/teams";

const expoHost = Constants.expoConfig?.hostUri?.split(":")[0];
const defaultHost = Platform.OS === "web" && typeof window !== "undefined"
  ? window.location.hostname
  : expoHost ?? (Platform.OS === "android" ? "10.0.2.2" : "localhost");
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ??
  `http://${defaultHost}:3000/api`
).replace(/\/+$/, "");

export interface Session {
  token: string;
  user: { id: string; email: string; displayName: string };
  expiresAt: string;
}
export interface Catalogue { popular: Team[]; antiMeta: Team[] }
export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, options: {
  method?: string; body?: unknown; token?: string; signal?: AbortSignal;
} = {}): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  options.signal?.addEventListener("abort", abort);
  if (options.signal?.aborted) controller.abort();
  const timeout = setTimeout(abort, 15_000);
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    if (response.status === 204) return undefined as T;
    const data = await response.json();
    if (!response.ok) throw new ApiError(data.error?.message ?? "Não foi possível concluir a operação.", response.status);
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Não conseguimos conectar agora. Verifique sua conexão e tente novamente.");
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener("abort", abort);
  }
}

export const api = {
  authenticate: (mode: "login" | "register", email: string, password: string) =>
    request<Session>(`/auth/${mode}`, { method: "POST", body: { email, password } }),
  me: (token: string) => request<{ user: Session["user"] }>("/auth/me", { token }),
  updateProfile: (token: string, displayName: string) =>
    request<{ user: Session["user"] }>("/auth/me", { method: "PATCH", token, body: { displayName } }),
  logout: (token: string) => request<void>("/auth/logout", { method: "POST", token }),
  teams: (token: string) => request<{ teams: Team[] }>("/teams", { token }),
  createTeam: (token: string, members: PokemonId[], name: string) =>
    request<{ team: Team }>("/teams", { method: "POST", token, body: { members, name } }),
  updateTeam: (token: string, id: string, members: PokemonId[], name: string) =>
    request<{ team: Team }>(`/teams/${encodeURIComponent(id)}`, { method: "PUT", token, body: { members, name } }),
  removeTeam: (token: string, id: string) =>
    request<void>(`/teams/${encodeURIComponent(id)}`, { method: "DELETE", token }),
  catalogue: () => request<Catalogue>("/catalogue"),
  searchPokemon: (query: string, signal?: AbortSignal) =>
    request<{ pokemon: { id: PokemonId; name: string }[] }>(`/pokemon?q=${encodeURIComponent(query)}`, { signal }),
};
