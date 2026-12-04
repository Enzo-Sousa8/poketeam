import { Image, Text, View } from "react-native";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";

const logos = {
  red: require("../assets/images/logo-red.png"),
  blue: require("../assets/images/logo-blue.png"),
  yellow: require("../assets/images/logo-yellow.png"),
};

export function BrandHeader({ tone = "red" }: { tone?: keyof typeof logos }) {
  const { scale: s } = useDesign();

  return (
    <View
      style={{
        height: 125 * s,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 22 * s,
        backgroundColor: colors.white,
      }}
    >
      <Image
        source={logos[tone]}
        resizeMode="contain"
        style={{ width: 80 * s, height: 80 * s }}
      />
      <Text
        allowFontScaling={false}
        style={{
          fontFamily: fonts.bold,
          color: colors.text,
          fontSize: 44 * s,
          letterSpacing: -1.4 * s,
        }}
      >
        PokeTeam
      </Text>
    </View>
  );
}
