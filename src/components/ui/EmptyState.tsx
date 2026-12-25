import { View } from "react-native";
import { ThemedText } from "./ThemedText";
import { Button } from "./Button";

interface Props {
  icon: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: Props) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16 gap-4">
      <View className="opacity-40">{icon}</View>
      <ThemedText size="lg" weight="semibold" className="text-center">{title}</ThemedText>
      {description && (
        <ThemedText variant="muted" className="text-center">{description}</ThemedText>
      )}
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} className="mt-2" />
      )}
    </View>
  );
}
