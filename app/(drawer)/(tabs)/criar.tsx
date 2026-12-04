import { useEffect, useState } from "react";
import { Keyboard, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState, errorMessage } from "@/hooks/useAppState";
import { listPokemon, filterPokemon, type PokemonRecord } from "@/services/pokemon";

export default function Criar() {
  const { scale: s } = useDesign();
  const { draft, draftRevision, editingTeamId, editingSize, addPokemon, clearSlot, saveDraft, saving } = useAppState();

  const [query, setQuery] = useState("");
  const [pokemon, setPokemon] = useState<PokemonRecord[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setSearchError(null);
    listPokemon()
      .then(data => setPokemon(data))
      .catch(e => setSearchError(errorMessage(e)));
  }, [attempt]);

  useEffect(() => {
    setQuery("");
    setError(null);
  }, [draftRevision]);

  const count = draft.filter(id => id !== null).length;
  const results = filterPokemon(pokemon, query);
  const valid = count > 0 && (!editingTeamId || count === editingSize);

  async function save() {
    if (!valid || saving) return;
    Keyboard.dismiss();
    setError(null);
    try {
      await saveDraft();
      router.navigate("/meus-times");
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <Screen>
      <BrandHeader tone="yellow" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 22 * s,
          paddingTop: 51 * s,
          paddingBottom: 15 * s,
        }}
      >
        <TeamCard
          members={draft}
          variant="builder"
          disabled={saving}
          onDoubleTap={index => { clearSlot(index); setError(null); }}
        />

        <View style={{ marginTop: 59 * s, marginHorizontal: 11 * s }}>
          <TextInput
            placeholder="Pesquisar..."
            placeholderTextColor="#000"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            style={{
              height: 55 * s,
              backgroundColor: colors.lightGray,
              borderRadius: 20 * s,
              paddingHorizontal: 11 * s,
              fontSize: 22 * s,
              fontFamily: fonts.regular,
              color: colors.text,
            }}
          />

          <RequestStatus
            error={searchError}
            onRetry={() => setAttempt(n => n + 1)}
          />

          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={{
              marginHorizontal: 14 * s,
              maxHeight: 123 * s,
              backgroundColor: colors.suggestion,
            }}
          >
            {results.map(p => (
              <Pressable
                key={p.id}
                disabled={saving || draft.includes(p.id)}
                onPress={() => {
                  try {
                    addPokemon(p.id);
                    setError(null);
                    setQuery("");
                  } catch (e) {
                    setError(errorMessage(e));
                  }
                }}
                style={{
                  height: 41 * s,
                  justifyContent: "center",
                  borderBottomWidth: 1,
                  borderBottomColor: "#d8d8d8",
                  paddingHorizontal: 4 * s,
                  opacity: draft.includes(p.id) ? 0.45 : 1,
                }}
              >
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: fonts.regular, fontSize: 20 * s, color: colors.text }}
                >
                  {p.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {!searchError && !results.length && pokemon.length > 0 && (
            <Text style={{ fontFamily: fonts.regular, color: colors.muted }}>
              Nenhum Pokémon encontrado.
            </Text>
          )}
        </View>

        {error && (
          <Text
            style={{
              fontFamily: fonts.regular,
              color: colors.red,
              textAlign: "center",
              marginTop: 8 * s,
            }}
          >
            {error}
          </Text>
        )}

        <Pressable
          disabled={!valid || saving}
          onPress={() => void save()}
          style={{
            width: 127 * s,
            height: 48 * s,
            borderRadius: 21 * s,
            alignSelf: "center",
            marginTop: 51 * s,
            backgroundColor: colors.yellow,
            alignItems: "center",
            justifyContent: "center",
            opacity: valid && !saving ? 1 : 0.6,
          }}
        >
          <Text
            allowFontScaling={false}
            style={{ fontFamily: fonts.regular, fontSize: 27 * s, color: "#fff" }}
          >
            Salvar
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
