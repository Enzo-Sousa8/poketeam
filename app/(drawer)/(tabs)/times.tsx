import { ScrollView, StyleSheet, Text, View } from "react-native";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { colors, fonts } from "@/constants/theme";
import { popularTeams, antiMetaTeams } from "@/data/teams";
import { useDesign } from "@/hooks/useDesign";

export default function Times() {
  const { scale: s } = useDesign();
  return (
    <Screen>
      <BrandHeader tone="blue" />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 22 * s,
          paddingBottom: 58 * s,
        }}
      >
        <Text
          accessibilityRole="header"
          style={[
            styles.title,
            { fontSize: 34.32 * s, marginTop: 45 * s, marginBottom: 20 * s },
          ]}
        >
          Times Populares
        </Text>
        {popularTeams.map((team) => (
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
        {antiMetaTeams.map((team) => (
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
