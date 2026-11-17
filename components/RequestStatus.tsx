import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { colors, fonts } from "@/constants/theme";

export function RequestStatus({ loading, error, onRetry }: {
  loading?: boolean; error?: string | null; onRetry?: () => void;
}) {
  if (!loading && !error) return null;
  return <View style={{ padding: 16, alignItems: "center", gap: 12 }}>
    {loading && <ActivityIndicator accessibilityLabel="Carregando" color={colors.red} />}
    {error && <Text role="alert" style={{ color: colors.red, fontFamily: fonts.regular, textAlign: "center" }}>{error}</Text>}
    {error && onRetry && <Pressable accessibilityRole="button" onPress={onRetry} style={{ minHeight: 44, justifyContent: "center" }}>
      <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>Tentar novamente</Text>
    </Pressable>}
  </View>;
}
