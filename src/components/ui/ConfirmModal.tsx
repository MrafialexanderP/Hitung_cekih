import { Modal, View, TouchableOpacity } from "react-native";
import { ThemedText } from "./ThemedText";
import { Button } from "./Button";
import { useIsDark } from "@/stores/themeStore";

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: "danger" | "primary" | "success";
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  visible, title, message,
  confirmLabel = "Ya", cancelLabel = "Batal",
  confirmVariant = "danger",
  onConfirm, onCancel,
}: Props) {
  const dark = useIsDark();
  const bg = dark ? "bg-dark-surface" : "bg-light-surface";

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <TouchableOpacity
        className="flex-1 bg-black/60 items-center justify-center px-6"
        activeOpacity={1}
        onPress={onCancel}
      >
        <TouchableOpacity activeOpacity={1} className="w-full">
          <View className={`${bg} rounded-2xl p-6 gap-4`}>
            <ThemedText size="lg" weight="bold">{title}</ThemedText>
            <ThemedText variant="sub">{message}</ThemedText>
            <View className="flex-row gap-3 pt-2">
              <Button
                label={cancelLabel}
                variant="secondary"
                className="flex-1"
                onPress={onCancel}
              />
              <Button
                label={confirmLabel}
                variant={confirmVariant}
                className="flex-1"
                onPress={onConfirm}
              />
            </View>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
