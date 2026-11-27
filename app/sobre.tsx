import { Pressable,ScrollView,Text,View } from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { PrototypeFooter } from "@/components/BottomNavigation";
import { colors,fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";
export default function Sobre(){
  const {scale:s}=useDesign();const {email}=useAppState();
  return <Screen><BrandHeader link={false}/><ScrollView contentContainerStyle={{padding:30*s,gap:24*s}}>
    <Text style={{fontFamily:fonts.bold,fontSize:34*s,color:colors.text}}>Sobre o PokeTeam</Text>
    <Text style={{fontFamily:fonts.regular,fontSize:20*s,color:colors.text}}>PokeTeam é um projeto acadêmico para montar, salvar e consultar times de Pokémon da primeira geração.</Text>
    <Text style={{fontFamily:fonts.regular,fontSize:20*s,color:colors.text}}>Os times são armazenados na sua conta pelo Firebase. Consulte também os times populares e anti-meta.</Text>
    <Pressable accessibilityRole="button" onPress={()=>router.canGoBack()?router.back():router.replace(email?"/home":"/")} style={{backgroundColor:colors.red,borderRadius:25*s,padding:15*s,alignItems:"center"}}><Text style={{fontFamily:fonts.regular,fontSize:22*s,color:"#fff"}}>Voltar</Text></Pressable>
  </ScrollView>{email&&<PrototypeFooter/>}</Screen>;
}
