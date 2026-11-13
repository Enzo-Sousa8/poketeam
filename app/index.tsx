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
import { useAppState } from "@/hooks/useAppState";

export default function Login() {
  const { scale: s, height } = useDesign();
  const { email: session, signIn } = useAppState();
  const [email, setEmail] = useState("Jiaramartins@email.com");
  const [password, setPassword] = useState("123456");
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  if (session) return <Redirect href="/home" />;
  function enter() {
    if (email.trim() && password) {
      signIn(email);
      router.replace("/home");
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
              Entrar / Criar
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
                secureTextEntry
                autoCapitalize="none"
                returnKeyType="go"
                onSubmitEditing={enter}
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
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Entrar"
                disabled={!email.trim() || !password}
                onPress={enter}
                style={({ pressed }) => [
                  styles.enter,
                  {
                    marginHorizontal: 11 * s,
                    marginTop: 32 * s,
                    height: 46 * s,
                    borderRadius: 6 * s,
                    opacity: pressed ? 0.75 : 1,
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
                  Entrar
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
