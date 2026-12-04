import type { DrawerContentComponentProps } from "expo-router/drawer";
export type WebDrawerGesturesProps = { navigation: DrawerContentComponentProps["navigation"]; open: boolean };
// Android/iOS use the native drawer's interactive pan gesture.
export function WebDrawerGestures(_props: WebDrawerGesturesProps) { return null; }
