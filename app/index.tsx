import { useRef, useState, type ComponentRef } from "react";
import {
  Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { Redirect, router } from "expo-router";
import { Button, Field, Icon } from "@/components/UI";
import { RequestStatus } from "@/components/RequestStatus";
import { colors, fonts } from "@/constants/theme";
import { errorMessage, useAppState } from "@/hooks/useAppState";

export default function Login() {
  const { email: session, signIn } = useAppState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  if (session) return <Redirect href="/home" />;

  async function enter() {
    if (pending.current || !email.trim() || !password) return;
    if (mode === "register" && (password.length < 8 || password.length > 128)) {
      setError("A senha deve ter entre 8 e 128 caracteres.");
      return;
    }
    pending.current = true;
    setSubmitting(true);
    setError(null);
    Keyboard.dismiss();
    try {
      await signIn(email.trim(), password, mode);
      router.replace("/home");
    } catch (cause) { setError(errorMessage(cause)); }
    finally { pending.current = false; setSubmitting(false); }
  }

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <Image source={require("../assets/images/logo-red.png")} style={styles.brandLogo} />
          <Text style={styles.wordmark}>PokeTeam<Text style={{ color: colors.red }}>.</Text></Text>
        </View>
        <View style={styles.hero}>
          <View style={styles.emblem}>
            <View style={styles.emblemRing} />
            <Image source={require("../assets/images/logo-red.png")} accessibilityLabel="Pokébola PokeTeam" style={styles.heroLogo} />
            <View style={styles.heroBadge}><Icon name="star" size={16} color={colors.navy} /></View>
          </View>
          <Text style={styles.eyebrow}>SEU TIME. SUA ESTRATÉGIA.</Text>
          <Text accessibilityRole="header" style={styles.heroTitle}>Grandes times{"\n"}começam com você.</Text>
          <Text style={styles.heroCopy}>Monte, organize e encontre inspiração{"\n"}para o seu próximo time de Pokémon.</Text>
        </View>

        <View style={styles.form}>
          <View style={{ gap: 5, marginBottom: 22 }}>
            <Text accessibilityRole="header" style={styles.formTitle}>{mode === "register" ? "Crie sua conta" : "Bom ter você por aqui"}</Text>
            <Text style={styles.formCopy}>{mode === "register" ? "Um espaço para guardar suas melhores ideias." : "Entre para continuar sua jornada."}</Text>
          </View>
          <View style={{ gap: 17 }}>
            <Field label="Email" placeholder="voce@exemplo.com" value={email} onChangeText={setEmail}
              editable={!submitting} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
              autoComplete="email" maxLength={254} returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()} />
            <View style={{ gap: 8 }}>
              <Text style={styles.label}>Senha</Text>
              <View style={styles.passwordRow}>
                <TextInput ref={passwordRef} accessibilityLabel="Senha" placeholder={mode === "register" ? "Pelo menos 8 caracteres" : "Sua senha"}
                  placeholderTextColor={colors.muted} value={password} onChangeText={setPassword}
                  secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  maxLength={128} editable={!submitting} returnKeyType="go" onSubmitEditing={() => void enter()}
                  style={styles.passwordInput} />
                <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  accessibilityState={{ selected: showPassword }} disabled={submitting}
                  onPress={() => setShowPassword((shown) => !shown)} style={styles.showPassword}>
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={20} color={colors.muted} />
                </Pressable>
              </View>
              {mode === "register" && <Text style={styles.hint}>Use entre 8 e 128 caracteres.</Text>}
            </View>
          </View>
          <RequestStatus error={error} />
          <Button title={mode === "register" ? "Criar conta" : "Entrar"} icon="arrowRight"
            loading={submitting} disabled={!email.trim() || !password} onPress={() => void enter()} style={{ marginTop: 22 }} />
          <View style={styles.switchRow}>
            <Text style={styles.switchCopy}>{mode === "register" ? "Já faz parte do time?" : "É sua primeira vez?"}</Text>
            <Pressable accessibilityRole="button" disabled={submitting}
              accessibilityLabel={mode === "register" ? "Já tenho conta" : "Criar conta"}
              onPress={() => { setMode((current) => current === "login" ? "register" : "login"); setError(null); }}
              style={styles.switchButton}>
              <Text style={styles.switchLabel}>{mode === "register" ? "Entrar" : "Criar conta"}</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.bottomNote}>
          <Icon name="shield" size={14} color={colors.muted} />
          <Text style={styles.note}>Seus times salvos, sempre na sua conta.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: 22, paddingTop: 26, paddingBottom: 26 },
  brand: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  brandLogo: { width: 29, height: 29, resizeMode: "contain" },
  wordmark: { color: colors.navy, fontFamily: fonts.bold, fontSize: 22, letterSpacing: -0.6 },
  hero: { alignItems: "center", paddingTop: 25, paddingBottom: 28 },
  emblem: { width: 106, height: 106, borderRadius: 36, backgroundColor: "#FFF0CD", alignItems: "center", justifyContent: "center", marginBottom: 21 },
  emblemRing: { position: "absolute", width: 82, height: 82, borderRadius: 41, borderWidth: 1, borderColor: "#F4DBA5", transform: [{ rotate: "-12deg" }] },
  heroLogo: { width: 73, height: 73, resizeMode: "contain" },
  heroBadge: { position: "absolute", right: -7, bottom: 8, width: 31, height: 31, backgroundColor: colors.yellow, borderRadius: 11, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: colors.background, transform: [{ rotate: "12deg" }] },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 9, color: colors.muted, letterSpacing: 1.8, textAlign: "center", marginBottom: 9 },
  heroTitle: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 35, color: colors.navy, textAlign: "center", letterSpacing: -0.8 },
  heroCopy: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 20, color: colors.muted, textAlign: "center", marginTop: 10 },
  form: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 24, padding: 22, shadowColor: colors.navy, shadowOpacity: 0.035, shadowRadius: 18, shadowOffset: { width: 0, height: 5 }, elevation: 1 },
  formTitle: { fontFamily: fonts.semibold, fontSize: 19, color: colors.navy, letterSpacing: -0.4 },
  formCopy: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 18, color: colors.muted },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.navy },
  passwordRow: { flexDirection: "row", alignItems: "center", minHeight: 50, borderWidth: 1, borderColor: colors.line, borderRadius: 14, backgroundColor: colors.surface },
  passwordInput: { flex: 1, minWidth: 0, minHeight: 50, paddingVertical: 12, paddingLeft: 15, fontFamily: fonts.regular, fontSize: 14, color: colors.navy },
  showPassword: { width: 44, minHeight: 48, alignItems: "center", justifyContent: "center" },
  hint: { fontFamily: fonts.regular, fontSize: 10, color: colors.muted },
  switchRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: 5, marginTop: 8 },
  switchCopy: { color: colors.muted, fontFamily: fonts.regular, fontSize: 10 },
  switchButton: { minHeight: 44, justifyContent: "center", paddingHorizontal: 3 },
  switchLabel: { fontFamily: fonts.semibold, fontSize: 11, color: colors.red },
  bottomNote: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 23 },
  note: { fontFamily: fonts.regular, fontSize: 9, color: colors.muted },
});
