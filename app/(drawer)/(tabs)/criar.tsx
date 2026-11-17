import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { colors, fonts } from "@/constants/theme";
import { pokemonById, type PokemonId } from "@/data/pokemon";
import { useDesign } from "@/hooks/useDesign";
import { errorMessage, useAppState } from "@/hooks/useAppState";
import { api } from "@/services/api";

export default function Criar() {
  const { scale: s } = useDesign();
  const {
    draft,
    selectedSlot,
    selectSlot,
    replaceSelected,
    swapMembers,
    saveDraft,
    saving,
  } = useAppState();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ id: PokemonId; name: string }[]>([]);
  const [searchLoading, setSearchLoading] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchAttempt, setSearchAttempt] = useState(0);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setSearchLoading(true);
    setSearchError(null);
    setResults([]);
    const timer = setTimeout(() => {
      api.searchPokemon(query, controller.signal)
        .then(({ pokemon }) => { if (active) setResults(pokemon); })
        .catch((error: unknown) => { if (active) setSearchError(errorMessage(error)); })
        .finally(() => { if (active) setSearchLoading(false); });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchAttempt]);

  async function save() {
    Keyboard.dismiss();
    setSaveError(null);
    try {
      await saveDraft();
      router.navigate("/meus-times");
    } catch (error) {
      setSaveError(errorMessage(error));
    }
  }
  return (
    <Screen>
      <BrandHeader tone="yellow" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 22 * s,
            paddingTop: 52 * s,
            paddingBottom: 64 * s,
          }}
        >
          <TeamCard
            members={draft}
            scale={s}
            variant="builder"
            selectedSlot={selectedSlot}
            onSelectSlot={selectSlot}
            onSwap={swapMembers}
          />
          <View style={{ marginHorizontal: 12 * s, marginTop: 60 * s }}>
            <TextInput
              accessibilityLabel="Pesquisar Pokémon"
              accessibilityHint="Filtra os Pokémon disponíveis pelo nome"
              placeholder="Pesquisar..."
              placeholderTextColor="#000"
              value={query}
              onChangeText={(value) => {
                setQuery(value);
                setResults([]);
                setSearchLoading(true);
                setSearchError(null);
              }}
              maxLength={100}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.search,
                {
                  height: 55 * s,
                  borderRadius: 21 * s,
                  fontSize: 22.79 * s,
                  paddingHorizontal: 10 * s,
                },
              ]}
            />
            <View style={{ marginHorizontal: 12 * s }}>
              <RequestStatus
                loading={searchLoading}
                error={searchError}
                onRetry={() => setSearchAttempt((attempt) => attempt + 1)}
              />
              {!searchLoading && !searchError && results.length === 0 && (
                <Text style={{ paddingVertical: 16, fontFamily: fonts.regular, color: colors.text }}>
                  Nenhum Pokémon encontrado.
                </Text>
              )}
              {results.map(({ id, name }) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={`Selecionar ${pokemonById[id].name} para posição ${selectedSlot + 1}`}
                  onPress={() => {
                    replaceSelected(id);
                    AccessibilityInfo.announceForAccessibility(
                      `${pokemonById[id].name} selecionado na posição ${selectedSlot + 1}`,
                    );
                  }}
                  style={({ pressed }) => [
                    styles.option,
                    {
                      minHeight: 41 * s,
                      paddingHorizontal: 4 * s,
                      backgroundColor: pressed
                        ? colors.gray
                        : colors.suggestion,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.regular,
                      fontSize: 19.68 * s,
                      color: colors.text,
                    }}
                  >
                    {name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saving ? "Salvando time" : "Salvar time"}
            accessibilityState={{ disabled: saving, busy: saving }}
            disabled={saving}
            onPress={save}
            style={({ pressed }) => [
              styles.save,
              {
                marginTop: 51 * s,
                width: 127 * s,
                height: 47 * s,
                borderRadius: 20 * s,
                opacity: saving || pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: fonts.regular,
                fontSize: (saving ? 18 : 27.7) * s,
                color: colors.white,
              }}
            >
              {saving ? "Salvando..." : "Salvar"}
            </Text>
          </Pressable>
          <RequestStatus error={saveError} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  search: {
    fontFamily: fonts.regular,
    color: colors.text,
    backgroundColor: colors.lightGray,
    paddingVertical: 0,
  },
  option: {
    justifyContent: "center",
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  save: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.yellow,
    minHeight: 44,
  },
});
