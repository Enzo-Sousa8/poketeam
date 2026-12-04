import { useRef, useState } from "react";
import {
  Image,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState, errorMessage } from "@/hooks/useAppState";

export default function MeusTimes() {
  const { scale: s } = useDesign();
  const { teams, teamsLoading, teamsError, refreshTeams, editTeam, removeTeam, removingIds, saving } = useAppState();

  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const pending = useRef(false);

  function remove(id: string) {
    if (saving || pending.current) return;
    setError(null);
    setDeleteId(id);
  }

  function cancel() {
    if (!pending.current) {
      setDeleteId(null);
      setError(null);
    }
  }

  async function confirmRemove() {
    if (deleteId === null || pending.current) return;
    pending.current = true;
    setDeleting(true);
    setError(null);
    try {
      await removeTeam(deleteId);
      setDeleteId(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      pending.current = false;
      setDeleting(false);
    }
  }

  return (
    <Screen>
      <BrandHeader />
      <ImageBackground
        source={require("../../../assets/images/gradient.png")}
        resizeMode="stretch"
        style={{ flex: 1, backgroundColor: colors.red }}
      >
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 30 * s,
            paddingTop: 17 * s,
            paddingBottom: 20 * s,
          }}
        >
          <View
            style={{
              height: 186 * s,
              backgroundColor: "#ddd",
              borderWidth: 4 * s,
              borderColor: "#000",
              borderRadius: 55 * s,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              source={require("../../../assets/images/icon-profile.png")}
              resizeMode="contain"
              style={{ width: 166 * s, height: 166 * s }}
            />
          </View>

          <View
            style={{
              marginTop: 17 * s,
              borderWidth: 4 * s,
              borderColor: "#000",
              backgroundColor: colors.white,
              borderRadius: 56 * s,
              paddingHorizontal: 14 * s,
              paddingTop: 20 * s,
              paddingBottom: 26 * s,
              minHeight: 430 * s,
            }}
          >
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: fonts.bold,
                fontSize: 34 * s,
                color: colors.text,
                letterSpacing: -1 * s,
                marginLeft: 15 * s,
                marginBottom: 16 * s,
              }}
            >
              Meus times
            </Text>

            <RequestStatus
              loading={teamsLoading}
              error={teamsError ?? (deleteId === null ? error : null)}
              onRetry={() => void refreshTeams()}
            />

            {!teamsLoading && !teamsError && !teams.length && (
              <Text
                style={{
                  fontFamily: fonts.regular,
                  color: colors.muted,
                  textAlign: "center",
                  padding: 15 * s,
                }}
              >
                Você ainda não possui times.
              </Text>
            )}

            <View style={{ gap: 14 * s }}>
              {teams.map(t => (
                <TeamCard
                  key={t.id}
                  members={t.members}
                  variant="saved"
                  disabled={saving}
                  removing={removingIds.includes(t.id)}
                  onEdit={() => { editTeam(t); router.navigate("/criar"); }}
                  onRemove={() => remove(t.id)}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </ImageBackground>

      <Modal
        transparent
        visible={deleteId !== null}
        animationType="fade"
        onRequestClose={cancel}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            alignItems: "center",
            justifyContent: "center",
            padding: 25 * s,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 340 * s,
              backgroundColor: colors.white,
              borderRadius: 24 * s,
              padding: 24 * s,
              gap: 16 * s,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.bold,
                fontSize: 24 * s,
                color: colors.text,
                textAlign: "center",
              }}
            >
              Remover time?
            </Text>
            <Text
              style={{
                fontFamily: fonts.regular,
                fontSize: 15 * s,
                color: colors.text,
                textAlign: "center",
              }}
            >
              O time será excluído da sua conta.
            </Text>

            {error && (
              <Text
                style={{ fontFamily: fonts.regular, color: colors.red, textAlign: "center" }}
              >
                {error}
              </Text>
            )}

            <Pressable
              disabled={deleting}
              onPress={() => void confirmRemove()}
              style={{
                height: 46 * s,
                borderRadius: 24 * s,
                backgroundColor: colors.red,
                alignItems: "center",
                justifyContent: "center",
                opacity: deleting ? 0.6 : 1,
              }}
            >
              <Text style={{ fontFamily: fonts.semibold, fontSize: 16 * s, color: "#fff" }}>
                {deleting ? "Removendo..." : "Remover"}
              </Text>
            </Pressable>

            <Pressable
              disabled={deleting}
              onPress={cancel}
              style={{ height: 42 * s, alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontFamily: fonts.regular, fontSize: 16 * s, color: colors.text }}>
                Cancelar
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
