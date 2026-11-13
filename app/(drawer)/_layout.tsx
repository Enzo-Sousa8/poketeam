import { Redirect } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { DrawerContent } from "@/components/DrawerContent";
import { useAppState } from "@/hooks/useAppState";
import { useDesign } from "@/hooks/useDesign";

export default function DrawerLayout() {
  const { email } = useAppState();
  const { width } = useDesign();
  if (!email) return <Redirect href="/" />;
  return (
    <Drawer
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { width: width * 0.767 },
        overlayColor: "rgba(0,0,0,0.30)",
        swipeEdgeWidth: 30,
      }}
    >
      <Drawer.Screen name="home" />
      <Drawer.Screen name="(tabs)" />
    </Drawer>
  );
}
