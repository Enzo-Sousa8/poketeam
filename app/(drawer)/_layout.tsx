import { Redirect } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { DrawerContent } from "@/components/DrawerContent";
import { colors } from "@/constants/theme";
import { useAppState } from "@/hooks/useAppState";
import { useDesign } from "@/hooks/useDesign";

export default function DrawerLayout() {
  const { email } = useAppState();
  const { width } = useDesign();
  if (!email) return <Redirect href="/" />;
  return (
    <Drawer drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "front",
        drawerStyle: { width: width * (318 / 414), backgroundColor: "#f5f5f5" },
        overlayColor: "rgba(0,0,0,0.30)",
        swipeEnabled: true,
        swipeEdgeWidth: 32,
        swipeMinDistance: 35,
      }}
    >
      <Drawer.Screen name="home" />
      <Drawer.Screen name="(tabs)" />
      <Drawer.Screen name="perfil" />
    </Drawer>
  );
}
