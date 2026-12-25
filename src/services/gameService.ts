/**
 * Game Service — orchestrates DB transactions for all game operations.
 * UI components call this layer; never call DB queries directly from screens.
 */

import { withTransaction } from "@/database/db";
import {
  insertGame, updateGame, insertGamePlayer,
  insertRound, deleteRound,
  insertScore, updateScore, deleteScore,
  insertActivity,
  getFullGame, getPlayerTotalScore, getNextRoundNumber,
} from "@/database/queries/gameQueries";
import { calculateBurnAdjustment } from "./burnScore";
import { generateId } from "@/utils/id";
import type {
  Game, GamePlayer, DbGame, DbGamePlayer, DbRound, DbScore,
  DbScoreActivity, Round, BurnCandidate,
} from "@/types";
import { GAME_RULES } from "@/constants/game";

// ─── Create game ───────────────────────────────────────────────────────────

export function createGame(params: {
  name: string;
  playerIds: string[];
  maxScore: number;
}): Game {
  if (params.playerIds.length < GAME_RULES.MIN_PLAYERS) {
    throw new Error(`Minimal ${GAME_RULES.MIN_PLAYERS} pemain.`);
  }

  const now = Date.now();
  const gameId = generateId();

  return withTransaction(() => {
    const dbGame: DbGame = {
      id: gameId,
      name: params.name,
      max_score: params.maxScore,
      status: "ongoing",
      created_at: now,
      updated_at: now,
      finished_at: null,
    };
    insertGame(dbGame);

    params.playerIds.forEach((pid, i) => {
      insertGamePlayer({
        id: generateId(),
        game_id: gameId,
        player_id: pid,
        position: i + 1,
      } as DbGamePlayer);
    });

    // Log game_start activity per player
    params.playerIds.forEach(pid => {
      insertActivity({
        id: generateId(),
        game_id: gameId,
        player_id: pid,
        activity_type: "game_start",
        previous_score: 0,
        new_score: 0,
        description: "Permainan dimulai",
        created_at: now,
      } as DbScoreActivity);
    });

    return getFullGame(gameId)!;
  });
}

// ─── Add round ─────────────────────────────────────────────────────────────

export function addRound(params: {
  gameId: string;
  scores: { gamePlayerId: string; playerId: string; score: number }[];
}): Game {
  return withTransaction(() => {
    const now = Date.now();
    const roundNumber = getNextRoundNumber(params.gameId);
    const roundId = generateId();

    insertRound({
      id: roundId,
      game_id: params.gameId,
      round_number: roundNumber,
      created_at: now,
    } as DbRound);

    for (const s of params.scores) {
      const prevTotal = getPlayerTotalScore(s.gamePlayerId);

      insertScore({
        id: generateId(),
        round_id: roundId,
        game_player_id: s.gamePlayerId,
        score: s.score,
        created_at: now,
        updated_at: now,
      } as DbScore);

      insertActivity({
        id: generateId(),
        game_id: params.gameId,
        player_id: s.playerId,
        activity_type: "score_add",
        previous_score: prevTotal,
        new_score: prevTotal + s.score,
        description: `Ronde ${roundNumber}: +${s.score}`,
        created_at: now,
      } as DbScoreActivity);
    }

    updateGame(params.gameId, { updated_at: now });
    return getFullGame(params.gameId)!;
  });
}

// ─── Edit score ────────────────────────────────────────────────────────────

export function editScore(params: {
  gameId: string;
  scoreId: string;
  gamePlayerId: string;
  playerId: string;
  oldScore: number;
  newScore: number;
}): Game {
  return withTransaction(() => {
    const prevTotal = getPlayerTotalScore(params.gamePlayerId);
    updateScore(params.scoreId, params.newScore);
    const newTotal = prevTotal - params.oldScore + params.newScore;

    insertActivity({
      id: generateId(),
      game_id: params.gameId,
      player_id: params.playerId,
      activity_type: "score_edit",
      previous_score: prevTotal,
      new_score: newTotal,
      description: `Edit skor: ${params.oldScore} → ${params.newScore}`,
      created_at: Date.now(),
    } as DbScoreActivity);

    updateGame(params.gameId, { updated_at: Date.now() });
    return getFullGame(params.gameId)!;
  });
}

// ─── Delete round ──────────────────────────────────────────────────────────

export function removeRound(params: {
  gameId: string;
  roundId: string;
  roundNumber: number;
}): Game {
  return withTransaction(() => {
    deleteRound(params.roundId);
    updateGame(params.gameId, { updated_at: Date.now() });
    return getFullGame(params.gameId)!;
  });
}

// ─── Burn score ────────────────────────────────────────────────────────────

export function executeBurn(params: {
  gameId: string;
  candidate: BurnCandidate;
}): Game {
  const { candidate } = params;
  return withTransaction(() => {
    const now = Date.now();
    const adjustment = calculateBurnAdjustment(
      candidate.currentTotal,
      candidate.lowestTotal
    );

    // Find the latest round OR create a "burn" round
    const roundNumber = getNextRoundNumber(params.gameId);
    const roundId = generateId();
    insertRound({
      id: roundId,
      game_id: params.gameId,
      round_number: roundNumber,
      created_at: now,
    } as DbRound);

    // Insert adjustment score for the burned player only
    const game = getFullGame(params.gameId)!;
    const gp = game.players.find(p => p.id === candidate.gamePlayerId);
    if (!gp) throw new Error("Player not found in game");

    insertScore({
      id: generateId(),
      round_id: roundId,
      game_player_id: gp.id,
      score: adjustment,
      created_at: now,
      updated_at: now,
    } as DbScore);

    // Other players get 0 for this round
    for (const p of game.players) {
      if (p.id !== gp.id) {
        insertScore({
          id: generateId(),
          round_id: roundId,
          game_player_id: p.id,
          score: 0,
          created_at: now,
          updated_at: now,
        } as DbScore);
      }
    }

    insertActivity({
      id: generateId(),
      game_id: params.gameId,
      player_id: candidate.playerId,
      activity_type: "burn",
      previous_score: candidate.currentTotal,
      new_score: candidate.lowestTotal,
      description: `Bakar skor: ${candidate.currentTotal} → ${candidate.lowestTotal}`,
      created_at: now,
    } as DbScoreActivity);

    updateGame(params.gameId, { updated_at: now });
    return getFullGame(params.gameId)!;
  });
}

// ─── Finish game ───────────────────────────────────────────────────────────

export function finishGame(gameId: string): Game {
  const now = Date.now();
  return withTransaction(() => {
    updateGame(gameId, { status: "finished", finished_at: now, updated_at: now });
    const game = getFullGame(gameId)!;

    for (const p of game.players) {
      insertActivity({
        id: generateId(),
        game_id: gameId,
        player_id: p.playerId,
        activity_type: "game_end",
        previous_score: p.totalScore,
        new_score: p.totalScore,
        description: "Permainan selesai",
        created_at: now,
      } as DbScoreActivity);
    }

    return game;
  });
}
