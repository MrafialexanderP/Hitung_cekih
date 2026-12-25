import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0f172a" }}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: "#f1f5f9", fontSize: 24, fontWeight: "bold" }}>
          🃏 Hitung Cekih
        </Text>
        <Text style={{ color: "#64748b", marginTop: 8 }}>
          SDK 58 — Siap dibangun
        </Text>
      </View>
    </SafeAreaView>
  );
}
