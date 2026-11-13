import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function useDesign() {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = Math.min(window.width, 520);
  return {
    scale: width / 414,
    width,
    height: window.height - insets.top - insets.bottom,
  };
}
