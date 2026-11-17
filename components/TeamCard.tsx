import { useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

import { colors, fonts } from "../constants/theme";
import { pokemonById, type PokemonId } from "../data/pokemon";

// Visible sizes measured from the prototype after trimming transparent margins.
const spriteSizes: Record<PokemonId, readonly [number, number]> = {
  landorus: [55.09, 55.09],
  incineroar: [59.83, 64.37],
  tornadus: [52.11, 54.52],
  machamp: [51.8, 68.86],
  buzzwole: [52.13, 67.24],
  rillaboom: [56.78, 59.21],
  pikachu: [51.95, 56.2],
  golem: [69.18, 53.54],
  gengar: [58, 59.24],
};

export type TeamCardProps = {
  members: PokemonId[];
  scale?: number;
  variant?: "saved" | "catalogue" | "builder";
  onRemove?: () => void;
  removing?: boolean;
  selectedSlot?: number;
  onSelectSlot?: (index: number) => void;
  onSwap?: (from: number, to: number) => void;
};

type SlotProps = {
  member: PokemonId;
  index: number;
  scale: number;
  columnStride: number;
  selected: boolean;
  onSelect?: (index: number) => void;
  onSwap?: (from: number, to: number) => void;
};

function PokemonSlot({
  member,
  index,
  scale,
  columnStride,
  selected,
  onSelect,
  onSwap,
}: SlotProps) {
  const pokemon = pokemonById[member];
  const translation = useRef(new Animated.ValueXY()).current;
  const enlargement = useRef(new Animated.Value(1)).current;
  const [dragging, setDragging] = useState(false);

  // Gesture Handler callbacks run on JS because this feedback uses RN Animated.
  const pan = useMemo(
    () =>
      Gesture.Pan()
        .enabled(Boolean(onSwap))
        .activateAfterLongPress(250)
        .runOnJS(true)
        .onStart(() => {
          setDragging(true);
          onSelect?.(index);
          Animated.timing(enlargement, {
            toValue: 1.08,
            duration: 120,
            useNativeDriver: false,
          }).start();
        })
        .onUpdate(({ translationX, translationY }) => {
          translation.setValue({ x: translationX, y: translationY });
        })
        .onEnd(({ translationX, translationY }) => {
          const column = Math.max(
            0,
            Math.min(2, Math.round((index % 3) + translationX / columnStride)),
          );
          const row = Math.max(
            0,
            Math.min(
              1,
              Math.round(Math.floor(index / 3) + translationY / (90 * scale)),
            ),
          );
          const destination = row * 3 + column;
          if (destination !== index) onSwap?.(index, destination);
        })
        .onFinalize(() => {
          translation.setValue({ x: 0, y: 0 });
          Animated.timing(enlargement, {
            toValue: 1,
            duration: 120,
            useNativeDriver: false,
          }).start();
          setDragging(false);
        }),
    [columnStride, enlargement, index, onSelect, onSwap, scale, translation],
  );

  const tile = (
    <Animated.View
      style={[
        styles.tile,
        {
          width: 75 * scale,
          height: 75 * scale,
          borderRadius: 18 * scale,
          zIndex: dragging ? 10 : 0,
          transform: [
            { translateX: translation.x },
            { translateY: translation.y },
            { scale: enlargement },
          ],
        },
      ]}
    >
      <Pressable
        style={styles.tilePressable}
        disabled={!onSelect}
        onPress={() => onSelect?.(index)}
        accessible
        accessibilityRole={onSelect ? "button" : "image"}
        accessibilityLabel={`${pokemon.name}, posição ${index + 1}`}
        accessibilityHint={
          onSelect
            ? "Toque para selecionar. Segure e arraste para trocar a posição."
            : undefined
        }
        accessibilityState={onSelect ? { selected } : undefined}
        accessibilityActions={
          onSwap
            ? [
                {
                  name: "move_previous",
                  label: "Mover para a posição anterior",
                },
                { name: "move_next", label: "Mover para a próxima posição" },
              ]
            : undefined
        }
        onAccessibilityAction={({ nativeEvent: { actionName } }) => {
          if (actionName === "move_previous" && index > 0)
            onSwap?.(index, index - 1);
          if (actionName === "move_next" && index < 5)
            onSwap?.(index, index + 1);
        }}
      >
        <Image
          source={pokemon.image}
          resizeMode="contain"
          accessible={false}
          style={{
            width: spriteSizes[member][0] * scale,
            height: spriteSizes[member][1] * scale,
          }}
        />
        {selected && onSelect ? (
          <View
            pointerEvents="none"
            style={[
              styles.selection,
              { borderRadius: 18 * scale, borderWidth: 2 * scale },
            ]}
          />
        ) : null}
      </Pressable>
    </Animated.View>
  );

  return onSwap ? (
    <GestureDetector gesture={pan}>{tile}</GestureDetector>
  ) : (
    tile
  );
}

export function TeamCard({
  members,
  scale = 1,
  variant = "catalogue",
  onRemove,
  removing = false,
  selectedSlot,
  onSelectSlot,
  onSwap,
}: TeamCardProps) {
  const [width, setWidth] = useState(370 * scale);
  const isBuilder = variant === "builder";
  const backgroundColor = isBuilder
    ? colors.yellow
    : variant === "saved"
      ? colors.savedBlue
      : colors.blue;
  const columnStride = Math.max(1, (width - 107 * scale) / 2);

  return (
    <View
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={[
        styles.card,
        {
          backgroundColor,
          height: (variant === "saved" ? 228 : 200) * scale,
          borderRadius: 20 * scale,
          paddingHorizontal: 16 * scale,
          paddingTop: 16 * scale,
        },
      ]}
    >
      {[0, 1].map((row) => (
        <View
          key={row}
          style={[
            styles.row,
            { marginTop: row ? 15 * scale : 0, zIndex: 2 - row },
          ]}
        >
          {members.slice(row * 3, row * 3 + 3).map((member, column) => {
            const index = row * 3 + column;
            return (
              <PokemonSlot
                key={index}
                member={member}
                index={index}
                scale={scale}
                columnStride={columnStride}
                selected={selectedSlot === index}
                onSelect={isBuilder ? onSelectSlot : undefined}
                onSwap={isBuilder ? onSwap : undefined}
              />
            );
          })}
        </View>
      ))}
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={removing ? "Removendo este time" : "Remover este time"}
          accessibilityState={{ disabled: removing, busy: removing }}
          disabled={removing}
          onPress={onRemove}
          hitSlop={{ top: 5, bottom: 5 }}
          style={({ pressed }) => [
            styles.remove,
            {
              right: 6 * scale,
              bottom: 2 * scale,
              width: 120 * scale,
              height: 34 * scale,
              borderRadius: 20 * scale,
              borderWidth: 4 * scale,
              opacity: removing || pressed ? 0.75 : 1,
            },
          ]}
        >
          <Text
            style={[
              styles.removeText,
              {
                fontSize: 11 * scale,
                letterSpacing: 1.5 * scale,
              },
            ]}
          >
            {removing ? "REMOVENDO" : "REMOVER"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default TeamCard;

const styles = StyleSheet.create({
  card: { width: "100%" },
  row: { flexDirection: "row", justifyContent: "space-between" },
  tile: { backgroundColor: colors.white },
  tilePressable: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  selection: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderColor: "#ad8b00",
  },
  remove: {
    position: "absolute",
    backgroundColor: colors.red,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  removeText: { fontFamily: fonts.regular, color: colors.white },
});
