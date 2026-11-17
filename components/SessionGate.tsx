import { useState, type PropsWithChildren } from "react";
import { Pressable, Text, View } from "react-native";
import { RequestStatus } from "./RequestStatus";
import { errorMessage, useAppState } from "@/hooks/useAppState";

export function SessionGate({ children }: PropsWithChildren) {
  const { initializing, initializationError, initialize, signOut } = useAppState();
  const [error, setError] = useState<string | null>(null);
  if (!initializing && !initializationError) return children;
  return <View style={{ flex: 1, justifyContent: "center", padding: 24 }}>
    <RequestStatus loading={initializing} error={error ?? initializationError} onRetry={() => { setError(null); void initialize(); }} />
    {!initializing && <Pressable accessibilityRole="button" style={{ minHeight: 44, alignItems: "center", justifyContent: "center" }} onPress={() => {
      void signOut().catch((reason) => setError(errorMessage(reason)));
    }}><Text>Encerrar sessão</Text></Pressable>}
  </View>;
}
