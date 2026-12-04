import { Image, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";

export function PrototypeFooter({ onTimes, onCreate }: { onTimes?: () => void; onCreate?: () => void }) {
  const { scale: s } = useDesign();
  const { email } = useAppState();

  const buttons = [
    { label: "Times montados", action: onTimes ?? (() => router.navigate("/times")) },
    { label: "Montar times", action: onCreate ?? (() => router.navigate("/criar")) },
  ];

  function renderButton(i: number) {
    return (
      <Pressable
        disabled={!email}
        onPress={buttons[i].action}
        style={{
          width: 146 * s,
          height: 42 * s,
          borderRadius: 24 * s,
          backgroundColor: colors.red,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          allowFontScaling={false}
          style={{ fontFamily: fonts.tab, fontSize: 16 * s, color: "#fff" }}
        >
          {buttons[i].label}
        </Text>
      </Pressable>
    );
  }

  return (
    <View
      style={{
        height: 101 * s,
        backgroundColor: colors.dark,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 7 * s,
      }}
    >
      {renderButton(0)}
      <Pressable
        disabled={!email}
        onPress={() => router.navigate("/home")}
        style={({ pressed }) => ({ width: 88 * s, height: 88 * s, opacity: pressed ? 0.7 : 1 })}
      >
        <Image
          source={require("../assets/images/tab-pokeball.png")}
          resizeMode="contain"
          style={{ width: 88 * s, height: 88 * s }}
        />
      </Pressable>
      {renderButton(1)}
    </View>
  );
}

export function BottomNavigation({ state, emitter, navigateToTab }: BottomTabBarProps) {
  function go(name: string) {
    const route = state.routes.find(r => r.name === name);
    if (!route) return;
    const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
    if (!event.defaultPrevented && state.routes[state.index]?.key !== route.key) {
      navigateToTab(route.key);
    }
  }

  return <PrototypeFooter onTimes={() => go("times")} onCreate={() => go("criar")} />;
}
