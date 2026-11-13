import { useState } from "react";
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
import { colors, fonts } from "@/constants/theme";
import { pokemonById, suggestions } from "@/data/pokemon";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";

export default function Criar() {
  const { scale: s } = useDesign();
  const {
    draft,
    selectedSlot,
    selectSlot,
    replaceSelected,
    swapMembers,
    saveDraft,
  } = useAppState();
  const [query, setQuery] = useState("");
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
              accessibilityLabel="Pesquisar Pokémon, campo demonstrativo"
              accessibilityHint="A pesquisa não aplica filtros nesta etapa"
              placeholder="Pesquisar..."
              placeholderTextColor="#000"
              value={query}
              onChangeText={setQuery}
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
              {suggestions.map((id) => (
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
                    {pokemonById[id].name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Salvar time"
            onPress={() => {
              Keyboard.dismiss();
              saveDraft();
              router.navigate("/meus-times");
            }}
            style={({ pressed }) => [
              styles.save,
              {
                marginTop: 51 * s,
                width: 127 * s,
                height: 47 * s,
                borderRadius: 20 * s,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: fonts.regular,
                fontSize: 27.7 * s,
                color: colors.white,
              }}
            >
              Salvar
            </Text>
          </Pressable>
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
