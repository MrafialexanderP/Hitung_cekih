import { View } from "react-native";
import { ThemedText } from "./ThemedText";
import type { GameStatus } from "@/types";

interface StatusBadgeProps {
  status: GameStatus;
}

const STATUS_CONFIG: Record<GameStatus, { label: string; bg: string; text: string }> = {
  ongoing:   { label: "Berlangsung", bg: "bg-blue-500/20",  text: "text-blue-400"  },
  finished:  { label: "Selesai",     bg: "bg-green-500/20", text: "text-green-400" },
  abandoned: { label: "Dibatalkan",  bg: "bg-slate-500/20", text: "text-slate-400" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <View className={`${cfg.bg} px-2.5 py-1 rounded-full`}>
      <ThemedText size="xs" weight="semibold" className={cfg.text}>
        {cfg.label}
      </ThemedText>
    </View>
  );
}

interface BadgeProps {
  label: string;
  color?: "brand" | "success" | "warning" | "info" | "muted";
}

const COLOR_MAP: Record<string, { bg: string; text: string }> = {
  brand:   { bg: "bg-red-500/20",    text: "text-red-400"    },
  success: { bg: "bg-green-500/20",  text: "text-green-400"  },
  warning: { bg: "bg-amber-500/20",  text: "text-amber-400"  },
  info:    { bg: "bg-blue-500/20",   text: "text-blue-400"   },
  muted:   { bg: "bg-slate-500/20",  text: "text-slate-400"  },
};

export function Badge({ label, color = "muted" }: BadgeProps) {
  const cfg = COLOR_MAP[color];
  return (
    <View className={`${cfg.bg} px-2.5 py-1 rounded-full`}>
      <ThemedText size="xs" weight="semibold" className={cfg.text}>
        {label}
      </ThemedText>
    </View>
  );
}
