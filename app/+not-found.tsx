import { Image,Pressable,Text,View } from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { colors,fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";
export default function NotFound(){
  const {scale:s}=useDesign();const {email}=useAppState();
  return <View style={{flex:1,backgroundColor:colors.white}}>
    <BrandHeader link={false}/>
    <View style={{alignItems:"center",marginTop:165*s}}>
      <View style={{flexDirection:"row",alignItems:"center",gap:21*s}}>
        <Image source={require("../assets/images/error-404.png")} resizeMode="contain" style={{width:165*s,height:125*s}}/>
        <Text allowFontScaling={false} style={{fontFamily:fonts.bold,fontSize:68*s,color:colors.text,letterSpacing:2*s}}>404</Text>
      </View>
      <Text allowFontScaling={false} style={{fontFamily:fonts.regular,fontSize:27*s,color:colors.text,marginTop:21*s}}>Página não encontrada</Text>
      <Pressable accessibilityRole="button" onPress={()=>router.replace(email?"/home":"/")} style={{width:302*s,height:84*s,borderRadius:50*s,borderWidth:4*s,borderColor:colors.gray,backgroundColor:colors.coral,alignItems:"center",justifyContent:"center",marginTop:44*s}}>
        <Text allowFontScaling={false} style={{fontFamily:fonts.regular,fontSize:33*s,color:colors.dark}}>Página Inicial</Text>
      </Pressable>
    </View>
  </View>;
}
