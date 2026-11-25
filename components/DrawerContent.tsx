import { useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { DrawerContentComponentProps, useDrawerStatus } from "expo-router/drawer";
import { router, usePathname } from "expo-router";
import { Icon } from "@/components/UI";
import { RequestStatus } from "@/components/RequestStatus";
import { WebDrawerGestures } from "@/components/WebDrawerGestures";
import { colors, fonts } from "@/constants/theme";
import { errorMessage, useAppState } from "@/hooks/useAppState";

export function DrawerContent({ navigation }: DrawerContentComponentProps) {
  const { email, displayName, teams, signOut, startNewTeam } = useAppState();
  const pathname = usePathname();
  const open = useDrawerStatus() === "open";
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const links = [
    { label: "Início", href: "/home", icon: "home" },
    { label: "Meus times", href: "/meus-times", icon: "shield" },
    { label: "Catálogo de times", href: "/times", icon: "teams" },
    { label: "Criar time", href: "/criar", icon: "plus" },
    { label: "Meu perfil", href: "/perfil", icon: "user" },
    { label: "Sobre o PokeTeam", href: "/sobre", icon: "info" },
  ] as const;
  async function leave() {
    if (pending.current) return;
    pending.current = true;
    setSigningOut(true);
    setError(null);
    try {
      await signOut();
      navigation.closeDrawer();
      router.replace("/");
    } catch (cause) { setError(errorMessage(cause)); }
    finally { pending.current = false; setSigningOut(false); }
  }
  return (
    <View style={styles.drawer} accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"} aria-hidden={!open}>
      <WebDrawerGestures navigation={navigation} open={open} />
      <View style={styles.top}>
        <View style={styles.brand}>
          <Image source={require("../assets/images/logo-red.png")} style={styles.logo} />
          <Text style={styles.wordmark}>PokeTeam<Text style={{ color: colors.red }}>.</Text></Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar menu lateral"
          onPress={() => navigation.closeDrawer()} style={styles.close}>
          <Icon name="close" size={21} color={colors.navy} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable accessibilityRole="button" accessibilityLabel="Abrir meu perfil" disabled={signingOut}
          onPress={() => { navigation.closeDrawer(); router.navigate("/perfil"); }} style={styles.profile}>
          <View style={styles.avatar}><Text style={styles.initial}>{(displayName || email || "T").charAt(0).toUpperCase()}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={1} style={styles.name}>{displayName || "Treinador"}</Text>
            <Text numberOfLines={1} style={styles.email}>{email}</Text>
          </View>
          <Icon name="chevronRight" size={18} color={colors.muted} />
        </Pressable>
        <Text style={styles.section}>SEU ESPAÇO</Text>
        <View style={{ gap: 6 }}>
          {links.map((link) => {
            const active = pathname === link.href;
            return <Pressable key={link.href} accessibilityRole="button"
              accessibilityState={{ selected: active, disabled: signingOut }} disabled={signingOut}
              onPress={() => {
                if (link.href === "/criar") startNewTeam();
                navigation.closeDrawer();
                router.navigate(link.href);
              }}
              style={({ pressed }) => [styles.link, active && styles.activeLink, pressed && { opacity: 0.65 }]}>
              <Icon name={link.icon} size={21} color={active ? colors.red : colors.muted} />
              <Text style={[styles.linkLabel, active && styles.activeLabel]}>{link.label}</Text>
              {link.href === "/meus-times" && <View style={styles.count}><Text style={styles.countText}>{teams.length}</Text></View>}
            </Pressable>;
          })}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <RequestStatus loading={signingOut} error={error} />
        <Pressable accessibilityRole="button" accessibilityLabel="Sair da conta"
          accessibilityState={{ disabled: signingOut, busy: signingOut }} disabled={signingOut}
          onPress={() => void leave()} style={styles.logout}>
          <Icon name="logout" size={20} color={colors.red} />
          <Text style={styles.logoutLabel}>{signingOut ? "Saindo..." : "Sair da conta"}</Text>
        </Pressable>
        <Text style={styles.footerLabel}>PokeTeam · Sua próxima estratégia</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  drawer: { flex: 1, backgroundColor: colors.surface },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 22, paddingRight: 12, paddingTop: 18, paddingBottom: 16 },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: { width: 28, height: 28, resizeMode: "contain" },
  wordmark: { fontFamily: fonts.bold, fontSize: 20, color: colors.navy, letterSpacing: -0.6 },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 14, backgroundColor: colors.background },
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  profile: { flexDirection: "row", alignItems: "center", gap: 11, padding: 12, backgroundColor: colors.background, borderRadius: 18, marginBottom: 28, minHeight: 80 },
  avatar: { width: 46, height: 46, borderRadius: 15, backgroundColor: colors.yellow, alignItems: "center", justifyContent: "center" },
  initial: { fontSize: 20, fontFamily: fonts.semibold, color: colors.navy },
  name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.navy },
  email: { fontFamily: fonts.regular, fontSize: 10, color: colors.muted, marginTop: 3 },
  section: { fontFamily: fonts.semibold, fontSize: 10, color: colors.muted, letterSpacing: 1.8, paddingLeft: 14, marginBottom: 12 },
  link: { minHeight: 52, borderRadius: 14, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  activeLink: { backgroundColor: "#FFF2DA" },
  linkLabel: { flex: 1, color: colors.navy, fontFamily: fonts.regular, fontSize: 13 },
  activeLabel: { fontFamily: fonts.semibold },
  count: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: colors.line, minWidth: 24, alignItems: "center" },
  countText: { fontFamily: fonts.semibold, fontSize: 10, color: colors.navy },
  footer: { borderTopColor: colors.line, borderTopWidth: 1, padding: 16 },
  logout: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: "#FDEDEC" },
  logoutLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.red },
  footerLabel: { fontFamily: fonts.regular, fontSize: 9, color: colors.muted, textAlign: "center", marginTop: 16 },
});
