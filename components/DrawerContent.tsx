import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { useDrawerStatus, type DrawerContentComponentProps } from "expo-router/drawer";
import { colors, fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState } from "@/hooks/useAppState";
import { WebDrawerGestures } from "@/components/WebDrawerGestures";
const links = [
  {label:"Meus times",href:"/meus-times"}, {label:"Home",href:"/home"},
  {label:"Times",href:"/times"}, {label:"Criar",href:"/criar"},
] as const;
export function DrawerContent({navigation}:DrawerContentComponentProps) {
  const {scale:s}=useDesign();
  const {signOut,startNewTeam}=useAppState();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const open=useDrawerStatus()==="open";
  async function leave(){if(busy)return;setBusy(true);setError(false);try{await signOut();navigation.closeDrawer();router.replace("/");}catch{setError(true);}finally{setBusy(false);}}
  return <View style={{flex:1,backgroundColor:"#f5f5f5"}} accessibilityElementsHidden={!open} importantForAccessibility={open?"auto":"no-hide-descendants"}>
    <WebDrawerGestures navigation={navigation} open={open}/>
    <View style={{height:125*s,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:17*s}}>
      <Image source={require("../assets/images/logo-red.png")} resizeMode="contain" style={{width:59*s,height:59*s}}/>
      <Text allowFontScaling={false} style={{fontFamily:fonts.bold,fontSize:30*s,color:colors.text}}>PokeTeam</Text>
    </View>
    {links.map(l=><Pressable key={l.href} accessibilityRole="button" onPress={()=>{if(l.href==="/criar")startNewTeam();navigation.closeDrawer();router.navigate(l.href);}} style={{height:76*s,justifyContent:"center",paddingLeft:15*s}}>
      <Text allowFontScaling={false} style={{fontFamily:fonts.regular,fontSize:31*s,color:colors.dark}}>{l.label}</Text>
    </Pressable>)}
    <View style={{flex:1}}/>
    {error&&<Text style={{color:colors.red,textAlign:"center"}}>Algo deu errado.</Text>}
    <Pressable accessibilityRole="button" disabled={busy} onPress={()=>void leave()} style={{height:103*s,alignItems:"center",justifyContent:"center"}}>
      <Text allowFontScaling={false} style={{fontFamily:fonts.regular,color:colors.red,fontSize:31*s,textDecorationLine:"underline"}}>Sair</Text>
    </Pressable>
  </View>;
}
