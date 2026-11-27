import { Image, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
const logos = {
  red: require("../assets/images/logo-red.png"),
  blue: require("../assets/images/logo-blue.png"),
  yellow: require("../assets/images/logo-yellow.png"),
};
export function BrandHeader({tone = "red", link = true}: {tone?: keyof typeof logos; link?: boolean}) {
  const {scale:s} = useDesign();
  const brand = <><Image source={logos[tone]} resizeMode="contain" style={{width:80*s,height:80*s}} />
    <Text allowFontScaling={false} style={{fontFamily:fonts.bold,color:colors.text,fontSize:44*s,letterSpacing:-1.4*s}}>PokeTeam</Text></>;
  const style = {height:125*s,flexDirection:"row" as const,alignItems:"center" as const,justifyContent:"center" as const,gap:22*s,backgroundColor:colors.white};
  return link ? <Pressable accessibilityRole="button" accessibilityLabel="Sobre o PokeTeam" onPress={()=>router.push("/sobre")} style={style}>{brand}</Pressable> : <View style={style}>{brand}</View>;
}
