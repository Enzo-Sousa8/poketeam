import { useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { colors, fonts } from "@/constants/theme";
import { pokemonById } from "@/data/pokemon";
import type { Slot } from "@/data/teams";
import { Button, Icon } from "@/components/UI";

export type TeamCardProps = {
  members: Slot[];
  name?: string;
  eyebrow?: string;
  scale?: number;
  variant?: "saved" | "catalogue" | "builder";
  actions?: ReactNode;
  onRemove?: () => void;
  removing?: boolean;
  disabled?: boolean;
  selectedSlot?: number;
  onSelectSlot?: (index: number) => void;
  onSwap?: (from: number, to: number) => void;
};

type SlotProps = {
  member: Slot;
  index: number;
  columnStride: number;
  rowStride: number;
  builder: boolean;
  selected: boolean;
  disabled: boolean;
  onSelect?: (index: number) => void;
  onSwap?: (from: number, to: number) => void;
  onDraggingChange: (index: number | null) => void;
};

function PokemonSlot({ member, index, columnStride, rowStride, builder, selected, disabled, onSelect, onSwap, onDraggingChange }: SlotProps) {
  const pokemon = member === null ? undefined : pokemonById[member];
  const translation = useRef(new Animated.ValueXY()).current;
  const enlargement = useRef(new Animated.Value(1)).current;
  const [dragging, setDragging] = useState(false);
  const pan = useMemo(() => Gesture.Pan()
    .enabled(Boolean(onSwap) && !disabled)
    .activateAfterLongPress(250)
    .runOnJS(true)
    .onStart(() => {
      setDragging(true);
      onDraggingChange(index);
      onSelect?.(index);
      Animated.timing(enlargement, { toValue: 1.05, duration: 100, useNativeDriver: false }).start();
    })
    .onUpdate(({ translationX, translationY }) => translation.setValue({ x: translationX, y: translationY }))
    .onEnd(({ translationX, translationY }) => {
      const column = Math.max(0, Math.min(2, Math.round(index % 3 + translationX / columnStride)));
      const row = Math.max(0, Math.min(1, Math.round(Math.floor(index / 3) + translationY / rowStride)));
      if (row * 3 + column !== index) onSwap?.(index, row * 3 + column);
    })
    .onFinalize(() => {
      translation.setValue({ x: 0, y: 0 });
      Animated.timing(enlargement, { toValue: 1, duration: 100, useNativeDriver: false }).start();
      setDragging(false);
      onDraggingChange(null);
    }), [columnStride, disabled, enlargement, index, onDraggingChange, onSelect, onSwap, rowStride, translation]);

  const tile = <Animated.View style={[
    styles.tile,
    { height: builder ? 112 : 100, zIndex: dragging ? 20 : 0, backgroundColor: selected && builder ? "#FFF3EF" : colors.background,
      borderColor: selected && builder ? colors.red : "transparent",
      transform: [{ translateX: translation.x }, { translateY: translation.y }, { scale: enlargement }] },
  ]}>
    <Pressable
      style={styles.tilePressable}
      disabled={!onSelect || disabled}
      onPress={() => onSelect?.(index)}
      accessible
      accessibilityRole={onSelect ? "button" : "image"}
      accessibilityLabel={`${pokemon?.name ?? "Vazio"}, posição ${index + 1}`}
      accessibilityHint={onSelect ? (onSwap ? "Toque para selecionar. Segure e arraste para trocar de posição." : "Toque para selecionar.") : undefined}
      accessibilityState={onSelect ? { selected, disabled } : undefined}
      accessibilityActions={onSwap ? [
        { name: "move_previous", label: "Mover para a posição anterior" },
        { name: "move_next", label: "Mover para a próxima posição" },
      ] : undefined}
      onAccessibilityAction={({ nativeEvent: { actionName } }) => {
        if (disabled) return;
        if (actionName === "move_previous" && index > 0) onSwap?.(index, index - 1);
        if (actionName === "move_next" && index < 5) onSwap?.(index, index + 1);
      }}
    >
      {builder && <Text style={[styles.position, selected && { color: colors.red }]}>{String(index + 1).padStart(2, "0")}</Text>}
      {pokemon ? <Image source={pokemon.image} resizeMode="contain" accessible={false} style={styles.sprite} /> : <Icon name="plus" size={28} color={colors.muted} />}
      <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.pokemonName, selected && builder && { color: colors.red }]}>{pokemon?.name ?? "Vazio"}</Text>
    </Pressable>
  </Animated.View>;
  return <View style={styles.slot}>{onSwap ? <GestureDetector gesture={pan}>{tile}</GestureDetector> : tile}</View>;
}

export function TeamCard({ members, name, eyebrow, variant = "catalogue", actions, onRemove, removing = false, disabled = false, selectedSlot, onSelectSlot, onSwap }: TeamCardProps) {
  const [width, setWidth] = useState(340);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const builder = variant === "builder";
  const columnStride = Math.max(1, (width - 32 - 16) / 3 + 8);
  return <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)} style={styles.card}>
    {(name || eyebrow) && <View style={styles.cardHeading}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
        {name && <Text accessibilityRole="header" style={styles.teamName}>{name}</Text>}
      </View>
      <View style={styles.count}><Icon name="teams" size={14} color={colors.muted} /><Text style={styles.countText}>{members.filter(id => id !== null).length}</Text></View>
    </View>}
    {[0, 1].map((row) => <View key={row} style={[styles.row, { marginTop: row ? 8 : 0, zIndex: draggingIndex !== null && Math.floor(draggingIndex / 3) === row ? 30 : 2 - row }]}>
      {Array.from({length: 3}, (_, column) => members[row * 3 + column] ?? null).map((member, column) => <PokemonSlot
        key={row * 3 + column} member={member} index={row * 3 + column}
        columnStride={columnStride} rowStride={builder ? 120 : 108} builder={builder}
        selected={selectedSlot === row * 3 + column} disabled={disabled}
        onSelect={builder && (onSwap || member !== null) ? onSelectSlot : undefined} onSwap={builder ? onSwap : undefined}
        onDraggingChange={setDraggingIndex}
      />)}
    </View>)}
    {(actions || onRemove) && <View style={styles.actions}>{actions ?? <Button title="Excluir time" icon="trash" variant="danger" onPress={() => onRemove?.()} loading={removing} disabled={disabled} />}</View>}
  </View>;
}

export default TeamCard;
const styles = StyleSheet.create({
  card: { width: "100%", padding: 16, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, shadowColor: "#22324C", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.035, shadowRadius: 12, elevation: 1 },
  cardHeading: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 10, color: colors.muted, letterSpacing: 1.1, marginBottom: 3 },
  teamName: { fontFamily: fonts.semibold, color: colors.navy, fontSize: 17, lineHeight: 24 },
  count: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 5, paddingHorizontal: 8, backgroundColor: colors.background, borderRadius: 8 },
  countText: { fontFamily: fonts.semibold, color: colors.muted, fontSize: 11 },
  row: { flexDirection: "row", gap: 8 },
  slot: { flex: 1, minWidth: 0 },
  tile: { borderRadius: 13, borderWidth: 2 },
  tilePressable: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 2 },
  sprite: { width: 55, height: 57, marginBottom: 5 },
  pokemonName: { fontFamily: fonts.semibold, fontSize: 10, color: colors.navy, maxWidth: "100%" },
  position: { position: "absolute", top: 4, left: 6, fontFamily: fonts.semibold, fontSize: 9, color: colors.muted },
  actions: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: 16, paddingTop: 14 },
});
