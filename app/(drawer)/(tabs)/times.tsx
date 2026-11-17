import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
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
  return (
    <Screen>
      <BrandHeader tone="blue" />
      <ScrollView
        refreshControl={<RefreshControl refreshing={catalogueLoading} onRefresh={() => void refreshCatalogue()} />}
        contentContainerStyle={{
          paddingHorizontal: 22 * s,
          paddingBottom: 58 * s,
        }}
      >
        <RequestStatus
          loading={catalogueLoading && catalogue.popular.length === 0 && catalogue.antiMeta.length === 0}
          error={catalogueError}
          onRetry={() => void refreshCatalogue()}
        />
        <Text
          accessibilityRole="header"
          style={[
            styles.title,
            { fontSize: 34.32 * s, marginTop: 45 * s, marginBottom: 20 * s },
          ]}
        >
          Times Populares
        </Text>
        {catalogue.popular.map((team) => (
          <View key={team.id} style={{ marginBottom: 23 * s }}>
            <TeamCard members={team.members} scale={s} />
          </View>
        ))}
        <Text
          accessibilityRole="header"
          style={[
            styles.title,
            { fontSize: 34.32 * s, marginTop: 22 * s, marginBottom: 22 * s },
          ]}
        >
          Times Anti-Meta
        </Text>
        {catalogue.antiMeta.map((team) => (
          <View key={team.id} style={{ marginBottom: 24 * s }}>
            <TeamCard members={team.members} scale={s} />
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.bold,
    color: colors.text,
    includeFontPadding: false,
  },
});
