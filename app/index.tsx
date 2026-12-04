import { useRef, useState } from "react";
import {
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Redirect } from "expo-router";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";
import { colors, fonts } from "@/constants/theme";

export default function Login() {
  const { scale: s, height } = useDesign();
  const { email: session, signIn } = useAppState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  if (session) return <Redirect href="/home" />;

  async function submit() {
    if (pending.current) return;
    setError(false);
    if (!email.trim() || !password) {
      setError(true);
      return;
    }
    pending.current = true;
    setBusy(true);
    Keyboard.dismiss();
    try {
      await signIn(email.trim(), password, mode);
    } catch {
      setError(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const field = {
    height: 55 * s,
    borderRadius: 20 * s,
    backgroundColor: "#d2d2d2",
    fontFamily: fonts.regular,
    fontSize: 16 * s,
    paddingHorizontal: 24 * s,
    color: colors.dark,
  };

  const label = {
    fontFamily: fonts.regular,
    fontSize: 12 * s,
    letterSpacing: 1.6 * s,
    color: colors.dark,
    marginLeft: 3 * s,
    marginBottom: 2 * s,
  };

  return (
    <ImageBackground
      source={require("../assets/images/gradient.png")}
      resizeMode="stretch"
      style={{ flex: 1, backgroundColor: colors.red }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, alignItems: "center", paddingVertical: 41 * s }}
        >
          <View
            style={{
              width: 356 * s,
              minHeight: Math.max(690 * s, height - 82 * s),
              borderWidth: 3 * s,
              borderColor: "#000",
              borderRadius: 56 * s,
              backgroundColor: colors.white,
              alignItems: "center",
              paddingHorizontal: 28 * s,
              paddingTop: 19 * s,
              paddingBottom: 70 * s,
            }}
          >
            <Image
              source={require("../assets/images/logo-login.png")}
              resizeMode="contain"
              style={{ width: 146 * s, height: 146 * s }}
            />
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: fonts.bold,
                fontSize: 46 * s,
                color: colors.text,
                marginTop: 17 * s,
                letterSpacing: -1 * s,
              }}
            >
              PokeTeam
            </Text>

            <View style={{ flex: 1, minHeight: 75 * s }} />

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 6 * s,
                width: 330 * s,
              }}
            >
              <Pressable
                disabled={busy}
                onPress={() => { setMode("login"); setError(false); }}
              >
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: fonts.bold,
                    fontSize: 45 * s,
                    color: mode === "login" ? colors.red : colors.text,
                    letterSpacing: -1.7 * s,
                    textDecorationLine: mode === "login" ? "underline" : "none",
                  }}
                >
                  Entrar
                </Text>
              </Pressable>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: fonts.bold, fontSize: 45 * s, color: colors.text }}
              >
                {" / "}
              </Text>
              <Pressable
                disabled={busy}
                onPress={() => { setMode("register"); setError(false); }}
              >
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: fonts.bold,
                    fontSize: 45 * s,
                    color: mode === "register" ? colors.red : colors.text,
                    letterSpacing: -1.7 * s,
                    textDecorationLine: mode === "register" ? "underline" : "none",
                  }}
                >
                  Criar
                </Text>
              </Pressable>
            </View>

            <Text
              style={{
                fontFamily: fonts.regular,
                fontSize: 12 * s,
                color: colors.dark,
                textAlign: "center",
                marginBottom: 18 * s,
              }}
            >
              {mode === "login"
                ? "Toque em Criar para cadastrar uma conta."
                : "Cadastro: informe um email e uma senha de 6 ou mais caracteres."}
            </Text>

            <View style={{ width: "100%" }}>
              <Text style={label}>EMAIL</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                editable={!busy}
                placeholder="Seu email"
                placeholderTextColor="#666"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                autoCorrect={false}
                style={field}
              />
              <View style={{ height: 9 * s }} />
              <Text style={label}>SENHA</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                editable={!busy}
                placeholder="******"
                placeholderTextColor="#666"
                secureTextEntry
                autoCapitalize="none"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                onSubmitEditing={() => void submit()}
                style={field}
              />
              {error && (
                <Text
                  style={{
                    fontFamily: fonts.regular,
                    color: colors.red,
                    textAlign: "center",
                    fontSize: 13 * s,
                    marginTop: 8 * s,
                  }}
                >
                  Algo deu errado. Tente novamente.
                </Text>
              )}
              <Pressable
                disabled={busy}
                onPress={() => void submit()}
                style={{
                  height: 48 * s,
                  marginHorizontal: 11 * s,
                  marginTop: 32 * s,
                  backgroundColor: colors.red,
                  borderRadius: 9 * s,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: busy ? 0.6 : 1,
                }}
              >
                <Text style={{ fontFamily: fonts.semibold, fontSize: 14 * s, color: "#fff" }}>
                  Entrar
                </Text>
              </Pressable>
            </View>

            <View style={{ flex: 0.65, minHeight: 15 * s }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}
