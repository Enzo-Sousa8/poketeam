import { useState } from "react";
import {
  Image,
  ImageBackground,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { errorMessage, useAppState } from "@/hooks/useAppState";

export default function MeusTimes() {
  const { scale: s } = useDesign();
  const { email, teams, removeTeam, removingIds, teamsLoading, teamsError, refreshTeams } = useAppState();
  const [removeError, setRemoveError] = useState<string | null>(null);

  async function remove(id: string) {
    setRemoveError(null);
    try { await removeTeam(id); }
    catch (error) { setRemoveError(errorMessage(error)); }
  }
  return (
    <Screen>
      <BrandHeader />
      <ImageBackground
        source={require("../../../assets/images/gradient.png")}
        resizeMode="stretch"
        style={{ flex: 1 }}
      >
        <ScrollView
          refreshControl={<RefreshControl refreshing={teamsLoading} onRefresh={() => void refreshTeams()} />}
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
          <Text style={{ marginTop: 12 * s, textAlign: "center", fontFamily: fonts.regular, color: colors.text }}>
            {email}
          </Text>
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
            <RequestStatus
              loading={teamsLoading && teams.length === 0}
              error={teamsError}
              onRetry={() => void refreshTeams()}
            />
            <RequestStatus error={removeError} />
            {!teamsLoading && !teamsError && teams.length === 0 && (
              <Text style={{ paddingHorizontal: 15 * s, paddingBottom: 16 * s, fontFamily: fonts.regular, color: colors.text }}>
                Você ainda não tem times salvos. Monte seu primeiro time na aba Montar times.
              </Text>
            )}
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
                  removing={removingIds.includes(team.id)}
                  onRemove={() => void remove(team.id)}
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
