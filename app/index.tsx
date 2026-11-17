import { ComponentRef, useRef, useState } from "react";
import {
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Redirect, router } from "expo-router";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { errorMessage, useAppState } from "@/hooks/useAppState";
import { RequestStatus } from "@/components/RequestStatus";

export default function Login() {
  const { scale: s, height } = useDesign();
  const { email: session, signIn } = useAppState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  if (session) return <Redirect href="/home" />;
  async function enter() {
    if (submittingRef.current || !email.trim() || !password) return;
    if (mode === "register" && (password.length < 8 || password.length > 128)) {
      setError("A senha deve ter entre 8 e 128 caracteres.");
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      await signIn(email.trim(), password, mode);
      router.replace("/home");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }
  return (
    <KeyboardAvoidingView
      style={styles.fill}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ImageBackground
        source={require("../assets/images/gradient.png")}
        resizeMode="stretch"
        style={styles.fill}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ minHeight: height }}
        >
          <View
            style={[
              styles.panel,
              {
                marginHorizontal: 30 * s,
                marginVertical: 42 * s,
                borderRadius: 58 * s,
                minHeight: Math.max(812 * s, height - 84 * s),
                borderWidth: 3 * s,
              },
            ]}
          >
            <Image
              source={require("../assets/images/logo-login.png")}
              accessibilityLabel="PokeTeam"
              style={{
                width: 146 * s,
                height: 146 * s,
                alignSelf: "center",
                marginTop: 20 * s,
              }}
            />
            <Text
              maxFontSizeMultiplier={1.15}
              style={[
                styles.bold,
                {
                  fontSize: 47.65 * s,
                  textAlign: "center",
                  marginTop: 14 * s,
                  lineHeight: 72 * s,
                },
              ]}
            >
              PokeTeam
            </Text>
            <Text
              maxFontSizeMultiplier={1.15}
              style={[
                styles.bold,
                {
                  fontSize: 47.65 * s,
                  textAlign: "center",
                  marginTop: 98 * s,
                  lineHeight: 72 * s,
                },
              ]}
            >
              {mode === "register" ? "Criar conta" : "Entrar"}
            </Text>
            <View style={{ marginHorizontal: 29 * s, marginTop: 38 * s }}>
              <Text
                nativeID="email-label"
                style={[
                  styles.label,
                  { fontSize: 12.4 * s, letterSpacing: 1.5 * s },
                ]}
              >
                EMAIL
              </Text>
              <TextInput
                accessibilityLabel="Email"
                aria-labelledby="email-label"
                value={email}
                onChangeText={setEmail}
                editable={!submitting}
                maxLength={254}
                autoComplete="email"
                placeholder="Seu email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                style={[
                  styles.input,
                  {
                    height: 55 * s,
                    borderRadius: 20 * s,
                    paddingHorizontal: 23 * s,
                    fontSize: 16.14 * s,
                    marginTop: 5 * s,
                  },
                ]}
              />
              <Text
                nativeID="password-label"
                style={[
                  styles.label,
                  {
                    fontSize: 12.4 * s,
                    letterSpacing: 1.5 * s,
                    marginTop: 8 * s,
                  },
                ]}
              >
                SENHA
              </Text>
              <TextInput
                ref={passwordRef}
                accessibilityLabel="Senha"
                aria-labelledby="password-label"
                value={password}
                onChangeText={setPassword}
                editable={!submitting}
                maxLength={128}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                secureTextEntry
                autoCapitalize="none"
                returnKeyType="go"
                onSubmitEditing={() => void enter()}
                style={[
                  styles.input,
                  {
                    height: 55 * s,
                    borderRadius: 20 * s,
                    paddingHorizontal: 23 * s,
                    fontSize: 16.14 * s,
                    marginTop: 5 * s,
                  },
                ]}
              />
              {mode === "register" && (
                <Text style={[styles.label, { fontSize: 12 * s, marginTop: 8 * s }]}>
                  Use uma senha de 8 a 128 caracteres.
                </Text>
              )}
              <RequestStatus loading={submitting} error={error} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={mode === "register" ? "Criar conta" : "Entrar"}
                accessibilityState={{ disabled: submitting || !email.trim() || !password, busy: submitting }}
                disabled={submitting || !email.trim() || !password}
                onPress={() => void enter()}
                style={({ pressed }) => [
                  styles.enter,
                  {
                    marginHorizontal: 11 * s,
                    marginTop: 32 * s,
                    height: 46 * s,
                    borderRadius: 6 * s,
                    opacity: submitting || !email.trim() || !password ? 0.5 : pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.semibold,
                    fontSize: 14.47 * s,
                    color: colors.white,
                  }}
                >
                  {submitting ? "Aguarde..." : mode === "register" ? "Criar conta" : "Entrar"}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={submitting}
                onPress={() => {
                  setMode((current) => current === "login" ? "register" : "login");
                  setError(null);
                }}
                style={{ alignItems: "center", justifyContent: "center", minHeight: 48, marginTop: 12 * s, marginBottom: 20 * s }}
              >
                <Text style={{ color: colors.red, fontFamily: fonts.semibold, fontSize: 14 * s }}>
                  {mode === "register" ? "Já tenho conta" : "Criar conta"}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { backgroundColor: colors.white, borderColor: colors.black },
  bold: { fontFamily: fonts.bold, color: colors.text },
  label: { fontFamily: fonts.regular, color: colors.dark },
  input: {
    backgroundColor: colors.gray,
    fontFamily: fonts.regular,
    color: "#545454",
    paddingVertical: 0,
  },
  enter: {
    backgroundColor: colors.red,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
});
