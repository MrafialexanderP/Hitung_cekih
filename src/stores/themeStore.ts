import { create } from "zustand";
import { Appearance } from "react-native";

type ColorScheme = "light" | "dark";

interface ThemeState {
  scheme: ColorScheme;
  toggle: () => void;
  setScheme: (s: ColorScheme) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  scheme: (Appearance.getColorScheme() as ColorScheme) ?? "dark",
  toggle: () =>
    set((s) => ({ scheme: s.scheme === "dark" ? "light" : "dark" })),
  setScheme: (scheme) => set({ scheme }),
}));

export function useIsDark(): boolean {
  return useThemeStore((s) => s.scheme === "dark");
}
