import {
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";

export default function MeusTimes() {
  const { scale: s } = useDesign();
  const { teams, removeTeam } = useAppState();
  return (
    <Screen>
      <BrandHeader />
      <ImageBackground
        source={require("../../../assets/images/gradient.png")}
        resizeMode="stretch"
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 30 * s,
            paddingTop: 17 * s,
            paddingBottom: 30 * s,
          }}
        >
          <View
            style={[
              styles.profile,
              { height: 186 * s, borderRadius: 57 * s, borderWidth: 4 * s },
            ]}
          >
            <Image
              source={require("../../../assets/images/icon-profile.png")}
              accessibilityLabel="Perfil"
              resizeMode="contain"
              style={{ width: 166 * s, height: 166 * s }}
            />
          </View>
          <View
            style={[
              styles.teams,
              {
                marginTop: 17 * s,
                borderRadius: 57 * s,
                borderWidth: 4 * s,
                paddingHorizontal: 15 * s,
                paddingTop: 20 * s,
                paddingBottom: 20 * s,
              },
            ]}
          >
            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                {
                  fontSize: 34.32 * s,
                  marginLeft: 15 * s,
                  marginBottom: 22 * s,
                },
              ]}
            >
              Meus times
            </Text>
            {teams.map((team, index) => (
              <View
                key={team.id}
                accessibilityLabel={`Time ${index + 1}`}
                style={{ marginBottom: 14 * s }}
              >
                <TeamCard
                  members={team.members}
                  scale={s}
                  variant="saved"
                  onRemove={() => removeTeam(team.id)}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      </ImageBackground>
    </Screen>
  );
}
const styles = StyleSheet.create({
  profile: {
    backgroundColor: colors.border,
    borderColor: colors.black,
    alignItems: "center",
    justifyContent: "center",
  },
  teams: { backgroundColor: colors.white, borderColor: colors.black },
  title: {
    fontFamily: fonts.bold,
    color: colors.text,
    includeFontPadding: false,
  },
});
