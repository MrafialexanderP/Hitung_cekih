import { create } from "zustand";
import {
  getAllPlayers, insertPlayer, updatePlayerName,
  deletePlayer, playerNameExists,
} from "@/database/queries/playerQueries";
import { generateId } from "@/utils/id";
import type { Player } from "@/types";

interface PlayerState {
  players: Player[];
  isLoaded: boolean;
  error: string | null;
  load: () => void;
  add: (name: string) => string;      // returns new player id
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  clearError: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  players: [],
  isLoaded: false,
  error: null,

  load() {
    if (get().isLoaded) return;
    const rows = getAllPlayers();
    set({
      players: rows.map(r => ({
        id: r.id, name: r.name, createdAt: r.created_at,
      })),
      isLoaded: true,
    });
  },

  add(name) {
    const trimmed = name.trim();
    if (!trimmed) {
      set({ error: "Nama pemain tidak boleh kosong." });
      return "";
    }
    if (playerNameExists(trimmed)) {
      set({ error: `Nama "${trimmed}" sudah digunakan.` });
      return "";
    }
    const player: Player = { id: generateId(), name: trimmed, createdAt: Date.now() };
    insertPlayer({ id: player.id, name: player.name, created_at: player.createdAt });
    set(s => ({ players: [...s.players, player], error: null }));
    return player.id;
  },

  rename(id, name) {
    const trimmed = name.trim();
    if (!trimmed) {
      set({ error: "Nama tidak boleh kosong." });
      return;
    }
    if (playerNameExists(trimmed, id)) {
      set({ error: `Nama "${trimmed}" sudah digunakan.` });
      return;
    }
    updatePlayerName(id, trimmed);
    set(s => ({
      players: s.players.map(p => p.id === id ? { ...p, name: trimmed } : p),
      error: null,
    }));
  },

  remove(id) {
    deletePlayer(id);
    set(s => ({ players: s.players.filter(p => p.id !== id) }));
  },

  clearError() {
    set({ error: null });
  },
}));
