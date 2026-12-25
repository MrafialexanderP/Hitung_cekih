import {
  TouchableOpacity, View, ActivityIndicator,
  type TouchableOpacityProps,
} from "react-native";
import { ThemedText } from "./ThemedText";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

interface Props extends TouchableOpacityProps {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const BG: Record<Variant, string> = {
  primary:   "bg-brand-600",
  secondary: "bg-slate-700",
  ghost:     "bg-transparent",
  danger:    "bg-red-600",
  success:   "bg-green-600",
};

const PAD: Record<Size, string> = {
  sm: "px-3 py-2",
  md: "px-5 py-3",
  lg: "px-6 py-4",
};

const TEXT_SIZE: Record<Size, "sm" | "base" | "lg"> = {
  sm: "sm", md: "base", lg: "lg",
};

export function Button({
  label, variant = "primary", size = "md",
  loading = false, leftIcon, rightIcon,
  fullWidth = false, disabled, className = "", ...rest
}: Props) {
  const opacity = disabled || loading ? "opacity-50" : "";

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || loading}
      className={`${BG[variant]} ${PAD[size]} rounded-2xl flex-row items-center justify-center gap-2 ${opacity} ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {loading
        ? <ActivityIndicator size="small" color="#fff" />
        : (
          <>
            {leftIcon}
            <ThemedText
              size={TEXT_SIZE[size]}
              weight="semibold"
              className="text-white"
            >
              {label}
            </ThemedText>
            {rightIcon}
          </>
        )}
    </TouchableOpacity>
  );
}
