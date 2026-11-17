import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import type { Session } from "./api";

const KEY = "poketeam.session.v1";
let writes: Promise<void> = Promise.resolve();
function storeInOrder(operation: () => Promise<void>): Promise<void> {
  const result = writes.then(operation);
  writes = result.catch(() => {});
  return result;
}
export async function readSession(): Promise<Session | null> {
  await writes;
  const raw = Platform.OS === "web" ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Session;
    if (typeof value.token === "string" && typeof value.user?.email === "string" &&
        typeof value.user?.id === "string" && typeof value.expiresAt === "string") return value;
  } catch { /* Discard an incomplete or obsolete session. */ }
  await clearSession();
  return null;
}
export async function writeSession(session: Session): Promise<void> {
  return storeInOrder(async () => {
    if (Platform.OS === "web") localStorage.setItem(KEY, JSON.stringify(session));
    else await SecureStore.setItemAsync(KEY, JSON.stringify(session));
  });
}
export async function clearSession(): Promise<void> {
  return storeInOrder(async () => {
    if (Platform.OS === "web") localStorage.removeItem(KEY);
    else await SecureStore.deleteItemAsync(KEY);
  });
}
