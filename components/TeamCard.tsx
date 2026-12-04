import { Image, Pressable, Text, View, Animated } from "react-native";
import { useRef, useEffect } from "react";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { pokemonById } from "@/data/pokemon";
import type { Slot } from "@/data/teams";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";

type Props = {
  members: readonly Slot[];
  variant?: "saved" | "catalogue" | "builder";
  onEdit?: () => void;
  onRemove?: () => void;
  onDoubleTap?: (index: number) => void;
  disabled?: boolean;
  removing?: boolean;
};

function Tile({
  id,
  index,
  onDoubleTap,
  disabled,
  s,
  size,
}: {
  id: Slot;
  index: number;
  onDoubleTap?: (index: number) => void;
  disabled?: boolean;
  s: number;
  size: number;
}) {
  const pokemon = id === null ? undefined : pokemonById[id];
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!pokemon) return;
    scale.setValue(0.9);
    Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }).start();
    return () => scale.stopAnimation();
  }, [id, scale]);

  const gesture = Gesture.Tap()
    .numberOfTaps(2)
    .maxDelay(300)
    .enabled(Boolean(onDoubleTap && pokemon && !disabled))
    .runOnJS(true)
    .onEnd((_event, success) => { if (success) onDoubleTap?.(index); });

  const tile = (
    <View
      style={{
        width: size * s,
        height: 75 * s,
        borderRadius: 19 * s,
        backgroundColor: colors.white,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {pokemon && (
        <Animated.Image
          source={pokemon.image}
          resizeMode="contain"
          style={{ width: 62 * s, height: 65 * s, transform: [{ scale }] }}
        />
      )}
    </View>
  );

  return onDoubleTap ? <GestureDetector gesture={gesture}>{tile}</GestureDetector> : tile;
}

export function TeamCard({ members, variant = "catalogue", onEdit, onRemove, onDoubleTap, disabled, removing }: Props) {
  const { scale: s } = useDesign();
  const saved = variant === "saved";
  const builder = variant === "builder";
  const size = saved ? 70 : 75;

  const grid = (
    <View style={{ gap: 16 * s }}>
      {[0, 1].map(row => (
        <View key={row} style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {[0, 1, 2].map(col => (
            <Tile
              key={col}
              id={members[row * 3 + col] ?? null}
              index={row * 3 + col}
              onDoubleTap={builder ? onDoubleTap : undefined}
              disabled={disabled}
              s={s}
              size={size}
            />
          ))}
        </View>
      ))}
    </View>
  );

  return (
    <View
      style={{
        backgroundColor: builder ? colors.yellow : saved ? colors.savedBlue : colors.blue,
        borderRadius: 19 * s,
        paddingHorizontal: 16 * s,
        paddingVertical: 16 * s,
      }}
    >
      {onEdit ? (
        <Pressable disabled={disabled || removing} onPress={onEdit}>
          {grid}
        </Pressable>
      ) : grid}

      {onRemove && (
        <Pressable
          disabled={disabled || removing}
          onPress={onRemove}
          style={{
            alignSelf: "flex-end",
            marginTop: 7 * s,
            backgroundColor: colors.red,
            borderColor: colors.gray,
            borderWidth: 4 * s,
            borderRadius: 21 * s,
            width: 122 * s,
            height: 34 * s,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            allowFontScaling={false}
            style={{ color: "#fff", fontFamily: fonts.regular, fontSize: 12 * s, letterSpacing: 1.5 * s }}
          >
            {removing ? "..." : "REMOVER"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export default TeamCard;
