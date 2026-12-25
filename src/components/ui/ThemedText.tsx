import { Text, type TextProps } from "react-native";
import { useIsDark } from "@/stores/themeStore";

interface Props extends TextProps {
  variant?: "default" | "sub" | "muted" | "brand" | "success" | "danger" | "warning";
  size?: "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl";
  weight?: "normal" | "medium" | "semibold" | "bold";
}

const SIZE_MAP: Record<string, string> = {
  xs: "text-xs", sm: "text-sm", base: "text-base",
  lg: "text-lg", xl: "text-xl", "2xl": "text-2xl", "3xl": "text-3xl",
};

const WEIGHT_MAP: Record<string, string> = {
  normal: "font-normal", medium: "font-medium",
  semibold: "font-semibold", bold: "font-bold",
};

export function ThemedText({
  variant = "default", size = "base", weight = "normal",
  className = "", ...rest
}: Props) {
  const dark = useIsDark();

  const colorMap: Record<string, string> = {
    default: dark ? "text-slate-100"  : "text-slate-900",
    sub:     dark ? "text-slate-300"  : "text-slate-600",
    muted:   dark ? "text-slate-500"  : "text-slate-400",
    brand:   dark ? "text-red-400"    : "text-red-600",
    success: dark ? "text-green-400"  : "text-green-600",
    danger:  dark ? "text-red-400"    : "text-red-600",
    warning: dark ? "text-amber-400"  : "text-amber-600",
  };

  return (
    <Text
      className={`${colorMap[variant]} ${SIZE_MAP[size]} ${WEIGHT_MAP[weight]} ${className}`}
      {...rest}
    />
  );
}
