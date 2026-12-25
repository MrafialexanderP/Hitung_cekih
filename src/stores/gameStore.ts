import { create } from "zustand";
import { createGame, addRound, editScore, removeRound, executeBurn, finishGame } from "@/services/gameService";
import { getFullGame, getGameListItems } from "@/database/queries/gameQueries";
import type { Game, GameListItem, BurnCandidate } from "@/types";

interface GameState {
  // Active game being played
  activeGame: Game | null;
  activeGameLoading: boolean;

  // List for dashboard / history
  gameList: GameListItem[];
  gameListLoaded: boolean;

  error: string | null;

  // Actions
  loadGameList: () => void;
  loadGame: (id: string) => void;
  refreshActiveGame: () => void;

  startGame: (params: { name: string; playerIds: string[]; maxScore: number }) => string;
  submitRound: (scores: { gamePlayerId: string; playerId: string; score: number }[]) => void;
  editRoundScore: (scoreId: string, gamePlayerId: string, playerId: string, oldScore: number, newScore: number) => void;
  deleteRound: (roundId: string, roundNumber: number) => void;
  burn: (candidate: BurnCandidate) => void;
  endGame: () => void;
  clearActiveGame: () => void;
  clearError: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  activeGame: null,
  activeGameLoading: false,
  gameList: [],
  gameListLoaded: false,
  error: null,

  loadGameList() {
    set({ gameList: getGameListItems(), gameListLoaded: true });
  },

  loadGame(id) {
    set({ activeGameLoading: true });
    try {
      const game = getFullGame(id);
      set({ activeGame: game, activeGameLoading: false });
    } catch (e) {
      set({ error: String(e), activeGameLoading: false });
    }
  },

  refreshActiveGame() {
    const id = get().activeGame?.id;
    if (!id) return;
    get().loadGame(id);
  },

  startGame({ name, playerIds, maxScore }) {
    try {
      const game = createGame({ name, playerIds, maxScore });
      set(s => ({
        activeGame: game,
        gameList: [
          { id: game.id, name: game.name, status: game.status,
            playerCount: playerIds.length, roundCount: 0,
            createdAt: game.createdAt, finishedAt: null },
          ...s.gameList,
        ],
        error: null,
      }));
      return game.id;
    } catch (e) {
      set({ error: String(e) });
      return "";
    }
  },

  submitRound(scores) {
    const id = get().activeGame?.id;
    if (!id) return;
    try {
      const game = addRound({ gameId: id, scores });
      set({ activeGame: game, error: null });
      get()._syncListItem(game);
    } catch (e) {
      set({ error: String(e) });
    }
  },

  editRoundScore(scoreId, gamePlayerId, playerId, oldScore, newScore) {
    const id = get().activeGame?.id;
    if (!id) return;
    try {
      const game = editScore({ gameId: id, scoreId, gamePlayerId, playerId, oldScore, newScore });
      set({ activeGame: game, error: null });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  deleteRound(roundId, roundNumber) {
    const id = get().activeGame?.id;
    if (!id) return;
    try {
      const game = removeRound({ gameId: id, roundId, roundNumber });
      set({ activeGame: game, error: null });
      get()._syncListItem(game);
    } catch (e) {
      set({ error: String(e) });
    }
  },

  burn(candidate) {
    const id = get().activeGame?.id;
    if (!id) return;
    try {
      const game = executeBurn({ gameId: id, candidate });
      set({ activeGame: game, error: null });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  endGame() {
    const id = get().activeGame?.id;
    if (!id) return;
    try {
      const game = finishGame(id);
      set(s => ({
        activeGame: game,
        gameList: s.gameList.map(g =>
          g.id === id ? { ...g, status: "finished", finishedAt: game.finishedAt } : g
        ),
        error: null,
      }));
    } catch (e) {
      set({ error: String(e) });
    }
  },

  clearActiveGame() {
    set({ activeGame: null });
  },

  clearError() {
    set({ error: null });
  },

  // internal helper
  _syncListItem(game: Game) {
    set(s => ({
      gameList: s.gameList.map(g =>
        g.id === game.id
          ? { ...g, roundCount: game.rounds.length, status: game.status }
          : g
      ),
    }));
  },
} as GameState & { _syncListItem: (g: Game) => void }));
