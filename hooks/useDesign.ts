import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export function useDesign() {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = Math.min(window.width - insets.left - insets.right, 414);
  const height = window.height - insets.top - insets.bottom;
  return { scale: width / 414, width, height };
}
