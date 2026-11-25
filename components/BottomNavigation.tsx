import { Pressable, StyleSheet, Text, View } from "react-native";
import { BottomTabBarProps } from "expo-router/js-tabs";
import { Icon } from "@/components/UI";
import { colors, fonts } from "@/constants/theme";

const tabs = {
  times: { label: "Times", icon: "teams" as const },
  "meus-times": { label: "Meus times", icon: "shield" as const },
  criar: { label: "Criar", icon: "plus" as const },
};

export function BottomNavigation({ state, emitter, navigateToTab }: BottomTabBarProps) {
  return (
    <View role="tablist" style={styles.bar}>
      {state.routes.map((route, index) => {
        const tab = tabs[route.name as keyof typeof tabs];
        if (!tab) return null;
        const selected = state.index === index;
        return (
          <Pressable key={route.key} accessibilityRole="tab"
            accessibilityLabel={tab.label} accessibilityState={{ selected }}
            onPress={() => {
              const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!selected && !event.defaultPrevented) navigateToTab(route.key);
            }}
            onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.65 }]}
          >
            <View style={[styles.icon, selected && styles.activeIcon]}>
              <Icon name={tab.icon} size={22} color={selected ? colors.red : colors.muted} />
            </View>
            <Text maxFontSizeMultiplier={1.2} style={[styles.label, selected && styles.activeLabel]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8, paddingBottom: 10, paddingHorizontal: 12, flexShrink: 0 },
  tab: { flex: 1, minHeight: 58, alignItems: "center", justifyContent: "center", gap: 3 },
  icon: { width: 48, height: 31, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  activeIcon: { backgroundColor: "#FDECEB" },
  label: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },
  activeLabel: { color: colors.navy, fontFamily: fonts.semibold },
});
