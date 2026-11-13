import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";

export default function NotFound() {
  const { scale: s } = useDesign();
  const { email } = useAppState();
  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <BrandHeader drawer={false} />
      <ScrollView
        contentContainerStyle={{
          paddingTop: 166 * s,
          alignItems: "center",
          paddingBottom: 45 * s,
        }}
      >
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: 20 * s }}
        >
          <Image
            source={require("../assets/images/error-404.png")}
            style={{ width: 166 * s, height: 126 * s }}
            resizeMode="contain"
          />
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: fonts.bold,
              fontSize: 68 * s,
              color: colors.text,
            }}
          >
            404
          </Text>
        </View>
        <Text
          style={{
            fontFamily: fonts.regular,
            fontSize: 27.3 * s,
            color: colors.text,
            marginTop: 20 * s,
          }}
        >
          Página não encontrada
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Página inicial"
          onPress={() => router.replace(email ? "/home" : "/")}
          style={[
            styles.button,
            {
              width: 302 * s,
              height: 84 * s,
              borderRadius: 45 * s,
              marginTop: 44 * s,
            },
          ]}
        >
          <Text
            style={{
              fontFamily: fonts.regular,
              fontSize: 32 * s,
              color: colors.dark,
            }}
          >
            Página Inicial
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.coral,
    borderWidth: 4,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
});
