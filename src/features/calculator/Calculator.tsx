import { useState } from "react";
import { View, TouchableOpacity, Modal } from "react-native";
import { ThemedText } from "@/components/ui/ThemedText";
import { useIsDark } from "@/stores/themeStore";

type CalcOp = "+" | "-" | "×" | "÷" | null;

interface Props {
  visible: boolean;
  onClose: () => void;
}

function evaluate(a: number, op: CalcOp, b: number): number {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "×": return a * b;
    case "÷": return b !== 0 ? a / b : 0;
    default: return b;
  }
}

export function Calculator({ visible, onClose }: Props) {
  const dark = useIsDark();
  const [display, setDisplay] = useState("0");
  const [pending, setPending] = useState<number>(0);
  const [op, setOp] = useState<CalcOp>(null);
  const [freshInput, setFreshInput] = useState(true);

  const bg      = dark ? "bg-dark-bg"      : "bg-light-bg";
  const btnBg   = dark ? "bg-dark-card"    : "bg-light-card";
  const opBg    = dark ? "bg-brand-700"    : "bg-brand-100";
  const opText  = dark ? "text-red-300"    : "text-red-700";
  const eqBg    = "bg-brand-600";

  function pressDigit(d: string) {
    if (freshInput) {
      setDisplay(d === "0" ? "0" : d);
      setFreshInput(false);
    } else {
      setDisplay(prev => prev.length >= 12 ? prev : prev === "0" ? d : prev + d);
    }
  }

  function pressDot() {
    if (freshInput) { setDisplay("0."); setFreshInput(false); return; }
    if (!display.includes(".")) setDisplay(d => d + ".");
  }

  function pressOp(o: CalcOp) {
    const cur = parseFloat(display);
    if (op && !freshInput) {
      const result = evaluate(pending, op, cur);
      setPending(result);
      setDisplay(formatResult(result));
    } else {
      setPending(cur);
    }
    setOp(o);
    setFreshInput(true);
  }

  function pressEquals() {
    if (!op) return;
    const cur = parseFloat(display);
    const result = evaluate(pending, op, cur);
    setDisplay(formatResult(result));
    setPending(0);
    setOp(null);
    setFreshInput(true);
  }

  function pressClear() {
    setDisplay("0");
    setPending(0);
    setOp(null);
    setFreshInput(true);
  }

  function pressDelete() {
    if (freshInput || display.length <= 1) {
      setDisplay("0");
      setFreshInput(true);
    } else {
      setDisplay(d => d.slice(0, -1) || "0");
    }
  }

  function formatResult(n: number): string {
    if (!isFinite(n)) return "Error";
    if (Number.isInteger(n)) return String(n);
    return parseFloat(n.toFixed(6)).toString();
  }

  const rows: (string | CalcOp)[][] = [
    ["C", "⌫", "%", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["0", ".", "="],
  ];

  function handleKey(key: string) {
    if ("0123456789".includes(key)) pressDigit(key);
    else if (key === ".") pressDot();
    else if (key === "C") pressClear();
    else if (key === "⌫") pressDelete();
    else if (key === "=") pressEquals();
    else if (["+", "-", "×", "÷", "%"].includes(key)) {
      if (key === "%") setDisplay(d => String(parseFloat(d) / 100));
      else pressOp(key as CalcOp);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/60">
        <View className={`${bg} rounded-t-3xl px-4 pt-3 pb-8`}>
          {/* Handle */}
          <View className="items-center mb-3">
            <View className="w-10 h-1 rounded-full bg-slate-500" />
          </View>

          {/* Header */}
          <View className="flex-row items-center justify-between mb-4 px-1">
            <ThemedText size="lg" weight="bold">Kalkulator</ThemedText>
            <TouchableOpacity onPress={onClose} className="p-2">
              <ThemedText variant="muted">Tutup</ThemedText>
            </TouchableOpacity>
          </View>

          {/* Display */}
          <View className={`${dark ? "bg-dark-surface" : "bg-light-card"} rounded-2xl px-5 py-4 mb-4 items-end`}>
            <ThemedText variant="muted" size="sm">
              {pending !== 0 ? `${pending} ${op ?? ""}` : " "}
            </ThemedText>
            <ThemedText size="3xl" weight="bold" numberOfLines={1} adjustsFontSizeToFit>
              {display}
            </ThemedText>
          </View>

          {/* Buttons */}
          {rows.map((row, ri) => (
            <View key={ri} className="flex-row gap-3 mb-3">
              {row.map((key, ki) => {
                const isOp = ["+", "-", "×", "÷", "%"].includes(key as string);
                const isEq = key === "=";
                const isZero = key === "0";
                return (
                  <TouchableOpacity
                    key={ki}
                    onPress={() => handleKey(key as string)}
                    activeOpacity={0.7}
                    className={`
                      ${isZero ? "flex-[2]" : "flex-1"} h-16 items-center justify-center rounded-2xl
                      ${isEq ? eqBg : isOp ? opBg : btnBg}
                    `}
                  >
                    <ThemedText
                      size="xl"
                      weight="semibold"
                      className={isEq ? "text-white" : isOp ? opText : ""}
                    >
                      {key}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </Modal>
  );
}
