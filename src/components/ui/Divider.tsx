import { View } from "react-native";
import { useIsDark } from "@/stores/themeStore";

export function Divider({ className = "" }: { className?: string }) {
  const dark = useIsDark();
  return (
    <View
      className={`h-px ${dark ? "bg-dark-border" : "bg-light-border"} ${className}`}
    />
  );
}
