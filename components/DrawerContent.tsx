import { useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  DrawerContentComponentProps,
  useDrawerStatus,
} from "expo-router/drawer";
import { router } from "expo-router";
import { colors, fonts } from "@/constants/theme";
import { errorMessage, useAppState } from "@/hooks/useAppState";
import { useDesign } from "@/hooks/useDesign";
import { RequestStatus } from "@/components/RequestStatus";

export function DrawerContent({ navigation }: DrawerContentComponentProps) {
  const { scale: s } = useDesign();
  const { signOut } = useAppState();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const signingOutRef = useRef(false);
  async function leave() {
    if (signingOutRef.current) return;
    signingOutRef.current = true;
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOut();
      navigation.closeDrawer();
      router.replace("/");
    } catch (error) {
      setSignOutError(errorMessage(error));
    } finally {
      signingOutRef.current = false;
      setSigningOut(false);
    }
  }
  const open = useDrawerStatus() === "open";
  const links = [
    { label: "Perfil", href: "/meus-times" },
    { label: "Home", href: "/home" },
    { label: "Times", href: "/times" },
    { label: "Criar", href: "/criar" },
  ] as const;
  return (
    <View
      style={styles.drawer}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
      aria-hidden={!open}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sobre o PokeTeam"
        disabled={signingOut}
        onPress={() => {
          navigation.closeDrawer();
          router.push("/sobre");
        }}
        style={[
          styles.brand,
          {
            marginLeft: 32 * s,
            marginTop: 32 * s,
            marginBottom: 38 * s,
            gap: 16 * s,
          },
        ]}
      >
        <Image
          source={require("../assets/images/logo-red.png")}
          style={{ width: 59 * s, height: 59 * s }}
        />
        <Text
          maxFontSizeMultiplier={1.2}
          style={[styles.brandTitle, { fontSize: 32 * s }]}
        >
          PokeTeam
        </Text>
      </Pressable>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 14 * s }}>
        {links.map(({ label, href }) => (
          <Pressable
            key={href}
            accessibilityRole="button"
            disabled={signingOut}
            onPress={() => {
              navigation.closeDrawer();
              router.navigate(href);
            }}
            style={{ minHeight: 76 * s, justifyContent: "center" }}
          >
            <Text style={[styles.item, { fontSize: 32 * s }]}>{label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <RequestStatus loading={signingOut} error={signOutError} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sair"
        accessibilityState={{ disabled: signingOut, busy: signingOut }}
        disabled={signingOut}
        onPress={() => void leave()}
        style={{
          alignSelf: "center",
          marginBottom: 30 * s,
          minHeight: 48,
          justifyContent: "center",
        }}
      >
        <Text style={[styles.exit, { fontSize: 32 * s }]}>{signingOut ? "Saindo..." : "Sair"}</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  drawer: { flex: 1, backgroundColor: colors.lightGray },
  brand: { flexDirection: "row", alignItems: "center" },
  brandTitle: { fontFamily: fonts.bold, color: colors.text },
  item: { fontFamily: fonts.regular, color: colors.dark },
  exit: {
    fontFamily: fonts.regular,
    color: colors.red,
    textDecorationLine: "underline",
  },
});
