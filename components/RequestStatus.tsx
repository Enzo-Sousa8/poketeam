import { ActivityIndicator, Text, View } from "react-native";
import { colors, fonts } from "@/constants/theme";
import { Button, Icon } from "./UI";

export function RequestStatus({ loading, error, onRetry }: {
  loading?: boolean; error?: string | null; onRetry?: () => void;
}) {
  if (!loading && !error) return null;
  return <View style={{ padding: 16, borderRadius: 14, backgroundColor: error ? "#FFF0EF" : colors.background, alignItems: "center", gap: 10, marginVertical: 8 }}>
    {loading && <ActivityIndicator accessibilityLabel="Carregando" color={colors.navy} />}
    {error && <><Icon name="info" color="#BC3535" /><Text role="alert" style={{ color: "#BC3535", fontFamily: fonts.regular, fontSize: 13, textAlign: "center", lineHeight: 20 }}>{error}</Text></>}
    {error && onRetry && <Button title="Tentar novamente" icon="refresh" variant="ghost" onPress={onRetry} disabled={loading} />}
  </View>;
}
