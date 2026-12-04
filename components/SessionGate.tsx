import { useState, type PropsWithChildren } from "react";
import { Image, Text, View } from "react-native";
import { RequestStatus } from "./RequestStatus";
import { Button } from "./UI";
import { colors, fonts } from "@/constants/theme";
import { errorMessage, useAppState } from "@/hooks/useAppState";

export function SessionGate({ children }: PropsWithChildren) {
  const { initializing, initializationError, initialize, signOut } = useAppState();
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  if (!initializing && !initializationError) return children;

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: 24,
        backgroundColor: colors.background,
      }}
    >
      <View style={{ alignItems: "center", gap: 12, marginBottom: 24 }}>
        <Image
          source={require("../assets/images/logo-red.png")}
          style={{ width: 72, height: 72 }}
        />
        <Text style={{ fontFamily: fonts.bold, color: colors.navy, fontSize: 26 }}>
          PokeTeam
        </Text>
        <Text style={{ fontFamily: fonts.regular, color: colors.muted, fontSize: 13 }}>
          {initializing ? "Carregando..." : "Vamos reconectar sua conta"}
        </Text>
      </View>

      <RequestStatus
        loading={initializing}
        error={error ?? initializationError}
        onRetry={() => { setError(null); void initialize(); }}
      />

      {!initializing && (
        <Button
          title="Encerrar sessão"
          variant="ghost"
          loading={leaving}
          onPress={() => {
            if (leaving) return;
            setLeaving(true);
            void signOut()
              .catch(reason => setError(errorMessage(reason)))
              .finally(() => setLeaving(false));
          }}
        />
      )}
    </View>
  );
}
