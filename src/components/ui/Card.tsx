import { View, type ViewProps } from "react-native";
import { useIsDark } from "@/stores/themeStore";

interface Props extends ViewProps {
  elevated?: boolean;
  noPadding?: boolean;
}

export function Card({ elevated = false, noPadding = false, className = "", style, ...rest }: Props) {
  const dark = useIsDark();
  const bg = elevated
    ? (dark ? "bg-dark-elevated" : "bg-light-elevated")
    : (dark ? "bg-dark-card"    : "bg-light-card");
  const border = dark ? "border-dark-border" : "border-light-border";
  const pad = noPadding ? "" : "p-4";

  return (
    <View
      className={`${bg} ${border} border rounded-2xl ${pad} ${className}`}
      style={style}
      {...rest}
    />
  );
}
