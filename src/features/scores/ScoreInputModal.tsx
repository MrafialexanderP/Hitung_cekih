import { useState, useRef } from "react";
import {
  Modal, View, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert,
} from "react-native";
import { ThemedText } from "@/components/ui/ThemedText";
import { Button } from "@/components/ui/Button";
import { useIsDark } from "@/stores/themeStore";
import type { GamePlayer } from "@/types";

const QUICK_VALUES = [5, 10, 15, 20, 25, 30, 50, 100];

export interface ScoreEntry {
  gamePlayerId: string;
  playerId: string;
  score: number;
}

interface Props {
  visible: boolean;
  players: GamePlayer[];
  roundNumber: number;
  onSubmit: (entries: ScoreEntry[]) => void;
  onCancel: () => void;
}

export function ScoreInputModal({ visible, players, roundNumber, onSubmit, onCancel }: Props) {
  const dark = useIsDark();
  const [inputs, setInputs] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    players.forEach(p => { init[p.id] = ""; });
    return init;
  });

  // Reset when players change
  const bg = dark ? "bg-dark-bg" : "bg-light-bg";
  const inputBg = dark ? "bg-dark-card" : "bg-light-card";
  const textColor = dark ? "#f1f5f9" : "#0f172a";

  function setVal(gpId: string, val: string) {
    if (val !== "" && !/^\d+$/.test(val)) return;
    setInputs(prev => ({ ...prev, [gpId]: val }));
  }

  function addQuick(gpId: string, v: number) {
    const cur = parseInt(inputs[gpId] || "0", 10);
    setInputs(prev => ({ ...prev, [gpId]: String(cur + v) }));
  }

  function handleSubmit() {
    const entries: ScoreEntry[] = players.map(p => ({
      gamePlayerId: p.id,
      playerId: p.playerId,
      score: parseInt(inputs[p.id] || "0", 10),
    }));
    const total = entries.reduce((a, e) => a + e.score, 0);
    if (total === 0) {
      Alert.alert("Skor Nol", "Semua skor masih 0. Lanjutkan?", [
        { text: "Batal", style: "cancel" },
        { text: "Ya", onPress: () => onSubmit(entries) },
      ]);
      return;
    }
    onSubmit(entries);
    // Reset inputs
    const reset: Record<string, string> = {};
    players.forEach(p => { reset[p.id] = ""; });
    setInputs(reset);
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <KeyboardAvoidingView
        className="flex-1 justify-end bg-black/60"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className={`${bg} rounded-t-3xl max-h-[90%]`}>
          {/* Handle */}
          <View className="items-center pt-3 pb-1">
            <View className="w-10 h-1 rounded-full bg-slate-500" />
          </View>

          {/* Header */}
          <View className="flex-row items-center justify-between px-5 py-3">
            <ThemedText size="xl" weight="bold">Ronde {roundNumber}</ThemedText>
            <TouchableOpacity onPress={onCancel} className="p-2">
              <ThemedText variant="muted">Batal</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 12 }}
          >
            {players.map(p => (
              <View key={p.id} className={`${inputBg} rounded-2xl p-4 gap-3`}>
                {/* Player name + current total */}
                <View className="flex-row items-center justify-between">
                  <ThemedText weight="semibold" size="base">{p.playerName}</ThemedText>
                  <ThemedText variant="muted" size="sm">Total: {p.totalScore}</ThemedText>
                </View>

                {/* Score input */}
                <TextInput
                  className="border rounded-xl px-4 py-3 text-lg font-bold text-center"
                  style={{
                    color: textColor,
                    backgroundColor: dark ? "#0f172a" : "#f8fafc",
                    borderColor: dark ? "#334155" : "#e2e8f0",
                  }}
                  value={inputs[p.id]}
                  onChangeText={v => setVal(p.id, v)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={dark ? "#64748b" : "#94a3b8"}
                  maxLength={5}
                />

                {/* Quick-add chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row gap-2">
                    {QUICK_VALUES.map(v => (
                      <TouchableOpacity
                        key={v}
                        onPress={() => addQuick(p.id, v)}
                        className="bg-brand-600/20 border border-brand-600/40 px-3 py-1.5 rounded-full"
                      >
                        <ThemedText size="xs" weight="semibold" variant="brand">
                          +{v}
                        </ThemedText>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            ))}

            <Button
              label={`Simpan Ronde ${roundNumber}`}
              onPress={handleSubmit}
              fullWidth
              size="lg"
              className="mt-2"
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
