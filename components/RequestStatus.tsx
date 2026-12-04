import { Text, View } from "react-native";
import { colors, fonts } from "@/constants/theme";
import { Button } from "./UI";

export function RequestStatus({
  loading,
  error,
  onRetry,
}: {
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}) {
  if (!error) return null;

  return (
    <View
      style={{
        padding: 16,
        borderRadius: 14,
        backgroundColor: "#FFF0EF",
        alignItems: "center",
        gap: 10,
        marginVertical: 8,
      }}
    >
      <Text
        style={{
          color: "#BC3535",
          fontFamily: fonts.regular,
          fontSize: 13,
          textAlign: "center",
          lineHeight: 20,
        }}
      >
        {error}
      </Text>
      {onRetry && (
        <Button
          title="Tentar novamente"
          variant="ghost"
          onPress={onRetry}
          disabled={loading}
        />
      )}
    </View>
  );
}
