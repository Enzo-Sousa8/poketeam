import { useState } from "react";
import { Alert,Image,ImageBackground,ScrollView,Text,View,RefreshControl } from "react-native";
import { router } from "expo-router";
import { BrandHeader } from "@/components/BrandHeader";
import { Screen } from "@/components/Screen";
import { TeamCard } from "@/components/TeamCard";
import { RequestStatus } from "@/components/RequestStatus";
import { colors,fonts } from "@/constants/theme";
import { useDesign } from "@/hooks/useDesign";
import { useAppState,errorMessage } from "@/hooks/useAppState";
export default function MeusTimes(){
  const {scale:s}=useDesign();
  const {teams,teamsLoading,teamsError,refreshTeams,editTeam,removeTeam,removingIds,saving}=useAppState();
  const [error,setError]=useState<string|null>(null);
  function remove(id:string){Alert.alert("Remover time?","",[{text:"Cancelar",style:"cancel"},{text:"Remover",style:"destructive",onPress:()=>{setError(null);void removeTeam(id).catch(e=>setError(errorMessage(e)));}}]);}
  return <Screen><BrandHeader/>
    <ImageBackground source={require("../../../assets/images/gradient.png")} resizeMode="stretch" style={{flex:1,backgroundColor:colors.red}}>
      <ScrollView refreshControl={<RefreshControl refreshing={teamsLoading} onRefresh={()=>void refreshTeams()}/>} contentContainerStyle={{paddingHorizontal:30*s,paddingTop:17*s,paddingBottom:20*s}}>
        <View style={{height:186*s,backgroundColor:"#ddd",borderWidth:4*s,borderColor:"#000",borderRadius:55*s,alignItems:"center",justifyContent:"center"}}>
          <Image source={require("../../../assets/images/icon-profile.png")} resizeMode="contain" style={{width:166*s,height:166*s}}/>
        </View>
        <View style={{marginTop:17*s,borderWidth:4*s,borderColor:"#000",backgroundColor:colors.white,borderRadius:56*s,paddingHorizontal:14*s,paddingTop:20*s,paddingBottom:26*s,minHeight:430*s}}>
          <Text allowFontScaling={false} style={{fontFamily:fonts.bold,fontSize:34*s,color:colors.text,letterSpacing:-1*s,marginLeft:15*s,marginBottom:16*s}}>Meus times</Text>
          <RequestStatus loading={teamsLoading&&teams.length===0} error={teamsError??error} onRetry={()=>void refreshTeams()}/>
          {!teamsLoading&&!teamsError&&!teams.length&&<Text style={{fontFamily:fonts.regular,color:colors.muted,textAlign:"center",padding:15*s}}>Você ainda não possui times.</Text>}
          <View style={{gap:14*s}}>{teams.map(t=><TeamCard key={t.id} members={t.members} variant="saved" disabled={saving} removing={removingIds.includes(t.id)} onEdit={()=>{editTeam(t);router.navigate("/criar");}} onRemove={()=>remove(t.id)}/>)}</View>
        </View>
      </ScrollView>
    </ImageBackground>
  </Screen>;
}
