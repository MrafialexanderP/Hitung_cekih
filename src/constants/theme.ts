export const Colors = {
  dark: {
    bg:       "#0f172a",
    surface:  "#1e293b",
    card:     "#334155",
    elevated: "#475569",
    border:   "#334155",
    muted:    "#64748b",
    text:     "#f1f5f9",
    textSub:  "#94a3b8",
    brand:    "#ef4444",
    brandDim: "#7f1d1d",
    success:  "#22c55e",
    warning:  "#f59e0b",
    danger:   "#ef4444",
    info:     "#3b82f6",
  },
  light: {
    bg:       "#f8fafc",
    surface:  "#ffffff",
    card:     "#f1f5f9",
    elevated: "#e2e8f0",
    border:   "#e2e8f0",
    muted:    "#94a3b8",
    text:     "#0f172a",
    textSub:  "#64748b",
    brand:    "#dc2626",
    brandDim: "#fee2e2",
    success:  "#16a34a",
    warning:  "#d97706",
    danger:   "#dc2626",
    info:     "#2563eb",
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;
