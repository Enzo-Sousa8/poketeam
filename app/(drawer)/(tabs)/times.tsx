import { ScrollView, Text, View } from "react-native";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";

export default function Times() {
  const { scale: s } = useDesign();
  const { catalogue, catalogueLoading, catalogueError, refreshCatalogue } = useAppState();

  const heading = {
    fontFamily: fonts.bold,
    fontSize: 34 * s,
    color: colors.text,
    letterSpacing: -1 * s,
    marginBottom: 18 * s,
  };

  return (
    <Screen>
      <BrandHeader tone="blue" />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 22 * s,
          paddingTop: 43 * s,
          paddingBottom: 60 * s,
        }}
      >
        <RequestStatus
          loading={catalogueLoading}
          error={catalogueError}
          onRetry={() => void refreshCatalogue()}
        />

        <Text allowFontScaling={false} style={heading}>
          Times Populares
        </Text>
        <View style={{ gap: 24 * s }}>
          {catalogue.popular.slice(0, 4).map(t => (
            <TeamCard key={t.id} members={t.members} />
          ))}
        </View>
        {!catalogueLoading && !catalogueError && !catalogue.popular.length && (
          <Text style={{ fontFamily: fonts.regular, color: colors.muted }}>
            Nenhum time cadastrado.
          </Text>
        )}

        <Text allowFontScaling={false} style={[heading, { marginTop: 44 * s }]}>
          Times Anti-Meta
        </Text>
        <View style={{ gap: 24 * s }}>
          {catalogue.antiMeta.slice(0, 3).map(t => (
            <TeamCard key={t.id} members={t.members} />
          ))}
        </View>
        {!catalogueLoading && !catalogueError && !catalogue.antiMeta.length && (
          <Text style={{ fontFamily: fonts.regular, color: colors.muted }}>
            Nenhum time cadastrado.
          </Text>
        )}
      </ScrollView>
    </Screen>
  );
}
