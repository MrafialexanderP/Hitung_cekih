import { TextInput, View, type TextInputProps } from "react-native";
import { ThemedText } from "./ThemedText";
import { useIsDark } from "@/stores/themeStore";

interface Props extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...rest }: Props) {
  const dark = useIsDark();
  const bg     = dark ? "bg-dark-surface" : "bg-light-surface";
  const border = error
    ? "border-red-500"
    : (dark ? "border-dark-border" : "border-light-border");
  const textColor = dark ? "#f1f5f9" : "#0f172a";
  const placeholderColor = dark ? "#64748b" : "#94a3b8";

  return (
    <View className="gap-1.5">
      {label && <ThemedText size="sm" weight="medium" variant="sub">{label}</ThemedText>}
      <TextInput
        className={`${bg} ${border} border rounded-xl px-4 py-3 text-base`}
        style={[{ color: textColor }, style]}
        placeholderTextColor={placeholderColor}
        {...rest}
      />
      {error && <ThemedText size="xs" variant="danger">{error}</ThemedText>}
    </View>
  );
}
