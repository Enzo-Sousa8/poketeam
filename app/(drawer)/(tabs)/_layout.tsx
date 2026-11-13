import { Tabs } from "expo-router/js-tabs";
import { BottomNavigation } from "@/components/BottomNavigation";

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
        animation: "fade",
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="times" options={{ title: "Times" }} />
      <Tabs.Screen name="meus-times" options={{ title: "Times montados" }} />
      <Tabs.Screen name="criar" options={{ title: "Montar times" }} />
    </Tabs>
  );
}
