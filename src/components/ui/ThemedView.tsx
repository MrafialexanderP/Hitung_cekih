import { View, type ViewProps } from "react-native";
import { useIsDark } from "@/stores/themeStore";

interface Props extends ViewProps {
  variant?: "bg" | "surface" | "card";
}

export function ThemedView({ variant = "bg", style, ...rest }: Props) {
  const dark = useIsDark();
  const bgMap = {
    bg:      dark ? "bg-dark-bg"      : "bg-light-bg",
    surface: dark ? "bg-dark-surface" : "bg-light-surface",
    card:    dark ? "bg-dark-card"    : "bg-light-card",
  };
  return <View className={bgMap[variant]} style={style} {...rest} />;
}
