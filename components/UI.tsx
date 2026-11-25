import type { ReactNode } from "react";
import {
  ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type ViewStyle,
} from "react-native";
import Svg, { Path, Circle, Rect, Line, Polyline } from "react-native-svg";
import { colors, fonts } from "@/constants/theme";

export type IconName = "menu" | "close" | "home" | "teams" | "plus" | "user" |
  "search" | "edit" | "trash" | "copy" | "check" | "logout" | "info" | "refresh" |
  "arrowLeft" | "chevronRight" | "arrowRight" | "chevronDown" | "star" | "shield" | "eye" | "eyeOff";
export function Icon({ name, size = 22, color = colors.navy }: { name: IconName; size?: number; color?: string }) {
  const art: Record<IconName, ReactNode> = {
    menu: <><Line x1="4" y1="6" x2="20" y2="6" /><Line x1="4" y1="12" x2="20" y2="12" /><Line x1="4" y1="18" x2="16" y2="18" /></>,
    close: <><Line x1="6" y1="6" x2="18" y2="18" /><Line x1="18" y1="6" x2="6" y2="18" /></>,
    home: <><Path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></>,
    teams: <><Rect x="3" y="3" width="7" height="7" rx="2" /><Rect x="14" y="3" width="7" height="7" rx="2" /><Rect x="3" y="14" width="7" height="7" rx="2" /><Rect x="14" y="14" width="7" height="7" rx="2" /></>,
    plus: <><Line x1="12" y1="5" x2="12" y2="19" /><Line x1="5" y1="12" x2="19" y2="12" /></>,
    user: <><Circle cx="12" cy="8" r="4" /><Path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
    search: <><Circle cx="10.5" cy="10.5" r="6.5" /><Line x1="16" y1="16" x2="21" y2="21" /></>,
    edit: <><Path d="m16 3 5 5-12 12-6 1 1-6ZM13 6l5 5" /></>,
    trash: <><Path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" /></>,
    copy: <><Rect x="8" y="8" width="13" height="13" rx="2" /><Path d="M16 8V3H3v13h5" /></>,
    check: <Polyline points="4 12 9 17 20 6" />,
    logout: <><Path d="M9 3H4v18h5M9 12h12m-5-5 5 5-5 5" /></>,
    info: <><Circle cx="12" cy="12" r="9" /><Path d="M12 11v6M12 7v.1" /></>,
    refresh: <><Path d="M20 7a9 9 0 1 0 1 7M20 3v5h-5" /></>,
    arrowLeft: <><Path d="M20 12H4m6-6-6 6 6 6" /></>,
    arrowRight: <><Path d="M4 12h16m-6-6 6 6-6 6" /></>,
    chevronRight: <Path d="m9 5 7 7-7 7" />,
    chevronDown: <Path d="m5 9 7 7 7-7" />,
    star: <Path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z" />,
    shield: <Path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z" />,
    eye: <><Path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" /><Circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><Path d="m3 3 18 18M10 5a13 13 0 0 1 12 7s-2 4-5 6M6 6a20 20 0 0 0-4 6s3 7 10 7h2" /></>,
  };
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden={true}>{art[name]}</Svg>;
}

export function Button({ title, onPress, variant = "primary", loading = false, disabled = false, icon, accessibilityLabel, style }: {
  title: string; onPress: () => void; variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean; disabled?: boolean; icon?: IconName; accessibilityLabel?: string; style?: StyleProp<ViewStyle>;
}) {
  const ink = variant === "primary" ? colors.white : variant === "danger" ? "#BC3535" : colors.navy;
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title}
    accessibilityState={{ disabled: disabled || loading, busy: loading }} disabled={disabled || loading} onPress={onPress}
    style={({ pressed }) => [styles.button, {
      backgroundColor: variant === "primary" ? colors.navy : variant === "secondary" ? colors.yellow : variant === "danger" ? "#FFF0EF" : "transparent",
      opacity: disabled || loading ? 0.5 : pressed ? 0.75 : 1,
    }, style]}>
    {loading ? <ActivityIndicator size="small" color={ink} /> : icon && <Icon name={icon} color={ink} size={19} />}
    <Text style={[styles.buttonText, { color: ink }]}>{title}</Text>
  </Pressable>;
}

export function PageHeading({ eyebrow, title, subtitle, action }: {
  eyebrow?: string; title: string; subtitle?: string; action?: ReactNode;
}) {
  return <View style={{ marginBottom: 22, gap: 7 }}>
    {eyebrow && <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>}
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Text accessibilityRole="header" style={styles.heading}>{title}</Text>{action}
    </View>
    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
  </View>;
}

export function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  return <View style={{ gap: 8 }}>
    <Text style={styles.label}>{label}</Text>
    <TextInput placeholderTextColor={colors.muted} accessibilityLabel={label} {...props} style={[styles.input, style]} />
  </View>;
}

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, flexDirection: "row", gap: 9, alignItems: "center", justifyContent: "center" },
  buttonText: { fontFamily: fonts.semibold, fontSize: 14, flexShrink: 1 },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 2, color: colors.muted },
  heading: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 36, color: colors.navy, flex: 1 },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 21, color: colors.muted },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.navy },
  input: { minHeight: 50, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, color: colors.navy, fontSize: 14, fontFamily: fonts.regular },
});
